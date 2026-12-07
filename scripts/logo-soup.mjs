/**
 * Sizes a set of logos so they look balanced side by side in a row, and
 * bakes the result into each SVG, so a page can give every logo the same
 * block size.
 *
 * The maths follows Sanity's logo-soup (github.com/sanity-labs/logo-soup):
 * width from the aspect ratio raised to a power, a correction for how dense
 * the artwork is, and a vertical nudge so the visual centre, not the
 * bounding box, sits on the centre line.
 *
 * Each logo in `logos/` is cropped to its artwork. `logos/measurements.json`
 * holds, per logo, that artwork box, the ink density (0 to 1) and the visual
 * centre as a fraction of the box. The measurements come from rasterising the
 * logo, so they only change when a logo's artwork changes.
 *
 * Every output SVG in `logos/row/` shares one height, the tallest any logo
 * needs, and is cropped to its own width, so the space between neighbours
 * can be even. Only the viewBox differs from the source. The homepage reads
 * them from there (see src/index.11ty.ts), so run this again and commit the
 * result when a logo or a factor changes.
 *
 * Usage:
 *   node scripts/logo-soup.mjs [scaleFactor] [densityFactor]
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";

const SOURCE = "logos";
const OUTPUT = "logos/row";

// Arbitrary: sizes are relative, so this only sets the unit of the report.
const BASE_SIZE = 48;
// 0 gives every logo the same width, 1 the same height.
const scaleFactor = Number(process.argv[2] ?? 0.5);
// 0 ignores density, 1 lets it dominate. Higher than logo-soup's default of
// 0.5, chosen by eye: this set runs from very bold to very light.
const densityFactor = Number(process.argv[3] ?? 0.75);
const REFERENCE_DENSITY = 0.35;

const measurements = JSON.parse(
  await readFile(`${SOURCE}/measurements.json`, "utf8"),
);

const round = (value) => Number(value.toFixed(3));

const logos = Object.entries(measurements).map(([name, { box, cy, density }]) => {
  const ratio = box.w / box.h;
  const densityScale = Math.max(
    0.5,
    Math.min(2, (REFERENCE_DENSITY / density) ** (densityFactor * 0.5)),
  );
  const width = ratio ** scaleFactor * BASE_SIZE * densityScale;
  const height = width / ratio;
  // How far the visual centre sits below the middle of the box.
  const offsetY = (cy - 0.5) * height;

  return { box, height, name, offsetY, width };
});

const canvasHeight = Math.max(
  ...logos.map(({ height, offsetY }) => height + 2 * Math.abs(offsetY)),
);

await mkdir(OUTPUT, { recursive: true });

for (const { box, height, name, offsetY, width } of logos) {
  // Artwork units per canvas unit.
  const unit = box.w / width;
  const y = box.y - ((canvasHeight - height) / 2 - offsetY) * unit;
  const viewBox = [box.x, y, box.w, canvasHeight * unit].map(round).join(" ");

  const svg = await readFile(`${SOURCE}/${name}.svg`, "utf8");

  await writeFile(
    `${OUTPUT}/${name}.svg`,
    svg.replace(/viewBox="[^"]*"/, `viewBox="${viewBox}"`),
  );

  console.log(
    `${name.padEnd(18)} ${width.toFixed(1).padStart(6)} x ${height.toFixed(1).padStart(5)}  nudge ${(-offsetY).toFixed(1).padStart(5)}`,
  );
}

console.log(`\nheight ${canvasHeight.toFixed(1)}`);

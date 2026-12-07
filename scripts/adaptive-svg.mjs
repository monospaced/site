/**
 * Builds an adaptive SVG from a light and a dark image, in the same shape
 * Screen exports: both images embedded, the one shown chosen by the URL
 * fragment (`#light` or `#dark`), which is how Set's adaptive Image follows
 * the theme. With no fragment it follows `prefers-color-scheme`.
 *
 * Usage:
 *   node scripts/adaptive-svg.mjs <light> <dark> <width> <height> <out.svg>
 *
 * For the still of an animated AVIF or WebP, take the first frame of each
 * scheme as a PNG that matches how browsers show the animation. They decode
 * an untagged matrix as BT.601, and a PNG tagged with a video transfer
 * renders darker, so convert with that matrix and tag the result sRGB:
 *
 *   ffmpeg -i in.avif -frames:v 1 -vf "scale=in_range=tv:out_range=pc:\
 *     in_color_matrix=bt601:flags=accurate_rnd+full_chroma_int,format=rgb24,\
 *     setparams=color_trc=iec61966-2-1:color_primaries=bt709:range=pc" out.png
 */

import { readFile, writeFile } from "node:fs/promises";
import { extname } from "node:path";

const TYPES = {
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

const [light, dark, width, height, out] = process.argv.slice(2);

if (!light || !dark || !Number(width) || !Number(height) || !out) {
  console.error(
    "Usage: node scripts/adaptive-svg.mjs <light> <dark> <width> <height> <out.svg>",
  );
  process.exit(1);
}

const embed = async (id, path) => {
  const type = TYPES[extname(path).toLowerCase()];

  if (!type) {
    throw new Error(`Unsupported image type: ${path}`);
  }

  const data = (await readFile(path)).toString("base64");

  return `<image id="${id}" class="screen-${id}" width="${width}" height="${height}" href="data:${type};base64,${data}"/>`;
};

const STYLE =
  ".screen-dark{display:none}" +
  "@media (prefers-color-scheme:dark){.screen-dark{display:inline}.screen-light{display:none}}" +
  ":root:has(:target) .screen-light,:root:has(:target) .screen-dark{display:none}" +
  ":root:has(:target) :target{display:inline}";

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">` +
  `<style>${STYLE}</style>` +
  (await embed("dark", dark)) +
  (await embed("light", light)) +
  "</svg>";

await writeFile(out, svg);
console.log(`${out}: ${(svg.length / 1024).toFixed(0)} KB`);

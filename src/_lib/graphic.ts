/**
 * A note's drawn graphic: one poster at a social card's ratio, drawn by
 * `src/scripts/graphics/drawings/<name>.js` through the harness in
 * `src/scripts/graphics/index.js`.
 */
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { escapeHtml, renderSetDivider } from "@monospaced/set-core";

/** A note's `graphic` front matter. */
export interface NoteGraphic {
  /** The picture as assistive tech reads it: one sentence on what's in it. */
  alt: string;
  /** File name, without extension, of a drawing in
      `src/scripts/graphics/drawings/`. */
  name: string;
}

const DRAWINGS = fileURLToPath(
  new URL("../scripts/graphics/drawings/", import.meta.url),
);

/**
 * A poster drawn in canvas or WebGL by the harness: one image to assistive
 * tech, with its label. The divider it replaces follows it, hidden by the
 * styles, and stands in wherever the graphic can't be drawn: without
 * scripting, or when the harness gives up and hides the frame.
 */
export const renderGraphic = (graphic: NoteGraphic, source: string): string => {
  const { alt, name } = graphic;

  if (typeof name !== "string" || !/^[a-z0-9-]+$/.test(name)) {
    throw new Error(`${source}: graphic.name must be a drawing's file name.`);
  }
  if (!existsSync(`${DRAWINGS}${name}.js`)) {
    throw new Error(
      `${source}: no drawing at src/scripts/graphics/drawings/${name}.js.`,
    );
  }
  if (typeof alt !== "string" || !alt.trim()) {
    throw new Error(`${source}: graphic.alt must describe the picture.`);
  }

  return `<div class="site-graphic" data-graphic="${name}" role="img" aria-label="${escapeHtml(alt)}"><canvas></canvas></div>
  <div class="site-graphic-fallback">${renderSetDivider({ tone: "brand" })}</div>
  <noscript><style>.site-graphic { display: none; } .site-graphic-fallback { display: block; }</style></noscript>
  <script type="module" src="/assets/graphics.js"></script>`;
};

/**
 * Note graphics: one drawn poster for a note that has one, in canvas or
 * WebGL. After the harness in Set's documentation.
 *
 * This file is the harness. It finds each `.site-graphic`, loads the drawing
 * named by `data-graphic` from ./drawings/, and hands the parts every
 * drawing shares to Set's runtime helpers: sizing at device resolution, and
 * colors read from the tokens and read again when the theme changes.
 *
 * Every drawing is a still, redrawn only when the size or the theme
 * changes. None moves: a note has no control to pause one, and the still
 * is the note's social card.
 *
 * A drawing is a module whose default export has:
 *   type    "2d" or "webgl"
 *   load    optional async setup before the first draw (fonts)
 *   init    optional, returns state for a new context (shaders, buffers)
 *   draw    paints the picture from the scene it is given
 *
 * Drawings read any other tokens with the same helpers, at `scene.canvas`.
 *
 * The frame is 1200 by 630, the ratio of a social card, so a note's card
 * can be saved straight from its canvas.
 */
import {
  resolveSetColor,
  sizeSetCanvas,
  watchSetTokens,
} from "@monospaced/set-core";

const ASPECT_RATIO = 1200 / 630;

const COLOR_TOKENS = {
  cyan: "--set-color-brand-primary",
  cyanSupport: "--set-color-brand-support",
  ink: "--set-color-foreground-default",
  magenta: "--set-color-brand-secondary",
  magentaSupport: "--set-color-brand-support-secondary",
  // A neutral for shapes that recede, between ink and paper in both themes.
  muted: "--set-color-foreground-muted-non-text",
  paper: "--set-color-background-default",
  // A neutral a step off the paper, for a ground framed apart from the page.
  subtle: "--set-color-background-subtle",
  yellow: "--set-color-brand-tertiary",
  yellowSupport: "--set-color-brand-support-tertiary",
};

// Past this many device pixels across, draw at a lower whole-number ratio.
const MAX_WIDTH = 4096;

const luminance = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** The palette as it resolves at the canvas, as canvas and GL values. */
const readPalette = (canvas) => {
  const colors = { rgb: {} };

  for (const [name, token] of Object.entries(COLOR_TOKENS)) {
    const color = resolveSetColor(canvas, token);
    colors[name] = color?.css ?? "transparent";
    colors.rgb[name] = color ? [color.r, color.g, color.b] : [0, 0, 0];
  }

  // The neutrals swap between themes: a dark theme's paper is the darker.
  colors.dark = luminance(colors.rgb.paper) < luminance(colors.rgb.ink);
  // Compared on a change, so one that moves no color costs no redraw.
  colors.key = Object.keys(COLOR_TOKENS)
    .map((name) => colors[name])
    .join();

  return colors;
};

const mount = async (host) => {
  const canvas = host.querySelector("canvas");
  const name = host.dataset.graphic ?? "";
  if (!canvas || !/^[a-z0-9-]+$/.test(name)) return;

  const { default: drawing } = await import(`./drawings/${name}.js`);

  const context =
    drawing.type === "webgl"
      ? canvas.getContext("webgl", {
          alpha: false,
          antialias: false,
          // Kept, so the picture can be saved from the canvas.
          preserveDrawingBuffer: true,
        })
      : canvas.getContext("2d", { alpha: false });

  // No context, no picture: the divider stands in rather than a blank.
  if (!context) throw new Error("No canvas context.");

  const scene = {
    canvas,
    colors: readPalette(canvas),
    context,
    height: 0,
    ratio: 1,
    state: undefined,
    width: 0,
  };

  await drawing.load?.(scene);
  scene.state = drawing.init?.(scene);

  // After the first draw the graphic is marked drawn, for anything laid over
  // the canvas to wait for.
  const draw = () => {
    if (!(scene.width > 0 && scene.height > 0)) return;
    drawing.draw(scene);
    if (!("drawn" in host.dataset)) host.dataset.drawn = "";
  };

  sizeSetCanvas(canvas, {
    aspectRatio: ASPECT_RATIO,
    maxWidth: MAX_WIDTH,
    onResize: ({ height, ratio, width }) => {
      Object.assign(scene, { height, ratio, width });
      draw();
    },
  });

  watchSetTokens(canvas, () => {
    const colors = readPalette(canvas);
    if (colors.key === scene.colors.key) return;
    scene.colors = colors;
    draw();
  });

  if (drawing.type === "webgl") {
    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
    });
    canvas.addEventListener("webglcontextrestored", () => {
      scene.state = drawing.init?.(scene);
      draw();
    });
  }
};

// A graphic that can't be drawn gives way to the divider after it, which
// the styles show in its place.
for (const host of document.querySelectorAll(".site-graphic[data-graphic]")) {
  mount(host).catch(() => {
    host.hidden = true;
  });
}

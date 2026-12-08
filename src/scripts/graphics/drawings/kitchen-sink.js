/**
 * Kitchen sink: one of everything.
 *
 * A specimen sheet of the Markdown the note shows, twelve samples on one
 * text-mode grid of Berkeley Mono's 1:2 cells: four across and three down,
 * each 21 characters by six lines. The words are taken out and the syntax
 * left in. Every letter is a block, a capital's height or a lowercase
 * letter's, joined into the shape of its word, in ink. Everything else,
 * the marks that make a heading, a list, a quote, a table or a link, is
 * set as type in cyan, in the cell it would have in an editor. The
 * colour in the inline code is a chip, as the note shows one, in the
 * brand's magenta. Set within the frame's margins on Set's subtle
 * background.
 */
import { cyanOn, ground, inset } from "../frame.js";

// The samples, row by row, arranged by eye as a composition of shapes and
// colour, not in the note's order: a full row across the top, the open
// samples spread below it, and the table's cyan set diagonally across the
// centre from the magenta chip. Content is drawn as blocks, so it is all
// written as x, figures included: only its case and its count matter. A
// digit left in is syntax, a list's counter or a footnote's number.
const SAMPLES = [
  // Footnotes.
  [
    "Xxxxxxxxx xxx [^1]",
    "xxx xxxxx xxxx [^2].",
    "",
    "[^1]: Xxxx xx x",
    "    xxxxxxxx.",
    "[^2]: X xxxxxx xxx.",
  ],
  // Emphasis.
  [
    "Xxxx xx _xxxxxxxx_",
    "xxx **xxxx** xxxxx,",
    "xxx ~~xxxxxxx~~ xx",
    "xxxxx xxxxxxx xxx",
    "xxxxxx.",
  ],
  // A table.
  [
    "| Xxxxxxx | Xxxxx |",
    "| :------ | ----: |",
    "| xxxxxxx |     x |",
    "| xxxxx   |     x |",
    "| **xxx** | **x** |",
  ],
  // A numbered list.
  [
    "1. Xxxxx xxxx",
    "2. Xxxxxx xxxx",
    "3. Xxxxx xxxx",
    "4. Xxxxxx xxxx",
    "5. Xxxxx xxxx",
  ],
  // Headings.
  ["# Xxxxxxx xxxx", "", "## Xxxxxx xxxxx", "", "### Xxxxx xx xxxxxx"],
  // A quote and its attribution.
  [
    "> Xxx xxxx xxxxxxxxx",
    "> xxx xxxxxx xxxxxx",
    "> xxxx xxxx: xxx",
    "> xxxxxxxx xxx xxxx.",
    "",
    "Xxxx X. Xxxxxxxxx",
  ],
  // A list.
  ["- xxxx xxx", "- xxxx xxx", "- xxx xxxxx xxx", "- xxxxxx"],
  // Code.
  [
    "```xx",
    "xxxxx xxx = \"xxxxx\";",
    "xxxxxx xxxxx Xxxx {",
    "  xxxxxx = x;",
    "}",
    "```",
  ],
  // Nested lists.
  [
    "1. Xxxxx, xxx xxxxx",
    "   - xxxxxxx",
    "   - xxxxxx",
    "   - xxxxxxx",
    "2. Xxxx xxxx xxxxx",
    "3. Xxxx xx xxx xxx",
  ],
  // Links and code.
  [
    "Xxxx [xxxx](/xxx) xx",
    "xxx `xxxx` xxxxxx,",
    "xxxx `hotpink` xxx",
    "xxx.xxxxxxxxxx.xxx",
    "xxxxx.",
  ],
  // Numbered headings.
  [
    "1. ## Xxxxxxxx",
    "",
    "   Xxxxxxxx xxx xxxx",
    "   xxxx xxxxxx.",
    "",
    "2. ## Xxxxxxx xxxxx",
  ],
  // An image and a rule.
  [
    "![Xxxxxxxxxx](x.xxx)",
    "",
    "---",
    "",
    "Xxxx xxxxxxx xxxx",
    "xxx xxxxxx.",
  ],
];

// The sheet, in samples, and a sample, in character cells.
const ACROSS = 4;
const DOWN = 3;
const MEASURE = 21;
const LINES = 6;
// Cells between samples across, and lines between them down.
const GUTTER = 4;
const LEADING = 3;

// Berkeley Mono's metrics, in em: Set's typography metric tokens, and the
// height of its lowercase letters.
const ASCENT = 0.956;
const CAP_HEIGHT = 0.68;
const CELL_HEIGHT = 1.2;
const X_HEIGHT = 0.5;
// The weight the marks are set in.
const WEIGHT = 500;
// The colour named in the samples, drawn as a chip.
const CHIP = "hotpink";

/**
 * A line as what to draw: letters as [column, length, capital], the chip
 * as [column, length], and every other character as [column, mark].
 */
const parse = (line) => {
  const chip = line.indexOf(CHIP);
  const inChip = (index) =>
    chip >= 0 && index >= chip && index < chip + CHIP.length;
  const letters = [];
  const marks = [];

  for (const match of line.matchAll(/X|x+|[^Xx\s]/g)) {
    if (inChip(match.index)) continue;
    if (/[Xx]/.test(match[0])) {
      letters.push([match.index, match[0].length, match[0] === "X"]);
    } else {
      marks.push([match.index, match[0]]);
    }
  }

  return { chip: chip >= 0 ? [chip, CHIP.length] : undefined, letters, marks };
};

export default {
  type: "2d",

  async load({ canvas }) {
    const family = getComputedStyle(canvas).fontFamily;
    await document.fonts.load(`${WEIGHT} 1em ${family}`, "#>-|`*_~[]()!^:.");
  },

  init({ canvas }) {
    return {
      family: getComputedStyle(canvas).fontFamily,
      samples: SAMPLES.map((lines) => lines.map(parse)),
    };
  },

  draw({ canvas, colors, context, height, state, width }) {
    const box = inset(width, height);
    // One grid for the whole sheet, its cell the largest that fits both
    // ways, centred in the margins.
    const columns = ACROSS * MEASURE + (ACROSS - 1) * GUTTER;
    const rows = DOWN * LINES + (DOWN - 1) * LEADING;
    const cell = Math.min(box.width / columns, box.height / (rows * 2));
    const line = cell * 2;
    const em = line / CELL_HEIGHT;
    const left = box.x + (box.width - columns * cell) / 2;
    const top = box.y + (box.height - rows * line) / 2;
    const cyan = cyanOn(canvas, colors, colors.dark);

    ground(context, colors, width, height);

    context.font = `${WEIGHT} ${em}px ${state.family}`;
    context.textAlign = "left";
    context.textBaseline = "alphabetic";

    state.samples.forEach((sample, index) => {
      const x0 = left + (index % ACROSS) * (MEASURE + GUTTER) * cell;
      const y0 = top + Math.floor(index / ACROSS) * (LINES + LEADING) * line;

      sample.forEach(({ chip, letters, marks }, row) => {
        const baseline = Math.round(y0 + row * line + em * ASCENT);
        const at = (column) => Math.round(x0 + column * cell);

        // Letters stand on the baseline, a capital taller than the rest.
        context.fillStyle = colors.ink;
        for (const [column, length, capital] of letters) {
          const tall = Math.round(em * (capital ? CAP_HEIGHT : X_HEIGHT));
          context.fillRect(
            at(column),
            baseline - tall,
            at(column + length) - at(column),
            tall,
          );
        }

        if (chip) {
          const tall = Math.round(em * CAP_HEIGHT);
          context.fillStyle = colors.magenta;
          context.fillRect(
            at(chip[0]),
            baseline - tall,
            at(chip[0] + chip[1]) - at(chip[0]),
            tall,
          );
        }

        // Each mark in its own cell, as an editor sets it.
        context.fillStyle = cyan;
        for (const [column, mark] of marks) {
          context.fillText(mark, at(column), baseline);
        }
      });
    });
  },
};

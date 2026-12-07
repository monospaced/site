/** One Screen export of a treated photograph, as Set's Image takes it. */
export interface ScreenExport {
  leadSrc: string;
  srcSet: string;
  stillSrc: string;
}

/* Load + Scan plays once as the lead, then Scan loops, and the adaptive
   still stands in under reduced motion. `{scheme}` is swapped for light or
   dark. `name` is the crop and size, such as "3x2--1920"; Screen leaves the
   size out of the name at 1280. */
export const screenExport = (base: string, name: string): ScreenExport => ({
  leadSrc: `${base}--${name}--load-scan--{scheme}.webp`,
  srcSet: `${base}--${name}--scan--{scheme}.webp`,
  stillSrc: `${base}--${name}--adaptive.svg`,
});

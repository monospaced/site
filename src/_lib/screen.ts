/** One Screen export of a treated photograph, as Set's Image takes it. */
export interface ScreenExport {
  leadSrc: string;
  srcSet: string;
  stillSrc: string;
}

/* Load + Scan plays once as the lead, then Scan loops, and the adaptive
   still stands in under reduced motion. `{scheme}` is swapped for light or
   dark. `name` is the crop and size, such as "3x2--1920"; Screen leaves the
   size out of the name at 1280.

   Screen drops the lead's frame rate as the export's area grows, to keep
   it playing in time in Safari: about 10 frames a second up to 0.6
   megapixels, 6 at about 1.1, and 3 at about 2. Where that is too choppy,
   pass `lead: false` and Scan stands in as the lead, so the image opens
   straight on the loop from the one download. */
export const screenExport = (
  base: string,
  name: string,
  { lead = true }: { lead?: boolean } = {},
): ScreenExport => {
  const scan = `${base}--${name}--scan--{scheme}.webp`;

  return {
    leadSrc: lead ? `${base}--${name}--load-scan--{scheme}.webp` : scan,
    srcSet: scan,
    stillSrc: `${base}--${name}--adaptive.svg`,
  };
};

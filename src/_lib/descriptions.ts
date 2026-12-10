/* Descriptions shared by a page and its feed. */

const LINKS_SUBJECT =
  "on design systems and whatever else catches the eye, collected by Scott Boyle.";

export const FEED_DESCRIPTION =
  "Notes and links from Monospaced, the design systems consultancy of Scott Boyle.";

export const LINKS_DESCRIPTION = `Links ${LINKS_SUBJECT}`;

export const NOTES_DESCRIPTION =
  "Notes on design systems and the work around them, by Scott Boyle.";

export const linksYearDescription = (year: number): string =>
  `Links from ${year} ${LINKS_SUBJECT}`;

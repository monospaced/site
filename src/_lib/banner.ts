import { renderSetImage } from "@monospaced/set-core";

import { screenExport } from "./screen";

const CLOUDINARY = "https://res.cloudinary.com/monospaced/image/upload";

/* The crop and size of each export, narrowest viewport first. The
   breakpoints match the ratio changes in styles.css (see `.site-banner`),
   with one extra step inside 16:9 and one inside 4:1 where the export size
   changes. */
const BANNER_SOURCES = [
  { media: "(width < 480px)", name: "16x9--640" },
  { media: "(width < 768px)", name: "16x9--960" },
  { media: "(width < 1280px)", name: "21x9" },
  { media: "(width < 1536px)", name: "3x1--1920" },
  { media: "(width < 1920px)", name: "4x1--1920" },
];

/* The export for every wider viewport. */
const BANNER_WIDEST = "4x1--2560";

/**
 * A section's banner: a Screen-treated photograph, full bleed, and still, so
 * the list under it is quiet to read. Its ratio changes with the viewport,
 * and each ratio has its own export, sized to keep the dot between about 1
 * and 2 CSS px.
 *
 * @param photo - The photograph's name on Cloudinary, up to its crop.
 */
export const renderBanner = (photo: string): string => {
  // The adaptive still of an export: one file that holds both themes.
  const still = (name: string) =>
    screenExport(`${CLOUDINARY}/${photo}`, name).stillSrc;

  return `<div class="site-banner">${renderSetImage({
    adaptive: true,
    alt: "",
    fit: "cover",
    priority: true,
    sources: BANNER_SOURCES.map(({ media, name }) => ({
      media,
      srcSet: still(name),
    })),
    src: still(BANNER_WIDEST),
  })}</div>`;
};

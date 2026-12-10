import {
  renderSetContainer,
  renderSetHeading,
  renderSetImage,
  renderSetStack,
  renderSetText,
} from "@monospaced/set-core";
import { processMarkdownInline } from "@monospaced/set-markdown";

import { isoDate } from "../_lib/dates";
import { screenExport } from "../_lib/screen";
import { renderSiteSection } from "../_lib/section";
import type { FooterData, SiteData } from "../_lib/types";

export interface NoteItem {
  data: {
    summary: string;
    title: string;
  };
  date: Date;
  url: string;
}

export interface NotesIndexData {
  collections: { notes: NoteItem[] };
  footer: FooterData;
  site: SiteData;
  title: string;
}

/* The banner: a Screen-treated photograph, full bleed, and still, so the
   list under it is quiet to read. Its ratio changes with the viewport (see
   `.notes-banner` in styles.css), and each ratio has its own export, sized
   to keep the dot between about 1 and 2 CSS px. */
const BANNER_BASE =
  "https://res.cloudinary.com/monospaced/image/upload/2018-10-29_15.35.16--cyan";

/* The adaptive still of an export: one file that holds both themes. */
const bannerStill = (name: string) =>
  screenExport(BANNER_BASE, name).stillSrc;

// The breakpoints match the ratio changes in styles.css, with one extra
// step inside 16:9 and one inside 4:1 where the export size changes.
const BANNER_SOURCES = [
  { media: "(width < 480px)", srcSet: bannerStill("16x9--640") },
  { media: "(width < 768px)", srcSet: bannerStill("16x9--960") },
  { media: "(width < 1280px)", srcSet: bannerStill("21x9") },
  { media: "(width < 1536px)", srcSet: bannerStill("3x1--1920") },
  { media: "(width < 1920px)", srcSet: bannerStill("4x1--1920") },
];

const renderBanner = (): string =>
  renderSetImage({
    adaptive: true,
    alt: "",
    fit: "cover",
    priority: true,
    sources: BANNER_SOURCES,
    src: bannerStill("4x1--2560"),
  });

/* A row matches a project on the homepage: the linked title, then the
   summary, with the date last. */
const renderRow = (item: NoteItem): string =>
  `<li>${renderSetStack({
    gap: "xs",
    children:
      renderSetHeading({
        children: processMarkdownInline(`[${item.data.title}](${item.url})`),
        level: 2,
        linkVisited: false,
        size: "lg",
      }) +
      renderSetText({
        as: "p",
        children: item.data.summary,
        size: "md",
      }) +
      renderSetText({
        as: "p",
        children: isoDate(item.date),
        tone: "muted",
        size: "sm",
      }),
  })}</li>`;

export default class NotesIndex {
  data() {
    // The directory data file points Markdown items at the note layout;
    // the index overrides it, along with its filename-derived permalink.
    return {
      eleventyComputed: {
        description: (data: NotesIndexData) => data.site.notes.description,
      },
      layout: "base.11ty.ts",
      permalink: "/notes/",
      title: "Notes",
    };
  }

  /* The banner, then the homepage's section layout: the title to the left
     and the list to the right. */
  render(data: NotesIndexData): string {
    return renderSetContainer({
      maxInlineSize: "wide",
      children:
        `<div class="notes-banner">${renderBanner()}</div>` +
        renderSiteSection({
          id: "notes",
          level: 1,
          title: data.title,
          body: `<div class="notes-list">${renderSetStack({
            as: "ul",
            children: data.collections.notes.map(renderRow).join(""),
          })}</div>`,
        }),
    });
  }
}

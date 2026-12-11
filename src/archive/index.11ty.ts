import {
  escapeHtml,
  renderSetContainer,
  renderSetStack,
  renderSetText,
} from "@monospaced/set-core";

import type { ArchiveItem } from "../_lib/archive";
import { renderBanner } from "../_lib/banner";
import { renderSiteSection } from "../_lib/section";
import type { SiteData } from "../_lib/types";

export interface ArchiveIndexData {
  collections: { archive: ArchiveItem[] };
  site: SiteData;
  title: string;
}

/* A row: the linked title, then when the work was done. */
const renderRow = ({ data, url }: ArchiveItem): string =>
  `<li><div class="site-meta">${
    renderSetText({
      children: `<a href="${url}" translate="no">${escapeHtml(data.title)}</a>`,
      linkVisited: false,
      size: "lg",
    }) +
    renderSetText({
      children: String(data.period),
      monospaced: true,
      size: "sm",
      tone: "muted",
    })
  }</div></li>`;

/* Every project, newest first, in the section layout the notes and links
   use. It has no banner: the archive is supporting history, kept plain. */
export default class ArchiveIndex {
  data() {
    // The directory data file points Markdown items at the project layout;
    // the index overrides it, along with its filename-derived permalink and
    // the section its title would otherwise repeat.
    return {
      eleventyComputed: {
        description: (data: ArchiveIndexData) => data.site.archive.description,
      },
      eleventyImport: { collections: ["archive"] },
      layout: "base.11ty.ts",
      permalink: "/archive/",
      section: "",
      title: "Archive",
    };
  }

  render(data: ArchiveIndexData): string {
    return renderSetContainer({
      maxInlineSize: "wide",
      children:
        renderBanner("2018-11-11_10.29.59--cyan") +
        renderSiteSection({
          id: "archive",
          level: 1,
          title: data.title,
          body: `<div class="archive-list">${renderSetStack({
            as: "ul",
            gap: "xs",
            children: data.collections.archive.map(renderRow).join(""),
          })}</div>`,
        }),
    });
  }
}

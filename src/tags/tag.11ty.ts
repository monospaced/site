import {
  escapeHtml,
  renderSetContainer,
  renderSetHeading,
  renderSetStack,
  renderSetText,
} from "@monospaced/set-core";

import { renderBanner } from "../_lib/banner";
import { type LinkItem, renderLinkRow } from "../_lib/links";
import { type NoteItem, renderNoteRow } from "../_lib/notes";
import { renderSiteSection } from "../_lib/section";
import { tagLabel, tagPath, TAGS_BANNER, TAGS_PATH } from "../_lib/tags";
import type { SiteData } from "../_lib/types";

/** A tag and what carries it, newest first: an item of the `tagPages`
    collection (see eleventy.config.mjs). */
export interface TagPage {
  links: LinkItem[];
  notes: NoteItem[];
  tag: string;
}

export interface TagData {
  group: TagPage;
  site: SiteData;
}

/* A kind of item under the tag: its name, then its rows. */
const renderGroup = (title: string, rows: string[]): string =>
  rows.length
    ? renderSetStack({
        gap: "md",
        children:
          renderSetHeading({ children: title, level: 2, size: "sm" }) +
          renderSetStack({ as: "ul", children: rows.join(""), gap: "lg" }),
      })
    : "";

/* A page for each tag, titled with it: the notes that carry it, then the
   links. A kind with nothing under the tag is left out. */
export default class Tag {
  data() {
    return {
      eleventyComputed: {
        description: ({ group: { tag }, site }: TagData) =>
          site.tags.tagDescription.replace("{tag}", tag),
        title: (data: TagData) => tagLabel(data.group.tag),
      },
      layout: "base.11ty.ts",
      pagination: {
        addAllPagesToCollections: true,
        alias: "group",
        data: "collections.tagPages",
        size: 1,
      },
      permalink: (data: TagData) => tagPath(data.group.tag),
    };
  }

  render(data: TagData): string {
    const { links, notes, tag } = data.group;

    return renderSetContainer({
      maxInlineSize: "wide",
      children:
        renderBanner(TAGS_BANNER) +
        renderSiteSection({
          aside: renderSetText({
            as: "p",
            children: `<a href="${TAGS_PATH}">Tags</a>`,
            linkVisited: false,
            size: "sm",
          }),
          id: "tag",
          level: 1,
          title: escapeHtml(tagLabel(tag)),
          body: `<div class="tags-list">${renderSetStack({
            gap: "lg",
            children:
              renderGroup(
                "Notes",
                notes.map((item) => renderNoteRow(item, { level: 3, tag })),
              ) +
              renderGroup(
                "Links",
                links.map((item) => renderLinkRow(item, { level: 3, tag })),
              ),
          })}</div>`,
        }),
    });
  }
}

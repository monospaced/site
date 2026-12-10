import {
  escapeHtml,
  renderSetContainer,
  renderSetHeading,
  renderSetText,
} from "@monospaced/set-core";

import { renderBanner } from "../_lib/banner";
import { renderSiteSection } from "../_lib/section";
import { tagLabel, tagPath, TAGS_BANNER, TAGS_PATH } from "../_lib/tags";
import type { SiteData } from "../_lib/types";
import type { TagPage } from "./tag.11ty";

export interface TagsIndexData {
  collections: { tagPages: TagPage[] };
  site: SiteData;
}

/* An item is a tag at a title's size, with how many notes and links
   carry it straight after it. The count says what it counts to a screen
   reader. */
const renderItem = ({ links, notes, tag }: TagPage): string => {
  const total = notes.length + links.length;

  return `<li>${renderSetHeading({
    children: `<a href="${tagPath(tag)}">${escapeHtml(tagLabel(tag))}</a>${renderSetText(
      {
        children: `(${total}<span class="visually-hidden"> ${total === 1 ? "item" : "items"}</span>)`,
        size: "sm",
        tone: "muted",
      },
    )}`,
    linkVisited: false,
    size: "lg",
  })}</li>`;
};

/* Every tag, in alphabetical order: a list, set as a run of words. Each
   has a page of its own (see tag.11ty.ts). */
export default class TagsIndex {
  data() {
    return {
      eleventyComputed: {
        description: (data: TagsIndexData) => data.site.tags.description,
      },
      eleventyImport: { collections: ["tagPages"] },
      layout: "base.11ty.ts",
      permalink: TAGS_PATH,
      title: "Tags",
    };
  }

  render(data: TagsIndexData): string {
    return renderSetContainer({
      maxInlineSize: "wide",
      children:
        renderBanner(TAGS_BANNER) +
        renderSiteSection({
          id: "tags",
          level: 1,
          title: "Tags",
          // The role keeps it a list to VoiceOver, which drops one that has
          // no markers.
          body: `<div class="tags-list"><ul class="tags-index" data-monospaced role="list">${data.collections.tagPages
            .map(renderItem)
            .join(" ")}</ul></div>`,
        }),
    });
  }
}

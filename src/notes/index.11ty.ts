import { renderSetContainer, renderSetStack } from "@monospaced/set-core";

import { renderBanner } from "../_lib/banner";
import { type NoteItem, renderNoteRow } from "../_lib/notes";
import { renderSiteSection } from "../_lib/section";
import type { FooterData, SiteData } from "../_lib/types";

export interface NotesIndexData {
  collections: { notes: NoteItem[] };
  footer: FooterData;
  site: SiteData;
  title: string;
}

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
        renderBanner("2025-10-23_12.15.15--cyan") +
        renderSiteSection({
          id: "notes",
          level: 1,
          title: data.title,
          body: `<div class="notes-list">${renderSetStack({
            as: "ul",
            gap: "lg",
            children: data.collections.notes
              .map((item) => renderNoteRow(item))
              .join(""),
          })}</div>`,
        }),
    });
  }
}

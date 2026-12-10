import {
  renderSetHeading,
  renderSetStack,
  renderSetText,
} from "@monospaced/set-core";
import { processMarkdownInline } from "@monospaced/set-markdown";

import { isoDate } from "./dates";
import { renderMeta } from "./tags";

export interface NoteItem {
  data: {
    summary: string;
    tags?: string[];
    title: string;
  };
  date: Date;
  url: string;
}

/* A row: the linked title, then the summary, with the date and any tags
   last. */
export const renderNoteRow = (
  item: NoteItem,
  { level = 2, tag }: { level?: 2 | 3; tag?: string } = {},
): string =>
  `<li>${renderSetStack({
    gap: "xs",
    children:
      renderSetHeading({
        children: processMarkdownInline(`[${item.data.title}](${item.url})`),
        level,
        linkVisited: false,
        size: "lg",
      }) +
      renderSetText({
        as: "p",
        children: item.data.summary,
        size: "md",
      }) +
      renderMeta(
        renderSetText({
          children: isoDate(item.date),
          size: "sm",
          tone: "muted",
        }),
        item.data.tags,
        tag,
      ),
  })}</li>`;

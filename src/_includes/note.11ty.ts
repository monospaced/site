import {
  renderSetBox,
  renderSetContainer,
  renderSetDivider,
  renderSetGrid,
  renderSetGridItem,
  renderSetHeading,
  renderSetProse,
  renderSetStack,
  renderSetText,
} from "@monospaced/set-core";

import { isoDate } from "../_lib/dates";
import { type NoteGraphic, renderGraphic } from "../_lib/graphic";
import { renderMeta } from "../_lib/tags";

export interface NoteData {
  /** Rendered Markdown body. */
  content: string;
  /** Published date; pages that aren't notes, such as Legal, have none. */
  date?: Date | string;
  /** A drawn graphic, shown in place of the divider under the header. */
  graphic?: NoteGraphic;
  /** The card shown when the note is shared: an absolute URL, 1200 by 630.
      For a note with a graphic, its canvas saved as an image. The base
      layout reads it, and falls back to the site's own card. */
  ogImage?: string;
  /** Eleventy-supplied current page data. */
  page?: { inputPath?: string };
  /** One-sentence standfirst; rendered only when present. */
  summary?: string;
  /** Content themes, each linked to its tag page. */
  tags?: string[];
  title: string;
  /** Revised date; rendered only when present. */
  updated?: Date | string;
}

// The ISO date is both the display text and the machine-readable value,
// so no separate datetime attribute is needed.
const renderTime = (value: Date | string): string =>
  `<time>${isoDate(value)}</time>`;

export default class Note {
  data() {
    return {
      layout: "base.11ty.ts",
    };
  }

  render(data: NoteData): string {
    const dates = data.date
      ? renderTime(data.date) +
        (data.updated ? ` | Updated: ${renderTime(data.updated)}` : "")
      : "";

    const title = renderSetHeading({
      level: 1,
      responsive: true,
      size: "2xl",
      children: data.title,
    });

    return renderSetContainer({
      maxInlineSize: "default",
      children: renderSetBox({
        paddingBlock: "lg",
        paddingInline: "none",
        responsive: true,
        children: renderSetGrid({
          children: renderSetGridItem({
            colSpan: 10,
            colStart: 2,
            children: renderSetStack({
              gap: "md",
              responsive: true,
              children:
                `<header>${renderSetStack({
                  gap: "md",
                  children:
                    (dates
                      ? renderSetStack({
                          gap: "xs",
                          children:
                            title +
                            renderMeta(
                              [
                                renderSetText({
                                  monospaced: true,
                                  size: "sm",
                                  children: dates,
                                }),
                              ],
                              data.tags,
                            ),
                        })
                      : title) +
                    (data.summary
                      ? renderSetText({
                          as: "p",
                          responsive: true,
                          size: "lg",
                          children: data.summary,
                        })
                      : ""),
                })}</header>` +
                (data.graphic
                  ? renderGraphic(data.graphic, data.page?.inputPath ?? "Note")
                  : renderSetDivider({
                      tone: "brand",
                    })) +
                renderSetProse({
                  hangingPunctuation: "notebook",
                  responsive: true,
                  children: data.content,
                }),
            }),
          }),
        }),
      }),
    });
  }
}

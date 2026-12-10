import { escapeHtml, renderSetLink, renderSetText } from "@monospaced/set-core";

/** The photograph in the banner of the tags index and every tag's page. */
export const TAGS_BANNER = "2019-10-29_12.41.22--cyan";

/** The index of every tag. */
export const TAGS_PATH = "/tags/";

/** A tag's own page, which lists the notes and links that carry it. */
export const tagPath = (tag: string): string => `${TAGS_PATH}${tag}/`;

/** A tag as it is shown: with a hash, which marks it as a tag. */
export const tagLabel = (tag: string): string => `#${tag}`;

/* An item's tags, each linked to its page. The links are navigation, so
   they take the text color and have no visited state: they are Links of
   their own, since a link inside a Text is styled as prose. */
const renderTags = (tags: string[] = [], current?: string): string =>
  tags
    .map((tag) =>
      tag === current
        ? renderSetText({
            children: escapeHtml(tagLabel(tag)),
            size: "sm",
            tone: "muted",
          })
        : renderSetLink({
            href: tagPath(tag),
            label: tagLabel(tag),
            size: "md",
            tone: "neutral",
          }),
    )
    .join("");

/**
 * A meta line: a detail, such as the date, then the item's tags. The items
 * wrap as words do, with no space added between the lines (see `.site-meta`
 * in styles.css).
 *
 * @param detail - A Text, rendered.
 * @param current - The tag whose page this is on, which is left unlinked.
 */
export const renderMeta = (
  detail: string,
  tags?: string[],
  current?: string,
): string =>
  `<div class="site-meta">${detail + renderTags(tags, current)}</div>`;

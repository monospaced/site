import {
  escapeHtml,
  renderSetLink,
  renderSetText,
} from "@monospaced/set-core";

/** A tag's own page, which lists the notes and links that carry it. */
export const tagPath = (tag: string): string => `/tags/${tag}/`;

/** A tag as it is shown: with a hash, which marks it as a tag. */
export const tagLabel = (tag: string): string => `#${tag}`;

/**
 * An item's tags, each linked to its page, as items for the end of a meta
 * line. Empty when there are none. The links are navigation, so they take
 * the text color and have no visited state: they are Links of their own,
 * since a link inside a Text is styled as prose.
 *
 * @param current - The tag whose page this is on, which is left unlinked.
 */
export const renderTags = (tags: string[] = [], current?: string): string =>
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
 * A meta line: its details, muted, then its tags. The items wrap as words
 * do, with no space added between the lines (see `.site-meta` in
 * styles.css).
 *
 * @param details - Such as the date, as HTML. Each is a Text, or is put in
 *   a small muted one.
 */
export const renderMeta = (
  details: string[],
  tags?: string[],
  current?: string,
): string =>
  `<div class="site-meta">${
    details
      .map((children) =>
        children.startsWith("<span")
          ? children
          : renderSetText({ children, size: "sm", tone: "muted" }),
      )
      .join("") + renderTags(tags, current)
  }</div>`;

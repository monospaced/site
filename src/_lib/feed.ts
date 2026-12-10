import {
  convertHtmlToAbsoluteUrls,
  dateToRfc3339,
} from "@11ty/eleventy-plugin-rss";

import { toDate } from "./dates";
import { type LinkItem, linkPath } from "./links";
import { TAGS_PATH } from "./tags";
import type { SiteData } from "./types";

/*
 * What the site's three feeds share: everything at `/feed.xml`, and one
 * each for notes and links at `/notes/feed.xml` and `/links/feed.xml`. An
 * entry has the same id in every feed it is in. The plugin's stock feed template
 * emits neither `<published>` nor a separate revised date, so the feeds
 * render the XML themselves with the plugin's helpers.
 */

export interface FeedEntry {
  /** Rendered HTML, its URLs already absolute. */
  content: string;
  /** A permanent identifier: a URL on this site. */
  id: string;
  /** Where the entry's title goes. */
  link: string;
  published: Date;
  summary?: string;
  /** Each becomes a `<category>`. */
  tags?: string[];
  title: string;
  updated: Date;
}

export const escapeXml = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/* A tag is a category whose term is the tag and whose scheme is the
   address of the tags index, so the two together are the tag's page. */
const renderEntry = (entry: FeedEntry, site: SiteData): string =>
  `  <entry>
    <title>${escapeXml(entry.title)}</title>
    <link href="${escapeXml(entry.link)}"/>
    <id>${escapeXml(entry.id)}</id>
    <published>${dateToRfc3339(entry.published)}</published>
    <updated>${dateToRfc3339(entry.updated)}</updated>${
      entry.summary
        ? `
    <summary>${escapeXml(entry.summary)}</summary>`
        : ""
    }${(entry.tags ?? [])
      .map(
        (tag) => `
    <category term="${escapeXml(tag)}" scheme="${site.url}${TAGS_PATH}"/>`,
      )
      .join("")}
    <content type="html">${escapeXml(entry.content)}</content>
  </entry>`;

/** The most entries a feed holds. */
const FEED_LIMIT = 30;

/**
 * An Atom feed of the newest entries, up to the limit. The feed-level
 * `<updated>` is the newest of theirs.
 *
 * @param feed.entries - Newest first.
 * @param feed.path - The feed's own path, such as "/feed.xml".
 * @param feed.pagePath - The page the feed is of, such as "/notes/".
 */
export const renderFeed = ({
  entries: all,
  pagePath,
  path,
  site,
  subtitle,
  title,
}: {
  entries: FeedEntry[];
  pagePath: string;
  path: string;
  site: SiteData;
  subtitle: string;
  title: string;
}): string => {
  const entries = all.slice(0, FEED_LIMIT);
  const updated = entries.length
    ? new Date(Math.max(...entries.map((entry) => entry.updated.getTime())))
    : new Date();

  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en">
  <title>${escapeXml(title)}</title>
  <subtitle>${escapeXml(subtitle)}</subtitle>
  <link href="${site.url}${path}" rel="self"/>
  <link href="${site.url}${pagePath}"/>
  <updated>${dateToRfc3339(updated)}</updated>
  <id>${site.url}${pagePath}</id>
  <author>
    <name>${escapeXml(site.author)}</name>
  </author>
${entries.map((entry) => renderEntry(entry, site)).join("\n")}
</feed>
`;
};

/** A note as the feeds read it. */
export interface FeedNote {
  /** Rendered Markdown body. */
  content: string;
  data: {
    summary: string;
    tags?: string[];
    title: string;
    updated?: Date | string;
  };
  date: Date;
  url: string;
}

/**
 * A note's entry, full content: `<published>` is `date`, and `<updated>`
 * is `updated` when set (else `date`).
 */
export const noteEntry = async (
  item: FeedNote,
  site: SiteData,
): Promise<FeedEntry> => {
  const url = `${site.url}${item.url}`;
  return {
    content: await convertHtmlToAbsoluteUrls(item.content, url),
    id: url,
    link: url,
    published: item.date,
    summary: item.data.summary,
    tags: item.data.tags,
    title: item.data.title,
    updated: item.data.updated ? toDate(item.data.updated) : item.date,
  };
};

/**
 * A link's entry. Its title goes to the page the link is about, as it does
 * on the site, and its content is what is said about it. Its id is the
 * link's anchor on its year's page, which never changes.
 */
export const linkEntry = async (
  item: LinkItem,
  site: SiteData,
): Promise<FeedEntry> => {
  const url = `${site.url}${linkPath(item)}`;
  return {
    content: await convertHtmlToAbsoluteUrls(item.content, url),
    id: url,
    link: item.data.href,
    published: item.date,
    tags: item.data.tags,
    title: item.data.title,
    updated: item.date,
  };
};

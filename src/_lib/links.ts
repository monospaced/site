import {
  escapeHtml,
  renderSetContainer,
  renderSetHeading,
  renderSetInline,
  renderSetProse,
  renderSetStack,
  renderSetText,
} from "@monospaced/set-core";

import { renderBanner } from "./banner";
import { isoDate } from "./dates";
import { renderSiteSection } from "./section";
import { renderMeta } from "./tags";

/** A link in the links collection: a Markdown file in `src/links/<year>/`. */
export interface LinkItem {
  /** Rendered Markdown body: what is said about the page. */
  content: string;
  data: {
    /** The page the link is about. */
    href: string;
    tags?: string[];
    title: string;
  };
  date: Date;
  /** The filename without its date prefix. */
  fileSlug: string;
}

/** A year of links, newest first: an item of the `linkYears` collection
    (see eleventy.config.mjs). */
export interface LinkYear {
  links: LinkItem[];
  year: number;
}

/** The year a link belongs to: its date's, in UTC. */
export const linkYear = (item: LinkItem): number => item.date.getUTCFullYear();

/** A year's own page. Every year has one, and its links stay on it. */
export const linkYearPath = (year: number): string => `/links/${year}/`;

/** A link's anchor on a page of links: its slug, with the day it was
    added, so two links with one title stay apart. */
export const linkAnchor = (item: LinkItem): string =>
  `${isoDate(item.date)}-${item.fileSlug}`;

/** Where a link stays: its anchor on its year's page. */
export const linkPath = (item: LinkItem): string =>
  `${linkYearPath(linkYear(item))}#${linkAnchor(item)}`;

/** The site a link goes to, without a leading "www.". */
export const linkSite = (href: string): string =>
  new URL(href).hostname.replace(/^www\./, "");

/* A row follows a note's on `/notes/`: the linked title, what is said
   about it, then the date and any tags. The title goes off site, so the
   site it goes to is named under it. */
export const renderLinkRow = (
  item: LinkItem,
  { level = 2, tag }: { level?: 2 | 3; tag?: string } = {},
): string =>
  `<li id="${linkAnchor(item)}">${renderSetStack({
    gap: "xs",
    children:
      renderSetStack({
        gap: "none",
        children:
          renderSetHeading({
            children: `<a href="${escapeHtml(item.data.href)}">${escapeHtml(item.data.title)}</a>`,
            level,
            linkVisited: false,
            size: "lg",
          }) +
          renderSetText({
            as: "p",
            children: escapeHtml(linkSite(item.data.href)),
            size: "sm",
            tone: "muted",
          }),
      }) +
      renderSetProse({
        children: item.content,
      }) +
      renderMeta(
        renderSetText({
          children: `<time>${isoDate(item.date)}</time>`,
          size: "sm",
          tone: "muted",
        }),
        item.data.tags,
        tag,
      ),
  })}</li>`;

/* The pages of links: Latest, which is `/links/`, then the years, newest
   first. The page it is on is marked, and the rest are linked. */
const renderYears = (years: LinkYear[], current?: number): string =>
  `<nav aria-label="Links by year">${renderSetInline({
    align: "center",
    as: "ul",
    gap: "sm",
    children: [
      { href: "/links/", label: "Latest", year: undefined },
      ...years.map(({ year }) => ({
        href: linkYearPath(year),
        label: String(year),
        year,
      })),
    ]
      .map(({ href, label, year }) =>
        year === current
          ? `<li aria-current="page">${renderSetText({
              children: label,
              size: "sm",
              tone: "muted",
            })}</li>`
          : `<li>${renderSetText({
              children: `<a href="${href}">${label}</a>`,
              linkVisited: false,
              size: "sm",
            })}</li>`,
      )
      .join(""),
  })}</nav>`;

/** The most links `/links/` shows. */
const LATEST_LIMIT = 30;

/**
 * A page of links, with the years under the title. `/links/` shows the
 * latest links from any year, and each year has a page of all of its own.
 * The years are left out while `/links/` already shows every link.
 *
 * @param page.year - The year the page is of. Omit for `/links/`.
 */
export const renderLinksPage = ({
  year,
  years,
}: {
  year?: LinkYear;
  years: LinkYear[];
}): string => {
  const all = years.flatMap(({ links }) => links);
  const links = year ? year.links : all.slice(0, LATEST_LIMIT);

  return renderSetContainer({
    maxInlineSize: "wide",
    children:
      renderBanner("2018-10-29_15.35.16--cyan") +
      renderSiteSection({
        aside:
          years.length > 1 || all.length > LATEST_LIMIT
            ? renderYears(years, year?.year)
            : undefined,
        id: "links",
        level: 1,
        title: "Links",
        body: `<div class="links-list">${renderSetStack({
          as: "ul",
          gap: "lg",
          children: links.map((item) => renderLinkRow(item)).join(""),
        })}</div>`,
      }),
  });
};

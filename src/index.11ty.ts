import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  renderSetContainer,
  renderSetHeading,
  renderSetImage,
  renderSetLogo,
  renderSetPoster,
  renderSetPosterImage,
  renderSetProse,
  renderSetStack,
  renderSetText,
  renderSetVideo,
} from "@monospaced/set-core";
import { processMarkdown } from "@monospaced/set-markdown";

import { screenExport } from "./_lib/screen";
import { renderSiteSection } from "./_lib/section";
import type { HomeData, HomeProject, SiteData } from "./_lib/types";

/* The hero image is a Screen-treated photograph in two crops: 4:5 for
   portrait viewports and 3:2 for landscape. Each crop comes at several
   export sizes, so the dot stays between about 1.2 and 2.25 CSS px. The
   image covers a hero as tall as the viewport, so it renders at the larger
   of the viewport's width and its height times the crop's ratio. Each
   media query caps both, to pick the smallest export that covers that
   width. */
const HERO_BASE =
  "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan";

const heroExport = (name: string, options?: { lead?: boolean }) =>
  screenExport(HERO_BASE, name, options);

const HERO_SOURCES = [
  {
    // 800px deep, but allowed up to 900 so current phones get it: scaled
    // up by an eighth at most, at half the weight of the next size.
    media: "(orientation: portrait) and (width <= 640px) and (height <= 900px)",
    ...heroExport("4x5--640"),
  },
  {
    media:
      "(orientation: portrait) and (width <= 960px) and (height <= 1200px)",
    ...heroExport("4x5--960"),
  },
  // From here up the 4:5 crop is 2 megapixels, so it opens on the loop.
  { media: "(orientation: portrait)", ...heroExport("4x5", { lead: false }) },
  {
    media: "(width <= 960px) and (height <= 640px)",
    ...heroExport("3x2--960"),
  },
  {
    // 1280 by 853, but allowed up to a quarter larger so most laptops get
    // it: it is the largest landscape export that still opens on the intro.
    media: "(width <= 1600px) and (height <= 1067px)",
    ...heroExport("3x2"),
  },
  {
    media: "(width <= 1920px) and (height <= 1280px)",
    ...heroExport("3x2--1920", { lead: false }),
  },
];

/* The largest landscape export, for anything the sources don't match. */
const HERO_FALLBACK = heroExport("3x2--2560", { lead: false });

/* The hero is the logo on the image, with one small line saying what
   Monospaced is. That line is the page's h1, set at body size. The empty lead
   fills the space above the logo, so a script can tell when the logo
   reaches the header (see scripts/index.js). */
const renderHero = (data: HomeData & { site: SiteData }): string =>
  `<div class="home-hero-bleed">${renderSetPoster({
    media: renderSetPosterImage({
      adaptive: true,
      leadSrc: HERO_FALLBACK.leadSrc,
      sources: HERO_SOURCES,
      src: HERO_FALLBACK.srcSet,
      stillSrc: HERO_FALLBACK.stillSrc,
    }),
    children: renderSetContainer({
      maxInlineSize: "wide",
      children: `<div class="home-hero"><div class="lead"></div><div class="logo">${renderSetLogo(
        {
          animated: true,
          label: data.site.organization,
          size: "fill",
          tone: "neutral",
        },
      )}</div><h1 class="strapline">${data.strapline}</h1></div>`,
    }),
  })}</div>`;

/* The lead project's image is never drawn wider than 959px (just below the
   notebook breakpoint), so its main export is 1920 wide. Up to this width
   it is drawn at 480px or less, and the narrow export, half the size, is
   enough. */
const PROJECT_IMAGE_NARROW = "(width <= 512px)";

/* Every image here is a 16:9 export, the same shape as the videos. A video
   shows its poster and loads nothing more until it nears the viewport, when
   the script starts it (see scripts/motion.js). */
const renderProjectMedia = ({ image, video }: HomeProject): string => {
  if (video) {
    return renderSetVideo({
      fit: "fluid",
      height: video.height,
      loop: true,
      muted: true,
      playsInline: true,
      poster: video.poster,
      preload: "none",
      src: video.src,
      width: video.width,
    });
  }

  return image
    ? renderSetImage({
        adaptive: image.adaptive,
        alt: "",
        aspectRatio: "16:9",
        fit: "cover",
        lazy: true,
        sources: image.narrow && [
          {
            media: PROJECT_IMAGE_NARROW,
            srcSet: image.narrow.src,
            stillSrc: image.narrow.still,
          },
        ],
        src: image.src,
        stillSrc: image.still,
      })
    : "";
};

/* Monospaced's own projects and client work. The first project leads: a
   full-width image. The rest sit beneath it at half width. */
const renderProjects = ({ projects }: HomeData): string =>
  renderSiteSection({
    id: "projects",
    level: 2,
    title: projects.title,
    body: `<ul class="home-projects">${projects.items
      .map((project, index) => {
        const { body, href, title } = project;

        // The media repeats the title's link, so it is kept out of the tab
        // order and the accessibility tree.
        return `<li${index === 0 ? " data-lead" : ""}>${renderSetStack({
          gap: "sm",
          children:
            `<a href="${href}" aria-hidden="true" tabindex="-1">${renderProjectMedia(project)}</a>` +
            renderSetStack({
              gap: "xs",
              children:
                renderSetHeading({
                  level: 3,
                  linkVisited: false,
                  size: "lg",
                  children: `<a href="${href}">${title}</a>`,
                }) +
                renderSetText({
                  as: "p",
                  children: body,
                  size: "sm",
                }),
            }),
        })}</li>`;
      })
      .join("")}</ul>`,
  });

/* A client logo, inlined so it takes the text color. The files in `logos/`
   are sized as a set: each viewBox has the same height and its own width,
   with space around the artwork that sets its size and optical centre, so
   they balance in a row at one shared block size. The name is given as text
   beside it, so the drawing itself is hidden from assistive tech. */
const renderClientLogo = (logo: string): string =>
  readFileSync(join(process.cwd(), "logos", `${logo}.svg`), "utf8")
    .replace(/<title>[^<]*<\/title>/, "")
    .replace('role="img"', `aria-hidden="true" id="home-client-${logo}"`);

/* A copy of a logo already on the page: it draws the first one again by
   reference, so the artwork is only sent once. The referenced logo fills
   the copy from its origin, so the copy's viewBox keeps only the size. */
const renderClientLogoCopy = (logo: string): string => {
  const [, width = "", height = ""] =
    /viewBox="\S+ \S+ (\S+) (\S+)"/.exec(renderClientLogo(logo)) ?? [];

  return `<svg aria-hidden="true" viewBox="0 0 ${width} ${height}"><use href="#home-client-${logo}"/></svg>`;
};

/* How many times the list is rendered. The line loops by moving one list's
   width, so the lists must together be wider than the viewport plus one
   list: three cover viewports up to twice a list's width. */
const CLIENT_LISTS = 3;

/* A single line of logos that scrolls steadily. The list is repeated so the
   line can loop without a gap; the copies are hidden from assistive tech.
   Under reduced motion the line wraps into a still. It has no title of its
   own and runs the full width, between the Projects and About sections. */
const renderClients = ({ clients }: HomeData): string => {
  const renderList = (copy: boolean): string =>
    `<ul class="list"${copy ? ' aria-hidden="true"' : ""}>${clients.items
      .map(({ logo, name }) =>
        copy
          ? `<li class="item">${renderClientLogoCopy(logo)}</li>`
          : `<li class="item">${renderClientLogo(logo)}<span class="visually-hidden">${name}</span></li>`,
      )
      .join("")}</ul>`;

  return `<div class="home-clients"><div class="track">${Array.from(
    { length: CLIENT_LISTS },
    (_, index) => renderList(index > 0),
  ).join("")}</div></div>`;
};

/* The About copy, kept as Markdown. Its first paragraph sits beside the
   portrait, and the rest follows beneath. */
const [aboutIntro = "", ...aboutRest] = readFileSync(
  new URL("./about/content.md", import.meta.url),
  "utf8",
)
  .trim()
  .split(/\n{2,}/);

const ABOUT_PORTRAIT =
  "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto,w_512/v1788956814/avatar-photo_hnu1cu.jpg";

/* The page ends with the ways to get in touch, under a title the same size
   as the section titles: a line each, the label then the linked handle, set
   as running text at the lede's size. */
const renderContact = ({ items, title }: HomeData["contact"]): string =>
  `<div class="home-contact">${renderSetStack({
    align: "start",
    gap: "sm",
    children:
      renderSetHeading({
        level: 3,
        size: "xl",
        children: title,
      }) +
      renderSetText({
        as: "p",
        children: items
          .map(
            ({ href, label, text }) => `${label} <a href="${href}">${text}</a>`,
          )
          .join("<br>"),
        linkVisited: false,
        size: "lg",
      }),
  })}</div>`;

const renderAbout = ({ about, contact }: HomeData): string =>
  renderSiteSection({
    id: "about",
    level: 2,
    title: about.title,
    body: `<div class="home-about"><div class="intro"><div class="portrait">${renderSetImage(
      {
        alt: "Portrait photo of Scott Boyle.",
        height: 256,
        lazy: true,
        src: ABOUT_PORTRAIT,
        width: 256,
      },
    )}</div><div class="lede">${renderSetText({
      as: "p",
      // The markdown's own paragraph wrapper comes off: Text supplies one.
      children: processMarkdown(aboutIntro)
        .trim()
        .replace(/^<p>|<\/p>$/g, ""),
      size: "lg",
    })}</div></div>${renderSetProse({
      children: processMarkdown(aboutRest.join("\n\n")),
    })}</div>${renderContact(contact)}`,
  });

export default class Index {
  data() {
    return {
      layout: "base.11ty.ts",
      permalink: "/",
      title: "",
    };
  }

  render(data: HomeData & { site: SiteData }): string {
    // The clients line bleeds to the viewport's edges, so it sits outside
    // the containers.
    return (
      renderHero(data) +
      renderSetContainer({
        maxInlineSize: "wide",
        children: renderProjects(data),
      }) +
      renderClients(data) +
      renderSetContainer({
        maxInlineSize: "wide",
        children: renderAbout(data),
      })
    );
  }
}

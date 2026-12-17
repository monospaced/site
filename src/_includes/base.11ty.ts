import {
  renderSetAutoplay,
  renderSetBox,
  renderSetContainer,
  renderSetDivider,
  renderSetInline,
  renderSetLightswitch,
  renderSetLink,
  renderSetLogo,
  renderSetNav,
  renderSetPage,
  renderSetRoot,
  renderSetStack,
  renderSetText,
  SET_AUTOPLAY_STORAGE_KEY,
  SET_LIGHTSWITCH_STORAGE_KEY,
  type SetNavCurrent,
} from "@monospaced/set-core";

import { brandIcons } from "../_lib/icons";
import type { FooterData, FooterLink, NavData, SiteData } from "../_lib/types";

// Stamped at build time; the footer copyright year refreshes on each build.
const CURRENT_YEAR = new Date().getFullYear();

// Default social-share card image (OG/Twitter); requires an absolute URL.
const OG_IMAGE =
  "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--og--mid.png";

export interface BasePageData {
  centerMain?: boolean;
  content?: string;
  /** Per-page meta description; falls back to the site description. */
  description?: string;
  footer: FooterData;
  /** The page has content that moves by itself, so the header offers the
      motion switch. */
  motion?: boolean;
  nav: NavData;
  /** Per-page social preview image; falls back to the site-wide default. */
  ogImage?: string;
  /** Eleventy-supplied current page data. */
  page?: { url?: string };
  /** The section the page belongs to, named in its title after its own. */
  section?: string;
  site: SiteData;
  title?: string;
}

// A nav item is current on its own URL (`aria-current="page"`) and on any
// URL nested under it (`aria-current="true"`), so /notes/<slug>/ still
// highlights Notes. Section hrefs end in "/", which keeps the prefix match
// from crossing into sibling paths.
const navCurrent = (
  href: string,
  currentUrl?: string,
): SetNavCurrent | undefined => {
  if (href === currentUrl) {
    return "page";
  }
  if (href !== "/" && currentUrl?.startsWith(href)) {
    return "true";
  }
  return undefined;
};

const buildNav = (nav: NavData, currentUrl?: string): string =>
  renderSetNav({
    collapsible: "belowTablet",
    contentId: "site-nav",
    expanderLabel: "Menu",
    expanderPosition: "end",
    items: nav.map((item) => ({
      current: navCurrent(item.href, currentUrl),
      href: item.href,
      label: item.label,
    })),
    label: "Primary",
    size: "md",
  });

/* On the homepage the header sits over the hero, which carries the logo:
   it starts see-through with its own logo hidden, then gains its background
   and logo once the hero's logo has scrolled away (see scripts/index.js and
   styles.css). */
const buildHeader = (
  nav: NavData,
  site: SiteData,
  home: boolean,
  currentUrl?: string,
  motion?: boolean,
): string =>
  `<div class="site-header"${home ? ' data-hero="top"' : ""}>${renderSetBox({
    background: home ? "transparent" : "default",
    paddingBlock: "sm",
    paddingInline: "none",
    children: renderSetContainer({
      maxInlineSize: "none",
      children: renderSetInline({
        gap: "sm",
        justify: "between",
        children:
          `<a class="site-header-logo" href="/">${renderSetLogo({
            animated: home,
            label: site.organization,
            size: "fill",
            tone: "neutral",
          })}</a>` +
          `<div class="site-header-utilities">${
            buildNav(nav, currentUrl) +
            `<div class="site-header-switches">${
              renderSetLightswitch({ size: "lg" }) +
              (motion ? renderSetAutoplay({ size: "lg" }) : "")
            }</div>`
          }</div>`,
      }),
    }),
  })}</div>`;

const renderFooterLinks = (links: FooterLink[]): string =>
  links
    .map(
      ({ href, icon, label }) =>
        `<li>${renderSetLink({
          href,
          icon: brandIcons[icon],
          label,
          size: "sm",
          tone: "neutral",
        })}</li>`,
    )
    .join("");

const buildFooter = (footer: FooterData, site: SiteData): string =>
  renderSetContainer({
    maxInlineSize: "none",
    children: renderSetBox({
      paddingBlock: "sm",
      paddingInline: "none",
      children: renderSetInline({
        justify: "between",
        align: "end",
        children:
          renderSetStack({
            as: "ul",
            gap: "none",
            children: renderFooterLinks(footer.links),
          }) +
          renderSetInline({
            align: "end",
            gap: "sm",
            children:
              renderSetStack({
                align: "end",
                gap: "none",
                children:
                  renderSetInline({
                    gap: "xs",
                    children: footer.pages
                      .map(({ href, label }) =>
                        renderSetLink({
                          href,
                          label,
                          size: "sm",
                          tone: "neutral",
                        }),
                      )
                      .join(renderSetDivider({ orientation: "vertical" })),
                  }) +
                  renderSetText({
                    as: "p",
                    children: `© ${CURRENT_YEAR} ${site.organization}`,
                    size: "xs",
                    tone: "muted",
                  }),
              }) +
              `<a href="/" style="margin-bottom: var(--set-spacing-vertical-400);">${renderSetLogo(
                {
                  label: site.organization,
                  size: "lg",
                  tone: "neutral",
                  variant: "graphic",
                },
              )}</a>`,
          }),
      }),
    }),
  });

/* Structured data for the homepage: who the site is about, and the
   organization they work through. The profiles are the footer's links to
   other sites. A "<" is escaped so the data can't close its script
   element. */
const buildStructuredData = (footer: FooterData, site: SiteData): string => {
  const organization = { "@id": `${site.url}/#organization` };

  return `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${site.url}/#person`,
        jobTitle: site.authorJobTitle,
        name: site.author,
        sameAs: footer.links
          .map(({ href }) => href)
          .filter((href) => href.startsWith("https://")),
        url: `${site.url}/`,
        worksFor: organization,
      },
      {
        "@type": "Organization",
        ...organization,
        description: site.description,
        founder: { "@id": `${site.url}/#person` },
        name: site.organization,
        url: `${site.url}/`,
      },
    ],
  }).replaceAll("<", "\\u003c")}</script>\n`;
};

const renderBasePage = (data: BasePageData): string => {
  const { footer, nav, site } = data;
  const home = data.page?.url === "/";

  // Every page has a brand header over a neutral page. The homepage header
  // draws its own background and border, so they can fade in together.
  const page = renderSetPage({
    centerMain: data.centerMain,
    children: data.content ?? "",
    footer: buildFooter(footer, site),
    header: buildHeader(nav, site, home, data.page?.url, data.motion),
    headerBackground: home ? "transparent" : "default",
    headerBorder: home ? undefined : "always",
    headerSize: "md",
    headerSticky: "always",
    headerSurface: "brandSubtle",
  });

  /* Stamps a stored lightswitch override onto the root before its content
     parses, so an overridden theme paints correctly on first load. Must be
     the root's first child: earlier and the root doesn't exist yet, later
     and content above it may already have painted in the wrong theme. */
  const themeBootstrap = `<script>try{var t=localStorage.getItem(${JSON.stringify(
    SET_LIGHTSWITCH_STORAGE_KEY,
  )});if(t==="light"||t==="dark")document.currentScript.closest(".set").setAttribute("data-set-theme",t)}catch(e){}</script>`;

  /* Stamps a stored pause onto the root before its content parses, so
     paused motion never starts. Autoplay applies it too, but only once the
     script has run. */
  const motionBootstrap = data.motion
    ? `<script>try{if(localStorage.getItem(${JSON.stringify(
        SET_AUTOPLAY_STORAGE_KEY,
      )})==="off")document.currentScript.closest(".set").setAttribute("data-set-motion","off")}catch(e){}</script>`
    : "";

  const root = renderSetRoot({
    appOverscrollBehavior: "none",
    appRoot: true,
    children: themeBootstrap + motionBootstrap + page,
  });

  const title = [data.title, data.section, site.title]
    .filter(Boolean)
    .join(" | ");
  const description = data.description ?? site.description;
  const canonical = `${site.url}${data.page?.url ?? "/"}`;
  // OG images must be absolute URLs; site-relative paths get the site origin.
  const ogImage = data.ogImage
    ? data.ogImage.startsWith("/")
      ? `${site.url}${data.ogImage}`
      : data.ogImage
    : OG_IMAGE;
  const attr = (value: string): string =>
    value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#017c7c">
<title>${attr(title)}</title>
<meta name="description" content="${attr(description)}">
<link rel="canonical" href="${attr(canonical)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${attr(site.title)}">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(description)}">
<meta property="og:url" content="${attr(canonical)}">
<meta property="og:image" content="${attr(ogImage)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${attr(title)}">
<meta name="twitter:description" content="${attr(description)}">
<meta name="twitter:image" content="${attr(ogImage)}">
<link href="/assets/favicons/apple-touch-icon.png" rel="apple-touch-icon">
<link href="/assets/favicons/favicon.ico" rel="icon" sizes="32x32">
<link href="/assets/favicons/favicon.svg" rel="icon" type="image/svg+xml">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="alternate" type="application/atom+xml" title="${attr(site.title)}" href="/feed.xml">
<link rel="alternate" type="application/atom+xml" title="${attr(site.title)}: Notes" href="/notes/feed.xml">
<link rel="alternate" type="application/atom+xml" title="${attr(site.title)}: Links" href="/links/feed.xml">
<link rel="preload" href="/assets/fonts/Berkeley Mono Variable.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/styles.css">
${home ? buildStructuredData(footer, site) : ""}</head>
<body>${root}<script type="module" src="/assets/main.js"></script></body>
</html>`;
};

export default class Base {
  render(data: BasePageData): string {
    return renderBasePage(data);
  }
}

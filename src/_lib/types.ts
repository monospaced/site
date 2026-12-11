/**
 * Shapes of the project's JSON field data. Global data lives in `src/_data/`
 * (namespaced by filename, e.g. `data.site.*`); page-scoped data lives in
 * template data files (`*.11tydata.json`) that merge onto the page's data.
 */

export interface LinkData {
  href: string;
  label: string;
}

export interface SiteData {
  /** The archive of past work, moved over from scottboyle.uk. */
  archive: {
    description: string;
    /** The line that opens the archive's index. */
    intro: string;
  };
  /** Feed author name, and the person the site is about. */
  author: string;
  /** What the author does, for the structured data. */
  authorJobTitle: string;
  description: string;
  /** The feed of everything. */
  feed: { description: string };
  /** The homepage's own title, which names the author beside the site. */
  homeTitle: string;
  links: {
    description: string;
    /** For a year page; "{year}" stands for the year. */
    yearDescription: string;
  };
  notes: { description: string };
  organization: string;
  tags: {
    description: string;
    /** For a tag's page; "{tag}" stands for the tag. */
    tagDescription: string;
  };
  title: string;
  url: string;
}

export interface HomeSection {
  title: string;
}

export interface HomeImage {
  /** An adaptive export from Screen, which follows the theme. */
  adaptive: boolean;
  /** An animated image puts `{scheme}` in `src` where "light" or "dark"
      goes. */
  src: string;
  /** For an animated image: the adaptive still shown under reduced motion. */
  still?: string;
  /** A smaller export of the same image, for narrow viewports. */
  narrow?: {
    src: string;
    still?: string;
  };
}

/** A silent, looping screen recording, started once it nears the viewport. */
export interface HomeVideo {
  height: number;
  /** A still shown before playback, and whenever motion is held back. A
      video takes one poster for every viewport: 960 wide covers all but
      the widths where the videos stack at more than 480px. */
  poster?: string;
  src: string;
  width: number;
}

export interface HomeProject {
  body: string;
  href: string;
  /** Each project has an image or a video. */
  image?: HomeImage;
  title: string;
  video?: HomeVideo;
}

export interface HomeClient {
  /** File name, without extension, of a logo in `logos/`. */
  logo: string;
  name: string;
}

export interface HomeContact {
  href: string;
  /** What kind of contact it is, such as "Email". */
  label: string;
  /** The address or handle, shown as the link. */
  text: string;
}

export interface HomeData {
  /** The copy is in `src/about/content.md`. The section ends with the
      contact details. */
  about: HomeSection;
  /** The logo row. It has no title: it follows on from Projects. */
  clients: {
    items: HomeClient[];
  };
  /** Shown at the end of the About section, under its own smaller title:
      each way to get in touch, as a label and a linked handle. */
  contact: HomeSection & {
    items: HomeContact[];
  };
  /** Monospaced's own projects and client work; the first item leads. */
  projects: HomeSection & {
    items: HomeProject[];
  };
  /** One short line on the hero, and the page's h1: what Monospaced is. */
  strapline: string;
}

export interface NotFoundData {
  headline: string;
  message: string;
  title: string;
}

export interface FooterLink extends LinkData {
  /** Key into the brand icon map in `_lib/icons.ts`. */
  icon: string;
}

export interface FooterData {
  legal: {
    link: LinkData;
  };
  links: FooterLink[];
}

export type NavData = LinkData[];

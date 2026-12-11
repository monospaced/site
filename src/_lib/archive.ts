/** A project in the archive: a Markdown file in `src/archive/`, moved over
    from scottboyle.uk with its slug unchanged. */
export interface ArchiveProject {
  /** Who the work was done with or through, linked where they have a site. */
  client?: { link?: string; title: string };
  /** The screenshot, in `src/archive/media/` under the project's slug: the
      size it is shown at, which is half the file's or less. */
  image?: ArchiveMedia;
  /** The project's own site, where it is still up. */
  link?: string;
  /** Where the project sits in the archive, newest first. */
  order: number;
  /** When the work was done, as written: "2017" or "2020–2026". YAML reads
      a lone year as a number. */
  period: number | string;
  title: string;
  /** A silent, looping screen recording in place of the screenshot. */
  video?: ArchiveMedia;
}

export interface ArchiveMedia {
  height: number;
  width: number;
}

/** An item of the `archive` collection (see eleventy.config.mjs). */
export interface ArchiveItem {
  data: ArchiveProject;
  fileSlug: string;
  url: string;
}

/** The archive's index. */
export const ARCHIVE_PATH = "/archive/";

/** A project's screenshot or recording, copied to the site's assets. */
export const archiveMediaPath = (slug: string, extension: string): string =>
  `/assets/archive/${slug}.${extension}`;

import { NOTES_DESCRIPTION } from "../_lib/descriptions";
import { type FeedNote, noteEntry, renderFeed } from "../_lib/feed";
import type { SiteData } from "../_lib/types";

/* Atom feed of the notes collection. */

interface NotesFeedData {
  collections: { notes: FeedNote[] };
  site: SiteData;
}

export default class NotesFeed {
  data() {
    // The directory data file points Markdown items at the note layout;
    // the feed has none.
    return {
      eleventyExcludeFromCollections: true,
      eleventyImport: { collections: ["notes"] },
      layout: false,
      permalink: "/notes/feed.xml",
    };
  }

  async render(data: NotesFeedData): Promise<string> {
    const { site } = data;

    return renderFeed({
      entries: await Promise.all(
        data.collections.notes.map((item) => noteEntry(item, site)),
      ),
      pagePath: "/notes/",
      path: "/notes/feed.xml",
      site,
      subtitle: NOTES_DESCRIPTION,
      title: `${site.title}: Notes`,
    });
  }
}

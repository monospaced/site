import { FEED_DESCRIPTION } from "./_lib/descriptions";
import {
  type FeedNote,
  linkEntry,
  noteEntry,
  renderFeed,
} from "./_lib/feed";
import type { LinkItem } from "./_lib/links";
import type { SiteData } from "./_lib/types";

/* Atom feed of everything: notes and links together, newest first. */

interface FeedData {
  collections: { links: LinkItem[]; notes: FeedNote[] };
  site: SiteData;
}

export default class Feed {
  data() {
    return {
      eleventyExcludeFromCollections: true,
      eleventyImport: { collections: ["links", "notes"] },
      permalink: "/feed.xml",
    };
  }

  async render(data: FeedData): Promise<string> {
    const { collections, site } = data;

    const entries = await Promise.all([
      ...collections.notes.map((item) => noteEntry(item, site)),
      ...collections.links.map((item) => linkEntry(item, site)),
    ]);
    entries.sort((a, b) => b.published.getTime() - a.published.getTime());

    return renderFeed({
      entries,
      pagePath: "/",
      path: "/feed.xml",
      site,
      subtitle: FEED_DESCRIPTION,
      title: site.title,
    });
  }
}

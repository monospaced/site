import { LINKS_DESCRIPTION } from "../_lib/descriptions";
import { linkEntry, renderFeed } from "../_lib/feed";
import type { LinkItem } from "../_lib/links";
import type { SiteData } from "../_lib/types";

/* Atom feed of the links collection. */

interface LinksFeedData {
  collections: { links: LinkItem[] };
  site: SiteData;
}

export default class LinksFeed {
  data() {
    return {
      eleventyExcludeFromCollections: true,
      eleventyImport: { collections: ["links"] },
      permalink: "/links/feed.xml",
    };
  }

  async render(data: LinksFeedData): Promise<string> {
    const { site } = data;

    return renderFeed({
      entries: await Promise.all(
        data.collections.links.map((item) => linkEntry(item, site)),
      ),
      pagePath: "/links/",
      path: "/links/feed.xml",
      site,
      subtitle: LINKS_DESCRIPTION,
      title: `${site.title}: Links`,
    });
  }
}

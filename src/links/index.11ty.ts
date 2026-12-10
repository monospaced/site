import { type LinkYear, renderLinksPage } from "../_lib/links";
import type { SiteData } from "../_lib/types";

export interface LinksIndexData {
  collections: { linkYears: LinkYear[] };
  site: SiteData;
}

/* The latest links. Each year of links has a page of its own (see
   year.11ty.ts). */
export default class LinksIndex {
  data() {
    // The directory data file gives links no page; the index has one.
    return {
      eleventyComputed: {
        description: (data: LinksIndexData) => data.site.links.description,
      },
      eleventyImport: { collections: ["linkYears"] },
      layout: "base.11ty.ts",
      permalink: "/links/",
      title: "Links",
    };
  }

  render(data: LinksIndexData): string {
    return renderLinksPage({ years: data.collections.linkYears });
  }
}

import { type LinkYear, linkYearPath, renderLinksPage } from "../_lib/links";
import type { SiteData } from "../_lib/types";

export interface LinksYearData {
  collections: { linkYears: LinkYear[] };
  group: LinkYear;
  site: SiteData;
}

/* A page for each year of links, the newest included, so a link's address
   never changes once it is published. */
export default class LinksYear {
  data() {
    return {
      eleventyComputed: {
        description: (data: LinksYearData) =>
          data.site.links.yearDescription.replace(
            "{year}",
            String(data.group.year),
          ),
        title: (data: LinksYearData) => `Links ${data.group.year}`,
      },
      layout: "base.11ty.ts",
      pagination: {
        addAllPagesToCollections: true,
        alias: "group",
        data: "collections.linkYears",
        size: 1,
      },
      permalink: (data: LinksYearData) => linkYearPath(data.group.year),
    };
  }

  render(data: LinksYearData): string {
    return renderLinksPage({
      year: data.group,
      years: data.collections.linkYears,
    });
  }
}

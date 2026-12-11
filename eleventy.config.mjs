import { readFileSync } from "node:fs";

import browserslist from "@monospaced/set-config/browserslist";
import { processMarkdown } from "@monospaced/set-markdown";
import browserslistToEsbuild from "browserslist-to-esbuild";
import { build } from "esbuild";

/** Marker a Markdown page can place where its own raw source should appear. */
const SELF_SOURCE_MARKER = "<!-- self-source -->";

const esbuildTarget = browserslistToEsbuild(browserslist);

export default function (eleventyConfig) {
  eleventyConfig.addExtension("11ty.ts", { key: "11ty.js" });

  // Prose pages read their sibling content.md via fs themselves; keep those
  // files out of the build so they don't also emit standalone pages.
  eleventyConfig.ignores.add("src/**/content.md");

  // Markdown renders through the same pipeline as the hand-fed prose pages,
  // so note bodies get identical sanitising, highlighting and heading ids.
  eleventyConfig.setLibrary("md", {
    render: (content) => processMarkdown(content),
  });

  // Replaces the self-source marker with the page's own raw Markdown (front
  // matter included) up to the marker, in a fenced block. Cutting at the
  // marker is what makes the embed possible at all: the block contains
  // everything above itself and stops exactly where it begins. The fence is
  // one backtick longer than any run in the source, so embedded fences can't
  // close it early.
  eleventyConfig.addPreprocessor("self-source", "md", (data, content) => {
    if (!content.includes(SELF_SOURCE_MARKER)) {
      return;
    }
    const raw = readFileSync(data.page.inputPath, "utf8");
    const source = raw.slice(0, raw.indexOf(SELF_SOURCE_MARKER)).trimEnd();
    const runs = [...source.matchAll(/`+/g)].map((match) => match[0].length);
    const fence = "`".repeat(Math.max(3, ...runs) + 1);
    return content.replace(
      SELF_SOURCE_MARKER,
      `${fence}md\n${source}\n${fence}`,
    );
  });

  // Sorted newest first. Deliberately not driven by the `tags` field, which
  // stays reserved for content themes.
  eleventyConfig.addCollection("notes", (collectionsApi) =>
    collectionsApi
      .getFilteredByGlob("src/notes/*.md")
      .sort((a, b) => b.date - a.date),
  );

  // Newest first, as the notes are.
  eleventyConfig.addCollection("links", (collectionsApi) =>
    collectionsApi
      .getFilteredByGlob("src/links/*/*.md")
      .sort((a, b) => b.date - a.date),
  );

  // The archived projects, in the order scottboyle.uk listed them: newest
  // first, as set by each one's `order`.
  eleventyConfig.addCollection("archive", (collectionsApi) =>
    collectionsApi
      .getFilteredByGlob("src/archive/*.md")
      .sort((a, b) => a.data.order - b.data.order),
  );

  // The links by year, newest year first: a page each (see links/year.11ty.ts).
  eleventyConfig.addCollection("linkYears", (collectionsApi) => {
    const years = new Map();
    for (const item of collectionsApi
      .getFilteredByGlob("src/links/*/*.md")
      .sort((a, b) => b.date - a.date)) {
      const year = item.date.getUTCFullYear();
      years.set(year, [...(years.get(year) ?? []), item]);
    }
    return [...years.entries()]
      .sort(([a], [b]) => b - a)
      .map(([year, links]) => ({ links, year }));
  });

  // The tags the notes and links carry, in alphabetical order, each with
  // what carries it: a page each (see tags/tag.11ty.ts).
  eleventyConfig.addCollection("tagPages", (collectionsApi) => {
    const pages = new Map();
    for (const [kind, glob] of [
      ["notes", "src/notes/*.md"],
      ["links", "src/links/*/*.md"],
    ]) {
      for (const item of collectionsApi
        .getFilteredByGlob(glob)
        .sort((a, b) => b.date - a.date)) {
        for (const tag of [item.data.tags ?? []].flat()) {
          const page = pages.get(tag) ?? { links: [], notes: [], tag };
          page[kind].push(item);
          pages.set(tag, page);
        }
      }
    }
    return [...pages.values()].sort((a, b) => a.tag.localeCompare(b.tag));
  });

  // The scripts and styles aren't templates, so the dev server is told to
  // rebuild when they change.
  eleventyConfig.addWatchTarget("src/scripts/");
  eleventyConfig.addWatchTarget("src/styles.css");

  eleventyConfig.addPassthroughCopy({
    "node_modules/@monospaced/set-assets/src/favicons": "assets/favicons",
    "node_modules/@monospaced/set-assets/src/fonts": "assets/fonts",
    "src/archive/media": "assets/archive",
    "src/v1": "v1",
  });

  // One script and one stylesheet. The stylesheet is the font faces, Set's
  // styles for the one brand the site renders, then the site's own. It sits
  // beside the fonts folder, so the font URLs are left as they are.
  //
  // The graphics harness is built apart, for the notes that have a graphic.
  // It imports a drawing by name, so each file in its drawings folder
  // becomes a chunk of its own, loaded only by the note that names it.
  eleventyConfig.on("eleventy.after", async () => {
    const options = {
      outdir: "dist",
      bundle: true,
      minify: true,
      format: "esm",
      target: esbuildTarget,
    };

    await Promise.all([
      build({
        ...options,
        entryPoints: {
          "assets/main": "src/scripts/index.js",
          "assets/styles": "src/styles.css",
        },
        external: ["*.woff2"],
      }),
      build({
        ...options,
        entryPoints: { "assets/graphics": "src/scripts/graphics/index.js" },
        chunkNames: "assets/graphics/[name]-[hash]",
        splitting: true,
      }),
    ]);
  });

  return {
    dir: {
      includes: "_includes",
      input: "src",
      output: "dist",
    },
    htmlTemplateEngine: false,
    markdownTemplateEngine: false,
    templateFormats: ["11ty.ts", "md"],
  };
}

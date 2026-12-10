/**
 * Directory data for the Markdown notes. The slug comes from the filename
 * and the URL is flat — no date or type in the path — so items survive any
 * later addition of types or tags.
 */
export default {
  eleventyComputed: {
    // The one-sentence summary doubles as the meta/og description. The
    // index and the feed have no summary and keep their own.
    description: (data) => data.summary ?? data.description,
  },
  layout: "note.11ty.ts",
  permalink: (data) => `/notes/${data.page.fileSlug}/`,
};

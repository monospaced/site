/**
 * Directory data for the archived projects. The slug comes from the filename
 * and matches the project's old URL on scottboyle.uk, which redirects here
 * page for page.
 */
export default {
  eleventyComputed: {
    description: (data) =>
      `${data.title}, ${data.period}. From the archive of Scott Boyle's past work.`,
    // A recording moves by itself, so its page offers the motion switch.
    motion: (data) => Boolean(data.video),
  },
  layout: "archive.11ty.ts",
  permalink: (data) => `/archive/${data.page.fileSlug}/`,
};

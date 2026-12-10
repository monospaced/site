/*
 * The source of the "add a link" bookmarklet. Run on any page, it opens
 * GitHub's new-file editor for this repo with a link file filled in: the
 * page's title and address, the time now, an empty list of tags, and any
 * selected text as a quotation. `pnpm bookmarklet` prints it as a
 * `javascript:` address to save as a bookmark.
 */

/* global document, getSelection, location, open */

(() => {
  const REPO = "https://github.com/monospaced/site";
  const BRANCH = "master";

  const title = document.title.trim().replace(/\s+/g, " ");
  // Seconds are enough: the date orders the links and names the file.
  const date = new Date().toISOString().replace(/\.\d+Z$/, "Z");

  const slug = title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");

  // A plain YAML scalar where the title allows one, else a quoted one.
  const plain =
    /^[A-Za-z][A-Za-z0-9 ,.()?!'’/+&-]*$/.test(title) &&
    !/^(true|false|null|yes|no|on|off)$/i.test(title);

  const quote = String(getSelection())
    .trim()
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `> ${line}`)
    .join("\n>\n");

  const file = [
    "---",
    `title: ${plain ? title : JSON.stringify(title)}`,
    `href: ${location.href}`,
    `date: ${date}`,
    "tags: []",
    "---",
    "",
    quote && `${quote}\n`,
  ].join("\n");

  const query = new URLSearchParams({
    filename: `src/links/${date.slice(0, 4)}/${date.slice(0, 10)}-${slug}.md`,
    value: file,
  });

  open(`${REPO}/new/${BRANCH}?${query}`);
})();

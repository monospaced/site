// Prints the "add a link" bookmarklet as a `javascript:` address.
import { readFile } from "node:fs/promises";

import { transform } from "esbuild";

const source = await readFile(
  new URL("link-bookmarklet.js", import.meta.url),
  "utf8",
);
const { code } = await transform(source, { minify: true });

console.log(`javascript:${encodeURIComponent(code.trim())}`);

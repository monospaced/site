import { readFileSync } from "node:fs";

import { processMarkdown } from "@monospaced/set-markdown";

const proseMarkdown = readFileSync(
  new URL("./content.md", import.meta.url),
  "utf8",
);

// Legal uses the article layout: the title, the company details as the
// standfirst, then the copy as prose. It has no date, so the layout leaves
// that out.
export default class Legal {
  data() {
    return {
      layout: "note.11ty.ts",
      permalink: "/legal/",
      summary:
        "Monospaced is a trading name of Monospaced Limited, registered in England and Wales with company number 17346275. Registered office: 71–75 Shelton Street, London WC2H 9JQ, United Kingdom.",
      title: "Legal",
    };
  }

  render(): string {
    return processMarkdown(proseMarkdown);
  }
}

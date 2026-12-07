import { renderSetBox, renderSetHeading } from "@monospaced/set-core";

/* A titled section: the title to the left and the body to the right from
   notebook up, stacked below that (see `.site-section` in styles.css). It
   sits in a Box, which gives it its block padding. */
export const renderSiteSection = ({
  body,
  id,
  level,
  title,
}: {
  body: string;
  id: string;
  level: 1 | 2;
  title: string;
}): string =>
  renderSetBox({
    background: "transparent",
    paddingBlock: "md",
    paddingInline: "none",
    responsive: true,
    children: `<section class="site-section" aria-labelledby="${id}"><div class="label">${renderSetHeading(
      {
        id,
        level,
        size: "lg",
        children: title,
      },
    )}</div><div class="body">${body}</div></section>`,
  });

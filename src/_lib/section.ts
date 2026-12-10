import {
  renderSetBox,
  renderSetHeading,
  renderSetStack,
} from "@monospaced/set-core";

/* A titled section: the title to the left and the body to the right from
   notebook up, stacked below that (see `.site-section` in styles.css). It
   sits in a Box, which gives it its block padding. */
export const renderSiteSection = ({
  aside,
  body,
  id,
  level,
  title,
}: {
  /** Goes under the title, such as a nav between a section's pages. */
  aside?: string;
  body: string;
  id: string;
  level: 1 | 2;
  title: string;
}): string => {
  const heading = renderSetHeading({
    id,
    level,
    size: "lg",
    children: title,
  });

  return renderSetBox({
    background: "transparent",
    paddingBlock: "md",
    paddingInline: "none",
    responsive: true,
    children: `<section class="site-section" aria-labelledby="${id}"><div class="label">${
      aside
        ? renderSetStack({ gap: "none", children: heading + aside })
        : heading
    }</div><div class="body">${body}</div></section>`,
  });
};

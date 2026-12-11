import {
  escapeHtml,
  renderSetBox,
  renderSetContainer,
  renderSetGrid,
  renderSetGridItem,
  renderSetHeading,
  renderSetImage,
  renderSetProse,
  renderSetStack,
  renderSetText,
} from "@monospaced/set-core";

import {
  ARCHIVE_PATH,
  archiveMediaPath,
  type ArchiveProject,
} from "../_lib/archive";

export interface ArchiveData extends ArchiveProject {
  /** Rendered Markdown body. */
  content: string;
  /** Eleventy-supplied current page data. */
  page: { fileSlug: string };
}

/* Who the work was with and where it lives now, as the last lines of the
   copy. */
const renderDetails = ({
  link,
  title,
  with: partner,
}: ArchiveProject): string => {
  const name = `<span translate="no">${escapeHtml(title)}</span>`;
  const partnerName = partner
    ? `<span translate="no">${escapeHtml(partner.title)}</span>`
    : "";

  // One paragraph, a line each.
  const lines = [
    partner
      ? `<strong>With:</strong> ${
          partner.link
            ? `<a href="${escapeHtml(partner.link)}">${partnerName}</a>`
            : partnerName
        }`
      : "",
    link
      ? `<strong>Visit:</strong> <a href="${escapeHtml(link)}">${name}</a>`
      : "",
  ].filter(Boolean);

  return lines.length > 0 ? `<p>${lines.join("<br>")}</p>` : "";
};

/* The screenshot, at the size it was made for. */
const renderMedia = ({ image, title }: ArchiveProject, slug: string): string =>
  image
    ? renderSetImage({
        alt: `Screenshot of the ${title} project.`,
        height: image.height,
        src: archiveMediaPath(slug),
        width: image.width,
      })
    : "";

/* The older screenshots are half the width of the newer ones, or less. */
const SMALL_IMAGE_WIDTH = 199;

/* An archived project, in the article layout's column: the title and when
   the work was done, the screenshot where an article has its divider, then
   the copy. A small screenshot sits beside the copy instead. */
export default class Archive {
  data() {
    return {
      layout: "base.11ty.ts",
    };
  }

  render(data: ArchiveData): string {
    const media = renderMedia(data, data.page.fileSlug);
    const copy = renderSetProse({
      hangingPunctuation: "notebook",
      children: data.content + renderDetails(data),
    });
    // A small screenshot has the copy beside it, not under it.
    const beside = (data.image?.width ?? 0) <= SMALL_IMAGE_WIDTH;

    return renderSetContainer({
      maxInlineSize: "default",
      children: renderSetBox({
        paddingBlock: "lg",
        paddingInline: "none",
        responsive: true,
        children: renderSetGrid({
          children: renderSetGridItem({
            colSpan: 8,
            colStart: 2,
            children: renderSetStack({
              gap: "md",
              children:
                `<header>${renderSetStack({
                  gap: "none",
                  children:
                    renderSetHeading({
                      level: 1,
                      responsive: true,
                      size: "2xl",
                      children: `<span translate="no">${escapeHtml(data.title)}</span>`,
                    }) +
                    // The bar parts the date from the link, as it parts a
                    // note's dates. The link is in the text, as the Tags
                    // link on a tag's page is, so it underlines on hover.
                    renderSetText({
                      monospaced: true,
                      linkVisited: false,
                      size: "sm",
                      children: `${data.period} | <a href="${ARCHIVE_PATH}">Archive</a>`,
                    }),
                })}</header>` +
                (beside
                  ? `<div class="archive-lockup"><div class="media">${media}</div><div class="copy">${copy}</div></div>`
                  : media + copy),
            }),
          }),
        }),
      }),
    });
  }
}

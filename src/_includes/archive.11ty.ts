import {
  escapeHtml,
  renderSetBox,
  renderSetContainer,
  renderSetDivider,
  renderSetGrid,
  renderSetGridItem,
  renderSetHeading,
  renderSetImage,
  renderSetLink,
  renderSetProse,
  renderSetStack,
  renderSetText,
  renderSetVideo,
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
const renderDetails = ({ client, link, title }: ArchiveProject): string => {
  const name = `<span translate="no">${escapeHtml(title)}</span>`;
  const clientName = client
    ? `<span translate="no">${escapeHtml(client.title)}</span>`
    : "";

  return (
    (client
      ? `<p><strong>With:</strong> ${
          client.link
            ? `<a href="${escapeHtml(client.link)}">${clientName}</a>`
            : clientName
        }</p>`
      : "") +
    (link
      ? `<p><strong>Visit:</strong> <a href="${escapeHtml(link)}">${name}</a></p>`
      : "")
  );
};

/* The screenshot or recording, at the size it was made for. A recording
   loads only its first frame until the script starts it (see
   scripts/motion.js). */
const renderMedia = (
  { image, title, video }: ArchiveProject,
  slug: string,
): string => {
  if (video) {
    return renderSetVideo({
      height: video.height,
      loop: true,
      muted: true,
      playsInline: true,
      preload: "metadata",
      src: archiveMediaPath(slug, "mp4"),
      width: video.width,
    });
  }

  return image
    ? renderSetImage({
        alt: `Screenshot of the ${title} project.`,
        height: image.height,
        src: archiveMediaPath(slug, "jpg"),
        width: image.width,
      })
    : "";
};

/* An archived project, in the article layout's column: the title and when
   the work was done, the copy, then the screenshot. */
export default class Archive {
  data() {
    return {
      layout: "base.11ty.ts",
    };
  }

  render(data: ArchiveData): string {
    return renderSetContainer({
      maxInlineSize: "default",
      children: renderSetBox({
        paddingBlock: "lg",
        paddingInline: "none",
        responsive: true,
        children: renderSetGrid({
          children: renderSetGridItem({
            colSpan: 10,
            colStart: 2,
            children: renderSetStack({
              gap: "md",
              responsive: true,
              children:
                `<header>${renderSetStack({
                  gap: "xs",
                  children:
                    renderSetHeading({
                      level: 1,
                      responsive: true,
                      size: "2xl",
                      children: `<span translate="no">${escapeHtml(data.title)}</span>`,
                    }) +
                    renderSetText({
                      monospaced: true,
                      size: "sm",
                      children: String(data.period),
                    }),
                })}</header>` +
                renderSetDivider({ tone: "brand" }) +
                renderSetProse({
                  hangingPunctuation: "notebook",
                  responsive: true,
                  children: data.content + renderDetails(data),
                }) +
                renderMedia(data, data.page.fileSlug) +
                renderSetLink({
                  href: ARCHIVE_PATH,
                  label: "Archive",
                  size: "sm",
                  tone: "neutral",
                }),
            }),
          }),
        }),
      }),
    });
  }
}

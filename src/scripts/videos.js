import { resolveSetMotion, watchSetMotion } from "@monospaced/set-core";

// The looping videos. A video shows its poster and loads nothing more until
// it nears the viewport. It plays while it is near and motion is allowed:
// Set answers that, from the reduced-motion preference and its Autoplay
// switch.
const nearVideos = new Set();

const applyVideo = (video) => {
  if (nearVideos.has(video) && resolveSetMotion(video)) {
    video.play().catch(() => {});
  } else {
    video.pause();
  }
};

export const initVideos = () => {
  // Half a viewport of margin, so a video has started by the time it
  // scrolls into view.
  const videoObserver = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (isIntersecting) {
          nearVideos.add(target);
        } else {
          nearVideos.delete(target);
        }

        applyVideo(target);
      }
    },
    { rootMargin: "50% 0px" },
  );

  for (const video of document.querySelectorAll("video[loop]")) {
    videoObserver.observe(video);
    watchSetMotion(video, () => applyVideo(video));
  }
};

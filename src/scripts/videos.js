import { resolveSetMotion, watchSetMotion } from "@monospaced/set-core";

// The looping videos. A video shows its poster and loads nothing more until
// it nears the viewport. It plays while it is on screen and motion is
// allowed: Set answers that, from the reduced-motion preference and its
// Autoplay switch.
const visibleVideos = new Set();

const applyVideo = (video) => {
  if (visibleVideos.has(video) && resolveSetMotion(video)) {
    video.play().catch(() => {});
  } else {
    video.pause();
  }
};

export const initVideos = () => {
  // Half a viewport of margin, so a video has begun to load by the time it
  // scrolls into view. Once is enough.
  const loadObserver = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (isIntersecting) {
          target.preload = "auto";
          loadObserver.unobserve(target);
        }
      }
    },
    { rootMargin: "50% 0px" },
  );

  // No margin: iOS only lets a video start by itself while it is on screen,
  // and refuses a start made any earlier.
  const playObserver = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (isIntersecting) {
        visibleVideos.add(target);
      } else {
        visibleVideos.delete(target);
      }

      applyVideo(target);
    }
  });

  for (const video of document.querySelectorAll("video[loop]")) {
    loadObserver.observe(video);
    playObserver.observe(video);
    watchSetMotion(video, () => applyVideo(video));
  }
};

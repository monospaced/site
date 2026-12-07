import { MOTION_STORAGE_KEY, renderMotionButton } from "../_lib/motion";

// The motion switch (see _lib/motion.ts). The state lives on the document as
// `data-motion="off"`, which the styles read, and is remembered between
// visits. Under reduced motion the switch is hidden by its styles and Set
// already holds its own components still.
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const reducedMotion = matchMedia(REDUCED_MOTION_QUERY);
const motionSwitch = document.querySelector(".site-motion");

// The looping videos in or near the viewport. A video loads nothing but its
// poster until it first gets here, and stops again when it leaves.
const nearVideos = new Set();

export const isMotionOff = () =>
  document.documentElement.dataset.motion === "off";

// A video plays while it is near the viewport and motion is on.
const applyVideos = () => {
  const still = isMotionOff() || reducedMotion.matches;

  for (const video of document.querySelectorAll("video[loop]")) {
    if (still || !nearVideos.has(video)) {
      video.pause();
    } else {
      video.play().catch(() => {});
    }
  }
};

const applyMotion = () => {
  const off = isMotionOff();

  // The button is rendered again so its icon and label follow the state.
  // Focus is put back if the button had it.
  if (motionSwitch) {
    const button = motionSwitch.querySelector("button");
    const focused = document.activeElement === button;

    button.outerHTML = renderMotionButton({
      disabled: button.disabled,
      paused: off,
    });

    if (focused) {
      motionSwitch.querySelector("button").focus({ preventScroll: true });
    }
  }

  applyVideos();

  // An animated image can't be paused, so it swaps to the still that Set
  // already offers under reduced motion. Each still source is limited to
  // reduced motion by its media query, so that condition is dropped and
  // the rest of the query, which picks the size, is kept.
  for (const source of document.querySelectorAll(
    "set-image[data-animated] source",
  )) {
    source.dataset.media ??= source.media;

    const media = source.dataset.media;
    const still = media
      .replace(REDUCED_MOTION_QUERY, "")
      .replace(/^ and /, "");

    source.media = off && still !== media ? still || "all" : media;
  }

  // The intro that plays over a sequenced image is left out while paused.
  // Set shows that layer with its own styles, which outrank the `hidden`
  // attribute, so this sets its display directly until Set has a way to
  // pause an image.
  for (const lead of document.querySelectorAll(
    'set-image[data-sequenced] [data-layer="lead"]',
  )) {
    lead.style.display = off ? "none" : "";
  }
};

// Shows the switch, applies the remembered state, and keeps it applied as
// videos come and go and the reduced-motion preference changes.
export const initMotion = () => {
  if (motionSwitch) {
    motionSwitch.hidden = false;
    // On the wrapper, since the button inside is replaced on each change.
    motionSwitch.addEventListener("click", (event) => {
      if (!event.target.closest("button")) {
        return;
      }

      if (isMotionOff()) {
        delete document.documentElement.dataset.motion;
      } else {
        document.documentElement.dataset.motion = "off";
      }

      try {
        localStorage.setItem(MOTION_STORAGE_KEY, isMotionOff() ? "off" : "on");
      } catch {
        // The choice still holds for this page.
      }

      applyMotion();
    });
  }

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
      }

      applyVideos();
    },
    { rootMargin: "50% 0px" },
  );

  for (const video of document.querySelectorAll("video[loop]")) {
    videoObserver.observe(video);
  }

  reducedMotion.addEventListener("change", applyVideos);
  applyMotion();
};

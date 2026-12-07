import { isMotionOff } from "./motion";

// Homepage: the header sits see-through over the hero, which is the logo.
// As soon as the hero's logo starts to pass under the header, the header gains
// its background and its own logo; scrolling back returns it to the opening
// state.
export const initHomeHeader = () => {
  const header = document.querySelector(".site-header[data-hero]");
  // The space above the hero's logo: its bottom edge is the logo's top edge.
  const heroLead = document.querySelector(".home-hero .lead");

  if (header && heroLead) {
    const headerSize = Math.round(header.getBoundingClientRect().height);

    new IntersectionObserver(
      ([entry]) => {
        // The lead leaves the area below the header at the moment the logo's
        // top edge reaches the header's bottom edge.
        const past = !entry.isIntersecting;

        header.dataset.hero = past ? "past" : "top";

        // Replay the logo's boot animation each time it returns. Under reduced
        // motion Set gives it no animation, so there is nothing to restart.
        if (past && !isMotionOff()) {
          for (const animation of header.getAnimations({ subtree: true })) {
            // Leave the header's own fade transitions alone.
            if (animation instanceof CSSAnimation) {
              animation.cancel();
              animation.play();
            }
          }
        }
      },
      { rootMargin: `-${headerSize}px 0px 0px 0px` },
    ).observe(heroLead);
  }
};

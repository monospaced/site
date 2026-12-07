import { renderSetButton } from "@monospaced/set-core";

/* Prototype: a switch that pauses and plays everything on the page that
   moves by itself. A candidate for Set, as a sibling to Lightswitch. Shared
   by the base layout, which renders it, and scripts/index.js, which runs
   it. */

/** Where the choice is remembered between visits: "on" or "off". */
export const MOTION_STORAGE_KEY = "site-motion";

/* The switch shows the action it will take, and its hidden label says the
   same. Set's Button has no live props, so the script renders it again when
   the state changes. */
export const renderMotionButton = ({
  disabled,
  paused,
}: {
  disabled: boolean;
  paused: boolean;
}): string =>
  renderSetButton({
    appearance: "text",
    disabled,
    icon: paused ? "play" : "pause",
    label: paused ? "Play motion" : "Pause motion",
    labelVisibility: "hidden",
    size: "lg",
    tone: "neutral",
  });

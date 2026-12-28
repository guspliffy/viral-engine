// Proof board for Set K — Kitchen at night (legend-gr-set-kitchen.mjs).
// Board interface: W, H, FPS, DUR, TIMELINE, draw(t), plus renderView(name, t) for stills & KB check.

import * as GR from "./legend-gr-look.mjs";
import { kitchen } from "./legend-gr-set-kitchen.mjs";

export const W = 1080;
export const H = 1920;
export const FPS = 24;
export const DUR = 5;

export const TIMELINE = [
  { t: 0, label: "kitchen-night-crack", note: "push=0, cloud breath, 4px branch sway, drifting dust" },
  { t: 2.5, label: "kitchen-night-mid", note: "cloud dim cycle, branch counter-sway" },
  { t: 3.5, label: "kitchen-door-push-start", note: "door crack opens 40px each side (push 0->1)" },
  { t: 5.0, label: "kitchen-door-push-1", note: "push=1 full open crack" },
];

export function renderKitchen({ t = 0, push = 0, reflection = null, headGap = 0 } = {}) {
  GR.resetIds();
  GR.mood("kitchen");
  const K = kitchen({ t, push, reflection, headGap });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`
    + GR.defs()
    + K.back
    + K.mid
    + K.front
    + K.light
    + GR.grade()
    + GR.vignette()
    + `</svg>`;
}

export const VIEWS = {
  kitchen: (t = 0) => renderKitchen({ t, push: 0 }),
  push1: (t = 0) => renderKitchen({ t, push: 1 }),
};

export function draw(t = 0) {
  const push = GR.sm(3.5, 4.75, t);
  return renderKitchen({ t, push });
}

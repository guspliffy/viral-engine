// Proof board for Set D: The Dinner Table (legend-gr-set-dinner.mjs).
// Covers: "over" tip 8->14 + lamp swing, "over" tip 0, "across", "near" lamp 0->1, and all 8 props at k=200.

import * as GR from "./legend-gr-look.mjs";
import {
  dinner,
  plateWhole, plateBroken, shard, wineGlass, fork, bread, waterDrops, carrot,
} from "./legend-gr-set-dinner.mjs";

export const W = 1080;
export const H = 1920;
export const FPS = 24;
export const DUR = 8;

export const TIMELINE = [
  { id: "over-tip",   from: 0.0, to: 2.0, label: "over: tip 8->14, lamp swings after" },
  { id: "over-level", from: 2.0, to: 3.5, label: "over: tip 0 (level)" },
  { id: "across",     from: 3.5, to: 5.0, label: "across: level plate-height view" },
  { id: "near",       from: 5.0, to: 6.5, label: "near: wall spot slides 260 px" },
  { id: "props",      from: 6.5, to: 8.0, label: "props: all 8 single things at k=200" },
];

function wrapSvg(body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${GR.defs()}${body}${GR.vignette()}</svg>`;
}

export function frameView(view, opts = {}) {
  GR.resetIds();
  GR.mood("dinner");
  const d = dinner(view, opts);
  return wrapSvg(d.back + d.table + d.plates + d.glasses + d.front + d.light);
}

export function frameProps(rot = 0) {
  GR.resetIds();
  GR.mood("dinner");
  const { M, E, fill, line, r1 } = GR;
  const bg = fill(`M0 0h${W}v${H}h-${W}z`, M.carpetD)
    + fill(`M40 40h${W - 80}v${H - 80}h-${W - 80}z`, M.walnutD, 0.72)
    + line(`M540 40V1880M40 500H1040M40 960H1040M40 1420H1040`, E.goldS, 1.4, 0.35);
  const body = bg
    + plateWhole(280, 270, 200, rot)
    + plateBroken(800, 270, 200, -rot)
    + wineGlass(280, 730, 200, rot * 0.6)
    + fork(800, 730, 200, -rot * 0.8)
    + bread(280, 1190, 200, rot * 0.5)
    + waterDrops(800, 1190, 200, -rot * 0.4)
    + carrot(280, 1650, 200, rot)
    + shard(640, 1560, 200, rot, 0) + shard(810, 1560, 200, -rot, 1) + shard(960, 1560, 200, rot, 2)
    + shard(640, 1740, 200, -rot, 3) + shard(810, 1740, 200, rot, 4) + shard(960, 1740, 200, -rot, 5);
  return wrapSvg(body);
}

export function draw(t) {
  const ct = GR.clamp(t, 0, DUR);
  if (ct < 2.0) {
    const u = GR.sm(0, 0.75, ct);
    return frameView("over", { t: ct, tip: GR.lerp(8, 14, u) });
  }
  if (ct < 3.5) {
    return frameView("over", { t: ct - 2.0, tip: 0 });
  }
  if (ct < 5.0) {
    return frameView("across", { t: ct - 3.5 });
  }
  if (ct < 6.5) {
    const u = GR.clamp((ct - 5.0) / 1.5);
    return frameView("near", { t: ct - 5.0, lamp: u });
  }
  const rot = (ct - 6.5) * 48;
  return frameProps(rot);
}

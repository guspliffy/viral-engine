// Jorogumo W1 shared proof board: the falls() water helper + pool() over EVERY view (dusk, F-RISE / F-BANK / F-WIDE also dawn) for 2 s at 12 fps,
// + rings, waterLine, swell on F-RISE (dawn) and stumpGone 0 -> 1 (the rip, the drag into the falls, the dark hole that stays) on F-STUMP and F-FRAME0. No people (a clean pass).
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/jorogumo/proof/shared-falls.mjs
//   node tools/svg2d/headcheck.mjs storyboards/series/legend/jorogumo/proof/shared-falls.mjs --fps 12
import * as FL from "../../../../../tools/svg2d/lib/legend-joro-falls.mjs";
import * as LJ from "../../../../../tools/svg2d/lib/legend-joro-look.mjs";
export const W = 1080, H = 1920, FPS = 12, HEAD = "", SUBS = { on: false };
const SC = [];
for (const v of FL.VIEW_NAMES) SC.push({ id: `${v}-dusk`, dur: 2, draw: (t) => FL.draw(v, t, { dawn: 0 }) });
for (const v of ["F-RISE", "F-BANK", "F-WIDE"]) SC.push({ id: `${v}-dawn`, dur: 2, draw: (t) => FL.draw(v, t, { dawn: 1, threat: 0.3 }) });
SC.push({ id: "helpers-F-RISE", dur: 2.4, draw: (t) => {   // rings (foot / axe / leg tip), waterLine + reflection, the swell, all moving
  LJ.resetIds(); const S = FL.pool("F-RISE", t, {}), wl = FL.waterLine("F-RISE", 470, 880, t), at = FL.anchor("F-RISE", "riseAt");
  return LJ.defs() + S.back + S.veil + S.mid + FL.swell(at.x, at.y, Math.min(1, t / 1.2), t) + wl.wrap(t > 1.2 ? `<rect x="${at.x - 90}" y="${at.y - 520}" width="180" height="520" fill="#d9a52c" opacity="0.9"/>` : "")
    + FL.rings([{ x: 320, y: 1500, t0: 0.2, k: 70 }, { x: 800, y: 1350, t0: 0.5, k: 50 }, { x: at.x + 160, y: at.y + 30, t0: 1.4, k: 40 }], t) + S.front + LJ.grade() + LJ.vignette() + LJ.grain(1); } });
SC.push({ id: "stump-rip-F-STUMP", dur: 3, draw: (t) => FL.draw("F-STUMP", t, { stumpGone: Math.min(1, t / 2.7), threat: 0.9 }) });
SC.push({ id: "stump-rip-F-FRAME0", dur: 3, draw: (t) => FL.draw("F-FRAME0", t, { stumpGone: Math.min(1, t / 2.7), threat: 0.9 }) });
SC.push({ id: "stump-after-dawn", dur: 1, draw: (t) => FL.draw("F-RISE", t, { dawn: 1, stumpGone: 1 }) });
export const TIMELINE = []; let t0 = 0;
for (const s of SC) { TIMELINE.push({ id: s.id, at: t0, end: +(t0 + s.dur).toFixed(3) }); t0 = +(t0 + s.dur).toFixed(3); }
export const DUR = t0;
export function draw(t) { const sh = TIMELINE.find((x) => t < x.end) ?? TIMELINE.at(-1), sc = SC.find((s) => s.id === sh.id); LJ.resetIds(); return sc.draw(Math.max(0, t - sh.at)); }

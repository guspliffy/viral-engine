// The Lusca, slice p2d: shots 7 (F-DRAG: the hand drags the rope down), 13 (F-FOREST: the forest of arms holds the hull), 22 (SHAFT: the light falls, the eye opens), 23 (SHAFT: the light goes out).
// Built from proof/scene-flat.mjs (7, 13, 22) + SHOT-SPEC-P1.md (7, 13) + SHOT-SPEC-P2.md (22, 23) + briefs/C1-slice-notes.md (p2d line). No people. u = t - x.t0 (board seconds).
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import * as LP from "../../../../tools/svg2d/lib/legend-lusca-plan.mjs";
import * as K from "../../../../tools/svg2d/lib/folklore/cast/lusca.mjs";
import { rope as ropeSvg } from "../../../../tools/svg2d/lib/legend-lusca-rope.mjs";
import { scene, warmPalms } from "../../../../tools/svg2d/lib/legend-lusca-scene-flat.mjs";
const { M, E } = LU, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const f2 = (v) => +v.toFixed(1);

// ---------------------------------------------------------------- shot 7: the hand holds (one squeeze, the read), then dragOff from 11.35 (u 0.25): straight down, gone 12.45, the rope follows, last end gone 12.60
function shot7(t, x) {
  const u = t - x.t0;
  return scene(x, t, { boat: { place: { local: LP.BOAT.cleat, px: [542, 590] } }, lusca: (c) => {
    const r = K.dragOff(u, { target: [540, 912], root: [540, 2900], dir: -90, k: 124, t0: 0.25, dur: 1.1, state: "rope", seed: 6, owner: "lusca.drag", via: [[600, 1500]] });
    const a = (r.pts.dir ?? -90) * Math.PI / 180, p = r.at, d = [Math.cos(a), Math.sin(a)];
    // the rope above the hand hangs from the cut stub; once the hand moves it is pulled after it and the free end leaves the frame at u 1.5
    const gone = sm((u - 1.2) / 0.3), lag = 520 * (0.4 + 0.6 * sm(1 - (u - 0.25) / 1.2));
    const tail = [p[0] - d[0] * lag, clamp(p[1] - 520, 640, 2000) + gone * 1500];
    const mid = [lerp(p[0], tail[0], 0.5) + 36 * Math.sin(u * 6) * clamp((u - 0.25) / 0.2), lerp(p[1], tail[1], 0.5)];
    const loops = ropeSvg([p, mid, tail], "cutEnd", t, { k: 124, seed: 3 });
    // below the hand: along the arm to the little anchor, 1.2 hh of rope
    const an = [p[0] + 6, p[1] + 150];
    const low = ropeSvg([p, an], "slack", t, { k: 124 }) + `<path d="M${f2(an[0] - 24)},${f2(an[1])}h48l-8,40h-32z" fill="${M.ink}" stroke="${E.ink}" stroke-width="3"/>`;
    const off = p[1] - 700 > 1920;   // the hand (about 640 px long above its wrist) has left the frame: nothing of the arm stays behind
    return { back: off ? "" : r.back, mid: loops + low, over: off ? "" : r.front };
  } });
}

// ---------------------------------------------------------------- shot 13: the forest. six hands on the hull from the start, two arrive at 29.3 and 29.7 (u 1.0, 1.4); the oars beat at 28.30-28.60
function shot13(t, x) {
  const u = t - x.t0;
  return scene(x, t, { boat: true, oars: true, lusca: (c) => {
    const line = [-120, -80, -40, 0, 40, 80, 120].map((X) => { const q = c.b.at("keel", X); return [q.x, q.y + 6]; });
    return { front: K.forest(line, u, { k: 112, n: 8, times: [-2, -2, -2, -2, -2, -2, 1.0, 1.4] }).svg };
  } });
}

// ---------------------------------------------------------------- shots 22, 23: the shaft. walls follow the light; the eye opens 53.30-53.77 (above the grade)
const eyeLook = (sh, at) => { const dx = sh.x - at[0], dy = sh.y - at[1], l = Math.hypot(dx, dy) || 1; return [clamp(dx / l), clamp(dy / l)]; };
function shaft(t, x, o = {}) {
  const u = t - x.t0, open = sm((t - 53.3) / 0.47), AT = [540, 1500];
  return scene(x, t, {
    boat: true,
    lusca: (c) => { const sh = c.shaft, w = K.walls(u, { light: [sh.x, sh.y], lit: x.lantern, n: 20, far: 6, seed: 3, clear: { at: AT, w: 480 } }); c.__w = w; return { front: w.front + warmPalms(w.pts, [sh.x, sh.y]) }; },
    extra: (c) => {
      const sh = c.shaft, light = o.light ? o.light(t) : 1;
      return { back: c.__w.back, above: (open > 0 ? K.eye(open, u, { at: AT, w: 640, light, look: eyeLook(sh, AT) }).svg : "") + (o.over ? o.over(t, u) : "") };
    },
  });
}
// shot 23: the eye keeps its light until the lantern dies (54.75), then a cold thin glint for 6 f, then only the dark; bubbles rise toward us, one, then six, the last covers the frame at 55.25
function bubbles23(t) {
  const W = 1080, out = [], b = (x0, y0, r, t0, sp, k) => { const s = t - t0; if (s < 0) return; const y = y0 - sp * s, x = x0 + 14 * Math.sin(5 * s + k), g = 1 + 0.5 * s; out.push(`<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r * g)}" fill="#bfd4dc" fill-opacity=".10" stroke="#cfe3ea" stroke-opacity=".35" stroke-width="3"/>`); };
  b(430, 1900, 26, 54.55, 700, 0);
  [[260, 36], [610, 30], [760, 44], [880, 28], [500, 40], [350, 34]].forEach(([bx, r], i) => b(bx, 1950, r, 54.85 + 0.07 * i, 800, i + 1));
  const s = clamp((t - 55.0) / 0.25), big = s > 0 ? `<circle cx="540" cy="${f2(2100 - 700 * s)}" r="${f2(150 + 1300 * s * s)}" fill="#a9c4cf" fill-opacity="${f2(0.5 * sm(s))}" stroke="#cfe3ea" stroke-opacity="${f2(0.4 * s)}" stroke-width="6"/>` : "";
  return out.join("") + big + (s > 0.6 ? `<rect width="${W}" height="1920" fill="#9fb9c4" fill-opacity="${f2(0.45 * sm((s - 0.6) / 0.4))}"/>` : "");
}
const light23 = (t) => (t < 54.5 ? 1 : t < 54.75 ? (t >= 54.62 && t < 54.71 ? 0.45 : 0.7) : t < 54.95 ? 0.15 : 0);

export const shots = [
  { shot: 7, draw: shot7 },
  { shot: 13, draw: shot13 },
  { shot: 22, draw: (t, x) => shaft(t, x) },
  { shot: 23, draw: (t, x) => shaft(t, x, { light: light23, over: (tt) => bubbles23(tt) }) },
];

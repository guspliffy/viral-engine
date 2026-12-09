// Crime set bank: STREET (Codex plate street, Round 3). Rainy dusk: a warm-lit arched stone facade on the left receding to the back right, wide wet flagstone sidewalk with warm reflections,
// an iron street lamp mid-right, trees, a square with lamps and pale buildings in mist at the back right. For the Teller's "umbrella" key (walking in the rain).
//   import { streetSet, camXform, lightAt, figureFilter, A, defs } from ".../crime/sets/street.mjs";
//   const S = streetSet({ t, cam: { z: 1.06, x: 20, y: 0 } });               // all strings are 1080x1920 frame px, camera already applied
//   svg = S.back + S.mid + <g transform={S.xf.ground}> S.reflect(figureSvg, x, y, t) + the figure group (filter: figureFilter(x, y, t)) </g> + S.front + S.light
// Arguments  t seconds (every living part is a pure function of t, hash-seeded) | cam { z, x, y } zoom about the frame centre, pan in px of the actor plane
// Returns    back   defs + sky (0.8: sky, far square, far lamps and trees; far rain) + facade (0.92: window glow pulses; mid-far rain) + the big tree (0.93) + the lamp (0.97: lantern glow pulses)
//            mid    wet ground (1.0 = the ACTOR PLANE): puddle ripples (ring sets in 2 depth bands), shimmering reflection streaks under the lamp and windows, rain that hits the ground
//            front  the near leaf branch (1.1) + near rain (thick, fast, bright) + a few big drops
//            light  screen-blend light: lamp halo, window spill on the wet stone, cool dusk wash, vignette
//            xf { ground }   camXform of the actor plane    reflect(svg, x, y, t, op)  a rippled mirrored copy of a figure under its feet (put BEFORE the figure)    shadow(x, y, rx, ry, op)    defs    A
// Camera     layer depth d: scale 1 + (z - 1) d, shift -d (x, y). Depths 0.8 / 0.92 / 0.93 / 0.97 / 1.0 / 1.1. Keep x <= 540 (z - 1). Hole test passes for z 1.04 pan 20 and z 1.15 pan 80 / 40.
// Anchors    frame px, camera 0 (plate px x 1.148).  A.floor { horizonY, scaleAt(y) } adult head px at sidewalk row y (camera 1.5 m, eye line = horizon; head = 0.2365 m x px per m)
//            A.walk { pts, at(u) -> { x, y, head } }  the walk line near (u 0, bottom of frame) -> far (u 1, toward the square), parallel to the facade, in the middle of the sidewalk
//            A.lamp { x, base, top, lantern: { x, y } }   A.facadeBase [[x, y] ...] (the sidewalk edge at the building)   A.curb (the lamp-side edge)   A.vp (vanishing point of the sidewalk lines)
// Light      lightAt(x, y, t) -> { warm, cool } (cool dusk everywhere, warm under the lamp and the lit windows); figureFilter(x, y, t) -> CSS filter string (cool, a little darker; warm near lamp / windows)
// Layers     WebP with alpha in assets/crime-sets/street/ (in git), built by sets/prep-crime-sets.sh street. The page must be allowed file:// images.
// Living     RAIN in 3 depth layers (far in back, mid on the ground, near in front; slant -0.14 as painted), ripples in the puddles, flickering reflection streaks, lamp + window glow pulses, mist drift.
import { camXform, camMatrix, loadSet, makeLight, glow, rain, ripples, reflection, shadow as shadowFn, along, rng, defs, f1, f3, W, H, PX, PY, TAU, slow, clamp, breathe } from "./common.mjs";
export { camXform, camMatrix, defs };
const SET = loadSet("street"), { g } = SET;
const HZ = 806 * PY, VPX = 716 * PX, EYE = 1.5, SLANT = -0.14;
const WALK = [[300, 1672], [686, 870]].map(([x, y]) => [x * PX, y * PY]);
export const A = {
  floor: { horizonY: f1(HZ), scaleAt: (y) => 0.2365 * (y - HZ) / EYE },
  walk: { pts: WALK.map(([x, y]) => [f1(x), f1(y)]), at: (u) => { const [x, y] = along(WALK, u); return { x: f1(x), y: f1(y), head: f1(0.2365 * (y - HZ) / EYE) }; } },
  lamp: { x: f1(802 * PX), base: f1(975 * PY), top: f1(432 * PY), lantern: { x: f1(799 * PX), y: f1(495 * PY) } },
  facadeBase: [[0, 1087], [100, 1052], [330, 987], [548, 892]].map(([x, y]) => [f1(x * PX), f1(y * PY)]),
  curb: [[870, 1672], [802, 975]].map(([x, y]) => [f1(x * PX), f1(y * PY)]), vp: [f1(VPX), f1(HZ)],
};
const L = makeLight([
  { x: 540, y: 1000, rx: 2200, ry: 2200, k: 0.7, kind: "cool" },
  { x: A.lamp.x, y: A.lamp.lantern.y + 60, rx: 380, ry: 520, k: 0.95, kind: "warm", pulse: (t) => breathe(t, 0.5, 0.3, 0.05) },
  { x: 220, y: 900, rx: 330, ry: 560, k: 0.6, kind: "warm", pulse: (t) => breathe(t, 0.21, 1.1, 0.06) },
]);
export const lightAt = L.lightAt;
export const figureFilter = (x, y, t = 0) => L.figureFilter(x, y, t, { sepia: 0.02, bright: 0.86, hue: 3 });
const WINS = [[135, 560, 78, 250, 0.2], [325, 640, 52, 200, 1.3], [437, 685, 36, 140, 2.2], [507, 700, 24, 110, 3.1]];     // lit windows: plate x, y centre, rx, ry, phase
const STREAKS = [[130, 0.26], [330, 0.2], [430, 0.2], [800, 0.3], [520, 0.08], [600, 0.1]];                                     // reflection columns on the stone: plate x, strength
const streaks = (t) => STREAKS.map(([x, k], c) => Array.from({ length: 16 }, (_, i) => { const r = rng(900 + c * 40 + i), y = 1090 + r() * 560, w = (6 + 10 * r()) * (0.6 + (y - 1000) / 900), f = 0.35 + 0.5 * r(), o = k * (0.35 + 0.65 * (0.5 + 0.5 * slow(t, f, r() * 6.28)));
  return `<ellipse cx="${f1(x + 5 * slow(t, 0.4 + 0.3 * r(), r() * 6))}" cy="${f1(y)}" rx="${f1(w)}" ry="${f1(1.2 + (y - 1000) / 400)}" fill="${c === 3 ? "#ffd890" : "#ffcf7a"}" opacity="${f3(o)}"/>`; }).join("")).join("");

export function streetSet({ t = 0, cam = {} } = {}) {
  const farRain = rain(t, { n: 70, seed: 11, slant: SLANT, len: 55, speed: 700, w: 0.9, op: 0.28, box: [560 * PX, 0, W + 40, 900 * PY], col: "#dbe6fa" });
  const midRain = rain(t, { n: 60, seed: 12, slant: SLANT, len: 90, speed: 1100, w: 1.3, op: 0.3, box: [0, 0, W + 60, 1100 * PY], col: "#e6efff" });
  const winGlow = WINS.map(([x, y, rx, ry, p]) => glow(x * PX, y * PY, rx * PX * 1.1, ry * PY * 1.1, 0.2 * breathe(t, 0.18, p, 0.08))).join("");
  const lamp = glow(A.lamp.lantern.x, A.lamp.lantern.y, 70, 80, 0.8 * breathe(t, 0.5, 0.3, 0.06), "cs-white");
  const mist = `<rect x="${f1(560 * PX)}" y="${f1(560 * PY)}" width="${W}" height="${f1(330 * PY)}" fill="#b4c4dc" opacity="${f3(0.08 + 0.03 * slow(t, 0.05))}" filter="url(#cs-blur)"/>`;
  const back = defs + g(cam, "sky", farRain + mist) + g(cam, "facade", `<g style="mix-blend-mode:screen">${winGlow}</g>` + `<g clip-path="none">${rain(t, { n: 40, seed: 13, slant: SLANT, len: 70, speed: 900, w: 1.1, op: 0.24, box: [0, 0, 560 * PX, 1100 * PY] })}</g>`) + g(cam, "tree") + g(cam, "lamp", lamp);
  const rip = ripples(t, { n: 26, seed: 5, box: [60, 930 * PY, 1000, 1660 * PY], yFar: 880 * PY, yNear: 1672 * PY, kFar: 0.12, kNear: 0.26, rmaxFar: 9, rmaxNear: 36, period: 1.4 });
  const mid = g(cam, "ground", `<g style="mix-blend-mode:screen">${streaks(t).replace(/cx="([\d.\-]+)"/g, (m, v) => `cx="${f1(+v * PX)}"`).replace(/cy="([\d.\-]+)"/g, (m, v) => `cy="${f1(+v * PY)}"`)}</g>${rip}${midRain}`);
  const nearRain = rain(t, { n: 26, seed: 14, slant: SLANT * 1.2, len: 200, speed: 1900, w: 2.6, op: 0.34, box: [0, 0, W + 120, H], col: "#eef4ff" });
  const front = g(cam, "branch") + `<g transform="${camXform(cam, 1.1)}">${nearRain}</g>`;
  const light = `<g transform="${camXform(cam, 1)}">${glow(A.lamp.x, 1500 * PY, 260, 520, 0.12 * breathe(t, 0.5, 0.3, 0.06))}${glow(250, 1380, 300, 420, 0.07 * breathe(t, 0.21, 1.1, 0.06))}</g><rect width="${W}" height="${H}" fill="#2a3a66" opacity="0.1" style="mix-blend-mode:multiply"/><rect width="${W}" height="${H}" fill="url(#cs-vig)"/>`;
  return { back, mid, front, light, xf: { ground: camXform(cam, 1) }, reflect: (svg, x, y, tt = t, op = 0.35) => reflection(svg, x, y, tt, op), shadow: shadowFn, defs, A };
}

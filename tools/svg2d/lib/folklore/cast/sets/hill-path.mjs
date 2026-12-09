// Folklore set bank, set 5: the HILL PATH (Codex plate hill-path-2): looking down the slope to the loch along a winding dirt path, heather, a rowan with red berries on
// the right, a lit dry-stone wall corner bottom-left (the lamp is off frame), moon, clouds, hills.
//   import { hillPathSet, camXform, lightAt, figureFilter, A, defs } from ".../cast/sets/hill-path.mjs";
//   const S = hillPathSet({ t, cam: { z: 1.06, x: 20, y: 0 } });               // all strings are 1080x1920 frame px, camera already applied
//   svg = S.back + S.mid + <g transform="${S.xf.ground}"> actors on the path </g> + S.front + S.light      (xf.ground = camXform(cam, 1); pass `cam` to the actors' group)
//   Place a figure with  const p = A.path.at(u); x = p.x, y = p.y (feet), H = p.scale * ratio  (adult head px; Resi 0.86, Mama 1.0), u 0 = bottom of the frame .. 1 = the far end at the loch.
// Arguments  t seconds (every living part is a pure function of t) | cam { z zoom about the frame centre (1 = none), x y pan in px of the actor plane (the ground) }
// Returns    back   defs + sky (0.62) + far hills (0.72) + loch with the moon glint (0.78) + the rowan (0.95, sways around its foot)
//            mid    ground (1.0 = the ACTOR PLANE): path, slopes, heather, rocks, the lit wall; graded warm near the lamp (bottom-left), cool moonlight further away; sways in bands
//            front  depth 1.08: a soft shade at the bottom edge and a few drifting night motes
//            light  screen-blend light over everything: lamp glow (pulses, bottom-left), cool moon wash, vignette
//            xf { ground } camXform string of the actor plane     shadow(x, y, rx, ry, op) -> a soft contact-shadow ellipse (frame px)     defs (also in back; also exported)
// Camera     layer depth d: scale 1 + (z - 1) d, shift -d (x, y). Parallax 0.62 sky / 0.72 hills / 0.78 loch / 0.95 rowan / 1.0 ground / 1.08 front. Keep x <= 540 (z - 1) so no
//            frame edge shows. A pan of 20 px is covered (each far layer keeps >= 25 frame px of filled colour behind the nearer cut).
// Anchors    A.path { at(u) -> { x, y, scale } for u 0..1 (0 near, bottom of frame; 1 far, where the path meets the loch), pts (the centre line in frame px), width(u) }
//            A.ground { horizonY, scaleAt(y) } adult head px at ground row y (150 at the frame bottom, linear from the horizon at the loch shore)
//            A.lamp { x, y } (off frame, bottom-left)   A.wall { x, y, w, h } (the lit stones)   A.tree { x, y (foot) }   A.loch { x, y (shore end of the path) }   A.moon { x, y }
// Light      lightAt(x, y, t) -> { warm, cool } 0..1 (lamp warm bottom-left, moon cool elsewhere); figureFilter(x, y, t) -> CSS filter string for an actor group
// Layers     WebP with alpha in assets/folklore-sets/hill-path/ (in git), built by sets/prep-hill-path.sh. The page must be allowed file:// images.
// Living     lamp glow pulse, moon glint shimmer on the loch, heather and grass sway (travelling wave over horizontal bands), the rowan sways around its foot, a few motes.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { camXform, camMatrix } from "./cabin.mjs";
import { NIGHT_DEFS, moonTint, gradeNight } from "./night.mjs";
export { gradeNight };
export { camXform, camMatrix };
const DIR = fileURLToPath(new URL("../../../../../../assets/folklore-sets/hill-path/", import.meta.url));
const LJ = JSON.parse(readFileSync(`${DIR}layers.json`)), LY = LJ.layers;
const W = 1080, H = 1920, PX = W / 941, PY = H / 1672;
const f1 = (v) => Math.round(v * 10) / 10, f3 = (v) => Math.round(v * 1000) / 1000;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const TAU = Math.PI * 2;
export const DEPTH = { sky: 0.62, hills: 0.72, loch: 0.78, tree: 0.95, mid: 1.0, front: 1.08 };

// ---- anchors (frame px, camera 0). Centre line of the path measured on the plate (plate px), near -> far
const PTS = [[520, 1672], [510, 1560], [500, 1450], [500, 1340], [503, 1260], [492, 1190], [485, 1140], [537, 1100], [595, 1060], [597, 1020], [527, 980], [477, 940], [500, 900], [500, 860], [495, 820], [490, 802]].map(([x, y]) => [x * PX, y * PY]);
const SEG = PTS.slice(1).map((p, i) => Math.hypot(p[0] - PTS[i][0], p[1] - PTS[i][1])), TOT = SEG.reduce((a, b) => a + b, 0);
const HORIZON = 790 * PY, K = 150 / (H - HORIZON);
const pathAt = (u) => { let d = clamp(u) * TOT, i = 0; while (i < SEG.length - 1 && d > SEG[i]) { d -= SEG[i]; i++; } const k = d / SEG[i], x = PTS[i][0] + (PTS[i + 1][0] - PTS[i][0]) * k, y = PTS[i][1] + (PTS[i + 1][1] - PTS[i][1]) * k; return { x: f1(x), y: f1(y), scale: f1(K * (y - HORIZON)) }; };
export const A = {
  path: { at: pathAt, pts: PTS.map(([x, y]) => [f1(x), f1(y)]), width: (u) => f1(pathAt(u).scale * 7) },
  ground: { horizonY: f1(HORIZON), scaleAt: (y) => K * (y - HORIZON) },
  lamp: { x: f1(-60 * PX), y: f1(1330 * PY) }, wall: { x: f1(0), y: f1(955 * PY), w: f1(250 * PX), h: f1(360 * PY) }, tree: { x: f1(815 * PX), y: f1(845 * PY) },
  loch: { x: f1(490 * PX), y: f1(802 * PY) }, moon: { x: f1(663 * PX), y: f1(170 * PY) },
};

// ---- light
export const lampPulse = (t) => 0.62 + 0.1 * Math.sin(TAU * 0.7 * t + 0.6) + 0.06 * Math.sin(TAU * 1.9 * t + 2.1) + 0.03 * Math.sin(TAU * 3.1 * t);
export function lightAt(x, y, t = 0) {
  const warm = clamp(Math.exp(-(((x - A.lamp.x) / 620) ** 2 + ((y - A.lamp.y) / 700) ** 2)) * lampPulse(t) / 0.62 * 1.1);
  return { warm, cool: clamp(1 - warm) };
}
export const figureFilter = (x, y, t = 0) => { const { warm, cool } = lightAt(x, y, t); return `${moonTint(cool * (1 - warm))}sepia(${f1(0.04 + 0.22 * warm)}) saturate(${f3(0.9 + 0.14 * warm)}) hue-rotate(${f1(-5 * cool)}deg) brightness(${f3(0.76 + 0.2 * warm)})`; };

// ---- helpers
const href = (n) => `file://${DIR}${LY[n].file}`;
const img = (n) => { const r = LY[n]; return `<image href="${href(n)}" x="${f1(r.x)}" y="${f1(r.y)}" width="${f1(r.w)}" height="${f1(r.h)}"/>`; };
function swayed(n, t, amp, f, bh = 16, tw = 0.02) {
  const r = LY[n]; let s = "";
  for (let y0 = r.y; y0 < r.y + r.h; y0 += bh) {
    const h = Math.min(bh + 1, r.y + r.h - y0), yc = y0 + h / 2;
    const dx = amp * (Math.sin(TAU * f * t + tw * yc) + 0.45 * Math.sin(TAU * f * 2.3 * t + 2.1 + tw * 1.7 * yc)) / 1.45;
    s += `<svg x="0" y="${f1(y0)}" width="${W}" height="${f1(h)}" viewBox="0 ${f1(y0)} ${W} ${f1(h)}"><image href="${href(n)}" x="${f1(r.x + dx)}" y="${f1(r.y)}" width="${f1(r.w)}" height="${f1(r.h)}"/></svg>`;
  }
  return s;
}
export const defs = `<defs>
<radialGradient id="kh-shad"><stop offset="0" stop-color="#050a18" stop-opacity="0.7"/><stop offset="0.6" stop-color="#050a18" stop-opacity="0.4"/><stop offset="1" stop-color="#050a18" stop-opacity="0"/></radialGradient>
<radialGradient id="kh-lamp" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffb450" stop-opacity="1"/><stop offset="0.4" stop-color="#ff9030" stop-opacity="0.45"/><stop offset="1" stop-color="#ff8020" stop-opacity="0"/></radialGradient>
<radialGradient id="kh-moon" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#7a9cf0" stop-opacity="0.8"/><stop offset="1" stop-color="#4a68c0" stop-opacity="0"/></radialGradient>
<radialGradient id="kh-vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#02040c" stop-opacity="0"/><stop offset="1" stop-color="#02040c" stop-opacity="0.5"/></radialGradient>
<radialGradient id="kh-glint"><stop offset="0" stop-color="#fff3cf" stop-opacity="1"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient>
<linearGradient id="kh-near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#020806" stop-opacity="0"/><stop offset="1" stop-color="#020806" stop-opacity="0.38"/></linearGradient>
</defs>`;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const MOTES = Array.from({ length: 12 }, (_, i) => { const r = rng(700 + i); return { x: r() * W, y: r() * H, v: 4 + r() * 8, a: 12 + r() * 26, f: 0.08 + r() * 0.15, p: r() * TAU, r: 1.2 + r() * 1.8 }; });
// moon glint on the water (plate px of the loch layer): bars in a column under the moon's x, breathing at different rates
const GLINT = Array.from({ length: 18 }, (_, i) => { const r = rng(800 + i); return { y: 571 + i * 4.6, w: 14 + i * 1.5, dx: (r() - 0.5) * 8, f: 0.3 + r() * 0.5, p: r() * TAU }; });
const glint = (t) => GLINT.map((g) => { const k = 0.5 + 0.5 * Math.sin(TAU * g.f * t + g.p), w = g.w * (0.7 + 0.5 * k); return `<ellipse cx="${f1(498 + g.dx + 3 * Math.sin(TAU * 0.2 * t + g.p))}" cy="${f1(g.y)}" rx="${f1(w)}" ry="1.6" fill="url(#kh-glint)" opacity="${f3(0.2 + 0.4 * k)}"/>`; }).join("");

// ---- the set
export function hillPathSet({ t = 0, cam = {} } = {}) {
  const g = (d, s) => `<g transform="${camXform(cam, d)}">${s}</g>`, PL = `scale(${f3(PX)} ${f3(PY)})`;
  const ang = 0.5 * Math.sin(TAU * 0.17 * t) + 0.22 * Math.sin(TAU * 0.43 * t + 1.0);
  const tree = g(DEPTH.tree, `<g transform="rotate(${f3(ang)} ${f1(A.tree.x)} ${f1(A.tree.y)})">${img("tree")}</g>`);
  const back = defs + NIGHT_DEFS + g(DEPTH.sky, img("sky")) + g(DEPTH.hills, img("hills")) + g(DEPTH.loch, img("loch") + `<g transform="${PL}" style="mix-blend-mode:screen">${glint(t)}</g>`) + tree;
  const mid = g(DEPTH.mid, swayed("ground", t, 1.3, 0.28));
  const motes = MOTES.map((m) => `<circle cx="${f1((m.x + m.a * Math.sin(TAU * m.f * t + m.p) + W) % W)}" cy="${f1(((m.y - m.v * t) % H + H) % H)}" r="${f1(m.r)}" fill="#c9d6ff" opacity="0.13"/>`).join("");
  const front = g(DEPTH.front, `<rect x="-80" y="1600" width="${W + 160}" height="${H - 1600 + 80}" fill="url(#kh-near)"/>${motes}`);
  const L = lampPulse(t) / 0.62;
  const light = g(1, `<ellipse cx="${f1(A.lamp.x + 40)}" cy="${f1(A.lamp.y - 60)}" rx="520" ry="640" fill="url(#kh-lamp)" opacity="${f3(0.3 * L)}" style="mix-blend-mode:screen"/>
   <ellipse cx="60" cy="1230" rx="200" ry="260" fill="url(#kh-lamp)" opacity="${f3(0.3 * L)}" style="mix-blend-mode:screen"/>
   <ellipse cx="640" cy="1000" rx="520" ry="700" fill="url(#kh-moon)" opacity="0.06" style="mix-blend-mode:screen"/>`) + `<rect width="${W}" height="${H}" fill="url(#kh-vig)"/>`;
  const shadow = (x, y, rx, ry, op = 1) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#kh-shad)" opacity="${f3(op)}"/>`;
  return { back, mid, front, light, xf: { ground: camXform(cam, 1) }, shadow, defs, A };
}

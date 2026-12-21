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
//            haze   S.haze({ x, y, w, h, t, kind: "mist" | "glint" }) -> svg to draw BEHIND a dark figure (in the actor group, before the figure, frame px, centre x y) so it reads on dark heather / night water:
//                   mist = soft ellipse w x h, #8c96c8 at 40 %, drifting ~8 px/s side to side (use ~1080 x 260 across the path bend behind a dark hide; a figure is ~#1c2030)
//                   glint = a moon-glint streak w px wide (default 420) x h tall (default 44): 7 thin bars that flicker and slide; for a dark figure standing in front of the loch
//            xf { ground } camXform string of the actor plane     shadow(x, y, rx, ry, op) -> a soft contact-shadow ellipse (frame px)     defs (also in back; also exported)
// Camera     layer depth d: scale 1 + (z - 1) d, shift -d (x, y). Parallax 0.62 sky / 0.72 hills / 0.78 loch / 0.95 rowan / 1.0 ground / 1.08 front. Keep x <= 540 (z - 1) so no
//            frame edge shows. A pan of 20 px is covered (each far layer keeps >= 25 frame px of filled colour behind the nearer cut).
// Anchors    A.path { at(u) -> { x, y, scale } for u 0..1 (0 near, bottom of frame; 1 far, where the path meets the loch), pts (the centre line in frame px), width(u) }
//            A.ground { horizonY, scaleAt(y) } adult head px at ground row y (150 at the frame bottom, linear from the horizon at the loch shore)
//            A.lamp { x, y } (off frame, bottom-left)   A.wall { x, y, w, h } (the lit stones)   A.tree { x, y (foot) }   A.loch { x, y (shore end of the path) }   A.moon { x, y }
// Light      lightAt(x, y, t) -> { warm, cool } 0..1 (lamp warm bottom-left, moon cool elsewhere); figureFilter(x, y, t) -> CSS filter string for an actor group
// Layers     WebP with alpha in assets/folklore-sets/hill-path/ (in git), built by sets/prep-hill-path.sh. The page must be allowed file:// images.
// Moon glint (Fable 9 Dec): the plate baked its streak ~200 px left of the moon; the MOON is moved over the streak (moon.webp drawn at A.moon.x; the plate moon removed from sky.webp), the streak stays as painted;
//            plus 9 flickering ~6 px glint bands and 6 drifting crest dashes on that column. the column is left of the rowan, so the reflection shows.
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
// The plate's moon sat ~200 px right of its baked water streak (and behind-the-rowan side): the moon is MOVED over the streak (skyFix swaps
// a soft disc of sky between the two spots), so the plate's own reflection stays and lines up. Old moon centre 663 plate px.
const MOON0 = 663 * PX, MOON_X = 8.5 + 1100 * 0.5;   // streak centre in frame px (loch layer x + 1100 layer px * 0.5)
export const A = {
  path: { at: pathAt, pts: PTS.map(([x, y]) => [f1(x), f1(y)]), width: (u) => f1(pathAt(u).scale * 7) },
  ground: { horizonY: f1(HORIZON), scaleAt: (y) => K * (y - HORIZON) },
  lamp: { x: f1(-60 * PX), y: f1(1330 * PY) }, wall: { x: f1(0), y: f1(955 * PY), w: f1(250 * PX), h: f1(360 * PY) }, tree: { x: f1(815 * PX), y: f1(845 * PY) },
  loch: { x: f1(490 * PX), y: f1(802 * PY) }, moon: { x: f1(MOON_X), y: f1(170 * PY) },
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
<radialGradient id="kh-mistg" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#8c96c8" stop-opacity="1"/><stop offset="0.55" stop-color="#8c96c8" stop-opacity="0.7"/><stop offset="1" stop-color="#8c96c8" stop-opacity="0"/></radialGradient>
<radialGradient id="kh-gmg" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="0.72" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<mask id="kh-gm" maskUnits="userSpaceOnUse" x="900" y="20" width="400" height="400"><ellipse cx="1100" cy="205" rx="185" ry="180" fill="url(#kh-gmg)"/></mask>
<linearGradient id="kh-near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#020806" stop-opacity="0"/><stop offset="1" stop-color="#020806" stop-opacity="0.38"/></linearGradient>
</defs>`;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const MOTES = Array.from({ length: 12 }, (_, i) => { const r = rng(700 + i); return { x: r() * W, y: r() * H, v: 4 + r() * 8, a: 12 + r() * 26, f: 0.08 + r() * 0.15, p: r() * TAU, r: 1.2 + r() * 1.8 }; });
// moon glint on the water. The plate bakes a streak ~200 px left of the moon: `lochFix` paints it out and re-draws it at the moon x (see the header). Layer px: 1 layer px = 0.5 frame px, origin (LX, LY).
const LX = LY.loch.x, LYY = LY.loch.y, LK = LY.loch.w / 1804, GSHIFT = (A.moon.x - (LX + 1100 * LK)) / LK;   // 1100 = streak centre in the loch layer (layer px)
const lochImg = (x, y, w, h) => `<image href="${href("loch")}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const tile = (dest, flip) => { const c = `<svg x="${dest - 2}" y="0" width="214" height="643" viewBox="678 0 214 643" overflow="hidden">${lochImg(0, 0, 1804, 643)}</svg>`; return flip ? `<g transform="translate(${2 * dest + 210} 0) scale(-1 1)">${c}</g>` : c; };
const lochFix = `<g transform="translate(${LX} ${LYY}) scale(${LK})"><g mask="url(#kh-gm)">${tile(740, true)}${tile(950, false)}${tile(1160, true)}</g>
  <g transform="translate(${f1(GSHIFT)} 0)"><g mask="url(#kh-gm)">${lochImg(0, 0, 1804, 643)}</g></g></g>`;
const GLINT = Array.from({ length: 18 }, (_, i) => { const r = rng(800 + i); return { y: 571 + i * 4.6, w: 14 + i * 1.5, dx: (r() - 0.5) * 8, f: 0.3 + r() * 0.5, p: r() * TAU }; });   // soft shimmer bars, plate px
const GCOL = A.moon.x;
const MY = 170 * PY;
const skyFix = `<image href="file://${DIR}moon.webp" x="${f1(MOON_X - 130)}" y="${f1(MY - 130)}" width="260" height="260"/>`;   // sky.webp has the plate moon removed (fix-hill-moon.py); the moon is drawn here over the streak
// 9 flickering glint bands (6 px thick, slide 6 px, flicker 50-100 % on 0.8-1.4 s) + 6 crest dashes (3 px x 40-70 px) on the moon column; frame px, drawn in the loch group
const BANDS = Array.from({ length: 9 }, (_, i) => { const r = rng(900 + i); return { y: 664 + i * 16.5 + r() * 4, w: 90 + i * 32 + r() * 24, per: 0.8 + 0.6 * r(), p: r(), sp: 2.2 + 1.6 * r(), q: r() * TAU }; });
const DASH = Array.from({ length: 6 }, (_, i) => { const r = rng(950 + i); return { y: 676 + i * 20 + r() * 10, len: 40 + 30 * r(), x0: 340 + r() * 330, v: 6 + 3 * r(), per: 4 + 2 * r(), p: r() }; });
const glintBands = (t) => BANDS.map((b) => { const fl = 0.5 + 0.5 * Math.sin(TAU * (t / b.per + b.p)), o = 0.5 + 0.5 * fl; return `<ellipse cx="${f1(GCOL + 3 * Math.sin(TAU * t / (b.per * 3) + b.q))}" cy="${f1(b.y)}" rx="${f1(b.w * (0.85 + 0.15 * fl) / 2)}" ry="3" fill="url(#kh-glint)" opacity="${f3(0.75 * o)}"/>`; }).join("");
const crestDashes = (t) => DASH.map((d) => { const ph = (t / d.per + d.p) % 1, a = Math.min(1, ph / 0.3, (1 - ph) / 0.3), x = 340 + (((d.x0 - 340 + d.v * t) % 330) + 330) % 330; return `<rect x="${f1(x)}" y="${f1(d.y)}" width="${f1(d.len)}" height="3" rx="1.5" fill="#aab4e6" opacity="${f3(0.5 * a)}" style="mix-blend-mode:screen"/>`; }).join("");
const glint = (t) => GLINT.map((g) => { const k = 0.5 + 0.5 * Math.sin(TAU * g.f * t + g.p), w = g.w * (0.7 + 0.5 * k); return `<ellipse cx="${f1(GCOL / PX + g.dx + 3 * Math.sin(TAU * 0.2 * t + g.p))}" cy="${f1(g.y)}" rx="${f1(w)}" ry="1.6" fill="url(#kh-glint)" opacity="${f3(0.2 + 0.4 * k)}"/>`; }).join("");

// ---- the set
export function hillPathSet({ t = 0, cam = {} } = {}) {
  const g = (d, s) => `<g transform="${camXform(cam, d)}">${s}</g>`, PL = `scale(${f3(PX)} ${f3(PY)})`;
  const ang = 0.5 * Math.sin(TAU * 0.17 * t) + 0.22 * Math.sin(TAU * 0.43 * t + 1.0);
  const tree = g(DEPTH.tree, `<g transform="rotate(${f3(ang)} ${f1(A.tree.x)} ${f1(A.tree.y)})">${img("tree")}</g>`);
  const back = defs + NIGHT_DEFS + g(DEPTH.sky, img("sky") + skyFix) + g(DEPTH.hills, img("hills")) + g(DEPTH.loch, img("loch") + `<g transform="${PL}" style="mix-blend-mode:screen">${glint(t)}</g><g style="mix-blend-mode:screen">${glintBands(t)}</g>${crestDashes(t)}`) + tree;
  const mid = g(DEPTH.mid, swayed("ground", t, 1.3, 0.28));
  const motes = MOTES.map((m) => `<circle cx="${f1((m.x + m.a * Math.sin(TAU * m.f * t + m.p) + W) % W)}" cy="${f1(((m.y - m.v * t) % H + H) % H)}" r="${f1(m.r)}" fill="#c9d6ff" opacity="0.13"/>`).join("");
  const front = g(DEPTH.front, `<rect x="-80" y="1600" width="${W + 160}" height="${H - 1600 + 80}" fill="url(#kh-near)"/>${motes}`);
  const L = lampPulse(t) / 0.62;
  const light = g(1, `<ellipse cx="${f1(A.lamp.x + 40)}" cy="${f1(A.lamp.y - 60)}" rx="520" ry="640" fill="url(#kh-lamp)" opacity="${f3(0.3 * L)}" style="mix-blend-mode:screen"/>
   <ellipse cx="60" cy="1230" rx="200" ry="260" fill="url(#kh-lamp)" opacity="${f3(0.3 * L)}" style="mix-blend-mode:screen"/>
   <ellipse cx="640" cy="1000" rx="520" ry="700" fill="url(#kh-moon)" opacity="0.06" style="mix-blend-mode:screen"/>`) + `<rect width="${W}" height="${H}" fill="url(#kh-vig)"/>`;
  const shadow = (x, y, rx, ry, op = 1) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#kh-shad)" opacity="${f3(op)}"/>`;
  // haze: see the header. Pure function of t.
  const haze = ({ x, y, w = 420, h = 44, t: tt = t, kind = "mist" } = {}) => {
    if (kind === "glint") return `<g style="mix-blend-mode:screen">${Array.from({ length: 7 }, (_, i) => { const r = rng(1200 + i), u = (i - 3) / 3.5, ww = w * (1 - 0.45 * Math.abs(u)) * (0.7 + 0.3 * r()), fl = 0.5 + 0.5 * Math.sin(TAU * (tt / (0.8 + 0.6 * r()) + r()));
      return `<ellipse cx="${f1(x + (r() - 0.5) * 0.12 * w + 5 * Math.sin(TAU * tt / (2.4 + 2 * r()) + 6 * r()))}" cy="${f1(y + u * h / 2)}" rx="${f1(ww / 2)}" ry="${f1(Math.max(2.5, h / 14))}" fill="url(#kh-glint)" opacity="${f3(0.45 + 0.4 * fl)}"/>`; }).join("")}</g>`;
    const dx = 16 * Math.sin(TAU * 0.08 * tt + x * 0.01), br = 0.9 + 0.1 * Math.sin(TAU * 0.13 * tt + 1.3);
    return `<ellipse cx="${f1(x + dx)}" cy="${f1(y)}" rx="${f1(w / 2)}" ry="${f1(h / 2)}" fill="url(#kh-mistg)" opacity="${f3(0.4 * br)}"/>`;
  };
  return { back, mid, front, light, haze, xf: { ground: camXform(cam, 1) }, shadow, defs, A };
}

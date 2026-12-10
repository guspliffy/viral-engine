// Folklore set bank, set 2: the LOCH SHORE at night / dusk (Codex plate loch-shore-2): pebble beach, black water with a moon track, far hills, moon, rowan on a rock point, reeds.
//   import { lochShoreSet, camXform, lightAt, figureFilter, A } from ".../cast/sets/loch-shore.mjs";
//   const S = lochShoreSet({ t, cam: { z: 1.04, x: 20, y: 0 }, night: 1 });          // all strings are 1080x1920 frame px, camera already applied
//   svg = S.back + S.mid + `<g transform="${camXform(cam)}">` + shadows + figures + S.wade({...}) + `</g>` + S.front + S.light
// Arguments  t seconds (every living part is a pure function of t) | cam { z zoom about the frame centre, x y pan in px of the actor plane } | night 0..1
//            (0 = dusk with the amber horizon glow, 1 = full night: grades the sky, water, beach, lightAt and the glints; the caller eases it)
// Returns    back   sky (0.60: stars, moon, cloud-free) + 5 drifting clouds (0.64) + far hills (0.72) + rowan island (0.80, crown sways) + the WATER (0.82 at the far shore .. 1.00 at the beach:
//                   cut into 7 px strips, each at its own depth, so it recedes like a ground plane; the strips shift sideways = slow ripples, the moon track shimmers) + moon glints + ring ripples + the sky / water grade
//            mid    the pebble beach (depth 1.0 = the ACTOR PLANE, from A.water.shoreY down)
//            front  reeds (1.08, over the actors, bend and sway) + the near-beach shade
//            light  screen / multiply light over everything: moon wash (cool), dusk glow (warm), beach grade, vignette
//            wade   S.wade({ svg, x, surfaceY, depth, height, t, id? }) -> svg string, see WADE below
//            haze   S.haze({ x, y, w, h, t, kind: "mist" | "glint" }) -> svg string for the ACTOR GROUP, drawn BEFORE (behind) a dark figure so it reads against night water (frame px, centre x y, camera applied by the group):
//                   mist = soft ellipse w x h, #7f86b8 at 45 %, drifting ~10 px/s side to side (use e.g. w 1080 h 300 behind the kelpie; keep it behind the figure only)
//                   glint = a w px wide (default 420) x h tall (default 44) horizontal moon-glint streak of 7 bars that flicker and slide (screen blend), for a figure standing in the water
//            sink   (not here: the underwater set has S.sink)
//            shadow S.shadow(x, y, head) -> contact shadow under feet at (x, y): an ellipse stretched toward the viewer (the moon is behind them), in the actor plane
//            A      world anchors (frame px, camera 0)
// Camera     layer depth d: scale 1 + (z - 1) d, shift -d (x, y). Actors, shadows and S.wade output go in <g transform=camXform(cam, 1)>. Keep x <= 540 (z - 1) so no frame edge shows
//            (the far layers carry 34 px of padding, so a pan of +-40 with z 1.08 is the tested range). Parallax: sky 0.60, hills 0.72, island 0.80, water 0.82 -> 1.0, reeds 1.08.
// Anchors    A.horizonY 811 (where the far shore meets the sky: head sizes are perspective from here)
//            A.ground { y0 (= shoreY, the beach starts), horizonY, adultH0 (head height px of an adult at y 1920), scaleAt(y) = adult head height at ground y (a child multiplies by its ratio) }
//            A.water  { shoreY(x) (the near waterline, frame y), top (far shore waterline y), scaleAt(y) = adult head height at water y, moon { x, y, r }, track { x } (the moon track centre) }
//            A.moon { x, y, r }  A.rowan { x, baseY } (the tree on the right point)  A.reeds { x, y } (left clumps)
// WADE       figure feet at surfaceY + depth (px). depth = px of the figure under the surface, or "knee" .27 | "waist" .52 | "chest" .70 | "chin" .86 of `height` (the figure's full standing height px);
//            S.wadeDepth(name, height) -> px, S.wadeFeet(surfaceY, depth) -> the feet y to draw the figure at. Above surfaceY the figure is drawn as it is (the caller applies figureFilter);
//            below it (down to the near shoreline: the beach hides the rest) it is clipped, redrawn faint, murky and water-tinted (fading with depth), with a refraction wobble of 4 bands;
//            a soft ripple ring (two rings, moving with t) sits on the waterline: its back half behind the figure, its front half over it. A figure on the beach is drawn as it is (+ S.shadow).
//            Place a figure in the water at its surface y: further out = smaller y = smaller (A.water.scaleAt(y) = adult head px; a child multiplies by its ratio).
// Light      lightAt(x, y, t, night) -> { moon, amber } 0..1 (moon = cool light from behind, amber = dusk horizon glow); figureFilter(x, y, t, night) -> a CSS filter string for an actor group
// Layers     WebP in assets/folklore-sets/loch-shore/ (in git): sets/prep-loch-shore.sh builds them (deterministic; layers.json holds every box). The page must be allowed file:// images.
// Foam      the shoreline is a lapping foam line in `mid`: 5 px #c9d2f2 at 70 %, laps up to 24 px up the stones and back every 2.6 s (phase travels along the shore), seeded breaks,
//            over a 40 px wet band #2b2440. Water crests: 18 big ones (4 px x 60-140 px near the beach, #aab4e6, 60 % near / 30 % far, drift 14-20 px/s, fade 1.6 s) + 130 fine ones.
// Living     travelling wave crests (148 seeded strokes drift with the wind, swell and fade; warm on the moon track), moon glints twinkle and drift on the track, 9 slow ring ripples, the water strips shift sideways, reeds bend (two clumps), the rowan sways a pixel or two, 5 clouds drift, stars
//            are in the plate. All pure functions of t, seeded (mulberry32).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { camXform, camMatrix } from "./cabin.mjs";
import { NIGHT_DEFS, moonTint, gradeNight } from "./night.mjs";
export { gradeNight };
export { camXform, camMatrix };
const D = fileURLToPath(new URL("../../../../../../assets/folklore-sets/loch-shore/", import.meta.url));
const LJ = JSON.parse(readFileSync(`${D}layers.json`)), L = LJ.layers;
const W = 1080, H = 1920, PX = W / 941, PY = H / 1672;
const f1 = (v) => Math.round(v * 10) / 10, f3 = (v) => Math.round(v * 1000) / 1000;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, u) => a + (b - a) * u;
const frac = (v) => v - Math.floor(v);
export const DEPTH = { sky: 0.6, cloud: 0.64, hills: 0.72, island: 0.8, waterFar: 0.82, waterNear: 1.0, beach: 1.0, reeds: 1.08 };

// ---- anchors
const SHORE = LJ.shoreY, HORIZON = 706 * PY, ADULT_H0 = 210, YREF = 1920;
const scaleAt = (y) => Math.max(1, ADULT_H0 * (y - HORIZON) / (YREF - HORIZON));
export const A = {
  horizonY: f1(HORIZON),
  ground: { y0: SHORE, horizonY: f1(HORIZON), adultH0: ADULT_H0, scaleAt },
  water: { shoreY: (x) => SHORE, top: L.water.top, scaleAt, moon: { x: f1(437 * PX), y: f1(418 * PY), r: f1(57 * PX) }, track: { x: f1(437 * PX) } },
  moon: { x: f1(437 * PX), y: f1(418 * PY), r: f1(57 * PX) },
  rowan: { x: f1(815 * PX), baseY: f1(655 * PY) },
  reeds: { x: f1(40 * PX), y: f1(1230 * PY) },
};

// ---- light
export function lightAt(x, y, t = 0, night = 1) {
  const n = clamp(night);
  const moon = clamp((0.35 + 0.65 * n) * (0.8 + 0.2 * Math.sin(2 * Math.PI * 0.07 * t)));
  const amber = clamp((1 - n) * Math.exp(-(((y - 900) / 650) ** 2)) * (1 - 0.35 * Math.abs(x - 540) / 540));
  return { moon, amber };
}
export const figureFilter = (x, y, t = 0, night = 1) => { const { moon, amber } = lightAt(x, y, t, night), n = clamp(night);
  return `${moonTint(n * (0.6 + 0.4 * moon) * (1 - 0.6 * amber))}sepia(${f1(0.04 + 0.2 * amber)}) saturate(${f3(1 - 0.12 * n)}) hue-rotate(${f1(7 * moon - 12 * amber)}deg) brightness(${f3(0.93 - 0.14 * n + 0.07 * amber)})`; };

// ---- seeded
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };

// ---- water geometry: strips at their own depth
const WT = L.water.top, WB = L.water.bottom, STRIP = 7;
const dAtY = (y) => lerp(DEPTH.waterFar, DEPTH.waterNear, clamp((y - WT) / (WB - WT)));
const uAtY = (y) => clamp((y - WT) / (WB - WT));
const GL = (() => { const r = rng(5); return Array.from({ length: 52 }, () => { const u = Math.pow(r(), 0.8); return { u, dx: (r() - 0.5) * (30 + 330 * u) * (0.35 + 0.65 * r()), w: (22 + r() * 90) * (0.35 + 1.05 * u), h: 1.5 + 3.2 * u * (0.6 + r()), f: 0.18 + r() * 0.5, p: r() * 6.283, o: 0.35 + 0.55 * r() }; }); })();
const RIP = (() => { const r = rng(17); return Array.from({ length: 9 }, () => { const u = 0.08 + 0.9 * r(); return { u, x: 60 + r() * 960, per: 5.5 + r() * 4, ph: r(), rmax: 26 + 80 * u }; }); })();

const img = (name) => { const b = L[name]; return `<image href="file://${D}${b.file}" x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" preserveAspectRatio="none"/>`; };
// a layer cut into horizontal strips of `step` px between y0 and y1; each strip: depth d(y), sideways offset f(y) (continuous: the strip is skewed to meet its neighbours)
function strips(name, cam, y0, y1, step, depth, off) {
  const b = L[name], im = img(name); let s = "";
  for (let ya = y0; ya < y1; ya += step) {
    const yb = Math.min(y1, ya + step), fa = off(ya), fb = off(yb), k = (fb - fa) / (yb - ya), d = depth((ya + yb) / 2);
    s += `<g transform="${camXform(cam, d)}"><svg x="${f1(b.x)}" y="${f1(ya - 1.5)}" width="${f1(b.w)}" height="${f1(yb - ya + 3)}" viewBox="${f1(b.x)} ${f1(ya - 1.5)} ${f1(b.w)} ${f1(yb - ya + 3)}" overflow="hidden"><g transform="matrix(1 0 ${f3(k)} 1 ${f3(fa - k * ya)} 0)">${im}</g></svg></g>`;
  }
  return s;
}
const waterOff = (t) => (y) => { const u = uAtY(y), A_ = 1.2 + 4.2 * u; return A_ * (0.6 * Math.sin(2 * Math.PI * (y / (40 + 50 * u) - 0.45 * t)) + 0.4 * Math.sin(2 * Math.PI * (y / (22 + 26 * u) + 0.32 * t) + 1.3)); };
// travelling wave crests (water must always visibly move, Jonny 9 Dec): seeded short light strokes that drift with the wind, swell and fade;
// faster + bigger near the beach (perspective), warm on the moon track. 130 fine strokes + 18 BIG crests (Fable 9 Dec: 4 px x 60-140 px near the beach, #aab4e6, 60 % near .. 30 % far,
// drift 14-20 px/s, fade in and out over ~1.6 s), spread over the rows so about 16 are on screen at any time.
const WV = (() => { const r = rng(29); const fine = Array.from({ length: 130 }, () => { const u = Math.pow(r(), 0.75); return { big: 0, u, x0: r() * 1400, len: (16 + 70 * u) * (0.5 + r()), v: (6 + 22 * u) * (0.7 + 0.6 * r()), per: 2.4 + 3.2 * r(), ph: r(), o: 0.25 + 0.3 * r() }; });
  const q = rng(61); const big = Array.from({ length: 18 }, (_, i) => { const u = 0.12 + 0.88 * (i + 0.2 + 0.6 * q()) / 18; return { big: 1, u, x0: q() * 1400, len: (28 + 112 * u) * (0.85 + 0.3 * q()), v: 14 + 6 * q(), per: 4.2 + 2.2 * q(), ph: q(), o: 0.3 + 0.3 * u }; });
  return fine.concat(big); })();
function waveCrests(t, n, cx) {
  let s = "";
  for (const w of WV) {
    const y = lerp(WT + 4, SHORE - 6, w.u), x = ((w.x0 + w.v * t) % 1400) - 160, ph = frac(t / w.per + w.ph);
    const a = w.big ? Math.min(1, ph * w.per / 1.6, (1 - ph) * w.per / 1.6) : Math.sin(Math.PI * ph) ** 1.5;
    if (a < 0.02) continue;
    const onTrack = Math.exp(-(((x + w.len / 2 - A.water.track.x) / (60 + 260 * w.u)) ** 2)), L_ = w.len * (0.6 + 0.4 * a), hgt = (0.6 + 2.6 * w.u) * a, sw = w.big ? 1.2 + 2.8 * w.u : 0.8 + 1.8 * w.u;
    const col = onTrack > 0.35 ? "#ffe9b8" : "#aab4e6", o = w.big ? w.o * a * (0.85 + 0.15 * n) : w.o * a * (0.6 + 0.5 * onTrack + 0.2 * n);
    s += `<g transform="${cx(dAtY(y))}"><path d="M${f1(x + 0.15 * L_)} ${f1(y + 1 + 1.6 * w.u)} q${f1(L_ * 0.35)} ${f1(hgt * 0.6)} ${f1(L_ * 0.7)} 0" fill="none" stroke="#0b1130" stroke-width="${f1(sw + 1.2 * w.u)}" stroke-linecap="round" opacity="${f3(Math.min(0.6, 0.8 * o))}"/><path d="M${f1(x)} ${f1(y)} q${f1(L_ / 2)} ${f1(-hgt)} ${f1(L_)} 0" fill="none" stroke="${col}" stroke-width="${f1(sw)}" stroke-linecap="round" opacity="${f3(Math.min(0.85, o))}" style="mix-blend-mode:screen"/></g>`;
  }
  return s;
}
// lapping foam along the shoreline (frame px, actor plane): 5 px #c9d2f2 at 70 %, up to 24 px up the stones and back in 2.6 s, the phase travels along the shore, seeded breaks (a segment of ~36 px is
// missing on some laps), plus a 40 px wet band #2b2440 that breathes with the lap. Pure function of t.
const FOAM_PER = 2.6, SEG = 36, hash01 = (i, c) => { let h = Math.imul(i * 374761393 + c * 668265263 + 12345, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const lapAt = (x, t) => { const ph = t / FOAM_PER + 0.0009 * x + 0.07 * Math.sin(x / 130); return { ph, lap: 0.5 - 0.5 * Math.cos(2 * Math.PI * ph) }; };
const lapAmp = (x) => 24 * (0.86 + 0.14 * Math.sin(x / 120 + 1));
function foam(t) {
  let line = "", wet = "";
  const x0 = -60, x1 = W + 60;
  const pts = []; for (let x = x0; x <= x1; x += 18) { const { lap } = lapAt(x, t); pts.push([x, A.water.shoreY(x) + 16 + 24 * (0.55 + 0.45 * lap)]); }
  wet = `<path d="M${x0} ${SHORE - 2} L${x1} ${SHORE - 2} ${pts.slice().reverse().map(([x, y]) => `L${x} ${f1(y)}`).join(" ")}Z" fill="url(#lw-wet)"/>`;
  for (let x = x0; x < x1; x += SEG) {
    const xm = x + SEG / 2, { ph: pm } = lapAt(xm, t), cyc = Math.floor(pm), i = Math.round((x - x0) / SEG);
    if (hash01(i, cyc) < 0.24) continue;
    let d = "", env = 0;
    for (let k = 0; k <= 3; k++) { const xp = x + k * SEG / 3, { ph, lap } = lapAt(xp, t), y = A.water.shoreY(xp) + lapAmp(xp) * lap + 1.5 * Math.sin(xp / 17 + 3 * t); d += `${k ? "L" : "M"}${f1(xp)} ${f1(y)} `; env += Math.sin(Math.PI * Math.min(1, Math.max(0, ph - cyc))) ** 0.5 / 4; }
    line += `<path d="${d}" fill="none" stroke="#c9d2f2" stroke-width="5" stroke-linecap="round" opacity="${f3(0.7 * env)}"/>`;
  }
  return wet + line;
}
// reeds / tree bend: 0 at the root y, grows to the tip like a bending stalk
const bendOff = (rootY, topY, amp, t, ph, f1_ = 0.23) => (y) => { const u = clamp((rootY - y) / (rootY - topY)); return amp * Math.pow(u, 1.6) * (Math.sin(2 * Math.PI * f1_ * t + ph) + 0.35 * Math.sin(2 * Math.PI * f1_ * 2.3 * t + ph * 2.1)); };

// ---- defs (ids lw-*; "lw-shad" = the contact shadow)
export const defs = `<defs>
<radialGradient id="lw-shad"><stop offset="0" stop-color="#04081a" stop-opacity="0.78"/><stop offset="0.6" stop-color="#04081a" stop-opacity="0.42"/><stop offset="1" stop-color="#04081a" stop-opacity="0"/></radialGradient>
<radialGradient id="lw-amber" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ff9a3c" stop-opacity="1"/><stop offset="0.45" stop-color="#ff7a30" stop-opacity="0.5"/><stop offset="1" stop-color="#ff6a28" stop-opacity="0"/></radialGradient>
<radialGradient id="lw-moon" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#a9c2ff" stop-opacity="1"/><stop offset="0.5" stop-color="#7f9cf0" stop-opacity="0.4"/><stop offset="1" stop-color="#6a88e0" stop-opacity="0"/></radialGradient>
<radialGradient id="lw-mistg" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#7f86b8" stop-opacity="1"/><stop offset="0.55" stop-color="#7f86b8" stop-opacity="0.7"/><stop offset="1" stop-color="#7f86b8" stop-opacity="0"/></radialGradient>
<linearGradient id="lw-wet" gradientUnits="userSpaceOnUse" x1="0" y1="${SHORE - 2}" x2="0" y2="${SHORE + 44}"><stop offset="0" stop-color="#2b2440" stop-opacity="0.75"/><stop offset="0.6" stop-color="#2b2440" stop-opacity="0.45"/><stop offset="1" stop-color="#2b2440" stop-opacity="0"/></linearGradient>
<radialGradient id="lw-glint"><stop offset="0" stop-color="#fff3c8" stop-opacity="1"/><stop offset="0.5" stop-color="#ffe6a0" stop-opacity="0.6"/><stop offset="1" stop-color="#ffdc90" stop-opacity="0"/></radialGradient>
<radialGradient id="lw-vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#02040c" stop-opacity="0"/><stop offset="1" stop-color="#02040c" stop-opacity="0.55"/></radialGradient>
<linearGradient id="lw-nearshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05081a" stop-opacity="0"/><stop offset="1" stop-color="#05081a" stop-opacity="0.38"/></linearGradient>
<linearGradient id="lw-wglow" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(HORIZON)}" x2="0" y2="${SHORE}"><stop offset="0" stop-color="#ff9a40" stop-opacity="0.85"/><stop offset="0.45" stop-color="#d9784a" stop-opacity="0.3"/><stop offset="1" stop-color="#b06a70" stop-opacity="0"/></linearGradient>
<linearGradient id="lw-hznight" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(HORIZON - 260)}" x2="0" y2="${f1(HORIZON + 40)}"><stop offset="0" stop-color="#46598f" stop-opacity="0"/><stop offset="0.8" stop-color="#34447f" stop-opacity="1"/><stop offset="1" stop-color="#2a3a72" stop-opacity="1"/></linearGradient>
</defs>`;

// ---- the set
export function lochShoreSet({ t = 0, cam = {}, night = 1 } = {}) {
  const n = clamp(night), dusk = 1 - n, cx = (d) => camXform(cam, d);
  // sky + drifting clouds
  let back = defs + NIGHT_DEFS + `<g transform="${cx(DEPTH.sky)}">${img("sky")}</g>`;
  LJ.clouds.forEach((nm, i) => { const dx = 13 * Math.sin(2 * Math.PI * t / (44 + 9 * i) + 1.9 * i) + 0.0; back += `<g transform="${cx(DEPTH.cloud)}"><g transform="translate(${f1(dx)} 0)">${img(nm)}</g></g>`; });
  // hills, island (crown sways a little around the trunk)
  back += `<g transform="${cx(DEPTH.hills)}">${img("hills")}</g>`;
  const pb = L.prom; back += strips("prom", cam, pb.y, pb.y + pb.h - 4, 12, () => DEPTH.island, bendOff(A.rowan.baseY * 1.0 + 0, pb.y, 1.5, t, 0.4, 0.17));
  // water: strips at depth d(y) with the ripple shift
  back += strips("water", cam, WT - 1, SHORE + 8, STRIP, dAtY, waterOff(t));
  // moon glints + slow ring ripples + sky / water grade: each at the water depth of its row
  const gx = (y) => A.water.track.x;
  let gl = "", rp = "";
  for (const g of GL) { const y = lerp(WT + 6, SHORE - 14, g.u), tw = 0.5 + 0.5 * Math.sin(2 * Math.PI * g.f * t + g.p), o = g.o * (0.15 + 0.85 * tw) * (0.4 + 0.6 * n);
    gl += `<g transform="${cx(dAtY(y))}"><ellipse cx="${f1(gx(y) + g.dx + (4 + 10 * g.u) * Math.sin(2 * Math.PI * 0.23 * t + g.p))}" cy="${f1(y)}" rx="${f1(g.w / 2)}" ry="${f1(g.h)}" fill="url(#lw-glint)" opacity="${f3(o)}" style="mix-blend-mode:screen"/></g>`; }
  for (const r of RIP) { const ph = frac(t / r.per + r.ph), y = lerp(WT + 14, SHORE - 20, r.u), rx = r.rmax * (0.25 + 0.75 * ph), o = 0.34 * Math.sin(Math.PI * ph) ** 1.2 * (0.55 + 0.45 * n);
    rp += `<g transform="${cx(dAtY(y))}"><ellipse cx="${f1(r.x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(rx * 0.13)}" fill="none" stroke="#bcd0ff" stroke-width="${f1(1 + 1.4 * r.u)}" opacity="${f3(o)}"/></g>`; }
  const grade = `<g>
   <ellipse cx="540" cy="${f1(HORIZON + 10)}" rx="760" ry="330" fill="url(#lw-amber)" opacity="${f3(0.62 * dusk)}" style="mix-blend-mode:screen"/>
   <rect x="-40" y="${f1(HORIZON)}" width="${W + 80}" height="${f1(SHORE - HORIZON)}" fill="url(#lw-wglow)" opacity="${f3(0.5 * dusk)}" style="mix-blend-mode:screen"/>
   <rect x="-40" y="0" width="${W + 80}" height="${f1(HORIZON)}" fill="#6a4aa0" opacity="${f3(0.2 * dusk)}" style="mix-blend-mode:screen"/>
   <rect x="-40" y="${f1(HORIZON - 260)}" width="${W + 80}" height="${f1(300)}" fill="url(#lw-hznight)" opacity="${f3(0.6 * n)}" style="mix-blend-mode:multiply"/>
   <rect x="-40" y="0" width="${W + 80}" height="${SHORE}" fill="#8da0d8" opacity="${f3(0.34 * n)}" style="mix-blend-mode:multiply"/></g>`;
  back += gl + waveCrests(t, n, cx) + rp + grade;
  // beach = the actor plane
  const mid = `<g transform="${cx(DEPTH.beach)}">${img("beach")}${foam(t)}</g>`;
  // front: reeds (two clumps bend with their own phase) + near shade
  const ra = L.reedsA, rb = L.reedsB;
  let front = strips("reedsA", cam, ra.y, ra.y + ra.h, 14, () => DEPTH.reeds, bendOff(ra.baseY, ra.y, 7, t, 0.5, 0.21))
    + strips("reedsB", cam, rb.y, rb.y + rb.h, 14, () => DEPTH.reeds, bendOff(rb.baseY, rb.y, 6, t, 2.3, 0.19));
  front += `<g transform="${cx(DEPTH.reeds)}"><rect x="-80" y="1640" width="${W + 160}" height="${H - 1640 + 80}" fill="url(#lw-nearshade)"/></g>`;
  // light over everything
  const m = lightAt(540, 900, t, n).moon;
  const light = `<g transform="${cx(1)}"><ellipse cx="${A.moon.x}" cy="${A.moon.y + 80}" rx="560" ry="760" fill="url(#lw-moon)" opacity="${f3(0.16 * (0.4 + 0.6 * n) * m)}" style="mix-blend-mode:screen"/>
   <ellipse cx="540" cy="${SHORE + 60}" rx="860" ry="300" fill="url(#lw-amber)" opacity="${f3(0.2 * dusk)}" style="mix-blend-mode:screen"/>
   <rect x="-60" y="${SHORE}" width="${W + 120}" height="${H - SHORE + 60}" fill="#7f8ec6" opacity="${f3(0.26 * n)}" style="mix-blend-mode:multiply"/></g>
   <rect width="${W}" height="${H}" fill="url(#lw-vig)"/>`;

  // contact shadow: toward the viewer (the moon is behind), wider than a foot
  const shadow = (x, y, head, k = 1) => `<ellipse cx="${f1(x - 0.1 * head)}" cy="${f1(y + 0.03 * head)}" rx="${f1(head * 1.05 * k)}" ry="${f1(head * 0.26 * k)}" fill="url(#lw-shad)" opacity="${f3(0.75 + 0.25 * n)}"/>`;

  // wade: see the header
  const DEPTHS = { knee: 0.27, waist: 0.52, chest: 0.7, chin: 0.86 };
  const wadeDepth = (name, height) => (typeof name === "number" ? name : DEPTHS[name] * height);
  const wadeFeet = (surfaceY, depth, height = 0) => surfaceY + wadeDepth(depth, height);
  function wade({ svg, x, surfaceY, depth = "knee", height = 500, t: tt = t, id } = {}) {
    const dp = wadeDepth(depth, height), sy = surfaceY, shore = A.water.shoreY(x), ID = id ?? "lw" + hash(svg + Math.round(x) + ":" + Math.round(sy));
    if (sy >= shore) return svg;
    const vis = shore - sy, rx0 = 0.17 * height, ry0 = rx0 * 0.17, sw = Math.max(1, 0.0035 * height), tc = lerp(0.07, 0.3, dusk);   // water tint colour (blue at night, lilac at dusk)
    const wob = (k) => 1.7 * Math.sin(2 * Math.PI * (0.42 * tt + 0.37 * k)) * (0.4 + 0.6 * Math.min(1, height / 400));
    const bands = 4, bh = vis / bands;
    const tint = (a, b, c) => `<feColorMatrix in="SourceGraphic" type="matrix" values="0.24 0 0 0 ${f3(0.76 * a)}  0 0.26 0 0 ${f3(0.76 * b)}  0 0 0.3 0 ${f3(0.76 * c)}  0 0 0 1 0"/>`;
    const defsW = `<defs><g id="${ID}">${svg}</g>
      <clipPath id="${ID}a"><rect x="-600" y="-600" width="${W + 1200}" height="${f1(sy + 600)}"/></clipPath>
      ${Array.from({ length: bands }, (_, k) => `<clipPath id="${ID}b${k}"><rect x="-600" y="${f1(sy + k * bh - (k ? 0.5 : 0))}" width="${W + 1200}" height="${f1(bh + (k ? 0.5 : 0) + (k === bands - 1 ? 0 : 0.5))}"/></clipPath>`).join("")}
      <linearGradient id="${ID}g" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(sy)}" x2="0" y2="${f1(sy + Math.max(vis, 40))}"><stop offset="0" stop-color="#fff" stop-opacity="0.4"/><stop offset="0.35" stop-color="#fff" stop-opacity="0.14"/><stop offset="1" stop-color="#fff" stop-opacity="0.03"/></linearGradient>
      <mask id="${ID}m" maskUnits="userSpaceOnUse" x="-600" y="${f1(sy)}" width="${W + 1200}" height="${f1(vis + 2)}"><rect x="-600" y="${f1(sy)}" width="${W + 1200}" height="${f1(vis + 2)}" fill="url(#${ID}g)"/></mask>
      <filter id="${ID}f" color-interpolation-filters="sRGB" x="-30%" y="-10%" width="160%" height="120%">${tint(tc, tc + 0.09, tc + 0.28)}<feGaussianBlur stdDeviation="${f1(1 + 0.0025 * height)}"/></filter></defs>`;
    let back_ = "", front_ = "";
    for (let j = 0; j < 2; j++) { const ph = frac(tt * 0.42 + j * 0.5), s_ = 1 + 0.65 * ph, o = 0.6 * Math.sin(Math.PI * ph) * (0.6 + 0.4 * n);
      const rx = rx0 * s_, ry = ry0 * s_;
      back_ += `<path d="M${f1(x - rx)} ${f1(sy)} A${f1(rx)} ${f1(ry)} 0 0 1 ${f1(x + rx)} ${f1(sy)}" fill="none" stroke="#c8daff" stroke-width="${f1(sw)}" stroke-linecap="round" opacity="${f3(o * 0.7)}"/>`;
      front_ += `<path d="M${f1(x - rx)} ${f1(sy)} A${f1(rx)} ${f1(ry)} 0 0 0 ${f1(x + rx)} ${f1(sy)}" fill="none" stroke="#dbe7ff" stroke-width="${f1(sw)}" stroke-linecap="round" opacity="${f3(o)}"/>`; }
    const dark = `<ellipse cx="${f1(x)}" cy="${f1(sy + 0.02 * height)}" rx="${f1(rx0 * 1.08)}" ry="${f1(ry0 * 1.3)}" fill="#0a1230" opacity="${f3(0.3 + 0.2 * n)}"/>`;
    const under = `<g mask="url(#${ID}m)"><g filter="url(#${ID}f)">${Array.from({ length: bands }, (_, k) => `<g clip-path="url(#${ID}b${k})"><use href="#${ID}" transform="translate(${f1(wob(k))} 0)"/></g>`).join("")}</g></g>`;
    return `<g>${defsW}${dark}${back_}<use href="#${ID}" clip-path="url(#${ID}a)"/>${under}${front_}</g>`;
  }
  // haze: see the header. Pure function of t.
  const haze = ({ x, y, w = 420, h = 44, t: tt = t, kind = "mist" } = {}) => {
    if (kind === "glint") return `<g style="mix-blend-mode:screen">${Array.from({ length: 7 }, (_, i) => { const r = rng(2200 + i), u = (i - 3) / 3.5, ww = w * (1 - 0.45 * Math.abs(u)) * (0.7 + 0.3 * r()), fl = 0.5 + 0.5 * Math.sin(2 * Math.PI * (tt / (0.8 + 0.6 * r()) + r()));
      return `<ellipse cx="${f1(x + (r() - 0.5) * 0.12 * w + 5 * Math.sin(2 * Math.PI * tt / (2.4 + 2 * r()) + 6 * r()))}" cy="${f1(y + u * h / 2)}" rx="${f1(ww / 2)}" ry="${f1(Math.max(2.5, h / 14))}" fill="url(#lw-glint)" opacity="${f3((0.45 + 0.4 * fl) * (0.5 + 0.5 * n))}"/>`; }).join("")}</g>`;
    const dx = 18 * Math.sin(2 * Math.PI * 0.09 * tt + x * 0.01), br = 0.9 + 0.1 * Math.sin(2 * Math.PI * 0.13 * tt + 1.3);
    return `<ellipse cx="${f1(x + dx)}" cy="${f1(y)}" rx="${f1(w / 2)}" ry="${f1(h / 2)}" fill="url(#lw-mistg)" opacity="${f3(0.45 * br)}"/>`;
  };
  return { back, mid, front, light, haze, A, wade, wadeDepth, wadeFeet, shadow };
}

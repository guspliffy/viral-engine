// Folklore set bank, set 3: the CROFT DOOR VIEW (Codex plate croft-door-view-1). From inside the open door of the cottage: lantern, coat on its peg, the open door
// leaf on the right, a night view through the doorway down to the gate in the dry-stone wall, the green hill, the loch with the moon glint, far hills and sky.
//   import { croftDoorViewSet, camXform, lightAt, figureFilter, A, defs } from ".../cast/sets/croft-door-view.mjs";
//   const S = croftDoorViewSet({ t, cam: { z: 1.06, x: 20, y: 0 } });         // all strings are 1080x1920 frame px, camera already applied
//   simple:   svg = S.back + S.mid + `<g transform="${camXform(cam)}">` + actors at the threshold + `</g>` + S.front + S.light
//   gate/far: svg = S.layers.far + FAR ACTORS in <g transform="${S.xf.far}"> + S.layers.near + GATE ACTORS in <g transform="${S.xf.gate}"> + S.mid
//             + THRESHOLD ACTORS in <g transform="${S.xf.threshold}"> + S.front + S.light        (S.back = S.layers.far + S.layers.near; far includes the defs)
// Arguments  t seconds (every living part is a pure function of t) | cam { z zoom about the frame centre (1 = none), x y pan in px of the actor plane (threshold) }
// Returns    back    defs + sky (0.62) + far hills and loch with the moon glint (0.72) + near green hill (0.84) + wall and gate (0.93) + grass and path (0.93, swayed)
//            mid     the interior frame (depth 1.0 = the THRESHOLD actor plane): rafters, lintel, stone jambs, lantern, coat, floor, sill. It has the doorway cut out.
//            front   depth 1.08: the open door leaf (right), a soft floor shade at the bottom, a few warm dust motes in the lantern light
//            light   screen-blend light over everything: lantern glow (flickers), cold moon wash on the view, vignette
//            layers  { far, near } the two halves of `back`, so far / gate actors can go between them     xf { far, gate, threshold } camXform strings of those actor planes
//            shadow(x, y, rx, ry, op) -> a soft contact-shadow ellipse (frame px, in the plane the actor stands in)        defs (inside layers.far / back; also exported)
// Camera     layer depth d: scale 1 + (z - 1) d, shift -d (x, y). Parallax 0.62 sky / 0.72 loch / 0.84 hill / 0.93 gate+path / 1.0 frame / 1.08 door. Keep x <= 540 (z - 1)
//            so no frame edge shows. A pan of 20 px is covered (every far layer keeps >= 25 frame px of filled colour behind the nearer cut).
// Anchors    A.threshold { x, y (stone sill the actor kneels / stands on), w (sill width), scale (adult head px there = 130), plane 1.0 }
//            A.gate { x, y (ground just in front of the gate; feet / knees here), w (gate width 247), top (gate top y), scale (adult head px = 50), plane 0.93 }
//            A.lochFar { x, surfaceY (waterline in the shallows), scale (adult head px = 5; a horse stands ~24 px tall), plane 0.72 }    A.path { at(u) u 0 = threshold .. 1 = gate -> { x, y, scale } }
//            A.ground { scaleAt(y) } painted perspective: head px 50 at the gate up to 130 at the sill (linear in y)    A.moon { x, y }   A.lantern { x, y }   A.opening { x0, y0, x1, y1 }
// Light      lightAt(x, y, t) -> { warm, cool } 0..1 (lantern + room warm at the threshold, moon cool out at the gate);
//            figureFilter(x, y, t) -> CSS filter string for an actor group (warmer + a touch brighter at the sill, cooler + dimmer at the gate)
// Layers     WebP with alpha in assets/folklore-sets/croft-door-view/ (in git), built by sets/prep-croft-door-view.sh. The page must be allowed file:// images.
// Living     lantern flicker (glow + dust), moon glint shimmer on the loch, grass and path-side tufts sway (travelling wave over horizontal bands), slow hill sway.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { camXform, camMatrix } from "./cabin.mjs";
import { NIGHT_DEFS, moonTint, gradeNight } from "./night.mjs";
export { gradeNight };
export { camXform, camMatrix };
const DIR = fileURLToPath(new URL("../../../../../../assets/folklore-sets/croft-door-view/", import.meta.url));
const LJ = JSON.parse(readFileSync(`${DIR}layers.json`)), LY = LJ.layers;
const W = 1080, H = 1920, PX = W / 941, PY = H / 1672;
const f1 = (v) => Math.round(v * 10) / 10, f3 = (v) => Math.round(v * 1000) / 1000;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const TAU = Math.PI * 2;
export const DEPTH = { sky: 0.62, far: 0.72, slope: 0.84, gate: 0.93, mid: 1.0, front: 1.08 };

// ---- anchors (frame px, camera 0)
const SILL_Y = f1(1165 * PY), GATE_Y = f1(976 * PY);
export const A = {
  threshold: { x: f1(465 * PX), y: SILL_Y, w: f1(486 * PX), scale: 130, plane: 1.0 },
  gate: { x: f1(470 * PX), y: GATE_Y, w: f1(215 * PX), top: f1(812 * PY), scale: 50, plane: DEPTH.gate },
  lochFar: { x: f1(548 * PX), surfaceY: f1(752 * PY), scale: 5, plane: DEPTH.far },
  path: { at: (u) => { const k = clamp(u); const y = SILL_Y + (GATE_Y - SILL_Y) * k; return { x: f1(465 * PX + 5 * PX * k), y: f1(y), scale: f1(130 + (50 - 130) * k) }; } },
  ground: { scaleAt: (y) => 50 + 80 * (y - GATE_Y) / (SILL_Y - GATE_Y) },
  moon: { x: f1(572 * PX), y: f1(463 * PY) }, lantern: { x: f1(95 * PX), y: f1(470 * PY) },
  opening: { x0: f1(222 * PX), y0: f1(366 * PY), x1: f1(708 * PX), y1: f1(1142 * PY) },
};

// ---- light
export const lanternFlicker = (t) => 0.62 + 0.1 * Math.sin(TAU * 1.3 * t) + 0.07 * Math.sin(TAU * 3.7 * t + 1.1) + 0.05 * Math.sin(TAU * 8.3 * t + 0.4);
export function lightAt(x, y, t = 0) {
  const room = clamp((y - GATE_Y) / (SILL_Y - GATE_Y)), fl = lanternFlicker(t) / 0.62;
  return { warm: clamp((0.25 + 0.75 * room) * (0.85 + 0.15 * fl)), cool: clamp(1 - room * 0.9) };
}
export const figureFilter = (x, y, t = 0) => { const { warm, cool } = lightAt(x, y, t); return `${moonTint(cool * (1 - warm))}sepia(${f1(0.04 + 0.16 * warm)}) saturate(${f3(0.92 + 0.1 * warm)}) hue-rotate(${f1(-4 * cool)}deg) brightness(${f3(0.78 + 0.18 * warm)})`; };

// ---- helpers
const href = (n) => `file://${DIR}${LY[n].file}`;
const img = (n) => { const r = LY[n]; return `<image href="${href(n)}" x="${f1(r.x)}" y="${f1(r.y)}" width="${f1(r.w)}" height="${f1(r.h)}"/>`; };
// a layer drawn in horizontal bands, each shifted sideways by a travelling wave (grass in wind): pure function of t, bands overlap 1 px so no seam opens
function swayed(n, t, amp, f, bh = 16, tw = 0.022) {
  const r = LY[n]; let s = "";
  for (let y0 = r.y, i = 0; y0 < r.y + r.h; y0 += bh, i++) {
    const h = Math.min(bh + 1, r.y + r.h - y0), yc = y0 + h / 2, u = (yc - r.y) / r.h;
    const dx = amp * (0.45 + 0.55 * (1 - u)) * (Math.sin(TAU * f * t + tw * yc) + 0.45 * Math.sin(TAU * f * 2.3 * t + 2.1 + tw * 1.7 * yc)) / 1.45;
    s += `<svg x="0" y="${f1(y0)}" width="${W}" height="${f1(h)}" viewBox="0 ${f1(y0)} ${W} ${f1(h)}"><image href="${href(n)}" x="${f1(r.x + dx)}" y="${f1(r.y)}" width="${f1(r.w)}" height="${f1(r.h)}"/></svg>`;
  }
  return s;
}
export const defs = `<defs>
<radialGradient id="kv-shad"><stop offset="0" stop-color="#0a0f20" stop-opacity="0.75"/><stop offset="0.6" stop-color="#0a0f20" stop-opacity="0.42"/><stop offset="1" stop-color="#0a0f20" stop-opacity="0"/></radialGradient>
<radialGradient id="kv-lamp" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffc060" stop-opacity="1"/><stop offset="0.4" stop-color="#ff9a30" stop-opacity="0.45"/><stop offset="1" stop-color="#ff8a20" stop-opacity="0"/></radialGradient>
<radialGradient id="kv-moonwash" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#7a9cf0" stop-opacity="0.8"/><stop offset="1" stop-color="#4a68c0" stop-opacity="0"/></radialGradient>
<radialGradient id="kv-vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#0a0300" stop-opacity="0"/><stop offset="1" stop-color="#0a0300" stop-opacity="0.55"/></radialGradient>
<radialGradient id="kv-glint"><stop offset="0" stop-color="#fff3cf" stop-opacity="1"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient>
<linearGradient id="kv-near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140600" stop-opacity="0"/><stop offset="1" stop-color="#140600" stop-opacity="0.36"/></linearGradient>
</defs>`;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const MOTES = Array.from({ length: 12 }, (_, i) => { const r = rng(300 + i); return { x: 60 + r() * 460, y: 300 + r() * 1100, v: 4 + r() * 8, a: 10 + r() * 22, f: 0.1 + r() * 0.2, p: r() * TAU, r: 1.2 + r() * 2 }; });
// moon glint on the loch (plate px of the far layer): short horizontal bars in a tapering column under the moon, widths and opacity breathing at different rates
const GLINT = Array.from({ length: 16 }, (_, i) => { const r = rng(900 + i); return { y: 681 + i * 5.4, w: 30 * (1 - i / 22) + 4, dx: (r() - 0.5) * 10, f: 0.3 + r() * 0.5, p: r() * TAU }; });
const glint = (t) => GLINT.map((g) => { const k = 0.5 + 0.5 * Math.sin(TAU * g.f * t + g.p), w = g.w * (0.7 + 0.5 * k); return `<ellipse cx="${f1(572 + g.dx + 3 * Math.sin(TAU * 0.2 * t + g.p))}" cy="${f1(g.y)}" rx="${f1(w)}" ry="1.5" fill="url(#kv-glint)" opacity="${f3(0.22 + 0.4 * k)}"/>`; }).join("");

// ---- the set
export function croftDoorViewSet({ t = 0, cam = {} } = {}) {
  const g = (d, s) => `<g transform="${camXform(cam, d)}">${s}</g>`;
  const PL = `scale(${f3(PX)} ${f3(PY)})`;
  const sway = (n, d, amp, f) => g(d, swayed(n, t, amp, f));
  const far = defs + NIGHT_DEFS + g(DEPTH.sky, img("sky")) + g(DEPTH.far, img("far") + `<g transform="${PL}" style="mix-blend-mode:screen">${glint(t)}</g>`);
  const near = sway("slope", DEPTH.slope, 0.9, 0.23) + g(DEPTH.gate, img("gate")) + sway("ground", DEPTH.gate, 1.5, 0.31);
  const back = far + near;
  const mid = g(DEPTH.mid, img("mid"));
  const motes = MOTES.map((m) => `<circle cx="${f1(m.x + m.a * Math.sin(TAU * m.f * t + m.p))}" cy="${f1(((m.y - m.v * t) % 1300 + 1300) % 1300 + 300)}" r="${f1(m.r)}" fill="#ffd9a0" opacity="0.16"/>`).join("");
  const front = g(DEPTH.front, img("door") + `<rect x="-80" y="1500" width="${W + 160}" height="${H - 1500 + 80}" fill="url(#kv-near)"/>${motes}`);
  const I = lanternFlicker(t) / 0.62;
  const light = g(1, `<ellipse cx="${A.lantern.x}" cy="${A.lantern.y}" rx="330" ry="420" fill="url(#kv-lamp)" opacity="${f3(0.34 * I)}" style="mix-blend-mode:screen"/>
   <ellipse cx="${A.lantern.x + 20}" cy="${A.lantern.y + 20}" rx="120" ry="150" fill="url(#kv-lamp)" opacity="${f3(0.45 * I)}" style="mix-blend-mode:screen"/>
   <ellipse cx="540" cy="900" rx="330" ry="470" fill="url(#kv-moonwash)" opacity="0.1" style="mix-blend-mode:screen"/>`) + `<rect width="${W}" height="${H}" fill="url(#kv-vig)"/>`;
  const shadow = (x, y, rx, ry, op = 1) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#kv-shad)" opacity="${f3(op)}"/>`;
  return { back, mid, front, light, layers: { far, near }, xf: { far: camXform(cam, DEPTH.far), gate: camXform(cam, DEPTH.gate), threshold: camXform(cam, 1) }, shadow, defs, A };
}

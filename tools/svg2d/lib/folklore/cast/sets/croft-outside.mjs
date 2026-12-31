// Folklore set bank, set 4: the CROFT OUTSIDE (Codex plate croft-outside-1): the white cottage with its thatch, lit window and lantern, the door, the gate in the dry-stone
// wall and open night grass in front, moon, clouds, far hills.
//   import { croftOutsideSet, camXform, lightAt, figureFilter, A, defs } from ".../cast/sets/croft-outside.mjs";
//   const S = croftOutsideSet({ t, cam: { z: 1.06, x: 20, y: 0 }, door: 0.6 });   // all strings are 1080x1920 frame px, camera already applied
//   svg = S.back + DOORWAY ACTORS in <g transform="${S.xf.house}"> + S.mid + ACTORS ON THE GRASS in <g transform="${S.xf.ground}"> + S.front + S.light
//   (back = sky + hills + house + interior + door leaf + chimney smoke; mid = the wall, gate and the swayed grass field; actors in the doorway are in the house plane 0.9
//   and the wall hides nothing of them; actors on the grass stand in the 1.0 plane and are drawn after mid.  S.xf.ground = camXform(cam) = camXform(cam, 1).)
// Arguments  t seconds (every living part is a pure function of t) | cam { z zoom about the frame centre (1 = none), x y pan in px of the actor plane } | door 0..1
//            (0 closed .. 1 open; the door flies open INWARD, hinge on the left; 13 baked steps cross-faded; warm light spills out in a widening wedge, the caller eases door)
// Returns    back    defs + sky (0.62) + hills (0.76) + house (0.9: thatch, chimneys, walls, window, lantern, doorstep, yard, side heather) + the lit interior behind the door
//                    + the door leaf (0.9) + chimney smoke
//            mid     wall + gate + posts + front rocks (1.0, rigid) + the grass field in front of the wall (1.0, sways in bands)
//            front   depth 1.08: a soft shade at the bottom edge and a few drifting night motes
//            light   screen-blend light over everything: window glow (flickers), lantern glow (pulses), the warm door wedge on the doorstep and yard, cool moon wash, vignette
//            xf      { house, ground } camXform strings of the two actor planes        shadow(x, y, rx, ry, op) -> a soft contact-shadow ellipse (frame px)
// Camera     layer depth d: scale 1 + (z - 1) d, shift -d (x, y). Parallax 0.62 sky / 0.76 hills / 0.9 house / 1.0 wall + grass / 1.08 front. Keep x <= 540 (z - 1) so no frame
//            edge shows. A pan of 20 px is covered (each far layer keeps >= 25 frame px of filled colour behind the nearer cut).
// Anchors    A.doorway { x, y (doorstep stone the feet stand on), height (door height 250), w, scale (adult head px = 40), plane 0.9, quad }   A.doorstep { x, y }
//            A.gateFront { x, y (ground just in front of the gate), w (gate width), top (gate top y), scale (adult head px = 89), plane 1.0 }   A.gate { x, y of the gate base }
//            A.ground { horizonY, scaleAt(y) } adult head px at GRASS row y (1.0 plane, linear from the horizon: 89 at the gate row, 190 at the bottom edge)
//            A.window { x, y, w, h }   A.lantern { x, y }   A.chimneys [{ x, y }, { x, y }]   A.moon { x, y }
// Light      lightAt(x, y, t, door) -> { warm, cool } 0..1 (door wedge + lantern warm near the doorway, moon cool elsewhere); figureFilter(x, y, t, door) -> CSS filter string
//            (cool and dim by moonlight, warmer and brighter in the door light)
// Layers     WebP with alpha in assets/folklore-sets/croft-outside/ (in git), built by sets/prep-croft-outside.sh. The page must be allowed file:// images.
// Living     window glow flicker, lantern pulse, chimney smoke (soft, slow, two columns), the door wedge, grass sways (travelling wave over horizontal bands), a few motes.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { camXform, camMatrix } from "./cabin.mjs";
import { NIGHT_DEFS, moonTint, gradeNight } from "./night.mjs";
export { gradeNight };
export { camXform, camMatrix };
const DIR = fileURLToPath(new URL("../../../../../../assets/folklore-sets/croft-outside/", import.meta.url));
const LJ = JSON.parse(readFileSync(`${DIR}layers.json`)), LY = LJ.layers, NDOOR = LJ.door.n;
const W = 1080, H = 1920, PX = W / 941, PY = H / 1672;
const f1 = (v) => Math.round(v * 10) / 10, f3 = (v) => Math.round(v * 1000) / 1000;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const TAU = Math.PI * 2;
export const DEPTH = { sky: 0.62, hills: 0.76, house: 0.9, mid: 1.0, front: 1.08 };

// ---- anchors (frame px, camera 0)
const DOOR_Y = f1(808 * PY), HORIZON = 569 * PY, GATE_Y = f1(1100 * PY), K = 40 / (DOOR_Y - HORIZON);
export const A = {
  doorway: { x: f1(548 * PX), y: DOOR_Y, height: f1(220 * PY), w: f1(123 * PX), scale: 40, plane: DEPTH.house, quad: [[487, 572], [610, 572], [610, 792], [487, 792]].map(([x, y]) => [f1(x * PX), f1(y * PY)]) },
  doorstep: { x: f1(548 * PX), y: f1(812 * PY) },
  gateFront: { x: f1(470 * PX), y: GATE_Y, w: f1(280 * PX), top: f1(836 * PY), scale: f1(K * (GATE_Y - HORIZON)), plane: 1.0 },
  gate: { x: f1(470 * PX), y: f1(1076 * PY) },
  ground: { horizonY: f1(HORIZON), scaleAt: (y) => K * (y - HORIZON) },
  window: { x: f1(255 * PX), y: f1(575 * PY), w: f1(118 * PX), h: f1(103 * PY) }, lantern: { x: f1(682 * PX), y: f1(608 * PY) },
  chimneys: [{ x: f1(231 * PX), y: f1(288 * PY) }, { x: f1(731 * PX), y: f1(275 * PY) }], moon: { x: f1(793 * PX), y: f1(100 * PY) },
};

// ---- light
export const flicker = (t) => 0.62 + 0.1 * Math.sin(TAU * 1.9 * t) + 0.07 * Math.sin(TAU * 4.7 * t + 1.3) + 0.05 * Math.sin(TAU * 9.7 * t + 0.4);
export const lanternPulse = (t) => 0.62 + 0.09 * Math.sin(TAU * 0.6 * t + 0.6) + 0.05 * Math.sin(TAU * 1.3 * t + 2.1) + 0.03 * Math.sin(TAU * 2.4 * t);
export function lightAt(x, y, t = 0, door = 0) {
  const wedge = door * Math.exp(-(((x - A.doorway.x) / 240) ** 2 + ((y - 1000) / 520) ** 2)), lamp = Math.exp(-(((x - A.lantern.x) / 150) ** 2 + ((y - A.lantern.y - 280) / 260) ** 2)) * lanternPulse(t) / 0.62 * 0.5;
  const warm = clamp(wedge * (0.85 + 0.15 * flicker(t) / 0.62) + lamp * 0.6);
  return { warm, cool: clamp(1 - warm) };
}
export const figureFilter = (x, y, t = 0, door = 0) => { const { warm, cool } = lightAt(x, y, t, door); return `${moonTint(cool * (1 - warm))}sepia(${f1(0.04 + 0.2 * warm)}) saturate(${f3(0.9 + 0.12 * warm)}) hue-rotate(${f1(-5 * cool)}deg) brightness(${f3(0.74 + 0.26 * warm)})`; };

// ---- helpers
const href = (n) => `file://${DIR}${LY[n].file}`;
const img = (n, extra = "") => { const r = LY[n]; return `<image href="${href(n)}" x="${f1(r.x)}" y="${f1(r.y)}" width="${f1(r.w)}" height="${f1(r.h)}"${extra}/>`; };
function swayed(n, t, amp, f, bh = 16, tw = 0.02) {
  const r = LY[n]; let s = "";
  for (let y0 = r.y; y0 < r.y + r.h; y0 += bh) {
    const h = Math.min(bh + 1, r.y + r.h - y0), yc = y0 + h / 2, u = (yc - r.y) / r.h;
    const dx = amp * (0.35 + 0.65 * (1 - u)) * (Math.sin(TAU * f * t + tw * yc) + 0.45 * Math.sin(TAU * f * 2.3 * t + 2.1 + tw * 1.7 * yc)) / 1.45;
    s += `<svg x="0" y="${f1(y0)}" width="${W}" height="${f1(h)}" viewBox="0 ${f1(y0)} ${W} ${f1(h)}"><image href="${href(n)}" x="${f1(r.x + dx)}" y="${f1(r.y)}" width="${f1(r.w)}" height="${f1(r.h)}"/></svg>`;
  }
  return s;
}
export const defs = `<defs>
<radialGradient id="ko-shad"><stop offset="0" stop-color="#050a18" stop-opacity="0.75"/><stop offset="0.6" stop-color="#050a18" stop-opacity="0.42"/><stop offset="1" stop-color="#050a18" stop-opacity="0"/></radialGradient>
<radialGradient id="ko-warm" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffc060" stop-opacity="1"/><stop offset="0.4" stop-color="#ff9a30" stop-opacity="0.45"/><stop offset="1" stop-color="#ff8a20" stop-opacity="0"/></radialGradient>
<radialGradient id="ko-moon" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#7a9cf0" stop-opacity="0.8"/><stop offset="1" stop-color="#4a68c0" stop-opacity="0"/></radialGradient>
<radialGradient id="ko-vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#02040c" stop-opacity="0"/><stop offset="1" stop-color="#02040c" stop-opacity="0.55"/></radialGradient>
<linearGradient id="ko-int" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a2808"/><stop offset="0.18" stop-color="#ffb04a"/><stop offset="0.7" stop-color="#ffd27a"/><stop offset="1" stop-color="#ff9a3a"/></linearGradient>
<linearGradient id="ko-intv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1604" stop-opacity="0.45"/><stop offset="0.35" stop-color="#3a1604" stop-opacity="0"/><stop offset="0.8" stop-color="#3a1604" stop-opacity="0"/><stop offset="1" stop-color="#3a1604" stop-opacity="0.6"/></linearGradient>
<linearGradient id="ko-wedge" gradientUnits="userSpaceOnUse" x1="0" y1="792" x2="0" y2="1110"><stop offset="0" stop-color="#ffc468" stop-opacity="0.85"/><stop offset="0.5" stop-color="#ff9e40" stop-opacity="0.38"/><stop offset="1" stop-color="#ff9030" stop-opacity="0"/></linearGradient>
<linearGradient id="ko-near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#020806" stop-opacity="0"/><stop offset="1" stop-color="#020806" stop-opacity="0.4"/></linearGradient>
<filter id="ko-blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="ko-smoke" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4.5"/></filter>
</defs>`;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const SMOKE = [231, 731].flatMap((cx, c) => Array.from({ length: 7 }, (_, i) => { const r = rng(40 + c * 20 + i); return { cx, cy: c ? 272 : 285, ph: i / 7 + r() * 0.04, sp: 0.045 + r() * 0.012, dr: 28 + r() * 30, sw: 3 + r() * 4, f: 0.15 + r() * 0.2, p: r() * TAU, r0: 7 + r() * 3, c }; }));
const smoke = (t) => SMOKE.map((s) => { const age = (((t * s.sp + s.ph) % 1) + 1) % 1, x = s.cx + s.dr * age * (s.c ? 1.2 : 0.8) + s.sw * Math.sin(TAU * s.f * t + s.p), y = s.cy - 170 * age, r = s.r0 + 30 * age, o = 0.3 * Math.sin(Math.PI * Math.min(1, age * 1.25)) ** 1.4 * (1 - 0.4 * age);
  return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#b9c6e6" opacity="${f3(o)}"/>`; }).join("");
const MOTES = Array.from({ length: 10 }, (_, i) => { const r = rng(500 + i); return { x: r() * W, y: r() * H, v: 4 + r() * 8, a: 12 + r() * 26, f: 0.08 + r() * 0.15, p: r() * TAU, r: 1.2 + r() * 1.8 }; });

// ---- the set
export function croftOutsideSet({ t = 0, cam = {}, door = 0 } = {}) {
  const dn = clamp(door), open = dn > 0.001, de = dn * dn * (3 - 2 * dn);
  const g = (d, s) => `<g transform="${camXform(cam, d)}">${s}</g>`;
  const PL = `scale(${f3(PX)} ${f3(PY)})`;
  const k = dn * NDOOR, i0 = Math.min(NDOOR, Math.floor(k)), fr = k - i0, dp = (i) => `door-${String(i).padStart(2, "0")}`;
  const leaf = img(dp(i0)) + (fr > 0.001 && i0 < NDOOR ? img(dp(i0 + 1), ` opacity="${f3(fr)}"`) : "");
  const I = flicker(t) / 0.62, L = lanternPulse(t) / 0.62;
  const interior = `<g transform="${PL}"><rect x="488" y="573" width="121" height="218" fill="url(#ko-int)"/><rect x="488" y="573" width="121" height="218" fill="url(#ko-intv)"/>
    <rect x="488" y="573" width="121" height="218" fill="#ffd8a0" opacity="${f3(0.1 * (I - 0.8))}"/></g>`;
  const windowGlow = `<g transform="${PL}"><rect x="255" y="577" width="118" height="100" fill="#ff9a30" opacity="${f3(0.14 * I)}" style="mix-blend-mode:screen"/></g>`;
  const back = defs + NIGHT_DEFS + g(DEPTH.sky, img("sky")) + g(DEPTH.hills, img("hills")) + g(DEPTH.house, img("house") + interior + leaf + windowGlow + `<g transform="${PL}">${smoke(t)}</g>`.replace("<g ", '<g filter="url(#ko-smoke)" '));
  const mid = g(DEPTH.mid, img("wall") + swayed("field", t, 1.6, 0.3));
  const motes = MOTES.map((m) => `<circle cx="${f1((m.x + m.a * Math.sin(TAU * m.f * t + m.p) + W) % W)}" cy="${f1(((m.y - m.v * t) % H + H) % H)}" r="${f1(m.r)}" fill="#c9d6ff" opacity="0.13"/>`).join("");
  const front = g(DEPTH.front, `<rect x="-80" y="1560" width="${W + 160}" height="${H - 1560 + 80}" fill="url(#ko-near)"/>${motes}`);
  const wedge = open ? `<g transform="${camXform(cam, DEPTH.house)}"><g transform="${PL}" opacity="${f3(de * (0.8 + 0.2 * I))}" style="mix-blend-mode:screen"><polygon points="487,792 610,792 ${f1(610 + 170 * de)},1110 ${f1(487 - 160 * de)},1110" fill="url(#ko-wedge)" filter="url(#ko-blur)"/>
    <ellipse cx="548" cy="808" rx="${f1(60 + 40 * de)}" ry="${f1(14 + 8 * de)}" fill="url(#ko-warm)"/><ellipse cx="548" cy="640" rx="130" ry="210" fill="url(#ko-warm)" opacity="${f3(0.35 * de)}"/></g></g>` : "";
  const light = wedge + g(DEPTH.house, `<g transform="${PL}" style="mix-blend-mode:screen"><ellipse cx="314" cy="626" rx="190" ry="150" fill="url(#ko-warm)" opacity="${f3(0.34 * I)}"/><ellipse cx="682" cy="610" rx="80" ry="95" fill="url(#ko-warm)" opacity="${f3(0.5 * L)}"/></g>`)
    + g(1, `<ellipse cx="540" cy="1300" rx="600" ry="520" fill="url(#ko-moon)" opacity="0.07" style="mix-blend-mode:screen"/>`) + `<rect width="${W}" height="${H}" fill="url(#ko-vig)"/>`;
  const shadow = (x, y, rx, ry, op = 1) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#ko-shad)" opacity="${f3(op)}"/>`;
  return { back, mid, front, light, xf: { house: camXform(cam, DEPTH.house), ground: camXform(cam, 1) }, shadow, defs, A };
}

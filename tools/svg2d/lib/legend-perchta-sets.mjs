// Frau Perchta: SETS, PROPS and LIGHT as a code-drawn SVG library (T1, 2 Dec 2026; spec storyboards/series/legend/perchta/DESIGN-SETS.md).
// Same 2D screen-space conventions as legend-drude.mjs: sets are drawn in their own set px and framed by a camera cam = { x, y, z }
// (set point at the frame centre, z = zoom, frame 1080 x 1920). Deterministic: seeded hash(), no Math.random, no clock; every animated bit
// takes t (seconds) or an st key. People live in legend-perchta.mjs; this file draws NO people. Ink stays ~2.5 screen px at any zoom.
//
// USAGE   import * as S from "./legend-perchta-sets.mjs";  S.resetIds();
//   svg = `<svg ...>${S.defs()}${S.bedroom(S.CAM.bedroom, t, st).svg}${S.vignette(0.34)}${S.grade()}</svg>`   (defs() once per page)
//   a set returns { svg, slots, screen? } : slots = the empty people places in SET px {x,y,k px/cm,...}; screen = the same through camPt(cam, p).
//   a prop returns an svg string drawn in LOCAL CM (feet/base at y 0, up = -y), placed at (x,y) set px with k px per cm: prop(x, y, k, st).
//
// EXPORTS  LIGHT  OBJ  CAM  defs()  vignette(a)  grade()  frame(cam,svg)  camPt(cam,p)  resetIds()
//  LIGHT = { moonBed, moonBedWindowOpen, stoveEve, dawnSill, sunMorning, moonOutside }  palette objects (wall, wallS, wallLit, floor, moon, band,
//          warm, foot, skyTop, skyBot, snow, snowS, ... ); st.light names one. OBJ = the one-colour-per-object table (door, bowl, quilts, straw, ...).
//  SETS (cam, t, st), cam default CAM.<name>; st.light overrides the light name:
//   bedroom(cam,t,st)  S1 night attic, the room plan of DESIGN-SETS.md (room 340 cm wide; back wall 3.6 px/cm, floor line y 1500, x = -72 + 3.6 cm). CAM.bedroom {580,1090,z0.82}.
//      cam.zf (default 1) enlarges Leni's foreground bed about its head end: frame 0 = z 1.22, zf 2.5 (raked stage); the held moment = z 1.35, zf 1.6.
//      st { door 0..1 (0 shut, 0.45 = a hand wide), latch 0..1, window 0..1 (opens inward), puff 0..1, light "moonBed" ("moonBedWindowOpen" for shots 18-19),
//      footShadow px|null (null = no shadows; a number = both shadows slide that many px), straw t|null, heartGlow 0..1 (0.5), flame t, dim 0..1 (0) }.
//      Sol round 1 additions: qpush 0..1 (Leni shoves her quilt toward the footboard: the cloth slides + bunches there, the mattress shows; default 0), sillBowl 1|0 (the full offering bowl, snow-dusted, on the outer sill of Sepp's window; default 0;
//      drawn in front of the pane with the closed glass tint laid over it). slots.seppRail = { poly: [[x,y]x4] } Sepp's west side rail in set px: clip people standing beside the bed out of it so their robes pass behind it.
//      North wall: prayer corner x 30-80 (crucifix + red holy lamp on its shelf h 150), door x 140-222 (lintel h 172), window x 232-292 (sill h 93). Ceiling underside h 185:
//      boards + two beams (x 85, 255; faces 14 wide, #3a2f55) converge on the door. Leni's bed along the fourth wall SIDE-ON, head west (170 x 85, mattress 55, headboard 95,
//      footboard 65, side board 30 with the heart, pillow 60 x 60), foreground 5.55 px/cm, floor y 2175. Sepp's bed on the east wall x 258-338, END-ON, head north under the window
//      (165 x 80, headboard 85, footboard h 62, pillow 50 x 40); it recedes by s = 715 / (715 - depth cm) about the vanishing point (580,1068): footboard plane 4.68 px/cm.
//   bedFloor(cam,t,st)  S1a floor at the door, camera 0.9 m high pitched 40 deg: rail y 380-470, band y 470-510, lit wedge below, goose shadow 520 px (10.66 px/cm).
//      st { footShadow px (0), straw t, shadows 0|1 (1), light, dim (0.4) }
//   latch(cam,t,st)     S1b = bedroom close on the latch, CAM.latch {600,1130,z3.1}; defaults latch 0.6, heartGlow 0.9, dim 0.4 (st as bedroom)
//   doorGap(cam,t,st)   S1c shot 4, its own frame 1080 x 1920 at 12.5 px/cm (h 55 at the bottom, h 208 at the top): leaf x 0-486, gap x 486-786 (24 cm), jamb x 786-948, lintel
//      underside y 450; the hall in the gap is pale. st { latch 1, heartGlow 0.6, dim 0 }. slots: gap, hoodPeak (636,537), handL (y 975), knifeFist (y 1200, tip y 1625).
//   kitchen(cam,t,st)   S2 (light "stoveEve") / S4 (light "sunMorning"). Scale: table plane 5.09 px/cm (top h 75 = y 1390, floor y 1772), wall plane 4.1 px/cm (floor y 1470):
//      stool seat h 40 (k 5.09), wall benches seat h 45 (y 1286), a 120 cm bench on the table's far side against the wainscot #6a3a2c, sausage ends h 176-180 (y 735-748).
//      st { sillBowl "full"|"half"|"clean"|null (eve "full", morning null), prints 0..1, tableBowl state|null, pot 1|0, steam 0..1, flame t }
//   windowIn(cam,t,st)  S2b (shot 8): the open window seen from inside, bowl on the outer sill, 5 print pairs out of the tree line. CAM.windowIn.
//   sillOut(cam,t,st)   S3. bowl "full"|"half": the front view pushed in 1.3x on the bowl, CAM.sillOut {540,883,z1.3}; bowl "clean": the licked frame seen from the window (camera 1.75 m up,
//      pitched 55 deg), CAM.sillDown. st { light "dawnSill"|"duskSill", bowl, night 3|7|11 (cap 4 / 9 / 15 cm; the pair turned 0 / -25 / +30 deg), bowlSnow 0|1 }
//   houseOut(cam,t,st)  S5 house at night, CAM.houseOut. st { light "moonOutside", prints 0..1 (1 = all 8), bowl state ("clean") }. Trail: stride 70 cm, lines 36 apart, goose = screen-left,
//      the last goose print 430 px wide (k 8.81, heel back y 1560).
//  PROPS (x, y, k, st) local cm, base at 0 (hangers: origin = the hook):
//   bowl {state "full"|"half"|"clean", snow 0|1, tilt 0..1, streakPx}  24 x 11, rim band 2.2 #2f5bd0 | pot {steam 1, t}  30 across, two side handles | ladle {rot -35, drip}  38 long
//   fishPlate {}  sausageRing {sway 1, t} (open horseshoe tied with the white string, the fat as 6 dots, hangs from the hook)  sausage {bite 1}  sausageString {}  stool {} (seat top 40)
//   strawBits {t 0, mode "drift"|"fall"|"floor", n 24, spread 70 cm, len 9, light "moon"}  (straw #ffd23f warm, #f4d35e cold, shade #c9983a)  holyLamp {t, flicker 1}
//   windowPanes {open 0..1, puff 0..1, frost 1, sky "night"|"dawn"|"day", t} (origin = sill centre, 52 x 66 cm)
//   FROM THE PEOPLE LIB (legend-perchta-hag.mjs, drawn once, re-exported here): knife {ang 90, glint, light} chain {out, swing} needle {ang, held} strawSheaf {n}  (x, y, k, st)
//   goosePrint(x, y, k, {ang, tone "night"|"dawn", light deg, shade, rim}) / shoePrint(...) (x,y = the HEEL BACK, toes up)  footShadows {off px, gap 14, w 100, spill 0|1, stretch, shadows 1, light}
// PEOPLE SLOTS (set px; k = px per cm; rot = lying head angle):
//   bedroom: leniPillow, seppPillow, seppBelly, perchta, perchtaHold, doorHall (each { x, y, k, note }, read the returned slots)   kitchen: mama, sepp (stool, reach y 740), leniBench, seppBench, seppTable
//   sillOut: bowlSill, goosePrint, shoePrint   houseOut: bowlSill {370,1200,k2.3}, lastPrint   bedFloor: footBand {540,510,k10.66}   doorGap: gap, hoodPeak, handL, knifeFist
import { W, H, INK, n, lerp, clamp, hash, mix } from "./legend.mjs";
import * as PH from "./legend-perchta-hag.mjs";

const TAU = Math.PI * 2;
const n3 = (v) => Math.round(v * 1000) / 1000;
const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const op = (v) => Math.round(clamp(v) * 100) / 100;
const SCR = `style="mix-blend-mode:screen"`, MUL = `style="mix-blend-mode:multiply"`;
let ZK = 1;                       // camera zoom of the set being drawn: ink stays ~2.5 screen px at any zoom
const ik = (w = 2.5) => `stroke="${INK}" stroke-width="${n3(w / ZK)}" stroke-linejoin="round" stroke-linecap="round"`;
const pk = (k, w = 2.4) => `stroke="${INK}" stroke-width="${n3(w / (k * ZK))}" stroke-linejoin="round" stroke-linecap="round"`;
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
const full = (fill, extra = "") => `<rect x="-2400" y="-2400" width="6000" height="7000" fill="${fill}" ${extra}/>`;
const pt = (p) => `${n(p[0])},${n(p[1])}`;
const poly = (a, fill, extra = "") => `<polygon points="${a.map(pt).join(" ")}" fill="${fill}" ${extra}/>`;
const path = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
const blobPath = (a) => { const m = a.map((p, i) => { const q = a[(i + 1) % a.length]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; }); const q = (p) => `${n(p.x)},${n(p.y)}`; return `M${q(m[m.length - 1])} ` + a.map((p, i) => `Q${q(p)} ${q(m[i])}`).join(" ") + " Z"; };
const ringPts = (x, y, rx, ry, seed, cnt = 12, amp = 0.1) => Array.from({ length: cnt }, (_, i) => { const an = i / cnt * TAU, k = 1 + jit(seed + i * 3.1, amp); return { x: x + Math.cos(an) * rx * k, y: y + Math.sin(an) * ry * k }; });
const cut = (x, y, rx, ry, seed, fill, extra = "", cnt = 12, amp = 0.1) => `<path d="${blobPath(ringPts(x, y, rx, ry, seed, cnt, amp))}" fill="${fill}" ${extra}/>`;
// flat hand-cut light blobs, biggest first, screen blend
const lightBlobs = (x, y, radii, col, alphas, seed, squash = 1) => radii.map((r, j) => cut(x, y, r, r * squash, seed + j * 31, col, `opacity="${op(alphas[j])}" ${SCR}`, 14)).join("");
let UID = 0;
const uid = (p) => `${p}${UID++}`;
export function resetIds() { UID = 0; PH.resetIds(); }
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const P = (x, y, k, inner, rot = 0) => `<g transform="translate(${n(x)},${n(y)})${rot ? ` rotate(${n(rot)})` : ""} scale(${n3(k)})">${inner}</g>`;

// ---------------------------------------------------------------- the objects: ONE colour each, in every shot
export const OBJ = {
  door: "#3f7466", doorS: "#2c5450", iron: "#2a2630", ironHi: "#6c6f86",
  bowl: "#b9733a", bowlS: "#8a5228", rim: "#2f5bd0", rimS: "#2043a0",
  leni: "#3a4aa8", leniC: "#b8b0e0", leniS: "#28307a", sepp: "#2f8a9a", seppC: "#8fd0d8", seppS: "#1f5e6a",
  straw: "#ffd23f", strawCold: "#f4d35e", strawS: "#c9983a",   // straw: warm rooms / cold (moon) light / shade; the knife, chain, needle and straw sheaf live in the people lib
  handle: "#4a2a1c",
  wurst: "#8a2e22", wurstS: "#5a1a14", string: "#efe6d6",
  porridge: "#f1dfb8", pine: "#c98f55", pineS: "#a06a3a", pineL: "#e0ac70",
};

// ---------------------------------------------------------------- light states (LIGHT.<name>)
const BASE = {
  night: 0, wall: "#e3a25a", wallS: "#b06a32", wallLit: "#f0b870", ceil: "#8a5a34", beam: "#6e4a32", beamS: "#4a2d18", beamL: "#8a6044",
  floor: "#9a5a34", floorS: "#74421f", floorL: "#b8744a", wood: "#a06a3a", woodS: "#6e4222", moon: "#cfe6ff", band: "#b9cdf0", rim: "#8fa6d8",
  warm: "#f08a30", warmHi: "#ffc46a", lamp: "#ffc46a", wash: "#5f86d8", washA: 0, vig: 0.4, foot: "#2c2a5c", plaster: "#efe6d6", plasterS: "#d6c8b0",
  skyTop: "#5a2a7a", skyBot: "#b0408a", tree: "#2a1d3e", snow: "#e8d0f0", snowS: "#b890d0", snowRim: "#fff0ff", sun: "#ffe2a0", sunA: 0,
  stove: "#2f8a6a", stoveS: "#1f5e4a", stoveHi: "#58b890",
};
export const LIGHT = {
  // S1 night: saturated blue room, ONE warm source (the red holy lamp), crisp moon patch, pale band under the door
  moonBed: { ...BASE, name: "moonBed", night: 1, wall: "#44588a", wallS: "#34446e", wallLit: "#8f9bd0", ceil: "#2c3a66", beam: "#3a2f55", beamS: "#2a2142", beamL: "#6a5a90",
    floor: "#5a3a3c", floorS: "#46292f", floorL: "#7a5058", wood: "#80585a", woodS: "#56383f", warm: "#e06a2a", warmHi: "#ffb060", lamp: "#e06a2a", vig: 0.34 },
  // shots 18-19: the same room, window open: an extra cold blue wash pours in from the window
  moonBedWindowOpen: { ...BASE, name: "moonBedWindowOpen", night: 1, wall: "#44588a", wallS: "#34446e", wallLit: "#8f9bd0", ceil: "#2c3a66", beam: "#4a3454", beamS: "#352540", beamL: "#6a5078",
    floor: "#5a3a3c", floorS: "#46292f", floorL: "#7a5058", wood: "#80585a", woodS: "#56383f", warm: "#e06a2a", warmHi: "#ffb060", lamp: "#e06a2a", wash: "#5f8cff", washA: 0.34, vig: 0.34 },
  // S2 evening Stube: ochre walls, magenta-violet dusk outside, stove fire + one oil lamp
  stoveEve: { ...BASE, name: "stoveEve", night: 0, vig: 0.5 },
  // S3 dawn: pink-orange sky over teal snow
  dawnSill: { ...BASE, name: "dawnSill", night: 0, sky0: "#e86a7a", skyTop: "#f08a6a", skyBot: "#f8b890", blob: "#ffa070", snow: "#e6eefa", snowS: "#9fb4d8", snowRim: "#ffe0d0", printEdge: "#6a7ab0", wall: "#a8645a", wallS: "#6e3e4a", wallLit: "#d88a6a", warm: "#f0a868", vig: 0.4 },
  // shot 8 on the sill: the same magenta-violet dusk as the S2 window view, lilac snow
  duskSill: { ...BASE, name: "duskSill", night: 0, sky0: "#5a2a7a", skyTop: "#8a3a8a", skyBot: "#b0408a", blob: "#d060b0", snow: "#d8c8f0", snowS: "#8a7ab8", snowRim: "#fff0ff", printEdge: "#5a4a90", wall: "#8a5064", wallS: "#4a2e4a", wallLit: "#b06a8a", warm: "#f0a868", vig: 0.4 },
  // S4 morning kitchen: sun patches pale gold, blue-white snow glare outside
  sunMorning: { ...BASE, name: "sunMorning", night: 0, wall: "#e8aa60", wallLit: "#f2c47a", skyTop: "#bfe3ff", skyBot: "#eaf6ff", tree: "#3a4a6a", snow: "#ffffff", snowS: "#a9c4ee", snowRim: "#ffffff", sun: "#ffe2a0", sunA: 1, vig: 0.28 },
  // S5 night outside: violet sky, magenta horizon, black-teal mountains, snow in moonlight
  moonOutside: { ...BASE, name: "moonOutside", night: 1, skyTop: "#3a2a6a", skyBot: "#a03a8a", mount: "#1d4350", mountS: "#16323e", snow: "#5a72b0", snowS: "#3f548f", snowRim: "#cfe6ff", moon: "#cfe6ff", warm: "#f0a050", wall: "#8f9bd0", wallS: "#5a6aa8", vig: 0.3 },
};
const Lt = (s) => LIGHT[s?.light] || null;

// ---------------------------------------------------------------- shared defs (call once per page) + vignette + grain
export function defs() {
  return `<defs>
  <radialGradient id="ppwarm"><stop offset="0" stop-color="#ffd890" stop-opacity="0.8"/><stop offset="0.28" stop-color="#ffb860" stop-opacity="0.45"/><stop offset="0.6" stop-color="#ff9a4a" stop-opacity="0.16"/><stop offset="0.85" stop-color="#ff8a3a" stop-opacity="0.05"/><stop offset="1" stop-color="#ff8a3a" stop-opacity="0"/></radialGradient>
  <radialGradient id="ppred"><stop offset="0" stop-color="#ff9a5a" stop-opacity="0.8"/><stop offset="0.25" stop-color="#e06a2a" stop-opacity="0.5"/><stop offset="0.55" stop-color="#d0501e" stop-opacity="0.2"/><stop offset="0.82" stop-color="#c0401a" stop-opacity="0.06"/><stop offset="1" stop-color="#c0401a" stop-opacity="0"/></radialGradient>
  <radialGradient id="ppcold"><stop offset="0" stop-color="#cfe6ff" stop-opacity="0.6"/><stop offset="0.35" stop-color="#a8c4f4" stop-opacity="0.3"/><stop offset="0.7" stop-color="#8fa6d8" stop-opacity="0.1"/><stop offset="1" stop-color="#8fa6d8" stop-opacity="0"/></radialGradient>
  <radialGradient id="ppsoft"><stop offset="0" stop-color="#0a0812" stop-opacity="0.5"/><stop offset="1" stop-color="#0a0812" stop-opacity="0"/></radialGradient>
  <radialGradient id="ppvig" cx="0.5" cy="0.47" r="0.78"><stop offset="0.6" stop-color="#150f2a" stop-opacity="0"/><stop offset="1" stop-color="#150f2a" stop-opacity="0.6"/></radialGradient>
  <linearGradient id="ppfan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4e2ff" stop-opacity="0.7"/><stop offset="0.5" stop-color="#b9cdf0" stop-opacity="0.28"/><stop offset="1" stop-color="#b9cdf0" stop-opacity="0"/></linearGradient>
  <linearGradient id="ppdark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#101c26" stop-opacity="0.85"/><stop offset="0.3" stop-color="#101c26" stop-opacity="0.25"/><stop offset="0.7" stop-color="#101c26" stop-opacity="0.25"/><stop offset="1" stop-color="#101c26" stop-opacity="0.85"/></linearGradient>
  <filter id="ppgrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.09 0"/></filter>
</defs>`;
}
export const vignette = (a = 0.5) => `<rect width="${W}" height="${H}" fill="url(#ppvig)" opacity="${op(a)}"/>`;
export const grade = () => `<rect width="${W}" height="${H}" fill="#fff" filter="url(#ppgrain)" opacity="0.5"/>`;
export const frame = (cam, svg) => `<g transform="translate(${W / 2},${H / 2}) scale(${(cam.z ?? 1).toFixed(4)}) translate(${n(-cam.x)},${n(-cam.y)})">${svg}</g>`;
export const camPt = (cam, p) => ({ ...p, x: W / 2 + (p.x - cam.x) * (cam.z ?? 1), y: H / 2 + (p.y - cam.y) * (cam.z ?? 1), k: (p.k || 0) * (cam.z ?? 1) });

// checkerboard quilt (hand-sewn check) with a fold shade
function quiltPattern(id, cell, c1, c2) {
  return `<pattern id="${id}" width="${cell * 2}" height="${cell * 2}" patternUnits="userSpaceOnUse"><rect width="${cell * 2}" height="${cell * 2}" fill="${c2}"/><rect width="${cell}" height="${cell}" fill="${c1}"/><rect x="${cell}" y="${cell}" width="${cell}" height="${cell}" fill="${c1}"/></pattern>`;
}

// ================================================================ PROPS (local cm, base at y = 0, up = -y)
// every prop: name(x, y, k, st) -> svg string, (x,y) = base origin in the set's px, k = px per cm.

// the blue-rim bowl, 24 cm across x 11 high (rim band 2.2 cm, #2f5bd0): st { state "full"|"half"|"clean", snow 0|1, tilt 0..1 (see inside), streakPx (lick streak width in px; default 0.8 cm) }
export function bowl(x = 0, y = 0, k = 10, st = {}) {
  const state = st.state || "full", I = (w) => pk(k, w), O = OBJ;
  let s = path("M-9.5,-7.2 C-9.9,-3 -6.6,0 -4.8,0 L4.8,0 C6.6,0 9.9,-3 9.5,-7.2 Z", O.bowl, I(2.4));
  s += path("M3.4,-6.6 C6.2,-5 6.3,-2 4.8,0 C6.6,0 9.9,-3 9.5,-7.2 Z", O.bowlS);
  s += `<path d="M-8.6,-3.8 Q0,-1.8 8.6,-3.8 M-6.4,-1.3 Q0,0.1 6.4,-1.3" fill="none" stroke="${O.bowlS}" stroke-width="${n3(1.6 / (k * ZK))}" stroke-linecap="round"/>`;
  s += path("M-9.5,-7.2 L-9.25,-5.25 Q0,-2.84 9.25,-5.25 L9.5,-7.2 Q0,-4.8 -9.5,-7.2 Z", O.rim, I(2));   // the painted cobalt band on the wall
  s += path("M5,-5.1 Q8,-5.4 9.25,-5.25 L9.5,-7.2 Q7.5,-6.6 4.6,-6.2 Z", O.rimS);
  for (let i = 0; i < 6; i++) { const u = -7 + i * 2.8; s += `<circle cx="${n(u)}" cy="${n(-5.45 - 0.6 * Math.cos(u / 9.5 * 1.4) + 0.5)}" r="0.42" fill="#f3e6dc"/>`; }
  const tl = clamp(st.tilt ?? 0);
  s += `<g transform="translate(0,-7.2) scale(1,${n(1 + 2.2 * tl)}) translate(0,7.2)">`;
  s += `<ellipse cx="0" cy="-7.2" rx="9.5" ry="2.6" fill="${O.rim}" ${I(2.4)}/>`;
  s += `<ellipse cx="0" cy="-7.3" rx="8.1" ry="1.95" fill="${state === "clean" ? "#9a5a30" : O.bowlS}" stroke="${O.rimS}" stroke-width="${n3(1.2 / (k * ZK))}"/>`;
  if (state === "full") {
    s += path("M-7.9,-7.3 C-6,-10.6 6,-10.6 7.9,-7.3 C5,-6 -5,-6 -7.9,-7.3 Z", O.porridge, I(1.8));
    s += `<path d="M-4.8,-9.2 C-2,-10 2,-10 4.6,-9" fill="none" stroke="#fff8e0" stroke-width="${n3(2 / (k * ZK))}" stroke-linecap="round"/>`;
    s += path("M-1.6,-9.4 Q0,-10.6 1.8,-9.4 Q0.6,-8.4 -1.6,-9.4 Z", "#ffd45a", I(1.2));
    for (let i = 0; i < 7; i++) s += `<circle cx="${n(jit(i * 5 + 3, 4.6))}" cy="${n(-8.2 - hash(i * 7 + 2) * 1.2)}" r="0.28" fill="#8a4a2a"/>`;
  } else if (state === "half") {
    s += `<ellipse cx="0" cy="-6.3" rx="7.1" ry="1.45" fill="${O.porridge}" stroke="${INK}" stroke-width="${n3(1.4 / (k * ZK))}"/>`;
    s += `<path d="M-6.8,-6.9 Q-2,-5.3 4,-5.8 M-3,-7.6 q-0.4,1.2 0.2,2" fill="none" stroke="#d8c08a" stroke-width="${n3(1.4 / (k * ZK))}" stroke-linecap="round"/>`;
    s += path("M-8,-7.6 q0.2,1.8 -0.4,2.6 q1.2,-0.3 1,-2.4 Z", O.porridge);   // a drip down the inside wall
  } else {
    const sw = st.streakPx ? st.streakPx / (k * ZK) / 1.12 / (1 + 2.2 * clamp(st.tilt ?? 0)) : 0.8;
    for (let i = 0; i < 5; i++) { const yy = -7.3 + (i - 2) * 0.72, rr = 6.6 - Math.abs(i - 2) * 1.2 + jit(i * 5 + 2, 0.5), a1 = jit(i * 11 + 1, 0.6); s += `<path d="M${n(-rr)},${n(yy + 0.5)} Q${n(a1)},${n(yy + 0.55)} ${n(rr)},${n(yy - 0.15)}" fill="none" stroke="#d89a5a" stroke-width="${n3(sw)}" stroke-linecap="round"/>`; }
    s += `<circle cx="-3.4" cy="-6.4" r="0.35" fill="${O.porridge}"/><path d="M3,-8.1 q1.6,0.5 3,0" fill="none" stroke="#fff0d0" stroke-width="${n3(1.2 / (k * ZK))}" stroke-linecap="round" opacity="0.8"/>`;
  }
  s += `</g>`;
  if (st.snow) s += [[-7.5, -8.6, 1.6], [6.2, -9.3, 1.9], [-1.5, -9.9, 1.2]].map(([a, b, r], i) => cut(a, b, r, r * 0.6, 50 + i, "#f4f8ff", `stroke="#b8c8e8" stroke-width="${n3(1 / (k * ZK))}"`, 9, 0.15)).join("");
  return P(x, y, k, `<g transform="scale(1.263,1.12)">${s}</g>`);
}

// porridge pot, iron, steam from t. st { steam 0..1 (default 1), t }
export function pot(x = 0, y = 0, k = 8, st = {}) {   // 30 cm across the body with two side handles
  k *= 1.2;
  const I = (w) => pk(k, w), t = st.t || 0, steam = st.steam ?? 1;
  let s = `<ellipse cx="0" cy="0" rx="12" ry="2.2" fill="url(#ppsoft)"/>`;
  s += `<path d="M-12.5,-23 C-15,-14 -14,-6 -9,-1.2 Q0,1.4 9,-1.2 C14,-6 15,-14 12.5,-23 Z" fill="#3f3a4e" ${I(2.6)}/>`;
  s += path("M6,-23 C9,-15 8,-6 4,-0.6 Q10,-1 12.4,-5.5 C15,-13 14.5,-18 12.5,-23 Z", "#2c2838");
  s += `<path d="M-10.5,-20 C-12,-14 -11.4,-9 -8,-4.6" fill="none" stroke="${OBJ.ironHi}" stroke-width="${n3(3 / (k * ZK))}" stroke-linecap="round"/>`;
  s += `<ellipse cx="0" cy="-23" rx="12.5" ry="3" fill="#2c2838" ${I(2.4)}/><ellipse cx="0" cy="-23.3" rx="10.4" ry="2.2" fill="${OBJ.porridge}" stroke="${INK}" stroke-width="${n3(1.2 / (k * ZK))}"/>`;
  for (let i = 0; i < 5; i++) s += `<ellipse cx="${n(jit(i * 3 + 1, 7))}" cy="${n(-23.4 + jit(i + 9, 0.7))}" rx="${n(0.8 + hash(i + 4) * 0.8)}" ry="0.38" fill="none" stroke="#d8c08a" stroke-width="${n3(1.1 / (k * ZK))}"/>`;
  s += `<path d="M-12.5,-22 q-3.4,-0.4 -3.2,2.4 q2.6,0.4 3.4,-0.6 M12.5,-22 q3.4,-0.4 3.2,2.4 q-2.6,0.4 -3.4,-0.6" fill="#3f3a4e" ${I(2.2)}/>`;
  s += `<path d="M-12,-23 C-12,-37 12,-37 12,-23" fill="none" ${I(2.2)} stroke-width="${n3(2.2 / (k * ZK))}"/>`;
  if (steam > 0) for (let i = 0; i < 3; i++) { const ph = t * 0.9 + i / 3, u = ph - Math.floor(ph), sx = -5 + i * 5 + Math.sin(t * 1.4 + i * 2) * 1.6, yy = -26 - u * 22; s += `<path d="M${n(sx)},${n(yy)} q2.4,-3 0,-6 q-2.4,-3 0,-6" fill="none" stroke="#fff6e8" stroke-width="${n3(2.4 / (k * ZK))}" stroke-linecap="round" opacity="${op((1 - u) * 0.8 * steam)}"/>`; }
  return P(x, y, k, s);
}

// wooden ladle, origin = the bottom of the cup. st { rot deg (handle lean, default -35), drip 0|1 }
export function ladle(x = 0, y = 0, k = 8, st = {}) {
  const I = (w) => pk(k, w);
  let s = `<g transform="rotate(${st.rot ?? -35})">`;
  s += path("M-0.9,-3.4 C-0.5,-14 -0.3,-26 -0.9,-37 L0.9,-37 C0.5,-26 0.7,-14 0.9,-3.4 Z", OBJ.pine, I(2));
  s += `<path d="M0.2,-6 L0.2,-35" stroke="${OBJ.pineS}" stroke-width="${n3(1.2 / (k * ZK))}"/><circle cx="0" cy="-35.5" r="0.4" fill="${INK}"/>`;
  s += path("M-4.4,-4.4 C-4.4,0.6 4.4,0.6 4.4,-4.4 Z", OBJ.pine, I(2.4));
  s += `<ellipse cx="0" cy="-4.4" rx="4.4" ry="1.1" fill="${OBJ.pineS}" ${I(1.8)}/><ellipse cx="0" cy="-4.2" rx="3.4" ry="0.7" fill="${OBJ.porridge}"/>`;
  s += `</g>`;
  if (st.drip) s += path("M-1,-1.6 q0.2,2 0.8,3.4 q0.8,-1.4 0.6,-3.4 Z", OBJ.porridge);
  return P(x, y, k, s);
}

// plate with one whole fried fish. origin = plate centre on the table
export function fishPlate(x = 0, y = 0, k = 8, st = {}) {
  const I = (w) => pk(k, w);
  let s = `<ellipse cx="0.8" cy="0.6" rx="14" ry="3.4" fill="url(#ppsoft)"/>`;
  s += `<ellipse cx="0" cy="-1.4" rx="13.4" ry="4" fill="#f3e6dc" ${I(2.4)}/><ellipse cx="0" cy="-1.1" rx="13.4" ry="3.2" fill="#e4d2c2"/><ellipse cx="0" cy="-2.2" rx="13.4" ry="3.7" fill="#f3e6dc" ${I(2)}/><ellipse cx="0" cy="-2" rx="9.8" ry="2.5" fill="#e8d8ca"/>`;
  s += `<path d="M-12.4,-3 Q0,-5.8 12.4,-3" fill="none" stroke="#d8a44c" stroke-width="${n3(1.8 / (k * ZK))}" stroke-dasharray="1.4 1.4"/>`;
  s += path("M9.6,-6.4 C8,-9 1,-10 -5.4,-8 L-10.2,-10.2 L-10.2,-3.8 L-5.6,-5.4 C0,-3 6.6,-3.2 9.6,-6.4 Z", "#d29a3e", I(2.2));
  s += path("M-4.6,-5 C0,-3.4 6.6,-3.6 9.4,-6 L8.8,-6.6 C5,-4.6 0,-4.6 -4.6,-6 Z", "#a8651f");
  s += `<path d="M-3,-8.6 Q1,-11.2 5,-9.3 L3,-8.2 Z" fill="#e8b45a" stroke="${INK}" stroke-width="${n3(1.6 / (k * ZK))}" stroke-linejoin="round"/>`;
  for (let i = 0; i < 9; i++) { const u = -4 + i * 1.5; s += `<path d="M${n(u)},${n(-8)} q0.7,1.2 0,2.6" fill="none" stroke="#a8651f" stroke-width="${n3(1.2 / (k * ZK))}" stroke-linecap="round"/>`; }
  for (let i = 0; i < 8; i++) s += `<circle cx="${n(-6 + hash(i * 3 + 1) * 14)}" cy="${n(-8 + hash(i * 5 + 2) * 3)}" r="0.34" fill="#7a3e14"/>`;
  s += `<path d="M7.4,-8.4 Q9.4,-7.4 8.8,-5.6" fill="none" stroke="#a8651f" stroke-width="${n3(1.4 / (k * ZK))}"/><circle cx="6.8" cy="-6.6" r="0.9" fill="#f3e6dc" ${I(1.4)}/><circle cx="6.95" cy="-6.55" r="0.42" fill="${INK}"/>`;
  s += path("M-12.6,-3.4 q1.4,-3.2 4.4,-2.6 q-0.6,3 -4.4,2.6 Z", "#ffe36a", I(1.8));   // lemon wedge
  s += `<path d="M5.6,-1.6 q2,-2.8 4.4,-1.6 M6.6,-1.4 q1.4,-3.4 3.4,-3.2" fill="none" stroke="#4a8a3a" stroke-width="${n3(2 / (k * ZK))}" stroke-linecap="round"/>`;   // parsley
  return P(x, y, k, s);
}

// a ring of smoked sausage on a hook: an OPEN horseshoe tied end to end with the white string, the fat as 6 small dots. origin = the hook, the ring hangs down (down = +y). st { sway 0..1, t }
export function sausageRing(x = 0, y = 0, k = 4, st = {}) {
  const I = (w) => pk(k, w), a = Math.sin((st.t || 0) * 1.3) * 2.2 * (st.sway ?? 1);
  const cx = 0, cy = 27, rx = 14, ry = 13, a0 = -38 * Math.PI / 180, a1 = 218 * Math.PI / 180;   // open at the top: the two ends meet under the knot
  const arc = (r1, r2) => Array.from({ length: 21 }, (_, i) => { const an = a0 + (a1 - a0) * i / 20; return `${i ? "L" : "M"}${n(cx + Math.cos(an) * r1)},${n(cy + Math.sin(an) * r2)}`; }).join(" ");
  const e0 = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry], e1 = [cx + Math.cos(a1) * rx, cy + Math.sin(a1) * ry];
  let s = `<g transform="rotate(${n(a)})">`;
  s += ``;
  s += `<path d="${arc(rx, ry)}" fill="none" stroke="${INK}" stroke-width="${n3(5.8 + 3.2 / (k * ZK))}" stroke-linecap="round" stroke-linejoin="round"/><path d="${arc(rx, ry)}" fill="none" stroke="${OBJ.wurst}" stroke-width="5.8" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<path d="${arc(rx + 1.9, ry + 1.9)}" fill="none" stroke="${OBJ.wurstS}" stroke-width="1.7" stroke-linecap="round" opacity="0.85" transform="translate(0.5,0.4)"/><path d="${arc(rx - 1.9, ry - 1.9)}" fill="none" stroke="#b64a36" stroke-width="1.1" stroke-linecap="round" opacity="0.9"/>`;
  for (let i = 0; i < 6; i++) { const an = a0 + (a1 - a0) * (0.12 + i * 0.15); s += `<circle cx="${n(cx + Math.cos(an) * (rx - 0.6))}" cy="${n(cy + Math.sin(an) * (ry - 0.6))}" r="0.7" fill="#f3e6dc"/>`; }   // the fat
  // the white string ties the two ends together over the gap and carries the ring to the hook (a knot with two tails)
  s += `<path d="M${n(e0[0] - 0.4)},${n(e0[1] - 0.6)} Q0,${n(e0[1] - 3.2)} ${n(e1[0] + 0.4)},${n(e1[1] - 0.6)}" fill="none" stroke="${INK}" stroke-width="${n3(2 + 2 / (k * ZK))}" stroke-linecap="round"/><path d="M${n(e0[0] - 0.4)},${n(e0[1] - 0.6)} Q0,${n(e0[1] - 3.2)} ${n(e1[0] + 0.4)},${n(e1[1] - 0.6)}" fill="none" stroke="${OBJ.string}" stroke-width="1.2" stroke-linecap="round"/>`;
  s += `<path d="M0,0 L0,${n(e0[1] - 3.1)}" fill="none" stroke="${INK}" stroke-width="${n3(1.8 + 2 / (k * ZK))}" stroke-linecap="round"/><path d="M0,0 L0,${n(e0[1] - 3.1)}" fill="none" stroke="${OBJ.string}" stroke-width="1" stroke-linecap="round"/>`;
  s += `<circle cx="0" cy="${n(e0[1] - 3.1)}" r="1.5" fill="${OBJ.string}" ${I(1.4)}/><path d="M0.6,${n(e0[1] - 2.2)} q1,3 3.2,3.6 M-0.6,${n(e0[1] - 2.2)} q-1,3 -3.2,3.6" fill="none" stroke="${OBJ.string}" stroke-width="0.9" stroke-linecap="round"/>`;
  return P(x, y, k, s + `</g>`);
}

// one smoked sausage with a bite out of it + its loose string. st { bite 0|1 (default 1) }
export function sausage(x = 0, y = 0, k = 8, st = {}) {
  const I = (w) => pk(k, w), bite = st.bite ?? 1;
  let s = `<ellipse cx="0" cy="0.4" rx="14" ry="1.6" fill="url(#ppsoft)"/>`;
  s += `<path d="M-12,-2.8 C-12,-5.8 -8,-5.8 0,-5.8 L${bite ? "5.6" : "9"},-5.8 ${bite ? "Q8.2,-4.8 6.8,-3.6 Q8.8,-2.6 6.9,-1.6 Q8.2,-0.6 5.8,0" : "C13,-5.8 13,0 9,0"} L-8,0 C-11,0 -12,-1 -12,-2.8 Z" fill="${OBJ.wurst}" ${I(2.4)}/>`;
  s += path("M-8,0 L5.8,0 Q8.2,-0.6 6.9,-1.6 Q8.8,-2.6 6.8,-3.6 Q8.2,-4.8 5.6,-5.8 L-0,-5.8 L0,-3 Z", "none", "opacity=\"0\"");
  s += `<path d="M-11,-2.8 C-11,-0.8 -9,-0.9 -8,-0.9 L5.4,-0.9 L5.8,0 L-8,0 C-11,0 -12,-1 -12,-2.8 Z" fill="${OBJ.wurstS}"/>`;
  s += `<path d="M-10.4,-4.2 L3,-4.6" stroke="#b64a36" stroke-width="${n3(1.6 / (k * ZK))}" stroke-linecap="round"/>`;
  if (bite) { s += path("M5.6,-5.8 Q8.2,-4.8 6.8,-3.6 Q8.8,-2.6 6.9,-1.6 Q8.2,-0.6 5.8,0 Q3.2,-2.4 3.4,-3.2 Q3.2,-4.6 5.6,-5.8 Z", "#d98a7a", I(1.8)); for (let i = 0; i < 4; i++) s += `<circle cx="${n(4.4 + hash(i) * 1.2)}" cy="${n(-1.4 - i * 1.0)}" r="0.34" fill="#f3e6dc"/>`; }
  s += `<path d="M-12,-2.8 C-15,-1 -16.6,-4.6 -19.6,-1.8 S-24,-3 -27,-0.4" fill="none" stroke="${INK}" stroke-width="${n3(3.2 / (k * ZK))}" stroke-linecap="round"/><path d="M-12,-2.8 C-15,-1 -16.6,-4.6 -19.6,-1.8 S-24,-3 -27,-0.4" fill="none" stroke="${OBJ.string}" stroke-width="${n3(1.5 / (k * ZK))}" stroke-linecap="round"/><circle cx="-12.3" cy="-2.8" r="0.9" fill="${OBJ.string}" ${I(1.4)}/>`;
  return P(x, y, k, s);
}

// the loose white string alone (Sepp's pillow, shot 5): a tied loop, a knot, two frayed tails
export function sausageString(x = 0, y = 0, k = 8, st = {}) {
  const d = "M-12,-1.6 C-14,-8 -4,-9.6 -2,-4 C0,1 6,-0.4 8,-5.6 C9,-9 13,-7 11.6,-3.4 C10,0 4,1.2 0.6,-1 C-3,-3 -6,0.4 -9,-0.6 Q-12,-1.4 -14.6,0.8 M0.4,-2.8 Q3,-0.8 6.4,1 q1.6,0.8 3.2,0.2 M0.4,-2.8 Q-1.4,-0.6 -2.4,1.4 q-0.4,1 -1.6,1.4";
  let s = `<ellipse cx="0" cy="1" rx="14" ry="1.6" fill="url(#ppsoft)" opacity="0.7"/>`;
  s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n3(3.4 / (k * ZK))}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${OBJ.string}" stroke-width="${n3(1.7 / (k * ZK))}" stroke-linecap="round"/>`;
  s += `<circle cx="0.4" cy="-2.8" r="1.1" fill="${OBJ.string}" ${pk(k, 1.4)}/><path d="M9.6,1.2 l1.2,0.8 M9.6,1.2 l0.6,1.4 M-4,3 l-1,0.8 M-4,3 l0.2,1.4" stroke="${OBJ.string}" stroke-width="${n3(0.9 / (k * ZK))}" stroke-linecap="round"/>`;
  return P(x, y, k, s);
}

// three-legged stool, seat top at -40 cm
export function stool(x = 0, y = 0, k = 4, st = {}) {   // seat top at -40 cm
  const _k = k;
  const I = (w) => pk(k, w), O = OBJ;
  let s = `<ellipse cx="0" cy="0.6" rx="15" ry="2.6" fill="url(#ppsoft)"/>`;
  s += path("M-0.6,-29 L-2.4,-0.8 L1.8,-0.8 L2.4,-29 Z", O.pineS, I(2));
  s += path("M-10.6,-29 L-16,-0.4 L-11.6,0 L-6,-29 Z", O.pine, I(2.2));
  s += path("M6,-29 L12,-0.4 L16.4,-0.6 L10.6,-29 Z", O.pineS, I(2.2));
  s += `<path d="M-13.4,-12 Q0,-9.4 13.4,-12" fill="none" stroke="${O.pineS}" stroke-width="${n3(4 / (k * ZK))}" stroke-linecap="round"/><path d="M-13.4,-12 Q0,-9.4 13.4,-12" fill="none" stroke="${INK}" stroke-width="${n3(1.2 / (k * ZK))}"/>`;
  s += `<path d="M-15.4,-32 L-15.4,-29 C-15.4,-25.4 15.4,-25.4 15.4,-29 L15.4,-32 Z" fill="${O.pineS}" ${I(2.4)}/>`;
  s += `<ellipse cx="0" cy="-32" rx="15.4" ry="4.4" fill="${O.pineL}" ${I(2.4)}/>`;
  s += `<ellipse cx="0" cy="-32" rx="10.4" ry="2.8" fill="none" stroke="${O.pine}" stroke-width="${n3(1.4 / (k * ZK))}"/><ellipse cx="0" cy="-32" rx="5.4" ry="1.4" fill="none" stroke="${O.pine}" stroke-width="${n3(1.2 / (k * ZK))}"/>`;
  s += `<ellipse cx="-8" cy="-31.4" rx="1.2" ry="0.6" fill="${O.pineS}"/>`;
  return P(x, y, _k, `<g transform="scale(0.94,1.25)">${s}</g>`);
}

// straw bits. st { t (drift progress, seconds), mode "drift"|"fall"|"floor", n 24, spread 70 (cm), len 9 (cm), light "moon" (cold #f4d35e; default warm #ffd23f, shade #c9983a) }
export function strawBits(x = 0, y = 0, k = 4, st = {}) {
  const sc = st.light === "moon" ? OBJ.strawCold : OBJ.straw;
  const t = st.t || 0, mode = st.mode || "drift", cnt = st.n ?? 24, spread = st.spread ?? 70, len = st.len ?? 9;
  let s = "";
  for (let i = 0; i < cnt; i++) {
    const h1 = hash(i * 7 + 1), h2 = hash(i * 13 + 5), h3 = hash(i * 17 + 9);
    let px = (h1 * 2 - 1) * spread * 0.5, py = 0, rot = (h2 * 2 - 1) * 70 + (mode === "fall" ? Math.sin(t * 2 + i) * 40 : 0);
    if (mode === "drift") { px += t * (6 + h3 * 14); py = -0.5 - Math.abs(Math.sin(t * 1.6 + i * 2.1)) * (1 + h2 * 5) * (h3 > 0.6 ? 1 : 0.2); }
    else if (mode === "fall") { const u = ((t * 0.55 + h3) % 1); py = -60 + u * 60; px += Math.sin(t * 1.3 + i * 1.7) * 6; }
    const L = len * (0.6 + h2 * 0.7);
    s += `<g transform="translate(${n(px)},${n(py)}) rotate(${n(rot)})"><path d="M${n(-L / 2)},0 L${n(L / 2)},0" stroke="${INK}" stroke-width="${n3(0.8 + 4 / (k * ZK))}" stroke-linecap="round"/><path d="M${n(-L / 2)},0 L${n(L / 2)},0" stroke="${sc}" stroke-width="${n3(0.8)}" stroke-linecap="round"/><path d="M${n(-L / 2 + 0.4)},0.2 L${n(L / 2 - 0.4)},0.2" stroke="${OBJ.strawS}" stroke-width="0.26"/><path d="M${n(L / 2)},-0.5 l0.9,0.5 l-0.9,0.5 Z" fill="${OBJ.strawS}"/>${h1 > 0.55 ? `<circle cx="${n(L * 0.15)}" cy="0" r="0.52" fill="${OBJ.strawS}"/>` : ""}</g>`;
  }
  return P(x, y, k, s);
}

// the red glass holy lamp (Ewiges Licht) on its small shelf. origin = shelf top. st { t, flicker 0..1 (default 1) }
export function holyLamp(x = 0, y = 0, k = 6, st = {}) {
  const I = (w) => pk(k, w), t = st.t || 0, fl = st.flicker ?? 1;
  const f = 1 + fl * (0.16 * Math.sin(t * 9.3 + 1) + 0.1 * Math.sin(t * 15.7 + 2) + 0.05 * Math.sin(t * 23));
  let s = path("M-17,0 L17,0 L17,2.8 L-17,2.8 Z", OBJ.pineS, I(2.2)) + path("M-12,2.8 L-4,2.8 L-12,10 Z M12,2.8 L4,2.8 L12,10 Z", OBJ.pine, I(2));
  s += `<path d="M-17,0 L17,0" stroke="${OBJ.pineL}" stroke-width="${n3(1.2 / (k * ZK))}"/>`;
  s += path("M-4.4,0 L4.4,0 L3.4,-1.6 L-3.4,-1.6 Z", "#c9a24a", I(1.8));
  s += path("M-4.6,-1.6 L4.6,-1.6 L5.6,-11.6 L-5.6,-11.6 Z", "#c8382a", I(2.4));
  s += path("M-4.6,-1.6 L-2.8,-1.6 L-3.4,-11.6 L-5.6,-11.6 Z", "#e8644a");
  s += path("M2.4,-1.6 L4.6,-1.6 L5.6,-11.6 L3.4,-11.6 Z", "#8e1f1a");
  s += `<path d="M-3.4,-3.4 L-3.9,-9.6" stroke="#ff9a7a" stroke-width="${n3(1.4 / (k * ZK))}" stroke-linecap="round"/>`;
  s += `<path d="M0,-1.6 Q-1.4,${n(-5 * f)} 0,${n(-8.2 * f)} Q1.4,${n(-5 * f)} 0,-1.6 Z" fill="#ffb860"/><path d="M0,-1.8 Q-0.7,${n(-4 * f)} 0,${n(-5.6 * f)} Q0.7,${n(-4 * f)} 0,-1.8 Z" fill="#fff0c0"/>`;
  s += path("M-6.4,-11.6 L6.4,-11.6 L5.2,-13.6 L-5.2,-13.6 Z", "#c9a24a", I(2)) + `<path d="M-1,-13.6 Q0,-17 1,-13.6" fill="none" ${I(1.6)}/><circle cx="0" cy="-16.4" r="0.9" fill="#c9a24a" ${I(1.4)}/>`;
  s += `<g transform="translate(-11,0)">${path("M0,0 L0,-5 M-2,-3.2 L2,-3.2", "none", `stroke="${OBJ.handle}" stroke-width="${n3(2.4 / (k * ZK))}" stroke-linecap="square"`)}</g>`;   // a tiny crucifix leaning on the shelf
  s += `<path d="M10,0 q0.4,-4 2,-6 M12,0 q-0.8,-3 -2.6,-5 M13.6,0 q1,-4.4 3,-5.6" fill="none" stroke="#6a8a4a" stroke-width="${n3(1.1 / (k * ZK))}" stroke-linecap="round"/><circle cx="12" cy="-6.4" r="0.8" fill="#e8c25a"/><circle cx="9.6" cy="-5.6" r="0.7" fill="#d84a4a"/><circle cx="16.8" cy="-6.2" r="0.8" fill="#e8c25a"/>`;
  return P(x, y, k, s);
}

// a frost fern grown from a corner (cx,cy), pointing along angle a (deg), length L
function frostFern(cx, cy, a, L, seed, k = 1) {
  let s = `<g transform="translate(${n(cx)},${n(cy)}) rotate(${n(a)})" fill="none" stroke="#e8f4ff" stroke-linecap="round" opacity="0.9"><path d="M0,0 Q${n(L * 0.5)},${n(jit(seed, 3))} ${n(L)},0" stroke-width="${n3(0.55)}"/>`;
  for (let i = 1; i < 7; i++) { const u = i / 7 * L, l = (L * 0.3) * (1 - i / 8); s += `<path d="M${n(u)},0 l${n(l * 0.6)},${n(-l)} M${n(u)},0 l${n(l * 0.6)},${n(l)}" stroke-width="${n3(0.4)}"/>`; }
  return s + `</g>`;
}

// the window, 4 panes, frost, opens inward on its left hinge. origin = sill, centre. 52 x 66 cm.
// st { open 0..1, puff 0..1 (cold air + snow dust), frost 0..1 (default 1), sky "night"|"dawn"|"day", t }
export function windowPanes(x = 0, y = 0, k = 3.3, st = {}) {
  const I = (w) => pk(k, w), o = clamp(st.open ?? 0), puff = clamp(st.puff ?? 0), frost = st.frost ?? 1, sky = st.sky || "night", t = st.t || 0, id = uid("pw");
  const sk = { night: ["#1f2c66", "#4a5ea6", "#8fa6d8", "#2f3f7a"], dawn: ["#f08a6a", "#f8b890", "#bff0e8", "#4aa0a8"], day: ["#cfe4ff", "#eef6ff", "#ffffff", "#a8c4e8"] }[sky];
  let s = `<clipPath id="${id}"><rect x="-22" y="-62" width="44" height="58"/></clipPath>`;
  s += rect(-30, -70, 60, 74, OBJ.pineS, I(2.4)) + `<path d="M-30,4 L-22,-4 L22,-4 L30,4 Z" fill="${OBJ.pineL}" ${I(2)}/>`;
  s += `<g clip-path="url(#${id})">`;
  s += `<linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sk[0]}"/><stop offset="0.75" stop-color="${sk[1]}"/></linearGradient>` + rect(-22, -62, 44, 58, `url(#${id}g)`);
  s += path("M-22,-4 L-22,-22 C-12,-27 -4,-19 4,-24 C12,-28 18,-21 22,-24 L22,-4 Z", sk[2]) + path("M-22,-16 L-14,-21 L-8,-16 L-3,-23 L3,-15 L9,-20 L22,-14 L22,-4 L-22,-4 Z", sk[3]);
  if (sky === "night") s += `<circle cx="9" cy="-50" r="5" fill="#e6eeff"/><circle cx="7.4" cy="-51" r="1.2" fill="#cfd8f0"/>` + [[-14, -54], [-4, -44], [15, -38], [-16, -34]].map(([a, b]) => `<path d="M${a},${b - 1} v2 M${a - 1},${b} h2" stroke="#e6eeff" stroke-width="0.45"/>`).join("");
  s += `</g>`;
  // open sash on its left hinge: a leaf that narrows and tilts into the room
  const a = o * 1.2, wd = 44 * Math.cos(a), rh = 58 + 12 * Math.sin(a);
  const glass = (x0, y0, w, h) => rect(x0, y0, w, h, "#9fb8f0", `opacity="0.32"`);
  if (o < 0.02) {
    s += rect(-22, -62, 44, 58, "none", I(2.4)) + rect(-23, -63, 46, 60, "none", `stroke="${OBJ.pineL}" stroke-width="${n3(2.6 / (k * ZK))}"`);
    s += glass(-22, -62, 44, 58) + `<path d="M-22,-33 L22,-33 M0,-62 L0,-4" stroke="${OBJ.pineL}" stroke-width="2.2"/><path d="M-22,-33 L22,-33 M0,-62 L0,-4" stroke="${INK}" stroke-width="${n3(1.1)}" opacity="0.5" transform="translate(0.9,0.9)"/>`;
    s += `<path d="M-18,-58 l10,6 M3,-58 l9,5 M-9,-8 l-6,-5" stroke="#fff" stroke-width="${n3(1.1 / (k * ZK))}" opacity="0.55" stroke-linecap="round"/>`;
    if (frost > 0) s += frostFern(-22, -4, -62, 20, 3) + frostFern(22, -4, -118, 20, 5) + frostFern(-22, -62, 55, 15, 8) + frostFern(22, -62, 125, 15, 11) + `<path d="M-22,-4 L22,-4 L22,-9 Q0,-6 -22,-9 Z" fill="#f4f8ff" opacity="${op(0.8 * frost)}"/>`;
  } else {
    s += `<g><path d="M-22,${n(-62 + (58 - rh) / 2)} L${n(-22 + wd)},${n(-62 - 2 * Math.sin(a) * 6)} L${n(-22 + wd)},${n(-4 + 2 * Math.sin(a) * 6)} L-22,-4 Z" fill="#9fb8f0" fill-opacity="0.5" ${I(2.4)}/><path d="M${n(-22 + wd / 2)},${n(-62 - Math.sin(a) * 3)} L${n(-22 + wd / 2)},${n(-4 + Math.sin(a) * 3)} M-22,-33 L${n(-22 + wd)},-33" stroke="${OBJ.pineL}" stroke-width="${n3(2 / (k * ZK))}"/></g>`;
    s = s.replace("</g>", "</g>");
  }
  if (puff > 0) {   // cold air + snow dust blown in
    let pf = "";
    for (let i = 0; i < 14; i++) { const h = hash(i * 3 + 1), u = ((t * 0.5 + h) % 1), px = -6 + h * 40 - u * 10, py = -50 + hash(i + 7) * 40 + u * 12; pf += `<circle cx="${n(px)}" cy="${n(py)}" r="${n(0.5 + h * 0.5)}" fill="#f4f8ff" opacity="${op((1 - u) * puff)}"/>`; }
    for (let i = 0; i < 3; i++) pf += cut(6 + i * 7, -34 + i * 5, 16 - i * 2, 7, 90 + i, "#cfe6ff", `opacity="${op(0.28 * puff)}" ${SCR}`, 10, 0.16);
    s += pf;
  }
  return P(x, y, k, s);
}

// ---- the foot STAMPS, the knife, chain, needle and straw are drawn ONCE, in the people lib (legend-perchta-hag.mjs, FABLE-CHECK items 6 and 14); this lib imports them.
// Stamp frame: x,y = the HEEL BACK of the foot in px, k px per cm, toes up (-y) at ang 0, ang = deg clockwise. Goose 46 x 49 cm (her RIGHT foot), shoe sole 27 x 9 (left).
// goosePrint(x, y, k, st) / shoePrint(x, y, k, st): a SNOW PRINT (no ink; st { ang, tone "night"|"dawn", light deg toward the light (SVG angle, default 225), shade })
export const goosePrint = (x = 0, y = 0, k = 6, st = {}) => PH.goosePrint({ x, y, k, ...st });
export const shoePrint = (x = 0, y = 0, k = 6, st = {}) => PH.shoePrint({ x, y, k, ...st });
export const knife = (x = 0, y = 0, k = 8, st = {}) => PH.propKnife({ x, y, k, ...st });
export const chain = (x = 0, y = 0, k = 6, st = {}) => PH.propChain({ x, y, k, ...st });
export const needle = (x = 0, y = 0, k = 8, st = {}) => PH.propNeedle({ x, y, k, ...st });
export const strawSheaf = (x = 0, y = 0, k = 6, st = {}) => PH.propStraw({ x, y, k, ...st });
const FOOT = "#1b1a3a";   // the cast shadow of both feet
// the two shank bars (7 cm wide) of the feet, from the heel backs (y1) up to y0 under the door; goose screen-left, shoe screen-right, 36 cm apart
const shankBars = (cx, y0, y1, k) => [-18, 18].map((o) => rect(cx + (o - 3.5) * k, y0, 7 * k, y1 - y0 + 1, FOOT)).join("");
// the foot SHADOWS cut into the pale moon band under a door. origin = band bottom (the floor line), centre; band w cm x gap cm high; the shank bar (7 wide) of each foot rises from
// its heel back under the door; the two feet (goose screen-LEFT, shoe screen-right, 36 cm apart) are the ONE stamp stretched along the low hall moon below the band.
// st { off px (both slide), gap cm (14), w cm (100), spill 0|1 (the pale fan on the floor with the feet in it), stretch (2.6), shadows 0|1, light name }
export function footShadows(x = 0, y = 0, k = 3.5, st = {}) {
  const L = LIGHT[st.light] || LIGHT.moonBed, g = st.gap ?? 14, w = st.w ?? 100, off = st.off || 0, id = uid("fs"), stretch = st.stretch ?? 2.6;
  let s = `<clipPath id="${id}"><rect x="${n(x - w / 2 * k)}" y="${n(y - g * k)}" width="${n(w * k)}" height="${n(g * k)}"/></clipPath>`;
  s += P(x, y, k, rect(-w / 2 - 4, -g - 6, w + 8, 6, OBJ.door, pk(k, 2.2)) + rect(-w / 2 - 4, -g - 2.4, w + 8, 2.4, OBJ.doorS) + rect(-w / 2, -g, w, g, L.band) + rect(-w / 2, -g, w, 3, "#d4e2ff", `opacity="0.7"`));   // the door's bottom rail on the band
  if (st.spill) s += `<path d="M${n(x - w / 2 * k)},${n(y)} L${n(x + w / 2 * k)},${n(y)} L${n(x + (w / 2 + 14) * k)},${n(y + 34 * stretch * k)} L${n(x - (w / 2 + 14) * k)},${n(y + 34 * stretch * k)} Z" fill="url(#ppfan)" ${SCR}/>`;
  if (st.shadows !== false) {
    s += shankBars(x + off, y - g * k, y, k);
    if (st.spill) s += PH.footShadowPair({ x: x + off, y, k, stretch, toes: "down", sep: 36 });
  }
  return s;
}
// the same feet on the floor boards below a shut door (S1, S1a): origin = the door line on the floor
const floorShadowStamps = (L, x, y, k, off, stretch = 2.6) => PH.footShadowPair({ x: x + off, y, k, stretch, toes: "down", sep: 36 });
// the band under the door in S1 with the shank bars only (the feet themselves lie on the floor fan)
const doorBand = (x, y, k, st) => footShadows(x, y, k, { ...st, spill: 0 });


// ================================================================ SET PARTS (set px)
export const CAM = {
  bedroom: { x: 580, y: 1090, z: 0.82 }, bedFloor: { x: 540, y: 960, z: 1 }, latch: { x: 600, y: 1130, z: 3.1 }, doorGap: { x: 540, y: 960, z: 1 },
  leniBed: { x: 230, y: 1340, z: 1.9 }, seppBed: { x: 960, y: 1230, z: 2.2 },
  kitchen: { x: 540, y: 960, z: 1 }, sillOut: { x: 540, y: 883, z: 1.3 }, sillDown: { x: 540, y: 960, z: 1 }, windowIn: { x: 540, y: 960, z: 1 }, houseOut: { x: 540, y: 960, z: 1 },
};
const planksV = (x0, x1, y0, y1, bw, col, colS, seed) => { let s = rect(x0, y0, x1 - x0, y1 - y0, col); for (let x = x0, i = 0; x < x1; x += bw, i++) { s += rect(x, y0, bw, y1 - y0, mix(col, colS, hash(seed + i) * 0.4)) + `<path d="M${n(x)},${n(y0)} L${n(x)},${n(y1)}" stroke="${colS}" stroke-width="${n3(3 / ZK)}"/>`; if (hash(seed + i * 9) > 0.55) s += `<ellipse cx="${n(x + bw * 0.5)}" cy="${n(lerp(y0, y1, hash(seed + i * 13)))}" rx="${n(bw * 0.11)}" ry="${n(bw * 0.2)}" fill="none" stroke="${colS}" stroke-width="${n3(2 / ZK)}" opacity="0.6"/>`; } return s; };
// floorboards seen from the front: courses get taller toward the viewer, seeded knots and nail dots
function floorBoards(L, y0, y1, seed, x0 = -300, x1 = 1400) {
  let s = rect(x0, y0, x1 - x0, y1 - y0, L.floor), y = y0, i = 0;
  while (y < y1) {
    const h = 34 + (y - y0) * 0.11; s += rect(x0, y, x1 - x0, h, mix(L.floor, L.floorS, hash(seed + i) * 0.5)) + `<path d="M${x0},${n(y)} L${x1},${n(y)}" stroke="${L.floorS}" stroke-width="${n3(3.4 / ZK)}"/>`;
    for (let j = 0; j < 3; j++) { const jx = x0 + hash(seed + i * 7 + j) * (x1 - x0); s += `<path d="M${n(jx)},${n(y)} L${n(jx + jit(seed + i + j, 6))},${n(y + h)}" stroke="${L.floorS}" stroke-width="${n3(2.4 / ZK)}"/>`; }
    if (hash(seed + i * 5) > 0.35) { const kx = x0 + hash(seed + i * 3) * (x1 - x0); s += `<ellipse cx="${n(kx)}" cy="${n(y + h * 0.55)}" rx="${n(14 + hash(seed + i) * 10)}" ry="${n(h * 0.2)}" fill="${L.floorS}" opacity="0.7"/><ellipse cx="${n(kx)}" cy="${n(y + h * 0.55)}" rx="${n(8 + hash(seed + i) * 5)}" ry="${n(h * 0.1)}" fill="none" stroke="${L.floorL}" stroke-width="${n3(1.6 / ZK)}"/>`; }
    s += `<path d="M${x0},${n(y + 5)} L${x1},${n(y + 5)}" stroke="${L.floorL}" stroke-width="${n3(2 / ZK)}" opacity="0.4"/>`;
    y += h; i++;
  }
  return s;
}
const heartPath = (cx, cy, r) => `M${n(cx)},${n(cy + r * 0.95)} C${n(cx - r * 1.5)},${n(cy + r * 0.1)} ${n(cx - r * 0.95)},${n(cy - r * 1.05)} ${n(cx)},${n(cy - r * 0.35)} C${n(cx + r * 0.95)},${n(cy - r * 1.05)} ${n(cx + r * 1.5)},${n(cy + r * 0.1)} ${n(cx)},${n(cy + r * 0.95)} Z`;
// the carved wooden horse (Sepp's, inside sill)
function horse(x, y, s) {
  return `<g transform="translate(${n(x)},${n(y)}) scale(${s})"><path d="M-12,0 L-12,-14 Q-13,-18 -9,-19 L-6,-30 Q-5,-37 -1,-38 L3,-38 Q8,-38 9,-34 L12,-30 Q13,-29 12,-27 L7,-26 L5,-22 Q4,-18 5,-14 L5,0 L2,0 L1,-12 L-3,-12 L-5,0 Z" fill="#c98f55" stroke="${INK}" stroke-width="${n3(2.2 / ZK / s)}" stroke-linejoin="round"/><path d="M-8,-18 L-5,-30 Q-6,-34 -3,-36" fill="none" stroke="#7a4a2a" stroke-width="${n3(3 / s)}" stroke-linecap="round"/><circle cx="4.4" cy="-34" r="1.2" fill="${INK}"/><path d="M-12,-14 L-10,-5 L-12,0" fill="none" stroke="#a06a3a" stroke-width="2"/><rect x="-14" y="0" width="22" height="3" fill="#a06a3a" stroke="${INK}" stroke-width="${n3(1.8 / ZK / s)}"/></g>`;
}
// iron thumb latch on the door. cx,cy = pivot; lift 0..1
function latchIron(cx, cy, lift, glowCol) {
  const a = 26 * lift;   // the free end pivots UP and clears the keeper (Sol r1 FIX 29)
  return `<path d="M${cx + 14},${cy - 18} L${cx + 26},${cy} L${cx + 14},${cy + 18} L${cx - 10},${cy + 8} L${cx - 10},${cy - 8} Z" fill="${OBJ.iron}" ${ik(2.4)}/>` +
    `<g transform="rotate(${n(a)} ${cx} ${cy})"><path d="M${cx - 62},${cy - 6} L${cx + 6},${cy - 7} L${cx + 6},${cy + 7} L${cx - 62},${cy + 4} Z" fill="${OBJ.iron}" ${ik(2.6)}/><path d="M${cx - 58},${cy - 3} L${cx + 2},${cy - 4}" stroke="${OBJ.ironHi}" stroke-width="${n3(2 / ZK)}" stroke-linecap="round"/><circle cx="${cx - 66}" cy="${cy}" r="9" fill="none" stroke="${INK}" stroke-width="${n3(8 / ZK)}"/><circle cx="${cx - 66}" cy="${cy}" r="9" fill="none" stroke="${OBJ.iron}" stroke-width="${n3(5 / ZK)}"/><path d="M${cx - 72},${cy - 3} q3,-5 8,-3" fill="none" stroke="${OBJ.ironHi}" stroke-width="${n3(1.6 / ZK)}"/></g>` +
    `<circle cx="${cx}" cy="${cy}" r="5" fill="${OBJ.ironHi}" ${ik(1.8)}/>` + [[cx + 14, cy - 12], [cx + 14, cy + 12], [cx - 4, cy]].map(([a1, b1]) => `<circle cx="${a1}" cy="${b1}" r="3" fill="${OBJ.ironHi}"/>`).join("") +
    `<path d="M${cx - 86},${cy + 14} L${cx - 40},${cy + 14} L${cx - 46},${cy + 26} L${cx - 80},${cy + 26} Z" fill="${OBJ.iron}" ${ik(2)}/>`;   // the keeper
}

// ================================================================ S1 BEDROOM (night)
// st { door 0..1 (0 shut, 0.45 = a hand wide), latch 0..1, window 0..1, puff 0..1, light "moonBed"|"moonBedWindowOpen", footShadow px|null,
//      straw t|null, heartGlow 0..1 (default 0.5), hall 0|1, dim 0..1 (cool multiply grade, default 0; latch/doorGap use 0.4), flame t, bed 1|0 (quilts on), lenisBed 1|0 }
// ---- S1 room plan (DESIGN-SETS.md "Room plan"): cm, x from the west wall, the camera is the fourth (south) wall. Back (north) wall plane 3.6 px/cm.
// Set px: x = X0 + cm * 3.6, floor line y 1500, h cm up = y 1500 - 3.6 h. Receding things are scaled about the vanishing point VP (the door's centre,
// camera eye line): rayP(x, y, s) = VP + (p - VP) * s, s = 1 at the back wall, s = DD / (DD - depth cm) for things standing in the room.
const R1 = { X0: -72, K: 3.6, FY: 1500, VPX: 580, VPY: 1068, DD: 715 };
const cmX = (c) => R1.X0 + c * R1.K, hY = (h) => R1.FY - h * R1.K;
const rayP = (x, y, s) => [R1.VPX + (x - R1.VPX) * s, R1.VPY + (y - R1.VPY) * s];
const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const gauss = (x, m, sg) => Math.exp(-0.5 * ((x - m) / sg) ** 2);
// Sepp's bed: against the east wall x 258-338, END-ON, head north under the window; footboard (south end) is 165 cm in front of the head
const SEPP = { a0: 258, w: 80, len: 165 };
const sepS = (b) => R1.DD / (R1.DD - b);
const sepP = (a, b, z) => rayP(cmX(SEPP.a0 + a), hY(z), sepS(b));
// the feather quilt surface over Sepp (a across 0..80, b along from the head, z up): rolled drape at both sides, belly dome, chest, legs, folds
const sepZ = (a, b) => {
  let z = 60 + 14 * gauss(a, 40, 11) * gauss(b, 74, 15) + 7 * gauss(a, 40, 15) * gauss(b, 50, 14) + 5 * gauss(a, 40, 14) * gauss(b, 118, 20);
  z += 1.3 * gauss(b - 0.5 * (a - 40), 100, 4) + 1.1 * gauss(b + 0.4 * (a - 40), 58, 4);
  const dr = a < 0 ? -a : a > 80 ? a - 80 : 0; return z - 3.6 * dr * (0.6 + 0.4 * sstep(0, 8, dr)) + (dr > 0 && dr < 3 ? 1.6 : 0);
};
// Leni's bed: SIDE-ON along the fourth wall, head west (screen-left), foreground plane 5.55 px/cm, floor at y LB.YB; v = depth into the bed (0 near)
const LB = { x0: -50, YB: 2175, k: 5.55, len: 170 };
const lbX = (c) => LB.x0 + c * LB.k, lbY = (z) => LB.YB - z * LB.k, lbP = (c, v, z) => [lbX(c), lbY(z) - v * 0.22 * LB.k];
const lenZ = (c, v) => {
  let z = 61 + 7 * gauss(c, 80, 17) * gauss(v, 42, 30) + 5 * gauss(c, 110, 14) * gauss(v, 42, 28) + 6 * gauss(c, 138, 16) * gauss(v, 42, 30);
  z += 1.2 * gauss(c - 0.12 * v, 96, 3.4) + 1.1 * gauss(c + 0.1 * v, 122, 3.4);
  return z - 24 * sstep(0, 12, -v) + (v < 0 && v > -3 ? 2.4 : 0);
};
// a quilt as a bent check mesh: f(u,v) -> [x,y]; cells alternate c1/c2, a shade per cell from shade(u,v) 0..1, the outline in ink
function quiltMesh(f, us, vs, c1, c2, seamCol, shadeCol, shade) {
  let s = "", sh = "";
  for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < vs.length - 1; j++) {
    const p = [f(us[i], vs[j]), f(us[i + 1], vs[j]), f(us[i + 1], vs[j + 1]), f(us[i], vs[j + 1])];
    s += poly(p, (i + j) % 2 ? c2 : c1, `stroke="${seamCol}" stroke-width="${n3(1.1 / ZK)}" stroke-opacity="0.5" stroke-linejoin="round"`);
    const a = shade((us[i] + us[i + 1]) / 2, (vs[j] + vs[j + 1]) / 2);
    if (a > 0.03) sh += poly(p, shadeCol, `opacity="${op(a)}"`);
  }
  const out = []; const I = us.length - 1, J = vs.length - 1;
  for (let j = 0; j <= J; j++) out.push(f(us[0], vs[j])); for (let i = 1; i <= I; i++) out.push(f(us[i], vs[J])); for (let j = J - 1; j >= 0; j--) out.push(f(us[I], vs[j])); for (let i = I - 1; i > 0; i--) out.push(f(us[i], vs[0]));
  return { svg: s + sh, outline: out, clipPoly: out.map(pt).join(" ") };
}
const range = (a, b, st) => { const r = []; for (let v = a; v < b - 1e-6; v += st) r.push(v); r.push(b); return r; };

const DOOR = { x: 432, y: 880, w: 295, h: 549, gap: 14 };   // door x 140-222 cm (82 wide), lintel h 172 (y 880), leaf 549 px tall (152 cm)
export function bedroom(cam = CAM.bedroom, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const S = { door: 0, latch: 0, window: 0, puff: 0, light: "moonBed", footShadow: null, straw: null, heartGlow: 0.5, hall: 0, zf: cam.zf ?? 1, ...st }, L = LIGHT[S.light] || LIGHT.moonBed;
  const yW = hY(185), yB = hY(173), XW0 = cmX(0), XW1 = cmX(340);
  let s = full(L.wall);
  // timber walls: log courses on the back wall (h 0-185) and the side walls (courses run to the vanishing point)
  for (let i = 0, y = yW - 6; y < R1.FY; y += 74, i++) {
    s += rect(-400, y, 1900, 74, mix(L.wallS, L.wall, 0.4 + hash(31 + i) * 0.6)) + `<path d="M-400,${y} L1500,${y + jit(i, 2)}" stroke="${L.wallS}" stroke-width="${n3(4 / ZK)}"/><path d="M-400,${y + 6} L1500,${y + 6}" stroke="${L.wallLit}" stroke-width="${n3(2.4 / ZK)}" opacity="0.55"/>`;
    for (let j = 0; j < 3; j++) s += `<path d="M${n(-300 + hash(i * 5 + j) * 1700)},${y + 24} q40,${n(jit(i + j, 5))} ${n(70 + hash(j + i) * 60)},0" stroke="${L.wallS}" stroke-width="${n3(2 / ZK)}" fill="none" opacity="0.7"/>`;
  }
  // pale wall: two rounded hand-cut blobs in screen blend, densest round the window (Sepp's window x 262 cm) and over Perchta's path; no straight edge, no seam
  s += cut(cmX(262), 1150, 330, 360, 5, L.wallLit, `opacity="0.62" ${SCR}`, 14, 0.12) + cut(cmX(215), 1260, 430, 270, 17, L.wallLit, `opacity="0.4" ${SCR}`, 14, 0.12);
  // ceiling UNDERSIDE: boards and two beams run toward the camera and converge on the door
  const SC = 7;
  s += poly([[XW0, yW], [XW1, yW], rayP(XW1, yW, SC), rayP(XW0, yW, SC)], L.ceil);
  for (let c = 0, i = 0; c < 340; c += 22, i++) { const a = cmX(c), b = cmX(Math.min(340, c + 22)); s += poly([[a, yW], [b, yW], rayP(b, yW, SC), rayP(a, yW, SC)], mix(L.ceil, hash(70 + i) > 0.5 ? "#6a7cb4" : "#1a1328", 0.06 + hash(90 + i) * 0.2)) + `<path d="M${n(a)},${n(yW)} L${n(rayP(a, yW, SC)[0])},${n(rayP(a, yW, SC)[1])}" stroke="${mix(L.ceil, "#1a1328", 0.45)}" stroke-width="${n3(3 / ZK)}"/>`; }
  for (const [c, i] of [[85, 0], [255, 1]]) {
    const xp = cmX(c), hw = 7 * R1.K / 1;      // beam faces 14 wide
    const u = [[xp - hw, yB], [xp + hw, yB]], inner = c < 170 ? xp + hw : xp - hw;
    s += poly([u[0], u[1], rayP(...u[1], SC), rayP(...u[0], SC)], L.beam, ik(3));     // the underside
    s += poly([[inner, yB], [inner, yW], rayP(inner, yW, SC), rayP(inner, yB, SC)], L.beamS, ik(2.4));   // the side face toward the door
    s += `<path d="M${n(xp)},${n(yB)} L${n(rayP(xp, yB, SC)[0])},${n(rayP(xp, yB, SC)[1])}" stroke="${L.beamL}" stroke-width="${n3(3.4 / ZK)}" opacity="0.7"/>`;
    s += rect(xp - hw, yW, hw * 2, yB - yW, L.beam, ik(2.6)) + `<path d="M${n(xp - hw + 6)},${n(yW + 6)} h${n(hw * 2 - 12)}" stroke="${L.beamL}" stroke-width="${n3(2.4 / ZK)}"/>`;   // the beam's end on the back wall
  }
   // moon glow thrown up on the boards
  s += `<path d="M${n(XW0)},${n(yW)} L${n(XW1)},${n(yW)}" stroke="${L.beamS}" stroke-width="${n3(12 / ZK)}"/>`;   // the plate line where the wall meets the ceiling
  // a bunch of dried herbs hangs from the near beam (a detail out of love)
  { const hp = rayP(cmX(85), yB, 1.6), hs = 1.6 * 0.6; s += `<g transform="translate(${n(hp[0])},${n(hp[1])}) scale(${Math.round(hs * 1.1 * 1e4) / 1e4})"><path d="M0,0 L0,38" stroke="${INK}" stroke-width="${n3(3 / ZK / hs)}"/>` + [[-12, 0], [0, 6], [12, 0], [-6, 12], [7, 12]].map(([a, b], i) => `<path d="M${a * 0.4},38 q${a},${34 + b} ${a * 1.2},${60 + b}" fill="none" stroke="${["#6a9a4a", "#8aaa5a", "#5a8a5a", "#9aa85a", "#6a9a4a"][i]}" stroke-width="${n3(6 / ZK / hs)}" stroke-linecap="round"/>`).join("") + `<circle cx="-6" cy="98" r="4" fill="#cfa0e0"/><circle cx="10" cy="92" r="4" fill="#cfa0e0"/></g>`; }
  // the prayer corner (x 30-80): crucifix on the wall, the red holy lamp on its shelf at h 150
  s += `<g transform="translate(${n(cmX(42))},${n(hY(158))}) scale(0.58)"><path d="M0,-70 L0,70 M-38,-30 L38,-30" stroke="${INK}" stroke-width="${n3(22 / ZK / 0.58)}" stroke-linecap="square"/><path d="M0,-70 L0,70 M-38,-30 L38,-30" stroke="#7a4a30" stroke-width="${n3(16 / ZK / 0.58)}" stroke-linecap="square"/><path d="M-3,-24 L-3,50" stroke="#a06a3a" stroke-width="${n3(4 / ZK / 0.58)}"/><circle cx="0" cy="-30" r="9" fill="#d6a870" ${ik(2.4)}/><path d="M-12,-30 q-4,50 6,92 M12,-30 q4,50 -6,92" fill="none" stroke="#c9a24a" stroke-width="${n3(3 / ZK / 0.58)}" stroke-dasharray="5 5"/></g>`;
  // the hall behind the door (visible when the door is open)
  const D = DOOR, a = clamp(S.door) * 1.15, open = S.door > 0.02;
  if (open) {
    s += rect(D.x, D.y, D.w, D.h + D.gap * 3.5, "#8f9bd0") + rect(D.x, D.y + D.h - 70, D.w, 140, L.band);
    s += rect(D.x + 80, D.y + 120, 130, 250, "#d4e2ff", `opacity="0.55"`) + `<path d="M${D.x + 145},${D.y + 120} v250 M${D.x + 80},${D.y + 245} h130" stroke="#8fa6d8" stroke-width="${n3(6 / ZK)}"/>`;
    s += `<rect x="${D.x}" y="${D.y}" width="${D.w}" height="${D.h + 50}" fill="url(#ppdark)"/><rect x="${D.x}" y="${D.y}" width="${D.w}" height="60" fill="#101c26" opacity="0.55"/>`;
  }
  // door frame (posts + lintel), then the slab
  const wood = L.wood, woodS = L.woodS;
  s += rect(D.x - 32, D.y - 34, D.w + 64, 34, wood, ik(2.6)) + rect(D.x - 32, D.y, 32, D.h + D.gap * 3.5, wood, ik(2.6)) + rect(D.x + D.w, D.y, 32, D.h + D.gap * 3.5, wood, ik(2.6));
  s += `<path d="M${D.x - 32},${D.y} L${D.x},${D.y + 6} M${D.x + D.w + 32},${D.y} L${D.x + D.w},${D.y + 6}" stroke="${woodS}" stroke-width="${n3(3 / ZK)}"/>`;
  const x2 = D.x + D.w * Math.cos(a), dh = 38 * Math.sin(a), top2 = D.y - dh, bot2 = D.y + D.h + dh;
  const slabSvg = () => {
    let g = `<polygon points="${D.x},${D.y} ${n(x2)},${n(top2)} ${n(x2)},${n(bot2)} ${D.x},${D.y + D.h}" fill="${OBJ.door}" ${ik(2.8)}/>`;
    const q = (u, v) => [lerp(D.x, x2, u), lerp(lerp(D.y, top2, u), lerp(D.y + D.h, bot2, u), v)];
    const panel = (u0, u1, v0, v1, fill) => poly([q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)], fill, ik(2.2));
    for (let i = 1; i < 5; i++) g += `<path d="M${pt(q(i / 5, 0))} L${pt(q(i / 5, 1))}" stroke="${OBJ.doorS}" stroke-width="${n3(3 / ZK)}"/>`;
    g += panel(0.12, 0.88, 0.07, 0.36, OBJ.doorS) + panel(0.16, 0.84, 0.1, 0.33, OBJ.door);
    g += panel(0.12, 0.88, 0.44, 0.93, OBJ.doorS) + panel(0.16, 0.84, 0.47, 0.9, OBJ.door);
    const hc = q(0.5, 0.215), hr = 24 * Math.cos(a) + 6;
    // the cut-out heart: the hall's moon light shows through, glows faint moon-blue
    g += `<g transform="translate(${n(hc[0])},${n(hc[1])}) scale(${Math.round((Math.cos(a) * 0.98 + 0.02) * 1e4) / 1e4},1)"><path d="${heartPath(0, 0, 30)}" fill="#8fa6d8" ${ik(2.6)}/><path d="${heartPath(2, 3, 20)}" fill="#cfe0ff" opacity="${op(0.35 + 0.65 * S.heartGlow)}"/></g>`;
    g += `<g ${SCR}><path d="${heartPath(hc[0], hc[1], 56)}" fill="#8fb4ff" opacity="${op(S.heartGlow * 0.38)}" transform="translate(0,0)"/></g>`;
    // wear: bare wood by the latch + the kick rail, placed by hand
    g += `<path d="M${pt(q(0.62, 0.5))} q10,-20 34,-10 q10,24 -6,40 q-24,0 -28,-30 Z" fill="#6a9a8a" opacity="0.5"/>`;
    g += `<path d="M${pt(q(0.14, 0.95))} L${pt(q(0.86, 0.95))}" stroke="#7aa090" stroke-width="${n3(5 / ZK)}" opacity="0.55" stroke-linecap="round"/>`;
    const lp = q(0.72, 0.41);
    g += latchIron(Math.round(lp[0]), Math.round(lp[1]), clamp(S.latch));
    for (const v of [0.14, 0.82]) { const hp = q(0, v); g += `<path d="M${n(hp[0])},${n(hp[1] - 9)} L${n(hp[0] + 56 * Math.cos(a))},${n(hp[1] - 5)} L${n(hp[0] + 56 * Math.cos(a))},${n(hp[1] + 5)} L${n(hp[0])},${n(hp[1] + 9)} Z" fill="${OBJ.iron}" ${ik(2)}/>`; }
    if (a > 0.05) g += `<polygon points="${n(x2)},${n(top2)} ${n(x2 + 10)},${n(top2 + 3)} ${n(x2 + 10)},${n(bot2 - 3)} ${n(x2)},${n(bot2)}" fill="${OBJ.doorS}" ${ik(2)}/>`;
    return g;
  };
  s += slabSvg();
  // the bottom gap with the pale moon band + foot shadows cut into it (shut door only), the slab's rail sits on it
  if (!open) s += doorBand(D.x + D.w / 2, D.y + D.h + D.gap * 3.5, 3.6, { w: D.w / 3.6, gap: D.gap, light: S.light, off: S.footShadow ?? 0, shadows: S.footShadow != null });
  // Sepp's window (x 232-292, sill h 93, its west 26 cm clear of his bed so Leni can stand at it) with the carved horse on the sill
  s += windowPanes(cmX(262), hY(93), 3.6, { open: S.window, puff: S.puff, sky: "night", t });
  // FIX 3 (Sol round 1): sillBowl = the offering bowl standing on the outer sill (drawn in front of the pane; the closed pane's glass tint is laid over it); the bowl is gone once Leni's hands lift it
  if (S.sillBowl) { s += bowl(cmX(262), hY(93) - 1, 3.6, { state: "full", snow: 1 }); if (S.window < 0.02) s += `<rect x="${n(cmX(262) - 22 * 3.6)}" y="${n(hY(93) - 62 * 3.6)}" width="${n(44 * 3.6)}" height="${n(58 * 3.6)}" fill="#9fb8f0" opacity="0.32"/>`; }
  s += horse(cmX(243), hY(93) - 2, 0.62);
  s += `<path d="M${n(cmX(279))},${n(hY(93) - 4)} q8,-8 16,0" fill="none" stroke="#c9a24a" stroke-width="${n3(3 / ZK)}"/>`;
  // the shelf + holy lamp (red glass #e06a2a) on its shelf at h 150, prayer corner
  s += holyLamp(cmX(64), hY(150), 2.9, { t: S.flame ?? t });
  // ---- floor, skirting, rug
  s += floorBoards(L, R1.FY, 2300, 11);
  s += rect(XW0, R1.FY - 22, XW1 - XW0, 22, L.woodS, ik(2.2));
  s += `<ellipse cx="640" cy="1700" rx="360" ry="64" fill="#5a4a9a" ${ik(2.6)}/>` + [0.82, 0.6, 0.38].map((u, i) => `<ellipse cx="640" cy="1700" rx="${n(360 * u)}" ry="${n(64 * u)}" fill="none" stroke="${["#e8d8b0", "#8fd0d8", "#e8d8b0"][i]}" stroke-width="${n3(6 / ZK)}" stroke-dasharray="${i % 2 ? "26 12" : "none"}"/>`).join("");
  // the door's bottom gap throws a pale fan on the floorboards
  if (!open) s += `<path d="M${D.x + 6},${D.y + D.h + D.gap * 3.5} L${D.x + D.w - 6},${D.y + D.h + D.gap * 3.5} L${D.x + D.w + 90},1640 L${D.x - 90},1640 Z" fill="url(#ppfan)" ${SCR}/>`;
  else s += `<path d="M${n(x2)},${D.y + D.h + 40} L${D.x + D.w},${D.y + D.h + 40} L${D.x + D.w + 120},1700 L${D.x - 40},1700 Z" fill="url(#ppfan)" ${SCR}/>`;
  if (!open && S.footShadow != null) { const fcl = uid("fc"), fy = D.y + D.h + D.gap * 3.5; s += `<clipPath id="${fcl}"><path d="M${D.x + 6},${fy} L${D.x + D.w - 6},${fy} L${D.x + D.w + 130},1900 L${D.x - 130},1900 Z"/></clipPath><g clip-path="url(#${fcl})">${floorShadowStamps(L, D.x + D.w / 2, fy, 3.6, S.footShadow, 1.7)}</g>`; }
  if (S.straw != null) s += strawBits(D.x + D.w / 2, 1520, 3.6, { t: S.straw, mode: "drift", n: 16, spread: 60, light: "moon" });
  // ---- Sepp's bed against the east wall, END-ON, head north under the window: headboard 85, footboard top h 62, pillow 50 x 40, thick feather quilt
  const sq = { svg: "" };
  { const P3 = sepP, wq = (c, v) => c;
    const hb = [P3(0, 4, 0), P3(80, 4, 0), P3(80, 4, 85), P3(0, 4, 85)];
    s += poly(hb, L.wood, ik(2.8)) + path(`M${pt(P3(0, 4, 85))} Q${pt(P3(40, 4, 95))} ${pt(P3(80, 4, 85))} Z`, L.woodS, ik(2.4)) + `<path d="M${pt(P3(8, 4, 66))} L${pt(P3(72, 4, 66))} M${pt(P3(8, 4, 76))} L${pt(P3(72, 4, 76))}" stroke="${L.woodS}" stroke-width="${n3(3 / ZK)}"/>`;
    s += poly([P3(0, 4, 18), P3(0, 160, 18), P3(0, 160, 50), P3(0, 4, 50)], L.woodS, ik(2.4));    // the west side rail, seen from the door side
    const U = range(-8, 88, 8), V = range(44, 164, 8);
    const qm = quiltMesh((u, v) => sepP(u, v, sepZ(u, v)), U, V, OBJ.sepp, OBJ.seppC, OBJ.seppS, OBJ.seppS, (u, v) => clamp(0.2 + (sepZ(u + 3, v) - sepZ(u - 3, v)) * 0.05 + (sepZ(u, v + 3) - sepZ(u, v - 3)) * -0.035) * (u < 0 || u > 80 ? 1.4 : 1));
    // the pillow (50 x 40, soft square, under Sepp's head)
    const pil = []; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU, ca = Math.cos(an), sa = Math.sin(an), a2 = 40 + 25 * Math.sign(ca) * Math.pow(Math.abs(ca), 0.55), b2 = 28 + 20 * Math.sign(sa) * Math.pow(Math.abs(sa), 0.55); pil.push(sepP(a2, b2, 62 + 11 * (1 - 0.5 * (Math.abs(a2 - 40) / 25 + Math.abs(b2 - 28) / 20) / 1))); }
    s += `<defs></defs>` + `<path d="${blobPath(pil.map(([x, y]) => ({ x, y })))}" fill="#f3e6dc" ${ik(2.6)}/>` + `<path d="${blobPath(pil.map(([x, y]) => ({ x: x + 0, y: y + 5 })).map((p, i) => ({ x: lerp(p.x, sepP(40, 28, 70)[0], 0.55), y: lerp(p.y, sepP(40, 28, 70)[1], 0.55) })))}" fill="#d8c8bc" opacity="0.55"/>`;
    s += qm.svg + `<path d="M${qm.outline.map(pt).join(" L")} Z" fill="none" ${ik(3)}/>`;
    // rolled quilt edge on both sides + the fold wedges (3-4)
    for (const ea of [-0.5, 80.5]) s += `<path d="M${range(48, 160, 8).map((v) => pt(sepP(ea, v, sepZ(ea, v) + 1.5))).join(" L")}" fill="none" stroke="${OBJ.seppC}" stroke-width="${n3(7 / ZK)}" stroke-linecap="round" opacity="0.55"/>`;
    for (const [a0, b0, a1, b1, a2, b2] of [[16, 84, 6, 108, 28, 100], [64, 80, 74, 104, 54, 98], [34, 58, 18, 44, 24, 74], [48, 124, 60, 146, 36, 138]]) s += poly([sepP(a0, b0, sepZ(a0, b0)), sepP(a1, b1, sepZ(a1, b1)), sepP(a2, b2, sepZ(a2, b2))], OBJ.seppS, `opacity="0.34"`);
    // the footboard top at h 62, 7 above the mattress so it never hides him, with the heart cut-out; posts
    const fb = [P3(0, 161, 12), P3(80, 161, 12), P3(80, 161, 62), P3(0, 161, 62)];
    s += poly(fb, L.wood, ik(2.8)) + `<path d="M${pt(P3(4, 161, 52))} L${pt(P3(76, 161, 52))}" stroke="${L.woodS}" stroke-width="${n3(3 / ZK)}"/>` + `<path d="${heartPath(...sepP(40, 161, 31), 14)}" fill="${L.woodS}" ${ik(2.2)}/>`;
    for (const pa of [0, 80]) s += poly([P3(pa - 3, 161, 0), P3(pa + 3, 161, 0), P3(pa + 3, 161, 66), P3(pa - 3, 161, 66)], L.woodS, ik(2.2));
    sq.moon = { sepZ, P3 };
  }
  // clogs by the foot of Sepp's bed
  s += [[880, 1626, 1], [945, 1632, -1]].map(([cx, cy, d]) => `<path d="M${cx - 26 * d},${cy} Q${cx - 26 * d},${cy - 20} ${cx - 6 * d},${cy - 22} L${cx + 14 * d},${cy - 14} Q${cx + 28 * d},${cy - 6} ${cx + 26 * d},${cy} Z" fill="#a0683a" ${ik(2.2)}/>`).join("");
  // ---- Leni's bed along the fourth wall, SIDE-ON, head end west: 170 x 85, mattress top 55, headboard 95, footboard 65, side board 30 with the heart, pillow 60 x 60
  { const FGx = lbX(0) + 40, FGy = LB.YB - 60, zf = S.zf;
    s += `<g transform="translate(${n(FGx)},${n(FGy)}) scale(${n3(zf)}) translate(${n(-FGx)},${n(-FGy)})">`;
    // FIX 1 (Sol round 1): qpush 0..1 = Leni shoves the quilt toward the footboard (the cloth slides and bunches there; the mattress shows where it left)
    const qp = clamp(S.qpush ?? 0), um = (u) => 162 - (162 - u) * (1 - 0.55 * qp);
    const lq = (u, v) => lbP(um(u), v, lenZ(u, v) + 7 * qp * gauss(um(u), 150, 14) * (v < 0 ? 0.4 : 1));
    // the far rail + legs hide under the quilt; headboard (95 high, arched) and its post, side-on
    s += rect(lbX(0), lbY(95), 8 * LB.k, 95 * LB.k, L.wood, ik(3)) + path(`M${n(lbX(0))},${n(lbY(95))} Q${n(lbX(4))},${n(lbY(106))} ${n(lbX(8))},${n(lbY(95))} Z`, L.woodS, ik(2.6)) + `<circle cx="${n(lbX(4))}" cy="${n(lbY(106))}" r="${n(5 * LB.k * 0.5)}" fill="${L.wood}" ${ik(2.4)}/>` + `<path d="M${n(lbX(0.5))},${n(lbY(70))} h${n(7 * LB.k)} M${n(lbX(0.5))},${n(lbY(82))} h${n(7 * LB.k)}" stroke="${L.woodS}" stroke-width="${n3(3 / ZK)}"/>`;
    // the side board (30 high, h 22-52) facing the room, heart cut-out; legs
    s += rect(lbX(8), lbY(52), 154 * LB.k, 30 * LB.k, L.wood, ik(3)) + rect(lbX(8), lbY(22), 154 * LB.k, 5 * LB.k, L.woodS, ik(2.4)) + rect(lbX(8), lbY(52), 154 * LB.k, 4 * LB.k, L.woodS) + `<path d="M${n(lbX(14))},${n(lbY(37))} H${n(lbX(70))} M${n(lbX(100))},${n(lbY(37))} H${n(lbX(156))}" stroke="${L.woodS}" stroke-width="${n3(3 / ZK)}"/>`;
    s += rect(lbX(8), lbY(22), 8 * LB.k, 22 * LB.k, L.woodS, ik(2.4)) + rect(lbX(154), lbY(22), 8 * LB.k, 22 * LB.k, L.woodS, ik(2.4));
    s += `<path d="${heartPath(lbX(85), lbY(29), 26)}" fill="#1c2a4a" ${ik(2.6)}/><path d="${heartPath(lbX(85), lbY(29), 26)}" fill="none" stroke="#8fa6d8" stroke-width="${n3(3 / ZK)}" opacity="0.5" transform="translate(0,3)"/>`;
    // the square pillow 60 x 60 against the headboard (soft, lying flat: top 69)
    if (qp > 0.01) { const mt = [lbP(8, -2, 52), lbP(162, -2, 52), lbP(162, 82, 55), lbP(8, 82, 55)]; s += poly([lbP(8, 0, 51), lbP(162, 0, 51), lbP(162, 0, 56), lbP(8, 0, 56)], "#b9b4dc", ik(2.4)) + poly([lbP(8, 0, 56), lbP(162, 0, 56), lbP(162, 82, 56), lbP(8, 82, 56)], "#ddd8f0", ik(2.4)) + `<path d="M${pt(lbP(70, 6, 56))} q30,-6 60,2 M${pt(lbP(30, 40, 56))} q40,6 90,-4" fill="none" stroke="#aaa4d0" stroke-width="${n3(3 / ZK)}" stroke-linecap="round"/>`; void mt; }
    const pil = lbP(0, 0, 0); void pil;
    const pp = []; for (let i = 0; i < 14; i++) { const an = i / 14 * TAU, ca = Math.cos(an), sa = Math.sin(an), c2 = 38 + 30 * Math.sign(ca) * Math.pow(Math.abs(ca), 0.5), v2 = 42 + 30 * Math.sign(sa) * Math.pow(Math.abs(sa), 0.5); pp.push(lbP(c2, v2, 56 + 12 * (1 - 0.55 * (Math.abs(c2 - 38) / 30 + Math.abs(v2 - 42) / 30) / 1))); }
    s += `<path d="${blobPath(pp.map(([x, y]) => ({ x, y })))}" fill="#e8e4f0" ${ik(3)}/>` + cut(lbX(36), lbY(66) - 40, 96, 22, 14, "#a8a4c8", `opacity="0.55"`, 10, 0.1) + `<path d="M${n(lbX(10))},${n(lbY(63))} q30,-10 70,-8 M${n(lbX(46))},${n(lbY(60))} q40,5 78,18" fill="none" stroke="#a8a4c8" stroke-width="${n3(3 / ZK)}" stroke-linecap="round"/>`;
    // the quilt: thick feather quilt with a rolled edge, checks bent over shoulders, hips and knees, 3-4 fold wedges
    const U = range(56, 162, 8.8), V = range(-10, 80, 10);
    const qm = quiltMesh(lq, U, V, OBJ.leni, OBJ.leniC, OBJ.leniS, OBJ.leniS, (u, v) => clamp(0.12 + (lenZ(u + 3, v) - lenZ(u - 3, v)) * -0.04 + (v < 0 ? 0.3 : 0) + (lenZ(u, v + 3) - lenZ(u, v - 3)) * -0.02));
    s += qm.svg + `<path d="M${qm.outline.map(pt).join(" L")} Z" fill="none" ${ik(3.2)}/>`;
    s += `<path d="M${range(58, 160, 6).map((u) => pt(lbP(um(u), -1, lenZ(u, -1) + 1))).join(" L")}" fill="none" stroke="${OBJ.leniC}" stroke-width="${n3(8 / ZK)}" stroke-linecap="round" opacity="0.5"/>`;
    for (const [c0, v0, c1, v1, c2, v2] of [[70, 20, 62, 44, 80, 40], [100, 24, 112, 48, 92, 46], [122, 18, 134, 42, 116, 40], [140, 30, 152, 52, 134, 56]]) s += poly([lq(c0, v0), lq(c1, v1), lq(c2, v2)], OBJ.leniS, `opacity="0.32"`);
    // footboard (65 high) with its knob, in front of the quilt's end
    s += rect(lbX(162), lbY(65), 8 * LB.k, 65 * LB.k, L.wood, ik(3)) + `<circle cx="${n(lbX(166))}" cy="${n(lbY(65) - 6)}" r="${n(3.4 * LB.k * 0.5)}" fill="${L.wood}" ${ik(2.4)}/>` + `<path d="M${n(lbX(162.5))},${n(lbY(40))} h${n(7 * LB.k)}" stroke="${L.woodS}" stroke-width="${n3(3 / ZK)}"/>`;
    // the nightcap hangs from the headboard post (a detail out of love)
    s += `<g transform="translate(${n(lbX(4))},${n(lbY(106) + 4)}) scale(0.55)"><path d="M0,0 L0,34" stroke="${INK}" stroke-width="${n3(3 / ZK / 0.55)}"/><path d="M-26,34 Q0,26 26,34 Q34,100 4,148 Q-26,96 -26,34 Z" fill="${OBJ.leniC}" ${ik(2.6)}/><path d="M-22,52 Q0,62 28,50 M-18,82 Q2,92 26,80" stroke="${OBJ.leni}" stroke-width="${n3(9 / ZK / 0.55)}" fill="none" opacity="0.9"/><circle cx="6" cy="152" r="9" fill="${OBJ.leniC}" ${ik(2.2)}/></g>`;
    s += `</g>`;
  }
  // ---- LIGHT: ONE warm source (the red lamp, pool a soft radial 250 px across, 4 stops, on the prayer-corner wall); it warms the crucifix, the pillow top, her hair
  const lampX = cmX(64), lampY = hY(150) - 40;
  s += `<circle cx="${n(lampX)}" cy="${n(lampY)}" r="125" fill="url(#ppred)" ${SCR} opacity="0.9"/>`;
  s += `<ellipse cx="${n(lbX(40))}" cy="${n(lbY(70))}" rx="120" ry="42" fill="url(#ppred)" ${SCR} opacity="0.3"/>`;   // the kiss on the top of Leni's pillow and her hair
  // moon patch: four panes of the window bending over Sepp's quilt (crisp, screen blend)
  { const clipId = uid("mq");
    const pane = (i, j) => { const a0 = 12 + i * 23 + j * 4, b0 = 56 + j * 24, w = 19, h = 21, pts = [], Q = (tt, uu) => [a0 + w * tt + 0.3 * h * (1 - uu), b0 + h * uu];
      for (let k2 = 0; k2 <= 4; k2++) pts.push(Q(k2 / 4, 0)); for (let k2 = 1; k2 <= 4; k2++) pts.push(Q(1, k2 / 4)); for (let k2 = 1; k2 <= 4; k2++) pts.push(Q(1 - k2 / 4, 1)); for (let k2 = 1; k2 < 4; k2++) pts.push(Q(0, 1 - k2 / 4));
      return pts.map(([a2, b2]) => sepP(a2, b2, sepZ(a2, b2) + 0.2)); };
    const panes = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => pane(i, j));
    s += panes.map((p) => poly(p, L.moon, `opacity="0.42" ${SCR}`)).join("") + panes.map((p) => `<polygon points="${p.map(pt).join(" ")}" fill="none" stroke="#e8f2ff" stroke-width="${n3(1.6 / ZK)}" opacity="0.6" stroke-linejoin="round"/>`).join("");
    void clipId;
  }
  // a pale square of moon on the wall under the window sill
  s += poly([[cmX(244), hY(84)], [cmX(280), hY(84)], [cmX(277), hY(76)], [cmX(247), hY(76)]], L.moon, `opacity="0.12" ${SCR}`);
  // window open: an extra cold blue wash from the window (the LIGHT state names how strong)
  const wa = (L.washA || 0) * clamp(S.window * 1.4), wx = cmX(262), wy = hY(120);
  if (wa > 0) s += `<circle cx="${n(wx)}" cy="${n(wy)}" r="600" fill="url(#ppcold)" ${SCR} opacity="${op(wa * 1.6)}"/>` + `<polygon points="${n(wx - 85)},${n(wy - 20)} ${n(wx + 85)},${n(wy - 20)} ${n(wx - 200)},1700 ${n(wx - 520)},1700" fill="${L.wash}" opacity="${op(wa * 0.55)}" ${SCR}/>` + lightBlobs(wx, wy + 120, [300, 200, 110], L.wash, [wa * 0.28, wa * 0.3, wa * 0.3], 91, 0.9);
  if (S.dim) s += full("#4a58a0", `opacity="${op(S.dim)}" ${MUL}`);   // a cooler, dimmer grade for the tight closes
  const slots = {
    leniPillow: { x: lbX(38), y: lbY(66), k: LB.k, rot: -78, note: "Leni propped on the square pillow (head end west, side-on), foreground plane 5.55 px/cm; frame 0 = cam.zf 2.5" },
    seppPillow: { ...(() => { const p = sepP(40, 24, 68); return { x: p[0], y: p[1] }; })(), k: 3.6 * sepS(24), rot: -90, note: "Sepp asleep end-on, head north on the pillow under the window; belly dome at b 74 cm (see seppBelly)" },
    seppBelly: { ...(() => { const p = sepP(40, 74, 74); return { x: p[0], y: p[1] }; })(), k: 3.6 * sepS(74), note: "the belly dome top (quilt h 74)" },
    seppRail: { x: sepP(0, 4, 18)[0], y: sepP(0, 4, 18)[1], k: 0, poly: [sepP(0, 4, 18), sepP(0, 160, 18), sepP(0, 160, 50), sepP(0, 4, 50)], note: "Sepp's west side rail (set px polygon): draw people standing beside the bed UNDER it (clip them out of this polygon)" },
    perchta: { x: 600, y: 1505, k: 3.6, bent: 1, note: "Perchta standing in the room, bent under the beams (underside h 173); feet on the floor" },
    perchtaHold: { x: lerp(900, 1060, 0.1), y: 1560, k: 3.6 * 1.15, note: "Perchta bent over Sepp's bed at the held moment" },
    doorHall: { x: 580, y: 1500, k: 3.6, note: "Perchta in the hall behind the door (visible only through the crack)" },
  };
  const back = frame(cam, s);
  return { svg: back, slots, screen: Object.fromEntries(Object.entries(slots).map(([k2, v]) => [k2, camPt(cam, v)])) };
}

function heartCutBed(cx, cy, r, L) { return `<path d="${heartPath(cx, cy, r)}" fill="${L.woodS}" ${ik(2.2)}/>`; }

// ================================================================ S1c DOOR GAP (shot 4): the camera 1.2 m high, 0.9 m from the door's edge, level; 86 cm x 153 cm (h 55 to h 208) at 12.5 px/cm
// Door leaf screen-left 45 % of the width (x 0-486) with latch and heart, the gap 24 cm = 300 px (x 486-786), the jamb on the right (x 786-948, 15 %);
// lintel underside y 450 (h 172), the beam and the ceiling above. Through the gap the hall is PALE: #b9cdf0 at the floor to #8f9bd0 at h 150, near-black only above h 190.
// st { latch 0..1 (1), heartGlow 0..1 (0.6), dim 0..1 (0), light "moonBed" }. slots: the people parts in this frame (px).
export function doorGap(cam = CAM.doorGap, t = 0, st = {}) {
  ZK = 1;
  const S = { latch: 1, heartGlow: 0.6, dim: 0, light: "moonBed", ...st }, L = LIGHT[S.light] || LIGHT.moonBed;
  const hy = (h) => (208 - h) * 12.5, GX0 = 486, GX1 = 786, JX1 = 948, id = uid("dg");
  let s = full(L.wall);
  // wall courses (20 cm), the wall to the right of the jamb
  for (let i = 0, y = 380; y < 1960; y += 250, i++) s += rect(-20, y, 1120, 250, mix(L.wallS, L.wall, 0.45 + hash(31 + i) * 0.5)) + `<path d="M-20,${y} L1100,${y + jit(i, 3)}" stroke="${L.wallS}" stroke-width="4"/><path d="M-20,${y + 9} L1100,${y + 9}" stroke="${L.wallLit}" stroke-width="3" opacity="0.5"/>`;
  // ceiling boards converge on the vanishing point (the gap's centre at eye height h 120 = y 1100); the beam runs toward us above the door
  const VP = [636, hy(120)], yC = hy(185), rp = (x, y, k) => [VP[0] + (x - VP[0]) * k, VP[1] + (y - VP[1]) * k];
  s += rect(-20, -40, 1120, yC + 40, L.ceil);
  for (let i = -3; i < 11; i++) { const a = i * 130, b = a + 130; s += poly([[a, yC], [b, yC], rp(b, yC, 1.6), rp(a, yC, 1.6)], mix(L.ceil, hash(70 + i) > 0.5 ? "#6a7cb4" : "#1a1328", 0.07 + hash(90 + i) * 0.2)) + `<path d="M${a},${yC} L${n(rp(a, yC, 1.6)[0])},${n(rp(a, yC, 1.6)[1])}" stroke="${mix(L.ceil, "#1a1328", 0.45)}" stroke-width="3"/>`; }
  s += `<path d="M-20,${yC} H1100" stroke="${L.beamS}" stroke-width="10"/>`;
  const bu = hy(173), bx0 = 470, bx1 = 646;
  s += poly([[bx0, bu], [bx1, bu], rp(bx1, bu, 1.9), rp(bx0, bu, 1.9)], L.beam, ik(3)) + poly([[bx1, bu], [bx1, yC], rp(bx1, yC, 1.9), rp(bx1, bu, 1.9)], L.beamS, ik(2.4)) + rect(bx0, yC, bx1 - bx0, bu - yC, L.beam, ik(3)) + `<path d="M${bx0 + 10},${yC + 12} H${bx1 - 10}" stroke="${L.beamL}" stroke-width="4"/>`;
  // the hall seen through the gap: PALE
  s += `<clipPath id="${id}"><rect x="${GX0}" y="450" width="${GX1 - GX0}" height="1500"/></clipPath><g clip-path="url(#${id})"><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f5b92"/><stop offset="${n3((hy(150) - 450) / 1500)}" stop-color="#8f9bd0"/><stop offset="1" stop-color="#b9cdf0"/></linearGradient>` + rect(GX0, 450, GX1 - GX0, 1500, `url(#${id}g)`);
  for (let i = 0; i < 6; i++) s += `<path d="M${GX0 + 20 + i * 52},450 V1950" stroke="#6a7cb4" stroke-width="3" opacity="0.35"/>`;
  s += poly([[590, hy(165) + 20], [726, hy(165) + 8], [738, hy(100)], [596, hy(100) + 10]], "#d4e2ff", `opacity="0.9"`) + `<path d="M661,${n(hy(165) + 14)} V${n(hy(100) + 4)} M592,${n(hy(132) + 14)} H733" stroke="#8fa6d8" stroke-width="6"/>` + `<polygon points="590,${n(hy(165) + 20)} 726,${n(hy(165) + 8)} 738,${n(hy(100))} 596,${n(hy(100) + 10)}" fill="none" stroke="#8fa6d8" stroke-width="5"/>` + cut(660, hy(132), 140, 170, 4, "#d4e2ff", `opacity="0.16" ${SCR}`, 10, 0.1);   // the hall window's one pane patch on the far wall
  s += `</g>`;
  // the leaf (screen-left): planks, panels, the cut-out heart, the iron latch, its thick edge toward the gap
  s += rect(-20, 450, GX0 + 20, 1500, OBJ.door, ik(3));
  for (let x = 150; x < GX0 - 20; x += 150) s += `<path d="M${x},450 V1950" stroke="${OBJ.doorS}" stroke-width="5"/>`;
  s += rect(70, 560, 340, 520, OBJ.doorS, ik(3)) + rect(96, 586, 288, 468, OBJ.door, ik(2.6)) + rect(70, 1180, 340, 740, OBJ.doorS, ik(3)) + rect(96, 1206, 288, 688, OBJ.door, ik(2.6));
  s += `<path d="M130,640 V1000 M350,640 V1000" stroke="${OBJ.doorS}" stroke-width="3" opacity="0.5"/>` + `<path d="M150,1580 q70,-30 170,-6 M120,1760 q90,-20 220,-8" fill="none" stroke="#7aa090" stroke-width="12" stroke-linecap="round" opacity="0.45"/>`;
  s += `<g transform="translate(240,820)"><path d="${heartPath(0, 0, 54)}" fill="#8fa6d8" ${ik(3)}/><path d="${heartPath(4, 6, 38)}" fill="#cfe0ff" opacity="${op(0.35 + 0.65 * S.heartGlow)}"/></g>` + `<g ${SCR}><path d="${heartPath(240, 820, 96)}" fill="#8fb4ff" opacity="${op(S.heartGlow * 0.34)}"/></g>`;
  ZK = 3.47; s += `<g transform="translate(372,1225) scale(3.47)">${latchIron(0, 0, clamp(S.latch))}</g>`; ZK = 1;
  s += rect(GX0 - 20, 450, 20, 1500, OBJ.doorS, ik(3)) + `<path d="M${GX0 - 6},470 V1950" stroke="${L.woodS}" stroke-width="3" opacity="0.6"/>`;   // the door's thick edge
  // the right jamb (15 %) with its stop, and the lintel across leaf, gap and jamb
  s += rect(GX1, 450, JX1 - GX1, 1500, L.wood, ik(3)) + rect(GX1, 450, 22, 1500, L.woodS, ik(2.4)) + `<path d="M${GX1 + 90},470 V1950" stroke="${L.woodS}" stroke-width="3" opacity="0.5"/>`;
  s += rect(-20, 366, JX1 + 20, 84, L.wood, ik(3)) + `<path d="M-20,382 H${JX1}" stroke="${L.woodL || "#9a6a6e"}" stroke-width="3" opacity="0.5"/>` + `<path d="M${GX1 + 22},450 L${GX1},460 M${GX0},450 L${GX0 + 4},458" stroke="${L.woodS}" stroke-width="3"/>`;
  s += cut(GX0 + 150, 1300, 220, 520, 8, "#cfe0ff", `opacity="0.12" ${SCR}`, 12, 0.1);   // the hall's light leaking onto the leaf's edge and jamb
  if (S.dim) s += full("#4a58a0", `opacity="${op(S.dim)}" ${MUL}`);
  const slots = { gap: { x: GX0, y: 450, w: GX1 - GX0, h: 1463, note: "the 24 cm opening; the hall behind is pale" }, hoodPeak: { x: 636, y: 537, note: "her hood peak (backlit, 35 % toward #2a2466, rim 1.5)" }, handL: { x: GX0 + 40, y: 975, w: 150, note: "her left hand on the door's edge, 150 px wide" }, knifeFist: { x: 640, y: 1200, note: "the knife fist (people: knife hand h 112); tip at y 1625, the glint running down the blade", tip: { x: 640, y: 1625 } }, k: 12.5 };
  return { svg: s, slots };
}

export const latch = (cam = CAM.latch, t = 0, st = {}) => bedroom(cam, t, { door: 0, latch: 0.6, heartGlow: 0.9, dim: 0.4, ...st });

// ================================================================ S1a FLOOR AT THE DOOR (shot 2): camera 0.9 m high, 1.1 m from the door, pitched down 40 deg
// The door is wider than the frame: its bottom rail runs across y 380-470, the pale moon band 40 px under it (y 470-510), the lit wedge fills the floor below,
// the goose shadow 520 px wide (k 10.66 px/cm). st { footShadow px (shadows slide; default 0), straw t (drift seconds, default t), light, shadows 0|1 }
export function bedFloor(cam = CAM.bedFloor, t = 0, st = {}) {
  ZK = 1;
  const S = { footShadow: 0, straw: t, light: "moonBed", shadows: 1, ...st }, L = LIGHT[S.light] || LIGHT.moonBed;
  const K = 10.66, RY0 = 380, RY1 = 470, BY = 510, VP = { x: 540, y: -900 };
  let s = full(L.floor);
  // the door above the rail: planks, one lower panel
  s += rect(-20, -40, 1120, RY0 + 40, OBJ.door);
  for (let x = -20; x < 1100; x += 150) s += `<path d="M${x},-40 V${RY0}" stroke="${OBJ.doorS}" stroke-width="5"/>`;
  s += rect(110, 60, 860, 250, OBJ.doorS, ik(3)) + rect(142, 92, 796, 186, OBJ.door, ik(2.6)) + `<path d="M230,180 q120,-24 300,-4 M640,226 q120,-16 240,-6" fill="none" stroke="#7aa090" stroke-width="12" stroke-linecap="round" opacity="0.45"/>`;
  // the bottom rail of the door (heavy, with its own rim light) and the pale band under it
  s += rect(-20, RY0, 1120, RY1 - RY0, OBJ.door, ik(3.2)) + rect(-20, RY1 - 26, 1120, 26, OBJ.doorS) + `<path d="M-20,${RY0 + 14} H1100" stroke="#7aa090" stroke-width="5" opacity="0.6"/>` + `<path d="M${n(120)},${RY0 + 4} v${RY1 - RY0 - 8} M${n(430)},${RY0 + 4} v${RY1 - RY0 - 8} M${n(760)},${RY0 + 4} v${RY1 - RY0 - 8}" stroke="${OBJ.doorS}" stroke-width="4"/>`;
  s += rect(-20, RY1, 1120, BY - RY1, L.band) + rect(-20, RY1, 1120, 6, "#d4e2ff", `opacity="0.75"`);
  // floorboards in perspective, from the band toward the camera (12 cm boards)
  const FL = []; for (let i = -9; i <= 9; i++) FL.push([540 + i * 128, BY, 540 + i * 256, 1960]);
  for (let i = 0; i < FL.length - 1; i++) { const a2 = FL[i], b2 = FL[i + 1]; s += poly([[a2[0], a2[1]], [b2[0], b2[1]], [b2[2], b2[3]], [a2[2], a2[3]]], mix(L.floor, L.floorS, hash(40 + i) * 0.55), `stroke="${L.floorS}" stroke-width="4"`); }
  const seamY = []; for (let j = 0, y = BY; y < 1960; j++) { y += 150 * Math.pow(1.18, j) * (0.9 + hash(j) * 0.2); seamY.push(y); const u = (y - BY) / (1960 - BY), xl = lerp(540 - 9 * 128, 540 - 9 * 256, u), xr = lerp(540 + 9 * 128, 540 + 9 * 256, u); s += `<path d="M${n(xl)},${n(y)} L${n(xr)},${n(y)}" stroke="${L.floorS}" stroke-width="4" opacity="0.5"/>`; }
  // the lit wedge on the floor (crisp edges), the boards still show through
  const fan = [[70, BY], [1010, BY], [1190, 1960], [-110, 1960]], fid = uid("ff"), gid = uid("fg");
  s += `<clipPath id="${fid}"><polygon points="${fan.map(pt).join(" ")}"/></clipPath><linearGradient id="${gid}" x1="0" y1="${BY}" x2="0" y2="1340" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#b9cdf0"/><stop offset="1" stop-color="#8f9bd0"/></linearGradient>`;
  s += `<g clip-path="url(#${fid})"><rect x="-120" y="${BY}" width="1320" height="1500" fill="url(#${gid})" opacity="0.82"/>` + FL.slice(1, -1).map((a2) => `<path d="M${a2[0]},${a2[1]} L${a2[2]},${a2[3]}" stroke="${L.floorS}" stroke-width="4" opacity="0.28"/>`).join("") + seamY.map((y) => `<path d="M-120,${n(y)} H1200" stroke="${L.floorS}" stroke-width="4" opacity="0.28"/>`).join("");
  // knots, a mouse hole, the knot hole that lets the moon through, a lost button
  s += `<path d="M900,1160 q0,-62 56,-62 q56,0 56,62 Z" fill="#14122a" ${ik(2.6)}/><path d="M914,1156 q6,-24 28,-28" stroke="#8fa6d8" stroke-width="4" fill="none" opacity="0.7"/>`;
  s += `<ellipse cx="140" cy="1360" rx="46" ry="14" fill="#1a1a44" opacity="0.85"/><ellipse cx="140" cy="1360" rx="46" ry="14" fill="none" stroke="#8fa6d8" stroke-width="4" opacity="0.85"/>`;
  s += `<circle cx="930" cy="1580" r="22" fill="#e8d8b0" ${ik(2.4)}/><circle cx="923" cy="1575" r="3.4" fill="${INK}"/><circle cx="937" cy="1575" r="3.4" fill="${INK}"/>`;
  // the two cast shadows: ONE stamp each (goose screen-left 520 px wide, shoe right), the low hall moon stretches them down the boards; shank bars cut into the band
  if (S.shadows) s += floorShadowStamps(L, 540, BY, K, S.footShadow || 0, 1.45);
  s += `</g>`;
  if (S.shadows) { s += shankBars(540 + (S.footShadow || 0), RY1, BY, K); }
  s += strawBits(540, BY + 110, K, { t: S.straw, mode: "drift", n: 10, spread: 62, len: 6, light: "moon" });
  if (S.dim ?? 0.4) s += full("#4a58a0", `opacity="${op(S.dim ?? 0.4)}" ${MUL}`);   // keeps the mean luminance in the 25-40 % band
  const slots = { footBand: { x: 540, y: BY, k: K, note: "the band y 470-510; goose heel back at x 540-18 cm, shoe at +18 cm (36 apart); both slide by st.footShadow px" } };
  return { svg: s, slots };
}

function dusk(x, y, w, h, L, S, t) {
  const id = uid("wo");
  let s = `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">`;
  s += `<linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.skyTop}"/><stop offset="0.62" stop-color="${L.skyBot}"/><stop offset="1" stop-color="${L.skyBot}"/></linearGradient>` + rect(x, y, w, h, `url(#${id}g)`);
  if (!L.sunA) s += [[0.2, 0.12], [0.6, 0.08], [0.8, 0.2], [0.35, 0.22]].map(([a, b]) => `<circle cx="${n(x + w * a)}" cy="${n(y + h * b)}" r="2.4" fill="#f8d8f0" opacity="0.8"/>`).join("");
  const yy = y + h * 0.5;
  s += path(`M${x},${n(yy + 36)} C${n(x + w * 0.2)},${n(yy - 16)} ${n(x + w * 0.4)},${n(yy + 8)} ${n(x + w * 0.6)},${n(yy - 20)} S${n(x + w * 0.9)},${n(yy)} ${x + w},${n(yy - 10)} L${x + w},${y + h} L${x},${y + h} Z`, mix(L.snow, L.skyBot, 0.35));
  s += path(`M${x},${n(yy + 70)} C${n(x + w * 0.3)},${n(yy + 30)} ${n(x + w * 0.5)},${n(yy + 60)} ${n(x + w * 0.8)},${n(yy + 28)} L${x + w},${n(yy + 40)} L${x + w},${y + h} L${x},${y + h} Z`, L.snow);
  // tree line (firs)
  let tr = `M${x},${n(yy + 70)} `; for (let i = 0; i <= 22; i++) { const px = x + i / 22 * w, hh = 24 + hash(i * 3 + 1) * 34; tr += `L${n(px)},${n(yy + 62 - hh)} L${n(px + w / 44)},${n(yy + 64)} `; } tr += `L${x + w},${n(yy + 72)} Z`;
  s += path(tr, L.tree);
  s += path(`M${x},${n(yy + 140)} C${n(x + w * 0.4)},${n(yy + 84)} ${n(x + w * 0.7)},${n(yy + 100)} ${x + w},${n(yy + 70)} L${x + w},${y + h} L${x},${y + h} Z`, L.snow) + path(`M${x},${n(y + h - 40)} C${n(x + w * 0.4)},${n(y + h - 70)} ${n(x + w * 0.7)},${n(y + h - 50)} ${x + w},${n(y + h - 80)} L${x + w},${y + h} L${x},${y + h} Z`, L.snowS, `opacity="0.5"`);
  const pr = clamp(S.prints ?? 0);
  if (pr > 0) for (let i = 0; i < 7; i++) { const u = i / 6; if (i / 6 > pr + 0.001) break; const k2 = lerp(0.3, 1.25, u * u), px = lerp(x + w * 0.26, x + w * 0.5, u) + (i % 2 ? 1 : -1) * 7 * k2 * 3, py = lerp(yy + 74, y + h - 30, Math.pow(u, 1.1)); s += goosePrint(px, py, k2, { ang: 8 - i * 3, shade: "#8a7ab8", rim: "#f0d0ff" }); }
  return s + `</g>`;
}
export function kitchen(cam = CAM.kitchen, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const morning = (LIGHT[st.light]?.sunA ?? 0) > 0 || st.light === "sunMorning";
  const S = { light: morning ? "sunMorning" : "stoveEve", sillBowl: morning ? null : "full", prints: morning ? 0 : 1, tableBowl: morning ? "full" : null, steam: 1, pot: morning ? 0 : 1, ...st }, L = LIGHT[S.light] || LIGHT.stoveEve;
  const FLR = 1470;
  let s = full(L.wall);
  // plaster wall: hand-cut mottling, then the pine wainscot
  for (let i = 0; i < 16; i++) s += cut(60 + hash(i * 3) * 960, 300 + hash(i * 5 + 1) * 900, 110 + hash(i) * 120, 70 + hash(i + 3) * 90, 20 + i, hash(i + 9) > 0.5 ? L.wallLit : L.wallS, `opacity="0.2"`, 10, 0.2);
  s += planksV(-200, 1500, 1130, FLR, 70, "#6a3a2c", "#4e281e", 17) + rect(-200, 1120, 1700, 20, "#4a2a20", ik(2.4)) + `<path d="M-200,1120 L1500,1120" stroke="${L.wallLit}" stroke-width="${n3(2 / ZK)}" opacity="0.6"/>`;
  // ceiling beam + joists
  s += rect(-200, -200, 1700, 440, L.ceil) + rect(-200, 190, 1700, 70, L.beam, ik(3)) + rect(-200, 250, 1700, 14, L.beamS) + Array.from({ length: 9 }, (_, i) => `<path d="M${-100 + i * 160},-200 L${-100 + i * 160},190" stroke="${L.beamS}" stroke-width="${n3(5 / ZK)}"/>`).join("");
  // the window: dusk or snow glare outside, wood frame, four panes, outside sill
  const WX = 640, WY = 560, WW = 260, WH = 400;
  s += rect(WX - 34, WY - 34, WW + 68, WH + 68, L.beam, ik(3)) + dusk(WX, WY, WW, WH, L, S, t);
  s += `<rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="none" stroke="${L.beamL}" stroke-width="${n3(14 / ZK)}"/><path d="M${WX + WW / 2},${WY} v${WH} M${WX},${WY + WH * 0.48} h${WW}" stroke="${L.beamL}" stroke-width="${n3(12 / ZK)}"/><path d="M${WX + WW / 2 + 12},${WY + WH * 0.48 + 22} l0,34" stroke="${INK}" stroke-width="${n3(4 / ZK)}"/>`;
  s += `<rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="none" stroke="${INK}" stroke-width="${n3(2.4 / ZK)}"/><path d="M${WX + 20},${WY + 40} l40,-14 M${WX + 150},${WY + 330} l50,-24" stroke="#fff" stroke-width="${n3(3 / ZK)}" opacity="0.4" stroke-linecap="round"/>`;
  s += path(`M${WX - 46},${WY + WH + 34} L${WX + WW + 46},${WY + WH + 34} L${WX + WW + 20},${WY + WH + 4} L${WX - 20},${WY + WH + 4} Z`, L.beamL, ik(2.4)) + rect(WX - 46, WY + WH + 34, WW + 92, 16, L.beam, ik(2.4));
  // the bowl on the OUTSIDE sill (shot 8) sits on a snow cap
  if (S.sillBowl) { s += path(`M${WX + 10},${WY + WH + 2} Q${WX + 60},${WY + WH - 22} ${WX + 120},${WY + WH - 10} Q${WX + 190},${WY + WH - 28} ${WX + WW - 10},${WY + WH + 2} Z`, "#f4f8ff", `stroke="${INK}" stroke-width="${n3(2 / ZK)}" stroke-opacity="0.5"`); s += bowl(WX + WW * 0.5, WY + WH - 6, 4.1, { state: S.sillBowl }); }
  // half curtain + geranium pot on the inner sill
  s += path(`M${WX - 20},${WY + 20} L${WX + 56},${WY + 20} Q${WX + 40},${WY + 200} ${WX + 62},${WY + 330} L${WX - 20},${WY + 330} Z`, "#f3e6dc", `${ik(2.2)} opacity="0.95"`) + [0, 1, 2, 3].map((i) => `<path d="M${WX - 12 + i * 18},${WY + 24} q${3 - i * 2},140 ${i * 4},300" fill="none" stroke="#d6c2b0" stroke-width="${n3(3 / ZK)}"/>`).join("");
  s += `<path d="M${WX + WW - 40},${WY + WH + 4} l8,-40 l56,0 l8,40 Z" fill="#b8643a" ${ik(2.2)}/><path d="M${WX + WW - 8},${WY + WH - 36} q-14,-30 -30,-24 M${WX + WW - 8},${WY + WH - 36} q20,-34 36,-24" stroke="#4a8a3a" stroke-width="${n3(4 / ZK)}" fill="none"/><circle cx="${WX + WW - 38}" cy="${WY + WH - 62}" r="9" fill="#d84a4a" ${ik(1.6)}/><circle cx="${WX + WW + 30}" cy="${WY + WH - 62}" r="9" fill="#d84a4a" ${ik(1.6)}/>`;
  // dried wreath + spoon rack (loved details)
  s += `<g transform="translate(540,720)"><circle r="46" fill="none" stroke="${INK}" stroke-width="${n3(22 / ZK)}"/><circle r="46" fill="none" stroke="#a08a4a" stroke-width="${n3(15 / ZK)}"/>${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU; return `<circle cx="${n(Math.cos(a) * 46)}" cy="${n(Math.sin(a) * 46)}" r="${n(5 + hash(i) * 3)}" fill="${["#c85a4a", "#e8c25a", "#8aaa5a", "#d89aa8"][i % 4]}" ${ik(1.4)}/>`; }).join("")}<path d="M-10,-52 l10,-14 l10,14 l-10,-3 Z" fill="#c84a3a" ${ik(1.8)}/></g>`;
  s += rect(480, 900, 130, 14, L.woodS, ik(2.2)) + Array.from({ length: 4 }, (_, i) => `<g transform="translate(${498 + i * 30},908)"><path d="M0,0 L0,70" stroke="${INK}" stroke-width="${n3(9 / ZK)}"/><path d="M0,0 L0,70" stroke="${OBJ.pine}" stroke-width="${n3(5 / ZK)}"/><ellipse cx="0" cy="84" rx="9" ry="14" fill="${OBJ.pine}" ${ik(2)}/></g>`).join("") + rect(480, 986, 130, 12, L.woodS, ik(2.2));
  // the stove: green tiles, upper tier, bench, fire door; sausage pole above
  const SX = 130, SW = 290;
  s += rect(SX + 40, 420, SW - 80, 460, L.wallS, ik(2.6)) + rect(SX + 30, 410, SW - 60, 24, L.stoveS, ik(2.4));   // the chimney breast
  s += rect(SX, 880, SW, FLR - 880, L.stove, ik(3)) + rect(SX - 14, 868, SW + 28, 26, L.stoveS, ik(2.6)) + rect(SX - 14, 1448, SW + 28, 24, L.stoveS, ik(2.6)) + rect(SX + 26, 700, SW - 52, 168, L.stove, ik(3)) + rect(SX + 14, 690, SW - 28, 20, L.stoveS, ik(2.4));
  for (let r = 0; r < 14; r++) for (let c = 0; c < 6; c++) { const tx = SX + c * (SW / 6), ty = 894 + r * 40; if (ty > 1440) continue; s += rect(tx, ty, SW / 6, 40, mix(L.stove, L.stoveHi, hash(r * 7 + c) * 0.28), `stroke="${L.stoveS}" stroke-width="${n3(3 / ZK)}"`) + `<path d="M${tx + 6},${ty + 8} l${n(SW / 6 - 18)},0" stroke="${L.stoveHi}" stroke-width="${n3(2.2 / ZK)}" opacity="0.7" stroke-linecap="round"/>`; }
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) s += rect(SX + 26 + c * ((SW - 52) / 4), 712 + r * 40, (SW - 52) / 4, 40, mix(L.stove, L.stoveHi, hash(r * 5 + c + 99) * 0.28), `stroke="${L.stoveS}" stroke-width="${n3(3 / ZK)}"`);
  const fl = S.flame ?? t, ff = 0.85 + 0.15 * Math.sin(fl * 9) + 0.07 * Math.sin(fl * 17 + 1);
  s += `<g transform="translate(-70,0)">` + rect(SX + 90, 1320, 110, 96, OBJ.iron, ik(3)) + `<rect x="${SX + 102}" y="1332" width="86" height="72" fill="${S.light === "sunMorning" ? "#2a1a1a" : L.warm}" stroke="${INK}" stroke-width="${n3(2 / ZK)}"/>${S.light === "sunMorning" ? `<path d="M${SX + 120},1404 Q${SX + 140},1392 ${SX + 170},1404 Z" fill="#6a2a1a"/>` : `<path d="M${SX + 120},1404 Q${SX + 126},${n(1404 - 36 * ff)} ${SX + 145},${n(1404 - 50 * ff)} Q${SX + 160},${n(1404 - 30 * ff)} ${SX + 170},1404 Z" fill="#ffd890"/><path d="M${SX + 132},1404 Q${SX + 142},${n(1404 - 24 * ff)} ${SX + 152},1404 Z" fill="#fff0c0"/>`}<path d="M${SX + 102},1368 L${SX + 188},1368" stroke="${INK}" stroke-width="${n3(3 / ZK)}"/><circle cx="${SX + 194}" cy="1368" r="6" fill="${OBJ.ironHi}" ${ik(1.8)}/></g>`;
  s += `<path d="M${SX + 52},1034 q8,-16 22,-8 q10,-16 24,-4 q14,-4 18,14 q-18,22 -40,14 q-20,4 -24,-16 Z" fill="${L.stoveHi}" opacity="0.55"/>` + flowerTile(SX + 150, 1090, L) + flowerTile(SX + 240, 960, L);
  // stove bench (left) with a cat-scratched leg
  s += rect(-80, 1286, 230, 22, OBJ.pine, ik(2.8)) + rect(-80, 1308, 230, 14, OBJ.pineS, ik(2)) + rect(-60, 1322, 30, 148, OBJ.pineS, ik(2.6)) + rect(96, 1322, 30, 148, OBJ.pineS, ik(2.6)) + `<path d="M104,1344 l-3,40 M112,1340 l-2,46 M120,1346 l-3,36" stroke="${L.woodS}" stroke-width="${n3(3 / ZK)}" stroke-linecap="round"/><path d="M100,1348 l22,34" stroke="#d6a870" stroke-width="${n3(2 / ZK)}" opacity="0.8"/>`;
  s += `<g transform="translate(0,-76)">`;   // the pole sits at h 223 (y 556): the sausage ends hang to h 176-180 (y 735-748) so Sepp's fingertips (181 from the stool) just reach them
  s += `<path d="M20,612 L20,648 M520,612 L520,648" stroke="${INK}" stroke-width="${n3(6 / ZK)}"/><path d="M20,632 L520,632" stroke="${INK}" stroke-width="${n3(22 / ZK)}" stroke-linecap="round"/><path d="M20,632 L520,632" stroke="${OBJ.pine}" stroke-width="${n3(16 / ZK)}" stroke-linecap="round"/><path d="M20,626 L520,626" stroke="${OBJ.pineL}" stroke-width="${n3(3 / ZK)}"/>`;
  s += `<path d="M20,200 L20,626 M520,200 L520,626" stroke="${INK}" stroke-width="${n3(7 / ZK)}"/><path d="M20,200 L20,626 M520,200 L520,626" stroke="#c9a070" stroke-width="${n3(3 / ZK)}"/>`;
  s += sausageRing(360, 636, 4.3, { t, sway: 0.8 });
  // five separate smoked sausages hang from the pole on white string loops (curved, with a lit stripe and a tied end)
  for (const [hx, ln, cv, sd] of [[58, 130, 14, 1], [116, 142, -12, 2], [206, 128, 12, 3], [286, 138, -14, 4], [462, 132, 12, 5]]) {
    const sw = (sd % 2) * 3, d = `M${hx},664 C${hx + cv * 1.4},${664 + ln * 0.35} ${hx - cv},${664 + ln * 0.72} ${hx + cv * 0.6 + sw},${664 + ln}`;
    s += `<path d="M${hx - 9},648 q9,-26 18,0 q-9,10 -18,0 Z" fill="none" stroke="${OBJ.string}" stroke-width="${n3(4 / ZK)}"/><path d="M${hx},652 L${hx},668" stroke="${OBJ.string}" stroke-width="${n3(3 / ZK)}"/>` +
      `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n3(34 / ZK) }" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${OBJ.wurst}" stroke-width="${n3(28 / ZK)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${OBJ.wurstS}" stroke-width="${n3(8 / ZK)}" stroke-linecap="round" transform="translate(8,4)" opacity="0.8"/><path d="${d}" fill="none" stroke="#c0583e" stroke-width="${n3(5 / ZK)}" stroke-linecap="round" transform="translate(-7,0)"/>` +
      `<path d="M${hx + cv * 0.6 + sw},${664 + ln + 6} q4,14 -2,22" fill="none" stroke="${OBJ.string}" stroke-width="${n3(3 / ZK)}" stroke-linecap="round"/><path d="M${hx - 12},${664 + 6} h24" stroke="${OBJ.string}" stroke-width="${n3(4 / ZK)}"/>`;
  }
  s += `</g>`;
  // corner bench + the crucifix corner (Herrgottswinkel) on the right
  s += rect(940, 1286, 220, 22, OBJ.pine, ik(2.8)) + rect(940, 1308, 220, 162, OBJ.pineS, ik(2.8)) + `<path d="M960,1326 L1140,1326" stroke="${L.woodS}" stroke-width="${n3(3 / ZK)}"/>` + `<path d="${heartPath(1050, 1392, 20)}" fill="${L.woodS}" ${ik(2.2)}/>`;
  s += `<g transform="translate(1008,790)"><path d="M0,-60 L0,60 M-34,-24 L34,-24" stroke="${INK}" stroke-width="${n3(22 / ZK)}" stroke-linecap="square"/><path d="M0,-60 L0,60 M-34,-24 L34,-24" stroke="#7a4a30" stroke-width="${n3(15 / ZK)}" stroke-linecap="square"/><circle cx="0" cy="-26" r="9" fill="#d6a870" ${ik(1.8)}/></g>` + rect(930, 880, 150, 14, L.woodS, ik(2.4)) + `<path d="M960,880 q-4,-30 8,-44 M1000,880 q0,-30 -6,-50 M1040,880 q6,-26 20,-38" fill="none" stroke="#6a8a4a" stroke-width="${n3(5 / ZK)}" stroke-linecap="round"/><circle cx="968" cy="836" r="8" fill="#e8c25a"/><circle cx="1060" cy="842" r="8" fill="#d84a4a"/><circle cx="994" cy="830" r="7" fill="#f3e6dc"/>`;
  // the bench on the table's far side, against the wainscot (#6a3a2c): 120 cm long = 492 px at the wall plane 4.1 px/cm, seat h 45 = y 1286; the children sit here
  s += rect(440, 1286, 492, 22, OBJ.pine, ik(2.8)) + rect(440, 1308, 492, 48, OBJ.pineS, ik(2.6)) + rect(462, 1356, 26, 114, OBJ.pineS, ik(2.4)) + rect(884, 1356, 26, 114, OBJ.pineS, ik(2.4)) + `<path d="M458,1330 H914" stroke="${L.woodS}" stroke-width="${n3(3 / ZK)}"/>`;
  // floor + a runner rug
  s += floorBoards(L, FLR, 2300, 23);
  s += `<ellipse cx="660" cy="1730" rx="360" ry="62" fill="#4a7a6a" ${ik(2.6)}/>` + [0.8, 0.55].map((u, i) => `<ellipse cx="660" cy="1730" rx="${n(360 * u)}" ry="${n(62 * u)}" fill="none" stroke="${["#e8d8b0", "#d6a45a"][i]}" stroke-width="${n3(6 / ZK)}"/>`).join("");
  // the stool in front of the stove (Sepp sits here, shot 11)
  s += stool(262, 1660, 5.09, {});
  // the table: top, apron, turned legs, the things on it
  const TY = 1390;
  s += path(`M360,${TY} L990,${TY} L1020,${TY + 36} L330,${TY + 36} Z`, OBJ.pineL, ik(2.8)) + rect(330, TY + 36, 690, 26, OBJ.pine, ik(2.8)) + rect(350, TY + 62, 650, 30, OBJ.pineS, ik(2.4)) + [372, 978].map((lx) => rect(lx - 14, TY + 92, 28, 290, OBJ.pineS, ik(2.6))).join("") + `<path d="M380,${TY + 18} L970,${TY + 18}" stroke="${OBJ.pine}" stroke-width="${n3(3 / ZK)}"/>`;
  s += `<path d="M358,${TY + 140} L386,${TY + 140} M964,${TY + 140} L992,${TY + 140}" stroke="${INK}" stroke-width="${n3(3 / ZK)}"/>`;
  if (S.pot) s += pot(480, TY + 22, 5.09, { t, steam: S.steam }) + ladle(590, TY + 22, 5.09, { rot: -38 });
  s += fishPlate(720, TY + 24, 5.09, {});
  s += `<g transform="translate(810,${TY + 24}) rotate(8)"><path d="M0,0 L84,0" stroke="${INK}" stroke-width="${n3(9 / ZK)}" stroke-linecap="round"/><path d="M0,0 L84,0" stroke="${OBJ.pine}" stroke-width="${n3(4.6 / ZK)}" stroke-linecap="round"/><ellipse cx="94" cy="0" rx="24" ry="13" fill="${OBJ.pine}" ${ik(2)}/></g><g transform="translate(800,${TY + 36}) rotate(-6)"><path d="M0,0 L76,0" stroke="${INK}" stroke-width="${n3(9 / ZK)}" stroke-linecap="round"/><path d="M0,0 L76,0" stroke="${OBJ.pineS}" stroke-width="${n3(4.6 / ZK)}" stroke-linecap="round"/><ellipse cx="86" cy="0" rx="22" ry="12" fill="${OBJ.pineS}" ${ik(2)}/></g>`;
  if (S.tableBowl) s += bowl(480, TY + 26, 5.09, { state: S.tableBowl });
  // oil lamp on the table
  if (S.light !== "sunMorning") s += `<g transform="translate(940,${TY + 18}) scale(1.6)"><path d="M-14,0 L14,0 L10,-8 L-10,-8 Z" fill="#c9a24a" ${ik(2.2)}/><path d="M-9,-8 L-12,-34 Q0,-44 12,-34 L9,-8 Z" fill="#ffe8b0" opacity="0.92" ${ik(2.2)}/><path d="M0,-9 Q-6,-22 0,-34 Q6,-22 0,-9 Z" fill="#ffb860"/><path d="M-6,-44 L6,-44 L9,-34 L-9,-34 Z" fill="#c9a24a" ${ik(1.8)}/></g>`;
  // ---- LIGHT
  if (S.light === "sunMorning") {
    const pn = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => { const x0 = 560 + i * 136 + j * 26, y0 = 1500 + j * 130, w = 124, h = 116; return [[x0 + 90, y0], [x0 + w + 90, y0], [x0 + w, y0 + h], [x0, y0 + h]]; });
    s += pn.map((p) => poly(p, L.sun, `opacity="0.62" ${SCR}`)).join("");
    s += poly([[WX, WY], [WX + WW, WY], [WX + WW + 20, WY + WH], [WX - 20, WY + WH]], L.sun, `opacity="0.2" ${SCR}`);
    s += poly([[470, 1290], [720, 1290], [760, 1330], [430, 1330]], L.sun, `opacity="0.4" ${SCR}`);
    for (let i = 0; i < 26; i++) { const u = (t * 0.06 + hash(i * 3 + 1)) % 1; s += `<circle cx="${n(640 + u * 330 - hash(i + 5) * 40 + Math.sin(t * 0.7 + i) * 8)}" cy="${n(980 + u * 560 + Math.sin(t * 0.9 + i * 2) * 10)}" r="${n(1.8 + hash(i) * 2.4)}" fill="#fff6d0" opacity="${op(0.7 * Math.sin(u * 3.14))}"/>`; }
    s += `<circle cx="770" cy="760" r="520" fill="url(#ppwarm)" ${SCR} opacity="0.55"/>`;
    s += `<circle cx="${SX + 75}" cy="1380" r="150" fill="url(#ppwarm)" ${SCR} opacity="0.3"/>`;
  } else {
    s += `<circle cx="${SX + 75}" cy="1390" r="470" fill="url(#ppwarm)" ${SCR} opacity="${n(0.95 * ff)}"/>`;
    s += `<circle cx="940" cy="1370" r="260" fill="url(#ppwarm)" ${SCR} opacity="0.8"/>`;
    s += cut(750, 760, 220, 300, 61, "#b0408a", `opacity="0.12" ${SCR}`, 12, 0.15);   // dusk magenta spilling in the window
  }
  const slots = {
    mama: { x: 330, y: 1772, k: 5.09, note: "Mama standing at the table's screen-left end (table plane 5.09 px/cm, table top h 75 = y 1390, floor y 1772)" },
    sepp: { x: 262, y: 1660, k: 5.09, seat: { x: 262, y: 1456 }, reach: { x: 360, y: 740 }, note: "Sepp on the stool (seat h 40 = y 1456, k 5.09): his fingertips reach 181 from the stool = y 739, ON the sausage ends (h 176-180 at the wall plane 4.1 px/cm); fire door on the stove's LEFT, nothing red behind him" },
    leniBench: { x: 600, y: 1470, k: 4.1, seat: { x: 600, y: 1286 }, note: "Leni on the far-side bench (120 cm, seat h 45 = y 1286, wall plane 4.1 px/cm), wainscot #6a3a2c behind" },
    seppBench: { x: 800, y: 1470, k: 4.1, seat: { x: 800, y: 1286 }, note: "Sepp on the far-side bench, nothing red or orange behind him" },
    seppTable: { x: 640, y: 1470, k: 4.1, seat: { x: 640, y: 1286 }, note: "S4: Sepp on the far-side bench behind the table" },
  };
  return { svg: frame(cam, s), slots, screen: Object.fromEntries(Object.entries(slots).map(([k2, v]) => [k2, camPt(cam, v)])) };
}
function flowerTile(x, y, L) { return `<g transform="translate(${x},${y})">${Array.from({ length: 5 }, (_, i) => { const a = i / 5 * TAU; return `<ellipse cx="${n(Math.cos(a) * 9)}" cy="${n(Math.sin(a) * 9)}" rx="7" ry="4.4" fill="#f3e6dc" transform="rotate(${n(a * 57.3)} ${n(Math.cos(a) * 9)} ${n(Math.sin(a) * 9)})"/>`; }).join("")}<circle r="4.4" fill="#e8c25a"/></g>`; }

// ================================================================ S3 SILL OUTSIDE (shots 8 close, 9)
// st { light "dawnSill"|"duskSill" (shot 8), bowl "full"|"half"|"clean" (default "full"), night 3|7|11 (snow piles higher; default 3), print 0|1 (default 1 when clean),
//      printAng deg (default by night), bowlSnow 0|1 }
function sillFront(cam, t, st) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const S = { light: "dawnSill", bowl: "full", night: 3, bowlSnow: 0, ...st }; S.print = 0;
  const L = LIGHT[S.light] || LIGHT.dawnSill, lvl = S.night >= 11 ? 2 : S.night >= 7 ? 1 : 0, ang = st.printAng ?? [-22, 14, 38][lvl];
  const ground = [1400, 1290, 1190][lvl], cap = [34, 52, 74][lvl];
  let s = `<linearGradient id="sg0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.sky0 || L.skyTop}"/><stop offset="0.55" stop-color="${L.skyTop}"/><stop offset="1" stop-color="${L.skyBot}"/></linearGradient>` + rect(-100, -100, 1300, 460, "url(#sg0)");
  s += cut(820, 250, 190, 90, 5, "#ffd0a0", `opacity="0.5" ${SCR}`, 12, 0.12) + cut(220, 150, 150, 40, 6, "#ffb890", `opacity="0.4" ${SCR}`, 12, 0.12);
  // the house wall: log courses lit pink on the sunrise side
  for (let i = 0, y = 330; y < 1700; y += 92, i++) s += rect(-100, y, 1300, 92, mix(L.wall, L.wallLit, hash(i + 3) * 0.55)) + `<path d="M-100,${y} L1200,${y}" stroke="${L.wallS}" stroke-width="${n3(5 / ZK)}"/><path d="M-100,${y + 8} L1200,${y + 8}" stroke="${L.wallLit}" stroke-width="${n3(2.4 / ZK)}" opacity="0.6"/>` + (hash(i * 9) > 0.4 ? `<path d="M${n(hash(i) * 900)},${y + 40} q60,${n(jit(i, 8))} 120,0" stroke="${L.wallS}" stroke-width="${n3(2.4 / ZK)}" fill="none"/>` : "");
  // eave with a snow cap and icicles
  s += rect(-100, 290, 1300, 66, "#4a3040", ik(3)) + path("M-100,290 Q80,200 300,230 Q520,170 760,226 Q940,190 1200,250 L1200,296 L-100,296 Z", "#f4eaf0", ik(3)) + `<path d="M-100,300 L1200,300" stroke="${L.snowS}" stroke-width="${n3(5 / ZK)}" opacity="0.6"/>`;
  for (let i = 0; i < 17; i++) { const x = 20 + i * 66 + jit(i, 14), l = 40 + hash(i * 3 + 1) * 110; s += `<path d="M${n(x - 12)},356 L${n(x + 12)},356 L${n(x + jit(i + 4, 3))},${n(356 + l)} Z" fill="#d8f0f8" stroke="${INK}" stroke-width="${n3(2 / ZK)}" stroke-linejoin="round"/><path d="M${n(x - 4)},362 L${n(x)},${n(356 + l * 0.7)}" stroke="#fff" stroke-width="${n3(2 / ZK)}" stroke-linecap="round"/>`; }
  // the window from outside: deep reveal, frosted panes with the dim kitchen behind
  const WX = 190, WY = 520, WW = 700, WH = 520;
  s += rect(WX - 56, WY - 56, WW + 112, WH + 74, "#6e4a4a", ik(3.2)) + rect(WX - 20, WY - 20, WW + 40, WH + 20, "#4a2e3a", ik(2.6));
  const gid = uid("sg");
  s += `<clipPath id="${gid}"><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}"/></clipPath><g clip-path="url(#${gid})"><linearGradient id="${gid}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3a4a"/><stop offset="1" stop-color="#8a5a5a"/></linearGradient>` + rect(WX, WY, WW, WH, `url(#${gid}g)`) + cut(WX + 160, WY + 380, 120, 90, 3, "#f0a868", `opacity="0.35" ${SCR}`, 10, 0.15) + `<path d="M${WX + 420},${WY + 130} l60,-36 l60,36 v70 h-120 Z" fill="#c8a8b8" opacity="0.5"/>`;
  s += `<rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="#d8ecf4" opacity="0.4"/>`;
  s += frostFernBig(WX + 30, WY + WH - 10, -70, 200, 31) + frostFernBig(WX + WW - 30, WY + WH - 10, -110, 190, 32) + frostFernBig(WX + 30, WY + 12, 62, 150, 33) + frostFernBig(WX + WW - 30, WY + 12, 118, 150, 34) + frostFernBig(WX + WW / 2 - 20, WY + WH - 6, -90, 130, 35);
  s += `<path d="${heartPath(WX + 560, WY + 150, 24)}" fill="#8a5a5a" opacity="0.5"/><path d="${heartPath(WX + 560, WY + 150, 24)}" fill="none" stroke="#f4faff" stroke-width="${n3(3 / ZK)}" opacity="0.85"/></g>`;   // a thawed heart where someone breathed on the glass
  s += `<rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="none" stroke="#a08a8a" stroke-width="${n3(20 / ZK)}"/><path d="M${WX + WW / 2},${WY} v${WH} M${WX},${WY + WH / 2} h${WW}" stroke="#a08a8a" stroke-width="${n3(18 / ZK)}"/><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="none" stroke="${INK}" stroke-width="${n3(2.6 / ZK)}"/><path d="M${WX + WW / 2},${WY} v${WH} M${WX},${WY + WH / 2} h${WW}" stroke="${INK}" stroke-width="${n3(2 / ZK)}" opacity="0.6"/>`;
  s += rect(WX - 70, WY + WH + 18, WW + 140, 58, "#7a4a4a", ik(3)) + rect(WX - 70, WY + WH + 18, WW + 140, 12, "#b8788a");
  // the snow bank below: soft drifts, lit top edges, a few sparkles (no wave strokes)
  const gnd = `M-100,${ground} C150,${ground - 60} 380,${ground + 20} 620,${ground - 40} S980,${ground + 10} 1200,${ground - 50} L1200,2000 L-100,2000 Z`;
  s += path(gnd, L.snow, ik(3));
  s += `<path d="M-100,${ground} C150,${ground - 60} 380,${ground + 20} 620,${ground - 40} S980,${ground + 10} 1200,${ground - 50}" fill="none" stroke="${L.snowRim}" stroke-width="${n3(16 / ZK)}" stroke-linecap="round" opacity="0.9"/>`;
  s += path(`M-100,${ground + 150} C120,${ground + 90} 360,${ground + 190} 640,${ground + 120} S1000,${ground + 100} 1200,${ground + 150} L1200,2000 L-100,2000 Z`, L.snowS, `opacity="0.55"`);
  s += path(`M-100,${ground + 420} C200,${ground + 330} 520,${ground + 470} 820,${ground + 380} S1120,${ground + 400} 1200,${ground + 380} L1200,2000 L-100,2000 Z`, L.snowS, `opacity="0.45"`);
  for (let i = 0; i < 5; i++) s += cut(120 + i * 240 + jit(i, 40), ground + 90 + hash(i + 3) * 220, 120, 26, 90 + i, "#ffffff", `opacity="0.55"`, 10, 0.2);
  for (let i = 0; i < 22; i++) { const x = hash(i * 3) * 1040 + 20, y = ground + 30 + hash(i * 5 + 1) * (1880 - ground), r = 4 + hash(i) * 5; s += `<path d="M${n(x - r)},${n(y)} h${n(r * 2)} M${n(x)},${n(y - r)} v${n(r * 2)}" stroke="#fff" stroke-width="${n3(2.4 / ZK)}" stroke-linecap="round" opacity="0.9"/>`; }
  const SY = WY + WH + 18;   // sill top
  s += path(`M${WX - 90},${SY + 6} C${WX - 70},${SY - cap} ${WX + 200},${SY - cap - 14} ${WX + 400},${SY - cap + 4} S${WX + 700},${SY - cap - 10} ${WX + WW + 90},${SY + 6} Z`, "#f4faff", ik(3)) + path(`M${WX - 90},${SY + 6} L${WX + WW + 90},${SY + 6} L${WX + WW + 70},${SY - 6} L${WX - 70},${SY - 6} Z`, L.snowRim, "opacity=\"0.5\"");
  s += `<path d="M${WX - 60},${SY - 4} Q${WX + 200},${SY - cap * 0.7} ${WX + 440},${SY - 2}" fill="none" stroke="${L.snowS}" stroke-width="${n3(5 / ZK)}" opacity="0.4"/>`;
  const bx = 470, by = SY - cap * 0.55;   // the bowl 24 cm = 281 px (k 11.7), 365 px in the 1.3x frame
  s += `<ellipse cx="${bx + 6}" cy="${by + 4}" rx="110" ry="18" fill="url(#ppsoft)"/>` + bowl(bx, by + 6, 11.7, { state: S.bowl, snow: S.bowlSnow, tilt: S.bowl === "half" ? 0.5 : 0.2 });
  s += `<g stroke="${L.snowS}" stroke-width="${n3(2.4 / ZK)}" fill="none" stroke-linecap="round" opacity="0.8">${Array.from({ length: 5 }, (_, i) => `<path d="M${WX + 40 + i * 24},${SY - cap * 0.5 - 6 - (i % 2) * 6} l-4,10 l6,-4 l4,12 M${WX + 36 + i * 24},${SY - cap * 0.5 + 2} l8,-2`).join('"/>')}"/></g>`;
  // dawn light: pink-orange rim on the snow and wall, flat hand-cut blobs
  s += lightBlobs(940, 520, [520, 330, 190], L.blob || "#ffa070", [0.1, 0.12, 0.14], 77, 0.8) + cut(300, ground + 100, 360, 60, 12, "#ffffff", `opacity="0.12" ${SCR}`, 12, 0.14);
  const slots = { bowlSill: { x: bx, y: by + 6, k: 11.7, note: "the bowl on the sill (S3, full states), same bowl as everywhere; frame pushed in 1.3x" } };
  return { svg: frame(cam, s), slots };
}
// ================================================================ S3 SILL OUTSIDE, the licked states (shot 9 + nights 7, 11): the camera at the window, 1.75 m above the ground (0.8 m above the sill), pitched down 55 deg
// Frame: the window glass and rail y 0-300, the sill's snow cap y 300-656 with the bowl centred (540, 470) (rim ellipse 400 x 311, 5 lick streaks #d89a5a 12 px wide, no porridge),
// the wall shadow strip y 656-800, ground snow y 800-1920 with the goose print 390 px wide centred (400, 1380) and the shoe print 74 x 220 centred (760, 1400), toes toward the house.
// st { night 3|7|11 (sill cap 4 / 9 / 15 cm thick; the pair turned 0 / -25 / +30 deg), light "dawnSill" }
function sillDown(cam, t, st) {
  ZK = 1;
  const S = { light: "dawnSill", night: 3, ...st }, L = LIGHT[S.light] || LIGHT.dawnSill, lvl = S.night >= 11 ? 2 : S.night >= 7 ? 1 : 0;
  const capCm = [4, 9, 15][lvl], lip = capCm * 5, pang = [0, -25, 30][lvl];
  const LIT = "#ffd9cc", SHD = "#4aa0a8";
  let s = full(L.wall);
  // the house wall behind the window: log courses lit pink
  for (let i = 0, y = -30; y < 330; y += 92, i++) s += rect(-20, y, 1120, 92, mix(L.wall, L.wallLit, 0.3 + hash(i + 3) * 0.5)) + `<path d="M-20,${y} L1100,${y}" stroke="${L.wallS}" stroke-width="5"/><path d="M-20,${y + 8} L1100,${y + 8}" stroke="${L.wallLit}" stroke-width="2.4" opacity="0.6"/>`;
  // the window seen from outside: frosted glass with the dim kitchen behind, ferns in the corners, a thawed heart
  const WX = 70, WW = 940, WY = -40, WH = 280, gid = uid("sd");
  s += rect(WX - 40, WY, WW + 80, WH + 80, "#6e4a4a", ik(3.2));
  s += `<clipPath id="${gid}"><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}"/></clipPath><g clip-path="url(#${gid})"><linearGradient id="${gid}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3a4a"/><stop offset="1" stop-color="#8a5a5a"/></linearGradient>` + rect(WX, WY, WW, WH, `url(#${gid}g)`) + cut(WX + 220, WY + 200, 160, 110, 3, "#f0a868", `opacity="0.35" ${SCR}`, 10, 0.15) + rect(WX, WY, WW, WH, "#d8ecf4", `opacity="0.4"`) + frostFernBig(WX + 20, WY + WH - 6, -70, 200, 31) + frostFernBig(WX + WW - 20, WY + WH - 6, -110, 190, 32) + frostFernBig(WX + WW / 2, WY + WH - 4, -90, 150, 35);
  s += `<path d="${heartPath(WX + 650, WY + 150, 26)}" fill="#8a5a5a" opacity="0.5"/><path d="${heartPath(WX + 650, WY + 150, 26)}" fill="none" stroke="#f4faff" stroke-width="3" opacity="0.85"/></g>`;
  s += `<path d="M${WX + WW / 2},${WY} v${WH}" stroke="#a08a8a" stroke-width="18"/><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="none" stroke="${INK}" stroke-width="3"/>`;
  s += rect(WX - 60, 236, WW + 120, 64, "#7a4a4a", ik(3)) + rect(WX - 60, 236, WW + 120, 12, "#b8788a");   // the window's bottom rail / reveal
  // the sill's snow cap (top face y 300-656) seen from above, lit; its front lip; the wall shadow strip under it (y 656-800)
  const capD = `M-30,300 C120,286 260,310 420,296 S760,304 920,292 S1060,300 1110,298 L1110,656 C900,668 740,646 540,660 S160,648 -30,658 Z`;
  s += rect(-30, 656, 1140, 144, mix(L.wallS, SHD, 0.4)) + `<path d="M-30,700 H1110 M-30,760 H1110" stroke="${L.wallS}" stroke-width="4" opacity="0.7"/>`;
  s += `<linearGradient id="${gid}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0ea"/><stop offset="0.6" stop-color="${LIT}"/><stop offset="1" stop-color="#e8b8b8"/></linearGradient>`;
  s += path(`M-30,656 C160,648 340,660 540,660 S900,668 1110,656 L1110,${656 + lip} C900,${668 + lip} 740,${646 + lip} 540,${660 + lip} S160,${648 + lip} -30,${658 + lip} Z`, mix(LIT, "#9fb4d8", 0.55), ik(2.6));
  s += path(capD, `url(#${gid}c)`, ik(3)) + `<path d="M-30,306 C120,292 260,316 420,302 S760,310 920,298" fill="none" stroke="#ffffff" stroke-width="10" opacity="0.7" stroke-linecap="round"/>`;
  s += cut(210, 560, 190, 36, 61, "#ffffff", `opacity="0.4"`, 10, 0.2) + cut(880, 420, 170, 40, 62, "#e8b8b8", `opacity="0.35"`, 10, 0.2);
  // the bowl, tipped to us: its whole inside, rim ellipse 400 x 311, 5 lick streaks, no porridge
  s += `<ellipse cx="548" cy="500" rx="230" ry="130" fill="url(#ppsoft)" opacity="0.7"/>`;
  s += bowl(540, 605, 16.7, { state: "clean", tilt: 1, streakPx: 12 });
  // icicles under the sill lip, and their long shadows on the ground (teal)
  const IC = []; for (let i = 0; i < 9; i++) IC.push({ x: 60 + i * 120 + jit(i, 24), l: 46 + hash(i * 3 + 1) * 84 });
  for (const { x, l } of IC) s += `<path d="M${n(x - 12)},${656 + lip - 6} L${n(x + 12)},${656 + lip - 6} L${n(x + jit(x, 3))},${n(656 + lip + l)} Z" fill="#d8f0f8" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M${n(x - 4)},${656 + lip} L${n(x)},${n(656 + lip + l * 0.7)}" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`;
  // ground snow, lit; teal shadows (the house + the long icicle shadows); prints pressed in
  s += rect(-30, 800, 1140, 1140, LIT) + `<linearGradient id="${gid}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SHD}" stop-opacity="0.85"/><stop offset="1" stop-color="${SHD}" stop-opacity="0"/></linearGradient><rect x="-30" y="800" width="1140" height="190" fill="url(#${gid}s)"/>`;
  for (const { x, l } of IC) s += poly([[x - 10, 800], [x + 10, 800], [x + 130 + l * 1.8, 960 + l * 1.7], [x + 100 + l * 1.8, 960 + l * 1.7]], SHD, `opacity="0.5"`);
  for (let i = 0; i < 6; i++) s += cut(120 + i * 190 + jit(i, 30), 1080 + hash(i + 3) * 760, 130, 28, 90 + i, hash(i) > 0.5 ? "#ffffff" : "#e8b8b8", `opacity="0.45"`, 10, 0.2);
  s += path(`M-30,1560 C200,1500 420,1620 700,1560 S980,1560 1110,1580 L1110,1940 L-30,1940 Z`, SHD, `opacity="0.18"`);
  for (let i = 0; i < 20; i++) { const x = hash(i * 3) * 1040 + 20, y = 860 + hash(i * 5 + 1) * 1000, r = 4 + hash(i) * 5; s += `<path d="M${n(x - r)},${n(y)} h${n(r * 2)} M${n(x)},${n(y - r)} v${n(r * 2)}" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="0.9"/>`; }
  const KP = 8.0, ks = 8.1, rot = (cx, cy, hx, ang) => { const a = ang * Math.PI / 180; return [cx - hx * Math.sin(a), cy + hx * Math.cos(a)]; };   // heel back of a stamp whose centre is (cx, cy)
  const gh = rot(400, 1380, 23 * KP, pang), sh = rot(760, 1400, 13.5 * ks, pang);
  s += goosePrint(gh[0], gh[1], KP, { ang: pang, tone: "dawn", light: 225 }) + shoePrint(sh[0], sh[1], ks, { ang: pang, tone: "dawn", light: 225 });
  // dawn: a pink-orange glow from the low sun on the cap and the ground, flat hand-cut
  s += cut(900, 520, 360, 180, 77, "#ffb890", `opacity="0.16" ${SCR}`, 12, 0.12) + cut(700, 1200, 420, 200, 12, "#ffe0d0", `opacity="0.14" ${SCR}`, 12, 0.14);
  return { svg: s, slots: { bowlSill: { x: 540, y: 470, k: 16.7, note: "the licked bowl on the sill cap (rim ellipse 400 x 311)" }, goosePrint: { x: 400, y: 1380, w: 390 }, shoePrint: { x: 760, y: 1400, w: 74, h: 220 } } };
}
// S3: the full / half states keep the front view pushed in 1.3x on the bowl; the licked states look DOWN from the window (a print cannot stand on a sill)
export function sillOut(cam = CAM.sillOut, t = 0, st = {}) { return (st.bowl === "clean") ? sillDown(cam, t, st) : sillFront(cam, t, st); }

// ================================================================ S2b WINDOW SEEN FROM INSIDE (shot 8, the danger sign): the open window 80 % of the frame's width, the bowl on the outer sill at the bottom,
// lilac snow, 5 print pairs coming out of the dark tree line (#2a1d3e): nearest goose print 110 px wide, furthest 45 px, each with a pale rim #f0d0ff.
export function windowIn(cam = CAM.windowIn, t = 0, st = {}) {
  ZK = 1;
  const S = { light: "duskSill", bowl: "full", ...st }, L = LIGHT[S.light] || LIGHT.duskSill, K = LIGHT.stoveEve;
  const WX = 108, WW = 864, WY = 250, WH = 1230, id = uid("wi");
  let s = full(K.wall);
  for (let i = 0; i < 14; i++) s += cut(80 + hash(i * 3) * 920, 120 + hash(i * 5 + 1) * 1700, 120 + hash(i) * 110, 80 + hash(i + 3) * 90, 20 + i, hash(i + 9) > 0.5 ? K.wallLit : K.wallS, `opacity="0.22"`, 10, 0.2);
  // the view: dusk sky, a snowy hill, the dark tree line, lilac snow field with the print pairs
  s += `<clipPath id="${id}"><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}"/></clipPath><g clip-path="url(#${id})">`;
  s += `<linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a2a7a"/><stop offset="0.55" stop-color="#b0408a"/><stop offset="1" stop-color="#d070a8"/></linearGradient>` + rect(WX, WY, WW, 560, `url(#${id}g)`);
  s += [[0.2, 0.08], [0.55, 0.05], [0.78, 0.2], [0.35, 0.22], [0.9, 0.1], [0.12, 0.3]].map(([a, b]) => `<circle cx="${n(WX + WW * a)}" cy="${n(WY + 560 * b)}" r="3.4" fill="#f8d8f0" opacity="0.85"/>`).join("");
  const TY0 = 760;
  s += path(`M${WX},${TY0 + 20} C${WX + 200},${TY0 - 90} ${WX + 440},${TY0 - 20} ${WX + 640},${TY0 - 100} S${WX + 820},${TY0 - 40} ${WX + WW},${TY0 - 60} L${WX + WW},${WY + WH} L${WX},${WY + WH} Z`, mix(L.snow, L.skyBot, 0.4));
  let tr = `M${WX},${TY0 + 70} `; for (let i = 0; i <= 26; i++) { const px = WX + i / 26 * WW, hh = 40 + hash(i * 3 + 1) * 70; tr += `L${n(px)},${n(TY0 + 40 - hh)} L${n(px + WW / 52)},${n(TY0 + 56)} `; } tr += `L${WX + WW},${TY0 + 80} Z`;
  s += path(tr, L.tree) + rect(WX, TY0 + 56, WW, 44, L.tree);
  s += rect(WX, TY0 + 96, WW, WH, L.snow) + path(`M${WX},${TY0 + 100} C${WX + 300},${TY0 + 96} ${WX + 600},${TY0 + 108} ${WX + WW},${TY0 + 98} L${WX + WW},${TY0 + 120} L${WX},${TY0 + 120} Z`, L.snowS, `opacity="0.6"`);
  for (let i = 0; i < 5; i++) s += cut(160 + i * 170 + jit(i, 30), 900 + hash(i + 3) * 460, 120, 22, 90 + i, "#ffffff", `opacity="0.4"`, 10, 0.2);
  // 5 print pairs: from the tree line toward the sill, goose = screen-left line; 45 px (furthest) to 110 px (nearest) wide, rim #f0d0ff
  for (let i = 0; i < 5; i++) {
    const u = i / 4, wG = lerp(45, 110, Math.pow(u, 0.9)), kG = wG / 48.8, y = lerp(TY0 + 150, 1230, Math.pow(u, 1.15)), cx = lerp(560, 520, u), fy = lerp(0.5, 0.8, u);
    const gx = cx - 18 * kG * 1.1, sx = cx + 18 * kG * 1.1, gy = y, sy = y - 12 * kG;
    s += `<g transform="translate(${n(gx)},${n(gy)}) scale(1,${n(fy)}) translate(${n(-gx)},${n(-gy)})">` + goosePrint(gx, gy, kG, { ang: 180 + jit(i, 5), shade: "#a590d0", rim: "#f0d0ff", light: 300 }) + `</g>` + `<g transform="translate(${n(sx)},${n(sy)}) scale(1,${n(fy)}) translate(${n(-sx)},${n(-sy)})">` + shoePrint(sx, sy, kG * 1.1, { ang: 180 + jit(i + 9, 5), shade: "#a590d0", rim: "#f0d0ff", light: 300 }) + `</g>`;
  }
  // the outer sill with a snow cap, the full bowl on it
  s += path(`M${WX - 20},${WY + WH + 10} L${WX - 20},${WY + WH - 100} C${WX + 200},${WY + WH - 150} ${WX + 440},${WY + WH - 110} ${WX + 620},${WY + WH - 140} S${WX + WW - 100},${WY + WH - 120} ${WX + WW + 20},${WY + WH - 110} L${WX + WW + 20},${WY + WH + 10} Z`, "#f4f8ff", `stroke="${INK}" stroke-width="3" stroke-opacity="0.5"`) + bowl(540, WY + WH - 120, 12.3, { state: S.bowl });
  s += `</g>`;
  // the open sashes swung into the room (a narrow strip of each, angled), the frame, the inner sill
  s += poly([[WX, WY], [WX + 70, WY + 34], [WX + 70, WY + WH - 34], [WX, WY + WH]], "#9fb8f0", `opacity="0.42" ${ik(3)}`) + poly([[WX + WW, WY], [WX + WW - 70, WY + 34], [WX + WW - 70, WY + WH - 34], [WX + WW, WY + WH]], "#9fb8f0", `opacity="0.42" ${ik(3)}`);
  s += `<path d="M${WX + 35},${WY + 17} V${WY + WH - 17} M${WX + WW - 35},${WY + 17} V${WY + WH - 17}" stroke="${K.beamL}" stroke-width="10"/>`;
  s += `<rect x="${WX - 26}" y="${WY - 26}" width="${WW + 52}" height="${WH + 52}" fill="none" stroke="${K.beam}" stroke-width="52"/><rect x="${WX - 52}" y="${WY - 52}" width="${WW + 104}" height="${WH + 104}" fill="none" stroke="${INK}" stroke-width="3"/><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="none" stroke="${INK}" stroke-width="3"/>`;
  s += path(`M${WX - 90},${WY + WH + 100} L${WX + WW + 90},${WY + WH + 100} L${WX + WW + 50},${WY + WH + 50} L${WX - 50},${WY + WH + 50} Z`, K.beamL, ik(3)) + rect(WX - 90, WY + WH + 100, WW + 180, 30, K.beam, ik(3));
  s += cut(540, 1700, 520, 200, 9, K.warm, `opacity="0.22" ${SCR}`, 12, 0.12);   // the kitchen's firelight on the wall below
  return { svg: s, slots: { bowlSill: { x: 540, y: WY + WH - 120, k: 12.3, note: "the full bowl on the outer sill, 24 cm = 295 px" } } };
}

function frostFernBig(cx, cy, a, L, seed) {
  let s = `<g transform="translate(${n(cx)},${n(cy)}) rotate(${n(a)})" fill="none" stroke="#f4faff" stroke-linecap="round" opacity="0.92"><path d="M0,0 Q${n(L * 0.5)},${n(jit(seed, 10))} ${n(L)},0" stroke-width="${n3(3.2 / ZK)}"/>`;
  for (let i = 1; i < 9; i++) { const u = i / 9 * L, l = (L * 0.34) * (1 - i / 10); s += `<path d="M${n(u)},0 l${n(l * 0.55)},${n(-l)} M${n(u)},0 l${n(l * 0.55)},${n(l)}" stroke-width="${n3(2.4 / ZK)}"/><path d="M${n(u + l * 0.25)},${n(-l * 0.45)} l${n(l * 0.22)},${n(-l * 0.2)} M${n(u + l * 0.25)},${n(l * 0.45)} l${n(l * 0.22)},${n(l * 0.2)}" stroke-width="${n3(1.6 / ZK)}"/>`; }
  return s + `</g>`;
}

// ================================================================ S5 HOUSE OUTSIDE, night (shot 22)
// st { light "moonOutside", prints 0..1 (how many of the 8 prints are in the snow; default 1), bowl "clean"|"full"|"half" (default "clean"), smoke t }
export function houseOut(cam = CAM.houseOut, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const S = { light: "moonOutside", prints: 1, bowl: "clean", ...st }, L = LIGHT[S.light] || LIGHT.moonOutside;
  const HZ = 1250;
  let s = `<linearGradient id="hs0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2060"/><stop offset="0.45" stop-color="${L.skyTop}"/><stop offset="0.78" stop-color="#7a3a8a"/><stop offset="1" stop-color="${L.skyBot}"/></linearGradient>` + rect(-100, -100, 1300, HZ + 160, "url(#hs0)");
  for (let i = 0; i < 46; i++) { const x = hash(i * 3 + 1) * 1080, y = hash(i * 5 + 2) * 760, r = 1.6 + hash(i + 9) * 2.4; s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="#f4eaff" opacity="${op(0.5 + hash(i) * 0.5)}"/>`; if (hash(i * 7) > 0.8) s += `<path d="M${n(x - 7)},${n(y)} h14 M${n(x)},${n(y - 7)} v14" stroke="#f4eaff" stroke-width="${n3(2 / ZK)}" opacity="0.8"/>`; }
  s += `<circle cx="760" cy="330" r="560" fill="url(#ppcold)" ${SCR} opacity="0.65"/>` + lightBlobs(760, 330, [330, 230], "#cfb8ff", [0.06, 0.08], 41, 1);
  s += `<circle cx="760" cy="330" r="168" fill="#e6eeff" ${ik(3)}/><path d="M760,162 a168,168 0 0 1 0,336 a120,150 0 0 0 0,-336 Z" fill="#c8d6f4"/>` + [[700, 280, 30], [830, 360, 22], [740, 410, 18], [820, 250, 14]].map(([a, b, r], i) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#b8c8ee" opacity="0.8"/>`).join("");
  s += cut(540, HZ - 40, 760, 110, 8, "#d04a9a", `opacity="0.3" ${SCR}`, 14, 0.1) + cut(420, HZ - 30, 460, 60, 9, "#ff7ab0", `opacity="0.28" ${SCR}`, 14, 0.1);   // the magenta horizon glow
  // black-teal mountains, far then near, moon-rimmed snow tops
  const ridge = (y0, hs, seed, col, rim) => { let d = `M-100,${HZ + 40} `, top = ""; for (let i = 0; i <= 14; i++) { const x = -100 + i * 100, y = y0 - hs * (0.4 + hash(seed + i) * 0.7) * (i % 2 ? 1 : 0.55); d += `L${n(x)},${n(y)} `; top += `${i ? "L" : "M"}${n(x)},${n(y)} `; } return path(d + `L1200,${HZ + 40} Z`, col, ik(2.6)) + `<path d="${top}" fill="none" stroke="${rim}" stroke-width="${n3(5 / ZK)}" opacity="0.5" stroke-linejoin="round"/>`; };
  s += ridge(1000, 300, 70, "#2a4a68", "#8fa6d8") + ridge(1120, 250, 90, L.mount, "#8fa6d8");
  // ground: moonlit snow
  s += path(`M-100,${HZ} C200,${HZ - 30} 500,${HZ + 10} 800,${HZ - 20} S1100,${HZ} 1200,${HZ - 20} L1200,2000 L-100,2000 Z`, L.snow, ik(3)) + path(`M-100,${HZ + 200} C250,${HZ + 150} 600,${HZ + 220} 1200,${HZ + 160} L1200,2000 L-100,2000 Z`, L.snowS, `opacity="0.5"`);
  // the farmhouse: whitewashed ground floor, timber upper floor, a big snow-capped roof
  const HX = 70, HW = 700;
  s += rect(HX, 1020, HW, 240, "#aab4e0", ik(3)) + rect(HX, 1020, HW, 34, "#8f9bd0") + rect(HX, 1236, HW, 28, "#5a6aa8", ik(2.4));
  s += rect(HX - 20, 900, HW + 40, 130, "#5a4468", ik(3)) + Array.from({ length: 12 }, (_, i) => `<path d="M${HX + i * 60},900 v130" stroke="#3a2a4a" stroke-width="${n3(4 / ZK)}"/>`).join("") + rect(HX - 30, 1018, HW + 60, 16, "#3a2a4a", ik(2.6));
  // FIX 12 (Sol round 1): the chimney is drawn BEFORE the roof and runs down to y 840, so its base sits behind the roof slope (no sky under it) at every zoom
  s += rect(HX + HW - 140, 600, 54, 240, "#6a5a7a", ik(2.6)) + rect(HX + HW - 148, 588, 70, 22, "#f4f8ff", ik(2.2));
  s += path(`M${HX - 80},900 L${HX + HW / 2},640 L${HX + HW + 80},900 Z`, "#4a3a5e", ik(3.2)) + path(`M${HX - 80},900 L${HX + HW / 2},640 L${HX + HW + 80},900 L${HX + HW + 50},880 L${HX + HW / 2},672 L${HX - 50},880 Z`, "#f4f8ff", ik(2.6)) + `<path d="M${HX - 70},896 q60,24 120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t100,0" fill="#f4f8ff" ${ik(2.4)}/>`;
  for (let i = 0; i < 4; i++) { const ph = t * 0.35 + i / 4, u = ph - Math.floor(ph); s += `<circle cx="${n(HX + HW - 113 + Math.sin(u * 6 + i) * 14 + u * 30)}" cy="${n(580 - u * 150)}" r="${n(12 + u * 26)}" fill="#cfd8f0" opacity="${op(0.5 * (1 - u))}"/>`; }
  s += `<path d="M${HX + HW / 2 - 40},820 L${HX + HW / 2},770 L${HX + HW / 2 + 40},820 L${HX + HW / 2 + 40},880 L${HX + HW / 2 - 40},880 Z" fill="#2a2450" ${ik(2.4)}/><path d="M${HX + HW / 2},770 v110 M${HX + HW / 2 - 40},830 h80" stroke="#8fa6d8" stroke-width="${n3(3 / ZK)}"/>`;
  // windows: dark ones catch the moon, ONE is warm (the kitchen window with the bowl)
  const win = (x, y, w, h, warm) => rect(x - 12, y - 12, w + 24, h + 24, "#e8ecff", ik(2.6)) + rect(x, y, w, h, warm ? "#f0a050" : "#2a3470", ik(2.6)) + (warm ? "" : poly([[x + 8, y + 8], [x + w * 0.5, y + 8], [x + 8, y + h * 0.5]], "#8fa6d8", `opacity="0.4"`)) + `<path d="M${x + w / 2},${y} v${h} M${x},${y + h / 2} h${w}" stroke="${warm ? "#8a4a1a" : "#e8ecff"}" stroke-width="${n3(5 / ZK)}"/>`;
  s += win(130, 1080, 110, 120, 0) + win(520, 1080, 110, 120, 0) + win(300, 1070, 140, 130, 1);
  s += rect(HX + 100, 1204, 400, 6, "#e8ecff", ik(2.2)) + path(`M290,1212 L450,1212 L440,1196 L300,1196 Z`, "#8a5a3a", ik(2.4)) + path(`M284,1206 Q370,1182 456,1206 Z`, "#f4f8ff", ik(2.2));
  s += bowl(370, 1200, 2.3, { state: S.bowl });
  for (let i = 0; i < 3; i++) s += `<circle cx="${190 + i * 34}" cy="${1260 + (i % 2) * 6}" r="0" fill="none"/>`;
  s += `<g transform="translate(176,950)">${[0, 1, 2].map((i) => `<path d="M${i * 14 - 6},0 q-6,-14 6,-20 q10,8 4,20 Z" fill="${["#d84a4a", "#e8c25a", "#d84a4a"][i]}" ${ik(1.6)}/>`).join("")}</g>`;   // geraniums in the window box
  // a fence and a fir on the right, rim-lit
  s += Array.from({ length: 6 }, (_, i) => `<g transform="translate(${830 + i * 44},${1262 + i * 3})"><path d="M0,0 L0,-70 L10,-80 L20,-70 L20,0 Z" fill="#4a3a5a" ${ik(2.2)}/><path d="M-4,-72 Q10,-96 24,-72 Z" fill="#f4f8ff" ${ik(2)}/></g>`).join("") + `<path d="M826,1214 H1090 M826,1240 H1090" stroke="${INK}" stroke-width="${n3(14 / ZK)}"/><path d="M826,1214 H1090 M826,1240 H1090" stroke="#4a3a5a" stroke-width="${n3(8 / ZK)}"/>`;
  s += `<g transform="translate(980,1180)"><path d="M0,-380 L-120,-60 L120,-60 Z" fill="#16323e" ${ik(2.6)}/><path d="M0,-300 L-150,40 L150,40 Z" fill="#1d4350" ${ik(2.6)}/><path d="M-90,-120 q40,30 80,10 q40,20 90,-6 M-60,-220 q30,20 60,6" fill="none" stroke="#e8f0ff" stroke-width="${n3(7 / ZK)}" opacity="0.8" stroke-linecap="round"/><rect x="-14" y="40" width="28" height="60" fill="#3a2a2a" ${ik(2.2)}/></g>`;
  // the warm light from the one window: pool on the snow + a lit patch on the sill
  s += `<circle cx="370" cy="1140" r="300" fill="url(#ppwarm)" ${SCR} opacity="0.85"/>` + `<path d="M300,1264 L440,1264 L520,1420 L220,1420 Z" fill="${L.warm}" opacity="0.2" ${SCR}/>`;
  // the trail: stride 70 cm along each line (goose = screen-LEFT line, shoe = right, step...slap = 35 cm apart), the lines 36 cm apart, toes to the camera, ground-plane perspective
  // (horizon y 1110, a camera 51 cm up looking along the path); the last goose print is 430 px wide (k 8.81), heel back y 1560. 8 prints = 4 strides.
  const kN = 430 / 48.8, f = kN * 130, Hc = (1560 - 1110) / kN, np = Math.round(clamp(S.prints) * 8 + 1e-6);
  for (let i = 0; i < np; i++) {
    const d = 130 + 35 * (7 - i), k2 = f / d, goose = i % 2 === 1, X = -(d - 130) * 0.2 + (goose ? -18 : 18), px = 540 + X * k2, py = 1110 + Hc * k2, fy = Math.min(0.85, Hc / d * 2.2);
    s += `<g transform="translate(${n(px)},${n(py)}) scale(1,${n3(fy)}) translate(${n(-px)},${n(-py)})">` + (goose ? goosePrint(px, py, k2, { ang: 180, tone: "night", light: 310 }) : shoePrint(px, py, k2, { ang: 180, tone: "night", light: 310 })) + `</g>`;
  }
  s += lightBlobs(760, 1500, [520, 340], "#8fa6d8", [0.07, 0.08], 55, 0.5);
  const slots = { bowlSill: { x: 370, y: 1200, k: 2.9, note: "the empty bowl on the sill" }, lastPrint: { x: 540 - 18 * 8.81, y: 1560, k: 8.81, note: "the last goose print, 430 px wide, heel back y 1560, toes toward the camera" } };
  return { svg: frame(cam, s), slots };
}

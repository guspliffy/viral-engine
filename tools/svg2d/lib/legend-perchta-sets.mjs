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
//   bedroom(cam,t,st)  S1 night attic. CAM.bedroom {530,1090,z1.1}. st { door 0..1 (0 shut, 0.45 = a hand wide; default 0), latch 0..1 (0),
//      window 0..1 (0, opens inward), puff 0..1 (0, cold air + snow dust), light "moonBed" (use "moonBedWindowOpen" with window>0 for shots 18-19),
//      footShadow px|null (null = no shadows; a number = both shadows slide by that many px; default null), straw t|null (drifting bits, default null),
//      heartGlow 0..1 (0.5), flame t (default t), dim 0..1 (0) }.
//      Sizes (back wall 3.6 px/cm, floor line y 1500): beam A underside y 834 = 185 cm, door lintel y 880 = 172 cm, mattress+quilt top ~55 cm.
//      Door slab x 450..710, y 880..1429, pale band under it 1429..1478. Holy lamp (782,1008) = the ONE warm source, pool r 230.
//      Moon patch: four panes across Sepp's quilt. Wall behind Perchta's path = moonlit #8f9bd0 patch; shadow wall #44588a.
//   bedFloor(cam,t,st)  S1a floor at the door, camera 20 cm high. st { footShadow px (0), straw t (default t), shadows 0|1 (1), light }
//   latch(cam,t,st)     S1b = bedroom close on the latch, CAM.latch {590,1160,z3.1}; defaults latch 0.6, heartGlow 0.9, dim 0.4 (st as bedroom)
//   doorGap(cam,t,st)   S1c = bedroom close, CAM.doorGap {585,1190,z2.7}; defaults door 0.45, latch 1, hall 1, dim 0.4 (st as bedroom)
//   kitchen(cam,t,st)   S2 (light "stoveEve") / S4 (light "sunMorning"). CAM.kitchen. st { sillBowl "full"|"half"|"clean"|null (eve "full", morning null),
//      prints 0..1 (goose prints at the tree line seen through the window; eve 1, morning 0), tableBowl state|null (eve null, morning "full"),
//      pot 1|0, steam 0..1 (1), flame t (default t) }
//   sillOut(cam,t,st)   S3 outside sill, CAM.sillOut. st { light "dawnSill", bowl "full"|"half"|"clean" ("full"), night 3|7|11 (3: the snow piles higher),
//      print 0|1 (1 when clean), printAng deg, bowlSnow 0|1 }
//   houseOut(cam,t,st)  S5 house at night, CAM.houseOut. st { light "moonOutside", prints 0..1 (1 = all 8; goose = screen-LEFT line, shoe = right),
//      bowl state ("clean") }
//  PROPS (x, y, k, st) local cm, base at 0 (hangers: origin = the hook):
//   bowl {state "full"|"half"|"clean" ("full"), snow 0|1, tilt 0..1 (see inside)}  pot {steam 1, t}  ladle {rot -35, drip}  fishPlate {}
//   sausageRing {sway 1, t} (hangs down from the hook)  sausage {bite 1}  sausageString {}  stool {} (seat top -32)
//   strawBits {t 0, mode "drift"|"fall"|"floor", n 24, spread 70 cm, len 9}  chain {uncoil 0..1, t}  knife {rot 0, glint 0..1} (point up, origin at the guard)
//   holyLamp {t, flicker 1} (origin = shelf top)  windowPanes {open 0..1, puff 0..1, frost 1, sky "night"|"dawn"|"day", t} (origin = sill centre, 52 x 66 cm)
//   goosePrint {ang, depth, shade, rim} (her RIGHT foot, toes up = -y, 34 cm; the shape is DESIGN-PEOPLE.md's stamp)  shoePrint {ang, shade, rim} (left foot)
//   footShadows {off px, gap 14 cm, w 100 cm, spill 0|1, stretch 2.6, shadows 1, light} (goose on screen-LEFT, shoe screen-right; stamps stretched along the hall moon)
// PEOPLE SLOTS (set px; k = px per cm; rot = lying head angle):
//   bedroom: leniPillow {200,1330,k7,rot-78} (big foreground bed, face over the quilt edge) | seppPillow {887,1330,k3.6,rot-78} (belly dome at ~x 880)
//            perchta {620,1505,k3.6, bent} (feet; 204 cm upright = under beam A she bends) | doorHall {580,1500,k3.6} (in the hall, seen through the crack)
//   kitchen: mama {940,1570,k3.6} (table, right end) | sepp {362,1570,k3.6, seat top y1455} (stool; fire door is on the stove's LEFT, nothing red behind him)
//            seppTable {600,1480,k3.6} (S4, behind the table)
//   sillOut: bowlSill {470,..,k21}   houseOut: bowlSill {370,1200,k2.9}, lastPrint (fills the lower frame)
//   bedFloor: footBand {540,790,k12.5}: goose centre -20 cm, shoe +20 cm from x 540.
import { W, H, INK, n, lerp, clamp, hash, mix } from "./legend.mjs";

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
export function resetIds() { UID = 0; }
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const P = (x, y, k, inner, rot = 0) => `<g transform="translate(${n(x)},${n(y)})${rot ? ` rotate(${n(rot)})` : ""} scale(${n3(k)})">${inner}</g>`;

// ---------------------------------------------------------------- the objects: ONE colour each, in every shot
export const OBJ = {
  door: "#3f7466", doorS: "#2c5450", iron: "#2a2630", ironHi: "#6c6f86",
  bowl: "#b9733a", bowlS: "#8a5228", rim: "#2f5bd0", rimS: "#2043a0",
  leni: "#3a4aa8", leniC: "#b8b0e0", leniS: "#28307a", sepp: "#2f8a9a", seppC: "#8fd0d8", seppS: "#1f5e6a",
  straw: "#e8c25a", strawS: "#b8902e",
  blade: "#cfd8e6", glint: "#ffd08a", handle: "#4a2a1c",
  chain: "#6c6f86", chainHi: "#c9cde0",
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
  moonBed: { ...BASE, name: "moonBed", night: 1, wall: "#44588a", wallS: "#34446e", wallLit: "#8f9bd0", ceil: "#2c3a66", beam: "#4a3454", beamS: "#352540", beamL: "#6a5078",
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
  sunMorning: { ...BASE, name: "sunMorning", night: 0, wall: "#e8aa60", wallLit: "#f6c27c", skyTop: "#cfe4ff", skyBot: "#eef6ff", tree: "#3a4a6a", snow: "#f4f8ff", snowS: "#a8c4e8", snowRim: "#ffffff", sun: "#ffe2a0", sunA: 1, vig: 0.28 },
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

// the blue-rim bowl: st { state "full"|"half"|"clean", snow 0|1 }
export function bowl(x = 0, y = 0, k = 10, st = {}) {
  const state = st.state || "full", I = (w) => pk(k, w), O = OBJ;
  let s = path("M-9.5,-7.2 C-9.9,-3 -6.6,0 -4.8,0 L4.8,0 C6.6,0 9.9,-3 9.5,-7.2 Z", O.bowl, I(2.4));
  s += path("M3.4,-6.6 C6.2,-5 6.3,-2 4.8,0 C6.6,0 9.9,-3 9.5,-7.2 Z", O.bowlS);
  s += `<path d="M-8.6,-3.8 Q0,-1.8 8.6,-3.8 M-6.4,-1.3 Q0,0.1 6.4,-1.3" fill="none" stroke="${O.bowlS}" stroke-width="${n3(1.6 / (k * ZK))}" stroke-linecap="round"/>`;
  s += path("M-9.5,-7.2 L-9.25,-5.5 Q0,-3.2 9.25,-5.5 L9.5,-7.2 Q0,-4.8 -9.5,-7.2 Z", O.rim, I(2));   // the painted cobalt band on the wall
  s += path("M5,-5.3 Q8,-5.6 9.25,-5.5 L9.5,-7.2 Q7.5,-6.6 4.6,-6.2 Z", O.rimS);
  for (let i = 0; i < 6; i++) { const u = -7 + i * 2.8; s += `<circle cx="${n(u)}" cy="${n(-5.45 - 0.6 * Math.cos(u / 9.5 * 1.4) + 0.5)}" r="0.42" fill="#f3e6dc"/>`; }
  const tl = clamp(st.tilt ?? 0);
  s += `<g transform="translate(0,-7.2) scale(1,${n(1 + 2.2 * tl)}) translate(0,7.2)">`;
  s += `<ellipse cx="0" cy="-7.2" rx="9.5" ry="2.6" fill="${O.rim}" ${I(2.4)}/>`;
  s += `<ellipse cx="0" cy="-7.3" rx="8.1" ry="1.95" fill="${state === "clean" ? "#c98550" : O.bowlS}" stroke="${O.rimS}" stroke-width="${n3(1.2 / (k * ZK))}"/>`;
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
    for (let i = 0; i < 6; i++) { const a = jit(i * 11 + 1, 0.35), r = 2.2 + i * 0.95; s += `<path d="M${n(-r * 1.1)},${n(-7.2 + 0.4 * i - 0.6)} Q${n(a)},${n(-5.6 + i * 0.1 + 0.8)} ${n(r * 1.1)},${n(-7.4 + 0.2 * i - 0.2)}" fill="none" stroke="${i % 2 ? "#e6b07a" : "#8a5228"}" stroke-width="${n3((i % 2 ? 1.5 : 1.1) / (k * ZK))}" stroke-linecap="round"/>`; }
    s += `<circle cx="-3.4" cy="-6.4" r="0.35" fill="${O.porridge}"/><path d="M3,-8.1 q1.6,0.5 3,0" fill="none" stroke="#fff0d0" stroke-width="${n3(1.2 / (k * ZK))}" stroke-linecap="round" opacity="0.8"/>`;
  }
  s += `</g>`;
  if (st.snow) s += [[-7.5, -8.6, 1.6], [6.2, -9.3, 1.9], [-1.5, -9.9, 1.2]].map(([a, b, r], i) => cut(a, b, r, r * 0.6, 50 + i, "#f4f8ff", `stroke="#b8c8e8" stroke-width="${n3(1 / (k * ZK))}"`, 9, 0.15)).join("");
  return P(x, y, k, s);
}

// porridge pot, iron, steam from t. st { steam 0..1 (default 1), t }
export function pot(x = 0, y = 0, k = 8, st = {}) {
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

// ring of smoked sausages on a hook. origin = the hook, the ring hangs down (down = +y). st { sway 0..1, t }
export function sausageRing(x = 0, y = 0, k = 4, st = {}) {
  const I = (w) => pk(k, w), a = Math.sin((st.t || 0) * 1.3) * 2.2 * (st.sway ?? 1);
  let s = `<g transform="rotate(${n(a)})">`;
  s += `<path d="M0,0 L0,7 M-9,26 L0,7 L9,26" fill="none" ${I(2.6)} stroke-width="${n3(2.6 / (k * ZK))}"/><path d="M0,0 L0,7 M-9,26 L0,7 L9,26" fill="none" stroke="${OBJ.string}" stroke-width="${n3(1.1 / (k * ZK))}"/>`;
  s += `<ellipse cx="0" cy="26" rx="14" ry="13" fill="none" stroke="${INK}" stroke-width="${n3(5.4 + 4.4 / (k * ZK))}"/>`;
  s += `<ellipse cx="0" cy="26" rx="14" ry="13" fill="none" stroke="${OBJ.wurst}" stroke-width="5.4"/>`;
  s += `<path d="M-14,26 C-14,40 14,40 14,26" fill="none" stroke="${OBJ.wurstS}" stroke-width="2.4"/>`;
  s += `<path d="M-12.8,22 C-12,14 -5,11.6 -1,12.6" fill="none" stroke="#b64a36" stroke-width="1.2" stroke-linecap="round"/>`;
  for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + 0.2, cx = Math.cos(an) * 14, cy = 26 + Math.sin(an) * 13; s += `<g transform="translate(${n(cx)},${n(cy)}) rotate(${n(an * 57.3 + 90)})"><rect x="-3.2" y="-0.5" width="6.4" height="1.1" fill="${OBJ.string}" stroke="${INK}" stroke-width="${n3(1 / (k * ZK))}"/></g>`; }
  s += `<circle cx="0" cy="7" r="0.9" fill="${OBJ.string}" ${I(1.4)}/></g>`;
  return P(x, y, k, s);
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

// three-legged stool, seat top at -32 cm
export function stool(x = 0, y = 0, k = 4, st = {}) {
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
  return P(x, y, k, s);
}

// straw bits. st { t (drift progress, seconds), mode "drift"|"fall"|"floor", n 24, spread 70 (cm), len 9 (cm) }
export function strawBits(x = 0, y = 0, k = 4, st = {}) {
  const t = st.t || 0, mode = st.mode || "drift", cnt = st.n ?? 24, spread = st.spread ?? 70, len = st.len ?? 9;
  let s = "";
  for (let i = 0; i < cnt; i++) {
    const h1 = hash(i * 7 + 1), h2 = hash(i * 13 + 5), h3 = hash(i * 17 + 9);
    let px = (h1 * 2 - 1) * spread * 0.5, py = 0, rot = (h2 * 2 - 1) * 70 + (mode === "fall" ? Math.sin(t * 2 + i) * 40 : 0);
    if (mode === "drift") { px += t * (6 + h3 * 14); py = -0.5 - Math.abs(Math.sin(t * 1.6 + i * 2.1)) * (1 + h2 * 5) * (h3 > 0.6 ? 1 : 0.2); }
    else if (mode === "fall") { const u = ((t * 0.55 + h3) % 1); py = -60 + u * 60; px += Math.sin(t * 1.3 + i * 1.7) * 6; }
    const L = len * (0.6 + h2 * 0.7);
    s += `<g transform="translate(${n(px)},${n(py)}) rotate(${n(rot)})"><path d="M${n(-L / 2)},0 L${n(L / 2)},0" stroke="${INK}" stroke-width="${n3(0.8 + 4 / (k * ZK))}" stroke-linecap="round"/><path d="M${n(-L / 2)},0 L${n(L / 2)},0" stroke="${OBJ.straw}" stroke-width="${n3(0.8)}" stroke-linecap="round"/><path d="M${n(-L / 2 + 0.4)},0.2 L${n(L / 2 - 0.4)},0.2" stroke="${OBJ.strawS}" stroke-width="0.26"/><path d="M${n(L / 2)},-0.5 l0.9,0.5 l-0.9,0.5 Z" fill="${OBJ.strawS}"/>${h1 > 0.55 ? `<circle cx="${n(L * 0.15)}" cy="0" r="0.52" fill="${OBJ.strawS}"/>` : ""}</g>`;
  }
  return P(x, y, k, s);
}

// coiled chain that uncoils. origin = coil centre on the floor. st { uncoil 0..1, t }
export function chain(x = 0, y = 0, k = 6, st = {}) {
  const u = clamp(st.uncoil ?? 0), N = 34, C = Math.round(N * (1 - 0.62 * u)), t = st.t || 0;
  const pts = [];
  for (let i = 0; i < C; i++) { const s = i / Math.max(1, C - 1), an = s * TAU * 2.6 + 0.4, r = 9 - s * 5.4; pts.push([Math.cos(an) * r * 1.5, -1.5 + Math.sin(an) * r * 0.42, an]); }
  const last = pts[pts.length - 1];
  for (let j = 0; j < N - C; j++) { const s = j / Math.max(1, N - C - 1); pts.push([last[0] + 3.6 * s * u + Math.sin(t * 2 + s * 3) * 0.8 * s, last[1] - 1.5 + s * s * 4 * (1 - u) + s * 22 * u * 0, 0.5 + s]); }
  // the tail rises from the coil, then drops (a droop)
  for (let j = 0; j < N - C; j++) { const s = (j + 1) / (N - C), p = pts[C + j]; p[0] = last[0] + s * 24 * u; p[1] = last[1] - Math.sin(s * Math.PI) * 5 * u + s * s * 1; }
  let s = `<ellipse cx="0" cy="1" rx="${n(14 + 18 * u)}" ry="2.2" fill="url(#ppsoft)" transform="translate(${n(6 * u)},0)"/>`;
  pts.forEach((p, i) => {
    const flat = i % 2 === 0, ang = i < C ? p[2] * 57.3 + 90 : Math.sin(i * 0.4) * 12;
    s += `<g transform="translate(${n(p[0])},${n(p[1])}) rotate(${n(ang)})"><ellipse rx="${flat ? 2.5 : 1.5}" ry="${flat ? 1.5 : 1.15}" fill="none" stroke="${INK}" stroke-width="${n3(0.9 + 4 / (k * ZK))}"/><ellipse rx="${flat ? 2.5 : 1.5}" ry="${flat ? 1.5 : 1.15}" fill="none" stroke="${OBJ.chain}" stroke-width="${n3(0.9)}"/><path d="M${flat ? -1.6 : -0.8},-0.7 Q0,${flat ? -1.3 : -1} ${flat ? 1.6 : 0.8},-0.7" fill="none" stroke="${OBJ.chainHi}" stroke-width="0.34" stroke-linecap="round"/></g>`;
  });
  return P(x, y, k, s);
}

// knife, point up. origin = where blade meets guard. st { rot deg, glint 0..1 (the warm glint travels up the blade) }
export function knife(x = 0, y = 0, k = 8, st = {}) {
  const I = (w) => pk(k, w), g = clamp(st.glint ?? 0.5);
  let s = `<g transform="rotate(${st.rot ?? 0})">`;
  s += path("M-2.2,0 L-2,-17 Q-1.4,-23 0.4,-27 Q2.2,-22 2.4,-16 L2.4,0 Z", OBJ.blade, I(2.4));
  s += path("M0.6,0 L0.6,-24 Q2.2,-21 2.4,-15 L2.4,0 Z", "#9aa8c0");
  s += `<path d="M-1.2,-2 L-1.2,-16" stroke="#e8f0ff" stroke-width="${n3(1.4 / (k * ZK))}" stroke-linecap="round"/>`;
  s += `<path d="M-1.5,${n(-4 - g * 12)} l1.6,-4.6" stroke="${OBJ.glint}" stroke-width="${n3(2.4 / (k * ZK))}" stroke-linecap="round"/>`;
  s += path("M-4.4,0.2 L4.4,0.2 L4.2,1.8 L-4.2,1.8 Z", OBJ.iron, I(2));
  s += path("M-2,1.8 L2,1.8 L2.4,11 Q2.6,13.4 0,13.6 Q-2.6,13.4 -2.4,11 Z", OBJ.handle, I(2.2));
  s += `<path d="M-1.1,3 L-1.1,11" stroke="#7a4a30" stroke-width="${n3(1.2 / (k * ZK))}" stroke-linecap="round"/><circle cx="0" cy="4" r="0.35" fill="${OBJ.chainHi}"/><circle cx="0" cy="9.4" r="0.35" fill="${OBJ.chainHi}"/>`;
  return P(x, y, k, s + `</g>`);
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

// ---- the print / shadow STAMPS (top view, cm, heel at 0, toes toward -y), copied from DESIGN-PEOPLE.md "The goose foot, the shoe, the prints":
// goose = a fan of three straight toes from a round heel pad (6 across), middle toe 30, outer toes 27 at 38 deg, tips 3.5 wide with a 1.5 claw nub,
// web edge a concave scallop dipping 4, 34 x 34 overall; shoe = sole 19 x 9, round toe, a 2 cm break, heel 6 x 7. The goose is her RIGHT foot.
const TIP = { m: [0, -30], l: [-27 * Math.sin(38 * Math.PI / 180), -27 * Math.cos(38 * Math.PI / 180)], r: [27 * Math.sin(38 * Math.PI / 180), -27 * Math.cos(38 * Math.PI / 180)] };
const WEB = `M-3,-2 L${n3(TIP.l[0])},${n3(TIP.l[1])} Q${n3((TIP.l[0] + TIP.m[0]) / 2 + 1.2)},${n3((TIP.l[1] + TIP.m[1]) / 2 + 4)} 0,-30 Q${n3((TIP.r[0] + TIP.m[0]) / 2 - 1.2)},${n3((TIP.r[1] + TIP.m[1]) / 2 + 4)} ${n3(TIP.r[0])},${n3(TIP.r[1])} L3,-2 Z`;
const TOES = `M0,-3 L${n3(TIP.l[0])},${n3(TIP.l[1])} M0,-3 L0,-30 M0,-3 L${n3(TIP.r[0])},${n3(TIP.r[1])}`;
const SOLE = "M-3,-9 L-4,-9.4 L-4.5,-14.5 Q-4.5,-19 0,-19 Q4.5,-19 4.5,-14.5 L4,-9.4 L3,-9 Z";
const HEEL = "M-3,-7 L3,-7 L3,0 L-3,0 Z";
// a goose stamp as flat shapes: web + toes (strokes, round caps) + heel pad + claw dots; col fills, edge optional outline
function gooseStamp(col, edge, k, ow = 2) {
  const tw = 3.5, e = edge ? `stroke="${edge}" stroke-width="${n3(ow / (k * ZK))}"` : "";
  return `<path d="${WEB}" fill="${col}" ${e} stroke-linejoin="round"/><path d="${TOES}" fill="none" stroke="${col}" stroke-width="${tw}" stroke-linecap="round"/><circle cx="0" cy="-2.6" r="3.2" fill="${col}"/>` +
    [TIP.l, TIP.m, TIP.r].map((t2) => { const d = Math.hypot(t2[0], t2[1]); return `<circle cx="${n3(t2[0] * (d + 3.2) / d)}" cy="${n3(t2[1] * (d + 3.2) / d)}" r="0.75" fill="${col}"/>`; }).join("");
}
const shoeStamp = (col) => `<path d="${SOLE}" fill="${col}"/><path d="${HEEL}" fill="${col}"/>`;

// goose-foot print PRESSED INTO snow (her RIGHT foot, toes up = -y, 34 cm): a shallow depression. Layers: a thin bright rim on the far
// (lower-right) side, the dark inner edge on the light-facing (upper-left) side, the cold shade filling the dent, two web creases, thin ink.
// st { ang deg, shade "#9fb4d8", edge "#6a7ab0", rim "#ffffff" }
function dent(sil, creases, k, st) {
  const shade = st.shade || "#9fb4d8", edge = st.edge || "#6a7ab0", rim = st.rim || "#ffffff", id = uid("pm"), tw = n3(1.2 / (k * ZK));
  return `<g transform="rotate(${st.ang || 0})"><g transform="translate(0.9,0.9)">${sil(rim)}</g>` +
    `<g stroke="${INK}" stroke-opacity="0.45" stroke-width="${tw}" stroke-linejoin="round">${sil(edge)}</g>` +
    `<mask id="${id}" maskUnits="userSpaceOnUse" x="-30" y="-45" width="60" height="55">${sil("#fff")}</mask><g mask="url(#${id})"><g transform="translate(1.5,1.4)">${sil(shade)}</g></g>` +
    `<path d="${creases}" fill="none" stroke="${edge}" stroke-width="${n3(2 / (k * ZK))}" stroke-opacity="0.9" stroke-linecap="round"/></g>`;
}
export function goosePrint(x = 0, y = 0, k = 6, st = {}) {
  const sil = (c) => gooseStamp(c, null, k);
  return P(x, y, k, dent(sil, `M0,-6 L${n3(TIP.l[0] * 0.8)},${n3(TIP.l[1] * 0.8)} M0,-6 L0,-24 M0,-6 L${n3(TIP.r[0] * 0.8)},${n3(TIP.r[1] * 0.8)}`, k, st));
}
// her LEFT foot, the shoe print (toes up = -y, sole 19 x 9, heel 6 x 7). Same pressed style.
export function shoePrint(x = 0, y = 0, k = 6, st = {}) {
  return P(x, y, k, dent((c) => shoeStamp(c), "M-2.4,-11 L2.4,-11", k, st));
}

// the foot SHADOWS cut into the pale moon band under the door. origin = band bottom, centre; band w cm x gap cm.
// The webbed foot (her RIGHT foot, screen-LEFT) and the shoe (screen-right) keep their true stamp shapes (three toes + web scallops, sole + heel) AT the
// band end next to the door rail; only the leg/heel part is stretched out along the light of the low hall moon (the tail, up to ~90 cm on the boards).
// st { off px (both slide by this many set px), gap cm (14), w cm (100), spill 0|1 (floor fan + the tails), stretch (2.6), shadows 0|1, light name }
export function footShadows(x = 0, y = 0, k = 3.5, st = {}) {
  const L = LIGHT[st.light] || LIGHT.moonBed, g = st.gap ?? 14, w = st.w ?? 100, off = (st.off || 0) / k, id = uid("fs"), stretch = st.stretch ?? 2.6;
  let s = `<clipPath id="${id}"><rect x="${-w / 2}" y="${-g}" width="${w}" height="${g}"/></clipPath>`;
  s += rect(-w / 2 - 4, -g - 6, w + 8, 6, OBJ.door, pk(k, 2.2)) + rect(-w / 2 - 4, -g - 2.4, w + 8, 2.4, OBJ.doorS);   // the door's bottom rail
  s += rect(-w / 2, -g, w, g, L.band) + rect(-w / 2, -g, w, 3, "#d4e2ff", `opacity="0.7"`);
  if (st.shadows !== false) s += `<g clip-path="url(#${id})"><g transform="translate(${n(-w * 0.2 + off)},0) scale(1,${n3(g / 30)})">${gooseStamp(L.foot, null, k)}</g><g transform="translate(${n(w * 0.2 + off)},0) scale(1,${n3(g / 19)})">${shoeStamp(L.foot)}</g></g>`;
  if (st.spill) s += `<path d="M${-w / 2},0 L${w / 2},0 L${w / 2 + 14},${n(34 * stretch)} L${-w / 2 - 14},${n(34 * stretch)} Z" fill="url(#ppfan)" ${SCR}/>` + (st.shadows !== false ? tails(L.foot, -w * 0.2 + off, w * 0.2 + off, 0, 1, 1, 22 * stretch, 17 * stretch, 0.78) : "");
  return P(x, y, k, s);
}
// the stretched leg/heel tails: a tapering shadow from each heel (x cm, y) running toward the room; px or cm units follow kx, ky
function tails(col, gx, sx, y, kx, ky, lenG, lenS, a) {
  const tp = (cx, len, w0, w1) => `<path d="M${n(cx - w0 * kx / 2)},${n(y)} L${n(cx + w0 * kx / 2)},${n(y)} L${n(cx + w1 * kx / 2)},${n(y + len * ky)} L${n(cx - w1 * kx / 2)},${n(y + len * ky)} Z" fill="${col}"/>`;
  return `<g opacity="${a}">${tp(gx, lenG, 5, 2.2)}${tp(sx, lenS, 5.5, 2.4)}</g>`;
}
// the long shadows on the floor boards: origin = the door line on the floor, px sizes (kx px/cm across, ky px/cm along); heads are in the band
function floorShadows(L, x, y, kx, ky, off, stretch = 3, clip = "") {
  return `<g ${clip}>${tails(L.foot, x - 0.2 * 74 * kx + off, x + 0.2 * 74 * kx + off, y, kx, ky, 22 * stretch, 17 * stretch, 0.7)}</g>`;
}

// goose print in snow helper colours per light
const printCols = (L) => ({ shade: L.snowS, rim: L.snowRim });

// ================================================================ SET PARTS (set px)
export const CAM = {
  bedroom: { x: 530, y: 1090, z: 1.1 }, bedFloor: { x: 540, y: 960, z: 1 }, latch: { x: 590, y: 1160, z: 3.1 }, doorGap: { x: 585, y: 1190, z: 2.7 },
  leniBed: { x: 230, y: 1340, z: 1.9 }, seppBed: { x: 960, y: 1230, z: 2.2 },
  kitchen: { x: 540, y: 960, z: 1 }, sillOut: { x: 540, y: 960, z: 1 }, houseOut: { x: 540, y: 960, z: 1 },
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
  const a = -26 * lift;
  return `<path d="M${cx + 14},${cy - 18} L${cx + 26},${cy} L${cx + 14},${cy + 18} L${cx - 10},${cy + 8} L${cx - 10},${cy - 8} Z" fill="${OBJ.iron}" ${ik(2.4)}/>` +
    `<g transform="rotate(${n(a)} ${cx} ${cy})"><path d="M${cx - 62},${cy - 6} L${cx + 6},${cy - 7} L${cx + 6},${cy + 7} L${cx - 62},${cy + 4} Z" fill="${OBJ.iron}" ${ik(2.6)}/><path d="M${cx - 58},${cy - 3} L${cx + 2},${cy - 4}" stroke="${OBJ.ironHi}" stroke-width="${n3(2 / ZK)}" stroke-linecap="round"/><circle cx="${cx - 66}" cy="${cy}" r="9" fill="none" stroke="${INK}" stroke-width="${n3(8 / ZK)}"/><circle cx="${cx - 66}" cy="${cy}" r="9" fill="none" stroke="${OBJ.iron}" stroke-width="${n3(5 / ZK)}"/><path d="M${cx - 72},${cy - 3} q3,-5 8,-3" fill="none" stroke="${OBJ.ironHi}" stroke-width="${n3(1.6 / ZK)}"/></g>` +
    `<circle cx="${cx}" cy="${cy}" r="5" fill="${OBJ.ironHi}" ${ik(1.8)}/>` + [[cx + 14, cy - 12], [cx + 14, cy + 12], [cx - 4, cy]].map(([a1, b1]) => `<circle cx="${a1}" cy="${b1}" r="3" fill="${OBJ.ironHi}"/>`).join("") +
    `<path d="M${cx - 86},${cy + 14} L${cx - 40},${cy + 14} L${cx - 46},${cy + 26} L${cx - 80},${cy + 26} Z" fill="${OBJ.iron}" ${ik(2)}/>`;   // the keeper
}

// ================================================================ S1 BEDROOM (night)
// st { door 0..1 (0 shut, 0.45 = a hand wide), latch 0..1, window 0..1, puff 0..1, light "moonBed"|"moonBedWindowOpen", footShadow px|null,
//      straw t|null, heartGlow 0..1 (default 0.5), hall 0|1, dim 0..1 (cool multiply grade, default 0; latch/doorGap use 0.4), flame t, bed 1|0 (quilts on), lenisBed 1|0 }
const DOOR = { x: 450, y: 880, w: 260, h: 549, gap: 14 };
export function bedroom(cam = CAM.bedroom, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const S = { door: 0, latch: 0, window: 0, puff: 0, light: "moonBed", footShadow: null, straw: null, heartGlow: 0.5, hall: 0, ...st }, L = LIGHT[S.light] || LIGHT.moonBed;
  const SL = (x) => 300 + x * 0.2;
  let s = full(L.wall);
  // ceiling under the roof: planks that follow the slope, a dark plate line where it meets the wall
  s += `<polygon points="-400,-400 1500,-400 1500,${n(SL(1500))} -400,${n(SL(-400))}" fill="${L.ceil}"/>`;
  for (let i = 0; i < 9; i++) { const o = i * 62; s += `<path d="M-400,${n(SL(-400) - o)} L1500,${n(SL(1500) - o)}" stroke="${mix(L.ceil, "#1a1328", 0.3)}" stroke-width="${n3(3 / ZK)}"/>`; }
  s += `<path d="M-400,${n(SL(-400))} L1500,${n(SL(1500))}" stroke="${L.beamS}" stroke-width="${n3(12 / ZK)}"/>`;
  // timber walls: log courses
  for (let i = 0, y = 290; y < 1500; y += 74, i++) {
    s += rect(-400, y, 1900, 74, mix(L.wallS, L.wall, 0.4 + hash(31 + i) * 0.6)) + `<path d="M-400,${y} L1500,${y + jit(i, 2)}" stroke="${L.wallS}" stroke-width="${n3(4 / ZK)}"/><path d="M-400,${y + 6} L1500,${y + 6}" stroke="${L.wallLit}" stroke-width="${n3(2.4 / ZK)}" opacity="0.55"/>`;
    for (let j = 0; j < 3; j++) s += `<path d="M${n(-300 + hash(i * 5 + j) * 1700)},${y + 24} q40,${n(jit(i + j, 5))} ${n(70 + hash(j + i) * 60)},0" stroke="${L.wallS}" stroke-width="${n3(2 / ZK)}" fill="none" opacity="0.7"/>`;
  }
  // the moonlit wall behind Perchta's path (hall light): clearly lighter/bluer than her dark teal dress. A hand-cut patch.
  { const lid = uid("lw"), poly2 = [[360, 850], [600, 842], [880, 850], [1060, 880], [1100, 1510], [340, 1510]];
    s += `<clipPath id="${lid}"><polygon points="${poly2.map(pt).join(" ")}"/></clipPath><g clip-path="url(#${lid})">${rect(300, 650, 900, 900, L.wallLit)}` + Array.from({ length: 12 }, (_, i) => { const y = 290 + (i + 5) * 74; return `<path d="M300,${y} L1200,${y}" stroke="#6a7cb4" stroke-width="${n3(4 / ZK)}"/>`; }).join("") + `</g>`; }
  // beams B (high) and A (low, Perchta must bend under it)
  const beam = (y0, y1, hang) => rect(-400, y0, 1900, y1 - y0, L.beam, ik(3)) + rect(-400, y1 - 16, 1900, 16, L.beamS) + `<path d="M-400,${y0 + 8} L1500,${y0 + 8}" stroke="${L.beamL}" stroke-width="${n3(4 / ZK)}"/>` +
    Array.from({ length: 9 }, (_, i) => `<path d="M${n(-300 + i * 220 + jit(y0 + i, 40))},${y0 + 14} q30,${n(jit(i + y0, 6))} 80,0" stroke="${L.beamS}" stroke-width="${n3(2.2 / ZK)}" fill="none"/>`).join("") +
    `<circle cx="-20" cy="${(y0 + y1) / 2}" r="${n((y1 - y0) * 0.16)}" fill="${L.beamL}" ${ik(2)}/><circle cx="1060" cy="${(y0 + y1) / 2}" r="${n((y1 - y0) * 0.16)}" fill="${L.beamL}" ${ik(2)}/>`;
  s += beam(560, 630) + `<rect x="-400" y="630" width="1900" height="50" fill="${L.beamS}" opacity="0.28"/>`;
  s += beam(760, 834) + `<rect x="-400" y="834" width="1900" height="46" fill="${L.beamS}" opacity="0.3"/>`;
  // a bunch of dried herbs hangs from the high beam (a detail out of love)
  s += `<path d="M300,630 L300,668" stroke="${INK}" stroke-width="${n3(3 / ZK)}"/>` + [[-12, 0], [0, 6], [12, 0], [-6, 12], [7, 12]].map(([a, b], i) => `<path d="M${300 + a * 0.4},668 q${a},${34 + b} ${a * 1.2},${60 + b}" fill="none" stroke="${["#6a9a4a", "#8aaa5a", "#5a8a5a", "#9aa85a", "#6a9a4a"][i]}" stroke-width="${n3(6 / ZK)}" stroke-linecap="round"/>`).join("") + `<circle cx="294" cy="728" r="4" fill="#cfa0e0"/><circle cx="310" cy="722" r="4" fill="#cfa0e0"/>`;
  s += `<g transform="translate(255,960)"><path d="M0,-70 L0,70 M-38,-30 L38,-30" stroke="${INK}" stroke-width="${n3(22 / ZK)}" stroke-linecap="square"/><path d="M0,-70 L0,70 M-38,-30 L38,-30" stroke="#7a4a30" stroke-width="${n3(16 / ZK)}" stroke-linecap="square"/><path d="M-3,-24 L-3,50" stroke="#a06a3a" stroke-width="${n3(4 / ZK)}"/><circle cx="0" cy="-30" r="9" fill="#d6a870" ${ik(2)}/><path d="M-12,-30 q-4,50 6,92 M12,-30 q4,50 -6,92" fill="none" stroke="#c9a24a" stroke-width="${n3(3 / ZK)}" stroke-dasharray="5 5"/></g>`;
  // the hall behind the door (visible when the door is open)
  const D = DOOR, a = clamp(S.door) * 1.15, open = S.door > 0.02;
  if (open) {
    s += rect(D.x, D.y, D.w, D.h + D.gap * 3.5, "#8f9bd0") + rect(D.x, D.y + D.h - 70, D.w, 140, L.band);
    s += rect(D.x + 70, D.y + 120, 120, 250, "#d4e2ff", `opacity="0.55"`) + `<path d="M${D.x + 130},${D.y + 120} v250 M${D.x + 70},${D.y + 245} h120" stroke="#8fa6d8" stroke-width="${n3(6 / ZK)}"/>`;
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
    g += `<g transform="translate(${n(hc[0])},${n(hc[1])}) scale(${n(Math.cos(a) * 0.98 + 0.02)},1)"><path d="${heartPath(0, 0, 30)}" fill="#8fa6d8" ${ik(2.6)}/><path d="${heartPath(2, 3, 20)}" fill="#cfe0ff" opacity="${op(0.35 + 0.65 * S.heartGlow)}"/></g>`;
    g += `<g ${SCR}><path d="${heartPath(hc[0], hc[1], 56)}" fill="#8fb4ff" opacity="${op(S.heartGlow * 0.38)}" transform="translate(0,0)"/></g>`;
    // wear: bare wood by the latch + the kick rail, placed by hand
    g += `<path d="M${pt(q(0.62, 0.5))} q10,-20 34,-10 q10,24 -6,40 q-24,0 -28,-30 Z" fill="#6a9a8a" opacity="0.5"/>` + `<path d="M${pt(q(0.2, 0.9))} L${pt(q(0.8, 0.9))} L${pt(q(0.8, 1))} L${pt(q(0.2, 1))} Z" fill="${OBJ.door}" stroke="${L.woodS}" stroke-width="0" opacity="0.0"/>`;
    g += `<path d="M${pt(q(0.14, 0.95))} L${pt(q(0.86, 0.95))}" stroke="#7aa090" stroke-width="${n3(5 / ZK)}" opacity="0.55" stroke-linecap="round"/>`;
    const lp = q(0.72, 0.41);
    g += latchIron(Math.round(lp[0]), Math.round(lp[1]), clamp(S.latch));
    // hinges
    for (const v of [0.14, 0.82]) { const hp = q(0, v); g += `<path d="M${n(hp[0])},${n(hp[1] - 9)} L${n(hp[0] + 56 * Math.cos(a))},${n(hp[1] - 5)} L${n(hp[0] + 56 * Math.cos(a))},${n(hp[1] + 5)} L${n(hp[0])},${n(hp[1] + 9)} Z" fill="${OBJ.iron}" ${ik(2)}/>`; }
    if (a > 0.05) g += `<polygon points="${n(x2)},${n(top2)} ${n(x2 + 10)},${n(top2 + 3)} ${n(x2 + 10)},${n(bot2 - 3)} ${n(x2)},${n(bot2)}" fill="${OBJ.doorS}" ${ik(2)}/>`;
    return g;
  };
  s += slabSvg();
  // the bottom gap with the pale moon band + foot shadows cut into it (shut door only), the slab's rail sits on it
  if (!open) s += footShadows(D.x + D.w / 2, D.y + D.h + D.gap * 3.5, 3.5, { w: D.w / 3.5, gap: D.gap, light: S.light, off: S.footShadow ?? 0, shadows: S.footShadow != null, spill: 0, stretch: 2.9 });
  // shelf + holy lamp in the corner nook between the door and the window
  s += holyLamp(782, 1008, 2.6, { t: S.flame ?? t });
  // Sepp's window (inside), the carved horse on the sill
  s += windowPanes(895, 1130, 3.3, { open: S.window, puff: S.puff, sky: "night", t });
  s += horse(866, 1132, 0.62);
  s += `<path d="M940,1128 q8,-8 16,0" fill="none" stroke="#c9a24a" stroke-width="${n3(3 / ZK)}"/>`;
  // ---- floor (back strip), rug
  s += floorBoards(L, 1500, 2300, 11);
  s += `<ellipse cx="640" cy="1700" rx="360" ry="64" fill="#5a4a9a" ${ik(2.6)}/>` + [0.82, 0.6, 0.38].map((u, i) => `<ellipse cx="640" cy="1700" rx="${n(360 * u)}" ry="${n(64 * u)}" fill="none" stroke="${["#e8d8b0", "#8fd0d8", "#e8d8b0"][i]}" stroke-width="${n3(6 / ZK)}" stroke-dasharray="${i % 2 ? "26 12" : "none"}"/>`).join("");
  s += `<path d="M450,1500 L710,1500" stroke="${INK}" stroke-width="0"/>`;
  // the door's bottom gap throws a pale fan on the floorboards
  if (!open) s += `<path d="M${D.x + 6},${D.y + D.h + D.gap * 3.5} L${D.x + D.w - 6},${D.y + D.h + D.gap * 3.5} L${D.x + D.w + 90},1640 L${D.x - 90},1640 Z" fill="url(#ppfan)" ${SCR}/>`;
  else s += `<path d="M${n(x2)},${D.y + D.h + 40} L${D.x + D.w},${D.y + D.h + 40} L${D.x + D.w + 120},1700 L${D.x - 40},1700 Z" fill="url(#ppfan)" ${SCR}/>`;
  if (!open && S.footShadow != null) { const fcl = uid("fc"); s += `<clipPath id="${fcl}"><path d="M${D.x + 6},${D.y + D.h + D.gap * 3.5} L${D.x + D.w - 6},${D.y + D.h + D.gap * 3.5} L${D.x + D.w + 130},1900 L${D.x - 130},1900 Z"/></clipPath>` + floorShadows(L, D.x + D.w / 2, D.y + D.h + D.gap * 3.5, 3.6, 3.6, S.footShadow, 2.9, `clip-path="url(#${fcl})"`); }
  if (S.straw != null) s += strawBits(D.x + D.w / 2, 1520, 3.5, { t: S.straw, mode: "drift", n: 16, spread: 60 });
  // ---- Sepp's bed against the right wall, head under the window
  const sq = quiltPattern("sq", 22, OBJ.sepp, OBJ.seppC), sqId = "sq";
  const SB = `translate(1010,1500) scale(0.62) translate(-1248,-1500)`;
  s += `<defs>${sq}</defs><g transform="${SB}">`;
  s += rect(1118, 1050, 130, 450, L.wood, ik(2.8)) + path("M1118,1050 Q1182,1012 1248,1050 Z", L.woodS, ik(2.4)) + `<path d="M1150,1120 L1220,1120 M1150,1170 L1220,1170" stroke="${L.woodS}" stroke-width="${n3(3 / ZK)}"/>`;
  s += rect(770, 1380, 360, 120, L.wood, ik(2.8)) + `<path d="M790,1400 L1110,1400" stroke="${L.woodS}" stroke-width="${n3(3 / ZK)}"/>` + heartCutBed(950, 1448, 22, L);
  const quiltD = "M780,1396 C782,1300 830,1262 900,1246 C960,1196 1040,1198 1100,1232 L1124,1250 L1124,1396 Z";
  s += `<ellipse cx="1050" cy="1226" rx="76" ry="34" fill="#f3e6dc" ${ik(2.6)}/><path d="M996,1230 Q1050,1250 1104,1228" fill="none" stroke="#d8c8bc" stroke-width="${n3(3 / ZK)}"/>`;
  s += `<path d="${quiltD}" fill="url(#${sqId})" ${ik(3)}/>` + `<path d="M820,1396 C830,1330 880,1300 930,1290 C990,1288 1040,1306 1090,1396 Z" fill="${OBJ.seppS}" opacity="0.28"/>` + `<path d="M786,1390 Q900,1346 1120,1388" fill="none" stroke="${OBJ.seppS}" stroke-width="${n3(5 / ZK)}" opacity="0.6"/>`;
  s += `<ellipse cx="960" cy="1240" rx="52" ry="20" fill="${OBJ.seppS}" opacity="0.35"/>`;
  s += `</g>`;
  // clogs under the bed edge
  s += [[700, 1496, 1], [760, 1500, -1]].map(([cx, cy, d]) => `<path d="M${cx - 26 * d},${cy} Q${cx - 26 * d},${cy - 20} ${cx - 6 * d},${cy - 22} L${cx + 14 * d},${cy - 14} Q${cx + 28 * d},${cy - 6} ${cx + 26 * d},${cy} Z" fill="#a0683a" ${ik(2.2)}/>`).join("");
  // ---- Leni's box bed, foreground left
  const lq = quiltPattern("lq", 34, OBJ.leni, OBJ.leniC);
  s += `<defs>${lq}</defs>`;
  s += rect(-80, 1560, 560, 280, L.wood, ik(3)) + rect(-80, 1560, 560, 24, L.woodS, ik(2.4));
  s += `<path d="M-60,1650 H460 M-60,1760 H460" stroke="${L.woodS}" stroke-width="${n3(3 / ZK)}"/>` + rect(40, 1668, 380, 80, L.woodS, ik(2.4)) + `<path d="${heartPath(230, 1708, 40)}" fill="#1c2a4a" ${ik(2.6)}/>` + `<path d="${heartPath(230, 1708, 40)}" fill="none" stroke="#8fa6d8" stroke-width="${n3(3 / ZK)}" opacity="0.5" transform="translate(0,3)"/>`;
  s += rect(-70, 910, 120, 930, L.wood, ik(3)) + path("M-70,910 Q-10,860 50,910 Z", L.woodS, ik(2.6)) + `<circle cx="-10" cy="880" r="26" fill="${L.wood}" ${ik(2.6)}/><path d="M-60,1000 L40,1000 M-60,1060 L40,1060" stroke="${L.woodS}" stroke-width="${n3(3 / ZK)}"/>`;
  s += rect(398, 1290, 80, 560, L.wood, ik(3)) + `<circle cx="438" cy="1276" r="18" fill="${L.wood}" ${ik(2.4)}/>`;
  { const pd = "M52,1342 C48,1290 118,1258 220,1262 C322,1258 392,1290 388,1342 C392,1392 322,1404 220,1402 C118,1404 48,1392 52,1342 Z";
    s += path(pd, "#e8e4f0", ik(3)) + path("M300,1270 C360,1284 392,1310 388,1342 C392,1392 322,1404 220,1402 C290,1390 330,1340 300,1270 Z", "#a8a4c8") +
      cut(190, 1330, 96, 30, 14, "#a8a4c8", `opacity="0.55"`, 10, 0.1) +   // the soft dent where her head lies
      `<path d="M96,1304 q30,-14 70,-12 M262,1292 q40,6 76,26 M110,1372 q60,22 120,20" fill="none" stroke="#a8a4c8" stroke-width="${n3(3 / ZK)}" stroke-linecap="round"/>` +
      `<path d="M70,1342 C68,1304 126,1276 220,1280 C314,1276 372,1304 370,1342 C372,1380 314,1390 220,1388 C126,1390 68,1380 70,1342 Z" fill="none" stroke="#8a8ac8" stroke-width="${n3(3 / ZK)}" stroke-dasharray="9 7"/>` +
      Array.from({ length: 5 }, (_, q) => `<g transform="translate(${96 + q * 62},${1374 + (q % 2) * -8})"><circle r="4" fill="#3a4aa8"/><path d="M-9,0 h18 M0,-9 v18" stroke="#8a8ac8" stroke-width="${n3(2 / ZK)}"/></g>`).join("") + `</g>`.slice(0, 0); }
  s += path("M50,1500 C40,1420 120,1392 200,1394 C300,1386 380,1388 440,1450 L446,1640 L50,1640 Z", `url(#lq)`, ik(3.2));
  s += path("M60,1500 C120,1440 220,1470 300,1500 L330,1640 L60,1640 Z", OBJ.leniS, `opacity="0.3"`) + `<path d="M64,1470 Q230,1420 440,1470" fill="none" stroke="${OBJ.leniS}" stroke-width="${n3(7 / ZK)}" opacity="0.55"/>`;
  s += path("M50,1640 Q150,1668 250,1640 T446,1640 L446,1624 L50,1624 Z", OBJ.leni, ik(2.6)) + `<path d="M50,1640 Q150,1668 250,1640 T446,1640" fill="none" stroke="${OBJ.leniS}" stroke-width="${n3(5 / ZK)}"/>`;
  // the nightcap hangs from Leni's bedpost knob (a detail out of love)
  s += `<path d="M-10,906 L-10,938" stroke="${INK}" stroke-width="${n3(3 / ZK)}"/><path d="M-34,938 Q-10,930 14,938 Q22,1010 -4,1056 Q-30,1004 -34,938 Z" fill="${OBJ.leniC}" ${ik(2.6)}/><path d="M-30,952 Q-10,962 18,950 M-26,982 Q-6,992 18,980" stroke="${OBJ.leni}" stroke-width="${n3(9 / ZK)}" fill="none" opacity="0.9"/><circle cx="-4" cy="1060" r="10" fill="${OBJ.leniC}" ${ik(2.2)}/>`;
  // ---- LIGHT: painted blobs, screen blend. moon patch (four panes, crisp) across Sepp's quilt
  const clipId = uid("mq");
  s += `<clipPath id="${clipId}"><g transform="${SB}"><path d="${quiltD}"/><ellipse cx="1050" cy="1226" rx="76" ry="34"/></g></clipPath>`;
  const panes = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => { const x0 = 760 + i * 74 + j * 26, y0 = 1236 + j * 74, w = 62, h = 66, sh = 0.3; return [[x0 + h * sh, y0], [x0 + w + h * sh, y0], [x0 + w, y0 + h], [x0, y0 + h]]; });
  s += `<g clip-path="url(#${clipId})"><g transform="${SB}"><rect x="700" y="1150" width="500" height="300" fill="#2a3a88" opacity="0.42" ${MUL}/>` + panes.map((p) => poly(p, `url(#${sqId})`, "")).join("") + panes.map((p) => poly(p, L.moon, `opacity="0.5" ${SCR}`)).join("") + panes.map((p) => `<polygon points="${p.map(pt).join(" ")}" fill="none" stroke="#e8f2ff" stroke-width="${n3(2.5 / ZK / 0.62)}" opacity="0.85"/>`).join("") + `</g></g>`;
  // a pale square of moon on the wall under the window sill, and a stripe of floor light by the bed
  s += poly([[810, 1160], [980, 1160], [968, 1196], [822, 1196]], L.moon, `opacity="0.12" ${SCR}`);
  // the ONE warm source: the red glass lamp, pool ~250 px, 5-stop radial + flat blobs
  const lampLit = 1;
  s += `<circle cx="782" cy="1000" r="230" fill="url(#ppred)" ${SCR} opacity="${op(0.9 * lampLit)}"/>`;
  s += `<circle cx="782" cy="1000" r="110" fill="url(#ppred)" ${SCR} opacity="0.7"/>`;
  // window open: an extra cold blue wash from the window (the LIGHT state names how strong)
  const wa = (L.washA || 0) * clamp(S.window * 1.4);
  if (wa > 0) s += `<circle cx="895" cy="1060" r="600" fill="url(#ppcold)" ${SCR} opacity="${op(wa * 1.6)}"/>` + `<polygon points="810,1040 980,1040 700,1700 380,1700" fill="${L.wash}" opacity="${op(wa * 0.55)}" ${SCR}/>` + lightBlobs(900, 1180, [300, 200, 110], L.wash, [wa * 0.28, wa * 0.3, wa * 0.3], 91, 0.9);
  if (S.dim) s += full("#4a58a0", `opacity="${op(S.dim)}" ${MUL}`);   // a cooler, dimmer grade for the tight closes (keeps their mean luminance in the 25-40 % band)
  const slots = {
    leniPillow: { x: 200, y: 1330, k: 7, rot: -78, note: "Leni lying, head on the pillow, eyes over the quilt edge" },
    seppPillow: { x: 887, y: 1330, k: 3.6, rot: -78, note: "Sepp lying, round belly under the quilt at (930,1230)" },
    perchta: { x: 620, y: 1505, k: 3.6, bent: 1, note: "Perchta standing in the room, bent under beam A (underside y 834 = 185 cm); feet on the floor" },
    doorHall: { x: 580, y: 1500, k: 3.6, note: "Perchta in the hall behind the door (visible only through the crack)" },
  };
  return { svg: frame(cam, s), slots, screen: Object.fromEntries(Object.entries(slots).map(([k2, v]) => [k2, camPt(cam, v)])) };
}
function heartCutBed(cx, cy, r, L) { return `<path d="${heartPath(cx, cy, r)}" fill="${L.woodS}" ${ik(2.2)}/>`; }
export const latch = (cam = CAM.latch, t = 0, st = {}) => bedroom(cam, t, { door: 0, latch: 0.6, heartGlow: 0.9, dim: 0.4, ...st });
export const doorGap = (cam = CAM.doorGap, t = 0, st = {}) => bedroom(cam, t, { door: 0.45, latch: 1, heartGlow: 0.5, hall: 1, dim: 0.4, ...st });

// ================================================================ S1a FLOOR AT THE DOOR (shot 2, camera 20 cm above the boards)
// st { footShadow px (shadows slide; default 0), straw t (drift seconds, default t), light, shadows 0|1 }
export function bedFloor(cam = CAM.bedFloor, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const S = { footShadow: 0, straw: t, light: "moonBed", shadows: 1, ...st }, L = LIGHT[S.light] || LIGHT.moonBed;
  const VP = { x: 540, y: 560 }, K = 12.5, BY = 790;
  let s = full(L.wall);
  // walls either side of the door (timber courses), a skirting board
  for (let i = 0, y = -40; y < BY; y += 96, i++) s += rect(-100, y, 1300, 96, mix(L.wall, L.wallLit, hash(7 + i) * 0.5)) + `<path d="M-100,${y} L1200,${y}" stroke="${L.wallS}" stroke-width="${n3(4 / ZK)}"/>`;
  s += rect(-100, BY - 60, 1300, 60, L.woodS, ik(2.6));
  // door frame + slab (planks, lower panel, wear)
  const x0 = 540 - 74 / 2 * K, x1 = 540 + 74 / 2 * K;
  s += rect(x0 - 46, -20, x1 - x0 + 92, BY + 20, L.wood, ik(3));
  s += rect(x0, -20, x1 - x0, 560, OBJ.door, ik(3));
  for (let i = 1; i < 5; i++) s += `<path d="M${n(lerp(x0, x1, i / 5))},-20 L${n(lerp(x0, x1, i / 5))},560" stroke="${OBJ.doorS}" stroke-width="${n3(4 / ZK)}"/>`;
  s += rect(x0 + 60, 120, x1 - x0 - 120, 380, OBJ.doorS, ik(2.6)) + rect(x0 + 84, 144, x1 - x0 - 168, 332, OBJ.door, ik(2.2));
  s += `<path d="M${x0 + 100},170 L${x0 + 100},440 M${x1 - 100},170 L${x1 - 100},440" stroke="${OBJ.doorS}" stroke-width="${n3(2 / ZK)}" opacity="0.5"/>`;
  s += `<path d="M${n(x0 + 20)},500 q60,-26 140,-4 M${n(x1 - 220)},516 q80,-20 190,-6" fill="none" stroke="#7aa090" stroke-width="${n3(10 / ZK)}" stroke-linecap="round" opacity="0.5"/>`;   // kick wear, placed by hand
  // floorboards in perspective from the door band toward the camera
  s += rect(-100, BY, 1300, 1200, L.floor);
  const lines = []; for (let i = -9; i <= 9; i++) lines.push([VP.x + i * 36, BY, VP.x + i * 250, 1960]);
  for (let i = 0; i < lines.length - 1; i++) { const a = lines[i], b = lines[i + 1]; s += poly([[a[0], a[1]], [b[0], b[1]], [b[2], b[3]], [a[2], a[3]]], mix(L.floor, L.floorS, hash(40 + i) * 0.55), `stroke="${L.floorS}" stroke-width="${n3(4 / ZK)}"`); }
  for (let j = 1, y = BY; y < 1960; j++) { y += 36 * Math.pow(1.34, j - 1); const u = (y - BY) / (1960 - BY); const xl = lerp(VP.x - 9 * 36, VP.x - 9 * 250, u), xr = lerp(VP.x + 9 * 36, VP.x + 9 * 250, u); s += `<path d="M${n(xl)},${n(y)} L${n(xr)},${n(y)}" stroke="${L.floorS}" stroke-width="${n3(3 / ZK)}" opacity="0.5"/>`; }
  for (let i = 0; i < 6; i++) { const y = BY + 160 + i * 150 + hash(i) * 40, u = (y - BY) / (1960 - BY), x = 540 + (hash(i * 3 + 2) - 0.5) * 2 * lerp(300, 1600, u) * 0.45; s += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(16 + u * 50)}" ry="${n(6 + u * 14)}" fill="${L.floorS}" opacity="0.8"/><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(9 + u * 30)}" ry="${n(3 + u * 8)}" fill="none" stroke="${L.floorL}" stroke-width="${n3(2 / ZK)}"/>`; }
  // the pale fan on the floor + the foot shadows, long and sliding
  const fan = `M${x0 + 20},${BY} L${x1 - 20},${BY} L${x1 + 260},1560 L${x0 - 260},1560 Z`, fid = uid("ff");
  s += `<clipPath id="${fid}"><path d="${fan}"/></clipPath><path d="${fan}" fill="url(#ppfan)" ${SCR}/>`;
  if (S.shadows) s += floorShadows(L, 540, BY, K, K * 0.34, S.footShadow || 0, 3, `clip-path="url(#${fid})"`);
  // the band itself (door gap), the shadows cut into it
  s += footShadows(540, BY, K, { w: 74, gap: 14, light: S.light, off: S.footShadow || 0, shadows: !!S.shadows });
  s += `<path d="M20,${BY - 4} q0,-46 42,-46 q42,0 42,46 Z" fill="#14122a" ${ik(2.4)}/><path d="M32,${BY - 4} q4,-18 20,-20" stroke="#8fa6d8" stroke-width="${n3(3 / ZK)}" fill="none" opacity="0.6"/>`;   // a mouse hole in the skirting
  s += `<ellipse cx="190" cy="1240" rx="30" ry="9" fill="#1a1a44" opacity="0.8"/><ellipse cx="190" cy="1240" rx="30" ry="9" fill="none" stroke="#8fa6d8" stroke-width="${n3(3 / ZK)}" opacity="0.8"/><circle cx="880" cy="1180" r="12" fill="#e8d8b0" ${ik(2)}/><circle cx="876" cy="1178" r="2" fill="${INK}"/><circle cx="884" cy="1178" r="2" fill="${INK}"/>`;   // a knot hole that lets the moon through; a lost button
  s += strawBits(540, BY + 90, K, { t: S.straw, mode: "drift", n: 16, spread: 66, len: 8 });
  const slots = { footBand: { x: 540, y: BY, k: K, note: "the band: shoe centre x=-24 cm, goose foot x=+16 cm from x=540; both slide by st.footShadow px" } };
  return { svg: frame(cam, s), slots };
}

// ================================================================ S2 / S4 KITCHEN (Stube)
// st { light "stoveEve"|"sunMorning", sillBowl "full"|"half"|"clean"|null, prints 0..1, tableBowl state|null, flame t, steam 0..1, pot 1|0 }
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
  if (pr > 0) for (let i = 0; i < 7; i++) { const u = i / 6; if (i / 6 > pr + 0.001) break; const k2 = lerp(0.3, 1.25, u * u), px = lerp(x + w * 0.26, x + w * 0.5, u) + (i % 2 ? 1 : -1) * 7 * k2 * 3, py = lerp(yy + 74, y + h - 30, Math.pow(u, 1.1)); s += goosePrint(px, py, k2, { ang: 8 - i * 3, shade: "#8a7ab8", edge: "#5a4a90", rim: "#ffffff" }); }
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
  s += planksV(-200, 1500, 1130, FLR, 70, "#6a4030", "#4a2a20", 17) + rect(-200, 1120, 1700, 20, "#4a2a20", ik(2.4)) + `<path d="M-200,1120 L1500,1120" stroke="${L.wallLit}" stroke-width="${n3(2 / ZK)}" opacity="0.6"/>`;
  // ceiling beam + joists
  s += rect(-200, -200, 1700, 440, L.ceil) + rect(-200, 190, 1700, 70, L.beam, ik(3)) + rect(-200, 250, 1700, 14, L.beamS) + Array.from({ length: 9 }, (_, i) => `<path d="M${-100 + i * 160},-200 L${-100 + i * 160},190" stroke="${L.beamS}" stroke-width="${n3(5 / ZK)}"/>`).join("");
  // the window: dusk or snow glare outside, wood frame, four panes, outside sill
  const WX = 640, WY = 560, WW = 260, WH = 400;
  s += rect(WX - 34, WY - 34, WW + 68, WH + 68, L.beam, ik(3)) + dusk(WX, WY, WW, WH, L, S, t);
  s += `<rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="none" stroke="${L.beamL}" stroke-width="${n3(14 / ZK)}"/><path d="M${WX + WW / 2},${WY} v${WH} M${WX},${WY + WH * 0.48} h${WW}" stroke="${L.beamL}" stroke-width="${n3(12 / ZK)}"/><path d="M${WX + WW / 2 + 12},${WY + WH * 0.48 + 22} l0,34" stroke="${INK}" stroke-width="${n3(4 / ZK)}"/>`;
  s += `<rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="none" stroke="${INK}" stroke-width="${n3(2.4 / ZK)}"/><path d="M${WX + 20},${WY + 40} l40,-14 M${WX + 150},${WY + 330} l50,-24" stroke="#fff" stroke-width="${n3(3 / ZK)}" opacity="0.4" stroke-linecap="round"/>`;
  s += path(`M${WX - 46},${WY + WH + 34} L${WX + WW + 46},${WY + WH + 34} L${WX + WW + 20},${WY + WH + 4} L${WX - 20},${WY + WH + 4} Z`, L.beamL, ik(2.4)) + rect(WX - 46, WY + WH + 34, WW + 92, 16, L.beam, ik(2.4));
  // the bowl on the OUTSIDE sill (shot 8) sits on a snow cap
  if (S.sillBowl) { s += path(`M${WX + 10},${WY + WH + 2} Q${WX + 60},${WY + WH - 22} ${WX + 120},${WY + WH - 10} Q${WX + 190},${WY + WH - 28} ${WX + WW - 10},${WY + WH + 2} Z`, "#f4f8ff", `stroke="${INK}" stroke-width="${n3(2 / ZK)}" stroke-opacity="0.5"`); s += bowl(WX + WW * 0.5, WY + WH - 6, 2.7, { state: S.sillBowl }); }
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
  s += `<g transform="translate(-70,0)">` + rect(SX + 90, 1320, 110, 96, OBJ.iron, ik(3)) + `<rect x="${SX + 102}" y="1332" width="86" height="72" fill="${L.warm}" stroke="${INK}" stroke-width="${n3(2 / ZK)}" opacity="${op(S.light === "sunMorning" ? 0.55 : 1)}"/><path d="M${SX + 120},1404 Q${SX + 126},${n(1404 - 36 * ff)} ${SX + 145},${n(1404 - 50 * ff)} Q${SX + 160},${n(1404 - 30 * ff)} ${SX + 170},1404 Z" fill="#ffd890"/><path d="M${SX + 132},1404 Q${SX + 142},${n(1404 - 24 * ff)} ${SX + 152},1404 Z" fill="#fff0c0"/><path d="M${SX + 102},1368 L${SX + 188},1368" stroke="${INK}" stroke-width="${n3(3 / ZK)}"/><circle cx="${SX + 194}" cy="1368" r="6" fill="${OBJ.ironHi}" ${ik(1.8)}/></g>`;
  s += `<path d="M${SX + 52},1034 q8,-16 22,-8 q10,-16 24,-4 q14,-4 18,14 q-18,22 -40,14 q-20,4 -24,-16 Z" fill="${L.stoveHi}" opacity="0.55"/>` + flowerTile(SX + 150, 1090, L) + flowerTile(SX + 240, 960, L);
  // stove bench (left) with a cat-scratched leg
  s += rect(-80, 1330, 230, 26, OBJ.pine, ik(2.8)) + rect(-80, 1356, 230, 14, OBJ.pineS, ik(2)) + rect(-60, 1370, 30, 100, OBJ.pineS, ik(2.6)) + rect(96, 1370, 30, 100, OBJ.pineS, ik(2.6)) + `<path d="M104,1388 l-3,40 M112,1384 l-2,46 M120,1390 l-3,36" stroke="${L.woodS}" stroke-width="${n3(3 / ZK)}" stroke-linecap="round"/><path d="M100,1392 l22,34" stroke="#d6a870" stroke-width="${n3(2 / ZK)}" opacity="0.8"/>`;
  s += `<path d="M20,612 L20,648 M520,612 L520,648" stroke="${INK}" stroke-width="${n3(6 / ZK)}"/><path d="M20,632 L520,632" stroke="${INK}" stroke-width="${n3(22 / ZK)}" stroke-linecap="round"/><path d="M20,632 L520,632" stroke="${OBJ.pine}" stroke-width="${n3(16 / ZK)}" stroke-linecap="round"/><path d="M20,626 L520,626" stroke="${OBJ.pineL}" stroke-width="${n3(3 / ZK)}"/>`;
  s += `<path d="M20,200 L20,626 M520,200 L520,626" stroke="${INK}" stroke-width="${n3(7 / ZK)}"/><path d="M20,200 L20,626 M520,200 L520,626" stroke="#c9a070" stroke-width="${n3(3 / ZK)}"/>`;
  s += sausageRing(360, 636, 4.1, { t, sway: 0.8 });
  // five separate smoked sausages hang from the pole on white string loops (curved, with a lit stripe and a tied end)
  for (const [hx, ln, cv, sd] of [[58, 112, 14, 1], [116, 134, -12, 2], [206, 104, 12, 3], [286, 126, -14, 4], [462, 118, 12, 5]]) {
    const sw = (sd % 2) * 3, d = `M${hx},664 C${hx + cv * 1.4},${664 + ln * 0.35} ${hx - cv},${664 + ln * 0.72} ${hx + cv * 0.6 + sw},${664 + ln}`;
    s += `<path d="M${hx - 9},648 q9,-26 18,0 q-9,10 -18,0 Z" fill="none" stroke="${OBJ.string}" stroke-width="${n3(4 / ZK)}"/><path d="M${hx},652 L${hx},668" stroke="${OBJ.string}" stroke-width="${n3(3 / ZK)}"/>` +
      `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n3(34 / ZK) }" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${OBJ.wurst}" stroke-width="${n3(28 / ZK)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${OBJ.wurstS}" stroke-width="${n3(8 / ZK)}" stroke-linecap="round" transform="translate(8,4)" opacity="0.8"/><path d="${d}" fill="none" stroke="#c0583e" stroke-width="${n3(5 / ZK)}" stroke-linecap="round" transform="translate(-7,0)"/>` +
      `<path d="M${hx + cv * 0.6 + sw},${664 + ln + 6} q4,14 -2,22" fill="none" stroke="${OBJ.string}" stroke-width="${n3(3 / ZK)}" stroke-linecap="round"/><path d="M${hx - 12},${664 + 6} h24" stroke="${OBJ.string}" stroke-width="${n3(4 / ZK)}"/>`;
  }
  // corner bench + the crucifix corner (Herrgottswinkel) on the right
  s += rect(940, 1320, 220, 24, OBJ.pine, ik(2.8)) + rect(940, 1344, 220, 126, OBJ.pineS, ik(2.8)) + `<path d="M960,1360 L1140,1360" stroke="${L.woodS}" stroke-width="${n3(3 / ZK)}"/>` + `<path d="${heartPath(1050, 1412, 20)}" fill="${L.woodS}" ${ik(2.2)}/>`;
  s += `<g transform="translate(1008,790)"><path d="M0,-60 L0,60 M-34,-24 L34,-24" stroke="${INK}" stroke-width="${n3(22 / ZK)}" stroke-linecap="square"/><path d="M0,-60 L0,60 M-34,-24 L34,-24" stroke="#7a4a30" stroke-width="${n3(15 / ZK)}" stroke-linecap="square"/><circle cx="0" cy="-26" r="9" fill="#d6a870" ${ik(1.8)}/></g>` + rect(930, 880, 150, 14, L.woodS, ik(2.4)) + `<path d="M960,880 q-4,-30 8,-44 M1000,880 q0,-30 -6,-50 M1040,880 q6,-26 20,-38" fill="none" stroke="#6a8a4a" stroke-width="${n3(5 / ZK)}" stroke-linecap="round"/><circle cx="968" cy="836" r="8" fill="#e8c25a"/><circle cx="1060" cy="842" r="8" fill="#d84a4a"/><circle cx="994" cy="830" r="7" fill="#f3e6dc"/>`;
  // floor + a runner rug
  s += floorBoards(L, FLR, 2300, 23);
  s += `<ellipse cx="660" cy="1730" rx="360" ry="62" fill="#4a7a6a" ${ik(2.6)}/>` + [0.8, 0.55].map((u, i) => `<ellipse cx="660" cy="1730" rx="${n(360 * u)}" ry="${n(62 * u)}" fill="none" stroke="${["#e8d8b0", "#d6a45a"][i]}" stroke-width="${n3(6 / ZK)}"/>`).join("");
  // the stool in front of the stove (Sepp sits here, shot 11)
  s += stool(362, 1570, 3.6, {});
  // the table: top, apron, turned legs, the things on it
  const TY = 1300;
  s += path(`M440,${TY} L840,${TY} L870,${TY + 36} L410,${TY + 36} Z`, OBJ.pineL, ik(2.8)) + rect(410, TY + 36, 460, 26, OBJ.pine, ik(2.8)) + rect(430, TY + 62, 420, 30, OBJ.pineS, ik(2.4)) + [440, 820].map((lx) => rect(lx - 14, TY + 92, 28, 290, OBJ.pineS, ik(2.6))).join("") + `<path d="M450,${TY + 18} L830,${TY + 18}" stroke="${OBJ.pine}" stroke-width="${n3(3 / ZK)}"/>`;
  s += `<path d="M426,${TY + 140} L454,${TY + 140} M806,${TY + 140} L834,${TY + 140}" stroke="${INK}" stroke-width="${n3(3 / ZK)}"/>`;
  if (S.pot) s += pot(520, TY + 22, 3.8, { t, steam: S.steam }) + ladle(570, TY + 22, 3.6, { rot: -38 });
  s += fishPlate(690, TY + 24, 3.4, {});
  s += `<g transform="translate(756,${TY + 26}) rotate(8)"><path d="M0,0 L34,0" stroke="${INK}" stroke-width="${n3(7 / ZK)}" stroke-linecap="round"/><path d="M0,0 L34,0" stroke="${OBJ.pine}" stroke-width="${n3(3.4 / ZK)}" stroke-linecap="round"/><ellipse cx="38" cy="0" rx="10" ry="6" fill="${OBJ.pine}" ${ik(2)}/></g><g transform="translate(748,${TY + 32}) rotate(-6)"><path d="M0,0 L30,0" stroke="${INK}" stroke-width="${n3(7 / ZK)}" stroke-linecap="round"/><path d="M0,0 L30,0" stroke="${OBJ.pineS}" stroke-width="${n3(3.4 / ZK)}" stroke-linecap="round"/><ellipse cx="34" cy="0" rx="9" ry="5.5" fill="${OBJ.pineS}" ${ik(2)}/></g>`;
  if (S.tableBowl) s += bowl(470, TY + 26, 3.8, { state: S.tableBowl });
  // oil lamp on the table
  if (S.light !== "sunMorning") s += `<g transform="translate(830,${TY + 18})"><path d="M-14,0 L14,0 L10,-8 L-10,-8 Z" fill="#c9a24a" ${ik(2.2)}/><path d="M-9,-8 L-12,-34 Q0,-44 12,-34 L9,-8 Z" fill="#ffe8b0" opacity="0.92" ${ik(2.2)}/><path d="M0,-9 Q-6,-22 0,-34 Q6,-22 0,-9 Z" fill="#ffb860"/><path d="M-6,-44 L6,-44 L9,-34 L-9,-34 Z" fill="#c9a24a" ${ik(1.8)}/></g>`;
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
    s += `<circle cx="830" cy="1280" r="260" fill="url(#ppwarm)" ${SCR} opacity="0.8"/>`;
    s += cut(750, 760, 220, 300, 61, "#b0408a", `opacity="0.12" ${SCR}`, 12, 0.15);   // dusk magenta spilling in the window
  }
  const slots = {
    mama: { x: 940, y: 1570, k: 3.6, note: "Mama at the table, right end; she stands or sits, feet at y=1570" },
    sepp: { x: 362, y: 1570, k: 3.6, seat: { x: 362, y: 1455 }, note: "Sepp on the stool in front of the stove's right half (stove fire door is on the left, nothing red/orange behind him); seat top y=1455; the sausage ring hangs at (360,634..770)" },
    seppTable: { x: 600, y: 1480, k: 3.6, note: "S4: Sepp at the table (centre, behind it)" },
  };
  return { svg: frame(cam, s), slots, screen: Object.fromEntries(Object.entries(slots).map(([k2, v]) => [k2, camPt(cam, v)])) };
}
function flowerTile(x, y, L) { return `<g transform="translate(${x},${y})">${Array.from({ length: 5 }, (_, i) => { const a = i / 5 * TAU; return `<ellipse cx="${n(Math.cos(a) * 9)}" cy="${n(Math.sin(a) * 9)}" rx="7" ry="4.4" fill="#f3e6dc" transform="rotate(${n(a * 57.3)} ${n(Math.cos(a) * 9)} ${n(Math.sin(a) * 9)})"/>`; }).join("")}<circle r="4.4" fill="#e8c25a"/></g>`; }

// ================================================================ S3 SILL OUTSIDE (shots 8 close, 9)
// st { light "dawnSill"|"duskSill" (shot 8), bowl "full"|"half"|"clean" (default "full"), night 3|7|11 (snow piles higher; default 3), print 0|1 (default 1 when clean),
//      printAng deg (default by night), bowlSnow 0|1 }
export function sillOut(cam = CAM.sillOut, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const S = { light: "dawnSill", bowl: "full", night: 3, bowlSnow: 0, ...st }; S.print = st.print ?? (S.bowl === "clean" ? 1 : 0);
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
  const bx = 470, by = SY - cap * 0.55;
  s += `<ellipse cx="${bx + 6}" cy="${by + 4}" rx="130" ry="22" fill="url(#ppsoft)"/>` + bowl(bx, by + 6, 21, { state: S.bowl, snow: S.bowlSnow, tilt: S.bowl === "clean" ? 0.7 : S.bowl === "half" ? 0.5 : 0.2 });
  if (S.print) s += goosePrint(WX + WW - 120, SY - cap * 0.3, 5.2, { ang, shade: L.snowS, edge: L.printEdge, rim: "#ffffff" });
  s += `<g stroke="${L.snowS}" stroke-width="${n3(2.4 / ZK)}" fill="none" stroke-linecap="round" opacity="0.8">${Array.from({ length: 5 }, (_, i) => `<path d="M${WX + 40 + i * 24},${SY - cap * 0.5 - 6 - (i % 2) * 6} l-4,10 l6,-4 l4,12 M${WX + 36 + i * 24},${SY - cap * 0.5 + 2} l8,-2`).join('"/>')}"/></g>`;
  // dawn light: pink-orange rim on the snow and wall, flat hand-cut blobs
  s += lightBlobs(940, 520, [520, 330, 190], L.blob || "#ffa070", [0.1, 0.12, 0.14], 77, 0.8) + cut(300, ground + 100, 360, 60, 12, "#ffffff", `opacity="0.12" ${SCR}`, 12, 0.14);
  const slots = { bowlSill: { x: bx, y: by + 6, k: 21, note: "the bowl on the sill (S3), same bowl as everywhere" } };
  return { svg: frame(cam, s), slots };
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
  s += path(`M${HX - 80},900 L${HX + HW / 2},640 L${HX + HW + 80},900 Z`, "#4a3a5e", ik(3.2)) + path(`M${HX - 80},900 L${HX + HW / 2},640 L${HX + HW + 80},900 L${HX + HW + 50},880 L${HX + HW / 2},672 L${HX - 50},880 Z`, "#f4f8ff", ik(2.6)) + `<path d="M${HX - 70},896 q60,24 120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t100,0" fill="#f4f8ff" ${ik(2.4)}/>`;
  s += rect(HX + HW - 140, 600, 54, 130, "#6a5a7a", ik(2.6)) + rect(HX + HW - 148, 588, 70, 22, "#f4f8ff", ik(2.2));
  for (let i = 0; i < 4; i++) { const ph = t * 0.35 + i / 4, u = ph - Math.floor(ph); s += `<circle cx="${n(HX + HW - 113 + Math.sin(u * 6 + i) * 14 + u * 30)}" cy="${n(580 - u * 150)}" r="${n(12 + u * 26)}" fill="#cfd8f0" opacity="${op(0.5 * (1 - u))}"/>`; }
  s += `<path d="M${HX + HW / 2 - 40},820 L${HX + HW / 2},770 L${HX + HW / 2 + 40},820 L${HX + HW / 2 + 40},880 L${HX + HW / 2 - 40},880 Z" fill="#2a2450" ${ik(2.4)}/><path d="M${HX + HW / 2},770 v110 M${HX + HW / 2 - 40},830 h80" stroke="#8fa6d8" stroke-width="${n3(3 / ZK)}"/>`;
  // windows: dark ones catch the moon, ONE is warm (the kitchen window with the bowl)
  const win = (x, y, w, h, warm) => rect(x - 12, y - 12, w + 24, h + 24, "#e8ecff", ik(2.6)) + rect(x, y, w, h, warm ? "#f0a050" : "#2a3470", ik(2.6)) + (warm ? "" : poly([[x + 8, y + 8], [x + w * 0.5, y + 8], [x + 8, y + h * 0.5]], "#8fa6d8", `opacity="0.4"`)) + `<path d="M${x + w / 2},${y} v${h} M${x},${y + h / 2} h${w}" stroke="${warm ? "#8a4a1a" : "#e8ecff"}" stroke-width="${n3(5 / ZK)}"/>`;
  s += win(130, 1080, 110, 120, 0) + win(520, 1080, 110, 120, 0) + win(300, 1070, 140, 130, 1);
  s += rect(HX + 100, 1204, 400, 6, "#e8ecff", ik(2.2)) + path(`M290,1212 L450,1212 L440,1196 L300,1196 Z`, "#8a5a3a", ik(2.4)) + path(`M284,1206 Q370,1182 456,1206 Z`, "#f4f8ff", ik(2.2));
  s += bowl(370, 1200, 2.9, { state: S.bowl });
  for (let i = 0; i < 3; i++) s += `<circle cx="${190 + i * 34}" cy="${1260 + (i % 2) * 6}" r="0" fill="none"/>`;
  s += `<g transform="translate(176,950)">${[0, 1, 2].map((i) => `<path d="M${i * 14 - 6},0 q-6,-14 6,-20 q10,8 4,20 Z" fill="${["#d84a4a", "#e8c25a", "#d84a4a"][i]}" ${ik(1.6)}/>`).join("")}</g>`;   // geraniums in the window box
  // a fence and a fir on the right, rim-lit
  s += Array.from({ length: 6 }, (_, i) => `<g transform="translate(${830 + i * 44},${1262 + i * 3})"><path d="M0,0 L0,-70 L10,-80 L20,-70 L20,0 Z" fill="#4a3a5a" ${ik(2.2)}/><path d="M-4,-72 Q10,-96 24,-72 Z" fill="#f4f8ff" ${ik(2)}/></g>`).join("") + `<path d="M826,1214 H1090 M826,1240 H1090" stroke="${INK}" stroke-width="${n3(14 / ZK)}"/><path d="M826,1214 H1090 M826,1240 H1090" stroke="#4a3a5a" stroke-width="${n3(8 / ZK)}"/>`;
  s += `<g transform="translate(980,1180)"><path d="M0,-380 L-120,-60 L120,-60 Z" fill="#16323e" ${ik(2.6)}/><path d="M0,-300 L-150,40 L150,40 Z" fill="#1d4350" ${ik(2.6)}/><path d="M-90,-120 q40,30 80,10 q40,20 90,-6 M-60,-220 q30,20 60,6" fill="none" stroke="#e8f0ff" stroke-width="${n3(7 / ZK)}" opacity="0.8" stroke-linecap="round"/><rect x="-14" y="40" width="28" height="60" fill="#3a2a2a" ${ik(2.2)}/></g>`;
  // the warm light from the one window: pool on the snow + a lit patch on the sill
  s += `<circle cx="370" cy="1140" r="300" fill="url(#ppwarm)" ${SCR} opacity="0.85"/>` + `<path d="M300,1264 L440,1264 L520,1420 L220,1420 Z" fill="${L.warm}" opacity="0.2" ${SCR}/>`;
  // goose-foot prints from the sill across the snow to the camera, growing with perspective
  const zs = [14, 9.5, 6.5, 4.5, 3.1, 2.1, 1.45, 1], np = Math.round(clamp(S.prints) * 8 + 1e-6);
  const pc = { shade: "#3f5496", edge: "#1e2866", rim: "#dfeeff" };
  for (let i = 0; i < np; i++) {   // goose = her RIGHT foot = the screen-LEFT line, shoe = the screen-right line; step...slap; the last goose print ~30 % of the frame width
    const z = zs[i], k2 = 10.5 / z, goose = i % 2 === 1, cx = lerp(380, 545, 1 - (z - 1) / 12), px = cx + (goose ? -1 : 1) * 11 * k2 * 1.0, py = 1310 + 360 / z;
    s += `<g transform="translate(${n(px)},${n(py)}) scale(1,0.78) translate(${n(-px)},${n(-py)})">` + (goose ? goosePrint(px, py, k2, { ang: 180 + jit(i, 3), ...pc }) : shoePrint(px, py, k2 * 1.3, { ang: 180 + jit(i, 3), ...pc })) + `</g>`;
  }
  s += lightBlobs(760, 1500, [520, 340], "#8fa6d8", [0.07, 0.08], 55, 0.5);
  const slots = { bowlSill: { x: 370, y: 1200, k: 2.9, note: "the empty bowl on the sill" }, lastPrint: { x: 545 - 11 * 10.5, y: 1670, k: 10.5, note: "the last print fills the lower frame" } };
  return { svg: frame(cam, s), slots };
}

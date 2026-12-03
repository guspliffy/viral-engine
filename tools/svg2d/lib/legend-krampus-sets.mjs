// Krampus legend: SETS, PROPS and LIGHT as a code-drawn SVG library (prefix KS; spec storyboards/series/legend/krampus/DESIGN-SETS.md, 3 Dec 2026).
// Same 2D screen-space convention as legend-perchta-sets.mjs: a set is drawn in 1080 x 1920 set px and framed by a camera cam = { x, y, z }
// (set point at the frame centre, z = zoom). Deterministic: hash() seeds only, no Math.random, no clock; animation takes t (seconds) or st keys.
// People and the Krampus creature are NOT drawn here: sets 1, 4, 7, 8, 10 hold a flat grey placeholder silhouette (#6a6a7a at 0.5, rim 3.5 px) of the right height.
//
// USAGE   import * as K from "./legend-krampus-sets.mjs";  K.resetIds();
//   svg = `<svg ...>${K.defs()}${K.cutaway(K.CAM.cutaway, t, st).svg}${K.vignette(0.3)}${K.grade()}</svg>`   (defs() once per page)
//   a set returns { svg, slots, screen } : slots = people/creature places in set px; screen = the same through camPt(cam, p).
//   a prop returns an svg string in LOCAL CM (base at y 0, up = -y): prop(x, y, k, st), k = px per cm.
//
// EXPORTS  MOODS  mood(threat)  MORN  CAM  SETS  defs()  vignette(a)  grade()  frame(cam,svg)  camPt(cam,p)  resetIds()  push6(t)
//  MOODS = the one light table (warm stube -1 / night 0 / threat 1); mood(th) interpolates it (th -1..1) and returns { sky[0..4], moon, timber, timberS,
//   plaster (= snow), snowS, lamp, lampK, rim, pines, haloA }. MORN = the morning table. Night rule: mean luminance 22-40 %, near-black <= 30 %.
//  SETS (cam, t, st)  every one: st.threat -1..1 (set default in brackets), st.ph 1|0 placeholders (1), st.flicker 1|0 (1)
//   cutaway   SET 1  farmhouse section, FRAME 0 [threat 0.3]. st { step 0..1 (hoof lands + chain slides one step; default follows t: onset 0.4 s), resi 1|0, kr 1|0 }. CAM.cutaway; push6(t) = the 6 % push over 2.4 s.
//   resiRoom  SET 2  Resi's room: st { view "room"|"gap", hoof 0..1 (gap: enters from the right, 0.5 stops, 1 leaves left), frost 0..1, shadow 0|1 (two leg shadows), threat [0.3] }
//   stairsLow SET 3  step-height view up 8 steps: st { chainUp 0..1 (free end climbs 4 steps, hops on each edge), threat [0.3] }
//   hall      SET 4  upstairs hall, camera at Resi's door: st { state "night"(threat 0.6)|"attack"(1)|"held", scrape 0..1 (6 dust flecks + scratch), kr 1|0 (placeholder), heldAt {x,y} }
//   finiRoom  SET 5  st { shadow 0..1 (the horned shadow falls across the bed), door 0..1 }
//   stube     SET 6  warm. st { view "stube"|"door", flame 0..1 (the Advent flame bends to the door), snow 0..1 (30 flakes blow in), eyes 0..1 (door view: horned outline + two eyes) }
//   windowLane SET 7 st { wipe 0..1, trail 0..1, k3 0..1 (third Krampus steps out of the pines), empty 1|0 (shot 18), view "in"|"down" (shot 19: groove to the door step), turn 0..1 (shot 16) }
//   frontStep SET 8  st { morning 1|0, moon 0..1 (1 up, 0 behind the pines), steam 0..1, resi 1|0, papa 1|0, prints 0..1 (morning: 14 hoofprints) }
//   parentsRoom SET 9 st { moon 0..1 }     yourDoor SET 10 st { view "door"|"peep"|"gap", chainIn 0..1 }
//  PROPS (x, y, k, st) local cm
//   chains {dx 120, dy 0, sag 30, fist 1, phase 0, rust 1}  catenary, links 6 x 4 cm, #3a3440 iron, #8a4a2a rust; origin = the held end (fist), end B at (dx, dy)
//   book {}  red leather 22 x 30 cm, gold corners + page edges; origin = bottom centre      staff {}  crozier 150 cm tall, gold spiral top; origin = foot
//   bell {kind "brass"|"rusty"}  costume cowbell (brass) vs the real Krampus's (black-green, rust), 12 cm; origin = the strap loop top, hangs down (+y)
//   kraxe {mitten 1}  wicker basket 46 x 58 cm, two leather straps, red #e03a3a mitten with a white snowflake knit snagged on the rim
//   birchRods {gold 0|1, ribbon "#c8283a"}  seven birch twigs 80 cm, red ribbon (costume); gold = the gold-painted Rute      vaseShards {ring 1|0}  glued shards in a bowl (+ the pale dust ring on a shelf)
//   plaster {}  beige #f0c8a0 strip 7 x 2.6 cm with 2 dots      collar {chain 1|0}  open empty rusted iron collar in snow: hinge, broken pin
//   hoofprints {n 14, ang 0, stride 40, shrink 0.5, snow, snowS}  cloven, paired, seeded stride, getting smaller; origin = the first print, walking up (-y)
//   Hold: none of these is held by a hand in this lib (the fist on the chain is part of the prop); the in-hand proof is the people builder's.
import { n, mix as mix0, lerp, clamp, ease, hash, INK, W, H } from "./legend.mjs";
import { windowPanes, resetIds as perchtaReset } from "./legend-perchta-sets.mjs";

const ex6 = (c) => (c.length === 4 ? "#" + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c);
const mix = (a, b, u) => mix0(ex6(a), ex6(b), u);   // legend.mjs mix needs 6-digit hex
const TAU = Math.PI * 2;
const n3 = (v) => Math.round(v * 1000) / 1000;
const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const op = (v) => Math.round(clamp(v) * 100) / 100;
const SCR = `style="mix-blend-mode:screen"`, MUL = `style="mix-blend-mode:multiply"`;
let ZK = 1;                                  // camera zoom of the set being drawn: ink stays ~3 screen px at any zoom
const ik = (w = 3) => `stroke="${INK}" stroke-width="${n3(w / ZK)}" stroke-linejoin="round" stroke-linecap="round"`;
const pk = (k, w = 2.6) => `stroke="${INK}" stroke-width="${n3(w / (k * ZK))}" stroke-linejoin="round" stroke-linecap="round"`;
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
const full = (fill, extra = "") => `<rect x="-2400" y="-2400" width="6000" height="7000" fill="${fill}" ${extra}/>`;
const pt = (p) => `${n(p[0])},${n(p[1])}`;
const poly = (a, fill, extra = "") => `<polygon points="${a.map(pt).join(" ")}" fill="${fill}" ${extra}/>`;
const path = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
const ell = (cx, cy, rx, ry, fill, extra = "") => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${extra}/>`;
const line = (x0, y0, x1, y1, col, w, extra = "") => `<path d="M${n(x0)},${n(y0)} L${n(x1)},${n(y1)}" stroke="${col}" stroke-width="${n3(w / ZK)}" stroke-linecap="round" fill="none" ${extra}/>`;
const P = (x, y, k, inner, rot = 0) => `<g transform="translate(${n(x)},${n(y)})${rot ? ` rotate(${n(rot)})` : ""} scale(${n3(k)})">${inner}</g>`;
let UID = 0;
const uid = (p) => `${p}${UID++}`;
export function resetIds() { UID = 0; perchtaReset(); }
const blobPath = (a) => { const m = a.map((p, i) => { const q = a[(i + 1) % a.length]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; }); const q = (p) => `${n(p.x)},${n(p.y)}`; return `M${q(m[m.length - 1])} ` + a.map((p, i) => `Q${q(p)} ${q(m[i])}`).join(" ") + " Z"; };
const blob = (x, y, rx, ry, seed, fill, extra = "", cnt = 12, amp = 0.1) => path(blobPath(Array.from({ length: cnt }, (_, i) => { const an = i / cnt * TAU, k = 1 + jit(seed + i * 3.1, amp); return { x: x + Math.cos(an) * rx * k, y: y + Math.sin(an) * ry * k }; })), fill, extra);
// a long edge with a seeded wobble: points from (x0,y0) to (x1,y1)
const wob = (x0, y0, x1, y1, seed, amp = 4, seg = 60) => { const L = Math.hypot(x1 - x0, y1 - y0), m = Math.max(2, Math.round(L / seg)); return Array.from({ length: m + 1 }, (_, i) => { const u = i / m, e = i === 0 || i === m ? 0 : 1; return [lerp(x0, x1, u) + jit(seed + i * 5.3, amp * 0.4) * e, lerp(y0, y1, u) + jit(seed + i * 7.1, amp) * e]; }); };
const wobD = (pts) => "M" + pts.map(pt).join(" L");
// a soft lamp / light pool: radial gradient, 4 stops, screen blend
function pool(x, y, r, col, a = 0.6, sq = 1) {
  const id = uid("ksp");
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${op(a)}"/><stop offset="0.3" stop-color="${col}" stop-opacity="${op(a * 0.55)}"/><stop offset="0.65" stop-color="${col}" stop-opacity="${op(a * 0.18)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>` +
    `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * sq)}" fill="url(#${id})" ${SCR}/>`;
}
const flick = (t, on = 1) => on ? 1 + 0.05 * Math.sin(t * 9.1) + 0.035 * Math.sin(t * 17.3 + 1) + 0.02 * Math.sin(t * 29 + 2) : 1;

// ---------------------------------------------------------------- LIGHT: the one MOODS table (threat -1 warm stube .. 0 night .. 1 threat)
const ROWS = {   // [warm stube (-1), night (0), threat (1)]; null = not defined for the warm stube (the night value is used)
  sky0: [null, "#120a2e", "#08061c"], sky1: [null, "#2e1658", "#1c0d3e"], sky2: [null, "#5c2378", "#3a1450"], sky3: [null, "#9a2f72", "#6a1a4a"], sky4: [null, "#d9577a", "#9a2a4a"],
  moon: [null, "#fff2d8", "#ffe6c8"], timber: ["#8a4a2a", "#3a2230", "#22141e"], timberS: ["#5a2e1c", "#241420", "#140a12"],
  plaster: ["#fff0dc", "#c8b8f0", "#9a86d0"], snowS: ["#f0c8a0", "#7a64b8", "#4e3a8a"], lamp: ["#ffb040", "#ff9a30", "#ff7a24"], rim: [null, "#9ab0ff", "#ff4a5a"], pines: [null, "#1a1840", "#0e0a24"],
};
export const MOODS = ROWS;
export function mood(th = 0) {
  th = Math.max(-1, Math.min(1, th));
  const o = {}; for (const [k, [w, nt, tt]] of Object.entries(ROWS)) o[k] = th < 0 ? mix(w || nt, nt, 1 + th) : mix(nt, tt, th);
  o.sky = [o.sky0, o.sky1, o.sky2, o.sky3, o.sky4]; o.snow = o.plaster;
  o.lampK = th > 0 ? lerp(1, 0.6, th) : 1;               // lamp gutters to 0.6 at threat 1
  o.haloA = Math.max(0, th) * 0.18;                       // red moon halo #ff6a5a at 0.18 at threat 1
  o.ember = th >= 0.7;                                    // the creature's rim: cold at threat 0, ember red at threat >= 0.7
  o.th = th; return o;
}
export const MORN = {   // morning table (shots 38-39)
  sky: ["#ffb4a0", mix("#ffb4a0", "#ffe4b8", 0.25), mix("#ffb4a0", "#ffe4b8", 0.5), mix("#ffb4a0", "#ffe4b8", 0.75), "#ffe4b8"], snow: "#fff4f0", plaster: "#fff4f0", snowS: "#f0b0c0",
  timber: "#7a4a3a", timberS: "#4e2a24", pines: "#3a3a6a", lamp: "#ffb040", lampK: 0.5, rim: "#ffb4a0", moon: "#fff2d8", haloA: 0, th: 0, ember: false,
};
const sky = (M, y0, y1) => { const id = uid("kssk"); return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${M.sky.map((c, i) => `<stop offset="${i / 4}" stop-color="${c}"/>`).join("")}</linearGradient>` + `<rect x="-2400" y="${n(y0)}" width="6000" height="${n(y1 - y0)}" fill="url(#${id})"/>`; };
const stars = (x0, x1, y0, y1, cnt, seed, a = 0.8) => Array.from({ length: cnt }, (_, i) => `<circle cx="${n(lerp(x0, x1, hash(seed + i * 3)))}" cy="${n(lerp(y0, y1, hash(seed + i * 7 + 1)))}" r="${n(1 + hash(seed + i) * 1.6)}" fill="#fff2d8" opacity="${op(a * (0.5 + hash(seed + i * 11) * 0.5))}"/>`).join("");
const moonAt = (M, x, y, r = 160) => pool(x, y, r * 2.1, M.moon, 0.22) + (M.haloA > 0 ? pool(x, y, r * 2.4, "#ff6a5a", M.haloA * 2.2) : "") + `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${M.moon}"/>` + `<circle cx="${n(x - r * 0.3)}" cy="${n(y - r * 0.2)}" r="${n(r * 0.18)}" fill="${mix(M.moon, "#c8b8f0", 0.35)}" opacity="0.6"/><circle cx="${n(x + r * 0.35)}" cy="${n(y + r * 0.3)}" r="${n(r * 0.12)}" fill="${mix(M.moon, "#c8b8f0", 0.35)}" opacity="0.6"/>`;

// ---------------------------------------------------------------- shared defs + vignette + grain (call defs() once per page)
export function defs() {
  return `<defs>
  <radialGradient id="ksvig" cx="0.5" cy="0.47" r="0.78"><stop offset="0.62" stop-color="#120a2e" stop-opacity="0"/><stop offset="1" stop-color="#120a2e" stop-opacity="0.55"/></radialGradient>
  <filter id="ksgrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="11"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.08 0"/></filter>
</defs>`;
}
export const vignette = (a = 0.4) => `<rect width="${W}" height="${H}" fill="url(#ksvig)" opacity="${op(a)}"/>`;
export const grade = () => `<rect width="${W}" height="${H}" fill="#fff" filter="url(#ksgrain)" opacity="0.5"/>`;
export const frame = (cam, svg) => `<g transform="translate(${W / 2},${H / 2}) scale(${(cam.z ?? 1).toFixed(4)}) translate(${n(-cam.x)},${n(-cam.y)})">${svg}</g>`;
export const camPt = (cam, p) => ({ ...p, x: W / 2 + (p.x - cam.x) * (cam.z ?? 1), y: H / 2 + (p.y - cam.y) * (cam.z ?? 1), k: (p.k || 0) * (cam.z ?? 1), h: p.h != null ? p.h * (cam.z ?? 1) : undefined });
export const CAM = {
  cutaway: { x: 575, y: 930, z: 1 }, resiRoom: { x: 540, y: 960, z: 1 }, resiGap: { x: 540, y: 960, z: 1 }, stairsLow: { x: 540, y: 960, z: 1 }, hall: { x: 540, y: 960, z: 1 },
  finiRoom: { x: 540, y: 960, z: 1 }, stube: { x: 540, y: 960, z: 1 }, doorLane: { x: 540, y: 960, z: 1 }, windowLane: { x: 540, y: 960, z: 1 }, laneDown: { x: 540, y: 960, z: 1 },
  frontStep: { x: 540, y: 960, z: 1 }, parentsRoom: { x: 540, y: 960, z: 1 }, yourDoor: { x: 540, y: 960, z: 1 }, peep: { x: 540, y: 960, z: 1 }, doorGap: { x: 540, y: 960, z: 1 },
};
export const push6 = (t) => ({ ...CAM.cutaway, z: 1 + 0.06 * ease(t / 2.4) });   // shot 1: push in 6 % over 2.4 s (ease inOut)
// a rect in the 1080 x 1920 frame that always fills the whole picture whatever the camera
const everything = (c) => full(c);

// ---------------------------------------------------------------- the placeholder silhouette (people + creature come later from the other builder)
const PH_GREY = "#6a6a7a";
// parts(extra, col) -> svg of thick round strokes + discs; rim = the wide copy masked to a 3.5 px ring
function silhouette(parts, M, th) {
  const id = uid("ksm"), rim = M && (M.ember || (th ?? M.th) >= 0.7) ? mix(M.rim || "#ff4a5a", "#ff4a5a", 1) : (M && M.rim) || "#9ab0ff";
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-3000" y="-3000" width="7000" height="7000"><g>${parts(7, "#fff")}${parts(0, "#000")}</g></mask>` +
    `<g mask="url(#${id})">${parts(7, rim)}</g><g opacity="0.5">${parts(0, PH_GREY)}</g>`;
}
const stroke = (pts, w, col, ex = 0) => `<path d="${wobD(pts)}" stroke="${col}" stroke-width="${n(w + ex)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const disc = (x, y, r, col, ex = 0) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r + ex / 2)}" fill="${col}"/>`;
const hornP = (x, y, s, dir, col, ex = 0) => `<path d="M${n(x)},${n(y)} Q${n(x + dir * s * 0.9)},${n(y - s * 0.2)} ${n(x + dir * s * 0.5)},${n(y - s * 1.3)}" stroke="${col}" stroke-width="${n(s * 0.2 + ex)}" fill="none" stroke-linecap="round"/>`;
// a person standing/lying: feet at (x,y), height h (set px); lying: horizontal, length h
export function phPerson(x, y, h, o = {}) {
  const { lying = 0, M = null, rimOn = 0 } = o;
  const parts = lying ? (ex, c) => stroke([[x, y - h * 0.08], [x + h * 0.55, y - h * 0.08]], h * 0.16, c, ex) + disc(x - h * 0.06, y - h * 0.1, h * 0.1, c, ex)
    : (ex, c) => stroke([[x, y - h * 0.35], [x, y - h * 0.72]], h * 0.2, c, ex) + stroke([[x - h * 0.05, y - h * 0.4], [x - h * 0.05, y]], h * 0.1, c, ex) + stroke([[x + h * 0.05, y - h * 0.4], [x + h * 0.05, y]], h * 0.1, c, ex) + disc(x, y - h * 0.88, h * 0.1, c, ex);
  return silhouette(parts, rimOn ? M : null);
}
// the Krampus: pose "stand" | "crouch" | "allfours" (up a stair, head upper-left) ; feet at (x,y), height h (set px), face dir = +1 right / -1 left
export function phKrampus(x, y, h, M, o = {}) {
  const { pose = "stand", dir = 1 } = o, d = dir;
  let parts;
  if (pose === "allfours") parts = (ex, c) => stroke([[x - d * h * 0.22, y - h * 0.84], [x + d * h * 0.12, y - h * 0.62], [x + d * h * 0.46, y - h * 0.38]], h * 0.17, c, ex) + stroke([[x - d * h * 0.14, y - h * 0.7], [x - d * h * 0.18, y - h * 0.2], [x - d * h * 0.2, y]], h * 0.07, c, ex) + stroke([[x + d * h * 0.4, y - h * 0.4], [x + d * h * 0.42, y - h * 0.15], [x + d * h * 0.36, y]], h * 0.08, c, ex) + disc(x - d * h * 0.3, y - h * 0.86, h * 0.075, c, ex) + hornP(x - d * h * 0.34, y - h * 0.9, h * 0.15, -d, c, ex) + hornP(x - d * h * 0.26, y - h * 0.92, h * 0.15, d, c, ex) + stroke([[x + d * h * 0.5, y - h * 0.36], [x + d * h * 0.62, y - h * 0.3]], h * 0.04, c, ex);
  else if (pose === "crouch") parts = (ex, c) => stroke([[x, y - h * 0.3], [x - d * h * 0.1, y - h * 0.55]], h * 0.3, c, ex) + stroke([[x - d * h * 0.1, y - h * 0.2], [x + d * h * 0.14, y]], h * 0.12, c, ex) + stroke([[x + d * h * 0.1, y - h * 0.3], [x + d * h * 0.34, y - h * 0.2]], h * 0.08, c, ex) + disc(x - d * h * 0.12, y - h * 0.76, h * 0.1, c, ex) + hornP(x - d * h * 0.18, y - h * 0.82, h * 0.2, -d, c, ex) + hornP(x - d * h * 0.06, y - h * 0.84, h * 0.2, d, c, ex);
  else parts = (ex, c) => stroke([[x, y - h * 0.45], [x, y - h * 0.74]], h * 0.3, c, ex) + stroke([[x - h * 0.08, y - h * 0.5], [x - h * 0.09, y - h * 0.2], [x - h * 0.05, y]], h * 0.1, c, ex) + stroke([[x + h * 0.08, y - h * 0.5], [x + h * 0.09, y - h * 0.2], [x + h * 0.05, y]], h * 0.1, c, ex) + stroke([[x - h * 0.17, y - h * 0.7], [x - h * 0.2, y - h * 0.45]], h * 0.07, c, ex) + stroke([[x + h * 0.17, y - h * 0.7], [x + h * 0.2, y - h * 0.45]], h * 0.07, c, ex) + disc(x, y - h * 0.86, h * 0.075, c, ex) + hornP(x - h * 0.05, y - h * 0.9, h * 0.16, -1, c, ex) + hornP(x + h * 0.05, y - h * 0.9, h * 0.16, 1, c, ex);
  return silhouette(parts, M);
}

// ================================================================ PROPS (local cm, base at y = 0, up = -y)
export const OBJ = {
  iron: "#3a3440", ironHi: "#6a6478", rust: "#8a4a2a", brass: "#c8963a", brassHi: "#f0d078", brassS: "#8a6420", bellDark: "#2a3a30", bellDarkHi: "#4a5e4a",
  leather: "#8a1a24", leatherS: "#5a0f18", gold: "#e0b040", goldS: "#a8801e", wicker: "#c89a5a", wickerS: "#8a6232", strap: "#5a3420", mitten: "#e03a3a", birch: "#e8e0d0", birchS: "#8a8070",
  ribbon: "#c8283a", clay: "#f0e6d0", clayB: "#3a5aa8", glue: "#d8b050", plaster: "#f0c8a0", plasterS: "#c89a70", fist: "#4a3c40",
};
// ---- the chain: a true catenary between the held end (0,0) and (dx,dy); links 6 x 4 cm alternate flat / edge-on, spaced 4.2 cm along the arc; held end in a simple fist
const catPts = (dx, dy, sag, N = 80) => { const b = 2.3, c = (u) => (Math.cosh(b) - Math.cosh(b * (2 * u - 1))) / (Math.cosh(b) - 1); return Array.from({ length: N + 1 }, (_, i) => { const u = i / N; return [dx * u, dy * u + sag * c(u)]; }); };
function linksAlong(pts, k, st = {}) {
  const sp = st.spacing ?? 4.2, ph = st.phase || 0, I = (w) => pk(k, w), rust = st.rust ?? 1, from = st.from ?? 0, upto = st.upto ?? 1e9;
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = Math.min(cum[cum.length - 1], upto); let s = "", j = 1;
  for (let i = 0, d = ph * sp; d <= total; i++, d += sp) {
    if (d < from) continue;
    while (j < pts.length - 1 && cum[j] < d) j++;
    const u = (d - cum[j - 1]) / Math.max(1e-6, cum[j] - cum[j - 1]), x = lerp(pts[j - 1][0], pts[j][0], u), y = lerp(pts[j - 1][1], pts[j][1], u), a = Math.atan2(pts[j][1] - pts[j - 1][1], pts[j][0] - pts[j - 1][0]) * 180 / Math.PI;
    const flat = i % 2 === 0, k2 = 1 + jit(i * 3 + 1, 0.04);
    s += `<g transform="translate(${n3(x)},${n3(y)}) rotate(${n(a)})">` + (flat
      ? `<ellipse cx="0" cy="0" rx="${3 * k2}" ry="2" fill="${OBJ.iron}" ${I(2.6)}/><ellipse cx="0" cy="0" rx="1.5" ry="0.8" fill="#14101c"/>` + (rust ? `<path d="M-2.6,-0.9 Q0,-2.4 2.6,-0.9" fill="none" stroke="${OBJ.rust}" stroke-width="${n3(0.55)}" stroke-linecap="round"/>` : "")
      : `<ellipse cx="0" cy="0" rx="${3 * k2}" ry="0.95" fill="${OBJ.iron}" ${I(2.4)}/>` + (rust && hash(i * 7 + 3) > 0.5 ? `<path d="M-1.6,-0.3 L1.2,-0.3" stroke="${OBJ.rust}" stroke-width="0.4" stroke-linecap="round"/>` : "")) + `</g>`;
  }
  return s;
}
export function chains(x = 0, y = 0, k = 6, st = {}) {
  const { dx = 120, dy = 0, sag = 30, fist = 1 } = st, pts = catPts(dx, dy, sag);
  let s = linksAlong(pts, k, st);
  if (fist) s += `<g><path d="M-5,-4.5 Q-7,-1 -5,4.5 L2,5.5 Q6,2 5.5,-3 Q1,-6.5 -5,-4.5 Z" fill="${OBJ.fist}" ${pk(k, 2.6)}/><path d="M-1,-4 L-1,4.6 M2,-3.4 L2,5 M-4,-3 L-3.6,4" stroke="${INK}" stroke-width="${n3(1.3 / (k * ZK))}" stroke-linecap="round"/><path d="M-4.4,-3.6 Q-1,-5.4 4,-3.6" fill="none" stroke="${mix(OBJ.fist, "#ffffff", 0.25)}" stroke-width="${n3(1.1)}"/></g>`;
  return P(x, y, k, s);
}
// chain between two set px points (used by the sets): sag in px, k px per cm of the link scale
const chainPx = (ax, ay, bx, by, sag, k, st = {}) => chains(ax, ay, k, { dx: (bx - ax) / k, dy: (by - ay) / k, sag: sag / k, fist: 0, ...st });

// ---- the golden book: red leather, gold corners, gold page edges. 22 x 30 cm, standing, origin = bottom centre
export function book(x = 0, y = 0, k = 6, st = {}) {
  const I = (w) => pk(k, w);
  let s = poly([[11, 0], [14.2, -1.6], [14.2, -31.6], [11, -30]], OBJ.gold, I(2.4)) + poly([[11, -30], [14.2, -31.6], [-7.8, -31.6], [-11, -30]], OBJ.gold, I(2.4));   // gold page edges (right + top)
  s += [1, 2, 3, 4, 5, 6].map((i) => `<path d="M${n(11 + 0.5 * i)},${n(-3.4 * i * 0.2 * -1 - 0.6 * i)} l0,-24" stroke="${OBJ.goldS}" stroke-width="0.25" opacity="0.7" transform="translate(0,${n(i * 0.1)})"/>`).join("").slice(0, 0);
  s += path("M-11,0 L11,0 L11,-30 L-11,-30 Z", OBJ.leather, I(2.8)) + path("M-11,0 L-7.6,0 L-7.6,-30 L-11,-30 Z", OBJ.leatherS);   // the cover + the spine side
  s += `<path d="M-6.4,-27 L8.6,-27 L8.6,-3 L-6.4,-3 Z" fill="none" stroke="${OBJ.gold}" stroke-width="0.7"/>`;
  s += `<path d="M1,-22 L1,-8 M-3.4,-17 L5.4,-17" stroke="${OBJ.gold}" stroke-width="1.5" stroke-linecap="square"/>`;   // the gold cross
  for (const [cx, cy, a, b] of [[11, 0, -1, -1], [11, -30, -1, 1], [-11, 0, 1, -1], [-11, -30, 1, 1]]) s += `<path d="M${cx},${cy + b * 6} L${cx},${cy} L${cx + a * 6},${cy} L${cx + a * 3},${cy + b * 3} Z" fill="${OBJ.gold}" ${I(1.8)}/>`;
  s += `<path d="M-7.6,-1 L-7.6,-29 M-7.6,-9 h-3.4 M-7.6,-21 h-3.4" stroke="${OBJ.gold}" stroke-width="0.6"/>`;
  return P(x, y, k, s);
}
// ---- the crozier staff: 150 cm, gold spiral top. origin = foot
export function staff(x = 0, y = 0, k = 3, st = {}) {
  const I = (w) => pk(k, w);
  let sp = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 2.6 * TAU, r = 1.5 + i / 40 * 11; sp.push([n3(Math.cos(a - 1.2) * r * 0.95), n3(-148 - 13 - Math.sin(a - 1.2) * r)]); }
  let s = `<path d="M-1.8,0 L-1.5,-150 L1.5,-150 L1.8,0 Z" fill="${OBJ.goldS}" ${I(2.4)}/><path d="M-0.6,-2 L-0.5,-148" stroke="${OBJ.brassHi}" stroke-width="0.8"/>`;
  s += `<path d="M0,-150 L0,-158 ${sp.map((p) => "L" + p.join(",")).join(" ")}" fill="none" stroke="${INK}" stroke-width="${n3(4.6 + 2.6 / (k * ZK))}" stroke-linecap="round" stroke-linejoin="round"/><path d="M0,-150 L0,-158 ${sp.map((p) => "L" + p.join(",")).join(" ")}" fill="none" stroke="${OBJ.gold}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<path d="M-1,-157 L-6,-158 L-6,-165" fill="none" stroke="${OBJ.brassHi}" stroke-width="0.9"/>` + ell(0, -150, 3.2, 1.6, OBJ.gold, I(2)) + ell(0, -128, 2.6, 1.3, OBJ.gold, I(1.8)) + `<circle cx="0" cy="-3" r="2" fill="${OBJ.goldS}" ${I(1.6)}/>`;
  return P(x, y, k, s);
}
// ---- the two bells: brass costume cowbell vs the real Krampus's rusty black-green one. origin = top of the strap loop, hangs down
export function bell(x = 0, y = 0, k = 8, st = {}) {
  const rusty = st.kind === "rusty", I = (w) => pk(k, w), c = rusty ? OBJ.bellDark : OBJ.brass, hi = rusty ? OBJ.bellDarkHi : OBJ.brassHi, sh = rusty ? "#18241c" : OBJ.brassS;
  let s = `<path d="M-2.4,3 Q-2.4,-1.6 0,-1.6 Q2.4,-1.6 2.4,3" fill="none" stroke="${OBJ.strap}" stroke-width="${n3(2)}" ${rusty ? "" : ""}/><path d="M-2.4,3 Q-2.4,-1.6 0,-1.6 Q2.4,-1.6 2.4,3" fill="none" stroke="${INK}" stroke-width="${n3(2 + 2.2 / (k * ZK))}" opacity="0.5"/>`;
  s += path("M-3.6,3 L3.6,3 L5.8,13 L7,15 L-7,15 L-5.8,13 Z", c, I(2.6)) + path("M2.2,3 L3.6,3 L5.8,13 L7,15 L3.4,15 Z", sh) + `<path d="M-2.4,4.4 L-3.8,13" stroke="${hi}" stroke-width="1.1" stroke-linecap="round"/>`;
  s += `<path d="M-7,15 L7,15" stroke="${INK}" stroke-width="${n3(2.4 / (k * ZK))}"/>` + ell(0, 15.4, 5.6, 1.1, "#14101c") + `<circle cx="0" cy="16.4" r="1.7" fill="${sh}" ${I(1.8)}/>`;
  if (rusty) for (let i = 0; i < 7; i++) s += `<circle cx="${n(jit(i * 3 + 1, 4))}" cy="${n(6 + hash(i * 5 + 2) * 8)}" r="${n(0.4 + hash(i) * 0.7)}" fill="${OBJ.rust}"/>`;
  return P(x, y, k, s);
}
// ---- the Kraxe: wicker back-basket 46 x 58 cm, two leather straps, the red mitten (white snowflake knit) snagged on the rim. origin = base centre
export function kraxe(x = 0, y = 0, k = 5, st = {}) {
  const I = (w) => pk(k, w);
  let s = `<ellipse cx="0" cy="1" rx="25" ry="3.4" fill="${INK}" opacity="0.28"/>`;
  s += path("M-20,0 L20,0 L23,-58 L-23,-58 Z", OBJ.wicker, I(2.8));
  s += `<clipPath id="kskr"><path d="M-20,0 L20,0 L23,-58 L-23,-58 Z"/></clipPath><g clip-path="url(#kskr)">`;
  for (let r = 0; r < 12; r++) s += `<path d="M-24,${-r * 5 - 2} Q-12,${-r * 5 - 4.5} 0,${-r * 5 - 2} T24,${-r * 5 - 2}" fill="none" stroke="${r % 2 ? OBJ.wickerS : "#e0b878"}" stroke-width="2.3"/>`;
  for (let c = -4; c <= 4; c++) s += `<path d="M${c * 5},0 L${c * 5.6},-58" stroke="${OBJ.wickerS}" stroke-width="0.7" opacity="0.7"/>`;
  s += path("M10,0 L20,0 L23,-58 L14,-58 Z", OBJ.wickerS, `opacity="0.45"`) + `</g>`;
  s += ell(0, -58, 23, 3.6, OBJ.wickerS, I(2.6)) + ell(0, -58, 20.6, 2.6, "#4a3018") + `<path d="M-20,-4 L20,-4" stroke="${INK}" stroke-width="${n3(2.2 / (k * ZK))}"/>`;
  for (const sx of [-12, 12]) s += `<path d="M${sx},-56 C${sx * 1.6},-30 ${sx * 1.4},-10 ${sx * 0.8},0" fill="none" stroke="${INK}" stroke-width="${n3(3.6 + 2.2 / (k * ZK))}" stroke-linecap="round"/><path d="M${sx},-56 C${sx * 1.6},-30 ${sx * 1.4},-10 ${sx * 0.8},0" fill="none" stroke="${OBJ.strap}" stroke-width="3.2" stroke-linecap="round"/><circle cx="${sx}" cy="-40" r="0.7" fill="${OBJ.gold}"/>`;
  if (st.mitten ?? 1) {   // a snag: a bent wicker end on the rim, the mitten hangs from it
    s += `<path d="M24,-58 q5,-2 6,2 q-1,4 -4,3" fill="none" stroke="${OBJ.wickerS}" stroke-width="2" stroke-linecap="round"/>`;
    s += `<g transform="translate(28,-53) rotate(8)"><path d="M-5,0 Q-6,10 -5.4,16 Q0,20 5.4,16 Q6,10 5,0 Q0,-2 -5,0 Z" fill="${OBJ.mitten}" ${I(2.4)}/><path d="M5,2 Q10,5 9,10 Q7,12 5.4,8 Z" fill="${OBJ.mitten}" ${I(2)}/><path d="M-5.4,2.6 Q0,4.4 5.4,2.6" fill="none" stroke="#fff" stroke-width="1.3"/>` +
      `<g stroke="#fff" stroke-width="0.7" stroke-linecap="round"><path d="M0,6 L0,14 M-3.4,7.9 L3.4,12.1 M3.4,7.9 L-3.4,12.1"/></g><path d="M-3.8,14 q3.8,2.2 7.6,0" fill="none" stroke="${mix(OBJ.mitten, "#000000", 0.3)}" stroke-width="0.9"/></g>`;
  }
  return P(x, y, k, s);
}
// ---- birch rods: seven white birch twigs, fanned at the tip, tied with a red ribbon (costume); gold:1 = the gold-painted Rute on the wall. origin = the tied end (low), up = -y
export function birchRods(x = 0, y = 0, k = 4, st = {}) {
  const gold = st.gold ?? 0, rib = st.ribbon || OBJ.ribbon, I = (w) => pk(k, w), col = gold ? OBJ.gold : OBJ.birch, sc = gold ? OBJ.goldS : OBJ.birchS;
  let s = "";
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) * 4.4 + jit(i, 1.2), L = 78 + jit(i * 3 + 1, 5), ex = Math.sin(a * Math.PI / 180) * L, ey = -Math.cos(a * Math.PI / 180) * L, bend = jit(i + 9, 6);
    s += `<path d="M0,0 Q${n3(ex * 0.5 + bend)},${n3(ey * 0.55)} ${n3(ex)},${n3(ey)}" fill="none" stroke="${INK}" stroke-width="${n3(2 + 2.4 / (k * ZK))}" stroke-linecap="round"/><path d="M0,0 Q${n3(ex * 0.5 + bend)},${n3(ey * 0.55)} ${n3(ex)},${n3(ey)}" fill="none" stroke="${col}" stroke-width="1.7" stroke-linecap="round"/>`;
    for (let j = 0; j < 4; j++) { const u = 0.25 + j * 0.2 + jit(i * 5 + j, 0.04); s += `<path d="M${n3(ex * u + bend * 0.5 - 0.6)},${n3(ey * u)} l1.2,0" stroke="${sc}" stroke-width="0.4"/>`; }
    s += `<path d="M${n3(ex)},${n3(ey)} l${n3(jit(i * 7, 3) + 1)},${n3(-5 - hash(i) * 4)} M${n3(ex)},${n3(ey)} l${n3(jit(i * 9, 3) - 1)},${n3(-3 - hash(i + 3) * 3)}" stroke="${col}" stroke-width="0.8" stroke-linecap="round"/>`;
  }
  s += rect(-3.2, -9, 6.4, 5.6, rib, I(2.2)) + `<path d="M0,-3.4 Q-5,2 -6,9 M0,-3.4 Q4,3 6.4,8" fill="none" stroke="${rib}" stroke-width="2.2" stroke-linecap="round"/><path d="M0,-3.4 Q-5,2 -6,9 M0,-3.4 Q4,3 6.4,8" fill="none" stroke="${INK}" stroke-width="${n3(0.6)}" opacity="0.4"/>`;
  return P(x, y, k, s);
}
// ---- Grandma's vase: the glued shards in a bowl (+ st.ring 1: the pale dust-free ring on the shelf where it stood). origin = bowl base centre (ring: ring centre)
export function vaseShards(x = 0, y = 0, k = 8, st = {}) {
  const I = (w) => pk(k, w);
  let s = "";
  if (st.ring ?? 0) s += `<ellipse cx="14" cy="-0.6" rx="8" ry="1.7" fill="none" stroke="#f4ead8" stroke-width="1.4" opacity="0.85"/><ellipse cx="14" cy="-0.6" rx="8" ry="1.7" fill="#d8c4a0" opacity="0.18"/>`;
  s += path("M-8,-6.2 C-8.2,-2 -5,0 -3.6,0 L3.6,0 C5,0 8.2,-2 8,-6.2 Z", "#b9733a", I(2.6)) + path("M2.8,-5.6 C5,-4 5,-1.6 3.6,0 C5,0 8.2,-2 8,-6.2 Z", "#8a5228") + ell(0, -6.2, 8, 2, "#5a3418", I(2.4));
  const SH = [[[-6, -6.6], [-1.6, -9.6], [-1, -6.4]], [[-1, -6.4], [-1.6, -9.6], [3, -8.2]], [[3, -8.2], [6, -6.4], [-1, -6.4]], [[-3.6, -6.8], [-6, -8.8], [-1.6, -9.6]], [[1.6, -8.4], [4.4, -10.4], [6.2, -7.2]], [[-6.6, -6.4], [-6, -8.8], [-3.6, -6.8]]];
  SH.forEach((p, i) => { s += poly(p, i % 2 ? OBJ.clay : mix(OBJ.clay, "#ffffff", 0.3), I(1.6)) + `<path d="M${p[0][0]},${p[0][1]} L${p[1][0]},${p[1][1]}" stroke="${OBJ.glue}" stroke-width="0.7" stroke-linecap="round"/>`; if (i % 3 === 0) s += `<circle cx="${n((p[0][0] + p[1][0] + p[2][0]) / 3)}" cy="${n((p[0][1] + p[1][1] + p[2][1]) / 3)}" r="0.7" fill="${OBJ.clayB}"/>`; });
  s += `<path d="M-6.4,-7 Q0,-5.2 6.2,-7" fill="none" stroke="#fff" stroke-width="0.5" opacity="0.5"/>` + path("M-8,-6.2 L-8.4,-5 Q0,-2.4 8.4,-5 L8,-6.2 Q0,-4 -8,-6.2 Z", OBJ.clayB, I(1.6));
  return P(x, y, k, s);
}
// ---- Resi's plaster: beige #f0c8a0 strip 7 x 2.6 cm with 2 dots. origin = centre
export function plaster(x = 0, y = 0, k = 40, st = {}) {
  const I = (w) => pk(k, w);
  return P(x, y, k, `<g transform="rotate(${st.rot ?? -12})">` + path("M-3.5,-1.3 Q-3.5,-1.3 3.5,-1.3 Q3.5,-1.3 3.5,1.3 L-3.5,1.3 Z", OBJ.plaster, I(2.2)) + rect(-1.4, -1.3, 2.8, 2.6, mix(OBJ.plaster, "#ffffff", 0.45), "") + `<path d="M-3.5,-1.3 L3.5,-1.3 L3.5,1.3 L-3.5,1.3 Z" fill="none" ${I(2.2)}/><circle cx="-2.3" cy="-0.35" r="0.18" fill="${OBJ.plasterS}"/><circle cx="2.3" cy="0.4" r="0.18" fill="${OBJ.plasterS}"/>` + `<path d="M-1.4,-1.1 l0,2.2 M1.4,-1.1 l0,2.2" stroke="${OBJ.plasterS}" stroke-width="0.12"/></g>`);
}
// ---- the open EMPTY iron collar in snow: two half rings, hinge on one side, broken pin on the other, rusted. origin = centre of the ring on the snow (seen from above-front), 30 cm
export function collar(x = 0, y = 0, k = 6, st = {}) {
  const I = (w) => pk(k, w), sn = st.snow || "#fff4f0", snS = st.snowS || "#f0b0c0";
  let s = ell(0, 3, 24, 6.4, snS, "opacity=\"0.7\"") + blob(0, 0, 21, 5.6, 13, sn, "", 10, 0.06);
  const ring = (a0, a1, col, w) => { const pts = Array.from({ length: 14 }, (_, i) => { const a = lerp(a0, a1, i / 13); return `${i ? "L" : "M"}${n3(Math.cos(a) * 13)},${n3(Math.sin(a) * 4.2 - 1)}`; }).join(" "); return `<path d="${pts}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; };
  s += ring(Math.PI * 0.62, Math.PI * 2.1, INK, 5.8 + 2.4 / (k * ZK)) + ring(Math.PI * 0.62, Math.PI * 2.1, OBJ.iron, 5);   // the left half + the back, the front half is swung OPEN to the right
  s += ring(Math.PI * 0.62, Math.PI * 2.1, OBJ.rust, 1.2).replace("fill=\"none\"", "fill=\"none\" opacity=\"0.8\"");
  s += `<g transform="translate(11,4) rotate(-24)"><path d="M0,0 Q6,-3 14,-1 Q15,2 14,4 Q6,5 0,3" fill="none" stroke="${INK}" stroke-width="${n3(5.8 + 2.4 / (k * ZK))}" stroke-linecap="round" stroke-linejoin="round"/><path d="M0,0 Q6,-3 14,-1 Q15,2 14,4 Q6,5 0,3" fill="none" stroke="${OBJ.iron}" stroke-width="5" stroke-linecap="round"/><path d="M2,-0.6 Q7,-2 12,-0.8" fill="none" stroke="${OBJ.rust}" stroke-width="1.1"/></g>`;   // the open half lying in the snow
  s += `<g transform="translate(-12.6,-0.4)">` + rect(-2.6, -3.4, 5.2, 6.8, OBJ.iron, I(2.4)) + `<circle cx="0" cy="0" r="1.1" fill="${OBJ.ironHi}"/><path d="M-2,-2.6 L2,-2.6" stroke="${OBJ.rust}" stroke-width="0.8"/></g>`;   // the hinge knuckle
  s += `<g transform="translate(12.4,-1.6)">` + rect(-2.2, -3, 4.4, 6, OBJ.iron, I(2.2)) + path("M-0.6,-3 L0,-5.8 L0.8,-4.4 L1.2,-6.4 L1.6,-3 Z", OBJ.ironHi, I(1.4)) + `</g>` + `<path d="M12.8,-6 l1.6,-1.4" stroke="${OBJ.rust}" stroke-width="0.7"/>`;   // the broken pin
  for (let i = 0; i < 6; i++) s += `<circle cx="${n(jit(i * 3 + 2, 12))}" cy="${n(-3.4 + jit(i + 4, 1.2))}" r="${n(0.4 + hash(i) * 0.5)}" fill="${OBJ.rust}" opacity="0.8"/>`;
  s += blob(-13, 3.4, 5, 1.5, 4, sn, "", 8, 0.12) + blob(14, 4.4, 4.4, 1.3, 8, sn, "", 8, 0.12);
  if (st.chain ?? 1) s += chains(-14, 0.5, 1, { dx: -60, dy: 4, sag: 4, fist: 0 }).replace(/^<g transform="translate\(-14,0.5\) scale\(1\)">/, `<g transform="translate(-14,0.5)">`);
  return P(x, y, k, s);
}
// ---- hoofprints: cloven, paired (L / R alternating), n of them, seeded stride, shrinking; origin = the first (nearest) print, walking up (-y), ang = deg
export function hoofprints(x = 0, y = 0, k = 4, st = {}) {
  const { n: cnt = 14, ang = 0, stride = 40, shrink = 0.5 } = st, sn = st.snow || "#fff4f0", sS = st.snowS || "#f0b0c0", I = (w) => pk(k, w);
  let s = "";
  for (let i = 0; i < cnt; i++) {
    const u = i / Math.max(1, cnt - 1), sc = 1 - shrink * u, side = i % 2 ? 1 : -1, yy = -i * stride * (1 - 0.25 * u) + jit(i * 5 + 1, stride * 0.12), xx = side * 11 * sc + jit(i * 3 + 2, 2.5), r = jit(i * 9 + 3, 7);
    const lobe = (ox) => `<path d="M${ox},-9 Q${ox + 3.6},-8 ${ox + 3.4},-1 Q${ox + 3},6.5 ${ox},8 Q${ox - 3.2},6 ${ox - 3},-1 Q${ox - 3.4},-8 ${ox},-9 Z" fill="${sS}" stroke="${mix(sS, "#4e3a8a", 0.4)}" stroke-width="${n3(0.8)}"/><path d="M${ox - 1.2},-6 Q${ox - 1.6},0 ${ox - 1},5" fill="none" stroke="${sn}" stroke-width="0.9" opacity="0.8"/>`;
    s += `<g transform="translate(${n3(xx)},${n3(yy)}) rotate(${n(r)}) scale(${n3(sc)})">${lobe(-2.1)}${lobe(2.1)}<path d="M-0.4,-8 L-0.4,8" stroke="${sS}" stroke-width="1.2"/></g>`;
  }
  return P(x, y, k, ang ? `<g transform="rotate(${ang})">${s}</g>` : s);
}

// ================================================================ SET PARTS (set px)
// dark timber wall: log courses with wobbled seams, one lit seam, seeded knots
function timberWall(x, y, w, h, M, seed, ch = 66, hiK = 0.14) {
  let s = rect(x, y, w, h, M.timber);
  for (let i = 0, yy = y; yy < y + h; yy += ch, i++) {
    const hh = Math.min(ch, y + h - yy);
    s += rect(x, yy, w, hh, mix(M.timber, M.timberS, 0.15 + hash(seed + i) * 0.4));
    s += `<path d="${wobD(wob(x, yy, x + w, yy, seed + i * 9, 2.4, 90))}" stroke="${M.timberS}" stroke-width="${n3(3.4 / ZK)}" fill="none"/><path d="${wobD(wob(x, yy + 7, x + w, yy + 7, seed + i * 5, 2, 90))}" stroke="${mix(M.timber, "#ffffff", hiK)}" stroke-width="${n3(2 / ZK)}" fill="none" opacity="0.7"/>`;
    if (hash(seed + i * 3) > 0.45) { const kx = x + 40 + hash(seed + i * 7) * (w - 80); s += ell(kx, yy + hh * 0.55, 9, 5, M.timberS, "opacity=\"0.8\"") + ell(kx, yy + hh * 0.55, 5, 2.6, "none", `stroke="${mix(M.timber, "#ffffff", 0.15)}" stroke-width="1.6"`); }
  }
  return s;
}
// carved rosette: "sun" (sun-wheel: ring, 12 rays, 8-petal hub) or "edel" (edelweiss: 5 pointed petals + 3 centre dots). NO heart cut-outs anywhere.
function rosette(cx, cy, r, col, colS, kind = "sun") {
  let s = `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${colS}" ${ik(2.6)}/><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 0.86)}" fill="${col}"/>`;
  if (kind === "sun") {
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, a2 = a + 0.2; s += poly([[cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5], [cx + Math.cos(a - 0.12) * r * 0.82, cy + Math.sin(a - 0.12) * r * 0.82], [cx + Math.cos(a2 - 0.08) * r * 0.82, cy + Math.sin(a2 - 0.08) * r * 0.82]], colS); }
    s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 0.42)}" fill="${colS}"/><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 0.3)}" fill="${col}" ${ik(1.6)}/>`;
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; s += `<path d="M${n(cx)},${n(cy)} Q${n(cx + Math.cos(a + 0.5) * r * 0.3)},${n(cy + Math.sin(a + 0.5) * r * 0.3)} ${n(cx + Math.cos(a) * r * 0.26)},${n(cy + Math.sin(a) * r * 0.26)}" stroke="${colS}" stroke-width="${n3(2 / ZK)}" fill="none"/>`; }
  } else {
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; s += poly([[cx + Math.cos(a - 0.3) * r * 0.2, cy + Math.sin(a - 0.3) * r * 0.2], [cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78], [cx + Math.cos(a + 0.3) * r * 0.2, cy + Math.sin(a + 0.3) * r * 0.2]], colS, ik(1.6)); }
    s += [[0, 0], [-0.1, 0.06], [0.1, 0.05]].map(([a, b]) => `<circle cx="${n(cx + a * r)}" cy="${n(cy + b * r)}" r="${n(r * 0.09)}" fill="${col}"/>`).join("");
  }
  return s;
}
// plank door: vertical planks, studs or rosette, iron latch / ring
function plankDoor(x, y, w, h, M, seed, o = {}) {
  const pw = w / (o.planks || 5);
  let s = rect(x, y, w, h, M.timber, ik(3));
  for (let i = 0; i < (o.planks || 5); i++) s += rect(x + i * pw, y, pw, h, mix(M.timber, M.timberS, 0.15 + hash(seed + i) * 0.5)) + `<path d="${wobD(wob(x + i * pw, y, x + i * pw, y + h, seed + i * 3, 2, 80))}" stroke="${M.timberS}" stroke-width="${n3(3 / ZK)}" fill="none"/>` + (hash(seed + i * 4) > 0.5 ? ell(x + (i + 0.5) * pw, y + h * (0.3 + hash(seed + i) * 0.5), pw * 0.12, pw * 0.22, "none", `stroke="${M.timberS}" stroke-width="${n3(2 / ZK)}" opacity="0.7"`) : "");
  s += rect(x, y, w, h, "none", ik(3.2));
  if (o.rosette) s += rosette(x + w / 2, y + h * 0.3, Math.min(w, h) * 0.2, mix(M.timber, "#ffffff", 0.1), M.timberS, "sun");
  if (o.studs) for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) s += `<circle cx="${n(x + w * (0.12 + i * 0.152))}" cy="${n(y + h * (0.08 + j * 0.105))}" r="${n(w * 0.018)}" fill="#4a4458" stroke="${INK}" stroke-width="${n3(1.6 / ZK)}"/>`;
  if (o.latch) s += rect(x + w * 0.72, y + h * 0.56, w * 0.2, h * 0.012 + 5, "#2a2630", ik(2)) + `<circle cx="${n(x + w * 0.9)}" cy="${n(y + h * 0.56 + 3)}" r="5" fill="#6c6f86"/>`;
  if (o.ring) s += `<circle cx="${n(x + w * 0.2)}" cy="${n(y + h * 0.52)}" r="${n(w * 0.07)}" fill="none" stroke="${INK}" stroke-width="${n3(w * 0.03 + 3 / ZK)}"/><circle cx="${n(x + w * 0.2)}" cy="${n(y + h * 0.52)}" r="${n(w * 0.07)}" fill="none" stroke="#4a4458" stroke-width="${n3(w * 0.025)}"/>`;
  return s;
}
const checkPat = (c1, c2, cell) => { const id = uid("kschk"); return { id, def: `<pattern id="${id}" width="${cell * 2}" height="${cell * 2}" patternUnits="userSpaceOnUse"><rect width="${cell * 2}" height="${cell * 2}" fill="${c2}"/><rect width="${cell}" height="${cell}" fill="${c1}"/><rect x="${cell}" y="${cell}" width="${cell}" height="${cell}" fill="${c1}"/></pattern>` }; };
// a row of snow-tipped pines (far, flat) from y base up
function pines(x0, x1, base, hMin, hMax, seed, col, snowCol, gap = 46) {
  let s = "";
  for (let x = x0, i = 0; x < x1; x += gap * (0.7 + hash(seed + i) * 0.6), i++) {
    const h = lerp(hMin, hMax, hash(seed + i * 3 + 1)), w = h * 0.42;
    s += poly([[x - w * 0.5, base], [x - w * 0.34, base - h * 0.4], [x - w * 0.46, base - h * 0.4], [x - w * 0.2, base - h * 0.72], [x - w * 0.3, base - h * 0.72], [x, base - h], [x + w * 0.3, base - h * 0.72], [x + w * 0.2, base - h * 0.72], [x + w * 0.46, base - h * 0.4], [x + w * 0.34, base - h * 0.4], [x + w * 0.5, base]], col);
    if (snowCol) s += poly([[x, base - h], [x + w * 0.3, base - h * 0.72], [x + w * 0.2, base - h * 0.72], [x, base - h * 0.84]], snowCol, `opacity="0.5"`);
  }
  return s;
}
// snow ground: a wobbled top edge, snow body, a shade band along the edge
const snowGround = (M, y0, y1, seed, x0 = -400, x1 = 1500) => { const top = wob(x0, y0, x1, y0, seed, 7, 90); return path(`${wobD(top)} L${x1},${y1} L${x0},${y1} Z`, M.snow, ik(3)) + path(`${wobD(top.map(([a, b]) => [a, b + 26]))} L${x1},${y1} L${x0},${y1} Z`, M.snowS, `opacity="0.55"`); };
// a tiled stove (white tiles, blue painted rosettes), top part cut off at the bottom of the frame if h is large; warm glow on top
function tiledStove(x, y, w, h, M, st = {}) {
  const tile = st.tile || 44, wh = mix("#ffffff", M.plaster, 0.6), wh2 = mix(wh, M.snowS, 0.16), blue = "#3a5aa8";
  let s = rect(x - 12, y - 18, w + 24, 28, wh, ik(3)) + rect(x - 12, y - 18, w + 24, 8, mix(wh, "#ffffff", 0.4)) + rect(x, y + 10, w, h, wh, ik(3));
  for (let j = 0; j * tile < h; j++) for (let i = 0; i * tile < w; i++) { const tx = x + i * tile, ty = y + 10 + j * tile; s += rect(tx, ty, Math.min(tile, x + w - tx), Math.min(tile, y + 10 + h - ty), (i + j) % 2 ? wh : wh2, `stroke="${mix(M.snowS, INK, 0.3)}" stroke-width="${n3(2 / ZK)}"`); if ((i + j) % 2 === 0 && tx + tile <= x + w && ty + tile <= y + 10 + h) s += `<circle cx="${n(tx + tile / 2)}" cy="${n(ty + tile / 2)}" r="${n(tile * 0.3)}" fill="none" stroke="${blue}" stroke-width="${n3(3 / ZK)}"/><circle cx="${n(tx + tile / 2)}" cy="${n(ty + tile / 2)}" r="${n(tile * 0.1)}" fill="${blue}"/>` + [0, 1, 2, 3].map((q) => { const a = q * Math.PI / 2; return `<circle cx="${n(tx + tile / 2 + Math.cos(a) * tile * 0.3)}" cy="${n(ty + tile / 2 + Math.sin(a) * tile * 0.3)}" r="${n(tile * 0.07)}" fill="${blue}"/>`; }).join(""); }
  s += rect(x, y + 10, w, h, "none", ik(3));
  if (st.glow) s += pool(x + w / 2, y + 10, w * 0.8, M.lamp, 0.5 * M.lampK * (st.glow === true ? 1 : st.glow), 0.5);
  return s;
}
// an iron-framed lamp-lit fabric lamp: origin = base centre on the table. s px scale
const tableLamp = (x, y, s, M, fl = 1) => `<g transform="translate(${n(x)},${n(y)}) scale(${s})">` + rect(-4, -34, 8, 34, "#6a4a3a", ik(2.4)) + path("M-16,0 L16,0 L10,-8 L-10,-8 Z", "#4a3028", ik(2.4)) + path("M-17,-30 L17,-30 L26,-64 L-26,-64 Z", mix(M.lamp, "#fff0dc", 0.35), ik(2.8)) + path("M8,-30 L17,-30 L26,-64 L17,-64 Z", mix(M.lamp, "#8a3a14", 0.15)) + `</g>` + pool(x, y - 50 * s, 130 * s * 1.6 * fl, M.lamp, 0.55 * M.lampK, 1);

// ================================================================ SET 1: CUTAWAY farmhouse (FRAME 0, shot 1)
export function cutaway(cam = CAM.cutaway, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const th = st.threat ?? 0.3, M = mood(th), fl = flick(t, st.flicker ?? 1), ph = st.ph ?? 1;
  const step = st.step ?? ease((t - 0.4) / 0.3, "out"), IX0 = 78, IX1 = 1002, DX = 27.1, DY = 50.15, SX = 650, SY = 922;
  const wallC = mix(M.plaster, M.timber, 0.55);
  let s = sky(M, -2000, 1900) + stars(-200, 1300, -200, 270, 44, 3) + moonAt(M, 215, 205, 160);
  s += pines(-300, 40, 1805, 160, 300, 21, M.pines, M.snow) + pines(1040, 1400, 1805, 160, 300, 29, M.pines, M.snow);
  // roof in section: rafters, the attic triangle, the 40 cm snow cap, 8 icicles
  s += poly([[30, 292], [540, 110], [1050, 292], [1002, 292], [540, 160], [78, 292]], M.timber, ik(3)) + poly([[78, 290], [540, 160], [1002, 290]], M.timberS, ik(2.6));
  for (let i = 0; i < 5; i++) { const xx = 160 + i * 190; s += line(xx, 290, xx, 290 - (1 - Math.abs(xx - 540) / 462) * 110 - 12, M.timber, 14) + line(xx, 290, xx, 290 - (1 - Math.abs(xx - 540) / 462) * 110 - 12, INK, 2); }
  s += path(`${wobD(wob(18, 300, 540, 98, 31, 5, 70))} ${wobD(wob(540, 98, 1062, 300, 37, 5, 70)).replace("M", "L")} L1062,330 ${wobD(wob(1062, 330, 540, 134, 41, 5, 70)).replace("M", "L")} ${wobD(wob(540, 134, 18, 330, 43, 5, 70)).replace("M", "L")} Z`, M.snow, ik(3.2));
  s += path(`${wobD(wob(40, 326, 540, 134, 47, 5, 80))} ${wobD(wob(540, 134, 1040, 326, 49, 5, 80)).replace("M", "L")} L1040,334 ${wobD(wob(1040, 334, 540, 142, 51, 5, 80)).replace("M", "L")} ${wobD(wob(540, 142, 40, 334, 53, 5, 80)).replace("M", "L")} Z`, M.snowS, "opacity=\"0.7\"");
  for (let i = 0; i < 8; i++) { const side = i < 4 ? 0 : 1, xx = side ? 1040 - (i - 4) * 30 - 8 : 38 + i * 30 + 8, ly = 24 + hash(i * 7 + 3) * 52; s += poly([[xx - 8, 328], [xx + 8, 328], [xx + jit(i, 2), 328 + ly]], mix(M.snow, "#ffffff", 0.2), ik(2.4)); }
  // outer walls + the upper floor
  s += rect(50, 292, 1000 - 20 + 0, 1513, M.timber) + rect(50, 292, 28, 1513, M.timberS, ik(3)) + rect(1002, 292, 28, 1513, M.timberS, ik(3));
  s += rect(IX0, 292, IX1 - IX0, 630, wallC);
  // lit plaster patch on the stairwell wall (the pale patch the horns read against)
  s += blob(740, 700, 250, 330, 61, mix(M.plaster, "#ffffff", 0.08), `opacity="${op(0.8 * M.lampK)}"`, 14, 0.08);
  s += `<path d="M${IX0},292 L${IX1},292" stroke="${INK}" stroke-width="${n3(3 / ZK)}"/>` + rect(IX0, 292, IX1 - IX0, 34, M.timber, ik(3)) + rect(IX0, 292, IX1 - IX0, 8, mix(M.timber, "#ffffff", 0.1));
  // Resi's room (left half): partition wall at x 530-566, bed, lamp, window, crucifix shelf, her door
  s += rect(IX0, 326, 452, 590, wallC) + rect(530, 292, 36, 630, M.timber, ik(3)) + rect(530, 292, 6, 630, mix(M.timber, "#ffffff", 0.1));
  s += windowPanes(270, 560, 1.9, { sky: "night", t, frost: 1 }) + `<rect x="${270 - 52}" y="${560 - 122}" width="104" height="124" fill="none" stroke="${M.timber}" stroke-width="${n3(8 / ZK)}"/>`;
  s += rect(98, 500, 90, 10, M.timberS, ik(2.4)) + `<path d="M143,430 l0,66 M122,448 l42,0" stroke="${INK}" stroke-width="${n3(11 / ZK)}" stroke-linecap="square"/><path d="M143,430 l0,66 M122,448 l42,0" stroke="${mix(M.timber, "#ffffff", 0.2)}" stroke-width="${n3(6 / ZK)}" stroke-linecap="square"/>` + `<path d="M166,498 q4,-14 10,-18 M174,498 q-2,-12 6,-20" stroke="#6a8a4a" stroke-width="2" fill="none"/><circle cx="178" cy="476" r="3.4" fill="#e8c25a"/>`;
  s += plankDoor(438, 612, 84, 310, M, 71, { rosette: 1, latch: 1, planks: 4 });
  s += rect(438, 912, 84, 10, "#ffcf80", "") + rect(432, 918, 96, 7, "#fff4d0", "") + pool(480, 928, 150, "#ffcf80", 0.55, 0.3);
  // bed: frame, duvet (red check #c8283a / #fff0dc), big square pillow, Resi lying (placeholder) face to camera
  const ck = checkPat("#c8283a", "#fff0dc", 16);
  s += ck.def + rect(84, 700, 22, 222, M.timber, ik(3)) + rect(84, 700, 22, 8, mix(M.timber, "#ffffff", 0.12)) + rect(84, 870, 280, 52, M.timberS, ik(3)) + rect(344, 836, 20, 86, M.timber, ik(3));
  s += rect(106, 836, 238, 40, "#e8e0f4", ik(2.6)) + path(`M112,842 Q170,792 236,806 Q300,800 346,830 L346,880 L112,880 Z`, `url(#${ck.id})`, ik(3)) + path(`M200,818 Q250,806 346,830 L346,880 L250,880 Q230,850 200,818 Z`, mix(M.timberS, "#c8283a", 0.4), `opacity="0.28"`);
  s += path("M110,820 Q112,764 160,760 Q208,762 210,812 Q212,830 160,832 Q112,832 110,820 Z", "#e8e0f4", ik(3)) + path("M180,764 Q210,770 210,812 Q206,826 180,830 Z", mix("#e8e0f4", M.snowS, 0.4));
  if (st.resi ?? ph) s += phPerson(212, 868, 262, { lying: 1 }).replace(/<g transform/, "<g transform");
  s += tableLamp(405, 922 - 40, 1.05, M, fl) + rect(384, 884, 44, 40, M.timberS, ik(2.6)) + pool(300, 720, 250, M.lamp, 0.35 * M.lampK, 1);
  // the ground floor wall (left, under the slab) + the lower deck: stube ceiling beams, the tiled stove top glowing; right: dark
  s += rect(IX0, 962, 452 + 36 + 0, 612, M.timber) + timberWall(IX0, 962, 488, 612, M, 81, 70) + rect(566, 962, IX1 - 566, 612, mix(wallC, M.timberS, 0.2)) + blob(800, 1250, 230, 330, 63, mix(M.plaster, "#ffffff", 0.05), `opacity="${op(0.5 * M.lampK)}"`, 14, 0.08);
  s += rect(250, 1120, 140, 170, mix(M.lamp, "#ffe8b0", 0.2), ik(3)) + `<path d="M320,1120 v170 M250,1205 h140" stroke="${M.timberS}" stroke-width="6"/>` + pool(320, 1205, 170, M.lamp, 0.6 * M.lampK, 1);
  s += rect(IX0, 1574, IX1 - IX0, 231, M.timberS) + [0, 1, 2].map((i) => rect(IX0, 1574 + i * 8, IX1 - IX0, 6, M.timber)).join("");
  for (let i = 0; i < 4; i++) s += rect(130 + i * 250, 1574, 40, 231, M.timber, ik(3)) ;
  s += rect(IX0, 1574, IX1 - IX0, 46, M.timber, ik(3.2)) + rect(IX0, 1574, IX1 - IX0, 8, mix(M.timber, "#ffffff", 0.12)) + rect(IX0, 1646, IX1 - IX0, 40, M.timber, ik(3));
  s += tiledStove(160, 1690, 300, 140, M, { tile: 38, glow: true }) + pool(310, 1690, 260, M.lamp, 0.5 * M.lampK, 0.6);
  // the stair landing: floor, the steep open staircase (13 steps), newel with the cowbell, banister
  s += rect(IX0, 922, 452, 40, M.timberS, ik(3)) + rect(566, 922, SX - 566, 40, M.timberS, ik(3)) + `<path d="${wobD(wob(IX0, 934, SX, 934, 9, 1.5, 80))}" stroke="${mix(M.timberS, "#ffffff", 0.12)}" stroke-width="2" fill="none"/>`;
  for (let i = 0; i < 13; i++) { const x0 = SX + i * DX, y0 = SY + (i + 1) * DY; s += poly([[x0, y0], [x0 + DX + 10, y0], [x0 + DX + 10, y0 + 12], [x0, y0 + 12]], mix(M.timber, "#ffffff", 0.1), ik(2.8)) + rect(x0 + 2, y0, DX + 6, 4, mix(M.timber, M.plaster, 0.22)); }
  s += poly([[SX, SY + 4], [SX + 13 * DX + 10, SY + 13 * DY + 12], [SX + 13 * DX + 10, SY + 13 * DY + 50], [SX, SY + 44]], "none", "") + poly([[SX - 6, SY + 20], [SX + 13 * DX, SY + 13 * DY + 36], [SX + 13 * DX, SY + 13 * DY + 56], [SX - 6, SY + 40]], M.timberS, ik(2.8));
  s += rect(SX - 12, 790, 24, 140, M.timber, ik(3)) + `<circle cx="${SX}" cy="784" r="16" fill="${M.timber}" ${ik(3)}/>` + line(SX, 800, SX + 13 * DX, 800 + 13 * DY - 8, INK, 9 / 1) + line(SX, 800, SX + 13 * DX, 800 + 13 * DY - 8, M.timber, 6);
  for (let i = 1; i < 13; i++) s += line(SX + i * DX, 800 + i * DY * 0.955, SX + i * DX, SY + (i + 1) * DY, M.timberS, 5);
  s += bell(SX + 24, 798, 1.9, { kind: "brass" }) + pool(SX + 30, 850, 40, "#ffd890", 0.35 * M.lampK, 1);
  // landing wall lamp (the lamp-lit plaster of the stairwell) + its pool
  s += rect(760, 540, 14, 30, M.timberS, ik(2.4)) + path("M748,540 L786,540 L780,512 L754,512 Z", mix(M.lamp, "#fff0dc", 0.4), ik(2.6)) + pool(767, 560, 280 * fl, M.lamp, 0.55 * M.lampK, 1.1);
  // ground + snow bottom 6 %
  s += rect(50, 1805, 980, 8, M.timberS) + snowGround(M, 1805, 1990, 91);
  // the creature on the stairs (placeholder, all fours, head up-left at the lamp-lit plaster), chain trailing 6 steps behind it
  const kr = st.kr ?? ph, oxs = -DX * step, oys = -DY * step;
  const hx = 612, hy = 742, hip = [868, 1138];
  s += `<g transform="translate(${n(oxs)},${n(oys)})">`;
  { const chainPts = []; let sx0 = hip[0] + 6, sy0 = hip[1] + 40; chainPts.push([sx0, sy0]); for (let i = 7; i < 13; i++) { const x0 = SX + i * DX, y0 = SY + (i + 1) * DY; if (x0 + DX * 0.5 > sx0) { chainPts.push([x0 + DX * 0.5, y0 - 6], [x0 + DX * 0.95, y0 - 6]); } }
    const k = 3.4; s += P(0, 0, k, linksAlong(chainPts.map(([a, b]) => [a / k, b / k]), k, { phase: step * 0.7 })); }
  if (kr) {
    const parts = (ex, c) => stroke([[hx + 40, hy + 40], [hip[0] - 120, hip[1] - 130], hip], 112, c, ex) + stroke([[hx + 50, hy + 90], [hx + 86, 960], [hx + 78, 1065]], 44, c, ex) + stroke([[hip[0] - 4, hip[1] + 20], [hip[0] + 14, 1250], [hip[0] + 6, 1312]], 50, c, ex) + stroke([[hip[0] - 40, hip[1] + 4], [hip[0] - 66, 1230], [hip[0] - 60, 1285]], 40, c, ex) + disc(hx, hy, 48, c, ex) + hornP(hx - 28, hy - 22, 96, -1, c, ex) + hornP(hx + 26, hy - 30, 100, 1, c, ex);
    s += silhouette(parts, M, th);
  }
  s += `</g>`;
  s += pool(767, 640, 200, M.lamp, 0.14 * M.lampK);
  const slots = { resi: { x: 212, y: 868, k: 2.6, note: "Resi lying in bed face to camera, head on the pillow at (160,800)" }, krampus: { x: hx + oxs, y: hy + oys, k: 1, h: 590, note: "all fours, head at the lamp-lit plaster, horns up; silhouette >= 30 % of frame height; rear hoof on step 8" }, door: { x: 480, y: 922, k: 1 }, chainEnd: { x: 1002, y: 1574 } };
  return { svg: frame(cam, s), slots, screen: Object.fromEntries(Object.entries(slots).map(([a, v]) => [a, camPt(cam, v)])) };
}

// frost crystals: seeded branches grown from (x,y) along ang, depth levels
function frostBranch(x, y, ang, len, depth, seed, w = 3) {
  if (depth <= 0 || len < 6) return "";
  const x1 = x + Math.cos(ang) * len, y1 = y + Math.sin(ang) * len;
  let s = `<path d="M${n(x)},${n(y)} L${n(x1)},${n(y1)}" stroke="#f4f8ff" stroke-width="${n3(w / ZK)}" stroke-linecap="round" fill="none"/>`;
  const a = 0.62 + hash(seed) * 0.3;
  s += frostBranch(x + (x1 - x) * 0.45, y + (y1 - y) * 0.45, ang - a, len * 0.52, depth - 1, seed * 3 + 1, w * 0.75) + frostBranch(x + (x1 - x) * 0.45, y + (y1 - y) * 0.45, ang + a, len * 0.52, depth - 1, seed * 3 + 2, w * 0.75);
  s += frostBranch(x1, y1, ang + jit(seed + 7, 0.25), len * 0.6, depth - 1, seed * 3 + 3, w * 0.7);
  return s;
}
// the cloven hoof silhouette (a dark shape, two toes + cleft), toes down: w px wide
const hoofShape = (cx, cy, w, col) => `<path d="M${n(cx - w * 0.5)},${n(cy - w * 0.4)} Q${n(cx - w * 0.56)},${n(cy + w * 0.1)} ${n(cx - w * 0.36)},${n(cy + w * 0.34)} L${n(cx - w * 0.04)},${n(cy + w * 0.3)} L${n(cx)},${n(cy - w * 0.1)} L${n(cx + w * 0.04)},${n(cy + w * 0.3)} L${n(cx + w * 0.36)},${n(cy + w * 0.34)} Q${n(cx + w * 0.56)},${n(cy + w * 0.1)} ${n(cx + w * 0.5)},${n(cy - w * 0.4)} Z" fill="${col}"/>`;

// ================================================================ SET 2: RESI'S ROOM + DOOR GAP (shots 2, 4, 5, 20)
// room 3.6 x 3.0 m at 3 px/cm: sloped ceiling, 4 dark beams, bed with red-check duvet (6 cm checks = 18 px), big square pillow, bedside lamp, plank door with sun-wheel rosette + iron latch
export function resiRoom(cam = CAM.resiRoom, t = 0, st = {}) {
  if (st.view === "gap") return resiGap(cam, t, st);
  ZK = Math.max(0.7, cam.z ?? 1);
  const th = st.threat ?? 0.3, M = mood(th), fl = flick(t, st.flicker ?? 1), wallC = mix(M.plaster, M.timber, 0.55);
  let s = full(M.timberS) + rect(0, 380, 1080, 1060, wallC);
  s += `<path d="${wobD(wob(0, 396, 1080, 396, 5, 3, 120))}" stroke="${M.timberS}" stroke-width="${n3(3 / ZK)}" fill="none"/>`;
  // sloped ceiling (boards run down the slope) + 4 dark beams
  s += poly([[0, 0], [1080, 0], [1080, 300], [0, 500]], mix(M.timber, M.timberS, 0.4), ik(3));
  for (let i = 0; i < 9; i++) { const x = i * 135; s += `<path d="M${x},0 L${x},${n(500 - x * 0.185)}" stroke="${M.timberS}" stroke-width="${n3(3 / ZK)}"/>`; }
  for (let i = 0; i < 4; i++) { const x = 90 + i * 270, y1 = 500 - x * 0.185; s += poly([[x - 36, 0], [x + 36, 0], [x + 36, y1 + 32], [x - 36, y1 + 40]], M.timber, ik(3)) + `<path d="M${x - 28},4 L${x - 28},${n(y1 + 28)}" stroke="${mix(M.timber, "#ffffff", 0.14)}" stroke-width="${n3(3 / ZK)}"/>`; }
  // door (right): plank door with a carved sun-wheel rosette and an iron latch; the warm hall light strip under it
  s += rect(752, 770, 290, 24, M.timber, ik(3)) + plankDoor(770, 780, 256, 650, M, 7, { rosette: 1, latch: 1, planks: 4 }) + rect(770, 1422, 256, 8, "#ffcf80") + pool(898, 1436, 260, "#ffcf80", 0.45, 0.22);
  // small window with frost (left)
  s += rect(110, 620, 190, 250, mix(M.sky[1], "#ffffff", 0.08), ik(3.2)) + stars(120, 290, 630, 860, 6, 5, 0.9) + `<circle cx="240" cy="690" r="22" fill="${M.moon}"/>` + `<path d="M205,620 v250 M110,745 h190" stroke="${M.timber}" stroke-width="${n3(9 / ZK)}"/>` + frostBranch(110, 870, -1.1, 96, 3, 3, 2.4) + frostBranch(300, 870, -2.0, 96, 3, 8, 2.4) + frostBranch(110, 620, 1.1, 70, 3, 13, 2) + rect(98, 866, 214, 14, M.timber, ik(2.6));
  // bed: headboard to the left wall, duvet 6 cm checks, big square pillow
  const ck = checkPat("#c8283a", "#fff0dc", 18);
  s += ck.def + rect(40, 900, 40, 540, M.timber, ik(3)) + rect(40, 900, 40, 12, mix(M.timber, "#ffffff", 0.12)) + rect(70, 1300, 640, 140, M.timberS, ik(3)) + rect(690, 1226, 30, 214, M.timber, ik(3));
  s += rect(78, 1196, 612, 100, "#e8e0f4", ik(3)) + path("M82,1214 Q200,1076 400,1100 Q600,1086 700,1200 L700,1310 L82,1310 Z", `url(#${ck.id})`, ik(3.2)) + path("M380,1100 Q600,1086 700,1200 L700,1310 L500,1310 Q470,1190 380,1100 Z", mix(M.timberS, "#c8283a", 0.4), `opacity="0.26"`) + `<path d="M120,1250 Q300,1190 500,1260 M110,1300 Q300,1250 640,1300" stroke="${M.timberS}" stroke-width="${n3(3 / ZK)}" fill="none" opacity="0.4"/>`;
  s += path("M96,1130 Q92,1010 214,1000 Q330,1006 336,1120 Q338,1170 214,1176 Q100,1176 96,1130 Z", "#f4eef8", ik(3.2)) + path("M260,1004 Q334,1020 336,1120 Q330,1160 270,1172 Z", mix("#f4eef8", M.snowS, 0.4)) + `<path d="M120,1050 Q170,1030 230,1048" stroke="${M.snowS}" stroke-width="${n3(3 / ZK)}" fill="none"/>`;
  s += tableLamp(578, 1292, 2.2, M, fl) + rect(520, 1300, 118, 140, M.timberS, ik(3)) + rect(520, 1300, 118, 10, mix(M.timberS, "#ffffff", 0.14)) + pool(560, 1100, 480, M.lamp, 0.55 * M.lampK, 0.9);
  s += `<rect x="0" y="1440" width="1080" height="480" fill="${M.timberS}"/>`;
  for (let i = 0, y = 1440; y < 1920; i++) { const h = 36 + i * 14; s += rect(0, y, 1080, h, mix(M.timber, M.timberS, 0.1 + hash(i + 5) * 0.5)) + `<path d="M0,${n(y)} L1080,${n(y)}" stroke="${INK}" stroke-width="${n3(3 / ZK)}"/>`; for (let j = 0; j < 3; j++) { const jx = hash(i * 7 + j) * 1080; s += `<path d="M${n(jx)},${n(y)} l${n(jit(i + j, 8))},${h}" stroke="${M.timberS}" stroke-width="3"/>`; } y += h; }
  s += `<path d="M770,1432 L1026,1432 L1180,1700 L610,1700 Z" fill="#ffcf80" opacity="0.22" ${SCR}/>`;
  const slots = { door: { x: 898, y: 1430, k: 3 }, doorFromHall: { x: 898, y: 1430, k: 3, note: "shot 20 from her doorway: use hall()" }, bed: { x: 380, y: 1300, k: 3 } };
  return { svg: frame(cam, s), slots, screen: Object.fromEntries(Object.entries(slots).map(([a, v]) => [a, camPt(cam, v)])) };
}
// DOOR GAP close (shots 4-5): floor-level camera, the door's bottom edge across the frame at Y 46 % (y 883), the light strip 3 cm tall (10 px/cm = 30 px), warm #ffcf80 from the hall.
// st { hoof 0..1 (enters the strip from the right, stops at 0.5, leaves left at 1), frost 0..1 (white crystals spread from the gap across the floorboards toward camera), shadow 0|1 (two leg shadows cut the strip) }
export function resiGap(cam = CAM.resiGap, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const th = st.threat ?? 0.3, M = mood(th), hoof = st.hoof ?? 0, frost = st.frost ?? 0, shadow = st.shadow ?? 0, Y0 = 883, SH = 30;
  let s = full(M.timberS) + plankDoor(-20, -40, 1120, Y0 + 40, M, 17, { rosette: 0, latch: 0, planks: 6 });
  s += rosette(560, 380, 190, mix(M.timber, "#ffffff", 0.1), M.timberS, "sun") + rect(840, 470, 170, 26, "#2a2630", ik(3)) + `<circle cx="1000" cy="484" r="14" fill="#6c6f86" ${ik(2)}/>`;
  // the light strip: warm hall light, with the hoof / leg shadows cutting it
  s += rect(0, Y0, 1080, SH, "#ffcf80") + rect(0, Y0, 1080, 6, mix("#ffcf80", "#ffffff", 0.5)) + `<path d="M0,${Y0} L1080,${Y0}" stroke="${INK}" stroke-width="${n3(3 / ZK)}"/>`;
  const hx = lerp(1230, -150, hoof);
  if (hoof > 0 && hoof < 1) s += `<clipPath id="ksgc"><rect x="0" y="${Y0}" width="1080" height="${SH}"/></clipPath><g clip-path="url(#ksgc)">${hoofShape(hx, Y0 + 14, 300, "#150c1c")}</g>`;
  if (shadow) for (const dx of [-62, 62]) s += `<rect x="${n(hx + dx - 36)}" y="${Y0}" width="72" height="${SH}" fill="#150c1c" opacity="0.92"/>`;
  // floorboards run away from the camera to the door, frost spreads toward camera
  s += rect(0, Y0 + SH, 1080, 1920 - Y0 - SH, mix(M.timber, M.timberS, 0.35));
  for (let i = -8; i <= 8; i++) { const x1 = 540 + i * 125, x0 = 540 + i * 36; s += `<path d="M${x0},${Y0 + SH} L${x1},1960" stroke="${INK}" stroke-width="${n3(3 / ZK)}" opacity="0.8"/><path d="M${x0 + 8},${Y0 + SH} L${x1 + 20},1960" stroke="${mix(M.timber, "#ffffff", 0.12)}" stroke-width="${n3(2 / ZK)}" opacity="0.4"/>`; if (hash(i + 40) > 0.4) s += ell(540 + i * 60 + (i * 30), 1100 + hash(i) * 600, 16, 6, M.timberS, "opacity=\"0.8\""); }
  s += `<path d="M${-10},${Y0 + SH} L${1090},${Y0 + SH} L1500,1920 L-420,1920 Z" fill="url(#ksfan)" ${SCR}/>`.replace("url(#ksfan)", "#ffcf80\" fill-opacity=\"0.34");
  if (shadow) s += `<path d="M${n(hx - 98)},${Y0 + SH} L${n(hx - 26)},${Y0 + SH} L${n(hx - 120)},1500 L${n(hx - 330)},1500 Z M${n(hx + 26)},${Y0 + SH} L${n(hx + 98)},${Y0 + SH} L${n(hx + 330)},1500 L${n(hx + 120)},1500 Z" fill="#150c1c" opacity="0.5"/>`;
  if (frost > 0) {
    let f = "";
    for (let i = 0; i < 16; i++) { const x = 40 + i * 66 + jit(i, 14), len = (60 + hash(i * 3 + 1) * 140) * frost * (1 + (1 - Math.abs(x - 540) / 540) * 1.8); f += frostBranch(x, Y0 + SH + 2, Math.PI / 2 + jit(i * 5 + 2, 0.5), len, 3, i * 11 + 1, 4); }
    f += `<path d="M0,${Y0 + SH} L1080,${Y0 + SH}" stroke="#f4f8ff" stroke-width="${n3((8 + 14 * frost) / ZK)}" opacity="${op(0.6 * frost)}"/>`;
    s += `<g opacity="${op(0.35 + 0.65 * frost)}">${f}</g>` + `<path d="M0,${Y0 + SH + 4} L1080,${Y0 + SH + 4} L1080,${n(Y0 + SH + 4 + 120 * frost)} L0,${n(Y0 + SH + 4 + 120 * frost)} Z" fill="#e8f0ff" opacity="${op(0.2 * frost)}"/>`;
  }
  const slots = { hoof: { x: hx, y: Y0 + 12, k: 10 } };
  return { svg: frame(cam, s), slots, screen: Object.fromEntries(Object.entries(slots).map(([a, v]) => [a, camPt(cam, v)])) };
}

// ================================================================ SET 3: STAIRS low (shot 3)
// camera at step height, looking up 8 steps (f 1000, eye 0.45 m over the floor, steps 0.19 m high / 0.26 m deep, first riser at z 1.16)
export function stairsLow(cam = CAM.stairsLow, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const th = st.threat ?? 0.3, M = mood(th), fl = flick(t, st.flicker ?? 1), up = clamp(st.chainUp ?? 0), f = 1000, CY = 0.45, N = 8, ZR = 0.9, RH = 0.19, TD = 0.26;
  const zS = (i) => ZR + TD * i, YS = (i) => RH * i, X = (x, z) => 540 + x * f / z, Yp = (y, z) => 960 - (y - CY) * f / z, pr = (x, y, z) => [X(x, z), Yp(y, z)];
  let s = full(mix(M.timberS, M.sky[0], 0.4)) + poly([pr(-0.62, 0, 0.4), pr(0.62, 0, 0.4), pr(0.62, 0, ZR + TD), pr(-0.62, 0, ZR + TD)], mix(M.timber, M.plaster, 0.3), ik(3));
  // side walls: dark timber, converging; the left wall carries the banister
  const wallPoly = (xw) => poly([pr(xw, 0, 0.5), pr(xw, 3.2, 0.5), pr(xw, 3.2, 4.4), pr(xw, 1.9, 4.4)], mix(M.timber, M.plaster, 0.28), ik(3));
  s += wallPoly(-0.62) + wallPoly(0.62);
  for (let j = 0; j < 8; j++) { const y = 0.25 + j * 0.4; for (const xw of [-0.62, 0.62]) s += `<path d="M${pt(pr(xw, y, 0.5))} L${pt(pr(xw, y + 0.9, 4.4))}" stroke="${M.timberS}" stroke-width="${n3(3 / ZK)}" opacity="0.7"/>`; }
  s += poly([pr(-0.62, 3.2, 0.5), pr(0.62, 3.2, 0.5), pr(0.62, 1.9, 4.4), pr(-0.62, 1.9, 4.4)], mix(M.timberS, M.timber, 0.4), ik(3));
  // the dark at the top + the landing light
  s += poly([pr(-0.62, 1.9, 4.4), pr(0.62, 1.9, 4.4), pr(0.62, 1.52, 4.4), pr(-0.62, 1.52, 4.4)], mix(M.timberS, "#000000", 0.4));
  // steps far -> near: tread top, then riser (worn: lighter centre)
  const chainD = (i) => 0.66 + (i - 1) * (RH + TD);   // arc length (m) of the chain path at the base of riser i
  const dEnd = 0.66 + up * 4 * (RH + TD), links = [], SP = 0.052;
  for (let d = SP * 0.5, m = 0; d <= dEnd + 1e-6; d += SP, m++) {   // the link positions on the 3D path (floor, then riser, tread, riser, ...)
    let X0 = 0.04 + jit(m + 3, 0.012), Yv, Zv, own;
    if (d < 0.66) { Zv = 0.5 + d * (zS(1) - 0.5) / 0.66; Yv = 0.02; own = 0; }
    else { const e = d - 0.66, i = Math.floor(e / (RH + TD)) + 1, r = e - (i - 1) * (RH + TD); if (r < RH) { Zv = zS(i) - 0.02; Yv = YS(i - 1) + r; own = i * 2; } else { Zv = zS(i) + (r - RH); Yv = YS(i) + 0.012; own = i * 2 + 1; } }
    const near = dEnd - d, hop = near < 0.16 ? Math.sin(clamp(near / 0.16) * Math.PI) * 0.045 * Math.sin(Math.PI * clamp((up * 4) % 1 === 0 ? 0 : ((up * 4) % 1) * 1.6)) : 0;
    links.push({ m, X: X0, Y: Yv + hop, Z: Zv, own });
  }
  for (let i = N; i >= 1; i--) {
    const wornC = mix(M.timber, M.plaster, 0.16), base = mix(M.timber, M.timberS, 0.3);
    const tr = [pr(-0.55, YS(i), zS(i)), pr(0.55, YS(i), zS(i)), pr(0.55, YS(i), zS(i + 1)), pr(-0.55, YS(i), zS(i + 1))];
    if (YS(i) < CY) s += poly(tr, mix(base, M.plaster, 0.1), ik(2.8)) + poly([pr(-0.2, YS(i), zS(i)), pr(0.2, YS(i), zS(i)), pr(0.2, YS(i), zS(i + 1)), pr(-0.2, YS(i), zS(i + 1))], wornC, `opacity="0.6"`);
    for (const l of links) if (l.own === i * 2 + 1) s += linkAt(l, f, M);
    const rv = [pr(-0.55, YS(i - 1), zS(i)), pr(0.55, YS(i - 1), zS(i)), pr(0.55, YS(i), zS(i)), pr(-0.55, YS(i), zS(i))];
    s += poly(rv, base, ik(2.8)) + ell(540, (rv[0][1] + rv[2][1]) / 2, (rv[1][0] - rv[0][0]) * 0.3, (rv[0][1] - rv[2][1]) * 0.28, wornC, `opacity="0.55"`) + `<path d="M${pt(rv[3])} L${pt(rv[2])}" stroke="${mix(M.timber, M.plaster, 0.25)}" stroke-width="${n3(5 * f / zS(i) / 160 / ZK)}"/>`;
    for (let q = 0; q < 3; q++) s += `<path d="M${n(lerp(rv[0][0], rv[1][0], 0.2 + q * 0.3))},${n(rv[2][1])} l${n(jit(i * 3 + q, 5))},${n(rv[0][1] - rv[2][1])}" stroke="${M.timberS}" stroke-width="${n3(2 / ZK)}" opacity="0.6"/>`;
    for (const l of links) if (l.own === i * 2) s += linkAt(l, f, M);
  }
  for (const l of links) if (l.own === 0) s += linkAt(l, f, M);
  // light from the landing above: a pool at the top of the stairs + its spill down the steps
  s += pool(540, 520, 700, M.lamp, 0.95 * M.lampK * fl, 0.9) + pool(540, 760, 420, "#ffcf80", 0.4 * M.lampK, 1.2) + pool(540, 1250, 520, "#ffcf80", 0.22 * M.lampK, 0.6);
  // banister (left): rail rising with the steps, balusters, the newel post with the cowbell
  const rail = []; for (let i = 0; i <= N; i++) rail.push(pr(-0.5, YS(i) + 0.9, zS(i) + 0.04)); rail.unshift(pr(-0.5, 1.0, 1.0));
  s += `<path d="M${rail.map(pt).join(" L")}" stroke="${INK}" stroke-width="${n3(11 / ZK)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${rail.map(pt).join(" L")}" stroke="${mix(M.timber, "#ffffff", 0.14)}" stroke-width="${n3(7 / ZK)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (let i = 0; i <= N; i++) { const a = pr(-0.5, YS(i), zS(i) + 0.04), b = pr(-0.5, YS(i) + 0.9, zS(i) + 0.04); s += line(a[0], a[1], b[0], b[1], M.timberS, 3 + 22 / (zS(i) * 4)) + line(a[0], a[1], b[0], b[1], INK, 1.4); }
  { const a = pr(-0.5, 0, 1.0), b = pr(-0.5, 1.1, 1.0); s += rect(a[0] - 40, b[1], 80, a[1] - b[1], M.timber, ik(3)) + rect(a[0] - 40, b[1], 10, a[1] - b[1], mix(M.timber, "#ffffff", 0.12)) + `<circle cx="${n(a[0])}" cy="${n(b[1] - 26)}" r="46" fill="${M.timber}" ${ik(3)}/>` + bell(a[0] + 46, b[1] + 70, 8, { kind: "brass" }); }
  const slots = { chainEnd: { x: 540, y: 960 } };
  return { svg: frame(cam, s), slots, screen: {} };
}
function linkAt(l, f, M) {
  const x = 540 + l.X * f / l.Z, y = 960 - (l.Y - 0.45) * f / l.Z, k = f / l.Z / 100, flat = l.m % 2 === 0;
  return `<g transform="translate(${n(x)},${n(y - 1.2 * k)}) rotate(${n(-12 + jit(l.m + 5, 18))}) scale(${n3(k)})">` + (flat ? `<ellipse cx="0" cy="0" rx="3" ry="2" fill="${OBJ.iron}" ${pk(k, 2.6)}/><ellipse cx="0" cy="0" rx="1.5" ry="0.8" fill="#14101c"/><path d="M-2.6,-0.9 Q0,-2.4 2.6,-0.9" fill="none" stroke="${OBJ.rust}" stroke-width="0.55"/>` : `<ellipse cx="0" cy="0" rx="3" ry="0.95" fill="${OBJ.iron}" ${pk(k, 2.4)}/>`) + `</g>`;
}

// ================================================================ SET 4: UPSTAIRS HALL (shots 20-31)
// 5.5 m deep, 1.6 m wide, ceiling 2.4 m, crossbeam underside 2.25 m at z 3.0; camera at Resi's door (eye 1.3 m, f 1100, z 0.6 .. 6.1)
// st { state "night"(threat 0.6) | "attack"(1) | "held", scrape 0..1, kr 1|0, heldAt {x,y} }
export function hall(cam = CAM.hall, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const state = st.state || "night", th = st.threat ?? (state === "attack" ? 1 : 0.6), M = mood(th), fl = flick(t, st.flicker ?? 1), ph = st.ph ?? 1;
  const f = 1100, CY = 1.3, ZE = 6.1, HW = 0.8, HC = 2.4, pr = (x, y, z) => [540 + x * f / z, 960 - (y - CY) * f / z], wallC = mix(M.plaster, M.timber, 0.3);
  const wp = (side, z, y) => pr(side * HW, y, z);   // a point on a side wall
  let s = full(M.timberS);
  // end wall, ceiling, floor, side walls
  s += poly([pr(-HW, 0, ZE), pr(HW, 0, ZE), pr(HW, HC, ZE), pr(-HW, HC, ZE)], wallC, ik(3));
  s += poly([pr(-HW, HC, 0.5), pr(HW, HC, 0.5), pr(HW, HC, ZE), pr(-HW, HC, ZE)], mix(M.timber, M.timberS, 0.35), ik(3));
  for (let i = 1; i < 9; i++) s += `<path d="M${pt(pr(-HW + i * 0.2, HC, 0.5))} L${pt(pr(-HW + i * 0.2, HC, ZE))}" stroke="${M.timberS}" stroke-width="${n3(2.4 / ZK)}"/>`;
  const FL = mix(M.timber, M.plaster, 0.22);
  s += poly([pr(-HW, 0, 0.5), pr(HW, 0, 0.5), pr(HW, 0, ZE), pr(-HW, 0, ZE)], FL, ik(3));
  for (let i = 1; i < 8; i++) s += `<path d="M${pt(pr(-HW + i * 0.2, 0, 0.5))} L${pt(pr(-HW + i * 0.2, 0, ZE))}" stroke="${INK}" stroke-width="${n3(2.4 / ZK)}" opacity="0.7"/>`;
  for (const sd of [-1, 1]) {
    s += poly([wp(sd, 0.5, 0), wp(sd, ZE, 0), wp(sd, ZE, HC), wp(sd, 0.5, HC)], sd < 0 ? wallC : mix(wallC, M.timberS, 0.12), ik(3));
    s += poly([wp(sd, 0.5, 0), wp(sd, ZE, 0), wp(sd, ZE, 0.14), wp(sd, 0.5, 0.14)], M.timber, ik(2.4));          // skirting
    for (const pz of [1.5, 3.0, 4.5, 6.0]) s += poly([wp(sd, pz - 0.06, 0), wp(sd, pz + 0.06, 0), wp(sd, pz + 0.06, HC), wp(sd, pz - 0.06, HC)], M.timber, ik(2.6));   // dark timber posts between the plaster panels
    s += poly([wp(sd, 0.5, 2.02), wp(sd, ZE, 2.02), wp(sd, ZE, HC), wp(sd, 0.5, HC)], M.timber, ik(2.4));      // the plate along the top
  }
  // doors: Resi's (left, camera side, z 0.65-1.4), Fini's (right, middle, z 2.7-3.5) with the crayon drawing, the parents' (right, far end, z 5.0-5.7, closed)
  const doorQ = (sd, z0, z1, fill) => poly([wp(sd, z0, 0), wp(sd, z1, 0), wp(sd, z1, 2.0), wp(sd, z0, 2.0)], fill, ik(3));
  s += doorQ(-1, 0.7, 1.5, M.timber) + doorQ(1, 2.7, 3.5, M.timber) + doorQ(1, 5.0, 5.7, M.timber);
  for (const [sd, z0, z1] of [[-1, 0.7, 1.5], [1, 2.7, 3.5], [1, 5.0, 5.7]]) { for (let i = 1; i < 4; i++) s += `<path d="M${pt(wp(sd, lerp(z0, z1, i / 4), 0))} L${pt(wp(sd, lerp(z0, z1, i / 4), 2.0))}" stroke="${M.timberS}" stroke-width="${n3(2.6 / ZK)}"/>`; const c = wp(sd, lerp(z0, z1, 0.5), 1.5); s += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(f / lerp(z0, z1, 0.5) * 0.08)}" fill="${mix(M.timber, "#ffffff", 0.12)}" stroke="${INK}" stroke-width="${n3(2 / ZK)}"/>`; }
  { // Fini's crayon drawing pinned on his door (paper in the door plane: u along z, v height)
    const q = (u, v) => wp(1, lerp(2.82, 3.38, u), lerp(0.85, 1.55, v)), sc = f / 3.1;
    s += poly([q(0, 0), q(1, 0), q(1, 1), q(0, 1)], "#f4ecd8", ik(2.4));
    s += `<circle cx="${n(q(0.2, 0.8)[0])}" cy="${n(q(0.2, 0.8)[1])}" r="${n(sc * 0.045)}" fill="#ffd23f"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i / 8 * TAU, c = q(0.2, 0.8); return `<path d="M${n(c[0] + Math.cos(a) * sc * 0.06)},${n(c[1] + Math.sin(a) * sc * 0.06)} l${n(Math.cos(a) * sc * 0.04)},${n(Math.sin(a) * sc * 0.04)}" stroke="#ffd23f" stroke-width="${n3(2.2 / ZK)}" stroke-linecap="round"/>`; }).join("");
    for (let i = 0; i < 4; i++) { const b = q(0.2 + i * 0.16, 0.22), h = i === 1 ? 0.12 : 0.2; s += `<path d="M${n(b[0])},${n(b[1])} l0,${n(-sc * 0.15 * (1 - h))} M${n(b[0] - sc * 0.03)},${n(b[1] - sc * 0.1)} l${n(sc * 0.06)},0 M${n(b[0])},${n(b[1])} l${n(-sc * 0.02)},${n(sc * 0.07)} M${n(b[0])},${n(b[1])} l${n(sc * 0.02)},${n(sc * 0.07)}" stroke="#2a2630" stroke-width="${n3(2 / ZK)}" fill="none" stroke-linecap="round"/><circle cx="${n(b[0])}" cy="${n(b[1] - sc * 0.17)}" r="${n(sc * 0.022)}" fill="none" stroke="#2a2630" stroke-width="${n3(1.8 / ZK)}"/>`; }
    const d0 = q(0.82, 0.22); s += `<path d="M${n(d0[0] - sc * 0.06)},${n(d0[1] - sc * 0.04)} l${n(sc * 0.1)},0 M${n(d0[0] - sc * 0.06)},${n(d0[1] - sc * 0.04)} l0,${n(sc * 0.06)} M${n(d0[0] + sc * 0.04)},${n(d0[1] - sc * 0.04)} l0,${n(sc * 0.06)}" stroke="#8a5028" stroke-width="${n3(4 / ZK)}" stroke-linecap="round"/>`;
    const k0 = q(0.88, 0.86); s += `<path d="M${n(k0[0])},${n(k0[1])} l${n(-sc * 0.014)},${n(-sc * 0.03)} M${n(k0[0])},${n(k0[1])} l${n(sc * 0.014)},${n(-sc * 0.03)} M${n(k0[0] - sc * 0.01)},${n(k0[1])} l0,${n(sc * 0.07)} l${n(sc * 0.02)},0" stroke="#1a1620" stroke-width="${n3(2.6 / ZK)}" fill="none" stroke-linecap="round"/>`;   // the scribbled black horned figure in the corner, second watch only
    s += `<circle cx="${n(q(0.5, 0.97)[0])}" cy="${n(q(0.5, 0.97)[1])}" r="3" fill="#c8283a"/>`;
  }
  // the end: a window (moonlight), the cold patch on the floor, a holy-water font by the parents' door
  const wq = [pr(-0.3, 1.0, ZE), pr(0.3, 1.0, ZE), pr(0.3, 2.0, ZE), pr(-0.3, 2.0, ZE)];
  s += poly(wq, mix(M.moon, M.sky[2], 0.45), ik(3)) + `<path d="M${pt(pr(0, 1.0, ZE))} L${pt(pr(0, 2.0, ZE))} M${pt(pr(-0.3, 1.5, ZE))} L${pt(pr(0.3, 1.5, ZE))}" stroke="${M.timber}" stroke-width="${n3(5 / ZK)}"/>`;
  s += poly([pr(-0.3, 0, 4.4), pr(0.3, 0, 4.4), pr(0.3, 0, ZE - 0.1), pr(-0.3, 0, ZE - 0.1)], M.moon, `opacity="${op(0.5)}" ${SCR}`) + poly([pr(-0.3, 0, 5.2), pr(0.3, 0, 5.2), pr(0.3, 0, ZE - 0.1), pr(-0.3, 0, ZE - 0.1)], M.moon, `opacity="0.35" ${SCR}`);
  { const c = wp(1, 4.75, 1.25), sc = f / 4.75 * 0.01; s += `<g transform="translate(${n(c[0])},${n(c[1])}) scale(${n3(sc)})">` + path("M-8,0 L8,0 L6,8 L-6,8 Z", "#8a8aa0", ik(3 / sc)) + path("M-9,-3 L9,-3 L8,0 L-8,0 Z", "#b8b8cc", ik(3 / sc)) + `<path d="M-1,-18 L-1,-8 M-4,-14 L2,-14" stroke="${INK}" stroke-width="${n3(3 / sc)}" /></g>`; }
  // runner rug: red / blue stripes
  for (let i = 0, z = 0.5; z < ZE - 0.05; i++, z += 0.25) { const z1 = Math.min(ZE, z + 0.25); s += poly([pr(-0.3, 0.004, z), pr(0.3, 0.004, z), pr(0.3, 0.004, z1), pr(-0.3, 0.004, z1)], i % 2 ? "#c8283a" : "#2f4aa8", ik(2)); if (i % 2) s += poly([pr(-0.3, 0.004, z + 0.08), pr(0.3, 0.004, z + 0.08), pr(0.3, 0.004, z + 0.12), pr(-0.3, 0.004, z + 0.12)], "#fff0dc", "opacity=\"0.7\""); }
  s += poly([pr(-0.3, 0.004, 0.5), pr(-0.27, 0.004, 0.5), pr(-0.27, 0.004, ZE), pr(-0.3, 0.004, ZE)], "#fff0dc", "opacity=\"0.5\"");
  // the crossbeam (underside 2.25 m, thick) at z 3.0
  { const a = pr(-HW, 2.25, 3.0), b = pr(HW, 2.25, 3.0), c = pr(HW, HC, 3.0), d = pr(-HW, HC, 3.0), z2 = 3.18, e = pr(-HW, 2.25, z2), g = pr(HW, 2.25, z2);
    s += poly([e, g, pr(HW, 2.25, 3.0), pr(-HW, 2.25, 3.0)], mix(M.timber, M.timberS, 0.5), ik(3)) + poly([a, b, c, d], M.timber, ik(3.4)) + `<path d="M${pt(a)} L${pt(b)}" stroke="${mix(M.timber, "#ffffff", 0.16)}" stroke-width="${n3(3 / ZK)}"/>`; }
  // light: the night light (small amber wall lamp, left wall z 2.3, pool 200 px) + the moon square
  const lp = wp(-1, 2.3, 1.55);
  s += rect(lp[0] - 7, lp[1] - 14, 18, 30, M.timberS, ik(2.4)) + path(`M${n(lp[0] - 10)},${n(lp[1] - 14)} L${n(lp[0] + 22)},${n(lp[1] - 14)} L${n(lp[0] + 16)},${n(lp[1] - 36)} L${n(lp[0] - 4)},${n(lp[1] - 36)} Z`, mix(M.lamp, "#fff0dc", 0.4), ik(2.4)) + pool(lp[0] + 20, lp[1], 200 * fl, M.lamp, 0.7 * M.lampK, 1);
  s += pool(540, pr(0, 1.5, ZE)[1], 220, M.moon, 0.28);
  // the creature placeholder (standing, 2.3 m, horns scrape the crossbeam) + the scrape
  const ft = pr(0, 0, 3.05), kh = 2.3 * f / 3.05, kr = st.kr ?? (ph && state !== "held");
  if (kr) s += phKrampus(ft[0], ft[1], kh, M, { pose: "stand" });
  const sc = clamp(st.scrape ?? 0);
  if (sc > 0) { const hp = pr(0, 2.27, 3.0); s += `<path d="M${n(hp[0] - 90 * sc)},${n(hp[1] + 4)} L${n(hp[0] + 70 * sc)},${n(hp[1] + 1)}" stroke="#d8c0a0" stroke-width="${n3(3 / ZK)}" stroke-linecap="round"/>` + Array.from({ length: 6 }, (_, i) => `<circle cx="${n(hp[0] + jit(i * 3 + 1, 70) * sc)}" cy="${n(hp[1] + 14 + i * 9 * sc + t * 0 + hash(i) * 12)}" r="${n(1.6 + hash(i + 4) * 1.6)}" fill="#e8d0a8"/>`).join(""); }
  // held: everything dark violet except the lamp pool (shot 31)
  const heldAt = st.heldAt || { x: 540, y: 880 };
  if (state === "held") { const id = uid("ksh"); s += `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${heldAt.x}" cy="${heldAt.y}" r="620"><stop offset="0" stop-color="#2a1850" stop-opacity="0"/><stop offset="0.45" stop-color="#2a1850" stop-opacity="0"/><stop offset="1" stop-color="#2a1850" stop-opacity="0.7"/></radialGradient>` + `<rect x="-2400" y="-2400" width="6000" height="7000" fill="url(#${id})"/>` + pool(heldAt.x, heldAt.y, 340, M.lamp, 0.55 * M.lampK, 1); }
  if (state === "attack") s += pool(540, 960, 700, "#ff4a5a", 0.12);
  const slots = { krampus: { x: ft[0], y: ft[1], k: 1, h: kh, note: "standing under the crossbeam, 2.3 m: horns touch the beam (scrape)" }, resiDoor: { x: wp(-1, 1.1, 0)[0], y: wp(-1, 1.1, 0)[1] }, finiDoor: { x: wp(1, 3.1, 0)[0], y: wp(1, 3.1, 0)[1] }, parentsDoor: { x: wp(1, 5.35, 0)[0], y: wp(1, 5.35, 0)[1] }, heldFaces: heldAt };
  return { svg: frame(cam, s), slots, screen: Object.fromEntries(Object.entries(slots).map(([a, v]) => [a, camPt(cam, v)])) };
}

// ================================================================ SET 5: FINI'S ROOM (shots 24, 26 background)
// small room, bed under a slanted ceiling, the knitted rabbit, a star night-light (#ffe08a) on the bedside chair, a wooden toy horse; the door opens from the hall side: the horned shadow falls across the bed (shadow 0..1)
export function finiRoom(cam = CAM.finiRoom, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const th = st.threat ?? 0.3, M = mood(th), fl = flick(t, st.flicker ?? 1), sh = clamp(st.shadow ?? 0), door = clamp(st.door ?? 1), wallC = mix(M.plaster, M.timber, 0.55);
  let s = full(M.timberS) + rect(0, 300, 1080, 1100, wallC);
  s += poly([[0, 0], [1080, 0], [1080, 300], [560, 300], [0, 640]], mix(M.timber, M.timberS, 0.4), ik(3));
  for (let i = 0; i < 7; i++) s += `<path d="M${i * 100},0 L${i * 100},${n(640 - i * 100 * 0.58 > 300 ? 640 - i * 58 : 300)}" stroke="${M.timberS}" stroke-width="${n3(3 / ZK)}"/>`;
  s += poly([[0, 640], [560, 300], [0, 300]], wallC) + `<path d="M0,640 L560,300" stroke="${INK}" stroke-width="${n3(4 / ZK)}"/>` + poly([[0, 300], [0, 640], [60, 600]], M.timber, ik(2.4));
  s += poly([[420, 0], [500, 0], [500, 300], [420, 300]], M.timber, ik(3));
  // stars on the wall (sticker stars) + the hall door (right), opens from the hall side
  s += [[700, 520], [790, 640], [640, 700]].map(([x, y], i) => `<path d="M${x},${y - 14} l4,10 l10,0 l-8,6 l3,10 l-9,-6 l-9,6 l3,-10 l-8,-6 l10,0 Z" fill="#ffe08a" opacity="0.7"/>`).join("");
  s += rect(790, 360, 280, 1040, mix(M.sky[1], "#000000", 0.5), ik(3.2)) + rect(790, 360, 280, 40, M.timber, ik(3));
  s += poly([[790, 360], [790 + 150 * door, 380], [790 + 150 * door, 1380], [790, 1400]], M.timber, ik(3.2)) + (door > 0.05 ? rosette(790 + 80 * door, 760, 54, mix(M.timber, "#ffffff", 0.1), M.timberS, "edel") : "");
  s += `<path d="M790,1400 L${n(940 + 0)},1400 L${n(840 - 520)},1760 L${n(790 - 700)},1760 Z" fill="${M.lamp}" opacity="${op(0.3 * door)}" ${SCR}/>`;
  // the bed under the slant: headboard left, a plain wool blanket with stripes, the pillow, the knitted rabbit
  s += rect(30, 880, 36, 520, M.timber, ik(3)) + rect(60, 1290, 600, 110, M.timberS, ik(3)) + rect(640, 1210, 28, 190, M.timber, ik(3));
  s += rect(66, 1110, 570, 100, "#e8e0f4", ik(3)) + path("M70,1130 Q220,1000 420,1040 Q580,1030 640,1160 L640,1300 L70,1300 Z", "#5a78b8", ik(3.2)) + path("M380,1040 Q580,1030 640,1160 L640,1300 L480,1300 Q460,1140 380,1040 Z", "#3a5390", "opacity=\"0.5\"");
  for (let i = 0; i < 4; i++) s += `<path d="M${130 + i * 120},1090 Q${150 + i * 120},1200 ${130 + i * 110},1300" stroke="#e8e0f4" stroke-width="${n3(9 / ZK)}" fill="none" opacity="0.7"/>`;
  s += path("M84,1056 Q82,950 190,942 Q290,948 296,1050 Q296,1100 190,1104 Q88,1100 84,1056 Z", "#f4eef8", ik(3.2)) + path("M240,948 Q296,960 296,1050 Q292,1090 250,1100 Z", mix("#f4eef8", M.snowS, 0.4));
  // the knitted rabbit: cream wool body, long ears, stitch rows
  s += `<g transform="translate(300,1080)">` + path("M-30,0 Q-34,-40 -2,-48 Q34,-44 30,0 Z", "#e8d8c0", ik(3)) + path("M-18,-44 Q-26,-96 -12,-100 Q2,-96 -6,-44 Z", "#e8d8c0", ik(2.8)) + path("M8,-46 Q6,-100 22,-100 Q34,-92 20,-44 Z", "#e8d8c0", ik(2.8)) + path("M-15,-50 Q-20,-88 -12,-92 Q-6,-86 -9,-50 Z", "#e8a0a8") + `<circle cx="-8" cy="-26" r="2.6" fill="${INK}"/><circle cx="10" cy="-26" r="2.6" fill="${INK}"/>` + `<path d="M-24,-10 Q0,0 24,-10 M-26,-20 Q0,-12 26,-20" stroke="#b8a888" stroke-width="2" fill="none" stroke-dasharray="3 3"/></g>`;
  // the bedside chair + the star night-light, the wooden toy horse on the floor
  s += rect(700, 1210, 120, 14, M.timber, ik(3)) + rect(708, 1224, 12, 176, M.timber, ik(2.6)) + rect(800, 1224, 12, 176, M.timber, ik(2.6)) + rect(700, 1000, 14, 210, M.timber, ik(2.6)) + rect(706, 1000, 100, 10, M.timber, ik(2.6));
  s += `<path d="M760,1120 l16,-44 l16,44 l46,2 l-36,28 l14,44 l-40,-26 l-40,26 l14,-44 l-36,-28 Z" fill="#ffe08a" ${ik(2.6)} transform="translate(0,64) scale(1,1) translate(0,-64)" transform-origin="760 1110"/>`.replace(/ transform="translate\(0,64\)[^"]*"/, "").replace(" transform-origin=\"760 1110\"", "");
  s += pool(766, 1120, 330 * fl, "#ffe08a", 0.55 * M.lampK, 1);
  s += `<g transform="translate(560,1470) scale(1.5)">` + path("M-14,0 L-14,-16 Q-15,-22 -10,-23 L-7,-35 Q-6,-43 -1,-44 L4,-44 Q10,-44 11,-39 L14,-35 Q15,-34 14,-32 L8,-30 L6,-26 Q5,-21 6,-16 L6,0 L2,0 L1,-14 L-4,-14 L-6,0 Z", "#c98f55", ik(2.2)) + `<path d="M-9,-21 L-6,-35 Q-7,-40 -3,-42" fill="none" stroke="#7a4a2a" stroke-width="3.2" stroke-linecap="round"/><circle cx="5" cy="-39" r="1.4" fill="${INK}"/>` + rect(-16, 0, 26, 4, "#a06a3a", ik(2)) + `</g>`;
  s += pool(640, 1020, 520, M.lamp, 0.12 * M.lampK, 1);
  // floor
  s += rect(0, 1400, 1080, 520, mix(M.timber, M.timberS, 0.45));
  for (let i = 0, y = 1400; y < 1920; i++) { const h = 40 + i * 14; s += `<path d="M0,${n(y)} L1080,${n(y)}" stroke="${INK}" stroke-width="${n3(3 / ZK)}"/>` + rect(0, y, 1080, h, mix(M.timber, M.timberS, 0.1 + hash(i + 9) * 0.5), "opacity=\"0.6\""); y += h; }
  // the horned shadow of the Krampus falls across the bed from the door light (0 none .. 1 full): head, horns, shoulders, thrown on the wall + bed
  if (sh > 0) { const sx = lerp(900, 380, sh), sy = 1130, sc = 0.4 + sh * 0.8, id = uid("ksfs");
    s += `<g opacity="${op(0.78 * sh)}" ${MUL}><g transform="translate(${n(sx)},${n(sy)}) scale(${n3(sc)})">` + path("M-120,260 L-160,0 Q-150,-120 -70,-150 L-70,-200 Q-80,-250 -140,-300 Q-100,-300 -50,-230 L-30,-210 Q0,-216 30,-210 L50,-230 Q100,-300 140,-300 Q80,-250 70,-200 L70,-150 Q150,-120 160,0 L120,260 Z", "#1a0f3a") + `</g></g>` + `<path d="M${n(sx)},${n(sy)} L900,1100 L900,1400 Z" fill="#1a0f3a" opacity="${op(0.28 * sh)}"/>`; void id; }
  const slots = { fini: { x: 250, y: 1150, k: 3, rot: -90, note: "Fini asleep, head on the pillow (left), the rabbit beside him" }, door: { x: 940, y: 1400 } };
  return { svg: frame(cam, s), slots, screen: Object.fromEntries(Object.entries(slots).map(([a, v]) => [a, camPt(cam, v)])) };
}

// ================================================================ SET 6: FRONT DOOR + STUBE (shots 6-12; warm, MOODS -1)
// st.view "stube" (default): the room with the door burst open at the left; st.view "door": shot 9, through the open door over Nikolaus's shoulder onto the night lane
// st { flame 0..1 (the Advent flame bends toward the open door), snow 0..1 (30 flakes blow in), eyes 0..1 (door view: horned outline 60 px + two eyes #ffd0a0, glow 6 px) }
const EYES = { x: 700, y: 836 };   // shot 9 and shot 17 (set 7): the same gap between two trunks in the pine edge
const flakes = (t, amp, dirx, seed = 4, cnt = 30) => Array.from({ length: cnt }, (_, i) => { const u = (t * (0.28 + hash(seed + i) * 0.3) + hash(seed + i * 5)) % 1, x = lerp(60, 700, hash(seed + i * 3)) + u * 360 * dirx, y = lerp(520, 1380, hash(seed + i * 7)) + u * 160 + Math.sin(t * 2 + i) * 14; return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(2.6 + hash(seed + i * 9) * 3.2)}" fill="#ffffff" opacity="${op(amp * (1 - u * 0.6) * (0.55 + hash(i) * 0.4))}"/>`; }).join("");
function lane(Mo, y0, y1, vx, seed) {   // the night lane in perspective: snow from y0 (horizon) to y1, wheel ruts, banks
  let s = path(`${wobD(wob(-100, y0, 1200, y0, seed, 4, 90))} L1200,${y1} L-100,${y1} Z`, Mo.snow, ik(3)) + path(`${wobD(wob(-100, y0 + 4, 1200, y0 + 4, seed + 2, 4, 90))} L1200,${y0 + 60} L-100,${y0 + 60} Z`, Mo.snowS, "opacity=\"0.6\"");
  for (const sd of [-1, 1]) s += `<path d="M${vx + sd * 6},${y0 + 6} L${vx + sd * 520},${y1}" stroke="${Mo.snowS}" stroke-width="${n3(9 / ZK)}" fill="none" opacity="0.8"/><path d="M${vx + sd * 22},${y0 + 6} L${vx + sd * 620},${y1}" stroke="${Mo.snowS}" stroke-width="${n3(5 / ZK)}" fill="none" opacity="0.5"/>`;
  return s;
}
export function stube(cam = CAM.stube, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const th = st.threat ?? -1, M = mood(th), Mo = mood(0), fl = flick(t, st.flicker ?? 1), view = st.view || "stube";
  let s = "";
  if (view === "door") return doorLane(cam, t, st, M, Mo);
  s += full(M.timberS) + timberWall(0, 120, 1080, 1310, M, 41, 70, 0.12) + rect(0, 0, 1080, 130, M.timberS, ik(3)) + [90, 400, 700, 990].map((x) => rect(x - 28, 0, 56, 136, M.timber, ik(3)) + `<path d="M${x - 20},0 v130" stroke="${mix(M.timber, "#ffffff", 0.14)}" stroke-width="3"/>`).join("") + rect(0, 120, 1080, 22, M.timber, ik(3));
  // the front door opening (left): the night lane outside, snow blowing in, the leaf swung back
  s += rect(30, 560, 330, 870, Mo.sky[1], ik(3.4)) + `<clipPath id="ksdo"><rect x="32" y="562" width="326" height="866"/></clipPath><g clip-path="url(#ksdo)">` + sky(Mo, 560, 1250) + stars(30, 360, 570, 900, 14, 9) + moonAt(Mo, 250, 700, 56) + pines(30, 360, 1180, 120, 200, 55, Mo.pines, Mo.snow, 40) + lane(Mo, 1180, 1430, 190, 15) + `</g>`;
  s += rect(24, 548, 344, 24, M.timber, ik(3.2)) + rect(24, 560, 12, 880, M.timber, ik(3)) + rect(352, 560, 16, 880, M.timber, ik(3));
  s += poly([[368, 566], [500, 610], [500, 1396], [368, 1430]], M.timber, ik(3.4)) + [0, 1, 2, 3].map((i) => `<path d="M${368 + i * 33},${n(566 + i * 11)} L${368 + i * 33},${n(1430 - i * 8)}" stroke="${M.timberS}" stroke-width="${n3(3 / ZK)}"/>`).join("") + [0, 1, 2].flatMap((i) => [0, 1, 2, 3, 4, 5]).map((j, q) => `<circle cx="${n(384 + (q % 3) * 40)}" cy="${n(650 + Math.floor(q / 3) * 120 + (q % 3) * 10)}" r="5" fill="#4a4458" stroke="${INK}" stroke-width="1.6"/>`).join("") + `<circle cx="396" cy="980" r="26" fill="none" stroke="${INK}" stroke-width="9"/><circle cx="396" cy="980" r="26" fill="none" stroke="#4a4458" stroke-width="5"/>`;
  const sn = clamp(st.snow ?? 0); if (sn > 0) s += flakes(t, sn, 1, 4, 30) + `<path d="M30,1430 Q220,1380 520,1440 L520,1470 L30,1470 Z" fill="${Mo.snow}" opacity="${op(0.8 * sn)}"/>`;
  // the Rute (gold-painted birch rod, red ribbon) on the wall by the door, a coat rack with small boots
  s += `<path d="M562,300 L562,372" stroke="${OBJ.ribbon}" stroke-width="5"/>` + `<g transform="translate(562,372) rotate(180)">${birchRods(0, 0, 4.2, { gold: 1 })}</g>`;
  s += rect(520, 760, 130, 14, M.timberS, ik(3)) + [0, 1, 2].map((i) => `<path d="M${548 + i * 38},774 l0,22 q0,10 -12,6" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M${548 + i * 38},774 l0,22 q0,10 -12,6" stroke="#4a4458" stroke-width="4" fill="none" stroke-linecap="round"/>`).join("") + path("M552,796 Q528,860 534,960 L600,960 Q604,860 584,796 Z", "#3a5aa8", ik(3)) + path("M600,796 Q612,860 620,950 L650,950 Q640,860 626,796 Z", "#c8283a", ik(3));
  s += [[540, 1430, 1], [610, 1430, -1]].map(([x, y, d]) => `<g transform="translate(${x},${y}) scale(${d},1)">${path("M-18,0 L-18,-44 Q-18,-54 -6,-54 L8,-54 Q12,-30 22,-18 Q30,-8 30,0 Z", "#4a2a1c", ik(3))}${rect(-18, -48, 30, 8, "#f0e0c8", "")}</g>`).join("");
  // Herrgottswinkel (crucifix + dried flowers) top right, a shelf with Grandma's vase's EMPTY ring + the bowl of glued shards
  s += `<g transform="translate(900,330)"><path d="M0,-90 L0,90 M-48,-40 L48,-40" stroke="${INK}" stroke-width="${n3(26 / ZK)}" stroke-linecap="square"/><path d="M0,-90 L0,90 M-48,-40 L48,-40" stroke="#c89a5a" stroke-width="${n3(18 / ZK)}" stroke-linecap="square"/><circle cx="0" cy="-40" r="12" fill="#e0b890" ${ik(2.4)}/></g>`;
  s += [[820, 470, "#c8283a"], [980, 470, "#e8c25a"], [850, 280, "#a8a0d8"]].map(([x, y, c], i) => `<path d="M${x},${y} q${jit(i, 14)},-50 ${jit(i + 3, 24)},-96" stroke="#6a8a4a" stroke-width="4" fill="none"/><circle cx="${x + jit(i + 3, 24)}" cy="${y - 98}" r="9" fill="${c}"/><circle cx="${x + jit(i + 3, 24) - 10}" cy="${y - 80}" r="7" fill="${c}"/>`).join("");
  s += rect(700, 650, 340, 16, M.timberS, ik(3)) + rect(724, 666, 12, 34, M.timberS, ik(2.4)) + rect(1004, 666, 12, 34, M.timberS, ik(2.4)) + vaseShards(740, 648, 10.2, { ring: 1 });
  // the tiled stove (white tiles, blue rosettes) with a bench round it, glowing
  s += rect(650, 1330, 420, 100, M.timberS, ik(3)) + tiledStove(720, 840, 320, 500, M, { tile: 50, glow: 0.9 }) + rect(650, 1316, 420, 22, M.timber, ik(3)) + rect(650, 1316, 420, 6, mix(M.timber, "#ffffff", 0.16)) + pool(880, 1000, 460, M.lamp, 0.4 * M.lampK, 1);
  s += rect(0, 1430, 1080, 490, mix(M.timber, M.timberS, 0.35));
  for (let i = 0, y = 1430; y < 1920; i++) { const h = 44 + i * 16; s += `<path d="M0,${n(y)} L1080,${n(y)}" stroke="${INK}" stroke-width="${n3(3 / ZK)}"/>`; for (let j = 0; j < 4; j++) s += `<path d="M${n(hash(i * 5 + j) * 1080)},${n(y)} l${n(jit(i + j, 10))},${h}" stroke="${M.timberS}" stroke-width="3"/>`; y += h; }
  // corner table with the red-check cloth, the Advent wreath with ONE candle lit
  const ck = checkPat("#c8283a", "#fff0dc", 26);
  s += ck.def + `<path d="M300,1500 Q620,1440 960,1500 L1010,1560 Q650,1640 280,1560 Z" fill="url(#${ck.id})" ${ik(3.2)}/>` + path("M280,1560 Q650,1640 1010,1560 L1050,1770 Q650,1860 250,1770 Z", `url(#${ck.id})`, ik(3.2)) + path("M600,1620 Q820,1646 1010,1560 L1050,1770 Q800,1830 600,1800 Z", mix(M.timberS, "#c8283a", 0.4), "opacity=\"0.3\"");
  { const cx = 640, cy = 1528, bend = clamp(st.flame ?? 0);
    s += `<g transform="translate(${cx},${cy})">` + ell(0, 0, 110, 28, "#2f5a2a", ik(3)) + ell(0, -4, 82, 18, mix("#2f5a2a", M.timber, 0.2)) + Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU; return `<path d="M${n(Math.cos(a) * 96)},${n(Math.sin(a) * 24)} l${n(Math.cos(a) * 14)},${n(Math.sin(a) * 6 - 6)}" stroke="#4a8a3a" stroke-width="5" stroke-linecap="round"/>`; }).join("") + [[-70, -4], [-18, 10], [62, -2], [20, -16]].map(([x, y], i) => i === 3 ? "" : `<circle cx="${x}" cy="${y}" r="8" fill="#c8283a" ${ik(2)}/>`).join("");
    for (const [x, y, lit] of [[-52, 4, 0], [-14, 18, 0], [60, 6, 0], [16, -12, 1]]) { s += rect(x - 8, y - 66, 16, 66, lit ? "#fff0dc" : "#e8d4b8", ik(2.8)) + (lit ? "" : `<path d="M${x},${y - 66} l0,-6" stroke="${INK}" stroke-width="2.4"/>`); }
    const fx = 16, fy = -78, fb = bend * 30 + Math.sin(t * 6) * 2; s += `<path d="M${fx},${fy} Q${n(fx - 16 - fb * 0.2)},${n(fy - 22)} ${n(fx - fb * 1.6)},${n(fy - 50 * (1 - bend * 0.2))} Q${n(fx + 14)},${n(fy - 22)} ${fx},${fy} Z" fill="#ffb040"/><path d="M${fx},${fy} Q${n(fx - 7)},${n(fy - 14)} ${n(fx - fb * 0.8)},${n(fy - 28)} Q${n(fx + 6)},${n(fy - 14)} ${fx},${fy} Z" fill="#fff4c0"/>` + `</g>` + pool(cx + 16, cy - 100, 190 * fl, "#ffb040", 0.55 * M.lampK, 0.9); }
  s += pool(520, 700, 360 * fl, M.lamp, 0.22 * M.lampK, 1);
  // table legs
  s += rect(310, 1760, 40, 150, M.timber, ik(3)) + rect(940, 1760, 40, 150, M.timber, ik(3));
  const slots = { nikolaus: { x: 300, y: 1430, k: 2.2, note: "Nikolaus enters at the door (left)" }, doorSill: { x: 190, y: 1430 } };
  return { svg: frame(cam, s), slots, screen: Object.fromEntries(Object.entries(slots).map(([a, v]) => [a, camPt(cam, v)])) };
}
// shot 9: the open door, the night lane and the pine edge at Z 25; between two trunks a tall horned outline (60 px) and two pinpoint eyes for 1.2 s
function doorLane(cam, t, st, M, Mo) {
  const eyes = clamp(st.eyes ?? 0), sn = clamp(st.snow ?? 0.6);
  let s = full(M.timberS) + sky(Mo, 0, 1000) + stars(0, 1080, 0, 760, 40, 5) + moonAt(Mo, 230, 330, 110);
  s += pines(-60, 1140, 880, 150, 330, 61, Mo.pines, Mo.snow, 52);
  // two big trunks with the gap between them at EYES.x
  for (const tx of [EYES.x - 70, EYES.x + 70]) s += rect(tx - 26, 560, 52, 330, mix(Mo.pines, "#000000", 0.2), ik(3)) + `<path d="M${tx - 14},560 v330" stroke="${Mo.pines}" stroke-width="3"/>`;
  s += rect(EYES.x - 44, 640, 88, 250, mix(Mo.pines, "#000000", 0.5));
  if (eyes > 0) s += `<g opacity="${op(eyes)}"><path d="M${EYES.x},${EYES.y - 4} l-12,-14 l4,-22 l8,16 l8,-16 l4,22 Z" fill="#0a0618"/><rect x="${EYES.x - 12}" y="${EYES.y - 4}" width="24" height="52" rx="8" fill="#0a0618"/>` + [-8, 8].map((d) => `<circle cx="${EYES.x + d}" cy="${EYES.y + 8}" r="2.6" fill="#ffd0a0"/>` + pool(EYES.x + d, EYES.y + 8, 8, "#ffd0a0", 0.9)).join("") + `</g>`;
  s += lane(Mo, 880, 1500, EYES.x, 19) + flakes(t, sn, 1, 7, 30);
  // the doorway: heavy frame, studded leaf on the right, warm room light on the sill; the foreground left is where Nikolaus's shoulder goes
  s += rect(0, 0, 1080, 90, M.timber, ik(3.4)) + rect(0, 0, 90, 1920, M.timber, ik(3.4)) + rect(990, 0, 90, 1920, M.timber, ik(3.4)) + rect(0, 1500, 1080, 420, mix(M.timber, M.timberS, 0.35), ik(3.4)) + rect(0, 1500, 1080, 16, mix(M.timber, "#ffffff", 0.14));
  s += poly([[990, 90], [1080, 60], [1080, 1860], [990, 1500]], M.timberS, ik(3.2)) + pool(540, 1600, 500, M.lamp, 0.4 * M.lampK, 0.5) + pool(540, 1540, 380, "#ffb040", 0.3, 0.3);
  return { svg: frame(cam, s), slots: { shoulder: { x: 180, y: 1500, k: 1, note: "over Nikolaus's left shoulder (foreground, left)" }, gap: { x: EYES.x, y: EYES.y } }, screen: {} };
}

// ================================================================ SET 7: WINDOW + LANE (shots 13-19)
// st { wipe 0..1 (a clear circle, diameter 40 % of the window width at 1), trail 0..1 (the chain groove: 4 px dented line + shade edge), k3 0..1 (the third Krampus, 160 px, steps out of the pines at EYES.x),
//      empty 1|0 (shot 18: Papa's view, the lane EMPTY), turn 0..1 (shot 16: head turns too far toward camera, eyes glint), view "in" | "down" (shot 19) }
// the groove: lane point list in set px (from the pines to the yard); drawn up to st.trail
const GROOVE = [[EYES.x, 930], [690, 980], [640, 1050], [560, 1150], [470, 1250], [400, 1330], [370, 1400]];
function groovePath(trail) {   // the polyline up to `trail` of its length, as a point list
  const L = []; let tot = 0; for (let i = 1; i < GROOVE.length; i++) { L.push(Math.hypot(GROOVE[i][0] - GROOVE[i - 1][0], GROOVE[i][1] - GROOVE[i - 1][1])); tot += L[L.length - 1]; }
  const out = [GROOVE[0]]; let acc = 0, goal = tot * trail;
  for (let i = 1; i < GROOVE.length; i++) { if (acc + L[i - 1] <= goal) { out.push(GROOVE[i]); acc += L[i - 1]; } else { const u = (goal - acc) / L[i - 1]; out.push([lerp(GROOVE[i - 1][0], GROOVE[i][0], u), lerp(GROOVE[i - 1][1], GROOVE[i][1], u)]); break; } }
  return out;
}
const grooveSvg = (pts, Mo, w = 4) => pts.length < 2 ? "" : `<path d="${wobD(pts)}" stroke="${Mo.snowS}" stroke-width="${n3((w + 6) / ZK)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/><path d="${wobD(pts)}" stroke="${mix(Mo.snowS, "#2a1858", 0.4)}" stroke-width="${n3(w / ZK)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${wobD(pts.map(([x, y]) => [x + 3, y - 3]))}" stroke="${Mo.snow}" stroke-width="${n3(2 / ZK)}" fill="none" stroke-linecap="round" opacity="0.9"/>`;
export function windowLane(cam = CAM.windowLane, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const th = st.threat ?? 0.3, M = mood(th), Mo = M, wipe = clamp(st.wipe ?? 0), trail = clamp(st.trail ?? 0), k3 = clamp(st.k3 ?? 0), empty = st.empty ?? 0, ph = st.ph ?? 1, fl = flick(t, st.flicker ?? 1);
  if (st.view === "down") return laneDown(cam, t, st, M);
  let s = full(M.timberS) + timberWall(0, 0, 1080, 1920, M, 77, 74, 0.1);
  const WX = 120, WY = 300, WW = 840, WH = 1060, wc = [WX + WW * 0.42, WY + WH * 0.56];
  // outside through the window: sky, moon, the pine edge, the lane in snow, 4 lantern posts, the procession, the third Krampus
  s += `<clipPath id="kswi"><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}"/></clipPath><g clip-path="url(#kswi)">`;
  s += sky(Mo, WY, 1000) + stars(WX, WX + WW, WY, 800, 24, 33) + moonAt(Mo, 760, 520, 70);
  s += pines(WX - 40, WX + WW + 40, 960, 130, 270, 71, Mo.pines, Mo.snow, 46);
  s += rect(EYES.x - 36, 830, 72, 130, mix(Mo.pines, "#000000", 0.45));
  for (const [hx, hh] of [[250, 120], [850, 110]]) s += rect(hx, 960 - hh, 100, hh, mix(Mo.timber, Mo.pines, 0.5), ik(2.4)) + poly([[hx - 10, 960 - hh], [hx + 50, 960 - hh - 50], [hx + 110, 960 - hh]], Mo.snow, ik(2.4)) + rect(hx + 30, 960 - hh * 0.6, 22, 24, Mo.lamp, "") ;
  s += lane(Mo, 960, 1360, EYES.x, 23);
  const lp = [[330, 1010, 0.55], [880, 1000, 0.5], [270, 1130, 0.8], [960, 1170, 0.9]];
  for (const [x, y, sc] of lp) s += rect(x - 3 * sc, y - 120 * sc, 6 * sc, 120 * sc, "#2a2630", ik(2)) + rect(x - 10 * sc, y - 144 * sc, 20 * sc, 26 * sc, Mo.lamp, ik(2)) + pool(x, y - 130 * sc, 130 * sc * fl, "#ffb040", 0.7 * Mo.lampK, 1);
  const showFigs = !empty;
  if (showFigs) {   // the procession, small in the mid distance: Nikolaus + 2 chained costume Krampuses (placeholders 90-120 px)
    const base = 1060; s += phPerson(470, base, 118, {}) + phKrampus(540, base + 6, 104, Mo, {}) + phKrampus(404, base + 8, 96, Mo, {});
    s += chainPx(418, base - 40, 470, base - 52, 8, 1.2, { fist: 0 }) + chainPx(484, base - 48, 536, base - 40, 8, 1.2, { fist: 0 });
    s += phKrampus(EYES.x + k3 * 8, 950 + k3 * 8, 160, Mo, { dir: -1 }).replace(/^/, k3 > 0 ? "" : "<g opacity=\"0\">") + (k3 > 0 ? "" : "</g>");
    if (st.turn) s += `<circle cx="${EYES.x + 8 - 20}" cy="${n(950 - 160 * 0.86)}" r="2.8" fill="#ffd0a0"/><circle cx="${EYES.x + 8 - 4}" cy="${n(950 - 160 * 0.86)}" r="2.8" fill="#ffd0a0"/>` + pool(EYES.x - 8, 950 - 138, 18, "#ffd0a0", 0.9);
  }
  if (trail > 0 && !empty) s += grooveSvg(groovePath(trail), Mo);
  s += `</g>`;
  // frost over the whole pane, a clear wiped circle, seeded ferns; then the frame
  const mid = uid("ksfm"), fid = uid("ksff");
  s += `<mask id="${mid}"><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="#fff"/><circle cx="${n(wc[0])}" cy="${n(wc[1])}" r="${n(WW * 0.2 * wipe)}" fill="#000"/></mask>`;
  s += `<g mask="url(#${mid})"><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="#dfe8ff" opacity="0.74"/><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="#ffffff" opacity="0.18" ${SCR}/>`;
  for (let i = 0; i < 10; i++) s += frostBranch(WX + hash(i * 3) * WW, WY + (i % 2 ? WH : 0), (i % 2 ? -1 : 1) * (Math.PI / 2) + jit(i, 0.7), 130 + hash(i + 8) * 130, 3, 5 + i * 7, 3.6);
  for (let i = 0; i < 6; i++) s += frostBranch(WX + (i % 2 ? WW : 0), WY + hash(i * 5) * WH, (i % 2 ? Math.PI : 0) + jit(i + 20, 0.6), 150 + hash(i) * 110, 3, 77 + i * 7, 3.6);
  s += `</g>`;
  if (wipe > 0) s += `<circle cx="${n(wc[0])}" cy="${n(wc[1])}" r="${n(WW * 0.2 * wipe)}" fill="none" stroke="#ffffff" stroke-width="${n3(5 / ZK)}" opacity="0.7"/><path d="M${n(wc[0] - WW * 0.2 * wipe * 0.7)},${n(wc[1] + WW * 0.2 * wipe * 0.7)} q${n(-30)},40 ${n(-14)},70" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.6"/>`;
  s += rect(WX - 26, WY - 26, WW + 52, WH + 52, "none", `stroke="${M.timber}" stroke-width="${n3(52 / ZK)}"`) + rect(WX - 2, WY - 2, WW + 4, WH + 4, "none", ik(3.4)) + rect(WX - 52, WY - 52, WW + 104, WH + 104, "none", ik(3.4));
  s += `<path d="M${WX + WW / 2},${WY} v${WH} M${WX},${WY + WH / 3} h${WW} M${WX},${WY + 2 * WH / 3} h${WW}" stroke="${INK}" stroke-width="${n3(22 / ZK)}"/><path d="M${WX + WW / 2},${WY} v${WH} M${WX},${WY + WH / 3} h${WW} M${WX},${WY + 2 * WH / 3} h${WW}" stroke="${M.timber}" stroke-width="${n3(16 / ZK)}"/>`;
  s += rect(WX - 70, WY + WH + 26, WW + 140, 40, M.timber, ik(3.2)) + rect(WX - 70, WY + WH + 26, WW + 140, 8, mix(M.timber, "#ffffff", 0.14)) + vaseShards(0, 0, 1).slice(0, 0);
  s += `<g transform="translate(0,${WY + WH + 26})">` + [[170, "#c8283a"], [260, "#e8c25a"]].map(([x, c]) => `<path d="M${x},0 q${jit(x, 6)},-60 ${jit(x + 3, 10)},-110" stroke="#6a8a4a" stroke-width="4" fill="none"/><circle cx="${x + jit(x + 3, 10)}" cy="-112" r="10" fill="${c}"/>`).join("") + `</g>`;
  s += pool(540, 1500, 700, M.lamp, 0.08 * M.lampK);
  s += rect(0, 1500, 1080, 420, mix(M.timber, M.timberS, 0.5)) + `<path d="${wobD(wob(0, 1500, 1080, 1500, 6, 2, 120))}" stroke="${INK}" stroke-width="${n3(3 / ZK)}" fill="none"/>`;
  const slots = { procession: { x: 470, y: 1060, k: 1, h: 118 }, krampus3: { x: EYES.x, y: 950, k: 1, h: 160 }, pines: { x: EYES.x, y: 880 } };
  return { svg: frame(cam, s), slots, screen: Object.fromEntries(Object.entries(slots).map(([a, v]) => [a, camPt(cam, v)])) };
}
// shot 19: tilt / push down: the groove curves off the lane across the yard and ends at the front door step (seen from above, frame bottom)
function laneDown(cam, t, st, M) {
  const trail = clamp(st.trail ?? 1);
  let s = full(mix(M.snow, M.timberS, 0.58)) + blob(540, 700, 700, 500, 5, mix(M.snowS, M.timberS, 0.5), "opacity=\"0.35\"", 14, 0.2);
  for (let i = 0; i < 40; i++) s += blob(hash(i * 3) * 1080, hash(i * 7 + 1) * 1500, 40 + hash(i) * 70, 10 + hash(i + 3) * 18, i * 13, M.snowS, "opacity=\"0.35\"", 8, 0.2);
  s += pool(540, 1500, 700, M.lamp, 0.4 * M.lampK, 0.6);
  const G = [[820, -40], [790, 200], [700, 520], [560, 820], [430, 1100], [400, 1360], [470, 1600]];
  const gp = G.slice(0, Math.max(2, Math.ceil(G.length * trail)));
  s += grooveSvg(gp, M, 14);
  s += rect(250, 1560, 560, 90, "#6a6a82", ik(3.4)) + rect(250, 1560, 560, 14, "#8a8aa2") + rect(300, 1650, 460, 90, "#5a5a74", ik(3.4)) + rect(220, 1740, 620, 180, M.snow, ik(3)) + rect(260, 1490, 540, 76, mix(M.lamp, "#ffe8b0", 0.4), ik(3.4)) + rect(520, 1490, 18, 76, M.timberS) + rect(300, 1700, 200, 40, M.snowS, "opacity=\"0.5\"");
  s += `<path d="M260,1490 L800,1490 L1000,1100 L60,1100 Z" fill="${M.lamp}" opacity="${op(0.28 * M.lampK)}" ${SCR}/>`;
  return { svg: frame(cam, s), slots: { step: { x: 540, y: 1650 } }, screen: {} };
}

// ================================================================ SET 8: FRONT STEP + YARD (shots 32-39)
// the house front from the yard (left), the front door open with warm light spilling, 3 stone steps with snow, Resi on the top step in a blanket (placeholder), the chain runs down the steps and 3 m across
// the snow to the Krampus crouched by a woodpile (placeholder, right); beyond, the pine edge and the moon. MORNING version (st.morning 1, MORN table): pink-gold, Papa in the doorway (placeholder),
// the chain lies across the snow to the open EMPTY iron collar, 14 cloven hoofprints (smaller and smaller) lead from the collar into the forest, a church tower far off in the valley.
// st { morning 1|0, moon 0..1 (1 up, 0 sunk behind the pines: shot 37), steam 0..1, resi 1|0, papa 1|0, prints 0..1, threat }
export function frontStep(cam = CAM.frontStep, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const morning = !!st.morning, th = st.threat ?? 0.4, M = morning ? MORN : mood(th), fl = flick(t, st.flicker ?? 1), ph = st.ph ?? 1, moon = clamp(st.moon ?? 1);
  const wallC = morning ? mix(M.plaster, M.timber, 0.4) : mix(M.plaster, M.timber, 0.55);
  const skyG = (y0, y1) => { const id = uid("kssk"); return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${M.sky.map((c, i) => `<stop offset="${i / 4}" stop-color="${c}"/>`).join("")}</linearGradient><rect x="-2400" y="${y0}" width="6000" height="${y1 - y0}" fill="url(#${id})"/>`; };
  let s = skyG(-1200, 1060);
  if (!morning) s += stars(-100, 1200, -100, 620, 40, 14) + moonAt(M, 830, lerp(1010, 330, ease(moon)), 130);
  else { s += pool(540, 1000, 900, "#ffd890", 0.4, 0.5); s += `<g transform="translate(150,930)">` + rect(-10, -88, 20, 88, mix(M.pines, "#ffffff", 0.35), ik(1.8)) + poly([[-14, -88], [14, -88], [0, -128]], "#9a4a4a", ik(1.8)) + rect(-18, -50, 36, 50, "#c8c0d8", ik(1.8)) + `</g>` + `<path d="M-200,960 Q150,930 520,962" stroke="${M.snowS}" stroke-width="3" fill="none" opacity="0.5"/>`; }
  s += rect(-2400, 1030, 6000, 300, mix(M.snow, M.snowS, 0.35)) + pines(380, 1260, 1040, 220, 430, 33, M.pines, M.snow, 58) + rect(380, 1030, 900, 30, M.pines);
  // the house front
  s += rect(-80, 520, 700, 760, M.timber, ik(3.4)) + timberWall(-80, 520, 700, 760, M, 91, 68, 0.1);
  s += poly([[-110, 530], [260, 360], [650, 530]], M.snow, ik(3.2)) + poly([[-96, 534], [260, 380], [630, 534]], M.timberS) + path(`${wobD(wob(-124, 536, 262, 350, 33, 4, 70))} ${wobD(wob(262, 350, 664, 536, 35, 4, 70)).replace("M", "L")} L664,566 L-124,566 Z`, M.snow, ik(3.2));
  for (let i = 0; i < 5; i++) s += poly([[-100 + i * 62 - 8, 566], [-100 + i * 62 + 8, 566], [-100 + i * 62 + jit(i, 2), 566 + 20 + hash(i * 7 + 2) * 38]], mix(M.snow, "#ffffff", 0.3), ik(2));
  // the carved balcony (dark timber, edelweiss rosettes)
  s += rect(-40, 650, 560, 24, M.timber, ik(3.2)) + rect(-40, 650, 560, 6, mix(M.timber, "#ffffff", 0.14)) + rect(-40, 750, 560, 16, M.timber, ik(3.2)) + [0, 1, 2, 3, 4].map((i) => rosette(10 + i * 112, 712, 36, mix(M.timber, "#ffffff", 0.08), M.timberS, "edel")).join("") + [0, 1, 2, 3, 4, 5].map((i) => rect(-24 + i * 108, 674, 12, 76, M.timber, ik(2.2))).join("") + path("M-40,650 L520,650 L520,640 L-40,640 Z", M.snow, ik(2.6));
  for (const wx of [20, 440]) s += rect(wx, 840, 120, 160, mix(morning ? "#ffb4a0" : M.lamp, "#000000", morning ? 0.25 : 0.55), ik(3)) + `<path d="M${wx + 60},840 v160 M${wx},920 h120" stroke="${M.timber}" stroke-width="8"/>`;
  // the open door: warm light spilling out, the steps (3 stone, snow on them)
  s += rect(262, 800, 196, 460, morning ? "#5a3a34" : mix(M.lamp, "#ffe8b0", 0.25), ik(3.6)) + rect(250, 788, 220, 20, M.timber, ik(3)) + rect(250, 800, 14, 462, M.timber, ik(3)) + rect(458, 800, 14, 462, M.timber, ik(3));
  s += poly([[262, 800], [262 + 70, 820], [262 + 70, 1240], [262, 1262]], M.timberS, ik(3)) + pool(360, 1000, 240, "#ffcf80", 0.7, 1.5);
  s += `<path d="M262,1262 L458,1262 L640,1760 L80,1760 Z" fill="${M.lamp}" opacity="${op((morning ? 0.08 : 0.36) * M.lampK)}" ${SCR}/>`;
  for (let i = 0; i < 3; i++) { const y = 1262 + i * 54, w = 250 + i * 70, x = 360 - w / 2; s += rect(x, y, w, 54, "#6a6a82", ik(3.4)) + rect(x, y, w, 12, "#8a8aa2") + path(`${wobD(wob(x - 4, y - 4, x + w + 4, y - 4, 70 + i, 3, 40))} L${x + w + 4},${y + 14} L${x - 4},${y + 14} Z`, M.snow, ik(2.4)); }
  // the yard snow
  s += snowGround(M, 1250, 1990, 7, -400, 1500).replace(/^/, "") ;
  s += rect(262, 1262, 196, 4, "#fff0d0", "") ;
  for (let i = 0; i < 3; i++) { const y = 1262 + i * 54, w = 250 + i * 70, x = 360 - w / 2; s += rect(x, y, w, 54, "#6a6a82", ik(3.4)) + rect(x, y, w, 12, "#8a8aa2") + path(`${wobD(wob(x - 4, y - 4, x + w + 4, y - 4, 70 + i, 3, 40))} L${x + w + 4},${y + 14} L${x - 4},${y + 14} Z`, M.snow, ik(2.4)); }
  s += `<path d="M262,1262 L458,1262 L640,1760 L80,1760 Z" fill="${M.lamp}" opacity="${op((morning ? 0.08 : 0.3) * M.lampK)}" ${SCR}/>`;
  for (let i = 0; i < 30; i++) s += `<path d="M${n(hash(i * 3) * 1080)},${n(1330 + hash(i * 7) * 560)} q10,-3 20,0" stroke="${M.snowS}" stroke-width="3" fill="none" opacity="0.45"/>`;
  // the woodpile (right) and the chain from the top step to the creature (night) / to the open collar (morning)
  s += `<g>` + rect(780, 1420, 300, 170, M.timberS, ik(3.4)) + Array.from({ length: 24 }, (_, i) => { const r = i % 8, c = Math.floor(i / 8); return `<circle cx="${n(800 + r * 36 + (c % 2) * 18)}" cy="${n(1445 + c * 52)}" r="${n(21 + hash(i) * 4)}" fill="${mix(M.timber, "#ffffff", 0.2)}" stroke="${INK}" stroke-width="${n3(3 / ZK)}"/><circle cx="${n(800 + r * 36 + (c % 2) * 18)}" cy="${n(1445 + c * 52)}" r="${n(10)}" fill="none" stroke="${M.timberS}" stroke-width="2"/>`; }).join("") + path("M770,1420 Q930,1388 1090,1420 L1090,1436 L770,1436 Z", M.snow, ik(2.6)) + `</g>`;
  const cx0 = 430, cy0 = 1296, kx = 900, ky = 1650;
  if (!morning) {
    s += chainPx(cx0, cy0, 470, 1440, 18, 3.2, { fist: 0 }) + chainPx(470, 1440, 800, 1585, 40, 3.2, { fist: 0 });
    if (st.resi ?? ph) s += phPerson(372, 1262, 275, {}) + path("M330,1100 Q372,1080 416,1100 L424,1262 L322,1262 Z", "#c8283a", "opacity=\"0.5\"");
    if (ph) s += phKrampus(kx, ky, 330, M, { pose: "crouch" });
    const stm = clamp(st.steam ?? 0); if (stm > 0) for (let i = 0; i < 4; i++) { const u = (t * 0.5 + i / 4) % 1; s += ell(kx - 70 - u * 40, ky - 270 - u * 80, 24 + u * 22, 14 + u * 10, "#fff4e0", `opacity="${op(0.5 * stm * (1 - u))}"`); }
    s += pool(kx - 60, ky - 130, 220, "#ffcf80", 0.22 * M.lampK);
  } else {
    s += chainPx(cx0, cy0, 470, 1440, 18, 3.2, { fist: 0 }) + chainPx(470, 1440, 830, 1565, 30, 3.2, { fist: 0 });
    s += collar(880, 1572, 3.4, { snow: M.snow, snowS: M.snowS, chain: 0 });
    const np = clamp(st.prints ?? 1); s += hoofprints(900, 1520, 2.6, { n: Math.round(14 * np), ang: 8, stride: 28, shrink: 0.62, snow: M.snow, snowS: M.snowS });
    if (st.papa ?? ph) s += phPerson(360, 1262, 440, {});
  }
  const slots = { resi: { x: 372, y: 1262, k: 1, h: 275, note: "Resi on the top step in a blanket" }, krampus: { x: kx, y: ky, k: 1, h: 330, note: "crouched by the woodpile" }, papa: { x: 360, y: 1262, h: 440 }, collar: { x: 880, y: 1572 } };
  return { svg: frame(cam, s), slots, screen: Object.fromEntries(Object.entries(slots).map(([a, v]) => [a, camPt(cam, v)])) };
}

// ================================================================ SET 9: PARENTS' ROOM (shot 35)
// dark bedroom, Mama asleep facing the wall, the window above the bed DARK (no light, so "the voice came from the doorway" cannot be her), moonlight on the duvet; one beat, 1 s. st { moon 0..1 (1) }
export function parentsRoom(cam = CAM.parentsRoom, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const th = st.threat ?? 0.2, M = mood(th), mo = clamp(st.moon ?? 1), wallC = mix(M.plaster, M.timber, 0.5);
  let s = full(M.timberS) + rect(0, 220, 1080, 1220, wallC);
  s += rect(0, 0, 1080, 240, mix(M.timber, M.timberS, 0.4), ik(3)) + [140, 540, 940].map((x) => rect(x - 34, 0, 68, 250, M.timber, ik(3))).join("") + rect(0, 200, 1080, 40, M.timber, ik(3));
  // the window above the bed: DARK, no sky, no moon, no stars
  s += rect(340, 360, 400, 360, "#0c0820", ik(3.6)) + `<path d="M540,360 v360 M340,540 h400" stroke="${M.timber}" stroke-width="${n3(16 / ZK)}"/>` + rect(320, 720, 440, 28, M.timber, ik(3)) + rect(326, 346, 428, 22, M.timber, ik(3));
  s += plankDoor(840, 440, 190, 1000, M, 12, { rosette: 1, planks: 3 }).slice(0, 0);
  // the bed (headboard at the back wall), Mama's back under the duvet, facing the wall (left), her hair on the pillow, Papa's side empty
  s += rect(150, 760, 780, 130, M.timber, ik(3.4)) + rect(150, 760, 780, 14, mix(M.timber, "#ffffff", 0.12)) + rect(150, 1250, 780, 190, M.timberS, ik(3.4));
  s += poly([[190, 880], [890, 880], [960, 1300], [120, 1300]], mix("#e8e0f4", M.plaster, 0.3), ik(3.2));
  s += path("M120,1300 Q540,1360 960,1300 L970,1400 Q540,1460 110,1400 Z", mix("#c8b8f0", M.timberS, 0.3), ik(3.2));
  s += path("M190,1050 Q300,990 430,1020 Q560,990 600,1100 Q620,1230 580,1300 L190,1300 Z", mix("#d8cce8", M.timberS, 0.15), ik(3.2)) + path("M430,1020 Q560,990 600,1100 Q620,1230 580,1300 L440,1300 Q470,1150 430,1020 Z", mix("#d8cce8", M.timberS, 0.5), "opacity=\"0.5\"");
  s += path("M250,900 Q260,830 340,826 Q440,830 440,900 Q440,960 340,964 Q250,960 250,900 Z", "#e8e0f4", ik(3.2)) + path("M260,930 Q250,880 290,862 Q330,850 350,880 Q372,930 330,960 Q290,968 260,930 Z", "#2a1a22", ik(2.8));   // the pillow + her dark hair seen from behind
  s += path("M600,900 Q760,890 860,920 L880,1000 Q760,1010 600,990 Z", "#cfc4e4", ik(3)) + path("M580,1010 Q740,1000 880,1040 L900,1180 Q740,1150 580,1160 Z", mix("#d8cce8", M.timberS, 0.3), "opacity=\"0.45\"");
  // moonlight on the duvet (from off the left, not from the window): a pale diagonal patch
  s += poly([[300, 1180], [560, 1100], [690, 1300], [380, 1330]], M.moon, `opacity="${op(0.5 * mo)}" ${SCR}`) + poly([[430, 1130], [560, 1100], [650, 1250], [520, 1260]], M.moon, `opacity="${op(0.25 * mo)}" ${SCR}`);
  s += pool(430, 1120, 520, M.moon, 0.2 * mo, 0.7);
  // floor + a bedside lamp (OFF) + clothes chair
  s += rect(0, 1440, 1080, 480, mix(M.timber, M.timberS, 0.45));
  for (let i = 0, y = 1440; y < 1920; i++) { const h = 44 + i * 16; s += `<path d="M0,${n(y)} L1080,${n(y)}" stroke="${INK}" stroke-width="${n3(3 / ZK)}"/>`; y += h; }
  s += rect(30, 1180, 80, 262, M.timberS, ik(3)) + path("M10,1180 L130,1180 L112,1100 L28,1100 Z", mix(M.plaster, M.timberS, 0.4), ik(3)) + `<path d="M840,440 L840,1440 L1030,1440 L1030,440" fill="none" stroke="${M.timber}" stroke-width="10"/>`;
  s += pool(960, 1380, 520, M.moon, 0.14 * mo, 0.5);
  const slots = { mama: { x: 400, y: 1160, k: 3, note: "asleep on her side, back to camera, facing the wall (left)" } };
  return { svg: frame(cam, s), slots, screen: Object.fromEntries(Object.entries(slots).map(([a, v]) => [a, camPt(cam, v)])) };
}

// ================================================================ SET 10: YOUR DOOR (shots 40-42)
// a modern apartment hallway at night from inside: white front door with a peephole, shoe rack, a coat on a hook, a small light-switch glow (#a0c8ff). Bells and chains outside (sound only).
// st.view "door" | "peep" (shot 41: fisheye circle r 46 % of the width: a snowy street, a Nikolaus holding TWO chains, THREE Krampuses; placeholders) | "gap" (shot 42: floor level under the door, a free chain end slides in: chainIn 0..1, 60 cm, the end link biggest at 0.9, then cut)
export function yourDoor(cam = CAM.yourDoor, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const th = st.threat ?? 0.15, M = mood(th), view = st.view || "door", ph = st.ph ?? 1;
  const wallC = mix(M.plaster, M.timberS, 0.66), doorC = mix("#f4f2fa", M.timberS, 0.55), glow = "#a0c8ff";
  if (view === "peep") return peephole(cam, t, st, M, ph);
  if (view === "gap") return doorGapModern(cam, t, st, M);
  let s = full(mix(wallC, M.timberS, 0.5)) + rect(0, 0, 1080, 1560, wallC);
  s += rect(0, 1500, 1080, 420, mix(M.timber, M.timberS, 0.2), ik(3)) + [0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${i * 180},1500 L${i * 180 - 200 + i * 20},1920" stroke="${INK}" stroke-width="${n3(2.4 / ZK)}" opacity="0.5"/>`).join("") + rect(0, 1470, 1080, 38, mix("#e8e4f2", M.timberS, 0.4), ik(3));
  // the door: white, flat panels, peephole, chain latch, deadbolt
  s += rect(250, 150, 580, 1330, doorC, ik(3.6)) + rect(210, 120, 660, 40, "#e0dcea", ik(3.4)) + rect(210, 120, 40, 1360, "#e0dcea", ik(3.4)) + rect(830, 120, 40, 1360, "#e0dcea", ik(3.4));
  s += rect(310, 220, 460, 400, mix(doorC, M.snowS, 0.12), ik(2.6)) + rect(310, 700, 460, 700, mix(doorC, M.snowS, 0.12), ik(2.6)) + `<circle cx="540" cy="420" r="22" fill="#2a2630" stroke="${INK}" stroke-width="${n3(3 / ZK)}"/><circle cx="540" cy="420" r="9" fill="#0a0818"/><circle cx="534" cy="414" r="3" fill="#a0c8ff" opacity="0.7"/>`;
  s += rect(690, 840, 56, 150, "#c8c4d4", ik(3)) + rect(700, 880, 36, 60, "#8a869c", ik(2.4)) + rect(690, 1010, 56, 14, "#a8a4b8", ik(2.4)) + `<path d="M690,760 h-70 l10,-24 h50" fill="none" stroke="#a8a4b8" stroke-width="${n3(6 / ZK)}"/>`;
  // the light switch + its glow, the shoe rack (left), the coat on a hook (right), a small mat
  s += rect(920, 830, 70, 110, "#e8e4f2", ik(3)) + rect(940, 850, 30, 70, glow, ik(2)) + pool(955, 885, 230, glow, 0.7, 1) + pool(540, 700, 760, glow, 0.22, 1.2);
  s += rect(30, 1180, 190, 300, "#4a4458", ik(3.2)) + [0, 1, 2].map((i) => rect(30, 1180 + i * 100, 190, 14, "#6a6478", ik(2.4))).join("") + [[56, 1166, "#c8283a"], [130, 1166, "#3a5aa8"], [60, 1262, "#2a2630"], [140, 1268, "#e8c25a"], [100, 1366, "#6a4a3a"]].map(([x, y, c]) => path(`M${x - 18},${y + 14} L${x - 18},${y - 6} Q${x - 14},${y - 16} ${x - 2},${y - 14} Q${x + 8},${y} ${x + 36},${y + 4} Q${x + 44},${y + 14} ${x + 40},${y + 14} Z`, c, ik(2.4))).join("");
  s += `<path d="M910,120 v50" stroke="${INK}" stroke-width="8"/><path d="M910,150 h54 M886,170 q-20,0 -20,20" stroke="#a8a4b8" stroke-width="7" fill="none"/>` + path("M900,180 Q870,200 872,420 Q870,640 904,740 L1020,740 Q1050,640 1050,420 Q1050,260 1004,196 Z", "#3a3a62", ik(3.4)) + path("M1004,196 Q1050,260 1050,420 Q1050,640 1020,740 L980,740 Q1010,560 1004,196 Z", "#2a2a4a") + rect(906, 148, 110, 18, "#a8a4b8", ik(2.4));
  s += rect(380, 1496, 320, 34, "#8a4a5a", ik(3)) + `<path d="M390,1510 h300" stroke="#c8a8b0" stroke-width="3" stroke-dasharray="8 6"/>`;
  s += `<path d="M250,1480 L830,1480 L880,1700 L200,1700 Z" fill="#a0c8ff" opacity="0.1" ${SCR}/>`;
  const slots = { peephole: { x: 540, y: 420 } };
  return { svg: frame(cam, s), slots, screen: Object.fromEntries(Object.entries(slots).map(([a, v]) => [a, camPt(cam, v)])) };
}
// the peephole's fisheye: a barrel map of a street scene authored in lens coordinates (-1.4 .. 1.4); the circle is r = 46 % of the width
function peephole(cam, t, st, M, ph) {
  const R = 0.46 * W, C = [540, 960], f = ([x, y]) => { const r2 = x * x + y * y, k = 1 / (1 + 0.42 * r2); return [C[0] + x * k * R * 1.12, C[1] + y * k * R * 1.12]; };
  const P2 = (a, fill, ex = "") => `<path d="M${a.map((p) => pt(f(p))).join(" L")} Z" fill="${fill}" ${ex}/>`;
  const dense = (a) => a.flatMap((p, i) => { const q = a[(i + 1) % a.length]; return Array.from({ length: 10 }, (_, j) => [lerp(p[0], q[0], j / 10), lerp(p[1], q[1], j / 10)]); });
  const Q = (a, fill, ex = "") => P2(dense(a), fill, ex), id = uid("kspc");
  let s = full("#4a4462") + [0, 1].map((i) => rect(60, 120 + i * 1000, 960, 760, "none", ik(3.4))).join("") + `<clipPath id="${id}"><circle cx="${C[0]}" cy="${C[1]}" r="${R}"/></clipPath><g clip-path="url(#${id})">`;
  s += Q([[-1.6, -1.6], [1.6, -1.6], [1.6, 0.1], [-1.6, 0.1]], `url(#${uid("kspg")})`).replace(/url\(#[^)]*\)/, mix(M.sky[2], M.sky[4], 0.3)) + Q([[-1.6, -1.6], [1.6, -1.6], [1.6, -0.6], [-1.6, -0.6]], M.sky[1], "opacity=\"0.9\"") + `<circle cx="${n(f([-0.7, -0.6])[0])}" cy="${n(f([-0.7, -0.6])[1])}" r="38" fill="${M.moon}"/>`;
  s += Q([[-1.6, 0.1], [1.6, 0.1], [1.6, 1.7], [-1.6, 1.7]], M.snow) + Q([[-1.6, 0.1], [1.6, 0.1], [1.6, 0.2], [-1.6, 0.2]], M.snowS);
  for (const [x0, w, h, c] of [[-1.5, 0.7, 0.55, M.timber], [-0.7, 0.6, 0.7, mix(M.timber, M.plaster, 0.2)], [0.5, 0.8, 0.6, mix(M.timber, M.plaster, 0.1)], [1.1, 0.6, 0.8, M.timber]]) s += Q([[x0, 0.1], [x0 + w, 0.1], [x0 + w, 0.1 - h], [x0 + w / 2, 0.1 - h - 0.2], [x0, 0.1 - h]], c, ik(2.6)) + Q([[x0 + 0.1, 0.0 - h * 0.3], [x0 + 0.26, 0.0 - h * 0.3], [x0 + 0.26, -h * 0.55], [x0 + 0.1, -h * 0.55]], M.lamp);
  // the lamp post + its pool, then Nikolaus with TWO chains and THREE Krampuses (placeholders), as a group
  const lp = f([0.7, -0.1]); s += rect(lp[0] - 4, lp[1] - 190, 8, 190, "#2a2630", "") + pool(lp[0], lp[1] - 190, 170, "#ffb040", 0.7, 1) + `<circle cx="${n(lp[0])}" cy="${n(lp[1] - 196)}" r="12" fill="${M.lamp}"/>`;
  if (ph) { const fy = (y) => f([0, y])[1], c0 = f([0, 0.55]), sc = 1 - 0.18 * 0.55;
    s += phKrampus(f([-0.62, 0.42])[0], fy(0.42), 240, M, { dir: 1 }) + phKrampus(f([0.5, 0.45])[0], fy(0.45), 250, M, { dir: -1 }) + phKrampus(f([0.0, 0.7])[0] + 30, fy(0.7), 340, M, { dir: 1 }) + phPerson(f([-0.22, 0.5])[0], fy(0.5), 300, {});
    s += chainPx(f([-0.22, 0.5])[0] - 20, fy(0.5) - 170, f([-0.62, 0.42])[0] + 30, fy(0.42) - 90, 26, 2, { fist: 0 }) + chainPx(f([-0.22, 0.5])[0] + 20, fy(0.5) - 170, f([0.5, 0.45])[0] - 30, fy(0.45) - 100, 26, 2, { fist: 0 }); void c0; void sc; }
  s += Array.from({ length: 28 }, (_, i) => `<circle cx="${n(C[0] + (hash(i * 3) - 0.5) * 2 * R)}" cy="${n(C[1] + (hash(i * 5 + 1) - 0.5) * 2 * R + ((t * 40 + i * 30) % 120))}" r="${n(1.6 + hash(i) * 2)}" fill="#ffffff" opacity="0.7"/>`).join("") + `</g>`;
  s += `<circle cx="${C[0]}" cy="${C[1]}" r="${R}" fill="none" stroke="#1a1620" stroke-width="${n3(18 / ZK)}"/><circle cx="${C[0]}" cy="${C[1]}" r="${R}" fill="url(#ksvig)" opacity="0.7"/>` + `<path d="M${C[0] - R * 0.7},${C[1] - R * 0.55} A${R * 0.9},${R * 0.9} 0 0 1 ${C[0] - R * 0.1},${C[1] - R * 0.9}" stroke="#ffffff" stroke-width="10" fill="none" opacity="0.16" stroke-linecap="round"/>`;
  s += `<circle cx="${C[0]}" cy="${C[1]}" r="${R + 24}" fill="none" stroke="#c8c4d4" stroke-width="${n3(18 / ZK)}" opacity="0.8"/>`;
  return { svg: frame(cam, s), slots: { street: { x: 540, y: 1100, note: "the street in the lens: Nikolaus + 2 chains + 3 Krampuses (placeholders)" } }, screen: {} };
}
// shot 42: floor level, the gap under the door; a free chain end slides in toward the camera (chainIn 0..1, 60 cm, the end link biggest at 0.9)
function doorGapModern(cam, t, st, M) {
  const ci = clamp(st.chainIn ?? 0), Y0 = 800, SH = 34, glow = "#a0c8ff";
  let s = full(M.timberS) + rect(0, 0, 1080, Y0, mix("#f4f2fa", M.timberS, 0.6), ik(3)) + [0, 1, 2].map((i) => rect(120 + i * 340, 120, 300, 640, mix("#f4f2fa", M.timberS, 0.5), ik(2.6))).join("") + rect(0, Y0 - 24, 1080, 24, mix("#e0dcea", M.timberS, 0.4), ik(3));
  s += rect(0, Y0, 1080, SH, "#cfe0ff") + rect(0, Y0, 1080, 6, "#ffffff", "opacity=\"0.8\"") + pool(540, Y0 + 16, 720, glow, 0.35, 0.18);
  s += rect(0, Y0 + SH, 1080, 1920 - Y0 - SH, mix(M.timber, M.timberS, 0.1));
  for (let i = -8; i <= 8; i++) s += `<path d="M${540 + i * 40},${Y0 + SH} L${540 + i * 140},1960" stroke="${INK}" stroke-width="${n3(2.6 / ZK)}" opacity="0.7"/>`;
  s += `<path d="M0,${Y0 + SH} L1080,${Y0 + SH} L1500,1920 L-420,1920 Z" fill="${glow}" opacity="0.1" ${SCR}/>`;
  if (ci > 0) {   // 60 cm of chain at 11 px/cm: grows toward the camera; the end link is the biggest at 0.9
    const links = 12, reach = ci * 620, sag = Math.sin(t * 1.4) * 4;
    for (let i = links; i >= 0; i--) { const u = i / links, d = reach * (1 - u * 0.94) + 0; if (d < 4) continue; const y = Y0 + SH + d, sc = 0.7 + 1.5 * (d / 620) + (ci >= 0.9 && i === 0 ? 0.35 : 0), x = 540 + sag * u + jit(i * 3 + 1, 6) - 20 * (1 - u);
      s += `<g transform="translate(${n(x)},${n(y)}) scale(${n3(sc)})">` + (i % 2 ? `<ellipse cx="0" cy="0" rx="34" ry="11" fill="${OBJ.iron}" stroke="${INK}" stroke-width="${n3(4 / (sc * ZK))}"/>` : `<ellipse cx="0" cy="0" rx="36" ry="24" fill="${OBJ.iron}" stroke="${INK}" stroke-width="${n3(4 / (sc * ZK))}"/><ellipse cx="0" cy="0" rx="17" ry="9" fill="#14101c"/><path d="M-30,-8 Q0,-26 30,-8" fill="none" stroke="${OBJ.rust}" stroke-width="3"/>`) + `</g>`; }
    s += `<path d="M${n(520)},${Y0 + SH} L${n(560)},${Y0 + SH} L${n(574)},${n(Y0 + SH + reach)} L${n(506)},${n(Y0 + SH + reach)} Z" fill="#14101c" opacity="0.2"/>`;
  }
  return { svg: frame(cam, s), slots: { gap: { x: 540, y: Y0 } }, screen: {} };
}

// ---------------------------------------------------------------- the set list: one function per set (SET 1-10), their light states and the default state keys
export const SETS = {
  1: { name: "cutaway", fn: cutaway, states: { night: { threat: 0 }, threat: { threat: 1 } } },
  2: { name: "resiRoom", fn: resiRoom, states: { room: { view: "room" }, gap: { view: "gap", hoof: 0.5, frost: 0.7, shadow: 1 } } },
  3: { name: "stairsLow", fn: stairsLow, states: { night: { chainUp: 0.6 } } },
  4: { name: "hall", fn: hall, states: { night: { state: "night" }, attack: { state: "attack", scrape: 1 }, held: { state: "held", heldAt: { x: 540, y: 900 } } } },
  5: { name: "finiRoom", fn: finiRoom, states: { night: { shadow: 0.7 } } },
  6: { name: "stube", fn: stube, states: { warm: { flame: 0.6, snow: 1 }, door: { view: "door", eyes: 1 } } },
  7: { name: "windowLane", fn: windowLane, states: { night: { wipe: 1, trail: 0.7, k3: 1 }, empty: { wipe: 1, empty: 1 }, down: { view: "down", trail: 1 } } },
  8: { name: "frontStep", fn: frontStep, states: { night: { steam: 1 }, morning: { morning: 1 } } },
  9: { name: "parentsRoom", fn: parentsRoom, states: { night: {} } },
  10: { name: "yourDoor", fn: yourDoor, states: { door: {}, peep: { view: "peep" }, gap: { view: "gap", chainIn: 0.9 } } },
};

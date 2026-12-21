// Krampus legend: SETS, PROPS and LIGHT as a code-drawn SVG library (prefix KS; spec storyboards/series/legend/krampus/DESIGN-SETS.md, v2 = Fable's check FABLE-CHECK.md, 3 Dec 2026).
// Same 2D screen-space convention as legend-perchta-sets.mjs: a set is drawn in 1080 x 1920 set px and framed by a camera cam = { x, y, z }
// (set point at the frame centre, z = zoom). Deterministic: hash() seeds only, no Math.random, no clock; animation takes t (seconds) or st keys.
// People and the Krampus creature are NOT drawn here: they are placeholder silhouettes (flat grey #6a6a7a at 0.5, rim 3.5 px) of the right size, and the props
// they own (item 10: who owns a prop draws it) are HOOKS: see useProps() below. A hook is called where the prop lies; until the owner's lib is registered a grey placeholder of the
// owner's size is drawn there.
//
// USAGE   import * as K from "./legend-krampus-sets.mjs";  K.resetIds();
//   svg = `<svg ...>${K.defs()}${K.cutaway(K.CAM.cutaway, t, st).svg}${K.vignette(0.3)}${K.grade()}</svg>`   (defs() once per page)
//   a set returns { svg, slots, screen } : slots = people/creature places in set px; screen = the same through camPt(cam, p).
//   cutaway also returns layers { back, chain, creature, banister, hands } (svg strings; svg = their concatenation, in this order): the near banister is drawn IN FRONT of the creature's hooves,
//   cannons and hocks, and the hands go over the rail (item 9): composite the real creature as  back + chain + creature + banister + hands.
//   a prop returns an svg string in LOCAL CM (base at y 0, up = -y): prop(x, y, k, st), k = px per cm.
//
// EXPORTS  MOODS  mood(threat)  MORN  CAM  SETS  defs()  vignette(a)  grade()  frame(cam,svg)  camPt(cam,p)  resetIds()  push6(t)  useProps(o)  OBJ  placeholders (phPerson, phKrampus)
//  MOODS = the one light table (warm stube -1 / night 0 / threat 1); mood(th) interpolates it (th -1..1) and returns { sky[0..4], moon, timber, timberS,
//   plaster (= snow), snowS, lamp, lampK, rim, pines, haloA }. MORN = the morning table. Night rule: mean luminance 22-40 %, near-black <= 30 %.
//  SETS (cam, t, st)  every one: st.threat -1..1 (set default in brackets), st.ph 1|0 placeholders (1), st.flicker 1|0 (1)
//   cutaway   SET 1  farmhouse section, FRAME 0 [threat 0.3]. st { step 0..1 (hoof lands + chain slides one step; default follows t: onset 0.4 s), resi 1|0, kr 1|0 }. CAM.cutaway; push6(t) = the 6 % push over 2.4 s.
//             slots: krampus (nose 583, 800), hooves (treads 3 and 5), hands (rail 2 and 4 treads below the newel), throat, chainPath (set px polyline: plumb, then down the treads, end ring flat on the ground floor 60 px clear of the wall).
//   resiRoom  SET 2  Resi's room: st { view "room"|"gap", hoof 0..1 (gap: 90 px strip, hoof 216 px enters from the right, 0.5 stops, 1 leaves left), frost 0..1 (haze + ferns 300 px), shadow 0|1 (two leg shadows 11 cm), threat [0.3] }
//   stairsLow SET 3  step-height view up 8 steps: st { chainUp 0..1 (0 = the end ring 240 px across, nearest; the chain lies in an S at 35 deg and is dragged up the steps), threat [0.3] }
//   hall      SET 4  upstairs hall 1.3 m wide, beam underside 2.10 m, lintels 1.95 m, camera 12 cm off centre: st { state "night"(threat 0.6)|"attack"(1)|"held", scrape 0..1 (6 dust flecks + scratch), kr 1|0 (placeholder, horn tops 2.12 m), heldAt {x,y} }
//   finiRoom  SET 5  st { shadow 0..1 (the creature's hall-stoop shadow, from the hook, falls across the bed), door 0..1 }
//   stube     SET 6  warm. st { view "stube"|"door", flame 0..1 (the Advent flame bends to the door), snow 0..1 (30 flakes blow in), eyes 0..1 (door view, shot 9: the creature's front silhouette 450 px #0e0a24 in a 220 px gap between two trunks, eye dots #ffd83a) }
//   windowLane SET 7 st { view "pane"|"through"|"down", wipe 0..1 (pane: clear circle 560 px across, y 760-1320), trail 0..1, k3 0..1 (third Krampus steps out of the pines), k3h (px, 640 in shot 14, 900 in shot 16), empty 1|0 (shot 18), turn 0..1 (shot 16) }
//             pane = shot 13; through = shots 14-16, 18 (camera inside the circle: frost rim in the corners only, 13 %); down = shot 19.
//   frontStep SET 8  st { view "wide"|"reverse"|"close"|"collar", morning 1|0, moon 0..1 (1 up, 0 behind the pines), steam 0..1, resi 1|0, papa 1|0, prints 0..1 }
//             wide = shots 33, 38; reverse = 34, 36, 37; close = 35, 36; collar = 39 (morning).
//   parentsRoom SET 9 st { moon 0..1 }  (shot 35: pillow height, 3/4, Mama's head placeholder 330 px)     yourDoor SET 10 st { view "door"|"peep"|"gap", chainIn 0..1 }
//  MISSING APIs 1-5, 10, 11 (4 Dec, SHOT-SPEC "MISSING APIs"; defaults leave every old output unchanged):
//   1 windowLane st { ph 1|0 (0 drops the grey procession + third Krampus), chain 1|0 (= ph), eyes 1|0 (= ph) }; slots (pane AND through, set px): nikolaus, costumeA, costumeB {x,y feet, h px, k}, krampus3 (through), chainAFist / chainACollar /
//     chainBFist / chainBCollar {x,y} (A = Nikolaus -> costume on the left, B = right); screen = the same through camPt.   2 yourDoor st { view "peep", ph 0 (also chain) }: the same slot names after the fisheye map (+ lens {x,y,r}).
//   3 stube st { door 0..1 } the leaf swings from closed (0) to the drawn open state (1, default); snow + wind streaks burst in while 0 < door < 1.   4 hall st { crack 0..1 }: Resi's door leaf, near left (timber, lever, amber rim): the hall shows only
//     in a gap right of the leaf edge, 120 px at 0, 560 px at 1; slots resiLeafEdge {x, y 1000}, resiHandle, resiGap {x, w}.   5 hall st { finiHandle 0..1 }: a brass 20 cm lever on his door rose turns DOWN 40 deg; slots finiHandle (grip point, rot), finiHandleRose.
//   10 windowLane pane: the cuff hook is wired to KP.cuffSvg (hand wipes r 180 px about the clear circle's centre, drawn over the window frame); slots.cuff = the hand.   11 frontStep view "wide" also returns layers { back, door, front } (each framed):
//     back = sky, house, windows, snow ground + spill; door = lit doorway; front = jambs, lintel, the three step slabs; composite back + door + figure + front (svg = old order, jambs now above the door glow).
//  FIX-SOL1 (3 Dec, round 1, builder B):  bench(x0, x1, top, { floor, threat, depth, shadow { cx, rx } }) -> svg (screen px; exported function, not a set): the wooden Stube bench Resi kneels on in shots 17-19 (seat top = her floor origin - 40 k, legs to the floor, contact shadow).
//   hall st { swing 0..1 } (with crack): the leaf swings on its hinge (left, x -120): planks / rails compress with the leaf width, the free edge grows 10 % taller, a darker inside face widens at the edge; no swing = the old flat leaf.
//   finiRoom st { wallShadow 0..1 }: the horned shadow on the wall above the bed, creeping up (fades out at the mattress line) + a soft darkening of bed and floor; use with shadow 0 (shadow = the old silhouette over the bed).
//  PROPS (x, y, k, st) local cm. SETS-owned only:
//   goldRute {}  gold-painted birch rod on the wall, red ribbon; origin = the tied end (low), up = -y     vaseShards {ring 1|0}  glued shards in a bowl (+ the pale dust ring on a shelf); origin = bowl base centre
//   wreath {flame 0..1, t}  Advent wreath, ONE candle lit; origin = centre on the table     newelBell {}  the cowbell on the newel, 12 cm, hangs down from the strap loop (origin)
//   stove {}  tiled stove, white tiles, blue rosettes (px, see tiledStove)     rabbit {}  Fini's knitted rabbit (px)     drawing {}  Fini's crayon drawing, flat
//   hoofprints {n 14, ang 0, stride 60, shrink 0.5, snow, snowS, moon [1,-1]}  paired cloven prints made from the creature's hoof (toes 12 long, cleft 1.2) as hollows: shade on the moon side, lit far rim; origin = the first print, walking up (-y)
//  HOOKS (item 10: owned by CREATURE / PEOPLE; the set calls them where they lie)  useProps({ chain, collar, hoof, stoop, lightChain, cuff })
//   WIRED (3 Dec): chain, collar, hoof, stoop -> legend-krampus-beast.mjs (chainSvg, collarSvg open, hoofGapSvg, krampus stoop 3qB flattened); lightChain -> legend-krampus.mjs chainBetween;
//   cuff stays the grey placeholder (PEOPLE export no cuff). WIRED = these functions; a board may still override any hook with useProps().
//   chain(pts, ks, st)    creature chain along a set-px polyline; ks = px per cm (number or one per point); st { ring 1 (end ring on the last point), ringRy (flat-ring squash 0..1) } ; links 11 x 7, ring 16, #d47a2c
//   collar(x, y, w)       the open collar in snow, w px across (220 or more in shot 39)       hoof(cx, y, w)  the hoof in the door gap: w 216 px, toes down at y, cuff blades hanging up to the door
//   stoop(sx, sy, sc)     the hall-stoop shadow outline (arched horns, basket hump), origin = between the feet     lightChain(pts, w)  Nikolaus's chain, a bright 7 px line #cfd6e4      cuff(x, y, k)  Resi's sleeve cuff
import { n, mix as mix0, lerp, clamp, ease, hash, INK, W, H } from "./legend.mjs";
import { windowPanes, resetIds as perchtaReset } from "./legend-perchta-sets.mjs";
import * as KB from "./legend-krampus-beast.mjs";   // item 10: the creature owns chain, collar, hoof, stoop outline
import * as KP from "./legend-krampus.mjs";          // item 10: PEOPLE own Nikolaus's steel chains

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
function silhouette(parts, M, th, solid) {
  if (solid) return `<g>${parts(0, solid)}</g>`;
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
  const { pose = "stand", dir = 1, hs = 1 } = o, d = dir;
  let parts;
  if (pose === "allfours") parts = (ex, c) => stroke([[x - d * h * 0.22, y - h * 0.84], [x + d * h * 0.12, y - h * 0.62], [x + d * h * 0.46, y - h * 0.38]], h * 0.17, c, ex) + stroke([[x - d * h * 0.14, y - h * 0.7], [x - d * h * 0.18, y - h * 0.2], [x - d * h * 0.2, y]], h * 0.07, c, ex) + stroke([[x + d * h * 0.4, y - h * 0.4], [x + d * h * 0.42, y - h * 0.15], [x + d * h * 0.36, y]], h * 0.08, c, ex) + disc(x - d * h * 0.3, y - h * 0.86, h * 0.075, c, ex) + hornP(x - d * h * 0.34, y - h * 0.9, h * 0.15, -d, c, ex) + hornP(x - d * h * 0.26, y - h * 0.92, h * 0.15, d, c, ex) + stroke([[x + d * h * 0.5, y - h * 0.36], [x + d * h * 0.62, y - h * 0.3]], h * 0.04, c, ex);
  else if (pose === "crouch") parts = (ex, c) => stroke([[x, y - h * 0.3], [x - d * h * 0.1, y - h * 0.55]], h * 0.3, c, ex) + stroke([[x - d * h * 0.1, y - h * 0.2], [x + d * h * 0.14, y]], h * 0.12, c, ex) + stroke([[x + d * h * 0.1, y - h * 0.3], [x + d * h * 0.34, y - h * 0.2]], h * 0.08, c, ex) + disc(x - d * h * 0.12, y - h * 0.76, h * 0.1, c, ex) + hornP(x - d * h * 0.18, y - h * 0.82, h * 0.2, -d, c, ex) + hornP(x - d * h * 0.06, y - h * 0.84, h * 0.2, d, c, ex);
  else parts = (ex, c) => stroke([[x, y - h * 0.45], [x, y - h * 0.74]], h * 0.3, c, ex) + stroke([[x - h * 0.08, y - h * 0.5], [x - h * 0.09, y - h * 0.2], [x - h * 0.05, y]], h * 0.1, c, ex) + stroke([[x + h * 0.08, y - h * 0.5], [x + h * 0.09, y - h * 0.2], [x + h * 0.05, y]], h * 0.1, c, ex) + stroke([[x - h * 0.17, y - h * 0.7], [x - h * 0.2, y - h * 0.45]], h * 0.07, c, ex) + stroke([[x + h * 0.17, y - h * 0.7], [x + h * 0.2, y - h * 0.45]], h * 0.07, c, ex) + disc(x, y - h * 0.86, h * 0.075 * hs, c, ex) + hornP(x - h * 0.05, y - h * 0.9, h * 0.16, -1, c, ex) + hornP(x + h * 0.05, y - h * 0.9, h * 0.16, 1, c, ex);
  return silhouette(parts, M, undefined, o.solid);
}

// ================================================================ PROPS (local cm, base at y = 0, up = -y) + the HOOKS for props the other libs own (item 10)
export const OBJ = {
  iron: "#3a3440", rust: "#8a4a2a", brass: "#c8963a", brassHi: "#f0d078", brassS: "#8a6420", strap: "#5a3420",
  gold: "#e0b040", goldS: "#a8801e", birchS: "#8a8070", ribbon: "#c8283a", clay: "#f0e6d0", clayB: "#3a5aa8", glue: "#d8b050",
};
// ---- the hooks: a prop a hand or the creature owns is drawn by its owner's lib wherever it lies. useProps({ chain, collar, hoof, stoop, lightChain, cuff }) registers it; until then PH draws a grey placeholder of the owner's size.
const EXT = {};
export const useProps = (o) => Object.assign(EXT, o);
const PHG = "#8a8aa2";
const alongPts = (pts, ks, pitchCm) => {   // [{x,y,a,k}] every pitchCm of chain along a polyline; ks = px per cm (number or one per point)
  const out = []; let carry = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0); if (L < 1e-6) continue;
    const a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI, kk = (u) => Array.isArray(ks) ? lerp(ks[i], ks[Math.min(i + 1, ks.length - 1)], u) : ks;
    let d = carry; while (d <= L) { const u = d / L, k = kk(u); out.push({ x: lerp(x0, x1, u), y: lerp(y0, y1, u), a, k }); d += pitchCm * k; }
    carry = d - L;
  }
  return out;
};
const PH = {
  chain(pts, ks = 3, st = {}) {   // links 11 x 7 cm alternate flat / edge-on, pitch 5.4 cm, end ring 16 cm on the last point
    let s = ""; alongPts(pts, ks, 5.4).forEach((p, i) => { const flat = i % 2 === 0; s += `<ellipse transform="translate(${n(p.x)},${n(p.y)}) rotate(${n(p.a)})" rx="${n(5.5 * p.k)}" ry="${n((flat ? 3.5 * (st.flat ?? 1) : 1.6) * p.k)}" fill="none" stroke="${PHG}" stroke-width="${n(2 * p.k)}" opacity="0.75"/>`; });
    if (st.ring ?? 1) { const e = pts[pts.length - 1], k = Array.isArray(ks) ? ks[ks.length - 1] : ks; s += `<ellipse cx="${n(e[0])}" cy="${n(e[1])}" rx="${n(8 * k)}" ry="${n(8 * k * (st.ringRy ?? 1))}" fill="none" stroke="${PHG}" stroke-width="${n(2.2 * k)}" opacity="0.85"/>`; }
    return s;
  },
  collar(x, y, w) { return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(w / 2)}" ry="${n(w * 0.2)}" fill="none" stroke="${PHG}" stroke-width="${n(w * 0.07)}" opacity="0.8" stroke-dasharray="${n(w * 1.6)} ${n(w * 0.5)}"/>`; },
  hoof(cx, y, w, o = {}) {   // dark hoof, toes down on y, cleft 22 / 216 of w, cuff blades hanging from o.top into the light
    const cl = w * 22 / 216, top = o.top ?? y - 90, c = "#150c1c";
    let s = `<path d="M${n(cx - w / 2)},${n(y)} Q${n(cx - w / 2 - 6)},${n(y - 40)} ${n(cx - w * 0.42)},${n(y - 68)} L${n(cx + w * 0.42)},${n(y - 68)} Q${n(cx + w / 2 + 6)},${n(y - 40)} ${n(cx + w / 2)},${n(y)} L${n(cx + cl / 2)},${n(y)} L${n(cx + 2)},${n(y - 42)} L${n(cx - 2)},${n(y - 42)} L${n(cx - cl / 2)},${n(y)} Z" fill="${c}"/>`;
    for (let i = 0; i < 7; i++) { const bx = cx - w * 0.5 + (i + 0.5) * w / 7, bw = w / 7 * 0.62, len = 34 + hash(i * 3 + 1) * 22; s += `<path d="M${n(bx - bw / 2)},${n(top)} L${n(bx + bw / 2)},${n(top)} L${n(bx + jit(i, 3))},${n(top + len)} Z" fill="#1c1226"/>`; }
    return s + `<rect x="${n(cx - w * 0.5)}" y="${n(top)}" width="${n(w)}" height="${n(y - 68 - top + 4)}" fill="${c}"/>`;
  },
  stoop(sx, sy, sc) {   // the hall-stoop outline: arched horns, basket hump on the back
    const c = "#1a0f3a";
    return `<g transform="translate(${n(sx)},${n(sy)}) scale(${n3(sc)})">` + path("M-120,-20 Q-135,-150 -50,-175 L60,-175 Q135,-150 120,-20 Z", c) + path("M-110,260 L-145,40 Q-155,-40 -105,-60 L105,-60 Q155,-40 145,40 L110,260 Z", c) + ell(0, -92, 52, 62, c) +
      `<path d="M-38,-122 Q-165,-134 -134,-262 Q-128,-294 -98,-302 M38,-122 Q165,-134 134,-262 Q128,-294 98,-302" fill="none" stroke="${c}" stroke-width="26" stroke-linecap="round"/></g>`;
  },
  lightChain(pts, w = 7) { return `<path d="M${pts.map(pt).join(" L")}" stroke="#cfd6e4" stroke-width="${n3(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; },
  cuff(x, y, k = 1) { return `<g transform="translate(${n(x)},${n(y)}) scale(${n3(k)})" opacity="0.55"><path d="M-40,0 Q-46,-60 -30,-110 L36,-110 Q50,-60 44,0 Z" fill="${PH_GREY}"/><rect x="-46" y="-40" width="96" height="40" rx="12" fill="#e8e0f4"/></g>`; },
};
const HK = (name, ...a) => (EXT[name] || PH[name])(...a);

// ---- the hooks WIRED (3 Dec, integration round; FABLE item 10: one source per prop). cuff stays the placeholder: PEOPLE export no cuff drawing yet.
const chainHook = (pts, ks = 3, st = {}) => {   // KB.chainSvg (links 11 x 7, iron 2, ring 16); flat / ringRy squash -> the lib's `ground`; per-point ks = one run per segment, link phase carried on
  const ring = st.ring ?? 1, sq = st.flat ?? st.ringRy, ground = sq == null ? 0 : clamp((1 - sq) / 0.55);
  if (!Array.isArray(ks)) return KB.chainSvg(pts, ks, { endRing: ring, ground });
  let s = "", ph = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const k = (ks[i] + ks[Math.min(i + 1, ks.length - 1)]) / 2, L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) / k;
    s += KB.chainSvg([pts[i], pts[i + 1]], k, { endRing: ring && i === pts.length - 2 ? 1 : 0, ground, phase: ph }); ph += Math.max(0, Math.floor((L - 3.6) / 7.2) + 1);
  }
  return s;
};
const stoopHook = (sx, sy, sc) => {   // the creature's own hall-stoop outline (pose stoop, seen 3/4 from behind = from the hall light) as one flat shape, same box as the old placeholder: 562 sc tall, feet at sy + 260 sc
  const k = 562 * sc / 205, fid = uid("ksst");
  return `<filter id="${fid}" x="-0.2" y="-0.2" width="1.4" height="1.4"><feFlood flood-color="#1a0f3a"/><feComposite in2="SourceAlpha" operator="in"/></filter><g filter="url(#${fid})">${KB.krampus({ pose: "stoop", view: "3qB", x: sx, y: sy + 260 * sc, k, steam: 0, chain: 0, detail: 0 }, 0).svg}</g>`;
};
export const WIRED = {   // the wired hooks themselves (a board that wraps one, e.g. to measure it, calls these)
  chain: chainHook,
  collar: (x, y, w) => KB.collarSvg({ x, y, k: w / 26, open: 1, chain: 0 }),
  hoof: (cx, y, w) => KB.hoofGapSvg({ x: cx, y, k: w * 20.7 / 216 }),
  stoop: stoopHook,
  lightChain: (pts, w = 7) => pts.slice(1).map((p, i) => KP.chainBetween(pts[i][0], pts[i][1], p[0], p[1], w / 2.6, { sag: 1.5, ring: 0 })).join(""),
  cuff: (x, y, k, o = {}) => KP.cuffSvg({ x: o.cx ?? x, y: o.cy ?? y, k, wipe: o.wipe ?? 0, t: o.t ?? 0 }),   // MISSING API 10: Resi's cuff + hand wiping one circle (r 180 px) about (cx, cy)
};
useProps(WIRED);

// ---- the gold-painted Rute on the wall by the front door: seven twigs fanned at the tip, gold, red ribbon. origin = the tied end (low), up = -y
export function goldRute(x = 0, y = 0, k = 4, st = {}) {
  const rib = st.ribbon || OBJ.ribbon, I = (w) => pk(k, w), col = OBJ.gold, sc = OBJ.goldS;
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
// ---- the newel post cowbell (SETS): brass, 12 cm, hangs from the strap loop. origin = top of the loop
export function newelBell(x = 0, y = 0, k = 8, st = {}) {
  const I = (w) => pk(k, w), c = OBJ.brass, hi = OBJ.brassHi, sh = OBJ.brassS;
  let s = `<path d="M-2.4,3 Q-2.4,-1.6 0,-1.6 Q2.4,-1.6 2.4,3" fill="none" stroke="${OBJ.strap}" stroke-width="${n3(2)}"/><path d="M-2.4,3 Q-2.4,-1.6 0,-1.6 Q2.4,-1.6 2.4,3" fill="none" stroke="${INK}" stroke-width="${n3(2 + 2.2 / (k * ZK))}" opacity="0.5"/>`;
  s += path("M-3.6,3 L3.6,3 L5.8,13 L7,15 L-7,15 L-5.8,13 Z", c, I(2.6)) + path("M2.2,3 L3.6,3 L5.8,13 L7,15 L3.4,15 Z", sh) + `<path d="M-2.4,4.4 L-3.8,13" stroke="${hi}" stroke-width="1.1" stroke-linecap="round"/>`;
  s += `<path d="M-7,15 L7,15" stroke="${INK}" stroke-width="${n3(2.4 / (k * ZK))}"/>` + ell(0, 15.4, 5.6, 1.1, "#14101c") + `<circle cx="0" cy="16.4" r="1.7" fill="${sh}" ${I(1.8)}/>`;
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
// ---- the Advent wreath with ONE candle lit (px, origin = centre on the table); st { flame 0..1 (bends to the open door), t }
export function wreath(x = 0, y = 0, s0 = 1, st = {}) {
  const bend = clamp(st.flame ?? 0), t = st.t ?? 0, M = mood(-1);
  let s = `<g transform="translate(${n(x)},${n(y)}) scale(${n3(s0)})">` + ell(0, 0, 110, 28, "#2f5a2a", ik(3)) + ell(0, -4, 82, 18, mix("#2f5a2a", M.timber, 0.2)) + Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU; return `<path d="M${n(Math.cos(a) * 96)},${n(Math.sin(a) * 24)} l${n(Math.cos(a) * 14)},${n(Math.sin(a) * 6 - 6)}" stroke="#4a8a3a" stroke-width="5" stroke-linecap="round"/>`; }).join("") + [[-70, -4], [-18, 10], [62, -2]].map(([x1, y1]) => `<circle cx="${x1}" cy="${y1}" r="8" fill="#c8283a" ${ik(2)}/>`).join("");
  for (const [x1, y1, lit] of [[-52, 4, 0], [-14, 18, 0], [60, 6, 0], [16, -12, 1]]) s += rect(x1 - 8, y1 - 66, 16, 66, lit ? "#fff0dc" : "#e8d4b8", ik(2.8)) + (lit ? "" : `<path d="M${x1},${y1 - 66} l0,-6" stroke="${INK}" stroke-width="2.4"/>`);
  const fx = 16, fy = -78, fb = bend * 30 + Math.sin(t * 6) * 2;
  return s + `<path d="M${fx},${fy} Q${n(fx - 16 - fb * 0.2)},${n(fy - 22)} ${n(fx - fb * 1.6)},${n(fy - 50 * (1 - bend * 0.2))} Q${n(fx + 14)},${n(fy - 22)} ${fx},${fy} Z" fill="#ffb040"/><path d="M${fx},${fy} Q${n(fx - 7)},${n(fy - 14)} ${n(fx - fb * 0.8)},${n(fy - 28)} Q${n(fx + 6)},${n(fy - 14)} ${fx},${fy} Z" fill="#fff4c0"/></g>`;
}
// ---- Fini's knitted rabbit: cream wool body, long ears, stitch rows (px, origin = base centre)
export function rabbit(x = 0, y = 0, s0 = 1) {
  return `<g transform="translate(${n(x)},${n(y)}) scale(${n3(s0)})">` + path("M-30,0 Q-34,-40 -2,-48 Q34,-44 30,0 Z", "#e8d8c0", ik(3)) + path("M-18,-44 Q-26,-96 -12,-100 Q2,-96 -6,-44 Z", "#e8d8c0", ik(2.8)) + path("M8,-46 Q6,-100 22,-100 Q34,-92 20,-44 Z", "#e8d8c0", ik(2.8)) + path("M-15,-50 Q-20,-88 -12,-92 Q-6,-86 -9,-50 Z", "#e8a0a8") + `<circle cx="-8" cy="-26" r="2.6" fill="${INK}"/><circle cx="10" cy="-26" r="2.6" fill="${INK}"/>` + `<path d="M-24,-10 Q0,0 24,-10 M-26,-20 Q0,-12 26,-20" stroke="#b8a888" stroke-width="2" fill="none" stroke-dasharray="3 3"/></g>`;
}
// ---- Fini's crayon drawing, flat: a yellow sun, a stick family of 4, a brown dog, and in the corner the scribbled black horned figure (second watch only). cm, origin = paper centre, 21 x 29.7
export function drawing(x = 0, y = 0, k = 12, st = {}) {
  const sw = (c, w) => `stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  let s = rect(-10.5, -14.85, 21, 29.7, "#f4ecd8", pk(k, 2.2)) + `<circle cx="-5.6" cy="-9" r="2.4" fill="#ffd23f"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i / 8 * TAU; return `<path d="M${n3(-5.6 + Math.cos(a) * 3.4)},${n3(-9 + Math.sin(a) * 3.4)} l${n3(Math.cos(a) * 1.8)},${n3(Math.sin(a) * 1.8)}" ${sw("#ffd23f", 0.5)}/>`; }).join("");
  for (let i = 0; i < 4; i++) { const bx = -7.5 + i * 3.6, h = i === 1 ? 4.4 : 7, by = 6; s += `<path d="M${bx},${by} l0,${-h} M${bx - 1.6},${by - h * 0.7} l3.2,0 M${bx},${by} l-1.2,3.4 M${bx},${by} l1.2,3.4" ${sw("#2a2630", 0.45)}/><circle cx="${bx}" cy="${by - h - 1.1}" r="1.1" ${sw("#2a2630", 0.4)}/>`; }
  s += `<path d="M5.4,5 l4,0 M5.4,5 l0,2.6 M9.4,5 l0,2.6 M4.4,5 l-1,-1.2" ${sw("#8a5028", 1)}/>`;
  s += `<path d="M7.4,-12 l-0.7,-1.6 M7.4,-12 l0.7,-1.6 M7.1,-12 l0,3.4 l1,0" ${sw("#1a1620", 0.5)}/>`;
  return P(x, y, k, s);
}
// ---- the tiled stove (white tiles, blue rosettes) as a prop, px: x, y = top-left of the body, s = scale
export function stove(x = 0, y = 0, s0 = 1, st = {}) { return `<g transform="translate(${n(x)},${n(y)}) scale(${n3(s0)})">${tiledStove(0, 20, 150, 210, mood(-0.6), { tile: 38, glow: st.glow ?? 0 })}</g>`; }
// ---- hoofprints made from the creature's hoof (toes 12 long, 5.6 wide, cleft 1.2), paired L / R alternating, seeded, shrinking, as HOLLOWS: shade on the moon side (st.moon = [dx, dy] toward the moon), lit far rim. origin = the first (nearest) print, walking up (-y)
export function hoofprints(x = 0, y = 0, k = 4, st = {}) {
  const { n: cnt = 14, ang = 0, stride = 60, shrink = 0.5 } = st, sn = st.snow || "#fff4f0", sS = st.snowS || "#f0b0c0", mo = st.moon || [1, -1], sh = mix(sS, "#2a1858", 0.35);
  const lobe = (ox, ex = 0, ey = 0, sc = 1) => `<path transform="translate(${n3(ox + ex)},${n3(ey)}) scale(${sc})" d="M0,-6 Q2.9,-5 2.8,-1 Q2.7,4 0,6 Q-2.7,4 -2.8,-1 Q-2.9,-5 0,-6 Z"/>`;
  let s = "";
  for (let i = 0; i < cnt; i++) {
    const u = i / Math.max(1, cnt - 1), sc = 1 - shrink * u, side = i % 2 ? 1 : -1, yy = -i * stride * (1 - 0.25 * u) + jit(i * 5 + 1, stride * 0.05), xx = side * 11 * sc + jit(i * 3 + 2, 2), r = jit(i * 9 + 3, 6);
    const g = (ox) => `<g fill="${sn}">${lobe(ox, -mo[0] * 0.55, -mo[1] * 0.55)}</g><g fill="${sh}">${lobe(ox)}</g><g fill="${sS}">${lobe(ox, -mo[0] * 0.6, -mo[1] * 0.6, 0.78)}</g>`;
    s += `<g transform="translate(${n3(xx)},${n3(yy)}) rotate(${n(r)}) scale(${n3(sc)})">${g(-3.4)}${g(3.4)}</g>`;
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
function pines(x0, x1, base, hMin, hMax, seed, col, snowCol, gap = 46, skip = null) {
  let s = "";
  for (let x = x0, i = 0; x < x1; x += gap * (0.7 + hash(seed + i) * 0.6), i++) {
    if (skip && x > skip[0] && x < skip[1]) continue;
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
const tableLamp = (x, y, s, M, fl = 1, o = {}) => `<g transform="translate(${n(x)},${n(y)}) scale(${s})">` + rect(-4, -34, 8, 34, "#6a4a3a", ik(2.4)) + path("M-16,0 L16,0 L10,-8 L-10,-8 Z", "#4a3028", ik(2.4)) + path("M-17,-30 L17,-30 L26,-64 L-26,-64 Z", mix(M.lamp, "#fff0dc", 0.35), ik(2.8)) + path("M8,-30 L17,-30 L26,-64 L17,-64 Z", mix(M.lamp, "#8a3a14", 0.15)) + `</g>` + pool(x, y - 50 * s, (o.r ?? 130 * s * 1.6) * fl, o.col || M.lamp, (o.a ?? 0.55) * M.lampK, 1);

// ================================================================ SET 1: CUTAWAY farmhouse (FRAME 0, shot 1)
// Light (item 16): ONE soft pool per source: the hall night-light #ff9a30 r 250 (fixture visible, within 200 px of the horn tops) falling to the stairwell wall #5a4696; the lower stairwell flat #4a3a8a, no second blob;
// Resi's lamp #ffb040 r 250. The stove is out of the crawl space (director note 2 changed): the lit window #e0903a carries the stove cornice and the wreath candle as silhouettes.
// Staircase: 13 steps from the newel (SX 590) down to the ground floor; hooves on treads 3 and 5, hands on the rail 2 and 4 treads below the newel; the chain plumb from the throat ring to the tread under the hands, then down the treads
// (2 links flat per tread, sagging over each nosing), the end ring flat on the ground floor 60 px clear of the wall.
export function cutaway(cam = CAM.cutaway, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const th = st.threat ?? 0.3, M = mood(th), fl = flick(t, st.flicker ?? 1), ph = st.ph ?? 1;
  const step = st.step ?? ease((t - 0.4) / 0.3, "out"), IX0 = 78, IX1 = 1002, DX = 23.5, DY = 50.15, SX = 590, SY = 922, NS = 13, STW = "#5a4696", STL = "#4a3a8a";
  const wallC = mix(M.plaster, M.timber, 0.55), trY = (i) => SY + (i + 1) * DY;
  let s = sky(M, -2000, 1900) + stars(-200, 1300, -200, 270, 44, 3) + moonAt(M, 215, 205, 160);
  s += pines(-300, 70, 1805, 450, 735, 21, M.pines, M.snow, 40) + pines(1040, 1400, 1805, 450, 735, 29, M.pines, M.snow);
  // roof in section: rafters, the attic triangle, the 60 px snow cap with a wavy edge, 8 icicles
  s += poly([[30, 292], [540, 110], [1050, 292], [1002, 292], [540, 160], [78, 292]], M.timber, ik(3)) + poly([[78, 290], [540, 160], [1002, 290]], M.timberS, ik(2.6));
  for (let i = 0; i < 5; i++) { const xx = 160 + i * 190; s += line(xx, 290, xx, 290 - (1 - Math.abs(xx - 540) / 462) * 110 - 12, M.timber, 14) + line(xx, 290, xx, 290 - (1 - Math.abs(xx - 540) / 462) * 110 - 12, INK, 2); }
  const lo1 = wob(1062, 328, 540, 126, 41, 8, 46), lo2 = wob(540, 126, 18, 328, 43, 8, 46), lo = [...lo1, ...lo2.slice(1)];
  s += path(`${wobD(wob(18, 268, 540, 66, 31, 5, 70))} ${wobD(wob(540, 66, 1062, 268, 37, 5, 70)).replace("M", "L")} L${lo.map(pt).join(" L")} Z`, M.snow, ik(3.2));
  s += path(`M${lo.map(pt).join(" L")} L${lo.slice().reverse().map((p) => pt([p[0], p[1] - 18])).join(" L")} Z`, M.snowS, `opacity="0.7"`);
  const capY = (x) => (x <= 540 ? 328 - (x - 18) * 202 / 522 : 126 + (x - 540) * 202 / 522);
  for (let i = 0; i < 8; i++) { const xx = i < 4 ? 44 + i * 36 : 1036 - (i - 4) * 36, yb = capY(xx) - 2, ly = 28 + hash(i * 7 + 3) * 48; s += poly([[xx - 8, yb], [xx + 8, yb], [xx + jit(i, 2), yb + ly]], mix(M.snow, "#ffffff", 0.2), ik(2.4)); }
  // outer walls + the upper floor
  s += rect(50, 292, 980, 1513, M.timber) + rect(50, 292, 28, 1513, M.timberS, ik(3)) + rect(1002, 292, 28, 1513, M.timberS, ik(3));
  s += rect(IX0, 292, IX1 - IX0, 630, wallC) + rect(566, 326, IX1 - 566, 596, STW);
  s += `<path d="M${IX0},292 L${IX1},292" stroke="${INK}" stroke-width="${n3(3 / ZK)}"/>` + rect(IX0, 292, IX1 - IX0, 34, M.timber, ik(3)) + rect(IX0, 292, IX1 - IX0, 8, mix(M.timber, "#ffffff", 0.1));
  // Resi's room (left half): partition wall at x 530-566, bed, lamp, window, crucifix shelf, her door
  s += rect(IX0, 326, 452, 590, wallC) + rect(530, 292, 36, 630, M.timber, ik(3)) + rect(530, 292, 6, 630, mix(M.timber, "#ffffff", 0.1));
  s += windowPanes(270, 560, 1.9, { sky: "night", t, frost: 1 }) + `<rect x="${270 - 52}" y="${560 - 122}" width="104" height="124" fill="none" stroke="${M.timber}" stroke-width="${n3(8 / ZK)}"/>`;
  s += rect(98, 500, 90, 10, M.timberS, ik(2.4)) + `<path d="M143,430 l0,66 M122,448 l42,0" stroke="${INK}" stroke-width="${n3(11 / ZK)}" stroke-linecap="square"/><path d="M143,430 l0,66 M122,448 l42,0" stroke="${mix(M.timber, "#ffffff", 0.2)}" stroke-width="${n3(6 / ZK)}" stroke-linecap="square"/>` + `<path d="M166,498 q4,-14 10,-18 M174,498 q-2,-12 6,-20" stroke="#6a8a4a" stroke-width="2" fill="none"/><circle cx="178" cy="476" r="3.4" fill="#e8c25a"/>`;
  s += plankDoor(438, 612, 84, 310, M, 71, { rosette: 1, latch: 1, planks: 4 });
  s += rect(438, 912, 84, 10, "#ffcf80", "") + rect(432, 918, 96, 7, "#fff4d0", "") + pool(480, 928, 130, "#ffcf80", 0.4, 0.3);
  // bed: frame, duvet (red check #c8283a / #fff0dc), big square pillow, Resi lying (placeholder) face to camera
  const ck = checkPat("#c8283a", "#fff0dc", 16);
  s += ck.def + rect(84, 700, 22, 222, M.timber, ik(3)) + rect(84, 700, 22, 8, mix(M.timber, "#ffffff", 0.12)) + rect(84, 870, 280, 52, M.timberS, ik(3)) + rect(344, 836, 20, 86, M.timber, ik(3));
  s += rect(106, 836, 238, 40, "#e8e0f4", ik(2.6)) + path(`M112,842 Q170,792 236,806 Q300,800 346,830 L346,880 L112,880 Z`, `url(#${ck.id})`, ik(3)) + path(`M200,818 Q250,806 346,830 L346,880 L250,880 Q230,850 200,818 Z`, mix(M.timberS, "#c8283a", 0.4), `opacity="0.28"`);
  s += path("M110,820 Q112,764 160,760 Q208,762 210,812 Q212,830 160,832 Q112,832 110,820 Z", "#e8e0f4", ik(3)) + path("M180,764 Q210,770 210,812 Q206,826 180,830 Z", mix("#e8e0f4", M.snowS, 0.4));
  if (st.resi ?? ph) s += phPerson(212, 868, 262, { lying: 1 });
  s += tableLamp(405, 922 - 40, 1.05, M, fl, { r: 250, col: "#ffb040", a: 0.5 }) + rect(384, 884, 44, 40, M.timberS, ik(2.6));
  // the ground floor wall (left, under the slab): dark log courses, log ends at the corner, the carved balcony rail at the upper floor edge, the lit window with its shutters and snow sill
  s += rect(IX0, 962, 488, 612, M.timber) + timberWall(IX0, 962, 488, 612, M, 81, 70) + rect(566, 962, IX1 - 566, 612, STL);
  for (let i = 0; i < 9; i++) { const yy = 962 + i * 68 + 8, o = (i % 2) * 6; s += `<rect x="${34 + o}" y="${yy}" width="${34 - o}" height="52" rx="12" fill="${mix(M.timber, "#ffffff", 0.12 + hash(i + 3) * 0.08)}" ${ik(2.8)}/>` + ell(46 + o, yy + 26, 6, 16, "none", `stroke="${M.timberS}" stroke-width="2.4"`); }
  const WX = 250, WY = 1120, WW = 140, WH = 170, sil = mix("#e0903a", "#14081e", 0.84);
  s += [[WX - 30, 24], [WX + WW + 6, 24]].map(([x, w]) => rect(x, WY - 6, w, WH + 12, M.timberS, ik(3)) + `<path d="M${x + w / 2},${WY - 6} v${WH + 12}" stroke="${INK}" stroke-width="${n3(2.4 / ZK)}"/>`).join("") + rect(WX - 4, WY - 4, WW + 8, WH + 8, M.timber, ik(3.4));
  s += rect(WX, WY, WW, WH, "#e0903a", "") + rect(WX, WY, WW, 14, mix("#e0903a", "#ffffff", 0.18), "");
  s += `<rect x="${WX + 8}" y="${WY + 116}" width="54" height="52" rx="9" fill="${sil}"/><rect x="${WX + 3}" y="${WY + 106}" width="64" height="14" rx="7" fill="${sil}"/>`;   // the stove, its rounded cornice, seen in the lit pane
  s += `<rect x="${WX + 94}" y="${WY + 112}" width="9" height="40" fill="${sil}"/><ellipse cx="${WX + 99}" cy="${WY + 156}" rx="30" ry="9" fill="${sil}"/><path d="M${WX + 99},${WY + 108} q-6,-12 0,-24 q6,12 0,24 Z" fill="#fff0c0"/>`;   // the wreath candle, its small flame
  s += `<path d="M${WX + WW / 2},${WY} v${WH} M${WX},${WY + WH / 2} h${WW}" stroke="${M.timberS}" stroke-width="7"/>` + rect(WX, WY, WW, WH, "none", ik(3));
  s += path(`${wobD(wob(WX - 16, WY + WH + 6, WX + WW + 16, WY + WH + 6, 57, 3, 30))} L${WX + WW + 16},${WY + WH + 20} L${WX - 16},${WY + WH + 20} Z`, M.snow, ik(2.6)) + pool(WX + WW / 2, WY + WH / 2, 150, "#e0903a", 0.3, 1);
  s += rect(70, 968, 460, 14, M.timber, ik(3)) + rect(70, 1034, 460, 14, M.timber, ik(3)) + Array.from({ length: 15 }, (_, i) => { const x = 98 + i * 30; return `<path d="M${x - 4},982 L${x + 4},982 Q${x + 9},998 ${x + 4},1008 Q${x + 8},1020 ${x + 4},1034 L${x - 4},1034 Q${x - 8},1020 ${x - 4},1008 Q${x - 9},998 ${x - 4},982 Z" fill="${M.timber}" ${ik(2)}/>`; }).join("") + rect(70, 966, 18, 84, M.timber, ik(3)) + rect(512, 966, 18, 84, M.timber, ik(3));
  s += rect(IX0, 1574, IX1 - IX0, 231, M.timberS) + [0, 1, 2].map((i) => rect(IX0, 1574 + i * 8, IX1 - IX0, 6, M.timber)).join("");
  for (let i = 0; i < 4; i++) s += rect(130 + i * 250, 1574, 40, 231, M.timber, ik(3));
  s += rect(IX0, 1574, IX1 - IX0, 46, M.timber, ik(3.2)) + rect(IX0, 1574, IX1 - IX0, 8, mix(M.timber, "#ffffff", 0.12)) + rect(IX0, 1646, IX1 - IX0, 40, M.timber, ik(3));
  // the firewood stack in the crawl space (round log ends, a snow cap)
  s += rect(92, 1690, 262, 112, M.timberS);
  for (let r = 0; r < 3; r++) for (let j = 0; j < 7 - (r % 2); j++) { const cx = 112 + j * 37 + (r % 2) * 18, cy = 1782 - r * 36; s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(18 + hash(r * 9 + j) * 2)}" fill="${mix(M.timber, "#ffffff", 0.16 + hash(j + r) * 0.08)}" ${ik(2.6)}/><circle cx="${n(cx)}" cy="${n(cy)}" r="9" fill="none" stroke="${M.timberS}" stroke-width="2"/>`; }
  s += path(`${wobD(wob(88, 1692, 358, 1692, 59, 5, 40))} L358,1704 L88,1704 Z`, M.snow, ik(2.6));
  // the staircase: 13 steps, stringer; the landing
  s += rect(IX0, 922, 452, 40, M.timberS, ik(3)) + rect(566, 922, SX - 566, 40, M.timberS, ik(3)) + `<path d="${wobD(wob(IX0, 934, SX, 934, 9, 1.5, 80))}" stroke="${mix(M.timberS, "#ffffff", 0.12)}" stroke-width="2" fill="none"/>`;
  for (let i = 0; i < NS; i++) { const x0 = SX + i * DX, y0 = trY(i); s += poly([[x0, y0], [x0 + DX + 10, y0], [x0 + DX + 10, y0 + 12], [x0, y0 + 12]], mix(M.timber, "#ffffff", 0.1), ik(2.8)) + rect(x0 + 2, y0, DX + 6, 4, mix(M.timber, M.plaster, 0.22)); }
  s += poly([[SX - 6, SY + 20], [SX + NS * DX, SY + NS * DY + 36], [SX + NS * DX, SY + NS * DY + 56], [SX - 6, SY + 40]], M.timberS, ik(2.8));
  // ground + snow bottom 6 %
  s += rect(50, 1805, 980, 8, M.timberS) + snowGround(M, 1805, 1990, 91);
  // the hall night-light: fixture on the stairwell wall (within 200 px of the horn tops), one pool r 250 clipped to the stairwell, falling to #5a4696
  const LX = 705, LY = 440, cid = uid("kscl");
  s += rect(LX - 7, LY - 20, 14, 36, M.timberS, ik(2.4)) + path(`M${LX - 19},${LY - 20} L${LX + 19},${LY - 20} L${LX + 13},${LY - 50} L${LX - 13},${LY - 50} Z`, mix("#ff9a30", "#fff0dc", 0.4), ik(2.6)) + rect(LX - 14, LY - 54, 28, 6, M.timberS, ik(2));
  s += `<clipPath id="${cid}"><rect x="532" y="326" width="470" height="596"/></clipPath><g clip-path="url(#${cid})">` + pool(LX, LY - 10, 250 * fl, "#ff9a30", 0.7 * M.lampK, 1) + `</g>`;
  const back = s;
  // the creature on the stairs (placeholder, all fours, head up-left over the landing, trunk 55 deg), the chain, the near banister, the hands
  const kr = st.kr ?? ph, oxs = -DX * step, oys = -DY * step;
  const hooves = [[SX + 3 * DX + 14, trY(3)], [SX + 5 * DX + 14, trY(5)]], hands = [[SX + 2 * DX, 800 + 2 * DY - 8], [SX + 4 * DX, 800 + 4 * DY - 8]], TH = [687 + oxs, 852 + oys];
  const cp = [TH, [687 + oxs, lerp(trY(4), trY(3), step) - 4]];
  for (let i = 4; i < NS - 1; i++) { const x0 = SX + i * DX, y0 = trY(i); cp.push([x0 + 3, y0 - 4], [x0 + DX - 3, y0 - 4], [x0 + DX + 3, y0 + 10]); }
  cp.push([SX + 12 * DX + 16, 1566], [918, 1566]);
  const chainSvg = HK("chain", cp, 3, { ring: 1, ringRy: 0.42, flat: 0.8 });
  let creature = "", handsSvg = "";
  if (kr) {
    const parts = (ex, c) => stroke([[640, 812], [715, 920], [770, 1020]], 108, c, ex) + stroke([[650, 836], [640, 880], [hands[0][0], hands[0][1]]], 34, c, ex) + stroke([[664, 856], [700, 930], [hands[1][0], hands[1][1]]], 34, c, ex) +
      stroke([[770, 1030], [726, 1066], [hooves[0][0], hooves[0][1] - 6]], 46, c, ex) + stroke([[782, 1046], [780, 1150], [hooves[1][0], hooves[1][1] - 6]], 46, c, ex) + disc(636, 786, 46, c, ex) + stroke([[600, 792], [586, 802]], 26, c, ex) + hornP(618, 758, 124, -1, c, ex) + hornP(654, 752, 128, 1, c, ex);
    creature = `<g transform="translate(${n(oxs)},${n(oys)})">` + silhouette((ex, c) => parts(ex, c), M, th) + `</g>`;
    handsSvg = `<g transform="translate(${n(oxs)},${n(oys)})">` + silhouette((ex, c) => disc(hands[0][0], hands[0][1] - 4, 17, c, ex) + disc(hands[1][0], hands[1][1] - 4, 17, c, ex), M, th) + `</g>`;
  }
  // banister (near): rail, balusters, newel with the cowbell; drawn IN FRONT of hooves, cannons and hocks
  let ban = rect(SX - 12, 790, 24, 140, M.timber, ik(3)) + `<circle cx="${SX}" cy="784" r="16" fill="${M.timber}" ${ik(3)}/>` + line(SX, 800, SX + NS * DX, 800 + NS * DY - 8, INK, 9) + line(SX, 800, SX + NS * DX, 800 + NS * DY - 8, M.timber, 6);
  for (let i = 1; i < NS; i++) ban += line(SX + i * DX, 800 + i * DY * 0.955, SX + i * DX, SY + (i + 1) * DY, M.timberS, 5);
  ban += newelBell(SX + 24, 798, 1.9);
  const layers = { back, chain: chainSvg, creature, banister: ban, hands: handsSvg };
  const slots = { resi: { x: 212, y: 868, k: 2.6, note: "Resi lying in bed face to camera, head on the pillow at (160,800)" }, krampus: { x: 583 + oxs, y: 800 + oys, k: 1, h: 640, note: "all fours, trunk 55 deg, nose tip (583,800) set px = screen 548, eye y 785, horn tops y ~580, whole creature x 575-995, hooves on treads 3 and 5, hands on the rail 2 and 4 treads below the newel, claws toward camera, thumb behind the rail" },
    hooves: hooves.map(([x, y]) => ({ x: x + oxs, y: y + oys })), hands: hands.map(([x, y]) => ({ x: x + oxs, y: y + oys })), throat: { x: TH[0], y: TH[1] }, chainPath: cp, chainEnd: { x: 918, y: 1566 }, door: { x: 480, y: 922, k: 1 }, nightLight: { x: LX, y: LY } };
  const all = back + chainSvg + creature + ban + handsSvg;
  return { svg: frame(cam, all), layers: Object.fromEntries(Object.entries(layers).map(([a, v]) => [a, frame(cam, v)])), slots, screen: Object.fromEntries(Object.entries(slots).filter(([, v]) => v.x != null).map(([a, v]) => [a, camPt(cam, v)])) };
}

// frost crystals: seeded branches grown from (x,y) along ang, depth levels
function frostBranch(x, y, ang, len, depth, seed, w = 3, wmin = 0, col = "#f4f8ff") {
  if (depth <= 0 || len < 6) return "";
  const x1 = x + Math.cos(ang) * len, y1 = y + Math.sin(ang) * len, ww = Math.max(w, wmin);
  let s = `<path d="M${n(x)},${n(y)} L${n(x1)},${n(y1)}" stroke="${col}" stroke-width="${n3(ww / ZK)}" stroke-linecap="round" fill="none"/>`;
  const a = 0.62 + hash(seed) * 0.3;
  s += frostBranch(x + (x1 - x) * 0.45, y + (y1 - y) * 0.45, ang - a, len * 0.52, depth - 1, seed * 3 + 1, w * 0.75, wmin, col) + frostBranch(x + (x1 - x) * 0.45, y + (y1 - y) * 0.45, ang + a, len * 0.52, depth - 1, seed * 3 + 2, w * 0.75, wmin, col);
  s += frostBranch(x1, y1, ang + jit(seed + 7, 0.25), len * 0.6, depth - 1, seed * 3 + 3, w * 0.7, wmin, col);
  return s;
}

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
// DOOR GAP close (shots 4-5): floor-level camera, the door's bottom edge across the frame at Y 46 % (y 883), the gap 5 cm = a 90 px strip #ffcf80 of warm hall light (18 px per cm).
// st { hoof 0..1 (the hoof from the CREATURE hook, 216 px wide, two toes, cleft 22 px, cuff blades hanging into the light: enters from the right, stops at 0.5, leaves left at 1), frost 0..1 (haze 25 % + fern crystals in 6-9 px strokes, 300 px toward camera), shadow 0|1 (two leg shadows, each 11 cm = 198 px wide at the strip, tapering) }
export function resiGap(cam = CAM.resiGap, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const th = st.threat ?? 0.3, M = mood(th), hoof = st.hoof ?? 0, frost = st.frost ?? 0, shadow = st.shadow ?? 0, Y0 = 883, SH = 90, YB = Y0 + SH;
  let s = full(M.timberS) + plankDoor(-20, -40, 1120, Y0 + 40, M, 17, { rosette: 0, latch: 0, planks: 6 });
  s += rosette(560, 380, 190, mix(M.timber, "#ffffff", 0.1), M.timberS, "sun") + rect(840, 470, 170, 26, "#2a2630", ik(3)) + `<circle cx="1000" cy="484" r="14" fill="#6c6f86" ${ik(2)}/>`;
  // the light strip: warm hall light; the hoof and the leg shadows cut it
  s += rect(0, Y0, 1080, SH, "#ffcf80") + rect(0, Y0, 1080, 7, mix("#ffcf80", "#ffffff", 0.5)) + `<path d="M0,${Y0} L1080,${Y0}" stroke="${INK}" stroke-width="${n3(3 / ZK)}"/>`;
  const hx = lerp(1230, -150, hoof), s2 = hx + 380;
  if (shadow) s += `<rect x="${n(s2 - 99)}" y="${Y0}" width="198" height="${SH}" fill="#150c1c" opacity="0.88"/>`;
  if (hoof > 0 && hoof < 1) { const cid = uid("ksgc"); s += `<clipPath id="${cid}"><rect x="0" y="${Y0}" width="1080" height="${SH}"/></clipPath><g clip-path="url(#${cid})">${HK("hoof", hx, YB, 216, { top: Y0 })}</g>`; }
  // floorboards run away from the camera to the door
  s += rect(0, YB, 1080, 1920 - YB, mix(M.timber, M.timberS, 0.35));
  for (let i = -8; i <= 8; i++) { const x1 = 540 + i * 125, x0 = 540 + i * 36; s += `<path d="M${x0},${YB} L${x1},1960" stroke="${INK}" stroke-width="${n3(3 / ZK)}" opacity="0.8"/><path d="M${x0 + 8},${YB} L${x1 + 20},1960" stroke="${mix(M.timber, "#ffffff", 0.12)}" stroke-width="${n3(2 / ZK)}" opacity="0.4"/>`; if (hash(i + 40) > 0.4) s += ell(540 + i * 60 + (i * 30), 1100 + hash(i) * 600, 16, 6, M.timberS, "opacity=\"0.8\""); }
  s += `<path d="M${-10},${YB} L${1090},${YB} L1500,1920 L-420,1920 Z" fill="#ffcf80" fill-opacity="0.34" ${SCR}/>`;
  if (shadow) for (const sx of [hx, s2]) { const bx = 540 + (sx - 540) * 1.35; s += `<path d="M${n(sx - 99)},${YB} L${n(sx + 99)},${YB} L${n(bx + 56)},1500 L${n(bx - 56)},1500 Z" fill="#150c1c" opacity="0.5"/>`; }
  if (frost > 0) {
    const hid = uid("ksfh");
    let f = `<linearGradient id="${hid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0.25"/><stop offset="0.5" stop-color="#ffffff" stop-opacity="0.14"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient><rect x="0" y="${YB}" width="1080" height="300" fill="url(#${hid})" opacity="${op(frost)}"/>`;
    for (let i = 0; i < 16; i++) { const x = 40 + i * 66 + jit(i, 14), len = (80 + hash(i * 3 + 1) * 70) * frost; f += frostBranch(x, YB + 2, Math.PI / 2 + jit(i * 5 + 2, 0.5), len, 3, i * 11 + 1, 9, 6); }
    s += `<g opacity="${op(0.35 + 0.65 * frost)}">${f}</g>`;
  }
  const slots = { hoof: { x: hx, y: YB, k: 1, w: 216 } };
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
  for (let i = N; i >= 1; i--) {
    const wornC = mix(M.timber, M.plaster, 0.16), base = mix(M.timber, M.timberS, 0.3);
    const tr = [pr(-0.55, YS(i), zS(i)), pr(0.55, YS(i), zS(i)), pr(0.55, YS(i), zS(i + 1)), pr(-0.55, YS(i), zS(i + 1))];
    if (YS(i) < CY) s += poly(tr, mix(base, M.plaster, 0.1), ik(2.8)) + poly([pr(-0.2, YS(i), zS(i)), pr(0.2, YS(i), zS(i)), pr(0.2, YS(i), zS(i + 1)), pr(-0.2, YS(i), zS(i + 1))], wornC, `opacity="0.6"`);
    const rv = [pr(-0.55, YS(i - 1), zS(i)), pr(0.55, YS(i - 1), zS(i)), pr(0.55, YS(i), zS(i)), pr(-0.55, YS(i), zS(i))];
    s += poly(rv, base, ik(2.8)) + ell(540, (rv[0][1] + rv[2][1]) / 2, (rv[1][0] - rv[0][0]) * 0.3, (rv[0][1] - rv[2][1]) * 0.28, wornC, `opacity="0.55"`) + `<path d="M${pt(rv[3])} L${pt(rv[2])}" stroke="${mix(M.timber, M.plaster, 0.25)}" stroke-width="${n3(5 * f / zS(i) / 160 / ZK)}"/>`;
    for (let q = 0; q < 3; q++) s += `<path d="M${n(lerp(rv[0][0], rv[1][0], 0.2 + q * 0.3))},${n(rv[2][1])} l${n(jit(i * 3 + q, 5))},${n(rv[0][1] - rv[2][1])}" stroke="${M.timberS}" stroke-width="${n3(2 / ZK)}" opacity="0.6"/>`;
  }
  // the creature's chain (hook): an S at ~35 deg to the view axis (|dX/dd| 0.68), END RING nearest and biggest (16 cm: 240 px across at chainUp 0), dragged up the first steps; drawn down to the step whose edge hides it
  const zt = 0.67 + 0.4 * up, floorL = zS(1) - zt, AM = 0.13, LAM = 1.2, cpts = [], cks = [];
  for (let d = 0; d < 3; d += 0.012) {
    const e = d - floorL; let Z, Yv;
    if (e < 0) { Z = zt + d; Yv = 0.02; } else { const i = Math.floor(e / (RH + TD)) + 1, r = e - (i - 1) * (RH + TD); if (r < RH) { Z = zS(i) - 0.02; Yv = YS(i - 1) + r; } else { Z = zS(i) + (r - RH); Yv = YS(i) + 0.012; } }
    if (Yv > YS(3) - 0.01) break;
    cpts.push(pr(0.04 + AM * Math.sin(TAU * d / LAM), Yv, Z)); cks.push(f / Z / 100);
  }
  s += HK("chain", cpts.reverse(), cks.reverse(), { ring: 1, ringRy: 0.43 / Math.hypot(zt, 0.43), flat: 0.6 });
  // light from the landing above: a pool at the top of the stairs + its spill down the steps
  s += pool(540, 520, 700, M.lamp, 0.95 * M.lampK * fl, 0.9) + pool(540, 760, 420, "#ffcf80", 0.4 * M.lampK, 1.2) + pool(540, 1250, 520, "#ffcf80", 0.22 * M.lampK, 0.6);
  // banister (left): rail rising with the steps, balusters, the newel post with the cowbell
  const rail = []; for (let i = 0; i <= N; i++) rail.push(pr(-0.5, YS(i) + 0.9, zS(i) + 0.04)); rail.unshift(pr(-0.5, 1.0, 1.0));
  s += `<path d="M${rail.map(pt).join(" L")}" stroke="${INK}" stroke-width="${n3(11 / ZK)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${rail.map(pt).join(" L")}" stroke="${mix(M.timber, "#ffffff", 0.14)}" stroke-width="${n3(7 / ZK)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (let i = 0; i <= N; i++) { const a = pr(-0.5, YS(i), zS(i) + 0.04), b = pr(-0.5, YS(i) + 0.9, zS(i) + 0.04); s += line(a[0], a[1], b[0], b[1], M.timberS, 3 + 22 / (zS(i) * 4)) + line(a[0], a[1], b[0], b[1], INK, 1.4); }
  { const a = pr(-0.5, 0, 1.0), b = pr(-0.5, 1.1, 1.0); s += rect(a[0] - 40, b[1], 80, a[1] - b[1], M.timber, ik(3)) + rect(a[0] - 40, b[1], 10, a[1] - b[1], mix(M.timber, "#ffffff", 0.12)) + `<circle cx="${n(a[0])}" cy="${n(b[1] - 26)}" r="46" fill="${M.timber}" ${ik(3)}/>` + newelBell(a[0] + 46, b[1] + 70, 8); }
  const slots = { chainEnd: { x: 540, y: 960 } };
  return { svg: frame(cam, s), slots, screen: {} };
}
// ================================================================ SET 4: UPSTAIRS HALL (shots 20-31)
// 5.5 m deep, 1.6 m wide, ceiling 2.4 m, crossbeam underside 2.25 m at z 3.0; camera at Resi's door (eye 1.3 m, f 1100, z 0.6 .. 6.1)
// st { state "night"(threat 0.6) | "attack"(1) | "held", scrape 0..1, kr 1|0, heldAt {x,y} }
export function hall(cam = CAM.hall, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const state = st.state || "night", th = st.threat ?? (state === "attack" ? 1 : 0.6), M = mood(th), fl = flick(t, st.flicker ?? 1), ph = st.ph ?? 1;
  const f = 1100, CY = 1.3, ZE = 6.1, HW = 0.65, HC = 2.4, CX = -0.12, BEAM = 2.10, LINTEL = 1.95, pr = (x, y, z) => [540 + (x - CX) * f / z, 960 - (y - CY) * f / z], wallC = mix(M.plaster, M.timber, 0.3);
  const wp = (side, z, y) => pr(side * HW, y, z);   // a point on a side wall
  let s = full(M.timberS);
  // end wall, ceiling, floor, side walls
  s += poly([pr(-HW, 0, ZE), pr(HW, 0, ZE), pr(HW, HC, ZE), pr(-HW, HC, ZE)], wallC, ik(3));
  s += poly([pr(-HW, HC, 0.5), pr(HW, HC, 0.5), pr(HW, HC, ZE), pr(-HW, HC, ZE)], mix(M.timber, M.timberS, 0.35), ik(3));
  for (let i = 1; i < 7; i++) s += `<path d="M${pt(pr(-HW + i * 0.2, HC, 0.5))} L${pt(pr(-HW + i * 0.2, HC, ZE))}" stroke="${M.timberS}" stroke-width="${n3(2.4 / ZK)}"/>`;
  const FL = mix(M.timber, M.plaster, 0.22);
  s += poly([pr(-HW, 0, 0.5), pr(HW, 0, 0.5), pr(HW, 0, ZE), pr(-HW, 0, ZE)], FL, ik(3));
  for (let i = 1; i < 6; i++) s += `<path d="M${pt(pr(-HW + i * 0.2, 0, 0.5))} L${pt(pr(-HW + i * 0.2, 0, ZE))}" stroke="${INK}" stroke-width="${n3(2.4 / ZK)}" opacity="0.7"/>`;
  for (const sd of [-1, 1]) {
    s += poly([wp(sd, 0.5, 0), wp(sd, ZE, 0), wp(sd, ZE, HC), wp(sd, 0.5, HC)], sd < 0 ? wallC : mix(wallC, M.timberS, 0.12), ik(3));
    s += poly([wp(sd, 0.5, 0), wp(sd, ZE, 0), wp(sd, ZE, 0.9), wp(sd, 0.5, 0.9)], mix(sd < 0 ? wallC : mix(wallC, M.timberS, 0.12), M.timber, 0.32), ik(2.4)) + poly([wp(sd, 0.5, 0.87), wp(sd, ZE, 0.87), wp(sd, ZE, 0.93), wp(sd, 0.5, 0.93)], M.timber, ik(2.2));   // the wainscot at 0.9 m
    s += poly([wp(sd, 0.5, 0), wp(sd, ZE, 0), wp(sd, ZE, 0.14), wp(sd, 0.5, 0.14)], M.timber, ik(2.4));          // skirting
    for (const pz of [1.2, 2.4, 3.6, 4.8, 6.0]) s += poly([wp(sd, pz - 0.06, 0), wp(sd, pz + 0.06, 0), wp(sd, pz + 0.06, HC), wp(sd, pz - 0.06, HC)], M.timber, ik(2.6));   // dark timber posts between the plaster panels
    s += poly([wp(sd, 0.5, BEAM), wp(sd, ZE, BEAM), wp(sd, ZE, HC), wp(sd, 0.5, HC)], M.timber, ik(2.4));      // the plate along the top
  }
  // doors: Resi's (left, camera side, z 0.65-1.4), Fini's (right, middle, z 2.7-3.5) with the crayon drawing, the parents' (right, far end, z 5.0-5.7, closed)
  const doorQ = (sd, z0, z1, fill) => poly([wp(sd, z0, 0), wp(sd, z1, 0), wp(sd, z1, LINTEL), wp(sd, z0, LINTEL)], fill, ik(3));
  s += doorQ(-1, 0.7, 1.5, M.timber) + doorQ(1, 2.7, 3.5, M.timber) + doorQ(1, 5.0, 5.7, M.timber);
  for (const [sd, z0, z1] of [[-1, 0.7, 1.5], [1, 2.7, 3.5], [1, 5.0, 5.7]]) { for (let i = 1; i < 4; i++) s += `<path d="M${pt(wp(sd, lerp(z0, z1, i / 4), 0))} L${pt(wp(sd, lerp(z0, z1, i / 4), LINTEL))}" stroke="${M.timberS}" stroke-width="${n3(2.6 / ZK)}"/>`; const c = wp(sd, lerp(z0, z1, 0.5), 1.5); s += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(f / lerp(z0, z1, 0.5) * 0.08)}" fill="${mix(M.timber, "#ffffff", 0.12)}" stroke="${INK}" stroke-width="${n3(2 / ZK)}"/>`; }
  { // Fini's crayon drawing pinned on his door (paper in the door plane: u along z, v height)
    const q = (u, v) => wp(1, lerp(2.82, 3.38, u), lerp(0.85, 1.55, v)), sc = f / 3.1;
    s += poly([q(0, 0), q(1, 0), q(1, 1), q(0, 1)], "#f4ecd8", ik(2.4));
    s += `<circle cx="${n(q(0.2, 0.8)[0])}" cy="${n(q(0.2, 0.8)[1])}" r="${n(sc * 0.045)}" fill="#ffd23f"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i / 8 * TAU, c = q(0.2, 0.8); return `<path d="M${n(c[0] + Math.cos(a) * sc * 0.06)},${n(c[1] + Math.sin(a) * sc * 0.06)} l${n(Math.cos(a) * sc * 0.04)},${n(Math.sin(a) * sc * 0.04)}" stroke="#ffd23f" stroke-width="${n3(2.2 / ZK)}" stroke-linecap="round"/>`; }).join("");
    for (let i = 0; i < 4; i++) { const b = q(0.2 + i * 0.16, 0.22), h = i === 1 ? 0.12 : 0.2; s += `<path d="M${n(b[0])},${n(b[1])} l0,${n(-sc * 0.15 * (1 - h))} M${n(b[0] - sc * 0.03)},${n(b[1] - sc * 0.1)} l${n(sc * 0.06)},0 M${n(b[0])},${n(b[1])} l${n(-sc * 0.02)},${n(sc * 0.07)} M${n(b[0])},${n(b[1])} l${n(sc * 0.02)},${n(sc * 0.07)}" stroke="#2a2630" stroke-width="${n3(2 / ZK)}" fill="none" stroke-linecap="round"/><circle cx="${n(b[0])}" cy="${n(b[1] - sc * 0.17)}" r="${n(sc * 0.022)}" fill="none" stroke="#2a2630" stroke-width="${n3(1.8 / ZK)}"/>`; }
    const d0 = q(0.82, 0.22); s += `<path d="M${n(d0[0] - sc * 0.06)},${n(d0[1] - sc * 0.04)} l${n(sc * 0.1)},0 M${n(d0[0] - sc * 0.06)},${n(d0[1] - sc * 0.04)} l0,${n(sc * 0.06)} M${n(d0[0] + sc * 0.04)},${n(d0[1] - sc * 0.04)} l0,${n(sc * 0.06)}" stroke="#8a5028" stroke-width="${n3(4 / ZK)}" stroke-linecap="round"/>`;
    const k0 = q(0.88, 0.86); s += `<path d="M${n(k0[0])},${n(k0[1])} l${n(-sc * 0.014)},${n(-sc * 0.03)} M${n(k0[0])},${n(k0[1])} l${n(sc * 0.014)},${n(-sc * 0.03)} M${n(k0[0] - sc * 0.01)},${n(k0[1])} l0,${n(sc * 0.07)} l${n(sc * 0.02)},0" stroke="#1a1620" stroke-width="${n3(2.6 / ZK)}" fill="none" stroke-linecap="round"/>`;   // the scribbled black horned figure in the corner, second watch only
    s += `<circle cx="${n(q(0.5, 0.97)[0])}" cy="${n(q(0.5, 0.97)[1])}" r="3" fill="#c8283a"/>`;
  }
  // MISSING API 5: st.finiHandle 0..1 draws a short lever on Fini's door rose (z 3.1, 1.5 m; 20 cm, pointing along the wall) that turns DOWN 40 deg at 1; slots.finiHandle = the grip point (85 % along the lever), finiHandleRose = the pivot
  const fh = st.finiHandle == null ? null : clamp(st.finiHandle), fhA = (fh ?? 0) * 40 * Math.PI / 180, FZ = 3.1, FLV = 0.2, fhTip = wp(1, FZ + FLV * Math.cos(fhA), 1.5 - FLV * Math.sin(fhA)), fhGrip = wp(1, FZ + FLV * 0.85 * Math.cos(fhA), 1.5 - FLV * 0.85 * Math.sin(fhA)), fhRose = wp(1, FZ, 1.5);
  if (fh != null) s += `<path d="M${pt(fhRose)} L${pt(fhTip)}" stroke="${INK}" stroke-width="${n3(11 / ZK)}" stroke-linecap="round"/><path d="M${pt(fhRose)} L${pt(fhTip)}" stroke="${OBJ.brass}" stroke-width="${n3(6 / ZK)}" stroke-linecap="round"/><circle cx="${n(fhRose[0])}" cy="${n(fhRose[1])}" r="${n(f / FZ * 0.04)}" fill="${OBJ.brass}" stroke="${INK}" stroke-width="${n3(2 / ZK)}"/>`;
  // the end: a window (moonlight), the cold patch on the floor, a holy-water font by the parents' door
  const wq = [pr(-0.3, 1.0, ZE), pr(0.3, 1.0, ZE), pr(0.3, 2.0, ZE), pr(-0.3, 2.0, ZE)];
  s += poly(wq, mix(M.moon, M.sky[2], 0.45), ik(3)) + `<path d="M${pt(pr(0, 1.0, ZE))} L${pt(pr(0, 2.0, ZE))} M${pt(pr(-0.3, 1.5, ZE))} L${pt(pr(0.3, 1.5, ZE))}" stroke="${M.timber}" stroke-width="${n3(5 / ZK)}"/>`;
  s += poly([pr(-0.3, 0, 4.4), pr(0.3, 0, 4.4), pr(0.3, 0, ZE - 0.1), pr(-0.3, 0, ZE - 0.1)], M.moon, `opacity="${op(0.5)}" ${SCR}`) + poly([pr(-0.3, 0, 5.2), pr(0.3, 0, 5.2), pr(0.3, 0, ZE - 0.1), pr(-0.3, 0, ZE - 0.1)], M.moon, `opacity="0.35" ${SCR}`);
  { const c = wp(1, 4.75, 1.3), sc = f / 4.75 * 0.01; s += `<g transform="translate(${n(c[0])},${n(c[1])}) scale(${n3(sc)})">` + path("M-8,0 L8,0 L6,8 L-6,8 Z", "#8a8aa0", ik(3 / sc)) + path("M-9,-3 L9,-3 L8,0 L-8,0 Z", "#b8b8cc", ik(3 / sc)) + `<path d="M-1,-18 L-1,-8 M-4,-14 L2,-14" stroke="${INK}" stroke-width="${n3(3 / sc)}" /></g>`; }
  // three coat pegs on the left wall with one small coat on the middle peg
  for (const z of [4.0, 4.25, 4.5]) { const a0 = wp(-1, z, 1.55), a1 = pr(-HW + 0.07, 1.55, z); s += `<path d="M${pt(a0)} L${pt(a1)}" stroke="${INK}" stroke-width="${n3(7 / ZK)}" stroke-linecap="round"/><path d="M${pt(a0)} L${pt(a1)}" stroke="${M.timber}" stroke-width="${n3(4 / ZK)}" stroke-linecap="round"/>`; }
  s += poly([wp(-1, 4.25, 1.55), wp(-1, 4.35, 1.5), wp(-1, 4.39, 1.02), wp(-1, 4.11, 1.02), wp(-1, 4.15, 1.5)], "#4a3f8a", ik(2.4)) + poly([wp(-1, 4.25, 1.55), wp(-1, 4.35, 1.5), wp(-1, 4.39, 1.02), wp(-1, 4.3, 1.02)], "#3a3270");
  // runner rug: red / blue stripes
  for (let i = 0, z = 0.5; z < ZE - 0.05; i++, z += 0.25) { const z1 = Math.min(ZE, z + 0.25); s += poly([pr(-0.3, 0.004, z), pr(0.3, 0.004, z), pr(0.3, 0.004, z1), pr(-0.3, 0.004, z1)], i % 2 ? "#8a3550" : "#2e3a7a", ik(2)); if (i % 2) s += poly([pr(-0.3, 0.004, z + 0.08), pr(0.3, 0.004, z + 0.08), pr(0.3, 0.004, z + 0.12), pr(-0.3, 0.004, z + 0.12)], "#9a86d0", "opacity=\"0.9\""); }
  s += poly([pr(-0.3, 0.004, 0.5), pr(-0.27, 0.004, 0.5), pr(-0.27, 0.004, ZE), pr(-0.3, 0.004, ZE)], "#9a86d0", "opacity=\"0.7\"");
  // the crossbeam (underside 2.10 m, thick) at z 3.0
  { const a = pr(-HW, BEAM, 3.0), b = pr(HW, BEAM, 3.0), c = pr(HW, HC, 3.0), d = pr(-HW, HC, 3.0), z2 = 3.18, e = pr(-HW, BEAM, z2), g = pr(HW, BEAM, z2);
    s += poly([e, g, pr(HW, BEAM, 3.0), pr(-HW, BEAM, 3.0)], mix(M.timber, M.timberS, 0.5), ik(3)) + poly([a, b, c, d], M.timber, ik(3.4)) + `<path d="M${pt(a)} L${pt(b)}" stroke="${mix(M.timber, "#ffffff", 0.16)}" stroke-width="${n3(3 / ZK)}"/>`; }
  // light: the night light (small amber wall lamp, left wall z 2.3, pool 200 px) + the moon square
  const lp = wp(-1, 2.3, 1.55);
  s += rect(lp[0] - 7, lp[1] - 14, 18, 30, M.timberS, ik(2.4)) + path(`M${n(lp[0] - 10)},${n(lp[1] - 14)} L${n(lp[0] + 22)},${n(lp[1] - 14)} L${n(lp[0] + 16)},${n(lp[1] - 36)} L${n(lp[0] - 4)},${n(lp[1] - 36)} Z`, mix(M.lamp, "#fff0dc", 0.4), ik(2.4)) + pool(lp[0] + 20, lp[1], 200 * fl, M.lamp, 0.7 * M.lampK, 1);
  s += pool(540, pr(0, 1.5, ZE)[1], 220, M.moon, 0.28);
  // the creature placeholder (standing, 2.3 m, horns scrape the crossbeam) + the scrape
  const ft = pr(0, 0, 3.05), kh = 2.12 * f / 3.05, kr = st.kr ?? (ph && state !== "held");
  if (kr) s += phKrampus(ft[0], ft[1], kh, M, { pose: "stand" });
  const sc = clamp(st.scrape ?? 0);
  if (sc > 0) { const hp = pr(0, BEAM + 0.01, 3.0); s += `<path d="M${n(hp[0] - 90 * sc)},${n(hp[1] + 4)} L${n(hp[0] + 70 * sc)},${n(hp[1] + 1)}" stroke="#d8c0a0" stroke-width="${n3(3 / ZK)}" stroke-linecap="round"/>` + Array.from({ length: 6 }, (_, i) => `<circle cx="${n(hp[0] + jit(i * 3 + 1, 70) * sc)}" cy="${n(hp[1] + 14 + i * 9 * sc + t * 0 + hash(i) * 12)}" r="${n(1.6 + hash(i + 4) * 1.6)}" fill="#e8d0a8"/>`).join(""); }
  // held: everything dark violet except the lamp pool (shot 31)
  const heldAt = st.heldAt || { x: 540, y: 880 };
  if (state === "held") { const id = uid("ksh"); s += `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${heldAt.x}" cy="${heldAt.y}" r="620"><stop offset="0" stop-color="#2a1850" stop-opacity="0"/><stop offset="0.45" stop-color="#2a1850" stop-opacity="0"/><stop offset="1" stop-color="#2a1850" stop-opacity="0.7"/></radialGradient>` + `<rect x="-2400" y="-2400" width="6000" height="7000" fill="url(#${id})"/>` + pool(heldAt.x, heldAt.y, 340, M.lamp, 0.55 * M.lampK, 1); }
  if (state === "attack") s += pool(540, 960, 700, "#ff4a5a", 0.12);
  // MISSING API 4: st.crack 0..1 = Resi's own door leaf in the near-left foreground (timber, a lever handle, an amber rim on its free edge): the hall is seen only through the gap between the leaf edge and the right jamb (x 860 + a dark reveal),
  // 0 = a 120 px slit, 1 = open 560 px (edge x = 860 - gap). slots.resiLeafEdge = the edge at hand height (y 1000), resiHandle = the lever rose (70 px in from the edge)
  const ck = st.crack == null ? null : clamp(st.crack), JX = 860, gapPx = ck == null ? 0 : 120 + 440 * ck, edgeX = JX - gapPx, HY = 1000;
  if (ck != null) {
    const dk = mix(M.timberS, "#000000", 0.55), lf = mix(M.timber, M.timberS, 0.25);
    s += rect(JX, -2400, 1700, 7000, dk) + rect(JX, -2400, 14, 7000, M.timberS, ik(3)) + `<path d="M${JX},-2400 V4600" stroke="${INK}" stroke-width="${n3(5 / ZK)}"/>`;
    if (st.swing == null) {
    s += rect(-1200, -2400, 1200 + edgeX, 7000, lf, ik(3.6));
    for (let x = edgeX - 90, i = 0; x > -400; x -= 90, i++) s += `<path d="M${n(x)},-2400 V4600" stroke="${M.timberS}" stroke-width="${n3(4 / ZK)}"/>`;
    s += rect(-1200, 240, 1200 + edgeX, 26, M.timberS, ik(2.6)) + rect(-1200, 1560, 1200 + edgeX, 26, M.timberS, ik(2.6)) + rect(-1200, 640, 1200 + edgeX, 18, M.timber, "opacity=\"0.5\"");
    } else {   // FIX-SOL1 12: st.swing 0..1 = the leaf swings on its hinge (left, x -120) toward the camera: the planks and rails keep their fractions of the leaf width (they compress, never slide), the free edge grows 10 % taller (nearer), a darker inside face widens along the free edge
      const sw = clamp(st.swing), hx = -120, pf = 1 + 0.1 * sw, yy = (y, f) => 960 + (y - 960) * lerp(1, pf, f), lw = edgeX - hx, X = (f) => hx + lw * f;
      s += rect(-1200, -2400, 1200 + hx, 7000, dk);
      s += poly([[hx, yy(-1500, 0)], [edgeX, yy(-1500, 1)], [edgeX, yy(3500, 1)], [hx, yy(3500, 0)]], lf, ik(3.6));
      for (let i = 1; i < 10; i++) { const f = i / 10; s += `<path d="M${n(X(f))},${n(yy(-1500, f))} L${n(X(f))},${n(yy(3500, f))}" stroke="${M.timberS}" stroke-width="${n3(4 / ZK)}"/>`; }
      for (const [y, h, fill, ex] of [[240, 26, M.timberS, ik(2.6)], [1560, 26, M.timberS, ik(2.6)], [640, 18, M.timber, "opacity=\"0.5\""]]) s += poly([[hx, yy(y, 0)], [edgeX, yy(y, 1)], [edgeX, yy(y + h, 1)], [hx, yy(y + h, 0)]], fill, ex);
      const fw = 14 + 46 * sw; s += poly([[edgeX - fw, yy(-1500, 1)], [edgeX, yy(-1500, 1)], [edgeX, yy(3500, 1)], [edgeX - fw, yy(3500, 1)]], mix(lf, "#000000", 0.55), `opacity="${op(0.35 + 0.5 * sw)}"`);
    }
    const hg = uid("ksrim"); s += `<linearGradient id="${hg}" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${M.lamp}" stop-opacity="${op(0.55 * M.lampK)}"/><stop offset="1" stop-color="${M.lamp}" stop-opacity="0"/></linearGradient><rect x="${n(edgeX - 260)}" y="-2400" width="260" height="7000" fill="url(#${hg})" ${SCR}/>`;
    s += rect(edgeX - 12, -2400, 12, 7000, M.lamp, `opacity="${op(0.95 * M.lampK + 0.05)}"`) + `<path d="M${n(edgeX)},-2400 V4600" stroke="${INK}" stroke-width="${n3(3 / ZK)}"/>`;
    const rx = edgeX - 70; s += `<path d="M${n(rx)},${HY} H${n(rx - 120)}" stroke="${INK}" stroke-width="${n3(26 / ZK)}" stroke-linecap="round"/><path d="M${n(rx)},${HY} H${n(rx - 120)}" stroke="${mix(M.timber, "#ffffff", 0.3)}" stroke-width="${n3(16 / ZK)}" stroke-linecap="round"/><circle cx="${n(rx)}" cy="${HY}" r="30" fill="${mix(M.timber, "#ffffff", 0.18)}" stroke="${INK}" stroke-width="${n3(3.4 / ZK)}"/><circle cx="${n(rx)}" cy="${HY}" r="12" fill="${mix(M.timber, "#ffffff", 0.34)}"/>`;
  }
  const slots = { krampus: { x: ft[0], y: ft[1], k: 1, h: kh, note: "standing under the crossbeam, 2.3 m: horns touch the beam (scrape)" }, resiDoor: { x: wp(-1, 1.1, 0)[0], y: wp(-1, 1.1, 0)[1] }, finiDoor: { x: wp(1, 3.1, 0)[0], y: wp(1, 3.1, 0)[1] }, parentsDoor: { x: wp(1, 5.35, 0)[0], y: wp(1, 5.35, 0)[1] }, heldFaces: heldAt };
  if (ck != null) Object.assign(slots, { resiLeafEdge: { x: edgeX, y: HY, note: "the leaf's free edge at hand height; her hand H3 holds it" }, resiHandle: { x: edgeX - 70, y: HY }, resiGap: { x: edgeX, w: gapPx, y: 960 } });
  if (fh != null) Object.assign(slots, { finiHandle: { x: fhGrip[0], y: fhGrip[1], rot: fh * 40, note: "the claw grip point, lever rotated down 40 deg * finiHandle" }, finiHandleRose: { x: fhRose[0], y: fhRose[1] } });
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
  for (let i = 0; i < 6; i++) { const qx = 110 + i * 100, bd = (15 + 25 * Math.exp(-(((qx - 330) / 150) ** 2))) * (qx < 330 ? -1 : 1); s += `<path d="M${qx},1062 Q${n(qx + bd)},1170 ${n(qx + bd * 0.25)},1300" stroke="#e8e0f4" stroke-width="${n3(9 / ZK)}" fill="none" opacity="0.7"/>`; }   // the stripes bend 15-40 px over his mound
  s += path("M84,1056 Q82,950 190,942 Q290,948 296,1050 Q296,1100 190,1104 Q88,1100 84,1056 Z", "#f4eef8", ik(3.2)) + path("M240,948 Q296,960 296,1050 Q292,1090 250,1100 Z", mix("#f4eef8", M.snowS, 0.4));
  s += rabbit(300, 1080, 1);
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
  // FIX-SOL1 15: st.wallShadow 0..1 = the horned shadow falls on the WALL above the bed and creeps up it (clipped / faded out at the mattress line); the bed and floor get only a soft darkening, no silhouette
  const ws = clamp(st.wallShadow ?? 0);
  if (ws > 0) { const sx = lerp(820, 440, ws), sy = lerp(1010, 880, ws), sc = lerp(0.5, 1.15, ws), mid = uid("ksws"), gid = uid("ksw"), dgid = uid("ksd");
    s += `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="820" x2="0" y2="940"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1000"><rect x="0" y="0" width="1080" height="1000" fill="url(#${gid})"/></mask>`;
    s += `<g mask="url(#${mid})"><g opacity="${op(0.8 * clamp(ws * 3))}" ${MUL}>${HK("stoop", sx, sy, sc)}</g></g>`;
    s += `<radialGradient id="${dgid}"><stop offset="0" stop-color="#1a0f3a" stop-opacity="${op(0.34 * ws)}"/><stop offset="1" stop-color="#1a0f3a" stop-opacity="0"/></radialGradient><ellipse cx="${n(lerp(700, 420, ws))}" cy="1260" rx="460" ry="250" fill="url(#${dgid})"/>`; }
  if (sh > 0) { const sx = lerp(900, 380, sh), sy = 1130, sc = 0.4 + sh * 0.8;
    s += `<g opacity="${op(0.78 * sh)}" ${MUL}>${HK("stoop", sx, sy, sc)}</g>` + `<path d="M${n(sx)},${n(sy)} L900,1100 L900,1400 Z" fill="#1a0f3a" opacity="${op(0.28 * sh)}"/>`; }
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
  // MISSING API 3: st.door 0..1 swings the front-door leaf from closed (0: flat across the opening, hinged at the right jamb x 368) to the drawn wide-open state (1): free edge x = 368 - 338 cos(a), a = 113 deg * door; its top and bottom shrink with sin(a) / sin(113 deg). Snow + wind burst in while 0 < door < 1.
  const dr = clamp(st.door ?? 1);
  { const ao = 113 * Math.PI / 180, a = dr * ao, sc = Math.sin(a) / Math.sin(ao), xf = 368 - 338 * Math.cos(a);
    const LX = (u) => 368 + (xf - 368) * u, YT = (u, c) => 566 + 44 * c * u, YB = (u, c) => 1430 - 34 * c * u, LY = (u, y0, c) => YT(u, c) + (y0 - 566) / 864 * (YB(u, c) - YT(u, c));
    const LYc = (u, y0) => LY(u, y0, sc) + sc * (y0 - LY(u, y0, 1));   // the drawn-open art position at door 1 exactly
    s += poly([[368, 566], [LX(1), YT(1, sc)], [LX(1), YB(1, sc)], [368, 1430]], M.timber, ik(3.4)) + [0, 1, 2, 3].map((i) => `<path d="M${n(LX(i / 4))},${n(YT(i / 4, sc))} L${n(LX(i / 4))},${n(YB(i / 4, sc))}" stroke="${M.timberS}" stroke-width="${n3(3 / ZK)}"/>`).join("");
    s += [0, 1, 2].flatMap(() => [0, 1, 2, 3, 4, 5]).map((j, q) => { const u = (16 + (q % 3) * 40) / 132; return `<circle cx="${n(LX(u))}" cy="${n(LYc(u, 650 + Math.floor(q / 3) * 120 + (q % 3) * 10))}" r="5" fill="#4a4458" stroke="${INK}" stroke-width="1.6"/>`; }).join("");
    const hu = 28 / 132; s += `<circle cx="${n(LX(hu))}" cy="${n(LYc(hu, 980))}" r="26" fill="none" stroke="${INK}" stroke-width="9"/><circle cx="${n(LX(hu))}" cy="${n(LYc(hu, 980))}" r="26" fill="none" stroke="#4a4458" stroke-width="5"/>`; }
  s += rect(24, 548, 344, 24, M.timber, ik(3.2)) + rect(24, 560, 12, 880, M.timber, ik(3)) + rect(352, 560, 16, 880, M.timber, ik(3));
  const burst = dr > 0 && dr < 1 ? clamp(dr * 6) * Math.sqrt(1 - dr) : 0, sn = Math.max(clamp(st.snow ?? 0), burst);   // the door burst: flakes + wind streaks blown in at the opening while 0 < door < 1
  if (sn > 0) s += flakes(t, sn, 1, 4, burst > clamp(st.snow ?? 0) ? 60 : 30) + `<path d="M30,1430 Q220,1380 520,1440 L520,1470 L30,1470 Z" fill="${Mo.snow}" opacity="${op(0.8 * sn)}"/>` + (burst > 0 ? Array.from({ length: 7 }, (_, i) => { const y = 700 + hash(i * 3 + 2) * 640, x0 = 40 + hash(i * 5 + 1) * 160 + ((t * 700 + i * 90) % 420), L = 90 + hash(i + 8) * 120; return `<path d="M${n(x0)},${n(y)} l${n(L)},${n(8 + hash(i) * 14)}" stroke="#ffffff" stroke-width="${n3(3 / ZK)}" stroke-linecap="round" opacity="${op(0.5 * burst)}"/>`; }).join("") : "");
  // the Rute (gold-painted birch rod, red ribbon) on the wall by the door, a coat rack with small boots
  s += `<path d="M562,300 L562,372" stroke="${OBJ.ribbon}" stroke-width="5"/>` + `<g transform="translate(562,372) rotate(180)">${goldRute(0, 0, 4.2, {})}</g>`;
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
  s += wreath(640, 1528, 1, { flame: st.flame ?? 0, t }) + pool(656, 1428, 190 * fl, "#ffb040", 0.55 * M.lampK, 0.9);
  s += pool(520, 700, 360 * fl, M.lamp, 0.22 * M.lampK, 1);
  // table legs
  s += rect(310, 1760, 40, 150, M.timber, ik(3)) + rect(940, 1760, 40, 150, M.timber, ik(3));
  const slots = { nikolaus: { x: 300, y: 1430, k: 2.2, note: "Nikolaus enters at the door (left)" }, doorSill: { x: 190, y: 1430 } };
  return { svg: frame(cam, s), slots, screen: Object.fromEntries(Object.entries(slots).map(([a, v]) => [a, camPt(cam, v)])) };
}
// shot 9: the open door, the night lane and the pine edge at Z 25; between two trunks, in a 220 px gap, the creature's FRONT silhouette (item 24: 450 px tall, filled #0e0a24, horns against the sky's #9a2f72 band) and two eye dots #ffd83a (8 px, 30 px apart)
function doorLane(cam, t, st, M, Mo) {
  const eyes = clamp(st.eyes ?? 0), sn = clamp(st.snow ?? 0.6), GAP = [EYES.x - 110, EYES.x + 110], FY = 930, FH = 450;
  let s = full(M.timberS) + sky(Mo, -640, 880) + stars(0, 1080, 0, 480, 34, 5) + moonAt(Mo, 230, 330, 110);
  s += pines(-60, 1140, 880, 150, 330, 61, Mo.pines, Mo.snow, 52, [GAP[0] - 30, GAP[1] + 30]);
  // two big trunks, the gap between them at EYES.x (the sky shows through it)
  for (const [tx, sd] of [[GAP[0] - 30, -1], [GAP[1] + 30, 1]]) { const tc = mix(Mo.pines, "#000000", 0.2); s += poly([[tx - 34, 940], [tx + 34, 940], [tx + 12, 60], [tx - 12, 60]], tc, ik(3)) + `<path d="M${tx - 6},940 L${tx - 2},80" stroke="${Mo.pines}" stroke-width="4"/>`;
    for (let i = 0; i < 9; i++) { const by = 140 + i * 90, bl = 70 + hash(i * 5 + (sd > 0 ? 3 : 0)) * 70; s += `<path d="M${tx},${by} L${n(tx + sd * bl)},${n(by + 46)}" stroke="${tc}" stroke-width="${n(16 - i * 0.8)}" stroke-linecap="round"/>`; } }
  s += lane(Mo, 880, 1500, EYES.x, 19);
  if (eyes > 0) s += `<g opacity="${op(eyes)}">` + phKrampus(EYES.x, FY, FH, Mo, { solid: "#0e0a24" }) + [-15, 15].map((d) => `<circle cx="${EYES.x + d}" cy="${n(FY - FH * 0.86)}" r="4" fill="#ffd83a"/>` + pool(EYES.x + d, FY - FH * 0.86, 9, "#ffd83a", 0.5)).join("") + `</g>`;
  s += flakes(t, sn, 1, 7, 30);
  // the doorway: heavy frame, studded leaf on the right, warm room light on the sill; the foreground left is where Nikolaus's shoulder goes
  s += rect(0, 0, 1080, 90, M.timber, ik(3.4)) + rect(0, 0, 90, 1920, M.timber, ik(3.4)) + rect(990, 0, 90, 1920, M.timber, ik(3.4)) + rect(0, 1500, 1080, 420, mix(M.timber, M.timberS, 0.35), ik(3.4)) + rect(0, 1500, 1080, 16, mix(M.timber, "#ffffff", 0.14));
  s += poly([[990, 90], [1080, 60], [1080, 1860], [990, 1500]], M.timberS, ik(3.2)) + pool(540, 1600, 500, M.lamp, 0.4 * M.lampK, 0.5) + pool(540, 1540, 380, "#ffb040", 0.3, 0.3);
  return { svg: frame(cam, s), slots: { shoulder: { x: 180, y: 1500, k: 1, note: "over Nikolaus's left shoulder (foreground, left)" }, gap: { x: EYES.x, y: FY, h: FH, note: "the creature's front silhouette from the CREATURE lane-walk drawing, #0e0a24, 440 px or more, in a 220 px gap" } }, screen: {} };
}

// ================================================================ SET 7: WINDOW + LANE (shots 13-19)
// st { view "pane" (shot 13: the frosted pane, `wipe` 0..1 opens a clear circle 560 px across at y 760-1320, her cuff in frame; the lane seen through it at half size, procession ~150 px) | "through" (shots 14-16, 18: the camera is INSIDE the circle,
//      its frosted rim in the frame corners only, 13 % of the area; procession figures 300 px with their two chains as bright 7 px lines #cfd6e4; the third Krampus k3h px tall: 640 in shot 14, 900 in shot 16, head 170 px, eye dots 10 px, its groove 9 px wide)
//      | "down" (shot 19: from the window 4 m up, pitched 55 deg: snow yard, the porch roof edge and the lit front step across y 1500-1800, one lantern, the groove 9-12 px curving from the lane at the top right to the step; nothing else) },
//      k3 0..1 (the third steps out of the pines at EYES.x), k3h px, trail 0..1 (its groove), empty 1|0 (shot 18: the lane EMPTY, Papa's view), turn 0..1 (shot 16: head turned too far toward camera, eyes glint)
const grooveSvg = (pts, Mo, w = 4) => pts.length < 2 ? "" : `<path d="${wobD(pts)}" stroke="${Mo.snowS}" stroke-width="${n3((w + 6) / ZK)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/><path d="${wobD(pts)}" stroke="${mix(Mo.snowS, "#2a1858", 0.4)}" stroke-width="${n3(w / ZK)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${wobD(pts.map(([x, y]) => [x + 3, y - 3]))}" stroke="${Mo.snow}" stroke-width="${n3(2 / ZK)}" fill="none" stroke-linecap="round" opacity="0.9"/>`;
const frostHaze = (id, x, y, w, h) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x}" y1="${y}" x2="${x + w}" y2="${y + h}"><stop offset="0" stop-color="#c8b8f0"/><stop offset="1" stop-color="#9a86d0"/></linearGradient><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`;
// the world outside, authored for the `through` frame (the camera inside the circle): horizon y 1000, lane to the bottom, the pine edge with the gap at EYES.x
function laneWorld(Mo, o) {
  const { empty = 0, k3 = 0, k3h = 640, turn = 0, trail = 1, fl = 1, ph = 1 } = o, chain = o.chain ?? ph, eyes = o.eyes ?? ph, HZ = 1000;
  let s = sky(Mo, -400, HZ) + stars(0, 1080, 0, 820, 36, 33) + moonAt(Mo, 800, 430, 90) + pines(-60, 1140, HZ, 200, 430, 71, Mo.pines, Mo.snow, 46);
  s += rect(EYES.x - 60, 840, 120, 160, mix(Mo.pines, "#000000", 0.45));
  for (const [hx, hh] of [[60, 150], [880, 140]]) s += rect(hx, HZ + 12 - hh, 130, hh, mix(Mo.timber, Mo.pines, 0.5), ik(2.4)) + poly([[hx - 12, HZ + 12 - hh], [hx + 65, HZ + 12 - hh - 60], [hx + 142, HZ + 12 - hh]], Mo.snow, ik(2.4)) + rect(hx + 40, HZ + 12 - hh * 0.6, 26, 28, Mo.lamp, "");
  const lg = uid("kslg"); s += lane(Mo, HZ, 1920, EYES.x, 23) + `<linearGradient id="${lg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${Mo.snowS}" stop-opacity="0"/><stop offset="1" stop-color="${Mo.snowS}" stop-opacity="0.6"/></linearGradient><rect x="-100" y="1150" width="1280" height="780" fill="url(#${lg})"/>`;
  for (const [x, y, sc] of [[170, 1190, 0.9], [920, 1130, 0.8], [90, 1520, 1.5], [1000, 1450, 1.4]]) s += rect(x - 3 * sc, y - 120 * sc, 6 * sc, 120 * sc, "#2a2630", ik(2)) + rect(x - 10 * sc, y - 144 * sc, 20 * sc, 26 * sc, Mo.lamp, ik(2)) + pool(x, y - 130 * sc, 130 * sc * fl, "#ffb040", 0.7 * Mo.lampK, 1);
  if (!empty) {   // the procession: Nikolaus + 2 chained costume Krampuses, 300 px, their two chains bright 7 px lines
    const base = 1440;
    if (ph) s += phKrampus(330, base + 5, 300, Mo, {}) + phKrampus(610, base + 5, 300, Mo, { dir: -1 }) + phPerson(470, base, 300, {});
    if (chain) s += HK("lightChain", [[456, base - 150], [420, base - 120], [380, base - 114], [340, base - 168]], 7) + HK("lightChain", [[484, base - 150], [520, base - 118], [570, base - 112], [606, base - 168]], 7);
    if (k3 > 0) {   // the third steps out of the pines at EYES.x; its groove behind it
      const h = k3h * (0.25 + 0.75 * k3), by = lerp(1008, 1000 + k3h * 0.2, k3);
      s += grooveSvg([[EYES.x + 5, 1006], [EYES.x - 3, lerp(1006, by, 0.5)], [EYES.x + 2, by - 6]], Mo, 9 * clamp(trail * 1.4));
      if (ph) s += phKrampus(EYES.x, by, h, Mo, { dir: -1, hs: 1.26 });
      const ey = by - h * 0.86; if (eyes) s += `<g opacity="${op(clamp(k3 * 1.4 - 0.2))}"><circle cx="${EYES.x - 15}" cy="${n(ey)}" r="5" fill="#ffd0a0"/><circle cx="${EYES.x + 15}" cy="${n(ey)}" r="5" fill="#ffd0a0"/>${turn > 0 ? pool(EYES.x, ey, 26, "#ffd0a0", 0.9 * turn) : ""}</g>`;
    }
  }
  return s;
}
// MISSING API 1: where the procession figures stand in laneWorld (set px, through view); the pane view maps them through its 0.5 window (about (540,1040) <- (540,960)). feet = x,y; h = height px.
const laneFigs = (map = (x, y, h) => ({ x, y, k: 1, h }), base = 1440) => ({
  nikolaus: map(470, base, 300), costumeA: map(330, base + 5, 300), costumeB: map(610, base + 5, 300),
  chainAFist: map(456, base - 150, 0), chainACollar: map(340, base - 168, 0), chainBFist: map(484, base - 150, 0), chainBCollar: map(606, base - 168, 0),
});
// FIX-SOL1 11: the Stube bench under the window (shots 17, 17b, 18b, 19). Screen / set px (the board places it by Resi's floor origin Y0: top = Y0 - 40 k, her "bench" pose kneels on a 40 cm seat).
// bench(x0, x1, top, o) o { floor (y of the legs' feet, default top + 260), threat 0.3, depth 30 (the seat's top surface seen from just above), shadow { cx, rx } (her contact shadow on the seat) } -> svg
export function bench(x0, x1, top, o = {}) {
  const M = mood(o.threat ?? 0.3), fl = o.floor ?? top + 260, d = o.depth ?? 30, lit = mix(M.timber, "#b98a52", 0.5), mid = mix(M.timber, "#8a5f38", 0.5), dk = mix(M.timber, "#4a3020", 0.4), w = x1 - x0;
  let s = `<ellipse cx="${n((x0 + x1) / 2)}" cy="${n(fl + 4)}" rx="${n(w / 2 + 20)}" ry="14" fill="#0a0614" opacity="0.4"/>`;
  const legs = [x0 + 36, x1 - 76, ...(w > 700 ? [(x0 + x1) / 2 - 20] : [])];
  for (const lx of legs) s += rect(lx, top + 30, 40, fl - top - 30, dk, ik(3)) + rect(lx + 3, top + 30, 8, fl - top - 30, mix(dk, "#ffffff", 0.12));
  s += rect(x0 + 60, fl - 110, w - 120, 20, dk, ik(2.6));
  s += poly([[x0 + 14, top - d], [x1 - 14, top - d], [x1, top], [x0, top]], lit, ik(3));
  for (let i = 1; i < 5; i++) s += `<path d="M${n(lerp(x0 + 14, x1 - 14, i / 5) + jit(i, 6))},${n(top - d)} L${n(lerp(x0, x1, i / 5) + jit(i + 3, 10))},${n(top)}" stroke="${mix(lit, INK, 0.3)}" stroke-width="2" opacity="0.55"/>`;
  s += rect(x0, top, w, 34, mid, ik(3)) + rect(x0 + 2, top + 2, w - 4, 6, mix(mid, "#ffffff", 0.18));
  for (let i = 0; i < 6; i++) s += `<path d="M${n(x0 + 30 + hash(i * 7) * (w - 60))},${n(top + 10 + hash(i) * 14)} h${n(50 + hash(i + 2) * 90)}" stroke="${mix(mid, INK, 0.35)}" stroke-width="2" opacity="0.5"/>`;
  if (o.shadow) { const { cx, rx } = o.shadow; s += `<ellipse cx="${n(cx)}" cy="${n(top - d * 0.4)}" rx="${n(rx)}" ry="${n(d * 0.5)}" fill="#0a0614" opacity="0.55"/><rect x="${n(cx - rx * 0.9)}" y="${n(top)}" width="${n(rx * 1.8)}" height="16" rx="8" fill="#0a0614" opacity="0.5"/>`; }
  return s;
}
export function windowLane(cam = CAM.windowLane, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const th = st.threat ?? 0.3, M = mood(th), Mo = M, wipe = clamp(st.wipe ?? 0), k3 = clamp(st.k3 ?? 0), empty = st.empty ?? 0, fl = flick(t, st.flicker ?? 1), view = st.view || "pane";
  if (view === "down") return laneDown(cam, t, st, M);
  const ph = st.ph ?? 1, o = { empty, k3, k3h: st.k3h ?? 640, turn: clamp(st.turn ?? 0), trail: clamp(st.trail ?? (k3 > 0 ? 1 : 0)), fl, ph, chain: st.chain ?? ph, eyes: st.eyes ?? ph };
  if (view === "through") {   // the camera is inside the clear circle (R 890 about the frame centre): frost only in the corners (13 %)
    const R = 890, mid = uid("ksfm"), gid = uid("ksfg"), hid = uid("ksfh");
    let s = laneWorld(Mo, o);
    s += `<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="540" cy="960" r="${R + 30}"><stop offset="0" stop-color="#000"/><stop offset="${n3((R - 30) / (R + 30))}" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient><mask id="${mid}" maskUnits="userSpaceOnUse" x="-100" y="-100" width="1280" height="2120"><rect x="-100" y="-100" width="1280" height="2120" fill="url(#${gid})"/></mask>`;
    s += `<g mask="url(#${mid})">${frostHaze(hid, -100, -100, 1280, 2120)}`;
    [[0, 0, 1], [1080, 0, 2], [0, 1920, 3], [1080, 1920, 4]].forEach(([cx, cy, q], qi) => { const base = Math.atan2(960 - cy, 540 - cx); for (let i = 0; i < 4; i++) s += frostBranch(cx, cy, base + jit(qi * 9 + i, 0.55), 150 + hash(qi * 5 + i) * 90, 3, qi * 31 + i * 7 + 5, 9, 6); });
    s += `</g>` + pool(540, 1500, 700, M.lamp, 0.05 * M.lampK);
    const sl = { procession: { x: 470, y: 1440, k: 1, h: 300 }, ...(empty ? {} : laneFigs()), krampus3: { x: EYES.x, y: 1000 + o.k3h * 0.2, k: 1, h: o.k3h, note: "head 170 px at 900, eye dots 10 px" }, pines: { x: EYES.x, y: 1000 } };
    return { svg: frame(cam, s), slots: sl, screen: Object.fromEntries(Object.entries(sl).map(([a, v]) => [a, camPt(cam, v)])) };
  }
  // pane: the wall, the window, the lane through it, frost with the wiped circle
  let s = full(M.timberS) + timberWall(0, 0, 1080, 1920, M, 77, 74, 0.1);
  const WX = 120, WY = 300, WW = 840, WH = 1060, wc = [540, 1040], RC = 280 * wipe;
  s += `<clipPath id="kswi"><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}"/></clipPath><g clip-path="url(#kswi)"><g transform="translate(${wc[0]},${wc[1]}) scale(0.5) translate(-540,-960)">${laneWorld(Mo, { ...o, k3: 0 })}</g></g>`;
  const mid = uid("ksfm"), hid = uid("ksfh");
  s += `<mask id="${mid}"><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="#fff"/><circle cx="${wc[0]}" cy="${wc[1]}" r="${n(RC)}" fill="#000"/></mask>`;
  s += `<g mask="url(#${mid})">${frostHaze(hid, WX, WY, WW, WH)}`;
  for (let i = 0; i < 10; i++) s += frostBranch(WX + hash(i * 3) * WW, WY + (i % 2 ? WH : 0), (i % 2 ? -1 : 1) * (Math.PI / 2) + jit(i, 0.7), 130 + hash(i + 8) * 130, 3, 5 + i * 7, 9, 6);
  for (let i = 0; i < 6; i++) s += frostBranch(WX + (i % 2 ? WW : 0), WY + hash(i * 5) * WH, (i % 2 ? Math.PI : 0) + jit(i + 20, 0.6), 150 + hash(i) * 110, 3, 77 + i * 7, 9, 6);
  s += `</g>`;
  if (wipe > 0) s += `<circle cx="${wc[0]}" cy="${wc[1]}" r="${n(RC)}" fill="none" stroke="#ffffff" stroke-width="${n3(5 / ZK)}" opacity="0.7"/><path d="M${n(wc[0] - RC * 0.7)},${n(wc[1] + RC * 0.7)} q${n(-30)},40 ${n(-14)},70" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.6"/>`;
  s += rect(WX - 26, WY - 26, WW + 52, WH + 52, "none", `stroke="${M.timber}" stroke-width="${n3(52 / ZK)}"`) + rect(WX - 2, WY - 2, WW + 4, WH + 4, "none", ik(3.4)) + rect(WX - 52, WY - 52, WW + 104, WH + 104, "none", ik(3.4));
  s += `<path d="M${WX + WW / 2},${WY} v${WH} M${WX},${WY + WH / 3} h${WW} M${WX},${WY + 2 * WH / 3} h${WW}" stroke="${INK}" stroke-width="${n3(22 / ZK)}"/><path d="M${WX + WW / 2},${WY} v${WH} M${WX},${WY + WH / 3} h${WW} M${WX},${WY + 2 * WH / 3} h${WW}" stroke="${M.timber}" stroke-width="${n3(16 / ZK)}"/>`;
  s += rect(WX - 70, WY + WH + 26, WW + 140, 40, M.timber, ik(3.2)) + rect(WX - 70, WY + WH + 26, WW + 140, 8, mix(M.timber, "#ffffff", 0.14));
  s += `<g transform="translate(0,${WY + WH + 26})">` + [[170, "#c8283a"], [260, "#e8c25a"]].map(([x, c]) => `<path d="M${x},0 q${jit(x, 6)},-60 ${jit(x + 3, 10)},-110" stroke="#6a8a4a" stroke-width="4" fill="none"/><circle cx="${x + jit(x + 3, 10)}" cy="-112" r="10" fill="${c}"/>`).join("") + `</g>`;
  if (wipe > 0) s += HK("cuff", 300, 1470, 16, { wipe, t, cx: wc[0], cy: wc[1] });   // MISSING API 10: Resi's cuff + hand on the glass (in front of the frame: she is inside, nearer the camera), wiping r 180 px about the clear circle's centre
  s += pool(540, 1500, 700, M.lamp, 0.08 * M.lampK);
  s += rect(0, 1500, 1080, 420, mix(M.timber, M.timberS, 0.5)) + `<path d="${wobD(wob(0, 1500, 1080, 1500, 6, 2, 120))}" stroke="${INK}" stroke-width="${n3(3 / ZK)}" fill="none"/>`;
  const pm = (x, y, h) => ({ x: wc[0] + (x - 540) * 0.5, y: wc[1] + (y - 960) * 0.5, k: 0.5, h: h * 0.5 });   // laneWorld inside the 0.5 window
  const slots = { procession: { x: 540, y: 1100, k: 0.5, h: 150 }, ...(empty ? {} : laneFigs(pm)), circle: { x: wc[0], y: wc[1], r: 280 }, cuff: KP.cuffAt(wc[0], wc[1], wipe) };
  return { svg: frame(cam, s), slots, screen: Object.fromEntries(Object.entries(slots).map(([a, v]) => [a, camPt(cam, v)])) };
}
// shot 19: from the window 4 m up, pitched 55 deg: the snow yard #c8b8f0, the porch roof edge and the lit front step across y 1500-1800 (warm spill #ffb040), one lantern, the groove (9-12 px, a shade edge) from the lane at the top right to the step. Nothing else.
function laneDown(cam, t, st, M0) {
  const M = mood(0), trail = clamp(st.trail ?? 1), fl = flick(t, st.flicker ?? 1), gid = uid("ksyd");
  let s = full("#c8b8f0") + `<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M.snowS}" stop-opacity="0.75"/><stop offset="0.6" stop-color="${M.snowS}" stop-opacity="0.45"/><stop offset="1" stop-color="${M.snowS}" stop-opacity="0.2"/></linearGradient><rect x="-100" y="-100" width="1280" height="2100" fill="url(#${gid})"/>`;
  const G = [[900, -40], [860, 260], [780, 560], [650, 860], [540, 1160], [500, 1360], [530, 1496]], gp = G.slice(0, Math.max(2, Math.ceil(G.length * trail)));
  s += grooveSvg(gp, M, 11);
  s += rect(150, 1500, 780, 62, mix(M.timber, M.timberS, 0.4), ik(3.4)) + path(`${wobD(wob(140, 1500, 940, 1500, 11, 4, 50))} L940,1526 L140,1526 Z`, M.snow, ik(3)) + rect(150, 1562, 780, 30, M.snowS, `opacity="0.55"`);
  s += rect(330, 1600, 420, 66, "#e8d6c0", ik(3.4)) + rect(290, 1666, 500, 66, "#dcc6b4", ik(3.4)) + rect(250, 1732, 580, 68, "#d0b8aa", ik(3.4)) + [1600, 1666, 1732].map((y, i) => rect(330 - i * 40, y, 420 + i * 80, 10, "#fff0d0", `opacity="0.8"`)).join("");
  s += `<path d="M330,1600 L750,1600 L960,1960 L120,1960 Z" fill="#ffb040" opacity="${op(0.3 * M.lampK)}" ${SCR}/>` + pool(540, 1700, 520 * fl, "#ffb040", 0.5, 0.6);
  s += rect(168, 1520, 12, 50, "#2a2630", ik(2)) + rect(150, 1496, 48, 36, "#ffb040", ik(2.4)) + pool(174, 1520, 170 * fl, "#ffb040", 0.7, 1);
  return { svg: frame(cam, s), slots: { step: { x: 540, y: 1700 }, lantern: { x: 174, y: 1514 } }, screen: {} };
}

// ================================================================ SET 8: FRONT STEP + YARD (shots 32-39)  (item 17: the film's longest scene, one plan for the house, three views of the creature)
// The ground floor of the frame-0 farmhouse from the yard: dark log wall, the open door 195 cm high (460 px), 3 stone steps with snow, the carved balcony's underside across the top of the frame, a woodpile under a snow cap.
// st.view "wide" (33, 38): the creature 3/4 from behind in the left foreground (placeholder 570 px, x 80-620) on moonlit snow, steam in the door light, Resi 300 px on the top step in the warm spill, 60 px margins; 38 = morning (st.morning 1): the collar lies where it stood, Papa in the doorway
//         "reverse" (34, 36, 37): camera on the step looking out: the crouched creature 800 px (placeholder, basket rim y 800, hoof to hoof 730, centred x 400, eyes y 910) against pale snow, moon over the pines (moon 0..1 sinks for shot 37), Resi seated 3/4 from behind at the lower right (460 px, head 140 px), the chain from her fists across the snow to the throat ring
//         "close" (35, 36): its head 3/4 front (placeholder 600 px nose to nape, lip line 390 px, eyes y 840)      "collar" (39, morning): the open collar 240 px on the snow, 3 hoofprints leaving by the top of the frame
// st { view, morning 1|0, moon 0..1, steam 0..1, resi 1|0, papa 1|0, prints 0..1, threat }
function woodpile(x0, base, w, rows, M) {
  const h = rows * 46 + 24; let s = rect(x0, base - h, w, h, M.timberS, ik(3.4));
  for (let r = 0; r < rows; r++) for (let c = 0; c < Math.floor(w / 36) - (r % 2); c++) { const cx = x0 + 22 + c * 36 + (r % 2) * 18, cy = base - 24 - r * 46; s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(18 + hash(r * 7 + c) * 3)}" fill="${mix(M.timber, "#ffffff", 0.2)}" ${ik(2.6)}/><circle cx="${n(cx)}" cy="${n(cy)}" r="9" fill="none" stroke="${M.timberS}" stroke-width="2"/>`; }
  return s + path(`${wobD(wob(x0 - 8, base - h, x0 + w + 8, base - h, 17, 4, 40))} L${x0 + w + 8},${base - h + 16} L${x0 - 8},${base - h + 16} Z`, M.snow, ik(2.6));
}
// a crouched creature placeholder: trunk mass, basket hump, planted hooves; front = head toward camera (eyes at y - 0.86 h), else 3/4 from behind (head turned left)
function phCrouch(cx, y, h, w, M, o = {}) {
  const parts = (ex, c) => stroke([[cx - w * 0.24, y - h * 0.34], [cx + w * 0.24, y - h * 0.34]], h * 0.46, c, ex) + stroke([[cx - w * 0.2, y - h * 0.9], [cx + w * 0.2, y - h * 0.9]], h * 0.2, c, ex) +
    stroke([[cx - w * 0.3, y - h * 0.3], [cx - w * 0.46, y - h * 0.05], [cx - w * 0.5, y]], h * 0.09, c, ex) + stroke([[cx + w * 0.3, y - h * 0.3], [cx + w * 0.46, y - h * 0.05], [cx + w * 0.5, y]], h * 0.09, c, ex) +
    (o.front ? disc(cx, y - h * 0.86, h * 0.075, c, ex) + hornP(cx - 30, y - h * 0.9, h * 0.16, -1, c, ex) + hornP(cx + 30, y - h * 0.9, h * 0.16, 1, c, ex) : disc(cx - w * 0.2, y - h * 0.78, h * 0.08, c, ex) + hornP(cx - w * 0.24, y - h * 0.84, h * 0.17, -1, c, ex) + hornP(cx - w * 0.14, y - h * 0.86, h * 0.17, 1, c, ex));
  return silhouette(parts, M);
}
export function frontStep(cam = CAM.frontStep, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const view = st.view || "wide", morning = !!st.morning || view === "collar", th = st.threat ?? 0.4, M = morning ? MORN : mood(th), fl = flick(t, st.flicker ?? 1), ph = st.ph ?? 1, moon = clamp(st.moon ?? 1);
  const skyG = (y0, y1) => { const id = uid("kssk"); return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${M.sky.map((c, i) => `<stop offset="${i / 4}" stop-color="${c}"/>`).join("")}</linearGradient><rect x="-2400" y="${y0}" width="6000" height="${y1 - y0}" fill="url(#${id})"/>`; };
  const stone = mix(M.timber, M.snow, 0.5), stoneHi = mix(stone, "#ffffff", 0.25), slots = {};
  let s = "", layers = null;
  const door = { x: 690, w: 216, top: 800, bot: 1260 }, DC = door.x + door.w / 2;
  if (view === "wide") {
    s += skyG(-1200, 1040);
    if (!morning) s += stars(-100, 1200, -100, 700, 40, 14) + moonAt(M, 200, lerp(1010, 330, ease(moon)), 120);
    else s += pool(300, 1000, 900, "#ffd890", 0.4, 0.5) + `<g transform="translate(150,1010)">` + rect(-10, -88, 20, 88, mix(M.pines, "#ffffff", 0.35), ik(1.8)) + poly([[-14, -88], [14, -88], [0, -128]], "#9a4a4a", ik(1.8)) + rect(-18, -50, 36, 50, "#c8c0d8", ik(1.8)) + `</g>`;
    s += rect(-2400, 1040, 6000, 260, mix(M.snow, M.snowS, 0.35)) + pines(-80, 480, 1050, 200, 400, 33, M.pines, M.snow, 52);
    // the house: wall, the balcony's underside (joists converge on the wall), its carved fascia, the upper wall above
    s += rect(380, 0, 900, 300, M.timber) + timberWall(380, 0, 900, 300, M, 95, 68, 0.1);
    s += rect(380, 700, 900, 590, M.timber, ik(3.4)) + timberWall(380, 700, 900, 590, M, 91, 68, 0.1);
    s += poly([[380, 700], [1280, 700], [1340, 380], [300, 380]], mix(M.timberS, "#000000", 0.2), ik(3.2));
    for (let i = 0; i <= 9; i++) { const u = i / 9; s += `<path d="M${n(lerp(380, 1280, u))},700 L${n(lerp(300, 1340, u))},380" stroke="${M.timber}" stroke-width="${n3(9 / ZK)}"/>`; }
    s += rect(296, 300, 1060, 84, M.timber, ik(3.4)) + rect(296, 300, 1060, 10, mix(M.timber, "#ffffff", 0.14)) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => rosette(350 + i * 130, 346, 30, mix(M.timber, "#ffffff", 0.08), M.timberS, "edel")).join("");
    for (const wx of [440, 990]) s += rect(wx, 860, 110, 160, mix(morning ? "#ffb4a0" : M.lamp, "#000000", morning ? 0.25 : 0.55), ik(3)) + `<path d="M${wx + 55},860 v160 M${wx},940 h110" stroke="${M.timber}" stroke-width="8"/>`;
    // MISSING API 11: layers { back, door, front }: back = sky, house, windows, snow ground + spill; door = the lit doorway (leaf, reveal, glow); front = the jambs + lintel + the three step slabs (nosing) so a figure can stand IN the doorway: back + door + figure + front.
    s += snowGround(M, 1290, 1990, 7) + `<path d="M${door.x},1262 L${door.x + door.w},1262 L${DC + 330},1920 L${DC - 330},1920 Z" fill="${M.lamp}" opacity="${op((morning ? 0.1 : 0.3) * M.lampK)}" ${SCR}/>`;
    const LB = s.length;
    s += rect(door.x, door.top, door.w, door.bot - door.top, morning ? "#5a3a34" : mix(M.lamp, "#ffe8b0", 0.25), ik(3.6));
    s += poly([[door.x, door.top], [door.x + 70, door.top + 20], [door.x + 70, door.bot - 20], [door.x, door.bot + 2]], M.timberS, ik(3)) + pool(DC + 20, 1000, 250, "#ffcf80", 0.7, 1.5);
    const LD = s.length;
    s += rect(door.x - 12, door.top - 12, door.w + 24, 20, M.timber, ik(3)) + rect(door.x - 12, door.top, 14, door.bot - door.top + 2, M.timber, ik(3)) + rect(door.x + door.w - 2, door.top, 14, door.bot - door.top + 2, M.timber, ik(3));
    for (let i = 0; i < 3; i++) { const y = 1262 + i * 54, w = 250 + i * 70, x = DC - w / 2; s += rect(x, y, w, 54, stone, ik(3.4)) + rect(x, y, w, 12, stoneHi) + path(`${wobD(wob(x - 4, y - 4, x + w + 4, y - 4, 70 + i, 3, 40))} L${x + w + 4},${y + 14} L${x - 4},${y + 14} Z`, M.snow, ik(2.4)); }
    layers = { back: s.slice(0, LB), door: s.slice(LB, LD), front: s.slice(LD) };
    s += woodpile(40, 1480, 440, 4, M);
    const cp = [[DC - 40, 1330], [DC - 110, 1440], [520, 1580], [420, 1650]];
    if (!morning) {
      if (st.resi ?? ph) s += phPerson(DC, 1262, 300, {}) + path(`M${DC - 46},1100 Q${DC},1078 ${DC + 46},1100 L${DC + 54},1262 L${DC - 54},1262 Z`, "#c8283a", "opacity=\"0.5\"");
      s += HK("chain", [[DC - 30, 1300], [DC - 90, 1400], [DC - 190, 1480], [480, 1600]], 2.8, { ring: 0 });
      if (ph) s += phCrouch(350, 1740, 570, 540, M);
      const stm = clamp(st.steam ?? 0); if (stm > 0) for (let i = 0; i < 4; i++) { const u = (t * 0.5 + i / 4) % 1; s += ell(250 - u * 30, 1330 - u * 90, 26 + u * 22, 14 + u * 10, "#fff4e0", `opacity="${op(0.55 * stm * (1 - u))}"`); }
      s += pool(300, 1400, 240, "#ffcf80", 0.2 * M.lampK);
      Object.assign(slots, { resi: { x: DC, y: 1262, k: 1, h: 300, note: "Resi on the top step in the warm spill" }, krampus: { x: 350, y: 1740, k: 1, h: 570, w: 540, note: "3/4 from behind, left foreground, x 80-620, steam in the door light" } });
    } else {
      s += HK("collar", 330, 1640, 200) + HK("chain", [[DC - 30, 1300], [DC - 100, 1420], [DC - 240, 1520], [440, 1620]], 2.8, { ring: 0 });
      const np = clamp(st.prints ?? 1); s += hoofprints(300, 1560, 2.0, { n: Math.max(1, Math.round(9 * np)), ang: -62, stride: 60, shrink: 0.6, snow: M.snow, snowS: M.snowS, moon: [1, -1] });
      if (st.papa ?? ph) s += phPerson(DC, 1262, 440, {});
      Object.assign(slots, { papa: { x: DC, y: 1262, h: 440 }, collar: { x: 330, y: 1640, w: 200 } });
    }
  } else if (view === "reverse") {
    const my = lerp(790, 300, ease(moon));
    s += skyG(-1200, 720) + stars(-100, 1200, -100, 520, 40, 14) + moonAt(M, 800, my, 130) + pines(-80, 1160, 720, 170, 340, 33, M.pines, M.snow, 50) + pines(-40, 1140, 726, 120, 240, 37, mix(M.pines, M.snow, 0.12), M.snow, 40);
    s += rect(-2400, 720, 6000, 1300, M.snow) + rect(-2400, 720, 6000, 70, mix(M.snow, M.snowS, 0.3)) + pool(400, 1180, 560, "#ece4fc", 0.55, 1.1);
    { const g2 = uid("ksrg"); s += `<linearGradient id="${g2}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M.snowS}" stop-opacity="0"/><stop offset="1" stop-color="${M.snowS}" stop-opacity="0.6"/></linearGradient><rect x="-100" y="1300" width="1280" height="640" fill="url(#${g2})"/>`; }
    s += woodpile(860, 1270, 260, 3, M);
    for (let i = 0; i < 24; i++) s += `<path d="M${n(hash(i * 3) * 1080)},${n(900 + hash(i * 7) * 900)} q10,-3 20,0" stroke="${M.snowS}" stroke-width="3" fill="none" opacity="0.4"/>`;
    // the step: the stone slab across the bottom, the warm spill from the door behind the camera
    s += rect(-20, 1800, 1120, 130, stone, ik(3.4)) + rect(-20, 1800, 1120, 14, stoneHi) + path(`${wobD(wob(-24, 1796, 1104, 1796, 70, 3, 60))} L1104,1812 L-24,1812 Z`, M.snow, ik(2.4));
    if (ph) s += phCrouch(400, 1600, 800, 730, M, { front: 1 });
    const stm = clamp(st.steam ?? 0); if (stm > 0) for (let i = 0; i < 4; i++) { const u = (t * 0.5 + i / 4) % 1; s += ell(330 - u * 40, 1010 - u * 70, 24 + u * 22, 14 + u * 10, "#fff4e0", `opacity="${op(0.55 * stm * (1 - u))}"`); }
    s += HK("chain", [[770, 1640], [700, 1710], [570, 1730], [470, 1560], [420, 1180], [413, 1030]], 3.4, { ring: 1, ringRy: 0.9 });
    if (st.resi ?? ph) s += silhouette((ex, c) => stroke([[800, 1860], [800, 1560]], 170, c, ex) + disc(790, 1470, 70, c, ex), M, th) + path("M705,1700 Q800,1650 895,1700 L905,1860 L695,1860 Z", "#c8283a", "opacity=\"0.5\"");
    s += `<path d="M300,1800 L1080,1800 L1080,1920 L200,1920 Z" fill="${M.lamp}" opacity="${op(0.3 * M.lampK)}" ${SCR}/>` + pool(780, 1880, 600, "#ffcf80", 0.3, 0.5);
    Object.assign(slots, { krampus: { x: 400, y: 1600, k: 1, h: 800, w: 730, note: "crouch, basket rim y 800, eyes y 880-940, pale snow behind its whole outline" }, resi: { x: 800, y: 1860, h: 460, headW: 140, note: "seated 3/4 from behind" }, throat: { x: 413, y: 1030 }, fists: { x: 770, y: 1640 } });
  } else if (view === "close") {
    s += skyG(-1200, 900) + stars(-100, 1200, -100, 640, 36, 14) + moonAt(M, 900, 360, 90) + pines(-80, 1160, 900, 190, 380, 33, M.pines, M.snow, 50) + rect(-2400, 900, 6000, 1100, mix(M.snow, M.snowS, 0.25));
    s += pool(920, 1250, 640, "#ffcf80", 0.34 * M.lampK, 1) + pool(120, 760, 520, M.rim || "#9ab0ff", 0.12, 1);
    if (ph) s += silhouette((ex, c) => stroke([[262, 1012], [560, 990], [820, 930]], 330, c, ex) + stroke([[820, 930], [900, 1300]], 420, c, ex) + hornP(520, 800, 190, -1, c, ex) + hornP(640, 790, 200, 1, c, ex), M, th);
    const stm = clamp(st.steam ?? 0); if (stm > 0) for (let i = 0; i < 4; i++) { const u = (t * 0.5 + i / 4) % 1; s += ell(236 - u * 50, 1040 - u * 110, 30 + u * 26, 18 + u * 12, "#fff4e0", `opacity="${op(0.55 * stm * (1 - u))}"`); }
    Object.assign(slots, { head: { x: 560, y: 1000, w: 600, note: "head 3/4 front, nose (240,1010) to nape (840,930) = 600 px, eyes y 800-880, lip line 390 px" } });
  } else {   // collar (39, morning)
    s += rect(-100, -100, 1280, 2120, M.snow) + pool(540, 300, 900, "#ffd890", 0.3, 0.8);
    for (let i = 0; i < 40; i++) s += blob(hash(i * 3) * 1080, hash(i * 7 + 1) * 1920, 40 + hash(i) * 80, 10 + hash(i + 3) * 20, i * 13, M.snowS, "opacity=\"0.3\"", 8, 0.2);
    const np = clamp(st.prints ?? 1);
    s += hoofprints(572, 1100, 8.3, { n: Math.max(1, Math.round(3 * np)), ang: 4, stride: 60, shrink: 0.45, snow: M.snow, snowS: M.snowS, moon: [1, -1] });
    s += HK("chain", [[430, 1290], [330, 1450], [220, 1700], [100, 1960]], 3.4, { ring: 0 }) + HK("collar", 540, 1250, 240);
    Object.assign(slots, { collar: { x: 540, y: 1250, w: 240 } });
  }
  return { svg: frame(cam, s), ...(layers ? { layers: { back: frame(cam, layers.back), door: frame(cam, layers.door), front: frame(cam, layers.front) } } : {}), slots, screen: Object.fromEntries(Object.entries(slots).map(([a, v]) => [a, camPt(cam, v)])) };
}

// ================================================================ SET 9: PARENTS' ROOM (shot 35)  (item 27)
// Camera at pillow height, 3/4: Mama's head placeholder 330 px wide (the real head comes from PEOPLE, mouth shut, closed mouth line 45 px), eyes at y >= 780, Papa's mound behind, the window upper right DARK (no light: "the voice came from the doorway" cannot be her),
// a moon stripe #b9cdf0 across the duvet. st { moon 0..1 (1) }
export function parentsRoom(cam = CAM.parentsRoom, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const th = st.threat ?? 0.2, M = mood(th), mo = clamp(st.moon ?? 1), wallC = mix(M.plaster, M.timber, 0.64), duv = mix("#d8cce8", M.timberS, 0.4), duvS = mix("#d8cce8", M.timberS, 0.65);
  let s = full(M.timberS) + rect(0, 0, 1080, 1100, wallC) + rect(0, 0, 1080, 150, mix(M.timber, M.timberS, 0.4), ik(3)) + [140, 540, 940].map((x) => rect(x - 34, 0, 68, 150, M.timber, ik(3))).join("") + rect(0, 120, 1080, 34, M.timber, ik(3));
  // the window above the bed, upper right: DARK, no sky, no moon, no stars
  s += rect(700, 200, 320, 300, "#0c0820", ik(3.6)) + `<path d="M860,200 v300 M700,350 h320" stroke="${M.timber}" stroke-width="${n3(14 / ZK)}"/>` + rect(680, 500, 360, 26, M.timber, ik(3)) + rect(686, 186, 348, 20, M.timber, ik(3));
  // the headboard (timber panel) behind the bed
  s += rect(0, 640, 1080, 330, M.timber, ik(3.4)) + rect(0, 640, 1080, 14, mix(M.timber, "#ffffff", 0.12)) + [0, 1, 2, 3].map((i) => `<path d="M${i * 280 + 140},664 v280" stroke="${M.timberS}" stroke-width="${n3(4 / ZK)}"/>`).join("");
  // Papa's mound behind Mama (far side of the bed): pillow, then the lifted cover with a lit and a shade side
  s += ell(880, 850, 160, 56, "#cfc4e4", ik(3)) + path("M500,1080 Q540,860 740,830 Q930,810 1080,910 L1080,1080 Z", duvS, ik(3.2)) + path("M740,830 Q930,810 1080,910 L1080,960 Q930,890 740,870 Z", mix(duv, "#ffffff", 0.1), "opacity=\"0.8\"");
  // Mama's pillow (big, soft) and her head placeholder (330 px wide, eye line y ~ 925, 3/4 toward the camera)
  s += path("M40,1010 Q60,850 400,840 Q780,840 830,1010 Q840,1230 420,1240 Q50,1240 40,1010 Z", mix("#e8e0f4", M.timberS, 0.2), ik(3.2)) + path("M520,850 Q780,850 830,1010 Q840,1210 520,1236 Q640,1060 520,850 Z", mix("#e8e0f4", M.snowS, 0.4), "opacity=\"0.6\"");
  s += silhouette((ex, c) => stroke([[450, 960], [450, 1020]], 330, c, ex), M, th) + `<path d="M285,925 H615" stroke="#ffffff" stroke-width="2" stroke-dasharray="6 8" opacity="0.35"/>`;
  // the duvet over her shoulder and across the foreground; the moon stripe #b9cdf0 across it
  s += path("M0,1290 Q130,1130 340,1180 Q470,1210 620,1190 Q820,1120 1080,1180 L1080,1920 L0,1920 Z", duv, ik(3.2)) + path("M620,1190 Q820,1120 1080,1180 L1080,1920 L760,1920 Q860,1500 620,1190 Z", duvS, "opacity=\"0.5\"");
  for (let i = 0; i < 4; i++) s += `<path d="M${-40 + i * 300},1420 Q${60 + i * 300},1480 ${40 + i * 300},1920" stroke="${duvS}" stroke-width="${n3(5 / ZK)}" fill="none" opacity="0.4"/>`;
  s += `<path d="M-60,1560 L1140,1290 L1140,1400 L-60,1690 Z" fill="#b9cdf0" opacity="${op(0.9 * mo)}"/><path d="M-60,1520 L1140,1250 L1140,1440 L-60,1730 Z" fill="#b9cdf0" opacity="${op(0.22 * mo)}"/>`;
  s += pool(430, 1000, 520, M.moon, 0.2 * mo, 0.7);
  const slots = { mama: { x: 450, y: 960, k: 1, w: 330, eyeY: 925, note: "head 330 px wide, 3/4, eyes y >= 780, closed mouth line 45 px (PEOPLE)" }, papaMound: { x: 780, y: 940 } };
  return { svg: frame(cam, s), slots, screen: Object.fromEntries(Object.entries(slots).map(([a, v]) => [a, camPt(cam, v)])) };
}

// ================================================================ SET 10: YOUR DOOR (shots 40-42)
// a modern apartment hallway at night from inside: white front door with a peephole, shoe rack, a coat on a hook, a small light-switch glow (#a0c8ff). Bells and chains outside (sound only).
// st.view "door" | "peep" (shot 41: fisheye circle r 46 % of the width: a snowy street, a Nikolaus holding TWO chains, THREE Krampuses; placeholders) | "gap" (shot 42: floor level under the door, a free chain end slides in: chainIn 0..1, 60 cm, the end link biggest at 0.9, then cut)
export function yourDoor(cam = CAM.yourDoor, t = 0, st = {}) {
  ZK = Math.max(0.7, cam.z ?? 1);
  const th = st.threat ?? 0.15, M = mood(th), view = st.view || "door", ph = st.ph ?? 1;
  const wallC = "#3d426e", doorC = "#5c5a9a", floorC = "#34305a", trim = "#7e7cb0", glow = "#a0c8ff";   // item 29: no muddy greys, night is a hue
  if (view === "peep") return peephole(cam, t, st, M, ph);
  if (view === "gap") return doorGapModern(cam, t, st, M);
  let s = full(floorC) + rect(0, 0, 1080, 1560, wallC);
  s += rect(0, 1500, 1080, 420, floorC, ik(3)) + [0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${i * 180},1500 L${i * 180 - 200 + i * 20},1920" stroke="${INK}" stroke-width="${n3(2.4 / ZK)}" opacity="0.5"/>`).join("") + rect(0, 1470, 1080, 38, mix(wallC, "#ffffff", 0.18), ik(3));
  // the door: white, flat panels, peephole, chain latch, deadbolt
  s += rect(250, 150, 580, 1330, doorC, ik(3.6)) + rect(210, 120, 660, 40, trim, ik(3.4)) + rect(210, 120, 40, 1360, trim, ik(3.4)) + rect(830, 120, 40, 1360, trim, ik(3.4)) + rect(822, 150, 8, 1330, glow, "opacity=\"0.75\"") + pool(826, 800, 160, glow, 0.35, 5);   // the switch glow as a rim on the door edge
  s += rect(310, 220, 460, 400, mix(doorC, "#000000", 0.1), ik(2.6)) + rect(310, 700, 460, 700, mix(doorC, "#000000", 0.1), ik(2.6)) + `<circle cx="540" cy="420" r="22" fill="#2a2630" stroke="${INK}" stroke-width="${n3(3 / ZK)}"/><circle cx="540" cy="420" r="9" fill="#0a0818"/><circle cx="534" cy="414" r="3" fill="#a0c8ff" opacity="0.7"/>`;
  s += rect(690, 840, 56, 150, "#9a98cc", ik(3)) + rect(700, 880, 36, 60, "#6a68a8", ik(2.4)) + rect(690, 1010, 56, 14, "#8a88c4", ik(2.4)) + `<path d="M690,760 h-70 l10,-24 h50" fill="none" stroke="#8a88c4" stroke-width="${n3(6 / ZK)}"/>`;
  // the light switch + its glow, the shoe rack (left), the coat on a hook (right), a small mat
  s += rect(920, 830, 70, 110, "#b8b8e8", ik(3)) + rect(940, 850, 30, 70, glow, ik(2)) + pool(955, 885, 230, glow, 0.7, 1) + pool(540, 700, 760, glow, 0.22, 1.2);
  s += rect(30, 1180, 190, 300, "#40407a", ik(3.2)) + [0, 1, 2].map((i) => rect(30, 1180 + i * 100, 190, 14, "#5a5a98", ik(2.4))).join("") + [[56, 1166, "#c8283a"], [130, 1166, "#3a5aa8"], [60, 1262, "#2a2630"], [140, 1268, "#e8c25a"], [100, 1366, "#6a4a3a"]].map(([x, y, c]) => path(`M${x - 18},${y + 14} L${x - 18},${y - 6} Q${x - 14},${y - 16} ${x - 2},${y - 14} Q${x + 8},${y} ${x + 36},${y + 4} Q${x + 44},${y + 14} ${x + 40},${y + 14} Z`, c, ik(2.4))).join("");
  s += `<path d="M910,120 v50" stroke="${INK}" stroke-width="8"/><path d="M910,150 h54 M886,170 q-20,0 -20,20" stroke="#8a88c4" stroke-width="7" fill="none"/>` + path("M900,180 Q870,200 872,420 Q870,640 904,740 L1020,740 Q1050,640 1050,420 Q1050,260 1004,196 Z", "#3a3a62", ik(3.4)) + path("M1004,196 Q1050,260 1050,420 Q1050,640 1020,740 L980,740 Q1010,560 1004,196 Z", "#2a2a4a") + rect(906, 148, 110, 18, "#8a88c4", ik(2.4));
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
  let s = full("#5c5a9a") + [0, 1].map((i) => rect(60, 120 + i * 1000, 960, 760, "none", ik(3.4))).join("") + `<clipPath id="${id}"><circle cx="${C[0]}" cy="${C[1]}" r="${R}"/></clipPath><g clip-path="url(#${id})">`;
  s += Q([[-1.6, -1.6], [1.6, -1.6], [1.6, 0.1], [-1.6, 0.1]], `url(#${uid("kspg")})`).replace(/url\(#[^)]*\)/, mix(M.sky[2], M.sky[4], 0.3)) + Q([[-1.6, -1.6], [1.6, -1.6], [1.6, -0.6], [-1.6, -0.6]], M.sky[1], "opacity=\"0.9\"") + `<circle cx="${n(f([-0.7, -0.6])[0])}" cy="${n(f([-0.7, -0.6])[1])}" r="38" fill="${M.moon}"/>`;
  s += Q([[-1.6, 0.1], [1.6, 0.1], [1.6, 1.7], [-1.6, 1.7]], M.snow) + Q([[-1.6, 0.1], [1.6, 0.1], [1.6, 0.2], [-1.6, 0.2]], M.snowS);
  for (const [x0, w, h, c] of [[-1.5, 0.7, 0.55, M.timber], [-0.7, 0.6, 0.7, mix(M.timber, M.plaster, 0.2)], [0.5, 0.8, 0.6, mix(M.timber, M.plaster, 0.1)], [1.1, 0.6, 0.8, M.timber]]) s += Q([[x0, 0.1], [x0 + w, 0.1], [x0 + w, 0.1 - h], [x0 + w / 2, 0.1 - h - 0.2], [x0, 0.1 - h]], c, ik(2.6)) + Q([[x0 + 0.1, 0.0 - h * 0.3], [x0 + 0.26, 0.0 - h * 0.3], [x0 + 0.26, -h * 0.55], [x0 + 0.1, -h * 0.55]], M.lamp);
  // the lamp post + its pool, then Nikolaus with TWO chains and THREE Krampuses (placeholders), as a group
  const lp = f([0.7, -0.1]); s += rect(lp[0] - 4, lp[1] - 190, 8, 190, "#2a2630", "") + pool(lp[0], lp[1] - 190, 170, "#ffb040", 0.7, 1) + `<circle cx="${n(lp[0])}" cy="${n(lp[1] - 196)}" r="12" fill="${M.lamp}"/>`;
  const fy = (y) => f([0, y])[1], nx = f([-0.22, 0.5])[0], ny = fy(0.5) - 170, k1 = [f([-0.62, 0.42])[0] + 30, fy(0.42) - 90], k2 = [f([0.5, 0.45])[0] - 30, fy(0.45) - 100];
  if (ph) s += phKrampus(f([-0.62, 0.42])[0], fy(0.42), 240, M, { dir: 1 }) + phKrampus(f([0.5, 0.45])[0], fy(0.45), 250, M, { dir: -1 }) + phKrampus(f([0.0, 0.7])[0] + 30, fy(0.7), 340, M, { dir: 1 }) + phPerson(f([-0.22, 0.5])[0], fy(0.5), 300, {});
  if (st.chain ?? ph) {
    s += HK("lightChain", [[nx - 20, ny], [(nx - 20 + k1[0]) / 2, (ny + k1[1]) / 2 + 26], k1], 3) + HK("lightChain", [[nx + 20, ny], [(nx + 20 + k2[0]) / 2, (ny + k2[1]) / 2 + 26], k2], 3); }
  s += Array.from({ length: 28 }, (_, i) => `<circle cx="${n(C[0] + (hash(i * 3) - 0.5) * 2 * R)}" cy="${n(C[1] + (hash(i * 5 + 1) - 0.5) * 2 * R + ((t * 40 + i * 30) % 120))}" r="${n(1.6 + hash(i) * 2)}" fill="#ffffff" opacity="0.7"/>`).join("") + `</g>`;
  s += `<circle cx="${C[0]}" cy="${C[1]}" r="${R}" fill="none" stroke="#1a1620" stroke-width="${n3(18 / ZK)}"/><circle cx="${C[0]}" cy="${C[1]}" r="${R}" fill="url(#ksvig)" opacity="0.7"/>` + `<path d="M${C[0] - R * 0.7},${C[1] - R * 0.55} A${R * 0.9},${R * 0.9} 0 0 1 ${C[0] - R * 0.1},${C[1] - R * 0.9}" stroke="#ffffff" stroke-width="10" fill="none" opacity="0.16" stroke-linecap="round"/>`;
  s += `<circle cx="${C[0]}" cy="${C[1]}" r="${R + 24}" fill="none" stroke="#9a98cc" stroke-width="${n3(18 / ZK)}" opacity="0.8"/>`;
  // MISSING API 2: the figures' feet + heights as drawn after the fisheye map (px), and the two chain ends (fist on Nikolaus, collar on the costume)
  const sl = { street: { x: 540, y: 1100, note: "the street in the lens: Nikolaus + 2 chains + 3 Krampuses (placeholders, st.ph 0 drops them)" },
    nikolaus: { x: nx, y: fy(0.5), k: 1, h: 300 }, costumeA: { x: f([-0.62, 0.42])[0], y: fy(0.42), k: 1, h: 240, dir: 1 }, costumeB: { x: f([0.5, 0.45])[0], y: fy(0.45), k: 1, h: 250, dir: -1 }, krampus3: { x: f([0.0, 0.7])[0] + 30, y: fy(0.7), k: 1, h: 340, dir: 1 },
    chainAFist: { x: nx - 20, y: ny }, chainACollar: { x: k1[0], y: k1[1] }, chainBFist: { x: nx + 20, y: ny }, chainBCollar: { x: k2[0], y: k2[1] }, lens: { x: C[0], y: C[1], r: R } };
  return { svg: frame(cam, s), slots: sl, screen: Object.fromEntries(Object.entries(sl).map(([a, v]) => [a, camPt(cam, v)])) };
}
// shot 42 (item 29): floor level, KEEPS shot 4's framing (door bottom at Y 46 %, y 883, strip 90 px) so the two rhyme: door #5c5a9a, floor #34305a, the strip under the door #cfe6ff.
// A free chain end slides in toward camera (chainIn 0..1): the CREATURE chain (hook) in an S at ~35 deg to the view axis, the END RING nearest and biggest (16 cm, 300 px across at chainIn 0.9), then cut.
function doorGapModern(cam, t, st, M) {
  const ci = clamp(st.chainIn ?? 0), Y0 = 883, SH = 90, YB = Y0 + SH, glow = "#a0c8ff", doorC = "#5c5a9a";
  let s = full("#34305a") + rect(0, 0, 1080, Y0, doorC, ik(3)) + [0, 1, 2].map((i) => rect(120 + i * 340, 120, 300, 640, mix(doorC, "#000000", 0.12), ik(2.6))).join("") + rect(0, Y0 - 24, 1080, 24, "#7e7cb0", ik(3));
  s += rect(0, Y0, 1080, SH, "#cfe6ff") + rect(0, Y0, 1080, 7, "#ffffff", "opacity=\"0.8\"") + pool(540, Y0 + SH / 2, 720, glow, 0.35, 0.18);
  s += rect(0, YB, 1080, 1920 - YB, "#34305a");
  for (let i = -8; i <= 8; i++) s += `<path d="M${540 + i * 40},${YB} L${540 + i * 140},1960" stroke="${INK}" stroke-width="${n3(2.6 / ZK)}" opacity="0.7"/>`;
  s += `<path d="M0,${YB} L1080,${YB} L1500,1920 L-420,1920 Z" fill="${glow}" opacity="0.1" ${SCR}/>`;
  if (ci > 0) {
    const yEnd = YB + ci * 900, pts = [], ks = [];
    for (let y = YB; y < yEnd; y += 18) { pts.push([540 + 78 * Math.sin(TAU * (y - YB) / 700), y]); ks.push(3 + 17.5 * ((y - YB) / 900)); }
    pts.push([540 + 78 * Math.sin(TAU * (yEnd - YB) / 700), yEnd]); ks.push(3 + 17.5 * ci);
    s += HK("chain", pts, ks, { ring: 1, ringRy: 0.5, flat: 0.5 });
  }
  return { svg: frame(cam, s), slots: { gap: { x: 540, y: Y0 } }, screen: {} };
}

// ---------------------------------------------------------------- the set list: one function per set (SET 1-10), their light states and the default state keys
export const SETS = {
  1: { name: "cutaway", fn: cutaway, states: { night: { threat: 0 }, threat: { threat: 1 } } },
  2: { name: "resiRoom", fn: resiRoom, states: { room: { view: "room" }, gap: { view: "gap", hoof: 0.5, frost: 1, shadow: 1 } } },
  3: { name: "stairsLow", fn: stairsLow, states: { night: { chainUp: 0 } } },
  4: { name: "hall", fn: hall, states: { night: { state: "night" }, attack: { state: "attack", scrape: 1 }, held: { state: "held", heldAt: { x: 540, y: 900 } } } },
  5: { name: "finiRoom", fn: finiRoom, states: { night: { shadow: 0.7 } } },
  6: { name: "stube", fn: stube, states: { warm: { flame: 0.6, snow: 1 }, door: { view: "door", eyes: 1 } } },
  7: { name: "windowLane", fn: windowLane, states: { wipe: { view: "pane", wipe: 1 }, through14: { view: "through", k3: 1, k3h: 640 }, through16: { view: "through", k3: 1, k3h: 900, turn: 1 }, empty18: { view: "through", empty: 1 }, down: { view: "down", trail: 1 } } },
  8: { name: "frontStep", fn: frontStep, states: { wide: { view: "wide", steam: 1 }, reverse: { view: "reverse", steam: 1 }, close: { view: "close", steam: 1 }, morning: { view: "wide", morning: 1 }, collar: { view: "collar" } } },
  9: { name: "parentsRoom", fn: parentsRoom, states: { night: {} } },
  10: { name: "yourDoor", fn: yourDoor, states: { door: {}, peep: { view: "peep" }, gap: { view: "gap", chainIn: 0.9 } } },
};

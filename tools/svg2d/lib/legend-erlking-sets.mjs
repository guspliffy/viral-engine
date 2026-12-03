// Erlking legend: SETS, PROPS, EFFECTS and LIGHT as a code-drawn SVG library (prefix ES; spec storyboards/series/legend/erlking/DESIGN-SETS.md, 3 Dec 2026).
// Same 2D screen-space convention as legend-krampus-sets.mjs: a set view is drawn in 1080 x 1920 px at the layout of its shot (the spec's y / x numbers) and framed by a camera
// cam = { x, y, z } (set point at the frame centre, z = zoom; CAM.<view> = the frame-0 camera). Deterministic: hash() seeds only, no Math.random, no clock; motion takes t (s) or st keys.
// People, the horse, the king, the daughters and the gift flower are NOT drawn here: grey placeholder silhouettes (flat #6a6a7a at 0.5, st.ph 1|0, default 1) of the right size sit
// where the spec puts them, and every set returns their places as SLOTS (set px) + screen (the same through camPt). Hand-made marks: ink #1a1328 3 px (2 far, none on fog/light), flat fill
// + one shade, seeded wobble on edges > 80 px, NO gradient and NO glow filter: every pool / halo is 4-5 flat stepped rings with wobbled edges; fog = 2-3 flat tones per tongue.
//
// USAGE   import * as E from "./legend-erlking-sets.mjs";  E.resetIds();
//   svg = `${E.defs()}${E.forest(E.CAM.side, t, { light: "LF" }).svg}${E.vignette(0.25)}${E.grade()}`   (defs() once per page; grade() = a 3 % flat dot grain, no filter)
//   a set returns { svg, slots, screen, layers } : slots = people / horse / king places in set px; layers { back, front } where a pass-by element must go IN FRONT of the people
//   (composite back + people + front; svg = back + placeholders + front). A prop returns an svg string in LOCAL CM (base at y 0, up = -y, unless the header line says origin = ...): prop(x, y, k, st), k = px per cm.
//
// EXPORTS  LIGHT  light(name)  CAM  SETS  VIEWS  defs() vignette(a) grade() frame(cam,svg) camPt(cam,p) resetIds()  SPEED (gallop table)  gallopOffsets(speed,t)
//  LIGHT   the one light table, keys LF MM WF FD DK FL FC UC6 UC15 (sky[3] + rose [{c, up}] = the flat rose/magenta steps `up` px above the horizon, DK one thin line, farm warmer; fog[lit,shade], road, tree, moon, moonR, pool, poolR, poolOn, key + the spec's colours); light(name) returns it.
//  SETS    registry { forest, rig, meadow, willows, ford, farm } = { name, fn, states { key: st }, main (the state key list the sheet uses), mainView }.
//  SETS (cam, t, st)   every one: st.light (set default in brackets), st.view (the shot's layout, see VIEWS), st.ph 1|0 placeholders (1)
//   forest   SET 1 [LF]  alder wood road. views: side (shot 1, ground line 1500) | wide (7, horizon 1180, crown above the far treeline, wayside cross) | roadside (10, 3/4 fwd + gold carousel st.gold 0..1 wind) |
//            verge (11, st.flowers 0..1 roadside flowers open as the chest passes) | lowfront (44, V road to y 1100) | hooves (45, cart ruts + puddles) | legs (48).
//            st { speed m/s (8.8 gallop, 5 canter, 1.6 walk; the parallax of DESIGN-SETS), gust 0|1 (12 leaves, shot 14), swing deg (lantern, default 12 sin at 2.5 Hz), lantern 0|1 (pool + the saddle lantern slot), fogBoost }.
//            DK (44-48): same view with st.light "DK": no warm pool, fog brighter. slots: horse {x,y hoof,k px/u}, boy, father, king, lantern {x,y hook}, chest {x}, cross {x,y}.
//   rig      SET 2 [LF] riding-close rig: st { plate "P-FOREST"|"P-MEADOW"|"P-WILLOW"|"P-FORD"|"P-DARK", speed, bob 0|1 (riders 6 u at 2.5 Hz; the king 0), props 1|0 (saddle + horn + blanket + lantern pool + reins),
//            uc 0|6|15 (the sub-set UNDER THE CLOAK: ochre tent 600-900 px, slit at screen-left, face / fist at y 900-1200; 15 = glow only), hornZoom 1 (shot 19: horn 260 px) } . slots: boy, father, king, fist, lantern, horn.
//   meadow   SET 3 [MM] moonlit terrace. views: track (16) | shoulder (18, st.window 1 the far farm dot at (430,1150)) | reverse (25, fog + crown streaming at 2x). props: hay rack, rail fence, boundary stone, lone pollard.
//   willows  SET 4 [WF] sunken lane + 11 pollard willows. views: low (20) | bank (22, 3 grey daughters) | wide (26) | trunk (27, near trunk 1280 px + moon patch) | lane (23, plate for the cradle arms).
//            st { freeze 0|1 (26: every whip stops on one frame), fog rising 40 px/s }.
//   ford     SET 5 [FD] views: overBacks (28) | waterline (29) | bankTop (31, st.disc 1 still disc r 160 u + 11 floating flowers) | across (32) | side (33) | behind (34) | farBank (36, light DK, st.leash {slack 1..0, pulse, rise}).
//            st { drops 0..1 (20 drops off the horse), speed (current 260 px/s), rag 0|1 (the fog rag on the pole), blowout s (shot 35: seconds since the lantern flame leaned) }.
//   farm     SET 6 [FL] views: shoulder (51, window grows with st.push 0..1 to 420 px) | yard (52) | close (53-56) | gate (58, fog crown st.crown 0..1 + st.slump 0..1). light "FC" for 55-58.
//            st { flare s (shot 54: seconds since "home"), flameBend deg, dogChain 1 }.
//  PROPS (x, y, k, st) local cm. SETS-owned only:
//   lantern {swing deg, flame "on"|"lean"|"bead"|"out", s}  origin = the top of the ring on the iron hook (hangs down), 34 u tall, hero size 420 px = k 12.4    saddle {horn 0|1, hornOnly}  origin = the seat centre on the horse's back
//   gate {open 1}  origin = the ground between the two stone-capped posts, 130 u high      motherLamp {}  origin = the base, 24 u tall, grip = the ring on top (0,-24)
//   cross {missing 1}  wayside cross with a gabled roof (one shingle gone)   brushwood {}   log {}   hayRack {}   railFence {}   boundaryStone {}   pollard {t, freeze}   footbridge {}   withies {}   eelTrap {}   reeds {}
//   fordPole {rag 0|1, t}   steppingStones {}   cartWheel {}   snag {rag}   woodpile {axe 1}   well {}   horseshoe {lit 0..1}   bench {}   kennel {}   moonPatchProp (see effects)
//  EFFECTS (screen px; s = seconds since the event, t = clock)
//   tongue(x,y,len,h,seed,tones,{dir,curl,a}) one fog tongue lying flat on the ground, its tip curling into a small spiral (curl = turns x)   fogBand(L,y,h,seed,{off,count,dir,a}) ground fog: 3 layers of such tongues
//   alder(L,x,yb,ht,wb,seed,{far}) one crooked bare alder (2-3 bends, fork in the upper third, 3-6 branches, 2-4 px twigs)   alderWood(L,seed,{yb,off:{a,b,c,band},hs,w,far:{yb,ht}}) the far branchy band + 3 depth rows, 8-12 trunks 14-44 px
//   lanternPool(L,x,y,{w 250,sq,seed}) the warm pool on the ground: 5 flat wobbled rings over a dim shade, centre 2:1 (POOLS logs each one for the sheet's measure)   fogBank(L,y0,y1,seed)   rings(x,y,r,col,aPeak,{steps,sq,seed})  the stepped light pool / halo
//   frost(x,y,R,prog,seed,{skin})   FROST SPREAD ferns (arms, 35-55 deg branches, 6-point stars at the tips)    FROST_T  the eight timings of DESIGN-SETS
//   leash(a,b,{t,slack,pulse})   FOG LEASH 10 -> 40 px, 3 strands    floatingFlowers(cx,cy,rx,ry,t,k)   goldCarousel(cx,cy,t,{wrist,prog})   blowout(x,y,k,s)   fistGlow(x,y,k,pulse)   fistFlare(x,y,k,s)
//   moonPatch(poly,{seed})   MOON PATCH crisp #cfe6ff shaped by a gap    flowerHalo(x,y,k)   fogCrown(x,y,hPx,slump,seed)   fogHands(pts,s,seed)   roadsideFlowers(x0,y,k,chestX,t)   farWindow(x,y,wPx)   droplets(x,y,s)
//  HOOKS  the people / horse / king / daughters / flower are the other builders'; useProps({ horse, rider, king, girl, flower }) registers a drawer (x, y, h, st) that replaces the grey placeholder (none wired yet).
import { n, mix, lerp, clamp, ease, hash, INK, W, H } from "./legend.mjs";

const TAU = Math.PI * 2;
const n3 = (v) => Math.round(v * 1000) / 1000;
const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const op = (v) => Math.round(clamp(v) * 100) / 100;
let ZK = 1, UID = 0;
export const POOLS = [];   // every lanternPool placed since resetIds (the sheet script measures the 2:1 on them)
export function resetIds() { UID = 0; POOLS.length = 0; }
const ik = (w = 3) => `stroke="${INK}" stroke-width="${n3(w / ZK)}" stroke-linejoin="round" stroke-linecap="round"`;
const pt = (p) => `${n(p[0])},${n(p[1])}`;
const D = (a, close = true) => "M" + a.map(pt).join(" L") + (close ? " Z" : "");
// a closed polygon with ink (o.ink px, 0 = none) and an optional opacity
const shp = (a, fill, o = {}) => `<path d="${D(a)}" fill="${fill}"${o.op != null ? ` opacity="${op(o.op)}"` : ""} ${o.ink === 0 ? "" : ik(o.ink ?? 3)}/>`;
const ln = (a, col, w, o = {}) => `<path d="${D(a, false)}" fill="none" stroke="${col}" stroke-width="${n3(w)}" stroke-linecap="round" stroke-linejoin="round"${o.op != null ? ` opacity="${op(o.op)}"` : ""}/>`;
const ell = (cx, cy, rx, ry, fill, extra = "") => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${extra}/>`;
const rectp = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
// seeded wobble: every edge longer than 80 px (scaled by k px/unit) gets points every ~60 px pushed +-amp px along the normal (closed polygon, or open with closed=false)
function wpts(a, seed, amp = 2, k = 1, closed = true) {
  const out = [], m0 = closed ? a.length : a.length - 1;
  for (let i = 0; i < m0; i++) {
    const p = a[i], q = a[(i + 1) % a.length]; out.push(p);
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]) * k;
    if (L > 80) { const m = Math.round(L / 60), l = L / k, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l; for (let j = 1; j < m; j++) { const u = j / m, d = jit(seed + i * 131 + j * 5.3, amp / k); out.push([lerp(p[0], q[0], u) + nx * d, lerp(p[1], q[1], u) + ny * d]); } }
  }
  if (!closed) out.push(a[a.length - 1]);
  return out;
}
const blobPts = (x, y, rx, ry, seed, cnt = 14, amp = 0.06) => Array.from({ length: cnt }, (_, i) => { const an = i / cnt * TAU, k = 1 + jit(seed + i * 3.1, amp); return [x + Math.cos(an) * rx * k, y + Math.sin(an) * ry * k]; });
const blobD = (a) => { const m = a.map((p, i) => { const q = a[(i + 1) % a.length]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }); return `M${pt(m[m.length - 1])} ` + a.map((p, i) => `Q${pt(p)} ${pt(m[i])}`).join(" ") + " Z"; };
const blob = (x, y, rx, ry, seed, fill, extra = "", cnt = 14, amp = 0.06) => `<path d="${blobD(blobPts(x, y, rx, ry, seed, cnt, amp))}" fill="${fill}" ${extra}/>`;
const P = (x, y, k, inner, rot = 0) => `<g transform="translate(${n(x)},${n(y)})${rot ? ` rotate(${n(rot)})` : ""} scale(${n3(k)})">${inner}</g>`;
const mk = (a, b, u) => mix(a, b, u);

// ---------------------------------------------------------------- LIGHT: the table of DESIGN-SETS "Light states"
const ROSE = {   // item 3: the stepped rose band behind the trees, { c, up } = top edge `up` px above the horizon (flat steps, no gradient)
  LF: [{ c: "#7a3c96", up: 300 }, { c: "#a8458a", up: 190 }, { c: "#d0587c", up: 80 }], MM: [{ c: "#8a54b0", up: 230 }, { c: "#b4589c", up: 130 }, { c: "#d86a88", up: 55 }], WF: [{ c: "#7a54b4", up: 210 }, { c: "#a860a8", up: 120 }, { c: "#d078a0", up: 50 }],
  FD: [{ c: "#6a3c9c", up: 270 }, { c: "#98449a", up: 160 }, { c: "#c85888", up: 65 }], DK: [{ c: "#8a3a7a", up: 26 }], FL: [{ c: "#8a4090", up: 300 }, { c: "#c04e7c", up: 190 }, { c: "#e8707a", up: 80 }], FC: [{ c: "#823c8c", up: 290 }, { c: "#b84a78", up: 180 }, { c: "#dc6878", up: 75 }],
};
const FOG_LF = ["#b9b4f0", "#6c63c0"];
export const LIGHT = {
  LF: { sky: ["#2a2470", "#3a2f7a", "#5a4aa8"], rose: ROSE.LF, fog: FOG_LF, road: ["#8a5a6a", "#5e3e66"], tree: ["#4a4aa0", "#2e2a6a"], rim: "#6a66c0", verge: "#3a5a6e", moon: "#e8eeff", moonR: 110, pool: "#f0a050", poolR: 215, poolOn: 1, poolA: 0.55, flame: "#ffb45a", flameCore: "#fff0c0", rut: "#3e2848", puddle: "#8fa6e0", ground: "#5e3e66", name: "LF lantern + fog" },
  MM: { sky: ["#24306e", "#3a4aa0", "#7a6ac8"], rose: ROSE.MM, fog: ["#c8c6f6", "#7a72c8"], road: ["#7a5a7e", "#5a4268"], tree: ["#4a4aa0", "#2e2a6a"], rim: "#6a66c0", verge: "#3f7a86", grass: ["#3f7a86", "#25485e"], bank: ["#4a6a6a", "#2a3a52"], frost: "#9fc8e0", moon: "#f4f6ff", moonR: 130, pool: "#f0a050", poolR: 140, poolOn: 1, poolA: 0.55, flame: "#ffb45a", flameCore: "#fff0c0", rut: "#3e2848", puddle: "#8fa6e0", ground: "#25485e", name: "MM moon meadow" },
  WF: { sky: ["#2a2a78", "#3a3a90", "#4a4aa8"], rose: ROSE.WF, fog: ["#d4d4ff", "#8a84d8"], road: ["#7a5a7a", "#52405e"], tree: ["#4a4aa0", "#2e2a6a"], rim: "#6a66c0", verge: "#4a6a6a", bank: ["#4a6a6a", "#2a3a52"], stream: "#8fb0f0", glint: "#e8f4ff", reed: "#5c6648", moon: "#e8eeff", moonR: 110, pool: "#f0a050", poolR: 200, poolOn: 1, poolA: 0.55, flame: "#ffb45a", flameCore: "#fff0c0", rut: "#3e2848", puddle: "#8fa6e0", ground: "#2a3a52", name: "WF willow fog-glow" },
  FD: { sky: ["#2a2470", "#3a3084", "#4a3a98"], rose: ROSE.FD, fog: ["#c8c8ff", "#7e78d0"], road: ["#6a4a5e", "#3a2840"], tree: ["#4a4aa0", "#2e2a6a"], rim: "#6a66c0", verge: "#6a4a5e", water: "#1f3f88", streak: "#6a9ae0", foam: "#e8f4ff", glint: "#f4fbff", disc: "#2a4a9a", bank: ["#6a4a5e", "#3a2840"], moon: "#e8eeff", moonR: 110, pool: "#f0a050", poolR: 200, poolOn: 1, poolA: 0.5, flame: "#ffb45a", flameCore: "#fff0c0", rut: "#3e2848", puddle: "#8fa6e0", ground: "#3a2840", name: "FD ford" },
  DK: { sky: ["#1e1a5e", "#2a2470", "#4a3a98"], rose: ROSE.DK, fog: ["#8f8ae0", "#4a42a0"], road: ["#6a4a6e", "#4a3462"], tree: ["#3a3a88", "#25205a"], rim: "#bfe9ff", verge: "#3a4a78", water: "#1f3f88", streak: "#6a9ae0", foam: "#e8f4ff", glint: "#f4fbff", disc: "#2a4a9a", bank: ["#4a3a62", "#3e3070"], moon: "#e8eeff", moonR: 110, pool: "#f0a050", poolR: 0, poolOn: 0, poolA: 0, flame: "#6a8aff", flameCore: "#6a8aff", rut: "#32204a", puddle: "#8fa6e0", ground: "#4a3a62", name: "DK dark (lantern dead)" },
  FL: { sky: ["#2a2470", "#3a3084", "#4a3a98"], rose: ROSE.FL, fog: ["#a9a4f0", "#5e56b0"], road: ["#6a5a9a", "#3a3068"], yard: ["#6a5a9a", "#3a3068"], tree: ["#4a4aa0", "#2e2a6a"], rim: "#6a66c0", thatch: ["#8a6a4a", "#4a3a4a"], plaster: ["#e8c890", "#8a7aa8"], beam: "#4a2a3a", pane: "#ffb040", bar: "#3a2030", moon: "#e8eeff", moonR: 90, pool: "#f0b860", poolR: 260, poolOn: 1, poolA: 0.5, flame: "#ffc070", flameCore: "#fff0c0", ground: "#3a3068", name: "FL farm lamp", yardDim: 0.12 },
  FC: { sky: ["#2a2470", "#3a3084", "#4a3a98"], rose: ROSE.FC, fog: ["#c0c0ff", "#5e56b0"], road: ["#6a5a9a", "#3a3068"], yard: ["#6a5a9a", "#3a3068"], tree: ["#4a4aa0", "#2e2a6a"], rim: "#6a66c0", thatch: ["#8a6a4a", "#4a3a4a"], plaster: ["#e8c890", "#8a7aa8"], beam: "#4a2a3a", pane: "#ffb040", bar: "#3a2030", moon: "#e8eeff", moonR: 90, pool: "#f0b860", poolR: 180, poolOn: 1, poolA: 0.5, flame: "#ffc070", flameCore: "#fff0c0", ground: "#3a3068", name: "FC farm cold", yardDim: 0.45 },
  UC6: { lining: ["#7c4620", "#341728"], fog: ["#b9b4f0", "#6c63c0"], slit: "#f0a050", name: "UC6 under the cloak (lantern slit)" },
  UC15: { lining: ["#64467a", "#2a1736"], fog: ["#b9b4f0", "#6c63c0"], slit: "#bfe9ff", name: "UC15 under the cloak (fist glow)" },
};
export const light = (k) => LIGHT[k];
const dimmed = (L) => L.yardDim ? { ...L, yard: L.yard.map((c) => mk(c, "#1a1040", L.yardDim)) } : L;

// ---------------------------------------------------------------- frame, cameras, defs
export const defs = () => `<defs></defs>`;
// vignette without a gradient: 3 flat stepped frames (the corners), each a darker step
export const vignette = (a = 0.25) => [[0, 0], [W, 0], [0, H], [W, H]].map(([cx, cy], q) => [0, 1, 2].map((i) => blob(cx, cy, 520 - i * 150, 700 - i * 200, 500 + q * 7 + i, "#120a2e", `opacity="${op(a * 0.2)}"`, 14, 0.05)).join("")).join("");
export const grade = () => Array.from({ length: 140 }, (_, i) => `<rect x="${n(hash(i * 3.7) * W)}" y="${n(hash(i * 5.1 + 2) * H)}" width="3" height="3" fill="${i % 2 ? "#fff" : "#1a1328"}" opacity="0.05"/>`).join("");
export const frame = (cam, svg) => `<g transform="translate(${W / 2},${H / 2}) scale(${(cam.z ?? 1).toFixed(4)}) translate(${n(-cam.x)},${n(-cam.y)})">${svg}</g>`;
export const camPt = (cam, p) => ({ ...p, x: W / 2 + (p.x - cam.x) * (cam.z ?? 1), y: H / 2 + (p.y - cam.y) * (cam.z ?? 1), k: (p.k || 0) * (cam.z ?? 1), h: p.h != null ? p.h * (cam.z ?? 1) : undefined });
const C0 = { x: 540, y: 960, z: 1 };
export const CAM = new Proxy({}, { get: (_, k) => ({ ...C0 }) });   // every view's frame-0 camera is the full frame; push by { ...CAM.x, z: 1 + 0.06 * ease(t / d) }

// ---------------------------------------------------------------- gallop parallax (DESIGN-SETS, px per frame at 30 fps, frame-0 scale 3.0 px/u)
export const SPEED = { gallop: 8.8, canter: 5, walk: 1.6 };
const PXF = { ground: 87, near: 174, fog: 75, mid: 29, far: 11, bank: 3.6 };
export const gallopOffsets = (speed = 8.8, t = 0) => { const r = speed / 8.8, o = {}; for (const k of Object.keys(PXF)) o[k] = PXF[k] * 30 * r * t; return o; };
const wrap = (x, off, Pn, min = -300) => ((((x - off) % Pn) + Pn) % Pn) + min;
// seeded spacing: xs with gaps in [lo, hi] that are never within 10 px of a multiple of `step` (the per-frame ground step); returns { xs, P }
function spaced(seed, Ptarget, lo, hi, step = 0) { const xs = []; let x = 0, i = 0; while (x < Ptarget) { let g = lo + hash(seed + i * 9.7) * (hi - lo); if (step) { const r = g % step; if (r < 10 || step - r < 10) g += 14; } x += g; xs.push(x); i++; } return { xs, P: x }; }

// ---------------------------------------------------------------- placeholders (grey, 0.5, the other builders replace them)
const PH = "#6a6a7a";
const HOOK = {};
export const useProps = (o) => Object.assign(HOOK, o);
const sk = (pts, w) => `<path d="${D(pts, false)}" stroke="${PH}" stroke-width="${n(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const dsc = (x, y, r) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${PH}"/>`;
// a standing person, feet at (x,y), height h
export const phPerson = (x, y, h) => HOOK.girl && h ? HOOK.girl(x, y, h) : `<g opacity="0.5">${sk([[x, y - h * 0.35], [x, y - h * 0.74]], h * 0.2)}${sk([[x - h * 0.05, y - h * 0.4], [x - h * 0.05, y]], h * 0.1)}${sk([[x + h * 0.05, y - h * 0.4], [x + h * 0.05, y]], h * 0.1)}${dsc(x, y - h * 0.89, h * 0.1)}</g>`;
// the horse in side view travelling right: hooves at y, withers height 150 u * k, riders on top (boy in front of father) ; returns the svg
export function phHorse(x, y, k) {
  if (HOOK.horse) return HOOK.horse(x, y, k);
  const wh = 150 * k, by = y - wh * 0.62;
  return `<g opacity="0.5">${sk([[x - 120 * k, by], [x + 70 * k, by - 6 * k]], 62 * k)}${[[-95, 0], [-70, 0], [55, 0], [75, 0]].map(([dx]) => sk([[x + dx * k, by + 20 * k], [x + (dx + 3) * k, y]], 11 * k)).join("")}${sk([[x + 85 * k, by - 20 * k], [x + 135 * k, by - 105 * k]], 30 * k)}${dsc(x + 150 * k, by - 108 * k, 20 * k)}` +
    `${sk([[x - 5 * k, by - 40 * k], [x - 5 * k, by - 120 * k]], 36 * k)}${dsc(x - 5 * k, by - 148 * k, 15 * k)}${sk([[x - 40 * k, by - 40 * k], [x - 40 * k, by - 130 * k]], 40 * k)}${dsc(x - 40 * k, by - 160 * k, 17 * k)}</g>`;
}
// the king: a tall mist column + crown dots, base at y, height h
export const phKing = (x, y, h) => HOOK.king ? HOOK.king(x, y, h) : `<g opacity="0.5">${sk([[x, y], [x, y - h * 0.8]], h * 0.2)}${dsc(x, y - h * 0.86, h * 0.07)}${[-2, -1, 0, 1, 2].map((i) => sk([[x + i * h * 0.03, y - h * 0.92], [x + i * h * 0.04, y - h * 0.99]], h * 0.012)).join("")}</g>`;
const phHead = (x, y, r) => `<g opacity="0.5">${dsc(x, y, r)}${sk([[x, y + r * 0.8], [x, y + r * 2.6]], r * 1.5)}</g>`;

// ================================================================ primitives: rings, bands, tongues, trunks
// a stepped light pool: `steps` flat wobbled rings, outer faint (aMin) to inner aPeak cumulative, no outline
export function rings(x, y, r, col, aPeak = 0.55, o = {}) {
  const steps = o.steps ?? 5, sq = o.sq ?? 1, seed = o.seed ?? 1, aMin = o.aMin ?? 0.08; let s = "", prev = 0;
  for (let i = 0; i < steps; i++) { const u = steps === 1 ? 1 : i / (steps - 1), A = aMin + (aPeak - aMin) * u, a = 1 - (1 - A) / (1 - prev); prev = A; const rr = r * (1 - 0.7 * i / steps); s += blob(x, y, rr, rr * sq, seed + i * 17, o.cols ? o.cols[i % o.cols.length] : col, `opacity="${op(a)}"`, 16, 0.045); }
  return s;
}
// the lantern pool lying on the road (item 5): ~250 px wide, 5 flat stepped rings with a seeded hand wobble, no blur; the centre is 2:1 over the dark ground round it
export function lanternPool(L, x, y, o = {}) {
  if (!L.poolOn) return "";
  const w = o.w ?? 250, sq = o.sq ?? 0.38, seed = o.seed ?? 31; POOLS.push({ x, y, w, sq });
  const A = [0.2, 0.38, 0.54, 0.68, 0.86], F = [1, 0.8, 0.62, 0.45, 0.3]; let s = blob(x, y + 4, w * 1.15, w * 1.15 * sq, seed + 99, "#1a1040", `opacity="${op(o.shade ?? 0.4)}"`, 18, 0.06), prev = 0;   // a dim shade ground round the pool = the 2:1
 
  A.forEach((a, i) => { const al = 1 - (1 - a) / (1 - prev); prev = a; s += blob(x, y, w / 2 * F[i], w / 2 * F[i] * sq, seed + i * 17, i > 2 ? mk(L.pool, "#ffd890", 0.3) : L.pool, `opacity="${op(al)}"`, 18, 0.07); });
  return s;
}
// a wavy horizontal boundary across the frame
const waveY = (y, seed, amp = 12, step = 90) => Array.from({ length: Math.ceil((W + 200) / step) + 1 }, (_, i) => [-100 + i * step, y + jit(seed + i * 4.3, amp)]);
function skyBands(L, hy, seed) {
  const R = L.rose ?? [], yR = R.length ? hy - R[0].up : hy * 0.76, bnd = [-300, yR * 0.4, yR * 0.72, yR, ...R.slice(1).map((r) => hy - r.up), hy + 500], cols = [...L.sky, ...R.map((r) => r.c)];
  return cols.map((c, i) => { const top = i === 0 ? [[-100, -300], [W + 100, -300]] : waveY(bnd[i], seed + i * 11, 14), bot = i === cols.length - 1 ? [[W + 100, bnd[i + 1]], [-100, bnd[i + 1]]] : waveY(bnd[i + 1], seed + (i + 1) * 11, 14).reverse(); return shp([...top, ...bot], c, { ink: 0 }); }).join("");
}
const stars = (seed, cnt, y1) => Array.from({ length: cnt }, (_, i) => `<circle cx="${n(hash(seed + i * 3) * W)}" cy="${n(hash(seed + i * 7 + 1) * y1)}" r="${n(1.2 + hash(seed + i) * 1.6)}" fill="#e8eeff" opacity="${op(0.35 + hash(seed + i * 11) * 0.4)}"/>`).join("");
function moonDisc(L, x, y, r, seed = 5) {
  const hal = [2.6, 2.05, 1.6, 1.28].map((f, i) => blob(x, y, r * f, r * f, seed + i * 7, mk(L.sky[1], L.moon, 0.16 + i * 0.1), `opacity="0.55"`, 18, 0.03)).join("");
  return hal + `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${L.moon}"/>` + ell(x - r * 0.28, y - r * 0.2, r * 0.17, r * 0.15, mk(L.moon, "#a8b4e8", 0.35), `opacity="0.6"`) + ell(x + r * 0.33, y + r * 0.28, r * 0.12, r * 0.1, mk(L.moon, "#a8b4e8", 0.35), `opacity="0.6"`);
}
// a fog tongue lying on the ground: a flat-bottomed body (wavy top, tapered tail) that REACHES along the ground and ends in a small spiral (the curl family of the king's train).
// 3 flat tones (shade / mid / lit core on the moon side). tones = [lit, shade]; o { dir 1|-1, curl (spiral turns x, 1 = 1 turn), a (group opacity) }
export function tongue(x, y, len, h, seed, tones, o = {}) {
  const dir = o.dir ?? 1, cu = o.curl ?? 1, turns = clamp(0.95 * cu) * 0.9 + 0.2 * clamp(cu), Lt = Math.min(len * 0.38, 55 + h * 0.9), Lb = len - Lt, N1 = 14, N2 = 28, cl = [];
  const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
  let px = x, py = y;
  const topB = (s) => h * 0.62 * (0.04 + 0.96 * sm(0, 0.26, s)) * (1 - 0.4 * s * s) * (1 + 0.1 * Math.sin(s * 9 + seed)), botB = (s) => h * 0.3 * (0.1 + 0.9 * sm(0, 0.2, s)) * (1 - 0.3 * s);
  for (let i = 0; i <= N1; i++) { const s = i / N1; cl.push([px, py, topB(s), botB(s)]); const th = -0.05 - 0.04 * Math.sin(s * 3 + seed); px += Math.cos(th) * Lb / N1; py += Math.sin(th) * Lb / N1; }
  const te = cl[N1][2], be = cl[N1][3], wts = Array.from({ length: N2 }, (_, j) => 1.15 - 0.95 * (j + 0.5) / N2), sw = wts.reduce((a, b) => a + b, 0);
  let th0 = -0.07;
  for (let j = 1; j <= N2; j++) { const u = j / N2, th = th0 - turns * TAU * u ** 1.4, st = Lt * wts[j - 1] / sw; px += Math.cos(th) * st; py += Math.sin(th) * st; const tw = Math.max(2.6, (te + be) * 0.5 * (1 - u) ** 1.15), k = sm(0, 0.25, u); cl.push([px, py, lerp(te, tw, k), lerp(be, tw, k)]); }
  const poly = (ft, fb) => { const T = [], B = []; cl.forEach((p, i) => { const q = cl[Math.min(cl.length - 1, i + 1)], r0 = cl[Math.max(0, i - 1)], dx = q[0] - r0[0], dy = q[1] - r0[1], d = Math.hypot(dx, dy) || 1, nx = dy / d, ny = -dx / d, a = Math.max(p[2] * ft, i > N1 ? 1.4 : 0), b = Math.max(p[3] * fb, i > N1 ? 1.4 : 0); T.push([p[0] + nx * a, p[1] + ny * a]); B.push([p[0] - nx * b, p[1] - ny * b]); }); const all = [...T, ...B.reverse()]; return dir < 0 ? all.map((q) => [2 * x - q[0], q[1]]) : all; };
  const mid = mk(tones[0], tones[1], 0.5);
  return `<g opacity="${op(o.a ?? 0.92)}">${shp(poly(1, 1), tones[1], { ink: 0 })}${shp(poly(0.78, 0.5), mid, { ink: 0 })}${shp(poly(0.5, 0.12), tones[0], { ink: 0 })}</g>`;
}
// ground fog: 3 layers of tongues lying on the ground (back layer higher and dimmer, front layer lowest and flattest), seeded length 300-800 along y, scrolling with off (x px); P period
export function fogBand(L, y, h, seed, o = {}) {
  const P1 = o.P ?? 2400, cnt = Math.max(3, o.count ?? 6), T = o.tones ?? L.fog, LY = [{ dy: -0.34, hk: 0.7, tn: [mk(T[0], T[1], 0.4), T[1]], lk: 0.8 }, { dy: 0, hk: 1, tn: T, lk: 1 }, { dy: 0.3, hk: 0.62, tn: [T[0], mk(T[0], T[1], 0.6)], lk: 0.9 }]; let s = "";
  for (let l = 0; l < 3; l++) {
    const m = Math.max(1, Math.round(cnt / 3 + (l === 1 ? 0.5 : 0)));
    for (let i = 0; i < m; i++) { const ii = l * 7 + i, len = (320 + hash(seed + ii * 13) * 480) * LY[l].lk, x = wrap(((i + hash(seed + ii * 7) * 0.8) / m) * P1, o.off ?? 0, P1, -700), hh = h * LY[l].hk * (0.8 + hash(seed + ii * 5) * 0.4); s += tongue(x, y + h * LY[l].dy + jit(seed + ii * 3, h * 0.08), len, hh, seed + ii, LY[l].tn, { dir: o.dir ?? 1, a: o.a ?? 0.9, curl: 0.9 + hash(seed + ii) * 0.5 }); }
  }
  return s;
}
// the far fog bank: a lumpy flat band with a lit upper layer; a few tongues reach out of its top edge and curl
function fogBank(L, y0, y1, seed, o = {}) {
  const top = (y, sd) => Array.from({ length: 13 }, (_, i) => [-100 + i * 100, y + jit(sd + i * 3.3, 26)]);
  const t1 = top(y0, seed), t2 = top(y0 + (y1 - y0) * 0.22, seed + 50), at = (x) => { const i = Math.min(11, Math.max(0, Math.floor((x + 100) / 100))), u = (x + 100) / 100 - i; return lerp(t1[i][1], t1[i + 1][1], u); };
  const arms = [0, 1, 2, 3, 4].map((i) => { const x = 40 + (i + hash(seed + i * 5) * 0.7) * 215; return tongue(x, at(x) + 20, 230 + hash(seed + i) * 130, 40 + hash(seed + i * 3) * 14, seed + i, [mk(L.fog[0], L.fog[1], 0.35), L.fog[1]], { a: 1, curl: 1 }); }).join("");
  return `<g opacity="${op(o.a ?? 1)}">${shp([...t1, [W + 100, y1], [-100, y1]], L.fog[1], { ink: 0 })}${arms}${shp([...t2, [W + 100, y0 + (y1 - y0) * 0.6], [-100, y0 + (y1 - y0) * 0.6]], mk(L.fog[0], L.fog[1], 0.5), { ink: 0 })}${shp([...t2.map((p) => [p[0], p[1] + 38]), [W + 100, y0 + (y1 - y0) * 0.46], [-100, y0 + (y1 - y0) * 0.46]], L.fog[0], { ink: 0 })}</g>`;
}
export { fogBank };
// an alder trunk, base (x, yb), top yt (may be off frame), widths wb / wt; moon-lit left edge 4 px; ink 3 (2 far)
function trunk(L, x, yb, yt, wb, wt, seed, o = {}) {
  const ink = o.ink ?? 3, lean = o.lean ?? 0, mid = (yb + yt) / 2;
  const left = [[x - wb / 2, yb], [x - (wb + wt) / 4 + lean * 0.5 + jit(seed, 2), mid], [x - wt / 2 + lean, yt]], right = [[x + wt / 2 + lean, yt], [x + (wb + wt) / 4 + lean * 0.5 + jit(seed + 1, 2), mid], [x + wb / 2, yb]];
  const body = wpts([...left, ...right], seed, 2, 1);
  const litw = 0.42;
  const lit = wpts([[x - wb / 2, yb], [left[1][0], mid], [left[2][0], yt], [left[2][0] + wt * litw, yt], [left[1][0] + (wb + wt) / 2 * litw, mid], [x - wb / 2 + wb * litw, yb]], seed + 9, 1.5, 1);
  let s = shp(body, o.shade ?? L.tree[1], { ink }) + shp(lit, o.lit ?? L.tree[0], { ink: 0 });
  s += ln(wpts([left[0], left[1], left[2]], seed + 3, 1.5, 1, false), L.rim, o.far ? 2.5 : 4);
  s += shp(body, "none", { ink });
  const ticks = Math.max(0, Math.floor(Math.abs(yb - Math.max(yt, -50)) / 140));
  for (let i = 0; i < Math.min(ticks, 8); i++) { const yy = yb - 90 - i * 140 + jit(seed + i * 4, 30), u = (yb - yy) / (yb - yt), xx = lerp(x, x + lean, u) + jit(seed + i, wb * 0.15), ww = lerp(wb, wt, u); if (yy > yt && yy > -40) s += ln([[xx - ww * 0.12, yy], [xx + ww * 0.1, yy + 3]], L.tree[1], 3 - (o.far ? 1.2 : 0), { op: 0.9 }); }
  return s;
}
// an alder crown seen from below: branches fanning out, cones + hanging catkins on the twig ends
function crown(L, x, y, r, seed, o = {}) {
  let s = "";
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34 + jit(seed + i, 0.1), l = r * (0.6 + hash(seed + i * 2) * 0.5), x1 = x + Math.cos(a) * l, y1 = y + Math.sin(a) * l * 0.8, mx = (x + x1) / 2 + jit(seed + i * 5, r * 0.12), my = (y + y1) / 2;
    s += ln([[x, y], [mx, my], [x1, y1]], L.tree[1], o.w ?? 7, {}) + ln([[x, y], [mx, my], [x1, y1]], L.tree[0], 2.5, { op: 0.8 });
    for (let j = 0; j < 4; j++) { const u = 0.45 + j * 0.18, tx = lerp(mx, x1, u) + jit(seed + i * 9 + j, 6), ty = lerp(my, y1, u); s += ell(tx, ty + 3, 3.2, 9, L.tree[1]) + ell(tx + 6, ty - 2, 4, 5.5, mk(L.tree[1], "#000000", 0.25)); }
  }
  return s;
}
export { crown, trunk };
// ---------------------------------------------------------------- ALDERS (FIX-SETS-1 item 1): crooked bare trees with a fork in the upper third, thin seeded twigs
const ribbon = (c, wf, a = -0.5, b = 0.5) => { const A = [], B = []; c.forEach((p, i) => { const q = c[Math.min(c.length - 1, i + 1)], r0 = c[Math.max(0, i - 1)], dx = q[0] - r0[0], dy = q[1] - r0[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, w = wf(i / (c.length - 1)); A.push([p[0] + nx * w * a, p[1] + ny * w * a]); B.push([p[0] + nx * w * b, p[1] + ny * w * b]); }); return [...A, ...B.reverse()]; };
const spline = (k, per = 6) => { const out = []; for (let i = 0; i < k.length - 1; i++) { const p0 = k[Math.max(0, i - 1)], p1 = k[i], p2 = k[i + 1], p3 = k[Math.min(k.length - 1, i + 2)]; for (let j = 0; j < per; j++) { const u = j / per, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * u + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * u2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * u3))); } } out.push(k[k.length - 1]); return out; };
// x, yb = base; ht = height to the leader tip; wb = base width px. o { far (soft silhouette: no ink, thin), shade, lit, rim, fk (fork height fraction 0.70-0.76), ink }
function alder(L, x, yb, ht, wb, seed, o = {}) {
  const far = !!o.far, ink = o.ink ?? (far ? 0 : 3), shade = o.shade ?? L.tree[1], lit = o.lit ?? L.tree[0], rim = o.rim ?? L.rim, fk = o.fk ?? (0.7 + hash(seed + 2) * 0.06);
  const lean = Math.tan(jit(seed, 4) * Math.PI / 180), sg = hash(seed + 1) > 0.5 ? 1 : -1, amp = 6 + wb * 0.45;
  const knots = [0, 0.27, 0.5, fk].map((f, i) => [x + lean * ht * f + (i === 0 ? 0 : sg * (i % 2 ? 1 : -1) * amp * (0.6 + hash(seed + 5 + i) * 0.6)), yb - ht * f]);
  const cl = spline(knots, 7), wf = (u) => wb * (1 - 0.5 * u ** 0.9) * (u < 0.05 ? 1.1 - u * 2 : 1), F = cl[cl.length - 1], wF = wf(1);
  let s = shp(ribbon(cl, wf), shade, { ink });
  if (!far) {
    s += shp(ribbon(cl, wf, -0.5, -0.12), lit, { ink: 0 });
    const le = ribbon(cl, wf, -0.5, -0.5); s += ln(le.slice(0, cl.length), rim, 3.2, { op: 0.9 });
    for (let i = 0; i < 5; i++) { const u = 0.1 + i * 0.16 + jit(seed + i, 0.03), p = cl[Math.round(u * (cl.length - 1))], w = wf(u); s += ln([[p[0] - w * 0.1, p[1]], [p[0] + w * 0.2, p[1] + 3]], mk(shade, "#000000", 0.35), 3, { op: 0.9 }); }
  }
  const nbr = far ? 3 + Math.floor(hash(seed + 3) * 2) : 3 + Math.floor(hash(seed + 3) * 4), top = ht * (1 - fk), lead = Math.floor(nbr / 2);
  const dirs = Array.from({ length: nbr }, (_, i) => { const th = ((i - (nbr - 1) / 2) / Math.max(1, (nbr - 1) / 2)) * (30 + hash(seed + 11 + i) * 14) + jit(seed + 12 + i, 5) + (i === lead ? lean * 40 : 0); return th * Math.PI / 180; });
  dirs.forEach((th, i) => {
    const isL = i === lead, Lb = top * (isL ? 1 : 0.62 + hash(seed + 20 + i) * 0.38), d = [Math.sin(th), -Math.cos(th)], pn = [-d[1], d[0]], bend = jit(seed + 30 + i, Lb * 0.14);
    const k = [F, [F[0] + d[0] * Lb * 0.5 + pn[0] * bend, F[1] + d[1] * Lb * 0.5 + pn[1] * bend], [F[0] + d[0] * Lb - pn[0] * bend * 0.6, F[1] + d[1] * Lb - pn[1] * bend * 0.6]], c = spline(k, 6), b0 = wF * (isL ? 0.9 : 0.7), b1 = far ? 1.4 : 2.4;
    s += shp(ribbon(c, (u) => lerp(b0, b1, u ** 1.25)), shade, { ink: !far && b0 > 9 ? 2 : 0 });
    const nt = far ? 3 : 3 + Math.floor(hash(seed + 40 + i) * 3);
    for (let j = 0; j < nt; j++) {
      const u = 0.38 + (j + hash(seed + 50 + i * 3 + j) * 0.5) / nt * 0.6, ci = Math.min(c.length - 2, Math.round(u * (c.length - 1))), p = c[ci], q = c[ci + 1], a0 = Math.atan2(q[1] - p[1], q[0] - p[0]), side = (j + i) % 2 ? 1 : -1;
      const tl = (far ? 34 : 56) + hash(seed + 60 + i * 5 + j) * (far ? 30 : 60), ta = a0 + side * (30 + hash(seed + 70 + i + j) * 28) * Math.PI / 180, tw = far ? 1.8 : 2 + hash(seed + 80 + i + j * 3) * 2;
      const m = [p[0] + Math.cos(ta) * tl * 0.55, p[1] + Math.sin(ta) * tl * 0.55 + jit(seed + 90 + j, 3)], e = [m[0] + Math.cos(ta - side * 0.35) * tl * 0.5, m[1] + Math.sin(ta - side * 0.35) * tl * 0.5];
      s += ln([p, m, e], shade, tw);
      if (!far && hash(seed + 95 + i + j) > 0.45) s += ln([m, [m[0] + Math.cos(ta + side * 0.7) * tl * 0.32, m[1] + Math.sin(ta + side * 0.7) * tl * 0.32]], shade, Math.max(2, tw - 0.8));
    }
  });
  return s;
}
// the alder wood of one plate: a soft branchy far band + 3 depth rows of 8-12 trunks in all (irregular seeded gaps), scrolling with off { band, c, b, a } px.
// o { yb (ground y of the near row), off, hs (height scale), far { ht [lo, hi], yb }, w (width scale), shade, lit, rim, ink0 }
function alderWood(L, seed, o) {
  const off = o.off ?? {}, hs = o.hs ?? 1, ws = o.w ?? 1, yb = o.yb, bx = o.far?.yb ?? yb - 90, fh = o.far?.ht ?? [380, 520], tone = { shade: o.shade, lit: o.lit, rim: o.rim }; let s = "";
  const fogTone = (c, u) => mk(c, L.fog[1], u);
  const fs = spaced(seed + 999, 2400, 50, 100, 0);
  fs.xs.forEach((px, i) => { const x = wrap(px, off.band ?? 0, fs.P, -350); s += alder(L, x, bx + jit(seed + i, 14), lerp(fh[0], fh[1], hash(seed + i * 3.1)), 6 + hash(seed + i * 7) * 5, seed + 700 + i * 13, { far: true, fk: 0.5 + hash(seed + i) * 0.1, shade: fogTone(o.shade ?? L.tree[1], 0.36), lit: fogTone(o.lit ?? L.tree[0], 0.45) }); });
  const rows = [{ w: [14, 20], ht: [800, 900], gap: [170, 290], dy: -55, off: off.c, ink: 2 }, { w: [24, 32], ht: [980, 1100], gap: [260, 430], dy: -26, off: off.b, ink: 3 }, { w: [36, 44], ht: [1130, 1280], gap: [420, 700], dy: 0, off: off.a, ink: 3 }];
  rows.forEach((r, ri) => { const sp = spaced(seed + ri * 101, 2400, r.gap[0], r.gap[1], 0); sp.xs.forEach((px, i) => { const x = wrap(px, r.off ?? 0, sp.P, -350), sd = seed + ri * 1009 + i * 37; s += alder(L, x, yb + r.dy + jit(sd, 8), lerp(r.ht[0], r.ht[1], hash(sd + 1)) * hs, lerp(r.w[0], r.w[1], hash(sd + 2)) * ws, sd, { ink: o.ink0 ? 0 : r.ink, ...tone }); }); });
  return s;
}
export { alder, alderWood };
// a row of trunks scrolling with off: period P, count items; base y yb, top off frame
function trunkRow(L, seed, o) {
  const P1 = o.P ?? 1700, cnt = o.count ?? 6, minx = o.min ?? -200; let s = "";
  const items = Array.from({ length: cnt }, (_, i) => ({ i, x: wrap((i + 0.3 + hash(seed + i * 3) * 0.4) / cnt * P1, o.off ?? 0, P1, minx), w: lerp(o.w[0], o.w[1], hash(seed + i * 17)), yb: o.yb + jit(seed + i * 5, o.ybj ?? 10), lean: jit(seed + i * 23, o.lean ?? 6) }));
  items.sort((a, b) => a.w - b.w);
  for (const t of items) s += trunk(L, t.x, t.yb, o.yt ?? -80, t.w, t.w * 0.78, seed + t.i * 31, { far: o.far, ink: o.far ? 2 : 3, lean: t.lean, shade: o.shade, lit: o.lit });
  return s;
}
// verge tufts, stones, leaves: small hand marks
const tuft = (x, y, h, col, seed) => ln([[x - 6, y], [x - 4 + jit(seed, 3), y - h]], col, 3) + ln([[x, y], [x + jit(seed + 1, 4), y - h * 1.2]], col, 3) + ln([[x + 6, y], [x + 4 + jit(seed + 2, 3), y - h * 0.9]], col, 3);
const stone = (x, y, r, col, seed) => shp(wpts(blobPts(x, y, r, r * 0.6, seed, 7, 0.15), seed, 1), col, { ink: 2 });
// ground road band: top y0 (wobbled), bottom 1920; ruts run WITH the motion (long, static); puddles / stones / leaves scroll with off
function road(L, y0, seed, o = {}) {
  const off = o.off ?? 0, ruts = o.ruts ?? [y0 + 90, y0 + 170], st = o.step ?? 87;
  let s = shp([...waveY(y0, seed, 6, 120), [W + 100, H + 50], [-100, H + 50]], L.road[0], { ink: 2 });
  s += shp([[-100, y0 + 230 + jit(seed, 10)], ...waveY(y0 + 230, seed + 2, 10, 140), [W + 100, H + 50], [-100, H + 50]], L.road[1], { ink: 0 });
  ruts.forEach((ry, i) => { s += ln(waveY(ry, seed + 40 + i * 7, 4, 120), L.rut, 12); });
  const sp = spaced(seed + 60, 2600, 280, 520, st);
  sp.xs.forEach((px, i) => {
    const x = wrap(px, off, sp.P, -200), kind = i % 3, ry = ruts[i % ruts.length] + jit(seed + i, 10);
    if (kind === 0 && o.puddles !== 0) s += blob(x, ry + 4, 70 + hash(seed + i) * 40, 16, seed + i, L.puddle, "", 12, 0.07) + ell(x - 18, ry + 3, 14, 4, L.moon) + (L.poolOn && o.lanternX != null && i % 6 === 0 ? ell(x + 22, ry + 6, 18, 3, L.pool) : "");
    else if (kind === 1) s += stone(x, y0 + 40 + hash(seed + i * 3) * 190, 10 + hash(seed + i) * 8, mk(L.road[0], L.moon, 0.3), seed + i);
    else s += `<path d="M${n(x)},${n(ry - 20)} q8,-9 16,0 q-8,9 -16,0 Z" fill="${hash(seed + i) > 0.5 ? "#c9772e" : "#8a3a2a"}" ${ik(2)}/>`;
  });
  return s;
}
// tufts along a band y0..y1 across the frame (verge grass)
const verge = (L, y0, seed, off = 0, col) => { const sp = spaced(seed, 2400, 70, 140, 0); return `<g>${shp([...waveY(y0, seed, 6, 100), [W + 100, y0 + 70], [-100, y0 + 70]], col ?? L.verge, { ink: 2 })}${sp.xs.map((px, i) => tuft(wrap(px, off, sp.P, -100), y0 + 6 + hash(seed + i) * 40, 14 + hash(seed + i * 2) * 14, mk(col ?? L.verge, "#9fc8e0", 0.35), seed + i)).join("")}</g>`; };
export { road, verge, spaced, wrap, waveY, skyBands, moonDisc, stars, tuft, stone, wpts, shp, ln, ell, blob, blobPts, P, rectp, mk, jit, op, n3, TAU };

// ================================================================ EFFECTS (screen px)
export const FROST_T = [[4.4, "hood wool from the fingertips (3)", 260, 1.2], [25.5, "one line over the knuckles (15)", 120, 0.9], [58.6, "knuckles -> wrist along the gold-thread spiral (36)", 220, 0.5], [65.0, "sleeve, out from each of the king's finger lobes (40)", 300, 1.0], [70.0, "the father's 4 fingertips on the cheek (43)", 40, 0.6], [73.3, "stones and puddle rim where the train passed (45)", 0, 0.3], [78.1, "lashes, 5 white ticks per eye (49)", 0, 0], [89.5, "lashes -> cheek (55)", 180, 1.4]];
// FROST SPREAD: ferns (arms of branching lines 6-9 px #f4fbff over a 2 px #9fb8f0 edge, branch angles 35-55 deg, 6-point stars 10-14 px at the tips); the skin / wool under them shifts to #9db0d8
export function frost(x, y, R, prog = 1, seed = 1, o = {}) {
  const arms = o.arms ?? 8, lines = [], stars = []; prog = clamp(prog);
  const grow = (x0, y0, ang, len, depth, sd) => {
    const L = len * prog; if (L < 5) return; const x1 = x0 + Math.cos(ang) * L, y1 = y0 + Math.sin(ang) * L; lines.push([x0, y0, x1, y1, depth]);
    if (depth < 2) { const nb = depth === 0 ? 4 : 2; for (let i = 1; i <= nb; i++) for (const sg of [-1, 1]) { const u = i / (nb + 1) * 0.95, a2 = ang + sg * (35 + hash(sd + i * 3 + sg) * 20) * Math.PI / 180; grow(lerp(x0, x1, u), lerp(y0, y1, u), a2, len * (depth === 0 ? 0.36 : 0.45) * (1 - u * 0.45), depth + 1, sd + i * 17 + sg * 5); } }
    if (prog > 0.45) stars.push([x1, y1, (10 + hash(sd) * 4) * Math.min(1, prog * 1.2)]);
  };
  const a0 = o.a0 ?? 0, span = o.span ?? TAU;
  for (let i = 0; i < arms; i++) grow(x, y, a0 + (i + jit(seed + i, 0.25)) * span / arms, R * (0.8 + hash(seed + i * 2) * 0.2), 0, seed + i * 31);
  const wd = (d) => [8.5, 7, 6][d];
  let s = o.skin === 0 ? "" : blob(x, y, R * prog * 0.78, R * prog * 0.78 * (o.sq ?? 1), seed, "#9db0d8", `opacity="0.6"`, 14, 0.14);
  s += lines.map((l) => `<path d="M${n(l[0])},${n(l[1])} L${n(l[2])},${n(l[3])}" stroke="#9fb8f0" stroke-width="${wd(l[4]) + 4}" stroke-linecap="round"/>`).join("");
  s += stars.map((t) => [0, 1, 2].map((i) => { const a = i * Math.PI / 3 + 0.2, r = t[2]; return `<path d="M${n(t[0] - Math.cos(a) * r)},${n(t[1] - Math.sin(a) * r)} L${n(t[0] + Math.cos(a) * r)},${n(t[1] + Math.sin(a) * r)}" stroke="#9fb8f0" stroke-width="7" stroke-linecap="round"/>`; }).join("")).join("");
  s += lines.map((l) => `<path d="M${n(l[0])},${n(l[1])} L${n(l[2])},${n(l[3])}" stroke="#f4fbff" stroke-width="${wd(l[4])}" stroke-linecap="round"/>`).join("");
  s += stars.map((t) => [0, 1, 2].map((i) => { const a = i * Math.PI / 3 + 0.2, r = t[2]; return `<path d="M${n(t[0] - Math.cos(a) * r)},${n(t[1] - Math.sin(a) * r)} L${n(t[0] + Math.cos(a) * r)},${n(t[1] + Math.sin(a) * r)}" stroke="#f4fbff" stroke-width="3.2" stroke-linecap="round"/>`; }).join("")).join("");
  return s;
}
// FOG LEASH: 3-strand twisted thread a (the fist, 10 px) -> b (his mist zone, 40 px). o { t clock, slack 1 (sag 60 px, sway 6 px at 1.5 Hz) .. 0 (taut: straight, one 2 px tremble), pulse 0..1 brightens }
export function leash(a, b, o = {}) {
  const t = o.t ?? 0, slack = o.slack ?? 1, pulse = o.pulse ?? 0, N = 30, c = [];
  for (let i = 0; i <= N; i++) { const u = i / N; c.push([lerp(a.x, b.x, u) + (slack < 0.05 ? 2 * Math.sin(t * 90) * Math.sin(u * Math.PI) : 0), lerp(a.y, b.y, u) + slack * (60 * 4 * u * (1 - u) + 6 * Math.sin(t * TAU * 1.5) * Math.sin(u * Math.PI)), lerp(10, 40, u ** 1.3)]); }
  const strand = (ph, col, wf) => ln(c.map((p, i) => { const q = c[Math.min(N, i + 1)], r0 = c[Math.max(0, i - 1)], dx = q[0] - r0[0], dy = q[1] - r0[1], d = Math.hypot(dx, dy) || 1, off = Math.sin(i / N * 34 + ph) * p[2] * 0.3; return [p[0] - dy / d * off, p[1] + dx / d * off]; }), col, c[Math.floor(N / 2)][2] * wf);
  const core = mk("#dff3ff", "#ffffff", pulse * 0.8);
  return strand(0, "#8fa6d8", 0.4) + strand(2.1, "#8fa6d8", 0.4) + strand(4.2, core, 0.34 + 0.1 * pulse);
}
// FLOWERS: a simple five-petal bloom (set-side effect flowers; the gift flower is the people builder's)
export const bloom = (x, y, r, rot = 0) => Array.from({ length: 5 }, (_, i) => { const a = rot * Math.PI / 180 + i * TAU / 5; return `<ellipse cx="${n(x + Math.cos(a) * r * 0.5)}" cy="${n(y + Math.sin(a) * r * 0.5)}" rx="${n(r * 0.5)}" ry="${n(r * 0.3)}" transform="rotate(${n(a * 180 / Math.PI)} ${n(x + Math.cos(a) * r * 0.5)} ${n(y + Math.sin(a) * r * 0.5)})" fill="#f4fbff" stroke="#9fb8f0" stroke-width="1.5"/>`; }).join("") + `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.22)}" fill="#ffffff"/>`;
// FLOATING FLOWERS (31): 11 flowers 7-10 u on the still disc, each turning 6 deg/s on the spot, none drifting
export function floatingFlowers(cx, cy, rx, ry, t = 0, k = 3) {
  return Array.from({ length: 11 }, (_, i) => { const a = i * TAU / 11 + jit(i * 3.3, 0.3), d = 0.35 + 0.55 * hash(i * 7.7), x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d, r = (7 + hash(i * 2.9) * 3) * k * 0.5; return ell(x, y + r * 0.35, r * 1.1, r * 0.35, "#16296a", `opacity="0.5"`) + bloom(x, y, r, t * 6 + i * 31); }).join("");
}
// GOLD CAROUSEL (10): 9 gold lights on an ellipse 360x110 px, 0.5 rev/s, in a fog pocket; 3 gold threads wind round the wrist in 4 turns (prog 0..1)
export function goldCarousel(cx, cy, t = 0, o = {}) {
  const L = o.L ?? LIGHT.LF, prog = o.prog ?? 0, wr = o.wrist;
  let s = tongue(cx - 260, cy + 40, 520, 230, 77, L.fog, { a: 0.9, curl: 0.6 }) + tongue(cx + 250, cy - 30, 480, 170, 78, L.fog, { dir: -1, a: 0.9 });
  const ds = Array.from({ length: 9 }, (_, i) => { const th = t * Math.PI + i * TAU / 9; return { x: cx + 180 * Math.cos(th), y: cy + 55 * Math.sin(th), z: Math.sin(th), i }; }).sort((a, b) => a.z - b.z);
  s += ds.map((d) => { const r = 18 + (d.z + 1) * 4; return blob(d.x, d.y, r * 2.1, r * 2.1, d.i * 5, "#ffd46a", `opacity="0.22"`, 10, 0.05) + blob(d.x, d.y, r * 1.5, r * 1.5, d.i * 5 + 1, "#ffd46a", `opacity="0.3"`, 10, 0.05) + `<circle cx="${n(d.x)}" cy="${n(d.y)}" r="${n(r)}" fill="#ffd46a"/><circle cx="${n(d.x)}" cy="${n(d.y)}" r="${n(r * 0.45)}" fill="#fff0b0"/>`; }).join("");
  if (wr && prog > 0) for (let j = 0; j < 3; j++) {
    const pts = [], N = 40, turns = 4 * prog; for (let i = 0; i <= N; i++) { const u = i / N, along = Math.min(1, u / 0.55), spiral = Math.max(0, (u - 0.5) / 0.5) * turns * TAU + j * 2.1;
      const bx = lerp(cx, wr.x, ease(along)) + (u > 0.5 ? Math.cos(spiral) * 26 * (u - 0.5) * 2 : 0), by = lerp(cy, wr.y, ease(along)) - 90 * Math.sin(along * Math.PI) * (1 - Math.max(0, (u - 0.5) * 2)) + (u > 0.5 ? Math.sin(spiral) * 10 * (u - 0.5) * 2 : 0) + j * 8; pts.push([bx + (u < 0.5 ? jit(j * 9 + i, 3) : 0), by]); }
    s += ln(pts, "#e8b84a", 6) + [0.2, 0.4, 0.6, 0.8].map((u) => { const p = pts[Math.round(u * N)]; return `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="3" fill="#fff0b0"/>`; }).join("");
  }
  return s;
}
// lantern state from s (seconds since 57.6 s): lean 15 deg away 6 frames, a blue bead 3 frames, out; pool snaps off in 2 frames after; ember 0.4 s; smoke thread 6 px rises 120 px and frays in 0.6 s
export const blowState = (s) => s < 0 ? { flame: "on", pool: 1 } : s < 0.2 ? { flame: "lean", pool: 1 } : s < 0.3 ? { flame: "bead", pool: 1 } : { flame: "out", pool: clamp(1 - (s - 0.3) / 0.0667), ember: s < 0.7 ? 1 : 0, smoke: clamp((s - 0.3) / 0.6), smokeOn: s - 0.3 < 0.6 };
export function blowout(x, y, k, s) {
  const b = blowState(s); let o = P(x, y, k, lantern_(b.flame, 0, 0));
  if (b.ember) o += `<circle cx="${n(x)}" cy="${n(y + 24 * k)}" r="${n(2.2 * k)}" fill="#e06a2a"/>`;
  if (b.smokeOn) { const u = b.smoke, ys = y + 14 * k, pts = Array.from({ length: 12 }, (_, i) => { const v = i / 11 * u; return [x + Math.sin(v * 9) * 7 * v * 3 + jit(i * 3.1, 3 * v), ys - 120 * v]; }); o += ln(pts, "#8a84c8", 6 * (1 - u * 0.5), { op: 1 - u * 0.5 }); }
  return o;
}
// FIST GLOW (15-50): 3 wedges #ffffff between the lobes + halo #bfe9ff r 9 u ; pulse 1 Hz in 37 (100 / 55 %)
export function fistGlow(x, y, k, pulse = 1) {
  const a = 0.55 + 0.45 * pulse;
  return rings(x, y, 9 * k, "#bfe9ff", 0.7 * a, { steps: 4, seed: 33 }) + [0, 1, 2].map((i) => { const an = -Math.PI / 2 + i * TAU / 3 + 0.4; return `<path d="M${n(x)},${n(y)} L${n(x + Math.cos(an - 0.22) * 5.5 * k)},${n(y + Math.sin(an - 0.22) * 5.5 * k)} L${n(x + Math.cos(an + 0.22) * 5.5 * k)},${n(y + Math.sin(an + 0.22) * 5.5 * k)} Z" fill="#ffffff" opacity="${op(a)}"/>`; }).join("");
}
// FIST FLARE (I10, 54, "home"): up 0.25 s, hold 0.3 s, dim 0.9 s to the 15-50 glow. peak: core r 40 px, rings out to r 170 px, cold wash #bfe9ff 0.25
export function fistFlare(x, y, k, s) {
  const e = s < 0 ? 0 : s < 0.25 ? ease(s / 0.25) : s < 0.55 ? 1 : s < 1.45 ? 1 - ease((s - 0.55) / 0.9) : 0, g = Math.max(e, 0.3);
  let o = rings(x, y, 130 * Math.max(0.3, e) + 40, "#e8f6ff", 0.75 * Math.max(e, 0.2), { steps: 5, seed: 44, cols: ["#bfe9ff", "#cfe6ff", "#e8f6ff", "#f4fbff", "#f4fbff"] });
  if (e > 0.02) o += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(40 * e)}" fill="#ffffff"/>`;
  return o + fistGlow(x, y, k * 0.8, g);
}
// MOON PATCH (I5 19, I9 49): crisp patch #cfe6ff, rings to #9fb8f0, the shape of a gap; poly = [[x,y],...] the opening's outline
export function moonPatch(poly, o = {}) {
  const c = poly.reduce((a, p) => [a[0] + p[0] / poly.length, a[1] + p[1] / poly.length], [0, 0]), grow = (f) => poly.map((p) => [c[0] + (p[0] - c[0]) * f, c[1] + (p[1] - c[1]) * f]);
  return shp(wpts(grow(1.35), o.seed ?? 3, 2), "#9fb8f0", { ink: 0, op: 0.55 }) + shp(wpts(grow(1.15), (o.seed ?? 3) + 1, 2), "#b9cdf0", { ink: 0, op: 0.8 }) + shp(wpts(poly, (o.seed ?? 3) + 2, 2), "#cfe6ff", { ink: 0 });
}
// FLOWER event light (13; 11-12, 57): halo rings #e8f6ff #cfe6ff #bfe9ff r 30 / 45 / 60 px (at k = 1; scale with k)
export const flowerHalo = (x, y, k = 1) => [["#bfe9ff", 60], ["#cfe6ff", 45], ["#e8f6ff", 30]].map(([c, r], i) => blob(x, y, r * k, r * k, 90 + i, c, `opacity="0.6"`, 12, 0.04)).join("");
// FARM WINDOW far (18): 10x14 px warm dot #ffb040 with 2 rings to r 26 px
export const farWindow = (x, y, s = 1) => blob(x, y, 26 * s, 26 * s, 61, "#ffb040", `opacity="0.2"`, 10, 0.05) + blob(x, y, 15 * s, 15 * s, 62, "#ffb040", `opacity="0.35"`, 10, 0.05) + `<rect x="${n(x - 5 * s)}" y="${n(y - 7 * s)}" width="${n(10 * s)}" height="${n(14 * s)}" fill="#ffb040"/>`;
// FOG CROWN (52): a fog column hPx tall whose top breaks into 7 twig points, #c0c0ff on the dark wood; slump 0..1 slumps it into the ground band
export function fogCrown(x, y, hPx, slump = 0, seed = 5, L = LIGHT.FC) {
  const h = hPx * (1 - slump * 0.85), w = 120 + slump * 220, top = y - h, pts = [[x - w / 2, y], [x - w * 0.42, y - h * 0.5], [x - w * 0.36, top + h * 0.12]];
  for (let i = 0; i < 7; i++) { const u = i / 6, tx = x + (u - 0.5) * w * 0.85, tipH = (i % 2 ? 0.1 : 0.2) * h * (1 - slump); pts.push([tx - 6, top + h * 0.08], [tx + jit(seed + i, 5), top - tipH * (0.7 + hash(seed + i) * 0.5) * (0.6 + 0.4 * Math.sin(u * Math.PI))], [tx + 6, top + h * 0.08]); }
  pts.push([x + w * 0.36, top + h * 0.12], [x + w * 0.42, y - h * 0.5], [x + w / 2, y]);
  return `<g opacity="0.92">${shp(wpts(pts, seed, 2), L.fog[1], { ink: 0 })}${shp(wpts(pts.map((p) => [x + (p[0] - x) * 0.7, y + (p[1] - y) * 0.94]), seed + 1, 2), mk(L.fog[0], L.fog[1], 0.4), { ink: 0 })}${shp(wpts(pts.map((p) => [x + (p[0] - x) * 0.4 - w * 0.04, y + (p[1] - y) * 0.88]), seed + 2, 2), L.fog[0], { ink: 0 })}</g>`;
}
// FOG HANDS (48): 3 tongues ending in 3-lobe hands wrap the cannon bones (pts = 3 {x,y}); tear 0..1: they tear into 6 wisps that fall behind at the ground speed
export function fogHands(pts, tear = 0, seed = 9, L = LIGHT.DK) {
  let s = "";
  pts.forEach((p, i) => { const x0 = p.x - 260 + tear * 90, hd = [p.x + tear * 140, p.y]; s += tongue(x0 - 160, p.y + 60 + i * 5, 300 - tear * 120, 70, seed + i, L.fog, { dir: 1, curl: 0.2, a: 0.9 });
    for (let j = -1; j <= 1; j++) s += blob(hd[0] + 8, hd[1] + j * 20, 20, 12, seed + i * 3 + j, L.fog[0], `opacity="${op(0.95 - tear * 0.6)}"`, 8, 0.1); });
  if (tear > 0) for (let i = 0; i < 6; i++) { const p = pts[i % 3]; s += tongue(p.x - tear * (260 + i * 60), p.y + 30 + i * 18, 130, 24, seed + 70 + i, L.fog, { dir: -1, a: 0.85 * (1 - tear * 0.5) }); }
  return s;
}
// ROADSIDE FLOWERS (11): alder twigs stuck in the verge every 1.1-1.6 m (seeded), each opening as the horse's chest (x chestX) passes, 0.4-0.8 s apart; 5 open in frame. open 0..1 = lead
export function roadsideFlowers(y, k, chestX, t = 0) {
  const sp = spaced(404, 2600, 1.1 * 100 * k * 0.5, 1.6 * 100 * k * 0.5, 0); let s = "";
  sp.xs.forEach((px, i) => { const x = wrap(px, 0, sp.P, 80); if (x > 1000) return; const o = clamp((chestX - x) / 200 + 0.2), h = 70 + hash(i * 3.1) * 30; s += ln([[x, y], [x + jit(i, 8), y - h * 0.6], [x + jit(i + 5, 14), y - h]], "#4a3a52", 5) + ln([[x, y - 20], [x + 26, y - 50]], "#4a3a52", 3) + (o > 0.05 ? bloom(x + jit(i + 5, 14), y - h - 8, 22 * o, i * 21) : ell(x + jit(i + 5, 14), y - h - 4, 5, 8, "#2e2a6a")); });
  return s;
}
// droplets off the horse (20 drops 6-10 px, falling from s = 0)
export const droplets = (x, y, s) => Array.from({ length: 20 }, (_, i) => { const t = Math.max(0, s - hash(i * 5.3) * 0.5), px = x + jit(i * 2.1, 130) + t * jit(i + 4, 60), py = y + t * 300 * (0.5 + hash(i)) + 0.5 * 600 * t * t - 90 * Math.sin(Math.min(1, t * 3)); return `<circle cx="${n(px)}" cy="${n(py)}" r="${n(3 + hash(i * 9) * 2)}" fill="#e8f4ff" opacity="${op(1 - t * 0.9)}"/>`; }).join("");

// ================================================================ PROPS (local cm, base y 0, up = -y; origin per the header)
const pk = (k, w = 2.6) => `stroke="${INK}" stroke-width="${n3(w / (k * ZK))}" stroke-linejoin="round" stroke-linecap="round"`;
const pp = (a, fill, k, extra = "") => `<path d="${D(a)}" fill="${fill}" ${pk(k)} ${extra}/>`;
const IRON = "#2a2440", IRON_LIT = "#e8a050";
// the saddle lantern, drawn at the hook (origin = ring top), flame state "on" | "lean" | "bead" | "out"
function lantern_(flame = "on", swing = 0, k = 1) {
  const out = flame === "out", lit = flame !== "out", pane = out ? "#2a2440" : "#ffb45a", kk = k || 1;
  let g = `<circle cx="0" cy="3" r="3.2" fill="none" stroke="${IRON}" stroke-width="1.8"/>` + pp([[-2.5, 6], [2.5, 6], [11, 15], [-11, 15]], IRON, kk) + pp([[-10, 15], [10, 15], [10, 32], [-10, 32]], IRON, kk) + pp([[-12, 32], [12, 32], [12, 34], [-12, 34]], IRON, kk);
  for (const [x0, x1] of [[-8, -1], [1, 8]]) g += `<rect x="${x0}" y="17.5" width="${x1 - x0}" height="12.5" fill="${pane}" stroke="${INK}" stroke-width="${n3(1.4)}"/>`;
  if (flame === "on" || flame === "lean") { const lean = flame === "lean" ? 15 : 0; g += `<g transform="rotate(${lean} 0 30)"><path d="M0,19 Q4,24 2.2,28.5 Q0,30.5 -2.2,28.5 Q-4,24 0,19 Z" fill="#ffd890"/><path d="M0,23 Q1.8,26 0.8,28.5 Q0,29.4 -0.8,28.5 Q-1.8,26 0,23 Z" fill="#fff0c0"/></g>`; }
  if (flame === "bead") g += `<circle cx="0" cy="27" r="2.2" fill="#6a8aff"/>`;
  if (lit) g += `<path d="M-10,15 L-10,32 M10,15 L10,32" stroke="${IRON_LIT}" stroke-width="1.2" fill="none"/>`;
  return `<g transform="rotate(${n(swing)})">${g}</g>`;
}
export const lantern = (x, y, k, st = {}) => P(x, y, k, lantern_(st.flame ?? "on", st.swing ?? 0, k));
// saddle + horn: origin = seat centre on the back. blanket #a3272f hangs both sides, saddle #5a2f1c, horn 12 u with a brass cap #d9a441, worn bare on top #8a5a3a
export const saddle = (x, y, k, st = {}) => P(x, y, k,
  (st.hornOnly ? "" : pp([[-38, 0], [38, 0], [42, 20], [34, 24], [-34, 24], [-42, 20]], "#a3272f", k) + ln([[-40, 18], [40, 18]], "#7a1a22", 2 / k) + pp([[-26, -2], [26, -2], [30, -9], [24, -13], [-18, -13], [-30, -8]], "#5a2f1c", k) + ln([[-22, -4], [22, -4]], "#3a1c10", 1.6 / k)) +
  pp([[18, -12], [22, -24], [28, -24], [30, -12]], "#5a2f1c", k) + pp([[19.5, -23], [20.5, -26], [29.5, -26], [29, -23]], "#8a5a3a", k) + pp([[21, -26], [22, -29], [27.5, -29], [28.5, -26]], "#d9a441", k));
// the gate: 2 leaves of 3 rails + one brace, 130 u high, two stone-capped posts (cap #8a86b0), latch bar; right leaf open into the yard (foreshortened), left shut; wattle fence either side. origin = ground, centre
export function gate(x, y, k, st = {}) {
  const Wd = "#7a5a4a", Ws = "#4a3040", ps = (x0) => pp([[x0 - 8, 0], [x0 + 8, 0], [x0 + 8, -138], [x0 - 8, -138]], Ws, k) + pp([[x0 - 11, -138], [x0 + 11, -138], [x0 + 9, -150], [x0 - 9, -150]], "#8a86b0", k);
  let s = "";
  for (const sg of [-1, 1]) { const x0 = sg * 215; s += pp([[x0 - sg * 10, -70], [x0 + sg * 160, -70], [x0 + sg * 160, 0], [x0 - sg * 10, 0]], mk(Ws, "#8a7aa8", 0.15), k, `opacity="0.95"`); for (let i = 0; i < 9; i++) s += ln([[x0 - sg * 10 + sg * i * 20, -68], [x0 - sg * 10 + sg * i * 20 + sg * 6, -4]], Wd, 3.2 / k, { op: 0.8 }); for (let j = 0; j < 3; j++) s += ln(wpts([[x0 - sg * 10, -14 - j * 22], [x0 + sg * 160, -14 - j * 22]], 20 + j, 3, k, false), Ws, 3 / k); }
  s += ps(-140) + ps(140);
  for (let j = 0; j < 3; j++) s += pp([[-132, -30 - j * 40], [0, -30 - j * 40], [0, -38 - j * 40], [-132, -38 - j * 40]], Wd, k);
  s += pp([[-132, -2], [-124, -2], [0, -126], [-8, -126]], Ws, k);   // brace
  s += pp([[-6, 0], [0, 0], [0, -130], [-6, -130]], Ws, k);
  if (st.open === 0) { for (let j = 0; j < 3; j++) s += pp([[0, -30 - j * 40], [132, -30 - j * 40], [132, -38 - j * 40], [0, -38 - j * 40]], Wd, k); }
  else for (let j = 0; j < 3; j++) s += pp([[134, -30 - j * 40], [160, -26 - j * 40 - 6], [160, -34 - j * 40 - 6], [134, -38 - j * 40]], Wd, k);
  s += pp([[-10, -72], [24, -72], [24, -78], [-10, -78]], "#4a3040", k);   // latch bar
  return P(x, y, k, s);
}
// the mother's hand lamp, 24 u: tin body, pierced cone top, ONE big horn window (honey), ring on top; origin = base; grip = the ring (0,-24)
export const motherLamp = (x, y, k, st = {}) => P(x, y, k,
  pp([[-7, 0], [7, 0], [8, -14], [-8, -14]], "#8a86a8", k) + `<rect x="-5" y="-12" width="10" height="9" fill="#ffb040" stroke="${INK}" stroke-width="${n3(1.2)}"/><rect x="-2.5" y="-10" width="5" height="5" fill="#fff0c0"/>` +
  pp([[-9, -14], [9, -14], [3, -21], [-3, -21]], "#a8a4c8", k) + [-5, -2, 1.5, 5].map((px, i) => `<circle cx="${px}" cy="${-16.4 - (i % 2) * 1.4}" r="0.7" fill="#2a2440"/>`).join("") + `<circle cx="0" cy="-22.6" r="2" fill="none" stroke="#6a668a" stroke-width="1.4"/>`);
const grp = (inner, x, y, k, rot) => P(x, y, k, inner, rot);
export const cross = (x, y, k, st = {}) => P(x, y, k, pp([[-4, 0], [4, 0], [4, -128], [-4, -128]], "#5a4a62", k) + pp([[-32, -96], [32, -96], [32, -106], [-32, -106]], "#5a4a62", k) + pp([[-24, -142], [0, -166], [24, -142]], "#4a3a52", k) + (st.missing === 0 ? "" : pp([[-4, -148], [4, -155], [4, -149], [-4, -142]], "#cfe6ff", k, `opacity="0.9"`)));
export const brushwood = (x, y, k) => P(x, y, k, [[-55, -22], [10, -22], [-25, -50]].map(([bx, by], i) => pp([[bx - 28, by + 22], [bx + 30, by + 22], [bx + 28, by - 4], [bx - 28, by - 6]], "#5a4a62", k) + [-18, -6, 6, 18].map((dx) => ln([[bx + dx, by + 20], [bx + dx + jit(i + dx, 6), by - 4]], "#8a7aa0", 2 / k)).join("") + ln([[bx - 28, by + 8], [bx + 28, by + 8]], "#8a4a2a", 3 / k)).join("") + pp([[22, 0], [92, 0], [90, -24], [24, -26]], "#4a3a52", k) + [30, 44, 58, 72, 84].map((dx) => ln([[dx, -2], [dx + 3, -24]], "#8a7aa0", 2 / k)).join(""));
export const log_ = (x, y, k) => P(x, y, k, pp(blobPts(0, -16, 105, 17, 12, 12, 0.04), "#4a3a58", k) + ell(104, -16, 13, 16, "#8a6a7a", `${pk(k)}`) + ell(104, -16, 6, 8, "#6a4a5a") + [-40, -8, 26, 60].map((dx, i) => `<path d="M${dx},${-30 + (i % 2) * 4} q10,-9 22,-2 q-4,8 -22,2 Z" fill="#d8c8a0" ${pk(k, 1.6)}/>`).join(""));
export { log_ as log };
export const hayRack = (x, y, k) => P(x, y, k, [-80, 80].map((dx) => ln([[dx, 0], [dx * 0.6, -150]], "#5a3a4a", 7 / k)).join("") + pp([[-70, -150], [70, -150], [90, -60], [-90, -60]], "#a89a6a", k) + [-70, -40, -10, 20, 50].map((dx, i) => ln([[dx, -148], [dx + jit(i, 14), -70]], "#d8c890", 3 / k)).join("") + pp([[-96, -62], [96, -62], [92, -48], [-92, -48]], "#5a3a4a", k) + [-50, 0, 50].map((dx, i) => ln([[dx, -60], [dx + jit(i + 3, 10), -20]], "#c0b078", 3 / k)).join(""));
export const railFence = (x, y, k) => P(x, y, k, [-120, 0, 120].map((dx) => pp([[dx - 5, 0], [dx + 5, 0], [dx + 4, -100], [dx - 4, -100]], "#4a3a58", k)).join("") + [-30, -58, -86].map((dy, i) => pp([[-126, dy], [126, dy - 6 + i * 3], [126, dy - 14 + i * 3], [-126, dy - 8]], "#6a5a74", k)).join(""));
export const boundaryStone = (x, y, k) => P(x, y, k, pp(wpts([[-22, 0], [22, 0], [20, -36], [10, -52], [-10, -52], [-20, -36]], 4, 2, k), "#8a86b0", k) + pp([[-22, 0], [-6, 0], [-8, -36], [-20, -36]], "#5a5688", k, `opacity="0.7"`) + ln([[-4, -40], [4, -22]], "#5a5688", 2 / k));
export const pollard = (x, y, k, st = {}) => { const sw = st.freeze ? 0 : Math.sin((st.t ?? 0) * TAU * 0.25) * 4; let s = pp(wpts([[-22, 0], [22, 0], [16, -70], [-16, -70]], 8, 2, k), "#5a5a7a", k) + pp(blobPts(0, -86, 30, 22, 9, 10, 0.12), "#4a4a68", k); for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.2, l = 60 + hash(i * 3 + (st.seed ?? 0)) * 50; s += ln([[(i - 4) * 5, -96], [Math.cos(a) * l * 0.5 + sw * 0.5, -96 + Math.sin(a) * l * 0.6], [Math.cos(a) * l * 0.9 + sw, -96 + Math.sin(a) * l * 0.5 + 20]], "#6a8a6a", 2.6 / k); } return P(x, y, k, s); };
export const footbridge = (x, y, k) => P(x, y, k, pp([[-90, 0], [-70, 0], [-70, -12], [-90, -10]], "#6a6a8a", k) + pp([[70, 0], [92, 0], [92, -10], [70, -12]], "#6a6a8a", k) + pp([[-96, -12], [96, -12], [96, -20], [-96, -20]], "#7a5a4a", k) + ln([[-90, -16], [90, -16]], "#4a3040", 1.6 / k));
export const withies = (x, y, k) => P(x, y, k, Array.from({ length: 11 }, (_, i) => ln([[(i - 5) * 4, 0], [(i - 5) * 6 + jit(i, 3), -120 - hash(i) * 14]], i % 2 ? "#a86a4a" : "#c08a5a", 3.2 / k)).join("") + pp([[-26, -40], [26, -40], [26, -34], [-26, -34]], "#5a3a2a", k));
export const eelTrap = (x, y, k) => P(x, y, k, pp([[-48, -6], [20, -22], [20, 2], [-48, 8]], "#9a7a5a", k) + [-34, -18, -2, 12].map((dx) => ln([[dx, -16 + dx * 0.2], [dx + 2, 2 - dx * 0.05]], "#5a3a2a", 2 / k)).join("") + [-8, 2].map((dy) => ln([[-46, dy], [18, dy - 14]], "#6a4a3a", 2 / k)).join("") + pp(blobPts(26, -10, 10, 14, 3, 8, 0.08), "#3a2a34", k));
export const reeds = (x, y, k) => P(x, y, k, Array.from({ length: 12 }, (_, i) => ln([[(i - 6) * 6, 0], [(i - 6) * 7 + jit(i, 8), -90 - hash(i * 3) * 50], [(i - 6) * 8 + jit(i + 9, 18), -130 - hash(i * 3) * 50]], "#5c6648", 3.4 / k)).join("") + [-12, 6].map((dx, i) => ell(dx, -108 - i * 14, 3, 12, "#3a3a34")).join(""));
export const fordPole = (x, y, k, st = {}) => { const t = st.t ?? 0; return P(x, y, k, pp([[-3.5, 0], [3.5, 0], [3, -140], [-3, -140]], "#6a4a5a", k) + pp([[-3.2, -62], [0, -57], [3.2, -62]], "#2a2440", k, `opacity="0.95"`) + ln([[3, -102], [8, -101]], "#2a2440", 2.4 / k) + (st.rag ? tongue_(10, -101, 38, 20, 7, t) : "")); };
const tongue_ = (x, y, len, h, seed, t) => `<g opacity="0.9"><path d="M${x},${y} q${len * 0.4},${-h * 0.6 + Math.sin(t * 5 + seed) * 4} ${len * 0.8},${h * 0.2 + Math.sin(t * 4) * 5} q${len * 0.18},${h * 0.5} -${len * 0.08},${h * 0.7} q-${len * 0.5},${-h * 0.1} -${len * 0.7},${-h * 0.3} Z" fill="#c8c8ff"/></g>`;
export const steppingStones = (x, y, k) => P(x, y, k, [[-70, 0, 26], [-10, -4, 22], [48, 2, 28]].map(([dx, dy, r], i) => ell(dx, dy, r, r * 0.4, "#6a6a9a", pk(k)) + ell(dx - 4, dy - 3, r * 0.6, r * 0.2, "#8a86b0")).join(""));
export const cartWheel = (x, y, k) => P(x, y, k, `<circle cx="0" cy="-40" r="42" fill="none" ${pk(k, 3)} stroke-width="${n3(11 / k)}" stroke="#5a3a4a"/><circle cx="0" cy="-40" r="42" fill="none" stroke="#7a5a6a" stroke-width="${n3(7 / k)}"/>` + Array.from({ length: 8 }, (_, i) => ln([[0, -40], [Math.cos(i * Math.PI / 4 + 0.3) * 38, -40 + Math.sin(i * Math.PI / 4 + 0.3) * 38]], "#5a3a4a", 4 / k)).join("") + `<circle cx="0" cy="-40" r="7" fill="#3a2840"/>`);
export const snag = (x, y, k, st = {}) => P(x, y, k, pp(wpts([[-12, 0], [12, 0], [7, -110], [2, -150], [-4, -118], [-9, -80]], 6, 2, k), "#3a2a4a", k) + ln([[6, -90], [40, -122]], "#3a2a4a", 6 / k) + ln([[-6, -70], [-34, -96]], "#3a2a4a", 5 / k) + (st.rag ? tongue_(40, -122, 60, 24, 4, st.t ?? 0) : ""));
export const woodpile = (x, y, k, st = {}) => P(x, y, k, pp([[-80, 0], [80, 0], [80, -64], [-80, -64]], "#3a2a40", k) + Array.from({ length: 24 }, (_, i) => { const r = i % 8, c = Math.floor(i / 8); return `<circle cx="${-70 + r * 20 + (c % 2) * 10}" cy="${-10 - c * 20}" r="9.4" fill="#a87a5a" stroke="${INK}" stroke-width="${n3(1.6 / k)}"/><circle cx="${-70 + r * 20 + (c % 2) * 10}" cy="${-10 - c * 20}" r="4" fill="#7a5a4a"/>`; }).join("") + pp([[96, 0], [130, 0], [128, -30], [98, -30]], "#5a3a4a", k) + (st.axe === 0 ? "" : ln([[112, -30], [128, -66]], "#7a5a4a", 4 / k) + pp([[120, -62], [138, -70], [136, -52], [124, -52]], "#8a86b0", k)));
export const well = (x, y, k) => P(x, y, k, pp(wpts([[-46, 0], [46, 0], [44, -52], [-44, -52]], 5, 2, k), "#8a86b0", k) + [-30, -10, 14, 30].map((dx, i) => ln([[dx, -2], [dx + 2, -50]], "#5a5688", 2 / k)).join("") + ln([[-40, -52], [-40, -120]], "#5a3a4a", 7 / k) + ln([[40, -52], [40, -120]], "#5a3a4a", 7 / k) + pp([[-50, -120], [50, -120], [0, -146]], "#6a4a5a", k) + ln([[-40, -100], [40, -100]], "#7a5a4a", 5 / k) + ln([[10, -100], [10, -78]], "#2a2440", 1.6 / k) + pp([[2, -78], [18, -78], [16, -58], [4, -58]], "#7a5a4a", k));
export const horseshoe = (x, y, k, st = {}) => P(x, y, k, `<path d="M-8,0 Q-12,-18 0,-20 Q12,-18 8,0" fill="none" stroke="${INK}" stroke-width="${n3(6.4 / k)}" stroke-linecap="round"/><path d="M-8,0 Q-12,-18 0,-20 Q12,-18 8,0" fill="none" stroke="${mk("#6a6a8a", "#cfe6ff", st.lit ?? 0)}" stroke-width="${n3(3.6 / k)}" stroke-linecap="round"/>`);
export const bench = (x, y, k) => P(x, y, k, pp([[-60, -40], [60, -40], [60, -46], [-60, -46]], "#7a5a4a", k) + [-50, 50].map((dx) => pp([[dx - 4, -40], [dx + 4, -40], [dx + 4, 0], [dx - 4, 0]], "#4a3040", k)).join(""));
export const kennel = (x, y, k) => P(x, y, k, pp([[-40, 0], [40, 0], [40, -44], [0, -66], [-40, -44]], "#5a3a4a", k) + pp([[-14, 0], [14, 0], [14, -30], [0, -38], [-14, -30]], "#120a2e", k) + ln([[14, -4], [40, -2], [58, -2], [74, -4]], "#6a6a8a", 2.4 / k) + ln([[58, -2], [58, -14]], "#6a6a8a", 2.4 / k));

// ================================================================ SETS
const FRAMED = (cam, back, ph, front, slots, extra = {}) => ({ svg: frame(cam, back + ph + front), layers: { back: frame(cam, back), front: frame(cam, front) }, slots, screen: Object.fromEntries(Object.entries(slots).map(([k, v]) => [k, v && typeof v === "object" && v.x != null ? camPt(cam, v) : v])), ...extra });
const phOn = (st) => (st.ph ?? 1) ? 1 : 0;
const begin = (cam, st, def) => { ZK = cam.z ?? 1; return dimmed(LIGHT[st.light ?? def]); };
const swingOf = (st, t) => st.swing ?? 12 * Math.sin(t * TAU * 2.5);
// current streaks: long thin wobbled strokes scrolling left (off px), in a band y0..y1
function streaks(L, y0, y1, seed, off, count = 22, o = {}) {
  const P1 = 2100; let s = "";
  for (let i = 0; i < count; i++) { const y = lerp(y0, y1, hash(seed + i * 3)), len = 90 + hash(seed + i * 5) * 170, x = wrap(hash(seed + i * 7) * P1, off, P1, -260), sc = 0.6 + 0.8 * (y - y0) / (y1 - y0); s += ln(wpts([[x, y], [x + len * sc, y + jit(seed + i, 3)]], seed + i, 1, 1, false), o.col ?? L.streak, (3 + hash(seed + i * 9) * 3) * sc, { op: 0.9 }); }
  return s;
}
const foam = (cx, cy, rx, seed) => blob(cx, cy, rx, rx * 0.28, seed, "#e8f4ff", "", 10, 0.12) + blob(cx, cy + 2, rx * 0.6, rx * 0.16, seed + 3, "#c8dcff", "", 8, 0.1);
// a willow (pollard): trunk base (x, yb) height h, knob head, whips swaying 0.25 Hz
function willow(L, x, yb, h, w, seed, t, o = {}) {
  const sw = o.freeze ? Math.sin(o.freezeAt ?? 0.3) : Math.sin(t * TAU * 0.25 + seed), tr = [[x - w / 2, yb], [x - w * 0.36, yb - h * 0.55], [x - w * 0.42, yb - h], [x + w * 0.42, yb - h], [x + w * 0.36, yb - h * 0.55], [x + w / 2, yb]];
  let s = shp(wpts(tr, seed, 2), L.tree[1], { ink: o.ink ?? 3 }) + shp(wpts([tr[0], tr[1], tr[2], [tr[2][0] + w * 0.36, tr[2][1]], [tr[1][0] + w * 0.3, tr[1][1]], [tr[0][0] + w * 0.34, yb]], seed + 3, 1.5), L.tree[0], { ink: 0 }) + ln([tr[0], tr[1], tr[2]], L.rim, o.ink === 2 ? 2.5 : 4);
  const hr = w * 0.62;
  s += shp(blobPts(x, yb - h - hr * 0.35, hr, hr * 0.7, seed + 5, 12, 0.1), L.tree[1], { ink: o.ink ?? 3 });
  const wh = o.whip ?? h * 0.55;
  for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + (i - 7.5) * 0.17 + jit(seed + i, 0.05), l = wh * (0.7 + hash(seed + i * 3) * 0.5), bx = x + (i - 7.5) * hr * 0.12, by = yb - h - hr * 0.7; s += ln([[bx, by], [bx + Math.cos(a) * l * 0.6 + sw * 6 * (l / wh), by + Math.sin(a) * l * 0.7], [bx + Math.cos(a) * l * 1.0 + sw * 14 * (l / wh) + (i - 7.5) * 4, by + Math.sin(a) * l * 0.55 + l * 0.35]], mk(L.bank[0], "#9aa8d0", 0.25), (o.ink === 2 ? 2.4 : 3.4)); }
  return s;
}
const ruts2 = (y0) => [y0 + 70, y0 + 150];

// the alder rows scroll between the mid (29 px/frame) and the far (11) parallax speeds
const woodOff = (off) => ({ a: off.mid, b: lerp(off.mid, off.far, 0.4), c: lerp(off.mid, off.far, 0.75), band: off.far });
// ---------------------------------------------------------------- SET 1: FOREST ROAD
export function forest(cam, t = 0, st = {}) {
  const L = begin(cam, st, "LF"), view = st.view ?? "side", ph = phOn(st), seedF = 100;
  const speed = st.speed ?? ((view === "side" || view === "wide") ? 8.8 : 0), off = gallopOffsets(speed, t), sw = swingOf(st, t);
  const lanternOn = (st.lantern ?? 1) && L.poolOn;
  let back = "", front = "", mid = "", slots = {};
  const sky = (hy, mx, my, mr = L.moonR) => skyBands(L, hy, 3) + stars(9, 26, hy * 0.7) + moonDisc(L, mx, my, mr);
  if (view === "side" || view === "wide") {
    const wide = view === "wide", hy = wide ? 1180 : 1150, gy = wide ? 1560 : 1500, rt = wide ? 1500 : 1440, k = wide ? 3.4 : 3.0, hx = wide ? 440 : 480;
    back += sky(hy, wide ? 300 : 320, wide ? 760 : 800);
    back += fogBank(L, wide ? 1130 : 1170, rt + 80, 21);
    back += alderWood(L, seedF, { yb: rt - 25, off: woodOff(off), far: { yb: rt - 90, ht: wide ? [250, 340] : [400, 540] } });
    back += tongue(-200 - (off.bank % 2000), rt - 60, 900, 120, 6, L.fog, { a: 0.8 });
    back += verge(L, rt - 40, 14, off.ground);
    const cx = wrap(900, off.mid, 2600, -150);
    if (wide) back += cross(cx, rt + 10, 2.4, {});
    back += road(L, rt, seedF + 90, { off: off.ground, ruts: ruts2(rt), lanternX: lanternOn ? 1 : null });
    if (lanternOn) back += lanternPool(L, hx + 70 * k + sw * 3, gy + 60, { seed: 31 });
    back += fogBand(L, gy - 10, 100, 55, { off: off.fog + off.bank, count: 6, a: 0.85, tones: L.fog });
    const hook = { x: hx + 70 * k, y: gy - 86 * k + 60 };
    slots = { horse: { x: hx, y: gy, k }, boy: { x: hx - 5 * k, y: gy - 253 * k, h: 110 * k }, father: { x: hx - 40 * k, y: gy - 239 * k, h: 110 * k }, king: wide ? { x: 830, y: 1180, h: 150 } : { x: 300, y: gy, h: 230 * k }, lantern: hook, chest: { x: hx + 70 * k }, cross: { x: cx, y: rt + 10 } };
    mid = (ph ? phKing(slots.king.x, slots.king.y, slots.king.h) + phHorse(hx, gy, k) : "") + (lanternOn ? lantern(hook.x, hook.y, wide ? 4.4 : 3.8, { swing: sw }) : "");
    front += alder(L, wrap(2000, off.near, 7830, -400), 1800, 3000, 190, seedF + 77);
    front += fogBand(L, 1640, 90, 66, { off: off.ground, count: 3, a: 0.88 });
    return FRAMED(cam, back, mid, front, slots);
  }
  if (view === "roadside" || view === "verge") {
    const hy = view === "verge" ? 1000 : 1130, rt = view === "verge" ? 1380 : 1440;
    back += sky(hy, view === "verge" ? 250 : 300, 700) + fogBank(L, hy + 30, rt + 60, 22);
    back += alderWood(L, seedF + 3, { yb: rt - 25, off: {}, far: { yb: rt - 80, ht: [380, 520] } });
    back += `<g transform="rotate(${view === "verge" ? -3 : -6} 540 1600)">` + verge(L, rt - 40, 17, 0) + road(L, rt, seedF + 95, { ruts: ruts2(rt), lanternX: 1 }) + `</g>`;
    if (view === "roadside") {
      back += tongue(60, 1330, 560, 260, 91, L.fog, { a: 0.95 }) + goldCarousel(300, 1250, t, { L, wrist: { x: 700, y: 1380 }, prog: st.gold ?? 0 });
      slots = { horse: { x: 800, y: 1560, k: 2.4 }, boy: { x: 780, y: 1000, h: 250 }, carousel: { x: 300, y: 1250, w: 360 }, wrist: { x: 700, y: 1380 } };
      mid = ph ? phHorse(800, 1560, 2.4) : ""; if (lanternOn) back += lanternPool(L, 940, 1610, { seed: 32 });
    } else {
      back += tongue(-100, 1470, 700, 140, 92, L.fog, { a: 0.9 }) + roadsideFlowers(1470, 3, st.chestX ?? 640, t);
      slots = { horse: { x: 940, y: 1560, k: 3 }, chest: { x: st.chestX ?? 640 } };
      mid = ph ? phHorse(940, 1560, 3) : ""; if (lanternOn) back += lanternPool(L, 960, 1585, { seed: 33 });
    }
    front += fogBand(L, 1700, 90, 67, { count: 3, a: 0.88 });
    return FRAMED(cam, back, mid, front, slots);
  }
  if (view === "lowfront") {
    const vy = 1100; back += sky(vy, 780, 640, 90) + fogBank(L, vy - 30, vy + 160, 23);
    back += shp(rectp(-100, vy + 120, W + 200, H), mk(L.ground, "#1a1040", 0.1), { ink: 0 }) + shp([[540, vy], [-420, H + 20], [1500, H + 20]], L.road[0], { ink: 0 }) + shp([[540, vy], [-120, H + 20], [1200, H + 20]], L.road[1], { ink: 0, op: 0.6 });
    [-1, 1].forEach((sg) => { for (const f of [0.18, 0.3]) back += ln([[540, vy + 8], [540 + sg * f * 2600, H + 40]], L.rut, 10 + f * 30); });
    back += alderWood(L, seedF + 7, { yb: vy + 60, off: {}, hs: 0.35, w: 0.5, far: { yb: vy + 40, ht: [200, 330] } });
    for (let i = 9; i >= 2; i--) for (const sg of [-1, 1]) { const Z = 2.2 * 1.45 ** i + hash(i * 3 + sg) * 0.6, f = 1100, sx = 540 + sg * (1.7 + hash(i * 7 + sg) * 0.9) * f / Z, yb = vy + 900 / Z, w = Math.max(14, Math.min(60, 0.5 * f / Z)); back += alder(L, sx, yb, clamp(w * 22 / 1300) * 1300 + 120, w, i * 13 + sg + 400, { far: i > 6, ink: i > 6 ? 0 : 3 }); }
    back += fogBand(L, 1440, 180, 57, { count: 5, a: 0.8 });
    slots = { horse: { x: 540, y: 1750, h: 900 + 400 * clamp(t / 2) } };
    mid = ph ? `<g opacity="0.5">${sk([[540, 1740], [540, 1100]], 380)}${dsc(540, 960, 150)}${sk([[430, 1780], [430, 1400]], 90)}${sk([[650, 1780], [650, 1400]], 90)}</g>` : "";
    front += fogBand(L, 1780, 120, 68, { count: 4, a: 0.9 });
    return FRAMED(cam, back, mid, front, slots);
  }
  // ground views: hooves (45) and legs (48): the camera sits on the road
  const hy = view === "hooves" ? 1000 : 1120, rt = view === "hooves" ? 1180 : 1300;
  back += sky(hy, 760, 560, 90) + fogBank(L, hy - 20, rt + 40, 24) + alderWood(L, seedF + 12, { yb: rt - 15, off: {}, far: { yb: rt - 60, ht: [320, 460] } });
  back += verge(L, rt - 30, 19, 0) + road(L, rt, seedF + 96, { ruts: [rt + 200, rt + 420], puddles: 0 });
  [[300, rt + 190, 190], [820, rt + 410, 230], [620, rt + 130, 110]].forEach(([x, y, r], i) => { back += blob(x, y, r, r * 0.17, 70 + i, L.puddle, ik(2), 12, 0.07) + ell(x - r * 0.3, y - 2, r * 0.3, r * 0.05, L.moon) + (L.poolOn ? ell(x + r * 0.25, y + 3, r * 0.25, r * 0.04, L.pool) : ""); });
  back += [0, 1, 2, 3, 4, 5].map((i) => stone(100 + i * 170 + jit(i, 40), rt + 80 + hash(i * 3) * 600, 16 + hash(i) * 14, mk(L.road[0], L.moon, 0.3), 50 + i)).join("") + fogBand(L, rt + 30, 160, 58, { count: 5, a: 0.85 });
  const hoofY = view === "hooves" ? 1560 : 1700;
  slots = view === "hooves" ? { hooves: [{ x: 300, y: hoofY }, { x: 520, y: hoofY + 30 }, { x: 760, y: hoofY }, { x: 940, y: hoofY + 24 }], horse: { x: 620, y: hoofY, k: 6 } } : { hooves: [{ x: 220, y: hoofY }, { x: 450, y: hoofY + 30 }, { x: 700, y: hoofY }, { x: 900, y: hoofY + 30 }], cannons: [{ x: 220, y: 1300 }, { x: 560, y: 1300 }, { x: 900, y: 1300 }] };
  mid = ph ? `<g opacity="0.5">${slots.hooves.map((h) => sk([[h.x, h.y], [h.x + 8, h.y - (view === "hooves" ? 420 : 560)]], 52)).join("")}${view === "legs" ? sk([[100, 900], [1000, 880]], 160) : ""}</g>` : "";
  if (view === "legs" && st.hands) mid += fogHands(slots.cannons, st.tear ?? 0, 9, L);
  front += fogBand(L, 1800, 100, 69, { count: 3, a: 0.88 });
  return FRAMED(cam, back, mid, front, slots);
}

// ---------------------------------------------------------------- SET 2: RIDING-CLOSE RIG
const PLATE_LIGHT = { "P-FOREST": "LF", "P-MEADOW": "MM", "P-WILLOW": "WF", "P-FORD": "FD", "P-DARK": "DK" };
// a plate: a 3-tone simplification of its place set (sky tone, trunk tone, fog tone) scrolling at the plate's depth
export function plate(name, t = 0, speed = 8.8) {
  const L = LIGHT[PLATE_LIGHT[name]], off = gallopOffsets(speed, t).mid * 1.6;
  let s = shp(rectp(-100, -100, W + 200, H + 200), L.sky[2], { ink: 0 }) + skyBands(L, 1250, 3);
  if (name === "P-WILLOW") s += shp([...waveY(1150, 5, 24), [W + 100, H + 100], [-100, H + 100]], L.bank[1], { ink: 0 });
  const trunks = name === "P-MEADOW" || name === "P-FORD" ? 3 : 5, pShade = mk(L.tree[1], L.sky[1], 0.2), pLit = mk(L.tree[0], L.sky[2], 0.3);
  if (name === "P-FOREST") s += alderWood(L, 600, { yb: 1330, off: { a: off, b: off * 0.8, c: off * 0.6, band: off * 0.3 }, hs: 0.95, far: { yb: 1260, ht: [330, 450] }, shade: pShade, lit: pLit, ink0: true });
  else s += trunkRow(L, 600 + name.length, { count: trunks, P: 2000, off, w: name === "P-FORD" ? [60, 120] : [110, 220], yb: 1700, yt: -80, ybj: 40, lean: 8, ink: 0, shade: pShade, lit: pLit }).replace(/stroke="#1a1328"/g, `stroke="${mk(L.tree[1], "#000000", 0.2)}"`);
  s += moonDisc(L, 220, 560, 90);
  const PF = { ...L, fog: [mk(L.fog[0], L.fog[1], 0.5), L.fog[1]] }; s += fogBank(PF, 1250, 1920, 7, { a: 1 }) + tongue(-300 - off % 2000, 1500, 1100, 230, 3, PF.fog, { a: 0.9 }) + tongue(500 + (-off * 1.3) % 2200, 1680, 900, 190, 4, PF.fog, { a: 0.9 });
  if (name === "P-FORD") s += streaks(L, 1450, 1900, 3, off * 2.2, 14);
  return s;
}
export function rig(cam, t = 0, st = {}) {
  const uc = st.uc ?? 0, name = st.plate ?? "P-FOREST", ph = phOn(st);
  if (uc) return underCloak(cam, t, { ...st, uc });
  ZK = cam.z ?? 1; const L = LIGHT[PLATE_LIGHT[name]], bob = (st.bob ?? 1) ? 6 * 3 * Math.sin(t * TAU * 2.5) : 0, k = 3;
  let back = plate(name, t, st.speed ?? 8.8), mid = "";
  const slots = { boy: { x: 400, y: 1050 + bob, h: 330 }, father: { x: 640, y: 1000 + bob, h: 360 }, king: { x: 150, y: 1500, h: 900 }, fist: { x: 470, y: 1330 + bob, r: 90 }, lantern: { x: 930, y: 1500 + bob }, horn: { x: 540, y: 1520 + bob } };
  if (st.props ?? 1) {
    if (st.hornZoom) mid += saddle(540, 1700, 15, { hornOnly: 1 });
    else {
      back += shp([...waveY(1690, 9, 10), [W + 100, H + 50], [-100, H + 50]], mk(L.ground, "#1a1040", 0.2), { ink: 0 }) + lanternPool(L, 930, 1745, { seed: 41, sq: 0.3 });
      mid += saddle(540, 1620 + bob, k) + lantern(930, 1500 + bob, 6.5, { swing: swingOf(st, t) * 0.5, flame: L.poolOn ? "on" : "out" }) + ln([[300, 1450 + bob], [470, 1540 + bob], [520, 1600 + bob]], "#3a1c10", 5);
    }
  }
  if (ph) mid = phHead(slots.boy.x, slots.boy.y, 100) + phHead(slots.father.x, slots.father.y, 110) + phKing(slots.king.x, slots.king.y, slots.king.h) + mid;
  return FRAMED(cam, back, mid, "", slots);
}
// UNDER THE CLOAK: a tent of ochre lining 600-900 px, the gap a vertical slit at screen-left (moon / fog), the face or fist at y 900-1200
function underCloak(cam, t, st) {
  const L = LIGHT[st.uc === 15 ? "UC15" : "UC6"], ph = phOn(st); ZK = cam.z ?? 1;
  const tent = [[20, 1920], [60, 880], [250, 520], [540, 430], [830, 520], [1020, 880], [1060, 1920]], inner = tent.map((p) => [540 + (p[0] - 540) * 0.84, 480 + (p[1] - 480) * 0.93]);
  let s = shp(rectp(-100, -100, W + 200, H + 200), st.uc === 15 ? "#2a2470" : "#2e2476", { ink: 0 });
  s += shp(wpts(tent, 5, 3), L.lining[1], { ink: 3 });
  s += shp(wpts(inner, 6, 3), L.lining[0], { ink: 0 });
  s += shp(wpts([[540, 430], [830, 520], [1020, 880], [1060, 1920], [860, 1920], [820, 960], [680, 560]], 8, 3), mk(L.lining[0], L.lining[1], 0.55), { ink: 0 });
  s += shp(wpts([[250, 520], [300, 520], [330, 1500], [270, 1500]], 7, 2), L.fog[1], { ink: 3 }) + shp(wpts([[262, 540], [292, 540], [312, 1480], [276, 1480]], 9, 2), L.fog[0], { ink: 0 }) + ell(272, 700, 14, 80, "#e8eeff");
  s += ln(wpts([[130, 1100], [200, 1020], [250, 700]], 4, 3, 1, false), "#7a4a3a", 6, { op: 0.6 }) + ln(wpts([[880, 1300], [900, 1000], [830, 760]], 14, 3, 1, false), mk(L.lining[1], "#000000", 0.2), 6, { op: 0.6 });
  if (st.uc === 6) s += rings(285, 1050, 230, L.slit, 0.5, { sq: 1.8, seed: 3, steps: 5 });
  const fy = 1050, slots = { face: { x: 600, y: fy, r: 170 }, fist: { x: 560, y: fy + 20, r: 200 }, slit: { x: 285, y: 1000 } };
  if (ph) s += st.uc === 15 ? `<g opacity="0.5">${sk([[500, 1250], [560, 1060]], 230)}</g>` : phHead(slots.face.x, slots.face.y, 150);
  if (st.uc === 15) s += fistGlow(560, 1050, 14, 1);
  return FRAMED(cam, s, "", "", slots);
}

// ---------------------------------------------------------------- SET 3: MOONLIT STRETCH (meadow terrace)
const grassTips = (L, y0, y1, seed, t, cnt = 70, x0 = -50, x1 = 1130) => Array.from({ length: cnt }, (_, i) => { const x = lerp(x0, x1, hash(seed + i * 3)), y = lerp(y0, y1, hash(seed + i * 7 + 1)), h = 12 + (y - y0) / (y1 - y0) * 26, sw = Math.sin(t * 1.6 + i) * 3; return ln([[x, y], [x + sw + jit(seed + i, 3), y - h]], L.grass[1], 3.4) + ell(x + sw + jit(seed + i, 3), y - h, 2.4, 2.4, L.frost); }).join("");
export function meadow(cam, t = 0, st = {}) {
  const L = begin(cam, st, "MM"), view = st.view ?? "track", ph = phOn(st); let back = "", mid = "", slots = {};
  const dark = { ...L, tree: ["#2e2a6a", "#25205a"] };
  const wood = (y, seed) => Array.from({ length: 22 }, (_, i) => { const x = i * 52 + jit(seed + i, 14), top = y - 70 - hash(seed + i) * 50; return trunk(dark, x, y + 30, top, 16, 11, seed + i, { far: true, ink: 2 }) + crown(dark, x, top, 34, seed + i * 3, { w: 4 }); }).join("");
  if (view === "track") {
    const hy = 1050, gy = 1520, hx = 460, k = 3.4;
    back += skyBands(L, hy, 3) + stars(9, 30, 700) + moonDisc(L, 230, 360, L.moonR);
    back += shp([...waveY(hy + 60, 11, 10), [W + 100, 1300], [-100, 1300]], "#25205a", { ink: 0 }) + wood(hy + 50, 61) + fogBank(L, hy + 80, 1300, 25, { a: 1 });
    back += shp([[-100, 1200], [200, 1250], [620, 1420], [900, 1500], [W + 100, 1500], [W + 100, H + 50], [-100, H + 50]], L.grass[0], { ink: 2 }) + shp([[-100, 1500], [300, 1450], [620, 1520], [900, 1540], [W + 100, 1520], [W + 100, H + 50], [-100, H + 50]], L.grass[1], { ink: 0, op: 0.8 });
    back += grassTips(L, 1320, 1700, 4, t, 80, -50, 700);
    for (let i = 0; i < 11; i++) back += willow(L, 80 + i * 78, 1300 + i * 4, 60, 22, i * 5 + 1, t, { ink: 2, whip: 55 });
    back += trunkRow(L, 120, { count: 3, P: 600, off: 0, w: [40, 70], yb: 1440, min: -40, yt: -80, lean: 4 });
    back += tongue(-60, 1500, 420, 180, 44, ["#b9b4f0", "#8a84d8"], { a: 0.95 });
    back += shp([[100, H + 50], [700, 1500], [W + 100, 1500], [W + 100, H + 50]], L.road[0], { ink: 3 }) + shp([[400, H + 50], [840, 1640], [W + 100, 1640], [W + 100, H + 50]], L.road[1], { ink: 0 }) + ln([[480, H], [800, 1560], [W + 80, 1560]], L.rut, 10) + ln([[620, H], [900, 1620], [W + 80, 1630]], L.rut, 10);
    back += railFence(960, 1500, 1.9) + hayRack(150, 1260, 1.1) + boundaryStone(1000, 1620, 3.2) + pollard(560, 1330, 1.5, { t, seed: 3 });
    back += lanternPool(L, hx + 70 * k + swingOf(st, t) * 3, gy + 70, { seed: 34 });
    back += fogBand(L, gy + 20, 70, 59, { count: 4, a: 0.8, off: t * 40 });
    slots = { horse: { x: hx, y: gy, k }, boy: { x: hx - 5 * k, y: gy - 253 * k, h: 110 * k }, father: { x: hx - 40 * k, y: gy - 239 * k, h: 110 * k }, king: { x: hx - 330, y: gy, h: 230 * k }, lantern: { x: hx + 70 * k, y: gy - 86 * k + 60 }, fogLive: { x: 130, y: 1480 }, steam: { x: hx + 150 * k, y: gy - 150 * k } };
    mid = (ph ? phKing(slots.king.x, slots.king.y, slots.king.h) + phHorse(hx, gy, k) : "") + (L.poolOn ? lantern(slots.lantern.x, slots.lantern.y, 3.8, { swing: swingOf(st, t) }) : "");
    return FRAMED(cam, back, mid, "", slots);
  }
  if (view === "shoulder") {
    const hy = 1000; back += skyBands(L, hy, 3) + stars(9, 34, 700) + moonDisc(L, 760, 400, L.moonR);
    back += shp([...waveY(1080, 7, 12), [W + 100, 1250], [-100, 1250]], "#25205a", { ink: 0 }) + wood(1090, 71);
    back += fogBank(L, 1130, 1380, 27) + shp([...waveY(1300, 8, 10), [W + 100, H + 50], [-100, H + 50]], L.grass[0], { ink: 2 }) + shp([...waveY(1520, 9, 14), [W + 100, H + 50], [-100, H + 50]], L.grass[1], { ink: 0 });
    const riv = Array.from({ length: 14 }, (_, i) => [-80 + i * 100, 1210 + Math.sin(i * 0.7 + 0.5) * 32]), thick = riv.map((p, i) => 14 + 8 * (1 + Math.sin(i * 1.3)));
    back += shp([...riv.map((p, i) => [p[0], p[1] - thick[i] / 2]), ...riv.map((p, i) => [p[0], p[1] + thick[i] / 2]).reverse()], "#9fb8f0", { ink: 0 }) + ln(riv.map((p) => [p[0], p[1] - 2]), "#dfe8ff", 8);
    back += grassTips(L, 1340, 1800, 5, t, 70);
    if (st.window ?? 1) back += farWindow(430, 1150);
    slots = { shoulder: { x: 860, y: 1500 }, arm: { x: 780, y: 1250 }, window: { x: 430, y: 1150 } };
    mid = ph ? `<g opacity="0.5">${sk([[1050, 1920], [930, 1500], [780, 1250], [680, 1100]], 150)}${sk([[700, 1000], [880, 1060]], 120)}</g>` : "";
    return FRAMED(cam, back, mid, "", slots);
  }
  // reverse (25): over the riders' backs, road downhill to the vanishing point (540, 1180)
  const vy = 1180; back += skyBands(L, vy, 3) + stars(9, 30, 800) + moonDisc(L, 200, 520, L.moonR) + shp([...waveY(vy - 10, 7, 10), [W + 100, vy + 120], [-100, vy + 120]], "#25205a", { ink: 0 }) + wood(vy - 2, 81);
  back += fogBank(L, vy + 10, vy + 160, 28) + shp([[-100, vy + 60], [W + 100, vy + 60], [W + 100, H + 50], [-100, H + 50]], L.grass[0], { ink: 0 }) + grassTips(L, vy + 80, 1800, 6, t, 90);
  const rv = Array.from({ length: 12 }, (_, i) => [-100 + i * 100, vy + 40 + Math.sin(i * 0.8) * 8]);
  back += ln(rv, "#dfe8ff", 22) + ln(rv, "#9fb8f0", 6);
  back += shp([[540, vy + 20], [-120, H + 30], [1200, H + 30]], L.road[0], { ink: 3 }) + shp([[540, vy + 20], [160, H + 30], [840, H + 30]], L.road[1], { ink: 0, op: 0.6 }) + ln([[540, vy + 30], [320, H]], L.rut, 12) + ln([[540, vy + 30], [760, H]], L.rut, 12);
  for (let i = 0; i < 6; i++) { const f = 1 / (1 + i * 0.7), x = 540 - (140 + 360 * f), y = vy + 30 + (H - vy - 30) * f ** 1.1 * 0.8; back += railFence(x, y, 1.9 * f); }
  const kx = 640, ky = 1520; back += tongue(300 - (t * 90) % 800, 1380, 800, 260, 31, L.fog, { a: 0.95 }) + tongue(100 - (t * 160) % 900, 1560, 900, 220, 32, L.fog, { a: 0.95 }) + lanternPool(L, 380, 1700, { seed: 35 });
  slots = { horse: { x: 540, y: 1860, k: 4.2, back: 1 }, king: { x: kx, y: ky, h: 460 }, river: { x: 540, y: vy + 40 } };
  back += fogCrown(kx, ky + 6, 320, 0, 4, L);
  mid = ph ? phKing(kx, ky, 460) + `<g opacity="0.5">${sk([[540, 1900], [540, 1560]], 320)}${dsc(480, 1330, 80)}${dsc(600, 1330, 90)}${sk([[480, 1420], [480, 1600]], 110)}${sk([[600, 1420], [600, 1600]], 130)}</g>` : "";
  return FRAMED(cam, back, mid, "", slots);
}

// ---------------------------------------------------------------- SET 4: WILLOWS BY THE STREAM
export function willows(cam, t = 0, st = {}) {
  const L = begin(cam, st, "WF"), view = st.view ?? "low", ph = phOn(st), tt = st.freeze ? (st.freezeAt ?? 1.3) : t, wo = { freeze: st.freeze, freezeAt: 1.3 };
  let back = "", mid = "", front = "", slots = {};
  const stream = (y0, y1, seed) => shp([...waveY(y0, seed, 6), [W + 100, y1], [-100, y1]], L.stream, { ink: 0 }) + Array.from({ length: 26 }, (_, i) => ln([[hash(seed + i * 3) * W, lerp(y0 + 6, y1 - 6, hash(seed + i * 7))], [hash(seed + i * 3) * W + 24 + hash(seed + i) * 40, lerp(y0 + 6, y1 - 6, hash(seed + i * 7))]], L.glint, 3.4, { op: 0.6 + 0.4 * Math.sin(t * 5 + i) ** 2 })).join("");
  const fogRise = (y, seed, n1 = 6) => Array.from({ length: n1 }, (_, i) => tongue(hash(seed + i * 3) * 1200 - 250, y - ((t * 40 + i * 120) % 360) * (i % 2 ? 0.7 : 1) + 60, 300 + hash(seed + i) * 400, 150, seed + i, L.fog, { dir: i % 2 ? -1 : 1, a: 0.7 + 0.15 * (i % 2) })).join("");
  if (view === "low") {
    const gy = 1640; back += skyBands(L, 1100, 3) + stars(9, 20, 700) + moonDisc(L, 220, 620, 110);
    back += fogBank(L, 1150, 1500, 29) + stream(1330, 1420, 5);
    back += shp([...waveY(1440, 4, 10), [W + 100, gy - 10], [-100, gy - 10]], L.bank[0], { ink: 2 }) + shp([[-100, 1570], ...waveY(1570, 6, 8), [W + 100, H + 50], [-100, H + 50]], L.bank[1], { ink: 0 });
    for (let i = 0; i < 6; i++) back += willow(L, 60 + i * 215 + jit(i, 25), 1500 + jit(i + 3, 8), 330 - (i % 2) * 40, 92, i * 11 + 2, tt, wo);
    back += fogRise(1500, 17) + reeds(900, 1560, 2.6) + shp([...waveY(gy, 7, 6), [W + 100, H + 50], [-100, H + 50]], L.road[0], { ink: 3 }) + shp([[-100, 1780], [W + 100, 1790], [W + 100, H + 50], [-100, H + 50]], L.road[1], { ink: 0 }) + ln(waveY(1720, 8, 5), L.rut, 12);
    back += lanternPool(L, 700, 1735, { seed: 36 });
    slots = { riders: { x: 620, y: gy, k: 2.0 }, bankTop: { y: 1500 } };
    mid = ph ? phHorse(620, gy + 20, 2.0) : "";
    front += fogBand(L, 1800, 110, 71, { count: 3, a: 0.85, off: t * 30 });
    return FRAMED(cam, back, mid, front, slots);
  }
  if (view === "bank" || view === "lane") {
    const top = view === "bank" ? 1450 : 1300; back += skyBands(L, 1050, 3) + stars(9, 24, 600) + moonDisc(L, 230, 480, 110);
    back += fogBank(L, 1100, 1360, 29) + stream(1250, 1330, 9);
    for (let i = 0; i < 5; i++) back += willow(L, 100 + i * 250 + jit(i, 30), top - 40 + jit(i + 3, 10), 200, 62, i * 7 + 3, tt, { ...wo, ink: 2, whip: 150 });
    back += reeds(950, top + 30, 2.4) + shp([...waveY(top, 4, 8), [W + 100, H + 50], [-100, H + 50]], L.bank[0], { ink: 3 }) + shp([[-100, top + 260], ...waveY(top + 260, 6, 8), [W + 100, H + 50], [-100, H + 50]], L.bank[1], { ink: 0 });
    back += fogRise(top, 19, 5) + withies(960, top + 120, 2.2) + eelTrap(130, top + 40, 2.6) + footbridge(540, top + 20, 2.4);
    back += lanternPool(L, 600, 1800, { seed: 37 });
    slots = view === "bank" ? { girls: [{ x: 300, y: top, h: 1280 }, { x: 760, y: top, h: 980 }, { x: 1040, y: top, h: 800 }] } : { bankTop: { y: top }, armsFrom: { x: 200, y: top - 200 } };
    mid = ph && view === "bank" ? slots.girls.map((g) => phPerson(g.x, g.y + 330, g.h)).join("") : "";
    front += fogBand(L, 1820, 100, 72, { count: 3, a: 0.85 });
    return FRAMED(cam, back, mid, front, slots);
  }
  if (view === "wide") {
    const gy = 1580; back += skyBands(L, 1120, 3) + stars(9, 20, 700) + moonDisc(L, 800, 560, 110) + fogBank(L, 1150, 1480, 30) + stream(1340, 1420, 11);
    back += shp([[-100, 1400], [W + 100, 1470], [W + 100, H + 50], [-100, H + 50]], L.bank[0], { ink: 2 });
    for (let i = 10; i >= 0; i--) { const f = 1 / (1 + i * 0.28), x = 220 + (1 - f) * 700 + (10 - i) * 20, yb = 1440 + f * 110; back += willow(L, x, yb, 300 * f, 85 * f, i * 5, tt, { ...wo, ink: f < 0.5 ? 2 : 3, whip: 190 * f }); }
    back += shp([[-100, gy], ...waveY(gy, 5, 6).slice(1), [W + 100, H + 50], [-100, H + 50]], L.road[0], { ink: 3 }) + ln(waveY(gy + 90, 8, 5), L.rut, 12) + fogRise(1450, 23, 6);
    back += lanternPool(L, 780, 1710, { seed: 38 });
    slots = { horse: { x: 760, y: gy + 40, k: 2.6 }, bankTop: { y: 1450 } };
    mid = ph ? phHorse(760, gy + 40, 2.6) : "";
    return FRAMED(cam, back, mid, "", slots);
  }
  // trunk (27): the near trunk 1280 px at screen-left x 40-560, its bark face in a moon patch #b9cdf0 with rim #cfe6ff
  back += skyBands(L, 1050, 3) + stars(9, 24, 600) + moonDisc(L, 840, 420, 110) + fogBank(L, 1100, 1450, 31) + stream(1300, 1400, 12);
  for (let i = 0; i < 4; i++) back += willow(L, 640 + i * 190, 1520, 190, 50, i * 9 + 4, tt, { ...wo, ink: 2, whip: 130 });
  back += shp([...waveY(1520, 4, 8), [W + 100, H + 50], [-100, H + 50]], L.bank[0], { ink: 3 }) + shp([[-100, 1700], ...waveY(1700, 6, 8), [W + 100, H + 50], [-100, H + 50]], L.bank[1], { ink: 0 });
  if (ph) back += phHorse(780, 1600, 1.9);
  const tb = 1760, tt0 = 480, outline = [[40, tb], [90, 1200], [60, 850], [110, tt0 + 140], [180, tt0 + 10], [440, tt0], [520, tt0 + 150], [540, 900], [510, 1250], [560, tb]];
  back += shp(wpts(outline, 15, 3), L.tree[1], { ink: 3 }) + shp(wpts([[40, tb], [90, 1200], [60, 850], [110, tt0 + 140], [180, tt0 + 10], [250, tt0 + 6], [220, 900], [240, 1250], [260, tb]], 16, 2), L.tree[0], { ink: 0 }) + ln(wpts([[40, tb], [90, 1200], [60, 850], [110, tt0 + 140]], 17, 2, 1, false), L.rim, 5);
  back += [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ln([[160 + i * 38 + jit(i, 10), 620 + jit(i + 4, 60)], [150 + i * 40 + jit(i + 9, 14), 1500 + jit(i + 2, 100)]], L.tree[1], 4, { op: 0.8 })).join("");
  back += moonPatch([[200, 760], [430, 740], [470, 1050], [380, 1290], [230, 1200], [190, 960]], { seed: 21 }) + shp(wpts(blobPts(470, 1110, 30, 56, 9, 8, 0.1), 3, 1), mk(L.tree[1], "#000000", 0.2), { ink: 2 });
  front += fogBand(L, 1840, 100, 73, { count: 2, a: 0.8 });
  slots = { riders: { x: 780, y: 1600, k: 1.9 }, trunk: { x: 300, y: tb, h: 1280 } };
  return FRAMED(cam, back, "", front, slots);
}

// ---------------------------------------------------------------- SET 5: THE FORD
export function ford(cam, t = 0, st = {}) {
  const view = st.view ?? "overBacks", L = begin(cam, st, view === "farBank" ? "DK" : "FD"), ph = phOn(st), cur = (st.speed ?? 260) * t;
  let back = "", mid = "", front = "", slots = {};
  const farWood = (y, seed) => shp([...waveY(y, seed, 18), [W + 100, y + 400], [-100, y + 400]], mk(L.tree[1], L.sky[2], 0.12), { ink: 0 }) + trunkRow(L, seed + 3, { far: true, count: 12, P: 1500, off: 0, w: [22, 40], yb: y + 40, yt: y - 220, ybj: 12, lean: 3 }) + Array.from({ length: 12 }, (_, i) => crown(L, ((i + 0.3 + hash(seed + 3 + i * 3) * 0.4) / 12 * 1500 + 1300) % 1500 - 200, y - 190 + jit(i, 20), 50, seed + i, { w: 5 })).join("");
  const water = (y0, seed) => shp([...waveY(y0, seed, 5), [W + 100, H + 50], [-100, H + 50]], L.water, { ink: 0 }) + streaks(L, y0 + 30, H - 20, seed, cur, 30) + Array.from({ length: 24 }, (_, i) => `<circle cx="${n(hash(seed + i * 5) * W)}" cy="${n(lerp(y0 + 20, H, hash(seed + i * 11)))}" r="${n(2 + hash(seed + i) * 2.6)}" fill="${L.glint}" opacity="${op(0.5 + 0.5 * Math.sin(t * 6 + i * 2) ** 2)}"/>`).join("");
  const sky = (hy) => skyBands(L, hy, 3) + stars(9, 22, 700) + moonDisc(L, 240, hy - 380, 110);
  if (view === "overBacks") {
    back += sky(1000) + farWood(1020, 5) + fogBank(L, 1100, 1400, 33) + water(1250, 3) + foam(300, 1340, 70, 3) + foam(860, 1420, 90, 4) + foam(560, 1560, 60, 5);
    back += tongue(200, 1360, 700, 280, 71, L.fog, { a: 0.97 }) + tongue(540, 1190, 480, 200, 72, L.fog, { a: 0.97, dir: -1 });
    back += shp([[-100, 1700], ...waveY(1690, 6, 10).slice(1), [W + 100, H + 50], [-100, H + 50]], L.bank[0], { ink: 3 }) + shp([[-100, 1790], ...waveY(1790, 7, 8).slice(1), [W + 100, H + 50], [-100, H + 50]], L.bank[1], { ink: 0 });
    back += [0, 1, 2, 3].map((i) => ln([[120 + i * 250, 1730], [190 + i * 250, 1920]], L.bank[1], 6, { op: 0.8 })).join("");
    if (L.poolOn) back += [0, 1, 2, 3, 4, 5].map((i) => ln([[780 + i * 14 + jit(i, 18), 1560 + i * 20], [830 + i * 14 + jit(i, 18), 1560 + i * 20]], L.pool, 6)).join("");
    slots = { horse: { x: 540, y: 1880, k: 4.2, back: 1 }, mist: { x: 540, y: 1300, w: 700 }, king: { x: 560, y: 1340, h: 360 } };
    mid = ph ? `<g opacity="0.5">${sk([[540, 1900], [540, 1500]], 330)}${dsc(470, 1280, 70)}${dsc(610, 1280, 80)}${sk([[470, 1420], [470, 1560]], 110)}${sk([[610, 1420], [610, 1560]], 120)}</g>` : "";
    return FRAMED(cam, back, mid, front, slots);
  }
  if (view === "waterline") {
    back += sky(900) + farWood(900, 7) + fogBank(L, 1000, 1300, 34) + water(1300, 4) + foam(250, 1400, 140, 6) + foam(780, 1480, 170, 7) + foam(520, 1600, 120, 8);
    slots = { hooves: [{ x: 180, y: 1460 }, { x: 420, y: 1500 }, { x: 700, y: 1460 }, { x: 920, y: 1500 }], waterLine: { y: 1300 } };
    mid = ph ? `<g opacity="0.5">${slots.hooves.map((h) => sk([[h.x, h.y], [h.x + 10, 1000]], 70)).join("")}</g>` : "";
    front += foam(300, 1500, 220, 9) + foam(700, 1560, 260, 10) + foam(500, 1440, 90, 11) + foam(900, 1420, 100, 12) + (st.drops ? droplets(500, 1250, st.drops) : "");
    return FRAMED(cam, back, mid, front, slots);
  }
  if (view === "bankTop" || view === "across") {
    const bt = view === "bankTop";
    back += sky(1000) + farWood(1080, 9) + fogBank(L, 1150, 1450, 35) + water(1300, 5) + foam(180, 1420, 100, 13) + foam(930, 1500, 110, 14);
    if (bt) back += blob(540, 1640, 480, 140, 40, L.disc, ik(2), 18, 0.03) + ((st.disc ?? 1) ? floatingFlowers(540, 1640, 440, 100, t, 3) : "") + tongue(300, 1560, 520, 260, 73, L.fog, { a: 0.9 });
    else back += tongue(100, 1250, 900, 300, 74, L.fog, { a: 0.9 });
    slots = bt ? { king: { x: 540, y: 1640, h: 1080 }, disc: { x: 540, y: 1640, rx: 480, ry: 140 } } : { face: { x: 540, y: 900, w: 650 } };
    mid = ph ? (bt ? phKing(540, 1640, 1080) : `<g opacity="0.5">${dsc(540, 900, 330)}</g>`) : "";
    return FRAMED(cam, back, mid, front, slots);
  }
  if (view === "side" || view === "behind") {
    back += sky(1000) + farWood(1050, 11) + fogBank(L, 1130, 1420, 36) + water(1280, 6) + foam(200, 1500, 130, 15) + foam(800, 1560, 150, 16);
    back += shp([[-100, 1500], [400, 1640], [W + 100, 1760], [W + 100, H + 50], [-100, H + 50]], L.bank[0], { ink: 3 }) + shp([[-100, 1700], [400, 1760], [W + 100, 1880], [W + 100, H + 50], [-100, H + 50]], L.bank[1], { ink: 0 }) + fordPole(960, 1500, 3.2, { rag: st.rag, t }) + steppingStones(250, 1560, 2.5) + cartWheel(780, 1500, 2.2) + snag(80, 1510, 3, { rag: 1, t });
    slots = { horse: { x: 420, y: view === "side" ? 1650 : 1620, k: view === "side" ? 3.4 : 2.6, rear: 1 }, pole: { x: 960, y: 1500 } };
    mid = ph ? phHorse(420, slots.horse.y, slots.horse.k) : "";
    front += st.drops ? droplets(420, 1400, st.drops) : "";
    return FRAMED(cam, back, mid, front, slots);
  }
  // farBank (36): the horse scrambles up the far bank; the black water behind carries the leash
  back += sky(900) + farWood(960, 13) + fogBank(L, 1050, 1250, 37);
  back += shp([...waveY(1220, 4, 6), [W + 100, 1700], [-100, 1700]], mk(L.water, "#0a0a2e", 0.22), { ink: 0 }) + streaks(L, 1260, 1650, 7, cur, 20, { col: mk(L.streak, "#0a0a2e", 0.2) }) + Array.from({ length: 14 }, (_, i) => `<circle cx="${n(hash(i * 5) * 700)}" cy="${n(1280 + hash(i * 11) * 330)}" r="3" fill="${L.glint}" opacity="0.8"/>`).join("") + tongue(40, 1280, 420, 200, 75, L.fog, { a: 0.95 });
  back += shp([[-100, 1700], [380, 1560], [700, 1380], [W + 100, 1340], [W + 100, H + 50], [-100, H + 50]], L.bank[0], { ink: 3 }) + shp([[-100, 1860], [500, 1700], [W + 100, 1560], [W + 100, H + 50], [-100, H + 50]], L.bank[1], { ink: 0 });
  back += [0, 1, 2, 3, 4].map((i) => ln([[380 + i * 130, 1560 - i * 38], [350 + i * 130, 1680 - i * 38], [380 + i * 130, 1760 - i * 30]], "#3a2840", 9)).join("");
  const fist = { x: 640, y: 1330 }, king = { x: 300, y: 1340 };
  slots = { horse: { x: 640, y: 1540, k: 2.8 }, fist, king, leashFrom: fist };
  mid = ph ? phHorse(640, 1540, 2.8) + phKing(king.x, king.y, 360) : "";
  const lz = st.leash ?? { slack: 1, pulse: 0 };
  front += leash(fist, { x: king.x + 60, y: king.y - 60 }, { t, slack: lz.slack, pulse: lz.pulse });
  front += fogBand(L, 1780, 100, 74, { count: 3, a: 0.85 });
  return FRAMED(cam, back, mid, front, slots);
}

// ---------------------------------------------------------------- SET 6: FARM YARD
function house(L, x0, x1, yTop, yGround, seed, o = {}) {
  const w = x1 - x0, wallTop = yTop + 120, cols = Math.max(3, Math.round(w / 150)), dm = (c) => L.yardDim ? mk(c, "#1a1040", L.yardDim) : c, la = o.litAt ?? { x: (x0 + x1) / 2, y: (wallTop + yGround) / 2, r: 420 }, cid = "esc" + UID++;
  const wall = [[x0, wallTop], [x1, wallTop], [x1, yGround], [x0, yGround]];
  let s = `<clipPath id="${cid}"><path d="${D(wall)}"/></clipPath>` + shp(wall, dm(L.plaster[1]), { ink: 3 });
  s += `<g clip-path="url(#${cid})">` + [1, 0.72, 0.46].map((f, i) => blob(la.x, la.y, la.r * f, la.r * f * 0.85, seed + i * 5, dm(mk(L.plaster[1], L.plaster[0], 0.4 + i * 0.3)), "", 16, 0.05)).join("") + shp([[x0, yGround - 120], [x1, yGround - 120], [x1, yGround], [x0, yGround]], mk(L.plaster[1], "#1a1040", 0.35), { ink: 0, op: 0.7 }) + `</g>`;
  for (let i = 0; i <= cols; i++) s += ln(wpts([[x0 + w * i / cols, wallTop], [x0 + w * i / cols + jit(seed + i, 3), yGround]], seed + i, 2, 1, false), L.beam, 14);
  const mid = (yGround + wallTop) / 2;
  s += ln(wpts([[x0, wallTop], [x1, wallTop]], seed + 40, 3, 1, false), L.beam, 18) + ln(wpts([[x0, mid], [x1, mid]], seed + 41, 3, 1, false), L.beam, 14) + ln([[x0 + w * 0.5, yGround], [x0 + w * 0.5 + w / cols, mid]], L.beam, 12);
  s += shp(wpts([[x0 - 60, yTop + 150], [x0 + w * 0.12, yTop + 10], [x1 - w * 0.12, yTop + 10], [x1 + 60, yTop + 150]], seed + 7, 3), L.thatch[1], { ink: 3 }) + shp(wpts([[x0 - 40, yTop + 120], [x0 + w * 0.14, yTop + 30], [x1 - w * 0.14, yTop + 30], [x1 + 40, yTop + 120]], seed + 8, 3), dm(L.thatch[0]), { ink: 0, op: 0.9 });
  return s + [0, 1, 2, 3, 4].map((i) => blob(x0 + w * (0.1 + i * 0.2), yTop + 70 + jit(seed + i, 18), 28, 12, seed + i * 3, mk(L.thatch[1], "#5c6648", 0.6), "", 8, 0.1)).join("");
}
const farmWin = (L, x, y, wPx, lit = 1) => { const h = wPx * 0.78, pw = wPx / 4, ph_ = h / 3, bw = Math.max(3, wPx * 0.02); let s = shp(rectp(x - wPx / 2 - 10, y - h / 2 - 10, wPx + 20, h + 20), L.beam, { ink: 3 }) + shp(rectp(x - wPx / 2, y - h / 2, wPx, h), lit ? L.pane : "#2a2440", { ink: 0 });
  if (lit) s += `<rect x="${n(x - wPx * 0.3)}" y="${n(y - h * 0.3)}" width="${n(wPx * 0.6)}" height="${n(h * 0.6)}" fill="#ffd890" opacity="0.5"/>`;
  for (let i = 1; i < 4; i++) s += ln([[x - wPx / 2 + i * pw, y - h / 2], [x - wPx / 2 + i * pw, y + h / 2]], L.bar, bw); for (let j = 1; j < 3; j++) s += ln([[x - wPx / 2, y - h / 2 + j * ph_], [x + wPx / 2, y - h / 2 + j * ph_]], L.bar, bw);
  return s + shp(rectp(x - wPx / 2 - 18, y + h / 2 + 8, wPx + 36, 14), L.beam, { ink: 3 }) + shp(blobPts(x + wPx * 0.28, y + h / 2 - 2, wPx * 0.06, wPx * 0.05, 4, 7, 0.1), "#5a3a4a", { ink: 2 }); };
export function farm(cam, t = 0, st = {}) {
  const view = st.view ?? "shoulder", L = begin(cam, st, view === "gate" ? "FC" : "FL"), ph = phOn(st); let back = "", mid = "", front = "", slots = {};
  const flameBend = st.flameBend ?? (L === LIGHT.FC ? 20 : 0), flare = st.flare ?? -1;
  const skyW = (hy) => skyBands(L, hy, 3) + stars(9, 24, hy * 0.7) + moonDisc(L, 880, 330, 90);
  const yardG = (y0, seed) => shp([...waveY(y0, seed, 6), [W + 100, H + 50], [-100, H + 50]], L.yard[0], { ink: 2 }) + shp([[-100, y0 + 120], ...waveY(y0 + 120, seed + 2, 10), [W + 100, H + 50], [-100, H + 50]], L.yard[1], { ink: 0, op: 0.9 }) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => stone(80 + i * 135 + jit(i, 30), y0 + 60 + hash(i * 3 + seed) * 250, 10 + hash(i) * 10, mk(L.yard[0], L.moon, 0.3), seed + i)).join("");
  const wood = (y) => shp([...waveY(y, 4, 14), [W + 100, y + 400], [-100, y + 400]], "#25205a", { ink: 0 }) + trunkRow(L, 5, { far: true, count: 9, P: 1300, off: 0, w: [26, 44], yb: y + 50, yt: y - 380, lean: 3, shade: "#25205a", lit: "#2e2a6a" });
  if (view === "shoulder") {
    const gy = 1700, wp = 420 * (0.4 + 0.6 * ease(st.push ?? 1));
    back += skyW(900) + wood(820) + house(L, 40, 1040, 560, gy - 120, 7, { litAt: { x: 300, y: 1050, r: 560 } }) + yardG(gy - 120, 8) + rings(300, 1060, L.poolR * 0.9, L.pane, 0.28, { sq: 0.8, seed: 51, steps: 4 }) + farmWin(L, 300, 1050, wp);
    back += shp([[600, gy - 20], [820, gy - 20], [820, gy - 360], [600, gy - 360]], "#2a1a2e", { ink: 3 }) + shp([[600, gy - 20], [820, gy - 20], [820, gy - 230], [600, gy - 230]], "#ffb040", { ink: 0, op: 0.35 }) + horseshoe(710, gy - 380, 2.6);
    back += woodpile(940, gy - 70, 1.0, {}) + well(200, gy + 60, 1.6) + bench(500, gy - 10, 1.4) + cartWheel(1000, gy - 20, 1.2) + kennel(120, gy - 10, 1.6);
    slots = { mother: { x: 710, y: gy - 20, h: 340, x0: 600, x1: 820 }, window: { x: 300, y: 1050, w: wp }, dog: { x: 120, y: gy - 10 }, father: { x: 940, y: 1450 } };
    mid = ph ? phPerson(710, gy - 20, 330) + `<g opacity="0.5">${sk([[1120, 1920], [980, 1540], [880, 1450]], 260)}${dsc(900, 1350, 100)}</g>` : "";
    front += gate(540, gy + 200, 4.4, { open: 1 }) + tongue(-100, gy + 60, 1200, 170, 81, L.fog, { a: 0.9 });
    return FRAMED(cam, back, mid, front, slots);
  }
  if (view === "yard" || view === "close") {
    const cl = view === "close", gy = cl ? 1700 : 1500, lampX = cl ? 640 : 540, lampY = cl ? 1180 : 1120;
    back += skyW(cl ? 700 : 900) + wood(cl ? 700 : 900) + (cl ? house(L, -200, 1300, 300, gy, 11, { litAt: { x: 880, y: 760, r: 640 } }) : house(L, 150, 1030, 540, gy - 40, 11, { litAt: { x: 760, y: 1050, r: 420 } })) + yardG(gy - 40, 12);
    if (cl) back += farmWin(L, 880, 760, 400) + horseshoe(260, 560, 3);
    else back += farmWin(L, 760, 1050, 190) + shp([[290, gy - 50], [440, gy - 50], [440, gy - 330], [290, gy - 330]], "#2a1a2e", { ink: 3 }) + horseshoe(365, gy - 340, 1.8) + bench(380, gy - 50, 1.2) + woodpile(940, gy - 60, 0.9, {}) + well(640, gy + 40, 1.3) + cartWheel(180, gy - 40, 1.1) + kennel(1000, gy - 40, 1.1);
    back += rings(lampX, lampY, L.poolR * (flare >= 0 ? 0.9 : 1) * (cl ? 1.2 : 1), L.pool, L.poolA, { sq: 0.9, seed: 52 });
    back += tongue(-150, cl ? 1600 : 1340, 500, 260, 82, L.fog, { a: 0.95 }) + gate(120, gy + 20, cl ? 3.0 : 1.9, { open: 1 }) + fogBand(L, gy + 30, 90, 83, { count: 3, a: 0.8, off: t * 20 });
    slots = { father: { x: lampX - 160, y: lampY + 60, h: cl ? 900 : 480 }, boy: { x: lampX + 160, y: lampY + 140, h: cl ? 800 : 420 }, lamp: { x: lampX + 260, y: lampY - 60 }, gate: { x: 120, y: gy }, fist: { x: lampX + 40, y: lampY + 300 } };
    mid = (ph ? phPerson(slots.father.x, slots.father.y + slots.father.h * 0.6, slots.father.h) + phPerson(slots.boy.x, slots.boy.y + slots.boy.h * 0.5, slots.boy.h) : "") + motherLamp(slots.lamp.x, slots.lamp.y + 70, cl ? 7 : 4.4, {});
    const lamp = `<g transform="translate(${n(slots.lamp.x + 90)},${n(slots.lamp.y - 120)}) rotate(${flameBend}) scale(${cl ? 3.2 : 2.2})">${ell(0, 4, 5, 8, L.flame)}${ell(0, 5, 2.4, 4.4, flare >= 0 ? "#ffd890" : L.flameCore)}</g>`;
    front += lamp + (flare >= 0 ? fistFlare(slots.fist.x, slots.fist.y, 3, flare) : "");
    return FRAMED(cam, back, mid, front, slots);
  }
  // gate (58): follow-cam to the gate at 6 m; the pale hand closes in the gateway fog at x 380-700, y 1000-1300
  const gy = 1500; back += skyW(900) + wood(820) + yardG(gy - 140, 14) + house(L, 140, 940, 700, gy - 160, 15, { litAt: { x: 540, y: 1300, r: 330 } }) + rings(540, 1560, L.poolR, L.pool, L.poolA, { sq: 0.4, seed: 53 }) + gate(540, gy + 100, 3.4, { open: 1 });
  back += tongue(300, 1280, 520, 260, 84, L.fog, { a: 0.97 }) + ((st.crown ?? 0) ? fogCrown(540, 1300, 360, st.slump ?? 0, 6, L) : "") + tongue(380, 1200, 420, 180, 85, L.fog, { a: 0.97, dir: -1 });
  slots = { hand: { x: 540, y: 1150, w: 320 }, flower: { x: 300, y: 1560 }, crown: { x: 540, y: 1300 } };
  mid = ph ? `<g opacity="0.5">${dsc(540, 1150, 90)}${sk([[540, 1150], [540, 1450]], 130)}</g>` : "";
  front += fogBand(L, 1800, 100, 85, { count: 3, a: 0.88 });
  return FRAMED(cam, back, mid, front, slots);
}

// ---------------------------------------------------------------- registry
export const VIEWS = {
  forest: ["side", "wide", "roadside", "verge", "lowfront", "hooves", "legs"], rig: ["P-FOREST", "P-MEADOW", "P-WILLOW", "P-FORD", "P-DARK", "UC6", "UC15"], meadow: ["track", "shoulder", "reverse"],
  willows: ["low", "bank", "wide", "trunk", "lane"], ford: ["overBacks", "waterline", "bankTop", "across", "side", "behind", "farBank"], farm: ["shoulder", "yard", "close", "gate"],
};
export const SETS = {
  forest: { name: "forest", fn: forest, mainView: "side", states: { LF: { light: "LF", view: "side" }, DK: { light: "DK", view: "side" } } },
  rig: { name: "rig", fn: rig, mainView: "P-FOREST", states: { "P-FOREST": { plate: "P-FOREST" }, "P-MEADOW": { plate: "P-MEADOW" }, "P-WILLOW": { plate: "P-WILLOW" }, "P-FORD": { plate: "P-FORD" }, "P-DARK": { plate: "P-DARK" }, UC6: { uc: 6 }, UC15: { uc: 15 } } },
  meadow: { name: "meadow", fn: meadow, mainView: "track", states: { MM: { light: "MM", view: "track" } } },
  willows: { name: "willows", fn: willows, mainView: "low", states: { WF: { light: "WF", view: "low" } } },
  ford: { name: "ford", fn: ford, mainView: "overBacks", states: { FD: { light: "FD", view: "overBacks" }, DK: { light: "DK", view: "farBank", leash: { slack: 1, pulse: 0.5 } } } },
  farm: { name: "farm", fn: farm, mainView: "shoulder", states: { FL: { light: "FL", view: "shoulder" }, FC: { light: "FC", view: "yard" } } },
};

// SomeOnesCrime ep 4, "The buried school bus" (Chowchilla CA, 15-16 July 1976): set, prop + cast design in the old-cel look
// (Opus design, 29 Nov 2026). Brief: storyboards/series/crime/bus/SHOTS.md ("Sets + props to design" 1-9). Kit: ./oldcel.mjs
// (ink) + ./oldcel3d.mjs (pinhole 3D) + ./crime-watcher.mjs (box/obox/tube3/plane3/mkSh/sky3, outdoor shading) +
// ./crime-hk-rooms.mjs (decal, dustFall). World in metres (x right, y up, z forward). Deterministic: seeds + h2() + t only.
// HARD RULES baked in: no lettering anywhere (the gate board is illegible scribble, the bus is plain, the plate blank); the
// kidnappers are only stocking-mask silhouettes / gloved hands / a shovel, guns are dark shapes held low; kids are small,
// from behind or lit from below, never hurt; every hand hangs on an arm with real width that runs off the frame or into
// the body.
//
// EXPORTED API (every 3D set: fn(K, t, o) -> SVG string for camera K = mkCam(C, T, f3); camera presets in <SET>.cams;
// screen-composed shots: fn(t, o) -> SVG string, 1080 x 1920 px)
//   truck3(K, t, o)      buried trailer interior (TRUCK: x -1.25..1.25, z 0..7.5, roof 2.3). o: bow 0..1 (roof caves in round
//                        TRUCK.bowZ; the ~46 s turn, not frame 0), split 0..1 (post TRUCK.splitPost cracks, halves part), fans
//                        [a0, a1] blade angles (rad), fanBlur [b0, b1] 0..1, lid 0..1 (hatch lid lifts on its hinge; the WOODEN
//                        BOX over it shows), boxOpen, brk 0..1 (box boards break away), batts [f0, f1] (0 = on the box top,
//                        1 = landed; separate objects, batteryAt(i, f)), dirt 0..1 (soil pours in), light "frame0"|"bowTurn"|
//                        "fans"|"calm"|"ceiling"|"ed"|"hatch" or lights [lamp(...)], kids "frame0"|"calm"|"tower"|"none"|[...],
//                        tower 0..1 (mattress stack), ladder, seep 0..1, dust 0..1, flick 0..1, sweat, sky 0..1,
//                        trickle {x, z, to, amt} (frame 0: dirt thread from a riveted ceiling seam onto an upturned face),
//                        torchHand, lensHalo, girl {at, lit, look}, ed {at, ...}, boy {pose, at}, cards [{pos, mpp, build(L)}].
//                        Cams TRUCK.cams: frame0, frame0end, bowTurn, fans, fanClose, long, calm, ceiling, ed, hatchUp, tower,
//                        split, lift, box, crash, still.
//   road3(K, t, o)       the two-lane road through dry fields. o: bus {u, z, yaw, roll}, van {x, z, yaw} (the van blocking the
//                        road), masks 0..3, haze 0..1, cat true (witness cat on fence post ROAD.cat). Cams ROAD.cams.
//   busInt3(K, t, o)     S05 bus interior: green seats, open sashes, kids from behind, arms out, Ed from behind, his face in the
//                        big mirror; the road outside through the glass. o: u (road x), vanAhead (the van across the road
//                        ahead, end of the calm shot). Cams BUSINT.cams aisle | mirror.
//   vanInt3(K, t, o)     S07 the van: painted windows, scratched slits of light, kids on the floor. o: bump, hold (default
//                        true: the foreground handsHold(), the girl's small hands gripping the boy's, faces in shadow).
//   quarry3(K, t, o)     the gravel pit. o: mode "night"|"day"|"eve", pipe true, board false (illegible scribble only). Cams QUARRY.cams.
//   soil3(K, t, o)       S02 crane: soil-layer cutaway over the box/batteries/truck roof up to the night quarry. Cams SOIL.cams.
//   hatchAbove3(K, t, o) S08 from above: the pit, the wooden box top, batteries, dirt (o.dirt 0..1), the vent pipe, a lantern,
//                        a gloved hand on a shovel (o.shovel). Cams HATCHUP.cams.
//   sendRay(t, o)        S18 SEND (screen): from below up the dug hole, a ray of 8 pm gold light down into the opening, dust in
//                        it, the boy's striped arm digging up into it. o: rise 0..1.
//   climbOut3(K, t, o)   S20 last shot: evening gold quarry floor, the hole; rescueFront(t, {pull 0..1}) the boy on his belly at
//                        the rim catching a small child's hand, her face coming up into the light. o.rescue false = set only.
//   phone3(K, t, o)      S21: a phone off the hook, cans, a sleeping silhouette on a couch, blind stripes. Cams PHONE.cams.
//   castSheet(), propSheet()   turnaround panels (screen).
//   bus3(K, sh, S, pos, yaw, o) / van3 / euc3 / powerPole3 / fence3 / skyB / grassB / gravelB: outdoor building blocks.
// CAST (design px cards, feet at 0,0): ed(o) {pose "front"|"back"|"lift"|"boost"|"seat", dk, li, under, smile, look},
//   edBust(o), edHead(e), boy(o) {pose "stand"|"back"|"push"|"box"|"reach"|"van", dk, lit}, boyHead(e), girl(o) {hum, lit,
//   dk, back}, kidBust(o) {face, look, up, under, dk, hs, hair, shirt, sleep, mouth, dust, seed}, maskMan(i, o),
//   glovedHand(o), shovelCard(o), catPost(o), mitt(x, y, ang, size, skin, {kind}), handsHold(o).
// PROPS (design px): batteryCard, carBattery, fanCard({a, blur}), waterJug, cerealBox, flashlightCard({on}), rotaryPhone({off}),
//   gateBoard (optional, scribble only). LIGHT: lamp(pos, o), lumB, bandB, toneB, beam3.
import { PAL, n, lerp, clamp, mix, shade, rng, pp, ell, g, ink, fine, shape, poly, tube, along, ticks, dots, dashRow, crack, grain, glint, setInk, hand } from "./oldcel.mjs";
import { mkCam, toCam, proj, P3, onScr, pth, h2, cen, vsub, vdot, vnorm, vadd, vcross, face3, card } from "./oldcel3d.mjs";
import * as WA from "./crime-watcher.mjs";
import * as R from "./crime-hk-rooms.mjs";
import { cat as hostCat } from "../channel/someonescrime/hosts.mjs";
export { mkCam };
PAL.ink = "#22140e";   // this episode: a warm sepia-black ink (process-local, like the Watcher's plum)
const PI = Math.PI;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const { box, obox, tube3, plane3, mkSh } = WA;

// ================================================================ colour script
// Truck = near-black warm brown, flashlight cream-gold. Day = hot gold sun, bleached sky, straw fields. Quarry night =
// blue-grey gravel + stars. Dawn / climb-out = pale gold. One warm skin set for the kids (three tones), Ed ruddy.
export const BUS = {
  dark: "#170d09", darkW: "#2a1710", hot: "#ffd98e", hot2: "#fff5d8", beam: "#fff0c4",
  metal: "#8f8676", metalL: "#a9a090", rust: "#a4532a", rustD: "#6e3418", post: "#9c6a3c", postD: "#6f4626", ply: "#a77a4e", plyD: "#7e5636",
  tick: "#d9ceb2", tickS: "#5e74b0", stain: "#8a6438", soil: "#5a3a24", soilL: "#7a5436", clay: "#9a6a42", gravel: "#a9a294",
  yellow: "#f2b51c", yellowS: "#c98a12", seat: "#4f7a4a", seatL: "#679a5c", seatD: "#36563a", chrome: "#d8dbe2",
  straw: "#e3be6a", strawL: "#f3d98e", strawD: "#b58a3e", dust: "#e8cf9a", road: "#7a7470", roadD: "#5f5a58", sky: "#bfd9ec", skyHi: "#7fb2dc", skyLo: "#f6e7c4",
  euc: { L: "#b6c9a6", M: "#7f9a7e", D: "#4c6656", bark: "#d9cdb4", barkD: "#8c7a64" },
  skin: ["#f2a58a", "#d98a62", "#a8643e"], skinS: ["#c97464", "#ad6446", "#7c4628"],
  ed: { shirt: "#f4f1e6", shirtS: "#c9c6d6", slacks: "#6b5a46", skin: "#f0a07e", skinS: "#c47060", hair: "#c9c4bc", glass: "#3a2a22" },
  boy: { a: "#2f5596", b: "#f0e2c0", c: "#d4502e", jeans: "#3e5a8c", hair: "#6a4022" },
  girl: { top: "#e2677a", topS: "#b84a62", hair: "#5a3018", ribbon: "#f2d04a" },
  mask: { body: "#4a4652", bodyD: "#2e2b36", stocking: "#8a7c72", glove: "#1e1a1e" },
};
const SUNB = vnorm([0.5, 0.62, -0.6]);   // the hot afternoon sun (from the right, behind the camera side)

// ================================================================ shared helpers
let CID = 0;
const uid = (p) => `${p}x${CID++}`;
function bin(K) {
  const it = [];
  return { add(p, svg, bias = 0) { if (svg) it.push([toCam(K, p)[2] + bias, svg]); }, card(c, bias = 0) { if (c) it.push([c.z + bias, c.svg]); }, put(k, svg) { if (svg) it.push([k, svg]); }, out() { return it.sort((a, b) => b[0] - a[0]).map((x) => x[1]).join(""); } };
}
const ink3 = R.ink3;
const pxAt = (K, p) => { const c = toCam(K, p); return c[2] > 0.25 ? K.f3 / c[2] : 0; };
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const vs = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const circ3 = (Cn, U, V, r, k = 18, ry = r) => Array.from({ length: k }, (_, i) => { const a = i / k * 2 * PI; return vadd(vadd(Cn, U, Math.cos(a) * r), V, Math.sin(a) * ry); });
const halo = (x, y, r, col, k = 1, seed = 1) => [[1, 0.1], [0.62, 0.16], [0.34, 0.26]].map(([rr, op], j) => shape(ell(x, y, r * rr, r * rr * 0.92, 18), col, { seed: seed + j, jit: r * 0.02, line: false }).replace("/>", ` opacity="${n(op * k)}" style="mix-blend-mode:screen"/>`)).join("");
const cardAt = (S, K, pos, mpp, build, bias = 0, o = {}) => { const c = card(K, pos, mpp, build, o); if (c && o.blur) c.svg = `<g filter="url(#dof${o.blur})">${c.svg}</g>`; S.card(c, bias); };
const dotsP = (pts, col, op = 1) => { let d = ""; for (const [x, y, r] of pts) d += `M${n(x - r)},${n(y)}a${n(r)},${n(r)} 0 1,0 ${n(2 * r)},0a${n(r)},${n(r)} 0 1,0 ${n(-2 * r)},0Z`; return d ? `<path d="${d}" fill="${col}" opacity="${op}"/>` : ""; };
const op_ = (svg, k) => `<g opacity="${n(k)}">${svg}</g>`;
const blend = (svg, mode = "screen", k = 1) => `<g style="mix-blend-mode:${mode}" opacity="${n(k)}">${svg}</g>`;

// ================================================================ interior light: spot lamps (flashlights) + point lamps
// lamp(pos, o): o.dir = beam direction (spot; ang = half-angle of the cone, rad; spill = share of light outside the cone),
// R reach (m), k strength. Faces are toned in 6 flat bands (deep dark .. a near-white hot pool), hard-edged, no airbrush.
export const lamp = (pos, o = {}) => ({ pos, R: 1.5, k: 1, amb: 0.015, hot: BUS.hot, hot2: BUS.hot2, dark: BUS.dark, spill: 0.07, ang: 0.42, ...o, dir: o.dir ? vnorm(o.dir) : null });
export function lumB(Ls, p, nr) {
  let e = 0;
  for (const L of Ls) {
    const d = vsub(L.pos, p), dist = Math.hypot(d[0], d[1], d[2]) || 1e-3; let c = 1;
    if (L.dir) { const cc = -vdot(d, L.dir) / dist, ci = Math.cos(L.ang * 0.55), co = Math.cos(L.ang); c = clamp((cc - co) / (ci - co)); c = c * c * (3 - 2 * c); c = L.spill + (1 - L.spill) * c; }
    const lam = nr ? vdot(nr, d) / dist : 0.75; e += L.k * c * (0.2 + 0.8 * Math.max(0, lam)) / (1 + (dist / L.R) ** 2);
  }
  return e + (Ls[0] ? Ls[0].amb : 0);
}
export const TB = [0.07, 0.16, 0.3, 0.55, 0.95];
export function bandB(c, e, Ls) { const L = Ls[0]; return e > TB[4] ? mix(c, L.hot2, 0.66) : e > TB[3] ? mix(c, L.hot, 0.38) : e > TB[2] ? mix(mix(c, L.dark, 0.1), L.hot, 0.06) : e > TB[1] ? mix(c, L.dark, 0.48) : e > TB[0] ? mix(c, L.dark, 0.68) : mix(c, L.dark, 0.84); }
export const toneB = (Ls, c, p, nr) => bandB(c, lumB(Ls, p, nr), Ls);
// an "sh" adapter so the watcher kit (box / obox / tube3) tones by these lamps
export const bsh = (Ls) => ({ lamps: [], glows: [], f: (c, nr, p) => (p ? bandB(c, lumB(Ls, p, nr), Ls) : c), base: (c) => c, under: (c) => mix(c, Ls[0].dark, 0.6), fade: (c) => c, night: false, day: false });
// how a flat card should be toned at world point p (facing the camera): { dk: darkening 0..1, li: warm light 0..1 }
export function cardLight(K, Ls, p) { const e = lumB(Ls, p, vnorm(vsub(K.C, p))); return { dk: clamp(0.82 - e * 1.25, 0, 0.82), li: clamp((e - 0.3) * 1.2, 0, 1) }; }
// a quad toned by the lamps (outline optional); returns "" when it faces away or is off screen
function quadB(K, Ls, P, col, o = {}) {
  let nr = vnorm(vcross(vsub(P[2], P[0]), vsub(P[3], P[1]))); if (o.inside && vdot(nr, vsub(cen(P), o.inside)) < 0) nr = vs(nr, -1); if (o.toward && vdot(nr, vsub(o.toward, cen(P))) < 0) nr = vs(nr, -1);
  if (o.cull !== false && vdot(nr, vsub(K.C, cen(P))) <= 0) return "";
  const q = P3(K, P); if (!q || !onScr(q, 20)) return ""; const c = o.flat ? col : bandB(col, lumB(Ls, cen(P), nr), Ls);
  return `<path d="${pth(q)}Z" fill="${c}" stroke="${c}" stroke-width="1.1" stroke-linejoin="round"/>`;
}
// a beam of light: the visible cone from a flashlight lens to where it lands (screen-blended, banded, with motes)
export function beam3(K, from, dir, len, ang, t, o = {}) {
  const { col = BUS.beam, k = 1, motes = 34, seed = 1 } = o, d = vnorm(dir), side = vnorm(vcross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), up = vcross(side, d);
  let s = "";
  for (const [fr, op] of [[1, 0.13], [0.62, 0.16], [0.3, 0.22]]) {
    const end = vadd(from, d, len), r1 = Math.tan(ang * fr) * len, ring = [];
    for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; ring.push(vadd(vadd(end, side, Math.cos(a) * r1), up, Math.sin(a) * r1)); }
    const pts = ring.map((p) => proj(K, p)).filter(Boolean), a0 = proj(K, from); if (!a0 || pts.length < 6) continue;
    // hull of the lens point + the far ring = the cone silhouette
    const all = pts.concat([a0, [a0[0] + 2, a0[1]], [a0[0], a0[1] + 2]]).sort((p, q) => p[0] - q[0] || p[1] - q[1]), cr = (o_, a, b) => (a[0] - o_[0]) * (b[1] - o_[1]) - (a[1] - o_[1]) * (b[0] - o_[0]), lo = [], hi = [];
    for (const p of all) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (const p of all.slice().reverse()) { while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
    const hull = lo.slice(0, -1).concat(hi.slice(0, -1));
    s += `<path d="${pth(hull)}Z" fill="${col}" opacity="${n(op * k)}" style="mix-blend-mode:screen"/>`;
  }
  const md = []; for (let i = 0; i < motes; i++) { const u = (h2(seed, i, 1) + t * 0.02 * (0.4 + h2(seed, i, 2))) % 1, a = h2(seed, i, 3) * 2 * PI, rr = Math.sqrt(h2(seed, i, 4)) * Math.tan(ang * 0.8) * len * u, p = vadd(vadd(vadd(from, d, u * len), side, Math.cos(a + t * 0.3) * rr), up, Math.sin(a + t * 0.2) * rr - 0.02 * Math.sin(t * 1.3 + i)), c = toCam(K, p); if (c[2] < 0.3) continue; const q = proj(K, p); md.push([q[0], q[1], clamp((0.003 + 0.004 * h2(seed, i, 5)) * K.f3 / c[2], 0.9, 7)]); }
  return s + dotsP(md, "#fffbe8", 0.75 * k);
}

// ================================================================ TRUCK: the buried trailer box
// Inside: x -1.25..1.25, z 0 (front wall, by the hatch) .. 7.5 (the back doors), floor y 0, ceiling ~2.3 (+5 cm crown).
// Corrugated walls (vertical ribs, period 0.15) on steel uprights every 0.6 m; the roof sheet is ribbed across (ribs along x)
// under roof bows (steel channels) every 0.6 m. Three wooden headers (2x8) across the roof at z 2.5 / 3.9 / 5.3 on 4x4 posts
// at x +-0.62; the split post is TRUCK.splitPost. The hatch: hole x -0.42..0.42, z 0.55..1.35, wooden frame, steel lid.
// The vent pipe comes down at (0.82, z 1.95) with two small battery fans on a plank shelf; wires to 2 car batteries by the
// front wall. Mattresses cover the floor; jugs, a cereal box, flashlights, a blanket.
export const TRUCK = {
  x0: -1.25, x1: 1.25, z0: 0, z1: 7.5, Y: 2.3, P: 0.15, bowZ: 3.9,
  hatch: { x0: -0.42, x1: 0.42, z0: 0.55, z1: 1.35 }, headers: [2.5, 3.9, 5.3], postX: 0.62, splitPost: [-0.62, 3.9],
  boxH: 0.75, pipe: [0.82, 1.95], shelf: { x: 0.8, y: 1.42, z0: 1.62, z1: 2.42 }, fans: [[0.8, 1.6, 1.82], [0.8, 1.6, 2.24]], carBatts: [[0.85, 0, 0.35], [0.45, 0, 0.32]],
  cams: {
    frame0: { C: [-0.02, 0.55, 2.75], T: [-0.12, 1.2, 3.6], f3: 760 },
    frame0end: { C: [-0.04, 0.6, 2.85], T: [-0.12, 1.3, 3.6], f3: 820 },
    bowTurn: { C: [0.42, 0.5, 1.15], T: [-0.12, 2.2, 3.85], f3: 860 },
    fans: { C: [0.05, 1.2, 3.1], T: [0.8, 1.55, 2.0], f3: 950 },
    fanClose: { C: [0.42, 1.52, 2.85], T: [0.8, 1.6, 2.1], f3: 1050 },
    long: { C: [0.15, 1.05, 7.2], T: [-0.05, 0.95, 1.5], f3: 820 },
    calm: { C: [0.6, 0.75, 6.4], T: [-0.55, 0.65, 3.6], f3: 900 },
    ceiling: { C: [0.55, 0.7, 2.1], T: [-0.3, 2.1, 4.2], f3: 800 },
    ed: { C: [0.05, 1.05, 4.15], T: [-0.45, 1.12, 3.15], f3: 1000 },
    hatchUp: { C: [0.15, 0.45, 2.15], T: [0.0, 2.3, 0.95], f3: 820 },
    tower: { C: [0.5, 0.85, 2.7], T: [0.0, 1.85, 1.0], f3: 760 },
    split: { C: [0.42, 0.62, 2.45], T: [-0.4, 1.75, 3.95], f3: 780 },
    lift: { C: [-0.45, 1.25, 3.0], T: [0.05, 1.55, 4.8], f3: 820 },
    box: { C: [0.3, 1.75, 2.0], T: [0.0, 3.25, 0.9], f3: 700 },
    crash: { C: [0.55, 0.45, 2.55], T: [0.0, 2.2, 0.95], f3: 760 },
    still: { C: [0.25, 1.35, 2.6], T: [0.8, 1.55, 2.05], f3: 900 },
  },
};
const TK = TRUCK;
export const bowD = (x, z) => 0.62 * Math.exp(-(((z - TK.bowZ) / 1.35) ** 2)) * (0.28 + 0.72 * Math.cos(clamp(Math.abs(x) / 1.25) * PI / 2)) + 0.07 * Math.exp(-(((z - TK.bowZ - 0.75) / 0.28) ** 2)) * (1 - Math.abs(x) / 1.25);
export const ceilY = (x, z, bow = 0) => TK.Y + 0.05 * (1 - (x / 1.25) ** 2) - bow * bowD(x, z) - 0.012 * Math.sin(z * 3.1 + x * 2.2) * (0.3 + bow);
const corr = (u, P = TK.P, a = 0.022) => { const f = ((u / P) % 1 + 1) % 1; return a * (f < 0.5 ? f * 2 : 2 - f * 2); };
const inHatch = (x, z) => x > TK.hatch.x0 - 0.01 && x < TK.hatch.x1 + 0.01 && z > TK.hatch.z0 - 0.01 && z < TK.hatch.z1 + 0.01;
// the two heavy industrial batteries on the lid: i = 0 | 1, f = fall 0..1 -> { c: centre, yaw, roll }
export function batteryAt(i, f = 0) {
  const H = TK.hatch, top = ceilY(0, 0.95) + 0.14 + TK.boxH + 0.05, c0 = [i ? 0.18 : -0.2, top + 0.2, i ? 1.12 : 0.8], f2 = ease(clamp(f * 1.15)), land = [i ? 0.8 : -0.75, 0.22 + (i ? 0.0 : 0.05), i ? 2.3 : 1.75];
  const arc = Math.sin(f2 * PI) * 0.25; void H;
  return { c: [lerp(c0[0], land[0], f2), lerp(c0[1], land[1], f2 * f2) + arc, lerp(c0[2], land[2], f2)], yaw: (i ? 0.3 : -0.2) + f2 * (i ? 0.9 : -0.7), roll: f2 * (i ? 1.1 : -0.8) * (f < 0.95 ? 1 : 0.4) };
}
// an oriented box from a centre, yaw (about y), roll (about the box's long axis), half sizes
function rbox(K, sh, c, yaw, roll, hx, hy, hz, col, seed, o = {}) {
  const ca = Math.cos(yaw), sa = Math.sin(yaw), cr = Math.cos(roll), sr = Math.sin(roll);
  const ax = [ca, 0, sa], ay0 = [0, 1, 0], az0 = [-sa, 0, ca], ay = vadd(vs(ay0, cr), az0, sr), az = vadd(vs(az0, cr), ay0, -sr);
  const O = vadd(vadd(vadd(c, ax, -hx), ay, -hy), az, -hz);
  return { svg: obox(K, sh, O, vs(ax, 2 * hx), vs(ay, 2 * hy), vs(az, 2 * hz), col, seed, o), ax, ay, az };
}
export function battery3(K, sh, i, f, o = {}) {
  const B = batteryAt(i, f), hx = 0.27, hy = 0.19, hz = 0.15, b = rbox(K, sh, B.c, B.yaw, B.roll, hx, hy, hz, i ? "#2c3a34" : "#3a3434", 26000 + i * 20, { w: 2.6 });
  let s = b.svg; const top = vadd(B.c, b.ay, hy);
  for (const sd of [-1, 1]) { const p = vadd(top, b.ax, sd * 0.17), q = vadd(p, b.ay, 0.06); s += tube3(K, [p, q], [0.03, 0.026], sd < 0 ? "#b8402a" : "#c9b07a", { seed: 26005 + i * 20 + sd, w: 2 }); }
  s += ink3(K, [vadd(vadd(top, b.ax, -0.17), b.ay, 0.07), vadd(vadd(vadd(top, b.ax, -0.05), b.ay, 0.22), b.az, 0.03), vadd(vadd(vadd(top, b.ax, 0.05), b.ay, 0.22), b.az, -0.03), vadd(vadd(top, b.ax, 0.17), b.ay, 0.07)], { w: clamp(pxAt(K, top) * 0.02, 1.4, 7), col: "#8a7a5a" });   // the rope carry handle
  const fr = vadd(B.c, b.az, -hz - 0.002); s += ink3(K, [vadd(vadd(fr, b.ax, -0.2), b.ay, 0.06), vadd(vadd(fr, b.ax, 0.2), b.ay, 0.06)], { w: clamp(pxAt(K, fr) * 0.012, 1, 4), col: "#c9c2a0", op: 0.5 });
  for (let k = 0; k < 3; k++) { const p = vadd(vadd(fr, b.ax, -0.15 + k * 0.12), b.ay, -0.04 - 0.05 * h2(i, k)); const q = vadd(p, b.ay, -0.08 - 0.06 * h2(i, k, 2)); s += ink3(K, [p, q], { w: clamp(pxAt(K, p) * 0.01, 1, 4), col: "#d9d2a8", op: 0.4, taper: 0.5 }); }   // acid drip stains
  return { c: B.c, svg: s };
}

// fan (design px): a 70s battery desk fan seen face-on, centre (0,0), cage radius 100. a = blade angle, blur 0..1
export function fanCard(o = {}) {
  const { a = 0, blur = 0, seed = 27000, col = "#6aa69a", dk = 0, li = 0 } = o, T = (c) => mix(mix(c, BUS.dark, dk), BUS.hot, li * 0.4); let s = "";
  s += shape(ell(0, 0, 112, 112, 24), T(col), { seed, w: 4 }) + shape(ell(0, 0, 100, 100, 24), T("#1c1410"), { line: false });
  const bl = (ang, k) => { const c = Math.cos(ang), sn = Math.sin(ang), P = pp(10, -14, 60, -40, 94, -26, 96, 10, 58, 22, 12, 14).map(([x, y]) => [x * c - y * sn, x * sn + y * c]); return shape(P, T("#e9e2cc"), { seed: seed + k, w: 2.4 }) + shadowB(P.slice(2, 5).concat([[0, 0]])); };
  const shadowB = (P) => `<path d="M${P.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}Z" fill="${T("#8a8270")}" opacity="0.45"/>`;
  if (blur < 0.5) for (let k = 0; k < 4; k++) s += bl(a + k * PI / 2, k);
  if (blur > 0.05) { s += shape(ell(0, 0, 94, 94, 24), T("#e9e2cc"), { line: false }).replace("/>", ` opacity="${n(0.25 + 0.35 * blur)}"/>`); for (let k = 0; k < 4; k++) s += ink(Array.from({ length: 8 }, (_, i) => { const u = a + k * PI / 2 + i * 0.12; return [Math.cos(u) * 80, Math.sin(u) * 80]; }), { w: 6, col: T("#fff6e0"), op: 0.35 * blur, taper: 0.5 }); }
  s += shape(ell(0, 0, 18, 18, 12), T("#3a3a3a"), { seed: seed + 9, w: 2.4 }) + glint(-5, -6, 6, mix("#ffffff", BUS.dark, dk));
  let cage = ""; for (const r of [30, 52, 74, 96]) cage += ink(ell(0, 0, r, r, 28).concat([[r, 0]]), { w: 1.6, col: T("#c9c4b4"), op: 0.85, taper: 0.01, wob: 0.2, raw: true });
  for (let k = 0; k < 16; k++) { const u = k / 16 * 2 * PI; cage += ink([[Math.cos(u) * 20, Math.sin(u) * 20], [Math.cos(u) * 104, Math.sin(u) * 104]], { w: 1.6, col: T("#c9c4b4"), op: 0.8, taper: 0.01, raw: true }); }
  return s + cage + shape(ell(0, 0, 112, 112, 24), "none", { seed, w: 4.4 });
}
// the fan seen from the side as a body behind the cage: a cream motor can + a foot; for the shelf
function fan3(K, Ls, S, c, nrm, a, blur, seed) {
  const sh = bsh(Ls), U = vnorm(vcross([0, 1, 0], nrm)), V = [0, -1, 0];
  let s = tube3(K, [vadd(c, nrm, -0.13), vadd(c, nrm, -0.03)], [0.06, 0.07], toneB(Ls, "#d8cfb4", c, U), { seed, w: 2.2 });
  s += box(K, sh, vadd(vadd(c, [-0.07, -0.21, 0], 1), nrm, -0.12), vadd(vadd(c, [0.07, -0.16, 0], 1), nrm, 0.0), "#6aa69a", seed + 1, { w: 2 });
  const L = cardLight(K, Ls, c), d = R.decal(K, c, U, V, 0.00125, () => fanCard({ a, blur, seed, dk: L.dk * 0.8, li: L.li }), { nr: nrm });
  if (d) s += d.svg; else s += tube3(K, [vadd(c, nrm, -0.01), vadd(c, nrm, 0.01)], [0.14, 0.14], toneB(Ls, "#6aa69a", c, nrm), { seed: seed + 2 });
  S.add(c, s, -0.02);
}
// mattress: a striped ticking box with a soft top (bulge), button tufts, piping, stains + stitching
function mattress3(K, Ls, S, x0, x1, z0, z1, h, seed, o = {}) {
  const y0 = o.y || 0, col = o.col || BUS.tick, stripe = o.stripe || BUS.tickS, tilt = o.tilt || 0, bul = 0.035;
  const top = (u, v) => [lerp(x0, x1, u), y0 + h + bul * Math.sin(PI * u) * Math.sin(PI * v) + tilt * (v - 0.5) - 0.01 * Math.sin(u * 9 + seed), lerp(z0, z1, v)];
  let s = "";
  const ins = [(x0 + x1) / 2, y0 + h * 0.4, (z0 + z1) / 2];
  for (const [A, B] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) {
    const P = [[A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], y0 + h - 0.01, B[1]], [A[0], y0 + h - 0.01, A[1]]], q = quadB(K, Ls, P, mix(col, stripe, 0.18), { inside: ins });
    if (q) { s += q; s += ink3(K, [P[3], P[2]], { w: clamp(pxAt(K, P[3]) * 0.012, 1.2, 5), col: PAL.ink, op: 0.8 }) + ink3(K, [P[0], P[1]], { w: clamp(pxAt(K, P[0]) * 0.01, 1, 4), col: PAL.ink, op: 0.8 }); const mid = lerp3(P[0], P[3], 0.5); s += ink3(K, [mid, vadd(mid, vsub(P[1], P[0]))], { w: clamp(pxAt(K, mid) * 0.006, 0.8, 3), col: stripe, op: 0.6 }); }
  }
  const nu = 4, nv = Math.max(3, Math.round((z1 - z0) / 0.4));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const P = [top(i / nu, j / nv), top((i + 1) / nu, j / nv), top((i + 1) / nu, (j + 1) / nv), top(i / nu, (j + 1) / nv)]; s += quadB(K, Ls, P, col, { inside: ins }); }
  // ticking stripes along the length (pairs), tufts, stains, a mended seam
  const px = pxAt(K, top(0.5, 0.5));
  if (px > 60) { for (let k = 1; k < 14; k++) { if (k % 3 === 0) continue; const u = k / 14, pts = []; for (let j = 0; j <= 6; j++) pts.push(vadd(top(u, j / 6), [0, 0.003, 0])); s += ink3(K, pts, { w: clamp(px * 0.006, 0.8, 3.4), col: stripe, op: 0.75, taper: 0.02 }); } }
  if (px > 40) { const tf = []; for (let i = 1; i < 4; i++) for (let j = 1; j < nv * 2; j++) { const p = top(i / 4, j / (nv * 2)), q = proj(K, p), c = toCam(K, p); if (q && c[2] > 0.3) tf.push([q[0], q[1], clamp(0.009 * K.f3 / c[2], 1, 6)]); } s += dotsP(tf, mix(stripe, PAL.ink, 0.5), 0.8); }
  for (let k = 0; k < (o.stains ?? 2); k++) { const u = 0.2 + 0.6 * h2(seed, k), v = 0.15 + 0.7 * h2(seed, k, 2), rr = 0.08 + 0.1 * h2(seed, k, 3), P = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, j = 0.7 + 0.5 * h2(seed, k * 13 + i, 4); P.push(vadd(top(u + Math.cos(a) * rr * j / (x1 - x0), v + Math.sin(a) * rr * j / (z1 - z0)), [0, 0.004, 0])); } const q = P3(K, P); if (q) s += shape(q, BUS.stain, { line: false }).replace("/>", ' opacity="0.35"/>') + shape(q, "none", { w: 1.6, col: BUS.stain, op: 0.5, seed: seed + k }).replace(/<path d="[^"]*" fill="none"\/>/, ""); }
  if (px > 70) { const a = top(0.15, 0.3), b = top(0.4, 0.34); s += dashRow([proj(K, a), proj(K, b)].filter(Boolean), { seed, gap: clamp(px * 0.02, 4, 14), len: clamp(px * 0.03, 4, 16), ang: 1.2, col: "#4a2a1a", op: 0.8 }); }
  S.add(top(0.5, 0.5), s, o.bias ?? 0.15);
  return top;
}
// small props (design px)
export function waterJug(o = {}) { const { seed = 28000, lvl = 0.6, dk = 0, li = 0 } = o, T = (c) => mix(mix(c, BUS.dark, dk), BUS.hot, li * 0.35); let s = shape(pp(-70, 0, 70, 0, 74, -150, 56, -196, 26, -214, 24, -250, -24, -250, -26, -214, -56, -196, -74, -150), T("#e6e2d2"), { seed, w: 3 }); s += shape(pp(-66, -4, 66, -4, 70, -150 * lvl, -70, -150 * lvl), T("#c9d8dc"), { line: false }).replace("/>", ' opacity="0.6"/>') + poly(pp(-26, -250, 26, -250, 26, -272, -26, -272), T("#d84a2a"), { seed: seed + 1, w: 2.2 }) + tube(pp(30, -200, 64, -196, 66, -150), [16, 14, 12], T("#e6e2d2"), { seed: seed + 2, w: 2.2 }) + ink(pp(-50, -30, -52, -170), { w: 7, col: "#ffffff", op: 0.5 }) + ink(pp(-70, -150 * lvl, 70, -150 * lvl), { w: 2, col: T("#7a9aa8"), op: 0.7 }); return s; }
// cereal box: no lettering, a plain 70s box: a sun burst, a bowl, a band
export function cerealBox(o = {}) { const { seed = 28100, dk = 0, li = 0 } = o, T = (c) => mix(mix(c, BUS.dark, dk), BUS.hot, li * 0.35); let s = poly(pp(-80, 0, 80, 0, 80, -300, -80, -300), T("#e2582e"), { seed, w: 3.4 }) + poly(pp(80, 0, 118, -22, 118, -318, 80, -300), T("#b23a22"), { seed: seed + 1, w: 3 }) + poly(pp(-80, -300, 80, -300, 118, -318, -42, -318), T("#f0a04a"), { seed: seed + 2, w: 2.6 }); s += shape(ell(-6, -210, 52, 52, 14), T("#f6d04a"), { seed: seed + 3, w: 2.6 }); for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * PI; s += ink([[-6 + Math.cos(a) * 60, -210 + Math.sin(a) * 60], [-6 + Math.cos(a) * 76, -210 + Math.sin(a) * 76]], { w: 4, col: T("#f6d04a") }); } s += shape(pp(-60, -110, 50, -110, 36, -60, -46, -60), T("#f4efe2"), { seed: seed + 4, w: 2.6 }) + dots(-50, -130, 90, 22, 9, { seed: seed + 5, col: T("#c98a3a"), r0: 6, op: 1 }) + poly(pp(-80, -36, 80, -36, 80, -22, -80, -22), T("#3a5aa8"), { seed: seed + 6, w: 2, line: false }) + ink(pp(-80, -150, -40, -160), { w: 2, col: T("#7a2a1a"), op: 0.6 }); return s; }
export function flashlightCard(o = {}) { const { seed = 28200, on = 1, dk = 0, col = "#c23a2a" } = o, T = (c) => mix(c, BUS.dark, dk); let s = tube(pp(0, 0, 0, -170), [56, 56], T(col), { seed, w: 3 }) + poly(pp(-40, -170, 40, -170, 56, -240, -56, -240), T("#c9ccd4"), { seed: seed + 1, w: 3 }) + shape(ell(0, -240, 56, 14, 14), on ? "#fff6d0" : T("#8a8a96"), { seed: seed + 2, w: 2.6 }) + poly(pp(-12, -120, 12, -120, 12, -90, -12, -90), T("#2a2a2a"), { seed: seed + 3, w: 2 }) + ink(pp(-18, -20, -18, -150), { w: 5, col: "#ffffff", op: 0.35 * (1 - dk) }); for (let k = 0; k < 6; k++) s += ink(pp(-26, -20 - k * 12, 26, -20 - k * 12), { w: 1.6, col: T("#6a1a12"), op: 0.6 }); return s; }
export function carBattery(o = {}) { const { seed = 28300, dk = 0 } = o, T = (c) => mix(c, BUS.dark, dk); let s = poly(pp(-120, 0, 120, 0, 120, -150, -120, -150), T("#2a2a2e"), { seed, w: 3.4 }) + poly(pp(-120, -150, 120, -150, 150, -176, -90, -176), T("#4a4a52"), { seed: seed + 1, w: 2.6 }) + poly(pp(120, 0, 150, -26, 150, -176, 120, -150), T("#1a1a1e"), { seed: seed + 2, w: 2.6 }); for (const [x, c] of [[-70, "#c23a2a"], [80, "#d9c9a0"]]) s += tube(pp(x, -160, x, -196), [26, 22], T(c), { seed: seed + x, w: 2 }); s += poly(pp(-100, -60, 100, -60, 100, -40, -100, -40), T("#d8d2c0"), { seed: seed + 5, w: 1.6, line: false }) + dots(-110, -140, 220, 20, 6, { seed: seed + 6, col: T("#8a8a92"), r0: 4 }); return s; }
// battery (industrial, design px): for the props sheet
export function batteryCard(o = {}) { const { seed = 28400 } = o; let s = poly(pp(-200, 0, 200, 0, 200, -260, -200, -260), "#3a3434", { seed, w: 3.6 }) + poly(pp(-200, -260, 200, -260, 250, -300, -150, -300), "#544c4c", { seed: seed + 1, w: 2.8 }) + poly(pp(200, 0, 250, -40, 250, -300, 200, -260), "#262222", { seed: seed + 2, w: 2.8 }); for (const [x, c] of [[-110, "#b8402a"], [140, "#c9b07a"]]) s += tube(pp(x, -280, x, -340), [40, 34], c, { seed: seed + x, w: 2.4 }); s += ink(pp(-120, -330, -40, -420, 60, -420, 150, -330), { w: 9, col: "#8a7a5a" }); for (let k = 0; k < 4; k++) s += ink(pp(-150 + k * 90, -200, -148 + k * 90, -120 - 30 * h2(k, 1)), { w: 4, col: "#d9d2a8", op: 0.45, taper: 0.5 }); s += poly(pp(-180, -60, 180, -60, 180, -44, -180, -44), "#6a6060", { seed: seed + 5, w: 1.6, line: false }); return s; }

// ================================================================ the kids (design px). Bust: hip at (0,0), head centre ~(0,-262)
// face true = front (lit from below when under > 0, eyes look up); false = from behind. dk darkens (deep dark of the truck).
const HAIRS = ["#3a2418", "#6a4022", "#1e1612", "#a8743a", "#4a2a1a", "#d2a35a", "#2a1a14", "#7a4a26"];
const SHIRTS = ["#c9533f", "#e6b13a", "#5f8fb8", "#7aa65a", "#e2677a", "#f2efe2", "#8a6ab0", "#d98a3a", "#4a8a8a"];
export function kidBust(o = {}) {
  const sd0 = o.seed ?? 1, { face = true, look = [0, -0.7], up = 0, under = 0, dk = 0, hs = ["short", "bob", "pig", "long", "curly"][sd0 % 5], sleep = 0, mouth = "line", tilt = 0, sweat = 0, dust = 0, scale = 1 } = o;
  const hair = o.hair || HAIRS[sd0 % HAIRS.length], shirt = o.shirt || SHIRTS[(sd0 * 3) % SHIRTS.length], si = (o.skinI ?? sd0 % 3), skin = BUS.skin[si], skinS = BUS.skinS[si];
  const T = (c) => mix(c, BUS.dark, dk), U = (c, k = 1) => mix(T(c), BUS.hot, clamp(under * 0.55 * k)), seed = 29000 + sd0 * 37; let s = "";
  const hw = 84 * scale, hy = -262, sw = 118;
  // shoulders + chest (the under-light warms the chest + the underside of the chin)
  s += shape(pp(-sw, 30, -sw * 1.02, -80, -sw * 0.86, -140, -40, -170, 40, -170, sw * 0.86, -140, sw * 1.02, -80, sw, 30), T(shirt), { seed, jit: 2, w: 3.6 });
  if (o.stripe) { const id = uid("ks"); s += `<clipPath id="${id}"><path d="M${-sw},30L${-sw * 1.02},-80L${-sw * 0.86},-140L-40,-170L40,-170L${sw * 0.86},-140L${sw * 1.02},-80L${sw},30Z"/></clipPath><g clip-path="url(#${id})">` + Array.from({ length: 6 }, (_, k) => `<path d="M${-sw * 1.1},${-160 + k * 36}L${sw * 1.1},${-156 + k * 36}L${sw * 1.1},${-142 + k * 36}L${-sw * 1.1},${-146 + k * 36}Z" fill="${T(o.stripe)}"/>`).join("") + `</g>` + shape(pp(-sw, 30, -sw * 1.02, -80, -sw * 0.86, -140, -40, -170, 40, -170, sw * 0.86, -140, sw * 1.02, -80, sw, 30), "none", { seed, jit: 2, w: 3.6 }).replace(/<path d="[^"]*" fill="none"\/>/, ""); }
  if (under > 0.05 && face) s += shape(pp(-sw * 0.9, 30, -sw * 0.8, -60, -30, -110, 30, -110, sw * 0.8, -60, sw * 0.9, 30), U(shirt, 1.2), { line: false }).replace("/>", ` opacity="${n(clamp(under))}"/>`);
  s += fine(pp(-60, -120, -40, -60), { seed: seed + 1 }) + fine(pp(50, -130, 36, -70), { seed: seed + 2 });
  s += shape(pp(-30, -150, 30, -150, 28, -200, -28, -200), face ? U(skinS, 0.6) : T(skinS), { seed: seed + 3, w: 2.6 });   // neck
  if (face) s += shape(pp(-34, -168, 0, -142, 34, -168, 22, -150, 0, -132, -22, -150), T(mix(shirt, "#ffffff", 0.3)), { seed: seed + 4, w: 2.4 });
  let h = "";
  const head = pp(0, hy - 98, -hw * 0.86, hy - 80, -hw, hy - 8, -hw * 0.9, hy + 46, -hw * 0.55, hy + 86, 0, hy + 96, hw * 0.55, hy + 86, hw * 0.9, hy + 46, hw, hy - 8, hw * 0.86, hy - 80);
  if (face) {
    for (const sd of [-1, 1]) h += shape(ell(sd * hw * 0.98, hy + 6, 16, 22, 8), U(skin, 0.7), { seed: seed + 5 + sd, w: 2.6 });
    if (hs === "pig") for (const sd of [-1, 1]) { const ax = pp(sd * hw * 0.85, hy - 30, sd * hw * 1.3, hy + 10, sd * hw * 1.32, hy + 80); h += tube(ax, [44, 38, 22], T(hair), { seed: seed + 10 + sd, w: 3 }) + dashRow(ax, { seed: seed + 12 + sd, gap: 12, len: 16, ang: 1.1, col: PAL.ink, op: 0.6 }) + shape(ell(sd * hw * 1.1, hy - 16, 14, 11, 8), T(BUS.girl.ribbon), { seed: seed + 14 + sd, w: 2.2 }); }
    if (hs === "long") h += shape(pp(-hw * 1.05, hy - 30, -hw * 1.18, hy + 110, -hw * 0.7, hy + 120, hw * 0.7, hy + 120, hw * 1.18, hy + 110, hw * 1.05, hy - 30), T(hair), { seed: seed + 15, w: 3 });
    h += shape(head, T(skin), { seed: seed + 20, jit: 1.5, w: 3.8 });
    // light from below: the lower face lit warm, the brow + top of the head fall into dark, nose shadow goes UP
    if (under > 0.05) { h += shape(pp(-hw * 0.92, hy + 10, -hw * 0.5, hy - 6, 0, hy + 4, hw * 0.5, hy - 6, hw * 0.92, hy + 10, hw * 0.85, hy + 50, hw * 0.5, hy + 86, 0, hy + 94, -hw * 0.5, hy + 86, -hw * 0.85, hy + 50), U(skin, 1.1), { line: false }).replace("/>", ` opacity="${n(clamp(under * 1.2))}"/>`); h += shape(pp(-hw * 0.8, hy - 70, 0, hy - 92, hw * 0.8, hy - 70, hw * 0.9, hy - 36, 0, hy - 44, -hw * 0.9, hy - 36), T(skinS), { line: false }).replace("/>", ` opacity="${n(0.7 * clamp(under))}"/>`); }
    else h += shape(pp(hw * 0.25, hy - 92, hw * 0.86, hy - 80, hw, hy - 8, hw * 0.9, hy + 46, hw * 0.55, hy + 86, hw * 0.4, hy + 30), T(skinS), { line: false }).replace("/>", ' opacity="0.7"/>');
    const lk = look, ex = hw * 0.4, ey = hy - 4 - up * 38;
    for (const sd of [-1, 1]) {
      if (sleep > 0.5) h += ink(pp(sd * ex - 18, ey + 2, sd * ex, ey + 9, sd * ex + 18, ey + 2), { w: 4.4, seed: seed + 30 + sd });
      else { h += shape(ell(sd * ex, ey, 19, 22, 12), T("#f6f0e6"), { seed: seed + 30 + sd, w: 3 }) + `<circle cx="${n(sd * ex + lk[0] * 8)}" cy="${n(ey + lk[1] * 9)}" r="9.5" fill="${PAL.ink}"/>` + (under > 0.2 ? `<circle cx="${n(sd * ex + lk[0] * 8 + 3)}" cy="${n(ey + lk[1] * 9 + 5)}" r="3.2" fill="#fff8e0"/>` : `<circle cx="${n(sd * ex + lk[0] * 8 - 3)}" cy="${n(ey + lk[1] * 9 - 4)}" r="3" fill="#ffffff"/>`) + ink(pp(sd * ex - 21, ey - 6, sd * ex, ey - 22, sd * ex + 21, ey - 6), { w: 3.4, seed: seed + 32 + sd, taper: 0.3 }); }
      h += ink(pp(sd * ex * 0.4, ey - 34 - (o.worry ? 6 : 0) * 1, sd * ex, ey - 40 + (o.worry ? -4 : 0), sd * ex * 1.5, ey - 34 + (o.worry ? 8 : 0)), { w: 4, col: T(mix(hair, PAL.ink, 0.4)), seed: seed + 34 + sd, taper: 0.35 });
    }
    h += shape(pp(-6, ey + 14, -12, ey + 34, 0, ey + 38, 12, ey + 34, 6, ey + 14), U(mix(skin, "#ffffff", 0.2), 0.9), { seed: seed + 36, w: 2.2 });
    if (under > 0.2) h += shape(pp(-10, ey + 12, 10, ey + 12, 6, ey - 20, -6, ey - 20), T(skinS), { line: false }).replace("/>", ' opacity="0.5"/>');   // the nose shadow cast upward
    const my = hy + 58 - up * 30;
    if (mouth === "o") h += shape(ell(0, my, 9, 11, 8), T(PAL.mouth), { seed: seed + 38, w: 2.4 });
    else if (mouth === "hum") h += shape(ell(0, my, 7, 6, 8), T(PAL.mouth), { seed: seed + 38, w: 2 });
    else h += ink(pp(-14, my + 2, 0, my - 1, 14, my + 3), { w: 3.2, seed: seed + 38 });
    h += shape(ell(-hw * 0.55, hy + 30 - up * 30, 14, 9, 7), U("#f48a8a", 0.6), { line: false }).replace("/>", ' opacity="0.45"/>') + shape(ell(hw * 0.55, hy + 30 - up * 30, 14, 9, 7), U("#f48a8a", 0.6), { line: false }).replace("/>", ' opacity="0.45"/>');
    if (sweat) h += glint(-hw * 0.5, hy - 46, 9, mix("#fff8e0", BUS.dark, dk)) + shape(ell(hw * 0.62, hy - 10, 4, 7, 6), "#fff4d6", { line: false }).replace("/>", ' opacity="0.8"/>');
    if (dust) h += dots(-hw * 0.5, ey - 50, hw * 1.0, 110, 16, { seed: seed + 39, col: T("#b9a07a"), r0: 2.6, op: 0.9 });
    // hair cap (front)
    const hc = T(hair);
    if (hs === "curly") { h += shape(pp(-hw * 1.08, hy - 6, -hw * 1.0, hy - 90, 0, hy - 116, hw * 1.0, hy - 90, hw * 1.08, hy - 6, hw * 0.7, hy - 46, 0, hy - 60, -hw * 0.7, hy - 46), hc, { seed: seed + 40, w: 3.4 }); for (let k = 0; k < 9; k++) h += shape(ell(-hw * 0.9 + k * hw * 0.22, hy - 70 - 30 * Math.sin(k / 8 * PI), 18, 16, 8), hc, { seed: seed + 41 + k, w: 2.4 }); }
    else { const fr = (hs === "bob" ? hy - 30 : hs === "short" ? hy - 52 : hy - 40) - up * 42; h += shape(pp(-hw * 1.04, hs === "bob" ? hy + 40 : hy - 10, -hw * 1.0, hy - 86, -hw * 0.3, hy - 112, hw * 0.4, hy - 110, hw * 1.0, hy - 86, hw * 1.04, hs === "bob" ? hy + 40 : hy - 10, hw * 0.8, fr + 8, hw * 0.3, fr - 4, -hw * 0.1, fr + 6, -hw * 0.5, fr - 2, -hw * 0.8, fr + 8), hc, { seed: seed + 40, w: 3.4 }); h += shape(pp(-hw * 0.5, hy - 100, hw * 0.2, hy - 108, hw * 0.4, hy - 92, -hw * 0.3, hy - 84), mix(hc, "#ffffff", 0.14), { line: false }); }
    if (hs === "pig") h += ink(pp(0, hy - 110, 0, hy - 70), { w: 2.4, col: mix(hc, "#000000", 0.3) });
    if (under > 0.05) h += ink(pp(-hw * 0.7, hy + 70, 0, hy + 96, hw * 0.7, hy + 70), { w: 3, col: "#fff0c4", op: 0.5 * under, taper: 0.4 });   // the bright rim under the chin
    if (up > 0.2) h += shape(pp(-hw * 0.42, hy + 86, 0, hy + 80, hw * 0.42, hy + 86, hw * 0.24, hy + 98, 0, hy + 102, -hw * 0.24, hy + 98), U(skin, 1.4), { line: false }).replace("/>", ' opacity="0.8"/>');   // the underside of the chin (face tipped up)
  } else {
    for (const sd of [-1, 1]) h += shape(ell(sd * hw * 0.98, hy + 6, 16, 22, 8), T(skinS), { seed: seed + 5 + sd, w: 2.6 });
    h += shape(head, T(skin), { seed: seed + 20, jit: 1.5, w: 3.8 });
    const bot = hs === "long" ? hy + 140 : hs === "bob" ? hy + 70 : hy + 50, hc = T(hair);
    h += shape(pp(-hw * 1.04, bot - 10, -hw * 1.02, hy - 80, 0, hy - 108, hw * 1.02, hy - 80, hw * 1.04, bot - 10, hw * 0.6, bot, 0, bot + 8, -hw * 0.6, bot), hc, { seed: seed + 40, w: 3.4 });
    for (let k = 0; k < 7; k++) { const x = -hw * 0.75 + k * hw * 0.25; h += ink(pp(x, hy - 84, x * 1.05, hy, x * 0.9, bot - 8), { w: 2, col: mix(hc, "#000000", 0.35), op: 0.7, seed: seed + 50 + k }); }
    if (hs === "pig") for (const sd of [-1, 1]) h += tube(pp(sd * hw * 0.8, hy - 10, sd * hw * 1.25, hy + 30, sd * hw * 1.3, hy + 100), [42, 36, 20], hc, { seed: seed + 60 + sd, w: 3 }) + shape(ell(sd * hw * 0.95, hy - 8, 14, 11, 8), T(BUS.girl.ribbon), { seed: seed + 62 + sd, w: 2.2 });
    if (hs === "curly") for (let k = 0; k < 9; k++) h += shape(ell(-hw * 0.9 + k * hw * 0.22, hy - 60 - 40 * Math.sin(k / 8 * PI), 20, 18, 8), hc, { seed: seed + 41 + k, w: 2.4 });
    if (under > 0.05) h += ink(pp(-hw, hy + 10, -hw * 0.6, hy + 60), { w: 6, col: "#ffe2a0", op: 0.5 * under, taper: 0.4 });
  }
  s += g(h, { r: tilt, px: 0, py: -150, x: 0, y: -150 });
  return s;
}
// ---------------------------------------------------------------- the truck set
// presets: TRUCK.lights.<name>(t, o) -> [lamp...]; TRUCK.kids.<name> -> [{ pos, face, under, look, seed, sleep, sc }]
TRUCK.lights = {
  frame0: (t, o = {}) => { const fl = 1 - 0.18 * (o.flick || 0) * (0.5 + 0.5 * Math.sin(t * 23)), tr = 0.012 * Math.sin(t * 7.3) * (o.tremble ?? 1);
    return [lamp([0.32, 0.22, 3.08], { dir: [-0.42 + tr, 2.1, 0.24], ang: 0.42, k: 3.6 * fl, R: 1.8, spill: 0.05 }), lamp([0.15, 0.45, 3.12], { k: 0.9, R: 0.5 }), lamp([-0.7, 0.75, 5.6], { dir: [0.2, 1.2, -0.6], ang: 0.35, k: 1.1, R: 1.2, spill: 0.05 })]; },
  // the old frame-0 idea (beam on the bowing roof over rows of faces), kept for the S11 turn
  bowTurn: (t, o = {}) => { const tr = 0.012 * Math.sin(t * 7.3); return [lamp([0.12, 0.84, 2.45], { dir: [-0.24 + tr, 1.38, 1.42], ang: 0.4, k: 3.4, R: 1.7, spill: 0.05 }), lamp([0.35, 0.55, 2.95], { k: 0.55, R: 0.75 }), lamp([-0.7, 0.75, 5.6], { dir: [0.2, 1.2, -0.6], ang: 0.35, k: 1.1, R: 1.2, spill: 0.05 })]; },
  fans: (t) => [lamp([0.05, 0.95, 2.8], { dir: [0.72, 0.62, -0.7], ang: 0.42, k: 2.8, R: 1.4, spill: 0.06 }), lamp([-0.4, 0.6, 3.4], { k: 0.4, R: 0.8 }), lamp([0.2, 0.3, 4.5], { dir: [0, 1, 0.5], ang: 0.4, k: 0.9, R: 1.2 })],
  calm: (t) => [lamp([-0.3, 0.32, 3.9], { dir: [0.15, -1, -0.1], ang: 0.6, k: 2.0, R: 1.3, spill: 0.12 }), lamp([0.6, 0.6, 5.4], { k: 0.35, R: 0.9 })],
  ceiling: (t, o = {}) => [lamp([0.25, 0.9, 2.6], { dir: [-0.35, 1.3, 1.15], ang: 0.45, k: 3.2, R: 1.8, spill: 0.06 }), lamp([-0.75, 0.8, 4.8], { dir: [0.4, 1.2, -0.5], ang: 0.4, k: 1.6, R: 1.4 }), lamp([0.3, 0.6, 3.6], { k: 0.4, R: 0.8 })],
  ed: (t) => [lamp([-0.38, 0.55, 3.05], { dir: [-0.05, 1, 0.1], ang: 0.5, k: 1.9, R: 0.9, spill: 0.15 }), lamp([0.3, 0.8, 4.2], { k: 0.25, R: 0.8 })],
  hatch: (t) => [lamp([0.2, 0.75, 1.9], { dir: [-0.15, 1.3, -0.75], ang: 0.42, k: 3.0, R: 1.6, spill: 0.06 }), lamp([-0.5, 0.5, 2.4], { k: 0.4, R: 0.8 })],
};
TRUCK.kids = {
  frame0: [
    { pos: [-0.1, 0.1, 3.32], face: true, under: 1, look: [0.05, -1], up: 1, seed: 4, sc: 1.55, dust: 1, mouth: "o", hs: "bob", shirt: "#e6b13a" },
    { pos: [-0.8, 0.22, 3.9], face: true, under: 0.5, look: [0.6, -1], seed: 3, sc: 1.0, blur: 2 }, { pos: [0.62, 0.22, 4.0], face: true, under: 0.6, look: [-0.6, -1], seed: 11, sc: 1.0, blur: 2 },
    { pos: [-0.85, 0.3, 3.5], face: true, under: 0.35, look: [0.5, -0.8], seed: 6, sc: 0.95 }, { pos: [0.7, 0.3, 3.75], face: true, under: 0.3, look: [-0.5, -0.9], seed: 7, sc: 1.0 },
    { pos: [-0.5, 0.3, 4.4], face: true, under: 0.25, look: [0.3, -1], seed: 9, sc: 1.0 }, { pos: [0.25, 0.3, 4.9], face: false, under: 0.2, seed: 11, sc: 1.0 }, { pos: [-0.9, 0.3, 5.3], face: true, under: 0.15, look: [0.2, -1], seed: 12, sc: 1.0 },
  ],
  bowTurn: [
    { pos: [-0.9, 0.3, 2.45], face: true, under: 0.9, look: [0.5, -0.9], seed: 3, sc: 1.0 }, { pos: [-0.88, 0.3, 3.15], face: true, under: 0.75, look: [0.4, -1], seed: 6, sc: 0.95 },
    { pos: [-0.78, 0.3, 3.85], face: true, under: 0.6, look: [0.3, -1], seed: 1, sc: 0.9 }, { pos: [-0.85, 0.3, 4.6], face: true, under: 0.4, look: [0.2, -1], seed: 9, sc: 1.05 },
    { pos: [-0.3, 0.3, 3.45], face: true, under: 0.8, look: [0, -1], seed: 4, sc: 0.85, mouth: "o" }, { pos: [0.3, 0.3, 3.7], face: true, under: 0.7, look: [-0.3, -1], seed: 11, sc: 0.95 },
    { pos: [0.85, 0.3, 3.1], face: true, under: 0.6, look: [-0.5, -0.9], seed: 7, sc: 1.0 }, { pos: [0.92, 0.3, 4.3], face: true, under: 0.45, look: [-0.4, -1], seed: 14, sc: 1.1 },
    { pos: [-0.15, 0.3, 4.6], face: true, under: 0.35, look: [0.1, -1], seed: 2, sc: 1.0 }, { pos: [0.45, 0.3, 5.3], face: true, under: 0.25, look: [-0.1, -1], seed: 8, sc: 1.05 },
    { pos: [-0.6, 0.3, 5.6], face: true, under: 0.2, look: [0.2, -1], seed: 12, sc: 1.0 }, { pos: [0.1, 0.3, 6.2], face: true, under: 0.12, look: [0, -1], seed: 15, sc: 1.05 },
  ],
  calm: [
    { pos: [-0.85, 0.3, 3.0], face: true, sleep: 1, under: 0.3, seed: 3, tilt: 14 }, { pos: [-0.55, 0.3, 3.2], face: true, sleep: 1, under: 0.3, seed: 6, tilt: -18 },
    { pos: [-0.75, 0.3, 4.3], face: true, sleep: 1, under: 0.2, seed: 1, tilt: 10 }, { pos: [0.85, 0.3, 3.5], face: true, sleep: 1, under: 0.2, seed: 9, tilt: -12 },
    { pos: [0.6, 0.3, 4.6], face: false, under: 0.1, seed: 4 }, { pos: [-0.25, 0.3, 5.3], face: true, sleep: 1, under: 0.1, seed: 11, tilt: 20 }, { pos: [0.8, 0.3, 5.9], face: false, seed: 7 },
    { pos: [-0.85, 0.3, 6.3], face: true, sleep: 1, seed: 14, tilt: -10 }, { pos: [0.2, 0.3, 2.55], face: false, under: 0.2, seed: 2, sc: 1.1 },
  ],
  tower: [{ pos: [-0.85, 0.3, 2.5], face: true, under: 0.5, look: [0.6, -1], seed: 3 }, { pos: [-0.6, 0.3, 3.0], face: true, under: 0.4, look: [0.6, -1], seed: 6 }, { pos: [0.9, 0.3, 2.7], face: true, under: 0.4, look: [-0.7, -1], seed: 9 }, { pos: [0.75, 0.3, 3.4], face: true, under: 0.3, look: [-0.6, -1], seed: 12 }, { pos: [-0.2, 0.3, 3.8], face: true, under: 0.25, look: [0, -1], seed: 1 }],
  none: [],
};
// a smooth parametric surface F(u, v) (u, v in 0..1; su, sv = its size in metres) lit by spot lamps: a base band + hard-edged
// light-pool rings found by bisecting rays out from each lamp's hot spot (like R.litPlane, but for cones + curved surfaces),
// clipped to the outline. o.ribs = { along: "u"|"v", P: period (m) } lays corrugation over it: one multiply path of the
// shadow-side half of every rib + an ink line on the ridges.
export function surfLit(K, Ls, F, su, sv, col, seed, o = {}) {
  const e_ = 1e-3, nrAt = (u, v) => { let nr = vnorm(vcross(vsub(F(u + e_, v), F(u - e_, v)), vsub(F(u, v + e_), F(u, v - e_)))); if (o.toward && vdot(nr, vsub(o.toward, F(u, v))) < 0) nr = vs(nr, -1); return nr; };
  const c0 = F(0.5, 0.5); if (vdot(nrAt(0.5, 0.5), vsub(K.C, c0)) <= 0 && !o.noCull) return "";
  const NB = o.nb || 10, ol = []; for (let i = 0; i < NB; i++) ol.push(F(i / NB, 0)); for (let i = 0; i < NB; i++) ol.push(F(1, i / NB)); for (let i = NB; i > 0; i--) ol.push(F(i / NB, 1)); for (let i = NB; i > 0; i--) ol.push(F(0, i / NB));
  const q = P3(K, ol); if (!q || !onScr(q, 40)) return "";
  const lum = (u, v) => lumB(Ls, F(u, v), nrAt(u, v));
  let eMin = 1e9; for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) eMin = Math.min(eMin, lum(i / 6, j / 6));
  let s = `<path d="${pth(q)}Z" fill="${bandB(col, eMin, Ls)}"/>`; const rings = [];
  for (const L of Ls) {
    let best = -1, bu = 0.5, bv = 0.5; for (let i = 0; i <= 16; i++) for (let j = 0; j <= 16; j++) { const u = i / 16, v = j / 16, e = lumB([L], F(u, v), nrAt(u, v)); if (e > best) { best = e; bu = u; bv = v; } }
    for (const th of TB) {
      if (th <= eMin || lum(bu, bv) <= th) continue; const pts = [];
      for (let k = 0; k < 44; k++) { const a = k / 44 * 2 * PI, du = Math.cos(a) / su, dv = Math.sin(a) / sv; let lo = 0, hi = Math.max(su, sv); for (let it = 0; it < 18; it++) { const m = (lo + hi) / 2, uu = clamp(bu + du * m, -0.3, 1.3), vv = clamp(bv + dv * m, -0.3, 1.3); if (lum(uu, vv) > th) lo = m; else hi = m; } const r = lo * (1 + 0.03 * (h2(seed, k, th * 10) - 0.5)); pts.push(F(clamp(bu + du * r, -0.3, 1.3), clamp(bv + dv * r, -0.3, 1.3))); }
      const pq = P3(K, pts); if (pq) rings.push([th, `<path d="${pth(pq)}Z" fill="${bandB(col, th + 0.001, Ls)}"/>`]);
    }
  }
  const id = uid("sl"); let inner = rings.sort((a, b) => a[0] - b[0]).map((r) => r[1]).join("");
  if (o.ribs) { const { along = "v", P = 0.15, op = 0.3 } = o.ribs, len = along === "v" ? sv : su, nR = Math.round(len / P); let d = "", ridges = "";
    for (let k = 0; k < nR; k++) { const a0 = (k + 0.5) / nR, a1 = (k + 1) / nR, sp = []; for (let i = 0; i <= 8; i++) sp.push(along === "v" ? F(i / 8, a0) : F(a0, i / 8)); for (let i = 8; i >= 0; i--) sp.push(along === "v" ? F(i / 8, a1) : F(a1, i / 8)); const pq = P3(K, sp); if (pq && onScr(pq, 10)) d += `M${pq.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}Z`;
      const rp = along === "v" ? F(0.5, k / nR) : F(k / nR, 0.5); if (pxAt(K, rp) * P > 14) { const rl = []; for (let i = 0; i <= 8; i++) rl.push(along === "v" ? F(i / 8, k / nR) : F(k / nR, i / 8)); ridges += ink3(K, rl, { w: clamp(pxAt(K, rp) * 0.005, 0.7, 2.6), col: "#140a06", op: 0.55, taper: 0.03, wob: 0.4 }); } }
    inner += (d ? `<path d="${d}" fill="#140a06" opacity="${op}"/>` : "") + ridges; }
  if (o.extra) inner += o.extra;
  s += `<clipPath id="${id}"><path d="${pth(q)}Z"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
  if (o.line !== false) s += poly(q, "none", { seed, w: o.w ?? 2.6, over: 2 });
  return s;
}
// the shell: floor, corrugated walls, front wall, back doors, the ribbed roof (bowing). Drawn far to near.
function truckShell(K, Ls, o) {
  const bow = o.bow || 0, Q = [], tw = [0, 1.1, 3.7];
  const add = (F, su, sv, col, seed, op) => { const sv_ = surfLit(K, Ls, F, su, sv, col, seed, { toward: tw, ...op }); if (sv_) Q.push([toCam(K, F(0.5, 0.5))[2], sv_]); };
  add((u, v) => [lerp(-1.25, 1.25, u), 0, lerp(0, 7.5, v)], 2.5, 7.5, BUS.ply, 31010, { extra: "" });
  for (const sd of [-1, 1]) add((u, v) => { const z = lerp(0, 7.5, u); return [sd * 1.25, v * ceilY(sd * 1.25, z, bow), z]; }, 7.5, 2.3, BUS.metal, 31020 + sd, { ribs: { along: "u", P: 0.15, op: 0.32 } });
  add((u, v) => { const x = lerp(-1.25, 1.25, u); return [x, v * ceilY(x, 0, bow), 0]; }, 2.5, 2.3, BUS.metal, 31030, { ribs: { along: "u", P: 0.15, op: 0.3 } });
  add((u, v) => { const x = lerp(-1.25, 1.25, u); return [x, v * ceilY(x, 7.5, bow), 7.5]; }, 2.5, 2.3, mix(BUS.metal, "#6a5a4a", 0.35), 31040, { ribs: { along: "u", P: 0.3, op: 0.25 } });
  add((u, v) => { const x = lerp(-1.25, 1.25, u), z = lerp(0, 7.5, v); return [x, ceilY(x, z, bow) - 0.011, z]; }, 2.5, 7.5, BUS.metal, 31050, { ribs: { along: "v", P: 0.15, op: 0.34 }, nb: 16 });
  return Q.sort((a, b) => b[0] - a[0]).map((x) => x[1]).join("");
}
// surface life on the shell: rib ink, uprights + rivets, rust streaks, the scuff rail, roof bows, door bars, floor seams
function truckLife(K, Ls, S, o) {
  const bow = o.bow || 0, sh = bsh(Ls); let s = "";
  const wpx = (p) => clamp(pxAt(K, p) * 0.006, 0.6, 3);
  for (const sd of [-1, 1]) {
    const X = sd * 1.25;
    for (let k = 0; k < 50; k++) { const z = k * 0.15 + 0.04 - 0.04, p0 = [sd * 1.25, 0.05, z]; if (pxAt(K, [X, 1, z]) < 30) continue; s += ink3(K, [p0, [X, ceilY(X, z, bow) - 0.02, z]], { w: wpx([X, 1, z]), col: "#120a06", op: 0.45, taper: 0.05 }); }
    for (let k = 0; k <= 12; k++) { const z = 0.3 + k * 0.6; if (z > 7.4) continue; const top = ceilY(X, z, bow); S.add([X, 1.2, z], box(K, sh, [X - sd * 0.035 - (sd > 0 ? 0 : 0), 0, z - 0.035], [X + (sd > 0 ? -0.0 : 0.0) - sd * 0.0, top, z + 0.035].map((v, i) => (i === 0 ? X : v)), BUS.metalL, 30000 + k * 3 + sd, { w: 1.8 }).replace(/x/, "x"), 0.3);
      // rivets up the upright + rust streaks running down from them
      const rv = []; for (let j = 0; j < 9; j++) { const p = [X - sd * 0.036, 0.15 + j * 0.25, z], q = proj(K, p), c = toCam(K, p); if (q && c[2] > 0.3) rv.push([q[0], q[1], clamp(0.007 * K.f3 / c[2], 0.8, 5)]); if (h2(k, j, sd + 5) < 0.3) { const a = [X - sd * 0.02, 0.15 + j * 0.25, z + 0.05], b = [X - sd * 0.02, 0.15 + j * 0.25 - 0.2 - 0.4 * h2(k, j, 7), z + 0.06]; s += ink3(K, [a, b], { w: clamp(pxAt(K, a) * 0.022, 1, 10), col: BUS.rust, op: 0.45, taper: 0.6 }); } }
      S.add([X, 1.2, z], dotsP(rv, "#d8cfb8", 0.75), 0.25); }
    // the plywood scuff rail at hip height (scuffed, a few kid scratches)
    for (let k = 0; k < 6; k++) { const z0 = 0.05 + k * 1.24, z1 = z0 + 1.2; S.add([X, 0.95, (z0 + z1) / 2], box(K, sh, [sd > 0 ? X - 0.04 : X, 0.85, z0], [sd > 0 ? X : X + 0.04, 1.02, z1], BUS.ply, 30100 + k + sd * 10, { w: 1.6 }) + (pxAt(K, [X, 0.9, z0 + 0.6]) > 120 ? [0, 1, 2].map((m) => ink3(K, [[X - sd * 0.042, 0.9 + 0.03 * m, z0 + 0.2 + 0.3 * m], [X - sd * 0.042, 0.93 + 0.03 * m, z0 + 0.32 + 0.3 * m]], { w: 1.4, col: "#f0d8b0", op: 0.6 })).join("") : ""), 0.2); }
  }
  // roof bows: steel channels across the roof every 0.6 m, riveted
  for (let k = 0; k <= 12; k++) { const z = 0.3 + k * 0.6; if (z > 7.45) continue; const segs = 10, bot = [], top = [], rv = [];
    for (let i = 0; i <= segs; i++) { const x = -1.25 + i * 0.25; if (inHatch(x, z)) { bot.push(null); continue; } const y = ceilY(x, z, bow) - corr(z); top.push([x, y, z]); bot.push([x, y - 0.06, z]); const q = proj(K, [x, y - 0.03, z - 0.03]), c = toCam(K, [x, y, z]); if (q && c[2] > 0.3) rv.push([q[0], q[1], clamp(0.007 * K.f3 / c[2], 0.8, 5)]); }
    let f = ""; for (let i = 0; i < segs; i++) { const a = bot[i], b = bot[i + 1]; if (!a || !b) continue; f += quadB(K, Ls, [[a[0], a[1] + 0.06, z - 0.03], [b[0], b[1] + 0.06, z - 0.03], [b[0], b[1], z - 0.03], [a[0], a[1], z - 0.03]], BUS.metalL, { inside: [0, 3, z] }) + quadB(K, Ls, [[a[0], a[1], z - 0.03], [b[0], b[1], z - 0.03], [b[0], b[1], z + 0.03], [a[0], a[1], z + 0.03]], BUS.metalL, { inside: [0, 3, z] }) + quadB(K, Ls, [[a[0], a[1] + 0.06, z + 0.03], [b[0], b[1] + 0.06, z + 0.03], [b[0], b[1], z + 0.03], [a[0], a[1], z + 0.03]], BUS.metalL, { inside: [0, 3, z] }); }
    const bl = bot.filter(Boolean); f += ink3(K, bl.map((p) => [p[0], p[1], z - 0.03]), { w: clamp(pxAt(K, [0, 2, z]) * 0.01, 1, 4) }) + dotsP(rv, "#d8cfb8", 0.7);
    S.add([0, ceilY(0, z, bow) - 0.03, z], f, -0.05); }
  // floor seams + grit
  for (let i = 1; i < 13; i++) { const x = -1.25 + i * 0.1923; s += ink3(K, [[x, 0.002, 0], [x, 0.002, 7.5]], { w: clamp(pxAt(K, [x, 0, 3]) * 0.006, 0.6, 2.5), col: "#1a0f0a", op: 0.7 }); }
  // back doors: two lock bars + cam handles, the centre seam
  { const Z = 7.47; for (const x of [-0.6, 0.6]) S.add([x, 1.1, Z], tube3(K, [[x, 0.05, Z], [x, ceilY(x, 7.5, bow) - 0.06, Z]], [0.022, 0.022], toneB(Ls, "#b9b4a8", [x, 1, Z], [0, 0, -1]), { seed: 30200 + x * 10, w: 2 }) + box(K, sh, [x - 0.02, 0.95, Z - 0.05], [x + 0.25, 1.02, Z - 0.01], "#a8a294", 30210 + x * 10, { w: 1.6 }), 0.1); s += ink3(K, [[0, 0.05, Z - 0.005], [0, ceilY(0, 7.5, bow) - 0.05, Z - 0.005]], { w: 2.4, col: "#120a06", op: 0.8 }); }
  return s;
}
// the wooden headers + 4x4 posts; the split post cracks and its halves part (o.split)
function truckPosts(K, Ls, S, o) {
  const bow = o.bow || 0, split = o.split || 0, sh = bsh(Ls);
  for (const z of TK.headers) {
    const hy = (x) => ceilY(x, z, bow) - 0.07, segs = 8, pts = [];
    for (let i = 0; i <= segs; i++) { const x = -1.24 + i * 2.48 / segs; pts.push([x, hy(x), z]); }
    let f = "";
    for (let i = 0; i < segs; i++) { const a = pts[i], b = pts[i + 1]; f += quadB(K, Ls, [[a[0], a[1], z - 0.025], [b[0], b[1], z - 0.025], [b[0], b[1] - 0.19, z - 0.025], [a[0], a[1] - 0.19, z - 0.025]], BUS.post, { inside: [0, 1, z] }) + quadB(K, Ls, [[a[0], a[1] - 0.19, z - 0.025], [b[0], b[1] - 0.19, z - 0.025], [b[0], b[1] - 0.19, z + 0.025], [a[0], a[1] - 0.19, z + 0.025]], BUS.postD, { inside: [0, 3, z] }) + quadB(K, Ls, [[a[0], a[1], z + 0.025], [b[0], b[1], z + 0.025], [b[0], b[1] - 0.19, z + 0.025], [a[0], a[1] - 0.19, z + 0.025]], BUS.post, { inside: [0, 1, z] }); }
    const fz = K.C[2] < z ? z - 0.026 : z + 0.026;
    f += ink3(K, pts.map((p) => [p[0], p[1], fz])) + ink3(K, pts.map((p) => [p[0], p[1] - 0.19, fz]));
    for (let g_ = 0; g_ < 6; g_++) { const u = h2(z * 10, g_, 3), x = -1.1 + 2.2 * u, y = hy(x) - 0.05 - 0.1 * h2(z * 10, g_, 4); f += ink3(K, [[x, y, fz], [x + 0.15, hy(x + 0.15) - (hy(x) - y), fz]], { w: clamp(pxAt(K, [x, y, z]) * 0.005, 0.6, 2.4), col: "#4a2812", op: 0.6, taper: 0.4 }); }
    // a sag crack in the header over the bow
    if (bow > 0.25 && Math.abs(z - TK.bowZ) < 0.2) { const c = proj(K, [0, hy(0) - 0.1, fz]); if (c) f += ink3(K, [[-0.1, hy(-0.1) - 0.19, fz], [-0.02, hy(0) - 0.11, fz], [0.05, hy(0.05) - 0.07, fz], [0.12, hy(0.12) - 0.02, fz]], { w: clamp(pxAt(K, [0, 2, z]) * 0.012, 1.4, 6), col: "#120804" }); }
    S.add([0, hy(0) - 0.1, z], f, -0.1);
    for (const sd of [-1, 1]) {
      const x = sd * TK.postX, top = hy(x) - 0.19, isSplit = Math.abs(x - TK.splitPost[0]) < 0.01 && Math.abs(z - TK.splitPost[1]) < 0.01;
      if (!isSplit || split < 0.01) { S.add([x, 1, z], box(K, sh, [x - 0.045, 0, z - 0.045], [x + 0.045, top, z + 0.045], BUS.post, 30300 + z * 10 + sd, { w: 2.4 }) + postGrain(K, x, z, top, 0), 0); continue; }
      // the split: two halves (front/back of the post) bow apart round the middle, the top kicks sideways, splinters stick out
      const N = 7, half = (hz) => { let f2 = ""; for (let i = 0; i < N; i++) { const v0 = i / N, v1 = (i + 1) / N, off = (v) => split * 0.055 * Math.sin(PI * clamp((v - 0.25) / 0.6)) * hz, kick = (v) => split * 0.07 * clamp((v - 0.45) / 0.55) ** 1.5; const y0 = v0 * top, y1 = v1 * top; f2 += obox(K, sh, [x - 0.045 + kick(v0), y0, z + (hz < 0 ? -0.045 : 0.002) + off(v0)], [0.09, 0, 0], [kick(v1) - kick(v0), y1 - y0, off(v1) - off(v0)], [0, 0, 0.043], BUS.post, 30400 + i + hz * 20, { w: 2.2 }); } return f2; };
      let f2 = half(-1) + half(1) + postGrain(K, x, z, top, split);
      const fz2 = K.C[2] < z ? z - 0.047 : z + 0.047; const cr = []; for (let i = 0; i <= 12; i++) { const v = 0.22 + i / 12 * 0.62; cr.push([x + split * 0.07 * clamp((v - 0.45) / 0.55) ** 1.5 + 0.012 * Math.sin(i * 2.7), v * top, fz2]); }
      f2 += ink3(K, cr, { w: clamp(pxAt(K, [x, 1, z]) * 0.02 * (0.5 + split), 1.5, 12), col: "#100604" });
      for (let k = 0; k < 9; k++) { const v = 0.3 + 0.5 * h2(k, 1, 91), p = [x + 0.02 * (h2(k, 2, 91) - 0.5), v * top, z + (h2(k, 3, 91) < 0.5 ? -1 : 1) * (0.045 + split * 0.05 * Math.sin(PI * clamp((v - 0.25) / 0.6)))], q = vadd(p, [0.05 * (h2(k, 4, 91) - 0.5), (0.06 + 0.08 * h2(k, 5, 91)) * (h2(k, 6, 91) < 0.5 ? 1 : -1), (p[2] > z ? 1 : -1) * 0.03 * split]); f2 += ink3(K, [p, q], { w: clamp(pxAt(K, p) * 0.012, 1.2, 7), col: "#f2d6a2", op: clamp(split * 1.5), taper: 0.6 }); }
      S.add([x, 1, z], f2, 0);
      if (split > 0.3) S.add([x, 0.02, z], R.dustFall(K, o.t || 0, [x, top * 0.6, z], { amt: (split - 0.3) * 0.8, len: top * 0.6, N: 8, seed: 30500, col: "#e8c890", reach: 0.2 }), -0.2);
    }
  }
}
function postGrain(K, x, z, top, split) { let f = ""; const fz = K.C[2] < z ? z - 0.046 : z + 0.046, px = pxAt(K, [x, 1, z]); if (px < 50) return ""; for (let k = 0; k < 7; k++) { const u = -0.035 + 0.07 * h2(k, x * 9, z), v0 = 0.08 + 0.8 * h2(k, 2, z * 7), v1 = v0 + 0.1 + 0.15 * h2(k, 3, x); f += ink3(K, [[x + u, v0 * top, fz], [x + u + 0.004, v1 * top, fz]], { w: clamp(px * 0.004, 0.6, 2.4), col: "#4a2812", op: 0.65, taper: 0.4 }); } if (h2(x * 3, z, 9) < 0.6) { const p = [x, 0.4 * top + 0.3 * h2(x, z), fz], q = proj(K, p); if (q) f += shape(ell(q[0], q[1], px * 0.012, px * 0.02, 8), "#5a3418", { w: 1.4, seed: 30600 }); } void split; return f; }
// the hatch: wooden frame round the hole, the shaft through the roof, the steel lid (o.lid lifts it), soil / sky above
function truckHatch(K, Ls, S, o, t) {
  const H = TK.hatch, Y0 = ceilY(0, 0.95), sh = bsh(Ls), lid = o.lid || 0, sky = o.sky || 0, dirt = o.dirt || 0; let s = "";
  const ins = [0, Y0 + 0.06, 0.95];
  // shaft walls through the roof + frame (0.12)
  for (const [A, B] of [[[H.x0, H.z0], [H.x1, H.z0]], [[H.x1, H.z0], [H.x1, H.z1]], [[H.x1, H.z1], [H.x0, H.z1]], [[H.x0, H.z1], [H.x0, H.z0]]]) s += quadB(K, Ls, [[A[0], Y0 - 0.1, A[1]], [B[0], Y0 - 0.1, B[1]], [B[0], Y0 + 0.14, B[1]], [A[0], Y0 + 0.14, A[1]]], BUS.post, { inside: [0, Y0, 0.95 + 0.0001], cull: false });
  // above the hole: soil (dark, rooty) or the sky when dug out
  const lidY = Y0 + 0.14, ang = lid * 0.95, hingeZ = H.z1 + 0.04;
  const lidP = (x, zz) => { const dz = zz - hingeZ; return [x + lid * 0.12, lidY + 0.012 - dz * Math.sin(ang), hingeZ + dz * Math.cos(ang)]; };
  if ((lid > 0.01 || o.boxOpen) && !sky) S.add([0, Y0 + 0.9, 0.95], boxPlanks(K, Ls, { brk: o.brk || 0, t }), 0.9);
  else if (sky > 0) {
    const top = P3(K, [[H.x0 - 0.3, Y0 + 0.7, H.z0 - 0.3], [H.x1 + 0.3, Y0 + 0.7, H.z0 - 0.3], [H.x1 + 0.3, Y0 + 0.7, H.z1 + 0.3], [H.x0 - 0.3, Y0 + 0.7, H.z1 + 0.3]]);
    if (top) s += sky > 0 ? `<path d="${pth(top)}Z" fill="${mix("#3a2a1a", "#fff4d6", sky)}"/>` : `<path d="${pth(top)}Z" fill="#20140c"/>` + (() => { let d = ""; for (let k = 0; k < 14; k++) { const p = [lerp(H.x0, H.x1, h2(k, 1, 44)), Y0 + 0.3 + 0.35 * h2(k, 2, 44), lerp(H.z0, H.z1, h2(k, 3, 44))], q = proj(K, p); if (q) d += ink([q, [q[0] + 30 * (h2(k, 4, 44) - 0.5), q[1] + 40 * h2(k, 5, 44)], [q[0] + 50 * (h2(k, 6, 44) - 0.5), q[1] + 70]], { w: 3, col: "#4a3424", op: 0.9 }); } return d; })() + dotsP(Array.from({ length: 30 }, (_, k) => { const q = proj(K, [lerp(H.x0 - 0.1, H.x1 + 0.1, h2(k, 1, 45)), Y0 + 0.4 + 0.25 * h2(k, 2, 45), lerp(H.z0, H.z1, h2(k, 3, 45))]); return q ? [q[0], q[1], 2 + 4 * h2(k, 4, 45)] : null; }).filter(Boolean), "#6a4a30", 0.9);
  }
  // the lid underside: plate, welded strap handle, rust bloom, the bolt heads; it lifts on its near edge with o.lid
  const L4 = [lidP(H.x0 - 0.05, H.z0 - 0.05), lidP(H.x1 + 0.05, H.z0 - 0.05), lidP(H.x1 + 0.05, H.z1 + 0.05), lidP(H.x0 - 0.05, H.z1 + 0.05)];
  let lf = quadB(K, Ls, L4, "#7a7064", { cull: false, inside: vadd(cen(L4), [0, 1, 0]) }); const lq = P3(K, L4); if (lq) lf += poly(lq, "none", { seed: 30700, w: 3.2 });
  lf += tube3(K, [lidP(-0.2, 0.95), vadd(lidP(-0.2, 0.95), [0, -0.05, 0]), vadd(lidP(0.2, 0.95), [0, -0.05, 0]), lidP(0.2, 0.95)], [0.014, 0.014, 0.014, 0.014], toneB(Ls, "#9a9284", lidP(0, 0.95), [0, -1, 0]), { seed: 30710, w: 1.8 });
  { const rv = []; for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const q = proj(K, vadd(lidP(lerp(H.x0, H.x1, u * 0.9 + 0.05), lerp(H.z0, H.z1, v * 0.9 + 0.05)), [0, -0.004, 0])); if (q) rv.push([q[0], q[1], clamp(pxAt(K, lidP(0, 0.95)) * 0.008, 1, 5)]); } lf += dotsP(rv, "#2a1a10", 0.9); const rc = proj(K, lidP(0.15, 0.7)); if (rc) lf += shape(ell(rc[0], rc[1], pxAt(K, lidP(0, 0.9)) * 0.12, pxAt(K, lidP(0, 0.9)) * 0.06, 12), BUS.rust, { line: false, seed: 30720 }).replace("/>", ' opacity="0.35"/>'); }
  // light seams round a closed lid (only when the hole has been dug: sky) / a dark seam otherwise
  S.add([0, Y0 + 0.1, 0.95], s + lf, 0.6);
  // the frame boards (proud of the roof, below the sheet)
  for (const [a, b] of [[[H.x0 - 0.08, H.z0 - 0.08], [H.x1 + 0.08, H.z0]], [[H.x0 - 0.08, H.z1], [H.x1 + 0.08, H.z1 + 0.08]], [[H.x0 - 0.08, H.z0], [H.x0, H.z1]], [[H.x1, H.z0], [H.x1 + 0.08, H.z1]]]) S.add([(a[0] + b[0]) / 2, Y0 - 0.05, (a[1] + b[1]) / 2], box(K, sh, [a[0], Y0 - 0.1, a[1]], [b[0], Y0 - 0.005, b[1]], BUS.post, 30730 + a[0] * 10 + a[1], { w: 2 }), 0.3);
  // soil pouring in round the lifted lid
  if (lid > 0.05 && dirt > 0) for (let k = 0; k < 3; k++) S.add([lerp(H.x0, H.x1, 0.2 + 0.3 * k), Y0, H.z0], R.dustFall(K, t, [lerp(H.x0, H.x1, 0.2 + 0.3 * k), Y0 + 0.05, H.z0 + 0.03], { amt: dirt, len: Y0 * 0.95, N: 16, seed: 30740 + k, col: "#6a4a30", thick: 2.4, reach: 0.6, spread: 0.08 }), -0.5);
  if (sky > 0) { const a = proj(K, [0, Y0 + 0.3, 0.95]); if (a) S.add([0, Y0 + 0.3, 0.95], halo(a[0], a[1], clamp(pxAt(K, [0, Y0, 0.95]) * 0.9, 80, 900), "#fff0c0", sky, 30750), -1); }
}
// the WOODEN BOX the kidnappers built over the steel lid (just big enough for a 14-year-old to stand in): plank walls
// x -0.45..0.45, z 0.5..1.4 from the roof top up TRUCK.boxH; a plank top with gaps (dirt sifts through); o.brk 0..1 = the
// top boards cracked + pushed up (S17), soil showing through the split.
export function boxPlanks(K, Ls, o = {}) {
  const Y0 = ceilY(0, 0.95) + 0.14, Yt = Y0 + TK.boxH, x0 = -0.45, x1 = 0.45, z0 = 0.5, z1 = 1.4, brk = o.brk || 0, t = o.t || 0; let s = "";
  const pc = ["#b98a56", "#a87a48", "#c49a62", "#9c6e40"], ctr = [0, (Y0 + Yt) / 2, 0.95];
  // walls: vertical boards (4 per side), each its own toned quad with gaps between
  const wall = (A, B, sd) => { let w = ""; for (let k = 0; k < 5; k++) { const a = lerp3(A, B, k / 5 + 0.006), b = lerp3(A, B, (k + 1) / 5 - 0.006), P = [[a[0], Y0, a[2]], [b[0], Y0, b[2]], [b[0], Yt, b[2]], [a[0], Yt, a[2]]]; w += quadB(K, Ls, P, pc[(k + sd) % 4], { toward: ctr, cull: false }); const q = P3(K, P); if (q) w += poly(q, "none", { seed: 32000 + k + sd * 7, w: 2.2 }); if (pxAt(K, cen(P)) > 200) for (let j = 0; j < 4; j++) { const u = 0.2 + 0.6 * h2(k, j, sd), v0 = 0.1 + 0.6 * h2(k, j, sd + 3); w += ink3(K, [lerp3(P[0], P[3], v0).map((c, i) => c + (P[1][i] - P[0][i]) * u), lerp3(P[0], P[3], v0 + 0.15).map((c, i) => c + (P[1][i] - P[0][i]) * u)], { w: 1.6, col: "#5a3418", op: 0.6, taper: 0.4 }); } } return w; };
  s += wall([x0, 0, z1], [x1, 0, z1], 0) + wall([x0, 0, z0], [x0, 0, z1], 1) + wall([x1, 0, z0], [x1, 0, z1], 2) + wall([x0, 0, z0], [x1, 0, z0], 3);
  // cleats in the corners + nail heads
  for (const [cx, cz] of [[x0 + 0.03, z0 + 0.03], [x1 - 0.03, z0 + 0.03], [x0 + 0.03, z1 - 0.03], [x1 - 0.03, z1 - 0.03]]) s += box(K, bsh(Ls), [cx - 0.03, Y0, cz - 0.03], [cx + 0.03, Yt, cz + 0.03], "#8a6038", 32010 + cx * 10, { w: 1.6 });
  // the top boards (across x), gaps of soil between; broken ones bow up and split in the middle
  for (let k = 0; k < 5; k++) { const za = lerp(z0, z1, k / 5) + 0.008, zb = lerp(z0, z1, (k + 1) / 5) - 0.008, up = k === 2 || k === 3 ? brk : brk * 0.2, mid = (x) => Yt + up * 0.18 * Math.sin(PI * clamp((x - x0) / (x1 - x0))), segs = 4;
    for (let i = 0; i < segs; i++) { const xa = lerp(x0, x1, i / segs), xb = lerp(x0, x1, (i + 1) / segs); if (up > 0.5 && i === 2) continue; const P = [[xa, mid(xa), za], [xb, mid(xb), za], [xb, mid(xb), zb], [xa, mid(xa), zb]]; s += quadB(K, Ls, P, pc[(k + 1) % 4], { toward: ctr, cull: false }); }
    s += ink3(K, Array.from({ length: 9 }, (_, i) => [lerp(x0, x1, i / 8), mid(lerp(x0, x1, i / 8)) - 0.001, za]), { w: 2 }) + ink3(K, Array.from({ length: 9 }, (_, i) => [lerp(x0, x1, i / 8), mid(lerp(x0, x1, i / 8)) - 0.001, zb]), { w: 2 });
    const gp = P3(K, [[x0, Yt + 0.002, zb], [x1, Yt + 0.002, zb], [x1, Yt + 0.002, zb + 0.016], [x0, Yt + 0.002, zb + 0.016]]); if (gp && k < 4) s += `<path d="${pth(gp)}Z" fill="#160c06"/>`;
    if (k < 4) s += R.dustFall(K, t + k, [lerp(x0, x1, 0.3 + 0.4 * h2(k, 1, 33)), Yt - 0.01, zb + 0.008], { amt: 0.4 + brk, len: TK.boxH * 0.9, N: 8, seed: 32020 + k, col: "#d8b886", reach: 0.25 + 0.5 * brk, thick: 1 + brk }); }
  if (brk > 0.5) { const q = P3(K, [[x0 + 0.45, Yt + 0.05, z0 + 0.36], [x0 + 0.68, Yt + 0.05, z0 + 0.36], [x0 + 0.68, Yt + 0.05, z0 + 0.72], [x0 + 0.45, Yt + 0.05, z0 + 0.72]]); if (q) s += shape(q, "#2a180c", { seed: 32030, w: 2.6 }); for (let k = 0; k < 7; k++) { const p = [x0 + 0.47 + 0.2 * h2(k, 1, 34), Yt + 0.02, z0 + 0.38 + 0.3 * h2(k, 2, 34)]; s += ink3(K, [p, vadd(p, [0.04 * (h2(k, 3, 34) - 0.5), 0.1, 0.03])], { w: clamp(pxAt(K, p) * 0.01, 1.4, 6), col: "#f2d6a2", taper: 0.6 }); } }
  return s;
}
// creases in the roof sheet where it bows: dark folds radiating from the dent, popped rivets, a split seam
function bowCreases(K, bow, t) {
  if (bow < 0.12) return ""; let s = ""; const zc = TK.bowZ, cy = (x, z) => ceilY(x, z, bow) - 0.012;
  for (let k = 0; k < 11; k++) { const a = k / 11 * 2 * PI + 0.3 * h2(k, 1, 61), L = 0.5 + 0.7 * h2(k, 2, 61), pts = []; for (let i = 0; i <= 8; i++) { const r = 0.12 + L * i / 8, x = clamp(Math.cos(a) * r * 0.9 + 0.03 * Math.sin(i * 3 + k), -1.2, 1.2), z = zc + Math.sin(a) * r * 1.3; pts.push([x, cy(x, z) - 0.004, z]); } s += ink3(K, pts, { w: clamp(pxAt(K, pts[2]) * 0.014 * bow * 1.6, 1.2, 8), col: "#0e0604", op: 0.8, taper: 0.4 }); s += ink3(K, pts.map((p) => [p[0] + 0.012, p[1] - 0.002, p[2] + 0.01]), { w: clamp(pxAt(K, pts[2]) * 0.006 * bow * 1.6, 0.8, 4), col: "#fff0c8", op: 0.45, taper: 0.4 }); }
  const rv = []; for (let k = 0; k < 9; k++) { const x = -0.8 + 1.6 * h2(k, 3, 61), z = zc + (h2(k, 4, 61) - 0.5) * 1.6, q = proj(K, [x, cy(x, z) - 0.03, z]); if (q) rv.push([q[0], q[1], clamp(pxAt(K, [x, 2, z]) * 0.012, 1.5, 7)]); } s += dotsP(rv, "#fff2cc", 0.9 * clamp(bow * 2));
  return s;
}
// vent pipe, the fan shelf, two fans, wires to two car batteries
function truckVent(K, Ls, S, o, t) {
  const sh = bsh(Ls), [px_, pz] = TK.pipe, SH = TK.shelf, fans = o.fans || [t * 14, t * 14 + 1], blur = o.fanBlur || [1, 1];
  const top = ceilY(px_, pz, o.bow || 0);
  S.add([px_, 1.9, pz], tube3(K, [[px_, top + 0.2, pz], [px_, 1.95, pz], [px_ + 0.02, 1.86, pz - 0.05]], [0.06, 0.06, 0.065], toneB(Ls, "#b8b6ae", [px_, 2, pz], vnorm([-1, 0, -0.5])), { seed: 30800, w: 2.4 }) + ink3(K, [[px_ - 0.06, 2.1, pz], [px_ + 0.06, 2.1, pz]], { w: 2, col: "#3a3028" }) + ink3(K, [[px_ - 0.055, top - 0.02, pz], [px_ + 0.055, top - 0.02, pz]], { w: 2.6, col: "#3a3028" }) + box(K, sh, [px_ - 0.07, 1.76, pz - 0.1], [px_ + 0.07, 1.86, pz + 0.1], "#6f6c66", 30801, { w: 2 }), 0.05);
  S.add([SH.x, SH.y, (SH.z0 + SH.z1) / 2], box(K, sh, [0.6, SH.y - 0.03, SH.z0], [1.22, SH.y, SH.z1], BUS.ply, 30810, { w: 2 }) + [SH.z0 + 0.08, SH.z1 - 0.08].map((z, k) => obox(K, sh, [1.2, SH.y - 0.25, z - 0.015], [-0.03, 0, 0], [0, 0.22, 0], [0, 0, 0.03], "#5a5a5a", 30815 + k, { w: 1.4 }) + obox(K, sh, [1.2, SH.y - 0.25, z - 0.015], [-0.4, 0.22, 0], [0, 0.03, 0], [0, 0, 0.03], "#5a5a5a", 30817 + k, { w: 1.4 })).join(""), 0.05);
  TK.fans.forEach((c, i) => fan3(K, Ls, S, c, [-1, 0, 0], fans[i], blur[i], 30820 + i * 7));
  // wires: twisted red + black pairs down the wall + along the floor to the car batteries
  TK.carBatts.forEach((b, i) => { const f = TK.fans[i], path = [vadd(f, [0.12, -0.2, 0]), [1.2, SH.y - 0.02, f[2] + 0.04], [1.21, 0.9, f[2] - 0.3], [1.2, 0.05, 1.0 - i * 0.2], [b[0] + 0.08, 0.04, b[2] + 0.2], [b[0] + (i ? 0.1 : -0.1), 0.24, b[2]]];
    let w = ""; for (const [col, off] of [["#a8281c", 0.008], ["#1a1414", -0.008]]) w += ink3(K, path.map((p, k) => vadd(p, [0, 0, off * Math.cos(k * 2.1)])), { w: clamp(pxAt(K, path[2]) * 0.008, 1, 4), col: toneB(Ls, col, path[2], [-1, 0, 0]), taper: 0.02, wob: 0.6 });
    S.add(path[2], w, -0.05);
    S.add(b, box(K, sh, [b[0] - 0.16, 0, b[2] - 0.1], [b[0] + 0.16, 0.21, b[2] + 0.1], "#2a2a2e", 30840 + i, { w: 2 }) + [-1, 1].map((sd) => tube3(K, [[b[0] + sd * 0.1, 0.21, b[2]], [b[0] + sd * 0.1, 0.25, b[2]]], [0.018, 0.016], sd < 0 ? "#a8281c" : "#c9b07a", { seed: 30845 + sd, w: 1.6 })).join(""), 0);
  });
}
// the kids, the props on the floor, Ed, the boy
function truckPeople(K, Ls, S, o, t) {
  const list = Array.isArray(o.kids) ? o.kids : TRUCK.kids[o.kids || "frame0"] || [];
  list.forEach((k, i) => {
    const head = vadd(k.pos, [0, 0.3 * (k.sc || 1), 0]), L = cardLight(K, Ls, head), br = 0.015 * Math.sin(t * 1.3 + i);   // breathing
    const mpp = 0.00118 * (k.sc || 1); cardAt(S, K, vadd(k.pos, [0, br + 262 * mpp, 0]), mpp, () => kidBust({ face: k.face, look: k.look, under: (k.under ?? 0) * (1 - 0.2 * (o.flick || 0)), dk: Math.max(L.dk * 0.85, k.dk || 0), seed: k.seed, sleep: k.sleep, tilt: k.tilt || 0, mouth: k.mouth, sweat: o.sweat ?? 1, dust: k.dust ?? (o.dust > 0.5 ? 1 : 0), hs: k.hs, worry: 1, shirt: k.shirt, stripe: k.stripe, up: k.up || 0 }), -0.05, { ay: -262, minZ: 0.3, blur: k.blur });
  });
  if (o.ed) { const e = o.ed, L = cardLight(K, Ls, vadd(e.at, [0, 0.5, 0])); cardAt(S, K, e.at, 0.00155, () => edBust({ lit: e.lit ?? 1, dk: L.dk * 0.6, look: e.look || [0.4, -0.6] }), -0.05); }
  if (o.girl) { const e = o.girl, L = cardLight(K, Ls, vadd(e.at, [0, 0.3, 0])); cardAt(S, K, e.at, 0.00112, () => kidBust({ face: true, hs: "pig", seed: 21, shirt: BUS.girl.top, hair: BUS.girl.hair, under: e.lit ?? 0.8, dk: L.dk * 0.7, look: e.look || [0.4, 0.2], mouth: "hum", skinI: 0 }), -0.05); }
  if (o.boy) { const b = o.boy, L = cardLight(K, Ls, vadd(b.at, [0, 1.2, 0])); cardAt(S, K, b.at, b.mpp || 0.00175, () => boy({ pose: b.pose || "push", dk: L.dk * 0.6, lit: b.lit ?? 0.7 }), b.bias ?? -0.1); }
  for (const c of o.cards || []) { const L = cardLight(K, Ls, vadd(c.pos, [0, c.h ?? 1, 0])); cardAt(S, K, c.pos, c.mpp, () => c.build(L), c.bias ?? 0, { ay: c.ay || 0, minZ: 0.3, blur: c.blur }); }
  // props on the floor
  const P = o.props || [["jug", [-0.35, 0.0, 0.45]], ["jug", [-0.15, 0, 0.35], 0.3], ["cereal", [-1.0, 0.31, 1.75]], ["jug", [1.0, 0.31, 6.6], 0.8], ["flash", [0.55, 0.32, 5.0], 0]];
  for (const [kind, pos, a] of P) { const L = cardLight(K, Ls, vadd(pos, [0, 0.15, 0])); if (kind === "jug") cardAt(S, K, pos, 0.0011, () => waterJug({ lvl: a ?? 0.6, dk: L.dk, li: L.li, seed: 28000 + pos[2] * 10 }), 0); else if (kind === "cereal") cardAt(S, K, pos, 0.00085, () => cerealBox({ dk: L.dk, li: L.li }), 0); else if (kind === "flash") cardAt(S, K, pos, 0.0006, () => g(flashlightCard({ on: 0, dk: L.dk }), { r: 80 }), 0); }
}
export function truck3(K, t = 0, o = {}) {
  o = { ...o, t };
  const Ls = o.lights || (TRUCK.lights[o.light || "frame0"])(t, o), S = bin(K), bow = o.bow || 0;
  let s = `<rect width="1080" height="1920" fill="${BUS.dark}"/>`;
  s += truckShell(K, Ls, o);
  s += bowCreases(K, bow, t);
  s += truckLife(K, Ls, S, o);
  truckPosts(K, Ls, S, o);
  truckHatch(K, Ls, S, o, t);
  truckVent(K, Ls, S, o, t);
  // mattresses: two columns + the odd one across, or the tower under the hatch
  const mats = [[-1.22, -0.2, 1.55, 3.45, 1], [-1.22, -0.22, 3.5, 5.4, 2], [-1.2, -0.25, 5.45, 7.4, 3], [0.18, 1.22, 2.5, 4.4, 4], [0.2, 1.22, 4.45, 6.35, 5], [0.15, 1.2, 6.4, 7.45, 6], [-0.15, 0.2, 3.0, 4.9, 7]];
  mats.forEach(([x0, x1, z0, z1, k]) => mattress3(K, Ls, S, x0, x1, z0, z1, k === 7 ? 0.14 : 0.2, 31000 + k * 17, { col: k % 3 === 0 ? "#d8c3b0" : BUS.tick, stripe: k % 3 === 0 ? "#b8646a" : k % 2 ? BUS.tickS : "#6a8a6a", tilt: k === 7 ? 0.02 : 0 }));
  if (o.tower) { const nT = Math.round(1 + (o.tower) * 6); for (let k = 0; k < nT; k++) mattress3(K, Ls, S, -0.5 + 0.05 * Math.sin(k * 2.3), 0.5 + 0.04 * Math.cos(k * 1.7), 0.05 + 0.06 * Math.sin(k * 1.3), 1.95 + 0.05 * Math.cos(k * 2.1), 0.17, 31200 + k * 13, { y: k * 0.18, col: k % 2 ? BUS.tick : "#d8c3b0", stripe: k % 2 ? BUS.tickS : "#b8646a", tilt: 0.02 * Math.sin(k * 3), bias: 0.1 - k * 0.01 }); }
  if (o.ladder) { const l0 = [0.0, 0, 1.9], l1 = [0.0, ceilY(0, 0.95) + 0.6 * o.ladder, 0.95]; for (const sd of [-0.22, 0.22]) S.add([sd, 1.2, 1.4], tube3(K, [vadd(l0, [sd, 0, 0]), vadd(l1, [sd, 0, 0])], [0.025, 0.025], toneB(Ls, "#9a7a52", [sd, 1.2, 1.4], [0, 0, 1]), { seed: 31300 + sd * 10, w: 2.2 }), -0.2); for (let k = 1; k < 9; k++) { const p = lerp3(l0, l1, k / 9); S.add(p, tube3(K, [vadd(p, [-0.22, 0, 0]), vadd(p, [0.22, 0, 0])], [0.018, 0.018], toneB(Ls, "#b08a5a", p, [0, 1, 0]), { seed: 31310 + k, w: 1.8 }), -0.21); } }
  for (const [i, f] of (o.batts || []).entries()) if (f > 0.1) { const b = battery3(K, bsh(Ls), i, f); S.add(b.c, b.svg, -0.3); }
  truckPeople(K, Ls, S, o, t);
  // the blanket thrown over a mattress corner, a sweater, a shoe
  s += S.out();
  // dirt seeping through the roof seams over the bow + dust in the air
  const seep = o.seep ?? (bow > 0.1 ? 0.6 : 0.15), dust = o.dust ?? 0.6;
  if (seep > 0) for (let k = 0; k < 7; k++) { const x = -0.9 + 1.8 * h2(k, 1, 51), z = TK.bowZ - 1.0 + 2.0 * h2(k, 2, 51); s += R.dustFall(K, t, [x, ceilY(x, z, bow) - 0.03, z], { amt: seep * (0.5 + 0.5 * h2(k, 3, 51)), len: 2.1, N: 12, seed: 31400 + k, col: "#e6c896", reach: 0.35 + 0.4 * h2(k, 4, 51), thick: 1 + bow }); }
  // a seam in the roof sheet (a lap joint, riveted) splitting open: fine dirt trickles down onto the face below (frame 0)
  if (o.trickle) { const { x = -0.1, z = 3.05, to = 0.7, amt = 1 } = o.trickle, y0 = ceilY(x, z, bow) - corr(z) - 0.005, rv = [];
    s += ink3(K, [[-1.25, y0, z], [1.25, ceilY(1.25, z, bow) - corr(z) - 0.005, z]], { w: clamp(pxAt(K, [x, y0, z]) * 0.008, 1.2, 5), col: "#140a06", op: 0.9 });
    for (let k = 0; k < 16; k++) { const xx = -1.2 + k * 0.16, q = proj(K, [xx, ceilY(xx, z, bow) - corr(z) - 0.008, z + 0.02]), c = toCam(K, [xx, 2, z]); if (q && c[2] > 0.3) rv.push([q[0], q[1], clamp(0.008 * K.f3 / c[2], 1, 6)]); }
    s += dotsP(rv, "#e9dcc0", 0.8);
    const gap = P3(K, [[x - 0.16, y0 - 0.004, z - 0.012], [x + 0.13, y0 - 0.004, z - 0.008], [x + 0.1, y0 - 0.004, z + 0.016], [x - 0.12, y0 - 0.004, z + 0.012]]); if (gap) s += shape(gap, "#0c0604", { seed: 31480, w: 2 });
    for (let k = 0; k < 9; k++) { const p = [x - 0.15 + 0.3 * h2(k, 1, 48), y0 - 0.008, z + 0.03 * (h2(k, 2, 48) - 0.5)], q = proj(K, p), c = toCam(K, p); if (q && c[2] > 0.3) s += shape(ell(q[0], q[1], clamp(0.012 * K.f3 / c[2], 2, 14), clamp(0.008 * K.f3 / c[2], 1.5, 9), 7), "#7a5a3a", { seed: 31481 + k, w: 1.6 }); }
    // the stream: a thin wavering thread of fine dirt, a column of grains round it, a few clumps, grains bouncing where it lands
    const top = proj(K, [x, y0 - 0.01, z]), bot = proj(K, [x, to, z]);
    if (top && bot) { const L = bot[1] - top[1], th = []; for (let i = 0; i <= 14; i++) { const u = i / 14; th.push([lerp(top[0], bot[0], u) + 3 * Math.sin(u * 9 + t * 6) * u, lerp(top[1], bot[1], u)]); }
      s += ink(th, { w: clamp(pxAt(K, [x, 1.5, z]) * 0.022, 5, 16) * amt, col: "#c9a46e", taper: 0.06, wob: 1.8 }) + ink(th.map(([a, b]) => [a - 1.5, b]), { w: clamp(pxAt(K, [x, 1.5, z]) * 0.005, 1.4, 4) * amt, col: "#fff0c8", op: 0.8, taper: 0.1 });
      const gr = [], cl = []; for (let i = 0; i < 140; i++) { const ph = (h2(i, 1, 49) + t * (0.5 + 0.4 * h2(i, 2, 49))) % 1, sp = (h2(i, 3, 49) - 0.5) * (10 + 40 * ph); gr.push([lerp(top[0], bot[0], ph) + sp, top[1] + L * ph, 1.2 + 2.2 * h2(i, 4, 49)]); }
      for (let i = 0; i < 9; i++) { const ph = (h2(i, 5, 49) + t * 0.8) % 1; cl.push([lerp(top[0], bot[0], ph) + (h2(i, 6, 49) - 0.5) * 12, top[1] + L * ph, 3 + 3 * h2(i, 7, 49)]); }
      for (let i = 0; i < 16; i++) { const ph = (h2(i, 8, 49) + t * 1.4) % 1, a = -PI / 2 + (h2(i, 9, 49) - 0.5) * 2.6, v = 30 + 60 * h2(i, 10, 49); gr.push([bot[0] + Math.cos(a) * v * ph, bot[1] + Math.sin(a) * v * ph + 140 * ph * ph, 1.4 + 1.6 * h2(i, 11, 49)]); }
      s += dotsP(gr, "#e9cf9c", 0.85 * amt) + dotsP(cl, "#a8804e", 0.95 * amt) + dotsP(gr.slice(0, 30).map(([a, b, r]) => [a - 0.6, b - 0.6, r * 0.5]), "#fff6dc", 0.8 * amt); }
  }
  // the flashlight beams (cones) + the hand that holds the frame-0 torch
  for (const L of Ls) if (L.dir && L.k > 1.5) s += beam3(K, L.pos, L.dir, (ceilY(L.pos[0], L.pos[2] + 1, bow) - L.pos[1]) / Math.max(0.3, L.dir[1]) * 1.02, L.ang * 0.82, t, { k: clamp(L.k / 3, 0.4, 1.1) * dust + 0.2, seed: 31500 + Math.round(L.pos[2] * 10) });
  if (o.torchHand !== false && ["frame0", "bowTurn"].includes(o.light || "frame0")) s += torchHand(K, Ls[0], o);
  // grade: vignette into the warm dark + glow at the lenses
  const vg = uid("vg"); s += `<radialGradient id="${vg}" cx="540" cy="820" r="1250" gradientUnits="userSpaceOnUse"><stop offset="0.45" stop-color="#2a160c" stop-opacity="0"/><stop offset="1" stop-color="#120804" stop-opacity="0.75"/></radialGradient><rect width="1080" height="1920" fill="url(#${vg})"/>`;
  if (o.lensHalo) for (const L of Ls) if (L.dir && L.k > 1) { const q = proj(K, L.pos); if (q) s += halo(q[0], q[1], clamp(pxAt(K, L.pos) * 0.35, 40, 500), "#ffe6a8", 0.8, 31600); }
  return s;
}
// the frame-0 torch: a kid's fist round a red flashlight, the forearm running off the bottom of the frame
function torchHand(K, L, o) {
  const a = proj(K, L.pos), b = proj(K, vadd(L.pos, L.dir, 0.3)); if (!a || !b) return "";
  const k = pxAt(K, L.pos) * 0.00062, ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / PI + 90;
  setInk(clamp(1 / k, 0.3, 5));
  const sk = mix(BUS.skin[1], BUS.dark, 0.25), skL = mix(BUS.skin[1], BUS.hot, 0.35);
  let s = tube(pp(60, 980, 40, 600, 10, 260, 0, 40), [250, 240, 200, 170], mix("#e6b13a", BUS.dark, 0.35), { seed: 31700, w: 4 });   // sleeve + forearm (mustard sweater)
  s += tube(pp(0, 300, -4, 120, 0, 10), [175, 168, 160], sk, { seed: 31701, w: 4 }) + ink(pp(-60, 250, -70, 60), { w: 14, col: skL, op: 0.6 });
  s += flashlightCard({ on: 1, seed: 31702 }).replace(/^/, "") ;
  s += shape(pp(-92, -10, -96, -120, -60, -160, 60, -160, 96, -120, 92, -10, 40, 30, -40, 30), sk, { seed: 31703, w: 4 });   // the fist wraps the barrel
  for (let i = 0; i < 4; i++) s += ink(pp(-80, -40 - i * 30, -40, -30 - i * 30, 0, -40 - i * 30), { w: 3, seed: 31704 + i }) + shape(ell(-86, -46 - i * 30, 14, 12, 7), mix(sk, "#ffffff", 0.1), { seed: 31710 + i, w: 2.4 });
  s += tube(pp(70, -20, 92, -100, 70, -150), [52, 46, 40], sk, { seed: 31720, w: 3.2 });   // thumb along the barrel
  s += dashRow(pp(-130, 520, 130, 520), { seed: 31721, gap: 14, len: 16, ang: 1.3, col: "#8a5a1a", op: 0.8 });
  setInk(1);
  return g(`<g transform="rotate(${n(ang)})">${s}</g>`, { x: a[0], y: a[1], sx: k, sy: k });
}
// ================================================================ CAST (design px). Full figures: feet at (0,0), +y down.
// mitt: a hand at the wrist point (x, y), pointing along ang (deg, 0 = up), size = palm width. kind: open | fist | grip | flat
export function mitt(x, y, ang, size, skin, o = {}) {
  const { kind = "open", seed = 1, side = 1, line = PAL.ink } = o, k = size / 100; let s = "";
  const P = (px, py) => { const a = ang * PI / 180, c = Math.cos(a), sn = Math.sin(a); return [x + (px * c - py * sn) * k, y + (px * sn + py * c) * k]; };
  const T = (pts) => pts.map(([a, b]) => P(a, b)), skS = mix(skin, BUS.dark, 0.3);
  if (kind === "fist" || kind === "grip") {
    s += shape(T(pp(-52, 0, -60, -60, -50, -110, 50, -110, 60, -60, 52, 0)), skin, { seed, w: 3.2 });
    for (let i = 0; i < 4; i++) s += shape(T(ell(-38 + i * 25.5, -118, 15, 17, 7)), skin, { seed: seed + 1 + i, w: 2.4 }) + fine(T(pp(-48 + i * 25.5, -86, -38 + i * 25.5, -92, -28 + i * 25.5, -86)), { seed: seed + 5 + i, w: 1.8 });
    s += tube(T(pp(side * 50, -30, side * 66, -70, side * 40, -96)), [34, 30, 24].map((v) => v * k), skin, { seed: seed + 9, w: 2.6 });
  } else {
    const spread = kind === "flat" ? 0.35 : 1, L = [70, 82, 78, 62];
    s += shape(T(pp(-50, 0, -58, -55, -50, -100, 50, -100, 58, -55, 50, 0)), skin, { seed, w: 3.2 });
    for (let i = 0; i < 4; i++) { const bx = -36 + i * 24, an = (-14 + i * 9) * spread * PI / 180, ex = bx + Math.sin(an) * L[i], ey = -96 - Math.cos(an) * L[i]; s += tube(T(pp(bx, -86, (bx + ex) / 2, (-96 + ey) / 2, ex, ey)), [26, 24, 20].map((v) => v * k), skin, { seed: seed + 1 + i, w: 2.4 }); s += fine(T(pp(bx - 8, (-96 + ey) / 2 - 4, bx, (-96 + ey) / 2, bx + 8, (-96 + ey) / 2 - 4)), { seed: seed + 7 + i, w: 1.6 }); }
    s += tube(T(pp(side * 48, -20, side * 82, -50, side * 100, -84)), [32, 28, 22].map((v) => v * k), skin, { seed: seed + 9, w: 2.6 });
    s += fine(T(pp(-30, -40, 0, -56, 26, -46)), { seed: seed + 11, w: 1.8 });
  }
  void skS; void line; return s;
}
// a figure from joints. arms: [{ s, e, h, kind, ha, under }] (shoulder, elbow, wrist; ha = hand angle deg). legs: [{ hip, knee, foot }].
export function fig(o) {
  const { seed = 1, dk = 0, li = 0, shirt, shirtS, stripes = null, sleeve = "short", pants, shoe = "#3a2a20", skin, sh = [-120, -1300, 120, -1300], hip = [-100, -820, 100, -820], belly = 0, armW = 66, legW = 92, head = "", headAt = [0, -1420], back = false } = o;
  const T = (c) => mix(mix(c, BUS.dark, dk), BUS.hot, li * 0.3), sS = T(shirtS || shade(shirt, 0.3)); let s = "", front = "";
  for (const L of o.legs || []) { s += tube([L.hip, L.knee, L.foot.map((v, i) => v - (i ? 30 : 0))], [legW * 1.1, legW, legW * 0.85], T(pants), { seed: seed + 3 + L.hip[0], w: 3.4 }) + fine([lerp3(L.hip.concat(0), L.knee.concat(0), 0.6).slice(0, 2), L.knee], { seed: seed + 4, w: 2 }); s += shape(pp(L.foot[0] - 50, L.foot[1] - 40, L.foot[0] + 70 * (L.dir || 1), L.foot[1] - 36, L.foot[0] + 90 * (L.dir || 1), L.foot[1], L.foot[0] - 54, L.foot[1]), T(shoe), { seed: seed + 6 + L.foot[0], w: 3.2 }); }
  const [sx0, sy0, sx1, sy1] = sh, [hx0, hy0, hx1, hy1] = hip, bl = belly * 90;
  const tor = pp(sx0 * 0.55, sy0 - 30, sx0, sy0 + 10, sx0 * 1.05 - bl * 0.3, (sy0 + hy0) / 2, hx0 - bl, hy0 - 60, hx0 * 1.02, hy0 + 30, hx1 * 1.02, hy1 + 30, hx1 + bl, hy1 - 60, sx1 * 1.05 + bl * 0.3, (sy1 + hy1) / 2, sx1, sy1 + 10, sx1 * 0.55, sy1 - 30);
  const armDraw = (A, i) => {
    const sw = sleeve === "short" ? 0.45 : sleeve === "long" ? 1.02 : 0, up = [A.s, A.e], fa = [A.e, A.h]; let a = "";
    a += tube([A.s, lerp3(A.s.concat(0), A.e.concat(0), 0.5).slice(0, 2), A.e], [armW * 1.1, armW, armW * 0.92], T(sleeve === "long" ? shirt : skin), { seed: seed + 20 + i, w: 3.2 });
    a += tube([A.e, lerp3(A.e.concat(0), A.h.concat(0), 0.5).slice(0, 2), A.h], [armW * 0.92, armW * 0.84, armW * 0.72], T(sleeve === "long" ? shirt : skin), { seed: seed + 22 + i, w: 3.2 });
    if (sleeve === "short") { const m = lerp3(A.s.concat(0), A.e.concat(0), sw).slice(0, 2); a += tube([A.s, m], [armW * 1.35, armW * 1.25], T(shirt), { seed: seed + 24 + i, w: 3.2 }) + dashRow([[m[0] - armW * 0.5, m[1]], [m[0] + armW * 0.5, m[1]]], { seed: seed + 25, gap: 9, len: 6, col: sS, op: 0.8 }); if (stripes) for (let k = 1; k < 3; k++) { const q = lerp3(A.s.concat(0), m.concat(0), k / 3); a += ink([[q[0] - armW * 0.6, q[1]], [q[0] + armW * 0.6, q[1] + 4]], { w: 14, col: T(stripes[k % stripes.length]), taper: 0.1 }); } }
    if (sleeve === "long") a += tube([A.h, [A.h[0] + (A.h[0] - A.e[0]) * 0.05, A.h[1] + (A.h[1] - A.e[1]) * 0.05]], [armW * 0.8, armW * 0.8], T(mix(shirt, "#000000", 0.1)), { seed: seed + 26 + i, w: 2.6 });
    a += mitt(A.h[0], A.h[1], A.ha ?? 180, armW * 1.5, T(o.handCol || skin), { kind: A.kind || "open", seed: seed + 30 + i * 9, side: A.side ?? (i ? -1 : 1) });
    return a;
  };
  const arms = o.arms || [];
  arms.forEach((A, i) => { if (A.behind) s += armDraw(A, i); });
  s += shape(tor, T(shirt), { seed: seed + 10, jit: 2, w: 4 });
  if (stripes) { const id = uid("st"); s += `<clipPath id="${id}"><path d="M${tor.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}Z"/></clipPath><g clip-path="url(#${id})">`; for (let k = 0; k < 14; k++) { const y = sy0 - 20 + k * 46; s += `<path d="M-400,${y}L400,${y + 6}L400,${y + 22}L-400,${y + 16}Z" fill="${T(stripes[k % stripes.length])}"/>`; } s += "</g>" + shape(tor, "none", { seed: seed + 10, jit: 2, w: 4 }).replace(/<path d="[^"]*" fill="none"\/>/, ""); }
  s += shape(pp(sx1 * 0.3, sy1 - 20, sx1, sy1 + 10, sx1 * 1.05 + bl * 0.3, (sy1 + hy1) / 2, hx1 + bl, hy1 - 60, hx1 * 1.02, hy1 + 30, hx1 * 0.4, hy1 + 30, sx1 * 0.5, (sy1 + hy1) / 2), back ? mix(sS, "#000000", 0) : sS, { line: false }).replace("/>", ' opacity="0.55"/>');
  s += fine(pp(-30, hy0 - 120, 0, hy0 - 100, 40, hy0 - 125), { seed: seed + 11 }) + fine(pp(sx0 * 0.4, sy0 + 120, sx0 * 0.2, sy0 + 260), { seed: seed + 12 });
  s += dashRow(pp(hx0 * 1.02, hy0 + 20, 0, hy0 + 26, hx1 * 1.02, hy1 + 20), { seed: seed + 13, gap: 12, len: 7, col: sS, op: 0.7 });
  if (o.collar) { const cy = sy0 - 30; s += shape(pp(-70, cy - 6, 0, cy + 70, 70, cy - 6, 96, cy + 34, 30, cy + 70, 0, cy + 96, -30, cy + 70, -96, cy + 34), T(mix(shirt, "#ffffff", 0.5)), { seed: seed + 15, w: 3 }); if (!back) { s += ink(pp(0, cy + 96, 4, hy0 - 10), { w: 2.6, col: sS, seed: seed + 16 }); for (let k = 0; k < 4; k++) s += shape(ell(14, cy + 150 + k * 110, 8, 8, 6), T("#e8e2d0"), { seed: seed + 17 + k, w: 1.8 }); } }
  if (o.pocket && !back) { const px = sx1 * 0.45, py = sy1 + 110; s += poly(pp(px - 48, py, px + 48, py, px + 46, py + 90, px - 46, py + 92), T(mix(shirt, "#000000", 0.04)), { seed: seed + 18, w: 2.4 }) + tube(pp(px - 16, py + 30, px - 14, py - 40), [12, 12], T("#2a4a8a"), { seed: seed + 19, w: 2 }) + tube(pp(px + 10, py + 30, px + 14, py - 30), [12, 12], T("#c23a2a"), { seed: seed + 20, w: 2 }); }
  if (o.belt) s += poly(pp(hx0 * 1.02, hy0 - 6, hx1 * 1.02, hy1 - 6, hx1 * 1.02, hy1 + 26, hx0 * 1.02, hy0 + 26), T(o.belt), { seed: seed + 14, w: 2.6 });
  s += g(head, { x: headAt[0], y: headAt[1] });
  arms.forEach((A, i) => { if (!A.behind) front += armDraw(A, i); });
  return s + front;
}
// ED RAY (55): heavy-set, white short-sleeve shirt, glasses, grey hair thinning on top, kind tired face, ruddy
export function edHead(e = {}) {
  const { under = 0, dk = 0, smile = 0.3, look = [0, 0], back = false, seed = 33000 } = e, C = BUS.ed, T = (c) => mix(c, BUS.dark, dk), U = (c, k = 1) => mix(T(c), BUS.hot, clamp(under * 0.5 * k));
  const hw = 132, hh = 150; let s = "";
  const hd = pp(0, -hh, -hw * 0.85, -hh * 0.85, -hw, -hh * 0.2, -hw * 1.04, hh * 0.35, -hw * 0.8, hh * 0.85, -hw * 0.3, hh * 1.06, hw * 0.3, hh * 1.06, hw * 0.8, hh * 0.85, hw * 1.04, hh * 0.35, hw, -hh * 0.2, hw * 0.85, -hh * 0.85);
  for (const sd of [-1, 1]) s += shape(ell(sd * hw * 1.02, -hh * 0.02, 24, 38, 8), back ? T(C.skinS) : U(C.skin, 0.6), { seed: seed + sd, w: 3 });
  s += shape(hd, T(C.skin), { seed: seed + 2, jit: 2, w: 4.2 });
  if (back) { s += shape(pp(-hw * 1.02, hh * 0.2, -hw * 1.0, -hh * 0.6, -hw * 0.5, -hh * 0.9, hw * 0.5, -hh * 0.9, hw, -hh * 0.6, hw * 1.02, hh * 0.2, hw * 0.6, hh * 0.5, -hw * 0.6, hh * 0.5), T(C.hair), { seed: seed + 3, w: 3.4 }) + shape(ell(0, -hh * 0.7, hw * 0.45, hh * 0.25, 12), T(C.skin), { line: false }); for (let k = 0; k < 8; k++) s += ink(pp(-hw * 0.9 + k * hw * 0.25, -hh * 0.4, -hw * 0.85 + k * hw * 0.25, hh * 0.3), { w: 2, col: T("#8a8478"), op: 0.7, seed: seed + 10 + k }); s += ink(pp(-hw * 1.0, -hh * 0.05, -hw * 1.1, -hh * 0.1), { w: 6, col: T(C.glass) }) + ink(pp(hw * 1.0, -hh * 0.05, hw * 1.1, -hh * 0.1), { w: 6, col: T(C.glass) }); return s; }
  if (under > 0.05) s += shape(pp(-hw * 0.95, hh * 0.1, -hw * 0.4, 0, hw * 0.4, 0, hw * 0.95, hh * 0.1, hw * 0.8, hh * 0.85, 0, hh * 1.05, -hw * 0.8, hh * 0.85), U(C.skin, 1.2), { line: false }).replace("/>", ` opacity="${n(clamp(under))}"/>`) + shape(pp(-hw * 0.8, -hh * 0.82, 0, -hh * 0.98, hw * 0.8, -hh * 0.82, hw * 0.9, -hh * 0.4, 0, -hh * 0.5, -hw * 0.9, -hh * 0.4), T(C.skinS), { line: false }).replace("/>", ` opacity="${n(0.6 * under)}"/>`);
  else s += shape(pp(hw * 0.3, -hh * 0.95, hw * 0.85, -hh * 0.85, hw, -hh * 0.2, hw * 1.04, hh * 0.35, hw * 0.8, hh * 0.85, hw * 0.35, hh * 1.0, hw * 0.55, hh * 0.3), T(C.skinS), { line: false }).replace("/>", ' opacity="0.6"/>');
  // hair: grey, thinning on top, combed back at the sides; a few strands over the crown
  s += shape(pp(-hw * 1.04, hh * 0.05, -hw * 1.0, -hh * 0.6, -hw * 0.75, -hh * 0.82, -hw * 0.6, -hh * 0.55, -hw * 0.85, -hh * 0.1), T(C.hair), { seed: seed + 3, w: 3 }) + shape(pp(hw * 1.04, hh * 0.05, hw * 1.0, -hh * 0.6, hw * 0.75, -hh * 0.82, hw * 0.6, -hh * 0.55, hw * 0.85, -hh * 0.1), T(C.hair), { seed: seed + 4, w: 3 });
  for (let k = 0; k < 4; k++) s += ink(pp(-hw * 0.5 + k * hw * 0.3, -hh * 0.92, -hw * 0.3 + k * hw * 0.3, -hh * 1.02, -hw * 0.05 + k * hw * 0.3, -hh * 0.94), { w: 2.4, col: T("#9a948a"), seed: seed + 20 + k });
  // forehead lines, brows (kind, a little raised in the middle), tired bags, glasses (thick dark frames)
  for (let k = 0; k < 3; k++) s += fine(pp(-hw * 0.45, -hh * (0.55 - k * 0.09), 0, -hh * (0.6 - k * 0.09), hw * 0.45, -hh * (0.55 - k * 0.09)), { seed: seed + 30 + k, w: 2.2 });
  const ex = hw * 0.4, ey = -hh * 0.12;
  for (const sd of [-1, 1]) {
    s += shape(ell(sd * ex, ey, 30, 26, 12), T("#f6f0e6"), { seed: seed + 40 + sd, w: 2.6 }) + `<circle cx="${n(sd * ex + look[0] * 10)}" cy="${n(ey + 4 + look[1] * 9)}" r="11" fill="${PAL.ink}"/>` + `<circle cx="${n(sd * ex + look[0] * 10 + 3)}" cy="${n(ey + look[1] * 9 + (under > 0.2 ? 9 : -2))}" r="3.6" fill="#fff8e0"/>`;
    s += shape(pp(sd * ex - 34, ey - 4, sd * ex - 26, ey - 26, sd * ex, ey - 32, sd * ex + 26, ey - 26, sd * ex + 34, ey - 4, sd * ex + 14, ey - 12, sd * ex - 14, ey - 12), T(C.skin), { line: false });   // heavy lids
    s += ink(pp(sd * ex - 36, ey - 4, sd * ex - 12, ey - 14, sd * ex + 12, ey - 14, sd * ex + 36, ey - 2), { w: 5, seed: seed + 42 + sd, taper: 0.3 });
    for (let i = 1; i <= 2; i++) s += fine(pp(sd * ex - 26 + i * 3, ey + 22 + i * 10, sd * ex, ey + 28 + i * 12, sd * ex + 26 - i * 3, ey + 22 + i * 10), { seed: seed + 44 + i + sd, w: 2 });
    s += ink(pp(sd * ex * 0.35, ey - 46 - (sd > 0 ? 2 : 0), sd * ex * 0.9, ey - 56, sd * ex * 1.5, ey - 44), { w: 7, col: T("#8a8478"), seed: seed + 50 + sd, taper: 0.35 });
    const fr = pp(sd * ex - 48, ey - 30, sd * ex + 46, ey - 32, sd * ex + 48, ey + 22, sd * ex + 30, ey + 36, sd * ex - 34, ey + 36, sd * ex - 50, ey + 20);
    s += shape(fr, "none", { seed: seed + 52 + sd, w: 7, col: T(C.glass) }).replace(/<path d="[^"]*" fill="none"\/>/, "") + ink(pp(sd * ex - 30, ey - 20, sd * ex - 10, ey - 26), { w: 4, col: "#ffffff", op: 0.45 * (1 - dk) });
  }
  s += ink(pp(-ex + 46, ey - 18, 0, ey - 24, ex - 46, ey - 18), { w: 6, col: T(C.glass) }) + ink(pp(-ex - 48, ey - 20, -hw * 0.98, ey - 30), { w: 5, col: T(C.glass) }) + ink(pp(ex + 48, ey - 20, hw * 0.98, ey - 30), { w: 5, col: T(C.glass) });
  // nose (broad), cheeks, smile lines, mouth, the soft double chin
  s += shape(pp(-16, ey + 12, -34, hh * 0.34, -22, hh * 0.42, 0, hh * 0.44, 22, hh * 0.42, 34, hh * 0.34, 16, ey + 12), U(mix(C.skin, "#e07a6a", 0.3), 0.9), { seed: seed + 60, w: 3 });
  if (under > 0.2) s += shape(pp(-14, ey + 10, 14, ey + 10, 8, ey - 30, -8, ey - 30), T(C.skinS), { line: false }).replace("/>", ' opacity="0.5"/>');
  s += shape(ell(-hw * 0.55, hh * 0.32, 28, 18, 8), "#e8706a", { line: false }).replace("/>", ' opacity="0.35"/>') + shape(ell(hw * 0.55, hh * 0.32, 28, 18, 8), "#e8706a", { line: false }).replace("/>", ' opacity="0.35"/>');
  for (const sd of [-1, 1]) s += fine(pp(sd * 40, hh * 0.38, sd * 62, hh * 0.56, sd * 58, hh * 0.7), { seed: seed + 62 + sd, w: 2.4 });
  const my = hh * 0.6; s += ink(pp(-42, my - smile * 6, -20, my + smile * 10, 0, my + smile * 13, 20, my + smile * 10, 42, my - smile * 6), { w: 4.6, seed: seed + 64 });
  s += fine(pp(-hw * 0.5, hh * 0.92, 0, hh * 1.0, hw * 0.5, hh * 0.92), { seed: seed + 65, w: 2.4 });
  if (e.sweat) s += glint(-hw * 0.45, -hh * 0.5, 10, "#fff8e0") + shape(ell(hw * 0.7, -hh * 0.1, 5, 9, 6), "#fff4d6", { line: false }).replace("/>", ' opacity="0.8"/>');
  return s;
}
const ED = { shirt: BUS.ed.shirt, shirtS: BUS.ed.shirtS, pants: BUS.ed.slacks, skin: BUS.ed.skin, belly: 0.9, sh: [-190, -1330, 190, -1330], hip: [-175, -820, 175, -820], armW: 82, legW: 118, belt: "#4a3424", headAt: [0, -1490], collar: true, pocket: true };
// ed(o): pose front | back | lift (a mattress overhead, under the sagging roof) | boost (from behind, his hands under the boy's feet, the
// boy's legs going up into the hatch) | seat (driver, from behind: head + shoulders)
export function ed(o = {}) {
  const { pose = "front", dk = 0, li = 0, under = 0, smile = 0.4, look = [0, 0] } = o, back = pose === "back" || pose === "boost";
  const legs = [{ hip: [-90, -820], knee: [-100, -420], foot: [-110, 0], dir: -1 }, { hip: [90, -820], knee: [100, -420], foot: [110, 0] }];
  const head = edHead({ under, dk, smile, look, back, sweat: o.sweat });
  if (pose === "lift") {
    const mc = mix(mix(BUS.tick, BUS.dark, dk), BUS.hot, li * 0.3), mcS = mix(mc, BUS.dark, 0.3), sag = (u) => 50 * Math.sin(PI * u);
    const topE = Array.from({ length: 9 }, (_, i) => [lerp(-640, 660, i / 8), lerp(-2230, -2260, i / 8) + sag(i / 8) * 0.4]), botE = topE.map(([x, y], i) => [x + 10, y + 150 + sag(i / 8) * 0.8]);
    let mat = shape(topE.concat(botE.slice().reverse()), mc, { seed: 33100, w: 4.4 }) + shape(botE.concat(botE.slice().reverse().map(([x, y]) => [x - 20, y + 36])), mcS, { seed: 33101, w: 3 });
    for (let k = 1; k < 14; k++) { if (k % 3 === 0) continue; const u = k / 14, i = Math.round(u * 8); mat += ink([[topE[i][0], topE[i][1] + 6], [botE[i][0] - 4, botE[i][1] - 6]], { w: 6, col: mix(BUS.tickS, BUS.dark, dk), op: 0.75 }); }
    mat += dashRow(topE, { seed: 33102, gap: 16, len: 10, ang: 1.4, col: mix(BUS.tickS, BUS.dark, dk), op: 0.8 }) + shape(ell(160, -2160, 110, 46, 12), BUS.stain, { line: false }).replace("/>", ' opacity="0.35"/>') + dots(-560, -2210, 1150, 110, 22, { seed: 33103, col: mix(BUS.tickS, PAL.ink, 0.4), r0: 5 });
    return mat + fig({ ...ED, seed: 33200, dk, li, legs: [{ hip: [-90, -820], knee: [-150, -430], foot: [-190, 0], dir: -1 }, { hip: [90, -820], knee: [140, -440], foot: [180, 0] }], head, arms: [{ s: [-190, -1310], e: [-360, -1620], h: [-400, -1960], ha: 10, kind: "grip", side: 1 }, { s: [190, -1310], e: [360, -1640], h: [420, -1990], ha: -10, kind: "grip", side: -1 }] });
  }
  if (pose === "boost") {
    // the boy's legs (jeans, sneakers) go up out of the top; Ed's hands cup under his shoes
    const by = boyLegs({ dk, li });
    return g(by, { x: 30, y: -1980 }) + fig({ ...ED, seed: 33300, dk, li, back: true, legs: [{ hip: [-90, -820], knee: [-140, -420], foot: [-170, 0], dir: -1 }, { hip: [90, -820], knee: [130, -420], foot: [160, 0] }], head, arms: [{ s: [-190, -1310], e: [-260, -1600], h: [-120, -1880], ha: 40, kind: "flat", side: 1 }, { s: [190, -1310], e: [280, -1610], h: [150, -1890], ha: -40, kind: "flat", side: -1 }] });
  }
  if (pose === "seat") return fig({ ...ED, seed: 33400, dk, li, back: true, legs: [], head, arms: [{ s: [-190, -1310], e: [-280, -1050], h: [-200, -900], ha: 120, kind: "grip", behind: true }, { s: [190, -1310], e: [280, -1050], h: [200, -900], ha: -120, kind: "grip", behind: true }] });
  return fig({ ...ED, seed: 33500, dk, li, back, legs, head, arms: [{ s: [-190, -1310], e: [-240, -1060], h: [-250, -820], ha: 180 }, { s: [190, -1310], e: [240, -1060], h: [250, -820], ha: 180 }] });
}
// Ed's bust lit from below (S13): hip (0,0) at the bottom of the card
export const edBust = (o = {}) => g(fig({ ...ED, seed: 33600, dk: o.dk || 0, li: 0.2, legs: [], head: edHead({ under: o.lit ?? 1, dk: o.dk || 0, smile: 0, look: o.look || [0.4, -0.6], sweat: 1 }), arms: [{ s: [-190, -1310], e: [-250, -1000], h: [-260, -560], ha: 180, behind: true }, { s: [190, -1310], e: [250, -1000], h: [260, -560], ha: 180, behind: true }] }) + shape(pp(-200, -1200, 200, -1200, 190, -820, -190, -820), mix(BUS.hot, "#ffffff", 0.2), { line: false }).replace("/>", ` opacity="${n(0.2 * (o.lit ?? 1))}" style="mix-blend-mode:screen"/>`), { y: 820 });
// THE BOY (14): thin, shaggy brown hair, striped T (navy / cream / rust), jeans, sneakers
const BOYC = { shirt: BUS.boy.b, stripes: [BUS.boy.a, BUS.boy.b, BUS.boy.c, BUS.boy.b], pants: BUS.boy.jeans, skin: BUS.skin[0], sh: [-118, -1240, 118, -1240], hip: [-88, -800, 88, -800], armW: 64, legW: 78, shoe: "#e8e2d4", headAt: [0, -1380] };
export function boyHead(e = {}) {
  const { dk = 0, under = 0, back = false, look = [0, -0.5], shade_ = 0, seed = 34000 } = e, T = (c) => mix(c, BUS.dark, clamp(dk + shade_)), U = (c) => mix(T(c), BUS.hot, under * 0.5), hw = 92, hh = 118, hc = T(BUS.boy.hair); let s = "";
  const hd = pp(0, -hh, -hw * 0.85, -hh * 0.82, -hw, -hh * 0.1, -hw * 0.9, hh * 0.5, -hw * 0.45, hh * 1.0, 0, hh * 1.06, hw * 0.45, hh * 1.0, hw * 0.9, hh * 0.5, hw, -hh * 0.1, hw * 0.85, -hh * 0.82);
  for (const sd of [-1, 1]) s += shape(ell(sd * hw * 0.98, 0, 17, 26, 8), T(BUS.skinS[0]), { seed: seed + sd, w: 2.6 });
  s += shape(hd, back ? T(BUS.skinS[0]) : U(BUS.skin[0]), { seed: seed + 2, w: 3.8 });
  if (back) { s += shape(pp(-hw * 1.08, hh * 0.55, -hw * 1.06, -hh * 0.8, 0, -hh * 1.14, hw * 1.06, -hh * 0.8, hw * 1.08, hh * 0.55, hw * 0.5, hh * 0.68, 0, hh * 0.62, -hw * 0.5, hh * 0.7), hc, { seed: seed + 3, w: 3.4 }); for (let k = 0; k < 8; k++) s += ink(pp(-hw * 0.85 + k * hw * 0.24, -hh * 0.9, -hw * 0.8 + k * hw * 0.24, 0, -hw * 0.85 + k * hw * 0.24, hh * 0.6), { w: 2.2, col: mix(hc, "#000000", 0.35), op: 0.7, seed: seed + 10 + k }); return s; }
  if (shade_ < 0.5) { const ex = hw * 0.38, ey = 0; for (const sd of [-1, 1]) s += shape(ell(sd * ex, ey, 17, 14, 10), T("#f6f0e6"), { seed: seed + 20 + sd, w: 2.6 }) + `<circle cx="${n(sd * ex + look[0] * 7)}" cy="${n(ey + 2 + look[1] * 6)}" r="7.5" fill="${PAL.ink}"/>` + ink(pp(sd * ex - 20, ey - 4, sd * ex, ey - 14, sd * ex + 20, ey - 4), { w: 3.6, seed: seed + 22 + sd }) + ink(pp(sd * ex * 0.4, ey - 34, sd * ex, ey - 40, sd * ex * 1.5, ey - 32), { w: 4.4, col: hc, seed: seed + 24 + sd });
    s += shape(pp(-6, 8, -14, 48, 0, 54, 14, 48, 6, 8), U(mix(BUS.skin[0], "#ffffff", 0.15)), { seed: seed + 26, w: 2.4 }) + ink(pp(-20, 82, 0, 80, 22, 84), { w: 3.4, seed: seed + 27 }) + dots(-hw * 0.6, 20, hw * 1.2, 30, 9, { seed: seed + 28, col: T("#c0705a"), r0: 2.4 }); }
  else s += shape(hd, T("#1a0f0a"), { line: false }).replace("/>", ` opacity="${n(clamp(shade_ * 0.8))}"/>`);
  s += shape(pp(-hw * 1.1, hh * 0.35, -hw * 1.08, -hh * 0.75, 0, -hh * 1.16, hw * 1.08, -hh * 0.75, hw * 1.1, hh * 0.35, hw * 0.85, -hh * 0.22, hw * 0.45, -hh * 0.38, 0, -hh * 0.3, -hw * 0.45, -hh * 0.4, -hw * 0.85, -hh * 0.22), hc, { seed: seed + 30, w: 3.4 });
  for (let k = 0; k < 6; k++) s += ink(pp(-hw * 0.7 + k * hw * 0.28, -hh * 0.95, -hw * 0.75 + k * hw * 0.28, -hh * 0.5, -hw * 0.6 + k * hw * 0.28, -hh * 0.3), { w: 2, col: mix(hc, "#000000", 0.4), op: 0.7, seed: seed + 40 + k });
  return s;
}
function boyLegs(o = {}) { const T = (c) => mix(mix(c, BUS.dark, o.dk || 0), BUS.hot, (o.li || 0) * 0.3); let s = ""; for (const sd of [-1, 1]) s += tube(pp(sd * 50, -380, sd * 56, -150, sd * 44, 80), [80, 74, 66], T(BUS.boy.jeans), { seed: 34100 + sd, w: 3.4 }) + shape(pp(sd * 44 - 50, 70, sd * 44 + 46, 70, sd * 44 + 60, 170, sd * 44 - 40, 180), T("#e8e2d4"), { seed: 34102 + sd, w: 3.2 }) + ink(pp(sd * 44 - 46, 150, sd * 44 + 56, 146), { w: 5, col: T("#c23a2a") }); s += poly(pp(-120, -420, 120, -420, 110, -360, -110, -360), T(BUS.post), { seed: 34105, w: 3 }); return s; }
// boy(o): pose stand | back | push (on the tower, arms up, palms flat on the lid, from below) | box (in the wooden box,
// fists up on the planks) | reach (at the rim, leaning down, one arm into the hole: hand at (0,0) of o.handAt) | van (sitting,
// holding the little girl's hands; face in shadow)
export function boy(o = {}) {
  const { pose = "stand", dk = 0, lit = 0 } = o, li = lit * 0.6;
  const head = (b, e = {}) => boyHead({ dk, under: lit, back: b, ...e });
  const legs = [{ hip: [-60, -800], knee: [-66, -400], foot: [-70, 0], dir: -1 }, { hip: [60, -800], knee: [66, -400], foot: [72, 0] }];
  if (pose === "push" || pose === "box") {
    const up = pose === "box" ? [{ s: [-118, -1230], e: [-210, -1520], h: [-110, -1780], ha: -10, kind: "fist", side: 1 }, { s: [118, -1230], e: [230, -1500], h: [140, -1820], ha: 15, kind: "fist", side: -1 }] : [{ s: [-118, -1230], e: [-240, -1480], h: [-200, -1760], ha: 0, kind: "flat", side: 1 }, { s: [118, -1230], e: [250, -1470], h: [220, -1770], ha: 0, kind: "flat", side: -1 }];
    return fig({ ...BOYC, seed: 34200, dk, li, back: true, legs: [{ hip: [-60, -800], knee: [-110, -420], foot: [-90, 0], dir: -1 }, { hip: [60, -800], knee: [90, -430], foot: [100, 0] }], head: head(true), arms: up });
  }
  if (pose === "reach") return fig({ ...BOYC, seed: 34300, dk, li, legs: [], sh: [-118, -1240, 118, -1240], head: g(head(false, { look: [0, 0.9] }), { r: 0 }), headAt: [0, -1370], arms: [{ s: [-118, -1220], e: [-130, -950], h: [-60, -700], ha: 170, kind: "grip", side: 1 }, { s: [118, -1220], e: [240, -1000], h: [250, -820], ha: 190, kind: "flat", side: -1, behind: true }] });
  if (pose === "van") return fig({ ...BOYC, seed: 34400, dk, li, legs: [], head: head(false, { shade_: 0.75 }), arms: [{ s: [-118, -1220], e: [-170, -980], h: [-50, -860], ha: 110, kind: "grip", side: 1 }, { s: [118, -1220], e: [170, -980], h: [50, -860], ha: -110, kind: "grip", side: -1 }] });
  return fig({ ...BOYC, seed: 34500, dk, li, back: pose === "back", legs, head: head(pose === "back"), arms: [{ s: [-118, -1230], e: [-150, -1000], h: [-160, -780], ha: 180 }, { s: [118, -1230], e: [150, -1000], h: [160, -780], ha: 180 }] });
}
// THE GIRL (about 6): pigtails with yellow ribbons, a pink top, red shorts, sandals. Full figure (cast) or hum bust (kidBust)
export function girl(o = {}) {
  const { dk = 0, lit = 0, hum = false, back = false } = o;
  const head = g(kidBust({ face: !back, hs: "pig", seed: 21, shirt: BUS.girl.top, hair: BUS.girl.hair, under: lit, dk, mouth: hum ? "hum" : "line", look: [0.2, 0], skinI: 0 }), { y: 262 - 30 });
  return fig({ seed: 34600, dk, li: lit * 0.4, shirt: BUS.girl.top, shirtS: BUS.girl.topS, pants: "#c23a3a", skin: BUS.skin[0], shoe: "#d9a060", sh: [-80, -760, 80, -760], hip: [-66, -460, 66, -460], armW: 44, legW: 54, legs: [{ hip: [-40, -460], knee: [-44, -230], foot: [-46, 0], dir: -1 }, { hip: [40, -460], knee: [44, -230], foot: [48, 0] }], head: g(head, { sx: 0.95 }), headAt: [0, -770], back, arms: [{ s: [-80, -750], e: [-104, -600], h: [-110, -460], ha: 180 }, { s: [80, -750], e: [104, -600], h: [110, -460], ha: 180 }] }).replace(/<g transform="translate\(0 -770\)[^>]*>/, (m) => m);
}
// a kidnapper: a stocking-mask silhouette (no face), dark clothes, gloved hands; i = 0 | 1 | 2; the gun is a dark shape held LOW
export function maskMan(i = 0, o = {}) {
  const C = BUS.mask, w = [1, 1.08, 0.94][i], hgt = [1, 1.04, 0.97][i], sd = 35000 + i * 50;
  const head = shape(pp(0, -150, -96, -120, -112, -20, -96, 90, -50, 140, 0, 150, 50, 140, 96, 90, 112, -20, 96, -120), C.stocking, { seed: sd, w: 4 }) + shape(pp(-20, -150, 0, -210, 24, -150), C.stocking, { seed: sd + 1, w: 3 }) + shape(pp(-60, -20, -40, -30, -30, 20, -10, 50, 10, 50, 30, 20, 40, -30, 60, -20, 46, 40, 0, 80, -46, 40), mix(C.stocking, "#000000", 0.25), { line: false }).replace("/>", ' opacity="0.6"/>') + ink(pp(-80, -60, 0, -76, 80, -60), { w: 3, col: "#5a5048", op: 0.6 }) + ink(pp(-90, 40, -60, 100, 0, 120), { w: 3, col: "#5a5048", op: 0.5 });
  const gun = i === 1 ? poly(pp(-40, -40, 40, -40, 30, 520, -10, 540), "#16131a", { seed: sd + 5, w: 3 }) : poly(pp(-20, -10, 30, -10, 26, 170, -14, 180), "#16131a", { seed: sd + 5, w: 3 });
  const f = fig({ seed: sd + 10, shirt: C.body, shirtS: C.bodyD, sleeve: "long", pants: C.bodyD, skin: C.glove, handCol: C.glove, shoe: "#141018", sh: [-150 * w, -1330 * hgt, 150 * w, -1330 * hgt], hip: [-110 * w, -840 * hgt, 110 * w, -840 * hgt], armW: 70, legW: 100, legs: [{ hip: [-70, -840 * hgt], knee: [-80, -420 * hgt], foot: [-110, 0], dir: -1 }, { hip: [70, -840 * hgt], knee: [80, -420 * hgt], foot: [110, 0] }], head, headAt: [0, -1480 * hgt], arms: i === 1 ? [{ s: [-150 * w, -1310 * hgt], e: [-170, -1050], h: [-40, -900], ha: 150, kind: "grip" }, { s: [150 * w, -1310 * hgt], e: [170, -1050], h: [40, -950], ha: -150, kind: "grip" }] : [{ s: [-150 * w, -1310 * hgt], e: [-190, -1060], h: [-200, -820], ha: 180, kind: "grip" }, { s: [150 * w, -1310 * hgt], e: [190, -1060], h: [200, -820], ha: 180, kind: "grip" }] });
  return (i === 1 ? g(gun, { x: 0, y: -930, r: 18 }) : g(gun, { x: i ? -200 : 200, y: -830, r: i ? 12 : -12 })) + f;
}
// a gloved hand on a shovel (props sheet + hatch-from-above): grip at (0,0), the shaft runs down-left, the arm off up-right
export function shovelCard(o = {}) { const { seed = 35300, dirt = 1 } = o; let s = tube(pp(0, 0, -320, 620), [44, 44], "#a8784a", { seed, w: 3.4 }) + grain(-300, 0, 300, 600, { seed: seed + 1, ang: 2.05, dens: 0.4 }); s += poly(pp(-300, 600, -350, 640, -460, 820, -400, 900, -260, 860, -230, 700, -280, 620), "#7a7a80", { seed: seed + 2, w: 3.6 }); if (dirt) s += shape(pp(-440, 800, -380, 760, -300, 800, -280, 860, -400, 880), BUS.soil, { seed: seed + 3, w: 2.6 }) + dots(-460, 740, 200, 150, 14, { seed: seed + 4, col: BUS.soil, r0: 8, op: 1 }); s += tube(pp(40, -60, 300, -320, 560, -520), [120, 132, 140], BUS.mask.body, { seed: seed + 5, w: 3.6 }) + mitt(0, -10, -140, 150, BUS.mask.glove, { kind: "grip", seed: seed + 6 }) + ink(pp(60, -90, 90, -120), { w: 4, col: "#3a343e" }); return s; }
export const glovedHand = (o = {}) => tube(pp(0, 0, 160, 300, 260, 560), [130, 140, 150], BUS.mask.body, { seed: 35400, w: 3.6 }) + mitt(0, 0, -30 + (o.r || 0), 160, BUS.mask.glove, { kind: o.kind || "open", seed: 35401 }) + dashRow(pp(-60, -60, 60, -60), { seed: 35402, gap: 10, len: 8, col: "#3a343e" });
// the witness cat on a fence post (the channel's host cat, small). (0,0) = the foot of the post
export const catPost = (o = {}) => { const post = poly(pp(-60, 0, 60, 0, 54, -900, -54, -900), "#8a7458", { seed: 35500, w: 3.4 }) + grain(-50, -890, 100, 880, { seed: 35501, ang: PI / 2, dens: 0.6 }) + poly(pp(-60, -900, 60, -900, 50, -930, -50, -930), "#9c8466", { seed: 35502, w: 2.6 }); return post + g(hostCat({ look: [-0.3, 0.1] }), { x: 0, y: -930 - 380, sx: 0.62 }); };
// ================================================================ OUTDOORS: light modes + building blocks
// osh(mode): an "sh" for the watcher kit (box / obox / tube3 / plane3). day = hot gold 1976 afternoon (sun high right),
// eve = 8 pm low gold sun (long shadows, violet shade), night = quarry blue-grey under the moon.
export const OUT = {
  day: { sun: vnorm([0.45, 0.75, -0.48]), lit: "#fff0c0", litK: 0.3, mid: "#7a5aa0", shade: "#4a3a7a", sky: BUS.sky, skyHi: BUS.skyHi, skyLo: "#f8ecd0", haze: "#f4e2c0" },
  eve: { sun: vnorm([-0.75, 0.2, 0.6]), lit: "#ffb24a", litK: 0.45, mid: "#8a4a6a", shade: "#3a2a5e", sky: "#f2b880", skyHi: "#6a6aa8", skyLo: "#ffd89a", haze: "#ffcf8a" },
  night: { sun: vnorm([0.4, 0.6, -0.7]), lit: "#9aa8e0", litK: 0.18, mid: "#2a3068", shade: "#141836", sky: "#1e2350", skyHi: "#0c0e28", skyLo: "#3a3a70", haze: "#3a4078" },
};
export function osh(mode = "day") {
  const M = OUT[mode], night = mode === "night";
  const base = (c, nr) => { const d = nr ? vdot(nr, M.sun) : 0.4; const c0 = night ? mix(c, "#262c5a", 0.55) : c; return d > 0.5 ? mix(c0, M.lit, M.litK) : d > 0.12 ? c0 : d > -0.3 ? mix(c0, M.mid, night ? 0.35 : 0.34) : mix(c0, M.shade, night ? 0.5 : 0.52); };
  return { mode, M, night, day: mode === "day", dusk: mode === "eve", woods: false, lamps: [], glows: [], fade: (c) => c, base, f: (c, nr) => base(c, nr), under: (c) => mix(night ? mix(c, "#262c5a", 0.55) : c, M.shade, 0.45) };
}
// sky: a banded gradient (hard steps, old cel), sun disc + rays (day / eve), stars + moon (night), far hills
export function skyB(K, sh, o = {}) {
  const M = sh.M, fh = [K.f[0], 0, K.f[2]], fl = Math.hypot(fh[0], fh[2]) || 1, hz = proj(K, vadd(K.C, [fh[0] / fl * 3000, 0, fh[2] / fl * 3000])), hy = hz ? hz[1] : K.f[1] > 0 ? 2600 : -600; let s = "";
  const bands = [[M.skyHi, -1e4], [mix(M.skyHi, M.sky, 0.5), hy - 1500], [M.sky, hy - 900], [mix(M.sky, M.skyLo, 0.5), hy - 420], [M.skyLo, hy - 160]];
  for (const [c, y0] of bands) s += `<rect x="0" y="${n(clamp(y0, -10, 1930))}" width="1080" height="${n(1930 - clamp(y0, -10, 1930))}" fill="${c}"/>`;
  const dirP = (az, el, d = 2000) => vadd(K.C, [Math.cos(el) * Math.sin(az) * d, Math.sin(el) * d, Math.cos(el) * Math.cos(az) * d]);
  if (sh.night) { const st = []; for (let i = 0; i < 220; i++) { const p = proj(K, dirP(h2(i, 1, 71) * 2 * PI, 0.08 + h2(i, 2, 71) * 1.3)); if (p && p[0] > -5 && p[0] < 1085 && p[1] > -5 && p[1] < hy) st.push([p[0], p[1], 0.8 + 2 * h2(i, 3, 71) ** 3]); } s += dotsP(st, "#e8e8ff", 0.85); for (let i = 0; i < 6; i++) { const q = st[i * 7]; if (q) s += glint(q[0], q[1], 9, "#f0f0ff"); }
    const mp = proj(K, dirP(-0.5, 0.75)); if (mp && mp[0] > -100 && mp[0] < 1180 && mp[1] > -100) s += halo(mp[0], mp[1], 260, "#8f9aff", 0.8, 71000) + shape(ell(mp[0], mp[1], 34, 34, 20), "#eef0ff", { seed: 71001, w: 2.4 }) + dots(mp[0] - 22, mp[1] - 20, 40, 36, 6, { seed: 71002, col: "#b4b8e2", r0: 4 }); }
  else { const sp = proj(K, vadd(K.C, vs(M.sun, 2000))); if (sp && sp[0] > -400 && sp[0] < 1480 && sp[1] > -400 && sp[1] < 2300) { s += halo(sp[0], sp[1], sh.dusk ? 520 : 380, sh.dusk ? "#ffb45a" : "#fff2c0", 1, 71010); for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * PI + 0.1; s += `<path d="M${n(sp[0])},${n(sp[1])}L${n(sp[0] + Math.cos(a - 0.05) * 1400)},${n(sp[1] + Math.sin(a - 0.05) * 1400)}L${n(sp[0] + Math.cos(a + 0.05) * 1400)},${n(sp[1] + Math.sin(a + 0.05) * 1400)}Z" fill="${sh.dusk ? "#ffd08a" : "#fff6d8"}" opacity="0.1" style="mix-blend-mode:screen"/>`; } s += shape(ell(sp[0], sp[1], sh.dusk ? 70 : 52, sh.dusk ? 66 : 52, 20), sh.dusk ? "#fff0b0" : "#fffbe8", { line: false }); } }
  if (!sh.night) for (let i = 0; i < 7; i++) { const az = Math.atan2(fh[0], fh[2]) + (h2(i, 1, 72) - 0.5) * 1.6, el = 0.05 + 0.18 * h2(i, 2, 72), c0 = proj(K, dirP(az, el)); if (!c0) continue; const L = 260 + 360 * h2(i, 3, 72), bot = c0[1] + 30, pts = [[c0[0] - L / 2, bot]]; for (let k = 0; k <= 7; k++) { const u = k / 7; pts.push([c0[0] - L / 2 + L * u, bot - L * (0.12 + 0.22 * Math.sin(PI * u) * (0.6 + 0.4 * h2(i, k, 73)))]); } pts.push([c0[0] + L / 2, bot]); const cc = sh.dusk ? ["#f6c090", "#ffe2b0", "#b87a8a"] : ["#fbf6ea", "#ffffff", "#c8cbe6"]; s += shape(pts, cc[0], { seed: 72100 + i, w: 2.2 }) + shape(pts.slice(1, -1).map(([x, y]) => [x + 10, y + 14]).concat([[c0[0] + L * 0.3, bot - 10], [c0[0] - L * 0.3, bot - 10]]), cc[1], { line: false }) + shape([[c0[0] - L / 2, bot], [c0[0] + L / 2, bot], [c0[0] + L * 0.42, bot - 22], [c0[0] - L * 0.42, bot - 22]], cc[2], { line: false }); }
  // far hills: two soft ridges in the haze (the Coast Range), a line of trees
  for (const [k, dist, ht, col] of [[0, 2600, 140, mix(M.skyLo, sh.night ? "#141838" : "#9a8aa8", 0.45)], [1, 1500, 70, mix(M.skyLo, sh.night ? "#101430" : "#8a7a6a", 0.6)]]) { const pts = []; for (let i = 0; i <= 24; i++) { const az = Math.atan2(fh[0], fh[2]) - 1.2 + 2.4 * i / 24, hgt = ht * (0.5 + 0.5 * Math.sin(i * 0.9 + k * 2) * Math.sin(i * 0.37 + 1)); const p = proj(K, vadd([K.C[0], 0, K.C[2]], [Math.sin(az) * dist, hgt, Math.cos(az) * dist])); if (p) pts.push(p); } if (pts.length > 2) s += shape(pts.concat([[pts[pts.length - 1][0], 2100], [pts[0][0], 2100]]), col, { line: false }) + ink(pts, { w: 2, col: mix(col, "#000000", 0.25), op: 0.6, taper: 0.02 }); }
  return s;
}
// grass blades / dry weeds near the camera: ink ticks rooted on the ground (one path per tone)
export function grassB(K, sh, x0, x1, z0, z1, N, seed, o = {}) {
  const { col = BUS.straw, h = 0.35, y = 0, lean = 0.3, maxPx = 220 } = o; let dL = "", dD = "";
  for (let i = 0; i < N; i++) { const p = [lerp(x0, x1, h2(i, 1, seed)), y, lerp(z0, z1, h2(i, 2, seed))], c = toCam(K, p); if (c[2] < 0.35) continue; const a = proj(K, p), hh = h * (0.5 + h2(i, 3, seed)), b = proj(K, vadd(p, [lean * hh * (h2(i, 4, seed) - 0.5), hh, lean * hh * (h2(i, 5, seed) - 0.5)])); if (!a || !b || a[1] < -50 || a[1] > 2000 || a[0] < -50 || a[0] > 1130) continue; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 3 || L > maxPx * 4) continue; const w = clamp(L * 0.06, 0.8, 9), nx = -(b[1] - a[1]) / L * w, ny = (b[0] - a[0]) / L * w, m = [(a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.08, (a[1] + b[1]) / 2]; const d = `M${n(a[0] - nx)},${n(a[1] - ny)}Q${n(m[0] - nx * 0.6)},${n(m[1] - ny * 0.6)} ${n(b[0])},${n(b[1])}Q${n(m[0] + nx * 0.6)},${n(m[1] + ny * 0.6)} ${n(a[0] + nx)},${n(a[1] + ny)}Z`; if (h2(i, 6, seed) < 0.45) dD += d; else dL += d; }
  const cL = sh.f(col, [0.3, 0.8, -0.5]), cD = mix(sh.f(col, [-0.6, 0.3, 0.5]), PAL.ink, 0.25);
  return (dD ? `<path d="${dD}" fill="${cD}"/>` : "") + (dL ? `<path d="${dL}" fill="${cL}"/>` : "");
}
// pebbles / gravel speckle on a ground patch (two tones), sized by distance
export function gravelB(K, sh, x0, x1, z0, z1, N, seed, o = {}) { const { y = 0, col = BUS.gravel, r = 0.03 } = o; let a = [], b = []; for (let i = 0; i < N; i++) { const p = [lerp(x0, x1, h2(i, 1, seed)), y + 0.003, lerp(z0, z1, h2(i, 2, seed))], c = toCam(K, p); if (c[2] < 0.3) continue; const q = proj(K, p); if (!q || q[0] < -10 || q[0] > 1090 || q[1] < -10 || q[1] > 1930) continue; const rr = clamp(r * (0.4 + h2(i, 3, seed)) * K.f3 / c[2], 0.6, 40); (h2(i, 4, seed) < 0.5 ? a : b).push([q[0], q[1], rr]); } const sq = (L) => { let d = ""; for (const [x, y, r_] of L) d += `M${n(x - r_)},${n(y)}a${n(r_)},${n(r_ * 0.6)} 0 1,0 ${n(2 * r_)},0a${n(r_)},${n(r_ * 0.6)} 0 1,0 ${n(-2 * r_)},0Z`; return d; }; return `<path d="${sq(a)}" fill="${mix(sh.f(col, [0, 1, 0]), "#ffffff", 0.2)}"/><path d="${sq(b)}" fill="${mix(sh.f(col, [0, 1, 0]), PAL.ink, 0.35)}"/>`; }
// eucalyptus: a tall pale trunk with peeling bark strips, leaning limbs, drooping blue-green leaf clumps
export function euc3(K, sh, S, base, seed, o = {}) {
  const H = o.h || 16, pal = BUS.euc, lean = [0.6 * (h2(seed, 1) - 0.5), 0, 0.4 * (h2(seed, 2) - 0.5)], top = vadd(base, [lean[0] * H * 0.15, H * 0.62, lean[2] * H * 0.15]);
  const bark = sh.f(pal.bark, [-0.5, 0.2, -0.8]); let tr = tube3(K, [base, vadd(base, [0.1, H * 0.25, 0]), lerp3(base, top, 0.6), top], [0.42, 0.34, 0.27, 0.2], bark, { seed, w: 2.8 });
  const b0 = proj(K, base), b1 = proj(K, top); if (b0 && b1) { const wpx = 0.34 * pxAt(K, base); if (wpx > 5) for (let i = 0; i < 18; i++) { const u0 = h2(seed, i, 3) * 0.85, u1 = u0 + 0.04 + 0.1 * h2(seed, i, 4), off = (h2(seed, i, 5) - 0.5) * wpx * 1.2 * (1 - u0 * 0.5); const A = [lerp(b0[0], b1[0], u0) + off, lerp(b0[1], b1[1], u0)], B_ = [lerp(b0[0], b1[0], u1) + off * 0.9, lerp(b0[1], b1[1], u1)]; tr += shape([A, [A[0] + wpx * 0.12, A[1]], [B_[0] + wpx * 0.1, B_[1]], B_], h2(seed, i, 6) < 0.5 ? sh.f(pal.barkD, [-0.5, 0.2, -0.8]) : sh.f("#e9b88a", [-0.5, 0.2, -0.8]), { seed: seed + i, w: 1.6 }); } }
  S.add(vadd(base, [0, 3, 0]), tr, 0.5);
  const ends = []; for (let k = 0; k < 5; k++) { const a = k / 5 * 2 * PI + h2(seed, k, 7), r = 2.5 + 2 * h2(seed, k, 8), e = vadd(top, [Math.cos(a) * r, 2 + 3 * h2(seed, k, 9), Math.sin(a) * r * 0.7]); ends.push(e); S.add(e, tube3(K, [lerp3(base, top, 0.75), lerp3(top, e, 0.5), e], [0.16, 0.1, 0.05], bark, { seed: seed + 20 + k, w: 2 }), 1.4); }
  for (let i = 0; i < (o.n || 34); i++) { const e = ends[i % 5], p = vadd(e, [(h2(seed, i, 10) - 0.5) * 3.6, (h2(seed, i, 11) - 0.6) * 2.4, (h2(seed, i, 12) - 0.5) * 3]), d = vnorm(vsub(p, top)), C = { L: sh.f(pal.L, d), M: sh.f(pal.M, d), D: sh.f(pal.D, d) };
    S.card(card(K, p, (0.9 + 0.5 * h2(seed, i, 13)) / 100, () => WA.leafBlob(0, 0, 100, C, seed * 7 + i, { sq: 1.25, lx: -0.1, ly: -0.25 }) + ticks(-70, 40, 140, 80, 9, { seed: seed + i, len: 26, ang: PI / 2, angVar: 0.3, col: C.D, op: 0.9, tw: 3 }), { minZ: 0.6 }), 0); }
}
// a wooden power pole with a cross arm + glass insulators; wires between poles sag (ink)
export function powerPole3(K, sh, S, base, o = {}) { const [x, y, z] = base, wood = "#7a6450"; let s = tube3(K, [base, [x, y + 5, z], [x, y + 10, z]], [0.16, 0.14, 0.12], sh.f(wood, vnorm([K.C[0] - x, 0, K.C[2] - z])), { seed: 72000 + x, w: 2.6 }); s += box(K, sh, [x - 1.2, y + 9.2, z - 0.06], [x + 1.2, y + 9.34, z + 0.06], wood, 72001 + x, { w: 2 }); for (const dx of [-1.0, -0.35, 0.35, 1.0]) s += box(K, sh, [x + dx - 0.04, y + 9.34, z - 0.04], [x + dx + 0.04, y + 9.52, z + 0.04], "#8fc0b0", 72002 + dx * 10, { w: 1.4 }); S.add([x, y + 5, z], s, 0.2); }
export function wiresB(K, sh, S, poles, o = {}) { const col = sh.night ? "#0c0e20" : "#2a2430"; for (let i = 0; i < poles.length - 1; i++) { const A = poles[i], B_ = poles[i + 1]; for (const dx of [-1.0, -0.35, 0.35, 1.0]) { const pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push([lerp(A[0], B_[0], u) + 0, lerp(A[1], B_[1], u) + 9.5 - 1.6 * u * (1 - u) * 4 * 0.35, lerp(A[2], B_[2], u) + dx]); } S.add(pts[8], ink3(K, pts, { w: 1.6, col, taper: 0.02, wob: 0.3 }), -2); } } }
// barbed-wire fence: weathered posts every 3 m, 3 wires with barbs
export function fence3(K, sh, S, x0, x1, z, o = {}) { const col = "#8a7458"; for (let x = Math.ceil(x0 / 3) * 3; x <= x1; x += 3) { const lean = 0.06 * (h2(x, 1, 73) - 0.5); S.add([x, 0.6, z], obox(K, sh, [x - 0.05, -0.05, z - 0.05], [0.1, 0, 0], [lean, 1.25, 0], [0, 0, 0.1], col, 73000 + x, { w: 1.8 }), 0); } for (const y of [0.45, 0.8, 1.12]) { const pts = []; for (let k = 0; k <= 30; k++) { const x = lerp(x0, x1, k / 30); pts.push([x, y - 0.05 * Math.sin((x / 3) * PI) ** 2, z]); } let s = ink3(K, pts, { w: 1.3, col: "#3a3036", taper: 0.01, wob: 0.2 }); for (let k = 0; k < 60; k++) { const x = lerp(x0, x1, k / 60), p = [x, y, z]; if (pxAt(K, p) < 40) continue; s += ink3(K, [vadd(p, [-0.02, -0.02, 0]), vadd(p, [0.02, 0.02, 0])], { w: 1.2, col: "#3a3036" }) + ink3(K, [vadd(p, [-0.02, 0.02, 0]), vadd(p, [0.02, -0.02, 0])], { w: 1.2, col: "#3a3036" }); } S.add([(x0 + x1) / 2, y, z], s, -0.05); } }
// THE BUS: a 1970s conventional yellow school bus, NO lettering (plain yellow header, blank plate). pos = centre at the
// ground, yaw (0 = facing +x). o: kids (heads in windows), arms (out of the open windows), roll (wheel turn), stopped
export function bus3(K, sh, S, pos, yaw, o = {}) {
  const Lb = 10.8, hw = 1.22, A = [Math.cos(yaw), 0, Math.sin(yaw)], Sd = [-Math.sin(yaw), 0, Math.cos(yaw)], Y = BUS.yellow, seed = 74000;
  const L = (u, v, sv) => [pos[0] + A[0] * (u - Lb / 2) + Sd[0] * sv, pos[1] + v, pos[2] + A[2] * (u - Lb / 2) + Sd[2] * sv];
  const ob = (u0, u1, v0, v1, w, col, sd, op = {}) => obox(K, sh, L(u0, v0, -w), vs(A, u1 - u0), [0, v1 - v0, 0], vs(Sd, 2 * w), col, sd, { w: 2.6, ...op });
  const items = [];
  // body, roof cap, hood, fenders, bumper
  items.push([L(4.3, 1.8, 0), ob(0, 8.75, 0.62, 2.92, hw, Y, seed)]);
  items.push([L(4.3, 3.0, 0), ob(0.05, 8.7, 2.92, 3.04, hw - 0.08, mix(Y, "#ffffff", 0.15), seed + 10)]);
  items.push([L(9.7, 1.2, 0), ob(8.75, 10.45, 0.7, 1.72, 0.84, Y, seed + 20)]);
  for (const sd of [-1, 1]) items.push([L(9.6, 0.9, sd), obox(K, sh, L(8.85, 0.55, sd * 0.84), vs(A, 1.35), [0, 0.55, 0], vs(Sd, sd * 0.36), "#1e1c22", seed + 25 + sd, { w: 2.2 })]);
  items.push([L(10.55, 0.55, 0), ob(10.45, 10.62, 0.42, 0.7, hw, "#18161c", seed + 30)]);
  items.push([L(0, 0.6, 0), ob(-0.12, 0.02, 0.42, 0.66, hw, "#18161c", seed + 31)]);
  // wheels (drums + hubs)
  for (const wu of [2.3, 9.35]) for (const sd of [-1, 1]) { const wc = L(wu, 0.52, sd * (hw - 0.18)), nr = vs(Sd, sd), q = P3(K, circ3(vadd(wc, nr, 0.17), A, [0, 1, 0], 0.52, 20)), hq = P3(K, circ3(vadd(wc, nr, 0.19), A, [0, 1, 0], 0.26, 14)); if (!q || vdot(nr, vsub(K.C, wc)) < 0) continue; let w = shape(q, "#18161e", { seed: seed + 40 + wu, w: 2.4 }) + (hq ? shape(hq, sh.f("#c8c4b8", nr), { seed: seed + 42 + wu, w: 2 }) : ""); for (let k = 0; k < 6; k++) { const a = (o.roll || 0) + k / 6 * 2 * PI, p = vadd(vadd(vadd(wc, nr, 0.2), A, Math.cos(a) * 0.18), [0, Math.sin(a) * 0.18, 0]), qq = proj(K, p); if (qq) w += `<circle cx="${n(qq[0])}" cy="${n(qq[1])}" r="${n(clamp(pxAt(K, p) * 0.025, 1, 6))}" fill="#4a4650"/>`; } items.push([vadd(wc, nr, 0.3), w]); }
  // sides: windows (top glass, lower sash dropped open = dark interior + kids), black rub rails, the folding door, mirrors
  for (const sd of [-1, 1]) {
    const nr = vs(Sd, sd), so = sd * (hw + 0.006); if (vdot(nr, vsub(K.C, L(4.3, 1.8, so))) <= 0) continue; let f = "";
    const px = pxAt(K, L(4.3, 1.8, so));
    for (const v of [1.02, 1.38, 1.74]) { const q = P3(K, [L(0.1, v, so), L(8.7, v, so), L(8.7, v + 0.07, so), L(0.1, v + 0.07, so)]); if (q) f += poly(q, "#141218", { seed: seed + 50 + v * 10, w: 1.2 }); }
    for (let k = 0; k < 10; k++) { const u0 = 0.55 + k * 0.8, u1 = u0 + 0.7; if (sd > 0 && u1 > 8.0) continue; const top = P3(K, [L(u0, 2.3, so), L(u1, 2.3, so), L(u1, 2.72, so), L(u0, 2.72, so)]), bot = P3(K, [L(u0, 1.86, so), L(u1, 1.86, so), L(u1, 2.3, so), L(u0, 2.3, so)]); if (top) f += poly(top, sh.day ? "#bcd6e8" : sh.dusk ? "#f0c08a" : "#3a4070", { seed: seed + 60 + k, w: 2 }) + (sh.day && px > 20 ? `<path d="${pth(top.slice(0, 3))}Z" fill="#ffffff" opacity="0.35"/>` : ""); if (bot) { f += poly(bot, "#2a2026", { seed: seed + 70 + k, w: 2 }); if (o.kids !== false && h2(k, sd, 75) < 0.75) { const hc = L((u0 + u1) / 2 + 0.1 * (h2(k, 2, 75) - 0.5), 2.08, so - sd * 0.1), hq = proj(K, hc); if (hq) { const r = clamp(0.14 * pxAt(K, hc), 2, 60); f += shape(ell(hq[0], hq[1], r * 0.9, r, 10), HAIRS[k % HAIRS.length], { seed: seed + 80 + k, w: 1.6 }) + (sd * (K.C[2] - pos[2]) > 0 ? shape(ell(hq[0] + r * 0.1, hq[1] + r * 0.35, r * 0.72, r * 0.62, 10), BUS.skin[k % 3], { seed: seed + 85 + k, w: 1.4 }) : ""); } } } for (const uu of [u0, u1]) f += ink3(K, [L(uu, 1.86, so), L(uu, 2.72, so)], { w: clamp(px * 0.05, 1.4, 10), col: sh.f(Y, nr) }); f += ink3(K, [L(u0, 2.3, so), L(u1, 2.3, so)], { w: clamp(px * 0.03, 1, 7), col: sh.f("#c9c4b8", nr) });
      if (o.arms !== false && h2(k, sd, 76) < 0.4) { const w0 = L(u0 + 0.35, 1.9, so), w1 = L(u0 + 0.5, 1.75, so + sd * 0.35), w2 = L(u0 + 0.65, 1.86, so + sd * 0.62); f += tube3(K, [w0, w1, w2], [0.045, 0.04, 0.035], sh.f(BUS.skin[k % 3], nr), { seed: seed + 90 + k, w: 1.6 }); const hq = proj(K, w2); if (hq) f += shape(ell(hq[0], hq[1], clamp(pxAt(K, w2) * 0.05, 2, 30), clamp(pxAt(K, w2) * 0.04, 2, 24), 8), sh.f(BUS.skin[k % 3], nr), { seed: seed + 95 + k, w: 1.4 }); } }
    if (sd > 0) { const q = P3(K, [L(8.05, 0.62, so), L(8.65, 0.62, so), L(8.65, 2.72, so), L(8.05, 2.72, so)]); if (q) f += poly(q, "#2a2830", { seed: seed + 100, w: 2 }) + ink3(K, [L(8.35, 0.65, so), L(8.35, 2.7, so)], { w: 2, col: "#c9c4b8" }) + poly(P3(K, [L(8.1, 1.4, so), L(8.6, 1.4, so), L(8.6, 2.6, so), L(8.1, 2.6, so)]) || [[0, 0], [0, 0], [0, 0]], sh.day ? "#bcd6e8" : "#5a5a7a", { seed: seed + 101, w: 1.6 }); }
    for (const u of [1.2, 4.0, 7.0]) { const rv = proj(K, L(u, 1.58, so)); if (rv && px > 30) f += dotsP(Array.from({ length: 6 }, (_, j) => { const q = proj(K, L(u + j * 0.12 - 0.3, 1.58, so)); return q ? [q[0], q[1], clamp(px * 0.012, 0.8, 3)] : null; }).filter(Boolean), "#8a6a10", 0.8); }
    f += ink3(K, [L(0.2, 0.68, so), L(8.6, 0.68, so)], { w: clamp(px * 0.02, 1, 5), col: "#b8a070", op: 0.6 });   // road dust along the skirt
    items.push([L(4.3, 1.8, so * 1.4), f]);
    const mA = L(9.2, 2.2, sd * (hw + 0.05)), mB = L(9.4, 2.35, sd * (hw + 0.55)); items.push([mB, tube3(K, [mA, mB], [0.018, 0.018], "#2a2830", { seed: seed + 110 + sd }) + ob(9.35, 9.45, 2.05, 2.55, 0.0, "#1e1c22", seed + 112).replace(/x/, "x") + obox(K, sh, vadd(mB, [0, -0.25, 0]), vs(A, 0.05), [0, 0.42, 0], vs(Sd, sd * 0.22), "#1e1c22", seed + 113 + sd, { w: 1.8 })]);
  }
  // front: windshield (2 panes), grille, round headlights, blank plate; roof lights fore + aft; the rear emergency door
  { const nr = A; if (vdot(nr, vsub(K.C, L(10.45, 1.2, 0))) > 0) { let f = ""; const q = P3(K, [L(10.46, 0.85, -0.55), L(10.46, 0.85, 0.55), L(10.46, 1.62, 0.55), L(10.46, 1.62, -0.55)]); if (q) { f += poly(q, sh.f("#c9c6bc", nr), { seed: seed + 120, w: 2.2 }); for (let k = 1; k < 9; k++) f += ink3(K, [L(10.47, 0.88, -0.55 + k * 0.122), L(10.47, 1.6, -0.55 + k * 0.122)], { w: 2, col: "#3a3840" }); } for (const sd of [-1, 1]) { const hq = P3(K, circ3(L(10.47, 1.05, sd * 0.7), Sd, [0, 1, 0], 0.11, 14)); if (hq) f += shape(hq, "#fff6d8", { seed: seed + 122 + sd, w: 2.2 }); } const pl = P3(K, [L(10.63, 0.47, -0.2), L(10.63, 0.47, 0.2), L(10.63, 0.66, 0.2), L(10.63, 0.66, -0.2)]); if (pl) f += poly(pl, "#e9e4d4", { seed: seed + 125, w: 1.6 }); items.push([L(10.8, 1.2, 0), f]); }
    if (vdot(A, vsub(K.C, L(8.75, 2.3, 0))) > 0) { for (const sd of [-1, 1]) { const q = P3(K, [L(8.76, 1.8, sd * 0.05), L(8.76, 1.8, sd * 1.1), L(8.76, 2.75, sd * 1.12), L(8.76, 2.75, sd * 0.05)]); if (q) items.push([L(8.8, 2.3, sd), poly(q, sh.day ? "#9fc0d8" : "#4a4a6a", { seed: seed + 130 + sd, w: 2.4 }) + `<path d="${pth([q[0], q[1], lerp3(q[1].concat(0), q[2].concat(0), 0.4).slice(0, 2)])}Z" fill="#ffffff" opacity="0.3"/>`]); } }
    for (const [u, c] of [[8.68, "#e83a2a"], [0.08, "#e83a2a"]]) for (const sd of [-1, 1]) items.push([L(u, 2.8, sd), ob(u - 0.05, u + 0.03, 2.72, 2.86, 0.0, c, seed + 140 + u, {}).replace(/x/, "x") + obox(K, sh, L(u - 0.06, 2.72, sd * 0.62), vs(A, 0.08), [0, 0.15, 0], vs(Sd, sd * 0.2), sd > 0 ? "#f2a01a" : c, seed + 141 + u + sd, { w: 1.6 })]);
    if (vdot(vs(A, -1), vsub(K.C, L(0, 1.8, 0))) > 0) { const q = P3(K, [L(-0.006, 0.75, -0.42), L(-0.006, 0.75, 0.42), L(-0.006, 2.75, 0.42), L(-0.006, 2.75, -0.42)]), g_ = P3(K, [L(-0.008, 1.8, -0.36), L(-0.008, 1.8, 0.36), L(-0.008, 2.6, 0.36), L(-0.008, 2.6, -0.36)]); let f = (q ? poly(q, sh.f(Y, vs(A, -1)), { seed: seed + 150, w: 2.2 }) : "") + (g_ ? poly(g_, "#3a3a48", { seed: seed + 151, w: 2 }) : ""); for (const sd of [-1, 1]) { const tq = P3(K, circ3(L(-0.007, 1.2, sd * 0.85), Sd, [0, 1, 0], 0.09, 12)); if (tq) f += shape(tq, "#c8281e", { seed: seed + 152 + sd, w: 1.8 }); } const pl = P3(K, [L(-0.13, 0.45, -0.2), L(-0.13, 0.45, 0.2), L(-0.13, 0.62, 0.2), L(-0.13, 0.62, -0.2)]); if (pl) f += poly(pl, "#e9e4d4", { seed: seed + 155, w: 1.6 }); items.push([L(-0.4, 1.8, 0), f]); } }
  S.add(L(Lb / 2, 1.5, 0), (() => { const sq = P3(K, [L(-0.2, 0.01, -hw - 0.1), L(Lb, 0.01, -hw - 0.1), L(Lb, 0.01, hw + 0.4), L(-0.2, 0.01, hw + 0.4)]); return sq ? `<path d="${pth(sq)}Z" fill="#2a1a3a" opacity="0.4" style="mix-blend-mode:multiply"/>` : ""; })() + items.sort((a, b) => toCam(K, b[0])[2] - toCam(K, a[0])[2]).map((x) => x[1]).join(""), o.bias || 0);
}
// the white panel van (early-70s), windows painted over from inside (white paint, brush streaks), no lettering
export function van3(K, sh, S, pos, yaw, o = {}) {
  const Lv = 4.7, hw = 0.98, A = [Math.cos(yaw), 0, Math.sin(yaw)], Sd = [-Math.sin(yaw), 0, Math.cos(yaw)], seed = 75000, W_ = "#eeece4";
  const L = (u, v, sv) => [pos[0] + A[0] * (u - Lv / 2) + Sd[0] * sv, pos[1] + v, pos[2] + A[2] * (u - Lv / 2) + Sd[2] * sv];
  const ob = (u0, u1, v0, v1, w, col, sd) => obox(K, sh, L(u0, v0, -w), vs(A, u1 - u0), [0, v1 - v0, 0], vs(Sd, 2 * w), col, sd, { w: 2.6 });
  const it = [[L(2.0, 1.2, 0), ob(0, 3.9, 0.45, 2.05, hw, W_, seed)], [L(4.3, 0.9, 0), ob(3.9, 4.7, 0.45, 1.25, hw - 0.04, W_, seed + 10)], [L(4.0, 1.6, 0), obox(K, sh, L(3.9, 1.25, -hw + 0.04), vs(A, 0.55), [0, 0.8, 0], vs(Sd, 2 * hw - 0.08), W_, seed + 12, { w: 2.4 })]];
  for (const wu of [0.95, 3.95]) for (const sd of [-1, 1]) { const wc = L(wu, 0.36, sd * (hw - 0.1)), nr = vs(Sd, sd); if (vdot(nr, vsub(K.C, wc)) < 0) continue; const q = P3(K, circ3(vadd(wc, nr, 0.12), A, [0, 1, 0], 0.36, 18)), hq = P3(K, circ3(vadd(wc, nr, 0.13), A, [0, 1, 0], 0.16, 12)); if (q) it.push([vadd(wc, nr, 0.3), shape(q, "#18161e", { seed: seed + 20 + wu, w: 2.2 }) + (hq ? shape(hq, sh.f("#b8b4aa", nr), { seed: seed + 22, w: 1.8 }) : "")]); }
  for (const sd of [-1, 1]) { const nr = vs(Sd, sd), so = sd * (hw + 0.005); if (vdot(nr, vsub(K.C, L(2, 1.2, so))) <= 0) continue; let f = "";
    for (const [u0, u1] of [[0.4, 1.7], [2.0, 3.3]]) { const q = P3(K, [L(u0, 1.3, so), L(u1, 1.3, so), L(u1, 1.85, so), L(u0, 1.85, so)]); if (q) { f += poly(q, mix(sh.f("#d8d4c8", nr), "#9a9aa8", 0.2), { seed: seed + 30 + u0, w: 2 }); for (let k = 0; k < 6; k++) f += ink3(K, [L(u0 + 0.1 + k * 0.2, 1.35, so), L(u0 + 0.2 + k * 0.2, 1.8, so)], { w: clamp(pxAt(K, L(u0, 1.5, so)) * 0.02, 1, 5), col: "#ffffff", op: 0.6 }); if (o.slits) f += ink3(K, [L(u0 + 0.3, 1.5, so), L(u0 + 0.7, 1.55, so)], { w: 2, col: "#fff6d0" }); } }
    const dq = P3(K, [L(3.92, 0.5, so), L(3.92, 1.95, so)].map((p) => p).concat([L(3.95, 1.95, so)])); void dq; f += ink3(K, [L(3.9, 0.5, so), L(3.9, 2.0, so)], { w: 1.6, col: "#5a5a60" }) + ink3(K, [L(2.0, 0.5, so), L(2.0, 2.0, so)], { w: 1.6, col: "#5a5a60" });
    const wq = P3(K, [L(3.95, 1.3, so * 0.98), L(4.4, 1.3, so * 0.98), L(4.42, 1.75, so * 0.96), L(3.95, 1.95, so * 0.96)]); if (wq) f += poly(wq, sh.day ? "#9fb8d0" : "#3a3a58", { seed: seed + 40, w: 2 });
    f += ink3(K, [L(0.2, 0.6, so), L(1.5, 0.62, so)], { w: clamp(pxAt(K, L(1, 0.6, so)) * 0.03, 1, 8), col: BUS.rust, op: 0.6 });
    it.push([L(2, 1.2, so * 1.3), f]); }
  S.add(L(Lv / 2, 1, 0), it.sort((a, b) => toCam(K, b[0])[2] - toCam(K, a[0])[2]).map((x) => x[1]).join(""), o.bias || 0);
}
// heat haze: a displacement filter over whatever is inside (deterministic; t shifts the noise)
export const hazeDef = (id, t, k = 1) => `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="${n(0.012)} ${n(0.06 + 0.004 * Math.sin(t * 3))}" numOctaves="2" seed="${7 + (Math.floor(t * 8) % 5)}" result="nz"/><feDisplacementMap in="SourceGraphic" in2="nz" scale="${n(14 * k)}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
// THE ROAD: a straight two-lane along x through dry fields. Asphalt z -3.3..3.3, gravel shoulders to +-4.4, ditches to +-6
// (dip 0.55 at +-5.2), barbed-wire fence at z 6.6, power poles at z -7 every 45 m, eucalyptus rows at z 11-16 and -14.
// o: bus { u (x of its centre), yaw, roll }, van { x, z, yaw }, masks 0..3 (+ maskX), haze 0..1, cat true (fence post x 18),
// mode "day" | "eve". Cams ROAD.cams.
export const ROAD = { cat: [18, 0, 6.6], cams: { busSide: { C: [5.2, 0.75, -5.4], T: [0.3, 2.0, 1.6], f3: 760 }, catPost: { C: [20.2, 1.15, 4.4], T: [17.6, 1.5, 6.8], f3: 1000 }, pov: { C: [0, 2.0, 0.6], T: [30, 1.5, 0.2], f3: 1150 }, ahead: { C: [-10, 1.0, -2.2], T: [30, 1.6, 0.2], f3: 1100 } } };
export function road3(K, t = 0, o = {}) {
  const sh = osh(o.mode || "day"), S = bin(K), cx = K.C[0]; let s = skyB(K, sh);
  const gp = (z0, z1, y0, y1, col, sd) => plane3(K, sh, [[cx - 600, y0, z0], [cx + 600, y0, z0], [cx + 600, y1, z1], [cx - 600, y1, z1]], vnorm([0, 1, (y0 - y1) / Math.max(0.01, z1 - z0)]).map((v) => v), col, sd, { line: false });
  s += gp(16, 900, 0, 0, BUS.straw, 76000) + gp(-900, -16, 0, 0, BUS.straw, 76001);
  s += gp(6.0, 16, 0, 0, mix(BUS.straw, BUS.strawD, 0.3), 76002) + gp(-16, -6.0, 0, 0, mix(BUS.straw, BUS.strawD, 0.3), 76003);
  s += gp(5.2, 6.0, -0.55, 0, mix(BUS.strawD, "#6a7a3a", 0.3), 76004) + gp(4.4, 5.2, 0, -0.55, mix(BUS.strawD, "#5a3a24", 0.3), 76005) + gp(-5.2, -4.4, -0.55, 0, mix(BUS.strawD, "#5a3a24", 0.3), 76006) + gp(-6.0, -5.2, 0, -0.55, mix(BUS.strawD, "#6a7a3a", 0.3), 76007);
  s += gp(3.3, 4.4, 0, 0, BUS.dust, 76008) + gp(-4.4, -3.3, 0, 0, BUS.dust, 76009) + gp(-3.3, 3.3, 0.005, 0.005, BUS.road, 76010);
  // road life: the centre line (dashed yellow), edge cracks + tar seams, shoulder gravel, ditch weeds, far crop rows
  { let d = ""; for (let k = Math.floor((cx - 120) / 6); k < (cx + 120) / 6; k++) { const q = P3(K, [[k * 6, 0.01, -0.06], [k * 6 + 3, 0.01, -0.06], [k * 6 + 3, 0.01, 0.06], [k * 6, 0.01, 0.06]]); if (q && onScr(q, 10)) d += `M${q.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}Z`; } if (d) s += `<path d="${d}" fill="${sh.f("#e8b832", [0, 1, 0])}"/>`; }
  for (let k = 0; k < 16; k++) { const x = cx - 40 + 80 * h2(k, 1, 77), z = (h2(k, 2, 77) < 0.5 ? -1 : 1) * (2.6 + 0.6 * h2(k, 3, 77)), pts = []; for (let i = 0; i < 6; i++) pts.push([x + i * 0.35, 0.012, z + 0.2 * (h2(k, i, 78) - 0.5)]); if (pxAt(K, pts[0]) > 10) s += ink3(K, pts, { w: clamp(pxAt(K, pts[0]) * 0.012, 0.8, 4), col: "#2a2428", op: 0.6 }); }
  s += gravelB(K, sh, cx - 30, cx + 30, 3.3, 4.4, 700, 77100, { col: "#b8a888", r: 0.02 }) + gravelB(K, sh, cx - 30, cx + 30, -4.4, -3.3, 700, 77101, { col: "#b8a888", r: 0.02 });
  s += grassB(K, sh, cx - 30, cx + 30, 4.4, 6.0, 2200, 77200, { col: "#a89a4a", h: 0.32, maxPx: 120 }) + grassB(K, sh, cx - 30, cx + 30, -6.0, -4.4, 2200, 77201, { col: "#a89a4a", h: 0.32, maxPx: 120 });
  s += grassB(K, sh, cx - 40, cx + 40, 6.0, 16, 1400, 77202, { h: 0.55, col: BUS.strawL }) + grassB(K, sh, cx - 40, cx + 40, -16, -6.0, 1200, 77203, { h: 0.55, col: BUS.strawL });
  for (let r = 0; r < 14; r++) { const z = 22 + r * 9; s += ink3(K, [[cx - 400, 0.02, z], [cx + 400, 0.02, z]], { w: clamp(pxAt(K, [cx, 0, z]) * 0.04, 0.6, 3), col: sh.f(BUS.strawD, [0, 1, 0]), op: 0.6, taper: 0.02 }); }
  // fence (road side +z), power line (-z), eucalyptus windbreaks
  fence3(K, sh, S, cx - 60, cx + 60, 6.6);
  const poles = []; for (let k = Math.floor((cx - 160) / 45); k <= (cx + 160) / 45; k++) { const b = [k * 45, 0, -7]; poles.push(b); powerPole3(K, sh, S, b); } wiresB(K, sh, S, poles);
  for (let k = Math.floor((cx - 150) / 14); k <= (cx + 150) / 14; k++) { if (h2(k, 1, 79) < 0.3) continue; euc3(K, sh, S, [k * 14 + 5 * h2(k, 2, 79), 0, 12 + 4 * h2(k, 3, 79)], 79000 + k, { h: 14 + 6 * h2(k, 4, 79) }); }
  for (let k = Math.floor((cx - 150) / 22); k <= (cx + 150) / 22; k++) if (h2(k, 5, 79) < 0.5) euc3(K, sh, S, [k * 22, 0, -15 - 5 * h2(k, 6, 79)], 79500 + k, { h: 16 });
  if (o.cat) { const [x, y, z] = ROAD.cat; cardAt(S, K, [x, y, z], 0.00145, () => catPost({}), -0.02); }
  if (o.bus) bus3(K, sh, S, [o.bus.u ?? 0, 0, o.bus.z ?? 1.6], o.bus.yaw ?? 0, { roll: o.bus.roll ?? -(o.bus.u ?? 0) / 0.52 });
  let hz = "";
  if (o.van) { const H_ = bin(K); van3(K, sh, H_, [o.van.x, 0, o.van.z ?? 0], o.van.yaw ?? PI / 2 - 0.15, { slits: false }); for (let i = 0; i < (o.masks || 0); i++) { const p = [o.van.x - 3.2 - 0.6 * (i % 2), 0, -1.8 + 1.8 * i]; H_.card(card(K, p, 0.00104, () => maskMan(i, {}), {})); } hz = H_.out(); }
  if (hz) { const id = uid("hz"); s += S.out(); s += `<defs>${hazeDef(id, t, o.haze ?? 1)}</defs><g filter="url(#${id})">${hz}</g>`; } else s += S.out();
  // heat shimmer band over the road + a pale haze toward the horizon
  const hzP = proj(K, [K.C[0] + K.f[0] * 300, 0, K.C[2] + K.f[2] * 300]); if (hzP && !sh.night) s += `<rect x="0" y="${n(hzP[1] - 60)}" width="1080" height="120" fill="${sh.M.haze}" opacity="0.35"/>` + `<rect x="0" y="${n(hzP[1] - 20)}" width="1080" height="40" fill="#ffffff" opacity="0.2"/>`;
  return s;
}
// ================================================================ BUS INTERIOR (S05): interior coords x -1.15..1.15 (right), y up from the floor, z 0
// (back) .. 9 (windshield). The bus drives +x on the road at road-x BUSINT.u: the world outside (road3) is rendered with
// the matching camera and shows through every window + the windshield. Green vinyl seat backs with chrome rails, open
// lower sashes, kids from behind (singing), arms out of the windows, Ed at the wheel from behind + his face in the big
// mirror (smiling, glasses). o.vanAhead: the white van across the road ahead (end of the calm).
export const BUSINT = { u: 0, cams: { aisle: { C: [0.1, 1.3, 1.0], T: [0.0, 1.05, 9.0], f3: 820 }, mirror: { C: [0.4, 1.38, 5.4], T: [0.0, 1.55, 9.0], f3: 900 } } };
const toRoad = (p, u = BUSINT.u) => [u + p[2] - 4.5, p[1] + 0.62, 1.6 - p[0]];
export function busInt3(K, t = 0, o = {}) {
  const u = o.u ?? BUSINT.u + t * 0, Kw = mkCam(toRoad(K.C, u), toRoad(vadd(K.C, K.f, 5), u), K.f3), sh = osh("day"), S = bin(K);
  const inner = (c, k = 0.25) => mix(c, "#5a4a6a", k), wy0 = 1.05, wy1 = 1.85, Yc = (x) => 1.95 + 0.17 * (1 - (x / 1.15) ** 2);
  // the world outside (clipped to the glass)
  const outside = road3(Kw, t, { van: o.vanAhead ? { x: u + 4.5 + 22, z: 0.4, yaw: PI / 2 - 0.2 } : null, masks: 0 });
  const wins = []; for (const sd of [-1, 1]) for (let k = 0; k < 10; k++) { const z0 = 0.5 + k * 0.8, z1 = z0 + 0.7; const q = P3(K, [[sd * 1.15, wy0, z0], [sd * 1.15, wy0, z1], [sd * 1.15, wy1, z1], [sd * 1.15, wy1, z0]]); if (q && onScr(q, 5)) wins.push(q); }
  const ws = P3(K, [[-1.1, 1.0, 9], [1.1, 1.0, 9], [1.1, 1.95, 9], [-1.1, 1.95, 9]]); if (ws) wins.push(ws);
  const id = uid("bw"); let s = `<rect width="1080" height="1920" fill="#6a5a5a"/><clipPath id="${id}">${wins.map((q) => `<path d="${pth(q)}Z"/>`).join("")}</clipPath><g clip-path="url(#${id})">${outside}</g>`;
  // shell: floor (black ribbed rubber), lower walls (cream, riveted), the arched ceiling, window pillars + sashes
  const qd = (P, col, k = 0.25) => { const q = P3(K, P); return q ? poly(q, inner(col, k), { seed: 80000 + P[0][2] * 10, w: 2.2 }) : ""; };
  s += qd([[-1.15, 0, 0], [1.15, 0, 0], [1.15, 0, 9], [-1.15, 0, 9]], "#4a4446", 0.1);
  for (let k = 0; k < 40; k++) { const x = -0.18 + k * 0.009; if (k % 4) continue; s += ink3(K, [[x, 0.002, 0.2], [x, 0.002, 8.8]], { w: 1.2, col: "#2a2426", op: 0.7 }); }
  for (const sd of [-1, 1]) { s += qd([[sd * 1.15, 0, 0], [sd * 1.15, 0, 9], [sd * 1.15, wy0, 9], [sd * 1.15, wy0, 0]], "#e6dcc4", sd > 0 ? 0.35 : 0.15);
    for (const y of [0.3, 0.75]) s += dotsP(Array.from({ length: 30 }, (_, j) => { const q = proj(K, [sd * 1.149, y, 0.3 + j * 0.29]); return q && toCam(K, [sd, y, 0.3 + j * 0.29])[2] > 0.3 ? [q[0], q[1], clamp(pxAt(K, [sd, y, j * 0.29]) * 0.006, 0.8, 4)] : null; }).filter(Boolean), "#8a8070", 0.8);
    for (let k = 0; k <= 10; k++) { const z = 0.5 + k * 0.8 - 0.1; s += obox(K, sh, [sd * 1.15 - (sd > 0 ? 0.06 : 0), wy0, z], [0.06, 0, 0], [0, wy1 - wy0, 0], [0, 0, 0.1], inner("#e6dcc4", 0.2), 80100 + k + sd * 20, { w: 1.8, line: true }); }
    for (let k = 0; k < 10; k++) { const z0 = 0.5 + k * 0.8, z1 = z0 + 0.7, yS = wy0 + 0.42; s += qd([[sd * 1.14, yS, z0], [sd * 1.14, yS, z1], [sd * 1.14, wy1, z1], [sd * 1.14, wy1, z0]], "#cfe2ee", 0.1).replace(/fill="[^"]*"/, 'fill="#dbe9f2" fill-opacity="0.25"') + ink3(K, [[sd * 1.14, yS, z0], [sd * 1.14, yS, z1]], { w: clamp(pxAt(K, [sd, yS, z0]) * 0.025, 1.5, 8), col: "#b8b8bc" }) + ink3(K, [[sd * 1.14, yS + 0.04, z0 + 0.1], [sd * 1.14, yS + 0.04, z0 + 0.18]], { w: clamp(pxAt(K, [sd, yS, z0]) * 0.03, 1.5, 8), col: "#6a6a70" }) + ink3(K, [[sd * 1.14, yS + 0.04, z1 - 0.18], [sd * 1.14, yS + 0.04, z1 - 0.1]], { w: clamp(pxAt(K, [sd, yS, z0]) * 0.03, 1.5, 8), col: "#6a6a70" }); }
    s += qd([[sd * 1.15, wy1, 0], [sd * 1.15, wy1, 9], [sd * 0.6, Yc(sd * 0.6), 9], [sd * 0.6, Yc(sd * 0.6), 0]], mix("#efe8d6", "#7a6a5a", 0.35), 0.12); }
  s += qd([[-0.6, Yc(0.6), 0], [0.6, Yc(0.6), 0], [0.6, Yc(0.6), 9], [-0.6, Yc(0.6), 9]], mix("#f4eee0", "#7a6a5a", 0.3), 0.08);
  for (let k = 0; k < 5; k++) { const p = [0, Yc(0) - 0.01, 1.2 + k * 1.7], q = proj(K, p); if (q && toCam(K, p)[2] > 0.3) { const r = pxAt(K, p) * 0.12; s += shape(ell(q[0], q[1], r, r * 0.4, 12), "#f6f0dc", { seed: 80050 + k, w: 1.8 }); } }
  for (let k = 0; k <= 11; k++) { const z = k * 0.8 + 0.1; s += ink3(K, [[-1.15, wy1, z], [-0.6, Yc(0.6), z], [0.6, Yc(0.6), z], [1.15, wy1, z]], { w: clamp(pxAt(K, [0, 2, z]) * 0.01, 1, 4), col: "#9a9080", op: 0.8 }); }
  // sun shafts from the right windows across the aisle (the sun is to the right: world -z)
  for (let k = 0; k < 10; k++) { const z0 = 0.55 + k * 0.8, z1 = z0 + 0.6, P = [[1.1, 0.95, z0], [1.1, 0.95, z1], [-0.4, 0.0, z1 + 0.25], [-0.4, 0.0, z0 + 0.25]], q = P3(K, P); if (q) s += `<path d="${pth(q)}Z" fill="#fff0c0" opacity="0.22" style="mix-blend-mode:screen"/>`; }
  // seats: green vinyl backs + cushions, a chrome grab rail on every back, seams, a taped tear
  for (let k = 0; k < 10; k++) { const z = 0.75 + k * 0.8;
    for (const sd of [-1, 1]) { const xa = sd > 0 ? 0.2 : -1.1, xb = sd > 0 ? 1.1 : -0.2, sc = BUS.seat; let f = box(K, sh, [xa, 0.4, z - 0.45], [xb, 0.5, z], inner(sc, 0.3), 80200 + k + sd * 30, { w: 2 }) + box(K, sh, [xa, 0.45, z], [xb, 1.06, z + 0.1], inner(sc, 0.15), 80240 + k + sd * 30, { w: 2.4 });
      f += tube3(K, [[xa + 0.02, 1.08, z + 0.05], [xb - 0.02, 1.08, z + 0.05]], [0.025, 0.025], "#d8dce4", { seed: 80280 + k, w: 1.6 }) + ink3(K, [[xa + 0.05, 1.0, z - 0.002], [xb - 0.05, 1.0, z - 0.002]], { w: clamp(pxAt(K, [0, 1, z]) * 0.006, 0.8, 3), col: BUS.seatD });
      if (h2(k, sd, 81) < 0.25) { const p = [lerp(xa, xb, 0.6), 0.8, z - 0.003]; f += ink3(K, [vadd(p, [-0.08, 0, 0]), vadd(p, [0.08, 0.02, 0])], { w: clamp(pxAt(K, p) * 0.035, 2, 12), col: "#b8bcc4" }); }
      S.add([(xa + xb) / 2, 0.8, z], f, 0); } }
  // kids (from behind; a few turned singing), arms out of the windows
  for (let k = 0; k < 9; k++) for (const sd of [-1, 1]) { if (h2(k, sd, 82) < 0.3) continue; const x = sd * (0.45 + 0.3 * h2(k, sd, 83)), z = 0.4 + k * 0.8 + 0.3, turn = h2(k, sd, 84) < 0.25, sc = 0.85 + 0.25 * h2(k, sd, 85), mpp = 0.00118 * sc; cardAt(S, K, [x, 1.2, z], mpp, () => kidBust({ face: turn, seed: k * 2 + (sd > 0 ? 1 : 0), mouth: "o", look: [-sd * 0.6, 0], under: 0, dk: 0.05, sc: 1 }), -0.02, { ay: -262, minZ: 0.3 });
    if (h2(k, sd, 86) < 0.45) { const sh0 = [sd * 0.85, 0.95, z], el = [sd * 1.08, 1.32, z + 0.1], hd = [sd * 1.5, 1.4, z + 0.25]; S.add(el, tube3(K, [sh0, el, hd], [0.05, 0.045, 0.04], BUS.skin[k % 3], { seed: 80300 + k, w: 1.8 }), -0.05); } }
  // front: dashboard, the big steering wheel, Ed from behind; the wide mirror over the windshield with Ed smiling in it
  S.add([0, 0.9, 8.8], box(K, sh, [-1.15, 0.6, 8.55], [1.15, 1.0, 9.0], inner("#3a3a40", 0.1), 80400, { w: 2.4 }), 0.1);
  { const c = [-0.6, 1.15, 8.3]; S.add(c, tube3(K, circ3(c, [1, 0, 0], vnorm([0, 0.6, -0.8]), 0.25, 20).concat([vadd(c, [0.25, 0, 0])]), Array(21).fill(0.018), "#1a1a1e", { seed: 80410, w: 1.6 }), -0.3); }
  cardAt(S, K, [-0.6, -0.15, 7.75], 0.00098, () => ed({ pose: "back" }), -0.1, { minZ: 0.3 });
  S.add([-0.6, 0.8, 7.5], box(K, sh, [-0.95, 0.35, 7.42], [-0.25, 1.12, 7.52], inner("#3e5a40", 0.15), 80405, { w: 2.4 }), -0.4);
  { const mc = [0.05, 1.98, 8.95], d = R.decal(K, vadd(mc, [-0.42, 0.1, 0]), [1, 0, 0], [0, -1, 0], 0.00084, () => { let m = poly(pp(-20, -20, 1020, -20, 1020, 260, -20, 260), "#1a1a1e", { seed: 80420, w: 3 }) + poly(pp(0, 0, 1000, 0, 1000, 240, 0, 240), "#b8c8d8", { seed: 80421, w: 2 }); m += `<clipPath id="mrc"><path d="M0,0L1000,0L1000,240L0,240Z"/></clipPath><g clip-path="url(#mrc)">` + `<rect x="0" y="0" width="1000" height="240" fill="#c9b8a0"/>` + Array.from({ length: 6 }, (_, i) => shape(ell(120 + i * 150, 230, 50, 56, 10), HAIRS[i], { seed: 80430 + i, w: 2 })).join("") + g(edHead({ smile: 0.8, look: [-0.2, 0.1] }), { x: 260, y: 150, sx: 0.62 }) + `<path d="M600,0L700,0L520,240L420,240Z" fill="#ffffff" opacity="0.25"/></g>`; return m; }, { nr: [0, 0, -1] }); if (d) S.add(mc, d.svg, -1); S.add(mc, tube3(K, [[0.05, Yc(0) - 0.02, 8.95], [0.05, 2.0, 8.95]], [0.012, 0.012], "#2a2a30", { seed: 80440 }), -0.9); }
  s += S.out();
  return s;
}
// ================================================================ VAN INTERIOR (S07): a dark box x -0.85..0.85, floor 0, roof 1.25, z 0..3 (cab partition).
// The windows are painted over: light only comes through scratched slits (hard thin beams with dust). Kids on the floor
// from behind. o.hold true: the close foreground of the 5-year-old girl gripping the 14-year-old's hands (faces in shadow).
export const VANINT = { cams: { back: { C: [0.1, 0.75, -0.2], T: [-0.05, 0.55, 3.0], f3: 820 } } };
export function vanInt3(K, t = 0, o = {}) {
  const bump = 0.02 * Math.sin(t * 9) * (o.bump ?? 1), Ls = [lamp([0.86, 0.95, 1.1], { dir: [-1, -0.4, 0.2], ang: 0.12, k: 2.4, R: 1.4, spill: 0.02, hot: "#fff2c8", dark: "#0e0a0c" }), lamp([-0.86, 0.9, 2.1], { dir: [1, -0.5, -0.1], ang: 0.1, k: 1.8, R: 1.2, spill: 0.02 }), lamp([0, 1.0, 3.0], { k: 0.25, R: 0.8 })];
  Ls[0].amb = 0.01; const S = bin(K), tw = [0, 0.6, 1.5]; let s = `<rect width="1080" height="1920" fill="#0e0a0c"/>`;
  s += surfLit(K, Ls, (u, v) => [lerp(-0.85, 0.85, u), 0, lerp(0, 3, v)], 1.7, 3, "#5a4a3a", 81000, { toward: tw });
  for (const sd of [-1, 1]) s += surfLit(K, Ls, (u, v) => [sd * 0.85, v * 1.25, lerp(0, 3, u)], 3, 1.25, "#7a7670", 81010 + sd, { toward: tw, ribs: { along: "u", P: 0.25, op: 0.3 } });
  s += surfLit(K, Ls, (u, v) => [lerp(-0.85, 0.85, u), 1.25, lerp(0, 3, v)], 1.7, 3, "#6a6660", 81020, { toward: tw, ribs: { along: "v", P: 0.3, op: 0.25 } }) + surfLit(K, Ls, (u, v) => [lerp(-0.85, 0.85, u), v * 1.25, 3], 1.7, 1.25, "#4a4440", 81030, { toward: tw });
  // painted windows (white paint, brush streaks) + the bright scratched slits + their beams
  for (const [sd, z0, z1] of [[1, 0.6, 1.6], [-1, 1.6, 2.6]]) { const P = [[sd * 0.849, 0.7, z0], [sd * 0.849, 0.7, z1], [sd * 0.849, 1.1, z1], [sd * 0.849, 1.1, z0]], q = P3(K, P); if (!q) continue; s += poly(q, "#3a3a3e", { seed: 81040 + z0, w: 2.4 }); for (let k = 0; k < 7; k++) s += ink3(K, [[sd * 0.848, 0.72 + k * 0.055, z0 + 0.05], [sd * 0.848, 0.75 + k * 0.055, z1 - 0.05]], { w: clamp(pxAt(K, P[0]) * 0.02, 1, 8), col: "#6a6a70", op: 0.6 });
    const slits = [[0.95, z0 + 0.2, z0 + 0.55], [0.83, z0 + 0.45, z0 + 0.8], [1.02, z0 + 0.1, z0 + 0.3]]; for (const [y, a, b] of slits) { s += ink3(K, [[sd * 0.847, y, a], [sd * 0.847, y + 0.01, b]], { w: clamp(pxAt(K, [sd, y, a]) * 0.01, 1.5, 5), col: "#fff6d8" }); const B0 = [sd * 0.84, y, (a + b) / 2], B1 = [-sd * 0.6, 0.0, (a + b) / 2 + 0.4], bq = P3(K, [[sd * 0.84, y, a], [sd * 0.84, y + 0.012, b], vadd(B1, [0, 0, (b - a) / 2 + 0.05]), vadd(B1, [0, 0, -(b - a) / 2])]); if (bq) s += `<path d="${pth(bq)}Z" fill="#fff0c8" opacity="0.28" style="mix-blend-mode:screen"/>`; void B0; } }
  for (let i = 0; i < 40; i++) { const p = [lerp(-0.6, 0.8, h2(i, 1, 82)), lerp(0.1, 1.1, h2(i, 2, 82)), lerp(0.6, 2.5, h2(i, 3, 82))], q = proj(K, p); if (q && lumB(Ls, p, null) > 0.3) s += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(clamp(pxAt(K, p) * 0.004, 1, 4))}" fill="#fff4d6" opacity="0.7"/>`; }
  const kids = [[-0.45, 1.1, 3], [0.35, 1.3, 6], [-0.2, 1.9, 9], [0.5, 2.1, 12], [-0.55, 2.3, 1], [0.05, 2.6, 14], [0.4, 2.65, 7]];
  for (const [x, z, sd] of kids) { const mpp = 0.00112, L = cardLight(K, Ls, [x, 0.5, z]); cardAt(S, K, [x, 0.12 + 262 * mpp + bump, z], mpp, () => kidBust({ face: false, seed: sd, dk: Math.max(0.35, L.dk), under: 0 }), 0, { ay: -262, minZ: 0.3 }); }
  s += S.out();
  if (o.hold !== false) s += handsHold({ t });
  return s;
}
// the van foreground (screen px): the boy's two forearms from the bottom-left cup the little girl's small hands (pink sleeves,
// from the right); a slit of light falls across the hands; above, both faces stay in shadow (dark heads, her pigtails)
export function handsHold(o = {}) {
  const sk = BUS.skin[0], skG = BUS.skin[1], skD = mix(sk, "#0e0a0c", 0.45), skGD = mix(skG, "#0e0a0c", 0.45); let s = "", hd = "";
  hd += shape(pp(-80, 1020, 120, 860, 330, 830, 520, 900, 560, 1100, 420, 1250, 200, 1300, -80, 1300), "#120c0e", { seed: 81100, w: 4 });   // the boy's dark head + shoulder (shadow)
  hd += shape(pp(1160, 980, 900, 900, 740, 960, 700, 1100, 780, 1240, 1160, 1300), "#120c0e", { seed: 81101, w: 4 }) + tube(pp(760, 960, 690, 1010, 660, 1120), [70, 60, 40], "#1a1012", { seed: 81102, w: 3 }) + tube(pp(1000, 930, 1080, 980, 1110, 1090), [70, 60, 40], "#1a1012", { seed: 81103, w: 3 });   // her head in shadow + pigtails
  s += g(hd, { x: -40, y: -420, sx: 0.78 });
  s += tube(pp(-100, 1960, 180, 1700, 430, 1520), [300, 260, 210], mix(BUS.boy.a, "#0e0a0c", 0.55), { seed: 81110, w: 4 }) + tube(pp(260, 1620, 400, 1520, 520, 1460), [190, 175, 160], skD, { seed: 81111, w: 4 });
  s += tube(pp(-60, 2000, 260, 1860, 520, 1700), [280, 250, 200], mix(BUS.boy.a, "#0e0a0c", 0.5), { seed: 81112, w: 4 }) + tube(pp(360, 1790, 470, 1730, 580, 1640), [180, 168, 156], skD, { seed: 81113, w: 4 });
  s += tube(pp(1180, 1300, 960, 1420, 740, 1500), [190, 160, 130], mix(BUS.girl.top, "#0e0a0c", 0.5), { seed: 81120, w: 4 }) + tube(pp(820, 1460, 720, 1510, 650, 1540), [104, 96, 90], skGD, { seed: 81121, w: 3.4 });
  s += tube(pp(1180, 1560, 980, 1600, 790, 1610), [190, 160, 130], mix(BUS.girl.top, "#0e0a0c", 0.5), { seed: 81122, w: 4 }) + tube(pp(860, 1600, 760, 1610, 690, 1615), [104, 96, 90], skGD, { seed: 81123, w: 3.4 });
  // the clasp: his hands round hers (his on the outside, thumbs over the top)
  s += mitt(640, 1560, -100, 120, skGD, { kind: "grip", seed: 81130, side: -1 }) + mitt(680, 1625, -95, 118, skGD, { kind: "grip", seed: 81131, side: 1 });
  s += mitt(540, 1470, 120, 200, skD, { kind: "grip", seed: 81132, side: 1 }) + mitt(590, 1650, 60, 200, skD, { kind: "grip", seed: 81133, side: -1 });
  // the slit of light across the hands: a hard bright band, the skin inside it warm
  s += `<path d="M0,1500L1080,1380L1080,1420L0,1548Z" fill="#ffd890" opacity="0.32" style="mix-blend-mode:screen"/><path d="M0,1512L1080,1393L1080,1404L0,1528Z" fill="#fff2cc" opacity="0.35" style="mix-blend-mode:screen"/>`;
  return s;
}
// ================================================================ QUARRY (S02 night, the pipe; S22 day): gravel floor, a ring of terraced
// walls (radius ~46 m round [0, 0, 26]), a chain gate (posts + sagging chain; the family-name board is OPTIONAL and only ever
// illegible scribble: o.board), a dirt ramp, the far machine shed + conveyor, the vent pipe in a disturbed patch at QUARRY.pipe.
export const QUARRY = { pipe: [0.6, 0, 4.2], gate: [-7, 0, 9], cams: { pipe: { C: [2.2, 0.55, 1.0], T: [0.2, 0.6, 5.0], f3: 900 }, gate: { C: [-3.2, 1.3, 2.0], T: [-7.2, 1.5, 9.0], f3: 950 }, wide: { C: [3, 1.6, -6], T: [0, 4, 30], f3: 760 } } };
export function quarry3(K, t = 0, o = {}) {
  const sh = osh(o.mode || "night"), S = bin(K), Cq = [0, 0, 26], RW = 46; let s = skyB(K, sh);
  // walls: 48 segments x 4 benches (slope, bench, slope, bench, slope to the rim), noisy
  const prof = [[0, 0], [5, 6], [7, 6.2], [11, 12], [13, 12.3], [17, 19]];
  for (let i = 0; i < 48; i++) { const a0 = i / 48 * 2 * PI, a1 = (i + 1) / 48 * 2 * PI; if (Math.cos((a0 + a1) / 2 - PI) > 0.92) continue;   // the gap where the haul road comes in (behind the camera side)
    for (let j = 0; j < prof.length - 1; j++) { const P = (a, k) => { const r = RW + prof[k][0] + 2.5 * (h2(Math.round(a * 100), k, 90) - 0.5); return [Cq[0] + Math.sin(a) * r, prof[k][1] + 0.6 * (h2(Math.round(a * 100), k, 91) - 0.5), Cq[2] + Math.cos(a) * r]; }; const Q = [P(a0, j), P(a1, j), P(a1, j + 1), P(a0, j + 1)]; let nr = vnorm(vcross(vsub(Q[1], Q[0]), vsub(Q[3], Q[0]))); if (vdot(nr, vsub(Cq, cen(Q))) < 0) nr = vs(nr, -1); const col = j % 2 ? "#9a9488" : mix("#8a8478", "#a07a5a", h2(i, j, 92) * 0.4); S.add(cen(Q), face3(K, Q, sh.f(col, nr), { seed: 90000 + i * 7 + j, w: 1.8, nr: null }), 0); } }
  s += plane3(K, sh, [[-80, 0, -20], [80, 0, -20], [80, 0, 80], [-80, 0, 80]], [0, 1, 0], "#a29c90", 90500, { line: false });
  s += gravelB(K, sh, -8, 8, 0.5, 16, 2400, 90510, { r: 0.025 }) + gravelB(K, sh, -30, 30, 16, 60, 1200, 90511, { r: 0.08 });
  for (const sd of [-0.9, 0.9]) { const pts = []; for (let k = 0; k < 20; k++) pts.push([sd + 0.3 * Math.sin(k * 0.4), 0.005, -2 + k * 2.2]); s += ink3(K, pts, { w: clamp(pxAt(K, [sd, 0, 6]) * 0.2, 1, 30), col: sh.f("#7a7468", [0, 1, 0]), op: 0.5, taper: 0.05 }); }   // tyre tracks
  // the ramp: a dirt road climbing the right wall
  S.add([18, 3, 28], face3(K, [[14, 0.02, 12], [18, 0.02, 12], [30, 9, 34], [26, 9, 34]], sh.f("#b08a62", vnorm([-0.3, 1, -0.3])), { seed: 90600, w: 2 }), -2);
  // the far machine shed + a conveyor (corrugated roof, a lit window at night = the only warm light)
  { const b0 = [10, 0, 52]; S.add(b0, box(K, sh, [b0[0] - 6, 0, b0[2] - 4], [b0[0] + 6, 6, b0[2] + 4], "#7a7a84", 90700, { w: 2 }) + obox(K, sh, [b0[0] - 6.4, 6, b0[2] - 4.4], [12.8, 0, 0], [0, 1.6, 4.4], [0, -1.6, 4.4].map((v, i) => [0, 0, 8.8][i]), "#8a6a5a", 90701, { w: 2 }) + tube3(K, [[b0[0] - 6, 1, b0[2] - 6], [b0[0] - 18, 9, b0[2] - 2]], [0.4, 0.4], sh.f("#5a5a62", [0, 0, -1]), { seed: 90702, w: 2 }) + (sh.night ? (() => { const q = P3(K, [[b0[0] - 2, 2, b0[2] - 4.01], [b0[0] - 0.8, 2, b0[2] - 4.01], [b0[0] - 0.8, 3.2, b0[2] - 4.01], [b0[0] - 2, 3.2, b0[2] - 4.01]]); return q ? poly(q, "#ffc870", { seed: 90703, w: 1.6 }) : ""; })() : ""), 0); }
  // the chain gate: two steel pipe posts, a sagging chain, (optional) the scribble board
  { const [gx, , gz] = QUARRY.gate, A = [gx - 2.2, 0, gz], B_ = [gx + 2.2, 0, gz]; let f = ""; for (const p of [A, B_]) f += tube3(K, [p, vadd(p, [0, 1.35, 0])], [0.06, 0.06], sh.f("#7a7a80", vnorm(vsub(K.C, p))), { seed: 90800 + p[0], w: 2.2 }) + tube3(K, [vadd(p, [0, 1.35, 0]), vadd(p, [0, 1.4, 0])], [0.075, 0.07], sh.f("#5a5a60", [0, 1, 0]), { seed: 90802 + p[0], w: 1.6 });
    const ch = []; for (let k = 0; k <= 24; k++) { const u = k / 24; ch.push([lerp(A[0], B_[0], u), 1.15 - 0.4 * 4 * u * (1 - u), gz]); } f += ink3(K, ch, { w: clamp(pxAt(K, ch[12]) * 0.03, 1.4, 8), col: sh.f("#9a9890", [0, 0, -1]) }); for (let k = 0; k < 24; k++) { const q = proj(K, ch[k]); if (q && pxAt(K, ch[k]) > 120) f += shape(ell(q[0], q[1], pxAt(K, ch[k]) * 0.03, pxAt(K, ch[k]) * 0.018, 8), "none", { w: 1.6, col: sh.f("#8a8880", [0, 0, -1]) }).replace(/<path d="[^"]*" fill="none"\/>/, ""); }
    if (o.board) { const d = R.decal(K, [gx - 0.6, 1.0, gz - 0.03], [1, 0, 0], [0, -1, 0], 0.0012, () => gateBoard({ night: sh.night }), { nr: [0, 0, -1] }); if (d) f += d.svg; }
    S.add([gx, 0.8, gz], f, -0.1); for (const sd of [-1, 1]) { const p = [gx + sd * 3.4, 0, gz + 0.3]; S.add(p, grassB(K, sh, p[0] - 1, p[0] + 1, gz - 0.6, gz + 0.8, 160, 90810 + sd, { col: "#8a8060", h: 0.5 }), -0.2); } }
  // the vent pipe in a raked patch of disturbed gravel (the only sign of what is under it)
  if (o.pipe !== false) { const [px_, , pz] = QUARRY.pipe; S.add([px_, 0.01, pz], face3(K, circ3([px_ - 0.3, 0.004, pz + 0.3], [1, 0, 0], [0, 0, 1], 1.5, 16, 1.1), sh.f("#7a6a58", [0, 1, 0]), { seed: 90900, w: 1.6, nr: null }) + gravelB(K, sh, px_ - 1.6, px_ + 1.2, pz - 0.7, pz + 1.3, 300, 90901, { col: "#6a5a48", r: 0.03 }) + Array.from({ length: 8 }, (_, k) => ink3(K, [[px_ - 1.3 + k * 0.3, 0.01, pz - 0.5], [px_ - 1.2 + k * 0.3, 0.01, pz + 1.1]], { w: clamp(pxAt(K, [px_, 0, pz]) * 0.006, 0.8, 3), col: sh.f("#4a3a2a", [0, 1, 0]), op: 0.6 })).join(""), 1);
    S.add([px_, 0.4, pz], tube3(K, [[px_, 0, pz], [px_, 0.62, pz], [px_ + 0.02, 0.72, pz - 0.04], [px_ + 0.12, 0.7, pz - 0.12]], [0.055, 0.055, 0.058, 0.06], sh.f("#a8a8a4", vnorm(vsub(K.C, [px_, 0.4, pz]))), { seed: 90910, w: 2.4 }) + ink3(K, [[px_ - 0.055, 0.35, pz], [px_ + 0.055, 0.35, pz]], { w: 2, col: "#3a3a3a" }), -0.5); }
  s += S.out();
  if (sh.night) { const vg = uid("qv"); s += `<radialGradient id="${vg}" cx="540" cy="900" r="1200" gradientUnits="userSpaceOnUse"><stop offset="0.5" stop-color="#0a0a20" stop-opacity="0"/><stop offset="1" stop-color="#05050f" stop-opacity="0.6"/></radialGradient><rect width="1080" height="1920" fill="url(#${vg})"/>`; }
  return s;
}
// the gate board (optional): a plain painted plank on two wires; the "name" is only an illegible brushed scribble
export function gateBoard(o = {}) { let s = poly(pp(0, 0, 1000, 0, 1000, 300, 0, 300), o.night ? "#7a7070" : "#e8e0cc", { seed: 91000, w: 4 }) + grain(10, 10, 980, 280, { seed: 91001, dens: 0.5 }); const st = []; let x = 90; for (let k = 0; k < 7; k++) { const pts = []; for (let i = 0; i < 9; i++) pts.push([x + i * 13, 150 + 55 * Math.sin(i * 1.7 + k * 2.3) * (i % 3 === 0 ? 0.4 : 1)]); st.push(pts); x += 120 + 20 * h2(k, 1, 91); } for (const p of st) s += ink(p, { w: 16, col: "#8a2a1a", taper: 0.2, wob: 3 }); s += ink(pp(60, 240, 940, 236), { w: 7, col: "#8a2a1a", op: 0.8 }); for (const x2 of [60, 940]) s += shape(ell(x2, 30, 14, 14, 8), "#3a3a3a", { w: 2 }); return s; }
// ================================================================ SOIL CUTAWAY (S02): a cut face at z = 0 (camera at z < 0 looking +z) through the
// ground over the truck: gravel, dark loam with roots, clay, sandy gravel; the wooden box + batteries + the vent pipe in
// section; above the surface the night quarry. The crane runs SOIL.cams.bottom -> top.
export const SOIL = { cams: { bottom: { C: [0.3, -2.3, -3.2], T: [0.2, -1.9, 2], f3: 900 }, mid: { C: [0.25, -0.7, -3.4], T: [0.2, -0.2, 2], f3: 880 }, top: { C: [0.2, 0.6, -3.0], T: [0.3, 0.9, 4], f3: 900 } } };
export function soil3(K, t = 0, o = {}) {
  let s = quarry3(K, t, { mode: "night", pipe: false }); const sh = osh("night"), Y = -3.4, bT = -2.25;
  const layer = (y0, y1, col, sd) => { const a = [], b = []; for (let i = 0; i <= 24; i++) { const x = -9 + i * 0.75; a.push([x, y0 + 0.06 * Math.sin(i * 1.3 + sd), 0]); b.push([x, y1 + 0.06 * Math.sin(i * 1.1 + sd * 2), 0]); } const q = P3(K, a.concat(b.reverse())); return q ? shape(q, col, { seed: sd, w: 2.2, line: false }) + ink(P3(K, a) || [], { w: 2.4, col: "#140a06", op: 0.6, taper: 0.02 }) : ""; };
  s += layer(0, -0.3, "#8a8070", 92000) + layer(-0.3, -1.0, "#3e2a1c", 92001) + layer(-1.0, -1.7, "#7a5236", 92002) + layer(-1.7, -2.6, "#5e4a36", 92003) + layer(-2.6, -6, "#4a3424", 92004);
  // pebbles, stones, roots, worm runs
  const pb = []; for (let i = 0; i < 500; i++) { const p = [-9 + 18 * h2(i, 1, 93), -6 + 6 * h2(i, 2, 93), -0.002], q = proj(K, p); if (q && q[1] > -10 && q[1] < 1930 && q[0] > -10 && q[0] < 1090) pb.push([q[0], q[1], clamp(pxAt(K, p) * (p[1] > -0.3 || p[1] < -1.7 ? 0.03 : 0.012) * (0.4 + h2(i, 3, 93)), 0.8, 18)]); } s += dotsP(pb, "#c9b89a", 0.55) + dotsP(pb.map(([x, y, r]) => [x + r * 0.3, y + r * 0.3, r * 0.6]), "#20140c", 0.5);
  for (let i = 0; i < 14; i++) { const x = -6 + 12 * h2(i, 4, 93), pts = []; let y = -0.25, xx = x; for (let k = 0; k < 7; k++) { pts.push([xx, y, -0.003]); y -= 0.12 + 0.1 * h2(i, k, 94); xx += (h2(i, k, 95) - 0.5) * 0.2; } s += ink3(K, pts, { w: clamp(pxAt(K, pts[0]) * 0.012, 1, 6), col: "#b89a72", op: 0.8, taper: 0.5 }); }
  for (let i = 0; i < 10; i++) { const p = [-7 + 14 * h2(i, 6, 93), -1.0 - 1.4 * h2(i, 7, 93), -0.003], q = proj(K, p); if (q) s += shape(ell(q[0], q[1], pxAt(K, p) * (0.08 + 0.1 * h2(i, 8, 93)), pxAt(K, p) * (0.05 + 0.05 * h2(i, 9, 93)), 9), "#9a9488", { seed: 92100 + i, w: 2.2 }); }
  // the box + batteries + the truck roof in section; dirt packed round them
  const sec = (pts, col, sd) => { const q = P3(K, pts.map(([x, y]) => [x, y, -0.004])); return q ? poly(q, col, { seed: sd, w: 2.6 }) : ""; };
  s += sec([[-1.5, Y], [1.5, Y], [1.5, Y - 0.05], [-1.5, Y - 0.05]], "#9a9184", 92200) + sec([[-1.5, Y - 0.05], [1.5, Y - 0.05], [1.5, -6], [-1.5, -6]], "#120a08", 92201);
  for (let k = 0; k < 7; k++) { const x = -1.3 + k * 0.42; s += sec([[x, Y - 0.06], [x + 0.06, Y - 0.06], [x + 0.06, -6], [x, -6]], "#2a1a12", 92210 + k); }
  s += sec([[-0.45, Y], [0.45, Y], [0.45, bT], [-0.45, bT]], "#1a0e08", 92220) + sec([[-0.47, Y], [-0.43, Y], [-0.43, bT], [-0.47, bT]], "#b98a56", 92221) + sec([[0.43, Y], [0.47, Y], [0.47, bT], [0.43, bT]], "#b98a56", 92222) + sec([[-0.47, bT], [0.47, bT], [0.47, bT + 0.04], [-0.47, bT + 0.04]], "#c49a62", 92223) + sec([[-0.45, Y + 0.02], [0.45, Y + 0.02], [0.45, Y + 0.06], [-0.45, Y + 0.06]], "#7a7064", 92224);
  s += sec([[-0.42, bT + 0.04], [-0.02, bT + 0.04], [-0.02, bT + 0.42], [-0.42, bT + 0.42]], "#2c2a2c", 92230) + sec([[0.04, bT + 0.04], [0.42, bT + 0.04], [0.42, bT + 0.4], [0.04, bT + 0.4]], "#2c3a34", 92231);
  // the pipe: up from the truck roof through every layer to the night air
  s += tube3(K, [[0.82, Y, 0.02], [0.82, 0.62, 0.02], [0.86, 0.72, 0.0], [0.95, 0.7, -0.08]], [0.055, 0.055, 0.058, 0.06], "#a8a8b4", { seed: 92300, w: 2.4 });
  return s;
}
// ================================================================ HATCH FROM ABOVE (S08): truck coordinates. The pit round the wooden box (ground at
// HATCHUP.gy), the plank top, the two batteries on it, dirt shovelled over (o.dirt 0..1), the vent pipe beside it, a
// kidnapper's gloved hands on a shovel at the rim (arm off frame), a lantern on the gravel. Night.
export const HATCHUP = { gy: 0, cams: { down: { C: [1.4, 5.6, 2.6], T: [0.0, 3.0, 0.95], f3: 820 }, rim: { C: [1.2, 4.4, 2.9], T: [-0.1, 3.3, 0.8], f3: 800 } } };
export function hatchAbove3(K, t = 0, o = {}) {
  const Yt = ceilY(0, 0.95) + 0.14 + TK.boxH, GY = Yt + 0.85, dirt = o.dirt ?? 0.35, Ls = [lamp([1.1, GY + 0.3, 2.3], { k: 2.2, R: 1.8, hot: "#ffd38a", dark: "#121428", amb: 0.05 }), lamp([0, GY + 30, -20], { k: 0.5, R: 40, hot: "#9aa8e0", dark: "#121428" })], S = bin(K), sh = bsh(Ls);
  let s = `<rect width="1080" height="1920" fill="#121428"/>`;
  const x0 = -0.85, x1 = 0.85, z0 = 0.1, z1 = 1.8;
  s += surfLit(K, Ls, (u, v) => [lerp(-6, 6, u), GY, lerp(-4, 8, v)], 12, 12, "#9a9488", 93000, { toward: [0, GY + 1, 1] });
  s += gravelB(K, osh("night"), -3, 3, -1, 5, 1600, 93001, { y: GY, r: 0.02 });
  // pit walls (soil layers) + floor round the box
  for (const [A, B_] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) s += surfLit(K, Ls, (u, v) => [lerp(A[0], B_[0], u), lerp(Yt - 0.02, GY, v), lerp(A[1], B_[1], u)], 1.7, 0.9, "#5a3a24", 93010 + A[0] * 10 + A[1], { toward: [0, Yt, 0.95], ribs: { along: "v", P: 0.2, op: 0.25 } });
  s += `<path d="${pth(P3(K, [[x0, GY + 0.002, z0], [x1, GY + 0.002, z0], [x1, GY + 0.002, z1], [x0, GY + 0.002, z1]]) || [[0, 0], [0, 0], [0, 0]])}Z" fill="none"/>`;
  s += surfLit(K, Ls, (u, v) => [lerp(x0, x1, u), Yt - 0.02, lerp(z0, z1, v)], 1.7, 1.7, "#4a3020", 93020, { toward: [0, GY, 0.95] });
  // the box top: five boards, nails, the two batteries
  for (let k = 0; k < 5; k++) { const za = lerp(0.5, 1.4, k / 5) + 0.008, zb = lerp(0.5, 1.4, (k + 1) / 5) - 0.008; S.add([0, Yt, (za + zb) / 2], box(K, sh, [-0.47, Yt - 0.04, za], [0.47, Yt + 0.012, zb], ["#b98a56", "#a87a48", "#c49a62"][k % 3], 93030 + k, { w: 2 }) + dotsP([[-0.42, 0], [0.42, 0]].map(([x]) => { const q = proj(K, [x, Yt + 0.013, (za + zb) / 2]); return q ? [q[0], q[1], 2.2] : null; }).filter(Boolean), "#2a2a2a", 0.9), 0.2); }
  for (const i of [0, 1]) { const b = battery3(K, sh, i, 0); S.add(b.c, b.svg, 0); }
  // dirt shovelled on: heaps that grow with o.dirt, clods
  for (let k = 0; k < 7; k++) { const c = [lerp(-0.6, 0.6, h2(k, 1, 94)), Yt + 0.02, lerp(0.3, 1.6, h2(k, 2, 94))], r = (0.2 + 0.25 * h2(k, 3, 94)) * clamp(dirt * 1.6 - k * 0.12, 0, 1); if (r < 0.03) continue; const pts = []; for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; pts.push([c[0] + Math.cos(a) * r * (0.8 + 0.3 * h2(k, i, 95)), c[1] + r * 0.6 * Math.max(0, Math.sin(a + PI / 2)) ** 0.5 * 0, c[2] + Math.sin(a) * r * (0.8 + 0.3 * h2(k, i, 96))]); } const q = P3(K, pts), top = proj(K, vadd(c, [0, r * 0.5, 0])); if (q && top) S.add(c, shape(q.map((p, i) => [p[0], p[1] - (i > 3 && i < 11 ? 0 : 0)]).concat([]), toneB(Ls, "#5a3a24", c, [0, 1, 0]), { seed: 93100 + k, w: 2.4 }) + shape(ell(top[0], top[1], pxAt(K, c) * r * 0.6, pxAt(K, c) * r * 0.35, 10), toneB(Ls, "#7a5436", c, [0, 1, 0]), { seed: 93110 + k, w: 1.8 }) + dots(top[0] - pxAt(K, c) * r, top[1] - 10, pxAt(K, c) * r * 2, 40, 10, { seed: 93120 + k, col: "#2a1a10", r0: 3 }), -0.1); }
  // the pipe beside the pit + the lantern + the shovel in gloved hands (arm runs off the right edge)
  S.add([0.82, GY + 0.3, 1.95], tube3(K, [[0.82, Yt - 0.5, 1.95], [0.82, GY + 0.62, 1.95], [0.86, GY + 0.72, 1.91], [0.95, GY + 0.7, 1.83]], [0.055, 0.055, 0.058, 0.06], toneB(Ls, "#6a6a70", [0.82, GY + 0.3, 1.95], [1, 0, 0.5]), { seed: 93200, w: 2.4 }), -0.2);
  cardAt(S, K, [1.1, GY, 2.3], 0.0011, () => WA.sconce ? lanternGround() : "", -0.3);
  if (o.shovel !== false) { const p = proj(K, [0.55, GY + 0.25, 0.2]); if (p) { const k = pxAt(K, [0.75, GY, 0.3]) * 0.0016; S.put(-1, g(shovelCard({}), { x: p[0], y: p[1], sx: -k, sy: k, r: 30 })); } }
  s += S.out();
  const vg = uid("hv"); s += `<radialGradient id="${vg}" cx="560" cy="1000" r="1100" gradientUnits="userSpaceOnUse"><stop offset="0.5" stop-color="#0a0a20" stop-opacity="0"/><stop offset="1" stop-color="#05050f" stop-opacity="0.7"/></radialGradient><rect width="1080" height="1920" fill="url(#${vg})"/>`;
  return s;
}
function lanternGround() { let s = shape(ell(0, 0, 120, 30, 14), "#2a2420", { line: false }) + poly(pp(-70, 0, 70, 0, 60, -40, -60, -40), "#a8281c", { seed: 93300, w: 3 }) + poly(pp(-50, -40, 50, -40, 56, -200, -56, -200), "#ffe6a0", { seed: 93301, w: 3 }) + shape(pp(0, -70, 16, -110, 0, -150, -16, -110), "#ffb43c", { seed: 93302, w: 2 }) + poly(pp(-64, -200, 64, -200, 40, -240, -40, -240), "#a8281c", { seed: 93303, w: 3 }) + ink(pp(-50, -240, 0, -320, 50, -240), { w: 5 }); return s + halo(0, -120, 260, "#ffd38a", 0.9, 93310); }
// ================================================================ THE SEND MOMENT (S18, story update): seen from BELOW, up the dug hole: the
// boards broken away, a ragged tunnel of soil, and at its top the 8 pm sky: a RAY OF LOW EVENING LIGHT comes down into the
// opening, catching the dust; the boy's arm (from the bottom edge, striped sleeve) digs up into it, hand open, clods falling.
// Screen-composed (t moves dust + clods; rise 0..1 lifts the hand into the light).
export function sendRay(t = 0, o = {}) {
  const rise = o.rise ?? 1, cx = 560, cy = 470; let s = `<rect width="1080" height="1920" fill="#1a0f08"/>`;
  // tunnel rings: near = dark + big, far = lit + small; each ragged, with pebbles + root ends
  const rings = [[1250, "#1e1209"], [980, "#2a180c"], [760, "#3a2412"], [580, "#52341a"], [440, "#6e4824"], [330, "#8a5e2e"], [250, "#a8763a"]];
  rings.forEach(([R0, col], j) => { const pts = []; for (let i = 0; i < 30; i++) { const a = i / 30 * 2 * PI, r = R0 * (0.82 + 0.3 * h2(j, i, 95)); pts.push([cx + Math.cos(a) * r * 0.95 + (1 - j / 7) * 80 * Math.cos(a * 2), cy + 120 * (1 - j / 6) + Math.sin(a) * r * 1.2]); } s += shape(pts, col, { seed: 94000 + j, w: 3.4, jit: 6 }); if (j > 0) s += dots(cx - R0, cy - R0, R0 * 2, R0 * 2, 30, { seed: 94010 + j, col: mix(col, "#e8d0a0", 0.35), r0: 4 + 6 * (1 - j / 7), op: 0.8, inside: (x, y) => { const r = Math.hypot((x - cx) / 0.95, (y - cy) / 1.2); return r < R0 * 0.95 && r > R0 * 0.6; } }); });
  for (let i = 0; i < 18; i++) { const a = h2(i, 1, 96) * 2 * PI, r0 = 260 + 500 * h2(i, 2, 96), x = cx + Math.cos(a) * r0, y = cy + Math.sin(a) * r0 * 1.2; s += ink(pp(x, y, x + 20 * (h2(i, 3, 96) - 0.5), y + 50, x + 10, y + 110 + 80 * h2(i, 4, 96)), { w: 5 + 5 * h2(i, 5, 96), col: "#c8a070", op: 0.85, taper: 0.5 }); }   // hanging roots
  // the opening: the evening sky (gold to violet), a eucalyptus leaf spray across it, the sun low at its edge
  const op_r = 190; s += shape(ell(cx, cy - 40, op_r * 1.1, op_r * 0.95, 20), "#ffcf8a", { seed: 94100, w: 4, jit: 6 }) + shape(ell(cx - 30, cy - 90, op_r * 0.9, op_r * 0.55, 18), "#f6a8a0", { line: false }).replace("/>", ' opacity="0.5"/>') + shape(ell(cx - 60, cy - 130, op_r * 0.7, op_r * 0.3, 16), "#9a8ac0", { line: false }).replace("/>", ' opacity="0.5"/>');
  for (let i = 0; i < 7; i++) { const x = cx - 180 + i * 50; s += ink(pp(x, cy - 175, x + 8, cy - 230 - 30 * h2(i, 1, 94), x + 20, cy - 270 - 40 * h2(i, 2, 94)), { w: 6, col: "#6a4a3a", taper: 0.6 }); }
  s += halo(cx + 120, cy + 10, 300, "#ffe2a0", 1, 94120) + shape(ell(cx + 120, cy + 10, 46, 44, 16), "#fff6d8", { line: false });
  // THE RAY: a hard-edged wedge from the opening down to the lower left, three bands, screen-blended, dust in it
  const ray = (w0, w1, op) => `<path d="M${cx + 120 - w0},${cy - 10}L${cx + 120 + w0},${cy + 30}L${190 + w1},1920L${190 - w1},1920Z" fill="#ffd890" opacity="${op}" style="mix-blend-mode:screen"/>`;
  s += ray(150, 520, 0.16) + ray(110, 340, 0.2) + ray(60, 170, 0.28);
  const md = []; for (let i = 0; i < 160; i++) { const u = h2(i, 1, 97), v = (h2(i, 2, 97) + t * 0.03 * (0.5 + h2(i, 3, 97))) % 1, y = lerp(cy, 1900, v), w = lerp(120, 480, v), x = lerp(cx + 120, 190, v) + (u - 0.5) * 2 * w + 8 * Math.sin(t * 1.3 + i); md.push([x, y, 1 + 3.2 * h2(i, 4, 97) * (0.5 + v)]); } s += dotsP(md, "#fff6dc", 0.85);
  // THE ARM: from the bottom-right edge (striped sleeve at the edge), forearm up into the light, the hand open in the opening
  const hx = lerp(820, 760, rise), hy = lerp(1050, 820, rise), sk = BUS.skin[0], skD = mix(sk, "#2a1408", 0.35);
  s += tube(pp(1180, 2000, 980, 1640, 830, 1300), [380, 330, 280], BUS.boy.b, { seed: 94200, w: 4.4 });
  { const id = uid("sv"); s += `<clipPath id="${id}"><path d="M1400,2100L700,1700L760,1200L1400,1500Z"/></clipPath><g clip-path="url(#${id})">` + [0, 1, 2, 3, 4, 5].map((k) => `<path d="M600,${1300 + k * 120}L1300,${1500 + k * 120}L1300,${1550 + k * 120}L600,${1350 + k * 120}Z" fill="${k % 2 ? BUS.boy.a : BUS.boy.c}"/>`).join("") + `</g>`; }
  s += tube(pp(860, 1380, lerp(820, 760, rise), lerp(1100, 1000, rise), hx + 20, hy + 120), [250, 220, 190], skD, { seed: 94210, w: 4.4 });
  s += ink(pp(780, 1340, lerp(760, 700, rise), 1050, hx - 30, hy + 140), { w: 20, col: "#ffd890", op: 0.55, taper: 0.3 });   // the gold rim along the lit edge
  s += dots(hx - 100, hy + 160, 260, 600, 40, { seed: 94220, col: "#5a3a1c", r0: 7, op: 0.85 }) + ink(pp(hx - 60, hy + 300, hx - 20, hy + 420), { w: 8, col: "#5a3a1c", op: 0.6 });
  s += mitt(hx, hy + 110, -8, 250, sk, { kind: "open", seed: 94230, side: -1 }) + ink(pp(hx - 110, hy - 40, hx - 60, hy - 120, hx, hy - 160), { w: 10, col: "#ffe6b0", op: 0.6, taper: 0.3 });
  // clods + crumbs falling toward the camera (big + blurred near the bottom), dust puffing off the fingers
  for (let i = 0; i < 16; i++) { const ph = (h2(i, 1, 98) + t * (0.4 + 0.3 * h2(i, 2, 98))) % 1, x = hx + (h2(i, 3, 98) - 0.5) * 500 * (0.3 + ph), y = hy + 60 + ph * 1400, r = 8 + 50 * ph * h2(i, 4, 98); s += shape(ell(x, y, r, r * 0.8, 8), mix("#4a2e16", "#8a5e2e", h2(i, 5, 98)), { seed: 94300 + i, w: 2 + ph * 2, jit: r * 0.2 }); }
  s += halo(hx, hy - 20, 260, "#fff0c0", 0.7, 94320);
  const vg = uid("sr"); s += `<radialGradient id="${vg}" cx="${cx}" cy="${cy + 200}" r="1300" gradientUnits="userSpaceOnUse"><stop offset="0.5" stop-color="#1a0f08" stop-opacity="0"/><stop offset="1" stop-color="#0a0604" stop-opacity="0.7"/></radialGradient><rect width="1080" height="1920" fill="url(#${vg})"/>`;
  return s;
}
// ================================================================ THE CLIMB-OUT (S20, story update): evening, low gold sun. The dug hole in the
// gravel (ragged lip of broken soil), the boy kneeling at the rim reaching down, a small child's hand gripping his, her
// face coming up into the light; long shadows, the quarry wall warm, eucalyptus against the sky.
export const CLIMB = { hole: [0, 0, 4], cams: { low: { C: [1.25, 0.32, 2.75], T: [0.25, 0.55, 4.2], f3: 860 } } };
export function climbOut3(K, t = 0, o = {}) {
  const sh = osh("eve"), S = bin(K), [hx, , hz] = CLIMB.hole; let s = skyB(K, sh);
  s += plane3(K, sh, [[-60, 0, -10], [60, 0, -10], [60, 0, 90], [-60, 0, 90]], [0, 1, 0], "#b8a48a", 95000, { line: false });
  // the far quarry wall, warm in the low sun, with long shadows
  for (let i = 0; i < 10; i++) { const a0 = -0.9 + i * 0.18, a1 = a0 + 0.18, P = (a, y) => [Math.sin(a) * 50 + 0, y, Math.cos(a) * 50 + 10]; const Q = [P(a0, 0), P(a1, 0), P(a1, 15 + 3 * h2(i, 1, 99)), P(a0, 15 + 3 * h2(i, 2, 99))]; s += face3(K, Q, i % 3 ? sh.f("#c49a6a", vnorm([-Math.sin(a0), 0.2, -Math.cos(a0)])) : sh.f("#a87a5a", [0, 0, -1]), { seed: 95010 + i, w: 1.8, nr: null }); }
  s += gravelB(K, sh, -4, 4, 1.2, 9, 1800, 95020, { col: "#b8a48a", r: 0.022 }) + grassB(K, sh, -5, -1.5, 3, 9, 260, 95021, { col: BUS.strawL, h: 0.4 }) + grassB(K, sh, 2, 6, 4, 10, 260, 95022, { col: BUS.strawL, h: 0.4 });
  for (let k = 0; k < 3; k++) euc3(K, sh, S, [-8 + k * 7, 0, 30 + 4 * k], 95100 + k, { h: 15 });
  // the hole: dark inside, a lip of broken clods, dirt thrown out round it (a fan of spoil), the corner of a plank
  const lip = []; for (let i = 0; i < 22; i++) { const a = i / 22 * 2 * PI; lip.push([hx + Math.cos(a) * 0.42 * (0.85 + 0.3 * h2(i, 1, 100)), 0.01, hz + Math.sin(a) * 0.34 * (0.85 + 0.3 * h2(i, 2, 100))]); }
  const spoil = lip.map(([x, y, z]) => [hx + (x - hx) * 2.2, 0.006, hz + (z - hz) * 2.4]), sq = P3(K, spoil), lq = P3(K, lip);
  if (sq) s += shape(sq, sh.f("#7a5436", [0, 1, 0]), { seed: 95200, w: 2.4 }) + gravelB(K, sh, hx - 0.9, hx + 0.9, hz - 0.8, hz + 0.8, 260, 95201, { col: "#5a3a24", r: 0.03 });
  if (lq) s += shape(lq, "#140a06", { seed: 95210, w: 3.4 }) + `<path d="${pth(lq)}Z" fill="#ffb24a" opacity="0.12"/>`;
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI + 0.2, p = [hx + Math.cos(a) * 0.45, 0.03, hz + Math.sin(a) * 0.37], q = proj(K, p); if (q) s += shape(ell(q[0], q[1], pxAt(K, p) * 0.05, pxAt(K, p) * 0.03, 8), sh.f("#8a6040", [0.2, 1, -0.2]), { seed: 95220 + i, w: 1.8 }); }
  // the rescue card: the boy kneeling at the rim (right), his arm down; the small child's arm + face coming up
  s += S.out();
  // the low sun rakes from the left: a warm wash + long shadow bands across the gravel
  s += `<rect width="1080" height="1920" fill="#ff9a3a" opacity="0.08" style="mix-blend-mode:soft-light"/>`;
  if (o.rescue !== false) s += rescueFront(t, o);
  return s;
}
// the rescue foreground (screen px, over climbOut3): the hole lip, the small child's face coming up into the gold, her hand
// round the boy's wrist; the boy lying on his belly at the rim (right), his near arm down, far hand flat on the gravel
export function rescueFront(t = 0, o = {}) {
  const pull = o.pull ?? 0.5, rim = "#ffcf7a", sk = BUS.skin[0], skK = BUS.skin[2], cx = 430, cy = 1450; let s = "";
  s += shape(ell(cx + 40, cy + 10, 540, 200, 26), "#7a5436", { seed: 95400, w: 3, jit: 14 }) + dots(cx - 480, cy - 180, 1060, 380, 70, { seed: 95401, col: "#4a2e18", r0: 9, op: 0.9 });
  s += shape(ell(cx, cy, 330, 118, 24), "#140a06", { seed: 95402, w: 3.6, jit: 8 }) + shape(pp(cx - 300, cy - 30, cx - 150, cy - 105, cx + 150, cy - 108, cx + 300, cy - 40, cx + 200, cy - 60, cx - 180, cy - 58), "#5a3418", { seed: 95403, w: 2, line: false });
  // the child, rising with pull, head tipped up, lit gold from the opening's sky side
  const ky = cy + 60 - 90 * pull, kid = kidBust({ face: true, up: 0.9, under: 0.8, seed: 18, hs: "curly", shirt: "#7aa65a", look: [0.6, -1], skinI: 2, mouth: "o" });
  s += g(kid, { x: cx - 40, y: ky + 262 * 0.95, sx: 0.95 }) + tube(pp(cx + 40, ky + 120, cx + 90, ky - 40, cx + 120, ky - 150), [64, 58, 52], skK, { seed: 95410, w: 3.4 });
  // the near lip: ground in front of the hole covers her shoulders (front arc of the rim -> the bottom of the frame)
  const fr = []; for (let i = 0; i <= 16; i++) { const a = PI * i / 16; fr.push([cx + Math.cos(a) * 332, cy + Math.sin(a) * 118 + 6 * Math.sin(i * 2.7)]); }
  s += shape(fr.concat([[cx - 332, 1930], [cx + 332 + 400, 1930]]).reverse().concat([]), "#8a6040", { seed: 95420, w: 3.4, jit: 6 }) + shape(pp(-20, 1930, -20, cy + 40, cx - 330, cy + 20, cx - 300, cy + 140, cx + 200, cy + 200, 1100, cy + 120, 1100, 1930), "#b8a48a", { seed: 95421, w: 0, line: false }).replace(/<path/, '<path opacity="0"');
  s += dots(cx - 360, cy + 90, 760, 380, 60, { seed: 95422, col: "#4a2e18", r0: 12, op: 0.95 }) + dots(cx - 360, cy + 60, 760, 120, 26, { seed: 95423, col: "#c49a6a", r0: 8, op: 0.9 });
  // the boy, on his belly from the right edge: striped torso, far arm braced, head over the hole looking down at her
  const bx = 720, by = 1030, tor = pp(bx - 40, by - 30, 1120, by - 170, 1120, by + 300, bx + 20, by + 210);
  s += tube(pp(bx + 140, by + 120, bx + 210, by + 300, bx + 180, by + 450), [74, 70, 64], sk, { seed: 95430, w: 3.4 }) + mitt(bx + 180, by + 470, 175, 120, sk, { kind: "flat", seed: 95431 });
  s += shape(tor, BUS.boy.b, { seed: 95432, w: 4 }); { const id = uid("rs"); s += `<clipPath id="${id}"><path d="${pth(tor)}Z"/></clipPath><g clip-path="url(#${id})">` + [0, 1, 2, 3, 4, 5, 6].map((k) => `<path d="M${bx - 100 + k * 70},${by - 400}L${bx - 40 + k * 70},${by - 400}L${bx + 40 + k * 70},${by + 500}L${bx - 20 + k * 70},${by + 500}Z" fill="${k % 2 ? BUS.boy.a : BUS.boy.c}"/>`).join("") + `<path d="M0,0L1080,0L1080,1920L0,1920Z" fill="#2a1408" opacity="0.15"/></g>`; }
  s += g(boyHead({ look: [-0.9, 0.9], under: 0.15 }), { x: bx - 40, y: by - 120, r: -28, sx: 0.95 });
  // the near arm down to the clasp; her small hand round his wrist; gold rims on the lit (left) edges
  const hx = cx + 130, hy = ky - 180; s += tube(pp(bx - 10, by + 60, bx - 110, by + 130, hx + 40, hy + 20), [80, 74, 66], sk, { seed: 95440, w: 3.6 }) + `<path d="M${bx - 60},${by + 40}L${bx + 40},${by + 30}L${bx + 10},${by + 120}L${bx - 90},${by + 110}Z" fill="${BUS.boy.c}"/>`;
  s += mitt(hx, hy, 215, 110, sk, { kind: "grip", seed: 95441, side: 1 }) + mitt(hx + 20, hy + 40, -30, 64, skK, { kind: "grip", seed: 95442 });
  s += ink(pp(hx - 20, hy + 10, bx - 130, by + 110, bx - 40, by + 40), { w: 9, col: rim, op: 0.55, taper: 0.3 }) + ink(pp(cx - 90, ky - 60, cx - 110, ky + 40), { w: 10, col: rim, op: 0.5, taper: 0.4 });
  for (let i = 0; i < 10; i++) { const ph = (h2(i, 1, 96) + t * 0.5) % 1; s += `<circle cx="${n(cx - 120 + 300 * h2(i, 2, 96))}" cy="${n(cy - 60 - 300 * ph)}" r="${n(2 + 3 * h2(i, 3, 96))}" fill="#fff0c8" opacity="${n(0.8 * (1 - ph))}"/>`; }
  return s;
}
// ================================================================ THE KICKER (S21): a dark room at night. A 1970s phone off the hook on a side table
// (the handset on the table, the coiled cord), beer cans, an ashtray; beyond, a couch with a sleeping silhouette (no face,
// one arm hanging down); the window blind throws hard stripes of streetlight on the wall. Cams PHONE.cams.
export const PHONE = { cams: { push: { C: [0.3, 0.92, 0.75], T: [-0.15, 0.55, 2.6], f3: 900 } } };
export function phone3(K, t = 0, o = {}) {
  const Ls = [lamp([1.6, 1.6, 2.2], { dir: [-1, -0.25, 0.3], ang: 0.55, k: 1.6, R: 2.2, hot: "#b8c8ff", hot2: "#e6ecff", dark: "#0c0c18", amb: 0.02 }), lamp([-0.6, 0.8, 1.4], { k: 0.35, R: 0.7, hot: "#ffb85a", dark: "#0c0c18" })], S = bin(K), sh = bsh(Ls), tw = [0, 1.2, 2];
  let s = `<rect width="1080" height="1920" fill="#0c0c18"/>`;
  s += surfLit(K, Ls, (u, v) => [lerp(-2, 2, u), 0, lerp(-1, 4.5, v)], 4, 5.5, "#6a4a3a", 96000, { toward: tw }) + surfLit(K, Ls, (u, v) => [lerp(-2, 2, u), v * 2.5, 4.5], 4, 2.5, "#8a7a5a", 96001, { toward: tw }) + surfLit(K, Ls, (u, v) => [-2, v * 2.5, lerp(-1, 4.5, u)], 5.5, 2.5, "#8a7a5a", 96002, { toward: tw });
  // blind stripes on the back wall (hard, cold) + a wallpaper of tiny 70s flowers in the dark
  for (let k = 0; k < 9; k++) { const y = 0.9 + k * 0.13, q = P3(K, [[-1.4, y, 4.49], [0.6, y - 0.25, 4.49], [0.6, y - 0.2, 4.49], [-1.4, y + 0.05, 4.49]]); if (q) s += `<path d="${pth(q)}Z" fill="#c8d4ff" opacity="0.35" style="mix-blend-mode:screen"/>`; }
  // the couch + the sleeper (a dark silhouette lying on its side, an arm hanging to the floor)
  S.add([-0.4, 0.4, 3.6], box(K, sh, [-1.6, 0, 3.2], [0.8, 0.45, 4.2], "#7a5a3a", 96100, { w: 2.2 }) + box(K, sh, [-1.6, 0.45, 3.9], [0.8, 0.95, 4.2], "#7a5a3a", 96101, { w: 2.2 }) + box(K, sh, [-1.6, 0.45, 3.2], [-1.4, 0.7, 4.2], "#6a4a30", 96102, { w: 2 }) + box(K, sh, [0.6, 0.45, 3.2], [0.8, 0.7, 4.2], "#6a4a30", 96103, { w: 2 }), 0.1);
  cardAt(S, K, [-0.4, 0.46, 3.55], 0.0011, () => sleeper(), -0.05);
  // the side table, the phone, the handset off the hook + the cord, cans, the ashtray
  S.add([0.1, 0.6, 1.6], box(K, sh, [-0.35, 0.55, 1.3], [0.45, 0.6, 1.9], "#5a3a24", 96200, { w: 2.4 }) + box(K, sh, [-0.3, 0, 1.35], [-0.25, 0.55, 1.4], "#4a3020", 96201, { w: 1.6 }) + box(K, sh, [0.35, 0, 1.35], [0.4, 0.55, 1.4], "#4a3020", 96202, { w: 1.6 }), 0.1);
  { const L = cardLight(K, Ls, [0.1, 0.65, 1.6]); cardAt(S, K, [0.0, 0.6, 1.62], 0.00052, () => rotaryPhone({ off: true, dk: L.dk * 0.6 }), -0.1); }
  cardAt(S, K, [0.33, 0.6, 1.5], 0.0004, () => beerCan(), -0.12); cardAt(S, K, [-0.22, 0.6, 1.75], 0.00038, () => beerCan({ crushed: 1 }), -0.11); cardAt(S, K, [0.3, 0.6, 1.8], 0.0005, () => shape(ell(0, -10, 110, 30, 12), "#8a8a8a", { seed: 96300, w: 2.6 }) + shape(ell(0, -16, 80, 18, 10), "#3a3a3a", { line: false }) + ink(pp(40, -30, 120, -60), { w: 6, col: "#e8e2d0" }) + ink(pp(120, -64, 150, -200, 110, -320), { w: 3, col: "#c8c8d8", op: 0.4, taper: 0.6 }), -0.1);
  s += S.out();
  return s;
}
function sleeper() { const c = "#141420"; let s = shape(pp(-700, -60, -520, -200, -200, -240, 200, -230, 560, -170, 700, -60), c, { seed: 96400, w: 3 }) + shape(ell(-640, -180, 110, 90, 14), c, { seed: 96401, w: 3 }) + tube(pp(100, -150, 140, 40, 160, 420), [90, 80, 70], c, { seed: 96402, w: 3 }) + mitt(160, 420, 180, 110, c, { kind: "open", seed: 96403 }) + ink(pp(-600, -250, -300, -270, 300, -250), { w: 4, col: "#3a3a58", op: 0.7 }); return s + shape(pp(-760, -60, 760, -60, 740, 0, -740, 0), "#2a2030", { line: false }); }
export function rotaryPhone(o = {}) { const { off = true, dk = 0 } = o, T = (c) => mix(c, "#0c0c18", dk), body = T("#d9c49a"); let s = shape(pp(-260, 0, 260, 0, 220, -220, 120, -260, -120, -260, -220, -220), body, { seed: 96500, w: 4 }) + shape(ell(0, -150, 120, 70, 20), T("#c8b48a"), { seed: 96501, w: 3 }) + shape(ell(0, -150, 56, 34, 16), T("#efe6d0"), { seed: 96502, w: 2.4 }); for (let k = 0; k < 10; k++) { const a = -0.3 + k * 0.62; s += shape(ell(Math.cos(a) * 92, -150 + Math.sin(a) * 54, 14, 10, 8), T("#2a2420"), { seed: 96510 + k, w: 1.6 }); }
  s += poly(pp(-200, -250, -120, -290, 120, -290, 200, -250, 180, -230, -180, -230), T("#bba67e"), { seed: 96520, w: 2.6 });
  if (off) { s += g(shape(pp(-300, -40, -220, -80, 220, -80, 300, -40, 280, 20, 200, -10, -200, -10, -280, 20), body, { seed: 96530, w: 4 }) + shape(ell(-250, 0, 60, 40, 12), T("#c8b48a"), { seed: 96531, w: 3 }) + shape(ell(250, 0, 60, 40, 12), T("#c8b48a"), { seed: 96532, w: 3 }) + dots(-280, -10, 60, 30, 6, { seed: 96533, col: T("#4a4030"), r0: 4 }), { x: 340, y: 90, r: 14 }); let c = []; for (let i = 0; i <= 60; i++) { const u = i / 60; c.push([lerp(-230, 120, u) + 22 * Math.cos(u * 40), lerp(-20, 120, u) + 14 * Math.sin(u * 40) + 40 * Math.sin(u * PI)]); } s += ink(c, { w: 5, col: T("#bba67e"), taper: 0.02, raw: true }); }
  return s; }
const beerCan = (o = {}) => { const c = o.crushed ? pp(-60, 0, 60, 0, 70, -80, 40, -110, 66, -200, -60, -200, -70, -120, -50, -80) : pp(-60, 0, 60, 0, 62, -220, -62, -220); return shape(c, "#c8a040", { seed: 96600 + (o.crushed ? 1 : 0), w: 3 }) + poly(pp(-60, -150, 60, -150, 60, -110, -60, -110), "#a8281c", { seed: 96602, w: 1.6, line: false }) + ink(pp(-40, -20, -42, -200), { w: 6, col: "#ffffff", op: 0.35 }); };
// ================================================================ CAST + PROPS turnaround panels (screen px, warm paper; the sheet adds labels in the margin)
const paper = (k = 0) => `<rect width="1080" height="1920" fill="${mix("#efe4cc", "#d8c8a8", k)}"/>` + grain(0, 0, 1080, 1920, { seed: 97000 + k * 10, dens: 0.12 });
const floorLine = (y) => ink(pp(30, y, 1050, y + 2), { w: 3, col: "#8a7a60", op: 0.6 }) + shape(ell(0, 0, 1, 1, 4), "none", { line: false }).slice(0, 0);
const shadowE = (x, y, rx) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#5a4a30" opacity="0.25"/>`;
export function castSheet(o = {}) {
  let s = paper(0);
  // row 1: Ed (front + back), the boy (front, back), the girl
  const y1 = 860, k1 = 0.43, kb = 0.41; s += floorLine(y1) + [[140, 150], [370, 150], [600, 110], [800, 110], [975, 80]].map(([x, r]) => shadowE(x, y1, r)).join("");
  s += g(ed({ pose: "front", smile: 0.5 }), { x: 140, y: y1, sx: k1 }) + g(ed({ pose: "back" }), { x: 370, y: y1, sx: k1 }) + g(boy({ pose: "stand" }), { x: 600, y: y1, sx: kb }) + g(boy({ pose: "back" }), { x: 800, y: y1, sx: kb }) + g(girl({}), { x: 975, y: y1, sx: 0.5 });
  // row 2: the other kids (busts): front / back / lit from below / tipped up with dust in the face
  const y2 = 1230; s += [0, 1, 2, 3, 4, 5].map((i) => g(kidBust({ face: i !== 4, seed: i * 3 + 2, mouth: ["line", "o", "hum", "line", "line", "o"][i], under: i === 3 ? 0.9 : 0, up: i === 5 ? 1 : 0, dust: i === 5 ? 1 : 0, dk: i === 3 ? 0.4 : 0 }), { x: 100 + i * 176, y: y2, sx: 0.5 })).join("");
  // row 3: the three stocking masks in a heat haze (guns held low), the witness cat on its post
  const y3 = 1860, hz = hazeDef("csHz", 3, 0.8); s += floorLine(y3) + hz + `<g filter="url(#csHz)">` + [0, 1, 2].map((i) => g(maskMan(i), { x: 130 + i * 230, y: y3, sx: 0.29 })).join("") + `</g>`;
  s += g(catPost(), { x: 880, y: y3, sx: 0.48 });
  return s;
}
export function propSheet(o = {}) {
  let s = paper(0.15); const at = (svg, x, y, k = 1, r = 0, sh = 110) => shadowE(x, y, sh * k) + g(svg, { x, y, sx: k, r });
  s += at(fanCard({ a: 0.4 }), 170, 300, 1.05) + at(fanCard({ a: 0.2, blur: 1 }), 430, 300, 1.05) + at(batteryCard({}), 790, 360, 0.7, 0, 220);
  s += at(carBattery({}), 150, 700, 0.95, 0, 140) + at(flashlightCard({ on: 1 }), 380, 700, 1.1, -14) + at(waterJug({ lvl: 0.55 }), 600, 700, 1.1) + at(cerealBox({}), 840, 700, 1.1);
  s += at(boxPlanksFlat(), 290, 1080, 0.95, 0, 280) + at(rotaryPhone({ off: true }), 740, 1060, 0.55, 0, 300);
  s += g(shovelCard({}), { x: 300, y: 1330, sx: 0.42, r: 10 }) + g(lanternGround(), { x: 720, y: 1580, sx: 0.75 }) + at(beerCan(), 940, 1580, 0.95);
  s += at(mattressFlat(), 330, 1850, 0.95, 0, 300) + at(beerCan({ crushed: 1 }), 940, 1850, 0.95);
  return s;
}
// flat design views for the props sheet: the wooden box (top boards over the lid frame) and a ticking mattress
function boxPlanksFlat() { let s = poly(pp(-260, 0, 260, 0, 300, -60, -220, -60), "#8a6a44", { seed: 97100, w: 3 }); for (let k = 0; k < 5; k++) s += poly(pp(-260 + k * 104, 0, -160 + k * 104, 0, -160 + k * 104, -230, -260 + k * 104, -230), ["#b98a56", "#a87a48", "#c49a62"][k % 3], { seed: 97110 + k, w: 3 }) + grain(-255 + k * 104, -225, 90, 220, { seed: 97120 + k, ang: PI / 2, dens: 0.5 }) + dotsP([[-246 + k * 104, -20, 4], [-246 + k * 104, -210, 4], [-174 + k * 104, -20, 4], [-174 + k * 104, -210, 4]], "#2a2a2a", 0.9); s += poly(pp(-260, -230, 260, -230, 300, -290, -220, -290), "#c49a62", { seed: 97130, w: 3 }); return s; }
function mattressFlat() { let s = shape(pp(-300, 0, 300, 0, 320, -40, 310, -120, -310, -120, -320, -40), BUS.tick, { seed: 97200, w: 3.4 }); for (let k = 0; k < 14; k++) s += ink(pp(-290 + k * 44, -112, -290 + k * 44, -6), { w: 5, col: BUS.tickS, op: 0.7 }); s += shape(ell(80, -60, 90, 34, 14), BUS.stain, { line: false }).replace("/>", ' opacity="0.5"/>') + dotsP([[-200, -60, 5], [0, -60, 5], [200, -60, 5]], "#8a8070", 0.8); return s; }
// @@SETS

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
//
// ROUND 2 (29 Nov, creative review design/fable-review.md fixes 1-15; story v3; additions only, nothing renamed):
//   frame0Shot(t, {amt, flinch}) + FRAME0 + heroFace(t, o): frame 0 screen-composed over the dim trailer: a pulsing trickle of
//                        separate grains + clods, dust veil, a pile on the forehead, the flinch; the face is the brightest area
//                        (luma >= 170), a small hand with the red flashlight low left, 5-6 small faces + a pigtail kid behind.
//   fanArt(o), fanShot(t, {run, close, kids, a}): shots 2/3/12, the vent fan big (galvanised collar + hose clamp, one bent
//                        guard wire, fluff), wires to a car battery, kids' faces turned up in a warm flashlight pool.
//   doorShot(t, o)       shot 5: a stocking-mask silhouette in Ed's door glass, gun held low, muzzle down.
//   gripArt(o) + GRIP, handsHold({t, apart}): shots 6/7/21 the same grip; apart = pulled apart, press marks, cold door light;
//                        vanInt3(K, t, {apart}) passes it through.
//   ladderShot(t, {slide}), lidShot(t, {push}) (four hands on the lid from below), quarryEmpty(t) (shot 19, ground level),
//   edUnderShot(t) (shot 14, lit from below), boxShot(t, {hit}) (shot 16-17, fist on wood, braced forearm), eucCanopy(x, y, r, seed).
//   sendRay(t, {face}) rewritten (one hard gold ray, dust only in it, jagged opening + boards, caked hand); rescueFront(t,
//                        {pull}) rewritten (the girl's two hands round his, mirrors the van grip; sunset rims, long shadows).
//   truck3 new o: stack [[x0, x1, z0, z1, h, y]...] (mattress3 stack, STACK preset), dent [x, z] (top mattress dented),
//                        battsAt [{c, yaw, roll, fall, land}] (fall = motion smear + dirt curtain, land = dust puff + dent ring),
//                        floorBeam {at} (flashlight on the floor + beam ellipse), vent false; kids presets "rest" (calm 2),
//                        "bowTurn" now looks up. BOOST = {cam, crash, calm} cams, boostCard(K) (Ed in a stirrup on the stack,
//                        the boy's head + shoulders in the hatch), shieldArt(L), edSitArt(L), floorTorch(L), shoeCard(o),
//                        cerealSide(o). The roof buckle (bent corrugation, V creases, popped seam + rivets) and the "<" kinked
//                        post are in bow / split.
//   Cast: KIDS (8 kids), EXPR, kidFig({k, expr, hgt, back, arms, face}); kidBust adds eyes "closed"|"arc"|"squint"|"half"|
//                        "open", mouths laugh|talk|smile, arms "bar"|"fold"|"hug"|"lap", headOnly; maskMan(i, {col, rim, haze})
//                        flat #1B1720 silhouettes; ed poses "stirrup"|"shield"|"sitArm"; edHead {shut}; boyHead {effort}.
//   Props: ladderFlat(), loafBag(), lidJar() (the cans and the phone are cut from the story; phone3 stays for reference).
//   busInt3: camera tilted down, kids laughing across the aisle / asleep at the window, forearm-on-sill window arms with
//                        flat hands, sun parallelograms on the seats, rounded seat tops + chrome bar, lunch pails, towels.
//   road3 o.plume (default on with a bus): dust behind the bus; hatchAbove3: shovel upright in the spoil heap, the vent pipe
//                        with a 90-degree elbow, shovel marks in the pit walls; catPost wire + staples; skyB without the dark top band.
import { PAL, n, lerp, clamp, mix, shade, rng, pp, ell, g, ink, fine, shape, poly, tube, along, ticks, dots, dashRow, crack, grain, glint, setInk, hand } from "./oldcel.mjs";
import { mkCam, toCam, proj, P3, onScr, pth, h2, cen, vsub, vdot, vnorm, vadd, vcross, face3, card } from "./oldcel3d.mjs";
import * as WA from "./crime-watcher.mjs";
import * as R from "./crime-hk-rooms.mjs";
import { cat as hostCat } from "../channel/someonescrime/hosts.mjs";
export { mkCam };
PAL.ink = "#22140e";   // this episode: a warm sepia-black ink (process-local, like the Watcher's plum)
const PI = Math.PI;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const ramp = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a));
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
  ed: { shirt: "#f4f1e6", shirtS: "#c9c6d6", slacks: "#6b5a46", skin: "#edb48e", skinS: "#b9774f", hair: "#c9c4bc", glass: "#3a2a22" },
  boy: { a: "#3f5e9a", b: "#f0e2c0", c: "#d9683a", jeans: "#3e5a8c", hair: "#6a4022" },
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
    lift: { C: [0.55, 0.8, 2.56], T: [-0.1, 1.45, 3.9], f3: 540 },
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
  const B = o.at || batteryAt(i, f), hx = 0.15, hy = 0.11, hz = 0.09, b = rbox(K, sh, B.c, B.yaw, B.roll, hx, hy, hz, i ? "#2c3a34" : "#3a3434", 26000 + i * 20, { w: 2.6 });
  let s = b.svg; const top = vadd(B.c, b.ay, hy);
  // fix 7: a falling battery gets a motion smear (streaks up from its corners, a ghost) + a dirt curtain behind; a landed one a dust puff + a dent ring
  if (B.fall) { const gh = rbox(K, sh, vadd(B.c, [0, 1, 0], 0.16), B.yaw, B.roll, hx, hy, hz, "#3a3434", 26090 + i, { w: 0.01 }).svg; s = `<g opacity="0.3">${gh}</g>` + s; for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]]) { const p = vadd(vadd(B.c, b.ax, dx * hx), b.az, dz * hz); s = ink3(K, [p, vadd(p, [0, 1, 0], 0.45 + 0.1 * h2(i, dx, dz))], { w: clamp(pxAt(K, p) * 0.05, 2, 30), col: "#e8dcc0", op: 0.28, taper: 0.9 }) + s; } for (let k = 0; k < 40; k++) { const p = [B.c[0] + (h2(k, 3) - 0.5) * 0.5, B.c[1] + 0.3 + h2(k, 4) * 0.9, B.c[2] + 0.12 + (h2(k, 5) - 0.5) * 0.3]; s = ink3(K, [p, vadd(p, [0, 1, 0], 0.06 + 0.1 * h2(k, 6))], { w: clamp(pxAt(K, p) * 0.012, 1, 6), col: "#7a5a3a", op: 0.7, taper: 0.4 }) + s; } }
  if (B.land) { const fl = [B.c[0], B.c[1] - hy + 0.005, B.c[2]], R = (r, n2) => Array.from({ length: 20 }, (_, k) => { const u = k / 20 * 2 * PI, rr = r * (1 + 0.2 * h2(i, k, n2)); return [fl[0] + Math.cos(u) * rr, fl[1], fl[2] + Math.sin(u) * rr * 0.8]; }); s = shape(R(0.34, 1).map((q) => proj(K, q)), "#8a6a48", { line: false }).replace("/>", ' opacity="0.55"/>') + ink3(K, R(0.22, 2).concat([R(0.22, 2)[0]]), { w: clamp(pxAt(K, fl) * 0.01, 1, 5), col: "#2a1e16", op: 0.7 }) + s; for (let k = 0; k < 14; k++) { const u = k / 14 * 2 * PI, p = [fl[0] + Math.cos(u) * 0.24, fl[1] + 0.02, fl[2] + Math.sin(u) * 0.2]; s += ink3(K, [p, [p[0] + Math.cos(u) * 0.12, p[1] + 0.08 + 0.06 * h2(k, 9), p[2] + Math.sin(u) * 0.1]], { w: clamp(pxAt(K, p) * 0.012, 1, 5), col: "#b89a70", op: 0.6, taper: 0.6 }); } }
  for (const sd of [-1, 1]) { const p = vadd(top, b.ax, sd * 0.09), q = vadd(p, b.ay, 0.04); s += tube3(K, [p, q], [0.02, 0.018], sd < 0 ? "#b8402a" : "#c9b07a", { seed: 26005 + i * 20 + sd, w: 2 }); }
  s += ink3(K, [vadd(vadd(top, b.ax, -0.09), b.ay, 0.05), vadd(vadd(vadd(top, b.ax, -0.04), b.ay, 0.16), b.az, 0.06), vadd(vadd(vadd(top, b.ax, -0.2), b.ay, 0.1), b.az, 0.12), vadd(vadd(vadd(top, b.ax, -0.3), b.ay, 0.02), b.az, 0.1)], { w: clamp(pxAt(K, top) * 0.02, 1.4, 7), col: "#8a7a5a" });   // the rope carry handle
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
  const dn = o.dent, top = (u, v) => [lerp(x0, x1, u), y0 + h + bul * Math.sin(PI * u) * Math.sin(PI * v) + tilt * (v - 0.5) - 0.01 * Math.sin(u * 9 + seed) - (dn ? 0.06 * Math.exp(-(((lerp(x0, x1, u) - dn[0]) / 0.22) ** 2 + ((lerp(z0, z1, v) - dn[1]) / 0.3) ** 2)) : 0), lerp(z0, z1, v)];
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
  // r1 (glitch B1): a body under every bust. o.body "sit" = sitting on the floor / a mattress (design y 0 = the seat; the
  // tummy + hips + pants down to y 200; front view: knees up in front of the chest, shins, shoes, both arms round the
  // knees; back view: the hips + the shoes at the sides). o.torso = px: the shirt simply runs on down (fan crowd, frame cut).
  const pc = T(o.pants || ["#3e5a8c", "#8a6a3a", "#5a4a6a", "#4a6a4a"][sd0 % 4]), shoe = T("#e8e2d4"), skT = T(skin);
  if (o.torso) s += shape(pp(-sw, 0, sw, 0, sw * 1.04, o.torso, -sw * 1.04, o.torso), T(shirt), { seed: seed + 90, w: 3.6 });
  if (o.body === "sit") { s += shape(pp(-sw * 0.98, 0, sw * 0.98, 0, sw * 1.02, 110, -sw * 1.02, 110), T(shirt), { seed: seed + 91, w: 3.4 }) + shape(pp(-sw * 1.05, 100, sw * 1.05, 100, sw * 1.2, 200, -sw * 1.2, 200), pc, { seed: seed + 92, w: 3.4 });
    if (!face) for (const sd of [-1, 1]) s += shape(pp(sd * sw * 1.05, 150, sd * (sw + 90), 160, sd * (sw + 100), 205, sd * sw * 1.0, 205), shoe, { seed: seed + 93 + sd, w: 2.6 }); }
  // shoulders + chest (the under-light warms the chest + the underside of the chin)
  s += shape(pp(-sw, 30, -sw * 1.02, -80, -sw * 0.86, -140, -40, -170, 40, -170, sw * 0.86, -140, sw * 1.02, -80, sw, 30), T(shirt), { seed, jit: 2, w: 3.6 });
  if (o.stripe) { const id = uid("ks"); s += `<clipPath id="${id}"><path d="M${-sw},30L${-sw * 1.02},-80L${-sw * 0.86},-140L-40,-170L40,-170L${sw * 0.86},-140L${sw * 1.02},-80L${sw},30Z"/></clipPath><g clip-path="url(#${id})">` + Array.from({ length: 6 }, (_, k) => `<path d="M${-sw * 1.1},${-160 + k * 36}L${sw * 1.1},${-156 + k * 36}L${sw * 1.1},${-142 + k * 36}L${-sw * 1.1},${-146 + k * 36}Z" fill="${T(o.stripe)}"/>`).join("") + `</g>` + shape(pp(-sw, 30, -sw * 1.02, -80, -sw * 0.86, -140, -40, -170, 40, -170, sw * 0.86, -140, sw * 1.02, -80, sw, 30), "none", { seed, jit: 2, w: 3.6 }).replace(/<path d="[^"]*" fill="none"\/>/, ""); }
  if (under > 0.05 && face) s += shape(pp(-sw * 0.9, 30, -sw * 0.8, -60, -30, -110, 30, -110, sw * 0.8, -60, sw * 0.9, 30), U(shirt, 1.2), { line: false }).replace("/>", ` opacity="${n(clamp(under))}"/>`);
  s += fine(pp(-60, -120, -40, -60), { seed: seed + 1 }) + fine(pp(50, -130, 36, -70), { seed: seed + 2 });
  const neck = shape(pp(-30, -150, 30, -150, 28, -200, -28, -200), face ? U(skinS, 0.6) : T(skinS), { seed: seed + 3, w: 2.6 }); s += neck;   // neck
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
      const em = o.eyes || (sleep > 0.5 ? "closed" : "open");
      if (em === "closed") h += ink(pp(sd * ex - 18, ey + 2, sd * ex, ey + 9, sd * ex + 18, ey + 2), { w: 4.4, seed: seed + 30 + sd });
      else if (em === "arc") h += ink(pp(sd * ex - 19, ey + 6, sd * ex, ey - 10, sd * ex + 19, ey + 6), { w: 4.8, seed: seed + 30 + sd, taper: 0.25 }) + fine(pp(sd * ex - 14, ey + 18, sd * ex, ey + 22, sd * ex + 14, ey + 18), { seed: seed + 31 + sd, w: 1.8 });
      else if (em === "squint") h += ink(pp(sd * ex - 19, ey, sd * ex, ey - 3, sd * ex + 19, ey + 1), { w: 5, seed: seed + 30 + sd, taper: 0.3 }) + fine(pp(sd * ex + sd * 20, ey - 4, sd * ex + sd * 28, ey - 10), { seed: seed + 31 + sd, w: 1.8 }) + fine(pp(sd * ex + sd * 20, ey + 3, sd * ex + sd * 28, ey + 8), { seed: seed + 33 + sd, w: 1.8 });
      else if (em === "half") h += shape(pp(sd * ex - 18, ey + 2, sd * ex + 18, ey + 2, sd * ex + 12, ey + 14, sd * ex - 12, ey + 14), T("#f6f0e6"), { seed: seed + 30 + sd, w: 2 }) + `<circle cx="${n(sd * ex + lk[0] * 6)}" cy="${n(ey + 8)}" r="6" fill="${PAL.ink}"/>` + ink(pp(sd * ex - 20, ey + 2, sd * ex, ey - 1, sd * ex + 20, ey + 2), { w: 5.4, seed: seed + 32 + sd, taper: 0.2 });
      else { h += shape(ell(sd * ex, ey, 19, 22, 12), T("#f6f0e6"), { seed: seed + 30 + sd, w: 3 }) + `<circle cx="${n(sd * ex + lk[0] * 8)}" cy="${n(ey + lk[1] * 9)}" r="9.5" fill="${PAL.ink}"/>` + (under > 0.2 ? `<circle cx="${n(sd * ex + lk[0] * 8 + 3)}" cy="${n(ey + lk[1] * 9 + 5)}" r="3.2" fill="#fff8e0"/>` : `<circle cx="${n(sd * ex + lk[0] * 8 - 3)}" cy="${n(ey + lk[1] * 9 - 4)}" r="3" fill="#ffffff"/>`) + ink(pp(sd * ex - 21, ey - 6, sd * ex, ey - 22, sd * ex + 21, ey - 6), { w: 3.4, seed: seed + 32 + sd, taper: 0.3 }); }
      h += ink(pp(sd * ex * 0.4, ey - 34 - (o.worry ? 6 : 0) * 1, sd * ex, ey - 40 + (o.worry ? -4 : 0), sd * ex * 1.5, ey - 34 + (o.worry ? 8 : 0)), { w: 4, col: T(mix(hair, PAL.ink, 0.4)), seed: seed + 34 + sd, taper: 0.35 });
    }
    h += shape(pp(-6, ey + 14, -12, ey + 34, 0, ey + 38, 12, ey + 34, 6, ey + 14), U(mix(skin, "#ffffff", 0.2), 0.9), { seed: seed + 36, w: 2.2 });
    if (under > 0.2) h += shape(pp(-10, ey + 12, 10, ey + 12, 6, ey - 20, -6, ey - 20), T(skinS), { line: false }).replace("/>", ' opacity="0.5"/>');   // the nose shadow cast upward
    const my = hy + 58 - up * 30;
    if (mouth === "o") h += shape(ell(0, my, 9, 11, 8), T(PAL.mouth), { seed: seed + 38, w: 2.4 });
    else if (mouth === "laugh") h += shape(pp(-26, my - 6, 0, my - 9, 26, my - 6, 18, my + 14, 0, my + 22, -18, my + 14), T(PAL.mouth), { seed: seed + 38, w: 2.6 }) + shape(pp(-20, my - 5, 20, my - 5, 16, my + 2, -16, my + 2), T("#fff8ec"), { line: false }) + shape(ell(0, my + 13, 10, 5, 8), T("#e06a6a"), { line: false });
    else if (mouth === "talk") h += shape(ell(8, my, 11, 7, 8), T(PAL.mouth), { seed: seed + 38, w: 2.4 });
    else if (mouth === "smile") h += ink(pp(-18, my - 4, -8, my + 5, 8, my + 5, 18, my - 4), { w: 3.4, seed: seed + 38 });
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
  if (o.headOnly) return neck + g(h, { r: tilt, px: 0, py: -150, x: 0, y: -150 });
  s += g(h, { r: tilt, px: 0, py: -150, x: 0, y: -150 });
  if (o.body === "sit" && face) {   // knees up in front of the chest, shins down to the shoes, the arms wrapped round the knees
    for (const sd of [-1, 1]) s += tube(pp(sd * 58, -20, sd * 62, 90, sd * 64, 176), [96, 88, 80], pc, { seed: seed + 95 + sd, w: 3.2 }) + shape(ell(sd * 58, -24, 54, 46, 12), pc, { seed: seed + 97 + sd, w: 3.2 }) + shape(pp(sd * 64 - 52, 170, sd * 64 + 58, 172, sd * 64 + 62, 212, sd * 64 - 56, 212), shoe, { seed: seed + 99 + sd, w: 2.6 });
    for (const sd of [-1, 1]) s += tube([[sd * sw * 0.92, -110], [sd * (sw + 22), -30], [sd * 40, 30]], [52, 46, 40], skT, { seed: seed + 101 + sd, w: 3 }) + tube([[sd * sw * 0.92, -118], [sd * (sw + 16), -72]], [60, 56], T(shirt), { seed: seed + 103 + sd, w: 3 }) + mitt(sd * 30, 36, sd * -100, 44, skT, { kind: "grip", seed: seed + 105 + sd, side: sd });
  } else if (o.arms) s += bustArms(o.arms, { skin: T(skin), shirt: T(shirt), seed, sleeve: o.sleeve });
  return s;
}
// arms for a kid bust (0,0 = the bottom of the chest): short sleeves, forearms with real width, hands that do something
function bustArms(kind, o = {}) {
  const { skin, shirt, seed = 1 } = o, sl = (a, b) => tube([a, lerp3(a.concat(0), b.concat(0), 0.4).slice(0, 2)], [62, 58], shirt, { seed: seed + 70, w: 3 }); let s = "";
  if (kind === "bar") { s += shape(pp(-200, 34, 200, 34, 200, 62, -200, 62), "#c8ccd4", { seed: seed + 71, w: 2.6 }); for (const sd of [-1, 1]) { const a = [sd * 104, -120], e = [sd * 118, -10], hnd = [sd * 64, 40]; s += tube([a, e, hnd], [52, 46, 38], skin, { seed: seed + 72 + sd, w: 3 }) + sl(a, e) + mitt(hnd[0], hnd[1] + 10, 180 + sd * 10, 44, skin, { kind: "grip", seed: seed + 74 + sd, side: -sd }); } }
  else if (kind === "fold") { s += shape(pp(-210, -120, 210, -120, 210, 30, -210, 30), mix("#4a6a4a", "#000000", 0.1), { seed: seed + 71, w: 3 }); for (const sd of [-1, 1]) { const a = [sd * 104, -120], e = [sd * 170, -100], hnd = [-sd * 30, -118]; s += tube([a, e], [52, 48], skin, { seed: seed + 72 + sd, w: 3 }) + sl(a, e) + tube([e, [sd * 60, -112], hnd], [48, 44, 40], skin, { seed: seed + 76 + sd, w: 3 }) + mitt(hnd[0], hnd[1], sd * 90, 40, skin, { kind: "fist", seed: seed + 78 + sd }); } }
  else if (kind === "hug") { s += shape(ell(-40, -20, 70, 80, 12), mix(shirt, "#3e5a8c", 0.6), { seed: seed + 71, w: 3 }) + shape(ell(50, -24, 70, 80, 12), mix(shirt, "#3e5a8c", 0.6), { seed: seed + 79, w: 3 }); for (const sd of [-1, 1]) { const a = [sd * 104, -120], e = [sd * 140, -40], hnd = [-sd * 20, -50]; s += tube([a, e, hnd], [52, 48, 40], skin, { seed: seed + 72 + sd, w: 3 }) + sl(a, e) + mitt(hnd[0], hnd[1], sd * 95, 40, skin, { kind: "grip", seed: seed + 74 + sd }); } }
  else if (kind === "lap") { for (const sd of [-1, 1]) { const a = [sd * 104, -120], e = [sd * 120, -20], hnd = [sd * 50, 20]; s += tube([a, e, hnd], [52, 48, 40], skin, { seed: seed + 72 + sd, w: 3 }) + sl(a, e) + mitt(hnd[0], hnd[1], 180 - sd * 60, 40, skin, { kind: "open", seed: seed + 74 + sd }); } }
  return s;
}
// A CHILD, full figure (cast sheet + any child near the camera): o.k 0..7 picks one of eight 1976 kids (hair, skin, clothes),
// o.expr "laugh"|"talk"|"sleep"|"squint"|"afraid"|"plain", o.hgt metres (default per kid). Feet at 0,0; 1 m = 1000 px.
export const KIDS = [
  { hs: "short", hair: "#6a4022", skinI: 0, top: "ringer", shirt: "#f2efe2", ring: "#c9533f", pants: "cord", pantsC: "#8a6a3a", socks: true, hgt: 1.28 },
  { hs: "curly", hair: "#1e1612", skinI: 2, top: "stripe", shirt: "#e6b13a", stripe: "#5f8fb8", pants: "shorts", pantsC: "#3e5a8c", socks: true, hgt: 1.2 },
  { hs: "long", hair: "#d2a35a", skinI: 0, top: "tee", shirt: "#7aa65a", pants: "overalls", pantsC: "#4a6a9a", hgt: 1.25 },
  { hs: "bob", hair: "#3a2418", skinI: 1, top: "ringer", shirt: "#e6b13a", ring: "#7a3a20", pants: "shorts", pantsC: "#8a6a3a", socks: true, hgt: 1.12 },
  { hs: "short", hair: "#a8743a", skinI: 0, top: "stripe", shirt: "#f2efe2", stripe: "#7aa65a", pants: "jeans", pantsC: "#3e5a8c", hgt: 1.34 },
  { hs: "pig", hair: "#2a1a14", skinI: 2, top: "tee", shirt: "#8a6ab0", pants: "shorts", pantsC: "#c9533f", socks: true, hgt: 1.05 },
  { hs: "curly", hair: "#4a2a1a", skinI: 1, top: "tee", shirt: "#d98a3a", pants: "overalls", pantsC: "#7a5a3a", hgt: 1.16 },
  { hs: "bob", hair: "#7a4a26", skinI: 0, top: "ringer", shirt: "#5f8fb8", ring: "#f2efe2", pants: "cord", pantsC: "#6a7a4a", socks: true, hgt: 1.22 },
];
export const EXPR = { laugh: { eyes: "arc", mouth: "laugh" }, talk: { eyes: "open", mouth: "talk", look: [-0.9, 0] }, sleep: { eyes: "closed", mouth: "line" }, squint: { eyes: "squint", mouth: "line" }, afraid: { eyes: "open", mouth: "o", look: [0, -1], worry: 1 }, plain: { eyes: "open", mouth: "smile" } };
export function kidFig(o = {}) {
  const K_ = KIDS[(o.k ?? 0) % KIDS.length], hgt = o.hgt ?? K_.hgt, sc = hgt / 1.2, dk = o.dk || 0, T = (c) => mix(c, BUS.dark, dk), skin = BUS.skin[K_.skinI];
  const E = EXPR[o.expr || "plain"], head = kidBust({ headOnly: true, face: !o.back, hs: K_.hs, hair: K_.hair, skinI: K_.skinI, seed: 40 + (o.k ?? 0), shirt: K_.shirt, dk, ...E, ...(o.face || {}) });
  const hipY = -560, shY = -880, legs = o.legs || [{ hip: [-46, hipY], knee: [-50, -290], foot: [-54, 0], dir: -1 }, { hip: [46, hipY], knee: [50, -290], foot: [56, 0] }];
  const shorts = K_.pants === "shorts" || K_.pants === "cord";
  let s = fig({ seed: 36000 + (o.k ?? 0) * 40, dk, shirt: K_.shirt, stripes: K_.top === "stripe" ? [K_.stripe, K_.shirt] : null, ringer: K_.top === "ringer" ? K_.ring : null, pants: shorts ? skin : K_.pantsC, skin, shoe: "#e8e2d4", sh: [-96, shY, 96, shY], hip: [-78, hipY, 78, hipY], armW: 46, legW: 58, handK: 1.0, legs, head: "", back: o.back,
    arms: o.arms || [{ s: [-96, shY + 10], e: [-118, -700], h: [-124, -540], ha: 180 }, { s: [96, shY + 10], e: [118, -700], h: [124, -540], ha: 180 }] });
  // shorts / cords over the legs, tube socks, overalls bib
  if (shorts) s = s.replace(/^/, "") + shape(pp(-84, hipY - 20, 84, hipY - 20, 96, -400, 8, -390, 0, -440, -8, -390, -96, -400), T(K_.pantsC), { seed: 36300 + (o.k ?? 0), w: 3 }) + (K_.pants === "cord" ? [0, 1, 2, 3, 4, 5].map((k) => fine(pp(-80 + k * 32, hipY, -82 + k * 32, -405), { seed: 36310 + k, w: 1.4 })).join("") : "");
  // r3 (Sol B2): the tube socks follow each shin (foot -> knee), so sock + shoe stay on the ankle whatever the leg does
  if (K_.socks) legs.forEach((L, i) => { const F = [L.foot[0], L.foot[1] - 30], v = [L.knee[0] - F[0], L.knee[1] - F[1]], l = Math.hypot(...v) || 1, ux = v[0] / l, uy = v[1] / l, nx = -uy * 29, ny = ux * 29, P = (a) => [F[0] + ux * a, F[1] + uy * a];
    s += poly([[P(10)[0] - nx, P(10)[1] - ny], [P(10)[0] + nx, P(10)[1] + ny], [P(Math.min(190, l - 20))[0] + nx, P(Math.min(190, l - 20))[1] + ny], [P(Math.min(190, l - 20))[0] - nx, P(Math.min(190, l - 20))[1] - ny]], T("#f4f1e6"), { seed: 36320 + i, w: 2.4 }) + ink([[P(150)[0] - nx, P(150)[1] - ny], [P(150)[0] + nx, P(150)[1] + ny]], { w: 7, col: T("#c9533f") }) + ink([[P(168)[0] - nx, P(168)[1] - ny], [P(168)[0] + nx, P(168)[1] + ny]], { w: 7, col: T("#3e5a8c") }); });
  if (K_.pants === "overalls") s += poly(pp(-70, shY + 70, 70, shY + 70, 78, hipY + 10, -78, hipY + 10), T(K_.pantsC), { seed: 36330, w: 3 }) + ink(pp(-60, shY + 74, -84, shY + 2), { w: 14, col: T(K_.pantsC) }) + ink(pp(60, shY + 74, 84, shY + 2), { w: 14, col: T(K_.pantsC) }) + shape(ell(-56, shY + 80, 8, 8, 6), "#d8d0b0", { w: 1.6 }) + shape(ell(56, shY + 80, 8, 8, 6), "#d8d0b0", { w: 1.6 }) + poly(pp(-30, shY + 110, 30, shY + 110, 28, shY + 170, -28, shY + 170), T(mix(K_.pantsC, "#000000", 0.1)), { seed: 36331, w: 2 });
  if (K_.top === "ringer") s += ink(pp(-52, shY - 18, 0, shY + 22, 52, shY - 18), { w: 14, col: T(K_.ring), taper: 0.05 });
  s += g(head, { x: 0, y: shY + 150, sx: 0.98 });
  return g(s, { sx: sc, sy: sc });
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
    { pos: [-0.9, 0.3, 2.45], face: true, up: 0.9, under: 0.9, look: [0.5, -0.9], seed: 3, sc: 1.0 }, { pos: [-0.88, 0.3, 3.15], face: true, up: 0.9, under: 0.75, look: [0.4, -1], seed: 6, sc: 0.95 },
    { pos: [-0.78, 0.3, 3.85], face: true, up: 0.9, under: 0.6, look: [0.3, -1], seed: 1, sc: 0.9 }, { pos: [-0.85, 0.3, 4.6], face: true, up: 0.9, under: 0.4, look: [0.2, -1], seed: 9, sc: 1.05 },
    { pos: [-0.3, 0.3, 3.45], face: true, up: 0.9, under: 0.8, look: [0, -1], seed: 4, sc: 0.85, mouth: "o" }, { pos: [0.3, 0.3, 3.7], face: true, up: 0.9, under: 0.7, look: [-0.3, -1], seed: 11, sc: 0.95 },
    { pos: [0.85, 0.3, 3.1], face: true, up: 0.9, under: 0.6, look: [-0.5, -0.9], seed: 7, sc: 1.0 }, { pos: [0.92, 0.3, 4.3], face: true, up: 0.9, under: 0.45, look: [-0.4, -1], seed: 14, sc: 1.1 },
    { pos: [-0.15, 0.3, 4.6], face: true, up: 0.9, under: 0.35, look: [0.1, -1], seed: 2, sc: 1.0 }, { pos: [0.45, 0.3, 5.3], face: true, up: 0.9, under: 0.25, look: [-0.1, -1], seed: 8, sc: 1.05 },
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
  // calm 2 (round 2): every eye closed or half shut, three pairs with a head on a shoulder, arms + hands that rest
  rest: [
    { pos: [-0.92, 0.3, 3.15], face: true, eyes: "closed", tilt: 24, seed: 1, arms: "lap" }, { pos: [-0.62, 0.3, 3.22], face: true, eyes: "closed", tilt: 6, seed: 3 },
    { pos: [0.48, 0.3, 3.4], face: true, eyes: "closed", tilt: -6, seed: 9 }, { pos: [0.76, 0.3, 3.36], face: true, eyes: "closed", tilt: -26, seed: 12, arms: "hug" },
    { pos: [-0.9, 0.3, 4.4], face: true, eyes: "half", tilt: 20, seed: 7, arms: "hug" }, { pos: [-0.6, 0.3, 4.46], face: true, eyes: "closed", tilt: 5, seed: 5 },
    { pos: [0.85, 0.3, 4.6], face: true, eyes: "closed", tilt: -14, seed: 14, arms: "lap" }, { pos: [0.45, 0.3, 2.7], face: true, eyes: "half", seed: 11 }, { pos: [0.9, 0.3, 2.9], face: false, seed: 8 },
  ],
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
      // the kink: a 10 x 10 cm post bent into a shallow "<" at 1.3 m, pale fresh wood in the break, long splinters, its foot skidded 5 cm
      const kx = x + 0.21 * split * (x < 0 ? 1 : -1), fx = x + 0.07 * split * (x < 0 ? 1 : -1), ky = 1.3;   // r3 (Sol 42): a clear kink
      let f2 = obox(K, sh, [fx - 0.05, 0, z - 0.05], [0.1, 0, 0], [kx - fx, ky, 0], [0, 0, 0.1], BUS.post, 30400, { w: 2.4 }) + obox(K, sh, [kx - 0.05, ky, z - 0.05], [0.1, 0, 0], [x - kx, top - ky, 0], [0, 0, 0.1], BUS.post, 30401, { w: 2.4 });
      const fz2 = K.C[2] < z ? z - 0.052 : z + 0.052, brk = P3(K, [[kx - 0.06, ky - 0.05, fz2], [kx + 0.06, ky - 0.03, fz2], [kx + 0.03, ky + 0.02, fz2], [kx + 0.07, ky + 0.06, fz2], [kx - 0.05, ky + 0.05, fz2], [kx - 0.02, ky, fz2]]);
      if (brk) f2 += shape(brk, "#ebcb8e", { seed: 30410, w: 2 });
      for (let k = 0; k < 9; k++) { const a = (h2(k, 1, 91) - 0.5) * 2.4 + (k % 2 ? 0 : PI), L = 0.1 + 0.12 * h2(k, 2, 91), p = [kx + 0.03 * (h2(k, 3, 91) - 0.5), ky + 0.04 * (h2(k, 4, 91) - 0.5), fz2], q = [p[0] + Math.cos(a) * L * 0.5, p[1] + Math.sin(a) * L, p[2] + (fz2 > z ? 1 : -1) * 0.02]; f2 += ink3(K, [p, q], { w: clamp(pxAt(K, p) * 0.012, 1.2, 7), col: "#ebcb8e", taper: 0.7 }) + ink3(K, [p, q].map((v) => [v[0] + 0.004, v[1] - 0.004, v[2]]), { w: clamp(pxAt(K, p) * 0.004, 0.6, 2), col: "#6a4426", op: 0.7, taper: 0.7 }); }
      f2 += ink3(K, [[x, 0.003, z + 0.07], [fx + 0.01, 0.003, z + 0.07]], { w: clamp(pxAt(K, [x, 0, z]) * 0.012, 1.4, 6), col: "#d8c49a", op: 0.9 }) + halo(...(proj(K, [kx, ky, z]) || [-999, -999]), clamp(pxAt(K, [kx, ky, z]) * 0.25, 20, 200), "#e8d0a0", 0.12 * split, 30420);
      S.add([x, 1, z], f2, 0);
      if (split > 0.3) S.add([x, 0.02, z], R.dustFall(K, o.t || 0, [x, top * 0.6, z], { amt: (split - 0.3) * 1.4, len: top * 0.6, N: 8, seed: 30500, col: "#e8c890", reach: 0.2 }), -0.2);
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
  if (bow < 0.12) return ""; let s = ""; const zc = TK.bowZ, cy = (x, z) => ceilY(x, z, bow) - 0.012, W = (p, k, a, b) => clamp(pxAt(K, p) * k, a, b);
  // the corrugation lines themselves bend down + bunch toward the sag
  for (let k = -9; k <= 9; k++) { const z = zc + Math.sign(k) * (Math.abs(k) / 9) ** 1.35 * 1.7, pts = []; for (let i = 0; i <= 16; i++) { const x = -1.2 + i * 0.15; pts.push([x, cy(x, z) - 0.002, z]); } s += ink3(K, pts, { w: W(pts[8], 0.008, 1, 4), col: "#2a1e16", op: 0.7, taper: 0.05 }); }
  // 2-3 sharp V creases: a hard highlight edge + a hard shadow edge side by side
  for (const [x0, z0, ang, L] of [[-0.45, zc - 0.3, 0.35, 1.4], [0.35, zc + 0.1, -0.5, 1.2], [-0.1, zc + 0.6, 0.1, 1.0]]) { const A = [], Bv = []; for (let i = 0; i <= 6; i++) { const u = i / 6 - 0.5, vv = Math.abs(u) * 0.6, x = x0 + Math.cos(ang) * u * L - Math.sin(ang) * vv * L * 0.3, z = z0 + Math.sin(ang) * u * L + Math.cos(ang) * vv * L * 0.3; A.push([x, cy(x, z) - 0.006, z]); Bv.push([x + 0.035, cy(x + 0.035, z + 0.03) - 0.006, z + 0.03]); }
    s += ink3(K, A, { w: W(A[3], 0.06, 4, 26), col: "#d9c9a6", op: 1, taper: 0.25 }) + ink3(K, Bv, { w: W(A[3], 0.06, 4, 26), col: "#2a1e16", op: 1, taper: 0.25 }); }
  // a popped seam (6 cm gap) with soil squeezing out + 3 trickles; popped rivet holes with dribbles; rust along the seams
  const zs = zc + 0.3, sm = []; for (let i = 0; i <= 14; i++) { const x = -0.9 + i * 0.12; sm.push([x, cy(x, zs) - 0.004, zs]); }
  s += ink3(K, sm.map((p) => [p[0], p[1] + 0.004, p[2] - 0.05]), { w: W(sm[7], 0.08, 4, 30), col: "#9a5a2c", op: 0.35, taper: 0.2 }) + ink3(K, sm, { w: W(sm[7], 0.06, 3, 22), col: "#140a06", taper: 0.15 }) + ink3(K, sm.slice(3, 12), { w: W(sm[7], 0.035, 2, 12), col: "#6a4426", taper: 0.3 });
  for (const xi of [4, 7, 10]) s += R.dustFall(K, t, sm[xi], { amt: 0.9 * bow, len: sm[xi][1] - 0.3, N: 14, seed: 61000 + xi, col: "#8a5a34", reach: 0.04, spread: 0.02 });
  for (let k = 0; k < 5; k++) { const x = -0.7 + 0.35 * k + 0.05 * h2(k, 1, 62), z = zc - 0.6 + 0.3 * h2(k, 2, 62), p = [x, cy(x, z) - 0.006, z], q = proj(K, p); if (!q) continue; const r = W(p, 0.012, 1.5, 6); s += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(r)}" fill="#0e0604"/>` + ink3(K, [p, [x, p[1] - 0.08, z], [x + 0.005, p[1] - 0.15, z]], { w: W(p, 0.008, 1, 4), col: "#7a4e2a", taper: 0.6 }); }
  return s;
}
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
    // r2 (Sol 45): o.settle 0..1, the rest arrives: breathing slows (one bigger exhale), tilted heads sink further, and
    // the second kid of the first pair comes to rest on her neighbour's shoulder
    // r3: the first pair starts upright + apart, eyes open; between 30 and 80 % she lets her head sink onto his shoulder, then her eyes close
    const st = o.settle, sF = st == null ? 1 : st, rest = ease(ramp(sF, 0.3, 0.8)), tl = st == null ? k.tilt || 0 : i < 2 ? (i === 1 ? -30 * rest : 8 * rest) : (k.tilt || 0) * lerp(0.35, 1, ease(sF)), lean = st == null || i !== 1 ? 0 : -0.12 * rest;
    if (st != null && i < 2) k = { ...k, sleep: rest > 0.85 ? 1 : 0, eyes: rest > 0.85 ? undefined : "half" };
    const head = vadd(k.pos, [0, 0.3 * (k.sc || 1), 0]), L = cardLight(K, Ls, head), br = st == null ? 0.015 * Math.sin(t * 1.3 + i) : 0.02 * Math.sin(t * lerp(1.6, 0.9, sF) + i) - 0.02 * Math.exp(-(((sF - 0.15) / 0.08) ** 2));   // breathing
    const mpp = 0.00118 * (k.sc || 1); cardAt(S, K, vadd(k.pos, [lean, br + 262 * mpp, 0]), mpp, () => kidBust({ ...k, body: k.body ?? "sit", face: k.face, look: k.look, under: (k.under ?? 0) * (1 - 0.2 * (o.flick || 0)), dk: Math.max(L.dk * 0.85, k.dk || 0), seed: k.seed, sleep: k.sleep, tilt: tl, mouth: k.mouth, sweat: o.sweat ?? 1, dust: k.dust ?? (o.dust > 0.5 ? 1 : 0), hs: k.hs, worry: 1, shirt: k.shirt, stripe: k.stripe, up: k.up || 0 }), -0.05, { ay: -262, minZ: 0.3, blur: k.blur });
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
  if (o.vent !== false) truckVent(K, Ls, S, o, t);
  // mattresses: two columns + the odd one across, or the tower under the hatch
  const mats = [[-1.22, -0.2, 1.55, 3.45, 1], [-1.22, -0.22, 3.5, 5.4, 2], [-1.2, -0.25, 5.45, 7.4, 3], [0.18, 1.22, 2.5, 4.4, 4], [0.2, 1.22, 4.45, 6.35, 5], [0.15, 1.2, 6.4, 7.45, 6], [-0.15, 0.2, 3.0, 4.9, 7]];
  mats.forEach(([x0, x1, z0, z1, k]) => mattress3(K, Ls, S, x0, x1, z0, z1, k === 7 ? 0.14 : 0.2, 31000 + k * 17, { col: k % 3 === 0 ? "#d8c3b0" : BUS.tick, stripe: k % 3 === 0 ? "#b8646a" : k % 2 ? BUS.tickS : "#6a8a6a", tilt: k === 7 ? 0.02 : 0 }));
  if (o.tower) { const nT = Math.round(1 + (o.tower) * 6); for (let k = 0; k < nT; k++) mattress3(K, Ls, S, -0.5 + 0.05 * Math.sin(k * 2.3), 0.5 + 0.04 * Math.cos(k * 1.7), 0.05 + 0.06 * Math.sin(k * 1.3), 1.95 + 0.05 * Math.cos(k * 2.1), 0.17, 31200 + k * 13, { y: k * 0.18, col: k % 2 ? BUS.tick : "#d8c3b0", stripe: k % 2 ? BUS.tickS : "#b8646a", tilt: 0.02 * Math.sin(k * 3), bias: 0.1 - k * 0.01 }); }
  if (o.ladder) { const l0 = [0.0, 0, 1.9], l1 = [0.0, ceilY(0, 0.95) + 0.6 * o.ladder, 0.95]; for (const sd of [-0.22, 0.22]) S.add([sd, 1.2, 1.4], tube3(K, [vadd(l0, [sd, 0, 0]), vadd(l1, [sd, 0, 0])], [0.025, 0.025], toneB(Ls, "#9a7a52", [sd, 1.2, 1.4], [0, 0, 1]), { seed: 31300 + sd * 10, w: 2.2 }), -0.2); for (let k = 1; k < 9; k++) { const p = lerp3(l0, l1, k / 9); S.add(p, tube3(K, [vadd(p, [-0.22, 0, 0]), vadd(p, [0.22, 0, 0])], [0.018, 0.018], toneB(Ls, "#b08a5a", p, [0, 1, 0]), { seed: 31310 + k, w: 1.8 }), -0.21); } }
  for (const [i, f] of (o.batts || []).entries()) if (f > 0.1) { const b = battery3(K, bsh(Ls), i, f, { at: (o.battsAt || [])[i] }); S.add(b.c, b.svg, -0.3); }
  if (o.stack) for (const [k, m] of o.stack.entries()) mattress3(K, Ls, S, m[0], m[1], m[2], m[3], m[4] ?? 0.11, 31300 + k * 13, { y: m[5] ?? k * 0.11, col: "#e6dcc6", stripe: "#7f8fa6", tilt: 0.01 * Math.sin(k * 2), stains: 1, bias: -k * 0.01, dent: k === o.stack.length - 1 ? o.dent : null });
  truckPeople(K, Ls, S, o, t);
  if (o.floorBeam) { const b = o.floorBeam, P = []; for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI; P.push([b.at[0] + Math.cos(a) * 0.32, 0.006, b.at[2] - 0.95 + Math.sin(a) * 0.9]); } const q = P3(K, P); if (q) S.add([b.at[0], 0, b.at[2] - 1.5], `<path d="${pth(q)}Z" fill="#f2d49a" opacity="0.55"/>` + `<path d="${pth(P3(K, P.map(([x, y, z]) => [b.at[0] + (x - b.at[0]) * 0.55, y, b.at[2] - 0.95 + (z - b.at[2] + 0.95) * 0.6])) || q)}Z" fill="#fff2d0" opacity="0.4"/>` + dotsP(Array.from({ length: 30 }, (_, i) => { const pp_ = [b.at[0] + (h2(i, 1, 63) - 0.5) * 0.5, 0.05 + 0.25 * h2(i, 2, 63), b.at[2] - 0.3 - 1.3 * h2(i, 3, 63) + 0.03 * Math.sin(t * 0.3 + i)], q2 = proj(K, pp_); return q2 ? [q2[0], q2[1], 1.4 + 1.4 * h2(i, 4, 63)] : null; }).filter(Boolean), "#fff4d6", 0.8), 3); }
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
    if (top && bot && o.trickle.stream !== false) { const L = bot[1] - top[1], th = []; for (let i = 0; i <= 14; i++) { const u = i / 14; th.push([lerp(top[0], bot[0], u) + 3 * Math.sin(u * 9 + t * 6) * u, lerp(top[1], bot[1], u)]); }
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
  // r2 (Sol 38): o.dawn 0..1, the time cue: the hairline seam round the closed hatch goes from black to a cold grey daylight
  // (a thin line + a faint glow under it), nothing else changes
  if (o.dawn != null) { const H = TK.hatch, y = ceilY(0, 0.95, bow) - 0.01, Q = [[H.x0, y, H.z0], [H.x1, y, H.z0], [H.x1, y, H.z1], [H.x0, y, H.z1], [H.x0, y, H.z0]], q = Q.map((p) => proj(K, p)).filter(Boolean), dv = clamp(o.dawn);
    if (q.length === 5) { const w = clamp(pxAt(K, Q[0]) * 0.006, 1.2, 5); s += ink(q, { w: w * 5, col: "#fff2c8", op: 0.25 * dv, taper: 0.01 }) + ink(q, { w, col: mix("#140e0a", "#fffbe8", dv), op: 0.95, taper: 0.01 }); }
    // r3 (Sol 38): daylight comes in: a thin sheet of sun through the seam slants down to the floor (a hard bright line where it
    // lands, motes in it); it grows from nothing as the morning comes
    if (dv > 0.05) { const a = ramp(dv, 0.05, 0.8), Pq = P3(K, [[H.x1, y, H.z0], [H.x1, y, H.z1], [H.x1 - 0.7, 0.01, H.z1 + 0.5], [H.x1 - 0.7, 0.01, H.z0 + 0.5]]); if (Pq) s += `<path d="${pth(Pq)}Z" fill="#fff0c0" opacity="${n(0.22 * a)}" style="mix-blend-mode:screen"/>`;
      const fl = P3(K, [[H.x1 - 0.7, 0.012, H.z0 + 0.5], [H.x1 - 0.7, 0.012, H.z1 + 0.5]]); if (fl) s += ink(fl, { w: clamp(pxAt(K, [H.x1, 0, H.z0]) * 0.012, 2, 8), col: "#fff4d0", op: 0.85 * a, taper: 0.1 });
      for (let i = 0; i < 30; i++) { const u = h2(i, 1, 683), v = (h2(i, 2, 683) + t * 0.05) % 1, p3 = [lerp(H.x1, H.x1 - 0.7, v), lerp(y, 0.01, v), lerp(H.z0, H.z1, u) + 0.5 * v], q2 = proj(K, p3); if (q2) s += `<circle cx="${n(q2[0])}" cy="${n(q2[1])}" r="${n(clamp(pxAt(K, p3) * 0.004, 0.8, 3))}" fill="#fff8e0" opacity="${n(0.8 * a)}"/>`; } } }
  return s;
}
// the frame-0 torch: a kid's fist round a red flashlight, the forearm running off the bottom of the frame
function torchHand(K, L, o) {
  const a = proj(K, L.pos), b = proj(K, vadd(L.pos, L.dir, 0.3)); if (!a || !b) return "";
  const k = pxAt(K, L.pos) * 0.00062, ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / PI + 90;
  setInk(clamp(1 / k, 0.3, 5));
  const s = torchArt();
  setInk(1);
  return g(`<g transform="rotate(${n(ang)})">${s}</g>`, { x: a[0], y: a[1], sx: k, sy: k });
}
// the small hand + sweater sleeve gripping the red flashlight (design px: the fist at 0,0, the lens up at y -240, the arm down)
function torchArt(o = {}) {
  const sk = mix(BUS.skin[1], BUS.dark, 0.25), skL = mix(BUS.skin[1], BUS.hot, 0.35);
  let s = o.sleeve === false ? "" : tube(pp(60, 980, 40, 600, 10, 260, 0, 40), [250, 240, 200, 170], "#4a6a9a", { seed: 31700, w: 4 });   // sleeve + forearm (blue sweater)
  s += tube(pp(0, 300, -4, 120, 0, 10), [175, 168, 160], sk, { seed: 31701, w: 4 }) + ink(pp(-60, 250, -70, 60), { w: 14, col: skL, op: 0.6 });
  s += flashlightCard({ on: 1, seed: 31702 }).replace(/^/, "") ;
  s += shape(pp(-92, -10, -96, -120, -60, -160, 60, -160, 96, -120, 92, -10, 40, 30, -40, 30), sk, { seed: 31703, w: 4 });   // the fist wraps the barrel
  for (let i = 0; i < 4; i++) s += ink(pp(-80, -40 - i * 30, -40, -30 - i * 30, 0, -40 - i * 30), { w: 3, seed: 31704 + i }) + shape(ell(-86, -46 - i * 30, 14, 12, 7), mix(sk, "#ffffff", 0.1), { seed: 31710 + i, w: 2.4 });
  s += tube(pp(70, -20, 92, -100, 70, -150), [52, 46, 40], sk, { seed: 31720, w: 3.2 });   // thumb along the barrel
  s += dashRow(pp(-130, 520, 130, 520), { seed: 31721, gap: 14, len: 16, ang: 1.3, col: "#8a5a1a", op: 0.8 });
  return s;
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
    // r3: o.curl 0..1 = the fingers fold toward the palm gradually (foreshortened, knuckles show); o.part "palm" | "fingers"
    // draws only that layer, so another hand or a rail can sit between the palm and the curled fingers (a real grip)
    const cu = clamp(o.curl ?? 0), spread = (kind === "flat" ? 0.35 : 1) * (1 - 0.8 * cu), L = [70, 82, 78, 62].map((v) => v * (1 - 0.62 * cu)), part = o.part || "all";
    if (part !== "fingers") s += shape(T(pp(-50, 0, -58, -55, -50, -100, 50, -100, 58, -55, 50, 0)), skin, { seed, w: 3.2 });
    if (part !== "palm") for (let i = 0; i < 4; i++) { const bx = -36 + i * 24, an = (-14 + i * 9) * spread * PI / 180, ex = bx + Math.sin(an) * L[i], ey = -96 - Math.cos(an) * L[i]; s += tube(T(pp(bx, -86, (bx + ex) / 2, (-96 + ey) / 2, ex, ey)), [26, 24, 20].map((v) => v * k * (1 + 0.25 * cu)), skin, { seed: seed + 1 + i, w: 2.4 }); s += fine(T(pp(bx - 8, (-96 + ey) / 2 - 4, bx, (-96 + ey) / 2, bx + 8, (-96 + ey) / 2 - 4)), { seed: seed + 7 + i, w: 1.6 }); if (cu > 0.3) s += shape(T(ell(ex, ey + 2, 9, 7, 6)), mix(skin, "#ffffff", 0.25 * cu), { line: false }); }
    if (part !== "fingers") s += tube(T(pp(side * 48, -20, side * lerp(82, 66, cu), -50, side * lerp(100, 46, cu), lerp(-84, -92, cu))), [32, 28, 22].map((v) => v * k), skin, { seed: seed + 9, w: 2.6 });
    if (o.back) { for (let i = 0; i < 4; i++) s += shape(T(ell(-36 + i * 24, -92, 9, 6, 6)), mix(skin, "#ffffff", 0.3), { line: false }) + ink(T(pp(-30 + i * 20, -20, -34 + i * 23, -78)), { w: 3 * k, col: skS, op: 0.35, taper: 0.4 }); if (o.nails) for (let i = 0; i < 4; i++) { const bx = -36 + i * 24, an = (-14 + i * 9) * spread * PI / 180; s += shape(T(ell(bx + Math.sin(an) * (L[i] - 8), -96 - Math.cos(an) * (L[i] - 8), 8, 10, 6)), "#f6d8c8", { line: false }); } }
    else s += fine(T(pp(-30, -40, 0, -56, 26, -46)), { seed: seed + 11, w: 1.8 });
  }
  void skS; void line; return s;
}
// a figure from joints. arms: [{ s, e, h, kind, ha, under }] (shoulder, elbow, wrist; ha = hand angle deg). legs: [{ hip, knee, foot }].
export function fig(o) {
  const { seed = 1, dk = 0, li = 0, shirt, shirtS, stripes = null, sleeve = "short", pants, shoe = "#3a2a20", skin, sh = [-120, -1300, 120, -1300], hip = [-100, -820, 100, -820], belly = 0, armW = 66, legW = 92, head = "", headAt = [0, -1420], back = false } = o;
  const T = (c) => mix(mix(c, BUS.dark, dk), BUS.hot, li * 0.3), sS = T(shirtS || shade(shirt, 0.3)); let s = "", front = "";
  for (const L of o.legs || []) { s += tube([L.hip, L.knee, L.foot.map((v, i) => v - (i ? 30 : 0))], [legW * 1.1, legW, legW * 0.85], T(pants), { seed: seed + 3 + L.hip[0], w: 3.4 }) + fine([lerp3(L.hip.concat(0), L.knee.concat(0), 0.6).slice(0, 2), L.knee], { seed: seed + 4, w: 2 }); const q = o.shoeK ?? 1, d = L.dir || 1, dh = o.shoeK ? d : 1; s += shape(pp(L.foot[0] - 50 * q * dh, L.foot[1] - 40 * q, L.foot[0] + 70 * q * d, L.foot[1] - 36 * q, L.foot[0] + 90 * q * d, L.foot[1], L.foot[0] - 54 * q * dh, L.foot[1]), T(shoe), { seed: seed + 6 + L.foot[0], w: 3.2 }); if (o.shoeK) s += ink(pp(L.foot[0] - 30 * q * d, L.foot[1] - 30 * q, L.foot[0] + 60 * q * d, L.foot[1] - 28 * q), { w: 5, col: "#ffffff", op: 0.25 }) + ink(pp(L.foot[0] - 54 * q * d, L.foot[1] - 4, L.foot[0] + 90 * q * d, L.foot[1] - 4), { w: 6, col: "#120c08", op: 0.6 }); }
  const [sx0, sy0, sx1, sy1] = sh, [hx0, hy0, hx1, hy1] = hip, bl = belly * 90;
  const tor = pp(sx0 * 0.55, sy0 - 30, sx0, sy0 + 10, sx0 * 1.05 - bl * 0.3, (sy0 + hy0) / 2, hx0 - bl, hy0 - 60, hx0 * 1.02, hy0 + 30, hx1 * 1.02, hy1 + 30, hx1 + bl, hy1 - 60, sx1 * 1.05 + bl * 0.3, (sy1 + hy1) / 2, sx1, sy1 + 10, sx1 * 0.55, sy1 - 30);
  const armDraw = (A, i) => {
    const W = A.w || armW, m1 = lerp3(A.s.concat(0), A.e.concat(0), 0.5).slice(0, 2), m2 = lerp3(A.e.concat(0), A.h.concat(0), 0.5).slice(0, 2); let a = "";
    a += tube([A.s, m1, A.e, m2, A.h], [W * 1.05, W, W * 0.86, W * 0.76, W * 0.64], T(sleeve === "long" ? shirt : skin), { seed: seed + 20 + i, w: 3.2 });
    if (sleeve === "long") a += tube([A.h, [A.h[0] + (A.h[0] - A.e[0]) * 0.06, A.h[1] + (A.h[1] - A.e[1]) * 0.06]], [W * 0.72, W * 0.72], T(mix(shirt, "#000000", 0.1)), { seed: seed + 26 + i, w: 2.6 });
    else if (sleeve === "short") {   // a rounded sleeve: wider than the arm, a curved hem, a hem stitch line, a fold
      const L = Math.hypot(A.e[0] - A.s[0], A.e[1] - A.s[1]) || 1, ux = (A.e[0] - A.s[0]) / L, uy = (A.e[1] - A.s[1]) / L, nx = -uy, ny = ux, len = L * 0.48, w0 = W * 0.68, w1 = W * 0.64;
      const Pt = (u, v) => [A.s[0] + ux * u + nx * v, A.s[1] + uy * u + ny * v], sl = [Pt(-W * 0.3, -w0 * 0.8), Pt(len * 0.5, -w0 * 1.02), Pt(len, -w1), Pt(len + W * 0.1, -w1 * 0.4), Pt(len + W * 0.12, 0), Pt(len + W * 0.1, w1 * 0.4), Pt(len, w1), Pt(len * 0.5, w0 * 1.02), Pt(-W * 0.3, w0 * 0.8)];
      a += shape(sl, T(shirt), { seed: seed + 24 + i, w: 3.2 });
      if (stripes) { const id = uid("sv"); a += `<clipPath id="${id}"><path d="M${sl.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}Z"/></clipPath><g clip-path="url(#${id})">`; for (let k = 0; k < 4; k++) { const c0 = Pt(len * (0.1 + k * 0.26), 0); a += ink([[c0[0] - nx * W, c0[1] - ny * W], [c0[0] + nx * W, c0[1] + ny * W]], { w: W * 0.2, col: T(stripes[(k * 2) % stripes.length]), taper: 0.02 }); } a += "</g>"; }
      a += ink([Pt(len - W * 0.08, -w1 * 0.92), Pt(len + W * 0.02, 0), Pt(len - W * 0.08, w1 * 0.92)], { w: 1.8, col: sS, op: 0.9, taper: 0.1 }) + fine([Pt(len * 0.3, w0 * 0.5), Pt(len * 0.6, w0 * 0.2)], { seed: seed + 25 + i, w: 1.8 });
      if (o.ringer) a += ink([Pt(len, -w1), Pt(len + W * 0.12, 0), Pt(len, w1)], { w: W * 0.16, col: T(o.ringer), taper: 0.05 });
    }
    a += mitt(A.h[0], A.h[1], A.ha ?? 180, W * (A.hk ?? o.handK ?? 0.86), T(o.handCol || skin), { kind: A.kind || "open", seed: seed + 30 + i * 9, side: A.side ?? (i ? -1 : 1) });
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
    if (e.shut > 0.5) s += ink(pp(sd * ex - 30, ey + 2, sd * ex, ey + 12, sd * ex + 30, ey + 2), { w: 5, seed: seed + 40 + sd });
    else s += shape(ell(sd * ex, ey, 30, 26, 12), T("#f6f0e6"), { seed: seed + 40 + sd, w: 2.6 }) + `<circle cx="${n(sd * ex + look[0] * 10)}" cy="${n(ey + 4 + look[1] * 9)}" r="11" fill="${PAL.ink}"/>` + `<circle cx="${n(sd * ex + look[0] * 10 + 3)}" cy="${n(ey + look[1] * 9 + (under > 0.2 ? 9 : -2))}" r="3.6" fill="#fff8e0"/>`;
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
const ED = { shirt: BUS.ed.shirt, shirtS: BUS.ed.shirtS, pants: BUS.ed.slacks, skin: BUS.ed.skin, belly: 0.9, sh: [-200, -1330, 200, -1330], hip: [-175, -820, 175, -820], armW: 112, legW: 150, handK: 0.84, belt: "#4a3424", headAt: [0, -1490], collar: true, pocket: true };
// ed(o): pose front | back | lift (a mattress overhead, under the sagging roof) | boost (from behind, his hands under the boy's feet, the
// boy's legs going up into the hatch) | seat (driver, from behind: head + shoulders)
export function ed(o = {}) {
  const { pose = "front", dk = 0, li = 0, under = 0, smile = 0.4, look = [0, 0] } = o, back = pose === "back" || pose === "boost" || pose === "drive";
  const legs = [{ hip: [-90, -820], knee: [-100, -420], foot: [-110, 0], dir: -1 }, { hip: [90, -820], knee: [100, -420], foot: [110, 0] }];
  const head = edHead({ under, dk, smile, look, back, sweat: o.sweat });
  if (pose === "lift") {
    const upk = clamp(o.up ?? 1, -0.4, 1), mc = mix(mix("#e6dcc6", BUS.dark, dk), BUS.hot, li * 0.3), mcS = mix(mc, BUS.dark, 0.32), stp = mix("#7f8fa6", BUS.dark, dk), Y0 = lerp(-1250, -2270, upk), TH = 150;   // r2 (Sol 24): o.up 0..1 = from waist height up overhead
    const topY = (x) => Y0 + (Math.abs(x) < 430 ? 0 : 200 * ((Math.abs(x) - 430) / 330) ** 1.6), botY = (x) => topY(x) + (Math.abs(x) < 430 ? TH - 26 : TH);
    const xs = Array.from({ length: 25 }, (_, i) => lerp(-760, 760, i / 24)), top = xs.map((x) => [x, topY(x)]), bot = xs.map((x) => [x, botY(x)]);
    let mat = shape(top.concat(bot.slice().reverse()).map(([x, y], i, a) => [x, y]), mc, { seed: 33100, w: 4.4 });
    mat += shape(bot.concat(bot.slice().reverse().map(([x, y]) => [x * 0.98, y + 46])), mcS, { seed: 33101, w: 3 });   // the underside, sagging
    for (let k = 0; k < 26; k++) { if (k % 3 === 2) continue; const x = lerp(-740, 740, k / 25); mat += ink([[x, topY(x) + 10], [x, botY(x) - 10]], { w: 8, col: stp, op: 0.7, taper: 0.05 }); }
    mat += ink(top.map(([x, y]) => [x, y + 8]), { w: 5, col: mcS, op: 0.9, taper: 0.02 }) + ink(bot.map(([x, y]) => [x, y - 8]), { w: 5, col: mcS, op: 0.9, taper: 0.02 });   // piped edges
    for (let k = 0; k < 6; k++) { const x = -560 + k * 224, y = botY(x) + 24; mat += shape(ell(x, y, 12, 7, 8), mix(stp, PAL.ink, 0.4), { w: 1.6 }) + fine(pp(x - 26, y + 4, x, y - 4, x + 26, y + 4), { seed: 33110 + k, w: 1.6 }); }
    mat += shape(ell(220, botY(220) + 26, 130, 22, 12), BUS.stain, { line: false }).replace("/>", ' opacity="0.45"/>') + shape(ell(-770, (topY(-760) + botY(-760)) / 2, 30, 70, 10), mc, { seed: 33120, w: 3 }) + shape(ell(770, (topY(760) + botY(760)) / 2, 30, 70, 10), mc, { seed: 33121, w: 3 });
    const hyA = Y0 + 310, arms = [{ s: [-200, -1310], e: [lerp(-330, -390, upk), lerp(-1000, -1640, upk)], h: [-410, hyA], ha: 8, kind: "open", side: 1 }, { s: [200, -1310], e: [lerp(330, 390, upk), lerp(-1000, -1650, upk)], h: [420, hyA - 5], ha: -8, kind: "open", side: -1 }];
    let dimples = ""; for (const hx of [-410, 420]) for (let f = 0; f < 4; f++) dimples += fine(pp(hx - 48 + f * 26, botY(hx) - 6, hx - 40 + f * 26, botY(hx) - 18, hx - 32 + f * 26, botY(hx) - 6), { seed: 33130 + f, w: 2 });
    const shd = shape(ell(0, 6, 300, 34, 14), "#1a120c", { line: false }).replace("/>", ' opacity="0.5"/>');   // r2 (Sol 11): contact shadow, knees bent under the load
    return shd + mat + fig({ ...ED, seed: 33200, dk, li, legs: [{ hip: [-90, -790], knee: [-200, -420], foot: [-190, 0], dir: -1 }, { hip: [90, -790], knee: [200, -430], foot: [180, 0] }], head, arms }) + dimples;
  }
  if (pose === "stirrup") {   // on the mattress stack, knees bent ~30 deg, back arched, hands laced palms-up as a stirrup at chest height; seen from behind 3/4
    const lg = [{ hip: [-90, -760], knee: [-170, -400], foot: [-250, 0], dir: -1 }, { hip: [90, -760], knee: [170, -400], foot: [250, 0] }];
    const f = fig({ ...ED, seed: 33250, dk, li, back: true, sh: [-200, -1250, 200, -1270], hip: [-175, -760, 175, -760], legs: lg, head: g(edHead({ dk, back: true }), { r: -14 }), headAt: [40, -1400], arms: [{ s: [-200, -1240], e: [-120, -980], h: [120, -1040], ha: 70, kind: "flat", side: 1 }, { s: [200, -1260], e: [300, -1020], h: [170, -1060], ha: -80, kind: "flat", side: -1, behind: true }] });
    return f + shape(ell(10, -1080, 120, 150, 14), mix("#c9c6d6", BUS.dark, dk + 0.15), { line: false }).replace("/>", ' opacity="0.45"/>');
  }
  if (pose === "shield") {   // S15: he pulls two kids back, his arm across them (kids drawn by the caller in front of his legs)
    return fig({ ...ED, seed: 33270, dk, li, legs, head: g(edHead({ under, dk, smile: -0.3, look: [0.6, -0.6], sweat: 1 }), { r: 6 }), arms: [{ s: [-200, -1310], e: [-330, -1060], h: [-90, -950], ha: 95, kind: "flat", side: 1 }, { s: [200, -1310], e: [300, -1050], h: [270, -820], ha: 170 }] });
  }
  if (pose === "sitArm") {   // calm 2: sitting against the wall, legs out, eyes half shut, his left arm round a small child at his side
    return fig({ ...ED, seed: 33280, dk, li, legs: [], head: edHead({ under, dk, smile: 0.1, look: [0, 0.5], shut: 0.7 }), arms: [{ s: [-200, -1310], e: [-380, -1100], h: [-300, -930], ha: 120, kind: "open", side: 1 }, { s: [200, -1310], e: [260, -1000], h: [160, -840], ha: -130, kind: "open", side: -1 }] });
  }
  if (pose === "boost") {
    // the boy's legs (jeans, sneakers) go up out of the top; Ed's hands cup under his shoes
    const by = boyLegs({ dk, li });
    return g(by, { x: 30, y: -1980 }) + fig({ ...ED, seed: 33300, dk, li, back: true, legs: [{ hip: [-90, -820], knee: [-140, -420], foot: [-170, 0], dir: -1 }, { hip: [90, -820], knee: [130, -420], foot: [160, 0] }], head, arms: [{ s: [-190, -1310], e: [-260, -1600], h: [-120, -1880], ha: 40, kind: "flat", side: 1 }, { s: [190, -1310], e: [280, -1610], h: [150, -1890], ha: -40, kind: "flat", side: -1 }] });
  }
  if (pose === "drive") {   // r1 (glitch B2): at the wheel from behind: the big wheel in front of his chest (rim showing past his sides), both arms out + forward, both hands closed ON the rim
    const wc = mix("#1e1c20", BUS.dark, dk); let w = ""; const rim = Array.from({ length: 41 }, (_, i) => { const a = i / 40 * 2 * PI; return [Math.cos(a) * 360, -1080 + Math.sin(a) * 110]; }); w += tube(rim, Array(41).fill(34), wc, { seed: 33390, w: 3 }) + ink(rim.slice(22, 39).map(([x, y]) => [x, y - 8]), { w: 7, col: mix("#b8bcc4", BUS.dark, dk), op: 0.9, taper: 0.1 }) + tube(pp(0, -1080, 0, -900), [40, 40], wc, { seed: 33391, w: 3 });
    return w + fig({ ...ED, seed: 33395, dk, li, back: true, legs: [], head, arms: [{ s: [-190, -1310], e: [-330, -1170], h: [-318, -1090], ha: 80, kind: "grip", side: 1 }, { s: [190, -1310], e: [330, -1170], h: [318, -1090], ha: -80, kind: "grip", side: -1 }] });
  }
  if (pose === "seat") return fig({ ...ED, seed: 33400, dk, li, back: true, legs: [], head, arms: [{ s: [-190, -1310], e: [-280, -1050], h: [-200, -900], ha: 120, kind: "grip", behind: true }, { s: [190, -1310], e: [280, -1050], h: [200, -900], ha: -120, kind: "grip", behind: true }] });
  return fig({ ...ED, seed: 33500, dk, li, back, legs, head, arms: [{ s: [-190, -1310], e: [-240, -1060], h: [-250, -820], ha: 180 }, { s: [190, -1310], e: [240, -1060], h: [250, -820], ha: 180 }] });
}
// Ed's bust lit from below (S13): hip (0,0) at the bottom of the card
export const edBust = (o = {}) => g(fig({ ...ED, seed: 33600, dk: o.dk || 0, li: 0.2, legs: [], head: edHead({ under: o.lit ?? 1, dk: o.dk || 0, smile: 0, look: o.look || [0.4, -0.6], sweat: 1 }), arms: [{ s: [-190, -1310], e: [-250, -1000], h: [-260, -560], ha: 180, behind: true }, { s: [190, -1310], e: [250, -1000], h: [260, -560], ha: 180, behind: true }] }) + shape(pp(-200, -1200, 200, -1200, 190, -820, -190, -820), mix(BUS.hot, "#ffffff", 0.2), { line: false }).replace("/>", ` opacity="${n(0.2 * (o.lit ?? 1))}" style="mix-blend-mode:screen"/>`), { y: 820 });
// THE BOY (14): thin, shaggy brown hair, striped T (navy / cream / rust), jeans, sneakers
const BOYC = { handK: 1.05, shirt: BUS.boy.b, stripes: [BUS.boy.a, BUS.boy.b, BUS.boy.c, BUS.boy.b], pants: BUS.boy.jeans, skin: BUS.skin[0], sh: [-118, -1240, 118, -1240], hip: [-88, -800, 88, -800], armW: 64, legW: 78, shoe: "#e8e2d4", headAt: [0, -1380] };
export function boyHead(e = {}) {
  const { dk = 0, under = 0, back = false, look = [0, -0.5], shade_ = 0, seed = 34000 } = e, T = (c) => mix(c, BUS.dark, clamp(dk + shade_)), U = (c) => mix(T(c), BUS.hot, under * 0.5), hw = 92, hh = 118, hc = T(BUS.boy.hair); let s = "";
  const hd = pp(0, -hh, -hw * 0.85, -hh * 0.82, -hw, -hh * 0.1, -hw * 0.9, hh * 0.5, -hw * 0.45, hh * 1.0, 0, hh * 1.06, hw * 0.45, hh * 1.0, hw * 0.9, hh * 0.5, hw, -hh * 0.1, hw * 0.85, -hh * 0.82);
  for (const sd of [-1, 1]) s += shape(ell(sd * hw * 0.98, 0, 17, 26, 8), T(BUS.skinS[0]), { seed: seed + sd, w: 2.6 });
  s += shape(hd, back ? T(BUS.skinS[0]) : U(BUS.skin[0]), { seed: seed + 2, w: 3.8 });
  if (back) { s += shape(pp(-hw * 1.08, hh * 0.55, -hw * 1.06, -hh * 0.8, 0, -hh * 1.14, hw * 1.06, -hh * 0.8, hw * 1.08, hh * 0.55, hw * 0.5, hh * 0.68, 0, hh * 0.62, -hw * 0.5, hh * 0.7), hc, { seed: seed + 3, w: 3.4 }); for (let k = 0; k < 8; k++) s += ink(pp(-hw * 0.85 + k * hw * 0.24, -hh * 0.9, -hw * 0.8 + k * hw * 0.24, 0, -hw * 0.85 + k * hw * 0.24, hh * 0.6), { w: 2.2, col: mix(hc, "#000000", 0.35), op: 0.7, seed: seed + 10 + k }); return s; }
  if (shade_ < 0.5) { const ex = hw * 0.38, ey = 0; for (const sd of [-1, 1]) s += shape(ell(sd * ex, ey, 17, 14, 10), T("#f6f0e6"), { seed: seed + 20 + sd, w: 2.6 }) + `<circle cx="${n(sd * ex + look[0] * 7)}" cy="${n(ey + 2 + look[1] * 6)}" r="7.5" fill="${PAL.ink}"/>` + ink(pp(sd * ex - 20, ey - 4, sd * ex, ey - 14, sd * ex + 20, ey - 4), { w: 3.6, seed: seed + 22 + sd }) + ink(pp(sd * ex * 0.4, ey - 34, sd * ex, ey - 40, sd * ex * 1.5, ey - 32), { w: 4.4, col: hc, seed: seed + 24 + sd });
    s += shape(pp(-6, 8, -14, 48, 0, 54, 14, 48, 6, 8), U(mix(BUS.skin[0], "#ffffff", 0.15)), { seed: seed + 26, w: 2.4 }) + ink(pp(-20, 82, 0, 80, 22, 84), { w: 3.4, seed: seed + 27 }) + dots(-hw * 0.6, 20, hw * 1.2, 30, 9, { seed: seed + 28, col: T("#c0705a"), r0: 2.4 }); }
  else s += shape(hd, T("#1a0f0a"), { line: false }).replace("/>", ` opacity="${n(clamp(shade_ * 0.8))}"/>`);
  if (e.smile) s += shape(pp(-34, 76, 0, 86, 34, 76, 22, 98, 0, 104, -22, 98), T(PAL.mouth), { seed: seed + 71, w: 2.6 }) + shape(pp(-26, 79, 26, 79, 18, 86, -18, 86), T("#fff6ea"), { line: false }) + ink(pp(-50, -56, -34, -64, -14, -58), { w: 5, col: hc }) + ink(pp(14, -58, 34, -64, 50, -56), { w: 5, col: hc });   // r2 (Sol 32): relief
  else if (e.effort) s += shape(ell(0, 86, 20, 15, 10), T(PAL.mouth), { seed: seed + 70, w: 2.6 }) + shape(ell(0, 80, 14, 4, 8), T("#fff6ea"), { line: false }) + ink(pp(-50, -48, -34, -62, -14, -56), { w: 5, col: hc }) + ink(pp(14, -56, 34, -62, 50, -48), { w: 5, col: hc });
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
  const c = o.col || "#1b1720", w = [1, 1.08, 0.94][i], hg = [1, 1.04, 0.97][i], sd = 35000 + i * 50, rim = o.rim ?? 0.8, turn = [0.25, -0.15, 0.35][i];
  const sh = 1330 * hg, hp = 840 * hg, B = (pts) => shape(pts, c, { seed: sd + pts.length, w: 1.6, col: c });
  // upper body (no lines inside): jacket, arms hanging, gloves, the gun low
  let up = B(pp(-150 * w, -sh + 20, -170 * w, -sh + 140, -150 * w, -hp - 40, -120 * w, -hp + 40, 120 * w, -hp + 40, 150 * w, -hp - 40, 170 * w, -sh + 140, 150 * w, -sh + 20, 60, -sh - 30, -60, -sh - 30));
  const arm = (sx, hx, hy) => tube(pp(sx, -sh + 60, sx * 1.15, -sh + 300, hx, hy), [86, 78, 66], c, { seed: sd + 3 + sx, w: 1.6, col: c }) + shape(ell(hx, hy + 30, 44, 52, 10), c, { w: 1.6, col: c });
  if (i === 1) up += arm(-150 * w, -50, -900 * hg) + arm(150 * w, 40, -950 * hg) + poly(pp(-30, -990, 34, -1000, 40, -380, 4, -370), c, { seed: sd + 5, w: 1.6, col: c });
  else up += arm(-150 * w, -190 * w, -830 * hg) + arm(150 * w, 190 * w, -830 * hg) + poly(pp(i ? -205 : 175, -800, i ? -175 : 205, -800, i ? -185 : 195, -650, i ? -205 : 175, -650), c, { seed: sd + 5, w: 1.6, col: c }) + poly(pp(i ? -215 : 165, -820, i ? -165 : 215, -820, i ? -165 : 215, -790, i ? -215 : 165, -790), c, { w: 1.6, col: c });
  // the head: a smooth egg (stocking), a squashed nose bump on the turned side, the knot on top, no ears, no face
  const hy = -sh - 150, hw = 98, hd = pp(0, hy - 140, -hw * 0.9, hy - 100, -hw, hy, -hw * 0.85, hy + 90, -hw * 0.4, hy + 135, hw * 0.4, hy + 135, hw * 0.85, hy + 90, hw + 14 * Math.sign(turn), hy + 20, hw, hy - 10, hw * 0.9, hy - 100).map(([x, y], k) => [x + (k === 7 || k === 8 ? turn * 60 : 0), y]);
  up += B(hd) + B(pp(-16, hy - 136, -8, hy - 190, 0, hy - 210, 10, hy - 190, 18, hy - 136)) + tube(pp(0, -sh - 20, 0, hy + 120), [110, 110], c, { w: 1.6, col: c });
  // legs (wobble in the heat)
  let lg = tube(pp(-70, -hp, -80, -hp / 2, -100, 0), [108, 98, 88], c, { seed: sd + 8, w: 1.6, col: c }) + tube(pp(70, -hp, 82, -hp / 2, 104, 0), [108, 98, 88], c, { seed: sd + 9, w: 1.6, col: c }) + B(pp(-160, 0, -50, 0, -56, -40, -150, -40)) + B(pp(160, 0, 50, 0, 56, -40, 150, -40));
  if (o.haze) lg = `<g filter="url(#${o.haze})">${lg}</g>`;
  // the thin gold rim (the low sun behind them)
  let rm = ""; if (rim > 0) { const gold = "#ffd98a"; rm = ink(pp(-hw - 2, hy + 10, -hw * 0.86, hy - 100, 0, hy - 142), { w: 6, col: gold, op: 0.8 * rim, taper: 0.3 }) + ink(pp(-170 * w, -sh + 150, -150 * w, -hp - 30), { w: 7, col: gold, op: 0.7 * rim, taper: 0.3 }) + ink(pp(hw + 4, hy + 20, hw * 0.9, hy - 100), { w: 5, col: gold, op: 0.6 * rim, taper: 0.4 }) + ink(pp(170 * w, -sh + 150, 150 * w, -hp - 30), { w: 6, col: gold, op: 0.6 * rim, taper: 0.3 }) + ink(pp(-120, -hp + 40, -150, -40), { w: 5, col: gold, op: 0.5 * rim, taper: 0.4 }); }
  return lg + up + rm;
}
// a gloved hand on a shovel (props sheet + hatch-from-above): grip at (0,0), the shaft runs down-left, the arm off up-right
export function shovelCard(o = {}) { const { seed = 35300, dirt = 1 } = o; let s = tube(pp(0, 0, -320, 620), [44, 44], "#a8784a", { seed, w: 3.4 }) + grain(-300, 0, 300, 600, { seed: seed + 1, ang: 2.05, dens: 0.4 }); s += poly(pp(-300, 600, -350, 640, -460, 820, -400, 900, -260, 860, -230, 700, -280, 620), "#7a7a80", { seed: seed + 2, w: 3.6 }); if (dirt) s += shape(pp(-440, 800, -380, 760, -300, 800, -280, 860, -400, 880), BUS.soil, { seed: seed + 3, w: 2.6 }) + dots(-460, 740, 200, 150, 14, { seed: seed + 4, col: BUS.soil, r0: 8, op: 1 }); s += tube(pp(40, -60, 300, -320, 560, -520), [120, 132, 140], BUS.mask.body, { seed: seed + 5, w: 3.6 }) + mitt(0, -10, -140, 150, BUS.mask.glove, { kind: "grip", seed: seed + 6 }) + ink(pp(60, -90, 90, -120), { w: 4, col: "#3a343e" }); return s; }
export const glovedHand = (o = {}) => tube(pp(0, 0, 160, 300, 260, 560), [130, 140, 150], BUS.mask.body, { seed: 35400, w: 3.6 }) + mitt(0, 0, -30 + (o.r || 0), 160, BUS.mask.glove, { kind: o.kind || "open", seed: 35401 }) + dashRow(pp(-60, -60, 60, -60), { seed: 35402, gap: 10, len: 8, col: "#3a343e" });
// the witness cat on a fence post (the channel's host cat, small). (0,0) = the foot of the post
export const catPost = (o = {}) => { const post = poly(pp(-60, 0, 60, 0, 54, -900, -54, -900), "#8a7458", { seed: 35500, w: 3.4 }) + grain(-50, -890, 100, 880, { seed: 35501, ang: PI / 2, dens: 0.6 }) + poly(pp(-60, -900, 60, -900, 50, -930, -50, -930), "#9c8466", { seed: 35502, w: 2.6 }) + [-420, -640, -820].map((y, k) => ink(pp(-420, y + 30, -60, y, 60, y, 420, y + 24), { w: 4, col: "#5a5650", op: 0.9 }) + ink(pp(-14, y + 10, -16, y - 12, 14, y - 12, 12, y + 10), { w: 5, col: "#b8bcc4", taper: 0.01 }) + dotsP([[-14, y + 10, 3], [12, y + 10, 3]], "#3a3a3a", 1)).join(""); return post + g(hostCat({ look: [-0.3, 0.1] }), { x: 0, y: -930 - 380, sx: 0.62 }); };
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
  const bands = [[sh.night ? M.skyHi : mix(M.skyHi, M.sky, 0.45), -1e4], [sh.night ? mix(M.skyHi, M.sky, 0.5) : mix(M.skyHi, M.sky, 0.72), hy - 1500], [M.sky, hy - 900], [mix(M.sky, M.skyLo, 0.5), hy - 420], [M.skyLo, hy - 160]];
  { const gid = uid("skg"), y0 = hy - 1800, y1 = hy; s += `<linearGradient id="${gid}" x1="0" y1="${n(y0)}" x2="0" y2="${n(y1)}" gradientUnits="userSpaceOnUse">${bands.map(([c, yb], i) => `<stop offset="${n(i === 0 ? 0 : clamp((yb - y0) / (y1 - y0)) * 100)}%" stop-color="${c}"/>`).join("")}</linearGradient><rect x="0" y="-10" width="1080" height="1940" fill="url(#${gid})"/>`; }   // r2 (Sol 50): one smooth gradient, no hard band seams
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
  for (const wu of [2.3, 9.35]) for (const sd of [-1, 1]) { const wc = L(wu, 0.52, sd * (hw - 0.18)), nr = vs(Sd, sd), q = P3(K, circ3(vadd(wc, nr, 0.17), A, [0, 1, 0], 0.52, 20)), hq = P3(K, circ3(vadd(wc, nr, 0.19), A, [0, 1, 0], 0.26, 14)); if (!q || vdot(nr, vsub(K.C, wc)) < 0) continue; let w = shape(q, "#18161e", { seed: seed + 40 + wu, w: 2.4 }) + (hq ? shape(hq, sh.f("#c8c4b8", nr), { seed: seed + 42 + wu, w: 2 }) : ""); for (let k = 0; k < 6; k++) { const a = (o.roll || 0) + k / 6 * 2 * PI, p = vadd(vadd(vadd(wc, nr, 0.2), A, Math.cos(a) * 0.18), [0, Math.sin(a) * 0.18, 0]), qq = proj(K, p); if (qq) w += `<circle cx="${n(qq[0])}" cy="${n(qq[1])}" r="${n(clamp(pxAt(K, p) * 0.025, 1, 6))}" fill="#4a4650"/>`; }
    // r3 (Sol 50): the turn reads: two bold hub spokes and a pale tread scuff that go round with the roll
    for (const k of [0, 1]) { const a = (o.roll || 0) + k * PI / 2, P1 = vadd(vadd(vadd(wc, nr, 0.2), A, Math.cos(a) * 0.24), [0, Math.sin(a) * 0.24, 0]), P2 = vadd(vadd(vadd(wc, nr, 0.2), A, -Math.cos(a) * 0.24), [0, -Math.sin(a) * 0.24, 0]), q1 = proj(K, P1), q2 = proj(K, P2); if (q1 && q2) w += ink([q1, q2], { w: clamp(pxAt(K, wc) * 0.04, 1.5, 10), col: "#3a3640", taper: 0.05 }); }
    { const a = (o.roll || 0) + 0.7, P1 = vadd(vadd(vadd(wc, nr, 0.18), A, Math.cos(a) * 0.46), [0, Math.sin(a) * 0.46, 0]), q1 = proj(K, P1); if (q1) w += `<circle cx="${n(q1[0])}" cy="${n(q1[1])}" r="${n(clamp(pxAt(K, P1) * 0.05, 1.5, 12))}" fill="#8a8478"/>`; }
    items.push([vadd(wc, nr, 0.3), w]); }
  // sides: windows (top glass, lower sash dropped open = dark interior + kids), black rub rails, the folding door, mirrors
  for (const sd of [-1, 1]) {
    const nr = vs(Sd, sd), so = sd * (hw + 0.006); if (vdot(nr, vsub(K.C, L(4.3, 1.8, so))) <= 0) continue; let f = "";
    const px = pxAt(K, L(4.3, 1.8, so));
    for (const v of [1.02, 1.38, 1.74]) { const q = P3(K, [L(0.1, v, so), L(8.7, v, so), L(8.7, v + 0.07, so), L(0.1, v + 0.07, so)]); if (q) f += poly(q, "#141218", { seed: seed + 50 + v * 10, w: 1.2 }); }
    for (let k = 0; k < 10; k++) { const u0 = 0.55 + k * 0.8, u1 = u0 + 0.7; if (sd > 0 && u1 > 8.0) continue; const top = P3(K, [L(u0, 2.3, so), L(u1, 2.3, so), L(u1, 2.72, so), L(u0, 2.72, so)]), bot = P3(K, [L(u0, 1.86, so), L(u1, 1.86, so), L(u1, 2.3, so), L(u0, 2.3, so)]); if (top) f += poly(top, sh.day ? "#bcd6e8" : sh.dusk ? "#f0c08a" : "#3a4070", { seed: seed + 60 + k, w: 2 }) + (sh.day && px > 20 ? `<path d="${pth(top.slice(0, 3))}Z" fill="#ffffff" opacity="0.35"/>` : ""); if (bot) { f += poly(bot, "#2a2026", { seed: seed + 70 + k, w: 2 }); if (o.kids !== false && h2(k, sd, 75) < 0.75) { const hc = L((u0 + u1) / 2 + 0.1 * (h2(k, 2, 75) - 0.5), 2.08, so - sd * 0.1), hq = proj(K, hc); if (hq) { const r = clamp(0.14 * pxAt(K, hc), 2, 60); f += shape(ell(hq[0], hq[1], r * 0.9, r, 10), HAIRS[k % HAIRS.length], { seed: seed + 80 + k, w: 1.6 }) + (sd * (K.C[2] - pos[2]) > 0 ? shape(ell(hq[0] + r * 0.1, hq[1] + r * 0.35, r * 0.72, r * 0.62, 10), BUS.skin[k % 3], { seed: seed + 85 + k, w: 1.4 }) : ""); } } } for (const uu of [u0, u1]) f += ink3(K, [L(uu, 1.86, so), L(uu, 2.72, so)], { w: clamp(px * 0.05, 1.4, 10), col: sh.f(Y, nr) }); f += ink3(K, [L(u0, 2.3, so), L(u1, 2.3, so)], { w: clamp(px * 0.03, 1, 7), col: sh.f("#c9c4b8", nr) });
      if (o.arms !== false && h2(k, sd, 76) < 0.4) { const w0 = L(u0 + 0.3, 1.9, so - sd * 0.05), w1 = L(u0 + 0.36, 1.9, so + sd * 0.04), w2 = L(u0 + 0.5, 1.98, so + sd * 0.26); f += tube3(K, [w0, w1, w2], [0.05, 0.045, 0.038], sh.f(BUS.skin[k % 3], nr), { seed: seed + 90 + k, w: 1.6 }); const hq = proj(K, w2); if (hq) f += shape(ell(hq[0], hq[1], clamp(pxAt(K, w2) * 0.05, 2, 30), clamp(pxAt(K, w2) * 0.04, 2, 24), 8), sh.f(BUS.skin[k % 3], nr), { seed: seed + 95 + k, w: 1.4 }); } }
    if (sd > 0) { const q = P3(K, [L(8.05, 0.62, so), L(8.65, 0.62, so), L(8.65, 2.72, so), L(8.05, 2.72, so)]); if (q) f += poly(q, "#2a2830", { seed: seed + 100, w: 2 }) + ink3(K, [L(8.35, 0.65, so), L(8.35, 2.7, so)], { w: 2, col: "#c9c4b8" }) + poly(P3(K, [L(8.1, 1.4, so), L(8.6, 1.4, so), L(8.6, 2.6, so), L(8.1, 2.6, so)]) || [[0, 0], [0, 0], [0, 0]], sh.day ? "#bcd6e8" : "#5a5a7a", { seed: seed + 101, w: 1.6 }); }
    for (const u of [1.2, 4.0, 7.0]) { const rv = proj(K, L(u, 1.58, so)); if (rv && px > 30) f += dotsP(Array.from({ length: 6 }, (_, j) => { const q = proj(K, L(u + j * 0.12 - 0.3, 1.58, so)); return q ? [q[0], q[1], clamp(px * 0.012, 0.8, 3)] : null; }).filter(Boolean), "#8a6a10", 0.8); }
    f += ink3(K, [L(0.2, 0.68, so), L(8.6, 0.68, so)], { w: clamp(px * 0.02, 1, 5), col: "#b8a070", op: 0.6 });   // road dust along the skirt
    items.push([L(4.3, 1.8, so * 1.4), f]);
    const mA = L(9.2, 2.2, sd * (hw + 0.05)), mB = L(9.4, 2.35, sd * (hw + 0.55)); items.push([mB, tube3(K, [mA, mB], [0.018, 0.018], "#b8bcc4", { seed: seed + 110 + sd }) + obox(K, sh, vadd(mB, [0, -0.15, 0]), vs(A, 0.04), [0, 0.26, 0], vs(Sd, sd * 0.16), "#c8ccd4", seed + 113 + sd, { w: 1.8 })]);   // r1 (B6): small chrome mirrors, no black flag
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
  const Lv = 4.7, hw = 0.98, A = [Math.cos(yaw), 0, Math.sin(yaw)], Sd = [-Math.sin(yaw), 0, Math.cos(yaw)], seed = 75000, W_ = "#c8ced6";
  const L = (u, v, sv) => [pos[0] + A[0] * (u - Lv / 2) + Sd[0] * sv, pos[1] + v, pos[2] + A[2] * (u - Lv / 2) + Sd[2] * sv];
  const ob = (u0, u1, v0, v1, w, col, sd) => obox(K, sh, L(u0, v0, -w), vs(A, u1 - u0), [0, v1 - v0, 0], vs(Sd, 2 * w), col, sd, { w: 2.6 });
  const it = [[L(2.0, 1.2, 0), ob(0, 3.9, 0.45, 2.05, hw, W_, seed)], [L(4.3, 0.9, 0), ob(3.9, 4.7, 0.45, 1.25, hw - 0.04, W_, seed + 10)], [L(4.0, 1.6, 0), obox(K, sh, L(3.9, 1.25, -hw + 0.04), vs(A, 0.55), [0, 0.8, 0], vs(Sd, 2 * hw - 0.08), W_, seed + 12, { w: 2.4 })]];
  for (const wu of [0.95, 3.95]) for (const sd of [-1, 1]) { const wc = L(wu, 0.36, sd * (hw - 0.1)), nr = vs(Sd, sd); if (vdot(nr, vsub(K.C, wc)) < 0) continue; const q = P3(K, circ3(vadd(wc, nr, 0.1), A, [0, 1, 0], 0.36, 18)), hq = P3(K, circ3(vadd(wc, nr, 0.11), A, [0, 1, 0], 0.16, 12)), aq = P3(K, circ3(vadd(wc, nr, 0.095), A, [0, 1, 0], 0.44, 18).filter((p) => p[1] > 0.3)); if (q) it.push([vadd(wc, nr, 0.3), (aq ? shape(aq, "#2a2a32", { seed: seed + 19 + wu, w: 1.6 }) : "") + shape(q, "#18161e", { seed: seed + 20 + wu, w: 2.2 }) + (hq ? shape(hq, sh.f("#b8b4aa", nr), { seed: seed + 22, w: 1.8 }) : "")]); }
  for (const sd of [-1, 1]) { const nr = vs(Sd, sd), so = sd * (hw + 0.005); if (vdot(nr, vsub(K.C, L(2, 1.2, so))) <= 0) continue; let f = "";
    for (const [u0, u1] of [[0.4, 1.7], [2.0, 3.3]]) { const q = P3(K, [L(u0, 1.3, so), L(u1, 1.3, so), L(u1, 1.85, so), L(u0, 1.85, so)]); if (q) { f += poly(q, sh.f("#e6e2d6", nr), { seed: seed + 30 + u0, w: 2 }); for (let k = 0; k < 3; k++) f += ink3(K, [L(u0 + 0.12, 1.42 + k * 0.15, so), L(u1 - 0.12, 1.4 + k * 0.15 + 0.03, so)], { w: clamp(pxAt(K, L(u0, 1.5, so)) * 0.1, 2, 30), col: "#f6f2e6", op: 0.55, taper: 0.15 }); if (o.slits) f += ink3(K, [L(u0 + 0.3, 1.5, so), L(u0 + 0.7, 1.55, so)], { w: 2, col: "#fff6d0" }); } }
    const dq = P3(K, [L(3.92, 0.5, so), L(3.92, 1.95, so)].map((p) => p).concat([L(3.95, 1.95, so)])); void dq; f += ink3(K, [L(3.9, 0.5, so), L(3.9, 2.0, so)], { w: 1.6, col: "#5a5a60" }) + ink3(K, [L(2.0, 0.5, so), L(2.0, 2.0, so)], { w: 1.6, col: "#5a5a60" });
    const wq = P3(K, [L(3.95, 1.3, so * 0.98), L(4.4, 1.3, so * 0.98), L(4.42, 1.75, so * 0.96), L(3.95, 1.95, so * 0.96)]); if (wq) f += poly(wq, sh.day ? "#9fb8d0" : "#3a3a58", { seed: seed + 40, w: 2 });
    f += ink3(K, [L(0.2, 0.6, so), L(1.5, 0.62, so)], { w: clamp(pxAt(K, L(1, 0.6, so)) * 0.03, 1, 8), col: BUS.rust, op: 0.6 });
    it.push([L(2, 1.2, so * 1.3), f]); }
  const shq = P3(K, [L(-0.3, 0.01, -hw - 0.35), L(Lv + 0.3, 0.01, -hw - 0.35), L(Lv + 0.3, 0.01, hw + 0.35), L(-0.3, 0.01, hw + 0.35)]);
  S.add(L(Lv / 2, 1, 0), (shq ? `<path d="${pth(shq)}Z" fill="#2a2428" opacity="0.55"/>` : "") + it.sort((a, b) => toCam(K, b[0])[2] - toCam(K, a[0])[2]).map((x) => x[1]).join(""), o.bias || 0);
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
  if (o.bus?.dust) { const u0 = o.bus.u ?? 0, z0 = o.bus.z ?? 1.6; for (let i = 0; i < 24; i++) { const d = 0.2 + i * 0.32 + 0.3 * h2(i, 1, 66), p = [u0 - d + 1.6 + (i % 2 ? 7 : 0), 0.15 + 0.12 * d * h2(i, 2, 66), z0 + (h2(i, 3, 66) - 0.5) * 2.2], q = proj(K, p); if (q) S.add(p, `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(pxAt(K, p) * (0.3 + 0.12 * d))}" ry="${n(pxAt(K, p) * (0.16 + 0.05 * d))}" fill="#e8d4a8" opacity="${n(0.7 * Math.exp(-d / 4))}"/>`, 0.5); } }   // r2 (Sol 50): the dust wake behind the wheels
  // fix 15: the dust plume rolling up behind the bus on the dirt road (soft warm puffs, thinning + rising with distance)
  if (o.bus && o.plume !== false) { const u = o.bus.u ?? 0, bz = o.bus.z ?? 1.6; for (let k = 0; k < 14; k++) { const d = 5.2 + k * 0.9, p = [u - d, 0.35 + 0.12 * k + 0.3 * h2(k, 1, 98), bz + (h2(k, 2, 98) - 0.5) * 1.6], q = proj(K, p); if (q && toCam(K, p)[2] > 0.5) { const r = pxAt(K, p) * (0.8 + 0.1 * k), op = clamp(0.95 - k * 0.05, 0.15, 1); S.add(p, [[1, 0.35], [0.7, 0.5], [0.42, 0.6]].map(([rr, oo], j) => shape(ell(q[0] + r * 0.1 * j, q[1] - r * 0.08 * j, r * rr, r * rr * 0.7, 16), j ? "#f2e6c8" : "#d8c49c", { seed: 98000 + k * 3 + j, jit: r * 0.04, line: false }).replace("/>", ` opacity="${n(oo * op)}"/>`)).join(""), 0.4); } } }
  let hz = "";
  if (o.van) { const H_ = bin(K); van3(K, sh, H_, [o.van.x, 0, o.van.z ?? 0], o.van.yaw ?? PI / 2 - 0.15, { slits: false }); const mz = uid("mz"); for (let i = 0; i < (o.masks || 0); i++) { const p = [o.van.x - 3.2 - 0.6 * (i % 2), 0, -1.8 + 1.8 * i], tc = vnorm([K.C[0] - p[0], 0, K.C[2] - p[2]]), pr = [-tc[2], 0, tc[0]], sq = P3(K, [vadd(p, pr, -0.16), vadd(p, pr, 0.16), vadd(vadd(p, tc, 5.5), pr, 0.08), vadd(vadd(p, tc, 5.5), pr, -0.08)]); if (sq) H_.add(p, `<path d="${pth(sq)}Z" fill="#2a2228" opacity="0.42"/>`, 50); H_.card(card(K, p, 0.00104, () => maskMan(i, { haze: mz }), {})); } hz = `<defs>${hazeDef(mz, t, o.haze ?? 1)}</defs>` + H_.out(); }
  s += S.out() + (hz || "");
  // heat shimmer band over the road + a pale haze toward the horizon
  const hzP = proj(K, [K.C[0] + K.f[0] * 300, 0, K.C[2] + K.f[2] * 300]); if (hzP && !sh.night) s += `<rect x="0" y="${n(hzP[1] - 60)}" width="1080" height="120" fill="${sh.M.haze}" opacity="0.35"/>` + `<rect x="0" y="${n(hzP[1] - 20)}" width="1080" height="40" fill="#ffffff" opacity="0.2"/>`;
  return s;
}
// ================================================================ BUS INTERIOR (S05): interior coords x -1.15..1.15 (right), y up from the floor, z 0
// (back) .. 9 (windshield). The bus drives +x on the road at road-x BUSINT.u: the world outside (road3) is rendered with
// the matching camera and shows through every window + the windshield. Green vinyl seat backs with chrome rails, open
// lower sashes, kids from behind (singing), arms out of the windows, Ed at the wheel from behind + his face in the big
// mirror (smiling, glasses). o.vanAhead: the white van across the road ahead (end of the calm).
export const BUSINT = { u: 0, cams: { aisle: { C: [0.1, 1.66, 0.6], T: [0.0, -4.2, 9.0], f3: 780 }, mirror: { C: [0.4, 1.45, 5.6], T: [0.0, 1.55, 9.0], f3: 900 } } };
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
  for (let k = 0; k < 10; k++) { const z0 = 0.55 + k * 0.8, z1 = z0 + 0.6, P = [[-1.1, 0.95, z0], [-1.1, 0.95, z1], [0.4, 0.0, z1 + 0.25], [0.4, 0.0, z0 + 0.25]], q = P3(K, P); if (q) s += `<path d="${pth(q)}Z" fill="#fff0c0" opacity="0.16" style="mix-blend-mode:screen"/>`;
    // the sun parallelogram lying on the right-hand seat back + cushion (sharp, warm), dust motes in the shaft
    for (const [y0, y1, xx] of [[0.5, 0.5, 0]]) { const pg = P3(K, [[0.25, 1.04, z0 + 0.5], [0.25, 1.04, z1 + 0.42], [1.05, 0.62, z1 + 0.6], [1.05, 0.62, z0 + 0.68]]); if (pg) S.add([0.65, 0.8, z0 + 1.0], `<path d="${pth(pg)}Z" fill="#ffe6a8" opacity="0.55"/>`, -0.001); }
    for (let j = 0; j < 8; j++) { const v = h2(k, j, 88), p = [lerp(-1.0, 0.3, v), lerp(0.9, 0.1, v) + 0.1 * h2(k, j, 89), lerp(z0, z1, h2(k, j, 90)) + 0.25 * v], qq = proj(K, p); if (qq && toCam(K, p)[2] > 0.3) s += `<circle cx="${n(qq[0])}" cy="${n(qq[1])}" r="${n(clamp(pxAt(K, p) * 0.004, 0.8, 3))}" fill="#fff6d8" opacity="0.8"/>`; } }
  // seats: green vinyl backs + cushions, a chrome grab rail on every back, seams, a taped tear
  for (let k = 0; k < 10; k++) { const z = 0.75 + k * 0.8;
    for (const sd of [-1, 1]) { const xa = sd > 0 ? 0.2 : -1.1, xb = sd > 0 ? 1.1 : -0.2, sc = BUS.seat; let f = box(K, sh, [xa, 0.4, z + 0.1], [xb, 0.5, z + 0.55], inner(sc, 0.3), 80200 + k + sd * 30, { w: 2 }) + box(K, sh, [xa, 0.45, z], [xb, 1.0, z + 0.1], inner(sc, 0.15), 80240 + k + sd * 30, { w: 2.4 });
      f += tube3(K, [[xa + 0.03, 1.04, z + 0.05], [xb - 0.03, 1.04, z + 0.05]], [0.075, 0.075], inner(sc, 0.05), { seed: 80270 + k, w: 2.2 }) + ink3(K, [[xa + 0.06, 1.08, z + 0.0], [xb - 0.06, 1.08, z + 0.0]], { w: clamp(pxAt(K, [0, 1, z]) * 0.012, 1, 5), col: "#9ccc9a", op: 0.6 }) + tube3(K, [[xa + 0.02, 1.13, z + 0.07], [xb - 0.02, 1.13, z + 0.07]], [0.016, 0.016], "#b8bec8", { seed: 80280 + k, w: 1.6 }) + ink3(K, [[xa + 0.05, 1.0, z - 0.002], [xb - 0.05, 1.0, z - 0.002]], { w: clamp(pxAt(K, [0, 1, z]) * 0.006, 0.8, 3), col: BUS.seatD });
      if (h2(k, sd, 81) < 0.25) { const p = [lerp(xa, xb, 0.6), 0.8, z - 0.003]; f += ink3(K, [vadd(p, [-0.08, 0, 0]), vadd(p, [0.08, 0.02, 0])], { w: clamp(pxAt(K, p) * 0.035, 2, 12), col: "#b8bcc4" }); }
      S.add([(xa + xb) / 2, 0.8, z], f, 0); } }
  // kids (from behind; a few turned singing), arms out of the windows
  // kids from behind; nobody looks at the lens (fix 12): two laughing across the aisle (row 2), one asleep against the left
  // window (row 4, hair blowing), the rest chatting / looking out; near rows get arms on the seat bar (fix 10)
  for (let k = 0; k < 9; k++) for (const sd of [-1, 1]) { const laugh = k === 2, nap = k === 4 && sd < 0; if (!laugh && !nap && h2(k, sd, 82) < 0.3) continue; const x = nap ? -0.82 : sd * (0.45 + 0.3 * h2(k, sd, 83)), z = 0.75 + k * 0.8 + 0.32, turn = laugh || nap || h2(k, sd, 84) < 0.2, sc = 0.85 + 0.25 * h2(k, sd, 85), mpp = 0.00118 * sc;
    // r3 (Sol 5, 49, 34): every kid has arms (turned ones lean on the seat back, the rest hands in the lap); the talkers trade
    // looks + mouth shapes over time, the laughing pair bounce; on the brake (o.tip) they all lurch forward, eyes wide
    const tp = o.tip || 0, jolt = tp > 0.25, ph = t * 1.7 + k * 1.3 + sd;
    const ko = jolt ? { face: turn, eyes: "open", mouth: "o", look: [0, -0.6], tilt: sd * 10 * tp } : laugh ? { face: true, eyes: "arc", mouth: "laugh", look: [-sd * 0.95, 0.05], tilt: sd * (8 + 5 * Math.sin(t * 9 + k)) } : nap ? { face: true, eyes: "closed", mouth: "line", look: [0.6, 0.2], tilt: -24 } : { face: turn, mouth: Math.sin(t * 5 + k * 2 + sd) > 0.2 ? "talk" : "smile", eyes: "half", look: [sd * 0.9 * Math.cos(ph), -0.1], tilt: 5 * Math.sin(ph) };
    cardAt(S, K, [x, 1.2 - 0.08 * tp, z + 0.32 * tp], mpp, () => kidBust({ torso: 330, tilt: 14 * tp * (sd > 0 ? 1 : -1), seed: k * 2 + (sd > 0 ? 1 : 0), under: 0, dk: 0.05, arms: turn && !nap ? "fold" : "lap", ...ko }) + (nap ? (() => { let hb = ""; for (let j = 0; j < 7; j++) hb += ink([[-60 + j * 12, -470 + j * 6], [-130 + j * 8, -520 + j * 10 - 30 * h2(j, 5)], [-200 + j * 4, -500 + j * 14]], { w: 7, col: HAIRS[(k * 2) % HAIRS.length], taper: 0.7 }); return hb; })() : ""), -0.02, { ay: -262, minZ: 0.3 });
    // a window arm: upper arm to the elbow ON the sill, a 0.25 m forearm out of the open sash, a flat hand riding the wind
    if (false && !nap && Math.abs(x) > 0.6 && h2(k, sd, 86) < 0.6) {   // r3 (Sol 6): no arms out of the windows (they read as loose limbs)
      const sh0 = [x + sd * 0.14, 1.12, z], el = [sd * 1.13, 1.1, z + 0.06], wr = [sd * 1.37, 1.15, z + 0.13], f1 = [sd * 1.5, 1.16, z + 0.16], hw = 0.045, sk = BUS.skin[k % 3];
      let a = tube3(K, [sh0, el, wr], [0.05, 0.045, 0.035], sk, { seed: 80300 + k, w: 1.8 }); const q = P3(K, [vadd(wr, [0, 0, -hw]), vadd(f1, [0, 0.005, -hw * 0.9]), vadd(f1, [0, 0.005, hw * 0.9]), vadd(wr, [0, 0, hw])]); if (q) a += shape(q, sk, { seed: 80320 + k, w: 1.8 }) + ink3(K, [vadd(lerp3(wr, f1, 0.55), [0, 0.006, -hw * 0.3]), vadd(f1, [0, 0.006, -hw * 0.3])], { w: clamp(pxAt(K, f1) * 0.004, 0.6, 2), col: BUS.skinS[k % 3] }) + ink3(K, [vadd(lerp3(wr, f1, 0.55), [0, 0.006, hw * 0.3]), vadd(f1, [0, 0.006, hw * 0.3])], { w: clamp(pxAt(K, f1) * 0.004, 0.6, 2), col: BUS.skinS[k % 3] });
      S.add(el, a, -0.05); } }
  // lunch pails (tin, painted) on the seats + rolled towels (striped), fix 12
  for (const [x, z, c, kind] of [[0.95, 1.9, "#c9533f", "pail"], [-0.95, 3.5, "#3e6a9c", "pail"], [0.9, 5.1, "#e6b13a", "towel"], [-0.4, 2.75, "#5f8fb8", "towel"], [0.4, 5.95, "#c9533f", "towel"], [-0.9, 6.7, "#4a8a5a", "pail"]]) {
    if (kind === "pail") { const f = box(K, sh, [x - 0.11, 0.5, z - 0.08], [x + 0.11, 0.66, z + 0.08], c, 80500 + z * 10, { w: 2 }) + tube3(K, [[x - 0.09, 0.66, z], [x - 0.06, 0.72, z], [x + 0.06, 0.72, z], [x + 0.09, 0.66, z]], [0.008, 0.008, 0.008, 0.008], "#b8bcc4", { seed: 80510 + z * 10, w: 1.4 }) + ink3(K, [[x - 0.1, 0.6, z - 0.081], [x + 0.1, 0.6, z - 0.081]], { w: clamp(pxAt(K, [x, 0.6, z]) * 0.008, 0.8, 3), col: "#f2efe2", op: 0.8 }); S.add([x, 0.6, z], f, -0.01); }
    else { const f = tube3(K, [[x - 0.16, 0.56, z], [x + 0.16, 0.56, z]], [0.06, 0.06], c, { seed: 80520 + z * 10, w: 2 }) + [-0.08, 0, 0.08].map((dx) => ink3(K, [[x + dx, 0.62, z - 0.02], [x + dx, 0.5, z - 0.05]], { w: clamp(pxAt(K, [x, 0.6, z]) * 0.012, 1, 4), col: "#f2efe2", op: 0.85 })).join(""); S.add([x, 0.56, z], f, -0.01); } }
  // front: dashboard, the big steering wheel, Ed from behind; the wide mirror over the windshield with Ed smiling in it
  S.add([0, 0.9, 8.8], box(K, sh, [-1.15, 0.6, 8.55], [1.15, 1.0, 9.0], inner("#3a3a40", 0.1), 80400, { w: 2.4 }), 0.1);
  
  cardAt(S, K, [-0.6, -0.15, 7.75], 0.00098, () => ed({ pose: "drive" }), -0.1, { minZ: 0.3 });
  S.add([-0.6, 0.6, 7.5], box(K, sh, [-0.95, 0.35, 7.42], [-0.25, 0.8, 7.52], inner("#3e5a40", 0.15), 80405, { w: 2.4 }), -0.4);
  { const mc = [0.05, 1.98, 8.95], d = R.decal(K, vadd(mc, [-0.42, 0.1, 0]), [1, 0, 0], [0, -1, 0], 0.00084, () => { let m = poly(pp(-20, -20, 1020, -20, 1020, 260, -20, 260), "#1a1a1e", { seed: 80420, w: 3 }) + poly(pp(0, 0, 1000, 0, 1000, 240, 0, 240), "#b8c8d8", { seed: 80421, w: 2 }); m += `<clipPath id="mrc"><path d="M0,0L1000,0L1000,240L0,240Z"/></clipPath><g clip-path="url(#mrc)">` + `<rect x="0" y="0" width="1000" height="240" fill="#c9b8a0"/>` + Array.from({ length: 6 }, (_, i) => shape(ell(120 + i * 150, 230, 50, 56, 10), HAIRS[i], { seed: 80430 + i, w: 2 })).join("") + g(edHead({ smile: o.mirror?.smile ?? 1, shut: o.mirror?.shut ?? 0.55, look: o.mirror?.look || [-0.2, 0.1] }), { x: 260, y: 150, sx: 0.62 }) + `<path d="M600,0L700,0L520,240L420,240Z" fill="#ffffff" opacity="0.25"/></g>`; return m; }, { nr: [0, 0, -1] }); if (d) S.add(mc, d.svg, -1); S.add(mc, tube3(K, [[0.05, Yc(0) - 0.02, 8.95], [0.05, 2.0, 8.95]], [0.012, 0.012], "#2a2a30", { seed: 80440 }), -0.9); }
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
  if (o.hold !== false) return handsHold({ t, apart: o.apart, apartAB: o.apartAB, door: o.door, second: o.second, bladeOff: o.bladeOff });
  return s;
}
// ================================================================ THE GRIP (S06 plant / S07 apart / S21 payoff share it): screen px, one pose,
// angle + position. Mike's bare forearm from the upper right (striped short sleeve at the frame edge), his hand 260 px
// wide pointing down-left; her TWO small hands (140 px) wrapped round his first two fingers + the base of his thumb.
// o: apart 0..1 (her hands slide off and stay reaching; press marks on his hand), light {blade: true} (a 12 px blade of
// light across her knuckles), rim (gold rim colour on the lit edges, payoff), skin tones {his, hisS, hers, hersS}.
export const GRIP = { W: [790, 860], d: [-0.74, 0.67] };
export function gripArt(o = {}) {
  // r1 (glitch H1/H9): exactly three arms, every one joined: HIS forearm from the striped short sleeve (short, foreshortened),
  // his hand relaxed; HER two small hands (55 % of his) wrapped round it, one over his fingers, one over his palm, each on a
  // short bare forearm from the same pink sleeve. o.W wrist, o.d hand direction, o.cuff (his sleeve cuff distance), o.hisTo
  // (far end of his sleeve; default off frame), o.herTo [[x, y], [x, y]] (her sleeve ends: off frame or her shoulders),
  // o.d2 her forearm direction, apart 0..1 (her hands slide 10-15 cm back toward her and open), blade, rim, skin tones.
  const ap = clamp(o.apart || 0), [wx, wy] = o.W || GRIP.W, [dx, dy] = o.d || GRIP.d, px = dy, py = -dx, sc = o.k || 1;
  const P = (a, b) => [wx + (dx * a + px * b) * sc, wy + (dy * a + py * b) * sc], his = o.his || "#e8a882", hisS = o.hisS || "#a86a4a", hers = o.hers || "#f2b49a", hersS = o.hersS || "#b8745a", kn = o.knuckle || "#ffd9bd";
  const D2 = o.d2 || [-0.45, 0.89], herTo = o.herTo || [[150, 2000], [-60, 1600]]; let s = "";
  // his sleeve (cream, orange + blue stripes across it) + the bare forearm, short
  const cu = o.cuff ?? 230, C = P(-cu, 0), F = o.hisTo || [C[0] - dx * 520, C[1] - dy * 520], al = [F[0] - C[0], F[1] - C[1]], aL = Math.hypot(...al), au = [al[0] / aL, al[1] / aL], an = [-au[1], au[0]];
  const SW = 92 * sc, sl = [[C[0] + an[0] * SW, C[1] + an[1] * SW], [F[0] + an[0] * SW * 1.1, F[1] + an[1] * SW * 1.1], [F[0] - an[0] * SW * 1.1, F[1] - an[1] * SW * 1.1], [C[0] - an[0] * SW, C[1] - an[1] * SW]];
  s += tube([P(-cu - 20, 0), P(-cu * 0.5, 2), P(0, 0)], [124, 114, 104].map((v) => v * sc), his, { seed: 72000, w: 4 }) + ink([P(-cu * 0.9, -40), P(-20, -36)], { w: 12 * sc, col: hisS, op: 0.45, taper: 0.3 });
  if (o.sleeve !== false) s += shape(sl, BUS.boy.b, { seed: 72001, w: 4 });
  if (o.sleeve !== false) for (let k = 0; k < 14; k++) { const u = 30 + k * 34 * sc; if (u > aL) break; const c0 = [C[0] + au[0] * u, C[1] + au[1] * u]; s += ink([[c0[0] + an[0] * SW * 0.92, c0[1] + an[1] * SW * 0.92], [c0[0] - an[0] * SW * 0.92, c0[1] - an[1] * SW * 0.92]], { w: 10 * sc, col: k % 2 ? BUS.boy.a : BUS.boy.c, taper: 0.01 }); }
  if (o.sleeve !== false) s += ink([sl[0], sl[3]], { w: 5 * sc, col: mix(BUS.boy.b, "#000000", 0.25), taper: 0.05 });
  // his hand: palm, thumb on the far side, four fingers together, nails
  s += shape([P(-6, -64), P(70, -70), P(138, -64), P(150, 0), P(140, 62), P(70, 68), P(-6, 58)], his, { seed: 72010, w: 4 });
  s += tube([P(20, -56), P(80, -96), P(132, -100)], [44, 38, 32].map((v) => v * sc), his, { seed: 72011, w: 3.2 });
  [-45, -15, 15, 45].forEach((b, i) => { const L = [100, 112, 106, 88][i]; s += tube([P(136, b), P(136 + L * 0.5, b * 1.02), P(136 + L, b * 1.04)], [32, 30, 26].map((v) => v * sc), his, { seed: 72020 + i, w: 2.8 }) + shape(ell(...P(136 + L - 8, b * 1.04), 10 * sc, 8 * sc, 8), "#f6d0c0", { line: false }); });
  s += shape([P(70, 64), P(140, 60), P(150, 10), P(100, 30)], hisS, { line: false }).replace("/>", ' opacity="0.45"/>');
  if (ap > 0.3) [[110, -30], [150, 10], [110, 40], [60, -40]].forEach(([a, b]) => { const q = P(a, b); s += shape(ell(q[0], q[1], 20 * sc, 11 * sc, 10), "#fbe2d2", { line: false }).replace("/>", ` opacity="${n(0.7 * ap)}"/>`); });   // pale press marks
  // her two hands: hand A over his fingers (wrist on the +p side), hand B over his palm (wrist on the -p side). Each: the
  // pink sleeve to its cuff, a short bare forearm, the back of the small hand across his, four little fingers curling
  // over his far edge, the thumb tip peeking on the near edge. Apart: they slide back along her arm + open.
  const apAB = o.apartAB || [ap, ap], herHand = (a, b, side, to, sd, aph) => {
    const slide = aph * 130 * sc;
    // her small fist (palm ~55 % of his) closed round his fingers (A) / his thumb (B); the wrist on the outside, the curled
    // fingers on top; his fingertips + thumb tip show beyond it. Apart: slid back along her arm, opened, still reaching.
    const wr0 = P(a, b), wr = [wr0[0] + D2[0] * slide, wr0[1] + D2[1] * slide], cuf = [wr[0] + D2[0] * 110 * sc, wr[1] + D2[1] * 110 * sc];
    const bd = (o.bend ?? 0) * sc, el = [(to[0] + cuf[0]) / 2 - D2[1] * side * bd, (to[1] + cuf[1]) / 2 + D2[0] * side * bd];   // r2 (Sol 9): a bent elbow, not a strap
    let h = tube([to, el, cuf], [96, 90, 84].map((v) => v * sc), BUS.girl.top, { seed: sd, w: 3.6 }) + ink([lerp3(to.concat(0), el.concat(0), 0.7).slice(0, 2), el, lerp3(el.concat(0), cuf.concat(0), 0.25).slice(0, 2)], { w: 7 * sc, col: mix(BUS.girl.top, "#000000", 0.3), op: 0.6, taper: 0.3 }) + ink([[cuf[0] - D2[1] * 42 * sc, cuf[1] + D2[0] * 42 * sc], [cuf[0] + D2[1] * 42 * sc, cuf[1] - D2[0] * 42 * sc]], { w: 6 * sc, col: mix(BUS.girl.top, "#000000", 0.25), taper: 0.05 });
    h += tube([[cuf[0] - D2[0] * 6, cuf[1] - D2[1] * 6], wr], [58, 50].map((v) => v * sc), hers, { seed: sd + 1, w: 3 });
    const v0 = [-px * side, -py * side], v1 = [-D2[0], -D2[1]], km = clamp((aph - 0.15) / 0.3), v = [lerp(v0[0], v1[0], km), lerp(v0[1], v1[1], km)], ang = Math.atan2(v[0], -v[1]) * 180 / PI;
    h += mitt(wr[0], wr[1], ang, 62 * sc, hers, { kind: aph < 0.3 ? "grip" : "open", seed: sd + 2, side: side });
    return h;
  };
  s += herHand(62, -132, -1, herTo[1], 72050, apAB[1]) + herHand(178, 96, 1, herTo[0], 72040, apAB[0]);
  // r2 (Sol 9, 21): his OTHER hand, from its own striped sleeve at the frame edge (o.second {from, at: [a, b], ang}): resting
  // over her hands (S6), then working her fingers loose (S7)
  if (o.second) { const S2 = o.second, wr = P(...S2.at), fr = S2.from, el2 = [lerp(fr[0], wr[0], 0.5) + (S2.bend ?? 0), lerp(fr[1], wr[1], 0.5) - (S2.bend ?? 0) * 0.5], cf = lerp3(fr.concat(0), el2.concat(0), 0.55).slice(0, 2);
    s += tube([fr, cf], [200, 190].map((v) => v * sc * 0.55), BUS.boy.b, { seed: 72060, w: 4 }) + ink([lerp3(fr.concat(0), cf.concat(0), 0.4).slice(0, 2), lerp3(fr.concat(0), cf.concat(0), 0.42).slice(0, 2)], { w: 90 * sc, col: BUS.boy.a, op: 0.9, taper: 0.01 }) + ink([lerp3(fr.concat(0), cf.concat(0), 0.75).slice(0, 2), lerp3(fr.concat(0), cf.concat(0), 0.77).slice(0, 2)], { w: 90 * sc, col: BUS.boy.c, op: 0.9, taper: 0.01 });
    s += tube([cf, el2, wr], [100, 96, 90].map((v) => v * sc), his, { seed: 72061, w: 4 }) + ink([cf, wr], { w: 10 * sc, col: hisS, op: 0.35, taper: 0.3 }) + mitt(wr[0], wr[1], S2.ang, 120 * sc, his, { kind: S2.kind || "open", back: true, nails: true, seed: 72062, side: S2.side ?? 1 }); }
  if (o.pigtail !== false) s += tube(pp(-30, 640, 60, 720, 70, 830), [70, 60, 30], BUS.girl.hair, { seed: 72050, w: 3 }) + shape(ell(30, 690, 22, 16, 8), BUS.girl.ribbon, { seed: 72051, w: 2.2 });
  if (o.rim) s += ink([P(-cu, -60), P(0, -66), P(130, -100)], { w: 7 * sc, col: o.rim, op: 0.75, taper: 0.2 }) + ink([P(160, -70), P(240, -60)], { w: 5 * sc, col: o.rim, op: 0.7, taper: 0.3 });
  if (o.blade) { const KA = P(178, -10), cx = KA[0] + (o.bladeOff || 0), cy = KA[1], ux = -540 / 1390, uy = 1280 / 1390; s += `<path d="M${n(cx - ux * 1400)},${n(cy - uy * 1400 - 6)}L${n(cx + ux * 1400)},${n(cy + uy * 1400 - 6)}L${n(cx + ux * 1400)},${n(cy + uy * 1400 + 6)}L${n(cx - ux * 1400)},${n(cy - uy * 1400 + 6)}Z" fill="#ffe7b0" opacity="0.85"/>`; const md = []; for (let i = 0; i < 40; i++) { const u = (h2(i, 1, 74) - 0.5) * 2200; md.push([cx + ux * u, cy + uy * u + (h2(i, 2, 74) - 0.5) * 12, 1 + 1.5 * h2(i, 3, 74)]); } s += dotsP(md, "#fff6dc", 0.9); }
  return s;
}
// S06 / S07 (the plant): dark van floor, the plywood cab partition across the top (screw heads, one finger-wide gap of light),
// hairline slits from scratches in the window paint (parallel, never crossing), the grip in the middle. o.apart 0..1 (S07:
// the doors open, cold light #BFD0E8 floods in from the right, her hands empty and still reaching).
// r3 (Sol 9, 20, 21, B4, B12): the van grip rebuilt as layers so every hand stays attached and readable. Mike's forearm from
// the striped sleeve top-right, his hand back-up, fingers down-left (it never swaps: the wrist + palm stay registered, the
// fingers open by curl only); her small hand A lies IN his palm (her palm behind his hand, her fingers wrapped over its
// edge onto the back); her hand B holds his forearm (palm behind, fingertips over the front); her arms are short and bent
// (pink cuffed sleeves from the frame bottom-left, elbows showing); his other hand rests over hers. o.apartAB [aA, aB]:
// her fingers uncurl and each hand slides away; his other hand lifts, then works her hand loose. A slow drift + a pulse of
// squeeze keep it alive.
function vanGrip(t, o) {
  const [aA, aB] = o.apartAB || [o.apart || 0, o.apart || 0], ap = Math.max(aA, aB), his = mix("#c98a6a", "#d8b0a0", ap), hisS = "#7a4a3a", her = mix("#eaa88c", "#ecc0ae", ap), herS = BUS.girl.top, sq = 0.08 * Math.sin(t * 2.1);
  const W = [640, 1060], EL = [930, 760], dirW = -135 + 2 * Math.sin(t * 0.9); let s = "";
  const ux = Math.sin(dirW * PI / 180), uy = -Math.cos(dirW * PI / 180), palm = [W[0] + ux * 80, W[1] + uy * 80];
  const sleeve = (a, e, w, cuffT = 0.82) => { const c = lerp3(a.concat(0), e.concat(0), cuffT).slice(0, 2); return tube([a, c], [w * 1.25, w * 1.15], herS, { seed: 72600 + a[0], w: 3.2 }) + ink([[c[0] - w * 0.55, c[1] + 6], [c[0] + w * 0.55, c[1] - 6]], { w: 7, col: mix(herS, "#000000", 0.35), op: 0.8 }); };
  const herArm = (sh, wr, bend, sd) => { const m = [(sh[0] + wr[0]) / 2, (sh[1] + wr[1]) / 2], l = Math.hypot(wr[0] - sh[0], wr[1] - sh[1]) || 1, el = [m[0] + (wr[1] - sh[1]) / l * bend, m[1] - (wr[0] - sh[0]) / l * bend];
    return tube([sh, el], [96, 86], herS, { seed: sd, w: 3.4 }) + fine([[el[0] - 20, el[1] + 10], [el[0] + 14, el[1] - 16]], { w: 3, seed: sd + 1 }) + tube([el, wr], [80, 62], her, { seed: sd + 2, w: 3 }) + sleeve(el, wr, 64, 0.35); };
  // her hand A: target in his palm; apart: it slides down-left out of it
  const wA = [lerp(palm[0] - 60, 330, ease(aA)), lerp(palm[1] + 110, 1460, ease(aA))], angA = lerp(35, 10, aA), cA = clamp(0.75 + sq - 0.9 * aA);
  const fa = lerp3(W.concat(0), EL.concat(0), 0.42).slice(0, 2), wB = [lerp(fa[0] - 40, 520, ease(aB)), lerp(fa[1] + 90, 1520, ease(aB))], angB = lerp(40, 20, aB), cB = clamp(0.8 + sq - 0.9 * aB);
  // her arms (behind everything of his)
  s += herArm([-80, 1990], wA, 90, 72610) + herArm([180, 2060], wB, 70, 72620);
  s += mitt(wA[0], wA[1], angA, 80, her, { kind: "open", part: "palm", seed: 72630, side: 1 }) + mitt(wB[0], wB[1], angB, 66, her, { kind: "open", part: "palm", seed: 72640, side: 1 });
  // his forearm + striped short sleeve at the top right
  s += tube([[1180, 520], EL], [190, 170], his, { seed: 72650, w: 3.6 }) + tube([EL, lerp3(EL.concat(0), W.concat(0), 0.5).slice(0, 2), W], [168, 150, 128], his, { seed: 72651, w: 3.6 }) + ink([[1100, 600], [EL[0] + 30, EL[1] + 40], [W[0] + 50, W[1] + 30]], { w: 18, col: hisS, op: 0.3, taper: 0.3 });
  s += shape(pp(1000, 380, 1180, 330, 1180, 640, 1050, 700, 960, 600), BUS.boy.b, { seed: 72652, w: 3.4 }) + ink(pp(1010, 420, 1180, 380), { w: 14, col: BUS.boy.a }) + ink(pp(990, 500, 1180, 460), { w: 14, col: BUS.boy.c }) + ink(pp(980, 580, 1150, 560), { w: 14, col: BUS.boy.a });
  // her B fingertips over the front of his forearm
  if (aB < 0.95) s += mitt(wB[0], wB[1], angB, 66, her, { kind: "open", part: "fingers", curl: cB, seed: 72640, side: 1 });
  // his hand: palm + thumb, the fingers (a loose curl round her hand that opens as she lets go)
  s += mitt(W[0], W[1], dirW, 150, his, { kind: "open", part: "palm", back: true, seed: 72660, side: 1 }) + mitt(W[0], W[1], dirW, 150, his, { kind: "open", part: "fingers", curl: clamp(0.45 + sq * 0.5 - 0.45 * aA), back: true, nails: true, seed: 72660, side: 1 });
  // her A fingers wrapped over the edge of his hand (on top)
  if (aA < 0.95) s += mitt(wA[0], wA[1], angA, 80, her, { kind: "open", part: "fingers", curl: cA, seed: 72630, side: 1 }) + shape(ell(wA[0] + 30, wA[1] - 60, 18, 10, 8), mix(her, "#ffffff", 0.3 * (1 - aA)), { line: false });
  // his other hand: from the right frame edge, resting over her hand; then it lifts and draws her hand away (S7)
  if (o.second) { const sc = o.second, lift = ease(ramp(aA, 0, 0.35)), dA = (() => { const v = [-80 - wA[0], 1990 - wA[1]], l = Math.hypot(...v); return [v[0] / l, v[1] / l]; })(), H = [wA[0] + dA[0] * 150, wA[1] + dA[1] * 150 - 50 * Math.sin(PI * lift)], SH2 = [1200, 1330], E2 = [lerp(SH2[0], H[0], 0.5) + 60, lerp(SH2[1], H[1], 0.5) + 80];
    s += tube([SH2, E2], [170, 150], his, { seed: 72670, w: 3.4 }) + tube([E2, H], [140, 112], his, { seed: 72671, w: 3.4 }) + shape(pp(1100, 1600, 1180, 1560, 1180, 1900, 1060, 1900), BUS.boy.b, { seed: 72672, w: 3 }) + ink(pp(1080, 1660, 1180, 1640), { w: 14, col: BUS.boy.c }) + mitt(H[0], H[1], Math.atan2(H[0] - E2[0], -(H[1] - E2[1])) * 180 / PI, 100, his, { kind: "open", curl: 0.25 + 0.35 * lift, back: true, nails: true, seed: 72673, side: -1 }); void sc; }
  // the press marks on his hand after she lets go
  if (aA > 0.6) s += ink([[palm[0] - 20, palm[1] - 10], [palm[0] + 30, palm[1] + 20]], { w: 6, col: "#e8b8a0", op: 0.6 * (aA - 0.6) / 0.4 });
  const dx = 14 * Math.sin(t * 0.37), dy = 10 * Math.sin(t * 0.29 + 1), k = 1.75 + 0.02 * Math.sin(t * 0.23);
  return `<g transform="translate(${n(560 + dx)} ${n(1180 + dy)}) scale(${k.toFixed(4)}) translate(-580 -1150)">${s}</g>`;
}
export function handsHold(o = {}) {
  const ap = o.apart || 0, t = o.t || 0; let s = `<rect width="1080" height="1920" fill="#120c0e"/>`;
  // r2 (Sol 20): the van's REAR DOORS across the top: two ribbed metal leaves, the bright seam between them, the handle bar
  // + lock rod; o.door 0..1 the right leaf swings open (it narrows toward its hinge) onto the night: dark blue sky, stars, a pole lamp
  // r3 (Sol 20): the right leaf SWINGS on its hinge at the right edge: its free edge sweeps right while it grows taller (it comes
  // toward us) and goes edge-on; the cold night light spreads in one smooth wedge, not bands
  const dr = clamp(o.door ?? 0), th = ease(dr) * PI / 2, hx = 1100 - 556 * Math.cos(th), grow = 260 * Math.sin(th);
  s += `<path d="M-20,-20L1100,-20L1100,620L-20,640Z" fill="#141c30"/>`;
  if (dr > 0) { for (let i = 0; i < 26; i++) s += `<circle cx="${n(560 + 520 * h2(i, 1, 73))}" cy="${n(20 + 520 * h2(i, 2, 73))}" r="${n(1.5 + 2 * h2(i, 3, 73))}" fill="#dfe8ff" opacity="0.8"/>`; s += `<path d="M640,620L652,140L664,140L676,620Z" fill="#2a3246"/>` + halo(658, 140, 120, "#cfe0ff", 0.7, 72110) + `<path d="M540,0L1080,0L1080,620L540,630Z" fill="#bfd0e8" opacity="${n(0.12 * dr)}"/>`; }
  s += poly(pp(-20, -20, 536, -20, 536, 628, -20, 640), "#5e5850", { seed: 72100, w: 4 }) + (hx < 1096 ? poly(pp(hx, -20 - grow, 1100, -20, 1100, 612, hx, 628 + grow), mix("#66605a", "#9aa4b4", 0.3 * dr), { seed: 72103, w: 4 }) : "");
  for (let k = 0; k < 5; k++) s += ink(pp(40 + k * 100, 20, 40 + k * 100, 610), { w: 5, col: "#4a453f", op: 0.7 }) + (hx < 1080 ? ink(pp(lerp(hx, 1100, k / 5 + 0.1), 20 - grow * (1 - k / 5 - 0.1), lerp(hx, 1100, k / 5 + 0.1), 610 + grow * (1 - k / 5 - 0.1)), { w: 5, col: "#4a453f", op: 0.7 }) : "");
  s += ink(pp(470, 300, 520, 300), { w: 16, col: "#2a2622" }) + ink(pp(500, 40, 500, 600), { w: 9, col: "#8a8478", op: 0.9 }) + ink(pp(-20, 610, 536, 600), { w: 4, col: "#2a1e14", op: 0.8 });
  if (dr < 0.02) s += poly(pp(537, -20, 543, -20, 543, 630, 537, 630), "#ffe7b0", { w: 1.2 }) + `<path d="M537,620L543,620L700,1900L380,1900Z" fill="#ffe7b0" opacity="0.06"/>`;   // the seam: one line of daylight
  s += `<path d="M-20,640L1100,600L1100,1920L-20,1920Z" fill="#1e1410"/>` + grain(0, 640, 1080, 1280, { seed: 72102, dens: 0.15, col: "#3a2a20" });
  // hairline slits: 4 parallel diagonals (4-6 px), dust in them
  for (let k = 0; k < 4; k++) { const x0 = 760 + k * 120; s += `<path d="M${x0},640L${x0 + 5},640L${x0 - 540},1920L${x0 - 546},1920Z" fill="#ffe2a8" opacity="${n(0.32 * (1 - ap))}" style="mix-blend-mode:screen"/>`; }
  const dk = ease(dr); if (dk > 0) { const gl = uid("vl"); s += `<linearGradient id="${gl}" x1="0" y1="600" x2="0" y2="1920" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#bfd0e8" stop-opacity="${n(0.4 * dk)}"/><stop offset="1" stop-color="#bfd0e8" stop-opacity="${n(0.08 * dk)}"/></linearGradient><path d="M544,620L${n(hx)},620L1100,1920L${n(lerp(540, 200, dk))},1920Z" fill="url(#${gl})" style="mix-blend-mode:screen"/>`; }
  s += vanGrip(t, o);
  if (o.bladeOff != null && ap < 0.05) { const bx = 560 + (o.bladeOff || 0); s += `<path d="M${n(bx)},640L${n(bx + 10)},640L${n(bx - 520)},1920L${n(bx - 532)},1920Z" fill="#ffe2a8" opacity="0.35" style="mix-blend-mode:screen"/>`; }   // the one slit's blade of light drifting over the hands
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
  // r3 (Sol 37): the buried trailer reads as a room: its section lit warm from inside (the torch below the hatch), wall ribs,
  // the ladder going on down to the floor, the kids' heads round the foot of it
  s += sec([[-1.5, Y], [1.5, Y], [1.5, Y - 0.05], [-1.5, Y - 0.05]], "#9a9184", 92200) + sec([[-1.5, Y - 0.05], [1.5, Y - 0.05], [1.5, -6], [-1.5, -6]], o.open ? "#3a281a" : "#120a08", 92201);
  if (o.open) { const gc = proj(K, [0, Y - 0.6, -0.005]); if (gc) { const r = pxAt(K, [0, Y - 0.6, 0]) * 1.4, gid = uid("tg"); s += `<radialGradient id="${gid}" cx="${n(gc[0])}" cy="${n(gc[1])}" r="${n(r)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffcc7a" stop-opacity="0.7"/><stop offset="1" stop-color="#ffcc7a" stop-opacity="0"/></radialGradient><rect width="1080" height="1920" fill="url(#${gid})"/>`; } }
  for (let k = 0; k < 7; k++) { const x = -1.3 + k * 0.42; s += sec([[x, Y - 0.06], [x + 0.06, Y - 0.06], [x + 0.06, -6], [x, -6]], o.open ? "#5a4030" : "#2a1a12", 92210 + k); }
  if (o.open) { for (const dx of [-0.2, 0.2]) s += ink3(K, [[dx, Y, -0.006], [dx, Y - 2.3, -0.006]], { w: clamp(pxAt(K, [0, Y - 1, 0]) * 0.03, 2, 10), col: "#c8a870" }); for (let k = 0; k < 6; k++) { const y = Y - 0.3 - k * 0.38; s += ink3(K, [[-0.2, y, -0.006], [0.2, y, -0.006]], { w: clamp(pxAt(K, [0, y, 0]) * 0.022, 1.5, 7), col: "#d8bc88" }); }
    s += sec([[-1.5, Y - 2.4], [1.5, Y - 2.4], [1.5, Y - 2.25], [-1.5, Y - 2.25]], "#d8cdb6", 92202);
    for (let i = 0; i < 7; i++) { const p = [-1.2 + i * 0.4 + 0.1 * h2(i, 1, 92), Y - 2.12 + 0.05 * h2(i, 2, 92), -0.007], q = proj(K, p); if (!q) continue; const r = pxAt(K, p) * 0.11; s += shape(pp(q[0] - r * 1.4, q[1] + r * 2.2, q[0] - r * 1.3, q[1] + r * 0.9, q[0] + r * 1.3, q[1] + r * 0.9, q[0] + r * 1.4, q[1] + r * 2.2), SHIRTS[i % SHIRTS.length], { line: false }) + shape(ell(q[0], q[1], r, r * 1.1, 10), HAIRS[i % HAIRS.length], { line: false }); } }
  s += sec([[-0.45, Y], [0.45, Y], [0.45, bT], [-0.45, bT]], "#1a0e08", 92220) + sec([[-0.47, Y], [-0.43, Y], [-0.43, bT], [-0.47, bT]], "#b98a56", 92221) + sec([[0.43, Y], [0.47, Y], [0.47, bT], [0.43, bT]], "#b98a56", 92222) + sec([[-0.47, bT], [0.47, bT], [0.47, bT + 0.04], [-0.47, bT + 0.04]], "#c49a62", 92223) + sec([[-0.45, Y + 0.02], [0.45, Y + 0.02], [0.45, Y + 0.06], [-0.45, Y + 0.06]], "#7a7064", 92224);
  if (!o.open) s += sec([[-0.42, bT + 0.04], [-0.02, bT + 0.04], [-0.02, bT + 0.42], [-0.42, bT + 0.42]], "#2c2a2c", 92230) + sec([[0.04, bT + 0.04], [0.42, bT + 0.04], [0.42, bT + 0.4], [0.04, bT + 0.4]], "#2c3a34", 92231);
  else {   // r2 (Sol 37): while the kids go down: the shaft dug open from the box to the surface (night air in it), the ladder in it, the box open, the covers + batteries set aside on the ground
    s += sec([[-0.5, bT], [0.5, bT], [0.95, 0.02], [-0.95, 0.02]], "#141a34", 92240) + sec([[-0.5, bT], [-0.44, bT], [-0.86, 0.02], [-0.95, 0.02]], "#6a4a30", 92241) + sec([[0.44, bT], [0.5, bT], [0.95, 0.02], [0.86, 0.02]], "#6a4a30", 92242);
    for (const dx of [-0.2, 0.2]) s += ink3(K, [[dx, Y + 0.05, -0.006], [dx * 1.2, 0.5, -0.006]], { w: clamp(pxAt(K, [0, -1, 0]) * 0.03, 2, 10), col: "#e2c690" });
    for (let k = 0; k < 9; k++) { const y = Y + 0.3 + k * 0.42; s += ink3(K, [[-0.2, y, -0.006], [0.2, y, -0.006]], { w: clamp(pxAt(K, [0, y, 0]) * 0.022, 1.5, 7), col: "#e8d0a0" }); }
    s += sec([[1.3, 0.0], [1.68, 0.0], [1.68, 0.38], [1.3, 0.38]], "#2c2a2c", 92243) + sec([[1.74, 0.0], [2.1, 0.0], [2.1, 0.36], [1.74, 0.36]], "#2c3a34", 92244) + sec([[-1.9, 0.0], [-1.0, 0.0], [-1.0, 0.08], [-1.9, 0.12]], "#b98a56", 92245); }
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
  // the vent pipe: straight up, a cast 90-degree elbow, a short horizontal run with a cap (fix 15)
  { const pc = toneB(Ls, "#6a6a70", [0.82, GY + 0.3, 1.95], [1, 0, 0.5]), E = [0.82, GY + 0.62, 1.95]; S.add([0.82, GY + 0.3, 1.95], tube3(K, [[0.82, Yt - 0.5, 1.95], E], [0.055, 0.055], pc, { seed: 93200, w: 2.4 }) + tube3(K, [vadd(E, [0, -0.04, 0]), vadd(E, [0, 0.05, 0]), vadd(E, [0.05, 0.075, 0]), vadd(E, [0.12, 0.075, 0])], [0.068, 0.07, 0.07, 0.068], mix(pc, "#3a3a40", 0.2), { seed: 93201, w: 2.4 }) + tube3(K, [vadd(E, [0.11, 0.075, 0]), vadd(E, [0.36, 0.075, 0])], [0.055, 0.055], pc, { seed: 93202, w: 2.4 }) + tube3(K, [vadd(E, [0.35, 0.075, 0]), vadd(E, [0.39, 0.075, 0])], [0.068, 0.068], "#4a4a50", { seed: 93203, w: 2.2 }), -0.2); }
  // shovel marks: curved scoop bites in the pit walls (fix 15)
  for (let k = 0; k < 10; k++) { const sd = k % 2 ? 1 : -1, z = lerp(0.35, 1.55, h2(k, 1, 97)), y = lerp(Yt + 0.15, GY - 0.12, h2(k, 2, 97)), x = sd > 0 ? x1 - 0.004 : x0 + 0.004, pts = Array.from({ length: 7 }, (_, i) => { const u = i / 6 - 0.5; return [x, y - 0.06 * (1 - 4 * u * u), z + u * 0.22]; }); s += ink3(K, pts, { w: clamp(pxAt(K, [x, y, z]) * 0.014, 1, 6), col: "#2e1c10", op: 0.75, taper: 0.4 }) + ink3(K, pts.map((q) => [q[0], q[1] - 0.012, q[2]]), { w: clamp(pxAt(K, [x, y, z]) * 0.008, 0.8, 4), col: "#8a6440", op: 0.6, taper: 0.4 }); }
  cardAt(S, K, [1.1, GY, 2.3], 0.0011, () => WA.sconce ? lanternGround() : "", -0.3);
  // the shovel left standing upright, blade driven into the spoil heap beside the pit (fix 10: no floating arm)
  if (o.shovel !== false) { const B0 = [0.78, GY + 0.02, 0.15], hp = [[0.6, GY, -0.15], [1.0, GY, -0.05], [1.05, GY, 0.35], [0.7, GY, 0.45], [0.5, GY, 0.2]], hq = P3(K, hp.map((q) => vadd(q, [0, 0.005, 0])));
    let f = hq ? shape(hq, toneB(Ls, "#6a4a30", B0, [0, 1, 0]), { seed: 93210, w: 2.4 }) : ""; const hp2 = P3(K, [[0.66, GY + 0.1, -0.05], [0.92, GY + 0.12, 0.02], [0.92, GY + 0.1, 0.3], [0.68, GY + 0.08, 0.32]]); if (hp2) f += shape(hp2, toneB(Ls, "#7a5638", B0, [0, 1, 0]), { seed: 93211, w: 2 });
    const bl = P3(K, [[0.68, GY + 0.1, 0.15], [0.88, GY + 0.1, 0.15], [0.86, GY + 0.26, 0.15], [0.7, GY + 0.26, 0.15]]); if (bl) f += poly(bl, "#7a7a80", { seed: 93212, w: 2.4 });
    f += tube3(K, [[0.78, GY + 0.24, 0.15], [0.79, GY + 1.12, 0.17]], [0.022, 0.02], "#a8784a", { seed: 93213, w: 2 }) + tube3(K, [[0.73, GY + 1.12, 0.17], [0.73, GY + 1.22, 0.17], [0.85, GY + 1.22, 0.17], [0.85, GY + 1.12, 0.17]], [0.012, 0.012, 0.012, 0.012], "#a8784a", { seed: 93214, w: 1.8 });
    S.add(vadd(B0, [0, 0.4, 0]), f, -0.4); }
  s += S.out();
  const vg = uid("hv"); s += `<radialGradient id="${vg}" cx="560" cy="1000" r="1100" gradientUnits="userSpaceOnUse"><stop offset="0.5" stop-color="#0a0a20" stop-opacity="0"/><stop offset="1" stop-color="#05050f" stop-opacity="0.7"/></radialGradient><rect width="1080" height="1920" fill="url(#${vg})"/>`;
  return s;
}
function lanternGround() { let s = shape(ell(0, 0, 120, 30, 14), "#2a2420", { line: false }) + poly(pp(-70, 0, 70, 0, 60, -40, -60, -40), "#a8281c", { seed: 93300, w: 3 }) + poly(pp(-50, -40, 50, -40, 56, -200, -56, -200), "#ffe6a0", { seed: 93301, w: 3 }) + shape(pp(0, -70, 16, -110, 0, -150, -16, -110), "#ffb43c", { seed: 93302, w: 2 }) + poly(pp(-64, -200, 64, -200, 40, -240, -40, -240), "#a8281c", { seed: 93303, w: 3 }) + ink(pp(-50, -240, 0, -320, 50, -240), { w: 5 }); return s + halo(0, -120, 260, "#ffd38a", 0.9, 93310); }
// ================================================================ THE SEND MOMENT (S18, round 2): from below, up the dug hole. Near-black soil
// walls lit only where the ray touches; a jagged opening (no outline) with grass, pebbles + two splintered board ends, an
// 8 pm sky inside; ONE hard gold ray down to the lower left (split by the boards into 2 thin side blades), dust ONLY in
// the ray as short streaks rushing up; his caked hand hooked over the lower edge, the ray between two fingers.
// Screen-composed. o: rise 0..1 (the hand pulls the clod away), face true (his upturned cheek + eye in the ray, bottom).
export function sendRay(t = 0, o = {}) {
  const opn = clamp(o.open ?? 1), ox = 600, oy = 360, ang = 18 * PI / 180, OS = 2.0 * lerp(0.22, 1, opn), ux = -Math.sin(ang), uy = Math.cos(ang), rise = o.rise ?? 1;
  const R = (d, off) => [ox + ux * d - uy * off, oy + uy * d + ux * off];   // point d along the ray, off across it
  let s = `<rect width="1080" height="1920" fill="#1c120c"/>`;
  // the shaft: ragged near-black rings, a few roots + stones, lit only inside the ray (drawn later by clipping)
  const rings = [[1300, "#160e09"], [1000, "#1c120c"], [760, "#24170f"], [560, "#2c1c12"], [400, "#342114"], [280, "#3a2416"]];
  const ringSvg = (lit) => rings.map(([R0, c], j) => { const pts = []; for (let i = 0; i < 32; i++) { const a = i / 32 * 2 * PI, r = R0 * (0.84 + 0.28 * h2(j, i, 95)); pts.push([ox - 40 + Math.cos(a) * r * 0.95, oy + 260 * (1 - j / 5) + Math.sin(a) * r * 1.15]); } return shape(pts, lit ? mix(c, "#c8884a", 0.55) : c, { seed: 94000 + j, w: 3, jit: 6 }); }).join("");
  s += ringSvg(false);
  for (let i = 0; i < 14; i++) { const a = h2(i, 1, 96) * 2 * PI, r0 = 260 + 500 * h2(i, 2, 96), x = ox + Math.cos(a) * r0, y = oy + 200 + Math.sin(a) * r0 * 1.1; s += ink(pp(x, y, x + 14 * (h2(i, 3, 96) - 0.5), y + 50, x + 8, y + 110 + 60 * h2(i, 4, 96)), { w: 4 + 4 * h2(i, 5, 96), col: "#4a3220", op: 0.9, taper: 0.5 }); }
  // the opening: jagged, no outline; sky gradient inside (gold at the bottom, violet at the top), hotter rim
  const op = []; for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI, r = 100 * OS * (0.8 + 0.35 * h2(i, 7, 97)); op.push([ox + Math.cos(a) * r, oy + Math.sin(a) * r * 0.82]); }
  const gid = uid("sk"); s += `<linearGradient id="${gid}" x1="0" y1="${oy - 90 * OS}" x2="0" y2="${oy + 90 * OS}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8e6fa8"/><stop offset="0.5" stop-color="#e88b6a"/><stop offset="1" stop-color="#f6b35a"/></linearGradient>`;
  s += `<path d="${pth(op.map(([x, y]) => [ox + (x - ox) * 1.14, oy + (y - oy) * 1.14]))}Z" fill="#ffe2a0"/><path d="${pth(op)}Z" fill="url(#${gid})"/>`;
  s += `<g transform="translate(${ox} ${oy}) scale(${OS}) translate(${-ox} ${-oy})">`;
  for (let i = 0; i < 5; i++) { const x = ox - 80 + i * 36, y = oy - 76 + 10 * Math.sin(i); s += ink(pp(x, y + 8, x + 6, y - 30 - 20 * h2(i, 1, 98), x + 18, y - 56 - 20 * h2(i, 2, 98)), { w: 5, col: "#2a1a12", taper: 0.6 }); }
  s += shape(ell(ox + 70, oy - 66, 16, 10, 8), "#2a1a12", { line: false }) + shape(ell(ox - 96, oy - 30, 12, 9, 8), "#2a1a12", { line: false });
  // two splintered board ends across the edge (one bent nail): they split the ray
  s += poly(pp(ox - 150, oy - 40, ox - 40, oy - 70, ox - 34, oy - 52, ox - 60, oy - 46, ox - 80, oy - 52, ox - 146, oy - 18), "#d8b278", { seed: 98000, w: 3 }) + ink(pp(ox - 50, oy - 64, ox - 42, oy - 84, ox - 26, oy - 88), { w: 4, col: "#5a5a60" });   // r3 (Sol 16): the splintered board ends sit on the far edge, clear of his fingers
  s += poly(pp(ox + 60, oy - 60, ox + 160, oy - 86, ox + 168, oy - 66, ox + 130, oy - 62, ox + 114, oy - 48, ox + 70, oy - 38), "#c9a066", { seed: 98001, w: 3 });
  s += `</g>`;
  // r3 (Sol 29): the last plug of soil first fills the torn opening (light only round its rim), then drops out past his arm
  const pf = ramp(opn, 0.3, 0.62); if (pf < 1) { const py = oy + 1300 * pf * pf, k = 100 * OS / 70; s += g(shape(pp(-70, -40, -10, -62, 60, -50, 78, 0, 50, 46, -20, 56, -74, 26), "#3a2414", { seed: 98005, w: 3 }) + dots(-60, -50, 120, 90, 14, { seed: 98006, col: "#5a3a20", r0: 4 }), { x: ox, y: py, sx: k * (1 - 0.3 * pf) }); }
  // THE RAY: core + edges, hard, 100 px at the opening -> 250 px at the bottom; the soil it touches lights up
  const rayK = ease(ramp(opn, 0.28, 0.55)), Lr = 1900, w0 = 80 * lerp(0.1, 1, opn) * rayK, w1 = 170 * lerp(0.12, 1, opn) * rayK, quad = (a, b) => [R(0, -a), R(0, a), R(Lr, b), R(Lr, -b)];
  const rid = uid("ry"); s += `<clipPath id="${rid}"><path d="${pth(quad(w0 + 10 * rayK, w1 + 20 * rayK))}Z"/></clipPath><g clip-path="url(#${rid})">${ringSvg(true)}</g>`;
  s += `<path d="${pth(quad(w0, w1))}Z" fill="#ff9a3c" opacity="0.75"/><path d="${pth(quad(w0 * 0.7, w1 * 0.7))}Z" fill="#ffd27a"/><path d="${pth(quad(w0 * 0.35, w1 * 0.35))}Z" fill="#ffe8b0" opacity="0.8"/>`;
  if (opn > 0.5) for (const [a, w] of [[-w0 - 22, 8], [w0 + 30, 6], [w0 + 52, 5]]) s += `<path d="${pth([R(0, a - w), R(0, a + w), R(Lr, a * 2.4 + w * 2), R(Lr, a * 2.4 - w * 2)])}Z" fill="#ffc870" opacity="0.6"/>`;
  // dust ONLY in the ray: streaks rushing up toward the hole, halos on the big ones
  const md = []; for (let i = 0; i < 180; i++) { const v = (h2(i, 1, 99) + 1 - (t * 0.12 * (0.6 + h2(i, 2, 99))) % 1) % 1, d = 60 + v * (Lr - 200), wv = lerp(w0, w1, d / Lr) * 0.9, off = (h2(i, 3, 99) - 0.5) * 2 * wv, sz = [2, 2, 2, 4, 4, 8][Math.floor(h2(i, 4, 99) * 6)]; md.push([...R(d, off), sz]); }
  for (const [x, y, sz] of md.filter((_, i) => h2(i, 5, 99) < rayK)) { if (sz > 6) s += `<circle cx="${n(x)}" cy="${n(y)}" r="14" fill="#fff1c4" opacity="0.25"/>`; const L = 6 + sz; s += `<path d="M${n(x - ux * L * 0.5 - 0.5 * sz)},${n(y - uy * L * 0.5)}L${n(x + ux * L * 0.5)},${n(y + uy * L * 0.5)}" stroke="#fff1c4" stroke-width="${n(sz * 0.8)}" stroke-linecap="round" opacity="0.95"/>`; }
  // optional: the ray lands on his upturned cheek + one eye at the bottom (dust on the lashes)
  if (o.face) { const fc = R(1450, -40); s += shape(pp(fc[0] - 260, 1940, fc[0] - 240, fc[1] - 60, fc[0] - 120, fc[1] - 150, fc[0] + 40, fc[1] - 120, fc[0] + 130, fc[1] + 20, fc[0] + 160, 1940), "#7a4a30", { seed: 98100, w: 4 }); const id2 = uid("fc"); s += `<clipPath id="${id2}"><path d="${pth(quad(w0 + 6, w1 + 10))}Z"/></clipPath><g clip-path="url(#${id2})">` + shape(pp(fc[0] - 260, 1940, fc[0] - 240, fc[1] - 60, fc[0] - 120, fc[1] - 150, fc[0] + 40, fc[1] - 120, fc[0] + 130, fc[1] + 20, fc[0] + 160, 1940), "#f2b38f", { line: false }) + `</g>` + shape(ell(fc[0] - 40, fc[1] - 20, 40, 24, 12), "#fbf4ea", { seed: 98101, w: 3 }) + `<circle cx="${n(fc[0] - 28)}" cy="${n(fc[1] - 34)}" r="15" fill="${PAL.ink}"/><circle cx="${n(fc[0] - 33)}" cy="${n(fc[1] - 40)}" r="5" fill="#fff"/>` + ink(pp(fc[0] - 84, fc[1] - 18, fc[0] - 40, fc[1] - 48, fc[0] + 4, fc[1] - 22), { w: 7, taper: 0.3 }) + dotsP([[fc[0] - 60, fc[1] - 46, 2.5], [fc[0] - 40, fc[1] - 50, 2], [fc[0] - 18, fc[1] - 44, 2.5]], "#c8a070", 1) + ink(pp(fc[0] - 90, fc[1] - 80, fc[0] - 30, fc[1] - 96, fc[0] + 20, fc[1] - 80), { w: 9, col: "#4a2a14", taper: 0.4 }); }
  // THE HAND (r1, glitch H7): his ONE arm comes up from his shoulder at the bottom right (striped sleeve, big, near us),
  // the forearm short + foreshortened up to the caked hand hooked over the near edge of the opening (1.7x), the ray beside it
  const lit = "#f2b38f", sd_ = "#b8704f", HK = 1.7, hx = ox - 20, hy = oy + 150 - 30 * rise, wr = [hx + 10, hy + 170 * HK];
  s += tube([[1000, 2050], [1010, 1520], [880, 1260], wr], [400, 300, 230, 190], sd_, { seed: 98210, w: 4.4 }) + ink([[980, 1700], [990, 1520], [860, 1300], [wr[0] + 50, wr[1] + 20]], { w: 36, col: lit, op: 0.8, taper: 0.3 }) + shape(ell(1030, 1510, 80, 60, 12), mix(sd_, "#000000", 0.18), { line: false }).replace("/>", ' opacity="0.6"/>') + fine(pp(960, 1500, 990, 1470, 1030, 1468), { w: 3, seed: 98212 });   // r3 (Sol B6): the elbow carried over from S17
  s += dots(wr[0] - 60, wr[1], 300, 600, 60, { seed: 98211, col: "#9a8a78", r0: 5, op: 0.5 });   // dust-grey to the wrist
  s += shape(pp(700, 2000, 690, 1780, 820, 1660, 1100, 1640, 1100, 2000), BUS.boy.b, { seed: 98200, w: 4.4 });
  { const id = uid("sv"); s += `<clipPath id="${id}"><path d="M700,2000L690,1780L820,1660L1100,1640L1100,2000Z"/></clipPath><g clip-path="url(#${id})">` + Array.from({ length: 9 }, (_, k) => `<path d="M650,${1640 + k * 46}L1120,${1610 + k * 46}L1120,${1626 + k * 46}L650,${1656 + k * 46}Z" fill="${k % 2 ? BUS.boy.a : BUS.boy.c}"/>`).join("") + `</g>`; }
  s += `<g transform="translate(${n(hx)} ${n(hy)}) scale(${HK}) translate(${n(-hx)} ${n(-hy)})">`;
  // palm (back of the hand toward us) + 4 hooked fingers over the rim; the gap between the 2nd + 3rd finger lets the ray through
  s += shape(pp(hx - 115, hy + 170, hx - 120, hy + 60, hx - 60, hy + 10, hx + 70, hy + 6, hx + 118, hy + 60, hx + 112, hy + 170), sd_, { seed: 98220, w: 4 });
  // r2 (Sol 16): four separate fingers, one skin tone: knuckle bumps, a joint crease, the last joint hooked over the rim
  // (a rounded tip with a pale nail facing us), dark gaps between them; the ray's light only as a rim on their edges
  const fx = [-84, -30, 30, 86]; fx.forEach((x, i) => { const top = hy - 34 - (i === 1 || i === 2 ? 14 : 0), xt = hx + x + 8;
    s += tube(pp(hx + x, hy + 50, hx + x + 4, top + 30, xt, top), [50, 46, 42], sd_, { seed: 98230 + i, w: 3.6 }) + shape(ell(hx + x, hy + 34, 20, 13, 8), mix(sd_, "#ffffff", 0.22), { line: false }) + fine(pp(hx + x - 14, top + 34, hx + x + 16, top + 32), { seed: 98234 + i, w: 2.2 });
    s += shape(ell(xt, top - 6, 24, 20, 10), sd_, { seed: 98238 + i, w: 3 }) + shape(ell(xt, top + 2, 13, 10, 8), "#e8b8a0", { seed: 98242 + i, w: 1.8 }) + ink(pp(xt - 10, top + 9, xt + 10, top + 9), { w: 3, col: "#3a2416", op: 0.7 }); });
  for (let i = 0; i < 3; i++) s += ink(pp(hx + (fx[i] + fx[i + 1]) / 2 + 2, hy + 44, hx + (fx[i] + fx[i + 1]) / 2 + 6, hy - 20), { w: 3, col: "#2a160c", op: 0.8 });
  s += dots(hx - 110, hy + 10, 220, 140, 26, { seed: 98236, col: "#8a7a68", r0: 3, op: 0.8 });
  s += tube(pp(hx - 110, hy + 150, hx - 170, hy + 90, hx - 178, hy + 20), [62, 54, 46], sd_, { seed: 98240, w: 3.4 });   // thumb braced on the wall
  s += `</g>`;
  // the clod he pulls away + crumbs falling
  { const cf = ramp(opn, 0.5, 0.95); if (cf < 1) s += g(shape(pp(-50, -10, 0, -40, 50, -20, 40, 30, -30, 40), "#4a2e18", { seed: 98250, w: 3 }), { x: hx - 220 - 60 * cf, y: hy - 10 + 1200 * cf * cf, r: 200 * cf }); }   // r3 (Sol 16): the clod he pulls away falls clear, nothing stays on his fingers
  for (let i = 0; i < 10; i++) { const ph = (h2(i, 1, 100) + t * 0.6) % 1, x = hx - 120 + (h2(i, 2, 100) - 0.5) * 220 + ph * 80 * (h2(i, 3, 100) - 0.5), y = hy + 60 + ph * 900, r = 5 + 10 * ph * h2(i, 4, 100); s += shape(pp(x - r, y, x, y - r, x + r, y, x, y + r * 0.8), "#3a2414", { seed: 98260 + i, w: 1.8 }); }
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
// the payoff (S21, round 2): screen-composed at grass height. Low sun (5 degrees) behind left, sky #F7C56B -> #E99A6A -> #8C6FA6,
// the far quarry wall + two eucalyptus in silhouette, angular gravel chips with long shadows toward the camera, the hole
// with splintered planks, a battery on its side + cable, the vent pipe stub; Mike on his belly at the rim (upper right),
// brows up, mouth open with effort, other hand flat on a board, arm locked; the cast girl rising from the hole, dusty, eyes
// nearly shut, BOTH her hands round his one hand (gripArt, same pose/angle/place as the van). o.pull 0..1.
export function rescueFront(t = 0, o = {}) {
  // r1 (glitch B5/H9): a low camera just behind the girl in the hole. Mike lies on his belly on the far rim, facing us: head,
  // shoulders, his striped back running away from us; one arm reaching straight down into the hole (sleeve, short
  // foreshortened forearm, hand), the other braced flat on the ground. The girl (from behind: pigtails, pink top, cut by the
  // frame bottom) rises toward him, her two small fists round his one hand (gripArt). o.pull 0..1; o.reach: S20, no girl
  // yet, his open hand reaching down into the dark.
  const pull = o.pull ?? 0.5, rim = "#ffd98a", HZ = 600; let s = "";
  const gid = uid("pf"); s += `<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="${HZ}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8c6fa6"/><stop offset="0.45" stop-color="#c98a8a"/><stop offset="0.75" stop-color="#e99a6a"/><stop offset="1" stop-color="#f7c56b"/></linearGradient><rect width="1080" height="1920" fill="url(#${gid})"/>`;
  s += halo(820, HZ - 20, 480, "#ffe6a0", 1, 99000) + shape(ell(820, HZ - 30, 48, 46, 16), "#fff6d8", { line: false });
  s += shape(pp(-20, HZ, -20, HZ - 90, 160, HZ - 100, 300, HZ - 140, 420, HZ - 120, 560, HZ - 160, 700, HZ - 140, 900, HZ - 170, 1100, HZ - 150, 1100, HZ), "#7a4a4a", { seed: 99010, w: 3 });
  for (const [x, h] of [[180, 300], [300, 220]]) { s += tube(pp(x, HZ, x - 6, HZ - h * 0.6, x + 10, HZ - h), [16, 12, 8], "#4a2e30", { seed: 99020 + x, w: 2 }); for (let k = 0; k < 7; k++) { const cx = x + (h2(k, 1, x) - 0.5) * h * 0.7, cy = HZ - h * (0.65 + 0.35 * h2(k, 2, x)); s += shape(pp(cx - 50, cy, cx - 20, cy - 26, cx + 30, cy - 22, cx + 56, cy + 4, cx + 20, cy + 30, cx - 30, cy + 26), "#4a3a40", { seed: 99030 + k + x, w: 2 }); } }
  s += `<rect x="0" y="${HZ}" width="1080" height="${1920 - HZ}" fill="#b89a74"/><path d="M0,${HZ}L1080,${HZ}L1080,${HZ + 160}L0,${HZ + 160}Z" fill="#e0b070" opacity="0.55"/>`;
  // gravel chips, long shadows toward the camera (the sun is behind Mike)
  for (let i = 0; i < 160; i++) { const x = h2(i, 2, 99) * 1100 - 10, yv = h2(i, 3, 99), y = HZ + 20 + 560 * yv, r = (4 + 9 * h2(i, 4, 99)) * (0.4 + yv); s += `<path d="M${n(x - r)},${n(y)}L${n(x - r * 1.6)},${n(y + r * 2.6)}L${n(x + r * 0.6)},${n(y + r * 2.6)}Z" fill="#6a4a34" opacity="0.25"/>` + shape(pp(x - r, y, x - r * 0.3, y - r * 0.8, x + r * 0.8, y - r * 0.5, x + r, y + r * 0.3, x, y + r * 0.6), mix("#e0c49a", "#a08060", h2(i, 5, 99)), { seed: 99100 + i, w: 1.6 }); }
  // the hole: spoil ring, the dark mouth filling the bottom of the frame, two splintered planks at the far rim, the pipe stub
  s += shape(ell(540, 1720, 700, 620, 30), "#7a5436", { seed: 99200, w: 3, jit: 14 }) + shape(ell(530, 1740, 600, 560, 30), "#140a06", { seed: 99201, w: 3, jit: 8 });
  for (const [x, y, a, l] of [[140, 1230, -22, 260], [900, 1240, 26, 240]]) s += g(poly(pp(-l / 2, -14, l / 2 - 30, -14, l / 2, -4, l / 2 - 20, 2, l / 2 - 6, 12, -l / 2, 14), "#d8b278", { seed: 99210 + x, w: 3 }) + ink(pp(-l / 2 + 20, -2, l / 2 - 60, 0), { w: 2, col: "#8a6a44", op: 0.7 }), { x, y, r: a });
  s += tube(pp(990, 1100, 990, 1010, 1004, 990, 1024, 988), [26, 26, 28, 30], "#9a9aa2", { seed: 99230, w: 2.4 });
  // Mike on his belly on the far rim: his back (striped tee) runs away from us up the frame, his legs hidden behind it
  const bk = pp(330, 1150, 360, 1040, 440, 900, 620, 900, 700, 1040, 730, 1150), id = uid("pb");
  s += shape(bk, BUS.boy.b, { seed: 99300, w: 4 }) + `<clipPath id="${id}"><path d="M${bk.map((q) => q.map(n).join(",")).join("L")}Z"/></clipPath><g clip-path="url(#${id})">` + Array.from({ length: 9 }, (_, k) => `<path d="M300,${900 + k * 30}L760,${900 + k * 30}L760,${910 + k * 30}L300,${910 + k * 30}Z" fill="${k % 2 ? BUS.boy.a : BUS.boy.c}"/>`).join("") + `<rect width="1080" height="1920" fill="#5a2a14" opacity="0.18"/></g>` + ink(pp(440, 904, 530, 890, 620, 904), { w: 7, col: rim, op: 0.9, taper: 0.2 });
  // his braced arm (screen right): short sleeve, forearm, the hand flat on the gravel
  const sk = "#e0a07a", skS = "#a86a4a";
  s += tube(pp(690, 1090, 790, 1150, 880, 1170), [92, 82, 74], sk, { seed: 99310, w: 3.4 }) + shape(pp(660, 1040, 760, 1080, 770, 1170, 680, 1160), BUS.boy.b, { seed: 99311, w: 3 }) + ink(pp(700, 1070, 740, 1170), { w: 9, col: BUS.boy.c }) + mitt(880, 1170, 100, 82, sk, { kind: "flat", seed: 99312, side: -1 });
  // his reaching arm: the short sleeve on his shoulder, the forearm straight down toward us, foreshortened (gripArt)
  const W = [372, 1300 - 60 * pull], gp = { W, d: [0.04, 1], k: 0.95, cuff: 120, hisTo: [372, 1085], his: sk, hisS: skS, hers: "#f0b49a", hersS: "#b8745a", rim, pigtail: false, D2: undefined };
  if (o.reach) { s += tube([[372, 1090], [370, 1180], W], [100, 94, 86], sk, { seed: 99320, w: 3.4 }) + shape(pp(300, 1050, 440, 1060, 440, 1170, 300, 1160), BUS.boy.b, { seed: 99321, w: 3 }) + ink(pp(320, 1080, 330, 1160), { w: 9, col: BUS.boy.c }) + mitt(W[0], W[1], 178, 96, sk, { kind: "open", seed: 99322 }); }
  // his head, in front of his shoulders, looking down into the hole, effort; the gold rim on his hair
  if (!o.reach) {
    const gy = 1790 - 90 * pull;
    s += gripArt({ ...gp, sleeve: false, d2: [0.05, 1], herTo: [[700, 2000], [330, 2000]] }) + shape(pp(300, 1050, 440, 1060, 440, 1170, 300, 1160), BUS.boy.b, { seed: 99321, w: 3 }) + ink(pp(320, 1080, 330, 1160), { w: 9, col: BUS.boy.c }) + ink(pp(360, 1070, 372, 1165), { w: 9, col: BUS.boy.a });
    // the girl from behind (pigtails, pink top), rising, her shoulders cut by the frame bottom; a gold rim on her hair
    s += g(kidBust({ face: false, hs: "pig", seed: 21, shirt: BUS.girl.top, hair: BUS.girl.hair, dust: 1, skinI: 0, dk: 0.08 }), { x: 520, y: gy + 262 * 1.4, sx: 1.4 }) + ink(pp(420, gy - 100, 520, gy - 125, 620, gy - 100), { w: 8, col: rim, op: 0.8, taper: 0.4 });
  }
  // his head, in front of his shoulders, looking down into the hole, effort; the gold rim on his hair
  s += g(boyHead({ look: [0, 1], effort: 1, dk: 0.1 }), { x: 530, y: 1030, sx: 1.0 }) + ink(pp(440, 920, 530, 900, 620, 920), { w: 8, col: rim, op: 0.9, taper: 0.3 });
  return s;
}
// S19 opening (r2, Sol 30): Mike's eyes just above the dirt at the rim of the hole, the evening behind; o.look -1..1 (his
// eyes sweep left, then right). The broken soil lip in the foreground hides him below the nose.
export function eyesAtRim(t = 0, o = {}) {
  let s = quarryEmpty(t, {}); const lk = o.look ?? 0, rim = "#ffd98a";
  s += `<rect width="1080" height="1920" fill="#2a1a20" opacity="0.25"/>`;
  s += g(boyHead({ look: [lk, 0.05], dk: 0.12 }), { x: 560, y: 1150, sx: 3.6 }) + ink(pp(250, 820, 380, 680, 560, 640), { w: 14, col: rim, op: 0.6, taper: 0.3 });
  s += dots(330, 840, 460, 200, 30, { seed: 99800, col: "#8a6a4a", r0: 4, op: 0.8 });   // dust on his forehead + cheeks
  const lip = pp(-20, 1940, -20, 1330, 120, 1300, 260, 1336, 420, 1296, 560, 1320, 700, 1290, 860, 1330, 980, 1300, 1100, 1320, 1100, 1940);
  s += shape(lip, "#6a4a30", { seed: 99810, w: 4, jit: 8 }) + ink(lip.slice(1, -1), { w: 6, col: rim, op: 0.55, taper: 0.1 });
  for (let i = 0; i < 40; i++) { const x = h2(i, 1, 99) * 1080, y = 1340 + 560 * h2(i, 2, 99), r = 5 + 16 * h2(i, 3, 99); s += shape(pp(x - r, y, x - r * 0.3, y - r * 0.8, x + r * 0.8, y - r * 0.5, x + r, y + r * 0.3, x, y + r * 0.6), mix("#a07850", "#5a3a24", h2(i, 4, 99)), { seed: 99820 + i, w: 1.6 }); }
  return s;
}
// ================================================================ S20/S21 THE RESCUE, side-on (r2, Sol 1-3, 18, 31, 32): a low camera at ground level,
// evening. The hole in the gravel (rim ellipse, the dark shaft inside); Mike lies prone on the ground to the right, chest
// and hips flat on the dirt, legs off the right edge, his head over the rim, his free palm planted on the dirt; his other
// arm goes down into the hole. o.reach 0..1 (S20: from lookout to the hand down in the dark), o.look 0..1 (scanning ->
// focused down), o.catchA / o.catchB 0..1 (S21: her first hand rises into his + he closes on her wrist; her second hand
// grips his forearm), o.pull 0..1 (he takes her weight: hand, head, shoulders over the rim, her elbow planted at the end).
export function rescueSide(t = 0, o = {}) {
  // r3 (Sol 1-3, 18, 52, 61, B3, B8): o.widen 0..1 = he tears the hand-sized opening wide (clods drop in); reach = his arm goes
  // down (constant length: shoulder, elbow, wrist; the shoulder dips as he shifts his weight); catchA = her first hand rises
  // into his open palm, then his fingers close round her wrist; catchB = her second hand wraps his forearm; pull = he rocks
  // back and draws her up, her elbows bend, at the end her hand plants on the near rim and her knee comes up onto the ground
  const reach = o.reach ?? 1, look = o.look ?? 1, cA = o.catchA ?? 0, cB = o.catchB ?? 0, pull = o.pull ?? 0, wid = o.widen ?? 1, rim = "#ffd98a", HZ = 760, sk = "#e0a07a", skS = "#a86a4a";
  const hc = [420, 1240], rx = lerp(120, 250, ease(wid)), ry = rx * 0.58, nearY = (x) => hc[1] + ry * Math.sqrt(Math.max(0, 1 - ((x - hc[0]) / rx) ** 2)); let s = "";
  const gid = uid("rs"); s += `<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="${HZ}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8c6fa6"/><stop offset="0.5" stop-color="#d08a86"/><stop offset="0.8" stop-color="#ec9e68"/><stop offset="1" stop-color="#f7c56b"/></linearGradient><rect width="1080" height="1920" fill="url(#${gid})"/>`;
  s += halo(160, HZ - 30, 460, "#ffe6a0", 1, 99400) + shape(ell(160, HZ - 40, 46, 44, 16), "#fff6d8", { line: false });
  s += shape(pp(-20, HZ, -20, HZ - 70, 200, HZ - 90, 380, HZ - 140, 520, HZ - 120, 700, HZ - 160, 880, HZ - 130, 1100, HZ - 150, 1100, HZ), "#7a4a4a", { seed: 99410, w: 3 });
  for (const [x, h] of [[820, 300], [940, 220]]) { s += tube(pp(x, HZ, x - 6, HZ - h * 0.6, x + 10, HZ - h), [16, 12, 8], "#4a2e30", { seed: 99420 + x, w: 2 }); for (let k = 0; k < 7; k++) { const cx = x + (h2(k, 1, x) - 0.5) * h * 0.7, cy = HZ - h * (0.65 + 0.35 * h2(k, 2, x)); s += shape(pp(cx - 50, cy, cx - 20, cy - 26, cx + 30, cy - 22, cx + 56, cy + 4, cx + 20, cy + 30, cx - 30, cy + 26), "#4a3a40", { seed: 99430 + k + x, w: 2 }); } }
  s += `<rect x="0" y="${HZ}" width="1080" height="${1920 - HZ}" fill="#b89a74"/><path d="M0,${HZ}L1080,${HZ}L1080,${HZ + 200}L0,${HZ + 200}Z" fill="#e0b070" opacity="0.5"/>`;
  for (let i = 0; i < 120; i++) { const x = h2(i, 2, 98) * 1100 - 10, yv = h2(i, 3, 98), y = HZ + 20 + 1140 * yv ** 1.4, r = (3 + 8 * h2(i, 4, 98)) * (0.4 + 1.4 * yv); if (Math.hypot((x - hc[0]) / (rx + 60), (y - hc[1]) / (ry + 40)) < 1) continue; s += `<path d="M${n(x - r)},${n(y)}L${n(x + r * 4)},${n(y + r * 0.8)}L${n(x + r)},${n(y + r * 0.9)}Z" fill="#6a4a34" opacity="0.3"/>` + shape(pp(x - r, y, x - r * 0.3, y - r * 0.8, x + r * 0.8, y - r * 0.5, x + r, y + r * 0.3, x, y + r * 0.6), mix("#e0c49a", "#a08060", h2(i, 5, 98)), { seed: 99500 + i, w: 1.4 }); }
  // the hole: fresh spoil ring, the ragged dark shaft (fixed seeds per lip point so the edge only grows, never reshuffles)
  const lip = Array.from({ length: 30 }, (_, i) => { const a = i / 30 * 2 * PI; return [hc[0] + Math.cos(a) * (rx + 14 * (h2(i, 1, 551) - 0.5)), hc[1] + Math.sin(a) * (ry + 12 * (h2(i, 2, 551) - 0.5))]; });
  s += shape(ell(hc[0], hc[1], rx + 70, ry + 46, 30), "#8a6240", { seed: 99550, w: 3, jit: 10 }) + `<path d="M${lip.map((q) => q.map(n).join(",")).join("L")}Z" fill="#160c07"/>` + ink(lip.concat([lip[0]]), { w: 4, col: "#3a2414", op: 0.9, raw: true });
  s += `<path d="M${n(hc[0] - rx + 10)},${n(hc[1] - 10)}C${n(hc[0] - rx + 40)},${n(hc[1] - ry + 10)} ${n(hc[0] + rx - 40)},${n(hc[1] - ry + 10)} ${n(hc[0] + rx - 10)},${n(hc[1] - 10)}L${n(hc[0] + rx - 40)},${n(hc[1] + ry * 0.2)}C${n(hc[0] + 100)},${n(hc[1] - ry * 0.3)} ${n(hc[0] - 100)},${n(hc[1] - ry * 0.3)} ${n(hc[0] - rx + 40)},${n(hc[1] + ry * 0.2)}Z" fill="#8a5a30" opacity="0.55"/>`;
  // the widening: clods break off the lip where his hand tears at it and drop into the dark
  if (wid < 1) for (let k = 0; k < 5; k++) { const t0 = 0.1 + k * 0.17, f = clamp((wid - t0) / 0.35); if (f <= 0 || f >= 1) continue; const x = hc[0] + rx * (0.35 + 0.12 * k), y = hc[1] - ry * 0.4 + 260 * f * f, r = 14 + 6 * h2(k, 3, 552); s += shape(pp(x - r, y, x - r * 0.4, y - r, x + r, y - r * 0.6, x + r * 0.8, y + r * 0.6, x - r * 0.2, y + r * 0.8), "#a07a52", { seed: 99555 + k, w: 2 }); }
  // Mike's reaching arm: constant segment lengths (two-bone), the shoulder dips toward the hole as he reaches and rocks back up on the pull
  const SH = [lerp(lerp(812, 790, reach), 826, pull), lerp(lerp(1186, 1204, reach), 1168, pull)];
  const tearX = hc[0] + rx * 0.55 + 20 * Math.sin(wid * 18), Wr = [lerp(tearX, 560, reach), lerp(hc[1] - ry * 0.35 + 10 * Math.sin(wid * 22), 1330, reach)];
  const W = [lerp(Wr[0], 600, pull), lerp(Wr[1], 1020, pull)], LA = 150, LB = 150;
  const ik = (S, Wp, up = -1) => { const dx = Wp[0] - S[0], dy = Wp[1] - S[1], d = Math.min(Math.hypot(dx, dy), LA + LB - 2), a = Math.atan2(dy, dx), b = Math.acos(clamp((LA * LA + d * d - LB * LB) / (2 * LA * d), -1, 1)); return [S[0] + LA * Math.cos(a + up * b), S[1] + LA * Math.sin(a + up * b)]; };
  const EL = ik(SH, W, 1), Wd = (() => { const dx = W[0] - EL[0], dy = W[1] - EL[1], d = Math.hypot(dx, dy); return [EL[0] + dx / d * LB, EL[1] + dy / d * LB]; })();
  // the girl: deep in the dark, her hand first; at the end her waist clears the near lip
  const gx = lerp(450, 430, pull), gyH = lerp(1520, 990, pull) + 80 * (1 - cA), gsc = 0.9, gShL = [gx - 92, gyH + 120], gShR = [gx + 92, gyH + 120];
  const her = "#f8cdb6", herS = BUS.girl.top, plant = ease(ramp(pull, 0.7, 0.9)), knee = ease(ramp(pull, 0.8, 1)), ef = pull > 0.15 && plant < 0.6;
  if (cA > 0.01 || pull > 0) s += g(kidBust({ face: true, hs: "pig", seed: 21, shirt: herS, hair: BUS.girl.hair, look: [0.5, -1], up: 0.6, eyes: ef ? "squint" : "open", mouth: knee > 0.6 ? "smile" : ef ? "talk" : "o", dust: 1, skinI: 0, dk: 0.1, torso: 120 }), { x: gx, y: gyH + 262 * gsc, sx: gsc });
  if (pull > 0.3) s += shape(pp(gx - 106, gyH + 334, gx + 108, gyH + 334, gx + 112, gyH + 420, gx - 108, gyH + 420), "#4a5a8a", { seed: 99590, w: 3 }) + ink(pp(gx - 104, gyH + 340, gx + 106, gyH + 340), { w: 5, col: "#2a3458", op: 0.6 });   // her shorts at the waist
  // her arm A: shoulder -> elbow (bent out, more as she pulls herself up) -> wrist in his palm; drawn between his palm and his fingers
  const dirH = Math.atan2(Wd[0] - EL[0], -(Wd[1] - EL[1])), palmC = [Wd[0] + Math.sin(dirH) * 40, Wd[1] - Math.cos(dirH) * 40];
  const wA = [lerp(gx + 110, palmC[0], cA), lerp(gyH + 420, palmC[1] + 20, cA)], bend = 36 + 70 * pull, mA = [(gShR[0] + wA[0]) / 2, (gShR[1] + wA[1]) / 2], lA = Math.hypot(wA[0] - gShR[0], wA[1] - gShR[1]) || 1, elA = [mA[0] - (wA[1] - gShR[1]) / lA * bend, mA[1] + (wA[0] - gShR[0]) / lA * bend];
  const armA = () => tube([gShR, elA, lerp3(elA.concat(0), wA.concat(0), 0.35).slice(0, 2)], [56, 48, 42], herS, { seed: 99600, w: 3 }) + tube([lerp3(elA.concat(0), wA.concat(0), 0.3).slice(0, 2), wA], [42, 36], her, { seed: 99601, w: 2.6 }) + mitt(wA[0], wA[1], Math.atan2(wA[0] - elA[0], -(wA[1] - elA[1])) * 180 / PI, 36, her, { kind: "open", curl: clamp(cA * 1.4 - 0.3), seed: 99602, side: 1 });
  // her arm B: comes up out of the dark and grabs the near lip (fingers over the edge onto the ground), then she pushes on it as
  // she rises: the elbow is bent while she hangs and straightens as her weight goes onto the hand (the arm is cut by the lip line)
  const lip0 = [gx - 150, nearY(gx - 150) - 4], cBr = ease(clamp(cB / 0.6)), wB = [lerp(gx - 90, lip0[0], cBr), lerp(gyH + 420, lip0[1], cBr)];
  const bendB = cB < 1 ? 50 : lerp(70, 20, plant), mB = [(gShL[0] + wB[0]) / 2, (gShL[1] + wB[1]) / 2], lB = Math.hypot(wB[0] - gShL[0], wB[1] - gShL[1]) || 1, elB = [mB[0] + (wB[1] - gShL[1]) / lB * bendB, mB[1] - (wB[0] - gShL[0]) / lB * bendB];
  const armB = () => { const cid = uid("ab"), cl = `<clipPath id="${cid}"><path d="M-40,0L1120,0L1120,${n(hc[1])}${arc.slice().reverse().map(([x, y]) => `L${n(x)},${n(y + 2)}`).join("")}L-40,${n(hc[1])}Z"/></clipPath>`;
    return cl + `<g clip-path="url(#${cid})">` + tube([gShL, elB, lerp3(elB.concat(0), wB.concat(0), 0.35).slice(0, 2)], [56, 48, 42], herS, { seed: 99620, w: 3 }) + tube([lerp3(elB.concat(0), wB.concat(0), 0.3).slice(0, 2), wB], [42, 36], her, { seed: 99621, w: 2.6 }) + (cB > 0.6 ? "" : mitt(wB[0], wB[1], Math.atan2(wB[0] - elB[0], -(wB[1] - elB[1])) * 180 / PI, 40, her, { kind: "open", seed: 99622, side: 1 })) + `</g>` + (cB > 0.6 ? `<ellipse cx="${n(wB[0] - 6)}" cy="${n(wB[1] + 46)}" rx="40" ry="8" fill="#5a3a24" opacity="0.45"/>` + mitt(wB[0], wB[1], lerp(200, 186, plant), 40, her, { kind: "flat", back: true, nails: true, seed: 99622, side: 1 }) : ""); };   // the rising hand stays hidden below the lip line until it grabs the edge
  // his hand: palm open toward her rising hand; once her hand is in it (cA > 0.6), the fingers fold round her wrist
  const curlH = ease(ramp(cA, 0.6, 1)), angH = reach < 0.2 ? -120 : dirH * 180 / PI, hk = { kind: reach < 0.2 ? "grip" : "open", seed: 99612, side: -1 };
  if (cA > 0.01 || pull > 0) s += armA();
  s += tube([SH, EL, Wd], [80, 66, 56], sk, { seed: 99610, w: 3.4 }) + ink([[SH[0] - 6, SH[1] + 22], [EL[0], EL[1] + 18], [Wd[0] + 16, Wd[1]]], { w: 10, col: skS, op: 0.35, taper: 0.3 }) + shape(ell(SH[0] + 6, SH[1] - 4, 44, 40, 14), BUS.boy.b, { seed: 99611, w: 3 });
  if (reach < 0.2) s += mitt(Wd[0], Wd[1], angH, 62, sk, hk);
  else { s += mitt(Wd[0], Wd[1], angH, 62, sk, { ...hk, part: "palm" }); if (cA > 0.01) s += mitt(wA[0], wA[1], Math.atan2(wA[0] - elA[0], -(wA[1] - elA[1])) * 180 / PI, 36, her, { kind: "open", curl: clamp(cA * 1.4 - 0.3), seed: 99602, side: 1 }); s += mitt(Wd[0], Wd[1], angH, 62, sk, { ...hk, part: "fingers", curl: curlH }); }
  // the near ground: everything below the near rim of the hole hides what is down in the shaft
  const arc = Array.from({ length: 25 }, (_, i) => { const x = hc[0] - rx + (2 * rx) * i / 24; return [x, nearY(x) + (i % 24 ? 10 * (h2(i, 3, 551) - 0.5) : 0)]; });
  s += `<path d="M-20,${n(hc[1])}L${n(hc[0] - rx)},${n(hc[1])}${arc.map(([x, y]) => `L${n(x)},${n(y)}`).join("")}L1100,${n(hc[1])}L1100,1940L-20,1940Z" fill="#a8885e"/>` + ink(arc, { w: 6, col: "#5a3a20", op: 0.8, taper: 0.1 }) + ink(arc.slice(4, 20).map(([x, y]) => [x, y + 10]), { w: 5, col: rim, op: 0.5, taper: 0.2 });
  for (let i = 0; i < 60; i++) { const x = h2(i, 7, 97) * 1100, y = hc[1] + 30 + 680 * h2(i, 8, 97) ** 1.2, r = 4 + 12 * h2(i, 9, 97) * (y - hc[1]) / 600; if (y < nearY(x) + 10) continue; s += shape(pp(x - r, y, x - r * 0.3, y - r * 0.8, x + r * 0.8, y - r * 0.5, x + r, y + r * 0.3, x, y + r * 0.6), mix("#e0c49a", "#a08060", h2(i, 10, 97)), { seed: 99700 + i, w: 1.4 }); }
  // her weight onto solid ground: the hand planted flat on the near lip, then her knee up over the rim (shorts, bare knee, contact shadow)
  if (cB > 0.01) s += armB();
  if (knee > 0.01) { const kx = gx + 150, ky = nearY(kx), kn = [kx + 10 * knee, ky + lerp(60, -44, knee)], cid = uid("kn");   // the knee rises over the lip (the thigh is cut by the lip line)
    s += `<clipPath id="${cid}"><path d="M${n(kx - 120)},0L${n(kx + 120)},0${arc.filter(([x]) => x > kx - 120 && x < kx + 120).reverse().map(([x, y]) => `L${n(x)},${n(y + 4)}`).join("")}Z"/></clipPath>`;
    s += `<ellipse cx="${n(kn[0] + 14)}" cy="${n(ky + 14)}" rx="${n(46 * knee)}" ry="8" fill="#5a3a24" opacity="0.45"/><g clip-path="url(#${cid})">` + tube([[kx - 50, ky + 120], kn], [64, 58], "#4a5a8a", { seed: 99630, w: 3 }) + shape(ell(kn[0] + 4, kn[1] - 4, 36, 30, 12), her, { seed: 99631, w: 2.6 }) + `</g>`; }
  // Mike prone on the ground right of the hole: legs off the right edge, hips + belt, the striped back with a rounded shoulder, his head over the rim
  const GY = 1250;
  s += shape(pp(1100, 1136, 1010, 1142, 996, GY, 1100, GY), "#2e4a7a", { seed: 99640, w: 3.4 }) + ink(pp(1010, 1196, 1100, 1192), { w: 3, col: "#1e3050", op: 0.7 }) + shape(pp(996, 1140, 1012, 1140, 1012, GY, 996, GY), "#5a3a24", { seed: 99641, w: 2 });
  s += `<path d="M740,${GY + 6}L1100,${GY + 6}L1100,${GY + 26}L740,${GY + 20}Z" fill="#5a3a24" opacity="0.5"/>`;
  const torso = pp(1000, 1140, 930, 1112, 862, 1106, 806, 1120, 770, 1158, 760, 1210, 772, GY, 1000, GY); s += shape(torso, BUS.boy.b, { seed: 99650, w: 4 });
  { const id = uid("rt"); s += `<clipPath id="${id}"><path d="M${torso.map((q) => q.map(n).join(",")).join("L")}Z"/></clipPath><g clip-path="url(#${id})">` + Array.from({ length: 10 }, (_, k) => `<path d="M${770 + k * 24},1090L${782 + k * 24},1090L${782 + k * 24},1260L${770 + k * 24},1260Z" fill="${k % 2 ? BUS.boy.a : BUS.boy.c}"/>`).join("") + `<path d="M740,1196C820,1180 900,1186 1010,1208L1010,1262L740,1262Z" fill="#5a2a14" opacity="0.2"/></g>` + ink(pp(806, 1120, 862, 1106, 930, 1112, 1000, 1140), { w: 7, col: rim, op: 0.85, taper: 0.2 }) + fine(pp(880, 1150, 920, 1170, 960, 1166), { w: 2, seed: 99651 }) + ink(pp(800, 1200, 880, 1196, 990, 1214), { w: 3, col: "#5a2a14", op: 0.4 }); }
  // the bracing arm: shoulder -> elbow back -> forearm straight down; the palm flat on the dirt, fingers forward, heel under the wrist
  { const bS = [846, 1168], bE = [902, 1222], bW = [858, 1286];
    s += `<ellipse cx="830" cy="1300" rx="66" ry="10" fill="#5a3a24" opacity="0.55"/>` + tube([bS, bE, bW], [70, 62, 54], sk, { seed: 99660, w: 3.2 }) + shape(pp(812, 1150, 872, 1140, 900, 1186, 840, 1206), BUS.boy.b, { seed: 99661, w: 3 });
    s += shape(pp(884, 1274, 878, 1300, 770, 1302, 760, 1296, 772, 1288, 820, 1276), sk, { seed: 99662, w: 3 }) + fine(pp(778, 1292, 806, 1290), { w: 1.6, seed: 99663 }) + fine(pp(778, 1298, 810, 1297), { w: 1.6, seed: 99664 }) + tube(pp(842, 1282, 826, 1270, 808, 1268), [22, 18, 14], sk, { seed: 99665, w: 2.2 }); }
  // his head: over the rim, turned down toward the hole; scanning (eyes side to side) -> focused down -> effort -> relief once her knee is on the ground
  const lk = look < 1 ? [Math.sin(look * 9) * 0.8, -0.2 + 0.4 * look] : [-0.3, 0.9];
  s += g(boyHead({ look: lk, effort: cA > 0.5 && knee < 0.6 ? 1 : 0, smile: knee >= 0.6, dk: 0.08 }), { x: lerp(732, 744, pull), y: lerp(1100, 1088, pull) + 10 * reach * (1 - pull), r: -28 + 8 * pull, sx: 0.78 }) + ink(pp(668, 1040, 730, 1010, 790, 1030), { w: 6, col: rim, op: 0.85, taper: 0.3 });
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
  let s = paper(0); const S0 = 0.42;   // one scale for everyone: Ed 1.75 m, Mike 1.62 m, the girl 1.08 m (to Mike's lowest rib)
  const y1 = 800; s += floorLine(y1) + [[150, 150], [370, 150], [590, 100], [780, 100], [950, 70]].map(([x, r]) => shadowE(x, y1, r)).join("");
  s += g(ed({ pose: "front", smile: 0.5 }), { x: 150, y: y1, sx: S0 }) + g(ed({ pose: "back" }), { x: 370, y: y1, sx: S0 }) + g(boy({ pose: "stand" }), { x: 590, y: y1, sx: S0 }) + g(boy({ pose: "back" }), { x: 780, y: y1, sx: S0 }) + g(girl({}), { x: 950, y: y1, sx: S0 * 1.2 });
  // eight 1976 kids, the same ones in the bus and the truck
  const y2 = 1330; s += floorLine(y2) + KIDS.map((_, k) => shadowE(75 + k * 133, y2, 55) + g(kidFig({ k, expr: ["plain", "laugh", "talk", "plain", "squint", "laugh", "plain", "talk"][k] }), { x: 75 + k * 133, y: y2, sx: S0 * 1.02 })).join("");
  // five expressions: laughing, talking, asleep, squinting into light, afraid looking up
  s += ["laugh", "talk", "sleep", "squint", "afraid"].map((e, k) => { const K_ = KIDS[[1, 4, 2, 0, 5][k]]; return g(kidBust({ seed: 40 + [1, 4, 2, 0, 5][k], hs: K_.hs, hair: K_.hair, skinI: K_.skinI, shirt: K_.shirt, ...EXPR[e], under: e === "afraid" ? 0.6 : 0, up: e === "afraid" ? 0.7 : 0 }), { x: 110 + k * 215, y: 1580, sx: 0.5 }); }).join("");
  // the three men: flat silhouettes (heat wobble on the legs), the witness cat on its post
  const y3 = 1890; s += floorLine(y3) + hazeDef("csHz", 3, 0.8) + [0, 1, 2].map((i) => g(maskMan(i, { haze: "csHz" }), { x: 120 + i * 190, y: y3, sx: 0.155 })).join("");
  s += g(catPost(), { x: 860, y: y3, sx: 0.24 });
  return s;
}
export function propSheet(o = {}) {
  let s = paper(0.15); const at = (svg, x, y, k = 1, r = 0, sh = 110) => shadowE(x, y, sh * k) + g(svg, { x, y, sx: k, r });
  s += at(fanCard({ a: 0.4 }), 170, 300, 1.05) + at(fanCard({ a: 0.2, blur: 1 }), 430, 300, 1.05) + at(batteryCard({}), 790, 360, 0.7, 0, 220);
  s += at(carBattery({}), 150, 700, 0.95, 0, 140) + at(flashlightCard({ on: 1 }), 380, 700, 1.1, -14) + at(waterJug({ lvl: 0.55 }), 600, 700, 1.1) + at(cerealBox({}), 840, 700, 1.1);
  s += at(boxPlanksFlat(), 290, 1080, 0.95, 0, 280) + at(ladderFlat(), 760, 1130, 0.5, 0, 260);
  s += g(shovelCard({}), { x: 300, y: 1330, sx: 0.42, r: 10 }) + g(lanternGround(), { x: 640, y: 1580, sx: 0.75 }) + at(loafBag(), 920, 1560, 0.9, 0, 150);
  s += at(mattressFlat(), 330, 1850, 0.95, 0, 300) + at(lidJar(), 900, 1850, 0.95);
  return s;
}
// round 2 (fix 13): the ladder they lower in at the end (two 2x3 rails, 5 rungs, nails, worn treads), the food that replaced
// the beer cans: a sliced loaf in a clear plastic bag with a twist tie, and a lidded glass jar (peanut butter). Feet at 0,0.
export function ladderFlat() { let s = ""; for (const x of [-150, 150]) s += poly(pp(x - 22, 0, x + 22, 0, x + 22, -900, x - 22, -900), "#b98a56", { seed: 97300 + x, w: 3 }) + grain(x - 20, -900, 40, 900, { seed: 97302 + x, ang: 1.57, dens: 0.3 });
  for (let k = 0; k < 5; k++) { const y = -110 - k * 170; s += poly(pp(-150, y - 16, 150, y - 16, 150, y + 16, -150, y + 16), ["#c49a62", "#a87a48"][k % 2], { seed: 97310 + k, w: 2.6 }) + dotsP([[-150, y], [150, y]].map(([x, yy]) => [x, yy, 4]), "#2a2a2a", 0.9) + ink(pp(-80, y - 2, 60, y + 2), { w: 5, col: "#e0c08a", op: 0.6 }); }
  return s; }
export function loafBag() { let s = shape(pp(-170, 0, -175, -110, -150, -170, 140, -170, 170, -120, 170, 0), "#c98a4a", { seed: 97400, w: 3 }) + shape(pp(-160, -110, -140, -160, 130, -160, 160, -115, 140, -100, -150, -100), "#9a5a2a", { seed: 97401, w: 2 });
  for (let k = 0; k < 9; k++) { const x = -140 + k * 34; s += ink(pp(x, -150, x + 2, -6), { w: 3, col: "#f2e2c0", op: 0.9 }); }
  s += shape(pp(-195, 6, -200, -130, -170, -195, 160, -195, 195, -140, 196, 6), "#e8f0f6", { seed: 97402, w: 2.4 }).replace("/>", ' fill-opacity="0.28"/>') + shape(pp(195, -150, 240, -170, 280, -150, 270, -120, 230, -125, 196, -110), "#e8f0f6", { seed: 97403, w: 2 }).replace("/>", ' fill-opacity="0.4"/>') + ink(pp(200, -150, 212, -110), { w: 8, col: "#c9533f" }) + ink(pp(-170, -170, 120, -182), { w: 6, col: "#ffffff", op: 0.6 });
  return s; }
export function lidJar() { let s = shape(pp(-80, 0, 80, 0, 92, -30, 92, -190, 70, -210, -70, -210, -92, -190, -92, -30), "#c8a070", { seed: 97500, w: 3 }) + shape(pp(-82, -40, 82, -40, 82, -150, -82, -150), "#f2e8cc", { seed: 97501, w: 2 }) + shape(ell(0, -95, 44, 30, 14), "#c9533f", { seed: 97502, w: 2 });
  s += poly(pp(-76, -210, 76, -210, 76, -262, -76, -262), "#d8a83a", { seed: 97503, w: 3 }); for (let k = 0; k < 9; k++) s += ink(pp(-66 + k * 16, -214, -66 + k * 16, -258), { w: 2.4, col: "#a87a20", op: 0.8 });
  s += ink(pp(-70, -40, -72, -180), { w: 10, col: "#ffffff", op: 0.45 }); return s; }
// flat design views for the props sheet: the wooden box (top boards over the lid frame) and a ticking mattress
function boxPlanksFlat() { let s = poly(pp(-260, 0, 260, 0, 300, -60, -220, -60), "#8a6a44", { seed: 97100, w: 3 }); for (let k = 0; k < 5; k++) s += poly(pp(-260 + k * 104, 0, -160 + k * 104, 0, -160 + k * 104, -230, -260 + k * 104, -230), ["#b98a56", "#a87a48", "#c49a62"][k % 3], { seed: 97110 + k, w: 3 }) + grain(-255 + k * 104, -225, 90, 220, { seed: 97120 + k, ang: PI / 2, dens: 0.5 }) + dotsP([[-246 + k * 104, -20, 4], [-246 + k * 104, -210, 4], [-174 + k * 104, -20, 4], [-174 + k * 104, -210, 4]], "#2a2a2a", 0.9); s += poly(pp(-260, -230, 260, -230, 300, -290, -220, -290), "#c49a62", { seed: 97130, w: 3 }); return s; }
function mattressFlat() { let s = shape(pp(-300, 0, 300, 0, 320, -40, 310, -120, -310, -120, -320, -40), BUS.tick, { seed: 97200, w: 3.4 }); for (let k = 0; k < 14; k++) s += ink(pp(-290 + k * 44, -112, -290 + k * 44, -6), { w: 5, col: BUS.tickS, op: 0.7 }); s += shape(ell(80, -60, 90, 34, 14), BUS.stain, { line: false }).replace("/>", ' opacity="0.5"/>') + dotsP([[-200, -60, 5], [0, -60, 5], [200, -60, 5]], "#8a8070", 0.8); return s; }
// ================================================================ FRAME 0 (S01, review round 2): screen-composed over the dark trailer.
// The seam (y about 330) in a dim, small flashlight pool; a pulsing trickle of separate dirt grains + clods drifting down
// to a small pile on the forehead of ONE upturned face (centre y about 975, 750 px tall, the brightest thing in the
// frame); one eye flinching half shut, the other wide; the light source (a small hand holding the red flashlight) low at
// frame left with its cone in the dust; 5-6 smaller upturned faces behind + a pigtailed kid from behind.
// o: amt 0..1 (trickle), flinch 0..1. Camera FRAME0.cam (the 3D trailer behind).
export const FRAME0 = { cam: { C: [0.0, 0.7, 2.6], T: [0.0, 1.14, 3.6], f3: 700 }, seam: [-0.16, 3.32], face: [540, 975], land: [430, 806], torch: [205, 1362] };
const inQuad = (Q, x, y) => { let sg = 0; for (let i = 0; i < 4; i++) { const [a, b] = [Q[i], Q[(i + 1) % 4]], c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (c !== 0) { if (sg && Math.sign(c) !== sg) return false; sg = Math.sign(c); } } return true; };
export function frame0Shot(t = 0, o = {}) {
  const C = FRAME0.cam, K = mkCam(C.C, C.T, C.f3), [sx, sz] = FRAME0.seam, y0 = ceilY(sx, sz) - corr(sz) - 0.005;
  const seamP = [sx, y0, sz], lp = [-0.3, 0.42, 2.85], Ls = [lamp(lp, { dir: vnorm(vsub(seamP, lp)), ang: 0.085, k: 0.95, R: 2.4, spill: 0.008, amb: 0.012 }), lamp([0.1, 0.4, 2.9], { k: 0.22, R: 0.5 })];
  let s = truck3(K, t, { lights: Ls, kids: "none", trickle: { x: sx, z: sz, stream: false }, seep: 0.02, dust: 0.15, torchHand: false });
  const gp = proj(K, [sx, y0 - 0.006, sz]), [lx, ly] = FRAME0.land, [fx, fy] = FRAME0.torch, amt = o.amt ?? 1;
  // the seam: soil squeezed through along ~400 px, drips, the 40 px gap with a bent metal lip
  const sq = []; for (let k = 0; k <= 20; k++) { const q = proj(K, [sx - 0.5 + k * 0.045, ceilY(sx - 0.5 + k * 0.045, sz) - corr(sz) - 0.007, sz]); if (q) sq.push(q); }
  s += ink(sq, { w: 7, col: "#24160c", taper: 0.2, wob: 1.5 }) + ink(sq.map(([x, y]) => [x, y + 3]), { w: 2, col: "#6a4a2e", op: 0.6, taper: 0.3 });
  for (let k = 0; k < 6; k++) { const q = sq[2 + k * 3]; if (q) s += shape(pp(q[0] - 4, q[1] + 2, q[0] + 4, q[1] + 2, q[0] + 2, q[1] + 10 + 8 * h2(k, 1, 70), q[0] - 1, q[1] + 14 + 8 * h2(k, 1, 70)), "#3a2414", { seed: 70000 + k, w: 1.2 }); }
  s += shape(pp(gp[0] - 22, gp[1] - 3, gp[0] + 20, gp[1] - 4, gp[0] + 16, gp[1] + 6, gp[0] - 18, gp[1] + 6), "#080402", { seed: 70010, w: 1.6 }) + poly(pp(gp[0] - 20, gp[1] + 6, gp[0] + 16, gp[1] + 6, gp[0] + 10, gp[1] + 20, gp[0] - 12, gp[1] + 16), "#8a7c66", { seed: 70011, w: 2 }) + ink(pp(gp[0] - 18, gp[1] + 8, gp[0] + 12, gp[1] + 9), { w: 2, col: "#c9b894", op: 0.8 });
  // the flashlight cone in the dust: low at frame left up to the seam
  const cone = [[fx - 16, fy], [fx + 16, fy], [gp[0] + 175, gp[1] + 10], [gp[0] - 175, gp[1] + 10]], fid = uid("f0b");
  s += `<filter id="${fid}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter><path d="${pth(cone)}Z" fill="#ffe2a8" opacity="0.11" filter="url(#${fid})" style="mix-blend-mode:screen"/><path d="${pth([[fx - 8, fy], [fx + 8, fy], [gp[0] + 90, gp[1] + 10], [gp[0] - 90, gp[1] + 10]])}Z" fill="#ffe8b8" opacity="0.06" filter="url(#${fid})" style="mix-blend-mode:screen"/>`;
  // the others behind: smaller upturned faces (at most half as bright), a pigtailed kid from behind
  const bk = [[95, 1150, 0.42, 3], [225, 1060, 0.33, 6], [150, 1300, 0.5, 9], [905, 1070, 0.36, 11], [1010, 1170, 0.44, 7], [870, 1270, 0.5, 12]];
  for (const [x, y, k, sd] of bk) s += g(kidBust({ seed: sd, face: true, up: 0.8, under: 0.35, dk: 0.5, look: [x < 540 ? 0.5 : -0.5, -1], eyes: "open", mouth: "line" }), { x, y: y + 262 * k, sx: k });
  s += g(kidBust({ seed: 21, face: false, hs: "pig", hair: BUS.girl.hair, shirt: BUS.girl.top, dk: 0.45 }), { x: 985, y: 1640, sx: 0.78 });
  s += g(heroFace(t, o), { x: FRAME0.face[0], y: FRAME0.face[1] });
  // the trickle: separate grains in 3 sizes + clods, pulsing, loosening into a fan, drifting sideways; a dust veil round it
  const vid = uid("f0v"), X = (u) => lerp(gp[0], lx, u) + 22 * Math.sin(u * PI * 1.15), Wd = (u) => lerp(8, 62, u ** 1.3), on = (u) => ((u * 3.4 + 0.25 * Math.sin(u * 7) - t * 1.3) % 1 + 1) % 1 < 0.66;
  s += `<filter id="${vid}" x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation="14"/></filter><path d="M${n(gp[0] - 45)},${n(gp[1])}L${n(gp[0] + 45)},${n(gp[1])}L${n(lx + 110)},${n(ly)}L${n(lx - 110)},${n(ly)}Z" fill="#d8b98a" opacity="${n(0.15 * amt)}" filter="url(#${vid})"/>`;
  const gr = [[], [], [], [], [], []]; for (let i = 0; i < 720; i++) { const u = (h2(i, 1, 71) + t * 0.9) % 1; if (!on(u)) continue; const x = X(u) + (h2(i, 2, 71) - 0.5) * Wd(u), y = lerp(gp[1] + 6, ly - 4, u), r = [1.1, 1.1, 2, 2, 2, 3.5][Math.floor(h2(i, 3, 71) * 6)], c = inQuad(cone, x, y) && h2(i, 4, 71) < 0.7 ? 2 : h2(i, 5, 71) < 0.5 ? 0 : 1; gr[c].push([x, y, r]); }
  s += dotsP(gr[0], "#7a4e2a", amt) + dotsP(gr[1], "#a9713f", amt) + dotsP(gr[2], "#e0b070", amt);
  for (let i = 0; i < 6; i++) { const u = (h2(i, 6, 71) + t * 0.75) % 1; if (!on(u)) continue; const x = X(u) + (h2(i, 7, 71) - 0.5) * Wd(u) * 0.6, y = lerp(gp[1] + 6, ly, u), r = 5 + 3 * h2(i, 8, 71); s += shape(pp(x - r, y, x - r * 0.4, y - r * 0.9, x + r * 0.7, y - r * 0.7, x + r, y + r * 0.2, x + r * 0.2, y + r * 0.9, x - r * 0.7, y + r * 0.6), inQuad(cone, x, y) ? "#c99858" : "#7a4e2a", { seed: 70100 + i, w: 1.4 }); }
  // the flashlight (red, from the prop sheet) in a small hand, low at frame left; forearm + sweater sleeve off the bottom edge
  const ang = Math.atan2(gp[1] - fy, gp[0] - fx) * 180 / PI + 90, kT = 0.56, fist = [fx - Math.sin(ang * PI / 180) * 240 * kT, fy + Math.cos(ang * PI / 180) * 240 * kT];
  // r2 (Sol 15): the holder is a second child, in the near foreground at the bottom-left corner (back of the head + blue
  // sweater shoulder, dark against the light); the torch arm is bent: shoulder -> elbow out to the left -> wrist -> fist
  const ar = ang * PI / 180, wr = [fist[0] - Math.sin(ar) * 300 * kT, fist[1] + Math.cos(ar) * 300 * kT], shH = [330, 1940], elH = [290, 1770];
  s += g(kidBust({ seed: 5, face: false, hs: "short", hair: "#2a1a10", shirt: "#4a6a9a", dk: 0.35 }), { x: 130, y: 1790 + 262 * 1.6, sx: 1.6 }) + ink(pp(10, 1700, 60, 1640, 150, 1625), { w: 8, col: "#e0b070", op: 0.6, taper: 0.3 });   // rim light from the torch on the back of the head
  s += tube([shH, elH, wr], [150, 120, 104], "#4a6a9a", { seed: 70200, w: 3.4 }) + ink([[shH[0] - 20, shH[1] - 30], [elH[0] + 24, elH[1] - 10], [wr[0] - 20, wr[1]]], { w: 14, col: "#7a9aca", op: 0.55, taper: 0.3 });
  setInk(1 / kT); s += g(`<g transform="rotate(${n(ang)})">${torchArt({ sleeve: false })}</g>`, { x: fist[0], y: fist[1], sx: kT, sy: kT }); setInk(1);
  s += halo(fx, fy, 70, "#fff2c8", 0.8, 70210);
  // motes drifting in the cone
  const md = []; for (let i = 0; i < 70; i++) { const u = h2(i, 1, 72), v = (h2(i, 2, 72) + t * 0.04) % 1, x = lerp(fx, gp[0], v) + (u - 0.5) * lerp(30, 340, v), y = lerp(fy, gp[1] + 10, v); md.push([x, y, 0.8 + 1.6 * h2(i, 3, 72)]); } s += dotsP(md, "#fff0cc", 0.55);
  // nothing near-black (retention note 29 Nov): a warm bounce lifts the corrugated ceiling above the pool to luma ~35-60
  s += `<linearGradient id="f0up" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6448" stop-opacity="0.75"/><stop offset="0.6" stop-color="#6a4a34" stop-opacity="0.35"/><stop offset="1" stop-color="#6a4a34" stop-opacity="0"/></linearGradient><rect x="0" y="0" width="1080" height="560" fill="url(#f0up)" style="mix-blend-mode:screen"/>`;
  return s;
}
// the frame-0 face (local px, 0,0 = the face centre; ~750 px tall incl. hair): upturned, lit from low left by the beam
export function heroFace(t = 0, o = {}) {
  const L = "#f2c690", Sd = "#b9794f", hair = "#6a3a1e", hairL = "#93582e", fl = o.flinch ?? 1; let s = "";
  // shirt (ringer T: mustard body, rust rib collar, shoulder seams, dust on the shoulders) + neck
  s += shape(pp(-150, 430, -420, 505, -560, 640, -620, 1000, 620, 1000, 560, 640, 420, 505, 150, 430), "#c9962e", { seed: 71000, w: 4.4 }) + shape(pp(140, 445, 420, 510, 560, 650, 620, 1000, 260, 1000, 300, 700), "#8a6420", { line: false }).replace("/>", ' opacity="0.7"/>');
  s += fine(pp(-330, 500, -390, 640, -420, 760), { seed: 71001, w: 2.4 }) + fine(pp(330, 500, 390, 640, 420, 760), { seed: 71002, w: 2.4 }) + fine(pp(-200, 620, -150, 760, -170, 900), { seed: 71005, w: 2.4 }) + fine(pp(120, 640, 180, 800), { seed: 71006, w: 2.4 }) + ink(pp(-600, 760, -520, 1000), { w: 22, col: "#7a3a20", taper: 0.05 }) + ink(pp(600, 760, 540, 1000), { w: 22, col: "#5a2a14", taper: 0.05 }) + dots(-520, 480, 300, 120, 30, { seed: 71003, col: "#8a6a44", r0: 2.4, op: 0.8 }) + dots(250, 480, 280, 110, 22, { seed: 71004, col: "#7a5a34", r0: 2.4, op: 0.7 });
  s += shape(pp(-118, 300, 118, 300, 140, 455, 0, 480, -140, 455), Sd, { seed: 71010, w: 3.4 }) + shape(pp(-118, 300, -60, 320, -70, 470, -140, 455), "#d89a6a", { line: false });
  s += ink(pp(-160, 432, -80, 478, 0, 494, 80, 478, 160, 432), { w: 16, col: "#7a3a20", taper: 0.05 }) + ink(pp(-150, 424, 0, 484, 150, 424), { w: 2, col: "#4a1e10", op: 0.7, taper: 0.1 });
  // hair behind the face (bob)
  s += shape(pp(-260, -390, -350, -250, -370, -40, -350, 160, -300, 250, -240, 220, 240, 220, 300, 250, 350, 160, 370, -40, 350, -250, 260, -390), hair, { seed: 71020, w: 4.4 });
  // ears + the face
  s += shape(ell(-300, 20, 38, 70, 12), L, { seed: 71030, w: 3.4 }) + fine(pp(-312, -10, -296, 20, -310, 50), { seed: 71031, w: 2 }) + shape(ell(300, 20, 38, 70, 12), Sd, { seed: 71032, w: 3.4 });
  const face = pp(0, -335, -230, -295, -290, -150, -302, 0, -278, 140, -212, 262, -112, 346, 0, 374, 112, 346, 212, 262, 278, 140, 302, 0, 290, -150, 230, -295);
  s += shape(face, L, { seed: 71040, w: 4.6, jit: 2 });
  // one cel shadow that follows the form: the far cheek + jaw, under the brow on the far side, beside + under the nose, under the lower lip
  s += shape(pp(175, -265, 262, -205, 296, -40, 286, 120, 240, 240, 160, 330, 96, 352, 168, 250, 214, 112, 226, -40, 206, -175), Sd, { line: false }).replace("/>", ' opacity="0.9"/>');
  s += shape(pp(64, -102, 200, -116, 214, -84, 120, -92), Sd, { line: false }).replace("/>", ' opacity="0.6"/>') + shape(pp(14, 40, 46, 92, 44, 126, 8, 134, 28, 100), Sd, { line: false }) + shape(pp(-36, 254, 36, 254, 22, 272, -22, 272), Sd, { line: false }) + shape(pp(-150, 330, 0, 372, 150, 330, 100, 360, 0, 380, -100, 360), "#a8683e", { line: false }).replace("/>", ' opacity="0.5"/>');
  s += shape(ell(-185, 96, 62, 32, 12), "#ee8a7a", { line: false }).replace("/>", ' opacity="0.3"/>') + shape(ell(185, 96, 58, 30, 12), "#c8604a", { line: false }).replace("/>", ' opacity="0.25"/>') + dotsP([[-160, 60, 3], [-140, 76, 2.5], [-200, 70, 2.5], [-176, 86, 2], [150, 64, 2.5], [172, 80, 2]], "#a8603e", 0.6);
  // r1 (glitch H4): FEAR, not a wink: both eyes wide open looking up at the seam (whites under the irises), both brows
  // raised + pulled together in the middle, a small round open mouth; the dirt lands on the forehead above the near brow
  for (const [cx, sd] of [[130, 71050], [-125, 71060]]) s += shape(ell(cx, -40, 54, 46, 16), "#fbf4ea", { seed: sd, w: 3.4 }) + `<circle cx="${cx + 8}" cy="-64" r="29" fill="#5a3418"/><circle cx="${cx + 8}" cy="-64" r="15" fill="${PAL.ink}"/><circle cx="${cx - 2}" cy="-76" r="9" fill="#ffffff"/><circle cx="${cx + 20}" cy="-54" r="4" fill="#fff6dc"/>` + ink(pp(cx - 54, -38, cx - 26, -78, cx + 6, -88, cx + 40, -78, cx + 58, -48), { w: 9, taper: 0.25 }) + ink(pp(cx - 46, -6, cx, 8, cx + 46, -8), { w: 2.4, taper: 0.3 });
  void fl;
  s += ink(pp(-215, -128, -160, -158, -70, -150), { w: 13, col: "#4a2814", taper: 0.35 }) + ink(pp(66, -150, 150, -160, 212, -132), { w: 13, col: "#4a2814", taper: 0.35 }) + fine(pp(-30, -140, -26, -112), { seed: 71062, w: 2 }) + fine(pp(28, -140, 24, -112), { seed: 71063, w: 2 });
  // nose (seen a little from below: nostrils) + mouth (open, small, upper teeth)
  s += ink(pp(-30, 92, -36, 110, -20, 122, 0, 126, 20, 122, 34, 110), { w: 3.4, taper: 0.3 }) + shape(ell(0, 100, 22, 16, 10), "#f8d8ac", { line: false }) + shape(ell(-15, 117, 6, 3.4, 8), "#8a4a2e", { line: false }) + shape(ell(15, 117, 6, 3.4, 8), "#8a4a2e", { line: false }) + fine(pp(-12, -40, -18, 30), { seed: 71071, w: 2 });
  s += shape(ell(0, 212, 26, 30, 14), "#5a1e16", { seed: 71080, w: 3.4 }) + shape(ell(0, 226, 14, 8, 8), "#c0504a", { line: false }) + ink(pp(-24, 250, 0, 256, 24, 250), { w: 3, col: "#c0706a", op: 0.6, taper: 0.3 });
  // hair: bangs + crown over the forehead (the near side of the forehead left clear), strands, flyaways in the beam, damp strands
  s += shape(pp(-305, -110, -300, -250, -230, -350, -100, -415, 60, -425, 220, -365, 300, -230, 306, -90, 262, -180, 200, -208, 150, -196, 96, -222, 40, -206, -10, -232, -60, -242, -130, -250, -200, -226, -262, -174), hair, { seed: 71090, w: 4.4 });
  s += shape(pp(-220, -330, -60, -395, 80, -400, 40, -370, -100, -350, -200, -300), hairL, { line: false });
  for (let k = 0; k < 9; k++) { const x0 = -250 + k * 58; s += ink(pp(x0 + 30, -400 + Math.abs(k - 4) * 12, x0 + 10, -320, x0 - 4 + (k % 3) * 6, -230 + (k % 2) * 16), { w: 3, col: "#3a1e0e", op: 0.8, taper: 0.4 }); }
  s += ink(pp(-120, -414, -170, -470, -140, -520), { w: 3, col: "#ffd98e", op: 0.9, taper: 0.5 }) + ink(pp(-60, -424, -80, -490, -30, -530), { w: 2.6, col: "#ffd98e", op: 0.9, taper: 0.5 }) + ink(pp(-200, -370, -270, -420, -280, -470), { w: 2.6, col: "#ffd98e", op: 0.8, taper: 0.5 });
  s += ink(pp(70, -214, 78, -180, 66, -146), { w: 3.4, col: "#3a1e0e", taper: 0.5 }) + ink(pp(112, -210, 128, -176, 120, -140), { w: 3, col: "#3a1e0e", taper: 0.5 }) + ink(pp(150, -200, 160, -170, 176, -150), { w: 3, col: "#3a1e0e", taper: 0.5 });
  s += dots(-260, -420, 520, 200, 40, { seed: 71095, col: "#c8a878", r0: 2.4, op: 0.9 });
  s += shape(ell(262, -150, 4.6, 5.6, 8), "#fff2d8", { w: 1.4 }) + shape(ell(272, -116, 4, 5, 8), "#fff2d8", { w: 1.4 });
  // the dirt: a small pile on the forehead above the near brow, a smear down that cheek, grains bouncing off
  s += `<filter id="hfSm" x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation="9"/></filter><path d="M-140,-150C-165,-90,-196,-20,-220,110" stroke="#8a5a34" stroke-width="40" stroke-linecap="round" fill="none" opacity="0.3" filter="url(#hfSm)"/>` + dots(-225, -140, 70, 240, 18, { seed: 71100, col: "#7a4e2a", r0: 2.2, op: 0.8 });
  s += shape(pp(-146, -150, -132, -170, -112, -180, -90, -172, -76, -152, -110, -146), "#7a4e2a", { seed: 71101, w: 2.2 }) + dotsP([[-120, -170, 2], [-104, -174, 1.6], [-96, -162, 2], [-130, -160, 1.6]], "#a9713f", 1);
  for (let i = 0; i < 8; i++) { const ph = (h2(i, 1, 73) + t * 1.6) % 1, a = PI + (h2(i, 2, 73) - 0.5) * 2.4 + (i % 2 ? PI : 0), x = -112 + Math.cos(a) * 40 * ph * (0.6 + h2(i, 3, 73)), y = -168 - 24 * Math.sin(ph * PI) + 30 * ph; s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(1.2 + 1.4 * h2(i, 4, 73))}" fill="#7a4e2a"/>`; }
  return s;
}
// ================================================================ SHOT 5, THE DOOR (round 2): from Ed's seat. The folding door glass filled by
// ONE head-and-shoulders silhouette (60 % of frame height), flat #1B1720, stocking egg head + knot, a sun flare behind it;
// the gun a short dark L at the bottom edge of the glass at hip height, muzzle down; Ed's hand tight on the wheel in the
// foreground (wrist, forearm, white short sleeve). Screen-composed. o.step 0..1 (the man steps up into the glass).
export function doorShot(t = 0, o = {}) {
  // r2 (Sol 35): he steps in from the side and up onto the step (not a stretch in place)
  // r3 (Sol 35): two real steps up (rise, a dip as the weight lands, a shoulder sway per step), the door seam moved off his head
  const st = o.step ?? 1, lift = 0.5 * ease(ramp(st, 0, 0.45)) + 0.5 * ease(ramp(st, 0.5, 0.95)), dip = 26 * (Math.sin(PI * ramp(st, 0.38, 0.6)) + Math.sin(PI * ramp(st, 0.88, 1))), dy = (1 - lift) * 170 + dip, mx = -(1 - ease(ramp(st, 0, 0.9))) * 420 - 60, sway = 3.5 * Math.sin(2 * PI * ramp(st, 0, 1)) * (1 - st * 0.5), c = "#1b1720", rim = "#ffd98a"; let s = `<rect width="1080" height="1920" fill="#3a3430"/>`;
  // the glass: hot sky, the road edge + fence far below, flare behind the head
  const gid = uid("dg"); s += `<linearGradient id="${gid}" x1="0" y1="160" x2="0" y2="1640" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#b8d4e8"/><stop offset="0.55" stop-color="#f4ead0"/><stop offset="0.8" stop-color="#e8d4a0"/><stop offset="1" stop-color="#c9a870"/></linearGradient>`;
  s += `<path d="M200,160L1020,160L1020,1640L200,1640Z" fill="url(#${gid})"/>` + `<path d="M200,1380L1020,1350L1020,1640L200,1640Z" fill="#c9a870"/>` + ink(pp(200, 1300, 1020, 1280), { w: 3, col: "#8a7a60", op: 0.7 });
  s += halo(700, 520 + dy, 520, "#fff4d0", 1, 99500) + shape(ell(700, 520 + dy, 70, 70, 16), "#ffffff", { line: false });
  // the man: head-and-shoulders, flat silhouette, thin gold rim
  const hy = 700 + dy; let m = shape(pp(330, 1700, 320, 1300, 380, 1130, 500, 1060 + dy * 0.3, 720, 1060 + dy * 0.3, 860, 1130, 930, 1300, 940, 1700), c, { seed: 99510, w: 2, col: c });
  m += tube(pp(600, hy + 200, 610, hy + 360), [200, 230], c, { w: 2, col: c }) + shape(pp(600, hy - 260, 440, hy - 200, 400, hy - 20, 430, hy + 160, 520, hy + 250, 680, hy + 250, 770, hy + 150, 790, hy + 40, 808, hy - 10, 790, hy - 40, 770, hy - 180), c, { seed: 99511, w: 2, col: c }) + shape(pp(584, hy - 252, 592, hy - 282, 606, hy - 292, 620, hy - 282, 626, hy - 252), c, { w: 2, col: c });   // the mask knot: small
  m += ink(pp(404, hy, 430, hy - 170, 560, hy - 255), { w: 9, col: rim, op: 0.85, taper: 0.3 }) + ink(pp(790, hy - 40, 770, hy - 180, 640, hy - 255), { w: 7, col: rim, op: 0.7, taper: 0.3 }) + ink(pp(380, 1130, 500, 1060 + dy * 0.3), { w: 8, col: rim, op: 0.7, taper: 0.3 }) + ink(pp(720, 1060 + dy * 0.3, 860, 1130), { w: 7, col: rim, op: 0.6, taper: 0.3 });
  // r3 (Sol 33): his right arm hangs away from the body (a lit gap of sky between), the revolver in his fist pointing at the
  // ground: grip, cylinder, trigger guard (sky through it), barrel; well inside the glass, clear of the frame; rim brighter on "gun"
  const gk = o.gun ?? 0, gun = tube(pp(880, 1150, 1000, 1280, 1030, 1370), [80, 72, 64], c, { w: 2, col: c }) + shape(ell(1030, 1385, 42, 46, 10), c, { w: 2, col: c }) + g(shape(pp(-34, -26, 30, -30, 40, -8, 26, 8, 24, 30, 14, 34, 14, 150, -10, 150, -12, 40, -30, 30), c, { w: 1.6, col: c }) + shape(ell(-2, 12, 26, 22, 10), c, { w: 1.6, col: c }) + shape(ell(-26, 4, 10, 8, 8), "#f4ead0", { line: false }) + ink(pp(14, 40, 14, 146), { w: 5, col: rim, op: 0.55 + 0.45 * gk, taper: 0.2 }) + ink(pp(-22, -10, 22, -14, 26, 30), { w: 4, col: rim, op: 0.45 + 0.5 * gk, taper: 0.2 }), { x: 1030, y: 1400, r: -6 }) + ink(pp(960, 1220, 1010, 1330), { w: 5, col: rim, op: 0.6, taper: 0.4 });
  const id = uid("dc"); s += `<clipPath id="${id}"><path d="M200,160L1020,160L1020,1640L200,1640Z"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${n(mx)} 0) translate(640 1700) rotate(${n(sway)}) scale(0.88) translate(-640 -1700)">${m}` + gun + `</g></g>`;
  // the folding door: black rubber seams, chrome frame, the lower panel, the dash
  s += poly(pp(180, 140, 1040, 140, 1040, 180, 180, 180), "#c8ccd4", { seed: 99520, w: 3 }) + poly(pp(986, 160, 1002, 160, 1002, 1640, 986, 1640), "#1a1a1e", { seed: 99521, w: 2 }) + poly(pp(180, 1640, 1040, 1640, 1040, 1680, 180, 1680), "#c8ccd4", { seed: 99522, w: 3 });
  s += poly(pp(0, 0, 200, 0, 200, 1920, 0, 1920), "#4a423c", { seed: 99523, w: 3 }) + poly(pp(1020, 0, 1080, 0, 1080, 1920, 1020, 1920), "#4a423c", { seed: 99524, w: 3 }) + poly(pp(180, 1680, 1040, 1680, 1040, 1920, 180, 1920), "#d8a820", { seed: 99525, w: 3 }) + ink(pp(220, 1760, 1000, 1760), { w: 3, col: "#8a6a10", op: 0.7 });
  s += ink(pp(206, 400, 206, 1500), { w: 6, col: "#ffffff", op: 0.25 }) + `<path d="M260,160L420,160L220,1000L200,1000Z" fill="#ffffff" opacity="0.08"/>`;
  // the wheel rim across the bottom left + Ed's hand tight on it (white sleeve at the frame edge)
  const arc = []; for (let i = 0; i <= 22; i++) { const a = PI * (0.98 + i / 22 * 0.8); arc.push([260 + Math.cos(a) * 560, 2120 + Math.sin(a) * 560]); } s += tube(arc, Array(arc.length).fill(56), "#1e1c20", { seed: 99530, w: 3 }) + ink(arc.map(([x, y]) => [x + 6, y - 14]), { w: 6, col: "#6a6670", op: 0.6, taper: 0.1 });
  // r1 (glitch H5): his forearm from the white short sleeve at the bottom-left corner, short, the fist closed round the rim
  const sk = BUS.ed.skin, skS = BUS.ed.skinS; s += tube(pp(40, 2000, 170, 1850, 300, 1740), [210, 180, 160], sk, { seed: 99540, w: 4 }) + ink(pp(70, 1960, 180, 1830, 280, 1745), { w: 22, col: skS, op: 0.45, taper: 0.3 });
  s += shape(pp(-40, 1760, 120, 1830, 190, 1960, 150, 2000, -40, 2000), BUS.ed.shirt, { seed: 99541, w: 4 }) + ink(pp(120, 1830, 190, 1960), { w: 8, col: "#b8b4a8" });
  // r2 (Sol 19): the fist round a continuous rim: back of the hand below it, the four fingers curled over the top and down the
  // front of the rim (nails showing), the thumb opposing them from below; o.tight 0..1 = the grip tightens (knuckles pale, fingers
  // dig in) when he sees the man
  { const tg0 = o.tight ?? 0, rg = Math.sin(PI * ramp(tg0, 0.05, 0.5)), tg = clamp(tg0 + 0.12 * Math.sin(t * 5.5) * (1 - tg0)), ra = 7 + 2 * Math.sin(t * 2.3), h = (x, y) => { const a = ra * PI / 180; return [330 + x * Math.cos(a) - y * Math.sin(a), 1572 + x * Math.sin(a) + y * Math.cos(a)]; }, H = (pts) => pts.map(([x, y]) => h(x, y)), skL = mix(sk, "#fff4ea", 0.2 + 0.35 * tg);
    s += shape(H(pp(-92, 10, -80, -64, 70, -70, 96, 0, 92, 120, 60, 190, -40, 196, -100, 130)), sk, { seed: 99542, w: 4 }) + ink(H(pp(-50, 150, -40, 60)), { w: 4, col: skS, op: 0.35 }) + ink(H(pp(20, 160, 30, 60)), { w: 4, col: skS, op: 0.35 });
    const seg = arc.filter(([x, y]) => x > 180 && x < 520 && y < 1700); s += tube(seg, Array(seg.length).fill(56), "#1e1c20", { seed: 99531, w: 3 }) + ink(seg.map(([x, y]) => [x + 6, y - 14]), { w: 6, col: "#6a6670", op: 0.6, taper: 0.1 });   // the rim runs on through the fist
    for (let i = 0; i < 4; i++) { const x = -60 + i * 40, ln = 1 - 0.1 * Math.abs(i - 1.5); s += tube(H(pp(x, -60, x + 2, -78 - 26 * rg, x + 6, -40 - 40 * rg, x + 4, 14 + 6 * tg - 60 * rg)), [42, 42, 40, 36].map((v) => v * ln), sk, { seed: 99546 + i, w: 3 }) + shape(H(ell(x + 2, -66, 16, 10, 8)), skL, { line: false }) + shape(H(ell(x + 4, 8 + 6 * tg - 60 * rg, 12, 9, 7)), mix(sk, "#ffffff", 0.4), { seed: 99550 + i, w: 1.6 }); }   // r3 (Sol 19): a re-grip (the fingers lift off the rim and clamp down) as he sees the man, then a pulsing squeeze   // fingers curled over the top + down the front
    s += tube(H(pp(-90, 120, -104, 70, -84, 40, -56, 30)), [58, 52, 46, 40], sk, { seed: 99543, w: 3.4 }) + shape(H(ell(-58, 28, 12, 10, 8)), mix(sk, "#ffffff", 0.35), { seed: 99545, w: 1.8 }); }   // the thumb from below, its tip against the fingertips
  s += dots(120, 1800, 160, 120, 14, { seed: 99544, col: "#c8c0b0", r0: 2 });
  return s;
}
// ================================================================ THE FAN (S02/S03/S12, round 2): screen-composed, warm + bright (nothing near-black
// in the first 8 s). A 20 cm fan, 4 cream blades in a wire guard (one guard wire bent), set in the galvanised vent-pipe
// collar with a hose clamp; red + black wires taped down the wall to a car battery; dust fluff on the guard streams
// sideways while it runs and hangs straight down when it stops. o: run 0..1 (1 = soft see-through blade wedges + a hard
// hub, 0 = still blades with grey dust edges), kids true (4-5 faces lower left turned up to it), close (the still-blade
// close-up, shot 12), a (blade angle).
export function fanArt(o = {}) {
  const run = o.run ?? 1, a0 = o.a ?? 0.3, R0 = 260; let s = "";
  s += shape(ell(0, 0, R0 + 26, R0 + 26, 40), "#9aa0a4", { seed: 76000, w: 4 }) + shape(ell(0, 0, R0 + 6, R0 + 6, 40), o.back || "#9c8468", { seed: 76001, w: 3 }) + shape(ell(-30, -40, R0 * 0.8, R0 * 0.75, 30), "#b09070", { line: false }).replace("/>", ' opacity="0.6"/>');
  const blade = (a, k) => { const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10, r = lerp(44, 236, u), w = 0.42 * Math.sin(PI * (0.15 + 0.85 * u)) + 0.08; pts.push([Math.cos(a - w) * r, Math.sin(a - w) * r]); } for (let i = 10; i >= 0; i--) { const u = i / 10, r = lerp(44, 236, u), w = 0.1 + 0.06 * u; pts.push([Math.cos(a + w) * r, Math.sin(a + w) * r]); } return pts; };
  if (run > 0.5) { for (let k = 0; k < 4; k++) { const a = a0 + k * PI / 2, P = []; for (let i = 0; i <= 12; i++) { const b = a - 0.9 + i * 0.12; P.push([Math.cos(b) * 236, Math.sin(b) * 236]); } P.push([0, 0]); s += `<path d="${pth(P)}Z" fill="#efe6cc" opacity="0.42"/>` + `<path d="${pth(blade(a, k))}Z" fill="#fff6e0" opacity="0.35"/>`; } for (let r = 90; r < 240; r += 46) s += ink(Array.from({ length: 12 }, (_, i) => [Math.cos(a0 + i * 0.1) * r, Math.sin(a0 + i * 0.1) * r]), { w: 3, col: "#fff8ea", op: 0.5, taper: 0.5 }); }
  else for (let k = 0; k < 4; k++) { const a = a0 + k * PI / 2, P = blade(a, k); s += shape(P, "#efe6cc", { seed: 76010 + k, w: 3.4 }) + shape(P.slice(0, 11).concat(P.slice(0, 11).reverse().map(([x, y]) => [x * 0.97, y * 0.97])), "#d6ccb0", { line: false }) + ink(P.slice(1, 10), { w: 7, col: "#8a8478", op: 0.85, taper: 0.3 }) + fine(P.slice(13, 19), { seed: 76014 + k, w: 1.8 }); }
  s += shape(ell(0, 0, 46, 46, 20), "#4a4a50", { seed: 76020, w: 3 }) + shape(ell(-6, -8, 22, 20, 12), "#c8ccd4", { line: false }) + glint(-12, -14, 7, "#ffffff");
  // the wire guard: rings + spokes, one wire bent in
  let gd = ""; for (const r of [70, 125, 180, 232]) { const P = []; for (let i = 0; i <= 64; i++) { const b = i / 64 * 2 * PI; let rr = r; if (r === 180 && b > 0.6 && b < 1.0) rr = r - 26 * Math.sin((b - 0.6) / 0.4 * PI); P.push([Math.cos(b) * rr, Math.sin(b) * rr]); } gd += ink(P, { w: 3.2, col: "#d8dce0", op: 0.95, taper: 0.01, raw: true }) + ink(P.map(([x, y]) => [x + 1.5, y + 2]), { w: 1.6, col: "#5a5a60", op: 0.6, taper: 0.01, raw: true }); }
  for (let k = 0; k < 16; k++) { const b = k / 16 * 2 * PI; gd += ink([[Math.cos(b) * 52, Math.sin(b) * 52], [Math.cos(b) * 262, Math.sin(b) * 262]], { w: 3, col: "#d8dce0", op: 0.95, taper: 0.01, raw: true }); }
  s += gd;
  // dust fluff on the guard
  for (let k = 0; k < 7; k++) { const b = 0.3 + k * 0.85, r = [125, 180, 232][k % 3], x = Math.cos(b) * r, y = Math.sin(b) * r; s += shape(ell(x, y, 9, 7, 8), "#a8a296", { line: false }); for (let j = 0; j < 3; j++) s += ink(run > 0.5 ? pp(x, y, x + 18 + j * 6, y - 4 + j * 4, x + 34 + j * 8, y - 2 + j * 5) : pp(x, y, x - 2 + j * 3, y + 16 + j * 4, x - 4 + j * 3, y + 30 + j * 6), { w: 2, col: "#b8b2a6", op: 0.9, taper: 0.6 }); }
  return s;
}
export function fanShot(t = 0, o = {}) {
  const run = o.run ?? 1, close = o.close, fx = close ? 560 : 700, fy = close ? 900 : 560, k = close ? 1.75 : 1.0; let s = "";
  // the wall: vertical corrugation in a big warm flashlight pool
  const gid = uid("fw"); s += `<radialGradient id="${gid}" cx="${fx - 80}" cy="${fy + 380}" r="1250" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#e8b878"/><stop offset="0.45" stop-color="#b07a48"/><stop offset="1" stop-color="#4a2c1a"/></radialGradient><rect width="1080" height="1920" fill="url(#${gid})"/>`;
  for (let x = -20; x < 1100; x += 54) s += `<path d="M${x},0L${x + 22},0L${x + 22},1920L${x},1920Z" fill="#5a3418" opacity="0.18"/>` + ink(pp(x + 23, 0, x + 23, 1920), { w: 2.4, col: "#fff0d0", op: 0.25, taper: 0.01 });
  s += ink(pp(-20, 260, 1100, 240), { w: 5, col: "#3a2414", op: 0.6 }) + dotsP(Array.from({ length: 20 }, (_, i) => [i * 56 + 10, 252 - i * 0.4, 5]), "#d8c8a8", 0.9);
  // the galvanised pipe from the ceiling into the collar, the hose clamp
  s += tube(pp(fx + 120 * k, -60, fx + 60 * k, fy - 260 * k, fx, fy - 40 * k), [210 * k, 200 * k, 190 * k], "#a8acb0", { seed: 76100, w: 4 }) + ink(pp(fx + 70 * k, -60, fx + 20 * k, fy - 260 * k), { w: 14 * k, col: "#e0e4e8", op: 0.7, taper: 0.2 }) + dots(fx - 60 * k, 0, 200 * k, fy - 200 * k, 30, { seed: 76101, col: "#7a7e84", r0: 3 });
  s += ink(pp(fx - 95 * k, fy - 300 * k, fx + 110 * k, fy - 290 * k), { w: 26 * k, col: "#7a7e84", taper: 0.05 }) + poly(pp(fx + 100 * k, fy - 312 * k, fx + 150 * k, fy - 312 * k, fx + 150 * k, fy - 272 * k, fx + 100 * k, fy - 272 * k), "#9a9ea4", { seed: 76102, w: 2.4 });
  // red + black wires taped down the wall to the car battery
  if (!close) { const wr = (dx, col) => ink(pp(fx + 200 + dx, fy + 220, fx + 260 + dx, fy + 600, fx + 240 + dx, fy + 1000, fx + 220 + dx, 1640), { w: 8, col, taper: 0.02 }); s += wr(0, "#c23a2a") + wr(16, "#1e1e22"); for (const y of [fy + 450, fy + 850]) s += poly(pp(fx + 220, y, fx + 300, y - 6, fx + 302, y + 30, fx + 222, y + 36), "#e8dcb8", { seed: 76110 + y, w: 2 }); s += g(carBattery({}), { x: fx + 230, y: 1840, sx: 1.6 }); }
  s += halo(fx, fy, 420 * k, "#ffe8b8", 0.8, 76120);
  s += g(fanArt({ run, a: (o.a ?? 0.3) + t * run * 0.0 }), { x: fx, y: fy, sx: k });
  // the children's faces lower left, turned up to it, in the warm pool
  if (o.kids !== false && !close) { const kd = [[118, 1170, 0.85, 3, [0.8, -0.8]], [150, 1450, 1.05, 0, [0.7, -0.9]], [400, 1330, 0.95, 2, [0.5, -1]], [260, 1740, 1.2, 5, [0.6, -0.8]], [560, 1600, 1.1, 7, [0.4, -1]]];; for (const [x, y, sc, sd, lk] of kd) s += g(kidBust({ torso: sd === 3 ? 0 : 1100, body: sd === 3 ? "sit" : undefined, seed: 40 + sd % 8, ...(() => { const K_ = KIDS[sd % 8]; return { hs: K_.hs, hair: K_.hair, skinI: K_.skinI, shirt: K_.shirt }; })(), face: true, up: 0.8, under: 0.25, look: lk, eyes: "open", mouth: sd === 2 ? "o" : "line", arms: sd === 5 || sd === 3 ? "hug" : undefined }), { x, y: y + 262 * sc, sx: sc }) + (sd === 3 ? `<ellipse cx="${x}" cy="${n(y + (262 + 205) * sc)}" rx="${n(150 * sc)}" ry="${n(16 * sc)}" fill="#1a120c" opacity="0.5"/>` : ""); }   // r3 (Sol 14): the far-left boy sits on the floor hugging his knees (a seat shadow), no long torso
  if (o.kids !== false && !close) { const pid = uid("fp"); s += `<radialGradient id="${pid}" cx="300" cy="1480" r="520" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd9a0" stop-opacity="0.5"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient><rect x="0" y="900" width="1080" height="1020" fill="url(#${pid})" style="mix-blend-mode:screen"/>`; }
  return s;
}
// ================================================================ S14 ED LIT FROM BELOW (round 2, screen): his flashlight on the floor below left
// lights the chin, under the nose, the lower lids + the belly of the shirt; shadows go UP; the top of the head + shoulders
// fall to #2A1C14; warm glints on the lower rims of the glasses; eyes up at the hatch, jaw set; sweat-dark collar +
// underarms, top button open, a shirt tail out, dust, grey stubble; both hands already on a mattress edge.
export function edUnderShot(t = 0, o = {}) {
  const C = BUS.ed, k = 2.15, hx = 560, hy = 700; let s = `<rect width="1080" height="1920" fill="#2a1c14"/>`;
  s += `<radialGradient id="euB" cx="250" cy="1900" r="1500" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8a5a34"/><stop offset="0.5" stop-color="#4a2e1c"/><stop offset="1" stop-color="#2a1c14"/></radialGradient><rect width="1080" height="1920" fill="url(#euB)"/>`;
  for (let y = 0; y < 900; y += 60) s += ink(pp(0, y, 1080, y - 30), { w: 3, col: "#1a100a", op: 0.5 });
  // body: shoulders off both edges, open collar, sweat patches, pocket + 2 pens, the lit belly
  const sh = "#e8e4d8"; s += shape(pp(-60, 1130, 260, 1010, 400, 990, 720, 990, 860, 1010, 1140, 1130, 1140, 1940, -60, 1940), sh, { seed: 77000, w: 4.4 });
  s += `<linearGradient id="euS" x1="0" y1="1000" x2="0" y2="1900" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2a1c14" stop-opacity="0.35"/><stop offset="0.45" stop-color="#2a1c14" stop-opacity="0.08"/><stop offset="1" stop-color="#fff0d0" stop-opacity="0.35"/></linearGradient><path d="M-60,1130L260,1010L400,990L720,990L860,1010L1140,1130L1140,1940L-60,1940Z" fill="url(#euS)"/>`;
  s += shape(pp(400, 990, 560, 1260, 720, 990, 660, 1000, 560, 1150, 460, 1000), C.skin, { seed: 77001, w: 3 }) + shape(pp(470, 1010, 560, 1170, 650, 1010), "#b9774f", { line: false }).replace("/>", ' opacity="0.6"/>');
  s += shape(pp(380, 990, 300, 1040, 420, 1200, 470, 1010), "#d8d2c4", { seed: 77002, w: 3 }) + shape(pp(740, 990, 820, 1040, 700, 1200, 650, 1010), "#d8d2c4", { seed: 77003, w: 3 }) + ink(pp(380, 1000, 560, 1270, 740, 1000), { w: 18, col: "#a89a84", op: 0.45, taper: 0.1 });
  s += shape(ell(560, 1330, 12, 12, 8), "#f4f1e6", { w: 2 }) + ink(pp(560, 1290, 562, 1940), { w: 3, col: "#b8b4a8" }) + shape(ell(560, 1500, 12, 12, 8), "#f4f1e6", { w: 2 }) + shape(ell(560, 1690, 12, 12, 8), "#f4f1e6", { w: 2 });
  s += poly(pp(680, 1280, 860, 1290, 856, 1450, 684, 1440), "#ddd8ca", { seed: 77004, w: 3 }) + tube(pp(720, 1340, 724, 1220), [22, 22], "#2a4a8a", { seed: 77005, w: 2.4 }) + tube(pp(770, 1340, 776, 1230), [22, 22], "#c23a2a", { seed: 77006, w: 2.4 });
  s += shape(ell(140, 1350, 120, 200, 14), "#a8a090", { line: false }).replace("/>", ' opacity="0.35"/>') + shape(ell(980, 1350, 120, 200, 14), "#a8a090", { line: false }).replace("/>", ' opacity="0.35"/>');
  s += poly(pp(300, 1840, 520, 1850, 500, 1940, 290, 1940), "#d8d2c4", { seed: 77007, w: 3 }) + dots(0, 1010, 400, 150, 30, { seed: 77008, col: "#8a7a60", r0: 3 }) + dots(700, 1010, 400, 150, 30, { seed: 77009, col: "#8a7a60", r0: 3 });
  // r1 (glitch H3): cropped at the chest, no hands in frame (the arms hang off both edges inside the sleeves); the short
  // sleeves at the frame edges, the upper arms just starting below them
  // r2 (Sol 10): the bare upper arms hang from the sleeve openings down off the bottom edge (no shoulder pads); each sleeve
  // has a hem with its dark inside; lit from below like the face
  for (const sd of [-1, 1]) { const x0 = sd < 0 ? -60 : 1140, ax = x0 - sd * 150; s += tube(pp(ax, 1420, ax + sd * 6, 1700, ax + sd * 16, 1980), [190, 176, 166], "#d79a72", { seed: 77024 + sd, w: 4 }) + ink(pp(ax - sd * 70, 1500, ax - sd * 64, 1960), { w: 12, col: "#f0c08a", op: 0.55, taper: 0.3 }) + ink(pp(ax + sd * 74, 1520, ax + sd * 80, 1960), { w: 16, col: "#8a5a40", op: 0.4, taper: 0.3 }); }
  for (const sd of [-1, 1]) { const x0 = sd < 0 ? -60 : 1140; s += shape(pp(x0, 1130, x0 - sd * 200, 1070, x0 - sd * 250, 1500, x0, 1560), "#ddd8ca", { seed: 77020 + sd, w: 4 }) + ink(pp(x0 - sd * 190, 1090, x0 - sd * 240, 1480), { w: 6, col: "#a89a84", op: 0.5 }) + shape(pp(x0 - sd * 20, 1500, x0 - sd * 120, 1478, x0 - sd * 248, 1492, x0 - sd * 236, 1530, x0 - sd * 110, 1546, x0 - sd * 10, 1560), "#6a6050", { seed: 77026 + sd, w: 3 }); }
  // the head, lit from below, + the round-2 extras: dark crown, glasses-frame shadows thrown UP onto the forehead, glints, stubble
  let h = edHead({ under: 1, smile: -0.25, look: [0.15, -1], sweat: 1 });
  h += `<linearGradient id="euH" x1="0" y1="-160" x2="0" y2="10" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2a1c14" stop-opacity="0.9"/><stop offset="1" stop-color="#2a1c14" stop-opacity="0"/></linearGradient><path d="M-150,-170L150,-170L150,10L-150,10Z" fill="url(#euH)"/>`;
  for (const sd of [-1, 1]) h += ink(pp(sd * 53 - 46, -72, sd * 53, -84, sd * 53 + 46, -72), { w: 4, col: "#5a3a28", op: 0.55, taper: 0.3 }) + ink(pp(sd * 53 - 30, 20, sd * 53, 24, sd * 53 + 28, 20), { w: 3, col: "#ffd98e", op: 0.95, taper: 0.4 });
  h += dots(-90, 60, 180, 90, 60, { seed: 77030, col: "#9a948a", r0: 1.3, op: 0.9 }) + dots(-120, -150, 240, 40, 16, { seed: 77031, col: "#b8a888", r0: 2, op: 0.8 });
  s += g(h, { x: hx, y: hy, sx: k });
  s += halo(120, 1950, 420, "#ffe0a0", 0.5, 77040);
  return s;
}
// ================================================================ S16-17 INSIDE THE BOX (round 2, screen): from his shoulder looking up. The plank
// lid fills the top 40 % (5 planks, nail rows, knots, dirt sifting through every gap); raw plank walls converge up to it;
// one fist IN CONTACT with a plank: a star crack in pale fresh wood, splinters, a dust puff; the other forearm braced flat
// on the wall; his shoulders touch both walls; the hatch's 4 cm steel lip in the bottom corners. o.hit 0..1.
export function boxShot(t = 0, o = {}) {
  const hit = o.hit ?? 1, ly = 770; let s = `<rect width="1080" height="1920" fill="#2a1a10"/>`;
  // walls (horizontal raw planks) converging up to the lid
  const wall = (pts, sd) => { let w = shape(pts, "#8a6040", { seed: sd, w: 3.4 }); for (let k = 1; k < 6; k++) { const u = k / 6, a = lerp3(pts[0].concat(0), pts[1].concat(0), u), b = lerp3(pts[3].concat(0), pts[2].concat(0), u); w += ink([a, b], { w: 4, col: "#3a2414", op: 0.8 }); } return w + grain(Math.min(...pts.map((p) => p[0])), ly, 400, 1150, { seed: sd + 1, dens: 0.3, ang: 0.2 }); };
  s += wall(pp(-20, 1940, -20, ly - 40, 150, ly, 150, 1700), 78000) + wall(pp(1100, 1940, 1100, ly - 40, 930, ly, 930, 1700), 78010);
  s += poly(pp(150, ly, 930, ly, 930, 1700, 150, 1700), "#3a2416", { seed: 78020, w: 3 });
  // the lid: 5 planks (14 cm), gaps with dirt sifting, nail rows, knots; fresh pale wood at the crack
  const pw = (930 - 150) / 5; for (let k = 0; k < 5; k++) { const x0 = 150 + k * pw + 4, x1 = 150 + (k + 1) * pw - 4; s += poly(pp(x0 - 150 * (1 - k / 4.5) * 0.8, -20, x1 - 150 * (1 - (k + 1) / 4.5) * 0.8 + 120 * (k / 4.5), -20, x1, ly, x0, ly).map(([x, y]) => [x, y]), ["#c49a62", "#b98a56", "#a87a48", "#c8a068", "#b48852"][k], { seed: 78030 + k, w: 3 });
    s += grain(x0, 0, x1 - x0, ly, { seed: 78040 + k, dens: 0.5, ang: PI / 2 }) + dotsP([[x0 + 24, ly - 30, 5], [x1 - 24, ly - 30, 5], [x0 + 20, 60, 4], [x1 - 20, 60, 4]], "#2a2a2a", 0.95) + shape(ell(x0 + (x1 - x0) * (0.3 + 0.4 * h2(k, 1, 78)), 200 + 300 * h2(k, 2, 78), 16, 26, 10), "#7a5434", { seed: 78050 + k, w: 2 }); }
  for (let k = 1; k < 5; k++) { const x = 150 + k * pw; s += ink(pp(x - 60 * (1 - k / 5), 0, x, ly), { w: 7, col: "#140a06" }); const gr = []; for (let i = 0; i < 60; i++) { const v = (h2(i, k, 79) + t * 0.6) % 1; gr.push([x + (h2(i, 3, 79) - 0.5) * (6 + 40 * v), ly + v * 900, [1.1, 2, 3.5][i % 3]]); } s += dotsP(gr, "#7a4e2a", 0.95); }
  // r2 (Sol 16, 17, 27, 28): ONE strike on plank 3: o.hit 0..1 = wind-up (0-0.45, the fist drops back), contact (0.5: star
  // crack, a plank piece kicks loose and falls, dust), recoil (0.5-0.75); o.dig 0..1 (S17): his hand works in the hole,
  // scooping soil that falls past his cheek. Arms: shoulder -> elbow -> wrist on both sides, the punching forearm foreshortened.
  const fx = 610, fy = 560, dig = o.dig ?? 0, cracked = hit >= 0.5, wind = hit < 0.5 ? ease(ramp(hit, 0, 0.45)) : 1 - ease(ramp(hit, 0.5, 0.56)), rec = hit >= 0.5 ? Math.sin(PI * ramp(hit, 0.5, 0.8)) : 0;
  // r3 (Sol 27): the strike builds over several frames: the plank flexes (a pale stress bulge, dust from the seams) at contact,
  // the crack lines run out, the torn hole opens to full size over ~0.15 s, the loose piece breaks away after it
  const flex = hit < 0.5 ? ease(ramp(hit, 0.4, 0.5)) : 1 - ramp(hit, 0.5, 0.6), hg = cracked ? ease(ramp(hit, 0.5, 0.64)) : 0, cr = cracked ? ramp(hit, 0.5, 0.57) : 0;
  if (flex > 0) s += shape(ell(fx, fy - 60, 90 * flex + 20, 50 * flex + 10, 14), "#e8c88e", { line: false }).replace("/>", ` opacity="${n(0.7 * flex)}"/>`) + ink(pp(fx - 120 * flex, fy - 60, fx + 120 * flex, fy - 70), { w: 4, col: "#3a2414", op: 0.6 * flex });
  if (cracked) { s += [0, 1, 2, 3, 4, 5, 6].map((i) => { const a = i / 7 * 2 * PI + 0.3, L = (70 + 60 * h2(i, 1, 80)) * (0.3 + 0.7 * cr); return ink(pp(fx, fy - 70, fx + Math.cos(a) * L * 0.5, fy - 70 + Math.sin(a) * L * 0.5, fx + Math.cos(a) * L, fy - 70 + Math.sin(a) * L), { w: 5, col: "#2a1a0e", taper: 0.5 }); }).join("");
    s += g(shape(pp(fx - 70, fy - 120, fx - 20, fy - 150, fx + 50, fy - 130, fx + 80, fy - 60, fx + 40, fy - 10, fx - 40, fy - 20, fx - 80, fy - 60), "#ebcb8e", { seed: 78060, w: 2.4 }) + shape(pp(fx - 52, fy - 106, fx - 14, fy - 128, fx + 40, fy - 112, fx + 60, fy - 64, fx + 28, fy - 30, fx - 30, fy - 36, fx - 60, fy - 66), "#2a160a", { seed: 78061, w: 2 }), { x: fx * (1 - lerp(0.25, 1, hg)), y: (fy - 70) * (1 - lerp(0.25, 1, hg)), sx: lerp(0.25, 1, hg) });   // the hole: pale torn wood round packed soil, opening up
    for (let i = 0; i < 8; i++) { const x = fx - 120 + i * 34, y = fy - 20 + 12 * Math.sin(i); s += shape(pp(x - 6, y - 10, x + 6, y - 10, x + 2 + 8 * (h2(i, 2, 80) - 0.5), y + (50 + 40 * h2(i, 3, 80)) * hg), "#ebcb8e", { seed: 78070 + i, w: 1.8 }); }
    const kf = ramp(hit, 0.56, 1); if (kf < 1) { const px = fx + 120 + 260 * kf, py = fy + 40 + 900 * kf * kf - 30 * (1 - ramp(hit, 0.5, 0.56)); s += g(poly(pp(-60, -14, 60, -18, 66, 12, -56, 16), "#c8a068", { seed: 78065, w: 2.6 }) + ink(pp(-50, 0, 50, -2), { w: 3, col: "#8a6a40" }), { x: px, y: py, r: 40 + 300 * kf }); }   // the plank piece flexes out, then kicks loose
    s += halo(fx, fy - 40, 240 * (1 - 0.6 * ramp(hit, 0.5, 1)), "#e8d0a0", 0.6, 78080) + dots(fx - 200, fy - 140, 400, 220, 40, { seed: 78081, col: "#d8c098", r0: 4, op: 0.7 * (1 - 0.5 * ramp(hit, 0.5, 1)) }); }
  else s += shape(ell(fx, fy - 70, 40, 26, 10), "#b98a56", { line: false });
  // soil falling from the hole while he digs: clods + grains past his cheek
  if (cracked) { const gr = []; for (let i = 0; i < 90; i++) { const u = (h2(i, 1, 77) + t * (0.6 + 0.9 * dig)) % 1; if (h2(i, 2, 77) > 0.25 + 0.75 * dig) continue; gr.push([fx - 40 + 80 * h2(i, 3, 77) - 260 * u, fy - 40 + u * 1300, [1.5, 3, 5][i % 3]]); } s += dotsP(gr, "#6a4224", 0.95); }
  const sk = BUS.skin[0], skS = BUS.skinS[0];
  // the braced (left) arm: shoulder -> elbow out against the wall -> the wrist narrows -> the hand flat on the plank wall
  s += tube(pp(250, 1700, 80, 1480, 170, 1380, 230, 1310), [200, 170, 140, 118], sk, { seed: 78092, w: 4 }) + ink(pp(120, 1500, 200, 1350), { w: 16, col: skS, op: 0.4, taper: 0.3 }) + fine(pp(70, 1500, 96, 1470, 120, 1480), { w: 3, seed: 78087 }) + mitt(240, 1300, 14, 150, sk, { kind: "open", back: true, nails: true, seed: 78093, side: -1 });
  // the working (right) arm: shoulder -> elbow out to the right -> foreshortened forearm (muscle + wrist) -> the hand.
  // r3 (Sol 28, B6): S17 dig cycle: the open hand (back to us, thumb on the left as in S18) goes up into the hole, the
  // fingers close on soil, he drags it down past the boards' edge and lets it go: the clump falls past his face
  const ph = dig > 0 ? (((t * 1.5 + (o.ph0 ?? 0)) % 1) + 1) % 1 : 0, up = dig > 0 ? (ph < 0.35 ? ease(ph / 0.35) : ph < 0.45 ? 1 : 1 - ease((ph - 0.45) / 0.4)) : 0, cu = dig > 0 ? (ph < 0.35 ? 0 : ph < 0.45 ? (ph - 0.35) / 0.1 : ph < 0.82 ? 1 : 1 - (ph - 0.82) / 0.18) : 0;
  { const F = dig > 0 ? [lerp(fx - 120, fx + 10, up), lerp(fy + 330, fy + 40, up)] : [fx + 30 + 20 * rec, fy + 170 + 330 * wind + 90 * rec], EL = [880 + 30 * wind + 30 * (1 - up) * dig, 1180 + 120 * wind + 120 * (1 - up) * dig], SH = [770, 1640];
    const fm = lerp3(EL.concat(0), F.concat(0), 0.55).slice(0, 2), wr = lerp3(EL.concat(0), F.concat(0), 0.86).slice(0, 2);
    s += tube([SH, EL], [230, 190], sk, { seed: 78090, w: 4 }) + tube([EL, fm, wr, F], [190, 178, 140, 132], sk, { seed: 78089, w: 4 }) + ink([[SH[0] + 60, SH[1] - 40], [EL[0] + 50, EL[1]], [F[0] + 40, F[1] + 20]], { w: 22, col: skS, op: 0.45, taper: 0.3 }) + shape(ell(EL[0] + 10, EL[1] + 10, 70, 56, 10), mix(sk, skS, 0.4), { line: false }).replace("/>", ' opacity="0.5"/>') + fine([[EL[0] - 40, EL[1] - 20], [EL[0] - 10, EL[1] - 50]], { w: 3, seed: 78088 });
    const ha = Math.atan2(F[0] - EL[0], -(F[1] - EL[1])) * 180 / PI;
    if (dig > 0) { s += mitt(F[0], F[1], ha, 170, sk, { kind: "open", curl: cu, back: true, nails: true, seed: 78091, side: -1 }); if (cu > 0.5 && ph > 0.4) s += shape(pp(F[0] - 70, F[1] - 150, F[0] - 10, F[1] - 190, F[0] + 60, F[1] - 160, F[0] + 50, F[1] - 110, F[0] - 60, F[1] - 110), "#5a3a1e", { seed: 78086, w: 2.6 }); }
    else s += mitt(F[0] - 20, F[1], -8, 180, sk, { kind: "fist", back: true, nails: true, seed: 78091, side: -1 }); }
  // the dropped clump falls past his face (released at the end of each scoop)
  if (dig > 0 && ph > 0.82) { const f = (ph - 0.82) / 0.18, x = fx - 160 - 120 * f, y = fy + 200 + 900 * f * f; s += shape(pp(x - 50, y - 30, x, y - 50, x + 50, y - 20, x + 40, y + 30, x - 40, y + 30), "#5a3a1e", { seed: 78085, w: 2.4 }); }
  // r3 (Sol 17): shoulders as a body, not a bar: the deltoids rise where the arms come out, the neck dips under the head
  const shp = pp(-40, 1940, -30, 1740, 60, 1640, 200, 1600, 320, 1640, 420, 1700, 560, 1690, 660, 1620, 780, 1570, 900, 1610, 1060, 1720, 1120, 1940);
  s += shape(shp, BUS.boy.b, { seed: 78094, w: 4 }); { const id = uid("bs"); s += `<clipPath id="${id}"><path d="${pth(shp)}Z"/></clipPath><g clip-path="url(#${id})">` + [0, 1, 2, 3, 4, 5, 6].map((k) => `<path d="M-40,${1620 + k * 50}C300,${1580 + k * 50} 700,${1560 + k * 50} 1120,${1610 + k * 50}L1120,${1626 + k * 50}C700,${1576 + k * 50} 300,${1596 + k * 50} -40,${1636 + k * 50}Z" fill="${k % 2 ? BUS.boy.a : BUS.boy.c}"/>`).join("") + `<path d="M-40,1940L-40,1800C200,1760 900,1740 1120,1800L1120,1940Z" fill="#2a160a" opacity="0.25"/></g>`; }
  s += ink(pp(200, 1604, 250, 1720), { w: 5, col: "#b8b0a0", op: 0.7 }) + ink(pp(780, 1574, 730, 1700), { w: 5, col: "#b8b0a0", op: 0.7 });   // sleeve seams
  // his head: rear three-quarter; r3 (Sol 28): while he digs he turns his face away from the falling soil: the lost profile
  // (brow, nose, lips, chin), the eye squeezed shut, dirt on cheek and brow
  { const tn = ease(ramp(dig, 0.2, 0.6)), hx = 470 - 60 * tn, hy = 1700; s += g(boyHead({ back: true }), { x: hx, y: hy, sx: 1.9, r: -10 - 14 * tn });
    const P = (x, y) => [hx + x, hy + y];
    const X = (v) => v + 50 * tn; s += shape([P(140, -80), P(X(180), -60), P(X(196), -20), P(X(222), 14), P(X(200), 34), P(X(206), 60), P(X(188), 100), P(150, 140), P(120, 40)], sk, { seed: 78097, w: 3 }) + shape(ell(hx + 120, hy + 10, 22, 34, 8), skS, { seed: 78098, w: 2.6 });
    s += ink([P(X(156), -36), P(X(186), -40)], { w: 6 }) + ink([P(X(150), -62), P(X(190), -66)], { w: 6, col: BUS.boy.hair }) + (tn > 0.3 ? ink([P(X(176), 72), P(X(198), 68)], { w: 5, col: "#7a3a2a" }) : "") + dotsP(Array.from({ length: 6 + Math.round(16 * dig) }, (_, i) => [hx + X(140 + 60 * h2(i, 1, 781)), hy - 60 + 170 * h2(i, 2, 781), 4 + 4 * h2(i, 3, 781)]), "#4a2a14", 0.95); }
  s += poly(pp(-20, 1820, 120, 1800, 110, 1940, -20, 1940), "#7a7468", { seed: 78095, w: 3 }) + poly(pp(1100, 1820, 960, 1800, 970, 1940, 1100, 1940), "#7a7468", { seed: 78096, w: 3 });
  s += `<path d="M300,1940L540,800L780,1940Z" fill="#ffe0a8" opacity="0.08" style="mix-blend-mode:screen"/>`;
  return s;
}
// ================================================================ S10 THE LID FROM BELOW (round 2, screen): a steel plate with a welded cross-brace,
// rust, beads of condensation, dirt sifting from its edges; four hands flat on it (Ed's two, Mike's two), wrists +
// forearms from the bottom edge, elbows locked. o.push 0..1 (the hands strain; the plate does not move).
export function lidShot(t = 0, o = {}) {
  let s = `<rect width="1080" height="1920" fill="#2a1e16"/>`; const L0 = 120, L1 = 960, T0 = 120, T1 = 960;
  s += `<radialGradient id="ldG" cx="540" cy="900" r="1000" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6a5038"/><stop offset="1" stop-color="#2a1e16"/></radialGradient><rect width="1080" height="1920" fill="url(#ldG)"/>`;
  s += poly(pp(0, T1 + 60, 1080, T1 + 60, 1080, T1 + 180, 0, T1 + 180), "#5a4e42", { seed: 79000, w: 3 }) + poly(pp(L0 - 60, T0 - 60, L1 + 60, T0 - 60, L1 + 60, T1 + 60, L0 - 60, T1 + 60), "#a87a48", { seed: 79001, w: 4 }) + grain(L0 - 60, T0 - 60, L1 - L0 + 120, 60, { seed: 79006, dens: 0.4 });   // r2 (Sol 40): the same wood box frame round the steel lid as in S9/S15
  s += poly(pp(L0, T0, L1, T0, L1, T1, L0, T1), "#8a8276", { seed: 79002, w: 4 }) + grain(L0, T0, L1 - L0, T1 - T0, { seed: 79003, dens: 0.15, col: "#6a6258" });
  s += poly(pp(L0, (T0 + T1) / 2 - 22, L1, (T0 + T1) / 2 - 22, L1, (T0 + T1) / 2 + 22, L0, (T0 + T1) / 2 + 22), "#9a9286", { seed: 79004, w: 3 }) + poly(pp((L0 + L1) / 2 - 22, T0, (L0 + L1) / 2 + 22, T0, (L0 + L1) / 2 + 22, T1, (L0 + L1) / 2 - 22, T1), "#9a9286", { seed: 79005, w: 3 }) + dotsP(Array.from({ length: 30 }, (_, i) => [(L0 + L1) / 2 + (i % 2 ? 24 : -24), T0 + i * 28, 3]), "#5a5248", 0.8);
  for (let i = 0; i < 9; i++) s += `<path d="M${L0 + 80 * i + 40},${T0}C${L0 + 80 * i + 50},${T0 + 120},${L0 + 80 * i + 30},${T0 + 240},${L0 + 80 * i + 44},${T0 + 300 + 100 * h2(i, 1, 79)}" stroke="#9a5a2c" stroke-width="${6 + 6 * h2(i, 2, 79)}" fill="none" opacity="0.5"/>`;
  const bd = []; for (let i = 0; i < 70; i++) bd.push([L0 + (L1 - L0) * h2(i, 3, 79), T0 + (T1 - T0) * h2(i, 4, 79), 2 + 4 * h2(i, 5, 79)]); s += dotsP(bd, "#dfe6ea", 0.85) + dotsP(bd.map(([x, y, r]) => [x - r * 0.3, y - r * 0.3, r * 0.4]), "#ffffff", 0.9);
  for (const [x0, y0, x1, y1] of [[L0, T0, L1, T0], [L0, T1, L1, T1], [L0, T0, L0, T1], [L1, T0, L1, T1]]) { const gr = []; for (let i = 0; i < 50; i++) { const u = h2(i, x0 + y0, 79), v = (h2(i, 7, 79) + t * 0.5) % 1; gr.push([lerp(x0, x1, u) + (x0 === x1 ? (x0 < 540 ? 1 : -1) * v * 30 : 0), lerp(y0, y1, u) + v * 200, [1.1, 2, 3][i % 3]]); } s += dotsP(gr, "#7a4e2a", 0.9); }
  // r1 (glitch H2): four hands pressed FLAT on the plate, backs to us, fingers spread; short foreshortened forearms rising
  // from the sleeves at the frame bottom (camera just under the lid): Ed's two big hands outside (white short sleeves,
  // hairy forearms), Mike's two boy-size hands inside (striped sleeves). Each forearm widens toward us.
  s += tube(pp(700, 300, 700, 250, 860, 250, 860, 300), [26, 26, 26, 26], "#9a9286", { seed: 79007, w: 3 });   // the inside handle (as seen in S9)
  // r2 (Sol 7, 8): two people side by side, each arm pair joined to its own body: ED near at the left (big: the back of his
  // head + white shirt shoulders at the frame bottom), MIKE a step further at the right (smaller, striped shoulders, higher
  // in frame). Backs of the hands on the plate, bent elbows; o.push 0..1: the wrists straighten + hands flatten under load,
  // the elbows bend out, the shoulders hunch
  const push = o.push ?? 1, arm = (sh, el, wr, size, w, col, slv, stripe, sd, ang) => {
    const cuf = lerp3(sh.concat(0), el.concat(0), 0.45).slice(0, 2);
    let a = tube([sh, cuf], [w * 1.25, w * 1.12], slv, { seed: sd + 1, w: 4 });
    if (stripe) for (let k = 1; k < 4; k++) { const q = lerp3(sh.concat(0), cuf.concat(0), k / 4).slice(0, 2); a += ink([[q[0] - w * 0.55, q[1] + 4], [q[0] + w * 0.55, q[1] - 4]], { w: 10, col: k % 2 ? BUS.boy.a : BUS.boy.c }); }
    a += tube([lerp3(sh.concat(0), cuf.concat(0), 0.85).slice(0, 2), el, lerp3(el.concat(0), wr.concat(0), 0.5).slice(0, 2), wr], [w * 0.95, w * 0.92, w * 0.8, size * 0.7], col, { seed: sd, w: 4 }) + ink([el, wr], { w: w * 0.12, col: mix(col, "#000000", 0.3), op: 0.3, taper: 0.3 });
    a += ink([[cuf[0] - w * 0.6, cuf[1] + w * 0.1], [cuf[0] + w * 0.6, cuf[1] - w * 0.1]], { w: 6, col: mix(slv, "#000000", 0.35), op: 0.8 });   // the sleeve hem
    // r3 (Sol 8): the load reads: a dark contact shadow where the hand meets the steel, pale pressed fingertip pads, the
    // knuckles flattened, tendons standing on the back of the hand, a fine tremble under the strain, dust shaken off the edge
    const tr = push > 0.4 ? 3 * Math.sin(t * 37 + sd) * push : 0, W2 = [wr[0] + tr, wr[1] + tr * 0.6], a0 = ang * PI / 180, fx = Math.sin(a0), fy = -Math.cos(a0), sz = size * (1 - 0.05 * push), kk = sz / 100;
    let h = shape(ell(W2[0] + fx * 120 * kk, W2[1] + fy * 120 * kk, 80 * kk, 110 * kk, 14), "#1a120c", { line: false }).replace("/>", ` opacity="${n(0.25 + 0.35 * push)}"/>`);
    h += mitt(W2[0], W2[1], ang, sz, col, { kind: "open", seed: sd + 2, back: true, nails: true, side: ang < 0 ? -1 : 1 });
    for (let i = 0; i < 4; i++) { const bx = (-36 + i * 24) * kk, L = [70, 82, 78, 62][i] * kk, an = a0 + (-14 + i * 9) * PI / 180, tx = W2[0] + Math.cos(a0) * bx + Math.sin(an) * (96 * kk + L), ty = W2[1] + Math.sin(a0) * bx - Math.cos(an) * (96 * kk + L); h += shape(ell(tx, ty, 12 * kk, 9 * kk, 8), mix(col, "#ffffff", 0.45 * push), { line: false }); }
    for (let i = 0; i < 3; i++) { const bx = (-26 + i * 24) * kk; h += ink([[W2[0] + Math.cos(a0) * bx + fx * 20 * kk, W2[1] + Math.sin(a0) * bx + fy * 20 * kk], [W2[0] + Math.cos(a0) * bx + fx * 80 * kk, W2[1] + Math.sin(a0) * bx + fy * 80 * kk]], { w: 5 * kk, col: mix(col, "#ffffff", 0.3), op: 0.5 * push, taper: 0.3 }); }
    return a + h;
  };
  const bendE = 40 * push, up = 24 * push, wa = lerp(24, 5, push);
  // Mike (further, right)
  s += shape(pp(600, 1940, 610, 1600, 690, 1490 + up * 0.5, 910, 1490 + up * 0.5, 990, 1600, 1000, 1940), BUS.boy.b, { seed: 79140, w: 4 });
  for (let k = 0; k < 6; k++) s += ink(pp(612, 1600 + k * 60, 990, 1600 + k * 60), { w: 14, col: k % 2 ? BUS.boy.a : BUS.boy.c, op: 0.9 });
  s += arm([700, 1520], [600 - bendE * 0.7, 1250], [655, 905 - up], 118, 150, BUS.skin[0], BUS.boy.b, true, 79120, -wa) + arm([900, 1520], [990 + bendE * 0.4, 1250], [865, 905 - up], 118, 150, BUS.skin[0], BUS.boy.b, true, 79130, wa);
  s += g(boyHead({ back: true }), { x: 800, y: 1450 + up * 0.5, sx: 1.0 });
  // Ed (near, left)
  s += shape(pp(-40, 1940, -40, 1660, 80, 1580 + up, 440, 1580 + up, 560, 1680, 580, 1940), BUS.ed.shirt, { seed: 79150, w: 4 }) + ink(pp(250, 1640, 250, 1940), { w: 4, col: "#a8a090", op: 0.6 });
  s += arm([80, 1660], [60 - bendE, 1280], [285, 790 - up], 168, 210, BUS.ed.skin, BUS.ed.shirt, false, 79100, -wa) + arm([450, 1660], [585 + bendE, 1240], [455, 800 - up], 168, 210, BUS.ed.skin, BUS.ed.shirt, false, 79110, wa);
  for (const [x, y] of [[120, 1100], [150, 1000], [470, 1050], [500, 960]]) s += ink(pp(x, y, x + 10, y - 40), { w: 3, col: "#5a3a2a", op: 0.5 });   // arm hair
  s += g(edHead({ back: true }), { x: 255, y: 1560 + up, sx: 1.15 });
  s += ink(pp(140, 1300, 230, 900), { w: 10, col: "#ffe0b0", op: 0.3 * push, taper: 0.4 });
  return s;
}
// ================================================================ S08/S09 THE LADDER (round 2, screen): from the truck floor looking up through the hatch
// square to the night sky: a home-made pale-pine ladder (10 rungs, one bound with wire), a silhouette's gloved hands on its
// top against the stars. o.slide 0..1: the ladder slides up and out of the square.
export function ladderShot(t = 0, o = {}) {
  const sl = o.slide || 0; let s = `<rect width="1080" height="1920" fill="#2e2018"/>`;
  s += `<radialGradient id="lsG" cx="540" cy="1500" r="1300" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7a5434"/><stop offset="1" stop-color="#2a1c14"/></radialGradient><rect width="1080" height="1920" fill="url(#lsG)"/>`;
  for (let k = 0; k < 16; k++) { const x = -200 + k * 100; s += ink(pp(x, 1920, 540 + (x - 540) * 0.28, 560), { w: 6, col: "#1e140e", op: 0.7 }); }
  // the hatch square + sky + stars, the lid flipped open at the side
  const sq = pp(360, 220, 720, 220, 700, 520, 380, 520); s += poly(sq.map(([x, y]) => [540 + (x - 540) * 1.18, 370 + (y - 370) * 1.25]), "#6a6258", { seed: 80500, w: 3 }) + poly(sq, "#16203e", { seed: 80501, w: 3 });
  s += dotsP(Array.from({ length: 40 }, (_, i) => [370 + 340 * h2(i, 1, 81), 225 + 290 * h2(i, 2, 81), 1 + 2 * h2(i, 3, 81)]), "#e8ecff", 0.9) + poly(pp(720, 220, 900, 60, 920, 90, 740, 250), "#5a5248", { seed: 80502, w: 3 });
  // r3 (Sol 39): the ladder slides along its own axis (o.slide 0..1 = one ladder length): every point moves up toward the hatch
  // and narrows with the perspective, the foot of the ladder rises off the floor; above the ceiling only the hatch square shows it
  const d = sl * 1.05, rl = (u) => [lerp(230, 470, u), lerp(1960, 470, u)], rr = (u) => [lerp(850, 610, u), lerp(1960, 470, u)];
  const sqc = uid("sq"), cid = uid("lc"); s += `<clipPath id="${sqc}"><path d="${pth(sq)}Z"/></clipPath>`;
  // the kids: rung-by-rung (r3, Sol 13, B2, B5): a step = one foot reaches down onto the next rung while the body stays, then
  // the body lowers and the other foot joins it on the same rung; hands on the rails, the reach capped by arm length (no jumps)
  const kidSt = (u0) => { const uc = u0 - 0.45 * (o.kids ?? 0), st = Math.floor(uc * 10), fr = uc * 10 - st, lead = st % 2 ? 1 : -1, e1 = ease(clamp(fr / 0.4)), e2 = ease(clamp((fr - 0.4) / 0.6)), u = clamp((st + 1 - e2) / 10 - 0.1 + 0.1, 0.08, 1.4); return { u: clamp((st + 1 - (1 - e2)) / 10, 0.08, 1.4), e1, e2, lead, fr }; };
  const K2 = o.kids != null && sl < 0.5 ? kidSt(1.25) : null, held = K2 && K2.u > 0.88;
  // the silhouette at the top: head-and-shoulders against the sky; gloved hands on the rail tops, or holding the second child
  // under the arms until her feet are on a rung (the hand-over); when the ladder goes up he backs up out of the square with it
  // (r3, Sol 36: he leans aside while he lowers her, so she shows against the stars, not over his body)
  { const c = "#0e0c14", dy = -sl * 520, ox = K2 ? -130 * ease(clamp((1.34 - K2.u) / 0.14)) * ease(clamp((K2.u - 0.72) / 0.14)) : 0; let m = shape(pp(400, 520 + dy, 410, 400 + dy, 470, 360 + dy, 610, 360 + dy, 670, 400 + dy, 680, 520 + dy), c, { seed: 80510, w: 1.6, col: c }) + shape(ell(540, 300 + dy, 52, 66, 12), c, { w: 1.6, col: c }) + shape(pp(534, 236 + dy, 540, 214 + dy, 548, 236 + dy), c, { w: 1.6, col: c });
    if (!held) m += mitt(470, 470 + dy, 175, 70, c, { kind: "grip", seed: 80511 }) + mitt(610, 470 + dy, 185, 70, c, { kind: "grip", seed: 80512 });
    s += `<g clip-path="url(#${sqc})"><g transform="translate(${n(ox)} 0)">${m}</g></g>`; }
  s += `<clipPath id="${cid}"><path d="M-20,545L1100,545L1100,1940L-20,1940Z"/><path d="${pth(sq)}Z"/></clipPath><g clip-path="url(#${cid})">`;
  const u0 = d, u1 = Math.min(1.5, 1 + d); s += tube([rl(u0), rl((u0 + u1) / 2), rl(u1)], [lerp(90, 26, u0), lerp(90, 26, (u0 + u1) / 2), lerp(90, 26, u1)].map((v) => Math.max(v, 14)), "#e2c690", { seed: 80520, w: 3.4 }) + tube([rr(u0), rr((u0 + u1) / 2), rr(u1)], [lerp(90, 26, u0), lerp(90, 26, (u0 + u1) / 2), lerp(90, 26, u1)].map((v) => Math.max(v, 14)), "#d8ba84", { seed: 80521, w: 3.4 });
  for (let k = 0; k < 10; k++) { const u = (k + 0.5) / 10 + d; if (u > 1.5) continue; const a = rl(u), b = rr(u), w = Math.max(10, lerp(46, 14, u)); s += tube([a, b], [w, w], "#e8d0a0", { seed: 80530 + k, w: 2.6 }); if (k === 3) for (let j = 0; j < 5; j++) { const q = lerp3(a.concat(0), b.concat(0), 0.15 + j * 0.03); s += ink(pp(q[0] - 4, q[1] - w * 0.7, q[0] + 6, q[1] + w * 0.7), { w: 3, col: "#9a9aa2" }); } }
  if (o.kids != null && sl < 0.5) for (const [k, u00] of [[3, 0.6], [6, 1.25]]) { const S = kidSt(u00), u = S.u, a = rl(Math.min(u, 1)), b = rr(Math.min(u, 1)), sep = Math.max(b[0] - a[0], 140), sc = sep / 880, ft = [(a[0] + b[0]) / 2, rl(u)[1]], rung = (rl(Math.max(0, u - 0.1))[1] - rl(u)[1]) / sc;
    // feet relative to the body's rung: the lead foot goes down first (e1), then the body drops (e2) and the other follows
    const fLead = rung * S.e1 - rung * S.e2, fOther = -rung * S.e2 + rung * ease(clamp((S.fr - 0.55) / 0.45)), lift = (f) => Math.max(0, -f);
    const leg = (sd) => { const f = sd === S.lead ? fLead : fOther, bend = clamp((f + 560 - 560) / 560 + 0.2 + lift(f) / 300), fy = f; return { hip: [sd * 46, -560], knee: [sd * (66 + 70 * bend), (-560 + fy) / 2 - 40 * bend], foot: [sd * 58, fy], dir: sd }; };
    const cap = (v) => { const dx = v[0], dy = v[1] + 870, L = Math.hypot(dx, dy), k2 = Math.min(1, 470 / L); return [dx * k2, dy * k2 - 870]; };
    const R0 = rl(Math.min(1.45, u + 0.24 + (S.lead < 0 ? 0.04 * S.e1 : 0))), R1 = rr(Math.min(1.45, u + 0.24 + (S.lead > 0 ? 0.04 * S.e1 : 0)));
    const isHeld = k === 6 && held, hl = isHeld ? [-120, -1330] : cap([(R0[0] - ft[0]) / sc, (R0[1] - ft[1]) / sc]), hr = isHeld ? [120, -1330] : cap([(R1[0] - ft[0]) / sc, (R1[1] - ft[1]) / sc]);
    const L2 = [leg(-1), leg(1)];
    let kf = kidFig({ k, back: true, dk: 0.25, legs: L2, arms: [{ s: [-96, -870], e: [(-96 + hl[0]) / 2 - 60, (-870 + hl[1]) / 2 + 20], h: hl, ha: 0, kind: "grip", side: 1 }, { s: [96, -870], e: [(96 + hr[0]) / 2 + 60, (-870 + hr[1]) / 2 + 20], h: hr, ha: 0, kind: "grip", side: -1 }] });
    if (isHeld) { const c = "#0e0c14"; kf += mitt(-118, -900, 120, 120, c, { kind: "grip", seed: 80513, side: 1 }) + mitt(118, -900, 240, 120, c, { kind: "grip", seed: 80514, side: -1 }) + tube(pp(-150, -940, -200, -1300, -230, -1800), [70, 64, 60], c, { w: 1.6, col: c }) + tube(pp(150, -940, 200, -1300, 230, -1800), [70, 64, 60], c, { w: 1.6, col: c }); }   // his gloved hands under her arms, his sleeves up out of the square
    s += g(kf, { x: ft[0], y: ft[1], sx: sc, sy: sc }); }
  s += `</g>`;
  s += `<path d="M380,1920L520,520L560,520L700,1920Z" fill="#ffe8b0" opacity="0.1" style="mix-blend-mode:screen"/>`;
  return s;
}
// ================================================================ S19 THE EMPTY QUARRY (round 2, screen): from grass-blade height at the rim, evening:
// gravel in long shadows, a far conveyor + machine shed, a parked loader, two eucalyptus, a low sun flare, nobody; his
// dust-grey fingers on the rim in the foreground.
export function quarryEmpty(t = 0, o = {}) {
  let s = ""; const hz = 880;
  s += `<linearGradient id="qeS" x1="0" y1="0" x2="0" y2="${hz}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8c6fa6"/><stop offset="0.5" stop-color="#d98a7a"/><stop offset="0.8" stop-color="#e99a6a"/><stop offset="1" stop-color="#f7c56b"/></linearGradient><rect width="1080" height="1920" fill="url(#qeS)"/>`;
  s += halo(160, hz - 40, 560, "#ffe6a0", 1, 99600) + shape(ell(160, hz - 30, 50, 48, 16), "#fff6d8", { line: false });
  s += shape(pp(-20, hz, -20, hz - 140, 200, hz - 160, 420, hz - 210, 640, hz - 190, 880, hz - 240, 1100, hz - 220, 1100, hz), "#8a5a52", { seed: 99610, w: 3 }) + shape(pp(-20, hz, 300, hz - 90, 700, hz - 80, 1100, hz - 100, 1100, hz), "#7a4c46", { line: false });
  // shed + conveyor at the right, loader at the left (warm silhouettes), two eucalyptus
  s += poly(pp(760, hz - 40, 940, hz - 40, 940, hz - 150, 850, hz - 190, 760, hz - 150), "#5a3a40", { seed: 99620, w: 2 }) + shape(pp(850, hz - 140, 870, hz - 140, 870, hz - 100, 850, hz - 100), "#ffc870", { line: false }) + tube(pp(760, hz - 60, 560, hz - 260), [16, 14], "#5a3a40", { seed: 99621, w: 2 }) + ink(pp(560, hz - 260, 600, hz - 30), { w: 5, col: "#5a3a40" });
  s += poly(pp(250, hz - 20, 400, hz - 20, 400, hz - 70, 330, hz - 70, 320, hz - 110, 270, hz - 110, 260, hz - 60), "#8a6a3a", { seed: 99630, w: 2 }) + shape(ell(275, hz - 14, 20, 20, 10), "#3a2a2a", { w: 1.6 }) + shape(ell(380, hz - 14, 20, 20, 10), "#3a2a2a", { w: 1.6 }) + poly(pp(400, hz - 60, 450, hz - 40, 450, hz - 10, 410, hz - 20), "#7a5a30", { w: 1.6 });
  for (const [x, h] of [[600, 330], [980, 280]]) { s += tube(pp(x, hz - 60, x - 8, hz - 60 - h * 0.6, x + 10, hz - 60 - h), [18, 13, 8], "#e8dcc8", { seed: 99640 + x, w: 2 }); s += eucCanopy(x, hz - 60 - h * 0.85, h * 0.55, x); }
  // the quarry floor: gravel chips in long shadows toward the camera, tyre ruts
  s += `<rect x="0" y="${hz}" width="1080" height="${1920 - hz}" fill="#b89a74"/>` + `<path d="M0,${hz}L1080,${hz}L1080,${hz + 60}L0,${hz + 60}Z" fill="#e0b078" opacity="0.6"/>`;
  s += ink(pp(500, hz + 5, 300, 1300, -100, 1920), { w: 40, col: "#a48660", op: 0.6, taper: 0.9 }) + ink(pp(560, hz + 5, 600, 1300, 700, 1920), { w: 40, col: "#a48660", op: 0.6, taper: 0.9 });
  for (let i = 0; i < 300; i++) { const yv = h2(i, 3, 98), y = hz + 10 + (1920 - hz) * yv ** 1.8, k = 0.25 + yv * 1.6, x = 1080 * h2(i, 2, 98), r = [5, 9, 15][Math.floor(h2(i, 4, 98) * 3)] * k; s += `<path d="M${n(x - r)},${n(y)}L${n(x + r * 6)},${n(y + r * 1.4)}L${n(x + r * 6.5)},${n(y + r * 0.4)}Z" fill="#5a3a2a" opacity="0.45"/>` + shape(pp(x - r, y, x - r * 0.3, y - r * 0.8, x + r * 0.8, y - r * 0.5, x + r, y + r * 0.3, x, y + r * 0.6), mix("#e8cca0", "#a08060", h2(i, 5, 98)), { seed: 99700 + i, w: 1.4 }); }
  // grass blades out of focus in front + the rim of the hole + his dust-grey fingers hooked over it
  for (let i = 0; i < 9; i++) { const x = 40 + i * 120 + 30 * h2(i, 1, 97); s += ink(pp(x, 1940, x + 20, 1600, x + 60 + 40 * h2(i, 2, 97), 1380 + 80 * h2(i, 3, 97)), { w: 14, col: "#8a7a40", op: 0.7, taper: 0.7 }); }
  s += shape(pp(-20, 1940, -20, 1720, 300, 1690, 700, 1700, 1100, 1730, 1100, 1940), "#6a4428", { seed: 99800, w: 4 }) + shape(pp(-20, 1940, -20, 1790, 1100, 1800, 1100, 1940), "#1a0e08", { line: false });
  const gy = "#c4ab98"; if (o.fingers) for (let i = 0; i < 4; i++) { const x = 380 + i * 92; s += tube(pp(x - 10, 1960, x - 4, 1780, x + 8, 1712, x + 30, 1700), [74, 70, 64, 52], gy, { seed: 99810 + i, w: 3.4 }) + shape(ell(x + 24, 1704, 20, 12, 8), "#e8d8c8", { w: 1.6 }) + fine(pp(x - 26, 1800, x + 22, 1796), { seed: 99814 + i, w: 2 }) + fine(pp(x - 20, 1860, x + 20, 1856), { seed: 99818 + i, w: 2 }) + dots(x - 30, 1700, 60, 240, 14, { seed: 99822 + i, col: "#8a7a6a", r0: 3, op: 0.8 }); }
  s += ink(pp(360, 1700, 380, 1690, 400, 1700), { w: 3, col: "#ffd98a", op: 0.8 });
  return s;
}
// a eucalyptus canopy (screen px): drooping sickle leaves in soft overlapping clumps, 3 greens + a few bark strips
export function eucCanopy(x, y, r, seed = 1) {
  let s = ""; const greens = ["#4f6b4a", "#6e8a5c", "#8fa574"];
  for (let c = 0; c < 9; c++) { const cx = x + (h2(c, 1, seed) - 0.5) * r * 1.6, cy = y + (h2(c, 2, seed) - 0.5) * r * 0.9, cr = r * (0.35 + 0.25 * h2(c, 3, seed)), col = greens[c % 3];
    s += shape(pp(cx - cr, cy, cx - cr * 0.6, cy - cr * 0.6, cx + cr * 0.5, cy - cr * 0.7, cx + cr, cy - cr * 0.1, cx + cr * 0.8, cy + cr * 0.5, cx, cy + cr * 0.7, cx - cr * 0.8, cy + cr * 0.5), col, { seed: seed + c, w: 1.8 });
    for (let l = 0; l < 6; l++) { const lx = cx + (h2(l, c, seed + 5) - 0.5) * cr * 1.6, ly = cy + cr * 0.4 + h2(l, c, seed + 6) * cr * 0.4; s += ink(pp(lx, ly, lx + 4, ly + cr * 0.25, lx - 2, ly + cr * 0.42), { w: Math.max(2, cr * 0.08), col, taper: 0.7 }); } }
  return s;
}
// ================================================================ TRUCK SCENES, round 2 (3D + one composed card each)
// STACK = 4 slumped mattresses offset like steps beside the hatch (truck3 o.stack); BOOST.cam = 3/4 from the side at 0.6 m.
export const STACK = [[-0.75, 0.15, 0.25, 2.15], [-0.68, 0.22, 0.32, 2.2], [-0.6, 0.3, 0.38, 2.24], [-0.52, 0.36, 0.44, 2.3]].map((m, k) => [m[0], m[1], m[2], m[3], 0.11, k * 0.11]);
export const BOOST = { cam: { C: [0.85, 0.55, 2.45], T: [-0.25, 1.5, 1.0], f3: 520 }, crash: { C: [-1.0, 1.05, 0.2], T: [0.45, 0.85, 2.7], f3: 620 }, calm: { C: [0.3, 0.9, 7.0], T: [-0.2, 0.45, 3.8], f3: 760 } };
// S16 boost (fix 6): Ed ON the stack (knees bent, back arched, hands laced as a stirrup), Mike's sneaker in it, his hip at
// Ed's head height, both hands on the hatch rim, head + shoulders already inside (clipped by the ceiling, visible only
// through the opening). Returns a truck3 card anchored at the hatch centre.
export function boostCard(K, o = {}) {
  const mpp = 0.00113, feet = o.feet || [-0.3, 0.44, 1.7], a = proj(K, feet), k = pxAt(K, feet) * mpp, H = TK.hatch, D = (p) => { const q = proj(K, p); return q ? [(q[0] - a[0]) / k, (q[1] - a[1]) / k] : [0, 0]; };
  const cy0 = ceilY(0, 0.95), op = [[H.x0, H.z0], [H.x1, H.z0], [H.x1, H.z1], [H.x0, H.z1]].map(([x, z]) => D([x, cy0, z])), rL = D([H.x0 + 0.04, cy0, 0.95]), rR = D([H.x1 - 0.04, cy0, 0.95]), hc = D([0, cy0, 0.95]);
  const ceilLine = [D([-3, cy0, 0.95 - 2]), D([3, cy0, 0.95 - 2]), D([3, cy0, 0.95 + 3]), D([-3, cy0, 0.95 + 3])];
  const build = (L) => {
    const dk = L.dk * 0.6, li = L.li, id = uid("bc"), sk = mix(BUS.skin[0], BUS.dark, dk); let s = ed({ pose: "stirrup", dk, li });
    const st = [145, -1050], hip = [hc[0] + 10, (hc[1] + st[1]) / 2 - 120], sh = [hc[0], hc[1] - 160];
    const kn = [(hip[0] + st[0]) / 2 - 90, (hip[1] + st[1]) / 2 + 40]; const by = fig({ ...BOYC, pants: "#2e4a7a", shoe: "#f2efe6", legW: 84, seed: 34800, dk, li, back: true, sh: [sh[0] - 118, sh[1], sh[0] + 118, sh[1]], hip: [hip[0] - 88, hip[1], hip[0] + 88, hip[1]], head: boyHead({ back: true, dk }), headAt: [sh[0], sh[1] - 140], legs: [{ hip: [hip[0] - 50, hip[1]], knee: [(hip[0] + st[0]) / 2 - 90, (hip[1] + st[1]) / 2 + 40], foot: [st[0] - 10, st[1] - 30], dir: -1 }, { hip: [hip[0] + 50, hip[1]], knee: [hip[0] + 90, hip[1] + 330], foot: [hip[0] + 70, hip[1] + 660] }], arms: [] });
    // everything above the ceiling plane is hidden except what shows through the open hatch
    const lo = op.slice().sort((u, v) => v[1] - u[1]).slice(0, 2).sort((u, v) => u[0] - v[0]), ext = (P, Q, d) => [P[0] + (P[0] - Q[0]) * d, P[1] + (P[1] - Q[1]) * d];
    s += `<clipPath id="${id}"><path d="${pth([ext(lo[0], lo[1], 20), ext(lo[1], lo[0], 20), [lo[1][0] + 40000, 40000], [lo[0][0] - 40000, 40000]])}Z"/><path d="${pth([[kn[0] - 90, kn[1] - 40], [kn[0] + 90, kn[1] - 60], [st[0] + 110, st[1] + 10], [st[0] - 90, st[1] + 60]])}Z"/><path d="${pth(op)}Z"/></clipPath><g clip-path="url(#${id})">${by}` + tube([[sh[0] - 118, sh[1] + 20], [(sh[0] + rL[0]) / 2 - 40, (sh[1] + rL[1]) / 2], rL], [70, 64, 56], sk, { seed: 34810, w: 3 }) + tube([[sh[0] + 118, sh[1] + 20], [(sh[0] + rR[0]) / 2 + 40, (sh[1] + rR[1]) / 2], rR], [70, 64, 56], sk, { seed: 34811, w: 3 }) + `</g>`;
    s += mitt(rL[0], rL[1] + 40, 0, 64, sk, { kind: "grip", seed: 34812, side: 1 }) + mitt(rR[0], rR[1] + 40, 0, 64, sk, { kind: "grip", seed: 34813, side: -1 });
    // r1 (B4): the stirrup leg drawn whole on top: thigh out of the hatch, knee, shin down to the sneaker resting in Ed's laced hands
    { const rm = [(lo[0][0] + lo[1][0]) / 2 + 20, (lo[0][1] + lo[1][1]) / 2 - 10], pc = mix("#2e4a7a", BUS.dark, dk); s += tube([rm, kn, [st[0] - 6, st[1] - 60]], [92, 84, 76], pc, { seed: 34820, w: 3.4 }) + fine([lerp3(rm.concat(0), kn.concat(0), 0.6).slice(0, 2), kn], { seed: 34821, w: 2 }) + shape(pp(st[0] - 70, st[1] - 70, st[0] + 40, st[1] - 76, st[0] + 70, st[1] - 30, st[0] + 60, st[1] - 4, st[0] - 74, st[1] - 10), mix("#f2efe6", BUS.dark, dk), { seed: 34822, w: 3 }) + ink(pp(st[0] - 70, st[1] - 14, st[0] + 62, st[1] - 10), { w: 8, col: mix("#c9533f", BUS.dark, dk) }); }
    return s;
  };
  return { pos: feet, ay: 0, mpp, h: 1.0, bias: -0.3, build };
}
// ================================================================ S16 THE BOOST (r2, Sol 4, 12, 22): screen-composed, inside the truck under the
// hatch, a low side-on view. The mattress stack (three distinct layers) under the hatch; ED on top in a rear three-quarter
// view (back of the white shirt, head turned up to Mike: ear + glasses arm), knees bent, his laced hands a stirrup under
// Mike's sneaker; MIKE from behind: continuous striped torso, jeans, bent knees, both shoes, arms up to the rim. o.lift 0..1:
// Ed straightens + pushes his hands up, Mike's stirrup leg straightens, his head and shoulders go up through the opening
// (the ceiling hides everything above it; only the slot of the opening shows the dark box inside).
// the S15/S16 set (side-on under the hatch): corrugated walls, the bowed ceiling, the hatch slot (steel lid under a wood box
// frame, as in S9/S10); o.lid 0 = shut, 0..1 tilts it down at one end (a dark gap, dirt), 1 = gone (open slot, S16);
// o.layers 0..3 mattresses in the stack, o.place {k, u} = mattress k arriving from the left (u 0..1)
export const HSET = { CY: 400, op: pp(440, 344, 690, 344, 690, 392, 440, 392), lay: [[60, 1800, 1000, 92, "#d8cdb6", "#7f8fa6"], [110, 1712, 960, 88, "#e6dcc6", "#9a6a5a"], [80, 1628, 990, 86, "#e6dcc6", "#7f8fa6"]] };
// r3 (Sol 40, B9): the S13/S14 damage carries over: the corrugated roof sags (deepest right of the hatch) and the split post
// stands at the right with its brace; the hatch reads as in S9/S10: a pale wood box frame, the one grey steel plate with its
// handle bar (lid 0 = shut, 0..0.5 = it drops at its right end, a dark gap, dirt; 1 = gone, the opening dark)
const ceilAt = (x) => HSET.CY + 10 + 30 * Math.exp(-(((x - 560) / 300) ** 2)) + 78 * Math.exp(-(((x - 870) / 150) ** 2));
export function hatchSet(t = 0, o = {}) {
  const CY = HSET.CY, lid = clamp(o.lid ?? 1); let s = `<rect width="1080" height="1920" fill="#3a2c22"/>`;
  s += `<radialGradient id="bsG" cx="200" cy="1750" r="1400" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8a6446"/><stop offset="1" stop-color="#2a1e16"/></radialGradient><rect width="1080" height="1920" fill="url(#bsG)"/>`;
  for (let k = 0; k < 14; k++) { const x = 20 + k * 80; s += ink(pp(x, ceilAt(x) + 10, x - 6, 1700), { w: 10, col: "#2a1e16", op: 0.35 }) + ink(pp(x + 14, ceilAt(x) + 10, x + 8, 1700), { w: 5, col: "#b08a64", op: 0.25 }); }
  // the split post + its diagonal brace (behind the stack)
  s += poly(pp(930, ceilAt(960) - 10, 990, ceilAt(960) - 10, 996, 1880, 936, 1880), "#8a6440", { seed: 98004, w: 3.4 }) + ink(pp(948, 820, 962, 980, 952, 1110, 968, 1300), { w: 5, col: "#2a1a10", op: 0.9 }) + ink(pp(958, 830, 970, 990), { w: 3, col: "#e0b880", op: 0.6 });
  s += tube(pp(940, 1100, 860, 900, 780, ceilAt(780) - 4), [40, 38, 36], "#7a5636", { seed: 98005, w: 3 });
  const cl = []; for (let i = 0; i <= 40; i++) { const x = -20 + 1120 * i / 40; cl.push([x, ceilAt(x)]); }
  s += `<path d="M-20,-20L1100,-20${cl.slice().reverse().map(([x, y]) => `L${n(x)},${n(y)}`).join("")}Z" fill="#4a4038"/>` + ink(cl, { w: 4, col: "#1e1814", op: 0.9 });
  for (let k = 0; k < 9; k++) s += ink(cl.map(([x, y]) => [x, 40 + k * 42 + (y - CY) * k / 9]), { w: 6, col: "#2e2620", op: 0.5 });
  for (const [x, y] of [[860, 300], [900, 360], [820, 380]]) s += ink(pp(x - 40, y, x, y + 24, x + 40, y + 6), { w: 4, col: "#1a1410", op: 0.7 });   // creases at the sag
  // the hatch: wood box frame, the opening, the steel plate with its handle
  s += poly(pp(410, CY - 70, 720, CY - 70, 724, CY + 18, 406, CY + 18), "#a87a48", { seed: 98002, w: 3.4 }) + ink(pp(416, CY - 64, 714, CY - 64), { w: 4, col: "#ffe0a8", op: 0.5 }) + ink(pp(408, CY + 14, 722, CY + 14), { w: 5, col: "#5a3a1e", op: 0.7 });
  s += poly(HSET.op, "#0c0806", { seed: 98001, w: 3 });
  if (lid < 1) { const a = 16 * ease(clamp(lid / 0.5)); s += g(poly(pp(0, -24, 250, -24, 250, 22, 0, 22), "#8a8276", { seed: 98003, w: 3 }) + ink(pp(8, -16, 242, -16), { w: 4, col: "#b0a89a", op: 0.8 }) + ink(pp(100, 22, 100, 46, 150, 46, 150, 22), { w: 9, col: "#5a554e", taper: 0.02 }), { x: 440, y: CY - 24, r: a });
    if (a > 0.5) { const gp = pp(600, CY - 48, 690, CY - 48, 690, CY - 30 + 4.5 * a, 600, CY - 30); s += shape(gp, "#050302", { line: false }); for (let i = 0; i < 14; i++) { const u = (h2(i, 1, 97) + t * 1.4) % 1; s += `<circle cx="${n(630 + 60 * h2(i, 2, 97))}" cy="${n(CY + u * 300 * lid)}" r="${n(2 + 2 * h2(i, 3, 97))}" fill="#7a5434"/>`; } } }
  if (o.behind) s += o.behind;
  const lay = HSET.lay, nL = o.layers ?? 3;
  for (let k = 0; k < Math.min(3, nL + (o.place ? 1 : 0)); k++) { let [x0, y0, x1, h, c, st] = lay[k]; let dx = 0, dy = 0; if (o.place && k === o.place.k) { dx = o.place.dx; dy = o.place.dy; } x0 += dx; x1 += dx; y0 += dy;
    s += shape(pp(x0, y0 + 10, x0 + 20, y0, x1 - 20, y0, x1, y0 + 10, x1 + 4, y0 + h - 8, x1 - 14, y0 + h, x0 + 14, y0 + h, x0 - 4, y0 + h - 8), c, { seed: 98010 + lay[k][1], w: 3.6 }); for (let q = 0; q < 24; q++) { if (q % 3 === 2) continue; const x = lerp(x0 + 30, x1 - 30, q / 23); s += ink(pp(x, y0 + 12, x, y0 + h - 10), { w: 7, col: st, op: 0.6, taper: 0.05 }); } s += ink(pp(x0 + 10, y0 + 8, x1 - 10, y0 + 8), { w: 4, col: mix(c, "#000000", 0.3), op: 0.8 }); }
  s += `<rect x="-20" y="1892" width="1120" height="40" fill="#1e1610"/>`;
  return s;
}
// S15 (r3, Sol 23, 26, B7): o.carry 0..1: Ed (near, rear three-quarter) walks the last mattress in from the left, his hands
// under its left end, steps with a bob + sway; Mike (behind the stack, right) takes the right end; o.lower 0..1: the two
// lower it onto the stack together; o.back: they straighten and look up at the sag; o.lid: the lid drops at one end; o.b0 /
// o.b1: battery progress (fall, land on the top mattress, bounce, tip over, the cable flops and settles); o.duck: the kids
// in the near foreground flinch, Ed's arm goes out across them
export function stackShot(t = 0, o = {}) {
  const ca = clamp(o.carry ?? 1), lo = clamp(o.lower ?? 1), bk = clamp(o.back ?? 0), duck = clamp(o.duck ?? 0), CY = HSET.CY;
  const mdx = lerp(-420, 0, ease(ca)), mdy = lerp(-250, 0, ease(lo)), M = HSET.lay[2], mTop = M[1] + mdy, mL = M[0] + mdx, mR = M[2] + mdx;
  // MIKE behind the stack (front view, small): his body before the layers, his arms after (hands on the mattress's right end)
  const mk = 0.5, mx = 880, my = 1892, mS = [[mx - 118 * mk, my - 1240 * mk], [mx + 118 * mk, my - 1240 * mk]], mHand = ca > 0.55 ? [[mR - 60, mTop + 20], [mR - 10, mTop + 34]] : [[mx - 70, my - 900 * mk], [mx + 80, my - 880 * mk]];
  const mike = g(fig({ ...BOYC, seed: 34950, legs: [{ hip: [-50, -800], knee: [-60 - 30 * lo, -400], foot: [-70, 0] }, { hip: [50, -800], knee: [60 + 30 * lo, -400], foot: [70, 0] }], hip: [-88, -800 + 60 * lo, 88, -800 + 60 * lo], sh: [-118, -1240 + 80 * lo, 118, -1240 + 80 * lo], head: boyHead({ look: bk > 0.3 ? [0, -1] : [-0.6, 0.3], effort: lo > 0 && lo < 1 ? 1 : 0 }), headAt: [0, -1380 + 80 * lo], arms: [] }), { x: mx, y: my, sx: mk });
  let s = hatchSet(t, { lid: o.lid ?? 0, layers: 2, place: { k: 2, dx: mdx, dy: mdy }, behind: mike });
  for (let i = 0; i < 2; i++) { const sh = [mS[i][0], mS[i][1] + 80 * lo * mk], h = mHand[i], el = [lerp(sh[0], h[0], 0.5) + (i ? 30 : -30), lerp(sh[1], h[1], 0.5) + 26];
    s += tube([sh, el, h], [34, 30, 26], BUS.skin[0], { seed: 98060 + i, w: 3 }) + shape(ell(sh[0], sh[1] + 10, 24, 26, 10), BUS.boy.b, { seed: 98062 + i, w: 2.6 }) + mitt(h[0], h[1], ca > 0.55 ? 100 : (i ? 60 : -60), 30, BUS.skin[0], { kind: ca > 0.55 ? "grip" : "open", seed: 98064 + i, side: i ? -1 : 1 }); }
  // ED: steps (a bob + sway per footfall, the legs alternate), hands under the mattress's left end; he lowers with bent knees
  { const ek = 0.62, walk = ease(ca) * 2.6, ph = walk * PI, bob = ca < 1 ? Math.abs(Math.sin(ph)) * 22 : 0, sway = ca < 1 ? 3 * Math.sin(ph) : 0;
    const ex = mL + 300 - 30 * bk, ey = 2040 + 30 * bk + 40 * lo * (1 - bk) - bob + 22, E = (x, y) => [(x - ex) / ek, (y - ey) / ek];
    const hL = duck > 0 || bk >= 1 ? [-170, -560] : E(mL + 200, mTop + 30), hR0 = E(mL + 400, mTop + 40), hR = duck > 0 ? [lerp(170, 520, duck), lerp(-560, -620, duck)] : bk > 0 ? [lerp(hR0[0], 170, bk), lerp(hR0[1], -560, bk)] : hR0;
    const st = Math.sin(ph) * 90 * (ca < 1 ? 1 : 0);
    s += g(fig({ ...ED, seed: 33700, back: true, pocket: false, collar: false, legs: [{ hip: [-90, -820], knee: [-110 + st, -420 - Math.max(0, st) * 0.4], foot: [-120 + st * 1.4, 0], dir: -1 }, { hip: [90, -820], knee: [110 - st, -420 - Math.max(0, -st) * 0.4], foot: [120 - st * 1.4, 0] }], head: g(edHead({ back: true }), { r: 14 * duck - 10 * bk * (1 - duck) }), headAt: [10 + 40 * duck, -1490],
      arms: [{ s: [-200, -1310], e: [(hL[0] - 200) / 2 - 90, (hL[1] - 1310) / 2 + 60], h: hL, ha: 160, kind: "open", side: 1 }, { s: [200, -1310], e: [(hR[0] + 200) / 2 + 90, (hR[1] - 1310) / 2 + 60], h: hR, ha: duck > 0 ? 90 : 200, kind: "open", side: -1 }] }), { x: ex, y: ey, sx: ek, r: sway }); }
  // the batteries: out of the gap, a straight fall (motion smear), onto the top mattress, one bounce, tip over, the cable flops and settles
  const yTop = HSET.lay[2][1];
  const bat = (f, x0, x1, sd) => { if (f <= 0) return ""; const F = 0.5, fall = Math.min(f, F) / F, b = f > F ? clamp((f - F) / 0.3) : 0, set = clamp((f - F - 0.3) / 0.2), y = f <= F ? lerp(CY - 20, yTop - 60, fall * fall) : yTop - 60 - 80 * Math.sin(PI * b) * (1 - b * 0.4), x = lerp(x0, x1, Math.min(1, f)), r = f <= F ? 15 * fall : 15 + 75 * ease(b), cab = f <= F ? -60 : lerp(-60 + 50 * Math.sin(b * 9), 10, set);
    let a = ""; if (f < F) a += `<path d="M${n(x - 40)},${n(y - 160)}L${n(x + 40)},${n(y - 160)}L${n(x + 40)},${n(y)}L${n(x - 40)},${n(y)}Z" fill="#2a2a2e" opacity="0.25"/>`;
    if (f >= F) a += `<ellipse cx="${n(x)}" cy="${n(yTop + 6)}" rx="${n(70 + 10 * b)}" ry="12" fill="#3a2a1e" opacity="0.5"/>`;
    a += g(poly(pp(-50, -60, 50, -60, 50, 60, -50, 60), "#1e1e22", { seed: sd, w: 3 }) + poly(pp(-50, -60, 50, -60, 46, -48, -46, -48), "#3a3a40", { seed: sd + 1, w: 2 }) + shape(ell(-22, -70, 10, 10, 8), "#c9533f", { w: 2 }) + shape(ell(22, -70, 10, 10, 8), "#e8e2d4", { w: 2 }) + ink(pp(22, -76, 60, -110, 100, cab), { w: 5, col: "#1a1a1a" }), { x, y, r });
    if (f >= F) a += `<ellipse cx="${n(x)}" cy="${n(yTop - 4)}" rx="${n(90 + 70 * b)}" ry="${n(20 + 10 * b)}" fill="#c8b090" opacity="${n(0.55 * (1 - b))}"/>`;
    return a; };
  s += bat(o.b0 ?? 0, 640, 680, 98200) + bat(o.b1 ?? 0, 660, 800, 98210);
  for (const [x, sd, k] of [[700, 12, 1.0], [930, 5, 1.1]]) s += g(kidBust({ face: false, seed: sd, dk: 0.25 }), { x: x + 60 * duck, y: 1830 + 262 * k + 90 * duck, sx: k, r: 12 * duck });
  return s;
}
export function boostShot(t = 0, o = {}) {
  const L = clamp(o.lift ?? 0), CY = HSET.CY, op = HSET.op; let s = hatchSet(t, { lid: 1, layers: 3 });
  // ED (rear three-quarter): feet on the top mattress, knees bent at the start, straightening; the stirrup S rises
  const ek = 0.52, ex = 330, ey = 1640, cr = 1 - L, S = [lerp(590, 600, L), lerp(1300, 880, ease(L))], E = (x, y) => [(x - ex) / ek, (y - ey) / ek], Sl = E(...S);
  s += `<path d="M150,1646L520,1646L500,1660L170,1660Z" fill="#3a2a1e" opacity="0.5"/>`;   // contact shadow on the mattress
  const ehip = -820 + 150 * cr, esh = -1330 + 170 * cr, edArms = [{ s: [200, esh + 20], e: [Sl[0] - 10 + 60 * cr, (esh + Sl[1]) / 2 + 120], h: [Sl[0] - 70, Sl[1] + 30], ha: 80, kind: "grip", side: -1 }];
  // r3 (Sol B1, 12): his far (left) arm is a whole arm: shoulder, the upper arm out at his left side, the forearm crossing behind
  // his body to the stirrup; both shoes full size with a sole line on the mattress
  edArms.unshift({ s: [-200, esh + 20], e: [-280, (esh + Sl[1]) / 2 + 140], h: [Sl[0] - 40, Sl[1] + 60], ha: 70, kind: "grip", side: 1, behind: true });
  s += g(fig({ ...ED, seed: 33600, back: true, pocket: false, collar: false, shoe: "#6a4630", shoeK: 1.35, sh: [-200, esh, 200, esh], hip: [-175, ehip, 175, ehip], legs: [{ hip: [-90, ehip], knee: [-170 - 60 * cr, -420 + 60 * cr], foot: [-190, 0], dir: -1 }, { hip: [90, ehip], knee: [170 + 60 * cr, -420 + 60 * cr], foot: [170, 0] }], head: "", arms: edArms }), { x: ex, y: ey, sx: ek });
  // his head turned up + right toward Mike: the back of the head, the near ear, the glasses arm, a sliver of cheek
  { const hx = ex + 30 * ek, hy = ey + (esh - 170) * ek; s += g(edHead({ back: true }), { x: hx, y: hy, sx: ek * 1.0, r: 14 }) + shape(ell(hx + 70 * ek, hy + 4, 18, 26, 8), BUS.ed.skin, { seed: 98035, w: 2.6 }) + ink(pp(hx + 40, hy - 18, hx + 76, hy - 26), { w: 4, col: "#3a2a20" }) + `<path d="M${n(hx + 62)},${n(hy - 10)}C${n(hx + 74)},${n(hy + 10)} ${n(hx + 70)},${n(hy + 40)} ${n(hx + 56)},${n(hy + 56)}L${n(hx + 50)},${n(hy + 40)}Z" fill="${BUS.ed.skin}" opacity="0.9"/>`; }
  // MIKE from behind, the stirrup sneaker at S; clipped by the ceiling (the slot of the opening shows what is inside it)
  const mk = 0.5, M = (x, y) => [S[0] + x * mk, S[1] + y * mk], mh = -520 - 300 * ease(L), msh = mh - 440;
  const id = uid("bs"); let m = "";
  const rimL = [(440 - S[0]) / mk, (CY - 10 - S[1]) / mk], rimR = [(690 - S[0]) / mk, (CY - 10 - S[1]) / mk];
  const hand = (sd, rim) => { if (L >= 0.55) return [sd * 90, msh - 520]; const v = [rim[0] - sd * 118, rim[1] - msh], d = Math.hypot(...v), k = Math.min(1, 520 / d); return [sd * 118 + v[0] * k, msh + v[1] * k]; };
  const hl = hand(-1, rimL), hr = hand(1, rimR);
  m += fig({ ...BOYC, seed: 34900, back: true, sh: [-118, msh, 118, msh], hip: [-88, mh, 88, mh], legs: [{ hip: [-50, mh], knee: [-250 + 190 * ease(L), (mh + 0) / 2 - 60], foot: [-20, 0], dir: -1 }, { hip: [50, mh], knee: [120, mh + 330], foot: [150 - 40 * L, mh + 700 - 60 * L] }], head: boyHead({ back: true }), headAt: [0, msh - 140],
    arms: [{ s: [-118, msh + 10], e: [(hl[0] - 118) / 2 - 80, (hl[1] + msh) / 2], h: hl, ha: 0, kind: "grip", side: 1 }, { s: [118, msh + 10], e: [(hr[0] + 118) / 2 + 80, (hr[1] + msh) / 2], h: hr, ha: 0, kind: "grip", side: -1 }] });
  s += `<clipPath id="${id}"><path d="M-20,${CY + 4}L1100,${CY + 4}L1100,1940L-20,1940Z"/><path d="${pth(op)}Z"/></clipPath><g clip-path="url(#${id})">${g(m, { x: S[0], y: S[1], sx: mk })}</g>`;
  // r3 (Sol 4): Mike's sneaker standing IN Ed's laced hands: the white shoe, its sole, then Ed's fingertips over the sole edge
  // (the weight point), a little dust off the sole
  { const sx = S[0] - 34, sy = S[1] - 6; s += shape(pp(sx - 46, sy - 34, sx + 10, sy - 44, sx + 60, sy - 26, sx + 74, sy - 4, sx + 70, sy + 6, sx - 50, sy + 6), "#e8e2d4", { seed: 98041, w: 3 }) + ink(pp(sx - 50, sy + 4, sx + 72, sy + 4), { w: 7, col: "#8a8070" }) + ink(pp(sx - 6, sy - 38, sx + 20, sy - 30), { w: 3, col: "#6a6050" }) + ink(pp(sx + 2, sy - 30, sx + 28, sy - 22), { w: 3, col: "#6a6050" });
    for (let i = 0; i < 4; i++) s += shape(ell(sx - 30 + i * 22, sy + 14, 12, 12, 7), BUS.ed.skin, { seed: 98042 + i, w: 2.2 }); s += dots(S[0] - 70, S[1] + 20, 80, 30, 6, { seed: 98040, col: "#8a6a4a", r0: 2 }); }
  // dirt dribbling from the rim, more as Mike pushes through
  for (let i = 0; i < 26; i++) { const u = (h2(i, 1, 98) + t * 0.8) % 1; if (h2(i, 2, 98) > 0.3 + 0.7 * L) continue; s += `<circle cx="${n(450 + 230 * h2(i, 3, 98))}" cy="${n(CY + 20 + u * 900)}" r="${n(1.5 + 2 * h2(i, 4, 98))}" fill="#7a5434" opacity="0.8"/>`; }
  return s;
}
// S15 (fix 7): Ed pulls two kids back, his arm across them; batteries fall on the far side. A card (feet at 0,0).
export function shieldArt(L = { dk: 0, li: 0 }) {
  const dk = L.dk * 0.6, W = ED.armW, sk = mix(BUS.ed.skin, BUS.dark, dk); let s = ed({ pose: "shield", dk, li: L.li });
  s += g(kidFig({ k: 3, expr: "afraid", dk }), { x: -150, y: 40 }) + g(kidFig({ k: 5, expr: "afraid", dk }), { x: -360, y: 60 });
  s += tube([[-330, -1060], [-210, -1005], [-90, -950]], [W * 0.86, W * 0.76, W * 0.64], sk, { seed: 33290, w: 3.2 }) + mitt(-90, -950, 95, W * 0.84, sk, { kind: "flat", seed: 33291, side: 1 });
  return s;
}
// calm 2 (fix 12): Ed sitting against the wall, eyes half shut, his arm round a small child asleep against his side
export function edSitArt(L = { dk: 0, li: 0 }) {
  const dk = L.dk * 0.6, W = ED.armW, sk = mix(BUS.ed.skin, BUS.dark, dk); let s = ed({ pose: "sitArm", dk, li: L.li });
  s += g(kidBust({ face: true, seed: 46, hs: KIDS[6].hs, hair: KIDS[6].hair, skinI: KIDS[6].skinI, shirt: KIDS[6].shirt, eyes: "closed", tilt: 22, dk, arms: "lap" }), { x: -330, y: -760, sx: 1.15 });
  s += tube([[-380, -1100], [-340, -1010], [-300, -930]], [W * 0.86, W * 0.76, W * 0.64], sk, { seed: 33295, w: 3.2 }) + mitt(-300, -930, 120, W * 0.84, sk, { kind: "open", seed: 33296, side: 1 });
  return s;
}
// calm 2: a flashlight lying on the floor, a child's loose hand on it (design: lens to the left)
export function floorTorch(L = { dk: 0 }) {
  const sk = mix(BUS.skin[2], BUS.dark, L.dk * 0.5); return g(flashlightCard({ on: 1 }), { r: -90 }) + tube(pp(520, 60, 300, 20, 120, -40), [70, 62, 54], sk, { seed: 33400, w: 3 }) + mitt(90, -50, -110, 60, sk, { kind: "open", seed: 33401 });
}
export const cerealSide = (o = {}) => g(cerealBox(o), { r: 90 });
export const shoeCard = (o = {}) => shape(pp(-80, 0, 90, 0, 100, -30, 40, -50, -20, -70, -80, -60), "#e8e2d4", { seed: 33500 + (o.k || 0), w: 3 }) + ink(pp(-70, -20, 90, -20), { w: 8, col: "#c23a2a" }) + shape(ell(-50, -62, 30, 10, 8), "#5a4a3a", { line: false });
// @@SETS

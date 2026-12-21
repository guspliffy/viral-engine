// SomeOnesCrime heist 2: "Banco Rio" (Buenos Aires, 13 Jan 2006). SETS, PROPS and LIGHT (builder, 3 Dec 2026; target:
// storyboards/series/crime/heist-rio/DESIGN-SETS.md). People live in crime-heist-rio-people.mjs, which imports LIGHT,
// policeAt and rimAt from here. Look: the approved Villisca v4 cartoon (ink #1c1a28, flat fills + one shade tone, painted
// light as soft radial pools in screen blend); the film finish (tools/svg2d/oldcel-finish.mjs) is applied to the frame.
// NO LETTERING anywhere. Deterministic: h2() seeds + t only. Villisca helpers (bin, slab, grade, pool3, softPlane, beam3,
// segs3, motes, floorShadow, shadowRect) are COPIED here (never imported); shell / casing / doorLeaf are colonial-house
// parts and are NOT copied (every Rio wall is built by its own set function).
//
// ---------------------------------------------------------------- USAGE (the director reads this, not the code)
// Every 3D set is  fn(K, t, o) -> SVG string  for a camera K = mkCam(C, T, f3)  (metres, y up, f3 default 1500; looking +z
// puts +x on screen RIGHT, looking -z puts +x on screen LEFT). Close-ups are fn(t, o) in frame px (1080 x 1920).
// Call resetIds() once at the start of each frame (gradient / clip ids are numbered). All opts default to the value in [].
//   hall(K,t,o)     S1 bank hall. mode ["NOON"|"HOOK"|"LATE"|"EVENING"|"DUSK"|"NIGHT"], clock [[12,20,0]] = [h,m,s]
//                   (5 12:20, 13 2:40, 19A 4:30, 21 4:48, 22 4:52, 25 6:50, 26 7:00), door [0] 0..1 (leaf opens outward),
//                   cars [0] police cars heard (shot 8: 1 at 0 s, 3 at 0.6, 10 at 1.4; use carsAt(t)), spill [auto], fans [1],
//                   pic [0] picture tremble in deg, dust [0] 0..1 from the picture top, closer [0] 0..1 door-closer fold,
//                   shards [0] 0..1 glass burst (shot 26), cones [[]] flashlight cones [{from:[x,y,z], to:[x,y,z]}],
//                   tubes, mirror [true] floor reflection, outside [mode of the street], reflect [false] fan + glow in the glass.
//   street(K,t,o)   S2 the street. mode ["NOON_OUT"|"DUSK"|"EVENING"], cars [10] (P1..P10), door [0], tape/crowd [true],
//                   inside [false] (camera in the hall: skips the bank facade), snipers [true], blossoms [true], table [true].
//   vault(K,t,o)    S3 vault room. mode ["VAULT_WORK"|"NOON"|"NIGHT"], door [0] 0..1 (round door, 0 -> 100 deg), states
//                   {closed|open|drawer} per box [all closed; o.open = 140 seeded open doors, o.pops = [{n, at}]],
//                   mess [false] (14 on), tubes [1], lamp [1], cones [], cupboard [0] 0..1 door open, hole [true].
//   tunnel(K,t,o)   S4 the tunnel. mode ["NIGHT"|"FLASHBACK"], bomb ["full"|"empty"|"none"], bulbs [false], cones [].
//   drain(K,t,o)    S5 storm drain (+ S6 when o.grate = true: grate from below). mode ["FLASHBACK"], boats [true], shafts [true].
//   manhole(K,t,o)  S7 manhole corner (FLASHBACK over NOON_OUT), lid [0] 0..1.   kitchen(K,t,o) S8 (KITCHEN).
//   arrest(K,t,o)   S9 arrest street, bundles [0] 0..1 burst.   lastGrate(t,o)  S11 (frame px).
// Close-ups (frame px): scope(t,o) {mode "NOON"|"EVENING", sway}, noteClose(t,o), evidence(t,o) (S10), photoTicket().
// Props (local cm, base at 0, size = the size the director's table gives): noteSvg, bombSvg {state "full"|"empty"},
//   duffelSvg {state "flat"|"full"|"split"}, boxDoorSvg {state "closed"|"open"|"drawer"}, deskPhoneSvg {ring}, clockSvg,
//   boatSvg, bagSvg (evidence bag), goldWatch, bundle, glassShards, crowbar, hammerDrill, mateSet, sniperRifle.
// Light: LIGHT.<NAME> = { hot, dark, amb, grade, amt, glow } (same fields as Villisca MODES); policeAt(t, o) -> { side, red,
//   blue, amt, x }; rimAt(t) -> { red, blue, x } for the people lib (same phase). gradeFrame(K, mode, Ls, o) = the grade overlay.
// ---- added 3 Dec 2026 (SHOT-SPEC MISSING APIs 9-18), every option below defaults to "off" = the old picture
//   figs (every 3D set: hall, street, vault, tunnel, drain, manhole, kitchen, arrest)  o.figs = [{ at:[x,y,z], svg, bias, clip }]: svg is a frame-px drawing (a people-lib figure), `at` its depth in
//        the set's own depth bin (the counter, car bodies, cupboard, kitchen table... stand in front of it when they are nearer); bias (m) shifts the depth. clip "floor" (cut below the floor line
//        at `at`, or clipAt [x,y,z]), "hole" (below the near edge of the vault hole, or f.hole = 4 world points), "rim" (below the near edge of the manhole rim, or f.rim = {c, r}) cut the figure on screen.
//        fig.car = i puts the figure inside car i's own face sort (behind its open door; street); fig.boat = 1|2 puts it between that boat's far and near tube (drain). street: o.parapet (auto when
//        a fig has z < -14.1) adds the opposite roof parapet as a depth item, so a sniper behind it is cut by it.
//   arrive (street, hall)  [{ i, at, dur 0.6, from +1|-1 }]: car i (CAR_LAY index) is hidden before `at`, drives in on an arc from ~20 m away, brakes (ease-out), nose dips 2 deg at u 0.6, bar on, doors as in the layout once parked.
//   whipSmear(svg, px)  horizontal motion blur filter (stdDeviation "px 0") with its defs over the whole frame svg; px 0 = untouched.
//   scope(t, o)   o.view [dx, dy] pans the pane inside the ring (crosshair stays at the centre), o.inner = svg or fn(t) in the pane's coordinates (window x 40..1040, y 640..1280), drawn behind the glass tint, under the blinds.
//   hall   o.backDoor 0..1 = the vault-room door leaf swinging shut (0 = open 70 deg into the vault room, 1 = shut; unset = the old fixed slab); o.closer follows backDoor unless given.
//          o.offHook (true) = the desk phone cradle without the handset (coiled cord to o.cordTo [x, y] design px; the line lamp stays on, no ring); deskPhoneSvg({ offHook }) too.
//   vault  o.note false | 0..1 | true: no note on the cork (shots 10, 14, 20) | 0 in the hand, > 0 slides up 5 cm from below, 1 = the pin goes in | pinned (default).
//   noteClose(t, { spot: [x, y] })  the hot spot centre in frame px from the caller (the 5 Hz tremble stays); unset = the old slide.
//   photoTicket({ crumple 0..1, place { x, y, rot, scale }, photo {..}, ticket {..} })  crumple buckles each sheet in 2 creases; place = the item centre in frame px (photo 225,367 / ticket 690,275), rot deg, scale.
//   arrest  o.pigeons = seconds since the lift-off of the 5 pigeons on the pavement (< 0 pecking, 0..0.8 flying out, > 0.8 gone); unset = the old six birds that follow o.bundles.
// Where the origin is: sets use world metres (hall z 0 = glass front, vault z 0 = round-door wall); props sit with their
// base centre at (0,0) in local px (1 unit = 1 cm of the real object, scaled by the caller); no prop is held by a hand here.
import { PAL, n, ns, lerp, clamp, mix, shade, rng, pp, ell, g, ink, fine, shape, poly, tube, dots, glint, setInk, smooth, ticks } from "./oldcel.mjs";
import { mkCam, toCam, scrK, proj, P3, L3, onScr, pth, h2, cen, vsub, vdot, vnorm, vadd, vcross, face3, card, fillP } from "./oldcel3d.mjs";
import * as R from "./crime-hk-rooms.mjs";
export { mkCam, toCam, proj };
PAL.ink = "#1c1a28";   // Villisca's ink (process-local, set after the imports so it wins)
const PI = Math.PI, W = 1080, H = 1920;

// ================================================================ ONE OBJECT, ONE COLOUR (DESIGN-SETS section 1)
export const SC = {
  alu: "#a7afb8", aluD: "#6f7782", bronze: "#5e554a", cream: "#ebe3d3", creamD: "#c9bfae", vein: "#b0a28c", marbleG: "#2f4a3e",
  wood: "#6e4128", woodD: "#4a2a1a", topG: "#3e5a4c", brass: "#d6a84a", brassD: "#9a7230", clockW: "#fbf8f0", red: "#c8302c",
  gilt: "#d6a84a", giltD: "#9a7230", river: "#8ab8d0", bank: "#6a8a5a", phone: "#e6dcc2", phoneD: "#bfb39a", cord: "#6a6460", lamp: "#e0302a",
  walnut: "#5a3826", walnutD: "#3c2418", steel: "#b9bec6", steelD: "#7f8590", keyhole: "#c89a3a", vdoor: "#c9ccd2", vdoorD: "#8a8f98", bolt: "#e8ecf0",
  duffel: "#24324e", duffelD: "#172036", stripe: "#9aa0a8", paper: "#f4efe0", grid: "#a8c4e0", pen: "#23308a",
  pcar: "#f2f2ee", pcarD: "#b8bccc", pband: "#24407a", pred: "#e0283a", pblue: "#2a5ae0",
  field: "#5b6248", fieldD: "#3d4332", card: "#c09a64", cardD: "#8a6a40", tape: "#b8bcc0",
  boat1: "#3e434c", boat1D: "#272a31", boat2: "#57603f", boat2D: "#3a4128", cowl: "#cfd0c8", gold: "#e3aa3c", goldD: "#a8762a", glint: "#fff0b0",
  water: "#0e1c1e", ripple: "#3f6a70", wlite: "#cfe4e0", plaster: "#efe4cf", wains: "#8a5a3a", render: "#efe2c4", fascia: "#8e2a2c",
  baldosa: "#cfc4ae", grout: "#a89c86", asphalt: "#5a5c66", ochre: "#e0c89a", tipa: "#e8c13a", leaf: "#5f8a4a", leafD: "#3f6a3a",
  vplaster: "#d8d4c8", terrazzo: "#8a948c", terrazzoD: "#646c66", cork: "#b98a52", clay: "#9a5a3a", clayD: "#5a3022", pine: "#b88a52",
  brick: "#8a4a32", brickD: "#4a2a22", mortar: "#6a5a4a", slime: "#3a5a3a", lime: "#efe9dc", rust: "#8a4a2a", hole: "#0a0a1e",
  bag: "#b98a58", mate: "#7a5a30", teal: "#2f6f7a", violet: "#9a7ab8", kitchenY: "#e8d8a0", formica: "#9ad0c8", suede: "#8a5a3a", tkt: "#cfe0c0",
  note: "#c4ccb0", noteD: "#8a9a70", noteO: "#6f8458", band: "#f0e6c8", mustard: "#d8b040", cobble: "#6e6a70", ivy: "#4a6a3a",
  evid: "#8a98a6", desk: "#8d949c", blue: "#2a4a8a",
};

// ================================================================ LIGHT (section 2): same fields as Villisca's MODES
export const LIGHT = {
  NOON: { hot: "#fffaf0", dark: "#6a7392", amb: 0.36, grade: "#d4dae4", amt: 0.05, glow: "#fff6e0" },
  NOON_OUT: { hot: "#fffbe6", dark: "#5b6a9c", amb: 0.40, grade: "#d8e2ee", amt: 0.04, glow: "#fff4d0" },
  HOOK: { hot: "#fffaf0", dark: "#6a7392", amb: 0.36, grade: "#3c4a7a", amt: 0.25, glow: "#fff6e0" },   // NOON with the night grade + policeAt spill
  LATE: { hot: "#ffd08a", dark: "#5a4a6a", amb: 0.28, grade: "#e0b890", amt: 0.14, glow: "#ffd08a" },
  EVENING: { hot: "#ffb25a", dark: "#4a3a6a", amb: 0.24, grade: "#e0a070", amt: 0.20, glow: "#ffb860" },
  DUSK: { hot: "#ffc890", dark: "#1e2a5e", amb: 0.12, grade: "#3c4f96", amt: 0.42, glow: "#ff9a50" },
  NIGHT: { hot: "#ffd890", dark: "#1c3058", amb: 0.08, grade: "#34558e", amt: 0.52, glow: "#ffb35a" },
  VAULT_WORK: { hot: "#ffc870", dark: "#2a2440", amb: 0.10, grade: "#4a4a78", amt: 0.45, glow: "#ffb050" },
  FLASHBACK: { hot: "#fff4d0", dark: "#2a4650", amb: 0.30, grade: "#7aa6b4", amt: 0.18, glow: "#ffe6b8" },    // the set's own state + sat -22 %, teal multiply, lifted blacks (flashback())
  KITCHEN: { hot: "#ffcf7a", dark: "#1e2c58", amb: 0.09, grade: "#34508a", amt: 0.50, glow: "#ffb860" },
  ARREST: { hot: "#fff0d0", dark: "#5a5a80", amb: 0.34, grade: "#d8c8b0", amt: 0.07, glow: "#fff0d0" },
  DESK: { hot: "#ffd894", dark: "#22284a", amb: 0.10, grade: "#3a4470", amt: 0.45, glow: "#ffc070" },
};
// night modes keep the picture readable: an extra cool lift the grade multiply would otherwise sink (guide A8: mean 22-40 %)
const LIFT = { NIGHT: 0.20, DUSK: 0.16, VAULT_WORK: 0.0, KITCHEN: 0.03, DESK: 0.14, HOOK: 0.06 };

// ---------------------------------------------------------------- the police clock: one phase for everybody
const CYC = 0.84, HALF = 0.42, CROSS = 2 / 30;
// x = swap blend 0..1 (0: red on screen left / blue on right, 1: red right / blue left), a 2-frame cross, a hard swap
const swapX = (t, off = 0) => { const u = (((t + off) % CYC) + CYC) % CYC, a = u < HALF ? 0 : 1, b = u < HALF ? u : u - HALF; return b < CROSS ? lerp(1 - a, a, b / CROSS) : a; };
export const glareAt = (t) => (t < 0.6 ? 0.9 : t < 1.4 ? 1.7 : 2.05);   // shot 8: red/blue glare size with the cars (3 / 8 / 14 % of the frame)
export const carsAt = (t) => (t < 0.6 ? 1 : t < 1.4 ? 3 : 10);   // shot 8: 1 car at 0.0 s, 3 at 0.6, 10 at 1.4
const ampOf = (n_) => clamp((n_ - 1) / 9, 0, 1);
// policeAt(t, o): { side (+1 red on screen right, -1 left), red, blue (lamp strengths 0..1), amt 0..1 (ramps with the cars), x }
export function policeAt(t, o = {}) { const nc = o.cars ?? 10, x = swapX(t); return { side: x < 0.5 ? -1 : 1, red: 1, blue: 1, amt: o.amt ?? clamp(0.3 + 0.7 * ampOf(nc), 0, 1), x, cars: nc, phase: ((t % CYC) + CYC) % CYC / CYC }; }
export const rimAt = (t) => { const x = swapX(t); return { x, red: "#ff4a3c", blue: "#3c6cff", leftIsRed: x < 0.5, redSide: x < 0.5 ? -1 : 1, blend: x }; };
// the further cars: the same 0.84 s cycle, seeded phase offsets, 30-55 % strength. i = 1..9
const farCar = (t, i) => ({ x: swapX(t, h2(i, 3, 91) * CYC), k: 0.30 + 0.25 * h2(i, 5, 91) });

// ================================================================ copied helpers (Villisca)
let WID = 0;
const uid = (p) => `hr${p}${WID++}`;
export const resetIds = () => { WID = 0; };
const circ3 = (Cn, U, V, r, k = 18, ry = r) => Array.from({ length: k }, (_, i) => { const a = i / k * 2 * PI; return vadd(vadd(Cn, U, Math.cos(a) * r), V, Math.sin(a) * ry); });
const sortB = (a, b) => [[Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2])], [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])]];
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const vscale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const cp = (x, y, r) => `M${n(x - r)},${n(y)}a${n(r)},${n(r)} 0 1,0 ${n(2 * r)},0a${n(r)},${n(r)} 0 1,0 ${n(-2 * r)},0Z`;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const ramp = (v, a, b) => clamp((v - a) / (b - a));
const pxAt = (K, p) => { const c = toCam(K, p); return c[2] > 0.25 ? K.f3 / c[2] : 0; };
function bin(K) {
  const it = [];
  return {
    add(p, svg, bias = 0) { if (svg) it.push([toCam(K, p)[2] + bias, svg]); },
    card(c, bias = 0) { if (c) it.push([c.z + bias, c.svg]); },
    put(z, svg) { if (svg) it.push([z, svg]); },
    out() { return it.sort((a, b) => b[0] - a[0]).map((x) => x[1]).join(""); },
  };
}
// ---- figure insertion (item 10): o.figs = [{ at:[x,y,z], svg (frame px), bias, clip, + clipAt/floorY/hole/rim, car, boat }] on every 3D set
const VAULT_HOLE = [[2.5, 0, 0.5], [2.95, 0, 0.5], [2.95, 0, 1.2], [2.5, 0, 1.2]];
const scrYmax = (K, pts) => { let m = -1e9; for (const p of pts) { const q = proj(K, p); if (q) m = Math.max(m, q[1]); } return m; };
function figSvg(K, f) {
  let sv = typeof f.svg === "function" ? f.svg() : f.svg; if (!sv) return "";
  if (f.clip) {   // everything below the screen line of the floor / the hole's near edge / the rim's near edge is cut
    let y = NaN;
    if (f.clip === "floor") { const q = proj(K, f.clipAt || [f.at[0], f.floorY ?? 0, f.at[2]]); if (q) y = q[1]; }
    else if (f.clip === "hole") y = scrYmax(K, f.hole || VAULT_HOLE);
    else if (f.clip === "rim") { const r = f.rim || { c: [0, 0, 0], r: 0.33 }; y = scrYmax(K, circ3(r.c, [1, 0, 0], [0, 0, 1], r.r, 20)); }
    if (Number.isFinite(y) && y > -1e8) { const id = uid("fc"); sv = `<clipPath id="${id}"><rect x="-2000" y="-4000" width="5080" height="${n(y + 4000)}"/></clipPath><g clip-path="url(#${id})">${sv}</g>`; }
  }
  return sv;
}
// figs with .car go into that car's own face sort, .boat between that boat's far and near tube; all others into the set's depth bin
function putFigs(K, S, figs) { for (const f of figs || []) if (f.car == null && f.boat == null) S.add(f.at, figSvg(K, f), f.bias ?? 0); }
const figsFor = (figs, key, v) => (figs || []).filter((f) => f[key] === v);
const Lt = (mode, pos, o = {}) => R.light(pos, { R: 2.2, k: 1, amb: LIGHT[mode].amb, hot: LIGHT[mode].hot, dark: LIGHT[mode].dark, gr: 420, ...o });
const fq = (K, Ls, P, nr, col, seed, o = {}) => face3(K, P, o.flat ? col : R.tone(Ls, col, P, nr), { seed, nr: o.cull === false ? null : nr, w: o.w ?? 2.2, line: o.line ?? true });
const bx = (K, Ls, a, b, col, seed, o = {}) => R.boxL(K, Ls, ...sortB(a, b), col, seed, { w: o.w ?? 2.2, ...o });
// oriented slab (door leaf, tilted hatch): corner O, edges U, V, Wv; faces culled + sorted
function slab(K, Ls, O, U, V, Wv, col, seed, o = {}) {
  const c = vadd(vadd(vadd(O, U, 0.5), V, 0.5), Wv, 0.5), F = [[O, V, Wv], [vadd(O, U), V, Wv], [O, U, Wv], [vadd(O, V), U, Wv], [O, U, V], [vadd(O, Wv), U, V]];
  return F.map(([A, e1, e2], i) => { const P = [A, vadd(A, e1), vadd(vadd(A, e1), e2), vadd(A, e2)]; let nr = vnorm(vcross(e1, e2)); if (vdot(nr, vsub(cen(P), c)) < 0) nr = nr.map((v) => -v); return [toCam(K, cen(P))[2], fq(K, Ls, P, nr, (o.cols && o.cols[i]) || col, seed + i, o), P, nr]; })
    .sort((a, b) => b[0] - a[0]).map((f) => f[1]).join("");
}
const dimG = (svg, k) => (Math.abs(k - 1) < 0.02 ? svg : `<g style="filter:brightness(${n(k * 100) / 100})">${svg}</g>`);
const radial = (id, col, op) => `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${ns(op)}"/><stop offset="0.25" stop-color="${col}" stop-opacity="${ns(op * 0.7)}"/><stop offset="0.5" stop-color="${col}" stop-opacity="${ns(op * 0.34)}"/><stop offset="0.78" stop-color="${col}" stop-opacity="${ns(op * 0.1)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
export const pool = (x, y, rx, ry, col, op = 0.5, blend = "screen") => { const id = uid("pl"); return radial(id, col, clamp(op, 0, 1)) + `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}/>`; };
// a pool lying on a world plane (centre c, in-plane unit axes U, V, radius r m): an affine-projected radial
function pool3(K, c, U, V, r, col, op = 0.5, blend = "screen", clipQ = null) {
  const q = proj(K, c), a = proj(K, vadd(c, U, r)), b = proj(K, vadd(c, V, r)); if (!q || !a || !b || toCam(K, c)[2] < 0.25) return "";
  const id = uid("pl"), M = `matrix(${ns((a[0] - q[0]) / 100)} ${ns((a[1] - q[1]) / 100)} ${ns((b[0] - q[0]) / 100)} ${ns((b[1] - q[1]) / 100)} ${n(q[0])} ${n(q[1])})`;
  let s = radial(id, col, clamp(op, 0, 1)) + `<g transform="${M}"><circle r="100" fill="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}/></g>`;
  if (clipQ) { const cid = uid("pc"); s = `<clipPath id="${cid}"><path d="${pth(clipQ)}Z"/></clipPath><g clip-path="url(#${cid})">${s}</g>`; }
  return s; }
const ctoneE = (c, e, L, hot) => (e < 0.45 ? mix(c, L.dark, clamp(0.74 - e * 1.64)) : mix(c, hot || L.hot, clamp((e - 0.45) * 0.95, 0, 0.62)));
// a lit plane: one flat tone at its darkest + a soft radial pool under each light that reaches it (no rings)
function softPlane(K, Ls, P, nr, col, seed, o = {}) {
  if (vdot(nr, vsub(K.C, cen(P))) <= 0) return ""; const q = P3(K, P); if (!q) return "";
  let eMin = 1e9; for (const p of P.concat([cen(P)])) eMin = Math.min(eMin, R.lum(Ls, p, nr));
  const L0 = Ls[0], base = ctoneE(col, eMin, L0);
  let s = `<path d="${pth(q)}Z" fill="${base}"${o.w !== 0 ? ` stroke="${PAL.ink}" stroke-width="${n(o.w ?? 2.2)}" stroke-linejoin="round"` : ""}/>`;
  const U = vnorm(vsub(P[1], P[0])), V = vnorm(vcross(nr, U));
  for (const L of Ls) { if (L.k < 0.05) continue; const hg = vdot(vsub(L.pos, P[0]), nr); if (hg <= 0.01) continue; const F = vadd(L.pos, nr, -hg), e0 = R.lum(Ls, F, nr); if (e0 < eMin + 0.04) continue;
    let lo = 0, hi = 12; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (R.lum(Ls, vadd(F, U, m), nr) > eMin + 0.02) lo = m; else hi = m; }
    const top = ctoneE(col, e0, L0, L.hot);
    s += pool3(K, F, U, V, Math.max(0.2, lo * 1.25), top, 1, "", q); }
  return s; }
function beam3(K, from, to, r, col = "#eef2ff", op = 0.24) {
  const a = proj(K, from), c = toCam(K, to); if (!a || c[2] < 0.3) return "";
  const b = proj(K, to), rr = clamp(r * K.f3 / c[2], 10, 900), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(ang), ny = Math.cos(ang);
  const wedge = pp(a[0] + nx * 6, a[1] + ny * 6, b[0] + nx * rr, b[1] + ny * rr, b[0] - nx * rr, b[1] - ny * rr, a[0] - nx * 6, a[1] - ny * 6);
  return `<path d="${pth(wedge)}Z" fill="${col}" opacity="${ns(op * 0.5)}" style="mix-blend-mode:screen"/>` + [[1, 0.35], [0.6, 0.5]].map(([k, o_], j) => shape(ell(b[0], b[1], rr * k, rr * k * 0.8, 16), col, { seed: 777 + j, jit: rr * 0.03, line: false }).replace("/>", ` opacity="${ns(op * o_ * 2)}" style="mix-blend-mode:screen"/>`)).join("");
}
// many world segments -> one stroked path (grout, seams, joints)
function segs3(K, S, col, wM, op = 1, wMax = 5) {
  let d = "", zs = 0, k = 0;
  for (const [a, b] of S) { const l = L3(K, a, b); if (!l) continue; if (Math.max(l[0][0], l[1][0]) < -50 || Math.min(l[0][0], l[1][0]) > 1130 || Math.max(l[0][1], l[1][1]) < -50 || Math.min(l[0][1], l[1][1]) > 1970) continue; d += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; zs += Math.max(0.3, toCam(K, lerp3(a, b, 0.5))[2]); k++; }
  return d ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(clamp(wM * K.f3 / (zs / k), 0.6, wMax))}" stroke-linecap="round" opacity="${op}"/>` : "";
}
function motes(K, t, C, Rr, N = 26, seed = 59000, col = "#fff4d0") {
  let a = "", b = "";
  for (let i = 0; i < N; i++) { const Hh = 2 * Rr[1], p = [C[0] + (h2(seed, i, 1) - 0.5) * 2 * Rr[0] + 0.04 * Math.sin(t * 0.37 + i * 1.7), C[1] - Rr[1] + ((h2(seed, i, 2) * Hh - t * 0.025 * (0.5 + h2(seed, i, 5))) % Hh + Hh) % Hh, C[2] + (h2(seed, i, 3) - 0.5) * 2 * Rr[2] + 0.04 * Math.cos(t * 0.29 + i)];
    const c = toCam(K, p); if (c[2] < 0.3) continue; const q = proj(K, p); if (!q || q[0] < -10 || q[0] > 1090 || q[1] < -10 || q[1] > 1930) continue; const r = clamp(0.0035 * K.f3 / c[2], 0.9, 4.5);
    if (((h2(seed, i, 7) + t * 0.35) % 1) < 0.55) a += cp(q[0], q[1], r); else b += cp(q[0], q[1], r * 0.8); }
  return (a ? `<path d="${a}" fill="${col}" opacity="0.75"/>` : "") + (b ? `<path d="${b}" fill="${col}" opacity="0.35"/>` : "");
}
function floorShadow(K, c, rx, rz, op = 0.3) { let s = ""; for (const [k, o] of [[1.35, 0.4], [1, 1]]) { const P = P3(K, circ3([c[0], (c[1] || 0) + 0.004, c[2]], [1, 0, 0], [0, 0, 1], rx * k, 16, rz * k)); if (P) s += `<path d="${pth(P)}Z" fill="#1a1030" opacity="${ns(op * o)}"/>`; } return s; }
function shadowRect(K, x0, x1, z0, z1, op = 0.28, y = 0.004) { let s = ""; for (const [e, o] of [[0.08, 0.45], [0.02, 1]]) { const P = P3(K, [[x0 - e, y, z0 - e], [x1 + e, y, z0 - e], [x1 + e, y, z1 + e], [x0 - e, y, z1 + e]]); if (P) s += `<path d="${pth(P)}Z" fill="#1a1030" opacity="${ns(op * o)}"/>`; } return s; }
// the grade: multiply everywhere except soft rings round the lights (+ a soft glow there)
function grade(K, Ls, mode, amt, holes = [], noLights = false) {
  const M = LIGHT[mode] || LIGHT.NOON; amt = amt ?? M.amt; if (amt <= 0) return "";
  const lights = noLights ? [] : R.gradeLights(K, Ls.filter((L) => L.k > 0.3)), id = uid("gr"); let mask = `<mask id="${id}"><rect width="1080" height="1920" fill="#fff"/>`, gl = "";
  lights.forEach((L, i) => { const gid = uid("gh"); mask += `<radialGradient id="${gid}"><stop offset="0" stop-color="#000" stop-opacity="${ns(L.k)}"/><stop offset="0.35" stop-color="#000" stop-opacity="${ns(0.75 * L.k)}"/><stop offset="0.65" stop-color="#000" stop-opacity="${ns(0.32 * L.k)}"/><stop offset="0.88" stop-color="#000" stop-opacity="${ns(0.08 * L.k)}"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><ellipse cx="${n(L.x)}" cy="${n(L.y)}" rx="${n(L.r)}" ry="${n(L.r * 0.92)}" fill="url(#${gid})"/>`; gl += pool(L.x, L.y, L.r * 0.4, L.r * 0.37, M.glow, 0.3 * L.k, "soft-light"); });
  for (const [p, rM] of holes) { const c = toCam(K, p); if (c[2] < 0.3) continue; const q = proj(K, p), r = rM * K.f3 / c[2]; { const hid = uid("gh"); mask += `<radialGradient id="${hid}"><stop offset="0" stop-color="#000" stop-opacity="0.9"/><stop offset="0.4" stop-color="#000" stop-opacity="0.6"/><stop offset="0.7" stop-color="#000" stop-opacity="0.25"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(r * 1.3)}" ry="${n(r * 1.6)}" fill="url(#${hid})"/>`; } }
  return `<defs>${mask}</mask></defs><rect width="1080" height="1920" fill="${mix("#ffffff", M.grade, clamp(amt))}" mask="url(#${id})" style="mix-blend-mode:multiply"/>` + gl;
}
// the frame grade + the night lift (a cool screen veil so the night mean stays readable) + a light vignette
export function gradeFrame(K, mode, Ls, o = {}) {
  const lift = o.lift ?? LIFT[mode] ?? 0;
  return grade(K, Ls, mode, o.amt, o.holes || [], o.noLights) + (lift > 0 ? `<rect width="1080" height="1920" fill="${o.liftCol || "#6f86c0"}" opacity="${ns(lift)}" style="mix-blend-mode:screen"/>` : "");
}
// ---------------------------------------------------------------- small drawing kit
const pg = (K, pts, fill, extra = "") => { const q = P3(K, pts); return q ? `<path d="${pth(q)}Z" fill="${fill}" ${extra}/>` : ""; };
const pgi = (K, pts, fill, o = {}) => { const q = P3(K, pts); return q && onScr(q, 100) ? poly(q, fill, { seed: o.seed || 1, w: o.w ?? 2, over: 1.5, line: o.line !== false }) : ""; };
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
const dotsAt = (K, pts, r, fill, op = 1) => { let d = ""; for (const p of pts) { const c = toCam(K, p); if (c[2] < 0.3) continue; const q = scrK(K, c); if (q[0] < -20 || q[0] > 1100 || q[1] < -20 || q[1] > 1940) continue; d += cp(q[0], q[1], Math.max(0.9, r * K.f3 / c[2])); } return d ? `<path d="${d}" fill="${fill}" opacity="${op}"/>` : ""; };
// an upright cylinder (posts, pots, water bottle, tubes): hull of two rings, one shade strip, ink
function hull(pts) { const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = []; for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); } for (const q of p.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); } return lo.slice(0, -1).concat(up.slice(0, -1)); }
function cyl(K, Ls, c, r, y0, y1, col, seed, o = {}) {
  const k = o.k || 14, r1 = o.r1 ?? r, A = (y, rr) => Array.from({ length: k }, (_, i) => [c[0] + Math.cos(i / k * 2 * PI) * rr, y, c[2] + Math.sin(i / k * 2 * PI) * (o.rz ?? rr)]);
  const a = A(y0, r).map((p) => proj(K, p)), b = A(y1, r1).map((p) => proj(K, p)); if (a.some((q) => !q) || b.some((q) => !q)) return "";
  const hp = hull(a.concat(b)); if (hp.length < 3) return "";
  const e = R.lum(Ls, [c[0], (y0 + y1) / 2, c[2]], null), fill = o.flat ? col : R.tone(Ls, col, [c[0], (y0 + y1) / 2, c[2]], null);
  let s = poly(hp, fill, { seed, w: o.w ?? 2.2, over: 1 });
  if (o.shade !== false && r * K.f3 / (toCam(K, c)[2] || 1) > 5) { const cc = toCam(K, c), dx = (K.C[0] - c[0]), dz = (K.C[2] - c[2]), ang = Math.atan2(dz, dx) + 1.1, sh = []; for (const [yy, rr] of [[y0, r], [y1, r1]]) for (const da of [0, 0.7]) sh.push(proj(K, [c[0] + Math.cos(ang + da) * rr, yy, c[2] + Math.sin(ang + da) * (o.rz ?? rr)])); if (sh.every(Boolean)) s += `<path d="M${n(sh[0][0])},${n(sh[0][1])}L${n(sh[1][0])},${n(sh[1][1])}L${n(sh[3][0])},${n(sh[3][1])}L${n(sh[2][0])},${n(sh[2][1])}Z" fill="${shade(col, 0.4)}" opacity="0.55"/>`; }
  if (o.cap !== false) { const top = P3(K, A(y1, r1)); if (top && vdot([0, 1, 0], vsub(K.C, [c[0], y1, c[2]])) > 0) s += poly(top, o.capCol || mix(col, "#ffffff", 0.18), { seed: seed + 3, w: o.w ?? 2.2, over: 1 }); }
  return s;
}

// ================================================================ S2 THE STREET (shots 3, 12B, 16-19B, 23A, 32 opt.)
const SKY = {
  NOON_OUT: ["#bcd8f2", "#f4f0dc", "#fffbe6"], EVENING: ["#7a8ec4", "#f0a864", "#ffcf8a"], DUSK: ["#1f2f6e", "#3a4a8e", "#e07a3a"],
  NOON: ["#fff0d0", "#fffaf0", "#ffffff"], HOOK: ["#c9d6ea", "#e8e6dc", "#f4efe0"], LATE: ["#9fb4d8", "#f4c888", "#ffd9a0"], NIGHT: ["#1f2f6e", "#3a4a8e", "#e07a3a"],
};
const horizonY = (K) => { const f = [K.f[0], 0, K.f[2]], m = Math.hypot(f[0], f[2]); if (m < 0.2) return K.f[1] > 0 ? 1e4 : -1e4; const q = toCam(K, [K.C[0] + f[0] / m * 800, K.C[1], K.C[2] + f[2] / m * 800]); return q[2] < 0.25 ? 960 : scrK(K, q)[1]; };
// the sky: gradient to the horizon (screen y) + a few slow clouds
function skyFill(K, mode, t) {
  const S = SKY[mode] || SKY.NOON_OUT, hy = clamp(horizonY(K), -200, 3000), id = uid("sk"); let s = `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(Math.min(0, hy - 900))}" x2="0" y2="${n(hy)}"><stop offset="0" stop-color="${S[0]}"/><stop offset="0.6" stop-color="${S[1]}"/><stop offset="1" stop-color="${S[2]}"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#${id})"/>`;
  if (mode === "NOON_OUT" || mode === "NOON") for (let i = 0; i < 4; i++) { const x = (h2(i, 1, 70) * 1400 + t * (4 + 3 * h2(i, 2, 70))) % 1400 - 160, y = hy - 360 - h2(i, 3, 70) * 300, w = 150 + h2(i, 4, 70) * 140; s += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(w)}" ry="${n(w * 0.16)}" fill="#ffffff" opacity="0.55"/><ellipse cx="${n(x + w * 0.3)}" cy="${n(y - w * 0.1)}" rx="${n(w * 0.55)}" ry="${n(w * 0.14)}" fill="#ffffff" opacity="0.55"/>`; }
  return s;
}
const baldosa = (K, Ls, x0, x1, z0, z1, y = 0, seed = 1) => {
  let s = softPlane(K, Ls, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, 1, 0], SC.baldosa, seed, { w: 0 }); const S = [];
  for (let x = Math.ceil(x0 / 0.2) * 0.2; x < x1; x += 0.2) S.push([[x, y + 0.002, z0], [x, y + 0.002, z1]]); for (let z = Math.ceil(z0 / 0.2) * 0.2; z < z1; z += 0.2) S.push([[x0, y + 0.002, z], [x1, y + 0.002, z]]);
  s += segs3(K, S, SC.grout, 0.006, 0.8, 2.2);
  const D = []; // every tile within 3 m of the camera carries its 3 x 3 raised dots (item 12); farther tiles get a sparse seeded set
  for (let tx = Math.max(Math.ceil(x0 / 0.2), Math.floor((K.C[0] - 3.2) / 0.2)); tx * 0.2 < Math.min(x1, K.C[0] + 3.2); tx++) for (let tz = Math.max(Math.ceil(z0 / 0.2), Math.floor((K.C[2] - 3.2) / 0.2)); tz * 0.2 < Math.min(z1, K.C[2] + 3.2); tz++) { if (Math.hypot(tx * 0.2 + 0.1 - K.C[0], tz * 0.2 + 0.1 - K.C[2]) > 3.2) continue; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) D.push([tx * 0.2 + 0.05 + a * 0.05, y + 0.003, tz * 0.2 + 0.05 + b * 0.05]); }
  for (let i = 0; i < 70; i++) { const x = lerp(x0, x1, h2(i, seed, 3)), z = lerp(z0, z1, h2(i, seed, 4)); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) D.push([Math.floor(x / 0.2) * 0.2 + 0.05 + a * 0.05, y + 0.003, Math.floor(z / 0.2) * 0.2 + 0.05 + b * 0.05]); }
  return s + dotsAt(K, D, 0.0075, "#9a8e76", 0.95);
};
// a tipa: trunk 0.5 m, crown 5-12 m, leaf clusters + yellow blossoms
function tipa(K, Ls, x, z, seed, t, o = {}) {
  let s = ""; const base = proj(K, [x, 0, z]), c0 = toCam(K, [x, 0, z]); if (c0[2] < 1) return "";
  s += cyl(K, Ls, [x, 0, z], 0.25, 0, 5.4, "#6a5440", seed, { r1: 0.18, w: 2.4, cap: false });
  for (const [dx, dy, dz, a] of [[-1.6, 5.2, 0.2, 2.2], [1.4, 5.4, 0, 2.0], [0.2, 5.8, 1.2, 1.9]]) s += ink3(K, [[x, 4.6, z], [x + dx * 0.5, 4.9 + (dy - 5) * 0.5, z + dz * 0.5], [x + dx, dy, z + dz]], { w: 5, col: "#5a4636" });
  const N = o.n ?? 16;
  for (let i = 0; i < N; i++) { const p = [x + (h2(seed, i, 1) - 0.5) * 6.5, 5.6 + h2(seed, i, 2) * 5.6, z + (h2(seed, i, 3) - 0.5) * 5], c = toCam(K, p); if (c[2] < 0.8) continue; const q = scrK(K, c), r = clamp((0.9 + 1.1 * h2(seed, i, 4)) * K.f3 / c[2], 8, 700); const cl = mix(i % 3 ? SC.leaf : SC.leafD, "#fff8c0", 0.06 * h2(seed, i, 6));
    s += shape(ell(q[0], q[1], r, r * 0.62, 12), cl, { seed: seed + i, jit: r * 0.06, w: 2 }); }
  for (let i = 0; i < 12; i++) { const p = [x + (h2(seed, i, 11) - 0.5) * 6, 5.2 + h2(seed, i, 12) * 5, z + (h2(seed, i, 13) - 0.5) * 4.5], c = toCam(K, p); if (c[2] < 0.8) continue; const q = scrK(K, c), r = clamp(0.2 * K.f3 / c[2], 2.5, 30); s += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(r)}" ry="${n(r * 0.7)}" fill="${SC.tipa}" opacity="0.95"/>`; }
  return s;
}
const ink3 = R.ink3;
// ---------------------------------------------------------------- item 9 (Fable): the police car = ONE side profile extruded 1.75 m wide
// sedan 4.4 m (bonnet y 0.95 x 0-1.1, screen up to the roof y 1.45 x 1.9-3.1, rear screen down to the boot y 1.05 x 3.6-4.4, corners r 0.12, arches r 0.36 at x 0.85 / 3.45),
// pickup 5.2 m (cab + open bed). The car's own frame: a = metres along the heading from the centre (nose +), l = lateral; profile x runs nose -> tail.
const CAR_PROF = {
  sedan: { L: 4.4, W: 1.75, pts: [[0, 0.5], [0, 0.88], [0.12, 0.95], [1.1, 0.95], [1.9, 1.45], [3.1, 1.45], [3.6, 1.05], [4.28, 1.05], [4.4, 0.93], [4.4, 0.5]], wheels: [0.85, 3.45], seg: ["fa", "co", "hood", "scr", "roof", "scr", "boot", "co", "fa"] },
  pickup: { L: 5.2, W: 1.95, pts: [[0, 0.5], [0, 0.95], [0.12, 1.05], [1.3, 1.05], [2.0, 1.78], [2.95, 1.78], [3.05, 1.5], [3.05, 1.18], [5.08, 1.18], [5.2, 1.05], [5.2, 0.5]], wheels: [1.0, 4.2], seg: ["fa", "co", "hood", "scr", "roof", "scr", "cabback", "bed", "co", "fa"] },
};
function carProfile(kind) {
  const P = CAR_PROF[kind], pts = [], segs = [], yb = 0.31, n0 = P.pts.length;
  P.pts.forEach((p, k) => { pts.push(p); segs.push(k < n0 - 1 ? P.seg[k] : "und"); });
  pts.push([P.L - 0.08, yb]); segs.push("und");
  for (const cx of P.wheels.slice().reverse()) { for (let k = 0; k <= 8; k++) { const a = PI * k / 8; pts.push([cx + Math.cos(a) * 0.36, 0.31 + Math.sin(a) * 0.36]); segs.push(k < 8 ? "arch" : "und"); } }
  pts.push([0.08, yb]); segs.push("und");
  return { pts, segs, ...P };
}
const CARCOL = { white: ["#f2f2ee", "#b8bccc"], red: ["#8a2a2c", "#5a1a1e"], steel: ["#5a6a7a", "#3a4654"] };
function policeCar(K, Ls, c, ang, t, o = {}) {
  const kind = o.kind || "sedan", PR = carProfile(kind), Lh = PR.L / 2, Wh = PR.W / 2, [bodyC, bodyD] = CARCOL[o.paint || "white"];
  const ux = [Math.cos(ang), 0, Math.sin(ang)], uz = [-Math.sin(ang), 0, Math.cos(ang)];
  const pit = Math.sin((o.pitch || 0) * PI / 180);   // nose dip while braking (item 11): the body rotates about its centre, the contact shadow stays flat
  const B = (xp, y, l) => [c[0] + ux[0] * (Lh - xp) + uz[0] * l, y > 0.1 && pit ? y - (Lh - xp) * pit : y, c[2] + ux[2] * (Lh - xp) + uz[2] * l];
  const inW = (p) => vdot(vsub(K.C, [c[0], 0, c[2]]), uz) > 0 ? 1 : -1;   // the side the camera sees: +1 = +uz side
  const sd = inW(), cen0 = [c[0], 0.7, c[2]];
  let s = "";
  // contact shadow: two soft rounded footprints
  for (const [e, op] of [[0.35, 0.3], [0.12, 0.7]]) { const q = P3(K, [B(-e, 0.004, -Wh - e), B(PR.L + e, 0.004, -Wh - e), B(PR.L + e, 0.004, Wh + e), B(-e, 0.004, Wh + e)]); if (q) s += `<path d="${pth(q)}Z" fill="#1a1030" opacity="${ns(op * 0.34)}"/>`; }
  const faces = [];
  const addF = (P, col, nr, seed, o2 = {}) => { if (vdot(nr, vsub(K.C, cen(P))) <= 0) return; const q = P3(K, P); if (!q || !onScr(q, 120)) return; faces.push([toCam(K, cen(P))[2] + (o2.bias || 0), poly(q, o2.flat ? col : R.tone(Ls, col, P, nr), { seed, w: o2.w ?? 2, over: 1.2, line: o2.line !== false })]); };
  const SEGC = { fa: bodyC, co: bodyC, hood: bodyC, roof: bodyC, boot: bodyC, cabback: bodyC, bed: "#2a2c34", scr: "#3a4658", und: "#1e1f24", arch: "#101014" };
  const pp_ = PR.pts;
  for (let i = 0; i < pp_.length; i++) {
    const a = pp_[i], b = pp_[(i + 1) % pp_.length], kseg = PR.segs[i];
    const P = [B(a[0], a[1], -Wh), B(b[0], b[1], -Wh), B(b[0], b[1], Wh), B(a[0], a[1], Wh)];
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let nr = vnorm(vcross(vsub(P[1], P[0]), vsub(P[3], P[0]))); const m3 = B(mid[0], mid[1], 0); if (vdot(nr, vsub(m3, cen0)) < 0) nr = nr.map((v) => -v);
    if (kseg === "und") continue;
    addF(P, SEGC[kseg] || bodyC, nr, 7000 + i, { w: kseg === "arch" ? 0.8 : 1.8 });
  }
  // the two side faces: the profile polygon (arches cut out), at l = +-Wh
  const sideFace = (sg) => { const P = pp_.map((p) => B(p[0], p[1], sg * Wh)), nr = vscale(uz, sg); if (vdot(nr, vsub(K.C, cen(P))) <= 0) return; const q = P3(K, P); if (!q) return; faces.push([toCam(K, B(PR.L / 2, 0.7, sg * Wh))[2] - 0.2, poly(q, R.tone(Ls, bodyC, B(PR.L / 2, 0.8, sg * Wh), nr), { seed: 7100 + sg, w: 2, over: 1.2 })]);
    // lower shade strip + blue band y 0.55-0.77 in 3 runs between the arches (+ the doors' seam lines)
    const lay = (x0, x1, y0, y1, col, extra = {}) => { const Q = [B(x0, y0, sg * (Wh + 0.004)), B(x1, y0, sg * (Wh + 0.004)), B(x1, y1, sg * (Wh + 0.004)), B(x0, y1, sg * (Wh + 0.004))]; const qq = P3(K, Q); if (qq) faces.push([toCam(K, B((x0 + x1) / 2, (y0 + y1) / 2, sg * Wh))[2] - 0.3, `<path d="${pth(qq)}Z" fill="${col}" ${extra.st || ""}/>`]); };
    const wA = PR.wheels, bandRuns = [[0.04, wA[0] - 0.38], [wA[0] + 0.38, wA[1] - 0.38], [wA[1] + 0.38, PR.L - 0.04]];
    if (!o.civil) for (const [x0, x1] of bandRuns) lay(x0, x1, 0.55, 0.77, SC.pband);
    lay(0.04, PR.L - 0.04, 0.26, 0.38, bodyD, { st: `opacity="0.55"` });
    // glass: sedan = two panes between the pillars; pickup = one cab pane
    const panes = kind === "sedan" ? [[[1.40, 1.0], [1.97, 1.40], [2.44, 1.40], [2.44, 1.0]], [[2.56, 1.0], [2.56, 1.40], [3.08, 1.40], [3.46, 1.0]]] : [[[1.65, 1.1], [2.05, 1.7], [2.9, 1.7], [2.9, 1.1]]];
    for (const pn of panes) { const Q = pn.map(([x, y]) => B(x, y, sg * (Wh + 0.006))), qq = P3(K, Q); if (qq) { faces.push([toCam(K, Q[0])[2] - 0.4, `<path d="${pth(qq)}Z" fill="#3a4658" stroke="${PAL.ink}" stroke-width="2"/>`]);
      const st = [[pn[0][0] + 0.12, pn[0][1] + 0.04], [pn[0][0] + 0.2, pn[0][1] + 0.04], [pn[1][0] * 0.5 + pn[2][0] * 0.5 + 0.0, pn[1][1] - 0.04], [pn[1][0] * 0.5 + pn[2][0] * 0.5 - 0.08, pn[1][1] - 0.04]].map(([x, y]) => B(x, y, sg * (Wh + 0.008))), sq = P3(K, st); if (sq) faces.push([toCam(K, Q[0])[2] - 0.45, `<path d="${pth(sq)}Z" fill="#9fb4d0" opacity="0.8"/>`]); } }
    // door seams
    const seam = (x) => { const l = L3(K, B(x, 0.38, sg * (Wh + 0.006)), B(x, kind === "sedan" ? 1.0 : 1.1, sg * (Wh + 0.006))); return l ? `<path d="M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}" stroke="${PAL.ink}" stroke-width="1.6" opacity="0.8"/>` : ""; };
    const sm = kind === "sedan" ? [1.38, 2.5, 3.5] : [1.45, 3.0]; for (const x of sm) { const q = seam(x); if (q) faces.push([toCam(K, B(x, 0.7, sg * Wh))[2] - 0.35, q]); }
    // wheels (r 0.31 #1e1f24, hubcap r 0.17 #c8ccd4)
    for (const wx of PR.wheels) { const mk = (r) => P3(K, Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 2 * PI; return B(wx + Math.cos(a) * r, 0.31 + Math.sin(a) * r, sg * (Wh - 0.08)); })); const tq = mk(0.31), hq = mk(0.17), hh = mk(0.06);
      if (tq) { faces.push([toCam(K, B(wx, 0.31, sg * Wh))[2] - 0.5, `<path d="${pth(tq)}Z" fill="#1e1f24" stroke="${PAL.ink}" stroke-width="2"/>` + (hq ? `<path d="${pth(hq)}Z" fill="#c8ccd4" stroke="${PAL.ink}" stroke-width="1.6"/>` : "") + (hh ? `<path d="${pth(hh)}Z" fill="#7a7e88"/>` : "")]); } }
    // open doors (2 cm slabs hinged at the front door's front edge, 65 deg)
    if (o.doors && sd === sg) { const hp = B(kind === "sedan" ? 1.4 : 1.5, 0.3, sg * Wh), ln = kind === "sedan" ? 1.08 : 1.4, a2 = 65 * PI / 180, Dv = vadd(vscale(ux, -Math.cos(a2)), vscale(uz, sg * Math.sin(a2))), th = vnorm(vcross([0, 1, 0], Dv));
      faces.push([toCam(K, vadd(hp, Dv, ln / 2))[2] - 0.6, slab(K, Ls, hp, vscale(Dv, ln), [0, 0.72, 0], vscale(th, 0.02), bodyC, 7300 + (o.i || 0), { w: 1.8 })]); }
  };
  sideFace(1); sideFace(-1);
  for (const f of o.carFigs || []) faces.push([toCam(K, f.at)[2] + (f.bias ?? 0), figSvg(K, f)]);   // item 10: a figure standing between the car's own faces (behind its open door)
  // front: black bumper, grille, 2 lamps #fff4c8; rear: bumper + red lamps
  const endFace = (xp, sgn, lampCol, grille) => { const nr = vscale(ux, sgn), ox = (v) => xp - sgn * v;
    const bq = (y0, y1, l1, col, off, w) => addF([B(ox(off), y0, -l1), B(ox(off), y0, l1), B(ox(off), y1, l1), B(ox(off), y1, -l1)], col, nr, 7500 + Math.round(y0 * 10) + Math.round(l1 * 10), { bias: -0.3, w, flat: true });
    bq(0.26, 0.5, 0.86, "#1c1c22", 0.04, 1.4); if (grille) bq(0.56, 0.8, 0.3, "#2a2c34", 0.006, 1.2);
    for (const sg2 of [-1, 1]) addF([B(ox(0.01), 0.62, sg2 * 0.55), B(ox(0.01), 0.62, sg2 * 0.85), B(ox(0.01), 0.76, sg2 * 0.85), B(ox(0.01), 0.76, sg2 * 0.55)], lampCol, nr, 7600 + sg2, { bias: -0.35, w: 1.4, flat: true }); };
  endFace(0, 1, "#fff4c8", true); endFace(PR.L, -1, "#c8302c", false);
  s += faces.sort((a, b) => b[0] - a[0]).map((f) => f[1]).join("");
  // pickup bed: dark floor + two inner walls are the "bed" strip; cargo nothing. Light bar 1.1 x 0.25 x 0.14 on the cab / saloon roof, two domes, white core when lit
  const roofX = kind === "sedan" ? 2.5 : 2.45, roofY = kind === "sedan" ? 1.45 : 1.78, barQ = (y0, y1) => [B(roofX - 0.125, y0, -0.55), B(roofX + 0.125, y0, -0.55), B(roofX + 0.125, y0, 0.55), B(roofX - 0.125, y0, 0.55)];
  if (o.civil) return s;
  { const bx0 = roofX - 0.125, bx1 = roofX + 0.125; s += slab(K, Ls, B(bx1, roofY, -0.55), vscale(ux, 0.25), [0, 0.14, 0], vscale(uz, 1.1), "#30323a", c[0] * 5 + 3, { w: 1.6 }); }
  const x = o.far ? o.far.x : swapX(t), kk = o.far ? o.far.k : 1;
  for (const [lat, isRed] of [[-0.28, true], [0.28, false]]) { const p = B(roofX, roofY + 0.12, lat), q = proj(K, p), z_ = toCam(K, p)[2]; if (!q || z_ < 0.4) continue; const lit = isRed ? 1 - x : x, col = isRed ? SC.pred : SC.pblue, r = 0.22 * K.f3 / z_;
    s += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(r * 0.8)}" ry="${n(r * 0.5)}" fill="${mix("#6a6a74", col, 0.35 + 0.65 * lit * kk)}" stroke="${PAL.ink}" stroke-width="1.5"/>`;
    if (lit * kk > 0.3) s += `<ellipse cx="${n(q[0])}" cy="${n(q[1] - r * 0.05)}" rx="${n(r * 0.28)}" ry="${n(r * 0.16)}" fill="#ffffff" opacity="${n(0.9 * lit * kk)}"/>` + pool(q[0], q[1], r * 3.2, r * 2.8, col, 0.5 * lit * kk, "screen"); }
  return s;
}
// the final layout (checked by a gap script: no two footprints or the negotiator table closer than 0.6 m; yaw 0 = nose toward the bank door, +-30 / +-60 = nose to the door on the arc, 90 = parked along the kerb). [x, z, yaw deg, kind]
const CAR_LAY = [[0, -9.0, 0, "sedan"], [4.4, -8.3, -30, "sedan"], [-3.5, -6.4, 30, "sedan"], [8.9, -5.5, -60, "sedan"], [-9.0, -5.5, 60, "sedan"], [9.8, -10.0, 90, "sedan"], [-9.0, -9.9, 90, "sedan"], [-14.4, -9.8, 90, "pickup"], [15.4, -9.6, 90, "pickup"], [-14.2, -5.6, 60, "sedan"]];
const van = (K, Ls, c, col, seed, o = {}) => { const L = o.L || 2.7, Wd = o.W || 1.0; let s = shadowRect(K, c[0] - L, c[0] + L, c[2] - Wd - 0.15, c[2] + Wd + 0.15, 0.25);
  s += bx(K, Ls, [c[0] - L, 0.3, c[2] - Wd], [c[0] + L, 2.0, c[2] + Wd], col, seed, { w: 2 });
  s += bx(K, Ls, [c[0] + L * 0.55, 1.0, c[2] - Wd - 0.01], [c[0] + L * 0.98, 1.7, c[2] + Wd + 0.01], "#4e5a6e", seed + 3, { w: 1.4 });
  if (o.band) s += bx(K, Ls, [c[0] - L, 0.9, c[2] - Wd - 0.02], [c[0] + L * 0.5, 1.1, c[2] + Wd + 0.02], o.band, seed + 4, { w: 1 });
  return s; };
// item 11: car i drives in on a quadratic arc from off frame (about 20 m along the street) to its CAR_LAY spot, `dur` 0.6 s, braking (ease-out), nose dips 2 deg at its peak (u 0.6).
// arrive = [{ i, at, dur 0.6, from +1|-1 }]: hidden before `at`, parked (doors as in the layout) after at + dur. Returns { x, z, ang, pitch, done } or null.
function carArrival(i, t, a) {
  const [ex, ez, yw] = CAR_LAY[i], dur = a.dur ?? 0.6, u0 = (t - a.at) / dur; if (u0 < 0) return null;
  const h = [Math.sin(yw * PI / 180), Math.cos(yw * PI / 180)], u = clamp(u0), sp = 1 - (1 - u) * (1 - u);   // quadratic ease-out: starts fast, brakes into the spot
  let S_, C_; const sx = a.from ?? (Math.abs(h[0]) > 0.15 ? (h[0] > 0 ? 1 : -1) : (ex >= 0 ? -1 : 1));
  if (Math.abs(h[1]) > 0.3) { S_ = [ex - sx * 20, ez - 3.4]; const k = (S_[1] - ez) / h[1]; C_ = [ex + h[0] * k, S_[1]]; }
  else { S_ = [ex - sx * 22, ez - 1.6]; C_ = [ex - sx * 8, ez]; }
  const E_ = [ex, ez], b = (v) => [0, 1].map((d) => (1 - v) * (1 - v) * S_[d] + 2 * (1 - v) * v * C_[d] + v * v * E_[d]), P_ = b(sp);
  const dv = [0, 1].map((d) => 2 * (1 - sp) * (C_[d] - S_[d]) + 2 * sp * (E_[d] - C_[d])), ang = Math.atan2(dv[1], dv[0]);
  const endAng = Math.atan2(Math.cos(yw * PI / 180), Math.sin(yw * PI / 180));
  return { x: P_[0], z: P_[1], ang: u >= 1 ? endAng : ang, pitch: u >= 1 ? 0 : 2 * Math.sin(PI * clamp((u - 0.2) / 0.8)), done: u >= 1 };
}
// the street (S2). inside = the camera stands in the hall (skip the bank facade and the near sidewalk shadow)
export function street(K, t, o = {}) {
  const mode = o.mode || "NOON_OUT", Ls = [Lt(mode, [-26, 34, -12], { R: 70, k: 1.4, amb: LIGHT[mode].amb })], out = []; let s = "";
  s += skyFill(K, mode === "NOON" ? "NOON_OUT" : mode, t);
  const hy = horizonY(K);
  // the opposite building (3 storeys, flat roof 9.6, parapet 10.5), cream-ochre
  const OB = [[-40, 0, -14], [40, 0, -14], [40, 10.5, -14], [-40, 10.5, -14]];
  s += softPlane(K, Ls, OB, [0, 0, 1], SC.ochre, 31, { w: 2.4 });
  { const S = [], win = []; for (let fl = 0; fl < 3; fl++) for (let x = -39; x < 39; x += 3.1) { if (fl === 0 && Math.abs(x) < 1.6) continue; const y0 = 0.9 + fl * 3.1; if (y0 > 7.5 && fl === 3) continue; win.push([[x, y0, -13.99], [x + 1.3, y0, -13.99], [x + 1.3, y0 + 1.7, -13.99], [x, y0 + 1.7, -13.99]]); }
    for (const w of win) { const lit = h2(w[0][0] * 3, w[0][1], 5) < 0.12 && mode !== "NOON_OUT"; s += pg(K, w, lit ? "#ffd890" : mode === "NOON_OUT" ? "#6a7a98" : "#3a4672"); S.push([w[0], w[1]], [w[1], w[2]], [w[2], w[3]], [w[3], w[0]]); }
    s += segs3(K, S, PAL.ink, 0.012, 0.85, 2.4);
    s += segs3(K, [[[-40, 9.6, -13.99], [40, 9.6, -13.99]], [[-40, 3.3, -13.99], [40, 3.3, -13.99]], [[-40, 6.4, -13.99], [40, 6.4, -13.99]]], mix(SC.ochre, "#6a5030", 0.5), 0.05, 0.7); }
  // balconies + the cat that watches the police
  for (const bxn of [-8, 2.5, 11]) s += bx(K, Ls, [bxn - 0.8, 3.2, -14.9], [bxn + 0.8, 3.3, -13.9], "#7a7a84", 5000 + bxn, { w: 1.6 }) + segs3(K, [[[bxn - 0.8, 4.2, -14.9], [bxn + 0.8, 4.2, -14.9]], [[bxn - 0.8, 3.3, -14.9], [bxn - 0.8, 4.2, -14.9]], [[bxn + 0.8, 3.3, -14.9], [bxn + 0.8, 4.2, -14.9]]], "#3a3a44", 0.03, 1, 3);
  { const q = proj(K, [2.7, 3.3, -14.4]), z_ = toCam(K, [2.7, 3.3, -14.4])[2]; if (q && z_ > 1) { const r = 0.14 * K.f3 / z_; s += shape(ell(q[0], q[1] - r * 1.0, r * 0.8, r * 1.1, 10), "#d8a060", { seed: 7, w: 1.6 }) + shape(ell(q[0] - r * 0.1, q[1] - r * 2.3, r * 0.55, r * 0.5, 10), "#d8a060", { seed: 8, w: 1.6 }) + `<path d="M${n(q[0] - r * 0.55)},${n(q[1] - r * 2.65)}l${n(r * 0.2)},${n(-r * 0.45)}l${n(r * 0.3)},${n(r * 0.35)}M${n(q[0] + r * 0.2)},${n(q[1] - r * 2.65)}l${n(r * 0.2)},${n(-r * 0.45)}l${n(r * 0.25)},${n(r * 0.4)}" fill="#d8a060" stroke="${PAL.ink}" stroke-width="1.6"/>`; } }
  // rooftop: water tank on a brick plinth, antenna, dish, clothesline with two swinging white sheets
  s += bx(K, Ls, [-2.4, 9.6, -16.6], [0.4, 10.2, -15.4], SC.brick, 5101, { w: 1.8 }) + cyl(K, Ls, [-1, 0, -16], 1.0, 10.2, 12.2, "#2e2e36", 5102, { w: 2.2, shade: true, capCol: "#46464e" });
  s += ink3(K, [[3.5, 10.5, -15.5], [3.5, 13.0, -15.5]], { w: 3.4 }) + ink3(K, [[2.6, 12.2, -15.5], [4.4, 12.2, -15.5]], { w: 3 }) + ink3(K, [[2.9, 11.5, -15.5], [4.1, 11.5, -15.5]], { w: 3 }) + cyl(K, Ls, [7.5, 0, -15.5], 0.5, 10.5, 10.8, "#cfd0cc", 5103, { w: 2 });
  const cl = [[-8, 12.1, -15.2], [-3, 11.7, -15.2]]; s += ink3(K, [cl[0], [-5.5, 11.55, -15.2], cl[1]], { w: 1.8 });
  for (let i = 0; i < 2; i++) { const x = -7 + i * 2.6, sw = Math.sin(t * 1.3 + i * 1.9) * 0.18; s += pg(K, [[x, 11.8, -15.2], [x + 1.1, 11.75, -15.2], [x + 1.1 + sw, 10.5, -15.1], [x + sw * 1.1, 10.5, -15.1]], "#fbfbf6", `stroke="${PAL.ink}" stroke-width="1.6"`); }
  // street trees (opposite side behind the cars, drawn before the ground so the crowns meet over it)
  const T = [[-6, -13.2], [2, -13.2], [10, -13.2]]; for (const [x, z] of T) s += tipa(K, Ls, x, z, 6000 + x, t);
  // ground
  s += softPlane(K, Ls, [[-60, 0, -14], [60, 0, -14], [60, -0.0, -11], [-60, 0, -11]], [0, 1, 0], SC.baldosa, 41, { w: 0 });
  s += baldosa(K, Ls, -24, 24, -14, -11, 0, 42);
  const ASPH = [[-80, 0, -11], [80, 0, -11], [80, 0, -3], [-80, 0, -3]];
  s += softPlane(K, Ls, ASPH, [0, 1, 0], SC.asphalt, 43, { w: 0 });
  for (let i = 0; i < 9; i++) { const x = -14 + h2(i, 1, 44) * 28, z = -4 - h2(i, 2, 44) * 6; s += pg(K, circ3([x, 0.003, z], [1, 0, 0], [0, 0, 1], 0.5 + h2(i, 3, 44), 9, 0.3 + 0.2 * h2(i, 4, 44)), "#43454e", `opacity="0.7"`); }
  s += segs3(K, [[[-60, 0.004, -7.0], [60, 0.004, -7.0]]], "#d8d4c0", 0.12, 0.35, 5);
  s += bx(K, Ls, [-60, 0, -3.15], [60, 0.15, -3.0], "#9a9a98", 4401, { w: 1.6 });   // the granite kerb
  s += baldosa(K, Ls, -24, 24, -3, o.inside ? 0 : 0.01, 0, 45);
  // leaf dapple on the ground (NOON_OUT): light patches on a shadow
  if (mode === "NOON_OUT") { for (let i = 0; i < 90; i++) { const x = -16 + h2(i, 1, 46) * 32, z = -2.8 - h2(i, 2, 46) * 8.5; s += pg(K, circ3([x, 0.004, z], [1, 0, 0], [0, 0, 1], 0.35 + 0.5 * h2(i, 3, 46), 8, 0.25 + 0.3 * h2(i, 4, 46)), i % 3 ? "#6a7aa0" : "#fff2c8", `opacity="${i % 3 ? 0.22 : 0.4}"`); } }
  // blossoms on the pavement and gutters
  { const P = []; for (let i = 0; i < 60; i++) P.push([-14 + h2(i, 1, 47) * 28, 0.006, -(h2(i, 2, 47) * 13.5)]); s += dotsAt(K, P, 0.05, SC.tipa, 0.95); }
  // the bank facade (street side), unless the camera is inside it
  if (!o.inside) s += facade(K, Ls, t, mode, o);
  // street trees on the bank side
  for (const [x, z] of [[-9, -2.4], [8, -2.4]]) s += tipa(K, Ls, x, z, 6100 + x, t, { n: 10 });
  // the police cars (final layout), vans, tape, the crowd, the negotiator table
  const nc = o.cars ?? 10; const bin_ = bin(K);
  for (let i = 0; i < 10; i++) { const [x, z, yw, kind] = CAR_LAY[i], arr = (o.arrive || []).find((a) => a.i === i);
    if (!arr && i >= nc) continue;   // an arriving car is drawn from its own time on, whatever o.cars says
    const pose = arr ? carArrival(i, t, arr) : null; if (arr && !pose) continue;
    const cf = figsFor(o.figs, "car", i), ps = pose || { x, z, ang: Math.atan2(Math.cos(yw * PI / 180), Math.sin(yw * PI / 180)), pitch: 0, done: true };
    bin_.add([ps.x, 0, ps.z], policeCar(K, Ls, [ps.x, 0, ps.z], ps.ang, t, { far: i ? farCar(t, i) : null, doors: ps.done && i < 6 && i % 2 === 0, kind, i, pitch: ps.pitch, carFigs: cf }), 0); }
  if (nc >= 3) { bin_.add([22, 0, -9], van(K, Ls, [22, 0, -9], "#24407a", 6201, { L: 2.7, W: 1.0 })); bin_.add([-21, 0, -9], van(K, Ls, [-21, 0, -9], "#f2f2ee", 6202, { L: 2.9, W: 1.1, band: "#e8903a" })); bin_.add([-27, 0, -9.6], van(K, Ls, [-27, 0, -9.6], "#f2f2ee", 6203, { L: 2.7, W: 1.1 }) + cyl(K, Ls, [-27, 0, -9.6], 0.05, 2.0, 4.6, "#3a3a44", 6204, { w: 1.6 })); }
  if (o.table !== false) { const tb = [-5.5, 0, -9.5]; bin_.add(tb, bx(K, Ls, [-6.0, 0.72, -9.9], [-5.0, 0.77, -9.1], "#9a6a40", 6301, { w: 1.6 }) + segs3(K, [[[-6, 0, -9.9], [-6, 0.72, -9.9]], [[-5, 0, -9.9], [-5, 0.72, -9.9]], [[-6, 0, -9.1], [-6, 0.72, -9.1]], [[-5, 0, -9.1], [-5, 0.72, -9.1]]], "#4a3a2a", 0.04, 1, 3) + bx(K, Ls, [-5.9, 0.77, -9.6], [-5.65, 0.9, -9.3], SC.field, 6302, { w: 1.4 }) + cyl(K, Ls, [-5.25, 0, -9.7], 0.045, 0.77, 0.98, "#9aa0a6", 6303, { w: 1.4 }) + bx(K, Ls, [-5.45, 0.77, -9.35], [-5.2, 0.775, -9.1], "#f4efe0", 6304, { w: 1, line: false }));
    const cab = [[-5.7, 0.8, -9.5], [-5.2, 0.004, -9.0], [-4.2, 0.004, -8.4], [-3.2, 0.004, -7.7], [-2.0, 0.004, -6.4], [-1.4, 0.004, -5.2], [-0.6, 0.004, -4.0], [0, 0.004, -3.1], [0.3, 0.004, -1.5], [0.4, 0.004, 0]].map((p, i) => [p[0] + (i && i < 9 ? 0.22 * Math.sin(i * 2.1) : 0), p[1], p[2] + (i && i < 9 ? 0.2 * Math.cos(i * 1.7) : 0)]);
    bin_.put(toCam(K, [-5.5, 0, -9.5])[2] + 0.2, ink3(K, cab, { w: 3.2, col: "#1a1a20" })); }
  if (o.tape !== false) for (const sx of [-30, 30]) { const A = [sx, 1.0, -3.2], B = [sx, 1.0, -10.8]; let st = ""; for (let i = 0; i < 16; i++) { const a = lerp3(A, B, i / 16), b = lerp3(A, B, (i + 1) / 16); st += pg(K, [[a[0], 0.94, a[2]], [b[0], 0.94, b[2]], [b[0], 1.06, b[2]], [a[0], 1.06, a[2]]], i % 2 ? "#f4f4f0" : "#2a5ae0"); } bin_.put(toCam(K, [sx, 1, -7])[2], st);
    let cr = ""; for (let i = 0; i < 16; i++) { const z = -3.6 - i * 0.45, x = sx + Math.sign(sx) * (0.7 + 0.5 * h2(i, 1, 48)), hh = 1.55 + 0.25 * h2(i, 2, 48), q = proj(K, [x, hh, z]), q0 = proj(K, [x, 0.9, z]), zz = toCam(K, [x, 1, z])[2]; if (!q || zz < 0.6) continue; const r = 0.13 * K.f3 / zz; const col = ["#5a5a68", "#6a5a58", "#4e5a68", "#6a6a58"][i % 4]; cr += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(r)}" ry="${n(r * 1.15)}" fill="${col}"/><path d="M${n(q[0] - r * 1.7)},${n(q0[1] + r * 5)}Q${n(q[0] - r * 1.4)},${n(q[1] + r * 1.4)} ${n(q[0])},${n(q[1] + r * 1.3)}Q${n(q[0] + r * 1.4)},${n(q[1] + r * 1.4)} ${n(q[0] + r * 1.7)},${n(q0[1] + r * 5)}Z" fill="${col}"/>`; } bin_.put(toCam(K, [sx, 1, -7])[2] - 0.5, cr); }
  // the BA trash basket on its pole at the kerb
  bin_.add([-2.6, 0, -2.9], cyl(K, Ls, [-2.6, 0, -2.9], 0.03, 0, 1.0, "#3a3a44", 6401, { w: 1.4, cap: false }) + cyl(K, Ls, [-2.6, 0, -2.9], 0.2, 1.0, 1.35, "#2a5a8a", 6402, { w: 1.8, r1: 0.25 }));
  // the roof parapet of the opposite building as a depth item: figures behind it (z < -14.1) are cut by its wall, in front of it they stand over it
  if (o.parapet ?? (o.figs || []).some((f) => f.car == null && f.at[2] < -14.1)) bin_.put(toCam(K, [0, 10, -14.1])[2], bx(K, Ls, [-40, 9.6, -14.35], [40, 10.5, -14.0], mix(SC.ochre, "#6a5030", 0.25), 6510, { w: 2.2 }));
  putFigs(K, bin_, o.figs); s += bin_.out();
  // falling blossoms / leaves (4-6 at any time), heat shimmer
  { let f = ""; for (let i = 0; i < 6; i++) { const u = ((t * 0.12 + h2(i, 1, 49)) % 1), p = [-8 + h2(i, 2, 49) * 16 + 0.5 * Math.sin(t * 1.4 + i * 2), 6.5 - u * 6.3, -3 - h2(i, 3, 49) * 6], c = toCam(K, p); if (c[2] < 0.6) continue; const q = scrK(K, c), r = clamp(0.07 * K.f3 / c[2], 2, 14); f += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(r)}" ry="${n(r * 0.6)}" fill="${i % 2 ? SC.tipa : SC.leaf}" transform="rotate(${n(t * 90 + i * 40)} ${n(q[0])} ${n(q[1])})"/>`; } s += f; }
  if (mode === "NOON_OUT" && !o.inside) { let hz = ""; const q0 = proj(K, [0, 0.4, -9]); if (q0) for (let i = 0; i < 5; i++) hz += `<path d="M0,${n(q0[1] + i * 18)}${Array.from({ length: 12 }, (_, k) => `Q${n(k * 90 + 45)},${n(q0[1] + i * 18 + 5 * Math.sin(t * 2.2 + k + i))} ${n(k * 90 + 90)},${n(q0[1] + i * 18)}`).join("")}" fill="none" stroke="#fffbe6" stroke-width="3" opacity="0.14"/>`; s += hz; }
  if (!o.inside && LIGHT[mode]) s += gradeFrame(K, mode, Ls, { noLights: true, lift: o.lift ?? 0, amt: o.gamt });
  return s;
}
// the bank facade seen from the street: upper floor, fascia, glass front (+ a dim hall behind the tint), ATM, side door, AC drip
function facade(K, Ls, t, mode, o) {
  let s = "";
  s += softPlane(K, Ls, [[-12, 0, 0.02], [12, 0, 0.02], [12, 7.2, 0.02], [-12, 7.2, 0.02]].map((p) => p), [0, 0, -1], SC.render, 51, { w: 2.4 });
  // the hall seen through the bronze glass: a warm dim interior band + the ceiling glow
  s += pg(K, [[-6, 0.25, 0.04], [6, 0.25, 0.04], [6, 3.4, 0.04], [-6, 3.4, 0.04]], mode === "DUSK" ? "#3a3e58" : "#9a8e78");
  for (const cx of [-3, 0, 3]) s += pg(K, [[cx - 0.6, 3.3, 0.05], [cx + 0.6, 3.3, 0.05], [cx + 0.6, 3.0, 0.05], [cx - 0.6, 3.0, 0.05]], "#f4f8ff", `opacity="0.7"`);
  s += pg(K, [[-5.4, 0.25, 0.05], [2.6, 0.25, 0.05], [2.6, 1.1, 0.05], [-5.4, 1.1, 0.05]], "#6a4a38", `opacity="0.75"`);
  s += glassFront(K, Ls, t, { ...o, mode, from: "street" });
  // fascia, upper windows with blinds, AC unit, parapet
  s += pg(K, [[-12, 3.4, -0.02], [12, 3.4, -0.02], [12, 4.0, -0.02], [-12, 4.0, -0.02]], SC.fascia, `stroke="${PAL.ink}" stroke-width="2"`);
  for (const wx of [-4.5, 0, 4.5]) { const w = [[wx - 1.1, 4.6, -0.02], [wx + 1.1, 4.6, -0.02], [wx + 1.1, 6.4, -0.02], [wx - 1.1, 6.4, -0.02]]; s += pg(K, w, mode === "DUSK" ? "#4a5a86" : "#7a8aa8", `stroke="${PAL.ink}" stroke-width="2.4"`); const S = []; for (let y = 4.7; y < 6.35; y += 0.12) S.push([[wx - 1.05, y, -0.03], [wx + 1.05, y, -0.03]]); s += segs3(K, S, "#d8d2c0", 0.05, 0.9, 3) + segs3(K, [[[wx, 4.6, -0.03], [wx, 6.4, -0.03]]], PAL.ink, 0.02, 0.9, 2.4); }
  s += pg(K, [[-12, 7.0, -0.02], [12, 7.0, -0.02], [12, 7.5, -0.02], [-12, 7.5, -0.02]], mix(SC.render, "#8a7a5a", 0.35), `stroke="${PAL.ink}" stroke-width="2"`);
  s += pg(K, [[-5.8, 4.2, -0.02], [-4.6, 4.2, -0.02], [-4.6, 5.0, -0.02], [-5.8, 5.0, -0.02]].map(([a, b, c]) => [a + 9.6, b + 1.4, c]), "#dcdee0", `stroke="${PAL.ink}" stroke-width="2"`);
  { const u = (t / 1.6) % 1, q = proj(K, [4.4, 5.5 - u * 1.1, -0.04]); if (q) s += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="2.5" ry="${n(4 + u * 3)}" fill="#cfe4f0" opacity="${n(1 - u * 0.5)}"/>`; }
  // blank stainless ATM recess (x -5.2) and the steel side door at x 7.4
  s += pg(K, [[-5.5, 0.9, -0.03], [-4.9, 0.9, -0.03], [-4.9, 2.0, -0.03], [-5.5, 2.0, -0.03]], "#b8bcc2", `stroke="${PAL.ink}" stroke-width="2.4"`) + pg(K, [[-5.4, 1.3, -0.04], [-5.0, 1.3, -0.04], [-5.0, 1.7, -0.04], [-5.4, 1.7, -0.04]], "#4a5a66", `stroke="${PAL.ink}" stroke-width="1.6"`);
  s += pg(K, [[7.0, 0, -0.03], [7.8, 0, -0.03], [7.8, 2.2, -0.03], [7.0, 2.2, -0.03]], "#8a909a", `stroke="${PAL.ink}" stroke-width="2.4"`) + dotsAt(K, [[7.65, 1.0, -0.05]], 0.03, SC.brass);
  return s;
}

// ================================================================ S1 BANK HALL (shots 1, 2, 5-9, 12A, 13, 15, 19A, 21, 22, 23B, 25-27)
// glass front on z 0 (x -6..6), back wall z 10, ceiling y 3.6. Looking -z = toward the street.
const MULL = [-6, -4, -2, -0.9, 0.9, 2, 4, 6];
// the two vertical-blind stacks (x 2..6, half drawn): vanes 9 cm, each swaying +-6 deg (seeded phase, 0.3 Hz)
function blinds(K, t, z = 0.14, col = "#d8d2c0", op = 1) {
  let a = "", b = "", e = "";
  for (let i = 0; i < 44; i++) {
    const x = 2.04 + i * 0.09, drawn = x < 4.1; if (!drawn && x < 5.7) continue; const a_ = (Math.sin(t * PI * 2 * 0.3 + h2(i, 1, 12) * 6.3) * 6 + (drawn ? 0 : 3)) * PI / 180, dx = 0.045 * Math.cos(a_), dz = 0.045 * Math.sin(a_);
    const q = P3(K, [[x - dx, 2.55, z - dz], [x + dx, 2.55, z + dz], [x + dx, 0.32 + (drawn ? 0 : 0.5), z + dz], [x - dx, 0.32 + (drawn ? 0 : 0.5), z - dz]]); if (!q) continue;
    const d = `M${q.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}Z`; if (Math.sin(a_) > 0) a += d; else b += d; e += `M${n(q[0][0])},${n(q[0][1])}L${n(q[3][0])},${n(q[3][1])}`; }
  return `<g opacity="${op}"><path d="${a}" fill="${col}"/><path d="${b}" fill="${mix(col, "#8a846f", 0.5)}"/><path d="${e}" fill="none" stroke="${PAL.ink}" stroke-width="1.1" opacity="0.7"/></g>`;
}
// the aluminium glass front + the bronze tint film (the open door has none), frame, door, push bars, frosted dots, smudge
function glassFront(K, Ls, t, o = {}) {
  const door = o.door || 0, street = o.from === "street", a = door * 78 * PI / 180, PB = o.pushCol || SC.brass; let s = "";
  const bays = [[-6, -4], [-4, -2], [-2, -0.9], [0.9, 2], [2, 4], [4, 6]];
  // blinds sit inside the glass: the hall side sees them over the tint, the street side through it
  if (!street) { s += blinds(K, t); }
  // tint film over the street (hall view) / over the hall (street view): mix(view, #5e554a, 0.45)
  for (const [x0, x1] of bays) s += pg(K, [[x0, 0.25, 0], [x1, 0.25, 0], [x1, 3.6, 0], [x0, 3.6, 0]], SC.bronze, `opacity="0.45"`);
  s += pg(K, [[-0.9, 2.4, 0], [0.9, 2.4, 0], [0.9, 3.6, 0], [-0.9, 3.6, 0]], SC.bronze, `opacity="0.45"`);
  if (door < 0.05) s += pg(K, [[-0.9, 0.25, 0], [0.9, 0.25, 0], [0.9, 2.4, 0], [-0.9, 2.4, 0]], SC.bronze, `opacity="0.45"`);
  else { // the doorway is clear: the white-hot street, the left leaf (x -0.9..0) stays shut, the right leaf swings out
    s += pg(K, [[0, 0.25, 0], [0.9, 0.25, 0], [0.9, 2.4, 0], [0, 2.4, 0]], "#fffdf0", `opacity="${n(0.5 * ramp(door, 0.05, 0.5))}" style="mix-blend-mode:screen"`);
    s += pg(K, [[-0.9, 0.25, 0], [0, 0.25, 0], [0, 2.4, 0], [-0.9, 2.4, 0]], SC.bronze, `opacity="0.45"`);
    const hinge = [0.9, 0, 0], U = [-Math.cos(a), 0, -Math.sin(a)];
    s += slab(K, Ls, vadd(hinge, [0, 0.1, 0]), vscale(U, 0.9), [0, 2.3, 0], vscale(vnorm(vcross([0, 1, 0], U)), 0.05), SC.alu, 8801, { w: 2, cols: [SC.alu, SC.aluD, SC.alu, SC.alu, SC.alu, SC.alu] });
    s += pg(K, [vadd(hinge, vscale(U, 0.08)), vadd(hinge, vscale(U, 0.82)), vadd(vadd(hinge, vscale(U, 0.82)), [0, 2.2, 0]), vadd(vadd(hinge, vscale(U, 0.08)), [0, 2.2, 0])].map((p) => [p[0], p[1] + 0.15, p[2]]), "#a8b0b4", `opacity="0.3"`); }
  // frosted dot band y 1.35-1.50 (dots 2 cm, pitch 4 cm, white 50 %)
  s += pg(K, [[-6, 1.35, 0], [6, 1.35, 0], [6, 1.50, 0], [-6, 1.50, 0]], "#ffffff", `opacity="0.16"`);
  { const pxP = pxAt(K, [0, 1.4, 0]) * 0.04; if (pxP > 3.2) { const D = []; for (const x0 of [-6, 0.9]) { const x1 = x0 < 0 ? -0.9 : 6; for (let x = x0 + 0.02; x < x1; x += 0.04) for (const y of [1.37, 1.41, 1.45, 1.49]) { const c = toCam(K, [x, y, 0]); if (c[2] < 0.3) continue; const q = scrK(K, c); if (q[0] > -10 && q[0] < 1090 && q[1] > -10 && q[1] < 1930) D.push([x, y, 0]); } } s += dotsAt(K, D, 0.01, "#ffffff", 0.5); } }
  // frame: mullions 8 cm, transom y 2.6 (6 cm bar, shade side), kick plate 0.25 m, door posts
  const bar = (x0, x1, y0, y1, col, sd) => pgi(K, [[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], col, { seed: sd, w: 2 });
  for (const x of MULL) s += bar(x - 0.04, x + 0.04, 0.25, 3.6, SC.alu, 8810 + x * 10);
  s += bar(-6, 6, 2.57, 2.63, SC.alu, 8830) + bar(-6, 6, 0, 0.25, SC.aluD, 8831) + bar(-0.9, 0.9, 2.37, 2.43, SC.alu, 8832) + bar(-6, 6, 3.56, 3.6, SC.aluD, 8833);
  if (door < 0.05) { s += bar(-0.03, 0.03, 0.25, 2.4, SC.alu, 8834); for (const sg of [-1, 1]) s += pgi(K, [[sg * 0.12, 0.55, 0.04], [sg * 0.16, 0.55, 0.04], [sg * 0.16, 1.75, 0.04], [sg * 0.12, 1.75, 0.04]], PB, { seed: 8840 + sg, w: 1.8 }); }
  else s += pgi(K, [[-0.03, 0.55, 0.04], [-0.07, 0.55, 0.04], [-0.07, 1.75, 0.04], [-0.03, 1.75, 0.04]], PB, { seed: 8841, w: 1.8 });
  // the fingerprint smudge on the door glass at push-bar height
  s += pg(K, circ3([-0.45, 1.25, 0.002], [1, 0, 0], [0, 1, 0], 0.07, 10, 0.05), "#ffffff", `opacity="0.28"`);
  if (street) s += blinds(K, t, -0.02, "#d8d2c0", 0.5);
  return s;
}

// the six cool ceiling panels, the 0.6 m grid, two fans
const PANELS = [-3, 0, 3].flatMap((x) => [2.5, 7.5].map((z) => [x, z]));
function ceilingHall(K, Ls, t, o) {
  let s = softPlane(K, Ls, [[-6, 3.6, 0], [6, 3.6, 0], [6, 3.6, 10], [-6, 3.6, 10]], [0, -1, 0], "#eef0ee", 21, { w: 0 }); const S = [];
  for (let x = -6; x <= 6.01; x += 0.6) S.push([[x, 3.598, 0], [x, 3.598, 10]]); for (let z = 0; z <= 10.01; z += 0.6) S.push([[-6, 3.598, z], [6, 3.598, z]]);
  s += segs3(K, S, "#c8ccd0", 0.008, 0.9, 1.8);
  const on = !o.panelsOff;
  for (const [x, z] of PANELS) s += pgi(K, [[x - 0.6, 3.59, z - 0.3], [x + 0.6, 3.59, z - 0.3], [x + 0.6, 3.59, z + 0.3], [x - 0.6, 3.59, z + 0.3]], on ? "#f4f8ff" : "#aab2bc", { seed: 2200 + x * 3 + z, w: 2.2 });
  if (on) for (const [x, z] of PANELS) { const q = proj(K, [x, 3.55, z]), c = toCam(K, [x, 3.55, z]); if (q && c[2] > 0.4) s += pool(q[0], q[1], clamp(1.0 * K.f3 / c[2], 30, 500), clamp(0.5 * K.f3 / c[2], 15, 300), "#f4f8ff", 0.35); }
  if (o.fans !== 0) for (const fx of [-2.6, 2.6]) s += fanAt(K, Ls, [fx, 3.25, 3.8], t);
  return s;
}
const fanBlades = (c, t, r0 = 0.14, r1 = 0.65, hw = 0.075) => { const th = t * 0.55 * 2 * PI; return [0, 1, 2, 3].map((k) => { const a = th + k * PI / 2, u = [Math.cos(a), 0, Math.sin(a)], v = [-Math.sin(a), 0, Math.cos(a)]; return [vadd(vadd(c, u, r0), v, -hw * 0.7), vadd(vadd(c, u, r1), v, -hw), vadd(vadd(c, u, r1), v, hw), vadd(vadd(c, u, r0), v, hw * 0.7)]; }); };
function fanAt(K, Ls, c, t) {
  let s = ink3(K, [[c[0], 3.6, c[2]], [c[0], c[1] + 0.1, c[2]]], { w: 3.4, col: "#7a6020" });
  for (const P of fanBlades([c[0], c[1] - 0.02, c[2]], t)) s += pgi(K, P, R.tone(Ls, SC.walnut, P, [0, -1, 0]), { seed: 2300 + Math.round(P[1][0] * 10), w: 1.8 });
  return s + cyl(K, Ls, c, 0.11, c[1] - 0.06, c[1] + 0.08, SC.brass, 2301, { w: 2 });
}
function fanShadows(K, t) { let s = ""; for (const fx of [-2.6, 2.6]) for (const P of fanBlades([fx + 0.15, 0.004, 3.65], t, 0.14, 0.65, 0.075)) s += pg(K, P, "#1a1030", `opacity="0.10"`); return s; }
// the marble floor: cream checker 0.6 m, green border band 0.30 m, veins, the floor reflection added by the bin
// a low camera (y < 0.4) loses the floor under the near-clip plane: fill the strip below the polygon's lowest edge with the floor's own tone (flat floor was item 12's "flat cream")
function floorBelow(K, Ls, quad, col) {
  const q = P3(K, quad); if (!q) return ""; const yMax = Math.max(...q.map((p) => p[1])); if (yMax > 1915) return "";
  return `<rect x="-20" y="${n(yMax - 3)}" width="1120" height="${n(1940 - yMax)}" fill="${R.tone(Ls, col, [K.C[0], 0, K.C[2]], [0, 1, 0])}"/>`;
}
// floor-only clip at 5 cm (the shared P3 clips at the 25 cm near plane, which loses the whole lower third of a shoe-level shot)
const NZ = 0.05;
const pgN = (K, pts, fill, extra = "") => { const q = clipN(K, pts); return q ? `<path d="${pth(q)}Z" fill="${fill}" ${extra}/>` : ""; };
function clipN(K, pts) { const c = pts.map((p) => toCam(K, p)), out = []; for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length], ai = a[2] >= NZ, bi = b[2] >= NZ; if (ai) out.push(a); if (ai !== bi) { const u = (NZ - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, NZ]); } } return out.length < 3 ? null : out.map((q) => scrK(K, q)); }
function lineN(K, a, b) { let p = toCam(K, a), q = toCam(K, b); if (p[2] < NZ && q[2] < NZ) return null; if (p[2] < NZ) [p, q] = [q, p]; if (q[2] < NZ) { const u = (NZ - p[2]) / (q[2] - p[2]); q = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, NZ]; } return [scrK(K, p), scrK(K, q)]; }
function marble(K, Ls, mode, o = {}) {
  // item 12 (Fable): creams #ebe3d3 / #d6ccb6, joints 4 px #b0a48c (6 px in the two nearest rows), veins on every 3rd tile, a ceiling-panel reflection (#fffaf0 ellipse at 0.25), the green border band
  const CD = "#d6ccb6";
  let s = floorBelow(K, Ls, [[-6, 0, 0], [6, 0, 0], [6, 0, 10], [-6, 0, 10]], SC.cream) + softPlane(K, Ls, [[-6, 0, 0], [6, 0, 0], [6, 0, 10], [-6, 0, 10]], [0, 1, 0], SC.cream, 11, { w: 0 }), dk = "", vn = "";
  for (let i = 0; i < 20; i++) for (let j = 0; j < 17; j++) {
    const x0 = -6 + i * 0.6, z0 = j * 0.6, z1 = Math.min(10, z0 + 0.6), x1 = x0 + 0.6, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, c = toCam(K, [mx, 0, mz]); if (c[2] < 0.02 && toCam(K, [x1, 0, z1])[2] < 0.02 && toCam(K, [x0, 0, z0])[2] < 0.02) continue;
    if ((i + j) % 2) { const q = clipN(K, [[x0, 0.001, z0], [x1, 0.001, z0], [x1, 0.001, z1], [x0, 0.001, z1]]); if (q) dk += `M${q.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}Z`; }
    if ((i * 2 + j) % 3 === 0) { const a = [x0 + 0.08 + 0.4 * h2(i, j, 6), 0.002, z0 + 0.04], b = [x0 + 0.1 + 0.4 * h2(i, j, 7), 0.002, z0 + 0.3], e = [x0 + 0.1 + 0.4 * h2(i, j, 8), 0.002, z1 - 0.04], l1 = lineN(K, a, b), l2 = lineN(K, b, e); if (l1 && l2) vn += `M${n(l1[0][0])},${n(l1[0][1])}Q${n(l1[1][0] + 4)},${n(l1[1][1])} ${n(l2[1][0])},${n(l2[1][1])}`; }
  }
  s += `<path d="${dk}" fill="${CD}" opacity="0.9"/>`;
  // polished-stone mottling: seeded soft blotches (darker / paler cream) on every tile within 7 m of the camera, so no floor patch reads flat
  { let m1 = "", m2 = ""; for (let i = 0; i < 20; i++) for (let j = 0; j < 17; j++) { const mx = -6 + (i + 0.5) * 0.6, mz = (j + 0.5) * 0.6, dz = toCam(K, [mx, 0, mz])[2]; if (dz > 7.5) continue; const nb = dz < 2 ? 4 : 2;
      for (let b = 0; b < nb; b++) { const cx = mx + (h2(i, j, 20 + b) - 0.5) * 0.5, cz = mz + (h2(i, j, 30 + b) - 0.5) * 0.5, rx = 0.07 + 0.16 * h2(i, j, 40 + b), rz = rx * (0.4 + 0.5 * h2(i, j, 50 + b)), a0 = h2(i, j, 60 + b) * 6.28;
        const pts = Array.from({ length: 9 }, (_, k) => { const a = k / 9 * 2 * PI, ex = Math.cos(a) * rx * (0.8 + 0.4 * h2(i + k, j, 70 + b)), ez = Math.sin(a) * rz * (0.8 + 0.4 * h2(i, j + k, 80 + b)); return [cx + ex * Math.cos(a0) - ez * Math.sin(a0), 0.0015, cz + ex * Math.sin(a0) + ez * Math.cos(a0)]; });
        const q = clipN(K, pts); if (!q) continue; const d = `M${q.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}Z`; if ((b + i + j) % 2) m1 += d; else m2 += d; } }
    s += `<path d="${m1}" fill="#cdbf9f" opacity="0.3"/><path d="${m2}" fill="#fbf6ea" opacity="0.5"/>`; }
  s += `<path d="${vn}" fill="none" stroke="${SC.vein}" stroke-width="${n(clamp(pxAt(K, [0, 0, 4]) * 0.008, 3, 7))}" stroke-linecap="round" opacity="0.85"/>`;
  // joints: the z-lines (across the view) sorted by depth; the two nearest in front of the camera get 6 px
  { const zl = []; for (let z = 0; z <= 10.01; z += 0.6) zl.push([toCam(K, [0, 0, z])[2], z]); const near = zl.filter((a) => a[0] > 0.12).sort((a, b) => a[0] - b[0]).slice(0, 2).map((a) => a[1]);
    const J4 = [], J6 = []; for (let x = -6; x <= 6.01; x += 0.6) J4.push([[x, 0.003, 0], [x, 0.003, 10]]);
    for (let z = 0; z <= 10.01; z += 0.6) (near.includes(+z.toFixed(3)) || near.some((q) => Math.abs(q - z) < 1e-6) ? J6 : J4).push([[-6, 0.003, z], [6, 0.003, z]]);
    const pw = (S_, w) => { let d = ""; for (const [a, b] of S_) { const l = lineN(K, a, b); if (!l) continue; d += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; } return d ? `<path d="${d}" fill="none" stroke="#b0a48c" stroke-width="${w}" stroke-linecap="butt" opacity="0.9"/>` : ""; };
    s += pw(J4, 4) + pw(J6, 6); }
  for (const B of [[-6, -5.7, 0, 10], [5.7, 6, 0, 10], [-6, 6, 9.7, 10], [-6, 6, 0, 0.3]]) s += pgN(K, [[B[0], 0.002, B[2]], [B[1], 0.002, B[2]], [B[1], 0.002, B[3]], [B[0], 0.002, B[3]]], mix(SC.marbleG, LIGHT[mode].dark, mode === "NOON" ? 0.12 : 0.3), `stroke="${PAL.ink}" stroke-width="1.6"`);
  if (!o.panelsOff) for (const [x, z] of PANELS) { const P = P3(K, circ3([x, -3.59, z], [1, 0, 0], [0, 0, 1], 0.6, 16, 0.3)); if (P && onScr(P, 200)) s += `<path d="${pth(P)}Z" fill="#fffaf0" opacity="0.25"/>`; }
  return s;
}
// reflect a set of boxes in the polished floor: 12 %, squashed 0.6, faded out over 0.5 m
function reflectBoxes(K, Ls, boxes, op = 0.22) {
  let s = ""; let fy = 0, any = false;
  if (boxes.some(([a, b]) => [a[0], b[0]].some((x_) => [a[2], b[2]].some((z_) => toCam(K, [x_, 0, z_])[2] < 0.5)))) return "";
  for (const [a, b, col, sd] of boxes) { const [lo, hi] = sortB(a, b); s += bx(K, Ls, [lo[0], -hi[1] * 0.6, lo[2]], [hi[0], -lo[1] * 0.6, hi[2]], col, sd, { w: 1.4 }); any = true; }
  if (!any) return "";
  const c = boxes[0], q0 = proj(K, [(c[0][0] + c[1][0]) / 2, 0, (c[0][2] + c[1][2]) / 2]), z_ = toCam(K, [(c[0][0] + c[1][0]) / 2, 0, (c[0][2] + c[1][2]) / 2])[2]; if (!q0) return "";
  const id = uid("rf"), L = 0.6 * 0.6 * K.f3 / Math.max(0.5, z_);
  return `<defs><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="${n(q0[1])}" x2="0" y2="${n(q0[1] + L)}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${id}"><rect width="1080" height="1920" fill="url(#${id}g)"/></mask></defs><g mask="url(#${id})" opacity="${op}">${s}</g>`;
}
const chair = (K, Ls, x, z, sd, o = {}) => { const fl = o.face || 1, y0 = o.vinyl || "#26262c"; let s = ""; for (const [dx, dz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) s += bx(K, Ls, [x + dx - 0.012, 0, z + dz - 0.012], [x + dx + 0.012, 0.45, z + dz + 0.012], "#b4bcc4", sd + 1, { w: 1.2 });
  s += bx(K, Ls, [x - 0.23, 0.45, z - 0.23], [x + 0.23, 0.52, z + 0.23], y0, sd + 2, { w: 1.8 }) + bx(K, Ls, [x - 0.23, 0.55, z + 0.21 * fl - 0.02], [x + 0.23, 0.98, z + 0.21 * fl + 0.02], y0, sd + 3, { w: 1.8 }); return s; };
const swivel = (K, Ls, x, z, sd, o = {}) => { let s = cyl(K, Ls, [x, 0, z], 0.03, 0.08, 0.45, "#2a2a30", sd, { w: 1.4, cap: false }); for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI + 0.3, e = [x + Math.cos(a) * 0.28, 0.05, z + Math.sin(a) * 0.28]; s += ink3(K, [[x, 0.1, z], e], { w: 3.4, col: "#2a2a30" }); }
  s += bx(K, Ls, [x - 0.23, 0.45, z - 0.23], [x + 0.23, 0.53, z + 0.23], o.col || "#22222a", sd + 2, { w: 1.8 }) + bx(K, Ls, [x - 0.22, 0.58, z + 0.2], [x + 0.22, 1.02, z + 0.25], o.col || "#22222a", sd + 3, { w: 1.8 });
  if (o.blazer) s += pgi(K, [[x - 0.24, 0.62, z + 0.19], [x + 0.24, 0.62, z + 0.19], [x + 0.26, 1.0, z + 0.19], [x - 0.26, 1.0, z + 0.19]], "#c9b89a", { seed: sd + 9, w: 2 }) + pg(K, [[x + 0.02, 0.62, z + 0.185], [x + 0.24, 0.62, z + 0.185], [x + 0.26, 1.0, z + 0.185], [x + 0.06, 1.0, z + 0.185]], "#9a8a6c", `opacity="0.8"`) + (o.drape ? pg(K, [[x - 0.2, 0.2, z + 0.19], [x + 0.2, 0.2, z + 0.19], [x + 0.24, 0.62, z + 0.19], [x - 0.24, 0.62, z + 0.19]], "#c9b89a") : "");
  return s; };
// the hall's lights: six ceiling panels + the street through the door
export function hallLights(mode, o = {}) {
  const on = !(mode === "DUSK" || mode === "NIGHT" || o.panelsOff), Ls = [];
  if (on) for (const [x, z] of PANELS) Ls.push(Lt(mode, [x, 3.4, z], { R: 3.4, k: 0.3, gr: 300 }));
  else Ls.push(Lt(mode, [0, 3.3, 5], { R: 4, k: 0.05, glow: 0 }));
  if (mode === "NOON" || mode === "HOOK") Ls.push(Lt(mode, [0, 1.6, -0.5], { R: 4.2, k: o.dusk ? 0.2 : o.glassMix ? 0.5 : 0.7, hot: "#fffdf5", glow: 0 }));
  if (mode === "LATE") Ls.push(Lt(mode, [-1, 1.4, -3], { R: 9, k: 0.9, hot: "#ffcf8a", glow: 0 }));
  if (mode === "EVENING") Ls.push(Lt(mode, [4, 1.4, -3], { R: 8, k: 0.8, hot: "#ffb25a", glow: 0 }));
  if (o.cones) for (const c of o.cones) Ls.push(Lt(mode, vadd(c.to, vnorm(vsub(c.from, c.to)), 0.4), { R: 2.2, k: 0.9, hot: "#fff4d8", glow: 0.5 }));
  return Ls;
}
// item 13: the vault-room door leaf (x 3.7..4.7, h 2.15, hinge x 3.7) swinging into the vault room: backDoor 0 = open 70 deg, 1 = shut; the closer arm folds with it (closer defaults to backDoor)
function backDoor(K, Ls, S, bd, closer) {
  const u = clamp(bd), a = 70 * PI / 180 * (1 - u), ca = Math.cos(a), sa = Math.sin(a), H3 = [3.7, 0, 9.88], cl = clamp(closer ?? u);
  const rot = (p) => { const dx = p[0] - H3[0], dz = p[2] - H3[2]; return [H3[0] + dx * ca - dz * sa, p[1], H3[2] + dx * sa + dz * ca]; };   // z axis -> (-sin a, cos a)
  const Q = (xs, ys, z) => [[xs[0], ys[0], z], [xs[1], ys[0], z], [xs[1], ys[1], z], [xs[0], ys[1], z]].map(rot);
  let hole = "";
  if (u < 0.98) { hole = pg(K, [[3.7, 0, 9.995], [4.7, 0, 9.995], [4.7, 2.15, 9.995], [3.7, 2.15, 9.995]], "#14101c") + pg(K, [[3.7, 0, 9.99], [4.7, 0, 9.99], [4.7, 0.5, 9.99], [3.7, 0.5, 9.99]], "#2c2434") + pool3(K, [4.2, 0.02, 9.9], [1, 0, 0], [0, 0, 1], 0.9, "#ffc870", 0.25 * (1 - u)); }
  S.add([4.2, 1, 9.95], hole, 0.06);
  const U1 = [ca, 0, sa], leafS = slab(K, Ls, H3, U1, [0, 2.15, 0], [-sa * 0.12, 0, ca * 0.12], SC.walnut, 3101, { w: 2.2 });
  const face = pgi(K, Q([3.7, 4.7], [0, 2.15], 9.87), R.tone(Ls, SC.walnut, rot([4.2, 1, 9.87]), [-sa, 0, -ca]), { seed: 3102, w: 2.2 });
  const knob = pgi(K, Q([4.5, 4.64], [0.95, 1.25], 9.86), SC.brass, { seed: 3103, w: 1.6 });
  const A = [3.72, 2.24, 9.84], Bp = rot([3.72 + lerp(0.78, 0.14, cl), 2.3, 9.76]), E = [lerp(A[0], Bp[0], 0.5), 2.24 + 0.1 * (1 - cl), lerp(A[2], Bp[2], 0.5) - 0.12 * (1 - cl)];
  const arm = bx(K, Ls, [3.7, 2.17, 9.84], [3.95, 2.3, 9.98], "#6a5a40", 3104, { w: 1.4 }) + ink3(K, [A, E, Bp], { w: 4, col: "#4a3a20" });
  S.add([4.2, 1, 9.9], leafS + face + knob + arm, -0.05);
}
const HALL_FAR = new Set(["NIGHT", "DUSK"]);
export function hall(K, t, o = {}) {
  const mode = o.mode || "NOON", M = LIGHT[mode], Ls = hallLights(mode, o), S = bin(K);
  let s = street(K, t, { mode: o.outside || (o.dusk ? "DUSK" : mode === "NOON" || mode === "HOOK" ? "NOON" : mode === "LATE" ? "LATE" : mode === "EVENING" ? "EVENING" : "DUSK"), inside: true, cars: o.cars ?? (mode === "HOOK" ? 2 : mode === "DUSK" || mode === "NIGHT" ? 10 : 0), table: false, tape: mode !== "NOON" && mode !== "HOOK" && mode !== "LATE", door: o.door || 0, arrive: o.arrive });
  if (o.blur) s = `<g filter="url(#dof${o.blur})">${s}</g>`;
  if (o.blur) s += pg(K, [[-6, 0.25, 0.001], [6, 0.25, 0.001], [6, 3.6, 0.001], [-6, 3.6, 0.001]], o.dusk ? "#5a6890" : "#9a9082", `opacity="0.28"`);
  // item 3 (Fable): the through-glass view is mix(view, #1e2a5e, glassMix): 0.60 in the dusk hook (shots 1-3), 0.40 in the story-noon hook (8, 9)
  if (o.glassMix) s += pg(K, [[-6, 0.25, 0.0005], [6, 0.25, 0.0005], [6, 3.6, 0.0005], [-6, 3.6, 0.0005]], "#1e2a5e", `opacity="${n(o.glassMix)}"`);
  s += glassFront(K, Ls, t, { door: o.door || 0, pushCol: o.dusk || o.glassMix ? mix(SC.brass, "#3c4a7a", 0.5) : null });
  s += ceilingHall(K, Ls, t, { ...o, panelsOff: !Ls.some((L) => L.k > 0.2) || mode === "DUSK" || mode === "NIGHT" });
  s += marble(K, Ls, mode, { panelsOff: !Ls.some((L) => L.k > 0.2) || mode === "DUSK" || mode === "NIGHT" });
  // plaster side walls, the back wall z 10 with the wainscot to 1.0 m
  s += softPlane(K, Ls, [[-6, 0, 0], [-6, 0, 10], [-6, 3.6, 10], [-6, 3.6, 0]], [1, 0, 0], SC.plaster, 31, { w: 0 }) + softPlane(K, Ls, [[6, 0, 10], [6, 0, 0], [6, 3.6, 0], [6, 3.6, 10]], [-1, 0, 0], SC.plaster, 32, { w: 0 });
  s += softPlane(K, Ls, [[6, 0, 10], [-6, 0, 10], [-6, 3.6, 10], [6, 3.6, 10]], [0, 0, -1], SC.plaster, 33, { w: 0 });
  { const wp = [[-6, 0, 9.998], [6, 0, 9.998], [6, 1.0, 9.998], [-6, 1.0, 9.998]], nrm = [0, 0, -1]; if (vdot(nrm, vsub(K.C, cen(wp))) > 0) { s += softPlane(K, Ls, wp, nrm, SC.wains, 34, { w: 1.6 }); const L_ = []; for (let x = -6; x < 6; x += 0.13) L_.push([[x, 0.04, 9.99], [x, 0.96, 9.99]]); s += segs3(K, L_, mix(SC.wains, "#2a160c", 0.5), 0.006, 0.7, 2.2) + pgi(K, [[-6, 1.0, 9.98], [6, 1.0, 9.98], [6, 1.05, 9.98], [-6, 1.05, 9.98]], "#b08050", { seed: 35, w: 1.6 }); } }
  s += segs3(K, [[[-6, 0.002, 0], [6, 0.002, 0]]], PAL.ink, 0.01, 0.6);
  // ---- the back wall: picture, vault-room door + closer arm, security dome
  const tr = (o.pic || 0) * Math.sin(t * 9 * 2 * PI), pc = R.decal(K, [-3.6 - 0.35, 1.75 + 0.25, 9.97], [1, 0, 0], [0, -1, 0], 0.0025, () => pictureD(tr), { minZ: 0.5, nr: [0, 0, -1] }); if (pc) s += pc.svg;
  if (o.dust) { let d = ""; for (let i = 0; i < 14; i++) { const u = ((t * 0.5 + h2(i, 1, 14)) % 1), p = [-3.6 + (h2(i, 2, 14) - 0.5) * 0.7, 2.0 - u * 1.1, 9.9]; const q = proj(K, p), zz = toCam(K, p)[2]; if (q && zz > 0.5) d += cp(q[0], q[1], clamp(0.012 * K.f3 / zz, 1, 5)); } s += `<path d="${d}" fill="#efe4cf" opacity="${n(0.7 * o.dust)}"/>`; }
  if (o.backDoor == null) S.add([4.2, 1, 9.9], slab(K, Ls, [3.7, 0, 9.88], [1, 0, 0], [0, 2.15, 0], [0, 0, 0.12], SC.walnut, 3101, { w: 2.2 }) + pgi(K, [[3.7, 0, 9.87], [4.7, 0, 9.87], [4.7, 2.15, 9.87], [3.7, 2.15, 9.87]], R.tone(Ls, SC.walnut, [4.2, 1, 9.87], [0, 0, -1]), { seed: 3102, w: 2.2 }) + pgi(K, [[4.5, 0.95, 9.86], [4.64, 0.95, 9.86], [4.64, 1.25, 9.86], [4.5, 1.25, 9.86]], SC.brass, { seed: 3103, w: 1.6 }) + (() => { const f = 1 - clamp(o.closer ?? 0, 0, 1), A = [3.72, 2.24, 9.84], E = [3.72 + 0.28 * f + 0.05, 2.24 + 0.1 * f, 9.84 - 0.1 * f], B = [3.72 + 0.46 * (0.3 + 0.7 * f), 2.38 - 0.1 * (1 - f), 9.76]; return bx(K, Ls, [3.7, 2.17, 9.84], [3.95, 2.3, 9.98], "#6a5a40", 3104, { w: 1.4 }) + ink3(K, [A, E, B], { w: 4, col: "#4a3a20" }); })(), -0.05);
  else backDoor(K, Ls, S, o.backDoor, o.closer);
  if (o.latch) S.add([4.7, 1, 9.9], "");
  { const q = proj(K, [-5.8, 3.45, 9.8]), z_ = toCam(K, [-5.8, 3.45, 9.8])[2]; if (q && z_ > 0.5) { const r = 0.14 * K.f3 / z_; S.put(z_, `<path d="M${n(q[0] - r)},${n(q[1])}a${n(r)},${n(r)} 0 0,1 ${n(2 * r)},0Z" fill="#2a2a32" stroke="${PAL.ink}" stroke-width="2"/><path d="M${n(q[0] - r * 0.7)},${n(q[1] - r * 0.4)}q${n(r * 0.3)},${n(-r * 0.5)} ${n(r * 0.8)},${n(-r * 0.45)}" fill="none" stroke="#6a6a76" stroke-width="2"/>` + ((t % 1) < 0.5 ? `<circle cx="${n(q[0] + r * 0.4)}" cy="${n(q[1] - r * 0.25)}" r="${n(Math.max(1.6, r * 0.12))}" fill="${SC.lamp}"/>` + pool(q[0] + r * 0.4, q[1] - r * 0.25, r * 0.8, r * 0.8, SC.lamp, 0.4) : "")); } }
  // ---- the counter: fluted front standing on brass feet (a 0.14 m gap), green marble top, brass kick rail, glass screen, flap
  const CX0 = -5.4, CX1 = 2.6;
  S.put(toCam(K, [-1.4, 0.5, 6.3])[2], shadowRect(K, CX0, CX1, 5.95, 6.7, 0.28) + bx(K, Ls, [CX0, 0.14, 6.06], [CX1, 1.0, 6.62], SC.wood, 4101, { w: 2.2 }) + bx(K, Ls, [CX0 - 0.02, 1.0, 5.94], [CX1 + 0.02, 1.08, 6.7], SC.topG, 4102, { w: 2 }) + (() => { const G = []; for (let x = CX0 + 0.06; x < CX1; x += 0.06) G.push([[x, 0.2, 6.058], [x, 0.96, 6.058]]); return segs3(K, G, SC.woodD, 0.014, 0.9, 3); })() + bx(K, Ls, [CX0, 0.26, 6.0], [CX1, 0.31, 6.06], SC.brass, 4103, { w: 1.4 }) + [-5, -3, -1, 1, 2.4].map((x) => bx(K, Ls, [x - 0.04, 0, 6.1], [x + 0.04, 0.14, 6.14], SC.brassD, 4110 + x, { w: 1.2 })).join(""));
  // staff side: a work shelf, 3 stations (CRT, stamp rack, swivel chair), the Teller's chair carries her blazer
  S.put(toCam(K, [-1.4, 0.7, 7.0])[2], bx(K, Ls, [CX0, 0.7, 6.7], [CX1, 0.75, 7.3], "#8a6a48", 4201, { w: 1.8 }) + [-4, -1.5, 1.0].map((x, i) => bx(K, Ls, [x - 0.2, 0.75, 6.85], [x + 0.2, 1.1, 7.2], "#cfc8b8", 4210 + i, { w: 1.8 }) + pgi(K, [[x - 0.15, 0.82, 6.848], [x + 0.15, 0.82, 6.848], [x + 0.15, 1.05, 6.848], [x - 0.15, 1.05, 6.848]], "#7f93b8", { seed: 4220 + i, w: 1.4 }) + bx(K, Ls, [x + 0.28, 0.75, 6.8], [x + 0.46, 0.85, 6.9], "#3a3a44", 4230 + i, { w: 1.4 }) + [0, 1, 2].map((k) => ink3(K, [[x + 0.3 + k * 0.06, 0.85, 6.85], [x + 0.3 + k * 0.06, 0.95, 6.85]], { w: 3, col: "#2a2a30" })).join("")).join(""));
  if (!o.noTellerChair) S.add([-3.4, 0.5, 7.8], swivel(K, Ls, -3.4, 7.8, 4240, { blazer: o.blazer !== false, drape: !!o.blazerDown })); S.add([-1.5, 0.5, 7.8], swivel(K, Ls, -1.5, 7.8, 4250)); S.add([1.0, 0.5, 7.8], swivel(K, Ls, 1.0, 7.8, 4260));
  S.put(toCam(K, [-1.4, 1.4, 6.3])[2] - 0.1, (() => { let g_ = pg(K, [[CX0, 1.12, 6.28], [CX1, 1.12, 6.28], [CX1, 1.70, 6.28], [CX0, 1.70, 6.28]], "#cfe0e8", `opacity="0.2"`); for (const x of [CX0, -2.75, -0.25, CX1]) g_ += pgi(K, [[x - 0.03, 1.08, 6.28], [x + 0.03, 1.08, 6.28], [x + 0.03, 1.72, 6.28], [x - 0.03, 1.72, 6.28]], SC.alu, { seed: 4301 + x, w: 1.8 }); g_ += pgi(K, [[CX0, 1.69, 6.28], [CX1, 1.69, 6.28], [CX1, 1.73, 6.28], [CX0, 1.73, 6.28]], SC.alu, { seed: 4302, w: 1.8 });
    for (const x of [-4, -1.5, 1.0]) { const arch = []; for (let i = 0; i <= 10; i++) { const a = PI * i / 10; arch.push([x + Math.cos(a) * 0.26, 1.1 + Math.sin(a) * 0.28, 6.275]); } const aq = P3(K, arch.concat([[x - 0.26, 1.09, 6.275], [x + 0.26, 1.09, 6.275]])); if (aq) g_ += `<path d="${pth(aq)}Z" fill="#1c1a22" opacity="0.5" stroke="${SC.alu}" stroke-width="${n(clamp(pxAt(K, [x, 1.2, 6.28]) * 0.025, 1.6, 8))}"/>`; const D = []; for (let r = 0; r < 5; r++) for (let c = 0; c < (r % 2 ? 4 : 3) + (r === 2 ? 1 : 0); c++) { const cnt = (r % 2 ? 4 : 3) + (r === 2 ? 1 : 0); if (D.length >= 19) break; D.push([x + (c - (cnt - 1) / 2) * 0.05, 1.46 + r * 0.045, 6.275]); } g_ += dotsAt(K, D.slice(0, 19), 0.011, "#2a2a32", 0.9); }
    return g_; })());
  S.add([3.0, 1.0, 6.3], bx(K, Ls, [2.6, 1.0, 5.94], [3.4, 1.05, 6.7], SC.wood, 4401, { w: 1.8 }));
  // the clock: double-faced, dia 0.60, centre (-1.0, 2.55, 6.3) on a 0.6 m brass rod
  { const [h, m, sc] = o.clock || [12, 20, 0], c0 = [-1.0, 2.55, 6.3], zz = toCam(K, c0)[2];
    let cs = ink3(K, [[-1, 3.6, 6.3], [-1, 2.88, 6.3]], { w: 4, col: SC.brassD });
    const side = K.C[2] < 6.3 ? -1 : 1, dec = R.decal(K, side < 0 ? [-1.3, 2.85, 6.26] : [-0.7, 2.85, 6.34], side < 0 ? [1, 0, 0] : [-1, 0, 0], [0, -1, 0], 0.003, () => clockD(h, m, sc), { minZ: 0.4 });
    if (dec) cs += dec.svg; S.put(zz, cs); }
  // office corner (+x, by the glass): desk, phone, pen cup, three folders, flag, black swivel chair
  S.add([4.3, 0.5, 2.6], bx(K, Ls, [3.6, 0.72, 2.25], [5.0, 0.76, 2.95], "#7a5a40", 5101, { w: 2 }) + [[3.62, 2.27], [4.98, 2.27], [3.62, 2.93], [4.98, 2.93]].map(([x, z], i) => bx(K, Ls, [x - 0.015, 0, z - 0.015], [x + 0.015, 0.72, z + 0.015], "#b4bcc4", 5110 + i, { w: 1.2 })).join("") + cyl(K, Ls, [4.55, 0, 2.55], 0.045, 0.76, 0.88, "#3a4a6a", 5120, { w: 1.6 }) + [0, 1, 2].map((i) => bx(K, Ls, [4.62 + i * 0.01, 0.76 + i * 0.012, 2.45 + i * 0.015], [4.9 + i * 0.01, 0.768 + i * 0.012, 2.7 + i * 0.015], ["#e8e0c8", "#d8d0b4", "#e8e0c8"][i], 5130 + i, { w: 1.2 })).join("") + flag(K, Ls, [3.85, 0.76, 2.85]));
  S.add([4.0, 0.76, 2.4], phoneProp3(K, Ls, [4.0, 0.76, 2.4], t, o));
  S.add([4.3, 0.5, 3.4], swivel(K, Ls, 4.3, 3.4, 5140, { col: "#1c1c22" }));
  // waiting side (-x): 3 chrome + black vinyl chairs, water cooler, rubber plant, brochure rack, 4 queue posts with a burgundy rope
  for (let i = 0; i < 3; i++) S.add([-5.6, 0.4, 2.3 + i * 0.6], chair(K, Ls, -5.6, 2.3 + i * 0.6, 5200 + i * 9, { face: 1 }));
  S.add([-5.6, 0.5, 4.4], cyl(K, Ls, [-5.6, 0, 4.4], 0.17, 0, 0.95, "#e8eaec", 5301, { w: 2 }) + cyl(K, Ls, [-5.6, 0, 4.4], 0.14, 0.95, 1.4, "#6ab0e0", 5302, { w: 2, capCol: "#a8d0f0" }) + (() => { const u = (t % 4) / 4; const q = proj(K, [-5.6, 0.98 + u * 0.4, 4.4]), z_ = toCam(K, [-5.6, 1, 4.4])[2]; return q && z_ > 0.5 ? `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(clamp(0.015 * K.f3 / z_, 1.4, 6))}" fill="#e8f4ff" opacity="${n(1 - u * 0.5)}"/>` : ""; })());
  S.add([-5.4, 0.5, 0.7], cyl(K, Ls, [-5.4, 0, 0.7], 0.2, 0, 0.42, "#b0603c", 5401, { w: 2, r1: 0.26 }) + (() => { let l = ""; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, p = [-5.4 + Math.cos(a) * 0.3 * (0.5 + 0.5 * h2(i, 1, 54)), 0.55 + 0.7 * h2(i, 2, 54), 0.7 + Math.sin(a) * 0.25], c = toCam(K, p); if (c[2] < 0.4) continue; const q = scrK(K, c), r = clamp(0.2 * K.f3 / c[2], 4, 160); l += shape(ell(q[0], q[1], r * 0.55, r, 9), i % 2 ? "#2f6a3a" : "#3f8a4a", { seed: 5410 + i, w: 1.8 }); } return l; })());
  S.add([-5.7, 0.9, 5.2], bx(K, Ls, [-5.9, 0.1, 5.0], [-5.5, 1.5, 5.4], "#a8b0b8", 5501, { w: 1.8 }) + [0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => bx(K, Ls, [-5.52, 0.35 + r * 0.3, 5.04 + c * 0.11], [-5.47, 0.58 + r * 0.3, 5.12 + c * 0.11], ["#d84a4a", "#4a8ad8", "#e8d048", "#58b868"][(r + c) % 4], 5510 + r * 5 + c, { w: 1 })).join("")).join(""));
  for (const x of [-4.2, -3.13, -2.07, -1.0]) S.add([x, 0.5, 4.8], cyl(K, Ls, [x, 0, 4.8], 0.2, 0, 0.04, SC.brass, 5600 + x, { w: 1.2 }) + cyl(K, Ls, [x, 0, 4.8], 0.025, 0.04, 0.95, SC.brass, 5601 + x, { w: 1.4, cap: false }) + cyl(K, Ls, [x, 0, 4.8], 0.045, 0.95, 1.0, SC.brass, 5602 + x, { w: 1.2 }));
  { const P = [-4.2, -3.13, -2.07, -1.0]; S.put(toCam(K, [-2.6, 0.9, 4.8])[2] - 0.05, [0, 1, 2].map((i) => { const pts = Array.from({ length: 9 }, (_, k) => [lerp(P[i], P[i + 1], k / 8), 0.85 - 0.12 * Math.sin(k / 8 * PI), 4.8]); return ink3(K, pts, { w: 5.5, col: "#7a2030", taper: 0.02 }); }).join("")); }
  // the forgotten deposit slip and the ballpoint on its chain at window 2
  S.add([-1.5, 1.08, 5.97], pg(K, [[-1.7, 1.085, 5.98], [-1.5, 1.085, 5.98], [-1.5, 1.085, 6.1], [-1.7, 1.085, 6.1]], "#f4efe0", `stroke="${PAL.ink}" stroke-width="1.4"`) + ink3(K, [[-1.4, 1.1, 6.0], [-1.3, 1.14, 5.95], [-1.25, 1.1, 5.9]], { w: 2, col: "#7a7a84" }) + ink3(K, [[-1.42, 1.09, 6.02], [-1.36, 1.085, 5.9]], { w: 3.2, col: SC.pen }));
  // floor reflections of what stands on it
  if (o.mirror !== false) S.put(1e3, reflectBoxes(K, Ls, [[[CX0, 0.14, 6.06], [CX1, 1.0, 6.62], SC.wood, 7001]]) + reflectBoxes(K, Ls, [[[3.6, 0, 2.25], [5.0, 0.76, 2.95], "#7a5a40", 7002]]) + [0, 1, 2].map((i) => reflectBoxes(K, Ls, [[[-5.83, 0, 2.07 + i * 0.6], [-5.37, 0.98, 2.53 + i * 0.6], "#26262c", 7010 + i]])).join(""));
  s += fanShadows(K, t);
  putFigs(K, S, o.figs); s += S.out();
  if (o.reflect) s += glassReflection(K, t, o);
  if (o.shards) s += glassShards(K, t, o);
  s += hallFX(K, t, Ls, mode, o);
  s += motes(K, t, [0.4, 1.7, 0.8], [1.2, 1.4, 1.2], 22, 59010, "#fff6e0");
  return s + gradeFrame(K, mode, Ls, { holes: [], lift: o.lift, amt: o.gamt });
}
// frame 0: a faint reflection of the turning fan + the ceiling glow in the glass (the slow living thing)
function glassReflection(K, t, o) {
  let s = ""; for (const fx of [-2.6, 2.6]) for (const P of fanBlades([fx, 3.2, -3.8], t, 0.14, 0.65, 0.075)) s += pg(K, P, "#fff6e0", `opacity="0.16"`);
  for (const [x, z] of PANELS.filter((p) => p[1] < 4)) s += pg(K, [[x - 0.6, 3.4, -(z + 1)], [x + 0.6, 3.4, -(z + 1)], [x + 0.6, 3.4, -(z + 1) + 0.6], [x - 0.6, 3.4, -(z + 1) + 0.6]], "#f4f8ff", `opacity="0.2"`);
  return s;
}
function flag(K, Ls, p) { const [x, y, z] = p; let s = ink3(K, [[x, y, z], [x, y + 0.24, z]], { w: 2.4, col: "#6a6a74" }); const q = P3(K, [[x, y + 0.24, z], [x + 0.14, y + 0.24, z], [x + 0.14, y + 0.12, z], [x, y + 0.12, z]]); if (q) { s += `<path d="${pth(q)}Z" fill="#86c0ea" stroke="${PAL.ink}" stroke-width="1.4"/>`; const m = P3(K, [[x, y + 0.2, z - 0.001], [x + 0.14, y + 0.2, z - 0.001], [x + 0.14, y + 0.16, z - 0.001], [x, y + 0.16, z - 0.001]]); if (m) s += `<path d="${pth(m)}Z" fill="#fff"/>`; const c = proj(K, [x + 0.07, y + 0.18, z - 0.002]), zz = toCam(K, [x, y, z])[2]; if (c && zz > 0.4) s += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(clamp(0.018 * K.f3 / zz, 1.2, 8))}" fill="${SC.gold}"/>`; } return s; }
// ---- design-px drawings for the decals
function pictureD(tr = 0) {
  // 280 x 200 design px (item 12, Fable): gilt moulding 18 px, sky #e8eef0, river #8ab8d0 over the lower 55 % of the canvas, green bank #6a8a5a, ONE white sail 40 px, a 12 px wall shadow
  const X0 = 18, Y0 = 18, CW = 244, CH = 164, hz = Y0 + CH * 0.45;
  let s = `<g transform="rotate(${n(tr)} 140 100)">` + `<path d="M12,14h272v204h-272Z" fill="#2a2030" opacity="0.28"/><path d="M6,8h272v204h-272Z" fill="#2a2030" opacity="0.22"/>` + rect(0, 0, 280, 200, SC.gilt) + rect(11, 11, 258, 178, SC.giltD) + rect(X0, Y0, CW, CH, "#e8eef0");
  s += `<path d="M${X0},${hz - 4}Q${X0 + 70},${hz - 20} ${X0 + 130},${hz - 8}T${X0 + CW},${hz - 10}V${hz + 2}H${X0}Z" fill="${SC.bank}"/><rect x="${X0}" y="${hz}" width="${CW}" height="${Y0 + CH - hz}" fill="${SC.river}"/><path d="M${X0},${hz + 40}Q${X0 + 120},${hz + 30} ${X0 + CW},${hz + 42}V${Y0 + CH}H${X0}Z" fill="#78a8c4"/>`;
  s += `<path d="M150,${hz + 6}V${hz + 46}L184,${hz + 46}Z" fill="#ffffff" stroke="${PAL.ink}" stroke-width="2.4"/><path d="M146,${hz + 12}V${hz + 46}L122,${hz + 46}Z" fill="#f0f0ec" stroke="${PAL.ink}" stroke-width="2.4"/><path d="M118,${hz + 48}h72l-10,9h-52Z" fill="#6a4a30" stroke="${PAL.ink}" stroke-width="2.4"/>`;
  s += `<rect x="0" y="0" width="280" height="200" fill="none" stroke="${PAL.ink}" stroke-width="4"/><rect x="11" y="11" width="258" height="178" fill="none" stroke="${PAL.ink}" stroke-width="2"/><rect x="${X0}" y="${Y0}" width="${CW}" height="${CH}" fill="none" stroke="${PAL.ink}" stroke-width="2.4"/></g>`; return s;
}
export function clockD(h = 12, m = 20, sc = 0, r = 100) {
  const cx = r, cy = r, hand = (a, L, w, col) => `<path d="M${n(cx - Math.sin(a) * -L * 0.14)},${n(cy + Math.cos(a) * -L * 0.14 * -1)}L${n(cx + Math.sin(a) * L)},${n(cy - Math.cos(a) * L)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${SC.brass}" stroke="${PAL.ink}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="${r - 9}" fill="${SC.clockW}" stroke="${PAL.ink}" stroke-width="2"/>`;
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, L = i % 3 ? 8 : 14; s += `<path d="M${n(cx + Math.sin(a) * (r - 14))},${n(cy - Math.cos(a) * (r - 14))}L${n(cx + Math.sin(a) * (r - 14 - L))},${n(cy - Math.cos(a) * (r - 14 - L))}" stroke="${PAL.ink}" stroke-width="${i % 3 ? 3 : 4.5}" stroke-linecap="round"/>`; }
  const ha = ((h % 12) + m / 60) / 12 * 2 * PI, ma = (m + sc / 60) / 60 * 2 * PI, sa = sc / 60 * 2 * PI;
  return s + hand(ha, r * 0.5, 9, PAL.ink) + hand(ma, r * 0.75, 6, PAL.ink) + hand(sa, r * 0.8, 3, SC.red) + `<circle cx="${cx}" cy="${cy}" r="6" fill="${SC.brassD}" stroke="${PAL.ink}" stroke-width="2"/>`;
}
// the desk phone, as a 3D-placed decal (cream, coiled cord, red line lamp; the handset rattles 2 px at 12 Hz in 0.5 s bursts while it rings)
function phoneProp3(K, Ls, p, t, o) {
  const ring = o.offHook ? 0 : (o.ring ?? (o.phoneRing ? 1 : 0)), burst = ring && ((t % 1) < 0.5), rat = burst ? 2 * Math.sin(t * 12 * 2 * PI) : 0, lampOn = o.offHook ? true : ring ? Math.sin(t * PI * 2 * 1.6) > 0 : !!o.lampOn;
  const d = R.decal(K, [p[0] - 0.12, p[1] + 0.2, p[2] - 0.02], [1, 0, 0], [0, -1, 0], 0.0012, () => deskPhoneD({ rat, lampOn, offHook: !!o.offHook, cordTo: o.cordTo }), { minZ: 0.4 });
  return d ? d.svg : "";
}
export function deskPhoneD(o = {}) {
  const { rat = 0, lampOn = false, offHook = false, cordTo } = o;   // offHook (item 15): the cradle without the handset + its coiled cord going to cordTo [x, y] (design px; default off the left edge, slack); lamp stays on   // design px, base 0..200 x 0..170 (1 px = 1.2 mm): body, handset on top, coiled cord, line lamp
  let s = `<path d="M30,150h170l-12,-52h-146Z" fill="${SC.phone}" stroke="${PAL.ink}" stroke-width="3"/><path d="M32,128h166l2,22h-170Z" fill="${SC.phoneD}"/><path d="M44,98h142l3,14h-148Z" fill="${SC.phoneD}" opacity="0.75"/><path d="M42,98h146l-6,-22h-134Z" fill="${SC.phoneD}" stroke="${PAL.ink}" stroke-width="3"/>`;
  const D = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) D.push([86 + c * 24, 114 + r * 9]); s += D.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#fff8e8" stroke="${PAL.ink}" stroke-width="1.6"/>`).join("");
  s += `<path d="M30,82h160q4,10 -10,12h-140q-14,-2 -10,-12Z" fill="${SC.phoneD}" opacity="0.9" transform="translate(0 6)"/>${offHook ? `<path d="M30,78v-14h14v14ZM176,78v-14h14v14Z" fill="${SC.phoneD}" stroke="${PAL.ink}" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="110" cy="86" rx="60" ry="5" fill="#2a1a30" opacity="0.18"/><path d="M24,92q-34,10 -40,30t${n((cordTo ? cordTo[0] : -70) + 60)},${n((cordTo ? cordTo[1] : 60) - 20)}" fill="none" stroke="${SC.cord}" stroke-width="5" stroke-dasharray="6 4" stroke-linecap="round"/>` : `<g transform="translate(0 ${n(rat)})"><path d="M20,70q0,-26 30,-26h120q30,0 30,26q0,10 -12,10h-12q-6,-18 -26,-18h-80q-20,0 -26,18h-12q-12,0 -12,-10Z" fill="${SC.phone}" stroke="${PAL.ink}" stroke-width="3"/><ellipse cx="38" cy="74" rx="16" ry="9" fill="${SC.phoneD}" stroke="${PAL.ink}" stroke-width="2.4"/><ellipse cx="182" cy="74" rx="16" ry="9" fill="${SC.phoneD}" stroke="${PAL.ink}" stroke-width="2.4"/></g>`}`;
  s += `<path d="M200,138q30,6 22,18t-24,10t-24,16" fill="none" stroke="${SC.cord}" stroke-width="5" stroke-dasharray="6 4"/><circle cx="168" cy="108" r="7" fill="${lampOn ? SC.lamp : "#7a2a26"}" stroke="${PAL.ink}" stroke-width="2"/>`;
  return s + (lampOn ? `<circle cx="168" cy="108" r="22" fill="${SC.lamp}" opacity="0.35"/>` : "");
}

// ---------------------------------------------------------------- light effects: police spill, sun bars, flashlight cones, glass shards
const sideX = (K, s_) => s_ * (K.f[2] < 0 ? -1 : 1);   // screen side (-1 left, +1 right) -> world x sign for a camera looking along z
// police spill: soft flat blobs in screen blend, red #ff3340 / blue #2f6bff. Peak opacity 0.45 on the glass reflections, 0.30 on marble / ceiling / walls. amt ramps with the cars.
export function policeSpill(K, t, o = {}) {
  const P = policeAt(t, { cars: o.cars, amt: o.amt }), x = P.x, amt = P.amt * (o.k ?? 1), gk = o.glassK ?? 1; let s = "";
  if (amt <= 0.01) return s;
  const RED = "#ff3340", BLUE = "#2f6bff", glass = [[-2.6, 1.55, 3.3, 0.42, 340], [1.9, 1.3, 2.6, 0.30, 260], [0.1, 0.9, 1.6, 0.20, 220], [3.6, 1.7, 2.0, 0.25, 300], [-4.6, 1.2, 2.0, 0.22, 240]];
  glass.forEach(([gx, gy, , , dia], i) => { const side = i % 2 ? 1 : -1, w = side < 0 ? 1 - x : x, wo = side < 0 ? x : 1 - x, p = [sideX(K, side) * Math.abs(gx) * (i === 2 ? 0.2 : 1), gy, 0.01], q = proj(K, p), zz = toCam(K, p)[2]; if (!q || zz < 0.3) return; const r = Math.max(90, dia * 0.62 * (K.f3 / 1500) * (3.3 / zz) ** 0.3);
    if (gk > 0) s += glow(q[0], q[1], r, r * 0.85, RED, 0.62 * w * amt * gk) + glow(q[0], q[1], r, r * 0.85, BLUE, 0.62 * wo * amt * gk); });
  // marble + ceiling + walls: two broad pools each, the side that swaps
  for (const [sd, w, col] of [[-1, 1 - x, RED], [1, x, RED], [-1, x, BLUE], [1, 1 - x, BLUE]]) {
    if (w < 0.02) continue; const wx = sideX(K, sd) * 2.2, op = 0.30 * w * amt * (col === BLUE ? 0.9 : 1);
    s += pool3(K, [wx, 0, 2.2], [1, 0, 0], [0, 0, 1], 2.2, col, op) + pool3(K, [wx, 3.58, 2.0], [1, 0, 0], [0, 0, 1], 2.4, col, op * 0.85);
  }
  return s;
}
// a flashlight cone: a flat wedge #fff4d8 in screen blend 0.30, a hot ellipse at its end 0.55, 12 motes drifting inside; edges crisp
export function cone(K, t, from, to, o = {}) {
  const a = proj(K, from), c = toCam(K, to); if (!a || c[2] < 0.3) return "";
  const rM = o.r ?? 0.55, b = proj(K, to), rr = clamp(rM * K.f3 / c[2], 14, 900), tr = o.tremble ? [6 * Math.sin(t * 5 * 2 * PI), 6 * Math.cos(t * 5 * 2 * PI * 1.3)] : [0, 0];
  const bb = [b[0] + tr[0], b[1] + tr[1]], ang = Math.atan2(bb[1] - a[1], bb[0] - a[0]), nx = -Math.sin(ang), ny = Math.cos(ang), col = o.col || "#fff4d8";
  let s = `<path d="${pth(pp(a[0] + nx * 5, a[1] + ny * 5, bb[0] + nx * rr, bb[1] + ny * rr * 0.9, bb[0] - nx * rr, bb[1] - ny * rr * 0.9, a[0] - nx * 5, a[1] - ny * 5))}Z" fill="${col}" opacity="${n(0.30 * (o.k ?? 1))}" style="mix-blend-mode:screen"/>`;
  s += pool(bb[0], bb[1], rr, rr * 0.8, col, 0.55 * (o.k ?? 1), "screen");
  const d = []; for (let i = 0; i < 12; i++) { const u = (h2(i, 1, 33) + t * 0.04 * (0.5 + h2(i, 2, 33))) % 1, off = (h2(i, 3, 33) - 0.5) * 1.6 * u; d.push([lerp(a[0], bb[0], u) + nx * rr * off + 6 * Math.sin(t * 0.9 + i), lerp(a[1], bb[1], u) + ny * rr * off + 6 * Math.cos(t * 0.7 + i)]); }
  s += `<path d="${d.map((p) => cp(p[0], p[1], 1.6 + h2(0, 0, 0) * 0)).join("")}" fill="${col}" opacity="0.8"/>`;
  return s;
}
// item 3: frame 0 / shot 2 police light ON the glass (three soft radials, screen 0.55, swapping with rimAt) + one light bar + two pane patches on the marble
const glow = (x, y, rx, ry, col, op, blend = "screen") => { if (op < 0.01) return ""; const id = uid("gw"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${ns(op)}"/><stop offset="0.4" stop-color="${col}" stop-opacity="${ns(op * 0.9)}"/><stop offset="0.62" stop-color="${col}" stop-opacity="${ns(op * 0.55)}"/><stop offset="0.82" stop-color="${col}" stop-opacity="${ns(op * 0.2)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="url(#${id})" style="mix-blend-mode:${blend}"/>`; };
function glaresF0(t, k = 1, sc = 1, pos = null) {
  const x = rimAt(t).x; let s = "";
  (pos || [[150, 930, 380], [880, 860, 320], [960, 1260, 300]]).forEach(([gx, gy, d0], i) => { const d = d0 * sc, wr = i % 2 ? x : 1 - x, wb = 1 - wr; s += glow(gx, gy, d / 2, d / 2, "#ff3340", 0.9 * wr * k) + glow(gx, gy, d / 2, d / 2, "#2f6bff", 0.9 * wb * k) + glow(gx, gy, d * 0.42, d * 0.42, "#e8203a", 0.62 * wr * k, "normal") + glow(gx, gy, d * 0.42, d * 0.42, "#1f55f0", 0.62 * wb * k, "normal"); });
  const wl = 1 - x, c1 = mix("#2f6bff", "#ff3340", wl), c2 = mix("#ff3340", "#2f6bff", wl);
  s += `<path d="M805,1075h55v30h-55Z" fill="${c1}" opacity="${n(0.55 + 0.4 * k)}"/><path d="M860,1075h55v30h-55Z" fill="${c2}" opacity="${n(0.55 + 0.4 * k)}"/><path d="M835,1085h50v10h-50Z" fill="#ffffff" opacity="0.9"/>` + pool(860, 1090, 110, 70, mix("#ff3340", "#2f6bff", x), 0.5 * k);
  return s;
}
function panePatches(K, t, o) {
  const x = rimAt(t).x, sl = (o.paneSlide ?? 0) * t; let s = "";
  [[-3.4, -1.2, x], [1.2, 3.4, 1 - x]].forEach(([x0, x1, w], i) => { const col = i ? "#2f6bff" : "#ff3340", col2 = i ? "#ff3340" : "#2f6bff";
    for (const [c, ww] of [[col, 1 - w], [col2, w]]) if (ww > 0.02) s += pg(K, [[x0 + sl, 0.003, 0.0], [x1 + sl, 0.003, 0.0], [x1 + sl + 0.9, 0.003, 3.0], [x0 + sl + 0.9, 0.003, 3.0]], c, `opacity="${n(0.5 * ww)}" style="mix-blend-mode:screen"`); });
  return s;
}
function hallFX(K, t, Ls, mode, o) {
  let s = "";
  if (o.glares) s += glaresF0(t, o.glares, o.glareScale ?? 1, o.glarePos);
  if (o.panes) s += panePatches(K, t, o);
  if ((mode === "HOOK" || mode === "DUSK" || mode === "NIGHT" || o.spill) && o.spill !== false) s += policeSpill(K, t, { cars: o.cars ?? (mode === "HOOK" ? 3 : 10), k: o.spillK ?? (o.spill === true ? 1 : mode === "HOOK" ? 1 : 0.8), amt: o.amt, glassK: o.glassK });
  const door = o.door || 0;
  if ((mode === "NOON" || mode === "HOOK") && door > 0.05) { const k = ramp(door, 0.05, 0.6), Q = (e, op) => pg(K, [[-0.9 - e, 0.003, 0], [0.9 + e, 0.003, 0], [2.5 + e, 0.003, 3.6 + e * 2], [0.7 - e, 0.003, 3.6 + e * 2]], "#fff6d8", `opacity="${n(op * k)}" style="mix-blend-mode:screen"`); s += Q(0.25, 0.10) + Q(0.12, 0.14) + Q(0, 0.2); s += motes(K, t, [1.0, 1.2, 1.6], [0.8, 1.2, 1.6], 18, 59020, "#fff8e0"); }
  if (mode === "LATE") for (let i = 0; i < 6; i++) { const x0 = -5.6 + i * 2 + 0.1, x1 = x0 + 1.55; s += pg(K, [[x0, 0.003, 0], [x1, 0.003, 0], [x1 + 2.8, 0.003, 6.4], [x0 + 2.8, 0.003, 6.4]], "#ffcf8a", `opacity="0.30" style="mix-blend-mode:screen"`) + pg(K, [[x0 + 0.1, 0.004, 0.1], [x1 - 0.1, 0.004, 0.1], [x1 + 2.4, 0.004, 5], [x0 + 2.9, 0.004, 5]], "#ffd9a0", `opacity="0.14" style="mix-blend-mode:screen"`); }
  if (mode === "EVENING") { for (let i = 0; i < 14; i++) { const z0 = 1.2 + i * 0.14; s += pg(K, [[3.0, 0.78, z0], [5.4, 0.78, z0 + 0.03], [5.4, 0.78, z0 + 0.1], [3.0, 0.78, z0 + 0.07]], "#ffb25a", `opacity="0.42" style="mix-blend-mode:screen"`); } for (let i = 0; i < 9; i++) s += pg(K, [[2.4 + i * 0.1, 0.003, 0.4], [2.5 + i * 0.1, 0.003, 0.4], [3.8 + i * 0.12, 0.003, 4.5], [3.7 + i * 0.12, 0.003, 4.5]], "#ffb25a", `opacity="0.18" style="mix-blend-mode:screen"`); }
  for (const c of o.cones || []) s += cone(K, t, c.from, c.to, { r: c.r, tremble: c.tremble, k: c.k });
  return s;
}
// glass shards (shot 26): 48 seeded triangles with a pale green edge #a8d0c0 3 px, fly 1.2 m in 0.4 s, fall, glint. o.shards = seconds since the burst
export function glassShards(K, t, o = {}) {
  const u = o.shards ?? 0; if (u < 0) return ""; let s = "", gl = "";
  for (let i = 0; i < 48; i++) {
    const ox = lerp(-3.2, 3.2, h2(i, 1, 26)), oy = lerp(0.7, 2.4, h2(i, 2, 26)), vz = 3.0 * (0.7 + 0.6 * h2(i, 3, 26)), vx = (h2(i, 4, 26) - 0.5) * 1.6, vy = (h2(i, 5, 26) - 0.3) * 1.2, fly = Math.min(u, 0.4), fall = Math.max(0, u - 0.4);
    const p = [ox + vx * u, Math.max(0.03, oy + vy * fly - 4.9 * fall * fall * 0.5 - (u > 0.4 ? 0.2 * fall : 0)), 0.1 + vz * fly + 0.5 * fall * vz * 0.2], c = toCam(K, p); if (c[2] < 0.3) continue;
    const q = scrK(K, c), r = clamp((0.07 + 0.08 * h2(i, 6, 26)) * K.f3 / c[2], 4, 90), a = h2(i, 7, 26) * 6.28 + u * (2 + 3 * h2(i, 8, 26));
    const tri = [0, 1, 2].map((k) => [q[0] + Math.cos(a + k * 2.1) * r * (k === 1 ? 1.3 : 1), q[1] + Math.sin(a + k * 2.1) * r * (k === 1 ? 0.7 : 1)]);
    s += `<path d="${pth(tri)}Z" fill="#d8ece8" fill-opacity="0.55" stroke="#a8d0c0" stroke-width="3" stroke-linejoin="round"/>`; if (i % 6 === 0) gl += glint(q[0], q[1], r * 0.6, "#ffffff");
  }
  return s + gl;
}

// ================================================================ the note (design px, A4 squared page 210 x 300 = 1 px per mm)
// item 14 (Fable): 3 lines of joined loops (5 / 4 / 6 "words" of 40-130 screen px at the shot-29 scale 3.6), slant 13 deg, body height 16 px, stroke 6-7 px #23308a, baselines +-3 px,
// a loop above or below on every third shape, ONE blot; only each line's LAST word is the shared squiggle (a visual rhyme). ONE drawing for shots 4, 28, 29 and 40.
const NOTE_PX = 3.6;   // design units -> screen px at shot 29 (the reference scale)
const NOTE_W = [[34, 22, 30, 18, 0], [28, 36, 20, 0], [24, 32, 16, 28, 20, 0]];   // word widths in design units (x NOTE_PX = 61-130 px); the 0 = the shared squiggle
function noteWord(x0, y0, wd, sd) {
  const sl = Math.tan(13 * PI / 180), h = 16 / NOTE_PX, ns = Math.max(2, Math.round(wd / 5)), st = wd / ns; let d = `M${n(x0)},${n(y0)}`, loops = "";
  for (let i = 0; i < ns; i++) { const a = h2(sd, i, 1);   // one hump: up the slant, over, down, joined to the next
    d += `c${n(st * 0.12 + h * sl * 0.6)},${n(-h * 0.9)} ${n(st * 0.3 + h * sl)},${n(-h * (1.0 + 0.2 * a))} ${n(st * 0.5 + h * sl * 0.5)},${n(-h * 0.9)}c${n(st * 0.12)},${n(h * 0.5)} ${n(st * 0.2 - h * sl * 0.6)},${n(h * 0.9)} ${n(st * 0.5 - h * sl * 0.5)},${n(h * 0.9)}`;
    if (i % 3 === 2) { const up = a < 0.5, cx = x0 + st * (i + 0.5) + (up ? h * sl * 2 : -h * sl), cy = y0 + (up ? -h * 2.0 : h * 1.1); loops += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(h * 0.34)}" ry="${n(h * (up ? 0.95 : 0.7))}" transform="rotate(13 ${n(cx)} ${n(cy)})"/>`; } }
  return [d, loops];
}
const noteSquig = (x, y) => `M${n(x)},${n(y)}q${n(4)},${n(-10)} ${n(8)},${n(0)}t${n(8)},${n(0)}t${n(6)},${n(-6)}t${n(5)},${n(7)}`;
export function noteD(o = {}) {
  const k = o.k ?? 1, W_ = 210, H_ = 300; let s = `<path d="M0,0H${W_}V${H_}H0Z" fill="${SC.paper}" stroke="${PAL.ink}" stroke-width="${n(2.4 * k)}"/>`, G = "";
  const lw = Math.max(0.9, 2 * k);
  for (let x = 5; x < W_; x += 5) G += `M${x},0V${H_}`; for (let y = 5; y < H_; y += 5) G += `M0,${y}H${W_}`;
  s += `<path d="${G}" fill="none" stroke="${SC.grid}" stroke-width="${n(lw * 0.5)}" opacity="0.9"/>`;
  s += `<path d="M105,0V${H_}M0,150H${W_}" fill="none" stroke="${shade(SC.paper, 0.45)}" stroke-width="${n(2 * k)}" opacity="0.8"/>`;   // the fold-in-four crease cross
  let perf = ""; for (let y = 6; y < H_; y += 12) perf += `M0,${y}a3.2,3.2 0 0,1 0,6`; s += `<path d="${perf}" fill="#6a6a70" opacity="0.5"/>`;   // the torn perforated edge
  const w = Math.max(1.5, 6.5 / NOTE_PX), gap = 7.5; let dd = "", ll = "";
  NOTE_W.forEach((words, li) => { let x = 22; const y0 = 84 + li * 62;
    words.forEach((wd, wi) => { const jit = (h2(li, wi, 5) - 0.5) * 2 * (3 / NOTE_PX); if (wd === 0) { dd += noteSquig(x, y0 + jit); x += 36; return; } const [d, l] = noteWord(x, y0 + jit, wd, 91 + li * 7 + wi); dd += d; ll += l; x += wd + gap; }); });
  s += `<g fill="none" stroke="${SC.pen}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"><path d="${dd}"/>${ll}</g>`;
  s += `<ellipse cx="${n(96)}" cy="${n(147)}" rx="3.4" ry="2.6" fill="${SC.pen}" opacity="0.9"/>`;   // one blot
  if (o.pin !== false) s += `<circle cx="105" cy="14" r="${n(7)}" fill="${SC.brass}" stroke="${PAL.ink}" stroke-width="${n(2 * k)}"/><circle cx="103" cy="12" r="2.4" fill="${SC.glint}"/>`;
  return s;
}
export const noteSvg = (o = {}) => noteD(o);

// ================================================================ S3 VAULT ROOM (shots 4, 10, 14, 20, 28, 30, 32A)
// x -3..3, z 0..5, ceiling 2.6; round door in the z 0 wall; 145 safe deposit boxes; the cupboard on x +3; the hole under it
const VW = [  // the two box walls: P(i, j) -> world corner of cell (i along, j up); nr = into the room
  { id: "back", n: 9, m: 9, cw: 0.30, ch: 0.21, P: (i, j) => [-1.35 + 0.3 * i, 0.30 + 0.21 * j, 5], U: [1, 0, 0], nr: [0, 0, -1] },
  { id: "left", n: 8, m: 8, cw: 0.30, ch: 0.235, P: (i, j) => [-3, 0.30 + 0.235 * j, 1.4 + 0.3 * i], U: [0, 0, 1], nr: [1, 0, 0] },
];
const vaultState = (o, w, i, j, t) => {
  const key = `${w}${i}${j}`; let st = { s: "closed", a: 0, p: 1 };
  const pop = (o.pops || []).find((p) => p.w === w && p.i === i && p.j === j);
  if (pop) { const u = ease((t - pop.at) / 0.25); if (t >= pop.at) st = { s: pop.s || "open", a: lerp(0, (90 + 20 * h2(i, j, 4)) * PI / 180, u), p: u }; }
  else if (o.open) { const h = h2(i * 7 + (w === "back" ? 0 : 50), j, 17); if (h < o.open / 145 * 0.97 + (o.open >= 140 ? 0.95 - 0.0 : 0) && !(o.closed || []).includes(key)) st = { s: h2(i, j, 21) < 0.05 ? "drawer" : "open", a: (70 + 45 * h2(i, j, 22)) * PI / 180, p: 1 }; }
  return st;
};
function boxWall(K, Ls, Wl, o, t) {
  const nr = Wl.nr; if (vdot(nr, vsub(K.C, Wl.P(Wl.n / 2, Wl.m / 2))) <= 0) return "";
  const U = Wl.U, V = [0, 1, 0], at = (i, j, d = 0) => vadd(Wl.P(i, j), nr, d); let fr = "", dr = "", kh = "", pl = "", hd = "", op = "", lf = "", dk = "", lt = "", shd = "";
  const qd = (pts, set) => { const q = P3(K, pts); return q ? `M${q.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}Z` : ""; };
  let Z = 0; const stl = [];
  for (let i = 0; i < Wl.n; i++) for (let j = 0; j < Wl.m; j++) {
    const st = vaultState(o, Wl.id, i, j, t), cw = Wl.cw, ch = Wl.ch, e = 0.012;
    fr += qd([at(i, j, 0.004), at(i + 1, j, 0.004), at(i + 1, j + 1, 0.004), at(i, j + 1, 0.004)]);
    if (st.s === "closed") {
      dr += qd([at(i, j, 0.01), at(i + 1, j, 0.01), at(i + 1, j + 1, 0.01), at(i, j + 1, 0.01)].map((p, k) => vadd(vadd(p, U, k === 0 || k === 3 ? e : -e), V, (k < 2 ? e : -e) / (Wl.id === "back" ? 1 : 1) * 0.0 + (k < 2 ? e : -e))));
      for (const kx of [0.22, 0.78]) { const c = vadd(vadd(vadd(Wl.P(i, j), U, cw * kx), V, ch * 0.55), nr, 0.012); kh += qd(circ3(c, U, V, 0.0075, 6, 0.011).map((p) => p)); }
      pl += qd([vadd(vadd(Wl.P(i, j), U, cw * 0.36), V, ch * 0.3), vadd(vadd(Wl.P(i, j), U, cw * 0.64), V, ch * 0.3), vadd(vadd(Wl.P(i, j), U, cw * 0.64), V, ch * 0.5), vadd(vadd(Wl.P(i, j), U, cw * 0.36), V, ch * 0.5)].map((p) => vadd(p, nr, 0.011)));
      hd += qd([vadd(vadd(Wl.P(i, j), U, cw * 0.46), V, ch * 0.08), vadd(vadd(Wl.P(i, j), U, cw * 0.54), V, ch * 0.08), vadd(vadd(Wl.P(i, j), U, cw * 0.54), V, ch * 0.2), vadd(vadd(Wl.P(i, j), U, cw * 0.46), V, ch * 0.2)].map((p) => vadd(p, nr, 0.013)));
    } else {
      const slotP = [at(i, j, 0.004), at(i + 1, j, 0.004), at(i + 1, j + 1, 0.004), at(i, j + 1, 0.004)].map((p, k) => vadd(vadd(p, U, k === 0 || k === 3 ? e : -e), V, k < 2 ? e : -e));
      dk += qd(slotP);
      if (st.s === "open") { const a = st.a, hing = i % 2 ? 0 : 1, H0 = vadd(Wl.P(hing ? i : i + 1, j), V, e), Hd = vadd(vadd(Wl.P(hing ? i : i + 1, j), V, ch - e), nr, 0.01); const dir = vadd(vscale(U, (hing ? 1 : -1) * Math.cos(a) * (cw - 2 * e)), nr, Math.sin(a) * (cw - 2 * e));
        const A = vadd(H0, nr, 0.01), B = vadd(A, dir), C = vadd(B, V, ch - 2 * e), D = vadd(A, V, ch - 2 * e); lf += qd([A, B, C, D]); lt += qd([vadd(B, nr, 0.02 * Math.cos(a) + 0.01), B, C, vadd(C, nr, 0.02 * Math.cos(a) + 0.01)]);
        { const ie = hing ? i : i + 1, sg_ = hing ? 1 : -1, ie2 = clamp(ie + sg_ * (0.35 + 0.5 * Math.abs(Math.cos(a)) + 0.25 * Math.sin(a)), 0, Wl.n); shd += qd([at(ie, j, 0.012), at(ie2, j, 0.012), at(ie2, j + 1, 0.012), at(ie, j + 1, 0.012)]); } }
      else { // drawer: a steel drawer 0.55 deep slid out 0.3
        const sl = 0.3 * st.p, A = vadd(Wl.P(i, j), nr, 0.004 + sl), P4 = [vadd(A, U, e), vadd(A, U, cw - e), vadd(vadd(A, U, cw - e), V, ch - e * 2), vadd(vadd(A, U, e), V, ch - e * 2)]; lf += qd(P4); lt += qd([P4[3], P4[2], vadd(P4[2], nr, -sl), vadd(P4[3], nr, -sl)]); }
    }
  }
  const sw = 0.012 * K.f3 / Math.max(0.5, toCam(K, Wl.P(Wl.n / 2, Wl.m / 2))[2]);
  return `<path d="${fr}" fill="${SC.steelD}" stroke="${PAL.ink}" stroke-width="${n(clamp(sw * 0.7, 0.8, 2.4))}"/><path d="${dk}" fill="${SC.hole}"/><path d="${dr}" fill="${SC.steel}"/><path d="${shd}" fill="#0a0a1e" opacity="0.34"/><path d="${lt}" fill="${SC.steelD}" stroke="${PAL.ink}" stroke-width="1.6"/><path d="${lf}" fill="#a3a9b3" stroke="${PAL.ink}" stroke-width="${n(clamp(sw * 0.5, 0.8, 2))}"/><path d="${pl}" fill="${SC.brass}"/><path d="${kh}" fill="${SC.keyhole}" stroke="${PAL.ink}" stroke-width="0.8"/><path d="${hd}" fill="${SC.brassD}"/>`;
}
const vaultLights = (mode, o = {}) => {
  const Ls = []; const lamp = o.lamp !== false && (mode === "VAULT_WORK"), tubes = mode === "NOON" ? 1 : (o.tubes ?? (mode === "VAULT_WORK" ? 0 : 0));
  const lp = [-0.4 + 0.0, 1.9, 4.95];
  if (lamp) Ls.push(Lt(mode, [lp[0], lp[1], lp[2] - 0.3], { R: 2.6, k: 1.1, hot: "#ffc870", glow: 1, gr: 380 }));
  const tk = mode === "NOON" ? 0.55 : (o.tubes ?? (mode === "VAULT_WORK" ? 0 : 0.0));
  for (const z of [1.5, 3.5]) if (tk > 0) Ls.push(Lt(mode, [0, 2.45, z], { R: 3.6, k: tk, hot: mode === "NOON" ? "#fffaf0" : "#f0f6ff", glow: 0.5 }));
  if (!Ls.length) Ls.push(Lt(mode, [0, 2.3, 2.5], { R: 3, k: 0.05, glow: 0 }));
  for (const c of o.cones || []) Ls.push(Lt(mode, vadd(c.to, vnorm(vsub(c.from, c.to)), 0.5), { R: 2.0, k: 0.85, hot: "#fff4d8", glow: 0.5 }));
  if (o.fill) Ls.push(Lt(mode, [0, 2.0, 2.6], { R: 5, k: o.fill, hot: "#cfe0ff", glow: 0 }));
  return Ls;
};
export function vault(K, t, o = {}) {
  const mode = o.mode || "VAULT_WORK", Ls = vaultLights(mode, o), S = bin(K); let s = "";
  const door = ease(clamp(o.door ?? 0)), da = door * 100 * PI / 180;
  // item 11 (Fable): terrazzo #8a948c with speckle + a 0.1 m base #646c66, walls shaded into inked corners, ceiling #c9c5b8; the night hue is blue (floor #2a3558, walls #34446e-#44588a)
  const nite = mode === "NIGHT", FL = nite ? "#2a3558" : SC.terrazzo, FLD = nite ? "#1c2442" : SC.terrazzoD, WL = nite ? "#3c4e7c" : "#b0aa97", CE = nite ? "#34446e" : "#c9c5b8", BS = nite ? "#222c4e" : SC.terrazzoD;
  s += floorBelow(K, Ls, [[-3, 0, 0], [3, 0, 0], [3, 0, 5], [-3, 0, 5]], FL) + softPlane(K, Ls, [[-3, 0, 0], [3, 0, 0], [3, 0, 5], [-3, 0, 5]], [0, 1, 0], FL, 61, { w: 0 });
  { const D = [], D2 = []; for (let i = 0; i < 520; i++) { const p = [-3 + 6 * h2(i, 1, 62), 0.003, 5 * h2(i, 2, 62)]; (i % 3 ? D : D2).push(p); } s += dotsAt(K, D, 0.014, FLD, 0.85) + dotsAt(K, D2, 0.01, nite ? "#6a7ab0" : "#c8d0c8", 0.8); const G = []; for (let x = -3; x <= 3.01; x += 1) G.push([[x, 0.004, 0], [x, 0.004, 5]]); for (let z = 0; z <= 5.01; z += 1) G.push([[-3, 0.004, z], [3, 0.004, z]]); s += segs3(K, G, nite ? "#1c2442" : "#a8b0a8", 0.012, 0.8, 2.6); }
  s += softPlane(K, Ls, [[-3, 2.6, 0], [3, 2.6, 0], [3, 2.6, 5], [-3, 2.6, 5]], [0, -1, 0], CE, 63, { w: 0 });
  s += softPlane(K, Ls, [[-3, 0, 5], [3, 0, 5], [3, 2.6, 5], [-3, 2.6, 5]].reverse(), [0, 0, -1], WL, 64, { w: 0 }) + softPlane(K, Ls, [[-3, 0, 0], [-3, 0, 5], [-3, 2.6, 5], [-3, 2.6, 0]], [1, 0, 0], WL, 65, { w: 0 }) + softPlane(K, Ls, [[3, 0, 5], [3, 0, 0], [3, 2.6, 0], [3, 2.6, 5]], [-1, 0, 0], WL, 66, { w: 0 });
  s += softPlane(K, Ls, [[3, 0, 0], [-3, 0, 0], [-3, 2.6, 0], [3, 2.6, 0]].reverse().reverse(), [0, 0, 1], WL, 67, { w: 0 });
  // 0.1 m skirting + corner shade (a soft dark band 0.45 m into each wall, inked corner lines)
  { const sk = (a, b, nr) => { const P = [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 0.1, b[1]], [a[0], 0.1, a[1]]]; return pgi(K, P, BS, { seed: 6150 + a[0] * 3 + a[1], w: 1.4 }); };
    s += sk([-3, 4.999], [3, 4.999]) + sk([-2.999, 0], [-2.999, 5]) + sk([2.999, 0], [2.999, 5]);
    const sh = (Q, op) => pg(K, Q, nite ? "#0c1228" : "#3a3a4a", `opacity="${op}"`);
    for (const [e, op] of [[0.5, 0.14], [0.25, 0.14]]) s += sh([[-3, 0.1, 5 - e], [-3, 0.1, 5], [-3, 2.6, 5], [-3, 2.6, 5 - e]], op) + sh([[3, 0.1, 5 - e], [3, 0.1, 5], [3, 2.6, 5], [3, 2.6, 5 - e]], op) + sh([[-3, 0.1, 4.999], [-3 + e, 0.1, 4.999], [-3 + e, 2.6, 4.999], [-3, 2.6, 4.999]], op) + sh([[3 - e, 0.1, 4.999], [3, 0.1, 4.999], [3, 2.6, 4.999], [3 - e, 2.6, 4.999]], op) + sh([[-3, 2.6 - e, 0], [-3, 2.6 - e, 5], [-3, 2.6, 5], [-3, 2.6, 0]], op * 0.8) + sh([[3, 2.6 - e, 0], [3, 2.6 - e, 5], [3, 2.6, 5], [3, 2.6, 0]], op * 0.8) + sh([[-3, 2.6 - e, 4.999], [3, 2.6 - e, 4.999], [3, 2.6, 4.999], [-3, 2.6, 4.999]], op * 0.8);
    s += segs3(K, [[[-3, 0, 5], [-3, 2.6, 5]], [[3, 0, 5], [3, 2.6, 5]], [[-3, 2.6, 0], [-3, 2.6, 5]], [[3, 2.6, 0], [3, 2.6, 5]], [[-3, 2.6, 5], [3, 2.6, 5]], [[-3, 0.1, 5], [3, 0.1, 5]]], PAL.ink, 0.012, 0.8, 3.4); }
  s += segs3(K, [[[-3, 0.1, 5], [3, 0.1, 5]], [[-3, 0.1, 0], [3, 0.1, 0]]], PAL.ink, 0.01, 0.5);
  // the round vault door + the corridor behind its hole
  const cH = [1.4, 1.05], rH = 0.95, hole = circ3([cH[0], cH[1], 0.001], [1, 0, 0], [0, 1, 0], rH, 28);
  if (vdot([0, 0, 1], vsub(K.C, [1.4, 1, 0])) > 0) {
    { const fr = P3(K, circ3([cH[0], cH[1], 0.0008], [1, 0, 0], [0, 1, 0], rH + 0.12, 32)); if (fr) s += `<path d="${pth(fr)}Z" fill="#7a8088" stroke="${PAL.ink}" stroke-width="3"/>`; }
    const cq = P3(K, hole); if (cq) s += `<path d="${pth(cq)}Z" fill="${door > 0.05 ? "#f4f0e4" : SC.vdoorD}" stroke="${PAL.ink}" stroke-width="3"/>`;
    for (const ky of [0.45, 1.65]) S.add([0.45, ky, -0.25], cyl(K, Ls, [0.45, 0, -0.25], 0.06, ky, ky + 0.25, SC.vdoorD, 6050 + ky * 10, { w: 1.8 }), -0.1);
    if (door > 0.05) { const hsh = circ3([cH[0], cH[1], -0.3], [1, 0, 0], [0, 1, 0], rH * 0.97, 24); const hq = P3(K, hsh); if (hq) s += `<path d="${pth(hq)}Z" fill="#fffdf4"/>`; for (let i = 0; i < 6; i++) s += ink3(K, [[cH[0] - 0.9 + i * 0.36, 0.1, -1.2], [cH[0] - 0.9 + i * 0.36, 2.0, -1.2]], { w: 2.4, col: "#d8d4c4" });
      const cup = circ3([cH[0] + 0.1, 0.004, 1.3 + 0.4 * door], [1, 0, 0], [0, 0, 1], 0.8 * door, 22, 0.7 * door); s += pg(K, cup, "#f4f0e4", `opacity="${n(0.8 * ramp(door, 0.1, 0.5))}"`) + pool3(K, [cH[0] + 0.1, 0, 1.5 + 0.4 * door], [1, 0, 0], [0, 0, 1], 1.7, "#fff4d8", 0.3 * door); }
    // the door leaf: a disc 0.5 m thick, hinge at x 0.45, opening OUTWARD into the corridor (0 -> 100 deg)
    const hin = [0.45, 0, -0.25], dx = [Math.cos(da), 0, -Math.sin(da)], nz = [Math.sin(da), 0, Math.cos(da)], cc = vadd([hin[0], 1.05, hin[2]], dx, 0.95);
    const ring = (off, r) => Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 2 * PI; return vadd(vadd(vadd(cc, dx, Math.cos(a) * r), [0, 1, 0], Math.sin(a) * r), nz, off); });
    const A = ring(0.25, 0.95), B = ring(-0.25, 0.95), qa = A.map((p) => proj(K, p)), qb = B.map((p) => proj(K, p));
    if (qa.every(Boolean) && qb.every(Boolean)) {
      const hp = hull(qa.concat(qb)); s += poly(hp, SC.vdoorD, { seed: 6001, w: 3, over: 2 });
      const front = vdot(nz, vsub(K.C, vadd(cc, nz, 0.25))) > 0, F = front ? A : B, nF = front ? nz : vscale(nz, -1), fq_ = P3(K, F);
      if (fq_) { s += poly(fq_, R.tone(Ls, SC.vdoor, cc, nF), { seed: 6002, w: 3, over: 2 }); const R2 = (rr) => circ3(vadd(cc, nz, front ? 0.25 : -0.25), dx, [0, 1, 0], rr, 28); const r2 = P3(K, R2(0.78)); if (r2) s += `<path d="${pth(r2)}Z" fill="none" stroke="${SC.vdoorD}" stroke-width="3"/>`;
        for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, p = vadd(vadd(vadd(cc, dx, Math.cos(a) * 0.86), [0, 1, 0], Math.sin(a) * 0.86), nz, front ? 0.27 : -0.27), c = toCam(K, p); if (c[2] < 0.3) continue; const q = scrK(K, c), r = clamp(0.055 * K.f3 / c[2], 2, 40); s += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(r)}" fill="${SC.bolt}" stroke="${PAL.ink}" stroke-width="1.6"/><circle cx="${n(q[0] - r * 0.3)}" cy="${n(q[1] - r * 0.3)}" r="${n(r * 0.3)}" fill="#fff"/>`; }
        // raised hub + 4-spoke wheel with a cast shadow (a wall clock has no shadow and no rim handles)
        { const hub = vadd(cc, nz, front ? 0.3 : -0.3), sh = vadd(vadd(hub, dx, 0.05), [0, 1, 0], -0.05), W_ = (c0, r, w, col, op = 1) => { const q = P3(K, Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 2 * PI; return vadd(vadd(c0, dx, Math.cos(a) * r), [0, 1, 0], Math.sin(a) * r); })); return q ? `<path d="${pth(q)}Z" fill="none" stroke="${col}" stroke-width="${w}" opacity="${op}"/>` : ""; };
          const wpx = clamp(0.06 * K.f3 / Math.max(0.5, toCam(K, hub)[2]), 3, 30);
          for (const [hp, sc, op] of [[sh, "#262a34", 0.4], [hub, SC.bolt, 1]]) { s += W_(hp, 0.38, wpx * 1.7, hp === hub ? PAL.ink : sc, op); if (hp === hub) s += W_(hp, 0.38, wpx, sc); for (let i = 0; i < 4; i++) { const a = i / 4 * 2 * PI + PI / 4, e = vadd(vadd(hp, dx, Math.cos(a) * 0.38), [0, 1, 0], Math.sin(a) * 0.38), e2 = vadd(vadd(hp, dx, Math.cos(a) * 0.5), [0, 1, 0], Math.sin(a) * 0.5); s += ink3(K, [hp, e], { w: wpx * 1.3, col: hp === hub ? sc : "#262a34", op }) + dotsAt(K, [e2], 0.045, hp === hub ? "#4a4f58" : "#262a34", op); } }
          const hq = proj(K, hub), hz = toCam(K, hub)[2]; if (hq && hz > 0.3) { const rr = clamp(0.13 * K.f3 / hz, 5, 90); s += `<ellipse cx="${n(hq[0] + rr * 0.3)}" cy="${n(hq[1] + rr * 0.3)}" rx="${n(rr)}" ry="${n(rr)}" fill="#262a34" opacity="0.4"/><circle cx="${n(hq[0])}" cy="${n(hq[1])}" r="${n(rr)}" fill="${SC.vdoor}" stroke="${PAL.ink}" stroke-width="2.4"/><circle cx="${n(hq[0] - rr * 0.25)}" cy="${n(hq[1] - rr * 0.25)}" r="${n(rr * 0.35)}" fill="#ffffff" opacity="0.7"/>`; } } } }
  }
  // boxes: back wall 9 x 9, left wall 8 x 8
  s += boxWall(K, Ls, VW[0], o, t) + boxWall(K, Ls, VW[1], o, t);
  // cork board with 2 blank memos, the note on its brass pushpin
  { const nr = [0, 0, -1]; if (vdot(nr, vsub(K.C, [1.65, 1.6, 5])) > 0) { s += pgi(K, [[1.40, 1.30, 4.99], [1.90, 1.30, 4.99], [1.90, 1.90, 4.99], [1.40, 1.90, 4.99]].reverse(), R.tone(Ls, SC.cork, [1.65, 1.6, 4.99], nr), { seed: 6101, w: 2.4 }); s += pg(K, [[1.78, 1.40, 4.985], [1.86, 1.40, 4.985], [1.86, 1.52, 4.985], [1.78, 1.52, 4.985]], "#f0e8d0") + pg(K, [[1.43, 1.74, 4.985], [1.51, 1.74, 4.985], [1.51, 1.86, 4.985], [1.43, 1.86, 4.985]], "#e8e0c0");
    const kk = 1 / Math.max(0.2, pxAt(K, [1.65, 1.6, 5]) * 0.001), np_ = o.note === false ? 0 : typeof o.note === "number" ? clamp(o.note) : 1,   // item 14: false = no note (shots 10, 14, 20), 0..1 = pinned progress (4: 0 in the hand, slides up 5 cm, the pin goes in at 1), default true
      nd = np_ > 0 ? R.decal(K, [1.545, 1.75 - 0.05 * (1 - ease(np_)), 4.985], [1, 0, 0], [0, -1, 0], 0.001, () => `<g transform="rotate(${n(o.noteSwing ?? 0)} 105 14)">${noteD({ k: kk, pin: np_ >= 1 })}</g>`, { minZ: 0.4 }) : null; if (nd) s += dimG(nd.svg, 1); } }
  // the work lamp (swings 3 deg at 0.5 Hz) hung from a box handle, its warm pool on the back boxes
  if (mode === "VAULT_WORK" && o.lamp !== false) { const sw = 3 * PI / 180 * Math.sin(t * 0.5 * 2 * PI), top = [-0.4, 1.9, 4.95], bot = [top[0] + Math.sin(sw) * 0.35, top[1] - Math.cos(sw) * 0.35, top[2] - 0.08];
    const hs = ink3(K, [top, bot], { w: 3.4, col: "#2a2a30" }) + cyl(K, Ls, [bot[0], 0, bot[2]], 0.07, bot[1] - 0.12, bot[1] + 0.02, "#ffe9b0", 6201, { w: 2, flat: true }) + cyl(K, Ls, [bot[0], 0, bot[2]], 0.045, bot[1] + 0.02, bot[1] + 0.2, "#e8782a", 6202, { w: 2, flat: true });
    const cq = proj(K, [bot[0], bot[1] - 0.05, bot[2]]), zz = toCam(K, bot)[2]; let cage = ""; if (cq && zz > 0.3) { const r = 0.08 * K.f3 / zz; cage = `<ellipse cx="${n(cq[0])}" cy="${n(cq[1])}" rx="${n(r)}" ry="${n(r * 1.1)}" fill="none" stroke="${PAL.ink}" stroke-width="1.6"/><path d="M${n(cq[0] - r)},${n(cq[1])}H${n(cq[0] + r)}M${n(cq[0])},${n(cq[1] - r * 1.1)}V${n(cq[1] + r * 1.1)}" stroke="${PAL.ink}" stroke-width="1.2"/>` + pool(cq[0], cq[1], r * 4, r * 4, "#ffc870", 0.6); }
    S.add(bot, hs + cage, -0.2); s += pool3(K, [-0.4, 1.35, 4.99], [1, 0, 0], [0, 1, 0], 1.6, "#ffc870", 0.5) + pool3(K, [-0.4, 1.35, 4.98], [1, 0, 0], [0, 1, 0], 0.8, "#ffc870", 0.4) + pool3(K, [-0.4, 0.05, 4.4], [1, 0, 0], [0, 0, 1], 1.2, "#ffc870", 0.3); }
  // two caged tube lights on the ceiling
  for (const z of [1.5, 3.5]) { const on = mode === "NOON" || o.tubes > 0; S.add([0, 2.5, z], bx(K, Ls, [-0.6, 2.54, z - 0.05], [0.6, 2.6, z + 0.05], on ? "#f4f8ff" : "#c8ccd0", 6300 + z, { w: 1.6, flat: true }) + [-0.3, 0, 0.3].map((x) => ink3(K, [[x, 2.52, z - 0.08], [x, 2.52, z + 0.08]], { w: 2, col: "#3a3a44" })).join("")); }
  // fire extinguisher (red, blank), viewing table, tall cupboard + the hole
  S.add([-2.8, 0.3, 0.4], cyl(K, Ls, [-2.8, 0, 0.4], 0.07, 0.05, 0.42, "#c8302c", 6401, { w: 2 }) + cyl(K, Ls, [-2.8, 0, 0.4], 0.03, 0.42, 0.5, "#2a2a30", 6402, { w: 1.6 }));
  S.add([0, 0.5, 3.0], bx(K, Ls, [-0.6, 0.88, 2.7], [0.6, 0.92, 3.3], SC.steel, 6501, { w: 2 }) + [[-0.58, 2.72], [0.58, 2.72], [-0.58, 3.28], [0.58, 3.28]].map(([x, z], i) => bx(K, Ls, [x - 0.02, 0, z - 0.02], [x + 0.02, 0.88, z + 0.02], SC.steelD, 6510 + i, { w: 1.4 })).join("") + shadowRect(K, -0.62, 0.62, 2.68, 3.32, 0.2));
  s += cupboard(K, Ls, t, o, S);
  if (o.mess) s += mess(K, Ls, t, S, o);
  putFigs(K, S, o.figs); s += S.out();
  for (const c of o.cones || []) s += cone(K, t, c.from, c.to, { r: c.r, tremble: c.tremble, k: c.k });
  if (o.dust) { let d = ""; for (let i = 0; i < 30; i++) { const u = ((t * 0.9 + h2(i, 1, 64)) % 1), p = [-0.5 + (h2(i, 2, 64) - 0.5) * 0.8, 1.6 - u * 1.3, 4.9 - 0.2 * h2(i, 3, 64)], q = proj(K, p), z_ = toCam(K, p)[2]; if (q && z_ > 0.3) d += cp(q[0], q[1], clamp(0.01 * K.f3 / z_, 1, 4)); } s += `<path d="${d}" fill="#e8ece8" opacity="${n(0.7 * o.dust)}"/>`; }
  s += motes(K, t, [0.6, 1.4, 2.4], [1.6, 0.9, 1.8], 18, 59030, mode === "NOON" ? "#fffaf0" : "#ffe0a0");
  return s + gradeFrame(K, mode, Ls, { holes: o.holes || [], lift: o.lift, amt: o.gamt ?? (mode === "NOON" ? 1.0 : undefined) });
}
// the tall walnut cupboard against x +3 (z 0.4..1.3, depth 0.55, h 2.1): doors face -x; NO floor panel, the hole under it
function cupboard(K, Ls, t, o, S) {
  const op = ease(clamp(o.cupboard ?? 0)), a = op * 105 * PI / 180; let s = "";
  const x0 = 2.45, x1 = 3.0, z0 = 0.4, z1 = 1.3, h = 2.1, hole = [[2.5, 0.0, 0.5], [2.95, 0.0, 0.5], [2.95, 0.0, 1.2], [2.5, 0.0, 1.2]];
  // the hole: broken terrazzo edge with a 4 cm pale raw edge, near-black inside (visible when the doors stand open)
  const edge = (e) => hole.map(([x, y, z], i) => [x + (i === 0 || i === 3 ? -e : e) * 1, 0.003, z + (i < 2 ? -e : e)]);
  let hs = ""; if (o.hole !== false) { hs += pg(K, edge(0.04).map((p, i) => [p[0] + 0.02 * Math.sin(i * 3), p[1], p[2] + 0.02 * Math.cos(i * 5)]), "#e8e4d8", `stroke="${PAL.ink}" stroke-width="2"`); hs += pg(K, hole.map((p) => [p[0], 0.004, p[2]]), SC.hole); const rim = o.rim ? ink3(K, [[2.5, 0.01, 0.5], [2.5, 0.01, 1.2], [2.95, 0.01, 1.2]], { w: 3, col: "#cfe0ff" }) : ""; hs += rim; }
  // ladder tied to the cupboard's inner rail, going down the hole (clipped to the hole's prism)
  let lad = ""; { const A = [2.8, 1.75, 0.6], B = [2.8, 1.75, 1.1], Bt = [[2.8, -1.6, 0.6], [2.8, -1.6, 1.1]]; lad += ink3(K, [A, [2.8, 0.1, 0.6], Bt[0]], { w: 4, col: "#8a6a3a" }) + ink3(K, [B, [2.8, 0.1, 1.1], Bt[1]], { w: 4, col: "#8a6a3a" }); for (const y of [-0.1, -0.38, -0.66]) lad += ink3(K, [[2.8, y, 0.6], [2.8, y, 1.1]], { w: 4.6, col: "#8a6a38" }); }
  const hq = hole.map((p) => proj(K, [p[0], 0.004, p[2]])); const prism = hq.every(Boolean) ? hull(hq) : null;
  const interior = op > 0.02 ? (() => { let c = ""; c += pg(K, [[3.0, 0.0, 0.4], [3.0, 0, 1.3], [3.0, h, 1.3], [3.0, h, 0.4]], "#2c1a10") + pg(K, [[x0 + 0.05, 0, 0.4], [3, 0, 0.4], [3, h, 0.4], [x0 + 0.05, h, 0.4]], "#3c2418") + pg(K, [[x0 + 0.05, 0, 1.3], [3, 0, 1.3], [3, h, 1.3], [x0 + 0.05, h, 1.3]], "#33200f");
    c += hs; if (prism) { const id = uid("hp"); c += `<clipPath id="${id}"><path d="${pth(prism)}Z"/></clipPath><g clip-path="url(#${id})">${lad}</g>`; } c += ink3(K, [[2.55, 1.75, 0.45], [2.55, 1.75, 1.25]], { w: 6, col: "#8a6a3a" }); return c; })() : "";
  S.add([2.7, 1, 0.85], interior, 0.6);
  // carcass: sides, top, the doors (two raised-panel leaves hinged at the outer edges, opening into the room)
  let c = bx(K, Ls, [x0, h - 0.03, z0], [x1, h, z1], SC.walnut, 6601, { w: 2.2 }) + bx(K, Ls, [x0 - 0.02, 0, z0 - 0.03], [x1, 0.08, z1 + 0.03], SC.walnutD, 6604, { w: 1.8 }) + bx(K, Ls, [x0 - 0.03, h, z0 - 0.03], [x1, h + 0.06, z1 + 0.03], SC.walnut, 6605, { w: 1.8 }) + bx(K, Ls, [x0, 0, z0 - 0.02], [x1, h, z0], SC.walnutD, 6602, { w: 2 }) + bx(K, Ls, [x0, 0, z1], [x1, h, z1 + 0.02], SC.walnutD, 6603, { w: 2 });
  const door = (hz, dirz, seed) => { const zc = hz, u = [0, 0, dirz], nrm = [-1, 0, 0]; const dir = vadd(vscale(u, Math.cos(a) * 0.45), nrm, Math.sin(a) * 0.45), P0 = [x0, 0.05, zc], c0 = vadd(P0, dir), side = [P0, c0, vadd(c0, [0, h - 0.1, 0]), vadd(P0, [0, h - 0.1, 0])];
    let r = slab(K, Ls, P0, dir, [0, h - 0.1, 0], vscale(vnorm(vcross(dir, [0, 1, 0])), 0.02), SC.walnut, seed, { w: 2.2 });
    if (vdot(vnorm(vcross([0, 1, 0], dir)), vsub(K.C, P0)) !== 0) { const uu = vnorm(dir), fn = vnorm(vcross(uu, [0, 1, 0])), on = vdot(fn, vsub(K.C, P0)) > 0 ? fn : vscale(fn, -1); const Q = (u_, y) => vadd(vadd(vadd(P0, uu, u_), [0, y, 0]), on, 0.034); for (const [ya, yb] of [[0.15, 0.95], [1.1, 1.9]]) r += pg(K, [Q(0.06, ya), Q(0.39, ya), Q(0.39, yb), Q(0.06, yb)], mix(SC.walnut, "#2a1408", 0.25), `stroke="${PAL.ink}" stroke-width="1.8"`); } return r; };
  c += door(z0, 1, 6610) + door(z1, -1, 6620);
  { const e = [x0 - 0.002 - 0.0, 1.0, 0.85]; if (op < 0.3) { const q = proj(K, [x0 - 0.035, 1.0, 0.85]), zz = toCam(K, [x0, 1, 0.85])[2]; if (q && zz > 0.3) { const r = 0.03 * K.f3 / zz; c += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(r * 0.7)}" ry="${n(r)}" fill="${SC.brass}" stroke="${PAL.ink}" stroke-width="1.8"/><path d="M${n(q[0])},${n(q[1] + r)}q${n(r * 0.3)},${n(r * 1.4)} 0,${n(r * 2.2)}" stroke="#a8302c" stroke-width="${n(Math.max(2, r * 0.5))}" fill="none"/>`; } } }
  S.add([2.7, 1, 0.85], c, 0);
  s += shadowRect(K, x0 - 0.5, x0 + 0.02, z0 - 0.15, z1 + 0.15, 0.22);   // the 0.5 m contact shadow in front of the cupboard
  return s;
}
// the robbers' mess (shot 14 on): hammer drill + cable, red crowbar, 4 emptied drawers (2 on the viewing table, 2 on the floor), velvet pouches, one pearl string, drill dust.
// o.messNear (shot 14) packs everything into z 4.2-4.9 so it sits in the bottom 17 % of that frame.
function mess(K, Ls, t, S, o = {}) {
  const zz = (z) => (o.messNear ? 4.84 + (z - 3.0) * 0.09 : z), xx = (x) => (o.messNear ? 0.2 + x * 0.5 : x); let s = "";
  s += pg(K, circ3([xx(-1.6), 0.005, zz(4.4)], [1, 0, 0], [0, 0, 1], 0.5, 12, 0.22), "#e8e4dc", `opacity="0.9"`);
  s += bx(K, Ls, [xx(-0.3), 0, zz(3.7)], [xx(0.15), 0.2, zz(3.9)], "#e8b830", 6701, { w: 1.8 }) + bx(K, Ls, [xx(0.1), 0.03, zz(3.74)], [xx(0.4), 0.07, zz(3.8)], "#1c1c22", 6702, { w: 1.4 }) + ink3(K, [[xx(-0.3), 0.1, zz(3.8)], [xx(-0.7), 0.02, zz(3.9)], [xx(-1.0), 0.01, zz(3.6)], [xx(-1.4), 0.01, zz(3.9)]], { w: 3, col: "#1c1c22" });
  s += ink3(K, [[xx(0.5), 0.02, zz(3.3)], [xx(1.25), 0.02, zz(3.55)]], { w: 6, col: "#c8302c" }) + ink3(K, [[xx(0.46), 0.02, zz(3.28)], [xx(0.54), 0.02, zz(3.32)]], { w: 6, col: "#b8bcc4" }) + ink3(K, [[xx(1.22), 0.02, zz(3.54)], [xx(1.3), 0.02, zz(3.58)]], { w: 6, col: "#b8bcc4" });
  for (const [x, z] of [[-0.9, 3.4], [0.7, 4.1]]) s += bx(K, Ls, [xx(x) - 0.28, 0, zz(z) - 0.1], [xx(x) + 0.28, 0.07, zz(z) + 0.1], SC.steel, 6710 + x * 5, { w: 1.6 }) + bx(K, Ls, [xx(x) - 0.22, 0.07, zz(z) - 0.07], [xx(x) + 0.22, 0.075, zz(z) + 0.07], "#0a0a1e", 6715 + x * 5, { w: 0.8, flat: true });
  for (const [x, z, c_] of [[-0.2, 4.3, "#7a2030"], [0.4, 4.5, "#24407a"], [-0.6, 3.1, "#5a2a60"]]) s += cyl(K, Ls, [xx(x), 0, zz(z)], 0.07, 0, 0.05, c_, 6720 + x * 7, { w: 1.4, r1: 0.05 });
  { const P = []; for (let i = 0; i < 18; i++) { const u = i / 17; P.push([xx(0.9 + 0.5 * u), 0.012, zz(3.0 + 0.2 * Math.sin(u * 5))]); } s += dotsAt(K, P, 0.012, "#fbf6ec", 1); }
  if (!o.messNear) for (const [x, z] of [[-0.35, 2.95], [0.25, 3.1]]) S.add([x, 0.95, z], bx(K, Ls, [x - 0.26, 0.92, z - 0.1], [x + 0.26, 0.99, z + 0.1], SC.steel, 6730 + x * 9, { w: 1.6 }) + bx(K, Ls, [x - 0.2, 0.99, z - 0.07], [x + 0.2, 0.995, z + 0.07], "#0a0a1e", 6735 + x * 9, { w: 0.8, flat: true }), -0.2);
  return s;
}

// ================================================================ shared: a tube along a world polyline (hoses, ropes, boat tubes, cables), width in metres
function tubePoly(P_, w, col, o = {}) {
  // smooth the centreline (Chaikin x2), offset both ways by w/2, one fill + one ink outline + a highlight band on the upper side
  let C = P_; for (let it = 0; it < 2; it++) { const D = [C[0]]; for (let i = 0; i < C.length - 1; i++) D.push([0.75 * C[i][0] + 0.25 * C[i + 1][0], 0.75 * C[i][1] + 0.25 * C[i + 1][1]], [0.25 * C[i][0] + 0.75 * C[i + 1][0], 0.25 * C[i][1] + 0.75 * C[i + 1][1]]); D.push(C[C.length - 1]); C = D; }
  const nrm = C.map((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; return [-dy / m, dx / m]; });
  const off = (k) => C.map((p, i) => [p[0] + nrm[i][0] * k, p[1] + nrm[i][1] * k]), A = off(w / 2), B = off(-w / 2).reverse();
  let s = `<path d="${pth(A.concat(B))}Z" fill="${col}" stroke="${PAL.ink}" stroke-width="3.4" stroke-linejoin="round"/>`;
  if (o.hi !== false) s += `<path d="M${off(w * 0.22).map((p) => `${n(p[0])},${n(p[1])}`).join("L")}" fill="none" stroke="${mix(col, "#ffffff", 0.35)}" stroke-width="${n(Math.max(3, w * 0.12))}" stroke-linecap="round" opacity="0.8"/>`;
  return s;
}
function tube3(K, pts, rM, col, seed, o = {}) {
  const q = pts.map((p) => ({ p, c: toCam(K, p) })).filter((a) => a.c[2] > 0.3); if (q.length < 2) return "";
  const zm = q.reduce((a, b) => a + b.c[2], 0) / q.length, w = clamp(2 * rM * K.f3 / zm, 1.5, 400), P_ = q.map((a) => scrK(K, a.c));
  if (w > 60) return tubePoly(P_, w, col, o);   // fat tubes (boat tubes seen from 2 m): an offset polygon, no ink spikes at the joints
  let s = ink(P_, { w: w + 3.4, col: PAL.ink, taper: 0.04, seed, wob: 0.4 }) + ink(P_, { w, col, taper: 0.04, seed: seed + 1, wob: 0.3, press: 0 });
  if (o.hi !== false && w > 6) s += ink(P_.map((p) => [p[0] - w * 0.18, p[1] - w * 0.2]), { w: w * 0.22, col: mix(col, "#ffffff", 0.4), taper: 0.12, seed: seed + 2, wob: 0.2, press: 0, op: 0.8 });
  if (o.ribs && w > 5) { let d = ""; for (let i = 1; i < P_.length - 1; i++) { const a = P_[i - 1], b = P_[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m * w * 0.5, ny = dx / m * w * 0.5; d += `M${n(P_[i][0] - nx)},${n(P_[i][1] - ny)}L${n(P_[i][0] + nx)},${n(P_[i][1] + ny)}`; } s += `<path d="${d}" stroke="${shade(col, 0.5)}" stroke-width="2" fill="none" opacity="0.8"/>`; }
  return s;
}
// ================================================================ S4 THE TUNNEL (shots 30 view down, 31, 32B, 33). y = height above the tunnel floor (the 10 deg fall is not modelled: cameras are given floor-relative)
const tunnelRing = (z, k = 0) => { const p = [[-0.45, 0], [-0.45, 0.62]]; for (let i = 1; i < 6; i++) { const a = PI - PI * i / 6; p.push([0.45 * Math.cos(a), 0.62 + 0.4 * Math.sin(a)]); } p.push([0.45, 0.62], [0.45, 0]); return p.map(([x, y]) => [x, y, z]); };
export function tunnel(K, t, o = {}) {
  const mode = o.mode || "NIGHT", Ls = []; const Z1 = 18;
  const fl = mode === "FLASHBACK";
  if (fl || o.bulbs) for (let z = 1.5; z < Z1; z += 3) Ls.push(Lt(mode, [-0.38, 0.9, z], { R: 1.8, k: 0.8, hot: "#ffd890", glow: 0.6, gr: 300 }));
  for (const c of o.cones || []) Ls.push(Lt(mode, vadd(c.to, vnorm(vsub(c.from, c.to)), 0.35), { R: 1.6, k: 0.9, hot: "#fff4d8", glow: 0.5 }));
  Ls.push(Lt(mode, [0, 0.8, 1.0], { R: 3.0, k: fl ? 0.1 : 0.45, hot: fl ? "#fff4d0" : "#cfe0ff", glow: 0 }));   // the cool fill (keeps the clay >= 22 % mean)
  const S = bin(K); let s = `<rect width="1080" height="1920" fill="${mode === "FLASHBACK" ? "#6a4a3a" : "#3a2a44"}"/>`;
  const zs = []; for (let z = -0.6; z < Z1; z += 0.5) zs.push(z);
  const faces = [];
  for (let k = 0; k < zs.length - 1; k++) { const r0 = tunnelRing(zs[k]), r1 = tunnelRing(zs[k + 1]); for (let i = 0; i < r0.length - 1; i++) { const P = [r0[i], r0[i + 1], r1[i + 1], r1[i]], c = cen(P), d = toCam(K, c)[2]; if (d < 0.2 && toCam(K, r1[i])[2] < 0.2) continue; const nrm = vnorm(vcross(vsub(P[1], P[0]), vsub(P[3], P[0]))); const toC = vsub(c, [0, 0.5, c[2]]), ins = vnorm(vscale([toC[0], toC[1], 0], -1)); faces.push([d, P, ins, h2(k, i, 77)]); } }
  faces.push(...[]); faces.sort((a, b) => b[0] - a[0]);
  for (const [d, P, nr, hh] of faces) { const col = mix(SC.clay, SC.clayD, 0.1 + 0.25 * hh), q = P3(K, P); if (!q) continue; const fill = R.tone(Ls, col, P, nr); s += `<path d="${pth(q)}Z" fill="${fill}"/>`; }
  // floor planks (two, a slide), pick marks, pine props every 1.5 m, hose, cable + bare bulbs
  for (const x of [-0.14, 0.14]) s += bx(K, Ls, [x - 0.1, 0, 0.3], [x + 0.1, 0.04, Z1 - 3], SC.pine, 7010 + x * 10, { w: 1.6 });
  for (let z = 1.0; z < Z1; z += 1.5) { const dp = toCam(K, [0, 0.5, z])[2]; if (dp < 0.3) continue; S.add([0, 0.5, z], bx(K, Ls, [-0.43, 0, z - 0.05], [-0.36, 0.7, z + 0.05], SC.pine, 7100 + z, { w: 1.6 }) + bx(K, Ls, [0.36, 0, z - 0.05], [0.43, 0.7, z + 0.05], SC.pine, 7110 + z, { w: 1.6 }) + bx(K, Ls, [-0.45, 0.68, z - 0.05], [0.45, 0.76, z + 0.05], SC.pine, 7120 + z, { w: 1.6 })); }
  { let pk = ""; for (let i = 0; i < 70; i++) { const side = i % 2 ? 1 : -1, z = 0.4 + h2(i, 1, 71) * 16, y = 0.1 + h2(i, 2, 71) * 0.7, x = side * 0.449, a = h2(i, 3, 71) * 1.2 - 0.6; for (let k = 0; k < 4; k++) pk += ink3(K, [[x, y + k * 0.025, z + k * 0.04], [x, y + k * 0.025 + 0.05 * Math.cos(a), z + k * 0.04 + 0.1 * Math.sin(a) + 0.04]], { w: 2, col: SC.clayD, op: 0.9, taper: 0.4 }).replace(/^/, ""); } s += pk; }
  const hose = Array.from({ length: 36 }, (_, i) => [0.3 + 0.01 * Math.sin(i), 0.12, 0.3 + i * 0.5]); S.put(toCam(K, [0.3, 0.12, 6])[2] + 10, tube3(K, hose, 0.05, "#2a6ab0", 7201, { ribs: true }));
  const cab = Array.from({ length: 12 }, (_, i) => [-0.41, 0.92, i * 1.6]); S.put(toCam(K, [-0.4, 0.9, 6])[2] + 9, ink3(K, cab, { w: 2.4, col: "#1a1a20" }));
  for (let z = 1.5; z < Z1; z += 3) { const on = fl || o.bulbs; const q = proj(K, [-0.38, 0.86 - 0.05 * Math.sin(t * 2 + z) * (o.swing ?? 0), z]), zz = toCam(K, [-0.38, 0.86, z])[2]; if (q && zz > 0.3) { const r = 0.045 * K.f3 / zz; S.put(zz - 0.05, `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(r)}" ry="${n(r * 1.2)}" fill="${on ? "#fff0b0" : "#c8c0a0"}" stroke="${PAL.ink}" stroke-width="1.6"/>` + (on ? pool(q[0], q[1], r * 7, r * 6, "#ffd890", 0.55) : "")); } }
  // love: a mate gourd + thermos on a prop ledge, a chalk tally on a plank, a muddy work glove
  S.add([-0.4, 0.45, 2.4], bx(K, Ls, [-0.45, 0.4, 2.1], [-0.2, 0.43, 2.6], SC.pine, 7301, { w: 1.4 }) + cyl(K, Ls, [-0.33, 0, 2.3], 0.04, 0.43, 0.52, SC.mate, 7302, { w: 1.6 }) + cyl(K, Ls, [-0.28, 0, 2.5], 0.035, 0.43, 0.62, "#9aa0a6", 7303, { w: 1.6 }));
  S.add([0, 0.05, 2.9], bx(K, Ls, [-0.2, 0.04, 2.7], [0.2, 0.05, 3.1], "#e8e0c0", 7310, { w: 0.8 }) + [0, 1, 2, 3].map((i) => ink3(K, [[-0.15 + i * 0.05, 0.052, 2.78], [-0.15 + i * 0.05, 0.052, 2.98]], { w: 1.6, col: "#fffdf0" })).join("") + ink3(K, [[-0.17, 0.052, 2.8], [0.05, 0.052, 2.96]], { w: 1.6, col: "#fffdf0" }));
  S.add([0.25, 0.04, 5.6], bx(K, Ls, [0.15, 0, 5.5], [0.32, 0.05, 5.7], "#6a5028", 7320, { w: 1.4 }));
  // the shaft up to the cupboard (a vertical 0.7 x 0.6 tube behind z 0), the rope ladder
  s += bx(K, Ls, [-0.35, 0, -0.9], [-0.33, 3.0, -0.3], SC.clayD, 7401, { w: 1 }) + pg(K, [[-0.35, 0, -0.3], [0.35, 0, -0.3], [0.35, 3.0, -0.3], [-0.35, 3.0, -0.3]], SC.clayD) + ink3(K, [[0, 3.0, -0.28], [0, 0, -0.28]], { w: 4, col: "#8a6a3a" });
  // the fake bomb at z 4.5 on the planks, a rope tied round it back to the ladder
  if (o.bomb !== "none") { S.add([0, 0.2, 4.5], bombBox3(K, Ls, [0, 0.05, 4.5], t, o.bomb || "full", o)); S.put(toCam(K, [0, 0.05, 2.5])[2], tube3(K, [[0.1, 0.05, 4.3], [0.2, 0.03, 3.5], [0.05, 0.03, 2.5], [0.1, 0.03, 1.4], [0, 0.03, 0.2], [0, 1.0, -0.28]], 0.012, "#c8b890", 7501, { hi: false })); }
  putFigs(K, S, o.figs); s += S.out();
  if (o.trickle !== false) { let d = ""; for (let i = 0; i < 18; i++) { const z = 1 + h2(i, 1, 72) * 12, u = ((t / 0.7 + h2(i, 2, 72)) % 1), p = [(h2(i, 3, 72) - 0.5) * 0.5, 0.95 - u * 0.9, z]; const q = proj(K, p), zz = toCam(K, p)[2]; if (q && zz > 0.3 && h2(i, 4, 72) < 0.5) d += cp(q[0], q[1], clamp(0.008 * K.f3 / zz, 1, 4)); } s += `<path d="${d}" fill="${SC.clay}" opacity="0.9"/>`; }
  for (const c of o.cones || []) s += cone(K, t, c.from, c.to, { r: c.r ?? 0.35, k: c.k, tremble: c.tremble });
  s += motes(K, t, [0, 0.5, 3.5], [0.4, 0.4, 3], 18, 59040, "#ffe8b0");
  if (fl) s = flashback(s, K);
  return s + gradeFrame(K, mode === "FLASHBACK" ? "FLASHBACK" : mode, Ls, { lift: fl ? 0.04 : 0.2 });
}
// FLASHBACK finish applied to a set: saturation -22 %, multiply #7aa6b4 0.18, blacks lifted to #1a2a34, warm caps at #ffe6b8, vignette 18 %
function flashback(svg, K) {
  const id = uid("fb");
  return `<defs><filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0.78"/><feComponentTransfer><feFuncR type="linear" slope="0.90" intercept="0.10"/><feFuncG type="linear" slope="0.90" intercept="0.165"/><feFuncB type="linear" slope="0.90" intercept="0.2"/></feComponentTransfer></filter></defs><g filter="url(#${id})">${svg}</g><rect width="1080" height="1920" fill="#7aa6b4" opacity="0.18" style="mix-blend-mode:multiply"/>`;
}
const vignette = (amt = 0.18) => { const id = uid("vg"); return `<defs><radialGradient id="${id}" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#0a1018" stop-opacity="0"/><stop offset="1" stop-color="#0a1018" stop-opacity="${amt}"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#${id})"/>`; };
// the fake bomb: cardboard 40 x 30 x 25 cm, grey tape bands, 3 wires red / blue / yellow, a red twin-bell alarm clock taped on top (moving seconds hand), a rope; state "empty": the flap falls open, nothing inside, plain brown paper
function bombBox3(K, Ls, p, t, state, o = {}) {
  const [x, y, z] = p, hx = 0.2, hz = 0.15, h = 0.25, full = state !== "empty"; let s = shadowRect(K, x - hx, x + hx, z - hz - 0.02, z + hz, 0.3, y + 0.004);
  s += bx(K, Ls, [x - hx, y, z - hz], [x + hx, y + h, z + hz], SC.card, 8001, { w: 2.2, cols: { top: full ? SC.card : SC.cardD } });
  if (full) { for (const dx of [-0.09, 0.09]) s += pg(K, [[x + dx - 0.02, y + h + 0.001, z - hz], [x + dx + 0.02, y + h + 0.001, z - hz], [x + dx + 0.02, y + h + 0.001, z + hz], [x + dx - 0.02, y + h + 0.001, z + hz]], SC.tape) + pg(K, [[x + dx - 0.02, y, z - hz - 0.001], [x + dx + 0.02, y, z - hz - 0.001], [x + dx + 0.02, y + h, z - hz - 0.001], [x + dx - 0.02, y + h, z - hz - 0.001]], SC.tape);
    const W3 = [["#d83a30", -0.15], ["#2a5ae0", -0.15 + 0.03], ["#e8c030", -0.15 + 0.06]]; for (const [col, dz] of W3) s += ink3(K, [[x - 0.12, y + h, z + dz], [x - 0.04, y + h + 0.06, z + dz * 0.5], [x + 0.06, y + h + 0.02, z - 0.03]], { w: 2.6, col });
    const cz = [x + 0.08, y + h + 0.02, z + 0.02], sc = (t % 60);
    s += cyl(K, Ls, [cz[0], 0, cz[2]], 0.07, cz[1], cz[1] + 0.1, "#d8282a", 8010, { w: 2 });
    for (const dx of [-0.045, 0.045]) { const q = proj(K, [cz[0] + dx, cz[1] + 0.12, cz[2]]), zz = toCam(K, cz)[2]; if (q && zz > 0.3) { const r = 0.032 * K.f3 / zz; s += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(r)}" ry="${n(r * 0.7)}" fill="#c8c0b0" stroke="${PAL.ink}" stroke-width="1.6"/>`; } }
    const dc = R.decal(K, [cz[0] - 0.05, cz[1] + 0.09, cz[2] - 0.071], [1, 0, 0], [0, -1, 0], 0.001, () => clockD(7, 0, sc, 50), { minZ: 0.3 }); if (dc) s += dc.svg;
  } else { const f = clamp(o.flap ?? 1), a = f * 120 * PI / 180, L = 0.2, fl = [[x - hx, y + h, z + hz], [x + hx, y + h, z + hz], [x + hx, y + h + Math.sin(a) * L, z + hz + Math.cos(a) * L], [x - hx, y + h + Math.sin(a) * L, z + hz + Math.cos(a) * L]]; s += pgi(K, fl.map((q, i) => (i > 1 ? [q[0], q[1], z + hz + (a > PI / 2 ? Math.cos(a) * L : Math.cos(a) * L)] : q)), SC.cardD, { seed: 8020, w: 2 }) + pg(K, [[x - hx + 0.02, y + h, z - hz + 0.02], [x + hx - 0.02, y + h, z - hz + 0.02], [x + hx - 0.02, y + h, z + hz - 0.02], [x - hx + 0.02, y + h, z + hz - 0.02]], "#6a4a2a"); }
  return s;
}
export const bombSvg = (o = {}) => bombD(o.state || "full", o.t || 0);
// the bomb as a design-px front drawing (400 x 300 mm)
function bombD(state = "full", t = 0) {
  const full = state !== "empty"; let s = `<rect x="0" y="40" width="400" height="260" fill="${SC.card}" stroke="${PAL.ink}" stroke-width="3"/><rect x="0" y="40" width="400" height="26" fill="${SC.cardD}"/>`;
  if (full) { for (const x of [90, 270]) s += `<rect x="${x}" y="40" width="40" height="260" fill="${SC.tape}" stroke="${PAL.ink}" stroke-width="2"/>`; s += `<path d="M40,40q40,-60 90,-30M60,40q60,-40 100,-10M80,40q80,-20 120,0" fill="none" stroke="#d83a30" stroke-width="5"/><path d="M60,40q40,-50 120,-20" stroke="#2a5ae0" stroke-width="5" fill="none"/><path d="M70,40q50,-30 130,-10" stroke="#e8c030" stroke-width="5" fill="none"/>`
    + `<g transform="translate(240 -60)"><rect x="0" y="40" width="120" height="76" rx="12" fill="#d8282a" stroke="${PAL.ink}" stroke-width="3"/><circle cx="30" cy="34" r="20" fill="#c8c0b0" stroke="${PAL.ink}" stroke-width="3"/><circle cx="90" cy="34" r="20" fill="#c8c0b0" stroke="${PAL.ink}" stroke-width="3"/><circle cx="60" cy="78" r="30" fill="#fbf8f0" stroke="${PAL.ink}" stroke-width="2.4"/><path d="M60,78L${n(60 + 24 * Math.sin(t / 60 * 2 * PI))},${n(78 - 24 * Math.cos(t / 60 * 2 * PI))}" stroke="#c8302c" stroke-width="3"/><path d="M60,78V58" stroke="${PAL.ink}" stroke-width="4"/></g>`; }
  else s += `<path d="M0,40L60,-30H340L400,40Z" fill="${SC.cardD}" stroke="${PAL.ink}" stroke-width="3"/><rect x="20" y="60" width="360" height="220" fill="#6a4a2a" opacity="0.7"/>`;
  return s;
}

// ================================================================ S5 THE STORM DRAIN (shots 34, 35) + S6 GRATE FROM BELOW (o.grate)
// axis x (flow toward -x at 0.3 m/s), circle centre (y 1.5, z 0), inner dia 3.0; black water to y 0.75 (surface 2.6 m wide)
const DR = 1.5, WY = 0.75, wallZ = (y) => Math.sqrt(Math.max(0.01, DR * DR - (y - DR) ** 2));
const ringP = (x, th) => [x, DR - DR * Math.cos(th), DR * Math.sin(th)];
const SHAFTS = [3.0, -22, 28];
function boat(K, Ls, c, which, t, o = {}) {
  // item 10 (Fable): two tubes dia 0.42 meeting in a pointed bow raised 0.25 m, cone ends at the stern, black strake, slatted floor, 4 grab-rope loops a side,
  // outboard = a rounded cowl 0.30 x 0.22 x 0.35 with a black band, tiller 0.4 m with a red handle, a thin black leg, V wake. No cube, no post.
  const L = which === 1 ? 3.0 : 2.7, Wd = which === 1 ? 1.4 : 1.3, col = o.rim ? mix(which === 1 ? SC.boat1 : SC.boat2, "#0c1214", 0.62) : which === 1 ? SC.boat1 : SC.boat2, [cx, cy, cz] = c, r = 0.21, yt = WY + 0.17, hw = Wd / 2 - r;
  const x0 = cx - L / 2, x1 = cx + L / 2, xs = x1 - 0.95; let s = "";
  const sidePts = (sg) => { const pts = [[x0, yt, cz + sg * hw], [x0 + (xs - x0) * 0.5, yt, cz + sg * hw], [xs, yt, cz + sg * hw]]; for (let k = 1; k <= 9; k++) { const u = k / 9; pts.push([xs + (x1 - xs) * u, yt + 0.25 * u * u, cz + sg * hw * (1 - u * u)]); } return pts; };
  const dep = (sg) => toCam(K, [cx, yt, cz + sg * hw])[2], order = dep(-1) > dep(1) ? [-1, 1] : [1, -1];
  { const q = clipN(K, circ3([cx, WY + 0.01, cz], [1, 0, 0], [0, 0, 1], L * 0.62, 18, Wd * 0.8)); if (q) s += `<path d="${pth(q)}Z" fill="#0a1418" opacity="0.5"/>`; }   // the dark water under the hull
  // slatted floor between the tubes (alternating slats 0.22 m) + the pointed fore deck
  { const y = yt - 0.07; for (let i = 0, xa = x0 + 0.05; xa < xs; i++) { const xb = Math.min(xs, xa + 0.22); s += pg(K, [[xa, y, cz - hw], [xb, y, cz - hw], [xb, y, cz + hw], [xa, y, cz + hw]], i % 2 ? "#6a5c44" : "#7c6c50", `stroke="${PAL.ink}" stroke-width="1.2"`); xa = xb; }
    s += pg(K, [[xs, y, cz - hw], [x1 - 0.1, y + 0.1, cz], [xs, y, cz + hw]], "#8a7a5a", `stroke="${PAL.ink}" stroke-width="1.2"`); }
  if (which === 2) s += bx(K, Ls, [cx - 0.5, WY + 0.1, cz - 0.3], [cx + 0.1, WY + 0.3, cz + 0.05], SC.duffel, 9110 + which, { w: 2, cols: { top: "#33466a" } }) + bx(K, Ls, [cx - 0.3, WY + 0.1, cz + 0.12], [cx + 0.3, WY + 0.28, cz + 0.4], SC.duffel, 9115 + which, { w: 2 });
  const tubeSide = (sg) => { const P_ = sidePts(sg); let q = tube3(K, P_, r, col, 9120 + which + sg, { hi: !o.rim });
    // cone end at the stern (a short taper) + the black rubbing strake along the outer side
    const A = toCam(K, [x0, yt, cz + sg * hw]); if (A[2] > 0.3) { const cq = P3(K, [[x0, yt + r, cz + sg * hw], [x0, yt - r, cz + sg * hw], [x0 - 0.3, yt, cz + sg * hw]]); if (cq) q += `<path d="${pth(cq)}Z" fill="${col}" stroke="${PAL.ink}" stroke-width="2.2" stroke-linejoin="round"/>`; }
    q += ink3(K, [[x0 + 0.05, yt - 0.02, cz + sg * (hw + r * 0.96)], [xs, yt - 0.02, cz + sg * (hw + r * 0.96)]], { w: 3.4, col: "#141418" });
    if (o.rim) q += ink3(K, P_.map((p) => [p[0], p[1] + r * 0.8, p[2]]), { w: 2.6, col: "#9fd0e0", op: 0.7 });
    for (let k = 0; k < 4; k++) { const x = x0 + 0.4 + k * 0.52, zs = cz + sg * (hw + r * 0.92); q += ink3(K, Array.from({ length: 7 }, (_, i) => { const a = PI * i / 6; return [x + 0.1 * Math.cos(a), yt - 0.03 - 0.13 * Math.sin(a), zs + sg * 0.045 * Math.sin(a)]; }), { w: 2.4, col: "#d8c898" }); }
    return q; };
  { const tsd = order.map(tubeSide); s += tsd[0] + (o.figs || []).map((f) => figSvg(K, f)).join("") + tsd[1]; }   // item 10: people seated in the boat sit between the far and the near tube
  // transom + outboard
  const tx = x0 - 0.02; s += pgi(K, [[tx, WY + 0.05, cz - hw + 0.05], [tx, WY + 0.05, cz + hw - 0.05], [tx, yt + 0.1, cz + hw - 0.05], [tx, yt + 0.1, cz - hw + 0.05]], "#c8a870", { seed: 9130, w: 2 });
  const vib = (Math.round(t * 30) % 2 ? 1 : -1) * (o.motor === false ? 0 : 1);
  s += `<g transform="translate(0 ${vib})">` + cyl(K, Ls, [tx - 0.04, 0, cz], 0.045, WY - 0.35, yt + 0.12, "#1c1c22", 9145 + which, { w: 1.4, cap: false }) + cyl(K, Ls, [tx - 0.17, 0, cz], 0.15, yt + 0.1, yt + 0.45, SC.cowl, 9140 + which, { w: 2, rz: 0.11, k: 14 }) + cyl(K, Ls, [tx - 0.17, 0, cz], 0.155, yt + 0.24, yt + 0.31, "#1c1c22", 9146 + which, { w: 1.4, rz: 0.115, k: 14, cap: false, shade: false })
    + ink3(K, [[tx - 0.3, yt + 0.28, cz], [tx - 0.52, yt + 0.22, cz + 0.12], [tx - 0.7, yt + 0.2, cz + 0.2]], { w: 4.4, col: "#2a2a30" }) + ink3(K, [[tx - 0.64, yt + 0.21, cz + 0.17], [tx - 0.72, yt + 0.2, cz + 0.22]], { w: 9, col: "#d8282a" }) + `</g>`;
  for (const sg of [-1, 1]) s += ink3(K, [[tx - 0.3, WY + 0.012, cz], [tx - 1.2, WY + 0.012, cz + sg * 0.35], [tx - 2.4, WY + 0.012, cz + sg * 0.8]], { w: 3.4, col: SC.wlite, taper: 0.5, op: 0.8 });
  if (o.exhaust) { for (let i = 0; i < 3; i++) { const u = ((t * 1.1 + i / 3) % 1), q = proj(K, [tx - 0.3 - u * 0.5, yt + 0.2 + u * 0.4, cz]), zz = toCam(K, [tx, yt, cz])[2]; if (q && zz > 0.3) s += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n((0.05 + u * 0.12) * K.f3 / zz)}" fill="#cfd6d8" opacity="${n(0.5 * (1 - u))}"/>`; } }
  return s;
}
export const boatSvg = (o = {}) => `<g>${boatD(o.which || 1)}</g>`;
function boatD(which = 1) {
  // plan view, 1 unit = 1 cm: two tubes (dia 42) meeting in a pointed bow, cone ends at the stern, slatted floor, strake, 4 grab loops a side, outboard cowl + tiller
  const col = which === 1 ? SC.boat1 : SC.boat2, colD = which === 1 ? SC.boat1D : SC.boat2D, hw = 49, L = 300, xs = 205; let s = "";
  s += `<path d="M10,${-hw}H${xs}Q${L - 40},${-hw} ${L},0Q${L - 40},${hw} ${xs},${hw}H10Z" fill="#b8a888" stroke="${PAL.ink}" stroke-width="3"/>`;
  for (let x = 20; x < xs; x += 22) s += `<path d="M${x},${-hw}V${hw}" stroke="#8a7a5a" stroke-width="3"/>`;
  for (const sg of [-1, 1]) { s += `<path d="M10,${sg * hw}H${xs}Q${L - 40},${sg * hw} ${L},0" fill="none" stroke="${PAL.ink}" stroke-width="48" stroke-linecap="round" stroke-linejoin="round"/><path d="M10,${sg * hw}H${xs}Q${L - 40},${sg * hw} ${L},0" fill="none" stroke="${col}" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/><path d="M14,${sg * (hw + 17)}H${xs - 20}" stroke="#141418" stroke-width="4"/><path d="M14,${sg * (hw - 12)}H${xs}" stroke="${mix(col, "#ffffff", 0.3)}" stroke-width="7" opacity="0.7"/>`; for (let k = 0; k < 4; k++) s += `<path d="M${40 + k * 52},${sg * (hw + 19)}q0,${sg * 18} 14,${sg * 18}t14,${-sg * 18}" fill="none" stroke="#d8c898" stroke-width="3"/>`; s += `<path d="M10,${sg * (hw - 21)}L-22,${sg * (hw - 8)}L10,${sg * (hw + 21)}Z" fill="${col}" stroke="${PAL.ink}" stroke-width="3"/>`; }
  s += `<rect x="-40" y="-15" width="30" height="30" rx="11" fill="${SC.cowl}" stroke="${PAL.ink}" stroke-width="3"/><rect x="-40" y="-5" width="30" height="9" fill="#1c1c22"/><path d="M-40,0L-80,12" stroke="#2a2a30" stroke-width="5"/><path d="M-72,10L-82,13" stroke="#d8282a" stroke-width="9"/>`;
  return s;
}
export function drainLights(mode, o = {}) {
  const Ls = [], xs = o.shaftsAt || [SHAFTS[0]];
  for (const xs_ of xs) Ls.push(Lt(mode, [xs_ + 0.4, 2.4, 0], { R: 4.2, k: 1.0, hot: "#fff4d0", glow: 0.9, gr: 420 }));
  Ls.push(Lt(mode, [-1.5, 1.8, 0], { R: 7, k: 0.28, hot: "#e8f4f0", glow: 0 }));
  Ls.push(Lt(mode, [0.2, 1.6, 1.2], { R: 2.5, k: 0.3, hot: "#ffd890", glow: 0 }));   // the clay in the hole
  return Ls;
}
export function drain(K, t, o = {}) {
  const mode = o.mode || "FLASHBACK", xs = o.shaftsAt || [SHAFTS[0]], Ls = drainLights(mode, o), S = bin(K); let s = `<rect width="1080" height="1920" fill="#1a2a2c"/>`;
  const cx = K.C[0], bucket = new Map();
  for (let x = Math.floor(cx - 14), k = 0; x < cx + 26; k++) { const dd = Math.abs(x - cx), st = dd < 5 ? 0.25 : dd < 12 ? 0.5 : 1.0, x2 = x + st;
    for (let i = 0; i < 24; i++) { const th0 = i / 24 * 2 * PI, th1 = (i + 1) / 24 * 2 * PI, P = [ringP(x, th0), ringP(x, th1), ringP(x2, th1), ringP(x2, th0)], c = cen(P), d = toCam(K, c)[2]; if (d < 0.3) continue; if (c[1] < WY - 0.0 && Math.abs(c[2]) < 1.35 && c[1] < WY + 0.02) continue;
      const q = P3(K, P); if (!q) continue; const nr = vnorm([0, DR - c[1], -c[2]]), e = R.lum(Ls, c, nr), hh = h2(Math.round(x / st), i, 91), base = mix(k % 2 ? SC.brick : mix(SC.brick, SC.brickD, 0.2), SC.brickD, 0.25 * hh), dim = clamp(1 - (d - 3) * 0.035, 0.45, 1);
      let tone = ctoneE(base, e, Ls[0], "#ffd9a8"); tone = mix(mix(tone, mix("#2a4a52", "#3a5f66", clamp(e * 1.5)), 0.6), "#1a2a34", (1 - dim) * 0.85); const key = tone; bucket.set(key, (bucket.get(key) || "") + `M${q.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}Z`); }
    x = x2; }
  const keys = [...bucket.keys()]; for (const kx of keys) s += `<path d="${bucket.get(kx)}" fill="${kx}" stroke="${mix(SC.mortar, "#2a3a3e", 0.5)}" stroke-width="0.8" stroke-linejoin="round"/>`;
  // item 10: brick = ring course lines every 7.5 cm within 3 m of the camera (every 30 cm beyond) + half-bond header ticks within 3 m
  { let dC = "", dT = ""; const ln = (a, b) => { const l = L3(K, a, b); if (!l) return ""; if (Math.max(l[0][0], l[1][0]) < -40 || Math.min(l[0][0], l[1][0]) > 1120 || Math.max(l[0][1], l[1][1]) < -40 || Math.min(l[0][1], l[1][1]) > 1960) return ""; return `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; };
    for (let ci = Math.floor((cx - 14) / 0.075); ci * 0.075 < cx + 14; ci++) { const x = ci * 0.075, dd = Math.abs(x - cx), near = dd < 3; if (!near && ci % 4) continue;
      if (Math.abs(x - K.C[0]) > 14) continue;
      for (let i = 0; i < 48; i++) { const a = ringP(x, i / 48 * 2 * PI), b = ringP(x, (i + 1) / 48 * 2 * PI); if (a[1] < WY + 0.02 && b[1] < WY + 0.02 && Math.abs(a[2]) < 1.35) continue; dC += ln(a, b); }
      if (near) for (let k = 0; k < 44; k++) { const th = (k + (ci % 2) * 0.5) * 0.22 / DR, a = ringP(x, th), b = ringP(x + 0.075, th); if (a[1] < WY + 0.02) continue; dT += ln(a, b); } }
    s += `<path d="${dC}" fill="none" stroke="${SC.mortar}" stroke-width="1.5" opacity="0.8"/><path d="${dT}" fill="none" stroke="${SC.mortar}" stroke-width="1.3" opacity="0.75"/>`; }
  // lime drips under the crown, moss by the shafts, rusty rungs in the +z wall
  { let d = ""; for (let i = 0; i < 26; i++) { const x = cx - 10 + h2(i, 1, 92) * 30, th = PI + (h2(i, 2, 92) - 0.5) * 0.9, p0 = ringP(x, th), l = 0.15 + 0.3 * h2(i, 3, 92); d += ink3(K, [p0, [p0[0], p0[1] - l, p0[2] - (th - PI) * l * 0.4]], { w: 3.6, col: SC.lime, taper: 0.4, op: 0.9 }); } s += d; }
  for (const xs_ of xs) for (let i = 0; i < 9; i++) s += pg(K, circ3(ringP(xs_ + (h2(i, 1, 93) - 0.5) * 1.1, PI + (h2(i, 2, 93) - 0.5) * 0.8), [1, 0, 0], [0, 0, 1], 0.07, 6, 0.06), "#5a8a3a", `opacity="0.85"`);
  for (let i = 0; i < 8; i++) { const y = 1.0 + i * 0.28, z = wallZ(y); S.add([3.9, y, -z], ink3(K, [[3.9, y, -z], [3.9, y, -z + 0.22]], { w: 6, col: SC.rust }) + ink3(K, [[4.3, y, -z], [4.3, y, -z + 0.22]], { w: 6, col: SC.rust }), 0); }
  { const y = 1.0 + 3 * 0.28; S.add([3.9, y, -wallZ(y)], `<g/>` + ink3(K, [[3.9, y + 0.05, -wallZ(y) + 0.2], [3.7, y + 0.02, -wallZ(y) + 0.3]], { w: 5, col: "#e8c898" }), -0.1); }   // the flip-flop caught on a rung
  // the water: black, ripple lines moving with the flow, the shafts + hole reflected and broken, blossoms and leaves drifting
  const WP = [[cx - 14, WY, -wallZ(WY)], [cx + 26, WY, -wallZ(WY)], [cx + 26, WY, wallZ(WY)], [cx - 14, WY, wallZ(WY)]];
  s += softPlane(K, Ls, WP, [0, 1, 0], mix(SC.water, "#2a5a60", 0.35), 94, { w: 0 });
  { const q = proj(K, [cx + 4, WY, 0]), zz = toCam(K, [cx + 4, WY, 0])[2]; if (q && zz > 0.5) s += pool(q[0], q[1], clamp(3.5 * K.f3 / zz, 120, 900), clamp(1.2 * K.f3 / zz, 60, 500), "#9fd0d0", 0.30); }
  { let rp = "", hl = ""; for (let i = 0; i < 420; i++) { const z = (h2(i, 1, 95) - 0.5) * 2.5, x0 = cx - 8 + ((h2(i, 2, 95) * 34 + t * 0.3) % 34) , l = 0.25 + 0.5 * h2(i, 3, 95), a = [x0, WY + 0.004, z], b = [x0 - l, WY + 0.004, z + 0.05 * Math.sin(i + t * 2)], ln = L3(K, a, b); if (!ln) continue; const d = `M${n(ln[0][0])},${n(ln[0][1])}L${n(ln[1][0])},${n(ln[1][1])}`; if (i % 5) rp += d; else hl += d; } s += `<path d="${rp}" fill="none" stroke="${SC.ripple}" stroke-width="3.2" stroke-linecap="round" opacity="0.95"/><path d="${hl}" fill="none" stroke="${SC.wlite}" stroke-width="3" stroke-linecap="round" opacity="0.8"/>`; }
  for (const sx of xs) { // shaft: opening in the crown + 4 side walls + the grate + the white-gold beam + barred patches on the water
    const op = [[sx - 0.3, 2.93, -0.45], [sx + 0.3, 2.93, -0.45], [sx + 0.3, 2.93, 0.45], [sx - 0.3, 2.93, 0.45]], top = op.map((p) => [p[0], p[1] + 1.25, p[2]]);
    for (let i = 0; i < 4; i++) { const a = op[i], b = op[(i + 1) % 4], P = [a, b, top[(i + 1) % 4], top[i]]; s += pgi(K, P, mix("#7a4030", "#fff4d0", 0.15 + 0.12 * i), { seed: 9300 + i, w: 1.6 }); }
    s += pg(K, top, "#fffbe8") + (o.grate ? "" : "");
    for (let i = 0; i < 7; i++) { const z = -0.42 + i * 0.14; s += pg(K, [[sx - 0.3, top[0][1] + 0.001, z], [sx + 0.3, top[0][1] + 0.001, z], [sx + 0.3, top[0][1] + 0.001, z + 0.04], [sx - 0.3, top[0][1] + 0.001, z + 0.04]], "#2e2e34"); }
    if (o.shafts !== false) { s += pg(K, [[sx - 0.3, 2.92, -0.45], [sx + 0.3, 2.92, -0.45], [sx + 1.3, WY, -0.45], [sx + 0.7, WY, -0.45]].map((p) => p), "#fff4d0", `opacity="0.22" style="mix-blend-mode:screen"`) + pg(K, [[sx - 0.3, 2.92, 0.45], [sx + 0.3, 2.92, 0.45], [sx + 1.3, WY, 0.45], [sx + 0.7, WY, 0.45]], "#fff4d0", `opacity="0.18" style="mix-blend-mode:screen"`) + pg(K, [[sx - 0.3, 2.92, -0.45], [sx + 0.3, 2.92, -0.45], [sx + 0.3, 2.92, 0.45], [sx - 0.3, 2.92, 0.45]], "#fff4d0", `opacity="0.2"`);
      const MQ = (a, b) => [[sx + 0.7 + a, WY + 0.006, b * 1], [sx + 0.7 + a + 0.07, WY + 0.006, b * 1], [sx + 1.3 + a + 0.07, WY + 0.006, b + 0.0], [sx + 0.7 + a, WY + 0.006, b]]; let pt = ""; for (let i = 0; i < 7; i++) { const z = -0.42 + i * 0.14; pt += pg(K, [[sx + 0.55, WY + 0.006, z * 1.2], [sx + 1.35, WY + 0.006, z * 1.2], [sx + 1.35, WY + 0.006, z * 1.2 + 0.07], [sx + 0.55, WY + 0.006, z * 1.2 + 0.07]], "#fff4d0", `opacity="0.85"`); } s += pt;
      if (o.shafts !== false) { const q = proj(K, [sx + 0.9, 1.6, 0]), zz = toCam(K, [sx + 0.9, 1.6, 0])[2]; if (q && zz > 0.5) s += pool(q[0], q[1], clamp(2.2 * K.f3 / zz, 60, 700), clamp(2.8 * K.f3 / zz, 60, 900), "#fff4d0", 0.30); }
      s += motes(K, t, [sx + 0.7, 1.9, 0], [0.5, 1.0, 0.4], 14, 59050 + sx, "#fff8e0"); } }
  { let bl = ""; for (let i = 0; i < 16; i++) { const x = cx - 6 + ((h2(i, 1, 96) * 24 + t * 0.3) % 24), z = (h2(i, 2, 96) - 0.5) * 2.2, q = proj(K, [x, WY + 0.01, z]), zz = toCam(K, [x, WY, z])[2]; if (q && zz > 0.4) bl += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(clamp(0.05 * K.f3 / zz, 1.5, 12))}" ry="${n(clamp(0.025 * K.f3 / zz, 1, 7))}" fill="${i % 3 ? SC.tipa : SC.leaf}"/>`; } s += bl; }
  // the break-in at (x 0, y 1.6, +wall): ragged hole 0.9 x 1.0, broken bricks, clay behind, a plank ramp to the water
  { const hole = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 2 * PI, j = 0.85 + 0.3 * h2(i, 1, 97), y = 1.6 + Math.sin(a) * 0.5 * j; return [Math.cos(a) * 0.45 * j, y, wallZ(y) - 0.02]; });
    s += pg(K, hole, "#4a2820", `stroke="${PAL.ink}" stroke-width="3"`) + pg(K, hole.map((p) => [p[0] * 0.8, 1.6 + (p[1] - 1.6) * 0.8, p[2] + 0.2]), SC.clayD) + pool(...(() => { const q = proj(K, [0, 1.6, wallZ(1.6)]), z_ = toCam(K, [0, 1.6, 1.5])[2]; return q ? [q[0], q[1], 0.5 * K.f3 / Math.max(0.5, z_), 0.55 * K.f3 / Math.max(0.5, z_), "#ffd890", 0.38] : [0, 0, 1, 1, "#000", 0]; })());
    // 14 broken brick ends round the rim, each with a 4 cm pale (freshly broken) edge
    for (let i = 0; i < 14; i++) { const a = (i + 0.3 * h2(i, 1, 98)) / 14 * 2 * PI, j = 0.9 + 0.35 * h2(i, 2, 98), by = 1.6 + Math.sin(a) * 0.52 * j, bxx = Math.cos(a) * 0.47 * j, bw = 0.08 + 0.05 * h2(i, 3, 98), bh = 0.065, ang = h2(i, 4, 98) * 0.5 - 0.25, zz = wallZ(clamp(by, 0.9, 2.3)) - 0.035, cs = Math.cos(a), sn = Math.sin(a);
      const Q = (e) => [[-bw - e, -bh - e], [bw + e, -bh - e], [bw + e, bh + e], [-bw - e, bh + e]].map(([u, v]) => [bxx + (u * Math.cos(ang) - v * Math.sin(ang)) * 1, by + (u * Math.sin(ang) + v * Math.cos(ang)), zz]);
      s += pgi(K, Q(0.04), "#e8dcc8", { seed: 9400 + i, w: 1.2 }) + pgi(K, Q(0), i % 3 ? SC.brick : SC.brickD, { seed: 9430 + i, w: 1.4 }); }
    const ramp = [[-0.35, 1.2, wallZ(1.2) - 0.08], [0.35, 1.2, wallZ(1.2) - 0.08], [0.35, WY + 0.02, 1.05], [-0.35, WY + 0.02, 1.05]]; s += pgi(K, ramp, SC.pine, { seed: 9410, w: 2 }) + [-0.12, 0.12].map((x) => ink3(K, [[x, 1.2, wallZ(1.2) - 0.08], [x, WY + 0.02, 1.05]], { w: 1.8, col: "#6a4a28" })).join(""); }
  // the boats
  if (o.boats !== false) { const b1 = o.boat1 || [-0.7, WY, 0.3], b2 = o.boat2 || [2.5, WY, 0.1]; S.add(b1, boat(K, Ls, b1, 1, t, { exhaust: o.exhaust, figs: figsFor(o.figs, "boat", 1) }), 0); S.add(b2, boat(K, Ls, b2, 2, t, { motor: !o.grate, rim: !!o.rimBoat2, figs: figsFor(o.figs, "boat", 2) }), 0);
    S.put(toCam(K, [1.6, 1, 0.8])[2] - 0.3, ink3(K, [[1.0, 1.02, 0.6], [2.2, 1.05, 0.9], [3.5, 1.1, wallZ(1.1) - 0.15]], { w: 2.6, col: "#c8b890" }) + ink3(K, [[-0.2, 1.0, 0.6], [1.5, 1.0, 1.0], [3.5, 1.1, wallZ(1.1) - 0.15]], { w: 2.6, col: "#c8b890" })); }
  putFigs(K, S, o.figs); s += S.out();
  if (o.grate) s += grateView(K, t, Ls, o);
  s += motes(K, t, [cx + 2, 1.8, 0], [4, 1.2, 1.2], 20, 59060, "#e8f4f0");
  s = flashback(s, K) + vignette(0.18);
  return s + gradeFrame(K, mode, Ls, { lift: 0.0, noLights: true, amt: o.grate ? 0.56 : 0.30 });
}
// S6: the grate from below: a shaft 0.6 x 0.9 rising 1.2 m from the crown to a cast-iron grate (7 bars 4 cm, gaps 8 cm) against a white afternoon sky,
// tipa leaves and the underside of a police car's bumper at one end; the bars throw light bars on the boat, tinted by policeAt (red, blue, red) as it passes (0.9 s)
function grateView(K, t, Ls, o) {
  const sx = o.grateAt ?? 0, top = 2.93 + 1.2; let s = "";
  s += pg(K, [[sx - 0.3, top + 0.002, -0.45], [sx + 0.3, top + 0.002, -0.45], [sx + 0.3, top + 0.002, 0.45], [sx - 0.3, top + 0.002, 0.45]], "#fffbe8");
  for (let i = 0; i < 6; i++) { const q = proj(K, [sx - 0.2 + 0.4 * h2(i, 1, 99), top + 0.01, -0.4 + 0.8 * h2(i, 2, 99)]), zz = toCam(K, [sx, top, 0])[2]; if (q && zz > 0.3) s += shape(ell(q[0], q[1], 0.09 * K.f3 / zz, 0.05 * K.f3 / zz, 8), "#3a7a3a", { seed: 9500 + i, w: 1.6 }); }
  s += bx(K, Ls, [sx - 0.3, top + 0.02, 0.2], [sx + 0.3, top + 0.35, 0.45], "#d8dce0", 9510, { w: 2, cols: { bottom: "#8a8e96" } });
  for (let i = 0; i < 7; i++) { const z = -0.42 + i * 0.14; s += bx(K, Ls, [sx - 0.34, top - 0.04, z], [sx + 0.34, top, z + 0.04], "#2e2e34", 9520 + i, { w: 1.4 }); }
  // item 10: the 8 cm gaps of the grate throw crisp light bars (#fff4d0 at 0.50) across boat 1, moving bow -> stern in 0.9 s, tinted red / blue / red (0.3 s each)
  const u = clamp(o.slide ?? 0), P = policeAt(t, { cars: 10 }), b1 = o.boat1 || [2.5, WY, 0.2], bx0 = b1[0] - 1.5, bx1 = b1[0] + 1.5, tintC = u < 1 / 3 ? SC.pred : u < 2 / 3 ? SC.pblue : SC.pred, barC = mix("#fff4d0", tintC, 0.42), yb = WY + 0.42;
  { const xf = bx1 + 0.35 - u * (bx1 - bx0 + 0.7); for (let k = -5; k <= 5; k++) { const xa = Math.max(bx0 + 0.05, xf + k * 0.12 - 0.04), xb = Math.min(bx1 - 0.1, xf + k * 0.12 + 0.04); if (xb <= xa) continue; s += pg(K, [[xa, yb, b1[2] - 0.7], [xb, yb, b1[2] - 0.7], [xb, yb, b1[2] + 0.7], [xa, yb, b1[2] + 0.7]], barC, `opacity="0.5" style="mix-blend-mode:screen"`); }
    const bell = Math.exp(-(((u - 0.62) / 0.24) ** 2)), wash = 0.015 + 0.38 * bell; s += `<rect width="1080" height="1920" fill="${tintC}" opacity="${n(wash)}" style="mix-blend-mode:screen"/>`; }
  const q = proj(K, [sx + 0.2, top + 0.2, 0.3]), zz = toCam(K, [sx, top, 0])[2]; if (q && zz > 0.3) s += pool(q[0], q[1], 0.5 * K.f3 / zz, 0.4 * K.f3 / zz, P.x < 0.5 ? SC.pred : SC.pblue, 0.45);
  return s;
}

// ================================================================ S7 THE MANHOLE CORNER (shot 36): FLASHBACK over NOON_OUT at 4:50 p.m.
// manhole at (0,0,0) in the street, the kerb 1.2 m behind it (z +1.2), a plain white high-roof van 1.0 m away (sliding door open toward the hole)
export function manhole(K, t, o = {}) {
  const Ls = [Lt("NOON_OUT", [-20, 30, -10], { R: 60, k: 1.3, amb: LIGHT.NOON_OUT.amb })], S = bin(K); let s = skyFill(K, "NOON_OUT", t);
  // cobbles (granite #6e6a70), kerb, sidewalk of baldosa, low iron fence, the chamfered corner house (ochava) with ivy
  s += softPlane(K, Ls, [[-30, 0, -12], [30, 0, -12], [30, 0, 1.2], [-30, 0, 1.2]], [0, 1, 0], SC.cobble, 8101, { w: 0 });
  { let c = ""; for (let r = 0; r < 26; r++) for (let i = 0; i < 40; i++) { const z = -9 + r * 0.4 + (i % 2) * 0.2, x = -8 + i * 0.4 + (r % 2) * 0.2, q = P3(K, [[x, 0.002, z], [x + 0.34, 0.002, z], [x + 0.34, 0.002, z + 0.32], [x, 0.002, z + 0.32]]); if (q && onScr(q, 20)) c += `M${q.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}Z`; } s += `<path d="${c}" fill="none" stroke="#4a464e" stroke-width="2" opacity="0.8"/>`; }
  s += bx(K, Ls, [-30, 0, 1.2], [30, 0.15, 1.4], "#9a9a98", 8102, { w: 1.6 }) + baldosa(K, Ls, -24, 24, 1.4, 4.2, 0.15, 8103);
  { const S_ = []; for (let x = -14; x < 14; x += 0.22) S_.push([[x, 0.15, 4.2], [x, 0.9, 4.2]]); s += segs3(K, S_, "#2a2a30", 0.02, 0.95, 3) + segs3(K, [[[-14, 0.88, 4.2], [14, 0.88, 4.2]], [[-14, 0.25, 4.2], [14, 0.25, 4.2]]], "#2a2a30", 0.025, 0.95, 3.4); }
  s += softPlane(K, Ls, [[-14, 0, 8], [14, 0, 8], [14, 6.0, 8], [-14, 6.0, 8]], [0, 0, -1], SC.render, 8104, { w: 2.4 }) + softPlane(K, Ls, [[-14, 0, 8], [-14, 0, 8], [-14, 0, 8], [-14, 0, 8]], [0, 0, -1], SC.render, 8105, { w: 0 });
  { const wn = []; for (let x = -12; x < 12; x += 3.6) { if (Math.abs(x) < 2) continue; wn.push([[x, 1.4, 7.99], [x + 1.2, 1.4, 7.99], [x + 1.2, 3.0, 7.99], [x, 3.0, 7.99]], [[x, 3.9, 7.99], [x + 1.2, 3.9, 7.99], [x + 1.2, 5.3, 7.99], [x, 5.3, 7.99]]); } for (const w of wn) s += pg(K, w, "#7a8aa8", `stroke="${PAL.ink}" stroke-width="2.4"`);
    s += pg(K, [[-2, 0, 7.99], [2, 0, 7.99], [2, 2.3, 7.99], [-2, 2.3, 7.99]], "#3a7a4a", `stroke="${PAL.ink}" stroke-width="3"`) + segs3(K, Array.from({ length: 16 }, (_, i) => [[-2 + i * 0.25, 0.1, 7.98], [-2 + i * 0.25, 2.2, 7.98]]), "#2a5a3a", 0.02, 0.9, 3);
    // ivy on the cream wall
    for (let i = 0; i < 34; i++) { const x = -12 + h2(i, 1, 81) * 8, y = 0.6 + h2(i, 2, 81) * 4.8, q = proj(K, [x, y, 7.97]), zz = toCam(K, [x, y, 8])[2]; if (q && zz > 0.5) { const r = clamp(0.5 * K.f3 / zz, 6, 90) * (0.5 + h2(i, 3, 81)); s += shape(ell(q[0], q[1], r, r * 0.8, 8), i % 2 ? SC.ivy : "#5a7a46", { seed: 8110 + i, w: 1.4, jit: r * 0.1 }); } } }
  // the plane tree, the BA trash basket, a kid's bicycle on the fence, a sprinkler ticking in a front garden
  s += tipa(K, Ls, 5.0, 3.6, 8200, t, { n: 12 }).replace(/#e8c13a/g, "#9aa07a");
  S.add([-3.2, 0, 1.6], cyl(K, Ls, [-3.2, 0, 1.6], 0.03, 0, 1.0, "#3a3a44", 8301, { w: 1.4, cap: false }) + cyl(K, Ls, [-3.2, 0, 1.6], 0.2, 1.0, 1.35, "#2a5a8a", 8302, { w: 1.8, r1: 0.25 }));
  S.add([-1.0, 0.1, 4.0], ink3(K, [[-1.6, 0.15, 4.1], [-1.3, 0.55, 4.1], [-1.0, 0.15, 4.1]], { w: 3, col: "#c8302c" }) + ink3(K, [[-1.3, 0.55, 4.1], [-1.25, 0.8, 4.1]], { w: 3, col: "#c8302c" }) + `<g/>` + [[-1.6, 0.15], [-1.0, 0.15]].map(([x, y]) => { const q = proj(K, [x, y, 4.1]), zz = toCam(K, [x, y, 4.1])[2]; return q && zz > 0.3 ? `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(0.17 * K.f3 / zz)}" fill="none" stroke="#1c1a28" stroke-width="${n(Math.max(2, 0.025 * K.f3 / zz))}"/>` : ""; }).join(""));
  { const tk = Math.floor(t * 4) % 8, a = tk / 8 * 0.9; for (let i = 0; i < 8; i++) { const ang = -0.3 + a * (i % 3) * 0.3 + i * 0.14; s += ink3(K, [[3.0, 0.1, 6.0], [3.0 + Math.cos(ang) * 0.6, 0.5 + 0.1 * Math.sin(i), 6.0 + Math.sin(ang) * 0.1 + 0.1], [3.0 + Math.cos(ang) * 1.3, 0.05, 6.1]], { w: 1.8, col: "#cfe4f0", op: 0.8 }); } }
  // the plain white high-roof van (no logo), its sliding door open toward the hole
  { const vx0 = 0.5, vx1 = 5.3, vz0 = -3.1, vz1 = -1.0; S.add([2.9, 1, -2], shadowRect(K, vx0, vx1, vz0, vz1, 0.28) + bx(K, Ls, [vx0, 0.3, vz0], [vx1, 2.4, vz1], "#f2f2ee", 8401, { w: 2.2 }) + bx(K, Ls, [vx0 + 3.3, 1.0, vz1 - 0.01], [vx1 - 0.1, 1.9, vz1 + 0.01], "#4e5a6e", 8402, { w: 1.4 }) + [[vx0 + 0.6, vz0 + 0.1], [vx1 - 0.7, vz0 + 0.1], [vx0 + 0.6, vz1 - 0.1], [vx1 - 0.7, vz1 - 0.1]].map(([x, z], i) => cyl(K, Ls, [x, 0, z], 0.36, 0, 0.001, "#1c1c22", 8410 + i, { w: 1.4, cap: false })).join("")
    + (() => { const dv = ease(clamp((o.door ?? 1))), dx = vx0 + 0.6 + 1.5 * (1 - dv) * 0; return slab(K, Ls, [vx0 + 0.9, 0.35, vz1 + 0.02], [1.3, 0, 0], [0, 1.85, 0], [0, 0, 0.05], "#e8e8e4", 8420, { w: 2 }) + pg(K, [[vx0 + 0.5, 0.4, vz1 + 0.01], [vx0 + 0.9, 0.4, vz1 + 0.01], [vx0 + 0.9, 2.2, vz1 + 0.01], [vx0 + 0.5, 2.2, vz1 + 0.01]], "#2a2a32"); })()); }
  // the manhole: cast-iron lid dia 0.65 #3a3a40, radial + ring ribs (no text); it lifts 0.12 m and slides 0.4 m
  { const u = ease(clamp(o.lid ?? 0)), lift = 0.12 * ramp(u, 0, 0.4), slide = 0.4 * ramp(u, 0.4, 1), c = [0.0 + slide, lift, 0 + 0.0];
    s += pg(K, circ3([0, 0.003, 0], [1, 0, 0], [0, 0, 1], 0.33, 20), u > 0.05 ? "#0a0a1e" : "#2e2e34", `stroke="${PAL.ink}" stroke-width="3"`);
    const R_ = (r_, y) => circ3([c[0], y, c[2]], [1, 0, 0], [0, 0, 1], r_, 22); s += pgi(K, R_(0.325, c[1] + 0.004), "#3a3a40", { seed: 8501, w: 2.6 });
    for (const r_ of [0.25, 0.17, 0.09]) { const q = P3(K, R_(r_, c[1] + 0.006)); if (q) s += `<path d="${pth(q)}Z" fill="none" stroke="#24242a" stroke-width="3"/>`; }
    for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; s += ink3(K, [[c[0] + Math.cos(a) * 0.04, c[1] + 0.006, c[2] + Math.sin(a) * 0.04], [c[0] + Math.cos(a) * 0.31, c[1] + 0.006, c[2] + Math.sin(a) * 0.31]], { w: 2.6, col: "#24242a" }); }
    if (u > 0.05) { const rim = P3(K, [[c[0] - 0.33, c[1], c[2]], [c[0] + 0.33, c[1], c[2]], [c[0] + 0.33, 0, c[2]], [c[0] - 0.33, 0, c[2]]]); if (rim) s += `<path d="${pth(rim)}Z" fill="#2a2a30" opacity="0.7"/>`; } }
  // a sleeping dog on the warm cobbles that lifts its head; leaves
  { const hd = (o.dogHead ?? Math.max(0, Math.sin(t * 0.8))) * 0.18, q = proj(K, [-2.8, 0.2, 0.3]), zz = toCam(K, [-2.8, 0.2, 0.3])[2]; if (q && zz > 0.5) { const r = 0.3 * K.f3 / zz; S.put(zz, shape(ell(q[0], q[1], r * 1.3, r * 0.55, 12), "#b88a58", { seed: 8601, w: 2 }) + shape(ell(q[0] - r * 1.2, q[1] - r * (0.15 + hd), r * 0.5, r * 0.4, 10), "#a87a48", { seed: 8602, w: 2 }) + shape(ell(q[0] - r * 1.35, q[1] - r * (0.4 + hd), r * 0.18, r * 0.3, 8), "#6a4a30", { seed: 8603, w: 1.6 })); } }
  putFigs(K, S, o.figs); s += S.out();
  { let f = ""; for (let i = 0; i < 6; i++) { const u2 = ((t * 0.1 + h2(i, 1, 82)) % 1), p = [-6 + h2(i, 2, 82) * 12 + 0.6 * Math.sin(t * 1.3 + i), 5.5 - u2 * 5.3, 2 + h2(i, 3, 82) * 5], c = toCam(K, p); if (c[2] < 0.6) continue; const q = scrK(K, c), r = clamp(0.08 * K.f3 / c[2], 2, 14); f += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(r)}" ry="${n(r * 0.6)}" fill="#7a8a4a" transform="rotate(${n(t * 90 + i * 40)} ${n(q[0])} ${n(q[1])})"/>`; } s += f; }
  s = flashback(s, K) + vignette(0.18);
  return s + gradeFrame(K, "NOON_OUT", Ls, { amt: 0.03, noLights: true });
}

// ================================================================ S8 THE KITCHEN, NIGHT (shots 37, 38)
// x -1.5..1.5, z 0..2.6 (back wall), ceiling 2.6; the stove-hood lamp at (-1.0, 1.6, 2.35) is the one warm source
export function kitchen(K, t, o = {}) {
  const mode = "KITCHEN", Ls = [Lt(mode, [-1.0, 1.6, 2.2], { R: 2.3, k: 1.3, hot: "#ffcf7a", glow: 1, gr: 360 }), Lt(mode, [0, 2.2, 1.0], { R: 4, k: 0.12, hot: "#cfe0ff", glow: 0 })], S = bin(K); let s = "";
  const wallF = (P, nr, sd) => softPlane(K, Ls, P, nr, SC.kitchenY, sd, { w: 0 });
  s += softPlane(K, Ls, [[-1.5, 0, 0], [1.5, 0, 0], [1.5, 0, 2.6], [-1.5, 0, 2.6]], [0, 1, 0], "#c8c0a8", 9001, { w: 0 }) + softPlane(K, Ls, [[-1.5, 2.6, 0], [1.5, 2.6, 0], [1.5, 2.6, 2.6], [-1.5, 2.6, 2.6]], [0, -1, 0], "#e8e4d8", 9002, { w: 0 });
  { const S_ = []; for (let x = -1.5; x < 1.5; x += 0.3) for (let z = 0; z < 2.6; z += 0.3) { S_.push([[x, 0.003, z], [x + 0.3, 0.003, z]], [[x, 0.003, z], [x, 0.003, z + 0.3]]); } s += segs3(K, S_, "#a8a090", 0.006, 0.7, 2); }
  const walls = [[[[-1.5, 0, 2.6], [1.5, 0, 2.6], [1.5, 2.6, 2.6], [-1.5, 2.6, 2.6]].reverse(), [0, 0, -1], (u, y) => [u, y, 2.6 - 0.002], -1.5, 3, 1], [[[-1.5, 0, 0], [-1.5, 0, 2.6], [-1.5, 2.6, 2.6], [-1.5, 2.6, 0]], [1, 0, 0], (u, y) => [-1.5 + 0.002, y, u], 0, 2.6, 1], [[[1.5, 0, 2.6], [1.5, 0, 0], [1.5, 2.6, 0], [1.5, 2.6, 2.6]], [-1, 0, 0], (u, y) => [1.5 - 0.002, y, 2.6 - u], 0, 2.6, 1], [[[1.5, 0, 0], [-1.5, 0, 0], [-1.5, 2.6, 0], [1.5, 2.6, 0]], [0, 0, 1], (u, y) => [1.5 - u, y, 0.002], 0, 3, 1]];
  for (const [P, nr, F, u0, w] of walls) { if (vdot(nr, vsub(K.C, cen(P))) <= 0) continue; const lo = [P[0], P[1], [P[1][0], 1.5, P[1][2]], [P[0][0], 1.5, P[0][2]]]; s += softPlane(K, Ls, P, nr, SC.kitchenY, 9010 + nr[0] * 3 + nr[2], { w: 0 });
    const tl = P.map((p) => [p[0], Math.min(p[1], 1.5), p[2]]); const Ptile = [P[0], P[1], [P[1][0], 1.5, P[1][2]], [P[0][0], 1.5, P[0][2]]]; s += softPlane(K, Ls, Ptile, nr, "#f4f6f4", 9020 + nr[0] * 3 + nr[2], { w: 1.6 });
    const G = [], e = vscale(nr, 0.003); const Uv = vnorm(vsub(P[1], P[0])), len = Math.hypot(...vsub(P[1], P[0])); for (let u = 0.15; u < len; u += 0.15) G.push([vadd(vadd(P[0], Uv, u), e), vadd(vadd(vadd(P[0], Uv, u), [0, 1.5, 0]), e)]); for (let y = 0.15; y < 1.5; y += 0.15) G.push([vadd(vadd(P[0], [0, y, 0]), e), vadd(vadd(vadd(P[0], Uv, len), [0, y, 0]), e)]); s += segs3(K, G, "#b8c0bc", 0.004, 0.8, 1.6);
    s += pg(K, [vadd(vadd(P[0], [0, 1.05, 0]), e), vadd(vadd(vadd(P[0], Uv, len), [0, 1.05, 0]), e), vadd(vadd(vadd(P[0], Uv, len), [0, 1.2, 0]), e), vadd(vadd(P[0], [0, 1.2, 0]), e)], "#4a9a9a"); }
  // back wall: stove + hood (x -1.0), the sink + window x 0..1.0 (sill 1.05) with a net curtain, a neighbour's lit window across the light well
  s += bx(K, Ls, [-1.45, 0, 2.0], [-0.55, 0.9, 2.58], "#e8e8e4", 9101, { w: 2 }) + [0, 1, 2, 3].map((i) => cyl(K, Ls, [-1.25 + (i % 2) * 0.4, 0, 2.2 + (i > 1 ? 0.2 : 0)], 0.09, 0.9, 0.92, "#2a2a30", 9110 + i, { w: 1.4 })).join("") + bx(K, Ls, [-1.45, 1.55, 2.2], [-0.55, 1.85, 2.58], "#c8ccd0", 9120, { w: 2 }) + bx(K, Ls, [-1.15, 1.85, 2.4], [-0.85, 2.5, 2.58], "#c8ccd0", 9121, { w: 2 });
  { const wp = [[0, 1.05, 2.595], [1.0, 1.05, 2.595], [1.0, 2.1, 2.595], [0, 2.1, 2.595]].reverse(); if (K.C[2] < 2.595) { s += pg(K, [[0, 1.05, 2.59], [1.0, 1.05, 2.59], [1.0, 2.1, 2.59], [0, 2.1, 2.59]], "#2a3a78", `stroke="${PAL.ink}" stroke-width="3"`); s += pg(K, [[0.62, 1.5, 2.585], [0.8, 1.5, 2.585], [0.8, 1.8, 2.585], [0.62, 1.8, 2.585]], "#ffd890", `stroke="${PAL.ink}" stroke-width="1.6"`) + pg(K, [[0.1, 1.9, 2.585], [0.9, 1.9, 2.585], [0.9, 2.0, 2.585], [0.1, 2.0, 2.585]], "#e8f0ff", `opacity="0.0"`);
      const br = 0.012 * Math.sin(t * 0.8); s += pg(K, [[0.0, 1.1 + br, 2.58], [1.0, 1.1 + br, 2.58], [1.0, 2.1, 2.58], [0.0, 2.1, 2.58]], "#f4f6f4", `opacity="0.35"`) + segs3(K, Array.from({ length: 11 }, (_, i) => [[0.09 * i + 0.02, 1.1 + br, 2.575], [0.09 * i + 0.02, 2.1, 2.575]]), "#ffffff", 0.01, 0.5, 2.4); } }
  s += bx(K, Ls, [0.0, 0, 2.0], [1.0, 0.9, 2.58], "#f0f0ec", 9130, { w: 2 }) + bx(K, Ls, [0.1, 0.84, 2.1], [0.9, 0.92, 2.5], "#b8bcc2", 9131, { w: 1.6 });
  // the wall clock with a seconds hand, the child's crayon drawing, the fridge on the right wall
  { const c = R.decal(K, [-0.3, 2.2, 2.585], [1, 0, 0], [0, -1, 0], 0.0015, () => clockD(7, 22, t % 60, 66), { minZ: 0.3, nr: [0, 0, -1] }); if (c) s += c.svg; }
  s += bx(K, Ls, [1.0, 0, 0.5], [1.5, 1.75, 1.2], "#f2f2ee", 9201, { w: 2.2 }) + bx(K, Ls, [0.995, 1.2, 0.5], [1.0, 1.23, 1.2], "#c8ccd0", 9202, { w: 1.4 }) + [0, 1, 2].map((i) => cyl(K, Ls, [0.99, 0, 0.6 + i * 0.22], 0.025, 1.4 + i * 0.1, 1.42 + i * 0.1, ["#d8282a", "#2a5ae0", "#e8c030"][i], 9210 + i, { w: 1 })).join("");
  { const d = R.decal(K, [0.995, 1.5, 0.75], [0, 0, 1], [0, -1, 0], 0.0007, () => `<rect width="300" height="220" fill="#fffdf4" stroke="${PAL.ink}" stroke-width="3"/><path d="M60,170V100L150,40L240,100V170Z" fill="#e8a060" stroke="#c8302c" stroke-width="5"/><rect x="130" y="110" width="40" height="60" fill="#5a7ab8"/><circle cx="250" cy="40" r="22" fill="#f0c820"/>`, { minZ: 0.3, nr: [-1, 0, 0] }); if (d) s += d.svg; }
  // the Formica table with a chrome edge, mate gourd + bombilla, thermos, sugar bowl; the chair with the man's brown suede jacket under the hood light
  const tb = [-0.2, 0.75, 1.3]; S.add(tb, bx(K, Ls, [-0.7, 0.72, 0.95], [0.3, 0.76, 1.65], SC.formica, 9301, { w: 2 }) + bx(K, Ls, [-0.71, 0.715, 0.94], [0.31, 0.725, 1.66], "#c8ccd0", 9302, { w: 1.4 }) + [[-0.68, 0.97], [0.28, 0.97], [-0.68, 1.63], [0.28, 1.63]].map(([x, z], i) => bx(K, Ls, [x - 0.02, 0, z - 0.02], [x + 0.02, 0.72, z + 0.02], "#c8ccd0", 9310 + i, { w: 1.2 })).join("")
    + cyl(K, Ls, [-0.45, 0, 1.2], 0.045, 0.76, 0.85, SC.mate, 9320, { w: 1.6, r1: 0.05 }) + ink3(K, [[-0.44, 0.84, 1.2], [-0.4, 0.92, 1.18]], { w: 2.4, col: "#c8ccd0" }) + cyl(K, Ls, [-0.1, 0, 1.45], 0.05, 0.76, 1.0, "#c8ccd0", 9321, { w: 1.6 }) + cyl(K, Ls, [0.15, 0, 1.25], 0.06, 0.76, 0.82, "#f4f4f0", 9322, { w: 1.6 }));
  S.add([-0.75, 0.5, 1.85], bx(K, Ls, [-0.98, 0.45, 1.62], [-0.52, 0.5, 2.08], "#6a4a30", 9330, { w: 1.8 }) + bx(K, Ls, [-0.96, 0.5, 2.04], [-0.54, 0.95, 2.08], "#6a4a30", 9331, { w: 1.8 }) + [[-0.97, 1.63], [-0.53, 1.63], [-0.97, 2.07], [-0.53, 2.07]].map(([x, z], i) => bx(K, Ls, [x - 0.015, 0, z - 0.015], [x + 0.015, 0.45, z + 0.015], "#8a8e96", 9332 + i, { w: 1.2 })).join("") + pgi(K, [[-0.98, 0.95, 2.03], [-0.52, 0.95, 2.03], [-0.5, 0.45, 2.03], [-1.0, 0.45, 2.03]], SC.suede, { seed: 9340, w: 2.2 }) + pg(K, [[-0.98, 0.95, 2.025], [-0.52, 0.95, 2.025], [-0.5, 0.7, 2.025], [-1.0, 0.7, 2.025]], mix(SC.suede, "#4a2a18", 0.3), `opacity="0.6"`));
  // the wall phone (cream, blank keys, coiled cord, swinging in 38) on the left wall beside the door frame; a lipstick-marked cup in the drying rack
  { const sw = (o.cord ?? 0) * Math.sin(t * 5) * 0.12, d = R.decal(K, [-1.49, 1.65, 1.0], [0, 0, 1], [0, -1, 0], 0.0012, () => deskPhoneD({}).replace(/<g transform="translate\(0 [^)]*\)">/, "<g>"), { minZ: 0.3, nr: [1, 0, 0] }); if (d) s += d.svg; S.put(toCam(K, [-1.45, 1.3, 1.2])[2] - 0.05, tube3(K, Array.from({ length: 12 }, (_, i) => [-1.46 + 0.06 * Math.sin(i * 1.2), 1.45 - i * 0.09 + 0.01, 1.1 + sw * (i / 11) + 0.02 * Math.cos(i * 1.4)]), 0.012, SC.cord, 9350, { hi: false })); }
  S.add([0.5, 0.95, 2.3], cyl(K, Ls, [0.4, 0, 2.3], 0.06, 0.92, 1.05, "#f4f4f0", 9360, { w: 1.4 }) + pg(K, circ3([0.4, 1.03, 2.3], [1, 0, 0], [0, 0, 1], 0.06, 8, 0.01), "#c82840", ""));
  putFigs(K, S, o.figs); s += S.out();
  { const a = t * 2.4, q = proj(K, [-1.0 + Math.cos(a) * 0.28, 1.5 + 0.12 * Math.sin(a * 1.7), 2.25 + Math.sin(a) * 0.12]), zz = toCam(K, [-1.0, 1.5, 2.2])[2]; if (q && zz > 0.3) s += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(clamp(0.025 * K.f3 / zz, 2, 18))}" ry="${n(clamp(0.015 * K.f3 / zz, 1.4, 11))}" fill="#e8dcc0" stroke="${PAL.ink}" stroke-width="1.4" transform="rotate(${n(Math.sin(a * 8) * 40)} ${n(q[0])} ${n(q[1])})"/>`; }
  // the hood lamp pool on the table (250 px) + its glow
  { const q = proj(K, [-0.3, 0.77, 1.3]), zz = toCam(K, [-0.3, 0.77, 1.3])[2]; if (q && zz > 0.3) s += pool(q[0], q[1], 125 * (K.f3 / 1100) * (1.6 / zz) * 1.0 * 1.4, 70 * (K.f3 / 1100) * (1.6 / zz) * 1.4, "#ffcf7a", 0.55); const l = proj(K, [-1.0, 1.58, 2.35]); if (l) s += pool(l[0], l[1], 200, 200, "#ffcf7a", 0.6); }
  if (o.insert) s += "";
  return s + gradeFrame(K, mode, Ls, { holes: [], lift: o.lift, amt: o.gamt });
}

// ================================================================ props in design px (1 unit = 1 mm of the real object unless said; base at (0,0))
// the loot duffel (item 14): a soft barrel 700 x 300 x 300 mm with ellipse ends, a 40 mm sag between two webbing handles, zip + silver pull, the stripe following the curve, 4 creases.
// "empty" (alias "flat") = 80 mm high with 3 folds; "split" = the side seam torn 350 mm, a pale lining edge, 6 bundles out. origin = base centre, 1 unit = 1 mm
export function duffelD(state = "full") {
  const emp = state === "flat" || state === "empty", split = state === "split", h = emp ? 80 : 300, sag = emp ? 0 : 40; let s = "";
  s += `<ellipse cx="0" cy="6" rx="${emp ? 380 : 400}" ry="${emp ? 14 : 24}" fill="#1a1030" opacity="0.3"/>`;
  if (emp) {
    s += `<path d="M-350,0Q-372,-40 -330,-70Q-200,-96 -60,-70Q60,-92 200,-72Q350,-80 352,-30Q360,0 340,0Z" fill="${SC.duffel}" stroke="${PAL.ink}" stroke-width="4" stroke-linejoin="round"/><path d="M-340,-10Q0,-30 345,-12L340,0H-350Z" fill="${SC.duffelD}" opacity="0.8"/>`;
    s += `<path d="M-250,-60Q-210,-40 -240,-14M-30,-72Q10,-40 -20,-10M180,-70Q220,-44 190,-14" fill="none" stroke="${SC.duffelD}" stroke-width="5" stroke-linecap="round"/><path d="M-120,-76Q80,-86 240,-72" fill="none" stroke="#c8ccd2" stroke-width="4" stroke-dasharray="7 4"/><path d="M-340,-36Q0,-52 346,-36" stroke="${SC.stripe}" stroke-width="12" fill="none" opacity="0.9"/>`;
    return s;
  }
  const top = (x) => -h + sag * Math.max(0, 1 - Math.abs(x) / 160) * 0 + sag * Math.exp(-((x / 150) ** 2)) * 1;   // 40 mm dip between the handles (x -150 .. 150 at the middle)
  const T = []; for (let x = -330; x <= 330; x += 30) T.push([x, -h + sag * (1 - (x / 330) ** 2) * 0.0 + sag * Math.exp(-((x / 160) ** 2))]);
  const topD = T.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join("");
  s += `<path d="${topD}Q372,${-h * 0.5} 352,0H-352Q-372,${-h * 0.5} -330,${-h}Z" fill="${SC.duffel}" stroke="${PAL.ink}" stroke-width="4" stroke-linejoin="round"/>`;
  s += `<ellipse cx="344" cy="${-h / 2}" rx="40" ry="${h / 2 - 4}" fill="#33466a" stroke="${PAL.ink}" stroke-width="4"/><path d="M322,${-h * 0.8}Q344,${-h * 0.5} 322,${-h * 0.2}" fill="none" stroke="${SC.duffelD}" stroke-width="4"/>`;   // the right end cap
  s += `<path d="M-340,${-h * 0.34}Q0,${-h * 0.34 + sag * 0.7} 330,${-h * 0.34}V${-h * 0.5}Q0,${-h * 0.5 + sag * 0.7} -340,${-h * 0.5}Z" fill="${SC.stripe}" opacity="0.92"/>`;   // the stripe follows the sag
  s += `<path d="M-340,0Q-200,${-h * 0.16} 0,${-h * 0.14}T346,0V10H-348Z" fill="${SC.duffelD}" opacity="0.8"/>`;
  s += `<path d="${T.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1] + 14}`).join("")}" fill="none" stroke="#c8ccd2" stroke-width="5" stroke-dasharray="9 5"/><rect x="${split ? -300 : 70}" y="${-h + sag * 0.35 + 3}" width="42" height="22" rx="8" fill="#d8dce2" stroke="${PAL.ink}" stroke-width="3"/>`;   // zip + silver pull
  for (const [x, y, a] of [[-240, -h * 0.55, -20], [-80, -h * 0.4, 12], [120, -h * 0.5, -14], [250, -h * 0.32, 18]]) s += `<path d="M${x},${y}q${28 * Math.cos(a * PI / 180)},${-30} ${70 * Math.cos(a * PI / 180)},${10 + a * 0.6}" fill="none" stroke="${SC.duffelD}" stroke-width="6" stroke-linecap="round" opacity="0.9"/>`;   // 4 creases
  for (const hx of [-150, 150]) s += `<path d="M${hx - 50},${-h + sag * Math.exp(-((hx / 160) ** 2)) + 4}Q${hx},${-h - 150} ${hx + 50},${-h + sag * Math.exp(-((hx / 160) ** 2)) + 4}" fill="none" stroke="#1a1a22" stroke-width="22" stroke-linecap="round"/><path d="M${hx - 50},${-h + sag * Math.exp(-((hx / 160) ** 2)) + 4}Q${hx},${-h - 150} ${hx + 50},${-h + sag * Math.exp(-((hx / 160) ** 2)) + 4}" fill="none" stroke="#3a3a46" stroke-width="10" stroke-linecap="round"/>`;   // two webbing handles
  if (split) { const xs = [-170, -110, -50, 10, 70, 130]; let tear = `M-200,${-h * 0.72}`; for (let i = 0; i < 12; i++) tear += `L${-200 + (i + 1) * 29},${-h * (0.5 + 0.22 * ((i % 2) ? 1 : -0.3) * (i % 3 ? 1 : 0.5))}`; tear += `L150,${-h * 0.5}L140,${-h * 0.2}L-195,${-h * 0.25}Z`;
    s += `<path d="${tear}" fill="#e8e4d8" stroke="${PAL.ink}" stroke-width="3" stroke-linejoin="bevel"/><path d="M-190,${-h * 0.3}L140,${-h * 0.28}L130,${-h * 0.5}L-185,${-h * 0.6}Z" fill="#6a5a3a" opacity="0.5"/>`;
    xs.forEach((x, i) => { s += `<g transform="translate(${x} ${-h * 0.4 + 40 + (i % 2) * 22}) rotate(${-14 + i * 6}) scale(0.9)">${bundleD({ band: i % 3 === 0 ? SC.mustard : SC.band })}</g>`; }); }
  return s;
}
export const duffelSvg = (o = {}) => duffelD(o.state || "full");
// one safe deposit door (steel, 2 brass keyholes, blank plate, drop handle): closed | open | drawer. 300 x 210 mm, origin = top-left
export function boxDoorD(state = "closed") {
  let s = `<rect x="0" y="0" width="300" height="210" fill="${SC.steelD}" stroke="${PAL.ink}" stroke-width="4"/>`;
  if (state === "closed") s += `<rect x="12" y="12" width="276" height="186" fill="${SC.steel}" stroke="${PAL.ink}" stroke-width="2.4"/><circle cx="66" cy="110" r="9" fill="${SC.keyhole}" stroke="${PAL.ink}" stroke-width="2"/><circle cx="234" cy="110" r="9" fill="${SC.keyhole}" stroke="${PAL.ink}" stroke-width="2"/><rect x="108" y="68" width="84" height="66" fill="${SC.brass}" stroke="${PAL.ink}" stroke-width="2.4"/><path d="M138,170h24v-18h-24Z" fill="${SC.brassD}" stroke="${PAL.ink}" stroke-width="2"/>`;
  else if (state === "open") s += `<rect x="12" y="12" width="276" height="186" fill="${SC.hole}"/><path d="M12,12L-70,40V170L12,198Z" fill="#a3a9b3" stroke="${PAL.ink}" stroke-width="3"/><path d="M12,12L-70,40V44L12,16Z" fill="${SC.steelD}"/>`;
  else s += `<rect x="12" y="12" width="276" height="186" fill="${SC.hole}"/><path d="M12,30H288L330,10H60Z" fill="#c8ccd2" stroke="${PAL.ink}" stroke-width="3"/><rect x="12" y="30" width="276" height="150" fill="#a3a9b3" stroke="${PAL.ink}" stroke-width="3"/><rect x="108" y="64" width="84" height="40" fill="${SC.brass}" stroke="${PAL.ink}" stroke-width="2.4"/><path d="M288,30L330,10V160L288,180Z" fill="${SC.steelD}" stroke="${PAL.ink}" stroke-width="3"/>`;
  return s;
}
export const boxDoorSvg = (o = {}) => boxDoorD(o.state || "closed");
export const deskPhoneSvg = (o = {}) => deskPhoneD(o);
export const clockSvg = (o = {}) => clockD(...(o.time || [12, 20, 0]));
// the evidence bag (S10): clear zip bag 250 x 350 mm, red tamper strip, a white label with 4 blank ruled lines, 2 long soft highlight bands
export function bagD(o = {}) {
  const k = o.k ?? 1; let s = `<rect x="0" y="0" width="250" height="350" rx="6" fill="#dfe8ec" fill-opacity="0.35" stroke="#b8c8d0" stroke-width="${n(3 * k)}"/><rect x="0" y="0" width="250" height="24" fill="${SC.red}" stroke="${PAL.ink}" stroke-width="${n(2 * k)}"/><path d="M6,48H244" stroke="#8aa0aa" stroke-width="${n(3 * k)}" stroke-dasharray="${n(10 * k)} ${n(4 * k)}"/>`;
  s += `<g transform="translate(20 38) scale(0.998)">${noteD({ k: k * 1.0, pin: false })}</g>`.replace(/^/, "");
  s += `<rect x="150" y="288" width="92" height="54" fill="#ffffff" stroke="${PAL.ink}" stroke-width="${n(2 * k)}"/>` + [0, 1, 2, 3].map((i) => `<path d="M156,${302 + i * 11}H236" stroke="#9aa0a8" stroke-width="${n(1.6 * k)}"/>`).join("");
  s += `<path d="M20,20L90,20L40,330L8,330Z" fill="#ffffff" opacity="0.30"/><path d="M130,20L156,20L110,330L90,330Z" fill="#ffffff" opacity="0.22"/>`;
  return s;
}
export const bagSvg = (o = {}) => bagD(o);
// a gold watch (case 38 mm, link bracelet, white dial, 12 ticks, glint), a dollar bundle 156 x 66 mm, a crowbar, a hammer drill, a mate set, a sniper rifle
export function goldWatchD(o = {}) {
  let s = `<path d="M-30,-60L30,-60L24,-20H-24Z M-30,60L30,60L24,20H-24Z" fill="${SC.gold}" stroke="${PAL.ink}" stroke-width="3"/>` + [-52, -44, 44, 52].map((y) => `<path d="M-26,${y}H26" stroke="${SC.goldD}" stroke-width="2"/>`).join("") + `<circle r="38" fill="${SC.gold}" stroke="${PAL.ink}" stroke-width="3.4"/><circle r="30" fill="#fbf8f0" stroke="${PAL.ink}" stroke-width="2"/>`;
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; s += `<path d="M${n(Math.sin(a) * 25)},${n(-Math.cos(a) * 25)}L${n(Math.sin(a) * 29)},${n(-Math.cos(a) * 29)}" stroke="${PAL.ink}" stroke-width="2"/>`; }
  return s + `<path d="M0,0V-18M0,0L12,6" stroke="${PAL.ink}" stroke-width="3"/>` + glint(-18, -22, 8, SC.glint);
}
export const goldWatch = (o = {}) => goldWatchD(o);
export function bundleD(o = {}) {
  const band = o.band || SC.band; return `<path d="M0,0H156L170,-14H14Z" fill="${SC.note}" stroke="${PAL.ink}" stroke-width="2"/><path d="M156,0L170,-14V-8L156,15H0V0Z" fill="${SC.noteD}" stroke="${PAL.ink}" stroke-width="2"/><ellipse cx="85" cy="-7" rx="22" ry="3.4" fill="${SC.noteO}" transform="skewX(-45) translate(7 0)"/><rect x="62" y="-14" width="30" height="29" fill="${band}" stroke="${PAL.ink}" stroke-width="1.6" transform="skewX(0)"/>`;
}
export const bundle = (o = {}) => bundleD(o);
export const crowbar = () => `<path d="M0,0H750" stroke="${PAL.ink}" stroke-width="26" stroke-linecap="round"/><path d="M0,0H750" stroke="#c8302c" stroke-width="20" stroke-linecap="round"/><path d="M0,0H40M710,0H750" stroke="#b8bcc4" stroke-width="20" stroke-linecap="round"/>`;
export const hammerDrill = () => `<path d="M0,0h200v-70h-60v-40h-120v40h-20Z" fill="#e8b830" stroke="${PAL.ink}" stroke-width="4"/><rect x="200" y="-48" width="70" height="22" fill="#b8bcc4" stroke="${PAL.ink}" stroke-width="3"/><path d="M60,-70V-150h40V-70" fill="#1c1c22" stroke="${PAL.ink}" stroke-width="3"/><path d="M0,0Q-60,50 -120,0t-100,20" fill="none" stroke="#1c1c22" stroke-width="6"/>`;
export const mateSet = () => `<path d="M-40,0Q-60,-70 -30,-90H30Q60,-70 40,0Z" fill="${SC.mate}" stroke="${PAL.ink}" stroke-width="3"/><path d="M0,-90L40,-170" stroke="#c8ccd2" stroke-width="6"/><rect x="70" y="-150" width="46" height="150" rx="10" fill="#c8ccd2" stroke="${PAL.ink}" stroke-width="3"/>`;
export const sniperRifle = () => `<path d="M0,0H800V-26H340L300,-60H0Z" fill="#1e1f24" stroke="${PAL.ink}" stroke-width="3"/><rect x="330" y="-96" width="200" height="30" rx="12" fill="#1e1f24" stroke="${PAL.ink}" stroke-width="3"/><path d="M560,-26L520,60M600,-26L640,60" stroke="#1e1f24" stroke-width="6"/><path d="M20,-52H280" stroke="#6a6c76" stroke-width="3"/>`;

// ---- the props the first sheet did not show (item 14): car, tactical rifle, jewels, bundles, food bags, the cupboard (design px, base at 0)
export const pictureSvg = (o = {}) => pictureD(o.tr || 0);
export const rifleD = () => `<path d="M0,0H620V-30H470L430,-52H300L270,-30H120L96,-52H40Z" fill="#26282e" stroke="${PAL.ink}" stroke-width="3"/><path d="M0,0L-40,-14V-58H0Z" fill="#3a3d4e" stroke="${PAL.ink}" stroke-width="3"/><path d="M270,-30L276,40H320L318,-30Z" fill="#1e1f24" stroke="${PAL.ink}" stroke-width="3"/><path d="M130,-30L124,60H160L168,-30Z" fill="#26282e" stroke="${PAL.ink}" stroke-width="3"/><rect x="310" y="-70" width="110" height="18" rx="6" fill="#3a3d4e" stroke="${PAL.ink}" stroke-width="3"/><path d="M620,-22H680V-14H620Z" fill="#14151a"/><path d="M10,-26H110" stroke="#6a6c76" stroke-width="3"/>`;
export const jewelsD = () => { let s = ""; const pr = Array.from({ length: 22 }, (_, i) => { const a = PI * (0.06 + 0.88 * i / 21); return [Math.cos(a) * 92, Math.sin(a) * 78 - 20]; }); s += `<path d="M${pr.map((p) => p.map(n).join(",")).join("L")}" fill="none" stroke="#8a7a60" stroke-width="2"/>`; for (const [x, y] of pr) s += `<circle cx="${n(x)}" cy="${n(y)}" r="9" fill="#fbf6ec" stroke="${PAL.ink}" stroke-width="2"/><circle cx="${n(x - 3)}" cy="${n(y - 3)}" r="2.6" fill="#ffffff"/>`;
  s += `<path d="M-60,70Q0,40 60,70" fill="none" stroke="${SC.gold}" stroke-width="7"/><ellipse cx="0" cy="84" rx="26" ry="9" fill="none" stroke="${SC.gold}" stroke-width="8"/><path d="M-8,70L0,56L8,70L0,78Z" fill="#6ab0e0" stroke="${PAL.ink}" stroke-width="2.4" transform="translate(0 -8)"/>` + `<path d="M-6,60h12l-6,10Z" fill="#c8302c" stroke="${PAL.ink}" stroke-width="2" transform="translate(40 14)"/>`; return s; };
export const foodBagsD = () => [[0, 0, 1], [100, 14, 0.82]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-48,0L-56,-110Q-56,-120 -46,-122H46Q56,-120 56,-110L48,0Z" fill="${SC.bag}" stroke="${PAL.ink}" stroke-width="3"/><path d="M-56,-110L56,-110L48,-96L-48,-96Z" fill="${mix(SC.bag, "#5a3a20", 0.3)}"/><path d="M-50,-122L-42,-134H42L50,-122" fill="#a8784a" stroke="${PAL.ink}" stroke-width="3"/><ellipse cx="-14" cy="-52" rx="14" ry="9" fill="#8a5a30" opacity="0.5"/><ellipse cx="20" cy="-30" rx="9" ry="6" fill="#8a5a30" opacity="0.5"/><path d="M30,-4V-100" stroke="#8a5a30" stroke-width="3" opacity="0.5"/></g>`).join("");
export const bundlesD = () => Array.from({ length: 6 }, (_, i) => `<g transform="translate(${(i % 3) * 70 + (Math.floor(i / 3)) * 30} ${-Math.floor(i / 3) * 28}) rotate(${-6 + i * 3})">${bundleD({ band: i % 3 === 0 ? SC.mustard : SC.band })}</g>`).join("");
export const cupboardD = () => `<ellipse cx="100" cy="6" rx="130" ry="12" fill="#1a1030" opacity="0.3"/><rect x="-6" y="-388" width="212" height="14" fill="${SC.walnut}" stroke="${PAL.ink}" stroke-width="3"/><rect x="0" y="-374" width="200" height="354" fill="${SC.walnut}" stroke="${PAL.ink}" stroke-width="3"/><rect x="-3" y="-20" width="206" height="20" fill="${SC.walnutD}" stroke="${PAL.ink}" stroke-width="3"/>` + [8, 104].map((x) => `<rect x="${x}" y="-366" width="88" height="338" fill="${SC.walnut}" stroke="${PAL.ink}" stroke-width="2.4"/><rect x="${x + 12}" y="-352" width="64" height="146" fill="${mix(SC.walnut, "#2a1408", 0.25)}" stroke="${PAL.ink}" stroke-width="2"/><rect x="${x + 12}" y="-190" width="64" height="146" fill="${mix(SC.walnut, "#2a1408", 0.25)}" stroke="${PAL.ink}" stroke-width="2"/>`).join("") + `<path d="M100,-366V-28" stroke="${PAL.ink}" stroke-width="3"/><ellipse cx="94" cy="-200" rx="4" ry="6" fill="${SC.brass}" stroke="${PAL.ink}" stroke-width="1.6"/><path d="M94,-194q3,14 0,24" stroke="#a8302c" stroke-width="3.4" fill="none"/>`;
export function carProp(paint = "white") {   // the police car as a prop: a 3/4 view in frame px around (540, 1000); fit it by its bbox
  const K = mkCam([-6.4, 2.4, -7.2], [0, 0.7, 0], 760), Ls = [Lt("NOON_OUT", [-26, 34, -12], { R: 70, k: 1.4, amb: LIGHT.NOON_OUT.amb })];
  return { svg: policeCar(K, Ls, [0, 0, 0], 0.15, 0.3, { kind: "sedan", paint, doors: false }), bbox: [330, 880, 780, 1120] };
}
// item 18: 5 pigeons on the pavement (y 0.15) that lift off at o.pigeons = 0 (seconds since the lift-off; < 0 = still pecking, > 0.8 = gone). Seeded paths, 0.8 s, up + toward the camera side + sideways, out of frame by 0.8 s
function pigeons(K, S, t, tau) {
  if (tau > 0.8) return;
  const u = clamp(tau / 0.8);
  for (let i = 0; i < 5; i++) {
    const p0 = [-2.6 + i * 1.35 + (h2(i, 1, 61) - 0.5) * 0.6, 0.15, 0.5 + 1.5 * h2(i, 2, 61)], dir = h2(i, 3, 61) < 0.5 ? -1 : 1, dl = tau > 0 ? 0.15 * h2(i, 4, 61) : 0, uu = clamp((tau - dl) / (0.8 - dl));
    const p = tau <= 0 || uu <= 0 ? p0 : [p0[0] + dir * (2.2 + 3.5 * h2(i, 5, 61)) * uu ** 1.2, p0[1] + 9 * uu ** 1.5 + 0.3 * Math.sin(uu * PI), p0[2] - (2.5 + 3 * h2(i, 6, 61)) * uu ** 1.2];
    const q = proj(K, p), zz = toCam(K, p)[2]; if (!q || zz < 0.4) continue;
    const r = 0.17 * K.f3 / zz, fl = tau > 0 ? Math.sin((tau - dl) * 2 * PI * 9 + i) : 0, bob = tau <= 0 ? (Math.sin(t * 7 + i * 2.3) > 0.7 ? 0.45 : 0) : 0, up = tau > 0 ? -0.35 * Math.min(1, uu * 3) : 0;
    const wing = tau > 0 ? `<path d="M${n(-r * 0.2)},${n(-r * 0.3)}Q${n(-r * 0.2)},${n(-r * (1.5 + 0.9 * fl))} ${n(r * 0.7)},${n(-r * (1.1 + 1.0 * fl))}Q${n(r * 0.5)},${n(-r * 0.5)} ${n(r * 0.3)},${n(-r * 0.2)}Z" fill="#9a9eac" stroke="${PAL.ink}" stroke-width="1.4"/>` : `<path d="M${n(-r * 0.7)},${n(-r * 0.15)}Q${n(r * 0.1)},${n(-r * 0.75)} ${n(r * 0.8)},${n(-r * 0.1)}Q${n(r * 0.1)},${n(r * 0.15)} ${n(-r * 0.7)},${n(-r * 0.15)}Z" fill="#8a8e9c" stroke="${PAL.ink}" stroke-width="1.2"/>`;
    S.put(zz, `<g transform="translate(${n(q[0])} ${n(q[1])}) scale(${dir} 1) rotate(${n(up * 60)})">` + (tau <= 0 ? `<path d="M${n(-r * 0.1)},0V${n(r * 0.55)}M${n(r * 0.25)},0V${n(r * 0.55)}" stroke="#c8788a" stroke-width="${n(Math.max(1.4, r * 0.12))}"/><path d="M${n(-r * 0.7)},${n(-r * 0.2)}L${n(-r * 1.5)},${n(-r * 0.05)}L${n(-r * 0.7)},${n(r * 0.1)}Z" fill="#5a5e6c" stroke="${PAL.ink}" stroke-width="1.2"/>` : `<path d="M${n(-r * 0.7)},${n(-r * 0.1)}L${n(-r * 1.6)},${n(-r * 0.3)}L${n(-r * 1.5)},${n(r * 0.25)}Z" fill="#5a5e6c" stroke="${PAL.ink}" stroke-width="1.2"/>`)
      + `<ellipse cx="0" cy="${n(-r * 0.35)}" rx="${n(r * 0.95)}" ry="${n(r * 0.5)}" fill="#7a7e8c" stroke="${PAL.ink}" stroke-width="1.6"/><ellipse cx="${n(r * 0.55)}" cy="${n(-r * 0.4)}" rx="${n(r * 0.34)}" ry="${n(r * 0.3)}" fill="#4a7a6a" opacity="0.85"/>` + wing
      + `<g transform="translate(${n(r * 0.8)} ${n(-r * (0.85 - bob))})"><circle r="${n(r * 0.26)}" fill="#6a6e7c" stroke="${PAL.ink}" stroke-width="1.4"/><path d="M${n(r * 0.22)},${n(-r * 0.04)}L${n(r * 0.5)},${n(r * 0.04)}L${n(r * 0.22)},${n(r * 0.1)}Z" fill="#d8b890" stroke="${PAL.ink}" stroke-width="1"/><circle cx="${n(r * 0.08)}" cy="${n(-r * 0.08)}" r="${n(Math.max(1, r * 0.06))}" fill="#e8a040"/></g></g>`);
  }
}
// ================================================================ S9 ARREST STREET (shot 39, ARREST): bundles burst from the split navy duffel and slide toward the camera
export function arrest(K, t, o = {}) {
  const mode = "ARREST", Ls = [Lt(mode, [-12, 18, -8], { R: 40, k: 1.2, amb: LIGHT.ARREST.amb })], S = bin(K); let s = skyFill(K, "NOON_OUT", t);
  s += softPlane(K, Ls, [[-40, 0, -14], [40, 0, -14], [40, 0, -0.15], [-40, 0, -0.15]], [0, 1, 0], SC.asphalt, 9801, { w: 0 }) + bx(K, Ls, [-40, 0, -0.17], [40, 0.15, 0], "#9a9a98", 9802, { w: 1.6 }) + baldosa(K, Ls, -24, 24, 0, 3.2, 0.15, 9803);
  { let d1 = "", d2 = ""; for (let i = 0; i < 700; i++) { const x = -9 + h2(i, 1, 43) * 18, z = -9 + h2(i, 2, 43) * 8.6, c_ = cp(...(() => { const p = proj(K, [x, 0.002, z]), zz = toCam(K, [x, 0, z])[2]; return p && zz > 0.3 ? [p[0], p[1], Math.max(1.1, 0.012 * K.f3 / zz)] : [-99, -99, 1]; })()); if (i % 2) d1 += c_; else d2 += c_; }
    s += `<path d="${d1}" fill="#6a6a78" opacity="0.8"/><path d="${d2}" fill="#3e3e48" opacity="0.8"/>` + ink3(K, [[-6, 0.004, -3], [-3, 0.004, -2.4], [0, 0.004, -3.2], [3, 0.004, -2.6]], { w: 3.4, col: "#2a2a34" }) + ink3(K, [[2.4, 0.004, -8], [1.6, 0.004, -5.5], [2.6, 0.004, -3.6]], { w: 3, col: "#2a2a34" });
    for (let i = 0; i < 40; i++) { const x = -6 + h2(i, 1, 47) * 12, z = -9 + h2(i, 2, 47) * 8.4; s += pg(K, circ3([x, 0.004, z], [1, 0, 0], [0, 0, 1], 0.4 + 0.7 * h2(i, 3, 47), 8, 0.3 + 0.4 * h2(i, 4, 47)), i % 2 ? "#6a7aa0" : "#fff2c8", `opacity="${i % 2 ? 0.28 : 0.4}"`); } }
  s += softPlane(K, Ls, [[-14, 0, 3.4], [14, 0, 3.4], [14, 5.5, 3.4], [-14, 5.5, 3.4]], [0, 0, -1], "#e6dcc0", 9804, { w: 2.4 });
  for (let x = -12; x < 12; x += 3.8) { if (Math.abs(x - 0.4) < 2.2) continue; s += pg(K, [[x, 1.3, 3.39], [x + 1.3, 1.3, 3.39], [x + 1.3, 2.7, 3.39], [x, 2.7, 3.39]], "#7a8aa8", `stroke="${PAL.ink}" stroke-width="2.4"`); }
  s += pg(K, [[-1, 0.15, 3.39], [2, 0.15, 3.39], [2, 2.3, 3.39], [-1, 2.3, 3.39]], "#3f7a4a", `stroke="${PAL.ink}" stroke-width="3"`) + segs3(K, [0.6, 1.05, 1.5, 1.95].map((y) => [[-1, y, 3.385], [2, y, 3.385]]), "#24402c", 0.03, 1, 5) + segs3(K, [0.6, 1.05, 1.5, 1.95].map((y) => [[-1, y + 0.03, 3.385], [2, y + 0.03, 3.385]]), "#6ab07a", 0.012, 0.7, 2.4) + cyl(K, Ls, [0.5, 0, 3.3], 0.09, 2.5, 2.72, "#ffe0a0", 9860, { w: 2, flat: true, rz: 0.07 }) + bx(K, Ls, [0.44, 2.36, 3.32], [0.56, 2.5, 3.39], "#3a3a44", 9861, { w: 1.6 }) + pool(...(() => { const q = proj(K, [0.5, 2.6, 3.3]), z_ = toCam(K, [0.5, 2.6, 3.3])[2]; return q ? [q[0], q[1], 0.7 * K.f3 / z_, 0.6 * K.f3 / z_, "#ffd890", 0.4] : [0, 0, 1, 1, "#000", 0]; })()) + segs3(K, Array.from({ length: 12 }, (_, i) => [[-1 + 0.25 * i, 0.2, 3.38], [-1 + 0.25 * i, 2.25, 3.38]]), "#2a5a3a", 0.02, 0.9, 3);
  for (const x of [-3.6, 3.4]) { s += pgi(K, [[x - 0.7, 0.152, 0.2], [x + 0.7, 0.152, 0.2], [x + 0.7, 0.152, 1.6], [x - 0.7, 0.152, 1.6]], "#3a3228", { seed: 9811 + x, w: 2.2 }) + pgi(K, [[x - 0.55, 0.155, 0.35], [x + 0.55, 0.155, 0.35], [x + 0.55, 0.155, 1.45], [x - 0.55, 0.155, 1.45]], "#2a2218", { seed: 9812 + x, w: 1.2 });   // the tree pit
    s += cyl(K, Ls, [x, 0.15, 0.9], 0.25, 0, 4.0, "#b8b0a0", 9810 + x, { w: 2.4, r1: 0.2, cap: false }); for (let i = 0; i < 16; i++) { const q = proj(K, [x + (h2(i, 1, 98) - 0.5) * 0.4, 0.4 + 3.4 * h2(i, 2, 98), 0.9 - 0.24]), zz = toCam(K, [x, 1, 0.9])[2]; if (q && zz > 0.5) s += shape(ell(q[0], q[1], (0.05 + 0.04 * h2(i, 5, 98)) * K.f3 / zz, (0.1 + 0.08 * h2(i, 6, 98)) * K.f3 / zz, 6), i % 2 ? "#8a8a6a" : "#d8d0b8", { seed: 9820 + i, w: 1 }); } for (let i = 0; i < 12; i++) { const p = [x + (h2(i, 3, 99) - 0.5) * 5, 4.4 + h2(i, 4, 99) * 3.4, -0.4 + (h2(i, 5, 99) - 0.5) * 3], c = toCam(K, p); if (c[2] < 0.8) continue; const q = scrK(K, c), r = clamp(1.1 * K.f3 / c[2], 8, 700); s += shape(ell(q[0], q[1], r, r * 0.6, 12), i % 2 ? "#6a8a4a" : "#5a7a3a", { seed: 9830 + i, jit: r * 0.05, w: 2 }); } }
  for (const [xc, yw, paint] of [[-4.6, 90, "red"], [-10.2, -90, "steel"]]) S.add([xc, 0.5, -1.7], policeCar(K, Ls, [xc, 0, -1.7], Math.atan2(Math.cos(yw * PI / 180), Math.sin(yw * PI / 180)), 0, { kind: "sedan", paint, civil: true, i: 3 }), 0);   // 2 parked cars (item 9's sedan in #8a2a2c and #5a6a7a)
  // the split duffel at (0.4, 0, 0.6) and 24 bundles bursting out
  const T0 = o.bundles ?? 0.0, u = clamp(T0 / 0.6);
  S.add([0.4, 0.15, 0.6], (() => { const d = R.decal(K, [0.05, 0.15 + 0.3, 0.6], [1, 0, 0], [0, -1, 0], 0.001, () => duffelD("split").replace(/^/, `<g transform="translate(350 300)">`) + `</g>`, { minZ: 0.3 }); return d ? d.svg : ""; })());
  const bundles = []; for (let i = 0; i < 24; i++) { const a = (h2(i, 1, 39) - 0.5) * 1.7, dist = 0.35 + 1.55 * h2(i, 2, 39), end = [0.4 + Math.sin(a) * dist * 0.8 + (h2(i, 3, 39) - 0.5) * 0.5, 0.0, 0.6 - Math.cos(a) * dist * 0.9], st = [0.4 + (h2(i, 4, 39) - 0.5) * 0.4, 0.28, 0.65], e = ease(clamp((T0 - h2(i, 5, 39) * 0.12) / 0.55)), p = [lerp(st[0], end[0], e), lerp(st[1], 0.015, Math.sqrt(e)) + 0.4 * Math.sin(e * PI) * (0.5 + h2(i, 6, 39)), lerp(st[2], end[2], e)], ang = h2(i, 7, 39) * PI + e * 3 * (h2(i, 8, 39) - 0.5); bundles.push({ p, ang, i, e }); }
  if (T0 > 0.001) for (const b of bundles) { const ux = [Math.cos(b.ang), 0, Math.sin(b.ang)], uz = [-Math.sin(b.ang), 0, Math.cos(b.ang)], O = vadd(vadd(b.p, ux, -0.078), uz, -0.033), cols = [SC.note, SC.note, SC.noteD, SC.note, SC.noteD, SC.note], ban = b.i % 3 === 0 ? SC.mustard : SC.band;
    S.add(b.p, shadowRect(K, b.p[0] - 0.09, b.p[0] + 0.09, b.p[2] - 0.05, b.p[2] + 0.05, 0.25 * (1 - clamp(b.p[1] * 3)), 0.152) + slab(K, Ls, [O[0], b.p[1] + 0.15 * 0 + 0.15, O[2]], vscale(ux, 0.156), [0, 0.015, 0], vscale(uz, 0.066), SC.note, 9900 + b.i, { w: 1.4, cols }) + pg(K, [vadd(vadd([b.p[0], b.p[1] + 0.166, b.p[2]], ux, -0.012), uz, -0.033), vadd(vadd([b.p[0], b.p[1] + 0.166, b.p[2]], ux, 0.012), uz, -0.033), vadd(vadd([b.p[0], b.p[1] + 0.166, b.p[2]], ux, 0.012), uz, 0.033), vadd(vadd([b.p[0], b.p[1] + 0.166, b.p[2]], ux, -0.012), uz, 0.033)], ban), 0); }
  for (let i = 0; i < 5; i++) { const f = clamp((T0 - 0.1) / 1.2), p = [0.2 + (h2(i, 1, 40) - 0.5) * 1.6 + 0.3 * Math.sin(f * 6 + i), 1.4 * (1 - f) + 0.02, 0.6 - 0.9 * f * (0.4 + h2(i, 2, 40))], q = P3(K, [[p[0] - 0.078, p[1], p[2] - 0.033], [p[0] + 0.078, p[1], p[2] - 0.033 + 0.05 * Math.sin(f * 7 + i)], [p[0] + 0.078, p[1] + 0.02, p[2] + 0.033], [p[0] - 0.078, p[1] + 0.02, p[2] + 0.033]]); if (q && T0 > 0.05) S.put(toCam(K, p)[2], `<path d="${pth(q)}Z" fill="${SC.note}" stroke="${PAL.ink}" stroke-width="1.6"/>`); }
  for (let i = 0; i < (o.pigeons == null ? 6 : 0); i++) { const f = clamp((T0 - 0.05) / 1.4), p0 = [-1.8 + i * 0.9, 0.2, 1.4 + 0.3 * (i % 2)], p = [p0[0] + f * (h2(i, 1, 41) - 0.3) * 4, p0[1] + f * 3.4 * (0.6 + h2(i, 2, 41)), p0[2] + f * 2], q = proj(K, p), zz = toCam(K, p)[2]; if (q && zz > 0.5) { const r = 0.14 * K.f3 / zz, fl = Math.sin(t * 22 + i) * r * 0.9; S.put(zz, `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(r)}" ry="${n(r * 0.55)}" fill="#7a7a86" stroke="${PAL.ink}" stroke-width="1.6"/><path d="M${n(q[0])},${n(q[1])}l${n(-r * 0.4)},${n(-r * 0.5 - fl)}l${n(r * 1.1)},${n(r * 0.4)}Z" fill="#9a9aa6" stroke="${PAL.ink}" stroke-width="1.4"/>`); } }
  if (o.pigeons != null && o.pigeons !== false) pigeons(K, S, t, o.pigeons === true ? 0 : o.pigeons);
  putFigs(K, S, o.figs); s += S.out();
  { const q = proj(K, [-1.0, 0.25, 0.1]), zz = toCam(K, [-1, 0.25, 0.1])[2]; if (q && zz > 0.3) s += pool(q[0], q[1], 260, 160, "#fff0d0", 0.25); }
  for (let i = 0; i < 90; i++) { const x = -8 + h2(i, 1, 42) * 16, z = -0.1 + h2(i, 2, 42) * 3.3; s += pg(K, circ3([x, 0.153, z], [1, 0, 0], [0, 0, 1], 0.35 + 0.6 * h2(i, 3, 42), 8, 0.25 + 0.35 * h2(i, 4, 42)), i % 2 ? "#6a7aa0" : "#fff2c8", `opacity="${i % 2 ? 0.3 : 0.5}"`); }
  return s + gradeFrame(K, mode, Ls, { noLights: true });
}

// ================================================================ close-ups (frame px, 1080 x 1920)
const blurDef = (b) => `filter="url(#dof${b})"`;
// S10 THE EVIDENCE DESK (shot 40, DESK): the note in a clear evidence bag on a grey steel desk, lit by the green-shaded desk lamp; slow push 1.00 -> 1.12 over 2.2 s, the bag turns 5 deg
export function evidence(t, o = {}) {
  const u = ease(t / 2.2), z = lerp(1.0, 1.12, u), rot = 5 * u * (o.turn ?? 1), k = 1 / (3.6 * z);
  let s = `<rect width="1080" height="1920" fill="#2a3358"/>`;
  s += `<g ${blurDef(14)}><rect x="0" y="0" width="1080" height="560" fill="#1e2a5e"/><rect x="560" y="60" width="380" height="380" fill="#28408a" stroke="#0e1230" stroke-width="10"/><path d="M750,60V440M560,250H940" stroke="#0e1230" stroke-width="8"/><rect x="40" y="200" width="420" height="440" fill="#6a7a86" stroke="#1a2230" stroke-width="8"/>${[0, 1, 2, 3].map((i) => `<rect x="60" y="${220 + i * 106}" width="380" height="92" fill="#7a8a96" stroke="#1a2230" stroke-width="5"/><rect x="200" y="${256 + i * 106}" width="100" height="18" fill="#c8ccd2"/>`).join("")}</g>`;
  s += `<rect x="0" y="560" width="1080" height="1360" fill="${SC.desk}"/>` + pool(560, 1080, 720, 760, "#ffd894", 0.7) + pool(560, 1080, 380, 420, "#ffe8b0", 0.45);
  s += `<g transform="translate(540 1040) scale(${n(z)}) rotate(${n(rot)})"><g transform="translate(${n(-125 * 3.6)} ${n(-175 * 3.6)}) scale(3.6)">${bagD({ k: 1 / 3.6 })}</g></g>`;
  // the green-shaded lamp's hot reflection on the bag + two sheen bands
  s += `<g transform="translate(540 1040) scale(${n(z)}) rotate(${n(rot)})"><path d="M-300,-560L-150,-560L-60,560L-180,560Z" fill="#fff4d0" opacity="${n(0.1 + 0.08 * Math.sin(t * 1.2))}" style="mix-blend-mode:screen"/></g>`;
  s += `<path d="M0,0H1080V560H0Z" fill="none"/>` + `<ellipse cx="900" cy="60" rx="260" ry="90" fill="#1e5a3a" stroke="${PAL.ink}" stroke-width="5"/><ellipse cx="900" cy="130" rx="190" ry="40" fill="#ffd894" opacity="0.6"/>`;
  return s + `<rect width="1080" height="1920" fill="${LIGHT.DESK.grade}" opacity="0.45" style="mix-blend-mode:multiply"/>`;
}
// S11 THE LAST GRATE (shot 41, NIGHT). item 14 (Fable): a landscape inlet grate 0.9 x 0.4 m in a 6 cm frame, 7 bars (4 cm, gaps 8 cm), no cross bars, >= 648 px wide; a granite kerb + gutter over the top 25 %;
// asphalt speckle + 2 tar seams; the pool #ffb050 over the right 45 %, the rest #1e3466; 5 blossoms; mean >= 26 %.
export function lastGrate(t, o = {}) {
  let s = `<rect width="1080" height="1920" fill="#22407a"/>`;
  s += `<ellipse cx="540" cy="1000" rx="800" ry="1200" fill="#2a4a8e" opacity="0.5"/>`;
  { let d1 = "", d2 = "", d3 = ""; for (let i = 0; i < 520; i++) { const x = h2(i, 1, 41) * 1080, y = 520 + h2(i, 2, 41) * 1400, r = 1.5 + 3.2 * h2(i, 3, 41); const c_ = cp(x, y, r); if (i % 3 === 0) d1 += c_; else if (i % 3 === 1) d2 += c_; else d3 += c_; } s += `<path d="${d1}" fill="#3a5a9e" opacity="0.7"/><path d="${d2}" fill="#16285a" opacity="0.7"/><path d="${d3}" fill="#5a78b0" opacity="0.5"/>`; }
  s += `<path d="M-20,1500Q180,1470 330,1530T640,1500T1100,1560" fill="none" stroke="#10204a" stroke-width="8" stroke-linecap="round"/><path d="M820,540Q790,700 850,830T800,1010" fill="none" stroke="#10204a" stroke-width="7" stroke-linecap="round"/>`;   // two tar seams
  s += pool(840, 1040, 760, 980, "#ffb050", 0.85) + `<ellipse cx="860" cy="1100" rx="360" ry="520" fill="#ffb050" opacity="0.16"/>` + pool(890, 1040, 360, 520, "#ffcf80", 0.4);   // the lamp pool over the right 45 %
  // the granite kerb + gutter over the top 25 %
  s += `<path d="M0,0H1080V300L0,380Z" fill="#8a8e9c" stroke="${PAL.ink}" stroke-width="4"/><path d="M0,380L1080,300V380L0,470Z" fill="#555a6e" stroke="${PAL.ink}" stroke-width="4"/><path d="M0,470L1080,380V440L0,530Z" fill="#161f40" stroke="${PAL.ink}" stroke-width="3"/>`;
  s += `<path d="M0,120H1080M0,210L1080,150" stroke="#6a6e7e" stroke-width="3" opacity="0.5"/><path d="M0,440L1080,350" stroke="#2a3050" stroke-width="3"/>` + pool(900, 160, 420, 160, "#ffd8a0", 0.35);
  for (const x of [230, 640, 930]) s += `<path d="M${x},0L${x - 12},335" stroke="${PAL.ink}" stroke-width="3" opacity="0.7"/>`;   // kerb stone joints
  // the grate: opening trapezoid (top narrower), frame 6 cm, 7 vertical bars 4 cm with 8 cm gaps (width 92 cm = 8 gaps + 7 bars), no cross bars
  const T = [[260, 1030], [820, 1030], [900, 1370], [180, 1370]], F = [[218, 1000], [862, 1000], [950, 1404], [130, 1404]];
  s += `<path d="${pth(F)}Z" fill="#3a3a46" stroke="${PAL.ink}" stroke-width="6" stroke-linejoin="round"/><path d="${pth(F)}Z" fill="none" stroke="#7a7e8e" stroke-width="3" transform="translate(0 -2)" opacity="0.7"/>`;
  s += `<path d="${pth(T)}Z" fill="#0e1c1e" stroke="${PAL.ink}" stroke-width="5"/>`;
  const id = uid("lg"); s += `<clipPath id="${id}"><path d="${pth(T)}Z"/></clipPath><g clip-path="url(#${id})">`;
  s += `<rect x="100" y="1000" width="900" height="420" fill="#12282c"/>`;
  for (let i = 0; i < 7; i++) { const y = 1090 + i * 50, w = 130 + i * 50 + 16 * Math.sin(t * 1.4 + i); s += `<ellipse cx="${n(540 + 26 * Math.sin(i + t * 0.6))}" cy="${n(y + 8 * Math.sin(t + i))}" rx="${n(w)}" ry="${n(w * 0.12)}" fill="none" stroke="${SC.ripple}" stroke-width="5" opacity="${n(0.75 - i * 0.05)}"/>`; }
  s += `<path d="M150,1300H900L930,1380H130Z" fill="#2a3a36"/>`;   // the ledge just under the surface
  const gx = 520, gy = 1290, gl = Math.max(0, 1 - Math.abs(t - 1.1) / 0.18, 1 - Math.abs(t - 2.4) / 0.18);
  s += `<g transform="translate(${gx} ${gy}) scale(1.15) rotate(-70)"><g opacity="0.95">${goldWatchD()}</g></g><path d="M${gx - 60},${gy - 20}q60,40 120,10" stroke="${SC.gold}" stroke-width="10" fill="none"/>`;
  if (gl > 0.01) s += glint(gx + 40, gy - 18, 40 * gl, "#fff6c0") + pool(gx + 40, gy - 18, 90 * gl, 70 * gl, "#ffd890", 0.5 * gl);
  { const wk = clamp((t - 1.6) / 0.5); if (wk > 0 && wk < 1) s += `<path d="M${n(1000 - wk * 900)},${n(1150 + wk * 80)}l-120,-60M${n(1000 - wk * 900)},${n(1150 + wk * 80)}l-120,70" stroke="#6a9aa0" stroke-width="5" opacity="${n(0.4 * Math.sin(wk * PI))}" fill="none"/>`; }
  s += `</g>`;
  const lerpP = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  for (let i = 0; i < 7; i++) { const u = (8 + 12 * i + 2) / 92, a = lerpP(T[0], T[1], u), b = lerpP(T[3], T[2], u), wa = 4 / 92 * (T[1][0] - T[0][0]), wb = 4 / 92 * (T[2][0] - T[3][0]);
    s += `<path d="M${n(a[0] - wa / 2)},${n(a[1])}L${n(a[0] + wa / 2)},${n(a[1])}L${n(b[0] + wb / 2)},${n(b[1])}L${n(b[0] - wb / 2)},${n(b[1])}Z" fill="#2e2e36" stroke="${PAL.ink}" stroke-width="3"/><path d="M${n(a[0] - wa * 0.15)},${n(a[1])}L${n(b[0] - wb * 0.15)},${n(b[1])}" stroke="#7a7e8e" stroke-width="4"/><path d="M${n(a[0] + wa * 0.42)},${n(a[1])}L${n(b[0] + wb * 0.42)},${n(b[1])}" stroke="#ffb050" stroke-width="3.4" opacity="0.8"/>`; }
  for (const [x, y, r] of [[120, 1520, 30], [700, 1620, 26], [930, 1500, 28], [330, 1700, 24], [560, 1480, 22]]) s += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${n(r * 0.58)}" fill="${SC.tipa}" stroke="${PAL.ink}" stroke-width="3" transform="rotate(${n((x % 70) - 30)} ${x} ${y})"/>`;   // 5 tipa blossoms
  { const d = (t % 0.9) / 0.9; s += `<ellipse cx="${n(470)}" cy="${n(1160 + d * 100)}" rx="5" ry="${n(8 + d * 6)}" fill="#cfe4f0" opacity="${n(0.9 - d * 0.4)}"/>`; }
  return s + `<rect width="1080" height="1920" fill="${LIGHT.NIGHT.grade}" opacity="0.18" style="mix-blend-mode:multiply"/>`;
}
// SCOPE (shots 11, 24): eyepiece ring dia 1000 centred (540, 980), ring 40 px #141418; outside it the rooftop blurred (dof14) at 35 %; crosshair 6 px lines, thick posts 16 px
// from the ring to 120 px from the centre, centre gap 24 px; inside: the bank's office pane at ~25 m, 2.4 m wide, breath sway +-12 px at 0.25 Hz + 2 px tremble
export function scope(t, o = {}) {
  const mode = o.mode || "NOON", dusk = o.dusk ?? 0, cx = 540, cy = 980, Rr = 500;
  const [vx, vy] = o.view || [0, 0];
  const sx = 12 * Math.sin(t * 0.25 * 2 * PI) + 2 * Math.sin(t * 31), sy = 9 * Math.sin(t * 0.25 * 2 * PI + 1) + 2 * Math.cos(t * 27);
  const sky = mode === "NOON" ? ["#a8c8ec", "#e8e4d0"] : [mix("#7a8ec4", "#1f2f6e", dusk), mix("#f0a864", "#3a4a8e", dusk)];
  let s = `<rect width="1080" height="1920" fill="#101018"/>`;
  s += `<g ${blurDef(14)}><rect width="1080" height="1920" fill="${sky[0]}"/><rect y="1100" width="1080" height="820" fill="#5a5048"/><path d="M0,1100H1080V1180H0Z" fill="#8a8478"/><rect x="40" y="800" width="260" height="300" fill="#6a6a72"/><rect x="760" y="760" width="200" height="340" fill="#7a7468"/></g><rect width="1080" height="1920" fill="#000" opacity="0.65"/>`;
  const id = uid("sc"); s += `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${Rr}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${n(sx + vx)} ${n(sy + vy)})">`;   // item 9: o.view [dx, dy] pans the pane inside the fixed ring + crosshair
  // the bank's office pane: cream render wall, a window 2.4 m wide (1.8 px/mm), bronze glass, blinds, the empty office behind
  s += `<rect x="-200" y="300" width="1500" height="1400" fill="${SC.render}"/>`;
  const wx = 540 - 540, ww = 1000, wy = 640, wh = 640;
  s += `<rect x="${40}" y="${wy}" width="${ww}" height="${wh}" fill="${mode === "NOON" ? "#8a9aaa" : mix("#d89050", "#3a4a8e", dusk)}" stroke="${PAL.ink}" stroke-width="10"/>`;
  if (o.inner) { const ic = uid("si"); s += `<clipPath id="${ic}"><rect x="40" y="${wy}" width="${ww}" height="${wh}"/></clipPath><g clip-path="url(#${ic})">${typeof o.inner === "function" ? o.inner(t) : o.inner}</g>`; }   // item 9: o.inner = svg (or fn(t)) in the pane's coordinates, behind the tint, under the blinds
  s += `<rect x="60" y="${wy + 20}" width="${ww - 40}" height="${wh - 40}" fill="${mode === "NOON" ? "#5e554a" : mix("#6a4a3a", "#2a2f50", dusk)}" opacity="0.55"/>`;
  s += `<rect x="120" y="${wy + 400}" width="420" height="40" fill="#7a5a40"/><rect x="190" y="${wy + 340}" width="120" height="60" fill="#e6dcc2" stroke="${PAL.ink}" stroke-width="3"/><rect x="620" y="${wy + 380}" width="80" height="170" fill="#22222a"/>`;
  for (let i = 0; i < 22; i++) { const sw = Math.sin(t * 1.9 + i * 0.7) * 6; s += `<rect x="${n(80 + i * 42 + sw)}" y="${wy + 20}" width="30" height="${n(wh * 0.55)}" fill="#d8d2c0" stroke="${PAL.ink}" stroke-width="2" opacity="0.92"/>`; }
  s += `<path d="M${540 - 40},${wy}V${wy + wh}M${540 + 330},${wy}V${wy + wh}" stroke="${PAL.ink}" stroke-width="12"/>`;
  s += `<path d="M60,${wy + 20}L${60 + 500},${wy + 20}L${60 + 360},${wy + wh - 20}L60,${wy + wh - 20}Z" fill="${mode === "NOON" ? "#ffffff" : mix("#ff9a50", "#4a6aff", dusk)}" opacity="0.16"/>`;
  s += `</g></g>`;
  // the glass tint of the lens, the ring, the crosshair
  s += `<circle cx="${cx}" cy="${cy}" r="${Rr + 20}" fill="none" stroke="#141418" stroke-width="40"/>`;
  const cr = (a) => `<path d="M${cx + a * 120},${cy}H${cx + a * Rr}" stroke="#101014" stroke-width="16"/><path d="M${cx + a * 12},${cy}H${cx + a * 120}" stroke="#101014" stroke-width="6"/>`, cv = (a) => `<path d="M${cx},${cy + a * 120}V${cy + a * Rr}" stroke="#101014" stroke-width="16"/><path d="M${cx},${cy + a * 12}V${cy + a * 120}" stroke="#101014" stroke-width="6"/>`;
  s += cr(1) + cr(-1) + cv(1) + cv(-1);
  return s;
}
// the note (shot 29): the A4 squared page 70 % of the frame width (756 px), pinned flat on the cork, a hot spot of the flashlight sliding onto it, trembling +-6 px at 5 Hz
export function noteClose(t, o = {}) {
  const tr = [6 * Math.sin(t * 5 * 2 * PI), 6 * Math.cos(t * 5 * 2 * PI * 0.93)], sp = ease(clamp((t - 0.2) / 1.6));
  let s = `<rect width="1080" height="1920" fill="#2a3a64"/>` + `<rect x="0" y="360" width="1080" height="1200" fill="${mix(SC.cork, "#1c3058", 0.6)}"/>`;
  for (let i = 0; i < 220; i++) s += `<circle cx="${n(h2(i, 1, 29) * 1080)}" cy="${n(360 + h2(i, 2, 29) * 1200)}" r="${n(2 + 3 * h2(i, 3, 29))}" fill="${i % 2 ? "#6a5030" : "#9a7040"}" opacity="0.6"/>`;
  s += `<g transform="translate(${n(540 - 378 + tr[0] * 0.2)} ${n(480 + tr[1] * 0.2)}) scale(3.6)">${noteD({ k: 1 / 3.6 })}</g>`;
  const hx = (o.spot ? o.spot[0] : lerp(150, 560, sp)) + tr[0], hy = (o.spot ? o.spot[1] : lerp(1500, 980, sp)) + tr[1];   // item 16: o.spot [x, y] = the hot spot centre in frame px from the caller (the 5 Hz tremble stays)
  s += pool(hx, hy, 560, 520, "#fff4d8", 0.5) + pool(hx, hy, 260, 240, "#fff4d8", 0.55);
  return s + `<rect width="1080" height="1920" fill="${LIGHT.NIGHT.grade}" opacity="0.32" style="mix-blend-mode:multiply"/>`;
}
// the photo (10 x 15 cm, white border, a woman's head and shoulders as flat tones) and the bus ticket (long, pale green, red stub stripe, blank blocks): photo 330 px wide, ticket 480 px long
// item 17: photoTicket({ crumple 0..1, place {x, y, rot, scale} (both), photo {...}, ticket {...} }): crumple = the sheet buckles in 2 creases (3 bands, alternating shear, foreshortened,
// shaded facets, crease lines) and narrows 20 % as a hand closes on it; place = the item's CENTRE in frame px (defaults photo (225, 367), ticket (690, 275)), rot deg, scale
function buckle(body, w, h, c, seed) {
  const alongY = h >= w, L = alongY ? h : w, cut = [0, L * (0.36 + 0.04 * h2(seed, 1, 17)), L * (0.68 - 0.03 * h2(seed, 2, 17)), L], sc = 1 - 0.2 * c, K_ = Math.tan(c * 9 * PI / 180);
  let out = "", off = 0, sh = 0; const creases = [];
  for (let i = 0; i < 3; i++) {
    const a = cut[i], b = cut[i + 1], len = b - a, k = (i % 2 ? -1 : 1) * K_ * (1 + 0.3 * i), id = uid("bk");
    const mat = alongY ? `matrix(1 0 ${n(k)} ${n(sc)} ${n(sh - k * a)} ${n(off - sc * a)})` : `matrix(${n(sc)} ${n(k)} 0 1 ${n(off - sc * a)} ${n(sh - k * a)})`;
    const rc = alongY ? `<rect x="-6" y="${a}" width="${w + 12}" height="${n(len + (i < 2 ? 0.6 : 6))}"/>` : `<rect x="${a}" y="-6" width="${n(len + (i < 2 ? 0.6 : 6))}" height="${h + 12}"/>`;
    const tone = [["#ffffff", 0.14], ["#14101e", 0.26], ["#14101e", 0.08]][i], fac = alongY ? `<rect x="-6" y="${a}" width="${w + 12}" height="${len}"/>` : `<rect x="${a}" y="-6" width="${len}" height="${h + 12}"/>`;
    out += `<clipPath id="${id}">${rc}</clipPath><g transform="${mat}"><g clip-path="url(#${id})">${body}<g fill="${tone[0]}" opacity="${n(tone[1] * c)}">${fac}</g></g></g>`;
    if (i < 2) creases.push(alongY ? `M${n(sh + k * len)},${n(off + sc * len)}h${w}` : `M${n(off + sc * len)},${n(sh + k * len)}v${h}`);
    off += sc * len; sh += k * len;
    if (i < 2) { const kk = creases.length - 1; creases[kk] = alongY ? `M${n(sh)},${n(off)}h${w}` : `M${n(off)},${n(sh)}v${h}`; }
  }
  const cr = `<path d="${creases.join("")}" fill="none" stroke="${PAL.ink}" stroke-width="${n(2.6 * c + 0.4)}" stroke-linecap="round" opacity="${n(0.75 * Math.min(1, c * 2.5))}"/>`;
  const dx = alongY ? -sh / 2 : -(L - off) / 2, dy = alongY ? -(L - off) / 2 : -sh / 2;
  return `<g transform="translate(${n(dx)} ${n(dy)})">${out}${cr}</g>`;
}
export function photoTicket(o = {}) {
  const c = clamp(o.crumple ?? 0), pl = (key) => ({ ...(o.place || {}), ...(o[key] || {}) });
  const photo = `<rect width="330" height="495" fill="#fffdf6" stroke="${PAL.ink}" stroke-width="4"/><rect x="24" y="24" width="282" height="400" fill="#c8a880"/><path d="M60,424Q70,300 165,290Q260,300 270,424Z" fill="#6a8aa8"/><ellipse cx="165" cy="190" rx="66" ry="84" fill="#e8b890"/><path d="M96,190Q90,90 165,92Q240,90 234,190Q220,130 165,128Q112,130 96,190Z" fill="#4a2a20"/><circle cx="143" cy="190" r="6" fill="${PAL.ink}"/><circle cx="187" cy="190" r="6" fill="${PAL.ink}"/><path d="M148,230Q165,244 182,230" fill="none" stroke="#a83a3a" stroke-width="5"/>`;
  const ticket = `<rect width="480" height="190" rx="8" fill="${SC.tkt}" stroke="${PAL.ink}" stroke-width="4"/><rect x="360" y="0" width="120" height="190" fill="#e8d8c8"/><path d="M360,0V190" stroke="${PAL.ink}" stroke-width="3" stroke-dasharray="10 8"/><rect x="0" y="130" width="480" height="22" fill="${SC.red}"/>${[0, 1, 2].map((i) => `<rect x="${24 + i * 100}" y="30" width="76" height="22" fill="#9aae8a"/><rect x="${24 + i * 100}" y="66" width="76" height="14" fill="#9aae8a"/>`).join("")}`;
  const item = (key, x, y, w, h, body, seed) => { const p = pl(key), cx = p.x ?? x + w / 2, cy = p.y ?? y + h / 2;
    return `<g transform="translate(${n(cx)} ${n(cy)}) rotate(${n(p.rot ?? 0)}) scale(${n(p.scale ?? 1)}) translate(${-w / 2} ${-h / 2})">${c > 0.005 ? buckle(body, w, h, c, seed) : body}</g>`; };
  return item("photo", 60, 120, 330, 495, photo, 1) + item("ticket", 450, 180, 480, 190, ticket, 2);
}
// item 12: a horizontal motion blur (stdDeviation "px 0") over a whole frame, with its own defs, for the whip-pan frames (px = the horizontal sigma in frame px, 0 = untouched)
export function whipSmear(svg, px) {
  const sd = Math.max(0, px || 0); if (sd < 0.4) return svg; const id = uid("ws");
  return `<defs><filter id="${id}" filterUnits="userSpaceOnUse" x="-${n(sd * 4)}" y="-20" width="${n(W + sd * 8)}" height="${H + 40}" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${n(sd)} 0" edgeMode="duplicate"/></filter></defs><g filter="url(#${id})">${svg}</g>`;
}

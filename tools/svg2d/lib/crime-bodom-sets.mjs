// Lake Bodom true-crime short: SETS, PROPS and LIGHT (builder, 3 Dec 2026; target storyboards/series/crime/bodom/DESIGN-SETS.md + NOTES.md D1-D4).
// People live in crime-bodom-people.mjs, which imports LIGHT, SUN, shadowOnCanvas from here. Look: SomeOnesCrime old cel (ink #1c1a28, flat fill +
// ONE shade tone per form, light as soft radial pools in screen blend; oldcel-finish on every frame). NO LETTERING anywhere. NO foreground grass
// layer. Whole frame sharp (distance = haze only: 0 % at 5 m, 45 % at 120 m). Deterministic: h2() seeds + t only.
//
// ---------------------------------------------------------------- USAGE (the director reads this, not the code)
// Every 3D set is  fn(K, t, o) -> SVG string  for K = mkCam(C, T, f3)  (metres, y up; looking +z puts +x on screen RIGHT, looking -z puts +x on screen
// LEFT; f3 default 1500). Call resetIds() once at the start of each frame. All options default to the value in [].
// WORLD (S1 + S2 + S4 share one plan, metres): origin = tent floor centre, +x along the ridge to the flap (east), +z to the lake (north), y up.
//   tent ridge x -1.1..1.1 at y 1.45, side walls z +-1.15 (y 0..0.35), flap on the +x gable; waterline z 4.0; far shore z 100; spit tip z 66.
// SETS
//   shore(K,t,o)      S2 SHORE (also S4's world): light ["DAWN"|"MORNING"|"GOLD"|"NIGHT_BLUE"], tent {state,u,amp,bulge,...} (see tent) [STANDING],
//                     bikes [true], bikeKeyB ["in"|"out"|"none"], keyA [false], helmets, shoes [null|"PAIR"|"MARKS"|"HIDDEN"|"EVIDENCE"] (S2 pinned-corner
//                     spot (1.32, 0, 0.20/0.36)), towel [true], fire [true], marks [false] (shot 13 prints), birds [[{t0,n,from:[x,y,z],to:[x,y,z],seed}]],
//                     mist [1] 0..1 (+ bank {from, at, z0}: shot 18's mist bank), police [false] (2 cars at x 7-12, z -4), mud [false], branchDip [0] deg
//                     (birch (1.8,-3.4) bough), lampOn [false] (lantern glow on the canvas), figs [[{at:[x,y,z], svg}]] (people cards), seed [1].
//   spit(K,t,o)       S4 (12, 32, 33, 34): same shore() world seen from the far side. o.shake / o.collapse (tent), hummock + 2 boy slots, glint {on}.
//   tentInterior(K,t,o) S1 (1, 4, 11, 15, 16): light ["DAWN"|"NIGHT_BLUE"], bags [true] (Maila rust z +0.84, Nils olive +0.28, Seppo navy -0.28, Anja
//                     mustard -0.84: NOTES D1 from the lake wall), lantern {on,swing,ember}, stuff [true] (thermos, mugs, radio, buns), shadow
//                     {pose "bent"|"walk"|"stand", at:[x,z], t0} (shadowOnCanvas), blade [false] (shot 1 tip: 0.4-0.9 s push), amp, bulge, pinned [true].
//   forestTrack(K,t,o)  S3 (7); fiveFloor(K,t,o)  S5 (25) o.mat [0..1 lifted], o.shoes ["HIDDEN"]; hospital(K,t,o)  S6 (23, 24 open) o.clock [t];
//   kiosk(K,t,o)  S7 (27) o.shutter [0..1 closed]; darkLake(K,t,o)  S8 (28); lab(K,t,o)  S9 (29) o.swab [0..1]; doorway(K,t,o)  S10 (30) o.cuff [0..1];
//   court(K,t,o)  S11 (6, 31) o.door [0..1], o.gavel [0..1 down].   Hands and people: pass o.figs; the kit sets only logs props/surfaces.
// PROPS
//   tent(K,t,o)  SVG of the tent alone (also used by shore/spit): o.state "STANDING"|"LAMPLIT"|"FLAT" [STANDING], o.amp [0] SHAKE 0..1.5 (walls ripple
//                8-12 cm at 4-5 Hz, ridge +-6 cm), o.bulge {p 0..1 (14-15 cm deep), x, z} (lake slope), o.slit [0] seconds since the blade (6 cm cone dent
//                0.25-0.4 s then a 2 px slit), o.u [null] COLLAPSE 0..1 = 0..1.5 s (front upright breaks at 0.3 s, ridge drops, back upright leans to 35 deg
//                above the ground and stays, puff at 1.1-1.5 s), o.pinned [true], o.sil [LAMPLIT: 4 sitting silhouettes]. Origin = floor centre.
//   propView(K,t,kind,o) a prop alone on neutral ground: "tent-<STATE>" | "bike-A|B" (o.key in|out|none) | "shoes-PAIR|HIDDEN" | "labshoes" | "binoc" | "gavel". Lantern: lantern(K,p,{on,swing,ember,st}).
//   blade(K, tipWorld, t) shot 1 sliver (0.4-0.9 s push, glint 0.9 s).
//   shadowOnCanvas(K, fig, pose, t, o) -> { svg, tip:[x,y] }  projects fig (fn(pose,t) -> [[u,v]..] metres; default KILLER_OUT) onto the lake slope along SUN.dir.
//   binoMask(innerSvg) 33: two circles r 520 at (360,1040) and (720,1040), 36 px eyecup ring, barrel inside #2c3e54 -> #3a5068, internal arcs.
// LIGHT: LIGHT.<NAME> = { hot, dark, amb, grade, amt, glow }  (names GOLD NIGHT_BLUE DAWN MORNING HOSPITAL DUSK LAB STAIR COURT); SUN = { dir, ... };
//        gradeFrame(K, mode, lights, o) = the frame grade (+ night lift); pal(mode) = the palette ladder.
// Where props touch: bikes/shoes/key/gavel/lantern/tent pegs log logProp / logSurface (contactcheck) in frame px when drawn by a 3D set.
// Moves (all functions of t): mist bands drift +x (0.06 / 0.10 / 0.04 m/s), reeds +-4 deg at 0.4 Hz, ripple dashes slide, birch leaves +-2 px at 1.5 Hz,
//   pines +-1 deg at 0.2 Hz, canvas breath +-1.5 cm at 0.2 Hz; GOLD swallows, NIGHT_BLUE moths, DAWN dew sparkle (1-2 per s).
import { PAL, n, ns, lerp, clamp, mix, shade, rng, pp, ell, g, ink, shape, poly, glint, setInk, ticks, dots } from "./oldcel.mjs";
import { mkCam, toCam, scrK, proj, P3, L3, onScr, pth, h2, cen, vsub, vdot, vnorm, vadd, vcross } from "./oldcel3d.mjs";
import { logProp, logSurface } from "./contacts.mjs";
export { mkCam, toCam, proj };
PAL.ink = "#1c1a28";
const PI = Math.PI, INK = "#1c1a28";

// ================================================================ ONE OBJECT, ONE COLOUR (DESIGN-SETS section 1)
export const SC = {
  canvas: "#e8dcb8", canvasD: "#b4a888", seam: "#a89a78", sod: "#7a3a26", patch: "#d8c8a0", pole: "#c89a5a", poleD: "#8a6232", raw: "#f0dcb0",
  rust: "#c4562a", olive: "#4e7a3a", mustard: "#d0a032", navy: "#2e4e8e", sheet: "#4a5e4e", sheetD: "#34443a",
  tin: "#b8302a", tinD: "#7a1e1a", brass: "#d6a84a", flame: "#ffd27a",
  tankA: "#b8282a", tankAD: "#7a1a1e", tankB: "#2e7a72", tankBD: "#1e524c", knee: "#efe2c4", pin: "#d6a84a", frame: "#1e1e24", chrome: "#d8dee6", chromeD: "#8a929e", tyre: "#26262a", saddle: "#5a3422",
  slot: "#0e0e14", steel: "#c8ccd4", steelD: "#7a808c", tab: "#7a4a2a",
  shoe: "#6a3a22", shoeD: "#4a2616", lace: "#e0d4b8", sole: "#2a201a", stain: "#2a1a12", bladeC: "#e4ecf6", spine: "#5a6478",
  bino: "#1e1e22", strap: "#6a4428", birch: "#eef0f2", birchD: "#b8c0cc", lent: "#1e2030", bark: "#6a5a50", barkHi: "#c0683a",
  reed: "#c8a870", stem: "#a89060", shoot: "#6aa040", gavel: "#d8a868", gavelD: "#9a6a3a", band: "#4a2a1a", kiosk: "#9a3a2a", kioskD: "#6a2418", trim: "#f0ece0", tar: "#3a3a40",
  thermos: "#a83a30", mug: "#f4f2ea", mugRim: "#2a4a9a", radio: "#e8dcc0", radioD: "#7a2a30", bun: "#c8a070", earth: "#8a6a4a", rut: "#9a7a50", gravel: "#b0a088", hum: "#5a7a4a",
  mint: "#cfe8da", dado: "#5e9e86", enamel: "#f2f6f6", blanket: "#5a6a80", sheetH: "#b8c8d4", parquet: "#d8b888", parquetD: "#b8946a", birchT: "#e0c48c", chairB: "#2e4a8a",
  kraft: "#c49a68", tag: "#e8d4a0", cap: "#3a6ad0", lamp: "#7a8088", benchT: "#eef2f4", door: "#d6b47a", terrazzo: "#b8b4ac", dadoS: "#a8c8b0", hall: "#ffc878", moss: "#6aa83a", mossD: "#3e7a2e", blue: "#3a7a3a",
};
// ================================================================ LIGHT (section 2): same fields as Rio's LIGHT
export const LIGHT = {
  GOLD: { hot: "#ffe0a0", dark: "#4a3a5e", amb: 0.30, grade: "#e8b070", amt: 0.12, glow: "#ffcf70" },
  NIGHT_BLUE: { hot: "#b8d4ff", dark: "#1a2858", amb: 0.12, grade: "#3a4e9a", amt: 0.48, glow: "#f4b050" },
  DAWN: { hot: "#eaf2ff", dark: "#22346a", amb: 0.22, grade: "#4a6aaa", amt: 0.36, glow: "#cfe6ff" },
  MORNING: { hot: "#fffaf0", dark: "#5a6a8a", amb: 0.42, grade: "#e0e8ee", amt: 0.05, glow: "#fff6e0" },
  HOSPITAL: { hot: "#f4fbff", dark: "#5a7a8a", amb: 0.40, grade: "#d8ece4", amt: 0.06, glow: "#ffffff" },
  DUSK: { hot: "#ffc468", dark: "#1c2458", amb: 0.12, grade: "#3a4a90", amt: 0.45, glow: "#ffb050" },
  LAB: { hot: "#fff4dc", dark: "#3a4a6a", amb: 0.30, grade: "#c8d8e8", amt: 0.12, glow: "#ffe8b8" },
  STAIR: { hot: "#eef6ff", dark: "#3a4868", amb: 0.30, grade: "#b0c4dc", amt: 0.15, glow: "#ffc878" },
  COURT: { hot: "#fffaf0", dark: "#5a6280", amb: 0.40, grade: "#e4e0d4", amt: 0.05, glow: "#fff6dc" },
};
// the sun: SUN.dir = the way the light travels (DESIGN-SETS: -0.45 -0.09 -0.89 = low sun over the lake, from +z +x at dawn)
export const SUN = { dir: [-0.45, -0.09, -0.89], DAWN: vnorm([0.45, 0.09, 0.89]), GOLD: vnorm([-0.5, 0.14, 0.85]), MORNING: vnorm([0.1, 0.8, -0.55]), NIGHT_BLUE: vnorm([0.0, 0.5, 0.85]) };
// night modes keep the picture readable: a cool screen lift (tuned by the measured means, guide A8)
const LIFT = { NIGHT_BLUE: 0.16, DAWN: 0.10, DUSK: 0.10, GOLD: 0, MORNING: 0, HOSPITAL: 0, LAB: 0.02, STAIR: 0.02, COURT: 0 };
// palette ladders (outdoor states) + indoor basics. sky = [zenith, horizon]
const PALS = {
  GOLD: { sky: ["#7ab0e0", "#f2a85a"], lake: "#e8a85a", lakeF: "#f0b868", sheen: "#ffd890", glit: "#fff0b8", rip: "#b8784a", grass: "#8ab040", grassS: "#3e6a3e", pine: "#2e5a3a", pineU: "#1e3a32", trunk: "#6a5a50", trunkHi: "#d8783e", birch: "#fbeed8", birchS: "#c8b8a8", canvas: "#f4e2b4", canvasS: "#c8a478", mist: "#f2c890", mistOp: 0.35, shad: "#5a4a7a", shadOp: 0.45, earth: "#a88858", far: "#2a4a3a", reed: "#d8b070", sun: SUN.GOLD, soil: "#7a5a3a" },
  NIGHT_BLUE: { sky: ["#24307a", "#8fb4ec"], lake: "#344e9a", lakeF: "#8fb0e8", sheen: "#8fb0e8", glit: "#b8d0ff", rip: "#5a7ac8", grass: "#24486a", grassS: "#183858", pine: "#14284e", pineU: "#0e1c40", trunk: "#2a3a64", trunkHi: "#3a4c80", birch: "#9aaee0", birchS: "#5a6ca8", canvas: "#4c66b4", canvasS: "#34488c", mist: "#7a9ad8", mistOp: 0.40, shad: "#101c48", shadOp: 0.5, earth: "#3e4c78", far: "#14224a", reed: "#6a80b8", sun: SUN.NIGHT_BLUE, soil: "#2a3860" },
  DAWN: { sky: ["#3e6ac0", "#a8d4f0"], lake: "#3e6aa8", lakeF: "#8ad4ec", sheen: "#8ad4ec", glit: "#d8f2ff", rip: "#2a4e8a", grass: "#2e6a5a", grassS: "#1e4a48", pine: "#1a4048", pineU: "#10303a", trunk: "#2a4a52", trunkHi: "#3a6a6a", birch: "#e6eef8", birchS: "#8aa4cc", canvas: "#eef0f4", canvasS: "#8aa4cc", mist: "#d4e8f8", mistOp: 0.45, shad: "#1e3a78", shadOp: 0.40, earth: "#5a6a6a", far: "#1c4048", reed: "#b8a880", sun: SUN.DAWN, soil: "#3a5058" },
  MORNING: { sky: ["#a8cce8", "#e8f2fa"], lake: "#5a8ab8", lakeF: "#e8f4ff", sheen: "#e8f4ff", glit: "#ffffff", rip: "#3a6a98", grass: "#5aa040", grassS: "#3a7a3a", pine: "#2a5a3a", pineU: "#1e4a34", trunk: "#6a5a50", trunkHi: "#c0683a", birch: "#f8f8f4", birchS: "#b8c0cc", canvas: "#e8dcb8", canvasS: "#b4a888", mist: "#eef4f8", mistOp: 0.30, shad: "#6a7aa8", shadOp: 0.30, earth: "#8a6a4a", far: "#3a6a50", reed: "#c8a870", sun: SUN.MORNING, soil: "#6a4a30" },
  DUSK: { sky: ["#2a3a8a", "#e8884a"], lake: "#34408a", lakeF: "#e8884a", sheen: "#ffb050", glit: "#ffb050", rip: "#5a62b0", grass: "#2a4a60", grassS: "#1a3450", pine: "#16284e", pineU: "#101c40", trunk: "#2a3a64", trunkHi: "#4a4a78", birch: "#a8b0e0", birchS: "#5a6aa8", canvas: "#8a9ad0", canvasS: "#4a5a98", mist: "#9a9ad0", mistOp: 0.30, shad: "#101c48", shadOp: 0.5, earth: "#4a4a6a", far: "#16284e", reed: "#6a70a8", sun: vnorm([0, 0.2, 0.9]), soil: "#2a3860" },
};
export const pal = (mode) => PALS[mode] || PALS.MORNING;
// ================================================================ helpers (copied from crime-heist-rio-sets: bin, pool, pool3, beam3, segs3, motes, floorShadow, shadowRect, grade, cyl, skyFill, tube3)
let WID = 0; const uid = (p) => `bd${p}${WID++}`; export const resetIds = () => { WID = 0; };
const cp = (x, y, r) => `M${n(x - r)},${n(y)}a${n(r)},${n(r)} 0 1,0 ${n(2 * r)},0a${n(r)},${n(r)} 0 1,0 ${n(-2 * r)},0Z`;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const ramp = (v, a, b) => clamp((v - a) / (b - a));
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const sin = Math.sin, cos = Math.cos, TAU = 2 * PI;
const hz = (col, d, mist, k = 1) => (d <= 5 ? col : mix(col, mist, clamp((d - 5) / 115 * 0.45 * k, 0, 0.5)));   // haze: 0 % at 5 m, 45 % at 120 m
function bin(K) { const it = []; return { add(p, svg, bias = 0) { if (svg) it.push([toCam(K, p)[2] + bias, svg]); }, put(z, svg) { if (svg) it.push([z, svg]); }, out() { return it.sort((a, b) => b[0] - a[0]).map((x) => x[1]).join(""); } }; }
function putFigs(K, S, figs) { for (const f of figs || []) S.add(f.at, typeof f.svg === "function" ? f.svg() : f.svg, f.bias ?? 0); }
const radial = (id, col, op) => `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${ns(op)}"/><stop offset="0.25" stop-color="${col}" stop-opacity="${ns(op * 0.7)}"/><stop offset="0.5" stop-color="${col}" stop-opacity="${ns(op * 0.34)}"/><stop offset="0.78" stop-color="${col}" stop-opacity="${ns(op * 0.1)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
export const pool = (x, y, rx, ry, col, op = 0.5, blend = "screen") => { const id = uid("pl"); return radial(id, col, clamp(op, 0, 1)) + `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}/>`; };
function pool3(K, c, U, V, r, col, op = 0.5, blend = "screen", clipQ = null) {
  const q = proj(K, c), a = proj(K, vadd(c, U, r)), b = proj(K, vadd(c, V, r)); if (!q || !a || !b || toCam(K, c)[2] < 0.25) return "";
  const id = uid("pl"), M = `matrix(${ns((a[0] - q[0]) / 100)} ${ns((a[1] - q[1]) / 100)} ${ns((b[0] - q[0]) / 100)} ${ns((b[1] - q[1]) / 100)} ${n(q[0])} ${n(q[1])})`;
  let s = radial(id, col, clamp(op, 0, 1)) + `<g transform="${M}"><circle r="100" fill="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}/></g>`;
  if (clipQ) { const cid = uid("pc"); s = `<clipPath id="${cid}"><path d="${pth(clipQ)}Z"/></clipPath><g clip-path="url(#${cid})">${s}</g>`; }
  return s; }
function beam3(K, from, to, r, col = "#eef2ff", op = 0.24) {
  const a = proj(K, from), c = toCam(K, to); if (!a || c[2] < 0.3) return ""; const b = proj(K, to), rr = clamp(r * K.f3 / c[2], 10, 900), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -sin(ang), ny = cos(ang);
  return `<path d="${pth(pp(a[0] + nx * 6, a[1] + ny * 6, b[0] + nx * rr, b[1] + ny * rr, b[0] - nx * rr, b[1] - ny * rr, a[0] - nx * 6, a[1] - ny * 6))}Z" fill="${col}" opacity="${ns(op * 0.5)}" style="mix-blend-mode:screen"/>`; }
function segs3(K, S, col, wM, op = 1, wMax = 5) {
  let d = "", zs = 0, k = 0;
  for (const [a, b] of S) { const l = L3(K, a, b); if (!l) continue; if (Math.max(l[0][0], l[1][0]) < -50 || Math.min(l[0][0], l[1][0]) > 1130 || Math.max(l[0][1], l[1][1]) < -50 || Math.min(l[0][1], l[1][1]) > 1970) continue; d += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; zs += Math.max(0.3, toCam(K, lerp3(a, b, 0.5))[2]); k++; }
  return d ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(clamp(wM * K.f3 / (zs / k), 0.6, wMax))}" stroke-linecap="round" opacity="${op}"/>` : ""; }
function motes(K, t, C, Rr, N = 26, seed = 59000, col = "#fff4d0") {
  let a = "", b = "";
  for (let i = 0; i < N; i++) { const Hh = 2 * Rr[1], p = [C[0] + (h2(seed, i, 1) - 0.5) * 2 * Rr[0] + 0.04 * sin(t * 0.37 + i * 1.7), C[1] - Rr[1] + ((h2(seed, i, 2) * Hh - t * 0.025 * (0.5 + h2(seed, i, 5))) % Hh + Hh) % Hh, C[2] + (h2(seed, i, 3) - 0.5) * 2 * Rr[2] + 0.04 * cos(t * 0.29 + i)];
    const c = toCam(K, p); if (c[2] < 0.3) continue; const q = proj(K, p); if (!q || q[0] < -10 || q[0] > 1090 || q[1] < -10 || q[1] > 1930) continue; const r = clamp(0.0035 * K.f3 / c[2], 0.9, 4.5);
    if (((h2(seed, i, 7) + t * 0.35) % 1) < 0.55) a += cp(q[0], q[1], r); else b += cp(q[0], q[1], r * 0.8); }
  return (a ? `<path d="${a}" fill="${col}" opacity="0.75"/>` : "") + (b ? `<path d="${b}" fill="${col}" opacity="0.35"/>` : ""); }
const circ3 = (Cn, U, V, r, k = 18, ry = r) => Array.from({ length: k }, (_, i) => { const a = i / k * TAU; return vadd(vadd(Cn, U, cos(a) * r), V, sin(a) * ry); });
function floorShadow(K, c, rx, rz, op = 0.3, col = "#1a1030") { let s = ""; for (const [k, o] of [[1.35, 0.4], [1, 1]]) { const P = P3(K, circ3([c[0], (c[1] || 0) + 0.004, c[2]], [1, 0, 0], [0, 0, 1], rx * k, 16, rz * k)); if (P) s += `<path d="${pth(P)}Z" fill="${col}" opacity="${ns(op * o)}"/>`; } return s; }
function shadowRect(K, x0, x1, z0, z1, op = 0.28, y = 0.004, col = "#1a1030") { let s = ""; for (const [e, o] of [[0.08, 0.45], [0.02, 1]]) { const P = P3(K, [[x0 - e, y, z0 - e], [x1 + e, y, z0 - e], [x1 + e, y, z1 + e], [x0 - e, y, z1 + e]]); if (P) s += `<path d="${pth(P)}Z" fill="${col}" opacity="${ns(op * o)}"/>`; } return s; }
// the grade: multiply everywhere except soft rings round the lights ([{p:[x,y,z], r (m), k}]) + a soft glow there; + the night lift
function grade(K, mode, lights, amt) {
  const M = LIGHT[mode] || LIGHT.MORNING; amt = amt ?? M.amt; if (amt <= 0) return ""; const id = uid("gr"); let mask = `<mask id="${id}"><rect width="1080" height="1920" fill="#fff"/>`, gl = "";
  for (const L of lights || []) { const c = toCam(K, L.p); if (c[2] < 0.3) continue; const q = proj(K, L.p), r = clamp(L.r * K.f3 / c[2], 20, 1400), gid = uid("gh");
    mask += `<radialGradient id="${gid}"><stop offset="0" stop-color="#000" stop-opacity="${ns(L.k)}"/><stop offset="0.35" stop-color="#000" stop-opacity="${ns(0.75 * L.k)}"/><stop offset="0.65" stop-color="#000" stop-opacity="${ns(0.32 * L.k)}"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(r)}" ry="${n(r * 0.92)}" fill="url(#${gid})"/>`; gl += pool(q[0], q[1], r * 0.4, r * 0.37, M.glow, 0.3 * L.k, "soft-light"); }
  return `<defs>${mask}</mask></defs><rect width="1080" height="1920" fill="${mix("#ffffff", M.grade, clamp(amt))}" mask="url(#${id})" style="mix-blend-mode:multiply"/>` + gl; }
export function gradeFrame(K, mode, lights, o = {}) { const lift = o.lift ?? LIFT[mode] ?? 0; return grade(K, mode, lights, o.amt) + (lift > 0 ? `<rect width="1080" height="1920" fill="${o.liftCol || "#6f86c0"}" opacity="${ns(lift)}" style="mix-blend-mode:screen"/>` : ""); }
const horizonY = (K) => { const f = [K.f[0], 0, K.f[2]], m = Math.hypot(f[0], f[2]); if (m < 0.2) return K.f[1] > 0 ? 1e4 : -1e4; const q = toCam(K, [K.C[0] + f[0] / m * 800, K.C[1], K.C[2] + f[2] / m * 800]); return q[2] < 0.25 ? 960 : scrK(K, q)[1]; };
// the sky: gradient zenith -> horizon (screen y) + a warm band on the sun's side (DAWN apricot) + slow clouds
function skyFill(K, mode, t, o = {}) {
  const Pl = pal(mode), hy = clamp(horizonY(K), -300, 3200), id = uid("sk"); let s = `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(Math.min(-400, hy - 1000))}" x2="0" y2="${n(hy)}"><stop offset="0" stop-color="${Pl.sky[0]}"/><stop offset="1" stop-color="${Pl.sky[1]}"/></linearGradient></defs><rect x="-10" y="-10" width="1100" height="1940" fill="url(#${id})"/>`;
  if (mode === "DAWN" || mode === "DUSK") { const band = mode === "DAWN" ? "#f2b48c" : "#ff9a50", hh = 0.04 * 1000; s += `<rect x="-10" y="${n(hy - hh * 1.6)}" width="1100" height="${n(hh * 1.6)}" fill="${band}" opacity="${mode === "DAWN" ? 0.55 : 0.7}" style="mix-blend-mode:normal"/>`; }
  if (mode === "NIGHT_BLUE") s += `<rect x="-10" y="${n(hy - 14)}" width="1100" height="14" fill="#e89a8a" opacity="0.8"/>`;
  if (mode === "MORNING" || mode === "GOLD") for (let i = 0; i < 5; i++) { const x = (h2(i, 1, 70) * 1500 + t * (3 + 2 * h2(i, 2, 70))) % 1500 - 200, y = hy - 160 - h2(i, 3, 70) * 520, w = 150 + h2(i, 4, 70) * 140; s += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(w)}" ry="${n(w * 0.15)}" fill="${mode === "GOLD" ? "#ffd8a0" : "#ffffff"}" opacity="0.5"/>`; }
  return s; }
// tube along a world polyline (ropes, cables): a stroked polyline with a width in metres
function tube3(K, pts, wM, col, op = 1, wMax = 6) { const q = pts.map((p) => proj(K, p)).filter(Boolean); if (q.length < 2) return ""; const z = toCam(K, pts[Math.floor(pts.length / 2)])[2]; return `<path d="${pth(q)}" fill="none" stroke="${col}" stroke-width="${n(clamp(wM * K.f3 / Math.max(0.3, z), 0.8, wMax))}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`; }
const tone = (col, sh, b) => (b > 0.55 ? col : b > 0.25 ? mix(col, sh, 0.35) : sh);
const fp = (pts, fill, w = 2.2, extra = "") => (pts && pts.length > 2 ? `<path d="${pth(pts)}Z" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" ${extra}/>` : "");
const qpath = (K, P) => P3(K, P);
const sorted = (arr) => arr.sort((a, b) => b[0] - a[0]).map((x) => x[1]).join("");
// a lit box: 3 visible faces sorted. a, b = opposite corners. col lit, sh shade tone; L = unit vector toward the light
function box(K, a, b, col, sh, L, o = {}) {
  const [x0, y0, z0] = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2])], [x1, y1, z1] = [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])];
  const F = [[[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [-1, 0, 0]], [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [1, 0, 0]], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]],
    [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0]], [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, -1]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]]], c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], out = [];
  for (const f of F) { const nr = f[4], fc = cen(f.slice(0, 4)); if (vdot(nr, vsub(K.C, fc)) <= 0) continue; const q = P3(K, f.slice(0, 4)); if (!q) continue; const bb = vdot(nr, L) * 0.5 + 0.5; out.push([toCam(K, fc)[2], fp(q, (o.cols && o.cols[F.indexOf(f)]) || (nr[1] > 0.5 ? col : tone(col, sh, bb)), o.w ?? 2)]); }
  return sorted(out); }
// a loft: rings (arrays of 3D points, same count, closed) -> shaded quads between consecutive rings, culled + sorted
function loft(K, rings, col, sh, L, o = {}) {
  const out = []; for (let i = 0; i + 1 < rings.length; i++) { const A = rings[i], B = rings[i + 1], m = A.length;
    for (let j = 0; j < m; j++) { const P = [A[j], A[(j + 1) % m], B[(j + 1) % m], B[j]], c = cen(P); let nr = vnorm(vcross(vsub(P[1], P[0]), vsub(P[3], P[0]))); if (o.flip) nr = nr.map((v) => -v); const rc = cen(rings.flat()); if (vdot(nr, vsub(c, rc)) < 0 && !o.noFix) nr = nr.map((v) => -v);
      if (vdot(nr, vsub(K.C, c)) <= 0) { if (!o.both) continue; nr = nr.map((v) => -v); } const q = P3(K, P); if (!q) continue; const b = vdot(nr, L) * 0.5 + 0.5; out.push([toCam(K, c)[2], fp(q, o.colAt ? o.colAt(i, j, tone(col, sh, b)) : tone(col, sh, b), o.w ?? 1.6)]); } }
  return sorted(out); }
const ringE = (c, ax, ay, rA, rB, k = 12) => Array.from({ length: k }, (_, i) => { const a = i / k * TAU; return vadd(vadd(c, ax, cos(a) * rA), ay, sin(a) * rB); });
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;

// ================================================================ THE TENT (props 1): panels deformed point by point from the standing shape
const PROF = [[0, 1.45], [0.575, 0.9], [1.15, 0.35], [1.15, 0.15], [1.15, 0]];   // (|z|, y) from the ridge to the ground
const gableTop = (z) => 1.45 - (1.1 / 1.15) * Math.abs(z);
const profAt = (v) => { const f = clamp(v) * 4, i = Math.min(3, Math.floor(f)), u = f - i; return [lerp(PROF[i][0], PROF[i + 1][0], u), lerp(PROF[i][1], PROF[i + 1][1], u)]; };
// standing point of a panel: kind "lake" | "forest" (u 0..1 along x, v 0..1 ridge -> ground), "gE" | "gW" (u 0..1 along z, v 0..1 up the gable height)
const SP = (kind, u, v) => { if (kind === "lake" || kind === "forest") { const [z, y] = profAt(v); return [-1.1 + 2.2 * u, y, kind === "lake" ? z : -z]; } const z = -1.15 + 2.3 * u; return [kind === "gE" ? 1.1 : -1.1, v * gableTop(z), z]; };
const NR = { lake: [0, 0.69, 0.72], forest: [0, 0.69, -0.72], wall: [0, 0, 1], gE: [1, 0, 0], gW: [-1, 0, 0] };
const flatH = (x, z, hp, low) => { const ef = Math.max(0, 1 - ((Math.abs(x) / 1.45) ** 4 + (Math.abs(z) / 1.45) ** 4)) ** 0.5; let h = 0.08; for (const [cx, cz, a, r2] of [[-0.6, 0.3, 0.30, 0.3], [0.2, -0.4, 0.22, 0.3], [0.8, 0.5, 0.17, 0.3]]) h += low * a * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / r2); h += hp * 0.70 * Math.exp(-((x + 0.45) ** 2 / 0.5 + z * z / 0.9)); return h * ef + 0.02; };
// the standing point p (with its outward normal) at time t -> current point
function deformer(t, o) {
  const amp = o.amp || 0, tc = o.u != null ? o.u * 1.5 : null, flat = o.state === "FLAT", bl = o.bulge, sl = o.slit, br = 0.012 * sin(TAU * 0.2 * t);
  return (p, nr, kind = "") => {
    let [x, y, z] = p;
    z *= 1 + br; y *= 1 + 0.6 * br;
    if (amp > 0) { const ph = h2(Math.floor((x + 1.1) / 0.55), Math.round(z * 2), 31) * TAU, w = Math.min(1, 0.25 + y / 0.6), v = amp * 0.10 * sin(TAU * (4 + h2(Math.floor((x + 1.1) / 0.55), 3, 7)) * t + ph) * w; x += nr[0] * v; y += nr[1] * v; z += nr[2] * v; z += 0.06 * amp * sin(TAU * 2.2 * t) * (y / 1.45); }
    if (bl && bl.p > 0 && kind === "lake") { const d = 0.15 * bl.p * Math.exp(-(((x - (bl.x ?? -0.4)) ** 2) + ((z - (bl.z ?? 0.55)) ** 2)) / (2 * 0.28 ** 2)); x -= nr[0] * d; y -= nr[1] * d; z -= nr[2] * d; }
    if (sl != null && sl >= 0.15 && kind === "lake") { const a = o.slitAt || [-0.62, 0.78], d = 0.06 * (sl < 0.25 ? ramp(sl, 0.15, 0.25) * 0.4 : sl < 0.4 ? 0.4 + 0.6 * ramp(sl, 0.25, 0.4) : Math.max(0, 1 - ramp(sl, 0.4, 0.6))) * Math.exp(-(((x - a[0]) ** 2) + ((z - a[1]) ** 2)) / (2 * 0.07 ** 2)); x -= nr[0] * d; y -= nr[1] * d; z -= nr[2] * d; }
    if (tc != null || flat) {
      const T = flat ? 9 : tc, lag = 0.25 * (1.1 - x) / 2.2, s = flat ? 1 : ease((T - 0.3 - lag) / 0.6), hp = flat ? 0 : ease((T - 0.6) / 0.5), low = flat ? 1 : ease((T - 1.0) / 0.5);
      const fx = x * 1.14, fz = z * 1.16, fy = flatH(x, z, hp, low) + (y > 0.01 && !flat && s < 1 ? 0 : 0);
      y += 0.12 * sin(PI * s) * Math.exp(-(((x - 0.3) / 0.35) ** 2)) * (y / 1.45);
      if (!flat && T > 1.1) { const pu = Math.sin(PI * clamp((T - 1.1) / 0.4)); y += 0.10 * pu * Math.exp(-(((x - 1.1) ** 2) + ((z + 1.15) ** 2)) / 0.3); }
      x = lerp(x, fx, s); z = lerp(z, fz, s); y = lerp(y, fy, s);
    }
    return [x, y, z];
  };
}
const QCACHE = {};
function panelQuads() {   // [{ kind, nr, P: [4 standing points], seam }] built once
  if (QCACHE.q) return QCACHE.q; const out = [], NU = 8, NV = 4;
  for (const kind of ["lake", "forest"]) for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const v0 = j / NV, v1 = (j + 1) / NV, nr = j < 2 ? NR[kind] : (kind === "lake" ? NR.wall : [0, 0, -1]); out.push({ kind, nr, row: j, col: i, P: [SP(kind, i / NU, v0), SP(kind, (i + 1) / NU, v0), SP(kind, (i + 1) / NU, v1), SP(kind, i / NU, v1)], sod: j === 3 }); }
  for (const kind of ["gE", "gW"]) { const NG = 8; for (let i = 0; i < NG; i++) for (let j = 0; j < 4; j++) { const v0 = j / 4, v1 = (j + 1) / 4; out.push({ kind, nr: NR[kind], row: j, col: i, P: [SP(kind, i / NG, v0), SP(kind, (i + 1) / NG, v0), SP(kind, (i + 1) / NG, v1), SP(kind, i / NG, v1)], sod: j === 0 }); } }
  return (QCACHE.q = out);
}
// tent(K, t, o) -> { svg, cut (screen polygon of the lake slope), pts }  (o.inside = the camera stands in the tent: draw the inner faces)
export function tent(K, t, o = {}) {
  const Pl = pal(o.light || "DAWN"), mode = o.light || "DAWN", L = Pl.sun, D = deformer(t, o), inside = !!o.inside, tc = o.u != null ? o.u * 1.5 : null, collapsed = tc != null || o.state === "FLAT";
  const lamp = o.state === "LAMPLIT" || o.lampOn, out = [], lampP = [0, 1.25, 0];
  const lit = (q, b) => {
    if (mode === "NIGHT_BLUE" && lamp && !inside) { const c = cen(q.P), r = Math.hypot(c[0] - lampP[0], c[1] - lampP[1], c[2] - lampP[2]); return mix("#f8c470", "#d08a40", clamp(r / 1.7)); }
    if (inside) { const base = mode === "DAWN" ? { lake: "#a9c0e6", forest: "#7c9cd0", gE: "#6f8cc4", gW: "#6f8cc4" } : { lake: "#5a74c0", forest: "#3e56a0", gE: "#4a62b0", gW: "#4a62b0" }; let c = base[q.kind]; if (q.row >= 2 && (q.kind === "lake" || q.kind === "forest")) c = mix(c, mode === "DAWN" ? "#8aa4cc" : "#2e4488", 0.28); return q.sod ? mix(c, "#5a3a4a", 0.8) : c; }
    let c = q.sod ? SC.sod : Pl.canvas; if (q.sod && b < 0.25) c = mix(c, "#3a1a14", 0.35); else if (!q.sod) c = collapsed && mode !== "NIGHT_BLUE" ? mix(Pl.canvasS, Pl.canvas, clamp((b - 0.5) / 0.35)) : tone(Pl.canvas, Pl.canvasS, b);
    if (q.kind === "forest" && !q.sod && (o.patch ?? true)) { const u = (q.col + 0.5) / 8, v = (q.row + 0.5) / 4; if ((u > 0.2 && u < 0.4 && v < 0.75) || (u > 0.2 && u < 0.6 && v > 0.5 && v < 0.75)) c = mix(c, SC.patch, 0.7); }
    return c; };
  const dq = (q) => q.P.map((p) => D(p, q.nr, q.kind)), all = [];
  for (const q of panelQuads()) {
    const P = dq(q), c = cen(P); let nr = q.nr;
    if (collapsed) { nr = vnorm(vcross(vsub(P[1], P[0]), vsub(P[3], P[0]))); if (vdot(nr, [0, 1, 0]) < 0) nr = nr.map((v) => -v); if (inside) nr = nr.map((v) => -v); }
    else if (vdot(q.nr, vsub(K.C, c)) * (inside ? -1 : 1) <= 0) continue;
    const poly3 = P3(K, P); if (!poly3) continue; const b = vdot(collapsed ? nr : q.nr, L), bb = inside ? 0.6 : b;
    let col = lit(q, bb); if (collapsed && !inside && o.light === "NIGHT_BLUE") col = tone(Pl.canvas, Pl.canvasS, b);
    if (q.row < 4 && (q.kind === "lake" || q.kind === "forest") && !q.sod && !inside) { /* seams drawn after */ }
    out.push([toCam(K, c)[2], `<path d="${pth(poly3)}Z" fill="${col}" stroke="${mix(col, "#1c1a28", 0.28)}" stroke-width="1.1" stroke-linejoin="round"/>`]); all.push({ q, P, poly3 }); }
  // seams every 0.55 m (every second column), 3 px #a89a78 (inside: darker translucency bands #b8c8e0)
  let seg = []; for (const a of all) if ((a.q.col % 2 === 0) && (a.q.kind === "lake" || a.q.kind === "forest")) seg.push([a.P[0], a.P[3]]);
  const seamCol = inside ? (mode === "DAWN" ? "#8fa6cf" : "#34488c") : SC.seam, seamW = inside ? 0.012 : 0.014;
  const seamSvg = segs3(K, seg, seamCol, seamW, inside ? 0.9 : 0.9, inside ? 3.4 : 3.2);
  // outline of the lake slope (for the shadow clip) and a stand-in for lit panels
  const cutP = [[-1.1, 1.45, 0], [1.1, 1.45, 0], [1.1, 0.35, 1.15], [-1.1, 0.35, 1.15]].map((p) => D(p, NR.lake, "lake")), cut = P3(K, cutP);
  // door flap on the +x gable: two triangular door panels, 5 ties; the lake-side lower corner pinned back (a triangle 0.45 high, 0.40 wide)
  const G = (z, y) => D([1.1, y, z], NR.gE, "gE"), dec = [];
  const gE = (zy) => P3(K, zy.map(([z, y]) => G(z, y)));
  if (!collapsed || (tc != null && tc < 0.5)) {
    const cE = G(0, 0.6); if (inside ? vdot(NR.gE, vsub(K.C, cE)) < 0 : vdot(NR.gE, vsub(K.C, cE)) > 0) {
      const dL = gE([[-0.45, 0], [0, 0], [0, 1.3]]), dR = gE([[0, 0], [0.45, 0], [0, 1.3]]), dc = inside ? (mode === "DAWN" ? "#a8c0e6" : "#4a62b0") : mix(tone(Pl.canvas, Pl.canvasS, NR.gE[0] * L[0]), "#000000", 0.06);
      if (dL) dec.push(fp(dL, dc, 1.6)); if (dR) dec.push(fp(dR, dc, 1.6));
      for (let i = 0; i < 5; i++) { const yy = 0.15 + i * 0.25, w = 1.3 - yy, a = P3(K, [G(-0.03, yy), G(0.03, yy), G(0.03, yy + 0.05), G(-0.03, yy + 0.05)]); const a2 = gE([[-0.06, yy - 0.02], [0.06, yy - 0.02], [0.06, yy + 0.03], [-0.06, yy + 0.03]]); if (a2 && w > 0.1) dec.push(fp(a2, "#6a5a48", 1.2)); }
      if (o.pinned ?? true) { const tri = gE([[0, 0], [0.5, 0], [0, 0.55]]); if (tri) dec.push(fp(tri, inside ? (mode === "NIGHT_BLUE" ? "#8fb4ec" : "#bfd8f4") : (lamp ? "#f8c470" : mode === "DAWN" ? "#2a3a70" : "#20306a"), 1.6)); } }
  }
  // the darned patch edge stitches
  // poles + guy ropes + pegs (outside only)
  let pole = "", poleE = "", poleW = "", ropes = "";
  const pk = (a) => proj(K, a);
  if (!inside) {
    const tcc = tc ?? -1, brk = tcc >= 0.3, ang = brk ? ease((tcc - 0.3) / 0.5) * 85 * PI / 180 : 0, base = [1.2, 0, 0], B0 = [1.2, 0.55, 0];
    const stump = [[1.2, 0, 0], B0], upTop = brk ? [B0[0] + sin(ang) * 0.95, B0[1] + cos(ang) * 0.95, 0] : [1.2, 1.5, 0];
    poleE += tube3(K, stump, 0.07, SC.poleD, 1, 9) + tube3(K, stump, 0.045, SC.pole, 1, 6);
    if (!collapsed || brk) { poleE += tube3(K, [B0, upTop], 0.07, SC.poleD, 1, 9) + tube3(K, [B0, upTop], 0.045, SC.pole, 1, 6); }
    if (brk) { const q = pk(B0); if (q) { const k = K.f3 / toCam(K, B0)[2]; poleE += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(Math.max(2.5, 0.022 * k))}" ry="${n(Math.max(2, 0.014 * k))}" fill="${SC.raw}" stroke="${INK}" stroke-width="1.4"/>`; for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.5 + ang, e = [B0[0] + sin(a) * 0.1 * (1 + i * 0.3), B0[1] + cos(a) * 0.1 * (1 + i * 0.3), (i - 1) * 0.015], e2 = pk(e); if (e2) poleE += `<path d="M${n(q[0])},${n(q[1])}L${n(e2[0])},${n(e2[1])}" stroke="${SC.raw}" stroke-width="${n(Math.max(1.5, 0.012 * K.f3 / toCam(K, e)[2]))}" stroke-linecap="round"/>`; } } }
    if (!collapsed || tcc < 0.6) poleW += tube3(K, [[-1.2, 0, 0], [-1.2, 1.5, 0]], 0.07, SC.poleD, 1, 9) + tube3(K, [[-1.2, 0, 0], [-1.2, 1.5, 0]], 0.045, SC.pole, 1, 6);
    else { const lean = ease((tcc - 0.6) / 0.5) * 55 * PI / 180; const top = [-1.2 + sin(lean) * 1.45, cos(lean) * 1.45, 0]; poleW += tube3(K, [[-1.2, 0, 0], top], 0.07, SC.poleD, 1, 9) + tube3(K, [[-1.2, 0, 0], top], 0.045, SC.pole, 1, 6); }
    // ropes: gable pole top -> peg (x +-2.2), sides eave -> peg (z +-1.9)
    const peg = (p) => { const q = pk(p); return q ? `<path d="M${n(q[0])},${n(q[1])}l0,${n(-Math.max(2, 0.07 * K.f3 / toCam(K, p)[2]))}" stroke="${SC.poleD}" stroke-width="${n(Math.max(1.4, 0.025 * K.f3 / toCam(K, p)[2]))}" stroke-linecap="round"/>` : ""; };
    const R = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) R.push([[sx * 1.1, 1.45, 0], [sx * 2.2, 0, sz * 0.7], "g"]);
    for (const sz of [-1, 1]) for (const px of [-0.8, 0, 0.8]) R.push([[px, 0.35, sz * 1.15], [px, 0, sz * 1.9], "s", sz]);
    R.forEach(([a, b, k, sz], i) => { const A = k === "g" ? (collapsed ? D([a[0], 1.45, 0], NR.gE, "") : a) : D(a, NR.lake, "lake"); let Bp = b.slice(); if (o.amp && k === "s" && sz === 1 && i === 8) Bp[1] += 0.03 * o.amp * Math.abs(sin(TAU * 4 * t)); if (collapsed && i === 5) Bp[1] += 0.03;
      const mid = [(A[0] + Bp[0]) / 2, (A[1] + Bp[1]) / 2 - (collapsed ? 0.18 : 0.02), (A[2] + Bp[2]) / 2]; ropes += tube3(K, [A, mid, Bp], 0.012, i === 3 ? "#d8c8a0" : "#d8c8a0", 0.95, 2.6) + peg(Bp);
      if (i === 6 && !collapsed) { const w = pk(lerp3(A, Bp, 0.6)); if (w) ropes += `<path d="M${n(w[0] - 3)},${n(w[1])}l6,0" stroke="#4a4a52" stroke-width="2.4"/>`; } });
  }
  let flatDec = "";
  if (collapsed && !inside) {   // S2: fold wedges, sod band along one edge, broken ridge pole with a raw end, snaking slack ropes (flat tent = a collapsed tent with something under it)
    const fh = (x, z) => D([x, 0.5, z], NR.lake, "lake"), W3 = (x, z, dy = 0.012) => { const q = fh(x, z); return [q[0], q[1] + dy, q[2]]; };
    for (let i = 0; i < 10; i++) { const x = -0.9 + 1.8 * h2(i, 1, 61), z = -0.8 + 1.6 * h2(i, 2, 61), a = h2(i, 3, 61) * PI, l = 0.12 + 0.12 * h2(i, 4, 61), P = P3(K, [W3(x, z), W3(x + cos(a) * l, z + sin(a) * l), W3(x + cos(a + 1.6) * 0.035 + cos(a) * l * 0.5, z + sin(a + 1.6) * 0.035 + sin(a) * l * 0.5)]); if (P) flatDec += `<path d="${pth(P)}Z" fill="${Pl.canvasS}" opacity="0.75"/>`; }
    const sodP = Array.from({ length: 9 }, (_, i) => W3(-1.0 + i * 0.25, -1.0, 0.01)); flatDec += tube3(K, sodP, 0.07, SC.sod, 1, 18) + tube3(K, sodP, 0.012, "#3a1a14", 0.6, 3);
    const b0 = W3(0.55, 0.08, 0.05), b1 = W3(-0.25, -0.15, 0.1), q0 = proj(K, b0); flatDec += tube3(K, [[1.2, 0.5, 0], b0, b1], 0.06, SC.poleD, 1, 9) + tube3(K, [[1.2, 0.5, 0], b0, b1], 0.035, SC.pole, 1, 6); if (q0) { const k = K.f3 / toCam(K, b1)[2], q1 = proj(K, b1); if (q1) flatDec += `<ellipse cx="${n(q1[0])}" cy="${n(q1[1])}" rx="${n(Math.max(3, 0.035 * k))}" ry="${n(Math.max(2.4, 0.02 * k))}" fill="${SC.raw}" stroke="${INK}" stroke-width="1.4"/>`; }
    const bk = W3(-0.45, 0.3, 0.2); flatDec += tube3(K, [[-1.2, 0, 0], [-1.05, 0.2, 0], bk], 0.06, SC.poleD, 1, 9);
    for (const [px, pz, sg] of [[-2.2, 0.8, 1], [2.3, 0.7, -1], [0.0, 1.9, 1], [1.2, -1.9, -1], [-1.2, -1.9, 1], [0.9, 1.9, -1]]) { const A = W3(px * 0.45, pz * 0.5, 0.02), Bq = [px, 0, pz * (1 + 0.1 * sg)], pts = Array.from({ length: 7 }, (_, k) => { const u = k / 6; return [lerp(A[0], Bq[0], u) + 0.07 * sin(u * 9 + px) * (1 - u), 0.02 + 0.03 * sin(u * 7), lerp(A[2], Bq[2], u) + 0.12 * sin(u * 6 + pz) * sg]; }); flatDec += tube3(K, pts, 0.012, "#d8c8a0", 0.95, 2.6); }
  }
  const body = sorted(out) + seamSvg + dec.join("") + flatDec;
  const lampGlow = (lamp && !inside && mode === "NIGHT_BLUE") ? pool3(K, [0, 0.9, 0], [1, 0, 0], [0, 1, 0], 1.3, "#ffd890", 0.35, "screen") : "";
  const eFront = K.C[0] > 1.2, wFront = K.C[0] < -1.2;
  return { svg: ropes + (eFront ? "" : poleE) + (wFront ? "" : poleW) + body + (eFront ? poleE : "") + (wFront ? poleW : "") + lampGlow, cut, D, G };
}

// ================================================================ the outdoor world (S2 shore, S4 far shore, S3 track share these)
const sk = (K, x, y, z) => proj(K, [x, y, z]);
const rightH = (K) => { const m = Math.hypot(K.r[0], K.r[2]) || 1; return [K.r[0] / m, 0, K.r[2] / m]; };
const ribbon = (K, x, z, y0, y1, w0, w1, sh = 0) => { const R = rightH(K); return P3(K, [vadd([x, y0, z], R, -w0 / 2), vadd([x, y0, z], R, w0 / 2), vadd([x + sh, y1, z], R, w1 / 2), vadd([x + sh, y1, z], R, -w1 / 2)]); };
function waterSvg(K, t, Pl, o) {
  const hy = clamp(horizonY(K), -300, 3200), id = uid("wt"), q = P3(K, [[-150, -0.25, 4.0], [150, -0.25, 4.0], [150, -0.25, 100], [-150, -0.25, 100]]); if (!q) return "";
  const near = proj(K, [0, -0.25, 6]) || [540, hy + 600], y2 = Math.max(near[1], hy + 120);
  let s = `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(hy)}" x2="0" y2="${n(y2)}"><stop offset="0" stop-color="${mix(Pl.lake, Pl.lakeF, 0.75)}"/><stop offset="0.35" stop-color="${mix(Pl.lake, Pl.lakeF, 0.3)}"/><stop offset="1" stop-color="${Pl.lake}"/></linearGradient></defs><path d="${pth(q)}Z" fill="url(#${id})"/>`;
  if (o.light !== "MORNING" || true) { const b = P3(K, [[-150, -0.25, 40], [150, -0.25, 40], [150, -0.25, 100], [-150, -0.25, 100]]); if (b) s += `<path d="${pth(b)}Z" fill="${Pl.sheen}" opacity="${o.light === "NIGHT_BLUE" ? 0.55 : o.light === "DAWN" ? 0.30 : 0.35}"/>`; }
  // ripple dashes slide +x 0.05 m/s; glitter under the sun
  let d = "", gl = ""; const S = Pl.sun, az = S[0] / (S[2] || 1);
  for (let i = 0; i < 150; i++) { const z = 7 + 90 * h2(i, 1, 5) ** 1.5, x = (h2(i, 2, 5) - 0.5) * 2.2 * z * 0.7 + ((t * 0.05 + 80) % 160) - 80 + 0 * 1; const xx = ((x + 80 + t * 0.05) % 160) - 80, a = sk(K, xx, -0.25, z), c = toCam(K, [xx, -0.25, z]); if (!a || c[2] < 1 || a[0] < -20 || a[0] > 1100) continue; const l = clamp(0.5 * K.f3 / c[2], 3, 40); d += `M${n(a[0])},${n(a[1])}h${n(l)}`; }
  s += `<path d="${d}" stroke="${Pl.rip}" stroke-width="2.4" stroke-linecap="round" fill="none" opacity="0.8"/>`;
  if (o.light === "GOLD" || o.light === "DAWN" || o.light === "NIGHT_BLUE") for (let i = 0; i < 90; i++) { const z = 10 + 85 * h2(i, 3, 6) ** 1.4, x = az * z + (h2(i, 4, 6) - 0.5) * z * 0.30 * (o.light === "NIGHT_BLUE" ? 0.5 : 1), a = sk(K, x, -0.25, z), c = toCam(K, [x, -0.25, z]); if (!a || c[2] < 1) continue; const f = 0.35 + 0.65 * (0.5 + 0.5 * sin(TAU * (0.5 + 1.2 * h2(i, 5, 6)) * t + h2(i, 6, 6) * 9)), l = clamp(0.7 * K.f3 / c[2], 3, 46); gl += `M${n(a[0] - l / 2)},${n(a[1])}h${n(l)}`; }
  s += gl ? `<path d="${gl}" stroke="${Pl.glit}" stroke-width="2.6" stroke-linecap="round" fill="none" opacity="0.85"/>` : "";
  return s; }
function farShore(K, t, Pl, o) {   // the far shore (z 100): low dark treeline 12 m + its 35 % reflection with 2 px break-up; the reed spit
  let pts = [], z = 100; const top = (x) => 5 + 5 * (0.5 + 0.5 * sin(x * 0.07 + 1)) + 2.2 * h2(Math.round(x / 3), 7, 8);
  for (let x = -160; x <= 160; x += 3) pts.push([x, top(x) * (0.8 + 0.4 * h2(Math.round(x / 3), 2, 8)), z]);
  const q = P3(K, [[-160, -0.25, z], ...pts, [160, -0.25, z]]); if (!q) return ""; const col = hz(Pl.far, 100, Pl.mist, 0.8);
  const b1 = proj(K, [0, -0.25, z]); let s = fp(q, col, 0) ;
  if (b1) { s += `<g opacity="0.35" transform="translate(0 ${n(2 * b1[1])}) scale(1 -1)"><path d="${pth(q)}Z" fill="${col}"/></g>`; for (let i = 0; i < 8; i++) s += `<rect x="0" y="${n(b1[1] + 6 + i * 11 + h2(i, 1, 2) * 6)}" width="1080" height="2" fill="${Pl.lake}" opacity="0.7"/>`; }
  const ra = (o.spitRot || 0) * PI / 180, rt = ([x, y, zz]) => [x * cos(ra) + zz * sin(ra), y, -x * sin(ra) + zz * cos(ra)], sp = P3(K, [[-1.2, 0, 100.5], [6.2, 0, 100.5], [4.6, 0, 74], [3.1, 0, 66.2], [1.4, 0, 66.8], [0.4, 0, 74]].map(rt)); if (sp) s += `<path d="${pth(sp)}Z" fill="${hz(Pl.grassS, 80, Pl.mist)}"/>`;
  return s; }
function reeds(K, t, Pl, S, beds, o = {}) {
  for (const [x0, x1, z0, z1, dens, hmin, hmax] of beds) { const N = Math.round((x1 - x0) * (z1 - z0) * dens); for (let i = 0; i < N; i++) {
    let x = lerp(x0, x1, h2(i, 11, x0)), z = lerp(z0, z1, h2(i, 12, x0)); if (o.rot) { const ra = o.rot * PI / 180, xr = x * cos(ra) + z * sin(ra); z = -x * sin(ra) + z * cos(ra); x = xr; } const c = toCam(K, [x, 0, z]); if (c[2] < 0.6) continue; const hh = lerp(hmin, hmax, h2(i, 13, x0)), sw = 4 * PI / 180 * sin(TAU * 0.4 * (o.t ?? 0) + h2(i, 14, 1) * 9), a = sk(K, x, 0, z), b = sk(K, x + hh * sin(sw), hh * cos(sw), z); if (!a || !b) continue; if (b[0] < -30 || b[0] > 1110 || (a[1] < -40 && b[1] < -40)) continue; if (o.keep && !o.keep(a, b)) continue;
    const k = K.f3 / c[2], w = clamp(0.012 * k, 1.2, 8), sc = hz(h2(i, 15, 1) < 0.22 ? Pl.reed === "x" ? SC.shoot : SC.shoot : Pl.reed, c[2], Pl.mist), stc = hz(mix(SC.stem, Pl.grassS, 0.2), c[2], Pl.mist), nw = h2(i, 15, 1) < 0.22;
    S.put(c[2], `<path d="M${n(a[0])},${n(a[1])}L${n(b[0])},${n(b[1])}" stroke="${nw ? hz(SC.shoot, c[2], Pl.mist) : stc}" stroke-width="${n(w)}" stroke-linecap="round"/>` + (nw ? "" : `<ellipse cx="${n(b[0])}" cy="${n(b[1] - 0.12 * k)}" rx="${n(Math.max(2, 0.04 * k))}" ry="${n(Math.max(4, 0.16 * k))}" fill="${sc}" stroke="${INK}" stroke-width="1" transform="rotate(${n(sw * 57)} ${n(b[0])} ${n(b[1])})"/>`)); } } }
function pine(K, t, Pl, S, x, z, seed) {
  const H = 16 + 4 * h2(seed, 1, 2), c = toCam(K, [x, 0, z]); if (c[2] < 0.8) return; const sw = 0.0175 * sin(TAU * 0.2 * t + h2(seed, 3, 1) * 9) * H, w0 = 0.3 + 0.15 * h2(seed, 4, 2), d = c[2];
  const lo = ribbon(K, x, z, 0, 7, w0, w0 * 0.8, sw * 0.4), hi = ribbon(K, x + sw * 0.4, z, 7, H, w0 * 0.8, w0 * 0.35, sw * 0.6); if (!lo) return;
  const bb = onScr(lo, 0) || (hi && onScr(hi, 0)); if (!bb) return; let s = fp(lo, hz(Pl.trunk, d, Pl.mist), 1.4);
  if (hi) s += fp(hi, hz(Pl.trunkHi, d, Pl.mist), 1.2);
  const R = rightH(K), sh = ribbon(K, x + (Pl.sun[0] > 0 ? -0.1 : 0.1) * 0, z, 0, H * 0.5, w0 * 0.42, w0 * 0.3, sw * 0.2); if (sh) s += `<path d="${pth(sh)}Z" fill="${mix(Pl.trunk, Pl.pineU, 0.5)}" opacity="0.5" transform="translate(${n(w0 * K.f3 / d * 0.2)} 0)"/>`;
  for (let j = 0; j < 6; j++) { const cy = H - 5 * h2(seed, 10 + j, 1), cx = x + (h2(seed, 20 + j, 1) - 0.5) * 3 + sw * (cy / H), q = sk(K, cx, cy, z); if (!q) continue; const r = clamp((1.1 + 1.2 * h2(seed, 30 + j, 1)) * K.f3 / d, 6, 900); if (q[1] + r < -20 || q[1] - r > 2000 || q[0] + r < -20 || q[0] - r > 1100) continue; s += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(r * 1.2)}" ry="${n(r * 0.75)}" fill="${hz(j % 2 ? Pl.pine : Pl.pineU, d, Pl.mist)}" stroke="${INK}" stroke-width="1.4"/>`; }
  S.put(d, s); }
function birch(K, t, Pl, S, x, z, seed, o = {}) {
  const c = toCam(K, [x, 0, z]); if (c[2] < 0.8) return; const H = 8.5, d = c[2], tr = ribbon(K, x, z, 0, H, 0.28, 0.14, 0.15 * sin(TAU * 0.2 * t + seed)); if (!tr) return; let s = fp(tr, hz(Pl.birch, d, Pl.mist), 1.6);
  const shd = ribbon(K, x, z, 0, H, 0.12, 0.05); if (shd) s += `<path d="${pth(shd)}Z" fill="${Pl.birchS}" opacity="0.7" transform="translate(${n(0.07 * K.f3 / d)} 0)"/>`;
  let ld = ""; for (let i = 0; i < 26; i++) { const yy = 0.3 + h2(seed, i, 3) * 7, q = sk(K, x + (h2(seed, i, 4) - 0.5) * 0.14, yy, z); if (!q) continue; const l = clamp((0.06 + 0.04 * h2(seed, i, 5)) * K.f3 / d, 3, 8); ld += `M${n(q[0] - l / 2)},${n(q[1])}h${n(l)}`; } s += `<path d="${ld}" stroke="${SC.lent}" stroke-width="${n(clamp(0.014 * K.f3 / d, 1.6, 4))}" fill="none" stroke-linecap="round"/>`;
  const leaf = hz(mix(Pl.grass, Pl.pine, 0.35), d, Pl.mist);
  for (let i = 0; i < 12; i++) { const px = x + (h2(seed, i, 6) - 0.5) * 5, py = 5 + 3.5 * h2(seed, i, 7), q = sk(K, px, py, z + (h2(seed, i, 8) - 0.5) * 2); if (!q) continue; const r = clamp((0.8 + 0.8 * h2(seed, i, 9)) * K.f3 / d, 4, 700), jx = 2 * sin(TAU * 1.5 * t + i * 2.1 + seed), jy = 2 * cos(TAU * 1.5 * t + i * 1.3); if (q[1] + r < -20 || q[1] - r > 2000) continue; s += `<ellipse cx="${n(q[0] + jx)}" cy="${n(q[1] + jy)}" rx="${n(r * 1.1)}" ry="${n(r * 0.8)}" fill="${i % 3 ? leaf : mix(leaf, Pl.birch, 0.2)}" stroke="${INK}" stroke-width="1.2"/>`; }
  if (o.bough) { const dip = (o.dip || 0) * PI / 180, a = [x, 2.8, z], e = [x + 1.3 * cos(dip), 2.8 - 1.3 * sin(dip) - 0.1, z + 0.9 * cos(dip)]; s += tube3(K, [a, lerp3(a, e, 0.5), e], 0.07, Pl.birchS, 1, 9) + tube3(K, [a, lerp3(a, e, 0.5), e], 0.045, Pl.birch, 1, 6); for (let i = 0; i < 5; i++) { const p = lerp3(a, e, 0.45 + 0.13 * i), q = proj(K, p), r = 0.28 * K.f3 / toCam(K, p)[2]; if (q) s += `<ellipse cx="${n(q[0] + 2 * sin(TAU * 1.5 * t + i))}" cy="${n(q[1] + 8)}" rx="${n(r)}" ry="${n(r * 0.7)}" fill="${leaf}" stroke="${INK}" stroke-width="1.2"/>`; } }
  S.put(d, s); }
function mist(K, t, Pl, S, k = 1, bank) {
  const B = [[0, 0.5, 6, 60, 0.06, 0.40, 14, 1], [0.3, 2.5, 8, 70, 0.10, 0.34, 12, 2], [0, 3, 80, 100, 0.04, 0.30, 10, 3]];
  for (const [y0, y1, z0, z1, v, op, N, sd] of B) for (let i = 0; i < N; i++) { const z = lerp(z0, z1, h2(i, sd, 41)), x = ((h2(i, sd, 42) * 160 - 80 + v * t * 1 + 80) % 160) - 80, w = (5 + 8 * h2(i, sd, 43)) * (z > 50 ? 3 : 1), hh = (y1 - y0) / 2 * (1 + 0.25 * sin(TAU * 0.15 * t + i * 1.7)), c = toCam(K, [x, (y0 + y1) / 2, z]); if (c[2] < 1.5) continue; const q = scrK(K, c), rx = w * K.f3 / c[2], ry = Math.max(8, hh * K.f3 / c[2]); if (q[0] + rx < -20 || q[0] - rx > 1100) continue;
    S.put(c[2] - 0.2, pool(q[0], q[1], rx, ry, Pl.mist, clamp(op * Pl.mistOp / 0.4 * k * (z > 50 ? 0.7 : 1), 0, 0.9), "")); } }
function reedSet(K, t, Pl, S, o) { const keep = o.reedKeep ? (a, b) => a[0] < 216 || a[0] > 864 || b[1] > 1632 : null; reeds(K, t, Pl, S, [[-9, -2.2, 3.6, 6.5, 5, 1.4, 2.0], [5, 10, 3.6, 6.0, 5, 1.4, 2.0]], { t, keep }); if (o.spit) reeds(K, t, Pl, S, [[0.5, 4.5, 68, 99, 1.5, 1.6, 2.2], [-0.5, 0.5, 70, 99, 1.2, 1.6, 2.2]], { t, keep, rot: o.spitRot || 0 }); }
// ---- bikes (props 2): late-1950s 175 cc two-stroke on a stand along z, front to the lake. 19-inch wheels, 10 spokes, telescopic fork, chrome mudguards, teardrop tank with cream knee panels, sprung saddle + pillion pad, 5-fin engine, silencer, 0.62 m bar, headlamp nacelle with speedo + ignition (ring 0.10 m, keyway 0.035 x 0.008 m)
function bike(K, t, Pl, S, x, which, key, L, yaw = 0) {
  const A = which === "A", tk = A ? SC.tankA : SC.tankB, tkD = A ? SC.tankAD : SC.tankBD, CH = mix(SC.chrome, Pl.canvasS, 0.15), CHD = mix(SC.chromeD, Pl.canvasS, 0.2), ya = yaw * PI / 180, ca = cos(ya), sa = sin(ya), AX = [ca, 0, -sa], AZ = [sa, 0, ca], Y = [0, 1, 0];
  const P = (dx, y, z) => [x + dx * ca + (z + 0.5) * sa, y, -0.5 - dx * sa + (z + 0.5) * ca], parts = [], add = (c, s) => { if (s) parts.push([toCam(K, c)[2], s]); };
  const kk = (c) => K.f3 / Math.max(0.3, toCam(K, c)[2]);
  const rod = (pts, w, col, nohi) => { const q = pts.map((p) => proj(K, p)).filter(Boolean); if (q.length < 2) return ""; const pw = clamp(w * kk(pts[pts.length >> 1]), 1.2, 44); return `<path d="${pth(q)}" fill="none" stroke="${INK}" stroke-width="${n(pw + 3)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${pth(q)}" fill="none" stroke="${col}" stroke-width="${n(pw)}" stroke-linecap="round" stroke-linejoin="round"/>` + (pw > 6 && !nohi ? `<path d="${pth(q)}" fill="none" stroke="#fff" opacity="0.55" stroke-width="${n(Math.max(1.2, pw * 0.2))}" stroke-linecap="round" transform="translate(${n(-pw * 0.16)} ${n(-pw * 0.2)})"/>` : ""); };
  const wheel = (zc) => { const C = P(0, 0.33, zc), ring = (r, dx = 0, k = 30) => Array.from({ length: k }, (_, i) => { const a = i / k * TAU; return P(dx, 0.33 + r * cos(a), zc + r * sin(a)); }), q = ring(0.30).map((p) => proj(K, p)); if (q.some((v) => !v)) return "";
    const k0 = kk(C), w = clamp(0.085 * k0, 4, 70); let s = `<path d="${pth(q)}Z" fill="none" stroke="${INK}" stroke-width="${n(w + 3)}" stroke-linejoin="round"/><path d="${pth(q)}Z" fill="none" stroke="${SC.tyre}" stroke-width="${n(w)}" stroke-linejoin="round"/><path d="${pth(q)}Z" fill="none" stroke="#4a4a54" stroke-width="${n(Math.max(1.2, w * 0.14))}" opacity="0.7" transform="translate(${n(-w * 0.18)} ${n(-w * 0.1)})"/>`;
    const rq = ring(0.236).map((p) => proj(K, p)); s += `<path d="${pth(rq)}Z" fill="none" stroke="${INK}" stroke-width="${n(clamp(0.016 * k0, 3, 9) + 2.4)}"/><path d="${pth(rq)}Z" fill="none" stroke="${CH}" stroke-width="${n(clamp(0.016 * k0, 3, 9))}"/>`;
    const dq = P3(K, ring(0.1, 0.045, 14)); if (dq) s += fp(dq, mix(CHD, "#c8ccd4", 0.4), 1.6);
    let sp = ""; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, b = (i + 0.35) / 10 * TAU, s1 = i % 2 ? 1 : -1, h = proj(K, P(0.04 * s1, 0.33 + 0.075 * cos(a), zc + 0.075 * sin(a))), e = proj(K, P(0, 0.33 + 0.236 * cos(b), zc + 0.236 * sin(b))); if (h && e) sp += `M${n(h[0])},${n(h[1])}L${n(e[0])},${n(e[1])}`; } s += `<path d="${sp}" stroke="${INK}" stroke-width="3" opacity="0.5"/><path d="${sp}" stroke="${CH}" stroke-width="1.5"/>`;
    const hq = proj(K, C); if (hq) s += `<circle cx="${n(hq[0])}" cy="${n(hq[1])}" r="${n(clamp(0.045 * k0, 3, 18))}" fill="${CH}" stroke="${INK}" stroke-width="1.6"/>`; return s; };
  const fender = (zc, a0, a1, r = 0.345) => { const rings = []; for (let k = 0; k <= 12; k++) { const th = (a0 + (a1 - a0) * k / 12) * PI / 180; rings.push([[-0.07, -0.03], [-0.035, 0.012], [0.035, 0.012], [0.07, -0.03], [0.062, -0.045], [0.03, -0.012], [-0.03, -0.012], [-0.062, -0.045]].map(([dx, dr]) => P(dx, 0.33 + (r + dr) * cos(th), zc + (r + dr) * sin(th)))); } return loft(K, rings, CH, CHD, L, { w: 0.4, both: true }); };
  // wheels + mudguards (rear wheel z -1.2, front z 0.15)
  add(P(0, 0.33, -1.2), wheel(-1.2)); add(P(0, 0.33, -1.3), fender(-1.2, -115, 28)); add(P(0, 0.33, 0.15), wheel(0.15)); add(P(0, 0.7, 0.2), fender(0.15, -28, 100));
  // fork: two chrome legs + dark gaiters, yoke; frame tubes; stand
  const fl = (s) => [P(0.095 * s, 0.96, 0.04), P(0.095 * s, 0.62, 0.1), P(0.095 * s, 0.33, 0.15)];
  add(P(0, 0.65, 0.1), [-1, 1].map((s) => rod(fl(s), 0.034, CH) + rod([P(0.095 * s, 0.94, 0.045), P(0.095 * s, 0.7, 0.085)], 0.046, "#2a2a30", true)).join("") + rod([P(-0.095, 0.93, 0.04), P(0.095, 0.93, 0.04)], 0.03, CH));
  add(P(0, 0.5, 0.3), [-1, 1].map((s) => rod([P(0.06 * s, 0.9, 0.0), P(0.06 * s, 0.55, -0.45), P(0.06 * s, 0.33, -1.2)], 0.03, SC.frame, true) + rod([P(0.06 * s, 0.84, -0.95), P(0.06 * s, 0.6, -0.9), P(0.06 * s, 0.33, -1.2)], 0.026, SC.frame, true) + rod([P(0.07 * s, 0.4, -0.7), P(0.09 * s, 0.01, -0.74)], 0.022, SC.frame, true)).join(""));
  // engine: crankcase + cylinder with 5 fins + head, exhaust pipe + silencer
  { const cc = P(0, 0.42, -0.5), eng = loft(K, [-0.62, -0.38].map((z) => ringE(P(0, 0.42, z), AX, Y, 0.1, 0.12, 10)), mix(CHD, "#b8bcc8", 0.5), "#5a606c", L, { w: 1.6 }) + loft(K, [0.1, 0.22].map((v) => ringE(P(0, 0.5 + v * 0.8, -0.5 + v * 0.12), AX, AZ, 0.075, 0.075, 10)), "#8a929e", "#5a606c", L, { w: 1.4 });
    let fins = ""; for (let k = 0; k < 5; k++) { const yy = 0.52 + 0.052 * k, zz = -0.5 + 0.013 * k, r = k % 2 ? 0.07 : 0.085; fins += loft(K, [yy, yy + 0.026].map((y) => ringE(P(0, y, zz), AX, AZ, r, r, 12)), "#b4bac6", "#6a7280", L, { w: 1.3 }); }
    fins += loft(K, [0.78, 0.82, 0.84].map((y, i) => ringE(P(0, y, -0.44), AX, AZ, [0.065, 0.055, 0.03][i], [0.065, 0.055, 0.03][i], 10)), "#9aa2b0", "#5a606c", L, { w: 1.3 });
    add(cc, eng + fins); add(P(0.15, 0.4, -0.7), rod([P(0.05, 0.7, -0.4), P(0.17, 0.5, -0.3), P(0.17, 0.32, -0.45), P(0.17, 0.3, -0.7)], 0.034, CH) + loft(K, [-0.55, -0.8, -1.05, -1.3].map((z, i) => ringE(P(0.17, 0.3, z), AX, Y, [0.05, 0.06, 0.06, 0.04][i], [0.05, 0.06, 0.06, 0.04][i], 10)), CH, CHD, L, { w: 1.5 })); }
  // tank (teardrop, cream knee panels, filler cap), saddle + pillion pad on springs
  { const zs = [-0.66, -0.52, -0.36, -0.2, -0.04, 0.03], hw = [0.04, 0.095, 0.135, 0.14, 0.11, 0.055], hh = [0.05, 0.09, 0.115, 0.115, 0.095, 0.05], tank = loft(K, zs.map((z, i) => ringE(P(0, 0.86 + hh[i] * 0.2, z), AX, Y, hw[i], hh[i], 10)), tk, tkD, L, { w: 1.7, colAt: (i, j, c) => ((j === 9 || j === 0 || j === 4 || j === 5) && i >= 1 && i <= 3 ? mix(SC.knee, tkD, c === tk ? 0 : c === tkD ? 0.5 : 0.25) : c) });
    const top = 0.86 + 0.115 * 0.2 + 0.115, cap = P3(K, circ3(P(0, top + 0.002, -0.27), AX, AZ, 0.036, 12)), cap2 = P3(K, circ3(P(0, top + 0.004, -0.27), AX, AZ, 0.022, 10)), bd = P3(K, [P(-0.138, 0.9, -0.3), P(-0.14, 0.9, -0.2), P(-0.14, 0.93, -0.2), P(-0.138, 0.93, -0.3)]);
    add(P(0, 0.95, -0.3), tank + (cap ? fp(cap, CH, 1.6) : "") + (cap2 ? fp(cap2, CHD, 1.2) : ""));
    const sad = loft(K, [-1.1, -0.98, -0.85, -0.74, -0.64].map((z, i) => ringE(P(0, 0.875, z), AX, Y, [0.14, 0.16, 0.14, 0.09, 0.04][i], [0.04, 0.045, 0.04, 0.035, 0.03][i], 10)), SC.saddle, "#2e1a10", L, { w: 1.6 }), pil = loft(K, [-1.42, -1.3, -1.18].map((z, i) => ringE(P(0, 0.86, z), AX, Y, [0.1, 0.12, 0.12][i], 0.03, 8)), "#6a4430", "#2e1a10", L, { w: 1.5 });
    let spr = ""; for (const s of [-1, 1]) spr += rod([P(0.1 * s, 0.8, -0.78), P(0.12 * s, 0.84, -0.8)], 0.012, CH, true) + rod([P(0.1 * s, 0.8, -0.98), P(0.12 * s, 0.84, -0.99)], 0.012, CH, true);
    add(P(0, 0.88, -0.95), spr + sad); add(P(0, 0.86, -1.3), pil); }
  // handlebar 0.62 m, grips, levers, cables, nacelle with speedo + ignition
  const bar = [-0.31, -0.27, -0.2, -0.1, 0, 0.1, 0.2, 0.27, 0.31].map((dx) => P(dx, 1.06 + 0.012 * (Math.abs(dx) > 0.2 ? (Math.abs(dx) - 0.2) * 10 : 0), -0.02 - 0.2 * Math.max(0, Math.abs(dx) - 0.12) * 0.9));
  add(P(0, 1.06, -0.04), rod(bar, 0.022, CH) + [0, 8].map((e, ix) => { const sg = ix ? 1 : -1, g0 = bar[e], g1 = vadd(g0, AX, -0.11 * sg); return rod([g0, g1], 0.036, "#1a1a20", true) + rod([vadd(g0, AX, -0.03 * sg), vadd(vadd(g0, AX, -0.02 * sg), AZ, 0.13)], 0.011, CH, true); }).join("") + rod([bar[1], P(-0.1, 0.98, 0.0), P(-0.08, 0.9, -0.2)], 0.007, "#101014", true) + rod([bar[7], P(0.1, 0.98, 0.0), P(0.08, 0.9, -0.2)], 0.007, "#101014", true));
  { const cy = 0.97, RA = [0.075, 0.11, 0.12, 0.12], RB = [0.07, 0.1, 0.105, 0.105], ZN = [0.0, 0.05, 0.14, 0.22], surf = (dx) => cy + 0.105 * Math.sqrt(Math.max(0, 1 - (dx / 0.12) ** 2)) + 0.003;
    const nac = loft(K, ZN.map((z, i) => ringE(P(0, cy, z), AX, Y, RA[i], RB[i], 16)), mix(CHD, "#d0d6de", 0.5), "#6a727e", L, { w: 0.5 }) + loft(K, [0.215, 0.24].map((z) => ringE(P(0, cy, z), AX, Y, 0.126, 0.111, 16)), CH, CHD, L, { w: 1.5 });
    const gl = P3(K, ringE(P(0, cy, 0.243), AX, Y, 0.1, 0.087, 16)), facing = vdot(AZ, vsub(K.C, P(0, cy, 0.243))) > 0; let s = nac + (facing && gl ? fp(gl, "#f4efcf", 1.6) + (() => { const g0 = proj(K, P(-0.04, cy + 0.03, 0.245)); return g0 ? `<ellipse cx="${n(g0[0])}" cy="${n(g0[1])}" rx="${n(0.03 * kk(P(0, cy, 0.24)))}" ry="${n(0.016 * kk(P(0, cy, 0.24)))}" fill="#fff" opacity="0.8"/>` : ""; })() : "");
    const panel = P3(K, [-0.105, -0.05, 0, 0.05, 0.105].map((dx) => P(dx, surf(dx), 0.035)).concat([0.105, 0.05, 0, -0.05, -0.105].map((dx) => P(dx, surf(dx), 0.205)))); if (panel) s += `<path d="${pth(panel)}Z" fill="#2a2a32" stroke="${CH}" stroke-width="3.2"/>`;
    const cS = (dx0, z0, r, kN = 16) => Array.from({ length: kN }, (_, i) => { const a = i / kN * TAU, dx = dx0 + r * cos(a); return P(dx, surf(dx), z0 + r * sin(a)); });
    const dial = P3(K, cS(-0.052, 0.12, 0.04)); if (dial) { s += fp(dial, "#efe6c8", 1.8); const c0 = proj(K, P(-0.052, surf(-0.052), 0.12)), kd = kk(P(0, 1.06, 0.12)); if (c0) { let tk2 = ""; for (let i = 0; i < 9; i++) { const a = (215 - i * 32.5) * PI / 180, r1 = 0.03 * kd, r2 = 0.036 * kd; tk2 += `M${n(c0[0] + r1 * cos(a))},${n(c0[1] - r1 * sin(a) * 0.62)}L${n(c0[0] + r2 * cos(a))},${n(c0[1] - r2 * sin(a) * 0.62)}`; } const na = (215 - 100 * (0.5 + 0.5 * sin(t * 0.8))) * PI / 180; s += `<path d="${tk2}" stroke="${INK}" stroke-width="2"/><path d="M${n(c0[0])},${n(c0[1])}L${n(c0[0] + 0.028 * kd * cos(na))},${n(c0[1] - 0.028 * kd * sin(na) * 0.62)}" stroke="#b02a22" stroke-width="2.4"/><circle cx="${n(c0[0])}" cy="${n(c0[1])}" r="3" fill="${INK}"/>`; } }
    const ig = P3(K, cS(0.055, 0.12, 0.055, 20)), il = P3(K, cS(0.055, 0.12, 0.04, 18)); if (ig && il) { s += fp(ig, CH, 2) + fp(il, key === "in" ? "#d6a84a" : "#9aa2ae", 1.4); const sl = P3(K, [[0.0375, 0.1155], [0.0725, 0.1155], [0.0725, 0.1245], [0.0375, 0.1245]].map(([dx, z]) => P(dx, surf(dx) + 0.001, z))); if (sl) s += fp(sl, SC.slot, 0.8);
      const sp = proj(K, P(0.055, surf(0.055), 0.12)), kd = kk(P(0.055, 1.07, 0.12)); if (sp && key === "in") { const bx = sp[0], by = sp[1] - 0.06 * kd; s += `<path d="M${n(bx)},${n(sp[1])}L${n(bx)},${n(by + 0.02 * kd)}" stroke="${INK}" stroke-width="${n(0.012 * kd + 2)}"/><path d="M${n(bx)},${n(sp[1])}L${n(bx)},${n(by + 0.02 * kd)}" stroke="${SC.steel}" stroke-width="${n(0.012 * kd)}"/><circle cx="${n(bx)}" cy="${n(by)}" r="${n(0.024 * kd)}" fill="none" stroke="${INK}" stroke-width="${n(0.012 * kd + 2.5)}"/><circle cx="${n(bx)}" cy="${n(by)}" r="${n(0.024 * kd)}" fill="none" stroke="${SC.steel}" stroke-width="${n(0.012 * kd)}"/><g transform="rotate(-20 ${n(bx)} ${n(by - 0.024 * kd)})"><rect x="${n(bx - 0.017 * kd)}" y="${n(by - 0.024 * kd - 0.075 * kd)}" width="${n(0.034 * kd)}" height="${n(0.075 * kd)}" rx="${n(0.008 * kd)}" fill="${SC.tab}" stroke="${INK}" stroke-width="1.6"/><path d="M${n(bx - 0.011 * kd)},${n(by - 0.1 * kd)}v${n(0.05 * kd)}M${n(bx + 0.011 * kd)},${n(by - 0.1 * kd)}v${n(0.05 * kd)}" stroke="#d8b890" stroke-width="1.2" stroke-dasharray="4 3"/></g>`; }
      logProp({ id: "bike" + which + ".ignition", at: [sp?.[0] ?? 0, sp?.[1] ?? 0], base: [sp?.[0] ?? 0, sp?.[1] ?? 0], on: "bike" + which, state: key === "in" ? "KEY_IN" : "EMPTY" }); }
    let dw = ""; for (let i = 0; i < 16; i++) { const dx = (h2(i, 1, 61) - 0.5) * 0.2, z = 0.04 + 0.16 * h2(i, 2, 61), q = proj(K, P(dx, surf(dx) + 0.002, z)); if (q) dw += cp(q[0], q[1], 1.5 + 1.8 * h2(i, 3, 61)); } s += `<path d="${dw}" fill="#fff" opacity="0.8"/>`; add(P(0, cy, 0.12), s); }
  S.put(toCam(K, P(0, 0.5, -0.5))[2], sorted(parts)); const gq = proj(K, [x, 0, -0.6]); if (gq) logSurface({ id: "ground", a: [0, gq[1]], b: [1080, gq[1]] }); }
// ---- shoes (props 3): lofted, toes +x. state PAIR | MARKS | HIDDEN | EVIDENCE
function shoe(K, Pl, S, p, state, L, o = {}) {   // S1 fix: one model, 0.28 m, heel at x 0, toe at +x. Parts: toe cap + scuff, vamp/quarters, dark opening + tongue, 4 lace crossings + bow, welt, sole + heel
  const SEC = [[0, 0.037, 0.105], [0.12, 0.042, 0.11], [0.35, 0.046, 0.092], [0.6, 0.05, 0.064], [0.85, 0.047, 0.044], [0.97, 0.032, 0.028], [1, 0.012, 0.014]], LEN = 0.28, BASE = 0.04;
  const roll = state === "HIDDEN" ? PI / 2 : (o.tilt ?? 0), yaw = o.yaw ?? 0, T = ([x, y, z]) => { const yy = y * cos(roll) - z * sin(roll), zz = y * sin(roll) + z * cos(roll); return [p[0] + x * cos(yaw) - zz * sin(yaw), p[1] + yy, p[2] + x * sin(yaw) + zz * cos(yaw)]; };
  const ev = state === "EVIDENCE", col = ev ? mix("#8a5a36", "#8a7a68", 0.3) : "#8a5a36", sh = ev ? "#5a4636" : "#4a2a16", secH = (f) => { for (let k = 0; k < SEC.length - 1; k++) if (f <= SEC[k + 1][0]) { const u = (f - SEC[k][0]) / (SEC[k + 1][0] - SEC[k][0]); return [lerp(SEC[k][1], SEC[k + 1][1], u), lerp(SEC[k][2], SEC[k + 1][2], u)]; } return [0.012, 0.014]; };
  const rings = SEC.map(([f, w, h]) => [[f * LEN, BASE, -w], [f * LEN, BASE, w], [f * LEN, BASE + h * 0.55, w * 1.02], [f * LEN, BASE + h, w * 0.62], [f * LEN, BASE + h, -w * 0.62], [f * LEN, BASE + h * 0.55, -w * 1.02]].map(T));
  let s = "";
  // sole + heel (dark), a pale welt line above it
  const sole = [[0, 0.0], [0.12, 0.0], [0.4, 0.0], [0.75, 0.0], [0.97, 0.0], [1, 0.0]].length ? loft(K, SEC.map(([f, w]) => [[f * LEN, 0.012, -w - 0.006], [f * LEN, 0.012, w + 0.006], [f * LEN, BASE, w + 0.006], [f * LEN, BASE, -w - 0.006]].map(T)), SC.sole, "#16100c", L, { w: 1.3 }) : "";
  s += sole + box(K, T([0, 0, -0.042]), T([0.07, 0.025, 0.042]), SC.sole, "#16100c", L, { w: 1.3 });
  s += loft(K, rings, col, sh, L, { w: 1.5, colAt: (i, j, c) => { if (i >= 4) c = mix(c, "#a8744a", j === 1 || j === 2 ? 0.3 : 0.12); if ((state === "HIDDEN" || ev) && (i + j) % 3 === 0) c = mix(c, SC.stain, state === "HIDDEN" ? 0.5 : 0.16); if (state === "HIDDEN" && (i * 2 + j) % 5 === 1) c = mix(c, SC.moss, 0.7); return c; } });
  const pr = (a) => proj(K, T(a)), zd = toCam(K, p)[2], px = (m, lo, hi) => clamp(m * K.f3 / zd, lo, hi), topY = (x) => BASE + secH(x / LEN)[1] + 0.001;
  // welt line both sides
  { let dl = ""; for (const sg of [-1, 1]) { let d = ""; for (let k = 0; k <= 8; k++) { const x = 0.005 + k / 8 * 0.268, [w] = secH(x / LEN), q = pr([x, BASE + 0.003, sg * (w + 0.006)]); if (q) d += (k ? "L" : "M") + n(q[0]) + "," + n(q[1]); } dl += d; } s += `<path d="${dl}" fill="none" stroke="${ev ? "#a8967a" : "#c9a67a"}" stroke-width="${n(px(0.007, 1.6, 5))}" stroke-linecap="round"/>`; }
  // dark opening + tongue
  { const oc = [0.075, topY(0.075) + 0.001, 0], O = P3(K, circ3(oc, [1, 0, 0], [0, 0, 1], 0.058, 12, 0.03).map((q) => T(q))); if (O) s += `<path d="${pth(O)}Z" fill="#2e211c" stroke="${INK}" stroke-width="1.5"/>`;
    const tg = P3(K, [[0.125, topY(0.125) + 0.002, -0.024], [0.125, topY(0.125) + 0.002, 0.024], [0.185, topY(0.185) + 0.012, 0.022], [0.185, topY(0.185) + 0.012, -0.022]].map(T)); if (tg) s += fp(tg, mix(col, "#c89a68", 0.35), 1.3); }
  // 4 lace crossings + bow
  { let lc = ""; for (let k = 0; k < 4; k++) { const x = 0.135 + k * 0.026, y = topY(x) + 0.012, a = pr([x - 0.009, y, -0.026]), b = pr([x + 0.009, y, 0.026]), c = pr([x - 0.009, y, 0.026]), d = pr([x + 0.009, y, -0.026]); if (a && b && c && d) lc += `M${n(a[0])},${n(a[1])}L${n(b[0])},${n(b[1])}M${n(c[0])},${n(c[1])}L${n(d[0])},${n(d[1])}`; }
    const bw = pr([0.128, topY(0.128) + 0.014, 0]), b1 = pr([0.1, topY(0.1) + 0.02, 0.03]), b2 = pr([0.1, topY(0.1) + 0.02, -0.03]); if (bw && b1 && b2) lc += `M${n(bw[0])},${n(bw[1])}L${n(b1[0])},${n(b1[1])}M${n(bw[0])},${n(bw[1])}L${n(b2[0])},${n(b2[1])}`;
    s += `<path d="${lc}" stroke="${INK}" stroke-width="${n(px(0.013, 3.2, 9) + 1.8)}" stroke-linecap="round" fill="none"/><path d="${lc}" stroke="${ev ? "#b8ae98" : SC.lace}" stroke-width="${n(px(0.013, 3.2, 9))}" stroke-linecap="round" fill="none"/>`; }
  // toe scuff
  { const sc = P3(K, [[0.235, BASE + 0.03, 0.043], [0.262, BASE + 0.02, 0.036], [0.255, BASE + 0.012, 0.047], [0.23, BASE + 0.016, 0.049]].map(T)); if (sc) s += `<path d="${pth(sc)}Z" fill="#a8744a" opacity="0.9"/>`; }
  if (ev) { let cr = ""; for (let i = 0; i < 6; i++) { const a = pr([0.05 + 0.04 * i, BASE + 0.07, 0.03 * (i % 2 ? 1 : -1)]); if (a) cr += `M${n(a[0])},${n(a[1])}l${n(12 + 2 * i)},${n(4 - 2 * (i % 3))}`; } s += `<path d="${cr}" stroke="#2a1a12" stroke-width="2.4" fill="none"/>`; const tg = pr([0.2, BASE + 0.05, 0.05]), tg2 = pr([0.2, 0.0, 0.14]); if (tg && tg2) s += `<path d="M${n(tg[0])},${n(tg[1])}L${n(tg2[0])},${n(tg2[1])}" stroke="#b8a888" stroke-width="1.6" fill="none"/><rect x="${n(tg2[0] - px(0.035, 8, 40))}" y="${n(tg2[1])}" width="${n(px(0.07, 16, 80))}" height="${n(px(0.09, 20, 100))}" fill="${SC.tag}" stroke="${INK}" stroke-width="1.4" transform="rotate(8 ${n(tg2[0])} ${n(tg2[1])})"/>`; }
  const q = proj(K, p); if (q) logProp({ id: "nilsShoe", at: [q[0], q[1]], base: [q[0], q[1]], on: "ground", state }); S.add(p, s, -0.05); }
const MARKS = [[1.18, 0.15, 0.06], [1.2, 0.42, -0.1]];
const SOLEP = [[0, 0], [0.012, -0.034], [0.04, -0.046], [0.075, -0.04], [0.11, -0.02], [0.15, -0.02], [0.19, -0.05], [0.25, -0.056], [0.292, -0.032], [0.3, 0], [0.292, 0.032], [0.25, 0.056], [0.19, 0.05], [0.15, 0.02], [0.11, 0.02], [0.075, 0.04], [0.04, 0.046], [0.012, 0.034]];
const prints = (K, Pl, S, list, t, mudCol) => { for (const [x, z, a, at] of list) { if (t < at) continue; const T = (k, du, dv) => SOLEP.map(([u, v]) => { const uu = (u - 0.15) * k + 0.15 + du, vv = v * k * 1.25 + dv; return [x + uu * cos(a) - vv * sin(a), 0.005, z + uu * sin(a) + vv * cos(a)]; }), P = P3(K, T(1.0, 0, 0)), Pi = P3(K, T(0.86, 0.01, 0.006)), Pl2 = P3(K, T(1.0, 0.012, -0.01)); if (P) S.add([x, 0, z], `<path d="${pth(P)}Z" fill="${mix(mudCol, "#000", 0.2)}" stroke="#0e1c24" stroke-width="2"/>` + (Pi ? `<path d="${pth(Pi)}Z" fill="${mudCol}"/>` : "") + (Pl2 ? `<path d="${pth(Pl2)}Z" fill="none" stroke="#c8e8f0" stroke-width="2.6" opacity="0.55" transform="translate(2 3)"/>` : ""), 0.2); } };
// the boys' hummock on the spit (S4, world (2.0, 0, 68.5)): a lofted grass mound, a wet dark side, sedge tufts and a reed fringe, so it never reads as an ellipse
export function hummock(K, t, o = {}) {   // T7: a REED TUSSOCK (never a lily pad): a low wet mud mound, then ~110 arching blades 0.5-1.0 m with an ink edge, dry straw + green mix, 9 tall stems with brown plumes
  const Pl = pal(o.light || "DAWN"), L = Pl.sun, c = o.at || [2.0, 0, 68.5], R = [[0.0, 0.01, 0.0], [0.5, 0.03, 0.5], [0.78, 0.1, 0.74], [0.8, 0.18, 0.76], [0.55, 0.24, 0.55], [0.2, 0.26, 0.2]];
  const rings = R.map(([rx, y, rz]) => Array.from({ length: 12 }, (_, k) => { const a = k / 12 * TAU, w = 1 + 0.16 * sin(a * 3 + 1) + 0.1 * sin(a * 5); return [c[0] + 1.3 * rx * w * cos(a), c[1] + 1.1 * y * (1 + 0.1 * sin(a * 2)), c[2] + 0.75 * rz * w * sin(a)]; }));
  let s = floorShadow(K, [c[0] + 0.15, c[1], c[2]], 0.95, 0.55, 0.25, "#14202a") + loft(K, rings.slice(1), mix(Pl.soil, "#6a5a3a", 0.5), mix(Pl.soil, "#14202a", 0.5), L, { w: 1.6 });
  const d = Math.max(1, toCam(K, c)[2]), px = (m, lo, hi) => clamp(m * K.f3 / d, lo, hi), CL = [mix(Pl.reed, "#c8b070", 0.5), mix(Pl.grass, "#a8b060", 0.5), mix(Pl.reed, "#7a8a48", 0.4), mix(Pl.grass, "#e8e4a0", 0.3)], paths = [[], [], [], []];
  for (let i = 0; i < 110; i++) { const a = h2(i, 1, 77) * TAU, rr = 0.06 + 0.78 * h2(i, 2, 77) ** 1.3, Hh = (0.5 + 0.5 * h2(i, 3, 77)) * (1 - 0.35 * rr), lean = (0.1 + 0.35 * h2(i, 4, 77)) * Hh * (0.4 + rr), sw = 0.025 * sin(TAU * 0.4 * t + i * 1.3) * Hh,
      bx = c[0] + 1.3 * rr * cos(a) * 0.9, bz = c[2] + 0.75 * rr * sin(a) * 0.9, by = c[1] + 0.12 * (1 - rr), ox = cos(a), oz = sin(a) * 0.5,
      p0 = sk(K, bx, by, bz), p1 = sk(K, bx + ox * lean * 0.25 + sw * 0.5, by + 0.65 * Hh, bz + oz * lean * 0.25), p2 = sk(K, bx + ox * lean + sw, by + Hh, bz + oz * lean); if (!p0 || !p1 || !p2) continue;
    paths[i % 4].push(`M${n(p0[0])},${n(p0[1])}Q${n(p1[0])},${n(p1[1])} ${n(p2[0])},${n(p2[1])}`); }
  const wI = px(0.026, 3, 11), wF = px(0.016, 2, 7);
  s += paths.map((p) => `<path d="${p.join("")}" stroke="${INK}" stroke-width="${n(wI)}" fill="none" stroke-linecap="round"/>`).join("") + paths.map((p, k) => `<path d="${p.join("")}" stroke="${CL[k]}" stroke-width="${n(wF)}" fill="none" stroke-linecap="round"/>`).join("");
  for (let i = 0; i < 9; i++) { const a = h2(i, 5, 77) * TAU, rr = 0.1 + 0.45 * h2(i, 6, 77), bx = c[0] + 1.3 * rr * cos(a) * 0.9, bz = c[2] + 0.75 * rr * sin(a) * 0.9, Hh = 1.0 + 0.35 * h2(i, 7, 77), sw = 0.03 * sin(TAU * 0.4 * t + i * 2.1), p0 = sk(K, bx, c[1] + 0.12, bz), p1 = sk(K, bx + 0.05 * cos(a) + sw * 0.5, c[1] + 0.7 * Hh, bz), p2 = sk(K, bx + 0.12 * cos(a) + sw, c[1] + Hh, bz); if (!p0 || !p1 || !p2) continue;
    s += `<path d="M${n(p0[0])},${n(p0[1])}Q${n(p1[0])},${n(p1[1])} ${n(p2[0])},${n(p2[1])}" stroke="${INK}" stroke-width="${n(wI * 0.8)}" fill="none" stroke-linecap="round"/><path d="M${n(p0[0])},${n(p0[1])}Q${n(p1[0])},${n(p1[1])} ${n(p2[0])},${n(p2[1])}" stroke="#a89060" stroke-width="${n(wF * 0.7)}" fill="none" stroke-linecap="round"/><ellipse cx="${n(p2[0])}" cy="${n(p2[1] - px(0.09, 4, 30))}" rx="${n(px(0.028, 3, 10))}" ry="${n(px(0.1, 7, 32))}" fill="#6a4a30" stroke="${INK}" stroke-width="1.8"/>`; }
  return s; }
// ---- the shore (S2) and its far side (S4)
export function shore(K, t, o = {}) {
  const mode = o.light || "DAWN", Pl = pal(mode), S = bin(K), L = Pl.sun, seed = o.seed ?? 1, amp = o.tent?.amp ?? 0; let s = skyFill(K, mode, t);
  // sun disc
  const sd = mode === "DAWN" ? [40, 5, 60] : mode === "GOLD" ? [-60, 8, 90] : null; if (sd) { const q = proj(K, [K.C[0] + sd[0] * 2, K.C[1] + sd[2] * Math.tan(sd[1] * PI / 180) * 2, K.C[2] + sd[2] * 2]); if (q) s += pool(q[0], q[1], 260, 220, mode === "DAWN" ? "#f4f6ff" : "#ffc860", 0.8, "screen") + `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${mode === "DAWN" ? 26 : 34}" fill="${mode === "DAWN" ? "#f4f6ff" : "#ffe8a0"}"/>`; }
  s += farShore(K, t, Pl, o) + waterSvg(K, t, Pl, { light: mode });
  const g0 = P3(K, [[-150, 0, -45], [150, 0, -45], [150, 0, 3.6], [-150, 0, 3.6]]), bank = P3(K, [[-150, 0, 3.6], [150, 0, 3.6], [150, -0.25, 4.0], [-150, -0.25, 4.0]]);
  const backdrop = P3(K, [[-150, 0, -48], [150, 0, -48], [150, 26, -48], [-150, 26, -48]]); if (backdrop) s += `<path d="${pth(backdrop)}Z" fill="${hz(Pl.pineU, 45, Pl.mist)}"/>`;
  if (g0) s += `<path d="${pth(g0)}Z" fill="${Pl.grass}"/>`; if (bank) s += `<path d="${pth(bank)}Z" fill="${Pl.soil}"/>`;
  const pathP = P3(K, [[-12, 0.003, -3.1], [14, 0.003, -3.1], [14, 0.003, -2.5], [-12, 0.003, -2.5]]), tr = P3(K, [[-12.4, 0.003, -3.3], [-6, 0.003, -3.2], [-2, 0.003, -2.9], [-2, 0.003, -2.5], [-6, 0.003, -2.7], [-12.4, 0.003, -2.7]]); if (pathP) s += `<path d="${pth(pathP)}Z" fill="${Pl.earth}"/>`;
  if (o.mud) { const mp = P3(K, [[0.8, 0.005, -5.2], [4.8, 0.005, -5.0], [5.2, 0.005, -2.2], [1.2, 0.005, -1.9]]); if (mp) s += `<path d="${pth(mp)}Z" fill="#6a4a30"/>`; }
  s += shadowRect(K, -1.1, 1.1, -1.15, 1.15, Pl.shadOp * 0.9, 0.004, Pl.shad);
  // dew dots (DAWN), sparkles 1-2 per second; tufts on the ground plane only
  if (mode === "DAWN" || mode === "MORNING") { let dd = ""; for (let i = 0; i < 260; i++) { const x = K.C[0] + (h2(i, 1, seed) - 0.5) * 16, z = K.C[2] + 0.5 + h2(i, 2, seed) * 9; if (z > 3.4 || z < -2.4 || (x > -1.4 && x < 1.4 && z > -1.4 && z < 1.4)) continue; const c = toCam(K, [x, 0, z]); if (c[2] < 1.2) continue; const q = scrK(K, c); if (q[0] < 0 || q[0] > 1080 || q[1] > 1880) continue; if (o.prints && o.prints.some(([px, pz, , at]) => t >= at && Math.hypot(px - x, pz - z) < 0.35)) continue; if (o.shoes === "MARKS" && MARKS.some(([mx, mz]) => x > mx - 0.02 && x < mx + 0.33 && Math.abs(z - mz) < 0.075)) continue; dd += cp(q[0], q[1], clamp(0.012 * K.f3 / c[2], 1.2, 3.6)); } s += `<path d="${dd}" fill="${mode === "DAWN" ? "#e0f4ff" : "#ffffff"}" opacity="0.75"/>`; for (let i = 0; i < 8; i++) { const ph = (t * 1.5 + h2(i, 4, seed) * 7) % 1; if (ph > 0.25) continue; const x = K.C[0] + (h2(i, 5, seed) - 0.5) * 8, z = K.C[2] + 1.5 + h2(i, 6, seed) * 6, q = sk(K, x, 0.02, z); if (q && q[1] < 1850 && z < 3.4) s += glint(q[0], q[1], 9 * (1 - ph * 2), "#ffffff"); } }
  if (o.prints) { prints(K, Pl, S, o.prints, t, mix(Pl.grassS, "#000000", 0.35)); }
  if (o.prints) { let gt = "", gt2 = ""; for (let i = 0; i < 520; i++) { const x = K.C[0] + (h2(i, 1, 31) - 0.5) * 7, z = K.C[2] - 0.7 - h2(i, 2, 31) * 6; if (toCam(K, [x, 0, z])[2] < 0.5 || o.prints.some(([px, pz]) => Math.hypot(px - x, pz - z) < 0.3)) continue; const a1 = sk(K, x, 0.0, z), a2 = sk(K, x + (h2(i, 3, 31) - 0.5) * 0.08, 0.1 + 0.14 * h2(i, 4, 31), z), a3 = sk(K, x - 0.05, 0.09 + 0.1 * h2(i, 5, 31), z); if (a1 && a2 && a3) { gt += `M${n(a1[0])},${n(a1[1])}L${n(a2[0])},${n(a2[1])}M${n(a1[0])},${n(a1[1])}L${n(a3[0])},${n(a3[1])}`; if (i % 5 === 0) gt2 += cp(a2[0], a2[1], 2.4); } } s += `<path d="${gt}" stroke="${mix(Pl.grass, "#a8d8c0", 0.45)}" stroke-width="3.2" stroke-linecap="round"/><path d="${gt2}" fill="#e0f4ff" opacity="0.85"/>`; const pd = P3(K, circ3([-2.4, 0.006, -7.0], [1, 0, 0], [0, 0, 1], 0.9, 18, 0.45)); if (pd) s += `<path d="${pth(pd)}Z" fill="${Pl.sky[1]}" stroke="#1a3a48" stroke-width="2.5"/><path d="${pth(pd)}Z" fill="#fff" opacity="0.25" transform="translate(0 -4)"/>`; for (const [cx, cz] of [[-0.6, -6.3], [-2.9, -6.2], [-1.0, -7.4], [-3.2, -7.8]]) { const q = sk(K, cx, 0.03, cz); if (q) s += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="12" ry="8" fill="#6a4a38" stroke="${INK}" stroke-width="1.6"/><path d="M${n(q[0] - 7)},${n(q[1])}h14M${n(q[0] - 5)},${n(q[1] - 4)}h10" stroke="#a8784a" stroke-width="1.4"/>`; } }
  // trees
  for (let r = 0; r < 11; r++) for (let x = -52 + 2.5 * h2(r, 1, 3) * 3; x < 52; x += 2.5 + 1.5 * h2(r + x, 2, 3)) { const z = -6 - r * 3.4 - 1.2 * h2(r, Math.round(x), 4), xx = x + 1.2 * h2(r, Math.round(x * 3), 5); if (Math.abs(xx - K.C[0]) > 6 + Math.abs(z - K.C[2]) * 1.9) continue; pine(K, t, Pl, S, xx, z, r * 97 + Math.round(x * 3)); }
  [[-2.6, -2.4], [-4.4, -3.6], [1.8, -3.4], [4.6, -4.2]].forEach(([x, z], i) => { if (!(o.birchSkip || []).includes(i)) birch(K, t, Pl, S, x, z, 5 + i, { bough: i === 2, dip: o.branchDip || 0 }); });
  reedSet(K, t, Pl, S, { spit: true, reedKeep: o.reedKeep, spitRot: o.spitRot });
  if (o.mist !== 0) mist(K, t, Pl, S, o.mist ?? 1);
  // tent + guys (the tent is drawn in the bin at its centre)
  const T = tent(K, t, { light: mode, ...(o.tent || {}), lampOn: o.lampOn }); S.put(toCam(K, [0, 0.7, 0])[2] - 0.3, T.svg);
  // fire ring, towel, bikes, shoes
  if (o.fire ?? true) { let f = ""; const fc = [-2.6, 0, 2.0]; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = sk(K, fc[0] + 0.3 * cos(a), 0.04, fc[2] + 0.3 * sin(a)); if (q) f += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(clamp(0.07 * K.f3 / toCam(K, fc)[2], 2, 40))}" ry="${n(clamp(0.05 * K.f3 / toCam(K, fc)[2], 1.5, 30))}" fill="#8a8a88" stroke="${INK}" stroke-width="1.4"/>`; } const ash = P3(K, circ3([fc[0], 0.005, fc[2]], [1, 0, 0], [0, 0, 1], 0.24, 12)); S.add(fc, (ash ? `<path d="${pth(ash)}Z" fill="#3a3a40"/>` : "") + f + cylB(K, [fc[0] + 0.55, 0, fc[2] - 0.2], 0.09, 0.2, "#2e2a2a", "#1a1818", L)); }
  if (o.towel ?? true) { const tx = -4.6, tz = -2.0, a = [tx - 0.3, 1.5, tz], b = [tx + 0.3, 1.38, tz + 0.05], sw = 0.03 * sin(TAU * 0.3 * t), wv = (x, y0) => [[x, y0, 0], [x, y0, 0]]; // soft terry 0.34 x 0.42 m folded over a sagging line, wavy lower edge, off-white, 2 thin stripes
    const X0 = tx - 0.17, X1 = tx + 0.17, top = 1.46, low = [0, 1, 2, 3, 4, 5].map((k) => [X0 + (X1 - X0) * k / 5 + sw * 0.5, 1.03 + 0.025 * sin(k * 2.1 + 1) - 0.015 * (k % 2), tz + 0.03]);
    S.add(b, tube3(K, [a, [tx, 1.4, tz + 0.02], b], 0.008, "#6a6a70", 1, 2) + fp(P3(K, [[X0, top, tz + 0.03], [X1, top - 0.04, tz + 0.03], ...low.slice().reverse()]), "#d8d4c8", 1.6) + [1.17, 1.09].map((y) => fp(P3(K, [[X0 + sw * 0.4, y, tz + 0.025], [X1 + sw * 0.4, y - 0.02, tz + 0.025], [X1 + sw * 0.4, y - 0.035, tz + 0.025], [X0 + sw * 0.4, y - 0.015, tz + 0.025]]), "#6a8ab0", 0)).join("")); }
  if (o.bikes ?? true) { bike(K, t, Pl, S, 2.4, "A", o.keyA ? "in" : "none", L, o.bikeYaw ?? 0); bike(K, t, Pl, S, 3.3, "B", o.bikeKeyB ?? "none", L, o.bikeYaw ?? 0); }
  if (o.shoes) { if (o.shoes === "MARKS") {   // two pressed sole-shaped patches (heel + waist + ball + toe), no dew inside, one blade springing back
      const SOLE = [[0, 0], [0.012, -0.034], [0.04, -0.046], [0.075, -0.04], [0.11, -0.02], [0.15, -0.02], [0.19, -0.05], [0.25, -0.056], [0.292, -0.032], [0.3, 0], [0.292, 0.032], [0.25, 0.056], [0.19, 0.05], [0.15, 0.02], [0.11, 0.02], [0.075, 0.04], [0.04, 0.046], [0.012, 0.034]];
      for (const [x0, z0, yw] of MARKS) { const T = ([u, v]) => [x0 + u * cos(yw) - v * sin(yw), 0.007, z0 + u * sin(yw) + v * cos(yw)], P = P3(K, SOLE.map(T)), P2 = P3(K, SOLE.map(([u, v]) => T([u * 0.9 + 0.012, v * 0.8]))); if (P) S.add([x0 + 0.15, 0, z0], `<path d="${pth(P)}Z" fill="#2e5a34" stroke="#1e3c24" stroke-width="2.2"/>` + (P2 ? `<path d="${pth(P2)}Z" fill="#37683c" opacity="0.7"/>` : "") + (() => { const a = P3(K, [[0.05, 0.0], [0.1, 0.0]].map(T).concat([[0.1, 0.0], [0.05, 0.0]].map(T))); return ""; })(), 0.1); }
      { let dd = ""; for (let i = 0; i < 90; i++) { const x = 1.0 + 0.7 * h2(i, 1, 90), z = 0.0 + 0.6 * h2(i, 2, 90); if (MARKS.some(([mx, mz]) => x > mx - 0.03 && x < mx + 0.34 && Math.abs(z - mz) < 0.085)) continue; const q = sk(K, x, 0.01, z); if (q) dd += cp(q[0], q[1], 3.5); } S.add([1.3, 0, 0.3], `<path d="${dd}" fill="#e8f6ff" opacity="0.85"/>`, 0.15); }
      const bl = Math.sin(t * 0.8) * 0.25; S.add([1.6, 0, 0.3], tube3(K, [[1.6, 0, 0.3], [1.6 + 0.04 * bl, 0.08, 0.3], [1.6 + 0.12 * (0.6 + bl), 0.12, 0.3]], 0.004, Pl.grass, 1, 3)); } else [[1.2, 0, 0.2], [1.2, 0, 0.38]].forEach((p, i) => shoe(K, Pl, S, p, o.shoes, L, { tilt: i ? -0.35 : 0, yaw: i ? 0.12 : 0 })); }
  if (o.police) for (const px of [8, 11]) S.add([px, 0, -4], box(K, [px - 2.1, 0.3, -4.8], [px + 2.1, 1.0, -3.2], "#1e2028", "#101218", L) + box(K, [px - 1.0, 1.0, -4.6], [px + 1.0, 1.45, -3.4], "#f4f4f2", "#b8bccc", L) + box(K, [px - 0.3, 1.45, -4.2], [px + 0.3, 1.52, -3.8], "#2a5ae0", "#1a3a90", L));
  // birds: [{ t0, n, from, to, seed }] dark, wings 6 Hz; GOLD swallows; NIGHT_BLUE moths
  for (const bd of o.birds || []) { const u = (t - bd.t0); if (u < 0 || u > 2.2) continue; for (let i = 0; i < bd.n; i++) { const e = ease(u / 1.8) * (0.6 + 0.4 * h2(i, bd.seed || 1, 3)), p = lerp3(bd.from, bd.to, e), q = proj(K, [p[0] + (h2(i, 4, bd.seed || 1) - 0.5) * 2, p[1] + 1.4 * Math.sin(u * 3 + i), p[2]]), c = toCam(K, p); if (!q || c[2] < 1) continue; const r = clamp(0.2 * K.f3 / c[2], 12, 55), fl = sin(TAU * 6 * t + i) * 0.6; S.put(c[2], `<path d="M${n(q[0] - r)},${n(q[1] + r * fl * 0.5)}Q${n(q[0] - r * 0.4)},${n(q[1] - r * 0.4 * (1 + fl))} ${n(q[0])},${n(q[1])}Q${n(q[0] + r * 0.4)},${n(q[1] - r * 0.4 * (1 - fl))} ${n(q[0] + r)},${n(q[1] + r * fl * 0.5)}" fill="none" stroke="#1c1a28" stroke-width="${n(r * 0.16 + 2)}" stroke-linecap="round"/>`); } }
  if (mode === "GOLD") for (let i = 0; i < 2; i++) { const p = [-6 + 12 * ((t * 0.08 * (1 + i * 0.3) + i * 0.4) % 1), 3 + 1.2 * sin(t * 2 + i * 3), 14 + 6 * i], q = proj(K, p); if (q) S.put(toCam(K, p)[2], `<path d="M${n(q[0] - 14)},${n(q[1])}q14,${n(-10 * sin(TAU * 4 * t))} 28,0" stroke="${INK}" stroke-width="3" fill="none"/>`); }
  if (mode === "NIGHT_BLUE") for (let i = 0; i < 5; i++) { const p = [0.9 * cos(t * 2.1 + i * 2) + 0.2 * i - 0.4, 1.0 + 0.4 * sin(t * 3 + i), 1.6 + 0.2 * sin(t * 1.7 + i)], q = proj(K, p); if (q) S.put(toCam(K, p)[2] - 0.5, `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="5" ry="${n(3 + 2 * sin(TAU * 8 * t + i))}" fill="#f4e8c8" stroke="${INK}" stroke-width="0.8"/>`); }
  if (o.bank) { const u = ramp(t, o.bank.from ?? 0, (o.bank.from ?? 0) + 1.1), w = ramp(t, 1.1, 2.0);   // the bank's front = 3 soft rolling lobes (4-stop) that cross the canvas 1.1 -> 2.0 s
    const lobes = [[-1.0, 0.6, 2.1, 1.5, 0.00], [0.0, 0.9, 2.6, 1.7, 0.10], [1.0, 0.55, 2.2, 1.4, 0.20], [-0.4, 0.4, 1.7, 1.1, 0.05]];
    for (const [lx, ly, rx, ry, dl] of lobes) { const e = ease(clamp((t - 1.1 - dl * 3) / 0.9)), px = lx + 2.6 - 4.6 * e, c = toCam(K, [px, ly, -1.4 - 0.2 * lx]); if (c[2] > 0.5) { const q = scrK(K, c); S.put(c[2] - 0.4, pool(q[0], q[1], rx * K.f3 / c[2], ry * K.f3 / c[2], Pl.mist, 1.0 * ease(u) * (0.5 + 0.5 * ease(clamp((t - 1.0 - dl * 3) / 0.4))), "")); } }
    for (let i = 0; i < 6; i++) { const c = toCam(K, [-8 + 3.2 * i, 0.5 + 0.2 * (i % 2), 1.6 + 0.3 * i]); if (c[2] > 0.5) { const q = scrK(K, c); S.put(c[2], pool(q[0], q[1], 3.2 * K.f3 / c[2], 1.0 * K.f3 / c[2], Pl.mist, 0.45 * ease(u), "")); } } }
  if (o.hummock) { const ra = (o.spitRot || 0) * PI / 180, hc = [2.0 * cos(ra) + 68.5 * sin(ra), 0, -2.0 * sin(ra) + 68.5 * cos(ra)]; S.add(hc, hummock(K, t, { light: mode, at: hc }), 0.1); }
  putFigs(K, S, o.figs);
  s += S.out();
  const lights = mode === "NIGHT_BLUE" && (o.lampOn || o.tent?.state === "LAMPLIT") ? [{ p: [0, 0.9, 0], r: 2.2, k: 0.8 }] : [];
  return s + gradeFrame(K, mode, lights, o); }
const cylB = (K, c, r, h, col, sh, L) => loft(K, [c[1], c[1] + h].map((y) => ringE([c[0], y, c[2]], [1, 0, 0], [0, 0, 1], r, r, 10)), col, sh, L, { w: 1.4 });

// ================================================================ the killer's shadow on the canvas (guide A8: the owner's outline projected along SUN.dir, never drawn by hand)
// KILLER_OUT(pose, t) -> [[u, v]] metres (u across, v up from the feet): one tall heavy adult in a dark jacket (D3). Fable's true outline plugs in as `fig`.
export const KILLER_OUT = (pose = "bent", t = 0) => {
  const sw = 0.01 * sin(TAU * 0.5 * t), up = (x, y, a) => [x * cos(a) - (y - 0.95) * sin(a), 0.95 + x * sin(a) + (y - 0.95) * cos(a)];
  const lean = pose === "bent" ? 0.45 : pose === "walk" ? 0.08 : 0, A = (x, y) => { const q = up(x, y, -lean); return [q[0] + sw, q[1]]; };
  const body = [A(-0.2, 0.95), A(-0.32, 1.45), A(-0.2, 1.62), A(-0.1, 1.64), A(-0.11, 1.9), A(0.11, 1.9), A(0.1, 1.64), A(0.2, 1.62)];
  const arm = pose === "bent" ? [A(0.3, 1.5), A(0.55, 1.95), A(0.62, 2.45), A(0.68, 2.62), A(0.58, 2.62), A(0.5, 2.4), A(0.38, 1.95), A(0.24, 1.42)] : [A(0.3, 1.5), A(0.4, 1.1), A(0.36, 0.8), A(0.26, 0.82), A(0.27, 1.1), A(0.2, 1.4)];
  const st = pose === "walk" ? 0.25 : 0.0, legs = [[-0.22 - st, 0], [-0.2, 0.95], [0.2, 0.95], [0.22 + st, 0], [0.04, 0], [0, 0.5], [-0.04, 0]];
  return [...legs.slice(0, 4), ...body.slice(0, 4).reverse(), ...[]].length ? [[-0.22 - st, 0], [-0.2, 0.95], ...body, ...arm, [0.2, 0.95], [0.22 + st, 0], [0.06, 0], [0.0, 0.55], [-0.06, 0]] : [];
};
export function shadowOnCanvas(K, fig, pose, t, o = {}) {
  const f = fig || KILLER_OUT, at = o.at || [-0.75, 1.55], d = SUN.dir, k = 0.9565, pts = f(pose, t).map(([u, v]) => { const p = [at[0] + u, v, at[1]], s = (1.45 - p[1] - k * p[2]) / (d[1] + k * d[2]); return [p[0] + d[0] * s, p[1] + d[1] * s, p[2] + d[2] * s]; }), q = P3(K, pts); if (!q) return { svg: "", tip: null };
  const id = uid("sh"), cut = o.cut; let s = (cut ? `<clipPath id="${id}"><path d="${pth(cut)}Z"/></clipPath><g clip-path="url(#${id})">` : "<g>") + `<path d="${pth(q)}Z" fill="#353b76" opacity="0.45" stroke="#353b76" stroke-width="${o.edge ?? 14}" stroke-linejoin="round"/><path d="${pth(q)}Z" fill="#353b76"/></g>`;
  let tip = q[0]; for (const p of q) if (p[1] < tip[1]) tip = p; return { svg: s, tip, pts }; }
export function blade(K, tipW, t, o = {}) {   // shot 1: only the tip, never more than 0.18 m showing, 0.4-0.9 s push; steel sliver + spine + glint once at 0.9 s
  const u = ease(ramp(t, 0.4, 0.9)); if (u <= 0) return ""; const q = proj(K, tipW), b = proj(K, [tipW[0] + 0.04, tipW[1] - 0.12 * 0.7, tipW[2] - 0.12 * 0.7]); if (!q || !b) return ""; const e = [q[0] + (b[0] - q[0]) * u, q[1] + (b[1] - q[1]) * u], dx = e[0] - q[0], dy = e[1] - q[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m * 7, ny = dx / m * 7;
  let s = `<path d="M${n(q[0] + nx)},${n(q[1] + ny)}L${n(e[0] + dx * 0.1)},${n(e[1] + dy * 0.1)}L${n(q[0] - nx)},${n(q[1] - ny)}Z" fill="${SC.bladeC}" stroke="${INK}" stroke-width="4"/><path d="M${n(q[0])},${n(q[1])}L${n(e[0])},${n(e[1])}" stroke="${SC.spine}" stroke-width="6" stroke-linecap="round"/>`;
  if (t > 0.88 && t < 1.18) s += glint(e[0], e[1], 30 * (1 - Math.abs(t - 1.0) * 3), "#ffffff"); return s; }
// ================================================================ S1 tent interior (1, 4, 11, 15, 16)
export function lantern(K, p, o = {}) { const sw = (o.swing || 0) * PI / 180, c = proj(K, p), d = toCam(K, p)[2]; if (!c || d < 0.3) return ""; const k = K.f3 / d, h = 0.30 * k, w = 0.09 * k, ox = sin(sw) * 0.3 * k; let s = `<path d="M${n(c[0])},${n(c[1] - 0.12 * k)}L${n(c[0] + ox)},${n(c[1])}" stroke="${INK}" stroke-width="2.4"/><g transform="translate(${n(c[0] + ox)} ${n(c[1])}) rotate(${n(o.swing || 0)})">`;
  s += `<rect x="${n(-w * 0.8)}" y="${n(0)}" width="${n(w * 1.6)}" height="${n(h * 0.14)}" fill="${SC.tin}" stroke="${INK}" stroke-width="2"/><path d="M${n(-w * 0.7)},${n(h * 0.14)}Q${n(-w * 1.1)},${n(h * 0.5)} ${n(-w * 0.6)},${n(h * 0.85)}L${n(w * 0.6)},${n(h * 0.85)}Q${n(w * 1.1)},${n(h * 0.5)} ${n(w * 0.7)},${n(h * 0.14)}Z" fill="${o.on === false ? "#4a5a8a" : "#ffe9a8"}" stroke="${INK}" stroke-width="2" opacity="0.95"/><rect x="${n(-w * 0.9)}" y="${n(h * 0.85)}" width="${n(w * 1.8)}" height="${n(h * 0.15)}" fill="${SC.tin}" stroke="${INK}" stroke-width="2"/><rect x="${n(-w * 0.3)}" y="${n(h * 0.72)}" width="${n(w * 0.6)}" height="${n(h * 0.1)}" fill="${SC.brass}"/>`;
  if (o.on !== false) s += `<path d="M0,${n(h * 0.7)}q${n(-w * 0.3)},${n(-h * 0.2)} 0,${n(-h * 0.3)}q${n(w * 0.3)},${n(h * 0.1)} 0,${n(h * 0.3)}Z" fill="${SC.flame}"/>`;
  s += `</g>`; if (o.on !== false) s += pool(c[0] + ox, c[1] + h * 0.5, 0.9 * k, 0.8 * k, "#ffd27a", 0.45); if (o.ember) s += `<circle cx="${n(c[0] + ox)}" cy="${n(c[1] + h * 0.7)}" r="${n(3)}" fill="#ff7a30"/>` + `<path d="M${n(c[0] + ox)},${n(c[1] + h * 0.7)}q${n(8 * sin(TAU * 0.8 * (o.st || 0)))},-30 ${n(-6)},-70" stroke="#c8c8d8" stroke-width="3" fill="none" opacity="${n(0.7 * (1 - ramp(o.st || 0, 0, 1.5)))}"/>`; logProp({ id: "lantern", at: [c[0], c[1] + h * 0.5], base: [c[0], c[1] - 0.12 * k], free: "hanging from the ridge hook", state: o.on === false ? "OUT" : "ON" }); return s; }
export function tentInterior(K, t, o = {}) {
  const mode = o.light || "DAWN", Pl = pal(mode), S = bin(K), L = Pl.sun; let s = `<rect width="1080" height="1920" fill="${mode === "DAWN" ? "#6a84b8" : "#2a3a78"}"/>`;
  const T = tent(K, t, { light: mode, inside: true, amp: o.amp, bulge: o.bulge, slit: o.slit, pinned: o.pinned, state: "STANDING" });
  const fl = P3(K, [[-1.1, 0.01, -1.15], [1.1, 0.01, -1.15], [1.1, 0.01, 1.15], [-1.1, 0.01, 1.15]]); if (fl) s += `<path d="${pth(fl)}Z" fill="${mode === "DAWN" ? SC.sheetD : mix(SC.sheet, "#2a3a78", 0.4)}"/>`;
  const lanes = [["rust", 0.84, SC.rust], ["olive", 0.28, SC.olive], ["navy", -0.28, SC.navy], ["mustard", -0.84, SC.mustard]], flan = ["#a02a22", "#4a6a8a", "#a02a22", "#d8d0b0"];
  const dim = mode === "DAWN" ? 0.15 : 0.5;
  if (o.bags ?? true) lanes.forEach(([nm, z, col], i) => { const c = mix(col, "#1a2858", dim * 0.4), sh = mix(col, "#14204a", 0.4 + dim * 0.2), rings = [-0.9, -0.8, -0.5, 0.2, 0.7, 0.95].map((x, j) => ringE([x, 0.02, z], [0, 0, 1], [0, 1, 0], [0.16, 0.2, 0.21, 0.19, 0.16, 0.08][j], [0.06, 0.13, 0.15, 0.13, 0.1, 0.05][j] + 0.03, 10).map((p) => [p[0], p[1] + 0.0, p[2]]));
    S.add([0, 0.1, z], loft(K, rings, c, sh, L, { w: 1.6 }) + (() => { const q = P3(K, [[-0.74, 0.19, z - 0.2], [-0.5, 0.2, z - 0.22], [-0.5, 0.2, z + 0.22], [-0.74, 0.19, z + 0.2]]); return q ? fp(q, flan[i], 1.4) : ""; })() + (() => { const pc = ["#d8c8a8", "#3b2a22", "#7a8a9a", "#9aa07a"][i], ps = mix(pc, "#14204a", 0.45); let r = loft(K, [-1.02, -0.94, -0.84, -0.74, -0.68].map((x, j) => ringE([x, 0.07 + 0.01 * (j % 2), z], [0, 0, 1], [0, 1, 0], [0.07, 0.13, 0.15, 0.13, 0.07][j], [0.05, 0.1, 0.11, 0.1, 0.05][j], 10)), pc, ps, L, { w: 1.6 }); const dq = P3(K, circ3([-0.86, 0.19, z], [1, 0, 0], [0, 0, 1], 0.1, 10, 0.07)); if (dq) r += `<path d="${pth(dq)}Z" fill="${ps}" opacity="0.7"/>`; return r; })(), 0.1); });
  if (o.frame0 || mode === "DAWN") { const cap = loft(K, [0, 1, 2].map((k) => ringE([-1.0, 0.02 + [0, 0.05, 0.09][k], -0.56], [1, 0, 0], [0, 0, 1], [0.14, 0.12, 0.05][k], [0.12, 0.1, 0.04][k], 10)), "#6a5a46", "#3e3228", L, { w: 1.4 }), mug = cylB(K, [-1.0, 0, 0.0], 0.055, 0.1, SC.enamel, "#9aa8b8", L) + (() => { const q = proj(K, [-1.0, 0.1, 0.0]); return q ? `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(0.05 * K.f3 / toCam(K, [-1, 0.1, 0])[2])}" ry="${n(0.02 * K.f3 / toCam(K, [-1, 0.1, 0])[2])}" fill="#3a2a22" stroke="${INK}" stroke-width="1.5"/>` : ""; })(); S.add([-1.0, 0.05, -0.56], cap, 0.1); S.add([-1.0, 0.05, 0], mug, 0.1); }
  if (o.stuff ?? true) { const z = -0.28; S.add([0.92, 0.1, z], cylB(K, [0.95, 0, z - 0.35], 0.06, 0.28, SC.thermos, "#6a2220", L) + cylB(K, [1.0, 0, z + 0.33], 0.04, 0.09, SC.mug, "#b8c0c8", L) + cylB(K, [0.9, 0, z + 0.4], 0.04, 0.09, SC.mug, "#b8c0c8", L) + box(K, [0.78, 0, z - 0.6], [0.98, 0.14, z - 0.4], SC.radio, SC.radioD, L) + loft(K, [0, 0.12].map((y) => ringE([1.0, y, z + 0.6], [1, 0, 0], [0, 0, 1], 0.1, 0.07, 8)), SC.bun, "#8a6a40", L), 0.2); }
  if (o.shoes) { const SB = bin(K), gp = P3(K, [[0.9, 0, -0.2], [3.5, 0, -0.2], [3.5, 0, 2.4], [0.9, 0, 2.4]]); if (gp) s += `<path d="${pth(gp)}Z" fill="#2a4a5a"/>`; const gl = pool(540, 1250, 330, 200, "#8fb4ec", 0.5, "screen"); s += gl; shoe(K, Pl, SB, [1.3, 0, 0.04], "PAIR", L, { yaw: PI / 2 }); shoe(K, Pl, SB, [1.44, 0, 0.08], "PAIR", L, { yaw: PI / 2, tilt: -0.35 }); s += SB.out();
    const tri = P3(K, [[0, 0], [0.5, 0], [0, 0.55]].map(([z, y]) => T.G(z, y))), mid = uid("mk"); s += tri ? `<mask id="${mid}"><rect width="1080" height="1920" fill="#fff"/><path d="${pth(tri)}Z" fill="#000"/></mask><g mask="url(#${mid})">${T.svg}</g>` : T.svg; } else
  s += T.svg;
  if (mode === "DAWN") { const cid = uid("hc"); s += `<clipPath id="${cid}"><path d="${pth(T.cut)}Z"/></clipPath><g clip-path="url(#${cid})">${pool(560, 640, 330, 330, "#eef2e6", 0.95, "")}${pool(560, 640, 180, 180, "#f4f6ee", 0.7, "")}</g>`; }
  let tip = null; if (o.shadow) { const r = shadowOnCanvas(K, o.shadow.fig, o.shadow.pose || "bent", t, { at: o.shadow.at, cut: T.cut, edge: o.shadow.edge }); s += r.svg; tip = r.tip; }
  if (o.blade) { const a = o.slitAt || [-0.62, 0.78], P = T.D([a[0], 1.45 - 0.9565 * a[1], a[1]], [0, 0.69, 0.72], "lake"); s += blade(K, P, t - (o.bladeT0 ?? 0)); }
  if (o.lantern) S.add([0, 1.2, 0], lantern(K, [0, 1.25, 0], o.lantern), 0);
  putFigs(K, S, o.figs); s += S.out();
  const lights = mode === "NIGHT_BLUE" && o.lantern?.on !== false ? [{ p: [0, 1.0, 0], r: 1.6, k: 0.8 }] : [];
  if (mode === "DAWN") { const vid = uid("vg"); s += `<defs><radialGradient id="${vid}" gradientUnits="userSpaceOnUse" cx="560" cy="640" r="1250"><stop offset="0" stop-color="#101a3c" stop-opacity="0"/><stop offset="0.3" stop-color="#101a3c" stop-opacity="${o.vig ?? 0.16}"/><stop offset="0.7" stop-color="#101a3c" stop-opacity="${(o.vig ?? 0.16) * 1.7}"/><stop offset="1" stop-color="#0c1430" stop-opacity="${(o.vig ?? 0.16) * 2.2}"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#${vid})" style="mix-blend-mode:multiply"/>`; }
  return s + gradeFrame(K, mode, lights, { lift: o.lift }) + (o.glow ? pool(540, 960, 600, 700, "#8fb4ec", 0.15) : ""); }
export const spit = (K, t, o = {}) => shore(K, t, { light: "DAWN", spit: true, tent: { state: "STANDING" }, ...o, figs: o.figs });
// ================================================================ the small sets (S3 .. S11): compact stages
const sky = (K, mode, t) => skyFill(K, mode, t);
const planeQ = (K, x0, x1, z0, z1, y, fill, op = 1) => { const q = P3(K, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]]); return q ? `<path d="${pth(q)}Z" fill="${fill}" opacity="${op}"/>` : ""; };
const wall = (K, a, b, h, fill, y0 = 0) => { const q = P3(K, [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], h, b[1]], [a[0], h, a[1]]]); return q ? `<path d="${pth(q)}Z" fill="${fill}" stroke="${INK}" stroke-width="1.6"/>` : ""; };
export function forestTrack(K, t, o = {}) {
  const Pl = pal("GOLD"), S = bin(K), L = Pl.sun; let s = sky(K, "GOLD", t) + planeQ(K, -80, 80, -60, 30, 0, Pl.grass) + planeQ(K, -1.7, 1.7, -60, 30, 0.002, SC.rut, 0.9) + planeQ(K, -0.6, 0.6, -60, 30, 0.004, "#6a9a3a");
  for (const x of [-0.65, 0.65]) s += segs3(K, [[[x, 0.006, -60], [x, 0.006, 30]]], "#7a5a38", 0.25, 1, 18);
  for (let r = 0; r < 12; r++) for (const sd of [-1, 1]) { const x = sd * (2.5 + 5.5 * h2(r, sd, 9)), z = -50 + r * 5.5 + 3 * h2(r, sd, 8) + 18; if (r % 3 === 1) birch(K, t, Pl, S, x, z, r + sd * 20); else pine(K, t, Pl, S, x, z, r * 31 + sd); const q = P3(K, [[x - 0.2, 0.01, z], [x + 0.2, 0.01, z], [x + 0.2 + 0 * 1 + 28 * -L[0] * 0 + 14, 0.01, z - 20], [x - 0.2 + 14, 0.01, z - 20]]); if (q) s += `<path d="${pth(q)}Z" fill="${Pl.shad}" opacity="${Pl.shadOp}"/>`; }
  S.add([-3.2, 0, -2], box(K, [-3.3, 0.5, -8], [-3.2, 0.62, 2], "#a88858", "#6a5238", L) + [-6, -3, 0].map((z) => box(K, [-3.5, 0, z - 0.04], [-3.4, 0.9, z + 0.04], "#a88858", "#6a5238", L)).join("")); S.add([3.4, 0, -5], box(K, [3, 0, -5.5], [4, 0.5, -4.5], "#b89868", "#7a6040", L) + cylB(K, [3.5, 0.5, -5], 0.2, 0.6, SC.canvas === "x" ? "#fff" : "#c8ccd0", "#8a9098", L));
  S.add([-2, 0, -12], `<ellipse cx="${n(proj(K, [-2, 0.3, -12])?.[0] ?? 0)}" cy="${n(proj(K, [-2, 0.3, -12])?.[1] ?? 0)}" rx="${n(0.8 * K.f3 / 12)}" ry="${n(0.5 * K.f3 / 12)}" fill="#8a8a80" stroke="${INK}" stroke-width="2"/>`);
  for (let i = 0; i < 5; i++) { const z = (o.dust ?? 0) + 2 + i, q = sk(K, 0.2 * i - 0.4, 0.1 + 0.3 * ((t * 2 + i * 0.2) % 0.4), z); if (q) s += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(8 + 3 * i)}" fill="#e8d0a0" opacity="${n(0.5 - 0.4 * ((t * 2 + i * 0.2) % 0.4) / 0.4)}"/>`; }
  s += S.out() + motes(K, t, [0, 1.5, -3], [4, 1.5, 8], 30, 8800, "#ffe8a0"); putFigs(K, S, o.figs); return s + gradeFrame(K, "GOLD", [], o); }
export function fiveFloor(K, t, o = {}) {
  const Pl = pal("MORNING"), S = bin(K), L = Pl.sun; let s = `<rect width="1080" height="1920" fill="${Pl.pineU}"/>` + sky(K, "MORNING", t).replace(/opacity="0.5"/g, 'opacity="0"') + planeQ(K, -40, 40, -40, 12, 0, SC.moss);
  s += planeQ(K, -1, 1, -1, 1, 0.003, SC.mossD, 0.5);
  const blob = (cx, cz, rx, rz, sd, k = 12, y = 0.01) => P3(K, Array.from({ length: k }, (_, i) => { const an = i / k * TAU, w = 1 + 0.22 * sin(an * 3 + sd) + 0.12 * sin(an * 5 + sd * 2); return [cx + rx * w * cos(an), y, cz + rz * w * sin(an)]; }));
  { let nd1 = "", nd2 = ""; for (let i = 0; i < 700; i++) { const x = (h2(i, 1, 21) - 0.5) * 9, z = 1 - h2(i, 2, 21) * 10, a1 = sk(K, x, 0.012, z), an = h2(i, 3, 21) * PI, l = 0.04 + 0.05 * h2(i, 4, 21), a2 = sk(K, x + l * cos(an), 0.012, z + l * sin(an)); if (a1 && a2) { if (i % 2) nd1 += `M${n(a1[0])},${n(a1[1])}L${n(a2[0])},${n(a2[1])}`; else nd2 += `M${n(a1[0])},${n(a1[1])}L${n(a2[0])},${n(a2[1])}`; } } s += `<path d="${nd1}" stroke="#8a5a36" stroke-width="2.4" stroke-linecap="round"/><path d="${nd2}" stroke="#b8803f" stroke-width="2" stroke-linecap="round"/>`; }
  for (let i = 0; i < 64; i++) { const x = (h2(i, 1, 3) - 0.5) * 9, z = -(h2(i, 2, 3)) * 10 + 1, rr = 0.3 + 0.5 * h2(i, 3, 3); if (Math.hypot(x - 0.1, z + 0.1) < 1.0 || toCam(K, [x, 0, z])[2] < 0.5) continue; const bb = blob(x, z, rr, rr * 0.7, i), b2 = blob(x + 0.05 * rr, z - 0.08 * rr, rr * 0.82, rr * 0.55, i, 12, 0.03 * rr + 0.02), b3 = blob(x + 0.1 * rr, z - 0.16 * rr, rr * 0.45, rr * 0.28, i + 1, 10, 0.05 * rr + 0.03); if (bb && b2 && b3) S.add([x, 0, z], fp(bb, SC.mossD, 1.4) + fp(b2, mix(SC.moss, SC.mossD, 0.2), 0) + fp(b3, mix(SC.moss, "#d8f09a", 0.35), 0)); }
  for (let i = 0; i < 9; i++) { const x = (h2(i, 5, 3) - 0.5) * 7, z = -0.8 - h2(i, 6, 3) * 7, c = toCam(K, [x, 0, z]); if (c[2] < 0.6 || Math.hypot(x, z) < 1.2) continue; let fr = ""; for (let j = 0; j < 8; j++) { const an = j / 8 * TAU, a1 = sk(K, x, 0.02, z), a2 = sk(K, x + 0.3 * cos(an), 0.34 + 0.08 * (j % 2), z + 0.3 * sin(an)), a3 = sk(K, x + 0.18 * cos(an), 0.2, z + 0.18 * sin(an)); if (a1 && a2 && a3) fr += `M${n(a1[0])},${n(a1[1])}Q${n(a3[0])},${n(a3[1] - 14)} ${n(a2[0])},${n(a2[1])}`; } S.add([x, 0, z], `<path d="${fr}" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="${fr}" stroke="${i % 2 ? "#4a8a3a" : "#5a9a44"}" stroke-width="4" fill="none" stroke-linecap="round"/>`); }
  for (const [x, z, sg] of [[1.5, -0.9, 1], [-0.9, -1.5, -1], [0.8, -1.8, 1]]) { const pts = [[x, 0.03, z], [x - 0.5 * sg, 0.045, z - 0.3], [x - 0.9 * sg, 0.02, z - 0.1], [x - 1.4 * sg, 0.01, z - 0.4]]; S.add([x, 0, z], tube3(K, pts, 0.1, INK, 1, 20) + tube3(K, pts, 0.07, "#7a5a44", 1, 16) + tube3(K, pts, 0.025, "#a88868", 0.8, 5)); }
  for (const [x, z, sd] of [[-1.5, -3, 1], [2, -4, 2], [-2.8, -5, 3]]) { let lf = ""; for (let j = 0; j < 12; j++) { const q = sk(K, x + (h2(j, sd, 5) - 0.5) * 0.9, 0.2 + 0.35 * h2(j, sd, 6), z + (h2(j, sd, 7) - 0.5) * 0.5); if (q) lf += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(0.11 * K.f3 / toCam(K, [x, 0, z])[2])}" ry="${n(0.06 * K.f3 / toCam(K, [x, 0, z])[2])}" transform="rotate(${n(h2(j, sd, 8) * 80 - 40)} ${n(q[0])} ${n(q[1])})" fill="${["#3e7a2e", "#4e8e36", "#2e5a2a"][j % 3]}" stroke="${INK}" stroke-width="1.2"/>`; } S.add([x, 0, z], lf); }
  for (let r = 0; r < 14; r++) pine(K, t, { ...Pl, trunkHi: "#7a6258" }, S, -11 + 1.7 * r + 2 * h2(r, 1, 1), -2 - 3 * (r % 5) - 2 * h2(r, 2, 1), r + 5);
  S.add([2.2, 0, -2], loft(K, [1, 3.4].map((x) => ringE([x, 0.25, -2.2], [0, 0, 1], [0, 1, 0], 0.22, 0.22, 10)), "#8a6a48", "#5a4430", L) + cylB(K, [-2.6, 0, -1.6], 0.28, 0.5, "#7a6048", "#4a3828", L));
  const lift = ramp(o.mat ?? 0, 0, 1), HE = 0.05 + 0.16 * lift, EDGE = [0.09, 0.0], jag = (z) => EDGE[0] + 0.07 * sin(z * 17) + 0.04 * sin(z * 41 + 1);   // the torn edge of the moss mat runs along z at x ~0.2: the shoes' heel halves lie under it
  const mp = (zs, h) => zs.map((z) => [jag(z), h, z]);   // the torn edge is the free side: it lifts to HE (0.21 m); the far side stays on the ground (0.05)
  if (o.shoes !== false) { shoe(K, Pl, S, [-0.08, 0.0, 0.02], "HIDDEN", L, { yaw: 0.08 }); shoe(K, Pl, S, [-0.12, 0.0, -0.17], "HIDDEN", L, { yaw: -0.14 }); }
  { const ZS = [-0.5, -0.38, -0.26, -0.14, -0.02, 0.1, 0.22, 0.34], hh = HE, top = P3(K, [...mp(ZS, hh), [-0.7, 0.05, 0.34], [-0.7, 0.05, -0.5]]), under = P3(K, [...mp(ZS, hh), ...mp(ZS.slice().reverse(), 0.012)]), lip = P3(K, [...mp(ZS, hh), ...mp(ZS.slice().reverse(), hh - 0.035)]);
    const stain = [[0.1, 0.0, 0.1, 0.07], [0.05, -0.18, 0.09, 0.05]].map(([x, z, rx, rz]) => { const P = P3(K, circ3([x, 0.011, z], [1, 0, 0], [0, 0, 1], rx, 14, rz)); return P ? `<path d="${pth(P)}Z" fill="#2a1a12" opacity="0.6"/>` : ""; }).join("");
    S.add([0.1, 0, 0.0], stain, 0.05);
    { const gs = P3(K, [...mp(ZS, 0.011), [-0.7, 0.011, 0.34], [-0.7, 0.011, -0.5]]); if (gs) S.add([0.1, 0, 0.0], `<path d="${pth(gs)}Z" fill="#0e1a0a" opacity="0.5"/>`, -0.1); }   // the open gap under the lifted flap is dark ground; only the edge lip stands
    if (lip) S.add([0.2, 0, 0.0], `<path d="${pth(lip)}Z" fill="#6a4a2e" stroke="${INK}" stroke-width="1.6"/>`, -0.25);
    if (top) S.add([0.0, 0, 0.0], `<path d="${pth(top)}Z" fill="${SC.moss}" stroke="${INK}" stroke-width="2"/>` + (() => { let d = ""; for (let i = 0; i < 40; i++) { const x = -0.6 + 0.8 * h2(i, 1, 33), z = -0.5 + 0.84 * h2(i, 2, 33); if (x > jag(z) - 0.02) continue; const q = sk(K, x, lerp(0.05, hh, clamp((x + 0.7) / (jag(z) + 0.7))) + 0.002, z); if (q) d += `M${n(q[0])},${n(q[1])}l${n(5 + 6 * h2(i, 3, 33))},${n(-3)}`; } return `<path d="${d}" stroke="${SC.mossD}" stroke-width="3" stroke-linecap="round"/>`; })(), -0.3); }
  { let th = ""; for (let i = 0; i < 16; i++) { const z = -0.46 + 0.052 * i, hh = HE, a1 = sk(K, jag(z) - 0.01, hh - 0.01, z), a2 = sk(K, jag(z) + 0.02 * sin(i * 3), 0.0, z + 0.015); if (a1 && a2) th += `M${n(a1[0])},${n(a1[1])}L${n(a2[0])},${n(a2[1])}`; } S.add([0.1, 0, 0], `<path d="${th}" stroke="#d8c8a0" stroke-width="5" stroke-linecap="round" opacity="0.9"/>`, -0.35); }
  for (let i = 0; i < 2; i++) s += beam3(K, [-4 + 6 * i, 18, -8], [-3 + 5 * i, 0, -1.5], 0.7, "#fff6d8", 0.14); s += beam3(K, [1.4, 14, -5], [0.1, 0, 0.0], 0.34, "#fff6d8", 0.34) + pool3(K, [0.05, 0.012, 0.0], [1, 0, 0], [0, 0, 1], 0.7, "#fff6d8", 0.5) + pool3(K, [-1.5, 0.012, -2.0], [1, 0, 0], [0, 0, 1], 0.9, "#fff6d8", 0.3) + pool3(K, [1.6, 0.012, -2.6], [1, 0, 0], [0, 0, 1], 0.8, "#fff6d8", 0.28);
  putFigs(K, S, o.figs); s += S.out() + motes(K, t, [0, 1.5, -3], [4, 1.5, 4], 30, 7700, "#fff6d8"); return s + gradeFrame(K, "MORNING", [], o); }
// ================================================================ ROOMS (T7): shared helpers. Light is CAST: a window's panes are projected along the light vector onto the plane they land on, so the patch has the window's shape.
const clipRect = (P, x0, x1, z0, z1) => { for (const [ax, sg, b] of [[0, 1, x0], [0, -1, x1], [1, 1, z0], [1, -1, z1]]) { const out = [], f = (p) => sg * (p[ax] - b); for (let i = 0; i < P.length; i++) { const a = P[i], c = P[(i + 1) % P.length], fa = f(a), fc = f(c); if (fa >= 0) out.push(a); if ((fa >= 0) !== (fc >= 0)) { const u = fa / (fa - fc); out.push([a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u]); } } P = out; if (!P.length) return []; } return P; };
const paneQuads = (f, nC, nR, gap = 0.1) => { const Q = []; for (let c = 0; c < nC; c++) for (let r = 0; r < nR; r++) { const u0 = (c + gap / 2) / nC, u1 = (c + 1 - gap / 2) / nC, v0 = (r + gap / 2) / nR, v1 = (r + 1 - gap / 2) / nR; Q.push([f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1)]); } return Q; };
// patch on the horizontal plane y = Y (rect = [x0, x1, z0, z1] limits the surface); D = the way the light travels
const patchY = (K, quads, D, Y, rect, col, op, blend = "screen") => { let s = ""; for (const q of quads) { const P = clipRect(q.map((p) => { const k = (p[1] - Y) / -D[1]; return [p[0] + D[0] * k, p[2] + D[2] * k]; }), ...rect); if (P.length > 2) { const A = P3(K, P.map(([x, z]) => [x, Y + 0.004, z])); if (A) s += `<path d="${pth(A)}Z" fill="${col}" opacity="${op}" style="mix-blend-mode:${blend}"/>`; } } return s; };
// patch on the vertical plane z = Z (rect = [x0, x1, y0, y1])
const patchZ = (K, quads, D, Z, rect, col, op, blend = "screen") => { let s = ""; for (const q of quads) { const P = clipRect(q.map((p) => { const k = (Z - p[2]) / D[2]; return [p[0] + D[0] * k, p[1] + D[1] * k]; }), ...rect); if (P.length > 2) { const A = P3(K, P.map(([x, y]) => [x, y, Z])); if (A) s += `<path d="${pth(A)}Z" fill="${col}" opacity="${op}" style="mix-blend-mode:${blend}"/>`; } } return s; };
const strokeLn = (K, pts, wM, col, wMax = 6) => tube3(K, pts, wM, col, 1, wMax);
// herringbone parquet: blocks 7 x 28 cm (H at cells with i-j = 0 mod 8, V at 7 mod 8), culled by distance + screen
function parquet(K, x0, x1, z0, z1, o = {}) {
  const w = 0.07, I0 = Math.floor(x0 / w), I1 = Math.ceil(x1 / w), J0 = Math.floor(z0 / w), J1 = Math.ceil(z1 / w), R2 = (o.R ?? 7.5) ** 2, base = o.col || SC.parquet, dk = o.dark || SC.parquetD, B = [[], [], [], [], [], []];
  for (let j = J0; j < J1; j++) for (let i = I0; i < I1; i++) { const d = (((i - j) % 8) + 8) % 8; let bw, bh; if (d === 0) { bw = 4; bh = 1; } else if (d === 7) { bw = 1; bh = 4; } else continue;
    const xa = i * w, za = j * w, xb = xa + bw * w, zb = za + bh * w; if ((xa - K.C[0]) ** 2 + (za - K.C[2]) ** 2 > R2 || xb > x1 + 1e-6 || zb > z1 + 1e-6 || xa < x0 - 1e-6 || za < z0 - 1e-6) continue;
    const P = P3(K, [[xa, 0.001, za], [xb, 0.001, za], [xb, 0.001, zb], [xa, 0.001, zb]]); if (!P || !onScr(P, 4)) continue; B[(bw === 4 ? 0 : 3) + Math.floor(h2(i, j, 5) * 2.99)].push(pth(P) + "Z"); }
  const tones = [base, mix(base, dk, 0.2), mix(base, "#ffffff", 0.14), mix(base, dk, 0.5), mix(base, dk, 0.62), mix(base, dk, 0.38)];
  return B.map((l, k) => (l.length ? `<path d="${l.join("")}" fill="${tones[k]}" stroke="${mix(dk, "#1c1a28", 0.3)}" stroke-width="${o.sw ?? 0.9}" stroke-linejoin="round"/>` : "")).join(""); }
// ================================================================ S6 HOSPITAL ROOM 1960 (23, 24 open). Light = the window in the back wall beside the bed head (x -1.25..-0.4, y 1.4..2.5), travelling D = (0.55, -0.8, 0.45):
// its 6 panes land as 6 slanted patches on the pillow, the sheet and the blanket (clipped to each surface), the rest on the floor. Props: iron bed, pillow with a dent, bedside cabinet (tray, kidney dish, enamel cup, glass with a bent straw, lily of the valley), wall clock (dia 0.26, no numerals), curtain, window with a swaying birch branch.
export function hospital(K, t, o = {}) {
  const S = bin(K), L = vnorm([-0.55, 0.8, -0.45]), D = vnorm([0.55, -0.8, 0.45]), WX = [-1.25, -0.4], WY = [1.4, 2.5], WZ = -2.09, wf = (u, v) => [WX[0] + (WX[1] - WX[0]) * u, WY[0] + (WY[1] - WY[0]) * v, WZ], PQ = paneQuads(wf, 2, 3, 0.16);
  let s = `<rect width="1080" height="1920" fill="#cfe2d8"/>` + planeQ(K, -1.7, 1.7, -2.1, 2.1, 0, "#b3c4b0");
  { const d = []; for (let z = -2.1; z <= 2.1; z += 0.6) d.push([[-1.7, 0.002, z], [1.7, 0.002, z]]); for (let x = -1.7; x <= 1.7; x += 0.6) d.push([[x, 0.002, -2.1], [x, 0.002, 2.1]]); s += segs3(K, d, "#93a590", 0.01, 0.8, 2); }
  s += wall(K, [-1.7, -2.1], [1.7, -2.1], 3, SC.mint) + wall(K, [-1.7, -2.1], [1.7, -2.1], 1.2, SC.dado) + wall(K, [-1.7, -2.1], [1.7, -2.1], 1.27, "#f4f6f2", 1.2) + wall(K, [-1.7, -2.1], [1.7, -2.1], 0.11, "#f4f6f2");
  s += wall(K, [-1.7, 2.1], [-1.7, -2.1], 3, "#b9d8c8") + wall(K, [-1.7, 2.1], [-1.7, -2.1], 1.2, "#4f8c76") + wall(K, [1.7, -2.1], [1.7, 2.1], 3, "#d4ebdf") + wall(K, [1.7, -2.1], [1.7, 2.1], 1.2, "#66a890");
  // the window: pane glass + outside (tree line, a birch branch that sways) clipped to the opening
  const wq = P3(K, [wf(0, 0), wf(1, 0), wf(1, 1), wf(0, 1)]), W2 = (u, v) => proj(K, wf(u, v)), sw = sin(TAU * 0.4 * t);
  if (wq) { const cid = uid("hw"); let g = `<rect x="0" y="0" width="1080" height="1920" fill="#eef8fc"/>`; const tl = []; for (let i = 0; i <= 12; i++) tl.push(W2(i / 12, 0.14 + 0.1 * h2(i, 3, 91) + (i % 2 ? 0.12 : 0))); if (tl.every(Boolean)) g += `<path d="${pth([W2(0, 0), ...tl, W2(1, 0)].filter(Boolean))}Z" fill="#6f9a82"/>`;
    const bp = [[1.1, 0.78], [0.8, 0.72], [0.52, 0.64], [0.28, 0.6], [0.06, 0.52]].map(([u, v], i) => W2(u, v + 0.02 * sw * (i / 4))); if (bp.every(Boolean)) { g += `<path d="${pth(bp)}" stroke="#4a3a2a" stroke-width="9" fill="none" stroke-linecap="round"/>`; for (let i = 0; i < 9; i++) { const q = W2(1.0 - 0.1 * i, 0.74 - 0.025 * i + 0.1 * (i % 3 - 1) * 0.3 + 0.02 * sw), rr = 26 + 6 * (i % 3); if (q) g += `<ellipse cx="${n(q[0])}" cy="${n(q[1] + (i % 2 ? 22 : -18))}" rx="${rr}" ry="${rr * 0.55}" transform="rotate(${n(25 * (i % 2 ? 1 : -1) + 6 * sw)} ${n(q[0])} ${n(q[1])})" fill="${i % 2 ? "#78b050" : "#92c862"}" stroke="#2a4a2a" stroke-width="1.6"/>`; } }
    s += `<clipPath id="${cid}"><path d="${pth(wq)}Z"/></clipPath><g clip-path="url(#${cid})">${g}</g>`;
    const bx = (a, b, c2, d2, e, f2, col = SC.enamel, shd = SC.sheetH) => box(K, [a, b, c2], [d2, e, f2], col, shd, L, { w: 2 });
    s += bx(WX[0] - 0.06, WY[0] - 0.05, -2.1, WX[1] + 0.06, WY[0], -2.0) + bx(WX[0] - 0.05, WY[0], -2.1, WX[0], WY[1], -2.05) + bx(WX[1], WY[0], -2.1, WX[1] + 0.05, WY[1], -2.05) + bx(WX[0] - 0.05, WY[1], -2.1, WX[1] + 0.05, WY[1] + 0.05, -2.05) + bx((WX[0] + WX[1]) / 2 - 0.018, WY[0], -2.09, (WX[0] + WX[1]) / 2 + 0.018, WY[1], -2.05);
    for (const f of [1 / 3, 2 / 3]) s += bx(WX[0], WY[0] + f * (WY[1] - WY[0]) - 0.018, -2.09, WX[1], WY[0] + f * (WY[1] - WY[0]) + 0.018, -2.05); }
  // curtain: fixed edge on the wall side, a free edge that breathes; tie-back at y 1.75
  const curt = (xf, sg, ph) => { const pts = [], ys = [2.52, 2.2, 1.9, 1.75, 1.5, 1.25, 1.0], wd = [0.2, 0.2, 0.16, 0.1, 0.17, 0.22, 0.24]; for (let i = 0; i < ys.length; i++) pts.push([xf + sg * (wd[i] + 0.012 * sin(t * 1.1 + ph + i * 0.9)), ys[i], -2.04]); pts.push([xf, 1.0, -2.04], [xf, 2.52, -2.04]); const Q = P3(K, pts); if (!Q) return ""; let f = ""; for (let k = 1; k < 5; k++) { const a = proj(K, [xf + sg * 0.2 * k / 5, 2.5, -2.035]), b = proj(K, [xf + sg * (0.2 + 0.04 * (k % 2)) * k / 5, 1.02, -2.035]); if (a && b) f += `M${n(a[0])},${n(a[1])}L${n(b[0])},${n(b[1])}`; }
    return `<path d="${pth(Q)}Z" fill="#efdfae" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="${f}" stroke="#c4ae78" stroke-width="3.4" fill="none"/>`; };
  s += curt(-1.4, 1, 0) + curt(-0.28, -1, 2) + strokeLn(K, [[-1.5, 2.56, -2.0], [-0.2, 2.56, -2.0]], 0.014, "#3a3028", 7);
  // the floor patches of the panes that miss the bed (drawn under the furniture)
  s += patchY(K, PQ, D, 0, [-1.7, 1.7, -2.1, 2.1], "#fff2c8", 0.4);
  s += shadowRect(K, -0.52, 0.52, -2.05, 0.15, 0.3);
  // wall clock above the bed head, dia 0.26, 12 ticks, a seconds hand that ticks
  { const cc = [-0.05, 1.64, -2.095], ck = proj(K, cc); if (ck) { const r = 0.13 * K.f3 / toCam(K, cc)[2]; s += `<circle cx="${n(ck[0])}" cy="${n(ck[1])}" r="${n(r * 1.12)}" fill="#6a4a30" stroke="${INK}" stroke-width="3"/><circle cx="${n(ck[0])}" cy="${n(ck[1])}" r="${n(r)}" fill="#fbf8f0" stroke="${INK}" stroke-width="2.4"/>`; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r0 = r * (i % 3 ? 0.84 : 0.76); s += `<path d="M${n(ck[0] + sin(a) * r0)},${n(ck[1] - cos(a) * r0)}L${n(ck[0] + sin(a) * r * 0.93)},${n(ck[1] - cos(a) * r * 0.93)}" stroke="${INK}" stroke-width="${i % 3 ? 3 : 5}" stroke-linecap="round"/>`; }
      const sa = (Math.floor(t) % 60) / 60 * TAU, ma = 0.18 * TAU, ha = 0.47 * TAU; s += `<path d="M${n(ck[0])},${n(ck[1])}L${n(ck[0] + sin(ha) * r * 0.5)},${n(ck[1] - cos(ha) * r * 0.5)}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${n(ck[0])},${n(ck[1])}L${n(ck[0] + sin(ma) * r * 0.78)},${n(ck[1] - cos(ma) * r * 0.78)}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M${n(ck[0] - sin(sa) * r * 0.15)},${n(ck[1] + cos(sa) * r * 0.15)}L${n(ck[0] + sin(sa) * r * 0.86)},${n(ck[1] - cos(sa) * r * 0.86)}" stroke="#a02a22" stroke-width="2.6"/><circle cx="${n(ck[0])}" cy="${n(ck[1])}" r="5" fill="#a02a22"/>`; logProp({ id: "clock", at: [ck[0], ck[1]], base: [ck[0], ck[1]], free: "hanging on the wall", state: "TICK" }); } }
  // bedside cabinet (left of the bed head) + tray, kidney dish, enamel cup, glass with a bent straw, lily of the valley
  { const cx0 = -1.5, cx1 = -0.7, cz0 = -2.08, cz1 = -1.55, top = 0.8, E = (a, b, c2, d2, e, f2, col, shd, w = 2) => box(K, [a, b, c2], [d2, e, f2], col, shd, L, { w });
    let c = E(cx0, 0.08, cz0, cx1, top, cz1, "#efe6d2", "#a89a82") + E(cx0 + 0.02, 0, cz0 + 0.03, cx0 + 0.07, 0.08, cz0 + 0.08, "#6a5a44", "#3a2a20") + E(cx1 - 0.07, 0, cz0 + 0.03, cx1 - 0.02, 0.08, cz0 + 0.08, "#6a5a44", "#3a2a20") + E(cx0 - 0.02, top, cz0, cx1 + 0.02, top + 0.025, cz1 + 0.02, "#d6c8a8", "#9a8a6a");
    for (const [y0, y1] of [[0.12, 0.42], [0.46, 0.76]]) { const q = P3(K, [[cx0 + 0.04, y0, cz1 + 0.002], [cx1 - 0.04, y0, cz1 + 0.002], [cx1 - 0.04, y1, cz1 + 0.002], [cx0 + 0.04, y1, cz1 + 0.002]]), kn = proj(K, [(cx0 + cx1) / 2, (y0 + y1) / 2, cz1 + 0.01]); if (q) c += `<path d="${pth(q)}Z" fill="#e2d6bc" stroke="${INK}" stroke-width="2"/>`; if (kn) c += `<circle cx="${n(kn[0])}" cy="${n(kn[1])}" r="6" fill="${SC.brass}" stroke="${INK}" stroke-width="1.6"/>`; }
    const ty = top + 0.025; c += E(-1.42, ty, -1.82, -1.1, ty + 0.012, -1.62, SC.steel, SC.steelD, 1.8);
    const kd = Array.from({ length: 20 }, (_, i) => { const a = i / 20 * TAU, zz = 0.05 * sin(a) - 0.026 * Math.exp(-((((a - PI / 2 + PI) % TAU - PI) / 0.8) ** 2)); return [-1.31 + 0.1 * cos(a), ty + 0.02, -1.72 + zz]; }), KD = P3(K, kd), KI = P3(K, kd.map(([x, y, z]) => [-1.31 + (x + 1.31) * 0.7, y + 0.001, -1.72 + (z + 1.72) * 0.6])); if (KD) c += `<path d="${pth(KD)}Z" fill="#dfe4ea" stroke="${INK}" stroke-width="2.2"/>` + (KI ? `<path d="${pth(KI)}Z" fill="#9aa4b2"/>` : "");
    c += cylB(K, [-1.2, ty, -1.67], 0.034, 0.075, "#f6f6f0", "#b4b8b4", L) + cylB(K, [-1.2, ty + 0.075, -1.67], 0.035, 0.01, "#2a4a9a", "#1a2a6a", L);
    c += cylB(K, [-1.12, top + 0.025, -1.94], 0.034, 0.1, "#d4ecf8", "#8cb4c8", L) + cylB(K, [-1.12, top + 0.025, -1.94], 0.03, 0.055, "#a8d0ec", "#6a98b8", L) + strokeLn(K, [[-1.12, top + 0.04, -1.94], [-1.115, top + 0.15, -1.935], [-1.07, top + 0.19, -1.93], [-1.02, top + 0.2, -1.92]], 0.009, INK, 8) + strokeLn(K, [[-1.12, top + 0.04, -1.94], [-1.115, top + 0.15, -1.935], [-1.07, top + 0.19, -1.93], [-1.02, top + 0.2, -1.92]], 0.006, "#f4f8fc", 5);
    c += cylB(K, [-1.38, top + 0.025, -1.93], 0.03, 0.07, "#7aa2d0", "#4a6a98", L); for (let i = 0; i < 4; i++) { const sx = -1.38 + 0.03 * (i - 1.5), ps = [[-1.38, top + 0.095, -1.93], [sx * 0.6 - 1.38 * 0.4, top + 0.19, -1.93], [sx, top + 0.26, -1.93]]; c += strokeLn(K, ps, 0.006, "#4a7a3a", 4); for (let b = 0; b < 4; b++) { const q = proj(K, [sx + 0.005 * (b % 2 ? 1 : -1), top + 0.24 - 0.022 * b, -1.925]); if (q) c += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(clamp(0.011 * K.f3 / 2.6, 3, 8))}" fill="#fbfaf2" stroke="${INK}" stroke-width="1.4"/>`; } }
    S.add([-1.1, 0.4, -1.8], c); }
  // the iron bed: headboard bars, rails, mattress, sheet, folded turn-down, blanket with 2 stripes, pillow with a dent
  { const E = (a, b, c2, d2, e, f2, col, shd, w = 2) => box(K, [a, b, c2], [d2, e, f2], col, shd, L, { w }), V = [], Hh = [];
    for (let x = -0.44; x <= 0.45; x += 0.088) V.push([[x, 0.45, -2.0], [x, 1.2, -2.0]]); Hh.push([[-0.5, 1.22, -2.0], [0.5, 1.22, -2.0]], [[-0.5, 0.95, -2.0], [0.5, 0.95, -2.0]], [[-0.5, 0.52, -2.0], [0.5, 0.52, -2.0]]);
    S.add([0, 0.8, -2.0], segs3(K, [...V, ...Hh], INK, 0.03, 1, 9) + segs3(K, [...V, ...Hh], "#f6f9f9", 0.019, 1, 6) + E(-0.53, 0, -2.04, -0.47, 1.3, -1.96, SC.enamel, SC.sheetH) + E(0.47, 0, -2.04, 0.53, 1.3, -1.96, SC.enamel, SC.sheetH) + [-0.5, 0.5].map((x) => { const q = proj(K, [x, 1.33, -2.0]); return q ? `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="9" fill="#f6f9f9" stroke="${INK}" stroke-width="2"/>` : ""; }).join(""), 0.2);
    S.add([0, 0.4, -0.9], E(-0.53, 0, 0.04, -0.47, 0.88, 0.1, SC.enamel, SC.sheetH) + E(0.47, 0, 0.04, 0.53, 0.88, 0.1, SC.enamel, SC.sheetH) + E(-0.5, 0.3, -2.0, -0.46, 0.38, 0.1, SC.enamel, SC.sheetH) + E(0.46, 0.3, -2.0, 0.5, 0.38, 0.1, SC.enamel, SC.sheetH) + E(-0.47, 0.38, -2.0, 0.47, 0.56, 0.08, "#e4ebee", "#a8b8c0")
      + E(-0.48, 0.56, -1.45, 0.48, 0.6, 0.08, "#b9c9d6", "#8a9aa8") + E(-0.495, 0.58, -1.02, 0.495, 0.66, -0.88, "#cdd9e2", "#9aaab8") + E(-0.5, 0.56, -0.88, 0.5, 0.68, 0.1, "#6a7a94", "#4a5a72") + E(-0.5, 0.675, -0.5, 0.5, 0.684, -0.42, "#3c4c68", "#2a384c", 1) + E(-0.5, 0.675, -0.28, 0.5, 0.684, -0.2, "#3c4c68", "#2a384c", 1));
    const pil = [[0.56, 0.31, 0.25], [0.6, 0.325, 0.265], [0.67, 0.3, 0.24], [0.72, 0.22, 0.17], [0.74, 0.1, 0.08]].map(([y, a, b]) => ringE([0, y, -1.7], [1, 0, 0], [0, 0, 1], a, b, 12)), dent = P3(K, circ3([-0.02, 0.745, -1.68], [1, 0, 0], [0, 0, 1], 0.13, 12, 0.095));
    S.add([0, 0.65, -1.7], loft(K, pil, "#dfe8ee", "#9aaab8", L, { w: 1.8 }) + (dent ? `<path d="${pth(dent)}Z" fill="#c4d2dc" stroke="#8a9aa8" stroke-width="1.4" opacity="0.9"/>` : ""), -0.12); }
  // the window light that lands on the bed: pillow, sheet, turn-down + blanket (each clipped to its own surface), after the furniture
  const LAND = patchY(K, PQ, D, 0.745, [-0.3, 0.3, -1.93, -1.47], "#fff6dc", 0.7, "normal") + patchY(K, PQ, D, 0.605, [-0.48, 0.48, -1.45, -1.02], "#fff6dc", 0.78, "normal") + patchY(K, PQ, D, 0.7, [-0.495, 0.495, -1.02, -0.88], "#fff6dc", 0.7, "normal") + patchY(K, PQ, D, 0.69, [-0.5, 0.5, -0.88, 0.08], "#ffe2a0", 0.6, "normal");
  s += beam3(K, [-0.82, 2.0, -2.06], [0.1, 0.65, -1.2], 0.45, "#fff6d8", 0.2) + pool(560, 600, 330, 280, "#fff6d8", 0.2, "screen");
  { const wp = W2(0.5, 0.5); if (wp) s += pool(wp[0], wp[1], 300, 330, "#fffbe8", 0.5, "screen"); }
  s += S.out() + LAND + motes(K, t, [-0.3, 1.5, -1.3], [0.9, 0.8, 0.8], 24, 4410, "#fff4d0");
  return s + gradeFrame(K, "HOSPITAL", [{ p: [0.0, 0.75, -1.5], r: 1.5, k: 0.75 }], { amt: 0.22, ...o }); }
export function kiosk(K, t, o = {}) {
  const Pl = pal("DUSK"), S = bin(K), L = Pl.sun; let s = sky(K, "DUSK", t) + `<rect x="0" y="${n(horizonY(K))}" width="1080" height="1920" fill="${Pl.lake}"/>` + planeQ(K, -40, 40, 1.0, 8, 0, Pl.grass) + planeQ(K, -40, 40, 2.9, 4.1, 0.003, SC.gravel);
  const sh = o.shutter ?? 0; S.add([0, 1.2, 0], box(K, [-1.2, 0, -0.9], [1.2, 2.5, 0.9], SC.kiosk, SC.kioskD, L) + (() => { const q = P3(K, [[-0.5, 1.0, 0.905], [0.5, 1.0, 0.905], [0.5, 1.7, 0.905], [-0.5, 1.7, 0.905]]); return q ? fp(q, "#ffc468", 3) : ""; })() + box(K, [-1.3, 2.5, -1.0], [1.3, 2.6, 1.0], SC.tar, "#22222a", L));
  const sq = P3(K, [[-0.55, 1.7, 0.91], [0.55, 1.7, 0.91], [0.55, 1.7 - 0.7 * sh * 0 + 0, 0.91 + 0.5 * (1 - sh)], [-0.55, 1.7, 0.91 + 0.5 * (1 - sh)]]); const hq = P3(K, [[-0.55, 1.7, 0.91], [0.55, 1.7, 0.91], [0.55, 1.0 + 0.7 * (1 - sh), 0.91], [-0.55, 1.0 + 0.7 * (1 - sh), 0.91]]); if (sh > 0.02 && hq) s += ""; S.add([0, 1.7, 0.95], (sh > 0.02 ? (hq ? fp(hq, SC.kioskD, 2.4) : "") : "") + (sh < 0.98 && sq ? fp(sq, mix(SC.kiosk, "#6a2418", 0.3), 2.4) : ""), -0.1);
  const bp = proj(K, [0, 1.35, 0.5]); if (bp) { s += pool(bp[0], bp[1], 140, 120, "#ffc468", 0.6 * (1 - sh)); S.add([0, 1.35, 0.5], `<circle cx="${n(bp[0])}" cy="${n(bp[1])}" r="${n(12)}" fill="${sh > 0.9 ? "#7a5a30" : "#ffe8a8"}" stroke="${INK}" stroke-width="1.5"/>`); for (let i = 0; i < 3; i++) { const a = TAU * (0.4 * t + i / 3); S.put(1, `<ellipse cx="${n(bp[0] + 40 * cos(a))}" cy="${n(bp[1] + 22 * sin(a * 1.3))}" rx="4" ry="2.5" fill="#f4e8c8"/>`); } }
  s += planeQ(K, -3, 3, 1.0, 3.5, 0.004, "#ffc468", 0.28 * (1 - sh)); S.add([2.0, 0, 1.3], box(K, [1.6, 0, 1.0], [2.5, 0.35, 1.5], "#b89868", "#7a6040", L) + [0, 1, 2, 3].map((i) => cylB(K, [1.75 + 0.2 * i, 0.35, 1.25], 0.05, 0.28, "#6a8a5a", "#3a5a3a", L)).join("") + cylB(K, [-1.9, 0, 1.4], 0.3, 0.8, "#6a6a70", "#3a3a40", L));
  for (let r = 0; r < 6; r++) birch(K, t, Pl, S, -6 + 2.5 * r, 6 + 3 * h2(r, 1, 1), 40 + r);
  putFigs(K, S, o.figs); s += S.out(); return s + gradeFrame(K, "DUSK", [{ p: [0, 1.35, 0.5], r: 1.6, k: 0.8 }], o); }
export function darkLake(K, t, o = {}) {   // S8 (28): a DARK lake at dusk. Water #1c2458 -> #2a3470; orange only in the sky's lowest 6 % and one broken streak 60 px wide; 3 rings (largest 420 px at 2 s), 3 bubbles, dark reeds on the left 18 %, the kiosk bulb 14 px
  const Pl = pal("DUSK"), hy = clamp(horizonY(K), 200, 1500); let s = `<defs><linearGradient id="dl1" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${n(hy)}"><stop offset="0" stop-color="#1c2458"/><stop offset="0.6" stop-color="#2e3a7c"/><stop offset="0.88" stop-color="#34407c"/><stop offset="0.94" stop-color="#9a6a78"/><stop offset="1" stop-color="#ffb050"/></linearGradient><linearGradient id="dl2" gradientUnits="userSpaceOnUse" x1="0" y1="${n(hy)}" x2="0" y2="1920"><stop offset="0" stop-color="#4a5aa8"/><stop offset="0.5" stop-color="#3a4a96"/><stop offset="1" stop-color="#2e3c82"/></linearGradient></defs><rect width="1080" height="${n(hy + 2)}" fill="url(#dl1)"/><rect y="${n(hy)}" width="1080" height="${n(1920 - hy)}" fill="url(#dl2)"/>`; const S = bin(K);
  const tl = P3(K, [[-250, -0.25, 200], ...Array.from({ length: 30 }, (_, i) => [-250 + i * 17, 8 + 5 * h2(i, 1, 2), 200]), [250, -0.25, 200]]); if (tl) s += fp(tl, "#0e1436", 0) + `<g opacity="0.35" transform="translate(0 ${n(2 * hy)}) scale(1 -1)"><path d="${pth(tl)}Z" fill="#0e1436"/></g>`;
  const kb = proj(K, [-20, 1.2, 200]), kx = kb ? kb[0] : 300, ky = kb ? kb[1] : hy - 30;
  s += `<circle cx="${n(kx)}" cy="${n(ky)}" r="7" fill="#ffb050"/>` + pool(kx, ky, 40, 30, "#ffb050", 0.5, "screen");
  { let d = ""; for (let i = 0; i < 9; i++) { const y = hy + 10 + i * 34 + 6 * h2(i, 1, 4), w = 60 * (1 - i * 0.05) * (0.5 + 0.5 * h2(i, 2, 4)); d += `M${n(kx - w / 2 + 12 * sin(t * 2 + i))},${n(y)}h${n(w)}`; } s += `<path d="${d}" stroke="#ffb050" stroke-width="5" stroke-linecap="round" opacity="0.8" fill="none"/>`; }
  for (let i = 0; i < 70; i++) { const y = hy + 20 + 1000 * h2(i, 5, 4) ** 1.6, x = 1080 * h2(i, 6, 4), l = 14 + 70 * (y - hy) / 1000; s += `<path d="M${n(x)},${n(y)}h${n(l)}" stroke="#3a4890" stroke-width="2" opacity="0.5" stroke-linecap="round"/>`; }
  const c0 = toCam(K, [0, -0.25, 0]), q0 = proj(K, [0, -0.25, 0]);
  if (q0) { RINGS: for (const [r0, g, w] of [[0.3, 0.23, 9], [0.18, 0.2, 7.5], [0.08, 0.17, 6]]) { const r = r0 + g * t, N = 40, P = circ3([0, -0.25, 0], [1, 0, 0], [0, 0, 1], r, N).map((p) => proj(K, p)); if (P.some((v) => !v)) continue RINGS; const op = clamp(1 - 0.18 * t, 0.4, 1), far = P.slice(0, N / 2 + 1), near = P.slice(N / 2).concat([P[0]]);
      s += `<path d="${pth(near)}" fill="none" stroke="#101838" stroke-width="${w}" stroke-linecap="round" opacity="${n(op)}"/><path d="${pth(far)}" fill="none" stroke="#8fb0e8" stroke-width="${w}" stroke-linecap="round" opacity="${n(op)}"/>`; }
    for (let i = 0; i < 3; i++) { const u = ((t * 0.6 + i * 0.33) % 1), q = proj(K, [0.22 * (i - 1), -0.25, 0.1 * i - 0.1]); if (q && u < 0.85) s += `<circle cx="${n(q[0])}" cy="${n(q[1] - 18 * u)}" r="10" fill="none" stroke="#8fb0e8" stroke-width="3" opacity="${n(1 - u)}"/>`; } }
  let rd = ""; for (let i = 0; i < 16; i++) { const x = 8 + 180 * h2(i, 1, 9), y0 = 1000 + 800 * h2(i, 2, 9), h = 520 + 380 * h2(i, 3, 9), sw = 14 * sin(TAU * 0.3 * t + i * 1.9); rd += `M${n(x)},${n(y0)}Q${n(x + sw * 0.4)},${n(y0 - h * 0.5)} ${n(x + sw)},${n(y0 - h)}`; }
  s += `<path d="${rd}" stroke="#080c24" stroke-width="5" fill="none" stroke-linecap="round"/>`; for (let i = 0; i < 16; i++) { const x = 8 + 180 * h2(i, 1, 9), y0 = 1000 + 800 * h2(i, 2, 9), h = 520 + 380 * h2(i, 3, 9), sw = 14 * sin(TAU * 0.3 * t + i * 1.9); if (i % 2 === 0) s += `<ellipse cx="${n(x + sw)}" cy="${n(y0 - h - 40)}" rx="9" ry="42" fill="#080c24"/>`; }
  s += S.out(); return s + gradeFrame(K, "DUSK", [], { ...o, lift: 0.3 }); }
// ================================================================ S9 LAB 2004 (29). Light = the grey angle lamp (clamp at the back left, gooseneck, head at (-0.12, 1.36, 0.2)): a warm pool on the kraft paper under the shoes, the rest of the bench cool.
// Props: the two shoes with blank tags, a swab rack (6 tubes with blue caps + 2 swabs on the paper), a steel tray with tweezers and a dish, a microscope, a row of reagent bottles on the splash-back.
export function lab(K, t, o = {}) {
  const S = bin(K), L = vnorm([-0.25, 1, 0.1]), E = (a, b, c2, d2, e, f2, col, shd, w = 1.8) => box(K, [a, b, c2], [d2, e, f2], col, shd, L, { w }), HP = [-0.12, 1.34, 0.2];
  let s = `<rect width="1080" height="1920" fill="#b8cce0"/>` + wall(K, [-3, 1.25], [3, 1.25], 2.6, "#b8cce0") + wall(K, [-3, 1.25], [3, 1.25], 1.42, "#dfe8ee", 0.92);
  { const d = []; for (let x = -1.2; x <= 1.2; x += 0.15) d.push([[x, 0.92, 1.249], [x, 1.42, 1.249]]); for (let y = 0.92; y <= 1.42; y += 0.15) d.push([[-3, y, 1.249], [3, y, 1.249]]); s += segs3(K, d, "#9ab0c4", 0.008, 0.9, 1.6); }
  s += E(-1.4, 0.0, -0.5, 1.4, 0.92, 1.25, "#c8d2da", "#8a98a4", 2) + E(-1.4, 0.92, -0.5, 1.4, 0.945, 1.25, "#e6ecf0", "#b8c4cc", 2);
  { const d = []; for (let z = -0.3; z < 1.25; z += 0.5) d.push([[-1.4, 0.947, z], [1.4, 0.947, z]]); d.push([[-0.62, 0.947, -0.5], [-0.62, 0.947, 1.25]], [[0.62, 0.947, -0.5], [0.62, 0.947, 1.25]]); s += segs3(K, d, "#aebac4", 0.007, 0.8, 1.6); }
  const bt = 0.945;
  // kraft paper + tags + the shoes (dark contact shadows on the paper, away from the lamp)
  S.add([0, bt, 0], E(-0.62, bt, -0.36, 0.62, bt + 0.004, 0.5, SC.kraft, "#9a7a50", 1.6) + floorShadow(K, [-0.30, bt, 0.03], 0.19, 0.075, 0.34, "#3a2410").replace(/y="/g, 'y="') + floorShadow(K, [0.10, bt, 0.0], 0.19, 0.075, 0.34, "#3a2410"));
  const SHY = bt + 0.005; shoe(K, Pal(), S, [-0.335, SHY, 0.04], "EVIDENCE", L, { yaw: 0.04 }); shoe(K, Pal(), S, [0.055, SHY, 0.0], "EVIDENCE", L, { yaw: -0.05 });
  // swab rack: wooden block, 6 holes, 6 tubes with blue caps; 2 swabs lie on the paper
  { const r0 = 0.12, r1 = 0.56, z0 = 0.6, z1 = 0.74; let c = E(r0, bt, z0, r1, bt + 0.05, z1, "#c89a5a", "#8a6232", 2);
    for (let i = 0; i < 6; i++) { const x = r0 + 0.04 + 0.072 * i, z = (z0 + z1) / 2; c += cylB(K, [x, bt + 0.05, z], 0.022, 0.11, "#eef4f8", "#a8b8c8", L) + cylB(K, [x, bt + 0.16, z], 0.0235, 0.022, SC.cap, "#2a4a98", L); }
    S.add([0.34, bt + 0.1, 0.67], c);
    for (const [x, z, a] of [[0.12, 0.3, 0.3], [0.2, 0.37, -0.2]]) { const p0 = [x, bt + 0.012, z], p1 = [x + 0.16 * cos(a), bt + 0.012, z + 0.16 * sin(a)]; S.add(p0, strokeLn(K, [p0, p1], 0.0045, "#f4f4f0", 5) + (() => { const q = proj(K, p1); return q ? `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(clamp(0.011 * K.f3 / 0.9, 5, 14))}" fill="#fffef8" stroke="${INK}" stroke-width="1.6"/>` : ""; })()); } }
  // steel tray: tweezers, a petri dish, a dropper
  { let c = E(-0.6, bt, 0.5, -0.2, bt + 0.02, 0.8, SC.steel, SC.steelD, 2) + E(-0.58, bt + 0.02, 0.52, -0.22, bt + 0.0215, 0.78, "#a0a8b4", "#7a808c", 1);
    c += strokeLn(K, [[-0.5, bt + 0.03, 0.6], [-0.38, bt + 0.03, 0.62], [-0.3, bt + 0.03, 0.66]], 0.007, INK, 8) + strokeLn(K, [[-0.5, bt + 0.03, 0.6], [-0.38, bt + 0.03, 0.62], [-0.3, bt + 0.03, 0.66]], 0.0045, "#e8ecf2", 5) + strokeLn(K, [[-0.5, bt + 0.03, 0.62], [-0.38, bt + 0.03, 0.645], [-0.3, bt + 0.03, 0.66]], 0.0045, "#c8ccd4", 5);
    c += cylB(K, [-0.34, bt + 0.021, 0.7], 0.05, 0.016, "#e8f2f8", "#a8c0d0", L) + cylB(K, [-0.34, bt + 0.024, 0.7], 0.042, 0.01, "#c8dcec", "#8aa4bc", L); S.add([-0.4, bt + 0.05, 0.65], c); }
  // microscope on the right at the back + a row of reagent bottles on the left
  { const mx = 0.5, mz = 1.0, c = E(mx - 0.1, bt, mz - 0.1, mx + 0.1, bt + 0.03, mz + 0.12, "#2a2e38", "#14161c") + E(mx + 0.05, bt + 0.03, mz + 0.05, mx + 0.1, bt + 0.4, mz + 0.12, "#32363f", "#1a1c22") + loft(K, [0, 1, 2].map((i) => ringE([mx - 0.01, bt + 0.2 + 0.1 * i, mz - 0.03 - 0.0 * i], [1, 0, 0], [0, 0, 1], i === 2 ? 0.018 : 0.026, i === 2 ? 0.018 : 0.026, 8)), "#c8ccd4", "#7a808c", L) + cylB(K, [mx - 0.01, bt + 0.04, mz - 0.03], 0.07, 0.03, "#c8ccd4", "#7a808c", L) + loft(K, [bt + 0.34, bt + 0.4].map((y) => ringE([mx - 0.01, y, mz - 0.03], [1, 0, 0], [0, 0, 1], 0.022, 0.022, 8)), "#1a1c22", "#0a0a0e", L); S.add([mx, bt + 0.2, mz], c);
    for (let i = 0; i < 6; i++) S.add([-0.9 + 0.12 * i, bt + 0.1, 1.15], cylB(K, [-0.9 + 0.12 * i, bt, 1.15], 0.036, 0.16 + 0.03 * (i % 3), i % 2 ? "#c4803a" : "#e8f0f4", i % 2 ? "#7a4a1e" : "#a8b8c4", L) + cylB(K, [-0.9 + 0.12 * i, bt + 0.16 + 0.03 * (i % 3), 1.15], 0.026, 0.03, i % 3 === 1 ? SC.cap : "#e8e8e0", "#5a6270", L)); }
  // the lamp: clamp, gooseneck, conical head; the pool + a cone of light land on the paper
  { const arm = [[-0.7, bt, 1.05], [-0.7, bt + 0.2, 1.05], [-0.68, bt + 0.5, 0.95], [-0.5, bt + 0.62, 0.65], [-0.3, bt + 0.55, 0.35], [-0.16, bt + 0.45, 0.24]];
    S.add([-0.4, 1.3, 0.3], E(-0.76, bt, 1.0, -0.64, bt + 0.05, 1.1, SC.lamp, "#4a5058") + strokeLn(K, arm, 0.017, INK, 16) + strokeLn(K, arm, 0.011, SC.lamp, 12) + loft(K, [[1.4, 0.03], [1.34, 0.085], [1.3, 0.1]].map(([y, r]) => ringE([HP[0], y, HP[2]], [1, 0, 0], [0, 0, 1], r, r, 12)), SC.lamp, "#3a4048", L, { w: 2 }) + (() => { const q = proj(K, [HP[0], 1.29, HP[2]]); return q ? pool(q[0], q[1], 60, 30, "#fff4dc", 0.9, "screen") : ""; })(), -0.3); }
  s += pool3(K, [-0.1, bt + 0.006, 0.12], [1, 0, 0], [0, 0, 1], 0.5, "#ffe8b8", 0.62) + pool3(K, [-0.1, bt + 0.007, 0.12], [1, 0, 0], [0, 0, 1], 0.26, "#fff6e0", 0.4) + beam3(K, [HP[0], 1.3, HP[2]], [-0.1, bt, 0.12], 0.3, "#fff4dc", 0.18);
  const sw = o.swab ?? 0, sp = proj(K, [-0.05 + 0.05 * sw, 0.99 + 0.14 * (1 - sw), 0.0]); const swS = sp ? `<path d="M${n(sp[0] + 70 * (1 - sw))},${n(sp[1] - 150 * (1 - sw) - 20)}L${n(sp[0])},${n(sp[1])}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${n(sp[0] + 70 * (1 - sw))},${n(sp[1] - 150 * (1 - sw) - 20)}L${n(sp[0])},${n(sp[1])}" stroke="#f4f4f0" stroke-width="5.5" stroke-linecap="round"/><circle cx="${n(sp[0])}" cy="${n(sp[1])}" r="9" fill="#fffef8" stroke="${INK}" stroke-width="1.6"/>` : "";
  putFigs(K, S, o.figs); s += S.out() + swS + motes(K, t, [0, 1.15, 0.2], [0.7, 0.4, 0.5], 18, 3300, "#fff4dc"); return s + gradeFrame(K, "LAB", [{ p: [-0.1, 0.96, 0.12], r: 1.1, k: 0.8 }], { amt: 0.3, ...o }); }
const Pal = () => pal("MORNING");
// ================================================================ S10 DOORWAY 2004 (30). The camera stands in the stairwell, 1.05 m from the door plane (z 0), Nils on the threshold.
// Behind him the warm hall (a ceiling lamp, a coat and hat on pegs, a console with a vase, a rug); the white door frame at the left edge and top; the birch door open 70 deg
// (hinge left, brass handle, peephole); in front the stairwell: terrazzo, green dado. Light: the hall lamp behind (rim), and the cold light of the frosted stairwell window (off frame, right,
// at x -2.3) cast onto the wall, the jamb and his chest (cold #cfe4ff patches the shape of its panes). o.cuff [0..1]: the chain glint.
export function doorway(K, t, o = {}) {
  const S = bin(K), L = vnorm([0.3, 0.6, 0.5]), E = (a, b, c2, d2, e, f2, col, shd, w = 2) => box(K, [a, b, c2], [d2, e, f2], col, shd, L, { w }), DC = vnorm([0.9, -0.2, -0.35]), WQ = paneQuads((u, v) => [-2.3, 1.7 + 0.8 * v, 0.35 + 1.1 * u], 3, 3, 0.2);
  let s = `<rect width="1080" height="1920" fill="#ffd890"/>`;
  // the hall: floor, side walls, end wall, ceiling
  s += planeQ(K, -0.75, 0.75, -3.6, 0, 0, "#c89a68") + planeQ(K, -0.3, 0.3, -3.5, -0.2, 0.002, "#a84a4a") + planeQ(K, -0.34, -0.3, -3.5, -0.2, 0.003, "#e8c88a") + planeQ(K, 0.3, 0.34, -3.5, -0.2, 0.003, "#e8c88a") + planeQ(K, -0.75, 0.75, -3.6, 0, 2.55, "#fff0d0");
  s += wall(K, [-0.75, 0], [-0.75, -3.6], 2.55, "#f0d6a4") + wall(K, [0.75, -3.6], [0.75, 0], 2.55, "#f8e6c0") + wall(K, [-0.75, -3.6], [0.75, -3.6], 2.55, "#f6e4bc") + wall(K, [-0.75, -3.6], [0.75, -3.6], 0.9, "#d8b484") + wall(K, [-0.75, -3.6], [0.75, -3.6], 0.95, "#f8f0dc", 0.9);
  { const d = []; for (let z = -0.3; z > -3.6; z -= 0.3) d.push([[-0.75, 0.002, z], [0.75, 0.002, z]]); s += segs3(K, d, "#a87c50", 0.008, 0.7, 1.6); }
  // end wall: a coat with rounded shoulders on a peg rail, a hat, a console + vase, a framed picture (no lettering)
  { const Z = -3.58, rail = P3(K, [[-0.55, 1.62, Z], [0.55, 1.62, Z], [0.55, 1.67, Z], [-0.55, 1.67, Z]]); if (rail) s += `<path d="${pth(rail)}Z" fill="#8a6038" stroke="${INK}" stroke-width="2"/>`;
    const coat = (cx) => { const pts = [[cx - 0.07, 1.63], [cx - 0.12, 1.58], [cx - 0.2, 1.52], [cx - 0.24, 1.3], [cx - 0.25, 0.9], [cx + 0.25, 0.9], [cx + 0.24, 1.3], [cx + 0.2, 1.52], [cx + 0.12, 1.58], [cx + 0.07, 1.63]].map(([x, y]) => [x, y, Z + 0.03]), Q = P3(K, pts); return Q ? `<path d="${pth(Q)}Z" fill="#3a5a4a" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="${pth(P3(K, [[cx - 0.02, 1.58, Z + 0.04], [cx + 0.02, 1.58, Z + 0.04], [cx + 0.02, 0.92, Z + 0.04], [cx - 0.02, 0.92, Z + 0.04]]))}Z" fill="#2a4438"/>` : ""; };
    s += coat(-0.42) + coat(-0.12); const hat = P3(K, [[0.3, 1.62, Z + 0.03], [0.46, 1.62, Z + 0.03], [0.44, 1.5, Z + 0.03], [0.32, 1.5, Z + 0.03]]); if (hat) s += `<path d="${pth(hat)}Z" fill="#8a3a2a" stroke="${INK}" stroke-width="2.2"/>`;
    const fr = P3(K, [[0.1, 1.05, Z], [0.5, 1.05, Z], [0.5, 1.35, Z], [0.1, 1.35, Z]]); if (fr) s += `<path d="${pth(fr)}Z" fill="#9ac0d8" stroke="#6a4a2a" stroke-width="5"/>`; const hill = P3(K, [[0.1, 1.05, Z], [0.2, 1.2, Z], [0.32, 1.1, Z], [0.42, 1.24, Z], [0.5, 1.12, Z], [0.5, 1.05, Z]]); if (hill) s += `<path d="${pth(hill)}Z" fill="#5a8a5a"/>`; }
  S.add([0.4, 0.5, -3.3], E(0.15, 0, -3.58, 0.6, 0.62, -3.3, "#8a6038", "#5a3a1e") + cylB(K, [0.38, 0.62, -3.44], 0.05, 0.12, "#7a9ac8", "#4a6a98", L) + strokeLn(K, [[0.38, 0.74, -3.44], [0.34, 0.95, -3.44], [0.3, 1.1, -3.44]], 0.008, "#4a7a3a", 5) + strokeLn(K, [[0.38, 0.74, -3.44], [0.42, 0.9, -3.44], [0.46, 1.0, -3.44]], 0.008, "#4a7a3a", 5));
  // the ceiling lamp: bulb + shade, a warm pool (#ffc878) on the hall and the rim around the head
  const lp = proj(K, [0.28, 2.3, -1.6]); if (lp) { s += `<path d="M${n(lp[0])},${n(lp[1] - 160)}L${n(lp[0])},${n(lp[1] - 30)}" stroke="${INK}" stroke-width="3"/>` + pool(lp[0], lp[1], 330, 300, "#ffc878", 0.6, "screen") + `<path d="M${n(lp[0] - 50)},${n(lp[1] - 6)}Q${n(lp[0])},${n(lp[1] - 60)} ${n(lp[0] + 50)},${n(lp[1] - 6)}Z" fill="#f4ead0" stroke="${INK}" stroke-width="2.4"/><circle cx="${n(lp[0])}" cy="${n(lp[1] + 4)}" r="14" fill="#fff4c8" stroke="${INK}" stroke-width="1.6"/>`; }
  // the door leaf, open 70 deg into the hall, hinge on the left jamb (x 0.40): its outer face to the camera
  { const hx = 0.4, a = 70 * PI / 180, ex = hx - 0.8 * cos(a), ez = -0.8 * sin(a), q = P3(K, [[hx, 0, 0], [ex, 0, ez], [ex, 2.0, ez], [hx, 2.0, 0]]);
    if (q) { s += `<path d="${pth(q)}Z" fill="${SC.door}" stroke="${INK}" stroke-width="3"/>`; const g = (u, y) => [hx + (ex - hx) * u, y, ez * u]; const pan = (u0, u1, y0, y1) => P3(K, [g(u0, y0), g(u1, y0), g(u1, y1), g(u0, y1)]);
      for (const [a0, a1, b0, b1] of [[0.12, 0.88, 0.15, 0.9], [0.12, 0.88, 1.05, 1.88]]) { const p = pan(a0, a1, b0, b1); if (p) s += `<path d="${pth(p)}Z" fill="#c9a266" stroke="#9a7a46" stroke-width="2"/>`; }
      const pe = proj(K, g(0.5, 1.55)), hd = proj(K, g(0.86, 1.0)); if (pe) s += `<circle cx="${n(pe[0])}" cy="${n(pe[1])}" r="9" fill="#e8c878" stroke="${INK}" stroke-width="2"/><circle cx="${n(pe[0])}" cy="${n(pe[1])}" r="3.4" fill="#1c1a28"/>`;
      if (hd) s += `<path d="M${n(hd[0] - 2)},${n(hd[1])}l${n(-44)},${n(4)}" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M${n(hd[0] - 2)},${n(hd[1])}l${n(-44)},${n(4)}" stroke="${SC.brass}" stroke-width="10" stroke-linecap="round"/><circle cx="${n(hd[0])}" cy="${n(hd[1])}" r="12" fill="${SC.brass}" stroke="${INK}" stroke-width="2.4"/>`; } }
  // the stairwell wall left of the jamb: wall, green dado (terrazzo speckle on the dado cap), white frame jamb + lintel
  s += wall(K, [0.52, 0.0], [2.4, 0.0], 3, "#ece8dc") + wall(K, [0.52, 0.0], [2.4, 0.0], 1.1, SC.dadoS) + wall(K, [0.52, 0.0], [2.4, 0.0], 1.16, "#f4f6ee", 1.1);
  { let sp = ""; for (let i = 0; i < 90; i++) { const x = 0.55 + 1.8 * h2(i, 1, 51), y = 0.05 + 1.0 * h2(i, 2, 51), q = sk(K, x, y, 0.001); if (q) sp += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(2 + 2.5 * h2(i, 3, 51))}"/>`; } s += `<g fill="#8aa890" opacity="0.5">${sp}</g>`; }
  S.add([0.46, 1.0, 0.01], E(0.4, 0, -0.1, 0.52, 2.12, 0.03, "#f6f6f2", "#bcc4cc", 2.4) + E(-0.52, 2.0, -0.1, 0.52, 2.12, 0.03, "#f6f6f2", "#bcc4cc", 2.4) + E(-0.52, 0, -0.1, -0.4, 2.12, 0.03, "#f6f6f2", "#bcc4cc", 2.4), -0.2);
  // the cold window light: patches (the frosted window's panes) on the wall, the jamb and across his chest/cuffs; + a soft cold pool
  s += patchZ(K, WQ, DC, 0.012, [0.4, 2.4, 0.2, 2.1], "#d4e8ff", 0.75, "normal") + patchZ(K, WQ, DC, 0.14, [-0.34, 0.34, 0.6, 1.8], "#cfe4ff", 0.4) + pool(120, 1180, 260, 360, "#cfe4ff", 0.25, "screen");
  putFigs(K, S, o.figs); s += S.out();
  const cu = o.cuff ?? 0, cq = proj(K, [0.0, 0.95, 0.1]); if (cu > 0 && cq) s += pool(cq[0], cq[1], 70, 40, "#ffffff", 0.35 * cu, "screen");
  s += pool(500, 700, 300, 420, "#ffc878", 0.2, "screen");
  return s + gradeFrame(K, "STAIR", [{ p: [0.2, 1.6, -0.3], r: 1.6, k: 0.7 }], { amt: 0.2, ...o }); }
// ================================================================ S11 COURTROOM 2004 (6 floor, 31). Finnish, plain, modern-ish wood: herringbone birch parquet (blocks 7 x 28 cm), birch slat panelling, a judges' bench on a dais with three blue high-backed chairs,
// tall windows with white blinds in the left wall (the light lands on the parquet as the blinds' slat patches), a corridor door in the back wall at x 2.2 (daylight when o.door opens),
// Nils's chair with four turned legs at (-1.3, 0, 0.6) facing +z, two tables, a gooseneck microphone, a carafe and glasses, blue folders, the gavel on its round block. o.gavel [0..1 down].
export function court(K, t, o = {}) {
  const S = bin(K), L = vnorm([0.6, 0.6, 0.2]), D = vnorm([0.8, -0.55, 0.25]), E = (a, b, c2, d2, e, f2, col, shd, w = 2) => box(K, [a, b, c2], [d2, e, f2], col, shd, L, { w }), WP = "#e6c898", WPD = "#c8a468";
  let s = `<rect width="1080" height="1920" fill="#e8dcc0"/>` + planeQ(K, -4.5, 4.5, -6, 6, 0, SC.parquet);
  s += parquet(K, -4.5, 4.5, -6, 6, { R: 8 });
  // walls: left (windows), back (birch slats), right
  s += wall(K, [-4.5, 6], [4.5, 6], 3.4, WP) + wall(K, [-4.5, -6], [-4.5, 6], 3.4, "#ece4d0") + wall(K, [4.5, -6], [4.5, 6], 3.4, "#e6dcc6") + wall(K, [-4.5, -6], [-4.5, 6], 1.0, "#d0b080") + wall(K, [4.5, -6], [4.5, 6], 1.0, "#c8a874");
  { const d = []; for (let x = -4.5; x <= 4.5; x += 0.12) d.push([[x, 0.2, 5.99], [x, 3.4, 5.99]]); s += segs3(K, d, WPD, 0.01, 0.8, 2); const e = []; for (let z = -6; z <= 6; z += 0.12) e.push([[4.49, 0.0, z], [4.49, 1.0, z]], [[-4.49, 0.0, z], [-4.49, 1.0, z]]); s += segs3(K, e, "#a88a58", 0.009, 0.6, 1.6); }
  s += wall(K, [-4.5, 5.99], [4.5, 5.99], 0.22, "#8a6a42");
  // ceiling: pale plaster with 3 birch beams across and 2 rows of recessed light panels (the room's own light); slats on the side walls above the wainscot
  s += planeQ(K, -4.5, 4.5, -6, 6, 3.4, "#f0eadb");
  for (let z = -4; z <= 4.5; z += 2.5) { const q = P3(K, [[-4.5, 3.38, z], [4.5, 3.38, z], [4.5, 3.38, z + 0.22], [-4.5, 3.38, z + 0.22]]); if (q) s += `<path d="${pth(q)}Z" fill="#c8a468" stroke="${INK}" stroke-width="1.6"/>`; for (const x of [-2.2, 2.2]) { const p = P3(K, [[x - 0.7, 3.38, z + 1.0], [x + 0.7, 3.38, z + 1.0], [x + 0.7, 3.38, z + 1.5], [x - 0.7, 3.38, z + 1.5]]); if (p) s += `<path d="${pth(p)}Z" fill="#fffbe8" stroke="${INK}" stroke-width="1.6"/>`; } }
  { const e = []; for (let z = -6; z <= 6; z += 0.12) e.push([[4.49, 1.0, z], [4.49, 3.4, z]], [[-4.49, 1.0, z], [-4.49, 3.4, z]]); s += segs3(K, e, "#d0b890", 0.008, 0.7, 1.6); }
  // windows in the left wall: blinds (slat lines), white frames; the light they let in is cast onto the parquet and the back wall
  const WINZ = [[-3, -1.4], [-0.6, 1.0], [1.8, 3.4], [4.2, 5.8]], wfn = (z0, z1) => (u, v) => [-4.49, 0.8 + 2.2 * v, z0 + (z1 - z0) * u]; let quads = [];
  for (const [z0, z1] of WINZ) { const q = P3(K, [[-4.49, 0.8, z0], [-4.49, 3.0, z0], [-4.49, 3.0, z1], [-4.49, 0.8, z1]]); if (q) { s += `<path d="${pth(q)}Z" fill="#fffaf0" stroke="${INK}" stroke-width="3"/>`; const bl = []; for (let j = 0; j < 8; j++) { const y = 0.9 + j * 0.27 + 0.02 * sin(t * 0.8 + j); bl.push([[-4.48, y, z0], [-4.48, y, z1]]); } s += segs3(K, bl, "#c8c0ac", 0.03, 1, 7) + segs3(K, [[[-4.47, 0.8, (z0 + z1) / 2], [-4.47, 3.0, (z0 + z1) / 2]]], "#fff", 0.04, 1, 6); } for (let r = 0; r < 4; r++) quads.push([[-4.49, 0.85 + 0.55 * r, z0], [-4.49, 1.1 + 0.55 * r, z0], [-4.49, 1.1 + 0.55 * r, z1], [-4.49, 0.85 + 0.55 * r, z1]]); }
  s += patchY(K, quads, D, 0, [-4.5, 4.5, -6, 6], "#fff2cc", 0.42);
  // the back-wall door (corridor), daylight when open
  const dr = ease(o.door ?? 0), DX = [2.2, 3.2]; { const dq = P3(K, [[DX[0], 0, 5.985], [DX[1], 0, 5.985], [DX[1], 2.4, 5.985], [DX[0], 2.4, 5.985]]); if (dq) { s += `<path d="${pth(dq)}Z" fill="${dr > 0 ? "#fff6dc" : "#c9a266"}" stroke="${INK}" stroke-width="3"/>`; if (dr === 0) { const kn = proj(K, [DX[0] + 0.1, 1.05, 5.97]); if (kn) s += `<circle cx="${n(kn[0])}" cy="${n(kn[1])}" r="7" fill="${SC.brass}" stroke="${INK}" stroke-width="2"/>`; } }
    if (dr > 0) { const le = [DX[1] - 0.95 * cos(dr * 1.1), 0, 5.985 - 0.95 * sin(dr * 1.1)], lq = P3(K, [[DX[1], 0, 5.985], le, [le[0], 2.4, le[2]], [DX[1], 2.4, 5.985]]); if (lq) s += `<path d="${pth(lq)}Z" fill="#c9a266" stroke="${INK}" stroke-width="3"/>`; s += beam3(K, [2.7, 1.5, 5.9], [1.2, 0, 2.6], 0.9, "#fff6dc", 0.45 * dr) + patchY(K, [[[2.2, 2.4, 6], [3.2, 2.4, 6], [3.2, 0.0, 6], [2.2, 0.0, 6]]], vnorm([-0.3, -0.5, -0.8]), 0, [-4.5, 4.5, -6, 6], "#fff6dc", 0.5 * dr); } }
  // judges' bench on the dais: slat front, a walnut-ish top; 3 blue high-backed chairs behind it
  const gv = ease(o.gavel ?? 0);
  S.add([0, 0.6, 5.9], E(-3.4, 0, 4.7, 3.4, 0.2, 6.0, "#b89868", "#7a6040", 2.4), 0.5);
  for (const x of [-1.25, 0, 1.25]) { const cz = 5.93, arch = [[x - 0.27, 0.75, cz], [x - 0.27, 1.35, cz], ...Array.from({ length: 7 }, (_, i) => { const a = PI - i / 6 * PI; return [x + 0.27 * cos(a), 1.35 + 0.27 * sin(a), cz]; }), [x + 0.27, 0.75, cz]], Q = P3(K, arch), inn = P3(K, [[x - 0.2, 0.85, cz - 0.01], [x - 0.2, 1.4, cz - 0.01], ...Array.from({ length: 7 }, (_, i) => { const a = PI - i / 6 * PI; return [x + 0.2 * cos(a), 1.4 + 0.2 * sin(a), cz - 0.01]; }), [x + 0.2, 0.85, cz - 0.01]]); S.add([x, 1.2, cz], (Q ? `<path d="${pth(Q)}Z" fill="${SC.chairB}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` : "") + (inn ? `<path d="${pth(inn)}Z" fill="#3e62ae" stroke="#1a2a58" stroke-width="1.6"/>` : "") + E(x - 0.3, 0.2, 5.5, x + 0.3, 0.7, 5.9, SC.chairB, "#1a2a58"), 0.3); }
  { let c = E(-2.0, 0.2, 4.7, 2.0, 1.14, 5.4, SC.birchT, "#b89868", 2.2) + E(-2.05, 1.14, 4.65, 2.05, 1.19, 5.45, "#9a6a3a", "#6a4624", 2.4); const sl = []; for (let x = -1.96; x <= 1.97; x += 0.14) sl.push([[x, 0.24, 4.695], [x, 1.1, 4.695]]); c += segs3(K, sl, "#a88858", 0.008, 0.9, 1.8);
    const T = 1.19;
    c += cylB(K, [-0.7, T, 5.0], 0.05, 0.14, "#d4ecf8", "#88b0c4", L) + cylB(K, [-0.7, T + 0.14, 5.0], 0.022, 0.07, "#d4ecf8", "#88b0c4", L) + cylB(K, [-0.52, T, 5.05], 0.028, 0.08, "#e4f2fa", "#98b8c8", L) + cylB(K, [-0.46, T, 4.95], 0.028, 0.08, "#e4f2fa", "#98b8c8", L);
    c += cylB(K, [0.6, T, 5.0], 0.06, 0.015, "#2a2a30", "#101014", L) + strokeLn(K, [[0.6, T + 0.015, 5.0], [0.6, T + 0.2, 5.0], [0.57, T + 0.32, 4.97], [0.5, T + 0.33, 4.93]], 0.009, INK, 9) + strokeLn(K, [[0.6, T + 0.015, 5.0], [0.6, T + 0.2, 5.0], [0.57, T + 0.32, 4.97], [0.5, T + 0.33, 4.93]], 0.005, "#8a929e", 5) + loft(K, [[0.5, T + 0.32, 4.93], [0.46, T + 0.31, 4.9]].map((p) => ringE(p, [0, 1, 0], [0, 0, 1], 0.02, 0.02, 8)), "#2a2a30", "#101014", L);
    c += E(-1.6, T, 4.85, -1.15, T + 0.018, 5.2, "#3a5a9a", "#2a4278", 2) + E(-1.57, T + 0.018, 4.88, -1.12, T + 0.034, 5.23, "#4a6ab0", "#2a4278", 2) + E(1.15, T, 4.9, 1.6, T + 0.02, 5.25, "#3a5a9a", "#2a4278", 2);
    // the gavel on its round block at (0.15, T, 5.1)
    c += cylB(K, [0.15, T, 5.1], 0.062, 0.04, SC.gavel, SC.gavelD, L); const ang = (-8 + 48 * (1 - gv)) * PI / 180, hd = [cos(ang), sin(ang), 0], e2 = [-sin(ang), cos(ang), 0], hand = vadd([0.15, T + 0.085, 5.1], hd, -0.22), hc = vadd(hand, hd, 0.22), RR = [0.012, 0.014, 0.017, 0.02];   // seen from the side: the head (9 x 5 cm) crosses the handle like a T; its flat end strikes the block
    c += loft(K, [0, 1, 2, 3].map((i) => ringE(vadd(hand, hd, 0.22 * i / 3), [0, 0, 1], e2, RR[i], RR[i], 8)), SC.gavel, SC.gavelD, L, { w: 1.4, both: true }) + loft(K, [-0.045, -0.034, 0.034, 0.045].map((x, i) => ringE(vadd(hc, e2, x), hd, [0, 0, 1], i % 3 === 0 ? 0.021 : 0.025, i % 3 === 0 ? 0.021 : 0.025, 10)), SC.gavel, SC.gavelD, L, { w: 1.4, both: true });
    for (const x of [-0.034, -0.026, 0.026, 0.034]) c += loft(K, [x - 0.004, x + 0.004].map((xx) => ringE(vadd(hc, e2, xx), hd, [0, 0, 1], 0.0265, 0.0265, 10)), SC.band, "#2a160e", L, { w: 1.2, both: true });
    { const q = proj(K, hc); if (q) logProp({ id: "gavel", at: [q[0], q[1]], base: [q[0], q[1]], free: "struck by the judge's hand", state: gv > 0.9 ? "DOWN" : "UP" }); }
    S.add([0, T, 5.0], c, -0.2); }
  // Nils's chair (-1.3, 0, 0.6), four turned legs with contact shadows; two tables with folders
  { let c = ""; const legs = [[-1.52, 0.38], [-1.08, 0.38], [-1.52, 0.82], [-1.08, 0.82]]; for (const [x, z] of legs) c += floorShadow(K, [x + 0.03, 0, z + 0.02], 0.05, 0.045, 0.28) + loft(K, [0, 0.1, 0.2, 0.3, 0.44].map((y, i) => ringE([x, y, z], [1, 0, 0], [0, 0, 1], [0.016, 0.024, 0.016, 0.021, 0.017][i], [0.016, 0.024, 0.016, 0.021, 0.017][i], 8)), "#b89868", "#7a6040", L, { w: 1.4 });
    c += E(-1.57, 0.44, 0.33, -1.03, 0.48, 0.87, "#a88858", "#6a5238", 2) + E(-1.55, 0.48, 0.82, -1.05, 1.0, 0.86, "#b89868", "#7a6040", 2); for (const x of [-1.5, -1.3, -1.1]) c += E(x - 0.015, 0.48, 0.83, x + 0.015, 0.98, 0.85, "#8a6a42", "#5a4028", 1.4); S.add([-1.3, 0.3, 0.6], c);
    for (const [x0, x1, z0, z1, f] of [[0.9, 2.4, 1.6, 2.3, 1], [-3.0, -1.6, 2.6, 3.3, 0]]) { let tb = E(x0, 0.7, z0, x1, 0.74, z1, SC.birchT, "#b89868", 2); for (const [x, z] of [[x0 + 0.05, z0 + 0.05], [x1 - 0.05, z0 + 0.05], [x0 + 0.05, z1 - 0.05], [x1 - 0.05, z1 - 0.05]]) tb += E(x - 0.025, 0, z - 0.025, x + 0.025, 0.7, z + 0.025, "#8a6a42", "#5a4028", 1.6); tb += E(x0 + 0.2, 0.74, z0 + 0.15, x0 + 0.6, 0.76, z0 + 0.5, "#3a5a9a", "#2a4278", 1.6) + (f ? cylB(K, [x1 - 0.3, 0.74, z0 + 0.3], 0.03, 0.09, "#d4ecf8", "#88b0c4", L) : ""); S.add([(x0 + x1) / 2, 0.4, (z0 + z1) / 2], tb); } }
  s += floorShadow(K, [0, 0, 4.6], 3.4, 0.2, 0.25) + floorShadow(K, [0.4, 0, 4.7], 2.4, 0.12, 0.2);
  putFigs(K, S, o.figs); s += S.out() + beam3(K, [-4.4, 2.6, 1.0], [-1.0, 0.0, 1.2], 1.4, "#fff6dc", 0.1) + motes(K, t, [-1, 1.4, 1], [3, 1.4, 4], 28, 6600, "#fff6dc"); return s + gradeFrame(K, "COURT", [{ p: [-1.2, 0.5, 2.0], r: 5, k: 0.7 }], { amt: 0.14, ...o }); }
// the binocular mask (33): two circles r 520 at (360,1040) and (720,1040), a 36 px eyecup ring along the union edge, the barrel inside #2c3e54 -> #3a5068 upward
export function binoMask(inner) {
  const id = uid("bm"), m1 = uid("bk"), m2 = uid("bk"), gr = uid("bg"), C = [[360, 1040], [720, 1040]];
  return `<defs><clipPath id="${id}"><circle cx="360" cy="1040" r="520"/><circle cx="720" cy="1040" r="520"/></clipPath><linearGradient id="${gr}" x1="0" y1="1920" x2="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2c3e54"/><stop offset="1" stop-color="#3a5068"/></linearGradient>`
    + C.map((c, i) => `<mask id="${i ? m2 : m1}"><rect width="1080" height="1920" fill="#fff"/><circle cx="${C[1 - i][0]}" cy="${C[1 - i][1]}" r="520" fill="#000"/></mask>`).join("") + `</defs><rect width="1080" height="1920" fill="url(#${gr})"/><g clip-path="url(#${id})">${inner}</g>`
    + C.map((c, i) => `<g mask="url(#${i ? m2 : m1})"><circle cx="${c[0]}" cy="${c[1]}" r="520" fill="none" stroke="#1a2230" stroke-width="36"/></g>`).join("") + C.map((c) => `<path d="M${c[0] - 360},${c[1] - 250}A420,420 0 0 1 ${c[0] - 120},${c[1] - 400}" stroke="#fff" stroke-width="6" fill="none" opacity="0.1" stroke-linecap="round"/>`).join(""); }
// ---- a prop shown alone on a neutral ground (props sheet): kind = "tent-<STATE>" | "bike-A|B" | "shoes-<STATE>" | "binoc" | "gavel" | "labshoes"
export function propView(K, t, kind, o = {}) {
  const S = bin(K), Pl = pal("MORNING"), L = vnorm([-0.4, 0.8, -0.4]); let s = `<rect width="1080" height="1920" fill="#d8d0bc"/>` + planeQ(K, -6, 6, -6, 6, 0, "#a8b890");
  if (kind.startsWith("tent")) { const st = kind.split("-")[1]; s += tent(K, t, { light: "MORNING", state: st === "FLAT" ? "FLAT" : st === "LAMPLIT" ? "LAMPLIT" : "STANDING", u: st === "COLLAPSE" ? o.u : null, amp: st === "SHAKE" ? 1 : 0, bulge: st === "BULGE" ? { p: 1 } : null, slit: st === "SLIT" ? 0.35 : null, ...o }).svg; }
  else if (kind.startsWith("bike")) bike(K, t, Pl, S, 0, kind.split("-")[1], o.key ?? "in", L);
  else if (kind.startsWith("shoes")) { shoe(K, Pl, S, [-0.14, 0, -0.06], kind.split("-")[1], L, {}); shoe(K, Pl, S, [-0.12, 0, 0.14], kind.split("-")[1], L, { yaw: 0.1, tilt: -0.35 }); }
  else if (kind === "binoc") S.add([0, 0.1, 0], [-0.07, 0.07].map((z) => loft(K, [-0.1, 0.1].map((x) => ringE([x, 0.07, z], [0, 1, 0], [0, 0, 1], 0.04, 0.04, 10)), SC.bino, "#0e0e12", L) + loft(K, [0.1, 0.12].map((x) => ringE([x, 0.07, z], [0, 1, 0], [0, 0, 1], 0.05, 0.05, 10)), SC.chrome, SC.chromeD, L)).join("") + box(K, [-0.05, 0.05, -0.07], [0.05, 0.1, 0.07], SC.bino, "#0e0e12", L) + tube3(K, [[-0.1, 0.07, -0.07], [-0.1, -0.0, 0], [-0.1, 0.07, 0.07]], 0.015, SC.strap, 1, 5));
  else if (kind === "gavel") S.add([0, 0.05, 0], cylB(K, [0, 0, 0], 0.09, 0.04, SC.gavel, SC.gavelD, L) + loft(K, [-0.1, 0.1].map((x) => ringE([x, 0.1, 0], [0, 0, 1], [0, 1, 0], 0.03, 0.03, 8)), SC.gavel, SC.gavelD, L) + loft(K, [[0.0, 0.12], [0, 0.12]].map(([a], i) => ringE([0, 0.1, 0.0], [1, 0, 0], [0, 0, 1], 0.03, 0.03, 8)).slice(0, 1).concat([ringE([0.0, 0.1, 0.0], [1, 0, 0], [0, 0, 1], 0.03, 0.03, 8)]), SC.gavel, SC.gavelD, L));
  else if (kind === "labshoes") { shoe(K, Pl, S, [-0.14, 0, -0.06], "EVIDENCE", L, {}); shoe(K, Pl, S, [-0.12, 0, 0.14], "EVIDENCE", L, { yaw: 0.1, tilt: -0.35 }); }
  return s + S.out(); }

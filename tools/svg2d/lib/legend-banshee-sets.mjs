// Legend channel, The Banshee (Irish folklore): the SETS, PROPS and LIGHT (prefix BS). Typed from
// storyboards/series/legend/banshee/DESIGN-SETS.md; pattern of lib/legend-tiktik-sets.mjs (MOODS + mood(threat), sky, room() -> layers).
// World: metres, X right, Y up, Z into the picture. Camera c = {x, y, z, yaw?, f, h0}: yaw in degrees about Y (0 = looking +Z, +90 = looking +X, at
// the window wall); P-compatible: PC(c, X, Y, Z) -> {x, y, s (px per metre at that depth), d (depth)}. With yaw 0 it IS legend.mjs P().
// Sprites (hearth, dresser, cross, candle ...) are drawn in LOCAL CENTIMETRES (+y down) and laid onto a wall plane with the affine of the plane.
// Every wobble, flicker and flake is seeded (hash) or a function of t: same t gives the same frame.
//
// ============================== USAGE ==============================
// CALL ORDER PER FRAME: resetIds(); lightState(name) (or mood(threat | "day" | "morn")) FIRST; defs() once inside the <svg>; then a scene
//   r = room(cam, t, { ...lightState("night-calm"), open: 0.12, ... }) | exterior(cam, t, st) | stile(cam, t, st) | street(cam, t, st)
//   DRAW ORDER (room):  r.outside -> [the BANSHEE layer: she is outside, behind the glass] -> r.back (walls with the window HOLE, reveals, the
//                       glass + 0.12 reflection band + fire reflection + sash frame, furniture) -> [PEOPLE: Nora, Granny, hands, props]
//                       -> r.front (what covers people: chair back blanket drape, falling dust, fog streaks) -> r.light (multiply shade +
//                       screen pools) -> grade() -> vignette().
//   r.window = { glass: [4 screen pts: the CLEAR LOWER PANE, TL TR BR BL], glassPx: {cx, cy, w, h}, sash: [4 pts], clip: svg path d of the aperture,
//   crack: [4 pts] | null (the gap between sash and frame), face: {x, y, h} (screen centre + height of a 38 cm face pressed on the lower pane), at: (u, v) -> screen
//   point on the lower pane (u 0..1 left->right as seen from inside, v 0..1 bottom->top), s: px per metre at the glass }.
//   r.slots = named screen points for people: tongs, chair, bed, sill, comb (sill comb spot), nora.
// mood(threat = 0)         threat -1 warm .. 0 calm night .. 1 threat (MOODS table); mood("day") = DAY table (stile), mood("morn") = MORN table; returns M.
// lightState(name, over)   "night-calm" | "night-threat" | "relief" | "silence" | "morning" | "day" : sets the mood, returns the room() params
//                          { fire, gutter, candle, rim, sun, ... } to spread: room(c, t, { ...lightState("silence"), open: 0.3 }).
// defs() gradients + masks + filters (after mood()). grade(), vignette(), resetIds(). sky(c, t, o) the exterior sky: o { moon:[x,y,r] px, horizon px, stars }.
// ---- SET 1 room(c, t, st): THE COTTAGE, one room (box x -2.6..2.6, Z 0..4.8, floor Y 0, beams at Y 2.3). st (defaults):
//   fire 1 (0..1 turf fire strength), gutter 0 (0..1 flames low and unsteady), candle 1 (0..1; 0 = out), smoke 0 (0..1 smoke curl of a blown-out candle),
//   lean 0 (-1..1 candle flame leans to the window gap, + = toward +X), open 0 (0 shut, 0.12 = 10 cm crack, 0.3 = the 19 cm tongs gap, 1 = wide),
//   latch 0 (0..1 the iron latch lifts by itself), fog 0 (0..1 her breath on the glass), streaks 0 (0..1 wet finger streaks), rim (cold rim on the window; default
//   max(0, threat)), rattle 0 (0..1 cups on the dresser), swing 0 (0..1 Saint Brigid's cross swings), rock 0 (rocking-chair angle in degrees, + = tips forward),
//   empty false (shot 38: shawl + red scarf on the seat; the chair itself is always drawn), shawl true, sun 0 (0..1 morning shaft from the window across the chair),
//   dust 0 (0..1 motes in the shaft), moon [x, y, r] cm in window-local (default behind the face), faraway 0 (0..1 the pale far shape in the field, shot 26),
//   far [x, y] cm in glass-local, mistW 1 (mist in the window view), shade (override of the night multiply 0..1), base true (draw the dark base in `outside`).
//   WORLD: ROOM, HEARTH, CHAIR, DRESSER, BED, WIN (glass X 3.0, Z 3.575..4.025, Y 1.00..1.55, sill 0.97, wall X 2.6), SILL, CANDLE, TONGS, CROSS, RUG, STOOL, BUCKET.
//   CAM: CAM.window (frame 0, SET 2) CAM.wide CAM.hearth CAM.chair CAM.bed CAM.dresser; frame0Cam(u): the 6 % push-in over 2.4 s (u 0..1 of the push, ease inOut).
// ---- SET 2 = room(frame0Cam(u), t, { ...lightState("night-calm"), fog: 0.1, shade: 0.5 }): glass lower pane centre (700, 800), pane 604 px high, Nora's head slot r.slots.nora (x ~300, y ~1600), foot board top y ~1720.
// ---- SET 3 exterior(c, t, st): st = { mist 1, passes 0..3 (the pale shape glides past each of the 3 windows), glow 1 (lit window), moon [x,y,r] px, figure bool (shot 3 slot),
//   fig 0..1 (the figure at window 3) }. Cameras CAM.ext (wide, shot 13), CAM.extWin (shot 3 on the lit window). Returns { back, light, front, windows: [{x,y,w,h,s}], figure: {x, y, s} (feet) }.
// ---- SET 4 stile(c, t, st): DAY table (call mood("day")). st = { view: "wide" | "comb" | "stream" | "empty", comb 0..1 (the moss + wet hair slot, the comb itself is the people lib's) }.
//   CAM.stile, CAM.comb (shot 6), CAM.stream (shot 8), CAM.stileEmpty (shot 9). Returns { back, front, light, slots }.
// ---- SET 5 street(c, t, st): modern street at night after rain: st = { shoes 0..1 (walk), stop 0..1 (stopped), hair 0..1 (white hair in the puddle), far 0..1 (pale shape slot) }.
//   CAM.street (POV low). Returns { back, front, light, slots: { comb, far, puddle } }.
// ---- PROPS prop(kind, x, y, k, st, t): local cm, +y down; kinds and ORIGIN:
//   "hearth" 150 x 240 cm wall elevation, origin floor centre. st { fire, gutter }     "dresser" 130 x 190, origin floor centre. st { rattle }
//   "cross"  Saint Brigid's cross 24 cm, origin = the nail. st { swing deg }            "candle" jar + candle 12 cm, origin bottom centre. st { lit, lean, smoke }
//   "kettle" black kettle 28 cm on a chain, origin the hook (top). st { fire (glint) }  "plate" blue-and-white plate 24 cm, origin centre. "cup" 7 cm, origin the hook.
//   "scarf"  half-done red scarf with two needles, origin centre.                       "shoes" two trainers, origin centre between them. st { step 0..1 }
//   3D props (world, any camera): WORLD.chair(c, t, st), WORLD.bed, WORLD.stool, WORLD.bucket, WORLD.rug: functions returning svg.
import { W, H, INK, P, n, ns, mix, lerp, clamp, ease, tr, hash } from "./legend.mjs";

// ---------------------------------------------------------------- world coordinates (metres)
export const ROOM = { x0: -2.6, x1: 2.6, z0: 0, z1: 4.8, ceil: 2.4, beam: 2.3, eaves: 2.05 };
export const HEARTH = { x0: -2.4, x1: -0.9, open: { w: 1.1, h: 0.9, y0: 0.12 }, Z: 4.8, tongs: { X: -1.0, Y: 0, Z: 4.5 }, slab: { x0: -2.5, x1: -0.8, z0: 4.25, z1: 4.8, y: 0.1 } };
export const CHAIR = { X: -1.2, Z: 3.6, turn: 30, seat: 0.42, arms: 0.64, back: 1.08 };
export const DRESSER = { x0: -0.55, x1: 0.75, Z: 4.8, h: 1.9 };
export const BED = { x0: 1.2, x1: 2.6, z0: 3.0, z1: 4.6, mat: 0.55, side: 0.78 };
export const WIN = { wall: 2.6, glassX: 3.0, zc: 3.8, w: 0.45, h: 0.55, y0: 1.0, lowH: 0.38, sill: 0.97, frame: 0.03, eaves: 2.05, zHinge: 4.055, zFree: 3.545 };
export const SILL = { Y: 0.97, X0: 2.6, X1: 3.0 };
export const CANDLE = { X: 2.76, Y: 0.97, Z: 3.97 };
export const TONGS = HEARTH.tongs;
export const CROSS = { X: 0.1, Y: 2.2, Z: 4.8 };
export const RUG = { X: 0.8, Z: 2.5, rx: 0.7, rz: 0.42 };
export const STOOL = { X: -2.15, Z: 3.3, h: 0.3 };
export const BUCKET = { X: -0.15, Z: 4.4, h: 0.28 };
export const WIN_CM = { w: 45, h: 55, lowH: 38 };

// ---------------------------------------------------------------- cameras
export const CAM = {
  window: { x: -0.8, y: 1.1, z: 3.9, yaw: 90, f: 6040, h0: 943 },    // SET 2 frame 0: low, long lens from beside the chair (chair behind the lens): glass 0.68 m wide frame, face centre (700, 800), Nora's head y ~1590, the foot board top y ~1720
  wide: { x: 0.0, y: 1.3, z: 0.1, yaw: 0, f: 1050, h0: 1000 },
  hearth: { x: 0.6, y: 1.2, z: 1.2, yaw: -30, f: 1500, h0: 1000 },
  chair: { x: 0.5, y: 1.1, z: 1.8, yaw: -28, f: 2300, h0: 1050 },
  bed: { x: -0.2, y: 1.2, z: 2.6, yaw: 68, f: 2300, h0: 880 },
  dresser: { x: 0.1, y: 1.2, z: 1.6, yaw: 0, f: 1700, h0: 1000 },
  ext: { x: 0, y: 1.4, z: -2, yaw: 0, f: 1250, h0: 1020 },
  extWin: { x: 0.9, y: 1.2, z: 5.4, yaw: 0, f: 1500, h0: 950 },
  stile: { x: 0, y: 1.2, z: 0, yaw: 0, f: 1300, h0: 1100 },
  comb: { x: 0.2, y: 0.55, z: 0.6, yaw: 0, f: 2600, h0: 1250 },
  stream: { x: 0.3, y: 1.1, z: 6.2, yaw: 0, f: 1300, h0: 1000 },
  stileEmpty: { x: 0.2, y: 1.15, z: 0, yaw: 0, f: 1700, h0: 1180 },
  street: { x: 0, y: 0.5, z: 0, yaw: 0, f: 1500, h0: 1030 },
};
export const frame0Cam = (u = 0) => ({ ...CAM.window, f: CAM.window.f * (1 + 0.06 * ease(u)) });

// ---------------------------------------------------------------- projection with yaw and a near clip
const NEAR = 0.18;
const toCam = (c, X, Y, Z) => { const a = (c.yaw || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), dx = X - c.x, dz = Z - c.z; return [dx * ca - dz * sa, Y, dx * sa + dz * ca]; };
const proj = (c, q) => { const s = (c.f || 1300) / q[2]; return { x: W / 2 + q[0] * s, y: c.h0 + (c.y - q[1]) * s, s, d: q[2] };};
export function PC(c, X, Y, Z) { if (!c.yaw) return P(c, X, Y, Z); const q = toCam(c, X, Y, Z); q[2] = Math.max(NEAR, q[2]); return proj(c, q); }
// a world polygon -> screen points, clipped at the near plane
function sp(c, p3) {
  const q = p3.map((p) => toCam(c, p[0], p[1], p[2])), out = [];
  for (let i = 0; i < q.length; i++) {
    const a = q[i], b = q[(i + 1) % q.length], ia = a[2] >= NEAR, ib = b[2] >= NEAR;
    if (ia) out.push(a);
    if (ia !== ib) { const u = (NEAR - a[2]) / (b[2] - a[2]); out.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u), NEAR]); }
  }
  return out.map((p) => proj(c, p));
}
const depthOf = (c, X, Y, Z) => toCam(c, X, Y, Z)[2];

// ---------------------------------------------------------------- small helpers
const pt = (p) => `${n(p.x)},${n(p.y)}`;
const pts = (a) => a.map(pt).join(" ");
const lineD = (a, close = false) => a.length ? "M" + a.map(pt).join(" L") + (close ? " Z" : "") : "";
const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const sk = (w = 3) => `stroke="${INK}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-linecap="round"`;
const scr = `style="mix-blend-mode:screen"`;
const blob = (a) => { const m = a.map((p, i) => { const q = a[(i + 1) % a.length]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; }); return `M${pt(m[m.length - 1])} ` + a.map((p, i) => `Q${pt(p)} ${pt(m[i])}`).join(" ") + " Z"; };
const quadPt = (q, u, v) => { const a = { x: lerp(q[0].x, q[1].x, u), y: lerp(q[0].y, q[1].y, u) }, b = { x: lerp(q[3].x, q[2].x, u), y: lerp(q[3].y, q[2].y, u) }; return { x: lerp(a.x, b.x, v), y: lerp(a.y, b.y, v) }; };
const sub = (q, u0, u1, v0, v1) => [quadPt(q, u0, v0), quadPt(q, u1, v0), quadPt(q, u1, v1), quadPt(q, u0, v1)];
// hand wobble on long screen edges (seeded): an edge longer than 110 px gets a mid point pushed sideways
function wob(a, seed, amp = 1.6) {
  const out = [];
  a.forEach((p, i) => {
    out.push(p);
    const q = a[(i + 1) % a.length], L = Math.hypot(q.x - p.x, q.y - p.y);
    if (L < 110) return;
    const k = Math.floor(L / 90);
    for (let j = 1; j <= k; j++) { const u = j / (k + 1), nx = -(q.y - p.y) / L, ny = (q.x - p.x) / L, o = jit(seed * 131 + i * 17 + j, amp); out.push({ x: lerp(p.x, q.x, u) + nx * o, y: lerp(p.y, q.y, u) + ny * o, s: p.s }); }
  });
  return out;
}
let UID = 0;
export function resetIds() { UID = 0; }
// a filled, inked world polygon (3 px ink, seeded wobble on long edges); returns "" if fully behind the camera
const shape = (c, p3, fill, seed = 1, sw = 3, extra = "") => { const a = sp(c, p3); return a.length < 3 ? "" : `<path d="${lineD(wob(a, seed), true)}" fill="${fill}" ${sk(sw)} ${extra}/>`; };
const flat = (c, p3, fill, extra = "") => { const a = sp(c, p3); return a.length < 3 ? "" : `<polygon points="${pts(a)}" fill="${fill}" ${extra}/>`; };
// a round pole between two world points (ink edge, fill)
function rod(c, a, b, rad, fill, sw = 3) {
  const da = depthOf(c, ...a), db = depthOf(c, ...b);   // clip the segment at the near plane
  if (da < NEAR && db < NEAR) return "";
  if (da < NEAR) a = [lerp(a[0], b[0], (NEAR - da) / (db - da)), lerp(a[1], b[1], (NEAR - da) / (db - da)), lerp(a[2], b[2], (NEAR - da) / (db - da))];
  else if (db < NEAR) b = [lerp(b[0], a[0], (NEAR - db) / (da - db)), lerp(b[1], a[1], (NEAR - db) / (da - db)), lerp(b[2], a[2], (NEAR - db) / (da - db))];
  const A = PC(c, ...a), B = PC(c, ...b), dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, ra = Math.max(1.2, rad * A.s), rb = Math.max(1.2, rad * B.s);
  return `<path d="M${n(A.x + nx * ra)},${n(A.y + ny * ra)} L${n(B.x + nx * rb)},${n(B.y + ny * rb)} L${n(B.x - nx * rb)},${n(B.y - ny * rb)} L${n(A.x - nx * ra)},${n(A.y - ny * ra)} Z" fill="${fill}" ${sk(sw)}/>`;
}
// an axis-aligned box: draws the faces the camera sees. cols { front (-Z face), top, side (+-X faces), back }
function box(c, x0, x1, y0, y1, z0, z1, cols, seed = 1, sw = 3) {
  let s = "";
  const f = (p3, col, sd) => shape(c, p3, col, seed * 10 + sd, sw);
  const cx = c.x, cz = c.z;
  if (cx < x0) s += f([[x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [x0, y0, z0]], cols.side || cols.front, 1);
  if (cx > x1) s += f([[x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [x1, y0, z0]], cols.side || cols.front, 2);
  if (cz < z0) s += f([[x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [x0, y0, z0]], cols.front, 3);
  if (cz > z1) s += f([[x0, y1, z1], [x1, y1, z1], [x1, y0, z1], [x0, y0, z1]], cols.back || cols.front, 5);
  if (c.y > y1) s += f([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], cols.top || cols.front, 4);
  return s;
}
// a sprite (local cm, +y down) laid on a plane: origin o [X,Y,Z], u = world horizontal unit vector of local +x; f(k) -> svg, k = px per cm
function sprite(c, o, u, f) {
  if (depthOf(c, ...o) < 0.5) return "";   // behind or against the lens: skip (a sprite there would explode)
  const A = PC(c, ...o), B = PC(c, o[0] + u[0] * 0.1, o[1], o[2] + u[2] * 0.1), C = PC(c, o[0], o[1] - 0.1, o[2]);
  const a = (B.x - A.x) / 10, b = (B.y - A.y) / 10, cc = (C.x - A.x) / 10, d = (C.y - A.y) / 10, k = Math.sqrt(Math.abs(a * d - b * cc));
  return `<g transform="matrix(${ns(a)} ${ns(b)} ${ns(cc)} ${ns(d)} ${n(A.x)} ${n(A.y)})">${f(Math.max(0.05, k))}</g>`;
}
const lw = (k, px = 3) => ns(Math.min(px, Math.max(1.3, k * 1.2)) / k);     // ink width in local cm: 3 px at k >= 2.5

// ---------------------------------------------------------------- colour: one MOODS table, threat -1 (warm) .. 0 (calm night) .. 1 (threat)
const MOODS = {
  sky0: ["#2a1a4a", "#0b0a2a", "#04081a"], sky1: ["#6a2f7a", "#22205e", "#0c1a40"], sky2: ["#c0507a", "#4a3a8e", "#183a62"], sky3: ["#ff8a5a", "#8a4a9a", "#2a5a78"], sky4: ["#ffc070", "#c0688a", "#4a8a90"],
  moon: ["#fff0c8", "#fff4dc", "#e8fff8"], whitewash: ["#ffe0b0", "#b8a0c8", "#5a6a90"], whitewashS: ["#d09a70", "#6a5a8a", "#2a3560"],
  stone: ["#c08a6a", "#6a5a7a", "#34405a"], stoneS: ["#8a5a4a", "#3a3050", "#1a2238"], thatch: ["#e0a050", "#8a5a5a", "#3a4a50"], thatchS: ["#9a6030", "#4a3040", "#1a2630"],
  wood: ["#b0603a", "#6a3a3a", "#3a2a3a"], fire: ["#ffb040", "#ff9a30", "#ff6a2a"], rim: ["#ffd8b0", "#8ac8ff", "#b0fff0"], grass: ["#6ab05a", "#1f3a5a", "#10303a"], mist: ["#ffffff", "#a8a0d0", "#c8f0e8"],
};
const MIST_A = [0, 0.25, 0.35];
const DAY = { sky0: "#c8d8d0", sky1: "#d4dcd0", sky2: "#e0e2d0", sky3: "#e8e4d0", sky4: "#f0e8d0", moon: "#ffffff", whitewash: "#e8e6dc", whitewashS: "#b0aaa0", stone: "#a8a8a0", stoneS: "#6a6a70", thatch: "#b0a070", thatchS: "#706040", wood: "#8a6a4a", fire: "#ffb040", rim: "#ffffff", grass: "#5aa04a", grassS: "#2f6a3a", mist: "#ffffff", mistA: 0.45, shadow: "#8a8a98" };
const MORN = { sky0: "#ffe0a8", sky1: "#ffe4b0", sky2: "#ffe8bc", sky3: "#fff0d0", sky4: "#fff6e0", moon: "#ffffff", whitewash: "#fff0d8", whitewashS: "#a07a8a", stone: "#d0b8a0", stoneS: "#a07a8a", thatch: "#e0b070", thatchS: "#a07a60", wood: "#b07a50", fire: "#ffb040", rim: "#ffe0a0", grass: "#8ab060", grassS: "#5a8a50", mist: "#fff0d0", mistA: 0.2, shadow: "#a07a8a", sun: "#ffe0a0" };
export const M = {};
let TH = 0, MODE = "night";
export function mood(arg = 0) {
  if (arg === "day" || arg === "morn") {
    MODE = arg; TH = 0; const T = arg === "day" ? DAY : MORN;
    for (const k in MOODS) M[k] = T[k];
    M.mistA = T.mistA; M.grassS = T.grassS; M.shadow = T.shadow; M.sun = T.sun || "#ffe0a0";
  } else {
    MODE = "night"; TH = Math.max(-1, Math.min(1, arg));
    for (const k in MOODS) { const m = MOODS[k]; M[k] = TH < 0 ? mix(m[1], m[0], -TH) : mix(m[1], m[2], TH); }
    M.mistA = TH < 0 ? lerp(MIST_A[1], MIST_A[0], -TH) : lerp(MIST_A[1], MIST_A[2], TH);
    M.grassS = mix(M.grass, INK, 0.45); M.shadow = mix(M.whitewashS, INK, 0.4); M.sun = "#ffe0a0";
  }
  // derived (mixes of table colours only)
  M.dark = mix(M.stoneS, INK, 0.55); M.flag = mix(M.stone, M.stoneS, 0.35); M.flagS = mix(M.stoneS, INK, 0.2); M.cream = "#f0e8d8";
  M.plateB = "#3a6aa8"; M.plateW = mix("#f4f4f4", M.whitewash, 0.35); M.rush = mix(M.thatch, "#d8c070", 0.5); M.rushS = mix(M.thatchS, M.rush, 0.3);
  M.iron = mix("#2a2a34", M.stoneS, 0.2); M.woodS = mix(M.wood, INK, 0.38); M.woodL = mix(M.wood, "#ffffff", 0.18); M.glassC = mix(M.sky2, "#ffffff", 0.2);
  M.ember = mix(M.fire, "#ff3a10", 0.5);
  return M;
}
mood(0);
export const isNight = () => MODE === "night";
export const threat = () => TH;
// room() params per light state (shot refs in DESIGN-SETS.md)
export const LIGHT_STATES = {
  "night-calm": { threat: 0, p: { fire: 1, gutter: 0, candle: 1, rim: 0, sun: 0, shade: 0.16 } },
  "night-threat": { threat: 0.8, p: { fire: 0.7, gutter: 0.8, candle: 0, rim: 1, sun: 0, shade: 0.25 } },
  "relief": { threat: 0.2, p: { fire: 1, gutter: 0, candle: 0, rim: 0.15, sun: 0, shade: 0.2 } },
  "silence": { threat: 1, p: { fire: 0.3, gutter: 0.3, candle: 0, rim: 1, sun: 0, shade: 0 } },
  "morning": { threat: "morn", p: { fire: 0.12, gutter: 0, candle: 0, rim: 0, sun: 1, dust: 1, empty: true } },
  "day": { threat: "day", p: { fire: 0, sun: 0 } },
};
export function lightState(name, over = {}) { const s = LIGHT_STATES[name]; mood(s.threat); return { ...s.p, ...over }; }
export function defs() {
  const sky = [M.sky0, M.sky1, M.sky2, M.sky3, M.sky4];
  return `<defs>
  <radialGradient id="bsPool"><stop offset="0" stop-color="${M.fire}" stop-opacity="1"/><stop offset="0.45" stop-color="${M.fire}" stop-opacity="0.42"/><stop offset="1" stop-color="${M.fire}" stop-opacity="0"/></radialGradient>
  <radialGradient id="bsGlow"><stop offset="0" stop-color="#fff0b8" stop-opacity="0.9"/><stop offset="0.3" stop-color="${M.fire}" stop-opacity="0.4"/><stop offset="1" stop-color="${M.fire}" stop-opacity="0"/></radialGradient>
  <radialGradient id="bsCold"><stop offset="0" stop-color="${M.rim}" stop-opacity="0.55"/><stop offset="1" stop-color="${M.rim}" stop-opacity="0"/></radialGradient>
  <radialGradient id="bsMoonG"><stop offset="0" stop-color="${M.moon}" stop-opacity="0.5"/><stop offset="1" stop-color="${M.moon}" stop-opacity="0"/></radialGradient>
  <radialGradient id="bsHole"><stop offset="0" stop-color="#000" stop-opacity="1"/><stop offset="0.5" stop-color="#000" stop-opacity="0.6"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <radialGradient id="bsVig" cx="0.5" cy="0.5" r="0.8"><stop offset="0.55" stop-color="#05030f" stop-opacity="0"/><stop offset="1" stop-color="#05030f" stop-opacity="0.3"/></radialGradient>
  <linearGradient id="bsSky" x1="0" y1="0" x2="0" y2="1">${sky.map((c, i) => `<stop offset="${[0, 0.3, 0.55, 0.78, 1][i]}" stop-color="${c}"/>`).join("")}</linearGradient>
  <linearGradient id="bsMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M.mist}" stop-opacity="0"/><stop offset="0.5" stop-color="${M.mist}" stop-opacity="1"/><stop offset="1" stop-color="${M.mist}" stop-opacity="0"/></linearGradient>
  <radialGradient id="bsFog"><stop offset="0" stop-color="#ffffff" stop-opacity="0.9"/><stop offset="0.6" stop-color="#f0f4ff" stop-opacity="0.45"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
  <radialGradient id="bsMistR"><stop offset="0" stop-color="${M.mist}" stop-opacity="0.95"/><stop offset="0.55" stop-color="${M.mist}" stop-opacity="0.5"/><stop offset="1" stop-color="${M.mist}" stop-opacity="0"/></radialGradient>
  <radialGradient id="bsSodium"><stop offset="0" stop-color="#ffb060" stop-opacity="0.95"/><stop offset="0.4" stop-color="#ffb060" stop-opacity="0.45"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></radialGradient>
  <filter id="bsBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter>
  <filter id="bsBlur2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter>
</defs>`;
}
export function grade() {
  if (TH > 0.02) return `<rect width="${W}" height="${H}" fill="${mix("#ffffff", "#c4e0f4", TH)}" style="mix-blend-mode:multiply"/>`;
  if (TH < -0.02) return `<rect width="${W}" height="${H}" fill="#ff7a1a" opacity="${n(-TH * 0.2)}" style="mix-blend-mode:screen"/>`;
  return "";
}
export const vignette = () => `<rect width="${W}" height="${H}" fill="url(#bsVig)"/>`;

// ================================================================ PROPS (local cm, +y down; origins in the usage header)
const ink = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
// stone courses in a local rectangle (clipped by the caller): rows of 18-22 cm, blocks of 24-44 cm, seeded
function stoneCourses(x0, x1, y0, y1, seed, w) {
  let s = "", row = 0;
  for (let y = y0; y < y1; y += 20 + jit(seed + row, 3), row++) {
    const h = 20 + jit(seed + row, 3); let x = x0 - hash(seed + row * 7) * 30, i = 0;
    while (x < x1) {
      const bw = 26 + hash(seed + row * 31 + i) * 18, tone = hash(seed + row * 13 + i * 5);
      s += `<rect x="${n(x)}" y="${n(y)}" width="${n(bw)}" height="${n(h)}" rx="3" fill="${tone < 0.35 ? M.stoneS : tone < 0.5 ? mix(M.stone, "#ffffff", 0.08) : M.stone}" opacity="${tone < 0.35 ? 0.55 : 0.9}" stroke="${mix(M.stoneS, INK, 0.5)}" stroke-width="${w * 0.55}"/>`;
      x += bw; i++;
    }
  }
  return s;
}
// plate (blue and white), origin centre, 24 cm
const plateSvg = (k, d = 24) => { const r = d / 2, w = lw(k);
  let s = `<circle r="${r}" fill="${M.plateW}" ${ink(w)}/><circle r="${r * 0.82}" fill="none" stroke="${M.plateB}" stroke-width="${r * 0.12}"/><circle r="${r * 0.52}" fill="none" stroke="${M.plateB}" stroke-width="${r * 0.05}"/>`;
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.57; s += `<ellipse cx="${n(Math.cos(a) * r * 0.3)}" cy="${n(Math.sin(a) * r * 0.3)}" rx="${n(r * 0.1)}" ry="${n(r * 0.17)}" fill="${M.plateB}" transform="rotate(${n(i * 72)} ${n(Math.cos(a) * r * 0.3)} ${n(Math.sin(a) * r * 0.3)})"/>`; }
  return s + `<circle r="${r * 0.08}" fill="${M.plateB}"/><path d="M${-r * 0.6},${-r * 0.62} Q${-r * 0.2},${-r * 0.9} ${r * 0.3},${-r * 0.78}" stroke="#ffffff" stroke-width="${r * 0.07}" fill="none" stroke-linecap="round" opacity="0.7"/>`; };
// cup on a hook, origin the hook (top); 7 cm
const cupSvg = (k) => { const w = lw(k);
  return `<path d="M0,-1 L0,2" stroke="${M.iron}" stroke-width="1.2" ${ink(0.3)}/><path d="M-3.8,2 L3.8,2 Q3.6,9 0,9.4 Q-3.6,9 -3.8,2 Z" fill="${M.plateW}" ${ink(w * 0.8)}/><path d="M-3.7,4 Q0,5.2 3.7,4" stroke="${M.plateB}" stroke-width="1" fill="none"/><path d="M3.8,3.4 Q7,3.6 6.4,6.2 Q5.6,7.6 3.4,7" fill="none" stroke="${INK}" stroke-width="${w * 0.8 + 1}" stroke-linecap="round"/><path d="M3.8,3.4 Q7,3.6 6.4,6.2 Q5.6,7.6 3.4,7" fill="none" stroke="${M.plateW}" stroke-width="1.1" stroke-linecap="round"/>`; };
const PR = {
  // ---- the hearth wall (origin floor centre). st { fire 1, gutter 0 }
  hearth(k, st = {}, t = 0) {
    const w = lw(k), fire = clamp(st.fire ?? 1), gut = clamp(st.gutter ?? 0), id = `bsh${UID++}`;
    const breast = "M-75,0 L-75,-130 L-62,-190 L-52,-240 L52,-240 L62,-190 L75,-130 L75,0 Z";
    let s = `<clipPath id="${id}"><path d="${breast}"/></clipPath><path d="${breast}" fill="${M.stone}"/><g clip-path="url(#${id})">${stoneCourses(-80, 80, -245, 0, 5, w)}`;
    s += `<path d="M-56,-102 L-70,-150 L-60,-210 L-40,-240 L40,-240 L60,-210 L70,-150 L56,-102 Z" fill="${M.dark}" opacity="0.5"/><path d="M-50,-118 L-52,-170 L-30,-240 L30,-240 L52,-170 L50,-118 Z" fill="${M.dark}" opacity="0.4"/></g><path d="${breast}" fill="none" ${ink(w)}/>`;
    // opening 110 x 90, bottom at 12 cm
    const back = mix(M.dark, M.ember, 0.4 * fire);
    s += `<path d="M-55,-12 L-55,-102 L55,-102 L55,-12 Z" fill="${back}" ${ink(w)}/><path d="M-55,-102 Q0,-96 55,-102 L55,-90 Q0,-84 -55,-90 Z" fill="${M.dark}" opacity="0.7"/>`;
    s += `<path d="M-55,-12 L-55,-102" stroke="${M.stoneS}" stroke-width="3" opacity="0.7"/><path d="M-82,-104 L82,-104 L82,-120 L-82,-120 Z" fill="${M.wood}" ${ink(w)}/><path d="M-82,-110 L82,-110" stroke="${M.woodS}" stroke-width="1.6" opacity="0.7"/><path d="M-80,-118.5 L80,-118.5" stroke="${M.woodL}" stroke-width="1.4" opacity="0.8"/>`;
    // the crane: post on the left jamb, arm, brace, chain, black kettle
    s += `<path d="M-50,-12 L-50,-98" stroke="${M.iron}" stroke-width="3.4" stroke-linecap="round"/><path d="M-50,-98 L8,-98" stroke="${M.iron}" stroke-width="3" stroke-linecap="round"/><path d="M-50,-72 L-6,-98" stroke="${M.iron}" stroke-width="1.8" stroke-linecap="round"/>`;
    s += `<g transform="translate(-4,-96)">${PR.kettle(k, { fire }, t)}</g>`;
    // the crook: a second pot hook on a chain from the lintel
    s += `<path d="M30,-100 L30,-84" stroke="${M.iron}" stroke-width="1.6" stroke-dasharray="3 1.6"/><path d="M30,-84 q0,8 -5,8 q-3,-3 0,-5" stroke="${M.iron}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    // the turf fire: bricks, embers, flames
    const bricks = [[-36, -22, 26, 13], [-6, -22, 30, 13], [26, -22, 22, 13], [-24, -34, 28, 12], [8, -34, 26, 12], [-8, -45, 24, 11]];
    for (const [i, [x, y, bw, bh]] of bricks.entries()) {
      const hot = fire * (0.55 + 0.45 * hash(i + 11));
      s += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="3" fill="${mix("#2a1a14", M.ember, hot * 0.55)}" ${ink(w * 0.8)}/><path d="M${x + 2},${y + bh - 2} L${x + bw - 2},${y + bh - 2}" stroke="${mix(M.ember, M.fire, 0.5)}" stroke-width="2" opacity="${n(0.4 + 0.6 * hot)}" stroke-linecap="round"/>`;
      if (hash(i + 31) > 0.4) s += `<path d="M${x + 5},${y + 4} q4,-2 7,0 M${x + 14},${y + 7} q4,-2 6,0" stroke="${M.ember}" stroke-width="1" fill="none" opacity="${n(0.5 * fire)}"/>`;
    }
    const fh = 46 * fire * (1 - 0.55 * gut);
    const tongues = [[-22, 0.7, 11], [-8, 1, 15], [8, 0.9, 14], [22, 0.6, 10], [0, 0.55, 8]];
    tongues.forEach(([x, hk, wd], i) => {
      const ph = Math.sin(t * (5 + i * 1.3) + i * 2) * 0.5 + Math.sin(t * (11 + i) + i) * 0.25, hh = fh * hk * (0.8 + 0.3 * ph) * (1 - gut * 0.25 * Math.abs(Math.sin(t * 9 + i))), sw = (3 + 4 * hk) * Math.sin(t * 4 + i * 1.7), bx = x + sw * 0.4;
      if (hh < 2) return;
      const f = (sc, col, op) => `<path d="M${n(x - wd * sc)},-24 Q${n(x - wd * sc * 1.1 + sw * 0.3)},${n(-24 - hh * sc * 0.55)} ${n(bx + sw * sc * 0.4)},${n(-24 - hh * sc)} Q${n(x + wd * sc * 1.1 + sw * 0.3)},${n(-24 - hh * sc * 0.5)} ${n(x + wd * sc)},-24 Z" fill="${col}" opacity="${op}"/>`;
      s += f(1, mix(M.fire, "#ff5a20", 0.45), 0.95) + f(0.68, M.fire, 1) + f(0.38, "#fff0b0", 1);
    });
    if (fire > 0.05) for (let i = 0; i < 6; i++) { const ph = (t * 0.6 + hash(i + 70)) % 1; s += `<circle cx="${n(-20 + hash(i + 80) * 40 + Math.sin(t * 3 + i) * 5)}" cy="${n(-30 - ph * 60 * fire)}" r="${n(0.9 + hash(i + 90))}" fill="${M.fire}" opacity="${n((1 - ph) * 0.8 * fire)}"/>`; }
    // the hearth stone lip, the turf basket on the left of the slab
    s += `<path d="M-82,0 L-82,-8 L82,-8 L82,0 Z" fill="${M.flag}" ${ink(w)}/><path d="M-12,-8 L-12,0 M40,-8 L40,0" stroke="${M.flagS}" stroke-width="1.6" opacity="0.7"/>`;
    s += `<g transform="translate(-60,-8)"><path d="M-14,-18 L14,-18 L11,0 L-11,0 Z" fill="${mix(M.thatch, M.thatchS, 0.4)}" ${ink(w)}/>${[-8, -2, 4, 9].map((x) => `<path d="M${x},-17 L${x - 0.5},-1" stroke="${M.thatchS}" stroke-width="1" opacity="0.8"/>`).join("")}<path d="M-12,-8 L12,-8" stroke="${M.thatchS}" stroke-width="1"/>${[[-9, -23], [0, -25], [8, -22]].map(([x, y]) => `<rect x="${x - 6}" y="${y}" width="12" height="8" rx="2" fill="#2a1a14" ${ink(w * 0.7)}/>`).join("")}</g>`;
    return s;
  },
  // ---- black kettle on a chain; origin the hook (top)
  kettle(k, st = {}, t = 0) {
    const w = lw(k), fire = clamp(st.fire ?? 1), sw = Math.sin(t * 1.3) * 0.6;
    let s = `<g transform="rotate(${n(sw)} 0 0)"><path d="M0,0 L0,4 M0,5 L0,9" stroke="${M.iron}" stroke-width="2" stroke-linecap="round"/><circle cx="0" cy="4.5" r="1.7" fill="none" stroke="${M.iron}" stroke-width="1"/>`;
    s += `<path d="M-11,13 Q0,-3 11,13" fill="none" stroke="${INK}" stroke-width="${n(2.6 + w)}" stroke-linecap="round"/><path d="M-11,13 Q0,-3 11,13" fill="none" stroke="${M.iron}" stroke-width="1.6" stroke-linecap="round"/>`;
    s += `<path d="M-14,13 Q-16,26 -9,31 L9,31 Q16,26 14,13 Z" fill="${M.iron}" ${ink(w)}/><path d="M6,13.6 Q12,18 9,31 L9,31 Q16,26 14,13 Z" fill="${INK}" opacity="0.55"/>`;
    s += `<ellipse cx="0" cy="13" rx="14" ry="3" fill="${mix(M.iron, INK, 0.4)}" ${ink(w)}/><circle cx="0" cy="10.4" r="2.2" fill="${M.iron}" ${ink(w * 0.8)}/><path d="M13,18 Q19,15 21,10 Q22,9 20.6,10.6 Q18,17 13,22 Z" fill="${M.iron}" ${ink(w * 0.8)}/>`;
    s += `<path d="M-12.6,17 Q-14,25 -8,29.4" fill="none" stroke="${M.fire}" stroke-width="2.2" stroke-linecap="round" opacity="${n(0.25 + 0.7 * fire)}"/><path d="M-9,13.8 Q0,15 7,14" stroke="${mix(M.fire, "#ffffff", 0.4)}" stroke-width="1" fill="none" opacity="${n(0.5 * fire)}"/>`;
    return s + `</g>`;
  },
  // ---- dresser with six plates and four cups on hooks; origin floor centre. st { rattle 0..1 }
  dresser(k, st = {}, t = 0) {
    const w = lw(k), rat = clamp(st.rattle ?? 0), jx = (i) => (hash(Math.floor(t * 30) * 7 + i * 3) * 2 - 1) * 2.6 * rat / Math.max(k, 0.5), jy = (i) => (hash(Math.floor(t * 30) * 11 + i * 5 + 1) * 2 - 1) * 2.6 * rat / Math.max(k, 0.5);
    let s = `<path d="M-62,-92 L-62,-186 L62,-186 L62,-92 Z" fill="${M.woodS}" ${ink(w)}/>`;
    for (const x of [-42, -21, 0, 21, 42]) s += `<path d="M${x},-92 L${x},-186" stroke="${INK}" stroke-width="1" opacity="0.5"/>`;
    // shelves + posts
    s += `<rect x="-65" y="-190" width="130" height="8" rx="2" fill="${M.wood}" ${ink(w)}/><rect x="-62" y="-141" width="124" height="4" fill="${M.woodL}" ${ink(w * 0.8)}/><rect x="-65" y="-98" width="130" height="7" rx="2" fill="${M.woodL}" ${ink(w)}/>`;
    s += `<path d="M-62,-182 L-62,-98 M62,-182 L62,-98" stroke="${INK}" stroke-width="${w}"/><path d="M-60,-182 L-60,-98" stroke="${M.wood}" stroke-width="3"/><path d="M60,-182 L60,-98" stroke="${M.woodS}" stroke-width="3"/>`;
    // plates: three on the top shelf, three on the worktop; cups hang under the cornice
    [[-38, -154], [0, -154], [38, -154], [-38, -111], [0, -111], [38, -111]].forEach(([x, y], i) => { s += `<g transform="translate(${n(x + jx(i + 10))},${n(y + jy(i + 10))})">${plateSvg(k, 26)}</g>`; });
    s += `<path d="M-58,-181 L58,-181" stroke="${M.iron}" stroke-width="1.6"/>`;
    [-55.5, -19, 19, 55.5].forEach((x, i) => { s += `<g transform="translate(${n(x + jx(i))},${n(-180 + jy(i))})">${cupSvg(k)}</g>`; });
    // cabinet: drawers, two doors, knobs, feet
    s += `<path d="M-65,-92 L-65,-10 L65,-10 L65,-92 Z" fill="${M.wood}" ${ink(w)}/><path d="M38,-91 L64,-91 L64,-11 L38,-11 Z" fill="${M.woodS}" opacity="0.55"/>`;
    s += `<path d="M-63,-72 L63,-72" stroke="${INK}" stroke-width="${w * 0.8}"/>`;
    for (const [x0, x1] of [[-63, -1], [1, 63]]) s += `<rect x="${x0 + 3}" y="-88" width="${x1 - x0 - 6}" height="13" rx="2" fill="none" stroke="${M.woodS}" stroke-width="1.4"/><rect x="${x0 + 5}" y="-68" width="${x1 - x0 - 10}" height="52" rx="2" fill="${M.woodL}" opacity="0.25" stroke="${M.woodS}" stroke-width="1.4"/>`;
    s += `<path d="M0,-72 L0,-10" stroke="${INK}" stroke-width="${w * 0.8}"/>`;
    for (const x of [-30, 30]) s += `<circle cx="${x}" cy="-81" r="1.6" fill="${M.iron}"/>`;
    for (const x of [-6, 6]) s += `<circle cx="${x}" cy="-42" r="2" fill="${M.iron}" ${ink(w * 0.5)}/>`;
    s += `<rect x="-62" y="-10" width="8" height="10" fill="${M.woodS}" ${ink(w * 0.8)}/><rect x="54" y="-10" width="8" height="10" fill="${M.woodS}" ${ink(w * 0.8)}/>`;
    return s;
  },
  // ---- Saint Brigid's cross of rushes; origin = the nail; st { swing deg }
  cross(k, st = {}) {
    const w = lw(k), sw = st.swing ?? 0;
    let s = `<circle r="1.4" fill="${M.iron}" ${ink(0.5)}/><g transform="rotate(${n(sw)} 0 0)"><path d="M0,0 L0,3" stroke="${M.rushS}" stroke-width="1"/><g transform="translate(0,15)">`;
    for (const a of [0, 90, 180, 270]) s += `<g transform="rotate(${a})"><path d="M-1.7,-3 L-1.7,-11 L1.7,-11 L1.7,-3 Z" fill="${M.rush}" ${ink(w * 0.7)}/><path d="M-1.7,-9 L1.7,-8 M-1.7,-6.5 L1.7,-5.5 M-1.7,-4 L1.7,-3.2" stroke="${M.rushS}" stroke-width="0.7"/><path d="M-2.2,-11 L-1.6,-12.6 M0,-11 L0,-13 M2.2,-11 L1.6,-12.6" stroke="${M.rush}" stroke-width="0.7" stroke-linecap="round"/><path d="M-1.9,-10 L1.9,-10" stroke="${M.iron}" stroke-width="0.7"/></g>`;
    s += `<path d="M0,-4.4 L4.4,0 L0,4.4 L-4.4,0 Z" fill="${M.rush}" ${ink(w * 0.8)}/><path d="M0,-2.2 L2.2,0 L0,2.2 L-2.2,0 Z" fill="${M.rushS}" opacity="0.8"/>`;
    return s + `</g></g>`;
  },
  // ---- candle in a jar; origin bottom centre; st { lit 0..1, lean -1..1, smoke 0..1 }
  candle(k, st = {}, t = 0) {
    const w = lw(k), lit = clamp(st.lit ?? 1), lean = st.lean ?? 0, sm = clamp(st.smoke ?? 0);
    let s = `<path d="M-4.6,0 L-4.9,-9.4 L4.9,-9.4 L4.6,0 Z" fill="${M.glassC}" fill-opacity="0.35" ${ink(w)}/><path d="M-3.2,-1 L-3.5,-8" stroke="#ffffff" stroke-width="0.9" opacity="0.7" stroke-linecap="round"/><rect x="-5.3" y="-10.4" width="10.6" height="1.8" rx="0.6" fill="${M.iron}" ${ink(w * 0.7)}/>`;
    s += `<path d="M-1.8,-1.2 L-1.8,-7.6 L1.8,-7.6 L1.8,-1.2 Z" fill="${M.cream}" ${ink(w * 0.7)}/><path d="M-1.8,-7.6 q0.5,1.6 1,0 M0.4,-7.6 q0.6,2.2 1.4,0" stroke="${M.cream}" stroke-width="0.9" fill="none"/>`;
    s += `<path d="M0,-7.6 L0,-9" stroke="${INK}" stroke-width="0.6"/>`;
    if (lit > 0.02) { const fl = (0.9 + 0.1 * Math.sin(t * 13) + 0.06 * Math.sin(t * 29)) * lit, lx = lean * 1.8 + Math.sin(t * 6) * 0.2; s += `<path d="M-1.5,-9 Q${n(-1.7 + lx * 0.3)},${n(-9 - 2.6 * fl)} ${n(lx * 1.3)},${n(-9 - 5.4 * fl)} Q${n(1.7 + lx * 0.3)},${n(-9 - 2.4 * fl)} 1.5,-9 Z" fill="${M.fire}" ${ink(w * 0.4)}/><path d="M-0.7,-9 Q${n(lx * 0.3)},${n(-9 - 2.4 * fl)} ${n(lx * 0.8)},${n(-9 - 3.6 * fl)} Q${n(0.7 + lx * 0.2)},${n(-9 - 1.6 * fl)} 0.7,-9 Z" fill="#fff4c0"/>`; }
    else if (sm > 0.02) {
      s += `<circle cx="0" cy="-9.2" r="0.6" fill="${M.ember}" opacity="${n(clamp(1.4 - sm))}"/>`;
      s += `<path d="M0,-9.4 q3,-3 -1,-6 t1,-6 t-1,-6 t1,-6" stroke="${mix(M.mist, "#ffffff", 0.2)}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="${n(0.7 * (1 - Math.abs(sm - 0.4) * 1.2))}" transform="translate(${n(Math.sin(t * 2) * 1.5)},0)"/>`;
    }
    return s;
  },
  // ---- blue-and-white plate (origin centre), a cup (origin the hook)
  plate: (k) => plateSvg(k, 24),
  cup: (k) => cupSvg(k),
  // ---- Granny's half-done red scarf with two needles (origin centre, 44 cm)
  scarf(k, st = {}) {
    const w = lw(k), red = "#c0303a", redS = mix(red, INK, 0.3);
    let s = `<path d="M-22,-4 Q-10,-8 0,-3 Q10,2 22,-3 L22,5 Q10,10 0,5 Q-10,0 -22,5 Z" fill="${red}" ${ink(w)}/>`;
    for (let i = -20; i < 21; i += 3.2) s += `<path d="M${i},${-3.6 + Math.sin(i / 7) * 3.6} L${i + 0.8},${4.8 + Math.sin(i / 7) * 3.6}" stroke="${redS}" stroke-width="0.9" opacity="0.7"/>`;
    s += `<path d="M18,-8 L38,-22 M20,0 L40,-12" stroke="${M.woodL}" stroke-width="1.6" stroke-linecap="round"/><circle cx="38" cy="-22" r="1.5" fill="${M.woodL}" ${ink(0.5)}/><circle cx="40" cy="-12" r="1.5" fill="${M.woodL}" ${ink(0.5)}/>`;
    return s + `<circle cx="-30" cy="4" r="7" fill="${red}" ${ink(w)}/><path d="M-35,2 Q-30,6 -25,2 M-34,6 Q-30,9 -26,5" stroke="${redS}" stroke-width="0.9" fill="none"/>`;
  },
};
// the trainers (street POV): two simple shoes seen from the side, lit from above; origin = between them on the ground
PR.shoes = (k, st = {}) => {
  const w = lw(k), step = st.step ?? 0, lift = (i) => Math.max(0, Math.sin((step * 2 + i * 0.5) * Math.PI)) * 6 * (st.walking ? 1 : 0);
  const shoe = (x, y, flip) => `<g transform="translate(${n(x)},${n(y)}) scale(${flip ? -1 : 1},1)"><path d="M-14,0 L14,0 Q18,-1 18,-4 L18,-6 L-14,-6 Z" fill="#f0f0f0" ${ink(w)}/><path d="M-14,-6 L-14,-16 Q-6,-18 0,-14 L6,-9 Q16,-9 17.6,-6 Z" fill="#6a7aa0" ${ink(w)}/><path d="M-1,-13 L6,-9" stroke="#ffffff" stroke-width="1.4"/><path d="M0,-12 l3,2 M2,-10.6 l3,2 M4,-9.4 l2.4,1.4" stroke="#ffffff" stroke-width="0.9"/><path d="M-14,-6 Q-4,-5 17.6,-6" stroke="#b0b8c8" stroke-width="1.2" fill="none"/><path d="M-12,-15 Q-8,-16.4 -4,-15.6" stroke="#ffb060" stroke-width="1.4" fill="none" opacity="0.9"/></g>`;
  return shoe(-22, -lift(0), false) + shoe(22, -lift(1), false);
};
export const PROP_KINDS = Object.keys(PR);
// place a prop: x, y screen px (origin of the prop), k px per cm
export function prop(kind, x, y, k, st = {}, t = 0) { return `<g transform="translate(${n(x)},${n(y)}) scale(${ns(k)})">${PR[kind](k, st, t)}</g>`; }

// ================================================================ WORLD props (3D, any camera): chair, bed, stool, bucket, rug
const hull = (a) => { const p = a.map((q) => ({ x: q.x, y: q.y })).sort((u, v) => u.x - v.x || u.y - v.y), cr = (o, a2, b) => (a2.x - o.x) * (b.y - o.y) - (a2.y - o.y) * (b.x - o.x), lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); };
const ring3 = (X, Y, Z, rx, rz, N = 18, seed = 0, amp = 0.03) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + jit(seed + i, amp); return [X + Math.cos(a) * rx * r, Y, Z + Math.sin(a) * rz * r]; });
const sortParts = (c, parts) => parts.sort((a, b) => b.d - a.d).map((p) => p.s).join("");
const part = (c, at, s) => ({ d: depthOf(c, ...at), s });
const WORLD = {
  // rocking chair: st { rock deg (+ tips forward), empty, shawl, knit, blanket true }
  chair(c, t, st = {}) {
    const C = CHAIR, a0 = C.turn * Math.PI / 180, f = [Math.sin(a0), Math.cos(a0)], r = [Math.cos(a0), -Math.sin(a0)], ph = (st.rock || 0) * Math.PI / 180, R = 1.0, empty = !!st.empty;
    const w3 = (a, y, b) => { const bb = b * Math.cos(ph) + (y - R) * Math.sin(ph), yy = R + (y - R) * Math.cos(ph) - b * Math.sin(ph); return [C.X + a * r[0] + bb * f[0], yy, C.Z + a * r[1] + bb * f[1]]; };
    const wood = M.wood, woodS = M.woodS, woodL = M.woodL, parts = [], mid = (A, B) => [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2];
    const nearSgn = depthOf(c, ...w3(0.27, 0.6, 0)) < depthOf(c, ...w3(-0.27, 0.6, 0)) ? 1 : -1, part2 = st.part || "all";
    const R3 = (A, B, rad, col = wood, fr = false) => parts.push({ ...part(c, mid(A, B), rod(c, A, B, rad, col, 2.6)), fr });
    // rockers: two long curved runners
    for (const a of [-0.29, 0.29]) {
      const pts3 = []; for (let i = 0; i <= 10; i++) { const b = -0.58 + i * 0.118, y = 0.02 + 0.14 * (b / 0.58) ** 2; pts3.push(w3(a, y, b)); }
      for (let i = 0; i < 10; i++) R3(pts3[i], pts3[i + 1], 0.022, woodS);
    }
    // legs, back posts
    for (const a of [-0.27, 0.27]) { R3(w3(a, 0.08, 0.22), w3(a, 0.42, 0.2), 0.026); R3(w3(a, 0.08, -0.22), w3(a, 0.42, -0.2), 0.026); R3(w3(a, 0.42, -0.2), w3(a, 1.08, -0.3), 0.024, woodL); R3(w3(a, 0.42, 0.2), w3(a, 0.64, 0.2), 0.022, wood, a * nearSgn > 0); R3(w3(a, 0.64, 0.2), w3(a, 0.64, -0.23), 0.02, woodL, a * nearSgn > 0); R3(w3(a, 0.42, 0.2), w3(a, 0.42, -0.2), 0.018); }
    // seat (a quad with a worn cushion), back rails + spindles
    const seat = [w3(-0.3, 0.42, 0.24), w3(0.3, 0.42, 0.24), w3(0.3, 0.42, -0.22), w3(-0.3, 0.42, -0.22)];
    parts.push(part(c, mid(seat[0], seat[2]), shape(c, seat, mix(M.thatch, M.wood, 0.5), 41, 2.6)));
    R3(w3(-0.27, 1.02, -0.29), w3(0.27, 1.02, -0.29), 0.028, woodL); R3(w3(-0.27, 0.78, -0.26), w3(0.27, 0.78, -0.26), 0.02);
    for (let i = 0; i < 5; i++) { const a = -0.2 + i * 0.1; R3(w3(a, 0.44, -0.2), w3(a, 1.0, -0.29), 0.011, woodS); }
    // the knitted blanket over the back: a draped quad behind, a short fold over the top rail
    if (st.blanket !== false) {
      const col = ["#8a3a4a", "#e8dcc4"].map((x) => mix(x, M.whitewashS, 0.15)), q = [w3(-0.3, 1.12, -0.33), w3(0.3, 1.12, -0.33), w3(0.31, 0.5, -0.3), w3(-0.31, 0.52, -0.3)];
      let sb = shape(c, q, col[0], 43, 2.6);
      for (let i = 0; i < 4; i++) { const u0 = 0.1 + i * 0.22; sb += flat(c, [[lerp(-0.3, 0.3, u0), 1.1, -0.331], [lerp(-0.3, 0.3, u0 + 0.09), 1.1, -0.331], [lerp(-0.3, 0.3, u0 + 0.09), 0.54, -0.3], [lerp(-0.3, 0.3, u0), 0.54, -0.3]].map((p) => w3(p[0], p[1], p[2] - 0)), col[1], 'opacity="0.9"'); }
      sb += flat(c, [w3(-0.3, 1.12, -0.33), w3(0.3, 1.12, -0.33), w3(0.3, 1.0, -0.2), w3(-0.3, 1.0, -0.2)], col[0], 'opacity="0.95"');
      parts.push(part(c, w3(0, 0.9, -0.34), sb));
    }
    // empty chair (shot 38): the folded shawl on the seat, the half-done red scarf on the shawl, two needles
    if (empty && st.shawl !== false) {
      const sh = "#7a8aa8", shl = mix(sh, "#ffffff", 0.2), q = [w3(-0.22, 0.435, 0.16), w3(0.22, 0.435, 0.16), w3(0.23, 0.435, -0.14), w3(-0.23, 0.435, -0.14)];
      let ss = shape(c, q, mix(sh, M.whitewashS, 0.2), 47, 2.6);
      for (let i = 1; i < 3; i++) ss += `<path d="${lineD([quadPt(sp(c, q), 0, i / 3), quadPt(sp(c, q), 1, i / 3)])}" stroke="${shl}" stroke-width="2" fill="none" opacity="0.7"/>`;
      for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, A = sp(c, [w3(lerp(-0.22, 0.22, u), 0.435, -0.14)])[0], B = sp(c, [w3(lerp(-0.22, 0.22, u), 0.435, -0.2)])[0]; ss += `<path d="M${pt(A)} L${pt(B)}" stroke="${shl}" stroke-width="2" stroke-linecap="round"/>`; }
      parts.push(part(c, w3(0, 0.44, 0), ss));
      const red = "#c0303a", sc = [w3(-0.14, 0.45, 0.1), w3(0.12, 0.45, 0.13), w3(0.14, 0.45, -0.07), w3(-0.12, 0.45, -0.1)];
      let sr = shape(c, sc, red, 49, 2.4);
      for (let i = 1; i < 8; i++) { const u = i / 8, A = quadPt(sp(c, sc), u, 0), B = quadPt(sp(c, sc), u, 1); sr += `<path d="M${pt(A)} L${pt(B)}" stroke="${mix(red, INK, 0.35)}" stroke-width="1.5" opacity="0.7"/>`; }
      parts.push(part(c, w3(0, 0.46, 0), sr));
      parts.push(part(c, w3(0, 0.47, 0), rod(c, w3(0.1, 0.47, 0.16), w3(0.26, 0.51, 0.04), 0.008, woodL, 1.8) + rod(c, w3(0.06, 0.47, 0.12), w3(0.22, 0.52, 0.0), 0.008, woodL, 1.8)));
    }
    return sortParts(c, parts.filter((p) => part2 === "all" || (part2 === "front") === !!p.fr));
  },
  // the box bed: low side boards (scalloped), foot board, mattress, patchwork quilt, flat pillow. Returns the svg (quilt drawn last)
  bed(c, t, st = {}) {
    const B = BED, parts = [], part2 = st.part || "all", qf = st.quiltFront !== false;
    // plinth + side boards
    parts.push(part(c, [(B.x0 + B.x1) / 2, 0.2, B.z0], box(c, B.x0 - 0.04, B.x1, 0, 0.3, B.z0 - 0.05, B.z1, { front: M.woodS, top: M.woodS, side: M.woodS }, 61)));
    const boardPts = (x0, x1, z0, z1, along) => { const out = [], N = 14; for (let i = 0; i <= N; i++) { const u = i / N, hh = B.side + 0.045 * Math.cos(u * Math.PI * 6) * 0.5 + (u < 0.1 || u > 0.9 ? -0.02 : 0); out.push(along === "x" ? [lerp(x0, x1, u), hh, z0] : [x0, hh, lerp(z0, z1, u)]); } return out; };
    const sideTop = boardPts(B.x0, B.x1, B.z0 - 0.03, B.z0 - 0.03, "x"), footTop = boardPts(B.x0 - 0.03, B.x0 - 0.03, B.z0, B.z1, "z");
    const sideB = [[B.x1, 0.28, B.z0 - 0.03], [B.x0 - 0.03, 0.28, B.z0 - 0.03]], footB = [[B.x0 - 0.03, 0.28, B.z1], [B.x0 - 0.03, 0.28, B.z0]];
    // mattress under the quilt, pillow
    const mat = B.mat;
    parts.push({ d: depthOf(c, 1.9, mat, 3.8) + 0.2, s: shape(c, [[B.x0, mat, B.z0], [B.x1, mat, B.z0], [B.x1, mat, B.z1], [B.x0, mat, B.z1]], mix(M.cream, M.whitewashS, 0.35), 63, 3) });
    parts.push({ d: depthOf(c, 1.9, mat, 3.8) + 0.1, s: shape(c, [[B.x0, mat, B.z0], [B.x1, mat, B.z0], [B.x1, mat - 0.1, B.z0], [B.x0, mat - 0.1, B.z0]], mix(M.cream, M.whitewashS, 0.5), 64, 2.4) });
    // patchwork quilt: 6 x 7 patches, five colours, stitch dashes along the seams
    const cols = ["#c0303a", "#f0e0c0", "#3a6a8a", "#e09a3a", "#6a4a7a"].map((x) => mix(x, M.whitewashS, 0.18)), qx0 = 1.26, qx1 = 2.22, qz0 = 3.04, qz1 = 4.56, NX = 6, NZ = 7, qy = mat + 0.02;
    let q = "";
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
      const ci = Math.floor(hash(i * 13 + j * 7 + 301) * 5), cc = (i + j) % 2 ? cols[(ci + 1) % 5] : cols[ci];
      const x0 = lerp(qx0, qx1, i / NX), x1 = lerp(qx0, qx1, (i + 1) / NX), z0 = lerp(qz0, qz1, j / NZ), z1 = lerp(qz0, qz1, (j + 1) / NZ);
      q += flat(c, [[x0, qy, z0], [x1, qy, z0], [x1, qy, z1], [x0, qy, z1]], cc, `stroke="${M.cream}" stroke-width="1.2" stroke-dasharray="5 4" stroke-opacity="0.8"`);
    }
    q += shape(c, [[qx0, qy, qz0], [qx1, qy, qz0], [qx1, qy, qz1], [qx0, qy, qz1]], "none", 65, 3);
    q += shape(c, [[qx0, qy, qz0], [qx1, qy, qz0], [qx1, qy - 0.07, qz0 - 0.005], [qx0, qy - 0.07, qz0 - 0.005]], cols[0], 66, 2.4);
    parts.push({ d: depthOf(c, 1.75, qy, 3.8) + 0.05, s: q, fr: qf });
    const px0 = 2.28, px1 = 2.58, pz0 = 3.4, pz1 = 4.3;
    parts.push({ d: depthOf(c, 2.4, mat + 0.05, 3.8), s: shape(c, ring3(2.43, mat + 0.06, 3.85, 0.17, 0.46, 14, 70, 0.03), "#fff4f0", 67, 3) + shape(c, ring3(2.43, mat + 0.085, 3.85, 0.12, 0.38, 14, 71, 0.03), mix("#fff4f0", M.whitewashS, 0.2), 68, 1.6) });
    // boards drawn last (near sides), then the near-side foot
    const boardSvg = (top, bot, col, seed) => shape(c, top.concat(bot), col, seed, 3);
    let bs = boardSvg(sideTop, sideB, M.wood, 69) + boardSvg(footTop, footB, M.wood, 70);
    // plank lines + a carved panel on the side board
    const sq = [[B.x1 - 0.1, 0.7, B.z0 - 0.031], [B.x0 + 0.1, 0.7, B.z0 - 0.031], [B.x0 + 0.1, 0.36, B.z0 - 0.031], [B.x1 - 0.1, 0.36, B.z0 - 0.031]];
    bs += shape(c, sq, M.woodS, 71, 2) + flat(c, [[B.x1 - 0.18, 0.64, B.z0 - 0.032], [B.x0 + 0.18, 0.64, B.z0 - 0.032], [B.x0 + 0.18, 0.42, B.z0 - 0.032], [B.x1 - 0.18, 0.42, B.z0 - 0.032]], M.wood, 'opacity="0.8"');
    const fq = [[B.x0 - 0.031, 0.7, B.z0 + 0.1], [B.x0 - 0.031, 0.7, B.z1 - 0.1], [B.x0 - 0.031, 0.36, B.z1 - 0.1], [B.x0 - 0.031, 0.36, B.z0 + 0.1]];
    bs += shape(c, fq, M.woodS, 72, 2);
    parts.push({ d: depthOf(c, B.x0, 0.4, B.z0) - 0.1, s: bs, fr: true });
    // the canopy fascia over the recess (a heavy beam) on two posts
    const fa = box(c, B.x0 - 0.05, B.x1, 1.82, 1.95, B.z0 - 0.06, B.z1, { front: M.woodS, top: M.wood, side: M.woodS }, 73);
    parts.push({ d: depthOf(c, 1.9, 1.9, B.z0) - 0.2, s: rod(c, [B.x0 - 0.02, 0, B.z0 - 0.02], [B.x0 - 0.02, 1.84, B.z0 - 0.02], 0.035, M.woodS) + fa, fr: true });
    return sortParts(c, parts.filter((p) => part2 === "all" || (part2 === "front") === !!p.fr));
  },
  stool(c, t, st = {}) {
    const S = STOOL, X = st.X ?? S.X, Z = st.Z ?? S.Z, parts = [];
    for (const [i, a] of [0, 2.1, 4.2].entries()) { const x = X + Math.cos(a + 0.4) * 0.15, z = Z + Math.sin(a + 0.4) * 0.15, fx = X + Math.cos(a + 0.4) * 0.07, fz = Z + Math.sin(a + 0.4) * 0.07; parts.push(part(c, [x, 0.15, z], rod(c, [x, 0, z], [fx, S.h - 0.02, fz], 0.022, M.wood, 2.6))); }
    parts.push(part(c, [X, S.h, Z], shape(c, ring3(X, S.h - 0.03, Z, 0.19, 0.19, 16, 80, 0.02), M.woodS, 81, 2.6) + shape(c, ring3(X, S.h, Z, 0.19, 0.19, 16, 80, 0.02), M.woodL, 82, 2.6)));
    return sortParts(c, parts);
  },
  bucket(c, t, st = {}) {
    const S = BUCKET, X = st.X ?? S.X, Z = st.Z ?? S.Z, bot = ring3(X, 0, Z, 0.12, 0.12, 14), top = ring3(X, S.h, Z, 0.16, 0.16, 14), hl = hull(sp(c, bot).concat(sp(c, top)));
    const tp = sp(c, top);
    let s = `<path d="${lineD(hl, true)}" fill="${M.iron}" ${sk(3)}/>`;
    s += `<path d="${lineD(sp(c, ring3(X, S.h, Z, 0.145, 0.145, 14)), true)}" fill="${M.dark}" ${sk(2.4)}/>`;
    const a = PC(c, X - 0.16, S.h, Z), b = PC(c, X + 0.16, S.h, Z), top2 = PC(c, X, S.h + 0.17, Z);
    s += `<path d="M${pt(a)} Q${n(top2.x)},${n(top2.y - 0.2 * top2.s)} ${pt(b)}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M${pt(a)} Q${n(top2.x)},${n(top2.y - 0.2 * top2.s)} ${pt(b)}" fill="none" stroke="${M.iron}" stroke-width="2.2" stroke-linecap="round"/>`;
    const m1 = PC(c, X, 0.08, Z - 0.125), m2 = PC(c, X, S.h * 0.55, Z - 0.145);
    s += `<path d="M${n(m1.x - 0.12 * m1.s)},${n(m1.y)} L${n(m1.x + 0.12 * m1.s)},${n(m1.y)}" stroke="${M.stoneS}" stroke-width="2.4" opacity="0.7"/><path d="M${n(m2.x - 0.14 * m2.s)},${n(m2.y)} L${n(m2.x + 0.14 * m2.s)},${n(m2.y)}" stroke="${M.stoneS}" stroke-width="2.4" opacity="0.7"/>`;
    return s;
  },
  rug(c, t, st = {}) {
    const S = RUG, cols = ["#c0303a", "#f0e0c0", "#3a6a8a", "#e09a3a", "#6a4a7a"].map((x) => mix(x, M.whitewashS, 0.25)), X = st.X ?? S.X, Z = st.Z ?? S.Z;
    let s = shape(c, ring3(X, 0.004, Z, S.rx, S.rz, 24, 90, 0.025), cols[0], 91, 3);
    for (let i = 1; i < 6; i++) s += flat(c, ring3(X, 0.004, Z, S.rx * (1 - i * 0.15), S.rz * (1 - i * 0.15), 24, 90 + i * 30, 0.03), cols[(i * 2) % 5], `stroke="${INK}" stroke-width="1" stroke-opacity="0.4"`);
    return s;
  },
};
export { WORLD };

// ================================================================ the window: geometry + the view through it
// sash: hinged on the left (as seen from inside = +Z side), swings inward (-X). open 0.12 = 10 cm gap, 0.3 = 19 cm, 1 = wide
export const winGap = (open) => open <= 0.12 ? open / 0.12 * 0.10 : 0.10 + (open - 0.12) / 0.18 * 0.09;
function winGeom(open) {
  const ws = WIN.zHinge - WIN.zFree, th = Math.asin(clamp(winGap(open) / ws)), gx = WIN.glassX, F = WIN.frame;
  const S = (u, Y) => [gx - u * ws * Math.sin(th), Y, WIN.zHinge - u * ws * Math.cos(th)];
  const yT = WIN.y0 + WIN.h + F, yB = WIN.sill, lowT = WIN.y0 + WIN.lowH, uA = F / ws, uB = 1 - F / ws;
  return { ws, th, S, yT, yB, lowT, uA, uB, dir: [-Math.sin(th), 0, -Math.cos(th)],
    outer: (u0 = 0, u1 = 1, y0 = yB, y1 = yT) => [S(u0, y1), S(u1, y1), S(u1, y0), S(u0, y0)],
    low: () => [S(uA, lowT), S(uB, lowT), S(uB, WIN.y0), S(uA, WIN.y0)],
    upL: () => [S(uA, WIN.y0 + WIN.h), S(0.49, WIN.y0 + WIN.h), S(0.49, lowT + 0.02), S(uA, lowT + 0.02)],
    upR: () => [S(0.51, WIN.y0 + WIN.h), S(uB, WIN.y0 + WIN.h), S(uB, lowT + 0.02), S(0.51, lowT + 0.02)] };
}
const OPEN = [WIN.zFree, WIN.zHinge];   // the opening in Z (the wall hole); in Y: sill .. yT
// the night (or the day) seen through the window, drawn in window-local cm: opening 51 x 61, origin top-left as seen from inside
const OV = { w: 51, h: 61 };
function viewSvg(k, o, t) {
  const id = `bsv${UID++}`, hz = 41, night = MODE === "night", lw1 = 0.5;
  let s = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${hz}">${[M.sky0, M.sky1, M.sky2, M.sky3, M.sky4].map((c, i) => `<stop offset="${[0, 0.3, 0.55, 0.78, 1][i]}" stop-color="${c}"/>`).join("")}</linearGradient><rect x="-3" y="-3" width="${OV.w + 6}" height="${hz + 3}" fill="url(#${id})"/>`;
  if (night) for (let i = 0; i < 9; i++) s += `<circle cx="${n(hash(i + 140) * OV.w)}" cy="${n(hash(i + 150) * 18)}" r="${n(0.25 + hash(i + 160) * 0.4)}" fill="#fff6e0" opacity="${n(0.4 + 0.5 * hash(i + 170))}"/>`;
  const [mx, my, R] = o.moon || [25.5, 33, 19];
  if (night) {
    s += `<circle cx="${mx}" cy="${my}" r="${R * 1.9}" fill="${M.moon}" opacity="0.05"/><circle cx="${mx}" cy="${my}" r="${R * 1.45}" fill="${M.moon}" opacity="0.08"/><circle cx="${mx}" cy="${my}" r="${R * 1.18}" fill="${M.moon}" opacity="0.12"/><circle cx="${mx}" cy="${my}" r="${R}" fill="${M.moon}"/>`;
    const ms = mix(M.moon, M.sky3, 0.3);
    for (const [ax, ay, r] of [[-0.32, -0.3, 0.17], [0.22, 0.34, 0.12], [-0.4, 0.36, 0.08], [0.3, -0.44, 0.07], [-0.05, 0.08, 0.06]]) s += `<ellipse cx="${n(mx + ax * R)}" cy="${n(my + ay * R)}" rx="${n(r * R)}" ry="${n(r * R * 0.85)}" fill="${ms}" opacity="0.7"/>`;
  } else s += `<circle cx="${OV.w * 0.7}" cy="${hz - 12}" r="9" fill="#ffffff" opacity="0.5"/>`;
  // field, distant tree line, the dry-stone wall
  s += `<path d="M-3,${hz - 1} Q10,${hz - 4.5} 20,${hz - 2} T${OV.w + 3},${hz - 3} L${OV.w + 3},${OV.h + 3} L-3,${OV.h + 3} Z" fill="${mix(M.grass, M.sky3, 0.15)}"/><path d="M-3,${hz + 4} Q25,${hz + 1} ${OV.w + 3},${hz + 5} L${OV.w + 3},${OV.h + 3} L-3,${OV.h + 3} Z" fill="${M.grass}"/>`;
  for (const [row, dy, off] of [[0, 0, 0], [1, 2.1, 1.6]]) for (let i = 0; i < 18; i++) { const x = -2 + off + i * 3.0 + jit(i + 120 + row * 40, 0.4), y = hz + 2.6 + dy + jit(i + 130 + row * 40, 0.3), w = 2.6 + hash(i + 125 + row * 40) * 0.9; s += `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(2 + hash(i + 135 + row * 40) * 0.6)}" rx="0.8" fill="${(i + row) % 3 ? mix(M.stone, M.grass, 0.35) : mix(M.stoneS, M.grass, 0.3)}" stroke="${INK}" stroke-width="0.35"/>`; }
  // the pale far shape (shot 26): ~5.5 cm tall = 40-60 px at the bed cameras
  if (o.faraway > 0.01) { const [fx, fy] = o.far || [38, hz + 8]; s += `<ellipse cx="${fx}" cy="${fy - 1}" rx="3.2" ry="3.6" fill="${M.moon}" opacity="${n(0.4 * o.faraway)}" filter="url(#bsBlur2)"/><path d="M${fx - 1.2},${fy - 5.3} Q${fx},${fy - 6.4} ${fx + 1.2},${fy - 5.3} Q${fx + 1.8},${fy - 2} ${fx + 1.4},${fy} L${fx - 1.4},${fy} Q${fx - 1.8},${fy - 2} ${fx - 1.2},${fy - 5.3} Z" fill="${mix("#ffffff", M.moon, 0.3)}" opacity="${n(0.9 * o.faraway)}"/><path d="M${fx + 1.2},${fy - 5.3} Q${fx + 1.8},${fy - 2} ${fx + 1.4},${fy}" stroke="${M.rim}" stroke-width="0.35" fill="none" opacity="${n(o.faraway)}"/>`; }
  // mist bands, slow drift
  const mk = clamp(o.mistW ?? 1) * M.mistA * 2.2;
  [[hz - 2, 8, 0.7], [hz + 4, 9, 1], [hz + 11, 10, 0.8]].forEach(([y, h, a], i) => { const dx = Math.sin(t * 0.18 + i * 2) * 3 - 8; s += `<rect x="${n(dx)}" y="${y}" width="${OV.w + 16}" height="${h}" fill="url(#bsMist)" opacity="${n(clamp(mk * a))}"/>`; });
  return s;
}

// ================================================================ SET 1: the cottage
const planeQ = {
  back: (y0, y1) => [[ROOM.x0, y1, ROOM.z1], [ROOM.x1, y1, ROOM.z1], [ROOM.x1, y0, ROOM.z1], [ROOM.x0, y0, ROOM.z1]],
  left: (y0, y1) => [[ROOM.x0, y1, ROOM.z0], [ROOM.x0, y1, ROOM.z1], [ROOM.x0, y0, ROOM.z1], [ROOM.x0, y0, ROOM.z0]],
  right: (y0, y1) => [[ROOM.x1, y1, ROOM.z1], [ROOM.x1, y1, ROOM.z0], [ROOM.x1, y0, ROOM.z0], [ROOM.x1, y0, ROOM.z1]],
};
// plaster: a few seeded stains and hand-brush strokes on a wall (screen blobs in 3D plane coords)
function plaster(c, plane, seed, n0 = 7) {
  let s = "";
  for (let i = 0; i < n0; i++) {
    const u = hash(seed + i * 3), v = hash(seed + i * 3 + 1), rw = 0.25 + hash(seed + i * 3 + 2) * 0.5, rh = rw * 0.5;
    const at = (a, b) => plane === "back" ? [lerp(ROOM.x0 + 0.2, ROOM.x1 - 0.2, a), lerp(0.2, 2.2, b), ROOM.z1] : plane === "left" ? [ROOM.x0, lerp(0.2, 2.2, b), lerp(0.4, 4.6, a)] : [ROOM.x1, lerp(0.2, 2.2, b), lerp(0.4, 4.6, a)];
    const q = Array.from({ length: 8 }, (_, j) => { const an = j / 8 * Math.PI * 2, r = 1 + jit(seed + i * 9 + j, 0.25); const base = at(u, v); const du = Math.cos(an) * rw * r, dv = Math.sin(an) * rh * r; return plane === "back" ? [base[0] + du, base[1] + dv, base[2]] : [base[0], base[1] + dv, base[2] + du]; });
    const a = sp(c, q); if (a.length > 3) s += `<path d="${blob(a)}" fill="${M.whitewashS}" opacity="${n(0.12 + 0.12 * hash(seed + i))}"/>`;
  }
  return s;
}
// the flagstone floor: irregular flags in staggered rows
function flagFloor(c) {
  let s = "", row = 0;
  for (let z = ROOM.z0; z < ROOM.z1 - 0.01; row++) {
    const dz = Math.min(0.5 + hash(row + 200) * 0.18, ROOM.z1 - z); let x = ROOM.x0 - hash(row + 210) * 0.4, i = 0;
    while (x < ROOM.x1) {
      const dx = 0.5 + hash(row * 17 + i + 220) * 0.35, a = Math.max(ROOM.x0, x), b = Math.min(ROOM.x1, x + dx), tn = hash(row * 29 + i + 230);
      if (b - a > 0.03) { const j = (k) => jit(row * 41 + i * 7 + k, 0.02); s += flat(c, [[a + j(1), 0, z + j(2)], [b + j(3), 0, z + j(4)], [b + j(5), 0, z + dz + j(6)], [a + j(7), 0, z + dz + j(8)]], tn < 0.3 ? M.flagS : tn < 0.55 ? mix(M.flag, "#ffffff", 0.06) : M.flag, `stroke="${INK}" stroke-width="2" stroke-opacity="0.75" stroke-linejoin="round"`); }
      x += dx; i++;
    }
    z += dz;
  }
  return s;
}
function thatchCeiling(c) {
  let s = flat(c, [[ROOM.x0, ROOM.ceil, ROOM.z0], [ROOM.x1, ROOM.ceil, ROOM.z0], [ROOM.x1, ROOM.ceil, ROOM.z1], [ROOM.x0, ROOM.ceil, ROOM.z1]], M.thatchS);
  let d1 = "", d2 = "";
  for (let i = 0; i < 260; i++) {
    const X = lerp(ROOM.x0, ROOM.x1, hash(i + 300)), Z = lerp(ROOM.z0, ROOM.z1, hash(i + 301)), L = 0.3 + hash(i + 302) * 0.4, a = sp(c, [[X, ROOM.ceil, Z], [X + jit(i + 303, 0.05), ROOM.ceil, Z + L]]);
    if (a.length === 2) { if (i % 3) d1 += `M${pt(a[0])} L${pt(a[1])} `; else d2 += `M${pt(a[0])} L${pt(a[1])} `; }
  }
  return s + `<path d="${d1}" stroke="${M.thatch}" stroke-width="2" opacity="0.55" fill="none" stroke-linecap="round"/><path d="${d2}" stroke="${mix(M.thatchS, INK, 0.5)}" stroke-width="2" opacity="0.5" fill="none" stroke-linecap="round"/>`;
}
const polyD = (a) => a.length >= 3 ? lineD(a, true) : "";

export function room(c, t, st = {}) {
  const o = { fire: 1, gutter: 0, candle: 1, smoke: 0, lean: 0, open: 0, latch: 0, fog: 0, streaks: 0, rim: Math.max(0, TH), rattle: 0, swing: 0, rock: 0, empty: false, shawl: true, sun: 0, dust: 0, faraway: 0, mistW: 1, base: true, ...st };
  const night = MODE === "night", fire = clamp(o.fire), flick = 0.92 + 0.08 * hash(Math.floor(t * 12) + 11) + 0.03 * Math.sin(t * 7), G = winGeom(o.open);
  let OUT = o.base === false ? "" : `<rect width="${W}" height="${H}" fill="${M.dark}"/>`, B = "", F = "", L = "";
  // ---- the view through the window (outside layer): drawn on the glass plane, clipped later by the wall hole
  OUT += sprite(c, [WIN.glassX, G.yT, OPEN[1]], [0, 0, -1], (k) => viewSvg(k, o, t));
  // ---- ceiling, walls, floor, beams
  B += thatchCeiling(c);
  B += shape(c, planeQ.back(0, ROOM.ceil), M.whitewash, 3, 3) + plaster(c, "back", 20);
  B += shape(c, planeQ.left(0, ROOM.ceil), mix(M.whitewash, M.whitewashS, 0.22), 4, 3) + plaster(c, "left", 40, 5);
  B += flagFloor(c) + `<path d="${polyD(sp(c, [[ROOM.x0, 0, ROOM.z0], [ROOM.x1, 0, ROOM.z0], [ROOM.x1, 0, ROOM.z1], [ROOM.x0, 0, ROOM.z1]]))}" fill="none" ${sk(3)}/>`;
  for (const Z of [1.2, 2.9, 4.5]) B += rod(c, [ROOM.x0, ROOM.beam, Z], [ROOM.x1, ROOM.beam, Z], 0.075, M.woodS);
  // ---- objects on the back wall + floor, sorted far to near
  const objs = [];
  const add = (at, svg, fr = false) => objs.push({ d: depthOf(c, ...at), s: svg, fr });
  // hearth: slab, the chimney breast with the turf fire, crane and kettle; the iron tongs slot
  add([-1.65, 0.1, 4.7], box(c, HEARTH.slab.x0, HEARTH.slab.x1, 0, HEARTH.slab.y, HEARTH.slab.z0, HEARTH.slab.z1, { front: M.flag, top: mix(M.flag, "#ffffff", 0.08), side: M.flagS }, 101));
  add([-1.65, 1, 4.79], sprite(c, [-1.65, 0, 4.8], [1, 0, 0], (k) => PR.hearth(k, { fire: o.fire, gutter: o.gutter }, t)));
  add([0.1, 1, 4.79], sprite(c, [DRESSER.x0 / 2 + DRESSER.x1 / 2, 0, 4.8], [1, 0, 0], (k) => PR.dresser(k, { rattle: o.rattle }, t)));
  add([0.1, 2, 4.79], sprite(c, [CROSS.X, CROSS.Y, 4.8], [1, 0, 0], (k) => PR.cross(k, { swing: o.swing * 9 * Math.sin(t * 5.5) })));
  // rug, stool, bucket, chair
  add([RUG.X, 0, RUG.Z], WORLD.rug(c, t), false);
  add([STOOL.X, 0.15, STOOL.Z], WORLD.stool(c, t));
  add([BUCKET.X, 0.1, BUCKET.Z], WORLD.bucket(c, t));
  add([CHAIR.X, 0.5, CHAIR.Z], WORLD.chair(c, t, { rock: o.rock, empty: o.empty, shawl: o.shawl, part: "back" }));
  add([CHAIR.X, 0.5, CHAIR.Z], WORLD.chair(c, t, { rock: o.rock, empty: o.empty, shawl: o.shawl, part: "front" }), true);
  // bed: plinth + mattress + pillow behind the people, quilt + boards in front
  add([1.9, 0.4, 3.8], WORLD.bed(c, t, { part: "back" }));
  add([1.9, 0.4, 3.8], WORLD.bed(c, t, { part: "front" }), true);

  // ---- the right wall with the window hole; reveals; sash + glass; candle
  const hole = [[ROOM.x1, G.yT, OPEN[1]], [ROOM.x1, G.yT, OPEN[0]], [ROOM.x1, G.yB, OPEN[0]], [ROOM.x1, G.yB, OPEN[1]]];
  const wallR = sp(c, planeQ.right(0, ROOM.ceil)), holeS = sp(c, hole);
  let Wn = "";
  // sash: wood frame with three panes cut out (evenodd), inked
  const fr = sp(c, G.outer()), low = sp(c, G.low()), uL = sp(c, G.upL()), uR = sp(c, G.upR());
  const glassFill = (q, extra = "") => `<polygon points="${pts(q)}" fill="${M.glassC}" opacity="${n(night ? 0.1 : 0.14)}" ${extra}/>`;
  Wn += `<path d="${polyD(fr)} ${polyD(low)} ${polyD(uL)} ${polyD(uR)}" fill="${M.woodL}" fill-rule="evenodd" ${sk(3)}/>`;
  // glass over the Banshee: tint, the 0.12 white reflection band, the fire reflection, fog, streaks
  let gl = glassFill(low) + glassFill(uL) + glassFill(uR);
  const pid = `bsp${UID++}`;
  gl += `<clipPath id="${pid}"><polygon points="${pts(low)}"/></clipPath><g clip-path="url(#${pid})">`;
  const band = [quadPt(low, 0.10, 1), quadPt(low, 0.34, 1), quadPt(low, 0.80, 0), quadPt(low, 0.56, 0)];
  gl += `<polygon points="${pts(band)}" fill="#ffffff" opacity="0.12"/><polygon points="${pts([quadPt(low, 0.38, 1), quadPt(low, 0.43, 1), quadPt(low, 0.89, 0), quadPt(low, 0.84, 0)])}" fill="#ffffff" opacity="0.08"/>`;
  if (night && fire > 0.02) { const fp = quadPt(low, 0.2, 0.55), wd = Math.hypot(low[1].x - low[0].x, low[1].y - low[0].y); gl += `<polygon points="${pts([quadPt(low, 0.14, 0.04), quadPt(low, 0.22, 0.04), quadPt(low, 0.24, 0.96), quadPt(low, 0.17, 0.96)])}" fill="${M.fire}" opacity="${n(0.17 * fire * flick)}"/><ellipse cx="${n(fp.x)}" cy="${n(fp.y)}" rx="${n(wd * 0.13)}" ry="${n(wd * 0.3)}" fill="url(#bsPool)" opacity="${n(0.32 * fire * flick)}"/>`; }
  if (o.fog > 0.01) for (const [u, v, r, i] of [[0.5, 0.5, 0.5, 0], [0.4, 0.62, 0.3, 1], [0.62, 0.42, 0.3, 2], [0.5, 0.78, 0.26, 3]]) { const p = quadPt(low, u, v), wd = Math.hypot(low[1].x - low[0].x, low[1].y - low[0].y); gl += `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(wd * r)}" fill="url(#bsFog)" opacity="${n(clamp(o.fog) * (0.5 + 0.12 * Math.sin(t * 1.7 + i)))}"/>`; }
  if (o.streaks > 0.01) for (let i = 0; i < 5; i++) { const u = 0.2 + i * 0.15 + jit(i + 400, 0.03), v1 = 0.18 + 0.7 * clamp(o.streaks) * (0.6 + 0.4 * hash(i + 410)), a = quadPt(low, u, 0.12), b = quadPt(low, u + jit(i + 420, 0.04), v1), m = quadPt(low, u + jit(i + 430, 0.03), (0.12 + v1) / 2); gl += `<path d="M${pt(a)} Q${pt(m)} ${pt(b)}" stroke="#ffffff" stroke-width="${n(5 + 2 * hash(i + 440))}" fill="none" stroke-linecap="round" opacity="0.32"/><path d="M${pt(a)} Q${pt(m)} ${pt(b)}" stroke="${M.glassC}" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.5"/>`; }
  gl += `</g>`;
  Wn += gl;
  // the iron latch (a hook) mid-frame on the free stile, lifting by itself; two strap hinges on the hinge side
  const lat = clamp(o.latch), lp = G.S(0.955, G.lowT + 0.01);
  Wn += sprite(c, lp, G.dir, (k) => { const w = lw(k), ang = -lat * 78; return `<rect x="-3.4" y="-1.8" width="5" height="3.6" rx="0.8" fill="${M.iron}" ${ink(w * 0.8)}/><g transform="rotate(${n(ang)} -1 0)"><path d="M-1,0 L-8,0 Q-9.6,0 -9.6,1.6 L-9.6,3.2" stroke="${INK}" stroke-width="${n(2.2 + w)}" fill="none" stroke-linecap="round"/><path d="M-1,0 L-8,0 Q-9.6,0 -9.6,1.6 L-9.6,3.2" stroke="${M.iron}" stroke-width="1.5" fill="none" stroke-linecap="round"/></g><circle cx="-1" cy="0" r="0.8" fill="${M.stone}"/>`; });
  for (const y of [G.yT - 0.12, G.yB + 0.1]) Wn += sprite(c, G.S(0.02, y), G.dir, (k) => `<rect x="-0.5" y="-0.9" width="4.8" height="1.8" rx="0.6" fill="${M.iron}" ${ink(lw(k) * 0.6)}/><circle cx="2.8" cy="0" r="0.35" fill="${M.stone}"/>`);
  // reveals (deep stone recess): lintel, the hinge-side jamb, the far jamb (hidden from most cameras), sill top
  const rev = (a, b, col, sd) => shape(c, [[ROOM.x1, ...a], [WIN.glassX, ...a], [WIN.glassX, ...b], [ROOM.x1, ...b]], col, sd, 2.6);
  Wn += shape(c, [[ROOM.x1, G.yT, OPEN[0]], [WIN.glassX, G.yT, OPEN[0]], [WIN.glassX, G.yT, OPEN[1]], [ROOM.x1, G.yT, OPEN[1]]], M.stoneS, 111, 2.6);
  Wn += shape(c, [[ROOM.x1, G.yB, OPEN[1]], [WIN.glassX, G.yB, OPEN[1]], [WIN.glassX, G.yT, OPEN[1]], [ROOM.x1, G.yT, OPEN[1]]], mix(M.stone, M.stoneS, 0.2), 112, 2.6);
  Wn += shape(c, [[ROOM.x1, G.yB, OPEN[0]], [WIN.glassX, G.yB, OPEN[0]], [WIN.glassX, G.yT, OPEN[0]], [ROOM.x1, G.yT, OPEN[0]]], mix(M.stone, M.stoneS, 0.4), 113, 2.6);
  Wn += shape(c, [[ROOM.x1, G.yB, OPEN[0]], [WIN.glassX, G.yB, OPEN[0]], [WIN.glassX, G.yB, OPEN[1]], [ROOM.x1, G.yB, OPEN[1]]], M.flag, 114, 2.6);
  // the candle in its jar on the deep sill (flame leans toward the gap)
  Wn += sprite(c, [CANDLE.X, CANDLE.Y, CANDLE.Z], [0, 0, -1], (k) => PR.candle(k, { lit: o.candle, lean: o.lean, smoke: o.smoke }, t));
  // the wall face with the hole (drawn after everything in the recess)
  Wn += `<path d="${polyD(wallR)} ${polyD(holeS)}" fill="${mix(M.whitewash, M.whitewashS, 0.3)}" fill-rule="evenodd" ${sk(3)}/>`;
  // stone surround stroke on the opening (cold rim at threat)
  if (o.rim > 0.02) Wn += `<path d="${polyD(holeS)}" fill="none" stroke="${M.rim}" stroke-width="${n(3 + 1.5 * o.rim)}" stroke-linejoin="round" opacity="${n(0.85 * o.rim)}"/>`;
  Wn += plaster(c, "right", 60, 5);
  // the window group is the right wall: it sits behind the bed and the people, in front of the Banshee layer
  B += Wn;
  B += objs.filter((q) => !q.fr).sort((a, b) => b.d - a.d).map((q) => q.s).join("");
  F += objs.filter((q) => q.fr).sort((a, b) => b.d - a.d).map((q) => q.s).join("");

  // ---- window info for the people layers
  const lowS = low, glassTop = lowS[0], glassBot = lowS[3], face = quadPt(lowS, 0.5, 0.5);
  const winInfo = {
    glass: lowS, sash: fr, clip: `${polyD(holeS)}`, aperture: holeS,
    glassPx: { cx: face.x, cy: face.y, w: Math.hypot(lowS[1].x - lowS[0].x, lowS[1].y - lowS[0].y), h: Math.hypot(glassBot.x - glassTop.x, glassBot.y - glassTop.y) },
    crack: o.open > 0.01 ? [sp(c, [G.S(1, G.yT)])[0], sp(c, [[ROOM.x1, G.yT, OPEN[0]]])[0], sp(c, [[ROOM.x1, G.yB, OPEN[0]]])[0], sp(c, [G.S(1, G.yB)])[0]] : null,
    face: { x: face.x, y: face.y, h: Math.hypot(glassBot.x - glassTop.x, glassBot.y - glassTop.y) }, at: (u, v) => quadPt(lowS, u, 1 - v), s: PC(c, WIN.glassX, 1.2, WIN.zc).s,
    gap: winGap(o.open),
  };
  const slots = { tongs: PC(c, TONGS.X, TONGS.Y, TONGS.Z), chair: PC(c, CHAIR.X, CHAIR.seat, CHAIR.Z), bed: PC(c, 2.0, BED.mat, 3.8), pillow: PC(c, 2.43, BED.mat + 0.1, 3.85), sill: PC(c, CANDLE.X, SILL.Y, WIN.zc), comb: PC(c, 2.78, SILL.Y, 3.7), fire: PC(c, -1.65, 0.45, 4.7), nora: PC(c, 2.4, 0.74, 4.03), face: PC(c, WIN.glassX, 1.19, WIN.zc) };

  // ================= LIGHT: multiply shade with holes where the light is, then warm / cold screens
  const fo = PC(c, -1.65, 0.5, 4.8), ff = PC(c, -1.4, 0, 4.2), fs = clamp(1.3 * fo.s, 200, 380), wc = PC(c, WIN.glassX, 1.2, WIN.zc), cf = PC(c, CANDLE.X, CANDLE.Y + 0.1, CANDLE.Z), rad = fs * (0.75 + 0.25 * fire) * flick;
  const shadeBase = o.shade ?? (night ? 0.4 : 0);
  const mid = `bsm${UID++}`;
  if (shadeBase > 0.001) {
    L += `<mask id="${mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>`;
    if (fire > 0.02) L += `<ellipse cx="${n(ff.x)}" cy="${n(ff.y)}" rx="${n(rad * 1.25)}" ry="${n(rad * 0.62)}" fill="url(#bsHole)" opacity="${n(clamp(fire * 1.2))}"/><circle cx="${n(fo.x)}" cy="${n(fo.y)}" r="${n(rad * 1.1)}" fill="url(#bsHole)" opacity="${n(fire)}"/>`;
    if (o.candle > 0.02) L += `<circle cx="${n(cf.x)}" cy="${n(cf.y)}" r="${n(Math.min(0.55 * cf.s, 300))}" fill="url(#bsHole)" opacity="${n(0.8 * o.candle)}"/>`;
    // moonlight from the window: a cold wash on the bed, the floor beneath it, the glass itself
    L += `<circle cx="${n(wc.x)}" cy="${n(wc.y)}" r="${n(Math.min(0.9 * wc.s, 520))}" fill="url(#bsHole)" opacity="0.55"/>`;
    L += `</mask><rect width="${W}" height="${H}" fill="#1a1440" opacity="${n(shadeBase)}" mask="url(#${mid})" style="mix-blend-mode:multiply"/>`;
  }
  { const lift = o.lift ?? (night ? 0.2 * clamp(TH) : 0); if (lift > 0.001) L += `<rect width="${W}" height="${H}" fill="${mix(M.rim, M.whitewash, 0.4)}" opacity="${n(lift)}" ${scr}/>`; }
  // fire: wall circle + glow at the opening + floor ellipse 2:1 (~260 px), flicker seeded
  if (fire > 0.02) {
    const pb = night ? (TH <= 0 ? 0.62 : lerp(0.62, 0.35, TH)) : 0.3;
    L += `<circle cx="${n(fo.x)}" cy="${n(fo.y)}" r="${n(rad)}" fill="url(#bsPool)" opacity="${n(pb * fire * flick * 1.05)}" ${scr}/><ellipse cx="${n(ff.x)}" cy="${n(ff.y)}" rx="${n(rad)}" ry="${n(rad / 2)}" fill="url(#bsPool)" opacity="${n(pb * fire * flick)}" ${scr}/><circle cx="${n(fo.x)}" cy="${n(fo.y + 0.1 * fo.s)}" r="${n(0.6 * fo.s)}" fill="url(#bsGlow)" opacity="${n(fire * flick * 0.85)}" ${scr}/>`;
    for (let i = 0; i < 16; i++) { const a = hash(i + 870) * 6.28 + t * (0.1 + 0.15 * hash(i + 880)), rr = 0.2 + 0.8 * hash(i + 890), p = PC(c, -1.65 + Math.cos(a) * rr * 1.2, 0.9 + Math.sin(a * 1.3 + i) * rr * 0.6, 4.3 - 0.9 * hash(i + 900)); L += `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(Math.max(1.1, (0.004 + 0.006 * hash(i + 910)) * p.s))}" fill="${M.fire}" opacity="${n(fire * (0.25 + 0.5 * hash(i + 920)) * (0.6 + 0.4 * Math.sin(t * 2 + i)))}" ${scr}/>`; }
  }
  if (o.candle > 0.02) L += `<circle cx="${n(cf.x)}" cy="${n(cf.y)}" r="${n(0.5 * cf.s)}" fill="url(#bsGlow)" opacity="${n(0.7 * o.candle * flick)}" ${scr}/>`;
  // cold: rim glow on the window at threat; a moonlight wash on the bed
  if (night) {
    if (o.rim > 0.02) L += `<circle cx="${n(wc.x)}" cy="${n(wc.y)}" r="${n(0.75 * wc.s)}" fill="url(#bsCold)" opacity="${n(0.5 * o.rim)}" ${scr}/>`;
    const bp = PC(c, 2.0, BED.mat, 3.8);
    L += `<ellipse cx="${n(bp.x)}" cy="${n(bp.y - 0.05 * bp.s)}" rx="${n(0.9 * bp.s)}" ry="${n(0.36 * bp.s)}" fill="url(#bsCold)" opacity="${n(0.2 + 0.2 * o.rim)}" ${scr}/>`;
  }
  // morning: the sun shaft from the window across the empty chair, dust motes
  if (o.sun > 0.01) {
    const g0 = [[ROOM.x1, G.yT, OPEN[1]], [ROOM.x1, G.yT, OPEN[0]], [ROOM.x1, G.yB, OPEN[0]], [ROOM.x1, G.yB, OPEN[1]]], land = [[-0.7, 0, 3.15], [-1.9, 0, 3.15], [-1.9, 0, 4.05], [-0.7, 0, 4.05]];
    const hl = hull(sp(c, g0).concat(sp(c, land)));
    L += `<polygon points="${pts(hl)}" fill="${M.sun}" opacity="${n(0.2 * o.sun)}" ${scr}/>`;
    L += `<polygon points="${pts(sp(c, land))}" fill="${M.sun}" opacity="${n(0.42 * o.sun)}" ${scr}/><path d="${lineD(sp(c, [[-1.3, 0.001, 3.15], [-1.3, 0.001, 4.05]]))} ${lineD(sp(c, [[-0.7, 0.001, 3.6], [-1.9, 0.001, 3.6]]))}" stroke="#a07a8a" stroke-width="5" opacity="${n(0.4 * o.sun)}" fill="none"/>`;
    const dn = Math.round(24 * clamp(o.dust));
    for (let i = 0; i < dn; i++) { const u = hash(i + 800), v = hash(i + 810), a = sp(c, [[ROOM.x1, lerp(G.yB, G.yT, v), lerp(OPEN[0], OPEN[1], u)]])[0], b = sp(c, [[lerp(-0.7, -1.9, v), 0.2, lerp(3.15, 4.05, u)]])[0], w = hash(i + 820), p = { x: lerp(a.x, b.x, w) + Math.sin(t * 0.7 + i) * 6, y: lerp(a.y, b.y, w) - ((t * 6 * (0.5 + hash(i))) % 30) }; L += `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(1.3 + 2 * hash(i + 830))}" fill="#fff0b0" opacity="${n(o.sun * (0.35 + 0.4 * Math.sin(t + i) ** 2))}" ${scr}/>`; }
  }
  return { outside: OUT, back: B, front: F, light: L, window: winInfo, slots };
}

// ================================================================ shared outdoor pieces
function skyRect(y0, y1) { const id = `bsg${UID++}`; return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(y0)}" x2="0" y2="${n(y1)}">${[M.sky0, M.sky1, M.sky2, M.sky3, M.sky4].map((c, i) => `<stop offset="${[0, 0.3, 0.55, 0.78, 1][i]}" stop-color="${c}"/>`).join("")}</linearGradient><rect x="0" y="${n(y0)}" width="${W}" height="${n(y1 - y0 + 2)}" fill="url(#${id})"/>`; }
const star4 = (x, y, r, col, op, rot = 0) => { const q = r * 0.28; return `<path d="M0,${n(-r)} L${n(q)},${n(-q)} L${n(r)},0 L${n(q)},${n(q)} L0,${n(r)} L${n(-q)},${n(q)} L${n(-r)},0 L${n(-q)},${n(-q)} Z" fill="${col}" opacity="${n(op)}" transform="translate(${n(x)},${n(y)}) rotate(${n(rot)})"/>`; };
// the exterior sky: gradient to the horizon, stars, thin clouds, the big moon (night) or a pale haze (day)
export function sky(c, t, o = {}) {
  const hz = o.horizon ?? c.h0, [mx, my, R] = o.moon || [800, 330, 140];
  let s = skyRect(-20, hz + 30);
  if (MODE === "night" && o.stars !== false) for (let i = 0; i < 40; i++) { const x = hash(i) * W, y = hash(i + 50) * hz * 0.75, r = 1.6 + hash(i + 99) ** 2 * 4, tw = 0.6 + 0.4 * Math.sin(t * (1.5 + hash(i + 3) * 3) + i); s += star4(x, y, r, "#fff6e0", (0.3 + 0.6 * hash(i + 7)) * tw, jit(i + 7, 20)); }
  if (MODE === "night") {
    for (let i = 0; i < 3; i++) { const y = 200 + i * 170 + 40 * hash(i + 9), x = ((hash(i + 13) * 1500 + t * (6 + 4 * hash(i))) % 1700) - 350, w = 340 + 260 * hash(i + 4); s += `<path d="M${n(x)},${n(y)} q${n(w * 0.2)},-26 ${n(w * 0.45)},-8 q${n(w * 0.18)},-22 ${n(w * 0.4)},-2 q${n(w * 0.1)},9 ${n(w * 0.15)},16 q${n(-w * 0.5)},12 ${n(-w)},-6 Z" fill="${mix(M.sky3, M.sky1, 0.4)}" opacity="${n(0.4 + 0.2 * hash(i + 2))}"/>`; }
    const ring = (r, seed) => blob(Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2, rr = r * (1 + jit(seed + i, 0.016)); return { x: mx + Math.cos(a) * rr, y: my + Math.sin(a) * rr }; }));
    s += `<path d="${ring(R * 2.3, 11)}" fill="${M.moon}" opacity="0.04"/><path d="${ring(R * 1.7, 14)}" fill="${M.moon}" opacity="0.06"/><path d="${ring(R * 1.3, 12)}" fill="${M.moon}" opacity="0.09"/><path d="${ring(R, 13)}" fill="${M.moon}"/>`;
    const ms = mix(M.moon, M.sky3, 0.3);
    for (const [ax, ay, r] of [[-0.32, -0.3, 0.17], [0.2, 0.34, 0.12], [-0.42, 0.36, 0.08], [0.32, -0.46, 0.07], [-0.08, 0.08, 0.06]]) s += `<ellipse cx="${n(mx + ax * R)}" cy="${n(my + ay * R)}" rx="${n(r * R)}" ry="${n(r * R * 0.85)}" fill="${ms}" opacity="0.75"/>`;
  } else s += `<circle cx="${mx}" cy="${my}" r="${R * 1.8}" fill="#ffffff" opacity="0.18"/><circle cx="${mx}" cy="${my}" r="${R}" fill="${M.moon}" opacity="0.5"/>`;
  return s;
}
// a bumpy far line (trees / hills): base y, amplitude
const bumpLine = (x0, x1, yb, amp, col, seed) => { let d = `M${n(x0)},${n(yb + 200)} L${n(x0)},${n(yb)}`; for (let x = x0; x <= x1; x += 18) d += ` L${n(x)},${n(yb - amp * (0.3 + 0.7 * hash(seed + Math.floor(x / 18))) - amp * 0.35 * Math.sin(x / 90 + seed))}`; return `<path d="${d} L${n(x1)},${n(yb + 200)} Z" fill="${col}"/>`; };
// a dry-stone wall face along X at depth Z, from X0 to X1, height h (rows of rounded stones; the cap row)
function dryWall(c, X0, X1, Z, h, seed, o = {}) {
  let s = shape(c, [[X0, h, Z], [X1, h, Z], [X1, 0, Z], [X0, 0, Z]], o.base || M.stoneS, seed, 3);
  const rows = Math.max(3, Math.round(h / 0.2)), rh = h / rows;
  for (let r = 0; r < rows; r++) {
    let x = X0 - hash(seed + r * 5) * 0.3, i = 0;
    while (x < X1) {
      const w = 0.28 + hash(seed + r * 37 + i) * 0.26, a = Math.max(X0, x), b = Math.min(X1, x + w), tn = hash(seed + r * 53 + i * 3);
      if (b - a > 0.05) { const j = (k) => jit(seed + r * 61 + i * 7 + k, 0.02); s += flat(c, [[a + j(1), (r + 1) * rh + j(2), Z], [b + j(3), (r + 1) * rh + j(4), Z], [b + j(5), r * rh + j(6), Z], [a + j(7), r * rh + j(8), Z]], tn < 0.3 ? mix(M.stoneS, M.stone, 0.3) : tn < 0.6 ? M.stone : mix(M.stone, "#ffffff", 0.08), `stroke="${INK}" stroke-width="${n(o.sw ?? 2)}" stroke-opacity="0.8" stroke-linejoin="round"`); }
      x += w; i++;
    }
  }
  return s;
}
const mistPatch = (x, y, rx, ry, a) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="url(#bsMistR)" opacity="${n(clamp(a))}"/>`;
const night = () => MODE === "night";

// ================================================================ SET 3: the cottage outside at night
export const HOUSE = { x0: -3.6, x1: 3.6, Z: 10, wall: 2.1, ridge: 3.6, windows: [-2.6, -1.0, 1.0], door: 2.5, win: { w: 0.55, h: 0.6, y0: 0.8 } };
export function exterior(c, t, st = {}) {
  const o = { mist: 1, passes: 0, glow: 1, fig: 0, shade: 0, moon: [800, 330, 140], ...st }, Hs = HOUSE, Zw = Hs.Z, hz = c.h0;
  let B = sky(c, t, { moon: o.moon, horizon: hz }), L = "", F = "";
  const dk = mix(M.grass, INK, 0.35);
  // far hills + tree line, the field
  B += bumpLine(-20, W + 20, hz + 4, 26, mix(M.grass, M.sky3, 0.2), 3) + bumpLine(-20, W + 20, hz + 14, 16, dk, 11);
  B += `<rect x="0" y="${n(hz + 16)}" width="${W}" height="${H}" fill="${M.grass}"/>`;
  for (let i = 0; i < 16; i++) { const Z = 3 + hash(i + 40) * 40, X = jit(i + 90, 18), p = PC(c, X, 0, Z); B += `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(p.s * (0.8 + 2 * hash(i + 70)))}" ry="${n(p.s * 0.12)}" fill="${i % 2 ? mix(M.grass, INK, 0.25) : mix(M.grass, M.sky3, 0.12)}" opacity="0.7"/>`; }
  // dry-stone walls running off: the far field wall, the left wall receding
  B += dryWall(c, -30, 30, 26, 1.1, 301, { sw: 1.5 });
  { const rows = 5; let s2 = ""; const q = [[-5.2, 1.1, 5], [-4.4, 1.1, 5], [-4.4, 0, 5], [-5.2, 0, 5]];
    // the receding wall: a top strip and a face, stones as rounded rects scaled by depth
    const face = []; for (let Z = 5; Z <= 30; Z += 1.25) face.push(Z);
    for (let i = 0; i < face.length - 1; i++) { const Za = face[i], Zb = face[i + 1], tn = hash(i + 310); s2 += flat(c, [[-5, 1.1, Za], [-5, 1.1, Zb], [-5, 0, Zb], [-5, 0, Za]], tn < 0.4 ? mix(M.stone, M.stoneS, 0.4) : M.stone, `stroke="${INK}" stroke-width="2" stroke-opacity="0.8"`); for (let r = 1; r < 4; r++) s2 += `<path d="${lineD(sp(c, [[-5, r * 0.28, Za], [-5, r * 0.28 + jit(i * 7 + r, 0.03), Zb]]))}" stroke="${INK}" stroke-width="1.6" opacity="0.5" fill="none"/>`; }
    s2 += flat(c, [[-5, 1.1, 5], [-4.55, 1.1, 5], [-4.55, 1.1, 30], [-5, 1.1, 30]], mix(M.stone, M.sky3, 0.15), `stroke="${INK}" stroke-width="2"`);
    B += s2; }
  // the lone hawthorn, bent (flat shapes): trunk, crown blobs, a few berries
  { const p = PC(c, -6.2, 0, 15), k = p.s, tw = 0.12 * k; let s3 = `<path d="M${n(p.x - tw)},${n(p.y)} Q${n(p.x - tw * 0.4)},${n(p.y - 1.6 * k)} ${n(p.x + 0.9 * k)},${n(p.y - 2.5 * k)} L${n(p.x + 0.95 * k)},${n(p.y - 2.35 * k)} Q${n(p.x + tw * 1.6)},${n(p.y - 1.4 * k)} ${n(p.x + tw)},${n(p.y)} Z" fill="${mix(M.thatchS, INK, 0.35)}" ${sk(3)}/>`;
    s3 += `<path d="M${n(p.x + 0.2 * k)},${n(p.y - 1.5 * k)} Q${n(p.x - 0.5 * k)},${n(p.y - 2 * k)} ${n(p.x - 1.0 * k)},${n(p.y - 2.1 * k)}" stroke="${mix(M.thatchS, INK, 0.35)}" stroke-width="${n(0.06 * k)}" fill="none" stroke-linecap="round"/>`;
    for (const [ax, ay, r, i] of [[1.0, -2.7, 1.1, 0], [0.2, -2.4, 0.9, 1], [1.7, -2.5, 0.8, 2], [-0.9, -2.2, 0.7, 3], [0.8, -3.1, 0.7, 4]]) s3 += `<path d="${blob(Array.from({ length: 9 }, (_, j) => { const a = j / 9 * 6.283, rr = r * k * (1 + jit(j + i * 9 + 330, 0.18)); return { x: p.x + ax * k + Math.cos(a) * rr, y: p.y + ay * k + Math.sin(a) * rr * 0.7 }; }))}" fill="${i % 2 ? dk : mix(M.grass, INK, 0.5)}" ${sk(2.4)}/>`;
    B += s3; }
  // mist bands in layers (param mist, slow drift)
  const mk = clamp(o.mist) * M.mistA * 2.4;
  const mistLayer = (Z, hgt, a, seed) => { let s4 = ""; const p = PC(c, 0, 0, Z); for (let i = 0; i < 5; i++) { const x = ((hash(seed + i) * 1.6 - 0.3) * W + t * (6 + 5 * hash(seed + i + 5)) * (hz > 0 ? 1 : 1)) % (W * 1.4) - W * 0.2; s4 += mistPatch(x, p.y - hgt * 0.2 * p.s, 330 + 160 * hash(seed + i + 9), hgt * p.s * 0.55, mk * a); } return s4; };
  B += mistLayer(40, 0.9, 0.9, 400) + mistLayer(24, 0.9, 0.8, 410);
  // the cottage: whitewashed wall, thick rounded thatch with rope netting and stones, chimney
  const gx = (X, Y) => PC(c, X, Y, Zw), wall = [gx(Hs.x0, Hs.wall), gx(Hs.x1, Hs.wall), gx(Hs.x1, 0), gx(Hs.x0, 0)];
  B += `<path d="M${n(gx(Hs.x0, 0).x)},${n(gx(Hs.x0, 0).y)} L${n(gx(Hs.x1, 0).x)},${n(gx(Hs.x1, 0).y)}" stroke="${INK}" stroke-width="3"/>`;
  B += `<polygon points="${pts(wall)}" fill="${M.whitewash}" ${sk(3)}/>`;
  for (let i = 0; i < 9; i++) { const a = gx(lerp(Hs.x0, Hs.x1, hash(i + 450)), lerp(0.1, 1.7, hash(i + 451))); B += `<ellipse cx="${n(a.x)}" cy="${n(a.y)}" rx="${n(0.3 * a.s * (0.4 + hash(i + 452)))}" ry="${n(0.12 * a.s * (0.4 + hash(i + 453)))}" fill="${M.whitewashS}" opacity="0.2"/>`; }
  B += `<polygon points="${pts([gx(Hs.x0, 0.35), gx(Hs.x1, 0.35), gx(Hs.x1, 0), gx(Hs.x0, 0)])}" fill="${M.whitewashS}" opacity="0.35"/>`;
  // windows (3) + half-door
  const winAt = [];
  Hs.windows.forEach((X, i) => {
    const w = Hs.win, q = [gx(X - w.w / 2, w.y0 + w.h), gx(X + w.w / 2, w.y0 + w.h), gx(X + w.w / 2, w.y0), gx(X - w.w / 2, w.y0)], lit = i === 2, g = lit ? clamp(o.glow) : 0;
    const fig = o.passes > 0.001 ? Math.abs(figureX(o.passes) - X) : 9, dim = clamp(1 - fig / 1.1), cold = clamp(0.5 * dim);
    const inner = lit ? mix(M.dark, M.fire, g * (1 - 0.5 * dim)) : mix(M.dark, M.sky1, 0.25 + cold * 0.5);
    B += `<polygon points="${pts(q)}" fill="${inner}" ${sk(3.4)}/>`;
    const m = quadPt(q, 0.5, 0.5), sc = q[1].x - q[0].x;
    B += `<path d="M${n(m.x)},${n(q[0].y)} L${n(m.x)},${n(q[3].y)} M${n(q[0].x)},${n(m.y)} L${n(q[1].x)},${n(m.y)}" stroke="${INK}" stroke-width="2.4" opacity="0.8"/>`;
    B += `<polygon points="${pts(sub(q, -0.1, 1.1, -0.06, 0))}" fill="${M.stoneS}" ${sk(2)}/><polygon points="${pts(sub(q, -0.12, 1.12, 1, 1.07))}" fill="${M.stone}" ${sk(2)}/>`;
    if (lit && g > 0.02) L += `<ellipse cx="${n(m.x)}" cy="${n(m.y + 10)}" rx="${n(sc * 1.5)}" ry="${n(sc * 1.1)}" fill="url(#bsPool)" opacity="${n(0.7 * g * (1 - 0.3 * dim))}" ${scr}/><ellipse cx="${n(m.x)}" cy="${n(gx(X, 0).y)}" rx="${n(sc * 1.6)}" ry="${n(sc * 0.4)}" fill="url(#bsPool)" opacity="${n(0.35 * g)}" ${scr}/>`;
    winAt.push({ x: m.x, y: m.y, w: Math.abs(q[1].x - q[0].x), h: Math.abs(q[3].y - q[0].y), s: gx(X, 1).s, lit });
  });
  { const X = Hs.door, dq = [gx(X - 0.45, 1.75), gx(X + 0.45, 1.75), gx(X + 0.45, 0), gx(X - 0.45, 0)];
    B += `<polygon points="${pts(dq)}" fill="${M.wood}" ${sk(3.4)}/>`; const mid = quadPt(dq, 0, 0.5), mid2 = quadPt(dq, 1, 0.5);
    B += `<path d="M${pt(mid)} L${pt(mid2)}" stroke="${INK}" stroke-width="3.4"/>`; for (let i = 1; i < 4; i++) B += `<path d="M${pt(quadPt(dq, i / 4, 0))} L${pt(quadPt(dq, i / 4, 1))}" stroke="${M.woodS}" stroke-width="1.8" opacity="0.7"/>`;
    for (const v of [0.18, 0.7]) B += `<path d="M${pt(quadPt(dq, 0.02, v))} L${pt(quadPt(dq, 0.4, v))}" stroke="${M.iron}" stroke-width="3" stroke-linecap="round"/>`;
    const kn = quadPt(dq, 0.82, 0.55); B += `<circle cx="${n(kn.x)}" cy="${n(kn.y)}" r="${n(0.025 * kn.s + 1)}" fill="${M.iron}"/>`;
    B += `<polygon points="${pts(sub(dq, -0.1, 1.1, -0.04, 0))}" fill="${M.stoneS}" ${sk(2)}/><polygon points="${pts([gx(X - 0.55, 0.06), gx(X + 0.55, 0.06), gx(X + 0.6, 0), gx(X - 0.6, 0)])}" fill="${M.stone}" ${sk(2)}/>`; }
  // thatch: a thick rounded roof (eave overhang 0.4, rope netting, stones hung at the eave)
  { const e0 = gx(Hs.x0 - 0.45, Hs.wall - 0.1), e1 = gx(Hs.x1 + 0.45, Hs.wall - 0.1), r0 = gx(Hs.x0 + 0.3, Hs.ridge + 0.25), r1 = gx(Hs.x1 - 0.3, Hs.ridge + 0.25), th = 0.38 * e0.s;
    const roof = `M${n(e0.x)},${n(e0.y + th * 0.6)} Q${n(e0.x - th * 0.5)},${n(e0.y - th * 0.2)} ${n(e0.x + th * 0.3)},${n(e0.y - th * 1.2)} L${n(r0.x - th * 0.1)},${n(r0.y + th * 0.1)} Q${n(lerp(r0.x, r1.x, 0.5))},${n(r0.y - th * 0.6)} ${n(r1.x + th * 0.1)},${n(r1.y + th * 0.1)} L${n(e1.x - th * 0.3)},${n(e1.y - th * 1.2)} Q${n(e1.x + th * 0.5)},${n(e1.y - th * 0.2)} ${n(e1.x)},${n(e1.y + th * 0.6)} Q${n(lerp(e0.x, e1.x, 0.5))},${n(e0.y + th * 1.0)} ${n(e0.x)},${n(e0.y + th * 0.6)} Z`;
    B += `<path d="${roof}" fill="${M.thatch}" ${sk(3.4)}/>`;
    const ids = `bsr${UID++}`; B += `<clipPath id="${ids}"><path d="${roof}"/></clipPath><g clip-path="url(#${ids})">`;
    for (let i = 0; i < 30; i++) { const x = lerp(e0.x, e1.x, hash(i + 500)), y0 = lerp(r0.y, e0.y + th * 0.9, hash(i + 501)); B += `<path d="M${n(x)},${n(y0)} l${n(jit(i + 502, 4))},${n(18 + 18 * hash(i + 503))}" stroke="${i % 3 ? M.thatchS : mix(M.thatch, "#ffffff", 0.12)}" stroke-width="2" opacity="0.5" stroke-linecap="round"/>`; }
    let rope = ""; for (let i = -6; i < 24; i++) { const x = lerp(e0.x, e1.x, i / 18); rope += `M${n(x)},${n(r0.y - th * 0.4)} L${n(x + (e1.x - e0.x) * 0.1)},${n(e0.y + th)} M${n(x + (e1.x - e0.x) * 0.1)},${n(r0.y - th * 0.4)} L${n(x)},${n(e0.y + th)} `; }
    B += `<path d="${rope}" stroke="${mix(M.thatchS, INK, 0.4)}" stroke-width="1.6" opacity="0.65" fill="none"/></g><path d="${roof}" fill="none" ${sk(3.4)}/>`;
    for (let i = 0; i < 14; i++) { const x = lerp(e0.x + th * 0.3, e1.x - th * 0.3, i / 13), y = lerp(e0.y, e1.y, i / 13) + th * 0.5; B += `<line x1="${n(x)}" y1="${n(y)}" x2="${n(x)}" y2="${n(y + 0.2 * th)}" stroke="${M.dark}" stroke-width="1.6"/><ellipse cx="${n(x)}" cy="${n(y + 0.3 * th)}" rx="${n(0.1 * th)}" ry="${n(0.12 * th)}" fill="${M.stone}" ${sk(1.8)}/>`; }
    const ch = gx(2.4, Hs.ridge + 0.1); B += `<polygon points="${pts([{ x: ch.x - 0.28 * ch.s, y: ch.y }, { x: ch.x + 0.28 * ch.s, y: ch.y }, { x: ch.x + 0.28 * ch.s, y: ch.y - 0.9 * ch.s }, { x: ch.x - 0.28 * ch.s, y: ch.y - 0.9 * ch.s }])}" fill="${M.whitewash}" ${sk(3)}/><rect x="${n(ch.x - 0.33 * ch.s)}" y="${n(ch.y - 0.98 * ch.s)}" width="${n(0.66 * ch.s)}" height="${n(0.12 * ch.s)}" fill="${M.stoneS}" ${sk(2.4)}/>`;
    for (let i = 0; i < 3; i++) { const ph = (t * 0.12 + i / 3) % 1; B += mistPatch(ch.x + ph * 120 + Math.sin(t + i) * 10, ch.y - (1.0 + ph * 2.2) * ch.s, 40 + ph * 70, 28 + ph * 40, 0.55 * (1 - ph) * (night() ? 0.7 : 0.4)); } }
  // the pale shape gliding past each window (the people lib draws her at `figure`), her glide point
  function figureX(p) { const xs = [-4.4, ...Hs.windows]; const k = clamp(p / 3) * 3, i = Math.min(2, Math.floor(k)); return lerp(xs[i], xs[i + 1], ease(k - i)); }
  const fx = o.passes > 0.001 ? figureX(o.passes) : Hs.windows[2], fp = PC(c, fx, 0, Zw - 0.55);
  B += mistLayer(7, 0.5, 0.7, 420);
  // foreground: path stones + a darker grass strip, low mist at the camera
  F += mistPatch(W * 0.2 + Math.sin(t * 0.2) * 60, PC(c, 0, 0, Zw - 3).y + 20, 520, 100, mk * 0.7) + mistPatch(W * 0.8 + Math.cos(t * 0.17) * 60, PC(c, 0, 0, Zw - 3).y + 60, 560, 110, mk * 0.6);
  { const lift = o.lift ?? (night() ? 0.12 * clamp(TH) : 0); if (lift > 0.001) L += `<rect width="${W}" height="${H}" fill="${M.rim}" opacity="${n(lift)}" ${scr}/>`; }
  if (o.shade > 0.001) L += `<rect width="${W}" height="${H}" fill="#1a1440" opacity="${n(o.shade)}" style="mix-blend-mode:multiply"/>`;
  if (night()) L += `<circle cx="${n(o.moon[0])}" cy="${n(o.moon[1])}" r="${n(o.moon[2] * 3)}" fill="url(#bsMoonG)" opacity="0.5" ${scr}/>`;
  return { back: B, front: F, light: L, windows: winAt, figure: { x: fp.x, y: fp.y, s: fp.s, passes: o.passes }, moon: { x: o.moon[0], y: o.moon[1], r: o.moon[2] }, horizon: hz };
}

// ================================================================ SET 4: the stile in day mist (call mood("day"))
export const STILE = { Zw: 4.0, wallH: 1.0, steps: [{ x0: -1.3, x1: -0.35, y: 0.3, z0: 3.35, z1: 4.0 }, { x0: -0.7, x1: 0.15, y: 0.62, z0: 3.6, z1: 4.4 }, { x0: -0.35, x1: 0.55, y: 0.95, z0: 3.75, z1: 4.6 }], stream: { Z: 12, w: 2.6 } };
function fern(x, y, h, col, colS, seed) { let s = ""; for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 8) + jit(seed + i, 0.08), len = h * (0.6 + 0.4 * hash(seed + i + 9)), ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len * 1.1 + len * 0.25, mx = x + Math.cos(a) * len * 0.5, my = y + Math.sin(a) * len * 0.5 - len * 0.2; s += `<path d="M${n(x)},${n(y)} Q${n(mx)},${n(my)} ${n(ex)},${n(ey)}" stroke="${INK}" stroke-width="${n(h * 0.09 + 2)}" fill="none" stroke-linecap="round"/><path d="M${n(x)},${n(y)} Q${n(mx)},${n(my)} ${n(ex)},${n(ey)}" stroke="${i % 2 ? col : colS}" stroke-width="${n(h * 0.09)}" fill="none" stroke-linecap="round" stroke-dasharray="${n(h * 0.08)} ${n(h * 0.03)}"/>`; } return s; }
function foxglove(x, y, h, seed) { let s = `<path d="M${n(x)},${n(y)} Q${n(x + h * 0.05)},${n(y - h * 0.5)} ${n(x + jit(seed, h * 0.08))},${n(y - h)}" stroke="${INK}" stroke-width="${n(h * 0.045 + 2.5)}" fill="none" stroke-linecap="round"/><path d="M${n(x)},${n(y)} Q${n(x + h * 0.05)},${n(y - h * 0.5)} ${n(x + jit(seed, h * 0.08))},${n(y - h)}" stroke="${M.grassS}" stroke-width="${n(h * 0.045)}" fill="none" stroke-linecap="round"/>`; for (let i = 0; i < 8; i++) { const u = 0.28 + i * 0.09, bx = x + h * 0.05 * u + (i % 2 ? 1 : -1) * h * 0.04, by = y - h * u, r = h * (0.05 - i * 0.003); s += `<ellipse cx="${n(bx)}" cy="${n(by)}" rx="${n(r)}" ry="${n(r * 1.3)}" fill="${mix("#b05a9a", "#ffffff", 0.1 + 0.05 * i)}" ${sk(2)} transform="rotate(${n((i % 2 ? 1 : -1) * 25)} ${n(bx)} ${n(by)})"/><circle cx="${n(bx)}" cy="${n(by + r * 0.5)}" r="${n(r * 0.3)}" fill="#5a2a5a"/>`; } return s; }
export function stile(c, t, st = {}) {
  const o = { comb: 0, mist: 1, ...st }, Zw = STILE.Zw, hz = c.h0, S = STILE;
  let B = sky(c, t, { moon: [820, 300, 110], horizon: hz }), F = "", L = "";
  // far hills with mist, the field, the stream 8 m behind the stile with flat stones and rushes
  B += bumpLine(-20, W + 20, hz + 3, 30, mix(M.grass, M.sky3, 0.5), 21) + bumpLine(-20, W + 20, hz + 12, 18, mix(M.grass, M.sky3, 0.3), 5);
  B += `<rect x="0" y="${n(hz + 16)}" width="${W}" height="${H}" fill="${M.grass}"/>`;
  for (let i = 0; i < 22; i++) { const Z = 2 + hash(i + 40) * 44, X = jit(i + 90, 14), p = PC(c, X, 0, Z); B += `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(p.s * (0.8 + 2 * hash(i + 70)))}" ry="${n(p.s * 0.12)}" fill="${i % 2 ? M.grassS : mix(M.grass, "#ffffff", 0.15)}" opacity="0.55"/>`; }
  { const Zs = zw => zw, a = S.stream.Z, b = S.stream.Z + S.stream.w, bank = [[-40, 0, a], [40, 0, a], [40, 0, b], [-40, 0, b]];
    B += flat(c, bank, mix("#8fa8b8", M.sky3, 0.35), `stroke="${INK}" stroke-width="2"`);
    for (let i = 0; i < 14; i++) { const X = -9 + i * 1.3 + jit(i + 600, 0.3), Z = a + 0.3 + hash(i + 610) * (S.stream.w - 0.6), q = PC(c, X, 0, Z); B += `<ellipse cx="${n(q.x)}" cy="${n(q.y)}" rx="${n(0.45 * q.s * (0.6 + hash(i + 620)))}" ry="${n(0.1 * q.s)}" fill="${mix(M.stone, M.sky3, 0.2)}" ${sk(2)}/>`; }
    for (let i = 0; i < 12; i++) { const X = jit(i + 630, 9), q = PC(c, X, 0, a - 0.2); B += `<path d="M${n(q.x)},${n(q.y)} q${n(jit(i + 640, 6))},${n(-0.5 * q.s)} ${n(jit(i + 650, 12))},${n(-0.9 * q.s)}" stroke="${M.grassS}" stroke-width="${n(2 + 0.02 * q.s)}" fill="none" stroke-linecap="round"/>`; }
    const q = PC(c, 0, 0, a + 1.2); for (let i = 0; i < 5; i++) B += mistPatch(((hash(i + 660) * 1.5 - 0.25) * W + t * 7 * (0.5 + hash(i + 665))) % (W * 1.4) - 60, q.y - 0.5 * q.s, 380 + 120 * hash(i + 670), 0.9 * q.s, M.mistA * 1.4 * clamp(o.mist)); }
  // the dry-stone wall across the field, the three steps of the stile
  B += dryWall(c, -30, -1.6, Zw, S.wallH, 701, { sw: 2.2 }) + dryWall(c, 0.9, 30, Zw, S.wallH, 702, { sw: 2.2 });
  B += dryWall(c, -1.6, 0.9, Zw, S.wallH - 0.05, 703, { sw: 2.2, base: M.stoneS });
  B += flat(c, [[-30, S.wallH, Zw], [30, S.wallH, Zw], [30, S.wallH, Zw + 0.5], [-30, S.wallH, Zw + 0.5]], mix(M.stone, M.sky3, 0.2), `stroke="${INK}" stroke-width="2"`);
  S.steps.forEach((s0, i) => { B += box(c, s0.x0, s0.x1, s0.y - 0.12, s0.y, s0.z0, s0.z1, { front: mix(M.stone, M.stoneS, 0.2), top: mix(M.stone, "#ffffff", 0.12), side: M.stoneS }, 710 + i, 3); });
  // moss + wet sheen on the top step, drops
  { const s0 = S.steps[2]; B += flat(c, ring3((s0.x0 + s0.x1) / 2 - 0.05, s0.y + 0.002, (s0.z0 + s0.z1) / 2 + 0.1, 0.34, 0.26, 12, 720, 0.12), mix("#5a8a3a", M.grass, 0.3), 'opacity="0.9"');
    B += flat(c, ring3((s0.x0 + s0.x1) / 2 + 0.2, s0.y + 0.003, (s0.z0 + s0.z1) / 2 - 0.1, 0.12, 0.09, 10, 730, 0.2), "#ffffff", 'opacity="0.35"');
    for (let i = 0; i < 12; i++) { const p = PC(c, lerp(s0.x0 + 0.1, s0.x1 - 0.1, hash(i + 740)), s0.y + 0.004, lerp(s0.z0 + 0.1, s0.z1 - 0.1, hash(i + 741))); B += `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(Math.max(1.4, 0.006 * p.s))}" fill="#ffffff" opacity="0.7"/>`; } }
  // ferns and foxgloves at the foot of the wall
  for (let i = 0; i < 9; i++) { const X = -3.2 + i * 0.8 + jit(i + 800, 0.25), p = PC(c, X, 0, Zw - 0.5 - hash(i + 810) * 0.5); if (i === 3 || i === 4) continue; B += i % 3 === 1 ? foxglove(p.x, p.y, 1.1 * p.s, i + 820) : fern(p.x, p.y, 0.7 * p.s, M.grass, M.grassS, i + 830); }
  for (let i = 0; i < 5; i++) { const p = PC(c, 1.1 + i * 0.7 + jit(i + 850, 0.2), 0, Zw - 0.5 - hash(i + 855) * 0.4); B += i % 2 ? fern(p.x, p.y, 0.7 * p.s, M.grass, M.grassS, i + 860) : foxglove(p.x, p.y, 1.2 * p.s, i + 870); }
  // front mist
  F += mistPatch(W * 0.3 + Math.sin(t * 0.16) * 50, PC(c, 0, 0, Zw - 1.3).y, 560, 130, M.mistA * 1.1 * clamp(o.mist)) + mistPatch(W * 0.85 + Math.cos(t * 0.13) * 50, PC(c, 0, 0, Zw - 0.8).y + 30, 480, 110, M.mistA * clamp(o.mist));
  const top = S.steps[2], slots = { comb: PC(c, (top.x0 + top.x1) / 2 + 0.05, top.y, (top.z0 + top.z1) / 2), hand: PC(c, top.x1 - 0.12, top.y, top.z0 + 0.2), sit: PC(c, 0.9, 0.2, S.stream.Z - 0.3), stone: PC(c, 0.9, 0.2, S.stream.Z - 0.3) };
  // the sitting stone by the water (shot 8)
  B += flat(c, ring3(0.9, 0.001, S.stream.Z - 0.3, 0.8, 0.45, 12, 880, 0.1), M.stoneS, 'opacity="0.35"') + box(c, 0.45, 1.35, 0, 0.32, S.stream.Z - 0.55, S.stream.Z - 0.05, { front: M.stone, top: mix(M.stone, "#ffffff", 0.12), side: M.stoneS }, 880, 3);
  return { back: B, front: F, light: L, slots };
}

// ================================================================ SET 5: your street, today (night after rain)
export const STREET = { houseX: 4.6, lampX: 2.4, lamps: [6, 20, 34], carX0: -3.8, carX1: -2.0 };
export function street(c, t, st = {}) {
  const o = { shoes: 0, stop: 0, hair: 0, far: 0, walking: false, ...st }, hz = c.h0, S = STREET, orange = "#ffb060";
  const base = mix("#241a48", "#101a40", 0.5);
  let B = `<rect width="${W}" height="${H}" fill="${mix(M.sky1, "#2a2a5a", 0.4)}"/>` + skyRect(-20, hz + 40), F = "", L = "";
  // sodium haze on the cloud base
  B += `<ellipse cx="${W * 0.4}" cy="${hz - 40}" rx="${W * 0.8}" ry="260" fill="url(#bsSodium)" opacity="0.28"/>`;
  if (night()) for (let i = 0; i < 14; i++) B += star4(hash(i) * W, hash(i + 50) * hz * 0.55, 1.4 + hash(i + 99) * 2.4, "#fff6e0", 0.4 + 0.4 * hash(i + 7));
  // the road and the pavements (wet): fills + the kerb lines + slab joints
  const road = [[-2.2, 0, 1], [2.2, 0, 1], [2.2, 0, 70], [-2.2, 0, 70]];
  B += `<rect x="0" y="${n(hz)}" width="${W}" height="${H}" fill="#1a2040"/>`;
  B += flat(c, [[-30, 0, 0.3], [30, 0, 0.3], [30, 0, 80], [-30, 0, 80]], "#1c2448");
  B += flat(c, road, "#232c52") + flat(c, [[2.2, 0, 0.3], [S.houseX, 0, 0.3], [S.houseX, 0, 80], [2.2, 0, 80]], "#3a4472", `stroke="${INK}" stroke-width="2"`) + flat(c, [[-S.houseX, 0, 0.3], [-2.2, 0, 0.3], [-2.2, 0, 80], [-S.houseX, 0, 80]], "#33406a", `stroke="${INK}" stroke-width="2"`);
  for (let Z = 0.8; Z < 60; Z += 1.1) { B += `<path d="${lineD(sp(c, [[2.2, 0, Z], [S.houseX, 0, Z]]))}" stroke="${INK}" stroke-width="${n(Math.max(1, 2.4 - Z * 0.04))}" opacity="0.5"/><path d="${lineD(sp(c, [[-S.houseX, 0, Z], [-2.2, 0, Z]]))}" stroke="${INK}" stroke-width="${n(Math.max(1, 2.4 - Z * 0.04))}" opacity="0.5"/>`; }
  for (let Z = 3; Z < 70; Z += 4.5) B += `<path d="${lineD(sp(c, [[0, 0, Z], [0, 0, Z + 1.8]]))}" stroke="#8a90b0" stroke-width="${n(Math.max(1.2, 6 - Z * 0.1))}" opacity="0.55"/>`;
  // terraced house fronts on the right: brick / render in muted colours, windows, doors, one lit window
  const hcols = ["#5a3a4a", "#4a4a6a", "#6a4a40", "#3a4a5a", "#5a4a5a", "#4a3a50"];
  for (let h = 0; h < 7; h++) {
    const z0 = 3 + h * 6.5, z1 = z0 + 6.5, X = S.houseX, y1 = 6.2, col = hcols[h % 6];
    B += shape(c, [[X, y1, z0], [X, y1, z1], [X, 0, z1], [X, 0, z0]], mix(col, M.sky3, 0.12), 900 + h, 2.6);
    B += flat(c, [[X, y1 + 0.5, z0], [X, y1 + 0.5, z1], [X, y1, z1], [X, y1, z0]], mix(col, INK, 0.45), `stroke="${INK}" stroke-width="2"`);
    for (const [zc, yb, lit, i] of [[z0 + 1.6, 3.4, h === 2 ? 1 : 0, 0], [z0 + 4.9, 3.4, 0, 1], [z0 + 4.9, 1.0, 0, 2]]) { const q = [[X - 0.01, yb + 1.7, zc - 0.55], [X - 0.01, yb + 1.7, zc + 0.55], [X - 0.01, yb, zc + 0.55], [X - 0.01, yb, zc - 0.55]]; B += flat(c, q, lit ? mix("#ffb060", "#ffffff", 0.2) : mix(M.sky1, "#0a0f28", 0.5), `stroke="${INK}" stroke-width="2.4"`); if (lit) { const m = sp(c, [[X, yb + 0.85, zc]])[0]; if (m) L += `<ellipse cx="${n(m.x)}" cy="${n(m.y)}" rx="${n(1.6 * m.s)}" ry="${n(1.8 * m.s)}" fill="url(#bsSodium)" opacity="0.5" ${scr}/>`; } }
    B += flat(c, [[X - 0.01, 2.4, z0 + 1.0], [X - 0.01, 2.4, z0 + 2.2], [X - 0.01, 0.15, z0 + 2.2], [X - 0.01, 0.15, z0 + 1.0]], mix(col, INK, 0.3), `stroke="${INK}" stroke-width="2.4"`);
    B += `<path d="${lineD(sp(c, [[X, y1 + 0.5, z0], [X, y1 + 0.5, z0]]))}" stroke="${INK}" stroke-width="2"/>`;
  }
  // bin + the parked car's edge
  B += box(c, 3.7, 4.25, 0, 1.0, 5.2, 5.8, { front: "#2a5a4a", top: "#2a5a4a", side: "#1f4438" }, 940) + box(c, 3.66, 4.29, 0.98, 1.06, 5.16, 5.84, { front: "#1f4438", top: "#2a5a4a" }, 941);
  { const X0 = S.carX0, X1 = S.carX1; B += box(c, X0, X1, 0.28, 0.95, 5.5, 10.5, { front: "#2a3a6a", top: "#3a4a7a", side: "#243060" }, 950) + box(c, X0 + 0.1, X1 - 0.1, 0.95, 1.4, 6.4, 9.3, { front: "#2a3a6a", top: "#3a4a7a", side: "#1c2a56" }, 951);
    for (const Z of [6.4, 9.3]) { const w = PC(c, X1, 0.32, Z), r = 0.32 * w.s; B += `<ellipse cx="${n(w.x)}" cy="${n(w.y)}" rx="${n(r * 0.4)}" ry="${n(r)}" fill="#12141e" ${sk(3)}/>`; }
    const gq = [[X1 + 0.002, 1.32, 7.0], [X1 + 0.002, 1.32, 9.0], [X1 + 0.002, 1.0, 9.1], [X1 + 0.002, 1.0, 6.7]]; B += flat(c, gq, mix(M.sky1, "#0a0f28", 0.4), `stroke="${INK}" stroke-width="2"`); }
  // streetlamps: pole + arm + the sodium head; wet reflections below (vertical streaks), pools on the road/pavement
  S.lamps.forEach((Z, i) => {
    const X = S.lampX + 1.0, top = PC(c, X, 6.3, Z), foot = PC(c, X, 0, Z), hd = PC(c, X - 1.4, 6.5, Z), pw = Math.max(2, 0.07 * foot.s);
    B += `<path d="M${n(foot.x)},${n(foot.y)} L${n(top.x)},${n(top.y)} Q${n(top.x - 0.5 * top.s)},${n(top.y - 0.6 * top.s)} ${n(hd.x)},${n(hd.y)}" stroke="${INK}" stroke-width="${n(pw + 3)}" fill="none" stroke-linecap="round"/><path d="M${n(foot.x)},${n(foot.y)} L${n(top.x)},${n(top.y)} Q${n(top.x - 0.5 * top.s)},${n(top.y - 0.6 * top.s)} ${n(hd.x)},${n(hd.y)}" stroke="#3a3f5a" stroke-width="${n(pw)}" fill="none" stroke-linecap="round"/>`;
    B += `<ellipse cx="${n(hd.x)}" cy="${n(hd.y)}" rx="${n(0.34 * hd.s)}" ry="${n(0.14 * hd.s)}" fill="${orange}" ${sk(2.6)}/>`;
    const pool = PC(c, 0.4, 0, Z - 0.6), a = [6, 0.7, 0.5][i], rx = 4.2 * pool.s * (i ? 0.7 : 1);
    L += `<ellipse cx="${n(pool.x)}" cy="${n(pool.y)}" rx="${n(rx)}" ry="${n(rx * 0.28)}" fill="url(#bsSodium)" opacity="${n(i ? 0.8 : 0.95)}" ${scr}/><circle cx="${n(hd.x)}" cy="${n(hd.y)}" r="${n(1.0 * hd.s)}" fill="url(#bsSodium)" opacity="${n(i ? 0.7 : 0.9)}" ${scr}/>`;
    L += `<rect x="${n(hd.x - 0.14 * hd.s)}" y="${n(hd.y)}" width="${n(0.28 * hd.s)}" height="${n(Math.min(H - hd.y, 6.5 * hd.s))}" fill="${orange}" opacity="${n(0.2 - 0.04 * i)}" ${scr}/>`;
  });
  // puddles: sky and sodium reflections, ripples
  const pud = [[-0.6, 3.3, 0.9, 0.45], [1.2, 6.5, 1.1, 0.7], [-1.4, 9, 1.4, 0.8], [0.4, 14, 1.3, 0.5], [1.6, 4.4, 0.6, 0.3], [-0.2, 18, 1.2, 0.5]];
  pud.forEach(([X, Z, rx, rz], i) => { B += flat(c, ring3(X, 0.002, Z, rx, rz, 16, 960 + i * 20, 0.1), mix("#5a6aa0", orange, i === 0 || i === 1 ? 0.4 : 0.18), `stroke="${INK}" stroke-width="2" stroke-opacity="0.5" opacity="0.95"`); const q = PC(c, X, 0, Z); B += `<ellipse cx="${n(q.x + 4)}" cy="${n(q.y)}" rx="${n(rx * q.s * 0.35)}" ry="${n(rz * q.s * 0.2)}" fill="#ffffff" opacity="0.18"/>`; const rr = (t * 0.7 + i * 0.3) % 1; B += `<ellipse cx="${n(q.x - 0.2 * rx * q.s)}" cy="${n(q.y)}" rx="${n(rx * q.s * 0.5 * rr)}" ry="${n(rz * q.s * 0.5 * rr * 0.6)}" fill="none" stroke="#ffffff" stroke-width="1.4" opacity="${n(0.4 * (1 - rr))}"/>`; });
  // the white hair in the puddle (shot 41): long strands, only with `hair`
  const pq = PC(c, -0.6, 0, 3.3);
  if (o.hair > 0.01) for (let i = 0; i < 9; i++) { const sx = pq.x - 0.5 * pq.s * 0.5 + i * 0.12 * pq.s * 0.5, d = 0.9 * pq.s * 0.5 * o.hair; B += `<path d="M${n(sx)},${n(pq.y + jit(i + 970, 6))} q${n(d * 0.4)},${n(jit(i + 971, 0.14 * pq.s * 0.4))} ${n(d)},${n(jit(i + 972, 0.2 * pq.s * 0.4))} t${n(d * 0.5)},${n(jit(i + 973, 0.1 * pq.s * 0.4))}" stroke="#f4f8ff" stroke-width="${n(1.4 + hash(i + 974))}" fill="none" stroke-linecap="round" opacity="0.9"/>`; }
  const comb = PC(c, 0.7, 0, 3.6), far = PC(c, 0.3, 0, 46);
  const slots = { comb: { x: comb.x, y: comb.y, s: comb.s }, far: { x: far.x, y: far.y, s: far.s, h: 1.85 * far.s }, puddle: { x: pq.x, y: pq.y, s: pq.s }, shoes: { x: W / 2, y: H - 230, k: 6.2 } };
  // far haze at the end of the street (the pale shape stands beyond the last lamp)
  L += `<ellipse cx="${n(far.x)}" cy="${n(far.y - 0.5 * far.s)}" rx="${n(160)}" ry="${n(80)}" fill="url(#bsSodium)" opacity="0.18" ${scr}/>`;
  return { back: B, front: F, light: L, slots };
}

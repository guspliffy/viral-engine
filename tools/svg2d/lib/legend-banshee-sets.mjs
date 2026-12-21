// Legend channel, The Banshee (Irish folklore): the SETS, PROPS and LIGHT (prefix BS). Typed from
// storyboards/series/legend/banshee/DESIGN-SETS.md; pattern of lib/legend-tiktik-sets.mjs (MOODS + mood(threat), sky, room() -> layers).
// World: metres, X right, Y up, Z into the picture. Camera c = {x, y, z, yaw?, f, h0}: yaw in degrees about Y (0 = looking +Z, +90 = looking +X, at
// the window wall); P-compatible: PC(c, X, Y, Z) -> {x, y, s (px per metre at that depth), d (depth)}. With yaw 0 it IS legend.mjs P().
// Sprites (hearth, dresser, cross, candle ...) are drawn in LOCAL CENTIMETRES (+y down) and laid onto a wall plane with the affine of the plane.
// Every wobble, flicker and flake is seeded (hash) or a function of t: same t gives the same frame.
//
// ROUND 2 (3 Dec 2026, FABLE-CHECK F0 + A): the inside has its own table per light state: lightState("night-calm") = W (fire + candle), "night-threat" / "relief" / "silence" = F (fire only; relief fire 0.8,
//   silence 0.5), "embers" = E (embers + moon); grade() is empty (no cold multiply). room(frame0Cam(u), t, st) is the FLAT frame-0 layout in pixels (F0 numbers in the frame0Room comment):
//   r.window.glass = the clear pane 157-923 x 524-1289 (u 0..1 left->right, v 0..1 bottom->top), r.window.face = (505, 830), r.slots.nora = (300, 1590, s 1500), r.slots.fist = (455, 1800), r.slots.sill = the candle foot (92, 1229).
//   Window: 52 x 62 cm frame, clear pane 45 x 45 (h 100-145), transom h 145-147, top lights 8 with one upright bar, glassX 2.85; iron drop bar on the screen-right stile (st.latch 0..1 lifts it, never over glass).
//   Candle = tallow stub 7 x 3.5 cm on a tin saucer (no jar). Chair = Granny's numbers + undyed knitted blanket; st.empty lays the folded shawl + red thread (ROUND 3). Props scarf and shoes are deleted.
//   Exterior: CAM.ext = travelling frame 2.8 m (windows 1.6 m apart), CAM.extWin = shot 3 close (exteriorClose). Stile cameras: CAM.stile / comb / stream / stileEmpty. Street: CAM.streetClose for shot 41; far shape slot 220 px at Z 12.6.
// ROUND 3 (3 Dec 2026, SHOT-SPEC MISSING API 1, 4, 6, 8, 9), usage one line each (details above each function at the end of the file):
//   1 bansheeShadow(c, t, { plane: "back"|"right"|"left"|"floor"|"ext", pass 0..1, dir +1|-1, h 190, op .55, part "all"|"locks" })  | room(c, t, { shadowPass: 0..1, shadow: { plane, dir, ... } }) | exterior(c, t, { shadowPass, shadow })
//   4 WORLD.chair(c, t, { rock, empty: true })  (room: empty: true, rock) lays the folded shawl + red thread, both ride the rock; { shawl: false } or { thread: false } turn them off
//   6 breathRoll(c, t, { p 0..1, open })  | room(c, t, { breath: 0..1 })      three #dfe9f5 lobes at 40 %, 20 cm in over p 0-.55, gone at p 1
//   8 prop("hearth", x, y, k, { fire, sparks: 0..1 (burst age; 0 none), sparkAt: [x, y] cm }, t)  | room(c, t, { sparks: 0..1 })
//   9 wetStile(c, t, { p }) | stile(c, t, { wet: 0..1 }) (9b);  glassWet(r.window, t, { dots: [{ u, v, p }] }) | room(c, t, { wetDots: [...] }) (15a);  sillWet(c, t, { p }) | room(c, t, { wetSill: 0..1 }) (18);  floorDrops(c, t, { x, z, p, n }) | room(c, t, { drops: { ... } })
// ============================== USAGE (v1 text below; the notes above win where they differ) ==============================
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
//   empty false (shot 38: the folded shawl + red thread on the chair, ROUND 3), shawl true (false = leave the shawl off), sun 0 (0..1 morning shaft from the window across the chair),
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
// window: glass plane X 2.85 (reveal 25 cm, splayed), frame outer 52 x 62 cm (wood 3.5), clear pane 45 x 45 (h 100-145), bar h 145-147, top lights 8 (h 147-155)
export const WIN = { wall: 2.6, glassX: 2.85, zc: 3.8, w: 0.45, h: 0.55, y0: 1.0, lowH: 0.45, sill: 0.965, frame: 0.035, eaves: 2.05, zHinge: 4.06, zFree: 3.54 };
export const SILL = { Y: 1.035, X0: 2.52, X1: 2.85 };   // the sill plank: 5 thick (top h 103.5), front face 8 cm proud of the wall
export const CANDLE = { X: 2.7, Y: 1.035, Z: 4.045 };   // tallow stub on a tin saucer at the screen-left end of the plank
export const TONGS = HEARTH.tongs;
export const CROSS = { X: 0.1, Y: 2.2, Z: 4.8 };
export const RUG = { X: 1.0, Z: 2.7, rx: 0.7, rz: 0.42 };
export const STOOL = { X: -2.15, Z: 3.3, h: 0.3 };
export const BUCKET = { X: -0.15, Z: 4.4, h: 0.28 };
export const WIN_CM = { w: 45, h: 55, lowH: 38 };

// ---------------------------------------------------------------- cameras
export const CAM = {
  window: { x: -0.8, y: 1.1, z: 3.8, yaw: 90, f: 6205, h0: 1119 },    // SET 2 frame 0: low, long lens from beside the chair (chair behind the lens): glass 0.68 m wide frame, face centre (700, 800), Nora's head y ~1590, the foot board top y ~1720
  wide: { x: 0.0, y: 1.3, z: 0.1, yaw: 0, f: 1050, h0: 1000 },
  hearth: { x: 0.6, y: 1.2, z: 1.2, yaw: -30, f: 1500, h0: 1000 },
  chair: { x: 0.5, y: 1.1, z: 1.8, yaw: -28, f: 2300, h0: 1050 },
  bed: { x: -0.2, y: 1.2, z: 2.6, yaw: 68, f: 2300, h0: 880 },
  dresser: { x: 0.1, y: 1.2, z: 1.6, yaw: 0, f: 1700, h0: 1000 },
  ext: { x: -0.8, y: 1.4, z: -2, yaw: 0, f: 4560, h0: 848 },          // shot 13: a travelling frame 2.8 m wide along the wall at 3.8 px/cm (move x between -2.0 and 0.4: a window, 1.6 m apart, is always in frame)
  extWin: { x: 0, y: 1.2, z: 0, yaw: 0, f: 1000, h0: 1044, close: true },   // shot 3: 4.3 px/cm, ground line y 1560, the window wall a 3/4 plane from x 740 (exteriorClose)
  stile: { x: 0, y: 1.3, z: 0, yaw: 0, f: 1300, h0: 580 },                 // shot 6 wide / 7: sky 30 % of the frame at most
  comb: { x: 0.1, y: 1.5, z: 0.6, yaw: 0, f: 10710, h0: -70 },             // shot 6: the top step 36 cm wide in frame (30 px/cm: the comb 330 px)
  stream: { x: 0.9, y: 0.45, z: 9.2, yaw: 0, f: 4000, h0: 780 },           // shot 8: Nora's plane 16 px/cm (the stone), the lure's plane 3.2 px/cm
  stileEmpty: { x: 0.2, y: 1.3, z: 0, yaw: 0, f: 1700, h0: 620 },
  street: { x: 0, y: 0.5, z: 0, yaw: 0, f: 1500, h0: 1030 },
  streetClose: { x: 0.7, y: 0.75, z: 2.2, yaw: 0, f: 2400, h0: -750, close: true },   // shot 41: the comb spot 3 m from the lens, comb 330 px
};
// frame 0 is a flat layout (room() hands it to frame0Room() when c.frame0): the 6 % push scales the picture about (540, 960)
export const frame0Cam = (u = 0) => ({ ...CAM.window, frame0: true, zoom: 1 + 0.06 * ease(u) });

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

// ---------------------------------------------------------------- colour: OUTSIDE = one MOODS table (threat -1 .. 0 .. 1); INSIDE = its own table keyed to the light state (W, F, E, M)
// Outside at night (A1): sky #18204f > #1c2550 > #27336b, horizon #3a4a9a, mist #a8b4e8 at 0.3, moon #e8f0ff; threat tints the mist only (#c8f0e8). No #04081a sky.
const NSKY = ["#18204f", "#1c2550", "#27336b", "#33418a", "#3a4a9a"];
const MOODS = {
  sky0: ["#2a1a4a", NSKY[0], NSKY[0]], sky1: ["#6a2f7a", NSKY[1], NSKY[1]], sky2: ["#c0507a", NSKY[2], NSKY[2]], sky3: ["#ff8a5a", NSKY[3], NSKY[3]], sky4: ["#ffc070", NSKY[4], NSKY[4]],
  moon: ["#fff0c8", "#e8f0ff", "#e8f0ff"], whitewash: ["#ffe0b0", "#7a88c8", "#6a7ab8"], whitewashS: ["#d09a70", "#4a5aa0", "#3a4a88"],
  stone: ["#c08a6a", "#5a6a9a", "#4a5a8a"], stoneS: ["#8a5a4a", "#2e3a70", "#222e60"], thatch: ["#e0a050", "#5a4a7a", "#4a4a7a"], thatchS: ["#9a6030", "#3a3060", "#2a2a58"],
  wood: ["#b0603a", "#5a3a5a", "#4a3a5a"], fire: ["#ffb040", "#ff9a30", "#ff8a3a"], rim: ["#ffd8b0", "#8ac8ff", "#bfe0ff"], grass: ["#6ab05a", "#1f3a5a", "#1a3552"], mist: ["#ffffff", "#a8b4e8", "#c8f0e8"],
};
const MIST_A = [0, 0.3, 0.3];
const DAY = { sky0: "#c8d8d0", sky1: "#d4dcd0", sky2: "#e0e2d0", sky3: "#e8e4d0", sky4: "#f0e8d0", moon: "#ffffff", whitewash: "#e8e6dc", whitewashS: "#b0aaa0", stone: "#a8a8a0", stoneS: "#6a6a70", thatch: "#b0a070", thatchS: "#706040", wood: "#8a6a4a", fire: "#ffb040", rim: "#ffffff", grass: "#5aa04a", grassS: "#2f6a3a", mist: "#ffffff", mistA: 0.45, shadow: "#8a8a98" };
const MORN = { sky0: "#ffe0a8", sky1: "#ffe4b0", sky2: "#ffe8bc", sky3: "#fff0d0", sky4: "#fff6e0", moon: "#ffffff", whitewash: "#fff0d8", whitewashS: "#a07a8a", stone: "#d0b8a0", stoneS: "#a07a8a", thatch: "#e0b070", thatchS: "#a07a60", wood: "#b07a50", fire: "#ffb040", rim: "#ffe0a0", grass: "#8ab060", grassS: "#5a8a50", mist: "#fff0d0", mistA: 0.2, shadow: "#a07a8a", sun: "#ffe0a0" };
// the inside, per light state (A1). wl/wm/ws plaster lit/mid/shade; tl/ts thatch underside; ol/os beams, bed, dresser, window wood; hl/hs hearth stone; f0/f1 flagstones near fire to far; fj joints; deep = deepest shadow
const INT_W = { wl: "#f2a052", wm: "#dc7f3c", ws: "#8a4470", tl: "#e9a03a", ts: "#a8601f", ol: "#9a5234", os: "#5f2f38", hl: "#c98a62", hs: "#7a4a5c", f0: "#b9744e", f1: "#6f4460", fj: "#4a2a50", deep: "#5a2f5e", cheekL: "#f6b060", cheekR: "#8a4470", soffit: "#5a2f5e" };
const INT_F = { wl: "#e58a42", wm: "#c06a3a", ws: "#6f3a66", tl: "#cf8a34", ts: "#8a4a26", ol: "#8a4630", os: "#4f2838", hl: "#b9785a", hs: "#6a3f58", f0: "#a9693f", f1: "#633d56", fj: "#43264a", deep: "#46284f", cheekL: "#ee9850", cheekR: "#6f3a66", soffit: "#46284f" };
const INT_E = { wl: "#4a55a6", wm: "#3a3f8a", ws: "#2a2c66", tl: "#3f4688", ts: "#2a2c66", ol: "#3a3a78", os: "#262858", hl: "#454c90", hs: "#2c2f6a", f0: "#3a4080", f1: "#2c3070", fj: "#23265a", deep: "#1f2156", cheekL: "#5560b0", cheekR: "#2a2c66", soffit: "#1f2156" };
const INTS = { W: INT_W, F: INT_F, E: INT_E };
const MORN_SYNC = null;
export const M = {};
let TH = 0, MODE = "night", IS = "W";
export function mood(arg = 0) {
  if (arg === "day" || arg === "morn") {
    MODE = arg; TH = 0; IS = "M"; const T = arg === "day" ? DAY : MORN;
    for (const k in MOODS) M[k] = T[k];
    M.mistA = T.mistA; M.grassS = T.grassS; M.shadow = T.shadow; M.sun = T.sun || "#ffe0a0";
  } else {
    MODE = "night"; TH = Math.max(-1, Math.min(1, arg)); IS = TH > 0.05 ? "F" : "W";
    for (const k in MOODS) { const m = MOODS[k]; M[k] = TH < 0 ? mix(m[1], m[0], -TH) : mix(m[1], m[2], TH); }
    M.mistA = TH < 0 ? lerp(MIST_A[1], MIST_A[0], -TH) : lerp(MIST_A[1], MIST_A[2], TH);
    M.grassS = mix(M.grass, INK, 0.45); M.shadow = mix(M.whitewashS, INK, 0.4); M.sun = "#ffe0a0";
  }
  derive();
  return M;
}
function derive() {
  M.dark = mix(M.stoneS, INK, 0.55); M.flag = mix(M.stone, M.stoneS, 0.35); M.flagS = mix(M.stoneS, INK, 0.2); M.cream = "#f0e8d8";
  M.plateB = "#3a6aa8"; M.plateW = mix("#f4f4f4", M.whitewash, 0.35); M.rush = mix(M.thatch, "#d8c070", 0.5); M.rushS = mix(M.thatchS, M.rush, 0.3);
  M.iron = mix("#2a2a34", M.stoneS, 0.2); M.woodS = mix(M.wood, INK, 0.38); M.woodL = mix(M.wood, "#ffffff", 0.18); M.glassC = mix(M.sky2, "#ffffff", 0.2);
  M.ember = mix(M.fire, "#ff3a10", 0.5);
}
// the interior table in force (night states only; morning and day keep their own tables)
export const interior = () => INTS[IS] || null;
// run an interior drawing with the inside table: plaster, thatch, wood, hearth stone, flags take the state's colours; restored after
const SWAP = ["whitewash", "whitewashS", "stone", "stoneS", "thatch", "thatchS", "wood", "dark", "flag", "flagS", "woodS", "woodL", "iron", "ember", "rush", "rushS", "plateW", "glassC"];
export function inside(fn) {
  return (...a) => {
    const T = INTS[IS]; if (MODE !== "night" || !T) return fn(...a);
    const sv = {}; for (const k of SWAP) sv[k] = M[k];
    M.whitewash = T.wm; M.whitewashS = T.ws; M.stone = T.hl; M.stoneS = T.hs; M.thatch = T.tl; M.thatchS = T.ts; M.wood = T.ol; M.dark = T.deep; M.flag = T.f0; M.flagS = T.f1;
    M.woodS = T.os; M.woodL = mix(T.ol, "#ffffff", 0.16); M.iron = mix("#2a2a34", T.os, 0.3); M.ember = mix(M.fire, "#ff3a10", 0.5);
    M.rush = mix(T.tl, "#d8c070", 0.4); M.rushS = mix(T.ts, M.rush, 0.3); M.plateW = mix("#f4f4f4", T.wl, 0.45);
    try { return fn(...a); } finally { for (const k of SWAP) M[k] = sv[k]; }
  };
}
mood(0);
export const isNight = () => MODE === "night";
export const threat = () => TH;
export const interiorState = () => IS;
// room() params per light state (shot refs in DESIGN-SETS.md). int = the inside table: W fire + candle (shots 1-16), F fire only (17-35), E embers + moon (end of 36-37), M morning
export const LIGHT_STATES = {
  "night-calm": { threat: 0, int: "W", p: { fire: 1, gutter: 0, candle: 1, rim: 0, sun: 0, shade: 0.1 } },
  "night-threat": { threat: 0.8, int: "F", p: { fire: 0.7, gutter: 0.8, candle: 0, rim: 1, sun: 0, shade: 0.12 } },
  "relief": { threat: 0.2, int: "F", p: { fire: 0.8, gutter: 0, candle: 0, rim: 0.15, sun: 0, shade: 0.03 } },
  "silence": { threat: 1, int: "F", p: { fire: 0.5, gutter: 0.3, candle: 0, rim: 1, sun: 0, shade: 0.12 } },
  "embers": { threat: 0, int: "E", p: { fire: 0.1, gutter: 0, candle: 0, rim: 0, sun: 0, shade: 0 } },
  "morning": { threat: "morn", p: { fire: 0.12, gutter: 0, candle: 0, rim: 0, sun: 1, dust: 1, empty: true } },
  "day": { threat: "day", p: { fire: 0, sun: 0 } },
};
export function lightState(name, over = {}) { const s = LIGHT_STATES[name]; mood(s.threat); if (s.int) IS = s.int; return { ...s.p, ...over }; }
export function defs() {
  const sky = [M.sky0, M.sky1, M.sky2, M.sky3, M.sky4], T = INTS[IS], warm = T ? T.wl : M.fire;
  return `<defs>
  <radialGradient id="bsPool"><stop offset="0" stop-color="${M.fire}" stop-opacity="1"/><stop offset="0.45" stop-color="${M.fire}" stop-opacity="0.42"/><stop offset="1" stop-color="${M.fire}" stop-opacity="0"/></radialGradient>
  <radialGradient id="bsGlow"><stop offset="0" stop-color="#fff0b8" stop-opacity="0.9"/><stop offset="0.3" stop-color="${M.fire}" stop-opacity="0.4"/><stop offset="1" stop-color="${M.fire}" stop-opacity="0"/></radialGradient>
  <radialGradient id="bsBloom"><stop offset="0" stop-color="#f6b060" stop-opacity="1"/><stop offset="0.5" stop-color="#f6b060" stop-opacity="0.45"/><stop offset="1" stop-color="#f6b060" stop-opacity="0"/></radialGradient>
  <radialGradient id="bsCold"><stop offset="0" stop-color="${M.rim}" stop-opacity="0.55"/><stop offset="1" stop-color="${M.rim}" stop-opacity="0"/></radialGradient>
  <radialGradient id="bsMoonG"><stop offset="0" stop-color="${M.moon}" stop-opacity="0.5"/><stop offset="1" stop-color="${M.moon}" stop-opacity="0"/></radialGradient>
  <radialGradient id="bsHole"><stop offset="0" stop-color="#000" stop-opacity="1"/><stop offset="0.5" stop-color="#000" stop-opacity="0.6"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <linearGradient id="bsVigX" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1a0a2a" stop-opacity="0.13"/><stop offset="0.12" stop-color="#1a0a2a" stop-opacity="0"/><stop offset="0.88" stop-color="#1a0a2a" stop-opacity="0"/><stop offset="1" stop-color="#1a0a2a" stop-opacity="0.13"/></linearGradient>
  <linearGradient id="bsVigY" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0a2a" stop-opacity="0.13"/><stop offset="0.12" stop-color="#1a0a2a" stop-opacity="0"/><stop offset="0.88" stop-color="#1a0a2a" stop-opacity="0"/><stop offset="1" stop-color="#1a0a2a" stop-opacity="0.13"/></linearGradient>
  <linearGradient id="bsSky" x1="0" y1="0" x2="0" y2="1">${sky.map((c, i) => `<stop offset="${[0, 0.3, 0.55, 0.78, 1][i]}" stop-color="${c}"/>`).join("")}</linearGradient>
  <linearGradient id="bsMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M.mist}" stop-opacity="0"/><stop offset="0.5" stop-color="${M.mist}" stop-opacity="1"/><stop offset="1" stop-color="${M.mist}" stop-opacity="0"/></linearGradient>
  <radialGradient id="bsFog"><stop offset="0" stop-color="#ffffff" stop-opacity="0.9"/><stop offset="0.6" stop-color="#f0f4ff" stop-opacity="0.45"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
  <radialGradient id="bsMistR"><stop offset="0" stop-color="${M.mist}" stop-opacity="0.95"/><stop offset="0.55" stop-color="${M.mist}" stop-opacity="0.5"/><stop offset="1" stop-color="${M.mist}" stop-opacity="0"/></radialGradient>
  <radialGradient id="bsSodium"><stop offset="0" stop-color="#ffb060" stop-opacity="0.95"/><stop offset="0.4" stop-color="#ffb060" stop-opacity="0.45"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></radialGradient>
  <filter id="bsBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter>
  <filter id="bsBlur2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter>
</defs>`;
}
// the cold grade is gone (A1: no lavender or slate over the warm inside); threat is carried by the rim, the mist and the shade shapes
export function grade() { return ""; }
// only the outer 12 % of each edge, 0.13 per edge (0.25 where two edges meet in a corner); R3 S1
export const vignette = () => `<rect width="${W}" height="${H}" fill="url(#bsVigX)"/><rect width="${W}" height="${H}" fill="url(#bsVigY)"/>`;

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
    if (st.sparks > 0) s += sparksSvg(k, st.sparks, st.sparkAt);   // MISSING API 8: sparks from the jab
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
    // the hearth side (left) takes the fire: a warm rim down the near edge and along the cornice
    const fr = clamp(st.fire ?? 0); if (fr > 0.02) s += `<path d="M-65,-188 L-65,-12" stroke="#f6b060" stroke-width="2.4" stroke-linecap="round" opacity="${n(0.85 * fr)}"/><path d="M-63,-190 L10,-190" stroke="#f6b060" stroke-width="1.6" stroke-linecap="round" opacity="${n(0.7 * fr)}"/>`;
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
  // ---- tallow stub on a tin saucer, 7 x 3.5 cm, flame 3 cm (no jar); origin bottom centre; st { lit 0..1, lean -1..1, smoke 0..1 }
  candle(k, st = {}, t = 0) {
    const w = lw(k), lit = clamp(st.lit ?? 1), lean = st.lean ?? 0, sm = clamp(st.smoke ?? 0), tin = mix("#a8aac0", M.woodS, 0.25), tinS = mix(tin, INK, 0.4);
    let s = `<path d="M-4.2,-1.3 Q-3.8,0 -2.6,0 L2.6,0 Q3.8,0 4.2,-1.3 Z" fill="${tin}" ${ink(w * 0.8)}/><path d="M-3.4,-0.5 L3.4,-0.5" stroke="${tinS}" stroke-width="0.5" opacity="0.8"/><path d="M-3.6,-1 Q-1,-1.6 1.5,-1.2" stroke="#ffffff" stroke-width="0.35" fill="none" opacity="0.6" stroke-linecap="round"/>`;
    s += `<path d="M-1.75,-0.6 L-1.8,-6.6 Q-1.2,-7.3 -0.4,-6.9 Q0.5,-7.5 1.3,-6.9 Q1.9,-7.2 1.8,-6.5 L1.75,-0.6 Z" fill="#e8c890" ${ink(w * 0.8)}/><path d="M0.5,-0.7 L0.5,-6.9 Q1.2,-7.3 1.8,-6.5 L1.75,-0.7 Z" fill="#c89a5a" opacity="0.9"/>`;
    s += `<path d="M-1.1,-6.8 Q-0.9,-4.6 -0.5,-3.9 Q-0.1,-4.4 -0.2,-5.6 Q-0.3,-6.5 -0.5,-6.8 Z" fill="#f4dcae" stroke="${INK}" stroke-width="0.25" opacity="0.95"/><path d="M0,-7 L0.05,-7.6" stroke="${INK}" stroke-width="0.4" stroke-linecap="round"/>`;
    if (lit > 0.02) { const fl = (0.9 + 0.1 * Math.sin(t * 13) + 0.06 * Math.sin(t * 29)) * lit, lx = lean * 1.6 + Math.sin(t * 6) * 0.15, b0 = -7.6; s += `<path d="M-1.1,${b0} Q${n(-1.3 + lx * 0.3)},${n(b0 - 1.4 * fl)} ${n(lx * 1.2)},${n(b0 - 2.7 * fl)} Q${n(1.3 + lx * 0.3)},${n(b0 - 1.3 * fl)} 1.1,${b0} Z" fill="${M.fire}" ${ink(w * 0.4)}/><path d="M-0.5,${b0} Q${n(lx * 0.3)},${n(b0 - 1.2 * fl)} ${n(lx * 0.7)},${n(b0 - 1.9 * fl)} Q${n(0.5 + lx * 0.2)},${n(b0 - 0.8 * fl)} 0.5,${b0} Z" fill="#fff4c0"/>`; }
    else if (sm > 0.02) {
      s += `<circle cx="0" cy="-7.8" r="0.5" fill="${M.ember}" opacity="${n(clamp(1.4 - sm))}"/>`;
      s += `<path d="M0,-8 q2.5,-3 -1,-5.5 t1,-5.5 t-1,-5.5 t1,-5.5" stroke="${mix(M.mist, "#ffffff", 0.2)}" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="${n(0.7 * (1 - Math.abs(sm - 0.4) * 1.2))}" transform="translate(${n(Math.sin(t * 2) * 1.5)},0)"/>`;
    }
    return s;
  },
  // ---- blue-and-white plate (origin centre), a cup (origin the hook)
  window: (k, st = {}) => winWood(k, st),
  plate: (k) => plateSvg(k, 24),
  cup: (k) => cupSvg(k),
};
export const PROP_KINDS = Object.keys(PR);
// place a prop: x, y screen px (origin of the prop), k px per cm
export function prop(kind, x, y, k, st = {}, t = 0) { return `<g transform="translate(${n(x)},${n(y)}) scale(${ns(k)})">${inside(PR[kind])(k, st, t)}</g>`; }

// ================================================================ WORLD props (3D, any camera): chair, bed, stool, bucket, rug
const hull = (a) => { const p = a.map((q) => ({ x: q.x, y: q.y })).sort((u, v) => u.x - v.x || u.y - v.y), cr = (o, a2, b) => (a2.x - o.x) * (b.y - o.y) - (a2.y - o.y) * (b.x - o.x), lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); };
const ring3 = (X, Y, Z, rx, rz, N = 18, seed = 0, amp = 0.03) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + jit(seed + i, amp); return [X + Math.cos(a) * rx * r, Y, Z + Math.sin(a) * rz * r]; });
const sortParts = (c, parts) => parts.sort((a, b) => b.d - a.d).map((p) => p.s).join("");
const part = (c, at, s) => ({ d: depthOf(c, ...at), s });
// per-state tint for objects that keep ONE colour across shots (A8): the state only deepens them
const tintS = (col) => { const T = INTS[IS]; if (MODE !== "night" || !T) return col; return IS === "W" ? col : IS === "F" ? mix(col, T.deep, 0.14) : mix(col, "#2a2c66", 0.62); };
const lumaOf = (hx) => { const v = parseInt(hx.slice(1), 16); return 0.2126 * (v >> 16) + 0.7152 * ((v >> 8) & 255) + 0.0722 * (v & 255); };
const desat = (hx, u) => { const g = Math.round(lumaOf(hx)).toString(16).padStart(2, "0"); return mix(hx, "#" + g + g + g, u); };
const WORLD = {
  // Granny's rocking chair (A7): seat h 42, 44 deep, 48 wide; arms h 64; back top h 108 raked 12 deg, a curved top rail 6 x 46, 5 spindles; rockers 78 long (17 beyond the legs), arc radius 110.
  // st { rock deg (+ tips forward), empty (shot 38: the people lib lays the folded shawl and the red thread; the set draws none), blanket true, part "all" | "back" | "front" }
  chair(c, t, st = {}) {
    const C = CHAIR, a0 = C.turn * Math.PI / 180, f = [Math.sin(a0), Math.cos(a0)], r = [Math.cos(a0), -Math.sin(a0)], ph = (st.rock || 0) * Math.PI / 180, R = 1.0;
    const w3 = (a, y, b) => { const bb = b * Math.cos(ph) + (y - R) * Math.sin(ph), yy = R + (y - R) * Math.cos(ph) - b * Math.sin(ph); return [C.X + a * r[0] + bb * f[0], yy, C.Z + a * r[1] + bb * f[1]]; };
    const wood = tintS("#7a3f2e"), woodS = tintS("#4f2838"), woodL = mix(wood, "#f6b060", IS === "W" ? 0.22 : IS === "F" ? 0.12 : 0), parts = [], mid = (A, B) => [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2];
    const nearSgn = depthOf(c, ...w3(0.27, 0.6, 0)) < depthOf(c, ...w3(-0.27, 0.6, 0)) ? 1 : -1, part2 = st.part || "all";
    const R3 = (A, B, rad, col = wood, fr = false) => parts.push({ ...part(c, mid(A, B), rod(c, A, B, rad, col, 2.6)), fr });
    const HA = 0.24, FB = 0.22, tan12 = Math.tan(12 * Math.PI / 180), bk = (y) => -FB - (y - 0.42) * tan12;
    // rockers: arc radius 110, 78 long, 17 beyond the legs at each end
    const rockY = (b) => 0.02 + (1.1 - Math.sqrt(1.21 - b * b));
    for (const a of [-0.27, 0.27]) {
      const pts3 = []; for (let i = 0; i <= 10; i++) { const b = -0.39 + i * 0.078; pts3.push(w3(a, rockY(b), b)); }
      for (let i = 0; i < 10; i++) R3(pts3[i], pts3[i + 1], 0.02, woodS);
    }
    // legs, back posts (raked), arms, front stretcher
    for (const a of [-HA, HA]) {
      const fr = a * nearSgn > 0;
      R3(w3(a, rockY(-FB), -FB), w3(a, 0.42, -FB), 0.024); R3(w3(a, rockY(FB), FB), w3(a, 0.64, FB), 0.024, wood, fr);
      R3(w3(a, 0.42, bk(0.42)), w3(a, 1.08, bk(1.08)), 0.022, woodL);
      R3(w3(a, 0.64, FB), w3(a, 0.64, bk(0.64) - 0.01), 0.02, woodL, fr);
      R3(w3(a, 0.64, FB + 0.025), w3(a, 0.64, FB - 0.02), 0.03, woodL, fr);      // the hand grip on the arm front
      R3(w3(a, 0.42, FB), w3(a, 0.42, -FB), 0.016, woodS);
    }
    R3(w3(-HA, 0.3, FB), w3(HA, 0.3, FB), 0.014, woodS); R3(w3(-HA, 0.3, -FB), w3(HA, 0.3, -FB), 0.014, woodS);
    // seat: a worn cushion quad, 48 wide x 44 deep
    const seat = [w3(-HA - 0.02, 0.42, FB + 0.02), w3(HA + 0.02, 0.42, FB + 0.02), w3(HA + 0.02, 0.42, -FB), w3(-HA - 0.02, 0.42, -FB)];
    parts.push(part(c, mid(seat[0], seat[2]), shape(c, seat, mix(woodL, M.thatch, 0.4), 41, 2.6)));
    // MISSING API 4 (shot 38): st.empty lays Granny's folded shawl on the seat (34 x 30 x 6, heather-plum wool, cream check, 7 cm knotted fringe over the front edge) and the red thread over the right arm; both ride the rock
    if (st.empty && st.shawl !== false) {
      const plum = tintS("#8a5a86"), plumS = tintS("#5c3a63"), cream = tintS("#f0e0c0"), red = tintS("#d5402f"), AA = 0.17, B0 = -0.065, B1 = 0.235, y0 = 0.425, y1 = 0.485, amt = Math.min(1, Math.abs(st.rock || 0) / 2);
      const q = (a, y, b) => w3(a, y, b), cen = (pp) => [0, 1, 2].map((i) => pp.reduce((u, v) => u + v[i], 0) / pp.length);
      const faces = [[[q(-AA, y1, B0), q(AA, y1, B0), q(AA, y1, B1), q(-AA, y1, B1)], plum, 1], [[q(-AA, y1, B1), q(AA, y1, B1), q(AA, y0, B1), q(-AA, y0, B1)], plumS, 2], [[q(-AA, y1, B0), q(AA, y1, B0), q(AA, y0, B0), q(-AA, y0, B0)], plumS, 3],
        [[q(-AA, y1, B0), q(-AA, y1, B1), q(-AA, y0, B1), q(-AA, y0, B0)], plumS, 4], [[q(AA, y1, B0), q(AA, y1, B1), q(AA, y0, B1), q(AA, y0, B0)], plumS, 5]];
      let sh = faces.map(([pp, col, i]) => ({ d: depthOf(c, ...cen(pp)), s: shape(c, pp, col, 90 + i, 2.6) })).sort((u, v) => v.d - u.d).map((f) => f.s).join("");
      const top = sp(c, faces[0][0]);
      if (top.length === 4) for (const f of [0.25, 0.5, 0.75]) sh += `<path d="M${pt(quadPt(top, f, 0.04))} L${pt(quadPt(top, f, 0.96))} M${pt(quadPt(top, 0.04, f))} L${pt(quadPt(top, 0.96, f))}" stroke="${cream}" stroke-width="2.2" opacity="0.85" fill="none" stroke-linecap="round"/>`;
      if (top.length === 4) sh += `<path d="M${pt(quadPt(top, 0.02, 0.5))} L${pt(quadPt(top, 0.98, 0.5))}" stroke="${plumS}" stroke-width="2" opacity="0.5" fill="none"/>`;
      const sw = Math.max(2, 0.006 * PC(c, ...q(0, y1, B1)).s);
      let fr = "";
      for (let i = 0; i < 11; i++) { const a = -AA + 0.012 + i * (2 * AA - 0.024) / 10, lag = 0.012 * amt * Math.sin(t * 3.4 + i * 0.7), A = q(a, y1 - 0.012, B1 + 0.004), Bq = q(a + 0.004, y0 - 0.06, B1 + 0.014 + lag), d1 = sp(c, [A, Bq]); if (d1.length === 2) fr += `<path d="M${pt(d1[0])} L${pt(d1[1])}" stroke="${INK}" stroke-width="${n(sw + 2.2)}" stroke-linecap="round" fill="none"/><path d="M${pt(d1[0])} L${pt(d1[1])}" stroke="${cream}" stroke-width="${n(sw)}" stroke-linecap="round" fill="none"/>`; }
      parts.push({ ...part(c, q(0, y1, 0.1), sh + fr), fr: false });
      // the red wool thread over the right arm: one pass across the arm top, an inside tail 15 cm, an outside tail 24 cm with a knot; the tails hang in the world and lag the rock
      if (st.thread !== false) {
        const bA = 0.02, aTop = [q(HA - 0.03, 0.668, bA), q(HA + 0.03, 0.668, bA)], hang = (base, len, k) => Array.from({ length: 7 }, (_, j) => { const u = j / 6, sx = (0.01 * amt * Math.sin(t * 2.6 + k) + 0.0018 * (ph * 57.3)) * u; return [base[0] + r[0] * sx + f[0] * (-ph * 0.4 * len * u), base[1] - len * u, base[2] + r[1] * sx + f[1] * (-ph * 0.4 * len * u)]; });
        const tsw = Math.max(2.2, 0.0055 * PC(c, ...aTop[0]).s), stroke = (pp, col, w2) => { const a2 = pp.map((p3) => PC(c, ...p3)); return `<path d="${lineD(a2)}" stroke="${col}" stroke-width="${n(w2)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; };
        const inn = hang(aTop[0], 0.15, 1), out = hang(aTop[1], 0.24, 2), all = [[inn, 0], [out, 1]].map(([pp]) => pp);
        let th = ""; for (const [col, w2] of [[INK, tsw + 2.6], [red, tsw]]) th += stroke(all[0], col, w2) + stroke(all[1], col, w2) + stroke(aTop, col, w2);
        const kn = PC(c, ...out[6]); th += `<circle cx="${n(kn.x)}" cy="${n(kn.y)}" r="${n(tsw * 0.9 + 1)}" fill="${red}" stroke="${INK}" stroke-width="2"/>`;
        parts.push({ d: depthOf(c, ...q(HA, 0.64, bA)) - 0.08, s: th, fr: HA * nearSgn > 0 });
      }
    }
    // back: curved top rail 6 high x 46 wide, a lower rail, five spindles
    const railTop = [], railBot = [];
    for (let i = 0; i <= 8; i++) { const a = -0.23 + 0.46 * i / 8, k2 = (2 * i / 8 - 1) ** 2, yt = 1.08 - 0.022 * k2; railTop.push(w3(a, yt, bk(yt))); railBot.unshift(w3(a, yt - 0.06, bk(yt - 0.06))); }
    R3(w3(-HA, 0.78, bk(0.78)), w3(HA, 0.78, bk(0.78)), 0.016, woodL);
    for (let i = 0; i < 5; i++) { const a = -0.15 + i * 0.075; R3(w3(a, 0.44, bk(0.44)), w3(a, 1.02, bk(1.02)), 0.0095, woodS); }
    // the knitted undyed blanket over the back (25 down the back): wool #c9ad7a / #9a7a52, two brown rows
    if (st.blanket !== false) {
      const wl = tintS("#c9ad7a"), wls = tintS("#9a7a52"), br = tintS("#6a4a32"), yT = 1.1, yB = 1.1 - 0.25, bb = (y) => bk(Math.min(y, 1.08)) + 0.012;
      const q = [w3(-0.235, yT, bb(yT)), w3(0.235, yT, bb(yT)), w3(0.23, yB, bb(yB)), w3(-0.23, yB, bb(yB))];
      let sb = shape(c, q, wl, 43, 2.6);
      const sq = sp(c, q);
      if (sq.length === 4) {
        for (let i = 1; i < 16; i++) sb += `<path d="M${pt(quadPt(sq, i / 16, 0.04))} L${pt(quadPt(sq, i / 16, 0.96))}" stroke="${wls}" stroke-width="1.6" opacity="0.55" fill="none"/>`;
        for (const v of [0.58, 0.72]) sb += `<polygon points="${pts(sub(sq, 0, 1, v, v + 0.1))}" fill="${br}" opacity="0.9"/>`;
        sb += `<path d="${lineD([quadPt(sq, 0, 1), quadPt(sq, 0.2, 1.05), quadPt(sq, 0.5, 1), quadPt(sq, 0.8, 1.05), quadPt(sq, 1, 1)])}" stroke="${wls}" stroke-width="2.4" fill="none" stroke-dasharray="4 3"/>`;
      }
      parts.push(part(c, w3(0, 0.9, bk(0.9) + 0.02), sb));
    }
    parts.push(part(c, mid(railTop[0], railTop[8]), `<path d="${lineD(sp(c, railTop).concat(sp(c, railBot)), true)}" fill="${woodL}" ${sk(2.6)}/>`));
    return sortParts(c, parts.filter((p) => part2 === "all" || (part2 === "front") === !!p.fr));
  },
  // the box bed (A2, A9): side boards (scalloped), foot board with no end posts (A9: nothing stands across the sleeper or beside the glass), mattress, patchwork quilt in 14 cm squares over the body mound, straw pillow with a dent.
  // st { part "all" | "back" | "front" }. Returns svg (quilt drawn in `front` unless quiltFront false). No post or rail stands over the bed or the window.
  bed(c, t, st = {}) {
    const B = BED, parts = [], part2 = st.part || "all", qf = st.quiltFront !== false, T = INTS[IS] || INT_W;
    const wood = T.ol, woodS = T.os;
    parts.push(part(c, [(B.x0 + B.x1) / 2, 0.2, B.z0], box(c, B.x0 - 0.04, B.x1, 0, 0.3, B.z0 - 0.05, B.z1, { front: woodS, top: woodS, side: woodS }, 61)));
    const boardPts = (x0, x1, z0, z1, along) => { const out = [], N = 14; for (let i = 0; i <= N; i++) { const u = i / N, hh = B.side + 0.045 * Math.cos(u * Math.PI * 6) * 0.5 + (u < 0.1 || u > 0.9 ? -0.02 : 0); out.push(along === "x" ? [lerp(x0, x1, u), hh, z0] : [x0, hh, lerp(z0, z1, u)]); } return out; };
    const sideTop = boardPts(B.x0, B.x1, B.z0 - 0.03, B.z0 - 0.03, "x"), footTop = boardPts(B.x0 - 0.03, B.x0 - 0.03, B.z0, B.z1, "z");
    const sideB = [[B.x1, 0.28, B.z0 - 0.03], [B.x0 - 0.03, 0.28, B.z0 - 0.03]], footB = [[B.x0 - 0.03, 0.28, B.z1], [B.x0 - 0.03, 0.28, B.z0]];
    const mat = B.mat, matC = tintS("#cfae7c");
    parts.push({ d: depthOf(c, 1.9, mat, 3.8) + 0.2, s: shape(c, [[B.x0, mat, B.z0], [B.x1, mat, B.z0], [B.x1, mat, B.z1], [B.x0, mat, B.z1]], matC, 63, 3) });
    parts.push({ d: depthOf(c, 1.9, mat, 3.8) + 0.1, s: shape(c, [[B.x0, mat, B.z0], [B.x1, mat, B.z0], [B.x1, mat - 0.1, B.z0], [B.x0, mat - 0.1, B.z0]], mix(matC, T.deep, 0.35), 64, 2.4) });
    // quilt: 14 cm squares on a 7 x 11 grid that shift over the body mound (a bump along the sleeper), stitch dashes, one mended patch
    const cols = ["#b8452f", "#3f5f9a", "#d99a3a", "#6a4a7a", "#cfae7c"].map(tintS), qx0 = 1.26, qx1 = 2.22, qz0 = 3.04, qz1 = 4.56, NX = 7, NZ = 11, qy = mat + 0.02;
    const hump = (x, z) => 0.1 * Math.exp(-(((x - 1.75) / 0.34) ** 2) - (((z - 3.7) / 0.55) ** 2));
    const Q = (i, j) => { const x = lerp(qx0, qx1, i / NX), z = lerp(qz0, qz1, j / NZ); return [x + 0.03 * Math.sin(j * 1.3 + i) * (hump(x, z) / 0.1), qy + hump(x, z), z]; };
    let q = "";
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
      const idx = (i + 2 * j + Math.floor(hash(i * 13 + j * 7 + 301) * 2)) % 5, mended = i === 4 && j === 6;
      q += flat(c, [Q(i, j), Q(i + 1, j), Q(i + 1, j + 1), Q(i, j + 1)], mended ? tintS("#8a6a4a") : cols[idx], `stroke="#f0dcb0" stroke-width="1.3" stroke-dasharray="5 4" stroke-opacity="0.75"`);
      if (mended) { const P0 = sp(c, [Q(i, j), Q(i + 1, j), Q(i + 1, j + 1), Q(i, j + 1)]); if (P0.length === 4) q += `<polygon points="${pts(sub(P0, 0.2, 0.8, 0.2, 0.8))}" fill="${tintS("#b8452f")}" stroke="#2a1a14" stroke-width="1.6" stroke-dasharray="3 2"/>`; }
    }
    { const edge = []; for (let i = 0; i <= NX; i++) edge.push(Q(i, 0)); for (let j = 1; j <= NZ; j++) edge.push(Q(NX, j)); for (let i = NX - 1; i >= 0; i--) edge.push(Q(i, NZ)); for (let j = NZ - 1; j > 0; j--) edge.push(Q(0, j)); q += shape(c, edge, "none", 65, 3); }
    q += shape(c, [[qx0, qy, qz0], [qx1, qy, qz0], [qx1, qy - 0.07, qz0 - 0.005], [qx0, qy - 0.07, qz0 - 0.005]], cols[0], 66, 2.4);
    parts.push({ d: depthOf(c, 1.75, qy, 3.8) + 0.05, s: q, fr: qf });
    // pillow: straw #e6b866 / #c48f4e with three ticking stripes, dented where the head lies
    const straw = tintS("#e6b866"), strawS = tintS("#c48f4e"), pc = [2.43, 3.85];
    let pil = shape(c, ring3(pc[0], mat + 0.06, pc[1], 0.17, 0.46, 14, 70, 0.03), straw, 67, 3);
    for (let i = -1; i <= 1; i++) { const zz = pc[1] + i * 0.22; pil += `<path d="${lineD(sp(c, [[pc[0] - 0.15, mat + 0.075, zz], [pc[0] + 0.15, mat + 0.075, zz]]))}" stroke="${strawS}" stroke-width="3" opacity="0.85" fill="none" stroke-linecap="round"/>`; }
    pil += flat(c, ring3(pc[0], mat + 0.085, pc[1] + 0.02, 0.1, 0.2, 12, 71, 0.04), strawS, 'opacity="0.55"');
    parts.push({ d: depthOf(c, 2.4, mat + 0.05, 3.8), s: pil });
    // boards drawn last (near sides), the foot board end posts stop at h 95
    const boardSvg = (top, bot, col, seed) => shape(c, top.concat(bot), col, seed, 3);
    let bs = boardSvg(sideTop, sideB, wood, 69) + boardSvg(footTop, footB, wood, 70);
    const sq = [[B.x1 - 0.1, 0.7, B.z0 - 0.031], [B.x0 + 0.1, 0.7, B.z0 - 0.031], [B.x0 + 0.1, 0.36, B.z0 - 0.031], [B.x1 - 0.1, 0.36, B.z0 - 0.031]];
    bs += shape(c, sq, woodS, 71, 2) + flat(c, [[B.x1 - 0.18, 0.64, B.z0 - 0.032], [B.x0 + 0.18, 0.64, B.z0 - 0.032], [B.x0 + 0.18, 0.42, B.z0 - 0.032], [B.x1 - 0.18, 0.42, B.z0 - 0.032]], wood, 'opacity="0.8"');
    const fq = [[B.x0 - 0.031, 0.7, B.z0 + 0.1], [B.x0 - 0.031, 0.7, B.z1 - 0.1], [B.x0 - 0.031, 0.36, B.z1 - 0.1], [B.x0 - 0.031, 0.36, B.z0 + 0.1]];
    bs += shape(c, fq, woodS, 72, 2);
    parts.push({ d: depthOf(c, B.x0, 0.4, B.z0) - 0.1, s: bs, fr: true });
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
  // rag rug (A8): braided rings of uneven width, saturation -35 %, a third of it under the bed
  rug(c, t, st = {}) {
    const S = RUG, cols = ["#c0303a", "#f0e0c0", "#3a6a8a", "#e09a3a", "#6a4a7a"].map((x) => tintS(desat(x, 0.35))), X = st.X ?? S.X, Z = st.Z ?? S.Z;
    let s = shape(c, ring3(X, 0.004, Z, S.rx, S.rz, 24, 90, 0.05), cols[0], 91, 3), k = 1;
    for (let i = 1; i < 7; i++) {
      k -= 0.11 + 0.07 * hash(i + 95); if (k < 0.12) break;
      const rg = ring3(X + jit(i + 99, 0.02), 0.004 + 0.0005 * i, Z + jit(i + 98, 0.02), S.rx * k, S.rz * k, 24, 90 + i * 30, 0.045);
      s += flat(c, rg, cols[(i * 2 + (i > 3 ? 1 : 0)) % 5], `stroke="${INK}" stroke-width="1" stroke-opacity="0.4"`);
      const sg = sp(c, ring3(X, 0.006 + 0.0005 * i, Z, S.rx * (k + 0.05), S.rz * (k + 0.05), 24, 90 + i * 30, 0.04)); if (sg.length > 3) s += `<path d="${lineD(sg, true)}" fill="none" stroke="${mix(cols[(i * 2) % 5], INK, 0.4)}" stroke-width="1.6" stroke-dasharray="6 4" opacity="0.55"/>`;
    }
    return s;
  },
};
for (const k of Object.keys(WORLD)) WORLD[k] = inside(WORLD[k]);
export { WORLD };

// ================================================================ the window: geometry + the view through it
const OV = { w: 52, h: 62 };
// sash: hinged on the left (as seen from inside = +Z side), swings inward (-X). open 0.12 = 10 cm gap, 0.3 = 19 cm, 1 = wide
export const winGap = (open) => open <= 0.12 ? open / 0.12 * 0.10 : 0.10 + (open - 0.12) / 0.18 * 0.09;
function winGeom(open) {
  const ws = WIN.zHinge - WIN.zFree, th = Math.asin(clamp(winGap(open) / ws)), gx = WIN.glassX, F = WIN.frame;
  const S = (u, Y) => [gx - u * ws * Math.sin(th), Y, WIN.zHinge - u * ws * Math.cos(th)];
  const yT = WIN.y0 + WIN.h + F, yB = WIN.sill, lowT = WIN.y0 + WIN.lowH, uA = F / ws, uB = 1 - F / ws;
  return { ws, th, S, yT, yB, lowT, uA, uB, dir: [-Math.sin(th), 0, -Math.cos(th)],
    outer: (u0 = 0, u1 = 1, y0 = yB, y1 = yT) => [S(u0, y1), S(u1, y1), S(u1, y0), S(u0, y0)],
    low: () => [S(uA, lowT), S(uB, lowT), S(uB, WIN.y0), S(uA, WIN.y0)],
    upL: () => [S(uA, WIN.y0 + WIN.h), S(0.481, WIN.y0 + WIN.h), S(0.481, lowT + 0.02), S(uA, lowT + 0.02)],
    upR: () => [S(0.519, WIN.y0 + WIN.h), S(uB, WIN.y0 + WIN.h), S(uB, lowT + 0.02), S(0.519, lowT + 0.02)] };
}
// the hole in the wall face is a touch wider than the frame (splayed reveal): 1.25 cm each side, 1.2 cm over the top
const FACE = { z0: WIN.zFree - 0.0125, z1: WIN.zHinge + 0.0125, yT: WIN.y0 + WIN.h + WIN.frame + 0.012, yB: WIN.sill };
// the window wood in local cm (frame outer 52 x 62, origin top-left, +y down): wood 3.5 wide, panes cut out, one upright bar in the top lights, a 2 cm transom (h 145-147),
// four peg dots at the joints, two strap hinges 5 long on the screen-left side, the iron drop bar 7 x 1.3 on the screen-right stile at h 120 wholly on wood, its end in a hooked keeper
const PANES = [[3.5, 3.5, 25, 11.5], [27, 3.5, 48.5, 11.5], [3.5, 13.5, 48.5, 58.5]];
function winWood(k, o = {}) {
  const w = lw(k), lat = clamp(o.latch ?? 0), iron = "#3a2c3c", T = INTS[IS] || INT_W;
  const hole = PANES.map(([a, b, c2, d]) => `M${a},${b} L${a},${d} L${c2},${d} L${c2},${b} Z`).join(" ");
  let s = `<path d="M0,0 L52,0 L52,62 L0,62 Z ${hole}" fill="${M.wood}" fill-rule="evenodd" ${ink(w)}/>`;
  s += `<path d="M48.5,13.5 L52,13.5 L52,62 L0,62 L0,58.5 L48.5,58.5 Z" fill="${M.woodS}" opacity="0.4"/><path d="M0,0 L52,0 L52,3.5 L0,3.5 Z M0,0 L3.5,0 L3.5,62 L0,62 Z" fill="${M.woodL}" opacity="0.35"/>`;
  s += `<path d="M1.1,6 L1.3,40 M2.4,12 L2.3,56 M49.7,16 L49.8,34 M51,18 L50.9,56 M8,1.2 L44,1.3 M12,2.5 L40,2.4 M7,60.2 L45,60.3 M14,61.2 L36,61.1 M24.6,5 L25.4,10" stroke="${M.woodS}" stroke-width="0.28" fill="none" opacity="0.7" stroke-linecap="round"/>`;
  for (const [x, y] of [[1.75, 1.75], [50.25, 1.75], [1.75, 60.25], [50.25, 60.25]]) s += `<circle cx="${x}" cy="${y}" r="0.45" fill="${M.woodS}" stroke="${INK}" stroke-width="0.22"/>`;
  for (const y of [1.75, 60.25]) s += `<path d="M0.2,${y - 0.8} L5.2,${y - 0.45} L5.2,${y + 0.45} L0.2,${y + 0.8} Z" fill="${iron}" ${ink(w * 0.7)}/><circle cx="0.9" cy="${y}" r="0.55" fill="${iron}" ${ink(w * 0.5)}/><circle cx="3.2" cy="${y}" r="0.25" fill="#ffcf8a" opacity="0.8"/><path d="M0.5,${y - 0.5} L4.6,${y - 0.28}" stroke="#ffcf8a" stroke-width="0.14" opacity="0.8"/>`;
  s += `<rect x="49.55" y="34.6" width="1.4" height="1.9" rx="0.3" fill="${iron}" ${ink(w * 0.6)}/>`;
  s += `<g transform="rotate(${n(-lat * 75)} 50.25 35.5)"><rect x="49.6" y="35.5" width="1.3" height="7" rx="0.35" fill="${iron}" ${ink(w * 0.7)}/><path d="M49.85,36.4 L49.85,41.6" stroke="#ffcf8a" stroke-width="0.22" stroke-linecap="round"/></g>`;
  s += `<path d="M49.4,42.9 Q49.4,44.7 50.25,44.7 Q51.1,44.7 51.1,42.9" fill="none" stroke="${INK}" stroke-width="${n(0.7 + w * 0.8)}" stroke-linecap="round"/><path d="M49.4,42.9 Q49.4,44.7 50.25,44.7 Q51.1,44.7 51.1,42.9" fill="none" stroke="${iron}" stroke-width="0.5" stroke-linecap="round"/>`;
  return s;
}
// the glass over the clear pane: tint, two gloss bands at 10 % that miss her eyes, the fire's reflection as two slanted strokes (lower left), fog, wet finger streaks. low = [TL TR BR BL] screen points
function glassLayer(low, o, fire, flick, t) {
  if (low.length < 4) return "";   // window behind the lens (cameras that do not see it, shot 12-13b)
  const night = MODE === "night", wd = Math.hypot(low[1].x - low[0].x, low[1].y - low[0].y), pc = wd / 45, Qp = (u, v) => quadPt(low, u, v), id = `bsp${UID++}`;
  let g = `<clipPath id="${id}"><polygon points="${pts(low)}"/></clipPath><g clip-path="url(#${id})"><polygon points="${pts(low)}" fill="${M.glassC}" opacity="0.05"/>`;
  for (const [b0, b1, t0, t1] of [[0.03, 0.075, 0.15, 0.2], [0.8, 0.85, 0.92, 0.97]]) g += `<polygon points="${pts([Qp(t0, 0), Qp(t1, 0), Qp(b1, 1), Qp(b0, 1)])}" fill="#ffffff" opacity="0.1"/>`;
  if (night && fire > 0.05) { const bl = Qp(0, 1), hw = 0.235 * pc, dx = 0.208 * 7 * pc, dy = -0.978 * 7 * pc; for (const off of [2.4, 3.9]) { const px = bl.x + off * pc, py = bl.y - 0.8 * pc; g += `<polygon points="${pts([{ x: px - hw, y: py }, { x: px + hw, y: py }, { x: px + dx + hw, y: py + dy }, { x: px + dx - hw, y: py + dy }])}" fill="${M.fire}" opacity="${n(0.12 * clamp(fire) * flick)}"/>`; } }
  if (o.fog > 0.01) for (const [u, v, r, i] of [[0.5, 0.5, 0.5, 0], [0.4, 0.62, 0.3, 1], [0.62, 0.42, 0.3, 2], [0.5, 0.78, 0.26, 3]]) { const p = Qp(u, v); g += `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(wd * r)}" fill="url(#bsFog)" opacity="${n(clamp(o.fog) * (0.5 + 0.12 * Math.sin(t * 1.7 + i)))}"/>`; }
  if (o.streaks > 0.01) for (let i = 0; i < 5; i++) { const u = 0.2 + i * 0.15 + jit(i + 400, 0.03), v1 = 0.18 + 0.7 * clamp(o.streaks) * (0.6 + 0.4 * hash(i + 410)), a = Qp(u, 0.88), b = Qp(u + jit(i + 420, 0.04), 1 - v1), m = Qp(u + jit(i + 430, 0.03), 1 - (0.12 + v1) / 2); g += `<path d="M${pt(a)} Q${pt(m)} ${pt(b)}" stroke="#ffffff" stroke-width="${n(5 + 2 * hash(i + 440))}" fill="none" stroke-linecap="round" opacity="0.32"/><path d="M${pt(a)} Q${pt(m)} ${pt(b)}" stroke="${M.glassC}" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.5"/>`; }
  return g + `</g>`;
}
// the night (or the day) seen through the window, in window-local cm: frame outer 52 x 62, origin top-left as seen from inside. Flat night behind her (face on): no pink horizon, ground only below h 103
function viewSvg(k, o, t) {
  const id = `bsv${UID++}`, night = MODE === "night", face = !!o.face, hz = face ? 55 : 41;
  const sk0 = night ? [M.sky0, M.sky1, M.sky2, M.sky3, M.sky4] : [M.sky0, M.sky1, M.sky2, M.sky3, M.sky4];
  let s = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${hz}">${sk0.map((c, i) => `<stop offset="${[0, 0.3, 0.6, 0.85, 1][i]}" stop-color="${c}"/>`).join("")}</linearGradient><rect x="-4" y="-4" width="${OV.w + 8}" height="${hz + 4}" fill="url(#${id})"/>`;
  if (night) for (let i = 0; i < 7; i++) s += `<circle cx="${n(2 + hash(i + 140) * (OV.w - 4))}" cy="${n(3.5 + hash(i + 150) * 20)}" r="${n(0.18 + hash(i + 160) * 0.2)}" fill="#e8f0ff" opacity="${n(0.4 + 0.5 * hash(i + 170))}"/>`;
  const [mx, my, R] = o.moon || [37.5, 7.5, 3];
  if (night) s += `<circle cx="${mx}" cy="${my}" r="${R * 1.9}" fill="${M.moon}" opacity="0.06"/><circle cx="${mx}" cy="${my}" r="${R * 1.4}" fill="${M.moon}" opacity="0.1"/><circle cx="${mx}" cy="${my}" r="${R}" fill="${M.moon}"/><ellipse cx="${n(mx - 0.9)}" cy="${n(my - 0.7)}" rx="0.7" ry="0.55" fill="${mix(M.moon, M.sky3, 0.35)}" opacity="0.7"/><ellipse cx="${n(mx + 0.9)}" cy="${n(my + 0.8)}" rx="0.45" ry="0.4" fill="${mix(M.moon, M.sky3, 0.35)}" opacity="0.7"/>`;
  else s += `<circle cx="${OV.w * 0.7}" cy="${hz - 12}" r="9" fill="#ffffff" opacity="0.5"/>`;
  // field, the dry-stone wall (blue-grey at night)
  const fld = night ? "#1c2a56" : mix(M.grass, M.sky3, 0.15), fld2 = night ? "#18234a" : M.grass, stA = night ? "#34406e" : M.stone, stB = night ? "#262f5a" : M.stoneS;
  s += `<path d="M-4,${hz - 1} Q10,${hz - 3.5} 20,${hz - 1.5} T${OV.w + 4},${hz - 2.4} L${OV.w + 4},${OV.h + 4} L-4,${OV.h + 4} Z" fill="${fld}"/><path d="M-4,${hz + 4} Q25,${hz + 1.6} ${OV.w + 4},${hz + 4.6} L${OV.w + 4},${OV.h + 4} L-4,${OV.h + 4} Z" fill="${fld2}"/>`;
  for (const [row, dy, off] of [[0, 0, 0], [1, 2.1, 1.6]]) for (let i = 0; i < 18; i++) { const x = -2 + off + i * 3.0 + jit(i + 120 + row * 40, 0.4), y = hz + 2.4 + dy + jit(i + 130 + row * 40, 0.3), w = 2.6 + hash(i + 125 + row * 40) * 0.9; s += `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(2 + hash(i + 135 + row * 40) * 0.6)}" rx="0.8" fill="${(i + row) % 3 ? stA : stB}" stroke="${INK}" stroke-width="0.35"/>`; }
  // the pale far shape (shots 26 and 42): 220 px tall whatever the camera, standing in the palest mist band
  const mk = clamp(o.mistW ?? 1) * M.mistA * 2.2;
  [[hz - 6, 9, 1], [hz + 5, 9, 0.8], [hz + 12, 10, 0.7]].forEach(([y, h, a], i) => { const dx = Math.sin(t * 0.18 + i * 2) * 3 - 8; s += `<rect x="${n(dx)}" y="${y}" width="${OV.w + 16}" height="${h}" fill="url(#bsMist)" opacity="${n(clamp(mk * a))}"/>`; });
  if (o.faraway > 0.01) {
    const H2 = 220 / Math.max(k, 2), [fx0, fy0] = o.far || [38, hz + 9], fx = fx0, fy = fy0, bw = H2 * 0.15, op = clamp(o.faraway);
    s += `<rect x="${n(fx - bw * 2.4)}" y="${n(fy - H2 * 0.7)}" width="${n(bw * 4.8)}" height="${n(H2 * 0.9)}" fill="url(#bsMist)" opacity="${n(0.55 * op)}"/>`;
    s += `<path d="M${n(fx - bw * 0.5)},${n(fy - H2 * 0.93)} Q${n(fx)},${n(fy - H2 * 1.02)} ${n(fx + bw * 0.5)},${n(fy - H2 * 0.93)} Q${n(fx + bw * 1.1)},${n(fy - H2 * 0.6)} ${n(fx + bw * 1.2)},${n(fy)} L${n(fx + bw * 0.6)},${n(fy - H2 * 0.03)} L${n(fx + bw * 0.2)},${n(fy)} L${n(fx - bw * 0.3)},${n(fy - H2 * 0.04)} L${n(fx - bw * 1.2)},${n(fy)} Q${n(fx - bw * 1.1)},${n(fy - H2 * 0.6)} ${n(fx - bw * 0.5)},${n(fy - H2 * 0.93)} Z" fill="${mix("#ffffff", M.moon, 0.3)}" opacity="${n(0.95 * op)}"/>`;
    s += `<path d="M${n(fx + bw * 0.5)},${n(fy - H2 * 0.93)} Q${n(fx + bw * 1.1)},${n(fy - H2 * 0.6)} ${n(fx + bw * 1.2)},${n(fy)}" stroke="${M.rim}" stroke-width="${n(Math.max(0.3, 2.5 / k))}" fill="none" opacity="${n(op)}"/>`;
  }
  return s;
}

// ================================================================ SET 1: the cottage
const planeQ = {
  back: (y0, y1) => [[ROOM.x0, y1, ROOM.z1], [ROOM.x1, y1, ROOM.z1], [ROOM.x1, y0, ROOM.z1], [ROOM.x0, y0, ROOM.z1]],
  left: (y0, y1) => [[ROOM.x0, y1, ROOM.z0], [ROOM.x0, y1, ROOM.z1], [ROOM.x0, y0, ROOM.z1], [ROOM.x0, y0, ROOM.z0]],
  right: (y0, y1) => [[ROOM.x1, y1, ROOM.z1], [ROOM.x1, y1, ROOM.z0], [ROOM.x1, y0, ROOM.z0], [ROOM.x1, y0, ROOM.z1]],
};
const polyD = (a) => a.length >= 3 ? lineD(a, true) : "";
// a hand-plastered edge: the polygon is resampled every ~14 px and pushed sideways by 2-4 px at two wavelengths (40-90 px), seeded
function torn(a, seed, amp = 2.8) {
  const out = [], m = a.length, ph1 = hash(seed) * 6.283, ph2 = hash(seed + 1) * 6.283, wl1 = 47 + hash(seed + 2) * 20, wl2 = 83 + hash(seed + 3) * 20; let d = 0;
  for (let i = 0; i < m; i++) {
    const p = a[i], q = a[(i + 1) % m], L = Math.hypot(q.x - p.x, q.y - p.y), N = Math.max(1, Math.round(L / 14)), nx = -(q.y - p.y) / (L || 1), ny = (q.x - p.x) / (L || 1);
    for (let j = 0; j < N; j++) { const u = j / N, dd = d + L * u, o = amp * (0.62 * Math.sin(dd / wl1 * 6.283 + ph1) + 0.38 * Math.sin(dd / wl2 * 6.283 + ph2)); out.push({ x: lerp(p.x, q.x, u) + nx * o, y: lerp(p.y, q.y, u) + ny * o }); }
    d += L;
  }
  return out;
}
const tornD = (a, seed, amp) => lineD(torn(a, seed, amp), true);
// wall art on one wall (A2): 5-7 large light and shade shapes with torn edges, three hairline cracks with a fork each, a flaked patch, a soot fan.
// m(u, v) -> screen {x, y} on the wall, u 0..1 across, v 0 top .. 1 floor. o { seed, sc (shade area), k (px scale, 1 = frame 0), shapes, crack0, soot, flake }
function wallArt(m, o = {}) {
  const T = INTS[IS] || INT_W, sd = o.seed ?? 1, sc = Math.sqrt(o.sc ?? 1), k = o.k ?? 1;
  const SH = o.shapes || [["s", 0.5, 0.0, 0.64, 0.085], ["s", 0.1, 0.22, 0.2, 0.1], ["s", 0.93, 0.44, 0.08, 0.13], ["s", 0.07, 0.7, 0.1, 0.08], ["s", 0.56, 0.66, 0.13, 0.06], ["l", 0.84, 0.84, 0.3, 0.13], ["l", 0.12, 0.48, 0.07, 0.16], ["l", 0.42, 0.9, 0.15, 0.06]];
  let s = "";
  SH.forEach(([kind, u, v, ru, rv], i) => {
    const pp = Array.from({ length: 12 }, (_, j) => { const an = j / 12 * 6.283, r = 1 + jit(sd * 31 + i * 13 + j, 0.26), sz = kind === "s" ? sc : 1; return m(u + jit(sd + i, 0.03) + Math.cos(an) * ru * r * sz, v + Math.sin(an) * rv * r * sz); });
    s += `<path d="${tornD(pp, sd * 7 + i, 2.9)}" fill="${kind === "s" ? T.ws : T.wl}" opacity="${kind === "s" ? 0.78 : 0.7}"/>`;
  });
  const crk = mix(T.ws, INK, 0.55), walk = (p, ang, n0, len, seed) => { const out = [p]; for (let i = 0; i < n0; i++) { ang += jit(seed + i, 0.55); p = { x: p.x + Math.cos(ang) * len * (0.7 + 0.6 * hash(seed + i + 9)), y: p.y + Math.sin(ang) * len * (0.7 + 0.6 * hash(seed + i + 19)) }; out.push(p); } return out; };
  const starts = [[0.18, 0.56], [0.8, 0.3], [0.62, 0.8]];
  starts.forEach(([u, v], i) => {
    const p0 = m(u, v), ang = hash(sd * 5 + i * 3) * 6.283, main = walk(p0, ang, 6, 28 * k, sd * 50 + i), fork = walk(main[3], ang + (i % 2 ? 0.8 : -0.8), 3, 22 * k, sd * 90 + i);
    s += `<path d="${lineD(main)} ${lineD(fork)}" fill="none" stroke="${crk}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.75"/>`;
  });
  if (o.crack0) { const main = walk(o.crack0, 1.2, 7, 30 * k, sd * 70), fork = walk(main[4], 1.9, 3, 24 * k, sd * 71); s += `<path d="${lineD(main)} ${lineD(fork)}" fill="none" stroke="${crk}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>`; }
  // flaked patch 90 x 60 px low left, two stones showing
  { const c0 = o.flake || m(0.1, 0.8), rx = 45 * k, ry = 30 * k, pp = Array.from({ length: 10 }, (_, j) => { const an = j / 10 * 6.283, r = 1 + jit(sd * 17 + j, 0.2); return { x: c0.x + Math.cos(an) * rx * r, y: c0.y + Math.sin(an) * ry * r }; });
    s += `<path d="${tornD(pp, sd * 3 + 5, 2.6)}" fill="${mix(T.ws, INK, 0.3)}" stroke="${INK}" stroke-width="2"/><rect x="${n(c0.x - rx * 0.7)}" y="${n(c0.y - ry * 0.5)}" width="${n(rx * 0.75)}" height="${n(ry * 0.8)}" rx="${n(5 * k)}" fill="${T.hl}" stroke="${INK}" stroke-width="1.8"/><rect x="${n(c0.x + rx * 0.05)}" y="${n(c0.y - ry * 0.1)}" width="${n(rx * 0.66)}" height="${n(ry * 0.72)}" rx="${n(5 * k)}" fill="${mix(T.hl, T.hs, 0.4)}" stroke="${INK}" stroke-width="1.8"/>`; }
  // soot fan above the candle: 60 x 140 px at 25 %
  if (o.soot) { const p = o.soot; s += `<path d="M${n(p.x - 8 * k)},${n(p.y)} Q${n(p.x - 28 * k)},${n(p.y - 70 * k)} ${n(p.x - 30 * k)},${n(p.y - 140 * k)} Q${n(p.x)},${n(p.y - 165 * k)} ${n(p.x + 30 * k)},${n(p.y - 140 * k)} Q${n(p.x + 28 * k)},${n(p.y - 70 * k)} ${n(p.x + 8 * k)},${n(p.y)} Z" fill="#2a1428" opacity="0.25" filter="url(#bsBlur2)"/>`; }
  return s;
}
// a floor shadow thrown AWAY from the hearth as one plum shape that starts at the legs: hull of the footprint and the footprint moved by (dx, dz)
function floorShadow(c, X, Z, rx, rz, dx, dz, op = 0.42) {
  const T = INTS[IS] || INT_W, a = sp(c, ring3(X, 0.003, Z, rx, rz, 10)).concat(sp(c, ring3(X + dx, 0.003, Z + dz, rx * 0.9, rz * 0.9, 10)));
  return a.length < 6 ? "" : `<path d="${lineD(hull(a), true)}" fill="${T.deep}" opacity="${op}"/>`;
}
// the flagstone floor: irregular flags in staggered rows, lit near the fire (#b9744e) to far (#6f4460), joints #4a2a50
function flagFloor(c) {
  const T = INTS[IS] || INT_W; let s = "", row = 0;
  for (let z = ROOM.z0; z < ROOM.z1 - 0.01; row++) {
    const dz = Math.min(0.5 + hash(row + 200) * 0.18, ROOM.z1 - z); let x = ROOM.x0 - hash(row + 210) * 0.4, i = 0;
    while (x < ROOM.x1) {
      const dx = 0.5 + hash(row * 17 + i + 220) * 0.35, a = Math.max(ROOM.x0, x), b = Math.min(ROOM.x1, x + dx), tn = hash(row * 29 + i + 230);
      if (b - a > 0.03) { const j = (k) => jit(row * 41 + i * 7 + k, 0.02), dist = Math.hypot((a + b) / 2 + 1.65, z + dz / 2 - 4.5), u = clamp(dist / 5.4), col = mix(mix(T.f0, T.f1, u), tn < 0.3 ? T.f1 : "#ffffff", tn < 0.3 ? 0.25 : tn > 0.7 ? 0.05 : 0); s += flat(c, [[a + j(1), 0, z + j(2)], [b + j(3), 0, z + j(4)], [b + j(5), 0, z + dz + j(6)], [a + j(7), 0, z + dz + j(8)]], col, `stroke="${T.fj}" stroke-width="2.6" stroke-linejoin="round"`); }
      x += dx; i++;
    }
    z += dz;
  }
  return s;
}
function thatchCeiling(c) {
  const T = INTS[IS] || INT_W;
  let s = flat(c, [[ROOM.x0, ROOM.ceil, ROOM.z0], [ROOM.x1, ROOM.ceil, ROOM.z0], [ROOM.x1, ROOM.ceil, ROOM.z1], [ROOM.x0, ROOM.ceil, ROOM.z1]], M.thatchS);
  let d1 = "", d2 = "";
  for (let i = 0; i < 260; i++) {
    const X = lerp(ROOM.x0, ROOM.x1, hash(i + 300)), Z = lerp(ROOM.z0, ROOM.z1, hash(i + 301)), L = 0.3 + hash(i + 302) * 0.4, a = sp(c, [[X, ROOM.ceil, Z], [X + jit(i + 303, 0.05), ROOM.ceil, Z + L]]);
    if (a.length === 2) { if (i % 3) d1 += `M${pt(a[0])} L${pt(a[1])} `; else d2 += `M${pt(a[0])} L${pt(a[1])} `; }
  }
  return s + `<path d="${d1}" stroke="${M.thatch}" stroke-width="2.4" opacity="0.8" fill="none" stroke-linecap="round"/><path d="${d2}" stroke="${mix(T.ts, T.deep, 0.5)}" stroke-width="2.4" opacity="0.7" fill="none" stroke-linecap="round"/>`;
}

// ---------------------------------------------------------------- FRAME 0 (F0): one flat layout all three owners build to, in pixels. room(frame0Cam(u)) lands here.
// glass plane 17 px/cm; Nora's plane 15 px/cm. Window frame outer x 97-983, y 294-1349; glass x 157-923; top lights y 354-490; bar 490-524; clear pane y 524-1289.
// Sill plank front face y 1229-1314, x 30-1050. Reveal outer edge x 42 / 1038, top y 239. Thatch + one purlin fill y 0-200. Candle x 62-122, flame top y 1059. Nora: head (300,1590), fist (455,1800).
const F0 = { K: 17, FX: 97, FY: 294, low: [{ x: 157, y: 524 }, { x: 923, y: 524 }, { x: 923, y: 1289 }, { x: 157, y: 1289 }], hole: [{ x: 42, y: 239 }, { x: 1038, y: 239 }, { x: 1038, y: 1314 }, { x: 42, y: 1314 }] };
function frame0Room(c, t, o) {
  const T = INTS[IS] || INT_W, night = MODE === "night", fire = clamp(o.fire), flick = 0.92 + 0.08 * hash(Math.floor(t * 12) + 11) + 0.03 * Math.sin(t * 7), K = F0.K, Z0 = c.zoom || 1;
  let OUT = `<rect width="${W}" height="${H}" fill="${T.deep}"/><g transform="translate(${F0.FX} ${F0.FY}) scale(${K})">${viewSvg(K, { ...o, face: o.face ?? true }, t)}</g>`, B = "", F = "", L = "";
  const hole = F0.hole, low = F0.low;
  // ---- reveal: three planes between the plaster edge and the frame (the cheek facing the fire, the other cheek, the soffit); wall drawn over their outer edge
  const e5 = [{ x: 36, y: 233 }, { x: 1044, y: 233 }, { x: 1044, y: 1320 }, { x: 36, y: 1320 }], fo = [{ x: 97, y: 294 }, { x: 983, y: 294 }, { x: 983, y: 1349 }, { x: 97, y: 1349 }];
  B += `<polygon points="${pts([e5[0], fo[0], fo[3], e5[3]])}" fill="${T.cheekL}"/><polygon points="${pts([e5[1], fo[1], fo[2], e5[2]])}" fill="${T.cheekR}"/><polygon points="${pts([e5[0], e5[1], fo[1], fo[0]])}" fill="${T.soffit}"/>`;
  B += `<path d="M42,1300 L97,1349 M1038,1300 L983,1349" stroke="${T.deep}" stroke-width="2" opacity="0.5"/><path d="M42,239 L97,294 M1038,239 L983,294" stroke="${INK}" stroke-width="2.4" opacity="0.7"/>`;
  // a soft shade falling from the soffit down the cheek that faces away from the fire
  B += `<polygon points="${pts([fo[1], { x: 1038, y: 239 }, { x: 1038, y: 700 }, fo[1], { x: 983, y: 800 }])}" fill="${T.deep}" opacity="0.18"/>`;
  // ---- plaster wall with the hand-plastered hole, wall art clipped to it
  const wid = `bsw${UID++}`, wallPath = `M0,0 L${W},0 L${W},${H} L0,${H} Z ${tornD(hole, 7, 3.2)}`;
  B += `<clipPath id="${wid}"><path d="${wallPath}" clip-rule="evenodd"/></clipPath><path d="${wallPath}" fill="${M.whitewash}" fill-rule="evenodd"/>`;
  B += `<g clip-path="url(#${wid})">${wallArt((u, v) => ({ x: u * W, y: 200 + v * 1720 }), { seed: 5, sc: o.shadeArea ?? 1, k: 1, crack0: { x: 36, y: 233 }, soot: { x: 92, y: 1050 }, flake: { x: 150, y: 1560 } })}</g>`;
  if (fire > 0.02) B += `<g clip-path="url(#${wid})"><ellipse cx="900" cy="1500" rx="${n(760 * (o.threatIn ? 0.85 : 1))}" ry="620" fill="url(#bsBloom)" opacity="${n(0.8 * fire * flick)}"/></g>`;
  B += `<path d="${tornD(hole, 7, 3.2)}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="${tornD(hole.map((p, i) => ({ x: p.x + (i % 3 === 0 || i === 3 ? 6 : -6) * (p.x < 500 ? 1 : -1), y: p.y + (i < 2 ? 6 : -6) })), 8, 2.6)}" fill="none" stroke="${T.wl}" stroke-width="2.4" opacity="0.6"/>`;
  // ---- window wood, panes, glass layer (clipped above the sill's lower edge)
  const cid = `bsc${UID++}`;
  B += `<clipPath id="${cid}"><rect x="0" y="0" width="${W}" height="1314"/></clipPath><g clip-path="url(#${cid})"><g transform="translate(${F0.FX} ${F0.FY}) scale(${K})">${winWood(K, { latch: o.latch })}</g>`;
  B += glassLayer(low, o, fire, flick, t);
  B += `<rect x="157" y="354" width="766" height="136" fill="${M.glassC}" opacity="0.05"/>`;
  B += `</g>`;
  // ---- sill: a plank 5 thick, worn front edge, 3 grain lines, one frozen wax run beside the candle; the shadow under it down to y 1420
  B += `<path d="M30,1314 L1050,1314 L1050,1372 Q1000,1400 940,1388 Q840,1420 720,1396 Q560,1416 420,1392 Q250,1418 120,1390 Q60,1396 30,1372 Z" fill="${T.deep}" opacity="0.55"/><path d="M30,1314 L1050,1314 L1050,1340 L30,1340 Z" fill="${T.deep}" opacity="0.4"/>`;
  B += `<path d="M30,1222 L1050,1222 L1050,1229 L30,1229 Z" fill="${M.woodL}" ${sk(2.4)}/><path d="M30,1229 L1050,1229 L1050,1314 L30,1314 Z" fill="${M.wood}" ${sk(3)}/><path d="M30,1286 L1050,1286 L1050,1314 L30,1314 Z" fill="${M.woodS}" opacity="0.45"/>`;
  B += `<path d="M40,1252 Q300,1249 520,1253 T1040,1251 M60,1268 Q400,1271 700,1267 T1030,1269 M40,1299 Q260,1296 560,1300 T1040,1298" stroke="${M.woodS}" stroke-width="2" fill="none" opacity="0.75"/><path d="M34,1233 L180,1232 M260,1233 L470,1234 M560,1232 L900,1233 M960,1233 L1046,1232" stroke="${mix(T.wl, "#ffffff", 0.2)}" stroke-width="3" stroke-linecap="round" opacity="0.7"/>`;
  B += `<path d="M140,1229 Q146,1252 142,1272 Q138,1278 134,1270 Q132,1250 136,1229 Z" fill="#e8c890" stroke="${INK}" stroke-width="1.4" opacity="0.95"/><path d="M120,1226 Q150,1220 168,1227 L168,1231 L118,1231 Z" fill="#e8c890" opacity="0.9"/>`;
  // ---- candle: tallow stub on a tin saucer at the left end, over the reveal (never over glass)
  B += `<g transform="translate(92 1229) scale(${K})">${PR.candle(K, { lit: o.candle, lean: o.lean, smoke: o.smoke }, t)}</g>`;
  // ---- thatch fringe + one round purlin (65 px thick, two rope lashings): y 0-200
  { let th = `<rect x="0" y="0" width="${W}" height="132" fill="${T.ts}"/>`, d1 = "", d2 = "", d3 = "";
    for (let i = 0; i < 120; i++) { const x = hash(i + 600) * (W + 40) - 20, y0 = hash(i + 601) * 70, ln = 36 + hash(i + 602) * 60; const seg = `M${n(x)},${n(y0)} l${n(jit(i + 603, 6))},${n(ln)} `; if (i % 3 === 0) d1 += seg; else if (i % 3 === 1) d2 += seg; else d3 += seg; }
    th += `<path d="${d1}" stroke="${T.tl}" stroke-width="5" opacity="0.9" fill="none" stroke-linecap="round"/><path d="${d2}" stroke="${mix(T.tl, "#ffffff", 0.18)}" stroke-width="3" opacity="0.7" fill="none" stroke-linecap="round"/><path d="${d3}" stroke="${mix(T.ts, T.deep, 0.5)}" stroke-width="4" opacity="0.7" fill="none" stroke-linecap="round"/>`;
    // purlin: a round beam
    th += `<path d="M-10,106 Q540,96 1090,108 L1090,171 Q540,161 -10,170 Z" fill="${M.wood}" ${sk(3.4)}/><path d="M-10,106 Q540,96 1090,108 L1090,122 Q540,112 -10,120 Z" fill="${M.woodL}" opacity="0.6"/><path d="M-10,158 Q540,148 1090,159 L1090,171 Q540,161 -10,170 Z" fill="${M.woodS}" opacity="0.7"/><path d="M30,140 Q300,136 560,141 T1050,139" stroke="${M.woodS}" stroke-width="2" fill="none" opacity="0.6"/>`;
    const rope = mix(T.tl, T.ts, 0.5); for (const x of [262, 806]) { th += `<path d="M${x - 17},100 L${x + 17},100 L${x + 17},178 L${x - 17},178 Z" fill="${rope}" ${sk(2.6)}/>`; for (let y = 104; y < 176; y += 10) th += `<path d="M${x - 17},${y + 8} L${x + 17},${y}" stroke="${mix(T.ts, INK, 0.5)}" stroke-width="2.4"/>`; }
    for (let i = 0; i < 70; i++) { const x = hash(i + 650) * W, y0 = 95 + hash(i + 651) * 30, ln = 40 + hash(i + 652) * 70, wd = 4 + hash(i + 653) * 3; th += `<path d="M${n(x - wd)},${n(y0)} L${n(x + jit(i + 654, 5))},${n(Math.min(200, y0 + ln))} L${n(x + wd)},${n(y0)} Z" fill="${i % 3 ? T.tl : mix(T.tl, T.ts, 0.4)}" ${sk(1.2)}/>`; }
    B += th; }
  // ---- bed: back board + head post stub (stops at h 95), straw pillow with a dent, patchwork quilt in 14 cm (210 px) squares over the body mound
  B += `<path d="M-20,1440 L1100,1452 L1100,1700 L-20,1700 Z" fill="${M.wood}" ${sk(3.4)}/><path d="M-20,1440 L1100,1452 L1100,1480 L-20,1470 Z" fill="${M.woodL}" opacity="0.55"/><path d="M-20,1560 Q500,1566 1100,1556 M-20,1630 Q500,1624 1100,1634" stroke="${M.woodS}" stroke-width="2.4" fill="none" opacity="0.7"/>`;
  B += `<path d="M-20,1330 L74,1334 L70,1560 L-20,1560 Z" fill="${M.wood}" ${sk(3.4)}/><path d="M-20,1330 L74,1334 L74,1352 L-20,1348 Z" fill="${M.woodL}" opacity="0.6"/>`;
  { const straw = tintS("#e6b866"), strawS = tintS("#c48f4e"), pp = [{ x: -10, y: 1486 }, { x: 300, y: 1470 }, { x: 560, y: 1482 }, { x: 640, y: 1560 }, { x: 652, y: 1700 }, { x: 632, y: 1840 }, { x: 560, y: 1900 }, { x: 300, y: 1912 }, { x: -10, y: 1902 }];
    B += `<path d="${blob(pp)}" fill="${straw}" ${sk(3.4)}/>`;
    for (const y of [1540, 1840]) B += `<path d="M10,${y} Q300,${y - 8} 630,${y + 6}" stroke="${strawS}" stroke-width="22" fill="none" opacity="0.8"/><path d="M10,${y - 11} Q300,${y - 19} 630,${y - 5} M10,${y + 11} Q300,${y + 3} 630,${y + 17}" stroke="${mix(strawS, INK, 0.3)}" stroke-width="1.6" fill="none" stroke-dasharray="7 5" opacity="0.8"/>`;
    B += `<path d="M60,1680 Q60,1600 200,1580 Q330,1570 440,1650 Q500,1720 440,1790 Q330,1860 180,1830 Q60,1790 60,1680 Z" fill="${strawS}" opacity="0.5"/><path d="M60,1680 Q60,1600 200,1580 Q330,1570 440,1650" stroke="${mix(strawS, INK, 0.4)}" stroke-width="2.6" fill="none" opacity="0.7"/>`;
    B += `<path d="M540,1500 Q600,1540 610,1620" stroke="${mix(straw, "#ffffff", 0.25)}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.7"/>`; }
  { const cols = ["#b8452f", "#3f5f9a", "#d99a3a", "#6a4a7a", "#cfae7c"].map(tintS), con = [{ x: 430, y: 1930 }, { x: 452, y: 1830 }, { x: 505, y: 1750 }, { x: 585, y: 1692 }, { x: 700, y: 1655 }, { x: 830, y: 1642 }, { x: 960, y: 1662 }, { x: 1090, y: 1722 }, { x: 1090, y: 1930 }], qid = `bsq${UID++}`;
    const sh = (x) => -34 * Math.exp(-(((x - 800) / 230) ** 2)) + 16 * Math.sin(x / 150), cx = (i) => 280 + i * 210, cy = (i, j) => 1520 + j * 210 + sh(cx(i)) + 6 * i;
    let q = `<clipPath id="${qid}"><path d="${blob(con)}"/></clipPath><g clip-path="url(#${qid})">`;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const idx = (i + 2 * j + Math.floor(hash(i * 13 + j * 7 + 301) * 2)) % 5, mended = i === 3 && j === 2, P = [{ x: cx(i), y: cy(i, j) }, { x: cx(i + 1), y: cy(i + 1, j) }, { x: cx(i + 1), y: cy(i + 1, j + 1) }, { x: cx(i), y: cy(i, j + 1) }];
      q += `<polygon points="${pts(P)}" fill="${mended ? tintS("#8a6a4a") : cols[idx]}"/>`;
      if (mended) q += `<polygon points="${pts(sub(P, 0.22, 0.78, 0.2, 0.8))}" fill="${tintS("#b8452f")}" stroke="#2a1a14" stroke-width="2.4" stroke-dasharray="6 4"/>`;
      q += `<polygon points="${pts(sub(P, 0.04, 0.96, 0.04, 0.96))}" fill="none" stroke="#f0dcb0" stroke-width="2.2" stroke-dasharray="9 7" opacity="0.8"/><polygon points="${pts(P)}" fill="none" stroke="${INK}" stroke-width="1.6" opacity="0.5"/>`; }
    q += `</g><path d="${blob(con)}" fill="none" ${sk(3.4)}/>`;
    B += q; B += `<path d="M430,1930 L452,1830 Q505,1750 585,1692 L600,1710 Q520,1770 480,1840 L470,1930 Z" fill="${T.deep}" opacity="0.28"/>`;
    // the cold patch of the pane and its bar on the quilt once the candle is out (shots 17+): crisp, #7f8fd0 at 45 %
    if (night && o.candle < 0.05) { const pa = (x, y) => ({ x: 560 + x * 0.9 + y * 0.18, y: 1650 + y * 0.95 }); const quad = (a, b, c2, d) => `<polygon points="${pts([pa(a, b), pa(c2, b), pa(c2, d), pa(a, d)])}"/>`;
      B += `<g fill="#7f8fd0" opacity="0.45" clip-path="url(#${qid})">${quad(0, 0, 330, 220)}${quad(0, -36, 142, -8)}${quad(150, -36, 330, -8)}</g>`; } }
  // ---- front: the foot board's top edge, a strip across the very bottom
  F += `<path d="M-10,1896 Q540,1890 1090,1898 L1090,1930 L-10,1930 Z" fill="${M.wood}" ${sk(3.4)}/><path d="M-10,1896 Q540,1890 1090,1898 L1090,1906 Q540,1898 -10,1904 Z" fill="${M.woodL}" opacity="0.6"/>`;
  // ---- light: the lower-right bloom (the wall's brightest area), the candle's small pool (<= 30 %), the cold moon wash in E
  if (fire > 0.02) L += `<ellipse cx="760" cy="1850" rx="480" ry="190" fill="url(#bsPool)" opacity="${n(0.07 * fire * flick)}" ${scr}/>`;
  if (o.candle > 0.02) L += `<circle cx="92" cy="1100" r="60" fill="url(#bsGlow)" opacity="${n(0.3 * o.candle * flick)}" ${scr}/>`;
  if (night && IS === "E") L += `<ellipse cx="640" cy="1700" rx="520" ry="260" fill="url(#bsCold)" opacity="0.3" ${scr}/>`;
  if (o.rim > 0.02) L += `<path d="${tornD(hole, 7, 3.2)}" fill="none" stroke="${M.rim}" stroke-width="${n(3 + 1.5 * o.rim)}" stroke-linejoin="round" opacity="${n(0.85 * o.rim)}"/>`;
  { const sh0 = o.shade ?? 0.1; if (sh0 > 0.001) L += `<rect width="${W}" height="${H}" fill="${T.deep}" opacity="${n(sh0)}" style="mix-blend-mode:multiply"/>`; }
  // ---- the push-in: the whole picture scales about (540, 960); window info and slots follow
  const zt = (p) => ({ x: 540 + (p.x - 540) * Z0, y: 960 + (p.y - 960) * Z0 }), zg = (s2) => Z0 === 1 ? s2 : `<g transform="translate(540 960) scale(${ns(Z0)}) translate(-540 -960)">${s2}</g>`;
  const lowZ = low.map(zt), face = zt({ x: 505, y: 830 }), holeZ = hole.map(zt);
  const winInfo = { glass: lowZ, sash: fo.map(zt), clip: polyD(holeZ), aperture: holeZ, glassPx: { cx: (lowZ[0].x + lowZ[2].x) / 2, cy: (lowZ[0].y + lowZ[2].y) / 2, w: (lowZ[1].x - lowZ[0].x), h: (lowZ[2].y - lowZ[1].y) }, crack: null, face: { x: face.x, y: face.y, h: 510 * Z0 }, at: (u, v) => quadPt(lowZ, u, 1 - v), s: 1700 * Z0, gap: 0, zoom: Z0 };
  const sl = (x, y, s2) => ({ ...zt({ x, y }), s: s2 * Z0 });
  const slots = { nora: sl(300, 1590, 1500), fist: sl(455, 1800, 1500), pillow: sl(300, 1690, 1500), bed: sl(760, 1750, 1500), sill: sl(92, 1229, 1700), comb: sl(500, 1229, 1700), face: sl(505, 830, 1700), tongs: sl(0, 0, 1), chair: sl(0, 0, 1), fire: sl(900, 1560, 1500) };
  return { outside: zg(OUT), back: zg(B), front: zg(F), light: zg(L), window: winInfo, slots };
}

function roomImpl(c, t, st = {}) {
  const o = { fire: 1, gutter: 0, candle: 1, smoke: 0, lean: 0, open: 0, latch: 0, fog: 0, streaks: 0, rim: Math.max(0, TH), rattle: 0, swing: 0, rock: 0, empty: false, shawl: true, sun: 0, dust: 0, faraway: 0, mistW: 1, base: true, ...st };
  if (c.frame0) return frame0Room(c, t, { ...o, threatIn: TH > 0.5 });
  const T = INTS[IS] || INT_W, night = MODE === "night", morn = MODE === "morn", fire = clamp(o.fire), flick = 0.92 + 0.08 * hash(Math.floor(t * 12) + 11) + 0.03 * Math.sin(t * 7), G = winGeom(o.open), thr = TH > 0.5;
  let OUT = o.base === false ? "" : `<rect width="${W}" height="${H}" fill="${night ? T.deep : M.dark}"/>`, B = "", F = "", L = "";
  // ---- the view through the window (outside layer): drawn on the glass plane, clipped later by the wall hole
  OUT += sprite(c, [WIN.glassX, G.yT, WIN.zHinge], [0, 0, -1], (k) => viewSvg(k, o, t));
  // ---- ceiling, walls (plaster shapes, cracks, flakes), floor, rug, floor shadows, beams
  const kk = clamp(PC(c, 0, 1, ROOM.z1).s / 1900, 0.3, 1), wclip = (id, q, art) => `<clipPath id="${id}"><path d="${polyD(q)}"/></clipPath><g clip-path="url(#${id})">${art}</g>`;
  B += thatchCeiling(c);
  { const q = sp(c, planeQ.back(0, ROOM.ceil)); B += shape(c, planeQ.back(0, ROOM.ceil), M.whitewash, 3, 3) + wclip(`bsw${UID++}`, q, wallArt((u, v) => PC(c, lerp(ROOM.x0, ROOM.x1, u), lerp(ROOM.ceil, 0, v), ROOM.z1), { seed: 2, sc: thr ? 1.15 : 1, k: kk })); }
  { const q = sp(c, planeQ.left(0, ROOM.ceil)); B += shape(c, planeQ.left(0, ROOM.ceil), mix(M.whitewash, M.whitewashS, 0.28), 4, 3) + wclip(`bsw${UID++}`, q, wallArt((u, v) => PC(c, ROOM.x0, lerp(ROOM.ceil, 0, v), lerp(ROOM.z0, ROOM.z1, u)), { seed: 3, sc: thr ? 1.15 : 1, k: kk, shapes: [["s", 0.5, 0.0, 0.7, 0.1], ["s", 0.2, 0.4, 0.15, 0.12], ["s", 0.8, 0.6, 0.12, 0.1], ["l", 0.7, 0.2, 0.15, 0.1]] })); }
  B += flagFloor(c) + `<path d="${polyD(sp(c, [[ROOM.x0, 0, ROOM.z0], [ROOM.x1, 0, ROOM.z0], [ROOM.x1, 0, ROOM.z1], [ROOM.x0, 0, ROOM.z1]]))}" fill="none" ${sk(3)}/>`;
  B += WORLD.rug(c, t);
  B += floorShadow(c, CHAIR.X, CHAIR.Z, 0.3, 0.38, 0.32, -0.85, 0.4) + floorShadow(c, STOOL.X, STOOL.Z, 0.17, 0.17, -0.25, -0.55, 0.38) + floorShadow(c, BUCKET.X, BUCKET.Z, 0.15, 0.15, 0.55, -0.12, 0.38) + floorShadow(c, 0.1, 4.68, 0.65, 0.12, 0.7, -0.22, 0.4);
  { const q = sp(c, [[0.75, 1.9, 4.79], [1.35, 1.55, 4.79], [1.35, 0, 4.79], [0.75, 0, 4.79]]); if (q.length > 3) B += `<path d="${polyD(q)}" fill="${T.deep}" opacity="0.4"/>`; }
  for (const Z of [1.2, 2.9, 4.5]) B += rod(c, [ROOM.x0, ROOM.beam, Z], [ROOM.x1, ROOM.beam, Z], 0.075, M.wood);
  // ---- objects on the back wall + floor, sorted far to near
  const objs = [];
  const add = (at, svg, fr = false) => objs.push({ d: depthOf(c, ...at), s: svg, fr });
  add([-1.65, 0.1, 4.7], box(c, HEARTH.slab.x0, HEARTH.slab.x1, 0, HEARTH.slab.y, HEARTH.slab.z0, HEARTH.slab.z1, { front: M.flag, top: mix(M.flag, "#ffffff", 0.08), side: M.flagS }, 101));
  add([-1.65, 1, 4.79], sprite(c, [-1.65, 0, 4.8], [1, 0, 0], (k) => PR.hearth(k, { fire: o.fire, gutter: o.gutter, sparks: o.sparks, sparkAt: o.sparkAt }, t)));
  add([0.1, 1, 4.79], sprite(c, [DRESSER.x0 / 2 + DRESSER.x1 / 2, 0, 4.8], [1, 0, 0], (k) => PR.dresser(k, { rattle: o.rattle, fire: o.fire }, t)));
  add([0.1, 2, 4.79], sprite(c, [CROSS.X, CROSS.Y, 4.8], [1, 0, 0], (k) => PR.cross(k, { swing: o.swing * 9 * Math.sin(t * 5.5) })));
  add([STOOL.X, 0.15, STOOL.Z], WORLD.stool(c, t));
  add([BUCKET.X, 0.1, BUCKET.Z], WORLD.bucket(c, t));
  add([CHAIR.X, 0.5, CHAIR.Z], WORLD.chair(c, t, { rock: o.rock, empty: o.empty, shawl: o.shawl, part: "back" }));
  add([CHAIR.X, 0.5, CHAIR.Z], WORLD.chair(c, t, { rock: o.rock, empty: o.empty, shawl: o.shawl, part: "front" }), true);
  add([1.9, 0.4, 3.8], WORLD.bed(c, t, { part: "back" }));
  add([1.9, 0.4, 3.8], WORLD.bed(c, t, { part: "front" }), true);
  // from shot 17 (candle out): a cold patch in the shape of the pane and its bar, #7f8fd0 at 45 %, crisp, on the quilt and the floor under the window
  if (night && o.candle < 0.05 && !o.noPatch) {
    const dir = [-0.9, -0.8, -0.7];
    const proj = (Z, Y, plane) => { const tt = (Y - plane) / 0.8; return [WIN.glassX + dir[0] * tt, plane, Z + dir[2] * tt]; };
    const patch = (plane, clipQuad, dd) => { let g = ""; const zs = [WIN.zFree + WIN.frame, WIN.zHinge - WIN.frame];
      const mk = (y0, y1, za, zb) => flat(c, [proj(za, y1, plane), proj(zb, y1, plane), proj(zb, y0, plane), proj(za, y0, plane)], "#7f8fd0", 'opacity="0.45"');
      g += mk(WIN.y0, WIN.y0 + WIN.lowH, zs[0], zs[1]) + mk(WIN.y0 + WIN.lowH + 0.02, WIN.y0 + WIN.h, zs[0], 3.78) + mk(WIN.y0 + WIN.lowH + 0.02, WIN.y0 + WIN.h, 3.82, zs[1]);
      return g; };
    const qid = `bsqp${UID++}`, qs = sp(c, [[1.26, BED.mat + 0.02, 3.04], [2.22, BED.mat + 0.02, 3.04], [2.22, BED.mat + 0.02, 4.56], [1.26, BED.mat + 0.02, 4.56]]);
    if (qs.length > 3) add([1.9, 0.4, 3.8], `<clipPath id="${qid}"><path d="${polyD(qs)}"/></clipPath><g clip-path="url(#${qid})">${patch(BED.mat + 0.02)}</g>`, true), objs[objs.length - 1].d -= 0.5;
    add([1.4, 0, 2.8], patch(0.002)), objs[objs.length - 1].d += 0.5;
  }
  // ---- the right wall with the window hole; reveals (splayed: 25 cm deep, the hole 1.25 cm wider than the frame); sash + glass; sill plank; candle
  const fz0 = FACE.z0, fz1 = FACE.z1, gx = WIN.glassX, hole = [[ROOM.x1, FACE.yT, fz1], [ROOM.x1, FACE.yT, fz0], [ROOM.x1, FACE.yB, fz0], [ROOM.x1, FACE.yB, fz1]];
  const wallR = sp(c, planeQ.right(0, ROOM.ceil)), holeS = sp(c, hole);
  let Wn = "";
  // reveal planes: soffit, the cheek facing the fire (+Z side's neighbour: z0), the other cheek, the stone sill top; coloured from the state table
  const fr0 = [gx, G.yT, WIN.zFree], fr1 = [gx, G.yT, WIN.zHinge], fb0 = [gx, G.yB, WIN.zFree], fb1 = [gx, G.yB, WIN.zHinge];
  Wn += shape(c, [[ROOM.x1, FACE.yT, fz1], [ROOM.x1, FACE.yT, fz0], fr0, fr1], T.soffit, 111, 2.6);
  Wn += shape(c, [[ROOM.x1, FACE.yT, fz1], fr1, fb1, [ROOM.x1, FACE.yB, fz1]], T.cheekR, 112, 2.6);
  Wn += shape(c, [[ROOM.x1, FACE.yT, fz0], fr0, fb0, [ROOM.x1, FACE.yB, fz0]], T.cheekL, 113, 2.6);
  Wn += shape(c, [[ROOM.x1, FACE.yB, fz0], [ROOM.x1, FACE.yB, fz1], fb1, fb0], mix(T.hl, T.wl, 0.3), 114, 2.6);
  // sash: wood with the panes cut out (evenodd) + the window art in local cm on the sash plane; glass layer on the clear pane
  const fr = sp(c, G.outer()), low = sp(c, G.low()), uL = sp(c, G.upL()), uR = sp(c, G.upR());
  Wn += `<path d="${polyD(fr)} ${polyD(low)} ${polyD(uL)} ${polyD(uR)}" fill="${M.wood}" fill-rule="evenodd" ${sk(3)}/>`;
  Wn += sprite(c, G.S(0, G.yT), G.dir, (k) => winWood(k, { latch: o.latch }));
  Wn += `<polygon points="${pts(uL)}" fill="${M.glassC}" opacity="0.06"/><polygon points="${pts(uR)}" fill="${M.glassC}" opacity="0.06"/>` + glassLayer(low, o, night ? fire : 0, flick, t);
  if (o.wetDots) Wn += glassWet({ at: (u, v) => quadPt(low, u, 1 - v), glassPx: { w: Math.hypot(low[1].x - low[0].x, low[1].y - low[0].y) } }, t, { dots: o.wetDots });
  // the sill plank: 5 thick, worn front edge, 3 grain lines, a frozen wax run beside the candle; its shadow on the wall under it
  { const sillTop = morn ? "#f0e2c4" : mix(M.wood, M.woodL, 0.5), z0 = FACE.z0 - 0.02, z1 = FACE.z1 + 0.02;
    Wn += flat(c, [[ROOM.x1, 0.985, z1], [ROOM.x1, 0.985, z0], [ROOM.x1, 0.84, z0 + 0.03], [ROOM.x1, 0.84, z1 - 0.03]], T.deep, 'opacity="0.5"');
    Wn += box(c, SILL.X0, SILL.X1, 0.985, SILL.Y, z0, z1, { front: M.wood, top: sillTop, side: M.woodS }, 120, 2.6);
    for (const y of [0.997, 1.01, 1.024]) Wn += `<path d="${lineD(sp(c, [[SILL.X0 - 0.001, y, z0 + 0.02], [SILL.X0 - 0.001, y + jit(y * 99, 0.002), z1 - 0.02]]))}" stroke="${M.woodS}" stroke-width="1.4" opacity="0.7" fill="none"/>`;
    Wn += `<path d="${lineD(sp(c, [[SILL.X0 - 0.001, SILL.Y - 0.003, z0 + 0.01], [SILL.X0 - 0.001, SILL.Y - 0.003, z1 - 0.01]]))}" stroke="${mix(T.wl, "#ffffff", 0.2)}" stroke-width="2.4" stroke-dasharray="22 9 40 12" opacity="0.7" fill="none"/>`;
    Wn += flat(c, ring3(CANDLE.X - 0.04, SILL.Y + 0.001, CANDLE.Z - 0.03, 0.03, 0.03, 8, 125, 0.2), "#e8c890", 'opacity="0.95"'); }
  Wn += sprite(c, [CANDLE.X, CANDLE.Y, CANDLE.Z], [0, 0, -1], (k) => PR.candle(k, { lit: o.candle, lean: o.lean, smoke: o.smoke }, t));
  // the wall face with the hand-plastered hole; wall art over it
  { const wid = `bsw${UID++}`, wq = `${polyD(wallR)} ${polyD(holeS)}`;
    Wn += `<path d="${wq}" fill="${M.whitewash}" fill-rule="evenodd" ${sk(3)}/><clipPath id="${wid}"><path d="${wq}" clip-rule="evenodd"/></clipPath>`;
    const tl = holeS[0];
    Wn += `<g clip-path="url(#${wid})">${wallArt((u, v) => PC(c, ROOM.x1, lerp(ROOM.ceil, 0, v), lerp(ROOM.z1, ROOM.z0, u)), { seed: 4, sc: thr ? 1.15 : 1, k: kk, crack0: tl, soot: (() => { const p = PC(c, CANDLE.X, CANDLE.Y + 0.13, CANDLE.Z); return { x: p.x, y: p.y - 0.02 * p.s }; })() })}</g>`; }
  if (o.rim > 0.02) Wn += `<path d="${polyD(holeS)}" fill="none" stroke="${M.rim}" stroke-width="${n(3 + 1.5 * o.rim)}" stroke-linejoin="round" opacity="${n(0.85 * o.rim)}"/>`;
  if (o.wetSill > 0) Wn += sillWet(c, t, { p: o.wetSill });
  B += Wn;
  if (o.shadowPass != null) B += bansheeShadow(c, t, { ...(o.shadow || {}), pass: o.shadowPass });   // MISSING API 1: on the wall, under the furniture
  if (o.drops) B += floorDrops(c, t, o.drops);
  B += objs.filter((q) => !q.fr).sort((a, b) => b.d - a.d).map((q) => q.s).join("");
  F += objs.filter((q) => q.fr).sort((a, b) => b.d - a.d).map((q) => q.s).join("");

  // ---- window info for the people layers
  const lowS = low.length === 4 ? low : [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }], glassTop = lowS[0], glassBot = lowS[3], face = quadPt(lowS, 0.5, 0.5);
  const winInfo = {
    glass: lowS, sash: fr, clip: `${polyD(holeS)}`, aperture: holeS,
    glassPx: { cx: face.x, cy: face.y, w: Math.hypot(lowS[1].x - lowS[0].x, lowS[1].y - lowS[0].y), h: Math.hypot(glassBot.x - glassTop.x, glassBot.y - glassTop.y) },
    crack: o.open > 0.01 ? [sp(c, [G.S(1, G.yT)])[0], sp(c, [[ROOM.x1, G.yT, WIN.zFree]])[0], sp(c, [[ROOM.x1, G.yB, WIN.zFree]])[0], sp(c, [G.S(1, G.yB)])[0]] : null,
    face: { x: face.x, y: face.y, h: Math.hypot(glassBot.x - glassTop.x, glassBot.y - glassTop.y) }, at: (u, v) => quadPt(lowS, u, 1 - v), s: PC(c, WIN.glassX, 1.2, WIN.zc).s,
    gap: winGap(o.open),
  };
  const slots = { tongs: PC(c, TONGS.X, TONGS.Y, TONGS.Z), chair: PC(c, CHAIR.X, CHAIR.seat, CHAIR.Z), bed: PC(c, 2.0, BED.mat, 3.8), pillow: PC(c, 2.43, BED.mat + 0.1, 3.85), sill: PC(c, CANDLE.X, SILL.Y, WIN.zc), comb: PC(c, 2.78, SILL.Y, 3.7), fire: PC(c, -1.65, 0.45, 4.7), nora: PC(c, 2.4, 0.74, 4.03), face: PC(c, WIN.glassX, 1.19, WIN.zc) };

  // ================= LIGHT: a soft plum shade with holes where the light is, then warm / cold screens
  const fo = PC(c, -1.65, 0.5, 4.8), ff = PC(c, -1.4, 0, 4.2), fs = clamp(1.3 * fo.s, 200, 380), wc = PC(c, WIN.glassX, 1.2, WIN.zc), cf = PC(c, CANDLE.X, CANDLE.Y + 0.1, CANDLE.Z), rad = fs * (0.75 + 0.25 * fire) * flick * (thr ? 0.85 : 1);
  const shadeBase = o.shade ?? (night ? 0.1 : 0);
  const mid = `bsm${UID++}`;
  if (shadeBase > 0.001) {
    L += `<mask id="${mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>`;
    if (fire > 0.02) L += `<ellipse cx="${n(ff.x)}" cy="${n(ff.y)}" rx="${n(rad * 1.25)}" ry="${n(rad * 0.62)}" fill="url(#bsHole)" opacity="${n(clamp(fire * 1.2))}"/><circle cx="${n(fo.x)}" cy="${n(fo.y)}" r="${n(rad * 1.1)}" fill="url(#bsHole)" opacity="${n(fire)}"/>`;
    if (o.candle > 0.02) L += `<circle cx="${n(cf.x)}" cy="${n(cf.y)}" r="${n(Math.min(0.55 * cf.s, 300))}" fill="url(#bsHole)" opacity="${n(0.8 * o.candle)}"/>`;
    L += `</mask><rect width="${W}" height="${H}" fill="${T.deep}" opacity="${n(shadeBase)}" mask="url(#${mid})" style="mix-blend-mode:multiply"/>`;
  }
  { const lift = o.lift ?? (night ? 0.08 * clamp(TH) : 0); if (lift > 0.001) L += `<rect width="${W}" height="${H}" fill="#bfe0ff" opacity="${n(lift)}" ${scr}/>`; }
  // fire: the wall within 1.5 m of the hearth #f6b060, the floor pool ~260 px at 2:1, the opening's glow; flicker seeded
  if (fire > 0.02) {
    const pb = night ? (TH <= 0 ? 0.62 : lerp(0.62, 0.45, TH)) : 0.3, wr = 1.5 * fo.s * (thr ? 0.85 : 1);
    L += `<circle cx="${n(fo.x)}" cy="${n(fo.y)}" r="${n(wr)}" fill="url(#bsBloom)" opacity="${n(0.7 * fire * flick)}" ${scr}/><ellipse cx="${n(ff.x)}" cy="${n(ff.y)}" rx="${n(rad)}" ry="${n(rad / 2)}" fill="url(#bsPool)" opacity="${n(pb * fire * flick)}" ${scr}/><circle cx="${n(fo.x)}" cy="${n(fo.y + 0.1 * fo.s)}" r="${n(0.6 * fo.s)}" fill="url(#bsGlow)" opacity="${n(fire * flick * 0.85)}" ${scr}/>`;
    for (let i = 0; i < 16; i++) { const a = hash(i + 870) * 6.28 + t * (0.1 + 0.15 * hash(i + 880)), rr = 0.2 + 0.8 * hash(i + 890), p = PC(c, -1.65 + Math.cos(a) * rr * 1.2, 0.9 + Math.sin(a * 1.3 + i) * rr * 0.6, 4.3 - 0.9 * hash(i + 900)); L += `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(Math.max(1.1, (0.004 + 0.006 * hash(i + 910)) * p.s))}" fill="${M.fire}" opacity="${n(fire * (0.25 + 0.5 * hash(i + 920)) * (0.6 + 0.4 * Math.sin(t * 2 + i)))}" ${scr}/>`; }
  }
  // the candle's own pool: 120 px radius at 30 % at most (at frame-0 scale)
  if (o.candle > 0.02) L += `<circle cx="${n(cf.x)}" cy="${n(cf.y)}" r="${n(Math.max(36, 120 * cf.s / 1700))}" fill="url(#bsGlow)" opacity="${n(0.3 * o.candle * flick)}" ${scr}/>`;
  if (night) {
    if (o.rim > 0.02) L += `<circle cx="${n(wc.x)}" cy="${n(wc.y)}" r="${n(0.75 * wc.s)}" fill="url(#bsCold)" opacity="${n(0.4 * o.rim)}" ${scr}/>`;
    if (IS === "E") { const bp = PC(c, 2.0, BED.mat, 3.8); L += `<ellipse cx="${n(bp.x)}" cy="${n(bp.y - 0.05 * bp.s)}" rx="${n(0.9 * bp.s)}" ry="${n(0.36 * bp.s)}" fill="url(#bsCold)" opacity="0.3" ${scr}/>`; }
  }
  // morning: the sun shaft from the window in the crisp shape of the pane and its bar, a soft haze around it, dust motes
  if (o.sun > 0.01) {
    const kx = 3.2, pr = (Z, Y) => [WIN.glassX - kx * Y, 0.002, Z + 0.1 * (Y - 1.2)], zs = [WIN.zFree + WIN.frame, WIN.zHinge - WIN.frame];
    const shaft = (y0, y1, za, zb) => flat(c, [pr(za, y1), pr(zb, y1), pr(zb, y0), pr(za, y0)], M.sun, `opacity="${n(0.5 * o.sun)}" ${scr.replace("style=\"", "style=\"")}`);
    L += shaft(WIN.y0, WIN.y0 + WIN.lowH, zs[0], zs[1]) + shaft(WIN.y0 + WIN.lowH + 0.02, WIN.y0 + WIN.h, zs[0], 3.78) + shaft(WIN.y0 + WIN.lowH + 0.02, WIN.y0 + WIN.h, 3.82, zs[1]);
    const g0 = [[ROOM.x1, FACE.yT, fz1], [ROOM.x1, FACE.yT, fz0], [ROOM.x1, FACE.yB, fz0], [ROOM.x1, FACE.yB, fz1]], land = [[-0.7, 0, 3.15], [-1.9, 0, 3.15], [-1.9, 0, 4.05], [-0.7, 0, 4.05]], hl = hull(sp(c, g0).concat(sp(c, land)));
    L += `<polygon points="${pts(hl)}" fill="${M.sun}" opacity="${n(0.12 * o.sun)}" ${scr}/>`;
    const dn = Math.round(24 * clamp(o.dust));
    for (let i = 0; i < dn; i++) { const u = hash(i + 800), v = hash(i + 810), a = sp(c, [[ROOM.x1, lerp(G.yB, G.yT, v), lerp(fz0, fz1, u)]])[0], b = sp(c, [[lerp(-0.7, -1.9, v), 0.2, lerp(3.15, 4.05, u)]])[0], w = hash(i + 820); if (!a || !b) continue; const p = { x: lerp(a.x, b.x, w) + Math.sin(t * 0.7 + i) * 6, y: lerp(a.y, b.y, w) - ((t * 6 * (0.5 + hash(i))) % 30) }; L += `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(1.3 + 2 * hash(i + 830))}" fill="#fff0b0" opacity="${n(o.sun * (0.35 + 0.4 * Math.sin(t + i) ** 2))}" ${scr}/>`; }
  }
  if (o.breath > 0) F += breathRoll(c, t, { p: o.breath, open: o.open });   // MISSING API 6
  return { outside: OUT, back: B, front: F, light: L, window: winInfo, slots };
}
export const room = inside(roomImpl);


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
// the night field: pale moon-sheen patches and grass tufts so the ground is never one flat navy (A5: dark flat area 30 % at most)
function nightGround(c, hz) {
  let s = "";
  for (let i = 0; i < 9; i++) { const Z = 4 + hash(i + 1100) * 30, X = jit(i + 1110, 10), p = PC(c, X, 0, Z); s += `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(p.s * (1.6 + 3 * hash(i + 1120)))}" ry="${n(p.s * 0.32)}" fill="${mix(M.grass, "#6a82c0", 0.32)}" opacity="0.55"/>`; }
  let d1 = "", d2 = "";
  for (let i = 0; i < 90; i++) { const Z = 2.5 + hash(i + 1200) * 26, X = jit(i + 1210, 7), p = PC(c, X, 0, Z), h = Math.max(6, 0.2 * p.s * (0.6 + hash(i + 1220))); const seg = `M${n(p.x - 0.3 * h)},${n(p.y)} Q${n(p.x - 0.2 * h)},${n(p.y - 0.6 * h)} ${n(p.x - 0.5 * h)},${n(p.y - h)} M${n(p.x)},${n(p.y)} Q${n(p.x)},${n(p.y - 0.7 * h)} ${n(p.x + 0.05 * h)},${n(p.y - 1.1 * h)} M${n(p.x + 0.3 * h)},${n(p.y)} Q${n(p.x + 0.2 * h)},${n(p.y - 0.6 * h)} ${n(p.x + 0.55 * h)},${n(p.y - 0.95 * h)} `; if (i % 2) d1 += seg; else d2 += seg; }
  return s + `<path d="${d1}" stroke="${mix(M.grass, "#8aa2e0", 0.45)}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.8"/><path d="${d2}" stroke="${mix(M.grass, INK, 0.3)}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.8"/>`;
}
// SET 3 close frame (shot 3): 4.3 px/cm, ground line y 1560; the window wall is a 3/4 plane from x 740 to the right edge, in the house's own moon shadow (#4a5aa0), the moonlit gable to its left;
// glass h 100-155 = y 1130-894 glowing #ffb040 with a warm fan on the mist; eave line y 678, thatch overhang 35 cm (edge at x 590); moon upper left (190, 330) r 70
function exteriorClose(c, t, st = {}) {
  const o = { mist: 1, glow: 1, shade: 0, moon: [190, 330, 70], figure: true, fig: 0, ...st }, hz = 1044, gy = 1560, eaveY = (x) => 678 + (x - 590) * 0.096, gnd = (x) => gy - (x - 740) * 0.2;
  const shadowW = M.whitewashS, lit = M.whitewash, mk = clamp(o.mist) * M.mistA * 2.4;
  let B = sky({ h0: hz }, t, { moon: o.moon, horizon: hz }), F = "", L = "";
  B += bumpLine(-20, W + 20, hz + 4, 26, mix(M.grass, M.sky3, 0.2), 3) + bumpLine(-20, W + 20, hz + 14, 16, mix(M.grass, INK, 0.35), 11);
  B += `<rect x="0" y="${hz + 16}" width="${W}" height="${H}" fill="${M.grass}"/>`;
  for (let i = 0; i < 7; i++) B += `<ellipse cx="${n(hash(i + 1300) * W)}" cy="${n(hz + 60 + i * 70)}" rx="${n(160 + 90 * hash(i + 1310))}" ry="${n(24 + 8 * i)}" fill="${mix(M.grass, "#6a82c0", 0.32)}" opacity="0.5"/>`;
  B += mistPatch(300, hz + 20, 520, 70, mk * 0.9) + mistPatch(820, hz + 40, 560, 80, mk * 0.8);
  B += nightGround({ x: 0, y: 1.2, z: 0, f: 1000, h0: 1044 }, hz).replace(/<ellipse/g, "<ellipse");
  B += `<path d="M0,${hz + 150} L${W},${hz + 150}" stroke="none"/>`;
  B += dryWall({ x: 0, y: 1.2, z: 0, yaw: 0, f: 1000, h0: 1044 }, -9, 1.2, 14, 0.9, 301, { sw: 1.8 });
  // the moonlit gable end (left) and the window wall in the house's moon shadow (right), from the corner at x 740
  const gable = [{ x: 740, y: 690 }, { x: 310, y: 796 }, { x: 310, y: 1405 }, { x: 740, y: gy }], wall = [{ x: 740, y: 690 }, { x: 1130, y: 741 }, { x: 1130, y: 1478 }, { x: 740, y: gy }];
  B += `<polygon points="${pts(gable)}" fill="${lit}" ${sk(3.4)}/><polygon points="${pts(wall)}" fill="${shadowW}" ${sk(3.4)}/>`;
  for (let i = 0; i < 9; i++) { const u = hash(i + 1320), v = hash(i + 1330); B += `<ellipse cx="${n(lerp(330, 1100, u))}" cy="${n(lerp(840, 1380, v))}" rx="${n(40 + 90 * hash(i + 1340))}" ry="${n(14 + 24 * hash(i + 1350))}" fill="${u < 0.4 ? mix(lit, shadowW, 0.35) : mix(shadowW, INK, 0.25)}" opacity="0.4"/>`; }
  B += `<polygon points="${pts([{ x: 740, y: gy - 130 }, { x: 1130, y: gy - 130 - (1130 - 740) * 0.2 + 0 }, { x: 1130, y: 1478 }, { x: 740, y: gy }])}" fill="${mix(shadowW, INK, 0.3)}" opacity="0.5"/>`;
  // the window: stone surround, glass glowing #ffb040, one muntin cross; 4.3 px/cm
  const wq = [{ x: 800, y: 896 }, { x: 940, y: 902 }, { x: 940, y: 1124 }, { x: 800, y: 1130 }], wm = quadPt(wq, 0.5, 0.5), g = clamp(o.glow);
  B += `<polygon points="${pts(sub(wq, -0.12, 1.12, -0.07, 1.04))}" fill="${M.stone}" ${sk(2.6)}/><polygon points="${pts(wq)}" fill="${mix(M.dark, "#ffb040", g)}" ${sk(3.4)}/><path d="M${pt(quadPt(wq, 0.5, 0))} L${pt(quadPt(wq, 0.5, 1))} M${pt(quadPt(wq, 0, 0.5))} L${pt(quadPt(wq, 1, 0.5))}" stroke="${INK}" stroke-width="3.4"/>`;
  B += `<polygon points="${pts(sub(wq, -0.14, 1.14, 1.0, 1.1))}" fill="${M.stoneS}" ${sk(2.4)}/>`;
  // thatch: a thick rounded edge (60-80 cm) over the wall, moonlit top edge, 4-5 sagging rope lines with upright ties, 5 stones hanging at the eave
  { const roof = [{ x: 590, y: 678 }, { x: 1130, y: eaveY(1130) }, { x: 1130, y: -20 }, { x: 470, y: -20 }, { x: 330, y: 745 }], rid = `bsr${UID++}`;
    B += `<path d="M590,${678 + 14} Q560,700 330,${745 + 30} L330,745 L470,-20 L1130,-20 L1130,${n(eaveY(1130) + 14)} Q860,${n(eaveY(860) + 40)} 590,${678 + 14} Z" fill="${M.thatch}" ${sk(3.6)}/>`;
    B += `<clipPath id="${rid}"><path d="M590,${678 + 14} Q560,700 330,${745 + 30} L330,745 L470,-20 L1130,-20 L1130,${n(eaveY(1130) + 14)} Q860,${n(eaveY(860) + 40)} 590,${678 + 14} Z"/></clipPath><g clip-path="url(#${rid})">`;
    for (let i = 0; i < 90; i++) { const x = lerp(330, 1130, hash(i + 1400)), y0 = hash(i + 1401) * 760; B += `<path d="M${n(x)},${n(y0)} l${n(jit(i + 1402, 5))},${n(20 + 26 * hash(i + 1403))}" stroke="${i % 3 ? M.thatchS : mix(M.thatch, "#ffffff", 0.14)}" stroke-width="3" opacity="0.6" stroke-linecap="round"/>`; }
    let rope = ""; for (let j = 1; j <= 5; j++) { const d = 50 + j * 60, ya = eaveY(590) - d, yb = eaveY(1130) - d, sg = 22 + 6 * (j % 2); rope += `M560,${n(ya)} Q${n(850)},${n((ya + yb) / 2 + sg)} 1140,${n(yb)} `; for (let q = 0; q < 8; q++) { const u = (q + 0.4) / 8, x = lerp(590, 1130, u), y = lerp(ya, yb, u) + sg * 4 * u * (1 - u); rope += `M${n(x)},${n(y - 18)} L${n(x + jit(q + j * 7, 3))},${n(y + 20)} `; } }
    B += `<path d="${rope}" stroke="${mix(M.thatchS, INK, 0.45)}" stroke-width="4" opacity="0.8" fill="none" stroke-linecap="round"/></g>`;
    B += `<path d="M330,745 L470,-20" stroke="#8f9bd0" stroke-width="10" stroke-linecap="round" opacity="0.85"/><path d="M590,692 Q560,700 330,745" stroke="${mix(M.thatchS, INK, 0.5)}" stroke-width="5" fill="none" opacity="0.7"/>`;
    for (let i = 0; i < 5; i++) { const x = 650 + i * 118, y = eaveY(x) + 26; B += `<line x1="${x}" y1="${n(y)}" x2="${x}" y2="${n(y + 34)}" stroke="${M.dark}" stroke-width="3"/><ellipse cx="${x}" cy="${n(y + 52)}" rx="17" ry="21" fill="${M.stone}" ${sk(2.6)}/><path d="M${x - 8},${n(y + 45)} q6,-6 12,-1" stroke="#8f9bd0" stroke-width="2.4" fill="none" opacity="0.8"/>`; }
    B += `<polygon points="${pts([{ x: 740, y: 706 }, { x: 1130, y: n(eaveY(1130) + 56) }, { x: 1130, y: n(eaveY(1130) + 14) }, { x: 740, y: 690 }])}" fill="${INK}" opacity="0.45"/>`; }
  // the ground: moon-sheen patches, tufts, a dry-stone wall running off, three mist bands, the warm fan from the glass on the mist
  L += `<polygon points="${pts([{ x: 800, y: 1130 }, { x: 940, y: 1124 }, { x: 1020, y: 1500 }, { x: 760, y: 1540 }])}" fill="#ffb040" opacity="${n(0.12 * g)}" ${scr}/><ellipse cx="${n(wm.x)}" cy="${n(wm.y + 10)}" rx="260" ry="220" fill="url(#bsPool)" opacity="${n(0.5 * g)}" ${scr}/><ellipse cx="880" cy="1530" rx="360" ry="70" fill="url(#bsPool)" opacity="${n(0.4 * g)}" ${scr}/>`;
  F += mistPatch(260, 1520, 560, 80, mk * 0.9) + mistPatch(820, 1580, 600, 90, mk * 0.8) + mistPatch(500, 1690, 640, 100, mk * 0.7);
  { let d1 = ""; for (let i = 0; i < 46; i++) { const x = hash(i + 1500) * W, y = 1560 + hash(i + 1510) * 340, h = 18 + 38 * ((y - 1560) / 340 + 0.2) * hash(i + 1520); d1 += `M${n(x - 6)},${n(y)} Q${n(x - 5)},${n(y - 0.6 * h)} ${n(x - 12)},${n(y - h)} M${n(x)},${n(y)} Q${n(x)},${n(y - 0.7 * h)} ${n(x + 2)},${n(y - 1.1 * h)} M${n(x + 6)},${n(y)} Q${n(x + 5)},${n(y - 0.6 * h)} ${n(x + 12)},${n(y - h)} `; } F += `<path d="${d1}" stroke="${mix(M.grass, "#8aa2e0", 0.4)}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.85"/>`; }
  if (night()) L += `<circle cx="${n(o.moon[0])}" cy="${n(o.moon[1])}" r="${n(o.moon[2] * 3)}" fill="url(#bsMoonG)" opacity="0.5" ${scr}/>`;
  if (o.shade > 0.001) L += `<rect width="${W}" height="${H}" fill="#101840" opacity="${n(o.shade)}" style="mix-blend-mode:multiply"/>`;
  return { back: B, front: F, light: L, windows: [{ x: wm.x, y: wm.y, w: 140, h: 228, s: 430, lit: true }], figure: { x: 1010, y: 1565, s: 430, passes: 0 }, moon: { x: o.moon[0], y: o.moon[1], r: o.moon[2] }, horizon: hz };
}
export const HOUSE = { x0: -3.6, x1: 3.6, Z: 10, wall: 2.1, ridge: 3.6, windows: [-2.4, -0.8, 0.8], door: 2.5, win: { w: 0.55, h: 0.6, y0: 0.8 } };
export function exterior(c, t, st = {}) {
  if (c.close) return exteriorClose(c, t, st);
  const o = { mist: 1, passes: 0, glow: 1, fig: 0, shade: 0, moon: [800, 330, 140], ...st }, Hs = HOUSE, Zw = Hs.Z, hz = c.h0;
  let B = sky(c, t, { moon: o.moon, horizon: hz }), L = "", F = "";
  const dk = mix(M.grass, INK, 0.35);
  // far hills + tree line, the field
  B += bumpLine(-20, W + 20, hz + 4, 26, mix(M.grass, M.sky3, 0.2), 3) + bumpLine(-20, W + 20, hz + 14, 16, dk, 11);
  B += `<rect x="0" y="${n(hz + 16)}" width="${W}" height="${H}" fill="${M.grass}"/>` + nightGround(c, hz);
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
  if (o.shadowPass != null) B += bansheeShadow(c, t, { plane: "ext", ...(o.shadow || {}), pass: o.shadowPass });   // MISSING API 1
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
    // 4-5 sagging rope lines with upright ties down the thatch (a rope every ~0.2 of the slope), all clipped to the roof
    let rope = ""; for (let j = 1; j <= 5; j++) { const v = j / 6, ya = lerp(r0.y, e0.y + th * 0.9, v), yb = lerp(r1.y, e1.y + th * 0.9, v), sg = th * (0.16 + 0.04 * (j % 2)); rope += `M${n(e0.x)},${n(ya)} Q${n((e0.x + e1.x) / 2)},${n((ya + yb) / 2 + sg)} ${n(e1.x)},${n(yb)} `;
      for (let q = 0; q < 14; q++) { const u = (q + 0.5 + 0.3 * hash(j * 9 + q)) / 14, x = lerp(e0.x, e1.x, u), y = lerp(ya, yb, u) + sg * 4 * u * (1 - u); rope += `M${n(x)},${n(y - th * 0.09)} L${n(x + jit(q + j * 20, 2))},${n(y + th * 0.09)} `; } }
    B += `<path d="${rope}" stroke="${mix(M.thatchS, INK, 0.4)}" stroke-width="2.6" opacity="0.8" fill="none"/></g><path d="${roof}" fill="none" ${sk(3.4)}/>`;
    for (let i = 0; i < 5; i++) { const x = lerp(e0.x + th * 0.9, e1.x - th * 0.9, i / 4 + jit(i + 515, 0.02)), y = lerp(e0.y, e1.y, i / 4) + th * 0.62; B += `<line x1="${n(x)}" y1="${n(y)}" x2="${n(x)}" y2="${n(y + 0.2 * th)}" stroke="${M.dark}" stroke-width="2"/><ellipse cx="${n(x)}" cy="${n(y + 0.34 * th)}" rx="${n(0.11 * th)}" ry="${n(0.14 * th)}" fill="${M.stone}" ${sk(2)}/>`; }
    B += `<path d="M${n(e0.x + th * 0.3)},${n(e0.y - th * 1.2)} L${n(r0.x - th * 0.1)},${n(r0.y + th * 0.1)} Q${n(lerp(r0.x, r1.x, 0.5))},${n(r0.y - th * 0.6)} ${n(r1.x + th * 0.1)},${n(r1.y + th * 0.1)} L${n(e1.x - th * 0.3)},${n(e1.y - th * 1.2)}" fill="none" stroke="#8f9bd0" stroke-width="${n(Math.max(3, 0.05 * th))}" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>`;
    const ch = gx(2.4, Hs.ridge + 0.1); B += `<polygon points="${pts([{ x: ch.x - 0.28 * ch.s, y: ch.y }, { x: ch.x + 0.28 * ch.s, y: ch.y }, { x: ch.x + 0.28 * ch.s, y: ch.y - 0.9 * ch.s }, { x: ch.x - 0.28 * ch.s, y: ch.y - 0.9 * ch.s }])}" fill="${M.whitewash}" ${sk(3)}/><rect x="${n(ch.x - 0.33 * ch.s)}" y="${n(ch.y - 0.98 * ch.s)}" width="${n(0.66 * ch.s)}" height="${n(0.12 * ch.s)}" fill="${M.stoneS}" ${sk(2.4)}/>`;
    for (let i = 0; i < 3; i++) { const ph = (t * 0.12 + i / 3) % 1; B += mistPatch(ch.x + 0, ch.y - (1.0 + ph * 2.6) * ch.s, 30 + ph * 40, 34 + ph * 44, 0.6 * (1 - ph) * (night() ? 0.7 : 0.4)); } }   // the smoke goes up dead straight: no wind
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
// foxglove bells keep to 60 % of the saturation of Nora's dress (A6): greyed toward their own luma
const foxCol = (i) => desat(mix("#b05a9a", "#ffffff", 0.1 + 0.05 * i), 0.4);
function foxglove(x, y, h, seed) { let s = `<path d="M${n(x)},${n(y)} Q${n(x + h * 0.05)},${n(y - h * 0.5)} ${n(x + jit(seed, h * 0.08))},${n(y - h)}" stroke="${INK}" stroke-width="${n(h * 0.045 + 2.5)}" fill="none" stroke-linecap="round"/><path d="M${n(x)},${n(y)} Q${n(x + h * 0.05)},${n(y - h * 0.5)} ${n(x + jit(seed, h * 0.08))},${n(y - h)}" stroke="${M.grassS}" stroke-width="${n(h * 0.045)}" fill="none" stroke-linecap="round"/>`; for (let i = 0; i < 8; i++) { const u = 0.28 + i * 0.09, bx = x + h * 0.05 * u + (i % 2 ? 1 : -1) * h * 0.04, by = y - h * u, r = h * (0.05 - i * 0.003); s += `<ellipse cx="${n(bx)}" cy="${n(by)}" rx="${n(r)}" ry="${n(r * 1.3)}" fill="${foxCol(i)}" ${sk(2)} transform="rotate(${n((i % 2 ? 1 : -1) * 25)} ${n(bx)} ${n(by)})"/><circle cx="${n(bx)}" cy="${n(by + r * 0.5)}" r="${n(r * 0.3)}" fill="#6a4a5a"/>`; } return s; }
// smooth hill layer: a gentle wave, filled down to the horizon + 400
const hillLine = (yb, amp, col, seed, ph = 0) => { let d = `M-20,${n(yb + 500)} L-20,${n(yb)}`; for (let x = -20; x <= W + 20; x += 30) d += ` L${n(x)},${n(yb - amp * (0.5 + 0.5 * Math.sin(x / 210 + seed + ph)) - amp * 0.35 * Math.sin(x / 90 + seed * 2))}`; return `<path d="${d} L${W + 20},${n(yb + 500)} Z" fill="${col}"/>`; };
// the day sky: pale gradient, three soft cloud bands (#b9cfc6 #d3e0d4 #eef0dc), a sun disc 60 px
function daySky(hz, t) {
  const id = `bsd${UID++}`; let s = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${n(hz)}"><stop offset="0" stop-color="#c8d8d0"/><stop offset="0.6" stop-color="#e0e8d4"/><stop offset="1" stop-color="#f0ecd4"/></linearGradient><rect x="0" y="-20" width="${W}" height="${n(hz + 40)}" fill="url(#${id})"/>`;
  s += `<circle cx="800" cy="${n(hz * 0.38)}" r="${n(60 * 2.3)}" fill="#ffffff" opacity="0.2"/><circle cx="800" cy="${n(hz * 0.38)}" r="${n(60 * 1.5)}" fill="#ffffff" opacity="0.3"/><circle cx="800" cy="${n(hz * 0.38)}" r="60" fill="#fffdf0"/>`;
  [["#b9cfc6", 0.3, 0.9, 520], ["#d3e0d4", 0.52, 0.8, 640], ["#eef0dc", 0.74, 0.9, 760]].forEach(([col, v, a, w], i) => { const y = hz * v, x0 = ((hash(i + 1700) * 1200 - 200 + t * (4 + 2 * i)) % 1500) - 300; s += `<path d="M${n(x0)},${n(y)} q${n(w * 0.18)},${n(-34)} ${n(w * 0.4)},${n(-12)} q${n(w * 0.2)},${n(-30)} ${n(w * 0.38)},${n(-4)} q${n(w * 0.1)},${n(10)} ${n(w * 0.22)},${n(18)} q${n(-w * 0.5)},${n(22)} ${n(-w)},${n(-2)} Z" fill="${col}" opacity="${a}"/>`; });
  return s;
}
export function stile(c, t, st = {}) {
  const o = { comb: 0, mist: 1, ...st }, Zw = STILE.Zw, hz = c.h0, S = STILE;
  let B = daySky(Math.max(hz, 120), t), F = "", L = "";
  // three hill layers behind the field, then the field with a trodden path, grass tufts and mist lying low
  B += hillLine(hz - 22, 34, "#8fb39a", 2) + hillLine(hz - 4, 26, "#a9c7ae", 5, 1.5) + hillLine(hz + 12, 18, "#c6dbc8", 9, 3);
  B += `<rect x="0" y="${n(hz + 20)}" width="${W}" height="${H}" fill="${M.grass}"/>`;
  for (let i = 0; i < 26; i++) { const Z = 2 + hash(i + 40) * 40, X = jit(i + 90, 14), p = PC(c, X, 0, Z); B += `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(p.s * (0.8 + 2 * hash(i + 70)))}" ry="${n(p.s * 0.12)}" fill="${i % 2 ? M.grassS : mix(M.grass, "#ffffff", 0.15)}" opacity="0.55"/>`; }
  // the stream 8 m behind the stile: a band with reflections, rushes on both banks, mist lying ON it
  { const a = S.stream.Z, b = S.stream.Z + S.stream.w, bank = [[-40, 0, a], [40, 0, a], [40, 0, b], [-40, 0, b]];
    B += flat(c, bank, mix("#8fa8b8", M.sky3, 0.3), `stroke="${INK}" stroke-width="2"`);
    for (let i = 0; i < 26; i++) { const X = -12 + i * 0.95 + jit(i + 600, 0.3), Z = a + 0.15 + hash(i + 610) * (S.stream.w - 0.3), q = PC(c, X, 0, Z); B += `<ellipse cx="${n(q.x)}" cy="${n(q.y)}" rx="${n(0.5 * q.s * (0.6 + hash(i + 620)))}" ry="${n(Math.max(1.5, 0.03 * q.s))}" fill="${i % 3 ? "#ffffff" : "#b9cfc6"}" opacity="${n(0.3 + 0.3 * hash(i + 625))}"/>`; }
    for (let i = 0; i < 14; i++) { const X = -9 + i * 1.4 + jit(i + 630, 0.5), q = PC(c, X, 0, a - 0.05), q2 = PC(c, X + 0.4, 0, b + 0.1); for (const [qq, sg] of [[q, 1], [q2, 0.7]]) B += `<path d="M${n(qq.x)},${n(qq.y)} q${n(jit(i + 640, 0.2 * qq.s))},${n(-0.5 * qq.s * sg)} ${n(jit(i + 650, 0.4 * qq.s))},${n(-0.9 * qq.s * sg)} M${n(qq.x + 4)},${n(qq.y)} q${n(jit(i + 660, 0.2 * qq.s))},${n(-0.4 * qq.s * sg)} ${n(jit(i + 670, 0.3 * qq.s))},${n(-0.7 * qq.s * sg)}" stroke="${M.grassS}" stroke-width="${n(2 + 0.02 * qq.s)}" fill="none" stroke-linecap="round"/>`; }
    const q = PC(c, 0, 0, a + 1.3); for (let i = 0; i < 5; i++) B += mistPatch(((hash(i + 660) * 1.5 - 0.25) * W + t * 7 * (0.5 + hash(i + 665))) % (W * 1.4) - 60, q.y, 380 + 120 * hash(i + 670), Math.max(14, 0.5 * q.s), M.mistA * 1.5 * clamp(o.mist)); }
  // the dry-stone wall across the field (recedes to both sides), lichen spots #c9c27a, the three steps of the stile
  B += dryWall(c, -30, -1.6, Zw, S.wallH, 701, { sw: 2.2 }) + dryWall(c, 0.9, 30, Zw, S.wallH, 702, { sw: 2.2 }) + dryWall(c, -1.6, 0.9, Zw, S.wallH - 0.05, 703, { sw: 2.2, base: M.stoneS });
  B += flat(c, [[-30, S.wallH, Zw], [30, S.wallH, Zw], [30, S.wallH, Zw + 0.5], [-30, S.wallH, Zw + 0.5]], mix(M.stone, M.sky3, 0.2), `stroke="${INK}" stroke-width="2"`);
  for (let i = 0; i < 46; i++) { const X = jit(i + 1750, 7), p = PC(c, X, 0.08 + 0.85 * hash(i + 1760), Zw - 0.01); if (X > -1.6 && X < 0.9) continue; B += `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(Math.max(2.5, p.s * (0.03 + 0.05 * hash(i + 1770))))}" ry="${n(Math.max(2, p.s * 0.025 * (0.5 + hash(i + 1780))))}" fill="#c9c27a" opacity="${n(0.55 + 0.3 * hash(i + 1790))}"/>`; }
  S.steps.forEach((s0, i) => { B += box(c, s0.x0, s0.x1, s0.y - 0.12, s0.y, s0.z0, s0.z1, { front: mix(M.stone, M.stoneS, 0.2), top: mix(M.stone, "#ffffff", 0.12), side: M.stoneS }, 710 + i, 3); });
  // the trodden path to the stile: a paler band across the grass, worn grass edges
  B += flat(c, [[-0.2, 0.001, 0.1], [0.9, 0.001, 0.1], [0.55, 0.001, 3.4], [-0.9, 0.001, 3.4]], mix(M.grass, "#c8b888", 0.5), 'opacity="0.8"') + `<path d="${lineD(sp(c, [[0.2, 0.002, 0.3], [0.05, 0.002, 1.4], [-0.25, 0.002, 2.4], [-0.4, 0.002, 3.3]]))}" stroke="${mix(M.grassS, "#8a7a58", 0.5)}" stroke-width="3" fill="none" stroke-dasharray="9 7" opacity="0.7"/>`;
  // moss on the top step: an uneven cushion in three greens with wet beads and a sheen
  { const s0 = S.steps[2], X = (s0.x0 + s0.x1) / 2 - 0.05, Z = (s0.z0 + s0.z1) / 2 + 0.1, mg = ["#4f7a35", "#6a9a45", "#8ab85a"];
    B += flat(c, ring3(X, s0.y + 0.002, Z, 0.36, 0.28, 16, 720, 0.18), mg[0], `stroke="${INK}" stroke-width="2.4"`);
    B += flat(c, ring3(X + 0.03, s0.y + 0.012, Z - 0.02, 0.28, 0.21, 14, 722, 0.2), mg[1]) + flat(c, ring3(X + 0.06, s0.y + 0.024, Z - 0.05, 0.16, 0.12, 12, 724, 0.22), mg[2]);
    B += flat(c, ring3((s0.x0 + s0.x1) / 2 + 0.2, s0.y + 0.03, (s0.z0 + s0.z1) / 2 - 0.1, 0.1, 0.07, 10, 730, 0.2), "#ffffff", 'opacity="0.32"');
    for (let i = 0; i < 26; i++) { const a = hash(i + 740) * 6.283, r = Math.sqrt(hash(i + 741)), p = PC(c, X + Math.cos(a) * 0.24 * r, s0.y + 0.03, Z + Math.sin(a) * 0.15 * r); B += `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(Math.max(1.6, 0.007 * p.s))}" fill="#e8f4ff" stroke="#3a5a30" stroke-width="0.9" opacity="0.9"/><circle cx="${n(p.x - 0.0015 * p.s)}" cy="${n(p.y - 0.0025 * p.s)}" r="${n(Math.max(0.7, 0.0025 * p.s))}" fill="#ffffff"/>`; } }
  if (o.wet > 0.002) B += wetStile(c, t, { p: o.wet });   // MISSING API 9: water on the top stone
  // ferns and (greyed) foxgloves at the foot of the wall
  for (let i = 0; i < 9; i++) { const X = -3.2 + i * 0.8 + jit(i + 800, 0.25), p = PC(c, X, 0, Zw - 0.5 - hash(i + 810) * 0.5); if (i === 3 || i === 4) continue; B += i % 3 === 1 ? foxglove(p.x, p.y, 1.1 * p.s, i + 820) : fern(p.x, p.y, 0.7 * p.s, M.grass, M.grassS, i + 830); }
  for (let i = 0; i < 5; i++) { const p = PC(c, 1.1 + i * 0.7 + jit(i + 850, 0.2), 0, Zw - 0.5 - hash(i + 855) * 0.4); B += i % 2 ? fern(p.x, p.y, 0.7 * p.s, M.grass, M.grassS, i + 860) : foxglove(p.x, p.y, 1.2 * p.s, i + 870); }
  // grass tufts in the whole field
  { let d1 = "", d2 = ""; for (let i = 0; i < 160; i++) { const Z = 0.6 + hash(i + 1800) * 3.2, X = jit(i + 1810, 3.2), p = PC(c, X, 0, Z), h = Math.max(8, 0.2 * p.s * (0.6 + hash(i + 1820))); const seg = `M${n(p.x - 0.3 * h)},${n(p.y)} Q${n(p.x - 0.2 * h)},${n(p.y - 0.6 * h)} ${n(p.x - 0.5 * h)},${n(p.y - h)} M${n(p.x)},${n(p.y)} Q${n(p.x)},${n(p.y - 0.7 * h)} ${n(p.x + 0.05 * h)},${n(p.y - 1.1 * h)} M${n(p.x + 0.3 * h)},${n(p.y)} Q${n(p.x + 0.2 * h)},${n(p.y - 0.6 * h)} ${n(p.x + 0.55 * h)},${n(p.y - 0.95 * h)} `; if (i % 2) d1 += seg; else d2 += seg; }
    F += `<path d="${d1}" stroke="${M.grassS}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8"/><path d="${d2}" stroke="${mix(M.grass, "#ffffff", 0.3)}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.7"/>`; }
  // a bare hawthorn branch across the top-left corner
  { let br = ""; const tw = (x, y, ang, len, w, d) => { const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len; br += `<path d="M${n(x)},${n(y)} Q${n((x + x2) / 2 + jit(d * 7, 8))},${n((y + y2) / 2 + jit(d * 9, 8))} ${n(x2)},${n(y2)}" stroke="#4a3f38" stroke-width="${n(w)}" fill="none" stroke-linecap="round"/>`; if (d < 4) { tw(x2, y2, ang + 0.5, len * 0.62, w * 0.62, d + 1); tw(x2, y2, ang - 0.4, len * 0.7, w * 0.62, d + 1); } };
    tw(-20, 40, 0.28, 190, 12, 0); tw(40, 100, 0.9, 120, 7, 2); br += `<circle cx="210" cy="132" r="5" fill="#b0463a"/><circle cx="296" cy="150" r="4.5" fill="#b0463a"/><circle cx="150" cy="190" r="4.5" fill="#b0463a"/>`; F += br; }
  // front mist
  F += mistPatch(W * 0.3 + Math.sin(t * 0.16) * 50, PC(c, 0, 0, Zw - 1.3).y, 560, 130, M.mistA * 1.0 * clamp(o.mist)) + mistPatch(W * 0.85 + Math.cos(t * 0.13) * 50, PC(c, 0, 0, Zw - 0.8).y + 30, 480, 110, M.mistA * 0.9 * clamp(o.mist));
  const top = S.steps[2], slots = { comb: PC(c, (top.x0 + top.x1) / 2 + 0.05, top.y + 0.03, (top.z0 + top.z1) / 2 + 0.1), hand: PC(c, top.x1 - 0.12, top.y, top.z0 + 0.2), sit: PC(c, 0.9, 0.4, S.stream.Z - 0.3), stone: PC(c, 0.9, 0.4, S.stream.Z - 0.3) };
  // the sitting stone by the water (shot 8): 40 high with a flat top, a wet shadow, lichen and moss
  { const sz = S.stream.Z - 0.3; B += flat(c, ring3(0.9, 0.001, sz, 0.85, 0.5, 14, 880, 0.1), M.stoneS, 'opacity="0.4"') + box(c, 0.65, 1.15, 0, 0.4, sz - 0.25, sz + 0.25, { front: M.stone, top: mix(M.stone, "#ffffff", 0.18), side: M.stoneS }, 880, 3);
    for (let i = 0; i < 6; i++) { const p = PC(c, 0.55 + 0.75 * hash(i + 1850), 0.1 + 0.3 * hash(i + 1860), sz - 0.285); B += `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(Math.max(3, 0.04 * p.s))}" ry="${n(Math.max(2.5, 0.028 * p.s))}" fill="${i % 2 ? "#c9c27a" : "#6a9a45"}" opacity="0.7"/>`; }
    B += `<path d="${lineD(sp(c, [[0.52, 0.401, sz - 0.2], [1.28, 0.401, sz - 0.2]]))}" stroke="#ffffff" stroke-width="2.4" opacity="0.4" fill="none"/>`; }
  return { back: B, front: F, light: L, slots };
}

// ================================================================ SET 5: your street, today (night after rain)
export const STREET = { houseX: 4.6, lampX: 2.4, lamps: [6, 20, 34], carX0: -3.8, carX1: -2.0 };
export function street(c, t, st = {}) {
  const o = { shoes: 0, stop: 0, hair: 0, far: 0, walking: false, ...st }, hz = c.h0, S = STREET, orange = "#ffb060";
  const base = mix("#241a48", "#101a40", 0.5);
  let B = `<rect width="${W}" height="${H}" fill="${mix(M.sky1, "#2a2a5a", 0.4)}"/>` + (c.close ? "" : skyRect(-20, hz + 40)), F = "", L = "";
  if (night()) for (let i = 0; i < 14; i++) B += star4(hash(i) * W, hash(i + 50) * hz * 0.55, 1.4 + hash(i + 99) * 2.4, "#fff6e0", 0.4 + 0.4 * hash(i + 7));
  // the road and the pavements (wet): fills + the kerb lines + slab joints
  const road = [[-2.2, 0, 1], [2.2, 0, 1], [2.2, 0, 70], [-2.2, 0, 70]];
  B += `<rect x="0" y="${n(hz)}" width="${W}" height="${H}" fill="#1a2040"/>`;
  B += flat(c, [[-30, 0, 0.3], [30, 0, 0.3], [30, 0, 80], [-30, 0, 80]], "#1c2448");
  B += flat(c, road, "#2a3462") + flat(c, [[2.2, 0, 0.3], [S.houseX, 0, 0.3], [S.houseX, 0, 80], [2.2, 0, 80]], "#3a4472", `stroke="${INK}" stroke-width="2"`) + flat(c, [[-S.houseX, 0, 0.3], [-2.2, 0, 0.3], [-2.2, 0, 80], [-S.houseX, 0, 80]], "#33406a", `stroke="${INK}" stroke-width="2"`);
  for (let Z = 0.8; Z < 60; Z += 1.1) { B += `<path d="${lineD(sp(c, [[2.2, 0, Z], [S.houseX, 0, Z]]))}" stroke="${INK}" stroke-width="${n(Math.max(1, 2.4 - Z * 0.04))}" opacity="0.5"/><path d="${lineD(sp(c, [[-S.houseX, 0, Z], [-2.2, 0, Z]]))}" stroke="${INK}" stroke-width="${n(Math.max(1, 2.4 - Z * 0.04))}" opacity="0.5"/>`; }
  // curbs (a pale top and a lit face), paving cross-joints, tar patches, a manhole, a drain grate: the ground is never one flat navy
  if (!c.close) for (const sg of [1, -1]) { const X = 2.2 * sg; B += flat(c, [[X, 0.13, 0.3], [X, 0.13, 80], [X, 0, 80], [X, 0, 0.3]], "#6a74a8", `stroke="${INK}" stroke-width="2"`) + flat(c, [[X, 0.13, 0.3], [X + 0.14 * sg, 0.13, 0.3], [X + 0.14 * sg, 0.13, 80], [X, 0.13, 80]], "#8a94c8", `stroke="${INK}" stroke-width="1.6"`); }
  for (let i = 0; i < 12; i++) { const X = jit(i + 1900, 1.6), Z = 2.5 + hash(i + 1910) * 40, q = PC(c, X, 0, Z); B += `<ellipse cx="${n(q.x)}" cy="${n(q.y)}" rx="${n(q.s * (0.3 + 0.7 * hash(i + 1920)))}" ry="${n(q.s * 0.07)}" fill="#1c2448" opacity="0.6"/>`; }
  for (let Z = 0.8; Z < 40; Z += 1.1) for (let k0 = 0; k0 < 3; k0++) { const X = 2.2 + 0.4 + k0 * 0.7 + (Math.floor(Z / 1.1) % 2) * 0.35; B += `<path d="${lineD(sp(c, [[X, 0, Z], [X, 0, Z + 1.1]]))}" stroke="${INK}" stroke-width="${n(Math.max(0.8, 2 - Z * 0.04))}" opacity="0.4"/>`; }
  if (!c.close) { const mq = PC(c, 0.6, 0, 9), dq = sp(c, [[1.7, 0.001, 4.3], [2.15, 0.001, 4.3], [2.15, 0.001, 4.8], [1.7, 0.001, 4.8]]);
    B += `<ellipse cx="${n(mq.x)}" cy="${n(mq.y)}" rx="${n(0.36 * mq.s)}" ry="${n(0.1 * mq.s)}" fill="#1c2244" ${sk(2.4)}/><ellipse cx="${n(mq.x)}" cy="${n(mq.y)}" rx="${n(0.26 * mq.s)}" ry="${n(0.07 * mq.s)}" fill="none" stroke="#4a5488" stroke-width="2"/>`;
    if (dq.length > 3) { B += `<polygon points="${pts(dq)}" fill="#12162e" ${sk(2.4)}/>`; for (let i = 1; i < 6; i++) B += `<path d="M${pt(quadPt(dq, i / 6, 0))} L${pt(quadPt(dq, i / 6, 1))}" stroke="#5a6498" stroke-width="2.6"/>`; } }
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
  // shot 41 close frame: big wet paving slabs with joints and a puddle that holds the lamp (the comb lies on the slab, the hair trails in the puddle)
  if (c.close) {
    for (let i = -2; i < 3; i++) for (let j = 0; j < 3; j++) { const x0 = i * 0.62 + (j % 2) * 0.31, z0 = 2.5 + j * 0.55, tn = hash(i * 7 + j * 3 + 1950);
      B += flat(c, [[x0, 0.001, z0], [x0 + 0.62, 0.001, z0], [x0 + 0.62, 0.001, z0 + 0.55], [x0, 0.001, z0 + 0.55]], mix("#33406e", "#5a6aa0", 0.25 + 0.3 * tn), `stroke="${INK}" stroke-width="3" stroke-opacity="0.8"`); }
    B += flat(c, ring3(0.55, 0.003, 3.55, 0.75, 0.3, 18, 1990, 0.1), mix("#5a6aa0", orange, 0.35), `stroke="${INK}" stroke-width="2.4"`);
    const lq = PC(c, 0.3, 0, 3.55); B += `<rect x="${n(lq.x - 8)}" y="${n(lq.y - 0.25 * lq.s)}" width="16" height="${n(0.5 * lq.s)}" fill="${orange}" opacity="0.85"/><ellipse cx="${n(lq.x + 0.25 * lq.s)}" cy="${n(lq.y)}" rx="${n(0.18 * lq.s)}" ry="${n(0.05 * lq.s)}" fill="#ffffff" opacity="0.2"/>`;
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
  const pud = [[-0.6, 3.3, 0.9, 0.45], [1.2, 6.5, 1.1, 0.7], [-1.4, 9, 1.0, 0.5], [0.8, 14, 1.0, 0.4]];
  pud.forEach(([X, Z, rx, rz], i) => { B += flat(c, ring3(X, 0.002, Z, rx, rz, 16, 960 + i * 20, 0.1), mix("#5a6aa0", orange, i === 0 || i === 1 ? 0.4 : 0.18), `stroke="${INK}" stroke-width="2" stroke-opacity="0.5" opacity="0.95"`); const q = PC(c, X, 0, Z); B += `<ellipse cx="${n(q.x + 4)}" cy="${n(q.y)}" rx="${n(rx * q.s * 0.35)}" ry="${n(rz * q.s * 0.2)}" fill="#ffffff" opacity="0.18"/>`; if (i === 0) B += `<rect x="${n(q.x - 5)}" y="${n(q.y - 0.35 * rz * q.s)}" width="10" height="${n(0.7 * rz * q.s)}" fill="${orange}" opacity="0.85"/><circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(0.12 * rx * q.s)}" fill="#ffe0a0" opacity="0.9"/>`; if (i === 1) B += `<rect x="${n(q.x - 0.28 * rx * q.s)}" y="${n(q.y - 0.4 * rz * q.s)}" width="${n(0.56 * rx * q.s)}" height="${n(0.8 * rz * q.s)}" fill="#ffd8a0" opacity="0.75"/><path d="M${n(q.x)},${n(q.y - 0.4 * rz * q.s)} L${n(q.x)},${n(q.y + 0.4 * rz * q.s)}" stroke="#3a2a30" stroke-width="2"/>`; const rr = (t * 0.7 + i * 0.3) % 1; B += `<ellipse cx="${n(q.x - 0.2 * rx * q.s)}" cy="${n(q.y)}" rx="${n(rx * q.s * 0.5 * rr)}" ry="${n(rz * q.s * 0.5 * rr * 0.6)}" fill="none" stroke="#ffffff" stroke-width="1.4" opacity="${n(0.4 * (1 - rr))}"/>`; });
  // the white hair in the puddle (shot 41): long strands, only with `hair`
  const pq = c.close ? PC(c, 0.15, 0, 3.55) : PC(c, -0.6, 0, 3.3);
  if (o.hair > 0.01) for (let i = 0; i < 9; i++) { const sx = pq.x - 0.5 * pq.s * 0.5 + i * 0.12 * pq.s * 0.5, d = 0.9 * pq.s * 0.5 * o.hair; B += `<path d="M${n(sx)},${n(pq.y + jit(i + 970, 6))} q${n(d * 0.4)},${n(jit(i + 971, 0.14 * pq.s * 0.4))} ${n(d)},${n(jit(i + 972, 0.2 * pq.s * 0.4))} t${n(d * 0.5)},${n(jit(i + 973, 0.1 * pq.s * 0.4))}" stroke="#f4f8ff" stroke-width="${n(1.4 + hash(i + 974))}" fill="none" stroke-linecap="round" opacity="0.9"/>`; }
  const comb = PC(c, 0.7, 0, c.close ? 3.0 : 3.6), far = PC(c, 0.3, 0, 12.6);
  const slots = { comb: { x: comb.x, y: comb.y, s: comb.s }, far: { x: far.x, y: far.y, s: far.s, h: 1.85 * far.s }, puddle: { x: pq.x, y: pq.y, s: pq.s } };
  // far haze at the end of the street (the pale shape stands beyond the last lamp)
  L += `<ellipse cx="${n(far.x)}" cy="${n(far.y - 0.5 * far.s)}" rx="${n(160)}" ry="${n(80)}" fill="url(#bsSodium)" opacity="0.18" ${scr}/>`;
  return { back: B, front: F, light: L, slots };
}

// ================================================================ ROUND 3: the MISSING APIs 1, 4 (in WORLD.chair), 6, 8, 9 (SHOT-SPEC "MISSING API"). All seeded (hash) or functions of t / the param.
// ---- 8: sparks from the tongs' jab into the turf. Drawn in the hearth sprite (local cm, +y down): PR.hearth st.sparks 0..1 = the burst's age (0 = none, 1 = all gone, 1.1 s); st.sparkAt [x, y] cm (default the turf pile top, [-6, -44]).
function sparksSvg(k, p, at) {
  p = clamp(p); if (p < 0.002 || p > 0.998) return "";
  const [x0, y0] = at || [-6, -44], tau = p * 1.1; let s = "";
  if (p < 0.16) s += `<circle cx="${n(x0)}" cy="${n(y0)}" r="${n(9 * (1 - p / 0.16) + 3)}" fill="#fff0b8" opacity="${n(0.75 * (1 - p / 0.16))}"/>`;
  for (let i = 0; i < 26; i++) {
    const life = 0.45 + 0.55 * hash(i + 950), age = p / life; if (age >= 1) continue;
    const d = (hash(i + 951) - 0.5) * 1.75, v = 90 + 170 * hash(i + 952), vx = Math.sin(d) * v, vu = Math.cos(d) * v, sx = x0 + (hash(i + 953) - 0.5) * 20;
    const at2 = (tt) => [sx + vx * tt, y0 - vu * tt + 160 * tt * tt], a = at2(tau), b = at2(Math.max(0, tau - 0.05));
    const r = Math.max(0.8, 2.2 / k) * (0.7 + 0.6 * hash(i + 954)) * (1 - 0.6 * age * age), op = clamp((1 - age) * 1.8) * (hash(i + 955) > 0.5 ? 0.75 + 0.25 * Math.sin(tau * 40 + i) : 1);
    s += `<path d="M${n(b[0])},${n(b[1])} L${n(a[0])},${n(a[1])}" stroke="${age < 0.5 ? M.fire : M.ember}" stroke-width="${n(r * 1.5)}" stroke-linecap="round" opacity="${n(op)}"/><circle cx="${n(a[0])}" cy="${n(a[1])}" r="${n(r * 0.8)}" fill="#fff0b8" opacity="${n(op)}"/>`;
  }
  return s;
}

// ---- 1: her moon shadow, ONE flat multiply shape (gown, head AHEAD of the body on a forward neck, 7-9 lock shadows swaying out of step, the hanging three-lobe hand, no legs) laid on a plane and swept across it.
// bansheeShadow(c, t, { plane: "back" | "right" | "left" | "floor" | "ext", pass 0..1, dir +1 | -1 (+1 = world +X on back/floor/ext, +Z on right/left), h cm 190, op 0.55, part "all" | "locks", locks 8, sway 1, z (floor row), fl (floor depth squash) 0.5, from, to (override the sweep, metres along the axis), col })
// returns svg to draw on the wall (under furniture + people); inside room()/exterior() it is st.shadowPass = pass with the other keys in st.shadow = { plane, dir, h, ... }. Clipped to its wall.
export function bansheeShadow(c, t, st = {}) {
  const o = { plane: "back", pass: 0.5, dir: 1, h: 190, op: 0.55, part: "all", locks: 8, sway: 1, z: 3.0, fl: 0.5, col: null, ...st }, T = INTS[IS] || INT_W, sc = o.h / 190, pl = o.plane, D = o.dir >= 0 ? 1 : -1;
  const rg = { back: [ROOM.x0, ROOM.x1], right: [ROOM.z0, ROOM.z1], left: [ROOM.z0, ROOM.z1], floor: [ROOM.x0, ROOM.x1], ext: [-4.4, 1.8] }[pl], m = 0.5 + 0.55 * sc;
  const a0 = o.from ?? (D > 0 ? rg[0] - m : rg[1] + m), a1 = o.to ?? (D > 0 ? rg[1] + m : rg[0] - m), a = lerp(a0, a1, clamp(o.pass));
  const W3 = (lx, ly) => { const f = D * lx * sc / 100, up = ly * sc / 100;
    return pl === "back" ? [a + f, up, ROOM.z1 - 0.004] : pl === "right" ? [ROOM.x1 - 0.004, up, a + f] : pl === "left" ? [ROOM.x0 + 0.004, up, a + f] : pl === "floor" ? [a + f, 0.004, o.z - up * o.fl] : [a + f, up, HOUSE.Z - 0.004]; };
  const S = (lx, ly) => PC(c, ...W3(lx, ly)), poly = (pp) => lineD(pp.map((p) => S(p[0], p[1])), true);
  const ribbon = (cl, w0, w1) => { const Lh = [], Rh = []; cl.forEach((p, i) => { const q = cl[Math.min(i + 1, cl.length - 1)], r0 = cl[Math.max(i - 1, 0)], dx = q[0] - r0[0], dy = q[1] - r0[1], d = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / (cl.length - 1)) / 2; Lh.push(S(p[0] - dy / d * w, p[1] + dx / d * w)); Rh.push(S(p[0] + dy / d * w, p[1] - dx / d * w)); }); return `<path d="${lineD(Lh.concat(Rh.reverse()), true)}"/>`; };
  const ell = (cx, cy, rx, ry, N = 18) => poly(Array.from({ length: N }, (_, i) => [cx + Math.cos(i / N * 6.283) * rx, cy + Math.sin(i / N * 6.283) * ry]));
  const col = o.col || mix(T.deep, INK, 0.25), core = mix(col, INK, 0.5), sw = o.sway, all = o.part === "all";
  let g = "", cr = "";
  const hx = 24, hy = 170;
  if (all) {
    // gown: ragged hem 10 cm off the floor (she glides), back edge ripples, shoulders, front
    const hem = Array.from({ length: 11 }, (_, i) => [26 - i * 6.2, 10 + (i % 2 ? 6 : 0) * (0.6 + hash(i + 960)) + 2.5 * Math.sin(t * 2 + i)]);
    const rip = (y) => 2.5 * sw * Math.sin(t * 1.6 + y * 0.05);
    g += `<path d="${poly([...hem, [-31 + rip(40), 40], [-29 + rip(80), 80], [-24 + rip(115), 115], [-19, 146], [-4, 154], [14, 148], [20, 108], [23, 58]])}"/>`;
    g += ribbon([[-2, 146], [8, 152], [18, 160], [hx, hy - 8]], 13, 10);                                  // the neck, craned forward
    g += `<path d="${ell(hx, hy, 15, 23)}"/><path d="${poly([[hx + 8, hy - 16], [hx + 24, hy - 14], [hx + 16, hy - 2]])}"/>`;   // head + the hooked nose-and-chin point
    cr += `<path d="${poly([[-26, 112], [-19, 146], [-4, 154], [14, 148], [20, 108], [10, 84], [-18, 84]])}"/><path d="${ell(hx, hy, 15, 23)}"/>`;
    // the arm and the hanging three-lobe hand
    const arm = Array.from({ length: 7 }, (_, j) => { const u = j / 6; return [lerp(-2, 6, u) + 3 * sw * Math.sin(t * 1.3 + u * 2) * u, lerp(140, 76, u)]; });
    g += ribbon(arm, 10, 6) + `<path d="${ell(arm[6][0], arm[6][1] - 4, 5.5, 7)}"/>`;
    [[-3.5, 27], [0, 31], [3.5, 25]].forEach(([dx, L], i) => { const cl = Array.from({ length: 6 }, (_, j) => { const u = j / 5; return [arm[6][0] + dx + (2 * u * u + 3 * sw * Math.sin(t * 2.1 + i * 1.7 - u * 2) * u), arm[6][1] - 8 - u * L]; }); g += ribbon(cl, 4.2, 1.8); });
  }
  // locks: 7-9 separate ribbons from the head, swaying out of step (own frequency + phase per lock)
  const nl = Math.max(0, Math.round(o.locks));
  for (let i = 0; i < nl; i++) {
    const th = (40 + i * 150 / Math.max(1, nl - 1)) * Math.PI / 180, rx = hx + Math.cos(th) * 13, ry = hy + Math.sin(th) * 20, L = 75 + 55 * hash(i + 970), ph = hash(i + 971) * 6.283, om = 1.6 + 1.2 * hash(i + 972);
    const cl = Array.from({ length: 10 }, (_, j) => { const u = j / 9; return [rx - L * (0.12 * u + 0.38 * u * u) + sw * Math.sin(t * om + ph - 3.2 * u) * (3 + 14 * u) * u, ry - L * 0.88 * u + (all ? 0 : -20 * (1 - u))]; });
    g += ribbon(cl, 5.5, 1.4);
  }
  // one flat shape: solid fill inside a group, so the overlaps do not darken; the head + chest take one darker shade
  const edge = pl === "ext" ? [[HOUSE.x0, HOUSE.wall, HOUSE.Z], [HOUSE.x1, HOUSE.wall, HOUSE.Z], [HOUSE.x1, 0, HOUSE.Z], [HOUSE.x0, 0, HOUSE.Z]] : planeQ[pl] ? (({ back: planeQ.back, right: planeQ.right, left: planeQ.left })[pl])(0, ROOM.ceil) : null;
  const cid = `bssh${UID++}`, clip = edge ? `<clipPath id="${cid}"><path d="${polyD(sp(c, edge))}"/></clipPath>` : "";
  return `${clip}<g ${edge ? `clip-path="url(#${cid})"` : ""}><g style="mix-blend-mode:multiply" opacity="${n(o.op)}"><g fill="${col}">${g}</g><g fill="${core}" opacity="0.55">${cr}</g></g></g>`;
}

// ---- 6: her cold breath rolling in through the gap at sill height: THREE crisp lobes #dfe9f5 at 40 % (one flat group, no overlap darkening), 20 cm in over the first 55 % of the life, gone by p 1 (0.9 s).
// breathRoll(c, t, { p 0..1 (life), open 0.12 }) -> svg for the front layer; inside room() it is st.breath = p.
export function breathRoll(c, t, st = {}) {
  const p = clamp(st.p ?? 0); if (p < 0.004 || p > 0.998) return "";
  const gap = winGap(st.open ?? 0.12), X0 = WIN.glassX - gap * 0.5, Zc = WIN.zFree + 0.06, env = Math.min(clamp(p / 0.12), clamp((1 - p) / 0.45));
  let s = "";
  for (let i = 0; i < 3; i++) {
    const a = ease(clamp(p / 0.55 - i * 0.07), "out"), P0 = PC(c, X0 - 0.2 * a * (1 - 0.12 * i), SILL.Y + 0.04 + 0.025 * i * a, Zc + (i - 1) * 0.055 * (0.4 + 0.6 * a)), r = (0.02 + 0.028 * a) * (i === 1 ? 1.15 : 1) * P0.s;
    const bl = (sx, rr, sd) => `<path d="${blob(Array.from({ length: 9 }, (_, j) => { const an = j / 9 * 6.283, q = 1 + jit(i * 20 + j + sd, 0.16); return { x: P0.x + sx + Math.cos(an) * rr * 1.5 * q, y: P0.y + Math.sin(an) * rr * 0.95 * q }; }))}"`;
    s += `${bl(0, r, 985)} fill="#dfe9f5"/>${bl(-0.15 * r, r * 0.55, 995)} fill="#f4f8ff" opacity="0.7"/>`;
  }
  return `<g opacity="${n(0.4 * env)}">${s}</g>`;
}

// ---- 9: wet marks. Dark flat shade + one white highlight stroke + a bead; no ink.
// wetStile(c, t, { p 0..1 }): the wet patch under the palm on the top stone + 5 trails down its near face (shot 9b); stile st.wet = p draws it.
export function wetStile(c, t, st = {}) {
  const p = clamp(st.p ?? 1); if (p < 0.004) return "";
  const S0 = STILE.steps[2], y = S0.y, z0 = S0.z0 - 0.003, xh = st.x ?? S0.x1 - 0.14, zh = st.z ?? S0.z0 + 0.22, dark = mix(M.stoneS, INK, 0.3), e = ease(p);
  let s = flat(c, ring3(xh, y + 0.003, zh, 0.2 * (0.5 + 0.5 * e), 0.13 * (0.5 + 0.5 * e), 14, 1040, 0.12), dark, 'opacity="0.55"') + flat(c, ring3(xh - 0.06, y + 0.004, zh + 0.02, 0.08 * e, 0.035 * e, 10, 1042, 0.15), "#ffffff", 'opacity="0.4"');
  for (let i = 0; i < 5; i++) {
    const x = xh - 0.2 + i * 0.1 + jit(i + 1050, 0.02), len = (0.05 + 0.07 * hash(i + 1055)) * e, dr = jit(i + 1060, 0.012), w = 0.013;
    s += flat(c, [[x - w, y, z0], [x + w, y, z0], [x + w * 0.7 + dr, y - len, z0], [x - w * 0.7 + dr, y - len, z0]], dark, 'opacity="0.6"') + flat(c, [[x - w * 0.3, y - 0.004, z0 - 0.001], [x + w * 0.4, y - 0.004, z0 - 0.001], [x + w * 0.4 + dr, y - len * 0.8, z0 - 0.001], [x - w * 0.3 + dr, y - len * 0.8, z0 - 0.001]], "#ffffff", 'opacity="0.6"');
    const b = PC(c, x + dr, y - len, z0 - 0.002); s += `<ellipse cx="${n(b.x)}" cy="${n(b.y + 0.008 * b.s)}" rx="${n(Math.max(2, 0.011 * b.s))}" ry="${n(Math.max(2.6, 0.016 * b.s))}" fill="${dark}" opacity="0.7"/><circle cx="${n(b.x - 0.003 * b.s)}" cy="${n(b.y + 0.004 * b.s)}" r="${n(Math.max(1, 0.004 * b.s))}" fill="#ffffff" opacity="0.8"/>`;
  }
  return s;
}
// glassWet(win, t, { dots: [{ u, v (0..1 on the clear pane, u left->right, v bottom->top), p (0 = the knock, then it spreads and a runlet creeps down; < 0 = not yet), size 1 }] }): the wet dot per knock (shot 15a), on the glass, over the hand.
// win = r.window (uses win.at(u, v) and win.glassPx.w); inside room() it is st.wetDots = [...]. Draw inside the aperture clip.
export function glassWet(win, t, st = {}) {
  const pc = win.glassPx.w / 45; let s = "";
  (st.dots || []).forEach((d, i) => {
    const p = d.p ?? 1; if (p < 0) return;
    const P0 = win.at(d.u, d.v), r = (0.8 + 0.5 * ease(p / 0.2)) * pc * (d.size || 1), ln = Math.max(0, p - 0.25) / 0.75 * (3 + 5 * hash(i + 1070)) * pc, sx = jit(i + 1075, 0.8) * pc, op = p > 0.85 ? lerp(1, 0.55, (p - 0.85) / 0.15) : 1;
    if (ln > 1) s += `<path d="M${n(P0.x)},${n(P0.y)} Q${n(P0.x + sx)},${n(P0.y + ln / 2)} ${n(P0.x + sx * 0.6)},${n(P0.y + ln)}" stroke="#ffffff" stroke-width="${n(0.5 * pc * 1.6)}" fill="none" stroke-linecap="round" opacity="${n(0.32 * op)}"/><path d="M${n(P0.x)},${n(P0.y)} Q${n(P0.x + sx)},${n(P0.y + ln / 2)} ${n(P0.x + sx * 0.6)},${n(P0.y + ln)}" stroke="${M.glassC}" stroke-width="2" fill="none" stroke-linecap="round" opacity="${n(0.5 * op)}"/><circle cx="${n(P0.x + sx * 0.6)}" cy="${n(P0.y + ln)}" r="${n(0.45 * pc)}" fill="#ffffff" opacity="${n(0.45 * op)}"/>`;
    s += `<ellipse cx="${n(P0.x)}" cy="${n(P0.y)}" rx="${n(r)}" ry="${n(r * 1.18)}" fill="#ffffff" opacity="${n(0.34 * op)}"/><ellipse cx="${n(P0.x)}" cy="${n(P0.y)}" rx="${n(r)}" ry="${n(r * 1.18)}" fill="none" stroke="${M.glassC}" stroke-width="2" opacity="${n(0.55 * op)}"/><circle cx="${n(P0.x - r * 0.35)}" cy="${n(P0.y - r * 0.4)}" r="${n(Math.max(1.4, r * 0.25))}" fill="#ffffff" opacity="${n(0.85 * op)}"/>`;
  });
  return s;
}
// sillWet(c, t, { p 0..1 }): the wet smear where the hand slid in along the sill: a palm patch + three finger tracks that lengthen 18 cm toward +Z (screen-left in K18) with beads at their ends (shot 18); inside room() st.wetSill = p.
export function sillWet(c, t, st = {}) {
  const p = clamp(st.p ?? 0); if (p < 0.004) return "";
  const Y = SILL.Y + 0.002, zg = WIN.zFree + 0.075, dark = mix(M.woodS, INK, 0.25), e = ease(p);
  let s = flat(c, ring3(2.72, Y, zg, 0.075 * (0.4 + 0.6 * ease(Math.min(1, p * 4))), 0.05, 20, 1080, 0.08), dark, 'opacity="0.4"');
  for (let i = 0; i < 3; i++) {
    const x = 2.64 + i * 0.07, ze = zg + 0.18 * e * (1 - 0.14 * i), w = 0.0085;
    s += flat(c, [[x - w, Y, zg], [x + w, Y, zg], [x + w * 0.7, Y, ze], [x - w * 0.7, Y, ze]], dark, 'opacity="0.6"') + flat(c, [[x - w * 0.15, Y + 0.001, zg + 0.01], [x + w * 0.3, Y + 0.001, zg + 0.01], [x + w * 0.3, Y + 0.001, ze - 0.01], [x - w * 0.15, Y + 0.001, ze - 0.01]], "#dfe9f5", 'opacity="0.5"');
    const b = PC(c, x, Y + 0.002, ze); s += `<ellipse cx="${n(b.x)}" cy="${n(b.y)}" rx="${n(Math.max(2, 0.011 * b.s))}" ry="${n(Math.max(1.6, 0.008 * b.s))}" fill="#dfe9f5" opacity="0.7"/>`;
  }
  return s;
}
// floorDrops(c, t, { x, z, y (fall from, default the sill top), p 0..1 (one drop: falls 0-0.62, splashes 0.62-1), n (older wet spots 0..5) }): water dripping from the sill edge to the floor; inside room() st.drops = { ... }.
export function floorDrops(c, t, st = {}) {
  const X = st.x ?? 2.42, Z = st.z ?? 3.7, p = clamp(st.p ?? 0), y0 = st.y ?? SILL.Y, dark = mix(M.flagS, INK, 0.3); let s = "";
  for (let k = 0; k < Math.round(st.n ?? 0); k++) s += flat(c, ring3(X + jit(k + 1090, 0.05), 0.003, Z + jit(k + 1095, 0.12), 0.02 + 0.012 * hash(k + 1100), 0.012 + 0.008 * hash(k + 1105), 8, 1110 + k, 0.15), dark, 'opacity="0.55"');
  if (p > 0.004 && p < 0.62) { const q = p / 0.62, P0 = PC(c, X, y0 * (1 - q * q), Z); s += `<ellipse cx="${n(P0.x)}" cy="${n(P0.y)}" rx="${n(Math.max(2, 0.008 * P0.s))}" ry="${n(Math.max(3, 0.016 * P0.s + 14 * q))}" fill="#dfe9f5" opacity="0.85"/>`; }
  else if (p >= 0.62 && p < 1) { const q = (p - 0.62) / 0.38, P0 = PC(c, X, 0.004, Z);
    s += `<ellipse cx="${n(P0.x)}" cy="${n(P0.y)}" rx="${n(0.07 * P0.s * q + 3)}" ry="${n(0.028 * P0.s * q + 1.5)}" fill="none" stroke="#dfe9f5" stroke-width="2.4" opacity="${n(0.8 * (1 - q))}"/>`;
    for (let j = 0; j < 3; j++) s += `<circle cx="${n(P0.x + (j - 1) * 0.035 * P0.s * q * 2)}" cy="${n(P0.y - 0.05 * P0.s * Math.sin(q * 3.1416) * (0.6 + 0.4 * hash(j + 1120)))}" r="${n(Math.max(1.4, 0.004 * P0.s))}" fill="#dfe9f5" opacity="${n(0.9 * (1 - q))}"/>`; }
  return s;
}

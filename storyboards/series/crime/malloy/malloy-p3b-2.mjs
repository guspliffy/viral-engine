// Iron Mike Malloy board, slice p3b-2: S55-S58 (105.95-112.76 s at 1x): the carry up the stair, Murphy's room, hose, tap. Build thread 5, 4 Dec 2026.
// Spec: SHOT-SPEC-P3.md S55-S58. Contract: BOARD-CONTRACT.md. One owner: this file. Captions y 330 (no CAP lines in P3).
// Local helpers (lib gaps, no lib edits): carry group (kit figures from behind placed by projection + a local lying Mike), roomHose (the lib's fixed
// hose is cut out of room()'s string and replaced IN PLACE by an animated hose: same z-order), handAt (Murphy's sleeve + hand, screen space).
// Mike in the bed = the room() placeholder (3D back of head + crushed hat + coat blob + left arm + glass): matches the spec picture, no overlay.
import * as R from "../../../../tools/svg2d/lib/crime-malloy-room.mjs";
import { proj, toCam } from "../../../../tools/svg2d/lib/oldcel3d.mjs";
import { drawFigure, walk, stand, propOf } from "../../../../tools/svg2d/lib/kit.mjs";
import { tonyCh, redCh, undertakerCh, fruitCh } from "../../../../tools/svg2d/lib/crime-malloy-cast.mjs";

const E = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const ramp = (u, a, b) => E((u - a) / (b - a));
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const n = (v) => Math.round(v * 100) / 100;
const lerp = (a, b, t) => a + (b - a) * t;
const cap = (y, ph) => ({ x: 540, y, width: 940, ph });
const CY = 330;
const TONY = tonyCh(), RED = redCh(), UT = undertakerCh(), FRUIT = fruitCh();
const HM = { tony: 1.72 / 3.2, red: 1.85 / 4.1, undertaker: 2.0 / 4.45, fruit: 1.62 / 3.0 };   // metres per head height per kit prop
const INK = "#2d241f";

// ---------------------------------------------------------------- camera: eye moved by frac of d0 along F, lens and aim fixed
const liftCam = (frac, climb) => { const c = { ...R.CAMS.B0, C: [0.15, 1.9 + 0.2 * climb, -1.1], T: [0, 2.7 + climb, 1.8 + climb / 0.875] }, C = c.C.map((v, i) => v + (c.T[i] - v) * frac); return R.cam3("B0", { C, T: c.T }); };   // S55: B0 lifted so the carried Mike clears the carriers' heads
const dollyCam = (name, frac) => { const c = R.CAMS[name], C = c.C.map((v, i) => v + (c.T[i] - v) * frac); return R.cam3(name, { C }); };

// ================================================================ S55 105.95-108.10 the carry up the stair
const RISE = 0.21, RUN = 0.24, TOPZ = 13 * RUN;
const bot = (z) => (z < 0 ? 0 : RISE / RUN * Math.min(z, TOPZ));
const W = (K, p) => { const q = proj(K, p); return q ? { x: q[0], y: q[1], d: toCam(K, p)[2] } : null; };
// planted stair gait (FIX-B6 p3b-2 #5): every walker uses the same T and a step of exactly one tread run, the figure travels with its own pelvis (walk root z), and the
// feet are put on tread tops: front foot snapped to a tread centre, planted ball y = tread top, the swing foot rises over the next nosing (smooth ramp on the last 30 % of a tread)
const GAIT = (prop) => ({ gait: "quiet", tune: { T: 0.9, step: RUN / (HM[prop] * propOf(prop).hip), clear: 0.04 } });
const yc = (z) => RISE * (z / RUN + 0.5);   // slope through the tread tops taken at the tread centres
const yTS = (z) => { if (z < 0) return 0; const i = Math.floor(z / RUN), f = z / RUN - i; return RISE * (i + 1 + E((f - 0.7) / 0.3)); };
function stairWalk(prop, z0, u) {
  const gp = GAIT(prop), p0 = walk(0, gp, prop), bz = Math.max(...["L", "R"].map((S) => p0.feet[S].ball[2]));
  const zs = (Math.floor((z0 + bz * HM[prop]) / RUN) + 0.5) * RUN - bz * HM[prop];   // the front foot on a tread centre
  const pose = walk(u, gp, prop), pz = zs + pose.root[2] * HM[prop], by = yc(pz);
  for (const S of ["L", "R"]) { const f = pose.feet[S], w = zs + f.ball[2] * HM[prop], y = Math.max(yc(w), yTS(w)) + f.ball[1] * HM[prop]; pose.feet[S] = { ...f, ball: [f.ball[0], (y - by) / HM[prop], f.ball[2]] }; }
  return { pose, pz, by };
}
const figZ = (prop, z0, u) => stairWalk(prop, z0, u).pz;
function figAt(K, ch, prop, x, z0, u, o = {}) {
  const { pose, pz, by } = stairWalk(prop, z0, u), q = W(K, [x, by, pz]); if (!q) return "";
  const k = K.f3 / q.d * HM[prop];
  return drawFigure(ch, pose, { x: q.x, y: q.y, k, yaw: 180, owner: o.owner });
}
const tube = (pts, ws, lit, dk, k = 5) => R.tubeTwo(pts, ws, lit, dk, { w: k, seed: 9, side: 1, sh: 0.2 });
// Mike carried feet toward camera (head first): a true 3D body along the stair axis is end-on and hides behind Tony (FIX-B6 p3b-2 #1), so he is a SCREEN-SPACE overlay lying
// diagonally ABOVE the carriers (boots at Tony's hands, head + hat over the far pair), anchored on Tony's head so he climbs with the carry. Fists = the carriers' mittens on his legs and shoulders.
const fistAt = (x, y, s, rot = 0) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})"><path d="M${n(40 * s)},${n(-62 * s)} Q${n(-30 * s)},${n(-78 * s)} ${n(-72 * s)},${n(-30 * s)} Q${n(-96 * s)},${n(8 * s)} ${n(-60 * s)},${n(52 * s)} Q${n(-10 * s)},${n(82 * s)} ${n(44 * s)},${n(70 * s)} Z" fill="#E1A58A" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`
  + [-34, -6, 22].map((fy) => `<path d="M${n(-70 * s)},${n(fy * s)} Q${n(-30 * s)},${n((fy + 10) * s)} ${n(10 * s)},${n(fy * s)}" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`).join("") + `</g>`;
function mikeOver(K, tx, ty, u, step) {
  // (tx, ty) = Tony's head top on screen; the boots sit a hand below it, the body leans up-left over him
  const A = [tx + 130, ty - 25], dv = [-0.287, -0.958], nv = [0.958, -0.287], pt = (q, o = 0) => [A[0] + dv[0] * q + nv[0] * o, A[1] + dv[1] * q + nv[1] * o];
  const bob = 7 * Math.sin(Math.PI * cl(step)), sw = 5 * Math.sin(Math.PI * cl(step));
  const T = (pts, ws, lit, dk) => tube(pts.map((p) => [n(p[0]), n(p[1] + bob * 0.5)]), ws, lit, dk, 6);
  let o = "";
  // legs (two trousers) and boots, soles toward the camera
  for (const side of [-36, 36]) o += T([pt(0, side), pt(95, side), pt(175, side * 0.9)], [66, 70, 76], "#4a4640", "#33302c");
  for (const side of [-36, 36]) { const b = pt(-4, side); o += `<ellipse cx="${n(b[0])}" cy="${n(b[1] + bob * 0.5 + 10)}" rx="40" ry="50" fill="#2c2420" stroke="${INK}" stroke-width="6" transform="rotate(-16 ${n(b[0])} ${n(b[1])})"/>`; }
  // torso (coat)
  o += T([pt(165), pt(265), pt(370)], [150, 175, 155], "#754C31", "#503225");
  // slack arms hanging straight down from the shoulders: left (screen) with the glass in the fist, right empty
  const armL = (sd, g) => {
    const sh = pt(375, sd), hand = [sh[0] + Math.sign(sd) * 26 + sw * Math.sign(sd), sh[1] + 170 + bob], mid = [sh[0] + Math.sign(sd) * 20, (sh[1] + hand[1]) / 2];
    let r = tube([[n(sh[0]), n(sh[1] + bob * 0.5)], [n(mid[0]), n(mid[1])], [n(hand[0]), n(hand[1])]], [66, 58, 52], "#754C31", "#503225", 6);
    r += `<ellipse cx="${n(hand[0])}" cy="${n(hand[1] + 14)}" rx="32" ry="38" fill="#C98E78" stroke="${INK}" stroke-width="6"/>`;
    if (g) r += `<path d="M${n(hand[0] - 26)},${n(hand[1] + 6)} L${n(hand[0] + 26)},${n(hand[1] + 6)} L${n(hand[0] + 20)},${n(hand[1] + 74)} L${n(hand[0] - 20)},${n(hand[1] + 74)} Z" fill="#d8e4e2" fill-opacity="0.6" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M${n(hand[0] - 23)},${n(hand[1] + 42)} L${n(hand[0] + 23)},${n(hand[1] + 42)} L${n(hand[0] + 20)},${n(hand[1] + 74)} L${n(hand[0] - 20)},${n(hand[1] + 74)} Z" fill="#E8A640" stroke="${INK}" stroke-width="3"/>`;
    return r;
  };
  o += armL(-95, true) + armL(95, false);
  // head hanging back past the shoulders: face up toward us, eyes shut, mouth slack, the crushed taped hat on
  const h = pt(448), hx = h[0], hy = h[1] + bob * 0.5, hr = 70;
  o += `<g transform="rotate(-16 ${n(hx)} ${n(hy)})"><ellipse cx="${n(hx)}" cy="${n(hy)}" rx="${hr}" ry="${n(hr * 1.06)}" fill="#C98E78" stroke="${INK}" stroke-width="6"/>`
    + `<path d="M${n(hx - 36)},${n(hy - 6)} q14,10 28,0 M${n(hx + 8)},${n(hy - 6)} q14,10 28,0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`
    + `<ellipse cx="${n(hx)}" cy="${n(hy + 30)}" rx="16" ry="11" fill="#3a1a14" stroke="${INK}" stroke-width="4"/>`
    + `<path d="M${n(hx - hr * 1.5)},${n(hy - hr * 0.55)} Q${n(hx)},${n(hy - hr * 1.0)} ${n(hx + hr * 1.5)},${n(hy - hr * 0.55)} L${n(hx + hr * 1.1)},${n(hy - hr * 0.3)} Q${n(hx)},${n(hy - hr * 0.6)} ${n(hx - hr * 1.1)},${n(hy - hr * 0.3)} Z" fill="#4E3124" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`
    + `<path d="M${n(hx - hr * 0.9)},${n(hy - hr * 0.6)} Q${n(hx - hr * 0.3)},${n(hy - hr * 1.8)} ${n(hx + hr * 0.2)},${n(hy - hr * 1.4)} Q${n(hx + hr * 0.7)},${n(hy - hr * 1.6)} ${n(hx + hr * 0.9)},${n(hy - hr * 0.6)} Z" fill="#744A33" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/></g>`;
  // the carriers' mittens: Tony's two on his legs, Murphy's and Fruit's on his shoulders
  for (const [q, od] of [[100, -78], [100, 78], [345, -120], [345, 120]]) { const f = pt(q, od); o += fistAt(f[0], f[1] + bob * 0.5, 0.6, od < 0 ? 10 : -10); }
  return o;
}
// shadows of the carry climbing the right wall (x = +0.45), one dark slant per man
function wallShadows(K, zs) {
  let s = "";
  for (const [z, h, w] of zs) {
    const q = [[0.449, bot(z + 0.6), z + 0.6], [0.449, bot(z + 0.6) + h, z + 0.6 + 0.7], [0.449, bot(z + 0.6) + h, z + 0.6 + 0.7 + w], [0.449, bot(z + 0.6 + w) , z + 0.6 + w]].map((p) => proj(K, p));
    if (q.every((p) => p)) s += `<path d="M${q.map((p) => n(p[0]) + "," + n(p[1])).join("L")}Z" fill="#0b0806" opacity="0.4"/>`;
  }
  return s;
}
const glow = (x, y, r, op, col = "#E8B25A") => { const id = "sg" + Math.round(x) + "_" + Math.round(y); return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${n(op)}"/><stop offset="0.5" stop-color="${col}" stop-opacity="${n(op * 0.4)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };

export const shots = [];
shots.push({
  id: "55", at: 105.95, end: 108.10, cap: cap(1700, "Mike passed out at the bar.|They carried him to Murphy's room."),   // low: Mike's face is up in the frame
  fn: (u, x) => {
    const climb = yc(figZ("tony", 0.85, u)) - yc(figZ("tony", 0.85, 0)), K = liftCam(0.20 * E(u / 2.15), climb), stepPh = ((u - 0.07) / 0.45) % 1;
    const fl = cl((u - 1.20) / 0.40);   // lamp flicker 100 -> 70 -> 100 on the pass (107.15-107.55)
    const zT = figZ("tony", 0.85, u), zM = (figZ("red", 2.33, u) + figZ("fruit", 2.33, u)) / 2, zU = figZ("undertaker", 0.30, u);
    let s = `<rect width="1080" height="1920" fill="#2b2420"/>` + R.stair(K, u, { carry: fl });   // the ceiling colour under the stair: the lib's near ceiling quad drops out with the lifted camera
    s += wallShadows(K, [[zU, 1.9, 0.35], [zT, 1.75, 0.35], [zM, 1.8, 0.4]]);
    // far to near: Murphy + Fruit at the shoulders, Mike, Tony at the legs, the Undertaker with the lantern behind
    s += figAt(K, RED, "red", -0.17, 2.33, u, { owner: "red55" }) + figAt(K, FRUIT, "fruit", 0.17, 2.33, u, { owner: "fruit55" });
    s += figAt(K, TONY, "tony", -0.20, 0.85, u, { owner: "tony55" });
    const th = W(K, [-0.2, yc(zT) + 1.72, zT]); if (th) s += mikeOver(K, th.x, th.y, u, stepPh);   // drawn over the carriers: camera and Mike lifted so his head, hat and slack arms show above their heads
    s += figAt(K, UT, "undertaker", 0.40, 0.30, u, { owner: "ut55" });
    const lp = [0.56, yc(zU) + 0.95, zU + 0.05], lc = R.card(K, lp, 0.0013, () => R.propHandLantern({ flame: 1, flick: Math.sin(u * 9) * 0.3 }), { ay: 0 });
    if (lc) s += lc.svg;
    const lq = W(K, [0.56, yc(zU) + 1.15, zU + 0.05]); if (lq) s += glow(lq.x, lq.y, 380, 0.5);
    const gq = W(K, [-0.38, 2.3, 1.6]); if (gq) s += glow(gq.x, gq.y, 460, 0.35 * (1 - 0.3 * Math.sin(Math.PI * fl)), "#D9A94A");
    return s;
  },
});

// ================================================================ S56-S58 Murphy's room: the hose and the tap
// the lib's fixed hose, cut out of room()'s string (same hose, same pieces) and replaced by an animated hose in its z-order
const HOSE = [[1.40, 0.77, 2.6], [1.41, 0.6, 2.61], [1.45, 0.4, 2.64], [1.47, 0.12, 2.7], [1.42, 0.0125, 2.95], [1.36, 0.0125, 3.3], [1.1, 0.0125, 3.52], [0.6, 0.0125, 3.42], [0.2, 0.0125, 3.05], [0.15, 0.0125, 2.7], [-0.15, 0.0125, 2.45], [-0.45, 0.0125, 2.42], [-0.7, 0.0125, 2.5]];
const HOSE_UNDER = [[-0.7, 0.0125, 2.5], [-0.9, 0.0125, 2.9], [-0.7, 0.0125, 3.38]], HOSE_RISE = [[-0.7, 0.0125, 3.38], [-0.52, 0.3, 3.41], [-0.52, 0.58, 3.38], [-0.7, 0.64, 3.22]];
const REST = [...HOSE, ...HOSE_UNDER.slice(1), ...HOSE_RISE.slice(1)];   // 18 control points: nozzle -> floor loop -> under the bed -> up to the pillow edge
// pull 0 = slack (loop bulging, end lying under the bed edge), 1 = the lib's rest pose; hand = the held end {pos} or null; sway = z swing of the first points
function hosePts(o = {}) {
  const pull = o.pull ?? 1, P = REST.map((p) => p.slice());
  for (const [i, f] of [[6, 0.5], [7, 1], [8, 1], [9, 0.8], [10, 0.5], [11, 0.3]]) { P[i][2] += 0.22 * f * (1 - pull); P[i][0] += 0.12 * f * (1 - pull); }
  P[15][1] = lerp(0.0125, 0.3, pull); P[16][1] = lerp(0.0125, 0.58, pull); P[17][1] = lerp(0.0125, 0.64, pull); P[17][0] = lerp(-0.62, -0.7, pull); P[17][2] = lerp(3.12, 3.22, pull);
  if (o.hand) { const h = o.hand; P[0] = h.slice(); P[1] = [lerp(h[0], 1.43, 0.5), lerp(h[1], 0.12, 0.5), lerp(h[2], 2.68, 0.5)]; P[2] = [lerp(h[0], 1.46, 0.75), lerp(h[1], 0.12, 0.8) , lerp(h[2], 2.68, 0.8)]; }
  if (o.sway) { P[1][2] += o.sway * 0.9; P[2][2] += o.sway * 1.0; P[3][2] += o.sway * 0.6; P[1][0] -= o.sway * 0.3; P[2][0] -= o.sway * 0.4; }
  return P;
}
function roomWith(K, t, ro, hp, near = 0.7) {
  // the lib's hose pieces that this camera shows (rod() drops a piece with a point behind the lens): cut them out, put mine in the first one's slot
  const orig = [R.hoseSvg(K, HOSE), R.hoseSvg(K, HOSE_UNDER), R.hoseSvg(K, HOSE_RISE, { per: 6 })].filter((q) => q && q.length > 0);
  let s = R.room(K, t, ro);
  const P = hosePts(hp); let mine = "", run = [];
  const flush = () => { if (run.length > 1) mine += R.hoseSvg(K, run, { per: 8 }); run = []; };
  for (const p of P) { const c = toCam(K, p); if (c[2] >= near) run.push(p); else flush(); }
  flush();
  let slot = -1; for (const q of orig) if (s.includes(q)) { if (slot < 0) { slot = 1; s = s.replace(q, mine); } else s = s.replace(q, ""); }
  if (slot < 0) s += mine;
  return { s, ok: slot > 0 };
}
// Murphy's sleeve + hand in screen px: wrist at (x, y), size s ~ px per cm, from the frame's right edge; pinch 0 fist on the hose .. 1 fingertips
function handAt(x, y, s, o = {}) {
  const rot = o.rot ?? 0, ex = 1240, ey = y - 120 * s + (o.ey ?? 0);
  const sl = tube([[ex, ey - 60], [lerp(ex, x, 0.5), lerp(ey, y, 0.5) - 40], [x + 40 * s, y - 4 * s]], [300 * s / 1.6, 250 * s / 1.6, 190 * s / 1.6], "#6c5a68", "#463a47", 7);
  const cuff = `<path d="M${n(x + 70 * s)},${n(y - 70 * s)} L${n(x + 40 * s)},${n(y + 78 * s)} L${n(x + 98 * s)},${n(y + 82 * s)} L${n(x + 128 * s)},${n(y - 66 * s)} Z" fill="#D8CDB4" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
  const fist = `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})"><path d="M${n(40 * s)},${n(-62 * s)} Q${n(-30 * s)},${n(-78 * s)} ${n(-72 * s)},${n(-30 * s)} Q${n(-96 * s)},${n(8 * s)} ${n(-60 * s)},${n(52 * s)} Q${n(-10 * s)},${n(82 * s)} ${n(44 * s)},${n(70 * s)} Z" fill="#E1A58A" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`
    + [-34, -6, 22].map((fy) => `<path d="M${n(-70 * s)},${n(fy * s)} Q${n(-30 * s)},${n((fy + 10) * s)} ${n(10 * s)},${n(fy * s)}" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`).join("")
    + `<path d="M${n(30 * s)},${n(-52 * s)} Q${n(-26 * s)},${n(-90 * s)} ${n(-62 * s)},${n(-70 * s)} Q${n(-44 * s)},${n(-52 * s)} ${n(-10 * s)},${n(-36 * s)}" fill="#E1A58A" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>`;
  return sl + cuff + fist;
}
// the room's flame lean keys (lib flameLean is not exported)
const FL = [[0, 11], [13, 17], [25, 13], [37, 20], [48, 14]];
const flameLean = (fr) => { const f = fr % 48; for (let i = 0; i < FL.length - 1; i++) if (f <= FL[i + 1][0]) return lerp(FL[i][1], FL[i + 1][1], (f - FL[i][0]) / (FL[i + 1][0] - FL[i][0])); return 14; };
const dollyK = (name, f) => dollyCam(name, f);

// ---------------------------------------------------------------- S56 108.10-109.90 the hand pushes the hose onto the nozzle
shots.push({
  id: "56", at: 108.10, end: 109.90, cap: cap(CY, "A hose from the gas pipe|into his mouth,|they turned the tap."),
  fn: (u, x) => {
    const e0 = { ...R.CAMS.E0, C: [1.0, 1.15, 0.3], T: [0.2, 0.85, 2.6], f3: 700 }, nz = [1.4, 0.77, 2.6], dz = 0.12 * E(u / 1.8);   // wider E0 from the room's right-front: the tap right, the bed + Mike far left (FIX-B6 p3b-2 #4)
    const K = R.cam3("E0", { C: e0.C.map((v, i) => v + (nz[i] - v) * dz), T: e0.T, f3: e0.f3 });
    const push = ramp(u, 0.30, 0.60), tw = Math.sin(push * Math.PI * 2) * 14;
    const hz = lerp(2.52, 2.6, push), hy = lerp(0.50, 0.77, push), hx = lerp(1.37, 1.40, push);
    const held = u < 0.70, sw = u > 0.80 ? 0.16 * Math.exp(-(u - 0.80) * 4.2) * Math.cos((u - 0.80) * Math.PI * 2 / 0.55) : 0;
    const hp = { pull: 0, sway: sw, hand: held ? [hx, hy, hz] : null };
    if (!held) hp.hand = [1.40, 0.77, 2.6];
    const r = roomWith(K, u, { strip: 1, lever: 0, mike: true, hand: { thumb: 0, glass: [0, 0], tilt: 12 } }, hp);
    let s = r.s;
    // the hand: arrives from frame right, seats the hose end (twist), lets go at 108.80 and leaves right by 109.30
    const q = W(K, [hx, hy - 0.06, hz]); if (q) {
      const away = ramp(u, 0.70, 1.15), come = 1 - ramp(u, 0.0, 0.30);
      const px0 = q.x + 80 + 520 * away + 520 * come, py0 = q.y + 50 - 40 * away + 60 * come;
      if (away < 0.98) s += handAt(px0, py0, 1.0, { rot: tw - 8 });
    }
    return s;
  },
});

// ---------------------------------------------------------------- S57 109.90-111.35 the hose is drawn across the boards to the pillow, then into his mouth
// the mouth: on the camera side of the head under the hat brim (the lib's head is a back-of-head blob, no face); the hose end is drawn over the head into it (FIX-B6 p3b-2 #2)
const MOUTH = [-0.84, 0.70, 2.94], PILLOW = [-0.7, 0.64, 3.22];
function mouthHose(K, reach) {
  const m = W(K, MOUTH); if (!m) return "";
  const r = 0.04 * K.f3 / m.d, lip = `<ellipse cx="${n(m.x)}" cy="${n(m.y)}" rx="${n(r * 1.6)}" ry="${n(r * 0.8)}" fill="#2a120e" stroke="${INK}" stroke-width="4" transform="rotate(-8 ${n(m.x)} ${n(m.y)})"/>`;
  const mid = [lerp(PILLOW[0], MOUTH[0], 0.55) + 0.05, lerp(PILLOW[1], MOUTH[1], 0.55) + 0.05, lerp(PILLOW[2], MOUTH[2], 0.55) + 0.1];
  const tip = [lerp(PILLOW[0], MOUTH[0] - 0.015, reach), lerp(PILLOW[1], MOUTH[1], reach), lerp(PILLOW[2], MOUTH[2], reach)];
  const pts = [PILLOW, mid, tip].filter((p) => toCam(K, p)[2] >= 0.7);
  return lip + (reach > 0.02 && pts.length > 1 ? R.hoseSvg(K, pts, { per: 8 }) : "");
}
shots.push({
  id: "57", at: 109.90, end: 111.35,
  fn: (u, x) => {
    const a = u / 1.45, C = [lerp(0.9, 0.35, a), lerp(0.40, 0.58, a), lerp(1.0, 1.9, a)], T = [lerp(-0.7, -0.86, a), lerp(0.55, 0.72, a), 3.0];
    const K = R.cam3("E1", { C, T, f3: lerp(900, 1050, E(a)) });
    const pull = ramp(u, 0.30, 0.80), reach = ramp(u, 0.80, 1.25);
    return roomWith(K, u, { strip: 1, lever: 0, mike: true, hand: { thumb: 0, glass: [0, 0], tilt: 12 } }, { pull }).s + mouthHose(K, reach);
  },
});

// ---------------------------------------------------------------- S58 111.35-112.76 the fingers turn the tap, the flame leans
shots.push({
  id: "58", at: 111.35, end: 112.76,
  fn: (u, x) => {
    const K = dollyK("E2", 0.10 * E(u / 1.41));
    const turn = ramp(u, 0.30, 0.60), L = 90 * turn, a = L * Math.PI / 180;
    const fr = Math.round((111.35 + u) * 30), bump = 8 * ramp(u, 0.65, 0.75) * (1 - ramp(u, 0.75, 1.25));
    const lean = flameLean(fr) + bump;
    let s = roomWith(K, u, { strip: 1, lever: L, lean, mike: true, hand: { thumb: 0, glass: [0, 0], tilt: 12 } }, { pull: 1 }, 0.12).s;   // near 0.12: the close-up's lens is 0.4 m from the nozzle, the hose must still be drawn on it
    const tip = W(K, [1.4, 0.97 + 0.13 * Math.cos(a), 2.6 - 0.13 * Math.sin(a)]);
    if (tip) {
      const come = 1 - ramp(u, 0.0, 0.30), away = ramp(u, 1.05, 1.35);
      const hx = tip.x + 90 + 420 * come + 520 * away, hy = tip.y + 40 + 60 * come - 30 * away;
      if (away < 0.98) s += handAt(hx, hy, 1.35, { rot: -20 * turn });
    }
    return s;
  },
});

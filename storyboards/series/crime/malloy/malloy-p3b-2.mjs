// Iron Mike Malloy board, slice p3b-2: S55-S58 (105.95-112.76 s at 1x): the carry up the stair, Murphy's room, hose, tap. Build thread 5, 4 Dec 2026.
// Spec: SHOT-SPEC-P3.md S55-S58. Contract: BOARD-CONTRACT.md. One owner: this file. Captions y 330 (no CAP lines in P3).
// Local helpers (lib gaps, no lib edits): carry group (kit figures from behind placed by projection + a local lying Mike), roomHose (the lib's fixed
// hose is cut out of room()'s string and replaced IN PLACE by an animated hose: same z-order), handAt (Murphy's sleeve + hand, screen space).
// Mike in the bed = the room() placeholder (3D back of head + crushed hat + coat blob + left arm + glass): matches the spec picture, no overlay.
import * as R from "../../../../tools/svg2d/lib/crime-malloy-room.mjs";
import { proj, toCam } from "../../../../tools/svg2d/lib/oldcel3d.mjs";
import { drawFigure, walk, stand } from "../../../../tools/svg2d/lib/kit.mjs";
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
const dollyCam = (name, frac) => { const c = R.CAMS[name], C = c.C.map((v, i) => v + (c.T[i] - v) * frac); return R.cam3(name, { C }); };

// ================================================================ S55 105.95-108.10 the carry up the stair
const RISE = 0.21, RUN = 0.24, TOPZ = 13 * RUN;
const bot = (z) => (z < 0 ? 0 : RISE / RUN * Math.min(z, TOPZ));
const W = (K, p) => { const q = proj(K, p); return q ? { x: q[0], y: q[1], d: toCam(K, p)[2] } : null; };
const stepZ = (u) => { const s = Math.max(0, (u - 0.10) / 0.45), i = Math.floor(s), f = s - i; return (i + E(f / 0.8)) * RUN; };   // one step per 0.45 s, the body moves in the first 80 %
function figAt(K, ch, prop, x, z, u, o = {}) {
  const y = bot(z) + (o.dy ?? 0), q = W(K, [x, y, z]); if (!q) return "";
  const k = K.f3 / q.d * HM[prop];
  const pose = { ...walk(u * 0.9 + (o.ph ?? 0), { gait: "quiet" }, prop) };
  return drawFigure(ch, pose, { x: q.x, y: q.y, k, yaw: 180, owner: o.owner });
}
const tube = (pts, ws, lit, dk, k = 5) => R.tubeTwo(pts, ws, lit, dk, { w: k, seed: 9, side: 1, sh: 0.2 });
const px = (K, p, m) => { const c = W(K, p); return c ? m * K.f3 / c.d : 0; };
// Mike carried feet toward camera (head first), left arm hanging with the glass; (zT = Tony's z, zM = the shoulder pair's z)
function carriedMike(K, zT, zM, u, step) {
  const xm = -0.04, yT = bot(zT + 0.25) + 0.95, yM = bot(zM) + 0.80;
  const P = (t, dy = 0) => [xm, lerp(yT, yM, t) + dy, lerp(zT + 0.25, zM, t)];
  const legs = [P(0), P(0.3)].map((p) => W(K, p)), body = [P(0.3), P(0.62), P(0.9, 0.02)].map((p) => W(K, p));
  let s = "";
  if (legs.some((p) => !p) || body.some((p) => !p)) return s;
  // head: hangs back past the shoulders, crushed taped hat on
  const hp = W(K, [xm, yM - 0.12, zM + 0.18]); if (!hp) return s; const hr = px(K, [xm, yM - 0.12, zM + 0.18], 0.17);
  s += `<ellipse cx="${n(hp.x)}" cy="${n(hp.y)}" rx="${n(hr)}" ry="${n(hr * 1.05)}" fill="#C98E78" stroke="${INK}" stroke-width="6"/>`
    + `<path d="M${n(hp.x - hr * 1.5)},${n(hp.y - hr * 0.25)} Q${n(hp.x)},${n(hp.y - hr * 0.55)} ${n(hp.x + hr * 1.5)},${n(hp.y - hr * 0.25)} L${n(hp.x + hr * 1.1)},${n(hp.y - hr * 0.05)} Q${n(hp.x)},${n(hp.y - hr * 0.25)} ${n(hp.x - hr * 1.1)},${n(hp.y - hr * 0.05)} Z" fill="#4E3124" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`
    + `<path d="M${n(hp.x - hr * 0.9)},${n(hp.y - hr * 0.3)} Q${n(hp.x - hr * 0.3)},${n(hp.y - hr * 1.5)} ${n(hp.x + hr * 0.2)},${n(hp.y - hr * 1.1)} Q${n(hp.x + hr * 0.7)},${n(hp.y - hr * 1.3)} ${n(hp.x + hr * 0.9)},${n(hp.y - hr * 0.3)} Z" fill="#744A33" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
  const wB = [0.36, 0.42, 0.34].map((m, i) => px(K, P([0.3, 0.62, 0.9][i]), m)), wL = [0.3, 0.26].map((m, i) => px(K, P([0, 0.3][i]), m));
  s += tube(body.map((p) => [p.x, p.y]), wB, "#754C31", "#503225", 6);
  s += tube(legs.map((p) => [p.x, p.y]), wL, "#4a4640", "#33302c", 6);
  // boots at the near end: two soles toward the camera
  const b0 = legs[0], bw = px(K, P(0), 0.13);
  for (const dx of [-0.6, 0.6]) s += `<ellipse cx="${n(b0.x + dx * bw)}" cy="${n(b0.y + bw * 0.5)}" rx="${n(bw * 0.55)}" ry="${n(bw * 0.8)}" fill="#2c2420" stroke="${INK}" stroke-width="6"/>`;
  // left arm hanging off the left side with the glass in the mitten; swings 4 deg per step
  const sw = 4 * Math.sin(Math.PI * cl(step));
  const sh0 = [xm - 0.22, yM - 0.02 - 0.05, zM - 0.25 + 0.0], hand = [xm - 0.30, yM - 0.62, zM - 0.30];
  const a = [sh0, [xm - 0.28, (sh0[1] + hand[1]) / 2, zM - 0.28], hand].map((p) => W(K, p));
  if (a.every((p) => p)) {
    s += tube(a.map((p) => [p.x, p.y]), [0.11, 0.1, 0.09].map((m) => px(K, hand, m)), "#754C31", "#503225", 6);
    const mc = R.card(K, [hand[0], hand[1] - 0.02, hand[2]], 0.00104, () => R.mitten({ thumb: 0 }), { ay: 0 }); if (mc) s += mc.svg;
    const gc = R.card(K, [hand[0] - 0.01, hand[1] - 0.2, hand[2] - 0.02], 0.00125, () => R.propTumbler({ level: 0.3 }), { ay: -84, r: sw }); if (gc) s += gc.svg;
  }
  return s;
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
  id: "55", at: 105.95, end: 108.10, cap: cap(CY, "Mike passed out at the bar.|They carried him to Murphy's room."),
  fn: (u, x) => {
    const K = dollyCam("B0", 0.20 * E(u / 2.15)), zS = stepZ(u), stepPh = ((u - 0.10) / 0.45) % 1;
    const fl = cl((u - 1.20) / 0.40);   // lamp flicker 100 -> 70 -> 100 on the pass (107.15-107.55)
    const zT = 0.85 + zS, zM = zT + 1.38, zU = zT - 0.55;
    let s = R.stair(K, u, { carry: fl });
    s += wallShadows(K, [[zU, 1.9, 0.35], [zT, 1.75, 0.35], [zM, 1.8, 0.4]]);
    // far to near: Murphy + Fruit at the shoulders, Mike, Tony at the legs, the Undertaker with the lantern behind
    s += figAt(K, RED, "red", -0.17, zM + 0.1, u, { owner: "red55", ph: 0.2 }) + figAt(K, FRUIT, "fruit", 0.17, zM + 0.1, u, { owner: "fruit55", ph: 0.5 });
    s += figAt(K, TONY, "tony", -0.20, zT, u, { owner: "tony55", ph: 0.1 });
    s += carriedMike(K, zT, zM, u, stepPh);   // drawn over Tony's back: the flat read of "he holds the legs, Mike rises over him" (a true occlusion hides Mike behind the two near men)
    s += figAt(K, UT, "undertaker", 0.40, zU, u, { owner: "ut55", ph: 0.4 });
    const lp = [0.56, bot(zU) + 0.95, zU + 0.05], lc = R.card(K, lp, 0.0013, () => R.propHandLantern({ flame: 1, flick: Math.sin(u * 9) * 0.3 }), { ay: 0 });
    if (lc) s += lc.svg;
    const lq = W(K, [0.56, bot(zU) + 1.15, zU + 0.05]); if (lq) s += glow(lq.x, lq.y, 380, 0.5);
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
function roomWith(K, t, ro, hp) {
  // the lib's hose pieces that this camera shows (rod() drops a piece with a point behind the lens): cut them out, put mine in the first one's slot
  const orig = [R.hoseSvg(K, HOSE), R.hoseSvg(K, HOSE_UNDER), R.hoseSvg(K, HOSE_RISE, { per: 6 })].filter((q) => q && q.length > 0);
  let s = R.room(K, t, ro);
  const P = hosePts(hp); let mine = "", run = [];
  const flush = () => { if (run.length > 1) mine += R.hoseSvg(K, run, { per: 8 }); run = []; };
  for (const p of P) { const c = toCam(K, p); if (c[2] >= 0.7) run.push(p); else flush(); }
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
    const K = dollyK("E0", 0.12 * E(u / 1.8));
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
      if (away < 0.98) s += handAt(px0, py0, 1.5, { rot: tw - 8 });
    }
    return s;
  },
});

// ---------------------------------------------------------------- S57 109.90-111.35 the hose is drawn across the boards to the pillow
shots.push({
  id: "57", at: 109.90, end: 111.35,
  fn: (u, x) => {
    const a = u / 1.45, C = [lerp(0.9, 0.4, a), 0.40, lerp(1.0, 1.4, a)], T = [lerp(-0.7, -0.95, a), lerp(0.55, 0.62, a), 3.0];
    const K = R.cam3("E1", { C, T });
    const pull = ramp(u, 0.30, 1.00);
    return roomWith(K, u, { strip: 1, lever: 0, mike: true, hand: { thumb: 0, glass: [0, 0], tilt: 12 } }, { pull }).s;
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
    let s = roomWith(K, u, { strip: 1, lever: L, lean, mike: true, hand: { thumb: 0, glass: [0, 0], tilt: 12 } }, { pull: 1 }).s;
    const tip = W(K, [1.4, 0.97 + 0.13 * Math.cos(a), 2.6 - 0.13 * Math.sin(a)]);
    if (tip) {
      const come = 1 - ramp(u, 0.0, 0.30), away = ramp(u, 1.05, 1.35);
      const hx = tip.x + 90 + 420 * come + 520 * away, hy = tip.y + 40 + 60 * come - 30 * away;
      if (away < 0.98) s += handAt(hx, hy, 1.35, { rot: -20 * turn });
    }
    return s;
  },
});

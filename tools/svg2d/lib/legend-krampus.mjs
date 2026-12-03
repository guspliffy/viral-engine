// Krampus legend: the PEOPLE as a code-drawn SVG library, prefix KP (Sonnet 5.5 build of Fable's spec, 3 Dec 2026).
// Spec: storyboards/series/legend/krampus/DESIGN-PEOPLE.md sections 0-5 (section 6, the real Krampus, is NOT in this file). Rig units cm, feet at 0, up = -y.
// Shared rules: perchta/DESIGN-PEOPLE.md section 0 (INK outline 1.2, one shade shape, almond eyes, attachedNeck for every neck, hands = attachedArm look "simple").
//
// USAGE   const r = KP.resi({ x, y, k, pose, light, ... }, t);   r.svg is a <g> already placed; r.anchors = px points (see below).
//   KP.resetIds() once per page/frame.  Characters: resi, fini, papa, mama, nikolaus, costumeA, costumeB.  chainBetween(ax,ay,bx,by,k,opts) = the bright steel chain.
//   x, y     px of the floor under the feet (bed poses: the pillow point under the head)      k   px per cm (default 8)      flip  1 | -1
//   light    "warm" | "night" | "hall" (night + amber rim #ffb347 1.5) | "snow" (night + moon rim #bfe0ff 1.3, amber on the house side) | "dawn" (warm, shades 25 % toward #e85d9a)
//   rimSide  -1 | 1 screen side of the amber rim in hall / snow (default 1; moon rim on the other side)      key  -1 | 1 screen side of the key light (shade on the other side, default -1)
//   view     "front" 0 | "3q" 40 | "side" 90 | "back" 180 | degrees (-180..180, + = turns to screen-right). Default: the pose's own.
//   pose     preset (below), default "stand".  Any param below overrides the pose.   hands "mitten" is not used: all hands are the simple look.
// COMMON PARAMS (default): breathe 0..1 (1), hold 0..1 (0, breath held), blink 0..1 (0; 1 = shut), eyeOpen 0..1.45 (1), look -1..1 (0), lookY -1..1 (0),
//   headTurn -60..60 deg (0), headTilt deg (0), headNod deg (0), brow -1..1 (0, + = inner brows up), browY -1..1 (0, + = both raised), talk 0..1 (0), mouth "rest"|"o"|"wide"|"press"|"smile"|"tremble"|{w,h}
//   (rest), blush 0..1 (0), tremble 0..1 (0, 3 Hz 0.5 cm), lean deg (0 in front view; in-plane tilt of the upper body about the hips, + = toward the facing side), light, tear.
// RESI  grip 0..1, wrap 0..2 (wrapped fist: 1 strip, 2 chain turns), plasterShow 0..1 (1), plaitBlow 0..1 (0, plaits blown back 25 deg), capeSway 0..1, cape 0|1, lipBite 0..1, stage ("bed" poses).
//   POSES: stand, bed (shots 1, 2, 5), bed2 (hands H3 on the band), step (6), shy (12), bench (13, 17, 19), door (20, 25), oath (26), oathSink (27), kneelRing (29), yank (30, 31),
//   stairs (32), seat (33-36), seatLook (34), asleepStep (37), asleepSide (38).  Hands: H1 open/rest, H2 grip, H3 grip over an edge, H4 palm, H6 pinch, H7 point, Hc (two fists stacked), Hw (wrap).
// FINI   hide 0..1 (0, one eye + fringe round a hip), lipTremble 0..1.  POSES: stand, hide (6), rigid (8), alone (11), bed (24).
// PAPA   sleeveTug 0..1 (stretches the right sleeve 4, stays 3).  POSES: stand, tugged (17), window (18), kneel (38).
// MAMA   POSES: stand, bed (35; mouth SHUT 3.0 wide, never moves).
// NIKOLAUS  wink 0..1, tug 0..1 (fist snaps back 25), bookOpen 0..1, point 0..1, staff 0|1, book 0|1, chains 0|1.  POSES: stand, door (6), fist (7), wink (8), book (10), final (13, 41).
//   anchors: fist (the left fist, px), ringA, ringB (the two ring ends hanging from the fist), staffTop, bookCentre.  st.chainTo = [{x,y},{x,y}] px targets: the chains go to those points instead of hanging.
// COSTUME A / B  eyesIn -1..1 (eye-hole look), lunge 0..1, freeze 0..1, collarRide cm (0), bellSwing 0..1, tongueFlap 0..1, maskUp 0..1, shake 0..1, bend deg (waist bend, B 40), tool 0|1 (rod for A, basket for B).
//   POSES: stand, lunge (6), tug (8), shake (11 B), maskUp (13 A).   anchors: collar (the chain end), maskCentre, eyeL, eyeR, fist.
// Sizes follow the spec table to the cm (height = skull top; mask costume: mask 34 x 27, standing 3 off the face). Colours: spec tables; NIGHT costume = 35 % toward #3a2466.
// A hand holding a prop: the prop is drawn BEFORE the arm, the arm's hand is attachedArm (look "simple") clipped at the wrist so a cm-sized tube arm joins it. logArm / logHead are called for every arm / head.
// MISSING APIs 7-10 (4 Dec; defaults leave every old output unchanged):
//   7 walk: { phase (default t / (2 * step time): 0.55 s per step, Resi 0.45), stride cm per step (hip * 0.34), lift cm (hip * 0.07), back 0|1 }  any person / costume, any view (stance stand): feet alternate (stance foot constant speed: move the body at
//     stride per half cycle and it does not slide), arms swing 10 deg against the same-side leg, body bob 1.5 cm (lowered more only for a long stride).  walkFoot(ph, s, lift, back) exported.   8 fistOpen 0..1 (resi; also per arm armL / armR { fistOpen }):
//     chain fists (poses H2 / Hc / Hw): 0 closed, 0.4 fingers + thumb 1.5 cm off the chain, 0.6 index straight, 1 hand open; the chain stays across the palm.   9 wrap 0..2 continuous: 0..1 the two tabs slide to the outline, 1..2 the chain's
//     band links wind in round the little-finger edge (exactly the old drawing at 1 and 2).   10 cuffSvg({ x, y, k 16, wipe 0..1, t, r 180, root { edge "left", at 0.78 } }): Resi's sleeve + flat hand on the glass, one clockwise turn of radius r about (x, y); cuffAt(x, y, wipe, r) = the hand point.
// V2 (3 Dec 2026, Fable check items 10-15, 21-23):
//   view: true 3/4 for yaw 20-65 / 115-160 (far shoulder 70 % of the near).  Stances (pose key stance): stand (weight shift), seat, seatKnees, bench, kneelR, yank, lunge.
//   Arm target keys: to (upper-body frame, old), toW [lateral, y, z] (world frame, preferred), centre:true = the target is the FIST centre.  Hooks: behind (before the legs), preBody (after legs, before torso).
//   RESI new poses: kneelRing (dive), yank (both fists on the chain, head tilt 24), seatBack (seen from behind), stairsClose, asleepStep, asleepSide.  Hands Hc (two fists) / Hw (wrap) draw on a stand-in creature chain.
//   standInChain / ironLink / ironRing / ironRun: the stand-in creature chain (links 11 x 7, ring 16, #d47a2c / #9a4c22).  RESI anchors.chainGrip = {kind, from, dir, hold, ring, linkPx}: where the board attaches the real chain.
//   Sleepers (bed poses of resi, fini, mama): pillow + mound; anchors.quiltEdge / moundEdge (the cover's top edge, px) and hemU (the U round the neck); cover colours of Fini and Mama are stand-in tints (SETS owns them).
//   Faces: eye options pupIn, browInCm, browUpCm, bite{w,h}; mouth: the rest mouth is a flat line, open mouths are ovals {w,h} or {kind: "line"|"teeth"|"slack"}; lamp light (#f0c0a0) on the key side for the yank.
//   Fur (costumes A / B): round scalloped tufts, ruff round the mask.  NIKOLAUS: crozier 196 (crook 16), gold book 30 x 22 x 5, steel chain links 4 x 2.6 ring 9, blue plaster X #3f4fd8.
import * as L from "./legend.mjs";
import { attachedArm, logArm, logHead, attachedNeck } from "./limbs.mjs";

const INK = L.INK, D = Math.PI / 180, mix = L.mix, hash = L.hash;
const lerp = (a, b, u) => a + (b - a) * u, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const n = (v) => +(+v).toFixed(2);
let OW = 1.2, IW = 0.7;   // one outline weight per figure (set in figure(): 0.5 % of the height = 3 px on a 600 px figure)
let UID = 0;
export function resetIds() { UID = 0; }
const uid = (p) => `kp${p}${UID++}`;

// ---------------------------------------------------------------- colours: [warm fill, warm shade, night fill, night shade]
const T = {
  skin: ["#f3cdb0", "#dba585", "#dcc0cc", "#b596b4"], hairR: ["#a8452a", "#7a2e1e", "#7a3a6e", "#552a5c"], hairP: ["#4a2c22", "#2e1a16", "#3d2a55", "#281b3d"],
  pjR: ["#1fb5a8", "#12867f", "#2aa3b8", "#1b6f92"], pipe: ["#fff0d2", "#e6d2a6", "#cdd9f7", "#a9b6dc"],
  blanket: ["#ffb347", "#d9822b", "#d9865a", "#9c5560"], stripe: ["#d6337a", "#a02260", "#b02f86", "#7a2a70"],
  plaster: ["#3f4fd8", "#2a35a0", "#3f4fd8", "#2a35a0"], pad: ["#fff8ea", "#fff8ea", "#fff8ea", "#fff8ea"],
  finiPj: ["#ffd23f", "#e0a12a", "#e6c86a", "#b3906c"], red: ["#e2453c", "#b8302a", "#b6417c", "#8a2a5c"],
  cardi: ["#1c8a5a", "#136a45", "#1f6f86", "#154f6a"], gown: ["#d6337a", "#a02260", "#a83a8c", "#7a2a70"],
  gownM: ["#b9d2ec", "#8fb1d6", "#8e9fcb", "#6b7fb0"], hairM: ["#6a4430", "#4a2e20", "#4d3a58", "#33253f"],   // FIX-SOL1 23: Mama = pale blue nightgown, dark brown hair (not Resi's red)
  white: ["#fff8ea", "#e3d2c0", "#dfe6fa", "#aab4e4"], nred: ["#d6242e", "#9c1a2c", "#b02a6a", "#7c1f58"], gold: ["#f2b632", "#c98a1e", "#e0b25a", "#a87a4a"],
  steel: ["#cfd6e4", "#8f9bb4", "#cfd6e4", "#8f9bb4"],
  // not in the spec (picked, listed in the report): trousers, shoes, lips, leather ...
  trouP: ["#7a4aa8", "#563580", "#5a3f8a", "#40306a"], felt: ["#8a6a58", "#664c3e", "#6a5470", "#4c3c58"], cord: ["#7a5236", "#553622", "#5e4458", "#443242"],
  boot: ["#4a3a36", "#322624", "#3a3048", "#2a2238"], jeans: ["#3d5a8c", "#2a4068", "#3d4a86", "#2c3868"], lips: ["#8a4a44", "#8a4a44", "#7a4a6e", "#7a4a6e"],
  suitA: ["#6b3f26", "#472818", null], suitB: ["#cbb48e", "#9c8462", null], maskA: ["#d6342e", "#9c1f2a", null], maskB: ["#8a5230", "#5e3420", null],
  horn: ["#e8d9b8", "#bfae88", null], leather: ["#8a5a34", "#5e3c20", null], brass: ["#f2b632", "#b8841c", null], sneak: ["#f4f1ea", "#cfc8d8", null], tongue: ["#e2453c", "#b8302a", null],
  wicker: ["#e0a24a", "#b87a2a", null], birch: ["#e8e0d0", "#b0a690", null], black: ["#2a2030", "#1a1328", null],
};
let LC = { nm: "warm", dawn: false, rim: [] };
const ry0 = (ctx) => ctx.ry;   // light context of the figure being drawn
const CST = "#3a2466";
function col(role) {
  const r = T[role]; let f, s;
  if (r[2] == null) { f = LC.nm === "night" ? mix(r[0], CST, 0.35) : r[0]; s = LC.nm === "night" ? mix(r[1], CST, 0.35) : r[1]; }
  else if (LC.nm === "night") { f = r[2]; s = r[3]; } else { f = r[0]; s = r[1]; }
  if (LC.dawn) s = mix(s, "#e85d9a", 0.25);
  return [f, s];
}
function lightCtx(light, rimSide = 1) {
  const nm = light === "warm" || light === "dawn" ? "warm" : "night", rim = [];
  if (light === "hall") rim.push({ col: "#ffb347", w: 1.5, side: rimSide });
  if (light === "snow") { rim.push({ col: "#bfe0ff", w: 1.3, side: -rimSide }); rim.push({ col: "#ffb347", w: 1.0, side: rimSide }); }
  return { nm, dawn: light === "dawn", rim };
}

// ---------------------------------------------------------------- geometry helpers (rig cm, y down on screen)
const cr = (p, i) => p[clamp(i, 0, p.length - 1)];
function sample(pts, m = 8) {   // Catmull-Rom through pts, m samples per segment
  if (pts.length < 3) { const o = []; for (let i = 0; i <= m; i++) o.push([lerp(pts[0][0], pts[1][0], i / m), lerp(pts[0][1], pts[1][1], i / m)]); return o; }
  const o = [];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < m; j++) {
    const t = j / m, p0 = cr(pts, i - 1), p1 = pts[i], p2 = pts[i + 1], p3 = cr(pts, i + 2), t2 = t * t, t3 = t2 * t;
    o.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t3)));
  }
  o.push(pts[pts.length - 1]); return o;
}
const ptsD = (p, close) => "M" + p.map(([x, y]) => `${n(x)},${n(y)}`).join(" L") + (close ? " Z" : "");
const sp = (pts, close) => ptsD(sample(close ? [...pts, pts[0]] : pts, 7), close);
const bbox = (p) => { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
// a filled, inked shape + optional shade polygon (no outline).  o.strokeD: ink only along this open path (a sleeve whose top end melts into the torso).  o.sliver: svg drawn last (rim sliver)
function shp(d, fill, o = {}) {
  let s = o.strokeD ? `<path d="${d}" fill="${fill}" stroke="none"/>` : `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${o.w ?? OW}" stroke-linejoin="round" stroke-linecap="round"/>`;
  if (o.shade) s += `<path d="${o.shade}" fill="${o.shadeCol}" stroke="none"/>`;
  if (o.strokeD) s += `<path d="${o.strokeD}" fill="none" stroke="${INK}" stroke-width="${o.w ?? OW}" stroke-linejoin="round" stroke-linecap="round"/>`;
  return s + (o.sliver ?? "");
}
// the rim light as a SLIVER (Fable 23): 1.2 wide, tapering at both ends, on the lit side only, from fraction u0 to u1 of a tube; coloured 60 % from the cloth toward the rim colour
function sliverOf(T, u0, u1, fill) {
  if (!LC.rim.length || !T.Lp) return "";
  const N = T.Lp.length, i0 = Math.round(u0 * (N - 1)), i1 = Math.round(u1 * (N - 1)); let s = "";
  const mean = (P) => P.reduce((a, p) => a + p[0], 0) / P.length, mL = mean(T.Lp), mR = mean(T.Rp);
  for (const r of LC.rim) {
    const side = r.side * (LC.flip ?? 1), E = (side > 0) === (mL > mR) ? T.Lp : T.Rp, O = E === T.Lp ? T.Rp : T.Lp, A = [], B = [];
    for (let i = i0; i <= i1; i++) {
      const u = (i - i0) / Math.max(1, i1 - i0), wd = 1.2 * Math.sin(Math.PI * u), dx = O[i][0] - E[i][0], dy = O[i][1] - E[i][1], l = Math.hypot(dx, dy) || 1;
      A.push([E[i][0] + dx / l * 0.55, E[i][1] + dy / l * 0.55]); B.push([E[i][0] + dx / l * (0.55 + wd), E[i][1] + dy / l * (0.55 + wd)]);
    }
    s += `<path d="${ptsD([...A, ...B.reverse()], true)}" fill="${mix(fill, r.col, 0.6)}" stroke="none"/>`;
  }
  return s;
}
// a tapered tube along pts with half-widths ws[] (one per control point): returns { d, dStroke (open: no start cap), shade, bb, Lp, Rp, poly }
function tube(pts, ws, key = -1, caps = [1, 1]) {
  const sm = sample(pts, 8), N = sm.length, cum = [0]; for (let i = 1; i < N; i++) cum.push(cum[i - 1] + Math.hypot(sm[i][0] - sm[i - 1][0], sm[i][1] - sm[i - 1][1]));
  const kc = pts.map((_, i) => i / (pts.length - 1)), wAt = (u) => { for (let i = 0; i < kc.length - 1; i++) if (u <= kc[i + 1] + 1e-9) return lerp(ws[i], ws[i + 1], (u - kc[i]) / (kc[i + 1] - kc[i])); return ws[ws.length - 1]; };
  const Lp = [], Rp = [], Wd = [];
  for (let i = 0; i < N; i++) {
    const a = sm[Math.max(0, i - 1)], b = sm[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = wAt(cum[i] / (cum[N - 1] || 1));
    Lp.push([sm[i][0] + nx * w, sm[i][1] + ny * w]); Rp.push([sm[i][0] - nx * w, sm[i][1] - ny * w]); Wd.push(w);
  }
  const wE = Wd[N - 1], w0 = Wd[0];
  const end = caps[1] ? ` A${n(wE)},${n(wE)} 0 0 0 ${n(Rp[N - 1][0])},${n(Rp[N - 1][1])}` : ` L${n(Rp[N - 1][0])},${n(Rp[N - 1][1])}`;
  const back = " L" + Rp.slice().reverse().map(([x, y]) => `${n(x)},${n(y)}`).join(" L");
  const d = ptsD(Lp) + end + back + (caps[0] ? ` A${n(w0)},${n(w0)} 0 0 0 ${n(Lp[0][0])},${n(Lp[0][1])}` : "") + " Z", dStroke = ptsD(Lp) + end + back;
  const mL = Lp.reduce((a, p) => a + p[0], 0), mR = Rp.reduce((a, p) => a + p[0], 0), shadeL = key < 0 ? mL > mR : mL < mR, E = shadeL ? Lp : Rp, I = sm.map((p, i) => [lerp(p[0], E[i][0], 0.3), lerp(p[1], E[i][1], 0.3)]);
  const shade = ptsD(E) + " L" + I.slice().reverse().map(([x, y]) => `${n(x)},${n(y)}`).join(" L") + " Z";
  const capPts = (c, r, a0) => Array.from({ length: 7 }, (_, i) => { const a = a0 + Math.PI * (i + 1) / 8; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; });
  const dE = Math.atan2(sm[N - 1][1] - sm[N - 2][1], sm[N - 1][0] - sm[N - 2][0]), dS = Math.atan2(sm[1][1] - sm[0][1], sm[1][0] - sm[0][0]);
  const poly = [...Lp, ...(caps[1] ? capPts(sm[N - 1], wE, dE - Math.PI / 2).reverse() : []), ...Rp.slice().reverse(), ...(caps[0] ? capPts(sm[0], w0, dS + Math.PI / 2).reverse() : [])];
  return { d, dStroke, shade, bb: bbox([...Lp, ...Rp]), sm, Lp, Rp, poly };
}
// o.rim = [u0, u1]: a rim sliver on that stretch (arms: shoulder to elbow, legs: hip to knee); o.open: ink only along the sides and the far end (the near end melts into a torso)
const tubeS = (pts, ws, fill, shadeFill, key, o = {}) => { const t = tube(pts, ws, key, o.caps); return shp(o.open ? t.d : t.d, fill, { shade: t.shade, shadeCol: shadeFill, bb: t.bb, w: o.w, strokeD: o.open ? t.dStroke : undefined, sliver: o.rim ? sliverOf(t, o.rim[0], o.rim[1], fill) : "" }); };
// a bend with 2 crease lines on the inside of the elbow / knee (no disc): p0 -> p1 (the joint) -> p2
function bendCrease(p0, p1, p2, w, col, cnt = 2) {
  const a = [p1[0] - p0[0], p1[1] - p0[1]], b = [p2[0] - p1[0], p2[1] - p1[1]], la = Math.hypot(...a) || 1, lb = Math.hypot(...b) || 1, ua = [a[0] / la, a[1] / la], ub = [b[0] / lb, b[1] / lb];
  const mx = ub[0] - ua[0], my = ub[1] - ua[1], lm = Math.hypot(mx, my); if (lm < 0.07) return "";
  const m = [mx / lm, my / lm], tx = ua[0] + ub[0], ty = ua[1] + ub[1], lt = Math.hypot(tx, ty) || 1, t = [tx / lt, ty / lt]; let s = "";
  for (let i = 0; i < cnt; i++) { const o = cnt === 1 ? 0 : (i - 0.5) * 1.8, P0 = [p1[0] + t[0] * o + m[0] * w * 0.92, p1[1] + t[1] * o + m[1] * w * 0.92]; s += line(`M${n(P0[0])},${n(P0[1])} L${n(P0[0] - m[0] * 1.5 + t[0] * 0.2)},${n(P0[1] - m[1] * 1.5 + t[1] * 0.2)}`, col, 0.45); }
  return s;
}
// a torso/garment from a profile [[y, halfWidth, xOff?], ...] top to bottom (rig y), mirrored about the centre line cx; returns {d, shade, bb, L, R}
// true 3/4 (Fable 11): the far shoulder is 70 % of the near one (kN / kF about the spine); TQ is set per figure
let TQ = { on: false, kN: 1.176, kF: 0.824, nearLeft: true };
const kS = (screenSign) => !TQ.on ? 1 : ((screenSign < 0) === TQ.nearLeft ? TQ.kN : TQ.kF);
function body(prof, cx, key = -1, round = 0) {
  const kl = kS(-1), kr = kS(1), Lp = prof.map(([y, w, o = 0]) => [cx + o - w * kl, y]), Rp = prof.map(([y, w, o = 0]) => [cx + o + w * kr, y]);
  const ls = sample(Lp, 6), rs = sample(Rp, 6), bot = prof[prof.length - 1], sag = round;
  const d = ptsD(ls) + ` Q${n(cx + (bot[2] || 0))},${n(bot[0] + sag)} ${n(rs[rs.length - 1][0])},${n(rs[rs.length - 1][1])} L` + rs.slice().reverse().map(([x, y]) => `${n(x)},${n(y)}`).join(" L") + " Z";
  const E = key < 0 ? rs : ls, I = E.map(([x, y], i) => [lerp(x, cx, 0.34), y]);
  const shade = ptsD(E) + " L" + I.slice().reverse().map(([x, y]) => `${n(x)},${n(y)}`).join(" L") + " Z";
  return { d, shade, bb: bbox([...ls, ...rs]), L: ls, R: rs };
}
const bodyS = (prof, cx, fill, shadeFill, key, round, o = {}) => { const b = body(prof, cx, key, round); return shp(b.d, fill, { shade: b.shade, shadeCol: shadeFill, bb: b.bb, w: o.w }); };
const ell = (cx, cy, rx, ry, fill, o = {}) => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" stroke="${o.noInk ? "none" : INK}" stroke-width="${o.w ?? IW}"${o.rot ? ` transform="rotate(${o.rot} ${n(cx)} ${n(cy)})"` : ""}/>`;
const line = (d, col = INK, w = IW, extra = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const dot = (x, y, r, fill) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"/>`;

// ---------------------------------------------------------------- faces
// an almond eye (head-local cm): w half-width, h height at open = 1; open 0..1.45 = the lid opening; shut as a line, or as an upward arc (wink)
// o: pupDx / pupDy (cm, the iris moved from its rest place; + = screen right / down), whiteAbove (cm of white between the lid and the iris top), wing (the winged upper-lid line: Mama only)
function eye(x, y, w, h, o = {}) {
  const open = o.open ?? 1, dir = o.dir ?? 1, look = o.look ?? 0, lookY = o.lookY ?? 0, iris = o.iris ?? "#2a1d24", id = uid("e");
  if (open < 0.2) return o.arc
    ? line(`M${n(x - w * dir)},${n(y + 0.3)} Q${n(x)},${n(y - h * 1.5)} ${n(x + w * dir)},${n(y + 0.3)}`, INK, 1.1)
    : line(`M${n(x - w * dir)},${n(y)} Q${n(x)},${n(y + 0.8)} ${n(x + w * dir)},${n(y - 0.3)}`, INK, 1.0);
  const hh = h * Math.min(1.45, Math.max(0.12, open)), top = `M${n(x - w * dir)},${n(y + hh * 0.1)} Q${n(x - w * 0.25 * dir)},${n(y - hh * 1.05)} ${n(x + w * dir)},${n(y - hh * 0.25)}`;
  const shape = `${top} Q${n(x + w * 0.2 * dir)},${n(y + hh * 0.75)} ${n(x - w * dir)},${n(y + hh * 0.1)} Z`, ir = Math.min(w * 0.42, 2.6);
  const ix = x + look * w * 0.42 + (o.pupDx ?? 0), iy = (o.whiteAbove != null ? y - hh * 0.56 + o.whiteAbove + ir : y - hh * 0.12 + lookY * hh * 0.35) + (o.pupDy ?? 0);
  let s = `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="#f3ede6"/><g clip-path="url(#${id})">${dot(ix, iy, ir, iris)}${dot(ix, iy, ir * 0.45, "#0b0710")}${dot(ix + ir * 0.35, iy - ir * 0.35, ir * 0.28, "#fff")}</g>`;
  if (o.hi) s += dot(x + w * 0.55 * dir * -1, y - hh * 0.2, 0.35, "#fff");
  return s + line(o.wing ? `${top} l${n(0.9 * dir)},-0.7` : top, INK, 1.1);
}
const lipCol = () => col("lips")[0];
// mouths: the resting mouth is a FLAT line; an open mouth is an oval (never the dark heart); lips #8a4a44.  S.mouth: "rest" | "o" | "press" | "smile" | "tremble" | "shut" | {w,h} oval | {kind:"line", w, cd} (cd = corners down) | {kind:"teeth", w, h, cd} | {kind:"slack", w, h}
function mouthSvg(x, y, hw, S, tm) {
  let m = S.mouth ?? "rest", talk = S.talk ?? 0;
  if (talk > 0.12 && (m === "rest" || m === "smile")) return L.talkMouth(x, y, hw, talk * (0.6 + 0.4 * Math.abs(Math.sin(tm * 11))));
  const lc = lipCol(), lineCd = (w, cd, wd = 0.9) => line(`M${n(x - w)},${n(y + cd)} Q${n(x)},${n(y - cd)} ${n(x + w)},${n(y + cd)}`, lc, wd);
  if (m && typeof m === "object") {
    const w = m.w / 2, h = m.h;
    if (m.kind === "line") return lineCd(w, m.cd ?? 0);
    if (m.kind === "teeth") { const cd = m.cd ?? 0; return `<rect x="${n(x - w)}" y="${n(y - h / 2)}" width="${n(m.w)}" height="${n(h)}" rx="${n(h * 0.45)}" fill="#f3ede6" stroke="${lc}" stroke-width="0.6"/><path d="M${n(x)},${n(y - h / 2 + 0.2)} L${n(x)},${n(y + h / 2 - 0.2)}" stroke="${lc}" stroke-width="0.35"/>` + (cd ? line(`M${n(x - w)},${n(y)} l${n(-0.15)},${n(cd)} M${n(x + w)},${n(y)} l${n(0.15)},${n(cd)}`, lc, 0.7) : ""); }
    if (m.kind === "slack") return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(w)}" ry="${n(h / 2)}" fill="#5a1f30" stroke="${lc}" stroke-width="0.5"/>`;
    return `<ellipse cx="${n(x)}" cy="${n(y + h * 0.5)}" rx="${n(w)}" ry="${n(h / 2)}" fill="#5a1f30" stroke="${lc}" stroke-width="0.6"/>`;
  }
  if (m === "o") return `<ellipse cx="${n(x)}" cy="${n(y + 0.8)}" rx="${n(hw * 0.5)}" ry="${n(hw * 0.7)}" fill="#5a1f30" stroke="${lc}" stroke-width="0.5"/>`;
  if (m === "wide") return `<ellipse cx="${n(x)}" cy="${n(y + 1.4)}" rx="${n(hw)}" ry="1.6" fill="#5a1f30" stroke="${lc}" stroke-width="0.6"/>`;
  if (m === "press") return line(`M${n(x - hw)},${n(y)} L${n(x + hw)},${n(y)}`, lc, 1.1);
  if (m === "smile") return line(`M${n(x - hw)},${n(y - 0.2)} Q${n(x)},${n(y + 2.2)} ${n(x + hw)},${n(y - 0.2)}`, lc, 0.9);
  if (m === "tremble") { const j = (a) => Math.sin(tm * 18 + a) * 0.35; return line(`M${n(x - hw)},${n(y)} Q${n(x - hw / 2)},${n(y + 0.8 + j(0))} ${n(x)},${n(y)} T${n(x + hw)},${n(y + j(2))}`, lc, 0.9); }
  if (m === "shut") return line(`M${n(x - 1.5)},${n(y)} L${n(x + 1.5)},${n(y)}`, lc, 0.9);
  return line(`M${n(x - hw)},${n(y)} L${n(x + hw)},${n(y - (S.corner ?? 0))}`, lc, 0.8);
}
// a side-view head path (facing +x, mirror with sg): ry, depth r
function profilePath(rx, ry, sg, nose = 1.26) {
  const r = rx * 0.94, P = [[-r, -0.1], [-r * 0.92, -0.78], [-r * 0.1, -1.05], [r * 0.78, -0.82], [r * 0.99, -0.3], [r * 1.0, 0.04], [r * nose, 0.3], [r * 1.02, 0.42], [r * 0.94, 0.6], [r * 0.82, 0.88], [r * 0.4, 1.0], [-r * 0.34, 0.86], [-r * 0.88, 0.4]].map(([x, y]) => [x * sg, y * ry]);
  return sp(P, true);
}
// the head: origin = the head centre, y down.  C: rx ry chin ew eh eyeCol; hooks C.hairBack / C.hairFront / C.faceExtra ({svg}) ; V = view
function headSvg(C, S, V, tm) {
  const [skF, skS] = col("skin"), { rx, ry } = C, chin = C.chin ?? 1.0, fx = V.fx, sg = V.facing;
  const ctxo = { C, S, V, tm, skF, skS, rx, ry, fx, sg };
  let s = C.hairBack ? C.hairBack(ctxo) : "";
  const front = V.kind === "front" || V.kind === "3q";
  let dPath = V.kind === "side" ? profilePath(rx, ry, sg, C.noseOut ?? 1.26) : C.headPathFn && V.kind !== "back" ? C.headPathFn(rx, ry, fx) : L.headPath(0, 0, rx, ry, V.kind === "back" ? 0 : fx, chin);
  const bb = [-rx * 1.3, -ry * 1.1, rx * 1.3, ry * chin];
  if (front && Math.abs(fx) > 0.25) s += `<path d="M${n(-fx * rx * 0.92)},-2 q${n(-fx * 3.4)},-0.5 ${n(-fx * 3)},4 q${n(fx * 0.3)},2.6 ${n(fx * 3)},2.4 Z" fill="${skF}" stroke="${INK}" stroke-width="${IW}"/>`;
  if (front && Math.abs(fx) <= 0.25 && !C.noEars) s += ell(-rx * 1.0, 1.6, 1.7, 2.6, skF) + ell(rx * 1.0, 1.6, 1.7, 2.6, skF);
  if (V.kind === "side" && !C.noEars) s += ell(-rx * 0.15 * sg, 1.2, 1.6, 2.6, skF);
  s += shp(dPath, skF, { bb, w: OW });
  // shade on the lower side of the face (one shape, no outline): a jaw crescent away from the key light
  const kd = V.key < 0 ? 1 : -1;
  s += `<path d="M${n(kd * rx * 0.5)},${n(-ry * 0.2)} Q${n(kd * rx * 1.06)},${n(ry * 0.4)} ${n(kd * rx * 0.3)},${n(ry * chin * 0.97)} Q${n(kd * rx * 0.84)},${n(ry * 0.5)} ${n(kd * rx * 0.5)},${n(-ry * 0.2)} Z" fill="${skS}" opacity="0.55"/>`;
  if (S.lamp && V.kind !== "back") { const ld = V.key < 0 ? -1 : 1, id = uid("lp"); s += `<clipPath id="${id}"><path d="${dPath}"/></clipPath><path clip-path="url(#${id})" d="M${n(ld * rx * 0.1)},${n(-ry)} L${n(ld * rx * 1.3)},${n(-ry)} L${n(ld * rx * 1.3)},${n(ry * 1.1)} Q${n(ld * rx * 0.55)},${n(ry * 0.5)} ${n(ld * rx * 0.1)},${n(-ry)} Z" fill="#f0c0a0" opacity="0.9"/>`; }   // her lamp side (held moment, 30-31)
  if (C.faceBelow) s += C.faceBelow(ctxo);
  if (V.kind === "back") return s + (C.hairFront ? C.hairFront(ctxo) : "");
  const nod = (S.headNod ?? 0) * 0.1, ew = C.ew, eh = C.eh, eyeY = -1.5 + nod, noseY = ry * 0.36 + nod, mY = noseY + (ry * chin - noseY) / 3;
  if (V.kind === "side") {
    const r = rx * 0.94, ex = r * 0.66 * sg, open = S.eyeOpen ?? 1;
    s += eye(ex, eyeY, ew * 0.8, eh, { open: open * (1 - (S.blink ?? 0)), dir: sg, look: (S.look ?? 0) * sg + 0.4, lookY: S.lookY ?? 0, iris: C.iris, arc: S.winkArc, wing: C.id === "mama", pupDx: S.pupDx, pupDy: S.pupDy, whiteAbove: S.whiteAbove }) ;
    s += line(`M${n(ex - 3.4 * sg)},${n(eyeY - eh * 1.2 - 1.2 - (S.browY ?? 0))} L${n(ex + 2 * sg)},${n(eyeY - eh * 1.2 - 1.6 - (S.browY ?? 0) - (S.brow ?? 0) * 0.8)}`, C.browCol ?? col("hairP")[1], 1.1);
    if (S.mouth && typeof S.mouth === "object" && S.mouth.kind === "teeth") {   // 3 Dec (held moment): the open, fearful mouth in PROFILE = a dark wedge at the face front + the upper teeth line
      const lc = lipCol(), a = [r * 0.6 * sg, mY + 0.2], b = [r * 0.97 * sg, mY - 0.9], c = [r * 0.9 * sg, mY + 1.9];
      s += `<path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])} Q${n(r * 1.0 * sg)},${n(mY + 0.6)} ${n(c[0])},${n(c[1])} Z" fill="#5a1f30" stroke="${lc}" stroke-width="0.6" stroke-linejoin="round"/>`;
      s += `<path d="M${n(r * 0.7 * sg)},${n(mY - 0.15)} L${n(r * 0.95 * sg)},${n(mY - 0.7)} L${n(r * 0.95 * sg)},${n(mY - 0.1)} L${n(r * 0.72 * sg)},${n(mY + 0.35)} Z" fill="#f3ede6"/>`;
    } else s += mouthSvg(r * 0.78 * sg, mY, rx * 0.15, { ...S, mouth: S.mouth }, tm);
    s += (C.faceExtraSide ? C.faceExtraSide(ctxo) : "") + (C.hairFront ? C.hairFront(ctxo) : "");
    return s;
  }
  const ex = fx * rx * 0.42, open = (S.eyeOpen ?? 1) * (1 - (S.blink ?? 0)), look = (S.look ?? 0) + fx * 0.6, dx = ew * 1.55, brow = S.brow ?? 0, bY = (S.browY ?? 0);
  const farR = fx > 0.3, farL = fx < -0.3, wL = ew * (farL ? 0.82 : 1), wR = ew * (farR ? 0.82 : 1), xL = ex - dx * (farL ? 0.9 : 1) - ew * 0.5, xR = ex + dx * (farR ? 0.9 : 1) + ew * 0.5;
  const cross = S.cross ?? 0, wk = (S.wink ?? 0) > 0.5, ws = S.winkSide ?? C.winkSide ?? 0, pin = S.pupIn ?? 0, eo = { open, look, lookY: S.lookY ?? 0, iris: C.iris, hi: 1, wing: C.id === "mama", pupDy: S.pupDy, whiteAbove: S.whiteAbove };
  s += `<g class="eyes">${eye(xL, eyeY, wL, eh, { ...eo, look: look + cross, pupDx: (S.pupDx ?? 0) + pin, dir: -1, ...(ws < 0 && wk ? { open: 0, arc: 1 } : {}) })}${eye(xR, eyeY, wR, eh, { ...eo, look: look - cross, pupDx: (S.pupDx ?? 0) - pin, dir: 1, ...(ws > 0 && wk ? { open: 0, arc: 1 } : {}) })}</g>`;
  const brUp = S.browUpCm ?? bY * 1.2, brY = eyeY - eh * 1.15 - 1.5 - brUp, bc = C.browCol ?? col(C.hairRole ?? "hairP")[1], bIn = S.browInCm ?? brow * 0.9, bw = C.browW ?? 1.1, bsl = C.browStraight ? 0 : 1;
  if (!C.noBrows) s += line(`M${n(xL - wL)},${n(brY + (brow * 0.2 + 0.4) * bsl)} L${n(xL + wL * 0.7)},${n(brY - bIn)}`, bc, bw) + line(`M${n(xR - wR * 0.7)},${n(brY - bIn)} L${n(xR + wR)},${n(brY + (brow * 0.2 + 0.4) * bsl)}`, bc, bw);
  s += line(`M${n(ex + fx * 1.5)},${n(eyeY + 3)} q${n(fx * 1.2)},2.2 ${n(-fx * 0.6)},3`, mix(skS, "#8a4a44", 0.4), 0.7);
  if ((S.blush ?? 0) > 0.02) s += `<ellipse cx="${n(ex - 6)}" cy="${n(noseY - 0.5)}" rx="2.2" ry="1.2" fill="#f08a96" opacity="${n(0.5 * S.blush)}"/><ellipse cx="${n(ex + 6)}" cy="${n(noseY - 0.5)}" rx="2.2" ry="1.2" fill="#f08a96" opacity="${n(0.5 * S.blush)}"/>`;
  if (S.tear) s += `<path d="M${n(xL)},${n(eyeY + eh)} q-0.6,2 0,3 q0.6,-1 0,-3 Z" fill="#bfe0ff"/>`;
  const mx = ex + fx * 0.5;
  s += mouthSvg(mx, mY, C.mw ?? rx * 0.2, S, tm);
  if (S.bite) s += `<rect x="${n(mx - S.bite.w / 2)}" y="${n(mY + 0.15)}" width="${n(S.bite.w)}" height="${n(S.bite.h)}" rx="${n(S.bite.h * 0.4)}" fill="#f3ede6" stroke="${lipCol()}" stroke-width="0.25"/>`;   // the upper-teeth edge on the lower lip
  else if (S.lipBite) s += `<path d="M${n(mx - 1.6)},${n(mY + 0.8)} Q${n(mx)},${n(mY + 2)} ${n(mx + 1.6)},${n(mY + 0.8)}" fill="none" stroke="#f3ede6" stroke-width="0.7"/>`;
  s += (C.faceExtra ? C.faceExtra({ ...ctxo, ex, eyeY, mY, noseY, xL, xR, wL, wR, bY: brY }) : "");
  s += (C.hairFront ? C.hairFront({ ...ctxo, ex, eyeY, brY, mY, noseY, xL, xR, wL, wR }) : "");
  return s;
}

// ---------------------------------------------------------------- arms: cm tube sleeve + cuff + hand (attachedArm look "simple", clipped at the wrist)
const U = 20;   // attachedArm works in units of 1/20 cm so its hand clamp (arm length / 300) never bites
const HPOSE = { rest: "grip", H1: "grip", H2: "grip", H3: "grip", H4: "palm", H6: "pinch", H7: "point", Hc: "grip", Hw: "grip", open: "open", grip: "grip", palm: "palm", point: "point", pinch: "pinch", hold: "hold" };
function ik(Sx, T, a, b, pole) {
  let dx = T[0] - Sx[0], dy = T[1] - Sx[1], d = Math.hypot(dx, dy); const reach = (a + b) * 0.998;
  if (d > reach) { dx *= reach / d; dy *= reach / d; d = reach; }
  d = Math.max(d, Math.abs(a - b) + 0.05);
  const x = (d * d + a * a - b * b) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x)), l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, px = -uy, py = ux, sg = px * pole[0] + py * pole[1] >= 0 ? 1 : -1;
  return { E: [Sx[0] + ux * x + px * h * sg, Sx[1] + uy * x + py * h * sg], W: [Sx[0] + ux * d, Sx[1] + uy * d] };
}
function handSvg(E, W, o) {
  const dx = W[0] - E[0], dy = W[1] - E[1], ang = Math.atan2(dx, -dy) * 180 / Math.PI, pose = HPOSE[o.pose] ?? "grip", sc = o.w * U / 190, cut = 24 * sc;
  const keep = globalThis.__ARMLOG; globalThis.__ARMLOG = null;
  const ar = attachedArm({ root: { x: E[0] * U, y: E[1] * U }, hand: { x: W[0] * U, y: W[1] * U }, scale: sc, sleeve: o.sleeve, skin: o.skin, pose, bar: o.bar ? { d: o.bar.d * U, fill: o.bar.fill } : undefined, look: "simple" });
  globalThis.__ARMLOG = keep;
  const cid = uid("hc");
  return `<g transform="scale(${1 / U})"><clipPath id="${cid}"><rect transform="translate(${n(W[0] * U)},${n(W[1] * U)}) rotate(${n(ang)})" x="-500" y="-800" width="1000" height="${n(800 + cut)}"/></clipPath><g clip-path="url(#${cid})">${ar}</g></g>`;
}
// MISSING API 8: fistOpen 0..1 = the chain fist opening, continuously, in the same simple hand look (palm + four joined lobes + thumb), same silhouette as the closed grip at 0.
//   0 closed | 0..0.4 the fingers + thumb lift 1.5 cm off the chain | 0.4..0.6 the index straightens (0.6 = straight) | 0.6..1 the other fingers + thumb open (the index stays out).
//   The chain stays across the palm (3 links, fading in over 0..0.15 so a closed fist hides it). Drawn only for hands in pose H2 without a prop bar.
const FIST_G = [20, 28, 24, 14], FIST_O = [130, 112, 106, 88];
function fistHandSvg(E, W, o) {
  const dx = W[0] - E[0], dy = W[1] - E[1], ang = Math.atan2(dx, -dy) / D, sc = o.w / 190, f = clamp(o.open), t1 = clamp(f / 0.4), ix = clamp((f - 0.4) / 0.2), op = clamp((f - 0.6) / 0.4), L0 = 1.5 / sc, FW = 46;
  const lens = FIST_G.map((g, i) => { let L = g + t1 * L0; if (i === 0) L = lerp(L, 158, ix); return lerp(L, FIST_O[i], op); }), fan = [-8, -2, 3, 9].map((v, i) => v * op + [-3, -1, 1, 3][i] * t1);
  const ut = t1 * 0.25 + ix * 0.15 + op * 0.6, A = [-74, -34, -106, -116, -52, -120, -6, -114], B = [-62, -36, -122, -58, -161.6, -130.8, -161.6, -130.8], q = A.map((v, i) => n(lerp(v, B[i], ut)));
  const thumb = [`M${q[0]},${q[1]} Q${q[2]},${q[3]} ${q[4]},${q[5]} L${q[6]},${q[7]}`, lerp(42, 46, ut)], palm = `M-88,6 Q-102,-80 -89,-170 L89,-170 Q104,-80 86,6 Q0,34 -88,6 Z`;
  const fing = [-66, -22, 22, 66].map((fx, i) => [`M${fx},-160 L${n(fx + fan[i])},${n(-170 - lens[i])}`, FW]);
  const ink = ([d, w]) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(w + 6)}" stroke-linecap="round" stroke-linejoin="round"/>`, fillP = ([d, w]) => `<path d="${d}" fill="none" stroke="${o.skin}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  let g = `<g transform="translate(${n(W[0])},${n(W[1])}) rotate(${n(ang)})"><g transform="scale(${n(sc)})">` + `<path d="${palm}" fill="${INK}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + fing.map(ink).join("") + ink(thumb) + `<path d="${palm}" fill="${o.skin}"/>` + fing.map(fillP).join("");
  g += `<path d="M-30,-164 Q24,-150 80,-166" fill="none" stroke="${o.skinS}" stroke-width="4" stroke-linecap="round" opacity="${n(0.55 * (1 - op))}"/><path d="M-56,-30 Q-4,-6 48,-28" fill="none" stroke="${o.skinS}" stroke-width="3" stroke-linecap="round" opacity="${n(0.6 * op)}"/></g>`;
  if (o.chain !== false && f > 0) g += `<g opacity="${n(clamp(f / 0.15))}">${ironRun([-10.7, -88 * sc], [10.7, -88 * sc], { seed: 61 })}</g>`;
  return g + `<g transform="scale(${n(sc)})">${ink(thumb)}${fillP(thumb)}</g></g>`;
}
// where a 'hold' fist's bar centre lands: 120 hand units beyond the wrist along the forearm
const FISTC = 0.45;   // the fist centre sits 0.45 hand widths beyond the wrist
const holdOff = (w) => 120 * (w * U / 190) / U;
// one whole arm in the upper-body frame.  Returns { svg, E, W, tipPt } ; o: sh (shoulder pt), to (target wrist or grip pt), ua fa, wU wF half-widths, sleeve [f,s], skin [f,s], pose, w (hand width), pole, bar, key, owner, headH headW k midX, cuffCol, holding
function arm(o) {
  let T = o.to, hold = !!(o.pose === "H2" && o.bar) || o.pose === "hold", r;
  if (hold || o.centre) { r = ik(o.sh, T, o.ua, o.fa, o.pole); for (let i = 0; i < 4; i++) { const dx = r.W[0] - r.E[0], dy = r.W[1] - r.E[1], l = Math.hypot(dx, dy) || 1, off = hold ? holdOff(o.w) : FISTC * o.w; r = ik(o.sh, [T[0] - dx / l * off, T[1] - dy / l * off], o.ua, o.fa, o.pole); } }   // centre: the target is the FIST centre, not the wrist
  else r = ik(o.sh, T, o.ua, o.fa, o.pole);
  const { E, W } = r, sl = o.sleeve, sk = o.skin, wu = o.wU, wf = o.wF, wr = o.wW ?? wf * 0.8;
  // ONE tapering outline from the shoulder curve to the cuff (Fable 11): its top end melts into the torso (no ink there, no ball), no elbow disc, 2 crease lines on the bend
  const ax = E[0] - o.sh[0], ay = E[1] - o.sh[1], la = Math.hypot(ax, ay) || 1, s0 = [o.sh[0] + ax / la * wu * 0.45, o.sh[1] + ay / la * wu * 0.45];
  const Tb = tube([s0, E, W], [wu, wf, wr], o.key, [1, 1]);
  let s = o.fur ? furShape(Tb.poly, sl[0], sl[1], Tb.shade, o.furSeed ?? 3) : shp(Tb.d, sl[0], { shade: Tb.shade, shadeCol: sl[1], strokeD: Tb.dStroke, sliver: sliverOf(Tb, 0.04, 0.5, sl[0]) });
  s += bendCrease(s0, E, W, wf, mix(sl[1], INK, 0.55));
  // cuff band at the wrist
  const dx = W[0] - E[0], dy = W[1] - E[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux, cw = wr + 0.5, c0 = [W[0] - ux * 2.6, W[1] - uy * 2.6];
  if (o.cuff !== false) s += `<path d="M${n(c0[0] + nx * cw)},${n(c0[1] + ny * cw)} L${n(W[0] + nx * cw)},${n(W[1] + ny * cw)} L${n(W[0] - nx * cw)},${n(W[1] - ny * cw)} L${n(c0[0] - nx * cw)},${n(c0[1] - ny * cw)} Z" fill="${o.cuffCol ?? mix(sl[0], "#ffffff", 0.18)}" stroke="${INK}" stroke-width="${IW}" stroke-linejoin="round"/>`;
  s += o.fistOpen > 0 && (o.pose === "H2" || o.pose === "Hc" || o.pose === "Hw") && !hold ? fistHandSvg(E, W, { open: o.fistOpen, w: o.w, skin: sk[0], skinS: sk[1], chain: o.fistChain }) : handSvg(E, W, { pose: hold ? "hold" : o.pose, w: o.w, skin: sk[0], sleeve: sl[0], bar: o.bar });
  const u = [ux, uy], tip = [W[0] + ux * o.w * 1.15, W[1] + uy * o.w * 1.15];
  const e = logArm({ owner: o.owner, shoulder: [o.sh[0], o.sh[1]], elbow: [E[0], E[1]], wrist: [W[0], W[1]], k: o.k, headH: o.headH, headW: o.headW, handLen: o.w * 1.4, sleeveW: 2 * wu, cuff: [W[0], W[1]], glove: [W[0], W[1]], midX: o.midX, side: o.side, holding: !!(o.holding || o.bar), fore: 1 });
  if (e && o.under) e.under = true;
  return { svg: s, E, W, tip, u };
}

// ---------------------------------------------------------------- fur: the outline of a suit in ROUND tufts (bumps 5-7 wide, 2 deep), Fable 15
function scallop(poly, bw = 6, depth = 2, seed = 1) {
  let ar = 0; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; ar += a[0] * b[1] - b[0] * a[1]; }
  const sweep = ar > 0 ? 1 : 0, P = [...poly, poly[0]], cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const tot = cum[cum.length - 1], cnt = Math.max(3, Math.round(tot / bw)), at = (d) => { let j = 1; while (j < cum.length - 1 && cum[j] < d) j++; const u = (d - cum[j - 1]) / Math.max(1e-6, cum[j] - cum[j - 1]); return [lerp(P[j - 1][0], P[j][0], u), lerp(P[j - 1][1], P[j][1], u)]; };
  let d = "", prev = at(0); d += `M${n(prev[0])},${n(prev[1])}`;
  for (let i = 1; i <= cnt; i++) { const q = i === cnt ? at(0) : at(tot * i / cnt), c = Math.hypot(q[0] - prev[0], q[1] - prev[1]), dp = depth * (0.85 + 0.3 * hash(seed + i * 1.7)), r = (c * c / 4 + dp * dp) / (2 * dp); d += ` A${n(r)},${n(r)} 0 0 ${sweep} ${n(q[0])},${n(q[1])}`; prev = q; }
  return d + " Z";
}
function furShape(poly, fill, shadeFill, shadeD, seed = 1, o = {}) {
  const d = scallop(poly, o.bw ?? 6, 2, seed), id = uid("fs");
  return `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>` + (shadeD ? `<clipPath id="${id}"><path d="${d}"/></clipPath><path clip-path="url(#${id})" d="${shadeD}" fill="${shadeFill}"/>` : "");
}
// 12-16 scattered tuft arcs inside a fur body (not a grid of scales)
function furTufts(clipD, bb, col2, cnt = 14, seed = 5) {
  const id = uid("ft"); let g = `<clipPath id="${id}"><path d="${clipD}"/></clipPath><g clip-path="url(#${id})" fill="none" stroke="${col2}" stroke-width="0.5" stroke-linecap="round">`;
  for (let i = 0; i < cnt; i++) { const x = lerp(bb[0] + 2, bb[2] - 2, hash(seed + i * 2.3)), y = lerp(bb[1] + 3, bb[3] - 3, hash(seed + i * 4.1 + 0.5)), r = 1.4 + 1.2 * hash(seed + i * 7.7), a = (hash(seed + i * 9.1) - 0.5) * 50; g += `<path transform="rotate(${n(a)} ${n(x)} ${n(y)})" d="M${n(x - r)},${n(y)} a${n(r)},${n(r)} 0 0 0 ${n(2 * r)},0 M${n(x - r * 0.6)},${n(y + r * 0.9)} a${n(r * 0.6)},${n(r * 0.6)} 0 0 0 ${n(r * 1.2)},0"/>`; }
  return g + "</g>";
}

// ---------------------------------------------------------------- steel chain + ring (links 4 x 2.6, ring 9 across)
const STEEL = ["#cfd6e4", "#8f9bb4"];
function ringSvg(x, y, rot = 0) {
  return `<g transform="translate(${n(x)},${n(y)}) rotate(${n(rot)})"><circle r="4.5" fill="none" stroke="${INK}" stroke-width="2.4"/><circle r="4.5" fill="none" stroke="${STEEL[0]}" stroke-width="1.4"/><path d="M-3.2,3.2 A4.5,4.5 0 0 0 3.2,3.2" fill="none" stroke="${STEEL[1]}" stroke-width="0.7"/><path d="M-3.4,-2.6 A4.4,4.4 0 0 1 -0.5,-4.4" fill="none" stroke="#fff" stroke-width="0.5" opacity="0.8"/></g>`;
}
function linkSvg(x, y, a, flat) {
  return `<g transform="translate(${n(x)},${n(y)}) rotate(${n(a)})"><rect x="-2" y="${flat ? -1.3 : -0.7}" width="4" height="${flat ? 2.6 : 1.4}" rx="${flat ? 1.3 : 0.7}" fill="${STEEL[0]}" stroke="${INK}" stroke-width="0.6"/>${flat ? `<rect x="-0.9" y="-0.45" width="1.8" height="0.9" rx="0.45" fill="${INK}" opacity="0.6"/>` : `<path d="M-1.4,0 H1.4" stroke="${STEEL[1]}" stroke-width="0.4"/>`}</g>`;
}
// a chain hanging between two points in CM (catenary-ish), ring: 1 = ring at the b end, 2 = ring at the a end, 3 = both, 0 = none
export function chainCm(ax, ay, bx, by, sag = 8, ring = 1) {
  const N = 60, pts = [], c = (u) => 4 * u * (1 - u); for (let i = 0; i <= N; i++) { const u = i / N; pts.push([lerp(ax, bx, u), lerp(ay, by, u) + sag * c(u)]); }
  const cum = [0]; for (let i = 1; i <= N; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = cum[N], ringL = ring & 1 ? 4.5 : 0, pitch = 3.2; let s = "", j = 1, i = 0;
  for (let d = ring & 2 ? 4.5 : 0; d <= tot - ringL; d += pitch, i++) { while (j < N && cum[j] < d) j++; const u = (d - cum[j - 1]) / Math.max(1e-6, cum[j] - cum[j - 1]), x = lerp(pts[j - 1][0], pts[j][0], u), y = lerp(pts[j - 1][1], pts[j][1], u), a = Math.atan2(pts[j][1] - pts[j - 1][1], pts[j][0] - pts[j - 1][0]) / D; s += linkSvg(x, y, a, i % 2 === 0); }
  const last = pts[N], pre = pts[N - 3], a1 = Math.atan2(last[1] - pre[1], last[0] - pre[0]) / D;
  if (ring & 1) s += ringSvg(last[0] - Math.cos(a1 * D) * 4.5, last[1] - Math.sin(a1 * D) * 4.5);
  if (ring & 2) { const f = pts[0], q = pts[3], a0 = Math.atan2(q[1] - f[1], q[0] - f[0]); s += ringSvg(f[0] + Math.cos(a0) * 4.5, f[1] + Math.sin(a0) * 4.5); }
  return s;
}
// the same in px: chainBetween(ax, ay, bx, by, k, { sag (cm, default 8), ring: 0 | 1 | 2 | 3 })
export function chainBetween(ax, ay, bx, by, k = 8, o = {}) { return `<g transform="scale(${k})">${chainCm(ax / k, ay / k, bx / k, by / k, o.sag ?? 8, o.ring ?? 1)}</g>`; }

// ---------------------------------------------------------------- STAND-IN for the creature's chain (the creature lib is rebuilt in parallel; the board swaps in the real one at the grip anchors)
// links 11 x 7, iron 2 thick, drawn in turn face-on (an oval with its hole) and edge-on (a bar); ink 0.5 on the OUTER edge only; end ring 16 across; `#d47a2c` / `#9a4c22`, highlight `#f0a44e`, rust `#6e3018`
const IRON = ["#d47a2c", "#9a4c22"], LINK_PITCH = 7;
const rrect = (x, y, w, h, r) => `M${n(x + r)},${n(y)} H${n(x + w - r)} A${n(r)},${n(r)} 0 0 1 ${n(x + w)},${n(y + r)} V${n(y + h - r)} A${n(r)},${n(r)} 0 0 1 ${n(x + w - r)},${n(y + h)} H${n(x + r)} A${n(r)},${n(r)} 0 0 1 ${n(x)},${n(y + h - r)} V${n(y + r)} A${n(r)},${n(r)} 0 0 1 ${n(x + r)},${n(y)} Z`;
function ironLink(x, y, ang, flat, seed = 1) {
  let g = `<g transform="translate(${n(x)},${n(y)}) rotate(${n(ang)})">`;
  if (flat) g += `<path d="${rrect(-5.5, -3.5, 11, 7, 3.5)} ${rrect(-3.5, -1.5, 7, 3, 1.5)}" fill="${IRON[0]}" fill-rule="evenodd"/><path d="${rrect(-5.5, -3.5, 11, 7, 3.5)}" fill="none" stroke="${INK}" stroke-width="0.5"/><path d="M-3.2,2.6 H3.2" stroke="${IRON[1]}" stroke-width="0.8" stroke-linecap="round"/><path d="M-3.4,-2.6 H1.6" stroke="#f0a44e" stroke-width="0.5" stroke-linecap="round"/>` + (hash(seed) > 0.4 ? dot(-4 + hash(seed + 2) * 8, (hash(seed + 4) - 0.5) * 5, 0.35, "#6e3018") : "");
  else g += `<path d="${rrect(-5.5, -1, 11, 2, 1)}" fill="${IRON[1]}" stroke="${INK}" stroke-width="0.5"/><path d="M-4.6,-0.4 H3.6" stroke="#f0a44e" stroke-width="0.4" stroke-linecap="round"/>`;
  return g + `</g>`;
}
function ironRing(x, y, rot = 0) { return `<g transform="translate(${n(x)},${n(y)}) rotate(${n(rot)})"><circle r="7" fill="none" stroke="${INK}" stroke-width="3"/><circle r="7" fill="none" stroke="${IRON[0]}" stroke-width="2"/><path d="M-5,4.8 A7,7 0 0 0 5,4.8" fill="none" stroke="${IRON[1]}" stroke-width="0.8"/><path d="M-5.6,-4 A7,7 0 0 1 -1.6,-6.8" fill="none" stroke="#f0a44e" stroke-width="0.6"/></g>`; }
// a straight run of links from a to b (cm), alternating face-on / edge-on at the 7 pitch; ring: "a" | "b" | "ab" puts a 16 ring at that end
function ironRun(a, b, o = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, ang = Math.atan2(dy, dx) / D, ring = o.ring ?? "";
  let g = "", d0 = ring.includes("a") ? 14 : 3.5, d1 = len - (ring.includes("b") ? 14 : 0), i = 0;
  for (let d = d0; d <= d1 + 0.01; d += LINK_PITCH, i++) g += ironLink(a[0] + ux * d, a[1] + uy * d, ang, (i + (o.phase ?? 0)) % 2 === 0, (o.seed ?? 1) + i);
  if (ring.includes("b")) g += ironRing(b[0] - ux * 8, b[1] - uy * 8, ang);
  if (ring.includes("a")) g += ironRing(a[0] + ux * 8, a[1] + uy * 8, ang);
  return g;
}
export const standInChain = (a, b, k = 8, o = {}) => `<g transform="scale(${k})">${ironRun([a[0] / k, a[1] / k], [b[0] / k, b[1] / k], o)}</g>`;   // px version for a board (the stand-in; swap for the creature lib's chain)

// ---------------------------------------------------------------- the generic figure
const VIEWS = { front: 0, "3q": 40, side: 90, back: 180 };
// MISSING API 7: the walk cycle. walkFoot(ph, s, lift, back) = one foot relative to the hips along the facing direction (cm) + its lift (cm): swing (half the cycle: back -> front, smoothed, lifted) then stance (front -> back at constant speed,
// so a board that moves the body at stride / (half cycle) keeps the planted foot still). ph = the foot's own cycle phase 0..1 (two steps per cycle); back mirrors x (walking backward).
const smooth01 = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u));
export function walkFoot(ph, s, lift, back = 0) {
  const u = ((ph % 1) + 1) % 1; let x, l = 0;
  if (u < 0.5) { const v = u / 0.5; x = -s / 2 + s * smooth01(v); l = lift * Math.sin(Math.PI * v); } else x = s / 2 - s * (u - 0.5) / 0.5;
  return { x: back ? -x : x, lift: l };
}
function figure(C, st = {}, t = 0) {
  const pose = st.pose ?? "stand", base = C.poses?.[pose] ? C.poses[pose](st, t, C) : {}, S = { ...C.defaults, ...base, ...st };
  const k = S.k ?? 8, flip = S.flip ?? 1, X0 = S.x ?? 0, Y0 = S.y ?? 0;
  OW = IW = n(Math.max(0.5, C.h * 0.005));   // ONE line weight for head and body: 3 px on a 600 px figure
  LC = { ...lightCtx(S.light ?? "warm", S.rimSide ?? 1), flip };
  const key = S.key ?? -1, vw = S.view ?? "front", yawDeg = typeof vw === "number" ? vw : VIEWS[vw] ?? 0, yaw = yawDeg * D, cl = Math.cos(yaw), sn = Math.sin(yaw), ay = Math.abs(yawDeg);
  const kind = ay <= 20 ? "front" : ay <= 65 ? "3q" : ay <= 115 ? "side" : "back", facing = yawDeg < 0 ? -1 : 1;
  const nearSg = sn === 0 ? 0 : sn > 0 ? -1 : 1;
  TQ = { on: (ay > 20 && ay <= 65) || (ay > 115 && ay < 160), kN: 1.176, kF: 0.824, nearLeft: nearSg * cl < 0 };
  // standing (Fable 11): weight on one leg, hips shifted, free knee bent 8 deg, shoulders tilted 3 deg the other way, head turned 15-30 deg
  const relax = pose === "stand" && S.relax !== 0 && !C.noRelax && !S.walk, wt = relax ? (S.weight ?? C.wt ?? 1) : 0, shiftX = wt * (S.shift ?? C.shift ?? 0);
  const ht = S.headTurn ?? (relax ? C.ht ?? 0 : 0);
  const fx = kind === "front" || kind === "3q" ? clamp(sn + Math.sin(ht * D) * (kind === "front" ? 1 : 0.8), -1, 1) : 0;
  const V = { kind, fx, facing, key, yaw: yawDeg };
  if (S.bed) return bedFigure(C, S, t, V, k);
  const hip = C.hip, per = S.breathT ?? C.breathT ?? 3.2, br = (S.breathe ?? 1) * (C.breathAmp ?? 0.6) * (S.hold ? 0 : Math.sin(2 * Math.PI * t / per)), wsc = Math.max(0.52, Math.abs(cl));
  let stance = S.stance ?? "stand"; if (stance === "sit") stance = "seat";
  if (S.walk && stance === "stand") stance = "walk";
  const ankle = C.ankle ?? 8, hx = C.hipX, ry = C.ry, rx = C.rx, L1 = hip * 0.5, L2 = hip * 0.5 - ankle, sgn = sn >= 0 ? 1 : -1;
  let pelvisY = -hip, yk = null, WK = null;
  if (stance === "walk") {   // walk: { phase (default t / (2 * step time): 0.55 s per step, Resi 0.45), stride cm per step (hip * 0.34), lift cm (hip * 0.07), back 0|1 }
    const W = S.walk === true ? {} : S.walk, sT = C.id === "resi" ? 0.45 : 0.55, phs = W.phase ?? t / (2 * sT), str = W.stride ?? hip * 0.34, lft = W.lift ?? hip * 0.07, bk = W.back ? 1 : 0, R = L1 + Math.max(L2, 1);
    const foot = (sg) => walkFoot(phs + (sg > 0 ? 0 : 0.5), str, lft, bk), fs = [foot(1), foot(-1)];
    // body bob 1.5 cm (lowest at double support, ph 0 / 0.5), lowered further only when a long stride would pull a planted foot off the ground
    const reachH = Math.min(...fs.map((f) => ankle + f.lift + Math.sqrt(Math.max(1, R * R - f.x * f.x)))) * 0.999, want = hip - 1.5 * 0.5 * (1 + Math.cos(4 * Math.PI * phs));
    pelvisY = -Math.min(want, reachH); WK = { foot, str, phs, bk };
  }
  if (stance === "kneel1") pelvisY = -(hip * 0.5 + 6);
  else if (stance === "seat") pelvisY = -(S.seatH ?? C.seatH ?? hip * 0.35);
  else if (stance === "seatKnees") pelvisY = -(S.seatH ?? 7);
  else if (stance === "bench") pelvisY = -((S.benchH ?? 40) + 3 + L1 * 0.94);
  else if (stance === "kneelR") pelvisY = -(L1 * 0.97 + 3.5);
  else if (stance === "lunge") pelvisY = -hip * 0.86;
  else if (stance === "yank") {   // 3 Dec (held moment fix b): both feet planted FORWARD, knees bent kneeBend (35) deg, hips low; feet staggered +-4
    const dk = Math.sqrt(L1 * L1 + L2 * L2 - 2 * L1 * L2 * Math.cos((180 - (S.kneeBend ?? 35)) * D)), fw = (S.feetFwd ?? 0.45) * dk;
    yk = { a: fw + 4, b: -(fw - 4) }; pelvisY = -(ankle + Math.sqrt(Math.max(1, dk * dk - fw * fw)));
  }
  const dy = pelvisY + hip, lean = (S.lean ?? 0) * facing + 3 * wt, pivot = [0, -hip];
  const upperTf = `translate(${n(shiftX)},${n(dy)}) rotate(${n(lean)} 0 ${n(-hip)})`;
  const toPx = (p) => { const a = lean * D, dx = p[0] - pivot[0], dyy = p[1] - pivot[1], x = pivot[0] + dx * Math.cos(a) - dyy * Math.sin(a) + shiftX, y = pivot[1] + dx * Math.sin(a) + dyy * Math.cos(a) + dy; return [X0 + flip * k * x, Y0 + k * y]; };
  const toFrame = (pf) => { const a = -lean * D, dx = pf[0] - shiftX - pivot[0], dyy = pf[1] - dy - pivot[1]; return [pivot[0] + dx * Math.cos(a) - dyy * Math.sin(a), pivot[1] + dx * Math.sin(a) + dyy * Math.cos(a)]; };
  const [skF, skS] = col("skin");
  const shY = -(C.collar - (C.shDrop ?? 4.5)) - br * 0.3, hy = -(C.h - 1.05 * ry) - br * 0.3 + (S.headNod ?? 0) * 0.08 + (S.headDy ?? 0), hxx = (kind === "front" ? Math.sin(ht * D) * 0.9 : 0) + (S.headDx ?? 0);
  // legs ------------------------------------------------------------------
  const legs = [-1, 1].map((sg) => {
    const near = nearSg === sg, strd = (S.stride ?? 0) * (nearSg ? (near ? 1 : -1) : 0) * facing * Math.abs(sn), lx = sg * hx * cl + strd * 0.0, fwd = (S.kneeFwd ?? C.kneeFwd ?? 0) * facing * Math.abs(sn);
    let hp = [lx + shiftX, pelvisY], kn, an, mode = null, lead = false;
    const ikK = (h, a, pole) => ik(h, a, L1, Math.max(L2, 1), pole).E;
    if (stance === "kneel1" && sg === (S.kneelSide ?? 1)) { kn = [lx, -3]; an = [lx + 0.5, -2.5]; hp = [lx, pelvisY]; }
    else if (stance === "kneel1") { kn = [lx * 1.1 + fwd, pelvisY + 12]; an = [lx * 1.15, -ankle]; hp = [lx, pelvisY]; }
    else if (stance === "lunge") { lead = sg === (S.leadSide ?? -1); hp = [lx, pelvisY]; an = [lx + (lead ? 40 : -20) * sn, -ankle]; kn = ikK(hp, an, [sgn, 0]); }
    else if (stance === "seat") { hp = [lx, pelvisY]; const ky = pelvisY - 1.5, drop = -ky - ankle, f2 = Math.sqrt(Math.max(0, L2 * L2 - drop * drop)); kn = [lx + L1 * sn, ky]; an = [lx + (L1 + f2) * sn, -ankle]; mode = "seat"; }
    else if (stance === "seatKnees") { hp = [lx, pelvisY]; an = [lx + (S.footFwd ?? 26) * sn, -ankle]; kn = ikK(hp, an, [sgn, -1]); mode = "seat"; }
    else if (stance === "bench") { const bh = S.benchH ?? 40; hp = [lx, pelvisY]; kn = [lx, -(bh + 3)]; an = [lx - (L2 + 2) * sn, -(bh + 3.5)]; mode = "sole"; }
    else if (stance === "kneelR") { hp = [lx, pelvisY]; if (sg === (S.kneelSide ?? -1)) { kn = [lx + 3 * sn, -3.5]; an = [lx - (L2 + 4) * sn, -4.5]; mode = "lying"; } else { an = [lx + 27 * sn, -ankle]; kn = ikK(hp, an, [sgn, -0.8]); } }
    else if (stance === "yank") { hp = [lx, pelvisY]; const front = sg === (S.frontSide ?? -1); an = [lx + (front ? yk.a : -yk.b) * sn, -ankle]; kn = ikK(hp, an, [sgn, 0]); }
    else if (stance === "walk") { const f = WK.foot(sg), fxs = f.x * facing * Math.abs(sn), fyd = f.x * 0.1 * cl * (1 - Math.abs(sn)); hp = [lx, pelvisY]; an = [lx + fxs, -ankle - f.lift + fyd]; kn = ikK(hp, an, [Math.abs(sn) > 0.35 ? sgn : sg, 0]); }
    else if (wt) { const standing = sg === wt; kn = [lx * 1.02 + shiftX * 0.45 + fwd + (standing ? 0 : sg * 0.9), -hip * 0.5 + (standing ? 0 : 0.5)]; an = [lx + strd, -ankle]; }
    else { kn = [lx * 1.02 + fwd + strd * 0.5, -hip * 0.5]; an = [lx + strd, -ankle]; }
    if (stance === "stand" && !wt) an = [lx + strd, -ankle];
    return { sg, hp, kn, an, near, lead, mode };
  });
  const px2cm = (q) => [(q[0] - X0) / (flip * k), (q[1] - Y0) / k];
  const ctx = { px2cm, S, t, C, k, key, kind, cl, sn, facing, fx, wsc, br, shY, hip, V, toPx, toFrame, skF, skS, nearSg, dy, pelvisY, ankle, ry, rx, legs, hc: [hxx, hy], stance, upperTf, shiftX, lean, L1, L2 };
  const farFirst = [...legs].sort((a, b) => (a.near ? 1 : 0) - (b.near ? 1 : 0));
  let svg = S.shadow === 0 ? "" : `<ellipse cx="0" cy="0.4" rx="${n(C.shW * 0.7 * wsc + 4)}" ry="2" fill="#0a0614" opacity="0.28"/>`;
  if (stance === "seat" || stance === "kneelR" || stance === "seatKnees") for (const l of legs) svg += `<ellipse cx="${n(l.an[0] + 1)}" cy="0.5" rx="6.4" ry="1.5" fill="#0a0614" opacity="0.42"/>`;   // contact shadow under each foot
  if (C.behind) svg += `<g transform="${upperTf}">${C.behind(ctx)}</g>`;
  svg += C.legsHidden && C.legsHidden(ctx) ? "" : farFirst.map((l) => (C.legSvg ? C.legSvg(ctx, l) : "")).join("");
  if (C.preBody) svg += C.preBody(ctx);
  // upper body ---------------------------------------------------------------
  const armOf = (sg) => {
    const sp = (sg > 0 ? S.armL : S.armR) ?? {}, ks = kS(Math.sign(sg * cl) || sg), shx = sg * cl * (C.shW / 2 - (C.shIn ?? 2.4)) * ks, sh = [shx, shY];
    const relaxAng = relax ? (sg === wt ? 3 : 13) : 4;   // standing: the two arms differ by 10 deg
    let to;
    if (sp.toW) to = toFrame([sp.toW[0] * cl + (sp.toW[2] ?? 0) * sn, sp.toW[1]]);
    else if (sp.to) to = [sp.to[0] * cl + (sp.to[2] ?? 0) * sn, sp.to[1]];
    else to = [shx + sg * Math.sin(relaxAng * D) * (C.ua + C.fa) * 0.97 + ((sp.dz ?? 0) + (WK ? (C.ua + C.fa) * 0.97 * Math.sin(10 * D) * (-WK.foot(sg).x / (WK.str / 2 || 1)) : 0)) * sn, shY + (C.ua + C.fa) * 0.97 * Math.cos(relaxAng * D)];   // walk: the arm swings 10 deg against the same-side leg
    const pole = sp.pole ?? [sg * cl * 0.3 - sn * 0.5, 1], near = nearSg === sg, behind = sp.behind ?? (kind !== "front" && !near);
    const a = arm({ sh, to, ua: C.ua, fa: C.fa, wU: C.armW[0], wF: C.armW[1], wW: C.armW[2], sleeve: C.sleeve(ctx, sg), skin: C.handSkin ? C.handSkin(ctx) : [skF, skS], pose: sp.pose ?? "H1", w: C.hw, pole, bar: sp.bar, key, owner: `${C.id}.${sg > 0 ? "L" : "R"}`, headH: 2.05 * ry, headW: 2 * rx, k, midX: 0, side: kind === "side", holding: sp.holding, under: behind, cuffCol: C.cuffCol?.(ctx), cuff: C.cuff, centre: sp.centre, fistOpen: sp.fistOpen ?? S.fistOpen ?? 0, fistChain: !(sp.pose === "Hc") && !(C.id === "resi" && sg === -1 && (S.wrap ?? 0) > 1), fur: C.fur, furSeed: sg > 0 ? 3 : 8 });
    if (C.armOver) a.svg += C.armOver(ctx, sg, a, sp);
    return { ...a, sg, behind, spec: sp };
  };
  const A = { L: armOf(1), R: armOf(-1) }; ctx.A = A;
  const [hxP, hyP] = [hxx, hy], rot = S.headTilt ?? 0, hdr = [A.L, A.R];
  const neck = attachedNeck({ base: { x: S.neckX ?? 0, y: -C.collar - br * 0.3 }, head: { x: hxP, y: hyP }, rot, scale: 1, jaw: ry * (C.chin ?? 1), wTop: C.neckW / 2, wBot: C.neckW / 2 * 1.12, skin: skF, skinS: skS, lw: OW, owner: C.id, headH: 2.05 * ry, headW: 2 * rx, k, view: kind === "side" ? "side" : kind === "back" ? "back" : "front", hidden: !!C.neckHidden });
  const headG = `<g transform="translate(${n(hxP)},${n(hyP)}) rotate(${n(rot)})">${headSvg(C, S, V, t)}</g>`;
  let ub = (C.back ? C.back(ctx) : "") + hdr.filter((a) => a.behind).map((a) => a.svg).join("");
  ub += (C.propsBehind ? C.propsBehind(ctx) : "") + neck + (C.torso ? C.torso(ctx) : "") + (C.mid ? C.mid(ctx) : "") + hdr.filter((a) => !a.behind).map((a) => a.svg).join("");
  ub += (C.over ? C.over(ctx) : "") + headG + (C.top ? C.top(ctx) : "");
  svg += `<g transform="${upperTf}">${ub}</g>` + (C.post ? C.post(ctx, toPx) : "");
  const tr = (S.tremble ?? 0) * 0.5 * Math.sin(2 * Math.PI * 3 * t);
  const anchors = { head: toPx([hxx, hy]), mouth: toPx([hxx + (fx * rx * 0.42), hy + ry * 0.58]), eyeL: toPx([hxx - 4.3, hy - 1.5]), eyeR: toPx([hxx + 4.3, hy - 1.5]), collar: toPx([0, -C.collar]), wrL: toPx(A.L.W), wrR: toPx(A.R.W), handL: toPx(A.L.tip), handR: toPx(A.R.tip), elbL: toPx(A.L.E), elbR: toPx(A.R.E), floorY: Y0, ...(C.anchors ? C.anchors(ctx, toPx) : {}) };
  return { svg: `<g class="kp-${C.id}" transform="translate(${n(X0 + tr * k * flip)},${n(Y0)}) scale(${n(flip * k)},${n(k)})">${svg}</g>`, anchors, S };
}
export const wrap = figure;

// ---------------------------------------------------------------- SLEEPERS (A5, Fable 12): a figure lying in a bed, seen at pillow height in 3/4; origin = the mattress point under the head, y up = negative
// pillow dented, head sunk 30 % and tilted 20 deg (never over 25), neck + collar BEHIND the cover, hem a soft U 0.55 head wide and 0.07 deep, the shoulders lift the cover 7, a mound 8-12 high with a lit and a shade side, stripes bending over it.
// Cover colours: Resi's amber blanket is hers (PEOPLE); Fini's quilt, Mama's duvet and the pillow are SETS colours: a stand-in tint here, the shapes (mound + hem outline, anchors.moundEdge / hemU) are the ones to keep. dir +1 = body to the right of the head.
const MOUND = { resi: { b: 10, len: 110 }, fini: { b: 8, len: 95 }, mama: { b: 11, len: 150 } };
function lyingPlait(pts, th, len, sg) {
  const [f, sh] = col("hairR"), sm = sample(pts, 6); let g = "", tot = 0; const cum = [0]; for (let i = 1; i < sm.length; i++) { tot += Math.hypot(sm[i][0] - sm[i - 1][0], sm[i][1] - sm[i - 1][1]); cum.push(tot); }
  const cnt = 5, segL = Math.min(len, tot) / cnt;
  for (let j = 0; j < cnt; j++) { const d0 = j * segL, d1 = (j + 1) * segL; const at = (d) => { let q = 1; while (q < sm.length - 1 && cum[q] < d) q++; const u = (d - cum[q - 1]) / Math.max(1e-6, cum[q] - cum[q - 1]); return [lerp(sm[q - 1][0], sm[q][0], u), lerp(sm[q - 1][1], sm[q][1], u)]; };
    const a = at(d0), b = at(d1), ang = Math.atan2(b[1] - a[1], b[0] - a[0]) / D; g += `<ellipse cx="${n((a[0] + b[0]) / 2)}" cy="${n((a[1] + b[1]) / 2)}" rx="${n(segL * 0.62)}" ry="${n(th / 2 * (1 - j * 0.06))}" transform="rotate(${n(ang)} ${n((a[0] + b[0]) / 2)} ${n((a[1] + b[1]) / 2)})" fill="${f}" stroke="${INK}" stroke-width="${IW}"/>`; }
  const e = sm[Math.min(sm.length - 1, sm.findIndex((_, i) => cum[i] >= Math.min(len, tot)) < 0 ? sm.length - 1 : sm.findIndex((_, i) => cum[i] >= Math.min(len, tot)))];
  return g + dot(e[0], e[1], 1.5, col("red")[0]) + `<circle cx="${n(e[0])}" cy="${n(e[1])}" r="1.5" fill="none" stroke="${INK}" stroke-width="0.5"/>`;
}
function bedFigure(C, S, t, V, k) {
  const Dd = S.bedDir ?? 1, X0 = S.x ?? 0, Y0 = S.y ?? 0, flip = S.flip ?? 1, ry = C.ry, rx = C.rx, [skF, skS] = col("skin"), key = V.key, per = S.breathT ?? C.breathT ?? 3.2, br = (S.breathe ?? 1) * Math.sin(2 * Math.PI * t / per) * 0.35;
  const hh = 2 * ry, hw = 2 * rx, P = hh * 0.5, tilt = S.bedTilt ?? 20, rot = -Dd * tilt, a = rot * D, mnd = MOUND[C.id] ?? MOUND.resi;
  const X = (x) => Dd * x, hc = [0, -(P - 0.3 * hh + ry)], dn = [-Math.sin(a), Math.cos(a)];   // head sunk 30 %: its lowest 30 % is below the pillow top
  const chin = [hc[0] + dn[0] * ry, hc[1] + dn[1] * ry], nb = [chin[0] + dn[0] * 3.4, chin[1] + dn[1] * 3.4], up = S.bandUp ?? 0;
  const hemC = up ? [hc[0] + dn[0] * ry * 0.3, hc[1] + dn[1] * ry * 0.3] : nb, nbx = hemC[0] * Dd, nby = hemC[1];   // the U: at the neck, or up at the nose bridge when she pulls it up
  const isResi = C.id === "resi", cov = isResi ? col("blanket") : ["#6a5a90", "#54467a"], cst = isResi ? col("stripe")[0] : "#8a7ab0", pil = ["#f0e6d8", "#cdbfb0"];
  let g = "";
  // pillow (behind the head), dented
  const pp = [[-26, 2], [-27.2, -P * 0.45], [-24, -P * 0.98], [-14, -P * 1.04], [0, -P * 0.85], [12, -P * 0.98], [19, -P * 0.95], [21.2, -P * 0.45], [19, 2]].map(([x, y]) => [X(x), y]);
  g += shp(sp(pp, true), pil[0], { shade: ptsD(pp.slice(0, 3).concat([[X(-14), 2]]), true), shadeCol: pil[1] });
  // plaits lying on the pillow (Resi two, Mama one long)
  if (isResi) { g += lyingPlait([[X(-8.5), hc[1] + 4], [X(-14), -P + 1.6], [X(-21), -P + 1.2], [X(-24.5), -P + 3.4]], 4.5, 20, Dd) + lyingPlait([[X(-5), hc[1] + 7.5], [X(-9.5), -P + 3.4], [X(-15), -P + 4], [X(-19), -P + 5]], 4.5, 20, Dd); }
  if (C.id === "mama") g += mamaBun(X(-12.5), -P * 0.98 - 0.4, 5.2);
  // neck, collar (a neck with the cover hem over its lower end), head
  g += attachedNeck({ base: { x: nb[0], y: nb[1] }, head: { x: hc[0], y: hc[1] }, rot, scale: 1, jaw: ry, wTop: C.neckW / 2, wBot: C.neckW / 2 * 1.1, skin: skF, skinS: skS, lw: OW, owner: C.id, headH: 2.05 * ry, headW: 2 * rx, k, view: "front" });
  const V2 = { kind: "3q", fx: 0.35 * Dd, facing: Dd, key, yaw: 0 };
  g += `<g transform="translate(${n(hc[0])},${n(hc[1])}) rotate(${n(rot)})">${headSvg(C, { ...S, headNod: 0, eyeOpen: S.eyeOpen ?? 0, look: S.look ?? 0 }, V2, t)}</g>`;
  // the pillow's near lobe: the head is sunk into it
  const lobe = [[-27.5, 2], [-27.2, -P * 0.45], [-24, -P * 0.98], [-14, -P * 1.04], [-9.5, -P * 0.9], [-6.2, -P + 3.2], [-6, 2]].map(([x, y]) => [X(x), y]);
  g += `<path d="${sp(lobe, true)}" fill="${pil[0]}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
  { const sl = C.sleeve({ S }, 1); g += `<g transform="translate(${n(nb[0])},${n(nb[1])}) rotate(${n(rot)})"><ellipse cx="0" cy="-0.6" rx="${n(C.neckW * 1.15)}" ry="1.9" fill="${sl[0]}" stroke="${INK}" stroke-width="${IW}"/></g>`; }   // the pyjama collar, seen above the hem
  // the cover: hem U (0.55 head wide, 0.07 deep) round the neck, the shoulders lift it 7, a mound 8-12 high
  const b = mnd.b, len = mnd.len, Uw = 0.275 * hw, Ud = 0.07 * hh, ctr = [[nbx - Uw, nby - Ud], [nbx - Uw * 0.5, nby - Ud * 0.25], [nbx, nby], [nbx + Uw * 0.5, nby - Ud * 0.25], [nbx + Uw, nby - Ud], [nbx + Uw + 3, nby - Ud - 3.4], [nbx + Uw + 6.2, -(b + br)], [nbx + 26, -(b - 0.4 + br * 0.6)], [nbx + len * 0.55, -(b * 0.82)], [nbx + len, -(b * 0.28)]];
  const ctrX = ctr.map(([x, y]) => [X(x), y]), bot = 16, edge = sample(ctrX, 8);
  const body = sp(ctrX) + ` L${n(X(nbx + len + 3))},${bot} L${n(X(nbx - Uw - 3.5))},${bot} Q${n(X(nbx - Uw - 3))},${n(nby + 2)} ${n(ctrX[0][0])},${n(ctrX[0][1])} Z`;
  const shadeRightScreen = key < 0, peak = ctrX[6], towardEnd = (Dd > 0) === shadeRightScreen;   // the shade side is the one away from the key
  let shd;
  if (towardEnd) shd = sp(ctrX.slice(6)) + ` L${n(X(nbx + len + 3))},${bot} L${n(peak[0])},${bot} Z`; else shd = sp(ctrX.slice(0, 7)) + ` L${n(peak[0])},${bot} L${n(ctrX[0][0])},${bot} Z`;
  g += shp(body, cov[0], { shade: shd, shadeCol: cov[1] });
  // stripes bend over the mound (3.5 cm = 15-40 px at the shot sizes)
  for (const o of [36, 44]) { const x0 = nbx + o, yc = (x) => { const q = edge.reduce((m, p) => Math.abs(p[0] - X(x)) < Math.abs(m[0] - X(x)) ? p : m); return q[1]; }, y0 = yc(x0);
    g += `<path d="M${n(X(x0 - 1.1))},${n(y0 + 0.2)} Q${n(X(x0 + 3.4))},${n((y0 + bot) / 2)} ${n(X(x0 - 0.2))},${bot} L${n(X(x0 + 2))},${bot} Q${n(X(x0 + 5.6))},${n((y0 + bot) / 2)} ${n(X(x0 + 1.1))},${n(y0 + 0.2)} Z" fill="${cst}"/>`; }
  g += `<path d="${sp(ctrX)}" fill="none" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
  if (S.bedHands || up) for (const sgn of [-1, 1]) { const W = [nbx + sgn * (Uw - 0.8), nby - Ud - 0.4 - (sgn > 0 ? 0 : 0.6)], E = [W[0] + sgn * 7, W[1] + 9], sl = col("pjR"), WX = [X(W[0]), W[1]], EX = [X(E[0]), E[1]];
    g += tubeS([EX, WX], [2.1, 1.8], sl[0], sl[1], key, { caps: [1, 1] }) + handSvg(EX, WX, { pose: "H3", w: 7, skin: skF, sleeve: sl[0] }); }
  const px = (p) => [X0 + flip * k * p[0], Y0 + k * p[1]];
  return { svg: `<g class="kp-${C.id}" transform="translate(${n(X0)},${n(Y0)}) scale(${n(flip * k)},${n(k)})">${g}</g>`, anchors: { head: px(hc), mouth: px([hc[0] - dn[0] * 0 + dn[0] * ry * 0.58, hc[1] + dn[1] * ry * 0.58]), collar: px(nb), quiltEdge: ctrX.map(px), moundEdge: ctrX.map(px), hemU: ctrX.slice(0, 5).map(px), quiltY: Math.max(...ctrX.map(px).map((p) => p[1])), quiltCm: Math.abs(hc[1]), headW: hw * k }, S };
}

// ---------------------------------------------------------------- hair helpers
function capHair(o) {   // a cap over the skull: hl = hairline height above the head centre (cm), fx = turn, part: draw a centre parting
  const { rx, ry, fx, hl, fill, shade, key = -1 } = o, cx = fx * rx * 0.3, kd = key < 0 ? 1 : -1, ex = o.out ?? 0.7, sy = o.side ?? 0.22;
  const d = `M${n(-rx - ex)},${n(sy * ry)} C${n(-rx * 1.14)},${n(-ry * 1.5)} ${n(rx * 1.14)},${n(-ry * 1.5)} ${n(rx + ex)},${n(sy * ry)} L${n(rx * 0.97)},${n(sy * ry + 0.3)} Q${n(rx * 0.84)},${n(-hl)} ${n(cx)},${n(-hl)} Q${n(-rx * 0.84)},${n(-hl)} ${n(-rx * 0.97)},${n(sy * ry + 0.3)} Z`;
  const cid = uid("hc");
  let s = shp(d, fill);
  s += `<clipPath id="${cid}"><path d="${d}"/></clipPath><path clip-path="url(#${cid})" d="M${n(kd * rx * 0.3)},${n(-ry * 1.0)} Q${n(kd * rx * 1.1)},${n(-ry * 0.7)} ${n(kd * rx * 1.0)},${n(sy * ry)} L${n(kd * rx * 0.74)},${n(sy * ry)} Q${n(kd * rx * 0.9)},${n(-ry * 0.6)} ${n(kd * rx * 0.3)},${n(-ry * 0.96)} Z" fill="${shade}"/>`;
  if (o.part) s += line(`M${n(cx)},${n(-hl)} Q${n(cx + 0.6)},${n(-ry * 0.95)} ${n(cx * 1.2)},${n(-ry * 1.02)}`, mix(shade, INK, 0.3), 0.6);
  return s;
}
// the shared plait chain: 4 segments, each lagging 2 frames behind the one above (30 fps), red bobble; start = [x, y] hidden behind the ear, ang = rest angle from straight down (deg, + toward +x)
function plait(start, sg, t, o) {
  const [f, sh] = o.cols ?? col(o.role ?? "hairR"), N = 4, segL = o.len / N, A = (o.swing ?? 0) + 2.5, blow = o.blow ?? 0;
  let x = start[0], y = start[1], s = "", ends = [];
  const base = sg * (o.rest ?? 4) + sg * blow * 25, cs = Math.cos(blow * 25 * D);
  for (let j = 0; j < N; j++) {
    const ang = (base + A * Math.sin(2 * Math.PI * 0.8 * (t - 2 * j / 30) + sg * 1.3) + (o.lag ?? 0)) * D, L = segL * (blow ? cs : 1), x2 = x + Math.sin(ang) * L, y2 = y + Math.cos(ang) * L;
    ends.push([x, y, x2, y2]); x = x2; y = y2;
  }
  ends.forEach(([a, b, c, d], j) => { s += `<ellipse cx="${n((a + c) / 2)}" cy="${n((b + d) / 2)}" rx="${n(o.th / 2 * (1 - j * 0.07))}" ry="${n(segL * 0.62)}" transform="rotate(${n(Math.atan2(d - b, c - a) / D - 90)} ${n((a + c) / 2)} ${n((b + d) / 2)})" fill="${f}" stroke="${INK}" stroke-width="${IW}"/><path d="M${n(a)},${n(b)} L${n(c)},${n(d)}" stroke="${sh}" stroke-width="0.5" opacity="0.7"/>`; });
  if (o.bobble) s += dot(x, y + 0.6, 1.6, col("red")[0]) + `<circle cx="${n(x)}" cy="${n(y + 0.6)}" r="1.6" fill="none" stroke="${INK}" stroke-width="0.5"/>`;
  return s;
}
const freck = (cx, cy, r, seed, cnt, c) => Array.from({ length: cnt }, (_, i) => { const a = hash(seed + i * 3.7) * 6.283, d = Math.sqrt(hash(seed + i * 5.1 + 1)) * r; return dot(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, 0.28, c); }).join("");

// ---------------------------------------------------------------- RESI (9)
const sleeveOf = (role) => (ctx, sg) => col(role);
const PX = (C, v) => +(v * 2 * C.ry / 450).toFixed(3);   // px on a 450 px head -> cm of this head (Fable 13 gives the face numbers in px)
// a sock sole seen from behind / below (the soles to camera on the bench)
const soleSvg = (x, y) => { const [sk] = col("pipe"), [rd] = col("red"); return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="3.2" ry="4.6" fill="${sk}" stroke="${INK}" stroke-width="${IW}"/><path d="M${n(x - 2.6)},${n(y - 3)} Q${n(x)},${n(y - 5.4)} ${n(x + 2.6)},${n(y - 3)} Q${n(x)},${n(y - 3.8)} ${n(x - 2.6)},${n(y - 3)} Z" fill="${rd}"/>`; };
// Resi's hair colours: chestnut (her warm colour) when the lamp lights her (S.lamp) or S.hairWarm, else the night palette (3 Dec: no violet helmet under the lamp)
let HAIRM = false;   // Mama borrows Resi's hair shapes in her own brown
const resiHair = (S) => HAIRM ? col("hairM") : (S.lamp || S.hairWarm) ? [mix(T.hairR[0], CST, 0.12), mix(T.hairR[1], CST, 0.12)] : col("hairR");
const RESI = {
  id: "resi", noseOut: 1.14, h: 132, collar: 103, shW: 28, hip: 62, hipX: 6, ua: 21, fa: 21, hw: 7, armW: [2.6, 2.1, 1.8], rx: 10.5, ry: 12.3, ew: 2.8, eh: 2.5, neckW: 6, ankle: 9, breathAmp: 0.6, breathT: 3.2, hairRole: "hairR", iris: "#3a2a22", winkSide: 0, wt: 1, shift: 2, ht: -18, seatH: 22,
  defaults: { armL: { pose: "H1" }, armR: { pose: "H1" } },
  sleeve: (c) => col("pjR"), cuffCol: () => col("pipe")[0],
  legSvg: (ctx, l) => { const [f, s] = col("pjR"), [sk] = col("pipe"), [rd] = col("red"), sg = l.sg, side = ctx.kind === "side";
    const mid = [(l.hp[0] + l.kn[0]) / 2 + (l.kn[0] - l.hp[0]) * 0.1, (l.hp[1] + l.kn[1]) / 2];
    let g = tubeS([l.hp, mid, l.kn, l.an], [4.25, 3.9, 3.5, 3.0], f, s, ctx.key, { caps: [1, 0], rim: [0.02, 0.62] }) + bendCrease(l.hp, l.kn, l.an, 3.5, mix(s, INK, 0.55), 1);   // trousers 8.5 at the thigh to 6 at the ankle, a knee crease
    if (l.mode === "sole") return g + soleSvg(l.an[0], l.an[1] + 1);
    g += tubeS([[l.an[0], l.an[1] - 0.4], [l.an[0], -2.5]], [2.8, 2.6], sk, mix(sk, "#a394c8", 0.25), ctx.key, { caps: [0, 0] });
    const fxo = side ? ctx.facing * 3 : sg * 0.4, fw = side ? 1 : 0.5, fo = l.mode === "seat" ? ctx.sn * 2 : 0;
    g += `<g transform="translate(${n(l.an[0] + fxo + fo)},0)">${shp(`M-4.2,-3.2 Q-4.6,-0.4 -2,0 L${side ? 6.4 * ctx.facing : 4.2},0 Q${side ? 7 * ctx.facing : 5},-1.6 ${side ? 5 * ctx.facing : 3.8},-3.2 Z`, sk, { w: IW })}${side ? "" : `<path d="M-3.6,-1.2 Q0,${n(1 - fw)} 3.6,-1.2 L3.6,0 L-3.6,0 Z" fill="${rd}"/>`}${side ? `<path d="M${n(2.4 * ctx.facing)},-3 Q${n(6.8 * ctx.facing)},-1.8 ${n(5.6 * ctx.facing)},0 L${n(2 * ctx.facing)},0 Z" fill="${rd}"/>` : ""}</g>`;
    return g; },
  torso: (ctx) => {
    const [f, s] = col("pjR"), [pp] = col("pipe"), w = ctx.wsc, b = ctx.br, cx = 0;
    const prof = [[-103, 6.2 * w], [-100.5, 13.4 * w], [-94, (13 + b * 0.5) * w], [-80, (13.6 + b * 0.4) * w], [-68, 15 * w], [-58, 16 * w]];
    let g = bodyS(prof, cx, f, s, ctx.key, 1.2);
    g += `<path d="M${n(-16 * w * kS(-1))},-59.6 Q0,-57 ${n(16 * w * kS(1))},-59.6" fill="none" stroke="${pp}" stroke-width="2.6"/><path d="M${n(-16 * w * kS(-1))},-59.6 Q0,-57 ${n(16 * w * kS(1))},-59.6" fill="none" stroke="${INK}" stroke-width="0.5"/>`;
    if (ctx.kind !== "back") { g += `<path d="M${n(-6.8 * w)},-103.6 Q0,-99.2 ${n(6.8 * w)},-103.6" fill="none" stroke="${INK}" stroke-width="3.8"/><path d="M${n(-6.8 * w)},-103.6 Q0,-99.2 ${n(6.8 * w)},-103.6" fill="none" stroke="${pp}" stroke-width="2.6"/>`;
      if (ctx.kind !== "side") for (const y of [-95, -87.5, -80]) g += `<circle cx="${n(0.4 * w)}" cy="${y}" r="1" fill="${pp}" stroke="${INK}" stroke-width="0.5"/>`; }
    return g; },
  behind: (ctx) => ctx.S.cape && ctx.kind !== "back" ? (ctx.S.capePlumb ? `<g transform="rotate(${n(-ctx.lean)} 0 -101)">${capeBack(ctx)}</g>` : capeBack(ctx)) : "",   // capePlumb: hangs world-down from the shoulders
  preBody: (ctx) => (ctx.S.cape && ctx.stance === "seat" ? lapCape(ctx) : "") + (ctx.S.ringFloor ? floorRing(ctx) : ""),
  over: (ctx) => {
    let g = "", [hx, hy] = ctx.hc; const S = ctx.S, t = ctx.t, sw = (S.plaitSwing ?? 0) + (S.capeSway ?? 0) * 4;
    if (ctx.kind === "back") return (S.cape ? capeBack(ctx) : "") + g + plaitBack(ctx);   // from behind the cape hangs over her back, the two plaits over it
    if (ctx.kind === "side" && S.plaitsBack) {   // 3 Dec (held moment): both plaits from the back of the head, hanging plumb in the world (the lean and head tilt undone)
      const rot = (S.headTilt ?? 0) * D;
      for (const [ox, oy, sg] of [[-0.78, 0.35, -1], [-0.62, 0.55, 1]]) { const lx = ox * ctx.rx * ctx.facing, ly = oy * ry0(ctx); g += plait([hx + lx * Math.cos(rot) - ly * Math.sin(rot), hy + lx * Math.sin(rot) + ly * Math.cos(rot)], sg, t, { len: 28, th: 4.5, rest: 0, swing: sw, blow: S.plaitBlow ?? 0, bobble: 1, lag: ctx.lean, cols: resiHair(S) }); }
      return g;
    }
    for (const sg of [-1, 1]) {
      if (ctx.kind === "side" && sg !== ctx.nearSg) continue;
      const x0 = ctx.kind === "side" ? 0.5 * -ctx.facing : sg * (ctx.rx - 1.4) * Math.max(0.55, Math.abs(ctx.cl));
      g += plait([hx + x0 * 0.9 + ctx.fx * -1.5, hy + 5.5], sg, t, { len: 28, th: 4.5, rest: ctx.kind === "side" ? 0 : 3, swing: sw, blow: S.plaitBlow ?? 0, bobble: 1, lag: S.plaitLag ?? 0 });
    }
    return g; },
  hairBack: (c) => "",
  hairFront: (c) => {
    const [hf, hs] = resiHair(c.S);
    if (c.V.kind === "side") {   // 3 Dec (held moment fix a): the hair covers the WHOLE skull to the nape, hairline in front of the ear, a parting on top, the ear drawn over it
      const r = c.rx * 0.94, ry = c.ry, sg = c.sg, X = (x) => n(x * r * sg), Y = (y) => n(y * ry);
      const d = `M${X(0.74)},${Y(-0.5)} C${X(0.9)},${Y(-0.95)} ${X(0.2)},${Y(-1.22)} ${X(-0.35)},${Y(-1.12)} C${X(-1.08)},${Y(-0.95)} ${X(-1.2)},${Y(-0.1)} ${X(-1.0)},${Y(0.62)} L${X(-0.42)},${Y(0.5)} Q${X(-0.3)},${Y(0.05)} ${X(-0.12)},${Y(-0.18)} Q${X(0.3)},${Y(-0.42)} ${X(0.74)},${Y(-0.5)} Z`;
      let g = shp(d, hf);
      g += `<path d="M${X(-0.95)},${Y(-0.2)} Q${X(-0.7)},${Y(-0.85)} ${X(-0.05)},${Y(-1.0)} M${X(-0.98)},${Y(0.25)} Q${X(-0.8)},${Y(-0.4)} ${X(-0.4)},${Y(-0.75)}" fill="none" stroke="${hs}" stroke-width="0.7" stroke-linecap="round"/>`;   // two strand lines
      g += `<path d="M${X(0.62)},${Y(-0.78)} Q${X(0.25)},${Y(-1.05)} ${X(-0.2)},${Y(-1.1)}" fill="none" stroke="${mix(c.skF, hf, 0.25)}" stroke-width="0.8" stroke-linecap="round"/>`;   // the parting
      const ex = -0.15 * r * sg;   // the ear (same place as headSvg's), now over the hairline
      g += `<ellipse cx="${n(ex)}" cy="1.2" rx="1.6" ry="2.6" fill="${c.skF}" stroke="${INK}" stroke-width="${IW}"/><path d="M${n(ex + 0.5 * sg)},-0.4 Q${n(ex - 0.7 * sg)},0.6 ${n(ex + 0.2 * sg)},2.6" fill="none" stroke="${c.skS}" stroke-width="0.6"/>`;
      return g;
    }
    if (c.V.kind === "back") return shp(`M${n(-c.rx - 0.7)},${n(0.45 * c.ry)} C${n(-c.rx * 1.14)},${n(-c.ry * 1.5)} ${n(c.rx * 1.14)},${n(-c.ry * 1.5)} ${n(c.rx + 0.7)},${n(0.45 * c.ry)} Q0,${n(0.8 * c.ry)} ${n(-c.rx - 0.7)},${n(0.45 * c.ry)} Z`, hf) + line(`M0,${n(-c.ry)} L0,${n(0.7 * c.ry)}`, hs, 0.6);
    return capHair({ rx: c.rx, ry: c.ry, fx: c.fx, hl: 0.74 * c.ry, fill: hf, shade: hs, key: c.V.key, part: 1 });
  },
  faceExtra: (c) => { const sk = mix(c.skS, "#8a4a2a", 0.45); let s = ""; for (const sg of [-1, 1]) s += freck(c.ex + sg * 5.8, c.mY - 3.2, 2.9, 11 + sg * 7, 6, sk); return s + freck(c.ex, c.eyeY + 0.6, 1.5, 3, 3, sk); },
  faceExtraSide: (c) => freck(c.rx * 0.75 * c.sg, 2.2, 2.4, 5, 6, mix(c.skS, "#8a4a2a", 0.45)),
  poses: {},
};
// the two plaits seen from behind: roots 8 apart behind the ears, 20 long (Fable 11; v1 drew Mama's one centre plait)
function plaitBack(ctx) { const [hx, hy] = ctx.hc; return [-1, 1].map((sg) => plait([hx + sg * 4, hy + 8.5], sg, ctx.t, { len: 20, th: 4.5, rest: 1.5, bobble: 1, swing: ctx.S.plaitSwing ?? 0 })).join(""); }
// the amber blanket as a cape (Fable 14): hanging BEHIND the shoulders, hem 44 wide, 3 fold wedges, 2 magenta stripes per end bending 2 cm; two corners in ONE knot at her chest
function capeBack(ctx) {
  const [f, s] = col("blanket"), [st] = col("stripe"), sw = (ctx.S.capeSway ?? 0) * 3, w = Math.max(0.6, ctx.wsc), tm = ctx.t, S = ctx.S;
  const top = -101, hem = S.capeHem !== undefined ? S.capeHem - ctx.dy : -40, hw0 = 12.6 * w, hw1 = 22 * w, wv = (y) => Math.sin(tm * 2.2 + y * 0.12) * (0.6 + sw), ym = lerp(top, hem, 0.45), y2 = lerp(top, hem, 0.75);
  const L = [[-hw0, top], [-hw0 - 1.4, ym], [-hw1 + 1 + wv(y2), y2], [-hw1 + wv(hem), hem]], R = [[hw0, top], [hw0 + 1.4, ym], [hw1 - 1 + wv(y2), y2], [hw1 + wv(hem), hem]];
  const d = ptsD(sample(L, 6)) + ` Q0,${n(hem + 3)} ${n(hw1 + wv(hem))},${n(hem)} L` + sample(R, 6).reverse().map(([x, y]) => `${n(x)},${n(y)}`).join(" L") + " Z";
  let g = shp(d, f);
  const kd = ctx.key < 0 ? 1 : -1; g += `<path d="M${n(kd * hw0 * 0.5)},${top} L${n(kd * hw1)},${n(hem)} L${n(kd * hw1 * 0.55)},${n(hem)} L${n(kd * hw0 * 0.1)},${top} Z" fill="${s}" opacity="0.8"/>`;
  for (const [x, wd] of [[-17, 3.6], [-3, 3.2], [15, 3.8]]) g += `<path d="M${n(x * w)},${n(hem + 0.6)} L${n(x * w + wd)},${n(hem + 0.6)} L${n(x * w + wd * 0.45)},${n(hem - 17)} Z" fill="${s}" opacity="0.9"/>`;   // 3 fold wedges
  for (const y of [hem - 6, hem - 10.5]) g += `<path d="M${n(-hw1 + 0.4)},${n(y)} Q0,${n(y + 4)} ${n(hw1 - 0.4)},${n(y)}" fill="none" stroke="${st}" stroke-width="1.8"/>`;
  for (let i = -11; i <= 11; i++) g += `<path d="M${n(i * hw1 / 11.6)},${n(hem + 0.8 + (i % 2 ? 0 : 0.3))} l${n(i * 0.05)},2.2" stroke="${mix(f, "#ffffff", 0.2)}" stroke-width="0.5"/>`;
  if (S.frost) for (let i = 0; i < 26; i++) { const x = lerp(-hw1, hw1, hash(i * 3.1 + 1)), y = hem + 0.6 + hash(i * 5.3 + 2) * 3.2; g += dot(x, y, 0.28 + 0.3 * hash(i * 7.1), "#eef6ff") + (i % 3 === 0 ? line(`M${n(x - 0.8)},${n(y)} l1.6,0 M${n(x)},${n(y - 0.8)} l0,1.6`, "#eef6ff", 0.25) : ""); }   // frost on the fringe
  return g;
}
function capeKnot(ctx) {
  const [f, s] = col("blanket"), [st] = col("stripe"), w = ctx.wsc; let g = "";
  for (const sg of [-1, 1]) g += tubeS([[sg * 11.4 * w, -101], [sg * 5 * w, -96.5], [0, -93]], [2.2, 2.0, 1.6], f, s, ctx.key, { caps: [1, 1] });
  for (const sg of [-1, 1]) { const x0 = sg * 1.6, pts = [[x0, -91.5], [sg * 3.6 * w, -78], [sg * 5.4 * w, -61]]; g += tubeS(pts, [3, 3, 3.1], f, s, ctx.key, { caps: [1, 0] }); for (const y of [-66.5, -63.2]) g += `<path d="M${n(sg * (4.8 * w - 3))},${y} L${n(sg * (4.8 * w + 3))},${n(y + 0.2)}" stroke="${st}" stroke-width="1.1"/>`; }   // two front edges 6 wide falling from the knot
  g += shp(`M-2.6,-93 Q-3,-95.6 0,-96 Q3,-95.6 2.6,-93 Q3.6,-90.6 0,-90.2 Q-3.6,-90.6 -2.6,-93 Z`, f, { w: IW });
  return g;
}
// seated: the cape bulging over the knees (Fable 14)
function lapCape(ctx) {
  const [f, s] = col("blanket"), [st] = col("stripe"), sn = ctx.sn, kx = ctx.legs.reduce((a, l) => a + l.kn[0], 0) / 2, hx = 0, ky = -(ctx.pelvisY * -1) - 1.5, top = ctx.pelvisY - 6.2;
  const P = [[hx - 10, top + 0.5], [hx + 6, top - 0.8], [kx - 6, top - 1.2], [kx + 2.5, top + 0.6], [kx + 6.2, top + 5], [kx + 5.4, top + 11.5], [kx + 1, top + 14.6], [kx - 5, top + 13], [hx + 2, top + 11.5], [hx - 9, top + 10]];
  let g = shp(sp(P, true), f), kd = ctx.key < 0 ? 1 : -1;
  g += `<path d="M${n(kx - 2)},${n(top - 0.6)} Q${n(kx + 6.6)},${n(top + 6)} ${n(kx + 1)},${n(top + 14.4)} L${n(kx - 5)},${n(top + 13)} Q${n(kx - 1)},${n(top + 6)} ${n(kx - 2)},${n(top - 0.6)} Z" fill="${s}" opacity="0.6"/>`;
  g += `<path d="M${n(kx - 4.4)},${n(top + 11.8)} Q${n(kx + 0.8)},${n(top + 13.4)} ${n(kx + 5.4)},${n(top + 10.6)} M${n(kx - 3.6)},${n(top + 9)} Q${n(kx + 1)},${n(top + 10.6)} ${n(kx + 5.8)},${n(top + 8)}" fill="none" stroke="${st}" stroke-width="1.2"/>`;
  g += `<path d="M${n(kx - 8)},${n(top + 0.4)} Q${n(kx - 5)},${n(top + 6)} ${n(kx - 8.5)},${n(top + 11)} M${n((kx + hx) / 2)},${n(top)} Q${n((kx + hx) / 2 + 2)},${n(top + 5)} ${n((kx + hx) / 2)},${n(top + 10)}" fill="none" stroke="${s}" stroke-width="0.9"/>`;
  return g;
}
// the creature's chain lying on the floor as a ring (stand-in), 16 across, seen at 3/4
function floorRing(ctx) { const z = (ctx.S.ringZ ?? 40) * ctx.sn; return `<g transform="translate(${n(z)},-3) scale(1,0.38)">${ironRing(0, 0, 0)}</g>`; }

// Resi hand overlays: the plaster (blue, X of two strips on the right palm), the wrapped fist (two tabs ON the outline), the chain
const handPt = (W, u, lx, ly) => [W[0] + u[0] * ly - u[1] * lx, W[1] + u[1] * ly + u[0] * lx];   // lx across (+ = little-finger side), ly along the fingers
// FIX-SOL1 6: shards (Resi state `shards` 0|1, palm poses): 3 blue-white triangular vase shards lying on the open palm + a curled-finger lip at the palm edge; no strips, no pad (nothing round the wrist)
function shardsOn(W, u, w, show) {
  const [sk, sS] = col("skin"), c = [W[0] + u[0] * 0.56 * w, W[1] + u[1] * 0.56 * w], ang = Math.atan2(u[0], -u[1]) / D, q = w / 6.4, T = (pts, a, b) => { const P = pts.map(([x, y]) => `${n(x * q)},${n(y * q)}`);
    return `<path d="M${P.join(" L")} Z" fill="${a}" stroke="${INK}" stroke-width="0.55" stroke-linejoin="round"/><path d="M${P[0]} L${P[1]} L${n((pts[0][0] + pts[1][0] + pts[2][0]) / 3 * q)},${n((pts[0][1] + pts[1][1] + pts[2][1]) / 3 * q)} Z" fill="${b}"/>`; };
  return `<g opacity="${n(show)}" transform="translate(${n(c[0])},${n(c[1])}) rotate(${n(ang)})">` +
    T([[-3.4, 0.9], [-0.6, -2.0], [0.4, 1.9]], "#eef4ff", "#3f4fd8") + T([[0.5, 1.4], [3.2, -1.2], [3.5, 2.6]], "#dfe9ff", "#2a35a0") + T([[-1.2, 3.4], [1.6, 2.4], [0.6, 4.4]], "#f6f9ff", "#3f4fd8") +
    `<path d="M${n(-4.2 * q)},${n(-2.6 * q)} Q${n(-2.1 * q)},${n(-4.4 * q)} 0,${n(-3.0 * q)} Q${n(2.1 * q)},${n(-4.6 * q)} ${n(4.2 * q)},${n(-2.6 * q)}" fill="none" stroke="${INK}" stroke-width="${n(3.0 * q + 1)}" stroke-linecap="round"/><path d="M${n(-4.2 * q)},${n(-2.6 * q)} Q${n(-2.1 * q)},${n(-4.4 * q)} 0,${n(-3.0 * q)} Q${n(2.1 * q)},${n(-4.6 * q)} ${n(4.2 * q)},${n(-2.6 * q)}" fill="none" stroke="${sk}" stroke-width="${n(3.0 * q)}" stroke-linecap="round"/><path d="M${n(-1.0 * q)},${n(-3.3 * q)} v${n(1.1 * q)} M${n(1.6 * q)},${n(-3.4 * q)} v${n(1.1 * q)}" stroke="${sS}" stroke-width="0.4"/></g>`;
}
function plasterOn(W, u, w, mode, show, prog = 1, shards = 0) {
  if (show <= 0.02) return "";
  if (shards && mode === "palm") return shardsOn(W, u, w, show);
  const [pf, ps] = col("plaster"), [pad] = col("pad"), c = [W[0] + u[0] * 0.42 * w, W[1] + u[1] * 0.42 * w], ang = Math.atan2(u[0], -u[1]) / D, strip = (a) => `<g transform="rotate(${a})"><rect x="-3.75" y="-1" width="7.5" height="2" rx="0.5" fill="${pf}" stroke="${INK}" stroke-width="0.8"/><path d="M-3.4,-0.4 H3.4" stroke="${ps}" stroke-width="0.4"/></g>`;
  if (mode === "tabs") { const xs = w * 0.465 * Math.sin((20 + 70 * clamp(prog)) * D);   // MISSING API 9: wrap 0..1 the two tabs slide in from the face of the fist to the outline (x 0.465 w at wrap 1), fading in over the first third
    return `<g opacity="${n(show * clamp(prog * 3))}" transform="translate(${n(c[0])},${n(c[1])}) rotate(${n(ang)})">` + [-1, 1].map((e) => `<rect x="${n(e * xs - 1)}" y="-1" width="2" height="2" fill="${pf}"/><path d="M${n(e * xs)},-1.9 L${n(e * xs)},1.9" stroke="${INK}" stroke-width="0.45" stroke-linecap="round"/>`).join("") + `</g>`; }   // 2 x 2 tabs centred ON the outline, cut by it
  return `<g opacity="${n(show)}" transform="translate(${n(c[0])},${n(c[1])}) rotate(${n(ang)})">${strip(40)}${strip(-40)}<rect x="-1" y="-1" width="2" height="2" fill="${pad}" stroke="${INK}" stroke-width="0.4"/></g>`;
}
// Hw: the fist closed ON the chain: 2 parallel diagonal bands of 3 links across the back of the hand; the chain enters under the little finger; the ring end hangs 2 links below the thumb side
// MISSING API 9: s 0..1 (= wrap - 1) winds the chain on continuously: every band link sits on the fist's cylinder at angle phi (lateral x = 0.5 w sin phi, along-hand y on the band's diagonal) and travels from behind round the little-finger
// edge across the back to its drawn place (phi = phi_i + 180 deg * (1 - s)); a link is hidden while cos(phi) < 0.05 and squashed across the fist near the edge. At s = 1 this is exactly the old wrap-2 drawing; the stubs grow with s.
function chainWrap(W, u, w, s = 1) {
  s = clamp(s); let g = "";
  const hand = Math.atan2(u[0], -u[1]) / D;
  for (const ly of [0.36, 0.7]) { const a = handPt(W, u, -0.5 * w, w * (ly - 0.12)), b = handPt(W, u, 0.5 * w, w * (ly + 0.12)), ang = Math.atan2(b[1] - a[1], b[0] - a[0]) / D;
    for (let i = 0; i < 3; i++) {
      const phi = Math.asin(((0.2 + i * 0.3) - 0.5) / 0.5) + Math.PI * (1 - s), cs = Math.cos(phi); if (cs < 0.05) continue;
      const lx = 0.5 * w * Math.sin(phi), q = handPt(W, u, lx, w * ly + 0.24 * lx), sq = clamp(cs / 0.8, 0.25, 1), lk = ironLink(q[0], q[1], ang, i % 2 === 0, 5 + i);
      g += s >= 1 || sq >= 1 ? lk : `<g transform="translate(${n(q[0])},${n(q[1])}) rotate(${n(hand)}) scale(${n(sq)},1) rotate(${n(-hand)}) translate(${n(-q[0])},${n(-q[1])})">${lk}</g>`;
    } }
  if (s <= 0) return g;
  const e0 = handPt(W, u, 0.42 * w, 0.5 * w), dirOut = [-u[1], u[0]];   // the little-finger side
  g = ironRun([e0[0] + dirOut[0] * 3, e0[1] + dirOut[1] * 3], [e0[0] + dirOut[0] * (3 + 21 * s), e0[1] + dirOut[1] * (3 + 21 * s)], { phase: 1, seed: 9 }) + g;
  const t0 = handPt(W, u, -0.4 * w, 0.32 * w);
  g += s >= 1 ? ironRun(t0, [t0[0], t0[1] + 14 + 16], { ring: "b", seed: 20 }) : `<g opacity="${n(clamp(s * 2))}">${ironRun(t0, [t0[0], t0[1] + (14 + 16) * s], { ring: "b", seed: 20 })}</g>`;   // 2 links below the thumb side, then the 16 ring
  return g;
}
function chainAcross(W, u, w) {   // 32 close: 3 links across the blue X
  const c = handPt(W, u, 0, 0.45 * w), a = Math.atan2(u[1], u[0]) / D + 62; let g = "";
  for (let i = -1; i <= 1; i++) g += ironLink(c[0] + Math.cos(a * D) * i * 4.8, c[1] + Math.sin(a * D) * i * 4.8, a, i % 2 === 0, 30 + i);
  return g;
}
RESI.armOver = (ctx, sg, a, sp) => {
  const S = ctx.S; let g = "";
  if (sg === -1) { const pose = sp.pose ?? "H1", mode = pose === "H4" || pose === "H6" ? "palm" : (S.wrap ?? 0) > 0 ? "tabs" : "off"; if (mode !== "off") g += plasterOn(a.W, a.u, RESI.hw, mode, S.plasterShow ?? 1, clamp(S.wrap ?? 0), S.shards ?? 0); }
  if (sg === -1 && (S.wrap ?? 0) > 1) g += chainWrap(a.W, a.u, RESI.hw, (S.wrap ?? 0) - 1);
  if (sg === -1 && S.chainAcross) g += chainAcross(a.W, a.u, RESI.hw);
  { const fo = sp.fistOpen ?? S.fistOpen ?? 0;   // MISSING API 8, Hc: the chain through the stacked fists stays across the opened palm (3 links along the fist-to-fist line, fading in over 0..0.15)
    if (S.gripKind === "Hc" && fo > 0 && S.armR?.to && S.armL?.to) { const pw = (to) => [to[0] * ctx.cl + (to[2] ?? 0) * ctx.sn, to[1]], pR = pw(S.armR.to), pL = pw(S.armL.to), d = Math.hypot(pR[0] - pL[0], pR[1] - pL[1]) || 1, v = [(pR[0] - pL[0]) / d, (pR[1] - pL[1]) / d], c = fistC(a, RESI.hw);
      g += `<g opacity="${n(clamp(fo / 0.15))}">${ironRun([c[0] - v[0] * 10.7, c[1] - v[1] * 10.7], [c[0] + v[0] * 10.7, c[1] + v[1] * 10.7], { seed: 61 })}</g>`; } }
  return g;
};
// Hc: two fists stacked on the chain, 1 link between them, 1 link and the 16 ring under the lower fist, the chain leaving the upper fist in a straight line to the creature (stand-in chain)
const fistC = (a, w) => [a.W[0] + a.u[0] * FISTC * w, a.W[1] + a.u[1] * FISTC * w];
RESI.mid = (ctx) => {
  const S = ctx.S, knot = S.cape && ctx.kind !== "back" ? capeKnot(ctx) : "";   // the knot and its two front edges lie UNDER the arms and fists
  if (S.gripKind !== "Hc") return knot;
  const p = fistC(ctx.A.R, RESI.hw), q = fistC(ctx.A.L, RESI.hw), up = p[1] <= q[1] ? p : q, lo = up === p ? q : p, d = Math.hypot(up[0] - lo[0], up[1] - lo[1]) || 1, dir = [(up[0] - lo[0]) / d, (up[1] - lo[1]) / d];
  const ls = S.linkScale ?? 1, A0 = [lo[0] - dir[0] * 27, lo[1] - dir[1] * 27];   // linkScale: smaller links in a close-up, scaled about the lower fist
  return knot + (ls === 1 ? ironRun(A0, [up[0] + dir[0] * 40, up[1] + dir[1] * 40], { ring: "a", seed: 40 }) : `<g transform="translate(${n(lo[0])},${n(lo[1])}) scale(${n(ls)}) translate(${n(-lo[0])},${n(-lo[1])})">${ironRun(A0, [lo[0] + (up[0] + dir[0] * (S.linkOut ?? 40) * ls - lo[0]) / ls, lo[1] + (up[1] + dir[1] * (S.linkOut ?? 40) * ls - lo[1]) / ls], { ring: "a", seed: 40 })}</g>`);
};
RESI.anchors = (ctx, toPx) => {
  const S = ctx.S, A = ctx.A, w = RESI.hw; let o = {};
  if (S.gripKind === "Hc") {   // the board attaches the real chain: from[0..1] = the upper fist (where the chain leaves), dir = unit vector (px) toward the creature, hold = both fist centres, ring = the ring centre under the lower fist
    const p = fistC(A.R, w), q = fistC(A.L, w), up = p[1] <= q[1] ? p : q, lo = up === p ? q : p, d = Math.hypot(up[0] - lo[0], up[1] - lo[1]) || 1, dir = [(up[0] - lo[0]) / d, (up[1] - lo[1]) / d], U = toPx(up), Lw = toPx(lo), r0 = toPx([lo[0] - dir[0] * 19 * (S.linkScale ?? 1), lo[1] - dir[1] * 19 * (S.linkScale ?? 1)]);
    const dpx = Math.hypot(U[0] - Lw[0], U[1] - Lw[1]) || 1;
    o.chainGrip = { kind: "Hc", from: U, dir: [(U[0] - Lw[0]) / dpx, (U[1] - Lw[1]) / dpx], hold: [U, Lw], ring: r0, linkPx: 11 * ctx.k };
  } else if ((S.wrap ?? 0) > 1) {   // Hw: the chain enters under the little finger of the right fist and leaves 24 out; the ring end hangs from the thumb side
    const a = A.R, e0 = handPt(a.W, a.u, 0.42 * w, 0.5 * w), dirOut = [-a.u[1], a.u[0]], from = toPx([e0[0] + dirOut[0] * 3, e0[1] + dirOut[1] * 3]), far = toPx([e0[0] + dirOut[0] * 24, e0[1] + dirOut[1] * 24]), dpx = Math.hypot(far[0] - from[0], far[1] - from[1]) || 1;
    o.chainGrip = { kind: "Hw", from: far, dir: [(far[0] - from[0]) / dpx, (far[1] - from[1]) / dpx], hold: [toPx(fistC(a, w))], linkPx: 11 * ctx.k };
  }
  return o;
};
RESI.poses = {
  stand: () => ({}),
  bed: () => ({ bed: true, eyeOpen: 0, stance: "stand" }),
  bed2: () => ({ bed: true, eyeOpen: 1.35, bedHands: 1, bandUp: 1 }),
  step: () => ({ lean: -8, eyeOpen: 1.3, view: "front", headTurn: 0, armL: { pose: "H3", toW: [26, -82, -8], behind: true }, armR: { pose: "H1" }, mouth: "rest" }),
  shy: () => ({ eyeOpen: 0.8, pupDx: PX(RESI, 14), pupDy: PX(RESI, 14), browInCm: PX(RESI, 10), mouth: { kind: "line", w: PX(RESI, 45), cd: PX(RESI, 5) }, bite: { w: PX(RESI, 28), h: PX(RESI, 7) }, blush: 0.6, headNod: 8, armR: { pose: "H1", to: [-9, -66], behind: true }, armL: { pose: "H3", to: [8, -66] } }),
  shyPalm: () => ({ eyeOpen: 0.8, pupDx: PX(RESI, 14), pupDy: PX(RESI, 14), browInCm: PX(RESI, 10), mouth: { kind: "line", w: PX(RESI, 45), cd: PX(RESI, 5) }, bite: { w: PX(RESI, 28), h: PX(RESI, 7) }, blush: 0.6, headNod: 8, armR: { pose: "H4", to: [-19, -76] } }),
  shyCover: () => ({ eyeOpen: 0.8, pupDx: PX(RESI, 14), pupDy: PX(RESI, 14), browInCm: PX(RESI, 10), mouth: { kind: "line", w: PX(RESI, 45), cd: PX(RESI, 5) }, bite: { w: PX(RESI, 28), h: PX(RESI, 7) }, blush: 0.6, headNod: 8, wrap: 1, armR: { pose: "H2", to: [-4, -70], holding: 1 }, armL: { pose: "H3", to: [-1, -73], holding: 1 } }),
  bench: (st, t) => ({ view: 150, stance: "bench", armL: { pose: "H1", to: [8 + 4 * Math.cos(t * 5), -103 + 4 * Math.sin(t * 5), 2] }, armR: { pose: "H1", to: [-17, -84] } }),
  benchJerk: () => ({ view: 150, stance: "bench", lean: -6, eyeOpen: 1.45, mouth: { w: 2.6, h: 2.0 }, armL: { pose: "H6", to: [24, -96, 4] }, armR: { pose: "H1", to: [-17, -84] }, headTurn: 25 }),
  door: () => ({ view: 40, eyeOpen: 1.1, armL: { pose: "H3", to: [15, -95, 6], holding: 1 }, armR: { pose: "H3", to: [20, -95, 6], holding: 1 } }),
  oath: () => ({ cape: 1, eyeOpen: 1.3, whiteAbove: PX(RESI, 7), browInCm: PX(RESI, 12), headNod: 10, mouth: { w: PX(RESI, 60), h: PX(RESI, 46) }, plasterShow: 1, armR: { pose: "H4", to: [-12.5, -150] }, armL: { pose: "H2", to: [1.5, -94], holding: 1 } }),
  oathSink: () => ({ cape: 1, eyeOpen: 1.3, whiteAbove: PX(RESI, 7), browInCm: PX(RESI, 12), headNod: 10, mouth: { w: PX(RESI, 60), h: PX(RESI, 46) }, tremble: 0.7, plasterShow: 1, armR: { pose: "H4", to: [-14, -140] }, armL: { pose: "H2", to: [1.5, -94], holding: 1 } }),
  kneelRing: () => ({ cape: 1, stance: "kneelR", kneelSide: -1, view: 40, lean: 28, headNod: 8, eyeOpen: 1.2, ringFloor: 1, ringZ: 44, capeHem: -20, armR: { pose: "H2", toW: [-3.2, -8, 33], holding: 1 }, armL: { pose: "H2", toW: [3.2, -8, 36], holding: 1 } }),
  // 30-31: feet 35 apart, front leg straight, back knee bent 40, hips 12 behind the front foot, trunk 25 back, arms straight to the chain (Hc stand-in), chin down
  yank: () => ({ cape: 1, capePlumb: 1, plaitsBack: 1, stance: "yank", view: 80, lean: -20, eyeOpen: 1.3, headNod: -10, headTilt: 24, whiteAbove: PX(RESI, 8), mouth: { kind: "teeth", w: PX(RESI, 54), h: PX(RESI, 20), cd: PX(RESI, 6) }, lamp: 1, gripKind: "Hc", armR: { pose: "Hc", to: [0, -86, 19], centre: 1 }, armL: { pose: "Hc", to: [0, -78, 16], centre: 1 } }),   // 3 Dec: elbows ~70 deg, fists stacked at the chest
  stairs: () => ({ cape: 1, view: 40, lean: -12, eyeOpen: 1.3, mouth: { w: 4.6, h: 1.3 }, gripKind: "Hc", armR: { pose: "Hc", toW: [-1, -98, 20], centre: 1 }, armL: { pose: "Hc", toW: [1, -88, 14], centre: 1 } }),
  stairsClose: () => ({ cape: 1, wink: 1, winkSide: -1, plasterShow: 1, eyeOpen: 1.2, mouth: { w: 4.6, h: 1.3 }, chainAcross: 1, armR: { pose: "H4", toW: [-27, -100] }, armL: { pose: "H2", toW: [6, -92], holding: 1 } }),
  // 33-36: seated on the top step, 3/4: thighs 0.38 (in the 3/4 view), knees 22 ahead of the hips, fists ON the lap, socks flat on the lower step, the cape bulging over the knees
  seat: () => ({ cape: 1, stance: "seat", view: 45, lean: 4, eyeOpen: 1.0, mouth: { kind: "line", w: PX(RESI, 40), cd: PX(RESI, 3) }, wrap: 2, plasterShow: 1, capeHem: 0, armR: { pose: "H2", toW: [-2.4, -33.5, 12], centre: 1 }, armL: { pose: "H2", toW: [2.6, -33, 15], centre: 1 } }),
  seatBack: () => ({ cape: 1, stance: "seat", view: 140, lean: 4, capeHem: 0, wrap: 2, armR: { pose: "H2", toW: [-2.4, -33.5, 12], centre: 1, behind: true }, armL: { pose: "H2", toW: [2.6, -33, 15], centre: 1, behind: true } }),
  seatLook: () => ({ cape: 1, stance: "seat", view: 45, lean: 4, headTurn: 70, eyeOpen: 1.1, mouth: { kind: "line", w: PX(RESI, 40), cd: PX(RESI, 3) }, wrap: 2, plasterShow: 1, capeHem: 0, armR: { pose: "H2", toW: [-2.4, -33.5, 12], centre: 1 }, armL: { pose: "H2", toW: [2.6, -33, 15], centre: 1 } }),
  asleepStep: () => ({ cape: 1, stance: "seat", view: 45, lean: 6, eyeOpen: 0.5, headNod: 12, mouth: { kind: "slack", w: PX(RESI, 14), h: PX(RESI, 6) }, wrap: 2, plasterShow: 1, capeHem: 0, armR: { pose: "H2", toW: [-2.4, -33.5, 12], centre: 1 }, armL: { pose: "H2", toW: [2.6, -33, 15], centre: 1 } }),
  // 38: she sleeps SITTING against the door post: trunk 20 back onto it, head resting tilted 25, knees up, the wrapped fist on her knees, frost on the fringe
  asleepSide: () => ({ cape: 1, stance: "seatKnees", view: 40, lean: -20, eyeOpen: 0, headTilt: -25, headNod: 4, mouth: { kind: "slack", w: PX(RESI, 14), h: PX(RESI, 6) }, wrap: 1, plasterShow: 1, frost: 1, capeHem: 0, footFwd: 22, armR: { pose: "H2", toW: [-2, -37, 29], centre: 1 }, armL: { pose: "H1", toW: [3, -36, 27], centre: 1 } }),
};
export const resi = (st = {}, t = 0) => figure(RESI, st, t);

// ---------------------------------------------------------------- FINI (5)
const star = (x, y, r, fill) => `<path d="${[0, 1, 2, 3, 4].map((i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5 * 2; return `${i ? "L" : "M"}${n(x + Math.cos(a) * r)},${n(y + Math.sin(a) * r)}`; }).join(" ")} Z" fill="${fill}" stroke="${INK}" stroke-width="0.3" stroke-linejoin="round"/>`;
const FINI = {
  id: "fini", h: 108, collar: 81, shW: 25, hip: 47, hipX: 4.6, ua: 16, fa: 16, hw: 6.5, armW: [2.3, 1.9, 1.65], wt: -1, shift: 2, ht: 22, rx: 10.8, ry: 12, ew: 2.9, eh: 2.9, neckW: 5, ankle: 4, shDrop: 3.8, breathAmp: 0.5, breathT: 3.6, hairRole: "hairP", iris: "#2a1d24", mw: 2.1,
  defaults: { armL: { pose: "H1" }, armR: { pose: "H1" } },
  sleeve: () => col("finiPj"), cuffCol: () => col("finiPj")[1],
  legSvg: (ctx, l) => { const [f, s] = col("finiPj"), [sk, ss] = col("skin");
    let g = tubeS([l.hp, l.kn, [l.an[0], l.an[1] - 2]], [3.7, 3.2, 2.7], f, s, ctx.key, { caps: [1, 0], rim: [0.02, 0.5] }) + bendCrease(l.hp, l.kn, l.an, 3.2, mix(s, INK, 0.55), 1);
    g += tubeS([[l.an[0], l.an[1] - 3], [l.an[0], -1.5]], [2.3, 2.1], sk, ss, ctx.key, { caps: [0, 1] });
    const side = ctx.kind === "side", fo = side ? ctx.facing * 2.4 : l.sg * 0.3;
    g += shp(`M${n(l.an[0] - 3.4 + fo)},-2.6 Q${n(l.an[0] - 3.8 + fo)},0 ${n(l.an[0] - 1.4 + fo)},0 L${n(l.an[0] + (side ? 5.4 * ctx.facing : 3.4) + fo)},0 Q${n(l.an[0] + (side ? 6 * ctx.facing : 4) + fo)},-1.6 ${n(l.an[0] + 3 + fo)},-2.6 Z`, sk, { w: IW });
    return g; },
  torso: (ctx) => { const [f, s] = col("finiPj"), [rd] = col("red"), w = ctx.wsc, b = ctx.br;
    const prof = [[-81.5, 5 * w], [-79, 12.2 * w], [-72, (12 + b * 0.4) * w], [-60, (12.6 + b * 0.3) * w], [-49.5, 13.4 * w]];
    let g = bodyS(prof, 0, f, s, ctx.key, 1.2);
    g += `<path d="M${n(-13.4 * w)},-49.4 Q0,-47 ${n(13.4 * w)},-51.6" fill="none" stroke="${s}" stroke-width="1.6"/>`;
    if (ctx.kind !== "back") { g += `<path d="M${n(-5.2 * w)},-81.6 Q0,-78.6 ${n(5.2 * w)},-81.6" fill="none" stroke="${INK}" stroke-width="3"/><path d="M${n(-5.2 * w)},-81.6 Q0,-78.6 ${n(5.2 * w)},-81.6" fill="none" stroke="${s}" stroke-width="1.8"/>`;
      if (ctx.kind !== "side") { g += `<path d="M0.3,-79 L0.5,-49.6" stroke="${s}" stroke-width="0.7"/>`;
        [[-74, 2.2], [-67.6, 2.2], [-61, 2.2], [-54.4, -1.6]].forEach(([y, x], i) => { g += `<circle cx="${n(x * 0.1 + (i === 3 ? -1.6 : 0.4))}" cy="${y}" r="0.95" fill="${rd}" stroke="${INK}" stroke-width="0.45"/>`; });   // buttoned one hole off: the last button sits left of the line
        [[-7, -72], [6, -68], [-6.5, -61], [7.5, -57], [-2.5, -66], [3, -75.5], [-9, -54]].forEach(([x, y]) => { g += star(x * w, y, 1.5, rd); }); } }
    return g; },
  hairFront: (c) => { const [hf, hs] = col("hairP"), rx = c.rx, ry = c.ry, fy = -7.9;
    if (c.V.kind === "side") return shp(`M${n(-rx * 0.96 * c.sg)},${n(0.3 * ry)} C${n(-rx * 1.2 * c.sg)},${n(-ry * 1.6)} ${n(rx * 1.2 * c.sg)},${n(-ry * 1.5)} ${n(rx * 0.98 * c.sg)},${n(fy - 0.5)} L${n(rx * 0.3 * c.sg)},${n(fy)} L${n(-rx * 0.1 * c.sg)},${n(0.0)} L${n(-rx * 0.4 * c.sg)},${n(0.4 * ry)} Z`, hf);
    if (c.V.kind === "back") return shp(`M${n(-rx - 0.25)},1.6 C${n(-rx * 1.06)},${n(-ry * 1.5)} ${n(rx * 1.06)},${n(-ry * 1.5)} ${n(rx + 0.25)},1.6 Q0,${n(0.55 * ry)} ${n(-rx - 0.25)},1.6 Z`, hf);
    const cx = c.fx * rx * 0.3, nx = 2.5 + cx;
    return shp(`M${n(-rx - 0.25)},1.6 C${n(-rx * 1.06)},${n(-ry * 1.5)} ${n(rx * 1.06)},${n(-ry * 1.5)} ${n(rx + 0.25)},1.6 L${n(rx * 0.97)},1.6 L${n(rx * 0.9)},-5 L${n(rx * 0.86)},${n(fy - 1.5)} L${n(nx)},${n(fy - 1.5)} L${n(nx)},${n(fy)} L${n(-rx * 0.86)},${n(fy)} L${n(-rx * 0.9)},-5 L${n(-rx * 0.97)},1.6 Z`, hf)   // the fringe: 2 above the brows, ONE step notch 1.5 right of centre
      + `<path d="M${n(-rx * 0.3)},${n(-ry * 1.0)} Q${n(-rx * 1.0)},${n(-ry * 0.7)} ${n(-rx * 0.97)},${n(0.3 * ry)} L${n(-rx * 0.7)},${n(0.2 * ry)} Q${n(-rx * 0.8)},${n(-ry * 0.6)} ${n(-rx * 0.3)},${n(-ry * 0.95)} Z" fill="${hs}"/>`.replace(/-rx/g, "-rx").replace("Q${n(-rx","Q${n(-rx"); },
  poses: {
    stand: () => ({}),
    hide: () => ({ view: "3q", headTurn: -25, lean: 6, eyeOpen: 1.2, hide: 1, armL: { pose: "H6", to: [12, -58, 2], holding: 1 }, armR: { pose: "H6", to: [9, -63, 2], holding: 1 } }),
    rigid: () => ({ lean: -10, eyeOpen: 1.45, pupIn: PX(FINI, 10), browUpCm: PX(FINI, 14), mouth: { w: PX(FINI, 70), h: PX(FINI, 55) }, armL: { pose: "H1" }, armR: { pose: "H1" } }),
    alone: (st, t) => ({ eyeOpen: 1.2, brow: 0.9, mouth: "tremble", lipTremble: 1, headTurn: 16 * Math.sin(2 * Math.PI * 0.9 * t), hi2: 1, armL: { pose: "H6", to: [7, -48], holding: 1 }, armR: { pose: "H6", to: [-7, -48], holding: 1 } }),
    bed: () => ({ bed: true, eyeOpen: 0, breatheT: 3.6 }),
  },
};
const FINI_BED = (b) => { const [sk] = col("skin"); return ""; };
// ---------------------------------------------------------------- PAPA
const stripesOn = (pts, ws, role, key, offs) => offs.map((o) => tubeS(pts.map((p) => [p[0] + o, p[1]]), ws.map((w) => w * 0.16), mix(col(role)[0], "#ffffff", 0.35), mix(col(role)[0], "#ffffff", 0.35), key, { caps: [0, 0], w: 0.01 })).join("");
// Papa's head (Fable 13): a jaw 15 wide with a flat chin 6, not a woman's oval
function papaHeadPath(rx, ry, fx) {
  const sx = fx * rx * 0.12, R = [[0, -ry * 1.02], [rx * 0.78, -ry * 0.86], [rx, -ry * 0.34], [rx * 0.99, ry * 0.12], [7.5, ry * 0.66], [5.6, ry * 0.93]].map(([x, y]) => [x + sx, y]);
  const Lm = R.map(([x, y]) => [2 * sx - x, y]).reverse();
  return ptsD(sample(R, 6)) + ` L${n(3 + sx)},${n(ry)} L${n(-3 + sx)},${n(ry)} L` + sample(Lm, 6).map(([x, y]) => `${n(x)},${n(y)}`).join(" L") + " Z";
}
const PAPA = {
  id: "papa", h: 181, collar: 147, shW: 42, hip: 93, hipX: 8.25, ua: 30, fa: 30, hw: 10, armW: [4, 3.25, 2.75], rx: 10.5, ry: 13.8, ew: 2.7, eh: 2.3, neckW: 9, shDrop: 5.5, ankle: 6, breathAmp: 0.7, hairRole: "hairP", iris: "#2a1d24", mw: 2.4, cuffCol: () => col("pipe")[0], wt: 1, shift: 3, ht: -16, browW: 1.2, browStraight: 1, headPathFn: papaHeadPath,
  defaults: { armL: { pose: "H1" }, armR: { pose: "H1" } },
  sleeve: () => col("cardi"),
  legSvg: (ctx, l) => { const [f, s] = col("trouP"), [fe, fs] = col("felt"); const pts = [l.hp, l.kn, [l.an[0], l.an[1] - 1]], ws = [6.5, 5.6, 4.75];   // trousers 13 at the thigh to 9.5 at the ankle
    let g = tubeS(pts, ws, f, s, ctx.key, { caps: [1, 0], rim: [0.02, 0.5] }) + stripesOn(pts, ws, "trouP", ctx.key, [-1.9, 1.9]) + bendCrease(l.hp, l.kn, l.an, 5.6, mix(s, INK, 0.55), 1);
    const side = ctx.kind === "side", fo = side ? ctx.facing * 3 : l.sg * 0.4;
    g += shp(`M${n(l.an[0] - 4.4 + fo)},-4 Q${n(l.an[0] - 5.2 + fo)},0 ${n(l.an[0] - 2 + fo)},0 L${n(l.an[0] + (side ? 8 * ctx.facing : 4.6) + fo)},0 Q${n(l.an[0] + (side ? 9 * ctx.facing : 5.4) + fo)},-2.6 ${n(l.an[0] + 4 + fo)},-4 Z`, fe, { w: IW });
    return g; },
  torso: (ctx) => { const [cf, cs] = col("cardi"), [hf, hs] = col("pipe"), w = ctx.wsc, b = ctx.br; let g = "";
    const prof = [[-146, 9 * w], [-143, 20.6 * w], [-130, (19.2 + b * 0.5) * w], [-112, (18.2 + b * 0.4) * w], [-96, 20.2 * w], [-85, 23.4 * w]];   // open cardigan to h 85, wider at the hem than at the chest
    if (ctx.kind === "front" || ctx.kind === "3q") {
      g += bodyS([[-146, 5.4], [-130, 8], [-110, 8.6], [-86, 9.6]].map(([y, v]) => [y, v * w]), 0, hf, hs, ctx.key, 0.8);    // the henley, seen in the V
      const pan = (sg) => { const ks = kS(sg), P = prof.map(([y, v]) => [sg * v * ks, y]), inner = prof.map(([y, v], i) => [sg * (4.4 + i * 0.7) * w * ks, y]); return `M${P.map(([x, y]) => `${n(x)},${n(y)}`).join(" L")} L${inner.slice().reverse().map(([x, y]) => `${n(x)},${n(y)}`).join(" L")} Z`; };
      for (const sg of [-1, 1]) g += shp(pan(sg), cf, { w: OW });
      const lap = (sg) => shp(`M${n(sg * 4)},-146.6 Q${n(sg * 12)},-146 ${n(sg * 14)},-141 L${n(sg * 7.4 * w)},-112 L${n(sg * 4.8 * w)},-112 Q${n(sg * 4.6)},-130 ${n(sg * 4)},-146.6 Z`, cs, { w: IW });
      g += lap(-1) + lap(1);
      for (const y of [-134, -126.5, -119]) g += `<circle cx="${n(0.2 * w)}" cy="${y}" r="0.85" fill="${hf}" stroke="${INK}" stroke-width="0.4"/>`;
      g += `<path d="M${n(-23.4 * w * kS(-1))},-86 Q0,-84 ${n(23.4 * w * kS(1))},-86" stroke="${cs}" stroke-width="1.4" fill="none"/>`;
    } else g += bodyS(prof, 0, cf, cs, ctx.key, 1.2) + (ctx.kind === "back" ? `<path d="M${n(-8)},-146 Q0,-141 8,-146 L7,-143.6 Q0,-139 -7,-143.6 Z" fill="${cs}"/>` : "");
    return g; },
  armOver: (ctx, sg, a) => { const tug = ctx.S.sleeveTug ?? 0; if (!tug || sg !== (ctx.S.tugArm ?? -1)) return ""; const [f, s] = col("cardi"), p = [a.W, [a.W[0] + a.u[0] * 4 * tug, a.W[1] + a.u[1] * 4 * tug]]; return tubeS(p, [2.5, 2.7], f, s, ctx.key, { caps: [0, 1] }) + `<path d="M${n(p[1][0] - a.u[1] * 2.5)},${n(p[1][1] + a.u[0] * 2.5)} L${n(p[1][0] + a.u[1] * 2.5)},${n(p[1][1] - a.u[0] * 2.5)}" stroke="${col("pipe")[0]}" stroke-width="1.4"/>`; },
  hairFront: (c) => { const [hf, hs] = col("hairP"), rx = c.rx, ry = c.ry;
    if (c.V.kind === "side") return shp(`M${n(-rx * 0.94 * c.sg)},${n(0.35 * ry)} C${n(-rx * 1.2 * c.sg)},${n(-ry * 1.6)} ${n(rx * 1.2 * c.sg)},${n(-ry * 1.55)} ${n(rx * 0.98 * c.sg)},${n(-0.4 * ry)} Q${n(rx * 0.5 * c.sg)},${n(-0.78 * ry)} ${n(-rx * 0.1 * c.sg)},${n(-0.3 * ry)} Q${n(-rx * 0.6 * c.sg)},${n(0.05 * ry)} ${n(-rx * 0.94 * c.sg)},${n(0.35 * ry)} Z`, hf);
    if (c.V.kind === "back") return shp(`M${n(-rx - 0.7)},${n(-0.1 * ry)} C${n(-rx * 1.14)},${n(-ry * 1.5)} ${n(rx * 1.14)},${n(-ry * 1.5)} ${n(rx + 0.7)},${n(-0.1 * ry)} Q0,${n(0.2 * ry)} ${n(-rx - 0.7)},${n(-0.1 * ry)} Z`, hf);
    // the cap ends ABOVE the ears (ears start at y -1), a 2 cm sideburn each side, one receding corner
    const top = capHair({ rx, ry, fx: c.fx, hl: 0.76 * ry, fill: hf, shade: hs, key: c.V.key, side: -0.13, out: 0.4 });
    const sb = [-1, 1].map((sg) => shp(`M${n(sg * rx * 0.96)},-2.2 L${n(sg * (rx * 0.96 - 1.1))},-2.2 L${n(sg * (rx * 0.96 - 1.1))},0.1 L${n(sg * rx * 0.96)},0.1 Z`, hf, { w: 0.3 })).join("");
    const rec = `<path d="M${n(-rx * 0.86)},${n(-0.76 * ry + 0.1)} Q${n(-rx * 0.6)},${n(-0.95 * ry)} ${n(-rx * 0.38)},${n(-0.78 * ry)} Q${n(-rx * 0.58)},${n(-0.72 * ry)} ${n(-rx * 0.8)},${n(-0.55 * ry)} Z" fill="${c.skF}"/>`;
    return top + sb + rec; },
  faceBelow: (c) => { const [hf] = col("hairP"); if (c.V.kind === "side") return ""; const id = uid("st"); return `<clipPath id="${id}"><path d="${papaHeadPath(c.rx, c.ry, c.fx)}"/></clipPath><path clip-path="url(#${id})" d="M${n(-c.rx)},${n(0.2 * c.ry)} Q${n(-c.rx * 0.6)},${n(0.55 * c.ry)} ${n(-3.4)},${n(0.52 * c.ry)} Q0,${n(0.44 * c.ry)} 3.4,${n(0.52 * c.ry)} Q${n(c.rx * 0.6)},${n(0.55 * c.ry)} ${n(c.rx)},${n(0.2 * c.ry)} L${n(c.rx)},${n(c.ry * 1.2)} L${n(-c.rx)},${n(c.ry * 1.2)} Z" fill="${hf}" opacity="0.15"/>`; },
  poses: {
    stand: () => ({}),
    tugged: () => ({ sleeveTug: 1, headNod: 8, lookY: 0.7, eyeOpen: 1.1, armR: { pose: "H1" } }),
    window: (st, t) => ({ view: "front", look: Math.floor(t / 0.5) % 2 ? 0.8 : -0.8, eyeOpen: 1.0, sleeveTug: 0.75, armR: { pose: "H4", to: [-23, -170] }, armL: { pose: "H1" } }),
    windowBed: () => ({ view: "front", look: 0, corner: 0.3, mouth: "rest", armR: { pose: "H4", to: [-23, -170] } }),
    kneel: () => ({ stance: "kneel1", kneelSide: 1, view: "3q", eyeOpen: 1.35, whiteAbove: PX(PAPA, 7), sleeveTug: 0.75, mouth: { w: PX(PAPA, 50), h: PX(PAPA, 35) }, armR: { pose: "H3", to: [-30, -112, 8], holding: 1 }, armL: { pose: "H4", to: [18, -40, 14] } }),
  },
};
// FIX-SOL1 23: Mama must not read as Resi: no freckles, dark brown hair in a low bun with one grey strand, an older face (fuller cheeks, a crease under each eye), pale blue gown
function mamaBun(x, y, r) { const [f, sh] = col("hairM");
  return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * 0.92)}" fill="${f}" stroke="${INK}" stroke-width="${IW}"/><path d="M${n(x - r * 0.7)},${n(y - r * 0.1)} Q${n(x)},${n(y - r * 0.9)} ${n(x + r * 0.7)},${n(y + r * 0.1)} M${n(x - r * 0.5)},${n(y + r * 0.5)} Q${n(x + r * 0.1)},${n(y)} ${n(x + r * 0.6)},${n(y + r * 0.45)}" fill="none" stroke="${sh}" stroke-width="0.6" stroke-linecap="round"/>`; }
function mamaHair(c) {
  HAIRM = true; let g; try { g = RESI.hairFront(c); } finally { HAIRM = false; }
  if (c.V.kind === "back") return g + mamaBun(0, 0.42 * c.ry, 4.4);
  if (c.V.kind === "side") return g;
  const rx = c.rx, ry = c.ry, fx = c.fx ?? 0;   // one grey strand from the parting down the hairline
  return g + `<path d="M${n(fx * rx * 0.3 - 0.8)},${n(-ry * 1.02)} Q${n(-rx * 0.62)},${n(-ry * 0.82)} ${n(-rx * 0.9)},${n(-ry * 0.18)}" fill="none" stroke="#d8d8e2" stroke-width="0.75" stroke-linecap="round"/>`;
}
function mamaFace(c) {
  const sk = mix(c.skS, "#7a4a3a", 0.3), ck = mix(c.skF, "#e07a7a", 0.4), xs = [c.xL ?? c.ex - 4.2, c.xR ?? c.ex + 4.2]; let g = "";
  for (const x of xs) g += `<ellipse cx="${n(x + (x < c.ex ? -0.2 : 0.2))}" cy="${n(c.mY - 1.5)}" rx="2.9" ry="2.4" fill="${ck}" opacity="0.24"/>`;   // fuller cheeks
  for (const x of xs) g += `<path d="M${n(x - 1.9)},${n(c.eyeY + 3.0)} Q${n(x)},${n(c.eyeY + 4.0)} ${n(x + 1.9)},${n(c.eyeY + 3.0)}" fill="none" stroke="${sk}" stroke-width="0.4" stroke-linecap="round"/>`;   // the crease under each eye
  return g;
}
// ---------------------------------------------------------------- MAMA
const MAMA = {
  id: "mama", h: 166, collar: 134, shW: 35, hip: 84, hipX: 5.4, ua: 27, fa: 27, hw: 9, armW: [3.5, 2.8, 2.4], wt: -1, shift: 3, ht: 15, rx: 10.9, ry: 12.9, ew: 2.7, eh: 2.4, neckW: 6.5, shDrop: 5, ankle: 6, breathAmp: 0.8, breathT: 4.2, hairRole: "hairM", iris: "#3a2a22", mw: 2.1, cuffCol: () => col("gownM")[1],
  defaults: { armL: { pose: "H1" }, armR: { pose: "H1" } },
  sleeve: () => col("gownM"),
  legSvg: (ctx, l) => { const [sk, ss] = col("skin"), [fe] = col("felt"); const side = ctx.kind === "side", fo = side ? ctx.facing * 3 : l.sg * 0.4;
    return tubeS([l.hp, l.kn, [l.an[0], l.an[1] - 1]], [4.4, 3.4, 2.4], col("gownM")[1], col("gownM")[1], ctx.key, { caps: [1, 0] }) + tubeS([[l.an[0], l.an[1] - 6], [l.an[0], -1.5]], [2.2, 2], sk, ss, ctx.key, { caps: [0, 1] }) +
      shp(`M${n(l.an[0] - 3.8 + fo)},-3.6 Q${n(l.an[0] - 4.4 + fo)},0 ${n(l.an[0] - 1.6 + fo)},0 L${n(l.an[0] + (side ? 7 * ctx.facing : 4) + fo)},0 Q${n(l.an[0] + (side ? 8 * ctx.facing : 4.8) + fo)},-2.4 ${n(l.an[0] + 3.4 + fo)},-3.6 Z`, fe, { w: IW }); },
  torso: (ctx) => { const [f, s] = col("gownM"), w = ctx.wsc, b = ctx.br, [sk, ss] = col("skin");
    const prof = [[-133, 7 * w], [-131, 17.6 * w], [-118, (16 + b * 0.5) * w], [-100, (16.6 + b * 0.4) * w], [-80, 19.5 * w], [-50, 22.5 * w], [-12, 25.8 * w]];
    let g = bodyS(prof, 0, f, s, ctx.key, 2.2);
    if (ctx.kind === "front" || ctx.kind === "3q") { g += shp(`M-5.8,-134 Q0,-129 5.8,-134 L1.6,-112 L-1.6,-112 Z`, sk, { w: IW });
      for (const sg of [-1, 1]) g += shp(`M${n(sg * 4.6)},-134.6 Q${n(sg * 11)},-133.5 ${n(sg * 13)},-128 L${n(sg * 4.4)},-106 L${n(sg * 2.4)},-109 Q${n(sg * 3.4)},-122 ${n(sg * 4.6)},-134.6 Z`, s, { w: IW }); }
    g += `<path d="M${n(-16.8 * w)},-96 Q0,-92.6 ${n(16.8 * w)},-96 L${n(16.8 * w)},-92 Q0,-88.6 ${n(-16.8 * w)},-92 Z" fill="${s}" stroke="${INK}" stroke-width="${IW}"/>`;
    if (ctx.kind === "front" || ctx.kind === "3q") g += shp(`M-1,-93 L-4.4,-82 L-1.8,-84 Z M1,-93 L4.6,-81.4 L1.8,-84 Z`, s, { w: 0.6 }) + dot(0, -93.6, 1.4, s);
    return g; },
  over: (ctx) => { const [hx, hy] = ctx.hc; if (ctx.kind === "back" || ctx.kind === "side") return mamaBun(hx - 1.2 * ctx.facing, hy + 0.9 * ctx.ry + 2.2, 4.4); return mamaBun(hx - ctx.rx * 0.55, hy + 0.9 * ctx.ry + 1.6, 3.9); },
  hairFront: (c) => mamaHair(c),
  faceExtra: (c) => mamaFace(c), faceExtraSide: () => "",
  poses: { stand: () => ({}), bed: () => ({ bed: true, eyeOpen: 0, mouth: "shut", breatheT: 4.2 }) },
};

for (const C of [FINI, PAPA, MAMA]) C.defaults = { ...C.defaults };
export const fini = (st = {}, t = 0) => figure(FINI, st, t);
export const papa = (st = {}, t = 0) => figure(PAPA, st, t);
export const mama = (st = {}, t = 0) => figure(MAMA, st, t);

// ---------------------------------------------------------------- NIKOLAUS
function crozier(x0, x1) {   // 196 high (top of the crook), crook 16 across: foot (x0, 0), pole to h 184
  const [gf, gs] = col("gold");
  let g = tubeS([[x0, 0], [x1, -184]], [1.2, 1.2], gf, gs, -1, { caps: [1, 0] });
  g += tubeS([[x1, -184], [x1, -189], [x1 + 1.8, -193.2], [x1 + 7.4, -194.8], [x1 + 13.6, -192], [x1 + 16, -186.8], [x1 + 14.2, -182.6]], [1.2, 1.2, 1.15, 1.1, 1.05, 1.0, 0.9], gf, gs, -1, { caps: [0, 1] });
  g += ell(x1 + 0.1, -150, 1.9, 1.0, gf) + ell(x1 + 0.3, -130, 1.7, 0.9, gf) + dot(x0, -1.2, 1.3, gs);
  return g;
}
// the golden book 30 x 22 x 5 (`#f2b632` / `#c98a1e`): open = two pages with broken, uneven scribble lines (no rows of equal dashes), one red tick at the guilty line; closed = the slab seen from its spine
function scribble(x0, y, wMax, seed) {   // one broken line of 2-4 uneven runs with gaps and a small wobble
  let d = "", x = x0; const runs = 2 + Math.floor(hash(seed) * 3);
  for (let i = 0; i < runs && x < x0 + wMax; i++) { const len = Math.min(x0 + wMax - x, 1.2 + hash(seed + i * 3.3 + 1) * 4.8), wy = (hash(seed + i * 5.7 + 2) - 0.5) * 0.5; d += `M${n(x)},${n(y)} q${n(len * 0.5)},${n(wy)} ${n(len)},${n(-wy * 0.6)} `; x += len + 0.5 + hash(seed + i * 2.1 + 3) * 1.1; }
  return d;
}
function goldBook(cx, cy, open, rot = 0, spine = 0) {   // origin = centre of the bottom edge on the palm (open) ; spine = 1: the book seen from its spine (5 wide, 30 tall) with the cover edges behind
  const [gf, gs] = col("gold"), [cr] = col("white"), [rd] = col("red"), W = 22 + 22 * open, h0 = 30; let g = "";
  if (spine) {
    g += shp(`M-2.6,-${h0} L2.6,-${h0} L2.6,0 L-2.6,0 Z`, gf) + `<path d="M0.6,-${h0} L2.6,-${h0} L2.6,0 L0.6,0 Z" fill="${gs}"/>`;
    for (const y of [-26, -18, -10, -4]) g += `<path d="M-2.6,${y} L2.6,${y}" stroke="${gs}" stroke-width="0.8"/>`;
    g += `<path d="M-2.6,-${h0} l-2.2,1.4 M-2.6,0 l-2.2,-1.4" stroke="${INK}" stroke-width="0.5"/>`;
    return `<g transform="translate(${n(cx)},${n(cy)}) rotate(${rot})">${g}</g>`;
  }
  g += shp(`M${n(-W / 2 - 1)},-${h0 + 1} L${n(W / 2 + 1)},-${h0 + 1} L${n(W / 2 + 1)},0 L${n(-W / 2 - 1)},0 Z`, gf);
  g += `<path d="M${n(-W / 2 - 1)},0 L${n(W / 2 + 1)},0 L${n(W / 2 + 0.2)},5 L${n(-W / 2 - 0.2)},5 Z" fill="${gs}" stroke="${INK}" stroke-width="${IW}"/>`;   // the 5 thick page block
  if (open > 0.05) {
    for (const sg of [-1, 1]) { g += `<path d="M${n(sg * 0.6)},-${h0 - 1.2} L${n(sg * (W / 2 - 0.6))},-${h0 - 1.2} L${n(sg * (W / 2 - 0.6))},-1.2 L${n(sg * 0.6)},-1.2 Z" fill="${cr}" stroke="${INK}" stroke-width="0.5"/>`;
      let d = ""; for (let i = 0; i < 9; i++) { const y = -(h0 - 4.2) + i * 3.0, w2 = (W / 2 - 3.6), x0 = sg > 0 ? 2 : -2 - w2 * (0.55 + 0.45 * hash(i * 3 + 7)); d += scribble(sg > 0 ? 2 : x0, y, w2 * (0.55 + 0.45 * hash(i * 3 + (sg > 0 ? 1 : 7))), i * 11 + (sg > 0 ? 1 : 5)); }
      g += `<path d="${d}" fill="none" stroke="#8a7a68" stroke-width="0.55" stroke-linecap="round"/>`; }
    g += `<path d="M${n(2.2)},${n(-(h0 - 4.2) + 5 * 3.0)} l-2.4,0.3 l0.7,-1.2" fill="none" stroke="${rd}" stroke-width="0.9" stroke-linecap="round" transform="translate(${n(W / 2 - 6)},0)"/>`;
    g += `<path d="M0,-${h0 - 1} L0,-1" stroke="${INK}" stroke-width="0.7"/>`;
  } else { g += `<path d="M${n(-W / 2 + 3)},${-h0 + 3} L${n(W / 2 - 3)},${-h0 + 3} L${n(W / 2 - 3)},-3 L${n(-W / 2 + 3)},-3 Z" fill="none" stroke="${INK}" stroke-width="0.6" opacity="0.7"/><path d="M0,${-h0 + 8} L0,-8 M-4,-19 L4,-19" stroke="${gs}" stroke-width="1.6"/>`; }
  return `<g transform="translate(${n(cx)},${n(cy)}) rotate(${rot})">${g}</g>`;
}
const NIKO = {
  id: "nikolaus", noRelax: true, h: 172, collar: 139, shW: 40, hip: 86, hipX: 6.4, ua: 28, fa: 28, hw: 10.5, armW: [3.6, 3.1, 2.7], rx: 10.5, ry: 13.2, ew: 2.5, eh: 1.8, neckW: 7, shDrop: 5.5, ankle: 6, breathAmp: 0.6, breathT: 3.4, iris: "#3a4a5a", browCol: "#cfc6d8", winkSide: -1, kneeFwd: 0, mw: 2.0,
  defaults: { lean: 6, armR: { pose: "H1" }, armL: { pose: "H1" }, glasses: 1 },
  sleeve: () => col("white"), handSkin: () => col("white"), cuffCol: () => col("gold")[0],
  legSvg: (ctx, l) => { const [f, s] = col("cord"), [bf, bs] = col("boot"), [wf] = col("white"), side = ctx.kind === "side", fo = side ? ctx.facing * 3 : l.sg * 0.4;
    return tubeS([[l.hp[0], -30], [l.an[0], -ankle0()], [l.an[0], -4]], [4.4, 3.6, 3.4], f, s, ctx.key, { caps: [0, 0] }) +
      shp(`M${n(l.an[0] - 4.2 + fo)},-6 Q${n(l.an[0] - 5 + fo)},0 ${n(l.an[0] - 2 + fo)},0 L${n(l.an[0] + (side ? 8.4 * ctx.facing : 4.6) + fo)},0 Q${n(l.an[0] + (side ? 9 * ctx.facing : 5.4) + fo)},-3 ${n(l.an[0] + 4.2 + fo)},-6 Z`, bf, { w: IW }) + `<path d="M${n(l.an[0] - 4 + fo)},-4.6 Q${n(l.an[0] + fo)},-2.4 ${n(l.an[0] + 4 + fo)},-5.6 L${n(l.an[0] + 4.2 + fo)},-6.4 L${n(l.an[0] - 4.2 + fo)},-6.4 Z" fill="${wf}" opacity="0.95"/>`; },
  propsBehind: (ctx) => { const S = ctx.S; if (S.staff === 0) return ""; const sx = S.staffInCrook ? ctx.A.R.E[0] + 2.4 : S.staffX ?? -23.5; return crozier(sx - (S.staffLean ?? 0) * 0.5, sx + (S.staffLean ?? 0) * 0.5); },
  torso: (ctx) => { const [af, as] = col("white"), [cf, cs] = col("nred"), [gf, gs] = col("gold"), w = ctx.wsc, b = ctx.br; let g = "";
    const alb = [[-137, 9.5 * w], [-135.5, 18.4 * w], [-110, (17.6 + b * 0.4) * w], [-80, 19.4 * w], [-40, 22.6 * w], [-8, 25.8 * w]];
    g += bodyS(alb, 0, af, as, ctx.key, 2);
    const cope = [[-140, 11 * w], [-137.5, 21.6 * w], [-120, (21.4 + b * 0.4) * w], [-80, 25 * w], [-40, 27.6 * w], [-22, 29 * w]];
    if (ctx.kind === "front" || ctx.kind === "3q") {
      const pan = (sg) => { const ks = kS(sg), o = cope.map(([y, v]) => [sg * v * ks, y]), inn = cope.map(([y, v], i) => [sg * (3.6 + (i / 5) * 8.4) * w * ks, y]); return { o, inn }; };
      for (const sg of [-1, 1]) { const { o, inn } = pan(sg), d = ptsD(sample(o, 5)) + " L" + sample(inn, 5).reverse().map(([x, y]) => `${n(x)},${n(y)}`).join(" L") + " Z";
        g += shp(d, cf, { w: OW, bb: bbox(o) }); const bw = 6 * w, ib = inn.map(([x, y]) => [x + sg * bw, y]);   // the 6 wide gold band down the front edge
        g += shp(ptsD(sample(inn, 5)) + " L" + sample(ib, 5).reverse().map(([x, y]) => `${n(x)},${n(y)}`).join(" L") + " Z", gf, { w: IW }); }
      g += `<path d="M${n(-21 * w)},-137 Q0,-131 ${n(21 * w)},-137 L${n(21 * w)},-133 Q0,-127 ${n(-21 * w)},-133 Z" fill="${gf}" stroke="${INK}" stroke-width="${IW}"/>`;
      g += `<path d="M${n(-27.6 * w)},-41 Q0,-38 ${n(27.6 * w)},-41" stroke="${cs}" stroke-width="0.7" fill="none"/>`;
    } else g += bodyS(cope, 0, cf, cs, ctx.key, 2) + `<path d="M${n(-21 * w)},-137 Q0,-131 ${n(21 * w)},-137" stroke="${gf}" stroke-width="3" fill="none"/>`;
    return g; },
  mid: (ctx) => { const S = ctx.S; let g = ""; if (S.book === 0) return g;
    if ((S.bookMode ?? "under") === "under") g += goldBook(S.bookUX ?? 15.5, S.bookUY ?? -81, 0, 0, 1);   // under the LEFT upper arm, spine forward, the forearm over it
    if (S.chains !== 0 && S.chainTo) { const f = ctx.A.L.W, u = ctx.A.L.u; for (const o of [-1, 1]) g += ringSvg(f[0] + u[0] * 5 + o * 2.2, f[1] + u[1] * 5 - o * 1.2, o * 20); }
    return g; },
  over: (ctx) => { const S = ctx.S; if (S.book === 0 || S.bookMode !== "open") return ""; return goldBook(S.bookX ?? 13, S.bookY ?? -113, S.bookOpen ?? 1, 0); },
  post: (ctx, toPx) => { const S = ctx.S; if (S.chains === 0) return ""; const f = toPx([ctx.A.L.W[0] + ctx.A.L.u[0] * 5, ctx.A.L.W[1] + ctx.A.L.u[1] * 5]), F = ctx.px2cm(f); let g = "";
    const T = S.chainTo ?? [null, null], tug = S.tug ?? 0;
    [-1, 1].forEach((o, i) => { const tg = T[i] ? ctx.px2cm([T[i].x, T[i].y]) : [F[0] + o * 5, F[1] + 26]; g += chainCm(F[0] + o * 1.4, F[1] + 1, tg[0], tg[1], T[i] ? (S.chainSag ?? 15) : 4, T[i] ? 0 : 1); });   // each chain runs to its collar (220 long, sagging 15) or hangs with its ring
    return g; },
  anchors: (ctx, toPx) => ({ fist: toPx([ctx.A.L.W[0] + ctx.A.L.u[0] * 5, ctx.A.L.W[1] + ctx.A.L.u[1] * 5]), staffTop: toPx([(ctx.S.staffX ?? -27) + 5, -196]), bookCentre: toPx([ctx.S.bookX ?? 13, (ctx.S.bookY ?? -113) - 15]) }),
  hairBack: (c) => { if (c.V.kind === "front") return ""; const [gf] = col("gold"), [rf] = col("nred"); return shp(`M${n(-c.rx * 0.2 * c.sg - 3)},${n(-c.ry * 1.05)} L${n(-c.rx * 0.9 * c.sg - 3)},${n(c.ry * 1.9)} L${n(-c.rx * 0.9 * c.sg + 2)},${n(c.ry * 1.9)} L${n(-c.rx * 0.2 * c.sg + 2)},${n(-c.ry * 1.05)} Z`, rf, { w: IW }) + `<path d="M${n(-c.rx * 0.9 * c.sg - 3)},${n(c.ry * 1.9)} h5 v1.4 h-5 Z" fill="${gf}"/>`; },
  hairFront: (c) => { const [wf, ws] = col("white"), [rf, rs] = col("nred"), [gf, gs] = col("gold"), rx = c.rx, ry = c.ry, base = -ry * 1.05, S = c.S; let g = "";
    if (c.V.kind === "front" || c.V.kind === "3q") g += capHair({ rx, ry, fx: c.fx, hl: 0.55 * ry, fill: wf, shade: ws, key: c.V.key, side: 0.35 });
    else if (c.V.kind === "back") g += shp(`M${n(-rx - 0.7)},${n(0.5 * ry)} C${n(-rx * 1.14)},${n(-ry * 1.5)} ${n(rx * 1.14)},${n(-ry * 1.5)} ${n(rx + 0.7)},${n(0.5 * ry)} Q0,${n(0.9 * ry)} ${n(-rx - 0.7)},${n(0.5 * ry)} Z`, wf);
    else g += shp(`M${n(-rx * 0.94 * c.sg)},${n(0.45 * ry)} C${n(-rx * 1.2 * c.sg)},${n(-ry * 1.6)} ${n(rx * 1.2 * c.sg)},${n(-ry * 1.55)} ${n(rx * 0.98 * c.sg)},${n(-0.3 * ry)} Q${n(rx * 0.4 * c.sg)},${n(-0.6 * ry)} ${n(-rx * 0.1 * c.sg)},${n(-0.1 * ry)} Q${n(-rx * 0.6 * c.sg)},${n(0.2 * ry)} ${n(-rx * 0.94 * c.sg)},${n(0.45 * ry)} Z`, wf);
    // the mitre: 32 tall (base at the skull top h 172, tip h 204), 24 wide, gold band at the base, gold cross and titulus
    const mw = 12, mt = base - 32, mb = base + 0.4;
    g += shp(`M${-mw},${n(mb)} Q${n(-mw * 0.92)},${n(base - 16)} 0,${n(mt)} Q${n(mw * 0.92)},${n(base - 16)} ${mw},${n(mb)} Z`, rf, { w: OW, shade: `M${n(c.V.key < 0 ? mw : -mw)},${n(mb)} Q${n((c.V.key < 0 ? 1 : -1) * mw * 0.92)},${n(base - 16)} 0,${n(mt)} L0,${n(mb)} Z`, shadeCol: rs, bb: [-mw, mt, mw, mb] });
    g += `<path d="M${-mw},${n(mb)} L${mw},${n(mb)} L${mw},${n(mb - 4.4)} L${-mw},${n(mb - 4.4)} Z" fill="${gf}" stroke="${INK}" stroke-width="${IW}"/>`;
    if (c.V.kind !== "back") g += `<path d="M0,${n(mb - 4.4)} L0,${n(mt + 3)}" stroke="${gf}" stroke-width="2.2"/><path d="M0,${n(base - 20)} v8 M-3,${n(base - 16.6)} h6" stroke="${gf}" stroke-width="1.7" stroke-linecap="square"/>`;
    // glasses
    if (c.V.kind === "front" || c.V.kind === "3q") { const gy = c.eyeY + 3 * (S.overGlasses ?? 0) + 0.2, lr = 2.3, gg = c.S.glasses === 0 ? "" : `<circle cx="${n(c.xL)}" cy="${n(gy)}" r="${lr}" fill="#dfe9ff" fill-opacity="0.18" stroke="${gf}" stroke-width="0.8"/><circle cx="${n(c.xR)}" cy="${n(gy)}" r="${lr}" fill="#dfe9ff" fill-opacity="0.18" stroke="${gf}" stroke-width="0.8"/><path d="M${n(c.xL + lr)},${n(gy)} Q${n(c.ex)},${n(gy - 1.4)} ${n(c.xR - lr)},${n(gy)}" fill="none" stroke="${gf}" stroke-width="0.7"/><path d="M${n(c.xL - lr)},${n(gy)} L${n(-rx - 0.4)},${n(gy - 0.3)} M${n(c.xR + lr)},${n(gy)} L${n(rx + 0.4)},${n(gy - 0.3)}" stroke="${gf}" stroke-width="0.7"/>`; g += gg; }
    return g; },
  faceBelow: (c) => { const [wf, ws] = col("white"), rx = c.rx, ry = c.ry; if (c.V.kind === "back") return "";
    if (c.V.kind === "side") { const sg = c.sg; return shp(`M${n(-rx * 0.5 * sg)},${n(0.1 * ry)} Q${n(rx * 0.7 * sg)},${n(0.3 * ry)} ${n(rx * 1.0 * sg)},${n(0.52 * ry)} Q${n(rx * 1.0 * sg)},${n(ry + 8)} ${n(rx * 0.3 * sg)},${n(ry + 22)} Q${n(-rx * 0.5 * sg)},${n(ry + 8)} ${n(-rx * 0.9 * sg)},${n(0.3 * ry)} Z`, wf, { w: OW }); }
    const fxx = c.fx * rx * 0.4;
    return shp(`M${n(-rx * 0.99)},${n(0.05 * ry)} Q${n(-rx * 1.04)},${n(0.9 * ry)} ${n(-rx * 0.6)},${n(ry + 8)} Q${n(-rx * 0.3 + fxx)},${n(ry + 18)} ${n(fxx)},${n(ry + 22)} Q${n(rx * 0.3 + fxx)},${n(ry + 18)} ${n(rx * 0.6)},${n(ry + 8)} Q${n(rx * 1.04)},${n(0.9 * ry)} ${n(rx * 0.99)},${n(0.05 * ry)} Q${n(rx * 0.7)},${n(0.42 * ry)} ${n(fxx)},${n(0.46 * ry)} Q${n(-rx * 0.7)},${n(0.42 * ry)} ${n(-rx * 0.99)},${n(0.05 * ry)} Z`, wf, { w: OW, shade: `M${n(c.V.key < 0 ? rx : -rx)},${n(0.3 * ry)} Q${n((c.V.key < 0 ? 1 : -1) * rx * 0.6)},${n(ry + 8)} ${n(fxx)},${n(ry + 22)} Q${n((c.V.key < 0 ? 1 : -1) * rx * 0.2)},${n(ry + 6)} ${n((c.V.key < 0 ? 1 : -1) * rx * 0.5)},${n(0.3 * ry)} Z`, shadeCol: ws }); },
  faceExtra: (c) => { const [wf, ws] = col("white"), lift = (c.S.talk ?? 0) * 0.8; let g = "";
    for (const sg of [-1, 1]) { const x = (sg < 0 ? c.xL : c.xR) + sg * (sg < 0 ? c.wL : c.wR) * 0.95; g += `<path d="M${n(x)},${n(c.eyeY + 0.2)} l${n(sg * 1.8)},-0.7 M${n(x)},${n(c.eyeY + 1.2)} l${n(sg * 1.9)},0.3 M${n(x)},${n(c.eyeY + 2.2)} l${n(sg * 1.6)},1.2" stroke="${mix(c.skS, INK, 0.4)}" stroke-width="0.4" fill="none"/>`; }
    const mx = c.ex, my = c.mY - 1.1 - lift; g += shp(`M${n(mx - 6.6)},${n(my + 0.8)} Q${n(mx - 3)},${n(my - 1.8)} ${n(mx)},${n(my - 0.4)} Q${n(mx + 3)},${n(my - 1.8)} ${n(mx + 6.6)},${n(my + 0.8)} Q${n(mx + 3)},${n(my + 1.8)} ${n(mx)},${n(my + 1.1)} Q${n(mx - 3)},${n(my + 1.8)} ${n(mx - 6.6)},${n(my + 0.8)} Z`, wf, { w: 0.7 });   // the moustache is its own shape; talk lifts it 0.8
    return g; },
  poses: {   // every cell its own arms (Fable 22); the staff in the RIGHT hand, the rings in the LEFT fist, the book under the LEFT arm
    stand: () => ({ staff: 1, book: 1, bookMode: "under", armR: { pose: "H2", to: [-23.5, -84], holding: 1 }, armL: { pose: "H2", to: [12, -100, 8], holding: 1 } }),
    door: () => ({ staff: 1, book: 1, bookMode: "under", armR: { pose: "H2", to: [-23.5, -84], holding: 1 }, armL: { pose: "H2", to: [12, -100, 8], holding: 1 } }),
    fist: () => ({ staff: 0, book: 1, bookMode: "under", armR: { pose: "H1" }, armL: { pose: "H2", to: [8, -106, 12], holding: 1 } }),
    fistTug: () => ({ staff: 0, book: 1, bookMode: "under", tug: 1, armR: { pose: "H1" }, armL: { pose: "H2", to: [8, -93, 6], holding: 1 } }),
    wink: () => ({ staff: 1, book: 1, wink: 1, winkSide: -1, headTilt: 6, armR: { pose: "H2", to: [-23.5, -84], holding: 1 }, armL: { pose: "H2", to: [11, -98, 8], holding: 1 } }),
    book: () => ({ staff: 1, staffInCrook: 1, book: 1, bookMode: "open", bookOpen: 1, bookX: 15, bookY: -118, overGlasses: 1, headNod: 14, lookY: -0.8, headTilt: 0, armL: { pose: "H4", to: [12, -112, 8] }, armR: { pose: "H7", to: [18, -131, 8], holding: 1, pole: [0.2, 1] }, chains: 0 }),
    final: () => ({ staff: 1, book: 1, bookMode: "under", armR: { pose: "H2", to: [-23.5, -84], holding: 1 }, armL: { pose: "H2", to: [19, -87, 6], holding: 1 } }),
  },
};
const ankle0 = () => 8;
NIKO.legsHidden = null;
export const nikolaus = (st = {}, t = 0) => figure(NIKO, st, t);

// ---------------------------------------------------------------- the two COSTUME Krampuses (village men in sheepskin + wooden masks)
const MASK_O = [[-12, -14], [-6, -16.6], [0, -17], [6, -16.6], [12, -14], [13.5, -3], [10, 9], [5, 17], [-5, 17], [-10, 9], [-13.5, -3]];
function furScallops(clipD, bb, shadeCol, step = 2.7) {
  const id = uid("fu"); let g = `<clipPath id="${id}"><path d="${clipD}"/></clipPath><g clip-path="url(#${id})" fill="none" stroke="${shadeCol}" stroke-width="0.45" opacity="0.9">`;
  let r = 0; for (let y = bb[1] + 1.5; y < bb[3] + 2; y += 2.3, r++) { let d = ""; for (let x = bb[0] + (r % 2 ? step / 2 : 0); x < bb[2] + 1; x += step) d += `M${n(x)},${n(y)} a${n(step / 2)},${n(step / 2)} 0 0 0 ${n(step)},0 `; g += `<path d="${d}"/>`; }
  return g + "</g>";
}
function cowbell(x, y, ang) {   // brass, 14 tall x 11 wide, hangs from (x, y)
  const [bf, bs] = col("brass");
  return `<g transform="translate(${n(x)},${n(y)}) rotate(${n(ang)})"><path d="M-1.4,0 L-1.4,1.6 M1.4,0 L1.4,1.6" stroke="${col("leather")[0]}" stroke-width="1.2"/>` + shp(`M-2.6,1.6 L2.6,1.6 L3.6,10 Q5.6,12 5.5,14 L-5.5,14 Q-5.6,12 -3.6,10 Z`, bf, { w: IW, shade: `M1.4,1.6 L2.6,1.6 L3.6,10 Q5.6,12 5.5,14 L2.4,14 Z`, shadeCol: bs }) + `<path d="M-5.5,13.8 L5.5,13.8" stroke="${INK}" stroke-width="0.6"/>` + dot(0, 14.4, 1.2, bs) + `</g>`;
}
function birchRod9(x, y, ang) {   // 9 twigs, 70 long, tied at (x, y) pointing up
  const [bf, bs] = col("birch"); let g = `<g transform="translate(${n(x)},${n(y)}) rotate(${n(ang)})">`;
  for (let i = 0; i < 9; i++) { const a = (i - 4) * 2.6 * D, Lg = 70 - Math.abs(i - 4) * 1.5, ex = Math.sin(a) * Lg, ey = -Math.cos(a) * Lg, b = (hash(i * 3) - 0.5) * 4;
    g += `<path d="M0,0 Q${n(ex * 0.5 + b)},${n(ey * 0.5)} ${n(ex)},${n(ey)}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/><path d="M0,0 Q${n(ex * 0.5 + b)},${n(ey * 0.5)} ${n(ex)},${n(ey)}" fill="none" stroke="${bf}" stroke-width="0.9" stroke-linecap="round"/><path d="M${n(ex)},${n(ey)} l${n((hash(i) - 0.5) * 3)},-4" stroke="${bf}" stroke-width="0.6"/>`; }
  return g + `<rect x="-2.2" y="-6" width="4.4" height="4" fill="${col("tongue")[0]}" stroke="${INK}" stroke-width="0.6"/></g>`;
}
function basket(x, y, shake, t) {   // honey wicker, 40 wide at the rim, 34 deep, empty; origin = rim centre
  const [wf, ws] = col("wicker"), o = shake * 3 * Math.sin(2 * Math.PI * 4 * t);
  let g = `<g transform="translate(${n(x + o)},${n(y)})">`;
  g += shp(`M-20,0 L-14,34 Q0,37 14,34 L20,0 Z`, wf, { w: OW, shade: `M20,0 L14,34 Q8,35.5 4,36 L10,0 Z`, shadeCol: ws });
  g += `<clipPath id="${uid("bk")}"/>`;
  for (let r = 1; r < 8; r++) g += `<path d="M${n(-20 + r * 0.7)},${n(r * 4.2)} Q0,${n(r * 4.2 + 2)} ${n(20 - r * 0.7)},${n(r * 4.2)}" fill="none" stroke="${r % 2 ? ws : mix(wf, "#ffffff", 0.3)}" stroke-width="0.9"/>`;
  for (let c = -4; c <= 4; c++) g += `<path d="M${n(c * 4.4)},2 L${n(c * 3.2)},34" stroke="${ws}" stroke-width="0.4" opacity="0.7"/>`;
  g += ell(0, 0, 20, 4.6, mix(wf, "#000000", 0.2), { w: OW }) + ell(0, 0.4, 17.8, 3.3, "#3a2410", { w: 0.5 }) + `<path d="M-20,0 A20,4.6 0 0 0 20,0" fill="none" stroke="${mix(wf, "#ffffff", 0.2)}" stroke-width="1.6"/>`;
  return g + `</g>`;
}
// the fur hood: a ruff 6 round the mask, in round tufts (Fable 15)
function ruffOf(suit) { const [f, s] = col(suit), poly = MASK_O.map(([x, y]) => { const l = Math.hypot(x, y) || 1; return [x + x / l * 6, y + y / l * 6]; }); return furShape(poly, f, s, null, 2) + furTufts(scallop(poly, 6, 2, 2), [-19.5, -23, 19.5, 23], mix(s, INK, 0.3), 10, 4); }
function mkCostume(which) {
  const A = which === "A", suit = A ? "suitA" : "suitB", mask = A ? "maskA" : "maskB", C = {
    id: A ? "costumeA" : "costumeB", h: A ? 178 : 170, collar: A ? 145 : 138, shW: A ? 54 : 58, hip: A ? 91 : 85, hipX: A ? 8.6 : 9.4, ua: 30, fa: 29, hw: 12, armW: [6.5, 6.2, 5.8], fur: true, wt: A ? 1 : -1, shift: 3, ht: A ? -18 : 16, rx: 10.5, ry: 13.4, ew: 2.6, eh: 2.2, neckW: 8, shDrop: 6, ankle: 7, breathAmp: 0.4, breathT: 3.2, hairRole: "hairP", iris: "#3a2a22", kneeFwd: 3, mw: 2.2, mask, suit, noEars: false,
    defaults: { armL: { pose: "H1" }, armR: { pose: "H1" } },
    sleeve: () => col(suit), cuffCol: () => col(suit)[1], handSkin: () => col(suit),
    legSvg: (ctx, l) => { const [f, s] = col(suit), side = ctx.kind === "side", fo = side ? ctx.facing * 3.4 : l.sg * 0.4, sc = l.lead ? 1.25 : 1; let g = "";
      const furLeg = (pts) => { const T = tube(pts, [8.5, 7.4, 6.5], ctx.key, [1, 0]); return furShape(T.poly, f, s, T.shade, l.sg > 0 ? 11 : 17); };   // legs in fur 17 to 13 (v1: bare trouser tubes)
      if (A) { const [jf, js] = col("jeans"), [sn] = col("sneak"), [mg] = col("stripe");
        g += tubeS([[l.an[0], l.an[1] - 6.6], [l.an[0], l.an[1] - 1.2]], [3.8, 3.6], jf, js, ctx.key, { caps: [0, 0] }) + furLeg([l.hp, l.kn, [l.an[0], l.an[1] - 6]]);
        g += `<g transform="translate(${n(l.an[0] + fo)},0) scale(${sc})">` + shp(`M-4.6,${n(l.an[1] - 1.2 + 0)} Q-5.2,0 -2,0 L${side ? 9 * ctx.facing : 5.4},0 Q${side ? 10 * ctx.facing : 6.2},-3.2 4.6,${n(l.an[1] - 1.2)} Z`, sn, { w: IW }) + [0, 1, 2].map((i) => `<path d="M${n(-4 + i * 0.1)},${n(-1.2 - i * 1.3)} l2.2,${n(-1.1)}" stroke="${mg}" stroke-width="0.8"/>`).join("") + `<path d="M-2.2,${n(l.an[1] - 0.4)} l1.4,1.2 l1.6,-1.2" stroke="${INK}" stroke-width="0.45" fill="none"/>` + (l.sg === 1 ? `<path d="M1,${n(l.an[1] - 0.4)} q2.6,1.4 2.2,4 q-0.2,1.6 -1.6,2" stroke="${sn}" stroke-width="0.9" fill="none"/><circle cx="1.6" cy="${n(l.an[1] + 6.4)}" r="0.7" fill="#9bb0d8"/>` : "") + `</g>`;
      } else { const [bf, bs] = col("boot");
        g += furLeg([l.hp, l.kn, [l.an[0], l.an[1] - 4]]);
        g += `<g transform="translate(${n(l.an[0] + fo)},0)">` + shp(`M-5.4,${n(l.an[1] - 4)} Q-6,0 -2.4,0 L${side ? 9.6 * ctx.facing : 6},0 Q${side ? 10.4 * ctx.facing : 6.8},-3 5.4,${n(l.an[1] - 4)} Z`, bf, { w: IW }) + `</g>`; }
      return g; },
    back: (ctx) => ctx.S.rod !== 0 && A ? "" : "",
    torso: (ctx) => { const [f, s] = col(suit), w = ctx.wsc, b = ctx.br, [lf, ls] = col("leather"), [br] = col("brass"); let g = "";
      const prof = A ? [[-143, 11 * w], [-141, 26.8 * w], [-126, (22.6 + b * 0.3) * w], [-108, 17.8 * w], [-92, 19 * w]] : [[-136, 12 * w], [-134, 28.8 * w], [-118, (27.6 + b * 0.4) * w], [-100, 26.6 * w], [-92, 25.6 * w]];
      const bd = body(prof, 0, ctx.key, 0), lx = bd.L[bd.L.length - 1][0], rx_ = bd.R[bd.R.length - 1][0], hemN = Math.max(3, Math.round((rx_ - lx) / 6)), hem = Array.from({ length: hemN - 1 }, (_, i) => [lerp(lx, rx_, (i + 1) / hemN), -(85 + 7 * hash(i * 2.7 + (A ? 1 : 9)))]);   // hem ragged at h 85-92
      const poly = [...bd.L, ...hem, ...bd.R.slice().reverse()]; g += furShape(poly, f, s, bd.shade, A ? 4 : 6) + furTufts(scallop(poly, 6, 2, 4), bd.bb, mix(s, INK, 0.3), 14, A ? 3 : 8);
      const by = A ? -100 : -96, bwid = (A ? 18.4 : 26.2) * w;
      g += `<path d="M${n(-bwid)},${by} Q0,${by + 1.2} ${n(bwid)},${by} L${n(bwid)},${by + 9} Q0,${by + 10.2} ${n(-bwid)},${by + 9} Z" fill="${lf}" stroke="${INK}" stroke-width="${IW}"/>`;   // the 9 cm belt
      if (ctx.kind === "front" || ctx.kind === "3q") g += `<rect x="-2.2" y="${by + 2}" width="4.4" height="5.4" rx="0.6" fill="${br}" stroke="${INK}" stroke-width="0.5"/><rect x="-1" y="${by + 3.2}" width="2" height="3" fill="none" stroke="${INK}" stroke-width="0.4"/>`;
      if (ctx.kind === "back") g += `<path d="M0,${A ? -141 : -134} L0,${by}" stroke="${INK}" stroke-width="0.7"/><rect x="-0.9" y="${A ? -139 : -132}" width="1.8" height="3" fill="${br}" stroke="${INK}" stroke-width="0.4"/>`;
      const ang = 30 * (ctx.S.lunge ?? 0) + (ctx.S.bellSwing ?? 0) * 18 * Math.sin(2 * Math.PI * 2 * ctx.t) * (1 - (ctx.S.freeze ?? 0)), bxo = (A ? 11 : 15) * w;
      if (ctx.kind !== "side") { g += cowbell(-bxo, by + 9.2, -ang) + cowbell(bxo, by + 9.2, ang); } else g += cowbell(0, by + 9.2, ang * ctx.facing);
      // dog collar + striped scarf at the neck
      const ride = ctx.S.collarRide ?? 0, cy = -C.collar + 0.6 - ride, [r1] = col("tongue"), [r2] = col("pipe");
      g += `<path d="M${n(-5.6 * Math.max(0.6, w))},${n(cy - 2)} L${n(5.6 * Math.max(0.6, w))},${n(cy - 2)} L${n(5.6 * Math.max(0.6, w))},${n(cy + 1.6)} Q0,${n(cy + 3)} ${n(-5.6 * Math.max(0.6, w))},${n(cy + 1.6)} Z" fill="${lf}" stroke="${INK}" stroke-width="${IW}"/>`;
      const scy = cy - 2; g += `<path d="M${n(-5.8 * Math.max(0.6, w))},${n(scy - 2.4)} L${n(5.8 * Math.max(0.6, w))},${n(scy - 2.4)} L${n(5.8 * Math.max(0.6, w))},${n(scy)} L${n(-5.8 * Math.max(0.6, w))},${n(scy)} Z" fill="${r2}" stroke="${INK}" stroke-width="${IW}"/>` + [-3.6, -1.2, 1.2, 3.6].map((x, i) => `<rect x="${n(x * Math.max(0.6, w) - 0.5)}" y="${n(scy - 2.4)}" width="1.1" height="2.4" fill="${i % 2 ? r1 : r2}"/>`).join("");
      if (ctx.kind === "front" || ctx.kind === "3q") g += `<rect x="-1.4" y="${n(cy - 1.8)}" width="2.8" height="3" rx="0.4" fill="${br}" stroke="${INK}" stroke-width="0.4"/><circle cx="0" cy="${n(cy + 3.3)}" r="1.5" fill="none" stroke="${br}" stroke-width="0.8"/>`;
      return g; },
    propsBehind: (ctx) => { const S = ctx.S; if (S.tool === 0) return ""; const sp = S.armR ?? {}, to = sp.to ?? [-(C.shW / 2 + 0.4), -C.collar + 6 + 0.97 * (C.ua + C.fa)];
      if (A) return birchRod9(to[0] * ctx.cl + (sp.to ? 0 : 0), to[1] + 5, S.rodAng ?? -4);
      return S.basket === 0 || S.shake ? "" : basket(S.basketX ?? to[0] * 0, S.basketY ?? to[1] + 8, 0, ctx.t); },
    mid: (ctx) => !A && ctx.S.shake ? basket(ctx.S.basketX ?? 0, ctx.S.basketY ?? -102, ctx.S.shake, ctx.t) : "",
    hairBack: (c) => ruffOf(suit),
    hairFront: (c) => { const [hf, hs] = col("hairP"), S = c.S, up = S.maskUp ?? 0; let g = "";
      const hyHead = -(C.h - 1.05 * C.ry), my = -(C.collar + 19) - hyHead;
      if (c.V.kind === "back") g += ruffOf(suit);
      if (c.V.kind === "front" || c.V.kind === "3q") g += capHair({ rx: c.rx, ry: c.ry, fx: c.fx, hl: 0.76 * c.ry, fill: hf, shade: hs, key: c.V.key });
      return g + maskSvg(C, c, my, up); },
    faceBelow: (c) => A ? "" : "",
    armOver: (ctx, sg, a) => { const [lf] = col("leather"); let g = ""; for (const o of [-1, 0, 1]) { const px = -a.u[1] * o * C.hw * 0.27, py = a.u[0] * o * C.hw * 0.27, tx = a.W[0] + a.u[0] * C.hw * 1.0 + px, ty = a.W[1] + a.u[1] * C.hw * 1.0 + py; g += `<ellipse cx="${n(tx)}" cy="${n(ty)}" rx="1.1" ry="1.7" transform="rotate(${n(Math.atan2(a.u[0], -a.u[1]) / D)} ${n(tx)} ${n(ty)})" fill="${lf}" stroke="${INK}" stroke-width="0.4"/>`; } return g; },
    anchors: (ctx, toPx) => ({ collar: toPx([0, -C.collar + 3.3 - (ctx.S.collarRide ?? 0)]), maskCentre: toPx([0, -(C.collar + 19)]), eyeL: toPx([-4.5, -(C.collar + 19) - 3.6]), eyeR: toPx([4.5, -(C.collar + 19) - 3.6]), fist: toPx(ctx.A.L.W), fistR: toPx(ctx.A.R.W) }),
    poses: {
      stand: () => ({}),
      // shot 6: torso 25 forward, BOTH arms up and forward with the mitts open at head height, the lead sneaker 40 ahead, the bells swung 30 deg
      lunge: () => ({ stance: "lunge", leadSide: -1, view: 60, lean: 25, lunge: 1, relax: 0, armL: { pose: "H4", toW: [26, -163, 30] }, armR: { pose: "H4", toW: [-26, -166, 32] }, tool: 0 }),
      tug: () => ({ lean: -6, collarRide: 3, freeze: 1, armL: { pose: "H1" }, armR: { pose: "H1" }, tool: 0 }),
      shake: (st, t) => ({ lean: 40, shake: 1, armL: { pose: "H3", to: [19, -100, 14], holding: 1 }, armR: { pose: "H3", to: [-19, -100, 14], holding: 1 }, basketX: 0, basketY: -100, view: "3q" }),
      maskUp: () => ({ maskUp: 1, tool: A ? 1 : 0, armR: { pose: "H2", to: [-27, -92], holding: 1 } }),
    },
  };
  if (A) C.defaults = { armR: { pose: "H2", to: [-27, -92], holding: 1 }, armL: { pose: "H1" }, tool: 1 }; else C.defaults = { armR: { pose: "H2", to: [-30, -92], holding: 1 }, armL: { pose: "H1" }, tool: 1, basketX: -30, basketY: -90 };
  return C;
}
function maskSvg(C, c, my, up) {
  const S = c.S, [mf, ms] = col(C.mask), [hf, hs] = col("horn"), [br] = col("brass"), [lf] = col("leather"), [tg] = col("tongue"), kind = c.V.kind, fx = c.fx, sg = c.sg, mid = mix(mf, ms, 0.4);
  const k = kind === "3q" || (kind === "front" && Math.abs(fx) > 0.05) ? 1 - 0.28 * Math.abs(fx) : 1, xo = fx * 3;
  const freeze = S.freeze ?? 0, flap = (S.tongueFlap ?? 0.3) * (1 - freeze), tAng = flap * 22 * Math.sin(2 * Math.PI * 2 * c.tm), look = S.eyesIn ?? 0, bl = S.blink ?? 0;
  let g = `<g transform="translate(0,${n(my - up * 17)}) rotate(${n(-14 * up)} 0 17)">`;
  const horn = (s1) => { const pts = [[s1 * 8, -14], [s1 * 15, -24], [s1 * 14.4, -34], [s1 * 10.6, -40]]; let h = tubeS(pts, [2.5, 2.0, 1.2, 0.2], hf, hs, c.V.key, { caps: [1, 1] }); for (const u of [0.25, 0.5, 0.75]) { const q = sample(pts, 6)[Math.round(u * 18)]; h += `<path d="M${n(q[0] - 1.8)},${n(q[1])} l3.6,0" stroke="${hs}" stroke-width="0.5"/>`; } return h + dot(s1 * 8.4, -13.2, 0.9, br) + `<circle cx="${n(s1 * 8.4)}" cy="-13.2" r="0.9" fill="none" stroke="${INK}" stroke-width="0.35"/>`; };
  if (kind === "back") { g += horn(-1) + horn(1) + `<path d="M-13.4,-5 L13.4,-5 L13.4,-2 L-13.4,-2 Z" fill="${lf}" stroke="${INK}" stroke-width="0.6"/><rect x="-1.6" y="-5.6" width="3.2" height="4.2" fill="${br}" stroke="${INK}" stroke-width="0.5"/>`; return g + `</g>`; }
  if (kind === "side") {   // a carved wooden beak, 12 deep: brow ridge, hooked nose 6, jaw, painted teeth and the leather tongue flap on its rivet
    const P = [[-3, -17], [2, -18], [6.5, -14.5], [8, -12.6], [5, -10.5], [6.4, -6], [11.5, -1], [12, 1.6], [9, 2], [7.2, 3], [9, 5.2], [8.6, 9.6], [9.4, 12], [7, 17], [-2, 17.4]].map(([x, y]) => [x * sg, y]);
    g += `<path d="${ptsD(P, true)}" transform="translate(${n(-sg * 0.5)},1)" fill="#0e0818" opacity="0.4"/>` + horn(-sg * 0.5);
    g += `<path d="M${n(-3 * sg)},-5 l${n(-2.2 * sg)},0 M${n(-3 * sg)},3 l${n(-2.2 * sg)},0" stroke="${lf}" stroke-width="2.5"/>` + shp(ptsD(P, true), mf, { shade: ptsD([P[0], P[1], P[2], P[4], P[5], P[13], P[14]], true), shadeCol: ms });
    g += `<path d="M${n(P[3][0])},${n(P[3][1])} L${n(P[4][0])},${n(P[4][1])}" stroke="${INK}" stroke-width="0.7"/><path d="M${n(5.2 * sg)},-14.6 L${n(6.2 * sg)},-9" stroke="#fff" stroke-width="0.9" opacity="0.6"/>`;
    g += `<circle cx="${n(4.4 * sg)}" cy="-8" r="1.6" fill="#0e0818" stroke="${INK}" stroke-width="0.5"/><ellipse cx="${n(4.6 * sg)}" cy="-8" rx="1.1" ry="0.8" fill="#f3ede6"/><circle cx="${n(4.8 * sg)}" cy="-8" r="0.5" fill="#3a2a22"/>`;
    for (let i = 0; i < 3; i++) g += `<path d="M${n(8.9 * sg)},${n(5.8 + i * 1.3)} l${n(-2.2 * sg)},0.55 l${n(2.2 * sg)},0.7 Z" fill="#efe6c8" stroke="${INK}" stroke-width="0.25"/>`;
    g += `<g transform="translate(${n(8.7 * sg)},10.2) rotate(${n(tAng + 180 * up * 0.0)})"><rect x="-1.1" y="0" width="2.2" height="14" rx="1" fill="${tg}" stroke="${INK}" stroke-width="0.5"/><circle r="0.6" fill="${br}"/></g>`;
    return g + `</g>`;
  }
  const O = MASK_O.map(([x, y]) => [x * k + xo, y]), cid = uid("mk"), tx = (x) => x * k + xo, poly = (pts) => ptsD(pts.map(([x, y]) => [tx(x), y]), true);
  g += `<path d="${ptsD(O, true)}" transform="translate(0.7,1.1)" fill="#0e0818" opacity="0.45"/>`;   // the 3 cm gap: a dark shadow under the standing-off mask
  for (const s1 of [-1, 1]) g += `<path d="M${n(tx(s1 * 13.2))},-6.5 L${n(tx(s1 * 17.4))},-6 L${n(tx(s1 * 17.4))},-3.6 L${n(tx(s1 * 13.2))},-4 Z M${n(tx(s1 * 12))},2 L${n(tx(s1 * 16.6))},3 L${n(tx(s1 * 16.6))},5.4 L${n(tx(s1 * 12))},4.4 Z" fill="${lf}" stroke="${INK}" stroke-width="0.5"/>`;   // the two 2.5 straps to the buckle behind the hood
  g += horn(-1).replace(/transform="[^"]*"/, "") + horn(1);
  g += `<clipPath id="${cid}"><path d="${ptsD(O, true)}"/></clipPath><path d="${ptsD(O, true)}" fill="${mf}"/><g clip-path="url(#${cid})" stroke="${INK}" stroke-width="0.5" stroke-linejoin="round">`;
  g += `<path d="${poly([[-14, -8], [-3.2, -6.5], [-3.2, 4.6], [-6, 9], [-14, 9]])}" fill="${ms}"/><path d="${poly([[14, -8], [3.2, -6.5], [3.2, 4.6], [6, 9], [14, 9]])}" fill="${mid}"/><path d="${poly([[-3.2, -8], [3.2, -8], [3.2, 4.6], [-3.2, 4.6]])}" fill="${mf}"/>`;
  g += `<path d="${poly([[-14, 4.8], [14, 4.8], [14, 11], [-14, 11]])}" fill="${mid}"/><path d="${poly([[-14, 11], [14, 11], [14, 18], [-14, 18]])}" fill="${ms}"/></g>`;
  g += `<path d="${ptsD(O, true)}" fill="none" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
  g += `<path d="${poly([[5, -15.6], [8, -14.4], [11.4, -4], [9.4, -4]])}" fill="#fff" opacity="0.6"/>`;   // the one white gloss stripe
  g += `<path d="M${n(tx(-9.4))},-6.6 Q${n(tx(-5))},-9 ${n(tx(-1.2))},-6.4 M${n(tx(9.4))},-6.6 Q${n(tx(5))},-9 ${n(tx(1.2))},-6.4" fill="none" stroke="${INK}" stroke-width="0.8" stroke-linecap="round"/>`;
  g += `<path d="M${n(tx(-2))},3.2 l${n(-0.4 * k)},1 M${n(tx(2))},3.2 l${n(0.4 * k)},1" stroke="${INK}" stroke-width="0.7"/>`;
  for (const s1 of [-1, 1]) { const ex = tx(s1 * 4.5), ey = -3.6, hid = uid("eh");   // eye holes 3.2 across, 9 apart; inside, in shadow, a man's eye
    g += `<clipPath id="${hid}"><circle cx="${n(ex)}" cy="${ey}" r="1.6"/></clipPath><circle cx="${n(ex)}" cy="${ey}" r="1.6" fill="#0e0818" stroke="${INK}" stroke-width="0.6"/><g clip-path="url(#${hid})"><ellipse cx="${n(ex)}" cy="${ey}" rx="1.35" ry="${n(0.95 * (1 - bl))}" fill="#d9d2cc"/><circle cx="${n(ex + look * 0.5)}" cy="${ey + 0.05}" r="${n(0.62 * (1 - bl * 0.8))}" fill="#3a2a22"/><circle cx="${n(ex + look * 0.5 + 0.2)}" cy="${n(ey - 0.2)}" r="0.2" fill="#fff"/><rect x="${n(ex - 2)}" y="${n(ey - 2)}" width="4" height="${n(2 * bl + 0.01)}" fill="#1a1020"/></g>`; }
  // painted zigzag teeth
  const mw = 8.6; let tz = `<path d="M${n(tx(-mw))},5.6 L${n(tx(mw))},5.6 L${n(tx(mw))},10.4 L${n(tx(-mw))},10.4 Z" fill="#2a0f18" stroke="${INK}" stroke-width="0.5"/>`;
  for (let i = 0; i < 6; i++) tz += `<path d="M${n(tx(-mw + i * (2 * mw / 6)))},5.6 L${n(tx(-mw + (i + 0.5) * (2 * mw / 6)))},8.2 L${n(tx(-mw + (i + 1) * (2 * mw / 6)))},5.6 Z" fill="#efe6c8"/>`;
  for (let i = 0; i < 5; i++) tz += `<path d="M${n(tx(-mw + 0.7 + i * (2 * mw - 1.4) / 5))},10.4 L${n(tx(-mw + 0.7 + (i + 0.5) * (2 * mw - 1.4) / 5))},8 L${n(tx(-mw + 0.7 + (i + 1) * (2 * mw - 1.4) / 5))},10.4 Z" fill="#efe6c8"/>`;
  g += tz + `<g transform="translate(${n(tx(0))},9.8) rotate(${n(tAng * (1 - up) + 180 * up)})"><path d="M-1.8,0 L1.8,0 L1.8,12.6 Q0,14.6 -1.8,12.6 Z" fill="${tg}" stroke="${INK}" stroke-width="0.5"/><circle cx="0" cy="0.9" r="0.7" fill="${br}" stroke="${INK}" stroke-width="0.3"/></g>`;
  return g + `</g>`;
}
const CA = mkCostume("A"), CB = mkCostume("B");
export const costumeA = (st = {}, t = 0) => figure(CA, st, t);
export const costumeB = (st = {}, t = 0) => figure(CB, st, t);
// MISSING API 10: Resi's sleeve cuff + her simple flat hand on the window glass, palm toward the pane (the camera sees the open hand from inside), wiping ONE circle: wipe 0 -> 1 = one clockwise turn of radius r (180 px) about (x, y),
// starting at the top. The arm enters from the left frame edge (root { edge, at }) as ONE tapering sleeve with its cuff band at the wrist (limbs.attachedArm, look "simple", logArm logged by it). k = px per cm (hand 7 cm wide).
// cuffAt(x, y, wipe, r) = where the hand is.  t only adds a 1.5 px pressure wobble.
export const cuffAt = (x, y, wipe = 0, r = 180) => { const a = -Math.PI / 2 + 2 * Math.PI * clamp(wipe, 0, 1); return { x: x + r * Math.cos(a), y: y + r * Math.sin(a) }; };
export function cuffSvg({ x = 540, y = 1040, k = 16, wipe = 0, t = 0, r = 180, root = { edge: "left", at: 0.78 }, night = 1 } = {}) {
  const h = cuffAt(x, y, wipe, r), c = night ? 2 : 0;
  return attachedArm({ root, hand: { x: h.x + 1.5 * Math.sin(t * 9), y: h.y + 1.5 * Math.cos(t * 7) }, scale: 7 * k / 190, sleeve: T.pjR[c], skin: T.skin[c], pose: "palm", look: "simple", owner: "resi.cuff" });
}
export const CAST = { resi, fini, papa, mama, nikolaus, costumeA, costumeB };

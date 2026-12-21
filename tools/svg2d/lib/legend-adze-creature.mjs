// The Adze (Ghana firefly legend): THE CREATURE (T4, 3 Dec 2026), prefix AC. Code-drawn SVG, no tracing, deterministic (hash seeds + t only).
// Spec: storyboards/series/legend/adze/SOL-BUILD-PROMPTS.md section 1 (shapes, px, layers, unfold keys) + 2-4 (frames), CREATURE-BRIEF.md (Fable).
// Every colour comes from LK.M (legend-adze-look.mjs) after the board called LK.mood(threat); nothing here picks a hex.
//
// USAGE   import * as AC from "./legend-adze-creature.mjs";   AC.resetIds() once per svg (clip ids), LK.mood(LK.STATE[light]) FIRST.
//   c = { x, y }  screen px of the anchor (adze: the floor point under the tails, model (405,912); fly: the centre of its box).
//   AC.adze(c, st, t)   -> svg string (group), model space = Sol's model sheet px (main field 0-783 x 0-1025), scaled by st.k.
//   AC.fly(c, st, t)    -> svg string.   AC.sparks(c, st, t)  -> the spark spiral.   AC.swarm(c, st, t) -> the yard of flies.
//   AC.bust(c, st, t)   -> front view head + shoulders + upper ribs (face studies: st.mouth 0 | smile | 1).   AC.hand(c, st, t) -> arm stub + hand study.
//   AC.ribStripes(c, st, t) -> the seven rib bars' striped light (wall / face), screen blend.   AC.measure(c, st, t) -> screen points.
// ADZE   k px per model px (1) | flip -1 mirrors | pose "loom" (default: bent under the ceiling, head down-left) | "turn" (head to us, mouth ready)
//   | "reach" (near hand as one blade, tips curling to the foot) | "scrape" (far hand flat on the wall, roots dragging) | "dragAnkle" (near roots wrap
//   st.target [x,y] model px, body leans back) | "crouchDrink" (all fours, shield to the oil, hump high) | "burn" (crouch, head up to the flame)
//   poseTo + poseU 0..1 blends two poses | unfold 0..1 = the 4.0 s unfold (spark 0, fly .1625, bent spine .375, hump .6625, full 1; the final pose = st.pose)
//   mouth 0..1 (0 closed hairline + seam, smile 0..1 curls it and shows small teeth, 1 split to the chest) | yaw 0..1 (3/4 -> frontal; pose sets it)
//   feed 0..1 (chest, veins, mouth turn red; eyes stay) | burn 0..1 (fire runs into the mouth .0-.35, chest flares .5, ribs crack .5-.8, body tears apart .35-1)
//   light "LAMP"|"GLOW"|"TRUE"|"FEED"|"FIRE"|"SMOKE"|"TORCH"... (LK.STATE key: lamp-warm states rim in rimAmber, the rest in bodyRim) | lightSide -1 (rim side)
//   ceilingY screen px: the spine curls forward under it (upper body rotates down-left about the hips, never squashed; antennae run along it) | glow 0..1 (1) chest light | wave 0..1 (ember veins' reach wave; 0 = idle shimmer)
//   trail (lag s) => st at t - lag : roots trail the wrist by .16 s, torso follows the head 6 frames late (unfold computes its own) | sweeps 3 (smoke sweeps along the back)
//   target [x,y] model px (wrap) | drag [x,y] model px (scrape drag) | floorY 958 (model, roots clamp to it) | dust 36 (sparks off the hump) | stripes 0|1
//   outline col -> only the silhouette outlines (overlay checks) | onOutline(fn) gets the silhouette polygons in screen px | sweeps 3 = smoke tone layers per tail (1-3)
// FLY    size px = the whole box (antenna tip to tail), default 220 (Sol's box; 70 = the yard's close fly) | glow px (tail disc diameter, overrides size)
//   face "watch" (closed hairline, seam) | "smile" (teeth row) | "press" (flat on glass: mask squashed, wings and legs splayed) | feed 0..1 (tail green-gold -> red)
//   wing 0..1 beat amount (0 = idle +-2 deg lean) | wings 0..1 spread scale (1; frame 0 uses .55: wings subordinate to the tail) | halo 1 (halo size multiplier)
//   maskW px (frame 0: the mask this wide on screen, the whole fly scaled with it; 170 at rest, 215 pressed) -> big face: opaque mask, 9 px eyes at +-.26, nine 12-18 px teeth (also any fly >= 400 px)
//   drift [[t, dx, dy, rotDeg], ...] path keys (tr) | pulse 0..1 (bell pulse on the glow) | look [x,y] screen px the eyes turn to | phase (hash offset)
// SPARKS st: t0 (release start, s) | span .9 (release offsets t0+.2 .. t0+.2+span) | count 1000 | path [[x,y],...] (Sol's spiral by default, frame px) | k, ox, oy | clip (svg clip id)
// SWARM  st: box [x0,y0,x1,y1] | n { far 190, mid 56, near 8 } | focus [x,y] (all face it) | pulseRed 0..1 (all at once) | boost .09 | near [[x,y],...] (explicit; else placed by rule)
//   | wallY (wall top, default 43 % down the box) | canopyY (mango bottom, default 45 % of the way to the wall) | avoid [[x0,y0,x1,y1],...] (near flies keep 60 px off)
//   tiers: far 4-8 px dots (a dark speck where >= 5 px), mid 18-44 px (simplified fly), near 60-80 px (the 70 px asset, halo 90-120 px), none bigger
// LOOK  (always moving, Sol's timings) smoke edges breathe (.9 Hz) | rib bars throw light and pulse (2.2 rad/s wave down the chest) | antennae sway (hash phase)
//   | root tendrils sway and trail .16 s | seeded smoke curls turn | 30-40 spark dust dots rise off the hump | ember veins shimmer, brighten in a wave when reaching
//   | wing cases: 3 rows of 18 ochre dots, 12 broken scallops, hair veins, torn wedges fraying to curls
// THREE DETAILS OF LOVE (CREATURE-BRIEF): 1 lantern ribs (seven bars, the light hangs behind them, ribStripes() throws the stripes on a wall or a face)
//   2 ember veins (hair cracks chest -> fingertips; a bright wave runs down them when the hand reaches) 3 wing-case cloak + spark dust (dots rise off the hump).
// SHAPE (fix round 1, 4 Dec): Sol's smoke body (neck (210,227), spine (325,155), hump (464,126), (690,310), kink (707,523), slim waist) + three S-twisting smoke tails to y912
//   x350-690; thin forelegs 30 -> 16 px with #B7CB4B seams; chest = hollow window (Sol path) with seven bars clipped to it, one soft green light (screen .20, blur 14);
//   open mouth = a long narrow split from inside the mask past its tip toward the chest, 2 x 9 paired needle teeth, dark interior.
// HANDS (Simple hands): one silhouette (all ink first, then all fill), no knuckles, no nails: palm 70 x 83, three blunt lobes running on as 6-9 (st.roots) S-shaped
//   root tendrils (75-130 px) spreading on the floor, a broken #6A55A3 rim on the outer edge. Arms: logArm per arm, hands logHand per hand (armcheck / handcheck see them).
import * as LK from "./legend-adze-look.mjs";
import { tr, ease } from "./legend.mjs";
import { logArm, logHand } from "./limbs.mjs";

const { M, hash, lerp, clamp, mix } = LK;
const TAU = Math.PI * 2;
const f1 = (v) => Math.round(v * 10) / 10;
const P2 = (p) => `${f1(p[0])},${f1(p[1])}`;
const sm = (pts, closed = true, ten = 0.5) => LK.smoothPath(pts, closed, ten);
const poly = (pts) => "M" + pts.map(P2).join("L") + "Z";
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, s) => [a[0] * s, a[1] * s];
const lp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const nrm = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const rot2 = (p, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
const dirA = (th) => [-Math.sin(th), Math.cos(th)];     // 0 = down, + = down-left (clockwise on screen)
const wv = (t, hz, ph = 0) => Math.sin(t * hz * TAU + ph);
const sstep = (a, b, x) => ease((x - a) / (b - a || 1e-6));
let CID = 0;
export const resetIds = () => { CID = 0; };
const nid = () => "ac" + (CID++);
const ellPts = (c, rx, ry, rot = 0, N = 14) => Array.from({ length: N }, (_, i) => add(c, rot2([Math.cos(i / N * TAU) * rx, Math.sin(i / N * TAU) * ry], rot)));
const ink = (d, w, seed, col, k = 0.3) => LK.ink(d, w, seed, k, col);

// ---- Catmull-Rom sampling (open), returns N+1 points
function spline(pts, N) {
  const out = [], L = pts.length - 1, P = (i) => pts[Math.max(0, Math.min(L, i))];
  for (let j = 0; j <= N; j++) {
    const g = j / N * L, i = Math.min(L - 1, Math.floor(g)), u = g - i, p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const f = (k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u * u * u);
    out.push([f(0), f(1)]);
  }
  return out;
}
const quad = (a, c, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]];

// ==================================================================== POSES (model px = Sol's model sheet; floor at 906-912)
// T = rigid torso (hump, back, wings, chest, shoulders) about the hips; hc/ha/hs/yaw = the head (absolute, the neck of the body follows it);
// far/near = elbow + wrist (absolute) + hand { ang (0 = fingers down, + toward screen-left), mode, spread, thumb side }.
const BASE = {
  T: { rot: 0, s: 1, tx: 0, ty: 0 }, hc: [150, 262], ha: 0, hs: 1, yaw: 0, cr: 0, split: 0.12, stoop: 0,
  far: { el: [301, 588], wr: [169, 801], ang: 24, mode: "floor", spread: 1, thumb: 1, curl: 0 },
  near: { el: [523, 500], wr: [356, 788], ang: 16, mode: "floor", spread: 1, thumb: -1, curl: 0 },
  tails: [[358, 912], [522, 912], [690, 912]], mouth: 0.0,
};
const mk = (o) => {
  const r = JSON.parse(JSON.stringify(BASE));
  for (const k in o) r[k] = (o[k] && typeof o[k] === "object" && !Array.isArray(o[k]) && r[k]) ? { ...r[k], ...o[k] } : o[k];
  return r;
};
export const POSES = {
  loom: mk({}),
  turn: mk({ T: { rot: -3, tx: 8, ty: -6 }, hc: [212, 252], ha: -3, hs: 1.12, yaw: 1, split: 0.3, far: { el: [310, 580], wr: [186, 800] }, near: { el: [532, 506], wr: [372, 790] }, mouth: 0.15 }),
  reach: mk({ T: { rot: -7, tx: -34, ty: 24 }, hc: [118, 318], ha: 8, hs: 1.04, yaw: 0.25, split: 0.18, far: { el: [286, 604], wr: [190, 804], ang: 20 },
    near: { el: [420, 510], wr: [196, 722], ang: 48, mode: "reach", spread: 0.3, curl: 1.2, thumb: -1 } }),
  scrape: mk({ T: { rot: -4, tx: -20, ty: 18 }, hc: [128, 292], ha: 4, hs: 1.02, yaw: 0.1, split: 0.14,
    far: { el: [186, 548], wr: [70, 690], ang: 4, mode: "scrape", spread: 1.1, thumb: 1 }, near: { el: [500, 520], wr: [350, 800], ang: 14 } }),
  dragAnkle: mk({ T: { rot: 7, tx: 36, ty: 10 }, hc: [190, 272], ha: -7, hs: 1.06, yaw: 0.35, split: 0.34,
    far: { el: [260, 640], wr: [120, 846], ang: 40, mode: "scrape", spread: 1, thumb: 1 }, near: { el: [470, 590], wr: [250, 810], ang: 62, mode: "wrap", spread: 0.8, thumb: -1 } }),
  crouchDrink: mk({ T: { rot: -24, s: 0.92, tx: -30, ty: 126 }, hc: [150, 790], ha: -34, hs: 1.08, yaw: 0.05, split: 0.4, stoop: 1, mouth: 1,
    far: { el: [150, 760], wr: [92, 890], ang: 16, mode: "floor" }, near: { el: [430, 790], wr: [330, 892], ang: 10, mode: "floor" }, tails: [[430, 906], [570, 910], [720, 906]] }),
  burn: mk({ T: { rot: -26, s: 0.95, tx: -20, ty: 104 }, hc: [158, 720], ha: -24, hs: 1.1, yaw: 0.05, split: 0.5, stoop: 1, mouth: 1,
    far: { el: [150, 740], wr: [92, 888], ang: 16, mode: "floor" }, near: { el: [430, 780], wr: [330, 890], ang: 10, mode: "floor" }, tails: [[430, 906], [570, 910], [720, 906]] }),
};
function blend(a, b, u) {
  if (typeof a === "number") return lerp(a, b, u);
  if (Array.isArray(a)) return a.map((v, i) => blend(v, b[i], u));
  if (a && typeof a === "object") { const o = {}; for (const k in a) o[k] = blend(a[k], b[k], u); return o; }
  return u < 0.5 ? a : b;
}
// UNFOLD (FABLE-CHECK-1 item 3, Sol §1 keys; parts grow along their own length, never a uniform scale):
//   0-.65 s a 12 px spark -> 70 px fly + one 90 px smoke curl | .65-1.5 a smoke COLUMN rises to 340 px (the body stood upright about the hips, squeezed
//   across, grown along its length), chest ~40 %, ribs a slit, arms folded on it, the head at the top from 1.3 s at half size | 1.5-2.2 the column grows
//   until its top touches the beam | 2.2-2.9 the spine bends under the beam (hump forms, neck swings down 75 deg); cases split 0 -> 22 deg 2.0-2.65
//   | 2.65-3.8 the arms come down last: near hand on the floor 3.6 s, far 3.8 s, roots trail .16 s | ribs .1 -> 1 1.5-3.6, eyes .25 -> 1 1.65-2.4, glow 1 at 3.7, .88 at 4.0
const PV = [560, 700], FLOOR_M = 912, COL_ROT = 36.5;
const gTf = (g) => (p) => { const q = rot2(sub(p, PV), g.rot); return [g.ox + q[0] * g.sx, g.oy + q[1] * g.sy]; };
const FOLD = { far: { el: [330, 600], wr: [262, 430], ang: 10 }, near: { el: [440, 590], wr: [352, 440], ang: -8 } };
// resolved rig (model px): torso transform, head, arm joints, tails; plus unfold stage values. ceilM = the beam underside in model px (unfold sizes the column to it)
function rig(st, t, ceilM) {
  let P = POSES[st.pose || "loom"] || POSES.loom;
  if (st.poseTo) P = blend(P, POSES[st.poseTo] || P, ease(clamp(st.poseU ?? 0)));
  const U = { fly: 0, fsize: 0, body: 1, ribs: 1, eyes: 1, glowK: 1, curl: 0, head: 1, limb: 1 };
  const T = P.T, fin = { rot: T.rot, sx: T.s, sy: T.s, ox: PV[0] + T.tx, oy: PV[1] + T.ty };
  let g = fin, hsK = 1, haAdd = 0, split = P.split, tails = P.tails, ub = 1, uN = 1, uF = 1;
  if (st.unfold != null) {
    const tt = clamp(st.unfold) * 4.0, Hfull = FLOOR_M - (ceilM ?? 96);
    const H = tt < 1.5 ? lerp(70, 340, sstep(0.65, 1.5, tt)) : lerp(340, Hfull, sstep(1.5, 2.2, tt));
    hsK = lerp(0.5, 1, sstep(1.3, 2.9, tt));
    const sy = Math.max(0.05, (H - 58 * P.hs * hsK) / 808), sx = tt < 1.5 ? lerp(0.16, 0.3, sstep(0.65, 1.5, tt)) : lerp(0.3, 0.42, sstep(1.5, 2.2, tt));
    const col = { rot: COL_ROT, sx, sy, ox: 405 - 135 * sx, oy: FLOOR_M - 212 * sy };
    ub = sstep(2.2, 2.9, tt);
    g = { rot: lerp(col.rot, fin.rot, ub), sx: lerp(col.sx, fin.sx, ub), sy: lerp(col.sy, fin.sy, ub), ox: lerp(col.ox, fin.ox, ub), oy: lerp(col.oy, fin.oy, ub) };
    haAdd = 75 * (1 - ub);
    split = tt < 2.0 ? 0 : tt < 2.65 ? 0.92 * ease((tt - 2.0) / 0.65) : lerp(0.92, P.split, sstep(2.9, 4.0, tt));
    const colT = [[405 - 150 * sx, 906], [405, 910], [405 + 150 * sx, 906]], ut = sstep(2.2, 3.2, tt);
    tails = colT.map((p, i) => lp2(p, P.tails[i], ut));
    uN = sstep(2.75, 3.6, tt); uF = sstep(2.85, 3.8, tt);
    U.body = sstep(0.65, 0.9, tt); U.head = sstep(1.3, 1.45, tt);
    U.limb = tt < 2.2 ? lerp(0.25, 0.45, sstep(0.65, 2.2, tt)) : lerp(0.45, 1, sstep(2.2, 3.4, tt));
    U.fly = tt < 0.65 ? 1 : 1 - sstep(0.65, 1.15, tt); U.fsize = tt < 0.65 ? lerp(12, 70, ease(tt / 0.65)) : lerp(70, 40, sstep(0.65, 1.15, tt));
    U.curl = tt < 0.2 ? 0 : tr([[0.2, 0], [0.65, 1], [1.4, 0.2]], tt);
    U.ribs = lerp(0.1, 1, sstep(1.5, 3.6, tt)); U.eyes = tt < 1.65 ? 0.25 : lerp(0.25, 1, sstep(1.65, 2.4, tt));
    U.glowK = tt < 1.5 ? lerp(0.35, 0.5, tt / 1.5) : tt < 3.7 ? lerp(0.5, 1, sstep(1.5, 3.7, tt)) : lerp(1, 0.88, sstep(3.7, 4.0, tt));
    U.tt = tt;
  }
  const tf = gTf(g), hdFin = sub(P.hc, gTf(fin)([150, 262])), hd = mul(hdFin, ub), hc = add(tf([150, 262]), hd);
  const arm = (nm, u) => { const A = P[nm]; if (u >= 1) return A; const F = FOLD[nm];
    return { ...A, el: lp2(tf(F.el), A.el, u), wr: lp2(tf(F.wr), A.wr, u), ang: lerp(F.ang, A.ang, u), mode: u < 0.85 ? "reach" : A.mode, spread: lerp(0.15, A.spread ?? 1, u), curl: lerp(0.5, A.curl ?? 0, u) }; };
  const P2r = { ...P, split, tails, far: arm("far", uF), near: arm("near", uN), hs: P.hs * hsK, ha: P.ha + haAdd };
  const bw = (p) => { const d = dist(p, [150, 262]); return Math.exp(-((d / 170) ** 2)); };   // head pulls the neck of the body
  return { P: P2r, T, tf, hd, bw, U, hc, ha: P2r.ha, hs: P2r.hs, yaw: P.yaw, floor: st.floorY ?? 958,
    shF: tf([226, 329]), shN: tf([363, 234]), cc: tf([320, 400]), cr: T.rot + P.cr - 36.5, zc: add(tf([224, 434]), mul(hd, 0.55)) };
}

// ==================================================================== placement
function place(c, st, ceilMod) {
  const k = st.k ?? 1, fl = st.flip ?? c.flip ?? 1, ox = st.ax ?? 405, oy = st.ay ?? 912;
  return { k, fl, ox, oy, tf: (p) => [c.x + (p[0] - ox) * k * fl, c.y + (p[1] - oy) * k], str: `translate(${f1(c.x)},${f1(c.y)}) scale(${f1(k * fl * 1000) / 1000},${k}) translate(${-ox},${-oy})` };
}

// ==================================================================== FLY
// local box 0..220 (Sol): antenna roots (102,61),(118,61) tips (65,6),(155,6); collar (110,69) 18x9; wings from (107,75) via (61,104),(45,160) back to (105,130);
// tail centre (110,163) radii 41 x 45; mask 49 x 47 path (85,160) Q(110,143 135,160) Q(136,181 110,197) Q(84,181 85,160).
export function fly(c = {}, st = {}, t = 0) {
  const face = st.face ?? "watch", press = face === "press";
  const S = st.maskW ? st.maskW / (49 / 220) / (press ? 1.16 : 1) : st.glow ? st.glow / 0.373 : (st.size ?? 220), k = S / 220, ph = (st.phase ?? 0) + 0.37;
  const feed = clamp(st.feed ?? 0), detail = S >= 150, tiny = S < 100, big = st.maskW != null || S >= 400;   // big = the frame-0 close-up face (FABLE-CHECK-1 item 2)
  let dx = 0, dy = 0, dr = 0;
  if (st.drift) { const v = tr(st.drift, t); dx = v[0] ?? 0; dy = v[1] ?? 0; dr = v[2] ?? 0; }
  dy += wv(t, 0.45, ph * 6) * 1.6 * k * (press ? 0 : 1); dx += wv(t, 0.33, ph * 9) * 1.2 * k * (press ? 0 : 1);
  const gp = 0.88 + 0.12 * wv(t, 1 / 2.8, ph * 7) + (st.pulse ?? 0) * 0.12;
  const col = (a, b) => mix(M[a], M[b], feed);
  const tail = col("flyTail", "flyRed"), tailT = col("flyTailT", "flyRedHalo"), tailHi = col("flyTailHi", "feedTongue"), haloA = col("flyYard", "flyRed"), haloB = col("flyYardHalo", "flyRedHalo");
  const A = (st.wing ?? 0), wingS = st.wings ?? 1;
  const beat = press ? 0 : A * 14 * wv(t, 8.5, ph * 5) + 2 * wv(t, 0.5, ph * 3) * (1 - A * 0.5), open = press ? 20 : 0;
  const cx = 110, wA = (side) => side * (beat + open + (side < 0 ? 0.6 : 0));
  let s = `<g transform="translate(${f1(c.x + dx)},${f1(c.y + dy)}) rotate(${f1(dr)}) scale(${f1(k * 1000) / 1000}) translate(-110,-110)">`;
  // halo: two flat discs (Sol: #CFE74B / #98AC40 at .26, no blur) + a soft pool for the big ones
  const hs = (st.halo ?? 1);
  s += `<g style="mix-blend-mode:screen"><ellipse cx="110" cy="163" rx="${f1(70 * hs * gp)}" ry="${f1(72 * hs * gp)}" fill="${haloB}" opacity=".26"/><ellipse cx="110" cy="163" rx="${f1(54 * hs * gp)}" ry="${f1(56 * hs * gp)}" fill="${haloA}" opacity=".26"/>`;
  if (detail || st.pool) s += `<ellipse cx="110" cy="160" rx="${f1(105 * hs)}" ry="${f1(95 * hs)}" fill="${col("glow", "flyRed")}" opacity=".2"/>`;
  s += `</g>`;
  const wcol = M.flyWing, wdark = mix(M.flyWing, M.flyWingL, 0.5), wL = M.flyWingL, wT = M.flyWingT;
  // legs: three pairs, thin, behind
  const leg = (sd, i) => { const y0 = 140 + i * 14, sw = press ? 1.5 : 1; return `<path d="M${110 + sd * 36},${y0} Q${110 + sd * (56 + i * 6) * sw},${y0 + 4 + i * 4} ${110 + sd * (62 + i * 9) * sw},${y0 + 24 + i * 4}" fill="none" stroke="${wL}" stroke-width="${tiny ? 2.4 : 1.8}" stroke-linecap="round"/>${press ? `<ellipse cx="${110 + sd * (62 + i * 9) * sw}" cy="${y0 + 24 + i * 4}" rx="3.5" ry="1.8" fill="${wL}"/>` : ""}`; };
  s += [0, 1, 2].map((i) => leg(-1, i) + leg(1, i)).join("");
  // wings, mirrored: hind wing (violet tone, translucent) under the elytron (ochre, dotted)
  const wing = (sd, id) => {
    const X = (p) => [110 + sd * (110 - p[0]) * -1 * wingS * -1, p[1]];
    // sd = -1 left, +1 right; local left-wing coordinates, mirrored about x=110, spread scaled about the root
    const mx = (p) => [110 + sd * (110 - p[0]) * wingS, 75 + (p[1] - 75) * (0.55 + 0.45 * wingS)];
    const hind = [[107, 78], [74, 92], [42, 128], [32, 176], [44, 206], [76, 188], [102, 140]].map(mx);
    const el = [[107, 75], [84, 82], [61, 104], [48, 132], [45, 160], [70, 152], [90, 142], [105, 130], [108, 100]].map(mx);
    const hd = sm(hind, true, 0.45), ed = sm(el, true, 0.5), ang = wA(sd);
    let o = `<g transform="rotate(${f1(ang)} ${110 + sd * 3} 78)">`;
    o += `<path d="${hd}" fill="${wT}" opacity=".88"/><path d="${hd}" fill="none" stroke="${wL}" stroke-width="${tiny ? 2.6 : 1.6}" stroke-linejoin="round"/>`;
    if (!tiny) o += [0.3, 0.55, 0.78].map((u) => `<path d="M${P2(lp2(hind[0], hind[3], 0.15))} Q${P2(lp2(hind[1], hind[4], u))} ${P2(lp2(hind[4], hind[5], u * 0.5 + 0.2))}" fill="none" stroke="${wL}" stroke-width=".7" opacity=".5"/>`).join("");
    o += `<clipPath id="${id}"><path d="${ed}"/></clipPath><path d="${ed}" fill="${wcol}"/><g clip-path="url(#${id})"><path d="M${P2(mx([45, 130]))} L${P2(mx([120, 170]))} L${P2(mx([120, 90]))} Z" fill="${wT}" opacity=".35"/>`;
    // 12 dots per side + two curved 1 px bands
    for (let i = 0; i < 12; i++) { const r = Math.floor(i / 4), p = mx([lerp(98, 56, (i % 4) / 3.2) - (r % 2) * 5, 96 + r * 22 + (i % 2) * 5]); o += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${tiny ? 2.6 : 2.1 + hash(i + id.length) * 0.8}" fill="${i % 3 ? wL : wT}" opacity=".9"/>`; }
    o += [[90, 100, 54, 150], [100, 112, 70, 148]].map((b, i) => `<path d="M${P2(mx([b[0], b[1]]))} Q${P2(mx([b[2] - 12, (b[1] + b[3]) / 2]))} ${P2(mx([b[2], b[3]]))}" fill="none" stroke="${wL}" stroke-width="1" opacity=".7"/>`).join("");
    if (detail) o += [0.2, 0.45, 0.7].map((u) => `<path d="M${P2(mx([107, 78]))} Q${P2(mx([lerp(80, 50, u), lerp(100, 130, u)]))} ${P2(mx([lerp(60, 48, u), lerp(120, 156, u)]))}" fill="none" stroke="${wL}" stroke-width=".6" opacity=".45"/>`).join("");
    o += `</g><path d="${ed}" fill="none" stroke="${wL}" stroke-width="${tiny ? 2.4 : 1.6}" stroke-linejoin="round"/></g>`;
    return o;
  };
  const wid = nid();
  s += wing(-1, wid) + wing(1, nid());
  // antennae: tapered 3 px -> 0.7, tips sway +-3 px (hash phase)
  const ant = (x0, tx, sd) => { const sw = wv(t, 0.55, ph * 4 + sd) * 3, tip = [tx + sw, 6 + wv(t, 0.7, ph * 2 + sd) * 1.5]; const mid = [(x0 + tip[0]) / 2 + sd * 6, 30];
    const pts = Array.from({ length: 9 }, (_, i) => quad([x0, 61], mid, tip, i / 8));
    return `<path d="${LK.taper(pts, tiny ? 3 : 2.6, 0.8)}" fill="${wL}"/><circle cx="${f1(tip[0])}" cy="${f1(tip[1])}" r="${tiny ? 2.2 : 1.7}" fill="${M.ochre}"/>${[0.35, 0.62].map((u) => { const p = quad([x0, 61], mid, tip, u); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${tiny ? 2 : 1.5}" fill="${M.ochre}"/>`; }).join("")}`; };
  s += ant(102, 65, -1) + ant(118, 155, 1);
  // collar
  s += `<ellipse cx="110" cy="69" rx="18" ry="9" fill="${wdark}" stroke="${wL}" stroke-width="${tiny ? 2.2 : 1.4}"/>`;
  // tail: base + hard tone patch + small offset highlight, thin segment arcs on the big ones
  const tid = nid();
  s += `<clipPath id="${tid}"><ellipse cx="110" cy="163" rx="41" ry="45"/></clipPath><ellipse cx="110" cy="163" rx="41" ry="45" fill="${tail}"/><g clip-path="url(#${tid})"><ellipse cx="124" cy="176" rx="38" ry="40" fill="${tailT}" opacity=".8"/><ellipse cx="108" cy="162" rx="35" ry="38" fill="${tail}"/>`;
  s += `<ellipse cx="${f1(94 + wv(t, 0.4, ph) * 1)}" cy="146" rx="13" ry="8" fill="${tailHi}" opacity=".95"/>`;
  if (detail) s += [140, 154, 190].map((y, i) => `<path d="M72,${y} Q110,${y + 8} 148,${y}" fill="none" stroke="${tailT}" stroke-width=".9" opacity=".6"/>`).join("");
  s += `</g><ellipse cx="110" cy="163" rx="41" ry="45" fill="none" stroke="${wL}" stroke-width="${tiny ? 1.6 : 1}" opacity=".55"/>`;
  // mask (dark shield on the bright glow): squashed flat when pressed to glass
  const sq = press ? "translate(110,171) scale(1.16,0.86) translate(-110,-171)" : "";
  const mp = "M85,160 Q110,143 135,160 Q136,181 110,197 Q84,181 85,160 Z";
  s += `<g transform="${sq}"><path d="${mp}" fill="${M.flyMask}" stroke="${M.flyMaskL}" stroke-width="${big ? f1(2 / k * 100) / 100 : tiny ? 2 : 1.5}" stroke-linejoin="round"/>`;
  if (big) {   // frame 0 (FABLE-CHECK-1 item 2): opaque mask, two 9 px eye discs at +-0.26 mask width, nine cream teeth 12-18 px tall (screen px); nothing else on it
    s += [-1, 1].map((sd) => `<circle cx="${f1(110 + sd * 0.26 * 49)}" cy="164" r="${f1(4.5 / k * 100) / 100}" fill="${M.eye}"/>`).join("");
    for (let i = 0; i < 9; i++) { const u = i / 8, x = 110 + (u - 0.5) * 34, y = 175 - Math.pow(Math.abs(u - 0.5) * 2, 2) * 3, h = (18 - 6 * Math.abs(u - 0.5) * 2) / k, w = 2.6;
      s += `<path d="M${f1(x - w / 2)},${f1(y)} L${f1(x + w / 2)},${f1(y)} L${f1(x)},${f1(y + h)} Z" fill="${M.eye}"/>`; }
    return s + `</g></g>`;
  }
  if (press) s += `<path d="${mp}" fill="none" stroke="${M.flyMaskL}" stroke-width=".8" opacity=".55" transform="translate(110,171) scale(1.12) translate(-110,-171)"/>`;
  // eyes: cream, >= 0.9 px on screen; they turn toward st.look
  let lx = 0, ly = 0; if (st.look) { const v = nrm(sub(st.look, [c.x, c.y])); lx = v[0] * 2.2; ly = v[1] * 1.4; }
  const er = Math.max(1.2, 0.46 / k) * (press ? 0.9 : 1), ey = 164, gl = clamp(st.eyes ?? 1);
  s += [-1, 1].map((sd) => `<circle cx="${f1(110 + sd * 9.5 + lx)}" cy="${f1(ey + ly)}" r="${f1(er)}" fill="${mix(M.flyMask, mix(M.eye, M.feedTongue, feed * 0.5), gl)}"/>`).join("");
  // mouth: watch = closed hairline + seam; smile = teeth row curling up; press = both small. Teeth: 7 big, 3 on the 70 px one
  const nT = tiny ? 3 : 7, tw = tiny ? Math.max(1.8, 1.2 / k * 0.45) : 2.4, show = face !== "watch";
  if (show) {
    for (let i = 0; i < nT; i++) { const u = nT === 1 ? 0.5 : i / (nT - 1), x = 110 + (u - 0.5) * (tiny ? 22 : 30), y = 178 - (face === "smile" ? Math.pow(Math.abs(u - 0.5) * 2, 2) * 4 : 0) + (tiny ? 0 : 0), h = (tiny ? 5 : 3.6) * (1 - 0.35 * Math.abs(u - 0.5) * 2);
      s += `<path d="M${f1(x - tw / 2)},${f1(y)} L${f1(x + tw / 2)},${f1(y)} L${f1(x)},${f1(y + h)} Z" fill="${M.meat}"/>`; }
    s += `<path d="M${f1(110 - (tiny ? 12 : 16))},${face === "smile" ? 174 : 178} Q110,${face === "smile" ? 184 : 179} ${f1(110 + (tiny ? 12 : 16))},${face === "smile" ? 174 : 178}" fill="none" stroke="${M.meat}" stroke-width="${tiny ? 1.3 : 0.8}" opacity=".6"/>`;
  } else {
    s += `<path d="M96,178 Q110,181 124,178" fill="none" stroke="${M.meat}" stroke-width="${tiny ? 1.6 : 0.9}" opacity=".55"/><path d="M110,150 L110,171" stroke="${M.meat}" stroke-width="${tiny ? 1 : 0.6}" opacity=".35"/>`;
  }
  s += `</g></g>`;
  return s;
}

// ==================================================================== SPARKS (the spiral) and SWARM (the yard)
const SPIRAL = [[558, 894], [467, 693], [730, 512], [913, 366], [689, 314], [360, 388], [257, 278], [480, 174], [794, 116], [587, 14]];
export function sparks(c = {}, st = {}, t = 0) {
  const k = st.k ?? 1, N = st.count ?? 1000, t0 = st.t0 ?? 0, path = (st.path ?? SPIRAL), ox = st.ox ?? 0, oy = st.oy ?? 0;
  const sp = spline(path, 160), cum = [0]; for (let i = 1; i < sp.length; i++) cum.push(cum[i - 1] + dist(sp[i], sp[i - 1]));
  const total = cum[cum.length - 1], at = (u) => { const d = clamp(u) * total; let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; const a = sp[i - 1], b = sp[i], q = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return { p: lp2(a, b, q), tg: nrm(sub(b, a)) }; };
  const cols = [M.spark, M.spark, M.spark2, M.spark3, M.spark4], out = [];
  for (let i = 0; i < N; i++) {
    const start = t0 + 0.2 + (st.span ?? 0.9) * hash(i * 3.1 + 1), life = 1.6 + 1.3 * hash(i * 5.3 + 2), u = (t - start) / life;
    if (u <= 0 || u >= 1) continue;
    const e = ease(u, "linear") * 0.88 + ease(u) * 0.12, { p, tg } = at(e), nx = [-tg[1], tg[0]], spread = lerp(24, 105, e) * (hash(i * 7.7 + 3) * 2 - 1) * (0.55 + 0.45 * hash(i * 2.9));
    let x = p[0] + nx[0] * spread, y = p[1] + nx[1] * spread;
    if (hash(i * 9.1 + 5) < 0.08) { x += 130 * e * e; y -= 30 * e; }
    const cl = hash(i * 1.9 + 7), L = i % 83 === 0 ? 18 : cl < 0.667 ? 2 + 3 * hash(i * 4.3) : 6 + 7 * hash(i * 4.3), W = L * (0.42 + 0.2 * hash(i * 6.1)), a = Math.sin(Math.PI * u) ** 0.7;
    const ang = Math.atan2(tg[1], tg[0]) * 180 / Math.PI + (hash(i * 8.3) - 0.5) * 50;
    out.push(`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(L / 2)}" ry="${f1(W / 2)}" transform="rotate(${f1(ang)} ${f1(x)} ${f1(y)})" fill="${cols[Math.floor(hash(i * 11.3) * cols.length)]}" opacity="${f1(a * 100) / 100}"/>`);
  }
  const inner = out.join("");
  return `<g transform="translate(${f1(c.x ?? 0)},${f1(c.y ?? 0)}) scale(${k}) translate(${ox},${oy})"${st.clip ? ` clip-path="url(#${st.clip})"` : ""}>${inner}</g>`;
}

// SWARM (FABLE-CHECK-1 item 10, Sol §5, DESIGN-SETS 1d): far dots 4-8 px, middle flies 18-44 px (dark face notch), near flies = the 70 px asset (body 60-80 px,
// halo 90-120 px). Half in the sky band (canopyY..wallY), a quarter in the mango (box top..canopyY), a quarter over the yard (wallY..box bottom).
// Near flies (when st.near is not given): Sol's four nearest first (if inside the box), then seeded darts: >= 140 px apart, <= 2 in any 300 px box, >= 2 above
// the wall top, none within 60 px of an st.avoid rect (the mother). Every fly = two flat discs (#CFE74B, #98AC40 .26), no blur; every face on st.focus.
export function swarm(c = {}, st = {}, t = 0) {
  const box = st.box ?? [0, 140, 1080, 1100], nn = { far: 190, mid: 56, near: 8, ...(st.n ?? {}) }, focus = st.focus ?? [540, 1000], red = clamp(st.pulseRed ?? 0), boost = st.boost ?? 0;
  const wallY = st.wallY ?? lerp(box[1], box[3], 0.43), canopyY = st.canopyY ?? lerp(box[1], wallY, 0.45), avoid = st.avoid ?? [];
  const bandOf = (i) => (i % 4 < 2 ? [canopyY, wallY] : i % 4 === 2 ? [box[1], canopyY] : [wallY, box[3]]);
  const pos = (i, salt) => { const bd = bandOf(i); return [lerp(box[0], box[2], hash(i * 3.3 + salt)), lerp(bd[0], bd[1], hash(i * 5.7 + salt + 1))]; };
  const yard = mix(M.flyYard, M.flyRed, red), halo = mix(M.flyYardHalo, M.flyRedHalo, red);
  let s = "";
  for (let i = 0; i < nn.far; i++) {                       // far dots 4-8 px, fixed: core + one .26 halo disc, a dark speck where >= 5 px
    const p = pos(i, 11), d = 4 + 4 * hash(i * 1.3 + 4), a = clamp((0.76 + 0.24 * wv(t, 1 / 2.8, hash(i) * TAU)) + boost);
    s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(d)}" fill="${halo}" opacity="${f1(0.26 * a * 100) / 100}"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(d / 2)}" fill="${yard}" opacity="${f1(a * 100) / 100}"/>`;
    if (d >= 5) s += `<circle cx="${f1(p[0])}" cy="${f1(p[1] + d * 0.12)}" r="${f1(d * 0.18)}" fill="${M.flyMask}" opacity=".8"/>`;
  }
  const tier = (p, i, size, near) => {
    const a = near ? 1 : clamp(0.86 + 0.14 * wv(t, 1 / 2.8, hash(i + size) * TAU) + boost), kk = size / 220;
    const hs = near ? (90 + 30 * hash(i * 5.3 + 1)) / (140 * kk) : 0.95;   // near: halo disc 90-120 px across
    return `<g opacity="${f1(a * 100) / 100}">` + fly({ x: p[0] + wv(t, 0.3, hash(i * 2) * TAU) * (near ? 2 : 1.5), y: p[1] + wv(t, 0.37, hash(i * 3) * TAU) * (near ? 2 : 1.5) }, { size, face: "watch", feed: red, look: focus, wing: 0, phase: hash(i * 1.7), halo: hs, pulse: near ? 0.5 : 0 }, t) + `</g>`;
  };
  for (let i = 0; i < nn.mid; i++) s += tier(pos(i, 31), i, 18 + 26 * hash(i * 2.1 + 9), false);
  let nears = st.near;
  if (!nears) {
    const inA = (p, m) => avoid.some((r) => p[0] > r[0] - m && p[0] < r[2] + m && p[1] > r[1] - m && p[1] < r[3] + m);
    const ok = (p, L) => p[0] > box[0] + 40 && p[0] < box[2] - 40 && p[1] > box[1] + 40 && p[1] < box[3] - 50 && !inA(p, 60)
      && L.every((q) => dist(p, q) >= 140) && L.filter((q) => Math.abs(q[0] - p[0]) < 300 && Math.abs(q[1] - p[1]) < 300).length < 2;
    nears = [];
    for (const p of [[630, 602], [380, 303], [856, 1047], [670, 1386]]) if (nears.length < nn.near && ok(p, nears)) nears.push(p);
    for (let j = 0; j < 400 && nears.length < nn.near; j++) {
      const above = nears.filter((q) => q[1] < wallY).length < 2, bd = above ? [box[1], wallY] : bandOf(j);
      const p = [lerp(box[0], box[2], hash(j * 7.3 + 61)), lerp(bd[0], bd[1], hash(j * 4.1 + 67))]; if (ok(p, nears)) nears.push(p);
    }
  }
  for (let i = 0; i < nears.length; i++) s += tier(nears[i], i, 60 + 20 * hash(i * 3.7 + 2), true);
  return s;
}

// ==================================================================== THE TRUE SHAPE (fix round 2, FABLE-CHECK-1 items 11-14, 16)
// ---- root hands (item 11): palm = a flat wedge 36 wide at the wrist -> 70 at the lobe line, 83 long (no bulb, no waist); three blunt lobes 22 x 30 + a thumb
// lobe 18 x 26 at 40 deg from the palm side; each lobe runs straight on into its root (base = lobe width, tapering to 2 px over 75-130 px, one S-bend, at most
// one fork; o.roots 4-8 = 4 roots + up to 4 forks); a broken #6A55A3 rim on the outer edge. o.scale shrinks the whole hand (unfold).
const LOBES = [[-23, 78], [0, 80], [23, 78]], LFAN = [0.2, 0, -0.2];
const PALM = [[-18, -4], [-18, 8], [-24, 36], [-32, 66], [-35, 80], [-20, 86], [0, 88], [20, 86], [35, 80], [32, 66], [24, 36], [18, 8], [18, -4]];
const FORK_ORDER = [0, 2, 1, 3];
function rootPts(wr, ang, mode, o, t, seed) {
  const sc = o.scale ?? 1, a0 = ang * Math.PI / 180, hp = (p) => add(wr, rot2(mul(p, sc), ang)), sp = o.spread ?? 1, ts = o.thumb ?? 1;
  const nf = Math.max(0, Math.min(4, Math.round((o.roots ?? 8) - 4))), forks = FORK_ORDER.slice(0, nf);
  const mk = mode === "scrape" ? 1.15 : mode === "open" ? 1.25 : mode === "reach" ? 0.3 : mode === "wrap" ? 0.5 : 1;
  const plan = LOBES.map((p, i) => ({ base: p, fan: LFAN[i], w: 22, lobe: 30, len: 75 + 55 * hash(seed + i * 3.1) }))
    .concat([{ base: [-ts * 16, 28], fan: ts * 0.7, w: 18, lobe: 26, len: 70 + 30 * hash(seed + 9.7) }]);
  const out = [];
  plan.forEach((q, i) => {
    const fan = i === 3 ? q.fan * (0.6 + 0.4 * sp) : q.fan * mk * sp, sg = (i === 3 ? fan : fan + 0.05 * (1 - i)) >= 0 ? 1 : -1, ph = hash(seed + i * 7.3) * TAU, NS = 18;
    const total = q.lobe + q.len, ds = total * sc / NS, dl = dirA(fan);
    let p = hp(sub(q.base, mul(dl, 6))); const pts = [], ws = [], angs = [];
    for (let j = 0; j <= NS; j++) {
      const d = j * total / NS, s = clamp((d - q.lobe) / q.len); pts.push(p);
      ws.push((d <= q.lobe ? q.w : lerp(q.w, 2, Math.pow(s, 0.8))) * sc);
      let a = a0 + fan;
      if (d > q.lobe) {
        if (mode === "floor") {
          const fl = o.floor ?? 958, nearF = clamp(1 - (fl - p[1]) / (70 * sc));
          a = lerp(a0 + fan * 0.6, sg * (1.25 + 0.25 * hash(seed + i)), ease(Math.max(nearF, s * 0.6))) + 0.35 * Math.sin(s * TAU + ph) * s;
          if (s > 0.8) a += sg * 1.4 * (s - 0.8);
        } else if (mode === "reach") a = a0 + fan + (o.curl ?? 1) * s * s * (0.8 + 0.4 * hash(seed + i)) + 0.3 * Math.sin(s * TAU + ph) * s;
        else if (mode === "scrape") a = a0 + fan * (0.6 + 0.6 * s) + 0.35 * Math.sin(s * TAU + ph) * s;
        else if (mode === "open") a = a0 + fan * (0.7 + 0.5 * s) + 0.4 * Math.sin(s * TAU + ph) * s;
        else if (mode === "wrap") { const T = o.target || add(wr, [-80, 70]), to = Math.atan2(-(T[0] - p[0]), T[1] - p[1]); a = lerp(a0 + fan, to + fan * 0.6, ease(Math.min(1, s * 1.5))) + 0.3 * Math.sin(s * TAU + ph) * s * (1 - s); }
        a += (o.sway ?? 0.1) * Math.pow(s, 1.5) * Math.sin(t * 1.7 + ph * 2 + s * 2);
      }
      angs.push(a);
      p = add(p, mul(dirA(a), ds));
      if (mode === "scrape" && o.drag && d > q.lobe) p = add(p, mul(o.drag, -0.012 * s * 6 * sc));
      if (o.floor != null && p[1] > o.floor) p = [p[0], o.floor];
    }
    out.push({ pts, ws, i, fork: false });
    if (forks.includes(i)) {   // one fork at mid-root, thinner, off to one side
      const jf = Math.round(NS * (q.lobe + q.len * (0.35 + 0.2 * hash(seed + i * 2.3))) / total), w0 = ws[jf] * 0.62, fl = (40 + 30 * hash(seed + i * 4.9)) * sc, fs = hash(seed + i * 6.1) > 0.5 ? 1 : -1;
      let fp = pts[jf]; const fpts = [], fws = [];
      for (let j = 0; j <= 8; j++) { const s = j / 8; fpts.push(fp); fws.push(lerp(w0, 2 * sc, Math.pow(s, 0.8))); fp = add(fp, mul(dirA(angs[jf] + fs * (0.55 + 0.5 * s * s)), fl / 8)); if (o.floor != null && fp[1] > o.floor) fp = [fp[0], o.floor]; }
      out.push({ pts: fpts, ws: fws, i: 10 + i, fork: true });
    }
  });
  return out;
}
const ribbonW = (pts, ws) => { const N = pts.length, L = [], Rr = []; for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], d = nrm(sub(b, a)), w = ws[i] / 2; L.push([pts[i][0] - d[1] * w, pts[i][1] + d[0] * w]); Rr.push([pts[i][0] + d[1] * w, pts[i][1] - d[0] * w]); } return L.concat(Rr.reverse()); };

// arm (item 11): shoulder -> elbow -> wrist, smooth taper W = [shoulder, elbow, wrist] (near 62/48/36, far 52/40/30), no elbow knob
function limbShape(sh, el, wr, t, seed, W = [62, 48, 36]) {
  const N = 20, base = spline([sh, add(lp2(sh, el, 0.5), mul(nrm([-(el[1] - sh[1]), el[0] - sh[0]]), 6)), el, lp2(el, wr, 0.5), wr], N), cen = [], wd = [], Wm = 2 * W[1] - 0.5 * (W[0] + W[2]);
  for (let i = 0; i <= N; i++) {
    const s = i / N, br = Math.sin(s * Math.PI) * 1.2 * Math.sin(t * 0.8 + seed);
    cen.push([base[i][0] + br, base[i][1]]);
    wd.push(W[0] * (1 - s) * (1 - s) + 2 * Wm * s * (1 - s) + W[2] * s * s);
  }
  const L = [], R = [];
  for (let i = 0; i <= N; i++) { const a = cen[Math.max(0, i - 1)], b = cen[Math.min(N, i + 1)], d = nrm(sub(b, a)); L.push([cen[i][0] - d[1] * wd[i] / 2, cen[i][1] + d[0] * wd[i] / 2]); R.push([cen[i][0] + d[1] * wd[i] / 2, cen[i][1] - d[0] * wd[i] / 2]); }
  return { cen, wd, out: L.concat(R.reverse()), at: (s, o) => { const j = clamp(s) * N, i = Math.min(N - 1, Math.floor(j)), u = j - i, p = lp2(cen[i], cen[i + 1], u), d = nrm(sub(cen[i + 1], cen[i])), w = lerp(wd[i], wd[i + 1], u); return [p[0] - d[1] * w / 2 * o, p[1] + d[0] * w / 2 * o]; } };
}

// forearm seams (#B7CB4B, 2 px, branching): seeded polylines in limb coordinates (s along, o across -1..1); upper arm gets one, the forearm five forks
function veins(seed) {
  const out = [], main = [];
  for (let i = 0; i < 9; i++) main.push([0.2 + i * 0.095, 0.3 * Math.sin(i * 1.3 + seed * 2.1)]);
  out.push({ pts: main, w: 2 });
  for (let f = 0; f < 6; f++) {
    const j = 2 + Math.floor(hash(seed * 7 + f * 3.3) * 6), sg = hash(seed * 3 + f) > 0.5 ? 1 : -1, pts = [main[j]];
    for (let q = 1; q <= 3; q++) pts.push([pts[q - 1][0] + 0.035 + 0.03 * hash(seed + f * 5 + q), Math.max(-0.85, Math.min(0.85, pts[q - 1][1] + sg * (0.2 + 0.08 * hash(seed + f + q * 4))))]);
    out.push({ pts, w: 1.5 });
  }
  return out;
}
function drawVeins(limb, seed, t, feed, boost, wave) {
  let s = ""; const col = mix(M.armSeam, M.spark2, feed * 0.8);
  for (const v of veins(seed)) for (let i = 1; i < v.pts.length; i++) {
    const a = limb.at(v.pts[i - 1][0], v.pts[i - 1][1]), b = limb.at(v.pts[i][0], v.pts[i][1]), sP = v.pts[i][0];
    const shim = 0.7 + 0.25 * Math.sin(t * 2.1 - sP * 6 + seed), w = Math.max(0, 1 - Math.abs(sP - (wave * 1.3 - 0.1)) / 0.22) * (wave > 0 ? 1 : 0);
    s += `<path d="M${P2(a)} L${P2(b)}" stroke="${w > 0.2 ? mix(col, M.eye, w * 0.5) : col}" stroke-width="${f1(v.w * (1 + w * 0.5))}" stroke-linecap="round" opacity="${f1(clamp(shim + w * 0.5 + boost) * 100) / 100}"/>`;
  }
  return s;
}


// one hand: ink, broken rim (outer edge), fill: palm + lobes/roots read as ONE silhouette; roots trail the lagged wrist; returns { svg, tips, grip, tip, out }
function drawHand(wr, ang, mode, o, t, seed, lag, rimC) {
  const sc = o.scale ?? 1, hp = (p) => add(wr, rot2(mul(p, sc), ang)), now = rootPts(wr, ang, mode, o, t, seed);
  let roots = now;
  if (lag) { const w2 = rootPts(lag.wr, lag.ang, lag.mode ?? mode, o, t, seed); roots = now.map((r, i) => (w2[i] && w2[i].pts.length === r.pts.length ? { ...r, pts: r.pts.map((p, j) => lp2(p, w2[i].pts[j], Math.pow(j / (r.pts.length - 1), 1.6) * 0.9)) } : r)); }
  const palmPts = PALM.map(hp), polys = [palmPts].concat(roots.map((r) => ribbonW(r.pts, r.ws))), all = polys.map((q, i) => sm(q, true, i ? 0.35 : 0.4)), rof = `translate(-3,-2)`;
  let s = `<g stroke-linejoin="round">`;
  for (const d of all) s += `<path d="${d}" fill="${M.armL}" stroke="${M.armL}" stroke-width="${f1(5 * Math.max(0.5, sc))}"/>`;
  all.forEach((d, i) => { if (i === 0 || i % 2 === 1) s += `<path d="${d}" fill="${rimC}" transform="${rof}" opacity=".95"/>`; });
  for (const d of all) s += `<path d="${d}" fill="${M.arm}"/>`;
  roots.forEach((r, i) => { if (!r.fork && i % 2 === 0) s += `<path d="${sm(ribbonW(r.pts.slice(5), r.ws.slice(5).map((w) => w * 0.35)), true, 0.35)}" fill="${M.armT}" opacity=".85"/>`; });
  // ember seams on the back of the hand: three short hairlines from the wrist toward the lobes
  [[-14, 22], [0, 40], [15, 24]].forEach((v, i) => { s += `<path d="M${P2(hp([v[0] * 0.2, 4]))} L${P2(hp([v[0], 20 + i * 5]))} L${P2(hp([v[0] * 1.2, 56 + (v[1] - 22) * 0.5]))}" stroke="${M.armSeam}" stroke-width="1.6" fill="none" opacity="${f1(0.6 + 0.3 * Math.sin(t * 2.1 + i))}" stroke-linecap="round"/>`; });
  s += `</g>`;
  const tips = roots.map((r) => r.pts[r.pts.length - 1]), mid = roots.find((r) => r.i === 1);
  return { svg: s, tips, grip: hp([0, 42]), tip: mid.pts[mid.pts.length - 1], out: polys };
}

// ---- wing cases (item 12): exactly two long leaves (~3:1). Leading arc + torn trailing edge (wedge notches 25-60 deep, 18-40 wide by hash), holes 14-30 px
// in the last 120 px (they show what is behind), smoke curls 30-50 px off the wedge tips (#211A49); flat #464076, tone #302654 on the inner 40 %, outline 3 px
// #1A1534; ochre at 22 / 48 / 74 % of the width: dots 4-9 px, scallops 12-20 px (3 px), a 2 px zigzag; rim band 8 px in 9-11 dashes fading over the last 30 %
const W1o = [[312, 194], [372, 128], [446, 91], [520, 88], [595, 111], [672, 196], [736, 321]];
const W1t = [[736, 321], [748, 410], [713, 520], [638, 480]];
const W1i = [[638, 480], [628, 400], [600, 322], [548, 262], [470, 226], [392, 206]];
const W2o = [[360, 184], [430, 148], [505, 146], [565, 180], [600, 250], [614, 345], [605, 441]];
const W2t = [[605, 441], [596, 484], [556, 428]];
const W2i = [[556, 428], [540, 362], [505, 302], [455, 252], [404, 212]];
function wingDraw(tf, root, ang, o, t, seed) {
  const rt = tf(root), rp = (p) => add(rt, rot2(sub(tf(p), rt), ang));
  const wob = (p, i) => [p[0] + 1.2 * Math.sin(t * 0.9 + i * 1.9 + seed), p[1] + 1 * Math.sin(t * 1.1 + i * 2.3 + seed * 2)];
  const O = spline(o.outer, 40).map(rp), I = spline([o.outer[0]].concat(o.inner.slice().reverse()), 40).map(rp), at = (u, v) => lp2(O[Math.round(clamp(u) * 40)], I[Math.round(clamp(u) * 40)], v);
  // torn trailing edge: resample, cut nN V notches, push the wedge tips out a little
  const TE = spline(o.trail, 48).map(rp), cum = [0]; for (let i = 1; i < TE.length; i++) cum.push(cum[i - 1] + dist(TE[i], TE[i - 1]));
  const Ltot = cum[cum.length - 1], cen = lp2(at(0.5, 0.5), at(0.85, 0.5), 0.5), atL = (d) => { let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; const q = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return { p: lp2(TE[i - 1], TE[i], q), tg: nrm(sub(TE[i], TE[i - 1])) }; };
  const inw = (p, tg) => { const n = [-tg[1], tg[0]]; return (n[0] * (cen[0] - p[0]) + n[1] * (cen[1] - p[1])) > 0 ? n : mul(n, -1); };
  const nN = o.notches ?? 7, torn = [TE[0]], tips = [];
  for (let j = 0; j < nN; j++) {
    const c = Ltot * (j + 0.6) / (nN + 0.2), w = 18 + 22 * hash(seed + j * 3.7), dp = 25 + 35 * hash(seed + j * 5.3), A = atL(c - w / 2), B = atL(c + w / 2), C = atL(c), n = inw(C.p, C.tg);
    if (j > 0) { const T0 = atL(Ltot * (j + 0.1) / (nN + 0.2)), nt = inw(T0.p, T0.tg); const tip = add(T0.p, mul(nt, -(6 + 8 * hash(seed + j)))); torn.push(tip); tips.push({ p: tip, n: mul(nt, -1) }); }
    torn.push(A.p, add(C.p, add(mul(n, dp), mul(C.tg, (hash(seed + j * 9) - 0.5) * 8))), B.p);
  }
  torn.push(TE[TE.length - 1]);
  const outline = O.concat(torn.slice(1, -1), I.slice().reverse()).map(wob);
  const holes = [];
  for (let i = 0; i < (o.holes ?? 4); i++) { const c = at(0.82 + 0.14 * hash(seed + i * 4.4), 0.25 + 0.5 * hash(seed + i * 2.9)), r = (14 + 16 * hash(seed + i * 1.7)) / 2;
    holes.push(Array.from({ length: 7 }, (_, j) => add(c, rot2([r * (0.7 + 0.5 * hash(seed + i * 7 + j)), 0], j * 360 / 7 + 30 * hash(seed + i))))); }
  const d = sm(outline, true, 0.3) + holes.map((h) => sm(h, true, 0.4)).join(""), id = nid();
  let s = `<clipPath id="${id}"><path d="${d}" clip-rule="evenodd"/></clipPath><path d="${d}" fill="${o.fill ?? M.wingCase}" fill-rule="evenodd"/><g clip-path="url(#${id})">`;
  s += `<path d="${sm(Array.from({ length: 21 }, (_, i) => at(i / 20, 0.6)).concat(I.slice().reverse(), torn.slice(1, -1).reverse()), true, 0.3)}" fill="${M.wingCaseT}"/>`;
  // rim band: 8 px ochre dashes just inside the leading edge, fading toward the torn end
  const nd = o.dashes ?? 10;
  for (let i = 0; i < nd; i++) { const u0 = (i + 0.12 * hash(seed + i)) / nd, u1 = u0 + (0.62 + 0.25 * hash(seed + i * 3)) / nd, a = 1 - sstep(0.7, 1, (u0 + u1) / 2);
    if (a > 0.02) s += `<path d="M${spline(Array.from({ length: 5 }, (_, j) => at(lerp(u0, u1, j / 4), 0.03)), 8).map(P2).join("L")}" fill="none" stroke="${M.ochre}" stroke-width="8" stroke-linecap="round" opacity="${f1(a * 100) / 100}"/>`; }
  const rowU = (i, n, u0, u1) => u0 + (u1 - u0) * (i + 0.5) / n;
  for (let i = 0; i < (o.dots ?? 18); i++) { const p = at(rowU(i, o.dots ?? 18, 0.06, 0.9), 0.22 + 0.02 * Math.sin(i * 1.7)); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1((4 + 5 * hash(seed + i * 1.3)) / 2)}" fill="${M.ochre}"/>`; }
  for (let i = 0; i < (o.scallops ?? 12); i++) { const u = rowU(i, o.scallops ?? 12, 0.08, 0.88), p = at(u, 0.48), q = at(Math.min(1, u + 0.03), 0.48), a = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI, w = 12 + 8 * hash(seed + i * 2.2);
    s += `<path d="M${f1(-w / 2)},3 Q${f1(-w / 2)},${f1(-w * 0.55)} 0,${f1(-w * 0.55)} Q${f1(w / 2)},${f1(-w * 0.55)} ${f1(w / 2)},3" transform="translate(${f1(p[0])},${f1(p[1])}) rotate(${f1(a)})" fill="none" stroke="${M.ochre}" stroke-width="3" stroke-linecap="round"/>`; }
  const nz = o.zig ?? 14, zz = []; for (let i = 0; i <= nz * 2; i++) zz.push(at(0.1 + 0.76 * i / (nz * 2), 0.74 + (i % 2 ? 0.05 : -0.05)));
  s += `<path d="M${zz.map(P2).join("L")}" fill="none" stroke="${M.ochre}" stroke-width="2" stroke-linejoin="miter"/>`;
  s += `</g>` + ink(d, 3, seed, M.wingCaseL, 0.25);
  // smoke curls off the wedge tips: each touches its tip
  const nc = Math.min(o.curls ?? 5, tips.length);
  for (let i = 0; i < nc; i++) { const tp = tips[Math.floor(i * tips.length / nc)], r = (30 + 20 * hash(seed + i * 8.1)) / 3, rot = Math.atan2(-tp.n[1], -tp.n[0]);
    s += `<path d="${curl(tp.p, r, rot, i % 2 ? 1 : -1, 13, seed + i, t)}" fill="${M.body}"/>`; }
  return { svg: s, outer: O, inner: I, tornEdge: torn, out: outline };
}

// seeded smoke curl: a tapered spiral hook (only the unfold's 90 px curl uses it)
function curl(base, r, rot, dir, w, seed, t) {
  const pts = Array.from({ length: 12 }, (_, i) => { const s = i / 11, a = rot + dir * s * 4.4 + 0.12 * Math.sin(t * 0.8 + seed), rr = r * (1 - 0.62 * s); return [base[0] + Math.cos(a) * rr - Math.cos(rot) * r, base[1] + Math.sin(a) * rr - Math.sin(rot) * r]; });
  return LK.taper(pts, w, 1.5, 0, seed);
}
// soft smoke wisp: an S-curved tapered strand that drifts slowly (no hooks)
function wisp(a, b, amp, w0, seed, t) {
  const pts = Array.from({ length: 12 }, (_, i) => { const u = i / 11, p = lp2(a, b, u), d = nrm(sub(b, a)), nv = [-d[1], d[0]], o = amp * Math.sin(u * 5 + seed * 3 + t * 0.6) * Math.pow(u, 0.8); return add(p, mul(nv, o)); });
  return { pts, d: LK.taper(pts, w0, 1.5, w0 * 0.15, seed) };
}

// the smoke body (loom px): neck (210,227) -> spine (325,155) -> hump (464,126) -> (690,310) -> kink (707,523) -> slim waist -> chest front; the tails hang from the waist
const BODY = [[206, 238], [238, 206], [280, 178], [325, 155], [395, 133], [464, 126], [540, 146], [606, 196], [660, 256], [690, 310], [706, 380], [712, 455], [707, 523],
  [688, 572], [650, 600], [596, 606], [540, 594], [488, 566], [446, 540], [400, 526], [345, 504], [286, 466], [246, 426], [224, 374], [216, 320], [210, 274]];
const TROOT = [[470, 548], [574, 590], [672, 548]], TW = [96, 118, 104];
// a smoke ribbon: width falls fast from the root (w0 (1-u)^1.4 + w1), seeded swell
const ribbonPts = (pts, w0, w1, seed) => { const N = pts.length, L = [], Rr = []; for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], d = nrm(sub(b, a)), u = i / (N - 1), w = (w0 * Math.pow(1 - u, 1.4) + w1) * (0.9 + 0.2 * hash(seed + i * 1.7)) / 2; L.push([pts[i][0] - d[1] * w, pts[i][1] + d[0] * w]); Rr.push([pts[i][0] + d[1] * w, pts[i][1] - d[0] * w]); } return L.concat(Rr.reverse()); };
// chest opening (Sol): hollow window inside the body; axis from the top edge to the bottom edge
const CHEST = [[235, 314], [272, 304], [310, 310], [366, 376], [416, 454], [404, 486], [373, 501], [318, 470], [263, 423], [240, 370]];

// ---- head: shield (Sol path), antennae, eyes, mouth; frame hc / ha / hs / yaw (0 = 3/4, 1 = frontal)
const SH0 = [[-56, -6], [-28, -47], [38, -53], [62, -21], [46, 32], [15, 61], [-40, 32]], SH1 = [[-58, -14], [-34, -50], [34, -50], [58, -14], [48, 30], [0, 62], [-48, 30]];
function headDraw(R, st, t, m, smile, burn) {
  const { hc, ha, hs, yaw } = R, Hm = (p) => add(hc, mul(rot2(p, ha), hs)), shake = burn * 2.2 * Math.sin(t * 40), y = clamp(yaw), e = ease(clamp(m)), feed = clamp(st.feed ?? 0);
  const sh = SH0.map((p, i) => Hm(lp2(p, SH1[i], y))), tipL = lp2([15, 61], [0, 62], y);
  const eyes = [lp2([-22, -8], [-30, -12], y), lp2([24, -12], [30, -12], y)].map(Hm);
  let s = "";
  // antennae: tapered 8 -> 1.5, ochre 8 px joints, sway with hash phase
  const roots = [lp2([-49, -17], [-30, -46], y), lp2([29, -44], [30, -46], y)], tips = [lp2([71, -173], [-84, -165], y), lp2([202, -166], [96, -172], y)];
  roots.forEach((r0, i) => {
    const sw = Math.sin(t * 0.9 + i * 2.4) * 8 + Math.sin(t * 1.7 + i) * 3, a = Hm(r0), b0 = Hm(add(tips[i], [sw, Math.cos(t * 1.1 + i) * 4])), b = [b0[0], R.ceil != null ? Math.max(b0[1], R.ceil) : b0[1]];
    const d = sub(b, a), mid = add(lp2(a, b, 0.5), mul(nrm([d[1], -d[0]]), (i ? 0.22 : 0.3) * Math.hypot(d[0], d[1]) * (y > 0.5 ? (i ? -0.5 : 0.5) : 1))), pts = Array.from({ length: 14 }, (_, j) => quad(a, mid, b, j / 13));
    s += `<path d="${LK.taper(pts, 9 * hs, 2.2, 0, i)}" fill="${M.headL}"/><path d="${LK.taper(pts, 6.5 * hs, 1, 0, i)}" fill="${M.head}"/>`;
    [0.2, 0.36, 0.52, 0.66, 0.8, 0.92].forEach((u, q) => { const p0 = quad(a, mid, b, u), p1 = quad(a, mid, b, u + 0.035); s += `<path d="M${P2(p0)} L${P2(p1)}" stroke="${M.ochre}" stroke-width="${f1(lerp(7, 2.4, u) * hs)}" opacity="${q % 2 ? 0.85 : 1}"/>`; });
  });
  // the split (open mouth): a long narrow lens from inside the mask past its tip toward the chest; jaws around it are part of the head
  let lens = null, jaw = null, Lp = [], Rp = [];
  if (e > 0.12) {
    const S = Hm(lp2([-6, 22], [0, 16], y)), Z = lp2(Hm(add(tipL, [0, 8])), R.zc, e), W = lerp(24, 32, y) * hs * e, d = nrm(sub(Z, S)), nv = [-d[1], d[0]], NQ = 14;
    const bow = (u) => mul(nv, (y < 0.5 ? -10 : 0) * hs * Math.sin(Math.PI * u));
    for (let i = 0; i <= NQ; i++) { const u = i / NQ, c0 = add(lp2(S, Z, u), bow(u)), h = W / 2 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.04)), 0.8) * (1 - 0.35 * u); Lp.push(add(c0, mul(nv, -h))); Rp.push(add(c0, mul(nv, h))); }
    lens = Lp.concat(Rp.slice().reverse());
    const jw = (i, sg) => { const u = i / NQ, c0 = add(lp2(S, Z, u), bow(u)), h = Math.max(W / 2 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.04)), 0.8) * (1 - 0.35 * u) + 7 * hs, lerp(lerp(40, 47, y), 9, Math.pow(u, 0.85)) * hs); return add(c0, mul(nv, sg * h)); };
    jaw = Array.from({ length: NQ + 1 }, (_, i) => jw(i, -1)).concat([add(Z, mul(d, 10 * hs))], Array.from({ length: NQ + 1 }, (_, i) => jw(NQ - i, 1)));
  }
  // jaws + shield as one head silhouette: ink both, fill both, then the shield's painted detail
  const sd = LK.smoothPath(sh, true, 0.38);
  if (jaw) { const jd = sm(jaw, true, 0.4); s += `<path d="${jd}" fill="${M.headL}" stroke="${M.headL}" stroke-width="${f1(6 * hs)}" stroke-linejoin="round"/><path d="${sd}" fill="${M.headL}" stroke="${M.headL}" stroke-width="${f1(6 * hs)}"/><path d="${jd}" fill="${M.head}"/>`; }
  s += LK.paint(sh, { id: nid(), fill: M.head, shade: M.headL, rim: M.bodyRim, rimW: 3 * hs, side: -1, off: 3, cols: [M.headT, M.head], np: 3, pa: 0.5, seed: 91, ink: 0, ten: 0.38 });
  if (!jaw) s += ink(sd, 3, 17, M.headL, 0.25);
  if (jaw) {   // the jaws continue the mask: refill the overlap so no outline crosses the mouth
    const id = nid(); s += `<clipPath id="${id}"><path d="${sm(jaw, true, 0.4)}"/></clipPath><path d="${sd}" fill="${M.head}" clip-path="url(#${id})"/>`;
    // interior dark, chest light seen down the throat, 2 x 9 paired needle teeth (off-white) lining both edges
    const ld = sm(lens, true, 0.3), lid = nid(), Z = Lp[Lp.length - 1];
    s += `<path d="${ld}" fill="${M.headL}" stroke="${M.headL}" stroke-width="${f1(2.5 * hs)}"/><clipPath id="${lid}"><path d="${ld}"/></clipPath>`;
    // FABLE-CHECK-1 item 14: no chest light in the throat (no red / brown in the mouth); 2 x 8 needle teeth #FFF0A6 .85 on BOTH edges, never darkened
    const nT = 8;
    for (const [E, O, ph] of [[Lp, Rp, 0], [Rp, Lp, 0.5]]) for (let i = 0; i < nT; i++) {
      const u = 0.06 + 0.86 * (i + ph) / nT, j = u * (E.length - 1), i0 = Math.floor(j), q = j - i0, p = lp2(E[i0], E[Math.min(E.length - 1, i0 + 1)], q), o2 = lp2(O[i0], O[Math.min(O.length - 1, i0 + 1)], q);
      const tg = nrm(sub(E[Math.min(E.length - 1, i0 + 1)], E[i0])), gap = dist(p, o2), L = Math.max(4 * hs, Math.min(gap * 0.95, (4 + 6 * Math.sin(u * Math.PI)) * hs)), w = (2.8 + 1.2 * Math.sin(u * Math.PI)) * hs, dn = nrm(sub(o2, p));
      s += `<path d="M${P2(add(p, mul(tg, -w / 2)))} L${P2(add(p, mul(tg, w / 2)))} L${P2(add(p, mul(dn, L)))}Z" fill="${M.eye}" opacity=".85"/>`;
    }
    s += ink(sm(jaw, true, 0.4), 2.5, 23, M.headL, 0.25);
  }
  // closed faces: watch = thin vertical seam down 60 % of the shield; smile = shallow 76 px curve with a short row of teeth
  if (!jaw) {
    if (smile > 0.05) {
      const hw = lerp(30, 38, y), a = Hm([-hw + lerp(6, 0, y), 22]), b2 = Hm([hw + lerp(4, 0, y), 20]), cpt = Hm([lerp(4, 0, y), 22 + 16 * smile]);
      s += `<path d="M${P2(a)} Q${P2(cpt)} ${P2(b2)}" fill="none" stroke="${M.headL}" stroke-width="${f1(3.4 * hs)}" stroke-linecap="round"/><path d="M${P2(a)} Q${P2(cpt)} ${P2(b2)}" fill="none" stroke="${M.meat}" stroke-width="${f1(1.1 * hs)}" opacity=".55" stroke-linecap="round"/>`;
      for (let i = 0; i < 9; i++) { const u = 0.14 + 0.72 * i / 8, p = quad(a, cpt, b2, u), h = (4 + 2.5 * Math.sin(u * Math.PI)) * hs * smile, w = 2.6 * hs; s += `<path d="M${f1(p[0] - w / 2)},${f1(p[1] - 1)} L${f1(p[0] + w / 2)},${f1(p[1] - 1)} L${f1(p[0])},${f1(p[1] + h)}Z" fill="${M.eye}" opacity=".85"/>`; }
    } else {
      const t0 = Hm([lerp(14, 0, y), -44]), t1 = Hm([lerp(18, 0, y), 22]);
      s += `<path d="M${P2(t0)} Q${P2(add(lp2(t0, t1, 0.5), [1.5 * hs, 0]))} ${P2(t1)}" fill="none" stroke="${M.meat}" stroke-width="${f1(1.5 * hs)}" opacity=".75"/>`;
    }
  }
  // eyes: 5 px pinpoints, never blink; ramp with the unfold
  // eyes (item 14): core = 0.045 x head width (min 7 screen px) #FFF0A6 + one flat disc twice that at .25; ramp with the unfold
  const eg = R.U.eyes, kS = R.kS ?? 1, er = Math.max(0.045 * 118 * hs * kS, 7) / kS / 2 * (0.6 + 0.4 * eg), ec = mix(M.head, mix(M.eye, M.feedTongue, 0.5 * feed), eg);
  eyes.forEach((p) => { s += `<circle cx="${f1(p[0] + shake)}" cy="${f1(p[1])}" r="${f1(er * 2)}" fill="${ec}" opacity="${f1(0.25 * eg * 100) / 100}"/><circle cx="${f1(p[0] + shake)}" cy="${f1(p[1])}" r="${f1(er)}" fill="${ec}"/>`; });
  return { svg: s, eyes, mouthApex: lens ? Lp[Lp.length - 1] : Hm(tipL), mouth: lens ? [Lp[0], Rp[0]] : [Hm([-30, 24]), Hm([30, 24])], center: hc, out: [sh].concat(jaw ? [jaw] : []) };
}

// ---- chest (item 14): the smooth hollow opening (poly), base #93AF37 (chestT), #DCE94B core at 70 %, #F8E77A flame tongue at 30 %; seven bars clipped to it,
// each bowed 16 % of the opening width; light = two flat #A8C748 discs, screen .20 / .10 (no blur, no grey). ribs (unfold) closes it across to a slit (.1).
// burn: core -> fireHot / spark2 / fireCore; the even bars crack apart from .55, the odd three hold to .9.
function chestDraw(poly, ax, st, t, o) {
  const feed = clamp(st.feed ?? 0), glow = clamp((st.glow ?? 1) * (o.glowK ?? 1)), fireK = o.fire ?? 0, a = o.alpha ?? 1, ro = Math.max(0.1, o.ribs ?? 1), cs = o.scale ?? 1;
  const core = mix(mix(M.chest, M.feed, feed), M.fireHot, fireK), coreT = mix(mix(M.chestT, M.feedT, feed), M.spark2, fireK), tongue = mix(mix(M.chestTongue, M.feedTongue, feed), M.fireCore, fireK);
  const haloC = mix(mix(M.glow, M.feed, feed), M.firePool, fireK);
  const c = ax.c, u = ax.dir, v = [-u[1], u[0]], L = ax.len * cs, dot = (q, w) => q[0] * w[0] + q[1] * w[1];
  const P = poly.map((p) => { const d = sub(p, c); return add(c, add(mul(u, dot(d, u) * cs), mul(v, dot(d, v) * cs * ro))); }), id = nid(), od = sm(P, true, 0.5);
  const vs = P.map((p) => dot(sub(p, c), v)), Wd = Math.max(...vs) - Math.min(...vs), vc = (Math.max(...vs) + Math.min(...vs)) / 2, ang = Math.atan2(u[1], u[0]) * 180 / Math.PI, pulse = 0.94 + 0.06 * Math.sin(t * 2.2);
  let s = `<g opacity="${f1(a * 100) / 100}">`;
  const rw = Math.max(6, Math.min(Wd, L) * 0.16);   // two flat screen bands hugging the opening (.20 inner, .10 outer): a green rim of light, not a grey disc
  s += `<g style="mix-blend-mode:screen" fill="none" stroke="${haloC}" stroke-linejoin="round"><path d="${od}" stroke-width="${f1(rw * 4)}" opacity="${f1(0.1 * glow * 100) / 100}"/><path d="${od}" stroke-width="${f1(rw * 2)}" opacity="${f1(0.2 * glow * 100) / 100}"/></g>`;
  s += `<path d="${od}" fill="${M.bodyL}" stroke="${M.bodyL}" stroke-width="8"/><clipPath id="${id}"><path d="${od}"/></clipPath><g clip-path="url(#${id})">`;
  s += `<path d="${od}" fill="${mix(M.bodyL, coreT, glow)}"/>`;
  s += `<path d="${sm(P.map((p) => add(lp2(c, p, 0.7), mul(u, -4))), true, 0.5)}" fill="${mix(M.bodyL, core, glow)}"/>`;
  // flame tongue rising up the axis from the lower part (30 % of the opening), flickers
  const fh = L * (0.42 + 0.05 * Math.sin(t * 5.1) + 0.03 * Math.sin(t * 8.3)) * (1 + fireK * 0.4), fw = Wd * 0.15, lean = L * 0.05 * Math.sin(t * 1.9), b0 = add(add(c, mul(v, vc)), mul(u, L * 0.26));
  const fp = (x, y2) => add(b0, add(mul(v, x), mul(u, -y2)));
  s += `<path d="M${P2(fp(-fw, 0))} Q${P2(fp(-fw * 0.9, fh * 0.45))} ${P2(fp(lean, fh))} Q${P2(fp(fw * 0.9, fh * 0.45))} ${P2(fp(fw, 0))} Q${P2(fp(0, -fw * 0.5))} ${P2(fp(-fw, 0))}Z" fill="${tongue}" opacity="${f1(clamp(0.95 * glow * pulse) * 100) / 100}"/>`;
  if (fireK > 0.2) s += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(L * 0.14)}" ry="${f1(Wd * 0.14)}" transform="rotate(${f1(ang)} ${f1(c[0])} ${f1(c[1])})" fill="${M.fireCore}" opacity="${f1(fireK)}"/>`;
  // seven bars, pitch L/7.6, 10-14 px (scaled with the opening), bowed 16 % of its width, clipped
  const pitch = L / 7.6, ks = clamp(L / 210, 0.3, 1.4), W = Wd * 0.62, bow = 0.16 * Wd;
  for (let i = 0; i < 7; i++) {
    const dd = (i - 3) * pitch + (i % 2 ? 1.5 : -1.5) * ks, th = (10 + 4 * hash(60 + i)) * ks, pc = add(add(c, mul(u, dd - bow * 0.5)), mul(v, vc));
    const brk = i % 2 === 0 ? clamp(((o.burn ?? 0) - (0.55 + 0.05 * i)) / 0.25) : 0, fade = (o.burn ?? 0) > 0.9 ? 1 - sstep(0.9, 0.98, o.burn) : 1;
    const bar = (x0, x1, off) => { const A = add(add(pc, mul(v, x0)), off), B = add(add(pc, mul(v, x1)), off), C = add(add(add(pc, mul(v, (x0 + x1) / 2)), mul(u, bow * 2)), off), dl = `M${P2(A)} Q${P2(C)} ${P2(B)}`, hi = mul(u, -th * 0.22);
      return `<g opacity="${f1(fade * 100) / 100}"><path d="${dl}" fill="none" stroke="${M.ribsL}" stroke-width="${f1(th + 4 * ks)}" stroke-linecap="round"/><path d="${dl}" fill="none" stroke="${M.ribs}" stroke-width="${f1(th)}" stroke-linecap="round"/><path d="M${P2(add(A, hi))} Q${P2(add(C, hi))} ${P2(add(B, hi))}" fill="none" stroke="${M.ribsT}" stroke-width="${f1(th * 0.34)}" opacity="${f1(0.45 + 0.4 * Math.sin(t * 2.2 - i * 0.55))}"/></g>`; };
    if (brk <= 0) s += bar(-W, W, [0, 0]);
    else { const dk = ease(brk) * 90; s += bar(-W, -4, add(mul(v, -dk), mul(u, -dk * 0.5))) + bar(4, W, add(mul(v, dk), mul(u, -dk * 0.3))); }
  }
  s += `</g>` + ink(od, 3, 33, M.bodyL, 0.25) + `</g>`;
  return s;
}
// the bars' striped light on a wall or a face (screen px): seven angled stripes between the bar shadows
export function ribStripes(c = {}, st = {}, t = 0) {
  const k = st.k ?? 1, len = st.len ?? 900, ang = st.ang ?? 70, col = mix(M.chest, M.feed, clamp(st.feed ?? 0)), a = (st.alpha ?? 0.22) * (0.9 + 0.1 * Math.sin(t * 2.2));
  let s = `<g transform="translate(${f1(c.x ?? 0)},${f1(c.y ?? 0)}) rotate(${ang})" style="mix-blend-mode:screen" opacity="${f1(a * 100) / 100}">`;
  for (let i = 0; i < 7; i++) s += `<path d="M0,${f1((i - 3) * 24 * k + 8 * k)} L${len},${f1((i - 3) * 38 * k + 16 * k)} L${len},${f1((i - 3) * 38 * k + 34 * k)} L0,${f1((i - 3) * 24 * k + 20 * k)}Z" fill="${col}"/>`;
  return s + "</g>";
}


// ---- the smoke skirt (item 13): below the kink the body is smoke, no outline. From the waist it widens to the tails' span; its bottom + back edge = 11 scallop
// curls (r ~18-45, drifting 6 px over 2.4 s by hash phase); three flat tones: rim headT (#2B224D), body (#211A49), bodyT (#161330); the three tails are darker
// S-sweeps INSIDE it; the lowest edge 22 px above the tails' floor line, a flat shadow bodyL .35 under it; 5 wisps 3-6 px wide, each touching the edge.
function skirtDraw(R, P, t) {
  const tl = P.tails, xs = tl.map((p) => p[0]), fy = Math.max(...tl.map((p) => p[1])), yb = fy - 22;
  const K = R.tf([707, 523]), F = R.tf([446, 546]), BL = [Math.min(...xs) - 8, yb], BR = [Math.max(...xs) + 14, yb];
  const front = spline([F, add(lp2(F, BL, 0.5), [-12, 0]), BL], 10), edge = spline([BL, lp2(BL, BR, 0.5), BR, add(lp2(BR, K, 0.5), [34, 0]), K], 60);
  const cum = [0]; for (let i = 1; i < edge.length; i++) cum.push(cum[i - 1] + dist(edge[i], edge[i - 1]));
  const Lt = cum[cum.length - 1], atL = (d) => { let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; return lp2(edge[i - 1], edge[i], (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1)); };
  const nC = 11, wts = Array.from({ length: nC }, (_, j) => 0.6 + 0.8 * hash(j * 3.3 + 71)), wsum = wts.reduce((a, b) => a + b, 0), cuts = [0];
  wts.forEach((w) => cuts.push(cuts[cuts.length - 1] + w / wsum * Lt));
  let d = `M${P2(front[0])}` + front.slice(1).map((p) => `L${P2(p)}`).join(""), curls = "", wisps = "";
  const outPts = front.slice();
  for (let j = 0; j < nC; j++) {
    const a = atL(cuts[j]), e = atL(cuts[j + 1]), sl = cuts[j + 1] - cuts[j], m = lp2(a, e, 0.5), tg = nrm(sub(e, a)), on = [-tg[1], tg[0]], dr = 3 * Math.sin(TAU * t / 2.4 + hash(j * 5.1) * TAU);
    const ctl = add(m, mul(on, sl * 0.62 + dr));
    d += `Q${P2(ctl)} ${P2(e)}`; outPts.push(add(m, mul(on, sl * 0.31 + dr / 2)), e);
    curls += `<path d="${curl(add(m, mul(on, sl * 0.12)), sl * 0.2, Math.atan2(on[1], on[0]), j % 2 ? 1 : -1, 4.5, 90 + j, t)}" fill="${M.headT}"/>`;
    if (j % 2 === 1 && wisps.split("<path").length <= 5) { const L = 40 + 40 * hash(j * 2.9), wd = wisp(a, add(a, add(mul(on, L), [10 + 10 * hash(j), 6])), 6, 3 + 3 * hash(j * 1.3), 60 + j, t); wisps += `<path d="${wd.d}" fill="${M.headT}"/>`; }
  }
  const inner = [R.tf([650, 470]), R.tf([540, 482]), R.tf([480, 520])];
  d += inner.map((p) => `L${P2(p)}`).join("") + "Z";
  const out = outPts.concat(inner), id = nid(), cx = (BL[0] + BR[0] + K[0] + F[0]) / 4, cy = (BL[1] + BR[1] + K[1] + F[1]) / 4;
  let s = `<ellipse cx="${f1((BL[0] + BR[0]) / 2 + 10)}" cy="${f1(fy - 2)}" rx="${f1((BR[0] - BL[0]) / 2 + 40)}" ry="13" fill="${M.bodyL}" opacity=".35"/>`;
  s += wisps + `<path d="${d}" fill="${M.headT}" stroke="${M.headT}" stroke-width="8" stroke-linejoin="round"/><path d="${d}" fill="${M.body}"/>`;
  s += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="${M.bodyT}" transform="translate(${f1(cx + 16)},${f1(cy + 12)}) scale(.76) translate(${f1(-cx)},${f1(-cy)})"/>`;
  TROOT.forEach((r0, i) => {   // the three tails: darker S-sweeps inside the skirt
    const a = R.tf(r0), e = [tl[i][0], yb - 12], n = nrm([-(e[1] - a[1]), e[0] - a[0]]), amp = [26, 30, 24][i];
    const pts = Array.from({ length: 15 }, (_, j) => { const u = j / 14; return add(lp2(a, e, u), mul(n, amp * Math.sin(u * TAU * 0.9 + i * 1.9 + t * 0.55) * Math.min(1, u * 2))); });
    s += `<path d="${sm(ribbonW(pts, pts.map((_, j) => lerp(44, 8, j / 14))), true, 0.4)}" fill="${M.bodyL}" opacity=".8"/>`;
  });
  s += curls + `</g>`;
  return { svg: s, out, bottom: yb };
}

// ---- burn (item 4, Sol §4): b 0..1 = 0..4.5 s. No global opacity: the body leaves in pieces (holes eat it from the wing edge and the back toward the head,
// 18 smoke crescents tear off the contour and drift 45-180 px up/right), head + odd rib bars hold to ~.85; the chest core flares .65 -> 1.2 -> .12;
// 1,000 sparks spiral from 40 px above the chest into the thatch; fire pool #FF9827 behind (475 x 235 screen px, blur 16), the oil pool on the floor.
function lune(w) { const h = w * 0.5, th = w * 0.22; return `M${-h},0 Q0,${-h * 0.9} ${h},0 Q0,${-h * 0.9 + th * 2.2} ${-h},0Z`; }
const pip = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], q = poly[j]; if ((a[1] > p[1]) !== (q[1] > p[1]) && p[0] < (q[0] - a[0]) * (p[1] - a[1]) / (q[1] - a[1]) + a[0]) c = !c; } return c; };
function burnHoles(polys, R, b, w1) {
  const all = polys.flat(), bx = [Math.min(...all.map((p) => p[0])), Math.min(...all.map((p) => p[1])), Math.max(...all.map((p) => p[0])), Math.max(...all.map((p) => p[1]))];
  const dn = nrm([1, -0.7]), pr = (p) => p[0] * dn[0] + p[1] * dn[1], c4 = [[bx[0], bx[1]], [bx[2], bx[1]], [bx[0], bx[3]], [bx[2], bx[3]]].map(pr), p0 = Math.min(...c4), p1 = Math.max(...c4);
  let s = "", n = 0;
  for (let y = bx[1]; y <= bx[3] + 40; y += 44) for (let x = bx[0]; x <= bx[2] + 40; x += 44) {
    n++; const p = [x + (hash(n * 1.3) - 0.5) * 16, y + (hash(n * 2.7) - 0.5) * 16];
    if (!polys.some((q) => pip(p, q)) && !polys.some((q) => q.some((v) => dist(v, p) < 34))) continue;
    const late = dist(p, R.hc) < 95 * R.hs || dist(p, R.cc) < 120, s0 = late ? 0.82 + 0.1 * hash(n * 3.9) : 0.36 + 0.44 * (1 - (pr(p) - p0) / (p1 - p0 || 1)) + 0.06 * hash(n * 5.1);
    const u = clamp((b - s0) / 0.12); if (u <= 0) continue;
    const r = (36 + 16 * hash(n * 6.7)) * ease(u);
    s += `<path d="${sm(Array.from({ length: 9 }, (_, j) => add(p, rot2([r * (0.75 + 0.45 * hash(n * 9 + j)), 0], j * 40))), true, 0.5)}" fill="#000"/>`;
  }
  for (let i = 0; i < 8; i++) {   // curled holes cut into the outer wing edge first
    const s0 = 0.3 + 0.22 * hash(i * 4.3 + 2), u = clamp((b - s0) / 0.15); if (u <= 0) continue;
    const p = w1.outer[Math.floor((0.25 + 0.7 * i / 8) * (w1.outer.length - 1))], r = (18 + 18 * hash(i * 2.2)) * ease(u);
    s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r)}" fill="#000"/><path d="${curl(add(p, [r * 0.6, r * 0.4]), r * 0.7, 0.8 + i, i % 2 ? 1 : -1, r * 0.7, 120 + i, 0)}" fill="#000"/>`;
  }
  return s;
}
function burnBack(R, st, b, k) {
  const T = b * 4.5, cx = R.cc[0] + 40, fid = nid();
  let s = `<filter id="${fid}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${f1(16 / k)}"/></filter><ellipse cx="${f1(cx)}" cy="${f1(FLOOR_M - 40)}" rx="${f1(475 / k)}" ry="${f1(235 / k)}" fill="${M.firePool}" opacity=".43" filter="url(#${fid})" style="mix-blend-mode:screen"/>`;
  if (st.oil ?? st.pose === "burn") {
    const sp = lerp(0.72, 1, sstep(0, 0.7, T)), oc = [R.cc[0] + 50, FLOOR_M + 14];
    const pts = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU, rr = 1 + 0.22 * Math.sin(a * 3 + 1) + 0.12 * (hash(i * 3.1) - 0.5); return add(oc, [Math.cos(a) * 300 * sp * rr, Math.sin(a) * 42 * sp * rr]); });
    s += `<path d="${sm(pts, true, 0.5)}" fill="${M.oil}" stroke="${M.oilRim}" stroke-width="3"/>`;
    [[-150, 4, 80, 14], [40, -6, 110, 16], [190, 6, 70, 12]].forEach(([dx, dy, rx, ry]) => { s += `<ellipse cx="${f1(oc[0] + dx * sp)}" cy="${f1(oc[1] + dy)}" rx="${f1(rx * sp)}" ry="${f1(ry)}" fill="${M.oilSpill}"/>`; });
    for (let i = 0; i < 9; i++) s += `<ellipse cx="${f1(oc[0] + (hash(i * 2.3) - 0.5) * 760 * sp)}" cy="${f1(oc[1] + 30 + 28 * hash(i * 4.7))}" rx="${f1((13 + 41 * hash(i * 1.9)) / 2)}" ry="${f1(4 + 4 * hash(i))}" fill="${M.oil}" stroke="${M.oilRim}" stroke-width="2"/>`;
  }
  return s;
}
function burnFront(R, st, t, b, edge) {
  const T = b * 4.5; let s = "";
  for (let i = 0; i < 18; i++) {   // flat smoke crescents torn off the wing and back contour
    const Ts = 1.7 + 1.9 * hash(i * 3.3 + 5), life = 1.5 + 1.2 * hash(i * 2.1 + 7), u = (T - Ts) / life; if (u <= 0 || u >= 1) continue;
    const src = edge[Math.floor(hash(i * 1.9 + 2) * edge.length)], w = 20 + 85 * hash(i * 2.7), e = ease(u, "out"), dir = nrm([0.55 + 0.35 * hash(i + 9), -(0.8 + 0.4 * hash(i + 4))]);
    const p = add(src, mul(dir, e * (45 + 135 * hash(i * 4.1)))), a = 1 - sstep(0.8, 1, u), rot = hash(i) * 360 + e * 90 * (i % 2 ? 1 : -1);
    s += `<g transform="translate(${P2(p)}) rotate(${f1(rot)})" opacity="${f1(a * 100) / 100}"><path d="${lune(w)}" fill="${M.smoke}" stroke="${M.smokeL}" stroke-width="2"/><path d="${lune(w * 0.62)}" fill="${M.smokeT}" transform="translate(0,${f1(-w * 0.08)})"/></g>`;
  }
  const c0 = [R.cc[0], R.cc[1] - 40], top = R.ceil != null ? R.ceil - 70 : c0[1] - 900, sc = (c0[1] - top) / 880;
  const path = SPIRAL.map((p) => [c0[0] + (p[0] - 558) * sc, c0[1] + (p[1] - 894) * sc]);
  s += sparks({ x: 0, y: 0 }, { count: 1000, path, t0: 1.15, span: 2.4 }, T);
  return s;
}

// ceiling (item 16): the upper spine bends forward under the beam (up to 30 deg about the hips) until the hump top sits 6 % of the room height into the thatch,
// then the neck bends up to 45 deg more about its root until the shield centre hangs at <= 74 % of the room height; never a squash (a drop only if 30 deg
// cannot clear the beam)
function bendRig(R, st, c, pl) {
  if (st.ceilingY == null) return;
  const ceil = (st.ceilingY - c.y) / pl.k + pl.oy, room = Math.max(60, FLOOR_M - ceil), want = ceil - 0.06 * room;
  R.ceil = ceil + 4;
  const tops = W1o.concat(BODY.slice(2, 8)).map((p) => R.tf(p)), top = Math.min(...tops.map((p) => p[1]));
  if (top >= want) return;
  const H = R.tf([600, 640]), span = H[1] - top, warp = (th) => (p) => { const w = clamp((H[1] - p[1]) / span); return add(H, rot2(sub(p, H), -th * Math.pow(w, 1.4))); };
  let th = 0; for (; th < 30; th += 1) { const wf = warp(th); if (Math.min(...tops.map((p) => wf(p)[1])) >= want) break; }
  const wf = warp(th), drop = Math.max(0, want - Math.min(...tops.map((p) => wf(p)[1]))), W = (p) => { const q = wf(p), w = clamp((H[1] - p[1]) / span); return [q[0], q[1] + drop * w * w]; };
  const tf0 = R.tf; R.tf = (p) => W(tf0(p)); R.cc = W(R.cc); R.zc = W(R.zc); R.shF = W(R.shF); R.shN = W(R.shN); R.bend = th;
  const hc0 = W(R.hc), N = R.tf([250, 236]), hy = FLOOR_M - 0.71 * room, nmax = Math.min(45, 1.5 * th);
  let nk = 0; for (; nk < nmax; nk += 1) { if (add(N, rot2(sub(hc0, N), -(nk + 1)))[1] > hy) break; }
  R.hc = add(N, rot2(sub(hc0, N), -nk)); R.ha -= nk; R.neck = nk;
  const dh = sub(R.hc, hc0); R.hd = add(R.hd, dh); R.zc = add(R.zc, mul(dh, 0.55));
}

// ==================================================================== ADZE
export function adze(c = {}, st = {}, t = 0) {
  const pl = place(c, st), k = pl.k, ceilM = st.ceilingY != null ? (st.ceilingY - c.y) / k + pl.oy : null;
  const R = rig(st, t, ceilM), P = R.P, U = R.U, isBurn = st.burn != null, b = clamp(st.burn ?? 0), T45 = b * 4.5, feed = clamp(st.feed ?? 0), mouthIn = st.mouth ?? P.mouth ?? 0, light = st.light ?? "TRUE";
  const lamp = light === "LAMP" || light === "FIRE" || light === "TORCH", side = (st.lightSide ?? -1), rimC = lamp ? M.rimAmber : M.bodyRim;
  const mouth = clamp(Math.max(mouthIn, b > 0 ? 1 : 0)), smile = clamp(st.smile ?? 0);
  R.kS = k; bendRig(R, st, c, pl);
  const wob = (p, i) => [p[0] + 2.4 * Math.sin(t * 0.9 * TAU / 2 + i * 1.7) + 1.1 * Math.sin(t * 1.9 + i * 0.9), p[1] + 1.8 * Math.sin(t * 1.1 + i * 2.1)];
  const bodyPts = BODY.map((p, i) => { const q = R.tf(p), w = R.bw(p); return wob(add(q, mul(R.hd, w)), i); });
  const lagSt = st.trail ? st.trail(0.16) : (st.unfold != null ? { ...st, unfold: Math.max(0, st.unfold - 0.16 / 4) } : null);
  const RL = lagSt ? rig(lagSt, t - 0.16, ceilM) : null;
  const OUT = [];   // silhouette polygons (model px) for the overlay / onOutline
  let g = `<g transform="${pl.str}">`;
  const parts = { far: "", body: "", near: "" };
  let s = "";
  // ---------- smoke skirt (behind the body), then the body: its ink stops at the waist line (no outline below the kink)
  const sk = skirtDraw(R, P, t), bd = sm(bodyPts, true, 0.5);
  OUT.push(sk.out, bodyPts);
  s += sk.svg;
  { const F = R.tf([446, 546]), K = R.tf([707, 523]), dv = nrm(sub(K, F)), nv = [dv[1], -dv[0]], cid = nid(), A = add(F, mul(dv, -3000)), B = add(K, mul(dv, 3000));
    s += `<clipPath id="${cid}"><path d="${poly([A, B, add(B, mul(nv, 4000)), add(A, mul(nv, 4000))])}"/></clipPath><path d="${bd}" fill="none" stroke="${M.bodyL}" stroke-width="6" stroke-linejoin="round" clip-path="url(#${cid})"/>`; }
  const bid = nid();
  s += LK.paint(bodyPts, { id: bid, fill: M.body, shade: M.bodyT, rim: null, side: -side, off: 6, cols: [M.bodyT, M.head, M.body], np: 4, pa: 0.45, seed: 7, ink: 0, ten: 0.5 });
  // rim ribbons on the body edges that face the light (3 px visible, broken)
  {
    const N = bodyPts.length, Lv = nrm([side * 0.7, -0.5]); let area = 0; for (let i = 0; i < N; i++) { const a = bodyPts[i], q = bodyPts[(i + 1) % N]; area += a[0] * q[1] - q[0] * a[1]; }
    const sg = area > 0 ? 1 : -1; let run = [];
    const flush = () => { if (run.length > 2) s += `<g clip-path="url(#${bid})"><path d="${sm(run, false, 0.5)}" fill="none" stroke="${rimC}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${f1(26 + hash(run.length) * 28)} ${f1(7 + hash(run.length + 4) * 10)} ${f1(14 + hash(run.length + 2) * 18)} 8" opacity=".9"/></g>`; run = []; };
    for (let i = 0; i < N; i++) { const a = bodyPts[(i + N - 1) % N], q = bodyPts[(i + 1) % N], tg = nrm(sub(q, a)), nv = [tg[1] * sg, -tg[0] * sg], face = nv[0] * Lv[0] + nv[1] * Lv[1]; if (face > 0.3 && bodyPts[i][1] < R.tf([707, 523])[1]) run.push(bodyPts[i]); else flush(); }
    flush();
  }
  // wings: two cases, split by the pose (w1 -14 deg, w2 +10 deg per unit)
  const wsp = P.split;
  const w1 = wingDraw(R.tf, [312, 200], -wsp * 14 + 1.6 * Math.sin(t * 0.8), { outer: W1o, trail: W1t, inner: W1i }, t, 21);
  const w2 = wingDraw(R.tf, [360, 190], wsp * 10 + 1.2 * Math.sin(t * 0.9 + 1), { outer: W2o, trail: W2t, inner: W2i, notches: 3, holes: 1, curls: 2, dots: 12, scallops: 8, zig: 10, dashes: 9, fill: M.wingCase }, t, 43);
  OUT.push(w1.out, w2.out);
  s += w1.svg + w2.svg;
  parts.body = s;
  // ---------- arms: near 62/48/36, far 52/40/30 (Sol), root hands
  const arm = (nm, sh, el, wr, hd, seed, W) => {
    const lk = U.limb, lm = limbShape(sh, el, wr, t, seed, W.map((w) => w * lk));
    const hand = drawHand(wr, hd.ang, hd.mode, { ...hd, scale: lk, target: st.target, drag: st.drag ?? [0, 60], floor: R.floor, sway: 0.1 + 0.1 * (b > 0 ? 1 : 0) }, t, seed * 3, RL ? { wr: RL.P[nm].wr, ang: RL.P[nm].ang, mode: RL.P[nm].mode } : null, rimC);
    let o = "";
    o += LK.paint(lm.out, { id: nid(), fill: M.arm, shade: M.armT, rim: rimC, rimW: 2.6, side: -side, off: 4, cols: [M.armT, M.head], np: 3, pa: 0.4, seed: seed, ink: 0, ten: 0.5 });
    o += ink(sm(lm.out, true, 0.5), 3, seed, M.armL, 0.2);
    o += drawVeins(lm, seed, t, feed, b * 0.3, st.wave ?? (st.pose === "reach" ? (0.5 + 0.5 * Math.sin(t * 1.4)) : 0));
    o += hand.svg;
    OUT.push(lm.out, ...hand.out);
    const scr = (p) => pl.tf(p), owner = "adze." + nm;
    logArm({ owner, shoulder: scr(sh), elbow: scr(el), wrist: scr(wr), k: 1, headH: 114 * R.hs * k, headW: 118 * R.hs * k, handLen: 190 * k, sleeveW: W[2] * lk * k, cuff: scr(wr), glove: scr(wr), midX: scr(R.cc)[0], side: true, holding: false, fore: 1, edge: false });
    logHand({ owner, wrist: scr(wr), tip: scr(hand.tip), grip: scr(hand.grip), pose: hd.mode, k: 1, arm: true, headH: 114 * R.hs * k });
    return { svg: o, tip: hand.tip, grip: hand.grip, cen: lm.cen };
  };
  const farA = arm("far", R.shF, P.far.el, P.far.wr, P.far, 11, [52, 40, 30]), nearA = arm("near", R.shN, P.near.el, P.near.wr, P.near, 12, [62, 48, 36]);
  parts.far = farA.svg; parts.near = nearA.svg;
  // ---------- chest, head
  const cp = CHEST.map((p) => R.tf(p)), ctop = lp2(cp[0], cp[2], 0.5), cbot = lp2(cp[4], cp[6], 0.5), ccen = lp2(ctop, cbot, 0.5);
  const chOpts = { ribs: U.ribs, glowK: U.glowK, scale: isBurn ? tr([[0, 0.65], [0.85, 0.65], [1.55, 1.2], [3.9, 0.12], [4.5, 0.12]], T45) : 1, fire: isBurn ? sstep(1.0, 1.35, T45) : 0, alpha: 1, burn: b };
  OUT.push(cp);
  const chest = chestDraw(cp, { c: ccen, dir: nrm(sub(cbot, ctop)), len: dist(ctop, cbot) }, st, t, chOpts);
  const hd = headDraw(R, st, t, mouth, smile, b);
  OUT.push(...hd.out);
  if (st.onOutline) st.onOutline(OUT.map((q) => q.map(pl.tf)));
  if (st.outline) return `<g fill="none" stroke="${st.outline}" stroke-width="2.5" stroke-linejoin="round">` + OUT.map((q) => `<path d="M${q.map((p) => P2(pl.tf(p))).join("L")}Z"/>`).join("") + `</g>`;
  // ---------- assemble (back to front: fire pool + oil, skirt + body + wings, far arm, chest, head, near arm, flame, sparks, crescents)
  const maskId = nid(), gone = isBurn && b >= 0.985;
  if (isBurn) g += burnBack(R, st, b, k);
  const holes = b > 0.28 && !gone ? burnHoles(OUT, R, b, w1) : "";
  const mk2 = (inner) => (holes ? `<g mask="url(#${maskId})">${inner}</g>` : inner);
  if (holes) g += `<mask id="${maskId}" maskUnits="userSpaceOnUse" x="-600" y="-800" width="2400" height="2400"><rect x="-600" y="-800" width="2400" height="2400" fill="#fff"/>${holes}</mask>`;
  if (!gone) {
    g += `<g opacity="${f1(Math.max(0, U.body) * 100) / 100}">`;
    g += mk2(parts.body + parts.far + chest + (U.head < 1 ? `<g opacity="${f1(U.head * 100) / 100}">${hd.svg}</g>` : hd.svg) + parts.near);
    if (b > 0 && b < 0.95) {   // flame along the oil into the mouth (.25-1.2 s), collapsing back to the pool at 2.2 s
      const m0 = hd.mouthApex, fh = (40 + 130 * sstep(0.05, 0.27, b)) * (1 - 0.6 * sstep(0.45, 0.52, b)) * (1 - sstep(0.8, 0.95, b)), fx = m0[0] + 6, fy = m0[1] + 20, w = 34 + 12 * Math.sin(t * 7);
      const fl = (sc, col) => `<path d="M${f1(fx - w * sc)},${f1(fy + 20)} Q${f1(fx - w * sc * 0.8)},${f1(fy - fh * sc * 0.4)} ${f1(fx + 6 * Math.sin(t * 9))},${f1(fy - fh * sc)} Q${f1(fx + w * sc * 0.9)},${f1(fy - fh * sc * 0.3)} ${f1(fx + w * sc)},${f1(fy + 20)}Z" fill="${col}"/>`;
      g += fl(1, M.fire) + fl(0.66, M.fireHot) + fl(0.32, M.fireCore);
    }
    const nd = st.dust ?? 36;
    for (let i = 0; i < nd; i++) {
      const ph = hash(i * 1.7 + 2), u = ((t * 0.32 + ph) % 1 + 1) % 1, bp = R.tf(lp2([420, 120], [680, 300], hash(i * 2.9 + 4))), x = bp[0] + 18 * Math.sin(u * 6 + i), y = bp[1] - 150 * u, a = Math.sin(Math.PI * u) * 0.9;
      g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.2 + 1.8 * hash(i * 3.3 + 6))}" fill="${hash(i + 3) > 0.5 ? M.spark3 : M.glow}" opacity="${f1(a * (1 - b) * 100) / 100}"/>`;
    }
    g += `</g>`;
  }
  if (isBurn && b > 0) g += burnFront(R, st, t, b, w1.outer.concat(bodyPts.filter((p, i) => i >= 3 && i <= 12)));
  // unfold stage 1: a 12 px spark swells into a 70 px fly with a 90 px smoke curl (Sol keys 0 s / 0.65 s), the fly fades into the rising column
  if (U.fly > 0.01) {
    const fp = [405, 884];
    g += `<g opacity="${f1(U.fly * 100) / 100}">` + `<path d="${curl([fp[0] + 10, fp[1] - 20], 45 * U.curl + 1, 3.6, 1, 16 * U.curl + 1, 80, t)}" fill="${M.body}" stroke="${M.bodyL}" stroke-width="2" opacity="${f1(U.curl)}"/>` + fly({ x: fp[0], y: fp[1] }, { size: Math.max(6, U.fsize), face: "watch", wing: 1, halo: 1.3, phase: 0.2 }, t) + `</g>`;
  }
  g += `</g>`;
  return g;
}

// screen points of the pieces (for sets, captions, contact checks)
export function measure(c = {}, st = {}, t = 0) {
  const pl = place(c, st), R = rig(st, t, st.ceilingY != null ? (st.ceilingY - c.y) / pl.k + pl.oy : null), P = R.P; R.kS = pl.k; bendRig(R, st, c, pl);
  return { head: pl.tf(R.hc), mouth: pl.tf(R.zc), chest: pl.tf(R.cc), hump: pl.tf(R.tf([464, 128])), farHand: pl.tf(P.far.wr), nearHand: pl.tf(P.near.wr), farShoulder: pl.tf(R.shF), nearShoulder: pl.tf(R.shN), tails: P.tails.map(pl.tf), k: pl.k };
}

// ==================================================================== BUST (face studies) and HAND study
export function bust(c = {}, st = {}, t = 0) {
  const m = clamp(st.mouth ?? 0), k = st.k ?? 1.25, smile = clamp(st.smile ?? 0), feed = clamp(st.feed ?? 0);
  const R = { hc: [0, -30], ha: 0, hs: 1, yaw: 1, zc: [0, 158], cc: [0, 150], cr: 0, U: { eyes: 1 }, kS: k };
  let s = `<g transform="translate(${f1(c.x)},${f1(c.y)}) scale(${k})">`;
  // wing cases behind, symmetric, dotted, ochre edge band
  for (const sd of [-1, 1]) {
    const id = nid(), pts = [[sd * 36, -8], [sd * 80, 6], [sd * 114, 54], [sd * 128, 130], [sd * 120, 214], [sd * 96, 232], [sd * 84, 210], [sd * 70, 236], [sd * 56, 196], [sd * 40, 60]], d = sm(pts, true, 0.4);
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.wingCase}"/><g clip-path="url(#${id})">${LK.patches([Math.min(0, sd * 130), -10, Math.max(0, sd * 130), 240], [M.wingCaseT, M.head], 5 + sd, 3, 0.35)}`;
    s += `<path d="${sm(pts.slice(0, 5).concat(pts.slice(0, 5).reverse().map((p) => [p[0] - sd * 11, p[1] + 4])), true, 0.4)}" fill="${M.ochre}" opacity=".9"/>`;
    for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) s += `<circle cx="${f1(sd * (58 + r * 18 + (i % 2) * 4))}" cy="${f1(30 + i * 26 + r * 6)}" r="${f1(2 + 2.2 * hash(r * 9 + i + sd))}" fill="${M.ochre}"/>`;
    s += `</g><path d="${d}" fill="none" stroke="${M.wingCaseL}" stroke-width="3"/>`;
  }
  // slim thorax
  const tpts = [[-54, 24], [-34, -4], [34, -4], [54, 24], [60, 110], [46, 240], [-46, 240], [-60, 110]];
  s += LK.paint(tpts, { id: nid(), fill: M.body, shade: M.bodyT, rim: M.bodyRim, rimW: 3, side: 1, off: 4, cols: [M.bodyT, M.head], seed: 3, ink: 0 }) + ink(sm(tpts), 3, 2, M.bodyL);
  // chest window + bars (frontal: a tall oval, bars across)
  s += chestDraw(ellPts([0, 152], 42, 78, 0, 16), { c: [0, 152], dir: [0, 1], len: 156 }, { feed, glow: 1 }, t, { ribs: 1, glowK: 1, scale: 1 });
  s += headDraw(R, { feed }, t, m, smile, 0).svg;
  return s + `</g>`;
}
export function hand(c = {}, st = {}, t = 0) {
  const k = st.k ?? 2, wr = [0, 0], from = st.from ?? [-260, -40], ang = st.ang ?? -90, mode = st.mode ?? "open";
  const lm = limbShape(from, lp2(from, wr, 0.5), wr, t, 3, [46, 41, 36]), rimC = M.bodyRim;
  const hd = drawHand(wr, ang, mode, { spread: st.spread ?? 1.1, thumb: st.thumb ?? 1, sway: 0.1, drag: st.drag ?? [0, 0], floor: st.floor, roots: st.roots ?? 7 }, t, 17, null, rimC);
  let s = `<g transform="translate(${f1(c.x)},${f1(c.y)}) scale(${k})">`;
  s += LK.paint(lm.out, { id: nid(), fill: M.arm, shade: M.armT, rim: rimC, rimW: 3, side: 1, off: 4, cols: [M.armT], seed: 6, ink: 0 }) + ink(sm(lm.out), 3, 8, M.armL) + drawVeins(lm, 11, t, 0, 0, st.wave ?? 0.5 + 0.5 * Math.sin(t * 1.3)) + hd.svg;
  return s + `</g>`;
}

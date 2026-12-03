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
//   drift [[t, dx, dy, rotDeg], ...] path keys (tr) | pulse 0..1 (bell pulse on the glow) | look [x,y] screen px the eyes turn to | phase (hash offset)
// SPARKS st: t0 (release start, s) | count 1000 | path [[x,y],...] (Sol's spiral by default, frame px) | k, ox, oy | clip (svg clip id)
// SWARM  st: box [x0,y0,x1,y1] | n { far 190, mid 56, near 14 } | focus [x,y] (all face it) | pulseRed 0..1 (all at once) | boost .09 | near [[x,y],...]
//   tiers: far 3-8 px dots (a dark speck where >= 5 px), mid 18-44 px (simplified fly), near 90-120 px (the full fly), none bigger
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
// unfold keys (Sol: 1.5 s 340 px bent spine, folded arms, shield at (368,560); 2.65 s 690 px hump, wings split, head (234,333))
const K1 = mk({ T: { rot: 15.6, s: 0.5, tx: -50, ty: 110 }, hc: [368, 560], ha: 8, hs: 0.5, yaw: 0.2, split: 0, mouth: 0,
  far: { el: [380, 700], wr: [352, 790], ang: 6, mode: "reach", spread: 0, curl: 0.6 }, near: { el: [468, 690], wr: [430, 800], ang: -6, mode: "reach", spread: 0, curl: -0.6, thumb: -1 }, tails: [[390, 884], [420, 888], [450, 884]] });
const K2 = mk({ T: { rot: 5, s: 0.86, tx: -2, ty: 60 }, hc: [234, 333], ha: 4, hs: 0.9, yaw: 0.1, split: 0.5, mouth: 0,
  far: { el: [310, 640], wr: [250, 760], ang: 20, mode: "floor", spread: 0.6 }, near: { el: [500, 590], wr: [400, 780], ang: 14, mode: "floor", spread: 0.6, thumb: -1 }, tails: [[385, 900], [500, 906], [640, 900]] });

function blend(a, b, u) {
  if (typeof a === "number") return lerp(a, b, u);
  if (Array.isArray(a)) return a.map((v, i) => blend(v, b[i], u));
  if (a && typeof a === "object") { const o = {}; for (const k in a) o[k] = blend(a[k], b[k], u); return o; }
  return u < 0.5 ? a : b;
}
// resolved rig (model px): torso transform, head, arm joints, tails; plus unfold stage values
function rig(st, t) {
  let P = POSES[st.pose || "loom"] || POSES.loom;
  if (st.poseTo) P = blend(P, POSES[st.poseTo] || P, ease(clamp(st.poseU ?? 0)));
  const U = { fly: 0, fsize: 0, body: 1, gscale: 1, ribs: 1, eyes: 1, glowK: 1, curl: 0 };
  if (st.unfold != null) {
    const tt = clamp(st.unfold) * 4.0, F = P;
    if (tt < 1.5) P = K1; else if (tt < 2.65) P = blend(K1, K2, ease((tt - 1.5) / 1.15)); else P = blend(K2, F, ease((tt - 2.65) / 1.35));
    U.body = sstep(0.7, 1.2, tt); U.gscale = lerp(0.14, 1, sstep(0.65, 1.5, tt));
    U.fly = tt < 0.65 ? 1 : 1 - sstep(0.65, 1.15, tt); U.fsize = tt < 0.65 ? lerp(12, 70, ease(tt / 0.65)) : lerp(70, 40, sstep(0.65, 1.15, tt));
    U.curl = tt < 0.2 ? 0 : tr([[0.2, 0], [0.65, 1], [1.4, 0.2]], tt);
    U.ribs = lerp(0.1, 1, sstep(1.5, 3.6, tt)); U.eyes = tt < 1.65 ? 0.25 : lerp(0.25, 1, sstep(1.65, 2.4, tt));
    U.glowK = tt < 1.5 ? lerp(0.35, 0.5, tt / 1.5) : tt < 3.7 ? lerp(0.5, 1, sstep(1.5, 3.7, tt)) : lerp(1, 0.88, sstep(3.7, 4.0, tt));
    U.tt = tt;
  }
  const T = P.T, PV = [560, 700], tf = (p) => add(add(PV, mul(rot2(sub(p, PV), T.rot), T.s)), [T.tx, T.ty]);
  const home = tf([150, 262]), hd = sub(P.hc, home);
  const bw = (p) => { const d = dist(p, [150, 262]); return Math.exp(-((d / 170) ** 2)); };   // head pulls the neck of the body
  return { P, T, tf, hd, bw, U, hc: P.hc, ha: P.ha, hs: P.hs, yaw: P.yaw, floor: st.floorY ?? 958,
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
  const S = st.glow ? st.glow / 0.373 : (st.size ?? 220), k = S / 220, ph = (st.phase ?? 0) + 0.37;
  const feed = clamp(st.feed ?? 0), face = st.face ?? "watch", press = face === "press", detail = S >= 150, tiny = S < 100;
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
  s += `<g transform="${sq}"><path d="${mp}" fill="${M.flyMask}" stroke="${M.flyMaskL}" stroke-width="${tiny ? 2 : 1.5}" stroke-linejoin="round"/>`;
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
    const start = t0 + 0.2 + 0.9 * hash(i * 3.1 + 1), life = 1.6 + 1.3 * hash(i * 5.3 + 2), u = (t - start) / life;
    if (u <= 0 || u >= 1) continue;
    const e = ease(u, "linear") * 0.88 + ease(u) * 0.12, { p, tg } = at(e), nx = [-tg[1], tg[0]], spread = lerp(24, 105, e) * (hash(i * 7.7 + 3) * 2 - 1) * (0.55 + 0.45 * hash(i * 2.9));
    let x = p[0] + nx[0] * spread, y = p[1] + nx[1] * spread;
    if (hash(i * 9.1 + 5) < 0.08) { x += 130 * e * e; y -= 30 * e; }
    const cl = hash(i * 1.9 + 7), L = cl < 0.667 ? 2 + 3 * hash(i * 4.3) : cl < 0.96 ? 6 + 7 * hash(i * 4.3) : 18, W = L * (0.42 + 0.2 * hash(i * 6.1)), a = Math.sin(Math.PI * u) ** 0.7;
    const ang = Math.atan2(tg[1], tg[0]) * 180 / Math.PI + (hash(i * 8.3) - 0.5) * 50;
    out.push(`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(L / 2)}" ry="${f1(W / 2)}" transform="rotate(${f1(ang)} ${f1(x)} ${f1(y)})" fill="${cols[Math.floor(hash(i * 11.3) * cols.length)]}" opacity="${f1(a * 100) / 100}"/>`);
  }
  const inner = out.join("");
  return `<g transform="translate(${f1(c.x ?? 0)},${f1(c.y ?? 0)}) scale(${k}) translate(${ox},${oy})"${st.clip ? ` clip-path="url(#${st.clip})"` : ""}>${inner}</g>`;
}

export function swarm(c = {}, st = {}, t = 0) {
  const box = st.box ?? [0, 140, 1080, 1100], nn = { far: 190, mid: 56, near: 14, ...(st.n ?? {}) }, focus = st.focus ?? [540, 1000], red = clamp(st.pulseRed ?? 0), boost = st.boost ?? 0;
  const pos = (i, salt, yb = 0) => [lerp(box[0], box[2], hash(i * 3.3 + salt)), lerp(box[1], box[3], Math.pow(hash(i * 5.7 + salt + 1), 1 + yb))];
  let s = "";
  for (let i = 0; i < nn.far; i++) {                       // far dots 3-8 px, fixed, a dark speck where the size allows
    const p = pos(i, 11), d = 3 + 5 * hash(i * 1.3 + 4), a = (0.76 + 0.24 * wv(t, 1 / 2.8, hash(i) * TAU)) + boost;
    s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(d / 2)}" fill="${mix(M.flyYard, M.flyRed, red)}" opacity="${f1(clamp(a) * 100) / 100}"/>`;
    if (d >= 5) s += `<circle cx="${f1(p[0])}" cy="${f1(p[1] + d * 0.12)}" r="${f1(d * 0.2)}" fill="${M.flyMask}" opacity=".8"/>`;
  }
  const tier = (list, i, size, near) => {
    const p = list[i], a = near ? 1 : clamp(0.86 + 0.14 * wv(t, 1 / 2.8, hash(i + size) * TAU) + boost);   // near flies as bright as fly() itself (green-gold core + glow)
    return `<g opacity="${f1(a * 100) / 100}">` + fly({ x: p[0] + wv(t, 0.3, hash(i * 2) * TAU) * 1.5, y: p[1] + wv(t, 0.37, hash(i * 3) * TAU) * 1.5 }, { size, face: "watch", feed: red, look: focus, wing: 0, phase: hash(i * 1.7), halo: near ? 1.15 : 0.95, pool: near, pulse: near ? 0.5 : 0 }, t) + `</g>`;
  };
  const mids = Array.from({ length: nn.mid }, (_, i) => pos(i, 31, 0.15)), sizeM = (i) => 18 + 26 * hash(i * 2.1 + 9);
  for (let i = 0; i < nn.mid; i++) s += tier(mids, i, sizeM(i), false);
  const nears = (st.near ?? Array.from({ length: nn.near }, (_, i) => pos(i, 51, 0.1)));
  for (let i = 0; i < nears.length; i++) s += tier(nears, i, 90 + 30 * hash(i * 3.7 + 2), true);
  return s;
}

// ==================================================================== THE TRUE SHAPE (fix round 1, 4 Dec: Sol's silhouette, thin forelegs, root hands, split mouth)
// ---- root hands: palm 70 x 83, three blunt lobes, 6-9 S-shaped roots 75-130 px; polylines in model px
const LOBES = [[-22, 80], [0, 88], [22, 80]];
// lobe, fan (rad, + = toward screen-left at ang 0): two or three roots per lobe
const RPLAN = [[0, 0.95], [0, 0.55], [0, 0.22], [1, 0.07], [1, -0.12], [2, -0.3], [2, -0.62], [2, -1.0], [1, 0.35]];
function rootPts(wr, ang, mode, o, t, seed) {
  const hp = (p) => add(wr, rot2(p, ang)), sp = o.spread ?? 1, n = Math.round(Math.min(9, Math.max(6, o.roots ?? 8))), roots = [];
  const mk = mode === "scrape" ? 1.15 : mode === "open" ? 1.25 : mode === "reach" ? 0.3 : mode === "wrap" ? 0.5 : 1;
  for (let i = 0; i < n; i++) {
    const [lb, fan0] = RPLAN[i], len = 75 + 55 * hash(seed + i * 3.1), ph = hash(seed + i * 7.3) * TAU, a0 = ang * Math.PI / 180, fan = fan0 * mk * sp, sg = fan0 >= 0 ? 1 : -1;
    let p = hp(add(LOBES[lb], [fan0 * 8, 12])); const pts = [], NS = 12;
    for (let j = 0; j <= NS; j++) {
      const s = j / NS; pts.push(p);
      let a;
      if (mode === "floor") {
        const fl = o.floor ?? 958, nearF = clamp(1 - (fl - p[1]) / 70);    // 0 high above the floor, 1 on it
        a = lerp(a0 + fan * 0.6, sg * (1.25 + 0.25 * hash(seed + i)), ease(Math.max(nearF, s * 0.6))) + 0.42 * Math.sin(s * 6.2 + ph) * s;
        if (s > 0.78) a += sg * 1.6 * (s - 0.78);                         // the tip curls back up
      } else if (mode === "reach") a = a0 + fan + (o.curl ?? 1) * s * s * (0.8 + 0.4 * hash(seed + i)) + 0.18 * Math.sin(s * 5 + ph) * s;
      else if (mode === "scrape") a = a0 + fan * (0.6 + 0.6 * s) + 0.32 * Math.sin(s * 6 + ph) * s;
      else if (mode === "open") a = a0 + fan * (0.7 + 0.5 * s) + 0.4 * Math.sin(s * 5.2 + ph) * s;
      else if (mode === "wrap") { const T = o.target || add(wr, [-80, 70]), to = Math.atan2(-(T[0] - p[0]), T[1] - p[1]); a = lerp(a0 + fan, to + fan * 0.6, ease(Math.min(1, s * 1.5))) + 0.3 * Math.sin(s * 6 + ph) * s * (1 - s); }
      else a = a0 + fan;
      a += (o.sway ?? 0.1) * Math.pow(s, 1.5) * Math.sin(t * 1.7 + ph * 2 + s * 2);
      p = add(p, mul(dirA(a), len / NS));
      if (mode === "scrape" && o.drag) p = add(p, mul(o.drag, -0.012 * s * 6));
      if (o.floor != null && p[1] > o.floor) p = [p[0], o.floor];
    }
    roots.push({ pts, w0: lb === 1 ? 14 : 12.5, len, i });
  }
  return roots;
}

// thin foreleg: shoulder -> sharp elbow -> wrist (Sol: long thin forelegs), widths 30 -> 22 (knob) -> 16
function limbShape(sh, el, wr, t, seed) {
  const N = 20, base = spline([sh, add(lp2(sh, el, 0.5), mul(nrm([-(el[1] - sh[1]), el[0] - sh[0]]), 6)), el, lp2(el, wr, 0.5), wr], N), cen = [], wd = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N, br = Math.sin(s * Math.PI) * 1.2 * Math.sin(t * 0.8 + seed);
    cen.push([base[i][0] + br, base[i][1]]);
    wd.push((s < 0.5 ? lerp(30, 21, s / 0.5) : lerp(21, 16, (s - 0.5) / 0.5)) + 6 * Math.exp(-(((s - 0.5) / 0.06) ** 2)));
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

// one hand: ink, broken rim (outer edge), fill: palm + lobes + roots read as ONE silhouette; roots trail the lagged wrist; returns { svg, tips, grip, out }
function drawHand(wr, ang, mode, o, t, seed, lag, rimC) {
  const hp = (p) => add(wr, rot2(p, ang)), now = rootPts(wr, ang, mode, o, t, seed);
  let roots = now;
  if (lag) { const w2 = rootPts(lag.wr, lag.ang, lag.mode ?? mode, o, t, seed); roots = now.map((r, i) => ({ ...r, pts: r.pts.map((p, j) => lp2(p, w2[i].pts[j], Math.pow(j / (r.pts.length - 1), 1.1) * 0.9)) })); }
  const palmPts = [[-9, -4], [-15, 14], [-26, 36], [-35, 58], [-30, 76], [0, 83], [30, 76], [35, 58], [26, 36], [15, 14], [9, -4]].map(hp);
  const palm = sm(palmPts, true, 0.45), shapes = [palm];
  LOBES.forEach((p) => shapes.push(sm(ellPts(hp(p), 13, 16, ang, 12), true, 0.5)));
  const rd = roots.map((r) => LK.taper(r.pts, r.w0, 1.6, 0, seed + r.i)), all = shapes.concat(rd), rof = `translate(-3,-2)`;
  let s = `<g stroke-linejoin="round">`;
  for (const d of all) s += `<path d="${d}" fill="${M.armL}" stroke="${M.armL}" stroke-width="5"/>`;
  all.forEach((d, i) => { if (i === 0 || (i > 3 && (i - 4) % 3 !== 2)) s += `<path d="${d}" fill="${rimC}" transform="${rof}" opacity=".95"/>`; });
  for (const d of all) s += `<path d="${d}" fill="${M.arm}"/>`;
  rd.forEach((d, i) => { if (i % 2) s += `<path d="${LK.taper(roots[i].pts.slice(2), roots[i].w0 * 0.4, 0.8, 0, seed + i)}" fill="${M.armT}" opacity=".85"/>`; });
  // ember seams on the back of the hand: three short hairlines from the wrist toward the lobes
  [[-14, 22], [0, 40], [15, 24]].forEach((v, i) => { s += `<path d="M${P2(hp([v[0] * 0.2, 4]))} L${P2(hp([v[0], 20 + i * 5]))} L${P2(hp([v[0] * 1.2, 56 + (v[1] - 22) * 0.5]))}" stroke="${M.armSeam}" stroke-width="1.6" fill="none" opacity="${f1(0.6 + 0.3 * Math.sin(t * 2.1 + i))}" stroke-linecap="round"/>`; });
  s += `</g>`;
  const tips = roots.map((r) => r.pts[r.pts.length - 1]);
  return { svg: s, tips, grip: hp([0, 42]), tip: roots[3].pts[roots[3].pts.length - 1], out: [palmPts].concat(roots.map((r) => LK.taperPts(r.pts, r.w0, 1.6, 0, seed + r.i))) };
}

// ---- wing cases (Sol 1): outer arc + torn lower edge; pattern in (u, v) space
const W1o = [[312, 194], [372, 128], [446, 91], [520, 88], [595, 111], [665, 180], [722, 262], [738, 330], [742, 410], [728, 470], [713, 520]];
const W1i = [[690, 476], [660, 468], [638, 480], [612, 428], [578, 376], [525, 322], [465, 274], [405, 238], [350, 212]];
const W2o = [[360, 184], [430, 148], [505, 146], [565, 180], [600, 250], [612, 340], [605, 441]];
const W2i = [[590, 420], [566, 398], [545, 372], [505, 338], [455, 296], [410, 252], [378, 214]];
// the lower edge torn into wedges: hanging teeth between the given points (first 60 % of the inner edge = the bottom of the case)
function tornEdge(ii, seed, depth, t) {
  const out = [], n = ii.length;
  for (let i = 0; i < n - 1; i++) {
    out.push(ii[i]);
    const u = i / (n - 1); if (u > 0.62) continue;
    const a = ii[i], b = ii[i + 1], d = sub(b, a), nv = nrm([d[1], -d[0]]), k = (1 - u / 0.62) * depth;
    for (const q of [0.33, 0.66]) { const m = lp2(a, b, q), L = k * (0.5 + 0.8 * hash(seed + i * 3 + q * 7)), sw = 2 * Math.sin(t * 0.9 + i + q * 4); out.push(add(lp2(a, b, q - 0.12), mul(nv, 2)), add(m, add(mul(nv, L), [sw, 0])), add(lp2(a, b, q + 0.12), mul(nv, 2))); }
  }
  out.push(ii[n - 1]);
  return out;
}
function wingDraw(P, tf, root, ang, o, t, seed, tag) {
  const outer = o.outer.map(tf), inner = o.inner.map(tf), rt = tf(root);
  const rp = (p) => add(rt, rot2(sub(p, rt), ang)), oo = outer.map(rp), ii0 = inner.map(rp);
  const wob = (p, i) => [p[0] + 1.4 * Math.sin(t * 0.9 + i * 1.9 + seed), p[1] + 1.1 * Math.sin(t * 1.1 + i * 2.3 + seed * 2)];
  const ii = tornEdge(ii0, seed, o.tear ?? 44, t), out = oo.concat(ii).map(wob), id = nid(), d = sm(out, true, 0.3);
  const O = spline(oo, 40), I = spline(ii0.slice().reverse(), 40), at = (u, v) => lp2(O[Math.round(clamp(u) * 40)], I[Math.round(clamp(u) * 40)], v);
  const bx = [Math.min(...out.map((p) => p[0])), Math.min(...out.map((p) => p[1])), Math.max(...out.map((p) => p[0])), Math.max(...out.map((p) => p[1]))];
  let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${o.fill ?? M.wingCase}"/><g clip-path="url(#${id})">`;
  s += LK.patches(bx, [M.wingCaseT, M.wingCase, M.wingCaseT], seed + 3, 4, 0.45);
  // shade the lower third (hard edged), toward the torn edge
  s += `<path d="${sm(Array.from({ length: 9 }, (_, i) => at(i / 8, 0.62)).concat(ii0.slice().reverse().map((p) => add(p, [0, 60])).reverse()), true, 0.4)}" fill="${M.wingCaseT}" opacity=".75"/>`;
  for (const v of [0.18, 0.5, 0.82]) s += `<path d="M${spline(Array.from({ length: 9 }, (_, i) => at(i / 8, v)), 16).map(P2).join("L")}" fill="none" stroke="${M.wingCaseL}" stroke-width="1.2" opacity=".55"/>`;
  // ochre edge band along the outer arc (dark dots in it), like Sol
  const band = Array.from({ length: 17 }, (_, i) => at(0.02 + i / 16 * 0.94, 0.035)), band2 = Array.from({ length: 17 }, (_, i) => at(0.02 + i / 16 * 0.94, o.band ?? 0.12)).reverse();
  s += `<path d="${sm(band.concat(band2), true, 0.4)}" fill="${M.ochre}" opacity=".9"/>`;
  for (let i = 0; i < 22; i++) { const p = at(0.04 + 0.92 * i / 21, ((o.band ?? 0.12) + 0.035) / 2); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(1.8 + 1.2 * hash(seed + i * 5))}" fill="${M.wingCaseL}" opacity=".8"/>`; }
  // 3 rows of 18 ochre dots (4-9 px), 12 broken scallops (12-20 px)
  const rows = o.rows ?? [0.2, 0.3, 0.4], per = o.per ?? 18;
  rows.forEach((v, r) => { for (let i = 0; i < per; i++) { const u = 0.05 + 0.9 * (i + (r % 2) * 0.5) / per, p = at(Math.min(0.97, u), v + 0.015 * Math.sin(i * 1.7)), rad = (4 + 5 * hash(seed + r * 40 + i * 1.3)) / 2; s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(rad)}" fill="${M.ochre}"/>`; } });
  const nS = o.scallops ?? 12, half = Math.ceil(nS / 2);
  for (let i = 0; i < nS; i++) { const u = 0.12 + 0.78 * (i % half + (i >= half ? 0.5 : 0)) / half, v = i < half ? 0.5 : 0.6, p = at(u, v), q = at(Math.min(1, u + 0.03), v), a = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI, w = 12 + 8 * hash(seed + i * 2.2);
    s += `<path d="M${-w / 2},3 Q${-w / 2},${-w * 0.55} 0,${-w * 0.55} Q${w / 2},${-w * 0.55} ${w / 2},3" transform="translate(${f1(p[0])},${f1(p[1])}) rotate(${f1(a)})" fill="none" stroke="${M.ochre}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="${f1(w * 0.9)} ${f1(3 + 3 * hash(seed + i))}"/>`; }
  // torn holes near the bottom (dark wedges through the case)
  for (let i = 0; i < (o.holes ?? 6); i++) { const p = at(0.1 + 0.55 * hash(seed + i * 4.4), 0.72 + 0.2 * hash(seed + i * 2.9)), w = 10 + 14 * hash(seed + i), h = 16 + 22 * hash(seed + i * 3);
    s += `<path d="M${P2(add(p, [-w / 2, -h * 0.4]))} L${P2(add(p, [w / 2, -h * 0.3]))} L${P2(add(p, [w * 0.1, h * 0.6]))}Z" fill="${M.bodyL}"/>`; }
  s += `<path d="M${spline(Array.from({ length: 9 }, (_, i) => at(i / 8, 0.01)), 20).map(P2).join("L")}" fill="none" stroke="${M.bodyRim}" stroke-width="3" opacity=".6" stroke-dasharray="40 9 22 11"/>`;
  s += `</g>` + ink(d, 3, seed, M.wingCaseL, 0.25);
  return { svg: s, outer: oo, inner: ii0, tornEdge: ii, out };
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
    const S = Hm(lp2([-6, 22], [0, 16], y)), Z = lp2(Hm(add(tipL, [0, 8])), R.zc, e), W = lerp(30, 46, y) * hs * e, d = nrm(sub(Z, S)), nv = [-d[1], d[0]], NQ = 14;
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
    s += `<ellipse cx="${f1(Z[0])}" cy="${f1(Z[1])}" rx="${f1(24 * hs)}" ry="${f1(60 * hs)}" transform="rotate(${f1(Math.atan2(Z[1] - Lp[0][1], Z[0] - Lp[0][0]) * 57.3 - 90)} ${f1(Z[0])} ${f1(Z[1])})" fill="${mix(M.chestT, M.feedT, feed)}" opacity="${f1(0.25 * e * 100) / 100}" clip-path="url(#${lid})"/>`;
    const nT = 9;
    for (const [E, O, ph] of [[Lp, Rp, 0], [Rp, Lp, 0.5]]) for (let i = 0; i < nT; i++) {
      const u = 0.06 + 0.86 * (i + ph) / nT, j = u * (E.length - 1), i0 = Math.floor(j), q = j - i0, p = lp2(E[i0], E[Math.min(E.length - 1, i0 + 1)], q), o2 = lp2(O[i0], O[Math.min(O.length - 1, i0 + 1)], q);
      const tg = nrm(sub(E[Math.min(E.length - 1, i0 + 1)], E[i0])), gap = dist(p, o2), L = Math.min(gap * 0.75 + 2 * hs, (5 + 6 * Math.sin(u * Math.PI)) * hs), w = (2.6 + 1.2 * Math.sin(u * Math.PI)) * hs, dn = nrm(sub(o2, p));
      s += `<path d="M${P2(add(p, mul(tg, -w / 2)))} L${P2(add(p, mul(tg, w / 2)))} L${P2(add(p, mul(dn, L)))}Z" fill="${M.meat}"/>`;
    }
    s += ink(sm(jaw, true, 0.4), 2.5, 23, M.headL, 0.25);
  }
  // closed faces: watch = thin vertical seam down 60 % of the shield; smile = shallow 76 px curve with a short row of teeth
  if (!jaw) {
    if (smile > 0.05) {
      const hw = lerp(30, 38, y), a = Hm([-hw + lerp(6, 0, y), 22]), b2 = Hm([hw + lerp(4, 0, y), 20]), cpt = Hm([lerp(4, 0, y), 22 + 16 * smile]);
      s += `<path d="M${P2(a)} Q${P2(cpt)} ${P2(b2)}" fill="none" stroke="${M.headL}" stroke-width="${f1(3.4 * hs)}" stroke-linecap="round"/><path d="M${P2(a)} Q${P2(cpt)} ${P2(b2)}" fill="none" stroke="${M.meat}" stroke-width="${f1(1.1 * hs)}" opacity=".55" stroke-linecap="round"/>`;
      for (let i = 0; i < 9; i++) { const u = 0.14 + 0.72 * i / 8, p = quad(a, cpt, b2, u), h = (4 + 2.5 * Math.sin(u * Math.PI)) * hs * smile, w = 2.6 * hs; s += `<path d="M${f1(p[0] - w / 2)},${f1(p[1] - 1)} L${f1(p[0] + w / 2)},${f1(p[1] - 1)} L${f1(p[0])},${f1(p[1] + h)}Z" fill="${M.meat}"/>`; }
    } else {
      const t0 = Hm([lerp(14, 0, y), -44]), t1 = Hm([lerp(18, 0, y), 22]);
      s += `<path d="M${P2(t0)} Q${P2(add(lp2(t0, t1, 0.5), [1.5 * hs, 0]))} ${P2(t1)}" fill="none" stroke="${M.meat}" stroke-width="${f1(1.5 * hs)}" opacity=".75"/>`;
    }
  }
  // eyes: 5 px pinpoints, never blink; ramp with the unfold
  const eg = R.U.eyes, er = 2.6 * hs * (0.6 + 0.4 * eg);
  eyes.forEach((p) => { s += `<circle cx="${f1(p[0] + shake)}" cy="${f1(p[1])}" r="${f1(er)}" fill="${mix(M.head, mix(M.eye, M.feedTongue, 0.5 * feed), eg)}"/>`; });
  return { svg: s, eyes, mouthApex: lens ? Lp[Lp.length - 1] : Hm(tipL), mouth: lens ? [Lp[0], Rp[0]] : [Hm([-30, 24]), Hm([30, 24])], center: hc, out: [sh].concat(jaw ? [jaw] : []) };
}

// ---- chest: hollow window (poly, screen of the model), flat nested core + tongue, one soft light ellipse, seven arcing bars clipped to the window
function chestDraw(poly, ax, st, t, o) {
  const feed = clamp(st.feed ?? 0), glow = (st.glow ?? 1) * (o.glowK ?? 1), fireK = o.fire ?? 0, a = o.alpha ?? 1, ro = o.ribs ?? 1, cs = o.scale ?? 1;
  const core = mix(mix(M.chest, M.feed, feed), M.fireHot, fireK), coreT = mix(mix(M.chestT, M.feedT, feed), M.fire, fireK), tongue = mix(mix(M.chestTongue, M.feedTongue, feed), M.fireCore, fireK);
  const c = ax.c, u = ax.dir, v = [-u[1], u[0]], L = ax.len, P = poly.map((p) => add(c, mul(sub(p, c), cs))), id = nid(), fid = nid(), od = sm(P, true, 0.5);
  const ang = Math.atan2(u[1], u[0]) * 180 / Math.PI, pulse = 0.94 + 0.06 * Math.sin(t * 2.2);
  let s = `<g opacity="${f1(a * 100) / 100}">`;
  s += `<filter id="${fid}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="14"/></filter><ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(L * 0.62 * cs)}" ry="${f1(L * 0.44 * cs)}" transform="rotate(${f1(ang)} ${f1(c[0])} ${f1(c[1])})" fill="${coreT}" opacity="${f1(clamp(0.2 * glow * (1 + fireK)) * 100) / 100}" filter="url(#${fid})" style="mix-blend-mode:screen"/>`;
  s += `<path d="${od}" fill="${M.bodyL}" stroke="${M.bodyL}" stroke-width="8"/><clipPath id="${id}"><path d="${od}"/></clipPath><g clip-path="url(#${id})">`;
  s += `<path d="${od}" fill="${mix(M.bodyL, coreT, clamp(glow))}"/>`;
  s += `<path d="${sm(P.map((p) => add(lp2(c, p, 0.74 * ro + 0.1), mul(u, -6))), true, 0.5)}" fill="${mix(M.bodyL, core, clamp(glow * 0.97))}"/>`;
  // flame tongue rising up the axis from the lower part, flickers
  const fh = L * (0.5 + 0.08 * Math.sin(t * 5.1) + 0.05 * Math.sin(t * 8.3)) * (1 + fireK * 0.4), fw = L * 0.16 * (0.4 + 0.6 * ro), lean = L * 0.05 * Math.sin(t * 1.9), b0 = add(c, mul(u, L * 0.3));
  const fp = (x, y2) => add(b0, add(mul(v, x), mul(u, -y2)));
  s += `<path d="M${P2(fp(-fw, 0))} Q${P2(fp(-fw * 0.9, fh * 0.45))} ${P2(fp(lean, fh))} Q${P2(fp(fw * 0.9, fh * 0.45))} ${P2(fp(fw, 0))} Q${P2(fp(0, -fw * 0.5))} ${P2(fp(-fw, 0))}Z" fill="${tongue}" opacity="${f1(clamp(0.95 * glow * pulse) * 100) / 100}"/>`;
  if (fireK > 0.2) s += `<path d="M${P2(fp(-fw * 0.5, 0))} Q${P2(fp(-fw * 0.4, fh * 0.3))} ${P2(fp(lean, fh * 0.62))} Q${P2(fp(fw * 0.4, fh * 0.3))} ${P2(fp(fw * 0.5, 0))}Z" fill="${M.fireCore}"/>`;
  // seven bars, stagger 22-26 px, 10-14 px thick, arcing, clipped to the window; burn cracks them apart (odd ones survive to the end)
  const sp = ro * cs;
  for (let i = 0; i < 7; i++) {
    const dd = ((i - 3) * 24 + (i % 2 ? 1.5 : -1.5)) * sp, th = (10 + 4 * hash(60 + i)) * cs, bow = (30 + 6 * hash(70 + i)) * cs, pc = add(c, mul(u, dd - 14 * cs)), W = L * 0.9 * cs;
    const brk = clamp(((o.burn ?? 0) - (0.5 + 0.045 * i)) / 0.22), fade = (o.burn ?? 0) > 0.9 && i % 2 === 0 ? 1 - sstep(0.9, 1, o.burn) : 1;
    const bar = (x0, x1, off) => { const A = add(add(pc, mul(v, x0)), off), B = add(add(pc, mul(v, x1)), off), C = add(add(add(pc, mul(v, (x0 + x1) / 2)), mul(u, bow)), off), dl = `M${P2(A)} Q${P2(C)} ${P2(B)}`, hi = mul(u, -th * 0.22);
      return `<g opacity="${f1(fade * 100) / 100}"><path d="${dl}" fill="none" stroke="${M.ribsL}" stroke-width="${f1(th + 4)}" stroke-linecap="round"/><path d="${dl}" fill="none" stroke="${M.ribs}" stroke-width="${f1(th)}" stroke-linecap="round"/><path d="M${P2(add(A, hi))} Q${P2(add(C, hi))} ${P2(add(B, hi))}" fill="none" stroke="${M.ribsT}" stroke-width="${f1(th * 0.34)}" opacity="${f1(0.45 + 0.4 * Math.sin(t * 2.2 - i * 0.55))}"/></g>`; };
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

// ---- burn: pieces break off the contour (bright ember rims, readable under the FIRE grade), sparks spiral up out of the chest
function lune(w) { const h = w * 0.5, th = w * 0.22; return `M${-h},0 Q0,${-h * 0.9} ${h},0 Q0,${-h * 0.9 + th * 2.2} ${-h},0Z`; }
function burnParts(R, st, t, b, body) {
  let s = "";
  for (let i = 0; i < 30; i++) {   // 18 crescents + 12 torn chunks of the contour, up and right
    const s0 = 0.32 + 0.3 * hash(i * 3.3 + 5), u = clamp((b - s0) / (1 - s0)); if (u <= 0) continue;
    const src = body.edge[Math.floor(hash(i * 1.9 + 2) * body.edge.length)], w = 20 + 85 * hash(i * 2.7), e = ease(u, "out"), dir = nrm([0.5 + 0.45 * hash(i + 9), -(0.7 + 0.5 * hash(i + 4))]);
    const p = add(src, mul(dir, e * (60 + 220 * hash(i * 4.1)))), a = 1 - sstep(0.8, 1, u) * 0.85, rot = hash(i) * 360 + e * 140 * (i % 2 ? 1 : -1);
    const d = i < 18 ? lune(w) : sm(ellPts([0, 0], w * 0.45, w * 0.28, 0, 7).map((q, j) => add(q, [(hash(i * 9 + j) - 0.5) * w * 0.35, (hash(i * 7 + j) - 0.5) * w * 0.3])), true, 0.2);
    s += `<g transform="translate(${P2(p)}) rotate(${f1(rot)})" opacity="${f1(a * 100) / 100}"><path d="${d}" fill="${i % 3 ? M.smoke : M.body}" stroke="${i % 2 ? M.fireHot : M.fire}" stroke-width="3"/></g>`;
  }
  const cc = R.cc, tt = 0.5 + 2.5 * sstep(0.3, 1, b), sw = (x, y2) => add(cc, [x, y2]);
  s += sparks({ x: 0, y: 0 }, { count: 320, path: [sw(0, 0), sw(-110, -150), sw(40, -330), sw(260, -420), sw(330, -600), sw(120, -720), sw(-160, -660), sw(-200, -860), sw(60, -1000)] }, tt);
  return s;
}

// ceiling: the spine curls forward under the beam (the upper body rotates down-left about the hips, more the higher it is); never a squash
function bendRig(R, st, c, pl) {
  if (st.ceilingY == null) return;
  const want = (st.ceilingY - c.y) / pl.k + pl.oy + 6, tops = W1o.concat(BODY.slice(2, 8)).map((p) => R.tf(p)), top = Math.min(...tops.map((p) => p[1]));
  R.ceil = (st.ceilingY - c.y) / pl.k + pl.oy + 4;
  if (top >= want) return;
  const H = R.tf([600, 640]), span = H[1] - top, warp = (th) => (p) => { const w = clamp((H[1] - p[1]) / span); return add(H, rot2(sub(p, H), -th * Math.pow(w, 1.4))); };
  let th = 0; for (; th < 30; th += 1) { const wf = warp(th); if (Math.min(...tops.map((p) => wf(p)[1])) >= want) break; }
  const wf = warp(th), drop = Math.max(0, want - Math.min(...tops.map((p) => wf(p)[1]))), W = (p) => { const q = wf(p), w = clamp((H[1] - p[1]) / span); return [q[0], q[1] + drop * w * w]; };
  const tf0 = R.tf; R.tf = (p) => W(tf0(p)); R.hc = W(R.hc); R.cc = W(R.cc); R.zc = W(R.zc); R.shF = W(R.shF); R.shN = W(R.shN); R.bend = th;
}

// ==================================================================== ADZE
export function adze(c = {}, st = {}, t = 0) {
  const R = rig(st, t), P = R.P, U = R.U, pl = place(c, st), k = pl.k, b = clamp(st.burn ?? 0), feed = clamp(st.feed ?? 0), mouthIn = st.mouth ?? P.mouth ?? 0, light = st.light ?? "TRUE";
  const lamp = light === "LAMP" || light === "FIRE" || light === "TORCH", side = (st.lightSide ?? -1), rimC = lamp ? M.rimAmber : M.bodyRim;
  const mouth = clamp(Math.max(mouthIn, b > 0 ? 1 : 0)), smile = clamp(st.smile ?? 0);
  bendRig(R, st, c, pl);
  const wob = (p, i) => [p[0] + 2.4 * Math.sin(t * 0.9 * TAU / 2 + i * 1.7) + 1.1 * Math.sin(t * 1.9 + i * 0.9), p[1] + 1.8 * Math.sin(t * 1.1 + i * 2.1)];
  const bodyPts = BODY.map((p, i) => { const q = R.tf(p), w = R.bw(p); return wob(add(q, mul(R.hd, w)), i); });
  const lagSt = st.trail ? st.trail(0.16) : (st.unfold != null ? { ...st, unfold: Math.max(0, st.unfold - 0.16 / 4) } : null);
  const RL = lagSt ? rig(lagSt, t - 0.16) : null;
  const OUT = [];   // silhouette polygons (model px) for the overlay / onOutline
  let g = `<g transform="${pl.str}">`;
  const parts = { far: "", body: "", near: "" };
  let s = "";
  // ---------- body smoke: three S-twisting tails from the waist to the floor (2-3 layered tones + broken rim ribbons), then the body over their roots
  const layers = Math.round(Math.min(3, Math.max(1, st.sweeps ?? 3))), tails = P.tails.map((e, i) => {
    const a = R.tf(TROOT[i]), N = 18, d = nrm(sub(e, a)), nv = [-d[1], d[0]], amp = [40, 46, 38][i];
    const pts = Array.from({ length: N + 1 }, (_, j) => { const u = j / N, base = lp2(a, e, u), o = amp * Math.sin(u * 10.5 + i * 1.9 + t * 0.55) * Math.min(1, u * 2.2) + 6 * Math.sin(t * 0.9 + i + u * 3) * u; return add(base, mul(nv, o)); });
    return { pts, w: TW[i] * (st.unfold != null ? lerp(0.4, 1, U.body) : 1), i };
  });
  const tailP = tails.map((tl) => ribbonPts(tl.pts, tl.w, 3, 3 + tl.i)), tailD = tailP.map((q) => sm(q, true, 0.4)), bd = sm(bodyPts, true, 0.5);
  tailP.forEach((q) => OUT.push(q));
  OUT.push(bodyPts);
  for (const d of tailD.concat([bd])) s += `<path d="${d}" fill="${M.bodyL}" stroke="${M.bodyL}" stroke-width="6" stroke-linejoin="round"/>`;
  tailD.forEach((d, i) => { s += `<path d="${d}" fill="${i === 1 ? M.bodyT : M.body}"/>`; });
  const bid = nid();
  s += LK.paint(bodyPts, { id: bid, fill: M.body, shade: M.bodyT, rim: null, side: -side, off: 6, cols: [M.bodyT, M.head, M.body], np: 4, pa: 0.45, seed: 7, ink: 0, ten: 0.5 });
  tails.forEach((tl, i) => {   // inner tone ribbons (layered smoke), offset to one side, drifting
    for (let q = 1; q < layers; q++) { const off = (q === 1 ? -0.18 : 0.2) * tl.w, pts = tl.pts.slice(2).map((p, j) => add(p, [off * (1 - j / 14) + 6 * Math.sin(t * 0.7 + j * 0.8 + q), 0]));
      s += `<path d="${sm(ribbonPts(pts, tl.w * (q === 1 ? 0.5 : 0.3), 1, 11 + i + q), true, 0.4)}" fill="${q === 1 ? M.bodyT : M.smoke}" opacity="${q === 1 ? 0.9 : 0.8}"/>`; }
    const half = tailP[i].slice(2, tl.pts.length - 3);
    s += `<path d="${sm(half.map((p) => add(p, [2.5, 0])), false, 0.5)}" fill="none" stroke="${rimC}" stroke-width="3" stroke-dasharray="${f1(60 + 30 * hash(i))} ${f1(40 + 20 * hash(i + 3))}" stroke-linecap="round" opacity=".75"/>`;
  });
  // rim ribbons on the body edges that face the light (3 px visible, broken)
  {
    const N = bodyPts.length, Lv = nrm([side * 0.7, -0.5]); let area = 0; for (let i = 0; i < N; i++) { const a = bodyPts[i], q = bodyPts[(i + 1) % N]; area += a[0] * q[1] - q[0] * a[1]; }
    const sg = area > 0 ? 1 : -1; let run = [];
    const flush = () => { if (run.length > 2) s += `<g clip-path="url(#${bid})"><path d="${sm(run, false, 0.5)}" fill="none" stroke="${rimC}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${f1(26 + hash(run.length) * 28)} ${f1(7 + hash(run.length + 4) * 10)} ${f1(14 + hash(run.length + 2) * 18)} 8" opacity=".9"/></g>`; run = []; };
    for (let i = 0; i < N; i++) { const a = bodyPts[(i + N - 1) % N], q = bodyPts[(i + 1) % N], tg = nrm(sub(q, a)), nv = [tg[1] * sg, -tg[0] * sg], face = nv[0] * Lv[0] + nv[1] * Lv[1]; if (face > 0.3) run.push(bodyPts[i]); else flush(); }
    flush();
  }
  // wings: far case + narrower overlay, split by the pose; the torn bottom frays into soft smoke wisps
  const wsp = P.split, tfw = (p) => R.tf(p);
  const w1 = wingDraw(P, tfw, [312, 200], -wsp * 14 + 1.6 * Math.sin(t * 0.8), { outer: W1o, inner: W1i }, t, 21, "w1");
  const w2 = wingDraw(P, tfw, [360, 190], wsp * 10 + 1.2 * Math.sin(t * 0.9 + 1), { outer: W2o, inner: W2i, rows: [0.24, 0.36, 0.48], per: 12, scallops: 6, holes: 3, tear: 30, band: 0.14, fill: mix(M.wingCase, M.wingCaseT, 0.15) }, t, 43, "w2");
  OUT.push(w1.out, w2.out);
  const ws = []; for (let i = 0; i < 6; i++) { const p = w1.tornEdge[Math.floor((0.05 + 0.5 * hash(i * 2.1 + 3)) * w1.tornEdge.length)], wd = wisp(p, add(p, [10 + 30 * hash(i), 70 + 70 * hash(i + 5)]), 10, 12 + 8 * hash(i * 3), 50 + i, t); ws.push(`<path d="${wd.d}" fill="${i % 2 ? M.bodyT : M.body}" stroke="${M.bodyL}" stroke-width="2" opacity=".92"/>`); }
  s += ws.join("") + w1.svg + w2.svg;
  parts.body = s;
  // ---------- arms: thin forelegs, root hands
  const arm = (nm, sh, el, wr, hd, seed) => {
    const lm = limbShape(sh, el, wr, t, seed), hand = drawHand(wr, hd.ang, hd.mode, { ...hd, target: st.target, drag: st.drag ?? [0, 60], floor: R.floor, sway: 0.1 + 0.1 * (b > 0 ? 1 : 0) }, t, seed * 3, RL ? { wr: RL.P[nm].wr, ang: RL.P[nm].ang, mode: RL.P[nm].mode } : null, rimC);
    let o = "";
    o += LK.paint(lm.out, { id: nid(), fill: M.arm, shade: M.armT, rim: rimC, rimW: 2.6, side: -side, off: 4, cols: [M.armT, M.head], np: 3, pa: 0.4, seed: seed, ink: 0, ten: 0.5 });
    o += ink(sm(lm.out, true, 0.5), 3, seed, M.armL, 0.2);
    o += drawVeins(lm, seed, t, feed, b * 0.3, st.wave ?? (st.pose === "reach" ? (0.5 + 0.5 * Math.sin(t * 1.4)) : 0));
    o += hand.svg;
    OUT.push(lm.out, ...hand.out);
    const scr = (p) => pl.tf(p), owner = "adze." + nm;
    logArm({ owner, shoulder: scr(sh), elbow: scr(el), wrist: scr(wr), k: 1, headH: 114 * R.hs * k, headW: 118 * R.hs * k, handLen: 190 * k, sleeveW: 26 * k, cuff: scr(wr), glove: scr(wr), midX: scr(R.cc)[0], side: true, holding: false, fore: 1, edge: false });
    logHand({ owner, wrist: scr(wr), tip: scr(hand.tip), grip: scr(hand.grip), pose: hd.mode, k: 1, arm: true, headH: 114 * R.hs * k });
    return { svg: o, tip: hand.tip, grip: hand.grip, cen: lm.cen };
  };
  const farA = arm("far", R.shF, P.far.el, P.far.wr, P.far, 11), nearA = arm("near", R.shN, P.near.el, P.near.wr, P.near, 12);
  parts.far = farA.svg; parts.near = nearA.svg;
  // ---------- chest, head
  const cp = CHEST.map((p) => R.tf(p)), ctop = lp2(cp[0], cp[2], 0.5), cbot = lp2(cp[4], cp[6], 0.5), ccen = lp2(ctop, cbot, 0.5);
  const chOpts = { ribs: U.ribs, glowK: U.glowK, scale: 1 + 0.25 * sstep(0.1, 0.5, b) - 0.6 * sstep(0.7, 1, b), fire: sstep(0.1, 0.45, b), alpha: 1 - sstep(0.88, 1, b) * 0.6, burn: b };
  OUT.push(cp);
  const chest = chestDraw(cp, { c: ccen, dir: nrm(sub(cbot, ctop)), len: dist(ctop, cbot) }, st, t, chOpts);
  const hd = headDraw(R, st, t, mouth, smile, b);
  OUT.push(...hd.out);
  if (st.onOutline) st.onOutline(OUT.map((poly) => poly.map(pl.tf)));
  // ---------- assemble (back to front: smoke body, wings, far arm, chest, head, near arm)
  const maskId = nid();
  let defs = "", rings = "";
  if (b > 0.3) {   // holes eat into the body, their edges glow like embers
    let holes = "";
    for (let i = 0; i < 26; i++) {
      const s0 = 0.34 + 0.36 * hash(i * 3.1 + 1), u = ease(clamp((b - s0) / 0.3)); if (u <= 0) continue;
      const near = hash(i * 7.7) < 0.45 ? R.cc : hash(i * 5.5) < 0.5 ? R.tf([600, 300]) : R.tf([600, 620]), cpt = add(near, [(hash(i * 2.3) - 0.5) * 420, (hash(i * 4.7) - 0.5) * 380]), r = (22 + 64 * hash(i * 5.9)) * u * (1 + 0.6 * sstep(0.85, 1, b));
      const hd2 = sm(ellPts(cpt, r, r * (0.7 + 0.5 * hash(i)), hash(i) * 180, 10).map((p, j) => add(p, [(hash(i * 9 + j) - 0.5) * r * 0.5, (hash(i * 7 + j) - 0.5) * r * 0.5])), true, 0.5);
      holes += `<path d="${hd2}" fill="#000"/>`; rings += `<path d="${hd2}" fill="none" stroke="${M.fire}" stroke-width="7"/><path d="${hd2}" fill="none" stroke="${M.fireHot}" stroke-width="3"/>`;
    }
    defs = `<mask id="${maskId}" maskUnits="userSpaceOnUse" x="-400" y="-600" width="2000" height="2000"><rect x="-400" y="-600" width="2000" height="2000" fill="#fff"/>${holes}</mask>`;
  }
  const mk2 = (inner) => (b > 0.3 ? `<g mask="url(#${maskId})">${inner}</g>` : inner);
  const bodyA = Math.max(0, U.body) * (1 - sstep(0.85, 1, b) * 0.6);
  if (b > 0.2) g += LK.lightBlobs(R.cc[0], R.cc[1] + 120, [420, 280], M.firePool, [0.1 * sstep(0.2, 0.6, b), 0.14 * sstep(0.2, 0.6, b)], 9, 0.7);
  g += defs + `<g opacity="${f1(bodyA * 100) / 100}" transform="translate(405,884) scale(${f1(U.gscale * 1000) / 1000}) translate(-405,-884)">`;
  g += mk2(parts.body + parts.far);
  if (b > 0.3) g += `<g clip-path="url(#${bid})" opacity="${f1(sstep(0.3, 0.6, b) * (1 - sstep(0.8, 0.97, b)) * 100) / 100}">${rings}</g><path d="${bd}" fill="none" stroke="${M.fire}" stroke-width="4" stroke-dasharray="${f1(lerp(60, 14, b))} ${f1(lerp(10, 40, b))}" opacity="${f1(sstep(0.35, 0.7, b) * 100) / 100}"/>`;
  g += chest + hd.svg + mk2(parts.near);
  // flame into the mouth, dust, burn pieces
  if (b > 0 && b < 0.95) {
    const m0 = hd.mouthApex, fh = (40 + 130 * sstep(0.0, 0.35, b)) * (1 - sstep(0.8, 0.95, b)), fx = m0[0] + 6, fy = m0[1] + 20, w = 34 + 12 * Math.sin(t * 7);
    const fl = (sc, col) => `<path d="M${f1(fx - w * sc)},${f1(fy + 20)} Q${f1(fx - w * sc * 0.8)},${f1(fy - fh * sc * 0.4)} ${f1(fx + 6 * Math.sin(t * 9))},${f1(fy - fh * sc)} Q${f1(fx + w * sc * 0.9)},${f1(fy - fh * sc * 0.3)} ${f1(fx + w * sc)},${f1(fy + 20)}Z" fill="${col}"/>`;
    g += fl(1, M.fire) + fl(0.66, M.fireHot) + fl(0.32, M.fireCore) + LK.lightBlobs(fx, fy - fh * 0.3, [150, 100], M.firePool, [0.12, 0.16], 9, 1);
  }
  const nd = st.dust ?? 36;
  for (let i = 0; i < nd; i++) {
    const ph = hash(i * 1.7 + 2), u = ((t * 0.32 + ph) % 1 + 1) % 1, bp = R.tf(lp2([420, 120], [680, 300], hash(i * 2.9 + 4))), x = bp[0] + 18 * Math.sin(u * 6 + i), y = bp[1] - 150 * u, a = Math.sin(Math.PI * u) * 0.9;
    g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.2 + 1.8 * hash(i * 3.3 + 6))}" fill="${hash(i + 3) > 0.5 ? M.spark3 : M.glow}" opacity="${f1(a * (1 - b) * 100) / 100}"/>`;
  }
  g += `</g>`;
  if (b > 0.3) g += burnParts(R, st, t, b, { edge: w1.outer.concat(bodyPts.filter((_, i) => i % 2 === 0)) });
  // unfold stage 1: a 12 px spark swells into a 70 px fly with a 90 px smoke curl (Sol keys 0 s / 0.65 s), the fly fades into the chest
  if (U.fly > 0.01) {
    const fp = [405, 884];
    g += `<g opacity="${f1(U.fly * 100) / 100}">` + `<path d="${curl([fp[0] + 10, fp[1] - 20], 45 * U.curl + 1, 3.6, 1, 16 * U.curl + 1, 80, t)}" fill="${M.body}" stroke="${M.bodyL}" stroke-width="2" opacity="${f1(U.curl)}"/>` + fly({ x: fp[0], y: fp[1] }, { size: Math.max(6, U.fsize), face: "watch", wing: 1, halo: 1.3, phase: 0.2 }, t) + `</g>`;
  }
  g += `</g>`;
  if (st.outline) return `<g fill="none" stroke="${st.outline}" stroke-width="2.5" stroke-linejoin="round">` + OUT.map((poly) => `<path d="M${poly.map((p) => P2(pl.tf(p))).join("L")}Z"/>`).join("") + `</g>`;
  return g;
}

// screen points of the pieces (for sets, captions, contact checks)
export function measure(c = {}, st = {}, t = 0) {
  const R = rig(st, t), pl = place(c, st), P = R.P; bendRig(R, st, c, pl);
  return { head: pl.tf(R.hc), mouth: pl.tf(R.zc), chest: pl.tf(R.cc), hump: pl.tf(R.tf([464, 128])), farHand: pl.tf(P.far.wr), nearHand: pl.tf(P.near.wr), farShoulder: pl.tf(R.shF), nearShoulder: pl.tf(R.shN), tails: P.tails.map(pl.tf), k: pl.k };
}

// ==================================================================== BUST (face studies) and HAND study
export function bust(c = {}, st = {}, t = 0) {
  const m = clamp(st.mouth ?? 0), k = st.k ?? 1.25, smile = clamp(st.smile ?? 0), feed = clamp(st.feed ?? 0);
  const R = { hc: [0, -30], ha: 0, hs: 1, yaw: 1, zc: [0, 158], cc: [0, 150], cr: 0, U: { eyes: 1 } };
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
  const lm = limbShape(from, lp2(from, wr, 0.5), wr, t, 3), rimC = M.bodyRim;
  const hd = drawHand(wr, ang, mode, { spread: st.spread ?? 1.1, thumb: st.thumb ?? 1, sway: 0.1, drag: st.drag ?? [0, 0], floor: st.floor, roots: st.roots ?? 7 }, t, 17, null, rimC);
  let s = `<g transform="translate(${f1(c.x)},${f1(c.y)}) scale(${k})">`;
  s += LK.paint(lm.out, { id: nid(), fill: M.arm, shade: M.armT, rim: rimC, rimW: 3, side: 1, off: 4, cols: [M.armT], seed: 6, ink: 0 }) + ink(sm(lm.out), 3, 8, M.armL) + drawVeins(lm, 11, t, 0, 0, st.wave ?? 0.5 + 0.5 * Math.sin(t * 1.3)) + hd.svg;
  return s + `</g>`;
}

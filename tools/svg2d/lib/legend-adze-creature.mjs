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
//   ceilingY screen px: the upper body squashes under it (antennae run along it) | glow 0..1 (1) chest light | wave 0..1 (ember veins' reach wave; 0 = idle shimmer)
//   trail (lag s) => st at t - lag : roots trail the wrist by .16 s, torso follows the head 6 frames late (unfold computes its own) | sweeps 3 (smoke sweeps along the back)
//   target [x,y] model px (wrap) | drag [x,y] model px (scrape drag) | floorY 906 (model) | dust 36 (sparks off the hump) | stripes 0|1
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
// HANDS (Simple hands): one silhouette (all ink first, then all fill), no knuckles, no nails: palm 70 x 83, three blunt lobes + a thumb lobe, each running on as a
//   75-130 px S-shaped root tendril, forked once at most. Arms: logArm per arm, hands logHand per hand (armcheck / handcheck see them).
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
  tails: [[372, 906], [522, 910], [690, 906]], mouth: 0.0,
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
    const p = list[i], a = clamp(0.76 + 0.24 * wv(t, 1 / 2.8, hash(i + size) * TAU) + boost);
    return `<g opacity="${f1(a * 100) / 100}">` + fly({ x: p[0] + wv(t, 0.3, hash(i * 2) * TAU) * 1.5, y: p[1] + wv(t, 0.37, hash(i * 3) * TAU) * 1.5 }, { size, face: "watch", feed: red, look: focus, wing: 0, phase: hash(i * 1.7), halo: near ? 1 : 0.9 }, t) + `</g>`;
  };
  const mids = Array.from({ length: nn.mid }, (_, i) => pos(i, 31, 0.15)), sizeM = (i) => 18 + 26 * hash(i * 2.1 + 9);
  for (let i = 0; i < nn.mid; i++) s += tier(mids, i, sizeM(i), false);
  const nears = (st.near ?? Array.from({ length: nn.near }, (_, i) => pos(i, 51, 0.1)));
  for (let i = 0; i < nears.length; i++) s += tier(nears, i, 90 + 30 * hash(i * 3.7 + 2), true);
  return s;
}

// ==================================================================== THE TRUE SHAPE
// ---- tendril roots: S-shaped tapered paths from the lobe tips; polyline in model px
function rootPts(wr, ang, mode, o, t, seed) {
  const hp = (p) => add(wr, rot2(p, ang)), th = o.thumb ?? 1, sp = o.spread ?? 1;
  const lobes = [[-25, 100], [0, 108], [25, 100], [-th * 36, 62]], L = [132, 146, 112, 92], roots = [];
  for (let i = 0; i < 4; i++) {
    const len = L[i] * (0.9 + 0.2 * hash(seed + i * 3.1)), ph = hash(seed + i * 7.3) * TAU, a0 = ang * Math.PI / 180, start = hp(lobes[i]), pts = [], NS = 11;
    const base = (i === 3 ? -th * 1.0 : (i - 1) * 0.42) * (mode === "scrape" ? 1.5 : mode === "open" ? 2.2 : mode === "reach" ? 0.12 : mode === "wrap" ? 0.5 : 1) * sp;
    let p = start, al = a0 + base;
    for (let j = 0; j <= NS; j++) {
      const s = j / NS; pts.push(p);
      let a;
      if (mode === "floor") { const tgt = [1.45, 0.5 * (hash(seed + i) > 0.5 ? 1 : -1), -1.45, th * 1.2][i]; a = lerp(a0 + base, tgt, ease(Math.min(1, s * 2.6))) + 0.6 * Math.sin(s * 5.4 + ph) * s * (1 - 0.3 * s); }
      else if (mode === "reach") a = a0 + base + (o.curl ?? 1) * s * s + 0.14 * Math.sin(s * 4 + ph) * s;
      else if (mode === "scrape") a = a0 + base * (0.5 + 0.7 * s) + 0.2 * Math.sin(s * 5 + ph) * s;
      else if (mode === "open") a = a0 + base * (0.6 + 0.5 * s) + 0.3 * Math.sin(s * 4.2 + ph) * s;
      else if (mode === "wrap") { const T = o.target || add(wr, [-80, 70]), to = Math.atan2(-(T[0] - p[0]), T[1] - p[1]); a = lerp(a0 + base, to + (i - 1.5) * 0.35, ease(Math.min(1, s * 1.5))) + 0.3 * Math.sin(s * 6 + ph) * s * (1 - s); }
      else a = a0 + base;
      a += (o.sway ?? 0.1) * Math.pow(s, 1.5) * Math.sin(t * 1.7 + ph * 2 + s * 2);
      const stp = len / NS; p = add(p, mul(dirA(a), stp * (mode === "wrap" ? 1.05 : 1)));
      if (mode === "scrape" && o.drag) p = add(p, mul(o.drag, -0.012 * s * 6));
      if (o.floor && p[1] > o.floor) p = [p[0], o.floor];
    }
    roots.push({ pts, w0: [19, 21, 19, 15][i], len, i });
    if (i === 0 || i === 2) {   // one fork
      const j0 = 5, q = pts.slice(j0), d0 = nrm(sub(pts[j0 + 1], pts[j0])), sg = i === 0 ? 1 : -1, fk = [pts[j0]];
      for (let j = 1; j <= 5; j++) { const dd = rot2(d0, sg * (24 + j * 4) + Math.sin(j + ph) * 10); fk.push(add(fk[j - 1], mul(dd, len * 0.07))); }
      roots.push({ pts: fk, w0: 6.5, len: len * 0.4, fork: true });
    }
  }
  return roots;
}

function limbShape(sh, el, wr, t, seed) {
  const ctrl = sub(mul(el, 2), mul(add(sh, wr), 0.5)), N = 14, cen = [], wd = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N, p = quad(sh, ctrl, wr, s), br = Math.sin(s * Math.PI) * 1.5 * Math.sin(t * 0.8 + seed);
    cen.push([p[0] + br, p[1]]);
    wd.push((s < 0.5 ? lerp(54, 38, s / 0.5) : lerp(38, 20, (s - 0.5) / 0.5)) + 6 * Math.exp(-(((s - 0.5) / 0.09) ** 2)));
  }
  const L = [], R = [];
  for (let i = 0; i <= N; i++) { const a = cen[Math.max(0, i - 1)], b = cen[Math.min(N, i + 1)], d = nrm(sub(b, a)); L.push([cen[i][0] - d[1] * wd[i] / 2, cen[i][1] + d[0] * wd[i] / 2]); R.push([cen[i][0] + d[1] * wd[i] / 2, cen[i][1] - d[0] * wd[i] / 2]); }
  return { cen, wd, out: L.concat(R.reverse()), at: (s, o) => { const j = clamp(s) * N, i = Math.min(N - 1, Math.floor(j)), u = j - i, p = lp2(cen[i], cen[i + 1], u), d = nrm(sub(cen[i + 1], cen[i])), w = lerp(wd[i], wd[i + 1], u); return [p[0] - d[1] * w / 2 * o, p[1] + d[0] * w / 2 * o]; } };
}
// ember veins: seeded branching polylines in limb coordinates (s along, o across -1..1)
function veins(seed) {
  const out = [], main = [];
  for (let i = 0; i < 8; i++) main.push([0.34 + i * 0.09, 0.28 * Math.sin(i * 1.3 + seed * 2.1) * 0.9]);
  out.push({ pts: main, w: 2.1 });
  for (let f = 0; f < 5; f++) {
    const j = 1 + Math.floor(hash(seed * 7 + f * 3.3) * 6), sg = hash(seed * 3 + f) > 0.5 ? 1 : -1, pts = [main[j]];
    for (let q = 1; q <= 3; q++) pts.push([pts[q - 1][0] + 0.04 + 0.03 * hash(seed + f * 5 + q), clamp(pts[q - 1][1] + sg * (0.14 + 0.06 * hash(seed + f + q * 4)), -0.8, 0.8)]);
    out.push({ pts, w: 1.5 });
  }
  return out;
}
function drawVeins(limb, seed, t, feed, boost, wave) {
  let s = ""; const col = mix(M.armSeam, M.spark2, feed * 0.8);
  for (const v of veins(seed)) for (let i = 1; i < v.pts.length; i++) {
    const a = limb.at(v.pts[i - 1][0], v.pts[i - 1][1]), b = limb.at(v.pts[i][0], v.pts[i][1]), sP = v.pts[i][0];
    const shim = 0.55 + 0.3 * Math.sin(t * 2.1 - sP * 6 + seed), w = Math.max(0, 1 - Math.abs(sP - (wave * 1.3 - 0.1)) / 0.22) * (wave > 0 ? 1 : 0);
    s += `<path d="M${P2(a)} L${P2(b)}" stroke="${w > 0.2 ? mix(col, M.eye, w * 0.5) : col}" stroke-width="${f1(v.w * (1 + w * 0.6))}" stroke-linecap="round" opacity="${f1(clamp(shim + w * 0.5 + boost) * 100) / 100}"/>`;
  }
  return s;
}

// one hand: all ink first, then all fill (one silhouette), roots trail the lagged wrist; returns { svg, tips, grip }
function drawHand(wr, ang, mode, o, t, seed, lag, rimC) {
  const hp = (p) => add(wr, rot2(p, ang)), now = rootPts(wr, ang, mode, o, t, seed);
  let roots = now;
  if (lag) { const w2 = rootPts(lag.wr, lag.ang, lag.mode ?? mode, o, t, seed); roots = now.map((r, i) => ({ ...r, pts: r.pts.map((p, j) => lp2(p, w2[i].pts[j], Math.pow(j / (r.pts.length - 1), 1.1) * 0.9)) })); }
  const palm = sm([[-12, -8], [-31, 20], [-37, 54], [-34, 88], [-12, 100], [12, 100], [34, 88], [37, 54], [31, 20], [12, -8]].map(hp), true, 0.45);
  const shapes = [palm];
  [[-25, 92], [0, 100], [25, 92]].forEach((p, i) => shapes.push(sm(ellPts(hp(p), 15, 24, ang, 12), true, 0.5)));
  const th = o.thumb ?? 1; shapes.push(sm(ellPts(hp([-th * 33, 56]), 11, 26, ang - th * -35, 12), true, 0.5));
  const rd = roots.map((r) => LK.taper(r.pts, r.w0, 2, 0, seed + r.len));
  let s = `<g stroke-linejoin="round">`;
  for (const d of shapes.concat(rd)) s += `<path d="${d}" fill="${M.armL}" stroke="${M.armL}" stroke-width="6"/>`;
  for (const d of shapes.concat(rd)) s += `<path d="${d}" fill="${M.arm}"/>`;
  s += `<path d="${shapes[0]}" fill="${M.armT}" opacity=".7" transform="translate(${f1(rot2([5, 0], ang)[0])},${f1(rot2([5, 0], ang)[1])})" clip-path="none"/>`;
  for (const d of shapes.concat(rd)) s += `<path d="${d}" fill="${M.arm}" transform="translate(${f1(rot2([-1.5, -1], ang)[0])},${f1(rot2([-1.5, -1], ang)[1])})" opacity=".0"/>`;
  [-12.5, 12.5].forEach((x) => { s += `<path d="M${P2(hp([x, 84]))} L${P2(hp([x * 1.1, 106]))}" stroke="${M.armL}" stroke-width="2.4" stroke-linecap="round"/>`; });
  roots.forEach((r) => { if (r.pts.length > 4) s += `<path d="M${r.pts.slice(0, Math.ceil(r.pts.length * 0.75)).map(P2).join("L")}" fill="none" stroke="${rimC}" stroke-width="1.5" opacity=".42" stroke-linecap="round" stroke-dasharray="${f1(10 + hash(seed + r.len) * 14)} ${f1(5 + hash(seed + r.len * 2) * 8)}" transform="translate(-3,-2)"/>`; });
  // ember seams on the back of the hand: three short hairlines from the wrist
  [[-14, 22], [0, 40], [15, 24]].forEach((v, i) => { s += `<path d="M${P2(hp([v[0] * 0.2, 4]))} L${P2(hp([v[0], 20 + i * 5]))} L${P2(hp([v[0] * 1.2, 62 + (v[1] - 22)]))}" stroke="${M.armSeam}" stroke-width="1.4" fill="none" opacity="${f1(0.55 + 0.3 * Math.sin(t * 2.1 + i)) }" stroke-linecap="round"/>`; });
  s += `</g>`;
  const tips = roots.filter((r) => !r.fork).map((r) => r.pts[r.pts.length - 1]);
  return { svg: s, tips, grip: hp([0, 70]), tip: tips[1] ?? hp([0, 200]) };
}

// ---- wings: outer / inner curves (Sol 1), pattern in (u, v) space
const W1o = [[312, 194], [372, 128], [446, 91], [520, 88], [595, 111], [665, 180], [722, 262], [738, 330], [742, 410], [728, 470], [713, 520]];
const W1i = [[690, 470], [668, 505], [650, 470], [638, 480], [618, 430], [580, 372], [525, 318], [465, 270], [405, 234], [350, 212]];
const W2o = [[360, 184], [430, 148], [505, 146], [565, 180], [600, 250], [612, 340], [605, 441]];
const W2i = [[585, 418], [565, 392], [545, 372], [505, 340], [455, 296], [410, 250], [378, 214]];
function wingDraw(P, tf, root, ang, o, t, seed, tag) {
  const outer = o.outer.map(tf), inner = o.inner.map(tf), rt = tf(root);
  const rp = (p) => add(rt, rot2(sub(p, rt), ang)), oo = outer.map(rp), ii = inner.map(rp);
  const wob = (p, i) => [p[0] + 1.8 * Math.sin(t * 0.9 + i * 1.9 + seed), p[1] + 1.4 * Math.sin(t * 1.1 + i * 2.3 + seed * 2)];
  const out = oo.concat(ii).map(wob), id = nid(), d = sm(out, true, 0.42);
  const O = spline(oo, 40), I = spline(ii.slice().reverse(), 40), at = (u, v) => lp2(O[Math.round(u * 40)], I[Math.round(u * 40)], v);
  let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.wingCaseT}"/><g clip-path="url(#${id})">`;
  s += `<path d="${sm(oo.concat(oo.map((p, i) => lp2(p, ii.slice().reverse()[Math.min(ii.length - 1, i)], 0.55)).reverse()), true, 0.45)}" fill="${o.fill ?? M.wingCase}"/>`;
  s += LK.patches([Math.min(...out.map((p) => p[0])), Math.min(...out.map((p) => p[1])), Math.max(...out.map((p) => p[0])), Math.max(...out.map((p) => p[1]))], [M.wingCaseT, M.head, M.wingCaseT], seed + 3, 4, 0.3);
  // hair veins along u
  for (const v of [0.12, 0.3, 0.5, 0.7, 0.88]) s += `<path d="M${spline(Array.from({ length: 9 }, (_, i) => at(i / 8, v)), 16).map(P2).join("L")}" fill="none" stroke="${M.wingCaseL}" stroke-width="1" opacity=".5"/>`;
  // 3 rows of 18 ochre dots (4-9 px), 12 broken scallops
  const rows = o.rows ?? [0.2, 0.4, 0.6], per = o.per ?? 18;
  rows.forEach((v, r) => { for (let i = 0; i < per; i++) { const u = 0.07 + 0.86 * (i + (r % 2) * 0.5) / per, p = at(Math.min(0.97, u), v + 0.02 * Math.sin(i * 1.7)), rad = (5 + 5 * hash(seed + r * 40 + i * 1.3)) / 2; s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(rad)}" fill="${M.ochre}" opacity=".92"/>`; } });
  const nS = o.scallops ?? 12;
  for (let i = 0; i < nS; i++) { const u = 0.1 + 0.8 * (i % (nS / 2)) / (nS / 2), v = i < nS / 2 ? 0.3 : 0.5, p = at(u, v), q = at(Math.min(1, u + 0.03), v), a = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI, w = 12 + 8 * hash(seed + i * 2.2);
    s += `<path d="M${-w / 2},2 Q${-w / 4},${-w / 2.2} 0,0 Q${w / 4},${-w / 2.2} ${w / 2},2" transform="translate(${f1(p[0])},${f1(p[1])}) rotate(${f1(a)})" fill="none" stroke="${M.ochre}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${f1(w * 0.8)} ${f1(2 + 3 * hash(seed + i))}"/>`; }
  // light edge and dark tone patch (hard-edged)
  s += `<path d="M${spline(Array.from({ length: 9 }, (_, i) => at(i / 8, 0.04)), 20).map(P2).join("L")}" fill="none" stroke="${M.bodyRim}" stroke-width="4" opacity=".55" stroke-dasharray="40 9 22 11"/>`;
  s += `</g>` + ink(d, 3, seed, M.wingCaseL, 0.25);
  return { svg: s, outer: oo, inner: ii, tornEdge: ii };
}

// seeded smoke curl: a tapered spiral hook
function curl(base, r, rot, dir, w, seed, t) {
  const pts = Array.from({ length: 12 }, (_, i) => { const s = i / 11, a = rot + dir * s * 4.4 + 0.12 * Math.sin(t * 0.8 + seed), rr = r * (1 - 0.62 * s); return [base[0] + Math.cos(a) * rr - Math.cos(rot) * r, base[1] + Math.sin(a) * rr - Math.sin(rot) * r]; });
  return LK.taper(pts, w, 1.5, 0, seed);
}

// the whole body outline (loom px), moved by the torso and pulled by the head
const BODY = [[214, 224], [262, 190], [325, 158], [395, 138], [464, 128], [535, 140], [600, 176], [655, 236], [690, 312], [706, 420], [709, 523], [690, 600], [648, 650], [598, 690], [540, 708], [486, 690], [440, 650], [418, 598], [384, 548], [330, 508], [280, 468], [246, 414], [228, 356], [220, 318], [208, 282]];

// ---- head: shield, antennae, eyes, mouth; frame hc / ha / hs / yaw
const SH0 = [[-56, -6], [-28, -47], [38, -53], [62, -21], [46, 32], [15, 61], [-40, 32]], SH1 = [[-58, -14], [-34, -50], [34, -50], [58, -14], [48, 30], [0, 62], [-48, 30]];
function headDraw(R, st, t, m, smile, burn) {
  const { hc, ha, hs, yaw } = R, Hm = (p) => add(hc, mul(rot2(p, ha), hs)), shake = burn * 2.2 * Math.sin(t * 40);
  const y = clamp(yaw), shield = SH0.map((p, i) => lp2(p, SH1[i], y));
  const A = lp2([-51, 14], [-52, 18], y), Rm = lp2([55, 6], [52, 18], y), mc = lp2([0, 34], [0, 36], y);
  const apex = lp2(mc, sub(R.zc, [0, 0]), 0);   // model space target below
  const zl = R.zc, apexW = lp2(Hm(mc), zl, ease(m)), sh = shield.map((p, i) => { const q = Hm(p); if (i >= 4 && m > 0) return lp2(q, i === 5 ? apexW : lp2(q, apexW, 0.5), ease(m) * (i === 5 ? 1 : 0.7)); return q; });
  const eyes = [lp2([-17, -10], [-30, -12], y), lp2([28, -13], [30, -12], y)].map(Hm);
  let s = "";
  // antennae: tapered 7 -> 1, ochre 8 px joints, sway with hash phase
  const roots = [lp2([-49, -17], [-30, -48], y), lp2([29, -44], [30, -48], y)], tips = [lp2([71, -173], [-84, -165], y), lp2([202, -166], [96, -172], y)];
  roots.forEach((r0, i) => {
    const sw = Math.sin(t * 0.9 + i * 2.4) * 8 + Math.sin(t * 1.7 + i) * 3, a = Hm(r0), b0 = Hm(add(tips[i], [sw, Math.cos(t * 1.1 + i) * 4])), lim = R.ceil != null ? Math.max(b0[1], R.ceil) : b0[1], b = [b0[0], lim];
    const d = sub(b, a), mid = add(lp2(a, b, 0.5), mul(nrm([d[1], -d[0]]), (i ? 0.22 : 0.3) * Math.hypot(d[0], d[1]) * (y > 0.5 ? (i ? -0.5 : 0.5) : 1))), pts = Array.from({ length: 12 }, (_, j) => quad(a, mid, b, j / 11));
    s += `<path d="${LK.taper(pts, 7 * hs, 1, 0, i)}" fill="${M.headL}"/><path d="${LK.taper(pts, 5 * hs, 0.6, 0, i)}" fill="${M.head}"/>`;
    [0.22, 0.4, 0.58, 0.76, 0.9].forEach((u, q) => { const p0 = quad(a, mid, b, u), p1 = quad(a, mid, b, u + 0.04); s += `<path d="M${P2(p0)} L${P2(p1)}" stroke="${M.ochre}" stroke-width="${f1(lerp(6, 2, u) * hs)}" stroke-linecap="round" opacity="${q % 2 ? 0.85 : 1}"/>`; });
  });
  // shield
  const sd = LK.smoothPath(sh, true, 0.38), pid = nid();
  s += LK.paint(sh, { id: pid, fill: M.head, shade: M.headL, rim: M.bodyRim, rimW: 3 * hs, side: -1, off: 3, cols: [M.headT, M.head], np: 3, pa: 0.5, seed: 91, ink: 0, ten: 0.38 });
  s += ink(sd, 3, 17, M.headL, 0.25);
  // closed mouth: hairline edge to edge, curls up with smile; watch seam when closed
  const Aw = Hm(A), Rw = Hm(Rm), curlUp = smile * 9 * hs, mcw = Hm(mc);
  if (m < 0.97) {
    const mp = `M${P2(add(Aw, [0, -curlUp * 0.2]))} Q${P2(add(mcw, [0, 5 * hs - curlUp]))} ${P2(add(Rw, [0, -curlUp * 0.2]))}`;
    s += `<path d="${mp}" fill="none" stroke="${M.headL}" stroke-width="${f1(2.2 * hs)}" stroke-linecap="round" opacity="${f1(1 - ease(m * 1.4))}"/>`;
    if (smile > 0.05 || m > 0.02) {
      const nT = 11, tw = 2.6 * hs, a = clamp(smile + m * 2);
      for (let i = 0; i < nT; i++) { const u = (i + 0.5) / nT, p = quad(add(Aw, [0, -curlUp * 0.2]), add(mcw, [0, 5 * hs - curlUp]), add(Rw, [0, -curlUp * 0.2]), u), h = (3 + 2 * Math.sin(u * Math.PI) + m * 6) * hs; s += `<path d="M${f1(p[0] - tw / 2)},${f1(p[1] - 0.5)} L${f1(p[0] + tw / 2)},${f1(p[1] - 0.5)} L${f1(p[0])},${f1(p[1] + h)}Z" fill="${M.meat}" opacity="${f1(a)}"/>`; }
    }
    if (m < 0.2) { const t0 = Hm([lerp(10, 0, y), -50]), t1 = Hm([lerp(14, 0, y), lerp(-50, 22, 0.6) + 0]); s += `<path d="M${P2(t0)} Q${P2(add(lp2(t0, t1, 0.5), [2 * hs, 0]))} ${P2(t1)}" fill="none" stroke="${M.meat}" stroke-width="${f1(1.5 * hs)}" opacity="${f1(0.6 * (1 - m * 5) * (smile > 0.5 ? 0.3 : 1))}"/>`; }
  }
  // the split: V interior from the mouth ends to the chest, 16 paired needle teeth
  if (m > 0.02) {
    const e = ease(m), inner = mix(M.headL, M.feedT, 0.25 * (st.feed ?? 0) + 0.18 * e), poly3 = [Aw, add(mcw, mul(sub(apexW, mcw), 0.0)), Rw, apexW];
    s += `<path d="${sm([Aw, lp2(Aw, Rw, 0.5), Rw, lp2(Rw, apexW, 0.55), apexW, lp2(Aw, apexW, 0.55)], true, 0.22)}" fill="${inner}" stroke="${M.headL}" stroke-width="${f1(2.4 * hs)}" stroke-linejoin="round"/>`;
    const edges = [[Aw, apexW, 1], [Rw, apexW, -1]];
    for (const [p0, p1, sg] of edges) { const dv = nrm(sub(p1, p0)), nv = [-dv[1] * sg, dv[0] * sg]; for (let i = 0; i < 8; i++) { const u = 0.06 + 0.88 * (i + 0.5) / 8, p = lp2(p0, p1, u), L = (4 + 6 * Math.sin(u * Math.PI)) * hs * (0.55 + 0.45 * e), w = 2.8 * hs; const b1 = add(p, mul(dv, -w / 2)), b2 = add(p, mul(dv, w / 2)), tp = add(p, mul(nv, L * (sg > 0 ? 1 : 1))); s += `<path d="M${P2(b1)} L${P2(b2)} L${P2(tp)}Z" fill="${M.meat}"/>`; } }
    s += `<path d="M${P2(Aw)} L${P2(apexW)} L${P2(Rw)}" fill="none" stroke="${M.meat}" stroke-width="${f1(1.2 * hs)}" opacity=".5"/>`;
  }
  // eyes: pinpoints, never blink; ramp with the unfold
  const eg = R.U.eyes, er = 2.6 * hs * (0.6 + 0.4 * eg);
  eyes.forEach((e) => { s += `<circle cx="${f1(e[0] + shake)}" cy="${f1(e[1])}" r="${f1(er)}" fill="${mix(M.head, mix(M.eye, M.feedTongue, 0.5 * (st.feed ?? 0)), eg)}"/>`; });
  return { svg: s, eyes, mouthApex: apexW, mouth: [Aw, Rw], center: hc };
}

// ---- chest: opening, glow, tongue, seven bars; returns svg; frame cc / cr / size
function chestDraw(R, st, t, o) {
  const { cc, cr } = R, ro = o.ribs ?? 1, cs = o.scale ?? 1, feed = clamp(st.feed ?? 0), glow = (st.glow ?? 1) * (o.glowK ?? 1), fireK = o.fire ?? 0, a = o.alpha ?? 1;
  const core = mix(mix(M.chest, M.feed, feed), M.fireHot, fireK), coreT = mix(mix(M.chestT, M.feedT, feed), M.fire, fireK), tongue = mix(mix(M.chestTongue, M.feedTongue, feed), M.fireCore, fireK);
  const hl = 103, hw = 48 * ro, id = nid();
  const opening = Array.from({ length: 18 }, (_, i) => { const p = i / 18 * TAU, u = -Math.cos(p), v = Math.sin(p); return [v * hw * (1 + 0.14 * -u) * (1 + 0.04 * Math.sin(p * 3 + 1)), u * hl]; });
  const od = sm(opening, true, 0.5), pulse = 0.94 + 0.06 * Math.sin(t * 2.2);
  let s = `<g opacity="${f1(a * 100) / 100}">`;
  s += LK.lightBlobs(cc[0], cc[1], [150 * cs, 108 * cs, 76 * cs], mix(core, M.chestT, 0.5), [0.12 * glow, 0.16 * glow, 0.2 * glow], 5, 1.1);
  s += `<g transform="translate(${P2(cc)}) rotate(${f1(cr)}) scale(${f1(cs * 100) / 100})">`;
  s += `<path d="${od}" fill="${M.bodyL}" stroke="${M.bodyL}" stroke-width="7"/><clipPath id="${id}"><path d="${od}"/></clipPath><g clip-path="url(#${id})">`;
  s += `<path d="${sm(opening.map((p) => mul(p, 0.93)), true, 0.5)}" fill="${mix(M.bodyL, core, clamp(glow * 0.95))}"/>`;
  s += `<path d="${sm(opening.map((p) => add(mul(p, 0.74), [hw * 0.18, 12])), true, 0.5)}" fill="${mix(M.bodyL, coreT, clamp(glow))}" opacity=".9"/>`;
  s += `<path d="${sm(opening.map((p) => add(mul(p, 0.55), [-hw * 0.12, -10])), true, 0.5)}" fill="${mix(core, tongue, 0.35)}" opacity="${f1(0.85 * glow * pulse * 100) / 100}"/>`;
  // flame tongue, flickers
  const fh = (68 + 14 * Math.sin(t * 5.1) + 8 * Math.sin(t * 8.3)) * (1 + fireK * 0.5), fw = 24 * ro, lean = 8 * Math.sin(t * 1.9) + 3 * Math.sin(t * 6);
  s += `<path d="M${-fw},62 Q${-fw * 0.9},${62 - fh * 0.4} ${f1(lean)},${f1(62 - fh)} Q${fw * 0.9},${62 - fh * 0.4} ${fw},62 Q0,${f1(76)} ${-fw},62Z" fill="${tongue}" opacity="${f1(0.92 * glow * 100) / 100}"/>`;
  if (fireK > 0.2) s += `<path d="M${-fw * 0.5},62 Q${-fw * 0.4},${62 - fh * 0.3} ${f1(lean)},${f1(62 - fh * 0.62)} Q${fw * 0.4},${62 - fh * 0.3} ${fw * 0.5},62Z" fill="${M.fireCore}"/>`;
  s += `</g>`;
  // seven bars
  for (let i = 0; i < 7; i++) {
    const u = (i - 3) * 24 + (i % 2 ? 1 : -1), hh = hw * Math.sqrt(Math.max(0.05, 1 - (u / hl) ** 2)) * (1 + 0.14 * (-u / hl)) + 7, th = 10 + 4 * hash(60 + i), bow = 10 + 3 * hash(70 + i);
    const brk = clamp(((o.burn ?? 0) - (0.5 + 0.045 * i)) / 0.22), fade = (o.burn ?? 0) > 0.9 && i % 2 === 0 ? 1 - sstep(0.9, 1, o.burn) : 1;
    const bar = (x0, x1, dx, dy, rot) => { const ctl = (x0 + x1) / 2; return `<g transform="translate(${f1(dx)},${f1(dy)}) rotate(${f1(rot)} ${f1(ctl)} ${f1(u)})" opacity="${f1(fade * 100) / 100}"><path d="M${f1(x0)},${f1(u - bow * 0.3)} Q${f1(ctl)},${f1(u + bow)} ${f1(x1)},${f1(u - bow * 0.3)}" fill="none" stroke="${M.ribsL}" stroke-width="${f1(th + 4)}" stroke-linecap="round"/><path d="M${f1(x0)},${f1(u - bow * 0.3)} Q${f1(ctl)},${f1(u + bow)} ${f1(x1)},${f1(u - bow * 0.3)}" fill="none" stroke="${M.ribs}" stroke-width="${f1(th)}" stroke-linecap="round"/><path d="M${f1(x0 + 6)},${f1(u - bow * 0.3 + th * 0.28)} Q${f1(ctl)},${f1(u + bow + th * 0.28)} ${f1(x1 - 6)},${f1(u - bow * 0.3 + th * 0.28)}" fill="none" stroke="${M.ribsT}" stroke-width="${f1(th * 0.34)}" opacity="${f1(0.45 + 0.4 * Math.sin(t * 2.2 - i * 0.55))}"/></g>`; };
    if (brk <= 0) s += bar(-hh, hh, 0, 0, 0);
    else { const d = ease(brk) * 150, up = ease(brk) * 70; s += bar(-hh, 0, -d, -up * (i % 2 ? 1 : 0.6), -ease(brk) * 38) + bar(0, hh, d, -up * (i % 2 ? 0.6 : 1), ease(brk) * 38); }
  }
  s += `</g></g>`;
  return s;
}
// the bars' striped light on a wall or a face (screen px): seven angled stripes between the bar shadows
export function ribStripes(c = {}, st = {}, t = 0) {
  const k = st.k ?? 1, len = st.len ?? 900, ang = st.ang ?? 70, col = mix(M.chest, M.feed, clamp(st.feed ?? 0)), a = (st.alpha ?? 0.22) * (0.9 + 0.1 * Math.sin(t * 2.2));
  let s = `<g transform="translate(${f1(c.x ?? 0)},${f1(c.y ?? 0)}) rotate(${ang})" style="mix-blend-mode:screen" opacity="${f1(a * 100) / 100}">`;
  for (let i = 0; i < 7; i++) s += `<path d="M0,${f1((i - 3) * 24 * k + 8 * k)} L${len},${f1((i - 3) * 38 * k + 16 * k)} L${len},${f1((i - 3) * 38 * k + 34 * k)} L0,${f1((i - 3) * 24 * k + 20 * k)}Z" fill="${col}"/>`;
  return s + "</g>";
}

// ---- wide helpers for burn: crescents, holes, sparks, flame
function lune(c, w, rot, seed) { const h = w * 0.5, th = w * 0.22; return `M${-h},0 Q0,${-h * 0.9} ${h},0 Q0,${-h * 0.9 + th * 2.2} ${-h},0Z`; }
function burnParts(R, st, t, b, body) {
  let s = "";
  // crescents: 18 flat lunes detach from the wing + body contour, move up and right, fade at the end
  for (let i = 0; i < 18; i++) {
    const s0 = 0.4 + 0.32 * hash(i * 3.3 + 5), u = clamp((b - s0) / (1 - s0)); if (u <= 0) continue;
    const src = body.edge[Math.floor(hash(i * 1.9 + 2) * body.edge.length)], w = 20 + 85 * hash(i * 2.7), e = ease(u), dir = nrm([0.55 + 0.4 * hash(i + 9), -(0.7 + 0.4 * hash(i + 4))]);
    const p = add(src, mul(dir, e * (45 + 135 * hash(i * 4.1)))), a = 1 - sstep(0.75, 1, u) * 0.9;
    s += `<g transform="translate(${P2(p)}) rotate(${f1(hash(i) * 360 + e * 90)})" opacity="${f1(a * 100) / 100}"><path d="${lune(0, w, 0, i)}" fill="${i % 2 ? M.smoke : M.smokeT}" stroke="${M.smokeL}" stroke-width="2"/></g>`;
  }
  // sparks out of the chest
  const cc = R.cc, cols = [M.spark, M.spark2, M.spark3, M.spark4, M.fireHot];
  for (let i = 0; i < 150; i++) {
    const s0 = 0.3 + 0.42 * hash(i * 2.3 + 1), u = clamp((b - s0) / (1 - s0)); if (u <= 0) continue;
    const e = ease(u, "out"), ang = (-90 + (hash(i * 5.1 + 3) - 0.5) * 220) * Math.PI / 180, d = (60 + 380 * hash(i * 3.7 + 6)) * e, sw = Math.sin(e * 5 + i) * 24 * e;
    const x = cc[0] + Math.cos(ang) * d + sw, y = cc[1] + Math.sin(ang) * d * 0.9 - 40 * e, L = (hash(i * 7.9) < 0.7 ? 3 + 4 * hash(i * 6.3) : 8 + 8 * hash(i * 6.3)), a = Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 0.6;
    s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(L / 2)}" ry="${f1(L * 0.28)}" transform="rotate(${f1(ang * 57.3 + 90)} ${f1(x)} ${f1(y)})" fill="${cols[i % 5]}" opacity="${f1(a * 100) / 100}"/>`;
  }
  return s;
}

// ==================================================================== ADZE
export function adze(c = {}, st = {}, t = 0) {
  const R = rig(st, t), P = R.P, U = R.U, pl = place(c, st), k = pl.k, b = clamp(st.burn ?? 0), feed = clamp(st.feed ?? 0), mouthIn = st.mouth ?? P.mouth ?? 0, light = st.light ?? "TRUE";
  const lamp = light === "LAMP" || light === "FIRE" || light === "TORCH", side = (st.lightSide ?? -1), rimC = lamp ? M.rimAmber : M.bodyRim;
  const mouth = clamp(Math.max(mouthIn, b > 0 ? 1 : 0)), smile = clamp(st.smile ?? 0);
  // ceiling: squash the upper body under ceilingY
  let hunch = 1;
  if (st.ceilingY != null) { const topM = (P.T.ty + 128 * P.T.s) , want = (st.ceilingY - c.y) / k + pl.oy; if (topM < want) hunch = clamp((pl.oy - want) / (pl.oy - topM)); }
  if (hunch < 1) { R.T = { ...R.T }; const fy = 906, sq = (p) => [p[0], fy + (p[1] - fy) * hunch]; const tf0 = R.tf; R.tf = (p) => sq(tf0(p)); R.hc = sq(R.hc); R.cc = sq(R.cc); R.zc = sq(R.zc); R.shF = sq(R.shF); R.shN = sq(R.shN); R.ceil = (st.ceilingY - c.y) / k + pl.oy + 4; }
  // body points
  const wob = (p, i) => [p[0] + 2.4 * Math.sin(t * 0.9 * TAU / 2 + i * 1.7) + 1.1 * Math.sin(t * 1.9 + i * 0.9), p[1] + 1.8 * Math.sin(t * 1.1 + i * 2.1)];
  const bodyPts = BODY.map((p, i) => { const q = R.tf(p), w = R.bw(p); return wob(add(q, mul(R.hd, w)), i); });
  const lagSt = st.trail ? st.trail(0.16) : (st.unfold != null ? { ...st, unfold: Math.max(0, st.unfold - 0.16 / 4) } : null);
  const RL = lagSt ? rig(lagSt, t - 0.16) : null;
  const burnE = b;
  let g = `<g transform="${pl.str}">`;
  const parts = { far: "", body: "", near: "" };
  let s = "";
  // ---------- body smoke: sweeps, tails, outline
  const sweeps = st.sweeps ?? 3;
  for (let q = 0; q < sweeps; q++) {
    const off = 34 + q * 38, pts = [[690, 330], [716, 440], [722, 560], [708, 680], [726, 790], [748, 900]].map((p, i) => [R.tf(p)[0] + off * (0.45 + 0.2 * i / 5) + (16 + 8 * i) * Math.sin(t * 0.7 + i * 1.5 + q * 1.1), R.tf(p)[1] + 3 * Math.sin(t + i)]);
    s += `<path d="${LK.taper(spline(pts, 14), 54 - q * 12, 6, 14, q + 4)}" fill="${q % 2 ? M.bodyT : M.body}" stroke="${M.bodyL}" stroke-width="2.5" opacity="${0.92 - q * 0.08}"/>`;
  }
  const tAnch = [[470, 690], [534, 706], [600, 676]].map((p) => R.tf(p));
  P.tails.forEach((e, i) => {
    const a = tAnch[i], wd = 74 - i * 6, pts = Array.from({ length: 12 }, (_, j) => { const u = j / 11, base = lp2(a, e, u); return [base[0] + 22 * u * Math.sin(u * 5.2 + i * 1.8 + t * 0.85) * (1 - 0.3 * u), base[1] + 6 * Math.sin(t * 1.1 + i + u * 4) * u]; });
    s += `<path d="${LK.taper(pts, wd, 5, 0, i * 5 + 1)}" fill="${i === 1 ? M.bodyT : M.body}" stroke="${M.bodyL}" stroke-width="3" stroke-linejoin="round"/>`;
    s += `<path d="${curl(pts[11], 22 + 6 * i, 0.4 + i * 1.3, i % 2 ? 1 : -1, 12, 30 + i, t)}" fill="${M.body}" stroke="${M.bodyL}" stroke-width="2"/>`;
  });
  // the body (smoke) painted: shade base, lit shape, tone patches, chest-lit patch, broken rim ribbons, ink
  const bid = nid(), gl = (st.glow ?? 1) * U.glowK;
  s += LK.paint(bodyPts, { id: bid, fill: M.body, shade: M.bodyT, rim: null, side: -side, off: 6, cols: [M.bodyT, M.head, M.body], np: 4, pa: 0.45, seed: 7, ink: 0, ten: 0.5,
    extra: `<ellipse cx="${f1(R.cc[0])}" cy="${f1(R.cc[1])}" rx="140" ry="110" fill="${mix(M.body, mix(M.chestT, M.feedT, feed), 0.28)}" opacity="${f1(0.4 * gl * 100) / 100}"/>` });
  const bd = sm(bodyPts, true, 0.5);
  s += ink(bd, 3, 5, M.bodyL, 0.25);
  // rim ribbons on the edges that face the light
  {
    const N = bodyPts.length, Lv = nrm([side * 0.7, -0.5]); let area = 0; for (let i = 0; i < N; i++) { const a = bodyPts[i], q = bodyPts[(i + 1) % N]; area += a[0] * q[1] - q[0] * a[1]; }
    const sg = area > 0 ? 1 : -1; let run = [];
    const flush = () => { if (run.length > 2) s += `<g clip-path="url(#${bid})"><path d="${sm(run, false, 0.5)}" fill="none" stroke="${rimC}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${f1(26 + hash(run.length) * 28)} ${f1(7 + hash(run.length + 4) * 10)} ${f1(14 + hash(run.length + 2) * 18)} 8" opacity=".9"/></g>`; run = []; };
    for (let i = 0; i < N; i++) { const a = bodyPts[(i + N - 1) % N], q = bodyPts[(i + 1) % N], tg = nrm(sub(q, a)), nv = [tg[1] * sg, -tg[0] * sg], face = nv[0] * Lv[0] + nv[1] * Lv[1]; if (face > 0.3) run.push(bodyPts[i]); else flush(); }
    flush();
  }
  // wings: far case + narrower overlay, split by the pose
  const wsp = P.split, tfw = (p) => R.tf(p);
  const w1 = wingDraw(P, tfw, [312, 200], -wsp * 14 + 1.6 * Math.sin(t * 0.8), { outer: W1o, inner: W1i }, t, 21, "w1");
  const w2 = wingDraw(P, tfw, [360, 190], wsp * 10 + 1.2 * Math.sin(t * 0.9 + 1), { outer: W2o, inner: W2i, rows: [0.3, 0.55], per: 9, scallops: 6, fill: mix(M.wingCase, M.wingCaseT, 0.2) }, t, 43, "w2");
  s += w1.svg + w2.svg;
  // fraying edge: smoke curls off the torn wedges
  const torn = w1.tornEdge.concat(w1.outer.slice(8));
  for (let i = 0; i < 9; i++) { const p = torn[Math.floor(hash(i * 2.1 + 3) * torn.length)]; s += `<path d="${curl(p, 16 + 18 * hash(i + 7), -0.6 + hash(i) * 3, hash(i * 3) > 0.5 ? 1 : -1, 8 + 5 * hash(i * 5), 50 + i, t)}" fill="${i % 2 ? M.bodyT : M.body}" stroke="${M.bodyL}" stroke-width="2"/>`; }
  // seeded smoke curls round the lower body
  for (let i = 0; i < 6; i++) { const p = add(R.tf([430 + 260 * hash(i * 1.7 + 8), 640 + 220 * hash(i * 2.9 + 3)]), [0, 0]); s += `<path d="${curl(p, 20 + 20 * hash(i + 11), hash(i * 2) * 6, i % 2 ? 1 : -1, 14, 70 + i, t)}" fill="${M.bodyT}" stroke="${M.bodyL}" stroke-width="2" opacity=".9"/>`; }
  parts.body = s;
  // ---------- arms
  const arm = (nm, sh, el, wr, hd, seed, front) => {
    const lm = limbShape(sh, el, wr, t, seed), hand = drawHand(wr, hd.ang, hd.mode, { ...hd, target: st.target, drag: st.drag ?? [0, 60], floor: R.floor, sway: 0.1 + 0.1 * (b > 0 ? 1 : 0) }, t, seed * 3, RL ? { wr: RL.P[nm].wr, ang: RL.P[nm].ang, mode: RL.P[nm].mode } : null, rimC);
    const id = nid(); let o = "";
    o += LK.paint(lm.out, { id, fill: M.arm, shade: M.armT, rim: rimC, rimW: 3.2, side: -side, off: 5, cols: [M.armT, M.head], np: 3, pa: 0.4, seed: seed, ink: 0, ten: 0.5 });
    o += ink(sm(lm.out, true, 0.5), 3, seed, M.armL, 0.2);
    o += drawVeins(lm, seed, t, feed, b * 0.3, st.wave ?? (st.pose === "reach" ? (0.5 + 0.5 * Math.sin(t * 1.4)) : 0));
    o += hand.svg;
    // log
    const scr = (p) => pl.tf(p), owner = "adze." + nm;
    logArm({ owner, shoulder: scr(sh), elbow: scr(el), wrist: scr(wr), k: 1, headH: 114 * R.hs * k, headW: 118 * R.hs * k, handLen: 190 * k, sleeveW: 50 * k, cuff: scr(wr), glove: scr(wr), midX: scr(R.cc)[0], side: true, holding: false, fore: 1, edge: false });
    logHand({ owner, wrist: scr(wr), tip: scr(hand.tip), grip: scr(hand.grip), pose: hd.mode, k: 1, arm: true, headH: 114 * R.hs * k });
    return { svg: o, tip: hand.tip, grip: hand.grip, cen: lm.cen };
  };
  const farA = arm("far", R.shF, P.far.el, P.far.wr, P.far, 11), nearA = arm("near", R.shN, P.near.el, P.near.wr, P.near, 12);
  parts.far = farA.svg; parts.near = nearA.svg;
  // ---------- chest, head
  const chOpts = { ribs: U.ribs, glowK: U.glowK, scale: 1 + 0.25 * sstep(0.1, 0.5, b) - 0.85 * sstep(0.7, 1, b), fire: sstep(0.1, 0.45, b), alpha: 1 - sstep(0.85, 1, b) * 0.8, burn: b };
  const chest = chestDraw(R, st, t, chOpts);
  const hd = headDraw(R, st, t, mouth, smile, b);
  // ---------- assemble (front to back reversed: smoke, wings, far arm, chest, head, near arm)
  const maskId = nid();
  let defs = "";
  if (b > 0.3) {   // holes cut into the body: curled openings that grow with the burn
    let holes = "";
    for (let i = 0; i < 22; i++) {
      const s0 = 0.38 + 0.4 * hash(i * 3.1 + 1), u = ease((b - s0) / 0.3); if (u <= 0) continue;
      const near = hash(i * 7.7) < 0.55 ? R.cc : R.tf([620, 330]), cpt = add(near, [(hash(i * 2.3) - 0.5) * 420, (hash(i * 4.7) - 0.5) * 380]), r = (24 + 70 * hash(i * 5.9)) * u * (1 + (b > 0.9 ? 0.6 : 0));
      holes += `<path d="${sm(ellPts(cpt, r, r * (0.7 + 0.5 * hash(i)), hash(i) * 180, 10).map((p, j) => add(p, [(hash(i * 9 + j) - 0.5) * r * 0.5, (hash(i * 7 + j) - 0.5) * r * 0.5])), true, 0.5)}" fill="#000"/>`;
    }
    defs = `<mask id="${maskId}" maskUnits="userSpaceOnUse" x="-300" y="-300" width="1800" height="1800"><rect x="-300" y="-300" width="1800" height="1800" fill="#fff"/>${holes}</mask>`;
  }
  const mk2 = (inner, a = 1) => (b > 0.3 ? `<g mask="url(#${maskId})" opacity="${f1(a * 100) / 100}">${inner}</g>` : inner);
  const bodyA = Math.max(0, U.body) * (1 - sstep(0.88, 1, b) * 0.55);
  g += defs + `<g opacity="${f1(bodyA * 100) / 100}" transform="translate(${P2(add([405, 884], mul([0, 0], 1)))}) scale(${f1(U.gscale * 1000) / 1000}) translate(-405,-884)">`;
  g += mk2(parts.body + parts.far, 1);
  g += chest + hd.svg + mk2(parts.near);
  // flame into the mouth, dust, burn pieces
  if (b > 0 && b < 0.95) {
    const m0 = hd.mouthApex, fh = (40 + 130 * sstep(0.0, 0.35, b)) * (1 - sstep(0.8, 0.95, b)), fx = m0[0] + 6, fy = m0[1] + 20, w = 34 + 12 * Math.sin(t * 7);
    const fl = (sc, col) => `<path d="M${f1(fx - w * sc)},${f1(fy + 20)} Q${f1(fx - w * sc * 0.8)},${f1(fy - fh * sc * 0.4)} ${f1(fx + 6 * Math.sin(t * 9))},${f1(fy - fh * sc)} Q${f1(fx + w * sc * 0.9)},${f1(fy - fh * sc * 0.3)} ${f1(fx + w * sc)},${f1(fy + 20)}Z" fill="${col}"/>`;
    g += fl(1, M.fire) + fl(0.66, M.fireHot) + fl(0.32, M.fireCore) + LK.lightBlobs(fx, fy - fh * 0.3, [150, 100], M.firePool, [0.12, 0.16], 9, 1);
  }
  if (b > 0.3) g += burnParts(R, st, t, b, { edge: w1.outer.concat(bodyPts.filter((_, i) => i % 2 === 0)) });
  const nd = st.dust ?? 36;
  for (let i = 0; i < nd; i++) {
    const ph = hash(i * 1.7 + 2), u = ((t * 0.32 + ph) % 1 + 1) % 1, bp = R.tf(lp2([420, 150], [680, 330], hash(i * 2.9 + 4))), x = bp[0] + 18 * Math.sin(u * 6 + i), y = bp[1] - 150 * u, a = Math.sin(Math.PI * u) * 0.9;
    g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.2 + 1.8 * hash(i * 3.3 + 6))}" fill="${hash(i + 3) > 0.5 ? M.spark3 : M.glow}" opacity="${f1(a * (1 - b) * 100) / 100}"/>`;
  }
  g += `</g>`;
  // unfold stage 1: a 12 px spark swells into a 70 px fly with a 90 px smoke curl (Sol keys 0 s / 0.65 s), the fly fades into the chest
  if (U.fly > 0.01) {
    const fp = [405, 884];
    g += `<g opacity="${f1(U.fly * 100) / 100}">` + `<path d="${curl([fp[0] + 10, fp[1] - 20], 45 * U.curl + 1, 3.6, 1, 16 * U.curl + 1, 80, t)}" fill="${M.body}" stroke="${M.bodyL}" stroke-width="2" opacity="${f1(U.curl)}"/>` + fly({ x: fp[0], y: fp[1] }, { size: Math.max(6, U.fsize), face: "watch", wing: 1, halo: 1.3, phase: 0.2 }, t) + `</g>`;
  }
  g += `</g>`;
  return g;
}

// screen points of the pieces (for sets, captions, contact checks)
export function measure(c = {}, st = {}, t = 0) {
  const R = rig(st, t), pl = place(c, st), P = R.P;
  return { head: pl.tf(R.hc), mouth: pl.tf(R.zc), chest: pl.tf(R.cc), hump: pl.tf(R.tf([464, 128])), farHand: pl.tf(P.far.wr), nearHand: pl.tf(P.near.wr), farShoulder: pl.tf(R.shF), nearShoulder: pl.tf(R.shN), tails: P.tails.map(pl.tf), k: pl.k };
}

// ==================================================================== BUST (face studies) and HAND study
export function bust(c = {}, st = {}, t = 0) {
  const m = clamp(st.mouth ?? 0), k = st.k ?? 1.25, smile = clamp(st.smile ?? 0), feed = clamp(st.feed ?? 0);
  const R = { hc: [0, -20], ha: 0, hs: 1, yaw: 1, zc: [0, 190], cc: [0, 130], cr: 0, U: { eyes: 1 } };
  let s = `<g transform="translate(${f1(c.x)},${f1(c.y)}) scale(${k})">`;
  // wing cases behind, symmetric, dotted
  for (const sd of [-1, 1]) {
    const id = nid(), pts = [[sd * 38, -10], [sd * 78, 4], [sd * 112, 52], [sd * 128, 130], [sd * 118, 210], [sd * 82, 226], [sd * 52, 170], [sd * 40, 60]], d = sm(pts, true, 0.45);
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.wingCase}"/><g clip-path="url(#${id})">${LK.patches([Math.min(0, sd * 130), -10, Math.max(0, sd * 130), 230], [M.wingCaseT, M.head], 5 + sd, 3, 0.35)}`;
    for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) s += `<circle cx="${f1(sd * (50 + r * 24 + (i % 2) * 5))}" cy="${f1(24 + i * 26 + r * 6)}" r="${f1(1.8 + 2 * hash(r * 9 + i + sd))}" fill="${M.ochre}"/>`;
    s += `</g><path d="${d}" fill="none" stroke="${M.wingCaseL}" stroke-width="3"/>`;
  }
  // shoulders / torso
  const tpts = [[-70, 28], [-40, -4], [40, -4], [70, 28], [78, 110], [56, 240], [-56, 240], [-78, 110]];
  s += LK.paint(tpts, { id: nid(), fill: M.body, shade: M.bodyT, rim: M.bodyRim, rimW: 3, side: 1, off: 4, cols: [M.bodyT, M.head], seed: 3, ink: 0 }) + ink(sm(tpts), 3, 2, M.bodyL);
  // chest light + upper ribs
  const rr = { cc: [0, 150], cr: 0 };
  s += chestDraw(rr, { feed, glow: 1 }, t, { ribs: 1, glowK: 1 }).replace(/translate\(0,150\) rotate\(0\) scale\(1\)/, "translate(0,150) rotate(0) scale(0.78,0.7)");
  s += headDraw({ ...R, hc: [0, -30] }, { feed }, t, m, smile, 0).svg;
  return s + `</g>`;
}
export function hand(c = {}, st = {}, t = 0) {
  const k = st.k ?? 2, wr = [0, 0], from = st.from ?? [-260, -40], ang = st.ang ?? -90, mode = st.mode ?? "open";
  const lm = limbShape(from, lp2(from, wr, 0.5), wr, t, 3), rimC = M.bodyRim;
  const hd = drawHand(wr, ang, mode, { spread: st.spread ?? 1.1, thumb: st.thumb ?? 1, sway: 0.1, drag: st.drag ?? [0, 0], floor: st.floor }, t, 17, null, rimC);
  let s = `<g transform="translate(${f1(c.x)},${f1(c.y)}) scale(${k})">`;
  s += LK.paint(lm.out, { id: nid(), fill: M.arm, shade: M.armT, rim: rimC, rimW: 3, side: 1, off: 4, cols: [M.armT], seed: 6, ink: 0 }) + ink(sm(lm.out), 3, 8, M.armL) + drawVeins(lm, 11, t, 0, 0, st.wave ?? 0.5 + 0.5 * Math.sin(t * 1.3)) + hd.svg;
  return s + `</g>`;
}

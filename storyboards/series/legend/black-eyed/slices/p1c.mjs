// Black-Eyed Children, slice p1c: shots 7-9 (15.60-24.70 s). Spec SHOT-SPEC-P1.md. Own file only.
//   7  window: Sam talks to the girl, June's hand claps over his mouth (sib clapMouth)
//   8  phone wall: June shakes a dead receiver, Sam held tight (sib holdTight + a local far arm for the receiver)
//   9  door / window shake, both heads whip, 8 f whip pan to the back door handle
import * as K from "../kit.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { sib, drawSib, SIB, KS } from "../../../../../tools/svg2d/lib/folklore/stock/siblings.mjs";
const { BW, LB, BP, BE } = K;
const lerp = (a, b, u) => a + (b - a) * u, cl = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u)), sm = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const wrap = (y) => ((((y % 360) + 540) % 360) - 180);
const R = (n) => Math.round(n);
const FR = 1 / 30;
const ACT = new Map();
const actors = (dir) => { const k = "a" + dir; if (!ACT.has(k)) ACT.set(k, { J: actor(K.june("lamp"), { dir }), S: actor(K.sam("lamp"), { dir }) }); return ACT.get(k); };
const view = (o) => ({ pitch: 0, cut: [], cx: 540, cy: 960, ...o });
// the pair as ONE drawn thing: June from her K.put frame, Sam where the move puts him
function pair(v, name, t, o, qJ, extra = {}) {
  const dir = qJ.yaw >= 0 ? 1 : -1, { J, S } = actors(dir);
  const s = sib(name, J, S, t, { ...o, dir, yaw: Math.abs(o.yaw ?? qJ.yaw) });
  if (extra.fix) extra.fix(s);
  const at = { x: qJ.x - s.pts.oxJ * qJ.k, y: qJ.y, k: qJ.k, ...(extra.at ?? {}) };
  return { s, at, svg: drawSib(K.june("lamp"), K.sam("lamp"), s, at), px: (p) => [at.x + p[0] * at.k, at.y - p[1] * at.k], dir };
}
const head = (P, s) => { const f = s.frames; return { J: P.px(f.J.headC), S: P.px(f.S.headC) }; };
const box = (c, r) => [R(c[0] - r), R(c[1] - r), R(c[0] + r), R(c[1] + r)];

// ------------------------------------------------------------------ shot 7
function draw7(t, x) {
  LB.mood("lamp"); x.cap(420);
  const c = x.TIM.cues, u = t - x.t0;
  const v = view({ C: [72, 164, 110], yaw: 240, F: lerp(1290, 1340, sm((t - 15.6) / (18.3 - 15.6))), cx: lerp(450, 400, sm((t - 15.6) / 3.2)) - 110 * sm((t - 18.3) / 0.6), cy: 1080 });
  const qJ0 = K.put(v, "june", [42, 60], 180), qJ = { ...qJ0, x: qJ0.x + 60 }, qG = K.put(v, "girl", [-70, -21], 40);
  // the move's own clock: June's hand lies ON his mouth at cue.clap_mouth (5 f after `at`)
  const at = c.clap_mouth[0] - 5 * FR - x.t0;
  const P = pair(v, "clapMouth", t - x.t0, { at, hold: 3, talk: true, yaw: Math.abs(qJ.yaw) }, qJ, { at: { cape: { t, hold: "L" } }, fix: (s) => { if (s.S.pose.expr?.state === "talk") s.S.pose = { ...s.S.pose, expr: { state: "talk", talk: x.talk("L06", t) } }; } });   // Sam's mouth moves only on x.talk
  const hd = head(P, P.s), kJ = P.at.k;
  // the girl: dead still, tilt 14 deg at 18.55
  const gs = BE.tiltPair(t - 18.55, { who: "girl", yaw: qG.yaw });
  const GD = BE.drawBek("girl", gs.st, { ...qG, yaw: gs.yaw ?? qG.yaw });
  // fog on the glass: a patch that grows on every word
  const n = x.LINE.L06.words.length; let g = 0; for (let i = 0; i < n; i++) g += sm((t - x.word("L06", i)) / 0.25);
  const fog = { x: 55, h: 100, r: lerp(5, 9, cl(g / n)), a: 0.7 };
  // June's one puff at 16.6
  const mJ = P.px(P.s.frames.J.mouth);
  const br = BP.breath(mJ, 180, kJ, t, { start: R(16.6 * 30), count: 1, owner: "june" });
  x.face(hd.J[0], hd.J[1], kJ * 0.55); x.face(hd.S[0], hd.S[1], kJ * KS * 0.55); x.face(qG.x, qG.y - 4.4 * qG.k, qG.k * 0.55);
  return K.frame(v, t, {
    hall: { max: 0.3 }, win: { fog }, door: { open: 0, chain: "on", bolt: 1 }, heads: [box(hd.J, kJ * 0.8), box(hd.S, kJ * 0.7), box([qG.x, qG.y - 4.4 * qG.k], qG.k)],
    porch: GD.svg, inside: [{ svg: P.svg, foot: [P.at.x, P.at.y] }], breath: br,
  });
}

// ------------------------------------------------------------------ shot 8: a far arm to the ear / the receiver (local helper: the lib has no hold-tight + phone move)
function elbow2(L1, L2, w, side) {
  const l = Math.hypot(w[0], w[1]) || 1e-6, D = cl(l, Math.abs(L1 - L2) + 1e-3, 0.995 * (L1 + L2)), u = [w[0] / l, w[1] / l], a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  return { e: [u[0] * a - u[1] * h * side, u[1] * a + u[0] * h * side], w: [u[0] * D, u[1] * D] };
}
function armTo(f, S, tgt, side, touch) {
  const sh = f.sh(S), r = [(tgt[0] - sh[0]) / f.sc, (tgt[1] - sh[1]) / f.sc], palm = 0.5 * f.P.hand; let w = r;
  for (let i = 0; i < 4; i++) { const { e, w: wc } = elbow2(f.P.ua, f.P.fa, w, side), d = [wc[0] - e[0], wc[1] - e[1]], l = Math.hypot(d[0], d[1]) || 1; w = [r[0] - d[0] / l * palm, r[1] - d[1] / l * palm]; }
  const { e, w: wc } = elbow2(f.P.ua, f.P.fa, w, side), s3 = S === "L" ? f.T.sL : f.T.sR, at3 = (q) => [s3[0] + f.c * q[0], s3[1] + q[1], s3[2] + f.s * q[0]];
  return { at: at3(wc), elbow: at3(e), pose: "hold", ...(touch ? { touch } : {}) };
}
function draw8(t, x) {
  LB.mood("lamp"); x.cap(420);
  const u = t - x.t0, w3 = x.word("L07", 3), wd = x.word("L07", 6);
  const v = view({ C: [215, 110, 124], yaw: 131, F: lerp(1500, 1640, sm(u / 2.6)) });
  const qJ = K.put(v, "june", [112, 200], 180, 0, -62);
  const dir = qJ.yaw >= 0 ? 1 : -1, far = dir > 0 ? "L" : "R";   // holdTight: near = pl.dx < 0 ? R : L, pl.dx = -.5 dir
  const farS = (-0.5 * dir < 0 ? "R" : "L") === "L" ? "R" : "L";
  const swing = (a, b, ph) => (t < a || t > b ? 0 : Math.sin(ph * Math.PI * 2));
  // receiver script: at the ear, off at w3 (10 f), two shakes (8 f each, 20 deg), back to the ear (12 f)
  const off = sm((t - w3) / (10 * FR)) * (1 - sm((t - (w3 + 10 * FR + 16 * FR + 6 * FR)) / (12 * FR)));
  const shk = t >= w3 + 10 * FR && t <= w3 + 26 * FR ? Math.sin(((t - w3 - 10 * FR) / (8 * FR)) * Math.PI * 2) * 20 * (1 - 0 * (t)) : 0;
  const hdJ = { };
  let rec = null;
  const P = pair(v, "holdTight", u + 0, { yaw: Math.abs(qJ.yaw), hold: 10, heads: (tt) => ({ j: null, s: lerp(-30, -78, sm((tt + x.t0 - w3) / 0.4)) }) }, qJ, {
    at: { cape: { t, hold: "L" } },
    fix: (s) => {
      const f = s.frames.J, fx = dir > 0 ? 1 : -1, ear = f.head(-0.72, -0.1), out = [ear[0] + fx * 0.75, ear[1] - 0.55 + 0.08 * Math.abs(shk) / 20];
      const tg = [lerp(ear[0], out[0], off), lerp(ear[1], out[1], off)];
      s.J.pose = { ...s.J.pose, hands: { ...s.J.pose.hands, [far]: armTo(f, far, tg, 1, "june") } };
      rec = { tg, ang: 12 * (1 - off) + shk };
      // June: hope (a small smile) -> wide at "line" -> fear at "dead"; Sam's face turns up to her at "line", stays whole
      s.J.pose = { ...s.J.pose, expr: t < w3 ? "smile" : t < wd ? "wide" : { state: "tearful" } };
      s.S.pose = { ...s.S.pose, head: { ...s.S.pose.head, nod: lerp(s.S.pose.head.nod ?? 0, -8, sm((t - w3) / 0.4)) } };
    },
  });
  const hd = head(P, P.s), kJ = P.at.k, g = P.px(rec.tg);
  const cam = BW.camera(v), ph = BP.phone(BP.phoneView(cam), t, { receiver: { hand: g, ang: rec.ang } });
  const mJ = P.px(P.s.frames.J.mouth), br = BP.breath(mJ, 180, kJ, t, { start: 0, owner: "june" }), mS = P.px(P.s.frames.S.mouth);
  const brS = BP.breath(mS, 200, kJ * KS, t, { start: 23, owner: "sam" });
  x.face(hd.J[0], hd.J[1], kJ * 0.55); x.face(hd.S[0], hd.S[1], kJ * KS * 0.55);
  return K.frame(v, t, { hall: { max: 0.3 }, door: { open: 0, chain: "on", bolt: 1 }, heads: [box(hd.J, kJ * 0.8), box(hd.S, kJ * 0.7)], afterDoor: ph, inside: [{ svg: P.svg, foot: [P.at.x, P.at.y] }], breath: br + brS, front: BP.handset(g[0], g[1], Math.hypot(...BP.phoneView(cam).ex), rec.ang, { cordTo: BP.phone.LAST.socket }) });
}

// ------------------------------------------------------------------ shot 9
function draw9(t, x) {
  LB.mood("lamp"); x.cap(420);
  const c = x.TIM.cues, A = { C: [330, 104, 128], yaw: 180 }, B = { C: [430, 120, 120], yaw: 328 };
  const pushA = lerp(1600, 1700, sm((t - 21.7) / (23.55 - 21.7))), wp = sm((t - 23.55) / 0.27);
  const va = view({ ...A, F: pushA }), vb = view({ ...B, F: lerp(2600, 2900, sm((t - 23.82) / (24.7 - 23.82))) });
  const v = t < 23.55 ? va : t >= 23.82 ? vb : BW.lerpView(view({ ...A, F: 1700 }), view({ ...B, F: 2600 }), wp);
  const kn = (a, b) => (t >= a && t <= b ? 1 : 0);
  const kb = t < 23.9 ? 0 : t < 24.3 ? sm((t - 23.9) / 0.4) : t < 24.45 ? 1 : 1 - sm((t - 24.45) / 0.2);
  const o = { hall: { max: 0.3, lamps: [1, 1, t >= 23.2 ? 0.5 : 1], knob: kb }, door: { open: 0, chain: "on", bolt: 1, shake: kn(21.8, 22.2) }, win: { shake: kn(22.45, 22.9) } };
  if (t >= 23.82) return K.frame(v, t, o);        // b: nobody in the frame, the brass handle alone
  const q = K.put(va, "june", [205, 118], 180);
  const s0 = 21.86, ts = [21.86, 22.52, 23.35];
  const hw = (T0, to, from, d) => (t >= T0 ? lerp(from, to, sm((t - T0) / d)) : null);
  // head yaws as SCREEN yaw: door (left), window (right), then round to us (June -26, Sam +26, 3 f later)
  const jt = (lag) => { let r = null; const d = 6 * FR; if (t >= ts[0] + lag) r = lerp(180, 270, sm((t - ts[0] - lag) / d)); if (t >= ts[1] + lag) r = lerp(270, 90, sm((t - ts[1] - lag) / d)); return r; };
  const heads = (tt) => {
    const T = tt + x.t0; if (T < ts[0]) return null;
    let j = jt(0), s = jt(3 * FR);
    if (T >= ts[2]) { j = lerp(90, -26, sm((T - ts[2]) / 0.2)); s = lerp(90, 26, sm((T - ts[2] - 3 * FR) / 0.2)); }
    return { j, s };
  };
  // June's near arm lies round Sam's shoulders, elbow LOW, hand on his far upper arm (the move's own arm goes to his back and its elbow rides up to head height)
  const round = (s) => {
    const f = s.frames.J, fS = s.frames.S, near = "R", jn = f.sh(near), c = ["L", "R"].map((q) => fS.sh(q)), sh = Math.abs(c[0][0] - jn[0]) > Math.abs(c[1][0] - jn[0]) ? c[0] : c[1];
    const tgt = [sh[0] + (sh[0] > jn[0] ? -1 : 1) * 0.1 * fS.sc, sh[1] - 0.3 * fS.sc];
    const two = [1, -1].map((sd) => armTo(f, near, tgt, sd, "sam")), mine = two[0].elbow[1] <= two[1].elbow[1] ? two[0] : two[1], cur = s.J.pose.hands[near], u = 1;   // already round him when the shot opens (no ramp: the move's own ramp swings the elbow up past his head)
    const mix = (a, b) => a.map((e, i) => lerp(e, b[i], u));
    s.J.pose = { ...s.J.pose, hands: { ...s.J.pose.hands, [near]: { ...cur, ...mine, at: mix(cur.at, mine.at), elbow: mix(cur.elbow, mine.elbow) } } };
  };
  const P = pair(va, "holdTight", t - x.t0 + 0.7 * 0, { yaw: 180, hold: 5, heads }, q, { at: { cape: { t, hold: "L" } }, fix: round });
  const hd = head(P, P.s), kJ = P.at.k;
  if (t < 23.82) { x.face(hd.J[0], hd.J[1], kJ * 0.55); x.face(hd.S[0], hd.S[1], kJ * KS * 0.55); }
  const mJ = P.px(P.s.frames.J.mouth), mS = P.px(P.s.frames.S.mouth);
  // breath: starts AT the mouth, drawn BEHIND the pair (so it only shows once clear of the head), blown the way the face looks, small; never up over hair
  const hy = heads(t - x.t0) ?? { j: 180, s: 180 };
  const dirOf = (yaw, side) => { const a = yaw * Math.PI / 180, sx = Math.sin(a), cz = Math.cos(a), w = cz < -0.5 ? [side, -0.15] : cz > 0.5 ? [side * 0.6, 0.8] : [sx, -0.15]; return Math.atan2(w[1], w[0]) * 180 / Math.PI; };
  const br = BP.breath(mJ, dirOf(hy.j, -1), kJ, t, { start: 0, owner: "june", strength: 0.6 }) + BP.breath(mS, dirOf(hy.s, 1), kJ * KS, t, { start: 23, owner: "sam", strength: 0.6 });
  return K.frame(v, t, { ...o, heads: [box(hd.J, kJ * 0.8), box(hd.S, kJ * 0.7)], inside: [{ svg: P.svg, pre: br, foot: [P.at.x, P.at.y] }] });
}

export const shots = [{ shot: 7, draw: draw7 }, { shot: 8, draw: draw8 }, { shot: 9, draw: draw9 }];

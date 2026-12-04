// Iron Mike Malloy board, PART 1b slice 3: S19a, S19b, S19c, S20, S21 (36.52-43.56 s at 1x). Builder p1b-3, 4 Dec 2026.
// Spec: SHOT-SPEC-P1.md lines 428-502 (S19a/b/c three poisons, S20 four faces over Mike, S21 the step). Contract: BOARD-CONTRACT.md. One owner: this file.
// Local helpers (lib gaps, no lib edits): seatMike (Mike on the end stool as a barSet actor, camera = local mkCam lens 1300 aimed at his head),
// tonyArm (Tony's forearm + fist + a held prop, a screen overlay: Tony's body is out of frame), heads (a head + shoulder block for the four, S20), pushAbout.
// Captions: the P1 blocks carry no CAP line, so DIRECTOR DEFAULT y 420 (faces stay below 640), phrases from the line text.
import { barSet, mkCam } from "../../../../tools/svg2d/lib/crime-malloy-bar.mjs";
import { camFor } from "../../../../tools/svg2d/lib/crime-malloy-barcams.mjs";
import * as O from "../../../../tools/svg2d/lib/crime-malloy-out.mjs";
import * as R from "../../../../tools/svg2d/lib/crime-malloy-room.mjs";
import { drawFigure, stand, sitToStand, lieInBed, kneel, joints, handOf } from "../../../../tools/svg2d/lib/kit.mjs";
import { mikeCh } from "../../../../tools/svg2d/lib/crime-malloy-mike.mjs";
import { tonyCh, redCh, undertakerCh, fruitCh, CAST } from "../../../../tools/svg2d/lib/crime-malloy-cast.mjs";

const E = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const ramp = (t, a, b) => E((t - a) / (b - a));
const outQ = (v) => { v = Math.min(1, Math.max(0, v)); return 1 - (1 - v) * (1 - v); };
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const n = (v) => Math.round(v * 100) / 100;
const mixv = (a, b, w) => a.map((v, i) => v + (b[i] - v) * w);
const cap = (y, ph) => ({ x: 540, y, width: 940, ph });
const MA = mikeCh("A"), MAH = mikeCh("A", { hat: false }), TONY = tonyCh(), RED = redCh(), UT = undertakerCh(), FRUIT = fruitCh();
const INK = "#2A1B16", HM_MIKE = 0.47;
// "push s0->s1 about (x, y)" as a board cam: (px, py) stays where it is
const pushAbout = (z, px, py) => ({ z, cx: px - (px - 540) / z, cy: py - (py - 960) / z });
const snapZ = (c) => 1 + 0.10 * outQ(c / 0.4) + 0.03 * c;   // each cut: snap push 1.00 -> 1.10 over 0.4 s (ease-out), then creep

// ---------------------------------------------------------------- S19: Mike on the END stool behind the bar (A1 eye, lens 1300 aimed at his head)
const A1C = [1.6, 1.40, 0.45], MIKE_AT = [2.2, 0.2, 2.18];   // feet on the rung 0.2 m: the hips (1.18 hh = 0.55 m) land on the 0.76 m seat
const KA1 = mkCam(A1C, [2.17, 1.63, 2.30], 1300);
const SEAT = 1.58;
const BAR_HAND = [-0.55, 1.95, 0.8], MOUTH_HAND = [-0.2, 2.6, 0.45];   // figure space hh: glass on the bar top / at the mouth
function mikePose(t, o) {
  const p = sitToStand(10 + t, { seat: SEAT, dir: "down", t0: 0, dur: 1 }, "mike"), h = o.hand ?? 0;
  p.hands = {
    L: { at: [0.55, 1.9, 0.5], elbow: [0.8, 1.6, 0.05], pose: "relax" },
    R: { at: mixv(BAR_HAND, MOUTH_HAND, h), elbow: mixv([-0.85, 1.75, 0.3], [-0.8, 2.25, 0.15], h), pose: "grip", glass: { w: 130, h: 170, fill: o.fill ?? "#ba651f" } },
  };
  p.head = { ...(p.head || {}), nod: (p.head?.nod ?? 0) - 14 * h };
  p.expr = o.expr ?? "calm"; if (o.talk) p.talk = o.talk;
  return p;
}
function seatMike(t, pose, jit = [0, 0]) {
  let ctx = null;
  const svg = barSet(KA1, t, { light: "N", exposure: 1.06, hide: ["barprops"], actors: [{ at: MIKE_AT, draw: (c) => { ctx = c; return `<g transform="translate(${n(jit[0])} ${n(jit[1])})">${drawFigure(MA, pose, { x: c.S[0], y: c.S[1], k: HM_MIKE * c.k, yaw: 0, owner: "mikeA" })}</g>`; } }] });
  const at = { x: ctx.S[0], y: ctx.S[1], k: HM_MIKE * ctx.k, yaw: 0 }, W = handOf(MA, pose, at, "R").wrist, wr = [W.x, W.y];   return { svg, hk: at.k, wr, head: joints(MA, pose, at).Jp.head };
}
// Tony's forearm from `from` (a screen point off the frame) to the fist at G; a held prop turned by `rot` about its grip; sleeve cream, fist skin
function tonyArm(G, from, rot, prop, info, scale, opts = {}) {
  const bend = opts.bend ?? 0.25, mx = (G[0] + from[0]) / 2 + (G[1] - from[1]) * bend * 0.3, my = (G[1] + from[1]) / 2 - (G[0] - from[0]) * bend * 0.3;
  const sleeve = `M${n(from[0])},${n(from[1])} Q${n(mx)},${n(my)} ${n(G[0])},${n(G[1])}`;
  let s = `<path d="${sleeve}" stroke="${INK}" stroke-width="150" stroke-linecap="round" fill="none"/><path d="${sleeve}" stroke="${CAST.sleeveT}" stroke-width="138" stroke-linecap="round" fill="none"/>`;
  s += `<path d="${sleeve}" stroke="${CAST.sleeveTS}" stroke-width="10" stroke-linecap="round" fill="none" transform="translate(40 -6)" opacity="0.55"/>`;
  s += `<g transform="translate(${n(G[0])} ${n(G[1])}) rotate(${n(rot)}) scale(${n(scale)}) translate(${-info.grip[0]} ${-info.grip[1]})">${prop}</g>`;
  s += `<g transform="translate(${n(G[0])} ${n(G[1])}) rotate(${n(rot)})"><ellipse cx="0" cy="0" rx="74" ry="62" fill="${CAST.skin}" stroke="${INK}" stroke-width="7"/><path d="M-30,-40 Q-6,-62 24,-46" stroke="${CAST.skinS}" stroke-width="8" fill="none" stroke-linecap="round"/><ellipse cx="-8" cy="26" rx="46" ry="22" fill="${CAST.skinS}" opacity="0.5"/><path d="M-56,-4 Q0,-22 56,-4 M-52,22 Q0,6 52,24" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
  return s;
}
const dirOf = (deg) => [Math.sin(deg * Math.PI / 180), -Math.cos(deg * Math.PI / 180)];
// one bottle pours into Mike's glass: appear (t, a..b), stream (c..d), leave (d..e)
function pourOverlay(t, m, P, kindFn, info, fill) {
  const a = P.in[0], b = P.in[1], c = P.pour[0], d = P.pour[1], e = P.out;
  const app = ramp(t, a, b) * (1 - ramp(t, d, e)); if (app < 0.01) return "";
  const sc = (info.hero / info.h) * (P.k ?? 1), th = 55 + 52 * ramp(t, a, c) + 6 * Math.sin((t - c) * 9) * (t > c && t < d ? 1 : 0), dir = dirOf(th);
  const GT = [m.wr[0] - 6, m.wr[1] - 0.17 * m.hk], L = (info.h * 0.93 + info.grip[1]) * sc;   // neck tip over the glass top
  const tip = [GT[0] - 22 + (-480) * (1 - app), GT[1] - 70 + (-560) * (1 - app)], G = [tip[0] - dir[0] * L, tip[1] - dir[1] * L];
  let s = "";
  if (t > c && t < d) { const w = ramp(t, c, c + 0.08) * (1 - ramp(t, d - 0.06, d)); s += `<path d="M${n(tip[0])},${n(tip[1])} Q${n(tip[0] + 6)},${n((tip[1] + GT[1] + 30) / 2)} ${n(GT[0] + 4)},${n(GT[1] + 34)}" stroke="${INK}" stroke-width="${n(18 * w + 2)}" stroke-linecap="round" fill="none"/><path d="M${n(tip[0])},${n(tip[1])} Q${n(tip[0] + 6)},${n((tip[1] + GT[1] + 30) / 2)} ${n(GT[0] + 4)},${n(GT[1] + 34)}" stroke="${fill}" stroke-width="${n(11 * w + 1)}" stroke-linecap="round" fill="none"/>`; }
  return s + tonyArm(G, [G[0] - 620, G[1] + 160], th, kindFn({}), info, sc);
}
const FIL = { turp: "#CBD79A", horse: "#A8602E", rat: "#BFA67A" };

// Mike's hand/face script per S19 cut. h = hand to mouth 0..1
const SC = {
  a: (t) => {   // 36.52-38.02
    const h = ramp(t, 36.98, 37.12) * (1 - ramp(t, 37.30, 37.45));
    let expr = "calm", jit = [0, 0];
    if (t >= 37.05 && t < 37.35) expr = { s: "gulp", a: (t - 37.05) / 0.3 };
    else if (t >= 37.40 && t < 37.80) { expr = { s: "shiver", a: (t - 37.40) / 0.4, dx: 4 * Math.sin(t * 90), dy: 0 }; jit = [2 * Math.sin(t * 90), 0]; }
    else if (t >= 37.80) expr = "beam";
    return { h, expr, jit, fill: FIL.turp };
  },
  b: (t) => {   // 38.02-39.47
    const h = ramp(t, 38.45, 38.58) * (1 - ramp(t, 38.85, 38.95));
    let expr = "calm", talk = 0;
    if (t >= 38.55 && t < 38.88) expr = { s: "gulp", a: (t - 38.55) / 0.33 };
    else if (t >= 38.88) { expr = "beam"; if (t < 39.5 && ((t - 38.9) / 0.2) % 1 < 0.5) talk = 0.9; }
    return { h, expr, talk, jit: [0, 0], fill: FIL.horse };
  },
  c: (t) => {   // 40.15-40.75 (the A1 cut of S19c)
    const h = ramp(t, 40.15, 40.28) * (1 - ramp(t, 40.50, 40.60));
    let expr = "calm"; if (t >= 40.28 && t < 40.5) expr = { s: "gulp", a: (t - 40.28) / 0.22 }; else if (t >= 40.5) expr = "beam";
    return { h, expr, jit: [0, 0], fill: FIL.rat };
  },
};
// the sip: the head is drawn last, so the glass and the hand would vanish behind the beard; draw them again OVER the face at the wrist (glass tipped toward the mouth, mitten in front)
function sipOverlay(m, h, fill) {
  if (h < 0.05 || m.wr[1] > 1235) return "";
  const [x, y] = m.wr, sc = 1.05 * m.hk / 365, rot = 30 * h;
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(sc)}) translate(0 84)">${R.propTumbler({ level: 0.35 + 0.45 * (1 - h) })}</g>`
    + `<g transform="translate(${n(x + 6 * sc)} ${n(y + 6)}) rotate(${n(rot)})"><ellipse cx="0" cy="0" rx="${n(58 * sc)}" ry="${n(50 * sc)}" fill="#E78772" stroke="${INK}" stroke-width="6"/><path d="M${n(-40 * sc)},${n(-6 * sc)} Q0,${n(-22 * sc)} ${n(40 * sc)},${n(-6 * sc)}" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
}
function s19(t, key, P, kindFn, info) {
  const sc = SC[key](t), pose = mikePose(t, { hand: sc.h, expr: sc.expr, talk: sc.talk, fill: sc.fill }), m = seatMike(t, pose, sc.jit);
  return m.svg + sipOverlay(m, sc.h, sc.fill) + (P ? pourOverlay(t, m, P, kindFn, info, sc.fill) : "");
}

export const shots = [];
shots.push({
  id: "19a", at: 36.52, end: 38.02, cap: cap(420, "Turpentine.|Horse liniment.|Rat poison."),
  fn: (u, x) => { x.K.face(560, 1000, 190); return s19(x.t, "a", { in: [36.52, 36.62], pour: [36.62, 37.0], out: 37.2 }, R.propTurpentine, R.PROP_INFO.propTurpentine); },
  cam: (u) => pushAbout(snapZ(u), 560, 1000),
});
shots.push({
  id: "19b", at: 38.02, end: 39.47,
  fn: (u, x) => { x.K.face(560, 1000, 190); return s19(x.t, "b", { in: [38.02, 38.12], pour: [38.12, 38.45], out: 38.62 }, R.propLiniment, R.PROP_INFO.propLiniment); },
  cam: (u) => pushAbout(snapZ(u), 560, 1000),
});
// S19c: A3 at the shelf end (rat tin in Tony's hand at (420,900), the live rat at (820,860)), internal cut at 40.15 to A1 for Mike's gulp
const RT = R.PROP_INFO.propRatTin, RAT = R.PROP_INFO.propRat;
shots.push({
  id: "19c", at: 39.47, end: 40.75,
  fn: (u, x) => {
    const t = x.t;
    if (t >= 40.15) { x.K.face(560, 1000, 190); return s19(t, "c", null); }
    let s = barSet(camFor("A3"), t, { light: "N" });
    // the rat: sniffs toward the tin (faces left), 39.70 it stretches (run 0 -> 1) and bolts right off the shelf edge
    const run = ramp(t, 39.70, 39.88), bolt = ramp(t, 39.88, 40.12), turn = ramp(t, 39.70, 39.78);
    const rx = 820 + 700 * bolt * bolt, ry = 860 - 6 * bolt, sx = (t < 39.70 ? -1 : 1) * (t >= 39.70 && t < 39.78 ? Math.abs(1 - 2 * turn) + 0.15 : 1);
    const nose = t < 39.70 ? 5 * Math.sin((t - 39.47) * 38) : 0;
    s += `<g transform="translate(${n(rx)} ${n(ry)}) rotate(${n(nose * 0.6)}) scale(${n(0.85 * sx)} 0.85)">${R.propRat({ run })}</g>`;
    // the tin: three shakes 39.55-40.0
    const sh = t > 39.55 && t < 40.0 ? Math.sin((t - 39.55) / 0.15 * Math.PI * 2) * (1 - ramp(t, 39.9, 40.0)) : 0, arr = ramp(t, 39.47, 39.55);
    const G = [420 - 60 * (1 - arr), 900 + 26 * sh], rot = 14 * sh - 10;
    s += tonyArm(G, [-160, 1320], rot, R.propRatTin({}), RT, 1.5, { bend: -0.1 });
    return s;
  },
  cam: (u) => (u < 0.68 ? pushAbout(snapZ(u), 600, 900) : pushAbout(snapZ(u - 0.68), 560, 1000)),
});

// ---------------------------------------------------------------- S20 40.75-42.55: the four over Mike on the boards (A11s20 high 3/4)
const KA11 = camFor("A11s20");
const MIK = [520, 1250];   // Mike's head, page px
// the four as kit bodies with feet (3/4 high view: they stand behind / beside Mike on the boards). k from the man's height (m) at 330 px/m.
const ST = (ch, prop, hm) => { const hh = joints(ch, stand(0, {}, prop), { x: 0, y: 0, k: 100, yaw: 0 }).Jp.head[1]; return { k: 330 * hm * 100 / (-hh + 50) }; };
const KS = { red: ST(RED, "red", 1.85).k, undertaker: ST(UT, "undertaker", 1.95).k, tony: ST(TONY, "tony", 1.70).k, fruit: ST(FRUIT, "fruit", 1.66).k };
shots.push({
  id: "20", at: 40.75, end: 42.55, cap: cap(420, "Every night|Mike passed out."),
  fn: (u, x) => {
    const t = x.t;
    let s = barSet(KA11, t, { light: "N", exposure: 1.1 });
    // Mike's glass rolled to the stool leg: empty, on its side
    const st = O.proj(KA11, [2.2, 0, 2.15]);
    if (st) s += `<g transform="translate(${n(st[0] + 40)} ${n(st[1] + 70)}) rotate(78) scale(0.55)">${R.propTumbler({ level: 0 })}</g>`;
    // Mike (hat ON, same as S19 and S21): a slump onto the boards 40.75-41.25: the head drops first (nod, roll), then the shoulders (bend), then the whole body sinks; thump 41.15
    const hS = 1 - ramp(t, 40.75, 41.02), sS = 1 - ramp(t, 40.92, 41.22), sl = 1 - ramp(t, 41.0, 41.28), thump = t > 41.15 && t < 41.35 ? Math.sin((t - 41.15) / 0.2 * Math.PI) : 0;
    const snore = ramp(t, 42.2, 42.45);
    const pose = lieInBed(t, { roll: 24 }, "mike"), pk = lieInBed(t, { roll: 24, peek: 1, peekAt: -99 }, "mike");
    pose.bend = (pk.bend ?? 0) * sS; pose.head = { ...pose.head, nod: pose.head.nod + 26 * hS, yaw: (pose.head.yaw ?? 24) + 22 * hS };
    pose.expr = { s: "sleep", bubble: snore, bar: false };
    const kM = 300, ySq = 0.8, mx = MIK[0] - 24 * sl, my = MIK[1] - 90 * sl + 6 * thump;
    s += `<g transform="translate(${n(mx)} ${n(my)}) scale(1 ${ySq}) translate(${-n(mx)} ${-n(my)})">${drawFigure(MA, pose, { x: mx, y: my + 2.95 * kM * 1.0, k: kM, yaw: 0, owner: "mikeLie" })}</g>`;
    x.K.face(MIK[0], MIK[1], 150);
    // the four: kit bodies, feet on the boards behind / beside him, leaning in as they bend over (40.75-41.15); Red kneels at Mike's head and holds the glass to his mouth from the shoulder
    const bend = 1 - ramp(t, 40.75, 41.15), shr = ramp(t, 42.20, 42.45);
    const man = (ch, prop, bx, by, ex, extra = {}) => drawFigure(ch, { ...stand(t, { contra: extra.contra ?? 1 }, prop), pitch: extra.pitch, expr: ex, head: { yaw: 0, tilt: 0, nod: extra.nod ?? 12 } }, { x: bx, y: by, k: KS[prop], yaw: 0, owner: extra.owner });
    s += man(UT, "undertaker", 120, 1170, { s: "mourn" }, { pitch: 8 + 14 * (1 - bend) + 6 * shr, nod: 14 + 12 * shr, owner: "utS20", contra: -1 });
    s += man(FRUIT, "fruit", 940, 1180, { s: "dull" }, { pitch: 8 + 12 * (1 - bend), owner: "frS20" });
    s += man(TONY, "tony", 730, 1140, { s: "grim", look: [-0.1, 0.5] }, { pitch: 8 + 14 * (1 - bend), owner: "toS20", contra: -1 });
    const hm = ramp(t, 41.2, 41.55), mouth = [MIK[0] - 12, MIK[1] + 82], RB = [350, 1450];
    const kn = kneel(t, { t0: 40.75, dur: 0.6, dir: "down", knees: "both" }, "red"), kR = KS.red * 1.3;
    const toF = (q) => [(q[0] - RB[0]) / kR, (RB[1] - q[1]) / kR, 0.25];
    const rest = kn.hands.L, tgt = toF(mouth);
    const rp = { ...kn, expr: { s: "cold", look: [0.1, 0.6] }, head: { ...kn.head, nod: 16 } };
    rp.hands = { ...kn.hands, L: { at: mixv(rest.at, tgt, hm), elbow: mixv(rest.elbow, [(tgt[0] + rest.elbow[0]) / 2, tgt[1] + 0.7, 0.4], hm), pose: "grip" } };
    const wr = handOf(RED, rp, { x: RB[0], y: RB[1], k: kR, yaw: 0 }, "L").wrist, fog = ramp(t, 41.90, 42.20);
    s += `<g transform="translate(${n(wr.x)} ${n(wr.y)}) rotate(${n(-28 * hm)}) scale(0.95) translate(0 80)">${R.propHandMirror({ fog })}</g>`;
    s += drawFigure(RED, rp, { x: RB[0], y: RB[1], k: kR, yaw: 0, owner: "reS20" });
    return s;
  },
  cam: (u) => pushAbout(1 + 0.08 * E(u / 1.8), 505, 1310),
});

// ---------------------------------------------------------------- S21 42.55-43.56: dragged out onto the step, the door shuts (set C, C0)
const KC0 = O.CAM.C0;
shots.push({
  id: "21", at: 42.55, end: 43.56,
  fn: (u, x) => {
    const t = x.t, shut = ramp(t, 42.95, 43.15), dr = 1 - shut;
    let s = O.street(KC0, t, { cab: null, door: dr, slab: dr }) + O.snowAll(t, { drift: [-45, 165], period: 1.8 });
    // Mike: carried by Red (under the arms) and Fruit Man (the ankles) out of the door, dropped on the snow at 42.80-42.92 (a thump), men let go and stay solid
    const mv = ramp(t, 42.55, 42.90), du = cl((t - 42.80) / 0.12), lift = 130 * (1 - du * du), carry = 1 - ramp(t, 42.80, 42.92), thump = t > 42.90 && t < 43.10 ? Math.sin((t - 42.90) / 0.2 * Math.PI) : 0;
    const pose = lieInBed(t, { roll: 10 }, "mike"); pose.expr = { s: "sleep", bubble: ramp(t, 43.2, 43.5), bar: false };
    pose.head = { ...(pose.head || {}), nod: (pose.head?.nod ?? 0) + 12 * carry };   // the head hangs while he is carried
    const kM = 138, px = 540 + 60 * mv - 90 * 0, py = 1350 - lift + 5 * thump;
    const at = { x: px, y: py, k: kM, yaw: 0, rot: -90, owner: "mikeS21" };
    const J = joints(MA, pose, at).Jp, hd = J.head;
    s += drawFigure(MA, pose, at);
    x.K.face(hd[0], hd[1], 80);
    const snow = ramp(t, 43.15, 43.55); if (snow > 0.02) s += `<ellipse cx="${n(hd[0] - 18)}" cy="${n(hd[1] - 70)}" rx="${n(26 * snow)}" ry="${n(9 * snow)}" fill="#EAF1FF" opacity="0.9"/>`;
    // Red (left, head end) and Fruit Man (right, feet end): mittens on his shoulders / ankles while he is up; then they look down and Red steps back toward the door, both solid to the end
    const back = ramp(t, 43.0, 43.30), kR = 294 * (1.85 / 4.6), kF = 294 * (1.66 / 3.5);
    const man = (ch, id, kk, bx, by, tgL, tgR, expr, dir) => {
      const p0 = stand(t, { contra: dir }, id), p = { ...p0, pitch: 12 + 8 * (1 - carry), expr };
      const toF = (q) => [(q[0] - bx) / kk, (by - q[1]) / kk, 0.15];
      p.hands = { L: { ...p0.hands.L }, R: { ...p0.hands.R } };
      if (carry > 0.02) for (const [S, tg] of [["L", tgL], ["R", tgR]]) {
        const h0 = p0.hands[S], f = toF(tg), el = [(f[0] + h0.elbow[0]) / 2, (f[1] + h0.elbow[1]) / 2, 0.3];
        p.hands[S] = { at: mixv(h0.at, f, carry), elbow: mixv(h0.elbow, el, carry), pose: "grip" };
      }
      return drawFigure(ch, p, { x: bx, y: by, k: kk, yaw: 0, owner: id + "S21" });
    };
    s += man(RED, "red", kR, J.shoulderL[0] - 180 - 70 * back, 1285, [J.shoulderL[0] - 10, J.shoulderL[1] + 6], [J.shoulderR[0] - 10, J.shoulderR[1] - 6], { s: "cold", look: [0, 0.5] }, 1);
    s += man(FRUIT, "fruit", kF, J.ankleL[0] + 110 + 20 * back, 1300, [J.ankleL[0] + 8, J.ankleL[1]], [J.ankleR[0] + 8, J.ankleR[1]], { s: "dull" }, -1);
    return s;
  },
  cam: (u) => pushAbout(1 + 0.04 * (u / 1.01), 500, 1350),
});

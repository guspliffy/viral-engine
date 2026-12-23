// Come tomorrow (Nale Ba): THE ROOM, shots 4, 9A, 11, 12B, 13A, 15, 16, 21-25. SB (Opus 5.6), 23 Dec 2026.
// ============================== USAGE ==============================
//   import * as SB from "./legend-nb-scene-room.mjs";      the board does NB.resetIds() + NB.mood() first and adds grade, vignette, grain, captions
//   SB.draw(shot, t, x) -> svg body.   SB.HAS = the shots that stand.   x = the board's kit (kitAt): x.s seconds in the shot, x.d its length, x.word(id, n), x.voEnd(id), x.talk(id, t)
//   Each shot = stateOf numbers typed from SHOT-SPEC (tk = eased keys [[s, value], ...]) -> one framing function -> set (legend-nb-room), people (movement base), light.
//   braceCam({ s, z, room, asha, ravi, over }) is THE CAMERA of 22, 23A, 25A.
//   onScreen(cam, [x, y], depth) = the world point that shows at a screen point: hands are put exactly on the wood of the set with it (hold()).
// Pure functions of x. No random, no clock.
// ===================================================================
import * as NB from "./legend-nb-look.mjs";
import * as NP from "./legend-nb-plan.mjs";
import * as NR from "./legend-nb-room.mjs";
import * as NX from "./legend-nb-props.mjs";
import { makeAsha, makeRavi, makeMom, camAt, headAt } from "./folklore/base/people/nale-ba.mjs";
import { NB_MOVES as N } from "./folklore/base/moves-nale-ba.mjs";
import { MOVES } from "./folklore/base/moves.mjs";
import { scene, reach, within, solved, resetIds } from "./folklore/base/figure.mjs";
import { mv, Ry, add } from "./kit/skeleton.mjs";
import { blinkAt } from "./folklore/cast/nb-heads.mjs";
import { witch } from "./folklore/cast/nale-ba-witch.mjs";
const { M, E, INK, clamp, lerp, hash, mix } = NB, r1 = (v) => Math.round(v * 10) / 10, V = NP.VIEWS;

// ---------- time
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => ease((t - a) / (b - a));
const go = (t, a, b, over = 0.07) => { const u = (t - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };   // arrives with one small overshoot
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
function ex(t, K, dur = 0.24) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const u = (t - K[i][0]) / (K[i][2] ?? dur); return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }   // the acting: [[s, expression, seconds], ...]
const bump = (u) => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u));

// ---------- the people (once)
const ASHA = makeAsha(), ASHA1 = makeAsha({ ribbons: "L" }), RAVI = makeRavi(), MOM = makeMom({ bag: false });
const MV = {
  brace: N.brace({ a: ASHA, on: true, follow: () => 0 }),
  stand: MOVES.stand({ a: ASHA }), standR: MOVES.stand({ a: RAVI }), stand1: MOVES.stand({ a: ASHA1 }),
};

// ---------- light on people: one hard-edged violet shadow side away from the lamp, one thin warm rim on its side
function lit(svg, o = {}) {
  if (!svg) return ""; const id = NB.uid("l"), dir = o.dir ?? 1, w = o.w ?? 4, sh = (o.sh ?? 16) * dir;
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-160" y="-160" width="1400" height="2240" color-interpolation-filters="sRGB">` +
    `<feOffset in="SourceAlpha" dx="${r1(sh)}" dy="${r1(-Math.abs(sh) * 0.4)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="b"/><feFlood flood-color="#2a1a5c" flood-opacity="${o.amt ?? 0.42}"/><feComposite in2="b" operator="in" result="s"/>` +
    `<feMorphology in="SourceAlpha" operator="erode" radius="${o.ink ?? 6}" result="e"/><feOffset in="e" dx="${-w * dir}" dy="${r1(w * 0.4)}" result="eo"/><feComposite in="e" in2="eo" operator="out" result="r"/><feFlood flood-color="${o.col ?? "#ffd08a"}" flood-opacity="${o.rim ?? 0.8}"/><feComposite in2="r" operator="in" result="rr"/>` +
    `<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="s"/><feMergeNode in="rr"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`;
}
const cam = (st, at, yaw, o = {}) => camAt(st, at, { yaw, lt: 1, ...o });
const paint = (people, c, o) => lit(scene(Array.isArray(people) ? people : [people], o?.solids ?? [], c).svg, { sh: 0.05 * c.k, ink: Math.max(3.5, 0.02 * c.k), w: Math.max(3, 0.012 * c.k), ...o });
const onScreen = (c, [sx, sy], z = 0) => { const x = (sx - c.x) / c.k, y = (c.y + z * c.k * c.tilt - sy) / c.k; return mv(Ry(-c.yaw), [x, y, z]); };
// a hand laid exactly on a screen point. aim / palm / pole in SCREEN directions: [right, up, toward us]
const hold = (st, S, c, at, o) => { const w = (v) => mv(Ry(-c.yaw), v), z = o.z ?? c.z(solved(st).J["shoulder" + S]) + (o.dz ?? 0), r = { p: onScreen(c, at, z), aim: w(o.aim), palm: w(o.palm), pose: o.pose ?? "palm", ...(o.pole ? { pole: o.pole } : { swing: o.swing ?? 20 }), side: o.side }, q = o.soft === false ? r : within(st, S, r); reach(st, S, q.p, q); return c.px(q.p); };
const pose = (st, o) => { st.pose = { ...st.pose, ...o, head: { ...st.pose.head, ...o.head } }; st._s = null; return st; };
const wrap = (s, body) => `<g transform="${NP.push(s.z ?? 1, s.at ?? [540, 960], s.dx ?? 0, s.dy ?? 0)}">${body}</g>`;
const flick = (t, a = 1) => a * (0.03 * Math.sin(t * 11.3) + 0.02 * Math.sin(t * 23.7 + 1));

// =====================================================================================================================================
// BRACE: Asha at the door, waist up (22, 23A, 25A)
// =====================================================================================================================================
const BR = { yaw: 58 };
function braceCam(q) {
  const R = NR.room("BRACE", q.t, q.room), A = q.asha, st = MV.brace.at(A.mt ?? q.t).people[0]; st.face = A.face;
  pose(st, { pitch: 5 + (A.lean ?? 0), breath: A.breath ?? 0, breathAmp: 0.03, breathSh: 0.05 * (A.breath ?? 0), twist: A.twist ?? 0, head: { yaw: A.hy ?? 0, nod: A.nod ?? 0, tilt: A.tilt ?? 0 } });
  const [x, y, k] = V.BRACE.people.asha, c = cam(st, [x + (A.dx ?? 0), y + (A.dy ?? 0), k], A.yaw ?? BR.yaw), bar = R.at("bar"), tr = A.tr ?? 0;
  if (A.hands) A.hands(st, c, R); else { hold(st, "L", c, [850 + tr, bar.y - 8], { aim: [0.25, 0.95, 0], palm: [0, 0, -1], dz: 0.1, pole: [0.8, -1, 0] }); hold(st, "R", c, [668 + tr, bar.y + 6], { aim: [0.3, 0.95, 0], palm: [0, 0, -1], dz: 0.1, pole: [0.8, -1, 0] }); }
  return wrap(q, R.back + R.mid + (q.behind?.(R) ?? "") + paint(st, c) + (q.over?.(R, st, c) ?? "") + R.front + R.light);
}
function s22(x) {
  const s = x.s, t = x.t, v = x.voEnd("L21") - x.t0, e = tk(s, [[v, .55], [v + .5, .35], [v + .75, -.1], [v + 1.0, .1], [v + 1.7, .45], [v + 2.4, .95], [x.d, .95]]), hd = tk(s - .13, [[v, 0], [v + .75, -4], [v + 1.7, 3], [v + 2.4, 13], [x.d, 13]]);
  const held = seg(s, v + .25, v + .7), br = lerp(Math.sin(s * 5), 0.55 + 0.1 * Math.sin(s * 1.6), held), shake = 1.5 * Math.sin(s * 37) * (1 - .55 * held);
  return braceCam({ t, z: lerp(1.0, 1.06, x.u), at: [560, 960], room: { lamp: .65 * (1 - .4 * bump((s - 3.05) / .3) - .25 * bump((s - 3.5) / .22)) + flick(t), bar: 0 },
    asha: { mt: s, tr: shake, breath: br, hy: hd, nod: tk(s, [[0, -7], [v, -4], [v + .8, 0]]), tilt: hd * .3, lean: tk(s, [[0, 1], [.5, 3], [v + .5, 1]]),
      face: { expr: ex(s, [[0, { name: "worried", bi: .02, kn: .01 }], [v + .15, { name: "listening", bi: .03 }, .4], [v + 2.6, { name: "hushFear", mo: 0, press: .6, open: 1.12 }, .5]]), look: [e, tk(s, [[0, 0], [v + .6, .05], [v + 1.7, .15], [v + 2.6, 0]])], talk: x.talk("L21", t), tear: clamp((s - v - 1.5) / 2.5) * .75, tearSide: "near", blink: s > v + .7 ? 0 : blinkAt(t, 3) } } });
}
// 25A: she works it out
function s25A(x) {
  const s = x.s, t = x.t, g = x.word("L23", 5) - x.t0, sm = seg(s, g, g + .45), dn = seg(s, g + .4, g + .75);
  return braceCam({ t, z: lerp(1.03, 1.08, s / 2.3), at: [500, 1000], room: { lamp: .5 + flick(t) },
    asha: { mt: s, breath: Math.sin(s * 3) * .6 + sm, hy: tk(s, [[0, 8], [.5, 2], [g + .3, -6], [g + .7, -30]]), nod: tk(s, [[0, 0], [.6, -5], [g + .25, -9], [g + .7, 12]]), tilt: tk(s, [[0, 3], [.7, -3], [g + .7, 4]]),
      face: { expr: ex(s, [[0, "tearfulHope"], [.1, "thinking", .35], [g - .1, { name: "tearfulHope", ms: .7, mw: .9 }, .3], [g + .25, { name: "grin", mo: .03, tear: .25, bi: .03 }, .35]]), look: tk(s, [[0, [.3, 0]], [.3, [-.2, -.45]], [.75, [.35, -.5]], [g, [.6, -.1]], [g + .4, [-.7, .6]]]), blink: bump((s - g + .1) / .2) } },
    over: (R) => ravi25(x, s, g) });
}
function ravi25(x, s, g) {
  const st = MV.standR.at(x.s + .4).people[0], no = Math.sin((s - .75) * 15) * seg(s, .7, .85), [rx, ry, rk] = V.BRACE.people.ravi; st.face = { expr: { name: "sad", open: 1.12 }, look: [.55, -.6], blink: blinkAt(x.t, 6) };
  pose(st, { head: { yaw: 14 * no, nod: -12, tilt: 2 * no } }); const c = cam(st, [rx - 20, ry + 60, rk], 28); return paint(st, c);
}

// =====================================================================================================================================
// EYES: 24
// =====================================================================================================================================
function s24(x) {
  const s = x.s, t = x.t, w = x.word("L22", 1) - x.t0, h = x.word("L22", 2) - x.t0, st = MV.stand.at(s + .3).people[0], [ax, ay, ak] = V.EYES.people.asha, th = seg(s, h, h + .5);
  const R = NR.room("EYES", t, { lamp: .55 + flick(t), rain: 1 });
  st.face = { expr: ex(s, [[0, { name: "worried", open: 1.12 }], [h, { name: "doubt", skew: .2, open: 1.14, kn: 0 }, .3], [h + .55, { name: "tearfulHope", open: 1.12, ms: .2 }, .6]]), look: [tk(s, [[0, -.75], [.12, -.75], [w - .05, .25], [h - .05, .7], [h + .1, .7], [h + .32, .02]]), tk(s, [[0, .02], [h + .1, .02], [h + .35, -.06]])], tear: tk(s, [[0, .04], [h + .1, .26], [h + .6, .3], [x.d + .3, .92]]), tearSide: "near", blink: 0, light: -1 };
  pose(st, { breath: .5 * Math.sin(s * 2.4) * (1 - .8 * th), breathAmp: .02, twist: -4, head: { yaw: tk(s - .12, [[0, -7], [.1, -7], [h, 7], [h + .4, 0]]), nod: lerp(1, -2, th), tilt: tk(s - .12, [[0, -2], [h, 3], [h + .5, 1]]) } });
  return wrap({ z: lerp(1, 1.07, ease(x.u)), at: [540, 1000] }, R.back + R.mid + paint(st, cam(st, [ax, ay + 20, ak], 0, { lt: -1 }), { dir: -1, sh: 26 }) + R.front + R.light);
}

// ================================================================ the shots
const DRAW = { 22: s22, 24: s24, "25A": s25A };
export const HAS = Object.keys(DRAW).map((k) => (/^\d+$/.test(k) ? +k : k));
export function draw(shot, t, x) { resetIds(); const f = DRAW[`${shot}${x.framing ?? ""}`] ?? DRAW[shot]; return f ? f({ ...x, t }) : ""; }

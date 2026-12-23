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
import { makeAsha, makeRavi, makeMom, camAt, headAt, HH } from "./folklore/base/people/nale-ba.mjs";
import { NB_MOVES as N } from "./folklore/base/moves-nale-ba.mjs";
import { MOVES } from "./folklore/base/moves.mjs";
import { walker } from "./folklore/base/moves-pair.mjs";
import { swinging } from "./folklore/base/swing.mjs";
import { standing } from "./folklore/base/stand.mjs";
import { sitFloor } from "./folklore/base/moves-ground.mjs";
import { scene, reach, within, solved, resetIds, camera } from "./folklore/base/figure.mjs";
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
  stand: MOVES.stand({ a: ASHA }), standR: MOVES.stand({ a: RAVI }), 
  liftA: N.liftBar({ a: ASHA, on: true, lift: () => 0 }), liftR: N.liftBar({ a: RAVI, on: true, lift: () => 0 }), tie: N.tie({ a: ASHA1, b: RAVI, ribbon: true, pull: .32, lay: .5 }), bed: N.tie({ a: ASHA, b: RAVI, ribbon: false }), peep: N.brace({ a: RAVI, on: true, follow: () => 0 }), sit: sitFloor({ a: RAVI, up: false }),
};

// ---------- light on people: one hard-edged violet shadow side away from the lamp, one thin warm rim on its side
function lit(svg, o = {}) {
  if (!svg) return ""; const id = NB.uid("l"), dir = o.dir ?? 1, w = o.w ?? 4, sh = (o.sh ?? 16) * dir;
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-160" y="-160" width="1400" height="2240" color-interpolation-filters="sRGB">` +
    `<feOffset in="SourceAlpha" dx="${r1(sh)}" dy="${r1(-Math.abs(sh) * 0.4)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="b"/><feFlood flood-color="#2a1a5c" flood-opacity="${o.amt ?? 0.42}"/><feComposite in2="b" operator="in" result="s"/>` +
    `<feMorphology in="SourceAlpha" operator="erode" radius="${o.ink ?? 6}" result="e"/><feOffset in="e" dx="${-w * dir}" dy="${r1(w * 0.4)}" result="eo"/><feComposite in="e" in2="eo" operator="out" result="r"/><feFlood flood-color="${o.col ?? mix(E.flame, E.flameCore, .45)}" flood-opacity="${o.rim ?? 0.8}"/><feComposite in2="r" operator="in" result="rr"/>` +
    `<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="s"/><feMergeNode in="rr"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`;
}
const cam = (st, at, yaw, o = {}) => camAt(st, at, { yaw, lt: 1, ...o });
const paint = (people, c, o) => lit(scene(Array.isArray(people) ? people : [people], o?.solids ?? [], c).svg, { sh: 0.05 * c.k, ink: Math.max(3.5, 0.02 * c.k), w: Math.max(3, 0.012 * c.k), ...o });
const onScreen = (c, [sx, sy], z = 0) => { const x = (sx - c.x) / c.k, y = (c.y + z * c.k * c.tilt - sy) / c.k; return mv(Ry(-c.yaw), [x, y, z]); };
// a camera that stands a person on the floor of the set: feet at [x, y] metres of the room, true size (times zoom)
const floorCam = (R, [mx, my], yaw, o = {}) => { const p = R.at([mx, my, 0]), q = R.at([mx, my + .2, 0]), k = p.s * HH * (o.zoom ?? 1); return camera({ x: p.x, y: p.y, k, yaw, tilt: clamp((q.y - p.y) / (.2 * p.s), .05, .5), lt: o.lt ?? 1 }); };
// a hand laid exactly on a screen point. aim / palm / pole in SCREEN directions: [right, up, toward us]
const hold = (st, S, c, at, o) => { const w = (v) => mv(Ry(-c.yaw), v), z = o.z ?? c.z(solved(st).J["shoulder" + S]) + (o.dz ?? 0), r = { p: onScreen(c, at, z), aim: w(o.aim), palm: w(o.palm), pose: o.pose ?? "palm", ...(o.pole ? { pole: o.pole } : { swing: o.swing ?? 20 }), side: o.side }, q = o.soft === false ? r : within(st, S, r); reach(st, S, q.p, q); return c.px(q.p); };
const pose = (st, o) => { st.pose = { ...st.pose, ...o, head: { ...st.pose.head, ...o.head } }; st._s = null; return st; };
const wrap = (s, body) => `<g transform="${NP.push(s.z ?? 1, s.at ?? [540, 960], s.dx ?? 0, s.dy ?? 0)}">${body}</g>`;
const flick = (t, a = 1) => a * (0.03 * Math.sin(t * 11.3) + 0.02 * Math.sin(t * 23.7 + 1));

// =====================================================================================================================================
// BRACE: Asha at the door, waist up (22, 23A, 25A)
// =====================================================================================================================================
const BR = { yaw: 52 };
function braceCam(q) {
  const R = NR.room("BRACE", q.t, q.room), A = q.asha, st = MV.brace.at(A.mt ?? q.t).people[0]; st.face = A.face;
  pose(st, { pitch: 5 + (A.lean ?? 0), breath: A.breath ?? 0, breathAmp: 0.03, breathSh: 0.05 * (A.breath ?? 0), twist: A.twist ?? 0, head: { yaw: A.hy ?? 0, nod: A.nod ?? 0, tilt: A.tilt ?? 0 } });
  const [x, y, k] = V.BRACE.people.asha, c = cam(st, [x + (A.dx ?? 0), y + (A.dy ?? 0), k], A.yaw ?? BR.yaw), bar = R.at("bar"), tr = A.tr ?? 0;
  // both palms lie on top of the bar, side by side, three lobes over its front edge, thumbs toward each other; the forearms come up from below
  const top = (sx) => { const a = R.at("barL"), b = R.at("barR"), h = R.at("bar").s * .075; return lerp(a.y, b.y, (sx - a.x) / (b.x - a.x)) - h * .5; }, H = [["R", 672 + tr, "onBar"], ["L", 906 + tr, "onBarT"]];
  for (const [S, sx, ps] of H) hold(st, S, c, [sx, top(sx)], { aim: [1, .02, 0], palm: [0, -1, 0], pose: ps, side: 1, soft: false, dz: .12, pole: [.3, -1, 0] });
  const under = H.map(([, sx]) => `<ellipse cx="${r1(sx + 6)}" cy="${r1(top(sx) + .26 * k * .44)}" rx="${r1(.62 * k * .44)}" ry="${r1(.24 * k * .44)}" fill="#20102c" opacity=".42"/>`).join("");
  return wrap(q, R.back + R.mid + (q.behind?.(R) ?? "") + R.front + under + paint(st, c) + (q.over?.(R, st, c) ?? "") + R.light);
}
function s22(x) {
  const s = x.s, t = x.t, v = x.voEnd("L21") - x.t0, e = tk(s, [[v, .55], [v + .5, .35], [v + .75, -.1], [v + 1.0, .1], [v + 1.7, .45], [v + 2.4, .95], [x.d, .95]]), hd = tk(s - .13, [[v, 0], [v + .75, -4], [v + 1.7, 3], [v + 2.4, 13], [x.d, 13]]);
  const held = seg(s, v + .25, v + .7), br = lerp(Math.sin(s * 5), 0.55 + 0.1 * Math.sin(s * 1.6), held), shake = 1.5 * Math.sin(s * 37) * (1 - .55 * held);
  return braceCam({ t, z: lerp(1.02, 1.2, ease(s / 4.2)), at: [470, 1010], room: { lamp: .65 * (1 - .4 * bump((s - 3.05) / .3) - .25 * bump((s - 3.5) / .22)) + flick(t), bar: 0 },
    asha: { mt: s, tr: shake, breath: br, hy: hd, nod: tk(s, [[0, -7], [v, -4], [v + .8, 0]]), tilt: hd * .3, lean: tk(s, [[0, 1], [.5, 3], [v + .5, 1]]),
      face: { expr: ex(s, [[0, { name: "worried", bi: .02, kn: .01 }], [v + .15, { name: "listening", bi: .03 }, .4], [v + 2.6, { name: "hushFear", mo: 0, press: .6, open: 1.12 }, .5]]), look: [e, tk(s, [[0, 0], [v + .6, .05], [v + 1.7, .15], [v + 2.6, 0]])], talk: x.talk("L21", t), tear: clamp((s - v - 1.5) / 2.5) * .75, tearSide: "near", blink: s > v + .7 ? 0 : blinkAt(t, 3) } },
    behind: (R) => { const a = R.at([1.132, .02, 1.53]), b = R.at([1.132, .02, 1.19]), g = bump((s - v - 1.3) / .75); return g > .02 ? `<path d="M${r1(a.x)},${r1(a.y)}L${r1(b.x)},${r1(b.y)}" stroke="${NB.INK}" stroke-width="11" opacity="${r1(g * 10) / 10}"/>` : ""; } });   // something passes the gap between the boards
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

// 23A: he tugs and points down; she listens for bangles and lays her hand over his lips
const TUG = N.tug({ a: ASHA, b: RAVI, shush: .72 });
function s23A(x) {
  const s = x.s, t = x.t, R = NR.room("BRACE", t, { bar: 0, lamp: .57 + flick(t) }), f = TUG.at(s), [A, B] = f.people, [ax, ay, ak] = V.BRACE.people.asha;
  pose(A, { head: { tilt: A.pose.head.tilt - 0 } });
  const c = cam(A, [ax + 290, ay - 60, ak * 1.02], TUG.view);
  B.pos = add(B.pos, mv(Ry(-c.yaw), [-.17, .1, 0]));
  const k = c.k, P = (st, j) => c.px(solved(st).J[j]), pull = Math.max(0, Math.sin(s * 15)) * (1 - seg(s, .5, .6)), rel = seg(s, .58, .74), sh = seg(s, .64, .98), jab = Math.max(0, Math.sin((s - .3) * 15)) * seg(s, .3, .36) * (1 - sh), dn = seg(s, .08, .32), mix3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  // her near arm hangs; its elbow follows his tugs; then the hand comes up and lies flat over his lips
  const a0 = P(A, "shoulderR"), hd = solved(B), lp = c.px(add(hd.J.head, mv(hd.Rh, [0, -.27 * .93, .42 * .93]))), hg = [a0[0] - (.12 + .09 * pull) * k, a0[1] + 1.4 * k];
  hold(A, "R", c, [lerp(hg[0], lp[0] - 44, sh) + 26 * bump(sh), lerp(hg[1], lp[1] + 4, sh)], { aim: mix3([-.05, -1, .05], [-.62, .78, 0], sh), palm: mix3([-.7, 0, -.5], [-.2, -.1, -1], sh), pose: sh > .5 ? "cover" : "relax", side: -1, dz: lerp(.05, .5, sh), pole: mix3([.8, -.3, -.3], [.35, -1, .1], sh) });
  // his far hand has her sleeve at the elbow, then lets go and drops behind him; his near arm goes straight down: thumb + one finger
  const e0 = P(A, "elbowR"), b0 = P(B, "shoulderL"), b1 = P(B, "shoulderR"), slv = [e0[0] - .03 * k, e0[1] - .02 * k], low = [b0[0] - .02 * k, b0[1] + 1.15 * k];
  hold(B, "L", c, [lerp(slv[0], low[0], rel), lerp(slv[1], low[1], rel)], { aim: mix3([.95, .3, 0], [0, -1, 0], rel), palm: [.1, -.1, -1], pose: rel < .3 ? "grip" : "relax", z: b0[2] - lerp(.05, .2, rel), pole: [.3, -.9, -.75], soft: rel > 0 });
  hold(B, "R", c, [b1[0] + lerp(.02, .16, dn) * k, b1[1] + (1.06 + .06 * jab) * k], { aim: [.05, -1, .02], palm: [-.6, 0, -.6], pose: dn > .5 ? "pointUp" : "relax", dz: .12, pole: [.6, -.2, -.5] });
  return wrap({ z: lerp(1.0, 1.04, s / 1.37), at: [500, 1050] }, R.back + R.mid + R.front + (rel < 1 ? paint(A, c) + paint(B, c) : paint(B, c) + paint(A, c)) + R.light);
}
// 23B: white water round his toes
const F23 = [];   // where his feet stand (from the camera of the set, once)
function s23B(x) {
  const s = x.s - (x.f0 - x.t0), t = x.t, u = lerp(.3, .8, 1 - (1 - clamp((s + .1) / 1.35)) ** 1.6), cl = go(s, .5, .72, .2) * (1 - .4 * seg(s, .85, 1.1)), st = MV.standR.at(s + .4).people[0], at = [1.3, .5], yaw = 20;
  const ft = st.pose.feet; pose(st, { root: add(st.pose.root, [0, .05 * cl, 0]), feet: { L: { ...ft.L, pitch: 20 * cl }, R: { ...ft.R, pitch: 26 * cl } } });
  if (!F23.length) { const c = floorCam(NR.room("FLOOR", 0, {}), at, yaw), J = solved(MV.standR.at(.4).people[0]).J; for (const S of ["L", "R"]) { const p = c.px(J["ball" + S]); F23.push([p[0], p[1] - 16, .155 * c.k, .085 * c.k]); } NB.resetIds(); }
  const R = NR.room("FLOOR", t, { lamp: .6 + flick(t), water: u, toes: F23 }), c = floorCam(R, at, yaw);
  return wrap({ z: lerp(1.7, 1.8, s / 1.23), at: [F23[0][0] / 2 + F23[1][0] / 2, 1010], dx: 30, dy: 40 }, R.back + R.mid + R.front + paint(st, c, { sh: 14, over: "" }) + weldAnkles(st, c) + R.water.over + R.light);
}
// very close, the ink ring between shin and foot reads as an anklet: skin runs over it
function weldAnkles(st, c) { const J = solved(st).J; return ["L", "R"].map((S) => { const a = c.px(J["ankle" + S]), b = c.px(J["knee" + S]), f = c.px(J["ball" + S]), q = (u, p, r) => [lerp(p[0], r[0], u), lerp(p[1], r[1], u)], A = q(.3, a, b), C = q(.22, a, f); return `<path d="M${r1(A[0])},${r1(A[1])}L${r1(a[0])},${r1(a[1])}L${r1(C[0])},${r1(C[1])}" stroke="${M.skin}" stroke-width="${r1(st.P.foot.ankle * 1.5 * c.k)}" stroke-linejoin="round" fill="none"/>`; }).join(""); }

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

// =====================================================================================================================================
// BAR: 15 (Ravi pushes it up), 25B (Asha takes it out, her heel in the white water)
// =====================================================================================================================================
function s15(x) {
  const s = x.s, t = x.t, w = x.word("L15", 3) - x.t0;
  const lf = (q) => .07 * bump((q - .12) / .3) + tk(q, [[.4, 0], [.66, .52], [w - .02, .5], [w + .28, .84], [x.d, .92]]) + .025 * Math.sin(q * 41) * seg(q, .42, .6), l = lf(s), push = clamp((lf(s + .06) - lf(s - .06)) / .3);
  const R = NR.room("BAR", t, { bar: l, barTilt: .8 * seg(s, .42, .7), lamp: .85 + flick(t) }), st = MV.liftR.at(s + .6).people[0], toe = seg(s, .1, .45);
  st.face = { expr: ex(s, [[0, { name: "serious", press: 1, kn: .01 }], [.7, { name: "hope", mo: .02 }, .25], [w, { name: "proud", press: .8 }, .2]]), look: [-.35, -.75], blink: Math.max(blinkAt(t, 2), push * .9), light: 1 };
  const c = floorCam(R, [1.44, .42], -112, { zoom: 1.12 }), bx = (u) => { const a = R.at("barL"), b = R.at("barR"); return [lerp(a.x, b.x, u), lerp(a.y, b.y, u) + 40]; };
  c.y -= 26 * toe + 14 * l; pose(st, { pitch: 3 + 4 * push, bend: -4, head: { nod: -20 - 3 * push, yaw: 12 } });
  hold(st, "R", c, bx(.32), { aim: [-.25, .95, 0], palm: [0, .3, -1], dz: 0, pole: [.8, -1, 0] }); hold(st, "L", c, bx(-.1), { aim: [-.25, .95, 0], palm: [0, .3, -1], dz: 0, pole: [.8, -1, 0] });
  const z = lerp(1.5, 1.6, ease(x.u)), h = R.at("hookL"); let d = ""; for (let i = 0; i < 16; i++) { const a = s - .15 - .055 * i - .1 * hash(i), f = (a % .8); if (a < 0) continue; const px = h.x + 14 + 90 * hash(i * 3.1), py = h.y + 36 + 330 * f * f + 60 * f; d += `<circle cx="${r1(px + 14 * f * (hash(i) - .5))}" cy="${r1(py)}" r="${r1(2 + 2.4 * hash(i * 7))}"/>`; }
  return wrap({ z, at: [300, 860], dx: 60, dy: 60 }, R.back + R.mid + R.front + `<g fill="${M.barL}" opacity=".75">${d}</g>` + paint(st, c) + R.light);
}
const F25 = [];   // where her heels stand (once)
function s25B(x) {
  const s = x.s - (x.f0 - x.t0), t = x.t, l = 1.2 * go(s, .34, .6, .04);
  if (!F25.length) { const c = floorCam(NR.room("BAR", 0, {}), [1.27, .4], 168), J = solved(MV.liftA.at(1).people[0]).J; for (const S of ["L", "R"]) { const p = c.px(J["heel" + S]); F25.push([p[0], p[1] - .035 * c.k, .16 * c.k, .085 * c.k]); } NB.resetIds(); }
  const R = NR.room("BAR", t, { bar: l, barTilt: .5 * bump((s - .3) / .35), lamp: .45 + flick(t), water: lerp(.62, .85, seg(s, -1, 1.7)), toes: F25, rain: 1, hit: 0 }), st = MV.liftA.at(s + 1).people[0], c = floorCam(R, [1.27, .4], 168), L = R.at("barL"), Q = R.at("barR");
  const dip = .12 * bump((s - .02) / .42), rise = .06 * seg(s, .34, .6); st.face = { expr: "happyShut" }; pose(st, { root: add(st.pose.root, [0, -dip + rise, 0]), pitch: 5 + 3 * bump((s - .02) / .4), bend: -3 * l, head: { nod: -10 - 5 * l, yaw: 6 } });
  hold(st, "L", c, [L.x - 128, L.y + 30], { aim: [.12, .95, 0], palm: [0, .4, -1], dz: -.3, pole: [1, -.8, 0] }); hold(st, "R", c, [Q.x + 6, Q.y + 30], { aim: [-.12, .95, 0], palm: [0, .4, -1], dz: -.3, pole: [1, -.8, 0] });
  return wrap({ z: lerp(1.03, 1.08, s / 1.7), at: [500, 1700], dy: -285 }, R.back + R.mid + R.front + paint(st, c, { sh: 10 }) + R.water.over + R.light);
}

// =====================================================================================================================================
// ROOM: 16, 21, 9A
// =====================================================================================================================================
const BODY = 116, HIT16 = .134;   // she comes from the left and throws her whole weight on it: 4 frames, then the lean holds (30 degrees, heels up, both forearms on the wood)
let T16 = null;
function throw16() {   // a move of its own, so that the braids hang from the head she really has
  if (T16) return T16; const R0 = NR.room("ROOM", 0, { bar: 0 }), c = floorCam(R0, [1.21, .5], BODY), a = R0.at("barL"), b = R0.at("barR"), P = ASHA1.prop, B = R0.at("bar"), topY = (x) => lerp(a.y, b.y, (x - a.x) / (b.x - a.x)) - B.s * .062; NB.resetIds();
  const m = swinging({ id: "throw16", at(t) {
    const run = Math.min(1, t / HIT16), u = run <= 0 ? run * .8 : run * run * (1.8 - .8 * run), v = clamp(u), slam = seg(t, HIT16 - .05, HIT16 + .01), af = t - HIT16, thud = bump(af / .2), sob = Math.sin(af * 9) * seg(af, .15, .4), far = lerp(-1.75, 0, u);
    const st = standing(ASHA1, { t, pos: mv(Ry(-BODY), [far, 0, 0]), pose: { root: [0, P.hip + lerp(.1, .16, v) - .05 * thud + .02 * sob, .02 * sob], pitch: lerp(2, 21, v) + 2 * thud, bend: lerp(-4, 9, v) + 1.6 * sob, legPole: [.1, 0, 1], breath: Math.sin(t * 6), breathAmp: .02,
      feet: { L: { ball: [.2, lerp(.25, 0, v), lerp(-.1, -.72, v)], yaw: 8, planted: false, pitch: lerp(10, 40, v) }, R: { ball: [-.2, .0, lerp(-.9, -1.02, v)], yaw: -8, planted: false, pitch: lerp(30, 46, v) } },
      head: { yaw: lerp(-20, -36, v), nod: lerp(-4, -20, v) + 13 * thud + 2 * sob, tilt: -5 * v } } });
    const W = (S, dx, dy) => { const s0 = c.px(solved(st).J["shoulder" + S]), x = s0[0] + dx * c.k; return [x, lerp(s0[1] - .5 * c.k, topY(x) + dy, slam)]; };
    hold(st, "L", c, W("L", 1.34, -.07 * c.k), { aim: [1, .02 + .5 * (1 - slam), 0], palm: [0, -1, -.2], pose: "onBar", side: 1, dz: .0, pole: [.2, 1, .1] }); hold(st, "R", c, W("R", 1.3, .07 * c.k), { aim: [1, .02 + .6 * (1 - slam), 0], palm: [0, -1, -.2], pose: "onBar", side: 1, dz: .1, pole: [.2, 1, .1] });
    return { people: [st], solids: [], at: {} };
  } });
  return (T16 = { m, c });
}
function s16(x) {
  const s = x.s, t = x.t, hit = HIT16, l = .9 * (1 - seg(s, hit - .05, hit + .03)) + .06 * bump((s - hit - .03) / .14), { m, c } = throw16();
  const R = NR.room("ROOM", t, { bar: l, barTilt: l * .5, lamp: .9 + flick(t), hits: [t - s + hit] , wetSpray: 0 }), st = m.at(s).people[0];
  st.face = { expr: s < hit ? "hushFear" : { name: "shout", shut: 1 }, talk: x.talk("L16", t), blink: s < hit ? 0 : 1 };
  const fall = clamp((s - .07) / (5 / 30)), RV = MV.sit.at(.3 + 2 * lerp(.16, 1, fall * fall)).people[0], rc = floorCam(R, [2.02, .95], 20); rc.y -= 16 * bump((s - .237) / .16);   // down in 5 frames, one small bounce
  RV.face = { expr: ex(s, [[0, "startled"], [.7, "sad", .4]]), look: [-.6, -.4], blink: bump((s - .55) / .2) };
  const jolt = 9 * Math.exp(-Math.max(0, s - hit) * 9) * Math.sin((s - hit) * 60) * (s > hit ? 1 : 0);
  return wrap({ z: lerp(1.8, 1.9, ease(x.u)), at: [735, 1020], dx: -195, dy: -40 + jolt }, R.back + R.mid + R.front + contact(st, c) + paint(st, c) + paint(RV, rc) + R.light);
}

// 9A: she drags him backwards by the vest, eyes on the door; his arms still reach for it
function s9A(x) {
  const s = x.s, t = x.t, R = NR.room("ROOM", t, { bar: 0, lamp: .95 + flick(t) }), c = floorCam(R, [1.12, 1.0], 0, { zoom: 1.3 }), yaw = 112, dir = mv(Ry(yaw), [0, 0, 1]), go1 = 1.0 * s + .08 * Math.sin(s * 13), T = .62;
  const A = walker(ASHA, .3 - s / T, { S: .62, t, yaw, pos: add([-.3, 0, .12], dir.map((v) => -v * go1)), pitch: -9 - 3 * Math.sin(s * 13), bend: 4, tw: .4, face: { expr: "hushFear", look: [.8, -.05], blink: 0 } }), B = walker(RAVI, .1 - s / (T * .8), { S: .5, t, yaw: yaw - 6, pos: add([.66, 0, .2], dir.map((v) => -v * go1)), pitch: 13 + 4 * Math.sin(s * 13), bend: 5, tw: .3, face: { expr: { name: "sad", mo: .05, open: 1.12 }, look: [.8, -.1], blink: blinkAt(t, 2) } });
  pose(A, { head: { yaw: -22, nod: 0, tilt: -4 } }); pose(B, { head: { yaw: -26, nod: -8, tilt: 5 * Math.sin(s * 9) } });
  const p = (st, j) => c.px(solved(st).J[j]), sh = p(B, "chest"), k = c.k;
  hold(A, "R", c, [sh[0] - .3 * k, sh[1] + .02 * k], { aim: [.95, -.1, 0], palm: [.1, -.3, -1], pose: "grip", dz: .1, pole: [.6, -1, 0] }); hold(A, "L", c, [sh[0] - .22 * k, sh[1] + .42 * k], { aim: [.95, 0, 0], palm: [.1, -.3, -1], pose: "grip", dz: .05, pole: [.6, -1, 0] });
  for (const [S, dx, dy] of [["L", 1.2, -.3], ["R", 1.12, -.02]]) hold(B, S, c, [p(B, "shoulder" + S)[0] + dx * k, p(B, "shoulder" + S)[1] + (dy + .05 * Math.sin(s * 11 + dx * 9)) * k], { aim: [.96, .25, 0], palm: [.2, -.7, -.6], dz: .1, pole: [.3, -1, 0] });
  return wrap({ z: lerp(1.2, 1.24, s), at: [520, 1100], dx: 50, dy: 30 }, R.back + R.mid + R.front + contact(A, c) + contact(B, c) + paint([A, B], c) + R.light);
}
const contact = (st, c) => { const J = solved(st).J, a = c.px(J.ballL), b = c.px(J.ballR); return NX.shadowUnder((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + .04 * c.k, Math.abs(a[0] - b[0]) + .9 * c.k); };

// =====================================================================================================================================
// KIDS: 4
// =====================================================================================================================================
function s4(x) {
  const s = x.s, t = x.t, R = NR.room("KIDS", t, { bar: 0, lamp: 1 + flick(t) }), sw = x.word("L04", 4) - x.t0, sl = go(s, -.1, .5, .05), [ax, ay, ak] = V.KIDS.people.asha, [rx, ry, rk] = V.KIDS.people.ravi;
  const B = MV.standR.at(s + .5).people[0], A = MV.stand.at(s + .5).people[0], hop = Math.abs(Math.sin(s * 5.2)) * 14 * seg(s, .3, .5) * (1 - seg(s, 1.5, 1.8));
  B.face = { expr: ex(s, [[0, { name: "hope", open: 1.2 }], [.12, "joy", .25]]), look: [.75, -.12], talk: x.talk("L04", t), blink: bump((s - .72) / .2) };
  A.face = { expr: ex(s, [[0, "hushFear"], [sw + .06, { name: "hushFear", open: 1.34, mo: .06, iris: .74 }, .2]]), look: tk(s, [[0, [.55, .5]], [sw - .02, [.6, .5]], [sw + .1, [.95, -.05]]]), blink: 0 };
  pose(B, { pitch: lerp(3, 11, sl), side: lerp(0, -4, sl), breath: Math.sin(s * 6), breathAmp: .025, head: { yaw: tk(s, [[0, 0], [.3, 16]]), nod: -6 + 3 * Math.sin(s * 10) * seg(s, .8, 1), tilt: 5 * Math.sin(s * 4.4) } });
  pose(A, { pitch: tk(s, [[0, 6], [.55, 13], [sw, 10], [sw + .3, 2]]), twist: -10, head: { yaw: tk(s, [[0, 2], [sw + .06, 6], [sw + .26, 24]]), nod: tk(s, [[0, 9], [sw + .06, 9], [sw + .26, -2]]), tilt: -3 } });
  const cb = cam(B, [lerp(rx - 80, rx + 55, sl), ry + 10 - hop, rk], 30), ca = cam(A, [ax + tk(s, [[0, 0], [.5, 22], [sw + .3, 6]]), ay + 6, ak], 32), b = (dx, dy) => { const q = cb.px(solved(B).J.shoulderR); return [q[0] + dx, q[1] + dy]; };
  const g = seg(s, .1, .34), m = seg(s, .34, .62), h0 = b(40, 10), hx = [lerp(h0[0], 545, m), lerp(h0[1], 1290 + 20 * Math.sin(s * 9), m)];
  hold(A, "R", ca, [hx[0] - 40 * m, hx[1] - 60 * bump(g) + 20], { aim: [.96, lerp(-.1, .3, m), 0], palm: [.1, -.6, -.7], pose: "palm", dz: .3, pole: [.8, -1, .2] });
  const ch = cb.px(solved(B).J.chest), wv = 22 * Math.sin(s * 9); hold(B, "L", cb, [ch[0] + 235, ch[1] - 20 - wv], { aim: [.55, .8, 0], palm: [.6, 0, -.7], dz: .5, pole: [.5, -1, 0] }); hold(B, "R", cb, [ch[0] + 190, ch[1] + 120 + wv * .6], { aim: [.8, .5, 0], palm: [.6, 0, -.7], dz: .6, pole: [.7, -1, 0] });
  return wrap({ z: lerp(1.02, 1.08, ease(x.u)), at: [600, 1050] }, R.back + R.mid + R.front + paint(A, ca) + paint(B, cb) + R.light);
}

// =====================================================================================================================================
// BED: 11
// =====================================================================================================================================
let KISS = null;
function s11(x) {
  const s = x.s, t = x.t, W = (n) => x.word("L11", n) - x.t0, R = NR.room("BED", t, { window: "black", lamp: 1 + flick(t) }), [mx, my, mk] = V.BED.people.mom, pa = V.BED.people.asha, pr = V.BED.people.ravi;
  const mt = pw(s, [[0, .3], [W(0), .5], [W(3) + .1, 1.2], [W(4), 1.6], [W(7) + .15, 2.85], [W(8), 3.05], [W(9), 3.4], [W(11) + .1, 3.85], [W(12), 4.1], [W(15), 4.7], [x.d, 5.5]]);
  // the children: heads on the pillows, the quilt over them
  const K = MV.bed.at(s + 1), [A, B] = K.people, nose = seg(s, W(7) - .1, W(7) + .1) * (1 - seg(s, W(9), W(9) + .3)), k1 = seg(mt, .6, .8) * (1 - seg(mt, 1.2, 1.5)), k2 = seg(mt, 3.3, 3.5) * (1 - seg(mt, 3.9, 4.2)), end = seg(s, W(14), W(14) + .6);
  A.face = { expr: { from: { name: "calm", ms: .6 }, to: "happyShut", u: Math.max(k1, end) }, look: [-.5, -.5], blink: blinkAt(t, 1) }; B.face = { expr: { from: { from: "hope", to: "giggle", u: nose }, to: { name: "asleep", ms: .5 }, u: Math.max(k2, end) }, look: [lerp(-.5, .1, seg(s, W(4), W(6))), lerp(-.5, .5, seg(s, W(4), W(6)))], blink: blinkAt(t, 5) };
  A.hide = B.hide = { L: true, R: true };   // under the quilt
  pose(A, { head: { ...A.pose.head, tilt: 4 + 4 * k1 } }); pose(B, { head: { ...B.pose.head, tilt: -6 - 7 * nose + 3 * Math.sin(s * 20) * nose } });
  const ca = cam(A, pa, 0), cb = cam(B, [pr[0], pr[1] - 10, pr[2]], 0), kids = paint(A, ca, { ink: 5 }) + paint(B, cb, { ink: 5 });
  // Mom: her kiss lies on their foreheads
  if (!KISS) { const m0 = N.bedKiss({ a: MOM }), st = m0.at(0).people[0], c = cam(st, [mx, my, mk], m0.view), w = (p, z) => onScreen(c, p, z), zs = c.z(solved(st).J.pelvis); const h1 = w([pa[0] - 14, pa[1] - 66], zs + .55), h2 = w([pr[0] - 24, pr[1] - 66], zs + .75); KISS = { c, m: N.bedKiss({ a: MOM, h1, h2, walk: [w([470, 1520], zs + 1.3), w([pr[0] - 14, pr[1] - 6], zs + 1.15)] }) }; }
  const st = KISS.m.at(mt).people[0], mom = paint(st, KISS.c); st.face = { ...st.face, talk: x.talk("L11", t) };
  // the window: nobody sees it
  const from = W(4) - .1, on = seg(s, from, from + .5), [wx, wy, wk] = V.BED.people.witch, beat = (W(15) - W(4)) / 6, ph = (s - W(4)) / beat, tap = s < W(4) ? 0 : Math.max(0, 1 - Math.abs((ph % 1) - .5) * 3.2) ** 1.5, q = [[0, .21, 1.15], [0, .91, 1.15], [0, .91, 1.95], [0, .21, 1.95]].map((v) => R.at(v)), id = NB.uid("w");
  const w = on > 0 ? witch("window", { x: wx + 84, y: wy - 20 + 60 * (1 - on), k: 200, t, points: { on, size: 2.4, look: [-.6, .8] } }) : null, hd = on > 0 ? witch("window", { x: wx, y: wy, k: 330, t, points: { on: 0 }, fing: { ang: -98 - 16 * tap, len: .8 }, tip: [wx - 62 + 22 * tap, lerp(960, 590, on) - 50 * tap] }) : null;
  const iron = [1, 2, 3, 4, 5].map((i) => { const u = lerp(.21, .91, i / 6), a = R.at([-.05, u, 1.12]), b = R.at([-.05, u, 1.98]); return `M${r1(a.x)},${r1(a.y)}L${r1(b.x)},${r1(b.y)}`; }).join("");
  const win = w ? `<clipPath id="${id}"><path d="M${q.map((p) => `${r1(p.x)},${r1(p.y)}`).join("L")}Z"/></clipPath><g clip-path="url(#${id})">${w.back}${w.front}<path d="${iron}" stroke="${NB.INK}" stroke-width="17" fill="none"/><path d="${iron}" stroke="${M.winBar}" stroke-width="10" fill="none"/>${hd.handsUnder}${hd.hands}</g>` : "";
  return wrap({ z: lerp(1.0, 1.05, ease(x.u)), at: [620, 960] }, R.back + win + R.mid + kids + R.front + paint(st, KISS.c) + R.light);
}
const pw = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };

// =====================================================================================================================================
// TIE: 12B, 13A
// =====================================================================================================================================
function s12B(x) {
  const s = x.s - (x.f0 - x.t0), t = x.t, R = NR.room("TIE", t, { lamp: .85 + flick(t), sheet: .2 }), f = MV.tie.at(s), [A, B] = f.people, [ax, ay, ak] = V.TIE.people.asha, c = cam(A, [ax - 10, ay, ak], 0);
  const w = (p) => c.px(p).slice(0, 2), wa = w(f.at.wristA), wb = w(f.at.wristB), rb = NX.ribbon({ wrists: [[...wa, 44], [...wb, 38]], k: ak, pull: seg(s, .05, .35), t });
  return wrap({ z: lerp(1.03, 1.08, ease(s / 1.27)), at: [560, 1150] }, R.back + R.mid + paint([A, B], c) + `<clipPath id="nbq12"><rect x="-200" y="1000" width="1500" height="1400"/></clipPath><g transform="translate(0 ${r1(235 - 8 * Math.sin(s * 1.5))})"><g clip-path="url(#nbq12)">${R.front}</g></g>` + rb.back + rb.front + R.light);
}
function s13A(x) {
  const s = x.s, t = x.t, W = (n) => x.word("L13", n) - x.t0, R = NR.room("TIE", t, { low: 1, lamp: .5 + flick(t), bar: 0 }), pa = R.at("pillowA"), rib = R.at("ribbon"), A = MV.bed.at(s + 1).people[0], ca = cam(A, [pa.x, pa.y, 330], 0);
  A.hide = { L: true, R: true }; A.face = { expr: "asleep", blink: 1 }; pose(A, { head: { yaw: 10, tilt: 12, nod: 4 }, breath: Math.sin(s * 1.7), breathAmp: .03 });
  const st = MV.peep.at(s + .5).people[0], c = floorCam(R, [1.36, .3], -118), kh = R.at("keyhole"); st.face = { expr: { name: "hope", mo: .02 }, look: [-.6, 0], blink: blinkAt(t, 3) };
  const tip = 12 * bump((s - W(0)) / .5) - 12 * bump((s - W(4)) / .5) + 5 * Math.sin(s * 3); pose(st, { pitch: 8, bend: 6, head: { yaw: 8, nod: 4, tilt: tip } });
  const h = c.px(solved(st).J.head); c.x += kh.x + 96 - h[0]; c.y += kh.y + 14 - h[1]; hold(st, "L", c, [kh.x + 2, kh.y + 112], { aim: [-.2, .95, 0], palm: [0, 0, -1], dz: -.1, pole: [.7, -1, 0] }); hold(st, "R", c, [kh.x + 78, kh.y + 150], { aim: [-.2, .95, 0], palm: [0, 0, -1], dz: 0, pole: [.7, -1, 0] });
  return wrap({ z: lerp(1.0, 1.06, s / 1.57), at: [600, 1100], dy: -100 }, R.back + `<g id="nbm13">${R.mid}</g>` + paint(st, c, { dir: -1, col: E.pointG }) + `<clipPath id="nbq13"><rect x="-200" y="1150" width="1500" height="1400"/></clipPath><g clip-path="url(#nbq13)"><use href="#nbm13"/></g>` + paint(A, ca) + R.front + NX.ribbonEmpty({ x: rib.x + 120, y: rib.y - 118, k: 330 }).svg + R.light);
}

// 21: blows on the door in the rain; he runs, she catches him round the chest
const CATCH = N.catchBack({ a: ASHA, b: RAVI, hit: .75 });
function s21(x) {
  const s = x.s, t = x.t, W = (n) => x.word("L20", n), hits = [x.t0 + .02, x.t0 + .5, x.t0 + .92, W(6) + .02, W(8) - .02], last = hits.filter((h) => h <= t).pop() ?? 0, a = t - last;
  const R = NR.room("ROOM", t, { bar: 0, lamp: .8 + flick(t) - .12 * Math.exp(-a * 8), hits, flash: Math.max(0, .7 - Math.abs(s - 2.35) * 5) }), f = CATCH.at(s), [A, B] = f.people, c = floorCam(R, [1.2, .95], 44, { zoom: 1.5 });
  B.pos = add(B.pos, mv(Ry(-44), [.15, -.09, 0])); B.zBias = 1;   // he stays in front of her for the whole shot
  A.face = { expr: ex(s, [[0, "hushFear"], [1.3, "doubt", .4], [2.7, { name: "tearfulHope", ms: -.1 }, .4]]), look: [.85, -.15], blink: blinkAt(t, 2) }; B.face = { expr: ex(s, [[0, { name: "joy", mo: .05 }], [.8, { name: "sad", mo: .04, open: 1.1 }, .3]]), look: [.85, -.15], blink: blinkAt(t, 6) };
  pose(A, { head: { yaw: A.pose.head.yaw + 12, nod: -4 } }); pose(B, { head: { yaw: B.pose.head.yaw + 14, nod: B.pose.head.nod - 4 } });
  A.hide = { L: true };   // her far arm stays behind him: one arm round his chest is what we see
  const sh = 10 * Math.exp(-a * 9) * Math.sin(a * 55);
  return wrap({ z: lerp(1.12, 1.18, ease(x.u)), at: [640, 1080], dy: 40 + sh }, R.back + R.mid + R.front + contact(A, c) + paint([A, B], c) + R.light);
}

// ================================================================ the shots
const DRAW = { 4: s4, "9A": s9A, 11: s11, "12B": s12B, "13A": s13A, 15: s15, 16: s16, 21: s21, 22: s22, "23A": s23A, "23B": s23B, 24: s24, "25A": s25A, "25B": s25B };
export const HAS = Object.keys(DRAW).map((k) => (/^\d+$/.test(k) ? +k : k));
export function draw(shot, t, x) { resetIds(); const f = DRAW[`${shot}${x.framing ?? ""}`] ?? DRAW[shot]; return f ? f({ ...x, t }) : ""; }

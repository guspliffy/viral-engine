// Come tomorrow (Nale Ba): MOM, shots 10, 12A, 18, 19, 20, 26, 27, 28. SC (Opus 5.6), 23 Dec 2026.
// ============================== USAGE ==============================
//   import * as SC from "./legend-nb-scene-mom.mjs";      the board does NB.resetIds() + NB.mood() first and adds grade, vignette, grain, captions
//   SC.draw(shot, t, x) -> svg body.   SC.HAS = the shots that stand.   x = the board's kit (kitAt): x.s seconds in the shot, x.d its length, x.word(id, n), x.voEnd(id), x.talk(id, t)
//   Each shot = numbers typed from SHOT-SPEC (tk = eased keys [[s, value], ...]) -> set (legend-nb-lane / -room), people (movement base), witch, light.
//   Times fit the sounds of nale-ba-mix.mjs (10: chalk to 1.1, tap 3.2; 20: drops .3 .7, rain 1.0, splats 1.4 2.15; 27: clink .55, finger 1.0; 28: latch 1.53).
// Pure functions of x. No random, no clock.
// ===================================================================
import * as NB from "./legend-nb-look.mjs";
import * as NP from "./legend-nb-plan.mjs";
import * as LN from "./legend-nb-lane.mjs";
import * as NR from "./legend-nb-room.mjs";
import * as NX from "./legend-nb-props.mjs";
import { makeAsha, makeRavi, makeMom, camAt } from "./folklore/base/people/nale-ba.mjs";
import { NB_MOVES as N } from "./folklore/base/moves-nale-ba.mjs";
import { MOVES, blendReach } from "./folklore/base/moves.mjs";
import { scene, reach, within, solved } from "./folklore/base/figure.mjs";
import { mv, Ry, add } from "./kit/skeleton.mjs";
import { blinkAt } from "./folklore/cast/nb-heads.mjs";
import { witch, dragged } from "./folklore/cast/nale-ba-witch.mjs";
const { M, E, INK, clamp, lerp, hash, mix } = NB, r1 = (v) => Math.round(v * 10) / 10, V = NP.VIEWS;

// ---------- time
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => ease((t - a) / (b - a));
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
function ex(t, K, dur = 0.24) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const u = (t - K[i][0]) / (K[i][2] ?? dur); return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const bump = (u) => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u));

// ---------- the people (once)
const ASHA = makeAsha(), RAVI = makeRavi(), MOM = makeMom({ bag: true }), MOM2 = makeMom({ bag: true });
const MV = { stand: MOVES.stand({ a: ASHA }), standR: MOVES.stand({ a: RAVI }), proud: [0, 1, 2, 3].map((n) => N.proud({ a: ASHA, n })) };

// ---------- light on people: a hard-edged violet shadow side, a thin rim on the light's side (dir 1 = light from screen right); cast [dx, dy] = their shadow on the wall behind them
function lit(svg, o = {}) {
  if (!svg) return ""; const id = NB.uid("l"), dir = o.dir ?? 1, w = o.w ?? 4, sh = (o.sh ?? 16) * dir;
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-160" y="-160" width="1400" height="2240" color-interpolation-filters="sRGB">` +
    `<feOffset in="SourceAlpha" dx="${r1(sh)}" dy="${r1(-Math.abs(sh) * 0.4)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="b"/><feFlood flood-color="${o.dark ?? "#2a1a5c"}" flood-opacity="${o.amt ?? 0.42}"/><feComposite in2="b" operator="in" result="s"/>` +
    `<feMorphology in="SourceAlpha" operator="erode" radius="${o.ink ?? 6}" result="e"/><feOffset in="e" dx="${-w * dir}" dy="${r1(w * 0.4)}" result="eo"/><feComposite in="e" in2="eo" operator="out" result="r"/><feFlood flood-color="${o.col ?? mix(E.flame, E.flameCore, .45)}" flood-opacity="${o.rim ?? 0.8}"/><feComposite in2="r" operator="in" result="rr"/>` +
    (o.cast ? `<feOffset in="SourceAlpha" dx="${o.cast[0]}" dy="${o.cast[1]}" result="co"/><feFlood flood-color="${o.dark ?? "#2a1a5c"}" flood-opacity="${o.castA ?? .3}"/><feComposite in2="co" operator="in" result="cs"/>` : "") + `<feMerge>${o.cast ? '<feMergeNode in="cs"/>' : ""}<feMergeNode in="SourceGraphic"/><feMergeNode in="s"/><feMergeNode in="rr"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`;
}
const cam = (st, at, yaw, o = {}) => camAt(st, at, { yaw, lt: 1, ...o });
const paint = (people, c, o) => lit((o?.under ?? "") + scene(Array.isArray(people) ? people : [people], o?.solids ?? [], c).svg, { sh: 0.05 * c.k, ink: Math.max(3, 0.02 * c.k), w: Math.max(2.4, 0.012 * c.k), ...o });
const onScreen = (c, [sx, sy], z = 0) => { const x = (sx - c.x) / c.k, y = (c.y + z * c.k * c.tilt - sy) / c.k; return mv(Ry(-c.yaw), [x, y, z]); };
const pose = (st, o) => { st.pose = { ...st.pose, ...o, head: { ...st.pose.head, ...o.head } }; st._s = null; return st; };
const wrap = (s, body) => `<g transform="${NP.push(s.z ?? 1, s.at ?? [540, 960], s.dx ?? 0, s.dy ?? 0)}">${body}</g>`;
// a thing in one hand, drawn directly under that hand
const held = (id, who, S, ends, svg) => ({ id, by: `${who.id}.${S}`, ends: [ends], z: () => 0, sign: () => 0, inside: () => 0, blocks: [], svg });
const contact = (st, c, w = .9) => { const J = solved(st).J, a = c.px(J.ballL), b = c.px(J.ballR); return NX.shadowUnder((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + .04 * c.k, Math.abs(a[0] - b[0]) + w * c.k); };
const poly = (P) => "M" + P.map((p) => `${r1(p[0])},${r1(p[1])}`).join("L") + "Z";

// =====================================================================================================================================
// 10 EVE: the warm lesson below, the listener above
// =====================================================================================================================================
const T10 = { turn: 1.02, tap: 3.18 };
function s10(x) {
  const s = x.s, t = x.t, go = x.word("L10", 9) - x.t0, S = LN.lane("EVE", t, { strokes: lerp(.4, 1, clamp(s / T10.turn)), marks: 2, wind: .15, dust: 0 });
  const mAt = [578, 960, 205], W1 = LN.pen(S, .9999);
  const mvm = (o) => N.chalkTeach({ a: MOM, b: ASHA, turn: T10.turn, tap: T10.tap, bx: 1.5, bz: 1.35, ...o });
  const c = cam(mvm({}).at(2.3).people[0], mAt, 8), to = onScreen(c, W1, 0), from = onScreen(c, LN.pen(S, .4), 0), f = mvm({ from, to }).at(s), [A, B] = f.people;
  if (s < T10.turn) { const p = onScreen(c, LN.pen(S, lerp(.4, 1, clamp(s / T10.turn))), 0), d = mv(Ry(-c.yaw), [-.5, .42, -.75]), l = Math.hypot(...d), w = within(A, "R", { p: p.map((v, i) => v - d[i] / l * .1), aim: d, palm: mv(Ry(-c.yaw), [-.5, -.6, -.4]), pose: "button", pole: [.7, -1, 0], tip: p }); reach(A, "R", w.p, w); f.at.chalk = p; }
  if (A.swing?.skirt) A.swing = { ...A.swing, skirt: { ...A.swing.skirt, tw: A.swing.skirt.tw * .4 } };   // a turn on the spot, no dance
  const tp = f.at.chalk, h = solved(A).J.wristR;
  A.face = { ...A.face, expr: ex(s, [[0, "loving"], [T10.turn, "serious", .3], [2.75, "playful", .3], [3.6, "loving", .5]]), talk: x.talk("L10", t), light: -1 };
  B.face = { ...B.face, expr: ex(s, [[0, "calm"], [1.5, "nod", .4], [T10.tap, { name: "happyShut", ms: .4 }, .08], [T10.tap + .3, "nod", .3], [T10.tap + .9, "proud", .5]]), look: [tk(s, [[0, -.85], [T10.turn + .1, -.85], [T10.turn + .5, -.5]]), tk(s, [[0, -.05], [T10.turn + .1, -.05], [T10.turn + .5, -.45]])], nose: { chalk: s > T10.tap ? 1 : 0 }, light: -1 };
  const ck = held("chalk", MOM, "R", [h, tp], (cc) => { const a = cc.px(tp), b = cc.px(h); return NX.chalk({ x: a[0], y: a[1], k: 200, len: .26, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3, dust: s < T10.turn || Math.abs(s - T10.tap - .15) < .15 ? 1 : 0, t }).svg; });
  // the listener on the roof: first only a yellow hump behind the ridge; then the head pulls her over it, down to the eaves
  const q = (l) => dragged(s, [[0, 0], [go - .15, .5, .6], [go + .8, 1, .8]], l), u = q(.1), [wx, wy, wk] = V.EVE.people.witch, up = q(0), oy = lerp(132, 6, clamp(up * 1.6)), clipY = up <= 0 ? 497 : lerp(497, 1100, clamp(up * 2.2)), id = NB.uid("r");
  const w = witch("roof", { x: wx + 40, y: wy + oy, k: wk, u: lerp(.1, 1, u), t, points: { on: seg(s, go + .1, go + .5), size: 1.7, look: [-.4, .9] }, rim: [-.4, -1], trail: [0, -22 * (q(.1) - q(.37))] });
  return wrap({ z: lerp(1, 1.045, ease(x.u)), at: [560, 900] }, S.back + `<clipPath id="${id}"><rect x="-200" y="-300" width="1500" height="${r1(clipY + 300)}"/></clipPath><g clip-path="url(#${id})">${lit(w.back + w.front + w.handsUnder + w.hands, { dir: -1, sh: 9, ink: 4, w: 3, amt: .5, col: M.sky2 })}</g>` + S.mid + paint([B, A], c, { solids: [ck], dir: -1, sh: 13, col: M.sky2, rim: .85, amt: .34, cast: [58, 26], castA: .26, dark: "#3a1a48" }) + S.front + S.light);
}
const longShadow = (st, c, l = 3.2) => { const J = solved(st).J, a = c.px(J.ballL), b = c.px(J.ballR), x = (a[0] + b[0]) / 2, y = Math.max(a[1], b[1]), k = c.k; return `<path d="${poly([[x - .5 * k, y - .06 * k], [x + .3 * k, y - .16 * k], [x + l * k, y - .5 * k], [x + (l + .3) * k, y - .34 * k], [x + .5 * k, y + .12 * k], [x - .4 * k, y + .1 * k]])}" fill="#3a1a48" opacity=".42"/>`; };

// =====================================================================================================================================
// 12A LANE in gold: she walks up the lane away from us, turns once and waves
// =====================================================================================================================================
const W12 = N.umbrellaWalk({ a: MOM, turn: .3, stay: .5 });
function s12A(x) {
  const s = x.s, t = x.t, S = LN.lane("LANE", t, {}), f = W12.at(s), st = f.people[0], f0 = W12.at(.5), [mx, my, k] = V.LANE.people.mom;
  const c = cam(f0.people[0], [mx - 20, my + 90, k * 1.12], 152, { tilt: .5 }); st.face = { ...st.face, light: -1 };
  return wrap({ z: lerp(1.0, 1.05, x.s / 1.13), at: [540, 1000] }, S.back + longShadow(st, c, 4.6) + contact(st, c) + paint(st, c, { dir: -1, sh: 5, col: M.sky2, amt: .34 }) + S.mid + S.front + S.light);
}

// =====================================================================================================================================
// 18 MARKS: four nights, one camera
// =====================================================================================================================================
function s18(x) {
  const s = x.s, t = x.t, n = Math.min(3, Math.floor(s / .75 + 1e-6)), q = s - n * .75, S = LN.lane("MARKS", t, { marks: [5, 9, 15, 20][n], markU: n ? clamp(q / .13) : 1 }), st = MV.proud[n].at(q + .3).people[0];
  const [ax, ay, ak] = V.MARKS.people.asha, c = cam(MV.proud[0].at(1).people[0], [ax, ay + 40, ak], -8);
  pose(st, { head: { yaw: st.pose.head.yaw + (n === 0 ? 0 : 0) } }); st.face = { ...st.face, light: -1 };
  // the moon goes on: the roof's shadow and one slanting patch of light stand elsewhere every night
  const mx = [-260, 20, 330, 640][n], L = poly([[mx, 420], [mx + 330, 420], [mx + 620, 2060], [mx + 60, 2060]]), D = poly([[-140, 420], [1220, 420], [1220, [640, 590, 540, 500][n]], [-140, [540, 560, 590, 620][n]]]);
  return wrap({ z: lerp(1.0, 1.04, x.u), at: [480, 1000] }, S.back + `<path d="${D}" fill="#2a1a5c" opacity=".2"/><path d="${L}" fill="${M.moonC}" opacity=".18"/>` + S.mid + paint(st, c, { dir: -1, sh: 20, col: M.moonC, rim: .9, cast: [96, 44], castA: .24 }) + S.front + S.light);
}

// =====================================================================================================================================
// 19 DUSK: the promise under the red umbrella
// =====================================================================================================================================
const W19 = N.umbrellaWalk({ a: MOM, turn: 1.2, stay: 1.0 }), WAVE = MOVES.wave ? MOVES.wave({ a: RAVI, stay: true }) : MV.standR;
function s19(x) {
  const s = x.s, t = x.t, bolt = s > 2.5 && s < 2.7 ? (s < 2.57 ? 1 : s < 2.6 ? .35 : .85) : 0, gust = .35 + .65 * bump((s - 1.1) / 1.1), S = LN.lane("DUSK", t, { open: .3, wind: gust, bolt: bolt * .35, marks: 0 });
  const f = W19.at(s), st = f.people[0], f0 = W19.at(1.6), [mx, my, k] = V.DUSK.people.mom, c = cam(f0.people[0], [mx - 105, my + 50, k * .87], -128); st.face = { ...st.face, expr: ex(s, [[0, "hurry"], [1.2, "smileBack", .35], [2.2, "hurry", .4]]), talk: x.talk("L18", t), light: 1 };
  const g = c.px(f.at.grip), g2 = c.px(add(f.at.grip, f.at.shaft)), ang = Math.atan2(g2[0] - g[0], g[1] - g2[1]) * 57.3, U = NX.umbrella({ x: g[0], y: g[1], k: 145, ang: clamp(ang, -40, 40) * .5 + 6 * gust, view: "side", wind: gust, t });
  const um = held("umb", MOM, "R", [f.at.grip, add(f.at.grip, f.at.shaft)], () => U.svg);
  const [ax, ay, ak] = V.DUSK.people.asha, [rx, ry, rk] = V.DUSK.people.ravi, A = MV.stand.at(s + 1).people[0], B = WAVE.at(s + .5).people[0], ca = cam(MV.stand.at(1).people[0], [ax, ay, ak], -32), cb = cam(MV.standR.at(1).people[0], [rx, ry, rk], -28);
  A.face = { expr: "worried", look: [-.8, 0], blink: blinkAt(t, 3), light: 1 }; B.face = { expr: "hope", look: [-.8, 0], blink: blinkAt(t, 5), light: 1 };
  // for these frames something bent stands on their own roof, black against the lit sky
  let far = ""; if (bolt > .5) { const id = NB.uid("k"), w = witch("read", { x: 812, y: 468, k: 80, t, tip: [905, 585], points: { on: 0 }, flip: false }), p = w.at; far = `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix values=".2 0 0 0 .03 0 .2 0 0 .02 0 0 .24 0 .08 0 0 0 1 0"/></filter><g filter="url(#${id})">${w.back + w.front + w.handsUnder + w.hands}</g>` + [p.hole1, p.hole2].map((q) => (q ? `<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="5" fill="${E.point}"/>` : "")).join(""); }
  return wrap({ z: lerp(1, 1.045, x.u), at: [560, 1050] }, S.back + far + contact(A, ca) + contact(B, cb) + paint(A, ca, { dir: 1, sh: 6 }) + paint(B, cb, { dir: 1, sh: 6 }) + S.mid + contact(st, c) + U.back + paint(st, c, { solids: [um], dir: -1, sh: 15, col: mix(M.sky2, "#ffffff", .35), amt: .4 }) + U.front + S.front + S.light);
}

// =====================================================================================================================================
// 20, 28: the words' camera (z 1, nothing shifted: COME lies on the same pixels as in 2)
// =====================================================================================================================================
const splash = (x0, y0, k, u, seed, c) => { if (u <= 0 || u >= 1) return ""; let d = "", e = ""; for (let i = 0; i < 9; i++) { const vx = (hash(seed + i) - .5) * 2.6 * k, vy = (1.1 + 1.5 * hash(seed + i * 3)) * k, q = u, X = x0 + vx * q, Y = y0 - vy * q * 1.6 + 2.6 * k * q * q, X1 = x0 + vx * (q - .07), Y1 = y0 - vy * (q - .07) * 1.6 + 2.6 * k * (q - .07) ** 2; d += `M${r1(X1)},${r1(Y1)}L${r1(X)},${r1(Y)}`; } e = `<ellipse cx="${r1(x0)}" cy="${r1(y0)}" rx="${r1((.2 + 1.1 * u) * k)}" ry="${r1((.05 + .24 * u) * k)}" fill="none" stroke="${c}" stroke-width="${r1(5 * (1 - u) + 1)}" opacity="${r1((1 - u) * 10) / 10}"/>`; return `<path d="${d}" stroke="${c}" stroke-width="${r1(.075 * k * (1.2 - u))}" stroke-linecap="round" fill="none" opacity="${r1((1 - u * u) * 10) / 10}"/>${e}`; };
const falling = (px, y1, s, at, c) => { const u = (s - at + .16) / .16; return u <= 0 || u >= 1 ? "" : `<path d="M${r1(px + 6)},${r1(lerp(-300, y1, u) - 190)}L${r1(px)},${r1(lerp(-300, y1, u))}" stroke="${c}" stroke-width="13" stroke-linecap="round"/>`; };
// water jumps up from the step against the lower word
function spray(s, from, a = 1) {
  let d = "", b = ""; for (let i = 0; i < 46; i++) { const T = .5 + .3 * hash(i * 3.3), n = Math.floor((s - from) / T + hash(i)), t0 = from + (n - hash(i)) * T, u = (s - t0) / T; if (t0 < from || s < from || hash(i * 7 + n * 3.1) > a) continue; const h = 260 + 330 * hash(i * 5 + n), x0 = 20 + 1040 * hash(i * 11 + n * 2.3), vx = (hash(i * 13 + n) - .5) * 110, P = (q) => [x0 + vx * q, 1760 - h * 4 * q * (1 - q)], p = P(u), q = P(Math.max(0, u - .07)); if (i % 3) d += `M${r1(q[0])},${r1(q[1])}L${r1(p[0])},${r1(p[1])}`; else b += `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r1(3 + 3 * hash(i))}"/>`; }
  return `<path d="${d}" stroke="${M.wetL}" stroke-width="5" stroke-linecap="round" fill="none" opacity=".85"/><g fill="${M.moonC}" opacity=".9">${b}</g>`;
}
function s20(x) {
  const s = x.s, t = x.t, rn = seg(s, 1.0, 1.5), run = .15 * tk(s, [[1.35, 0], [2.0, .45], [x.d, 1]]), S = LN.lane("WORDS", t, { rain: rn * .9, wet: Math.max(seg(s, 1.0, 1.9), 0), run, crack: .45, lamp: .8 });
  let one = falling(700, 1790, s, .3, M.moonC) + splash(700, 1790, 130, (s - .3) / .45, 3, M.wetL) + falling(388, 1210, s, .7, M.moonC) + splash(388, 1210, 95, (s - .7) / .4, 8, M.wetL);
  if (s > .3) one += `<ellipse cx="700" cy="1792" rx="46" ry="11" fill="${M.stepD}" opacity="${r1(8 * (1 - rn)) / 10}"/>`;
  if (s > .7) { const l = 210 * clamp((s - .7) / .9) ** .8; one += `<path d="M388,1210v${r1(l)}" stroke="${M.wetL}" stroke-width="9" stroke-linecap="round" opacity=".55"/><circle cx="388" cy="${r1(1210 + l)}" r="8" fill="${M.moonC}" opacity=".9"/>`; }
  for (let i = 0; i < 26; i++) { const T = .42, a = 1.0 + .02 * i + .1 * hash(i), n = Math.max(0, Math.floor((s - a) / T)), u = (s - a - n * T) / T; if (s > a) one += splash(30 + 1020 * hash(i * 7 + n * 13), i % 2 ? 1785 + 60 * hash(i + n) : 1690 * hash(i * 3 + n * 5), i % 2 ? 42 : 26, u, i + n, M.wetL); }
  return wrap({ z: lerp(1, 1.05, ease((s - .3) / 2.5)), at: [540, 1240] }, S.back + S.mid + one + spray(s, 1.1, .3 + .7 * seg(s, 1.3, 1.6)) + sheet(t, rn * .9) + S.front + S.light);
}
// what stands behind the open door: the room we know, seen from the step (the camera of EYES): terracotta wall in lamp light from the left, the quilt's edge, her red umbrella on the floor. Dark toward us
function beyond(t, mood) {
  NB.mood("warm"); const R = NR.room("EYES", t, { lamp: .75, rain: 0 }), U = NX.umbrella({ view: "lying", x: 830, y: 1640, k: 122, ang: -8, wet: 1, t }), id = NB.uid("by"), dk = mix(M.rfloorD, E.ink, .7);
  const s = `<g transform="translate(165 -215)">${R.back + R.mid + R.front + R.light}</g>` + NX.shadowUnder(800, 1644, 330) + U.back + U.svg + U.front + `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="${dk}" stop-opacity="0"/><stop offset="1" stop-color="${dk}" stop-opacity=".6"/></linearGradient><path d="M-40-100H1140V1800H-40Z" fill="url(#${id})"/><path d="M880-100H1140V1800H820Q900 900 880-100Z" fill="${dk}" opacity=".2"/>`;
  NB.mood(mood); return s;
}
function s28(x) {
  const s = x.s, t = x.t, all = x.word("L26", 3) - x.t0, open = .6 * (1 - tk(s, [[.08, 0], [.7, .45], [all - .08, .985], [all + .02, 1]])), S = LN.lane("WORDS", t, { inside: open > .004 ? beyond(t, x.mood) : "", rain: .75, wet: 1, run: 1, open, lamp: lerp(1, .55, seg(s, .3, all)), crack: .5 * (1 - seg(s, all, all + .5)) });
  const a = S.at("leafTR"), b = S.at("leafBR"), y = 1180, v = (y - a[1]) / (b[1] - a[1]), ex0 = lerp(a[0], b[0], v), u = clamp((s - (all - .5)) / .42), w = u < 1 ? witch("edge", { x: ex0, y, k: lerp(250, 330, seg(s, .1, all)), u, t }) : null;
  const j = s > all ? 5 * Math.exp(-(s - all) * 10) * Math.sin((s - all) * 60) : 0;
  return wrap({ dy: j }, S.back + S.mid + (w ? w.back + w.front + w.handsUnder + w.hands : "") + spray(s + 3, 0, .8) + sheet(t, .6) + S.front + S.light);
}

// rain that falls before everything: long bright streaks, a heavier one now and then
function sheet(t, a, seed = 1) { let d = "", e = ""; for (let i = 0; i < 54; i++) { const T = .24 + .14 * hash(seed + i), q = t / T + hash(seed + i * 3), n = Math.floor(q), u = q - n, x0 = -60 + 1240 * hash(i * 7.7 + n * 1.3 + seed), l = 120 + 170 * hash(i + seed), y = lerp(-320, 2050, u); if (hash(i * 5.1 + n) > a) continue; const m = `M${r1(x0 - y * .07)},${r1(y)}l${r1(-l * .07)},${r1(l)}`; if (i % 5) d += m; else e += m; } return `<g fill="none" stroke-linecap="round" stroke="${M.wetL}"><path d="${d}" stroke-width="3.5" opacity=".42"/><path d="${e}" stroke-width="6" opacity=".5"/></g>`; }

// =====================================================================================================================================
// 26, 27 HUG: one camera, behind Asha
// =====================================================================================================================================
const HG = { run: N.runIn({ a: ASHA, from: 3, time: .95 }), hug: N.hugBack({ a: ASHA }), fear: N.horror({ a: RAVI, at: 2.45 }) };
const warmLit = (svg, k, o) => lit(svg, { dir: -1, sh: .05 * k, ink: Math.max(3, .02 * k), w: Math.max(2.4, .012 * k), ...o });
function ravi27(f) { const [x, y, k] = V.HUG.people.ravi, st = f.people[0], c = cam(HG.fear.at(0).people[0], [x, y, k], 24); return contact(st, c) + paint(st, c, { dir: -1, sh: 9 }); }
// pinholes between braid, collar and arm would catch the rim light as little squares: closed from behind
const plug = (st, c) => { const J = solved(st).J, n = c.px(J.neck), q = c.px(J.chest), e = ["L", "R"].map((S) => l2(c.px(J["elbow" + S]), q, .4)); return `<circle cx="${r1(n[0])}" cy="${r1(n[1])}" r="${r1(.12 * c.k)}" fill="${M.hairS}"/>` + e.map((p) => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r1(.13 * c.k)}" fill="${M.dressD}"/>`).join(""); }, l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function s26(x) {
  const s = x.s, t = x.t, op = tk(s, [[0, .12], [.2, 1]]) - .05 * bump((s - .2) / .3), sway = Math.sin(s * 2.4), R = NR.room("HUG", t, { open: op, bar: null, lamp: .7, rain: 1, flash: 0 });
  const wx = 800 + 3 * sway, wy = 706, wk = 188, grip = [wx + 1.04 * wk, wy + .8 * wk + 3 * Math.sin(s * 3)], w = witch("asMom", { x: wx, y: wy, k: wk, t, open: seg(s, .16, .58), grip, talk: 0, trail: [10 * bump(s / .7), 0] });
  const U = NX.umbrella({ x: grip[0], y: grip[1], k: 122, ang: -25, open: .8, view: "front", wet: 1, wind: .25, t }), id = NB.uid("d");
  const mt = clamp(s - .12, 0, 9), f = HG.run.at(mt), st = f.people[0], g = clamp(mt / .95), c = cam(HG.run.at(2).people[0], [lerp(330, 752, g), lerp(1120, 1046, g), lerp(300, 212, g)], 172);
  const wd = seg(mt, .22, .42); if (wd > 0) for (const S of ["L", "R"]) { const h = st.hands[S], z = { p: add(h.target, mv(Ry(st.yaw ?? 0), [(S === "L" ? .42 : -.42) * wd, .06 * wd, -.1 * wd])), aim: h.aim, palm: h.palm ?? [0, 0, 1], pose: h.pose, pole: [1, -.8, 0] }, w = within(st, S, z); reach(st, S, w.p, w); }   // open wide: no forearm lies over its own sleeve
  const hg = clamp((mt - .7) / .46); if (hg > 0) { const H = HG.hug.at(0).people[0]; for (const S of ["L", "R"]) { const h = st.hands[S], z = H.hands[S], B = { p: z.target, aim: z.aim, palm: z.palm ?? [0, 0, 1], pose: z.pose, pole: [1, -.45, 0] }; if (hg >= 1) { const w = within(st, S, B); reach(st, S, w.p, w); } else blendReach(st, S, { p: h.target, aim: h.aim, palm: h.palm ?? [0, 0, 1], pose: h.pose, pole: [1, -.5, 0] }, B, ease(hg), { arc: 0, via: mv(Ry(st.yaw ?? 0), [S === "L" ? .12 : -.12, .05, .15]) }); } }   // her arms go round Mom: never a stump
  st.face = { ...st.face, talk: x.talk("L24", t) };
  const rv = HG.fear.at(0).people[0]; rv.face = { expr: "serious", look: [.8, -.1], blink: blinkAt(t, 4), light: -1 }; const [rx, ry, rk] = V.HUG.people.ravi, rc = cam(HG.fear.at(0).people[0], [rx, ry, rk], 40);
  return wrap({ z: lerp(1, 1.05, ease(s / .9)) + .09 * seg(s, .8, 2.1), at: [760, 930] }, R.back + R.mid + contact(rv, rc) + paint(rv, rc, { dir: -1, sh: 9 }) + `<clipPath id="${id}b"><rect x="-200" y="-100" width="${r1((op < .97 ? R.at("crack").x : 1300) + 200)}" height="2200"/></clipPath><g clip-path="url(#${id}b)">${U.back}${NX.shadowUnder(wx, 1545, 360)}${warmLit(w.back + w.front + w.handsUnder + U.svg + w.hands, wk)}${U.front}</g>` + contact(st, c) + paint(st, c, { dir: -1, under: hg >= 1 ? plug(st, c) : "" }) + R.front + R.light);
}
function s27(x) {
  const s = x.s, t = x.t, dn = -46 * (1 - seg(s, 0, .34)) + 3 * Math.sin(s * 1.9), [wx, wy, wk] = V.HUG.people.witch, [ax, ay, ak] = V.HUG.people.asha;
  const um = NX.umbrella({ view: "lying", x: 945, y: 1190 - 26 * bump(s / .22), k: 105, wet: 1, ang: 10 * Math.exp(-s * 5) * Math.sin(s * 16), t }), R = NR.room("HUG", t, { open: 1, bar: null, lamp: .7, rain: 1, outside: um.back + um.svg + um.front });
  const rv = HG.fear.at(s); rv.people[0].face = { ...rv.people[0].face, expr: ex(s, [[0, "serious"], [1.15, { name: "startled", mo: .02 }, .3], [2.36, "horror", .15]]), look: [tk(s, [[0, .8], [1.1, .8], [1.3, .9]]), tk(s, [[0, -.1], [1.1, -.1], [1.3, .15]])], light: -1 };
  const f = HG.hug.at(s + .5), st = f.people[0], c = cam(HG.hug.at(3).people[0], [ax, ay, ak], 172); c.y += dn * .8; st.face = { ...st.face, light: -1 };
  const bk = c.px(f.at.back), sp = f.at.spine.map((p) => c.px(p)), on = [bk[0] + 12, bk[1] + 62], tip = [sp[5][0] - 2, sp[5][1] - 84];
  const w = witch("kneelHug", { x: wx, y: wy + dn, k: wk, t, on, tip, fing: { size: 1.42, drops: 1 }, hand: dragged(s, [[0, 0], [.12, 1, .46]]), unroll: dragged(s, [[0, 0], [.62, 1, .46]]), talk: Math.min(.36, .5 * x.talk("L25", t)), smile: lerp(.75, 1, seg(s, 2.1, 2.7)) });
  // two or three thin chalk runs start at THE FINGER and wander down the green dress, slowly, under the hand
  let run = ""; for (const [u0, dx, L, a, wd, sd] of [[.6, -17, 440, 1.0, 6.5, 1], [.42, 19, 330, 1.45, 6, 5], [.25, -30, 250, 2.0, 8, 9]]) { const l = L * clamp((s - a) / 3.4) ** .75, p0 = [lerp(on[0], tip[0], u0) + 24, lerp(on[1], tip[1], u0)]; if (l < 5) continue; const n = Math.ceil(l / 22), P = Array.from({ length: n + 1 }, (_, i) => { const y = l * i / n; return [p0[0] + (dx - 24) * ease(y / 90) + 11 * Math.sin(y * .021 + sd) - 11 * Math.sin(sd) + 5 * Math.sin(y * .057 + sd * 2), p0[1] + y]; }), z = P[n]; run += `<path d="M${P.map((p) => `${r1(p[0])},${r1(p[1])}`).join("L")}" fill="none" stroke="${M.chalkW}" stroke-width="${wd}" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${r1(z[0])}" cy="${r1(z[1])}" r="${r1(wd * .85)}" fill="${M.chalkW}"/>`; }
  run = `<g opacity=".88">${run}</g>`;
  return wrap({ z: lerp(1, 1.1, seg(s, .3, 1.5)) + .035 * ease(s / x.d), at: [175, 1230] }, R.back + R.mid + ravi27(rv) + warmLit(w.back, wk, { sh: 14 }) + paint(st, c, { dir: -1, under: plug(st, c) }) + run + warmLit(w.front, wk, { sh: 12 }) + warmLit(w.handsUnder, wk, { sh: 7 }) + w.hands + R.front + R.light);
}

const DRAW = { 10: s10, "12A": s12A, 18: s18, 19: s19, 20: s20, 26: s26, 27: s27, 28: s28 };
export const HAS = Object.keys(DRAW).map((k) => (/^\d+$/.test(k) ? +k : k));
export function draw(shot, t, x) { return (DRAW[`${shot}${x.framing ?? ""}`] ?? DRAW[shot])({ ...x, t }); }

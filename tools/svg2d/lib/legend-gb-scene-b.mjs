// Nobody touches her neck: THE FILM, shots 17-34 (SB). Set, people, light and movement of every shot; the board adds mood, grade, vignette, grain, captions. 24 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots that stand; HITS = seconds in the shot of every moment a sound belongs to (the drawing uses the same numbers through h(shot, x, name)); draw(shot, t, x) -> svg body. One function per framing in SHOTS, all states pure functions of x.s.
// ===================================================================
import { readFileSync } from "node:fs";
import * as GB from "./legend-gb-look.mjs";
import * as GP from "./legend-gb-plan.mjs";
import * as RO from "./legend-gb-rooms.mjs";
import * as GO from "./legend-gb-outside.mjs";
import * as PR from "./legend-gb-props.mjs";
import * as PP from "./legend-gb-people.mjs";
import * as SC from "./legend-gb-scarf.mjs";
import * as GR from "./legend-gb-grip.mjs";
import { claraBack, claraFront, lag, turnSteps, breathAt } from "./folklore/cast/clara.mjs";

export const HAS = [];
const word = (x, id, n) => x.word(id, n) - x.t0, vo = (x, id) => x.voEnd(id) - x.t0;
export const HITS = {
  17: { stroke1: 0.12, push1: 0.66, stroke2: 0.92, push2: 1.46, stroke3: 1.72, push3: 2.2, stroke4: (x) => f0(x, 17, "B") + 0.06, leaf: (x) => f0(x, 17, "B") + 0.72 },      // stroke = the brush goes down (.5 s), push = two fingers put the chin back
  18: { stick: 0.14, pull: 0.36, catch: 0.86, brush: 0.98, land: 1.4 },                                                 // brush = it leaves the hair, land = it hits the boards
  19: { sink: (x) => word(x, "L17", 0) + 0.06, rest: (x) => vo(x, "L17") + 0.5 },
  20: { breath1: 0.35, see: (x) => f0(x, 20, "B"), close: (x) => f0(x, 20, "B") + 0.75, breath2: (x) => f0(x, 20, "B") + 1.0 },
  21: { candle: 0.3, sit: 1.15, collar: 1.75, fold: 2.75 },
  22: { sigh: (x) => vo(x, "L20") - 0.02, hug: (x) => vo(x, "L20") - 0.2, find: (x) => vo(x, "L20") + 0.75 },
  23: { loop1: 0.2, loop2: 0.8, slide: 1.36, scarfdown: 2.02, marks: 2.02 },
  24: { turn1: 0.5, stop1: 0.78, turn2: 1.0, stop2: 1.28, turn3: 1.5, stop3: 1.78, turn4: 2.0, stop4: 2.28, turn5: 2.5, stop5: 2.78, sink: 2.96, land: 3.56 },
  25: { eyes: 0.12, sink: (x) => vo(x, "L21") + 0.06, catch: (x) => vo(x, "L21") + 0.5, upright: (x) => vo(x, "L21") + 1.12, close: (x) => vo(x, "L21") + 1.3 },
  26: { step1: 0.12, step2: 0.64, step3: 1.16, step4: 1.68 },
  27: { hand: 2.3, grab: 2.62, gone: 2.8 },
  28: { door: 0.02, stand: 0.85, heads: 1.5, hat: 2.2 },
  29: { bend: 0.05, spade1: 0.25, spade2: 1.5 },
  30: { nail1: 0.1, nail2: 0.34, nail3: 0.58, lid: 0.76, off: 1.2, turn1: (x) => word(x, "L25", "And"), turn2: (x) => word(x, "L25", "finger") - 0.15, turn3: (x) => vo(x, "L25") - 0.2, smile: (x) => vo(x, "L25") - 0.1, bow: (x) => vo(x, "L25") + 0.02, fall: (x) => vo(x, "L25") + 0.42, land: (x) => vo(x, "L25") + 0.92 },
  31: { doorshut: 0.26, moon: 0.62, head: 1.2, creak: 1.6 },
  32: { turn1: 0.14, stop1: 0.42, lunge: 0.36, catch: (x) => f0(x, 32, "B") + 0.02 },
  33: { slip1: 0.55, slip2: 0.88, slip3: 1.2, slip4: 1.55, slip5: 1.82, slip6: 2.08 },
  34: { off: 0.04, turn1: 0.34, stop1: 0.62, turn2: 0.84, stop2: 1.12, smile: 1.2 },
};
const TIM = JSON.parse(readFileSync("storyboards/series/legend/greenbrier/timing.json", "utf8"));
function f0(x, shot, name) { const s = TIM.shots.find((q) => q.shot === shot), f = s?.framings?.find((q) => q[0] === name); return f ? f[1] - s.t0 : 0; }
export const hit = (shot, x, name) => { const v = HITS[shot][name]; return typeof v === "function" ? v(x) : v; };
const SHOTS = {};
export function draw(shot, t, x) { PP.resetIds(); return (SHOTS[shot + (x.framing ?? "")] ?? SHOTS[shot])(t, x, (n) => hit(shot, x, n)); }

// ---------------------------------------------------------------- pens of time
const V = GP.VIEWS, { M, E, INK } = GB, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, u) => a + (b - a) * u, D2R = Math.PI / 180;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a || 1e-6)); return u * u * (3 - 2 * u); };
const out3 = (a, b, v) => 1 - (1 - clamp((v - a) / (b - a || 1e-6))) ** 3, in2 = (a, b, v) => clamp((v - a) / (b - a || 1e-6)) ** 2;
const bump = (a, b, v) => { const u = clamp((v - a) / (b - a)); return Math.sin(Math.PI * u) ** 2; };                 // 0 -> 1 -> 0
const jerk = (s, t0, amp = 1, hz = 3.4, d = 7) => (s < t0 ? 0 : amp * Math.sin((s - t0) * hz * 2 * Math.PI) * Math.exp(-(s - t0) * d));   // the small stop of a heavy thing
const keys = (s, L) => { if (s <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (s < L[i][0]) { const u = sm(L[i - 1][0], L[i][0], s), a = L[i - 1][1], b = L[i][1]; return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u); } return L.at(-1)[1]; };
const at3 = ([x, y, k]) => ({ x, y, k }), who = (view, w) => at3(V[view].people[w]), G = (tr, body) => `<g transform="${tr}">${body}</g>`, cam = (z, p, dx, dy, body) => G(GP.push(z, p, dx, dy), body);
const veil = (c, a) => (a > .004 ? `<rect x="-200" y="-200" width="1480" height="2320" fill="${c}" opacity="${a.toFixed(3)}"/>` : "");

// ---------------------------------------------------------------- over the mother's shoulder at Clara's back: 17B 19 21 24
const CANDLE = { from: [130, 1560], a: .5 };
const BK = who("BACK", "clara");
function backView(t, q) {   // q: { z, p, dx, dy, clara, mother (person opts | null), under (svg on Clara), over }
  const R = RO.room("BACK", { t, ...(q.room ?? {}) }), C = claraBack({ ...BK, seat: V.BACK.seat, expr: "stare", ...q.clara });
  const m = q.mother ? PP.person("mother", { ...who("BACK", "mother"), t, yaw: -148, headYaw: -138, expr: "knowing", legs: false, ...q.mother }) : null;
  return cam(q.z ?? 1, q.p ?? [540, 900], q.dx ?? 0, q.dy ?? 0, G(`translate(${q.rx ?? -100} 0)`, R.back + R.mid) + C.svg + (q.on ? q.on(C) : "") + (m ? (q.arm ? q.arm(m) : "") + m.front + m.hands : "") + (q.over ?? "") + R.front + G(`translate(${q.rx ?? -100} 0)`, R.light));
}
SHOTS[24] = (t, x, h) => {
  const s = x.s, turn = (v) => turnSteps(v - h("turn1"), { n: 5, deg: 36, move: h("stop1") - h("turn1"), stop: h("turn2") - h("stop1") });
  const tilt = (v) => 62 * in2(h("sink"), h("land") - .12, v) ** .9 + (v > h("land") - .12 ? jerk(v, h("land") - .12, 7, 2.6, 6) : 0), b = bump(3.0, 4.0, s) * .5 + sm(3.05, 3.5, s) * .5;
  return backView(t, { z: lerp(1.03, 1.42, sm(.1, 3.7, s)), p: [480, 880], dx: lerp(0, 20, sm(.1, 3.7, s)), dy: lerp(0, -30, sm(.1, 3.7, s)),
    clara: { head: { turn: turn(s), tilt: tilt(s) }, late: { turn: turn(s - .13), tilt: tilt(s - .15) }, scarf: null, dark: sm(100, 178, turn(s)) },
    mother: { wear: "green", idle: .25, light: { ...CANDLE, col: E.candlePool }, rim: E.fireRim, x: 930, y: V.BACK.people.mother[1] - 16 * b } });
};
HAS.push(24);
// 21: her back in front of the camera, she puts the candle on the stool, goes to the right and sits down behind her daughter
SHOTS[21] = (t, x, h) => {
  const s = x.s, c = h("candle"), go = sm(c + .12, h("sit"), s), sit = sm(h("sit") - .3, h("sit") + .18, s), col = keys(s, [[h("collar") - .28, 0], [h("collar"), 1], [h("collar") + .62, 1], [h("fold"), 0]]), fold = sm(h("collar") + .62, h("fold") + .1, s), lit = sm(c - .12, c + .5, s);
  const mx = lerp(600, 905, go), my = lerp(960, V.BACK.people.mother[1], sit) + 26 * jerk(s, h("sit") + .1, .5, 1.6, 5) - 22 * bump(c + .15, h("sit") - .1, s), k = lerp(380, 330, go), down = 1 - sm(c, c + .3, s);
  const tug = 7 * Math.sin((s - h("collar")) * 11) * sm(h("collar"), h("collar") + .1, s) * (1 - sm(h("collar") + .5, h("collar") + .62, s)), back = sm(c + .06, c + .5, s);
  return backView(t, { z: lerp(1.03, 1.12, sm(0, x.d, s)), p: [520, 1000], room: { candle: lit },
    clara: { scarf: "yellow", expr: "shut", head: { tilt: 9 }, breath: 0 },
    mother: { wear: "green", x: mx, y: my, k, yaw: lerp(-196, -148, go), headYaw: lerp(-205, -138, go), pitch: lerp(10, 0, go), expr: "love", talk: x.talk("L19", t), light: { ...CANDLE, col: E.candlePool }, rim: E.fireRim,
      hands: back < 1 ? { L: { at: [lerp(168, mx - 200, back), lerp(1490, my + 640, back)], z: lerp(-.1, .1, back), pose: "grip", aim: [lerp(-.7, -.1, back), lerp(.5, 1, back), 0], pole: [-.6, 1, 0] } } : col > .001 ? { L: { at: [lerp(mx - 190, mx - 72, col) + tug, lerp(my + 640, my + 232, col) - Math.abs(tug)], z: lerp(.1, .3, col), pose: "grip", aim: [lerp(-.1, .7, col), lerp(1, -.7, col), 0], pole: [-1, .8, 0] } } : undefined } });
};
HAS.push(21);
// one free arm of the mother (nightgown or green dress) from her shoulder: hand + sleeve, elbow on one side for the whole shot
function nightArm(root, w, ang, pose, k, side, o = {}) {
  const el = GR.elbowOf(root, w, k * .88, k * .8, side), W = o.wear ?? "night", hd = GR.hand({ at: w, ang, k: k * .62, pose, flip: o.flip ?? 1, col: GR.skinOf("mother"), fore: [lerp(el[0], w[0], .62), lerp(el[1], w[1], .62)], foreW: k * .1, owner: "mother.L", headH: k, lights: o.lights });
  return (o.under ?? "") + hd.svg + GR.arm({ root, elbow: el, wrist: w, w: [k * .2, k * .17, k * .15], end: .82, sleeve: GR.sleeveOf(W), cuff: GR.sleeveOf(W).cuff, open: true, seed: 3, shade: 1, owner: "mother.L", headH: k, lights: o.lights });
}
// 19: nobody moves. Only the mother's hand sinks
SHOTS[19] = (t, x, h) => {
  const s = x.s, d = sm(h("sink"), h("rest"), s);
  return backView(t, { z: 1.12, p: [560, 1000], rx: -60, clara: { scarf: "yellow", expr: "shut", hold: "two", holdU: 1, head: { tilt: 7, nod: -8 } },
    mother: { wear: "night", idle: .3, y: V.BACK.people.mother[1] + 14 * d, headYaw: -142, pitch: lerp(-4, 8, d), hands: { L: false } },
    arm: (m) => { const w = [lerp(722, 690, d), lerp(1215, 1600, d) + 2 * Math.sin(t * 2.1) * (1 - d)]; return nightArm(m.at.shoulderL, w, lerp(-112, 96, d), ["open", "hang", d], 330, -1); } });
};
HAS.push(19);
// 17B: the brush in the hair, a dead leaf falls out
const leafArt = (x, y, k, a, flip) => { const P = (u, v) => `${(u * k).toFixed(1)} ${(v * k * flip).toFixed(1)}`; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})"><path d="M${P(-1, 0)}C${P(-.6, -.7)} ${P(.1, -.75)} ${P(.3, -.45)}L${P(.45, -.62)}C${P(.8, -.4)} ${P(.9, -.1)} ${P(1, .05)}C${P(.7, .5)} ${P(.3, .6)} ${P(.05, .42)}L${P(-.15, .6)}C${P(-.6, .5)} ${P(-.85, .25)} ${P(-1, 0)}Z" fill="${M.leaf}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M${P(-1.35, .1)}L${P(-1, 0)}L${P(.8, .05)}M${P(-.4, .02)}L${P(-.1, -.4)}M${P(.1, .03)}L${P(.4, .32)}" fill="none" stroke="${M.leafD}" stroke-width="4.5" stroke-linecap="round"/></g>`; };
SHOTS["17A"] = () => "";
SHOTS["17B"] = (t, x, h) => {
  const s = x.s, a = h("stroke4"), u = sm(a, a + 1.05, s), l = h("leaf"), v = s - l, pull = sm(a, a + .3, s) * (1 - sm(a + .8, a + 1.2, s)), fall = v > 0 ? 260 * v * v + 170 * v : 0, sway = Math.sin(v * 7) * sm(0, .3, v);
  const B = PP.brush({ u, from: [560, 850], to: [628, 1290], t, size: 380 }), stuck = s < l;
  const shake = 5 * Math.sin(s * 40) * sm(l - .4, l, s) * (stuck ? 1 : 0), lx = 520 + shake + 90 * sway, ly = 905 + fall;
  return backView(t, { z: 1.16, p: [560, 900], rx: -60, clara: { scarf: "yellow", expr: "shut", breath: breathAt(t), head: { tilt: 5 + 3 * pull, nod: -5 * pull }, sway: 12 * pull }, over: B.back + B.front + leafArt(lx, ly, 46, stuck ? 62 : 62 + 95 * sway + 60 * v, Math.cos(Math.max(0, v) * 6)) });
};
HAS.push(17);

// ---------------------------------------------------------------- 25: her face, the kindest eyes in the film
SHOTS[25] = (t, x, h) => {
  const s = x.s, c = h("catch"), up = h("upright"), Q = who("LOVE", "clara"), R = RO.room("LOVE", { t, warm: sm(.1, 1.6, s) });
  const tilt = keys(s, [[0, 26], [h("sink"), 33], [c + .06, 58], [c + .16, 55], [up, 5], [x.d, 4]]) + jerk(s, c + .06, 3, 3, 8), kind = sm(.1, .75, s), shut = Math.max(bump(h("close") - .05, h("close") + 1.05, s) > .5 ? 1 : 0, 0), lid = sm(h("close"), h("close") + .22, s) * (1 - sm(h("close") + .82, h("close") + 1.05, s));
  const C = claraBack({ ...Q, seat: null, head: { turn: 180, tilt }, late: { turn: 180, tilt: keys(s - .14, [[0, 26], [h("sink"), 33], [c + .06, 58], [c + .16, 55], [up, 5], [x.d, 4]]) }, expr: lid > .01 ? ["kind", "shut", lid] : ["stare", "kind", kind], look: [lerp(-.7, .12, sm(.05, .3, s)), lerp(.25, .02, sm(.05, .3, s))], talk: x.talk("L21", t), dark: 1 - sm(0, 1.2, s) });
  void shut; const u = sm(c - .42, c + .04, s), [hx, hy] = C.at.head, g = u > 0 ? GR.grip({ x: hx + .13 * Q.k * Math.sin(tilt * D2R), y: hy + 10 + .13 * Q.k * Math.sin(Math.abs(tilt) * D2R), k: Q.k, who: "mother", from: "below", tilt: tilt * lerp(.35, 1, u), hold: 1, shake: .18 * u, t, lights: [{ from: [-.8, .6], col: E.candlePool, a: .5 }], roots: { L: [-150, 2100], R: [1230, 2100] }, go: { L: { at: [60, 2050], u: 1 - u, ang: -80, pose: "open" }, R: { at: [1020, 2050], u: 1 - u, ang: -100, pose: "open" } } }) : null;
  return cam(lerp(1.02, 1.1, sm(0, x.d, s)), [540, 900], 0, 0, R.back + R.mid + (g?.back ?? "") + C.svg + (g?.front ?? "") + R.front + R.light);
};
HAS.push(25);

// ---------------------------------------------------------------- the cell: 31 32 33 34
const CELLC = { frost: 1, stiff: 1, veil: 0, tuck: 1, scarf: null, expr: "stare" };
// THE ONE PICTURE again (GP.HEAD): turn, slip, hold in one place
function handsView(t, q) {
  const R = RO.room("HANDS", { t }), z = at3(GP.HEAD), C = claraBack({ ...z, seat: 1740, ...CELLC, cheekLift: 0, ...q.clara }), g = GR.grip({ ...z, who: "prisoner", from: "below", t, ...q.grip, hold: 1, go: q.go ?? {} });
  return cam(q.z ?? 1, [540, 1010], q.dx ?? 0, q.dy ?? 0, R.back + R.mid + g.back + C.svg + (q.on ? q.on(C) : "") + g.front + R.front + R.light);
}
SHOTS["32B"] = (t, x, h) => {
  const s = x.s, c = h("catch"), v = s - c, tr = sm(.1, .6, v);
  return handsView(t, { z: 1.0 + .03 * Math.exp(-Math.max(0, v) * 9), dy: 10 * jerk(s, c, 1, 3.4, 8), clara: { head: { turn: 36 - 2.5 * (1 - Math.exp(-Math.max(0, v) * 9)) } }, grip: { shake: lerp(.35, .7, tr) } });
};
const TURN33 = (s) => 33.5 + [1, 2, 3, 4, 5, 6].reduce((a, i) => { const p = HITS[33]["slip" + i]; return a + .7 * sm(p, p + .12, s); }, 0);
// his hand while it loses her: p 0 = holds, .66 = three fingers gone, only the thumb still in her hair, 1 = off; far 0..1 = he pulls it away
const lost = (p, far) => Object.fromEntries([-1, 1].map((g) => { const v = p[g < 0 ? 0 : 1], y0 = 1149, x = 540 + g * lerp(lerp(208, 246, v), 360, far), y = y0 + lerp(34 * v, 200, far); return [g < 0 ? "L" : "R", { u: 1, at: [x, y], ang: -90 - g * lerp(15, -13, v) + g * 8 * far, pose: ["hold", "open", clamp(v * 1.1)] }]; }));
SHOTS[33] = (t, x, h) => {
  const s = x.s, F = (i) => { const p = h("slip" + i), u = sm(p, p + .13, s); return clamp(u + .16 * jerk(s, p + .11, 1, 5, 9), 0, 1.2); };
  return handsView(t, { z: lerp(1, 1.05, sm(0, x.d, s)), clara: { head: { turn: TURN33(s) } }, go: lost([(F(2) + F(4) + F(6)) * .22, (F(1) + F(3) + F(5)) * .22], 0), grip: { shake: lerp(.7, 1.3, sm(0, 1.6, s)), slip: { R: [F(1), F(3), F(5)], L: [F(2), F(4), F(6)] } } });
};
SHOTS[34] = (t, x, h) => {
  const s = x.s, off = sm(h("off"), h("off") + .3, s), far = sm(h("off") + .12, h("off") + 1.1, s), m = h("stop1") - h("turn1"), st = h("turn2") - h("stop1"), T = (v) => 37.7 + turnSteps(v - h("turn1"), { n: 2, deg: 17.2, move: m, stop: st, over: 1.6 }), S1 = 1 - .5 * off, lift = out3(h("smile"), h("smile") + .42, s), show = sm(56, 68, T(s));
  const lashes = (C) => { const k = GP.HEAD[2]; let d = ""; for (let i = 0; i < 3; i++) { const a = C.head.px(.1, -.014 + .019 * i), l = k * (.1 - .014 * i) * show; d += `M${(a[0] + 5).toFixed(1)} ${a[1].toFixed(1)}q${(-l * .6).toFixed(1)} ${(l * .22).toFixed(1)} ${(-l).toFixed(1)} ${(l * (-.18 + .22 * i) - 5 * lift).toFixed(1)}`; } return show > .02 ? `<path d="${d}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${M.frost}" stroke-width="1.6" stroke-linecap="round"/>` : ""; };
  return handsView(t, { z: lerp(1.05, 1.26, sm(0, x.d, s)), dx: 46 * sm(.2, 1.7, s), on: lashes, clara: { head: { turn: T(s) }, late: { turn: T(s - .1) }, cheekLift: lift },
    go: lost([lerp(.66, 1, off), lerp(.66, 1, off)], far), grip: { shake: lerp(1.3, .8, off), slip: { R: [S1, S1, S1], L: [S1, S1, S1] } } });
};
SHOTS["32A"] = SHOTS[31] = () => "";
HAS.push(32, 33, 34);

// ---------------------------------------------------------------- 23: the bow opens, the scarf slides, the neck
SHOTS[23] = (t, x, h) => {
  const s = x.s, [bx, by, bk] = V.NECK.bow, P = (v) => [[-.16 * bk, .16 * bk], [.16 * bk, .2 * bk]][v];
  const p1 = sm(h("loop1") - .06, h("loop1") + .56, s), p2 = sm(h("loop2") - .06, h("loop2") + .5, s), sl = in2(h("slide") - .04, h("scarfdown"), s) ** .8, open = .35 * p1 + .33 * p2 + .32 * sl, slack = 5 * Math.sin(s * 26) * (bump(h("loop1") - .1, h("loop1") + .2, s) + bump(h("loop2") - .1, h("loop2") + .2, s));
  const R = RO.room("NECK", { t }), C = claraFront({ ...who("NECK", "clara"), hands: "none", expr: "shut", head: { tilt: 0 }, breath: 0, bow: open < .999 ? { x: bx, y: by, k: bk, tight: 1 - .5 * p1, open, sway: slack } : null, });
  const K = C.at.knot ?? [bx, by], eL = C.at.endL ?? K, eR = C.at.endR ?? K, w = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], off = sm(h("slide") - .05, h("slide") + .55, s);
  const gL = [bx + P(0)[0] + 12 * p1, by + P(0)[1] + 330 * p1], gR = [bx + P(1)[0] - 6 * p2, by + P(1)[1] + 310 * p2]; void eL; void eR; void w; void slack;
  const H = off < 1 ? PP.fromBehind({ u: 1, x: bx, y: by, k: bk, t, goal: { L: [gL[0] - 700 * off, gL[1] + 380 * off], R: [gR[0] + 700 * off, gR[1] + 380 * off] } }) : null;
  const z = lerp(1.0, 1.62, sm(h("slide") - .1, h("marks") + .5, s));
  return cam(z, V.NECK.marks, 0, -30 * sm(h("slide"), x.d, s), R.back + R.mid + C.back + C.front + (H ? H.front : "") + R.front + R.light);
};
HAS.push(23);

// ---------------------------------------------------------------- 30: from inside the coffin, we are where she lay
const blueBow = (o = {}) => (q) => SC.bow({ x: q.throat[0], y: q.throat[1] + .1 * q.k, k: 1.02 * q.k, col: "blue", tight: .9, rot: q.roll, neck: clamp(q.w * .5 / (1.02 * q.k), .1, .24), ...o }).svg;
SHOTS[30] = (t, x, h) => {
  const s = x.s, op = sm(h("lid"), h("off") + .1, s), n = [1, 2, 3].reduce((a, i) => a - sm(h("nail" + i) - .03, h("nail" + i) + .09, s), 3), shake = [1, 2, 3].reduce((a, i) => a + jerk(s, h("nail" + i), 5, 6, 12), 0);
  const R = RO.room("INSIDE", { t, open: op, nails: n, snow: sm(h("lid") + .05, h("off"), s), sky: "grey", thread: 1.6 }); let ppl = "", front = "";
  if (op > .01) {
    const see = sm(h("off") - .1, h("off") + .3, s), tS = sm(h("turn1"), h("turn1") + .3, s), tM = sm(h("turn2"), h("turn2") + .28, s), tG = sm(h("turn3"), h("turn3") + .26, s), gone = sm(h("smile"), h("smile") + .5, s), b = h("bow"), hand = sm(b - .22, b + .02, s), fl = s - h("fall"), opn = sm(b + .02, h("fall") + .02, s), down = sm(h("fall"), h("fall") + .4, s);
    const L = { from: [540, 200], col: M.snowL, a: .25 }, I = (w) => who("INSIDE", w);
    ppl += PP.person("sheriff", { ...I("sheriff"), y: 640, t, hat: false, yaw: lerp(4, -14, tS), headYaw: lerp(6, -46, tS), pitch: lerp(22, 8, tS), expr: { from: "shaken", to: "hardTruth", u: tS }, look: [lerp(0, -.8, tS), lerp(.8, .35, tS)], talk: x.talk("L25", t), light: L }).svg;
    ppl += PP.person("husband", { ...I("husband"), x: 318, y: 790, t: t + 2, wear: "wedding", yaw: lerp(10, 2, gone), headYaw: lerp(8, 20, gone), pitch: lerp(18, 6, gone), expr: { from: "smile", to: "gone", u: gone }, look: [lerp(.1, .75, sm(h("turn1") + .3, h("turn1") + .5, s)), lerp(.6, .1, gone)], light: L }).svg;
    ppl += PP.person("mother", { ...I("mother"), x: 772, y: 770, t: t + 1, wear: "coat", yaw: lerp(-8, -20, tM), headYaw: lerp(-6, -58, tM), pitch: lerp(20, 4, tM), expr: { from: "grief", to: "iron", u: tM }, tear: .25, look: [lerp(-.1, -.85, tM), lerp(.8, .1, tM)], light: L }).svg;
    const gx = 640, gy = 1090, thr = [gx - 4, gy + 160];
    ppl += PP.person("girl", { ...I("girl"), x: gx, y: gy, t: t + 3, wear: "wedding", yaw: lerp(-4, -14, tG), headYaw: lerp(-6, -52, tG), pitch: lerp(20, -4, tG), expr: { from: "doubt", to: "horror", u: sm(h("turn1") - .4, h("turn1"), s) }, look: [lerp(-.1, -.8, tG), lerp(.8, -.4, tG)], light: L, scarf: down < .5 && opn < .999 ? blueBow({ open: opn }) : undefined,
      hands: { L: { at: [lerp(gx - 60, thr[0] - 44, hand) - 30 * down, lerp(gy + 440, thr[1] + 40, hand) + 120 * down], z: .8, pose: "grip", aim: [.6, lerp(.6, -.7, hand), .1], palm: "down", pole: [-1, .9, 0] }, R: { at: [lerp(gx + 40, thr[0] + 52, hand) + 40 * down, lerp(gy + 436, thr[1] + 56, hand) + 150 * down], z: .8, pose: "grip", aim: [-.6, lerp(.6, -.7, hand), .1], palm: "down", pole: [1, .9, 0] } } }).svg;
    if (fl > 0) { const u = clamp(fl / (h("land") - h("fall"))), v = u * u; front = SC.cloth({ mode: "fall", x: lerp(gx - 10, 470, u) + 60 * Math.sin(u * 5) * (1 - u), y: lerp(thr[1] + 40, 1490, v), k: lerp(260, 640, sm(0, 1, u)), col: "blue", u, t }).svg; }
    ppl += veil(M.sky2, .55 * (1 - see));
  }
  return cam(lerp(1.02, 1.12, sm(.8, x.d, s)), [540, 1000], shake, shake * .6, R.back + ppl + R.mid + R.front + front + R.light);
};
HAS.push(30);

// ---------------------------------------------------------------- Clara from the front, the mother behind her: 17A 18 22
const FC = who("FRONT", "clara"), FB = V.FRONT.bow, MOON = { from: [40, 500], col: M.moonRim ?? E.moonRim, a: .3 };
function frontView(t, q) {
  const R = RO.room("FRONT", { t }), C = claraFront({ ...FC, expr: "shut", t, bow: { x: FB[0], y: FB[1], k: FB[2], tight: .7 }, ...q.clara }), m = PP.person("mother", { ...who("FRONT", "mother"), t, wear: "night", yaw: -14, headYaw: -34, legs: false, ...q.mother }), cl = G(`translate(0 ${(q.sink ?? 0).toFixed(2)})`, C.back + C.front);
  return cam(q.z ?? 1, q.p ?? [540, 980], q.dx ?? 0, q.dy ?? 0, R.back + R.mid + m.front + cl + (q.brush ?? "") + (q.arm ? q.arm(m) : "") + m.hands + (q.over ?? "") + R.front + R.light);
}
// her right arm with the brush: fist at [x, y], the brush stands up out of it (ang -90), bristles to the hair. grip 1 = closed, 0 = open and empty
const brushArm = (m, [x, y], a, grip, L) => nightArm(m.at.shoulderR, [x + 58, y + 52], lerp(-128, -118, grip), ["open", "fist", grip], 285, -1, { flip: 1, lights: L, under: grip > .5 ? PR.hairbrush({ x: x + 12, y: y - 6, k: 1.5, ang: a }).svg : "" });
// one stroke: down 0 -> 1 in .5 s, then out to the side and up again
const stroke = (s, L) => { let i = 0; while (i < L.length - 1 && s >= L[i + 1]) i++; const v = s - L[i], n = (L[i + 1] ?? L[i] + .8) - L[i], dn = sm(0, .52, v), up = sm(.56, n, v), u = v < .54 ? dn : 1 - up; return { u, out: v < .54 ? 0 : Math.sin(Math.PI * up), pull: v < 0 ? 0 : Math.sin(Math.PI * clamp(v / .62)) ** 1.3 }; };
const KNEEL = { x: 812, y: 648, hands: { L: false, R: false } };
SHOTS["17A"] = (t, x, h) => {
  const s = x.s, L = [h("stroke1"), h("stroke2"), h("stroke3")], k = stroke(s, L), k2 = stroke(s - .12, L), push = [1, 2, 3].reduce((a, i) => a + bump(h("push" + i) - .16, h("push" + i) + .2, s), 0), hx = lerp(668, 690, k.u) + 90 * k.out, hy = lerp(800, 1130, k.u);
  return frontView(t, { z: lerp(1.0, 1.07, sm(0, 2.4, s)), clara: { head: { nod: -3 - 15 * k2.pull + 4 * push, tilt: -3 * k2.pull }, chinUp: 1, breath: 0 },
    mother: { ...KNEEL, expr: "love", pitch: 10, look: [-.6, .7], headYaw: -40, roll: 4 * k.u }, arm: (m) => brushArm(m, [hx, hy], -92 - 10 * k.pull + 22 * k.out, 1) });
};
SHOTS[18] = (t, x, h) => {
  const s = x.s, a = h("stick"), p = h("pull"), c = h("catch"), d = h("brush"), tug = sm(p, c - .04, s), nod = -58 * tug ** 1.5 + 6 * jerk(s, c, 1, 3, 6), jig = s > a && s < p + .1 ? 8 * Math.sin((s - a) * 38) * sm(a, a + .06, s) : 0, hx = 690 + 46 * tug, hy = lerp(800, 960, sm(-.4, a, s)) + jig + 50 * tug, f = s - d, ld = h("land") - d, fall = f > 0 ? 1000 * (f / ld) ** 2 : 0, op = 1 - sm(d - .06, d + .06, s), bk = 34 * sm(d, d + .35, s);
  const br = f > 0 ? PR.hairbrush({ x: hx + 12 - 30 * f, y: hy - 6 + fall, k: 1.5, ang: -84 + 380 * f }).svg : "";
  return frontView(t, { z: lerp(1.07, 1.0, sm(p, c, s)), clara: { head: { nod }, chinUp: 1 - sm(p, p + .22, s), grab: sm(p + .24, c + .02, s) }, over: br,
    mother: { ...KNEEL, expr: { from: "love", to: "startled", u: sm(p + .1, c + .1, s) }, talk: x.talk("L16", t), pitch: lerp(10, 2, sm(d, d + .3, s)), headYaw: -40, look: [-.7, .4] }, arm: (m) => brushArm(m, [hx + bk, hy - bk], -92 + 12 * tug, f > 0 ? Math.min(op, .5) : Math.max(op, .51)) });
};
SHOTS[22] = (t, x, h) => {
  const s = x.s, sg = sm(h("sigh"), h("sigh") + .5, s), hug = clamp((s - h("hug")) / (h("find") - h("hug"))), near = sm(h("hug") - .1, h("find"), s);
  const F = PP.fromBehind({ u: hug, x: FB[0], y: FB[1] + 14 * sg, k: FB[2], t, lt: -1 });
  return frontView(t, { z: lerp(1, 1.13, sm(.4, x.d, s)), p: [480, 1160], sink: 14 * sg, clara: { breath: 1 - sg, talk: x.talk("L20", t), hands: "lap" },
    mother: { wear: "green", x: lerp(806, 742, near), y: lerp(770, 752, near), headYaw: lerp(-30, -46, near), roll: lerp(0, -13, near), pitch: lerp(2, 8, near), expr: { from: "knowing", to: "love", u: near }, look: [-.6, .4], hands: { L: false, R: false }, light: { from: [120, 1700], col: E.candlePool, a: .4 } }, over: hug > 0 ? F.back + F.front : "" });
};
HAS.push(18, 22);

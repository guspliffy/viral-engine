// Nobody touches her neck: THE FILM, shots 1-16 (SA). Set, people, light and movement of every shot; the board adds mood, grade, vignette, grain, captions. 24 Dec 2026.
// seconds in the shot of every moment a sound belongs to. The drawing below uses the SAME constants (H(shot, x, name)).
export const HITS = {
  1: { letgo: 0.35, letgo2: 0.55, roll: 0.6, stop: 0.93, roll2: 1.12, land: 1.7 },                                   // the creak has two parts: roll, roll2; land = a small jerk
  2: { snatch: 0.02, head: 0.12, straight: 0.36, pull1: (x) => f0(x, 2, "B") + 0.22, pull2: (x) => f0(x, 2, "B") + 0.77, smile: 2.05, eyes: 2.62 },
  3: { reach: 0.02, catch: 0.45, turn: 0.7 },                                                                         // catch: everything stops; turn: all heads in one move
  4: { soft: 0.08, press: 1.45 },
  5: { thumb: 0.62, bow: 1.25, us: 1.95 },
  6: { lid: 0.12, stop: 0.8, finger1: 1.1, finger2: 1.42, finger3: 1.74, shut: 2.6, nail1: (x) => f0(x, 6, "B") + 0.2, nail2: (x) => f0(x, 6, "B") + 0.58, nail3: (x) => f0(x, 6, "B") + 0.96 },
  7: { hat: 0.18, step1: 0.42, step2: 0.82, step3: 1.22, step4: 1.62, step5: 2.02, step6: 2.42, lift: 2.72, smile: 2.95 },
  8: { open: 0.14, see: (x) => f0(x, 8, "B"), sink: 1.42, hand: 1.7, catch: 2.2 },                                   // see: the cut to the room (the clock stops)
  9: { step1: 0.5, land1: 0.86, step2: 1.42, land2: 2.12, rail: 2.2, jerk: 2.42 },                                    // step = the heel touches the board, land = the weight is on it; rail = the hem touches the iron
  10: { breath1: 0.1, breath2: 0.62, sink: 0.92, down: 1.42, breath3: 2.0 },
  11: { pat1: 0.42, pat2: 0.84, go: 1.42, view: 1.95, laugh: 2.05 },
  12: { listen: 0.5, mama: (x) => x.word("L10", 0) - x.t0, open: (x) => x.voEnd("L10") - x.t0 + 0.1 },
  13: { crawl: 0.08, touch: 0.6, pull: (x) => f0(x, 13, "B") + 0.08, slip: (x) => f0(x, 13, "B") + 0.2, catch: (x) => f0(x, 13, "B") + 0.56 },
  14: { reach: 0.45, find: 1.3, close: 1.5, forget: (x) => x.word("L12", "forget") - x.t0 },
  15: { cloth: 0.05, tied: 0.74, pull1: 0.92, pull2: 1.47, laugh: 1.7 },
  16: { bright: 0.55, knock1: 1.5, knock2: 1.86, knock3: 2.22, look: 2.4, smile: 2.75 },
};
import { readFileSync } from "node:fs";
import * as GB from "./legend-gb-look.mjs";
import * as GP from "./legend-gb-plan.mjs";
import * as GT from "./legend-gb-props.mjs";
import * as RO from "./legend-gb-rooms.mjs";
import * as GO from "./legend-gb-outside.mjs";
import * as SC from "./legend-gb-scarf.mjs";
import * as GR from "./legend-gb-grip.mjs";
import * as PP from "./legend-gb-people.mjs";
import { claraBack, claraFront, lag, breathAt } from "./folklore/cast/clara.mjs";
export const HAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
const TIM = JSON.parse(readFileSync("storyboards/series/legend/greenbrier/timing.json", "utf8"));
// second in the shot at which a framing starts
function f0(x, shot, name) { const s = TIM.shots.find((q) => q.shot === shot), f = s?.framings?.find((q) => q[0] === name); return f ? f[1] - s.t0 : 0; }
export const hit = (shot, x, name) => { const v = HITS[shot][name]; return typeof v === "function" ? v(x) : v; };

// ---------------------------------------------------------------- small tools
const V = GP.VIEWS, { M, E, INK, lerp, clamp, mix } = GB, at = ([x, y, k]) => ({ x, y, k });
const sm = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };          // soft in, soft out
const out = (a, b, t) => 1 - (1 - clamp((t - a) / (b - a))) ** 3;                                       // fast start, long settle
const keys = (t, L, f = sm) => { let v = L[0][1]; for (let i = 1; i < L.length; i++) if (t > L[i - 1][0]) v = Array.isArray(v) ? L[i - 1][1].map((q, j) => lerp(q, L[i][1][j], (L[i][2] ?? f)(L[i - 1][0], L[i][0], t))) : lerp(L[i - 1][1], L[i][1], (L[i][2] ?? f)(L[i - 1][0], L[i][0], t)); return v; };   // [[t, value, ease?], ...]
const jolt = (t, t0, a, hz = 4, d = 7) => (t < t0 ? 0 : a * Math.sin((t - t0) * hz * 2 * Math.PI) * Math.exp(-(t - t0) * d));   // a small shake that dies
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const cam = (z, p, svg, dx = 0, dy = 0) => `<g transform="${GP.push(z, p, dx, dy)}">${svg}</g>`;
const person = (view, who, o) => PP.person(who, { ...at(V[view].people[who]), ...o });

// ---------------------------------------------------------------- 1, 2: THE COFFIN. S = { t, z, zp, head, hold [L, R], go, bow {tight, pull}, hu {husband}, mo {mother}, guest 0..1, arms(svg roots) }
const griefHands = ([mx, my, mk], hy, drop) => Object.fromEntries([["L", -1], ["R", 1]].map(([q, g]) => [q, { at: [mx + Math.sin(hy * Math.PI / 180) * 0.36 * mk + g * 0.13 * mk, my + (0.24 + 0.24 * drop) * mk], z: 0.62 * Math.cos(hy * Math.PI / 180) + 0.12, pose: "cover", aim: [-g * 0.3, -1, 0.05], palm: [g * 0.35, 0, -1], pole: [g * 0.75, 0.9, 0.2] }]));
export function coffin(S) {
  const t = S.t, R = RO.room("COFFIN", { t }), lt = { from: [540, 1500], col: E.candlePool, a: 0.4 };
  const gt = S.turn ?? 0, gs = [[472, 566, 92, 2, 170, 14], [586, 540, 100, 1, 158, -6], ...(S.more ? [[704, 548, 98, 5, 194, -14]] : []), [1030, 520, 108, 4, -158, -24]].map(([x, y, k, n, a, b]) => PP.person("guest", { x, y: y + (S.more ? 24 : 0), k: k * (S.more ? 1.12 : 1), n, headYaw: lerp(a, b, gt), yaw: lerp(a, a + (b - a) * 0.6, gt), t: t * 0.5, legs: false, expr: "stare" }).svg).join("");
  const hu = person("COFFIN", "husband", { t, legs: false, light: lt, yaw: 6, bow: 14, ...S.hu, hands: { L: false, R: false } });
  const mo = person("COFFIN", "mother", { t, legs: false, light: lt, yaw: -26, headYaw: -24, pitch: 10, expr: "grief", grief: true, shake: 0.5, ...S.mo, ...(S.moDrop === undefined ? {} : { hands: griefHands(V.COFFIN.people.mother, S.mo?.headYaw ?? -24, S.moDrop) }) });
  const c = claraFront({ ...at(GP.HEAD), mask: 0, lie: 1, hands: "none", expr: "dead", head: S.head, bow: { x: 540, y: 1300, k: 620, tight: 0.8, ...S.bow } });
  const her = S.her ? herReach(S.her, add(mo.at.shoulderL, [34, 34])) : "", roots = { L: add(hu.at.shoulderL, [22, 16]), R: add(hu.at.shoulderR, [-18, 16]) }, g = GR.grip({ ...at(GP.HEAD), who: "husband", from: "above", hold: S.hold ?? 1, go: S.go, roots, elbows: S.elbows, rootW: 0.17, t, tilt: S.gripTilt ?? 0 });
  const gu = S.guest > 0 ? GR.guestHand({ u: S.guest, at: S.guestAt, k: 285, ang: -4, pose: "flat", cuff: mix(M.white, M.linenS, 0.4), skin: { b: mix(M.brownL, M.skinS, 0.6), s: M.brown, l: M.skin } }).svg : "";
  const dim = GT.fill(GT.quad(-140, 300, 1220, 900), INK, S.dim ?? 0.42);                                          // the guests stay in the dark, the three who matter in the light
  return cam(S.z ?? 1, S.zp ?? [540, 1000], R.back + gs + `<g opacity=".9">${dim}</g>` + mo.svg + hu.svg + R.mid + c.back + c.front + R.front + R.light + gu + her + g.front + (S.over ?? ""), S.dx, S.dy);
}
const HU1 = { yaw: -4, headYaw: -40, lean: -3, expr: "smile", look: [-0.9, 0.25], pitch: 6 };
function s1(t, x) {
  const h = (n) => hit(1, x, n), sh = 5 * Math.sin((t - 0.8) * 13) * sm(0.78, 0.9, t) * (1 - sm(1.3, 1.6, t));   // they shake hands, twice
  const turn = keys(t, [[h("roll"), 0], [h("stop"), 40], [h("roll2"), 41], [h("land"), 120, (a, b, q) => clamp((q - a) / (b - a)) ** 1.7], [h("land") + 0.16, 117]]) + jolt(t, h("land"), 3, 3.4, 9), nod = -0.06 * Math.min(turn, 100);
  const go = sm(h("letgo"), h("letgo") + 0.3, t), off = sm(h("letgo2"), h("letgo2") + 0.4, t);
  return coffin({ t, z: 1 + 0.06 * sm(0, x.d, t), zp: [GP.HEAD[0], GP.HEAD[1]], head: { turn, tilt: -0.085 * turn, nod }, hold: [1 - sm(h("letgo") - 0.05, h("letgo") + 0.12, t), 1 - sm(h("letgo2") - 0.05, h("letgo2") + 0.25, t)],
    elbows: { L: [142, 812], R: [640, 706] }, go: { L: { at: [356, 888 + sh], u: go, ang: 176, pose: "fist", elbow: [262, 800] }, R: { at: [728, 764], u: off, ang: 30, pose: "flat", elbow: [596, 690] } }, guest: lerp(0.8, 1, sm(0, 0.42, t)), guestAt: [186, 906 + sh], hu: HU1 });
}

// two pulls on a bow, the same in 2 (his wife) and 15 (the girl): how tight it is, how far the hands go out
const pulls = (t, a, b) => { const p1 = sm(a - 0.1, a + 0.12, t), p2 = sm(b - 0.12, b + 0.12, t); return { tight: 0.12 + 0.5 * p1 - 0.12 * sm(a + 0.16, a + 0.4, t) + 0.5 * p2 + jolt(t, b + 0.1, 0.03, 5, 9), out: p1 * (1 - sm(a + 0.16, a + 0.42, t)) + p2 * (1 - 0.45 * sm(b + 0.2, b + 0.5, t)), jerk: jolt(t, a + 0.1, 1, 5, 10) + jolt(t, b + 0.1, 1.2, 5, 9) }; };
function s2(t, x) {
  const h = (n) => hit(2, x, n), B = x.framing === "B";
  if (!B) {
    const u = out(h("snatch"), 0.2, t), head = sm(h("head"), h("straight"), t), turn = 117 * (1 - head) - jolt(t, h("straight"), 5, 4, 9), grab = sm(0.06, 0.2, t);
    return coffin({ t: t + 2.6, z: 1.06, zp: GP.HEAD.slice(0, 2), head: { turn, tilt: -0.085 * turn, nod: -0.06 * Math.min(100, turn) }, hold: [grab, grab], elbows: { L: [142, 812], R: [640, 706] },
      go: { L: { at: [356, 888], u: 1 - u, ang: 176, pose: "fist", elbow: [262, 800] }, R: { at: [728, 764], u: 1 - u, ang: 30, pose: "flat", elbow: [596, 690] } }, guest: 1 - sm(0.05, 0.45, t), guestAt: [186, 906],
      hu: { ...HU1, headYaw: lerp(-40, -6, out(0, 0.22, t)), pitch: lerp(6, 18, out(0, 0.22, t)), look: [lerp(-0.9, 0.1, out(0, 0.12, t)), lerp(0.25, 0.9, out(0, 0.12, t))], expr: { from: "smile", to: "hard", u: out(0.02, 0.2, t) } } });
  }
  const P = pulls(t, h("pull1"), h("pull2")), up = sm(h("smile") - 0.32, h("smile"), t), ey = sm(h("eyes") - 0.05, h("eyes") + 0.22, t), near = keys(t, [[0, 0.94], [h("pull2") + 0.12, 1], [h("smile") + 0.2, 0.08], [x.d, 0]]), z = 1 + 0.3 * near, sly = Math.max(0.95 * sm(h("pull1") - 0.02, h("pull1") + 0.3, t), up), fin = sm(h("smile") + 0.2, x.d, t), o = P.out * 44, j = P.jerk * 5;
  return coffin({ t: t + 2.6, z, zp: [540, 600], dx: 34 * near, dy: 6 * near, head: { tilt: 0.8 * P.jerk }, hold: 1, bow: { tight: P.tight }, elbows: { L: [270, 930], R: [806, 912] },
    go: { L: { at: [350 - o, 1170 - o * 0.25 + j], u: 1, ang: 60 + 0.12 * o, pose: "pinch" }, R: { at: [730 + o, 1170 - o * 0.25 + j], u: 1, ang: 120 - 0.12 * o, pose: "pinch" } }, moDrop: 0.8 * ey,
    hu: { x: 452, y: 556 + 4 * P.out - 10 * up, yaw: 2, headYaw: lerp(4, -26, up), pitch: lerp(16, 0, up), bow: 18, look: [lerp(0.1, -0.6, up), lerp(0.9, 0, up)], expr: { from: "hard", to: "smile", u: sly }, roll: -4 * fin },
    mo: { headYaw: -24, pitch: lerp(10, 3, ey), look: [-0.8, 0.45], expr: { from: "grief", to: "lateLook", u: ey } } });
}

// ---------------------------------------------------------------- 3: HE CATCHES HER WRIST. Same room, nearer to the two of them: her old hand goes for the bow, his is faster; then all heads turn in one move
function herReach({ wrist, ang, elbow, spread }, root) {
  const k = 330, C = { b: M.black, s: M.blackS, l: M.blackL, d: INK }, H = GR.hand({ at: wrist, ang, k: 196, pose: ["flat", "open", spread], flip: 1, col: GR.skinOf("mother"), fore: [lerp(elbow[0], wrist[0], 0.62), lerp(elbow[1], wrist[1], 0.62)], foreW: k * 0.085, lw: 8.5, owner: "mother.L", headH: k, log: {} });
  return H.svg + GR.arm({ root, elbow, wrist, w: [58, 58, 46], end: 0.82, sleeve: C, lw: 8, seed: 9, shade: 1, owner: "mother.L", headH: k, log: { edge: true } });
}
function s3(t, x) {
  const h = (n) => hit(3, x, n), c = h("catch"), re = sm(h("reach"), c, t), got = sm(c - 0.16, c, t), hold = t > c ? 1 : 0, tr = hold * 2.2 * Math.sin(t * 34), j = jolt(t, c, 15, 5, 11), tu = sm(h("turn"), h("turn") + 0.3, t);
  const W = [lerp(1010, 838, re) + tr + j, lerp(1010, 1118, re) + tr * 0.5 - j * 0.6];
  return coffin({ t: x.t0 + t, z: 1.2 + 0.03 * sm(0, x.d, t), zp: [640, 1000], dx: -44, dy: 70, more: 1, turn: tu, dim: lerp(0.42, 0.12, tu), head: {}, hold: 1, bow: { tight: 1 }, elbows: { L: [270, 930], R: [806, 912] },
    her: { wrist: W, ang: lerp(150, 164, re) + j * 0.4, elbow: [lerp(1010, 986, re), lerp(860, 962, re)], spread: got },
    go: { L: { at: [366, 1172], u: 1, ang: 58, pose: "pinch" }, R: { at: [lerp(730, 742, got) + (tr + j) * hold, lerp(1170, 1034, got) - 60 * Math.sin(Math.PI * got) + (tr - j) * 0.5 * hold], u: 1, ang: lerp(120, 44, got), pose: ["pinch", "fist", got], elbow: [lerp(806, 742, got), lerp(912, 826, got)] } },
    hu: { x: 440, y: 550, yaw: 14, headYaw: lerp(4, 38, sm(c - 0.2, c - 0.02, t)), pitch: lerp(4, 10, got), bow: 18, look: [lerp(0, 0.9, sm(c - 0.26, c - 0.12, t)), 0.35], expr: { from: "smile", to: "hard", u: sm(c - 0.16, c + 0.04, t) }, talk: x.talk("L03", x.t0 + t) },
    mo: { grief: false, shake: 0, yaw: -30, headYaw: lerp(-26, -52, sm(c + 0.04, c + 0.3, t)), pitch: lerp(12, 0, sm(c, c + 0.25, t)), look: [-0.8, lerp(0.8, -0.1, sm(c + 0.02, c + 0.14, t))], expr: { from: "lateLook", to: "startled", u: sm(c - 0.02, c + 0.14, t) }, hands: { L: false } } });
}

// ---------------------------------------------------------------- 4, 5: THE TWO FACES
const flick = (t) => 0.5 + 0.5 * (0.6 * Math.sin(t * 9.1) + 0.4 * Math.sin(t * 15.7 + 1));               // the candle flame trembles
function s4(t, x) {
  const h = (n) => hit(4, x, n), T = x.t0 + t, R = RO.room("FACE", { t: T, who: "husband" }), so = sm(h("soft"), h("soft") + 0.42, t), pr = 0.72 + 0.28 * sm(h("press"), h("press") + 0.25, t) + 0.12 * Math.sin(t * 5) * (1 - sm(h("press"), h("press") + 0.2, t));
  const g = PP.person("guest", { x: 905, y: 640, k: 250, n: 4, yaw: -30, t: T * 0.5, legs: false, expr: "stare" }).svg, g2 = PP.person("guest", { x: 1080, y: 720, k: 235, n: 1, yaw: -44, t: T * 0.5, legs: false, expr: "sad" }).svg;
  const hu = person("FACE", "husband", { x: 520, y: 812, t: T, legs: false, light: { from: [-200, 1500], col: E.candlePool, a: 0.5 }, yaw: 10, headYaw: lerp(22, 6, so), pitch: lerp(6, 2, so), roll: lerp(0, -5, so), look: [lerp(0.9, 0.05, sm(0.1, 0.36, t)), lerp(0.1, 0, so)], expr: { from: "hard", to: "warmLie", u: so }, tear: 0.25 * so, talk: x.talk("L04", T), hands: { L: false, R: false } });
  const b = SC.bow({ x: 540, y: 1600, k: 820, wrap: false, tight: 0.55 + 0.45 * clamp(pr), col: "yellow" }), th = PP.thumb({ press: clamp(pr), t: T, x: 540, y: 1600 });
  return cam(1.0 + 0.05 * sm(0, x.d, t), [540, 1000], R.back + g + g2 + GT.fill(GT.quad(-140, 300, 1220, 2060), INK, 0.14) + R.mid + hu.svg + R.light + b.back + th.back + b.front + th.front);
}
function s5(t, x) {
  const h = (n) => hit(5, x, n), T = x.t0 + t, R = RO.room("FACE", { t: T, who: "mother" }), sn = (a) => sm(a, a + 0.09, t), f = flick(T);
  const look = [keys(t, [[0, -0.62], [h("thumb"), -0.62], [h("thumb") + 0.09, -0.2], [h("bow"), -0.2], [h("bow") + 0.09, -0.62], [h("us"), -0.62], [h("us") + 0.12, 0]]), keys(t, [[0, 0.85], [h("thumb"), 0.85], [h("thumb") + 0.09, 0.98], [h("bow"), 0.98], [h("bow") + 0.09, 0.85], [h("us"), 0.85], [h("us") + 0.12, 0]])], us = sn(h("us"));
  const mo = person("FACE", "mother", { t: T, legs: false, idle: 0.6, blink: Math.max(0, 1 - Math.abs(t - h("us") - 0.03) / 0.07), light: { from: [1400, 1400], col: E.candlePool, a: 0.38 + 0.2 * f }, rim: mix(E.fireRim, M.skin, 0.35 + 0.4 * f), yaw: -12, headYaw: lerp(-16, -5, sm(h("us") - 0.05, h("us") + 0.35, t)), pitch: lerp(9, 1, us), look, expr: { from: "seeing", to: "knowing", u: sm(h("bow"), h("us") + 0.2, t) } });
  const b = SC.bow({ x: 190, y: 1690, k: 660, wrap: false, tight: 1, col: "yellow", rot: -6 }), th = PP.thumb({ press: 0.8 + 0.2 * Math.sin(t * 4), t: T, x: 190, y: 1690, size: 360 });   // what she looks at, dark and near at the lower edge
  return cam(1.0 + 0.08 * sm(0, x.d, t), [540, 880], R.back + mo.svg + R.mid + R.light + b.back + th.back + b.front + th.front);
}

const shade = (y0, y1, a, c = mix(INK, M.wallD, 0.6)) => { if (a < 0.01) return ""; const [d, q] = GT.grad("l", [0, y0, 0, y1], [[0, c, 0], [1, c, a]]); return d + `<rect x="-140" y="${y0}" width="1360" height="${2100 - y0}" fill="${q}"/>`; };   // darkness from below
// ---------------------------------------------------------------- 6: FROM INSIDE THE COFFIN
function s6(t, x) {
  const h = (n) => hit(6, x, n), T = x.t0 + t, B = x.framing === "B", K = V.INSIDE.people, F = [h("finger1"), h("finger2"), h("finger3")], n = B ? [1, 2, 3].reduce((q, i) => q + clamp((t - h("nail" + i)) / 0.07), 0) : 0;
  const open = B ? 0 : keys(t, [[0, 1], [h("lid"), 1], [h("stop"), 0.42, (a, b, q) => clamp((q - a) / (b - a)) ** 1.25], [h("finger3") + 0.16, 0.42], [h("shut"), 0, (a, b, q) => clamp((q - a) / (b - a)) ** 1.6]]) + (t < h("finger3") ? jolt(t, h("stop"), 0.02, 5, 9) : 0);
  const kick = B ? [1, 2, 3].reduce((q, i) => q + jolt(t, h("nail" + i), 9, 9, 16), 0) : jolt(t, h("shut"), 8, 9, 16), R = RO.room("INSIDE", { t: T, open: clamp(open), nails: n, sky: "ceiling", thread: 1 }), lt = { from: [540, 1800], col: E.candlePool, a: 0.45 }, ex = 112 + 900 * open;
  let ppl = "", hands = "", hub = null;
  if (!B && open > 0.02) {
    // her three fingers come over the lid's edge and stop it; his hand beside them lifts them off, one, two, three
    const wrapT = [0, 1, 2].map((i) => sm(h("stop") - 0.17 + 0.03 * i, h("stop") - 0.02 + 0.03 * i, t)), lift = F.map((f) => sm(f - 0.15, f + 0.06, t)), yF = 1212, hers = PP.edgeFingers({ x: ex, y: yF, k: 0.7, turn: [0, 1, 2].map((i) => (t < h("stop") + 0.08 ? 1 - wrapT[i] : lift[i])), tuck: 1 - sm(h("stop") - 0.36, h("stop") - 0.14, t) + sm(h("finger3") + 0.1, h("finger3") + 0.28, t) });
    const spot = (i) => [ex - 4, yF + (i - 1) * 62 - 4], ways = [0, 1, 2].reduce((L, i) => [...L, [F[i] - 0.15, spot(i)], [F[i] + 0.06, add(spot(i), [-46, -26])]], [[h("stop"), [212, 1560]]]), hp = keys(t, [...ways, [F[2] + 0.86, [212, 1560]]]), grab = sm(h("stop"), F[0] - 0.15, t) * (1 - sm(F[2] + 0.06, F[2] + 0.78, t));
    if (open > 0.05) ppl = PP.person("sheriff", { ...at(K.sheriff), x: 552, y: 760, k: 235, t: T, legs: false, light: lt, yaw: 4, pitch: 4, expr: "tired", look: [0.3, 0.8], hat: true, hands: { L: { at: [512, 1226], z: 0.8, pose: "grip", aim: [0.3, -0.9, 0.2], held: (q) => GT.hammer({ x: q.x, y: q.y, k: 1.05, ang: 14 }).svg }, R: false } }).svg
      + PP.person("mother", { ...at(K.mother), x: 798, y: 900, k: 262, t: T, legs: false, light: lt, yaw: -14, pitch: 16, expr: { from: "seeing", to: "scared", u: sm(0.1, 0.4, t) }, look: [-0.4, 0.8], hands: { L: false, R: false } }).svg
      + (hub = PP.person("husband", { ...at(K.husband), x: 312, y: 868, k: 290, t: T, legs: false, light: lt, yaw: 16, headYaw: lerp(10, 34, sm(h("stop"), h("stop") + 0.2, t)), pitch: 14, look: [lerp(0.2, 0.8, sm(h("stop"), h("stop") + 0.15, t)), 0.7], expr: { from: "calm", to: "hard", u: sm(h("stop"), h("stop") + 0.2, t) }, hands: { L: { at: hp, z: lerp(0.5, 0.95, grab), pose: "hold", aim: [0.95, lerp(0.5, -0.12, grab), 0.15], pole: [-0.8, 0.9, 0] }, R: false } })).front;
    ppl += hers.back; hands = hers.front + (hub?.hands ?? "");
  }
  const bw = { x: 540, y: 1640, k: 640, tight: 1, wrap: false, col: "yellow" }, bow = SC.bow(bw), id = GB.uid("sl"), dk = B ? 0.5 + 0.09 * n : 0.6 * (1 - sm(0, 0.75, open)), edge = B ? 0 : lerp(150, 1010, clamp(open * 1.12)), lit = !B && dk > 0.04 ? SC.bow(bw) : null;
  const bows = `<g>${bow.back}${bow.front}</g>` + shade(1340, 1560, dk) + (lit ? `<clipPath id="${id}"><path d="M150 1300L${edge.toFixed(1)} 1300L${(edge * 1.04 - 10).toFixed(1)} 2060L${120} 2060Z"/></clipPath><g clip-path="url(#${id})">${lit.back}${lit.front}</g>` : "");
  return cam(1.02 + 0.03 * sm(0, x.d, t), [540, 1000], R.back + ppl + R.mid + R.front + hands + bows + (B ? GT.fill(GT.quad(-140, -140, 1220, 2060), E.candlePool, 0.022) : "") + R.light, 0, kick);
}

// ---------------------------------------------------------------- 7: THE HILL. He walks past the mother like a man who has somewhere nice to go
function s7(t, x) {
  const h = (n) => hit(7, x, n), T = x.t0 + t, pan = sm(0.35, 2.75, t), R = GO.outside("HILL", { t: T, pan }), sx = R.at.shift?.[0] ?? R.at.shift, k = 168, st = 0.8, step = (h("step2") - h("step1")) * 2;
  const pStop = 2.54, raw = (t - h("step1")) / step, ph = raw < 2.3 ? raw : 2.3 + (pStop - 2.3) * (1 - Math.exp(-(raw - 2.3) / (pStop - 2.3))), adv = 2.49 * st * k * Math.sin(80 * Math.PI / 180), hx = 1062 - (pStop - ph) * adv + sx, hy = 828;
  const on = sm(h("hat") - 0.16, h("hat"), t), li = sm(h("lift") - 0.16, h("lift") + 0.14, t), lift = Math.max(0.55 * (1 - on), 0.62 * li), up = Math.max(1 - sm(h("hat") + 0.05, h("hat") + 0.42, t), sm(h("lift") - 0.5, h("lift") - 0.14, t)), sw = Math.cos(ph * 2 * Math.PI);
  const base = { x: hx, y: hy, k, t: T, yaw: 80, headYaw: lerp(70, 62, li), pose: "walk", step: ph, stride: st, hat: true, hatLift: lift, expr: { from: "calm", to: "smile", u: 0.55 + 0.45 * li }, look: [0.7, 0.1], roll: 3 * sw * (1 - li) + 7 * li, lean: 2 * li };
  const br = PP.person("husband", base).at, bp = br.brimR ?? [hx + 0.42 * k, hy - (0.36 + 0.3 * lift) * k], sp = [hx + (0.3 - 0.42 * sw) * k, hy + (2.42 - 0.12 * Math.abs(sw)) * k], hu = PP.person("husband", { ...base, hands: { R: { at: [lerp(sp[0], bp[0], up) + 0.34 * k * Math.sin(Math.PI * up) , lerp(sp[1], bp[1], up)], z: 0.34, pose: up > 0.5 ? "hold" : "relax", aim: [lerp(0.1, -0.6, up), lerp(1, -0.6, up), 0.1] } } });
  const mo = PP.person("mother", { x: 352 + sx, y: 905, k: 150, t: T, bonnet: true, yaw: 16, headYaw: keys(t, [[0, -20], [0.9, 30], [1.5, 44]]), expr: "seeing", look: [keys(t, [[0, -0.6], [0.7, 0], [1.2, 0.8]]), 0] });
  const gi = PP.person("girl", { x: 1330 + sx, y: 890, k: 152, t: T, yaw: -40, headYaw: -50, roll: 4 * sm(h("smile") - 0.1, h("smile") + 0.2, t), look: [-0.8, 0], expr: { from: "calm", to: "bride", u: Math.max(0.3, sm(h("smile") - 0.12, h("smile") + 0.12, t)) } });
  return cam(1.04, [540, 1200], R.back + gi.svg + mo.svg + R.mid + hu.svg + R.front + R.light, -46 * pan);
}

const moonlight = (x, y, r, a) => { const [d, q] = GT.grad("r", [x, y, r, r * 1.25], [[0, E.moonRay, a], [0.6, E.moonRay, a * 0.55], [1, E.moonRay, 0]]); return d + `<rect x="-140" y="-140" width="1360" height="2200" fill="${q}" style="mix-blend-mode:screen"/>`; };   // the moon in the room: lifts the walls and floor behind her, never her
// ---------------------------------------------------------------- 8, 9: IT STANDS IN THE ROOM. S = { t, C: claraBack options, z, mo: the mother's fists }
const FAR = { x: 560, feet: 1330, k: 165 }, NEAR = { x: 600, feet: 1560, k: 255 };
export function bedroom(S) {
  const R = RO.room("BED", { t: S.clock ?? 0, shadow: { x: S.C.x, feet: S.C.feet, k: S.C.k } }), c = claraBack({ pose: "stand", scarf: "yellow", ...S.C }), f = PP.fists({ open: 0, t: S.t });
  return cam(S.z ?? 1, S.zp ?? [540, 1000], R.back + moonlight(720, 960, 900, 0.1) + R.mid + c.svg + R.front + R.light + f.back + f.front, 0, S.dy ?? 0);
}
function s8(t, x) {
  const h = (n) => hit(8, x, n), T = x.t0 + t;
  if (x.framing === "A") {
    const R = RO.room("EYE", { t: T }), op = sm(h("open") - 0.03, h("open") + 0.09, t), mo = PP.person("mother", { x: 540, y: 960, k: 900, t: T, idle: 0.4, blink: 0, wear: "night", legs: false, yaw: 0, headYaw: 4, roll: 5, expr: { from: "sleeping", to: "scared", u: op }, look: [lerp(0, -0.35, sm(0.36, 0.44, t)), lerp(0, -0.1, op)], light: { from: [1300, 500], col: E.moonRim, a: 0.4 } });
    return cam(1.0 + 0.05 * sm(0, 0.7, t), [540, 960], R.back + mo.svg + R.front + R.light);
  }
  const v = t - h("see"), sk = sm(h("sink"), h("sink") + 0.4, t), ha = h("hand"), hc = h("catch"), arm = 0.45 * clamp((t - ha + 0.12) / (hc - ha + 0.12)) + 0.55 * sm(ha - 0.12, hc, t);   // close to the body all the way
  return bedroom({ t: T, clock: x.t0 + h("see"), z: 1 + 0.09 * sm(0, x.d - h("see"), v), zp: [520, 900], C: { ...FAR, head: { tilt: 58 + 30 * sk + jolt(t, h("sink") + 0.36, 5, 3, 8) - 5 * sm(h("catch") - 0.05, h("catch") + 0.12, t) }, armOver: arm } });
}

function s9(t, x) {
  const h = (n) => hit(9, x, n), T = x.t0 + t, two = t > h("land1") + 0.14, s0 = h("step1") - 0.34, s1 = h("step2") - 0.42;
  const u = two ? keys(t, [[s1, 0], [h("step2"), 0.62], [h("land2"), 1]]) : keys(t, [[s0, 0], [h("step1"), 0.62], [h("land1"), 1]]), p = 0.44 * sm(s0 + 0.12, h("land1"), t) + 0.56 * sm(s1 + 0.14, h("land2"), t), P = (a) => lerp(FAR[a], NEAR[a], p);
  // the head is a weight on a rope: it stays behind, comes a quarter of a second late, goes past the point and stops with a jerk
  const H = lag((q) => ({ tilt: 83 - 17 * (sm(s0 + 0.1, h("land1") - 0.1, q) - sm(h("land1") - 0.12, h("land1") + 0.06, q)) - 21 * (sm(s1 + 0.1, h("land2") - 0.12, q) - sm(h("land2") - 0.14, h("land2") + 0.04, q)) }), t, { delay: 0.12 }), j = jolt(t, h("jerk"), 6, 3, 7);
  return bedroom({ t: T, clock: x.t0, z: 1.09 - 0.09 * sm(s0, h("land2"), t), zp: [520, 900], dy: jolt(t, h("land1"), 3, 6, 14) + jolt(t, h("land2"), 6, 6, 12) + 10 * p, C: { x: P("x"), feet: P("feet"), k: P("k"), head: { tilt: H.tilt + j }, late: H.late, armOver: 1, step: { u, leg: two ? "R" : "L", stride: two ? 1.15 : 0.9 }, swing: 9 * Math.sin((t - s0) * 5.2) * (sm(s0, s0 + 0.2, t) - sm(h("rail"), h("rail") + 0.5, t)) } });
}

// ---------------------------------------------------------------- 10: UNDER THE BLANKET
function s10(t, x) {
  const h = (n) => hit(10, x, n), T = x.t0 + t, sink = sm(h("sink"), h("down"), t) + jolt(t, h("down"), 0.07, 3, 6), sit = sm(h("sink") - 0.12, h("down"), t), br = ["breath1", "breath2", "breath3"].reduce((q, n) => q + Math.exp(-(((t - h(n) - 0.16) / 0.15) ** 2)), 0), R = RO.room("UNDER", { t: T, sink, sit });
  const m = PP.underQuilt({ t: T, y: 1080 + 9 * br, look: [keys(t, [[0, 0], [0.5, 0], [0.58, 0.45], [h("sink"), 0.45], [h("sink") + 0.08, -0.5], [h("down"), -0.35], [h("down") + 0.1, 0]]), keys(t, [[0, -0.6], [h("down") + 0.05, -0.75], [h("down") + 0.2, -0.95]])], shut: Math.max(0, 1 - Math.abs(t - 2.42) / 0.09) });
  return cam(1.02 + 0.012 * br + 0.04 * sm(0, x.d, t), [540, 1080], R.back + R.mid + moonlight(560, 560, 900, 0.1) + `<g transform="${R.at.tip}">${m.back}${m.front}</g>` + R.front + R.light);
}

// ---------------------------------------------------------------- 11: THE STREET
function s11(t, x) {
  const h = (n) => hit(11, x, n), T = x.t0 + t, R = GO.outside("STREET", { t: T }), [hw, gw] = V.STREET.inWindow, la = sm(h("laugh") - 0.1, h("laugh") + 0.12, t), W = { t: T, legs: false }, go = clamp((t - h("go")) / 0.66), gx = 600 * go ** 1.35;
  const inside = PP.person("husband", { x: hw[0] - 6, y: hw[1] - 6, k: 122, ...W, wear: "shirt", yaw: 34, headYaw: 44, expr: { from: "smile", to: "laugh", u: la }, roll: -4 * la, shake: 0.4 * la }).svg + PP.person("girl", { x: gw[0] + 8, y: gw[1], k: 114, ...W, yaw: -34, headYaw: -44, roll: 6 * la, expr: { from: "calm", to: "laugh", u: la }, shake: 0.5 * la }).svg;
  const pat = Math.exp(-(((t - h("pat1")) / 0.09) ** 2)) + Math.exp(-(((t - h("pat2")) / 0.09) ** 2)), off = sm(h("go") - 0.36, h("go") + 0.1, t), see = sm(h("view") - 0.2, h("view") + 0.1, t);
  const mo = { who: "mother", ...at(V.STREET.people.mother), x: 300, y: 905 + 5 * pat, t: T, z: 0, yaw: 26, headYaw: lerp(42, 62, see), pitch: lerp(-8, 2, see), expr: { from: "hope", to: "startled", u: see }, look: [0.8, lerp(-0.5, 0, see)] };
  const sh = { who: "sheriff", x: 760 + gx, y: 715, k: 300, t: T, z: 0.1, yaw: lerp(-26, 62, off), headYaw: lerp(-42, 66, off), pitch: lerp(9, 2, off), expr: "tired", look: [lerp(-0.6, 0.6, off), 0.4], talk: x.talk("L09", T), pose: go > 0 ? "walk" : "stand", step: 0.05 + go * 0.8, stride: 1.05, hands: { L: { at: [lerp(424, 700 + gx, off), lerp(1100 - 58 * (1 - clamp(pat)), 1420, off)], z: 0.8, pose: "flat", aim: [lerp(-0.8, 0.2, off), lerp(0.25, 1, off), 0.2], palm: "down", pole: [0.4, 1, 0] } } };
  return cam(1.0 + 0.2 * sm(h("go") + 0.1, x.d, t), [620, 860], R.back + inside + R.mid + PP.group([mo]).svg + (gx < 599 ? PP.person("sheriff", { ...sh, z: undefined }).svg : "") + R.front + R.light);
}

// ---------------------------------------------------------------- 12: THE SECOND NIGHT. She sits on the bed
function s12(t, x) {
  const h = (n) => hit(12, x, n), T = x.t0 + t, R = RO.room("BED", { t: T }), op = sm(h("open"), h("open") + 0.55, t), tu = 11 * sm(h("listen"), h("listen") + 0.3, t) + jolt(t, h("listen") + 0.28, 1.6, 3, 9);
  const c = claraBack({ ...at(V.BED.people?.sit ?? V.BED.sit), seat: V.BED.seat, scarf: "yellow", head: { turn: tu, tilt: 9 + 3 * sm(h("listen"), h("listen") + 0.4, t) } }), f = PP.fists({ open: op, t: T });
  return cam(1.0 + 0.07 * sm(0, x.d, t), [540, 1000], R.back + R.mid + R.front + moonlight(720, 960, 900, 0.1) + c.svg + R.light + f.back + f.front);
}

// ---------------------------------------------------------------- 13, 14: FROM THE FRONT. Only we see it. S = { t, C: claraFront options, m: the mother behind her, grip [x, y] of the mother's hand on the shoulder }
const MOON = { from: [-200, 500], col: E.moonRim, a: 0.4 };
export function front(S) {
  const R = RO.room("FRONT", { t: S.t }), K = V.FRONT, c = claraFront({ ...at(K.people.clara), t: S.t, ...S.C, bow: { x: K.bow[0] + (S.dx ?? 0), y: K.bow[1], k: K.bow[2], tight: 0.7, ...(S.C?.bow ?? {}) }, x: K.people.clara[0] + (S.dx ?? 0) });
  // her arm comes from behind, round the outside, and the hand lies on her daughter's shoulder beside the bow
  const m = PP.person("mother", { x: 838, y: 716, k: 305, armLong: 1.2, t: S.t, wear: "night", legs: false, yaw: -14, headYaw: -34, light: MOON, expr: "laughCry", ...S.m, hands: { R: { at: S.grip, z: 1.45, pose: "flat", aim: [-0.85, 0.5, 0.2], palm: "down", pole: [0.9, 0.7, 0.1] } } });
  return cam(S.z ?? 1, S.zp ?? [500, 1050], R.back + R.mid + m.front + c.back + c.under + m.hands + c.over + R.front + R.light);
}
function s13(t, x) {
  const h = (n) => hit(13, x, n), T = x.t0 + t;
  if (x.framing !== "B") {
    const R = RO.room("CRAWL", { t: T }), cr = keys(t, [[0, 0], [h("touch") + 0.02, 1]], (a, b, q) => { const u = clamp((q - a) / (b - a)); return u + 0.05 * Math.sin(u * 4 * Math.PI); }), c = claraBack({ x: 330, y: 742, k: 270, seat: 1345, scarf: "yellow", head: { tilt: 9, turn: 0 } }), to = c.at.shoulderR ?? [480, 1030];
    const mx = lerp(915, 700, cr), my = 812 - 16 * Math.abs(Math.sin(cr * 2 * Math.PI)), re = sm(0.2, h("touch"), t);
    const m = PP.person("mother", { x: mx, y: my, k: 250, t: T, wear: "night", pose: "kneel", yaw: -62, headYaw: -58, pitch: -4, bow: 44 - 8 * re, expr: "laughCry", tear: 0.7, talk: x.talk("L11", T), light: MOON, look: [-0.8, 0], hands: { L: { at: [lerp(mx - 190, to[0] - 26, re), lerp(1290, to[1] + 4, re)], z: 0.9, pose: ["flat", "grip"][re > 0.9 ? 1 : 0], aim: [-1, 0.15, 0.1], palm: "down" }, R: { at: [mx - 40 + 30 * Math.sin(cr * 6), 1318], z: 1.0, pose: "flat", aim: [-1, 0.3, 0.1], palm: "down" } } });
    return cam(1.0 + 0.08 * sm(0, 0.83, t), [430, 960], R.back + R.mid + c.svg + m.svg + R.front + R.light);
  }
  const pu = sm(h("pull"), h("pull") + 0.12, t) - 0.6 * sm(h("pull") + 0.16, h("pull") + 0.6, t), dx = 34 * pu, fall = clamp((t - h("slip")) / 0.3), sl = fall * fall, got = sm(h("catch") - 0.02, h("catch") + 0.14, t);
  const tilt = 44 * sl - 9 * got + jolt(t, h("catch"), 5, 3, 7), ca = sm(h("slip") + 0.12, h("catch") + 0.02, t);
  return front({ t: T, z: 1.0 + 0.05 * sm(h("catch"), x.d, t), dx, C: { head: { tilt: tilt - 5 * pu * (1 - fall), slip: [-66 * sl + 10 * got, 8 * sl] }, catch: ca, catchSide: "L", bow: { sway: 14 * jolt(t, h("pull"), 1, 1.6, 3) } }, m: { talk: x.talk("L11", T), tear: 0.8, shake: 0.4, roll: -4 }, grip: [764 + dx, 1366] });
}
function s14(t, x) {
  const h = (n) => hit(14, x, n), T = x.t0 + t, re = sm(h("reach"), h("find"), t), cl = sm(h("close") - 0.1, h("close") + 0.2, t), tk = x.talk("L12", T), tr = 0.35 * sm(0, 0.4, t) + 0.65 * (sm(h("forget") - 0.15, h("forget") + 0.1, t));
  const G = [764, 1366];
  return front({ t: T, z: 1.05 + 0.13 * sm(0, x.d, t), zp: [500, 1000], C: { head: { tilt: 35 - 27 * sm(0.05, 0.75, t) + 3 * sm(h("forget") - 0.1, h("forget") + 0.4, t), slip: [-56 + 46 * sm(0.05, 0.75, t), 8 - 8 * sm(0.05, 0.75, t)], nod: 5 * sm(h("forget"), h("forget") + 0.5, t) }, catch: 1, catchSide: "L", talk: tk, tremble: tr, reachBack: re, reachSide: "R", at: { hand: [G[0] + 72 + 24 * (1 - cl), G[1] + 60 + 30 * (1 - cl)] } },
    m: { headYaw: -34 + 6 * cl, roll: lerp(-4, -10, cl), pitch: 6 * cl, tear: 0.8, look: [-0.6, lerp(0, 0.6, sm(h("find"), h("find") + 0.2, t))], expr: { from: "laughCry", to: "hope", u: sm(h("find") - 0.2, h("find") + 0.4, t) } }, grip: G });
}

// ---------------------------------------------------------------- 15, 16: THE NEXT ONE, in the shop's mirror
export function shop(S) {
  const t = S.t, R = GO.outside("SHOP", { t, bright: S.bright ?? 0 }), K = V.SHOP, [tx, ty] = K.throat, p = S.pull ?? 0, sw = S.sway ?? 0;
  const bow = (q) => { const b = SC.bow({ x: q.throat[0], y: q.throat[1] + 0.1 * q.k, k: 1.12 * q.k, neck: 0.19, col: "blue", tight: S.tight ?? 1, open: S.open ?? 0 }); return b.back + b.front; };
  const mo = S.mother ? PP.person("mother", { ...at(K.people.mother), x: 236, y: 742, k: 140, t, yaw: 12, headYaw: 20, legs: false, expr: "startled", hands: { R: { at: S.fist, z: 0.9, pose: "fist", aim: [0.1, -1, 0.3], palm: "us" } }, ...S.mo }).svg : "";
  const hx = 78 + 34 * p, g = PP.group([{ who: "girl", ...at(K.people.girl), t, z: 0, yaw: -6 + 10 * sw, headYaw: -14 + 16 * sw, roll: -4 + 4 * sw, expr: "vain", look: [-0.3, 0.2], scarf: bow, ...S.girl, hands: { L: { at: [476 + 6 * sw, 1500], z: 0.72, pose: "cover", aim: [1, 0.35, 0.1], palm: "down", pole: [-1, 0.8, 0] }, R: { at: [540 + 6 * sw, 1488], z: 0.8, pose: "cover", aim: [-1, 0.35, 0.1], palm: "down", pole: [1, 0.8, 0] } } },
    { who: "husband", ...at(K.people.husband), t, z: -0.62, wear: "shirt", yaw: -10, headYaw: -30, expr: "smile", ...S.hu, hands: Object.fromEntries([["L", -1], ["R", 1]].map(([q, g]) => [q, { at: [tx + g * hx, ty + 38 + 6 * p], z: 1.4, pose: "hold", aim: [-g * 0.9, 0.35, 0.1], palm: [0, -1, -0.3], pole: [g, 0.5, 0] }])) }]);
  return cam(S.z ?? 1, S.zp ?? [540, 1100], R.back + mo + R.mid + g.svg + R.front + R.light);
}
function s15(t, x) {
  const h = (n) => hit(15, x, n), T = x.t0 + t, P = pulls(t, h("pull1"), h("pull2")), la = sm(h("laugh") - 0.12, h("laugh") + 0.12, t), open = 0.94 * (1 - keys(t, [[h("cloth"), 0], [h("tied"), 1]], (a, b, q) => clamp((q - a) / (b - a))));
  return shop({ t: T, z: 1.0 + 0.08 * sm(0, x.d, t), zp: [500, 1150], open, tight: P.tight, pull: P.out + 0.7 * open, girl: { expr: { from: "vain", to: "laugh", u: la }, roll: -4 + 7 * la, shake: 0.35 * la, headYaw: -14 + 8 * la, y: 950 + 4 * P.out }, hu: { headYaw: -26, pitch: 16, look: [-0.5, 0.9], expr: { from: "warmLie", to: "hard", u: 0.55 * P.out }, talk: x.talk("L13", T) } });
}
function s16(t, x) {
  const h = (n) => hit(16, x, n), T = x.t0 + t, kn = [1, 2, 3].reduce((q, i) => Math.max(q, Math.exp(-(((t - h("knock" + i)) / 0.06) ** 2))), 0), up = sm(h("knock1") - 0.5, h("knock1") - 0.15, t), lo = sm(h("look"), h("look") + 0.22, t), sm2 = sm(h("smile") - 0.1, h("smile") + 0.25, t);
  const was = 1 - sm(0, 0.5, t), z = lerp(1.08, 1.3, sm(0.2, x.d, t)), zp = [lerp(500, 300, sm(0.2, x.d, t)), lerp(1150, 790, sm(0.2, x.d, t))], sway = Math.sin(t * 1.9), inn = out(-0.2, 0.9, t);   // the same shot goes on: the light changes and she comes to the window
  return shop({ t: T, z, zp, bright: sm(h("bright") - 0.25, h("bright") + 0.4, t), tight: 1, pull: 0.55, sway, mother: true, fist: [lerp(318, 342, up) + 8 * kn - 230 * (1 - inn), lerp(930, 772, up) + 3 * kn], mo: { x: 236 + 3 * kn - 230 * (1 - inn), expr: { from: "seeing", to: "startled", u: up }, look: [0.8, 0.2] },
    girl: { expr: { from: "vain", to: "laugh", u: was }, shake: 0.35 * was, y: 950 + 2 * was, roll: lerp(-4 + 4 * sway, 3, was), headYaw: lerp(-14 + 16 * sway, -6, was) }, hu: { headYaw: lerp(-26, -62, lo), pitch: lerp(16, 0, lo), look: [lerp(-0.5, -0.9, sm(h("look") - 0.1, h("look"), t)), lerp(0.9, 0.1, lo)], expr: { from: "warmLie", to: "smile", u: sm2 } } });
}

const SHOT = { 1: s1, 2: s2, 3: s3, 4: s4, 5: s5, 6: s6, 7: s7, 8: s8, 9: s9, 10: s10, 11: s11, 12: s12, 13: s13, 14: s14, 15: s15, 16: s16 };
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot]?.(x.s, x) ?? ""; }

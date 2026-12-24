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
export const HAS = [1];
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
export function coffin(S) {
  const t = S.t, R = RO.room("COFFIN", { t }), lt = { from: [540, 1500], col: E.candlePool, a: 0.4 };
  const gs = [[472, 566, 92, 2, 170], [586, 540, 100, 1, 158], [1030, 520, 108, 4, -158]].map(([x, y, k, n, yaw]) => PP.person("guest", { x, y, k, n, yaw, t: t * 0.5, legs: false }).svg).join("");
  const hu = person("COFFIN", "husband", { t, legs: false, light: lt, yaw: 6, bow: 14, ...S.hu, hands: { L: false, R: false } });
  const mo = person("COFFIN", "mother", { t, legs: false, light: lt, yaw: -26, headYaw: -24, pitch: 10, expr: "grief", grief: true, shake: 0.5, ...S.mo });
  const c = claraFront({ ...at(GP.HEAD), mask: 0, lie: 1, hands: "none", expr: "dead", head: S.head, bow: { x: 540, y: 1300, k: 620, tight: 0.8, ...S.bow } });
  const roots = { L: add(hu.at.shoulderL, [22, 16]), R: add(hu.at.shoulderR, [-18, 16]) }, g = GR.grip({ ...at(GP.HEAD), who: "husband", from: "above", hold: S.hold ?? 1, go: S.go, roots, elbows: S.elbows, rootW: 0.17, t, tilt: S.gripTilt ?? 0 });
  const gu = S.guest > 0 ? GR.guestHand({ u: S.guest, at: S.guestAt, k: 285, ang: -4, pose: "flat", cuff: mix(M.white, M.linenS, 0.4), skin: { b: mix(M.brownL, M.skinS, 0.6), s: M.brown, l: M.skin } }).svg : "";
  const dim = GT.fill(GT.quad(-140, 300, 1220, 900), INK, 0.42);                                          // the guests stay in the dark, the three who matter in the light
  return cam(S.z ?? 1, S.zp ?? [540, 1000], R.back + gs + `<g opacity=".9">${dim}</g>` + mo.svg + hu.svg + R.mid + c.back + c.front + R.front + R.light + gu + g.front + (S.over ?? ""));
}
const HU1 = { yaw: -4, headYaw: -40, lean: -3, expr: "smile", look: [-0.9, 0.25], pitch: 6 };
function s1(t, x) {
  const h = (n) => hit(1, x, n), sh = 5 * Math.sin((t - 0.8) * 13) * sm(0.78, 0.9, t) * (1 - sm(1.3, 1.6, t));   // they shake hands, twice
  const turn = keys(t, [[h("roll"), 0], [h("stop"), 40], [h("roll2"), 41], [h("land"), 120, (a, b, q) => clamp((q - a) / (b - a)) ** 1.7], [h("land") + 0.16, 117]]) + jolt(t, h("land"), 3, 3.4, 9), nod = -0.06 * Math.min(turn, 100);
  const go = sm(h("letgo"), h("letgo") + 0.3, t), off = sm(h("letgo2"), h("letgo2") + 0.4, t);
  return coffin({ t, z: 1 + 0.06 * sm(0, x.d, t), zp: [GP.HEAD[0], GP.HEAD[1]], head: { turn, tilt: -0.085 * turn, nod }, hold: [1 - sm(h("letgo") - 0.05, h("letgo") + 0.12, t), 1 - sm(h("letgo2") - 0.05, h("letgo2") + 0.25, t)],
    elbows: { L: [142, 812], R: [640, 706] }, go: { L: { at: [356, 888 + sh], u: go, ang: 176, pose: "fist", elbow: [262, 800] }, R: { at: [728, 764], u: off, ang: 30, pose: "flat", elbow: [596, 690] } }, guest: lerp(0.74, 1, sm(0, 0.42, t)), guestAt: [186, 906 + sh], hu: HU1 });
}

const SHOT = { 1: s1 };
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot]?.(x.s, x) ?? ""; }

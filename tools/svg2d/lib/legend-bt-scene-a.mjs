// After you (Betobeto-san): THE SCENES A: shots 1-11 and 13a-16, the street (composer SA, 23 Dec 2026). SHOT-SPEC.md is the truth, times come from the kit x (x.t0, x.cues, x.word, x.LINE).
// ============================== USAGE ==============================
//   import * as A from "./legend-bt-scene-a.mjs";      A.draw("3", t, x) -> svg of the whole frame without grade, vignette, grain, captions (board.mjs does those; BT.mood is already set).
//   One function per framing, plain state object -> frame body: hook (1, 3) feet (2) ear (4, 5a) step (5b) masks (5c, 7) road (6) stick (8) rise (9a) palm (9b) long (10) corner (11) knows (13a) after (13b) above (14a) back (14b) row (15) fence (16).
//   Every one takes cam: [zoom, [pivot x, y], [dx, dy], roll]: set, snow and people move together (BP.cam). t = board seconds everywhere.
//   Step times that timing.json doesn't have are typed in STEP_LONG / STEP_CORNER (from fix/MIX-NOTES.md).
import * as BT from "./legend-bt-look.mjs";
import * as BP from "./legend-bt-plan.mjs";
import * as ST from "./legend-bt-street.mjs";
import * as SM from "./legend-bt-storm.mjs";
import * as PR from "./legend-bt-props.mjs";
import * as FP from "./legend-bt-prints.mjs";
import * as TH from "./folklore/cast/bt-thing.mjs";
import * as MI from "./folklore/cast/bt-mice.mjs";
import * as PP from "./folklore/base/people/betobeto.mjs";
const TAU = Math.PI * 2, { clamp, lerp } = BT, V = BP.VIEWS, B4 = 4 / 30;                    // a blink: the thing is 4 frames late
export const shotIds = ["1", "2", "3", "4", "5a", "5b", "5c", "6", "7", "8", "9a", "9b", "10", "11", "13a", "13b", "14a", "14b", "15", "16"];
const STEP_LONG = [27.93, 28.53, 29.13, 29.73, 30.33], STEP_CORNER = [32.38, 32.98];
// ---------------------------------------------------------------- motion helpers
const ss = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const out = (a, b, t) => 1 - (1 - clamp((t - a) / (b - a))) ** 3;                                              // fast in, soft end
const over = (a, b, t, o = 0.07) => { const u = (t - a) / (b - a); return u <= 0 ? 0 : u < 1 ? out(0, 1, u) * (1 + o * Math.sin(Math.PI * u)) : 1 + o * 0.6 * Math.exp(-4 * (u - 1)) * Math.sin((u - 1) * 7); };
const keys = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], ss(K[i - 1][0], K[i][0], t)); return K[K.length - 1][1]; };
const shake = (t, T0, amp = 3) => { let v = 0; for (const h of [].concat(T0)) { const s = t - h; if (s >= 0 && s < 0.6) v += amp * Math.exp(-9 * s) * Math.cos(s * 95); } return v; };
const blinks = (t, L) => Math.max(0, ...L.map((b) => 1 - Math.min(1, Math.abs(t - b) / 0.085)));                // typed blinks: 5 frames each
const mixE = (t, a, b, from, to) => { const u = ss(a, b, t); return u <= 0 ? from : u >= 1 ? to : { from, to, u }; };
const wrap = (cam, L) => `<g transform="${BP.cam(...(cam ?? []))}">${L.filter(Boolean).join("")}</g>`;
const mio = (move, t, view, o) => PP.person3("mio", move, t, view, o);
const puffs = (t, L, o) => L.map(([t0, d, s], i) => { const u = (t - t0) / d; return u > 0 && u < 1 ? PR.puff({ x: o.x, y: o.y, dir: o.dir ?? 0, u, size: s, seed: 3 + i, op: o.op }) : ""; }).join("");

// the ice on her back, the same crystals in 14b, 16, 17 and 18: u 0 (nothing) .. 1; ICE_BACK = as far as it comes in 14b (the scarf)
export const ICE_BACK = 0.86;
export const backIce = (u) => (u > 0 ? (b) => (b ? MI.growth(b.outline, u, { k: b.k, from: b.from, to: b.to, span: b.span, seed: 4, size: 0.16 }) : "") : undefined);

// ================================================================== HOOK: shots 1, 3
export function hook(o) {
  const t = o.t, L = { x: 690, y: 1800, r: 135 }, sw = o.swing ?? 1.6 * Math.sin(t * 1.9), S = ST.street("HOOK", t, { wind: o.wind ?? 0.2, lamp: { ...L, a: 1 }, prints: o.prints });
  const T = o.gone ? null : TH.thing("hook", { t: o.tt ?? t, hits: o.hits ?? [], open: o.open ?? 0, near: o.near ?? 0, show: o.show ?? 1, gust: o.gust ?? 0, breathFrom: o.breathFrom });
  let ln; const m = mio("stiff", t, "HOOK", { expr: "stiff", lamp: 1, grips: { R: [455, 1650] }, wind: o.scarf ?? 0, held: { R: (g) => { ln = PR.lantern({ ...L, t, swing: sw, stick: { hand: g } }); return ln.back; } }, ...(o.mio ?? {}) });
  return wrap(o.cam, [S.back, T ? "" : SM.fall(t, "HOOK", "back", { shot: o.shot, ...(o.fall ?? {}) }), T?.back, S.mid, m.svg, ln?.front, T?.front, T?.claws, S.front, o.puffs ? puffs(t, o.puffs, { x: m.at.mouth[0] + 96, y: m.at.mouth[1] + 18, dir: 4 }) : "", SM.fall(t, "HOOK", "front", { shot: o.shot, ...(o.fall ?? {}) }), S.light]);
}
// ================================================================== FEET: shot 2. She walks on the spot, the snow goes past; the huge prints are places IN the snow
export function feet(o) {
  const t = o.t, k = 230, X = 675, st = 1.35 * k, G = 1330, ph = o.phase, w = 450, sq = 0.42, D = st + 0.46 * k + w * 0.5 - 26, sx = (W) => X + W - ph * st;
  const lamp = (g) => PR.lantern({ x: g[0] + 90, y: g[1] + 212, r: 105, t, swing: o.lampSwing ?? 0, stick: { hand: g } }); let lp = null;
  const b = PP.boots({ x: X, y: G, k, phase: ph, t, snow: 0.5, settle: 0, person: { still: o.still ?? 0, wind: 0.15 }, held: (g) => { const l = lamp(g); lp = [g[0] + 90, g[1] + 212]; return l.back + l.front; } });
  const warm = { x: lp?.[0] ?? 900, y: G, r: 620, a: 0.55 }, P = [];
  for (let n = 0; n <= 5; n++) { const x = sx(n * st - st / 2); if (x > -160 && x < X - 0.2 * k && n <= ph + 0.02) P.push([G - 60, FP.side({ kind: "boot", sq, x, y: G + (n % 2 ? 12 : -14), w: 205, press: 1, seed: 11 + n, t, lamp: warm })]); }   // her own small prints: the huge ones land on them
  for (const h of o.huge) { const x = sx(h.n * st + st / 2 - D), y = G + (h.n % 2 ? 24 : -8); if (x < -w || !(h.h.press > 0)) continue; P.push([y, FP.side({ kind: "huge", sq, x, y, w, seed: 2 + h.n * 1.7, foot: h.n % 2 ? 1 : -1, t, lamp: warm, ...h.h, puffK: 0.72 * (h.h.puffK ?? 1) })]); }
  const S = ST.street("FEET", t, { run: ph * st, lamp: { x: warm.x, y: lp?.[1] ?? 900, r: 105, a: 0.9, gy: G + 40 }, prints: P.sort((a, c) => a[0] - c[0]).map((q) => q[1]).join("") });
  return wrap(o.cam, [S.back, SM.fall(t, "FEET", "back", { shot: 2 }), S.mid, b.svg, S.front, SM.fall(t, "FEET", "front", { shot: 2 }), S.light]);
}
// ================================================================== EARF: shots 4, 5a
export function ear(o) {
  const t = o.t, S = ST.street("EARF", t, { wind: o.wind ?? 0.2 }), T = TH.thing("ear", { t, lean: o.lean, hits: o.hits ?? [], swing: 1 }), m = mio("stand", t, "EARF", { lamp: 1, ...(o.mio ?? {}) });
  const mo = m.at.mouth, br = o.breath === false ? "" : PR.breath(t, { x: mo[0] + 10, y: mo[1] + 10, dir: -8, size: 300, period: 3.1, phase: o.phase ?? 0, pull: T.at.light, pullK: 1, words: o.words });
  return wrap(o.cam, [S.back, SM.fall(t, "EARF", "back", { shot: 4 }), T.back, S.mid, m.svg, T.front, T.claws, S.front, br, SM.fall(t, "EARF", "front", { shot: 4 }), S.light]);
}
// ================================================================== STEP: shot 5b
export function step(o) {
  const t = o.t, dist = 200, g0 = { x: 420, y: 1240, k: 300 }; let lp = [500, 640];
  const b = PP.boots({ mode: "slide", ...g0, u: o.u, dist, t, snow: 0.35, person: { wind: 0.1 }, held: (g) => { const l = PR.lantern({ x: g[0] + 96, y: g[1] + 235, r: 118, t, swing: o.swing ?? 0, stick: { hand: g } }); lp = [g[0] + 96, g[1] + 235]; return l.back + l.front; } });
  const late = PP.boots({ mode: "slide", ...g0, u: o.uLate, dist, t, body: false }).at, heel = [Math.max(late.heelL?.[0] ?? 540, late.R[0] + 0.4 * g0.k), Math.max(late.L[1], late.R[1])];   // where the hindmost heel was a blink ago
  const c = TH.stepClaw({ x: heel[0] + 28, y: heel[1] - 52, open: o.open ?? 0.6, k: 560, t });
  const S = ST.street("STEP", t, { lamp: { x: lp[0], y: lp[1], r: 118, a: 1, gy: 1240 }, prints: o.prints });
  return wrap(o.cam, [S.back, SM.fall(t, "STEP", "back", { shot: 5 }), S.mid, b.svg, o.puff ? FP.burst(o.puff, { x: g0.x - dist + 10, y: g0.y + 30, w: 250, sq: 0.4, seed: 4, k: 0.55 }) : "", c.claws, S.front, SM.fall(t, "STEP", "front", { shot: 5 }), S.light]);
}
// ================================================================== MASKS: shots 5c (moon) and 7 (her lantern below)
export function masks(o) {
  const t = o.t, L = { x: 372, y: 1745, r: 165 }, lit = o.lit ?? 0, S = ST.street("MASKS", t, { wind: o.wind ?? 0.15, ...(lit ? { lamp: { ...L, a: 1 } } : {}) });
  const T = TH.thing("masks", { t, down: o.down ?? 1, lit, lamp: lit ? [L.x, L.y] : undefined, eyes: o.eyes ?? 0, look: o.look, talk: o.talk ?? 0, hits: o.hits ?? [], swing: o.sway ?? 0.7 });
  const ln = lit ? PR.lantern({ ...L, t, swing: o.lampSwing ?? 0, stick: { hand: [-60, 1590] } }) : null;
  return wrap(o.cam, [S.back, SM.fall(t, "MASKS", "back", { shot: o.shot }), T.back, S.mid, T.front, T.claws, (o.drops ?? []).map(([x, y, t0]) => PR.drop(t, { x, y, t0, floor: 1960, r: 8, warm: 1 })).join(""), ln?.back, ln?.front, S.front, SM.fall(t, "MASKS", "front", { shot: o.shot }), S.light]);
}
// ================================================================== ROAD: shot 6
export function road(o) {
  const t = o.t; let ln, lp = [470, 1400];
  const m = mio("bowOut", o.tm, "ROAD", { ground: V.ROAD.ground, expr: "polite", lamp: 0.5, T: { down: 0, up: null }, grips: { L: [545, 1300] }, held: { L: (g) => { lp = [g[0] + 112, g[1] + 78]; ln = PR.lantern({ x: lp[0], y: lp[1], r: 52, t, swing: o.swing ?? 0, stick: { hand: g } }); return ln.back + ln.front; } }, ...(o.mio ?? {}) });
  const S = ST.street("ROAD", t, { wind: 0, lamp: { x: lp[0], y: lp[1], r: 52, a: 1, gy: V.ROAD.ground } }), mo = m.at.mouth;
  return wrap(o.cam, [S.back, SM.fall(t, "ROAD", "back", { shot: 6 }), S.mid, m.svg, S.front, o.puffs ? puffs(t, o.puffs, { x: mo[0] + 8, y: mo[1] + 6, dir: 40 }) : "", SM.fall(t, "ROAD", "front", { shot: 6 }), S.light]);
}
// ================================================================== STICK: shot 8
export function stick(o) {
  const t = o.t, y = V.STICK.stick.y, S = ST.street("KNOWS", t, { lod: 0, wind: 0.1 }), dy = o.dip ?? 0, c = TH.stickClaw({ u: o.u, frost: o.frost, frostTo: 440, x: 760, y, k: 560, t, lit: 0.5 }), mt = PP.mitten({ x: 380 + (o.mx ?? 0), y: y + (o.my ?? 0) - dy, k: 520, flat: 1, open: o.open ?? 0, frost: o.rime ?? 0, tremble: o.tremble ?? 0, t });
  const ln = PR.lantern({ x: 620, y: 1330, r: 230, t, swing: o.swing ?? 0, stick: [[120, y], [960, y]] });
  return wrap(o.cam, [S.back, SM.fall(t, "STICK", "back", { shot: 7, skip: [] }), `<g transform="translate(0 ${BT.n(dy)})">`, c.under, mt.back, ln.back, c.frost, mt.front, c.claws, ln.front, "</g>", S.light, SM.fall(t, "STICK", "front", { shot: 7, skip: [] })]);
}
// ================================================================== RISE: shot 9a
export function rise(o) {
  const t = o.t, T = TH.thing("rise", { t, lift: o.lift, lit: o.lit ?? 1, hits: o.hits ?? [], talk: o.talk ?? 0 }), ln = PR.lantern({ x: 0, y: 0, r: 105, t, hook: T.at.lamp, swing: o.swing ?? 0 }), q = ln.at.center ?? T.at.lampFor;
  const S = ST.street("RISE", t, { lamp: { x: q[0], y: q[1], r: 105, a: 1 } }), m = mio("lookUp", o.tm, "RISE", { expr: "search", lamp: 0.3 });
  return wrap(o.cam, [S.back, SM.fall(t, "RISE", "back", { shot: 9 }), T.back, T.front, ln.back, ln.front, T.claws, S.mid, m.svg, S.front, SM.fall(t, "RISE", "front", { shot: 9 }), S.light]);
}
// ================================================================== PALM: shot 9b
export const palm = (o) => wrap(o.cam, [TH.palmWall({ t: o.t, slap: o.slap, slide: o.slide, light: o.light }).back]);
// ================================================================== LONG: shot 10. n = how many steps it has gone (print n lies at FP.spot(LONG, n))
export function long(o) {
  const t = o.t, n = o.n, Z = 190 + 105 * (n - 0.45), g = FP.ground("LONG", 18, Z), k = 76 * g.s, T = TH.thing("walkAway", { t, x: g.x + 0.3 * k, y: g.y - 3 * k, k, ground: g.y, phase: n / 2, lit: o.lit ?? 0.8, hits: o.hits ?? [] });
  const ln = PR.lantern({ x: 0, y: 0, r: 0.17 * k, t, hook: T.at.lamp, swing: 7 * Math.sin(n * Math.PI - 0.7) }), q = ln.at.center ?? T.at.lamp, i = Math.floor(n + 1e-6);
  const S = ST.street("LONG", t, { dark: o.dark ?? 0, lamp: { x: q[0], y: q[1], r: 0.17 * k, a: 1 - 0.35 * (o.dark ?? 0), gy: g.y }, prints: FP.row("LONG", i + 1, { t, from: 1, last: FP.hit(t - o.lastHit), lamp: { x: q[0], y: g.y, r: 3.2 * k, a: 0.8 } }) });
  const h = V.LONG.heads.mio, m = mio("stand", t, "LONG", { y: h.y + (o.sink ?? 0), expr: "relief", ...(o.mio ?? {}) });
  return wrap(o.cam, [S.back, SM.fall(t, "LONG", "back", { shot: 10 }), T.back, T.front, ln.back, ln.front, T.claws, S.mid, o.puffs ? puffs(t, o.puffs, { x: h.x + 70, y: h.y + 40, dir: -24 }) : "", m.svg, S.front, o.dark > 0.02 ? `<g opacity="${BT.n(Math.min(1, o.dark * 1.3))}">${ln.halo ?? ""}${ln.front}</g>` : "", SM.fall(t, "LONG", "front", { shot: 10 }), S.light]);
}
// ================================================================== CORNER: shot 11
export function corner(o) {
  const t = o.t, S = ST.street("CORNER", t, { win: 0.12, wind: 0.15, lamp: { x: o.light[0], y: o.light[1], r: 26, a: o.a ?? 1 } }), T = TH.thing("far", { x: o.light[0], y: o.light[1], k: 78, t, phase: o.phase }), m = mio("stand", t, "CORNER", { ...(o.mio ?? {}) }), mo = m.at.mouth;
  return wrap(o.cam, [S.back, T.back, T.front, SM.fall(t, "CORNER", "back", { shot: 11 }), S.mid, m.svg, S.front, o.puffs ? puffs(t, o.puffs, { x: mo[0] - 10, y: mo[1] + 6, dir: 188 }) : "", SM.fall(t, "CORNER", "front", { shot: 11 }), S.light]);
}
// ================================================================== KNOWS: shot 13a
export function knows(o) {
  const t = o.t, S = ST.street("KNOWS", t, { win: 0.3 }), m = mio("stand", t, "KNOWS", { expr: "mustNot", lamp: o.lamp ?? 0, ...(o.mio ?? {}) }), mo = m.at.mouth;
  return wrap(o.cam, [S.back, SM.fall(t, "KNOWS", "back", { shot: 13 }), S.mid, m.svg, S.front, puffs(t, o.puffs ?? [], { x: mo[0] + 118, y: mo[1] + 20, dir: 2 }), SM.fall(t, "KNOWS", "front", { shot: 13 }), S.light]);
}
// ================================================================== AFTER: shot 13b. cm = how far she has run
export function after(o) {
  const t = o.t, near0 = 190 - o.cm, from = Math.max(0, Math.ceil((78 - near0) / 105)), n = from + 8, S = ST.street("AFTER", t, { run: o.cm * 11, win: 0.35, prints: FP.row("AFTER", n, { t, from, near: near0, last: {} }) });
  const T = TH.thing("far", { x: o.light[0], y: o.light[1], k: o.lk ?? 46, t, phase: o.phase }), m = mio("run", o.tm, "AFTER", { step: 0.36, wind: 0.55 + 0.2 * Math.sin(o.tm * 8.7), ...(o.mio ?? {}) }), b = m.at.head;
  return wrap(o.cam, [S.back, T.back, T.front, SM.fall(t, "AFTER", "back", { shot: 13 }), S.mid, puffs(t, o.puffs ?? [], { x: b[0] + 70, y: b[1] + 20, dir: -30 }), m.svg, S.front, SM.fall(t, "AFTER", "front", { shot: 13 }), S.light]);
}
// ================================================================== ABOVE: shot 14a. tau = her steps (whole = a boot lands in print number tau)
export function above(o) {
  const t = o.t, tau = o.tau, Sx = 62, St = 530, K = 480, kb = 178, yc = 830, n0 = Math.floor(tau), Y = (p) => yc + (tau - p) * St, X = (n) => 540 + (n % 2 ? -Sx : Sx), feetAt = {}; let P = "";
  for (let n = n0 - 2; n <= n0 + 3; n++) P += Y(n) > -400 && Y(n) < 2300 ? FP.above({ x: X(n), y: Y(n), k: K, foot: n % 2 ? -1 : 1, seed: 3 + n * 1.3, t }) : "";
  for (const n of [n0 - 1, n0]) { const u = clamp((tau - n - 1.12) / 0.88), e = ss(0, 1, u), h = Math.sin(Math.PI * u); feetAt[n % 2 ? "L" : "R"] = { x: X(n) + (n % 2 ? -1 : 1) * 16 * h, y: Y(lerp(n, n + 2, e)) + 20, lift: h, ang: (n % 2 ? -1 : 1) * 4 * h }; }
  let bu = ""; for (const n of [n0 - 1, n0]) { const s = (tau - n) * 0.36; if (s > 0 && s < 0.5) bu += FP.burst(s / 0.5, { x: X(n), y: Y(n) + 10, w: 230, sq: 0.95, seed: 5 + n, k: 0.35 }); }
  const sway = Math.cos(tau * Math.PI), hx = 540 + 15 * sway, hy = 1235 + 12 * Math.cos(tau * TAU), kh = 316; for (const [S, g] of [["L", -1], ["R", 1]]) if (feetAt[S]) feetAt[S].knee = [hx + g * 52, Math.max(feetAt[S].y + 150, hy + 170)];
  const S = ST.street("ABOVE", t, { run: tau * St, prints: P }), b = PP.boots({ mode: "above", k: kb, x: 540, feet: feetAt, t }), her = PP.girlAbove({ x: hx, y: hy, k: kh, ph: tau, roll: 2.5 * sway, t });
  return wrap(o.cam, [S.back, S.mid, bu, b.svg, her, S.front, SM.fall(t, "ABOVE", "front", { shot: 14 }), S.light]);
}
// ================================================================== BACK: shot 14b. ice 0..1 of backIce (ICE_BACK = at the scarf)
export function back(o) {
  const t = o.t, S = ST.street("BACK", t, { run: o.cm * 11, win: 0.4 }), m = mio("run", o.tm, "BACK", { step: 0.36, onTorso: backIce(o.ice) });
  return wrap(o.cam, [S.back, SM.fall(t, "BACK", "back", { shot: 14 }), S.mid, m.svg, S.front, SM.fall(t, "BACK", "front", { shot: 14 }), S.light]);
}
// ================================================================== ROW: shot 15
export function row(o) {
  const t = o.t, S = ST.street("ROW", t, { moon: o.moon, wind: 0, prints: FP.row("ROW", 16, { t: 0 }) }), m = mio("stand", t, "ROW", { ...(o.mio ?? {}) });
  return wrap(o.cam, [S.back, SM.fall(t, "ROW", "back", { shot: 15 }), S.mid, m.svg, S.front, SM.fall(t, "ROW", "front", { shot: 15 }), S.light]);
}
// ================================================================== FENCE: shot 16
export function fence(o) {
  const t = o.t, S = ST.street("FENCE", t, { wind: 0.15 }), d = PR.dog(t, { x: 205, y: 1590, k: 1.34, rail: 968, ...(o.dog ?? {}) }), m = mio("armOut", o.tm, "FENCE", { snow: 0.7, onTorso: backIce(o.ice), ...(o.mio ?? {}) });
  return wrap(o.cam, [S.back, SM.fall(t, "FENCE", "back", { shot: 16 }), d.back, S.mid, d.front, m.svg, S.front, SM.fall(t, "FENCE", "front", { shot: 16 }), S.light]);
}

// ================================================================== THE SHOTS
const SHOT = {
  "1": (t, x) => { const s = t - x.t0, c = x.cues.stepHit;
    return hook({ t, shot: 1, tt: t, hits: [c], open: over(x.t0 + 0.4, x.t0 + 1.3, t, 0.05) + 0.03 * Math.sin(Math.max(0, s - 1.3) * 5), near: 16 * ss(0.3, 2.4, s), swing: 2.4 * Math.exp(-1.6 * s) * Math.cos(s * 5) + 1.2 * Math.sin(t * 1.9),
      mio: { blink: blinks(t, [x.t0 + 0.62]), look: [keys(s, [[0.1, -1], [0.7, -1], [0.95, -0.86], [1.25, -1]]), keys(s, [[0.35, -0.35], [0.8, 0.3], [1.5, 0.3], [1.9, -0.4]])], headRoll: keys(s, [[0.4, 0], [1.2, 3.2], [2.4, 4]]), headYaw: keys(s, [[0.5, 0], [1.3, 3]]), shiver: 0.8 },
      puffs: [[x.t0 - 0.55, 1.7, 230], [x.t0 + 1.35, 1.7, 250]], breathFrom: [612, 1392], cam: [1 + 0.05 * ss(-0.6, 2.6, s), [500, 1080], [0, shake(t, c, 3)]] }); },
  "2": (t, x) => { const C = x.cues.steps, last = C[4], a = last - 0.5, ph = t < C[3] ? 1 + (t - C[0]) / 0.42 : t < a ? 4 : 4 + ss(a - 0.05, last, t), hit = (n) => (n < 5 ? C[n - 1] + B4 : x.cues.halfPress);
    const huge = [-1, 0, 1, 2, 3, 4, 5].map((n) => ({ n, h: n < 1 ? { press: 1 } : n < 5 ? FP.hit(t - hit(n)) : FP.hit(t - hit(5), { half: 0.5 }) })), stop = t - last;
    return feet({ t, phase: ph, still: Math.max(ss(C[3], C[3] + 0.3, t) * (1 - ss(a - 0.1, a + 0.1, t)), ss(last - 0.1, last + 0.35, t)), huge, lampSwing: t < last ? 5 * Math.sin((ph - 0.25) * Math.PI) : 6 * Math.exp(-1.7 * stop) * Math.cos(stop * 5.5),
      cam: [1.12 + 0.02 * ss(x.t0, last, t) + 0.06 * ss(last + 0.1, x.t1 - 0.25, t), [480, 180], [70 + 95 * ss(last - 0.1, x.t1 - 0.5, t), shake(t, [1, 2, 3, 4].map(hit), 3) + shake(t, hit(5), 1.5)]] }); },
  "3": (t, x) => { const s = t - x.t0, g0 = x.cues.gust, r = x.cues.redraw, gust = clamp((t - g0) / 0.35), here = r + 0.02, gone = gust >= 1 && t < here;
    const show = t < here ? (gust < 1 ? 1 : 0) : 0.06 + 0.44 * ss(here, here + 0.42, t) + 0.5 * ss(here + 0.42, here + 0.95, t), blow = Math.exp(-2.4 * Math.max(0, s - 0.35)) * ss(-0.1, 0.12, s), back2 = t >= here;
    const seen = x.t0 + 1.75;                                                                                    // she feels it again
    return hook({ t, shot: 3, gone, gust: gust < 1 ? gust : 0, show, near: back2 ? 40 : 16, open: back2 ? 0.35 + 0.65 * (1 - ss(here + 0.45, here + 1.15, t)) : 1, hits: back2 ? [8.17, 8.63] : [], wind: 0.2 + 0.8 * blow, scarf: 0.95 * blow, fall: { gustT0: g0 }, prints: FP.row("HOOK", 2, { lane: 40 }), swing: 17 * blow * Math.cos(s * 6) + 1.5 * Math.sin(t * 1.9),
      mio: { expr: mixE(t, x.t0 + 0.35, x.t0 + 0.6, "stiff", "search").from ? { from: "stiff", to: "search", u: ss(x.t0 + 0.35, x.t0 + 0.6, t) * (1 - ss(seen, seen + 0.16, t)) } : t < seen ? mixE(t, x.t0 + 0.35, x.t0 + 0.6, "stiff", "search") : { from: "search", to: "stiff", u: ss(seen, seen + 0.16, t) },
        look: [keys(s, [[0, -1], [0.42, -1], [0.62, 0.8], [0.92, 0.85], [1.08, -0.9], [1.5, -0.8], [1.72, -1]]), keys(s, [[0.4, -0.3], [0.7, 0], [1.6, -0.1], [1.85, -0.6]])], headYaw: keys(s, [[0.5, 3], [0.8, 9], [1.05, 9], [1.35, -9], [1.72, -9], [1.86, -2]]), headRoll: keys(s, [[0.1, 4], [0.5, 0], [1.8, 0], [2.3, 4]]), blink: blinks(t, [x.t0 + 0.14, x.t0 + 1.0]), shiver: 0.6 },
      puffs: [[x.t0 + 0.55, 1.4, 210], [x.t0 + 1.95, 1.4, 240]], breathFrom: back2 ? [612, 1392] : undefined, cam: [1.03 + 0.05 * ss(0.2, 2.6, s), [500, 1080], [7 * blow * Math.sin(s * 23), 0]] }); },
  "4": (t, x) => { const s = t - x.t0, H = [9.38, 10.58, 11.78], name = x.word("L04", "Betobeto-san."), rid = x.word("L04", "get"), sw0 = x.word("L04", "She") - 0.5;
    return ear({ t, hits: H, lean: keys(t, [[H[0] - 0.1, 0.1], [H[0] + 0.7, 0.46], [H[1] - 0.05, 0.42], [H[1] + 0.7, 0.8], [H[2] - 0.05, 0.75], [H[2] + 0.75, 1]]), phase: -x.t0 / 3.1 + 0.2,
      mio: { expr: t < rid - 0.5 ? mixE(t, name - 0.1, name + 0.2, "calm", "listen") : mixE(t, rid - 0.25, rid + 0.15, "listen", "remember"), blink: blinks(t, [x.t0 + 0.55, name + 1.35, rid - 0.12]),
        look: [keys(t, [[name, 0.25], [name + 0.16, -0.95], [name + 1.3, -0.9], [name + 1.5, -0.2], [name + 1.9, -0.95], [rid - 0.2, -0.95], [rid, 0.1]]), keys(t, [[name, 0.25], [name + 0.2, -0.12], [rid - 0.1, -0.1], [rid + 0.1, 0.05]])],
        headYaw: keys(t, [[name + 0.12, 0], [name + 0.6, 5], [rid, 5], [rid + 0.35, 0]]), headPitch: keys(t, [[sw0, 0], [sw0 + 0.16, -4], [sw0 + 0.36, 3.5], [sw0 + 0.7, 0], [rid, 0], [rid + 0.35, 4]]), headRoll: keys(t, [[name + 0.1, 0], [name + 0.7, 3], [rid, 3], [rid + 0.4, 0]]), shiver: 0.4 },
      cam: [1 + 0.05 * ss(0, x.t1 - x.t0, s), [600, 960], [0, 72]] }); },
  "5a": (t, x) => { const s = t - x.t0, w1 = x.word("L05", "After"), w2 = x.word("L05", "you."), shut = ss(w1 - 0.1, w1 + 0.06, t) * (1 - ss(w2 + 0.28, w2 + 0.42, t));
    return ear({ t, lean: 1, hits: [11.78], breath: false, mio: { expr: "remember", talk: 0.45 * x.talk("L05", t), blink: Math.max(shut, blinks(t, [x.t0 + 0.5])), look: [keys(t, [[x.t0, 0.1], [x.t0 + 0.4, 0.45], [w1 - 0.15, 0.4], [w2 + 0.35, -0.6]]), keys(t, [[x.t0 + 0.1, 0.05], [x.t0 + 0.45, 0.55], [w2 + 0.3, 0]])],
      headPitch: keys(t, [[x.t0, 4], [w1 - 0.05, 4], [w2, 15], [w2 + 0.4, 5]]), headRoll: keys(t, [[x.t0 + 0.2, 0], [x.t0 + 0.7, -2.5], [w2 + 0.3, 0]]), headYaw: keys(t, [[x.t0 + 0.2, 0], [x.t0 + 0.8, 4]]), shiver: 0.3 }, cam: [1.05 + 0.03 * ss(0, x.t1 - x.t0, s), [600, 960], [0, 72]] }); },
  "5b": (t, x) => { const a = x.t0 + 0.2, b = x.t0 + 0.8, u = (q) => clamp((q - a) / (b - a)), sink = x.t0 + 0.72;
    return step({ t, u: u(t), uLate: u(t - B4), open: 0.45 + 0.35 * ss(a, b, t) - 0.3 * ss(b + 0.1, b + 0.5, t), puff: clamp((t - sink) / 0.55), swing: 5 * Math.exp(-1.5 * Math.max(0, t - b)) * Math.sin((t - a) * 6) * ss(a, a + 0.2, t), prints: "", cam: [1 + 0.05 * ss(x.t0, x.t1, t), [430, 1240], [0, shake(t, sink, 2)]] }); },
  "5c": (t, x) => { const e = x.cues.eyesRoll; return masks({ t, shot: 5, lit: 0, sway: 0.25, eyes: over(e, e + 0.22, t, 0.02), look: [keys(t, [[e, -0.9], [e + 0.24, 0]]), keys(t, [[e, -1], [e + 0.24, 0.12]])], cam: [1.02 + 0.09 * ss(x.t0, x.t1 + 0.2, t), [600, 800], [0, 0]] }); },
  "6": (t, x) => { const w = x.word("L06", "After"); return road({ t, tm: t - x.cues.bow - 0.05, swing: 4 * Math.exp(-1.8 * (t - x.t0)) * Math.sin((t - x.t0) * 7), mio: { talk: x.talk("L06", t), shiver: 0.4, blink: blinks(t, [x.t0 + 0.34]) }, puffs: [[w - 0.02, 1.0, 95], [w + 0.27, 1.0, 110]], cam: [1 + 0.035 * ss(x.t0 - 0.2, x.t1 + 0.2, t), [420, 1100], [0, 0]] }); },
  "7": (t, x) => { const h = x.cues.headDown, s = t - h; return masks({ t, shot: 7, lit: 0.9, down: over(h - 0.28, h + 0.5, t, 0.035), hits: [h + 0.3], talk: x.talk("L07", t), lampSwing: 5 * Math.exp(-1.1 * Math.max(0, s - 0.2)) * Math.sin(Math.max(0, s - 0.2) * 5), drops: [[812, 1730, x.t0 + 1.35], [770, 1660, x.t0 + 2.4]], cam: [1 + 0.045 * ss(x.t0 + 0.4, x.t1 + 0.2, t), [540, 1040], [0, shake(t, h + 0.42, 2)]] }); },
  "8": (t, x) => { const c = x.cues.claws, L = x.cues.letgo, s = t - L, dip = 24 * over(L + 0.02, L + 0.24, t, 0.25);
    return stick({ t, u: 0.22 * ss(x.t0 - 0.1, c, t) + 0.78 * clamp((t - c) / 0.6), frost: ss(c + 0.62, L - 0.02, t), rime: 0.3 * ss(L - 0.24, L + 0.1, t), open: clamp((t - L + 0.02) / 0.2), tremble: ss(c, c + 0.4, t) * 1.2, mx: -640 * clamp((t - L - 0.17) / 0.33) ** 1.7, my: 1180 * clamp((t - L - 0.17) / 0.33) ** 1.9, dip, swing: 1.8 * Math.sin(t * 2.1) + (s > 0 ? 8 * Math.exp(-1.6 * s) * Math.sin(s * 7.5) : 0),
      cam: [1 + 0.05 * ss(x.t0, x.t1, t), [600, 960], [0, shake(t, [c, c + 0.16, c + 0.31, c + 0.47], 1.2)]] }); },
  "9a": (t, x) => { const u = keys(t, [[x.t0 + 0.02, 0], [x.t0 + 0.92, 1]]); return rise({ t, lift: u, tm: t - x.t0 + 0.05, hits: [x.t0], talk: x.talk("L09", t), swing: 9 * Math.sin((t - x.t0) * 6.2) * (0.3 + 0.7 * (1 - u)), cam: [1.04 - 0.03 * u + 0.1 * Math.sin(Math.PI * ss(0, 1, u)), [540, 960], [-162 * Math.sin(Math.PI * ss(0, 1, u)), lerp(-26, 24, u)]] }); },
  "9b": (t, x) => { const p = x.cues.palm, s = t - p; return palm({ t, slap: clamp((s + 0.09) / 0.13), slide: ss(0.22, 0.85, s), light: lerp(0.12, 0.98, clamp((t - x.t0) / (x.t1 - x.t0 - 0.02))), cam: [1.02 + 0.04 * ss(0, 0.9, s), [540, 980], [0, shake(t, p, 4)]] }); },
  "10": (t, x) => { const n = 2 + (t - STEP_LONG[0]) / 0.6, L = STEP_LONG.filter((q) => q <= t), last = L.length ? L[L.length - 1] : STEP_LONG[0] - 0.6, sigh = x.word("L10", "goes.") + 0.1;
    return long({ t, n, lastHit: last, hits: STEP_LONG, dark: 0.85 * ss(x.word("L10", "With") - 0.2, x.t1, t), lit: 0.8, sink: 14 * ss(sigh, sigh + 0.7, t), mio: { headPitch: keys(t, [[x.t0, -4], [sigh - 0.1, -7], [sigh + 0.8, 7]]), headYaw: keys(t, [[x.t0, 6], [x.t1, 2]]), headRoll: 3 * ss(sigh, sigh + 0.9, t) }, puffs: [[sigh, 1.9, 250], [sigh + 0.22, 1.9, 210]], cam: [1 + 0.04 * ss(x.t0, x.t1, t), [600, 900], [0, shake(t, STEP_LONG, 3) * clamp(1.15 - 0.2 * L.length)]] }); },
  "11": (t, x) => { const a = x.cues.lightStops, b = x.cues.lightTurns, st = x.word("L11", "street."), her = x.word("L11", "her"), left = x.word("L11", "left.");
    const lx = t < b ? lerp(432, 400, clamp((t - x.t0) / (a - x.t0))) : keys(t, [[b, 400], [STEP_CORNER[0], 296], [STEP_CORNER[1], 140], [x.t1 - 0.1, 30]]), ph = t < a ? (t - x.t0) * 0.8 : t < b ? 0.1 : 0.1 + (t - b) * 0.83;
    return corner({ t, light: [lx, 940 + 3 * Math.abs(Math.sin(ph * Math.PI * 2)) + (t > a && t < b ? 2 * Math.exp(-2 * (t - a)) * Math.sin((t - a) * 9) : 0)], phase: t > a && t < b ? undefined : ph, a: 1 - ss(150, 60, lx) * 0.6,
      mio: { expr: t < b ? mixE(t, a + 0.35, b - 0.1, "tired", "listen") : t < her - 0.15 ? mixE(t, b + 0.1, left + 0.1, "listen", "dread") : mixE(t, her - 0.1, her + 0.14, "dread", "shock"), look: [keys(t, [[b, -0.75], [left, -0.9], [st, -1]]), 0.05], blink: blinks(t, [x.t0 + 0.55, b - 0.32]), headYaw: keys(t, [[b + 0.1, 5], [left + 0.3, 0], [st, -5]]), headPitch: keys(t, [[a, 3], [b, 0], [her, -2]]), headRoll: keys(t, [[x.t0, 4], [a + 0.4, 3], [b + 0.2, 0]]) },
      puffs: [[x.t0 - 0.4, 1.6, 190], [her, 1.5, 170]], cam: [1 + 0.07 * ss(b - 0.2, x.t1 + 0.1, t) + 0.01 * ss(x.t0, b, t), [720, 1060], [0, 0]] }); },
  "13a": (t, x) => { const s = t - x.t0, g = x.word("L13", "Grandma"), sd = x.word("L13", "said.");
    return knows({ t, lamp: 0.55 * (1 - ss(0, 1.1, s)), puffs: [[x.t0 + 0.15, 1.5, 200], [sd - 0.05, 1.3, 230]], mio: { expr: t < sd ? "mustNot" : mixE(t, sd, sd + 0.2, "mustNot", "run"), look: [keys(t, [[x.t0 + 0.25, 0.12], [x.t0 + 0.5, -0.25], [g + 0.1, -0.2], [g + 0.32, 0.05]]), keys(t, [[x.t0 + 0.3, -0.15], [x.t0 + 0.55, 0.9], [g + 0.1, 0.85], [g + 0.3, -0.12]])], blink: blinks(t, [x.t0 + 0.42, g + 0.18]), headPitch: keys(t, [[x.t0 + 0.4, 0], [x.t0 + 0.85, 12], [g + 0.2, 12], [g + 0.55, -1], [sd + 0.05, -1], [sd + 0.25, 7]]), headRoll: keys(t, [[x.t0 + 0.4, 0], [x.t0 + 1, -3], [g + 0.5, 0]]), shiver: 0.5 }, cam: [1.01 + 0.06 * ss(x.t0, x.t1, t), [540, 920], [0, 0]] }); },
  "13b": (t, x) => { const b = x.cues.runBells[0], tm = t - b, cm = 291 * (t - x.t0); return after({ t, tm, cm, lk: 64, light: [lerp(372, 330, clamp((t - x.t0) / 1.4)), 936], phase: (t - 40.47) / 1.24 + 0.5, puffs: [[x.t0 - 0.1, 0.55, 80], [x.t0 + 0.62, 0.55, 80]], cam: [1 + 0.04 * ss(x.t0, x.t1, t), [540, 1000], [0, shake(t, x.cues.runBells, 1.5)]] }); },
  "14a": (t, x) => { const b = x.cues.runBells, tau = 4 + (t - b[4]) / 0.36; return above({ t, tau, cam: [1.01 + 0.03 * ss(x.t0, x.t1, t), [540, 900], [0, shake(t, b, 2)]] }); },
  "14b": (t, x) => { const tm = t - x.cues.runBells[0]; return back({ t, tm, cm: 291 * (t - x.t0), ice: ICE_BACK * clamp((t - x.t0 - 0.1) / (x.t1 - x.t0 - 0.2)) ** 0.66, cam: [1.02 + 0.05 * ss(x.t0, x.t1, t), [540, 1300], [0, shake(t, x.cues.runBells, 1.5)]] }); },
  "15": (t, x) => { const o1 = x.word("L15", "one"); return row({ t, moon: ss(x.t0 - 0.1, x.t0 + 0.9, t), mio: { headYaw: keys(t, [[x.t0, -8], [x.t0 + 0.55, -35], [o1, -35], [o1 + 0.5, -29]]), headPitch: keys(t, [[o1 - 0.05, 0], [o1 + 0.5, 11]]), headRoll: keys(t, [[o1, 0], [o1 + 0.6, 3]]) }, cam: [1.01 + 0.03 * ss(x.t0, x.t1, t), [430, 900], [lerp(6, -6, clamp((t - x.t0) / 3)), 0]] }); },
  "16": (t, x) => { const j = x.cues.dogJump, lv = x.word("L16", "her."), tn = x.word("L16", "Tonight,"), bk = x.cues.dogBark, out1 = x.t0 + 0.5;
    const happy = ss(j, j + 0.22, t) * (1 - ss(lv - 0.25, lv, t)), scared = keys(t, [[lv - 0.25, 0], [lv, 0.2], [tn + 0.05, 0.2], [tn + 0.28, 0.45], [bk - 0.2, 0.45], [bk + 0.05, 0.62]]), bark = keys(t, [[bk - 0.3, 0], [bk - 0.12, 0.45], [bk + 0.02, 1], [bk + 1.15, 1], [bk + 1.5, 0.72]]);
    return fence({ t, ice: ICE_BACK, tm: t - x.t0, dog: { happy, scared, bark, x: keys(t, [[tn + 0.1, 205], [bk - 0.1, 150], [bk + 0.04, 178]]) }, mio: { T: { out: out1 - x.t0, sink: bk + 0.35 - x.t0 }, expr: t < bk ? mixE(t, tn + 0.15, tn + 0.45, "smileDog", "puzzled") : mixE(t, bk + 0.3, bk + 0.7, "puzzled", "dread"), look: [keys(t, [[tn + 0.1, -0.35], [tn + 0.4, -0.8], [bk + 0.6, -0.8], [bk + 0.9, -0.3], [bk + 1.3, -0.7]]), keys(t, [[bk + 0.3, 0.1], [bk + 0.9, 0.5]])], blink: blinks(t, [x.t0 + 0.9, tn + 0.1, bk + 0.05]), headYaw: keys(t, [[bk, 0], [bk + 0.15, 7], [bk + 0.8, 3]]), headPitch: keys(t, [[tn, 0], [bk + 0.5, 1], [bk + 1.2, 8]]) },
      cam: [1.1 + 0.05 * ss(x.t0, x.t1, t), [560, 1150], [0, shake(t, [bk, bk + 0.4, bk + 0.82], 1.6)]] }); },
};
export function draw(shot, t, x) { const f = SHOT[shot]; if (!f) throw new Error(`scene-a: no shot ${shot}`); return f(t, x); }

// The coin game: shots 1-7 (SA, 25 Dec 2026). Contract: HAS, draw(shot, t, x) -> svg body (S0-scenes.md). Every time hangs on the kit's cues, words and framings.
// Shot 30 = shot 1's camera: push1(x) is the push line, copy or import it.
import * as KL from "./legend-ko-look.mjs";
import * as KP from "./legend-ko-plan.mjs";
import * as KR from "./legend-ko-room.mjs";
import * as KC from "./legend-ko-coin.mjs";
import * as PP from "./legend-ko-people.mjs";
import * as KH from "./folklore/cast/ko-hands.mjs";
import * as KK from "./folklore/cast/kokkuri.mjs";
import { blackFinger, strokeIn } from "./folklore/cast/ko-finger.mjs";
export const HAS = [1, 2, 3, 4, 5, 6, 7];
const { clamp, lerp } = KL, S = KP.SPOT, P = PP.person;
const ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const out = (a, b, v) => 1 - (1 - clamp((v - a) / (b - a))) ** 3;            // fast, then settles
const hit = (v, d = 9, w = 38) => (v <= 0 ? 0 : Math.exp(-d * v) * Math.sin(w * v));   // a blow that rings out
const bump = (v, w) => Math.max(0, 1 - Math.abs(v / w));
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const who = (view, w) => { const [x, y, k] = KP.VIEWS[view].people[w]; return { x, y, k }; };
const on = (view, uv, a) => KC.coinPt(view, uv, a);
const wrap = (z, s) => `<g transform="${z}">${s}</g>`;

export const push1 = (x) => KP.push(lerp(1, 1.045, x.u), [540, 800]);         // 1 and 30

// night light in the air behind the creature, so that its black arms and ears stand out: [x, y, rx, ry, a]
const haze = ([x, y, rx, ry, a]) => { const id = KL.uid("hz"), c = KL.E.moon; return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset=".55" stop-color="${c}" stop-opacity="${(a * 0.55).toFixed(3)}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
// room, creature, people, paper, coin, hands, light in the one order of the film
function stage(view, x, o) {
  const V = KP.VIEWS[view], R = KR.room(view, { t: x.t0 + x.s, candle: x.candle, lift: 0.5, ...(o.room ?? {}) }), C = o.creature ?? { back: "", front: "" }, Q = o.people ?? [], t = x.t0 + x.s;
  return wrap(o.z ?? "scale(1)", R.back + (o.haze ? haze(o.haze) : "") + C.back + (o.behind ?? "") + Q.map((p) => p.back + p.front).join("") + R.table + (V.paper && o.coin ? KC.paper(view, { t, ...(o.paper ?? {}) }).svg : "") + (o.coin ? KC.coin(view, o.coin, { t, ...(o.disc ?? {}) }).svg : "") + (o.arms ?? "") + Q.map((p) => p.hands).join("") + R.front + R.light + (o.lit ?? "") + C.front + (o.top ?? ""));
}
const armOf = (view, w, uv, a, ang, from, o = {}) => KH.armTo({ who: w, tip: on(view, uv, a), ang, k: 170, ky: 150, from, light: [-0.7, 0.5], h0: 0.4, ...o }).svg;

// one heavy drop on its way (p = its tip, v = how fast: longer), and the star it makes on paper (u 0..1)
const drip = (p, r, v = 0) => { const h = r * (2.1 + 2.6 * v), [x, y] = p, f = KL.n; return `<path d="M${f(x)} ${f(y - h)}C${f(x + r * 0.35)} ${f(y - h * 0.55)} ${f(x + r)} ${f(y - r * 1.25)} ${f(x + r)} ${f(y - r * 0.75)}C${f(x + r)} ${f(y + r * 0.35)} ${f(x - r)} ${f(y + r * 0.35)} ${f(x - r)} ${f(y - r * 0.75)}C${f(x - r)} ${f(y - r * 1.25)} ${f(x - r * 0.35)} ${f(y - h * 0.55)} ${f(x)} ${f(y - h)}Z" fill="${KL.E.spit}" stroke="${KL.E.ink}" stroke-width="${f(Math.max(3, r * 0.22))}" stroke-linejoin="round"/><ellipse cx="${f(x - r * 0.35)}" cy="${f(y - r * 0.8)}" rx="${f(r * 0.2)}" ry="${f(r * 0.4)}" fill="${KL.E.lightL}"/>`; };
function splat([x, y], r, u) {
  if (u <= 0) return ""; const g = 1 - (1 - clamp(u * 3)) ** 3, f = KL.n, pts = Array.from({ length: 17 }, (_, i) => { const a = i / 17 * 6.2832, q = r * g * (0.86 + (i % 5 ? 0.16 : 0.5) * KL.hash(i + 40)); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
  let d = `<path d="${KL.smoothPath(pts, true)}" fill="${KL.mix(KL.M.paperD, KL.E.ink, 0.38)}" opacity=".8"/><path d="M${f(x - r * 0.45)} ${f(y - r * 0.2)}Q${f(x - r * 0.2)} ${f(y - r * 0.55)} ${f(x + r * 0.25)} ${f(y - r * 0.45)}" fill="none" stroke="${KL.E.lightL}" stroke-width="${f(r * 0.13)}" stroke-linecap="round" opacity=".85"/>`;
  for (let i = 0; i < 9; i++) { const a = i * 0.698 + KL.hash(i + 7), v = r * (1.5 + 2.2 * KL.hash(i + 70)) * g, q = r * (0.1 + 0.12 * KL.hash(i + 90)); d += `<circle cx="${f(x + Math.cos(a) * v)}" cy="${f(y + Math.sin(a) * v)}" r="${f(q)}" fill="${u < 0.35 ? KL.E.spit : KL.mix(KL.M.paperD, KL.E.ink, 0.38)}"/>`; }
  return d;
}

// ---------------------------------------------------------------- 1: "Is there something behind me?"
function mio1(x, t) {
  const drop = x.cue.drop1, spit = x.cue.spit1, f = KK.fall(x.s, 0, drop - x.t0), q = t - spit;
  const p = P("mio", { ...who("MIO", "mio"), t, expr: "ask", talk: x.talk("L01", t), blink: q > 0 ? 0.55 * Math.exp(-q * 16) : 0,
    look: [0, -0.85 * ss(spit + 0.06, spit + 0.2, t) + 0.6 * ss(spit + 0.36, spit + 0.46, t)], fringe: q < 0 ? 0 : Math.exp(-q * 13) * Math.abs(Math.cos(q * 26)), hands: { L: { at: on("MIO", x.coin, [-0.35, -0.2]) } } });
  const C = KK.over({ t, ...f, jaw: 0.14 + 0.34 * out(drop, drop + 0.35, t), spit: t < drop + 0.05 ? null : { len: 0.36 * clamp((t - drop - 0.05) / (spit - drop - 0.05)) ** 1.6, u: x.s * 0.8 } });
  return stage("MIO", x, { z: push1(x), haze: [540, 470, 560, 760, 0.3], creature: C, people: [p], coin: x.coin, arms: armOf("MIO", "yui", x.coin, [0.45, 0.25], -140, [900, 1960]) });
}

// ---------------------------------------------------------------- 2: "No."
function yui2(x, t) {
  const a = x.at("L02"), e = x.voEnd("L02"), d = ss(a - 0.07, a + 0.03, t), up = ss(e + 0.12, e + 0.24, t), smile = ss(a - 0.04, a + 0.12, t);
  const y = P("yui", { ...who("YUI", "yui"), t, expr: { from: "scared", to: "fakeSmile", u: smile }, lookAbs: true, look: l2(l2([0.05, -1], [-0.45, 0.35], d), [0.05, -1], up), pitch: lerp(-7, 1, d) - 5 * up, talk: x.talk("L02", t), tremble: 0.35, blink: 0,
    hands: { L: { at: on("YUI", x.coin, [-0.4, -0.2]), tremble: 0.6 }, R: { at: [806, 1420], pose: "rest", aim: [-1, 0.2], el: [1062, 1392] } } });
  const m = P("mio", { x: 84, y: 1330, k: 400, t, yaw: 118, raise: 0.02, expr: "calm", noArms: true });
  return stage("YUI", x, { z: KP.push(lerp(1.2, 1.24, x.u), [600, 960]), haze: [590, 760, 640, 620, 0.2], people: [y], coin: x.coin, arms: armOf("YUI", "mio", x.coin, [0.4, 0.25], -140, [960, 1960]), top: m.svg });
}

// ---------------------------------------------------------------- 3: the coin goes to YES by itself
function top3(x, t) {
  const [a, b] = x.cue.scrape3, u = clamp((x.coin[0] - S.no[0]) / (S.yes[0] - S.no[0]), 0, 1.05), q = t - b, sh = q > 0 ? 5 * Math.exp(-q * 11) : 0, land = x.t1 - 0.2, fall = clamp((t - land + 0.13) / 0.13), WET = [500, 1010];      // the last thing: a wet drop from above, right on the sheet; 4 shows whose
  return stage("TOP", x, { z: KP.push(1.02 + 0.02 * ss(b, x.t1, t), [540, 960], sh * Math.sin(q * 95), sh * 0.6 * Math.cos(q * 80)), room: { candle: 1 }, coin: x.coin, disc: { ang: 40 * u }, paper: { scratch: KC.way(S.no, x.coin), crease: ss(a + 0.18, b, t) * (1 - 0.35 * ss(b, b + 0.2, t)), creaseAt: x.coin }, arms: KH.topArms("TOP", { coin: x.coin, lag: x.lag, t, mio: { tremble: q > 0 ? 2.5 : 1 }, yui: { tremble: q > 0 ? 2.5 : 1 } }).svg, behind: "", top: KC.strike("TOP", t, x.cue.mark[0], 0) + (fall < 1 && fall > 0 ? drip([WET[0] + 26 * (1 - fall), lerp(-60, WET[1], fall ** 1.6)], 15 + 14 * (1 - fall), 1.4) : splat(WET, 40, (t - land) / 0.25)) });
}

// ---------------------------------------------------------------- 4: "You lied."
function ear4(x, t) {
  const a = x.at("L03"), up = ss(x.t0 + 0.08, a - 0.02, t), puff = (s0) => clamp((x.s - s0) / 0.55), b1 = puff(0.02), b2 = puff(0.72), br = b2 > 0 ? b2 : b1, lift = Math.sin(Math.PI * clamp(br * 1.1));
  const C = KK.ear({ t, jaw: 0.16 + 0.2 * ss(0.05, 0.4, x.s) + 0.12 * ss(0.7, 1.0, x.s), breath: br, tilt: -2 * ss(0.6, 1.1, x.s), dx: 8 * ss(0.6, 1.2, x.s) });
  const dn = ss(x.t1 - 0.24, x.t1 - 0.1, t), F = C.at.fangL, d = x.s - 0.45, fl = clamp((d - 0.3) / 0.24);      // at the end she looks at the coin: 5 is there
  const m = P("mio", { ...who("MIONEAR", "mio"), t, expr: "hurt", look: [0, lerp(1, 0, up) + 0.95 * dn], pitch: lerp(12, 0, up) + 7 * dn, blink: 0.8 * bump(t - x.t1 + 0.24, 0.07), talk: x.talk("L03", t), hairLift: { x: C.at.mouth[0], y: C.at.mouth[1], a: 0.6 * lift }, hands: { L: { at: on("MIONEAR", x.coin, [-0.35, -0.2]) } } });
  return stage("MIONEAR", x, { z: KP.push(lerp(1, 1.04, x.u), [650, 1000]), creature: C, people: [m], coin: x.coin, top: d < 0 || fl >= 1 ? "" : drip([F[0] + 2, F[1] + 14 + 500 * fl * fl], 13 * clamp(d / 0.3), fl), haze: [420, 760, 620, 700, 0.2] });
}

// ---------------------------------------------------------------- 5: three fingers on the coin. A it lands, B very near: her finger slips to the rim, C she gets it on again and looks up
function coin5(x, t) {
  const q = x.cue, A = x.framing === "A", land = q.black5, black = clamp((t - x.t0) / (land - x.t0)), push = A ? 0.62 * ss(land + 0.07, x.f1 + 0.2, t) : 1, back = A ? 0 : hit1(q.back5 - 0.05, q.back5 + 0.05, t), slam = A ? 0 : t - q.back5 - 0.05, dip = 4 * ss(land - 0.04, land, t) + (slam > 0 ? 5 * Math.exp(-slam * 9) : 0);
  if (x.framing === "B") return macro5(x, t);
  const up = A ? 0 : ss(x.t1 - 0.34, x.t1 - 0.2, t), windup = A ? 0 : bump(t - q.back5 + 0.09, 0.08), breathe = A ? 0 : ss(q.back5 + 0.1, q.back5 + 0.4, t), jolt = slam > 0 ? Math.exp(-slam * 10) : 0, v = KP.VIEWS.COIN.people.yui, tw = up * (1 + 0.5 * hit(t - x.t1 + 0.3, 8, 30));
  const y = P("yui", { ...who("COIN", "yui"), ...(A ? {} : { x: v[0] + 6, y: v[1] - 26 - 10 * windup + 14 * jolt + 6 * breathe, k: 540 }), t, expr: A ? "clench" : { from: { from: "jerked", to: "clench", u: ss(x.f0, x.f0 + 0.08, t) }, to: "scared", u: 0.5 * breathe + 0.5 * up }, lookAbs: true,
    look: A ? l2([0.75, -0.75], [-0.35, 1], ss(x.t0 + 0.08, land - 0.02, t)) : l2([-0.55, 1], [0.35, -1], up), pitch: A ? 0 : 7 - 3 * windup + 5 * jolt - 14 * up, roll: A ? -2.5 * push : lerp(-6, 1, back) + 3 * tw, yaw: A ? 0 : lerp(-4, 3, up), braid: { mode: "hang", drift: A ? 0 : -0.03 * jolt }, sweat: ss(x.f0 + 0.2, x.f1 - 0.3, t), tremble: 0.9 * (1 - back) + 0.2, noArms: "L" });
  const pf = clamp((t - q.back5 - 0.12) / 0.55), puff = pf > 0 && pf < 1 && !A ? KK.breathOf([y.at.mouth[0], y.at.mouth[1] + 8], 78, pf, 120) : "";
  const F = KH.fingers5({ black, push, back, lean: A ? 0 : 0.6 * (1 - 0.5 * back), tremble: ss(land + 0.1, land + 0.4, t) * (1 - back), dip, t });
  const u = (t - x.f0) / (x.f1 - x.f0), z = A ? KP.push(lerp(KP.PUSH5[0], KP.PUSH5[0] * 1.05, u), KP.PUSH5[1], 0, -60) : KP.push(lerp(1.66, 1.74, u) + 0.03 * jolt, [470, 1130], 4 * jolt * Math.sin(slam * 90), 30);
  return stage("COIN", x, { z, people: [y], coin: x.coin, disc: { dip, wet: ss(land - 0.02, land + 0.06, t) }, arms: F.behind, behind: "", haze: [540, 700, 640, 560, 0.2], top: puff + F.black + F.mio });
}
const hit1 = (a, b, v) => clamp((v - a) / (b - a)) ** 2;      // gathers speed, stops dead
// 5B: no face. The coin fills the width: the black finger presses, the coin tips under it, a jerk tears it away from under her finger: only the very tip still hangs on the rim
function macro5(x, t) {
  const V = "MACRO", q = x.cue, s = t - x.f0, sl = q.slip5 - x.f0, j0 = sl - 0.07, jerk = hit1(j0, sl + 0.05, s), ring = s > sl + 0.05 ? hit(s - sl - 0.05, 11, 60) : 0, press = ss(0, 0.16, s), d = [96 * jerk + 7 * ring, 30 * jerk + 3 * ring], tilt = 3.2 * press * (1 - jerk) + 1.1 * jerk + 1.2 * ring, off = 1 - (1 - clamp((s - sl + 0.03) / 0.16)) ** 2, hold = ss(sl + 0.13, sl + 0.4, s), dip = 10 * press;
  const uv = S.yes, C = KP.coin(V, uv), pt = (a, b, w = 1) => { const p = KC.coinPt(V, uv, [a, b], { dip, tilt }); return [p[0] + d[0] * w, p[1] + d[1] * w]; }, sh = (a, k) => [a * (Math.sin(t * 47 + k) * 0.6 + Math.sin(t * 83 + 2 * k) * 0.4), a * (Math.sin(t * 59 + 3 * k) * 0.6 + Math.sin(t * 97 + k) * 0.4)];
  // Yui's finger comes over the far left rim, from her side of the table
  const tr = sh(2 + 5 * hold * (1 - 0.25 * ss(0.9, 1.3, s)), 2), e0 = pt(-0.42, -0.1), e1 = pt(-0.925, -0.16), T = l2(e0, e1, off), tip = [T[0] + tr[0], T[1] + tr[1] * 0.6 - 9], ang = lerp(68, 74, off) - 2 * press * (1 - off) + tr[0] * 0.15, k = lerp(590, 575, off), li = [0.25, 0.85];
  const Y = KH.armTo({ who: "yui", tip, ang, k, ky: 540, from: [-260, -420], via: [-190, 60], h0: 0.36, light: li, bend: 0.5 * press * (1 - off) + 0.7 * off, press: 1 - 0.7 * off, thumb: 0.5, back: 0.02, shadow: [lerp(10, -30, off), lerp(26, 92, off), 0.42], log: { hand: { holds: "coin" } } });
  const mt = pt(0.42, 0.52), tm = sh(1.6, 7), X = KH.armTo({ who: "mio", tip: [mt[0] + tm[0], mt[1] + tm[1]], ang: 222, k: 600, ky: 560, from: [1500, 2400], light: li, press: 1, thumb: 0.4, back: 0.02, shadow: [-18, 34, 0.45], log: { hand: { holds: "coin" } } });
  // the black finger stands on the coin and tears it along
  const bt = pt(0.14, -0.06), lag = 1 - 0.35 * (jerk < 1 ? jerk : 0), J = [[1090, -260], [1052, 330], [935, 830]].map(([a, b], i) => [a + d[0] * [0.2, 0.6, 1.0][i] * lag + 26 * press * [0, 0.6, 1][i], b + d[1] * [0, 0.5, 1][i] + 24 * press * [0.2, 0.8, 1][i]]), B = blackFinger({ from: J[0], to: bt, pts: [...J, bt], w: 214, t, warm: 0.7, seed: 5, rim: 1 });
  const spot = `<ellipse cx="${KL.n(bt[0] + 14)}" cy="${KL.n(bt[1] + 6)}" rx="150" ry="58" fill="${KL.E.ink}" opacity=".5"/>`;
  // what the jerk leaves on the paper: scratches out from under the rim, crumbs that fly
  let sc = "", fly = ""; if (jerk > 0.02) for (let i = 0; i < 15; i++) { const a = (108 + i * 10.5) * Math.PI / 180, l = 0.75 + 0.5 * KL.hash(i + 3), p = [C.x + Math.cos(a) * C.rx * 1.0, C.y + 78 + Math.sin(a) * C.ry], b = [p[0] + d[0] * 1.15, p[1] + d[1] * 1.15], o = [p[0] - 26 * l * jerk, p[1] - 8 * l * jerk]; sc += strokeIn([o, l2(o, b, 0.5), b], 13 * l, { col: KL.M.word, a: 0.35, b: 0.05, op: 0.85 }); }
  const fu = (s - sl + 0.03) / 0.34; if (fu > 0 && fu < 1) for (let i = 0; i < 12; i++) { const p0 = [C.x - C.rx * (0.8 + 0.25 * KL.hash(i)), C.y + 70 - 40 * KL.hash(i + 9)], v = 210 + 260 * KL.hash(i * 3), a = (200 + 100 * KL.hash(i * 7)) * Math.PI / 180, r = (5 + 8 * KL.hash(i * 5)) * (1 - fu * fu); fly += `<path d="${KL.smoothPath([0, 1, 2, 3, 4].map((n) => { const b = n / 5 * 6.283 + i, c = [p0[0] + Math.cos(a) * v * fu, p0[1] + Math.sin(a) * v * fu + 300 * fu * fu]; return [c[0] + Math.cos(b) * r, c[1] + Math.sin(b) * r * 0.8]; }), true)}" fill="${i % 3 ? KL.M.coinL : KL.M.word}" stroke="${KL.E.ink}" stroke-width="2.5"/>`; }
  // one drop of sweat runs down her finger to the tip and hangs there
  const w = clamp((s - sl - 0.18) / 0.55), wd = w * w * (3 - 2 * w), sweat = w > 0 ? drip([0, 1].map((n) => lerp(Y.at.T(0.5, 0.03)[n], Y.at.T(0.99, 0.02)[n], wd) + (n ? 26 * ss(0.8, 1, w) : -6)), 15 + 5 * wd, 0.25) : "";
  const R = KR.room("COIN", { t, candle: x.candle, lift: 0.6 }), big = (g) => `<g transform="translate(${590 - 540 * 2} ${1190 - 1490 * 2.6}) scale(2 2.6)">${g}</g>`, y = P("yui", { ...who(V, "yui"), t, expr: "clench", tremble: 0.5, noArms: true, braid: { mode: "hang" } });
  const go = ss(sl + 0.06, x.f1 - x.f0, s), z = lerp(1, 1.06, clamp(s / sl)) + 0.05 * jerk + 0.2 * go, coin = KC.coin(V, uv, { t, dip, tilt, wet: 1, ang: -9 * jerk });
  return `<g transform="rotate(${KL.n(lerp(-6, -8.5, go))} 540 1100)">${wrap(KP.push(z, [190, 1120], lerp(60 * jerk, 190, go) + 10 * ring, -10 * go + 8 * ring), big(R.back) + haze([540, 300, 900, 620, 0.25]) + y.front + big(R.table) + KC.paper(V, { t, scratch: KC.way(S.no, S.yes) }).svg + sc + `<g transform="translate(${KL.n(d[0])} ${KL.n(d[1])})">${coin.svg}</g>` + spot + Y.sh + X.sh + Y.svg + sweat + B.svg + X.svg + fly)}</g>`;
}

// ---------------------------------------------------------------- 6A: the small hand and the braid
// candle light on her braid, so that it stands off the wet fur (6A only)
const lightHair = (f) => { const M = KL.M, k = ["yhair", "yhairL", "yhairS"], v = k.map((q) => M[q]); M.yhair = KL.mix(v[0], KL.E.rimWarm, 0.09); M.yhairL = KL.mix(v[1], KL.E.rimWarm, 0.44); M.yhairS = KL.mix(v[2], KL.E.rimWarm, 0.02); try { return f(); } finally { k.forEach((q, i) => (M[q] = v[i])); } };
function braid6(x, t) {
  const q = x.cue, yank = clamp((t - q.yank6) / 0.2);
  return wrap(KP.push(lerp(1, 1.05, (t - x.f0) / (x.f1 - x.f0)), [520, 1040], 34), KK.furWall({ t }) + haze([560, 980, 620, 760, 0.2]) + lightHair(() => KH.braidGrab({ out: clamp((t - q.hand6) / 0.28), close: ss(q.grab6 - 0.17, q.grab6, t), yank, tremble: 1, t }).svg));
}
// ---------------------------------------------------------------- 6B: "Don't let go."
const GRIP = [548, 884];      // the braid is a hand long and taut between her head and the fist
function side6(x, t) {
  const s = t - x.f0, j = out(0, 0.2, s), tug = hit(s - 0.02, 7, 20) + 0.8 * hit(t - x.word("L05", 2), 8, 22);
  const C = KK.side({ t, grab: GRIP, jaw: 0.14 + 0.1 * ss(0.5, 1.1, s), u: lerp(0.72, 1, out(0, 0.4, s)), tilt: 9 * ss(0.35, 0.6, s), dx: -28, dy: -40 + 22 * ss(x.f1 - x.f0 - 0.3, x.f1 - x.f0, s) });
  const m = P("mio", { ...who("SIDE", "mio"), t, yaw: 48, expr: "shock", look: [0.7, -0.1], hands: { L: { at: on("SIDE", x.coin, [-0.4, 0]) } } });
  const y0 = who("SIDE", "yui"), y = P("yui", { ...y0, x: y0.x + 34, t, yaw: -42, headYaw: lerp(-32, -42, j), roll: lerp(-5, -17, j) - 6 * tug, expr: "jerked", talk: x.talk("L05", t), braid: { mode: "pull", to: GRIP, u: 1 }, hands: { L: { at: on("SIDE", x.coin, [0.45, 0]), el: [672, 1262] } } });
  return stage("SIDE", x, { z: KP.push(lerp(1.3, 1.36, s / (x.f1 - x.f0)), [650, 960]), haze: [560, 760, 560, 560, 0.24], behind: haze([628, 960, 150, 170, 0.62]), creature: C, people: [m, y], coin: x.coin });
}

// ---------------------------------------------------------------- 7: psst. A goes on from 6B: it still holds the braid and sinks between them
function hush7(x, t) {
  const q = x.cue, A = x.framing === "A", s = x.s, lie = x.word("L06", "lie."), last = x.word("L06", 4), tk = t >= last - 0.03 ? x.talk("L06", t) : 0, end = x.f1 - x.f0;
  const sink = out(-0.06, 0.34, s), stop = s > 0.34 ? s - 0.34 : 0, fing = ss(0.1, 0.62, s), tilt = 9 * ss(0.62, 0.8, s), pull = 1 - 0.5 * ss(0.9, 1.18, s) + 0.7 * out(1.19, 1.42, s) - 0.15 * ss(1.4, 1.8, s), tug = hit(s, 6, 19) + 0.7 * hit(s - 0.66, 7, 21) + 0.8 * hit(s - 1.25, 7, 21);
  const puff = (s0) => clamp((s - s0) / 0.7), b1 = puff(0.72), b2 = puff(1.42), br = b2 > 0 ? b2 : b1, air = Math.sin(Math.PI * clamp(br * 1.15)), K0 = A ? { z: 0.93, dy: 190 - 90 * (1 - sink) } : { z: 0.93, dy: 190 };
  const C = KK.hush({ t, u: 1, v: 0.8 * (1 - sink), s: stop, ...K0, finger: fing, jaw: 0.13 + 0.1 * bump(s - 0.8, 0.2) + tk * (t >= lie - 0.02 ? 0.38 : 0.2), tilt, earL: -0.7 * bump(s - 1.25, 0.18), look: A ? [0.35 * Math.sin(Math.min(s, 1.5) * 2.4), 0.8] : [0, 0.45] });
  const us = ss(x.t1 - 0.26, x.t1 - 0.16, t), mv = who("SIDENEAR", "mio"), yv = who("SIDENEAR", "yui"), shy = out(0, 0.3, s) + 0.35 * out(0.62, 0.85, s);      // us: she turns to her sister: 8 speaks
  const m = P("mio", { ...mv, x: mv.x + 34 - 30 * shy, y: mv.y - 40 + 16 * shy, t, yaw: 26, headYaw: 38 - 6 * shy, lean: -5 * shy, roll: -8 * shy, pitch: -5, expr: "shock", look: [0.85, -0.5 + 0.35 * fing], lookAbs: true, tremble: 0.5, blink: 0, fringe: 0.35 * air, hairLift: { loose: false, x: C.at.nose[0] - 150, y: C.at.nose[1] + 260, a: 0.55 * air } });
  const to = [905 - 12 * tug, 520 - 14 * tug + 24 * (1 - pull) - 60 * (1 - sink)], [gr, fist] = KK.grabHand([to[0] - 205, to[1] - 30], [to[0] + 4, to[1] + 104]), y = P("yui", { ...yv, x: (A ? yv.x - 60 : 951) - 9 * tug, y: yv.y + 12 - 26 * (A ? pull : 1) - 8 * tug, t, yaw: -24, headYaw: -30, roll: A ? -10 - 9 * pull - 6 * tug : -10, pitch: -6, expr: { from: "jerked", to: "clench", u: 0.7 }, look: l2([-0.8, -0.35 + 0.3 * fing], [0, 0.1], us), lookAbs: true, tremble: 0.6, blink: A ? 0 : 0.9 * bump(t - x.t1 + 0.24, 0.07), braid: { mode: "pull", to, u: 1 } });
  const nose = [C.at.nose[0], C.at.nose[1] + 30], breath = br > 0 && br < 1 ? KK.breathOf([nose[0] - 50, nose[1]], 158, br, 300) + KK.breathOf([nose[0] + 50, nose[1]], 22, br, 300) : "";
  const u = (t - x.f0) / end, z = A ? KP.push(lerp(1.03, 1.09, u), [540, 1050], 0, 6 * hit(stop, 9, 40)) : KP.push(lerp(1.62, 1.72, u), [585, 990], -40, -60);
  return stage("SIDENEAR", x, { z, haze: [540, 860, 640, 700, 0.24], creature: C, people: [...(A ? [m] : []), { back: gr, front: y.front + fist, hands: y.hands }], top: breath });      // B: Mio is out of the frame
}

const SHOT = { 1: mio1, 2: yui2, 3: top3, 4: ear4, 5: coin5, 6: (x, t) => (x.framing === "A" ? braid6 : side6)(x, t), 7: hush7 };
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](x, t); }

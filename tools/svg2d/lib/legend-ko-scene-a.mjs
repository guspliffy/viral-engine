// The coin game: shots 1-7 (SA, 25 Dec 2026). Contract: HAS, draw(shot, t, x) -> svg body (S0-scenes.md). Every time hangs on the kit's cues, words and framings.
// Shot 30 = shot 1's camera: push1(x) is the push line, copy or import it.
import * as KL from "./legend-ko-look.mjs";
import * as KP from "./legend-ko-plan.mjs";
import * as KR from "./legend-ko-room.mjs";
import * as KC from "./legend-ko-coin.mjs";
import * as PP from "./legend-ko-people.mjs";
import * as KH from "./folklore/cast/ko-hands.mjs";
import * as KK from "./folklore/cast/kokkuri.mjs";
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
  return stage("TOP", x, { z: KP.push(1.02 + 0.02 * ss(b, x.t1, t), [540, 960], sh * Math.sin(q * 95), sh * 0.6 * Math.cos(q * 80)), room: { candle: 1 }, coin: x.coin, disc: { ang: 40 * u }, paper: { scratch: KC.way(S.no, x.coin), crease: ss(a + 0.18, b, t) * (1 - 0.35 * ss(b, b + 0.2, t)), creaseAt: x.coin }, arms: KH.topArms("TOP", { coin: x.coin, lag: x.lag, t, mio: { tremble: q > 0 ? 2.5 : 1 }, yui: { tremble: q > 0 ? 2.5 : 1 } }).svg, behind: "", top: fall < 1 && fall > 0 ? drip([WET[0] + 26 * (1 - fall), lerp(-60, WET[1], fall ** 1.6)], 15 + 14 * (1 - fall), 1.4) : splat(WET, 40, (t - land) / 0.25) });
}

// ---------------------------------------------------------------- 4: "You lied."
function ear4(x, t) {
  const a = x.at("L03"), up = ss(x.t0 + 0.08, a - 0.02, t), puff = (s0) => clamp((x.s - s0) / 0.55), b1 = puff(0.02), b2 = puff(0.72), br = b2 > 0 ? b2 : b1, lift = Math.sin(Math.PI * clamp(br * 1.1));
  const C = KK.ear({ t, jaw: 0.16 + 0.2 * ss(0.05, 0.4, x.s) + 0.12 * ss(0.7, 1.0, x.s), breath: br, tilt: -2 * ss(0.6, 1.1, x.s), dx: 8 * ss(0.6, 1.2, x.s) });
  const dn = ss(x.t1 - 0.24, x.t1 - 0.1, t), F = C.at.fangL, d = x.s - 0.45, fl = clamp((d - 0.3) / 0.24);      // at the end she looks at the coin: 5 is there
  const m = P("mio", { ...who("MIONEAR", "mio"), t, expr: "hurt", look: [0, lerp(1, 0, up) + 0.95 * dn], pitch: lerp(12, 0, up) + 7 * dn, blink: 0.8 * bump(t - x.t1 + 0.24, 0.07), talk: x.talk("L03", t), hairLift: { x: C.at.mouth[0], y: C.at.mouth[1], a: 0.6 * lift }, hands: { L: { at: on("MIONEAR", x.coin, [-0.35, -0.2]) } } });
  return stage("MIONEAR", x, { z: KP.push(lerp(1, 1.04, x.u), [650, 1000]), creature: C, people: [m], coin: x.coin, top: d < 0 || fl >= 1 ? "" : drip([F[0] + 2, F[1] + 14 + 500 * fl * fl], 13 * clamp(d / 0.3), fl), haze: [420, 760, 620, 700, 0.2] });
}

// ---------------------------------------------------------------- 5: three fingers on the coin
function coin5(x, t) {
  const q = x.cue, A = x.framing === "A", land = q.black5, black = clamp((t - x.t0) / (land - x.t0)), push = 0.62 * ss(land + 0.07, q.slip5 + 0.04, t) + 0.16 * out(x.word("L04", 1), x.word("L04", 1) + 0.12, t) + 0.22 * out(x.word("L04", 5), x.word("L04", 5) + 0.16, t), back = ss(q.back5, q.back5 + 0.15, t), dip = 4 * ss(land - 0.04, land, t), first = x.word("L04", 6), lean = ss(first - 0.25, first + 0.05, t) * (1 - back);
  const feel = ss(x.t1 - 0.36, x.t1 - 0.22, t), tw = feel * (1 + hit(t - x.t1 + 0.3, 8, 30));       // something touches her braid: 6 is there
  const y = P("yui", { ...who("COIN", "yui"), t, expr: { from: "clench", to: "scared", u: 0.45 * ss(q.back5 + 0.2, q.back5 + 0.45, t) + 0.55 * feel }, lookAbs: true, look: l2(l2([0.75, -0.75], [-0.35, 1], ss(x.t0 + 0.08, land - 0.02, t)), [-1, 0.25], feel), roll: -2.5 * push * (1 - back) - 5 * tw, yaw: -5 * feel, braid: { mode: "hang", drift: -0.5 * tw }, sweat: ss(x.f0 + 0.2, x.f1 - 0.3, t), tremble: 0.8 * (1 - back), noArms: "L" });
  const pf = clamp((t - q.back5 - 0.22) / 0.6), puff = pf > 0 && pf < 1 && !A ? KK.breathOf([y.at.mouth[0], y.at.mouth[1] + 8], 78, pf, 95) : "";
  const F = KH.fingers5({ black, push, back, lean, tremble: ss(land + 0.1, land + 0.4, t) * (1 - back), dip, t });
  const z = A ? KP.push(lerp(KP.PUSH5[0], KP.PUSH5[0] * 1.05, (t - x.f0) / (x.f1 - x.f0)), KP.PUSH5[1], 0, -60) : KP.push(lerp(1.13, 1.19, (t - x.f0) / (x.f1 - x.f0)), [540, 1180], -45);
  return stage("COIN", x, { z, people: [y], coin: x.coin, disc: { dip, wet: ss(land - 0.02, land + 0.06, t) }, arms: F.behind, behind: "", haze: [540, 700, 640, 560, 0.2], top: puff + F.black + F.mio });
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

// ---------------------------------------------------------------- 7: psst
function hush7(x, t) {
  const q = x.cue, A = x.framing === "A", s = x.s, lie = x.word("L06", "lie."), last = x.word("L06", 4), f = KK.fall(s, 0, q.come7 - x.t0), tk = t >= last - 0.03 ? x.talk("L06", t) : 0;
  const C = KK.hush({ t, ...f, finger: clamp((t - q.come7 - 0.1) / (q.hush7 - q.come7 - 0.1)), jaw: 0.12 + tk * (t >= lie - 0.02 ? 0.38 : 0.2), tilt: 8 * ss(q.come7, q.come7 + 0.14, t) });
  const us = ss(x.t1 - 0.26, x.t1 - 0.16, t);      // she turns to her sister: 8 speaks
  const m = P("mio", { ...who("SIDENEAR", "mio"), t, yaw: 12, expr: "frozen" }), y = P("yui", { ...who("SIDENEAR", "yui"), x: A ? 975 : 951, t, yaw: -20, expr: "caught", look: l2([-0.8, 0], [0, 0.1], us), blink: A ? undefined : 0.9 * bump(t - x.t1 + 0.24, 0.07) });
  const u = (t - x.f0) / (x.f1 - x.f0), z = A ? KP.push(lerp(1, 1.06, u), [540, 960]) : KP.push(lerp(1.62, 1.72, u), [585, 800], -40, 110);
  return stage("SIDENEAR", x, { z, haze: [540, 700, 620, 640, 0.22], creature: C, people: A ? [m, y] : [y] });      // B: Mio is out of the frame
}

const SHOT = { 1: mio1, 2: yui2, 3: top3, 4: ear4, 5: coin5, 6: (x, t) => (x.framing === "A" ? braid6 : side6)(x, t), 7: hush7 };
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](x, t); }

// The coin game: shots 18-31 (SB, 25 Dec 2026): the last question, the slip, the hand, the shove, the dark, the storyteller's face, what comes back.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (board.mjs calls it; x = the board's kit).
//   One shot = stateOf(shot, t, x) -> a plain state { view, z, room, mio, yui, ... numbers } and PIC[key](state) -> the picture. Everything hangs on x.cue, x.word, x.voEnd, x.t1.
//   scene(view, o) keeps the draw order: room.back, wall light, creature back, people, table, paper, coin, arms, hands, room.front + light, creature front, o.post.
//   30 = shot 1's camera (PUSH1 of legend-ko-scene-a.mjs).
// ===================================================================
import * as KL from "./legend-ko-look.mjs";
import * as KP from "./legend-ko-plan.mjs";
import * as KC from "./legend-ko-coin.mjs";
import * as KR from "./legend-ko-room.mjs";
import * as PP from "./legend-ko-people.mjs";
import * as KH from "./folklore/cast/ko-hands.mjs";
import * as KD from "./folklore/cast/ko-dead.mjs";
import * as KK from "./folklore/cast/kokkuri.mjs";
const { M, E, clamp, lerp, mix, hash } = KL, S = KP.SPOT, P = PP.person;
const ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, lin = (a, b, v) => clamp((v - a) / (b - a)), L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], f1 = (v) => Math.round(v * 10) / 10;
const place = (view, who) => { const [x, y, k] = KP.VIEWS[view].people[who]; return { x, y, k }; };
const on = (view, uv, a, o) => KC.coinPt(view, uv, a, o);
const ring = (s, a = 1, f = 40, d = 9) => (s > 0 ? a * Math.exp(-d * s) * Math.sin(f * s) : 0);      // a stop, a knock: swings out
const mixE = (from, to, u) => (u <= 0 ? from : u >= 1 ? to : { from, to, u });
// light, never a veil: one soft pool, screened over what is already there
const glow = (x, y, rx, ry, col, a) => { if (a < 0.01) return ""; const id = KL.uid("lg"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${f1(a * 100) / 100}"/><stop offset=".55" stop-color="${col}" stop-opacity="${f1(a * 42) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
function scene(view, o) {
  const V = KP.VIEWS[view], R = KR.room(view, { t: o.t, candle: o.candle ?? 1, ...(o.room ?? {}) }), c = typeof o.beast === "function" ? o.beast(R) : o.beast ?? {}, people = o.people ?? [];
  const s = R.back + (o.wall ?? "") + (c.back ?? "") + (o.behind ?? "") + people.map((p) => p.back + p.front).join("") + R.table + (V.paper && o.coin ? KC.paper(view, { t: o.t, claw: 1, ...(o.paper ?? {}) }).svg : "") + (o.coin ? KC.coin(view, o.coin, { wax: o.wax ?? 0, cool: o.cool ?? 1, t: o.t, ...(o.coinO ?? {}) }).svg : "") + (o.over ?? "") + people.map((p) => p.hands).join("") + (o.top ?? "") + R.front + R.light + (c.front ?? "") + (typeof o.post === "function" ? o.post(R) : o.post ?? "");
  return o.z ? `<g transform="${o.z}">${s}</g>` : s;
}
// a rag of cooled wax on a fingertip: hangs down, swings
function waxRag(p, r, t, len = 1) {
  const sw = Math.sin(t * 3.1) * 0.12, q = (x, y) => `${f1(p[0] + (x + sw * y) * r)} ${f1(p[1] + y * r)}`;
  return `<path d="M${q(-0.62, -0.35)}C${q(-0.4, -0.95)} ${q(0.45, -0.95)} ${q(0.66, -0.3)}C${q(0.8, 0.15)} ${q(0.62, 0.5)} ${q(0.66, 0.95 * len)}C${q(0.62, 1.5 * len)} ${q(0.4, 1.45 * len)} ${q(0.36, 0.9 * len)}C${q(0.3, 0.55)} ${q(0.12, 0.6)} ${q(0.08, 1.2 * len)}C${q(0.05, 2.3 * len)} ${q(-0.22, 2.3 * len)} ${q(-0.2, 1.15 * len)}C${q(-0.24, 0.6)} ${q(-0.5, 0.5)} ${q(-0.62, -0.35)}Z" fill="${M.wax}" stroke="${E.ink}" stroke-width="${f1(r * 0.15)}" stroke-linejoin="round"/><path d="M${q(-0.36, -0.42)}C${q(-0.15, -0.72)} ${q(0.2, -0.7)} ${q(0.4, -0.4)}" stroke="${M.waxL}" stroke-width="${f1(r * 0.16)}" fill="none" stroke-linecap="round"/><path d="M${q(-0.08, 0.5)}L${q(-0.08, 1.7 * len)}" stroke="${M.waxL}" stroke-width="${f1(r * 0.09)}" stroke-linecap="round"/>`;
}
// 24: the string of wax between the coin and the finger that is torn away
function waxString(a, b, u) {
  if (u <= 0 || u >= 1) return ""; const one = (p, q, w, sag) => { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + sag]; return `<path d="M${f1(p[0])} ${f1(p[1])}Q${f1(m[0])} ${f1(m[1])} ${f1(q[0])} ${f1(q[1])}" stroke="${E.ink}" stroke-width="${f1(w + 6)}" fill="none" stroke-linecap="round"/><path d="M${f1(p[0])} ${f1(p[1])}Q${f1(m[0])} ${f1(m[1])} ${f1(q[0])} ${f1(q[1])}" stroke="${M.waxL}" stroke-width="${f1(w)}" fill="none" stroke-linecap="round"/>`; };
  if (u < 0.55) return one(a, b, lerp(13, 5, u / 0.55), 30 * (1 - u));
  const v = (u - 0.55) / 0.45, m = L2(a, b, 0.5); return one(a, [lerp(m[0], a[0] + 26, v), lerp(m[1], a[1] + 6, v)], 6, 24 * v) + one(b, [lerp(m[0], b[0] - 12, v), lerp(m[1], b[1] + 60, v)], 6, 20 * v);
}
// 26: the dark closes: torn edges like wet fur, three layers, round the point [x, y]; r = the hole that is left
function closing(x, y, r, t) {
  if (r > 1500) return ""; let s = ""; for (const [m, a] of [[1.5, 0.45], [1.22, 0.6], [1, 1]]) { let d = ""; const N = 46; for (let i = 0; i < N; i++) { const an = i / N * 6.2832, w = hash(i * 3.7 + m * 9), q = r * m * (i % 2 ? 1.12 + 0.16 * w : 0.8 + 0.14 * w) + 5 * Math.sin(t * 5 + i), e = an + (i % 2 ? 0 : 0.12); d += `${i ? "L" : "M"}${f1(x + Math.cos(e) * q)} ${f1(y + Math.sin(e) * q * 1.15)}`; } s += `<path d="M-400 -400H1500V2400H-400Z${d}Z" fill="${E.hole}" fill-rule="evenodd" opacity="${a}"/>`; } return s;
}
const way20 = (x, t) => { const m = (a, b, u, bow = 0) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + bow * Math.sin(Math.PI * clamp(u))], c = x.cue, near = (v) => m(S.gate, S.no, 0.86 * ss(...c.scrape20, v), 0.02), A = [], B = []; for (let i = 0; i <= 10; i++) A.push(near(lerp(c.scrape20[0], Math.min(t, c.scrape20[1]), i / 10))); if (t > c.swerve20[0]) { const n = m(S.gate, S.no, 0.86, 0.02), e = Math.min(t, c.swerve20[1]); for (let i = 0; i <= 12; i++) B.push(m(n, S.yes, 1 - Math.pow(1 - lin(...c.swerve20, lerp(c.swerve20[0], e, i / 12)), 2.2), 0.12)); } return B.length ? [A, B] : [A]; };

// ================================================================ the states
export function stateOf(n, t, x) {
  const s = x.s, c = x.cue, u = x.u, say = (id) => x.talk(id, t), base = { t, candle: x.candle, wax: x.wax, cool: x.cool, coin: x.coin }, w = (id, q) => x.word(id, q), left = x.t1 - t;
  switch (n) {
    case 18: { const a = w("L16", 0), still = Math.min(s, 0.75), wipe = ss(0.95, 1.3, s) * (1 - ss(1.75, 2.1, s)); return { ...base, still: x.t0 + still, z: 1 + 0.05 * u, talk: say("L16"), expr: s < 0.35 ? mixE("small", "relief", ss(0, 0.35, s)) : mixE("relief", "hope", ss(1.45, 1.8, s)), breathOut: Math.sin(Math.PI * clamp(s / 0.4)), wipe, rub: wipe * Math.sin(s * 15), eye: ss(0.9, 1.9, s), a }; }
    case 19: return { ...base, still: x.t0, z: 1.25 + 0.06 * u, talk: say("L18"), nod: ring(t - w("L18", 1), 5, 16, 5), near: 0.55 + 0.25 * ss(0, 1, u), jaw: 0.12 + 0.2 * ss(x.voEnd("L18") - 0.1, x.t1, t) };
    case 20: { const e = t - c.swerve20[1]; return { ...base, lag: x.lag, way: way20(x, t), shake: [ring(e, 13, 85, 11), ring(e, 7, 70, 11)], z: 1.05 - 0.05 * ss(...c.scrape20, t), ang: 30 * lin(...c.scrape20, t) + 120 * lin(...c.swerve20, t) }; }
    case 21: { const lv = w("L19", 1); return { ...base, z: 1 + 0.07 * u, talk: say("L19"), step: ss(0.1, 0.32, s) + ss(0.34, 0.6, s) + ss(0.62, 1.0, s), tear: 0.32 * ss(0.3, 0.6, s) + 0.68 * ss(lv, lv + 0.5, t), down: ss(0, 0.12, s) * (1 - ss(0.34, 0.5, s)) + 0.7 * ss(x.voEnd("L19"), x.t1, t), chin: ss(0.7, 1, s) }; }
    case 22: { const e = ss(...c.slip22, t), k = 0.42 * lin(c.slip22[0], lerp(...c.slip22, 0.4), t) + 0.58 * ss(lerp(...c.slip22, 0.5), c.slip22[1], t); return { ...base, slide: k, tremble: ss(c.slip22[1] - 0.25, c.slip22[1] + 0.05, t), pan: e, z: 1.08 + 0.05 * ss(c.slip22[1], x.t1, t), sheen: u, yui: true }; }
    case 23: { const [a, b] = c.reach23, h = lin(a, b + 0.1, t); return { ...base, look: 1 - ss(a - 0.02, a + 0.16, t), hand: Math.pow(h, 0.85), lunge: ss(a - 0.05, b, t), talk: say("L10"), z: 1 + 0.09 * h * h, back: Math.sin(Math.PI * lin(x.t0, a + 0.08, t)) }; }
    case 24: { const h = c.shove24, th = c.thud24; return { ...base, u: ss(x.t0 - 0.02, h, t), f: Math.pow(lin(h - 0.02, th + 0.08, t), 0.8), str: lin(h, th + 0.12, t), rag: t > th, tilt: ring(t - h, 9, 38, 5), shake: ring(t - h, 12, 80, 16) + ring(t - th, 9, 75, 12), eye: ss(th, x.t1, t), after: ss(th + 0.15, x.t1, t), z: 1 + 0.05 * u }; }
    case 25: { if (x.framing === "A") return { ...base, key: "25A", d: ss(0.04, 0.24, s), z: 1.18 + 0.08 * lin(x.f0, x.f1, t) }; if (x.framing === "W") return { ...base, slide: 1, tremble: 0.7, pan: 1, z: 1.12 + 0.1 * lin(x.f0, x.f1, t), sheen: 0.2 + 0.8 * lin(x.f0, x.f1, t), yui: false, key: 22 }; const v = t - x.f0; return { ...base, key: 26, talk: say("L20"), expr: mixE("shock", "soft", ss(0, 0.2, v)), up: 1 - ss(0, 0.22, v), drag: 0, reach: 0, grip: 0, dark: 1e4, z: 1 + 0.06 * lin(x.f0, x.f1, t), k: 1 }; }
    case 26: { const g = c.grip26, q = t - g[1], end = x.t1 - g[1]; const tug = (a, b) => ss(a * end, b * end, q); const d = 0.16 * tug(0.0, 0.14) + 0.2 * tug(0.25, 0.4) + 0.24 * tug(0.5, 0.64) + 0.4 * tug(0.72, 1.0), cl = lin(0.5 * end, 0.985 * end, q); return { ...base, key: 26, talk: say("L21"), expr: s < 0.25 ? "soft" : mixE("soft", "beg", ss(0.25, 0.6, s)), up: 0, drag: d, reach: ss(-0.05, 0.2, q), grip: lin(g[0], g[1] + 0.05, t), dark: lerp(1500, 70, Math.pow(cl, 0.55)), z: 1.06, k: 1 - 0.75 * d, jerk: ring(q, 9, 50, 9) + ring(q - 0.25 * end, 9, 50, 9) + ring(q - 0.5 * end, 9, 50, 9) }; }
    case 27: { const e = lin(x.t0, c.turn27, t), li = w("L22", 6) ?? x.t1; return { ...base, turn: e, talk: say("L22"), lights: 1 - 0.95 * Math.sin(Math.PI * clamp(e * 1.02)) , ears: ring(t - c.turn27, 0.7, 17, 6), tilt: 7 * ss(li - 0.05, li + 0.12, t), press: ss(0.55, 1, e), jawOpen: 0.32 * ss(x.voEnd("L22"), x.t1, t), z: 1 + 0.03 * e + 0.07 * Math.pow(lin(c.turn27, x.t1, t), 1.6) }; }
    case 28: { const b = lin(c.leave28, c.hand28 + 0.22, t); return { ...base, leave: Math.pow(b, 1.7), talk: say("L23"), breath: ss(0, w("L23", 0) - x.t0, s) * (1 - ss(w("L23", 0) - 0.03, w("L23", 0) + 0.05, t)), puff: lin(c.out28 - 0.12, c.out28 + 0.6, t), hand: lin(c.hand28 - 0.1, x.t1, t), look: ss(c.out28 + 0.1, c.out28 + 0.5, t), z: 1 + 0.03 * u }; }
    case 29: { const h = c.hand29; return { ...base, z: lerp(1.04, 1.5, ss(0, 1, u * 0.9 + 0.1)), come: ss(x.t0 - 0.3, h - 0.12, t), lay: 0.62 * ss(x.t0 + 0.5, h - 0.1, t) + 0.38 * ss(h - 0.1, h + 0.4, t), feel: ss(h, h + 0.22, t), press: ring(t - h, 5, 14, 5) }; }
    case 30: return { ...base, drop: lin(x.t0, c.drop30, t), since: Math.max(0, t - c.drop30), talk: say("L25"), u, eyes: ss(1.2, 1.6, s) };
    case 31: { const a = w("L26", 0); return { ...base, talk: say("L26"), shut: ss(a + 0.02, a + 0.2, t), z: 1 + 0.05 * lin(x.f0 ?? x.t0, x.f1 ?? x.t1, t), tear: 0.5 + 0.5 * ss(x.t0, a, t), grip: ring(t - x.t0 - 0.1, 5, 12, 6), v: s }; }
  }
}

// ================================================================ the pictures
const PIC = {
  18: (q) => { const a = place("MIONEAR", "mio"), k = a.k, uv = q.coin, W = q.wipe, home = [a.x + 0.62 * k, a.y + 1.15 * k], ck = [a.x + 0.2 * k + 8 * q.rub, a.y + 0.21 * k + 5 * q.rub];
    const p = P("mio", { ...a, t: q.t, y: a.y - 6 * q.breathOut, expr: q.expr, talk: q.talk, tear: 1, roll: 5 * W, hands: { L: { at: on("MIONEAR", uv, [-0.35, -0.2]) }, ...(W > 0.01 ? { R: { at: L2(home, ck, W), pose: "fist", aim: [-0.9, -0.5], el: [a.x + 0.78 * k, a.y + lerp(1.0, 0.72, W) * k] } } : {}) } });
    return scene("MIONEAR", { ...q, z: KP.push(q.z, [650, 1010]), wall: glow(700, 900, 620, 640, E.pool, 0.16), beast: KK.ear({ t: q.still, touch: 0, look: [lerp(0.4, 1, q.eye), lerp(0.7, 0.05, q.eye)], jaw: 0.14 }), people: [p], post: glow(600, 1300, 640, 460, E.pool, 0.14) }); },
  19: (q) => { const a = place("MIONEAR", "mio"), p = P("mio", { ...a, t: q.t, expr: "hope", talk: q.talk, tear: 1, pitch: q.nod, hands: { L: { at: on("MIONEAR", q.coin, [-0.35, -0.2]) } } });
    return scene("MIONEAR", { ...q, z: KP.push(q.z, [690, 1010], -70, 0), wall: glow(700, 900, 620, 640, E.pool, 0.18), beast: KK.ear({ t: q.still, near: q.near, look: [1, 0.05], jaw: q.jaw }), people: [p], post: glow(620, 1250, 600, 420, E.pool, 0.16) }); },
  20: (q) => scene("TOP", { ...q, z: KP.push(Math.max(1, q.z), [420, 1100], ...q.shake), paper: { scratch: q.way }, coinO: { ang: q.ang }, over: KH.topArms("TOP", { coin: q.coin, lag: q.lag, wax: 0.5, cool: 1, t: q.t }).svg, post: glow(540, 960, 900, 760, E.pool, 0.14) }),
  21: (q) => scene("MIOFACE", { ...q, coin: null, z: KP.push(q.z, [540, 990]), wall: glow(540, 860, 760, 760, E.moon, 0.2), people: [P("mio", { ...place("MIOFACE", "mio"), t: q.t, expr: { name: "smileGoes", step: q.step }, talk: q.talk, tear: q.tear, look: [0, 0.75 * q.down], pitch: 5 * q.down, tremble: 0.5 * q.chin })], post: glow(540, 1250, 700, 560, E.pool, 0.16) }),
  22: (q) => { const f = KH.waxFinger({ slide: q.slide, tremble: q.tremble, wax: 1, cool: 1, t: q.t }), tip = on("WAX", S.yes, [-0.32, -0.34]);
    const y = q.yui ? KH.armTo({ who: "yui", tip, ang: 72, k: 560, ky: 760, from: [120, -520], light: [-0.75, -0.55], h0: 0.4, press: 1 }).svg : "";
    const sh = lerp(120, 760, q.sheen); return scene("WAX", { ...q, coin: null, z: KP.push(q.z, [620, 1130], -150 * q.pan, -40 * q.pan), over: f.svg + y, post: glow(520, 1080, 720, 620, E.pool, 0.2) + glow(sh, 1010, 150, 200, E.rimWarm, 0.3) }); },
  23: (q) => { const a = place("YUIGRAB", "yui"), L = q.lunge, y = P("yui", { ...a, x: a.x + 26 * L, y: a.y + 14 * L - 18 * q.back, k: a.k * (1 + 0.12 * L), t: q.t, expr: "seen", look: [0.1, 0.8 * q.look], talk: q.talk, lean: 10 * L, noArms: q.hand > 0 ? "R" : undefined, hands: { L: { at: on("YUIGRAB", q.coin, [-0.4, -0.2]) }, ...(q.hand > 0 ? {} : { R: { at: [806, 1500], pose: "rest", aim: [-1, 0.2] } }) } });
    return scene("YUIGRAB", { ...q, z: KP.push(q.z, [600, 1100]), wall: glow(470, 800, 620, 620, E.moon, 0.14), people: [y], post: q.hand > 0 ? glow(480, 1080, 700, 560, E.pool, 0.12) + KH.handAtUs({ u: q.hand, shoulder: y.at.shoulderR, t: q.t }).svg : glow(480, 1080, 700, 560, E.pool, 0.12) }); },
  24: (q) => { const f = q.f, c0 = on("SIDE", q.coin, [0.45, 0], { tilt: 0 }), y = P("yui", { ...place("SIDE", "yui"), t: q.t, yaw: -46, pose: "fallBack", u: f, expr: "shock", hands: { L: { at: c0 } } }), ch = L2(y.at.shoulderL, y.at.chest, 0.3);
    const m = P("mio", { ...place("SIDE", "mio"), t: q.t, yaw: 50, pose: "shove", u: q.u, expr: mixE("shock", "down", q.after * 0.6), hands: { L: { at: on("SIDE", q.coin, [-0.4, 0], { tilt: q.tilt }) }, R: { at: L2([430, 1330], f < 0.25 ? ch : [690, 1190], q.u), pose: "palm", aim: [1, -0.25] } } }), tip = y.at.tipL ?? y.at.handL;
    return scene("SIDE", { ...q, z: KP.push(q.z, [440, 1080], q.shake, q.shake * 0.4), wall: glow(560, 1000, 760, 460, E.moon, 0.16), coinO: { tilt: q.tilt }, beast: (R) => KK.side({ t: q.t, hole: R.at.hole, look: [-0.1, 0.9], jaw: 0.14 + 0.2 * q.eye, dy: 26 * q.eye, tilt: 6 * q.eye }), people: [y, m], top: tip ? waxString(c0, tip, q.str) + (q.rag ? waxRag(tip, 15, q.t) : "") : "", post: glow(470, 1220, 520, 380, E.pool, 0.16) }); },
  "25A": (q) => { const a = place("MIONEAR", "mio"); return scene("MIONEAR", { ...q, z: KP.push(q.z, [640, 1120], -60, 0), wall: glow(650, 900, 640, 640, E.moon, 0.18), people: [P("mio", { ...a, t: q.t, expr: mixE("shock", "down", q.d), pitch: 8 * q.d, hands: { L: { at: on("MIONEAR", q.coin, [0.62, 0.35]) } } })], post: glow(560, 1400, 620, 460, E.pool, 0.16) }); },
  26: (q) => { const a = place("YUIFLOOR", "yui"), y = P("yui", { ...a, y: a.y + 40 * q.up, x: a.x + (q.jerk ?? 0), t: q.t, pose: "floor", drag: q.drag, reach: q.reach, expr: q.expr, talk: q.talk, roll: -8 * q.up }), [sx, sy, r, an] = y.at.sleeve, tip = y.at.tipL ?? y.at.handL, H = y.at;
    const rag = tip ? waxRag(tip, 0.052 * a.k * lerp(1, 0.56, q.drag), q.t) : "", face = H.mouth ?? [a.x, a.y], mid = L2([face[0], face[1] - 40], tip ?? face, ss(900, 90, 0) + ss(1, 0, clamp((q.dark - 90) / 420)));
    return scene("YUIFLOOR", { ...q, coin: null, room: { k: q.k }, z: KP.push(q.z, [540, 980]), wall: glow(560, 1050, 560, 560, E.pool, 0.13 * q.k), people: [y], top: rag + (q.grip > 0 ? KH.sleeveGrip({ at: [sx, sy], r, ang: an, u: q.grip, side: -1, t: q.t }).svg : ""), post: glow(470, 1060, 520, 520, E.pool, 0.2 * q.k) + closing(mid[0], mid[1], q.dark, q.t) }); },
  27: (q) => { const b = KK.speak({ t: q.t, turn: q.turn, talk: q.talk, press: q.press, light: q.lights, earL: q.ears, earR: -q.ears, tilt: q.tilt, ...(q.jawOpen > 0 ? { jaw: 0.1 + q.jawOpen } : {}) }), m = P("mio", { ...place("SKULL", "mio"), t: q.t, expr: "frozen", idle: 0 });
    return scene("SKULL", { ...q, coin: S.yes, z: KP.push(q.z, [480, 900]), wall: glow(520, 900, 760, 900, E.moon, 0.22), beast: b, people: [m], post: glow(520, 1240, 640, 560, E.pool, 0.14) }); },
  28: (q) => { const a = place("MIOWIDE", "mio"), cand = KP.VIEWS.MIOWIDE.candle, p = P("mio", { ...a, t: q.t, expr: "small", look: [0, -0.5 * q.look], hands: { L: { at: on("MIOWIDE", q.coin, [-0.4, -0.2]) } } }), mo = KL.moodNow().u, b = KK.leave({ t: q.t, u: q.leave, talk: q.talk, ...(q.breath > 0 ? { jaw: 0.14 + 0.3 * q.breath } : {}) });
    const h = q.hand > 0 ? KD.hand({ x: 668, y: lerp(330, 560, ss(0, 0.8, q.hand)), k: 170, u: q.hand * 0.6, from: [610, -200], el: [742, lerp(200, 380, q.hand)], t: q.t }).svg : "", m0 = b.at.mouth ?? [540, 640];
    return scene("MIOWIDE", { ...q, z: KP.push(q.z, [540, 1100]), wall: glow(540, 1050, 560, 520, E.moon, lerp(0.16, 0.24, mo)), beast: { back: "", front: h + b.front + (q.puff > 0 ? KK.breathOf(L2(m0, cand, 0.25 + 0.4 * q.puff), 105, q.puff, 420) : "") }, people: [p], post: glow(540, 1330, 380, 320, mo > 0.5 ? E.moon : E.pool, 0.16) }); },
  29: (q) => { const p = P("mio", { ...place("MIOWIDE", "mio"), t: q.t, expr: mixE("alone", "side", q.feel), idle: q.feel > 0 ? 0 : 1, y: place("MIOWIDE", "mio").y + 5 * q.feel, hands: { L: { at: on("MIOWIDE", q.coin, [-0.4, -0.2]) } } }), d = L2(p.at.shoulderR, p.at.neck, 0.1), h = KD.hand({ x: d[0], y: d[1] + 6 + q.press, k: 190, u: q.lay, t: q.t }).svg;
    return scene("MIOWIDE", { ...q, z: KP.push(q.z, [620, 1180]), wall: glow(560, 1080, 460, 520, E.moon, 0.2), people: [p], top: `<g transform="translate(${f1(40 * (1 - q.come))} ${f1(-760 * (1 - q.come))})">${h}</g>`, post: glow(560, 1240, 360, 320, E.moon, 0.14) }); },
  30: (q) => { const sw = (t) => 0.5 * Math.sin(t * 0.9), d = KD.deadYui({ view: "MIO", u: q.drop, t: q.t, sway: q.drop < 1 ? 0 : (v) => sw(v) * ss(0, 0.6, q.since) + ring(q.since, 1.4, 14, 5) });
    return scene("MIO", { ...q, z: PUSH30(q.u), behind: d.back + d.hands, people: [P("mio", { ...place("MIO", "mio"), t: q.t, expr: "alone", talk: q.talk, look: [0, -0.35 * q.eyes], tear: 1, hands: { L: { at: on("MIO", q.coin, [-0.35, -0.2]) } } }), { back: "", front: d.front, hands: "" }], post: glow(540, 1080, 460, 420, E.moon, 0.12) }); },
  31: (q) => { const d = KD.deadYui({ view: "NEAR", x: 178, y: 700, k: 560, talk: 0.5 * q.talk, t: q.t }), p = P("mio", { x: 640, y: 1010, k: 640, t: q.t, expr: "alone", idle: 0, look: [0.4 * (1 - q.shut), 0], blink: q.shut, tear: q.tear });
    return scene("MIOFACE", { ...q, coin: null, z: KP.push(q.z, [560, 960]), people: [p], top: KD.hand({ x: 836, y: 1480 + q.grip, k: 490, from: [1085, -300], el: [1062, 1150], t: q.t }).svg + d.back + d.front }); },
};
const PUSH30 = (u) => KP.push(1 + 0.045 * u, [540, 800]);
export const HAS = Object.keys(PIC).map(Number).filter(Boolean).concat(25).sort((a, b) => a - b);
export function draw(shot, t, x) { PP.resetIds(); const q = stateOf(shot, t, x); return PIC[q.key ?? shot](q); }

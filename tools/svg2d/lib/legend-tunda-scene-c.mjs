// La Tunda, slice C (creative director, 22 Dec 2026): shots 10, 11, 12 (home) and 27-36 (hunt, bank, kitchen, last fright). Pure functions of (shot, t, x).
// ============================== USAGE ==============================
//   import { SHOTS, draw } from "./legend-tunda-scene-c.mjs";      board.mjs calls draw(shot, t, x) -> svg of the whole picture (no <svg>, defs, grade, captions).
//   x = { t0, t1, u, cues, talk(id, t), word(id, n), mood }: every time comes from x / cues; seconds after a cut are x.t0 + s.
//   Order of the file: helpers, then one function per shot in SHOT-SPEC's order.
// ===================================================================
import * as TL from "./legend-tunda-look.mjs";
import * as SC from "./legend-tunda-scene.mjs";
import * as TW from "./legend-tunda-world.mjs";
import * as LA from "./legend-tunda-landing.mjs";
import * as KI from "./legend-tunda-kitchen.mjs";
import * as MG from "./legend-tunda-mangrove.mjs";
import * as HH from "./folklore/cast/tunda-hands.mjs";
import * as RT from "./folklore/cast/tunda-roots.mjs";
import * as FM from "./folklore/cast/tunda-family.mjs";
import * as KD from "./folklore/cast/tunda-kids.mjs";
import * as LG from "./folklore/cast/tunda-leg.mjs";
import { mamaBody } from "./folklore/cast/tunda.mjs";
import { mamaHead } from "./folklore/cast/tunda-heads.mjs";
const { C, E, M, lerp, clamp, hash, mix, INK } = TL, F = 1 / 30, { sm, lin, track, pulse } = SC, f1 = (v) => Math.round(v * 10) / 10;
const P = (svg, o = {}) => ({ svg, under: svg, hands: "", shadow: "", ...o });
const mv = (dx, dy, s) => (s ? `<g transform="translate(${f1(dx)} ${f1(dy)})">${s}</g>` : "");
// a counted number's mouth: closes on the cue's last frames, opens in 3 f, holds, goes
const say = (t, cues, names, hold = 0.34) => { for (let i = cues.length - 1; i >= 0; i--) { const u = Math.min(sm(t, cues[i] - 2 * F, 4), 1 - sm(t, cues[i] + hold, 5)); if (t >= cues[i] - 2 * F) return u > 0.01 ? { name: names[i], u } : null; } return null; };
const expr = (t, a, ...ks) => { let from = a, to = a, u = 1; for (const [t1, b, f] of ks) { if (t < t1) break; from = to; to = b; u = sm(t, t1, f); } return u >= 1 || from === to ? to : { from, to, u }; };
const birds = (t, t0, list) => { let s = ""; list.forEach(([x, y, vx, vy, k, d], i) => { const u = t - t0 - d; if (u < 0 || u > 2.4) return; const X = x + vx * u, Y = y + vy * u - 90 * u * u, a = Math.sin(u * 17 + i) * 0.75, w = k * (1 + 0.25 * u), q = (sx) => `M${f1(X)} ${f1(Y)}Q${f1(X + sx * w * 0.42)} ${f1(Y - w * a * 0.9 - w * 0.34)} ${f1(X + sx * w)} ${f1(Y - w * a * 0.62)}Q${f1(X + sx * w * 0.5)} ${f1(Y - w * a * 0.4 + w * 0.2)} ${f1(X)} ${f1(Y + w * 0.17)}Z`; s += `<path d="${q(-1)}${q(1)}" fill="#fff6e4" stroke="${INK}" stroke-width="${f1(k * 0.045)}" stroke-linejoin="round"/><path d="M${f1(X - Math.sign(vx) * w * 0.34)} ${f1(Y + w * 0.12)}Q${f1(X)} ${f1(Y - w * 0.12)} ${f1(X + Math.sign(vx) * w * 0.42)} ${f1(Y + w * 0.02)}Q${f1(X)} ${f1(Y + w * 0.26)} ${f1(X - Math.sign(vx) * w * 0.34)} ${f1(Y + w * 0.12)}Z" fill="#f4dcc0" stroke="${INK}" stroke-width="${f1(k * 0.045)}"/>`; }); return s; };

// mud thrown up by a stamping star: round lumps and drops that rise and fall (u 0..1, ~16 f; k = width px)
const ball = (x, y, rx, ry, sd) => KD.path(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283, q = 0.93 + 0.12 * hash(sd * 3.1 + i * 1.7); return [x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q]; }));
const plop = ({ x, y, u, k, seed }) => {
  if (u <= 0 || u >= 1) return ""; const up = Math.sin(Math.PI * Math.min(1, u ** 0.6 * 1.05)), col = mix(M.mudT, M.choc, 0.35), hi = M.mudH, w = f1(k * 0.016); let lump = "", lit = "", drop = "";
  for (let i = 0; i < 5; i++) { const a = -1 + 0.5 * i + 0.16 * (hash(seed + i * 2.3) - 0.5), r = k * (0.055 + 0.085 * hash(seed * 1.7 + i * 2.9)), X = x + a * k * 0.36 * (0.7 + 0.5 * u), Y = y + 6 - r * 0.9 * up; if (up > 0.05) { lump += ball(X, Y, r, r * (0.35 + 0.65 * up), seed + i); if (r > 0.09 * k) lit += ball(X - r * 0.3, Y - r * 0.32 * up, r * 0.3, r * 0.2 * up + 1, seed + i + 9); } }
  for (let i = 0; i < 9; i++) { const a = -1 + 2 * (i + 0.5) / 9 + 0.12 * (hash(seed + i * 5.1) - 0.5), v = 0.6 + 0.5 * hash(seed + i * 3.7), q = u * 1.2, Y = y - k * (1.75 * v * q - 1.8 * q * q), r = k * (0.018 + 0.02 * hash(seed + i * 7.9)); if (Y < y + 8) drop += ball(x + a * k * 0.62 * q, Y, r, r * 1.12, seed + i); }
  return `<path d="${ball(x, y + 4, k * 0.5 * (0.55 + 0.6 * u), k * 0.1 * (0.55 + 0.6 * u), seed)}" fill="${M.mudW}" opacity="${f1(1 - u * 0.6)}"/><path d="${lump}" fill="${col}" stroke="${INK}" stroke-width="${w}" paint-order="stroke"/><path d="${lit}" fill="${hi}"/><path d="${drop}" fill="${col}" stroke="${INK}" stroke-width="${f1(k * 0.011)}" paint-order="stroke"/>`;
};
// leaves out every closed piece of a path that lies wholly outside the frame (+ 60 px): same pixels, fewer bytes
const cull = (svg) => {
  const st = [[1, 0, 0, 1, 0, 0]], mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]]; let keep = 0;
  const tf = (s) => { let m = [1, 0, 0, 1, 0, 0]; for (const [, f, a] of s.matchAll(/(\w+)\(([^)]*)\)/g)) { const v = a.split(/[\s,]+/).filter(Boolean).map(Number), r = v[0] * Math.PI / 180, c = Math.cos(r), n = Math.sin(r); if (f === "translate") m = mul(m, [1, 0, 0, 1, v[0], v[1] ?? 0]); else if (f === "scale") m = mul(m, [v[0], 0, 0, v[1] ?? v[0], 0, 0]); else if (f === "rotate") { const [X, Y] = [v[1] ?? 0, v[2] ?? 0]; m = mul(m, [c, n, -n, c, X - c * X + n * Y, Y - n * X - c * Y]); } else return null; } return m; };
  return svg.replace(/<(\/?)([a-zA-Z]+)((?:"[^"]*"|[^">])*?)(\/?)>/g, (tag, end, name, attr, self) => {
    if (/^(defs|clipPath|mask|filter|pattern|symbol)$/.test(name) && !self) { keep += end ? -1 : 1; }
    const own = !end && /\stransform="([^"]*)"/.exec(attr), top = st[st.length - 1], m = own ? (top && tf(own[1]) ? mul(top, tf(own[1])) : null) : top;
    if (name === "g") { if (end) st.pop(); else if (!self) st.push(m); return tag; }
    if (name !== "path" || end || keep || !m || / id="/.test(attr)) return tag;
    const d = /\sd="([^"]*)"/.exec(attr); if (!d || /[a-y]/.test(d[1]) || /[HVSTA]/.test(d[1])) return tag;
    const ps = d[1].split(/(?=M)/), left = ps.filter((p) => { const v = p.match(/-?\d*\.?\d+/g); if (!v) return true; let a = 1e9, b = -1e9, c = 1e9, e = -1e9; for (let i = 0; i + 1 < v.length; i += 2) { const X = m[0] * v[i] + m[2] * v[i + 1] + m[4], Y = m[1] * v[i] + m[3] * v[i + 1] + m[5]; if (X < a) a = X; if (X > b) b = X; if (Y < c) c = Y; if (Y > e) e = Y; } return b > -60 && a < 1140 && e > -60 && c < 1980; });
    if (!left.length) return ""; const o = left.join(""), out = o.length > 4000 && !/stroke/.test(attr) ? o.replace(/-?\d+\.\d+/g, (v) => String(Math.round(v))) : o;      // the big fields of small spots: whole px
    return out === d[1] ? tag : tag.replace(d[1], out);
  });
};

export const SHOTS = [10, 11, 12, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36];
const S = {};

// ---------------------------------------------------------------- 10 HOME: the brightest picture
S[10] = (t, x) => {
  const cam = SC.cam("HOME", { push: SC.drift(x.u, 1.0, 1.045), dx: SC.drift(x.u, -16, 14) }), t0 = x.t0, cnt = x.word("L10", 3), nl = x.word("L10", 6), beat0 = cnt + 0.12, B = FM.drumBeat(t - beat0, { every: 0.56, blows: 4 });
  // Mama wipes her hands on a cloth, then her finger goes round
  const wipe = 1 - sm(t, cnt - 0.4, 12), rub = Math.sin((t - t0) * 9) * wipe, V = TW.VIEWS.HOME.who.mama, g = (a, b) => cam.pt([V.head[0] + a * V.k, V.head[1] + (0.78 + b) * V.k]), pt = track(t, g(0.18 + 0.05 * rub, 1.42 + 0.03 * rub), [cnt - 0.34, g(-0.98, 0.5), 14, 0.06], [cnt + 0.5, g(1.36, 0.36), 16, 0.06], [nl, g(0.72, 1.5), 14, 0.05]);
  const crossing = 1 - 2 * sm(t, cnt + 0.5, 12), look = (q) => track(q, cam.pt([230, 900]), [t0 + 0.5, cam.pt([800, 850]), 8], [cnt - 0.5, cam.pt([230, 780]), 7], [cnt + 0.42, cam.pt([800, 860]), 7], [nl - 0.1, cam.pt([620, 1700]), 8]);
  const towel = (o) => { const u = wipe; if (u < 0.02) return ""; const [a, b] = g(0.02, 1.46), k = cam.k(V.k), w = 0.03 * rub * k; return `<path d="${KD.path([[a - 0.3 * k, b - 0.02 * k], [a + 0.05 * k + w, b - 0.13 * k], [a + 0.42 * k, b], [a + 0.36 * k + w, b + 0.42 * k], [a + 0.2 * k + w * 2, b + 0.85 * k], [a - 0.1 * k + w * 2, b + 0.78 * k], [a - 0.24 * k + w, b + 0.4 * k]])}" fill="${M.enamel}" stroke="${INK}" stroke-width="3.6"/><path d="M${f1(a - 0.06 * k)} ${f1(b + 0.1 * k)}q${f1(0.05 * k)} ${f1(0.3 * k)} ${f1(0.02 * k + w)} ${f1(0.58 * k)}m${f1(0.18 * k)} ${f1(-0.6 * k)}q0 ${f1(0.3 * k)} ${f1(0.04 * k)} ${f1(0.5 * k)}" fill="none" stroke="${M.enamelT}" stroke-width="5"/><path d="M${f1(a - 0.17 * k + w)} ${f1(b + 0.62 * k)}L${f1(a + 0.27 * k + w)} ${f1(b + 0.7 * k)}" stroke="${M.canoe}" stroke-width="6"/>`; };
  const mama = SC.put("mama", "HOME", cam, { t, lookAt: look, follow: 0.8, head: { expr: expr(t, "laugh", [cnt - 0.45, "loving", 10], [nl + 0.1, "laugh", 10]) }, st: { sway: 0.4 * Math.sin((t - t0) * 2.1), lean: 1.2 * Math.sin((t - t0) * 1.7), arm: { 0: { from: "farShoulder", elbow: wipe > 0.01 ? [lerp(g(-1.4, 1.0)[0], g(-0.98, 1.2)[0], wipe), lerp(g(-1.4, 1.0)[1], g(-0.98, 1.2)[1], wipe)] : g(-1.4, 1.0), to: [lerp(g(-0.72, 1.5)[0], g(-0.26 - 0.05 * rub, 1.42)[0], wipe), lerp(g(0, 1.5)[1], g(0, 1.4)[1], wipe)], hand: { pose: "fist", to: "rest", u: wipe, side: 1 } }, 1: { from: "nearShoulder", elbow: g(track(t, 0.98, [cnt + 0.5, 0.92, 14], [nl, 1.36, 14]), track(t, 1.2, [nl, 1.0, 14])), grip: pt, hand: t < cnt ? { pose: "point", to: "rest", u: wipe, side: -1 } : { pose: "point", to: "fist", u: sm(t, nl, 6) + pulse(t, cnt + 0.55, 4, 2, 4), side: crossing > 0 || t > nl + 6 * F ? -1 : 1, ang: crossing > 0 || t > nl + 6 * F ? 0 : -14 } } } }, mid: towel });
  // Abuela at her drum
  const VA = TW.VIEWS.HOME.who.abuela, [ax, ay] = cam.pt([VA.x, VA.y]), ka = cam.k(VA.k), Dr = FM.bigDrum({ x: ax, y: ay + 0.2 * ka, k: ka, t, ...B }), ab = SC.put("abuela", "HOME", cam, { t, lookAt: (q) => (q < cnt - 0.2 ? cam.pt([250, 1160]) : cam.pt([520, 520])), follow: 0.7, nod: 5 * Math.max(...B.hit), head: { expr: expr(t, "calm", [cnt, "laugh", 10]) }, st: { hit: B.hit, drumAt: Dr.at.skin, lean: 1.4 * Math.sin((t - t0) * 2.3) } });
  // Luz hops down from the low box
  const h0 = t0 + 0.42, hu = lin(t, h0, 11), up = sm(t, h0 - 7 * F, 7) * (1 - sm(t, h0, 3)), land = pulse(t, h0 + 10 * F, 2, 1, 8), bx = 46, by = -118, dx = lerp(bx, 0, hu), dy = lerp(by, 0, hu) - 92 * 4 * hu * (1 - hu) * 0.62 + 10 * up + 12 * land;
  const luz = SC.put("luz", "HOME", cam, { t, dx, dy, lookAt: (q) => (q < h0 + 0.2 ? cam.pt([790, 1500]) : q < cnt + 0.6 ? cam.pt([520, 600]) : cam.pt([540, 520])), follow: 0.7, nod: 6 * land, head: { expr: expr(t, "calm", [t0, "laugh", 1], [nl + 0.2, "calm", 12]) }, st: { flip: true, recoil: 0.1 + 0.3 * land, sway: -5 * Math.sin(Math.PI * hu) + 4 * land, near: { to: "open", u: 1 } }, shadow: false });
  const box = (() => { const [a, b] = cam.pt([846, 1476]), z = cam.k(1), w = 118 * z, d = 40 * z, h = 92 * z; return `<path d="M${f1(a - w - 14)} ${f1(b + h)}h${f1(2 * w + 80)}l-30 26h${f1(-2 * w - 20)}Z" fill="${M.plankBD}" opacity=".5"/><path d="M${f1(a - w)} ${f1(b)}L${f1(a - w + 5)} ${f1(b + h)}L${f1(a + w - 5)} ${f1(b + h)}L${f1(a + w)} ${f1(b)}Z" fill="${M.plankB}" stroke="${INK}" stroke-width="5"/><path d="M${f1(a - w + 22)} ${f1(b - d)}L${f1(a + w - 22)} ${f1(b - d)}L${f1(a + w)} ${f1(b)}L${f1(a - w)} ${f1(b)}Z" fill="${M.plankH}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M${f1(a - w + 6)} ${f1(b + h * 0.5)}H${f1(a + w - 6)}M${f1(a - w * 0.5)} ${f1(b + 12)}v${f1(h * 0.3)}M${f1(a + w * 0.42)} ${f1(b + h * 0.6)}v${f1(h * 0.28)}" stroke="${M.plankBD}" stroke-width="4"/>`; })();
  const sh = (() => { const [a, b] = cam.pt([800 + dx * 0.5, 1580]); return SC.shadow(a, b, lerp(120, 215, hu), 0.34 * lerp(0.5, 1, hu)); })();
  return SC.stage("HOME", t, { cam, set: { t0 }, under: box + sh, people: [mama, P(ab.under + Dr.svg + ab.hands, { shadow: ab.shadow }), luz] });
};

// ---------------------------------------------------------------- 11 COUNT, then the forest on the empty beat
S[11] = (t, x) => (t < x.cues.beat4 ? count(t, x) : bite2(t, x));
const EA = 45;
function count(t, x) {
  const c = x.cues.count_home, T0 = x.t0, cam = SC.cam("COUNT", { push: SC.drift(clamp((t - T0) / (x.cues.beat4 - T0)), 1.0, 1.05) }), V = TW.VIEWS.COUNT.who.mama, g = (a, b) => cam.pt([V.head[0] + a * V.k, V.head[1] + (0.78 + b) * V.k]), s0 = c[2] - 0.3, emp = c[2] + 0.17;
  const A = g(-1.22, 0.92), SELF = g(-0.02, 0.86), LZ = g(1.34, 0.74), EM = g(0.56, 1.95), D = Math.PI / 180, hk = { side: -1, size: "woman", k: cam.k(V.k) }, N0 = HH.natural("point", hk);
  // Abuela, herself: the finger goes across. Then one swing of the forearm round the elbow, always the same hand: up and over to Luz, on and down to the empty place, and stays
  const pt0 = track(t, A, [c[1] - 0.24, SELF, 7, 0.05]), el0 = track(t, g(0.72, 1.6), [c[1] - 0.24, g(0.92, 1.5), 7]);
  const key = (E, W, a) => { const th = Math.atan2(W[1] - E[1], W[0] - E[0]) / D; return { E, r: Math.hypot(W[0] - E[0], W[1] - E[1]), th, a }; }, wr = (grip, a) => HH.wristFor("point", { ...hk, grip, ang: a - N0 }).slice(0, 2);
  const K0 = key(el0, wr(SELF, N0 - 8), N0 - 8), K1 = key(g(0.7, 1.72), wr(LZ, 330), 330), K2 = key(g(1.24, 0.94), g(0.74, 1.4), 464), u1 = sm(t, s0, 9), u2 = sm(t, emp, 11), at3 = (q) => (u2 > 0 ? lerp(K1[q], K2[q], u2) : lerp(K0[q], K1[q], u1));
  const E3 = [0, 1].map((i) => (u2 > 0 ? lerp(K1.E[i], K2.E[i], u2) - (i ? 0 : 0.2 * hk.k * Math.sin(Math.PI * u2)) : lerp(K0.E[i], K1.E[i], u1))), th = at3("th"), r3 = at3("r") * (1 - 0.55 * Math.sin(Math.PI * u2)), W3 = [E3[0] + r3 * Math.cos(th * D), E3[1] + r3 * Math.sin(th * D)], swing = t >= s0, pt = swing ? (u2 > 0 ? EM : LZ) : pt0;
  const lk = (q) => (q < c[1] - 0.26 ? cam.pt([-80, 900]) : q < c[2] - 0.36 ? cam.pt([470, 1500]) : q < emp - 0.03 ? cam.pt([880, 1000]) : EM);
  // u-no opens from the pursed u to the o; tres wide
  const uno = t < c[0] + 0.3 && t > c[0] + 2 * F ? { from: "u", to: "o", u: sm(t, c[0] + 2 * F, 5) } : null, mth = uno ?? say(t, c, [t < c[0] + 0.2 ? "u" : "o", "o", "a"], 0.3), her = SC.put("mama", "COUNT", cam, { t, pose: "point", lookAt: lk, follow: 0.75, nod: 4 * pulse(t, c[0], 3, 2, 6) + 4 * pulse(t, c[1], 3, 2, 6) + 4 * pulse(t, c[2], 3, 2, 6) + 5 * sm(t, emp + 0.05, 9), head: { expr: expr(t, "loving", [emp + 0.1, "worried", 8]), mouth: mth && !mth.from ? { ...mth, u: mth.u * (t > s0 ? 0.85 : 1) } : mth, talk: 0 }, st: { lean: track(t, -2, [c[1] - 0.24, 0, 7], [s0, 2.4, 9], [emp, 0.6, 11]), arm: { 0: { elbow: g(-1.2, 1.35), to: g(-0.75, 1.75) }, 1: swing ? { elbow: E3, to: W3, hand: { pose: "point", side: -1, ang: at3("a") - N0 } } : { elbow: el0, grip: pt0, hand: { pose: "point", side: -1, ang: t < c[1] - 0.24 ? 0 : -8 } } } } }), mama = her;
  const luz = SC.put("luz", "COUNT", cam, { t, lookAt: (q) => (q < emp + 0.12 ? (q >= s0 ? [LZ[0], LZ[1] - 200] : [pt0[0], pt0[1] - 200]) : EM), follow: 0.6, tilt: 3 * pulse(t, c[2], 3, 6, 10), dy: -8 * pulse(t, c[2], 3, 3, 8), head: { expr: expr(t, "laugh", [emp + 0.3, "wary", 10]) }, st: { flip: true, sh: 0.4 * pulse(t, c[2], 3, 4, 8) } });
  return SC.stage("COUNT", t, { cam, set: { t0: T0 }, people: [luz, mama] });
}
// loose arms of hers that come in from outside the frame (close views without her body)
const skin = () => TL.person(C.mama, 0.5), sleeve = () => { const b = TL.person(C.blouse, 0.5); return { ...HH.SLEEVES.blouse(b), up: [0.2, 0.25, 0.265], fore: [0.265, 0.272, 0.245, 0.155], cuffC: { f: b.f, s: b.s } }; };
const loose = (o, thing = "") => { const L = HH.limb({ size: "woman", skin: skin(), sleeve: sleeve(), owner: null, l: [4, 4], bend: 1, ...o }); return { arm: L.arm, hand: L.under + (typeof thing === "function" ? thing(L) : thing) + L.over, at: L.at, wrist: L.wrist }; };
function bite2(t, x) {
  const b0 = x.cues.beat4, cam = SC.cam("NILO", { push: SC.drift((t - b0) / (x.t1 - b0), 1.0, 1.05) }), bt = lin(t, b0 + 0.1, 6), ch = t < b0 + 0.36 ? 0 : ((t - b0 - 0.36) / 0.55) % 1, chewing = t > b0 + 0.36;
  const jaw = chewing ? Math.sin(ch * Math.PI * 2) : 0, n = SC.put("nilo", "NILO", cam, { t, at: { k: 480 }, lookAt: (q) => (q < b0 + 0.7 ? cam.pt([800, 1010]) : cam.pt([900, 520])), follow: 0.3, tilt: -4 + 1.4 * jaw, nod: 1.5 * jaw, head: { expr: chewing ? "chew" : { from: "trust", to: "chew", u: bt }, chew: ch, mouth: chewing ? null : { name: "o", u: 1 - bt } } }), H = n.at, k = cam.k(560);
  const chin = loose({ from: cam.pt([1240, 2050]), elbow: cam.pt([960, 1760]), k, hand: { pose: "cupChin", side: -1, ang: 14, grip: [H.chin[0] + 26, H.chin[1] + 6 + 4 * jaw] } });
  // two quick bites and it is eaten; the empty hand draws back out of the frame
  const eat = lin(t, b0 + 0.1, 8), gone = eat >= 1, out = lin(t, b0 + 0.38, 12) ** 1.7, sg = [H.mouth[0] + lerp(190, 118, sm(t, b0 + 0.1, 8)), H.mouth[1] + lerp(66, 44, eat)], feed = loose({ from: cam.pt([1420, 1500]), elbow: cam.pt([1180, 1330]), k, hand: { pose: "offer", side: -1, ang: 8, grip: sg } }, (L) => (gone ? "" : HH.shrimp({ x: L.at.grip[0], y: L.at.grip[1], k: 0.62 * k, side: -1, ang: 16, tuck: true, feel: 0.55 * (1 - eat), bite: eat, t }).svg)), fo = out < 1 ? mv(820 * out, 70 * out, feed.arm + feed.hand) : "";
  return SC.stage("NILO", t, { cam, people: [n, P(chin.arm + chin.hand + fo)] });
}

// ---------------------------------------------------------------- 12 PATHS from above
const along = (Q, u) => { const L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const s = clamp(u) * L[L.length - 1]; let j = 1; while (j < Q.length - 1 && L[j] < s) j++; const v = (s - L[j - 1]) / (L[j] - L[j - 1] || 1); return [lerp(Q[j - 1][0], Q[j][0], v), lerp(Q[j - 1][1], Q[j][1], v)]; };
S[12] = (t, x) => {
  const cam = SC.cam("PATHS", { push: SC.drift(x.u, 1.0, 1.05), dy: SC.drift(x.u, 24, -20) }), set = SC.setOf("PATHS", t, { cam, set: { t0: x.t0 } }), gone = x.word("L12", 2) + 0.4, l0 = x.word("L12", 2) + 0.12, st = x.cues.star_prints;
  const mu = clamp((t - x.t0) / (gone - x.t0)), Lp = [[455, 1330], [400, 1190], [300, 980], [262, 760], [276, 590], [196, 440], [50, 330]].map((p) => cam.pt(p)), [mx, my] = along(Lp, mu), km = cam.k(lerp(46, 34, mu)), ph = (t - x.t0) / 0.46;
  const mama = mu < 1 ? SC.shadow(mx + 8, my + 4, km * 2.6, 0.4) + mamaBody("callFar", { x: mx, y: my, k: km, t, phase: ph }).front : "";
  const lu = t < l0 ? 0 : clamp((t - l0) / (x.t1 + 0.35 - l0)), Rp = [cam.pt([612, 1470]), ...set.at.right], [lx, ly] = along(Rp, lu * 0.86), kl = cam.k(lerp(47, 36, lu)), run = t >= l0, lph = run ? ((t - l0) / 0.56) % 1 : 0, L = SC.put("luz", "PATHS", cam, { t, pose: "runIn", at: { x: 0, y: 0, k: 1, head: [0, 0] }, by: "feet", st: { x: lx, y: ly, k: kl, phase: run ? lph : 0.08, view: "back", lean: run ? 4 * Math.sin(t * 9) : 0 }, turn: run ? 0 : lerp(-26, 24, sm(t, x.t0 + 0.7, 12)), sun: 0, shadow: false });
  let pr = ""; set.at.stars.slice().reverse().forEach((s, i) => { const u = sm(t, st[i], 5), w = t - st[i]; if (w < 0) return; pr += `<g transform="translate(${f1(s.x)} ${f1(s.y)}) scale(${f1(lerp(1.25, 1, u) * 100) / 100}) translate(${f1(-s.x)} ${f1(-s.y)})" opacity="${f1(clamp(w / 0.06))}">${MG.footprint({ x: s.x, y: s.y, k: s.k * 2.5, kind: "star", ang: s.ang, squash: 0.92, seed: 3 + i })}</g>` + (w < 0.6 ? MG.mudRipple({ x: s.x, y: s.y, k: s.k * 2.4, t, u: clamp(w / 0.6), squash: 0.92 }) : ""); });
  return SC.stage("PATHS", t, { cam, built: set, under: pr + mama + SC.shadow(lx + 6, ly + 3, kl * 2, 0.4) + L.svg });
};

// ---------------------------------------------------------------- 27 FOLD: all hands drop, she has learned it
S[27] = (t, x) => {
  const cu = x.cues, cam = SC.cam("FOLD", { push: SC.drift(x.u, 1.0, 1.05) }), d = lin(t, cu.drop, 7), set = Math.exp(-Math.max(0, t - cu.drop - 7 * F) * 5) * Math.sin(Math.max(0, t - cu.drop - 7 * F) * 14), up = sm(t, cu.rise, 14);
  const say4 = x.talk("L27", t), her = SC.put("tunda", "FOLD", cam, { t, pose: "wreath", dy: 14 * pulse(t, cu.drop + 3 * F, 5, 1, 12) - 110 * up, lookAt: (q) => cam.pt([track(q, 330, [cu.drop + 0.1, 540, 8]), 1500]), follow: 0.5, nod: 7 * pulse(t, cu.learned, 7, 2, 11), tilt: 3 * sm(t, cu.learned, 14), head: { expr: expr(t, "counting", [cu.drop, "delight", 8]), talk: say4, mouth: say4 > 0 ? { name: "a", u: clamp(say4 * 1.3) * 0.9 } : null }, st: { n: 9, drop: d, sway: 0.5 * set, shrug: 0.5 * pulse(t, cu.drop + 5 * F, 3, 1, 10) } });
  return SC.stage("FOLD", t, { cam, set: { shade: 0.6, hide: ["thicket"] }, people: [her] });
};

// ---------------------------------------------------------------- 28 ROOTS: she stands up, and up
const ROW = 0.4, NC = 1.1;                                                           // calm free arms; Nilo's steps to one of hers
const GP = 45, g28 = (t, s0) => 0.3 - 0 / 3 + (t - s0) * 30 / GP;
S[28] = (t, x) => {
  const cu = x.cues, st = cu.stamp28, up = sm(t, cu.rise + 0.12, 48), cam = SC.cam("ROOTS", { push: lerp(1.2, 1.0, up), at: [540, 900], dy: lerp(250, 0, up) }), rise = lin(t, cu.rise, 50);
  // legs 4 (left, near: group 2) and 5 (right, near: group 1) hit first and second
  const ph = 0.3 - 2 / 3 + (t - st[0]) * 30 / GP + 2, gait = t < st[0] - 0.42 ? 0 : ph, her = SC.thing(cam, { t, st: { rise, gait, sway: 0.7 * Math.sin((t - cu.rise) * 2.4) * (1 - 0.6 * up) }, lookAt: cam.pt([500, 1330]), nod: 4 * up, tilt: 3 * Math.sin((t - cu.rise) * 1.7) });
  const u = (t - x.t0) / (x.t1 - x.t0), kp = lerp(116, 164, u ** 1.2), phase = (t - x.t0) / 0.76, back = (q) => pulse(q, x.t0 + 0.25, 6, 14, 6) + pulse(q, x.t0 + 1.5, 6, 12, 6);
  const kids = SC.pair("runPair", "ROOTS", cam, { t, phase, x: lerp(560, 470, u) , y: lerp(1640, 1880, u), k: kp, luz: { head: { expr: "fear" }, lookAt: (q) => cam.pt(back(q) > 0.5 ? [600, 300] : [450, 2050]), follow: 0.7, turn: 18 * back(t), nod: -8 * back(t), st: { row: ROW } }, nilo: { st: { row: ROW, phase: phase * NC + 0.18 }, head: { expr: "fear" }, lookAt: (q) => cam.pt(back(q - 0.16) > 0.5 ? [640, 260] : [380, 2050]), follow: 0.7, turn: 16 * back(t - 0.16), nod: -7 * back(t - 0.16) } });
  const star = her.at.stars, order = [4, 5, 6, 7], hitLeg = [4, 5, 6, 4], spl = st.map((h, i) => { const s = star[hitLeg[i]], v = (t - h) / (16 * F); return v >= 0 && v < 1 ? plop({ x: s[0], y: s[1] + s[2] * 0.95, u: v, k: s[2] * 2.4, seed: i + 3 }) : ""; });
  const shake = SC.shakeAt(t, st.map((h, i) => [h, i < 2 ? 5 : 3.5]));
  return SC.stage("ROOTS", t, { cam, set: { shade: 0.6, hide: ["thicket"] }, shake, people: [her, P(spl.join("")), kids] });
};

// ---------------------------------------------------------------- 29 UNDER: a star foot lands before them
S[29] = (t, x) => {
  const sl = x.cues.slam, t0 = x.t0, cam = SC.cam("UNDER", { push: SC.drift(x.u, 1.0, 1.05) }), T = RT.trunks({ t, sway: 0.8 * Math.sin((t - t0) * 2.6), gait: 0 }), in1 = (s) => `<g transform="${cam.g(1)}">${s}</g>`;
  const go = sl + 7 * F, a = clamp((t - t0) / (sl - t0)), b = lin(t, go, 40), eb = b * b * (1.6 - 0.6 * b), stopped = pulse(t, sl, 3, 5, 6);
  const X = lerp(lerp(560, 455, a), -230, eb), Y = lerp(lerp(1300, 1650, a ** 1.15), 1800, eb), K = lerp(lerp(96, 164, a ** 1.15), 196, eb), run = (t - t0) / 0.74 - 0.28 * sm(t, sl - 0.02, 4) - (Math.min(Math.max(t - sl, 0), 7 * F)) / 0.74 * 0.92;
  const kids = SC.pair("runPair", "UNDER", cam, { t, phase: run, x: X, y: Y - 14 * stopped, k: K, gap: lerp(2.3, 2.0, a), luz: { head: { expr: expr(t, "fear", [go, "shout", 5], [go + 0.35, "fear", 8]) }, lookAt: (q) => (q < sl - 0.2 ? cam.pt([500, 1900]) : q < go ? cam.pt([760, 900]) : cam.pt([-200, 1500])), follow: 0.9, turn: -30 * sm(t, go, 6), nod: -9 * stopped, st: { row: ROW, lean: 9 * stopped * 0.6 - 13 * sm(t, go, 8), wind: lerp(0.3, 1, sm(t, go, 10)) } }, nilo: { ...(t > sl - 0.15 && t < go + 0.4 ? { blink: 0 } : {}), head: { expr: "fear" }, lookAt: (q) => (q < sl - 0.1 ? cam.pt([640, 300]) : q < go + 0.1 ? cam.pt([760, 1000]) : cam.pt([-200, 1500])), follow: 0.9, turn: -26 * sm(t, go + 0.08, 6), nod: -8 * stopped, st: { row: ROW, phase: run * NC + 0.18, lean: 5 * stopped - 14 * sm(t, go + 0.06, 8) } } });
  const su = (t - (sl - 4.2 * F)) / (14 * F), leg = su > 0 ? RT.stamp({ x: 812, y: 1800, u: clamp(su), w: 214, t }) : { svg: "", shake: 0 };
  // a second one farther back keeps the hunt going when they have slipped out
  const s2 = go + 0.72, su2 = (t - s2) / (14 * F), leg2 = su2 > 0 ? RT.stamp({ x: 470, y: 1500, u: clamp(su2), w: 128, t: t + 3 }) : { svg: "", shake: 0 };
  return SC.stage("UNDER", t, { cam, set: { shade: 0.6 }, shake: SC.shakeAt(t, [[sl, 11], [s2 + 4.2 * F, 6]]), people: [P(in1(T.back)), P(in1(leg2.svg)), kids, P(in1(leg.svg)), P(in1(T.front))] });
};

// ---------------------------------------------------------------- 30 BANK: four strokes, and it is only a mangrove
S[30] = (t, x) => {
  const st = x.cues.stroke, sk = x.cues.sink, t0 = x.t0, cut = st[1] - 2 * F, near = t >= cut, B = drumOn(t, st);
  const cam = near ? SC.cam("BANK", { push: lerp(1.16, 1.24, sm(t, cut, 84)), at: [900, 790] }) : SC.cam("BANK", { push: SC.drift((t - t0) / (cut - t0), 1.0, 1.03) });
  // the thing: comes on, legs stiffen, leans back, skirt turns to leaves, stands, sinks
  const hit = (i) => pulse(t, st[i], 3, 1, 14), walk = t < st[0] ? 0.62 + (t - st[0]) * 30 / 40 : 0.62 + 0.1 * (1 - Math.exp(-(t - st[0]) * 5)), sinkU = Math.max(0.03 * sm(t, st[1], 14), 0.27 * sm(t, st[2], 18), 0) + (1 - 0.27) * lin(t, sk, 26) * (t > sk ? 1 : 0), her = SC.thing(cam, { t, st: { rise: 1, detail: 0.1, gait: t < st[1] ? walk : 0, sway: 0.8 * Math.sin(t * 5) * Math.exp(-Math.max(0, t - st[1]) * 3) + 0.9 * hit(1) + 0.6 * hit(2), sink: clamp(sinkU) }, at: { x: 840 + 26 * sm(t, st[1], 9), y: 1050, head: [840 + track(t, -26, [t0, 0, 9], [st[1], 58, 9, 0.12]), 420 + 10 * hit(0)] }, lookAt: cam.pt([560, 1100]), tilt: 5 * sm(t, st[1], 9), nod: 3 * hit(0) });
  // Abuela drums with the whole body
  const VA = TW.VIEWS.BANK.who.abuela, [ax, ay] = cam.pt([VA.x, VA.y + 20]), ka = cam.k(VA.k), Dr = FM.bigDrum({ x: ax, y: ay + 0.2 * ka, k: ka, t, on: B.on, n: B.n }), h = Math.max(...B.hit), ab = SC.put("abuela", "BANK", cam, { t, dy: 20, lookAt: cam.pt(t < sk + 0.7 ? [840, 520] : [620, 1000]), follow: 0.6, nod: 9 * h - 5 * B.rise, tilt: 3 * (B.hit[0] - B.hit[1]), head: { expr: expr(t, "drumming", [sk + 0.5, "relief", 12]) }, st: { hit: B.hit, drumAt: Dr.at.skin, lean: 5 * h - 3 * B.rise, sh: 0.6 * B.rise, sway: 3 * Math.sin(t * 7) * h } });
  let kids;
  if (!near) {                                                                     // they burst out of the leaves
    const u = clamp((t - t0) / (cut - t0)), e = 1 - (1 - u) ** 1.5; kids = [SC.pair("runPair", "BANK", cam, { t, phase: (t - t0) / 0.74, x: lerp(770, 640, e), y: lerp(1330, 1690, e), k: lerp(118, 160, e), luz: { head: { expr: "fear" }, lookAt: (q) => cam.pt(q < t0 + 0.6 ? [420, 1750] : [820, 500]), follow: 0.8, turn: 16 * sm(t, t0 + 0.6, 8), st: { row: ROW } }, nilo: { st: { row: ROW, phase: (t - t0) / 0.74 * NC + 0.18 }, head: { expr: "fear" }, lookAt: cam.pt([330, 1500]), follow: 0.6 } })];
  } else {                                                                         // and look back
    const br = Math.sin((t - cut) * (t > sk ? 4.2 : 9)) * (t > sk + 0.6 ? 0.7 : 1), calm = sk + 0.5, flinch = (i) => pulse(t, st[i], 2, 1, 9);
    const o = { sun: 1 }; kids = [null, SC.put("nilo", "BANK", cam, { ...o, t, pose: "stand", at: { x: 668, y: 1760, k: 154, head: [668, 1160] }, dy: 5 * br, lookAt: (q) => cam.pt(q < calm + 0.4 ? [840, 480 + 200 * sm(q, sk, 20)] : [480, 1010]), follow: 0.7, nod: -4, head: { expr: expr(t, "fear", [calm, "relief", 14]) }, st: { sh: 0.5 + 0.35 * br, lean: -3 * flinch(2) - 4 * flinch(3) } }), SC.put("luz", "BANK", cam, { ...o, t, pose: "stand", at: { x: 492, y: 1720, k: 160, head: [492, 1010] }, dy: -5 * br, lookAt: (q) => cam.pt(q < calm + 0.6 ? [840, 480 + 200 * sm(q, sk, 20)] : [700, 1160]), follow: 0.7, nod: -5, head: { expr: expr(t, "fear", [calm + 0.2, "relieved", 14]) }, st: { sh: 0.45 - 0.35 * br, recoil: 0.2 + 0.35 * flinch(2) + 0.4 * flinch(3), lean: -2 * flinch(3) } })]; kids = [kids[2], kids[1]];
  }
  const by = cam.pt([840, 560]), z = cam.k(1), fly = birds(t, st[3] + 0.2, [[by[0] - 60, by[1], -240, -170, 84 * z, 0], [by[0] + 50, by[1] - 60, 150, -230, 74 * z, 0.07], [by[0] - 10, by[1] - 120, -130, -250, 80 * z, 0.14], [by[0] - 130, by[1] + 60, -330, -120, 70 * z, 0.2], [by[0] + 90, by[1] + 30, 250, -140, 76 * z, 0.26], [by[0], by[1] - 30, -60, -190, 66 * z, 0.34]]);
  return cull(SC.stage("BANK", t, { cam, set: { t0, hide: ["leaves"] }, shake: SC.shakeAt(t, st.map((q) => [q, 3])), people: [her, P(fly), ...(near ? kids : []), P(ab.under + Dr.svg + ab.hands, { shadow: ab.shadow }), ...(near ? [] : kids)] }));
};
// strokes that are not evenly spaced by 0.45: the hands lift before each, the skin rings after it
function drumOn(t, st) { const h = [0, 0]; let on = 0, n = 0, rise = 0; st.forEach((s, i) => { const d = t - s, u = d < -5 * F ? 0 : d < 0 ? ((d + 5 * F) / (5 * F)) ** 2.2 : d < 2 * F ? 1 : 1 - TL.clamp((d - 2 * F) / (9 * F)) ** 2; h[i % 2 ? 0 : 1] = Math.max(h[i % 2 ? 0 : 1], u); rise = Math.max(rise, pulse(t, s - 12 * F, 7, 1, 4)); if (d >= 0) { on = Math.max(0, 1 - d / 0.45); n = i + 1; } }); return { hit: h, on, n, rise }; }

// ---------------------------------------------------------------- 31 HUG
S[31] = (t, x) => {
  const t0 = x.t0, gr = x.cues.growl, cut = x.word("L28", 1) + 0.12, near = t >= cut, cam = near ? SC.cam("HUG", { push: lerp(1.36, 1.42, lin(t, cut, 62)), at: [500, 557] }) : SC.cam("HUG", { push: lerp(1.0, 1.04, (t - t0) / (cut - t0)) }), set = SC.setOf("HUG", t, { cam, set: { t0, shawl: false } }), wl = 1500;
  const wash = (X, y, w, sd) => { const [a, b] = cam.pt([X, y]), k = cam.k(1); return LA.rings({ x: a, y: b, u: (t * 0.55 + sd * 0.31) % 1, r: w * k, n: 3, seed: sd }); };
  // water that stands before their legs: the legs end in it
  const cover = (() => { const top = []; for (let i = 0; i <= 14; i++) { const X = lerp(-160, 1240, i / 14); top.push([X, wl + 6 * Math.sin(i * 1.3 + t * 1.6)]); } const Q = [...top, [1240, 1650], [800, 1642], [560, 1660], [200, 1650], [-160, 1660]].map((p) => cam.pt(p)); return `<path d="${KD.path(Q)}" fill="${M.water}" opacity=".9"/><path d="${KD.path(top.map((p) => cam.pt(p)), false)}" fill="none" stroke="${M.waterL}" stroke-width="5" opacity=".8"/>` + [[150, 1560, 130], [420, 1590, 170], [600, 1550, 90], [330, 1530, 80], [520, 1628, 120]].map(([a, b, w], i) => { const [c, d] = cam.pt([a + 10 * Math.sin(t * 1.1 + i), b]); return `<path d="M${f1(c - w)} ${f1(d)}Q${f1(c)} ${f1(d - 9)} ${f1(c + w)} ${f1(d)}Q${f1(c)} ${f1(d + 8)} ${f1(c - w)} ${f1(d)}Z" fill="${i % 2 ? M.waterL : M.waterS}" opacity=".75"/>`; }).join(""); })();
  // dog and godfather on the sandbank
  const gd = sm(t, gr - 0.1, 12), hold = sm(t, gr + 0.42, 12), [dx, dy] = cam.pt([975, 1330]), kd = cam.k(130), dog = FM.dog({ pose: "stand", growl: gd, x: dx, y: dy + 2 * Math.sin(t * 13) * gd, k: kd, t, seed: 3, flip: true, look: [-1, 0.1] }), G0 = { x: 925, y: 1300, k: 140, head: [925, 420] };
  const gfw = cam.pt([925 - 0.95 * 140, 1300 - 2.75 * 140]), gf = SC.put("godfather", "HUG", cam, { t, at: G0, lookAt: (q) => (q < gr + 0.25 ? cam.pt([380, 800]) : dog.at.crown), follow: 0.7, head: { expr: expr(t, "calm", [gr + 0.1, "uneasy", 10]) }, st: { bow: hold, ...(hold > 0 ? { near: { grip: [lerp(gfw[0], dog.at.snout[0], hold), lerp(gfw[1], dog.at.snout[1], hold)], pose: "relax", to: "holdHand", u: hold, side: 1, bend: 1 } } : {}) } }), gfs = [{ ...gf, svg: gf.under }, P(dog.svg), gf.hands];
  const kidsAt = near ? null : 0; let people;
  if (!near) {
    const u = clamp((t - t0) / (cut - t0 + 0.25)), X = lerp(-170, 230, u ** 0.9), bob = Math.abs(Math.sin((t - t0) * 5.2)), her = SC.put("tunda", "HUG", cam, { t, at: { x: X, y: 1590, k: 186, head: [X + 6, 560] }, dy: 9 * bob, lookAt: cam.pt([640, 980]), follow: 0.6, head: { expr: expr(t, "loving", [t0, "delight", 6]), talk: x.talk("L28", t) }, st: { phase: (t - t0) * 0.85, lean: 2.4 * Math.sin((t - t0) * 5.2), sway: 0.8 * Math.sin((t - t0) * 5.2 + 0.8), hug: 0.15 * sm(t, cut - 0.3, 9) } });
    const e = u ** 1.4, kx = lerp(760, 640, e), nl = SC.put("nilo", "HUG", cam, { t, pose: "run", at: { x: kx - 8, y: 1600, k: 164, head: [kx, 1010] }, by: "feet", lookAt: cam.pt([X, 640]), follow: 0.9, turn: -30, head: { expr: expr(t, "wonder", [t0 + 0.35, "relief", 9]) }, st: { flip: true, phase: ((t - t0) / 0.5) % 1, lean: -7 } });
    const lx = lerp(600, 480, e), lz = SC.put("luz", "HUG", cam, { t, pose: "runIn", at: { x: lx, y: 1570, k: 168, head: [lx, 940] }, by: "feet", lookAt: cam.pt([X, 620]), follow: 0.5, head: { expr: expr(t, "outOfBreath", [t0 + 0.4, "relieved", 9]) }, st: { flip: true, view: "left", phase: ((t - t0) / 0.64) % 1 } });
    people = [...gfs, nl, her, lz, P(cover + wash(X, 1500, 90, 1) + wash(kx, 1512, 60, 2) + wash(lx, 1506, 60, 3))];
  } else {
    const c = sm(t, cut - 2 * F, 10), close = sm(t, cut + 0.3, 12), mx = 400, rock = Math.sin((t - cut) * 1.9), her0 = { t, at: { x: mx, y: 1590, k: 186, head: [mx + 6, 560] }, lookAt: cam.pt([470, 1000]), nod: 9 * c, tilt: 4 * c + 1.4 * rock, blink: close, head: { expr: "loving", talk: x.talk("L28", t) } };
    const kids = SC.pair("hugIn", "HUG", cam, { t, u: lerp(0.45, 1, c), around: { left: cam.pt([mx - 92, 985]), right: cam.pt([mx + 100, 985]) }, luz: { at: { x: 268, y: 1590, k: 168, head: [268, 940] }, dx: 26 * c - 14, tilt: 7 * c + rock, nod: -3, lookAt: cam.pt([400, 700]), head: { expr: "relieved" }, blink: sm(t, cut + 0.45, 8) * (1 - sm(t, gr + 0.7, 8)) }, nilo: { at: { x: 545, y: 1610, k: 162, head: [545, 1020] }, dx: 14 - 26 * c, tilt: -7 * c + rock, lookAt: cam.pt([400, 700]), head: { expr: "relief" } } });
    const Ls = kids.luz.at, Ns = kids.nilo.at, sway = 0.25 * rock, her = SC.put("tunda", "HUG", cam, { ...her0, st: { hug: 1, sway, lean: 0.8 * rock, arm: { 0: { elbow: cam.pt([lerp(130, 176, c), 960]), grip: [Ls.shoulderL[0] + cam.k(34), Ls.shoulderL[1] + cam.k(20)], layer: "under", hand: { pose: "onShoulder", side: 1 } }, 1: { elbow: cam.pt([lerp(700, 648, c), 960]), grip: [Ns.shoulderR[0] - cam.k(30), Ns.shoulderR[1] + cam.k(20)], layer: "under", hand: { pose: "onShoulder", side: -1 } } } } });
    people = [...gfs, { ...her, svg: her.under }, kids, her.hands, P(cover + wash(mx, 1504, 110, 1) + wash(560, 1512, 60, 2) + wash(270, 1508, 60, 3))];
  }
  return SC.stage("HUG", t, { cam, built: set, people });
};

// ---------------------------------------------------------------- 32 WATER: down the wet skirt, and round one leg it turns
S[32] = (t, x) => {
  const sw = x.cues.swirl, u = sm(t, x.t0 - 0.2, 46), cam = SC.cam("WATER", { push: lerp(1.0, 1.1, u), at: [620, 1150], dy: lerp(-155, 60, u) }), t0 = x.t0, k = 330, wy = 1150, grow = sm(t, sw, 48);
  const her = mamaBody("stand", { x: 540, y: wy + 66, k, t, leg: "whisk", foam: false, head: [540, wy + 66 - 6.1 * k], turn: ((t - sw) * 0.9 + 1) % 1, stir: 0, sway: 0.5 * Math.sin((t - t0) * 1.6), colours: { skin: TL.person(C.mama), blouse: TL.person(C.blouse), shawl: TL.person(C.shawl), shawlPat: TL.person(C.shawlPat), skirt: TL.person(C.skirt) } }), id = TL.uid("wl"), A = her.at, W = [A.star[0], wy + 6], Fo = [A.foot[0], wy - 14];
  const line = (() => { const p = []; for (let i = 0; i <= 14; i++) { const X = lerp(-200, 1280, i / 14); p.push(`${f1(X)} ${f1(wy + 3 * Math.sin(X * 0.02 + t * 2))}`); } return p; })(), clip = `<clipPath id="${id}"><path d="M-200 -900H1280L${line.slice().reverse().join("L")}Z"/></clipPath>`;
  const sr = LA.swirl({ x: W[0], y: W[1], u: (t - t0) * lerp(0.25, 0.85, grow), r: lerp(120, 250, grow), foam: lerp(0.12, 1, grow) }), rg = LA.rings({ x: Fo[0], y: Fo[1], u: (t * 0.6) % 1, r: 84 });
  // the wet cloth: a darker rim and drops that run off it
  const hem = A.hem, drops = [1, 3, 5, 7].map((i, j) => { const p = hem?.[Math.min(hem.length - 1, i)]; if (!p) return ""; const v = ((t - t0) * 0.9 + j * 0.27) % 1, y = p[1] + 10 + 360 * v * v; return y > wy ? "" : `<path d="M${f1(p[0])} ${f1(y - 16)}q9 14 0 20q-9 -6 0 -20Z" fill="${M.waterS}" stroke="${INK}" stroke-width="2.5"/>`; }).join("");
  // one of Nilo's sandals, afloat beside her
  const sx = 232 + 6 * Math.sin(t * 0.9), sy = 1400 + 7 * Math.sin(t * 1.5), sa = -24 + 4 * Math.sin(t * 1.1), sandal = LA.rings({ x: sx, y: sy + 8, u: (t * 0.35 + 0.4) % 1, r: 96, n: 2 }) + `<g transform="translate(${f1(sx)} ${f1(sy)}) scale(1 .8) rotate(${f1(sa - 52)})"><path d="M0 -128C38 -128 60 -96 58 -52C56 -16 42 8 44 46C46 92 32 126 0 126C-34 126 -46 92 -44 48C-42 8 -58 -14 -60 -52C-62 -98 -38 -128 0 -128Z" transform="translate(9 12)" fill="${C.sandal.d}" stroke="${INK}" stroke-width="7"/><path d="M0 -128C38 -128 60 -96 58 -52C56 -16 42 8 44 46C46 92 32 126 0 126C-34 126 -46 92 -44 48C-42 8 -58 -14 -60 -52C-62 -98 -38 -128 0 -128Z" fill="${C.sandal.f}" stroke="${INK}" stroke-width="6"/><path d="M0 -112C28 -112 46 -86 44 -50C42 -14 30 8 31 46C32 86 22 110 0 110C-24 110 -33 86 -31 48C-30 8 -44 -14 -46 -52C-47 -88 -28 -112 0 -112Z" fill="${M.sandalB}"/><path d="M-20 -78Q0 -96 20 -78Q26 -58 0 -54Q-26 -58 -20 -78ZM-16 70Q0 58 16 70Q18 92 0 96Q-18 92 -16 70Z" fill="${C.sandal.s}" opacity=".5"/><path d="M-66 -66Q0 -118 66 -66L62 -30Q0 -80 -62 -30Z" fill="${C.sandal.s}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-50 26Q0 -18 50 26L48 58Q0 16 -48 58Z" fill="${C.sandal.s}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-58 -52Q0 -98 58 -52M-46 40Q0 0 46 40" fill="none" stroke="${M.sandalB}" stroke-width="5" stroke-dasharray="3 11" stroke-linecap="round"/></g>`;
  return SC.stage("WATER", t, { cam, people: [P(`${clip}<g transform="${cam.g(1)}">${sr.under}<g clip-path="url(#${id})">${her.back}${her.front}</g>${drops}${rg}${sr.over}${sandal}</g>`)] });
};

// ---------------------------------------------------------------- 33 TABLE: every number right
// Luz's forearms lie ON the board (the stock pose keeps them behind its edge)
const luzArms = (cam) => ({ near: { grip: cam.pt([1000, 1250]), pose: "rest", layer: "over" }, far: { grip: cam.pt([1110, 1296]), pose: "rest", layer: "over" } });
// his arm at the frame's edge hangs down behind the board: no hand without an arm there
const niloLow = (cam) => ({ at: cam.pt([34, 1330]), elbow: cam.pt([30, 1150]), pose: "relax", layer: "front" });
const noNear = (cam, p) => { const id = TL.uid("nl"), a = cam.pt([112, 0]); return { ...p, hands: `<clipPath id="${id}"><rect x="${f1(a[0])}" y="-200" width="1400" height="2400"/></clipPath><g clip-path="url(#${id})">${p.hands}</g>` }; };
const cupAt = (i, o) => KI.cup({ kind: [3, 1, 0, 2][i], ...o });
S[33] = (t, x) => {
  const c = x.cues.count_kitchen, wk = x.cues.whisking, t0 = x.t0, cam = SC.cam("TABLE", { push: SC.drift(x.u, 1.0, 1.045), at: [540, 1000] });
  // uno left, dos left middle ... : hands 0 (screen left) and 1 (screen right) take turns; a cup comes from close to her, is set down on its number
  const own = [0, 0, 1, 1], set0 = SC.setOf("TABLE", t, { cam, set: { t0 } }), Q = set0.at.cups, hs = [0, 1].map((h) => { const mine = [0, 1, 2, 3].filter((i) => own[i] === h); return { mine }; });
  const nk = cam.pt([530, 744]), kk = cam.k(262), home = (i) => [nk[0] + (own[i] ? 0.55 : -0.55) * kk, nk[1] + 1.02 * kk], T1 = (i) => (own[i] === own[i - 1] ? Math.max(c[i] - 12 * F, c[i - 1] + 9 * F) : c[i] - 12 * F);
  const pos = (i) => { const u = i === 0 ? sm(t, c[0] - 11 * F, 11) : sm(t, T1(i), (c[i] - T1(i)) / F), a = home(i), b = [Q[i].x, Q[i].y], w = u; return [lerp(a[0], b[0], w), lerp(a[1], b[1], w) - 46 * Math.sin(Math.PI * clamp(w)) * 1]; }, down = c.map((q) => t >= q);
  let cupsS = "", moving = ""; [0, 1, 2, 3].forEach((i) => { const vis = i === 0 || t > T1(i) - F, [a, b] = pos(i), tap = pulse(t, c[i], 1, 1, 5), g = cupAt(i, { x: a, y: b + 3 * tap, k: cam.k(1) * (Q[i].k ? 1 : 1), t: t + (t > wk ? 0.02 * Math.sin(t * 60) : 0), steam: down[i] ? sm(t, c[i], 14) : 0.25 }); if (!vis) return; if (down[i]) cupsS += g; else moving += g; });
  const cupGrip = (i) => { const [a, b] = pos(i); return [a + (own[i] ? 44 : -40), b - 84]; }, handAt = (h) => { const m = hs[h].mine, i = m.find((q) => t < c[q] + 2 * F) ?? m[1], prev = m[0]; if (i === m[0]) return cupGrip(i); const back = sm(t, c[prev] + 2 * F, 7), from = cupGrip(prev), hm = [home(i)[0] + (own[i] ? 44 : -40), home(i)[1] - 84], tk = T1(i); return t < tk ? [lerp(from[0], hm[0], back), lerp(from[1], hm[1], back) - 40 * Math.sin(Math.PI * back)] : cupGrip(i); };
  const elb = (q, m) => [lerp(nk[0] + m * 0.98 * kk, q[0], 0.3), Math.min(nk[1] + 0.62 * kk + 0.3 * Math.max(0, q[1] - nk[1] - 0.7 * kk), nk[1] + 1.1 * kk)];      // always above the hand, under the shawl: the forearm never turns over
  const rest = sm(t, c[3] + 0.2, 14), gl = handAt(0), gr = handAt(1), talk = say(t, c, ["u", "o", "e", "a"], 0.24), nxt = c.findIndex((q) => t < q + 0.12), ti = nxt < 0 ? 3 : nxt, look = (q) => { const j = c.findIndex((w) => q < w + 0.1), e = j < 0 ? 3 : j; return q > c[3] + 0.35 ? cam.pt([540, 1250]) : [Q[e].x, Q[e].y - 40]; };
  const her = SC.put("tunda", "TABLE", cam, { t, lookAt: look, follow: 0.8, nod: 3 * pulse(t, c[ti], 2, 1, 6), head: { expr: "loving", mouth: talk }, st: { lean: 1.2 * Math.sin((t - t0) * 1.4), arm: { 0: { grip: gl, elbow: elb(gl, -1), hand: { pose: "rest", side: -1, ang: -52 } }, 1: { grip: gr, elbow: elb(gr, 1), hand: { pose: "rest", side: 1, ang: 52 } }, 2: { out: 0 } } } });
  const lg = (sd) => Math.sin(t * 11 + sd) * 0.5 + Math.sin(t * 7.3 + sd * 2) * 0.5, up = sm(t, wk - 0.32, 14), luzL = (q) => (q < c[3] + 0.1 ? [Q[Math.max(0, c.findIndex((w) => q < w + 0.18))].x, Q[0].y - 60] : q < wk - 0.1 ? cam.pt([556, 1530]) : cam.pt([530, 540]));
  const ab = SC.put("abuela", "TABLE", cam, { t, nod: 2 * lg(1), tilt: 2 * lg(1.4), head: { expr: "laugh" }, st: { laugh: 1 } }), ni = SC.put("nilo", "TABLE", cam, { t, nod: 2.4 * lg(3), tilt: 3 * lg(3.5), lookAt: [Q[0].x, Q[0].y - 40], head: { expr: "laugh" }, st: { up: 0.75 + 0.25 * lg(4), near: niloLow(cam) } }), lu = SC.put("luz", "TABLE", cam, { t, nod: 2 * lg(5) * (1 - up), tilt: 2.4 * lg(5.4) * (1 - up), lookAt: luzL, follow: 0.7, head: { expr: expr(t, "laugh", [c[3] + 0.12, "calm", 9], [wk - 0.1, "suspicion", 10]) }, st: { lookUp: up, ...luzArms(cam) } });
  return SC.stage("TABLE", t, { cam, built: { ...set0, cups: cupsS }, people: [ab, noNear(cam, ni), lu, P("", { under: "", hands: moving }), her] });
};

// ---------------------------------------------------------------- 34 TABLE: one hand too many
S[34] = (t, x) => {
  const h0 = x.cues.hand34, la = x.cues.laid, cam = SC.cam("TABLE", { push: SC.drift(x.u, 1.35, 1.42), at: [60, 1130] }), set0 = SC.setOf("TABLE", t, { cam }), Q = set0.at.cups, z = cam.k(1), saucer = [Q[0].x - 94 * z, Q[0].y + 4 * z], e = lin(t, h0, (la - h0) * 30), done = t >= la, tap = pulse(t, la, 1, 1, 6), lift = sm(t, la + 0.12, 12);
  const kk = cam.k(262), nk = cam.pt([530, 744]), out = t < h0 ? 0 : 0.16 + 0.84 * TL.lerp(sm(t, h0, (la - h0) * 30), e, 0.4), grip = [saucer[0] + 10 * lift * z, saucer[1] - 46 * z * (1 - sm(t, la - 8 * F, 8)) - 34 * z * lift];
  const shr = { k: 0.56 * kk, ang: 14 }, lay = HH.shrimp({ x: saucer[0], y: saucer[1], side: -1, t, w: undefined, feel: 0.75, ...shr }).svg;
  const g = (a, b) => [nk[0] + a * kk, nk[1] + b * 0.8 * kk];
  const her = SC.put("tunda", "TABLE", cam, { t, lookAt: cam.pt([300, 900]), follow: 0.5, tilt: 1.5 * Math.sin((t - x.t0) * 1.2), head: { expr: "loving" }, st: { lay: 1, arm: { 0: { grip: [Q[1].x - 42 * z, Q[1].y - 84 * z], hand: { pose: "rest", side: -1, ang: -52 }, elbow: g(-0.55, 1.62) }, 2: { from: g(0.3, 0.8), out: clamp(out), grip, hand: { shrimp: done ? undefined : shr } } } } });
  const see = h0 + 0.55, nl = SC.put("nilo", "TABLE", cam, { t, lookAt: (q) => (q < see ? cam.pt([420, 700]) : q < la ? [lerp(nk[0] - 0.9 * kk, saucer[0], clamp((q - h0) / (la - h0))), lerp(nk[1] + kk, saucer[1], clamp((q - h0) / (la - h0)))] : saucer), follow: 0.8, nod: 4 * tap, tilt: 2 * Math.sin(t * 8) * (1 - sm(t, see, 10)), head: { expr: expr(t, "laugh", [see - 0.1, "wonder", 9], [la, "laugh", 9]) }, st: { near: niloLow(cam), up: track(t, 0.8, [see, 0.66, 10], [la, 1, 7, 0.1]) } });
  const ab = SC.put("abuela", "TABLE", cam, { t, nod: 2 * Math.sin(t * 9), tilt: 2 * Math.sin(t * 6), head: { expr: "laugh" }, st: { laugh: 1 } }), lu = SC.put("luz", "TABLE", cam, { t, st: luzArms(cam), head: { expr: "suspicion" }, lookAt: (q) => (q < la - 0.3 ? cam.pt([530, 540]) : saucer), follow: 0.6 });
  return SC.stage("TABLE", t, { cam, built: set0, people: [ab, noNear(cam, nl), lu, P("", { under: "", hands: done ? lay : "" }), her] });
};

// ---------------------------------------------------------------- 35 WINDOW: their mother is still calling
S[35] = (t, x) => {
  const call = x.cues.call, t0 = x.t0, cam = SC.cam("WINDOW", { push: SC.drift(x.u, 1.0, 1.09), at: [762, 860] });
  const fig = (at) => { const k = at.k, wv = (o) => Math.sin(t * 7.2 + o), X = at.x + 6 * Math.sin((t - t0) * 1.1), y = at.y - Math.abs(Math.sin(t * 5)) * 2, hx = X, hy = y - 6.13 * k, g = (a, b) => [hx + a * k, hy + (0.78 + b) * k], st = { x: X, y, k, t, shawl: false, detail: 0, foam: false, head: [hx, hy], arms: [{ from: "farShoulder", elbow: g(-1.3, -0.5), to: g(-1.15 + 0.5 * wv(0), -1.95), hand: { pose: "open", side: -1, ang: 0 }, layer: "over" }, { from: "nearShoulder", elbow: g(1.3, -0.5), to: g(1.15 + 0.5 * wv(0.5), -1.95), hand: { pose: "open", side: 1 }, layer: "over" }] }, b = mamaBody("stand", st), h = mamaHead({ ...b.at.headAt, yaw: -6, expr: "call", talk: x.talk("L30", t), t, seed: 11, blink: 0 }); const [cx, cy] = [b.at.headAt.x, b.at.headAt.y - 0.42 * k]; return h.back + b.back + b.front + h.front + `<path d="M${f1(cx - 0.6 * k)} ${f1(cy + 0.22 * k)}Q${f1(cx - 0.66 * k)} ${f1(cy - 0.42 * k)} ${f1(cx - 0.12 * k)} ${f1(cy - 0.5 * k)}Q${f1(cx + 0.1 * k)} ${f1(cy - 0.84 * k)} ${f1(cx + 0.34 * k)} ${f1(cy - 0.46 * k)}Q${f1(cx + 0.7 * k)} ${f1(cy - 0.26 * k)} ${f1(cx + 0.58 * k)} ${f1(cy + 0.22 * k)}Q${f1(cx)} ${f1(cy - 0.12 * k)} ${f1(cx - 0.6 * k)} ${f1(cy + 0.22 * k)}Z" fill="${C.wrap.f}" stroke="${C.wrap.d}" stroke-width="1.4"/>` + b.hands; };
  const tn = sm(t, call + 0.16, 13), luz = SC.put("luz", "WINDOW", cam, { t, head: { yaw: lerp(56, 97, tn), expr: expr(t, "suspicion", [call + 0.1, "stunned", 9]) }, ...(t > call - 0.3 && t < call + 1.4 ? { blink: 0 } : {}), tilt: lerp(3, -2, tn), nod: lerp(7, -3, tn), lookAt: t < call + 0.05 ? cam.pt([700, 1500]) : cam.pt([762, 830]), follow: 0, dy: -10 * sm(t, call + 0.3, 14), st: { sh: 0.5 * sm(t, call + 0.3, 14) } });
  return SC.stage("WINDOW", t, { cam, set: { figure: fig }, people: [luz], over: (S0) => { const [a, b] = S0.set.at.saucer; return HH.shrimp({ x: a - 24, y: b + 6, k: 150, side: -1, t, ang: 6 }).svg; } });
};

// ---------------------------------------------------------------- 36 HANDS, then down to frame 0
S[36] = (t, x) => {
  const gd = x.cues.glide_down, end = x.t1, lt = x.cues.last_turn, t1 = x.t0, fr = (t - gd) * 30, IN = 10, OUT = 12;
  // the push goes INTO a flower of her skirt; while cloth fills the frame it becomes a flower of frame 0's skirt (one frame, no fade), and out again to the leg
  const MID = [440, 1170], dive = (z, p, zm) => { const c = [0, 1].map((i) => (MID[i] - p[i] * zm) / (1 - zm)); return (svg) => (z < 1.0005 ? svg : `<g transform="translate(${f1(c[0] * (1 - z))} ${f1(c[1] * (1 - z))}) scale(${Math.round(z * 1e4) / 1e4})">${svg}</g>`); }, UP = [622, 1388], ZU = 4.7, LO = [635, 300], ZL = 3.6;
  const upper = () => {
    const cam = SC.cam("HANDS", { push: SC.drift(clamp((t - t1) / (gd - t1)), 1.0, 1.035) }), near = lerp(0.35, 0.86, sm(t, t1 + 0.1, 40)), him = cam.pt([190, 720]), up = cam.pt([330, 200]);
    const grp = SC.feedGroup(cam, { t, near, floor: "boards", stroke: 0.5 - 0.5 * Math.cos((t - t1) * 2.6), nilo: { lookAt: (q) => (q < t1 + 0.32 ? cam.pt([520, 740]) : cam.pt([215, 440])), head: { expr: expr(t, "trust", [t1 + 0.3, "wonder", 10]) } }, tunda: { lookAt: (q) => track(q, him, [t1 + 0.4, up, 9], [t1 + 1.2, him, 10]), head: { expr: expr(t, "loving", [t1 + 0.35, "wonder", 10]), talk: x.talk("L31", t) } } });
    return dive(ZU ** (clamp((fr + 0.8) / IN) ** 2.2), UP, ZU)(SC.stage("HANDS", t, { cam, people: [grp] }));
  };
  const lower = () => {                                                            // = shot 1's picture on the kitchen's boards; its clock runs into frame 0
    const tl = t - end, cam = SC.cam("FLOOR"), T = LG.turnAt((t - lt) * 30), stir = T.stir * (1 - sm(t, end - 22 * F, 10));
    return SC.stage("FLOOR", tl, { cam, people: [SC.leg(cam, { t: tl, turn: T.turn, ...(stir > 0.001 ? { stir } : {}) })] });
  };
  return fr < IN ? upper() : fr < IN + OUT ? dive(ZL ** ((1 - (fr - IN) / OUT) ** 2.4), LO, ZL)(lower()) : lower();
};

export const draw = (shot, t, x) => S[shot](t, x);

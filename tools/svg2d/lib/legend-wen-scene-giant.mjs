// The Wendigo: SCENES outside: the lake (8), the giant (24-27) and the morning snow (28). Composer SC (Opus 5.6), 22 Dec 2026.
// ============================== USAGE ==============================
//   import { SHOTS, shot } from "./legend-wen-scene-giant.mjs";   shot(n, t, x) -> the whole frame body; t = board s, x = kitAt(t) of CLIP/board.mjs (cues, talk, word, framing, f0, f1). The board sets the mood and adds defs, grade, vignette, grain.
//   One function per framing: STATE (pure in t, beats from x.cues / x.word) -> picture. Parts and contacts as in CLIP/proof/combine.mjs.
//   goldSteam({ from, via: [[x, y] ..], w, t, g 0..1 how far it has rolled, tail 0..1, a, n, seed })   the steam of key-I6: broad soft ribbons without ink, gold at the pot, pale and thin at the end.
//   potGlow(x, y, r, a)   the warm air round the open pot (behind the people).   snowShed({ t, t0, from: [[x, y] ..], n, seed, r, floor })   snow that slides off him.
// ===================================================================
import * as WL from "./legend-wen-look.mjs";
import * as WX from "./legend-wen-props.mjs";
import * as WO from "./legend-wen-outside.mjs";
import * as B from "./folklore/cast/wendigo.mjs";
import { dadHead, blinkAt as dadBlink } from "./folklore/cast/wen-dad-head.mjs";
import { kidHand, kid } from "./folklore/cast/wen-kids.mjs";
import { blinkAt } from "./folklore/cast/wen-kids-heads.mjs";
const { M, E, mix, lerp, clamp, hash, smoothPath } = WL, TAU = Math.PI * 2, r1 = (v) => Math.round(v * 10) / 10;
export const SHOTS = [8, 24, 25, 26, 27, 28];

// ---------------------------------------------------------------- time
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, ss = (t, a, b) => ease((t - a) / (b - a)), rng = (t, a, b) => clamp((t - a) / (b - a));
const keys = (t, K) => { let v = K[0][1]; for (let i = 1; i < K.length; i++) { const [a, p] = K[i - 1], [b, q] = K[i]; if (t >= b) v = q; else if (t > a) return lerp(p, q, ease((t - a) / (b - a))); } return v; };   // [[t, value] ..]
const ring = (t, t0, amp, hz = 1.6, damp = 3.2) => t <= t0 ? 0 : amp * Math.exp(-damp * (t - t0)) * Math.sin(TAU * hz * (t - t0));   // the settle after an arrival
const drift = (t, s, a = 1) => a * (0.6 * Math.sin(t * 0.83 + s) + 0.4 * Math.sin(t * 1.37 + s * 2.1));
const cam = (svg, z, px, py, dx = 0, dy = 0) => `<g transform="translate(${r1(px * (1 - z) + dx)},${r1(py * (1 - z) + dy)}) scale(${z.toFixed(5)})">${svg}</g>`;

// ---------------------------------------------------------------- people
function dad(pose, st, h = {}) {
  const b = B.dadBody(pose, st), g = st.g ?? (/^giant/.test(pose) ? 3 : 0), o = { expr: "smile", t: st.t ?? 0, seed: 1, light: st.light ?? 1, g, ...b.at.headAt, ...h }, q = dadHead({ ...o, x: o.x + (h.dx ?? 0), y: o.y + (h.dy ?? 0), k: o.k * (h.kk ?? 1), yaw: o.yaw + (h.dyaw ?? 0), roll: o.roll + (h.droll ?? 0), pitch: o.pitch + (h.dpitch ?? 0) });
  return { b, h: q, body: b.back + b.front, head: q.back + q.front, main: q.back + b.back + b.front + q.front, under: b.under ?? "", over: b.hands };
}
// she sits IN the upright hand: finger behind her, she (without feet), the curled fingers again over her skirt, the thumb
function inCup(d, girl, y1) {
  const E0 = d.b.at.far.palmEdge, c = [0, 1].map((i) => E0.reduce((a, p) => a + p[i] / E0.length, 0)), id = WL.uid("cu"), P = E0.map(([x, y]) => { const l = Math.hypot(x - c[0], y - c[1]) || 1; return [x + (x - c[0]) / l * 8, y + (y - c[1]) / l * 8]; });
  return `<clipPath id="${id}"><path d="${B.path(P)}"/></clipPath><clipPath id="${id}g"><rect x="-600" y="-600" width="2400" height="${r1(y1 + 600)}"/></clipPath><g id="${id}u">${d.under}</g><g clip-path="url(#${id}g)">${girl}</g><g clip-path="url(#${id})" opacity=".999"><use href="#${id}u"/></g>${d.over}`;
}
// the pot is the only warm lamp out here: what stands next to it is drawn in a bit of candle light
const warm = (u, f) => { WL.mood("moon", "candle", clamp(u)); const r = f(); WL.mood("moon"); return r; };
const potOnly = (o, lid) => (b) => WX.pot({ ...b.at.pot, blanket: true, ...o }).svg + (lid ? WX.potLid({ k: b.at.pot.k, ...lid(b) }).svg : "");
const potIn = (o) => (b) => WX.pot({ ...b.at.pot, blanket: true, ...o }).svg + (b.at.lid ? WX.potLid({ ...b.at.lid }).svg : "");

// ---------------------------------------------------------------- steam, light, snow
function spline(P, m) { const out = []; for (let i = 0; i <= m; i++) { const v = i / m * (P.length - 1), j = Math.min(P.length - 2, Math.floor(v)), u = v - j, a = P[Math.max(0, j - 1)], b = P[j], c = P[j + 1], d = P[Math.min(P.length - 1, j + 2)], f = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3); out.push([f(0), f(1)]); } return out; }
export function goldSteam({ from, via, w = 60, t = 0, g = 1, tail = 0, a = 1, n = 2, seed = 1, wave = 1 }) {
  if (a < 0.02 || g - tail < 0.03) return "";
  const m = 26, C = spline([from, ...via], 60), at = (v) => { const q = clamp(v) * 60, i = Math.min(59, Math.floor(q)); return [lerp(C[i][0], C[i + 1][0], q - i), lerp(C[i][1], C[i + 1][1], q - i)]; };
  let s = ""; a *= clamp((g - tail) * 2.6);
  for (let r = 0; r < n; r++) {
    const ph = seed * 1.9 + r * 2.6, top = lerp(1, 0.72, r / Math.max(1, n - 1)) * g, L = [], R = [], I = [], J = [];
    for (let i = 0; i <= m; i++) {
      const q = i / m, v = lerp(tail, top, q), p = at(v), p2 = at(v + 0.01), p0 = at(v - 0.01), dx = p2[0] - p0[0], dy = p2[1] - p0[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      const A = w * wave * (0.1 + 1.25 * v ** 0.8) * Math.min(1, v * 7), off = A * Math.sin(v * 10.5 - t * 2.3 + ph) + (r - (n - 1) / 2) * w * 1.15 * v;
      const h = w * (0.4 + 0.42 * v ** 0.7) * (0.8 + 0.2 * Math.sin(v * 7 - t * 1.9 + ph * 1.7)) * Math.sqrt(clamp((1 - q) * 4)) * (tail > 0 ? Math.sqrt(clamp(q * 5 + 0.02)) : 1), c = [p[0] + nx * off, p[1] + ny * off];
      L.push([c[0] + nx * h, c[1] + ny * h]); R.push([c[0] - nx * h, c[1] - ny * h]); I.push([c[0] + nx * h * 0.72, c[1] + ny * h * 0.72]); J.push([c[0] + nx * h * 0.05, c[1] + ny * h * 0.05]);
    }
    const id = WL.uid("st"), e = at(top), b = at(tail), far = mix(M.steamL, M.snow, 0.55);
    s += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r1(b[0])}" y1="${r1(b[1])}" x2="${r1(e[0])}" y2="${r1(e[1])}"><stop offset="0" stop-color="${M.steamL}" stop-opacity="0"/><stop offset=".1" stop-color="${M.steamL}" stop-opacity=".72"/><stop offset=".35" stop-color="${mix(M.steam, M.steamL, 0.55)}" stop-opacity=".56"/><stop offset=".68" stop-color="${mix(M.steamL, far, 0.6)}" stop-opacity=".4"/><stop offset="1" stop-color="${far}" stop-opacity=".06"/></linearGradient>`
      + `<path d="${smoothPath(L.concat(R.reverse()), true, 0.5)}" fill="url(#${id})" opacity="${r1(a * 100) / 100}"/><path d="${smoothPath(I.concat(J.reverse()), true, 0.5)}" fill="url(#${id})" opacity="${(a * 0.6).toFixed(2)}"/>`;
  }
  return s;
}
export function potGlow(x, y, r, a = 1) { if (a < 0.02) return ""; const id = WL.uid("pg"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${M.steam}" stop-opacity=".62"/><stop offset=".4" stop-color="${M.steam}" stop-opacity=".25"/><stop offset="1" stop-color="${M.steam}" stop-opacity="0"/></radialGradient><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="url(#${id})" opacity="${a.toFixed(2)}"/>`; }
export function snowShed({ t, t0, from, n = 16, seed = 1, r = 9, floor = 2000, len = 0.7 }) {
  let d = "", d2 = ""; for (let i = 0; i < n; i++) { const q = t - t0 - len * hash(seed + i * 3.1); if (q <= 0) continue; const f = from[i % from.length], x = f[0] + 60 * (hash(seed + i * 5.7) - 0.5) + q * 26 * (hash(seed + i) - 0.5), y = f[1] + 20 * (hash(seed + i * 2.3) - 0.5) + 60 * q + 430 * q * q, z = r * (0.45 + 0.9 * hash(seed + i * 7.9)); if (y > floor) continue; const p = [0, 1, 2, 3, 4, 5].map((j) => [x + Math.cos(j / 6 * TAU + i) * z * (0.85 + 0.3 * hash(i + j)), y + Math.sin(j / 6 * TAU + i) * z * (0.8 + 0.3 * hash(i * 2 + j))]); d += smoothPath(p, true, 0.5); d2 += smoothPath(p.map(([a, b]) => [lerp(x, a, 0.6) - z * 0.15, lerp(y, b, 0.6) - z * 0.2]), true, 0.5); }
  return d ? `<path d="${d}" fill="${M.snowD}"/><path d="${d2}" fill="${M.snowL}"/>` : "";
}

// ================================================================ 8: the lake
function s8(t, x) {
  const st = x.cues.steps, n0 = 4;   // footfall i lands on print n0 + i: the row ends under his feet
  const f = t < st[0] ? rng(t, st[0] - 0.6, st[0]) - 1 : st.reduce((v, a, i) => { const b = st[i + 1] ?? a + 0.6; return t >= a ? i + (t < b ? (t - a) / (b - a) : 1) : v; }, 0);   // steps done
  const all = WO.lake({ t, front: false, prints: { n: 12, night: 1 } }).at.prints, on = Math.max(0, Math.floor(f + 1e-6) + 1), L = WO.lake({ t, lights: [1, 1], prints: { n: n0 + on, night: 1 } });
  const P = (i) => all[clamp(Math.round(i), 0, all.length - 1)], mid = (i) => { const a = P(i), b = P(i + 1); return [(a.x + b.x) / 2, (a.y + b.y) / 2]; }, i = n0 - 1 + Math.floor(f), u = f - Math.floor(f), v = lerp(u, ease(u), 0.55), a = mid(i), b = mid(i + 1), q = [lerp(a[0], b[0], v), lerp(a[1], b[1], v)];
  const h = 58 + (q[1] - 800) * 0.36, z = 1.02 + 0.05 * ease(x.u);
  const man = B.walkFar({ x: q[0], y: q[1] + 3, h, phase: f + 0.5 });
  const wind = WO.powder(t * 0.8, 0.8, { seed: 9, n: 46 });
  return cam(L.back + man + L.front + wind, z, 520, 930, 0, 0);
}

// ================================================================ 24: he lifts her
function s24(t, x) {
  const [a, b] = x.cues.lift, mo = x.cues.mouthOpen, up = (q) => rng(q, a - 0.1, b), sw = (q) => ring(q, b - 0.25, 0.8, 0.75, 1.6) - 0.5 * Math.sin(Math.PI * rng(q, a, b));
  const N = WO.giantNight(t), y0 = up(t), lead = ss(t, a + 0.1, b - 0.2);
  const open = 0.9 * ss(t, mo - 0.02, mo + 0.55) + ring(t, mo + 0.5, 0.05, 1.4, 4), look = [lerp(-0.75, -0.85, lead), lerp(1, 0.25, ss(t, a + 0.05, b - 0.3))];
  const st = { x: 700, y: 1590, k: 434, light: -1, t, lift: y0, lean: 1.2 * Math.sin(Math.PI * rng(t, a, b + 0.3)), snow: 1, near: { top: true, pose: "rest", grip: [N.at.roof.x, N.at.roof.y], ang: 166 } };
  const d = dad("giant", st, { kk: 1.2, dx: -44 + drift(t, 1, 3), dy: -30 + drift(t, 4, 3), dpitch: lerp(12, 0, lead), droll: lerp(-5, 0, ss(t, a + 0.15, b)) + ring(t, b, 0.8, 0.8, 2), expr: { from: "smile", to: "mouthOpen", u: ss(t, mo - 0.02, mo + 0.45) }, open, look, blink: dadBlink(t, 3), glow: 0.55 * ss(t, a + 0.9, b) });
  const r = d.b.at.ring, past = (q) => ({ x: r[0], y: r[1] + (up(t) - up(q)) * 360, roll: 0 });
  const pw = 0.55, j = warm(pw, () => kid("josie", "held", { x: r[0], y: r[1], k: 66, sleeve: 0.8, t, sway: sw(t), lean: 3 * sw(t - 0.12), light: 1 }, { expr: "brave", look: [0.8, lerp(-0.9, -0.35, y0)], pitch: lerp(-16, -4, y0), blink: blinkAt(t, 5), past }, potOnly({ in: "fat", tilt: 0.4 }, (b) => ({ x: b.at.pot.x + 4, y: b.at.pot.y - 1.16 * 66, ang: -24 })))), P = WX.pot({ ...j.b.at.pot, blanket: true }).at.mouth;
  const wisp = goldSteam({ from: [P.x, P.y], via: [[P.x + 34, P.y - 70], [P.x + 20, P.y - 150], [P.x + 95, P.y - 215]], w: 17, t, n: 2, a: 0.75, seed: 3 });
  const q = kid("brother", "doorTiny", { x: N.at.door.x, y: N.at.door.y, k: N.at.door.k, t, lean: 2 * Math.sin(t * 2.1) }, { expr: "shock", look: [-0.5, -1], blink: blinkAt(t, 9) });
  const shed = snowShed({ t, t0: a + 0.15, from: [[905, 385], [960, 440], [430, 900], [520, 905], [350, 1320]], n: 26, seed: 4, r: 11 }) + snowShed({ t, t0: mo, from: [[560, 540], [640, 470]], n: 8, seed: 8, r: 7 });
  const z = lerp(1.06, 1.015, ss(t, x.t0, x.t0 + 2.4));
  return cam(N.back + potGlow(P.x, P.y, 280, 0.9) + d.main + shed + N.mid + inCup(d, j.svg, r[1] + 2.35 * 66) + wisp + q.svg + N.front, z, 420, lerp(1500, 1300, x.u)) + WO.powder(t, 0.5, { seed: 3, n: 40 });
}

// ================================================================ 25, 26: hand and face. Z(z, p) = the same staging from nearer: sizes and points grow about p
const HAND = { face: [775, 880], k: 1180, g: [300, 1500], jk: 210 };
function handShot(t, x, { z = 1, c = [540, 1000], face = {}, body = {}, josie = {}, jh = {}, lidOn = 0, steam = () => "", glow = 0, pr = {}, lid = null, wu = 0.6, hand = {}, F = HAND, pan = 0 }) {
  const Q = ([a, b]) => [c[0] + (a - c[0]) * z, c[1] + (b - c[1]) * z], k = F.k * z, f = Q(F.face), g = Q([F.g[0] + drift(t, 2, 4), F.g[1] + drift(t, 5, 5)]), jk = F.jk * z;
  const d = dad("giantBust", { x: f[0] + 0.40 * k, y: f[1] + 0.24 * k, k, light: -1, t, far: { ring: true, cup: true, grip: g, r: 0.37 * jk, scale: 0.64 * jk / 210 / (k / 1180), ...hand }, ...body }, { x: f[0] + drift(t, 1, 6), y: f[1] + drift(t, 4, 6), glow, detail: 1, ...face });
  const j = warm(wu, () => kid("josie", "held", { x: g[0], y: g[1], k: jk, sleeve: 0.8, t, light: 1, sway: 0.4 * Math.sin(t * 1.7), ...josie, near: typeof josie.near === "function" ? josie.near(g, jk) : josie.near }, { blink: blinkAt(t, 5), ...jh }, potOnly({ in: "fat", ...pr }, lid && ((b) => lid(b, jk))))), P = WX.pot({ ...j.b.at.pot, in: "fat" }).at;
  const S = steam([P.mouth.x, P.mouth.y], d.h.at, P, z);
  return { d, j, P, svg: WO.handNight({ t, pan }).back + d.main + potGlow(P.mouth.x, P.mouth.y, 430 * z, Math.min(1, glow * 1.1)) + inCup(d, (S.behind ?? "") + j.svg, g[1] + 2.12 * jk) + (S.front ?? (typeof S === "string" ? S : "")) };
}
function s25(t, x) {
  const L = "L25", lo = x.cues.lidOff, dadW = x.word(L, 4), now = x.word(L, 5), B2 = x.framing === "B";
  const lid = ss(t, lo - 0.12, lo + 0.3), hit = ss(t, lo + 0.25, lo + 0.75), up = 0.06 * ss(t, now - 0.1, now + 0.25);
  const out = ss(t, lo - 0.14, lo + 0.52), gone = ss(t, lo + 0.6, lo + 1.14); let gq = [0, 0];
  const hold = (g, k) => { gq = g; const p = [lerp(0.2, -1.02, out), lerp(-0.96, -0.72, out) - 0.42 * Math.sin(Math.PI * out) + 1.0 * gone]; return [g[0] + p[0] * k, g[1] + p[1] * k]; };
  const g = rng(t, lo + 0.02, lo + 0.85), roll = 1 - (1 - g) ** 1.7;
  const R = handShot(t, x, {
    z: B2 ? 1.35 : 1, c: B2 ? [500, 1150] : [540, 1000], wu: lerp(0.3, 0.75, hit),
    face: { expr: { from: "mouthOpen", to: "waiting", u: 0.55 * ss(t, x.t0 + 0.3, x.t0 + 1.1) }, open: keys(t, [[x.t0, 0.7], [x.t0 + 0.55, 0.1], [lo + 0.3, 0.1], [lo + 0.8, 0.62]]), look: [-0.8, keys(t, [[lo, 0.45], [lo + 0.3, 0.75]])], blink: Math.max(ss(t, dadW, dadW + 0.16) * (1 - ss(t, dadW + 0.26, dadW + 0.5)), 0.28 * hit), pitch: 8 + 3 * ss(t, dadW, dadW + 0.6), roll: -18 - 2 * ss(t, dadW + 0.1, dadW + 0.7) + ring(t, lo + 0.45, 0.8, 0.9, 2) },
    glow: 0.18 + 0.72 * hit, josie: { near: B2 ? (g, k) => ({ grip: hold(g, k), pose: "onLid", top: true, ang: lerp(20, 128, out) - 26 * gone }) : undefined, lean: 4 * ss(t, now - 0.1, now + 0.25) + 2 * drift(t, 3) }, jh: { expr: { from: "tender", to: "brave", u: ss(t, now - 0.3, now) }, look: [0.8, -0.7], talk: x.talk(L, t), dyaw: 0, pitch: -8 - 4 * ss(t, now - 0.1, now + 0.2) },
    lid: (b, k) => out > 0 && B2 ? { x: hold(gq, k)[0], y: hold(gq, k)[1], ang: -62 * out } : { x: b.at.lid.x, y: b.at.lid.y },
    steam: ([px, py], h, P, z) => { const m = h.mouth, e = h.eyeL, out = [-0.27 * 1180 * z, 0]; return lid < 0.02 ? "" : {
      behind: goldSteam({ from: [px, py + 8 * z], via: [[px + 40 * z, py - 170 * z], [px + 95 * z, py - 330 * z], [px + 50 * z, py - 520 * z], [px + 120 * z, py - 760 * z]], w: 40 * z, t, g: roll * 0.95, a: 0.7, n: 1, seed: 5 }),
      front: goldSteam({ from: [px, py + 8 * z], via: [[px + 70 * z, py - 110 * z], [lerp(px, m[0], 0.55), py - 190 * z], [m[0] - 130 * z, m[1] - 230 * z], [m[0] + 10 * z, m[1] - 300 * z], [m[0] + 70 * z, m[1] - 400 * z]], w: 58 * z, t, g: roll, a: 1, n: 2, seed: 2 }) + goldSteam({ from: [px, py + 8 * z], via: [[px + 130 * z, py - 50 * z], [m[0] - 160 * z, m[1] - 40 * z], [m[0] - 20 * z, m[1] - 10 * z]], w: 40 * z, t, g: roll, a: 0.85, n: 1, seed: 9 }) }; },
  });
  return cam(R.svg, 1 + 0.04 * ease((t - x.f0) / (x.f1 - x.f0)), 520, 1000);
}
function s26(t, x) {
  const c = x.cues, u = ease((t - x.f0) / (x.f1 - x.f0));
  if (x.framing === "A") {
    const L = "L26", tn = ss(t, x.t0 + 0.1, x.t0 + 0.74), lead = ss(t, x.t0 + 0.02, x.t0 + 0.3), melt = x.word(L, "not") ?? 83.8, warm = ss(t, melt - 0.1, melt + 0.35), back = ss(t, melt - 0.15, melt + 0.35);
    const F = { face: [650, 1010], k: 1080, g: [140, 1600], jk: 300 };
    const R = handShot(t, x, { F, body: { noBrace: true }, face: { expr: { from: "waiting", to: { name: "turnAway" }, u: tn * 0.7 * (1 - 0.65 * back) }, yaw: -34 + 82 * tn - 10 * back + ring(t, x.t0 + 0.62, 2, 1.1, 3), pitch: 8 + 5 * tn - 4 * back, roll: -18 + 24 * tn - 3 * back, look: [lerp(-0.8, 0.75, lead) - 1.35 * back, 0.55 - 0.1 * back], talk: x.talk(L, t), blink: Math.max(0.35 * tn * (1 - back), ss(t, melt - 0.42, melt - 0.24) * (1 - ss(t, melt - 0.1, melt + 0.12))), warm },
      glow: lerp(0.9, 0.55, tn), josie: {}, jh: { expr: "brave", look: [0.8, -0.8], pitch: -14, tear: 0.3 * u },
      steam: ([px, py], h) => goldSteam({ from: [px + 60, py + 14], via: [[px + 130, py - 110], [px + 190, py - 230], [px + 170, py - 400], [px + 260, py - 610]], w: 50, t, a: 0.8, n: 2, seed: 2 }) });
    return cam(R.svg, 1 + 0.04 * u, 620, 960);
  }
  if (x.framing === "B") {
    const L = "L27", ms = c.mouthSelf, y0 = x.word(L, 0), are = x.word(L, 2), op = ss(t, ms, ms + 0.38);
    const F = { face: [880, 900], k: 960, g: [262, 1650], jk: 420 };
    const R = handShot(t, x, { F, face: { expr: { from: "human", to: "childOpen", u: op }, open: 0.75 * op + ring(t, ms + 0.35, 0.05, 1.5, 4), yaw: -34 + 10 * (1 - ss(t, x.f0 - 0.1, x.f0 + 0.6)), roll: -14 - 4 * op, pitch: 10 - 10 * op, look: [-0.8, 0.5], blink: dadBlink(t, 6), warm: 1 - 0.4 * op }, glow: 0.7,
      josie: { lean: 3 * ss(t, y0 - 0.12, y0 + 0.1) + 2 * ss(t, are - 0.1, are + 0.1) - 2 * ss(t, are + 0.2, are + 0.5) }, jh: { expr: "brave", look: [0.75, -0.45], talk: x.talk(L, t), tear: clamp(0.25 + 0.6 * rng(t, x.f0, x.f1)), pitch: -4 + 5 * ss(t, are - 0.08, are + 0.08) * (1 - ss(t, are + 0.12, are + 0.36)) },
      steam: ([px, py]) => goldSteam({ from: [px + 130, py + 16], via: [[px + 200, py - 110], [px + 320, py - 210], [px + 300, py - 380], [px + 390, py - 560]], w: 58, t, a: 0.7, n: 2, seed: 4 }) });
    return cam(R.svg, 1 + 0.035 * u, 420, 940);
  }
  const [p0, p1] = c.pour, tip = ss(t, p0 - 0.05, p0 + 0.96), F = { face: [735, 1040], k: 1180, g: [262, 1110], jk: 230 };
  let st = [0, 0];
  const R = handShot(t, x, { F, face: { expr: "childOpen", open: 0.85 + 0.05 * Math.sin(t * 5), yaw: -34, roll: -20, pitch: -8, look: [-0.8, 0.5], warm: 0.6, blink: 1 }, glow: 0.85, josie: { pour: 0.98 * tip, lean: 3 * tip }, jh: { expr: "brave", look: [0.9, lerp(0.3, 0.9, tip)], tear: 0.8, pitch: 2 + 12 * tip },
    steam: ([px, py], h, P) => { st = [P.lip.x, P.lip.y]; const m = h.mouth, pour = rng(t, p0 + 0.45, p1 + 0.3); return { front: WX.pourStream({ from: st, to: [m[0], m[1] + 26], u: pour, w: 34, t, steam: 0 }).svg + goldSteam({ from: [m[0] + 60, m[1] + 30], via: [[m[0] + 130, m[1] - 90], [m[0] + 90, m[1] - 230], [m[0] + 210, m[1] - 330], [m[0] + 190, m[1] - 520]], w: 40, t, g: 1 - (1 - rng(t, p0 + 0.4, p0 + 0.9)) ** 2, a: 0.7 * rng(t, p0 + 0.4, p0 + 0.7), n: 2, seed: 7 }) + goldSteam({ from: [px + 20, py + 10], via: [[px + 90, py - 110], [px + 60, py - 250], [px + 150, py - 400]], w: 40, t, a: 0.8 * (1 - 0.5 * tip), n: 2, seed: 4 }) }; } });
  return cam(R.svg, 1.02 + 0.04 * u, 560, 1080);
}

// ================================================================ 27: the ice in him breaks
const LAUNCH = 0.15;
const avaU = (t, x) => { const [a] = x.cues.avalanche, w = x.f0 !== null && x.framing === "B" ? x.f0 : x.t0 + 1.4; return keysLin(t, [[a, 0], [w - LAUNCH, 0.37], [w, 0.4], [w + 0.12, 0.47], [w + 1.7, 1]]); };
const keysLin = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };
function s27(t, x) {
  const c = x.cues, u = (t - x.f0) / (x.f1 - x.f0), av = avaU(t, x);
  if (x.framing === "A") {
    const S = WO.snowField({ t }), cr = ss(t, c.crack - 0.03, c.crack + 0.55), sink = rng(t, c.crack + 0.2, 88.85), k = 434;
    const d = dad("giantSink", { x: 700, y: 1590, k, light: -1, t, u: sink, crack: cr, snow: 1 - 0.6 * ss(t, c.avalanche[0], c.avalanche[0] + 0.5), ring: 1 - 0.8 * ss(t, 88.75, 88.95) }, { kk: 1.2, dx: -30, dy: -24, expr: { from: "childOpen", to: "loving", u: ss(t, c.crack, c.crack + 0.4) }, open: 0.6 * (1 - ss(t, c.crack, c.crack + 0.35)), look: [-0.6, 0.9], warm: 1, blink: 0.25 });
    const r = d.b.at.ring, j = kid("josie", "held", { x: r[0], y: r[1], k: 66, sleeve: 0.8, t, sway: Math.sin(t * 4) * 0.5 * (1 - sink) }, { expr: "afraid", look: [0.8, -0.8], blink: blinkAt(t, 5) }, potIn({ clean: true }));
    const H = d.b.at.heart, fl = 0.35 + 0.65 * cr, id = WL.uid("cr"), light = `<radialGradient id="${id}"><stop offset="0" stop-color="${E.iceHeartL}" stop-opacity=".85"/><stop offset=".35" stop-color="${E.iceHeartL}" stop-opacity=".3"/><stop offset="1" stop-color="${E.iceHeartL}" stop-opacity="0"/></radialGradient><circle cx="${r1(H[0])}" cy="${r1(H[1])}" r="${r1(420 * fl)}" fill="url(#${id})" opacity="${(cr * (0.85 + 0.15 * Math.sin(t * 23))).toFixed(2)}"/>`;
    const shed = snowShed({ t, t0: c.crack + 0.12, from: [[470, 330], [560, 270], [900, 380], [960, 450], [460, 900], [380, 940]], n: 44, seed: 6, r: 20, len: 0.8 });
    return cam(S.back + d.main + light + d.under + j.svg + d.over + shed + S.front, 1 + 0.04 * ease(u), 560, 900, drift(t * 14, 1, 5 * cr), drift(t * 17, 3, 4 * cr)) + WO.avalanche({ u: av, t });
  }
  // B: near snow with the lump on it, over the white that sinks; behind, in the falling powder, a small dark shape on its knees
  const S = WO.snowField({ t, hor: 640, second: false }), f = S.at.hollow, veil = 1 - ss(t, x.f0 + 0.5, x.f1);
  const d = dad("hug", { x: 668, y: 1395, k: 78, g: 0, t, u: 0, light: -1 }, { expr: "dazed", look: [0, 1], pitch: 26, roll: 18 }), id = WL.uid("fg");
  const rk = ring(t, 89.55, 1, 1.35, 2.6), I0 = WX.iceHeart({ x: 470, y: 1630, k: 31, t, light: -1, rock: rk, steam: 0.75 });
  // and it still beats (2 Jan 2027: nobody may think that it is over)
  const bt = c.beats.reduce((v, a) => Math.max(v, t < a ? 0 : Math.exp(-(t - a) * 5) * Math.min(1, (t - a) / 0.05)), 0), sc = 1 + 0.12 * bt, hid = WL.uid("hb"), I = { svg: `<g transform="translate(${r1(470 - 470 * sc)} ${r1(1640 - 1640 * sc)}) scale(${sc.toFixed(4)})">${I0.svg}</g><radialGradient id="${hid}"><stop offset="0" stop-color="${E.iceHeartL}" stop-opacity=".95"/><stop offset=".35" stop-color="${E.iceHeartL}" stop-opacity=".6"/><stop offset="1" stop-color="${E.iceHeartL}" stop-opacity="0"/></radialGradient><circle cx="470" cy="1540" r="${r1(230 + 260 * bt)}" fill="url(#${hid})" opacity="${(0.95 * bt).toFixed(2)}"/>` };
  const fg = WO.drift([[-40, 1560], [140, 1585], [330, 1612], [520, 1622], [700, 1600], [880, 1560], [1120, 1540]], 1990, 5, -1, { k: 0.9 }) + `<ellipse cx="476" cy="1640" rx="196" ry="30" fill="${M.printD}" opacity=".75"/>` ;
  return cam(S.back + d.main + S.front + WO.avalanche({ u: av, t }) + fg + I.svg, 1 + 0.045 * ease(u), 480, 1500) + WO.powder(t, 0.45 + 0.55 * veil, { seed: 5, n: 90, v: 1.1 });
}

// ================================================================ 28: morning
function s28(t, x) {
  const c = x.cues, u = ease((t - x.f0) / (x.f1 - x.f0)), L = "L29";
  if (x.framing === "A") {
    const S = WO.snowField({ t }), f = S.at.hollow, hu = rng(t, c.hug - 0.45, c.hug + 0.4), sq = ring(t, c.hug + 0.35, 1, 0.9, 2.4), nm = x.word(L, 0);
    const d = dad("hug", { x: f.x - 96, y: f.y + 60, k: 236, light: 1, t, u: hu, lean: 1.5 * sq + 0.7 * Math.sin(t * 1.5 - 0.3) }, { expr: { from: "dazed", to: "human", u: ss(t, nm - 0.3, nm + 0.2) }, look: [keys(t, [[nm - 0.5, -0.5], [nm - 0.2, 0.7]]), keys(t, [[nm - 0.5, 0.2], [nm - 0.2, -0.1]])], talk: x.talk(L, t), blink: dadBlink(t, 2) });
    const n = d.b.at.neck, j = kid("josie", "hugged", { x: f.x + 214 + 5 * sq, y: f.y + 78, k: 187, sleeve: 0.8, cold: 1, t, flip: true, lean: 1.2 * Math.sin(t * 1.6), near: { grip: [n[0] - 60, n[1] + 84] }, far: { hide: true } }, { expr: "relieved", blink: blinkAt(t, 5) });
    return cam(S.back + d.body + d.under + j.svg + d.head + d.over + S.front, 1.02 + 0.045 * u, 540, 1000) + WO.powder(t, 0.35, { seed: 12, n: 40, v: 0.6 });
  }
  // 28B: he holds her, eyes shut, and only we see her hand on his shoulder: it turns his grey, and the fingers grow down his arm (2 Jan 2027: the danger is louder than the happy end; the wick is out)
  const [g0, g1] = c.turns, S = WO.snowField({ t, hor: 760, second: false }), P = { x: 170, y: 2262, k: 430 }, m = B.dadBody("hug", { ...P, u: 1, t: x.f0 }).at.mouth, shut = ss(t, g0 + 0.35, g0 + 0.6);
  const d = dad("hug", { ...P, light: 1, t: x.f0, u: 1, lean: 0.5 * Math.sin((t - x.f0) * 1.6) }, { expr: { from: "human", to: "loving", u: ss(t, g0 + 0.3, g0 + 0.9) }, look: [0.35, 0.1], blink: Math.max(shut, dadBlink(t, 4)), talk: x.talk(L, t), dpitch: 3 * shut, droll: 3 * shut });
  const j = kid("josie", "hugged", { x: P.x + 548, y: P.y + 55, k: 341, sleeve: 0, t, flip: true, near: { grip: [m[0] - 170, m[1] + 40], ang: 184, noPatch: 1 }, far: { hide: true } }, { expr: "relieved", plaitLen: 0.5 });
  const cold = 1, gr = rng(t, g0 + 0.25, g1), jerk = 0.05 * Math.sin(gr * Math.PI * 6) * (1 - gr), long = 2.6 * clamp(ease(gr) + jerk), crawl = 2.2 * Math.sin(t * 5) * gr;
  const hand = kidHand("long", { x: 330 - 10 * gr, y: 968, ang: 146 - 38 * ease(gr) + crawl, side: -1, k: 341, size: lerp(0.5, 0.66, ease(gr)), cold, long }).svg;
  return cam(`<g transform="translate(-16 0)">${S.back}</g>` + j.svg + d.body + d.over + hand + d.head, 1.02 + 0.07 * u, 330, 1080) + WO.powder(t, 0.3, { seed: 14, n: 40, v: 0.6 });
}

const DRAW = { 8: s8, 24: s24, 25: s25, 26: s26, 27: s27, 28: s28 };
export function shot(n, t, x) { return DRAW[n](t, x); }

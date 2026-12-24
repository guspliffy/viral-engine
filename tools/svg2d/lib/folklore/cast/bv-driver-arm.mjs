// The driver's arm: shiny black sleeve, a forearm thin as a stick, the watches of everyone who told him. Usage: bv-driver.mjs header.
// Everything along the arm is counted in ARM WIDTHS from the wrist (q). W(q) = the width there on the screen: with w1 it grows towards us. The arm slides out along one fixed bent path, so `out` is one steady growth.
import * as BV from "../../legend-bv-look.mjs";
import { WATCHES, TIME } from "../../legend-bv-plan.mjs";
import { clock } from "../../legend-bv-clock.mjs";
import { logArm } from "../../limbs.mjs";
import { sp, fill, inkP, brush, tube, between, f1 } from "./bv-driver-kit.mjs";
import { hand as drawHand, tone } from "./bv-driver-hand.mjs";
const { mix, clamp, lerp, hash } = BV, DEG = 180 / Math.PI, TAP = [[-0.85, 1], [-0.42, 2], [0, 2.4], [0.42, 2], [0.85, 1]], TSUM = 8.4;
const STRAP = { B: ["strapBD", "strapB", "strapBL"], R: ["redD", "strapR", "redL"], K: ["ink", "strapK", "steelD"], brass: ["brassD", "brass", "brassL"], steel: ["steelD", "steel", "steelL"] };
const bump = (x, s) => Math.exp(-((x / s) ** 2)), sm = (a, b, x) => { const q = clamp((x - a) / (b - a)); return q * q * (3 - 2 * q); };
export function arm({ from = [420, 1000], elbow = null, wrist = [860, 1560], w = 60, w1 = null, out = 1, slip = 1, wear = "free", push = 0, t = 0, tick = null, hand = null, light = [-0.6, -0.8], owner = "driver", watches = true, inside = 5, shoulder = null, full = 11, bare = 0.5, dial = 0.4, hers = 0.48, shade = null, dark = 0, bridge = false } = {}) {
  const M = BV.M, E = BV.E, T0 = tick ?? t;
  // ---- the path on the screen: s = px from the window
  const l1 = elbow ? Math.hypot(elbow[0] - from[0], elbow[1] - from[1]) : 0, l2 = Math.hypot(wrist[0] - (elbow || from)[0], wrist[1] - (elbow || from)[1]), len = l1 + l2, d2 = Math.atan2(wrist[1] - (elbow || from)[1], wrist[0] - (elbow || from)[0]), d1 = elbow ? Math.atan2(elbow[1] - from[1], elbow[0] - from[0]) : d2, ds = shoulder ? Math.atan2(from[1] - shoulder[1], from[0] - shoulder[0]) : d1, on = (p, a, d) => [p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d];
  const raw = (s) => s < 0 ? on(from, ds, s) : s < l1 ? on(from, d1, s) : on(elbow || from, d2, s - l1);
  const WE = w1 ?? w, lam = w1 ? Math.log(w1 / w) / l2 : 0, w0 = w * Math.exp(-lam * l1), trav = Math.max(0, out) * len, Ws = (s) => w0 * Math.exp(lam * s), Wr0 = Ws(trav);
  const S = (q) => lam ? Math.log(1 / (w0 * (1 / Wr0 + lam * q))) / lam : trav - w * q, Q = (s) => lam ? (1 / Ws(s) - 1 / Wr0) / lam : (trav - s) / w, W = (q) => Ws(S(q));
  const pos = (q) => { const s = S(q), g = W(q); let x = 0, y = 0; for (const [k, m] of TAP) { const p = raw(s + k * g); x += p[0] * m; y += p[1] * m; } return [x / TSUM, y / TSUM]; }, ang = (q) => { const a = pos(q + 0.3), b = pos(q - 0.3); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  let front = "", back = ""; const Wr = pos(0), aw = ang(0), qT = Q(0), qE = elbow ? Q(l1) : 99;
  if (trav < 2) return { back, front, at: { wrist: Wr, elbow: from, cuff: from, ang: aw * DEG, free: Wr } };
  const big = Wr0 > 220, ink = (q) => Math.max(3, Math.min(9, W(q) * 0.05)), I0 = ink(1), hl = hand ? (hand.L ?? 5.4 * WE) * Wr0 / WE : 5.4 * Wr0, br = hand?.broad ?? 1.4, hw = hand ? Math.min(0.46, hl * 0.056 * br / Wr0) : 0.42;
  logArm({ owner: owner + ".R", shoulder: pos(qT), elbow: elbow && trav > l1 ? pos(qE) : null, wrist: Wr, headH: 545, headW: 215, handLen: hl, sleeveW: w * 1.4, edge: true, creature: true });
  // ---- which watches, where
  const list = !watches ? [] : WATCHES.map((v, i) => ({ ...v, i, q: v.at * full + bare - 0.5 + push * 0.5 * (1 - v.at * 0.9) + (wear === "hers" ? 0.62 : 0), r: dial * v.size })).filter((v) => v.kind !== "free");
  if (watches && wear === "hers") list.unshift({ i: 0, q: 0.72, kind: "hers", strap: "B", size: 1, r: hers, time: TIME[31].hers, phase: 0 });
  for (const v of list) { v.tiny = v.kind === "tiny"; v.bw = v.r * (v.tiny ? 0.5 : v.kind === "hers" ? 0.7 : 0.62); v.tilt = (hash(v.i * 7 + 1) - 0.5) * (v.tiny ? 0.34 : 0.24); v.off = v.tiny ? (v.i % 2 ? 0.2 : -0.18) : v.kind === "hers" ? -0.17 : (hash(v.i * 3 + 5) - 0.5) * 0.12; }
  const cuffMax = Math.min(full + 0.55, qT - 0.7), cuff = Math.max(Math.min(0.5, qT - 0.3), lerp(0.5, cuffMax, clamp(slip))), sleeve = qT - cuff > 0.1, seen = list.filter((v) => v.q < qT - 0.1 && v.q < cuff + (sleeve ? 0.35 : 99));
  // the bare arm: hollow where a strap cuts in, swollen beside it; the strap itself stands out a little
  const H = (q) => { let h = lerp(hw, 0.5, sm(-0.1, 1.25, q)) + 0.035 * bump(q - 0.36, 0.24) - 0.02 * bump(q - 2.6, 1.2) + (elbow ? 0.09 * bump(q - qE, 0.6) : 0); for (const v of seen) { const d = Math.abs(q - v.q); if (d < 1) h += (d < v.bw ? 0.03 : 0) + 0.03 * bump(d - v.bw - 0.13, 0.09); } return h * W(q); };
  const at = (q, v) => { const p = pos(q), a = ang(q), h = H(q); return [p[0] - Math.sin(a) * h * v, p[1] + Math.cos(a) * h * v]; };   // v + = clockwise of the way to the hand
  const run = (a, b, st) => { const k = Math.max(3, Math.ceil((b - a) / st)); return Array.from({ length: k + 1 }, (_, i) => lerp(b, a, i / k)); };   // from the shoulder side to the wrist
  const qs = run(bridge ? 0.3 : -0.06, Math.min(qT, cuff + 0.7), bridge && w < 100 ? 0.26 : 0.17), T = tube(qs.map(pos), qs.map(H), light), md = T.N >> 1, sg = T.q[md] > 0 ? 1 : -1, C = tone(0), id = BV.uid("a"), O = [...T.edge(-1), ...(bridge ? [] : [[-0.2, -0.62], [-0.26, 0], [-0.2, 0.62]].map(([q, v]) => { const p = pos(q), a = ang(0), h = H(0); return [p[0] - Math.sin(a) * h * v, p[1] + Math.cos(a) * h * v]; })), ...T.edge(1).reverse()], d = bridge ? between(T.edge(-1), T.edge(1), 0.9) : sp(O, true, 0.9), n2 = (v, k, f, o = 0) => T.edge((i) => sg * (v + k * Math.sin(qs[i] * f + o)));
  // a line across the arm at q: a flat ring seen a little from the hand's side, so it bows
  const cross = (q, v0, v1, tilt = 0, m = 6) => Array.from({ length: m + 1 }, (_, i) => { const v = lerp(v0, v1, i / m); return at(q + tilt * v * 0.5 - 0.15 * Math.sqrt(Math.max(0, 1 - v * v)) + 0.075, v); }), band = (q0, q1, v0, v1, tilt, col, a = 1) => fill(cross(q0, v0, v1, tilt).concat(cross(q1, v1, v0, tilt)), col, a, 0.95);
  // bridge: the piece between arm and hand with one line on either side (without it the two outlines miss each other at the wrist, seen from close by)
  const joint = (h) => { const We = h.at.wristEdge, k = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), n1 = at(0.3, -1), p1 = at(0.3, 1), sw = k(We[0][0], n1) + k(We[1][0], p1) > k(We[1][0], n1) + k(We[0][0], p1), ln = (v) => { const a = at(0.7, v), a1 = at(0.48, v), a2 = at(0.3, v), e = v < 0 === sw ? We[1] : We[0]; return [a, a1, a2, e[0], [e[0][0] + (e[1][0] - e[0][0]) * 0.25, e[0][1] + (e[1][1] - e[0][1]) * 0.25]]; }, l = ln(-sg), d2 = ln(sg), mid = (u, u1) => d2.map((q, i) => { const z = Math.min(1, Math.max(0, i - 2)) * (u1 - u) + u; return [lerp(l[i][0], q[0], z), lerp(l[i][1], q[1], z)]; });
    const c1 = (x) => x.slice(1).map((q, i) => i ? q : [lerp(q[0], x[2][0], 0.7), lerp(q[1], x[2][1], 0.7)]), e1 = mid(0.56, 0.62), e2 = mid(0.79, 0.84), o = (x) => c1(x);   // the three tones lie side by side: no hair line where they end
    return fill(between(o(l), o(mid(0.565, 0.625))), C.b) + fill(between(o(e1), o(mid(0.795, 0.845))), C.d) + fill(between(o(e2), o(d2)), mix(C.d, C.dd, 0.9)) + inkP(sp(l, false, 0.8), I0, 3, BV.INK, 0.9) + inkP(sp(d2, false, 0.8), I0, 6, BV.INK, 0.9); };
  // ---- its shadow on what is behind
  let H2 = null; if (hand) H2 = drawHand({ ang: aw * DEG, light, owner, broad: br, ink: Math.max(3, Math.min(9, hl * 0.0155)), ...hand, join: true, L: hl, x: Wr[0], y: Wr[1], from: null, tipAt: null });
  if (shade) { const qz = run(-0.06, Math.max(0.2, qT - 0.35), 0.4), Z = tube(qz.map(pos), qz.map((q) => W(q) * (q > cuff ? 0.68 : 0.52))), P = [sp([...Z.edge(-1), ...Z.edge(1).reverse()], true, 0.9), ...(H2?.sil || [])].map((p) => `<path d="${p}"/>`).join(""), sid = BV.uid("sh"); if (shade.y1) front += `<clipPath id="${sid}c"><rect x="-200" y="${f1(shade.y0 ?? from[1])}" width="1500" height="${f1(shade.y1 - (shade.y0 ?? from[1]))}"/></clipPath>`; front += `<g${shade.y1 ? ` clip-path="url(#${sid}c)"` : ""} fill="${BV.INK}" stroke="${BV.INK}" stroke-linejoin="round"><g id="${sid}" opacity="${f1((shade.a ?? 0.85) * 10) / 10}" stroke-width="${f1(Wr0 * 0.05)}" transform="translate(${shade.dx ?? 60} ${shade.dy ?? 40})">${P}</g><use href="#${sid}" opacity=".45" transform="translate(${f1((shade.dx ?? 60) * 0.22)} ${f1((shade.dy ?? 40) * 0.22)})"/></g>`; }
  if (H2) front += H2.back;
  // ---- skin
  let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${C.b}"/><g clip-path="url(#${id})">`;
  s += bridge ? fill(between(n2(0.12, 0.07, 3.1, 1), T.edge(1.4 * sg), 0.9), C.d) + fill(between(n2(0.52, 0.06, 2.6), T.edge(1.4 * sg), 0.9), C.dd, 0.9) : fill([...n2(0.12, 0.07, 3.1, 1), ...T.edge(1.4 * sg).reverse()], C.d, 1, 0.9) + fill([...n2(0.52, 0.06, 2.6), ...T.edge(1.4 * sg).reverse()], C.dd, 0.9, 0.9);
  // bone and two sinews under skin that is too thin: pieces, each as wide as the arm is there
  const streak = (a, b, v, k, col, al, wd) => { const i0 = qs.findIndex((q) => q <= b), i1 = qs.findIndex((q) => q <= a), l = T.edge((i) => sg * (v + k * Math.sin(qs[i] * 2.1)), Math.max(0, i0), i1 < 0 ? T.N - 1 : i1); return l.length > 2 ? brush(l, 0.6, 0.6, col, al, wd * W((a + b) / 2)) : ""; };
  for (let q = 0; q < cuff + 0.6; q += 2.2) s += streak(q + 0.05, q + 2, -0.5, 0.05, C.l, 1, 0.17) + streak(q + 0.4, q + 2.4, -0.17, 0.05, C.d, 1, 0.06) + streak(q + 0.2, q + 1.9, 0.0, 0.04, C.l, 0.6, 0.075) + streak(q + 0.3, q + 2.2, 0.34, 0.05, C.dd, 0.8, 0.06);
  s += brush([at(1.0, -0.4), at(1.7, 0.05), at(2.7, -0.1), at(3.8, 0.25)], Wr0 * 0.02, Wr0 * 0.015, mix(C.d, M.waxB, 0.45), 0.8, Wr0 * 0.02);
  // ---- the free place: pale, smooth, with the print of a strap and of a round thing: nothing yet
  if (wear !== "hers") {
    const a = bare - 0.3, b = bare + 0.3; s += band(a, b, -1.15, 1.15, 0.06, mix(C.l, E.iceL, 0.45)) + band(a, b, 0.24 * sg, 1.15 * sg, 0.06, mix(C.l, C.d, 0.34)) + band(a, b, 0.66 * sg, 1.15 * sg, 0.06, mix(C.l, C.d, 0.72));
    const c = pos(bare), rr = 0.36 * W(bare), ring = (r, x = 0, y = 0) => Array.from({ length: 12 }, (_, i) => { const g = i / 12 * 2 * Math.PI; return [c[0] + x + Math.cos(g) * r * (1 + 0.02 * hash(i)), c[1] + y + Math.sin(g) * r * (1 + 0.02 * hash(i + 5))]; });
    s += fill(ring(rr), mix(C.l, C.d, 0.3), 0.75, 1) + fill(ring(rr * 0.93, rr * 0.06, rr * 0.08), mix(C.l, E.iceL, 0.6), 1, 1);
    for (const [q, k] of [[a, -1], [b, 1]]) s += brush(cross(q, -1.05, 1.05, 0.06), 1, 1, C.dd, 0.85, W(bare) * 0.032) + brush(cross(q + k * 0.05, -1.05, 1.05, 0.06), 1, 1, C.l, 0.8, W(bare) * 0.035) + (big ? brush(cross(q - k * 0.07, -1.05, 1.05, 0.06), 0.6, 0.6, C.d, 0.7, W(bare) * 0.012) : "");
    if (big) for (let i = 0; i < 4; i++) { const p = at(bare, sg * (0.78 + i * 0.06)); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(W(bare) * 0.012)}" fill="${C.dd}"/>`; }
  }
  // ---- the straps: every one goes right round, askew, and cuts in
  const vis = seen.map((v) => ({ ...v, p: pos(v.q), R: v.r * W(v.q) })).filter((v) => v.p[0] > -v.R * 2.4 && v.p[0] < 1080 + v.R * 2.4 && v.p[1] > -v.R * 2.4 && v.p[1] < 1920 + v.R * 2.4).reverse();
  for (const v of vis) {
    const [cd, c, cl] = STRAP[v.strap].map((k) => M[k]), a = v.q - v.bw, b = v.q + v.bw, Wv = W(v.q), k = v.tilt, lw = Math.max(1.8, Wv * 0.022), metal = v.strap === "brass" || v.strap === "steel";
    s += brush(cross(a - 0.09, -1.1, 1.1, k), 2, 2, BV.INK, 0.4, Wv * 0.13) + brush(cross(b + 0.05, -1.1, 1.1, k), 2, 2, C.dd, 0.8, Wv * 0.06) + brush(cross(b + 0.13, -0.95 * sg, 0.3 * sg, k), 1, 1, C.l, 1, Wv * 0.06) + brush(cross(a - 0.19, -0.95 * sg, 0.2 * sg, k), 1, 1, C.l, 0.9, Wv * 0.05);
    s += band(a, b, -1.2, 1.2, k, c) + band(a, b, -0.8 * sg, -0.42 * sg, k, cl, metal ? 0.9 : 0.55);
    if (metal) { const N = v.tiny ? 9 : 11; for (let i = 0; i <= N; i++) { const u = Math.sin((i / N - 0.5) * Math.PI); s += `<path d="${sp([0, 0.5, 1].map((z) => cross(lerp(a, b, z), u, u, k, 1)[0]), false, 1)}" stroke="${BV.INK}" stroke-width="${f1(lw * 0.8)}" fill="none"/>`; } for (const z of [0.3, 0.7]) s += `<path d="${sp(cross(lerp(a, b, z), -1.1, 1.1, k), false, 1)}" stroke="${cd}" stroke-width="${f1(lw)}" fill="none"/>`; }
    else if (Wv > 60) for (const z of [0.13, 0.87]) s += `<path d="${sp(cross(lerp(a, b, z), -1.1, 1.1, k), false, 1)}" stroke="${cl}" stroke-width="${f1(lw * 0.7)}" stroke-dasharray="${f1(Wv * 0.05)} ${f1(Wv * 0.04)}" fill="none" opacity=".85"/>`;
    s += band(a, b, 0.3 * sg, 1.2 * sg, k, cd, 0.62) + band(a, b, 0.72 * sg, 1.2 * sg, k, BV.INK, 0.5) + band(a, b, -1.2 * sg, -0.93 * sg, k, E.ice, 0.55) + `<path d="${sp(cross(a, -1.2, 1.2, k), false, 1)}${sp(cross(b, -1.2, 1.2, k), false, 1)}" stroke="${BV.INK}" stroke-width="${f1(lw * 1.5)}" fill="none"/>`;
  }
  // the ice rim lies on the skin only
  const rimI = qs.map((q) => seen.some((v) => Math.abs(q - v.q) < v.bw + 0.03)); let st = -1; for (let i = 0; i <= T.N; i++) { const ok = i < T.N && !rimI[i]; if (ok && st < 0) st = i; if (!ok && st >= 0) { if (i - st > 2) s += brush(T.edge(-0.92 * sg, st, i - 1), 1, 1, E.ice, 0.95, W(qs[st]) * 0.07); st = -1; } }
  s += `</g>` + inkP(sp(T.edge(-1), false, 0.9), I0, 3, BV.INK, 0.9) + inkP(sp(T.edge(1), false, 0.9), I0, 6, BV.INK, 0.9);
  front += s + (bridge && H2 ? joint(H2) : "") + (H2 ? H2.front : "");
  // ---- the loose end of Lena's brown strap stands off his thin wrist
  for (const v of vis) if (v.kind === "hers") { const u = 1, B = v.bw * 0.8, e = (z, k) => { const a = at(v.q + z + v.tilt * u * 0.5, 0.86 * u), g = ang(v.q) + Math.PI / 2 * u; return [a[0] + Math.cos(g - 0.35) * W(0) * k, a[1] + Math.sin(g - 0.35) * W(0) * k]; }, tl = sp([e(-B, 0), e(-B * 0.96, 0.12), e(-B * 0.62, 0.23), e(0, 0.27), e(B * 0.62, 0.23), e(B * 0.96, 0.12), e(B, 0)], true, 0.7); front += `<path d="${tl}" fill="${M.strapB}" stroke="${BV.INK}" stroke-width="${f1(I0 * 0.8)}" stroke-linejoin="round"/>` + fill([e(-B * 0.75, 0.02), e(-B * 0.72, 0.12), e(-B * 0.4, 0.19), e(-B * 0.25, 0.1), e(-B * 0.25, 0.02)], M.strapBL, 0.8, 0.8) + [0.13].map((k) => { const p = e(0, k); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(W(0) * 0.022)}" fill="${BV.INK}"/>`; }).join(""); }
  // ---- the dials on their straps
  for (const v of vis) {
    const r = v.R, a0 = ang(v.q), p = [v.p[0] - Math.sin(a0) * v.off * W(v.q), v.p[1] + Math.cos(a0) * v.off * W(v.q)]; let a = a0 * DEG + 180; while (a > 90) a -= 180; while (a <= -90) a += 180; a += Math.atan(v.tilt * 0.9) * DEG * (Math.abs(a0) > Math.PI / 2 ? 1 : -1) + (v.kind === "hers" ? 0 : (hash(v.i + 40) - 0.5) * 8);
    const sec = v.time[2] + v.phase + T0, mm = v.time[1] + Math.floor(sec / 60), lw = Math.max(1.6, r * 0.045), c = M[v.kind === "brass" || v.tiny ? "brassD" : "steelD"], lug = [-1, 1].map((y) => [-1, 1].map((x) => `<path d="M${f1(x * r * 0.34)} ${f1(y * r * 0.84)}L${f1(x * r * 0.36)} ${f1(y * r * 1.13)}L${f1(x * r * 0.58)} ${f1(y * r * 1.1)}L${f1(x * r * 0.6)} ${f1(y * r * 0.72)}Z"/>`).join("")).join("");
    front += `<circle cx="${f1(p[0] - light[0] * r * 0.16)}" cy="${f1(p[1] - light[1] * r * 0.16)}" r="${f1(r * 1.05)}" fill="${BV.INK}" opacity=".45"/><g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(a)})" fill="${c}" stroke="${BV.INK}" stroke-width="${f1(lw)}" stroke-linejoin="round">${lug}<rect x="${f1(r * 0.94)}" y="${f1(-r * 0.12)}" width="${f1(r * 0.18)}" height="${f1(r * 0.24)}" rx="${f1(r * 0.05)}"/></g>` + clock(v.time[0], mm, sec % 60, { x: p[0], y: p[1], r, kind: v.kind, rot: a, seed: v.i + 3 });
  }
  // ---- it sinks into the dark behind him
  if (dark > 0) for (const [f, a] of [[0.0, 0.3], [0.3, 0.45], [0.58, 0.7]]) { const qz = run(lerp(0.2, qT, f), qT + 0.2, 0.5), Z = tube(qz.map(pos), qz.map((q) => W(q) * 1.1)); front += fill([...Z.edge(-1), ...Z.edge(1).reverse()], M.hole, a * dark, 0.9); }
  // ---- the sleeve
  if (sleeve) {
    const sw = (q) => W(q) * (0.68 + 0.13 * bump(q - cuff, 0.45) + 0.05 * Math.sin(q * 2.3) + 0.04 * Math.sin(q * 5.1 + 1) + (elbow ? 0.08 * bump(q - qE, 1) : 0)), dome = (q) => Math.sqrt(Math.max(0.004, 1 - (1 - clamp((qT + inside - q) / 0.8)) ** 2)), a3 = (q, v) => { const p = pos(q), aa = ang(q), h = sw(q); return [p[0] - Math.sin(aa) * h * v, p[1] + Math.cos(aa) * h * v]; }, mk = (a, b, dk, end) => {
      const Wa = W(a), l = run(a, b, end ? 0.4 : 0.25), Z = tube(l.map(pos), l.map((q) => sw(q) * (end ? 1 : dome(q))), light), s0 = Z.q[Z.N >> 1] > 0 ? 1 : -1, D = (c) => dk > 0 ? mix(c, M.hole, dk) : c, id2 = BV.uid("z"), n = Z.N - 1, aa = ang(a), go = (p, k) => [p[0] + Math.cos(aa) * Wa * k, p[1] + Math.sin(aa) * Wa * k];
      const hemP = end ? [[-0.62, 0.14], [-0.3, 0.23], [0.02, 0.21], [0.35, 0.26], [0.7, 0.13]].map(([v, f], i) => go(Z.at(n, v), f + 0.05 * hash(i + 3))) : [], O2 = [...Z.edge(-1), ...hemP, ...Z.edge(1).reverse()], d3 = sp(O2, true, 0.8);
      let o = (end ? fill(hemP.map((p) => go(p, 0.13)).concat([Z.at(n, 0.8), Z.at(n, -0.8)]), BV.INK, 0.42) : "") + `<clipPath id="${id2}"><path d="${d3}"/></clipPath><path d="${d3}" fill="${D(M.coat2)}"/><g clip-path="url(#${id2})">`;
      o += fill([...Z.edge((i) => s0 * (0.3 + 0.12 * Math.sin(i * 1.9))), ...Z.edge(1.4 * s0).reverse()], D(M.coat2D), 1, 0.8) + fill([...Z.edge((i) => s0 * (-0.72 + 0.1 * Math.sin(i * 2.1))), ...Z.edge((i) => s0 * (-0.42 + 0.2 * Math.sin(i * 1.3 + 2))).reverse()], D(mix(M.coat2, M.coat2L, 0.6)), 1, 0.8);
      // folds: they gather over the cuff the farther it slides up
      const m = Math.max(2, Math.round((b - a) / lerp(0.75, 0.42, clamp(slip))));
      for (let i = 0; i < m; i++) { const q = lerp(a, b, (i + 0.35) / m), k = (hash(i + 4) - 0.5) * 0.5, v0 = i % 2 ? -1 : -0.55, v1 = i % 3 ? 0.62 : 1, Wq = W(q); o += brush([a3(q + k * 0.3, v0), a3(q - 0.16, lerp(v0, v1, 0.4)), a3(q - k, v1)], 1, 1, D(M.coat2D), 1, Wq * 0.11) + brush([a3(q + 0.12 + k * 0.3, v0 * 0.95), a3(q - 0.03, lerp(v0, v1, 0.35)), a3(q - k * 0.6, lerp(v0, v1, 0.72))], 1, 1, D(i % 2 ? M.coat2L : M.carL), 0.95, Wq * 0.065); }
      if (end) o += brush(hemP.map((p) => go(p, -0.13)), 1, 1, D(M.coat2L), 0.9, Wa * 0.04);
      o += brush(Z.edge(-0.93 * s0), Wa * 0.02, Wa * 0.02, D(E.iceD), 1, Wa * 0.05) + `</g>` + inkP(sp([...Z.edge(-1), ...hemP, ...Z.edge(1).reverse()], false, 0.8), ink(a), 7, BV.INK, 0.9);
      if (end) for (const i of [1, 3]) { const p = hemP[i], g = aa + (i - 2) * 0.3; o += `<path d="M${f1(p[0])} ${f1(p[1])}l${f1(Math.cos(g) * Wa * 0.17)} ${f1(Math.sin(g) * Wa * 0.17)}" stroke="${BV.INK}" stroke-width="${f1(ink(a) * 0.5)}" stroke-linecap="round"/>`; }
      return o;
    };
    front += mk(cuff, qT + 0.02, dark * 0.7, true); back = mk(qT - 0.3, qT + inside, Math.max(0.3, dark), false);
    for (const [f, a] of [[0.25, 0.45], [0.5, 0.7], [0.72, 1]]) { const qz = run(qT + inside * f, qT + inside, 0.2), Z = tube(qz.map(pos), qz.map((q) => sw(q) * dome(q) + ink(q))); back += fill([...Z.edge(-1), ...Z.edge(1).reverse()], M.hole, a, 0.01); }
  }
  return { back, front, at: { wrist: Wr, elbow: elbow ? pos(qE) : from, cuff: pos(cuff), ang: aw * DEG, free: pos(bare), dials: vis.map((v) => ({ x: v.p[0], y: v.p[1], r: v.R, kind: v.kind })).reverse(), hand: H2 && H2.at } };
}

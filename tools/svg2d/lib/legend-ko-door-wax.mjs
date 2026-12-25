// The coin game: 45B and 48B, THE FINGER THAT ALMOST LET GO (macro, view of 24A; creative director, 25 Dec 2026).
// ============================== USAGE ==============================
//   wax45(t, x) -> svg body: her finger draws back to the rim and stands up on its very tip; the soft wax pulls a long thread between it and the place where it lay. Hangs on x.f0, x.f1, x.cue.lift45.
//   wax48(t, x) -> svg body: the same picture, cold: at x.cue.press48 the finger slams flat back on the coin; coin jumps, wax splashes.
//   THE RULE: the tip is a polar point of the coin's face, radius <= RIM: it never leaves the coin. Both shots draw macro(state).
// ===================================================================
import * as KL from "./legend-ko-look.mjs";
import * as KP from "./legend-ko-plan.mjs";
import * as KC from "./legend-ko-coin.mjs";
import * as KR from "./legend-ko-room.mjs";
import * as KH from "./folklore/cast/ko-hands.mjs";
import { ribbon, path } from "./folklore/cast/ko-finger.mjs";
import { scraps } from "./legend-ko-door-burst.mjs";
const { M, E, clamp, lerp, mix, hash } = KL, D = Math.PI / 180, r1 = (v) => Math.round(v * 10) / 10, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (s, a, b) => sm((s - a) / (b - a)), out = (s, a, b) => 1 - (1 - clamp((s - a) / (b - a))) ** 3, l2 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const glow = (x, y, rx, ry, col, a) => { if (a < 0.01) return ""; const id = KL.uid("wg"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${r1(a * 100) / 100}"/><stop offset=".5" stop-color="${col}" stop-opacity="${r1(a * 55) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
const V = "MACRO", uv = KP.SPOT.yes, G = 0.8, CC = [620, 1120], C0 = KP.coin(V, uv), RX = C0.rx * G, RY = C0.ry * G, RIM = 0.955, S = KP.SPOT;
// one thread of soft wax: wide where it sticks, hair-thin in the middle
const thread = (a, b, w, sag, ends = 1) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag], H = (o) => (v) => o + w * (0.16 + 0.84 * ends * Math.abs(2 * v - 1) ** 5), P = [a, l2(a, m, 0.52), m, l2(m, b, 0.48), b], R0 = ribbon(P, H(3.4), { N: 30 }), R1 = ribbon(P, H(0), { N: 30 }), R2 = ribbon(P.map((p) => [p[0] - w * 0.06, p[1] - w * 0.1]), (v) => w * (0.05 + 0.2 * ends * Math.abs(2 * v - 1) ** 5), { N: 30 }); return `<path d="${path(R0.outline(24))}" fill="${E.ink}"/><path d="${path(R1.outline(24))}" fill="${mix(M.wax, M.waxL, 0.6)}"/><path d="${path(R2.outline(24))}" fill="${E.glint}"/>`; };
function macro(q) {
  const { t, x, off, hold, tilt = 0, hop = 0, press = 1, cold = 0 } = q, li = [0.3, 0.8], rh = RX * 0.19 * Math.sqrt(1 - (RY / RX) ** 2);
  const at = (m, n) => { const c = Math.cos(tilt * D), s = Math.sin(tilt * D), dx = m * RX, dy = n * RY - rh; return [CC[0] + dx * c - dy * s, CC[1] + rh + dx * s + dy * c + hop]; }, pol = (r, a) => at(Math.cos(a * D) * r, Math.sin(a * D) * r);
  const jig = hold * (Math.sin(t * 61) * 0.6 + Math.sin(t * 97 + 1) * 0.4), lay = [0.13, 118], rr = Math.min(RIM, lerp(lay[0], 0.935 + 0.012 * jig, off)), an = lerp(lay[1], 141, sm(off * 1.6)), tip = pol(rr, an), rest = pol(lay[0] - 0.02, lay[1]);
  // off: the hand goes back and up, the finger stands steeper on its tip; the shadow runs away from it, only at the tip they meet
  const X = KH.armTo({ who: "mio", tip, ang: lerp(-52, -71, off) + 1.4 * jig + (q.kick ?? 0), k: lerp(440, 455, off), ky: 400, side: -1, from: [lerp(-150, -190, off), lerp(2190, 2240, off)], light: li, press: press * (1 - off), bend: -0.42 * off + 0.1 * jig + (q.bend ?? 0), thumb: 0.4, shadow: [lerp(18, 74, off), lerp(34, 60, off), 0.42], log: { hand: { holds: "coin" } } });
  const yt = at(0.34, -0.24), Y = KH.armTo({ who: "yui", tip: yt, ang: 116, k: 370, ky: 345, side: 1, from: [1290, 60], light: li, press: 1, thumb: 0.4, shadow: [-14, 40, 0.42], log: { hand: { holds: "coin" } } });
  // the place where it lay: a soft dent with a raised lip
  const dent = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const a = i / 10 * 6.2832; return [rest[0] + Math.cos(a) * (58 + 5 * hash(i)), rest[1] + 4 + Math.sin(a) * (27 + 3 * hash(i + 4))]; }), dn = off < 0.06 ? "" : `<path d="${KL.smoothPath(dent, true)}" fill="${mix(M.coinD, M.waxD, 0.35)}" stroke="${mix(M.wax, M.waxL, 0.6)}" stroke-width="9" opacity="${r1(clamp(off * 6) * 0.9)}"/><path d="${KL.smoothPath(dent.map((p) => [p[0] + 3, p[1] + 6]), true)}" fill="none" stroke="${E.ink}" stroke-width="3" opacity=".5"/>`;
  // threads: the long one holds, the thin ones break one after the other
  const T = X.at.T, pad = T(0.955, 0.03), th = q.thread ?? 1; let w3 = "";
  if (off > 0.05 && th > 0) { const L = Math.hypot(pad[0] - rest[0], pad[1] - rest[1]), hair = (k, brk, da, dp) => { const a = [rest[0] + da[0], rest[1] + da[1]], b = T(...dp); if (off < brk) return thread(a, b, 13 * (1 - 0.5 * off / brk), 20 + 16 * k); const v = clamp((off - brk) / 0.16); return v >= 1 ? "" : thread(a, l2(b, a, lerp(0.55, 0.88, v)), 9, 16 + 30 * v) + thread(b, l2(a, b, lerp(0.55, 0.9, v)), 9, 26 * v); }; void L;
    w3 = `<g transform="translate(10 40)" opacity=".34">${thread(rest, pad, 13, 12).replaceAll(/fill="[^"]+"/g, `fill="${E.ink}"`)}</g>` + `<ellipse cx="${r1(rest[0] - 4)}" cy="${r1(rest[1] + 2)}" rx="${r1(34 + 8 * off)}" ry="17" fill="${mix(M.wax, M.waxL, 0.6)}" stroke="${E.ink}" stroke-width="4"/>` + hair(0, 0.5, [-34, 6], [0.9, 0.08]) + hair(1, 0.8, [28, -8], [0.99, -0.04]) + thread(rest, pad, lerp(60, 25, sm(off)) * th, 14 + 10 * (1 - off) + 5 * jig); }
  // wax on her fingertip: a little cap that the thread grows out of
  const cap = off < 0.05 || th <= 0 ? "" : `<path d="${KL.smoothPath([T(1.012, 0.0), T(0.985, 0.058), T(0.925, 0.082), T(0.885, 0.055), T(0.905, 0.005), T(0.9, -0.05), T(0.955, -0.066), T(1.0, -0.045)], true)}" fill="${mix(M.wax, M.waxL, 0.5)}" stroke="${E.ink}" stroke-width="4.5" opacity=".94"/><path d="${KL.smoothPath([T(0.985, -0.02), T(0.95, -0.035), T(0.925, -0.02)], false)}" fill="none" stroke="${E.glint}" stroke-width="7" stroke-linecap="round"/>`;
  const R = KR.room("COIN", { t, candle: x.candle, lift: 0.6 }), big = (s) => `<g transform="translate(${590 - 540 * 2} ${1190 - 1490 * 2.6}) scale(2 2.6)">${s}</g>`, set = (s) => `<g transform="translate(${r1(CC[0] - C0.x * G)} ${r1(CC[1] - C0.y * G)}) scale(${G})">${s}</g>`, g0 = KP.at(V, ...S.gate), y0 = KP.at(V, ...uv), sh = `translate(${r1(y0[0] - g0[0])} ${r1(y0[1] - g0[1])})`;       // the coin lies on the gate
  return `<g transform="${q.cam}">` + set(big(R.back)) + set(big(R.table) + `<g transform="${sh}">${KC.paper(V, { t, claw: 1, scratch: [KC.way(S.no, S.yes), KC.way(S.yes, KC.RAM)] }).svg}</g>`) + glow(CC[0] - 60, CC[1] + 60, 900, 560, cold ? E.moon : E.pool, lerp(0.3, 0.13, cold)) + `<g transform="translate(0 ${r1(hop)})">${set(KC.coin(V, uv, { t, tilt, ang: 70, wax: x.wax, cool: x.cool }).svg)}</g>` + dn + Y.sh + X.sh + (q.under ? q.under(at) : "") + Y.svg + w3 + X.svg + cap + glow(tip[0], tip[1] - 20, 460, 380, E.flameL, 0.16 * (1 - cold) + 0.1) + (q.over ? q.over(at) : "") + "</g>";
}
const camAt = (f, z, sh = [0, 0]) => `translate(${r1(540 - f[0] * z + sh[0])} ${r1(960 - f[1] * z + sh[1])}) scale(${z.toFixed(4)})`;
export function wax45(t, x) {
  const [a, b] = x.cue.lift45, u = clamp((t - a) / (b - a)), off = 0.62 * sm(clamp(u / 0.6)) + 0.38 * sm(clamp((u - 0.5) / 0.5)), hold = seg(t, b - 0.12, b + 0.1), z = lerp(1.12, 1.32, seg(t, x.f0, b)) + 0.07 * clamp((t - b) / (x.f1 - b));
  return macro({ t, x, off, hold, tilt: -1.6 * off, press: 1, cam: camAt(l2([560, 1110], [526, 1125], seg(t, x.f0, b)), z) });
}
// drops of wax thrown up where the finger lands: every one its own way [deg, speed, size, how late it tears off, where on the ring it starts (px)]. Never a fan: two long gobs, a few middle ones, crumbs
const FLY = [[-158, 640, 25, 0, 96], [-151, 300, 12, 0.1, 118], [-139, 900, 10, 0.03, 80], [-121, 420, 16, 0.14, 104], [-104, 830, 21, 0.05, 74], [-99, 380, 9, 0.2, 100], [-78, 980, 11, 0.0, 92], [-61, 520, 29, 0.08, 112], [-55, 260, 11, 0.24, 84], [-33, 860, 14, 0.02, 120], [-24, 430, 20, 0.16, 96], [-9, 700, 9, 0.07, 126], [-171, 420, 9, 0.18, 110]];
function splash(c, u, seed = 1) {
  if (u <= 0 || u >= 1) return ["", ""]; let s = ""; FLY.forEach(([deg, v, z, late, r0]) => { const w = (u - late) / (1 - late); if (w <= 0) return; const a = deg * D, ca = Math.cos(a), sa = Math.sin(a), P = (k) => { const q = 1 - (1 - k) ** 2; return [c[0] + ca * (r0 + v * 0.72 * q), c[1] + sa * (r0 * 0.5 + v * 0.62 * q) + 470 * k * k]; }, p = P(w), p2 = P(Math.min(1, w + 0.03)), d = Math.atan2(p2[1] - p[1], p2[0] - p[0]) / D, r = z * clamp(0.45 + w * 5) * (1 - 0.35 * w), L = r * (1 + (1 - w) ** 2 * v / 700); s += `<g transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${r1(d)})"><path d="M${r1(L)} 0C${r1(L)} ${r1(r)} ${r1(-r * 0.2)} ${r1(r)} ${r1(-L * 1.5)} 0C${r1(-r * 0.2)} ${r1(-r)} ${r1(L)} ${r1(-r)} ${r1(L)} 0Z" fill="${mix(M.wax, M.waxL, 0.5)}" stroke="${E.ink}" stroke-width="4"/><circle cx="${r1(L * 0.35)}" cy="${r1(-r * 0.3)}" r="${r1(r * 0.24)}" fill="${E.glint}"/></g>`; });
  // the wax gives way in rings round the fingertip (behind the hand)
  let crown = ""; for (const [d, w] of [[0, 15], [0.22, 9]]) { const v = clamp((u - d) / 0.7); if (v <= 0 || v >= 1) continue; const e = 1 - (1 - v) ** 2, P = Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 6.2832, k = 1 + 0.09 * Math.sin(i * 2.7 + seed); return [c[0] + Math.cos(a) * lerp(84, 236, e) * k, c[1] + 6 + Math.sin(a) * lerp(34, 96, e) * k]; }), D0 = KL.smoothPath(P, true), op = r1((1 - v) * 10) / 10; crown += `<g fill="none" opacity="${op}"><path d="${D0}" stroke="${E.ink}" stroke-width="${w + 7}"/><path d="${D0}" stroke="${mix(M.wax, M.waxL, 0.6)}" stroke-width="${w}"/></g>`; }
  return [crown, s];
}
export function wax48(t, x) {
  const p = x.cue.press48, go = clamp((t - (p - 0.07)) / 0.07), off = 1 - go ** 1.6, v = t - p, ring = v > 0 ? Math.exp(-v * 9) : 0, near = clamp((t - x.f0) / (x.f1 - x.f0));
  const hop = v > 0 ? -58 * Math.abs(Math.sin(Math.min(v * 15, 9.42))) * Math.exp(-v * 7) : 0, tilt = v > 0 ? 8 * ring * Math.sin(v * 34 + 0.6) : -1.6;
  return macro({ t, x, off, hold: v < 0 ? 1.8 : 0.35 * (1 - ring), tilt, hop, press: 1, cold: 1, thread: go > 0.3 ? 0 : 1, kick: v > 0 ? 5 * ring : 0, bend: v > 0 ? 0.7 * Math.exp(-v * 12) : 0, cam: camAt(l2([526, 1125], [590, 1090], out(t, p - 0.07, p + 0.1)), lerp(1.36, 1.2, out(t, p, p + 0.14)) + 0.05 * near + 0.05 * ring, [16 * ring * Math.sin(v * 88), 20 * ring * Math.cos(v * 74)]),
    under: (at) => splash(at(-0.06, 0.12), v / 0.5, 3)[0], over: (at) => { const c = at(-0.06, 0.12); return splash([c[0], c[1]], v / 0.5, 3)[1] + scraps({ s: 0.16 + 0.6 * (t - x.f0), c: [700, 560], n: 6, seed: 14, slow: 0.5, r0: 520 }); } });
}

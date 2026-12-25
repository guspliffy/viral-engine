// The coin game: shot 10B, THE NEAR MISS (macro, gold; creative director, 25 Dec 2026). They laugh so hard that the coin rattles; Mio's finger slides out to the rim, only its very tip still lies on the bronze; the black finger comes and waits for exactly that; she shoves it back.
// ============================== USAGE ==============================
//   hop10B(t, x) -> svg body. Hangs only on x.f0, x.f1 and x.cue.hop10 = [slide, edge, back].
//   THE RULE: her fingertip never leaves the coin. at(m, n) is a point of the top face in coin units, on the rocking coin itself; the tip's radius is held <= RIM (1 = the edge).
//   Same place, same arms, same light side as 24A (macro24 in legend-ko-scene-b.mjs): Mio from the lower left, Yui from the right.
// ===================================================================
import * as KL from "./legend-ko-look.mjs";
import * as KP from "./legend-ko-plan.mjs";
import * as KC from "./legend-ko-coin.mjs";
import * as KR from "./legend-ko-room.mjs";
import * as KH from "./folklore/cast/ko-hands.mjs";
import { blackFinger, ribbon, strokeIn, path } from "./folklore/cast/ko-finger.mjs";
const { M, E, clamp, lerp } = KL, D = Math.PI / 180, r1 = (v) => Math.round(v * 10) / 10;
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (s, a, b) => sm((s - a) / (b - a)), out = (s, a, b) => 1 - (1 - clamp((s - a) / (b - a))) ** 3, l2 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const glow = (x, y, rx, ry, col, a, mode = "screen") => { const id = KL.uid("hg"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${r1(a * 100) / 100}"/><stop offset=".5" stop-color="${col}" stop-opacity="${r1(a * 55) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="url(#${id})" style="mix-blend-mode:${mode}"/>`; };
const V = "MACRO", uv = KP.SPOT.yes, G = 0.8, CC = [620, 1120], C0 = KP.coin(V, uv), RX = C0.rx * G, RY = C0.ry * G, RIM = 0.955;

export function hop10B(t, x) {
  const [a, e, b] = x.cue.hop10, li = [0.3, 0.8], beat = t * 21, B1 = Math.sin(beat), B2 = Math.sin(beat - 0.9);
  const slide = clamp((t - a) / (e - a)) ** 1.35, back = out(t, b, b + 0.1), wait = clamp((t - e) / (b - e)), edge = slide * (1 - back), stop = t > e ? Math.exp(-(t - e) * 16) * Math.sin((t - e) * 60) : 0, clap = t > b + 0.06 ? Math.exp(-(t - b - 0.06) * 13) * Math.sin((t - b - 0.06) * 52) : 0;
  // the coin rattles under the laugh; her weight on the rim tips it
  const tilt = -4.2 * edge - 0.8 * edge * B1 * wait + 1.5 * B1 * (1 - edge) + 3.4 * clap, hop = -11 * Math.abs(B2) * (1 - 0.55 * edge) - 13 * edge, rh = RX * 0.19 * Math.sqrt(1 - (RY / RX) ** 2);
  const at = (m, n) => { const c = Math.cos(tilt * D), s = Math.sin(tilt * D), dx = m * RX, dy = n * RY - rh; return [CC[0] + dx * c - dy * s, CC[1] + rh + dx * s + dy * c + hop]; };
  // Mio's tip: polar on the face, so "still on the coin" is one number
  const A0 = 141, A1 = 134, rad = Math.min(RIM, lerp(0.36 + 0.05 * B1 * (1 - slide), 0.9 + 0.045 * wait + 0.012 * stop + 0.01 * B1, slide)), rr = lerp(rad, 0.3 + 0.03 * B1, back), an = (lerp(A0, A1, slide) + 1.6 * Math.sin(t * 47) * edge) * D, mc = [Math.cos(an) * rr, Math.sin(an) * rr], mt = at(...mc);
  const strain = edge * (0.6 + 0.4 * wait), jig = strain * (Math.sin(t * 61) * 0.6 + Math.sin(t * 97 + 1) * 0.4), mAng = -57 + 3.5 * B2 * (1 - 0.6 * edge) - 5 * edge + 1.2 * jig + 6 * (back - back ** 4);
  const X = KH.armTo({ who: "mio", tip: mt, ang: mAng, k: 440, ky: 400, side: -1, from: [-150 + 10 * B2, 2190], light: li, press: 1 - 0.8 * edge, bend: -0.55 * edge + 0.12 * jig + 0.5 * (back - back ** 3), thumb: 0.4, shadow: [18 + 12 * edge, 34 + 46 * edge, 0.42], log: { hand: { holds: "coin" } } });
  // Yui's: jumps with the laugh, sits well inside
  const yt = at(0.36 + 0.035 * B2, -0.16 + 0.05 * B1), Y = KH.armTo({ who: "yui", tip: yt, ang: 131 + 4 * B1, k: 420, ky: 385, side: 1, from: [1560, 190 + 14 * B1], light: li, press: 1, thumb: 0.4, shadow: [-14, 40, 0.42], log: { hand: { holds: "coin" } } });
  // what waits: out of the left upper corner, stops dead a hand's width from her tip, creeps nearer while she trembles, starts back when she holds
  const rest = at(-0.665, 0.68), come = out(t, a + 0.04, e + 0.07), creep = seg(t, e + 0.1, b), rec = out(t, b + 0.02, b + 0.14), off = [-560 * (1 - come) + 24 * creep - 46 * rec, -430 * (1 - come) + 20 * creep - 44 * rec], cr = 1 - 0.55 * creep + 0.9 * rec;
  const T = [rest[0] - 196 + off[0], rest[1] - 34 + off[1]], K = [[-560, -640], [-400, -540], [-262, -400], [-176, -232 - 12 * cr], [-104 - 8 * cr, -78 - 14 * cr], [0, 0]].map(([p, q]) => [T[0] + p, T[1] + q]), dark = come <= 0.01 ? { svg: "" } : blackFinger({ from: K[0], to: K[5], pts: K, w: 124, t, warm: 0.6, rim: 1, seed: 5 });
  const dsh = come <= 0.01 ? "" : `<path d="${path(ribbon(K.map((p) => [p[0] + 40, p[1] + 118]), () => 46, { N: 24 }).outline(16))}" fill="${E.ink}" opacity=".34"/>`;
  // the bright scuff her finger leaves on the bronze
  const S = [0, 0.33, 0.66, 1].map((u) => { const q = lerp(0.42, Math.max(0.43, lerp(rad, rad - 0.03, u)), u), g = lerp(A0, A1, u * slide) * D; return at(Math.cos(g) * q, Math.sin(g) * q); }), scuff = slide < 0.05 ? "" : strokeIn(S, 30, { col: M.coinL, a: 0.75, b: 0.05, op: 0.7 }) + [-11, 2, 12].map((d, i) => strokeIn(S.slice(i % 2).map((p) => [p[0] + d, p[1] + d * 0.35]), 4.5, { col: i === 1 ? E.glint : M.coinD, a: 0.6, b: 0.1, op: 0.8 })).join("");
  // camera: rides out with her finger
  const near = out(t, a + 0.06, e + 0.1), z = lerp(1.0, 1.42, near) + 0.1 * wait - 0.24 * back + 0.02 * clap, tipC = [CC[0] - 0.665 * RX, CC[1] + 0.68 * RY], foc = l2([590, 1085], [tipC[0] - 24 + 130 * back, tipC[1] - 40], near), cam = `translate(${r1(540 - foc[0] * z + 5 * stop)} ${r1(lerp(935, 965, near) - foc[1] * z + 9 * clap)}) scale(${z.toFixed(4)})`;
  const R = KR.room("COIN", { t, candle: x.candle, lift: 0.6 }), big = (s) => `<g transform="translate(${590 - 540 * 2} ${1190 - 1490 * 2.6}) scale(2 2.6)">${s}</g>`, set = (s) => `<g transform="translate(${r1(CC[0] - C0.x * G)} ${r1(CC[1] - C0.y * G)}) scale(${G})">${s}</g>`;
  return `<g transform="${cam}">` + set(big(R.back)) + set(big(R.table) + KC.paper(V, { t }).svg) + glow(CC[0] - 60, CC[1] + 60, 900, 560, E.pool, 0.3) + dsh + `<g transform="translate(0 ${r1(hop)})">${set(KC.coin(V, uv, { t, tilt }).svg)}</g>` + scuff + Y.sh + X.sh + Y.svg + X.svg + dark.svg + glow(tipC[0], tipC[1] - 20, 420, 360, E.flameL, 0.1 + 0.16 * edge) + "</g>";
}

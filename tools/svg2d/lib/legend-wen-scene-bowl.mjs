// The Wendigo: THE BOWL, shots 3 and 32 (Opus 5.6, 2 Jan 2027). One camera, two people: at second 4 Dad sits behind the bowl, in the last picture Josie sits there.
// Both push the food away with a grey hand, both stomachs growl (rings on the water), both look up at us. 32 is 3 in the morning light.
// bowlDad(t, x), bowlJosie(t, x) -> whole frame body. Beats only from x.cues.
import * as WL from "./legend-wen-look.mjs";
import * as WR from "./legend-wen-room.mjs";
import * as WX from "./legend-wen-props.mjs";
import * as B from "./folklore/cast/wendigo.mjs";
import { dadHead } from "./folklore/cast/wen-dad-head.mjs";
import { kid, longHand } from "./folklore/cast/wen-kids.mjs";
const { M, clamp, lerp } = WL, TAU = Math.PI * 2;
const ez = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, on = (t, a, d = 0.4) => ez((t - a) / d), wav = (t, p, ph = 0) => Math.sin(TAU * t / p + ph);
const mixv = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
const track = (t, v0, keys) => { let v = v0; for (const [a, b, d = 0.4] of keys) v = mixv(v, b, on(t, a, d)); return v; };
const bump = (t, a, d = 0.34) => { const u = (t - a) / d; return u <= 0 || u >= 1 ? 0 : u < 0.4 ? ez(u / 0.4) : 1 - ez((u - 0.5) / 0.5); };
const DY = 330;                                          // the table's far edge lies at 970: a face has room over the bowl
// the bowl comes toward us: u 0 under the chin .. 1 in front of her (us)
const bowlAt = (u) => ({ x: 540, y: lerp(1120, 1265, u), k: lerp(42, 49, u) });

// he kneels behind the table: lap and legs end at its edge, only the collar hangs over it
const over = (v) => { const id = WL.uid("tb"); return `<clipPath id="${id}"><path d="M-60-60H1140V972H862L796,1200V1230H-60Z"/></clipPath><g clip-path="url(#${id})">${v}</g><path d="M864,976L804,1186" stroke="${WL.INK}" stroke-width="11" stroke-linecap="round"/>`; };
// her arm over the table: a short yellow sleeve, then a forearm that is far too long and his grey, and the hand on the bowl's rim. s = -1 screen left, 1 right
function reach(s, cuff, grip, t) {
  const Z = 0.5 * 470, a = s < 0 ? 72 : 108, d = a * Math.PI / 180, wr = [grip[0] - Math.cos(d) * Z * 0.52, grip[1] - Math.sin(d) * Z * 0.52], from = [cuff[0] - s * 34, cuff[1] - 168], g = M.dskin(2.4);
  const tube = (A, B, wa, wb, bow = 0) => { const q = Math.atan2(B[1] - A[1], B[0] - A[0]), n = [-Math.sin(q), Math.cos(q)], m = [(A[0] + B[0]) / 2 + n[0] * bow, (A[1] + B[1]) / 2 + n[1] * bow], w = (wa + wb) / 2, P = (p, o) => `${(p[0] + n[0] * o).toFixed(1)},${(p[1] + n[1] * o).toFixed(1)}`; return `M${P(A, wa)}Q${P(m, w)} ${P(B, wb)}L${P(B, -wb)}Q${P(m, -w)} ${P(A, -wa)}Z`; };
  const H = longHand({ x: wr[0], y: wr[1], ang: a + 1.2 * wav(t, 3, s), side: s, k: 470, size: 0.5, cold: 1, long: 0.9, fan: 5 }), arm = tube(cuff, wr, 40, 31, s * 9), knob = (r, f) => `<circle cx="${wr[0].toFixed(1)}" cy="${wr[1].toFixed(1)}" r="${r}" fill="${f}"/>`, id = WL.uid("ra"), at = (u, o) => { const q = Math.atan2(cuff[1] - from[1], cuff[0] - from[0]); return [lerp(from[0], cuff[0], u) - Math.sin(q) * o, lerp(from[1], cuff[1], u) + Math.cos(q) * o]; }, pt = (p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  const slv = `M${pt(at(1, 64))}Q${pt(at(0.5, 84))} ${pt(at(0.02, 76))}Q${pt(at(-0.5, 0))} ${pt(at(0.02, -76))}Q${pt(at(0.5, -80))} ${pt(at(1, -64))}Z`, rim = `M${pt(at(0.8, 72))}Q${pt(at(0.9, 0))} ${pt(at(0.8, -72))}L${pt(at(1.04, -66))}Q${pt(at(1.16, 0))} ${pt(at(1.04, 66))}Z`, kn = [0.05, 0.3, 0.55].map((u) => [-44, 0, 44].map((o) => `M${pt(at(u, o - 15))}L${pt(at(u + 0.1, o))}L${pt(at(u, o + 15))}`).join("")).join("");
  const ink = (q, w = 20) => `<path d="${q}" fill="none" stroke="${WL.INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
  return ink(arm) + knob(41, WL.INK) + H.ink + `<path d="${arm}" fill="${g[0]}"/><clipPath id="${id}"><path d="${arm}"/></clipPath><path clip-path="url(#${id})" d="${tube([cuff[0] + 26, cuff[1]], [wr[0] + 22, wr[1]], 20, 15)}" fill="${g[1]}" opacity=".55"/>` + knob(31, g[0]) + H.fill
    + ink(slv) + `<path d="${slv}" fill="${M.swe}"/><path d="${kn}" fill="none" stroke="${M.sweD}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` + ink(rim, 9) + `<path d="${rim}" fill="${M.sweD}"/>`;
}
// her shoulders over the table's edge
const shoulders = (y) => { const d = `M440,${y - 70}C400,${y + 6} 300,${y + 2} 262,${y + 66}C232,${y + 120} 226,${y + 200} 224,${y + 300}H856C854,${y + 200} 848,${y + 120} 818,${y + 66}C780,${y + 2} 680,${y + 6} 640,${y - 70}Z`; let k = ""; for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const X = 300 + i * 60 + (j % 2) * 30, Y = y + 62 + j * 52; k += `M${X - 14},${Y}L${X},${Y + 16}L${X + 14},${Y}`; } return `<path d="${d}" fill="${M.swe}" stroke="${WL.INK}" stroke-width="10" stroke-linejoin="round"/><path d="${k}" fill="none" stroke="${M.sweD}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`; };
// a soft shade on the cloth under a face or an arm that hangs over the table
const shade = (x, y, rx, ry, a = 0.34) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx}" ry="${ry}" fill="${M.checkD}" opacity="${a}"/>`;
const shake = (s, t, a) => { const q = t < a ? 0 : Math.exp(-(t - a) * 6) * 7; return q < 0.1 ? s : `<g transform="translate(${(q * Math.sin((t - a) * 70)).toFixed(2)} ${(q * Math.cos((t - a) * 57)).toFixed(2)})">${s}</g>`; };

// 3: the camera of shot 2 falls back: the same bent man, and under his face her bowl. His hand gives it to us while he says that he isn't hungry; his stomach answers; he looks at the food, then at us
export function bowlDad(t, x) {
  const c = x.cues, g = c.growl[1], push = on(t, x.t0 + 0.12, 0.66), R = WR.room("FACE", t, { bare: true }), b = { ...bowlAt(push), x: lerp(520, 462, push) }, up = g + 0.95, jolt = bump(t, g + 0.02, 0.5);
  const rim = [b.x + b.k * 6.6, b.y - b.k * 1.5 + DY + 2 * wav(t, 2.2) + 5 * jolt];
  const body = B.dadBody("kneelTable", { x: 700, y: 560 + 5 * wav(t, 3.4) + 10 * jolt, k: 560, light: -1, t, tableY: 975, near: { pose: "flat", grip: rim } });
  const H = body.at.headAt, h = dadHead({ ...H, x: 455 + 3 * wav(t, 4.1), y: 800 + 6 * wav(t, 3.4) + 16 * jolt, g: 1, seed: 1, t, light: -1, yaw: track(t, -24, [[g + 0.1, -16, 0.4], [up, -8, 0.5]]), roll: track(t, -26, [[g + 0.12, -20, 0.4], [up + 0.05, -30, 0.6]]) + 0.6 * wav(t, 3.7), pitch: track(t, 6, [[g + 0.08, 18, 0.3], [up, 7, 0.5]]) + 2 * jolt,
    look: track(t, [0.1, 0.45], [[g + 0.06, [0.25, 1], 0.16], [up - 0.05, [0.05, 0.25], 0.22]]), expr: { from: { name: "smile", ms: 1.1 }, to: { name: "smile", ms: 1.35, mw: 1.12, low: 0.2 }, u: on(t, up + 0.1, 0.5) }, talk: x.talk("L02", t), blink: bump(t, up - 0.12, 0.3) });
  const zo = 1 + 0.16 * ez((t - up + 0.05) / 0.7);   // he looks at us, and we come closer
  return `<g transform="translate(${(455 - 455 * zo).toFixed(2)} ${(900 - 900 * zo).toFixed(2)}) scale(${zo.toFixed(4)})">` + shake(WX.bowlShot({ t, u: x.u, growl: clamp((t - g) / 1.25), dy: DY, wall: R.back + R.mid, mid: shade(470, 1110, 300, 60) + over(h.back + body.back + body.front) + h.front, bowl: b, over: body.overTable }), t, g) + "</g>";
}

// 32: the same camera in the morning, and Josie sits where he sat
export function bowlJosie(t, x) {
  const c = x.cues, g = c.growlJosie, push = on(t, x.t0 + 0.05, 0.6), R = WR.room("FACE", t, { candles: { n: 0 }, farLights: 0 }), b = bowlAt(push), up = g + 0.95, jolt = bump(t, g + 0.02, 0.5);
  const was = [M.skin, M.skinS, M.skinL], gr = M.dskin(2.2); [M.skin, M.skinS, M.skinL] = was.map((v, i) => WL.mix(v, gr[i], 0.85));
  const ry = b.y - b.k * 2.6 + DY + 4 * jolt, dy = 4 * wav(t, 3.2) + 10 * jolt, k = 470;
  const q = kid("josie", "stoveBust", { act: "drop", x: 540, y: 880 + dy, k, t, seed: 1, sleeve: 1, cold: 1, near: { hide: true }, far: { hide: true } }, { expr: { from: "calm", to: "smallSmile", u: on(t, up + 0.1, 0.5) }, yaw: track(t, -8, [[up, -5, 0.5]]), roll: track(t, -3, [[g + 0.12, 0, 0.4], [up + 0.05, -14, 0.6]]), pitch: track(t, 15, [[g + 0.08, 20, 0.3], [up, 5, 0.5]]), look: track(t, [0, 0.9], [[g + 0.06, [0, 1], 0.16], [up - 0.05, [0, 0.05], 0.22]]), blink: Math.max(bump(t, up - 0.12, 0.3), 0.34 * (1 - on(t, up - 0.05, 0.2))), thin: 1 });
  [M.skin, M.skinS, M.skinL] = was;
  return shake(WX.bowlShot({ t, u: x.u, growl: clamp((t - g) / 1.25), dy: DY, wall: R.back + R.mid, behind: q.h.back + q.b.back + shoulders(868 + dy) + q.b.front + q.h.front, bowl: b, over: reach(-1, [b.x - 262, 1040 + dy], [b.x - b.k * 7, ry], t) + reach(1, [b.x + 262, 1040 + dy], [b.x + b.k * 7, ry], t) }), t, g);
}

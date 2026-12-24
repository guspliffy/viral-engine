// Hoichi: THE WARM PEOPLE (SB, 23 Dec 2026): shots 5, 6, 17-22, 30-33, 36-38. One function per view (STATE object -> svg), one keyed state per shot.
//   import { SHOTS, draw } from "./legend-ho-scene-warm.mjs";      draw(shot, t, x) -> svg (x = the board's kit). The board sets the mood first and lays grade, vignette, grain and captions over it.
//   All times come from x.cues / x.word / x.t0 / x.f0; pure functions of t. Numbers of the views: HP.VIEWS and CLIP/proof/combo.mjs.
//   In 5 and 32 his hands follow stroke clocks (playClock): the plectrum lands on the cue.
import * as HO from "./legend-ho-look.mjs";
import * as HP from "./legend-ho-plan.mjs";
import * as PO from "./legend-ho-porch.mjs";
import * as RM from "./legend-ho-room.mjs";
import * as HW from "./legend-ho-path.mjs";
import { resetIds, solved } from "./folklore/base/figure.mjs";
import { hoichi, hoichiState, makeHoichi } from "./folklore/cast/ho-hoichi.mjs";
import { lute } from "./folklore/cast/ho-lute.mjs";
import { boy, boyFoot } from "./folklore/cast/ho-boy.mjs";
import { priest, villager } from "./folklore/cast/ho-priest.mjs";
import * as T from "./folklore/cast/ho-together.mjs";
import { samurai } from "./folklore/cast/ho-samurai.mjs";
import { glove, GLOVE_POSES } from "./folklore/cast/ho-glove.mjs";
export const SHOTS = [5, 6, 17, 18, 19, 20, 21, 22, 30, 31, 32, 33, 36, 37, 38];

const V = HP.VIEWS, { clamp, lerp } = HO, { M, E } = HO, TAU = Math.PI * 2, n1 = (v) => Math.round(v * 10) / 10;
const ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, lin = (a, b, v) => clamp((v - a) / (b - a)), out = (a, b, v) => 1 - (1 - lin(a, b, v)) ** 3;
// keys(t, [t0, v0], [t1, v1], ...): eased from key to key
const keys = (t, ...K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], ss(K[i - 1][0], K[i][0], t)); return K.at(-1)[1]; };
const P3 = (a) => ({ x: a[0], y: a[1], k: a[2], ...(a[3] === undefined ? {} : { yaw: a[3] }) });
const both = (g) => (g.back ?? "") + (g.front ?? "") + (g.hands ?? "");
const cam = (o, svg) => `<g transform="${HP.cam(o)}">${svg}</g>`;
const veil = (a) => (a > 0.001 ? `<rect x="-90" y="-90" width="1260" height="2100" fill="${E.deep}" opacity="${n1(a * 100) / 100}"/>` : "");
// a soft dark behind a glass body, no edge: his lines and the signs stand out of a bright evening
const shade = (x, y, r, a, ry = 1.25, col = M.beamD) => { const id = HO.uid("sh"); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${r}" gradientTransform="translate(${n1(x)} ${n1(y)}) scale(1 ${ry})"><stop offset="0" stop-color="${col}" stop-opacity="${a}"/><stop offset=".55" stop-color="${col}" stop-opacity="${n1(a * 80) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><rect x="-90" y="-90" width="1260" height="2100" fill="url(#${id})"/>`; };
const glowAt = (x, y, r, a, col = E.earGlow) => { const id = HO.uid("gw"); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${n1(x)}" cy="${n1(y)}" r="${r}"><stop offset="0" stop-color="${col}" stop-opacity="${n1(a * 100) / 100}"/><stop offset=".45" stop-color="${col}" stop-opacity="${n1(a * 34) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><rect x="-90" y="-90" width="1260" height="2100" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
// the still place in whole px and the almost still samurai: keeps 5 and 6 under 700 KB
const whole = (svg) => svg.replace(/ d="[^"]+"/g, (d) => d.replace(/\d{2,}\.\d+/g, (v) => Math.round(+v)));
const onPorch = (view, t, o, outside, people, dark = "") => { const P = PO.porch(view, t, o ?? {}); if (/^EVE/.test(view)) { P.back = whole(P.back); P.mid = whole(P.mid ?? ""); P.front = whole(P.front ?? ""); } return P.back + dark + outside(P) + (P.mid ?? "") + people(P) + (P.front ?? "") + (P.air ?? ""); };
const none = () => "";
// the stroke clock: strokes of ho-hoichi.mjs come every .78 s of ITS time (the strings are crossed at .08); keyed so that stroke i lands on hits[i]. Smooth speed (monotone Hermite).
const curve = (t, K) => { if (t <= K[0][0]) return K[0][1]; if (t >= K.at(-1)[0]) return K.at(-1)[1]; const s = K.slice(1).map((q, i) => (q[1] - K[i][1]) / (q[0] - K[i][0])), m = K.map((_, i) => (i === 0 ? s[0] : i === K.length - 1 ? 0 : (2 * s[i - 1] * s[i]) / Math.max(1e-6, s[i - 1] + s[i]))); let i = 0; while (t > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h; return (2 * u ** 3 - 3 * u * u + 1) * K[i][1] + (u ** 3 - 2 * u * u + u) * h * m[i] + (-2 * u ** 3 + 3 * u * u) * K[i + 1][1] + (u ** 3 - u * u) * h * m[i + 1]; };
const STROKE = 0.78, HIT = 0.08;

// ================================================================ the views
// 5: he stands outside, against the light: his upper half lies in the shadow of the beam
const dusk = () => { const id = HO.uid("dk"); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(790 640) scale(330 640)"><stop offset="0" stop-color="${M.beamD}" stop-opacity=".4"/><stop offset=".55" stop-color="${M.beamD}" stop-opacity=".34"/><stop offset="1" stop-color="${M.beamD}" stop-opacity="0"/></radialGradient><rect x="440" y="-10" width="700" height="1300" fill="url(#${id})" style="mix-blend-mode:multiply"/>`; };
// 5: his face alone, lifted out of the brown: dodge keeps the black of mouth and eye hole
const coldFace = (q) => { const id = HO.uid("cf"), r = q.k; return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${n1(q.x)} ${n1(q.y + 0.08 * r)}) scale(${n1(0.34 * r)} ${n1(0.56 * r)})"><stop offset="0" stop-color="#5f7f8a"/><stop offset=".55" stop-color="#55737e"/><stop offset="1" stop-color="#000"/></radialGradient><ellipse cx="${n1(q.x)}" cy="${n1(q.y + 0.08 * r)}" rx="${n1(0.34 * r)}" ry="${n1(0.56 * r)}" fill="url(#${id})" style="mix-blend-mode:color-dodge"/>`; };
function eveA(t, s) {
  const A = V.EVE.A, m = samurai("STAND", { ...P3(A.sam), t, bubbles: false, crabs: { off: [0, 1, 2, 3, 4, 5, 7] }, head: { pitch: s.nod, roll: s.roll, dy: s.dy, jaw: 0.86 } }), h = hoichi("play", { ...P3(A.hoichi), t: s.clock, strength: s.strength, head: { expr: "play", yaw: s.turn, roll: s.tilt } });
  return onPorch("EVE.A", t, { drips: [[700, 1010], [905, 1060]], floor: 1500 }, () => whole(both(m)) + dusk() + coldFace(m.at.head), () => h.svg.replace(/ d="[^"]+"/g, (d) => d.replace(/\d{2,}\.\d+/g, (v) => Math.round(v * 2) / 2)));
}
// 6: in a bow the knees stay and the head goes down (a figure is held by its head): how far, measured on the skeleton
const BOW = { P: null }, bowDip = (o, s, rest = "collar") => { BOW.P ??= makeHoichi({ wear: "robe", sleeve: "long" }); const at = (pose, lean, head) => { const q = hoichiState(BOW.P, pose, { ...o, lean, head }), J = solved(q.st).J, a = q.cam.px(J.head), b = q.cam.px(J.pelvis); return [a[0] - b[0], a[1] - b[1]]; }, a = at(rest, 0, rest === "collar" ? { ...s.head, yaw: 0 } : s.head), b = at(s.pose, s.lean, s.head); return [b[0] - a[0], b[1] - a[1]]; };
function eveB(t, s) {
  const B = V.EVE.B, m = samurai("STAND", { x: s.samX, y: -760, k: 410, yaw: -34, t, floorY: 2150, bubbles: false, crabs: { off: [0, 1, 2, 3, 5, 6, 7] }, armR: { to: s.glove, hand: "rest", u: s.open, toPose: "open", glow: 0 } });
  const own = { ...P3(B.hoichi), t: s.clock, strength: 0.6 }, dip = s.bow > 0 ? bowDip(own, s) : [0, 0];
  const h = hoichi(s.pose, { ...own, x: own.x + dip[0], y: own.y + dip[1], lean: s.lean, head: s.head });
  return onPorch("EVE.B", t, {}, none, () => h.svg + whole(both(m)));
}
// 17
function wristA(t, s) { const P = RM.room("WRIST.A", t, {}), f = T.wristWipe({ x: V.WRIST.A.wrist[0], y: V.WRIST.A.wrist[1], t, wipe: s.wipe, back: s.back }); return P.back + f.svg + P.front + P.air; }
const table = (x, y) => `<path d="M${x} ${y - 26}L1200 ${y - 40}V${y + 34}L${x - 34} ${y + 30}Z" fill="${M.wood}" stroke="${E.ink}" stroke-width="9" stroke-linejoin="round"/><path d="M${x - 34} ${y + 30}L1200 ${y + 34}V${y + 74}H${x - 26}Z" fill="${M.floorD}" stroke="${E.ink}" stroke-width="9" stroke-linejoin="round"/><path d="M${x + 30} ${y + 74}V2000H${x + 86}V${y + 74}Z" fill="${M.floorD}" stroke="${E.ink}" stroke-width="9"/><path d="M${x + 40} ${y + 4}L1200 ${y - 4}" stroke="${M.floorD}" stroke-width="4" opacity=".6"/>`;
function wristB(t, s) {
  const B = V.WRIST.B, P = RM.room("WRIST.B", t, { lean: s.lean }), h = hoichi("sit", { ...P3(B.hoichi), t, lute: false, breath: s.breath, swallow: s.swallow, head: { expr: { from: "fade", to: "fade", u: s.fade }, eu: s.fade, pitch: s.pitch, yaw: s.yaw }, light: { from: B.lamp } }), p = priest("sit", { ...P3(B.priest), t, light: { kind: "lamp", from: B.lamp, a: 1 }, head: { talk: s.talk, look: [0.5, 0.1], pitch: s.pNod, roll: 2 } });
  return P.back + p.svg + h.svg + table(720, 1462) + P.front + P.air;
}
// 18: close = B (his chest)
function paint(t, s) {
  const q = V.PAINT, c = s.close, H = c ? q.B.hoichi : q.hoichi;
  const f = T.paintBoth({ ...P3(H), t, hoichi: { write: s.write, head: { expr: s.expr ?? "calm", pitch: s.pitch ?? 0, roll: s.roll ?? 0 } }, ...(c ? { priestAt: [-10, 690], boyAt: s.boyAt, boyK: 380, boyTo: s.boyTo } : { priestAt: q.priest, boyAt: q.boy }), boy: { lean: s.lean ?? 0, head: { expr: s.boyExpr ?? "busy", pitch: s.boyUp ?? 0, look: s.boyLook ?? [0, 0] } }, stroke: 0.085 });
  return onPorch(c ? "PAINT.B" : "PAINT", t, { pass: s.pass }, none, () => f.svg, c ? shade(500, 1300, 620, 0.5) : "");
}
// 19
function tickleA(t, s) {
  const A = V.TICKLE.A, f = T.tickle({ ...P3(A.hoichi), t, u: s.u, boyAt: A.boy, boyTo: s.boyTo, hoichi: { jump: s.jump, ears: { glow: s.glow, twitch: s.twitch }, head: { talk: s.talk, ...(s.head ?? {}) } }, boy: { lean: s.lean, head: s.boyHead } }), p = priest("tie", { ...P3(A.priestFar), t });
  return onPorch("TICKLE.A", t, {}, () => p.svg, () => f.svg, shade(400, 1000, 520, 0.42, 1.3, HO.mix(M.beamD, E.deep, 0.4)));
}
// 20
function tickleB(t, s) {
  const B = V.TICKLE.B, f = T.tickle({ x: 440, y: B.hoichi[1], k: 540, yaw: -24, t, u: 1, on: "cheek", v: s.v, boyTo: s.boyTo, boyAt: [905, 1090], boyK: 430, hoichi: { writeCheek: s.v, jump: 0.35 * s.laugh, ears: { glow: s.glow }, head: { expr: { from: "smile", to: "laugh", u: s.laugh }, roll: -9 * s.laugh - 2 * (1 - s.laugh) + 0.8 * s.laugh * Math.sin(t * 13) } }, boy: { lean: s.lean, stroke: s.stroke, head: s.boyHead } });
  return onPorch("TICKLE.B", t, {}, none, () => f.svg, shade(430, 1000, 600, 0.6, 1.3, HO.mix(M.beamD, E.deep, 0.55)));
}
// 21
const runner = (b) => boy("run", { x: b.x, y: b.y, k: b.k, yaw: b.yaw, t: b.t, brush: true }).svg;   // b.t = seconds since the cut: the run of the base ends after 90 hh
function calledA(t, s) {
  const p = priest("call", { x: s.priest[0], y: s.priest[1], k: s.priest[2], yaw: s.priest[3], t, u: s.call, bag: true, head: { talk: s.talk } }), w = villager("point", { x: s.man[0], y: s.man[1], k: s.man[2], yaw: s.man[3], t, u: s.point, breath: 2, head: { talk: s.manTalk, expr: "breathless" } });
  return onPorch(s.near ? "CALLED.A2" : "CALLED.A", t, {}, none, () => w.svg + p.svg + (s.boy ? runner(s.boy) : ""));
}
function calledB(t, s) {
  const h = hoichi("kneel", { ...P3(V.CALLED.B.hoichi), t, wear: "loin", write: 1, breath: s.breath, ears: { glow: s.glow, twitch: s.twitch }, head: { expr: s.expr, yaw: s.yaw, pitch: s.pitch } }), L = lute({ x: 850, y: 1590, len: 400, ang: -24, squash: 0.62, t });
  return onPorch("CALLED.B", t, { gate: s.gate, fireflies: 1, outAt: s.outAt }, none, () => L.svg + h.svg, veil(0.14 * s.dusk));
}
// 22
function backA(t, s) {
  const G = HW.path("BACK.A", t, { run: s.run, lantern: s.lantern }), b = boy(s.pose, { ...P3(V.BACK.A.boy), t: s.clock ?? t, u: s.u, drop: s.drop ?? 0, brush: { drip: 0.8 }, head: s.head });
  return G.back + veil(0.06) + G.mid + b.svg + G.front + G.light;
}
function backFoot(t, s) { const G = HW.path("BACK.foot", t, { ink: s.ink }), f = boyFoot({ x: V.BACK.foot[0], y: V.BACK.foot[1], k: 900, u: s.u }); return G.back + G.mid + f.svg + G.front + G.light; }
function backB(t, s) { const G = HW.path("BACK.B", t, { run: s.run, lantern: s.lantern }), b = boy("run", { x: s.x, y: s.y, k: s.k, yaw: s.yaw, t: s.clock, speed: 1.05, brush: false, breath: 2, head: { expr: "horror", pitch: -3 } }); return G.back + veil(0.06) + G.mid + b.svg + G.front + G.light; }
// 30
function mornA(t, s) {
  const A = V.MORN[s.near ? "A2" : "A"], f = T.hugMorning({ ...P3(A.hoichi), x: A.hoichi[0] + (s.near ? 62 : 0), t, u: s.u, v: s.v, boyAt: A.boy, priestAt: A.priest, hoichi: { head: { expr: s.expr, yaw: s.yaw, pitch: s.pitch ?? 0 } }, boy: { head: { talk: s.boyTalk } } });
  return onPorch(s.near ? "MORN.A2" : "MORN.A", t, {}, none, () => f.svg);
}
// 31: hand 0..1 comes up to the bandage and stops before it
function mornB(t, s) {
  const Q = V.MORN[s.near ? "B2" : "B"].hoichi, k = Q[2], h = hoichi("sit", { ...P3(Q), t, bandage: 1, lute: false, handScale: 0.85, breath: s.breath, head: { yaw: s.yaw, roll: s.roll, pitch: s.pitch, ...(s.near ? { blink: s.blink } : {}), expr: { from: "wrong", to: "wrong", u: s.fade }, eu: s.fade, lag: s.lag }, ...(s.hand > 0 ? { armL: { to: [Q[0] + 0.5 * k, Q[1] + 0.27 * k + 5 * Math.sin(t * 5)], aim: [-0.12, -0.95], hand: "relax", z: 0.35, u: s.hand } } : {}) });
  return onPorch(s.near ? "MORN.B2" : "MORN.B", t, {}, none, () => h.svg);
}
// 32
function pourA(t, s) {
  const A = V.POUR.A, own = { ...P3(A.hoichi), t: s.clock, strength: s.strength }, dip = bowDip(own, { ...s, pose: "play", head: { roll: 0 } }, "play"), h = hoichi("play", { ...own, x: own.x + dip[0], y: own.y + dip[1], lean: s.lean, bandage: 1, sleeve: "long", wet: 0.2, lute: { broken: 1, hang: s.hang, pluck: s.pluck }, head: { expr: "numb", blink: 0, lag: s.lag, roll: s.roll, pitch: s.pitch } }), p = priest("flinch", { x: 765, y: 830, k: 196, yaw: -40, t, u: s.fp }), b = boy("flinch", { x: 930, y: 1130, k: 178, yaw: -45, t, u: s.fb });
  return onPorch("POUR.A", t, {}, none, () => p.svg + b.svg + h.svg);
}
function pourB(t, s) {
  const h = hoichi("cheek", { ...P3(V.POUR.B.hoichi), x: 400, t, u: s.down, bandage: 1, sleeve: "long", lute: { broken: 1, print: s.print, place: { c: [0.94, 1.0, 0.05], ax: [0.2, 0.98, 0], n: [-0.5, 0.02, 0.85] } }, armR: { to: [420, 2060], z: 0.4 }, armL: { to: s.feel, z: 0.45, hand: "chest", aim: [-0.5, -0.85] }, head: { expr: "numb", blink: s.blink, tear: s.tear, oneTear: true } });
  return onPorch("POUR.B", t, {}, none, () => h.svg);
}
// 33
function awake(t, s) {
  const Q = V.AWAKE.hoichi, P = RM.room("AWAKE", t, {}), h = hoichi("lie", { x: Q[0], y: Q[1], k: Q[2], yaw: 0, tilt: 0, t, wear: "under", bandage: 1, lieRoll: -14, breath: s.breath, ears: { glow: s.glow }, head: { yaw: s.yaw, pitch: s.pitch, look: s.look, blink: s.blink, expr: s.expr } });
  return P.back + h.svg + glowAt(...(s.yaw > 0 ? h.at.earL : h.at.earL), 190, 0.5 * s.glow) + P.front + P.air;
}
// 36, 37: drops burst on the bare arm
function splash(t, a, b, k, amount) { if (amount <= 0) return ""; let g = ""; for (let i = 0; i < 9; i++) { const T0 = 0.34, q = t / T0 + i * 0.37, c = Math.floor(q), u = q - c, w = HO.hash(i * 5.3 + c * 2.7), x = lerp(a[0], b[0], w), y = lerp(a[1], b[1], w) - 0.1 * k; if (u < 0.35) { const v = u / 0.35; g += `<path d="M${n1(x + 3)} ${n1(y - (1 - v) * 150 - 46)}L${n1(x)} ${n1(y - (1 - v) * 150)}" stroke="${E.water}" stroke-width="4" stroke-linecap="round" opacity=".8"/>`; } else { const v = (u - 0.35) / 0.65, r = (0.05 + 0.1 * v) * k; for (const d of [-1, -0.25, 0.7]) g += `<circle cx="${n1(x + d * r * 1.25)}" cy="${n1(y - r * (1.1 - Math.abs(d) * 0.5) * 4 * v * (1 - v) * 1.4)}" r="${n1(4.6 * (1 - 0.6 * v))}" fill="${E.water}" opacity="${n1((1 - v) * 10) / 10}"/>`; } } return `<g opacity="${amount}">${g}</g>`; }
// the last signs run off the arm: a few long black threads that grow out of the marks, let go and drip; a wet light on each, so they are seen against the night
function threads(t, a, b, k, wash) { let g = ""; for (let i = 0; i < 5; i++) { const c = wash * 1.75 - 0.17 * [1, 3, 0, 4, 2][i], u = c > 1 ? c - 1 + 0.35 : c; if (u <= 0.02 || u >= 1) continue; const w = 0.4 + 0.72 * (i + 0.5) / 5, x = lerp(a[0], b[0], w), y = lerp(a[1], b[1], w) + 0.085 * k, top = y + 1.3 * k * Math.max(0, u - 0.5) ** 2, l = k * 0.86 * Math.min(u, 0.62), wv = (v) => 0.016 * k * Math.sin(v * 5 + i * 2 + t * 2.4) * v, r = 0.031 * k * (1 - 0.35 * u), Q = [[0, u < 0.5 ? 1.5 : 0.3], [0.12, 0.8], [0.4, 0.55], [0.75, 0.6], [0.9, 1.15], [1, 0.8]].map(([v, q]) => [x + wv(v), top + l * v, r * q]), op = n1(10 * Math.min(1, 2.6 * (1 - u))) / 10;
  const z = Q.at(-1), d = `M${Q.map((p) => `${n1(p[0] - p[2])} ${n1(p[1])}`).join("L")}Q${n1(z[0])} ${n1(z[1] + 2.4 * r)} ${n1(z[0] + z[2])} ${n1(z[1])}L${Q.slice(0, -1).reverse().map((p) => `${n1(p[0] + p[2])} ${n1(p[1])}`).join("L")}Z`, dr = ((t * 1.7 + i * 0.43) % 1), dy = z[1] + 0.06 * k + 0.32 * k * dr * dr;
  g += `<g opacity="${op}"><path d="${d}" fill="${E.mark}" stroke="${E.mark}" stroke-width="3" stroke-linejoin="round"/><path d="M${n1(Q[2][0] - Q[2][2] * 0.4)} ${n1(Q[2][1])}L${n1(Q[4][0] - Q[4][2] * 0.4)} ${n1(Q[4][1])}" stroke="${E.water}" stroke-width="3" stroke-linecap="round" opacity=".55"/><ellipse cx="${n1(z[0])}" cy="${n1(dy)}" rx="${n1(0.02 * k)}" ry="${n1(0.032 * k)}" fill="${E.mark}" opacity="${n1((1 - dr) * 10) / 10}"/></g>`; } return g; }
function begA(t, s) {
  const f = T.holdBack({ x: 360, y: 660, k: 360, t, tug: s.tug, low: 0.82, boyAt: [590, 1300], hoichi: { washOff: s.wash, head: { expr: s.expr, yaw: s.yaw, pitch: s.pitch, blink: 0 } }, boy: { head: { talk: s.shout } } }), h = f.at.hoichi;
  return onPorch("BEG.A", t, {}, none, () => glowAt(lerp(h.elbowL[0], h.wristL[0], 0.8), h.wristL[1] + 40, 400, 0.6, HO.mix(E.water, E.deep, 0.25)) + f.svg + threads(t, h.elbowL, h.wristL, 330, s.wash) + splash(t, h.elbowL, h.gripL, 330, 1));
}
function begB(t, s) {
  const B = V.BEG.B, f = T.beg({ ...P3(B.hoichi), t, tug: s.tug, stroke: s.stroke, off: s.off, boyAt: [760, 1150], hoichi: { sleeve: "long", head: { expr: s.expr, yaw: s.yaw, pitch: s.pitch } }, boy: { head: s.boyHead ?? {} } });
  return onPorch("BEG.B", t, {}, none, () => f.svg);
}
// 38: glove under, he, glove over. The palm looks up; three moments of one hand: it waits, the three fingers come up round his hand, the thumb closes last. A plate lies over his hand once it stands higher than his hand is thick
const TAKE = { c: [2, 10, 14], sp: 9, th: [60, 8], face: 104, tilt: 6, grip: [0.36, 0, -0.1] };
Object.assign(GLOVE_POSES, { takeWait: TAKE, takeFingers: { ...TAKE, c: [40, 52, 36], sp: 6 }, takeShut: { ...TAKE, c: [43, 55, 39], sp: 5, th: [60, 27] } });
function taken(t, s) {
  const q = V.TAKEN;
  const g = glove(s.thumb > 0 ? "takeFingers" : "takeWait", { x: s.glove[0], y: s.glove[1], ang: 184, side: -1, k: 540, to: s.thumb > 0 ? "takeShut" : "takeFingers", u: s.thumb > 0 ? s.thumb : s.fingers, split: 0.09 * 540, t, from: [s.glove[0] + 430, s.glove[1] - 180], drip: true, floorY: 1900 });
  const h = hoichi("give", { ...P3(q.hoichi), t, u: s.laid, bandage: 1, sleeve: "long", breath: s.breath, lute: { broken: 1, back: 1 }, head: { expr: s.expr, talk: s.talk, pitch: s.pitch, yaw: s.yaw }, armR: { to: [g.at.palm[0] - 45, g.at.palm[1]], z: 0.62, aim: [0.97, 0.12], pole: [0.5, -1, -0.1], u: s.laid, via: [0.3, -0.35, 0.3] } });
  return onPorch("TAKEN", t, {}, none, () => g.under + (s.fingers >= 0.07 ? h.svg + g.over : g.over + h.svg + (s.fingers > 0.001 ? `<g opacity="${(s.fingers / 0.07).toFixed(2)}">${g.over}</g>` : "")) + (s.laid > 0.8 ? glowAt(h.at.gripR[0], h.at.gripR[1], 170, 0.3 * ss(0.8, 1, s.laid), HO.mix(E.earGlow, M.skinL, 0.4)) : ""));
}

// ================================================================ the shots
const S = {
  5(t, x) {
    const C = x.cues, w = x.word("L05", "happy.") ?? x.t1 - 0.45, d = x.t1 - x.t0;
    const s = { clock: t, strength: 0.72, nod: 12 + 22 * ss(w - 0.8, x.t1 + 0.1, t) + 0.8 * Math.sin(t * 1.1), roll: 7 + 5 * ss(w - 0.6, x.t1 + 0.2, t), dy: 7 * Math.exp(-Math.max(0, t - C.clank) * 6) * Math.cos((t - C.clank) * 22) * (t > C.clank ? 1 : 0), turn: 5 * Math.sin(t * 1.7), tilt: 4 * Math.sin(t * 2.01) };
    return cam({ z: lerp(1, 1.075, (t - x.t0) / d), at: [560, 900], d: [0, 0] }, eveA(t, s));
  },
  6(t, x) {
    const C = x.cues, stop = C.luteStops + 0.08, c0 = C.luteStops + 0.12, c1 = C.collar[1] + 0.02, b0 = C.bow[0] - 0.05, b1 = C.bow[1] + 0.05;
    const clock = t < stop ? t : t < c1 ? stop + 0.05 * (1 - Math.exp(-(t - stop) / 0.05)) : stop + 0.05 + (t - c1);   // the hand on the strings stops dead, he holds his breath, then goes on
    const pose = t < c1 + 0.001 ? { from: "play", to: "collar", u: lin(c0, c1, t) } : { from: "collar", to: "bow", u: lin(b0, b1, t) };
    const turn = ss(C.luteStops, C.luteStops + 0.42, t), bow = ss(b0, b1, t);
    const s = { clock, pose, bow: t < c1 + 0.001 ? 0 : bow, lean: 5 * bow, head: { yaw: 20 * turn - 13 * bow, pitch: -9 * turn + 9 * bow, roll: 5 * turn * (1 - bow), expr: t < c0 + 0.25 ? { from: "play", to: "wonder", u: lin(C.luteStops, c0 + 0.2, t) } : { from: "wonder", to: "noble", u: lin(c0 + 0.3, c1, t) } }, samX: 1080 - 22 * ss(x.t0, x.t1, t), glove: [850 + 20 * ss(b0, b1, t), 1010 - 125 * ss(b0 - 0.1, b1 - 0.1, t) + 12 * Math.sin(t * 1.2)], open: ss(b0 + 0.35, x.t1 + 0.25, t) };
    return cam({ z: lerp(1.0, 1.05, x.u), at: [520, 960], d: [-14 * x.u, 0] }, eveB(t, s));
  },
  17(t, x) {
    const C = x.cues; if (x.framing !== "B") return cam({ z: lerp(1, 1.09, lin(x.f0, x.f1, t)), at: [600, 1010] }, wristA(t, { wipe: lin(C.wipe[0] - 0.12, C.wipe[1], t), back: lin(C.printBack[0] - 0.34, C.printBack[1] + 0.05, t) }));
    const [a, b] = C.smileGoes, f = lin(a, b, t);
    const s = { fade: f, breath: 0.8 * (1 - ss(b - 0.5, b, t)), swallow: lin(b - 0.25, b + 0.3, t), pitch: 6 * ss(a + 0.9, b, t), yaw: -6 * ss(x.f0, x.f0 + 0.6, t) + 9 * ss(a + 1.1, b, t), talk: x.talk("L16", t), pNod: 4 * ss(x.word("L16", "theirs") - 0.1, x.word("L16", "forever.") + 0.15, t), lean: 0.4 * Math.sin(t * 1.3) };
    return cam({ z: lerp(1, 1.09, lin(x.f0, x.f1, t)), at: [610, 940] }, wristB(t, s));
  },
  18(t, x) {
    const C = x.cues, [p0] = C.paint, [c0, c1] = C.chest;
    if (x.framing !== "B") { const u = lin(x.f0, x.f1, t); return cam({ z: lerp(1, 1.05, u), at: [430, 1000] }, paint(t, { write: 0.15 + 0.23 * lin(p0, x.f1, t), pitch: 2 * Math.sin(t * 1.3) })); }
    const w = keys(t, [x.f0, 0.38], [c0, 0.43], [x.word("L17", "can't"), 0.5], [c1, 0.8]), gape = ss(c1 - 0.55, c1 - 0.15, t);
    const s = { close: true, write: w, expr: { from: "calm", to: "smile", u: gape }, pitch: 4 * ss(x.f0, c0, t), roll: 3 * gape, boyAt: [930, 1010], boyTo: [lerp(lerp(640, 590, ss(x.f0, c0 + 0.3, t)), 668, gape), lerp(lerp(1210, 1270, ss(x.f0, c0 + 0.3, t)), 1400, gape)], lean: -14 * gape, boyExpr: { from: "busy", to: "gape", u: gape }, boyUp: -6 * gape, boyLook: [0, 0.4 * (1 - gape)], pass: { x: 500, y: 1240, u: lin(c1 - 0.75, x.t1 + 0.12, t) } };
    return cam({ z: lerp(1, 1.06, lin(x.f0, x.f1, t)), at: [520, 1150] }, paint(t, s));
  },
  19(t, x) {
    const C = x.cues, k = C.tickle, u = lin(k, k + 0.3, t), go = ss(x.t0 + 0.35, C.brushAt, t), dec = Math.exp(-Math.max(0, t - k - 0.2) * 2.2), on = u > 0 ? 1 : 0;
    const s = { u, jump: on * ss(k, k + 0.1, t) * (0.45 + 0.55 * dec) * (0.85 + 0.15 * Math.sin(t * 13)), glow: 0.5 + 0.5 * ss(x.t0, x.t0 + 0.7, t), twitch: ss(C.brushAt, k, t) * (1 - u), talk: x.talk("L19", t), lean: 5 * ss(C.brushAt - 0.3, k, t) - 9 * u, near: go };
    return cam({ z: lerp(1, 1.06, x.u) + 0.012 * on * dec * Math.sin(u * Math.PI), at: [560, 900] }, tickleA(t, { ...s, boyTo: go < 1 ? earWay(t, go) : undefined }));
  },
  20(t, x) {
    const C = x.cues, wv = keys(t, [x.t0, 1], [C.wave[1] - 0.12, 1], [C.cheek[0], 0]), w = Math.sin((t - x.t0) * 8.6), v = lin(C.cheek[0], C.cheek[1], t), base = CHEEK(v);
    const s = { v, laugh: keys(t, [x.t0, 1], [C.wave[1], 0.75], [C.cheek[1], 0.35], [x.t1, 0.1]), glow: 0.75 + 0.25 * ss(C.cheek[0], x.t1, t), lean: -10 * wv, stroke: 0.05 * (1 - wv), boyTo: [lerp(base[0], 660 + 78 * w, wv), lerp(base[1], 1190 - 46 * Math.abs(w), wv)], boyHead: { expr: { from: "busy", to: "proud", u: Math.max(wv, 0.9 * (x.talk("L20", t) > 0.05 ? 0.5 : 0)) }, talk: x.talk("L20", t), roll: -7 * wv + 3 * w * wv, look: [0, 0.2 * (1 - wv)] } };
    return cam({ z: lerp(1, 1.07, x.u), at: [600, 960] }, tickleB(t, s));
  },
  21(t, x) {
    const C = x.cues, W = (q) => x.word("L21", q), talk = x.talk("L21", t);
    if (x.framing === "A") { const u = lin(C.jumpUp - 0.05, x.f1 + 0.5, t), K = 1 / lerp(1 / 430, 1 / 250, u ** 0.85), k = 0.92 * K; return cam({ z: lerp(1, 1.05, lin(x.f0, x.f1, t)), at: [600, 860] }, calledA(t, { priest: [350, 760, 230, 25], man: [870, 750, 200, -24], call: lin(x.f0 - 0.7, x.f0 + 0.45, t), point: lin(W("Somebody") - 0.1, W("died,"), t), talk, manTalk: 0, boy: t > C.jumpUp - 0.05 ? { x: lerp(330, 610, u), y: 900 + 4.09 * K - 3.65 * k + 760 * (1 - ss(-0.04, 0.36, u)), k, yaw: 160, t: t - x.f0 } : null })); }
    if (x.framing === "A2") { const u = lin(x.f0 - 0.3, x.f1 + 0.4, t); return cam({ z: lerp(1, 1.06, lin(x.f0, x.f1, t)), at: [620, 800] }, calledA(t, { near: true, priest: [560, 720, 340, 20], man: [900, 800, 280, -35], call: 1, point: 1, talk, manTalk: 0, boy: { x: lerp(20, 270, u), y: lerp(1560, 1230, u), k: lerp(400, 290, u), yaw: 152, t: t - x.t0 } })); }
    const d = ss(C.dusk[0], C.dusk[1], t), end = W("sound.");
    return cam({ z: lerp(1.16, 1.0, ss(x.f0 - 0.3, x.t1 + 0.4, t)), at: [540, 1080] }, calledB(t, { dusk: d, gate: 1 - lin(C.gateShut - 0.42, C.gateShut, t) ** 2, glow: 0.45 + 0.55 * d, twitch: ss(C.gateShut, C.gateShut + 0.08, t) * (1 - ss(C.gateShut + 0.15, C.gateShut + 0.5, t)), breath: 0.8, expr: { from: "smile", to: "held", u: lin(C.gateShut, end, t) }, yaw: keys(t, [x.f0, 16], [C.gateShut + 0.15, 20], [end, 0]), pitch: keys(t, [W("not"), 0], [W("sound.") + 0.1, 7], [x.t1, 0]), outAt: [C.gateShut + 0.1, x.t1 - 0.25] }));
  },
  22(t, x) {
    const C = x.cues, runA = 0.9 * (t - x.t0);
    if (x.framing === "A") return cam({ z: lerp(1, 1.05, lin(x.f0, x.f1, t)), at: [500, 930] }, backA(t, { pose: "trot", run: runA, head: { expr: "proud", roll: 3 * Math.sin(t * 9) } }));
    if (x.framing === "foot") return cam({ z: lerp(1.6, 1.72, lin(x.f0, x.f1, t)), at: [530, 1170], d: [0, -40] }, backFoot(t, { u: lin(C.drop - 0.14, x.f1 + 0.05, t), ink: 1 + 0.4 * lin(x.f0, x.f1, t) }));
    if (x.framing === "A2") {   // he looks up from the foot, his hand is already on its way to the ear, the face falls and stays
      const e0 = C.lookDown - 0.32, e1 = C.ownEar + 0.28, up = ss(C.lookDown, C.ownEar + 0.06, t), h = ss(C.ownEar, C.ownEar + 0.22, t), froze = t - e1;
      const s = { pose: "ear", u: lin(e0, e1, t), run: 0.9 * (x.f0 - x.t0), drop: lin(C.brushFalls, C.brushFalls + 0.55, t), head: { expr: { from: "puzzled", to: "horror", u: h }, pitch: 26 * (1 - up), look: [0, 0.6 * (1 - up)], talk: x.talk("L22", t), blink: 0, roll: froze > 0 ? 0.6 * Math.sin(t * 27) : 0 } };
      return cam({ z: 1.14 + 0.24 * ss(C.ownEar - 0.1, x.f1, t), at: [520, 830], d: [20, 90] }, backA(t, s));
    }
    const u = lin(x.f0, x.f1, t), k = lerp(270, 520, u ** 1.5);
    return cam({ z: 1.02, at: [520, 960], d: [4 * Math.sin(t * 31), 7 * Math.sin(t * 25)] }, backB(t, { run: 2.6 * (t - x.f0) + 1, lantern: { x: 840, y: 760, k: lerp(0.8, 0.42, u) }, x: lerp(510, 400, u), y: lerp(900, 985, u ** 1.5), k, yaw: 4, clock: t - x.f0 }));
  },
  30(t, x) {
    const near = x.framing === "A2", late = lin(x.t0 + 0.75, x.t0 + 1.35, t), mum = clamp(0.5 + 0.6 * Math.sin(t * 8.3) * Math.sin(t * 2.7 + 1));
    const s = { near, u: near ? 1 : 0.55 + 0.45 * lin(x.t0 - 0.1, x.t0 + 0.6, t), v: near ? 1 : lin(x.t0 + 0.35, x.t0 + 1.55, t), expr: near ? { from: "joy", to: "wait", u: lin(x.f0 + 0.35, x.f1 - 0.1, t) } : { from: "wait", to: "joy", u: late }, yaw: near ? keys(t, [x.f0, 0], [x.f0 + 0.55, 0], [x.f1, -10]) : 5 * Math.sin(t * 1.4), pitch: near ? 0 : 3 * ss(x.t0 + 0.6, x.t0 + 1.2, t), boyTalk: 0.8 * mum };
    return cam({ z: near ? lerp(1, 1.03, lin(x.f0, x.f1, t)) : lerp(1, 1.05, lin(x.f0, x.f1, t)), at: near ? [60, 900] : [520, 900] }, mornA(t, s));
  },
  31(t, x) {
    const C = x.cues, near = x.framing === "B2", yaw = keys(t, [x.t0, 0], [C.turnL, 0], [C.turnL + 0.45, -26], [C.turnR, -26], [C.turnR + 0.6, 27], [C.turnBack, 27], [C.turnBack + 0.5, 0]), yl = keys(t - 0.17, [x.t0, 0], [C.turnL, 0], [C.turnL + 0.45, -26], [C.turnR, -26], [C.turnR + 0.6, 27], [C.turnBack, 27], [C.turnBack + 0.5, 0]);
    const s = { near, yaw, roll: 0.13 * yaw, pitch: keys(t, [C.turnL, 0], [C.turnL + 0.4, -3], [C.turnBack, -3], [C.turnBack + 0.7, 5]), lag: [-(yaw - yl) * 0.012, 0.02 * Math.sin(t * 1.5)], fade: keys(t, [C.turnL + 0.5, 0], [C.turnR, 0.3], [C.turnR + 0.7, 0.42], [C.turnBack, 0.66], [C.turnBack + 0.6, 1]), breath: 0.7 * (1 - ss(C.turnBack, C.turnBack + 0.4, t)), blink: Math.exp(-(((t - C.turnBack - 0.12) / 0.07) ** 2)), hand: near ? 0.42 + 0.58 * lin(C.handToBandage - 0.4, x.t1 - 0.12, t) : 0 };
    return cam({ z: lerp(1, 1.06, lin(x.f0, x.f1, t)), at: [540, 960] }, mornB(t, s));
  },
  32(t, x) {
    const C = x.cues, K = C.strike;
    if (x.framing !== "B") {
      const clock = 40 * STROKE + curve(t, [[K[0] - 0.3, -0.34], ...K.map((q, i) => [q, i * STROKE + HIT]), [x.f1 + 0.1, 2 * STROKE + 0.5]]), hit = (d, r) => Math.max(...K.map((q, i) => (t < q + d ? 0 : ss(q + d, q + d + 0.27, t) * (1 - 0.5 * ss(q + d + 0.27, q + d + r + 0.12, t)) * [0.6, 0.8, 1][i]))), ring = K.reduce((a, q, i) => (t >= q - 0.02 ? [0.55, 0.75, 1.3][i] * Math.exp(-(t - q) * 2.6) : a), 0), fly = K.reduce((a, q, i) => (t >= q ? [30, 42, 128][i] * Math.exp(-(t - q) * [3.4, 3.4, 2.6][i]) * Math.sin((t - q) * [17, 17, 15][i]) : a), 0);
      const up = ss(K[2] - 0.26, K[2] - 0.08, t) * (1 - ss(K[2] - 0.08, K[2] + 0.07, t)), dn = ss(K[2] - 0.08, K[2] + 0.07, t) * (1 - 0.55 * ss(K[2] + 0.12, K[2] + 0.5, t)), jolt = [0, 1].reduce((a, i) => Math.max(a, ss(K[i] - 0.06, K[i] + 0.06, t) * (1 - ss(K[i] + 0.08, K[i] + 0.34, t))), 0);   // the third one with the whole upper body: back, then down into the strings
      return cam({ z: lerp(1.08, 1.16, lin(x.f0, x.f1, t)) + 0.01 * ring, at: [600, 1080] }, pourA(t, { clock, strength: keys(t, [K[0], 0.7], [K[1], 0.85], [K[2] - 0.1, 1.45]), lean: -9 * up + 17 * dn + 3 * jolt, roll: -5 * up + 7 * dn, pitch: -4 * up + 10 * dn, pluck: ring, hang: 90 + fly, fp: hit(0.03, 0.5), fb: hit(0, 0.42), lag: [0.03 * ring, 0] }));
    }
    const s = { down: 0.45 + 0.55 * lin(C.cheekDown[0] - 0.05, C.cheekDown[1], t), print: lin(C.print[0], C.print[1], t), feel: [880 + 6 * Math.sin(t * 3), 1395 - 26 * ss(C.cheekDown[1] - 0.1, C.cheekDown[1] + 0.3, t) + 12 * ss(C.print[0], C.print[1], t)], blink: 0, tear: ss(C.cheekDown[1], x.t1, t) };
    return cam({ z: lerp(1, 1.07, lin(x.f0, x.f1, t)), at: [600, 1050] }, pourB(t, s));
  },
  33(t, x) {
    const C = x.cues, [h0, h1] = C.headTurn2, u = lin(h0, h1, t), e = ss(C.eyesUp, C.eyesUp + 0.2, t), open = ss(h0 + 0.35, h1 + 0.25, t);
    const s = { yaw: 30 * ss(h0, h1, t), pitch: -4 * u, look: [0.45 * e, -0.7 * e * (1 - 0.5 * u)], glow: 0.15 * e + 0.85 * ss(h0 + 0.2, h1 + 0.4, t) * (0.88 + 0.12 * Math.sin((t - h1) * 5)), breath: keys(t, [C.eyesUp - 0.1, 0.8], [C.eyesUp + 0.15, 0], [h1, 0.1], [h1 + 0.5, 1]), blink: t < C.eyesUp ? undefined : 0, expr: { from: "wait", to: "wonder", u: 0.35 * e + 0.65 * open } };
    return cam({ z: lerp(1, 1.09, x.u), at: [530, 900], roll: lerp(-1.2, 1.2, x.u) }, awake(t, s));
  },
  36(t, x) {
    const C = x.cues, [m0, m1] = C.marksRun, mum = clamp(0.45 + 0.75 * Math.sin(t * 9.1) * Math.sin(t * 3.1 + 0.6));
    const s = { tug: 0.95, wash: lin(m0 - 0.25, m1 + 0.1, t), expr: { from: "listen", to: "smile", u: 0.6 + 0.4 * ss(x.t0, x.t1, t) }, yaw: 4 + 3 * Math.sin(t * 0.9), pitch: -5, shout: mum };
    return cam({ z: lerp(1, 1.055, x.u), at: [560, 900] }, begA(t, s));
  },
  37(t, x) {
    const C = x.cues, a = C.feelHand - 0.14, m = C.stroke[0] - 0.02, e = lerp(m, C.stroke[1], 0.44);   // his hand rises, goes once over the small head, comes down and takes the small hand off (it needs the time: the way down starts early)
    const s = { tug: 0.8 * (1 - ss(x.t0, a + 0.1, t)), stroke: t < m ? 0.42 * lin(a, m, t) : 0.42 + 0.58 * lin(m, e, t), off: t < C.handOff[0] + 0.06 ? 0.3 * lin(e, C.handOff[0] + 0.06, t) : 0.3 + 0.5 * lin(C.handOff[0] + 0.06, x.t1 + 0.02, t), expr: { from: "listen", to: "tender", u: ss(x.t0 + 0.1, m, t) }, yaw: -6 * ss(a, a + 0.5, t), pitch: 5 * ss(a, a + 0.45, t) };
    return cam({ z: lerp(1, 1.06, x.u), at: [600, 1050] }, begB(t, s));
  },
  38(t, x) {
    const C = x.cues, [g0, g1] = C.gloveIn, [c0, c1] = C.close, come = ss(g0 - 0.55, g1 + 0.08, t), r = 1 - come, laid = lin(C.laid - 1.26, C.laid, t);
    const s = { fingers: lin(c0 - 0.1, c1 - 0.08, t), thumb: lin(c1 - 0.08, x.t1 - 0.03, t), glove: [975 + 640 * r, 1245 - 150 * r + 5 * Math.sin(t * 1.3) * come], laid, breath: 0.9, talk: x.talk("L35", t), expr: { from: "tender", to: "joy", u: ss(g1 - 0.25, x.word("L35", "I'm"), t) }, pitch: keys(t, [x.t0, 3], [g1, -4], [C.laid, 3], [x.t1, -2]), yaw: 4 * ss(g0, g1, t) };
    return cam({ z: lerp(1, 1.19, ss(x.t0 - 0.2, x.t1 + 0.4, t)), at: [650, 1070] }, taken(t, s));
  },
};
// 19: the way of the brush from his jaw to the ear (then T.tickle lets it ride with the ear). 20: down the cheek
const earWay = (t, go) => [lerp(552, 595, go) + 30 * Math.sin(Math.PI * go), lerp(1090, 939, go) + 5 * Math.sin(t * 16) * (1 - go)], CHEEK = (v) => [lerp(543, 550, v), lerp(1003, 1123, v)];

export function draw(shot, t, x) { resetIds(); return S[shot](t, x); }

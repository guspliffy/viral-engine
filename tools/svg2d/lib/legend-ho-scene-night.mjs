// Hoichi without ears: THE PORCH AT NIGHT (SA, 23 Dec 2026): shots 1-4 and 23-29. Pictures and movement. Parts and numbers: storyboards/series/legend/hoichi/proof/combo.mjs + legend-ho-plan.mjs.
// ============================== USAGE ==============================
//   import { SHOTS, draw } from "./legend-ho-scene-night.mjs";      the board calls HO.resetIds(), HO.mood(..), draw(shot, t, x), grade, vignette, grain, captions.
//   One function per VIEW takes a plain STATE object (numbers of this instant). One function per SHOT turns board time into that state, only relative to x.cues / x.word / x.t0.
//   Tools: K(t, [[t0, v0], [t1, v1], ..]) = eased way through keys (still before the first and after the last) | bump(t, at, w) = one soft swell | path-like head moves are functions of time, so hair and weed lag behind them (past).
// SIDES: at.earL / at.earR of hoichi() are HIS own: from the front earL is the picture's RIGHT ear.
// ===================================================================
import * as HO from "./legend-ho-look.mjs";
import * as HP from "./legend-ho-plan.mjs";
import * as PO from "./legend-ho-porch.mjs";
import { resetIds } from "./folklore/base/figure.mjs";
import { hoichi } from "./folklore/cast/ho-hoichi.mjs";
import { lute } from "./folklore/cast/ho-lute.mjs";
import { boy } from "./folklore/cast/ho-boy.mjs";
import { samurai, SAM_SEEN } from "./folklore/cast/ho-samurai.mjs";
import { glove } from "./folklore/cast/ho-glove.mjs";
import { crab, crabWalk, crv } from "./folklore/cast/ho-crab.mjs";
import { glass, CODE, markPath } from "./folklore/cast/ho-glass.mjs";
export const SHOTS = [1, 2, 3, 4, 23, 24, 25, 26, 27, 28, 29];
const V = HP.VIEWS, { clamp, lerp, E, M } = HO, f1 = (v) => Math.round(v * 10) / 10, TAU = Math.PI * 2;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, out = (u) => 1 - (1 - clamp(u)) ** 3, R = (t, a, b) => clamp((t - a) / (b - a));
const K = (t, keys) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], ease(R(t, keys[i - 1][0], keys[i][0]))); return keys[keys.length - 1][1]; };
const bump = (t, at, w) => Math.exp(-(((t - at) / w) ** 2));
const P3 = (a) => ({ x: a[0], y: a[1], k: a[2], ...(a[3] === undefined ? {} : { yaw: a[3] }) }), both = (g) => (g.back ?? "") + (g.front ?? ""), GLASS = { wear: "loin", write: 1 };
const veil = (a) => (a ? `<rect x="-90" y="-90" width="1260" height="2100" fill="${E.deep}" opacity="${a}"/>` : "");
const shot = (cam, inner) => `<g transform="${HP.cam(cam)}">${inner}</g>`;
const stage = (view, t, place, outside, people) => { const P = PO.porch(view, t, place ?? {}); return P.back + veil(HP.VEIL[view] ?? 0) + (outside ? outside(P) : "") + (P.mid ?? "") + (people ? people(P) : "") + (P.front ?? "") + (P.air ?? ""); };
const LUTE = (t) => lute({ x: 830, y: V.SEEN.lute[1], len: 440, ang: -42, squash: 0.8, t, light: { from: V.SEEN.lamp } });
// small breaths of a man who must not be heard: in, stop, out
const sips = (t, T = 1.1) => { const u = ((t / T) % 1 + 1) % 1; return 0.55 * (u < 0.3 ? ease(u / 0.3) : u < 0.55 ? 1 : 1 - ease((u - 0.55) / 0.45)) - 0.1; };

// =================================================================== THE VIEWS: numbers in, picture out
// 1. s = { reach 0..1, curl (deg, + = fingers closed), yaw, roll, look [x, y], glow 0..1, breath, eyes (his expr), cam }
function seen(t, s) {
  const lamp = V.SEEN.lamp, S = samurai("SEEN", { ...SAM_SEEN, t, armR: { to: [lerp(372, 402, s.reach), lerp(972, 992, s.reach)], ang: 34 + 6 * (1 - s.reach), size: 1.12, glow: 0.3 + 0.2 * s.glow, curl: s.curl }, light: { kind: "lamp", from: lamp, a: 0.6 }, floorY: V.SEEN.floorY, crabs: { off: [3, 4, 5, 6] }, head: { yaw: s.yaw, pitch: 13, roll: s.roll, expr: "search", look: s.look, jaw: s.jaw } });
  const h = hoichi("kneel", { ...P3(V.SEEN.hoichi), t, tilt: 0.2, ...GLASS, breathAt: s.breath, ears: { glow: s.glow }, head: { expr: s.eyes ?? "held", look: s.hisLook } });
  return shot(s.cam, stage("SEEN", t, {}, null, () => both(S) + LUTE(t).svg + h.svg + S.hands));
}
// 2, 27. his face, very big. s = { slide null | [x, y, ang] (2: the flat glove BEHIND his glass head), one, two (27: the way of the two gloves: 0 away, .3 there, .55 closed, .6 has the ear, 1 gone with it), lift (shoulders up: .15 = 14 px), press 0..1 (lips white, the chin trembles), expr, look, sweat, tear, twitch, swallow, breath, glow, cam }
// the glove comes flat, fingers together, the BACK of the hand to us (slow at first), lies over the ear like a hand that takes a shell, bends, goes away with it; warm light leaks out between the fingers
const way = (u) => { const p = R(u, 0, 0.3), e = ease(p ** 1.15), c = ease(R(u, 0.3, 0.55)), g = ease(R(u, 0.65, 1)); return { here: u > 0 && u < 1, close: 0.04 + 0.38 * c + 0.1 * g, face: lerp(4, 26, c), spread: lerp(5, 3, c), out: 470 * (1 - e) + 610 * g, dn: 210 * (1 - e) + 230 * g, turn: 16 * (1 - e) + 12 * g, has: u >= 0.6, off: lerp(118, 52, c), warm: ease(R(u, 0.4, 0.62)) }; };
const SHUT = (t, a) => ({ lid: 0.02, eh: 1.08, mc: -0.18 - 0.1 * a * Math.sin(t * 37), mw: 0.92 - 0.03 * a, press: 1, bi: 0.95, by: 0.05, wr: 0.8, low: 0.4 + 0.12 * a * Math.sin(t * 43) });   // shutTight with a mouth that trembles
function face(t, s) {
  const one = s.one ?? 0, two = s.two ?? 0, a = way(one), b = way(two);
  const H = (ears) => hoichi("kneel", { ...P3(V.FACE.hoichi), t, jump: s.lift ?? 0, breathAt: s.breath, swallow: s.swallow, ...GLASS, ears: { glow: s.glow ?? 1, twitch: s.twitch ?? 0, ...ears }, head: { expr: s.expr ?? "held", look: s.look, sweat: s.sweat, tear: s.tear, oneTear: true, blink: s.blink, pitch: s.pitch ?? 0, roll: s.roll ?? 0 } });
  const h = H({ L: a.has ? 0 : 1, R: b.has ? 0 : 1 });
  const hand = (w, e, d) => { if (!w.here) return ""; const p = [e[0] + d * (w.off + w.out), e[1] + 16 + w.dn], ang = 8 + w.turn, g = glove("cup", { gripAt: p, ang: d > 0 ? 180 + ang : -ang, side: d, k: 400, close: w.close, face: w.face, spread: w.spread, glow: 0.45 * w.warm, t, from: [p[0] + d * 430, p[1] + 330], owner: d > 0 ? "samurai.L" : "samurai.R" }), x = d * (w.out + 0.5 * (w.off - 52)), q = w.has ? `<g transform="translate(${f1(x)} ${f1(w.dn)})">${H(d > 0 ? { L: 1, R: 0 } : { L: 0, R: 1 }).ears}</g>` : ""; return q + leak([e[0] + x, e[1] + w.dn], 250, w.warm) + g.svg; };
  let behind = ""; if (s.slide) { const [x, y, ang] = s.slide; behind = glove("slideBehind", { gripAt: [x, y], ang, k: 400, side: 1, t, from: [x + 1050, y + 250], owner: "samurai.L" }).svg; }
  const pr = s.press ?? 0, [mx, my] = h.at.mouth, [cx, cy] = h.at.chin, j = pr * 2.6 * Math.sin(t * 41), q = pr * 2.2 * Math.sin(t * 33 + 1);
  const lip = pr > 0.02 ? `<g fill="none" stroke="${E.white}" stroke-linecap="round" opacity="${f1(pr * 10) / 10}"><path d="M${f1(mx - 50)},${f1(my + 3 + q)}Q${f1(mx - 26)},${f1(my - 7)} ${f1(mx)},${f1(my + j * 0.5)}T${f1(mx + 50)},${f1(my + 3 - q)}" stroke-width="7.5"/><path d="M${f1(mx - 27)},${f1(lerp(my, cy, 0.5) + j)}q27,${f1(-12 + q)} 54,0M${f1(mx - 17)},${f1(lerp(my, cy, 0.66) + j * 1.3)}q17,${f1(8 - q)} 34,0" stroke-width="5" opacity=".6"/></g>` : ""; void cx;
  return shot(s.cam, stage("FACE", t, {}, null, () => behind + h.svg + lip + hand(a, h.at.earL, 1) + hand(b, h.at.earR, -1)));
}
const leak = (p, r, a, c = E.earGlow) => { if (!(a > 0.01)) return ""; const id = HO.uid("lk"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${f1(a * 75) / 100}"/><stop offset=".45" stop-color="${c}" stop-opacity="${f1(a * 28) / 100}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
// 3. what HE sees. The camera moves inside the wet dark edge. s = { ears 0..1, roll, swim, glow, cam }
function empty(t, s) {
  const P = PO.porch("EMPTY", t, {}), h = s.ears > 0 ? hoichi("kneel", { ...P3(V.SEEN.hoichi), t, tilt: 0.2, breathAt: 0, ...GLASS, ears: { glow: s.glow ?? 1 }, head: { expr: "held" } }) : null;
  return PO.underWater(shot(s.cam, P.back + veil(HP.VEIL.EMPTY) + (P.mid ?? "") + LUTE(t).svg + (h ? `<g opacity="${f1(s.ears * 100) / 100}">${h.ears}</g>` : "") + (P.front ?? "") + (P.air ?? "")), t, { roll: s.roll, swim: s.swim });
}
// 4. the drowned face beside the ear. at(t) -> [x, y] of his head (so the hair lags). s = { talk, jaw, roll, look, swallow, expr, breath, glow, cam }
function beside(t, s, at) {
  const q = V.BESIDE, [x, y] = at(t), S = samurai("BEND", { x, y, k: q.sam[2], yaw: -52, deep: 1, t, floorY: 3200, armL: null, armR: null, past: at, crabs: { off: [1, 2, 4, 5, 6, 7] }, light: { kind: "lamp", from: q.ear, a: 0.55 }, head: { yaw: q.sam[3], pitch: q.sam[4], roll: s.roll, expr: "search", jaw: s.jaw, talk: s.talk, look: s.look } });
  const h = hoichi("kneel", { ...P3(q.hoichi), t, breathAt: s.breath, ...GLASS, ears: { glow: s.glow }, swallow: s.swallow, head: { expr: s.expr, look: s.hisLook, blink: s.blink } });
  return shot(s.cam, stage("BESIDE", t, {}, null, () => both(S) + S.hands + h.svg));
}
// 23. s = { bank 0..1, there, talk, lean, breath, chin (deg), expr, twitch, cam }
function far(t, s) {
  const S = s.there ? samurai("STAND", { x: 792, y: 648, k: 128, yaw: -9, t, floorY: 1556, light: { kind: "lamp", from: [420, 300], a: 0.001 }, head: { size: 1.6, yaw: -12, pitch: 3, roll: 5, expr: "speak", talk: s.talk, jaw: 0.56 + 0.3 * s.talk } }) : null, h = hoichi("kneel", { ...P3(V.FAR.hoichi), t, breathAt: s.breath, ...GLASS, ears: { glow: s.glow ?? 0.8, twitch: s.twitch }, head: { expr: s.expr, pitch: s.chin, look: s.look, blink: s.blink } });
  // the fog he came with stays behind him, pale in the moon: his helmet, hair and face stand black and white against it
  const fog = (id) => `<radialGradient id="${id}"><stop offset="0" stop-color="${M.moon}" stop-opacity=".8"/><stop offset=".5" stop-color="${M.moon}" stop-opacity=".46"/><stop offset="1" stop-color="${M.moon}" stop-opacity="0"/></radialGradient>` + [[770, 600, 330, 300], [700 + 14 * Math.sin(t), 780, 300, 210], [880 - 12 * Math.sin(t * 0.8), 960, 290, 330], [760, 1280, 330, 150]].map(([x, y, rx, ry], i) => `<ellipse cx="${f1(x)}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})" opacity="${[1, 0.55, 0.5, 0.4][i]}"/>`).join("");
  return shot(s.cam, stage("FAR", t, { lean: s.lean, bank: s.bank }, () => (S ? fog(HO.uid("fg")) + both(S) + S.hands + leak([S.at.head.x - 26, S.at.head.y + 10], 170, 0.3, E.cold) + cold(S.at.light, 30, t) : ""), () => h.svg));
}
const cold = (p, r, t) => { if (!p) return ""; const id = HO.uid("cl"), a = 0.8 + 0.2 * Math.sin(t * 2.3); return `<radialGradient id="${id}"><stop offset="0" stop-color="${E.cold}" stop-opacity="${f1(a * 100) / 100}"/><stop offset=".25" stop-color="${E.cold}" stop-opacity=".45"/><stop offset="1" stop-color="${E.cold}" stop-opacity="0"/></radialGradient><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
// 24A. s = { water 0..1, pitch, roll, talk, jaw, dy, expr, cam }
function loom(t, s) {
  const A = V.LOOM.A, S = samurai("STAND", { x: 560, y: 650, k: 300, yaw: -14, lean: 34, low: 0.6, t, floorY: 1560, legs: false, bubbles: false, armR: { to: [120 + 4 * Math.sin(t * 0.9), 1330 + 5 * Math.sin(t * 0.7)], ang: 96 }, crabs: { off: [0, 1, 2, 3, 4, 5, 6, 7] }, head: { size: 1.5, yaw: -13, pitch: s.pitch, roll: s.roll, expr: "speak", talk: s.talk, jaw: s.jaw, dy: s.dy, dx: s.dx } }), h = hoichi("kneel", { ...P3(A.hoichi), t, breathAt: 0.35, ...GLASS, ears: { glow: 1 }, head: { expr: s.expr } });
  return shot(s.cam, stage("LOOM.A", t, { water: { u: s.water, stop: [545, 1772] } }, () => both(S) + S.hands, () => h.svg));
}
// 24B. his glass mitten on his glass knee, seen from the front and a little above. s = { over 0..1 (the crab's way over the back of the hand), step, mouth, claws, cam }
const KNEE = { thigh: [[250, -90, 1], [196, 420], [118, 860], [84, 1220], [140, 1520], [300, 1690], [500, 1712], [716, 1640], [842, 1420], [858, 1120], [824, 760], [776, 380], [742, -90, 1]], other: [[960, -90, 1], [952, 420], [918, 860], [904, 1180], [962, 1470], [1130, 1640], [1300, 1660], [1300, -90, 1]],
  arm: [[372, -90, 1], [362, 200], [352, 520], [380, 640], [596, 640], [616, 520], [604, 200], [598, -90, 1]], thumb: [[590, 660], [690, 760], [764, 890], [800, 1030], [782, 1112], [716, 1122], [650, 1050], [580, 930]],
  hand: [[372, 520], [296, 640], [250, 820], [238, 1020], [246, 1200], [276, 1296], [330, 1322], [388, 1284], [402, 1190, 1], [414, 1310], [468, 1356], [528, 1318], [546, 1194, 1], [560, 1290], [614, 1312], [664, 1262], [680, 1130], [678, 900], [650, 700], [610, 520], [560, 484], [430, 484]],
  marks: [[0, 480, 90, 96], [6, 474, 300, 92], [11, 330, 960, 104], [3, 510, 1000, 104], [8, 320, 1150, 84], [9, 474, 1160, 78], [14, 610, 1130, 78], [5, 716, 1000, 72], [7, 176, 1080, 96], [2, 210, 1420, 104], [9, 420, 1480, 116], [13, 640, 1460, 108], [5, 772, 1260, 88], [1, 236, 640, 84], [10, 706, 560, 84], [4, 480, 1620, 84], [12, 1010, 700, 96], [0, 1000, 1080, 100], [3, 1024, 1380, 96]] };
function crabHand(t, s) {
  const form = (P, f, w = 13) => `<path id="${HO.uid("h")}" d="${crv(P)}" fill="${f}" stroke="${CODE.ink}" stroke-width="${w}" stroke-linejoin="round"/>`, line = (d, w, c = CODE.soft) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`, mk = (a, b) => `<path d="${KNEE.marks.slice(a, b).map(([i, x, y, z], n) => markPath(i, (u, v) => [x + u * z, y + v * z], z, { seed: i + n })).join("")}" fill="${CODE.mark}"/>`;
  const g = glass(form(KNEE.other, CODE.fill) + form(KNEE.thigh, CODE.fill) + line("M156,1400Q230,1570 450,1590Q670,1580 780,1420", 8) + mk(8, 19) + form(KNEE.arm, CODE.fill2) + form(KNEE.thumb, CODE.fill2) + form(KNEE.hand, CODE.fill2) + `<path d="M368,440L604,440L640,640L330,640Z" fill="${CODE.fill2}"/>` + line("M366,560Q480,600 604,556", 7) + mk(0, 8), { k: 420 });
  const hump = Math.sin(Math.PI * clamp(s.over)), c = crab({ x: lerp(-220, 1210, s.over), y: 960 - 250 * hump, r: 158, rot: lerp(-34, 34, clamp(s.over)), t, seed: 3, walk: s.step, mouth: s.mouth, claws: s.claws }), sh = `<ellipse cx="${f1(lerp(-220, 1210, s.over))}" cy="${f1(960 - 250 * hump + 118)}" rx="180" ry="38" fill="${E.deep}" opacity=".34"/>`;
  return shot(s.cam, stage("LOOM.B", t, { water: { u: 1, stop: [870, 760], y0: 60, wid: 900, lw: 7, rough: 0.8, flat: 5 } }, null, () => g + sh + c.svg));
}
const PANT = { mo: 0.085, mw: 11, up: 0.2, jaw: 0.45, mr: 0.9, tongue: 0.4, open: 1.02, bi: 0.03, by: 0.004, mc: -0.015, blush: 1 };   // out of breath: no smile
// 25A. past the boy: the porch as a small lit stage. s = { hop (px), lean, deep, turn, cam }
function sideFar(t, s) {
  const A = V.SIDE.A, S = samurai("BEND", { ...P3(A.sam), yaw: -52, deep: s.deep, t, floorY: 1332, armL: null, crabs: false, head: { yaw: -45, pitch: 24, roll: s.roll, expr: "search" } }), h = hoichi("kneel", { ...P3(A.hoichi), t, breathAt: 0.35, ...GLASS, ears: { glow: 1 }, head: { expr: "held" } }), b = boy("hold", { x: A.boy[0] + s.bx, y: A.boy[1] + s.hop, k: A.boy[2], yaw: A.boy[3], t, u: 0, breath: 2.2, lean: s.lean, head: { expr: PANT } });
  return shot(s.cam, stage("SIDE.A", t, {}, null, () => both(S) + S.hands + h.svg)) + shot(s.camBoy ?? s.cam, `<g style="filter:brightness(.42) saturate(.8)">${b.svg}</g>`);
}
// 25B. s = { u (hands to the mouth), expr, tears, lean, shake, hop, look, cam }
function boyFace(t, s) {
  const b = boy("hold", { ...P3(V.BOY.A.boy), y: V.BOY.A.boy[1] + (s.hop ?? 0), t, u: s.u, shake: s.shake ?? 0.6, breath: s.breath, lean: s.lean, head: { expr: s.expr, u: s.eu, look: s.look, pitch: s.pitch ?? 0, blink: s.blink }, tears: s.tears });
  return shot(s.cam, stage("BOY.A", t, {}, null, () => b.svg));
}
// 25C. his see-through lips and one warm ear. s = { part 0..1, cam }
const LIPS = [262, 640, 1700, 26], PART = { lid: 0, mc: -0.3, o: 0.36, mw: 0.8, bi: 0.6, by: 0.2 };
function lips(t, s) {
  const h = hoichi("kneel", { ...P3(LIPS), t, breathAt: s.breath, ...GLASS, ears: { glow: 1, twitch: s.twitch }, head: { expr: { from: "held", to: PART, u: s.part }, blink: 0, bareChin: true } }), [mx, m0] = h.at.mouth, my = m0 + 26 * ease(s.part), u = ease(s.part), w = 122 * (0.7 + 0.3 * u), d = 92 * u;
  const dark = u > 0.03 ? `<path d="M${f1(mx - w)},${f1(my - d * 0.42)}Q${f1(mx)},${f1(my - d * 0.72)} ${f1(mx + w)},${f1(my - d * 0.42)}Q${f1(mx + w * 0.72)},${f1(my + d * 0.62)} ${f1(mx)},${f1(my + d * 0.72)}Q${f1(mx - w * 0.72)},${f1(my + d * 0.62)} ${f1(mx - w)},${f1(my - d * 0.42)}Z" fill="${E.deep}" opacity=".95"/>` : "";
  return shot(s.cam, stage("LIPS", t, {}, null, () => veil(0.34) + dark + h.svg));
}
// 26. at(t) -> [x, y] of his head. s = { deep, yaw, pitch, roll, expr, talk, jaw, look, run 0..1 (water out of the mouth), glow, hisExpr, cam }
function sideNear(t, s, at) {
  const B = V.SIDE.B, [x, y] = at(t), S = samurai("BEND", { ...P3(B.sam), yaw: -52, t, deep: s.deep, floorY: 2080, armL: null, past: at, light: { kind: "lamp", from: B.ear, a: 0.5 }, head: { yaw: s.yaw, pitch: s.pitch, roll: s.roll, dx: x - B.sam[0], dy: y - B.sam[1], expr: s.expr, talk: s.talk, jaw: s.jaw, look: s.look } }), h = hoichi("kneel", { ...P3(B.hoichi), t, breathAt: 0.35, ...GLASS, ears: { glow: s.glow }, head: { expr: s.hisExpr } });
  return shot(s.cam, stage("SIDE.B", t, {}, null, () => both(S) + pour(S.at.lip ?? S.at.mouth, 1760, t, s.run) + h.svg + S.hands));
}
// black water that runs out of his mouth, falls straight down and breaks on the boards
function pour([x, y], floor, t, u) {
  if (!(u > 0.01)) return ""; const a = clamp(u), len = (floor - y) * ease(clamp(a * 1.5)), X = (v) => x + (7 * Math.sin(t * 5.5 - v * 7) + 4 * Math.sin(t * 9 - v * 15)) * v, W = (v) => (4 + 13 * a * (1 - v) ** 1.6) * (0.72 + 0.4 * Math.sin(t * 13 - v * 19)) , N = 14, brk = 0.66;
  const tube = (v0, v1, w) => { const L = [], Q = []; for (let i = 0; i <= N; i++) { const v = lerp(v0, v1, i / N), h = W(v) * w * (i === N ? 0.2 : 1); L.push(`${f1(X(v) - h)},${f1(y + len * v)}`); Q.unshift(`${f1(X(v) + h)},${f1(y + len * v)}`); } return `M${L.join("L")}L${Q.join("L")}Z`; }, hit = clamp((a - 0.6) / 0.25);
  let s = ""; if (hit > 0) s += `<path d="M${f1(x - 92 * hit)},${floor}q${f1(30 * hit)},${f1(-15 * hit)} ${f1(94 * hit)},${f1(-13 * hit)}q${f1(70 * hit)},0 ${f1(92 * hit)},${f1(14 * hit)}q${f1(-34 * hit)},${f1(17 * hit)} ${f1(-100 * hit)},${f1(15 * hit)}q${f1(-62 * hit)},0 ${f1(-86 * hit)},${f1(-16 * hit)}Z" fill="${M.wetD}" stroke="${E.deepLit}" stroke-width="3" opacity=".9"/><path d="M${f1(x - 40 * hit)},${floor - 2}q${f1(36 * hit)},-8 ${f1(76 * hit)},0" fill="none" stroke="${E.water}" stroke-width="3" stroke-linecap="round" opacity="${f1(0.5 + 0.3 * Math.sin(t * 12))}"/>`;
  s += `<path d="${tube(0, brk, 1)}" fill="${M.wetD}" stroke="${E.ink}" stroke-width="3" stroke-linejoin="round"/><path d="${tube(0, brk * 0.92, 0.34)}" fill="${E.water}" opacity=".8"/>`;
  for (let i = 0; i < 6; i++) { const q = ((t * 1.9 + i / 6) % 1), v = brk + (1 - brk) * q * q, r = 5.5 + 3 * HO.hash(i * 4.1); s += `<path d="M${f1(X(v))},${f1(y + len * v - r * 2.6)}q${f1(r)},${f1(r * 1.7)} ${f1(r)},${f1(r * 2.4)}a${f1(r)},${f1(r)} 0 0 1 ${f1(-2 * r)},0q0,${f1(-r * 0.7)} ${f1(r)},${f1(-r * 2.4)}Z" fill="${E.water}" stroke="${E.ink}" stroke-width="2"/>`; }
  if (hit > 0) for (let i = 0; i < 6; i++) { const q = ((t * 2.4 + HO.hash(i * 3.1)) % 1), an = (i / 5 - 0.5) * 2.2; s += `<ellipse cx="${f1(x + Math.sin(an) * 74 * q)}" cy="${f1(floor - 52 * q * (1 - q) * 4 * Math.cos(an))}" rx="${f1(5.5 * (1 - 0.5 * q))}" ry="${f1(7 * (1 - 0.5 * q))}" fill="${E.water}" opacity="${f1(hit * (1 - q) * 10) / 10}"/>`; }
  return s;
}
// 28. s = { tremble, snap 0..1, dust 0..1, drop 0..1, cam }
function luteTop(t, s) {
  const q = V.LUTE.lute, L = lute({ x: q[0] + (s.jolt ?? 0), y: q[1], len: q[2], ang: q[3] - 32, t: s.still ?? t, shadow: 1, strings: { broken: s.snap >= 1 ? 1 : 0, snap: s.snap, tremble: s.tremble } });
  let d = ""; if (s.dust > 0 && s.dust < 1) for (let i = 0; i < 16; i++) { const a = HO.hash(i * 7.7) * TAU, v = out(s.dust), r = (60 + 190 * HO.hash(i * 3.3)) * v, [bx, by] = L.at.snap ?? L.at.bridge; d += `<ellipse cx="${f1(bx + Math.cos(a) * r)}" cy="${f1(by + Math.sin(a) * r * 0.8 - 40 * v)}" rx="${f1(3 + 5 * HO.hash(i))}" ry="${f1(3 + 4 * HO.hash(i * 2))}" fill="${M.luteL}" opacity="${f1((1 - s.dust) * 8) / 10}"/>`; }
  return shot(s.cam, stage("LUTE", s.still ?? t, { drop: s.drop }, null, () => L.svg + d));
}
// 29. s = { phase, sam: [x, y, k], glow, cam, crabs (px gone) }
function boyBack(t, s) {
  const B = V.BOY.B, S = samurai("AWAY", { x: s.sam[0], y: s.sam[1], k: s.sam[2], yaw: 150, t, phase: s.phase, glow: s.glow }), b = boy("hold", { ...P3(B.boy), t, u: 1, shake: 1, head: { expr: "sob", blink: s.blink, look: s.look, pitch: 2 }, tears: 1 });
  const cr = [[590, 1800, 34, 3], [820, 1735, 25, 5], [985, 1850, 40, 8]].map(([x, y, r, sd], i) => { const w = crabWalk(t + sd, { seed: sd, speed: 1.5 }); return crab({ x: x + s.crabs * (i % 2 ? 0.5 : 0.8), y: y - s.crabs * 0.7, r: r * (1 - s.crabs / 900), rot: 24, walk: w.walk + s.crabs / 40, t, seed: sd }).svg; }).join("");
  return shot(s.cam, stage("BOY.B", t, { footprints: 1 }, () => both(S) + S.hands, () => cr + b.svg));
}

// =================================================================== THE SHOTS: board time -> state
const SHOT = {
  1(t, x) {   // moves from the very first frame: the search is already going on
    const [a, b] = x.cues.feel, w = x.word("L01", 5), turn = (q) => K(q, [[x.t0 - 0.5, 0], [x.t0 + 0.75, 0.55], [x.t0 + 1.0, 0.6], [b + 0.05, 1]]);
    return seen(t, { reach: K(t, [[x.t0 - 0.35, -1.1], [a, -0.55], [a + 0.55, 0.45], [a + 0.72, 0.42], [b, 1]]), curl: K(t, [[x.t0 - 0.1, 20], [a + 0.35, -3], [b, 5]]), yaw: lerp(24, -8, turn(t)), roll: lerp(57, 43, turn(t)), look: [lerp(-0.9, 0.9, turn(t - 0.2)), 0.25], jaw: K(t, [[a, 0.56], [b, 0.68]]), glow: 0.6 + 0.4 * bump(t, w + 0.16, 0.22) + 0.1 * R(t, w, w + 0.3), breath: sips(t + 0.35), hisLook: [0.12 * Math.sin(t * 1.3), 0], cam: { z: K(t, [[x.t0 - 0.6, 1], [x.t1 + 0.5, 1.09]]), at: [520, 1040] } });
  },
  2(t, x) {
    const [a, b] = x.cues.slide, u = R(t, a - 0.2, b + 0.35), sx = lerp(1190, 78, u * 0.55 + ease(u) * 0.45), sw = x.cues.sweat, tw = x.cues.earTwitch;
    return face(t, { slide: [sx, 1030 + 26 * Math.sin(t * 1.4), 180 + 5 * Math.sin(t * 1.1)], expr: { from: "calm", to: "held", u: R(t, a, b - 0.4) }, look: [0.5 * Math.sin(t * 0.9 + 0.6), 0.2 * Math.sin(t * 0.7)], sweat: t < sw ? 0 : 0.03 + 0.97 * ease(R(t, sw, x.t1 + 0.2)), twitch: Math.max(0, bump(t, tw + 0.12, 0.13) - 0.02), breath: sips(t, 0.95), glow: 0.85, roll: 1.2 * Math.sin(t * 0.8), blink: t > x.t0 + 0.55 && t < x.t0 + 0.8 ? Math.sin(Math.PI * R(t, x.t0 + 0.55, x.t0 + 0.8)) : 0, cam: { z: K(t, [[x.t0 - 0.8, 1], [x.t1 + 0.4, 1.09]]), at: [540, 1020], d: [0, 14] } });
  },
  3(t, x) {   // it looks down at the lute, swings up, tips, glides past, comes back and stands dead still
    const c = x.cues, up = c.swing - 0.22, st = c.earsStop, j = c.jump;
    const z = t < j ? K(t, [[x.t0 - 0.3, 1.62], [up, 1.9], [st, 1.12]]) : K(t, [[j, 1.12], [j + 0.13, 1.95], [x.t1 + 0.6, 2.14]]), d = [t < j ? K(t, [[x.t0 - 0.3, -120], [up, -236], [up + 0.3, -150], [st - 0.05, 0]]) : 0, t < j ? K(t, [[x.t0 - 0.3, -110], [up, -270], [st - 0.05, 0]]) : 0];
    const ax = K(t, [[up, 786], [st - 0.05, 541]]), ay = K(t, [[up, 1700], [st - 0.05, 1004]]);
    return empty(t, { ears: ease(R(t, st - 0.2, st + 0.1)), glow: K(t, [[st, 0.6], [j, 1]]), roll: K(t, [[x.t0 - 0.4, -3], [up - 0.2, 2.5], [up + 0.28, 9], [st, 8], [j, 8], [j + 0.16, 3], [x.t1 + 0.4, 2]]), swim: K(t, [[st - 0.1, 1], [st + 0.1, 0.35]]), cam: { z, at: [ax, ay], d } });
  },
  4(t, x) {
    const c = x.cues, [a, b] = c.sink, q = V.BESIDE.sam, at = (v) => { const u = K(v, [[a - 0.3, 0.12], [b, 1.012], [b + 0.5, 1]]), n = K(v, [[b + 0.3, 0], [x.t1 + 0.3, 1]]); return [q[0] + 110 * (1 - u) - 12 * n + 2 * Math.sin(v * 0.9), q[1] - 620 * (1 - u) + 6 * n + 3 * Math.sin(v * 0.7)]; };
    const hold = K(t, [[a - 0.2, -0.1], [a + 0.55, 0.75]]), dead = x.word("L04", 4);
    return beside(t, { roll: K(t, [[a, 26], [b + 0.1, 13], [x.t1, 15]]), jaw: K(t, [[b, 0.56], [dead + 0.1, 0.62], [x.t1, 0.82]]), talk: 0.25 + 0.5 * bump(t, dead + 0.3, 0.35), look: [K(t, [[a, 0.7], [b + 0.2, -0.9]]), 0.3], breath: hold, swallow: R(t, c.swallow, c.swallow + 0.5), expr: { from: "held", to: "shutTight", u: 0.75 * R(t, a + 0.35, b + 0.2) }, hisLook: [K(t, [[b, 0], [b + 0.5, 0.45]]), 0], glow: 0.8 + 0.2 * bump(t, b, 0.5), blink: t > c.swallow + 0.45 && t < c.swallow + 0.67 ? Math.sin(Math.PI * R(t, c.swallow + 0.45, c.swallow + 0.67)) : 0, cam: { z: K(t, [[x.t0 - 0.7, 1], [x.t1 + 0.5, 1.09]]), at: [600, 1080] } }, at);
  },
  23(t, x) {
    const s = x.cues.samThere, u = R(t, s - 0.43, s + 0.47), v = x.word("L23", 0);
    return far(t, { bank: clamp(u, 0.02, 0.999) * (u < 1 ? 1 : 0), there: u >= 0.5, talk: x.talk("L23", t), lean: -0.85 * ease(R(t, s - 0.1, s + 0.5)) - 0.1 * Math.sin(t * 5) * R(t, s, s + 0.4), breath: K(t, [[x.t0 - 0.5, -0.3], [s + 0.12, 0.6]]), chin: K(t, [[s + 0.02, 1], [s + 0.32, -5]]), expr: { from: "calm", to: "shutTight", u: 0.7 * R(t, s + 0.05, s + 0.45) }, look: [K(t, [[s + 0.1, 0], [s + 0.4, 0.55]]), -0.15], twitch: Math.max(0, bump(t, v + 0.15, 0.13) - 0.02), glow: 0.75 + 0.25 * R(t, v, v + 0.3), blink: 0, cam: { z: K(t, [[x.t0 - 0.5, 1], [x.t1 + 0.4, 1.1]]), at: [760, 860] } });
  },
  24(t, x) {
    const c = x.cues, v = x.word("L24", 0), tk = x.talk("L24", t);
    if (x.framing === "A") return loom(t, { water: 0.08 + 0.92 * ease(R(t, x.t0 - 0.3, c.waterStop)), pitch: K(t, [[x.t0 - 0.3, 6], [v + 0.1, 19]]), roll: K(t, [[x.t0 - 0.2, -4], [v + 0.2, 9]]), talk: tk, jaw: 0.56 + 0.4 * tk, dy: K(t, [[x.t0 - 0.3, -60], [v + 0.1, 14]]) + 2 * tk * Math.sin(t * 40), dx: K(t, [[x.t0 - 0.3, 10], [v + 0.1, -8]]), expr: { from: "held", to: "shutTight", u: 0.4 + 0.6 * R(t, v, v + 0.3) }, cam: { z: K(t, [[x.t0 - 0.4, 1.0], [x.f1 + 0.4, 1.07]]), at: [500, 500] } });
    const [a, b] = c.crab, over = K(t, [[a - 0.35, 0.06], [a + 0.48, 0.475]]) + K(t, [[a + 0.86, 0], [b + 0.25, 0.4]]);
    return crabHand(t, { over, step: over * 10, mouth: 0.1 + 0.9 * K(t, [[a + 0.46, 0], [a + 0.62, 1], [a + 0.84, 1], [a + 0.98, 0.1]]), claws: 0.35 + 0.55 * bump(t, a + 0.72, 0.2), cam: { z: K(t, [[x.f0 - 0.3, 1.02], [x.t1 + 0.3, 1.1]]), at: [540, 1040] } });
  },
  25(t, x) {
    const c = x.cues;
    if (x.framing === "side") { const u = R(t, x.f0 - 0.15, x.f1), run = 1 - ease(R(t, x.f0, x.f0 + 0.5)); return sideFar(t, { hop: 34 * run * Math.abs(Math.sin((t - x.f0) * 11 + 0.5)) + 8 * Math.sin(t * 5.6), bx: -70 * run, lean: 10 * run, deep: lerp(0.8, 1, ease(u)), roll: lerp(22, 32, ease(u)), cam: { z: lerp(1, 1.07, u), at: [640, 960] }, camBoy: { z: lerp(1.06, 1, ease(u)), at: [230, 1330] } }); }
    if (x.framing === "lips") return lips(t, { part: R(t, c.lipsPart[0] - 0.02, c.lipsPart[1]), breath: K(t, [[x.f0 - 0.05, 0.2], [c.lipsPart[1], 1]]), twitch: Math.max(0, bump(t, x.f0 + 0.06, 0.1) - 0.02), cam: { z: K(t, [[x.f0 - 0.2, 1], [x.f1 + 0.1, 1.06]]), at: [580, 1100] } });
    if (x.framing === "A") {   // he sees it, sucks in air, the mouth opens for the shout
      const see = c.seesIt, [a, b] = c.mouthOpens, eu = ease(R(t, a, b - 0.08));
      return boyFace(t, { u: 0, breath: K(t, [[a, 2.4], [b, 1]]), lean: K(t, [[x.f0 - 0.2, 7], [see + 0.2, -2], [a, -7], [b, 5]]), hop: K(t, [[x.f0 - 0.15, 60], [see + 0.15, 0], [a + 0.05, -16], [b, 6]]) + 7 * Math.sin(t * 11) * (1 - R(t, see, a)), expr: { from: PANT, to: "seeShout", uTo: eu, u: ease(R(t, see - 0.02, see + 0.2)) }, look: [K(t, [[x.f0, 0.35], [see + 0.05, -0.1]]), K(t, [[x.f0, 0.4], [see + 0.05, 0]])], pitch: K(t, [[x.f0, 7], [see + 0.15, 0], [a, -3], [b, 1]]), blink: 0, tears: 0, cam: { z: K(t, [[x.f0 - 0.2, 1.05], [x.f1 + 0.2, 1.17]]), at: [520, 950] } });
    }
    const hit = c.handsOver[1] + 0.05, u = R(t, x.f0 - 0.14, hit);   // his hands are already on the way when we come back to him: contact on the end of the sound
    return boyFace(t, { u, shake: 0.6 + 0.4 * R(t, hit, x.f1), breath: 1, lean: K(t, [[x.f0, 4], [hit, -4], [hit + 0.3, -1]]), expr: { from: "seeShout", uFrom: 1, to: "holdIn", uTo: ease(R(t, hit, hit + 0.35)), u: ease(R(t, hit - 0.12, hit + 0.05)) }, look: [0.1 * Math.sin(t * 7), 0], blink: t > hit + 0.2 && t < hit + 0.36 ? Math.sin(Math.PI * R(t, hit + 0.2, hit + 0.36)) : 0, tears: 0.75 * ease(R(t, hit + 0.12, x.t1 + 0.1)), cam: { z: K(t, [[x.f0 - 0.2, 1.13], [x.t1 + 0.2, 1.2]]), at: [520, 1000], d: [0, 10] } });
  },
  26(t, x) {   // "No mouth." he looks where a mouth should be, then the head turns along the body and stops dead at the ear
    const [a, b] = x.cues.headTurn, S = V.SIDE.B.sam, run = x.word("L26", 2), at = (v) => [S[0] + K(v, [[x.t0 - 0.2, 26], [x.t0 + 0.25, -14], [a + 0.05, -14], [b, 0]]) - K(v, [[b + 0.35, 0], [x.t1 + 0.2, 16]]), S[1] + K(v, [[x.t0 - 0.3, -70], [x.t0 + 0.25, 44], [a + 0.05, 44], [b, 0]]) + K(v, [[b + 0.35, 0], [x.t1 + 0.2, 12]])], u = K(t, [[a, 0], [b, 1]]);
    return sideNear(t, { deep: K(t, [[x.t0 - 0.3, 0.86], [a + 0.1, 1]]), yaw: lerp(-62, -46, u), pitch: lerp(33, 22, u), roll: K(t, [[x.t0 - 0.2, 14], [a, 20], [b - 0.04, 36], [b + 0.12, 34]]), expr: { from: "search", to: "found", u: R(t, b - 0.1, b + 0.12) }, talk: x.talk("L26", t), jaw: 0.56 + 0.12 * u + 0.22 * x.talk("L26", t), look: [lerp(-0.4, -0.9, u), 0.5 - 0.3 * u], run: K(t, [[run - 0.05, 0], [run + 0.65, 1]]), glow: 0.7 + 0.3 * R(t, b - 0.1, b + 0.15), hisExpr: { from: "held", to: "shutTight", u: R(t, b, b + 0.4) }, cam: { z: K(t, [[x.t0 - 0.4, 1], [b, 1.05], [x.t1 + 0.3, 1.13]]), at: [440, 1120] } }, at);
  },
  27(t, x) {
    const c = x.cues, [h0, h1] = c.handsUp, [a, b] = c.earOne, [a2, b2] = c.earTwo;
    const one = t < b ? lerp(0, 0.3, R(t, h0 + 0.02, a)) + 0.25 * R(t, a, b) : 0.55 + 0.1 * R(t, b, c.earOneAway - 0.02) + 0.35 * R(t, c.earOneAway - 0.02, c.earOneAway + 0.95), two = t < b2 ? lerp(0, 0.3, R(t, b - 0.1, a2)) + 0.25 * R(t, a2, b2) : 0.55 + 0.1 * R(t, b2, c.earTwoAway - 0.05) + 0.35 * R(t, c.earTwoAway - 0.05, c.earTwoAway + 1);
    const up = K(t, [[h0 - 0.08, 0], [h0 + 0.28, 1], [x.t1 + 0.3, 0.8]]), hit = bump(t, b - 0.05, 0.16) + bump(t, b2 - 0.05, 0.16);   // the shoulders go up and stay up; every grip goes through him
    return face(t, { one, two, lift: 0.15 * up + 0.05 * hit, press: 0.9 * ease(R(t, h0 - 0.05, h0 + 0.4)), swallow: t < b ? R(t, h0 + 0.12, h0 + 0.62) : R(t, c.earOneAway + 0.02, c.earOneAway + 0.5), expr: { from: "held", to: SHUT(t, up), u: R(t, x.t0 + 0.05, h0 + 0.3) }, look: [K(t, [[h1, 0], [a + 0.2, 0.7], [b + 0.3, 0.5], [a2 + 0.2, -0.6]]), 0], tear: ease(R(t, c.tearRuns[0], c.tearRuns[1])), breath: K(t, [[x.t0, 0.1], [h0 + 0.2, 0.8]]), roll: K(t, [[a - 0.1, 0], [b, -2.5], [c.earOneAway + 0.2, -1], [a2, 0], [b2, 2.5], [x.t1, 1.5]]) + 0.25 * Math.sin(t * 31) * up, pitch: K(t, [[x.t0, 0], [x.t1, 3]]), blink: 0, glow: 0.85 + 0.15 * R(t, h0, a), cam: { z: K(t, [[x.t0 - 0.5, 1.03], [x.t1 + 0.4, 1.13]]), at: [540, 1000] } });
  },
  28(t, x) {
    const s = x.cues.snap, [d0, d1] = x.cues.dropCreeps, br = t >= s - 1e-6, u = br ? 0.05 + 0.95 * out(R(t, s, s + 0.5)) : 0, z = K(Math.min(t, s), [[x.t0 - 0.2, 1], [s + 0.2, 1.06]]);
    return luteTop(t, { tremble: br ? 0 : 0.15 + 0.85 * ease(R(t, x.t0 - 0.1, s - 0.05)), snap: u, still: br ? s : t, dust: br ? R(t, s, s + 0.5) : 0, drop: 0.12 + 0.75 * R(t, d0, d1 + 0.05), cam: { z: z + (br ? 0.02 * Math.exp(-(t - s) * 14) : 0), at: [540, 1080] } });
  },
  29(t, x) {   // he walks away from us: the same man, smaller, his head sinks toward the line of the eyes
    const [a] = x.cues.walkOut, u = Math.max(-0.1, t - a), k = 212 / (1 + 0.47 * u), ph = u / 1.5 + 0.28, foot = 862 + 5.38 * k;   // he goes: 212 -> 109 px a head, over the threshold (y 1560) at 1.35 s, a heavy step every 0.75 s
    return boyBack(t, { sam: [744 + 5 * u + 7 * Math.sin(ph * TAU), foot - 7.1 * k + 6 * Math.cos(ph * 2 * TAU), k], phase: ph, glow: 0.95 + 0.05 * Math.sin(t * 2.1), crabs: 60 * Math.max(0, u), blink: t > x.t0 + 1.1 && t < x.t0 + 1.35 ? Math.sin(Math.PI * R(t, x.t0 + 1.1, x.t0 + 1.35)) : 0, look: [K(t, [[x.t0 + 0.3, 0], [x.t0 + 0.75, 0.6], [x.t0 + 1.5, 0.1]]), 0.1], cam: { z: K(t, [[x.t0 - 0.4, 1], [x.t1 + 0.4, 1.07]]), at: [560, 960] } });
  },
};
export function draw(n, t, x) { resetIds(); const f = SHOT[n]; if (!f) throw new Error(`ho night: no shot ${n}`); return f(t, x); }

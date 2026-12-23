// Only in the mirror, scenes A (shots 1-17), THE KIT: one function per framing, state in -> whole frame body in the right layer order (from CLIP/proof/combo.mjs) + the clock helpers. The acting is in legend-bd-scene-a.mjs. SA, 23 Dec 2026.
//   Every framing f(s): s.t = BOARD time (rain, wipers, breath run on it); s.mood = name | [from, to, u]; s.cam = BP.cam arguments (wraps ALL layers); s.drive 0..1; s.over = svg over everything, inside the camera; s.him / s.her / s.girl / s.woman = fields for the people. Pure in s.
//   helpers  K(t, [t0, v0], [t1, v1], ...) eased keys (numbers or arrays)   sm(a, b, t)   settle(a, b, t) with one small overshoot   env(t, t0, up, hold, down)   alive(t, seed) = blink + small head sway of a living person   lids(u) = his eyelids over the picture (1 shut)
import * as BD from "./legend-bd-look.mjs";
import * as BP from "./legend-bd-plan.mjs";
import * as BT from "./legend-bd-taxi.mjs";
import * as SX from "./legend-bd-props.mjs";
import * as OUT from "./legend-bd-out.mjs";
import * as PH from "./legend-bd-phone.mjs";
import * as DR from "./folklore/cast/bd-driver.mjs";
import * as LD from "./folklore/cast/bd-lady.mjs";
import { ladyGlass, roundRect } from "./folklore/cast/bd-lady-glass.mjs";
import { strand, tie, feel, creepAt } from "./folklore/cast/bd-lady-roots.mjs";
import { blinkAt } from "./folklore/cast/bd-driver-head.mjs";
import { resetIds as resetStock } from "./folklore/stock/draw.mjs";
const { M, E, clamp, lerp } = BD, V = BP.VIEWS;
export { BD, BP, OUT, LD, SX, M, E, V, clamp, lerp, blinkAt };

// ================================================================= clock
export const sm = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
export const lin01 = (a, b, t) => clamp((t - a) / (b - a));
export function K(t, ...k) { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) { const u = sm(k[i - 1][0], k[i][0], t), a = k[i - 1][1], b = k[i][1]; return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u); } return k[k.length - 1][1]; }
export const settle = (a, b, t, over = 0.1) => { const u = clamp((t - a) / (b - a)); return sm(0, 0.62, u) * (1 + over) - over * sm(0.6, 1, u); };
export const env = (t, t0, up, hold, down) => (t < t0 ? 0 : t < t0 + up ? (t - t0) / up : t < t0 + up + hold ? 1 : clamp(1 - (t - t0 - up - hold) / down));
export const alive = (t, seed = 3) => ({ blink: blinkAt(t, seed), headRoll: 0.9 * Math.sin(t * 1.3 + seed), headYaw: 1.2 * Math.sin(t * 0.83 + seed * 2) });

// ================================================================= frame
export function open(mood) { BD.resetIds(); DR.resetIds(); resetStock(); Array.isArray(mood) ? BD.mood(...mood) : BD.mood(mood); }
const G = (tr, s) => `<g transform="${tr}">${s}</g>`;
const shot = (s, inner) => (s.cam ? G(BP.cam(...s.cam), inner + (s.over ?? "")) : inner + (s.over ?? "")) + (s.top ?? "");
const calm = (pts, s) => { const r = BP.road(s.t, s.drive ?? 1); return pts.map(([x, y]) => [x - r.x, y - r.y]); };   // the glass without its shake: R.wrap puts it back together with whoever is in it
const inGlass = (R, pts, s, o) => R.wrap(ladyGlass("mirror", { outline: calm(pts, s), clear: true, t: s.t, light: s.light ?? 1, ...o }).svg);
export const clipTo = (pts, svg) => { const id = BD.uid("sa"); return `<clipPath id="${id}"><path d="${SX.po(pts)}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
const man = (d) => d.back + d.body + d.front;
const handAt = (R, s, name) => { const p = R.at(name), r = BP.road(s.t, s.drive ?? 1); return [p.x - r.x, p.y - r.y]; };
export const grad = (kind, at, ...st) => { const id = BD.uid("sg"), [a, b, c, d] = at, tag = kind === "rad" ? "radialGradient" : "linearGradient", pos = kind === "rad" ? `cx="${a}" cy="${b}" r="${c}"` : `x1="${a}" y1="${b}" x2="${c}" y2="${d}"`; return [`<${tag} id="${id}" gradientUnits="userSpaceOnUse" ${pos}>${st.map(([o, col, op]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${Math.round(op * 1000) / 1000}"/>`).join("")}</${tag}>`, `url(#${id})`]; };
export const screen = (s) => `<g style="mix-blend-mode:screen">${s}</g>`;
export const glow = (x, y, r, col, a) => { if (a < 0.01) return ""; const [d, u] = grad("rad", [x, y, r], [0, col, a], [0.45, col, a * 0.4], [1, col, 0]); return screen(`${d}<circle cx="${x}" cy="${y}" r="${r}" fill="${u}"/>`); };

// ================================================================= INSIDE
// FRONT_IN (1, 11, 12): mirror "open" | "towel", light = her eye + the beam (beam: its own strength), free = the driver's free move, empty = 0..1.. place of a street lamp that slides over the empty plastic
export function frontIn(s) {
  open(s.mood ?? "night"); const light = s.light ?? 1, open_ = (s.mirror ?? "open") === "open", lady = { ...V.FRONT_IN.heads.lady, ...s.her };
  const fly = s.throw > 0 && s.throw < 1, d = DR.driver("wheel", { t: s.t, expr: "eyesUp", sweat: 0.8, pressed: s.pressed, steer: s.steer, towel: open_ || s.towelOnHim ? "neck" : "none", ...s.him });   // throw 0..1 (11): the set's own towel leaves his hand and lands on the mirror, so it is one cloth before and after
  const R = BT.inside("FRONT_IN", s.t, { drive: s.drive ?? 1, mirror: fly ? "towel" : s.mirror, ...(fly ? { towelU: s.throw, towelFrom: d.at.gripR, towelHold: 2 } : {}), beam: open_ ? s.beam ?? light : 0, steer: s.steer, ...s.taxi });
  const her = open_ ? inGlass(R, R.glass.mirror, s, { head: lady }) : "";
  return shot(s, R.back + her + R.mid + (s.empty === undefined ? "" : R.wrap(emptySeat(s.empty))) + R.wrap(man(d)) + R.front + R.wrap(d.hands) + R.light);
}
// the light of a street lamp that slides over the empty back seat, u 0..1
function emptySeat(u) { if (u <= 0 || u >= 1) return ""; const x = lerp(60, 600, u), a = 0.55 * Math.sin(Math.PI * u) ** 0.6, [d, f] = grad("lin", [x - 190, 1270, x + 190, 1340], [0, "#5fd8ac", 0], [0.35, "#5fd8ac", a * 0.55], [0.5, "#a8f0d0", a], [0.66, "#5fd8ac", a * 0.5], [1, "#5fd8ac", 0]);
  return screen(clipTo([[172, 1128], [440, 1128], [470, 1236], [436, 1300], [424, 1560], [176, 1560]], `${d}<path d="M${x - 260},1100L${x + 260},1100L${x + 200},1580L${x - 260},1580Z" fill="${f}"/>`)); }
// FACE (2)
export function face(s) {
  open(s.mood ?? "night"); const R = BT.inside("FACE", s.t, { drive: s.drive ?? 1, beam: s.light ?? 1, ...s.taxi }), d = DR.driver("bust", { ...V.FACE.heads.driver, t: s.t, expr: "forced", sweat: 1, belt: 1, ...s.him });
  return shot(s, R.back + inGlass(R, R.glass.mirror, s, { head: { ...V.FACE.heads.lady, ...s.her } }) + R.mid + R.wrap(man(d)) + R.front + R.wrap(d.hands) + R.light);
}
// OUT (4, 7)
export function out(s) {
  const view = s.street ?? "OUT_ROAD"; open(s.mood ?? "night"); const W = OUT.outside(view, s.t, { ...s.world }), R = BT.inside("OUT", s.t, { drive: s.drive ?? 1, mirror: s.mirror, steer: s.steer, flash: s.world?.flash, ...s.taxi });
  const d = DR.driver("handsPast", { t: s.t, grip: 1, hands: [handAt(R, s, "handL"), handAt(R, s, "handR")], ...s.him });
  return shot(s, W.back + W.mid + W.light + R.back + inGlass(R, R.glass.mirror, s, { head: { ...V.OUT.heads.lady, ...s.her } }) + R.mid + R.front + (s.dash ? R.wrap(s.dash(R)) : "") + R.wrap(man(d) + d.hands) + R.light);
}
// SEAT (5)
export function seat(s) {
  open(s.mood ?? "hope"); const R = BT.inside("SEAT", s.t, { drive: s.drive ?? 1, ...s.taxi }), q = ladyGlass("lid", { outline: calm(R.glass.lid, s), clear: true, t: s.t, light: s.light ?? 1, head: { ...V.SEAT.heads.lady, ...s.her } });
  return shot(s, R.back + R.wrap(q.svg) + R.mid + R.front + R.light);
}
// PROFILE (6, 16)
export function profile(s) {
  open(s.mood ?? "night"); const R = BT.inside("PROFILE", s.t, { drive: s.drive ?? 1, pressSeat: s.press ?? 0, ...s.taxi }), d = DR.driver("profile", { t: s.t, mic: s.mic ?? 0, expr: "dread", look: s.look, headYaw: s.headYaw, sweat: 0.8, ...s.him }), c = R.at("micCord");
  return shot(s, R.back + R.mid + (s.press ? creases(R.at("dent"), s.press) : "") + R.wrap(man(d)) + R.front + R.wrap((s.mic ? SX.mic(d.at.grip[0], d.at.grip[1], d.at.gripAng + 90, { lit: 1, k: 1.7, t: s.t, cordTo: [c.x, c.y] }) : "") + d.hands) + R.light);
}
// what the weight does to the clear cover: folds that run into the hollow, one after the other, and the light that breaks on its lower lip
function creases(p, u0) {
  const u = sm(0, 1, u0), x = p.x - 8, y = p.y + 10, f = (n) => n.toFixed(1); let a = "", b = "";
  // [angle, start, length, bend, width]: long soft folds that hang from the seams and run into the hollow
  for (const [i, [an, r0, l, bd, w0]] of [[-2.2, 96, 120, 26, 7], [-1.35, 112, 130, -18, 6], [-0.55, 92, 84, 22, 8], [0.25, 84, 76, -16, 7], [0.95, 96, 110, 20, 9], [1.75, 116, 120, -22, 8], [2.6, 98, 90, 18, 6]].entries()) { const g = sm(0.06 * i, 0.45 + 0.07 * i, u); if (g < 0.03) continue; const cx = Math.cos(an), sy = Math.sin(an) * 1.2, r1 = r0 + l * g, q = [x + cx * r0 * 0.8, y + sy * r0], e = [x + cx * r1 * 0.8, y + sy * r1], m = [(q[0] + e[0]) / 2 - sy * bd, (q[1] + e[1]) / 2 + cx * bd], w = w0 * g, n = [-sy, cx], mid = (k) => `${f(m[0] + n[0] * k)},${f(m[1] + n[1] * k)}`;
    a += `M${f(q[0])},${f(q[1])}Q${mid(w)} ${f(e[0])},${f(e[1])}Q${mid(-w * 0.4)} ${f(q[0])},${f(q[1])}Z`; b += `M${f(q[0])},${f(q[1])}Q${mid(-w * 0.4)} ${f(e[0])},${f(e[1])}Q${mid(-w * 2.6)} ${f(q[0])},${f(q[1])}Z`; }
  const lip = `M${f(x - 66)},${f(y + 78)}Q${f(x - 30)},${f(y + 150)} ${f(x + 34)},${f(y + 134)}Q${f(x + 66)},${f(y + 118)} ${f(x + 76)},${f(y + 60)}Q${f(x + 54)},${f(y + 112)} ${f(x + 14)},${f(y + 122)}Q${f(x - 34)},${f(y + 126)} ${f(x - 66)},${f(y + 78)}Z`, hol = `M${f(x - 70)},${f(y - 60)}Q${f(x - 30)},${f(y - 140)} ${f(x + 30)},${f(y - 122)}Q${f(x + 82)},${f(y - 80)} ${f(x + 80)},${f(y + 20)}Q${f(x + 60)},${f(y + 116)} ${f(x + 4)},${f(y + 122)}Q${f(x - 60)},${f(y + 104)} ${f(x - 76)},${f(y + 20)}Z`, core = `M${f(x - 52)},${f(y - 50)}Q${f(x - 14)},${f(y - 118)} ${f(x + 34)},${f(y - 96)}Q${f(x + 66)},${f(y - 50)} ${f(x + 56)},${f(y + 20)}Q${f(x + 30)},${f(y + 74)} ${f(x - 12)},${f(y + 66)}Q${f(x - 52)},${f(y + 30)} ${f(x - 52)},${f(y - 50)}Z`;
  return clipTo([[-60, 938], [196, 938], [214, 1240], [206, 1560], [-60, 1560]], `<path d="${hol}" fill="${M.seatS}" opacity="${(0.75 * u).toFixed(2)}"/><path d="${core}" fill="${M.seatD}" opacity="${(0.8 * u).toFixed(2)}"/><path d="${b}" fill="${M.seatD}" opacity=".6"/><path d="${a}" fill="${M.plastic}" opacity=".5"/><path d="${lip}" fill="${M.plastic}" opacity="${(0.6 * u).toFixed(2)}"/>`);
}
// MIRROR (9, 10): what "seat" (she sits in the middle, seen whole) | "behind" (right behind his headrest) | "eye"
const REST = { x0: 250, x1: 830, y: 985 };
export function mirror(s) {
  open(s.mood ?? "night"); const W = OUT.outside("OUT_ROAD", s.t, { rain: 0.6, ...s.world }), R = BT.inside("MIRROR", s.t, { drive: s.drive ?? 1, reflect: s.what === "seat" ? undefined : s.what === "eye" ? false : undefined, ...s.taxi }), g = R.glass.mirror, L = s.light ?? 1; let her, beam = "";
  const ray = (lamp) => (s.beamTo && L > 0 && !(s.sweep > 0.2 && s.sweep < 0.8) ? LD.ladyBeam({ from: [lamp.x, lamp.y], to: s.beamTo, w0: lamp.r * 1.7, w1: s.beamW ?? 360, a: s.beamA ?? 0.34, light: L, t: s.t }) : "");
  if (s.what === "eye") her = clipTo(g, `<rect width="1080" height="1920" fill="${M.gap}"/>` + LD.ladyEye({ x: 540, y: 872, r: 430, light: L, t: s.t, near: 1, k: 1500, ...s.her }) + edgeRoots(s.t, s.shake ?? 0));
  else if (s.what === "behind") { const o = { x: 540, y: 800, k: 600, t: s.t, ...s.her }, h = LD.ladyHead({ ...o, light: L, near: 0.6 }), b = LD.ladyBody("behind", { ...o, rest: REST }); her = clipTo(g, R.wrap(h.back + b.back + b.front + h.front + headrest(REST) + b.hands)); beam = ray(h.at.lamp); }
  else { const q = ladyGlass("mirror", { outline: calm(g, s), clear: true, t: s.t, light: L, head: { ...V.MIRROR.heads.lady, ...s.her }, body: s.body }); her = R.wrap(q.svg); beam = ray(q.at.lamp); }
  return shot(s, W.back + W.mid + W.light + R.back + her + (s.sweep > 0 && s.sweep < 1 ? wiperShade(g, s.sweep) : "") + R.mid + R.front + R.wrap(beam) + R.light);
}
// the shadow of a wiper goes over the glass once, u 0..1: behind it she is nearer
function wiperShade(g, u) { const x = lerp(-420, 1500, u), q = (a, b) => [x + a, b]; return clipTo(g, `<path d="${SX.po([q(-330, 520), q(250, 520), q(380, 1220), q(-250, 1220)])}" fill="${M.gap}" opacity=".62"/><path d="${SX.po([q(-240, 520), q(180, 520), q(310, 1220), q(-160, 1220)])}" fill="${E.ink}" opacity=".94"/><path d="${SX.po([q(186, 520), q(206, 520), q(336, 1220), q(316, 1220)])}" fill="${M.wet}" opacity=".5"/>`); }
// 10: roots that hold the lamp at the edge of the glass. They creep; on her words (shake 0..1) they tremble, 12-16 px at the tips; one tip feels along the inside of the frame
function edgeRoots(t, shake) {
  const L = [[[-10, 640], [70, 690], [150, 676], [212, 730], [262, 712]], [[-10, 760], [60, 800], [118, 846], [176, 838], [214, 872]], [[-10, 1010], [64, 980], [130, 1010], [196, 984], [250, 1012]], [[20, 1190], [110, 1120], [190, 1108], [262, 1060], [330, 1072]], [[180, 1190], [246, 1140], [330, 1128], [402, 1140]], [[1090, 610], [1010, 668], [930, 660], [868, 706], [812, 694]], [[1090, 740], [1024, 790], [962, 780], [912, 826], [868, 820]], [[1090, 900], [1030, 930], [974, 916], [930, 950]], [[200, 540], [262, 600], [340, 604], [398, 640]], [[760, 540], [720, 596], [650, 604], [606, 634]]];
  const tr = (p, i) => p.map(([x, y], j) => { const a = j / (p.length - 1), z = 14.5 * shake * Math.sin(Math.PI * a * 0.5 + 0.001); return [x + z * Math.sin(t * 71 + i * 2.1 + j * 0.7), y + z * Math.cos(t * 63 + i * 1.3 + j * 0.9)]; });
  const near = L.map((p, i) => strand(feel(tr(p, i), t, i + 11, 7), { w0: [46, 34, 40, 50, 26, 48, 38, 30, 26, 24][i], w1: 5, g: creepAt(t, i + 2, 0.82, 1, 0.3), n: 12, seed: i + 21, knots: 3, ik: 6, grain: 3 }));
  // the feeler: comes up from the lower right, its tip taps along the frame's inner edge
  const w = 0.5 + 0.5 * Math.sin(t * 2.3), tap = Math.max(0, Math.sin(t * 9.4)) ** 3, f = [[1090, 1080], [1000, 1040], [900, 1052], [820, 1092], [lerp(770, 690, w), 1128 - 10 * tap], [lerp(728, 636, w), 1160 - 24 * tap]];
  return tie(near, { shadow: [9, 14, 0.5] }) + tie([strand(tr(f, 17), { w0: 54, w1: 7, n: 16, seed: 44, knots: 4, ik: 6, grain: 3 }), strand(tr([[900, 1052], [860, 1100], [838, 1130], [846, 1158]], 18), { w0: 22, w1: 4, n: 8, seed: 45, ik: 5 })], { shadow: [8, 12, 0.5] });
}
export function headrest(r) { const b = [r.x0, r.y - 14, r.x1, r.y + 330], p = SX.rp(SX.box(...b), 70); return SX.T(p, M.seat, "", 8) + SX.vinyl(p, b, { seed: 7, extra: "" }) + SX.film(b, { seed: 3 }); }
// PHONE (13, 14a, 15a, 15c, 17a, 17c).  phone = fields of phone(); small.him / small.womanOpts; small.pt = the second at which the small picture's people stand still (frozen)
const TONE = (m) => (Array.isArray(m) ? BD.mix(TONE(m[0]), TONE(m[1]), clamp(m[2])) : m === "wrong" ? "#6f7a70" : "#8b8270");   // the towel hangs behind the captions: night cloth
export function phone(s) {
  open(s.mood ?? "hope"); const W = OUT.outside("OUT_ROAD", s.t, { rain: 0.12, tree: 0, lite: true, ...s.world }), R = BT.inside("PHONE", s.t, { drive: s.drive ?? 1, mirror: "towel", towelTone: TONE(s.mood ?? "hope"), warm: s.phone?.lit ?? 1, ...s.taxi }), sml = s.phone?.small ?? {};
  const p = PH.phone(s.t, { state: "call", ...s.phone, small: { driver: himSmall(sml.pt ?? s.t, sml.him), ...sml } });
  return shot(s, W.back + W.mid + W.light + R.back + R.mid + R.wrap(p.back + p.front) + R.front + R.wrap(p.spill) + R.light);
}
const himSmall = (t, o = {}) => (p) => { const { dx = 0, dy = 0, dk = 1, ...q } = o, d = DR.driver("bust", { ...p, x: p.x + dx * p.k, y: p.y + dy * p.k, k: p.k * dk, t, towel: "none", ...q }); return man(d) + d.hands; };
// SMALL (14b, 15b, 17b): true 0 = the young woman, 1 = the mask
export function small(s) {
  open(s.mood ?? "wrong"); const lady = (p) => { const o = { ...p, t: s.t, light: s.light ?? 1, near: 1, ...s.her }, b = LD.ladyBody("seat", { ...o, edge: 1700 }), h = LD.ladyHead(o); return h.back + b.back + b.front + h.front + h.light; };
  return shot(s, PH.smallPicture(s.t, { frame: "full", driver: himSmall(s.t, { expr: "afraid", ...s.him }), lady, true: s.true ?? 0, womanOpts: s.woman, drive: s.drive ?? 1 }).svg);
}
// ================================================================= OUTSIDE
// NOSE (3)
export function nose(s) {
  open(s.mood ?? "road"); const W = OUT.outside("NOSE", s.t, { ...s.world }), h = W.at("head"), m = W.at("mirror"), w = m.w / 2, e = w * 0.34, d = DR.driver("bust", { x: h.x, y: h.y, k: h.k, t: s.t, expr: "forced", ride: 0, ...s.him });
  const q = ladyGlass("mirror", { rect: { x0: m.x - w, x1: m.x + w, y0: m.y - e, y1: m.y + e }, r: 12, t: s.t, light: s.light ?? 1, rain: false, sheen: 0.1 });
  const mir = `<path d="${SX.po(roundRect({ x0: m.x - w - 7, x1: m.x + w + 7, y0: m.y - e - 7, y1: m.y + e + 7 }, 16))}" fill="${M.dash}" stroke="${E.ink}" stroke-width="4"/>` + q.svg + glow(m.x - w * 0.36, m.y - 2, 46, E.yellow, 0.75 * (s.light ?? 1));
  return shot(s, W.back + W.clip(man(d) + mir) + W.mid + W.front + W.light);
}
// his two lights on what they meet: the same picture once more, lighter, in two slanted hard-edged ovals with one lighter tone inside; they wander from the seat over the open door to the roots
function lampsOver(id, x, t) {
  if (x == null) return ""; const one = (dx, y, col, sd, k) => { const cx = x + dx + 26 * Math.sin(t * 1.1 + sd), cy = y + 34 * Math.sin(t * 0.8 + sd * 2), rot = -16 + 4 * Math.sin(t * 0.9 + sd), a = SX.oval(cx, cy, 232 * k, 168 * k, sd, 16, 0.03, rot), b = SX.oval(cx + 10, cy + 14, 150 * k, 104 * k, sd + 5, 13, 0.04, rot), c = (d, f, tint, op) => { const q = BD.uid("lo"); return `<clipPath id="${q}"><path d="${d}"/></clipPath><g clip-path="url(#${q})"><use href="#${id}" style="filter:brightness(${f})"/><path d="${d}" fill="${tint}" opacity="${op}" style="mix-blend-mode:soft-light"/><path d="${d}" fill="${tint}" opacity="${op * 0.1}"/></g>`; }; return c(a, 1.5, col, 0.7) + c(b, 2.3, col, 0.95); };
  return one(-215, 1270, E.whiteLamp, 2, 0.92) + one(210, 1286, E.yellow, 6, 1);
}
// WRECK (8): the other taxi, seen through his own side window
export function wreck(s) {
  open(s.mood ?? "road"); const W = OUT.outside("WRECK", s.t, { fog: false, ...s.world }), r = BP.road(s.t, s.drive ?? 1), id = BD.uid("wr");
  return shot(s, `<g id="${id}">${W.back + W.mid + W.front}</g>` + lampsOver(id, W.at("lights").x, s.t) + W.light) + G(`translate(${r.x.toFixed(2)} ${r.y.toFixed(2)})`, sideWindow(s.t));
}
// his own door from inside: roof edge, the post toward the windscreen (our right = the front), the sill with the lock knob, drops that run back along the glass
function sideWindow(t) {
  const hole = [[-80, 118], [420, 96], [900, 128], [980, 420], [1010, 900], [1024, 1610], [-80, 1640]], out_ = [[-80, -80], [1180, -80], [1180, 2000], [-80, 2000]], hp = SX.rp(hole, [4, 60, 90, 60, 60, 80, 4]), [d, f] = grad("lin", [0, 1610, 0, 1920], [0, M.dashL, 1], [0.08, M.dash, 1], [1, M.dashS, 1]);
  let dr = "", run = ""; for (let i = 0; i < 34; i++) { const h = (n) => BD.hash(i * 7.3 + n), x = 30 + 940 * h(1), v = (t * (0.02 + 0.05 * h(2)) + h(3)) % 1, y = 140 + 1440 * v, z = 3 + 5 * h(4); if (y > 1000 && y < 1480 && x > 200 && x < 860 && i % 3) continue; dr += SX.teardrop ? SX.teardrop(x, y, z, 1.2) : ""; if (i % 4 === 0) run += `M${x.toFixed(1)},${y.toFixed(1)}q${(6 * h(5)).toFixed(1)},-60 ${(10 * h(6)).toFixed(1)},-${(90 + 80 * h(7)).toFixed(1)}`; }
  const pp = SX.po([[-80, 1716], [1010, 1690], [1040, 1722], [1052, 2000], [-80, 2000]]), panel = SX.T(pp, M.seatS, SX.F(SX.po([[-80, 1716], [1010, 1690], [1024, 1716], [-80, 1744]]), M.seat, 0.9) + SX.F(SX.po([[420, 1700], [520, 1700], [430, 2000], [320, 2000]]), M.plastic, 0.1) + SX.F(SX.po([[546, 1698], [566, 1698], [480, 2000], [452, 2000]]), M.plastic, 0.12), 7) + `<path d="M-80,1762L1036,1738" fill="none" stroke="${M.seatL}" stroke-width="3" stroke-dasharray="16 11" opacity=".6"/>` + SX.T(SX.rp([[690, 1806], [880, 1770], [890, 1800], [700, 1840]], 14), M.dashL, "", 7) + SX.T(SX.rp(SX.box(660, 1786, 728, 1854), 32), M.dash, "", 7) + SX.T(SX.rp(SX.box(858, 1742, 902, 1812), 20), M.dashL, "", 6);
  return `<path d="${run}" fill="none" stroke="${M.wet}" stroke-width="3" opacity=".3" stroke-linecap="round"/><path d="${dr}" fill="${E.drop}" opacity=".5"/>` + d + `<path fill-rule="evenodd" d="${SX.po(out_)}${hp}" fill="${M.roofS}"/><path d="${SX.po([[-80, 1652], [1040, 1622], [1180, 1600], [1180, 2000], [-80, 2000]])}" fill="${f}"/>`
    + `<path d="${SX.po([[930, 150], [966, 158], [1060, 900], [1074, 1590], [1040, 1610], [1026, 900], [996, 420]])}" fill="${M.roof}"/><path d="${hp}" fill="none" stroke="${E.ink}" stroke-width="16"/><path d="M-80,1660L1030,1630" stroke="${M.dashL}" stroke-width="7" opacity=".8" fill="none"/><path d="M-80,106L420,84L900,114" stroke="${M.roofL}" stroke-width="6" opacity=".6" fill="none"/><path d="M-80,1790L1140,1758" stroke="${E.ink}" stroke-width="7" fill="none" opacity=".8"/>`
    + SX.T(SX.rp(SX.box(148, 1560, 176, 1660), 12), M.dashL, "", 7) + SX.T(SX.rp(SX.box(136, 1646, 188, 1668), 8), M.dash, "", 6) + panel;
}
// his own eyelids over the picture: u 0 open .. 1 shut
export function lids(u) {
  if (u <= 0.01) return ""; const a = lerp(-260, 1000, u), b = lerp(2180, 960, u), c = 210 * (1 - u * 0.6), lash = (y, g) => `<path d="M-40,${y - g * c}Q540,${y + g * c} 1120,${y - g * c}" fill="none" stroke="#2a1712" stroke-width="26"/>`;
  return `<path d="M-40,-60H1120V${a - c}Q540,${a + c} -40,${a - c}Z" fill="#0b0708"/><path d="M-40,1980H1120V${b + c * 0.5}Q540,${b - c * 0.5} -40,${b + c * 0.5}Z" fill="#0b0708"/>` + lash(a, 1);
}

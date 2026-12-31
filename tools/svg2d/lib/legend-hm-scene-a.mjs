// Hide your teeth: THE SCENES A (the house, the well, the white wall, dawn): shots 1 2 8 9 10 11 12 13 14 22 23 24 25 26 27. Composer SA (Opus 5.6), 24 Dec 2026. Shots of the road, the Mule, the village = legend-hm-scene-b.mjs.
// ============================== USAGE ==============================
//   import * as SA from "./legend-hm-scene-a.mjs";      SA.draw(shot, t, x) -> svg body      SA.moodOf(shot, x) -> [a, b, u] | null      SA.HITS = { "14.burst": seconds after the shot's start }
//   One function per framing F.xx(S) takes a plain STATE; stateOf(shot, t, x) types the motion from the clock of the shot (x.s, x.word, x.f0). No absolute time anywhere.
//   BED (1), HUSH (13): one picture, PP.coverMouth. PALM (2A) is the same call as SB's 31B with size "girl".
//   K(s, [[time, value], ...]) = eased keys; values may be numbers or points. spring(u) = arrives a little too far and settles.
// ===================================================================
import * as HM from "./legend-hm-look.mjs";
import * as HP from "./legend-hm-plan.mjs";
import * as PP from "./legend-hm-people.mjs";
import * as NP from "./legend-hm-people-near.mjs";
import * as HH from "./legend-hm-house.mjs";
import * as HR from "./legend-hm-props.mjs";
import * as DY from "./legend-hm-day.mjs";
import * as RD from "./legend-hm-road.mjs";
import { logHand } from "./limbs.mjs";
import { holeNear, bridle, scar } from "./folklore/cast/hm-mule.mjs";
const { E, M } = HM, V = HP.VIEWS, TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, sm = (a, b, v) => ss((v - a) / (b - a));
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export const K = (s, L) => { if (s <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (s < L[i][0]) return mixV(L[i - 1][1], L[i][1], ss((s - L[i - 1][0]) / (L[i][0] - L[i - 1][0]))); return L[L.length - 1][1]; };
const spring = (s, a, d, over = .12) => { const u = (s - a) / d; if (u <= 0) return 0; return u < 1 ? (1 + over) * ss(u) : 1 + over * Math.exp(-(u - 1) * 3.2) * Math.cos((u - 1) * 4.6); };
const pulse = (s, a, d) => (s < a || s > a + d ? 0 : 1 - (s - a) / d);
const at = (view, who) => { const [x, y, k] = V[view].people[who]; return { x, y, k }; };
const cam = (z, p, svg, dx = 0, dy = 0) => `<g transform="${HP.push(z, p, dx, dy)}">${svg}</g>`;
const shift = (x, y, s) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${s}</g>`;
const smoke = (x, y, k, t, a = 1, n = 3) => { let o = ""; for (let i = 0; i < n; i++) { const f = i * 1.7, P = []; for (let j = 0; j <= 7; j++) { const v = j / 7; P.push([x + (i - (n - 1) / 2) * .16 * k + Math.sin(v * 5.2 - t * 1.5 + f) * k * .2 * v + (i - 1) * .16 * k * v, y - v * k * (1 + .2 * i)]); } o += HM.taper ? `<path d="${ribbon(P, k * .05)}" fill="${E.smoke}" opacity="${(.5 * a * (1 - i * .12)).toFixed(2)}"/>` : ""; } return o; };
function ribbon(P, w) { const L = [], R = [], n = P.length - 1; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = w * Math.sin(Math.PI * (.06 + .94 * i / n)) * (1 + .7 * i / n); L.push([p[0] - (b[1] - a[1]) / l * h, p[1] + (b[0] - a[0]) / l * h]); R.push([p[0] + (b[1] - a[1]) / l * h, p[1] - (b[0] - a[0]) / l * h]); }); return HM.smoothPath ? path([...L, ...R.reverse()]) : ""; }
const path = (P) => { const n = P.length, q = (i) => P[(i + n) % n], f = (v) => v.toFixed(1); let d = `M${f(P[0][0])} ${f(P[0][1])}`; for (let i = 0; i < n; i++) { const a = q(i - 1), b = q(i), c = q(i + 1), e = q(i + 2); d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; } return d + "Z"; };

export const HAS = [1, 2, 8, 9, 10, 11, 12, 13, 14, 22, 23, 24, 25, 26, 27];
// ------------------------------------------------------------ the film's lights
export function moodOf(shot, x) {
  if (shot === 2) return x.framing === "B" ? ["night", "morning", .07] : null;
  if (shot === 10 && x.framing === "B") return ["fire", "fire", 0];
  if (shot === 14) return ["sunset", "night", .85 * sm(.75, 1.15, x.s)];
  if (shot === 24 && x.framing === "B") return ["lamp", "night", x.s >= moonAt(x) - 1e-6 ? 1 : 0];
  if (shot === 26 && x.framing === "C") return ["dusk", "fire", .5 * sm(0, .25, x.s - (x.word("L25", 9) - x.t0))];
  if (shot === 27 && x.framing === "C") return ["dusk", "fire", .3 * sm(0, 1.1, x.t0 + x.s - x.f0)];
  return null;
}
const sweepOf = (x) => (x.t0 + x.s - x.f0 - .72) / .85;
const moonAt = (x) => x.f0 - x.t0 + 2.5;

// the big simple hand at the end of a person's own arm. p = the middle of its palm on the screen, ang = way of the fingers (deg), z = its length in hh -> { arm: for hands.L | R, w: wrist, draw(shape a, shape b, blend) }. side -1 = thumb on the upper side when the fingers point left
const D2 = Math.PI / 180;
function bigOn(who, k, p, ang, z = .5, side = -1) { const S = z * k, c = Math.cos(ang * D2), n = Math.sin(ang * D2), w = [p[0] - c * .56 * S, p[1] - n * .56 * S], hl = (who === "rosa" ? .48 : .54) * k; return { w, S, c, n, arm: { at: [w[0] + c * .55 * hl, w[1] + n * .55 * hl], pose: "relax", aim: [c, n, .1], art: "" }, draw: (a, b, u) => { const H = PP.bigHand(w, ang, side, S, { a, b, u, skin: PP.skinOf(who), lt: 1, lw: Math.max(4.5, .0205 * k) }); logHand({ owner: who + ".big", wrist: w, tip: H.tip, grip: H.grip, pose: "relax", big: true }); return H.svg; } }; }

// his shirt cuff closes round the wrist of the big hand and covers the open end of the sleeve
const cuffOn = (h, e, k) => { const ex = e[0] - h.w[0], ey = e[1] - h.w[1], l = Math.hypot(ex, ey) || 1, f = .8 * (1 - sm(.3, .7, l / k)), ax = lerp(ex / l, -h.c, f), ay = lerp(ey / l, -h.n, f), m = Math.hypot(ax, ay) || 1, dx = ax / m, dy = ay / m, q = (d) => [h.w[0] + dx * d * k, h.w[1] + dy * d * k], w = .195 * k / h.S, len = lerp(.15, .34, sm(.3, .75, l / k)); return PP.sleeveBig(q(-.03), q(len), h.S, { f: M.shirt, d: M.shirtS }, { lw: Math.max(4.5, .0205 * k), plain: true, bow: 0, W0: w, W1: w * 1.1 }); };
// the forearm points at us: the open end of the sleeve is filled with the cuff
const cuffEnd = (h, e, k) => { const l = Math.hypot(e[0] - h.w[0], e[1] - h.w[1]) / k, a = 1 - sm(.55, .95, l), r = .215 * k; if (a < .02) return ""; const c = [h.w[0] + (e[0] - h.w[0]) * .12, h.w[1] + (e[1] - h.w[1]) * .12], lw = Math.max(4.5, .0205 * k); return `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${(r * (.8 + .2 * a)).toFixed(1)}" fill="${M.shirtS}" stroke="${E.ink}" stroke-width="${(lw * 2 * a).toFixed(1)}" paint-order="stroke"/>`; };

// ------------------------------------------------------------ the framings
const F = {
  bed(S) {
    const R = HH.house("BED", { t: S.t, slide: S.slide, lamp: S.lamp }), C = PP.coverMouth({ t: S.t, close: S.close, hold: S.hold, a: S.old, b: S.girl, light: { from: [186, 740], col: E.flameL ?? "#ffb060", a: .5 } }), q = at("BED", "rosaOld"), Z = PP.person("rosaOld", { ...q, x: q.x - 2, y: q.y + 56, t: S.t, pose: "chairSleep", lap: true, yaw: -24, headYaw: -22, roll: -24 + 1.2 * Math.sin(S.t * 1.5), pitch: 13, wear: "shawl", hands: { L: { at: [q.x - 62, q.y + 330], pose: "rest", palm: "down", aim: [-.6, .5, .6], z: .55, swing: 20 }, R: { at: [q.x - 6, q.y + 318], pose: "rest", palm: "down", aim: [-.85, .3, .5], z: .6, swing: 26 } } }), keep = `<clipPath id="sa1"><rect x="300" y="700" width="${(q.x + 22 - 300).toFixed(0)}" height="500"/></clipPath><use href="#sa1l" clip-path="url(#sa1)"/>`;   // the skirt falls in FRONT of the seat, but behind the right arm of the chair
    const g = C.at.hand;
    return cam(S.z, S.p, R.back + Z.front + `<g id="sa1l">${Z.lap}</g>` + R.mid + keep + Z.hands + C.back + (R.lap ?? "") + C.front + (S.glint > .02 ? HR.sparkStar(g[0] + 46, g[1] - 30, 50 * S.glint, 1) : "") + (R.front ?? "") + (R.light ?? ""), S.dx);
  },
  palm(S) { const R = HH.house("PALM", { t: S.t }), P = NP.palm({ t: S.t, open: S.open, sink: S.sink }); return cam(S.z, [560, 1000], R.back + P.svg + (R.front ?? "") + R.light); },
  ceil(S) {
    const R = HH.house("CEIL", { t: S.t, sweep: S.sweep, moon: 1 }), a = R.at.sweep?.[2] ?? 0, P = PP.person("girl", { ...at("CEIL", "girl"), t: S.t, pose: "stand", legs: false, yaw: 0, headYaw: S.hy, roll: S.roll, expr: S.expr, look: S.look, blink: S.blink, light: { from: [R.at.sweep?.[0] ?? 0, 600], col: E.flame, a: a } });
    return cam(S.z, [560, 1130], R.back + P.svg + R.front + (R.light ?? ""));
  },
  well(S) {
    const R = DY.day("WELL", { t: S.t }), Y = PP.person("young", { ...at("WELL", "young"), t: S.t, pose: "monsterPlay", ...S.he }), P = PP.person("rosa", { ...at("WELL", "rosa"), t: S.t, ...S.she });
    return cam(S.z, S.p, R.back + `<clipPath id="sa8"><rect x="-200" y="0" width="1500" height="1500"/></clipPath><g clip-path="url(#sa8)">${P.svg}</g>` + R.front + Y.svg + R.light);
  },
  wellnear(S) {
    const R = DY.day("WELLNEAR", { t: S.t, slip: S.slip, pull: S.pull }), Y = PP.person("young", { ...at("WELLNEAR", "young"), t: S.t, legs: false, ...S.he }), rp = R.at.rope;
    // both fists close round the rope, one above the other: the near arm above, the far arm below, elbows down and apart, never crossed. The rope runs through them.
    const g = clamp(S.grab, 0, 1.04), k = 330, SZ = .5 * k, rpx = (y) => lerp(rp[0], 560 + 14 * (S.pull ?? 0), clamp((y - 860) / 480)), yU = 1006 + S.drop, yL = 1172 + S.drop, hold = (y, from, a0, a1) => { const an = lerp(a0, a1, clamp(g)), c = Math.cos(an * Math.PI / 180), n = Math.sin(an * Math.PI / 180), gp = [lerp(from[0], rpx(y) + 4, g), lerp(from[1], y, g)], w = [gp[0] - c * .5 * SZ, gp[1] - n * .5 * SZ]; return { an, w, c, n }; }, U = hold(yU, S.from, 196, 194), L = hold(yL, [560, 1392], 186, 226), hl = .5 * k, arm = (h, z, pole, sw) => ({ at: [h.w[0] + h.c * .55 * hl, h.w[1] + h.n * .55 * hl], z, pose: "relax", aim: [h.c, h.n, .1], art: "", pole, swing: sw });
    const hd = S.both ? { L: arm(L, .6, [.55, 1, .1], 10), R: arm(U, 1.0, [.45, 1, .1], 30) } : { L: { at: [560, 1392], pose: "rest", palm: "down", aim: [-.96, -.1, .25], z: .8, pole: [.8, 1, .1] } };
    const P = PP.person("rosa", { ...at("WELLNEAR", "rosa"), t: S.t, legs: false, gesture: S.both ? 0 : S.gesture, ...S.she, y: 830 + .3 * S.drop, hands: hd });
    const fists = S.both ? [["rosa.L", L], ["rosa.R", U]].map(([n, h]) => { const H = PP.bigHand(h.w, h.an, -1, SZ, { a: "flat", b: "shut", u: clamp(g * 1.15 - .15), skin: PP.skinOf("rosa"), lt: 1, lw: 6.8 }); PP.logBig(n, h.w, n === "rosa.L" ? P.at.elbowL : P.at.elbowR, H, SZ, "grip"); return H.svg; }).join("") : "";
    const peel = HR.peelGrin({ x: Y.at.mouth[0] + 4, y: Y.at.mouth[1] - 6, k: 1.02 * S.peelK, ang: S.he.roll ?? 0, bend: .35 });
    return cam(S.z, [545, 900], R.back + Y.svg + peel.svg + P.back + P.front + R.front + P.hands + fists + (R.light ?? ""), 0, S.jolt);
  },
  face10(S) {
    const R = DY.day("FACE10", { t: S.t }), P = PP.person("rosa", { ...at("FACE10", "rosa"), t: S.t, legs: false, burn: 1, ...S.she });
    return cam(S.z, [540, 1020], R.back + P.svg + (R.front ?? "") + (R.light ?? ""));
  },
  bar10(S) {
    const y = 1088, R = RD.road("GRIPA", { t: S.t, fire: { at: [540, 1500], a: 1 } }), H = holeNear({ x: 540, y: 560, k: 560, aim: [0, 1], from: [900, -200], t: S.t, breath: S.breath, seen: .25, bridle: false }), B = bridle({ x: 540, y, k: 300, ang: S.ang, swing: S.swing, hot: .4, t: S.t, straps: .8 });
    return cam(S.z, [540, 1020], R.back + R.ground + H.neck + H.hole + H.fire + B.svg + (R.front ?? "") + (R.light ?? ""));
  },
  wall(S) {
    const R = DY.day("WALL", { t: S.t, sun: S.sun, melt: S.melt }), P = PP.person("rosa", { ...at("WALL", "rosa"), t: S.t, burn: 1, light: { from: [-200, 700], col: E.sunLow, a: .4 }, ...S.she }), Y = PP.person("young", { ...at("WALL", "young"), t: S.t, light: { from: [-200, 700], col: E.sunLow, a: .4 }, ...S.he });
    return cam(S.z, S.p, R.back + P.svg + Y.svg + (R.front ?? "") + (R.light ?? ""), 0, 74);
  },
  near(S) {   // his open hand comes to her cheek; at "dead" her hand closes round his cuff: fingers over the sleeve, his hand open beyond it
    const R = DY.day("NEAR", { t: S.t, sun: S.sun, shadow: S.shadow }), qy = at("NEAR", "young"), qr = at("NEAR", "rosa"), h1 = bigOn("young", qy.k, S.his.at, S.his.ang, .54), Y = PP.person("young", { ...qy, t: S.t, ...S.he, hands: { L: { ...h1.arm, z: S.his.z, swing: 30 } } });
    const w = Y.at.wristL, e = Y.at.elbowL, fa = Math.atan2(e[1] - w[1], e[0] - w[0]) / D2, hold = [lerp(w[0], e[0], .2), lerp(w[1], e[1], .2)], c = S.c, h2 = bigOn("rosa", qr.k, [lerp(S.her.at[0], hold[0], c), lerp(S.her.at[1], hold[1], c)], lerp(S.her.ang, fa - 90 - 14, c), .5), P = PP.person("rosa", { ...qr, t: S.t, burn: 1, ...S.she, hands: { R: { ...h2.arm, z: .95, swing: 20 } } });
    return cam(S.z, [560, 940], R.back + P.back + P.front + Y.back + Y.front + Y.hands + cuffEnd(h1, e, qy.k) + h1.draw("flat", "open", S.his.open) + cuffOn(h1, e, qy.k) + P.hands + h2.draw("flat", "flat", 0) + (R.front ?? "") + (R.light ?? ""));
  },
  hush(S) {
    const R = DY.day("HUSH", { t: S.t, sun: S.sun }), C = PP.coverMouth({ from: "rosa", on: "young", t: S.t, close: S.close, hold: S.hold, a: S.she, b: S.he });
    return cam(S.z, S.p, R.back + C.svg + (R.front ?? "") + (R.light ?? ""));
  },
  cane(S) {
    const R = DY.day("CANE", { t: S.t, sun: S.sun, part: S.part, burst: S.burst, fall: S.fall }), Y = PP.person("young", { ...at("CANE", "young"), t: S.t, ...S.he }), P = S.she.k !== 0 ? PP.person("rosa", { ...at("CANE", "rosa"), t: S.t, burn: 1, ...S.she }) : null;
    return cam(S.z, S.p, R.back + (S.inside ? "" : R.front ?? "") + (P ? `<g opacity="${S.a}">${P.back + P.front + (S.pushing ? "" : P.hands)}</g>` : "") + (S.inside ? R.front ?? "" : "") + Y.svg + (S.pushing ? P.hands : "") + (R.light ?? ""), S.dx);
  },
  dawn(S) {
    const R = RD.road("DAWN", { t: S.t, fog: 1 }), P = PP.person("rosa", { ...at("DAWN", "rosa"), t: S.t, pose: "kneelSit", jacket: true, soot: 1, burn: .45, ...S.she }), Y = PP.person("young", { ...at("DAWN", "young"), t: S.t, pose: "kneel", jacket: false, ...S.he, hands: { R: { at: [515, 1420], pose: "rest", palm: "down", aim: [.8, .35, .2], z: .7, swing: 20 } } }), bx = 790, by = 1720;
    return cam(S.z, S.p, R.back + R.ground + P.svg + Y.svg + wrap(Y.at.handR, Y.at.wristR, 330) + bridle({ x: bx, y: by, k: 200, ang: -8, lie: 1, hot: S.hot, t: S.t }).svg + smoke(bx, by - 20, 330, S.t, S.smoke) + (R.front ?? "") + (R.light ?? ""), 0, -100);
  },
  porch(S) {
    const R = HH.house("PORCH", { t: S.t }), A = PP.person("rosaOld", { ...at("PORCH", "rosaOld"), t: S.t, pose: "sit", wear: "shawl", ...S.rosa }), O = PP.person("old", { ...at("PORCH", "old"), t: S.t, wear: "day", pose: "sit", ...S.he }), G = PP.person("girl", { ...at("PORCH", "girl"), t: S.t, wear: "check", pose: "sit", ...S.girl });
    return cam(S.z, S.p, R.back + A.svg + O.svg + G.svg + (R.front ?? "") + (R.light ?? ""));
  },
  ring(S) {   // 23B: his open palm comes to her from the right, her finger goes into the ring
    const R = HH.house("PORCH", { t: S.t }), P = NP.palm({ x: 1080 - 595, y: 1290, k: 400, open: S.open, sink: S.sink, t: S.t }), ring = [1080 - P.at.ring[0], P.at.ring[1]], tip = [lerp(ring[0] - 170, ring[0], S.touch), lerp(ring[1] + 190, ring[1] + 4, S.touch)];
    const G = PP.person("girl", { x: 330, y: 760, k: 470, t: S.t, wear: "check", ...S.girl, hands: { L: { at: tip, pose: "point", aim: [.8, -.55, .15], z: 1.0, swing: 24 } } });
    return cam(1.02 + S.push, [540, 1100], cam(1.75, [560, 1010], R.back) + G.back + G.front + `<g transform="translate(1080 0) scale(-1 1)">${P.svg}</g>` + G.hands + (R.light ?? ""));
  },
  fence(S) {
    const R = DY.day("FENCE", { t: S.t }), c = R.at.road ? R.at.road(S.far) : V.FENCE.cart, C = HR.cart({ x: S.cart[0], y: S.cart[1], k: S.cart[2], t: S.t, wave: 1 }), post = R.at.post, P = PP.person("old", { x: 262, y: 700, k: 285, t: S.t, wear: "day", ...S.he, hands: { R: { at: [post[0] + 6, post[1] + 130], pose: "grip", aim: [.8, -.25, .3], z: .55, pole: [.1, 1, 0] } } });
    void c; return cam(S.z, S.p, R.back + C.svg + P.back + P.front + (R.front ?? "") + P.hands + (R.light ?? ""));
  },
  chest(S) {
    const R = HH.house("CHEST", { t: S.t, open: S.open, lock: S.lock, lamp: S.lamp, moon: S.moon, shake: S.shake }), Z = PP.person("rosaOld", { ...at("CHEST", "rosaOld"), t: S.t, legs: false, expr: "asleep", yaw: -12, roll: 58, wear: "shawl" }), b = R.at.bridle, B = S.open > .04 ? bridle({ x: b[0], y: b[1] - S.hop * 34, k: 330, ang: S.hop * 9, swing: S.hop * 14, straps: 0, lie: 1, t: S.t, light: .25 }).svg : "";
    let man = "", hand = "";
    if (S.sit) { const q = PP.person("old", { ...at("CHEST", "old"), t: S.t, pose: "sit", wear: "night", ...S.he }); man = q.svg; }
    if (S.arm) { const sk = PP.skinOf("old"), g = S.arm.at === "lid" ? R.at.lidEdge : S.arm.at === "key" ? R.at.keyhole : null, p = g ? [g[0] + S.arm.d[0], g[1] + S.arm.d[1]] : S.arm.d, w = [p[0] - 125, p[1] + 10], H = PP.bigHand(w, S.arm.ang ?? 5, 1, 210, { a: S.arm.a ?? "flat", b: S.arm.b ?? "flat", u: S.arm.u ?? 0, skin: sk }), far = [-260, p[1] - 250]; hand = PP.sleeveBig(w, far, 210, { f: sk.f, s: sk.s, d: sk.s, l: sk.l }, { W0: .16, W1: .22 }) + PP.sleeveBig([lerp(w[0], far[0], .42), lerp(w[1], far[1], .42)], far, 210, { f: M.nshirt, d: M.nshirtS, l: M.shirtL }, { W0: .3, W1: .42 }) + H.back + (S.key !== undefined ? HR.key({ x: g[0] - 34 + S.keyX, y: g[1] + 4, k: .9, ang: S.key }).svg : "") + H.front; PP.logBig("old.near", w, far, H, 210, "relax"); }
    return cam(S.z, S.p, R.back + Z.svg + R.mid + B + R.front + man + hand + R.light);
  },
  bed2(S) {
    const R = HH.house("BED2", { t: S.t }), g = { ...at("BED2", "girl"), x: 290 }, O = PP.person("old", { ...at("BED2", "old"), t: S.t, pose: "halfOut", ...S.he, hands: { R: { at: [g.x + 84, g.y + 62], pose: "flat", aim: [-.99, -.05, .15], z: 1.5, pole: [.7, 1, .1] } } }), G = PP.person("girl", { ...g, t: S.t, pose: "sit", ...S.girl, hands: { R: { at: [lerp(O.at.wristR[0], O.at.elbowR[0], .3), lerp(O.at.wristR[1], O.at.elbowR[1], .3) + 8], pose: "grip", aim: [.5, -.8, .2], z: .9 } } }), Z = PP.person("rosaOld", { ...at("BED2", "rosaOld"), t: S.t, pose: "chairSleep", ...S.rosa, roll: 23, pitch: 15 });
    return cam(S.z, S.p, R.back + O.back + O.front + (R.lap ?? "") + G.back + G.front + O.hands + G.hands + (R.mid ?? "") + Z.svg + (R.front ?? "") + (R.light ?? ""));
  },
  kitchen(S) {
    const pos = [853, 1133], ins = bridle({ x: pos[0], y: pos[1], k: 113, straps: 0, hot: S.hot, t: S.t, lie: 1 }).svg, P = PP.person("rosaOld", { ...at("KITCHEN", "rosaOld"), t: S.t, pose: "sit", wear: "black", burn: 1, ...S.she }), R = HH.house("KITCHEN", { t: S.t, stop: S.stop, ember: S.glow, emberAt: P.at.mouth, burst: S.burst, glow: S.cracks, shake: S.shake, inside: ins });
    return cam(S.z, S.p, R.back + P.svg + (R.mid ?? "") + (R.front ?? "") + (R.light ?? ""), S.dx, S.dy);
  },
  step(S) { const R = HH.house("STEP", { t: S.t, fire: 0 }), P = PP.person("girl", { x: 470, y: 802, k: 160, t: S.t, dust: .3, ...S.girl }); return cam(S.z, S.p, R.back + P.svg + (R.front ?? "") + (R.light ?? "")); },
  prints(S) { const R = HH.house("PRINTS", { t: S.t, fire: S.fire }), P = PP.person("girl", { t: S.t, ...S.girl }); return cam(S.z, S.p, R.back + P.svg + (R.front ?? "") + (R.light ?? ""), S.dx, S.dy); },
  canewall(S) { const R = HH.house("CANEWALL", { t: S.t, fire: S.fire }), P = PP.person("girl", { ...at("CANEWALL", "girl"), t: S.t, ...S.girl, hands: { L: { at: [208, 1030], pose: "flat", palm: "away", aim: [-.35, -.93, 0], z: .35, pole: [-.2, 1, 0], ...(S.lh ?? {}) } } }); return cam(S.z, S.p, R.back + P.svg + (R.front ?? "") + (R.light ?? "")); },
};
// 22: the burnt hand lies wrapped in the torn sleeve of his shirt: one bundle of cloth over the hand, two turns, a loose end
function wrap(h, w, k) {
  const l = Math.hypot(h[0] - w[0], h[1] - w[1]) || 1, c = (h[0] - w[0]) / l, n = (h[1] - w[1]) / l, T = ([x, y]) => [w[0] + (x * c - y * n) * k, w[1] + (x * n + y * c) * k], lw = 7, P = (L) => path(L.map(T)), st = (L, a, q) => `<path d="${"M" + L.map((p) => T(p).map((v) => v.toFixed(1)).join(" ")).join("Q").replace(/Q([^Q]*)Q/, "Q$1 ")}" fill="none" stroke="${q}" stroke-width="${a}" stroke-linecap="round"/>`;
  return `<path d="${P([[.08, .1], [.02, .24], [.1, .4], [.2, .38], [.17, .22], [.22, .1]])}" fill="${M.shirtS}" stroke="${E.ink}" stroke-width="${lw}"/><path d="${P([[-.1, -.13], [.1, -.17], [.3, -.16], [.47, -.09], [.5, .04], [.42, .14], [.2, .17], [-.1, .14], [-.13, 0]])}" fill="${M.shirt}" stroke="${E.ink}" stroke-width="${lw}"/><path d="${P([[-.08, .05], [.15, .09], [.35, .06], [.48, .02], [.42, .12], [.2, .15], [-.08, .12]])}" fill="${M.shirtS}" opacity=".8"/>` + st([[.06, -.16], [.16, .0], [.06, .15]], 5, E.ink) + st([[.22, -.16], [.34, .0], [.24, .15]], 5, E.ink) + st([[.36, -.12], [.44, -.02], [.4, .1]], 4, E.ink);
}
// ------------------------------------------------------------ the motion
const ON = {
  1(t, x) {
    const s = x.s, B = x.framing === "B", b = x.f0 - x.t0, cl = K(s, [[0, .82], [.12, 1]]);
    const talk = x.talk("L02", t), hu = spring(s, .32, .22, .1);
    return ["bed", { t, slide: clamp((s - .4) / .8), lamp: 1, close: cl, hold: 1, glint: 1 - sm(.06, .2, s), z: B ? lerp(1.3, 1.38, clamp((s - b) / 1.75)) : 1 + .05 * clamp(s / 1.1), p: B ? [650, 850] : [700, 900],
      old: { talk, shake: 1, blink: 0, expr: talk > .02 || s > 1.1 ? "terror" : "dying", look: [.85, .3], roll: K(s, [[0, 0], [.5, 2], [1.05, -2], [1.2, 3], [1.9, 1], [2.8, 3]]), pitch: K(s, [[1.0, 0], [1.2, 5], [2.8, 3]]) },
      girl: { look: K(s, [[0, [-.75, -.2]], [.9, [-.75, -.25]], [1.1, [-.8, -.35]]]), shake: .25, blink: 0, roll: K(s, [[0, 0], [.4, -2], [1.2, 1], [2.8, -1]]), hands: hu > .01 ? { R: { at: mixV([800, 1450], [612, 1130], Math.min(1.04, hu)), z: lerp(.5, 1.1, clamp(hu)), pose: "relax", to: "grip", u: clamp(hu), aim: [-.75, -.6, .2], swing: 38 } } : {} } }];
  },
  2(t, x) {
    const s = t - x.f0;
    if (x.framing === "A") return ["palm", { t, z: 1 + .04 * s / 1.4, sink: spring(s, -.12, .4, .05), open: K(s, [[0, .35], [.12, .3], [.42, 1]]) }];
    const u = sweepOf(x), f = x.t0 + x.s, D = .72, uc = clamp(u);
    return ["ceil", { t, z: 1.12 + .1 * clamp(s / 2.6), sweep: uc, hy: K(s, [[0, -8], [D + .1, -34], [D + .3, -26], [D + .85, 34], [2.1, 26], [2.6, 8]]), roll: K(s, [[D, -3], [D + .85, 5], [2.6, 2]]), look: K(s, [[0, [-.1, -.5]], [D - .2, [-.2, -.4]], [D + .08, [-.95, -.2]], [D + .8, [.95, -.2]], [2, [.8, -.1]], [2.4, [0, 0]]]), expr: { from: "calm", to: "terror", u: sm(D - .1, D + .35, s) }, blink: 0 }];
  },
  8(t, x) {
    const s = x.s, on = 1 - sm(2.5, 2.8, s), st = Math.min(s, 2.8) * 1.15, w = s * 1.9;
    return ["well", { t, z: 1.06 + .16 * sm(1.8, 3.2, s), p: [700, 830],
      he: { x: 330 + 70 * Math.sin(w), y: 900 + 14 * Math.cos(w), yaw: 38 + 26 * Math.cos(w), headYaw: 42 + 14 * Math.cos(w), expr: { from: "laugh", to: "calm", u: 1 - on }, step: st },
      she: { yaw: -30, headYaw: -34, gesture: 1, expr: { from: "laugh", to: "sad", u: sm(1.9, 2.2, s) }, laughing: 1 - sm(1.85, 2.05, s), look: K(s, [[1.95, [-.7, .1]], [2.35, [-.35, .75]]]), pitch: K(s, [[1.95, 0], [2.5, 9]]), blink: pulse(s, 2.45, .18) } }];
  },
  9(t, x) {
    const s = x.s, SL = 2.55, G = SL + .22, g = spring(s, SL + .04, .24, .06), sh = pulse(s, G, .35) * Math.sin((s - G) * 50);
    return ["wellnear", { t, z: 1.02 + .05 * s / 3.5, slip: s < G ? clamp((s - SL) / .3) * .75 : lerp(.75, .55, sm(G, G + .25, s)), pull: s > G ? .8 * Math.exp(-(s - G) * 5) * Math.cos((s - G) * 22) : 0, jolt: sh * 7, grab: clamp(g, 0, 1.02), both: g > 0, from: [700, 960], drop: 64 * sm(G + .05, G + .15, s) - 34 * sm(G + .17, G + .5, s) + 5 * sm(G + .3, G + .5, s) * Math.sin((s - G) * 5), gesture: 1, peelK: Math.max(.05, spring(s, -.1, .25, .15)),
      he: { yaw: K(s, [[0, 100], [.42, 34]]), headYaw: K(s, [[0, 112], [.38, 24], [2.6, 22], [2.9, 40]]), expr: { name: "kind", open: 1.16, low: .1, bi: .05, bo: .056, iris: 1, cheek: 1 }, roll: K(s, [[.3, 0], [.6, -9], [1.1, 7], [1.6, -7], [2.2, 4], [2.7, 0]]), look: K(s, [[.4, [.6, 0]], [G, [.5, .1]], [G + .2, [.4, .7]]]), y: 860 - 10 * Math.abs(Math.sin(s * 5.2)) * (1 - sm(2.2, 2.6, s)) },
      she: { yaw: K(s, [[G - .1, -30], [G + .3, -44]]), headYaw: K(s, [[.3, -30], [SL, -28], [G + .22, -26], [G + .62, 46]]), expr: s < SL ? { from: "calm", to: "laugh", u: sm(.35, .7, s) } : s < G + .16 ? { from: "laugh", to: "sees", u: sm(SL, SL + .14, s) } : { from: "sees", to: "fear", u: .7 * sm(G + .16, G + .3, s) }, laughing: sm(.35, .7, s) * (1 - sm(SL - .1, SL + .1, s)), look: K(s, [[SL, [-.6, 0]], [SL + .1, [-.8, .6]], [G + .02, [-.8, .5]], [G + .16, [-.85, -.05]], [G + .3, [-.8, .1]], [G + .6, [.5, .8]]]), pitch: K(s, [[SL, 0], [G, 10], [G + .4, 15]]), burn: 0 } }];
  },
  10(t, x) {
    const s = x.s, z = 1.16 + .05 * s / 3.3;
    if (x.framing === "B") return ["bar10", { t, z, breath: .4 + .5 * Math.sin((t - x.f0) * 5), ang: 2.5 * Math.sin((t - x.f0) * 8), swing: 9 * Math.sin((t - x.f0) * 7) }];
    const c = t - x.f0; if (x.framing === "A") return ["face10", { t, z, she: { yaw: 10, headYaw: K(c, [[0, 30], [.55, 4]]), pitch: K(c, [[0, 10], [.6, 0]]), look: K(c, [[0, [.6, .6]], [.55, [-.35, 0]]]), expr: { from: "sad", to: "sees", u: sm(.3, .8, c) }, blink: 0 } }];
    return ["face10", { t, z, she: { yaw: 10, headYaw: K(c, [[0, 2], [1.2, -3]]), pitch: K(c, [[.3, 0], [1.1, 3]]), look: K(c, [[0, [-.35, 0]], [.5, [-.4, .05]], [.62, [-.1, .55]], [1.2, [-.1, .6]]]), expr: { from: "sees", to: "sad", u: sm(.1, .8, c) }, blink: 0, tear: .22 * sm(.5, 1.1, c) } }];
  },
  11(t, x) {
    const s = x.s, lo = x.word("L12", 1) - x.t0, al = x.word("L12", 5) - x.t0;
    const mu = clamp((s - lo + .03) / 1.1), melt = lerp(mu, ss(mu), .45);   // from "loved" to "allowed": 1.1 s, no stop on the way
    return ["wall", { t, sun: 1 - .15 * s / 5, melt, z: 1 + .045 * s / 5, p: [480, 900],
      she: { yaw: K(s, [[0, 12], [.9, -14], [2.0, -14], [2.7, 6]]), headYaw: K(s, [[0, 24], [.35, 24], [.85, -24], [1.9, -22], [2.6, 4], [4.4, 2]]), expr: { from: "sad", to: "decide", u: .35 }, talk: x.talk("L12", t), look: K(s, [[2, [-.7, -.2]], [2.6, [-.1, .35]], [4.6, [0, .5]]]), gesture: K(s, [[1.9, .62], [2.7, .3]]), pitch: K(s, [[1.9, 0], [2.9, 6]]) },
      he: { ...(s < 1.1 ? { pose: "walk", step: .9 * s } : {}), x: lerp(-70, 36, sm(0, 1.1, s)), yaw: K(s, [[0, 150], [1, 146]]), headYaw: K(s, [[lo - .1, 104], [lo + .35, 122], [al, 126], [al + .3, 118]]), pitch: K(s, [[lo, 2], [al + .3, -12]]), lean: K(s, [[al, 0], [al + .3, -5]]), expr: "fear" } }];
  },
  12(t, x) {
    const s = x.s, W = (n) => x.word("L13", n) - x.t0, br = W(3), ev = W(7), de = W(11), r = K(s, [[ev - .8, 0], [ev + .35, .86], [de - .1, 1]]), c = spring(s, de - .24, .22, .06), away = sm(de + .02, de + .4, s), em = sm(br - .1, br + .5, s) * (.84 + .16 * Math.sin(t * 5.2)), near = sm(1.15, 1.75, s);
    return ["near", { t, sun: .62 - .3 * s / 4.3, z: 1.03 + .06 * s / 4.3, c: clamp(c, 0, 1.04), shadow: .7 * (1 - .8 * sm(.3, 2.6, s)),
      his: { at: mixV(mixV([690, 1800], [540, 1010], r), [588, 1092], away), ang: lerp(lerp(112, 230, sm(0, .8, r)), 224, away), z: lerp(.35, .85, r), open: .35 + .55 * away },
      her: { at: K(s, [[br - .5, [530, 1730]], [br + .08, [494, 1016]], [br + .62, [496, 1012]], [ev - .75, [526, 1730]]]), ang: K(s, [[br - .5, 96], [br + .08, 244], [br + .62, 246], [ev - .75, 96], [de - .5, 96], [de - .28, 50]]) },
      he: { x: lerp(812, 772, near), y: 790 - 9 * Math.sin(Math.PI * near), yaw: -36, headYaw: K(s, [[0, -30], [.5, -38]]), light: { from: [424, 936], col: E.ember, a: .1 + .5 * em }, expr: { from: { name: "kind", open: .98, low: .12, bi: .095, bo: -.04, kn: .6, ms: .0, mw: .98 }, to: "fear", u: .8 * sm(de - .1, de + .3, s) }, look: K(s, [[0, [-.95, -.45]], [.35, [-.95, -.4]], [.6, [-.8, .05]], [br, [-.8, .05]], [br + .3, [-.8, .4]], [ev - .4, [-.8, .05]], [de, [-.8, .1]], [de + .25, [-.8, .3]]]), blink: pulse(s, 1.95, .16), roll: K(s, [[1.1, 0], [1.8, -6], [de, -5], [de + .3, 0]]), lean: K(s, [[1.1, 0], [1.75, -5], [ev + .3, -6], [de + .4, -2]]) },
      she: { yaw: 34, headYaw: K(s, [[0, -30], [.3, -30], [br - .02, 38], [de, 38]]), roll: K(s, [[br, 0], [br + .5, 4], [ev, 0]]), expr: { from: "sad", to: "decide", u: sm(de - .4, de, s) }, talk: x.talk("L13", t), ember: em, look: K(s, [[0, [-.7, -.55]], [.3, [-.7, -.5]], [.55, [.2, -.2]], [br - .05, [.85, -.12]], [ev - .9, [.8, -.1]], [ev - .7, [.55, .5]], [ev - .2, [.8, -.05]], [de - .3, [.6, .5]], [de + .05, [.8, -.05]]]), blink: pulse(s, .36, .14), pitch: K(s, [[0, -6], [br - .1, -4], [ev, 0]]) } }];
  },
  13(t, x) {
    const s = x.s, hi = x.word("L14", 4) - x.t0;
    return ["hush", { t, sun: .3 - .16 * s / 3.2, z: 1.05 + .16 * sm(0, 3.2, s), p: [600, 860], close: K(s, [[0, .9], [.18, 1]]), hold: K(s, [[0, .55], [.3, 1]]),
      she: { talk: x.talk("L14", t), ember: .75 + .25 * Math.sin(t * 7), expr: { from: "sad", to: "cry", u: .5 * sm(hi, hi + .6, s) }, look: [.8, .05], roll: K(s, [[.4, 0], [1.2, 4], [hi, 4], [hi + .3, 1]]), tear: .3 * sm(hi, hi + .8, s), light: { from: [1200, 900], col: E.sunLow, a: .3 } },
      he: { look: K(s, [[0, [-.8, -.12]], [.9, [-.8, .1]], [1.3, [-.8, -.12]]]), blink: pulse(s, 1.45, .17), light: { from: [380, 900], col: E.ember, a: .55 }, shake: .15 } }];
  },
  14(t, x) {
    const s = x.s, r = clamp((s - .28) / .8), rr = r * r * (1.6 - .6 * r), sx = lerp(425, 845, rr), pushU = spring(s, .1, .12, .1), run = s > .26;
    const hx = 170 - 95 * sm(.15, .4, s) + 40 * sm(1.0, 1.6, s);
    return ["cane", { t, sun: 1 - sm(.7, 1.0, s), part: [845, sm(.6, .9, s) * (1 - .6 * sm(1.2, 1.7, s))], burst: s < 1.1 ? 0 : Math.min(1, .35 + spring(s, 1.1, .12, .3)) * (.86 + .14 * Math.sin(s * 31)), fall: clamp((s - 1.2) / .8), inside: s > .8, pushing: !run, a: 1 - sm(1.0, 1.08, s), z: 1.04 + .08 * sm(1, 2.2, s), p: [640, 800], dx: s > 1.1 ? 9 * Math.exp(-(s - 1.1) * 5) * Math.sin(s * 70) : 0,
      she: run ? { x: sx, y: lerp(960, 850, rr), k: s > 1.09 ? 0 : lerp(170, 74, rr), dark: .75 * sm(.8, 1.02, s), pose: "run", step: .1 + (s - .26) * 2.1, yaw: lerp(60, 130, sm(.26, .5, s)), headYaw: lerp(70, 135, sm(.26, .5, s)), expr: "fear", ember: 1 } : { x: 425, yaw: -40, headYaw: -40, expr: "cry", ember: 1, lean: -10 * pushU, hands: { L: { at: [lerp(300, 232, pushU), 1190], pose: "push", palm: "away", aim: [-.7, -.6, .2], z: .5 }, R: { at: [lerp(330, 262, pushU), 1235], pose: "push", palm: "away", aim: [-.7, -.6, .2], z: .7 } } },
      he: { x: hx, lean: K(s, [[.12, 0], [.3, -13], [.8, -4], [1.12, -4], [1.25, -9]]), yaw: K(s, [[0, 40], [.5, 90], [1.2, 120]]), headYaw: K(s, [[0, 42], [.5, 80], [1.2, 110]]), expr: "fear" } }];
  },
  22(t, x) {
    const s = x.s, w = x.word("L19", 8) - x.t0, L = sm(w - .15, w + .4, s);
    return ["dawn", { t, z: 1.03 + .09 * sm(w - .6, 4, s), p: [560, 860], hot: .35 * (1 - sm(0, 2.5, s)), smoke: 1,
      she: { blink: pulse(s, 1.62, .17), yaw: -15, headYaw: K(s, [[0, 2], [.7, -20], [4, -24]]), hands: rise(K(s, [[.3, 0], [1.02, .985], [1.4, 1], [2.1, 0]]), pulse(s, 1.02, .42) > 0 ? Math.sin((s - 1.02) * 52) * Math.sin(Math.PI * (s - 1.02) / .42) : 0), expr: L > 0 ? { from: "sees", to: "kind", u: L } : { from: "sad", to: "sees", u: sm(.4, .9, s) }, smile: 0, look: K(s, [[0, [.1, .5]], [.6, [-.8, -.05]], [1.2, [-.75, .1]], [1.6, [-.3, .5]], [w, [-.8, -.05]]]), pitch: K(s, [[0, 10], [.7, 0], [1.4, 4], [w, 0]]), tear: .3 * sm(w + .2, w + 1, s), smile: .8 * L },
      he: { yaw: 120, headYaw: K(s, [[0, 84], [1, 78]]), expr: { from: "sees", to: "kind", u: L }, shake: .15 * (1 - sm(1, 2, s)), lean: K(s, [[w, 0], [w + .8, 4]]), roll: K(s, [[w, 0], [w + .7, 5]]) } }];
  },
  23(t, x) {
    const s = x.s, sm1 = x.word("L21", 1) - x.t0, b = t - x.f0, tg = x.talk("L20", t), th = x.talk("L21", t);
    if (x.framing === "B") { const h = x.word("L21", 7) - x.f0; return ["ring", { t, open: K(b, [[0, .3], [.45, 1]]), sink: K(b, [[0, .72], [.4, 1.02], [.55, 1]]), touch: K(b, [[.5, 0], [h + .55, .92], [h + .7, 1]]), ang: -52, push: .05 * b / 1.9, girl: { yaw: 24, headYaw: 30, pitch: K(b, [[0, 4], [.4, 16]]), look: [.45, .85], expr: { from: "kind", to: "sees", u: .4 }, blink: pulse(b, .35, .16), light: { from: [1100, 500], col: E.sunLow, a: .3 } } }]; }
    return ["porch", { t, z: 1.02 + .07 * s / 3.5, p: [560, 860],
      rosa: { yaw: 20, headYaw: K(s, [[0, 24], [sm1 - .1, 40], [sm1 + .3, 30]]), expr: { from: "smileClosed", to: "laugh", u: sm(sm1 + .1, sm1 + .4, s) }, laughing: sm(sm1 + .15, sm1 + .45, s), pitch: K(s, [[sm1, 0], [sm1 + .5, -8]]), roll: K(s, [[sm1, 0], [sm1 + .5, -5]]), burn: 1 },
      girl: { yaw: 12, headYaw: K(s, [[0, 10], [.35, 48], [1.5, 50], [1.75, -10], [2.05, 44]]), pitch: K(s, [[0, 2], [.35, -8]]), look: K(s, [[.3, [.3, 0]], [.5, [.8, -.6]]]), expr: "smileClosed", talk: tg },
      he: { yaw: -25, headYaw: K(s, [[0, -10], [.5, -34], [1.9, -36], [sm1, -42], [sm1 + .7, -30]]), pitch: K(s, [[0, 0], [.5, 8]]), look: K(s, [[.4, [-.6, .4]], [sm1 - .2, [-.6, .45]], [sm1, [-.9, 0]], [sm1 + .7, [-.6, .4]]]), expr: "kind", talk: th } }];
  },
  24(t, x) {
    const s = t - x.f0;
    if (x.framing === "A") return ["fence", { t, z: 1.02 + .03 * s / 1.8, p: [560, 860], far: .5, cart: [lerp(765, 735, s / 1.8), lerp(905, 822, s / 1.8), lerp(84, 56, s / 1.8)], he: { yaw: 128, headYaw: 82 + 17 * Math.sin((s - .45) * TAU * 1.5) * sm(.4, .6, s) * (1 - sm(1.55, 1.8, s)), expr: "sad", look: [.6, 0] } }];
    const TW = .55, LD = 1.05, KY = 1.75, m = moonAt(x) - (x.f0 - x.t0);
    if (s < m) { const hop = s < TW ? 0 : s < TW + .3 ? Math.abs(Math.sin((s - TW) / .3 * Math.PI * 2)) * (1 - (s - TW) / .3 * .6) : 0, open = 1 - sm(LD, LD + .32, s) ** 1.6, k = s > KY - .12;
      return ["chest", { t, z: 1.36 + .06 * s / 2.5, p: [450, 1330], open, lock: s > KY + .45 ? 1 : s > LD + .4 ? .4 : 0, lamp: 1, moon: 0, hop, shake: pulse(s, LD + .32, .2),
        arm: s < LD - .25 ? null : s < KY - .12 ? { at: "lid", d: [lerp(-420, -20, sm(LD - .25, LD, s)) * (1 - 0) - 320 * sm(LD + .45, KY - .12, s), -8 - 60 * (1 - sm(LD - .25, LD, s))], ang: 6 } : { at: "key", d: [lerp(-340, -46, sm(KY - .12, KY + .12, s)) - 380 * sm(KY + .55, KY + .85, s), 6], ang: 2, a: "shut", b: "shut" }, keyX: s < KY + .3 ? lerp(-294, 0, sm(KY - .12, KY + .12, s)) : 0, key: k && s < KY + .85 ? 80 * sm(KY + .18, KY + .42, s) : undefined }]; }
    const q = s - m; return ["chest", { t, z: 1 + .05 * q / 1.5, p: [560, 900], open: 0, lock: 1, lamp: 0, moon: 1, hop: 0, shake: pulse(q, .02, .18), sit: true, he: { x: 474, k: 212, y: 678 + 24 * (1 - spring(q, -.1, .3, .15)), yaw: 18, hands: { R: { at: [588, 1172], pose: "rest", palm: "down", aim: [-.45, .55, .6], z: .75, swing: 24 } }, headYaw: K(q, [[.25, 10], [.7, 58]]), pitch: K(q, [[.2, 10], [.7, 4]]), look: K(q, [[.2, [0, .5]], [.6, [.8, .3]]]), expr: "sad", blink: 0, rim: E.moonRim, rimSide: -1 } }];
  },
  25(t, x) {
    const s = x.s, w = x.word("L23", 6) - x.t0, l = x.at("L24") - x.t0;
    return ["bed2", { t, z: 1.02 + .2 * sm(.8, 4.4, s), p: [lerp(600, 720, sm(.8, 4.4, s)), 960],
      he: { yaw: -22, headYaw: K(s, [[w - .1, -30], [w + .5, 20]]), pitch: K(s, [[w, 4], [w + .5, 8]]), look: K(s, [[w - .3, [-.8, .4]], [w - .05, [.6, .4]], [w + .5, [.65, .6]]]), expr: { from: "dying", to: "sad", u: .5 * sm(w, w + .6, s) }, talk: x.talk("L24", t), shake: .7, blink: pulse(s, w - .2, .16) },
      girl: { yaw: 112, headYaw: K(s, [[0, 80], [l, 80], [l + .5, 72]]), look: [.9, -.3], expr: "fear", shake: .2, blink: 0 },
      rosa: { yaw: -38, wear: "shawl", light: { from: [170, 640], col: "#ffb060", a: .5 }, rim: E.lampRim ?? "#f0a050", rimSide: -1 } }];
  },
  26(t, x) {
    const s = x.s, b = x.f0 - x.t0, al = x.word("L25", 9) - x.t0, g = K(s, [[1.15, 0], [1.75, .5], [2.35, 1]]), em = sm(2.2, 2.9, s) * (.85 + .15 * Math.sin(t * 8)), C = x.framing === "C", q = s - al;
    const base = { t, stop: .8 + x.t0, glow: em, hot: C ? 1 : 0, cracks: C ? 1 : sm(al - .9, al, s) * .7, burst: C ? clamp(q / .9) : 0, shake: C ? pulse(q, 0, .3) : 0, she: { yaw: 0, headYaw: K(s, [[.75, 0], [1.05, -34], [1.5, -30], [2.0, 0], [al + .06, 0], [al + .4, 13]]), pitch: K(s, [[0, 9], [.8, 9], [1.05, 0], [1.6, 4], [al, 6], [al + .3, 0]]), gesture: g, ember: em, expr: q > 0 ? { from: "sad", to: "fear", u: sm(0, .3, q) } : { from: "calm", to: "sad", u: sm(1.2, 2.2, s) }, look: K(s, [[.7, [0, .6]], [.9, [-.8, -.3]], [1.5, [-.7, -.1]], [2.1, [0, .5]], [3.2, [.1, .75]], [al - .1, [.2, .5]], [al + .1, [.9, .1]]]), blink: pulse(s, 3.6, .2) + pulse(s, 4.5, .2), tear: .8 * sm(3.4, 4.8, s) } };
    if (x.framing === "A") return ["kitchen", { ...base, z: 1.03 + .03 * s, p: [420, 800] }];
    if (!C) return ["kitchen", { ...base, z: 1.36 + .16 * sm(b, al, s), p: [380, 900], dx: 60, dy: 0 }];
    return ["kitchen", { ...base, z: 1.62 + .1 * q, p: [980, 1080], dx: 12 * Math.exp(-q * 5) * Math.sin(q * 60), dy: 9 * Math.exp(-q * 5) * Math.cos(q * 52) }];
  },
  27(t, x) {
    const s = t - x.f0;
    if (x.framing === "A") return ["step", { t, z: 1.2 + .1 * s / 1.7, p: [470, 860], girl: { ...(s > .95 ? { pose: "walk", step: (s - .95) * 1.1 } : { ease: 1 - sm(.7, .95, s) }), x: lerp(470, 484, sm(.95, 1.7, s)), y: 802 + 44 * sm(.95, 1.8, s), k: 160 + 13 * sm(.95, 1.8, s), yaw: K(s, [[0, 8], [.9, 20]]), headYaw: K(s, [[0, -26], [.35, -26], [.8, 34]]), expr: "fear", look: K(s, [[.3, [-.6, 0]], [.7, [.7, 0]], [1.2, [.5, .7]]]), pitch: K(s, [[.9, 0], [1.4, 12]]), talk: x.talk("L26", t), gesture: 0 } }];
    if (x.framing === "B") return ["prints", { t, z: 1.16, p: [540, 960], fire: 0, dx: K(s, [[0, 70], [1.5, -70]]), dy: K(s, [[0, -110], [1.5, 130]]), girl: { x: 30, y: lerp(-560, -660, s / 1.5), k: 560, pose: "walk", step: .1 + s * .7, yaw: 152 } }];
    return ["canewall", { t, z: 1.05 + .1 * s / 1.2, p: [470, 860], fire: .85 * sm(.05, 1.1, s), girl: { yaw: 6, headYaw: -4, pitch: 14, look: [.05, .85], expr: "fear", rim: s > .35 ? E.fireRim : null, rimSide: 1 } }];
  },
};
// 22: Rosa's gesture that stops half way: her left hand from the lap towards the mouth, the back of the fingers first
const rise = (u, j = 0) => ({ R: { at: [lerp(640, 668, u) + 60 * Math.sin(Math.PI * u) + 3 * j, lerp(1747, 1030, u) + 5 * j], pose: "rest", to: "relax", u: clamp(u * 1.6), aim: mixV([-.5, .12, .85], [-.78, -.62, .2], u), palm: mixV([0, -1, .1], [.1, .1, 1], u), z: lerp(.62, .78, u), swing: 26 } });
// the REAL seconds after the shot's start of every picture moment that has a sound
// (with the lengths of timing.json of 24 Dec 2026: framing B of 2 = 1.4, of 24 = 1.8, C of 10 = 2.1, of 27 = 3.2)
export const HITS = {
  "1.creak": 0, "1.cloth": .4, "1.wrist": .52, "2.hand": .3, "2.hooves": 2.12, "2.hoovesGone": 2.97, "8.stamps": .43, "8.stop": 2.0, "9.slip": 2.55, "9.squeak": 2.62, "9.grab": 2.8, "10.choke": 1.367, "10.bar": 1.367, "10.barCut": 2.1,
  "11.loved": 3.268, "11.allowed": 4.242, "11.melt": 4.45, "12.bridle": .762, "12.dead": 3.69, "14.push": .15, "14.rise": .2, "14.cane": .92, "14.burst": 1.1, "14.scream": 1.12, "14.caneBreak": 1.2, "14.caneEnd": 2.0,
  "22.smoke": 0, "23.held": 4.177, "23.touch": 4.7, "24.B": 1.8, "24.twitch": 2.35, "24.lid": 3.17, "24.key": 3.77, "24.sit": 4.35, "25.creak": 0, "26.tick": 0, "26.stop": .8, "26.ember": 2.2, "26.burst": 5.164, "27.step1": 1.4, "27.light": 3.25, "27.hoofThud": 3.3,
};

export function draw(shot, t, x) { PP.resetIds(); const f = ON[shot]; if (!f) return ""; const [fr, S] = f(t, x); return F[fr](S); }

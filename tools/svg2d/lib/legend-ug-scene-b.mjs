// The Unquiet Grave: THE PICTURES, shots 10-19: Nell, the onion, the crack, home (composer SB, 22 Dec 2026).
// ============================== USAGE ==============================
//   import * as SB from "./legend-ug-scene-b.mjs";   the board does UG.resetIds(), UG.mood(), then SB.draw(shot, t, x) = SB.frame(SB.stateOf(shot, t, x), t) -> svg body (set, people, light).
//   stateOf(shot, t, x) -> a plain state { fr, cam: [z, [px, py], dx, dy], ... numbers }: bend it before frame() for a still.   frame(s, t): one function per framing in FR.
//   tk(s, [[time, value | [..]], ...]) eased track · seg(s, a, b) eased 0..1 · lin(s, a, b) linear 0..1 · go() with one small overshoot · ex(s, [[time, expr, dur], ...]) expression changes.
// Pure functions of t. Times are seconds after the shot's start (x.s) or of its words (x.word).
// ===================================================================
import * as UG from "./legend-ug-look.mjs";
import * as UP from "./legend-ug-plan.mjs";
import * as YS from "./legend-ug-yard.mjs";
import * as UH from "./legend-ug-home.mjs";
import * as PR from "./legend-ug-props.mjs";
import * as RC from "./folklore/cast/rose-clay.mjs";
import * as CU from "./folklore/cast/ug-closeups.mjs";
import { roseBody } from "./folklore/cast/rose-body.mjs";
import { roseHead } from "./folklore/cast/rose-head.mjs";
import { tomHead, nellHead, blinkAt } from "./folklore/cast/ug-heads.mjs";
import { tomBody, nellBody } from "./folklore/cast/ug-bodies.mjs";
import { tomHand, handAt } from "./folklore/cast/ug-hands.mjs";
const { M, E, clamp, lerp, hash, mix } = UG, V = UP.VIEWS, yard = YS.yard, r1 = (v) => Math.round(v * 10) / 10;

// ---------- time
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const lin = (t, a, b) => clamp((t - a) / (b - a));
const seg = (t, a, b) => ease((t - a) / (b - a));
const go = (t, a, b, over = 0.06) => { const u = (t - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
function tk(t, K, f = ease) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], f((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
function ex(t, K, dur = 0.22) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const d = K[i][2] ?? dur, u = (t - K[i][0]) / d; return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const slow = (t, hz, ph = 0) => Math.sin(t * hz * Math.PI * 2 + ph);
const cam = (c, body) => (c ? `<g transform="${UP.push(...c)}">${body}</g>` : body);
// the head's way P(s) as `past` for hair that lags: only the DIFFERENCE to now counts
const lagOf = (P, t0) => (h, t) => (q) => { const a = P(q - t0), b = P(t - t0); return { x: h.x + (a.x ?? 0) - (b.x ?? 0), y: h.y + (a.y ?? 0) - (b.y ?? 0), yaw: h.yaw + (a.yaw ?? 0) - (b.yaw ?? 0), roll: h.roll + (a.roll ?? 0) - (b.roll ?? 0) }; };

// ---------- light on people: a violet shadow side away from the light, one 4 px rim just inside the ink on its side. dir 1 = light from the right. Crisp, never a veil.
function lit(svg, o = {}) {
  if (!svg) return ""; const id = UG.uid("l"), dir = o.dir ?? 1, amt = o.amt ?? 1, w = o.w ?? 4, sh = (o.sh ?? 30) * dir, moon = o.moon ?? true, dark = o.dark ?? 0;
  const src = dark > 0.01 ? `<feColorMatrix in="SourceGraphic" type="matrix" values="${[0.05, 0.05, 0.12].map((c, i) => { const g = (1 - dark).toFixed(3), z = ["0", "0", "0"]; z[i] = g; return `${z.join(" ")} 0 ${(c * dark).toFixed(3)}`; }).join(" ")} 0 0 0 1 0" result="g"/>` : "";
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-90" y="-90" width="1260" height="2100" color-interpolation-filters="sRGB">${src}` +
    `<feOffset in="SourceAlpha" dx="${r1(sh)}" dy="${r1(-Math.abs(sh) * 0.35)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out"/><feGaussianBlur stdDeviation="${r1(Math.abs(sh) * 0.3)}"/><feComposite in2="SourceAlpha" operator="in" result="b"/><feFlood flood-color="${moon ? "#120e36" : "#2a1240"}" flood-opacity="${r1(0.45 * amt * 100) / 100}"/><feComposite in2="b" operator="in" result="s"/>` +
    `<feMorphology in="SourceAlpha" operator="erode" radius="${o.ink ?? 5}" result="e"/><feOffset in="e" dx="${-w * dir}" dy="${r1(w * 0.35)}" result="eo"/><feComposite in="e" in2="eo" operator="out" result="r"/><feFlood flood-color="${o.col ?? (moon ? E.moonRim : E.rim)}" flood-opacity="${o.rim ?? 0.75}"/><feComposite in2="r" operator="in" result="rr"/>` +
    `<feMerge><feMergeNode in="${src ? "g" : "SourceGraphic"}"/><feMergeNode in="s"/><feMergeNode in="rr"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`;
}
const shade = (x, y, rx, a = 0.42) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(rx * 0.16)}" fill="${E.ink}" opacity="${a}"/>`;
// white breath in the cold: 3 soft puffs that leave the mouth (dir -1 = to the left) and thin out. u = any running number, one breath per 1
function breath([x, y], u, dir = -1, k = 300) { const q = u - Math.floor(u); if (q > 0.75) return ""; const v = q / 0.75, a = Math.sin(Math.PI * Math.min(1, v * 1.15 + 0.05)) * 0.34; let s = ""; for (let i = 0; i < 3; i++) { const d = (0.1 + 0.5 * v) * (0.6 + 0.35 * i), r = k * (0.03 + 0.075 * v) * (1 - 0.18 * i); s += `<circle cx="${r1(x + dir * d * k)}" cy="${r1(y - k * (0.02 + 0.13 * v * (0.6 + 0.3 * i)))}" r="${r1(r)}" fill="#dfeaf4"/>`; } return `<g opacity="${a.toFixed(2)}">${s}</g>`; }

// ---------- people: { under (all but the hands), handsUnder, hands, head, body, holes }
const pack = (h, b) => ({ under: h.back + b.back + b.front + h.front, handsUnder: b.handsUnder ?? "", hands: b.hands, head: h.at, body: b.at, holes: b.holes });
const living = (bodyFn, headFn, seed) => (pose, a, st = {}, hd = {}) => {
  const b = bodyFn(pose, { ...a, ...st }); if (!b.at.headAt) return pack({ back: "", front: "", at: {} }, b);
  const { past, ...rest } = hd, H = { ...b.at.headAt, t: st.t, seed, blink: blinkAt(st.t, seed), ...rest };
  return pack(headFn({ ...H, ...(past ? { past: past(H, st.t) } : {}) }), b);
};
const tom = living(tomBody, tomHead, 3), nell = living(nellBody, nellHead, 5);
const rose = (pose, a, st = {}, hd = {}) => { const b = roseBody(pose, { ...a, ...st }), { past, ...rest } = hd, H = { stage: st.stage ?? 2, t: st.t, ...b.at.headAt, ...rest }; return pack(roseHead({ ...H, ...(past ? { past: past(H, st.t) } : {}) }), b); };
const all = (p) => p.under + p.handsUnder + p.hands;
const lampOn = (ring, w, t, o = {}) => PR.lantern({ x: ring[0] ?? ring.x, y: (ring[1] ?? ring.y) + 0.92 * w, w, t, ...o });   // hangs from a ring point
const lampAt = (a, t, o) => { const p = PR.lantern({ x: a.x, y: a.y, w: a.w, t, ...o }); return p.glow + p.svg; };

// =====================================================================================================================================
export const FR = {
  // 10: s.u his arms, s.bend 0..1 her neck past his cheek, s.swallow
  coat(s, t) {
    const a = V.COAT.at, Y = yard("COAT", t), T = tom("coatGive", { ...a.t, x: a.t.x + 0 }, { t, u: s.u, lean: s.leanT ?? 0 }, { expr: s.exT, look: s.lookT });
    const R = rose("coatBust", a.r, { t, reach: [-140 * s.bend, 222 * s.bend], stage: 2, coat: s.coat, swallow: s.swallow, rim: E.moonRim }, { expr: s.exR, look: s.lookR, cheek: 1, strand: 0.8, rim: 1, past: s.past, talk: s.lips, roll: a.r.roll - 14 * s.bend, yaw: a.r.yaw - 14 * s.bend });
    return cam(s.cam, Y.back + lit(T.under) + T.handsUnder + R.under + R.handsUnder + R.hands + lit(T.hands, { sh: 14 }) + Y.front + Y.over);
  },
  // 11: s.u the lantern goes up, s.turn her head
  nell(s, t) {
    const a = V.NELL.at, N = nell("lantern", a.n, { t, u: s.u }, { expr: s.exN, look: s.lookN, talk: s.talk, yaw: s.yawN, rim: "lantern" }), ring = N.body.lantern, L = lampOn(ring, a.lantern.w, t, { swing: s.swing });
    const Y = yard("NELL", t, { lantern: { x: ring.x ?? ring[0], y: (ring.y ?? ring[1]) + 165, level: s.level } });
    const R = rose("backBust", { ...a.r, yaw: a.r.yaw + (s.turn ?? 0) }, { t, stage: 2, coat: 1, rim: mix(M.coat, E.rim, clamp((s.level - 0.35) / 0.65)) }, { hair: { len: 1.5, over: "R", overU: 0.75 }, rim: 0.7 });
    return cam(s.cam, Y.back + L.glow + lit(N.under, { dir: -1, moon: false, sh: 22 }) + breath(N.head.mouth, s.breath, -1, a.n.k) + N.handsUnder + L.svg + N.hands + all(R) + Y.front + Y.over);
  },
  // 12A: s.beam 0..1 per beam (6)
  beams(s, t) {
    const a = V.BEAMS.at, N = nell("lanternSide", a.n, { t, u: s.u }, { expr: "brave", look: [-0.5, -0.6] }), ring = N.body.lantern, L = lampOn(ring, a.lantern.w, t, { swing: s.swing }), lx = ring.x ?? ring[0], ly = (ring.y ?? ring[1]) + 138;
    const Y = yard("BEAMS", t, { lantern: { x: lx, y: ly, level: 0.4 + 0.6 * s.u } });
    const on = s.beam, HI = [null, 0, 1, 3, 5, 8], lh = Array(11).fill(0); HI.forEach((h, i) => { if (h !== null) lh[h] = s.lit * (0.25 + 0.75 * on[i]); });   // only the holes that carry a beam glow
    const R = rose("beamStand", a.r, { t, stage: 2, coat: 1, lit: lh, rim: E.rim }, { expr: "hungry", look: [-1, 0.5], cheek: 1, holeLit: s.lit, hair: { len: 1.5 } });
    const T = tom("stand", a.t, { t, step: 0 }, { expr: s.exT, look: s.lookT });
    // 6 beams, uneven: [end x, y, r at the hole, r at the end]: his cheek, his sleeve (thick), his waistcoat, his hip (thick), his leg, and one that dies in the grass
    const ck = R.head.cheekL, Q = [[264, 640, 5, 12], [178, 836, 11, 27], [291, 938, 4, 9], [226, 1122, 12, 31], [283, 1338, 5, 13], [404, 1672, 5, 14]], F = HI.map((h) => (h === null ? [ck[0] - 6, ck[1]] : R.holes[h]));
    const J = Q.map(([x, y, , r], i) => [x + 4 * slow(t, 0.7, i) + (s.swing ?? 0) * 0.8, y + 5 * slow(t, 0.55, i * 2), r]);
    const B = Q.map((q, i) => ray([lx, ly], F[i], J[i], q[2], q[3], on[i], t, i, i === 5 ? 0 : 0.4)).join(""), SP = J.map((p, i) => (on[i] > 0.02 && i < 5 ? RC.spots([p], { warm: 1, a: on[i], t }) : "")).join("");
    return cam(s.cam, Y.back + shade(255, 1640, 120) + shade(560, 1640, 170) + lit(T.under + T.handsUnder + T.hands, { col: E.rim, sh: 20 }) + SP + all(R) + L.glow + lit(N.under, { dir: -1, moon: false, sh: 18 }) + N.handsUnder + L.svg + N.hands + B + Y.front + Y.over);
  },
  // 12B: his face, spots on it
  spotFace(s, t) {
    const a = V.TOMFACE.at.t, Y = yard("TOMFACE", t), T = tom("faceBust", a, { t, breath: s.breath ?? 1 }, { expr: { from: "inLove", to: "blank", u: s.fade }, look: s.lookT, yaw: a.yaw + s.yaw, blink: s.blink ?? 0, rim: "lantern" });
    const k = a.k, P = [[-0.13, -0.17, 0.034], [0.2, 0.06, 0.042], [-0.02, 0.29, 0.03], [-0.2, 0.17, 0.026], [0.1, 0.66, 0.045], [-0.3, 0.86, 0.05], [0.42, 0.94, 0.038]].map(([x, y, r], i) => [a.x + x * k + 9 * slow(t, 0.5, i * 1.7) + s.spotX, a.y + y * k + 7 * slow(t, 0.62, i) + s.spotX * 0.2, r * k]);
    return cam(s.cam, Y.back + lit(all(T), { col: E.rim }) + RC.spots(P, { warm: 1, a: s.spots, t }) + Y.front + Y.over);
  },
  // 13: s.head = [yaw, roll] of Rose, s.tear, s.wipe
  sleeve(s, t) {
    const a = V.SLEEVE.at, Y = yard("SLEEVE", t), T = tom("sleeveSide", a.tShoulder, { t, pull: s.pull }), sl = T.body.sleeve, p = [sl[0] ?? sl.x, sl[1] ?? sl.y];
    const R = rose("small", { ...a.r, yaw: s.head[0], roll: s.head[1] }, { t, stage: 2, coat: 1, rim: E.moonRim }, { yaw: s.head[0], roll: s.head[1], expr: "listen", look: s.lookR, cheek: 1, rim: 1, past: s.past, hair: { len: 2.2 } });
    const N = nell("holdSleeve", a.n, { t, wipe: s.wipe, near: { target: [p[0] + 8, p[1] + 28] }, far: { target: [p[0] - 6, p[1] - 30] } }, { expr: s.exN, look: s.lookN, talk: s.talk, tears: s.tear, roll: s.rollN ?? 0, rim: "moon", yaw: a.n.yaw + (s.yawN ?? 0) });
    return cam(s.cam, Y.back + R.under + R.handsUnder + R.hands + YS.stone({ x: a.lantern.x, y: 1840, w: 300, h: 380, seed: 4 }) + lampAt(a.lantern, t) + lit(N.under, { sh: 24 }) + breath(N.head.mouth, s.breath, -1, 330) + lit(T.under + T.hands, { sh: 20 }) + N.handsUnder + N.hands + Y.front + Y.over);
  },
  // 14: s.u gate, s.down, s.let Nell lets go, s.go 0..1 down the lane
  gate(s, t) {
    const a = V.GATE.at, lane = s.lane, away = s.tt >= 0;
    let NL = "", bar = "", lx = a.lantern.x, ly = a.lantern.y, lv = 1; const q = s.tt, fl = ease(Math.min((q + 0.1) / 0.09, (0.14 - q) / 0.12)), disc = (X, Y0) => (fl <= 0 ? "" : [[300, 0.26], [236, 0.5], [172, 0.62]].map(([r, o], i) => `<circle cx="${r1(lerp(X, 735, 0.6))}" cy="${r1(Y0 - 120)}" r="${r1(r * (0.6 + 0.4 * fl))}" fill="${[E.halo, E.rim, E.glowSpot][i]}" opacity="${(o * fl).toFixed(2)}"/>`).join(""));   // q = seconds from the swap front -> back. She turns to her right, past him: the lantern in her left hand comes across her front and its light covers her middle
    if (!away) { const c = seg(q, -0.45, 0), N = nell("atGate", { ...a.n }, { t, u: s.let, cross: c, twist: -0.8 * c, near: { target: [lerp(865, 650, c), lerp(1198, 1360, c) + 34 * Math.sin(Math.PI * c)], by: "grip", ang: lerp(-98, -205, c) }, far: { target: [742, 1600], by: "tip", mix: seg(q, -0.26, 0) } }, { expr: s.exN, look: s.lookN, yaw: s.yawN }), L = lampOn(N.body.lantern, a.lantern.w, t, { swing: s.swing }); lx = N.body.lantern.x ?? N.body.lantern[0]; ly = (N.body.lantern.y ?? N.body.lantern[1]) + 138; NL = L.glow + N.under + N.handsUnder + disc(lx, ly) + L.svg; if (q > -0.45) NL += N.hands; else bar = N.hands; }
    else { const k = 260 / (1 + 2.9 * s.go), x = 740 + 23 * (260 - k) / 192, y = 1010 - 83 * (260 - k) / 192, d = 1 - seg(q, 0, 0.45), N = nell("walkOff", { x, y, k }, { t, phase: s.phase, flip: true, near: { target: [650, 1360], by: "grip", mix: d, ang: lerp(90, 155, d) }, far: { target: [742, 1600], by: "tip", mix: 1 - seg(q, 0, 0.26) } }, { yaw: s.yawN }), e = N.body.lantern, w = k * 0.58, L = lampOn(e, w, t, { swing: s.swing }); lx = e.x ?? e[0]; ly = (e.y ?? e[1]) + 0.92 * w; lv = 1 - 0.55 * s.go; NL = L.glow + all(N) + disc(lx, ly) + L.svg; }
    const Y = yard("GATE", t, { gate: s.u, lantern: { x: lx, y: ly, level: lv } });
    const T = tom("gate", a.t, { t, u: s.u, down: s.down, far: { target: s.farT, by: "palm" } }, { expr: s.exT, look: s.lookT, talk: s.talk, rim: "lantern" });
    return cam(s.cam, Y.back + NL + Y.mid + bar + lit(all(T), { col: E.rim, rim: 0.6 * lv }) + Y.front + Y.over);
  },
  // 15A: she sleeps below, he has no tears above
  cut(s, t) {
    const a = V.CUT.at, Y = yard("CUT", t, { closed: 1 }), R = rose("asleep", a.r15, { t, stage: 2 }, { expr: "asleepSmile", shut: 1, cheek: 1, hair: { mode: "sun" } }), T = tom("sitGrave", a.t15, { t, u: s.u }, { expr: s.exT, look: s.lookT, blink: s.blink ?? 0, roll: s.roll ?? 0 });
    return cam(s.cam, Y.back + all(R) + lit(all(T), { sh: 14, w: 3 }) + Y.front + Y.over);
  },
  // 15B, 16A
  stoneTop(s, t) { const Y = yard("STONETOP", t), A = V.STONETOP.at.onion; let hand = "";
    if (s.left > 0) { const q = 1 - s.left, H = handAt("tom", "stroke", { grip: [A.x - A.w * 0.24 - 620 * q, A.y - 0.18 * A.w - 60 * q], by: "tip", ang: 16 - 14 * q, side: 1, k: 640, fdir: 8, owner: "tom.L", holds: q < 0.02 ? "onion" : undefined, cover: "sleeve" }); hand = H.under + H.over + CU.sleeve({ from: [-160 - 500 * q, H.at.wrist[1] - 90], via: [H.at.wrist[0] - 210, H.at.wrist[1] - 34], to: H.at.wrist, k: 640, owner: "tom.L" }).svg; }   // the left hand comes for the onion: 16A starts with it there
    return cam(s.cam, Y.back + CU.stoneTop({ t, put: s.put, knife: s.knife, chop: s.chop, spray: s.spray }).svg + hand + Y.front + Y.over); },
  // 16B: half the onion under his nose. s.up 0..1 the hand brings it, s.run the milk tear down the nose, s.fall it drops out
  onionFace(s, t) {
    const a = V.ONIONEYES.at.t, Y = yard("ONIONEYES", t), T = tom("faceBust", a, { t, lean: 3, sh: s.sh ?? 0 }, { expr: s.exT, look: s.lookT, blink: s.blink, tears: s.tear2, tearCol: "milk", redEyes: s.red, roll: s.roll, rim: "moon" }), k = a.k, h = T.head;
    const mid = [(h.eyeL[0] + h.eyeR[0]) / 2, (h.eyeL[1] + h.eyeR[1]) / 2], nt = [lerp(mid[0], h.mouth[0], 0.6) + 0.035 * k, lerp(mid[1], h.mouth[1], 0.6)], e = [lerp(h.eyeL[0], mid[0], 0.42), h.eyeL[1] + 0.05 * k];
    const path = [e, [lerp(e[0], nt[0], 0.35), lerp(e[1], nt[1], 0.45)], [lerp(e[0], nt[0], 0.8), lerp(e[1], nt[1], 0.85)], [nt[0], nt[1] + 0.03 * k]];   // the inner corner of his left eye, down his nose, off its tip
    let tear = ""; if (s.run > 0 && s.fall <= 0) tear = RC.tear({ mode: "run", path, u: s.run, k, size: s.size, milk: 1, t }); if (s.fall > 0) tear = RC.tear({ mode: "fall", from: path[3], to: [nt[0] + 4, 2060], u: s.fall, k, size: s.size * 1.5, milk: 1, t });
    // the half onion: the prop cut open, its left half taken away
    const ox = lerp(1040, 912, s.up) + s.jx, oy = lerp(2150, 1372, s.up) + s.jy, w = 300, H = handAt("tom", "hold", { grip: [ox + 6, oy + 92], ang: -108, side: -1, k: 704, fdir: -112, owner: "tom.L", holds: "onion", cover: "sleeve" });
    const sl = CU.sleeve({ from: [H.at.wrist[0] + 250, 2250], via: [H.at.wrist[0] + 90, H.at.wrist[1] + 260], to: H.at.wrist, k: 704, who: "tom", owner: "tom.L" }).svg;
    return cam(s.cam, Y.back + lit(all(T)) + tear + H.under + half(ox, oy, w) + H.over + sl + Y.front + Y.over);
  },
  // 17: s.half, s.shut { L, R }, s.land
  top(s, t) {
    const a = V.TOP.at, Y = yard("TOP", t), h = { ...a.r, roll: s.roll, yaw: s.yaw ?? 0 }, H = roseHead({ ...h, t, stage: 2, half: s.half, shut: s.shut, expr: s.exR, look: s.lookR, talk: s.talk, cheek: 1, wet: s.wet, hair: { mode: "sun", fall: -1 }, past: s.past?.(h, t) }), c = H.at.cheekL;
    const tear = s.fall < 1 ? RC.tear({ mode: "fall", from: [c[0] + 14, -120], to: c, u: s.fall, k: a.r.k, size: 78, milk: 1, t }) : s.land < 1 ? RC.tear({ mode: "land", from: c, to: c, u: s.land, k: a.r.k, size: 78, milk: 1, t }) : "";
    return cam(s.cam, Y.back + H.back + H.front + tear + Y.front + Y.over);
  },
  // 18A: s.v she comes down, s.dark 0..1 black against the moon, s.hand Tom's
  low(s, t) {
    const a = V.LOW.at, Y = yard("LOW", t), R = rose("low", a.r0, { t, stage: 3, v: s.v, to: a.r1, rim: E.moonRim }, { expr: s.exR, look: s.lookR, hair: { mode: "curtains", open: s.open ?? 1 }, rim: 1, past: s.past }), hx = a.handT.x + s.hand[0], hy = a.handT.y + s.hand[1];
    const H = tomHand("shake", { x: hx, y: hy, k: 380, ang: s.hand[2], owner: "tom.R" }), S = CU.sleeve({ from: [60 + s.hand[0] * 0.4, 2080 + Math.max(0, s.hand[1])], via: [hx - 85, hy + 270], to: [hx, hy], k: 380, who: "tom", owner: "tom.R" }).svg;
    // the pale eye and the cold spark stay lit while she is still black
    const g = s.dark, k = R.head.eyeR ? lerp(a.r0.k, a.r1.k, seg(s.v, 0, 1)) : 300, e = R.head.eyeR, li = R.head.light, glow = g > 0.02 ? `<g opacity="${(g * 0.95).toFixed(2)}"><circle cx="${r1(e[0])}" cy="${r1(e[1])}" r="${r1(0.05 * k)}" fill="${E.eyeSick}"/><circle cx="${r1(e[0])}" cy="${r1(e[1])}" r="${r1(0.011 * k)}" fill="${E.pupil}"/>${li ? `<circle cx="${r1(li[0])}" cy="${r1(li[1])}" r="${r1(0.016 * k)}" fill="${E.coldLight}"/>` : ""}</g>` : "";
    return cam(s.cam, Y.back + lit(all(R), { dark: g * 0.8, amt: 0.7, sh: 26, rim: 0.9 }) + glow + Y.front + H.svg + S + Y.over);
  },
  // 18B: s.pull (hook), s.phase (his pushes), s.head = [yaw, roll, dx, dy]
  crawl(s, t) {
    const a = V.CRAWL.at, Y = yard("CRAWL", t, { foot: s.foot, push: s.phase / 2 }), hd = s.head;
    const R = rose("hook", { ...a.r, roll: a.r.roll + hd[1] }, { t, stage: 3, pull: s.pull, rim: E.moonRim }, { expr: s.exR, look: s.lookR, rim: 1, yaw: hd[0], past: s.past });
    const T = tom("crawl", { ...a.t, x: a.t.x + 25 }, { t, phase: s.phase, lift: s.lift, breath: 2.2 }, { expr: "fright", look: [0.9, -0.7], blink: 0 });
    return cam(s.cam, Y.back + lit(all(T), { sh: 18 }) + lit(all(R), { amt: 0.8, sh: 24, rim: 0 }) + Y.front + Y.over + eyeLight(R.head.eyeR, a.r.k, s.near ?? 0));
  },
  // 19A
  door(s, t) {
    const a = V.DOOR.at, H = UH.home("DOOR", t, { bolt: s.bolt, bump: s.bump }), T = tom("lean", a.t, { t, breath: 2.5 }, { expr: s.exT, look: s.lookT, blink: s.blink, rim: "lamp", tears: s.tearT });
    const e = T.head.eyeL && T.head.eyeR ? [(T.head.eyeL[0] + T.head.eyeR[0]) / 2, (T.head.eyeL[1] + T.head.eyeR[1]) / 2] : [445, 850], tg = [lerp(e[0] + 120, e[0] + 20, s.wipe), lerp(e[1] + 210, e[1] + 26, s.wipe)];
    const N = nell("dryEyes", a.n, { t, rub: s.rub, near: { target: tg } }, { expr: s.exN, look: s.lookN, talk: s.talk, rim: "lamp" }), c = T.head.chin, j = [c[0] - 52, c[1] - 8];   // the drop that escapes: at the jaw her hem does not reach
    const drop = s.fall > 0 ? RC.tear({ mode: "fall", from: [j[0], j[1] + 26], to: [j[0] - 4, 2010], u: s.fall, k: 300, size: 66, t }) : s.hang > 0 ? RC.tear({ mode: "hang", from: j, u: s.hang, k: 300, size: 56, t }) : "";
    return cam(s.cam, H.back + lit(T.under + T.handsUnder + T.hands, { moon: false }) + drop + lit(N.under, { moon: false, sh: 22 }) + N.handsUnder + N.hands + H.mid + H.front + H.over);
  },
  boards(s, t) {
    // three knocks: s.kn = [seconds since each]. The plank y0..y1 jumps, a loose nail trembles, dust runs out of the joints; the door above: moonlight under it and two feet that stand there
    const A = V.BOARDS.at.drop, B = V.BOARDS.at.board, y0 = B.y - B.h / 2, y1 = B.y + B.h / 2, hit = s.kn.reduce((m, q) => m + (q >= 0 ? Math.exp(-11 * q) : 0), 0), dy = -s.kn.reduce((m, q, i) => m + (q >= 0 && q < 0.15 ? [10, 8, 10][i] * Math.sin(Math.PI * Math.min(1, (q + 0.02) / 0.15)) : 0), 0);
    const H = UH.home("BOARDS", t, { drop: s.drop, knock: 0, lamp: 1 - 0.22 * Math.min(1, hit) }), T = s.fall < 1 ? RC.tear({ mode: "fall", from: [A.x, -160], to: [A.x, A.y], u: s.fall, k: 900, size: 84, t }) : "", id = UG.uid("fl"), cl = UG.uid("pl");
    const up = dy < -0.3 ? `<rect x="-90" y="${y0 - 14}" width="1260" height="${B.h + 30}" fill="${E.ink}"/><g clip-path="url(#${cl})"><use href="#${id}" y="${r1(dy)}"/></g>` : "";
    const n = [262, 1010 + dy], w = 7 * Math.min(1, hit) * Math.sin(t * 95), nail = `<ellipse cx="${n[0] + 9}" cy="${r1(n[1] + 12)}" rx="17" ry="8" fill="${E.ink}" opacity=".5"/><g transform="translate(${n[0]} ${r1(n[1] - 9 * Math.min(1, hit))}) rotate(${r1(-14 + w * 1.6)})"><path d="M-4 -6L-3 16L3 16L4 -6Z" fill="${M.iron}" stroke="${E.ink}" stroke-width="5"/><ellipse cx="0" cy="-10" rx="17" ry="10" fill="${M.iron}" stroke="${E.ink}" stroke-width="6"/><path d="M-9 -13q8 -5 15 -1" fill="none" stroke="${M.ironL}" stroke-width="4" stroke-linecap="round"/></g>`;
    return cam(s.cam, `<g id="${id}">${H.back}</g><clipPath id="${cl}"><rect x="-90" y="${y0 - 4}" width="1260" height="${B.h + 4}"/></clipPath>` + up + nail + sill(t) + falls(s.kn, [[648, 0.5], [y0, 1], [y1, 0.8]]) + H.mid + H.front + T + H.over);
  },
};
// 18B: the night closes in and her one eye is the brightest point: u 0..1
function eyeLight(e, k, u) { return !e || u <= 0.02 ? "" : `<rect x="-90" y="-90" width="1260" height="2100" fill="${M.night}" opacity="${(0.3 * u).toFixed(2)}" style="mix-blend-mode:multiply"/><g opacity="${u.toFixed(2)}"><circle cx="${r1(e[0])}" cy="${r1(e[1])}" r="${r1(0.052 * k)}" fill="${E.glint}"/><circle cx="${r1(e[0])}" cy="${r1(e[1])}" r="${r1(0.013 * k)}" fill="${E.pupil}"/></g>`; }
// one beam of lantern light (12A): strong and gold where it leaves her, thinner in light toward its end; a faint piece from the lantern to the hole
function ray(o, f, g, ra, rb, a, t, i, end = 0.4) {
  if (a <= 0.01) return ""; const k = a * (0.93 + 0.07 * Math.sin(t * 2.1 + i * 1.9)), quad = (p, q, u, v) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = -(q[1] - p[1]) / l, y = (q[0] - p[0]) / l; return `M${r1(p[0] + x * u)} ${r1(p[1] + y * u)}L${r1(q[0] + x * v)} ${r1(q[1] + y * v)}L${r1(q[0] - x * v)} ${r1(q[1] - y * v)}L${r1(p[0] - x * u)} ${r1(p[1] - y * u)}Z`; };
  const e = [lerp(f[0], g[0], a), lerp(f[1], g[1], a)], re = lerp(ra, rb, a), id = UG.uid("ry"), stop = (z, c, v) => `<stop offset="${z}" stop-color="${c}" stop-opacity="${(v * k).toFixed(2)}"/>`;
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r1(f[0])}" y1="${r1(f[1])}" x2="${r1(g[0])}" y2="${r1(g[1])}">${stop(0, E.glowSpot, 0.95)}${stop(0.35, E.halo, 0.72)}${stop(1, E.halo, end)}</linearGradient><g style="mix-blend-mode:screen"><path d="${quad(o, f, ra * 0.5, ra * 0.8)}" fill="${E.halo}" opacity="${(0.22 * k).toFixed(2)}"/><path d="${quad(f, e, ra, re)}" fill="url(#${id})"/><path d="${quad(f, e, ra * 0.45, re * 0.4)}" fill="${E.glowSpot}" opacity="${((end ? 0.42 : 0.12) * k).toFixed(2)}"/></g>`;
}
// 19B: the foot of the door at the top of the picture, a crack of cold moonlight under it, and the shadow of two bare feet that stand outside
function sill(t) {
  const y = 520, h = 26, ft = [[418, 92], [604, 96]], c = mix(M.moonDisc, E.coldLight, 0.55), id = UG.uid("sl"), P = [[-90, 372, 0, 0], [464, 556, 0, 0], [652, 1170, 0, 0]];
  let s = `<rect x="-90" y="-90" width="1260" height="${y + 90}" fill="${M.door}"/>`; [-90, 130, 372, 640, 868, 1170].forEach((x, i, L) => { if (i % 2 === 0 && i < 5) s += `<rect x="${x}" y="-90" width="${L[i + 1] - x}" height="${y + 90}" fill="${M.doorD}" opacity=".35"/>`; s += `<path d="M${x} -90Q${x + 5} 200 ${x - 2} ${y}" fill="none" stroke="${E.ink}" stroke-width="8"/><path d="M${x + 9} -90Q${x + 14} 200 ${x + 7} ${y - 8}" fill="none" stroke="${M.doorL}" stroke-width="3" opacity=".6"/>`; });
  for (let i = 0; i < 26; i++) { const x = 1200 * hash(i * 3.3) - 40, q = 420 * hash(i * 5.1), l = 60 + 130 * hash(i * 7.7); s += `<path d="M${r1(x)} ${r1(q)}q${r1(6 - 12 * hash(i))} ${r1(l / 2)} 0 ${r1(l)}" fill="none" stroke="${M.doorD}" stroke-width="4" stroke-linecap="round" opacity=".7"/>`; }
  s += `<rect x="-90" y="${y - 34}" width="1260" height="34" fill="${M.doorD}"/><path d="M-90 ${y - 34}H1170" stroke="${E.ink}" stroke-width="5"/>`;
  // the light in the crack and on the boards, cut in three by the feet
  s += `<rect x="-90" y="${y}" width="1260" height="${h}" fill="${c}"/><linearGradient id="${id}" x1="0" y1="${y + h}" x2="0" y2="${y + 330}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${c}" stop-opacity=".85"/><stop offset=".45" stop-color="${E.coldLight}" stop-opacity=".36"/><stop offset="1" stop-color="${E.coldLight}" stop-opacity="0"/></linearGradient>`;
  const Y = y + 330, X = (x) => 520 + (x - 520) * 1.32; s += `<path d="${P.map(([a, b]) => `M${a} ${y + h}L${b} ${y + h}L${r1(X(b))} ${Y}L${r1(X(a))} ${Y}Z`).join("")}" fill="url(#${id})" style="mix-blend-mode:screen"/><path d="${ft.map(([x, w]) => `M${x - w / 2} ${y + h}L${x + w / 2} ${y + h}L${r1(X(x + w / 2))} ${Y - 70}L${r1(X(x - w / 2))} ${Y - 70}Z`).join("")}" fill="${E.ink}" opacity=".34"/>`;
  s += ft.map(([x, w], i) => { const m = i ? 1 : -1, b = y + h; return `<path d="M${x - w / 2} ${y - 2}L${x + w / 2} ${y - 2}L${x + w / 2 + 3} ${b - 9}Q${x + w * 0.42} ${b + 3} ${x + w * 0.27} ${b - 1}Q${x + w * 0.17} ${b + 5} ${x + w * 0.05} ${b}Q${x - w * 0.08} ${b + 6} ${x - w * 0.2} ${b}Q${x - w * 0.36} ${b + 6 + m} ${x - w / 2 - 3} ${b - 7}Z" fill="${E.ink}"/>`; }).join("");
  return s + `<path d="M-90 ${y}H1170" stroke="${E.ink}" stroke-width="8"/>`;
}
// 19B: thin dust that falls in fine streaks out of the joints L = [[y, how much], ...], after every knock
function falls(kn, L) {
  let a = "", b = ""; kn.forEach((q, j) => { if (q <= 0 || q > 0.6) return; L.forEach(([y, amt], m) => { for (let i = 0; i < 15 * amt; i++) { const h = (z) => hash(i * 7.3 + m * 31 + j * 57 + z), x = 60 + 940 * ((Math.floor(h(1) * 5) + 0.25 + 0.5 * h(2)) / 5) + 60 * (h(3) - 0.5), d = 0.05 * h(4), u = clamp((q - d) / (0.3 + 0.2 * h(5))); if (u <= 0 || u >= 1) continue; const top = y + 6 + 190 * u * u * (0.5 + 0.7 * h(6)), len = (26 + 74 * h(7)) * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.08)); if (len < 3) continue; const p = `M${r1(x)} ${r1(top)}l${r1(3 * (h(8) - 0.5))} ${r1(len)}`; if (i % 3) a += p; else b += p + `M${r1(x + 7)} ${r1(top + len + 9)}h.1`; } }); });
  return a || b ? `<g fill="none" stroke-linecap="round" stroke="${M.jug}"><path d="${a}" stroke-width="2.4" opacity=".62"/><path d="${b}" stroke-width="4" opacity=".8"/></g>` : "";
}
// one half of the cut onion, its wet rings toward us
function half(x, y, w) { const o = PR.onion({ x: x + w * 0.42, y, w, cut: 1, wet: 1 }), id = UG.uid("h"); return `<clipPath id="${id}"><rect x="${r1(x - w * 1.2)}" y="${r1(y - w * 1.6)}" width="${r1(w * 1.62)}" height="${r1(w * 3)}"/></clipPath><g clip-path="url(#${id})">${o.svg}</g>`; }

// =====================================================================================================================================
const REL = (x) => (id, n) => (x.word(id, n) ?? x.t0) - x.t0;
const ST = {
  10(t, x) { const s = x.s, B = (q) => tk(q, [[0.5, 0], [1.35, 1], [1.9, 1.06]]);
    return { fr: "coat", u: go(s, -0.12, 0.6, 0.04), coat: lin(s, 0.02, 0.62), bend: B(s), swallow: lin(s, 1.4, 1.95), lips: tk(s, [[0.9, 0], [1.3, 0.3], [1.45, 0.3], [1.6, 0], [1.85, 0.22]]), exT: "inLove", lookT: [0.8, tk(s, [[0, 0], [0.5, -0.3], [1.2, 0.1]])], exR: ex(s, [[0, "listen"], [0.7, "hungry", 0.5]]), lookR: [-1, tk(s, [[0.4, 0], [0.75, 0.9]])], past: lagOf((q) => ({ x: -140 * B(q), y: 222 * B(q), roll: -14 * B(q) }), x.t0), talk: 0, cam: [lerp(1, 1.09, seg(s, 0, x.d)), [540, 850]] }; },
  11(t, x) { const s = x.s, w = REL(x), b = w("L13", 4);
    return { fr: "nell", u: go(s, 0.12, 0.72), level: 0.35 + 0.65 * seg(s, 0.15, 0.7), swing: 9 * Math.sin((s - 0.2) * 7) * Math.exp(-1.6 * Math.max(0, s - 0.3)), turn: tk(s, [[b - 0.1, 0], [x.d + 0.1, 26]]), exN: ex(s, [[0, "dread"], [0.75, "urgent", 0.2]]), lookN: tk(s, [[0, [-0.8, -0.7]], [0.55, [-0.8, -0.2]], [0.72, [-0.35, -0.5]], [1.25, [-0.35, -0.5]], [1.4, [-1, -0.1]]]), yawN: tk(s, [[0, -62], [0.6, -58], [0.85, -40], [1.3, -40], [1.55, -54]]), talk: x.talk("L13", t), breath: t * 0.62 + 0.1, cam: [lerp(1, 1.05, seg(s, 0, x.d)), [560, 950], lerp(0, -14, seg(s, 0, x.d))] }; },
  12(t, x) { const s = x.s;
    if (x.framing === "B") { const q = t - x.f0, d = x.f1 - x.f0; return { fr: "spotFace", fade: seg(q, 0.2, 1.0), lookT: tk(q, [[0, [0, 0.75]], [0.3, [-0.1, 0.6]], [0.5, [0.9, 0]], [d, [0.95, -0.1]]]), yaw: tk(q, [[0.38, -14], [0.75, 14]]), blink: q > 0.3 && q < 0.42 ? 0.9 : 0, spots: 0.95, spotX: 16 * Math.sin(q * 3), cam: [lerp(1.0, 1.07, seg(q, 0, d)), [540, 980]] }; }
    const at = [0.66, 0.3, 0.52, 0.4, 0.9, 0.76]; return { fr: "beams", u: go(s, 0.02, 0.36), lit: seg(s, 0.18, 0.42), beam: at.map((a) => clamp((s - a) / 0.1)), swing: 7 * Math.sin(s * 6) * Math.exp(-1.3 * s), exT: "inLove", lookT: tk(s, [[0, [0.9, -0.2]], [0.7, [0.9, -0.2]], [0.95, [0.2, 0.9]]]), cam: [lerp(1.0, 1.07, seg(s, 0, 1.5)), [420, 880]] }; },
  13(t, x) { const s = x.s, w = REL(x), cr = w("L14", 7), wk = w("L14", 12), nv = w("L14", 6);
    const H = (q) => tk(q, [[cr, [-112, -4]], [cr + 0.1, [-20, 24]], [cr + 0.2, [-24, 20]], [wk - 0.05, [-24, 20]], [x.d + 0.15, [-104, 0]]]);
    return { fr: "sleeve", head: H(s), past: lagOf((q) => { const h = H(q); return { yaw: h[0], roll: h[1] }; }, x.t0), lookR: [-0.9, 0.5], pull: tk(s, [[0, 0.15], [0.3, 0.8], [0.7, 0.4], [1.5, 0.7], [2.2, 0.35], [3.2, 0.85], [3.6, 0.5]]), exN: ex(s, [[0, "urgent"], [nv - 0.15, "tearHeld", 0.35], [wk - 0.4, "brave", 0.4]]), lookN: tk(s, [[0, [-0.9, -0.8]], [nv - 0.1, [-0.9, -0.8]], [nv + 0.1, [-0.2, 0.6]], [cr + 0.95, [-0.2, 0.5]], [cr + 1.15, [-0.9, -0.8]]]), rollN: tk(s, [[0, -5], [1.2, 0], [cr, 4], [cr + 0.9, -4], [x.d, -2]]), yawN: tk(s, [[nv - 0.1, 0], [nv + 0.25, 12], [cr + 0.9, 12], [cr + 1.25, -4]]), talk: x.talk("L14", t), tear: tk(s, [[nv, 0], [cr, 0.17], [cr + 0.5, 0.2], [cr + 0.7, 0]]), wipe: tk(s, [[cr + 0.2, 0], [cr + 0.6, 1], [cr + 0.88, 0.9], [cr + 1.15, 0]]), breath: t * 0.5, cam: [tk(s, [[0, 1], [cr, 1.03], [cr + 0.6, 1.08], [x.d, 1.1]]), [640, 900]] }; },
  14(t, x) { const s = x.s, j = REL(x)("L15", 3), g = Math.pow(lin(s, j + 0.14, x.d + 0.1), 1.25), u = go(s, -0.12, 0.45, 0.02);
    const q = s - (j + 0.14);
    return { fr: "gate", tt: q, u: clamp(u), down: seg(s, 0.4, 1.3), let: seg(s, 0.45, j - 0.14),
      farT: tk(s, [[0, [500, 1235]], [0.45, [590, 1330]]]), exT: ex(s, [[0, "blank"], [0.4, "ashamed", 0.3]]), lookT: tk(s, [[0, [0.6, 0.2]], [0.4, [-0.1, 0.9]], [j + 0.35, [-0.1, 0.9]], [j + 0.6, [0.9, 0.2]]]), exN: ex(s, [[0, "urgent"], [0.7, "dread", 0.4]]), lookN: tk(q, [[-0.55, [-0.8, -0.45]], [-0.4, [-1, 0.25]]]), yawN: q < 0 ? tk(q, [[-0.22, -30], [0, -92]], (v) => v * v * (1.6 - 0.6 * v)) : tk(q, [[0, -92], [0.2, -172]], (v) => v * (2 - v)), swing: 6 * slow(t, 0.9) + 13 * Math.sin((q + 0.2) * 7) * (q > -0.2 ? Math.exp(-2.4 * (q + 0.2)) : 0), go: g > 0 ? Math.max(0.001, g) : 0, phase: Math.max(0, q) * 1.9, talk: x.talk("L15", t), cam: [lerp(1.0, 1.05, seg(s, 0, x.d)), [420, 1000]] }; },
  15(t, x) { const s = x.s;
    if (x.framing === "B") { const q = t - x.f0, on = (x.word("L16", 9) ?? x.f0 + 0.75) - x.f0;   // "an": the knife lands on "onion"
      return { fr: "stoneTop", put: lin(q, -0.05, 0.95), knife: lin(q, on - 0.3, on + 0.62), chop: 0, spray: 0, left: go(q, x.f1 - x.f0 - 0.75, x.f1 - x.f0 - 0.2, 0.02), cam: [lerp(1.0, 1.1, seg(q, 0, x.f1 - x.f0)), [500, 1090]] }; }
    return { fr: "cut", u: tk(s, [[0, 0], [0.6, 0.06], [0.95, 0.45], [1.35, 0.5], [1.75, 1]], (v) => v), exT: ex(s, [[0, { name: "dry" }], [0.95, "blank", 0.3]]), blink: s < 0.6 ? 0.8 : 0, lookT: tk(s, [[0, [0, 0.5]], [0.9, [0.3, 0.7]], [1.4, [0.3, 0.7]], [1.7, [0, 1]]]), cam: [lerp(1.0, 1.05, seg(s, 0, 2)), [520, 820]] }; },
  16(t, x) { const s = x.s;
    if (x.framing === "B") { const q = t - x.f0, d = x.f1 - x.f0;
      return { fr: "onionFace", up: go(q, -0.12, 0.3, 0.05), jx: 5 * slow(q, 3.1) * (q < 0.9 ? 1 : 0.4), jy: 4 * slow(q, 2.3), exT: "onion", lookT: tk(q, [[0, [0.5, 0.9]], [0.42, [0.5, 0.9]], [0.6, [0, 0.2]], [1.0, [0, 0.1]], [1.2, [0, 0.9]]]), blink: tk(q, [[0.2, 0.15], [0.32, 1], [0.44, 1], [0.56, 0.25], [0.7, 0.1], [0.95, 0.35], [1.2, 0.15]]), red: 0.6 + 0.4 * seg(q, 0.2, 0.7), roll: tk(q, [[0, -2], [0.35, 4], [0.7, 1], [1.4, 3]]), sh: seg(q, 0.2, 0.4) * 0.5, tear2: tk(q, [[0.4, 0], [1.4, 0.9]]), run: lin(q, 0.5, 1.12), fall: lin(q, 1.14, d + 0.02), size: 72, cam: [lerp(1.0, 1.08, seg(q, 0, d)), [540, 1040]] }; }
    const hit = s > 0.13 ? 9 * Math.exp(-14 * (s - 0.13)) * Math.cos((s - 0.13) * 70) : 0; return { fr: "stoneTop", chop: tk(s, [[0, 0.22], [0.13, 0.45], [0.55, 0.9], [0.8, 1]], (v) => v), spray: lin(s, 0.13, 0.75), cam: [1.12, [480, 1080], 0, hit] }; },
  17(t, x) { const s = x.s, H = (q) => tk(q, [[0.12, [-5, 0]], [0.2, [-1, 0]], [0.6, [-4, 0]], [1.0, [-4, 0]], [3.0, [9, -4]]]), h = H(s), c = s < 0.15 ? 0 : s < 0.25 ? 0.12 * lin(s, 0.15, 0.19) : s < 0.38 ? 0.12 + 0.11 * lin(s, 0.25, 0.29) : 0.23 + 0.12 * lin(s, 0.38, 0.5), kick = s > 0.15 && s < 0.6 ? 8 * Math.sin((s - 0.15) * 60) * Math.exp(-9 * (s - 0.15)) : 0;
    return { fr: "top", fall: s < 0.12 ? 0.35 + 0.65 * (s / 0.12) : 1, land: lin(s, 0.12, 0.55), wet: seg(s, 0.12, 0.3), half: c, shut: { L: 1 - lin(s, 0.2, 0.27), R: 1 - lin(s, 0.24, 0.31) }, roll: h[0], yaw: h[1], past: lagOf((q) => ({ roll: H(q)[0] }), x.t0), exR: ex(s, [[0, "asleepSmile"], [0.15, "betrayed", 0.12], [1.5, { name: "betrayed", bi: -0.034, pup: 0.6 }, 0.8]]), lookR: [0, 0], talk: x.talk("L17", t), cam: [tk(s, [[0, 1], [0.14, 1], [0.24, 1.035], [0.7, 1.03], [3.0, 1.15]]), [500, 1000], kick, kick * 0.5] }; },
  18(t, x) { const s = x.s;
    if (x.framing === "B") { const q = t - x.f0, sn = 0.92, s2 = x.f1 - x.f0 - 0.3, H = (v) => tk(v, [[0, [-60, 8]], [sn, [-57, 5]], [sn + 0.1, [-36, -14]], [sn + 0.2, [-40, -10]], [s2, [-41, -11]], [s2 + 0.1, [-3, -29]], [1.8, [-3, -29]]]), pull = tk(q, [[0, 0], [0.62, 0.36], [0.76, 0.46], [1.25, 0.84], [1.5, 1]], (v) => v);   // two snaps: toward the noise, then onto him, 6 f before the cut
      const w = seg(q, 0.9, s2 + 0.03), z = lerp(1.06, 1.56, w), jt = q > 0.66 ? 8 * Math.sin((q - 0.66) * 55) * Math.exp(-8 * (q - 0.66)) : 0;   // wide until the foot is out, then in on the two faces
      return { fr: "crawl", pull, foot: tk(q, [[0, 0], [0.62, 0.3], [0.78, 0.6], [1.2, 1]]), phase: tk(q, [[0, 0.05], [0.5, 0.95], [0.72, 1.02], [1.25, 1.95], [1.7, 2]]), lift: tk(q, [[0, 0.3], [0.6, 0.35], [0.95, 1], [1.7, 0.9]]), head: H(q), past: lagOf((v) => ({ yaw: H(v)[0], roll: H(v)[1] }), x.f0), exR: "monster", lookR: [-0.5, 0.2], near: w, cam: [z, [0, 0], lerp(-20, 57, w) + jt, lerp(-58, -615, w)] }; }
    const d = x.f1 - x.f0, VV = (q) => { const u = clamp((q - 0.1) / (d - 0.12)); return 0.05 + 0.95 * Math.pow(u, 1.7); };
    return { fr: "low", v: VV(s), dark: 1 - seg(s, 0.35, 1.3), exR: "monster", lookR: [0, 0.35], hand: [6 * slow(t, 7.3) + tk(s, [[1.2, 0], [1.9, -70]]), 4 * slow(t, 9.1) + tk(s, [[0, 60], [0.3, 0], [1.25, 0], [1.95, 420]]), -80 + 3 * slow(t, 6.1) + tk(s, [[1.2, 0], [1.9, -20]])], past: lagOf((q) => ({ y: 280 * Math.pow(VV(q), 1.2) }), x.t0), cam: [lerp(1.0, 1.04, seg(s, 0, 1.4)) + 0.3 * Math.pow(lin(s, 1.35, d + 0.05), 2), [500, 1130]] }; },
  19(t, x) { const s = x.s, w = REL(x), c1 = w("L19", 1), c2 = w("L19", 6);
    if (x.framing === "B") { const q = t - x.f0; return { fr: "boards", fall: 0.3 + 0.7 * lin(q, -0.02, 0.12), drop: lin(q, 0.12, 0.52), kn: [0.52, 0.7, 0.88].map((k) => q - k), cam: [lerp(1.02, 1.05, seg(q, 0, 0.45)), [540, 1080], 0, [0.52, 0.7, 0.88].reduce((m, k) => m + (q > k ? -8 * Math.exp(-13 * (q - k)) * Math.cos((q - k) * 45) : 0), 0)] }; }
    const rubs = lin(s, c1 - 0.3, c1 + 0.65) * 2 + lin(s, c2 - 0.28, x.f1 - x.t0) * 2;
    return { fr: "door", bolt: lin(s, 0, 0.25), bump: lin(s, 0, 0.35), rub: rubs, wipe: tk(s, [[0.05, 0.4], [c1 - 0.25, 1], [c1 + 0.7, 1], [c1 + 0.95, 0.45], [c2 - 0.5, 0.45], [c2 - 0.22, 1]]), exT: ex(s, [[0, "spent"], [c1 + 0.8, "worried", 0.4], [c2 - 0.3, "spent", 0.2]]), lookT: tk(s, [[0, [0.2, 0.2]], [0.35, [0.7, 0.6]], [2.2, [0.7, 0.7]]]), blink: Math.max(tk(s, [[c1 - 0.3, 0], [c1 - 0.15, 1], [c1 + 0.65, 1], [c1 + 0.85, 0]]), tk(s, [[c2 - 0.3, 0], [c2 - 0.2, 1]])), exN: "firm", lookN: [-0.7, -0.7], talk: x.talk("L19", t), tearT: tk(s, [[c1 + 0.8, 0], [c2 - 0.35, 0.95]]), hang: lin(s, c2 - 0.6, c2 - 0.1), fall: lin(s, x.f1 - x.t0 - 0.42, x.f1 - x.t0 + 0.01), cam: [lerp(1.0, 1.35, seg(s, 0.2, 1.35)) + 0.03 * seg(s, 1.2, 3), [572, 985], 0, -60 * lin(s, x.f1 - x.t0 - 0.34, x.f1 - x.t0) ** 2] }; },
};
export const stateOf = (shot, t, x) => ST[shot](t, x);
export const frame = (s, t) => FR[s.fr](s, t);
export const HAS = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
export const draw = (shot, t, x) => frame(stateOf(shot, t, x), t);

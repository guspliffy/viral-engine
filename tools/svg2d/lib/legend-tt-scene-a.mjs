// Teke Teke: THE SCENES of shots 1-15 (platform, train, school). Composer SA (Opus 5.6), 22 Dec 2026. Truth: SHOT-SPEC.md, S0-notes.md (state table), timing.json.
// ============================== USAGE ==============================
//   import * as A from "./legend-tt-scene-a.mjs";      A.draw(shot 1..15, t (board time), x (the board's kit)) -> svg body of one frame (no grade / vignette / grain / captions: the board adds them)
//   One function per framing takes a plain STATE and returns the layers in order: low, faceM, faceT, faceH, ankleClose, steps, trainShot, empty, out, cut, hug, run. SHOTS[n](s, x) = the motion: s = seconds since the shot began -> state -> framing.
//   PLANTS / KNOCKS of 1-15 live in legend-tt-plan.mjs (rel. seconds); the taps here read them from there.
// ===================================================================
import * as TT from "./legend-tt-look.mjs";
import * as TP from "./legend-tt-plan.mjs";
import * as OUT from "./legend-tt-out.mjs";
import * as TH from "./folklore/cast/tt-half.mjs";
import { mikaHead, hanaHead, blinkAt, puff, breathAt, girlBody, girlsPair, neckAt, ankle, runAt } from "./folklore/cast/tt-girls.mjs";
import { scarf, cloth } from "./folklore/cast/tt-scarf.mjs";
const { M, E, lerp, clamp, hash, mix } = TT;
const HS = 1.4, HP = 1.25;      // Hana the next morning: a little pale; her hands a shade less than her face (their dirt read as gloves)
const V = TP.VIEWS, f1 = (v) => Math.round(v * 10) / 10;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, e3 = (a, b, s) => ease((s - a) / (b - a));
const out3 = (a, b, s) => 1 - (1 - clamp((s - a) / (b - a))) ** 3;                               // fast in, soft landing
const over = (a, b, s, q = 0.12) => { const u = clamp((s - a) / (b - a)); return ease(u) + q * Math.sin(Math.PI * clamp((s - a) / (b - a) * 0.75 - 0.6, 0, 1)) ; };   // one small overshoot after the arrival
const kick = (s, at, amp, hz = 5, d = 7) => (s < at ? 0 : amp * Math.exp(-(s - at) * d) * Math.sin((s - at) * hz * 6.283));      // a jerk that dies away
const g = (tr, inner) => `<g transform="${tr}">${inner}</g>`;
const bl = (from, to, u) => ({ from, to, u: clamp(u) });
// lamp light on a face that is close: the skin of this one call goes warmer and lighter (notes 5), everything else keeps the night
function lit(u, fn) { const K = ["skin", "skinS", "skinL"], keep = K.map((k) => M[k]); M.skin = mix(M.skin, "#f6c08e", u); M.skinS = mix(M.skinS, "#a05a62", u * 0.7); M.skinL = mix(M.skinL, "#ffe6b4", u); const r = fn(); K.forEach((k, i) => { M[k] = keep[i]; }); return r; }
// everything drawn inside fn stands in the dim room: palette, never a css filter (a brightness filter blurred single frames of shot 15 in Chromium)
function dimmed(u, fn, to = "#2a2c4c") { const K = Object.keys(M).filter((k) => /^#[0-9a-f]{6}$/i.test(M[k])), keep = K.map((k) => M[k]); for (const k of K) M[k] = mix(M[k], to, u); const r = fn(); K.forEach((k, i) => { M[k] = keep[i]; }); return r; }
const breath = (h, k, t, seed, dir = 1, a = 1) => { const u = breathAt(t, seed); return u > 0 && u < 1 && a > 0 ? `<g opacity="${f1(a)}">${puff({ x: h.at.mouth[0] + dir * 0.02 * k, y: h.at.mouth[1] + 0.1 * k, k: k * 0.62, u, dir, seed })}</g>` : ""; };

// ---------------------------------------------------------------- LOW (1): frame 0
export function low(t, o = {}) {
  const v = V.LOW, k = v.heads.mika.k, S = OUT.station("LOW", t, { trampled: 0.6 }), rim = OUT.rimFrom("LOW"), f = TH.frame0(t), j = o.jerk ?? 0;
  const G = girlsPair({ mika: { x: v.heads.mika.x + j, y: v.heads.mika.y + (o.yank ?? 0), k, t, rim, sh: o.sh, shake: o.shake, ankle: [v.ankle.x, v.ankle.y] }, hana: { x: v.heads.hana.x + j, y: v.heads.hana.y - Math.abs(j) * 0.4, k, t, rim, sh: o.sh, shake: o.shake } });
  const [m, h] = lit(0.55, () => [mikaHead({ ...G.at.mika.headAt, yaw: 10, pitch: 18, roll: 7, look: [0.3, 1], expr: "terror", snow: 0.18, t, rim, ...o.mika }), hanaHead({ ...G.at.hana.headAt, yaw: -16, pitch: 16, roll: -6, look: [-0.3, 1], expr: "scared", snow: 0.15, t, rim, ...o.hana })]);
  const sc = scarf("two", { a: G.at.mika.neck, b: G.at.hana.neck, t });
  return g(TP.cam(o.z ?? 1, [548, 1175], [0, o.shk ?? 0]), S.back + S.mid + m.back + h.back + f.under + sc.back + G.back + G.front + sc.front + h.front + m.front + breath(m, k, t, 1, -1, o.puffM ?? 1) + breath(h, k, t + 1.6, 2, 1) + G.hands + f.over + S.front + S.light);
}
// ---------------------------------------------------------------- TRAIN (8)
const TZ = 1.26, TC = [560, 930];
export function trainShot(s, o = {}) {
  const at = { x: 560, y: 1184, k: 118 };
  const behind = (slot) => {
    if (slot === 2) return scarfEnd(s, o);
    const low = slot === 1, dy = low ? 150 : 0, k = at.k, tk = low ? "" : `<g>${dimmed(0.4, () => TH.teke("prop", { x: at.x + 164, y: at.y + 4, k: 104, dir: -1, t: s, seed: 3, shoes: false, near: { wr: [1.2, -0.42], hand: "grip", ang: -6 } }, { yaw: -80, look: [-0.8, -0.4], hairLen: 0.8 }).svg, "#0a0818")}</g>`, st = { x: at.x + (low ? 10 : 0), y: at.y - 4.32 * k + dy, k, t: s, pull: low ? -1 : 0.6 * Math.sin(s * 9), lean: low ? -8 : 0 }, b = girlBody("hana", "hold", st), h = lit(0.7, () => hanaHead({ ...b.at.headAt, yaw: low ? -35 : -20, pitch: low ? -8 : 0, expr: "scared", look: [-0.6, 0], t: s })), sc = scarf("loop", { neck: b.at.neck, l: b.at.handL, r: b.at.handR, t: s });
    const all = sc.back + h.back + b.back + b.front + sc.front + h.front + b.hands; return low ? `<svg x="0" y="0" width="1080" height="1150" viewBox="0 0 1080 1150">${all}</svg>` + drift(s, 1064, 1) : all + tk;
  };
  const S = OUT.train(s, { behind }), sh = o.shake ?? 0;
  return g(TP.cam(TZ, TC, [sh * Math.sin(s * 71), sh * Math.sin(s * 93 + 1)]), S.back + (S.mid ?? "") + S.front + S.light);
}
// the snow the train drags along stands before her: whirling, thick, cut
function drift(s, y, a) { let b = "", c = ""; for (let i = 0; i < 9; i++) { const x = 380 + i * 46 - ((s * 900 + i * 37) % 46), r = 40 + 22 * hash(i * 3.1), yy = y + 26 * Math.sin(i * 2.1 + s * 14); const p = (q) => { const P = []; for (let n = 0; n < 9; n++) { const an = n / 9 * 6.283, rr = r * q * (0.8 + 0.4 * hash(i * 9 + n)); P.push([x + Math.cos(an) * rr * 1.4, yy + Math.sin(an) * rr * 0.8 + (1 - q) * 20]); } return TT.smoothPath(P, true, 0.9); }; b += p(1); c += p(0.66); } return `<path d="M340 ${y + 20}H800V${y + 160}H340Z" fill="${M.snowS}" opacity="${a}"/><path d="${b}" fill="${M.snowS}" opacity="${a}"/><path d="${c}" fill="${M.snow}" opacity="${a}"/>`; }
function scarfEnd(s) {      // the last of her we see: the fringe of the scarf slides over the edge of the platform, down into the dark
  const u = e3(2.42, 2.98, s); if (u >= 1) return ""; const x = 566 + 60 * u, y = 1136, L = 250 * (1 - u) + 6, wv = (i) => 9 * Math.sin(s * 16 - i * 1.3) * (1 - u * 0.5), P = []; for (let i = 0; i < 7; i++) { const q = i / 6; P.push([x + 40 - q * L * 0.9, y - 34 * (1 - u) * Math.sin(q * 2.6) + wv(i) * q + 26]); }
  return `<svg x="0" y="0" width="1080" height="1190" viewBox="0 0 1080 1190">${cloth([[x + 74, 1240], ...P], { k: 200, w: 0.12, end: true })}</svg>`;
}
// ---------------------------------------------------------------- CUT (11, 12)
// the trodden heap at the wall she stands on: back = the mound with the shadows of the two boots, front = the snow pressed up before the toes. b = [near, far] ball of the foot, lift 0..1 = the near boot is off the ground
export const HEAP = 1664;
function heap(b, lift = 0) {
  const y = HEAP, [n, f] = b, P = (a) => TT.smoothPath(a, true, 0.8), sh = mix(M.snowS, M.coatD, 0.3), el = (x, yy, rx, ry, c, o = 1) => `<ellipse cx="${f1(x)}" cy="${f1(yy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${c}" opacity="${Math.round(o * 100) / 100}"/>`;
  const back = `<path d="${P([[-60, 1764], [40, 1706], [130, 1668], [250, 1648], [380, 1643], [506, 1636, 1], [508, 1700], [506, 1764, 1], [380, 1790], [120, 1794]])}" fill="${mix(M.snow, M.snowS, 0.55)}"/><path d="${P([[60, 1716], [140, 1678], [250, 1657], [380, 1652], [506, 1646], [506, 1690], [400, 1708], [220, 1722]])}" fill="${M.snow}"/><path d="M34 1712C96 1676 170 1652 262 1647S430 1642 506 1636" fill="none" stroke="${E.ink}" stroke-width="4.5" stroke-linecap="round"/><path d="M150 1738q38 10 84 6M306 1744q34 6 66 0M420 1730q26 2 54 -5" fill="none" stroke="${mix(M.snowS, M.coatD, 0.3)}" stroke-width="4" stroke-linecap="round"/>`
    + el(f[0] - 26, y + 3, 78, 11, sh, 0.9) + el(n[0] - 26 - 10 * lift, y + 3, 78 - 24 * lift, 11 - 4 * lift, sh, 0.9 - 0.45 * lift) + (lift > 0 ? el(n[0] + 6, y + 1, 40, 6, mix(M.snowS, M.coatD, 0.45), lift) : "");
  const lip = (x, o) => (o <= 0 ? "" : `<path d="${P([[x - 24, y + 7], [x + 10, y + 3], [x + 40, y + 2], [x + 54, y - 9], [x + 68, y - 7], [x + 82, y + 8], [x + 30, y + 14]])}" fill="${M.snow}" stroke="${mix(M.snowS, M.coatD, 0.5)}" stroke-width="3" opacity="${Math.round(o * 100) / 100}"/>`);
  return { back, front: lip(f[0], 1) + lip(n[0], 1 - clamp(lift * 4)) };
}
export function cut(s, o = {}) {
  const v = V.CUT, k = 262, t = o.t ?? s, S = OUT.school("CUT", t, { dim: 0.1 }), rm = OUT.rimFrom("CUT", "mika"), rh = OUT.rimFrom("CUT", "hana");
  const hx = o.hx ?? 596, hst = { x: hx, y: v.wall.sill, k, dir: -1, stage: HP, t, lean: o.hanaLean ?? 0, near: o.hanaNear ?? { el: [0.34, -0.2], wr: [0.74, -0.34], hand: "flat", ang: 26 }, far: { el: [0.3, -0.34], wr: [0.74, -0.6], hand: false }, tap: o.tap, sheet: false }, H = TH.halfBody("hana", "sillSide", hst);
  const shb = TH.sheet("hang", { from: [H.at.belt[0] + (o.sheetDx ?? 6), H.at.belt[1] - 6], w: 0.27, corner: 1, k, floor: v.floorY, t, sway: o.sway ?? 0 });
  const hh = hanaHead({ ...H.at.headAt, yaw: -70, expr: "kindSmile", stage: HS, t, rim: rh, look: [-0.3, 0], plait: { front: [0, 1] }, ...o.hana }), sc = scarf("one", { neck: H.at.neck, t, end: { side: 1, len: 0.3 } });
  const mst = { x: v.heads.mika.x + (o.mx ?? 0), y: v.heads.mika.y + (o.my ?? 0), k, t, near: { grip: o.around ?? [H.at.headAt.x + 104, H.at.headAt.y + 186], pose: "flat", side: 1, bend: 1, ang: -18 }, around: o.around ?? [H.at.headAt.x + 104, H.at.headAt.y + 186], toes: o.toes ?? 1, ground: HEAP, rim: rm, ...o.mikaBody }, B = girlBody("mika", "hugSide", mst), hp = heap(B.at.balls, clamp(mst.kick ?? 0)), m = mikaHead({ ...B.at.headAt, yaw: 72, expr: "laugh", t, rim: rm, ...o.mika, roll: (B.at.headAt.roll ?? 0) + (o.mikaRoll ?? 0) });
  return g(TP.cam(o.z ?? 1, o.pc ?? [550, 890], o.d ?? [0, 0]), S.back + m.back + B.back + shb.svg + hh.back + H.back + H.front + TH.neckOf(H.at.neckRoot, hh.at.neckTop, k, { who: "hana", stage: HS }) + sc.back + sc.front + hh.front + S.mid + (o.creep ?? "") + hp.back + B.front + hp.front + H.hands + m.front + (o.puff ? breath(m, k, t, 3, 1, 1) : "") + B.hands + (o.over ?? "") + S.front + S.light);
}
// ---------------------------------------------------------------- FACE_M (2, 4)
const star = (x, y, r, c, op = 1) => { let d = ""; for (let i = 0; i < 6; i++) { const a = i * 1.0472 + 0.3, X = Math.cos(a), Y = Math.sin(a); d += `M${f1(x)} ${f1(y)}l${f1(X * r)} ${f1(Y * r)}M${f1(x + X * r * 0.62)} ${f1(y + Y * r * 0.62)}l${f1((X * 0.5 - Y * 0.5) * r * 0.5)} ${f1((Y * 0.5 + X * 0.5) * r * 0.5)}M${f1(x + X * r * 0.62)} ${f1(y + Y * r * 0.62)}l${f1((X * 0.5 + Y * 0.5) * r * 0.5)} ${f1((Y * 0.5 - X * 0.5) * r * 0.5)}`; } return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(Math.max(2.5, r * 0.17))}" stroke-linecap="round" opacity="${f1(op)}"/>`; };
export function faceM(t, o = {}) {
  const v = V.FACE_M.heads, S = OUT.station("FACE_M", t, {}), rim = OUT.rimFrom("FACE_M"), q = o.tremble ?? 0, my = v.mika.y + q * Math.sin(t * 58);
  const ba = girlBody("hana", "bust", { x: v.hana.x, y: v.hana.y, k: v.hana.k, t: t + 1, rim, near: { hide: true }, far: { hide: true } }), bm = girlBody("mika", "bust", { x: v.mika.x, y: my, k: v.mika.k, t, rim, point: o.point ?? 0, breath: o.breath ?? 1, sh: o.sh ?? 0, far: { hide: true } });
  const [a, b] = lit(0.75, () => [mikaHead({ ...bm.at.headAt, yaw: 14, expr: "terror", snow: 0.3, t, rim, blink: 0, ...o.mika }), hanaHead({ ...ba.at.headAt, yaw: -18, expr: "scared", look: [-0.3, 0.8], snow: 0.25, t, rim, ...o.hana })]), sc = scarf("two", { a: bm.at.neck, b: ba.at.neck, t, snow: 0.3 });
  let fl = ""; if (o.flake !== undefined && o.flake >= 0) { const c = a.at.cheekL, u = clamp(o.flake), w = e3(0.35, 0.9, u), land = clamp((o.flakeIn ?? 1)), x = c[0] + 34 + (1 - land) * 60, y = c[1] + 6 - (1 - land) * 240; fl = (w < 1 ? star(x, y, 24 * (1 - 0.45 * w), E.white, 1 - w * 0.9) : "") + (w > 0.2 ? `<path d="M${f1(x)} ${f1(y - 9)}q${f1(11 * w)} ${f1(14 + 22 * w)} 0 ${f1(20 + 26 * w)}q${f1(-11 * w)} ${f1(-12)} 0 ${f1(-20 - 26 * w)}Z" fill="${E.tear}" stroke="${E.ink}" stroke-width="2.5" opacity="${f1(w)}"/>` : ""); }
  return g(TP.cam(o.z ?? 1, o.pc ?? [500, 950]), S.back + S.mid + sc.back + a.back + b.back + ba.back + bm.back + ba.front + bm.front + sc.front + b.front + a.front + fl + (o.puff ? breath(a, v.mika.k, t, 1, -1, o.puff) : "") + bm.hands + S.front + S.light);
}
// ---------------------------------------------------------------- FACE_H (5)
export function faceH(t, o = {}) {
  const v = V.FACE_H.heads, S = OUT.station("FACE_H", t, {}), rim = OUT.rimFrom("FACE_H"), hs = { x: v.hana.x, y: v.hana.y, k: v.hana.k, t, rim, lean: o.lean ?? 0, near: { hide: true }, far: { hide: true } };
  const ba = girlBody("hana", "bust", hs), bm = girlBody("mika", "bust", { x: v.mika.x - 40, y: v.mika.y, k: v.mika.k, t: t + 2, rim, point: o.point ?? 0, far: { hide: true } });
  const [a, b] = lit(0.75, () => [mikaHead({ ...bm.at.headAt, yaw: 22, expr: "shame", look: [0.2, 0.8], snow: 0.3, t, rim, ...o.mika }), hanaHead({ ...ba.at.headAt, yaw: v.hana.yaw, expr: "puzzled", snow: 0.25, t, rim, ...o.hana })]), sc = scarf("two", { a: bm.at.neck, b: ba.at.neck, t, snow: 0.3 });
  return g(TP.cam(o.z ?? 1, [560, 950]), S.back + S.mid + sc.back + a.back + b.back + bm.front + ba.front + sc.front + a.front + b.front + breath(b, v.hana.k, t + 0.9, 2, -1, 0.9) + bm.hands + S.front + S.light);
}
// ---------------------------------------------------------------- FACE_T (3): she turns to us
export function faceT(t, o = {}) {
  const v = V.FACE_T.heads.teke, k = v.k, S = OUT.station("FACE_T", t, {}), hd = (q) => ({ x: v.x + (o.dx ?? 0), y: v.y, roll: (o.roll ?? (() => 0))(q) });
  const T = TH.teke("front", { x: v.x, y: v.y + 1.22 * k, k, t, seed: 2, tap: o.tap }, { yaw: o.yaw ?? 0, roll: hd(t).roll, look: o.look ?? [0, 0.2], hairLen: 0.85, past: hd, talk: 0 });
  let fl = ""; const at = T.head.at; if (o.fl1) fl += star(at.eyeL[0] - 16, at.eyeL[1] + 12, 21, "#ffffff", 1); if (o.fl2) fl += star(at.eyeR[0] + 12, at.eyeR[1] - 14, 19, M.snowS, 1) + star(at.eyeL[0] + 22, at.eyeL[1] - 20, 15, "#ffffff", 1);
  // the snow jumps off the claw on each tap
  let j = ""; for (const q of o.tap ?? []) { const a = t - q; if (a < 0 || a > 0.5) continue; for (let i = 0; i < 12; i++) { const an = -0.4 - 2.3 * hash(i * 3.7 + q), sp = 330 + 420 * hash(i * 5.1), X = T.at.elbowL[0] + (hash(i) - 0.3) * 330 + Math.cos(an) * sp * a, Y = T.at.elbowL[1] - 40 + Math.sin(an) * sp * a + 1100 * a * a, r = (8 + 11 * hash(i * 7)) * (1 - a); j += `<path d="${TT.smoothPath([[X - r, Y], [X - r * 0.2, Y - r * 0.8], [X + r, Y - r * 0.2], [X + r * 0.3, Y + r * 0.8]], true, 0.9)}" fill="${i % 3 ? M.snowL : M.snowS}"/>`; } }
  return g(TP.cam(o.z ?? 1, [v.x, v.y]), S.back + S.mid + T.svg + fl + j + S.front + S.light);
}
// ---------------------------------------------------------------- ANKLE (6)
export function ankleClose(t, o = {}) {
  const v = V.ANKLE, S = OUT.station("ANKLE", t, {}), rim = OUT.rimFrom("ANKLE"), K1 = 700, K2 = 670, sR = S.at("soleR"), sL = S.at("soleL"), px = o.pull ?? 0, A = { x: v.ankle.x, y: sL.y + 14 - 0.86 * K1, k: K1 }, B = { x: v.boot2.x + 14 + px, y: sR.y - 0.86 * K2, k: K2 };
  const m = ankle("mika", { ...A, t, rim, twitch: o.twitch ?? 0 }), h = ankle("hana", { ...B, t, rim, twitch: -px / 9 });
  const hk = K1 * 1.0, gB = { x: B.x, y: B.y + 0.36 * K2, k: K2 }, u = o.go ?? 0, up = Math.sin(Math.PI * clamp(u)) * 60, tg = u <= 0 ? A : u >= 1 ? gB : { x: lerp(A.x, gB.x, u), y: lerp(A.y, gB.y, u) - up, k: lerp(K1, K2, u) };
  const G = TH.grip(tg, { who: "teke", from: "right", k: hk, open: o.open ?? 0, ang: 180 + lerp(16, 8, u), owner: "teke.near" }), wr = G.at.wrist ?? G.at.grip, arm = TH.armOf({ sh: [1330, 760], el: [1230, 1480], wr, k: 620, who: "teke", stage: 3, side: 1, bow: 10, near: 1.25, owner: "teke.near", seed: 3, stub: 0.4 });
  const hd = TH.tekeHead({ x: 905, y: 440, k: 520, yaw: -34, roll: -14 + TH.click(t, 5, 1.6), look: [-0.9, 0.75], t, hairLen: 0.62, talk: o.talk ?? 0, neckBase: [1250, 900] });
  const fr = TH.frostHand({ ...A, y: A.y + 6, r: 0.15, size: 1.12 }), L = (G2, leg, f2 = "") => G2.under + leg + f2 + G2.over, two = u < 0.04, three = u > 0.96, her = hd.back + hd.front, legs = two ? h.svg + her + L(G, m.svg, fr) : three ? m.svg + fr + G.under + h.svg + her + G.over : m.svg + fr + h.svg + her + G.under + G.over;      // her face is nearer than Hana's leg
  return g(TP.cam(1.17 * (o.z ?? 1), [470, 380], [0, 30]), S.back + S.mid + legs + (arm.skinArm ?? "") + S.front + S.light);
}
// ---------------------------------------------------------------- STEPS (7)
export function steps(t, o = {}) {
  const v = V.STEPS.heads, S = OUT.station("STEPS", t, {}), rh = OUT.rimFrom("STEPS", "hana"), rm = OUT.rimFrom("STEPS", "mika"), k = v.hana.k, H = { x: v.hana.x, y: v.hana.y, k, t, pull: o.pull ?? 0, rim: rh }, ba = girlBody("hana", "hold", o.arms ? { ...H, ...o.arms } : H), b = lit(0.7, () => hanaHead({ ...ba.at.headAt, yaw: -24, expr: "hurt", look: [-0.7, 0.2], t, rim: rh, talk: o.call ?? 0, ...o.hana }));
  const teke = dimmed(0.38, () => TH.teke("prop", { x: v.hana.x + 236, y: v.hana.y + 4.34 * k, k: 150, dir: -1, t, seed: 3, shoes: false, near: { wr: [1.2, -0.42], hand: "grip", ang: -6 } }, { yaw: -80, look: [-0.8, -0.4], hairLen: 0.8 }), "#0a0818");
  let mk = "", mb = ""; const mq = o.mika; let nm = null;
  if (mq) { const st = { x: mq.x, y: mq.y, k: mq.k, phase: mq.phase ?? 0, t, lean: mq.lean, far: mq.far, rim: rm }, bm = girlBody("mika", mq.pose ?? "run", st), a = lit(0.6, () => mikaHead({ ...bm.at.headAt, yaw: -18, expr: "terror", look: [-0.3, 0.2], t, rim: rm, ...(mq.head ?? {}), roll: (bm.at.headAt.roll ?? 0) + (mq.roll ?? 0), past: mq.past })); nm = bm.at.neck; mb = a.back + bm.back + bm.front; mk = a.front + (mq.puff ? breath(a, mq.k, t, 1, -1, 1) : "") + bm.hands; }
  const loop = o.two && nm ? scarf("two", { a: nm, b: ba.at.neck, t }) : scarf("loop", { neck: ba.at.neck, l: o.l ?? ba.at.handL, r: ba.at.handR, t, drop: o.drop });
  const hana = loop.back + b.back + ba.back + ba.front, tk = teke.svg;
  const pic = o.behind ? S.back + S.mid + hana + (o.two ? ba.hands + mb + loop.front + b.front + mk : loop.front + b.front + ba.hands + mb + mk) + tk :      /* Hana's hands stay behind Mika: laid over her they had no arm */ S.back + S.mid + hana + loop.front + b.front + ba.hands + tk + mb + mk;
  return g(TP.cam(o.z ?? 1, o.pc ?? [720, 760], o.d ?? [0, 0]), pic + S.front + S.light);
}
// ---------------------------------------------------------------- EMPTY (9)
const lying = (rk) => { const B = (x, y, a) => TH.shoe("boot", { x, y, k: 430, ang: 62 + rk + a, own: true }); return `<g opacity=".42" transform="translate(-8 46)">${dimmed(1, () => B(-190, 0, -rk), "#000000")}</g>` + B(-190, 0, 0); };      // on its side, seen from a little above: the drawing lies in the ground plane
export function empty(t, o = {}) {
  const S = OUT.station("EMPTY", t, { wind: 0 }), b = V.EMPTY.boot, n = 17; let d = "";
  for (let i = n; i >= 0; i--) for (const sd of [-1, 1]) { const q = OUT.trail(0.05 + (i + (sd > 0 ? 0.45 : 0)) / (n + 1) * 0.95, sd); if (q.s > 3) d += TH.dots({ path: [[q.x, q.y]], k: q.s * 5.4 }); }
  return g(TP.cam(o.z ?? 1, [820, 700], o.d ?? [0, 0]), S.back + S.mid + d + `` + `<g transform="translate(${b.x + 6} ${b.y + 40}) scale(1 .7)">${lying(o.rock ?? 0)}</g>` + S.front + S.light);
}
// ---------------------------------------------------------------- OUT (10, 14)
export function outWin(t, o = {}) {
  const v = V.OUT, k = v.heads.mika.k, S = OUT.school("OUT", t, { dim: o.dim ?? 0 }), rim = OUT.rimFrom("OUT"), hq = o.hanaAt ?? {};
  const H = TH.halfBody("hana", "sill", { x: hq.x ?? 705, y: v.window.sill - 8, k, stage: HP, t, lean: hq.lean ?? 0, near: hq.near, far: hq.far, tap: hq.tap, tapArm: hq.tapArm, sheet: false }), hh = hanaHead({ ...H.at.headAt, yaw: -28, expr: "smile", stage: HS, t, rim, ...o.hana, roll: (H.at.headAt.roll ?? 0) + (o.hana?.roll ?? 0) }), sc = scarf("one", { neck: H.at.neck, t, end: { side: 1, len: 0.62 } });
  const mq = o.mikaAt ?? {}, st = { x: mq.x ?? v.heads.mika.x, y: mq.y ?? v.heads.mika.y, k, t, toes: mq.toes ?? 0, lean: mq.lean ?? 0, rim, around: mq.around ?? [V.OUT.heads.hana.x + 116, V.OUT.heads.hana.y + 330], near: mq.near, far: mq.far }, B = girlBody("mika", mq.pose ?? "hugOut", st), m = mikaHead({ ...B.at.headAt, yaw: 60, expr: "joycry", t, rim, ...o.mika, roll: (B.at.headAt.roll ?? 0) + (o.mika?.roll ?? 0) });
  const ha = H.back + hh.back + H.front + TH.neckOf(H.at.neckRoot, hh.at.neckTop, k, { who: "hana", stage: HS }) + sc.back + sc.front + hh.front;
  return g(TP.cam(o.z ?? 1, o.pc ?? [500, 900], o.d ?? [0, 0]), S.back + ha + S.mid + (o.handsUnder ? H.hands : "") + m.back + B.back + B.front + (o.handsUnder ? "" : H.hands) + m.front + (o.puff ? breath(m, k, t, 2, 1, 1) : "") + B.hands + S.front + S.light);
}
// ---------------------------------------------------------------- HUG (13)
export function hug(t, o = {}) {
  const v = V.HUG.heads, S = OUT.school("HUG", t, { dim: o.dim ?? 0 }), rim = OUT.rimFrom("HUG"), m = v.mika, h = v.hana;
  const bm = girlBody("mika", "hugClose", { x: m.x, y: m.y, k: m.k, t, rim, around: [h.x + 190, h.y + 600] }), ba = girlBody("hana", "hugClose", { x: h.x, y: h.y, k: h.k, t, flip: true, stage: HS, rim, around: [m.x - 190, m.y + 780] }), sc = scarf("one", { neck: ba.at.neck, t, end: { side: 1 } });
  const a = mikaHead({ ...bm.at.headAt, yaw: 32, expr: "laugh", t, rim, ...o.mika, roll: (bm.at.headAt.roll ?? 0) + (o.mika?.roll ?? 0) }), b = hanaHead({ ...ba.at.headAt, yaw: -32, expr: "kindSmile", stage: HS, t, rim, ...o.hana, roll: (ba.at.headAt.roll ?? 0) + (o.hana?.roll ?? 0) });
  return g(TP.cam(o.z ?? 1, [545, 900]), S.back + S.mid + sc.back + a.back + b.back + bm.front + ba.front + sc.front + bm.hands + b.front + a.front + (o.puff ? breath(a, m.k, t, 2, 1, o.puff) : "") + ba.hands + S.front + S.light);
}
// ---------------------------------------------------------------- RUN (15)
const STEP = 4.6, RK = V.RUN.heads.mika.k, SPD = runAt(STEP) * RK;
export function run(s, o = {}) {
  const v = V.RUN.heads.mika, rim = OUT.rimFrom("RUN"), sx = o.scarfX ?? 0, inside = (w) => {      // it runs as if it still lay round a neck: Hana's own two wraps in front, low over the boards, the fringed end flying behind
    const hop = 18 * Math.abs(Math.sin(s * 22)), y = w.floorY - 118 - hop, P = []; for (let i = 0; i < 8; i++) { const q = i / 7; P.push([sx - 40 - 330 * q, y + 14 + 26 * q + hop * q - (6 + 24 * q) * Math.sin(s * 21 + q * 8)]); }
    const n = scarf("one", { neck: { x: sx, y, k: 250, ang: 38, yaw: 60 }, t: s, end: { none: true } });
    // it is HER: the dark crown, both plaits flying, her coat flat over the boards behind her and nothing after the belt
    const kh = 236, hy = y - 0.52 * kh, hd = dimmed(0.3, () => hanaHead({ x: sx + 26, y: hy, k: kh, yaw: 68, pitch: -4, roll: 12 + 4 * Math.sin(s * 22), stage: HP, expr: "smile", look: [0.6, 0], t: s, plait: { front: [0, 0], lean: -0.7 } })), B2 = [[sx + 20, y + 10], [sx - 60, y - 44], [sx - 190, y - 40 + hop * 0.5], [sx - 300, y - 6], [sx - 304, y + 66], [sx - 170, y + 84], [sx - 10, y + 80]], pl = (a, b, dy) => { let r = ""; for (let i = 0; i < 7; i++) { const q = i / 6, X = sx - 34 - (a + b * q), Y2 = hy + dy + 12 * q + 15 * Math.sin(s * 21 + q * 5) * q; r = `<ellipse cx="${f1(X)}" cy="${f1(Y2)}" rx="25" ry="${f1(21 - 6 * q)}" transform="rotate(${i % 2 ? 22 : -22} ${f1(X)} ${f1(Y2)})" fill="${M.hair ?? "#231a38"}" stroke="${E.ink}" stroke-width="5"/>` + r; } return r; };
    const body = `<path d="${TT.smoothPath(B2, true, 0.7)}" fill="${M.coatD}" stroke="${E.ink}" stroke-width="7"/><path d="M${f1(sx - 292)} ${f1(y - 10)}L${f1(sx - 296)} ${f1(y + 66)}" stroke="${M.belt}" stroke-width="20"/>`;
    return `<path d="M${f1(sx - 330)} ${f1(w.floorY - 6)}H${f1(sx + 70)}" stroke="${E.ink}" stroke-width="16" opacity=".3" stroke-linecap="round"/>` + hd.back + dimmed(0.3, () => body + pl(40, 210, 20)) + n.back + cloth(P, { k: 330, w: 0.14, end: true }) + n.front + hd.front; };
  const S = OUT.school("RUN", s, { pan: 330 + SPD * s, inside }), ph = s * STEP, f = (q) => { const n = neckAt("mika", "runSide", { x: v.x, y: v.y, k: v.k, phase: q * STEP }); return { x: n.x, y: n.y - 0.62 * v.k }; };
  const B = girlBody("mika", "runSide", { x: v.x, y: v.y, k: v.k, phase: ph, t: s, rim }), m = mikaHead({ ...B.at.headAt, yaw: 70, expr: "uneasy", t: s, rim, past: f, ...o.mika });
  return g(TP.cam(o.z ?? 1, [540, 1100], o.d ?? [0, 0]), S.back + S.mid + m.back + B.back + B.front + m.front + breath(m, v.k, s * 2.2, 2, -1, 1) + B.hands + S.front + S.light);
}
// ================================================================ THE SHOTS: s = seconds since the cut
const PL = (n) => TP.PLANTS[n] ?? [], KN = (n) => TP.KNOCKS[n] ?? [], knocks = (s, L) => { let v = 0; for (const q of L) { const d = s - q; if (d > -0.09 && d < 0.05) v = Math.max(v, d <= 0 ? Math.sin(Math.PI * clamp((d + 0.09) / 0.09)) : 0); } return v; };
export const SHOTS = {
  1: (s) => { const j = kick(s, 0.8, -34, 4.2, 7), yank = s < 0.8 ? 0 : 30 * out3(0.8, 0.87, s) - 20 * e3(0.9, 1.15, s), up = e3(0.8, 0.88, s), g2 = kick(s, 1.78, 9, 5, 9); return low(s, { z: 1 + 0.05 * e3(-0.6, 3.2, s) + 0.035 * out3(0.8, 0.92, s) + 0.018 * out3(1.78, 1.9, s), shk: kick(s, 0.8, 13, 8, 9), yank, jerk: j + g2, sh: 0.8 * up, shake: up, puffM: 1 - up, mika: { expr: { name: "terror", mo: 0.022 + 0.115 * up - 0.05 * e3(1.3, 2, s), mr: 0.6 + 0.2 * up, open: 1.42 + 0.13 * up }, look: [0.3, 1] }, hana: { look: [lerp(-0.45, 0.15, e3(1.95, 2.1, s)), 1], expr: { name: "scared", mo: 0.03 + 0.03 * e3(2.0, 2.15, s) } } }); },
  2: (s) => { const e = out3(0.06, 0.2, s), h = e3(0.18, 0.42, s); return faceM(s + 2.7, { z: 1, tremble: 1.5 * e3(0.5, 0.8, s), breath: 1 - e3(0.4, 0.6, s), puff: 1 - e3(0.35, 0.6, s), sh: 0.35 * h, flake: (s - 0.55) / 1.2, flakeIn: (s - 0.35) / 0.22, mika: { pitch: 10 * h, yaw: lerp(14, 9, h), look: [lerp(0.35, 0.05, e), lerp(0.1, 1, e)], expr: { name: "terror", mo: 0.02 + 0.008 * Math.sin(s * 58) * e3(0.5, 0.8, s) } }, hana: { look: [-0.35, lerp(0.5, 0.95, out3(0.12, 0.28, s))], pitch: 6 * h } }); },
  3: (s, x) => { const yaw = lerp(lerp(-50, -24, out3(0.1, 0.24, s)), 0, out3(0.5, 0.66, s)), w = (x.word("L03", 3) ?? 5.93) - x.t0, ro = (q) => 15 * out3(w, w + 0.12, q) + 35 * e3(w + 0.2, w + 0.62, q) - 2.5 * kick(q, w + 0.62, 1, 3, 9); return faceT(s, { yaw, roll: ro, look: [lerp(-0.8, 0, out3(0.36, 0.44, s)), 0.2], tap: PL(3), fl1: s > 0.95, fl2: s > 1.42, z: 1 + 0.07 * e3(-0.5, 3, s) }); },
  4: (s, x) => { const L = x.LINE.L04, tk = L.abs[0][1] - x.t0, he = L.abs[1][1] - x.t0, sl = e3(0.15, 0.65, s), p = e3(tk - 0.27, tk + 0.25, s), bt = e3(he - 0.05, he + 0.1, s), hn = e3(he + 0.12, he + 0.26, s); return faceM(s + 4.57, { point: 0.94 * p, tremble: 0, breath: 0.3, sh: 0.35 * (1 - p), mika: { yaw: lerp(9, 14, p), pitch: lerp(10, 2, e3(0.45, 0.95, s)), look: [lerp(0.05, 1, sl), lerp(1, 0.1, sl)], expr: bt > 0 ? { from: "idea", to: "blurt", u: bt } : { from: "terror", to: "idea", u: e3(0.1, 0.45, s) }, talk: x.talk("L04", x.t0 + s) }, hana: { look: [lerp(-0.35, -0.75, hn), lerp(0.95, 0.35, hn)], pitch: 6 * (1 - hn), expr: { from: "scared", to: "puzzled", u: e3(he + 0.2, he + 0.45, s) } } }); },
  5: (s, x) => { const L = x.LINE.L05, a = L.at - x.t0, z = L.voEnd - x.t0, e = out3(0.02, 0.12, s), h = e3(0.1, 0.42, s); return faceH(s + 6.4, { point: 1 - 0.55 * e3(0.75, 1.27, s), mika: { look: [lerp(0.7, 0.1, e3(0.2, 0.5, s)), 0.75] }, hana: { yaw: lerp(-14, -28, h), roll: -5 * e3(0.25, 0.6, s), look: [lerp(-0.4, -0.75, e), 0.12], blink: Math.sin(Math.PI * clamp((s - 0.13) / 0.16)), talk: x.talk("L05", x.t0 + s), expr: s < z - 0.05 ? { from: "smile", to: "puzzled", u: 0.35 + 0.35 * e3(a, a + 0.3, s) } : { from: { name: "puzzled", ms: 0.35 }, to: "hurt", u: e3(z - 0.05, z + 0.35, s) } } }); },
  6: (s, x) => { const L = x.LINE.L06, a = L.at - x.t0, z = L.voEnd - x.t0, go = 0.5 * out3(a, a + 0.16, s) + 0.5 * out3(a + 0.24, a + 0.38, s), cl = clamp((s - (z - 0.1)) / 0.14), op = s < a + 0.3 ? clamp((s - 0.08) / 0.5) : 1 - cl; return ankleClose(s, { z: 1 + 0.03 * e3(-0.4, 2.6, s), open: op, go, pull: 14 * out3(z + 0.06, z + 0.14, s) - 6 * e3(z + 0.4, z + 0.7, s), twitch: kick(s, 0.62, 0.5, 6, 8), talk: x.talk("L06", x.t0 + s) }); },
  7: (s) => {
    const q = V.STEPS.heads.hana, call = 0.75 * Math.max(0, Math.sin((s - 0.5) * 9)) * (s > 0.5 ? 1 : 0);
    if (s < 0.4) { const d = e3(0.02, 0.2, s), r = e3(0.18, 0.42, s); return steps(s + 8, { behind: true, z: 2.3, pc: [650, 700], d: [-60, 160], pull: 0, two: s < 0.13, arms: { near: { wrist: [q.x - 0.5 * q.k, q.y + 1.5 * q.k], pose: "holdEdge", side: -1, bend: 1, ang: 200, elbow: [q.x - 0.5 * q.k, q.y + 1.72 * q.k] } }, mika: { x: 602 - 30 * d - 120 * r, y: 634 + 128 * d - 40 * r, k: q.k, phase: 0.2 + r, roll: -16 * d, lean: -6, head: { pitch: 18 * d, look: [-0.6, 0.6] } }, hana: { look: [-0.7, 0.3], expr: "scared" } }); }
    const u = clamp((s - 0.4) / 1.3), e = u ** 1.25, P = (w) => { const p = clamp(w) ** 1.25; return { x: lerp(545, 40, p) - 140 * Math.max(0, p - 0.72) / 0.28, y: lerp(690, 1180, p) + 260 * Math.max(0, p - 0.7) / 0.3, k: lerp(215, 540, p) }; }, m = P(u), z = 1 + 0.62 * e3(1.35, 2.2, s);
    return steps(s + 8, { z, pc: [700, 760], d: [-150 * (z - 1), 120 * (z - 1)], pull: Math.sin((s - 0.4) * 11) * (0.9 - 0.3 * u), call, hana: { expr: { from: "scared", to: "hurt", u: e3(1.2, 1.7, s) }, look: [-0.7, lerp(0.35, 0.6, u)] }, mika: u < 1 ? { ...m, phase: (s - 0.4) / 0.19, puff: 1, head: { expr: "terror", look: [-0.5, 0.35] }, past: (w) => { const p = P((w - 8.4) / 1.3); return { x: p.x, y: p.y }; } } : null });
  },
  8: (s) => trainShot(s, { shake: s > 0.15 && s < 2.75 ? 3 : 0 }),
  9: (s) => empty(s, { rock: s < 0.18 ? -9 * (1 - (s / 0.18) ** 2) : kick(s, 0.18, 2.6, 2.6, 4), z: 1 + 0.07 * e3(-0.2, 2.2, s) }),
  10: (s, x) => {
    const at = 0.5, m = V.OUT.heads.mika, L = x.LINE.L09, a = L.at - x.t0, hu = out3(1.86, 2.18, s), run = clamp(s / at), rx = lerp(-190, m.x, 1 - (1 - run) ** 1.6) + 78 * hu - 9 * kick(s, at, 1, 3, 7), bob = -26 * Math.abs(Math.sin(run * Math.PI * 2.4)) * (1 - e3(0.42, 0.52, s)), hm = e3(0.5, 0.72, s) * (1 - e3(a - 0.12, a + 0.08, s)), k = m.k, y = m.y + bob;
    const mouth = [rx + 0.34 * k, y + 0.5 * k], hang = [rx + 0.34 * k, y + 1.55 * k], H = [V.OUT.heads.hana.x + 116, V.OUT.heads.hana.y + 330], pt = (dx, dy) => { const c = [lerp(hang[0], mouth[0], hm) + dx, lerp(hang[1], mouth[1], hm) + dy]; return [lerp(c[0], H[0], hu), lerp(c[1], H[1], hu)]; }, ha = e3(2.06, 2.42, s);
    return outWin(s, { puff: s < 1.9, z: 1 + 0.04 * e3(0, 2.9, s), mikaAt: { x: rx, y, lean: 4 * hu, near: hu < 1 ? { grip: pt(0, 0), pose: "flat", top: true, bend: 1, ang: lerp(-40, -16, hu) } : { grip: H, pose: "flat", top: true, bend: 1, ang: -16 }, far: { grip: (() => { const p = pt(26, 14), q = pt(-0.04 * k, -0.24 * k); return [lerp(p[0], q[0], hu), lerp(p[1], q[1], hu)]; })(), pose: "flat", bend: lerp(1, -1, hu) > 0 ? 1 : -1, ang: lerp(-50, 10, hu) } }, mika: { yaw: lerp(70, 60, e3(0.4, 0.7, s)), expr: s < a - 0.05 ? { from: "wonder", to: "joycry", u: e3(0.7, a - 0.05, s) } : "joycry", tear: e3(1.1, 2.4, s), talk: x.talk("L09", x.t0 + s), look: [0.5, -0.05], roll: -3 * hu }, hanaAt: { x: 705 - 36 * hu, lean: -5 * hu, near: ha > 0 ? { el: [lerp(-0.58, -0.72, ha), lerp(-0.02, 0.12, ha)], wr: [lerp(-0.02, -1.02, ha), lerp(-0.08, 0.02, ha) - 0.24 * Math.sin(Math.PI * ha)], ang: lerp(2, -190, ha), hand: "flat" } : undefined }, hana: { yaw: lerp(-28, -44, hu), roll: -4 * e3(0.6, 1, s) - 5 * hu, expr: { from: "smile", to: "kindSmile", u: e3(0.5, 0.9, s) }, look: [lerp(-0.75, -0.4, e3(0.1, 0.5, s)), 0.05] } });
  },
  11: (s) => cut(s, { d: [0, -90 * e3(0.35, 2.2, s)], sway: (q) => -3 + 4 * Math.sin(q * 3.3 - 0.5), mikaBody: { kick: e3(0.55, 0.85, s) - e3(1.7, 2.0, s) }, my: -5 * Math.abs(Math.sin(s * 9)) * e3(0.2, 0.6, s), mika: { expr: "laugh" } }),
  12: (s) => {
    const K = KN(12), hk = knocks(s, K.slice(0, 4)), mk = knocks(s, K.slice(4)), cr = clamp((s - 0.6) / 1.35), own = e3(1.0, 1.15, s) - e3(1.8, 2.0, s), nod = 5 * hk;
    return cut(s + 2.23, { z: 1.25, pc: [560, 890], d: [0, -60], mx: -52, sway: (q) => -3 + 3 * Math.sin(q * 3.3 - 0.5), hx: 602,
      hanaNear: { el: [0.12, -0.03 - 0.2 * hk], wr: [0.36, -0.42 - 0.17 * hk], hand: "fist", ang: -58 - 8 * hk }, mikaBody: { toes: 1, near: { grip: [486, 874 - 44 * mk], pose: "knock", side: 1, bend: 1, ang: -14 - 22 * mk } },
      mika: { yaw: 66, expr: { from: "laugh", to: "hopeful", u: e3(0.3, 0.55, s) - 0.9 * e3(1.75, 2.0, s) }, look: [lerp(0.75, 0.6, own), lerp(0.75, 0.15, e3(0.8, 1.0, s) - own)] }, mikaRoll: 3 * mk, hana: { yaw: -62, look: [-0.6, lerp(0.8, 0.15, e3(0.85, 1.0, s) - own)], expr: "kindSmile" }, creep: "", over: creep(cr, s) });
  },
  13: (s, x) => { const L = x.LINE.L10, an = x.word("L10", 3) - x.t0, a = L.at - x.t0, n = x.LINE.L11.at - x.t0, z = x.LINE.L11.voEnd - x.t0, sh = e3(0.02, 0.32, s), go = e3(an + 0.02, an + 0.22, s), re = e3(n + 0.45, n + 0.7, s); return hug(s + 5, { z: 1 + 0.045 * e3(0, 2.9, s), dim: 0.12 + 0.3 * go, puff: 0, mika: { expr: re > 0 ? { from: "uneasy", to: "relief", u: re } : { from: "laugh", to: s < a + 0.3 ? "shame" : "uneasy", u: sh }, look: [lerp(0.2, 0.75, e3(a - 0.1, a + 0.1, s)), 0.35 - 0.2 * e3(a, a + 0.4, s)], pitch: 5 * sh - 2 * re, talk: x.talk("L10", x.t0 + s), blink: Math.sin(Math.PI * clamp((s - 1.62) / 0.16)) }, hana: { expr: s < n - 0.05 ? { from: "kindSmile", to: "smileGone", u: go } : { from: "smileGone", to: { name: "smileGone", ms: 0.5, mw: 1 }, u: e3(n - 0.05, n + 0.2, s) - 0.6 * e3(z, z + 0.25, s) }, look: [lerp(-0.35, 0.05, go), lerp(0.05, 0, go)], talk: x.talk("L11", x.t0 + s) } }); },
  14: (s, x) => {
    const L = x.LINE.L12, M3 = x.LINE.L13, ag = x.word("L12", 4) - x.t0, go = M3.at - x.t0, ca = x.word("L13", 3) - x.t0, z = M3.voEnd - x.t0, bk = e3(z - 0.22, z + 0.25, s), un = e3(ag - 0.05, ag + 0.2, s), bell = e3(go + 0.6, go + 0.72, s) - e3(ca + 0.1, ca + 0.3, s), tug = Math.sin(s * 7.5) * (s < ag ? 1 : 0.25), rf = e3(ca, ca + 0.22, s), rn = e3(ca + 0.3, ca + 0.5, s), mx = 330 - 66 * bk;
    const col = [mx + 0.12 * 340, 850 + 0.74 * 340], A = (p, side) => [(p[0] - 668) / 340, (p[1] - 1142) / 340], nw = A([col[0] + 6, col[1] + 26 + 7 * tug]), fw = A([col[0] + 74, col[1] + 2 - 7 * tug]);
    return outWin(s + 8, { z: 1.35 + 0.15 * e3(0, 3.9, s), pc: [500, 880], d: [44, -20], dim: 0.12, handsUnder: false, puff: true, mikaAt: { pose: "hugSide", x: mx, lean: -4 * un - 3 * bk, near: { wrist: [mx - 58, 850 + 2.24 * 340], pose: "rest", bend: 1 }, far: { hide: true } }, mika: { yaw: lerp(62, 52, bell), expr: { from: "listen", to: "uneasy", u: un }, look: [lerp(0.75, -0.6, bell), lerp(-0.02, -0.6, bell)], pitch: -4 * un, blink: blinkAt(s + 0.4, 3) }, hanaAt: { x: 668, lean: -7, near: { el: [-0.4, -0.06], wr: [lerp(nw[0], -0.84, rn), lerp(nw[1], -0.12, rn)], ang: lerp(200, 180, rn), hand: "flat" }, far: { el: [lerp(0.1, 0.5, rf), lerp(-0.16, -0.03, rf)], wr: [lerp(fw[0], 0.0, rf), lerp(fw[1], -0.09, rf)], ang: 186, hand: "flat" } }, hana: { yaw: lerp(-40, -34, e3(go, go + 0.4, s)), pitch: 4 * (1 - un), roll: -10 * e3(go, go + 0.45, s), expr: s < go - 0.05 ? { from: "kindSmile", to: "advise", u: e3(0.1, 0.4, s) } : { from: "advise", to: "kindSmile", u: e3(go - 0.05, go + 0.3, s) }, look: [-0.65, lerp(0.35, 0.05, un)], talk: Math.max(x.talk("L12", x.t0 + s), x.talk("L13", x.t0 + s)) } });
  },
  15: (s) => { const X = s < 0.9 ? lerp(-220, 330, ease(s / 0.9) * 0.4 + 0.6 * s / 0.9) : s < 1.5 ? lerp(330, 640, (s - 0.9) / 0.6) : lerp(640, 1160, (s - 1.5) / 0.6); return run(s, { scarfX: X, z: 1.02, d: [-24 * e3(0, 2.1, s), 0], mika: { look: [0.8, 0], expr: "uneasy" } }); },
};
// the corner of the hanging sheet lifts by itself, comes up over the sill and goes for Mika's sleeve (12): one flat plane out of the strip's near edge, a hard crease on the edge of the sill, a square corner with its eyelet
function creep(u, s) {
  if (u <= 0) return ""; const e = ease(u) * 0.4 + u * 0.6, y = V.CUT.wall.sill - 14, w = 5 * Math.sin(s * 24) * (1 - u), q = clamp(e / 0.42), v = clamp((e - 0.42) / 0.58), S1 = [704, 930], S2 = [702, 1056], K1 = [650, y - 26 * v], K2 = [632, y + 26], tip = v > 0 ? [lerp(634, 534, v), y - 64 * Math.sin(Math.PI * (0.22 + 0.62 * v)) + w] : [lerp(694, 634, q), lerp(1010, y - 30, q) + w], P = (a, c = "Z") => "M" + a.map((p) => p.map(f1).join(" ")).join("L") + c, l = (a, b, m) => [lerp(a[0], b[0], m), lerp(a[1], b[1], m)];
  const lo = v > 0 ? [lerp(632, 574, v), y + 8] : null, F = v > 0 ? [S1, K1, tip, lo, K2, S2] : [S1, tip, S2], cA = v > 0 ? K1 : S1, cB = v > 0 ? lo : S2, m = v > 0 ? 0.36 : 0.2, cr = [l(tip, cA, m), tip, l(tip, cB, v > 0 ? 0.5 : 0.16)];
  let d = `<path d="${P(F)}" fill="${M.sheet}"/>` + (v > 0 ? `<path d="${P([S1, K1, K2, S2])}" fill="${mix(M.sheet, M.sheetD, 0.55)}"/><path d="${P([K1, K2], "")}" stroke="${M.sheetL}" stroke-width="4" fill="none"/>` : "");
  d += `<path d="${P([l(S1, v > 0 ? K1 : tip, 0.05), l(S2, v > 0 ? K2 : tip, 0.5)], "")}M${l(S1, S2, 0.45).map(f1).join(" ")}L${(v > 0 ? l(K1, K2, 0.5) : l(tip, S1, 0.2)).map(f1).join(" ")}" stroke="${M.sheetL}" stroke-width="2.6" fill="none" opacity=".8"/><path d="${P(F, "")}" fill="none" stroke="${E.ink}" stroke-width="6.5" stroke-linejoin="round" stroke-linecap="round"/><path d="${P(cr)}" fill="${mix(M.sheet, M.sheetL, 0.62)}" stroke="${E.ink}" stroke-width="3.5" stroke-linejoin="round"/>`;
  return g("translate(534 866) scale(1.05 1.46) translate(-534 -866)", d + (e > 0.2 ? TH.eyelet(...l(tip, l(cA, cB, 0.5), 0.3), 7.5, 0.7) : ""));
}
export function draw(shot, t, x) { const f = SHOTS[shot]; if (!f) return `<rect width="1080" height="1920" fill="${M.sky}"/>`; return f(t - x.t0, x); }

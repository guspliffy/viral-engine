// One drop, one coin (the Toyol): THE SCENES, part B: mother and son, days and the quiet end: 4, 7a, 7b, 10, 12, 16, 25a, 25b, 26, 27, 30, 31, 32a, 32b, 33 (SB, 23 Dec 2026).
// ============================== USAGE ==============================
//   import * as B from "./legend-toy-scene-b.mjs";     B.draw(shot, t, x) -> the frame body (x = the kit of CLIP/board.mjs; the board has done TY.resetIds + TY.mood and adds grade, vignette, grain, captions)
//   FRAMINGS (st = plain numbers, everything has a default; the whole frame body, camera included):
//     mamaFace(st) 4    morn(st) 7a    footIn(st) 7b    table(st) 10, 26, 32a, 33    hands(st) 12    jarw(st) 16    jetty(st) 25a    deep(st) 25b    crack(st) 27    edge(st) 30    cloth(st) 31    bowls(st) 32b
//   shared by all: t, cam: { z, at [x, y], d [dx, dy], rot }
//   table(st): adi / mom = numbers or FUNCTIONS of the board time (then his hair trails him); { ...adiSit / mamaSit options } | null; bowls: [{ who, x, y, w, ...PR.bowl options }]; things(P) svg between bowls and hands
//   adiSit(F, t) Adi behind the low table, waist up, a soft puppet like mamaSit. F = options or a function of the time: { x, y (head centre), k, yaw, pitch, roll, expr, look, talk, blink, lean (deg), armL, armR (SCREEN sides): "rest" | "lap" |
//          { to: [x, y] (the grip lands here), pose, aim, el: [hh from the middle, hh under the head's centre] } | { from, to, u }, rim, bag }  -> { back, front, hands, at }
//   Pure functions of the numbers: no state but the once-built people, no random, no clock.
// ===================================================================
import * as TY from "./legend-toy-look.mjs";
import * as TP from "./legend-toy-plan.mjs";
import * as TH from "./legend-toy-house.mjs";
import * as PR from "./legend-toy-props.mjs";
import * as JT from "./legend-toy-jetty.mjs";
import * as TK from "./folklore/cast/toyol-kit.mjs";
import { toyolFace } from "./folklore/cast/toyol.mjs";
import { foot, spot, SPOTS } from "./folklore/cast/ty-feet.mjs";
import { mamaHead, mamaSkin, blinkAt as momBlink } from "./folklore/cast/ty-mama-head.mjs";
import { mamaLying, mamaSit, MAMA_MOVES, blouse as momBlouse, batik, collar as momCollar, cloth as momCloth, arm as momArm } from "./folklore/cast/ty-mama.mjs";
import { adi, adiAt, adiHead, limb, bag, checks, ADI_MOVES, blinkAt as adiBlink } from "./folklore/cast/ty-adi.mjs";
import { path, sample, tubePts, LW, fillP, inkP, stroke, brush, clipped, rimIn } from "./folklore/cast/ty-adi-head.mjs";
import * as LZ from "./legend-lz-look.mjs";
import * as LZH from "./folklore/cast/lz-hands.mjs";
import { logArm } from "./limbs.mjs";
import { makeMama, makeAdi } from "./folklore/base/people/toyol.mjs";
import { scene, camera, reach, within, surf, solved } from "./folklore/base/figure.mjs";
import { standing } from "./folklore/base/stand.mjs";
import { blendReach } from "./folklore/base/moves.mjs";
import { kneelTall } from "./folklore/base/moves-pair.mjs";
import { add, sub, mul, unit, mv as rotV, Ry } from "./kit/skeleton.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = TY, V = TP.VIEWS, D = Math.PI / 180, TAU = Math.PI * 2;

// ---------------------------------------------------------------- time tools (seconds)
export const fr = 1 / 30;
export const eio = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const mv = (t, at, dur) => eio((t - at) / dur);
export const lin = (t, at, dur) => clamp((t - at) / dur);
export const back = (t, at, dur, over = 0.08) => { const u = clamp((t - at) / dur), v = eio(u / 0.7); return u <= 0 ? 0 : u >= 1 ? 1 : u < 0.7 ? v * (1 + over) : 1 + over * (1 - eio((u - 0.7) / 0.3)); };
export const keys = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i], u = eio((t - a) / (b - a)); return Array.isArray(va) ? va.map((v, j) => lerp(v, vb[j], u)) : lerp(va, vb, u); } return K.at(-1)[1]; };
const bump = (t, at, dur) => Math.sin(Math.PI * clamp((t - at) / dur));
const R1 = (v) => Math.round(v * 10) / 10;
const cam = (st, svg) => { const c = st.cam ?? {}; return `<g transform="${TP.cam(c.z ?? 1, c.at ?? [540, 960], c.d ?? [0, 0], c.rot ?? 0)}">${svg}</g>`; };
const fn = (o) => (typeof o === "function" ? o : () => o ?? {});
let MOM, KID; const mom = (state) => { MOM ??= makeMama(); MOM.state = state; return MOM; }, kid = (b = true) => { KID ??= makeAdi(); KID.bag = b; return KID; }, MVS = {};
const move = (id, f) => (MVS[id] ??= f());

// ---------------------------------------------------------------- Adi behind the table (soft puppet)
const TRK = [[-.1, .3, 1], [-.105, .52], [-.17, .63], [-.34, .7], [-.425, .8], [-.42, .98], [-.34, 1.2], [-.33, 2.0, 1], [.33, 2.0, 1], [.34, 1.2], [.42, .98], [.425, .8], [.34, .7], [.17, .63], [.105, .52], [.1, .3, 1]];
const VST = [[-.285, .672, 1], [-.19, .648, 1], [-.175, .8], [-.1, .93], [0, .965], [.1, .93], [.175, .8], [.19, .648, 1], [.285, .672, 1], [.255, .84], [.285, 1.0], [.355, 1.1, 1], [.345, 1.5], [.362, 1.9], [.365, 2.1, 1], [-.365, 2.1, 1], [-.362, 1.9], [-.345, 1.5], [-.355, 1.1, 1], [-.285, 1.0], [-.255, .84]];
export function adiSit(F, t = 0) {
  const f = fn(F), o = f(t), h = V.TABLE.heads.adi, x = o.x ?? h.x, y = o.y ?? h.y, k = o.k ?? h.k, lw = LW(k), br = (o.breath ?? 1) * .014 * Math.sin(t / 3.2 * TAU + 2), ln = Math.sin((o.lean ?? 0) * D), yaw = o.yaw ?? h.yaw;
  const T = (p) => [x + (p[0] - ln * (p[1] - 0)) * k, y + (p[1] - br * clamp((p[1] - .5) * 3) * clamp(2 - p[1])) * k, ...(p[2] ? [1] : [])], P = (L) => L.map(T);
  const past = (q) => { const p = f(q); return { x: p.x ?? h.x, y: p.y ?? h.y, yaw: p.yaw ?? h.yaw, roll: p.roll ?? 0 }; };
  const H = adiHead({ blink: adiBlink(t, 8), ...o, x, y: y - br * .3 * k, k, yaw, t, past });
  const td = path(P(TRK)), vd = path(P(VST)), sk = mix(M.skinS, E.ink, .4), tn = clamp(yaw / 40, -1, 1) * .06;
  let s = fillP(td, M.skin) + clipped(td, fillP(path(P([[-.14, .3], [.14, .3], [.13, .56], [.04, .66], [-.07, .62]])), M.skinS, .6) + fillP(path(P([[-.5, .8], [-.36, .84], [-.3, 1.1], [-.5, 1.2]])), M.skinS, .6) + rimIn(P(TRK), o.rim)) + inkP(td, lw);
  s += stroke(P([[-.04, .69], [-.13, .672], [-.22, .7]]), lw * .8, sk) + stroke(P([[.04, .69], [.13, .672], [.22, .7]]), lw * .8, sk) + stroke(P([[-.03, .72], [0, .745], [.03, .72]]), lw * .5, sk);
  s += fillP(vd, M.vest) + clipped(vd, fillP(path(P([[.2, .7], [.26, .7], [.24, .9], [.3, 1.12], [.29, 1.5], [.2, 1.4], [.22, 1.1]])), M.vestL, .8) + fillP(path(P([[-.4, .6], [-.25, .7], [-.21, .95], [-.25, 1.3], [-.2, 1.7], [-.24, 2.3], [-.5, 2.3]])), M.vestD, .6)
    + [[[-.3, 1.16], [-.17, 1.24], [-.07, 1.25]], [[.32, 1.18], [.21, 1.28], [.13, 1.3]], [[-.215, .74], [-.19, .88], [-.12, .985], [0, 1.01], [.12, .985], [.19, .88], [.215, .74]]].map((q) => stroke(P(q), lw * .7, mix(M.vestD, E.ink, .6))).join("") + rimIn(P(VST), o.rim)) + inkP(vd, lw);
  const cd = (L) => { const C = sample(P(L), 5), w = Math.max(3, .022 * k); return brush(C, C.map(() => w + lw * .8)) + brush(C, C.map(() => w), M.cord); }, kn = [tn * .5, 1.02];
  if (o.bag !== null) { const b = T(kn), B = bag({ x: b[0], y: b[1], k: k * .86, ang: 3 * Math.sin(t * 1.7) - (o.lean ?? 0), fill: o.bag ?? 1, rim: o.rim }); s += cd([[-.098, .5], [-.137, .62], [-.09, .82], kn]) + cd([[.098, .5], [.137, .62], [.09, .82], kn]) + B.svg; }
  let under = "", over = ""; const at = {};
  for (const [key, g] of [["armL", -1], ["armR", 1]]) {
    const nm = { rest: { to: T([g * .2, 1.56]), pose: "rest", aim: g < 0 ? 6 : 174, el: [g * .7, 1.42] }, lap: { to: T([g * .3, 2.0]), pose: "relax", aim: 90, el: [g * .56, 1.5] } }, nd = (q) => (q == null || typeof q === "string" ? nm[q ?? "rest"] : { pose: "relax", aim: g < 0 ? 30 : 150, el: nm.rest.el, ...q });
    let q = o[key], u = 0, a, b; if (q && typeof q === "object" && q.from !== undefined) { u = clamp(q.u ?? 0); a = nd(q.from); b = nd(q.to); } else a = nd(q);
    const m = b ? { to: [lerp(a.to[0], b.to[0], u) + g * .12 * k * Math.sin(Math.PI * u), lerp(a.to[1], b.to[1], u)], aim: a.aim + (((b.aim - a.aim) % 360 + 540) % 360 - 180) * u, el: a.el.map((v, i) => lerp(v, b.el[i], u)) } : a;
    const A = limb({ from: T([g * .385, .83]), to: m.to, elbow: T(m.el), k, pose: a.pose, poseTo: b?.pose, u, aim: m.aim, side: g < 0 ? 1 : -1, owner: g < 0 ? "adi.R" : "adi.L", holds: (u > .9 ? b : a)?.holds, edge: true });
    if (q === "lap") under += A.svg; else over += A.svg; at[g < 0 ? "handL" : "handR"] = A.at.grip;
  }
  return { back: H.back, front: s + under + H.front, hands: over, at: { ...H.at, ...at } };
}

// ---------------------------------------------------------------- 4 MAMA
export function mamaFace(st = {}) {
  const t = st.t ?? 0, H = TH.room("MAMA", t, { lamp: 1, ...st.house }), r = mamaLying("face", { t, rim: { side: -1, a: .7, col: E.moonRim }, blink: momBlink(t, 6), ...st.mom });
  return cam(st, H.out + H.back + H.mid + r.svg + H.front + H.light);
}
// ---------------------------------------------------------------- 7a MORN: she lifts him into the sun
export function morn(st = {}) {
  const t = st.t ?? 0, H = TH.room("MORN", t, { ...st.house }), rim = { side: 1, col: E.sunRim, a: .9 };
  const m = move("lift", () => ADI_MOVES.lift({ a: mom(0), b: kid(), face: { expr: "laugh" }, faceB: { expr: "laugh" } })); mom(0); kid();
  const f = m.at({ t, up: 1, turn: 0, ...st.q }); for (const p of f.people) p.rim = rim;
  const tb = V.MORN.bowl, b = PR.bowl("mom", tb.x, tb.y, tb.w, { coins: 1, shine: st.shine ?? 0, t }), T = PR.table({ x0: -160, x1: 560, y: tb.y + 20 });
  return cam(st, H.out + H.back + H.mid + scene(f.people, f.solids, camera({ ...m.cam, t })).svg + T.svg + b.svg + H.front + H.light + sparkles(t, st.dust ?? 1));
}
// dust that glitters in the sun lines: hand-cut specks, each has its own slow way
function sparkles(t, a = 1, n = 34) {
  let s = ""; for (let i = 0; i < n; i++) { const h = (j) => hash(i * 7.3 + j), x = 80 + 940 * h(1) + 26 * Math.sin(t * (.5 + h(2)) + i), y = 380 + 1240 * h(3) - 34 * t * (.4 + h(4)) % 60, r = 3 + 6 * h(5), g = Math.max(0, Math.sin(t * (2 + 3 * h(6)) + i * 2.1)) ** 2; if (g < .08) continue; s += `<path d="M${R1(x - r)} ${R1(y)}L${R1(x)} ${R1(y - r * 1.5)}L${R1(x + r)} ${R1(y)}L${R1(x)} ${R1(y + r * 1.5)}Z" opacity="${R1(g * a * 9) / 10}"/>`; }
  return `<g fill="${E.sunRim}">${s}</g>`;
}
// ---------------------------------------------------------------- 7b FOOT, morning
export function footIn(st = {}) {
  const t = st.t ?? 0, H = TH.room("FOOT", t, { ...st.house }), f = foot("front", { ...SPOTS.front, t, dots: 1, state: 0, rim: { side: 1, col: E.sunRim, a: .9 }, ...st.foot }), bw = V.FOOT.bowl, b = PR.bowl("mom", bw.x, bw.y, bw.w, { t }), c = PR.coinDrop({ from: [bw.x + 30, bw.y - 420], bowl: b, slot: 0, t, t0: st.coin0 ?? 0, dur: .3, settle: st.settle ?? 1, shine: .6 }), cv = PR.cover("FOOT", "mom", { ...st.cover });
  return cam(st, H.out + H.back + H.mid + cv.back + cv.front + PR.contact(620, 1262, 330, 34, .5) + f.svg + b.back + c.svg + b.front + (c.over ?? "") + H.front + H.light + sparkles(t, .8, 18));
}
// ---------------------------------------------------------------- TABLE 10, 26, 32a, 33
export function table(st = {}) {
  const t = st.t ?? 0, H = TH.room("TABLE", t, { ...st.house }), z = TY.moodNow()[0], rim = { side: 1, col: z === "rain" ? E.moonRim : E.sunRim, a: z === "rain" ? .5 : .85 }, tb = V.TABLE.table;
  const A = st.adi === null ? null : adiSit((q) => ({ rim: { ...rim }, ...fn(st.adi)(q) }), t), B = st.mom === null ? null : mamaSit({ t, blink: momBlink(t, 4), rim: { ...rim, side: -1 }, ...fn(st.mom)(t) }), T = PR.table({ x0: tb.x0, x1: tb.x1, y: tb.y });
  let s = H.out + H.back + H.mid; for (const p of [B, A]) if (p) s += p.back + p.front;
  s += T.svg; for (const { who, x, y, w, ...o } of st.bowls ?? []) s += PR.bowl(who, x, y ?? 1330, w ?? 230, { t, ...o }).svg;
  s += (st.things?.({ A, B }) ?? ""); for (const p of [B, A]) if (p) s += p.hands;
  return cam(st, s + H.front + H.light);
}
// ---------------------------------------------------------------- 12 HANDS
export function hands(st = {}) {
  const t = st.t ?? 0, H = TH.room("HANDS", t, { ...st.house }), m = move("warm", () => ADI_MOVES.warmHands({ a: mom(2), b: kid() })); mom(2); kid();
  const f = m.at({ t, rub: 1, ...st.q }), [a, b] = f.people; a.face = { ...a.face, expr: "weak", ...st.mom }; b.face = { ...b.face, expr: "worried", ...st.adi }; a.rim = { side: 1, col: E.moonRim, a: .8 }; b.rim = { side: -1, col: E.moonRim, a: .8 };
  const c = H.at("crack"); return cam(st, H.out + H.back + crackHole(c.x + 4, c.y + (st.eyeDy ?? 0), st.eyes ?? 0, st.glint ?? 0, t) + H.mid + scene(f.people, f.solids, camera({ ...m.cam, t })).svg + H.front + H.light);
}
// the crack itself, wide and torn: broken board edges, behind them deep dark, the rim of the open jar just to be seen, and over it what listens: the red point and the silver glint SIDE BY SIDE, needles below.
// a 0..1 = its lids open (nothing is to be seen before), g 0..1 (a bit over 1) = the glint; the head behind the boards leans by `tilt` deg
const CRL = [[4, -238], [-3, -186], [-9, -134], [-19, -164, 1], [-27, -98], [-33, -50], [-45, -92, 1], [-54, -14], [-56, 38], [-52, 86], [-47, 132, 1], [-37, 98], [-29, 150], [-24, 190, 1], [-13, 160], [-5, 206], [2, 234]], CRR = [[9, -234], [13, -196], [20, -214, 1], [27, -146], [32, -100], [47, -136, 1], [53, -56], [59, 8], [56, 62], [50, 118, 1], [41, 84], [35, 136], [30, 180, 1], [20, 148], [13, 198], [6, 230]];
function crackHole(x, y, a, g, t, tilt = -7) {
  const T = (L, f = 1, d = 0) => L.map(([u, v, c]) => [x + u * f + d, y + v, ...(c ? [c] : [])]), hole = path([...T(CRL), ...T(CRR).reverse()]), o = (r, s, q = .96) => path(PR.oval(0, 0, r, r * q, s, .05, 9)), stub = (r, q) => `M${-r} 0L${-r * q} ${-r * q}L0 ${-r * 1.25}L${r * q} ${-r * q}L${r} 0L${r * q} ${r * q}L0 ${r * 1.25}L${-r * q} ${r * q}Z`, sm2 = (v) => Math.round(v * 100) / 100, OA = (v) => (v < .995 ? ` opacity="${sm2(v)}"` : "");
  // the torn wood: a pale broken face on both edges, splinters, the board's own dark round it
  let s = fillP(path([...T(CRL, 1.32, -7), ...T(CRR, 1.3, 9).reverse()]), M.wallD, .9) + fillP(path([...T(CRL, 1.16, -7), ...T(CRL).reverse()]), mix(M.wallL, M.moonL ?? M.wallL, .25)) + fillP(path([...T(CRR, 1.12, 6), ...T(CRR).reverse()]), M.wallL, .75);
  s += [[-68, -70, 22], [-74, 60, 30], [-48, 150, 18], [70, -90, -20], [76, 40, -24], [52, 128, -18]].map(([u, v, l]) => stroke([[x + u, y + v], [x + u + l * .5, y + v + 4], [x + u + l, y + v - 3]], 5, M.wallD)).join("");
  const deep = mix(M.night, E.black, .8), brown = mix(M.jar ?? M.wood, E.black, .72);
  let i = fillP(path([[x - 90, y - 240, 1], [x + 90, y - 240, 1], [x + 90, y + 240, 1], [x - 90, y + 240, 1]]), E.black) + fillP(path([[x - 16, y - 200], [x + 34, y - 160], [x + 46, y - 60], [x + 10, y - 20], [x - 30, y - 80]]), deep, .7);
  // the open mouth of the jar: its far lip, black inside, the near lip a little lighter, the belly below
  i += fillP(path([[x - 100, y + 100], [x - 60, y + 86], [x + 60, y + 86], [x + 100, y + 100], [x + 100, y + 250, 1], [x - 100, y + 250, 1]]), mix(brown, E.black, .35)) + stroke([[x - 100, y + 98], [x - 50, y + 82], [x, y + 78], [x + 50, y + 82], [x + 100, y + 98]], 7, mix(brown, E.moonRim, .16)) + fillP(path([[x - 96, y + 104], [x - 40, y + 90], [x + 40, y + 90], [x + 96, y + 104], [x + 44, y + 120], [x - 44, y + 120]]), E.black) + stroke([[x - 100, y + 104], [x - 50, y + 122], [x, y + 127], [x + 50, y + 122], [x + 100, y + 104]], 10, mix(brown, E.moonRim, .3)) + stroke([[x - 40, y + 146], [x - 34, y + 176], [x - 22, y + 204]], 7, mix(brown, E.moonRim, .18));
  if (a > .01) {
    const lid = sm2(eio(a)), lid2 = sm2(eio(a * 1.3 - .3)), up = eio(a * 1.6 - .6);
    let h = `<g${OA(up)}>` + fillP(path([[-60, -30], [-34, -62], [4, -56], [38, -64], [62, -30], [58, 20], [34, 56], [2, 66], [-32, 56], [-58, 20]]), mix(M.night, E.black, .72)) + fillP(path([[-58, -40], [-40, -28], [-8, -14], [6, -16], [40, -30], [60, -42], [40, -8], [10, 14], [-6, 14], [-40, -6]]), E.black, .8);
    for (const [u, l, b] of [[-37, 20, -3], [-26, 44, 3], [-13, 27, -3], [-3, 33, 2], [9, 22, 2], [18, 52, -4], [31, 26, 3], [40, 18, -2]]) h += fillP(path([[u - 4, 37, 1], [u + 4, 36, 1], [u + 2 + b, 38 + l * .55], [u + b, 38 + l, 1], [u - 2.5 + b, 38 + l * .55]]), mix(M.silverD, E.black, .55));
    h += "</g>" + `<g transform="translate(-25 0) scale(1 ${lid})"><path d="${o(23, 3)}" fill="${mix(E.red, E.black, .86)}"/><path d="${o(17, 9)}" fill="${E.black}"/><path d="${o(11.5, 4)}" fill="${E.red}"/><path d="${o(5.5, 5)}" transform="translate(-1 -1)" fill="${E.redGlow}"/></g>` + `<g transform="translate(26 -1) scale(1 ${lid2})"><path d="${o(21, 6)}" fill="${mix(M.silverD, E.black, .72)}"/><path d="${o(14, 7)}" fill="${mix(M.silverD, E.black, .25)}"/></g>` + (g > .02 ? `<path transform="translate(26 -3)" d="${stub(sm2(29 * g), .15)}" fill="${E.glint}"/>` : "");
    i += `<g transform="translate(${R1(x)} ${R1(y)}) rotate(${tilt})">${h}</g>`;
  }
  return s + clipped(hole, i + stroke(T(CRL).slice(2, -2).map((p) => [p[0] + 7, p[1]]), 9, E.black, .6)) + inkP(hole, 6);
}
// ---------------------------------------------------------------- 16 JARW: "No more."
const jarSolid = (id, x, y, w, h, svg, wz, foot3) => ({ id, z: (c) => c.z(foot3), svg: () => svg, sign: (p, c) => { const s = c.px(p); return Math.abs(s[0] - x) < w * .56 && s[1] > y && s[1] < y + h ? (c.z(p) > c.z(foot3) + wz ? 1 : -1) : 0; }, inside: () => 0 });
export function jarw(st = {}) {
  const t = st.t ?? 0, H = TH.room("JARW", t, { over: { cx: 340 }, ...st.house }), J = { ...V.JARW.jar, ...st.jar };
  const mf = move("floor", () => MAMA_MOVES.floor({ a: mom(2) })), wd = move("wind", () => ADI_MOVES.wind({ a: kid() })); mom(2); kid();
  const f1 = mf.at({ t, ...st.floor }), f2 = wd.at({ t, ...st.wind }), c1 = camera({ ...mf.cam, t, ...st.momCam }), c2 = camera({ ...wd.cam, t, ...st.adiCam }), pt = f2.at(c2);
  f1.people[0].face = { ...f1.people[0].face, ...st.mom }; f2.people[0].face = { ...f2.people[0].face, ...st.adi }; const rim = { side: 1, col: E.sunRim, a: .7 }; f1.people[0].rim = rim; f2.people[0].rim = rim;
  const jx = pt.lid[0], jy = pt.lid[1], foot3 = [.98, 0, .5], j = PR.jar(jx, jy + J.h / 2 - 6, J.w, { h: J.h, lid: 1, string: st.string ?? 0, mode: "wind", pull: st.pull ? pt.string : undefined, t, rim }), [sx, sy] = pt.stone, sn = st.stone != null ? PR.stone(sx, sy + 56, J.w * .76, { rim, shadow: st.stoneShadow ?? 0 }) : "";
  const js = jarSolid("jar", jx, jy, J.w, J.h, j.svg + sn, .1, foot3), so = [{ ...js, sign: (p, c) => { const s = c.px(p); return sn && Math.hypot((s[0] - sx) / 105, (s[1] - sy) / 62) < 1 ? -1 : js.sign(p, c); } }];
  return cam(st, H.out + H.back + H.mid + scene(f1.people, f1.solids, c1).svg + scene(f2.people, so, c2).svg + H.front + H.light);
}
// ---------------------------------------------------------------- 25a JETTY, 25b DEEP
// they kneel side by side at the edge: push 0..1 = her hands are on the jar (world point jar), hug 0..1 = he is round her neck, both faces turned out to us, cheek at cheek
const SDS = { L: 1, R: -1 }, V3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
function letGo(q) {
  const { t = 0, push: ps = 1, hug = 0, jar = [1.35, .5, .3], lookM = [.8, .5], lookA = [.8, .5], open = 0, faceM = {}, faceA = {} } = q, a = mom(.8), b = kid(), pa = a.prop, pb = b.prop, h = clamp(hug), Ka = kneelTall(pa, 24), Kb = kneelTall(pb, 14), sq = .02 * Math.sin(t * 9) * h, rk = 2.6 * Math.sin((t - (q.rock0 ?? 0)) * 6.5) * eio(h * 3 - 2), yA = lerp(52, -26, eio(h * 1.15)), yB = lerp(44, 52, h);
  const A = standing(a, { t, yaw: yA, pos: [.34, 0, 0], face: { blink: momBlink(t + 1.1, 4), look: lookM, ...faceM }, pose: { ...Ka, pitch: lerp(16 * ps + 8, 4, h), bend: lerp(12 * ps + 6, 5, h), side: -5 * h + sq * 20 + rk, head: { nod: lerp(8, -3, h), yaw: lerp(-18, 24, h), tilt: 9 * h }, breath: Math.sin(t * 2), breathAmp: .022 } });
  const up = eio((h - .05) / .7), st0 = standing(b, { t, yaw: yB }), feetB = Object.fromEntries(["L", "R"].map((S) => { const k = Kb.feet[S], s = st0.pose.feet[S]; return [S, { ball: V3(k.ball, add(s.ball, [0, 0, -.42]), up), pitch: lerp(k.pitch, 26, up), yaw: 0, planted: true }]; })), hop = .05 * Math.sin(Math.PI * clamp(h * 1.2));
  const B = standing(b, { t, yaw: yB, pos: V3([-1.12, 0, .1], [-.5, 0, .02], h), face: { blink: adiBlink(t, 8), look: lookA, ...faceA }, pose: { root: V3(Kb.root, [0, pb.hip - .36 + hop, .0], up), feet: feetB, legPoles: Kb.legPoles, pitch: lerp(20, 9, h), bend: lerp(14, 6, h), side: -5 * h + rk, head: { nod: lerp(4, -2, h), yaw: lerp(0, -44, h), tilt: -9 * h }, breath: Math.sin(t * 2.3 + 1), breathAmp: .02 } });
  for (const S of ["L", "R"]) {
    const sd = SDS[S], J = solved(A).J["shoulder" + S], W = (st, v) => rotV(Ry(st.yaw), v);
    const on = within(A, S, { p: add(jar, [-.3, .12 - .1 * sd, .3 * -sd]), aim: S === "L" ? unit([.3, -.9, .25]) : unit([1, .3, .15]), palm: S === "L" ? unit([.9, .3, 0]) : [.2, 0, 1], pose: "palm", pole: S === "L" ? [.3, -.2, -.9] : [.7, -.7, .1] }), rest = within(A, S, { p: add(J, [.4 + .12 * sd, -1.36, .4]), aim: W(A, [-sd * .1, -.1, 1]), palm: W(A, [0, -1, .2]), pose: "relax", pole: [.7, -.7, -.1] }), g = surf(B, pb.shoulder - (S === "R" ? .62 : .3), S === "R" ? 165 : -150, .1), cl = within(A, S, { p: g.p, aim: unit(S === "R" ? [-1, .05, .25] : [-1, .1, -.1]), palm: mul(g.n, -1), pose: "chest", pole: [.8, -.5, .1] });
    if (h <= 0) blendReach(A, S, rest, on, ps, { arc: .02 }); else if (h < 1) blendReach(A, S, ps > 0 ? on : rest, cl, eio(h), { arc: 0, via: S === "R" ? [-.15, -.55, -.75] : [.25, 0, .35] }); else reach(A, S, cl.p, cl);
    const Jb = solved(B).J["shoulder" + S], r0 = within(B, S, { p: add(Jb, W(B, [sd * .12, -.92, .5])), aim: W(B, [0, -.3, 1]), palm: W(B, [0, -1, 0]), pose: "relax", pole: [.7, -.6, -.2] }), k = surf(A, pa.shoulder + (S === "R" ? -.12 : .02), S === "R" ? 18 : 150, .13), r1 = within(B, S, { p: k.p, aim: unit(S === "R" ? [1, .15, .2] : [1, .1, -.3]), palm: mul(k.n, -1), pose: "chest", pole: [.9, -.1, .2] });
    if (h <= 0) reach(B, S, r0.p, r0); else if (h < 1) blendReach(B, S, r0, r1, eio(h), { arc: .16, via: W(B, [sd * .2, 0, .15]) }); else reach(B, S, r1.p, r1);
  }
  return { people: [A, B], solids: [] };
}
export function jetty(st = {}) {
  const t = st.t ?? 0, Y = JT.jetty({ t, splash: st.splash ?? null }), c = camera({ x: 545, y: 1500, k: 218, yaw: 0, tilt: .14, t, ...st.view }), f = letGo({ t, ...st.q }), rim = { side: -1, col: E.sunRim, a: .9 };
  for (const p of f.people) p.rim = rim;
  const js = st.jar ? c.px(st.jar) : null, j = js ? PR.jar(js[0], js[1], st.jarW ?? 165, { lid: 1, string: 1, stone: 1, tilt: st.tilt ?? 0, shadow: 0, t, rim }).svg : "", so = js ? [{ id: "jar", z: (q) => q.z(st.jar), svg: () => j, sign: (p, q) => { const s = q.px(p); return Math.hypot((s[0] - js[0]) / 90, (s[1] - js[1]) / 110) < 1 ? (q.z(p) > q.z(st.jar) - .05 ? 1 : -1) : 0; }, inside: () => 0 }] : [];
  return cam(st, Y.back + scene(f.people, so, c).svg + Y.front);
}
// 25a, the second half: suddenly close, cheek at cheek. Soft puppets (the base has no such hug): he comes from the left with his side and back to us and hangs round her neck, his hands lie behind her nape; both her arms hold his back.
// st: t, s = seconds since the cut (he lands, swings out within 0.4 s, then they rock left and right and laugh), cam, view = the camera of the sea behind them
export function hugClose(st = {}) {
  const t = st.t ?? 0, s = Math.max(0, st.s ?? 1), Y = JT.jetty({ t, splash: st.splash ?? null }), rim = { side: -1, col: E.sunRim, a: .9 }, rimR = { side: 1, col: E.sunRim, a: .7 };
  const land = Math.exp(-s * 6.5) * Math.cos(s * 10.5), RK = (q) => Math.sin(q * 5.4 - .5) * eio((q + .1) / .35), rock = 2.5 * RK(s), late = RK(s - .13), joy = Math.sin(t * 27) * (.6 + .4 * Math.sin(t * 6.1)), sq = eio(s / .4) * .5 * (1 + Math.sin(s * 5.4 - 1.6));
  const K = 392, mx = 690 + 16 * land, my = 800 + 7 * land + 2.4 * joy, k = 350, ax = 414 - 62 * land + 5 * sq, ay = 934 + 30 * land - 2.4 * joy;
  const m = (a, b, c) => [mx + a * K, my + b * K, ...(c ? [1] : [])], a = (u, v, c) => [ax + (u + .06 * land * v) * k, ay + v * k, ...(c ? [1] : [])], P = (F, L) => L.map((q) => F(...q)), SK = mamaSkin(.7), lm = LW(K), la = LW(k);
  const past = (q) => { const d = q - t, z = Math.max(0, s + d), l = Math.exp(-z * 6.5) * Math.cos(z * 10.5); return { x: 414 - 62 * l, y: 934 + 30 * l, yaw: 24, roll: 11 - 3 * RK(z) }; };
  const HM = mamaHead({ x: mx, y: my, k: K, yaw: -23, pitch: -3, roll: -9 - 2.4 * late, expr: { name: "laugh" }, talk: .3 + .3 * joy, state: .7, t, seed: 4, look: [-.4, .1], rim: rimR, owner: "mom" });
  const HA = adiHead({ x: ax, y: ay, k, yaw: 24, pitch: -4, roll: 11 - 3 * late, expr: "laugh", talk: .3 - .3 * joy, blink: Math.max(eio((s - .28) / .16) * (1 - eio((s - .82) / .18))), look: [.3, .05], t, seed: 8, past, rim });
  // her: collar and blouse three-quarter to the left, the batik below it
  const F = momBlouse(K, -3, m(0, .8)), B = batik(K, 14, m(0, 2.5)), nk = HM.at.neckTop, neck = path([[nk[0] - .15 * K, nk[1] - .1 * K, 1], [nk[0] - .15 * K, nk[1] + .12 * K], [nk[0] - .22 * K, nk[1] + .4 * K, 1], [nk[0] + .24 * K, nk[1] + .4 * K, 1], [nk[0] + .15 * K, nk[1] + .12 * K], [nk[0] + .15 * K, nk[1] - .1 * K, 1]]);
  let her = F.def + B.def + momCloth(P(m, [[-.55, 2.3, 1], [-.62, 2.7], [-.66, 3.4, 1], [.72, 3.4, 1], [.66, 2.7], [.56, 2.3, 1]]), B, M.sarong, fillP(path(P(m, [[.3, 2.2], [.42, 2.8], [.4, 3.5], [.9, 3.5], [.9, 2.2]])), M.sarongD, .55), lm);
  her += fillP(neck, SK.f) + clipped(neck, fillP(path([[nk[0] - .3 * K, nk[1] - .2 * K], [nk[0] + .3 * K, nk[1] - .2 * K], [nk[0] + .3 * K, nk[1] + .12 * K], [nk[0], nk[1] + .22 * K], [nk[0] - .3 * K, nk[1] + .1 * K]]), SK.s, .7)) + inkP(neck, lm);
  her += momCloth(P(m, [[-.17, .57], [-.38, .67], [-.55, .8], [-.6, 1.05], [-.5, 1.6], [-.58, 2.5, 1], [.64, 2.5, 1], [.56, 2.0], [.5, 1.62], [.56, 1.3], [.64, 1.02], [.57, .8], [.39, .67], [.18, .56], [-.06, .74]]), F, M.blouse, fillP(path(P(m, [[.36, .6], [.42, 1.1], [.3, 1.6], [.38, 2.6], [1, 2.6], [1, .6]])), M.blouseD, .5) + fillP(path(P(m, [[-.7, .9], [-.2, 1.0], [-.12, 1.5], [-.2, 2.6], [-.8, 2.6]])), M.blouseD, .5) + stroke(P(m, [[.26, 1.62], [.36, 1.75], [.46, 1.78]]), .02 * K, M.blouseD) + stroke(P(m, [[.1, 2.0], [.24, 2.12], [.42, 2.14]]), .02 * K, M.blouseD) + rimIn(P(m, [[-.17, .57], [-.6, 1.05], [-.58, 2.5], [.64, 2.5], [.5, 1.62], [.64, 1.02], [.57, .8], [.39, .67], [.18, .56]]), rimR), lm);
  her += momCollar(m, K, SK, [[-.2, .84], [-.08, 1.1], [.1, .84]], [[-.18, .59], [.16, .58]], lm);
  // his arm goes up over her shoulder and round her nape: the hand is behind her, her low bun lies over the wrist
  const Sh = a(.02, .82), W = [mx + .33 * K, my + .37 * K], El = [lerp(Sh[0], W[0], .5) + 8, Math.max(Sh[1], W[1]) + (.13 + .05 * land) * k], C = sample([Sh, [lerp(Sh[0], El[0], .5), lerp(Sh[1], El[1], .5) + .05 * k], El, [lerp(El[0], W[0], .5) + .04 * k, lerp(El[1], W[1], .5) + .07 * k], W], 5), T = tubePts(C, (v) => k * lerp(.128, .095, v), { root: true, tip: false }), ad = path(T), n = C.length;
  const round = fillP(ad, M.skin) + clipped(ad, fillP(path([...C.map((q) => [q[0] + .01 * k, q[1] + .045 * k]), ...C.map((q) => [q[0] + .05 * k, q[1] + .3 * k]).reverse()]), M.skinS, .75) + stroke(C.slice(3, -3).map((q) => [q[0], q[1] - .06 * k]), .035 * k, M.skinL, .8)) + inkP(ad, la) + stroke([[El[0] - .06 * k, El[1] - .03 * k], [El[0] + .0 * k, El[1] - .055 * k], [El[0] + .05 * k, El[1] - .05 * k]], la * .8, mix(M.skinS, E.ink, .5));
  const lies = brush(C.slice(5), C.slice(5).map((_, i, q) => .3 * k * Math.sin(Math.PI * clamp((i + 1.5) / q.length, .1, .9))), M.blouseD, .55);
  logArm({ owner: "adi.R", shoulder: Sh, elbow: C[Math.round(n * .52)], wrist: W, headH: k, headW: .84 * k, handLen: .5 * k, side: true, holding: true, edge: true });
  // him from the side and a little from behind: neck, vest with its armhole, the checked cloth
  const V = P(a, [[-.36, .6, 1], [-.22, .57, 1], [-.13, .72], [.12, .86, 1], [.27, 1.1], [.27, 1.55], [.24, 2.02, 1], [-.1, 2.08], [-.44, 2.0, 1], [-.5, 1.6], [-.56, 1.2], [-.52, .84]]), vd = path(V), qk = checks(...a(-.4, 2), k, -4), q0 = P(a, [[-.44, 1.92, 1], [-.52, 2.3], [-.6, 3.4, 1], [.42, 3.4, 1], [.34, 2.4], [.25, 1.94, 1], [-.1, 2.0]]), qd = path(q0), nkA = P(a, [[-.2, .3, 1], [-.2, .5], [-.4, .7], [-.4, 1.0, 1], [.2, 1.0, 1], [.12, .78], [.06, .56], [.08, .3, 1]]), nd = path(nkA), ik = mix(M.vestD, E.ink, .6);
  let him = fillP(nd, M.skin) + clipped(nd, fillP(path(P(a, [[-.3, .3], [.2, .3], [.1, .6], [-.1, .66], [-.24, .52]])), M.skinS, .7)) + inkP(nd, la);
  him += qk.def + fillP(qd, M.check) + `<path d="${qd}" fill="url(#${qk.id})"/>` + clipped(qd, fillP(path(P(a, [[-.7, 1.9], [-.34, 1.94], [-.3, 2.6], [-.36, 3.5], [-.8, 3.5]])), mix(M.checkD, E.ink, .35), .5) + stroke(P(a, [[.1, 2.06], [.0, 2.5], [.02, 3.1]]), la, mix(M.checkD, E.ink, .6)) + rimIn(q0, rim)) + inkP(qd, la);
  him += fillP(vd, M.vest) + clipped(vd, fillP(path(P(a, [[.02, .9], [.04, 1.3], [-.04, 1.7], [0, 2.2], [.5, 2.2], [.5, .8]])), M.vestD, .6) + fillP(path(P(a, [[-.6, .9], [-.46, .94], [-.42, 1.4], [-.4, 2.1], [-.6, 2.1]])), M.vestL, .6) + [[[-.36, 1.62], [-.2, 1.72], [0, 1.74]], [[-.42, 1.84], [-.24, 1.9], [-.04, 1.89]], [[.22, 1.2], [.1, 1.3], [-.02, 1.3]]].map((q) => stroke(P(a, q), la * .7, ik)).join("") + rimIn(V, rim)) + inkP(vd, la);
  const hole = path(P(a, [[-.16, .64], [.02, .66], [.16, .8], [.16, 1.0], [.02, 1.1], [-.13, 1.02], [-.2, .84]])); him += fillP(hole, M.skin) + clipped(hole, stroke(P(a, [[-.16, .9], [-.06, 1.06], [.1, 1.04]]), .06 * k, M.skinS, .8)) + inkP(hole, la * .8);
  const cord = sample(P(a, [[-.27, .585], [-.2, .53], [-.08, .56], [.04, .66]]), 4); him += brush(cord, cord.map(() => .022 * k + la * .8)) + brush(cord, cord.map(() => .022 * k), M.cord);
  // the arm grows out of the shoulder: no ring of ink there
  const joint = fillP(path(P(a, [[-.13, .74], [-.02, .69], [.1, .72], [.15, .82], [.14, .93], [.04, .99], [-.1, .94]])), M.skin);
  // her arms: three soft fingers of the far hand come round his back, the near arm lies across him, the hand flat on his back
  const pat = 5 * Math.sin(t * 9) * eio((s - .5) / .3), FG = P(a, [[-.72, 1.02, 1], [-.5, .98], [-.35, .985], [-.3, 1.03], [-.345, 1.075], [-.29, 1.085], [-.265, 1.135], [-.315, 1.175], [-.3, 1.19], [-.3, 1.245], [-.37, 1.27], [-.52, 1.265], [-.72, 1.28, 1]].map(([u, v, c]) => [u, v - .13, ...(c ? [c] : [])])), fg = path(FG), back = path([...P(a, [[-.36, .6, 1], [-.22, .57, 1], [.6, .57, 1], [.6, 2, 1]]), ...V.slice(-4)]), bid = uid("c");
  const far = `<clipPath id="${bid}"><path d="${back}"/></clipPath><g clip-path="url(#${bid})">` + fillP(path(FG.map(([x, y]) => [x + .02 * k, y + .045 * k])), M.vestD, .7) + fillP(fg, SK.f) + clipped(fg, fillP(path(P(a, [[-.8, 1.07], [-.4, 1.085], [-.25, 1.07], [-.25, 1.3], [-.8, 1.3]])), SK.s, .7)) + inkP(fg, lm) + stroke(P(a, [[-.345, 0.945], [-.42, 0.95], [-.48, 0.955]]), lm * .7, mix(SK.s, E.ink, .5)) + stroke(P(a, [[-.315, 1.045], [-.4, 1.05], [-.46, 1.05]]), lm * .7, mix(SK.s, E.ink, .5)) + "</g>";
  const nS = m(.5, .98), nW = [a(.2, 1.42)[0], a(.22, 1.5)[1] + pat], nE = [nS[0] - .16 * K, nS[1] + .78 * K], near = momArm(nS, nE, nW, K, { state: .7, pose: "open", side: -1, aim: 184, name: "L", fore: .84, w0: .2, shade: "R", body: m(0, 1.5) });
  const rot = `rotate(${R1(rock + 1.4 * land)} 560 2050)`;
  return `<g transform="${TP.cam(st.view?.z ?? 1.74, st.view?.at ?? [520, 720], st.view?.d ?? [0, 0], 0)}">${Y.back}${Y.front}</g>` + cam(st, `<g transform="${rot}">${her}${lies}${him}${far}${round}${joint}${HM.back}${HM.front}${near.svg}${HA.back}${HA.front}</g>`);
}
export const deep = (st = {}) => cam(st, JT.deep({ t: st.t ?? 0, u: st.u ?? .5, bubbles: st.bubbles ?? 1, lastBubble: st.lastBubble ?? 0 }).svg);
// ---------------------------------------------------------------- 27 CRACK
export function crack(st = {}) {
  const t = st.t ?? 0, H = TH.room("CRACK", t, { ...st.house }), P = JT.porch({ t }), m = move("scrape", () => MAMA_MOVES.scrape({ a: mom(1.4) })); mom(1.4);
  const f = m.at({ t, scrape: 0, ...st.q }); f.people[0].face = { ...f.people[0].face, ...st.mom }; const c = camera({ ...m.cam, t, ...st.momCam }), g = scene(f.people, f.solids, c).svg, h = f.at(c).hand, id = uid("m"), cl = uid("c"), [px, py] = P.at.pot;
  const A = adiAt("crackEye", t, () => ({ ...V.CRACK.heads.adi, ...st.adiAt }), () => ({ ...st.adi }));
  const arm = st.inPot === 0 ? "" : `<clipPath id="${cl}"><path d="${path([[px - 104, py - 200, 1], [px + 104, py - 200, 1], [px + 104, py], [px + 60, py + 22], [px, py + 28], [px - 60, py + 22], [px - 104, py]])}"/></clipPath><g clip-path="url(#${cl})"><use href="#${id}"/></g>`;
  return cam(st, H.out + P.back + `<g id="${id}">${g}</g>` + P.stove + arm + P.front + H.back + H.mid + H.front + A.back + fillP(path([[-40, 1270, 1], [90, 1330], [210, 1420], [330, 1560], [380, 1990, 1], [-40, 1990, 1]]), M.floorGap, .3) + A.front + A.hands + H.light) + (h ? "" : "");
}
// ---------------------------------------------------------------- 30 EDGE
// its lower body when it crouches behind the bed end: two folded thighs with a moon edge, the torn loincloth, coins that break the outline; the ribs come from toyolFace. (x, y) = its head, k = head width
function itsLap(x, y, k, t, rim) {
  const g = (u, v, c) => (c ? [x + u * k, y + v * k, 1] : [x + u * k, y + v * k]), dk = .5, sw = Math.sin(t * .9) * .008, base = { k, dark: dk, lamp: null, t }, r2 = { ...rim, a: .75 };
  const C = [[-.36, 1.86], [-.12, 1.93], [.12, 1.93], [.36, 1.86], [.4, 2.02], [.3, 2.2], [.26 + sw, 2.44, 1], [.17 + sw, 2.26, 1], [.1 + sw, 2.52, 1], [.02 + sw, 2.3, 1], [-.08 + sw, 2.58, 1], [-.14 + sw, 2.3, 1], [-.22 + sw, 2.42, 1], [-.28, 2.18], [-.4, 2.02]].map((p) => g(...p));
  const leg = (s, seed) => TK.limb([g(s * .14, 2.78), g(s * .56, 1.62), g(s * .5, 2.9)], [.32 * k, .27 * k, .15 * k], { ...base, rim: s < 0 ? r2 : { ...r2, a: .4 }, coat: .85, coins: 8, crust: 2, out: s, bow: [s * .05, -s * .04], seed }).svg;
  const id = uid("g"), shade = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y + 1.5 * k}" x2="0" y2="${y + 2.6 * k}"><stop offset="0" stop-color="${E.black}" stop-opacity="0"/><stop offset="1" stop-color="${E.black}" stop-opacity=".5"/></linearGradient>`;
  return TK.shareCoins(() => TK.batik(C, k, { ...base, dark: .8, lines: [[g(-.14, 1.96), g(-.12, 2.1), g(-.1, 2.26)], [g(.06, 1.96), g(.07, 2.1), g(.04, 2.28)], [g(.22, 1.94), g(.22, 2.06), g(.2, 2.2)]] }) + leg(1, 8) + leg(-1, 5), dk) + shade + `<path d="M${x - 1.1 * k} ${y + 1.5 * k}H${x + k}V${y + 3.4 * k}H${x - 1.1 * k}Z" fill="url(#${id})" opacity=".8"/>`;
}
export function edge(st = {}) {
  const t = st.t ?? 0, H = TH.room("EDGE", t, { ...st.house }), W = V.EDGE, rim = { side: -1, col: E.moonRim, a: .9 }, h = W.heads.mom, mc = PR.cover("EDGE", "mom", { from: 240, ...st.momCover }), ac = PR.cover("EDGE", "adi", { ...st.cover });
  const mm = mamaLying("bed", { ...h, t, state: 1.3, expr: "asleep", ...st.mom }), tilt = (g) => `<g transform="rotate(-32 ${h.x} ${h.y})">${g}</g>`;
  const F = foot("out", { x: 742, y: 1130, len: 245, from: [500, 1150], who: "adi", edge: [[520, 800], [702, 1290]], t, rim, ...st.foot }), hd = toyolFace({ x: 985, y: 925, k: 275, yaw: -40, t, dark: .55, jaw: 0, glint: .8, coat: .8, lamp: null, ...st.toy });
  const arm = TK.reach({ from: st.armFrom ?? [1130, 1290], to: st.hand ?? [830, 1260], pose: "open", k: 250, ang: 186, bend: 1, side: 1, coat: .7, rim, lamp: null, dark: .12, owner: "toy.R", ...st.arm });
  return cam(st, H.out + H.back + H.mid + tilt(mm.back + mm.front) + mc.back + mc.front + hd.svg + itsLap(985, 925, 275, t, rim) + ac.back + ac.front + arm.arm + (arm.hand.under ?? "") + F.svg + (arm.hand.over ?? "") + H.front + H.light);
}
// ---------------------------------------------------------------- 31 CLOTH
export function cloth(st = {}) {
  const t = st.t ?? 0, H = TH.room("CLOTH", t, { ...st.house }), W = V.CLOTH.bowl, T = PR.table({ view: "above", x0: -40, x1: 1120, y0: 800, y1: 1702, n: 3 }), a = adi("slip", { u: st.u ?? 0, t, slot: [452, 1158], ...st.slip }), rim = { side: 1, col: E.moonRim, a: .8 };
  const b = PR.bowl("mom", W.x, W.y + 250, W.w, { t, rim, cloth: { u: clamp(a.at.lift) * .9, corner: 0, to: a.at.corner, full: false, smooth: st.smooth ?? 0 } }), c = a.at.coin, fy = 210 * (st.fall ?? 0) ** 2;
  return cam(st, H.out + H.back + H.mid + T.svg + a.back + b.back + (st.fall > 0 && st.fall < 1 ? PR.disk(462 + 30 * st.fall, 1150 + fy * .4, 46, { sq: 1 - .6 * st.fall, shine: 1 }) : "") + b.shell + (a.front ? (c[2] ? PR.disk(c[0] - 8, c[1] - 8, 50, { sq: .92, shine: 1 }) : "") + a.front : "") + b.cl + (!a.front && c[2] ? PR.disk(c[0] - 8, c[1] - 8, 50, { sq: .92, shine: 1 }) : "") + a.hands + H.front + H.light);
}
// ---------------------------------------------------------------- 32b BOWLS from above
const sm01 = (u) => eio(u), cornerAt = (W, side, u, to) => { const e = sm01(u * 1.6), p = [W.x + PR.CORNER[0] * side * W.w / 2, W.y + PR.CORNER[1] * W.w]; return [lerp(p[0], to[0], e), lerp(p[1], to[1], e) - Math.sin(Math.PI * e) * W.w * .08]; };   // where PR's cloth has its lifted corner
export function bowls(st = {}) {
  const t = st.t ?? 0, H = TH.room("BOWLS", t, { ...st.house }), T = PR.table({ view: "above", x0: -60, x1: 1140, y0: 640, y1: 1350, n: 4 }), rim = { side: 1, col: E.sunRim, a: .7 }; let s = H.out + H.back + H.mid + T.svg, hs = "";
  for (const [who, side, q] of [["adi", -1, st.adi ?? {}], ["mom", 1, st.mom ?? {}]]) {
    const W = { x: who === "adi" ? 312 : 768, y: 1000, w: 384 }, u = q.u ?? 0, to = q.to ?? [W.x + side * W.w * .62, W.y - W.w * .8], b = PR.bowl(who, W.x, W.y, W.w, { view: "above", coins: 1, shine: q.shine ?? 0, t, cloth: { u, corner: side < 0 ? 0 : 1, to } }); s += b.svg;
    const g = q.hand ?? 1, c = cornerAt(W, side, u, to), k = 330, p = [lerp(c[0] + side * 60, c[0], g), lerp(c[1] - 1150, c[1], g)], from = [540 + side * lerp(300, 420, eio(u)), -420 - 800 * (1 - g)]; if (g > .01 && p[1] > -140) hs += who === "adi" ? limb({ from, to: p, k, pose: "pinch", aim: 90, side: -1, bend: 1, slack: .04, len: [2.6, 2.4], w: 1.2, owner: "adi.R", edge: true, holds: true }).svg : sleeveArm(from, p, k);
  }
  return cam(st, s + hs + H.front + H.light);
}
// Mama's arm from above: her sleeve and the hand that pinches the corner (grip = p)
const ours = (v) => { const m = {}; return v.replace(/\blz([a-z]*)(\d+)/g, (q) => (m[q] ??= uid("h"))).replaceAll(LZ.E.ink, E.ink); };
function sleeveArm(from, p, k) {
  const sk = mamaSkin(1), o = { grip: p, k, size: "woman", side: 1, aim: 96, skin: { f: sk.f, s: sk.s, l: sk.l }, lw: LW(k) }, w = LZH.handAt("pinch", { ...o, fdir: 92 }).at.wrist, h = LZH.handAt("pinch", { ...o, fdir: 92, owner: "mom.L", holds: true, edge: true });
  const e = [w[0] - 4, w[1] - .1 * k], C = sample([from, [lerp(from[0], e[0], .5) + .16 * k, lerp(from[1], e[1], .5)], e], 8), T = tubePts(C, (v) => k * lerp(.21, .165, v), { tip: false }), d = path(T), n = C.length; let f = "";
  for (let i = 0; i < 9; i++) { const c = C[Math.min(n - 1, Math.round((i + .5) / 9 * n))], x = c[0] + (i % 2 ? .08 : -.09) * k, y = c[1]; for (let j = 0; j < 5; j++) { const a = (j / 5 + i * .13) * TAU, q = .034 * k; f += `<ellipse cx="${R1(x + Math.cos(a) * q)}" cy="${R1(y + Math.sin(a) * q)}" rx="${R1(q * .8)}" ry="${R1(q * .62)}" transform="rotate(${R1(a / D)} ${R1(x + Math.cos(a) * q)} ${R1(y + Math.sin(a) * q)})"/>`; } }
  logArm({ owner: "mom.L", shoulder: from, elbow: C[Math.round(n / 2)], wrist: w, headH: k, headW: .84 * k, handLen: .58 * k, sleeveW: .37 * k, cuff: w, holding: true, edge: true });
  return ours(h.svg) + fillP(d, M.blouse) + clipped(d, `<g fill="${M.blouseF}">${f}</g>` + fillP(path([...C.map((c) => [c[0] + .06 * k, c[1]]), ...C.map((c) => [c[0] + .4 * k, c[1]]).reverse()]), M.blouseD, .5) + stroke(C.slice(2, -2).map((c) => [c[0] - .11 * k, c[1]]), .04 * k, M.blouseL, .85)) + inkP(d, LW(k)) + stroke([[e[0] - .15 * k, e[1] - .06 * k], [e[0], e[1] - .035 * k], [e[0] + .15 * k, e[1] - .06 * k]], .022 * k, M.blouseD);
}

// ================================================================ THE SHOTS
const push = (x, a = 1, b = 1.04, at = [540, 900]) => ({ z: lerp(a, b, x.u), at });
// their hands lie left and right of the bowl, so that the bowl stays free
const BESIDE = { mom: { armL: { to: [606, 1312], pose: "rest", aim: 70, el: [-.76, 1.42] }, armR: { to: [896, 1312], pose: "rest", aim: 110, el: [.76, 1.42] } }, adi: { armL: { to: [190, 1314], pose: "rest", aim: 76, el: [-.6, 1.12] }, armR: { to: [468, 1314], pose: "rest", aim: 104, el: [.6, 1.12] } } };
const S = {
  4(t, x) {
    const h = x.cues.hush, t0 = x.t0, ve = x.LINE.L04.voEnd;
    return mamaFace({ t, cam: push(x, 1, 1.05, [560, 960]), mom: { look: [-.95 * mv(t, t0 + .1, .1), -.35 * (1 - mv(t, t0 + .1, .1))], yaw: 12 - 14 * mv(t, t0 + .2, .38), hush: back(t, h - .05, .5, .03), expr: { from: "calmEyesOpen", to: "hush", u: mv(t, h, .35) }, talk: x.talk("L04", t), pitch: 5 * bump(t, ve + .06, .34), blink: Math.max(mv(t, t0 + .12, .06) * (1 - mv(t, t0 + .24, .1)), mv(t, ve + .1, .08) * (1 - mv(t, ve + .24, .1))) } });
  },
  "7a"(t, x) { const s = t - x.t0; return morn({ t: s, cam: push(x, 1.14, 1.2, [600, 860]), q: { up: .3 + .7 * back(t, x.t0 - .08, 1.05, .05), turn: eio((s - .1) / 1.5) }, shine: 1 - lin(t, x.t0, .5) }); },
  "7b"(t, x) { return footIn({ t, cam: push(x, 1.14, 1.18, [560, 1280]), coin0: x.cues.dot7 - .42, settle: .95 }); },
  10(t, x) {
    // three slow, happy handfuls; between the first two his eyes close for joy
    const s = t - x.t0, per = 1.02, way = (q) => { const p = ((q - x.t0 + .4) / per) % 1; return p < .42 ? eio(p / .42) : p < .54 ? 1 : 1 - eio((p - .54) / .42); }, ph = ((s + .4) / per) % 1, u = way(t), bow = [330, 1330], joy = (q) => mv(q, x.t0 + .28, .16) * (1 - mv(q, x.t0 + .98, .16));
    const A = (q) => { const p = ((q - x.t0 + .4) / per) % 1, v = way(q), y = joy(q); return { yaw: 14 + 6 * v, pitch: 12 - 10 * v - 9 * y, roll: 4 * v + y * 5 * Math.sin((q - x.t0) * 8), y: 930 + 10 * (1 - v) - 5 * y, expr: { from: { name: "chew", ms: 1.15, mw: .95, pf: .95, arc: 1 }, to: { name: "chew", mo: .1, mw: .95, ms: 1, arc: 1 }, u: clamp((v - .5) * 2) * (p < .54 ? 1 : 0) }, blink: Math.max(adiBlink(q, 8) * (1 - y), y), look: [.1 + .5 * mv(q, x.t0 + 1.15, .12) * (1 - mv(q, x.t0 + 1.6, .12)), lerp(.7, .1, v)] }; };
    const a = { ...A(t), armL: { from: { to: [bow[0] - 40, 1196], pose: "pinch", aim: 18, el: [-.74, 1.34] }, to: { to: [312, 1022], pose: "pinch", aim: -62, el: [-.7, 1.3] }, u }, armR: { to: [bow[0] + 104, 1268], pose: "open", aim: 180, el: [.92, 1.12] } };
    return table({ t, cam: push(x, 1.2, 1.26, [520, 1190]), adi: (q) => (q === t ? a : A(q)), mom: { state: .8, expr: { from: "warm", to: "laugh", u: mv(t, x.t0 + .45, .35) * (1 - .45 * mv(t, x.t0 + 1.8, .4)) }, armR: "chin", roll: 6 + 2 * Math.sin(s * 3), look: [-.75, .1] }, bowls: [{ who: "adi", x: bow[0], y: 1332, w: 270, inside: "rice", steam: 0, eaten: .22 + .2 * x.u }],
      things: () => PR.riceSteam(bow[0] + 118, 1200, 230, { t, a: .75, h: .8, n: 2 }) + (u > .02 && (ph < .52) ? riceBit(lerp(bow[0] - 40, 312, u) - .12 * 240 * Math.sin(Math.PI * u), lerp(1196, 1022, u), 20) : "") });
  },
  26(t, x) {
    const p = x.cues.push26, ve = x.LINE.L21.voEnd, u = mv(t, p, .75), bx = lerp(610, 352, u);
    return table({ t, cam: push(x, 1.2, 1.26, [530, 1190]), bowls: [{ who: "mom", x: bx, y: 1332, w: 230, inside: "little" }],
      mom: { state: 1.4, expr: "kindLie", talk: x.talk("L21", t), look: [-.9, lerp(.7, 0, mv(t, p + .3, .15))], yaw: -25 - 5 * mv(t, p + .35, .4), roll: -4 * mv(t, p + .5, .4), lean: -7 * u + 5 * mv(t, ve + .05, .5), armL: "lap", armR: { from: { to: [bx + 98, 1290], pose: "touch", aim: 180, el: [lerp(.86, .3, u), lerp(1.72, 1.8, u)] }, to: BESIDE.mom.armR, u: mv(t, ve - .1, .6) } },
      adi: (q) => ({ expr: { from: "calm", to: "worried", u: mv(q, ve - .1, .35) }, look: [lerp(.75, .85, mv(q, ve - .1, .12)), lerp(.75, -.35, mv(q, ve - .1, .12))], yaw: 24 + 14 * mv(q, ve, .35), pitch: 10 - 14 * mv(q, ve, .35), armL: { from: BESIDE.adi.armL, to: { to: [232, 1278], pose: "open", aim: 36, el: [-.86, 1.1] }, u: mv(q, p + .45, .4) }, armR: { from: BESIDE.adi.armR, to: { to: [472, 1278], pose: "open", aim: 146, el: [.86, 1.1] }, u: mv(q, p + .35, .4) } }) });
  },
  "32a"(t, x) {
    const sit = 1 - back(t, x.t0 - .25, .62, .1), w = mv(t, x.t0 + .55, .4);
    return table({ t, cam: push(x, 1.2, 1.24, [540, 1190]), bowls: [{ who: "adi", x: 330, y: 1332, w: 240, cloth: 0 }, { who: "mom", x: 750, y: 1332, w: 240, cloth: 0 }],
      mom: { state: 1, y: 800 - 90 * sit, expr: { from: "laugh", to: "warm", u: mv(t, x.t0 + .5, .3) }, look: [lerp(-.8, -.1, w), lerp(0, .7, w)], yaw: -25, pitch: 6 * w, roll: 3 * Math.sin((t - x.t0) * 5), ...BESIDE.mom },
      adi: (q) => { const v = mv(q, x.t0 + .45, .4), z = 1 - back(q, x.t0 - .18, .62, .12); return { y: 930 - 100 * z, expr: { from: "laugh", to: "secretSmile", u: mv(q, x.t0 + .45, .3) }, look: [lerp(.8, .1, v), lerp(-.3, .7, v)], yaw: 28, pitch: 8 * v, ...BESIDE.adi }; } });
  },
  33(t, x) {
    const a = x.cues.look33, b = x.cues.away33;
    return table({ t, cam: push(x, 1.35, 1.4, [540, 940]), bowls: [{ who: "adi", x: 330, y: 1332, w: 240, coins: 1 }, { who: "mom", x: 750, y: 1332, w: 240, coins: 1 }],
      mom: { state: 1, expr: { from: { from: "warm", to: "secret", u: mv(t, a + .1, .35) }, to: "lookAway", u: mv(t, b, .3) }, look: [keys(t, [[a, -.1], [a + .12, -.85], [b, -.85], [b + .12, .85]]), keys(t, [[a, .75], [a + .12, .1], [b, .1], [b + .12, .3]])], yaw: keys(t, [[a + .08, -20], [a + .5, -28], [b + .1, -28], [b + .55, 30]]), pitch: keys(t, [[a + .08, 10], [a + .45, 0]]), blink: Math.max(momBlink(t, 4), bump(t, b + .08, .26)), ...BESIDE.mom },
      adi: (q) => ({ expr: { from: { from: "calm", to: "secretSmile", u: mv(q, a + .12, .35) }, to: "lookAway", u: mv(q, b + .05, .3) }, look: [keys(q, [[a, .1], [a + .12, .85], [b + .05, .85], [b + .17, -.85]]), keys(q, [[a, .8], [a + .12, -.35], [b + .05, -.35], [b + .17, .3]])], yaw: keys(q, [[a + .1, 18], [a + .5, 32], [b + .15, 32], [b + .6, -30]]), pitch: keys(q, [[a + .1, 10], [a + .45, -4]]), ...BESIDE.adi }) });
  },
  12(t, x) {
    const L = x.LINE.L11, too = x.word("L11", 5), e = x.cues.crackEyes, s = t - x.t0, lk = mv(t, L.at - .16, .4);
    return hands({ t: s + 1, cam: push(x, 1.1, 1.16, [545, 1000]), q: { rub: keys(t, [[x.t0, 1], [x.t0 + .1, 0], [L.at + .2, 0], [L.at + .5, .55], [e - .4, .55], [e - .06, 0]]), blow: mv(t, x.t0 + .05, .22) * (1 - mv(t, L.at - .2, .3)), look: lk },
      adi: { expr: { from: { name: "breatheOut", open: .4 }, to: "worried", u: mv(t, L.at - .2, .25) }, talk: x.talk("L11", t), look: [.7, lerp(.6, -.65, mv(t, L.at - .25, .1))] }, mom: { expr: { from: "weak", to: "kindLie", u: mv(t, too - .1, .4) }, look: [-.7, .3] }, eyes: lin(t, e - .02, .3), glint: (.82 + .06 * Math.sin(t * 5)) * back(t, e + .2, .32, .35) });
  },
  16(t, x) {
    const [w0, w1] = x.cues.wind, on = x.cues.stoneOn, L = x.LINE.L14, w = clamp((t - w0) / (w1 - w0 - .38)), pl = mv(t, w1 - .46, .24) * (1 - mv(t, w1 - .2, .3)), dn = mv(t, w1 - .2, .44), st = t < w1 + .2 ? null : lin(t, w1 + .2, on - w1 - .2) ** 1.15, pr = t < on - .03 ? 0 : 1.25 * mv(t, on - .03, .1) - .55 * mv(t, on + .08, .22) - .15 * mv(t, on + .5, .5);
    return jarw({ t, cam: push(x, 1.2, 1.26, [690, 1500]), pull: t < w1 - .16 ? 1 : 0, string: Math.max(.001, .92 * w + .08 * Math.max(pl, mv(t, w1 - .24, .1))), wind: { wind: 3 * w, pull: pl, down: dn, downL: mv(t, w1 - .34, .58), stone: st, press: pr }, stone: st === null ? 0 : st,
      floor: { shake: mv(t, L.at, .15) * (1 - mv(t, L.voEnd, .2)), tired: mv(t, on - .1, .4) }, mom: { talk: x.talk("L14", t), look: [-.8, .1] }, adi: { expr: t < on ? "brave" : "worried", ...(t > on ? { look: [.9, -.1] } : {}) } });
  },
  "25a"(t, x) {
    const tc = x.cues.hug - .1; if (t >= tc) return hugClose({ t, s: t - tc, splash: x.cues.splash, cam: { z: lerp(1.2, 1.25, clamp((t - tc) / (x.t1 - tc))), at: [545, 860] } });   // the cut ON the hug
    const sp = x.cues.splash, u = clamp((t - x.t0) / (sp - x.t0)), h = x.cues.hug, hg = back(t, h - .4, .98, .02), tn = mv(t, h - .5, .1), J = [lerp(1.2, 1.72, u), 1.42 + .5 * u - .92 * u * u, 0];
    return jetty({ t, cam: push(x, 1.13, 1.2, [520, 720]), splash: t > sp ? sp : null, jar: t < sp ? J : null, tilt: 30 * u, q: { push: 1 - mv(t, sp - .05, .4), hug: Math.min(1, hg), jar: [1.2, 1.42, 0], rock0: h, lookM: V3([.8, .7], [-.3, .2], tn), lookA: V3([.8, .7], [.3, -.1], tn),
      faceM: { expr: { from: "calmEyesOpen", to: "laugh", u: mv(t, h - .42, .3) } }, faceA: { expr: { from: "holdBreath", to: "laugh", u: mv(t, h - .5, .25) } } } });
  },
  "25b"(t, x) { const lb = x.cues.lastBubble; return deep({ t, u: lerp(.12, .8, x.u), bubbles: 1 - lin(t, x.t0 + .1, .65), lastBubble: lin(t, lb, (x.t1 - lb) * 1.15), cam: push(x, 1, 1.04) }); },
  27(t, x) {
    const [a, b] = x.cues.scrape, c = x.cues.cough27, li = mv(t, b, .42) * (1 - mv(t, b + .62, .42)), L = x.LINE.L22;
    return crack({ t, cam: push(x, 1, 1.05, [600, 950]), q: { t, scrape: 1 - mv(t, b - .05, .2), lick: li, cough: mv(t, c - .2, .26), jolt: bump(t, c + .02, .2) + .85 * bump(t, c + .3, .22) }, inPot: li > .08 || t > c - .1 ? 0 : 1, adi: { expr: { from: "worried", to: "sadEyesFull", u: mv(t, L.at + .1, .7) }, look: [.8, .25] } });
  },
  30(t, x) {
    const C = x.cues, [a0, a1] = C.out30, bk = C.back30, co = C.cough30, [b0, b1] = C.out30b, tk = C.take30, u = t < bk ? .8 * mv(t, a0, a1 - a0) : t < b0 ? .8 * (1 - mv(t, bk, .14)) : mv(t, b0, b1 - b0);
    const j = Math.max(0, Math.sin((t - co) * 13)) * (t > co && t < co + .5 ? 1 : 0), cu = mv(t, tk, .5);
    return edge({ t, cam: { z: lerp(1.5, 1.58, x.u), at: [730, 1110], d: [-170, 40] }, foot: { out: u, curl: t < bk ? .1 : .4 * mv(t, b0 + .3, .5) * (1 - .3 * cu) }, mom: { expr: t > co - .05 && t < co + .55 ? "cough" : "asleep", y: 700 - 9 * j }, arm: { poseTo: "hold", u: cu }, hand: [lerp(838, 742, cu), lerp(1262, 1218, cu)] });
  },
  31(t, x) {
    const C = x.cues, u = keys(t, [[x.t0, 0], [C.slip, .43], [C.slip + .2, .56], [C.smooth, .69], [x.t1, .97]]);
    return cloth({ t, cam: push(x, 1.14, 1.2, [540, 1300]), u, fall: lin(t, C.slip, .2), smooth: mv(t, C.smooth, .4) });
  },
  "32b"(t, x) {
    const h = x.cues.hers32, g = x.cues.his32, off = (at, s0) => { const cx = s0 < 0 ? 312 : 768, v = mv(t, at + .62, .6); return [lerp(cx + s0 * 238, cx + s0 * 290, v), lerp(693, -430, v)]; };
    return bowls({ t, cam: push(x, 1, 1.05, [540, 1010]), mom: { u: .5 * eio((t - h + .13) / .5) + .5 * lin(t, h - .05, .72), to: off(h, 1), hand: .9 + .1 * eio((t - h + .3) / .2), shine: bump(t, h + .35, .6) }, adi: { u: lin(t, g - .24, .92), to: off(g, -1), hand: mv(t, g - 1.0, .62), shine: bump(t, g + .25, .6) } });
  },
};
// a small lump of rice between his fingers
const riceBit = (x, y, r) => { const P = PR.oval(x, y, r, r * .8, 5, .1, 9); return `<path d="${path(P)}" fill="${M.rice}" stroke="${E.ink}" stroke-width="4"/><path d="M${R1(x - r * .4)} ${R1(y)}l6 -3M${R1(x + r * .1)} ${R1(y + r * .3)}l6 2" stroke="${M.riceD}" stroke-width="3" stroke-linecap="round"/>`; };
export const shotIds = ["4", "7a", "7b", "10", "12", "16", "25a", "25b", "26", "27", "30", "31", "32a", "32b", "33"];
export function draw(shot, t, x) { const f = S[shot]; if (!f) throw new Error(`toy scene b: no shot "${shot}"`); return f(t, x); }
void spot; void tubePts; void mamaSkin;

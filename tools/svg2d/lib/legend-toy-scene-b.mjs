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
import { toyolHead } from "./folklore/cast/toyol.mjs";
import { foot, spot, SPOTS } from "./folklore/cast/ty-feet.mjs";
import { mamaSkin, blinkAt as momBlink } from "./folklore/cast/ty-mama-head.mjs";
import { mamaLying, mamaSit, MAMA_MOVES } from "./folklore/cast/ty-mama.mjs";
import { adi, adiAt, adiHead, limb, bag, ADI_MOVES, blinkAt as adiBlink } from "./folklore/cast/ty-adi.mjs";
import { path, sample, tubePts, LW, fillP, inkP, stroke, brush, clipped, rimIn } from "./folklore/cast/ty-adi-head.mjs";
import { makeMama, makeAdi } from "./folklore/base/people/toyol.mjs";
import { scene, camera } from "./folklore/base/figure.mjs";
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
  const t = st.t ?? 0, H = TH.room("FOOT", t, { ...st.house }), f = foot("front", { ...SPOTS.front, t, dots: 1, state: 0, rim: { side: 1, col: E.sunRim, a: .9 }, ...st.foot }), bw = V.FOOT.bowl, b = PR.bowl("mom", bw.x, bw.y, bw.w, { t }), c = PR.coinDrop({ from: [bw.x + 30, bw.y - 420], bowl: b, slot: 0, t, t0: st.coin0 ?? 0, dur: .3, settle: st.settle ?? 1, shine: .6 }), cv = PR.cover("FOOT", "mom", { open: { x: 900, y: 1010, w: 200, h: 200 }, ...st.cover });
  return cam(st, H.out + H.back + H.mid + cv.back + f.svg + (st.noCover ? "" : cv.front) + b.back + c.svg + b.front + (c.over ?? "") + H.front + H.light + sparkles(t, .8, 18));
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
  const c = H.at("crack"), e = st.eyes ?? 0; return cam(st, H.out + H.back + (e > 0 ? crackEyes(c.x, c.y + (st.eyeDy ?? 0), e, st.glint ?? 0, t) : "") + H.mid + scene(f.people, f.solids, camera({ ...m.cam, t })).svg + H.front + H.light);
}
// what listens in the crack: ONE red point, ONE silver glint, nothing else
function crackEyes(x, y, a, g, t) {
  const o = (r, s) => path(PR.oval(0, 0, r, r * .96, s, .05, 9)), st = (r, q) => `M${-r} 0L${-r * q} ${-r * q}L0 ${-r * 1.25}L${r * q} ${-r * q}L${r} 0L${r * q} ${r * q}L0 ${r * 1.25}L${-r * q} ${r * q}Z`;
  return `<g transform="translate(${R1(x)} ${R1(y)})"><g transform="translate(-9 0) scale(${R1(a * 10) / 10} 1)"><path d="${o(15, 3)}" fill="${mix(E.red, E.black, .62)}"/><path d="${o(9.5, 4)}" fill="${E.red}"/><path d="${o(3.4, 5)}" transform="translate(-2 -3)" fill="${E.redGlow}"/></g>` + (g > 0 ? `<g transform="translate(15 8)"><path d="${o(9, 6)}" fill="${M.silverD}" opacity="${R1(g * 10) / 10}"/><path d="${st(19 * g, .2)}" fill="${E.glint}"/></g>` : "") + "</g>";
}
// ---------------------------------------------------------------- 16 JARW: "No more."
const jarSolid = (id, x, y, w, h, svg, wz, foot3) => ({ id, z: (c) => c.z(foot3), svg: () => svg, sign: (p, c) => { const s = c.px(p); return Math.abs(s[0] - x) < w * .56 && s[1] > y && s[1] < y + h ? (c.z(p) > c.z(foot3) + wz ? 1 : -1) : 0; }, inside: () => 0 });
export function jarw(st = {}) {
  const t = st.t ?? 0, H = TH.room("JARW", t, { ...st.house }), J = { ...V.JARW.jar, ...st.jar };
  const mf = move("floor", () => MAMA_MOVES.floor({ a: mom(2) })), wd = move("wind", () => ADI_MOVES.wind({ a: kid() })); mom(2); kid();
  const f1 = mf.at({ t, ...st.floor }), f2 = wd.at({ t, ...st.wind }), c1 = camera({ ...mf.cam, t, ...st.momCam }), c2 = camera({ ...wd.cam, t, ...st.adiCam }), pt = f2.at(c2);
  f1.people[0].face = { ...f1.people[0].face, ...st.mom }; f2.people[0].face = { ...f2.people[0].face, ...st.adi }; const rim = { side: 1, col: E.sunRim, a: .7 }; f1.people[0].rim = rim; f2.people[0].rim = rim;
  const jx = pt.lid[0], jy = pt.lid[1], foot3 = [.98, 0, .5], j = PR.jar(jx, jy + J.h / 2 - 6, J.w, { h: J.h, lid: 1, string: st.string ?? 0, mode: "wind", pull: st.pull ? pt.string : undefined, t, rim }), so = [jarSolid("jar", jx, jy, J.w, J.h, j.svg, .1, foot3)];
  if (st.stone != null) { const [sx, sy] = pt.stone; so.push({ id: "stone", above: "jar", z: (c) => c.z(foot3) + .3, svg: () => PR.stone(sx, sy + 44, J.w * .72, { rim, shadow: st.stoneShadow ?? 0 }), sign: (p, c) => { const s = c.px(p); return Math.hypot((s[0] - sx) / 100, (s[1] - sy) / 60) < 1.1 ? 1 : 0; }, inside: () => 0 }); }
  return cam(st, H.out + H.back + H.mid + scene(f1.people, f1.solids, c1).svg + scene(f2.people, so, c2).svg + H.front + H.light);
}
// ---------------------------------------------------------------- 25a JETTY, 25b DEEP
export function jetty(st = {}) {
  const t = st.t ?? 0, Y = JT.jetty({ t, splash: st.splash ?? null }), m = move("hug", () => ADI_MOVES.hugKneel({ a: mom(.8), b: kid(), face: { expr: "laugh" }, faceB: { expr: "laugh" } })); mom(.8); kid();
  const f = m.at({ t: st.hugT ?? 3 }); for (const p of f.people) p.rim = { side: -1, col: E.sunRim, a: .9 };
  const j = st.jar ? PR.jar(st.jar.x, st.jar.y, st.jar.w ?? 150, { lid: 1, string: 1, stone: 1, tilt: st.jar.tilt ?? 0, shadow: 0, t }).svg : "";
  return cam(st, Y.back + (st.jarBehind ? j : "") + scene(f.people, f.solids, camera({ ...m.cam, t, ...st.view })).svg + (st.jarBehind ? "" : j) + Y.front);
}
export const deep = (st = {}) => cam(st, JT.deep({ t: st.t ?? 0, u: st.u ?? .5, bubbles: st.bubbles ?? 1, lastBubble: st.lastBubble ?? 0 }).svg);
// ---------------------------------------------------------------- 27 CRACK
export function crack(st = {}) {
  const t = st.t ?? 0, H = TH.room("CRACK", t, { ...st.house }), P = JT.porch({ t }), m = move("scrape", () => MAMA_MOVES.scrape({ a: mom(1.4) })); mom(1.4);
  const f = m.at({ t, scrape: 0, ...st.q }); f.people[0].face = { ...f.people[0].face, ...st.mom }; const c = camera({ ...m.cam, t, ...st.momCam }), g = scene(f.people, f.solids, c).svg, h = f.at(c).hand, id = uid("m"), cl = uid("c"), [px, py] = P.at.pot;
  const A = adiAt("crackEye", t, () => ({ ...V.CRACK.heads.adi, ...st.adiAt }), () => ({ ...st.adi }));
  const arm = st.inPot === 0 ? "" : `<clipPath id="${cl}"><path d="${path([[px - 104, py - 200, 1], [px + 104, py - 200, 1], [px + 104, py], [px + 60, py + 22], [px, py + 28], [px - 60, py + 22], [px - 104, py]])}"/></clipPath><g clip-path="url(#${cl})"><use href="#${id}"/></g>`;
  return cam(st, H.out + P.back + `<g id="${id}">${g}</g>` + P.stove + arm + P.front + H.back + H.mid + H.front + A.back + A.front + A.hands + H.light) + (h ? "" : "");
}
// ---------------------------------------------------------------- 30 EDGE
export function edge(st = {}) {
  const t = st.t ?? 0, H = TH.room("EDGE", t, { ...st.house }), W = V.EDGE, rim = { side: -1, col: E.moonRim, a: .9 };
  const mm = mamaLying("bed", { ...W.heads.mom, t, state: 1.3, expr: "asleep", ...st.mom }), mc = PR.cover("EDGE", "mom", { from: 228, ...st.momCover }), ac = PR.cover("EDGE", "adi", { ...st.cover });
  const F = foot("out", { ...SPOTS.out, t, rim, ...st.foot }), it = W.heads.toy, hd = toyolHead({ ...it, t, dark: .94, jaw: 0, glint: .8, ...st.toy });
  const arm = TK.reach({ from: st.armFrom ?? [1180, 1500], to: st.hand ?? [W.hand.x, W.hand.y], pose: "open", k: 330, ang: 192, bend: 1, side: 1, coat: .7, rim, lamp: null, owner: "toy.R", ...st.arm });
  return cam(st, H.out + H.back + H.mid + mm.back + mm.front + mc.back + mc.front + mm.hands + hd.back + hd.front + ac.back + arm.arm + (arm.hand.under ?? "") + F.svg + ac.front + (arm.hand.over ?? "") + H.front + H.light);
}
// ---------------------------------------------------------------- 31 CLOTH
export function cloth(st = {}) {
  const t = st.t ?? 0, H = TH.room("CLOTH", t, { ...st.house }), W = V.CLOTH.bowl, T = PR.table({ view: "above", x0: -40, x1: 1120, y0: 800, y1: 1702, n: 3 }), a = adi("slip", { u: st.u ?? 0, t, ...st.slip }), rim = { side: 1, col: E.moonRim, a: .8 };
  const b = PR.bowl("mom", W.x, W.y + 250, W.w, { t, rim, cloth: { u: clamp(a.at.lift) * .9, corner: 0, to: a.at.corner, full: false, smooth: st.smooth ?? 0 } }), c = a.at.coin;
  return cam(st, H.out + H.back + H.mid + T.svg + a.back + b.back + (c[2] ? PR.disk(c[0] - 8, c[1] - 8, 44, { sq: .9, shine: 1 }) : "") + a.front + b.front + a.hands + H.front + H.light);
}
// ---------------------------------------------------------------- 32b BOWLS from above
export function bowls(st = {}) {
  const t = st.t ?? 0, H = TH.room("BOWLS", t, { ...st.house }), T = PR.table({ view: "above", x0: -60, x1: 1140, y0: 640, y1: 1350, n: 4 }), rim = { side: 1, col: E.sunRim, a: .7 }; let s = H.out + H.back + H.mid + T.svg, hs = "";
  for (const [who, q] of [["adi", st.adi ?? {}], ["mom", st.mom ?? {}]]) { const W = who === "adi" ? V.BOWLS.bowlAdi : V.BOWLS.bowlMom, b = PR.bowl(who, W.x, W.y, W.w, { view: "above", coins: 1, shine: q.shine ?? 0, t, cloth: { u: q.u ?? 0, corner: q.corner ?? (who === "adi" ? 0 : 1), to: q.to } }); s += b.svg; if (q.hand) hs += q.hand(W); }
  return cam(st, s + hs + H.front + H.light);
}

// ================================================================ THE SHOTS
const push = (x, a = 1, b = 1.04, at = [540, 900]) => ({ z: lerp(a, b, x.u), at });
const S = {
  4(t, x) {
    const h = x.cues.hush, t0 = x.t0, ve = x.LINE.L04.voEnd;
    return mamaFace({ t, cam: push(x, 1, 1.05, [560, 960]), mom: { look: [-.95 * mv(t, t0 + .1, .1), -.35 * (1 - mv(t, t0 + .1, .1))], yaw: 12 - 14 * mv(t, t0 + .2, .38), hush: back(t, h - .05, .5, .03), expr: { from: "calmEyesOpen", to: "hush", u: mv(t, h, .35) }, talk: x.talk("L04", t), pitch: 5 * bump(t, ve + .06, .34), blink: Math.max(mv(t, t0 + .12, .06) * (1 - mv(t, t0 + .24, .1)), mv(t, ve + .1, .08) * (1 - mv(t, ve + .24, .1))) } });
  },
  "7a"(t, x) { const s = t - x.t0; return morn({ t: s, cam: push(x, 1, 1.04, [560, 800]), q: { up: .35 + .65 * back(t, x.t0 - .1, .6, .06), turn: eio((s - .1) / 1.5) }, shine: 1 - lin(t, x.t0, .5) }); },
  "7b"(t, x) { return footIn({ t, cam: push(x, 1.02, 1.05, [450, 1000]), coin0: x.cues.dot7 - .42, settle: .95 }); },
  10(t, x) {
    const s = t - x.t0, per = .72, ph = ((s + .3) / per) % 1, u = ph < .36 ? eio(ph / .36) : ph < .5 ? 1 : 1 - eio((ph - .5) / .42), bow = [330, 1330];
    const A = (q) => { const p = ((q - x.t0 + .3) / per) % 1, v = p < .36 ? eio(p / .36) : p < .5 ? 1 : 1 - eio((p - .5) / .42); return { yaw: 14 + 6 * v, pitch: 12 - 10 * v, roll: 4 * v, y: 930 + 10 * (1 - v), expr: { from: "chew", to: { name: "chew", mo: .1, mw: .95 }, u: clamp((v - .5) * 2) * (p < .5 ? 1 : 0) }, look: [.1, lerp(.7, .2, v)] }; };
    const a = { ...A(t), armL: { from: { to: [bow[0] - 40, 1196], pose: "pinch", aim: 40, el: [-.72, 1.36] }, to: { to: [312, 1022], pose: "pinch", aim: -62, el: [-.7, 1.3] }, u }, armR: { to: [bow[0] + 104, 1268], pose: "open", aim: 196, el: [.66, 1.36] } };
    return table({ t, cam: push(x, 1.02, 1.07, [500, 1000]), adi: (q) => (q === t ? a : A(q)), mom: { state: .8, expr: { from: "warm", to: "laugh", u: mv(t, x.t0 + .7, .35) * (1 - .6 * mv(t, x.t0 + 1.7, .4)) }, armR: "chin", roll: 6 + 2 * Math.sin(s * 3), look: [-.75, .1] }, bowls: [{ who: "adi", x: bow[0], y: 1332, w: 270, inside: "rice", eaten: .1 + .18 * x.u }],
      things: () => (u > .02 && (ph < .5) ? riceBit(lerp(bow[0] - 40, 312, u) - .12 * 240 * Math.sin(Math.PI * u), lerp(1196, 1022, u), 20) : "") });
  },
  26(t, x) {
    const p = x.cues.push26, ve = x.LINE.L21.voEnd, u = mv(t, p, .75), bx = lerp(700, 372, u), s = t - x.t0;
    return table({ t, cam: push(x, 1.03, 1.08, [500, 1000]), bowls: [{ who: "mom", x: bx, y: 1332, w: 230, inside: "little" }],
      mom: { state: 1.4, expr: "kindLie", talk: x.talk("L21", t), look: [-.9, lerp(.7, 0, mv(t, p + .3, .15))], yaw: -25 - 5 * mv(t, p + .35, .4), roll: -4 * mv(t, p + .5, .4), lean: -7 * u + 5 * mv(t, ve + .05, .5), armL: { from: { to: [bx + 98, 1290], pose: "touch", aim: 176 }, to: "rest", u: mv(t, ve - .1, .55) }, armR: "rest" },
      adi: (q) => ({ expr: { from: "calm", to: "worried", u: mv(q, ve - .1, .35) }, look: [lerp(.75, .85, mv(q, ve - .1, .12)), lerp(.75, -.35, mv(q, ve - .1, .12))], yaw: 24 + 14 * mv(q, ve, .35), pitch: 10 - 14 * mv(q, ve, .35), armL: "rest", armR: "rest" }) });
  },
  "32a"(t, x) {
    const s = t - x.t0, sit = 1 - back(t, x.t0 - .25, .62, .1), w = mv(t, x.t0 + .55, .4);
    return table({ t, cam: push(x, 1.02, 1.05, [540, 1000]), bowls: [{ who: "adi", x: 330, y: 1332, w: 240, cloth: 0 }, { who: "mom", x: 750, y: 1332, w: 240, cloth: 0 }],
      mom: { state: 1, y: 800 - 90 * sit, expr: { from: "laugh", to: "warm", u: mv(t, x.t0 + .5, .3) }, look: [lerp(-.8, -.1, w), lerp(0, .7, w)], yaw: -25, pitch: 6 * w, roll: 3 * Math.sin(s * 5), armL: "rest", armR: "rest" },
      adi: (q) => { const v = mv(q, x.t0 + .45, .4), z = 1 - back(q, x.t0 - .18, .62, .12); return { y: 930 - 100 * z, expr: { from: "laugh", to: "secretSmile", u: mv(q, x.t0 + .45, .3) }, look: [lerp(.8, .1, v), lerp(-.3, .7, v)], yaw: 28, pitch: 8 * v, armL: "rest", armR: "rest" }; } });
  },
  33(t, x) {
    const a = x.cues.look33, b = x.cues.away33;
    return table({ t, cam: push(x, 1.35, 1.4, [540, 940]), bowls: [{ who: "adi", x: 330, y: 1332, w: 240, coins: 1 }, { who: "mom", x: 750, y: 1332, w: 240, coins: 1 }],
      mom: { state: 1, expr: { from: { from: "warm", to: "secret", u: mv(t, a + .1, .35) }, to: "lookAway", u: mv(t, b, .3) }, look: [keys(t, [[a, -.1], [a + .12, -.85], [b, -.85], [b + .12, .85]]), keys(t, [[a, .75], [a + .12, .1], [b, .1], [b + .12, .3]])], yaw: keys(t, [[a + .08, -20], [a + .5, -28], [b + .1, -28], [b + .55, 30]]), pitch: keys(t, [[a + .08, 10], [a + .45, 0]]), blink: Math.max(momBlink(t, 4), bump(t, b + .08, .26)) },
      adi: (q) => ({ expr: { from: { from: "calm", to: "secretSmile", u: mv(q, a + .12, .35) }, to: "lookAway", u: mv(q, b + .05, .3) }, look: [keys(q, [[a, .1], [a + .12, .85], [b + .05, .85], [b + .17, -.85]]), keys(q, [[a, .8], [a + .12, -.35], [b + .05, -.35], [b + .17, .3]])], yaw: keys(q, [[a + .1, 18], [a + .5, 32], [b + .15, 32], [b + .6, -30]]), pitch: keys(q, [[a + .1, 10], [a + .45, -4]]), armL: "rest", armR: "rest" }) });
  },
  12(t, x) {
    const L = x.LINE.L11, too = x.word("L11", 5), e = x.cues.crackEyes, s = t - x.t0, lk = mv(t, L.at - .16, .4);
    return hands({ t: s + 1, cam: push(x, 1, 1.05, [545, 1000]), q: { rub: keys(t, [[x.t0, 1], [x.t0 + .1, 0], [L.at + .2, 0], [L.at + .5, .55], [e, .55], [e + .3, 0]]), blow: mv(t, x.t0 + .05, .22) * (1 - mv(t, L.at - .2, .3)), look: lk },
      adi: { expr: { from: { name: "breatheOut", open: .4 }, to: "worried", u: mv(t, L.at - .2, .25) }, talk: x.talk("L11", t), look: [.7, lerp(.6, -.65, mv(t, L.at - .25, .1))] }, mom: { expr: { from: "weak", to: "kindLie", u: mv(t, too - .1, .4) }, look: [-.7, .3] }, eyes: mv(t, e - .02, .12), glint: back(t, e + .1, .3, .3) });
  },
  16(t, x) {
    const [w0, w1] = x.cues.wind, on = x.cues.stoneOn, L = x.LINE.L14, w = clamp((t - w0) / (w1 - w0 - .25)), pl = mv(t, w1 - .28, .2) * (1 - mv(t, w1 + .02, .12)), dn = mv(t, w1, .22), st = t < w1 + .14 ? null : lin(t, w1 + .16, on - w1 - .16);
    return jarw({ t, cam: push(x, 1.06, 1.12, [600, 1240]), string: Math.max(.001, .92 * w + .08 * pl), wind: { wind: 3 * w, pull: pl, down: dn, stone: st }, stone: st === null ? 0 : st,
      floor: { shake: mv(t, L.at, .15) * (1 - mv(t, L.voEnd, .2)), tired: mv(t, on - .1, .4) }, mom: { talk: x.talk("L14", t), look: [-.8, .1] }, adi: { expr: t < on ? "brave" : "worried", ...(t > on ? { look: [.9, -.1] } : {}) } });
  },
  "25a"(t, x) {
    const sp = x.cues.splash, u = clamp((t - x.t0) / (sp - x.t0)), h = x.cues.hug;
    return jetty({ t, cam: push(x, 1.04, 1.1, [540, 1050]), splash: t > sp ? sp : null, jar: t < sp ? { x: lerp(800, 905, u), y: 1150 + 110 * u * u - 20 * Math.sin(Math.PI * u), tilt: 24 * u, w: 150 } : null, hugT: 1.2 + 1.5 * (t - h + .35) });
  },
  "25b"(t, x) { const lb = x.cues.lastBubble; return deep({ t, u: lerp(.12, .8, x.u), bubbles: 1 - lin(t, x.t0 + .1, .65), lastBubble: lin(t, lb, (x.t1 - lb) * 1.15), cam: push(x, 1, 1.04) }); },
  27(t, x) {
    const [a, b] = x.cues.scrape, c = x.cues.cough27, li = mv(t, b, .35) * (1 - mv(t, b + .75, .3)), L = x.LINE.L22;
    return crack({ t, cam: push(x, 1, 1.05, [600, 950]), q: { t, scrape: 1 - mv(t, b - .05, .2), lick: li, cough: back(t, c - .12, .3, .08) }, inPot: li > .08 || t > c - .1 ? 0 : 1, adi: { expr: { from: "worried", to: "sadEyesFull", u: mv(t, L.at + .1, .7) }, look: [.8, .25] } });
  },
  30(t, x) {
    const C = x.cues, [a0, a1] = C.out30, bk = C.back30, co = C.cough30, [b0, b1] = C.out30b, tk = C.take30, u = t < bk ? .8 * mv(t, a0, a1 - a0) : t < b0 ? .8 * (1 - mv(t, bk, .14)) : mv(t, b0, b1 - b0);
    const j = Math.max(0, Math.sin((t - co) * 13)) * (t > co && t < co + .5 ? 1 : 0), cu = mv(t, tk, .5);
    return edge({ t, cam: push(x, 1, 1.05, [560, 1150]), foot: { out: u, curl: t < bk ? .1 : .8 * mv(t, b0 + .3, .5) * (1 - .3 * cu) }, mom: { expr: t > co - .05 && t < co + .55 ? "cough" : "asleep", y: 700 - 9 * j }, arm: { poseTo: "hold", u: cu }, hand: [lerp(760, 600, cu), lerp(1310, 1290, cu)] });
  },
  31(t, x) {
    const C = x.cues, u = keys(t, [[x.t0, 0], [C.slip, .43], [C.slip + .2, .56], [C.smooth, .69], [x.t1, .97]]);
    return cloth({ t, cam: push(x, 1, 1.05, [560, 1180]), u, smooth: mv(t, C.smooth, .4) });
  },
  "32b"(t, x) {
    const h = x.cues.hers32, g = x.cues.his32;
    return bowls({ t, cam: push(x, 1, 1.04, [540, 1010]), mom: { u: lin(t, h - .22, .55), shine: bump(t, h + .1, .5) }, adi: { u: lin(t, g - .22, .55), shine: bump(t, g + .1, .5) } });
  },
};
// a small lump of rice between his fingers
const riceBit = (x, y, r) => { const P = PR.oval(x, y, r, r * .8, 5, .1, 9); return `<path d="${path(P)}" fill="${M.rice}" stroke="${E.ink}" stroke-width="4"/><path d="M${R1(x - r * .4)} ${R1(y)}l6 -3M${R1(x + r * .1)} ${R1(y + r * .3)}l6 2" stroke="${M.riceD}" stroke-width="3" stroke-linecap="round"/>`; };
export const shotIds = ["4", "7a", "7b", "10", "12", "16", "25a", "25b", "26", "27", "30", "31", "32a", "32b", "33"];
export function draw(shot, t, x) { const f = S[shot]; if (!f) throw new Error(`toy scene b: no shot "${shot}"`); return f(t, x); }
void spot; void tubePts; void mamaSkin;

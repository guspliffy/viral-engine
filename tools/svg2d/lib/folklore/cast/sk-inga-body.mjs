// The Selkie's skin: INGA'S BODIES (P1, 22 Dec 2026). Truth: key-I7 (bed), key-I1 (arms on the quilt), key-I4 (kneels at the tub). Mustard wool nightgown, laced neck, one brown patch on her right upper sleeve, long sleeves, bare feet.
// ============================== USAGE ==============================
//   import { ingaHead, ingaBody, ingaWrist } from "./sk-inga.mjs";      per frame: SK.resetIds(); SK.mood(..)
//   const b = ingaBody(pose, st), h = ingaHead({ ...b.at.headAt, expr, look, talk, blink, t, seed });      ORDER: h.back  b.back  b.front  h.front  b.hands
//   st (all poses)   x, y = HER HEAD'S CENTRE at rest, k = px per hh: spread SP.VIEWS[..].heads.inga in. yaw / roll / pitch = the head's (each pose has its default). flip: true = the body mirrored (faces screen left; by itself when yaw < 0).
//        head: { dx, dy (hh), yaw, roll, pitch } = the head moves on a still body (nods, turns); the neck follows.      lean deg (+ clockwise, about the hips), breath 0..1 (default: her own slow breath from t), t, seed, sh 0..1 shoulders up, wet 0..1
//        handL, handR = [x, y] targets on screen for the hand that is screen LEFT / RIGHT (its grip point lands exactly); poseL, poseR = a name of sk-hands (default by pose); angL, angR; hideL, hideR; armL / armR: { ...limb overrides }
//        lt 1 | -1 light from screen left | right.      rim { side, col, a } one light edge on the shoulders
//   -> { back, front, hands, handsBack (an arm that goes BEHIND the other person: "bed" up, "sea"; else ""), at: { neck, headAt { x, y, k, yaw, roll, pitch, bodyYaw, wet, lie, float }, shoulderL, shoulderR, handL, handR, miss } }
// POSES (x, y = VIEWS head point; extra numbers in st)
//   bed       BED: lies, seen from the side. front = shoulder, collar, chest (the quilt goes over it), hands = over the quilt. arms: "hidden" | "hem" (both mittens hold the quilt's edge: hem = its y in px, 1400) | "onQuilt" (key-I1) | "up" (round a neck:
//             handL = far hand, handR = near hand; up 0..1 from onQuilt) | "reach" (the same from UNDER the quilt: the near arm lies in front, the quilt covers it; up 0 looks like "hidden")
//   pillow    PILLOWFACE, EYES, LULL, DADBED, CHEEK: 3/4 bust lying; arms: "hidden" | "hem" | "onQuilt"
//   rimTop    TUB: from above, kneels at the rim: handL lies on it, handR = the counting finger (finger tip on the target); tap 0..1 (lifts and lands), lay 0..1 (her head goes down on her arm)
//   under     UNDER, HEAD: bust under water, gown and sleeves float, the near arm hangs free          rim   RIM 13b: bust behind the rim, both hands on it: rimY px (1450), rise 0..1 (0 = under water, 1 = up)
//   bust      GLASS, ANSWER, LOOKUP: head and shoulders, arms down (or targets)                        behind   NAIL: head and shoulders from behind, yaw 150
//   stand     ROOM: whole figure, k 160, soles 3.3 hh under the head centre; up 1..0 = arms in the roof .. down; tiptoe 0..1 (= up)
//   pull      PULL: from behind, arms up in the gap, looks over her shoulder; pull 0..1 = the whole body goes down with the hide (hands too; they are also in at)
//   drag      RIM 18b: both hands on a heavy flipper at screen right (handL, handR), pull 0..1 leans back
//   nose      NOSE: profile bust, both hands on the rim (rimY 1430)
//   carried   GLIDE: lies in the crook of a big arm (draw that arm between b.front and b.hands); lips 0..1 = finger to her lips
//   sea       DEEP: sits in the arm; waterY px (default 1560): her wet gown ends there, spread on the water; handR = on the grey shoulder
//   ingaWrist({ x, y (the wrist), ang -62 (forearm's direction), k 500, pose "relax", u, to, wet, t }) -> { svg, back (forearm), hand, at }      WRIST 25b
// Weight at k 330: body 12-22 KB. Limb logs: "inga.L", "inga.R" ...
// ===================================================================
import * as LD from "../../legend-sk-look.mjs";
import { logLeg } from "../../limbs.mjs";
import { arm, limb, hand, path, sample, tubePts, ink, taperLine, form, f1, D, mixc, ease, ss, mid, lineW, rotP } from "./sk-hands.mjs";
import { neckTopOf, mouthOf } from "./sk-inga-head.mjs";
const { clamp, lerp, hash, INK } = LD, TAU = Math.PI * 2;
// in the blue moods the gown turns violet: its shade goes with it
const cols = (st) => { const M = LD.M, w = clamp(st.wet ?? 0), ch = (i) => parseInt(M.gown.slice(i, i + 2), 16), v = clamp((ch(5) / Math.max(1, ch(1)) - .5) / .4), gs = mixc(M.gownS, mixc(M.gown, "#1d1f5c", .52), v); return { gown: { f: mixc(M.gown, gs, .42 * w), s: mixc(gs, INK, .22 * w), l: mixc(M.gownL, M.wet, .3 * w) }, skin: { f: M.skin, s: M.skinS }, patch: M.patch, patchS: mixc(M.patch, INK, .35), stitch: M.stitch, lace: mixc(M.gownS, INK, .45), wet: M.wet, w }; };
const fill = (P, c, op) => `<path d="${path(P)}" fill="${c}"${op ? ` opacity="${op}"` : ""}/>`;

// the frame of one body: hh around the head's rest centre -> px; f mirrors; lean turns everything under the neck about the hips
function rig(st, d = {}) {
  const k = st.k ?? 330, yaw = st.yaw ?? d.yaw ?? 30, f = st.flip ?? yaw < 0 ? -1 : 1, t = st.t ?? 0, lean = (st.lean ?? 0) * f, hip = d.hip ?? [0, 2.1], br = (st.breath ?? .5 + .5 * Math.sin(TAU * t / 3.6 + (st.seed ?? 1))), sh = st.sh ?? 0, off = d.off ?? [0, 0];
  const q = ([x, y, c]) => { const g = Math.exp(-((x / .8) ** 2) - ((y - .95) / .45) ** 2), yy = y - g * (.014 * br + .07 * sh), r = lean ? rotP([x - hip[0], yy - hip[1]], lean) : [x - hip[0], yy - hip[1]]; return [st.x + (r[0] + hip[0] + off[0]) * f * k, st.y + (r[1] + hip[1] + off[1]) * k, ...(c ? [1] : [])]; };
  const h = st.head ?? {}, hc = q([0, 0]), hd = { x: hc[0] + (h.dx ?? 0) * k, y: hc[1] + (h.dy ?? 0) * k, k, yaw: h.yaw ?? yaw, roll: h.roll ?? (st.roll ?? d.roll ?? 0) + (st.lean ?? 0) * .6, pitch: h.pitch ?? st.pitch ?? d.pitch ?? 0, bodyYaw: d.bodyYaw !== undefined ? d.bodyYaw * f : yaw, wet: st.wet ?? 0, ...(d.lie ? { lie: true } : {}), ...(d.float ? { float: st.float ?? d.float } : {}) };
  return { st, k, f, t, q, Q: (L) => L.map(q), c: cols(st), w: st.w ?? lineW(k), lt: st.lt ?? 1, hd, small: k < 190, seed: st.seed ?? 1, br };
}
const F = (R, P, c, inside = "", o = {}) => form(P, c, inside, { k: R.k, w: R.w, lt: R.lt, q: .06, ...o });
const fold = (R, P, w = .55, col) => taperLine(R.Q(P), R.w * w, { col: col ?? R.c.lace, a: .25, b: .5 });
const soft = (R, P, op = .6) => fill(R.Q(P), R.c.gown.s, op);
// wool: a few short marks in the cloth's own frame
const wool = (R, x0, y0, x1, y1, n, seed = 1) => { if (R.small) return ""; const d = ["", ""]; for (let i = 0; i < n * 2; i++) { const x = lerp(x0, x1, hash(seed + i * 3.1)), y = lerp(y0, y1, hash(seed + i * 5.7)), a = .5 + hash(i * 2.3 + seed), l = .03 + .03 * hash(i * 9.1), p = R.q([x, y]), q = R.q([x + l * Math.cos(a), y + l * Math.sin(a)]); d[i % 3 ? 0 : 1] += `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; } return d.map((v, i) => `<path d="${v}" fill="none" stroke="${i ? R.c.gown.l : R.c.gown.s}" stroke-width="${f1(R.w * .4)}" stroke-linecap="round" opacity=".7"/>`).join(""); };
// the neck: out of the collar up into this head; one shade under the chin
function neck(R, base, wB = .15, wT = .115) {
  const a = neckTopOf(R.hd), b = R.q(base), C = [mid(a, b, -.12), mid(a, b, .3), mid(a, b, .7), b], P = tubePts(sample(C, 2), (s) => lerp(wT, wB, s * s) * R.k, { tip: false }), s = R.lt;
  const n = [-(b[1] - a[1]), b[0] - a[0]], l = Math.hypot(...n) || 1, u = (v, d) => { const m = mid(a, b, v); return [m[0] + n[0] / l * d * R.k, m[1] + n[1] / l * d * R.k]; };
  return F(R, P, R.c.skin, fill([u(-.2, .2), u(-.2, -.2), u(.38, -.2), u(.62, -.04 * s), u(.5, .2)], R.c.skin.s, .75), { q: .03 });
}
// the laced slit at the neck: p0 top, p1 bottom (hh)
function lacing(R, p0, p1, s = 1) {
  const L = (u, v) => [lerp(p0[0], p1[0], u) - v * (p1[1] - p0[1]) * .9, lerp(p0[1], p1[1], u) + v * (p1[0] - p0[0]) * .9], c = R.c, X = (a, b, w = .5) => taperLine(R.Q([a, mid(a, b), b]), R.w * w, { col: c.stitch, a: .05, b: .05 });
  if (R.small) return taperLine(R.Q([p0, mid(p0, p1), p1]), R.w * .7, { col: c.lace });
  const e = L(.5, 0), z = (dx, dy) => [e[0] + dx * s, e[1] + dy * s];
  return fill(R.Q([L(-.12, -.16), L(.5, -.075), L(1, 0), L(.5, .075), L(-.12, .16)]), R.c.skin.s) + ink(path(R.Q([L(-.05, -.16), L(.5, -.075), L(1, 0), L(.5, .075), L(-.05, .16)]), false), R.w * .5, { swell: 0 })
    + X(L(.1, -.2), L(.42, .15)) + X(L(.1, .2), L(.42, -.15)) + [[-1, .055], [1, .06]].map(([d, y]) => ink(path(R.Q([e, z(d * .05, -.035), z(d * .085, .0), z(d * .045, .02)]), true), R.w * .42, { col: c.lace, swell: 0 }) + taperLine(R.Q([e, z(d * .03, .05), z(d * .045, y + .05)]), R.w * .5, { col: c.lace, a: .02 })).join("");
}
// the patch: a brown rag with a frayed corner and cross stitches; o = [x, y] px, a = its angle deg, s = half size px
function patch(R, o, a, s) {
  const T = ([x, y]) => { const r = rotP([x * s, y * s], a); return [o[0] + r[0], o[1] + r[1]]; }, P = [[-1, -.88, 1], [-.1, -1, 0], [.95, -.9, 1], [1.02, .1, 0], [.88, .95, 1], [0, .9, 0], [-.92, 1, 1], [-.98, 0, 0]].map(([x, y, c]) => [...T([x, y]), ...(c ? [1] : [])]);
  let z = fill(P, R.c.patch) + fill([T([-1, 1]), T([-.94, .3]), T([.2, .5]), T([.9, -.1]), T([.88, .95])], R.c.patchS, .55) + (R.small ? "" : [[-.5, -.4], [.1, -.55], [-.3, .15], [.35, .1]].map(([x, y]) => taperLine([T([x, y]), T([x + .2, y + .06]), T([x + .42, y])], R.w * .4, { col: R.c.patchS })).join("")) + ink(path(P), R.w * .55, { swell: 0 });
  const st = [[-.5, -.95, 0], [.3, -.96, 0], [1, -.45, 1], [.96, .45, 1], [.4, .93, 0], [-.4, .95, 0], [-.96, .5, 1], [-1, -.4, 1]];
  let d = ""; for (const [x, y] of R.small ? st.filter((_, i) => i % 2) : st) for (const [a0, b0] of [[-1, -1], [-1, 1]].slice(0, R.small ? 1 : 2)) { const p = T([x + a0 * .16, y + b0 * .2]), q = T([x - a0 * .16, y - b0 * .2]); d += `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; }
  z += `<path d="${d}" fill="none" stroke="${R.c.stitch}" stroke-width="${f1(R.w * .42)}" stroke-linecap="round"/>`;
  return z;
}
// one sleeved arm. S = shoulder (hh), side "L" | "R" = screen side; o: to (px), pose, ang, by, bend, l, patch, layer; joint = how the sleeve grows out of the gown: [a point toward the neck (hh), half width there, half width at the shoulder]
function sleeveArm(R, tag, S, o) {
  const s = R.q(S), side = o.side ?? (o.to[0] >= s[0] ? 1 : -1), wd = o.wide ?? 1, wv = R.st.float || o.floaty ? .02 * Math.sin(R.t * 1.4 + (tag === "L" ? 0 : 2)) : 0;
  const cuff = (c) => taperLine(c.arc(.075), R.w * .55, { col: R.c.lace, a: .05, b: .05 }) + dash(R, c.arc(.105)) + (R.small ? "" : `<path d="${[-.6, -.1, .4].map((v) => { const p = c.at(.02, v), q = c.at(.055, v + .1); return `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; }).join("")}" fill="none" stroke="${R.c.gown.s}" stroke-width="${f1(R.w * .4)}"/>` + taperLine([c.at(.2, .7), c.at(.26, .2), c.at(.24, -.25)], R.w * .5, { col: R.c.gown.s }));
  const A = limb({ from: s, k: R.k, size: "child", w: R.w, lt: R.lt, skin: R.c.skin, l: o.l, bend: o.bend ?? side, elbow: o.elbow ? R.q(o.elbow) : undefined, owner: o.log === false ? null : `inga.${tag}`, sleeve: { ...R.c.gown, up: [.15 * wd, .17 * wd, .165 * wd], fore: [.165 * wd, .16 * wd, .15 * wd + wv, .145 * wd + wv], bulge: .035, patch: o.cuffPatch ?? .3, cuff }, hand: { pose: o.pose ?? "rest", to: o.mix, u: o.u, grip: o.to, by: o.by, ang: o.ang, side, bendMax: o.bendMax ?? 55, holds: o.holds, touch: o.touch, stub: o.fistOnly ? 0 : undefined } });
  let j = ""; if (o.joint) { const [n, w0, w1] = o.joint, a = R.q(n), E = mid(s, A.elbow, .16), P = tubePts(sample([a, mid(a, s), s, E], 2), (u) => lerp(w0, w1, u) * R.k - R.w * .3, { tip: true }); j = fill(P, R.c.gown.f); }
  if (o.patch) { const p = mid(s, A.elbow, o.patchAt ?? .52), a = Math.atan2(A.elbow[1] - s[1], A.elbow[0] - s[0]) / D - 90; j += patch(R, p, a + 7, (o.patchS ?? .085) * R.k); }
  if (!R.small && o.crook !== false) { const m = mid(s, A.elbow, .8), d = Math.atan2(A.elbow[1] - s[1], A.elbow[0] - s[0]), n = [Math.sin(d), -Math.cos(d)], z = R.k * .1; j += taperLine([[m[0] + n[0] * z, m[1] + n[1] * z], [m[0] + n[0] * z * .2, m[1] + n[1] * z * .2 - z * .2], [m[0] - n[0] * z * .5, m[1] - n[1] * z * .5]], R.w * .5, { col: R.c.lace }); }
  return { arm: A.arm + j, hand: o.fistOnly ? A.bare : A.hand, all: A.arm + j + A.hand, at: A.at, elbow: A.elbow, miss: A.miss, dir: A.dir };
}
const mirrorLR = (R) => R.f < 0;
// wishes for the two hands, by SCREEN side; near = the pose's own left (before the mirror)
const wish = (R, own, def, pose) => { const s = own === "near" ? (mirrorLR(R) ? "R" : "L") : (mirrorLR(R) ? "L" : "R"), st = R.st; return { tag: s, to: st[`hand${s}`] ?? R.q(def), pose: st[`pose${s}`] ?? pose, ang: st[`ang${s}`], hide: st[`hide${s}`], given: !!st[`hand${s}`], ...(st[`arm${s}`] ?? {}) }; };
const pack = (R, o, near, far, neckP) => { const L = mirrorLR(R) ? far : near, Rr = mirrorLR(R) ? near : far; return { back: "", front: "", hands: "", handsBack: "", ...o, at: { neck: R.q(neckP ?? [0, .62]), headAt: R.hd, shoulderL: R.q(mirrorLR(R) ? (o.sF ?? [.44, .86]) : (o.sN ?? [-.47, .88])), shoulderR: R.q(mirrorLR(R) ? (o.sN ?? [-.47, .88]) : (o.sF ?? [.44, .86])), handL: L?.at.grip, handR: Rr?.at.grip, palmL: L?.at.palm, palmR: Rr?.at.palm, hands: { L: L?.at, R: Rr?.at }, miss: Math.max(near?.miss ?? 0, far?.miss ?? 0), ...(o.at ?? {}) } }; };
const dash = (R, L, o = {}) => R.small ? "" : `<path d="${path(L, false)}" fill="none" stroke="${R.c.stitch}" stroke-width="${f1(R.w * .5)}" stroke-dasharray="${f1(.032 * R.k)} ${f1(.026 * R.k)}" stroke-linecap="round" opacity="${o.op ?? .85}"/>`;
const collar = (R, P, w = .034) => { const p = R.Q(P), lo = R.Q(P.map(([x, y], i) => [x * 1.04 + (i === 0 ? -.02 : i === P.length - 1 ? .02 : 0), y + w * 1.5 * (i === 0 || i === P.length - 1 ? .5 : 1)])); return fill([...p, ...lo.slice().reverse()], R.c.gown.l, .8) + taperLine(lo, R.w * .55, { col: R.c.lace, a: .05, b: .05 }) + dash(R, R.Q(P.map(([x, y], i) => [x * 1.08 + (i === 0 ? -.035 : i === P.length - 1 ? .035 : 0), y + w * 2.4 * (i === 0 || i === P.length - 1 ? .5 : 1)]))) + ink(path(p, false), R.w * .9); };
// the inside of the collar behind the neck
const nape = (R, P) => F(R, R.Q(P), { f: mixc(R.c.gown.s, INK, .25) });
const wetMarks = (R, L) => R.c.w < .1 || R.small ? "" : L.map(([x, y, l], i) => { const s = Math.sin(R.t * 2 + i) * .012; return taperLine(R.Q([[x, y], [x + s, y + l * .5], [x + .01, y + l]]), R.w * .7, { col: R.c.wet, op: .55 * R.c.w }); }).join("");
const rimOf = (R, L) => { const r = R.st.rim; if (!r || !r.a) return ""; const g = L.filter((P) => (R.q(P[1])[0] - R.st.x) * (r.side ?? 1) > 0); return g.map((P) => taperLine(R.Q(P), Math.max(4, .012 * R.k) * 1.3, { col: r.col ?? LD.E.rim, op: r.a })).join(""); };

// ---------- the 3/4 bust (faces screen right): near shoulder = pose's left
const TORSO = [[-.18, .6], [-.31, .655], [-.46, .735], [-.555, .88], [-.52, 1.15], [-.5, 1.5], [-.54, 2.0], [-.6, 2.7], [0, 2.78], [.56, 2.7], [.48, 2.0], [.43, 1.5], [.44, 1.15], [.485, .87], [.41, .725], [.29, .65], [.2, .6], [.05, .71]];
function torso34(R, o = {}) {
  const fl = R.st.float ?? o.float ?? 0, t = R.t, P = TORSO.map(([x, y]) => { const v = clamp((y - 1.2) / 1.4) * fl; return [x * (1 + .35 * v) + .05 * v * Math.sin(t * 1.3 + y * 2.4 + (x > 0 ? 1.4 : 0)), y - .06 * v * Math.sin(t * 1.1 + x * 3)]; }).map((p) => (o.cut ? [p[0], Math.min(p[1], o.cut)] : p));
  const inside = soft(R, [[.4, .98], [.3, 1.2], [.26, 1.7], [.34, 2.8], [.7, 2.8], [.62, 1.0]], .75) + soft(R, [[-.6, 1.0], [-.43, 1.12], [-.39, 1.45], [-.45, 2.2], [-.6, 2.2]], .5) + wool(R, -.35, .85, .3, 1.9, 12, 3) + fold(R, [[-.12, .98], [-.1, 1.3], [-.16, 1.75]]) + fold(R, [[.16, 1.05], [.14, 1.45], [.2, 1.95]]) + fold(R, [[-.34, .86], [-.27, .97], [-.24, 1.12]], .5) + wetMarks(R, [[-.22, .9, .35], [.05, 1.15, .4], [.27, .95, .3], [-.38, 1.3, .3]]);
  return nape(R, [[-.19, .62], [-.12, .555], [.03, .535], [.15, .555], [.21, .62], [.05, .74]]) + neck(R, [.01, .68]) + F(R, R.Q(P), R.c.gown, inside, { open: [0, 16] }) + collar(R, [[-.18, .6], [-.08, .675], [.05, .715], [.14, .68], [.2, .6]]) + lacing(R, [.055, .74], [.065, .92]) + rimOf(R, [[[-.33, .68], [-.46, .755], [-.535, .88]], [[.3, .675], [.405, .745], [.465, .87]]]);
}
const N34 = { S: [-.44, .89], j: [[-.24, .785], .095, .137] }, F34 = { S: [.385, .88], j: [[.2, .785], .09, .135] };
const P = {
  // ---------- BED: from the side, on her back, chest line to screen right (key-I7)
  bed(st) {
    const R = rig({ ...st, lean: 0 }, { yaw: 85, roll: -38, lie: true, bodyYaw: 85 }), under = st.arms === "reach", a = under ? "up" : st.arms ?? "hidden", B = R.br * .02;
    const pts = [[.1, .47], [.14, .6], [.2, .76], [.36, .9], [.7, 1.1], [1.3, 1.25], [2.1, 1.3], [2.1, .52], [1.5, .34 - B], [1.05, .235 - B], [.8, .2 - B * .7], [.6, .2], [.475, .2], [.36, .35]];
    const inside = soft(R, [[.2, .62], [.38, .72], [.62, .84], [1.1, .95], [2.1, 1.0], [2.1, 1.3], [.7, 1.1], [.2, .8]], .85) + wool(R, .3, .4, 1.3, .8, 12, 5) + fold(R, [[.42, .43], [.55, .5], [.6, .62]], .5) + fold(R, [[.95, .32], [.98, .5], [.92, .7]]) + fold(R, [[.3, .5], [.36, .62], [.47, .74]], .6);
    const body = nape(R, [[.1, .5], [.09, .4], [.2, .22], [.36, .1], [.5, .2], [.38, .4], [.24, .48]]) + neck(R, [.31, .34], .175, .13) + F(R, R.Q(pts), R.c.gown, inside, { open: [0, 13] }) + collar(R, [[.115, .475], [.23, .45], [.36, .36], [.44, .28], [.49, .2]]) + lacing(R, [.5, .285], [.68, .31]) + rimOf(R, [[[.6, .225], [.8, .225], [1.05, .255]]]);
    // the near shoulder: a round of sleeve that lies on the pillow side, with the patch
    const Sh = [.36, .64], u = a === "up" ? ease(st.up ?? 1) : 0; let front = body, hands = "", handsBack = "", near, far;
    const stump = () => F(R, R.Q([[.2, .5], [.34, .46], [.5, .53], [.62, .68], [.78, .9], [.74, 1.06], [.56, 1.08], [.36, .96], [.2, .78], [.15, .62]]), R.c.gown, soft(R, [[.16, .7], [.34, .84], [.6, .98], [.78, .95], [.7, 1.1], [.36, 1.0]], .8) + fold(R, [[.28, .53], [.4, .58], [.5, .68]], .5), { open: [2, 9] }) + patch(R, R.q([.42, .7]), 18, .092 * R.k);
    if (a === "hidden" || a === "hem") {
      front += stump();
      if (a === "hem") { const y = st.hem ?? 1400, w = Math.sin(R.t * .9) * .006 * R.k; for (const [i, x] of [[0, .98], [1, .66]]) { const p = [R.q([x, 0])[0], y + (i ? 0 : -.02 * R.k)], Ar = arm({ from: [p[0] - .05 * R.k, p[1] + .95 * R.k], to: [p[0], p[1] - .05 * R.k], elbow: [p[0] - .04 * R.k, p[1] + .5 * R.k], k: R.k, w: R.w, lt: R.lt, skin: R.c.skin, l: [.5, .55], sleeve: { ...R.c.gown, up: [.14, .15, .15], fore: [.15, .145, .14, .135], bulge: .02 } }); front += Ar.svg; hands += hand("closeOn", { x: p[0], y: p[1] - .055 * R.k + w * (i ? 1 : -1), ang: 84, k: R.k, size: "child", skin: R.c.skin, w: R.w, lt: R.lt, stub: 0, side: 1, owner: `inga.${i ? "R" : "L"}`, holds: "quilt", cover: "the quilt's hem lies over the wrist" }).svg; } }
    } else {
      const tN = under ? [1.25, 1.02] : [1.32, .86], tF = under ? [1.3, .8] : [1.3, .5], nT = st.handR && a === "up" ? st.handR : R.q([1.75, -.35]), fT = st.handL && a === "up" ? st.handL : R.q([1.8, -.6]), go = (p, q) => { const b = R.q(p), e = ease(u); return [lerp(b[0], q[0], e), lerp(b[1], q[1], e) - Math.sin(e * Math.PI) * .12 * R.k]; }, own = (s, p) => st[`hand${s}`] ?? R.q(p);
      far = sleeveArm(R, "L", [.68, .4], { to: a === "up" ? go(tF, fT) : own("L", tF), pose: a === "up" ? "rest" : st.poseL ?? "rest", mix: a === "up" ? "closeOn" : undefined, u, bend: 1, side: 1, ang: st.angL, l: [.72, .72] });
      near = sleeveArm(R, "R", Sh, { to: a === "up" ? go(tN, nT) : own("R", tN), pose: a === "up" ? "rest" : st.poseR ?? "rest", mix: a === "up" ? "closeOn" : undefined, u, bend: 1, side: 1, ang: st.angR, l: [.74, .74], patch: true, joint: [[.3, .5], .06, .125] });
      if (a === "up") { handsBack = far.all; if (under) front += near.all; else hands = near.all; } else hands = far.all + near.all;
    }
    return pack(R, { front, hands, handsBack, sN: Sh, sF: [.68, .4], at: { shoulderL: R.q([.68, .4]), shoulderR: R.q(Sh), handL: far?.at.grip, handR: near?.at.grip } }, near, far, [.31, .34]);
  },
  pillow(st) {
    const R = rig(st, { yaw: 24, roll: -12, lie: true, hip: [0, .6] }), R2 = rig({ ...st, x: st.x, y: st.y, lean: (st.lean ?? 0) + (st.roll ?? -12) * .55 }, { yaw: 24, lie: true, hip: [0, 0] }); R2.hd = R.hd;
    const a = st.arms ?? "hidden"; let front = torso34(R2), hands = "", near, far;
    if (a === "hidden") { near = sleeveArm(R2, "L", N34.S, { to: R2.q([-.46, 2.2]), pose: "relax", l: [.72, .66], joint: N34.j, patch: true, log: false, elbow: [-.62, 1.55] }); far = sleeveArm(R2, "R", F34.S, { to: R2.q([.44, 2.2]), pose: "relax", joint: F34.j, log: false, elbow: [.54, 1.55] }); front += far.all + near.all; }
    else { const n = wish(R2, "near", [.16, 1.42], "rest"), f = wish(R2, "far", [-.1, 1.62], "rest"), y = (st.hem ?? (R.st.y + 1.0 * R.k)); if (a === "hem") { n.to = st.handL ?? [R2.q([-.3, 0])[0], y + .1 * R.k]; f.to = st.handR ?? [R2.q([.34, 0])[0], y + .08 * R.k]; }
      near = sleeveArm(R2, n.tag, N34.S, { ...n, joint: N34.j, patch: true, elbow: a === "hem" ? [-.72, 1.62] : [-.6, 1.5], ang: n.ang ?? (a === "hem" ? 40 * R.f : undefined) }); far = sleeveArm(R2, f.tag, F34.S, { ...f, joint: F34.j, elbow: a === "hem" ? [.66, 1.6] : [.64, 1.46], side: -R.f });
      hands = far.all + near.all; }
    return pack(R2, { front, hands }, near, far);
  },
  // ---------- TUB: from above, kneeling outside the rim (key-I4)
  rimTop(st) {
    const l = ease(st.lay ?? 0), R0 = { ...st, head: { dx: -.02 * l, dy: .3 * l, ...st.head } }, R = rig({ ...R0, roll: (st.roll ?? 4) + 56 * l, pitch: st.pitch ?? lerp(20, 6, l) }, { yaw: -16, bodyYaw: -16 }); R.f = 1; const Rb = rig({ ...st, flip: false, yaw: 16 }, {}); R.q = Rb.q; R.Q = Rb.Q;
    const foot = (x, y, a) => { const T = ([u, v]) => { const r = rotP([u, v], a); return R.q([x + r[0], y + r[1]]); }; const F0 = [[-.16, -.1], [.02, -.115], [.16, -.12], [.27, -.1], [.315, -.02], [.27, .07], [.12, .08], [-.02, .075], [-.16, .09]].map(T); if (st.logLegs !== false) logLeg({ owner: "inga.leg", hip: R.q([.8, 1.0]), knee: R.q([.7, 1.5]), ankle: T([-.1, 0]), toe: T([.3, 0]), k: 1, headH: R.k * .8 }); return F(R, F0, R.c.skin, fill([[-.16, .02], [.1, .03], [.3, -.02], [.2, .1], [-.1, .12]].map(T), R.c.skin.s, .8)) + (R.small ? "" : taperLine([T([.29, .0]), T([.25, -.005]), T([.22, .0])], R.w * .5)); };
    const back = foot(1.12, 1.18, 24) + foot(1.16, 1.42, 32);
    const pts = [[-.1, .42], [-.3, .42], [-.46, .52], [-.44, .72], [-.24, .84], [-.02, .98], [.2, 1.14], [.46, 1.42], [.72, 1.7], [.98, 1.72], [1.14, 1.5], [1.13, 1.1], [.98, .74], [.78, .48], [.56, .34], [.34, .3]];
    const inside = soft(R, [[.98, .7], [.86, 1.1], [.8, 1.4], [.7, 1.75], [1.2, 1.7], [1.2, 1.0]], .8) + soft(R, [[-.3, .6], [-.05, .62], [.2, .8], [.36, 1.2], [.1, 1.1], [-.3, .85]], .7) + wool(R, .3, .5, 1.0, 1.4, 14, 8) + fold(R, [[.5, .5], [.66, .75], [.68, 1.05]]) + fold(R, [[.78, 1.05], [.72, 1.3], [.78, 1.6]]) + fold(R, [[.95, 1.1], [1.0, 1.3], [.98, 1.6]]) + fold(R, [[.3, .74], [.5, .95], [.6, 1.25]]);
    const front = back.slice(0, 0) + neck(R, [.02, .46], .14, .12) + F(R, R.Q(pts), R.c.gown, inside) + collar(R, [[-.17, .42], [-.08, .5], [.03, .525], [.14, .49], [.22, .4]]) + lacing(R, [.02, .55], [-.02, .7]);
    const tL = st.handL ?? [st.x - .62 * R.k, st.y + .8 * R.k], tR = st.handR ?? [st.x - .17 * R.k, st.y + .85 * R.k], tp = st.tap ?? 0, lp = l > .02;
    const L = st.hideL ? null : sleeveArm(R, "L", [-.24, .67], { to: tL, pose: st.poseL ?? "rest", ang: st.angL ?? -48, side: -1, bend: -1, l: [.33, .33], joint: [[-.08, .62], .07, .11], bendMax: 80 });
    const RR = st.hideR ? null : sleeveArm(R, "R", [.42, .62], { to: lp ? mid(tR, R.q([-.3, .84]), l) : [tR[0], tR[1] - .07 * R.k * tp], pose: st.poseR ?? "touch", mix: lp ? "rest" : undefined, u: l, side: -1, ang: st.angR ?? -36 + 16 * tp, bend: -1, l: [.5, .5], by: undefined, joint: [[.3, .5], .09, .125], patch: true, patchS: .07, bendMax: 80 });
    return pack(R, { back, front, hands: "", handsBack: "", sN: [-.3, .62], sF: [.42, .62], ...(l > .5 ? { front: front + (L?.all ?? "") + (RR?.all ?? "") } : { hands: (L?.all ?? "") + (RR?.all ?? "") }) }, L, RR, [.02, .46]);
  },
  under(st) {
    const R = rig(st, { yaw: 32, float: .9 }), t = R.t, sw = Math.sin(t * 1.1), S = { ...R.st, float: st.float ?? .9 }; R.st = S;
    const n = wish(R, "near", [-.88 + .03 * sw, 1.9 + .05 * Math.sin(t * 1.3)], "open"), f = wish(R, "far", [.92, 1.88 + .04 * sw], "relax");
    const far = f.hide ? null : sleeveArm(R, f.tag, F34.S, { elbow: f.given ? undefined : [.68, 1.23 + .015 * sw], ...f, joint: F34.j, bend: -R.f, wide: 1.12 }), near = n.hide ? null : sleeveArm(R, n.tag, N34.S, { elbow: n.given ? undefined : [-.75, 1.23 + .02 * sw], ...n, joint: N34.j, patch: true, bend: R.f, wide: 1.12 });
    return pack(R, { front: torso34(R) + (far?.all ?? "") + (near?.all ?? "") }, near, far);
  },
  rim(st) {
    const r = ease(st.rise ?? 1), y = st.rimY ?? 1450, R = rig(st, { yaw: 34, off: [0, (1 - r) * .95] }), g = ss(.3, .85, st.rise ?? 1), at = (x) => { const b = R.q([x, 1.5]); return [st.x + x * R.f * R.k, lerp(b[1] + .3 * R.k, y, g)]; };
    const n = wish(R, "near", [0, 0], "rest"), f = wish(R, "far", [0, 0], "rest"); if (!n.given) n.to = at(-.06); if (!f.given) f.to = at(.12);
    const far = sleeveArm(R, f.tag, F34.S, { ...f, joint: F34.j, elbow: f.given ? undefined : [.68, 1.06], ang: f.ang, side: f.given ? undefined : -R.f, cuffPatch: "fore" }), near = sleeveArm(R, n.tag, N34.S, { ...n, joint: N34.j, patch: true, elbow: n.given ? undefined : [-.62, 1.1], ang: n.ang, side: n.given ? undefined : R.f, cuffPatch: "fore" });
    // the forearms come up out of the water to the rim: over the water line they are whole, under it the water has them
    const wade = (A) => { const w = A.at.wrist, e = A.elbow, c = mid(w, e, .56), id = LD.uid("wd"), b = .2 * R.k, z = (x) => c[1] + 3 * Math.sin(x / 30 + t * 2.2), X = [-1.6, -1.1, -.55, 0, .55, 1.1, 1.6].map((q) => [c[0] + q * b, z(c[0] + q * b) + 9 * (1 - (q / 1.1) ** 2)]), t1 = path(X, false); return `<clipPath id="${id}"><path d="${t1}L${f1(c[0] + 3 * R.k)} ${f1(c[1])}V${f1(c[1] + 2 * R.k)}H${f1(c[0] - 3 * R.k)}V${f1(c[1])}Z"/></clipPath><g clip-path="url(#${id})">${A.hand}</g><path d="${path(X.slice(1, 6), false)}" fill="none" stroke="${LD.M.waterL}" stroke-width="${f1(R.w * 1.1)}" stroke-linecap="round" opacity=".9"/><path d="${path(X.slice(1, 6).map(([x, y], i) => [x + (i - 2) * 9, y + 9]), false)}" fill="none" stroke="${LD.M.foam}" stroke-width="${f1(R.w * .5)}" stroke-linecap="round" opacity=".6"/>`; }, t = R.t;
    return pack(R, { front: torso34(R) + far.arm + near.arm, hands: wade(far) + wade(near) }, near, far);
  },
  bust(st) {
    const R = rig(st, { yaw: 12 }), n = wish(R, "near", [-.6, 2.12], "relax"), f = wish(R, "far", [.5, 2.12], "relax"), dn = !n.given, df = !f.given;
    const far = f.hide ? null : sleeveArm(R, f.tag, F34.S, { ...f, joint: F34.j, bend: f.bend ?? -R.f, elbow: f.elbow ?? (df ? [.56, 1.52] : undefined), log: df ? false : undefined }), near = n.hide ? null : sleeveArm(R, n.tag, N34.S, { ...n, joint: N34.j, patch: true, bend: n.bend ?? R.f, elbow: n.elbow ?? (dn ? [-.62, 1.52] : undefined), log: dn ? false : undefined });
    const inn = (dn ? near?.all : "") ?? "", inf = (df ? far?.all : "") ?? "";
    return pack(R, { front: torso34(R) + inf + inn, hands: (df ? "" : far?.all ?? "") + (dn ? "" : near?.all ?? "") }, near, far);
  },
  // ---------- ROOM: the whole small figure on the bed
  stand(st) {
    const u = ease(st.up ?? 1), tip = (st.tiptoe ?? u) * .06, R = rig(st, { yaw: 10, hip: [0, 2.8], sh: 1 }), sw = Math.sin(R.t * 1.3) * .015; R.br *= .5;
    const leg = (m) => { const hip = [m * .17, 2.2], kn = [m * .17, 2.66], an = [m * .16, 3.2 - tip], P0 = sample([hip, kn, an].map((p) => R.q(p)), 4), toe = R.q([m * .16 + m * .07, 3.3]), hl = R.q([m * .16 - m * .02, 3.28 - tip * 1.4]); logLeg({ owner: `inga.leg${m > 0 ? 1 : 0}`, hip: R.q([m * .15, 1.6]), knee: R.q(kn), ankle: R.q(an), toe, k: 1, headH: R.k * .8 });
      const a = R.q(an), z = R.k; return F(R, tubePts(P0, (s) => lerp(.1, .066, s) * R.k), R.c.skin, "", { q: .03 }) + F(R, [[a[0] - .07 * z, a[1] - .02 * z], [a[0] + .07 * z, a[1] - .02 * z], [toe[0] + .07 * z, toe[1] - .035 * z], [toe[0] + .05 * z, toe[1] + .01 * z], [toe[0] - .05 * z, toe[1] + .012 * z], [hl[0] - .06 * z, hl[1] + .005 * z]], R.c.skin, "", { q: .03 }); };
    const gown = [[-.17, .6], [-.3, .64], [-.42, .72], [-.44, .92], [-.38, 1.25], [-.41, 1.7], [-.5 + sw, 2.2], [-.56 + sw * 2, 2.74], [-.28 + sw * 2, 2.79], [0 + sw * 2, 2.75], [.28 + sw * 2, 2.8], [.54 + sw * 2, 2.73], [.46 + sw, 2.2], [.38, 1.7], [.36, 1.25], [.42, .92], [.4, .72], [.28, .64], [.18, .6], [.03, .69]];
    const inside = soft(R, [[.12, 1], [.2, 1.7], [.2, 2.85], [.7, 2.85], [.5, .8]], .85) + fold(R, [[-.12, 1.5], [-.16, 2.1], [-.14, 2.7]], .8) + fold(R, [[.1, 1.7], [.14, 2.2], [.1, 2.66]], .8) + fold(R, [[-.3, 1.2], [-.24, 1.4], [-.28, 1.7]], .7) + taperLine(R.Q([[-.53 + sw * 2, 2.66], [-.26 + sw * 2, 2.71], [0 + sw * 2, 2.67], [.27 + sw * 2, 2.72], [.52 + sw * 2, 2.65]]), R.w * .6, { col: R.c.lace, a: .02, b: .02 });
    const A = (own, m, S, j) => { const S1 = [S[0], S[1] - .12 * u], an = lerp(83, -94, u) * D, rr = (lerp(.67, .88, u) + lerp(.64, .84, u)) * .97 + lerp(.44, .28, u), arc = R.q([S1[0] + m * Math.cos(an) * rr, S1[1] + Math.sin(an) * rr + sw]), n = wish(R, own, [0, 0], "relax"), to = n.given ? n.to : arc; return sleeveArm(R, n.tag, [S[0], S[1] - .12 * u], { ...n, mix: "fist", u: st[`pose${n.tag}`] ? 0 : u, to, l: [lerp(.67, .88, u), lerp(.64, .84, u)], by: n.given ? undefined : "tip", bend: (u > .5 ? m : -m) * R.f, side: m * R.f, joint: j, patch: own === "near", patchS: .1, crook: false }); };
    const near = A("near", -1, [-.36, .84], [[-.2, .8], .1, .12]), far = A("far", 1, [.34, .84], [[.18, .8], .1, .12]);
    return pack(R, { back: u > .5 ? far.all + near.all : "", front: leg(1) + leg(-1) + neck(R, [.01, .66]) + F(R, R.Q(gown), R.c.gown, inside) + lacing(R, [.03, .72], [.04, .9]) + (u > .5 ? "" : far.all + near.all) }, near, far);
  },
  // ---------- PULL: from behind, both arms up in the roof, looks over her shoulder at screen right
  pull(st) {
    const p = ease(st.pull ?? 0), R = rig({ ...st, lean: (st.lean ?? 0) - 5 * p }, { yaw: 55, off: [0, .62 * p], hip: [0, 2.4], bodyYaw: 176 }), up = .16 * (1 - p), tr = p > .02 ? Math.sin(R.t * 31) * .006 * p : 0;
    const back = [[-.16, .56], [-.3, .58 - up * .4], [-.44, .62 - up], [-.56, .78 - up * .6], [-.54, 1.05], [-.48, 1.45], [-.52, 1.95], [-.62, 2.7], [0, 2.8], [.6, 2.7], [.5, 1.95], [.46, 1.45], [.51, 1.05], [.53, .78 - up * .6], [.42, .62 - up], [.29, .58 - up * .4], [.17, .56], [.0, .6]];
    const inside = soft(R, [[.16, .9], [.28, 1.3], [.22, 1.8], [.3, 2.8], [.8, 2.8], [.6, .7], [.4, .7]], .75) + wool(R, -.38, .8, .35, 1.9, 14, 11) + fold(R, [[-.36, .78], [-.25, .92], [-.21, 1.12]], .8) + fold(R, [[.36, .78], [.24, .94], [.2, 1.14]], .8) + fold(R, [[-.1, 1.35], [-.13, 1.7], [-.08, 2.2]], .7) + fold(R, [[.14, 1.25], [.1, 1.6], [.17, 2.05]], .7) + fold(R, [[-.42, 1.3], [-.3, 1.38], [-.16, 1.36]], .6) + taperLine(R.Q([[0, .64], [.005, .9], [0, 1.2]]), R.w * .45, { col: R.c.lace, a: .02, b: .5 });
    const A = (m) => { const s = m * R.f < 0 ? "L" : "R", to = st[`hand${s}`] ?? R.q([m * .2 + tr * m, -1.32 + .34 * p]); return sleeveArm(R, s, [m * .42, .8 - up], { to, pose: st[`pose${s}`] ?? "fist", l: [1.0, 1.0], bend: m * R.f, side: -m * R.f, joint: [[m * .3, .92], .11, .13], patch: m > 0, patchAt: .4, holds: "hide", fistOnly: st[`fistOnly${s}`] }); };
    const a = A(-1), b = A(1), col = collar(R, [[-.17, .56], [-.08, .59], [0, .6], [.09, .59], [.18, .56]]);
    return pack(R, { back: a.arm + b.arm, front: neck(R, [0, .62], .15, .125) + F(R, R.Q(back), R.c.gown, inside, { open: [0, 16] }) + [-1, 1].map((m) => fill(tubePts(R.Q([[m * .26, 1.0], [m * .36, .88 - up * .5], [m * .425, .74 - up]]), (u) => .1 * R.k), R.c.gown.f)).join("") + col + rimOf(R, [[[-.42, .64 - up], [-.535, .8 - up * .6], [-.52, 1.05]], [[.4, .64 - up], [.505, .8 - up * .6], [.49, 1.05]]]), hands: a.hand + b.hand, sN: [-.42, .8 - up], sF: [.42, .8 - up] }, a, b, [0, .62]);
  },
  drag(st) {
    const p = ease(st.pull ?? 0), R = rig({ ...st, lean: (st.lean ?? 0) - 13 * p }, { yaw: 34, hip: [0, 1.9] }), j = Math.sin(R.t * 29) * .004 * R.k * p, n = wish(R, "near", [0, 0], "closeOn"), f = wish(R, "far", [0, 0], "closeOn"), d = [-.1 * p * R.k * R.f, -.03 * p * R.k];
    if (!n.given) n.to = [st.x + .62 * R.f * R.k + d[0], st.y + 1.3 * R.k + d[1]]; if (!f.given) f.to = [st.x + .92 * R.f * R.k + d[0], st.y + 1.1 * R.k + d[1]]; for (const q of [n, f]) q.to = [q.to[0] + j, q.to[1]];
    const op = ease(st.open ?? 0), low = (S, to, d, e) => { const s = R.q(S), q = [(to[0] - s[0]) / R.k * R.f, (to[1] - s[1]) / R.k]; return [S[0] + q[0] * d + e[0], S[1] + q[1] * .4 + e[1]]; };      // both elbows hang under the line shoulder - fist, never across the chest
    const far = sleeveArm(R, f.tag, F34.S, { ...f, mix: "open", u: op, joint: F34.j, elbow: low(F34.S, f.to, .1, [.02, .5 - .14 * op]), bend: R.f, side: R.f, holds: op > .5 ? undefined : "flipper", l: [.7, .64] }), near = sleeveArm(R, n.tag, N34.S, { ...n, mix: "open", u: op, joint: N34.j, patch: true, elbow: low(N34.S, n.to, .2, [0, .5 - .08 * op]), bend: R.f, side: R.f, holds: op > .5 ? undefined : "flipper", l: [.78, .74] });
    return pack(R, { front: torso34(R), hands: far.all + near.all }, near, far);
  },
  // ---------- NOSE: profile bust, hands on the rim
  nose(st) {
    const R = rig(st, { yaw: 82, hip: [-.1, 2.1], bodyYaw: 82 }), y = st.rimY ?? 1430;
    const pts = [[.09, .56], [.17, .7], [.25, .9], [.27, 1.12], [.24, 1.5], [.28, 2.0], [.36, 2.7], [-.2, 2.8], [-.66, 2.7], [-.54, 2.0], [-.5, 1.5], [-.54, 1.15], [-.51, .88], [-.39, .69], [-.24, .56], [-.06, .64]];
    const inside = soft(R, [[-.5, .9], [-.36, 1.1], [-.34, 1.6], [-.4, 2.8], [-.8, 2.8], [-.7, .9]], .7) + wool(R, -.4, .9, .15, 1.8, 10, 13) + fold(R, [[.1, 1.1], [.06, 1.4], [.12, 1.8]], .6) + fold(R, [[-.12, 1.25], [-.16, 1.6], [-.1, 2.1]], .6);
    const n = wish(R, "near", [0, 0], "rest"), f = wish(R, "far", [0, 0], "rest"); if (!n.given) n.to = [st.x + .5 * R.f * R.k, y]; if (!f.given) f.to = [st.x + .78 * R.f * R.k, y - .03 * R.k];
    const far = f.hide ? null : sleeveArm(R, f.tag, [.06, .9], { ...f, elbow: f.given ? undefined : [.24, 1.36], bend: R.f, side: R.f }), near = n.hide ? null : sleeveArm(R, n.tag, [-.17, .92], { ...n, joint: [[-.13, .78], .1, .125], patch: true, elbow: n.given ? undefined : [-.2, 1.44], bend: R.f, side: R.f });
    return pack(R, { back: far?.arm ?? "", front: neck(R, [-.08, .66], .15, .12) + F(R, R.Q(pts), R.c.gown, inside, { open: [0, 14] }) + collar(R, [[-.24, .555], [-.15, .61], [-.05, .64], [.03, .625], [.095, .56]]) + lacing(R, [.06, .67], [.15, .82], .8) + (near?.arm ?? "") + rimOf(R, [[[-.26, .585], [-.38, .71], [-.49, .88]], [[.16, .72], [.235, .9], [.255, 1.12]]]), hands: (far?.hand ?? "") + (near?.hand ?? ""), sN: [-.17, .92], sF: [.06, .9] }, near, far, [-.08, .66]);
  },
  behind(st) {
    const R = rig(st, { yaw: 150, hip: [0, 1.8] });
    const pts = [[-.18, .57], [-.32, .62], [-.46, .71], [-.55, .86], [-.54, 1.1], [-.5, 1.5], [-.54, 2.0], [-.6, 2.6], [0, 2.7], [.56, 2.6], [.5, 2.0], [.45, 1.5], [.47, 1.1], [.49, .86], [.4, .7], [.28, .62], [.17, .57], [0, .61]];
    const inside = soft(R, [[-.5, .9], [-.38, 1.0], [-.36, 1.5], [-.42, 2.6], [-.7, 2.6]], .7) + wool(R, -.35, .8, .35, 1.7, 12, 17) + fold(R, [[.0, .66], [.005, .95], [0, 1.25]], .45) + fold(R, [[-.18, 1.1], [-.22, 1.4], [-.16, 1.8]], .6) + fold(R, [[.2, 1.0], [.17, 1.35], [.23, 1.7]], .6);
    const a = sleeveArm(R, mirrorLR(R) ? "R" : "L", [-.44, .89], { to: R.q([-.6, 2.1]), pose: "relax", elbow: [-.61, 1.5], joint: [[-.25, .78], .09, .125], log: false }), b = sleeveArm(R, mirrorLR(R) ? "L" : "R", [.385, .88], { to: R.q([.54, 2.1]), pose: "relax", elbow: [.55, 1.5], joint: [[.2, .78], .09, .12], patch: true, log: false });
    return pack(R, { front: neck(R, [0, .64]) + F(R, R.Q(pts), R.c.gown, inside, { open: [0, 16] }) + a.all + b.all + collar(R, [[-.18, .57], [-.08, .605], [0, .615], [.09, .6], [.17, .57]]) + rimOf(R, [[[-.33, .645], [-.46, .73], [-.535, .87]], [[.29, .645], [.4, .725], [.47, .87]]]) }, a, b, [0, .64]);
  },
  // ---------- GLIDE: curled in the crook of a big arm; drawn for a face turned to screen LEFT (hips and feet to screen right)
  carried(st) {
    const yaw = st.yaw ?? -20, R = rig({ ...st, yaw, flip: yaw > 0 }, { yaw, hip: [.3, 1.2] }), l = ease(st.lips ?? 0), sw = Math.sin(R.t * 1.2) * .02, m = -R.f; R.hd.bodyYaw = yaw;
    // typed with hips to the +x side of a picture whose face looks to -x: rig's own mirror is off when yaw < 0
    const G = [[-.2, .58], [-.36, .64], [-.48, .78], [-.46, 1.05], [-.28, 1.4], [-.02, 1.75], [.35, 1.98], [.85, 1.98], [1.3, 1.86], [1.62, 1.92 + sw], [1.82, 1.8 + sw], [1.86, 1.56 + sw], [1.72, 1.34], [1.45, 1.12], [1.12, 1.06], [.82, 1.18], [.6, 1.16], [.5, .94], [.42, .72], [.3, .62], [.17, .58], [-.04, .69]];
    const inside = soft(R, [[-.4, 1.1], [-.1, 1.4], [.3, 1.68], [.9, 1.74], [1.5, 1.66], [1.9, 1.7], [1.7, 2.1], [.3, 2.1], [-.4, 1.4]], .85) + wool(R, -.2, .9, 1.4, 1.6, 14, 19) + fold(R, [[.6, 1.2], [.52, 1.4], [.62, 1.62]], .8) + fold(R, [[.84, 1.22], [.78, 1.4], [.9, 1.6]], .7) + fold(R, [[1.3, 1.2], [1.34, 1.5], [1.28, 1.78]], .7) + fold(R, [[1.56, 1.34], [1.62, 1.55], [1.56, 1.82]], .7);
    const leg = (dx, dy, i) => { const kn = [1.42 + dx, 1.36 + dy], an = [1.98 + dx + sw, 2.02 + dy], T = R.Q([kn, [1.74 + dx, 1.62 + dy], an]), a = Math.atan2(T[2][1] - T[1][1], (T[2][0] - T[1][0]) * R.f) / D + 8, foot = [[-.05, -.08], [.06, -.09], [.2, -.085], [.29, -.04], [.27, .05], [.1, .07], [-.05, .08]].map((p) => { const r = rotP(p, a); return R.q([an[0] + r[0], an[1] + r[1]]); }); logLeg({ owner: `inga.leg${i}`, hip: R.q([.62, 1.6]), knee: R.q(kn), ankle: R.q(an), toe: foot[3], k: 1, headH: R.k * .8 }); return F(R, tubePts(sample(T, 3), (s) => lerp(.11, .07, s) * R.k), R.c.skin, "", { q: .03 }) + F(R, foot, R.c.skin, "", { q: .03 }); };
    const near = sleeveArm(R, R.f > 0 ? "L" : "R", [-.36, .88], (() => { const s = R.f > 0 ? "L" : "R", rest = st[`hand${s}`] ?? R.q([.12, 1.38]), lip = mouthOf(R.hd), to = [lerp(rest[0], lip[0], l) + Math.sin(l * Math.PI) * .12 * R.k * R.f, lerp(rest[1], lip[1] - .055 * R.k, l)]; return { to, pose: "rest", mix: "point", u: ss(.1, .7, st.lips ?? 0), side: R.f, ang: lerp(8, -86, l) * R.f, bend: R.f, elbow: [-.45, 1.4], joint: [[-.2, .77], .08, .12], patch: R.f > 0, l: [.62, .6], bendMax: 95, touch: l > .3 ? { id: "inga" } : undefined }; })());
    const fs = R.f > 0 ? "R" : "L", far = st[`hide${fs}`] ? null : sleeveArm(R, fs, [.36, .86], { to: st[`hand${fs}`] ?? R.q([.72, 1.32]), pose: st[`pose${fs}`] ?? "rest", side: R.f, bend: R.f, l: [.6, .5], joint: [[.18, .77], .08, .12], patch: R.f < 0 });
    return pack(R, { back: leg(.06, -.14, 1), front: leg(0, 0, 0) + neck(R, [0, .66]) + F(R, R.Q(G), R.c.gown, inside, { open: [0, 20] }) + collar(R, [[-.2, .58], [-.13, .655], [-.03, .69], [.08, .66], [.17, .58]]) + lacing(R, [-.03, .72], [.02, .89]) + (far?.all ?? "") + rimOf(R, [[[-.36, .665], [-.465, .79], [-.445, 1.04]], [[.84, 1.2], [1.12, 1.085], [1.44, 1.145]]]), hands: near.all, sN: [-.36, .88], sF: [.36, .86] }, near, far);
  },
  // ---------- DEEP: in the arm, the sea around her
  sea(st) {
    const R = rig(st, { yaw: 28 }), wy = ((st.waterY ?? 1560) - st.y) / R.k, t = R.t, w = (x) => .02 * Math.sin(t * 1.7 + x * 5) + .012 * Math.sin(t * 2.6 + x * 11), W0 = clamp(1.15 - wy) * .1;
    const cloth0 = [], X0 = -.8 - W0, X1 = .74 + W0; for (let i = 0; i <= 8; i++) { const x = lerp(X1, X0, i / 8); cloth0.push([x, wy + .12 + .06 * Math.sin(i / 8 * Math.PI) + .035 * Math.sin(i * 1.9 + t * .9) + w(x)]); }
    const body = TORSO.slice(0, 6).filter(([, y]) => y < wy - .16), bodyR = TORSO.slice(11, 17).filter(([, y]) => y < wy - .16), pts = [...body, [-.52, wy - .13], [-.66, wy - .03 + w(-.6)], [X0, wy + .0 + w(-.8)], ...cloth0.slice().reverse(), [X1, wy - .01 + w(.8)], [.6, wy - .04 + w(.6)], [.46, wy - .13], ...bodyR, [.05, .71]];
    const inside = soft(R, [[.12, .95], [.28, 1.1], [.3, wy], [X1, wy + .02], [X1, wy + .2], [.2, wy + .2]], .7) + wool(R, -.35, .85, .3, wy - .1, 7, 23) + fold(R, [[-.12, .98], [-.1, (wy + 1) / 2], [-.2, wy]], .7) + fold(R, [[.16, 1.0], [.16, (wy + 1) / 2], [.28, wy]], .7) + fold(R, [[-.4, wy - .04], [-.3, wy + .02], [-.32, wy + .08]], .6) + wetMarks({ ...R, c: { ...R.c, w: 1 } }, [[-.25, .85, .28], [.3, .85, .25]]) + taperLine(R.Q([[X0 + .06, wy + .03 + w(-.8)], [-.4, wy - .045], [-.05, wy - .01], [.35, wy - .045], [X1 - .06, wy + .02 + w(.8)]]), R.w * 1.1, { col: R.c.wet, op: .6 });
    const n = wish(R, "near", [.02, wy + .04], "rest"), f = wish(R, "far", [.98, .92], "closeOn"), far = f.hide ? null : sleeveArm(R, f.tag, F34.S, { l: [.38, .36], ...f, joint: F34.j, bend: R.f, side: R.f }), near = n.hide || (!n.given && wy < .8) ? null : sleeveArm(R, n.tag, N34.S, { ...n, joint: N34.j, patch: true, elbow: n.given ? undefined : [-.68, Math.min(1.32, wy - .06)], bend: R.f });
    return pack(R, { front: nape(R, [[-.19, .62], [-.12, .555], [.03, .535], [.15, .555], [.21, .62], [.05, .74]]) + neck(R, [.01, .68]) + F(R, R.Q(pts), R.c.gown, inside, { open: [0, pts.length - 2] }) + collar(R, [[-.18, .6], [-.08, .675], [.05, .715], [.14, .68], [.2, .6]]) + lacing(R, [.055, .74], [.065, .92]) + (n.given ? "" : near?.all ?? "") + rimOf(R, [[[-.33, .68], [-.46, .755], [-.535, .88]], [[.3, .675], [.405, .745], [.465, .87]]]), hands: (far?.all ?? "") + (n.given ? near?.all ?? "" : "") }, near, far);
  },
};
export const INGA_POSES = Object.keys(P);
export function ingaBody(pose, st) { if (!P[pose]) throw new Error(`sk-inga: no pose "${pose}" (have ${INGA_POSES.join(", ")})`); return P[pose](st); }
// her small wrist alone, big (25b): the forearm in its cuff and the mitten; the other hand closes round at.wrist
export function ingaWrist(st) {
  const R = rig({ yaw: 30, ...st, k: st.k ?? 500 }), a = (st.ang ?? -62) * D, [x, y] = [st.x, st.y], E = [x - Math.cos(a) * .7 * R.k, y - Math.sin(a) * .7 * R.k];
  const cuff = (c) => taperLine(c.arc(.07), R.w * .6, { col: R.c.lace, a: .05, b: .05 }) + [-.7, -.35, 0, .35, .7].map((v) => taperLine([c.at(.015, v), c.at(.03, v + .05), c.at(.052, v + .08)], R.w * .4, { col: R.c.gown.s })).join("") + taperLine([c.at(.22, .8), c.at(.3, .3), c.at(.27, -.2)], R.w * .6, { col: R.c.lace }) + taperLine([c.at(.42, -.8), c.at(.36, -.3), c.at(.4, .1)], R.w * .55, { col: R.c.lace });
  const A = arm({ from: [E[0] - Math.cos(a) * .7 * R.k, E[1] - Math.sin(a) * .7 * R.k], elbow: E, to: [x, y], k: R.k, w: R.w, lt: R.lt, skin: R.c.skin, l: [.72, .72], sleeve: { ...R.c.gown, up: [.17, .175, .175], fore: [.175, .17, .16, .155], bulge: .035, end: .74, cuff } }), H = hand(st.pose ?? "relax", { x, y, k: R.k, size: "child", skin: R.c.skin, w: R.w, lt: R.lt, ang: (st.ang ?? -62) + (st.bend ?? -8), side: 1, to: st.to, u: st.u, fdir: A.dir, stubHw: A.stubHw, owner: "inga.R", arm: false });
  return { svg: A.svg + H.svg, back: A.svg, hand: H.svg, at: { wrist: [x, y], ...H.at } };
}

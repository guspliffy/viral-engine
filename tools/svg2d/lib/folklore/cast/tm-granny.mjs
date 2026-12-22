// The wife who never eats: THE OLD NEIGHBOUR (H1, 22 Dec 2026). About 70, short, bent, tough, kind: grey bun with a wooden pin, wrinkled brown face, moss-green kimono with a small pattern, tied apron. Built with tm-man.mjs's kit.
// ============================== USAGE ==============================
//   import { granny, grannyHead } from "./folklore/cast/tm-granny.mjs";      TM.mood() and TM.resetIds() first in every frame.
//   granny(pose, st) -> { back, front, hands, parts, at }      draw back, front, (what she holds), hands.  k = px per hh of HER head: next to him use 0.95 * his k.
//   st: { x, y (floor between her feet), k, t, flip (true = faces screen left), rot, lean (deg, + = the way she faces), light, rim, dark, seed, head: { yaw, pitch, roll, expr, look, talk, blink, mix, dx, dy },
//         handL / handR: [x, y] screen point where the palm of the screen-left / screen-right hand goes (or near / far: { to, ang, hand, bend, hide }), near / far as in tm-man.mjs }
//   poses   pull    (19B) both hands on his arm (handL + handR = two points on it), she leans back and hauls.  tug 0..1 = how hard
//           beside  (20, 21) next to him: one hand on his back or sleeve (handR when she faces right), the other in her apron; both can reach
//           folded  (34) arms folded, one brow up
//   expr    alarm warm angry doubt neutral       talk 0..1, blink (else by itself), look [-1..1, -1..1]
//   at      neck, head { x, y, k }, crown, nose, mouth, handL, handR, near, far, waist, foot
//   grannyHead(o) = the head alone: { x, y (centre), k, yaw (-50..50 is what she is drawn for), roll, expr ... } -> { back, front, at }
//   About 78 KB a figure. Standing height 5.6 hh (bent). Gates: owner "granny".
// ===================================================================
import * as TM from "../../legend-tm-look.mjs";
import { kit, expression, blinkAt, ease } from "./tm-man.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, uid, clamp, lerp, mix, hash } = TM, { path, sample, tube, palette, rig, form, fillP, line, weave, rope, arm, foot, trunk, breath, eye, browLine, mouthShape, rot2, add, mid, f1 } = kit, TAU = Math.PI * 2;
export const GRANNY_EXPR = {
  neutral: { bi: .1, bo: 0, by: 0, lid: .22, low: .1, er: 1, cross: 0, ex: 0, ey: 0, mw: .9, mo: 0, mc: .15, mt: 0, puff: 0, press: 0, wr: .6, wet: 0, tw: 0 },
  alarm: { bi: .8, bo: .3, by: .8, lid: 0, low: 0, er: 1.32, mw: .8, mo: .6, mc: -.4, wr: 1 },
  warm: { bi: .35, bo: .1, by: .2, lid: .34, low: .4, mw: 1.1, mo: 0, mc: 1.3, wr: .5 },
  angry: { bi: -1.1, bo: .5, by: -.25, lid: .16, low: .2, er: 1.12, mw: .95, mo: .32, mc: -1, wr: 1, mt: .6 },
  doubt: { bi: .1, bo: .1, by: .1, lid: .4, low: .22, mw: .85, mo: 0, mc: -.5, tw: .7, wr: .9, one: 1 },
};
const FC = [[[-.12, -.45], [0, -.47], [.13, -.45], [.25, -.36], [.315, -.2], [.335, -.02], [.335, .12], [.3, .26], [.225, .38], [.12, .465], [0, .49], [-.12, .465], [-.225, .38], [-.3, .26], [-.335, .12], [-.335, -.02], [-.3, -.3]],
  [[-.16, -.44], [0, -.47], [.15, -.44], [.265, -.34], [.32, -.19], [.33, -.05], [.36, .08], [.355, .2], [.325, .32], [.285, .43], [.18, .492], [.04, .46], [-.1, .375], [-.2, .25], [-.24, .1], [-.24, -.05], [-.3, -.3]]];
const CAP = [[[.335, -.06], [.27, -.2], [.15, -.29], [0, -.315], [-.15, -.29], [-.27, -.2], [-.335, -.06, 1], [-.375, -.12], [-.375, -.33], [-.24, -.5], [0, -.55], [.24, -.5], [.375, -.33], [.375, -.12]],
  [[.325, -.2], [.26, -.29], [.15, -.305], [.02, -.265], [-.08, -.17], [-.125, -.05], [-.155, .07, 1], [-.29, .12], [-.43, .02], [-.47, -.2], [-.35, -.42], [-.1, -.54], [.13, -.53], [.28, -.39]]];
const HB = [[[-.2, -.48], [-.36, -.3], [-.37, -.05], [-.33, .1], [0, .2], [.33, .1], [.37, -.05], [.36, -.3], [.2, -.48]], [[-.2, -.48], [-.4, -.34], [-.475, -.12], [-.44, .08], [-.3, .24], [-.12, .2], [-.05, 0], [-.05, -.3], [-.1, -.48]]];
const NO = [[[.03, -.03], [.032, .05], [.066, .115], [.05, .16], [.0, .172], [-.055, .15]], [[.2, -.05], [.24, .035], [.302, .1], [.31, .145], [.272, .17], [.195, .155]]];
const FE = [[-.135, -.015, .066, .056, .135, -.015, .066, .056, 0, .29, .095, -.345, .06], [.035, -.015, .068, .055, .245, -.035, .048, .05, .185, .295, .1, -.215, .11]];
/** grannyHead(o) */
export function grannyHead(o) {
  const yaw = clamp(o.yaw ?? 0, -60, 60), dir = yaw < 0 ? -1 : 1, a = Math.min(45, Math.abs(yaw)), u = a / 38, L = (p, q) => Array.isArray(p) ? p.map((v, j) => (Array.isArray(v) ? L(v, q[j]) : j === 2 && p.length === 3 && v === 1 ? 1 : lerp(v, q[j], u))) : lerp(p, q, u), t = o.t ?? 0;
  const R = rig({ x: o.x, y: o.y, k: o.k, flip: dir < 0, rot: (o.roll ?? 0) + .8 * Math.sin(TAU * t / 5.1), light: o.light, rim: o.rim, dark: o.dark }), C = R.C; C.skin = mix(C.skin, C.skinS, .3); C.skinS = mix(C.skinS, E.ink, .12);
  const X = expression(GRANNY_EXPR, o), look = [(o.look?.[0] ?? 0) * dir, o.look?.[1] ?? 0], bl = o.blink ?? blinkAt(t, o.seed ?? 5), sp = Math.sin((o.pitch ?? 0) * Math.PI / 180) * .15, F = L(FC[0], FC[1]), cap = L(CAP[0], CAP[1]), hb = L(HB[0], HB[1]), q = L(FE[0], FE[1]), N = L(NO[0], NO[1]).map((p) => [p[0], p[1] + sp]), soft = mix(C.skinS, E.ink, .3), fr = clamp(1 - u);
  const scr = (p) => { const z = R.T(p); return { x: z[0], y: z[1] }; }, px = (p) => R.T(p).slice(0, 2);
  logHead({ owner: "granny", head: [o.x, o.y], rot: o.roll ?? 0, headH: o.k, headW: .7 * o.k, jaw: px([-.05, .33]), neckTop: px([-.05, .33]), neckBase: px([-.05, .6]), k: 1, view: "front", hidden: true });
  const bx = lerp(0, -.4, u), by = lerp(-.6, -.45, u), bn = (P) => P.map((p) => [bx + p[0], by + p[1]]), G = C.greyhair, Gd = C.greyhairD;
  let back = line(R, [[bx - .25, by - .1], [bx, by], [bx + .24, by + .1]], 3.4, E.ink) + line(R, [[bx - .235, by - .095], [bx, by], [bx + .225, by + .095]], 2, M.woodLit) + form(R, bn([[-.02, -.17], [.1, -.14], [.165, -.03], [.14, .09], [.03, .15], [-.1, .12], [-.17, .01], [-.13, -.12]]), G, { shade: Gd, q: .04, inside: line(R, bn([[-.09, .08], [-.06, -.04], [.04, -.08], [.09, 0], [.03, .05]]), .6, mix(Gd, E.ink, .3)) + line(R, bn([[-.13, .02], [-.09, -.1], [.03, -.135]]), .45, Gd) }) + form(R, hb, mix(G, Gd, .5), { shade: Gd });
  let ins = fillP(R, [[q[0] - .08, .1], [q[0] + .02, .08], [q[0] + .07, .15], [q[0] + .01, .22], [q[0] - .08, .19]], C.blush, .38) + (u < 1.05 ? fillP(R, [[q[4] - .03, .1], [q[4] + .05, .09], [q[4] + .08, .15], [q[4] + .03, .2]], C.blush, .3) : "");
  const sm = Math.max(0, X.mc) * .015, mx = q[8], my = q[9] + sp;
  ins += line(R, [[N[5][0] - .03, N[5][1] - .01], [mx - .12, my - .055 - sm], [mx - .145, my + .03]], .55, soft) + line(R, [[N[3][0] + .0, N[3][1] + .025], [mx + .12 * lerp(1, .85, u), my - .05 - sm], [mx + .135 * lerp(1, .85, u), my + .025]], .5, soft) + line(R, [[mx - .19, my - .01], [mx - .205, my + .06], [mx - .17, my + .11]], .4, soft, .8) + line(R, [[mx - .07, my + .12], [mx, my + .135], [mx + .07, my + .12]], .4, soft, .8);
  const wx = lerp(0, .12, u), wy = -.17 - X.by * .025; for (const [d, w] of [[0, .13], [-.045, .1]]) ins += line(R, [[wx - w, wy + d + .008], [wx - w * .3, wy + d - .012], [wx + w * .4, wy + d + .002], [wx + w, wy + d - .008]], .42, soft, .5 + .4 * Math.min(1, X.wr));
  for (const [ex, ey, s] of [[q[0] - q[2] * 1.45, q[1] + sp, -1], ...(u < .6 ? [[q[4] + q[6] * 1.45, q[5] + sp, 1]] : [])]) ins += [-.03, 0, .03].map((d) => line(R, [[ex, ey + d * .5], [ex + s * .025, ey + d], [ex + s * .05, ey + d * 1.6]], .38, soft, .85)).join("");
  let v = (u < .5 ? form(R, [[.31, -.04], [.38, -.08], [.4, .02], [.37, .12], [.32, .14]], C.skin, { shade: C.skinS }) : "") + form(R, F, C.skin, { shade: C.skinS, lit: mix(C.skin, C.skinL, .7), lo: .5, q: .05, inside: ins });
  v += form(R, cap, G, { shade: Gd, q: .04, inside: [0, 1, 2, 3].map((i) => line(R, [mid(cap[1 + i], cap[2 + i], .3), mid(cap[2 + i], cap[12 - i], .45), mid(cap[12 - i], cap[13 - i > 13 ? 13 : 13 - i], .4)], .5, mix(Gd, E.ink, .15), .9)).join("") });
  const ex = q[11], ey = q[12] + sp; v += form(R, [[.05, -.09], [-.02, -.115], [-.075, -.07], [-.075, .01], [-.04, .085], [.01, .125], [.05, .08]].map((p) => add(p, [ex, ey])), C.skin, { shade: C.skinS, inside: line(R, [[.02, -.06], [-.035, -.05], [-.03, .01], [.0, .04]].map((p) => add(p, [ex, ey])), .45, soft) });
  const e1 = { x: q[0], y: q[1] + sp, rx: q[2] * lerp(1, X.er, .5), ry: q[3] * X.er, toNose: 1, er2: .92 }, e2 = { x: q[4], y: q[5] + sp, rx: q[6] * lerp(1, X.er, .4), ry: q[7] * X.er, toNose: -1, er2: .92 }, one = X.one ?? 0, bc = mix(Gd, E.ink, .5);
  v += eye(R, C, { ...e2, X, look, blink: bl }) + browLine(R, e2.x, e2.y, e2.rx, e2.ry, { ...X, by: X.by + one * 1.5, bo: X.bo + one * .6 }, -1, bc, .8) + eye(R, C, { ...e1, X, look, blink: bl }) + browLine(R, e1.x, e1.y, e1.rx, e1.ry, { ...X, bi: X.bi - one * .5 }, 1, bc, .8);
  v += fillP(R, [...N, [N[0][0] - .04, N[0][1] + .08]], C.skin) + fillP(R, [N[5], N[4], N[3], [N[3][0] - .03, N[3][1] - .03], [N[4][0] - .01, N[4][1] - .03]], C.skinS, .6) + line(R, N, .8, mix(C.skinS, E.ink, .8)) + line(R, [[N[5][0] - .005, N[5][1] - .055], [N[5][0] - .03, N[5][1] - .025], [N[5][0] - .004, N[5][1] + .006]], .55, soft);
  v += mouthShape(R, C, { x: mx, y: my, hw: q[10] * X.mw, X, talk: clamp(o.talk ?? 0) });
  return { back, front: v, at: { crown: scr([0, -.5]), nose: scr(N[3]), mouth: scr([mx, my]), neck: scr([-.05, .33]) } };
}
const GT = [[0, .2, .17], [.06, .44, .28], [.16, .6, .46], [.35, .64, .54], [.6, .58, .56], [.8, .56, .56], [1, .58, .58]];
export const GRANNY_POSES = ["pull", "beside", "folded"];
/** granny(pose, st): see the usage header */
export function granny(pose, st0) {
  const st = { t: 0, seed: 5, ...st0 }, R = rig(st), C = R.C, t = st.t, b = breath(st); C.skin = mix(C.skin, C.skinS, .3); C.skinS = mix(C.skinS, E.ink, .12);
  const id = uid("g"), z = .2 * R.k, w = Math.max(1.2, .014 * R.k), dot = (x, y) => [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([i, j]) => `M${f1((x + i * .1) * z)} ${f1((y + j * .1) * z)}l${f1(i * z * .07 + .1)} ${f1(j * z * .07)}`).join("");
  R.defs = `<pattern id="${id}" width="${f1(z)}" height="${f1(z)}" patternUnits="userSpaceOnUse" patternTransform="translate(${f1(st.x)} ${f1(st.y)}) rotate(${8 * R.f + R.r})"><path d="${dot(.25, .28)}${dot(.75, .78)}" stroke="${C.gkimPat}" stroke-width="${f1(w)}" stroke-linecap="round" opacity="0.75"/></pattern>`; const ap = weave(R, mix(C.apron, E.glint, .5), C.apronD, [0, 0], 0, 7), dk = mix(C.gkimD, E.ink, .4);
  const tug = pose === "pull" ? (st.tug ?? 1) : 0, L = st.lean ?? 0, base = { pull: { N: [lerp(.2, -.42, tug), -3.92], H: [-.05, -2.35], far: .72, near: -.35 }, beside: { N: [.3, -4.08], H: [-.12, -2.45], far: .34, near: -.24 }, folded: { N: [.16, -4.14], H: [-.1, -2.45], far: .34, near: -.26 } }[pose];
  if (!base) throw new Error(`granny: no pose "${pose}" (have ${GRANNY_POSES.join(", ")})`);
  const H = base.H, N0 = add(H, rot2([base.N[0] - H[0], base.N[1] - H[1]], L)), N = [N0[0], N0[1] - .012 * b], T = trunk("q", N, H, { tw: GT, bow: .14, tail: [.02, .2], z: 1 + .012 * b }), Q = T.Q, sw = .03 * Math.sin(TAU * t / 3.9);
  const fN = [base.near, -.2], fF = [base.far, -.2], hemL = Math.min(base.near - .32, -.5), hemR = Math.max(base.far + .36, .6);
  const feet = foot(R, C, fF, 0, { size: .86 }) + foot(R, C, fN, 0, { size: .86 }), w0 = Q(.86, -1), w1 = Q(.86, 1), sk = [[...w0, 1], [w0[0] - .1, w0[1] + .5], [lerp(w0[0], hemL, .7), -1.1], [hemL + sw, -.34, 1], [hemL * .4 + sw, -.24], [.1 + sw, -.26], [hemR * .6 + sw, -.24], [hemR + sw, -.36, 1], [lerp(w1[0], hemR, .7) + .05, -1.1], [w1[0] + .1, w1[1] + .5], [...w1, 1]];
  const skirt = form(R, sk, C.gkim, { shade: C.gkimD, q: .08, tex: id, inside: line(R, [[w0[0] + .2, w0[1] + .4], [w0[0] + .1, -1.2], [hemL + .3 + sw, -.4]], .6, dk, .8) + line(R, [[w1[0] - .1, w1[1] + .5], [w1[0] - .02, -1.1], [hemR - .22 + sw, -.4]], .6, dk, .8) });
  const body = form(R, T.pts, C.gkim, { shade: C.gkimD, q: .08, tex: id, inside: line(R, [Q(.2, -.6), Q(.34, -.5), Q(.5, -.5)], .55, dk, .8) + line(R, [Q(.66, -.7), Q(.55, -.5), Q(.48, -.2)], .5, dk, .8) });
  const aT = Q(.66, -.5), aU = Q(.64, 1.02), aprn = form(R, [[...aT, 1], [aT[0] - .06, aT[1] + .7], [lerp(aT[0], hemL, .35) - .02, -1.2], [lerp(aT[0], hemL, .42) + sw * 1.4, -.74, 1], [.1 + sw * 1.4, -.68], [w1[0] + .05 + sw * 1.4, -.72, 1], [w1[0] + .1, -1.3], [w1[0] + .07, aU[1] + .6], [...aU, 1]], C.apron, { shade: C.apronD, q: .07, tex: ap, inside: line(R, [[.05, aT[1] + .25], [.02, -1.4], [.06 + sw, -.75]], .55, mix(C.apronD, E.ink, .3), .8) + line(R, [[w1[0] - .2, aT[1] + .3], [w1[0] - .16, -1.3], [w1[0] - .12 + sw, -.8]], .5, mix(C.apronD, E.ink, .3), .8) });
  const band = form(R, tube(sample([Q(.64, -1.03), add(Q(.65, -.3), [0, .03]), add(Q(.65, .4), [0, .03]), Q(.63, 1.03)], 4), () => .075, 0, 0), C.apron, { shade: C.apronD, q: .03 }), bow = [[-1, .1], [-.75, .24]].map(([a, d]) => { const p = Q(.65, -1.0); return form(R, [[p[0], p[1]], [p[0] - .16, p[1] - .1 + d], [p[0] - .26 - sw, p[1] + .08 + d], [p[0] - .1, p[1] + .08 + d * .4]], C.apron, { shade: C.apronD }); }).join("");
  // head
  const hdD = { pull: { expr: "alarm", roll: -4 }, beside: { expr: "warm", roll: 4 }, folded: { expr: "doubt", roll: 5 } }[pose], h = { yaw: 36 * R.f, pitch: 0, look: [.35 * R.f, 0], ...hdD, roll: hdD.roll * R.f + R.r, ...(st.head ?? {}) }, n = R.T(N), aa = clamp(h.yaw / 38, -1, 1), c = add(n, rot2([(.16 * aa + (h.dx ?? 0)) * R.k, (-.46 + .008 * b + (h.dy ?? 0)) * R.k], h.roll * .7)), HH = grannyHead({ ...h, x: c[0], y: c[1], k: R.k, t, seed: st.seed, light: st.light, rim: st.rim, dark: st.dark });
  const jaw = add(c, rot2([-.06 * aa * R.k, .3 * R.k], h.roll)), neck = form(R, tube(sample([[n[0], n[1] + .16 * R.k], mid(n, jaw, .5), jaw], 4), () => .15 * R.k, 0, 0), C.skin, { raw: true, shade: C.skinS, inside: `<path d="${path(tube(sample([add(jaw, [-.25 * R.k, 0]), add(jaw, [0, .08 * R.k]), add(jaw, [.25 * R.k, 0])], 3), () => .06 * R.k, 0, 0))}" fill="${C.skinS}" opacity="0.8"/>` });
  const lap = (P, wd, cc, sh) => form(R, tube(sample(P, 4), () => wd, 0, 0), cc, { shade: sh, q: .025, w: R.w * .8 }), V = fillP(R, [Q(0, -.5), Q(0, .95), Q(.12, .85), Q(.25, .46), Q(.12, -.1)], C.skin), col = V + lap([Q(0, 1.02), Q(.1, .96), Q(.2, .72), Q(.3, .45)], .055, C.collar, C.apronD) + lap([Q(-.01, -.85), Q(.08, -.3), Q(.19, .18), Q(.32, .46), Q(.6, .56)], .1, C.collar, C.apronD) + lap([Q(.02, -.98), Q(.11, -.46), Q(.22, .06), Q(.35, .36), Q(.6, .44)], .06, mix(C.gkimD, C.gkim, .4), C.gkimD);
  // arms
  const sho = { near: Q(.18, -.5), far: Q(.18, .5) }, D0 = { pull: { near: { W: [1.15, -3.15], hand: "fist" }, far: { W: [1.5, -3.3], hand: "fist" } }, beside: { near: { W: [.42, -2.62], hand: "relax", ang: 40 }, far: { W: [1.35, -3.5], hand: "flat", ang: -8 } }, folded: { near: { W: [.5, -3.02], hand: "relax", ang: -34, side: 1, cover: 1.6 }, far: { W: [.12, -2.98], hand: "relax", ang: 182, side: -1, bend: -1, l: [.78, .8], cover: 1.7, droop: .2 } } }[pose], A = {};
  for (const s of ["far", "near"]) { if (st[s]?.hide) continue; const o = { ...D0[s], ...(st[s] ?? {}) }, scr = st[s]?.to ?? ((s === "near") === (R.f > 0) ? st.handL : st.handR); if (scr) { o.grip = R.inv(scr); delete o.W; if (st[s]?.ang === undefined) delete o.ang; } A[s] = arm(R, { bend: 1, side: 1, l: [.88, .86], max: 1.2, size: .95, w0: .215, droop: .3, cover: 1.42, thin: .95, tex: id, clip: id + "c", col: { f: C.gkim, d: C.gkimD, l: mix(C.gkim, C.gkimPat, .35) }, owner: `granny.${(s === "near") === (R.f > 0) ? "L" : "R"}`, ...o, S: sho[s] }); }
  R.defs += `<clipPath id="${id}c"><path d="${path(R.P(T.pts))}"/></clipPath>`;
  const P2 = (p) => R.T(p).slice(0, 2), nh = A.near && P2(A.near.grip), fh = A.far && P2(A.far.grip), fold = pose === "folded", fA = A.far?.sleeve ?? "", nA = A.near?.sleeve ?? "", bodyS = feet + bow + skirt + body + aprn + band;
  return { back: fold ? "" : fA, front: `<defs>${R.defs}</defs>` + bodyS + (fold ? fA + (A.far?.hand ?? "") : "") + HH.back + neck + col + nA + HH.front, hands: (fold ? "" : A.far?.hand ?? "") + (A.near?.hand ?? ""), parts: { body: bodyS, head: HH.back + HH.front, nearArm: nA, farArm: fA, nearHand: A.near?.hand ?? "", farHand: A.far?.hand ?? "" },
    at: { ...HH.at, neck: P2(N), head: { x: c[0], y: c[1], k: R.k }, handL: R.f > 0 ? nh : fh, handR: R.f > 0 ? fh : nh, near: nh, far: fh, waist: P2(Q(.65, .4)), foot: P2([.1, 0]), shoulder: { near: P2(sho.near), far: P2(sho.far) }, miss: { near: (A.near?.miss ?? 0) * R.k, far: (A.far?.miss ?? 0) * R.k } } };
}

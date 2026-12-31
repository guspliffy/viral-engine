// One drop, one coin: ADI (B2), eight and wide awake. SOFT PUPPETS for the shots the movement base cannot do. Head: ty-adi-head.mjs. Whole boy on the base: makeAdi() (LIB/folklore/base/people/toyol.mjs).
// ============================== USAGE ==============================
//   import { adi, adiAt, ADI_POSES, bag, adiHead, ADI_EXPR } from "./folklore/cast/ty-adi.mjs";      per frame: TY.resetIds(); TY.mood(...) first
//   adi(pose, st, head) -> { back, front, hands, svg, at }      draw: back, [what lies between: jar], front, [blanket, cloth, bowl], hands.   svg = all three
//   adiAt(pose, t, (t) => st, (t) => head) -> the same, alive: hair trails him, blinks are in. Take this one in scenes.
//   st    x, y = the REST CENTRE OF HIS HEAD = TP.VIEWS[...].heads.adi (reach, slip: no head, see there)      k = px per hh      t, seed      breath 1 (0 = holds it)      u 0..1 = the pose's own move      rim { side: -1 | 1, col, a }
//   head  what adiHead takes: expr, look, blink, talk; yaw / roll / pitch only to override the pose
//   at    px: headAt, neck, shoulderL / R, handL, handR (screen sides) + the head's crown chin mouth eyeL eyeR ear cheek + the pose's own
//   poses (view, shot)
//     inBed      (BED 1, 9, 11) sits up against his pillow, only the eyes over the blanket. at.edge = the blanket's upper edge as points left -> right: draw the blanket from it over `front`, then `hands`.
//                fists 1 | 2 | 0; edge -.3..1 (hh the edge sinks: 0 = nose, .5 = chin free)
//     turned     (BED 34) lies on his side, face to the wall at screen LEFT, lids pressed. at.edge; one arm lies over the blanket, the hand grips it. grip 0..1 (fingers dig in, a slow squeeze)
//     sideSleep  (WALL 13) on his back, head at screen left, feet right. at.edge (runs down over his chest); the arm on it rises with his breath
//     face       (EYES 17b, 18a, 20b; k 620) on the pillow from above: head, neck, vest, string. at.edge = blanket under his chin
//     chest      (NECK 22b; k 470) from the front; head = null leaves the head out. u 0..1 = the free hand comes up and closes on the bag; tear 0..1 = the string snaps, the bag tips and its mouth opens.
//                at.mouth [x, y] = the marble falls from here (from tear .35), at.bag = its middle
//     kneelPlay  (FLICK 24) on his knees, side view to the right; st.floor px = the boards (default y + 2.28 k). flick 0..1 = thumb and finger snap (0 cocked, .5 gone), shake 0..1, back 0..1 = thrown back by relief.
//                bag 0..1 how full (null = no bag). at.flick = the marble lies here
//     jarThrow   (JARW 15) u 0 = in the air .. 1 = lies over the lid, arms round it, cheek on it. st.x, y = where his head STARTS (heads.adi); jar: { x, y (top of the lid), w, h } px. Jar between `back` and `front`
//     crackEye   (CRACK 27; k 560) cheek, ear and one eye from the side, his hand on the plank. edge [x, y] px = where the hand holds (null = no hand)
//     reach      (SIDE 20; FLOOR 3) only his thin bare arm: from [x, y] (outside the frame), to [x, y] = the palm; hand "open" | "relax" | ...; handTo + u blends (3: from "fist" to "open"); aim deg; stretch 0..1 trembles
//     slip       (CLOTH 31) two small hands from below. u 0..1 = the whole act: lifts the corner (.0-.25), slips the coin (.25-.55), lets go, smooths twice (.62-.95). corner, slot, smooth: [x, y] px (defaults fit TP.CLOTH).
//                at.lift 0..1 (how far the corner is up), at.corner [x, y] (the cloth hangs here), at.coin [x, y, visible 0..1]: draw the cloth between front and hands
//   bag({ x, y (knot), k, ang, fill 0..1, open 0..1 }) -> { svg, at: { mouth, mid } }
//   ---- on the movement base (makeAdi / makeMama of LIB/folklore/base/people/toyol.mjs), made for this film: const mv = ADI_MOVES.lift({ a: mom, b: adi }), once;  per frame: f = mv.at(q), scene(f.people, f.solids, camera({ ...mv.cam, t })).svg
//   mv.cam = the camera whose heads land on TP.VIEWS (k = px per hh). q = plain numbers, no clock but t: people breathe and blink with it. face, faceB = head options of a (Mama) and b (Adi). f.at(cam) -> px of the pose's points
//     lift       (MORN 7)  q { t, up 0..1 (from her chest to high over her), turn 0..1 (a quarter with him), kick }       his arms fly
//     warmHands  (HANDS 12) q { t, rub 0..1 (strength), blow 0..1 (he bends down and blows), look 0..1 (he looks up at her) }     f.at -> hands
//     wind       (JARW 16) { a: adi } q { t, wind 0..3 (turns of the string round the lid), pull 0..1 (pulls it tight, leans back), down 0..1 (lets go, bends to the stone on the floor), downL (the same for his left hand alone: it may leave the lid sooner), stone null | 0..1 (0 on the floor .. 1 on the lid), press 0..1 (its weight: stone, hands and shoulders sink a little into the lid) }     f.at -> string (his hand), stone [x, y] middle of the stone
//     hugKneel   (JETTY 25) = MOVES.hugKneel with the pair's numbers; q { t } 0..5.6 (falls round her neck at 1.4-2.4)
//   Pure functions of their numbers: no state, no random, no clock.
// ===================================================================
import * as TY from "../../legend-toy-look.mjs";
import * as TP from "../../legend-toy-plan.mjs";
import * as LZ from "../../legend-lz-look.mjs";
import * as HD from "./lz-hands.mjs";
import { adiHead, ADI_EXPR, blinkAt, path, sample, tubePts, R1, sm, LW, fillP, line, inkP, stroke, brush, blob, clipped, rimIn } from "./ty-adi-head.mjs";
import { MOVES, blendReach } from "../base/moves.mjs";
import { kneelTall } from "../base/moves-pair.mjs";
import { standing } from "../base/stand.mjs";
import { reach, surf, within, solved } from "../base/figure.mjs";
import { add, sub, mul, unit, mv, Ry } from "../../kit/skeleton.mjs";
export { adiHead, ADI_EXPR, blinkAt };
const { M, E, lerp, clamp, mix, uid, hash } = TY, D = Math.PI / 180, TAU = Math.PI * 2;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const L2 = (a, b, u) => a.map((v, i) => Array.isArray(v) ? L2(v, b[i], u) : lerp(v, b[i], u)), add2 = (a, b) => [a[0] + b[0], a[1] + b[1]], mid = (a, b, u = .5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ---------- hands and arms: the simple mitten of lz-hands.mjs in his skin, thinner; ids of ours
const ours = (s) => { const m = {}; return s ? s.replace(/\blz([a-z]*)(\d+)/g, (q) => (m[q] ??= uid("h"))).replaceAll(LZ.E.ink, E.ink) : ""; };
const skin = () => ({ f: M.skin, s: M.skinS, l: M.skinL }), HS = .88, ARM = [.8, .74];
export function limb({ from, to, k, pose = "relax", poseTo, u = 0, aim, bent = 0, side = 1, bend = 1, len = ARM, slack = .1, min = .56, w = .7, hs = HS, owner = "adi", far, elbow, holds, touch, by, edge, under }) {
  const hw = LW(k), full = len[0] + len[1], base = { k, size: "child", side, to: poseTo, u, scale: hs, skin: skin(), lw: hw }; let W = to.slice(0, 2), a = null, am = aim;
  for (let i = 0; i < 4; i++) {
    const d = Math.hypot(W[0] - from[0], W[1] - from[1]) / k, tot = Math.min(full, Math.max(min * full, d * (1 + slack) + .6 * slack * full));
    a = HD.arm({ from, to: W, k, size: "child", skin: skin(), len: [tot * len[0] / full, tot * len[1] / full], bend, w, lw: hw, far, elbow, owner: i === 3 ? owner : undefined, fore: tot / full, holding: !!holds, edge }); if (i === 3) break;
    if (aim === undefined) am = a.dir + bent; if (by !== "wrist") W = HD.wristFor(pose, { ...base, aim: am, grip: to });
  }
  const h = HD.hand(pose, { ...base, aim: am, x: a.wrist[0], y: a.wrist[1], far, owner, fdir: a.dir, stub: a.stub, holds, touch, under });
  return { arm: ours(a.svg), hand: ours(h.svg), under: ours(h.under), over: ours(h.over), svg: ours(a.svg + h.svg), at: h.at, a };
}
// a small fist over an edge, seen from its back: mitten with three soft lobes that hang over the edge, thumb beside them. ang 0 = the edge runs level, the lobes hang down
export function clutch(x, y, k, { ang = 0, side = 1, squeeze = 0, rim, thumb = true } = {}) {
  const s = k * .62, c = Math.cos(ang * D), n = Math.sin(ang * D), q = squeeze * .03, P = ([a, b, z]) => { const u = a * side * s, v = b * s; return [x + u * c - v * n, y + u * n + v * c, ...(z ? [z] : [])]; };
  const L = [[-.2, -.1], [-.12, -.2], [.02, -.235], [.16, -.2], [.225, -.1], [.235, .06], [.215, .155 - q], [.165, .175 - q], [.112, .15 - q], [.09, .172 - q], [.03, .2 - q], [-.035, .165 - q], [-.06, .172 - q], [-.12, .175 - q], [-.17, .12 - q], [-.205, .02]].map(P), d = path(L), w = LW(k);
  let i = fillP(path([[-.24, -.1], [-.14, -.05], [-.15, .06], [-.1, .1], [-.02, .1], [.06, .12], [.16, .09], [.2, .02], [.3, .02], [.3, .3], [-.3, .3]].map(P)), M.skinS, .75) + stroke([[-.1, -.17], [.03, -.2], [.14, -.165]].map(P), .03 * k, M.skinL, .8) + rimIn(L, rim, Math.max(4, .017 * k));
  i += [[.1, .06], [-.045, .07]].map(([a, b]) => stroke([[a, b], [a + .002, b + .05], [a, b + .1]].map(P), w * .75, mix(M.skinS, E.ink, .6))).join("");
  const T = [[-.17, -.06], [-.255, -.0], [-.27, .09], [-.215, .14], [-.15, .09], [-.12, .01]].map(P);
  return { svg: (thumb ? fillP(path(T), M.skin) + inkP(path(T), w) : "") + fillP(d, M.skin) + clipped(d, i) + inkP(d, w) + (thumb ? "" : ""), at: [x, y] };
}

// ---------- the rig: hh from the centre of his head -> screen
function rig(st, S = {}) {
  const k = st.k, t = st.t ?? 0, seed = st.seed ?? 5, br = (st.breath ?? 1) * Math.sin(t / 3.4 * TAU + seed) * .014, sh = (st.shake ?? 0) * .006, dx = (S.dx ?? 0) + sh * (Math.sin(t * 59) * .7 + Math.sin(t * 41 + 1) * .5), dy = S.dy ?? 0;
  const T = (p) => [st.x + (p[0] + dx) * k, st.y + (p[1] + dy) * k, ...(p[2] ? [1] : [])];
  return { k, t, seed, br, T, P: (L) => L.map(T), lw: LW(k), rim: st.rim };
}
// one painted piece: fill, cut shadows, light, folds, rim, ink. shade / light / folds in hh
function piece(R, L, o = {}) {
  const pts = R.P(L), d = path(pts), c = o.col ?? M.vest, sh = o.colS ?? M.vestD; let i = o.pat ? `<path d="${d}" fill="url(#${o.pat})"/>` : "";
  for (const q of o.light ?? []) i += fillP(path(R.P(q)), o.colL ?? M.vestL, .8);
  for (const q of o.shade ?? []) i += fillP(path(R.P(q)), sh, o.sa ?? .6);
  for (const [a, b, w, bow = 0] of o.wedge ?? []) { const A = R.T(a), B = R.T(b), m = R.T([(a[0] + b[0]) / 2 + bow, (a[1] + b[1]) / 2]), W = w * R.k; i += fillP(path([[...A, 1], m, [...B, 1], [B[0] + W, B[1], 1], [m[0] + W * .55, m[1]]]), sh, .55) + stroke([A, m, B], R.lw * .6, mix(sh, E.ink, .55)); }
  for (const q of o.folds ?? []) i += stroke(R.P(q), R.lw * .7, mix(sh, E.ink, .6));
  i += (o.inside ?? "") + (o.rim === false ? "" : rimIn(pts, R.rim, Math.max(4, .017 * R.k)));
  return fillP(d, c) + clipped(d, i) + (o.noInk ? "" : inkP(o.ink ? path(R.P(o.ink), false) : d, R.lw * (o.lw ?? 1)));
}
const skinPiece = (R, L, o = {}) => piece(R, L, { col: M.skin, colS: M.skinS, colL: M.skinL, ...o });
// the check of his sarong: ONE pattern; place, turn and size follow the cloth
export function checks(x, y, k, rot = 0, size = .3) {
  const id = uid("q"), s = size * k / 60;
  return { id, def: `<pattern id="${id}" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform="translate(${R1(x)} ${R1(y)}) rotate(${R1(rot)}) scale(${Math.round(s * 1e4) / 1e4})"><path d="M0 0h60v60h-60z" fill="${M.check}"/><path d="M0 6h60v20h-60z" fill="${M.checkD}" opacity=".7"/><path d="M8 0h20v60h-20z" fill="${M.checkD}" opacity=".7"/><path d="M0 41h60M0 47h60M43 0v60M49 0v60" stroke="${M.checkR}" stroke-width="3.4" fill="none"/><path d="M0 16h60M18 0v60" stroke="${mix(M.check, M.vest, .5)}" stroke-width="1.8" opacity=".7" fill="none"/></pattern>` };
}
const sarong = (R, L, o = {}) => { const a = R.T(o.at ?? L[0]), p = checks(a[0], a[1], R.k, o.rot ?? 0); return p.def + piece(R, L, { col: M.check, colS: mix(M.checkD, E.ink, .35), pat: p.id, sa: .5, ...o }); };
// the square patch with its big stitches: four corners in hh
function patch(R, Q) {
  const P = R.P(Q.map((p) => [...p, 1])), d = path(P), w = R.lw * .6, c = mid(P[0], P[2]); let st = "";
  for (let e = 0; e < 4; e++) { const a = P[e], b = P[(e + 1) % 4]; for (let j = 0; j < 4; j++) { const m = mid(a, b, (j + .5) / 4 + (hash(e * 5 + j) - .5) * .06), v = [m[0] - c[0], m[1] - c[1]], l = Math.hypot(...v), r = .034 * R.k; st += `M${R1(m[0] - v[0] / l * r)} ${R1(m[1] - v[1] / l * r)}L${R1(m[0] + v[0] / l * r)} ${R1(m[1] + v[1] / l * r)}`; } }
  return fillP(d, M.patch) + clipped(d, fillP(path([P[3], mid(P[3], P[0], .3), mid(P[2], P[1], .22), P[2]]), M.bagD, .5)) + line(d, w, mix(M.vestD, E.ink, .7)) + line(st, w, mix(M.vestD, E.ink, .8));
}
const neckInk = (R, b = 0) => [-1, 1].map((g) => line(path(R.P([[g * .1, .34], [g * .1, .44], [g * .107, .53 - b * .2]]), false), R.lw)).join("");
const cord = (P, k) => { const C = sample(P, 5), w = Math.max(3, .022 * k); return brush(C, C.map(() => w + LW(k) * .8)) + brush(C, C.map(() => w), M.cord) + brush(C.map((p) => [p[0] - w * .15, p[1] - w * .2]), C.map(() => w * .3), M.bag, .7); };

// ---------- the marble bag, hh from its knot
export function bag({ x, y, k, ang = 0, fill = 1, open = 0, rim }) {
  const c = Math.cos(ang * D), s = Math.sin(ang * D), T = ([a, b, z]) => [x + (a * c - b * s) * k, y + (a * s + b * c) * k, ...(z ? [z] : [])], P = (L) => L.map(T), w = LW(k), f = lerp(.62, 1, fill), o = open;
  const S = [[-.045, .0], [-.09, .07], [-.15 * f, .18], [-.172 * f, .3], [-.13 * f, .4], [-.03, .435], [.08 * f, .42], [.165 * f, .33], [.158 * f, .2], [.095, .08], [.045, .0]], d = path(P(S));
  const ruff = [[-.042, .012, 1], [-.075 - .05 * o, -.05], [-.105 - .045 * o, -.1, 1], [-.05, -.085 - .02 * o], [-.012, -.118 + .02 * o, 1], [.04, -.088 - .02 * o], [.1 + .045 * o, -.108, 1], [.08 + .05 * o, -.045], [.042, .012, 1]], rd = path(P(ruff));
  const MB = [[-.085, .335, .062, M.glassB], [.0, .36, .062, M.glassB], [.088, .33, .06, mix(M.glassB, M.swirl2, .55)], [-.042, .262, .058, M.swirl], [.048, .262, .058, mix(M.glassB, M.check, .7)]].slice(0, Math.round(lerp(1, 5, fill)));
  let i = fillP(path(P([[.02, -.05], [.03, .12], [.1, .22], [.09, .34], [-.02, .41], [-.14, .36], [-.2, .5], [.3, .5], [.3, -.05]])), M.bagD, .6);
  for (const [a, b, r, col] of MB) { const [mx, my] = T([a * f, b]), q = path(blob(mx, my, r * k, r * k, a * 90 + 7, .02, 9)); i += fillP(q, mix(col, M.bag, .22)) + clipped(q, stroke([[mx - r * .6 * k, my + r * .5 * k], [mx, my + r * .1 * k], [mx + r * .5 * k, my - r * .6 * k]], r * .5 * k, col === M.swirl ? M.glassBL : M.swirl, .8) + fillP(path(blob(mx - r * .35 * k, my - r * .4 * k, r * .24 * k, r * .18 * k, 3, .05, 7)), M.glassBL)) + line(q, w * .5, mix(M.bagD, E.ink, .5)); }
  i += [[[-.02, .02], [-.05, .1], [-.09, .17]], [[.01, .02], [.015, .1], [.0, .17]], [[.03, .02], [.06, .09], [.1, .16]]].map((q) => stroke(P(q), w * .7, mix(M.bagD, E.ink, .55))).join("") + stroke(P([[-.1 * f, .13], [-.145 * f, .2], [-.155 * f, .29]]), .02 * k, mix(M.bag, M.vestL, .5), .9) + rimIn(P(S), rim);
  const lip = o > .05 ? fillP(path(P([[-.085 - .04 * o, -.085], [-.01, -.075 - .05 * o], [.08 + .04 * o, -.09], [.02, -.06 + .02 * o]])), mix(M.bagD, E.ink, .65), clamp(o * 2)) : "";
  const tie = P([[-.058, -.012], [0, .012], [.058, -.012]]);
  return { svg: fillP(d, M.bag) + clipped(d, i) + inkP(d, w) + fillP(rd, M.bag) + clipped(rd, fillP(path(P([[.0, -.13], [.02, .02], [.2, .02], [.2, -.13]])), M.bagD, .5) + stroke(P([[-.05, -.08], [-.025, -.03], [-.012, .01]]), w * .6, mix(M.bagD, E.ink, .5)) + stroke(P([[.05, -.08], [.028, -.03], [.015, .01]]), w * .6, mix(M.bagD, E.ink, .5))) + inkP(rd, w * .9) + lip + (o < .6 ? stroke(tie, w * 2.4) + stroke(tie, w * 1.2, M.cord) : ""), at: { mouth: T([0, -.1]), mid: T([0, .25]) } };
}

// ---------- the trunk from the front: neck, collar bones, vest, down to y1. hh; `arms` are drawn by the pose
const TR = [[-.1, .3, 1], [-.105, .52], [-.17, .63], [-.34, .7], [-.425, .8], [-.42, .98], [-.34, 1.2], [-.32, 2.0, 1], [.32, 2.0, 1], [.34, 1.2], [.42, .98], [.425, .8], [.34, .7], [.17, .63], [.105, .52], [.1, .3, 1]];
const VE = [[-.285, .672, 1], [-.19, .648, 1], [-.175, .8], [-.1, .93], [0, .965], [.1, .93], [.175, .8], [.19, .648, 1], [.285, .672, 1], [.255, .84], [.285, 1.0], [.355, 1.1, 1], [.345, 1.5], [.362, 1.9], [.365, 2.1, 1], [.12, 2.14], [-.14, 2.13], [-.365, 2.09, 1], [-.362, 1.9], [-.345, 1.5], [-.355, 1.1, 1], [-.285, 1.0], [-.255, .84]];
function trunk(R, { b = 0 } = {}) {
  const lift = (L) => L.map(([x, y, z]) => [x * (1 + b * .6 * sm(.7, 1, y)), y - b * sm(.55, .8, y) * (1 - sm(1.4, 2, y)), ...(z ? [z] : [])]);
  let s = skinPiece(R, lift(TR), { shade: [[[-.14, .3], [.14, .3], [.13, .56], [.04, .66], [-.07, .62]], [[-.5, .8], [-.36, .84], [-.3, 1.1], [-.5, 1.2]]], folds: [], ink: lift(TR).slice(0, 8), rim: false }) + inkP(path(R.P(lift(TR).slice(8)), false), R.lw);
  const f = mix(M.skinS, E.ink, .4); s += stroke(R.P(lift([[-.04, .69], [-.13, .672], [-.22, .7]])), R.lw * .8, f) + stroke(R.P(lift([[.04, .69], [.13, .672], [.22, .7]])), R.lw * .8, f) + stroke(R.P(lift([[-.03, .72], [0, .745], [.03, .72]])), R.lw * .5, f);
  s += piece(R, lift(VE), { shade: [[[-.4, .6], [-.25, .7], [-.21, .95], [-.25, 1.3], [-.2, 1.7], [-.24, 2.3], [-.5, 2.3]], [[.4, 1.94], [.1, 2.05], [-.2, 1.99], [-.2, 2.3], [.5, 2.3]]], light: [[[.2, .7], [.26, .7], [.24, .9], [.3, 1.12], [.29, 1.5], [.2, 1.4], [.22, 1.1]]],
    folds: [[[-.3, 1.16], [-.17, 1.24], [-.07, 1.25]], [[.32, 1.18], [.21, 1.28], [.13, 1.3]], [[-.28, 1.72], [-.12, 1.66], [-.02, 1.67]], [[.12, .985], [.19, .88], [.215, .74]], [[-.215, .74], [-.19, .88], [-.12, .985], [0, 1.01], [.12, .985]]], inside: patch(R, [[.09, 1.45], [.29, 1.42], [.31, 1.68], [.1, 1.7]]) });
  return s;
}
const headOf = (R, st, head, H, def) => { if (head === null) return { back: "", front: "", at: {} }; const p = R.T([...H]); return adiHead({ x: p[0], y: p[1] - R.br * .35 * R.k, k: R.k, t: R.t, seed: R.seed, rim: st.rim, ...def, ...(head ?? {}) }); };
const out = (h, o, R, H) => ({ back: "", front: "", hands: "", ...o, at: { headAt: R.T(H), ...h.at, ...o.at } });

// from the side: the armhole shows his shoulder; the arm grows out of it (its round root loses the ink on the neck side)
const armhole = (R, L) => { const d = path(R.P(L)); return fillP(d, M.skin) + clipped(d, stroke(R.P([L[2], L[3], L[4], L[5]]), .05 * R.k, M.skinS, .8)) + inkP(d, R.lw * .8); };
const root = (R, S, to, far) => { const [x, y] = S, l = Math.hypot(to[0] - x, to[1] - y) || 1, u = [(to[0] - x) / l, (to[1] - y) / l], c = far ? mix(M.skin, M.skinS, .45) : M.skin; return fillP(path([[-.105, -.05], [-.03, -.1], [.045, -.068], [.02, .0], [.045, .068], [-.03, .1], [-.105, .05]].map(([a, b]) => [x + (u[0] * a - u[1] * b) * R.k, y + (u[1] * a + u[0] * b) * R.k])), c); };

// ================================================================ THE POSES
const smallFoot = (R, L, sh) => skinPiece(R, L, { shade: sh ? [sh] : [] });
const POSES = {
  inBed(st, head) {
    const R = rig(st), e = st.edge ?? 0, by = R.br * .5, h = headOf(R, st, head, [0, 0], { yaw: 30, roll: -7, expr: "hiddenEyes" }), n = st.fists ?? 1, ED = [[-1.0, .62], [-.66, .36], [-.34, .2], [0, .165], [.3, .19], [.58, .33], [.84, .56], [1.02, .82]].map(([x, y]) => [x, y + e - by]);
    const sh = skinPiece(R, [[-.12, .3], [-.14, .52], [-.44, .66], [-.56, .9], [-.6, 1.5, 1], [.5, 1.5, 1], [.48, .92], [.38, .7], [.1, .54], [.1, .3]], { shade: [[[-.2, .3], [.2, .3], [.12, .6], [-.1, .66]]] }) + piece(R, [[-.36, .62, 1], [-.22, .56, 1], [-.12, .8], [.08, .82], [.2, .58, 1], [.32, .66, 1], [.4, 1.5, 1], [-.5, 1.5, 1]]);
    const c1 = clutch(...R.T([.42, .235 + e - by]), R.k, { ang: 14, side: 1, rim: st.rim }), c2 = clutch(...R.T([-.47, .26 + e - by]), R.k, { ang: -20, side: -1, rim: st.rim });
    return out(h, { back: h.back + sh, front: h.front, hands: (n > 0 ? c1.svg : "") + (n > 1 ? c2.svg : ""), at: { edge: R.P(ED), neck: R.T([-.02, .5]), shoulderL: R.T([-.5, .8]), shoulderR: R.T([.42, .8]), handL: c2.at, handR: c1.at } }, R, [0, 0]);
  },
  turned(st, head) {
    const R = rig(st), by = R.br, g = st.grip ?? .5, sq = g * (.6 + .4 * Math.sin(R.t * 2.1)), h = headOf(R, st, head, [0, 0], { yaw: -52, roll: -24, expr: "shutTight", lying: true }), S = [.36, .74 - by], ED = [[-.95, .86], [-.62, .74], [-.3, .78], [0, .92], [.3, 1.0], [.62, .92], [.86, .82], [1.05, .98]].map(([x, y]) => [x, y - by * .7]);
    const body = skinPiece(R, [[-.02, .28], [-.1, .5], [-.3, .66], [-.4, 1.3, 1], [.86, 1.3, 1], [.78, .84], [.58, .58], [.34, .44], [.26, .24]], { shade: [[[-.1, .3], [.3, .24], [.36, .46], [.14, .6], [.0, .8], [-.4, .9]]] }) + piece(R, [[.3, .5, 1], [.42, .46, 1], [.62, .6], [.8, .86], [.88, 1.3, 1], [-.34, 1.3, 1], [-.32, .84], [-.14, .74, 1], [.06, .8], [.24, .68]], { shade: [[[-.4, .8], [0, .84], [.2, .92], [.24, 1.4], [-.5, 1.4]]] });
    const a = limb({ from: R.T([.44, .72 - by]), to: R.T([-.52, .84 - by * .6]), elbow: R.T([.16, 1.12 - by * .8]), k: R.k, pose: "fist", aim: 196, side: -1, owner: "adi.L" }), c = clutch(...R.T([-.55, .8 - by * .6]), R.k, { ang: -8, side: -1, squeeze: sq, rim: st.rim });
    return out(h, { back: h.back, front: body + h.front, hands: a.arm + root(R, R.T([.44, .72 - by]), a.a.elbow) + c.svg, at: { edge: R.P(ED), neck: R.T([.1, .5]), shoulderR: R.T(S), shoulderL: R.T([-.2, .8]), handL: c.at } }, R, [0, 0]);
  },
  sideSleep(st, head) {
    const R = rig(st), b = R.br * 1.6, h = headOf(R, st, head, [0, 0], { yaw: 52, roll: -78, expr: "asleep", lying: true }), ED = [[1.12, -.5 - b], [1.06, -.3 - b * .8], [1.12, 0], [1.24, .28], [1.2, .52]];
    const body = skinPiece(R, [[.28, -.14], [.5, -.12], [.68, -.3 - b], [1.0, -.42 - b], [1.6, -.44 - b, 1], [1.6, .5, 1], [.9, .48], [.6, .4], [.44, .16], [.28, .14]], { shade: [[[.3, .02], [.55, .06], [.8, .3], [1.6, .36], [1.6, .6], [.3, .5]]] }) + piece(R, [[.76, -.36 - b, 1], [.78, -.2], [.92, -.08], [.8, .08], [.66, .2, 1], [.7, .38, 1], [1.0, .42], [1.6, .5, 1], [1.6, -.46 - b, 1], [1.05, -.45 - b]], { shade: [[[.6, .24], [1.6, .2], [1.6, .6], [.6, .6]]] });
    const a = limb({ from: R.T([.8, .16]), to: R.T([1.62, -.34 - b]), elbow: R.T([1.42, .24 - b * .4]), k: R.k, pose: "rest", aim: -20, side: -1, owner: "adi.R" });
    return out(h, { back: h.back, front: body + h.front, hands: a.svg + root(R, R.T([.8, .16]), a.a.elbow), at: { edge: R.P(ED), neck: R.T([.45, 0]), shoulderR: R.T([.8, .16]), handR: a.at.grip } }, R, [0, 0]);
  },
  face(st, head) {
    const R = rig(st), b = R.br, h = headOf(R, st, head, [0, 0], { yaw: 0, roll: -5, expr: "calm", lying: true }), ED = [[-.92, .98], [-.55, .9], [-.2, .945], [.15, .93], [.5, .885], [.92, .96]].map(([x, y]) => [x, y - b * 1.4]);
    return out(h, { back: h.back + trunk(R, { b }) + cord(R.P([[-.098, .5], [-.137, .62], [-.08, .84], [-.02, 1.1]]), R.k) + cord(R.P([[.098, .5], [.137, .62], [.09, .84], [.02, 1.1]]), R.k) + neckInk(R, b), front: h.front, at: { edge: R.P(ED), neck: R.T([0, .5]), shoulderL: R.T([-.38, .8]), shoulderR: R.T([.38, .8]) } }, R, [0, 0]);
  },
  chest(st, head) {
    const R = rig(st), b = R.br, u = ease(st.u ?? 1), tr = clamp(st.tear ?? 0), snap = sm(0, .22, tr), tip = sm(.12, .6, tr), h = headOf(R, st, head, [0, 0], { yaw: 0, pitch: 8, expr: "frightened" }), k = R.k;
    const K = [lerp(0, .03, tip), 1.1 - b + .1 * tip + .04 * u], ang = 52 * tip + 3 * Math.sin(R.t * 2) * (1 - u), B = bag({ x: R.T(K)[0], y: R.T(K)[1], k: k, ang, open: tip, rim: st.rim });
    const down = limb({ from: R.T([-.385, .83]), to: R.T([-.47, 2.42]), elbow: R.T([-.5, 1.52]), k, pose: "relax", aim: 92, side: -1, owner: "adi.R" });
    const el = [lerp(.52, .6, u), lerp(1.52, 1.4, u)], a = limb({ from: R.T([.385, .83]), to: R.T([lerp(.46, K[0] + .03 - .1 * tip, u), lerp(2.38, K[1] + .2, u)]), elbow: R.T(el), k, pose: "open", poseTo: "fist", u: sm(.75, 1, u), aim: lerp(92, 196, u), side: -1, owner: "adi.L", holds: u > .95, hs: .9 });
    // the string: whole, or snapped on his right side: the short end whips up to the neck, the long one hangs from the bag
    const N1 = [-.098, .5], N2 = [.098, .5], wh = Math.sin(tr * 16) * (1 - tr), left = tr < .02 ? cord(R.P([N1, [-.137, .62], [-.09, .84], K]), k) : cord(R.P([N1, [-.137, .62], [-.17 - .1 * wh, lerp(.8, .74, snap)], [-.21 - .16 * snap - .05 * wh, lerp(.9, .8, snap) - .06 * wh]]), k) + cord(R.P([K, [K[0] - .1, K[1] - .12 + .04 * wh], [K[0] - .22 - .05 * snap, K[1] - .06 + .1 * snap], [K[0] - .3 - .06 * snap, K[1] + .1 * snap + .05 * wh]]), k);
    const right = cord(R.P([N2, [.137, .62], [.11 + .02 * tip, .84], K]), k);
    const lap = sarong(R, [[-.33, 1.9], [-.4, 2.3], [-.44, 3.3, 1], [.44, 3.3, 1], [.4, 2.3], [.33, 1.9]], { shade: [[[-.5, 1.9], [.5, 1.9], [.5, 2.12], [-.1, 2.2], [-.26, 2.6], [-.24, 3.4], [-.5, 3.4]]], folds: [[[-.1, 2.2], [-.06, 2.7], [-.08, 3.3]], [[.2, 2.2], [.24, 2.5], [.22, 2.9]]] });
    return out(h, { back: h.back + down.svg + lap + trunk(R, { b }) + right + left + neckInk(R, b), front: h.front + a.arm, hands: B.svg + a.hand, at: { mouth: B.at.mouth, bag: B.at.mid, neck: R.T([0, .5]), shoulderL: R.T([-.385, .83]), shoulderR: R.T([.385, .83]), handL: down.at.grip, handR: a.at.grip } }, R, [0, 0]);
  },
  kneelPlay(st, head) {
    const v = ease(st.back ?? 0), R = rig({ ...st, shake: (st.shake ?? .6) * (1 - v) }), F = ((st.floor ?? st.y + 2.28 * st.k) - st.y) / st.k - 2.28, k = R.k, b = R.br, H = L2([.02, 0], [-.7, .02], v), lo = (L) => L.map(([x, y, z]) => [x, y + F * sm(.9, 1.7, y), ...(z ? [z] : [])]), Q = (A, B) => lo(L2(A, B, v));
    const h = headOf(R, st, head, H, { yaw: lerp(60, 48, v), roll: lerp(12, -16, v), pitch: lerp(12, -10, v), expr: { from: "playFear", to: "breatheOut", u: v } });
    const VA = [[-.4, .55, 1], [-.25, .53, 1], [-.17, .7], [-.03, .82, 1], [.01, 1.08 - b], [-.06, 1.4], [-.14, 1.72, 1], [-.55, 1.84], [-1.04, 1.7, 1], [-1.0, 1.34], [-.84, .92], [-.62, .66]], VB = [[-1.0, .56, 1], [-.86, .54, 1], [-.72, .7], [-.55, .82, 1], [-.45, 1.08 - b], [-.38, 1.4], [-.34, 1.72, 1], [-.66, 1.84], [-1.08, 1.72, 1], [-1.17, 1.35], [-1.2, .96], [-1.12, .68]];
    const NA = [[-.32, .3], [-.42, .52], [-.62, .7], [-.6, 1.1, 1], [-.1, 1.1, 1], [0, .84], [-.06, .62], [-.05, .42], [-.06, .3]], NB = [[-.98, .3], [-1.0, .52], [-1.14, .72], [-1.0, 1.1, 1], [-.6, 1.1, 1], [-.53, .84], [-.68, .62], [-.72, .44], [-.72, .3]];
    const SA = [[-1.05, 1.6], [-1.24, 1.84], [-1.22, 2.1], [-1.06, 2.27, 1], [-.5, 2.28], [.12, 2.28, 1], [.32, 2.2], [.36, 2.02], [.2, 1.82], [-.12, 1.58, 1]], SB = [[-1.1, 1.62], [-1.26, 1.84], [-1.24, 2.1], [-1.08, 2.27, 1], [-.5, 2.28], [.12, 2.28, 1], [.3, 2.2], [.33, 2.03], [.12, 1.84], [-.32, 1.6, 1]];
    const foot = smallFoot(R, lo([[-1.0, 2.02], [-1.3, 2.04], [-1.56, 2.12], [-1.68, 2.2], [-1.62, 2.28], [-1.3, 2.28], [-.95, 2.28]]), lo([[-.9, 2.2], [-1.3, 2.18], [-1.7, 2.24], [-1.7, 2.4], [-.9, 2.4]]));
    const nk = lo(L2([[-.22, .56], [-.12, .66], [-.02, .82]], [[-.86, .56], [-.72, .68], [-.56, .84]], v)), bagAt = lo(L2([[.08, 1.12]], [[-.44, 1.14]], v))[0], sw = (st.shake ?? .6) * 3 * Math.sin(R.t * 9);
    const S1 = lo(L2([[-.42, .8]], [[-.9, .8]], v))[0], S2 = lo(L2([[-.14, .78]], [[-.7, .8]], v))[0], fl = st.flick ?? 0, sn = sm(.38, .46, fl) * (1 - sm(.7, 1, fl)), hit = [.66, 2.16 + F];
    const far = limb({ from: R.T(S2), to: R.T(L2([.34, 2.2 + F], [-.02, 1.84 + F], v)), k, pose: "relax", aim: lerp(70, 40, v), side: 1, bend: -1, far: true, owner: "adi.L" });
    const near = limb({ from: R.T(S1), to: R.T(L2(add2(hit, [.05 * sn, -.03 * sn]), [-1.56, 2.16 + F], v)), k, pose: v < .5 ? "pinch" : "relax", poseTo: v < .5 ? (sn > 0 ? "point" : "relax") : undefined, u: v < .5 ? Math.max(sn, sm(.15, .5, v)) : 0, aim: lerp(38 - 8 * sn, 118, v), side: 1, bend: lerp(-1, 1, sm(.3, .7, v)), owner: "adi.R" });
    const bg = st.bag === null ? null : bag({ x: R.T(bagAt)[0], y: R.T(bagAt)[1], k: k * .9, ang: sw, fill: st.bag ?? 1, rim: st.rim });
    const front = foot + skinPiece(R, Q(NA, NB), { rim: false, shade: [Q([[-.4, .4], [0, .42], [-.05, .66], [-.3, .8], [-.7, .9]], [[-1, .4], [-.7, .44], [-.7, .66], [-.9, .8], [-1.2, .9]])] }) + sarong(R, Q(SA, SB), { rot: -8, shade: [lo([[-1.3, 2.0], [-.6, 2.14], [.4, 2.12], [.4, 2.4], [-1.3, 2.4]])], folds: [lo([[-.2, 1.66], [-.4, 1.9], [-.8, 2.04]]), lo([[-.1, 1.72], [.0, 1.9], [.02, 2.1]]), lo([[-.98, 1.74], [-.98, 1.95], [-.86, 2.1]])] }) +
      piece(R, Q(VA, VB), { shade: [Q([[-1.1, 1.0], [-.8, .9], [-.72, 1.3], [-.6, 1.6], [-.1, 1.62], [-.1, 1.9], [-1.1, 1.9]], [[-1.3, 1.0], [-1.0, .9], [-.95, 1.3], [-.8, 1.6], [-.34, 1.62], [-.3, 1.9], [-1.3, 1.9]])], folds: [Q([[-.62, 1.2], [-.5, 1.3], [-.36, 1.32]], [[-.98, 1.2], [-.84, 1.3], [-.72, 1.32]]), Q([[-.7, 1.62], [-.5, 1.58], [-.3, 1.6]], [[-.9, 1.62], [-.7, 1.58], [-.5, 1.6]])], inside: patch(R, Q([[-.44, 1.36], [-.22, 1.38], [-.26, 1.62], [-.48, 1.58]], [[-.72, 1.36], [-.5, 1.38], [-.5, 1.62], [-.74, 1.6]])) });
    const hole = armhole(R, Q([[-.37, .56], [-.25, .68], [-.23, .88], [-.3, 1.08], [-.46, 1.12], [-.58, .98], [-.56, .72]], [[-.95, .56], [-.83, .68], [-.76, .9], [-.8, 1.1], [-.96, 1.13], [-1.08, .98], [-1.06, .72]]));
    return out(h, { back: h.back + far.svg, front: front + hole + (bg ? cord(R.P([...nk, bagAt]), k) + bg.svg : "") + h.front, hands: near.svg + root(R, R.T(S1), near.a.elbow), at: { flick: R.T([hit[0] + .1, 2.24 + F]), neck: R.T(L2([-.18, .5], [-.84, .5], v)), shoulderL: R.T(S1), shoulderR: R.T(S2), handL: far.at.grip, handR: near.at.grip } }, R, H);
  },
  jarThrow(st, head) {
    const u = clamp(st.u ?? 1), v = ease(u), k = st.k, jar = st.jar ?? { x: 540, y: 1318, w: 250, h: 298 }, land = [jar.x + .1 * k, jar.y - .36 * k], hop = -Math.sin(Math.PI * clamp(u / .8)) * .35 * k * (u < .8 ? 1 : 0), sq = sm(.72, .86, u) * (1 - sm(.86, 1, u));
    const R = rig({ ...st, x: lerp(st.x, land[0], v), y: lerp(st.y, land[1], sm(.15, 1, u)) + hop + sq * .05 * k }), F = jar.h / k + .36, Q = (A, B) => L2(A, B, v), b = R.br;
    const h = headOf(R, st, head, [0, 0], { yaw: lerp(48, 14, v), roll: lerp(20, 76, v), expr: { from: "brave", to: "shutTight", u: v } });
    const VA = [[-.36, .42, 1], [-.66, .52], [-.95, .75], [-1.2, 1.0], [-1.36, 1.22, 1], [-.98, 1.6, 1], [-.7, 1.32], [-.42, 1.04], [-.1, .76, 1], [-.14, .56]], VB = [[-.58, -.3 - b, 1], [-.95, -.4 - b], [-1.4, -.28], [-1.72, .04], [-1.86, .42, 1], [-1.36, .72, 1], [-1.12, .52], [-.86, .4], [-.58, .32, 1], [-.5, .06]];
    const SA = [[-1.36, 1.16, 1], [-1.72, 1.4], [-2.02, 1.7], [-2.18, 1.98, 1], [-1.86, 2.24], [-1.56, 2.4, 1], [-1.26, 2.05], [-.96, 1.62, 1]], SB = [[-1.86, .36, 1], [-2.06, .72], [-2.12, 1.2], [-2.14, F - .2, 1], [-1.74, F - .14], [-1.32, F - .2, 1], [-1.3, 1.1], [-1.36, .68, 1]];
    const NA = [[-.18, .3], [-.36, .42], [-.5, .62], [-.3, .9], [0, .7], [.06, .5], [.08, .34]], NB = [[-.3, -.16], [-.52, -.26 - b], [-.74, -.2], [-.74, .3], [-.5, .3], [-.38, .22], [-.28, .16]];
    const leg = (dx, dy, far) => { const A = [[-1.8, 2.05], [-2.2, 2.2], [-2.62, 2.0], [-2.86, 1.8]], B = [[-1.6, F - .14], [-1.95, F - .1], [-2.4, F - .1], [-2.66, F - .1]], C = sample(R.P(Q(A, B).map(([x, y]) => [x + dx, y + dy])), 4), w = tubePts(C, (s) => (s < .72 ? lerp(.125, .075, s / .72) : lerp(.075, .085, (s - .72) / .28)) * k, {}); const d = path(w); return fillP(d, far ? mix(M.skin, M.skinS, .5) : M.skin) + clipped(d, fillP(path(w.map(([x, y]) => [x, y + .07 * k])), M.skinS, .6)) + inkP(d, R.lw); };
    const s1 = R.T(Q([-.48, .72], [-.75, .04])), s2 = R.T(Q([-.14, .66], [-.62, -.12])), jx = (jar.x - land[0]) / k, hw = jar.w / k / 2;
    const near = limb({ from: s1, to: R.T(Q([.9, 1.06], [jx + hw * .5, 1.0])), k, pose: "open", poseTo: "spreadBack", u: v, aim: lerp(18, 28, v), side: 1, bend: 1, owner: "adi.R", touch: v > .9 });
    const far = limb({ from: s2, to: R.T(Q([1.02, .74], [jx + hw * 1.02, .4])), k, pose: "open", poseTo: "grip", u: v, aim: lerp(4, 62, v), side: 1, bend: -1, far: true, owner: "adi.L", touch: v > .9 });
    const front = piece(R, Q(NA, NB), { col: M.skin, colS: M.skinS, rim: false }) + sarong(R, Q(SA, SB), { rot: lerp(38, 4, v), folds: [Q([[-1.3, 1.4], [-1.6, 1.7], [-1.8, 2.05]], [[-1.7, .6], [-1.76, 1.0], [-1.74, 1.5]]), Q([[-1.1, 1.6], [-1.4, 1.95], [-1.6, 2.2]], [[-1.5, .7], [-1.5, 1.1], [-1.46, 1.5]])], shade: [Q([[-1.0, 1.6], [-1.4, 1.8], [-1.9, 2.1], [-1.5, 2.6], [-.9, 2.0]], [[-1.6, .7], [-1.62, 1.1], [-1.6, 1.8], [-1.2, 1.8], [-1.2, .7]])] }) +
      piece(R, Q(VA, VB), { shade: [Q([[-.1, .8], [-.6, .98], [-1.2, 1.4], [-.98, 1.8], [-.1, 1.2]], [[-.5, .16], [-1.0, .22], [-1.6, .5], [-1.3, .9], [-.5, .5]])], folds: [Q([[-.7, .7], [-.8, .9], [-.8, 1.1]], [[-1.0, -.2], [-1.06, 0], [-1.0, .2]]), Q([[-1.1, 1.0], [-1.1, 1.2], [-1.0, 1.36]], [[-1.5, 0], [-1.5, .24], [-1.36, .44]])], inside: patch(R, Q([[-1.02, 1.0], [-.82, 1.16], [-.98, 1.36], [-1.18, 1.18]], [[-1.42, .1], [-1.18, .12], [-1.2, .36], [-1.46, .34]])) });
    return out(h, { back: leg(.16, -.08, true) + leg(0, 0) + far.svg, front: front + h.front, hands: armhole(R, Q([[-.4, .5], [-.28, .62], [-.3, .82], [-.44, .98], [-.62, .92], [-.68, .72], [-.56, .55]], [[-.64, -.2 - b], [-.56, -.04], [-.58, .16], [-.72, .28], [-.9, .2], [-.94, 0], [-.82, -.18 - b]])) + near.svg + root(R, s1, near.a.elbow) + (v > .8 ? far.hand : ""), at: { neck: R.T(Q([-.12, .5], [-.46, 0])), shoulderL: s1, shoulderR: s2, handL: near.at.grip, handR: far.at.grip, lid: land } }, R, [0, 0]);
  },
  crackEye(st, head) {
    const R = rig(st), h = headOf(R, st, head, [0, 0], { yaw: 80, expr: "sadEyesFull", look: [.7, .15] }), k = R.k, e = st.edge === undefined ? [330, st.y + .62 * k] : st.edge;
    const body = skinPiece(R, [[-.38, .3], [-.42, .55], [-.62, .7], [-.8, 1.2], [-.8, 2.4, 1], [.2, 2.4, 1], [.22, 1.2], [.1, .8], [.0, .6], [.02, .4]], { shade: [[[-.4, .3], [.1, .4], [.0, .64], [-.2, .8], [-.4, 2.4], [-.9, 2.4], [-.9, .7]]] }) + piece(R, [[-.46, .62, 1], [-.28, .6, 1], [-.16, .8], [.13, .94, 1], [.24, 1.3], [.24, 2.4, 1], [-.9, 2.4, 1], [-.86, 1.1], [-.7, .8]], { shade: [[[-1, .7], [-.5, .8], [-.4, 1.4], [-.4, 2.4], [-1, 2.4]]] });
    const c = e && clutch(e[0], e[1], k * .82, { ang: -90, side: 1, rim: st.rim });
    return out(h, { back: h.back + body, front: h.front, hands: c ? c.svg : "", at: { neck: R.T([-.18, .5]), handR: c?.at } }, R, [0, 0]);
  },
  reach(st) {
    const k = st.k ?? 300, t = st.t ?? 0, tr = (st.stretch ?? 0) * .008 * k, to = [st.to[0] + tr * Math.sin(t * 23), st.to[1] + tr * Math.sin(t * 31 + 1)], from = st.from ?? [st.to[0] - 1.3 * k, st.to[1] + 1.1 * k], d = Math.hypot(to[0] - from[0], to[1] - from[1]) / k;
    const a = limb({ from, to, k, pose: st.hand ?? "open", poseTo: st.handTo, u: st.u ?? 0, aim: st.aim, side: st.side ?? 1, bend: st.bend ?? 1, slack: .02, len: [Math.max(.76, d * .5), Math.max(.68, d * .44)], w: .72, owner: "adi.R", edge: true });
    return { back: "", front: "", hands: a.svg, at: { handR: a.at.grip, palm: a.at.grip, tip: a.at.tip } };
  },
  slip(st) {
    const k = st.k ?? 420, u = clamp(st.u ?? 0), co = st.corner ?? [330, 1330], sl = st.slot ?? [470, 1240], smo = st.smooth ?? [560, 1130], lift = sm(.13, .26, u) * (1 - sm(.56, .66, u)), up = [co[0] - .02 * k, co[1] - .3 * k * lift], inn = sm(.2, .42, u) * (1 - sm(.44, .56, u)), sw = sm(.54, .69, u), w1 = -Math.sin(clamp((u - .69) / .28) * TAU) * (u > .69 && u < .97 ? 1 : 0), lv = sm(.6, .8, u);
    const gone = sm(.97, 1, u), A = [lerp(up[0] - .5 * k * sm(.13, 0, u), co[0] - .5 * k, lv), lerp(up[1] + .5 * k * sm(.13, 0, u), co[1] + 1.95 * k, lv)], rest = [sl[0] + .75 * k, sl[1] + .75 * k], cv = L2(u > .43 ? [sl[0] + .26 * k, sl[1] + .3 * k] : rest, sl, inn), B = L2(L2(cv, [smo[0] + w1 * .3 * k, smo[1] + Math.abs(w1) * .03 * k], sw), [rest[0], rest[1] + .5 * k], gone);
    const a = limb({ from: [co[0] - .75 * k, 2010 + 1.5 * k * lv], to: A, k, pose: "pinch", aim: -58, side: 1, bend: 1, len: [.9, .9], owner: "adi.L", edge: true, holds: lift > .1 }), b = limb({ from: [sl[0] + 1.0 * k, 2020], to: B, k, pose: "pinch", poseTo: "push", u: sw, aim: lerp(228, 244, sw) + 10 * w1, side: -1, bend: -1, len: [.95, .95], owner: "adi.R", edge: true, holds: u < .42 });
    return { back: "", front: inn > .02 && u < .54 ? b.svg : "", hands: a.svg + (inn > .02 && u < .54 ? "" : b.svg), at: { lift, corner: up, coin: [...B, u < .43 ? 1 : 0], handL: A, handR: B } };
  },
};
export const ADI_POSES = Object.keys(POSES);
export function adi(pose, st, head) { const f = POSES[pose]; if (!f) throw new Error(`ty-adi: no pose "${pose}" (have ${ADI_POSES.join(", ")})`); const r = f(st, head); return { ...r, svg: r.back + r.front + r.hands }; }
export function adiAt(pose, t, stF, hF = () => ({})) {
  const S = typeof stF === "function" ? stF : () => stF, st = { ...S(t), t }, hd = hF(t); if (hd === null) return adi(pose, st, null);
  const h0 = { blink: "auto", ...hd }; let a0 = null;
  const past = (q) => { const p = S(q), z = hF(q) ?? {}; return { x: p.x ?? 0, y: p.y ?? 0, yaw: z.yaw ?? 0, roll: z.roll ?? 0 }; }; void a0;
  return adi(pose, st, st.x === undefined ? h0 : { ...h0, past });
}

// ================================================================ MOVES OF THIS FILM on the movement base (all numbers in hh; one unit = Mama's head)
const SD = { L: 1, R: -1 }, sides = ["L", "R"], go3 = (yaw, v) => mv(Ry(yaw), v), look3 = (o, f = {}) => ({ look: [0, 0], ...f, ...o }), L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const sitting = (P, o) => { const p = P.prop, kn = p.hip - p.knee, ft = (e) => ({ ball: [e, 0.12, kn * .98 + .22 * p.foot], planted: false, pitch: 16 }); return standing(P, { t: o.t, yaw: o.yaw, pos: o.pos, face: o.face, pose: { root: [0, o.seat + (P.kind === "child" ? .26 : .33), 0], pitch: o.pitch ?? 3, bend: o.bend ?? 4, side: o.side ?? 0, twist: o.twist ?? 0, feet: { L: ft(p.hw * 1.35), R: ft(-p.hw * 1.35) }, legPole: [.25, .9, .6], breath: Math.sin(o.t * 1.8 + (o.seed ?? 0)), breathAmp: .02, head: o.head } }); };
export const ADI_MOVES = {
  lift({ a, b, face, faceB }) {
    const pa = a.prop, pb = b.prop;
    return { id: "lift", dur: 2, fast: true, cam: { x: 607, y: 2335, k: 250, yaw: 0 }, at(q = {}) {
      if (typeof q === "number") q = { t: q, up: ease(q / 1.1), turn: ease((q - .2) / 1.6) };
      const { t = 0, up = 1, turn = .5, kick = 1 } = q, yaw = lerp(86, 56, turn), X = (v) => go3(yaw, v), br = Math.sin(t * 2), H = lerp(1.15, 3.04, up) + .04 * Math.sin(t * 3.1), z = lerp(.92, 1.0, up);
      const A = standing(a, { t, yaw, pos: [0, 0, 0], stance: pa.hw * 1.6, face: look3(face, { look: [.4, -.7], blink: blinkAt(t, 4) }), pose: { root: [0, pa.hip - .02, -.06 * up], pitch: -3 * up, bend: -5 * up, head: { nod: -15 * up, yaw: -16 }, breath: br, breathAmp: .02 } });
      for (const S of sides) A.pose.feet[S] = { ...A.pose.feet[S], planted: false };   // she turns on small steps under the frame
      const B = standing(b, { t, yaw: yaw + 180, pos: add([0, 0, 0], X([0, H, z])), face: look3(faceB, { look: [-.4, .6], blink: blinkAt(t, 8) }) });
      B.pose = { ...B.pose, root: [0, pb.hip, 0], feet: Object.fromEntries(sides.map((S) => [S, { ball: [SD[S] * pb.hw * 1.4, .18 + .1 * SD[S] * kick * Math.sin(t * 7), -.1 - .16 * up + .1 * SD[S] * kick * Math.sin(t * 7)], planted: false, pitch: 34 }])), pitch: 12 * up, bend: 4, side: 2 * Math.sin(t * 3), head: { nod: 6 * up, yaw: 52, tilt: 4 * Math.sin(t * 2.6) }, breath: br, breathAmp: .02 }; B._s = null;
      for (const S of sides) { const sd = SD[S], g = surf(B, pb.shoulder - .5, 180 + sd * 98, .1), r = within(A, S, { p: g.p, aim: X([-sd * .2, .75, .55]), palm: mul(g.n, -1), pose: "chest", pole: [.8, -.7, .1] }); reach(A, S, r.p, r);
        const s = solved(B).J["shoulder" + S], fl = .1 * Math.sin(t * 5 + sd), w = within(B, S, { p: add(s, go3(yaw + 180, [sd * 1.12, lerp(-.3, .42, up) + fl * sd, .34])), aim: go3(yaw + 180, [sd, .35 * up, .15]), palm: go3(yaw + 180, [0, -.3, 1]), pose: "palm", pole: [.4, -.8, -.2] }); reach(B, S, w.p, w); }
      return { people: [A, B], solids: [], at: (cam) => ({}) };
    } };
  },
  warmHands({ a, b, face, faceB }) {
    const seat = 1.62;
    return { id: "warmHands", dur: 4, fast: true, cam: { x: 548, y: 2262, k: 320, yaw: 0 }, at(q = {}) {
      if (typeof q === "number") q = { t: q, rub: ease((q - .3) / .5) * (1 - ease((q - 1.8) / .4)), blow: ease((q - 1.4) / .5) * (1 - ease((q - 2.4) / .5)), look: ease((q - 2.4) / .6) };
      const { t = 0, rub = 1, blow = 0, look = 0 } = q, rb = rub * .09 * Math.sin(t * 9), p = [-.1, seat + 1.06 + .1 * blow, .98];
      const A = sitting(a, { t, yaw: -27, pos: [.92, 0, 0], seat, seed: 3, side: 1, bend: 7, face: look3(face, { look: [-.6, .35], blink: blinkAt(t, 4) }), head: { nod: 8, yaw: -7, tilt: 3 } });
      const B = sitting(b, { t, yaw: 30, pos: [-.8, 0, .05], seat, seed: 8, pitch: 3 + 6 * blow, bend: 5 + 12 * blow, face: look3(faceB, { look: [lerp(.5, .7, look), lerp(.6, -.6, look)], blink: blinkAt(t, 8) }), head: { nod: lerp(7, -9, look) + 8 * blow, yaw: 8, tilt: -3 * look } });
      const put = (st, S, v, r) => { const w = within(st, S, { p: add(p, v), pose: "cover", ...r }); reach(st, S, w.p, w); };
      put(A, "R", [.02, -.05, -.07], { aim: [-1, .12, .25], palm: [0, .2, 1], pole: [.05, -.7, -.9] }); put(A, "L", [.05, .0, .04], { aim: [-1, .1, .1], palm: [0, .2, -1], pole: [.6, -.9, -.1] });
      put(B, "L", [.0 + rb, .04, -.17], { aim: [1, .14, .1], palm: [0, 0, 1], pole: [.05, -.7, -.9] }); put(B, "R", [-.04 - rb, .0, .16], { aim: [1, .1, -.12], palm: [0, 0, -1], pole: [.6, -.9, .1] });
      return { people: [A, B], solids: [], at: (cam) => ({ hands: cam.px(p).slice(0, 2) }) };
    } };
  },
  wind({ a, face }) {   // down 0..1 = from the string down to the stone on the floor
    const pa = a.prop, K = kneelTall(pa, 52), J = [.98, .5], R = .56;   // the jar stands before him to his left; lid at hh LID over the floor
    return { id: "wind", dur: 4, fast: true, cam: { x: 334, y: 1612, k: 210, yaw: 0, tilt: .12 }, lid: 1.42, at(q = {}) {
      if (typeof q === "number") q = q < 2.2 ? { t: q, wind: 3 * ease(q / 1.8), pull: ease((q - 1.7) / .35) } : { t: q, wind: 3, pull: 1 - ease((q - 2.2) / .4), down: ease((q - 2.2) / .7), stone: clamp((q - 2.95) / 1.05) };
      const { t = 0, wind = 0, pull = 0, stone = null, press = 0 } = q, yaw = 38, lid = 1.42, st = clamp(q.down ?? (stone === null ? 0 : 1)), sL = clamp(q.downL ?? st), sR = st, su = st ? ease(stone ?? 0) : 0, ph = wind * TAU, low = st * (1 - ease(su * 2.2)), br = Math.sin(t * 1.9);
      const A = standing(a, { t, yaw, pos: [.24, 0, -.08], face: look3(face, { look: [.5, .6], blink: blinkAt(t, 8) }), pose: { ...K, pitch: 14 - 18 * pull + 14 * low + 7 * press, bend: 13 - 10 * pull + 10 * low + 6 * press, twist: -14 * low, head: { nod: 10 + 6 * low, yaw: 6, tilt: 3 * Math.sin(ph) * (1 - st) }, breath: br, breathAmp: .02 } });
      // the hand with the string runs round the neck of the jar (behind it the string is passed on: the hand stays on his side of it), the other one holds the lid
      const w = [J[0] - .42 + R * .42 * Math.cos(ph + 2.4), lid - .08 + .05 * Math.sin(ph), J[1] + .2 + R * .42 * Math.sin(ph + 2.4)], tight = add([J[0] - .95, lid + .22, J[1] + .35], [0, 0, 0]), sp = L3([.1, .52, 1.05], [J[0], lid + .3, J[1]], su), S0 = add(sp, [0, .55 * Math.sin(Math.PI * su) - .07 * press, 0]);
      const X = (v) => go3(yaw, v), put = (S, r) => { const z = within(A, S, r); reach(A, S, z.p, z); return z.p; }; let rope = w;
      const rec = { L: [{ p: L3([J[0] + .26, lid + .1, J[1] - .1], [J[0] + .12, lid + .1, J[1] + .1], pull), aim: X([.1, -.15, 1]), palm: [0, -1, 0], pose: "cover", pole: [.8, -.6, -.2] }, { p: add(S0, [.3, -.08, .1]), aim: unit([-.2, -.3, .8]), palm: unit([-1, .3, 0]), pose: "hold", pole: [.7, -.6, -.2] }],
        R: [{ p: L3(w, tight, pull), aim: X([.35, -.1, 1]), palm: X([.3, -1, 0]), pose: "grip", pole: [.8, -.6, -.2] }, { p: add(S0, [-.33, -.08, .06]), aim: unit([.3, -.3, .8]), palm: unit([1, .3, 0]), pose: "hold", pole: [.7, -.6, -.2] }] };
      for (const S of sides) { const [r0, r1] = rec[S], st = S === "L" ? sL : sR; if (st <= 0) { const p = put(S, r0); if (S === "R") rope = p; } else if (st >= 1) put(S, r1); else blendReach(A, S, within(A, S, r0), within(A, S, r1), st, { arc: 0, via: X([SD[S] * .12, 0, .1]) }); }
      return { people: [A], solids: [], at: (cam) => ({ string: cam.px(rope).slice(0, 2), stone: cam.px(S0).slice(0, 2), lid: cam.px([J[0], lid, J[1]]).slice(0, 2), foot: cam.px([J[0], 0, J[1]]).slice(0, 2) }) };
    } };
  },
  // the hug, cheek at cheek: she kneels three-quarter to us (screen right), he hangs round her neck with his back half to us, and both turn their laughing faces out to us as the arms close
  hugKneel(o) {
    const m = MOVES.hugKneel({ cheek: -1, high: "R", gap: .95, ...o }), cy = -142;
    return { ...m, cam: { x: 650, y: 1650, k: 215, yaw: cy }, at: (q = {}) => {
      const t = typeof q === "number" ? q : q.t ?? 3, f = m.at(t), [a, b] = f.people, u = ease((t - 1.45) / .85), sq = Math.sin(t * 5.2) * ease((t - 2.2) / .5), turn = (p, base, from, to, nod, tilt) => { p.pose = { ...p.pose, head: { nod: nod[0] + (nod[1] - nod[0]) * u, tilt: tilt * u + 1.2 * sq, yaw: lerp(from, to, u) - base } }; p._s = null; };
      turn(a, 90 + cy, -58, -20, [4, 1], -8); turn(b, 270 + cy, 96, 54, [-6, 0], 7);
      // his arms go up round her neck: one over each of her shoulders, the hands lie on her nape and upper back
      const cl = ease((t - 1.4) / .95), nk = solved(a).J.neck, Y = (v) => go3(180 + 90, v); if (cl > 0) for (const S of sides) { const sd = SD[S], g = surf(a, a.P.prop.shoulder + .13, -sd * 150, .19), open = within(b, S, { p: add(nk, Y([sd * .5, -.7, -.2])), aim: Y([sd * .1, .12, 1]), palm: Y([-sd, 0, 0]), pose: "palm", pole: [.9, -.3, -.2] }), neck = within(b, S, { p: g.p, aim: Y([-sd * .7, -.2, .7]), palm: mul(g.n, -1), pose: "chest", pole: [.95, .3, 0] }); if (cl < 1) blendReach(b, S, open, neck, cl, { arc: .1, via: Y([sd * .16, .12, 0]) }); else reach(b, S, neck.p, neck); }
      a.face = { expr: "laugh", ...a.face, blink: o.face?.blink ?? blinkAt(t, 4), look: o.face?.look ?? [lerp(-.6, 0, u), .1] }; b.face = { expr: "laugh", ...b.face, blink: o.faceB?.blink ?? blinkAt(t, 8), look: o.faceB?.look ?? [lerp(.6, 0, u), 0] };
      return { ...f, at: () => ({}) }; } };
  },
};
void TP; void sub;

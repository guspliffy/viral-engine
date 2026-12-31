// Only in the mirror: THE GIRL AND THE YOUNG WOMAN, whole figures WITH their heads (movement base: person(), reach(), scene()). A3, 23 Dec 2026.
// ============================== USAGE ==============================
//   import { girlBody, womanBody } from "./folklore/cast/bd-women.mjs";      per frame: BD.resetIds(); resetIds() of base/figure.mjs; BD.mood() first
//   const g = girlBody(pose, { x, y (HEAD CENTRE px), k (px per hh), t, u 0..1, yaw (head), bodyYaw (default 0), pitch, roll, expr, look, talk, blink, crown, near, past })     -> { svg, back "", front = svg, at, notes }     svg = everything incl. the head
//     u = how far the move is; ease it yourself or give a plain ramp (it is eased inside once more, softly). The poses share one seat, so pose + u of one may follow the other without a jump: bed = wave u 0 = drop u 1 (nearly) .
//     "bed"   sits on her bed, legs folded, one hand (screen left) on the blanket          "wave"  u 0..1 the other hand comes up; it waves by itself by t (about 2 strokes a second)
//     "drop"  17: starts as wave u 1, u 0..1 the hand sinks into her lap, shoulders and head fall      "lean"  30: u 0..1 nearer to the camera (k grows to 1.22 x, y sinks a little), one arm comes at us: she holds the phone herself
//   const w = womanBody(pose, { ...same, tears, wet, leaf, rim, long })
//     "behindHim" small picture, upper body (whole: true = with the skirt, for the full frame); u 0..1: one open hand comes up beside her cheek (screen left) and waves very small, shy       draw the driver OVER her
//     "stand"  28: weight on the shod foot (screen right), the other foot bare, water drops off the hem. u 0..1: the short sleeve on SCREEN LEFT lifts toward him; NO arm in it: A1's root forearm starts at at.sleeve
//              root: false draws her own arm there instead (hanging)
//     "road"   24: half lying on the wet road, on one elbow; u 0..1 lifts one hand (it sinks a little by itself, tired). k 14 .. 120        x, y = head
//     "blink"  23: white dress, an arm thrown up against the light, hair in front of the face: no face. For 2 frames.  face: true = both arms up beside the face, eyes wide (expr, look, roll as given)
//     sizes: she is 5.85 hh tall. Soles are 5.33 hh below the head centre: sole y = y + 5.33 k (k 210, y 575 -> 1694)
//   at = the head's at + { handL, handR (screen left / right), shoulderL, shoulderR, sleeve: { p: [x, y], dir (deg, the way the arm goes on), r (half width px) }, soleL, soleR, hem: [[x, y] x 5], wrist* }
// ===================================================================
import * as BD from "../../legend-bd-look.mjs";
import { girlHead, womanHead } from "./bd-women-heads.mjs";
import { brush, curve } from "./kun-heads.mjs";
import { camera, scene, reach, solved, within, blob, skinOfRings, chainHulls } from "../base/figure.mjs";
import { person, SHAPE, ringsFor, skirtOf, grow, onArm, ringPts, add, mul, mv, taperLine } from "../base/wardrobe.mjs";
import { colour, shade, shadeLow, folds, scatter, buttons, vline, hline, trousers, onSleeve, sleeves } from "../base/garments.mjs";
import { arm, mixc } from "../base/limbs.mjs";
import { blendReach, hanging } from "../base/moves.mjs";
import { standing, footAt } from "../base/stand.mjs";
import { KATE_PROP } from "../base/people/kate.mjs";
import { MAMA_PROP } from "../base/people/kuntilanak.mjs";
const { M, E, lerp, clamp, hash, mix } = BD, R1 = (v) => Math.round(v * 10) / 10;
const ez = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, sm = (a, b, v) => ez((v - a) / (b - a));
const rootLit = (c, art) => ({ inside: (q) => { const [a, b] = q.C, r = q.H(0) * 1.25; return `<circle cx="${R1(a[0] - (b[0] - a[0]) * .3)}" cy="${R1(a[1])}" r="${R1(r)}" fill="${c.f}"/>` + art(q); }, foreInside: (q) => art({ ...q, fore: true }) });   // the sleeve starts in the light of the shoulder, no dark seam on the chest

// ================= the two persons. The head comes from the caller's numbers, not from the skeleton
const keep = {};   // the head's own points of the last draw
const headOf = (fn, key) => (st, a) => { const o = st.headO, h = fn({ ...a, ...o, t: st.t ?? 0, split: true }); keep[key] = h.at; keep.locks = h.locks ?? ""; return h; };
const midLocks = (P) => { const d = P.draw; P.draw = (st, cam) => { const L = d(st, cam); return { ...L, hairMid: (L.hairMid ?? "") + keep.locks }; }; return P; };   // her front locks: over the dress, under a lifted hand
export const GIRL_PROP = { ...grow(KATE_PROP, .94), H: 4.7, hip: 2.0, shoulder: 3.22, neck: 3.42, head: 4.12, sw: .315, ua: .57, fa: .52 };
export function makeGirl(o = {}) {
  const c = colour(M.pj, M.pjS, M.pjL), SK = { f: M.gskin, s: M.gskinS, l: M.gskinL }, prop = { ...GIRL_PROP }, dots = [[.12, .5], [.38, -.4], [.62, .45], [.9, -.35], [1.15, .4], [1.42, -.45], [1.66, .35], [1.88, -.3]];
  return person({
    id: o.id ?? "girl", kind: "child", prop, handLen: .4, headSize: 1, skin: SK, hangOut: .24, neckR: .125, rings: ringsFor(prop, [[.3, .425, .31], [.46, .425, .31], [.66, .41, .305, .01], [.86, .4, .295, .01], [1, .385, .27], [1.116, .34, .22, -.01], [1.196, .24, .18, -.01], [1.246, .17, .155]], {}), waist: prop.hip + .3, skirtLen: .3,
    top: { c, marks: (q) => shade(q.S, q.n, c.d, .4) + scatter(q.S, q.k, { rows: 6, cols: 11, r: .038, i0: q.n * .06, i1: q.n * .86 }, "dot", M.dot) + vline(q.S, 0, 0, q.n * .93, mixc(c.d, E.ink, .45), q.w * .7) + buttons(q, q.S, 5, [.14, .4, .66].map((v) => v * q.n), M.dot, .034)
      + [[-62, -30], [58, 26], [-40, -12]].map(([a, b], i) => vline(q.S, (v) => lerp(a, b, v), q.n * (.12 + .1 * i), q.n * (.42 + .06 * i), mixc(c.d, E.ink, .25), q.w * .55, { min: .1 })).join("") },
    collar: (q) => ({ front: flatCollar(q, c) }),
    arm: { widths: [.165, .17, .16, .15], cloth: () => c, cuff: .08, ...rootLit(c, onSleeve(dots, "dot", .036, M.dot)) },
    leg: trousers(prop, { up: .22, w: .42, d: .32, r: [.25, .2, .16], hem: .96 }), legC: { f: c.f, d: c.d },
    legMarks: (q) => scatter(q.G, q.k, { rows: 5, cols: 7, r: .036, i0: q.G.n * .3, i1: q.G.n * .92 }, "dot", M.dot),
    foot: { w: .115, h: .16, ankle: .095, shaft: .095, up: .3, col: () => ({ f: SK.f, d: SK.s }) },
    head: headOf(girlHead, "girl"),
  });
}
function flatCollar(q, c) {   // the round child's collar: two soft leaves that meet in front
  const { T, n, s, cam, w } = q, up = mv(s.Ru, [0, 1, 0]), R = (dy, a, b) => ({ c: add(T[n].c, mul(up, dy)), a: mul(T[n].a, a), b: mul(T[n].b, b) }), G = skinOfRings([R(-.17, 1.95, 1.9), R(-.1, 1.75, 1.7), R(.02, 1.12, 1.15)], cam);
  const e = (v) => 5 + 30 * Math.max(0, .55 - v) ** 1.6, L = (a, b) => { const d = G.patch(a, b, 0, 2, 8); return d ? blob([d], { f: mixc(c.f, c.l, .35), d: c.d }, cam, "", { sh: .03, w: w * .8 }) : ""; };
  return L((v) => e(v), 180) + L(-180, (v) => -e(v));
}
export const WOMAN_PROP = { ...grow(MAMA_PROP, .93), H: 5.85, hip: 2.95, knee: 1.58, shoulder: 4.42, neck: 4.62, head: 5.33, sw: .44, ua: 1.03, fa: .91 };
export function makeWoman(o = {}) { return midLocks(womanSpec(o)); }
function womanSpec(o) {
  const c = colour(M.dress, M.dressS, M.dressL), SK = { f: M.yskin, s: M.yskinS, l: M.yskinL }, prop = { ...WOMAN_PROP }, wetC = mix(M.dress, "#7f979c", .5), ln = mixc(c.d, E.ink, .42), nk = prop.shoulder - .06, CH = { f: M.yskin, s: mix(M.yskin, M.yskinS, .35), l: M.yskinL };
  const patch = (X, f, i, rf, ri, seed) => { if (X.seen(f, i) < .1) return ""; const P = Array.from({ length: 9 }, (_, j) => { const a = j / 9 * Math.PI * 2, r = .75 + .5 * hash(seed + j * 3.7); return X.pt(f + Math.cos(a) * rf * r, clamp(i + Math.sin(a) * ri * r, 0, X.n)); }); return `<path d="${curve(P)}" fill="${wetC}" opacity=".4"/>`; }, side = (X, a, n0, n1, op) => { const d = X.patch((v) => a + 9 * Math.sin(v * 9 + 1) * (1 - v * .4) - 6 * v, 96, n0, n1, 12); return d ? `<path d="${d}" fill="${c.d}" opacity="${op}"/>` : ""; };
  const crease = (X, L, z, w) => { const p = X.line(L.map(([f, v]) => [f, v * X.n]), .1); return p ? taperLine(p, w * z, { col: ln, a: .15, b: .6 }) : ""; };
  return person({
    id: o.id ?? "woman", kind: "woman", prop, handLen: .43, headSize: 1, skin: SK, hangOut: .16, neckR: .135, rings: ringsFor(prop, SHAPE.woman, { w: .98 }), waist: prop.hip + .36, skirtLen: 1.86, onePiece: true,
    top: { c, marks: (q) => shade(q.S, q.n, c.d, .45) + side(q.S, 50, 0, q.n * .8, .34) + patch(q.S, -8, q.n * .62, 26, q.n * .1, 3) + patch(q.S, 34, q.n * .3, 15, q.n * .12, 8)
      + crease(q.S, [[-34, .74], [-16, .66], [4, .69]], .8, q.w) + crease(q.S, [[30, .72], [12, .58], [2, .55]], .7, q.w) + crease(q.S, [[-52, .5], [-36, .3], [-30, .14]], .7, q.w) + crease(q.S, [[48, .46], [36, .26], [33, .12]], .7, q.w) + crease(q.S, [[-8, .3], [-4, .16], [-5, .06]], .6, q.w)
      + scoop(q, nk - .13, CH) },
    skirt: { rings: skirtOf([[0, .375, .305], [.1, .42, .35], [.35, .5, .43], [.7, .58, .5], [1, .65, .56]]), c, marks: (q) => shadeLow(q.Q, q.m, c.d, .42) + side(q.Q, 47, 0, q.m, .4) + folds(q.Q, q.m, c.d, [-140, 140, 62, -68, 24, -30, 2], .5, .12) + patch(q.Q, -12, q.m * .55, 16, q.m * .13, 12) + patch(q.Q, 40, q.m * .78, 13, q.m * .12, 17)
      + [-58, -36, -14, 9, 31, 54].map((f, i) => crease(q.Q, [[f, .03], [f * 1.05, .12], [f * 1.1 + 2, .2 + .16 * hash(i + 2)]], .62, q.w)).join("") + [[-24, .4], [16, .36], [46, .45]].map(([f, v]) => crease(q.Q, [[f, .97], [f * .97, .75], [f * .9, v]], .72, q.w)).join("") + hline(q.Q, q.m * .955, mixc(c.d, E.ink, .15), q.w * .4) },
    seamArt: (q, X) => shadeLow(X, X.n, c.d, .42) + (() => { const L = X.line([-88, -60, -30, 0, 30, 60, 88].map((f, i) => [X.at(3).mid + f, X.n * .52 + (i % 2 ? .06 : -.04)]), -.2); return L ? taperLine(L, q.w * .75, { a: 0, b: 0, col: ln }) : ""; })() + [-50, -26, -6, 18, 42].map((f, i) => crease(X, [[f, .5], [f * .98, .78], [f * .94, .98]], .5 + .1 * (i % 2), q.w)).join(""),
    collar: (q) => ({ front: underJaw(q, SK, CH), open: true }),
    arm: { widths: [.13, .125, .11, .085], cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, over: { ...SLEEVE, cloth: () => c, inside: (z) => { const A = onArm(z); return rootLit(c, () => "").inside(z) + [[.25, .3, .8, .05], [.4, -.5, .92, -.4], [.55, .6, .95, .5]].map(([a0, v0, a1, v1]) => { const m = A(a0, v0), e = A(a1, v1); return m && e ? taperLine([m.p, e.p], z.k * .012, { col: ln, a: .2, b: .6 }) : ""; }).join(""); } } },
    bareLegs: true, leg: { top: { h: prop.hip + .1, w: .34, d: .24 }, r: [.17, .135, .095], hem: .97 }, legC: { f: SK.f, d: SK.s }, legOver: (q) => { const a = q.cam.px(q.J["knee" + q.a]), b = q.cam.px(q.J["ankle" + q.a]), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], e = [lerp(a[0], b[0], .97), lerp(a[1], b[1], .97)], p = (u, v) => `${R1(e[0] + d[0] * u * q.k - d[1] * v * q.k)} ${R1(e[1] + d[1] * u * q.k + d[0] * v * q.k)}`; return `<path d="M${p(-.06, -.066)}L${p(.05, -.07)}L${p(.05, .07)}L${p(-.06, .066)}Z" fill="${SK.f}"/>`; },
    foot: { w: .125, h: .165, ankle: .095, shaft: .095, up: .3, col: () => ({ f: SK.f, d: SK.s }), marks: (q) => (q.S === "L" ? shoe(q) : "") },
    head: headOf(womanHead, "woman"),
  });
}
const SLEEVE = { to: .56, widths: [.185, .2, .215, .235], cuff: .05 };
function scoop(q, h0, CH) {   // the wide round neckline: skin above it, one soft line
  const { S, n, iOf, w, k } = q, i0 = iOf(h0), m = clamp(S.at(n - 1).mid, -40, 40) * .4, L = Array.from({ length: 17 }, (_, j) => { const v = j / 8 - 1; return S.pt(m + v * 86, lerp(i0, n - .15, Math.abs(v) ** 2.6)); }), top = Array.from({ length: 9 }, (_, j) => S.pt(m + 86 - j * 21.5, n)), up = top.map((p) => [p[0], p[1] - .06 * k]);
  return `<path d="M${[...L, ...up].map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L")}Z" fill="${CH.f}"/>` + taperLine(L, w * .95, { a: 0, b: 0 }) + taperLine(L.slice(2, -2).map((p) => [p[0], p[1] + .035 * k]), w * .4, { a: .2, b: .2, col: mixc(M.dressS, E.ink, .3) });
}
function underJaw(q, SK, CH) {   // neck and chest are one skin (no line where they meet) + the hand-cut shadow of the jaw
  const c = q.cam.px(q.J.neck), k = q.k, y = c[1], x = c[0]; return `<path d="M${R1(x - .118 * k)} ${R1(y - .16 * k)}H${R1(x + .118 * k)}L${R1(x + .16 * k)} ${R1(y - .07 * k)}L${R1(x + .2 * k)} ${R1(y + .1 * k)}H${R1(x - .2 * k)}L${R1(x - .16 * k)} ${R1(y - .07 * k)}Z" fill="${CH.f}"/><path d="${curve([[x - .117 * k, y - .3 * k], [x + .117 * k, y - .3 * k], [x + .117 * k, y - .08 * k], [x + .05 * k, y + .01 * k], [x - .05 * k, y - .05 * k], [x - .117 * k, y - .15 * k]], [0, 1])}" fill="${mixc(CH.f, SK.s, .55)}"/>` + [-1, 1].map((g) => taperLine([[.05, .185], [.12, .15], [.21, .165]].map(([u, v]) => [x + g * u * k, y + v * k]), .013 * k, { col: mixc(SK.s, E.ink, .3), a: .3, b: .7 })).join("");   // + the collarbones
}
function shoe(q) {   // one flat white shoe: everything of the foot below a soft opening
  const { sole, cam, k } = q, up = (p, v) => cam.px([p[0], p[1] + v, p[2]]).slice(0, 2), T = [[.2, -1.5, .1], [.5, -1.15, .08], [.66, -.55, .03], [.7, 0, .01], [.66, .55, .03], [.5, 1.15, .08], [.2, 1.5, .1]].map(([u, v, z]) => up(sole(u, v), z)), lo = k * .5, a = T[0], b = T.at(-1), d = `M${T.map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L")}L${R1(b[0] + .3 * k)} ${R1(b[1] + lo)}L${R1(a[0] - .3 * k)} ${R1(a[1] + lo)}Z`;
  return `<path d="${d}" fill="${M.shoeW}"/><path d="${d}" fill="${M.shoeWS}" transform="translate(0 ${R1(.115 * k)})" opacity=".8"/><path d="${curve(T, [], false)}" fill="none" stroke="${E.ink}" stroke-width="${R1(Math.max(1.4, .014 * k))}"/>`;
}

// the same picture in half the bytes: a blob's outlines are written once (clip and form share them), polygons lose the points nobody sees and are written as steps
const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : String(q).replace(/^(-?)0\./, "$1."); };
function thin(d) {
  if (/[^MLHVZ\d\s.,-]/.test(d)) return d; let out = "";
  for (const part of d.split("M").slice(1)) {
    const shut = part.includes("Z"), P = part.replace("Z", "").split("L").map((q) => q.trim().split(/[\s,]+/).map(Number)); if (P.some((q) => q.length !== 2 || q.some(Number.isNaN))) return d;
    const K = [P[0]]; for (let i = 1; i < P.length; i++) { const a = K[K.length - 1], p = P[i], b = P[i + 1]; if (b) { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; if (Math.abs((p[0] - a[0]) * y - (p[1] - a[1]) * x) / l < .28 && l < 90) continue; } K.push(p); }
    let x = Math.round(K[0][0] * 10), y = Math.round(K[0][1] * 10), s = `M${f1(x / 10)} ${f1(y / 10)}l`; for (let i = 1; i < K.length; i++) { const u = Math.round(K[i][0] * 10), v = Math.round(K[i][1] * 10), p = f1((u - x) / 10), q = f1((v - y) / 10); s += (i > 1 && p[0] !== "-" ? " " : "") + p + (q[0] === "-" ? "" : " ") + q; x = u; y = v; } out += s + (shut ? "z" : "");
  }
  return out || d;
}
export const slim = (svg) => svg.replace(/<clipPath id="(mb[a-z]+\d+)c">((?:<path d="[^"]*"\/>)+)<\/clipPath><defs><g id="\1">(.*?)<\/g><\/defs>/g, (all, id, a, b) => (a === b ? `<defs><path id="${id}" d="${[...a.matchAll(/d="([^"]*)"/g)].map((m) => m[1]).join("")}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>` : all)).replace(/ d="([^"]+)"/g, (all, d) => ` d="${thin(d)}"`).replace(/stroke="#1a1226" stroke-width="([\d.]+)"/g, (all, v) => `stroke="${E.ink}" stroke-width="${f1(v * .8)}"`).replaceAll("#1a1226", E.ink);   // and in the ink of this film, as fine as on the heads

// ================= the frame round every pose: the head centre lands on (x, y)
function stage(st, o, key, solids = []) {
  const k = o.k, tilt = o.tilt ?? .1, c0 = camera({ x: 0, y: 0, k, yaw: 0, tilt }), h0 = c0.px(solved(st).J.head), cam = camera({ x: o.x - h0[0], y: o.y - h0[1], k, yaw: 0, tilt }); cam.lt = o.lt ?? -1;
  st.headO = { ...o, k, yaw: o.yaw ?? 0, pitch: o.pitch ?? 0, roll: o.roll ?? 0 }; keep[key] = null;
  const R = scene([st], solids, cam), J = solved(st).J, px = (n) => cam.px(J[n]).slice(0, 2), sd = (n) => { const a = px(n + "L"), b = px(n + "R"); return a[0] < b[0] ? [a, b] : [b, a]; }, gp = (S) => { const h = st.hands?.[S], w = cam.px(J["wrist" + S]), a = h?.aim ? cam.dir(h.aim) : [0, 1]; return [w[0] + a[0] * st.P.handLen * .5 * k, w[1] + a[1] * st.P.handLen * .5 * k]; };
  const art = key === "woman" ? R.svg + ["L", "R"].filter((S) => !st.hide?.[S]).map((S) => { const a = cam.px(J["elbow" + S]), b = cam.px(J["wrist" + S]), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .3 * k) return ""; const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-d[1], d[0]], q = (u, v) => `${R1(b[0] + d[0] * u * k + n[0] * v * k)} ${R1(b[1] + d[1] * u * k + n[1] * v * k)}`; return `<path d="M${q(-.22, -.056)}L${q(.13, -.062)}L${q(.13, .062)}L${q(-.22, .056)}Z" fill="${st.P.skin(st).f}"/>`; }).join("") : R.svg;   // a bare wrist: no line between arm and hand
  const hs = [gp("L"), gp("R")].sort((a, b) => a[0] - b[0]), sh = sd("shoulder"), so = [cam.px(J.ballL), cam.px(J.ballR)].map((p) => p.slice(0, 2)).sort((a, b) => a[0] - b[0]), wr = sd("wrist");
  return { cam, svg: slim(art), R, J, at: { ...(keep[key] ?? {}), handL: hs[0], handR: hs[1], shoulderL: sh[0], shoulderR: sh[1], soleL: so[0], soleR: so[1], wristL: wr[0], wristR: wr[1] } };
}

// ================= THE GIRL: she faces us, so HER right hand (R) is on screen left
export function girlBody(pose, o0 = {}) {
  if (!["bed", "wave", "drop", "lean"].includes(pose)) throw new Error(`bd-women: girl has no pose "${pose}" (have bed, wave, drop, lean)`);
  const o = { t: 0, yaw: 0, seed: 1, ...o0 }, t = o.t, u = ez(o.u ?? (pose === "bed" ? 0 : 1)), P = makeGirl(), p = P.prop, br = Math.sin(t * 1.85), lean = pose === "lean" ? u : 0, sink = pose === "drop" ? u : 0, up = pose === "wave" ? u : pose === "drop" ? 1 - sm(0, .62, o.u ?? 1) : 0;
  if (lean) { o.k *= 1 + .22 * lean; o.y += .08 * o.k * lean; }
  const st = { P, pos: [0, 0, 0], yaw: o.bodyYaw ?? 0, t, pose: { root: [0, .3 - .03 * sink, 0], feet: { L: { ball: [-.3, .13, .62], yaw: -70 }, R: { ball: [.3, .1, .8], yaw: 70 } }, hands: {}, legPole: [1.4, .35, .5], pitch: 3 + 14 * lean + 3 * sink, bend: 4 + 10 * lean + 13 * sink, side: -2.5 * up * (1 - sink), breath: br * (1 - .5 * sink), breathAmp: .02 } };
  const W = (x, y, z) => { const h = solved(st).J.head; return [h[0] + x, h[1] + y, h[2] + z]; };   // hh from the head: x to screen right, y up
  // screen left: flat on the blanket beside her, takes her weight
  const bl = { p: W(-.96, -1.6, .16), aim: [-.5, -.8, .3], palm: [.25, -.6, -.8], pose: "relax", pole: [.35, -1, -.4] };
  if (lean > 0) { const ph = { p: W(-1.16, -1.3, .62), aim: [-.75, -.1, .7], palm: [1, 0, .4], pose: "hold", pole: [.4, -1, 0] }; blendReach(st, "R", bl, within(st, "R", ph), lean, { arc: 0, via: [-.1, 0, .2], aimVia: [-.3, .1, .8] }); } else { const q = within(st, "R", bl); reach(st, "R", q.p, q); }
  // screen right: in her lap, or up and waving
  const lap = within(st, "L", { p: W(.44, -1.78, .34), aim: [-.45, -.85, .3], palm: [-.2, -.4, -1], pose: "relax", pole: [.5, 0, -.75] });
  if (up > 0) { const on = sm(.55, 1, up), w = Math.sin(t * 11.5) * on, g = (14 + 17 * w) * Math.PI / 180, wv = within(st, "L", { p: W(.82 + .06 * w, -.52 - .015 * Math.abs(w), .3), aim: [Math.sin(g), Math.cos(g), .1], palm: [-.1, 0, 1], pose: "palm", pole: [1, -.8, .1] }); blendReach(st, "L", lap, wv, up, { arc: 0, via: [.28, 0, .25], aimVia: [.2, .2, .9] }); } else reach(st, "L", lap.p, lap);
  const pitch = (o.pitch ?? 0) + 7 * sink, roll = (o.roll ?? 0) + 3 * up * (1 - sink) + 1.2 * Math.sin(t * .9) + 5 * lean, S = stage(st, { ...o, y: o.y + .1 * o.k * sink + .012 * o.k * br, pitch, roll }, "girl");
  return { svg: S.svg, back: "", front: S.svg, at: S.at, notes: S.R.notes, cam: S.cam };
}

// ================= THE YOUNG WOMAN
export function womanBody(pose, o0 = {}) {
  if (!["behindHim", "stand", "road", "blink"].includes(pose)) throw new Error(`bd-women: woman has no pose "${pose}" (have behindHim, stand, road, blink)`);
  const o = { t: 0, yaw: 0, seed: 2, ...o0 }, t = o.t, u = ez(o.u ?? 0), P = makeWoman(), p = P.prop, br = Math.sin(t * 1.65), k = o.k; let extra = "", over = "", S;
  const W = (st) => (x, y, z) => { const h = solved(st).J.head; return [h[0] + x, h[1] + y, h[2] + z]; };
  if (pose === "behindHim") {
    const st = standing(P, { t, yaw: o.bodyYaw ?? 6, pose: { root: [0, p.hip - .014, 0], breath: br, breathAmp: .02, bend: 3 } }), w = W(st), h = hanging(st, "R", {}), wv = Math.sin(t * 7.2) * sm(.6, 1, u) * (.55 + .45 * Math.sin(t * 1.1 + 1)), g = (-10 + 9 * wv) * Math.PI / 180;
    if (u > 0) { const up = within(st, "R", { p: w(-.52 + .03 * wv, -.5, .55), aim: [Math.sin(g), Math.cos(g), .12], palm: [.12, 0, 1], pose: "palm", pole: [.55, -1, -.1] }); blendReach(st, "R", h, up, u, { arc: 0, via: [-.1, 0, .3], aimVia: [0, .1, 1] }); } st.covered = !o.whole;   // only the upper body is in the picture
    S = stage(st, { ...o, y: o.y + .008 * k * br }, "woman");
  } else if (pose === "stand") {
    // her left foot (screen right, shod) carries her; the bare one rests a little forward, heel light
    const w = p.hw, root = o.root !== false, st = standing(P, { t, yaw: o.bodyYaw ?? 0, shift: .1, pose: { root: [.1, p.hip - .025, 0], side: -2.6, feet: { L: footAt(p, w * .9, 0, 14), R: { ball: [-w * 1.25, .02, .16 + .47 * p.foot], yaw: -20, planted: true } }, breath: br, breathAmp: .018, bend: 2 + 2 * u } });
    const c = colour(M.dress, M.dressS, M.dressL); if (root) st.hide = { R: true };
    if (root) P.top.over = (q) => { const { J } = q, sh = q.cam.px(J.shoulderR), a = lerp(98, 141, u) + 1.2 * Math.sin(t * 1.3), l = p.ua * SLEEVE.to * k * lerp(1, .96, u), d = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], to = [sh[0] + d[0] * l, sh[1] + d[1] * l], ch = q.cam.px(J.chest);
      const r = arm({ from: sh.slice(0, 2), to, elbow: [(sh[0] + to[0]) / 2, (sh[1] + to[1]) / 2], k, widths: SLEEVE.widths, cloth: c, root: [(ch[0] - sh[0]) * .3, (ch[1] - sh[1]) * .42], lt: -1, cuff: SLEEVE.cuff, inside: (z) => { const A = onArm({ ...z, short: true, k }); return [[.3, .2, .75, -.1], [.45, -.5, .9, -.35]].map(([a0, v0, a1, v1]) => { const m = A(a0, v0), e = A(a1, v1); return m && e ? taperLine([m.p, e.p], q.w * .55, { col: mixc(c.d, E.ink, .4), a: .2, b: .6 }) : ""; }).join(""); } });
      P.sleeve = { p: to.map(R1), dir: R1(r.dir), r: R1(SLEEVE.widths[3] * k * .86) }; const n = [-d[1], d[0]], rw = SLEEVE.widths[3] * k * .8;   // the dark mouth of the sleeve, the roots come out of it
      return r.svg + `<path d="${curve(Array.from({ length: 10 }, (_, i) => { const f = i / 10 * Math.PI * 2; return [to[0] + n[0] * Math.cos(f) * rw + d[0] * Math.sin(f) * rw * .24, to[1] + n[1] * Math.cos(f) * rw + d[1] * Math.sin(f) * rw * .24]; }))}" fill="${mixc(c.d, E.ink, .72)}"/>`; };
    const hL = hanging(st, "L", { fwd: .12, out: .05 }); reach(st, "L", hL.p, { ...hL, swing: 30 });
    S = stage(st, { ...o, y: o.y + .006 * k * br }, "woman"); if (P.sleeve) S.at.sleeve = P.sleeve; const D = drips(S, st, t, k); S.at.hem = D.hem; over = D.svg;
  } else if (pose === "road") {
    // on her side, the elbow (screen left) carries her, legs lie away to screen right; the free hand comes up
    const tired = u * (.05 * Math.sin(t * 2.1)), st = { P, pos: [0, 0, 0], yaw: o.bodyYaw ?? 0, t, pose: { root: [0, .42, 0], side: -46, pitch: 0, bend: 8, twist: 8, feet: { L: { ball: [2.55, .16, .1], yaw: 80 }, R: { ball: [2.35, .12, .38], yaw: 80 } }, legPole: [0, .8, 1], hands: {}, breath: br, breathAmp: .02, head: { tilt: 40 } } }, w = W(st);
    const e = within(st, "R", { p: [solved(st).J.shoulderR[0] - .62, .12, .5], aim: [-.7, -.12, .6], palm: [0, -1, 0], pose: "palm", pole: [.2, -1, -.4] }); reach(st, "R", e.p, e);
    const low = within(st, "L", { p: w(1.05, -1.55, .5), aim: [.1, -1, .25], palm: [0, -1, 0], pose: "relax", pole: [.2, .6, -.4] }), up = within(st, "L", { p: w(1.12, .3 - tired - .1 * (1 - u), .55), aim: [.18 + tired, 1, .15], palm: [0, 0, 1], pose: "palm", pole: [.7, -.8, .2] });
    if (u > 0) blendReach(st, "L", low, up, u, { arc: 0, via: [.15, 0, .3], aimVia: [.3, .2, 1] }); else reach(st, "L", low.p, low);
    S = stage(st, { ...o, roll: o.roll ?? -10, long: o.long ?? .8, tilt: o.tilt ?? .22 }, "woman");
  } else if (o.face) {
    // 23c: she has turned round to the lamps: both arms thrown up BESIDE the face, palms at us, one knee giving way; the eyes wide. Solid, on her feet
    const st = standing(P, { t, yaw: o.bodyYaw ?? -8, pose: { root: [.04, p.hip - .1, 0], side: 5, bend: -5, twist: -6, feet: { L: { ball: [.34, 0, -.05], yaw: 18 }, R: { ball: [-.3, .02, .42], yaw: -10 } }, breath: 1, breathAmp: .02 } }), w = W(st);
    const a = within(st, "R", { p: w(-.84, .02, .5), aim: [-.1, .95, .3], palm: [0, -.1, 1], pose: "palm", pole: [1, -.9, -.3] }), b = within(st, "L", { p: w(.84, -.18, .5), aim: [.12, .92, .3], palm: [0, -.1, 1], pose: "palm", pole: [1, -.9, -.3] }); reach(st, "R", a.p, a); reach(st, "L", b.p, b);
    S = stage(st, { ...o, lt: o.lt ?? 1 }, "woman");
  } else {
    const st = standing(P, { t, yaw: o.bodyYaw ?? -24, pose: { root: [0, p.hip - .12, 0], side: 6, bend: -6, twist: -10, feet: { L: { ball: [.42, 0, .1], yaw: 24 }, R: { ball: [-.42, .02, .5], yaw: -12 } }, breath: 1, breathAmp: .02 } }), w = W(st);
    const a = within(st, "R", { p: w(-.02, .2, .82), aim: [.85, .5, .1], palm: [0, -.1, 1], pose: "palm", pole: [.9, .1, .3] }), b = within(st, "L", { p: w(.95, -.75, .7), aim: [.6, .6, .5], palm: [0, .1, 1], pose: "palm", pole: [.8, -.7, 0] }); reach(st, "R", a.p, a); reach(st, "L", b.p, b); st.hands.R.touch = { id: "woman" };
    P.head = (s0, q) => { const h = womanHead({ ...q, ...s0.headO, yaw: -34, pitch: -4, roll: 9, blink: 1, leaf: 0, wet: 0, t }); keep.woman = h.at; keep.locks = ""; return { ...h, front: h.front + flung(s0.headO, k) }; };
    S = stage(st, { ...o, lt: o.lt ?? 1 }, "woman");
  }
  void extra; const svg = S.svg + over; return { svg, back: "", front: svg, at: S.at, notes: S.R.notes, cam: S.cam };
}
// hair thrown across the face by the turn: no face is seen
function flung(o, k) { const q = (x, y) => [o.x + x * k, o.y + y * k], f = mix(M.bhair, "#141923", .55); let s = `<path d="${curve([q(-.4, -.2), q(-.1, -.46), q(.25, -.4), q(.4, -.1), q(.36, .25), q(.5, .5), q(.24, .42), q(.16, .68), q(-.02, .5), q(-.2, .72), q(-.24, .42), q(-.42, .5), q(-.38, .15)], [5, 7, 9, 11])}" fill="${f}" stroke="${E.ink}" stroke-width="${R1(Math.max(2.5, .02 * k))}" stroke-linejoin="round"/>`; for (const [a, b, c] of [[-.2, -.25, -.15], [.02, .1, .12], [.18, .3, .3]]) s += brush([q(a, -.3), q(b, .05), q(c, .42)], [.3, .02 * k, .3], M.bhairL, .8); return s; }
// water off the hem: five places, each lets go at its own time; a small run down the cloth first
function drips(S, st, t, k) {
  const K = st.P.lowerSets(st)[0], Q = skinOfRings(K, S.cam), hem = [-62, -34, -6, 24, 55].map((f) => Q.pt(f, Q.n)).map((p) => p.map(R1)), gy = Math.max(S.at.soleL[1], S.at.soleR[1]); let s = "";
  hem.forEach((p, i) => { const per = 1.15 + .85 * hash(i * 3.1 + 2), v = ((t + 3 * hash(i + 7)) / per) % 1, n = Math.floor((t + 3 * hash(i + 7)) / per), x = p[0] + (hash(n * 1.7 + i) - .5) * .12 * k, z = .021 * k; if (v < .45) { const g = ez(v / .45); s += drop(x, p[1] + z * g, z * g); } else { const f = (v - .45) / .3, y = p[1] + z + 5.2 * k * f * f * .35; if (y < gy) s += drop(x, y, z * .9, 1.5); else if (f < 1.75) { const e = clamp((f - 1) / .75); s += `<ellipse cx="${R1(x)}" cy="${R1(gy)}" rx="${R1(k * (.03 + .1 * e))}" ry="${R1(k * (.01 + .028 * e))}" fill="none" stroke="${E.drop}" stroke-width="${R1(Math.max(1, .011 * k))}" opacity="${R1((1 - e) * .8)}"/>`; } } });
  return { hem, svg: s };
}
const drop = (x, y, z, l = 1) => z < .6 ? "" : `<path d="M${R1(x)} ${R1(y - z * 2.3 * l)}C${R1(x + z * .5)} ${R1(y - z)} ${R1(x + z)} ${R1(y - z * .4)} ${R1(x + z)} ${R1(y + z * .2)}A${R1(z)} ${R1(z)} 0 1 1 ${R1(x - z)} ${R1(y + z * .2)}C${R1(x - z)} ${R1(y - z * .4)} ${R1(x - z * .5)} ${R1(y - z)} ${R1(x)} ${R1(y - z * 2.3 * l)}Z" fill="${E.drop}" stroke="${mix(E.drop, E.ink, .5)}" stroke-width="${R1(Math.max(.8, z * .22))}"/>`;
void chainHulls; void ringPts;

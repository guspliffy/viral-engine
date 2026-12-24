// Movement base: COUNT THE BROTHERS (Lobizón, Argentina 1920): NICO (8, grey-white wool poncho with one turquoise stripe, much too big, bare feet), BRUNO (20, white shirt, mustard neckerchief, woven sash, wide dark trousers, rope-soled shoes), PAPA and the brothers br2..br5 (ponchos, hats, boots; far and light).
// ============================== USAGE ==============================
//   Scene writers use who() in cast/lb-boys.mjs. Only for new moves:
//   import { makeNico, makeBruno, makeMan, wing } from "./folklore/base/people/lobizon-boys.mjs";      LB.mood() FIRST (the colours are those of the moment: a new mood = a new person)
//   makeNico({ id })   makeBruno({ id })   makeMan(i, { id })  i 0 = Papa, 1..4 = br2..br5
//   P.poncho = the numbers of the loose cloth: wing(st, S, cam, P) -> { d, svg } draws what hangs from one arm; it belongs OVER that arm and over the body (behind the body for the far arm of a side view). scene() does not know it: draw these people with cast/lb-boys.mjs
//   P.poncho.drape (the men): drape(st, cam, P) -> svg, one whole poncho for front and back views, over the hanging arms, under a raised one
//   st.rim = { side, col, a }, st.hd = { x, y, k, yaw, pitch, roll } lays the head exactly, st.wind [x, y] hh, st.keyCord 0..1 (Bruno: the big key on its cord round the neck), st.lag [x, y] hh (cloth that comes late)
// ===================================================================
import * as LB from "../../../legend-lb-look.mjs";
import * as PR from "../../../legend-lb-props.mjs";
import { nicoHead, brunoHead, manHead, NICO_EXPR, BRUNO_EXPR, BB } from "../../cast/lb-boys-heads.mjs";
import { person, SHAPE, ringsFor, skirtOf, vNeck, mixc, path, taperLine, onArm, INK, add, mul, sub, mv, lerp, clamp, blob } from "../wardrobe.mjs";
import { shade, shadeLow, vline, band, cape, feelings, trousers, colour, SHAPES } from "../garments.mjs";
import { solved } from "../figure.mjs";
import { sample } from "../limbs.mjs";
const { M } = LB, f1 = (v) => Math.round(v * 10) / 10, D = Math.PI / 180;
const skinC = () => ({ f: M.skin, s: M.skinS, l: M.skinL });
const headOpts = (st, a) => ({ ...a, ...(st.face ?? {}), t: st.t ?? 0, wind: st.wind, light: st.lt, ...(st.rim ? { rim: st.rim } : {}), ...(st.hd ?? {}) });
// ---------- the thin light: a hand-cut band just inside the ink of a ring body
const rimBody = (q, X, n) => { const r = q.st.rim; if (!(r?.a > 0)) return ""; const A = [], B = [], k = q.k, m = 7; for (let i = 0; i <= m; i++) { const y = n * (0.03 + 0.94 * i / m), d = X.at(y).mid, a = X.pt(d + 88, y), b = X.pt(d - 88, y), s = (a[0] - b[0]) * r.side > 0 ? 1 : -1, e = X.pt(d + s * 90, y), w = i === 0 || i === m ? 0.004 : 0.032 + 0.01 * Math.sin(i * 2.3); A.push(e); B.push([e[0] - r.side * w * k, e[1]]); } return `<path d="${path([...A, ...B.reverse()])}" fill="${r.col}" opacity="${f1(r.a * 8) / 10}"/>`; };
const creases = (q, X, n, c, L, w = 0.8) => L.map(([f, y, l, b]) => vline(X, (v) => f + b * Math.sin(Math.PI * v), n * y, n * Math.min(1, y + l), c, q.w * w, { a: 0.4, b: 0.8 })).join("");
// broad hand-cut folds, dark in the valley, light on the ridge
const deepFolds = (X, m, L, d, l, op = 0.6) => { let a = "", b = ""; for (const [f, w, y0] of L) { a += X.strip((v) => f - (0.6 + w * v), (v) => f + (0.8 + w * 1.1 * v), m * y0, m, 8, true) || ""; b += X.strip((v) => f + 2 + w * 1.35 * v, (v) => f + 3 + w * 2 * v, m * (y0 + 0.12), m * 0.97, 8, true) || ""; } return `<path d="${a}" fill="${d}" opacity="${op}"/><path d="${b}" fill="${l}" opacity="${op * 0.7}"/>`; };

// ---------- THE CLOTH THAT HANGS FROM AN ARM (poncho): one hand-cut form from the neck over shoulder and elbow to the wrist, then straight down, and back to the hem at the body
// N = P.poncho: { out (where the hand comes out, 0 elbow .. 1 wrist), hang (hh the edge hangs down from there), hem (height of the body's hem), up (cloth over the arm), c, stripe(s) }
export function wing(st, S, cam, P) {
  const N = P.poncho, { J, Ru } = solved(st), k = cam.k, px = (p) => cam.px(p).slice(0, 2), sd = S === "L" ? 1 : -1, s = px(J["shoulder" + S]), e = px(J["elbow" + S]), flex = (() => { const a = sub(J["elbow" + S], J["shoulder" + S]), b = sub(J["wrist" + S], J["elbow" + S]), z = clamp(((a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b)) + 0.1) / 1.0); return z * z * (3 - 2 * z); })(), w3 = add(J["elbow" + S], mul(sub(J["wrist" + S], J["elbow" + S]), lerp(0, N.out, flex))), x = px(w3), nk = px(add(J.chest, mv(Ru, [sd * 0.13, 0.13, 0]))), pe = px(J.pelvis), ch = px(J.chest), wi = st.wind ?? [0, 0], lag = st.lag ?? [0, 0], t = st.t ?? 0, w = Math.max(3.5, 0.024 * k);
  const out = Math.sign(s[0] - ch[0]) || sd, U = (a, b, r, prev) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 0.05 * k) return prev; let n = [dy / l, -dx / l]; if (n[0] * out * 0.8 - n[1] < 0) n = [-n[0], -n[1]]; return [n[0] * r * k, n[1] * r * k]; };
  const n1 = U(s, e, N.up, [0, -N.up * k]), n2 = U(e, x, N.up, n1), nm = [(n1[0] + n2[0]) / 2, (n1[1] + n2[1]) / 2], P2 = (p, n, g = 1) => [p[0] + n[0] * g, p[1] + n[1] * g];
  // how far the arm is lifted sideways decides how wide the cloth opens
  const foot = cam.px(add(st.pos ?? [0, 0, 0], [0, 0, 0])), hemY = st.hemY ?? px(add(J.pelvis, mv(solved(st).Rl, [0, N.hem - P.prop.hip, 0])))[1], sw = (wi[0] + lag[0] + 0.012 * Math.sin(t * 1.6 + sd)) * k, sv = (wi[1] + lag[1]) * k; void foot;
  const free = Math.max(0.42 * k, Math.min(N.hang * k, hemY - x[1] - 0.05 * k)), tip = [x[0] + out * (0.07 + 0.09 * flex) * k + sw * 0.9, x[1] + free + sv * 0.6], lip = [x[0] - n2[0] * 0.75 + sw * 0.12, x[1] - n2[1] * 0.75], mid = [lerp(x[0], tip[0], 0.55) + out * 0.06 * k + sw * 0.25, lerp(x[1], tip[1], 0.55)];
  const bx = pe[0] + out * N.half * k * 0.9, by = hemY - 0.02 * k, in0 = [ch[0], ch[1] + 0.1 * k], inn = [pe[0] + out * 0.05 * k, hemY - 0.02 * k], sag = (u, d) => [lerp(tip[0], bx, u) + sw * 0.4 * (1 - u), lerp(tip[1], by, u ** 0.6) + d * k];
  const wide = Math.abs(tip[0] - bx) > 0.3 * k, hem = wide ? [sag(0.3, 0.055), sag(0.62, 0.045), sag(0.88, 0.01)] : [sag(0.5, 0.02)];
  const edge = [P2(x, n2), [lerp(x[0], lip[0], 0.5) + (x[0] - e[0]) * 0.02, lerp(x[1], lip[1], 0.5)], mid, [...tip, 1]], top = [nk, P2(s, n1, 0.86), P2([(s[0] + e[0]) / 2, (s[1] + e[1]) / 2], n1, 1.06), P2(e, nm, 1.05), P2([(e[0] + x[0]) / 2, (e[1] + x[1]) / 2], n2, 1.04), [...P2(x, n2), 1]];
  const line = [...top, ...edge.slice(1), ...hem], all = [...line, [bx, by, 1], [...inn, 1], [...in0, 1]], d = path(all), id = LB.uid("w"), c = N.c, lt = cam.lt ?? 1;
  // the stripe runs parallel to the outer edge and the hem; folds fall from wrist, elbow and shoulder
  const shift = (g) => { const q = [[tip[0] + out * 0.06 * k, tip[1]], tip, ...hem, [bx, by], [inn[0], by + 0.0 * k]].map((p) => p.slice(0, 2)); return sample(q, 4).map((p, i, A) => { const a = A[Math.max(0, i - 1)], b = A[Math.min(A.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; const z = ny < 0 ? 1 : -1; return [p[0] + nx * z * g * k, p[1] + ny * z * g * k]; }); };
  const strip = (a, b, col, op = 1) => { const A = shift(a), B = shift(b).reverse(); return `<path d="M${[...A, ...B].map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`; };
  const li = mixc(c.d, INK, 0.35), fold = (a, b, bend, ww = 0.7) => taperLine([a, [(a[0] + b[0]) / 2 + bend * k, (a[1] + b[1]) / 2], b], w * ww, { a: 0.5, b: 0.6, col: li });
  const dk = path([[x[0], x[1] + 0.02 * k], [lerp(e[0], x[0], 0.55), lerp(e[1], x[1], 0.55) + 0.1 * k], [e[0], e[1] + 0.08 * k], [e[0] - out * 0.12 * k, e[1] + 0.5 * k], [bx, by - 0.2 * k], [bx + out * 0.05 * k, by + 0.1 * k], [lerp(tip[0], bx, 0.55), tip[1] + 0.1 * k], [lerp(tip[0], bx, 0.35), lerp(tip[1], x[1], 0.5)]]);
  let ins = `<path d="${d}" fill="${c.f}" transform="translate(${f1(out === lt ? 0 : 0.05 * k * lt)} ${f1(-0.045 * k)})"/>` + (wide ? `<path d="${dk}" fill="${c.d}" opacity=".5"/>` : "");
  for (const [a, b, col] of N.stripes ?? []) ins += strip(a, b, col);
  if (k > 130) { ins += fold([lerp(x[0], e[0], 0.12), x[1] + 0.12 * k], [lerp(tip[0], bx, 0.2), tip[1] - 0.12 * k], out * 0.03) + fold([e[0] + out * 0.02 * k, e[1] + 0.14 * k], [lerp(tip[0], bx, 0.5), lerp(tip[1], by, 0.5) - 0.18 * k], -out * 0.05) + fold([s[0] - out * 0.02 * k, s[1] + 0.12 * k], [lerp(s[0], bx, 0.45), lerp(s[1], by, 0.45)], out * 0.05, 0.6); }
  if (st.rim?.a > 0) { const r = st.rim, z = 0.03 * k, on = out === r.side; ins += `<path d="${d}M-9000 -9000H9000V9000H-9000Z" fill-rule="evenodd" transform="translate(${f1(-r.side * z * (on ? 1 : 0.3))} ${f1(z * 0.7)})" fill="${r.col}" opacity="${f1(r.a * 8) / 10}" clip-path="url(#${id}h)"/><clipPath id="${id}h"><path d="${path([...top.map((p) => [p[0], p[1] - 0.05 * k]), ...edge.slice(1).map((p) => [p[0] + out * 0.02 * k, p[1]]), ...top.slice().reverse().map((p) => [p[0] - out * 0.12 * k, p[1] + 0.16 * k])])}"/></clipPath>`; }
  return { d, x, n: n2, dir: (() => { const a = px(J["wrist" + S]), l = Math.hypot(a[0] - x[0], a[1] - x[1]); return l < 0.06 * k ? null : [(a[0] - x[0]) / l, (a[1] - x[1]) / l]; })(), svg: `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${path(line, false)}" fill="none" stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="${mixc(c.f, c.d, 0.7)}"/><g clip-path="url(#${id})">${ins}</g>` };
}

// ---------- A MAN'S PONCHO, seen from the front or the back: one whole cloth over both shoulders, its corners beside the forearms, the hem comes to a point in the middle
export function drape(st, cam, P) {
  const N = P.poncho, { J } = solved(st), k = cam.k, px = (p) => cam.px(p).slice(0, 2), t = st.t ?? 0, wi = st.wind ?? [0, 0], lag = st.lag ?? [0, 0], w = Math.max(3.5, 0.024 * k), c = N.c, lt = cam.lt ?? 1, sw = (wi[0] + lag[0] + 0.012 * Math.sin(t * 1.6)) * k, ch = px(J.chest), pe = px(J.pelvis), nk = px(J.neck);
  const [a, b] = ["L", "R"].map((S) => ({ s: px(J["shoulder" + S]), e: px(J["elbow" + S]) })).sort((p, q) => p.s[0] - q.s[0]), tip = [pe[0] + sw * 0.7, pe[1] + N.point * k];
  const side = ({ s, e }, o) => { const cr = [e[0] + o * 0.3 * k + sw, Math.max(e[1] + 0.52 * k, s[1] + 0.5 * k)]; return { up: [[nk[0] + o * 0.16 * k, nk[1] + 0.02 * k], [s[0] + o * 0.02 * k, s[1] - 0.14 * k], [s[0] + o * 0.2 * k, s[1] + 0.12 * k], [lerp(s[0], e[0], 0.75) + o * 0.27 * k + sw * 0.3, lerp(s[1], e[1], 0.75)], [...cr, 1]], cr, m: [lerp(cr[0], tip[0], 0.5), lerp(cr[1], tip[1], 0.5) + 0.05 * k] }; }, A = side(a, -1), B = side(b, 1);
  const hem = [[...A.cr, 1], A.m, [...tip, 1], B.m, [...B.cr, 1]], d = path([...A.up, A.m, [...tip, 1], B.m, ...B.up.slice().reverse()]), id = LB.uid("d"), hm = (g) => hem.map((p, i) => [p[0] + (i === 0 ? -0.1 : i === 4 ? 0.1 : 0) * k, p[1] - g * k, 1]), strip = (g, h, col) => `<path d="${path([...hm(g), ...hm(h).reverse()])}" fill="${col}"/>`;
  const L = hm(0.24), Z = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) Z.push([lerp(L[i][0], L[i + 1][0], j / 4), lerp(L[i][1], L[i + 1][1], j / 4) + (j % 2 ? 0.05 : -0.05) * k]);
  const li = mixc(c.d, INK, 0.35), F = (p, q, bend) => taperLine([p, [(p[0] + q[0]) / 2 + bend * k, (p[1] + q[1]) / 2], q], w * 0.8, { a: 0.5, b: 0.6, col: li }), far = lt > 0 ? A : B, o = lt > 0 ? -1 : 1, fs = lt > 0 ? a : b;
  let ins = `<path d="${path([[fs.s[0] + o * 0.5 * k, fs.s[1] - 0.2 * k], [fs.s[0] - o * 0.02 * k, fs.s[1] + 0.1 * k], [lerp(far.cr[0], tip[0], 0.3), lerp(ch[1], tip[1], 0.55)], [lerp(far.cr[0], tip[0], 0.42), tip[1] + 0.1 * k], [far.cr[0] + o * 0.3 * k, tip[1]]])}" fill="${c.d}" opacity=".6"/>` + strip(0.09, 0.17, N.stripes[0][2]) + `<path d="M${Z.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}" fill="none" stroke="${N.stripes[0][2]}" stroke-width="${f1(0.035 * k)}"/>`;
  ins += F([a.s[0] + 0.02 * k, a.s[1] + 0.16 * k], [lerp(A.cr[0], tip[0], 0.32), lerp(A.cr[1], tip[1], 0.2) - 0.3 * k], 0.05) + F([b.s[0] - 0.02 * k, b.s[1] + 0.16 * k], [lerp(B.cr[0], tip[0], 0.32), lerp(B.cr[1], tip[1], 0.2) - 0.3 * k], -0.05) + F([ch[0] + 0.03 * k, ch[1] + 0.25 * k], [tip[0] + 0.02 * k, tip[1] - 0.42 * k], 0.03);
  if (st.rim?.a > 0) { const r = st.rim; ins += `<path d="${d}M-9000 -9000H9000V9000H-9000Z" fill-rule="evenodd" transform="translate(${f1(-r.side * 0.035 * k)} ${f1(0.02 * k)})" fill="${r.col}" opacity="${f1(r.a * 8) / 10}"/>`; }
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c.f}" stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" paint-order="stroke"/><g clip-path="url(#${id})">${ins}</g>`;
}

// ---------- NICO
export const NICO_PROP = { H: 3.9, hip: 1.36, knee: 0.74, ankle: 0.15, shoulder: 2.54, neck: 2.72, head: 3.4, sw: 0.34, hw: 0.17, ua: 0.62, fa: 0.58, hand: 0.4, foot: 0.42, hunch: 0 };
export function makeNico(o = {}) {
  const SK = skinC(), c = colour(M.poncho, M.ponchoD, M.ponchoL), prop = { ...NICO_PROP }, li = mixc(c.d, INK, 0.3), dark = { f: M.shirtN, s: mixc(M.shirtN, INK, 0.4), l: M.shirtN };
  const P = person({
    id: o.id ?? "nico", kind: "child", prop, handLen: 0.4, headSize: 1, skin: SK, colours: { dress: M.poncho }, hangOut: 0.16, neckR: 0.13, rings: ringsFor(prop, SHAPES.dress, { w: 0.98, d: 1.05, n: 13 }), waist: prop.hip + 0.32, skirtLen: 1.2, onePiece: true,
    faces: feelings(BB, NICO_EXPR, "calm", {}, 0.85),
    top: { c, marks: (q) => shade(q.S, q.n, c.d, 0.35) + creases(q, q.S, q.n, li, [[-38, 0.05, 0.5, 6], [36, 0.02, 0.55, -7], [160, 0.05, 0.6, 5], [-155, 0.1, 0.55, -5]]) + vNeck(q, { h0: prop.shoulder - 0.2, w: 40, skin: dark, band: 13, c: mixc(M.ponchoL, M.poncho, 0.3) }) + rimBody(q, q.S, q.n) },
    skirt: { rings: skirtOf([[0, 0.46, 0.38], [0.3, 0.55, 0.45], [0.65, 0.64, 0.53], [1, 0.72, 0.6]], 10), c, marks: (q) => deepFolds(q.Q, q.m, [[-150, 5, 0.1], [-104, 5, 0.05], [-58, 4, 0.0], [-20, 3, 0.35], [24, 4, 0.2], [62, 4, 0.0], [108, 5, 0.05], [152, 5, 0.1]], c.d, c.l, 0.5) + shadeLow(q.Q, q.m, c.d, 0.25) + band(q, q.Q, q.m * 0.8, q.m * 0.905, M.stripeT, { ink: false }) + rimBody(q, q.Q, q.m) },
    seamArt: (q, X) => shadeLow(X, X.n, c.d, 0.3) + creases(q, X, X.n, li, [[-42, 0, 1, 1], [38, 0, 1, -1]]),
    arm: { widths: [0.13, 0.115, 0.098, 0.07], cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0 },
    leg: { top: { h: prop.hip + 0.2, w: 0.26, d: 0.24 }, r: [0.15, 0.115, 0.082], hem: 0.98 }, legC: { f: SK.f, d: SK.s }, bareLegs: true,
    foot: { w: 0.105, h: 0.125, ankle: 0.082, shaft: 0.085, up: 0.4, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => nicoHead({ ...headOpts(st, a), owner: o.id ?? "nico" }),
  });
  P.poncho = { out: 0.84, hang: 0.98, hem: 0.5, up: 0.15, half: 0.62, c, stripes: [[0.13, 0.235, M.stripeT]] }; return P;
}

// ---------- BRUNO
export const BRUNO_PROP = { H: 5.3, hip: 2.46, knee: 1.34, ankle: 0.2, shoulder: 3.86, neck: 4.08, head: 4.8, sw: 0.62, hw: 0.25, ua: 0.94, fa: 0.84, hand: 0.55, foot: 0.64, hunch: 0 };
export function makeBruno(o = {}) {
  const SK = skinC(), sh = colour(M.linen, M.linenD, M.linenL), ke = colour(M.kerch, M.kerchD, M.kerchL), tr = { f: M.trous, d: M.trousD }, prop = { ...BRUNO_PROP }, li = mixc(sh.d, INK, 0.3), dkT = mixc(tr.d, INK, 0.5);
  const roll = ({ k, P, dir }) => { const n = [Math.cos(dir), Math.sin(dir)]; void n; return `<path d="${path([[...P(-1.02, -0.13), 1], P(-1.14, -0.03), P(-1.06, 0.06), P(0, 0.085), P(1.06, 0.06), P(1.14, -0.03), [...P(1.02, -0.13), 1]])}" fill="${mixc(sh.f, sh.d, 0.45)}" stroke="${INK}" stroke-width="${f1(0.045 * k)}" stroke-linejoin="round"/>` + taperLine([P(-0.95, -0.02), P(0, 0.02), P(0.95, -0.02)], 0.02 * k, { a: 0.2, b: 0.2, col: li }); };
  const inA = (q) => { const A = onArm({ ...q, upper: true }), L = [[0.25, -0.5, 0.6, -0.15], [0.42, 0.6, 0.8, 0.25], [0.66, -0.1, 0.9, 0.05]].map(([a, v, b, u]) => [A(a, v), A(b, u)]); return L.map(([a, b]) => (a && b ? taperLine([a.p, [(a.p[0] + b.p[0]) / 2 + 0.02 * q.k, (a.p[1] + b.p[1]) / 2 + 0.015 * q.k], b.p], 0.02 * q.k, { a: 0.4, b: 0.9, col: li }) : "")).join(""); };
  const sash = (q) => { const { T, cam, k, w } = q, r = T[0], up = mv(q.s.Rl, [0, 1, 0]), ring = (y) => (a) => cam.px(add(add(r.c, mul(up, y)), add(mul(r.a, 1.1 * Math.sin(a * D)), mul(r.b, 1.1 * Math.cos(a * D))))), z = (y, a) => ring(y)(a), mid = q.S.at(0).mid, on = Array.from({ length: 25 }, (_, i) => mid - 84 + i * 7); if (k < 90) return ""; const L = (y, wd, col) => taperLine(on.filter((_, i) => i % 3 === 0).map((a) => z(y, a).slice(0, 2)), w * wd, { a: 0.05, b: 0.05, col }); let zig = "", n0 = Math.ceil((mid - 82) / 10); for (let j = n0; j * 10 < mid + 82; j++) { const p = z(0.06 + (j % 2 ? 0.045 : -0.045), j * 10); zig += `${zig ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`; } return L(-0.03, 0.8, M.sashL) + L(0.15, 0.8, M.sashL) + `<path d="${zig}" fill="none" stroke="${M.sashL}" stroke-width="${f1(w * 0.75)}" stroke-linejoin="round"/>`; };
  // the knot of the neckerchief and its two ends
  const knot = (q) => { const { S, iOf, k, w, st } = q, i = iOf(prop.shoulder - 0.13); if (S.seen(0, i) < 0.12) return ""; const [x, y] = S.pt(0, i), g = clamp(S.seen(0, i) * 1.4, 0.45, 1), sw = (st.wind?.[0] ?? 0) + (st.lag?.[0] ?? 0), T = (a, b, ...r) => [x + (a * g + sw * Math.max(0, b)) * k, y + b * k, ...r], sha = (L, col) => `<path d="${path(L)}" fill="${col}" stroke="${INK}" stroke-width="${f1(w * 1.7)}" stroke-linejoin="round" paint-order="stroke"/>`;
    return sha([T(-0.02, 0.02, 1), T(-0.15, 0.2), T(-0.2, 0.46, 1), T(-0.06, 0.4), T(0.02, 0.18), T(0.05, 0.02, 1)], ke.f) + sha([T(0.0, 0.02, 1), T(0.05, 0.22), T(0.09, 0.56, 1), T(0.2, 0.44), T(0.18, 0.2), T(0.07, 0.02, 1)], ke.f) + taperLine([T(-0.01, 0.08), T(-0.07, 0.22), T(-0.12, 0.36)], w * 0.6, { a: 0.2, b: 0.8, col: ke.d }) + taperLine([T(0.07, 0.1), T(0.11, 0.26), T(0.12, 0.42)], w * 0.6, { a: 0.2, b: 0.8, col: ke.d }) + sha([T(-0.075, -0.05), T(0.02, -0.085), T(0.105, -0.04), T(0.1, 0.05), T(0.01, 0.085), T(-0.08, 0.045)], mixc(ke.f, ke.l, 0.25)) + taperLine([T(-0.03, -0.04), T(0.0, 0.01), T(-0.02, 0.055)], w * 0.6, { a: 0.3, b: 0.5, col: ke.d }); };
  const P = person({
    id: o.id ?? "bruno", kind: "man", prop, handLen: 0.55, headSize: 1, skin: SK, colours: { shirt: M.linen }, hangOut: 0.2, neckR: 0.18, rings: ringsFor(prop, [[0.18, 0.5, 0.38], [0.33, 0.53, 0.4], [0.52, 0.6, 0.42, 0.02], [0.756, 0.67, 0.43, 0.02], [0.94, 0.7, 0.4], ...SHAPE.man.slice(5, 7)], { w: 0.93, d: 1.02, n: 14 }),
    faces: feelings(BB, BRUNO_EXPR, "calm", {}, 0.85),
    top: { c: sh, marks: (q) => shade(q.S, q.n, sh.d, 0.42) + vline(q.S, 0, q.n * 0.05, q.n * 0.9, li, q.w * 0.6) + creases(q, q.S, q.n, li, [[-44, 0.02, 0.3, 9], [-22, 0.0, 0.22, -4], [20, 0.0, 0.24, 4], [44, 0.02, 0.32, -9], [-56, 0.5, 0.25, 10], [56, 0.5, 0.25, -10], [150, 0.02, 0.45, 8], [-150, 0.02, 0.45, -8], [178, 0.0, 0.3, 0], [120, 0.0, 0.3, 8], [-120, 0, 0.3, -8]]) + rimBody(q, q.S, q.n), over: (q) => { const c = q.T[q.n], d = path(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return q.cam.px(add(add(c.c, mv(q.s.Ru, [0, 0.0, 0])), add(mul(c.a, 1.16 * Math.sin(a)), mul(c.b, 1.16 * Math.cos(a))))).slice(0, 2); })); return `<path d="${d}" fill="${ke.d}" stroke="${INK}" stroke-width="${f1(q.w * 1.8)}"/>`; } },
    belt: { c: colour(M.sash, mixc(M.sash, INK, 0.4)), low: -0.09, high: 0.2, wide: 1.07, art: sash },
    collar: (q) => ({ open: true, front: cape(q, ke, { low: (a) => prop.shoulder - 0.02 - 0.14 * Math.max(0, 1 - a / 42) ** 1.2 + 0.09 * Math.exp(-(((a - 80) / 34) ** 2)) - 0.4 * Math.max(0, (a - 118) / 62) ** 1.25, out: 0.06, top: -0.02, n: 40, sh: 0.05 }) + knot(q) + keyCord(q, prop) }),
    arm: { widths: [0.17, 0.152, 0.136, 0.094], cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, over: { to: 1.0, widths: [0.215, 0.24, 0.228, 0.196], cloth: () => sh, cuff: 0, hem: roll, inside: inA } },
    leg: trousers(prop, { up: 0.34, w: 0.5, r: [0.345, 0.375, 0.17], hem: 0.93 }), legC: tr,
    legMarks: (q) => { const L = [[-20, 1.2, 0.35, 10], [34, 1.4, 0.4, -8], [150, 0.8, 0.5, 6], [-70, 2.2, 0.3, 14]]; return L.map(([f, i, l, b]) => vline(q.G, (v) => f + b * Math.sin(Math.PI * v), q.G.n * (i / 6), q.G.n * Math.min(0.98, i / 6 + l), tr.d, q.w * 0.95, { a: 0.4, b: 0.7 })).join("") + (q.k > 110 ? [[-60, 0.86], [-10, 0.84], [40, 0.87], [95, 0.85], [170, 0.86], [-130, 0.85]].map(([f, i]) => vline(q.G, (v) => f + 8 * v, q.G.n * i, q.G.n, dkT, q.w * 0.6, { a: 0.6, b: 0 })).join("") : "") + (q.st.legRim === false ? "" : rimBody({ ...q }, q.G, q.G.n)); },
    foot: { w: 0.15, h: 0.18, ankle: 0.105, shaft: 0.1, up: 0.25, sole: M.rope, col: () => ({ f: M.shoe, d: M.shoeD }), marks: ({ at, cam, k }) => [[0.15, 0.55], [0.55, 0.15]].map(([a, b]) => taperLine([cam.px(at(a, -1)), cam.px(at((a + b) / 2, 0)), cam.px(at(b, 1))].map((p) => p.slice(0, 2)), 0.028 * k, { a: 0.1, b: 0.1, col: M.rope })).join("") },
    head: (st, a) => brunoHead({ ...headOpts(st, a), owner: o.id ?? "bruno" }),
  }); return P;
}
// the key on its cord (13b to the end): from the neck down to the breastbone
function keyCord(q, prop) {
  const g = q.st.keyCord ?? 0; if (g <= 0 || q.st.keyHide) return ""; const { S, iOf, k, w, st } = q, i0 = iOf(prop.shoulder + 0.02), i1 = iOf(prop.shoulder - 0.62), L = [-48, 48].map((f) => S.line([[f, i0], [f * 0.72, lerp(i0, i1, 0.4)], [f * 0.3, lerp(i0, i1, 0.8)], [0, i1]], -0.05)); let s = L.filter(Boolean).map((l) => taperLine(l, w * 1.9, { a: 0, b: 0 }) + taperLine(l, w * 0.95, { a: 0, b: 0, col: M.rope })).join(""); if (S.seen(0, i1) > 0.05) { const p = S.pt(0, i1); s += PR.key({ x: p[0], y: p[1] - 0.02 * k, len: 0.62 * k, by: "ring", ang: 87 + ((st.lag?.[0] ?? 0) + 0.01 * Math.sin((st.t ?? 0) * 1.9)) * 60 }).svg; } return s;
}

// ---------- PAPA AND THE BROTHERS: seen small, k 84..120. Poncho to the hip, trousers, boots, hat
const MB = [{ H: 6.45, w: 1.1, c: ["pBrown", "pBrownD"], t: "stripe", hem: 0.05 }, { H: 6.1, w: 1.0, c: ["pOchre", "pOchreD"], t: "pRed", hem: 0.1 }, { H: 6.25, w: 0.95, c: ["pBlue", "pBlueD"], t: "stripe", hem: -0.1 }, { H: 5.75, w: 0.92, c: ["pRed", "pRedD"], t: "pOchre", hem: 0.0 }, { H: 5.4, w: 0.88, c: ["pBrown", "pBrownD"], t: "pBlue", hem: 0.12 }];
export const manProp = (H) => { const s = H - 1.42; return { H, hip: s * 0.64, knee: s * 0.35, ankle: 0.24, shoulder: s, neck: s + 0.2, head: H - 0.5, sw: 0.5, hw: 0.23, ua: s * 0.225, fa: s * 0.2, hand: 0.52, foot: 0.66, hunch: 0 }; };
export function makeMan(i, o = {}) {
  const X = MB[i], prop = manProp(X.H), SK = skinC(), c = i === 4 ? { f: mixc(M.pBrown, M.pOchre, 0.35), d: mixc(M.pBrownD, M.pOchreD, 0.3), l: M.pOchre } : colour(M[X.c[0]], M[X.c[1]]), tr = i % 2 ? { f: M.pBlueD, d: mixc(M.pBlueD, INK, 0.4) } : { f: M.trousL, d: M.trous }, trim = M[X.t], z = X.w, name = ["papa", "br2", "br3", "br4", "br5"][i];
  const P = person({
    id: o.id ?? `men.${name}`, kind: "man", prop, handLen: 0.5, headSize: 1, skin: SK, colours: {}, hangOut: 0.24, neckR: 0.17, rings: ringsFor(prop, [[0.0, 0.62, 0.48], [0.3, 0.6, 0.46], [0.6, 0.58, 0.44], [0.85, 0.56, 0.4], [1.0, 0.5, 0.34], [1.08, 0.36, 0.26], [1.15, 0.22, 0.2]], { w: z, n: 7 }),
    faces: feelings(BB, BRUNO_EXPR, "calm", {}, 0.85),
    top: { c: { f: tr.f, d: tr.d, l: tr.f }, marks: () => "" },   // under the poncho
    collar: (q) => ({ front: cape(q, i === 1 ? { f: M.kerch, d: M.kerchD } : { f: mixc(c.f, c.d, 0.6), d: c.d }, { low: () => prop.shoulder + 0.06, out: 0.03, top: -0.02, n: 16, sh: 0.03 }) }),
    arm: { widths: [0.17, 0.16, 0.15, 0.13], cloth: () => ({ f: M.linen, d: M.linenD }), cuff: 0 },
    leg: trousers(prop, { up: 0.3, w: 0.46, r: [0.27, 0.22, 0.18], hem: 0.85 }), legC: tr, sock: true,
    foot: { w: 0.15, h: 0.22, ankle: 0.15, shaft: 0.19, up: 0.72, col: () => ({ f: M.pBoot, d: mixc(M.pBoot, INK, 0.5) }) },
    head: (st, a) => manHead({ ...headOpts(st, a), i, far: true, owner: o.id ?? `men.${name}` }),
  });
  P.poncho = { drape: true, point: 0.62 - X.hem, out: 0.52, hang: 0.8, hem: prop.hip + X.hem - 0.12, up: 0.17, half: 0.6 * z, c, stripes: [[0.13, 0.22, trim]] }; return P;
}
void blob;

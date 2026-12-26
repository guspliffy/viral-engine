// Movement base: THE TWO CHILDREN of "What are you eating, Grandma?". The girl (9, long cream nightshirt with small blue flowers, round collar, cuffs, barefoot) and her brother (5, turquoise pyjamas far too big for him: sleeves over half the hand, trousers in folds, white piping, barefoot). K1, 26 Dec 2026.
// ============================== USAGE ==============================
//   The shot writer does not call this file: legend-tg-people.mjs does.
//   makeTgGirl({ id }) | makeTgBoy({ id }) -> a person every move of the base understands; the colours are those of TL.mood() at the moment of making (new mood = new person).
//   st.hd { x, y, k, yaw, pitch, roll, light .. } lays the head exactly; st.face goes to the head; st.braidsAt(at) -> { back, front } svg of her braids; st.wr { mark, thread } = the red mark / the red thread round HER LEFT wrist
//   HAND SHAPES (one outline of 25 points: any two of one child blend): girl tgOpen tgHold tgPoint tgFlat tgFist tgPinch | boy tbOpen .. (the same hands, pushed back into his long sleeves)
//   One silhouette, short round fingers, a clear thumb; no nails, knuckles, creases (Jonny).
// ===================================================================
import * as TL from "../../../legend-tg-look.mjs";
import { girlHead, boyHead, TG_EXPR, B0, skinOf } from "../../cast/tg-heads.mjs";
import { person, SHAPE, ringsFor, skirtOf, shirtCollar, onArm, mixc, INK, taperLine, path, f1 } from "../wardrobe.mjs";
import { shade, shadeLow, folds, vline, hline, buttons, scatter, cape, feelings, trousers, colour, sleeves, SHAPES } from "../garments.mjs";
import { HANDS, uid } from "../limbs.mjs";
import { hull } from "../figure.mjs";
import { lerp, clamp } from "../../../kit/skeleton.mjs";
const hash = TL.hash, L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ---------- the hands. 1 = wrist to the tip of a flat hand; it points right, thumb up. 25 points, the same way round in every pose
const HN = {
  Open: { m: [[0, -.165], [.15, -.21], [.33, -.262], [.6, -.312], [.8, -.33], [.885, -.262], [.81, -.196], [.6, -.16], [.83, -.158], [.965, -.15], [1.03, -.078], [.955, -.008], [.62, -.018], [.82, .004], [.935, .01], [.99, .08], [.915, .146], [.6, .128], [.72, .162], [.805, .172], [.85, .236], [.775, .296], [.55, .285], [.28, .238], [0, .165]], t: [[.11, -.07], [.24, -.25], [.35, -.39], [.45, -.5]], tw: [.105, .085], grip: [.5, 0], arm: 0 },
  Flat: { m: [[0, -.165], [.16, -.2], [.36, -.238], [.58, -.25], [.76, -.238], [.86, -.19], [.885, -.13], [.875, -.1], [.92, -.115], [.965, -.085], [.985, -.035], [.965, .012], [.945, .02], [.96, .04], [.955, .085], [.92, .125], [.88, .135], [.87, .14], [.86, .17], [.82, .21], [.76, .238], [.64, .255], [.46, .25], [.24, .215], [0, .165]], t: [[.12, -.08], [.28, -.22], [.42, -.31], [.56, -.345]], tw: [.105, .082], grip: [.56, 0], arm: 0 },
  Fist: { m: [[0, -.165], [.12, -.225], [.26, -.285], [.4, -.305], [.53, -.285], [.62, -.24], [.65, -.18], [.645, -.13], [.68, -.12], [.71, -.07], [.71, -.015], [.69, .02], [.68, .03], [.7, .06], [.695, .11], [.66, .15], [.64, .155], [.64, .175], [.625, .22], [.58, .262], [.52, .288], [.42, .298], [.3, .28], [.15, .232], [0, .165]], t: [[.14, -.12], [.27, -.19], [.41, -.18], [.53, -.1]], tw: [.105, .085], grip: [.4, 0], arm: -8 },
  Hold: { m: [[0, -.165], [.12, -.22], [.27, -.27], [.43, -.28], [.58, -.262], [.7, -.225], [.755, -.165], [.73, -.105], [.77, -.105], [.83, -.07], [.84, -.01], [.79, .035], [.755, .035], [.79, .055], [.81, .105], [.775, .155], [.72, .165], [.7, .165], [.715, .2], [.69, .25], [.62, .283], [.5, .295], [.34, .28], [.16, .23], [0, .165]], t: [[.13, -.11], [.3, -.24], [.46, -.31], [.61, -.315]], tw: [.105, .085], grip: [.5, -.08], arm: 0 },
  Point: { m: [[0, -.165], [.12, -.22], [.28, -.275], [.55, -.29], [.82, -.283], [.955, -.2], [.82, -.125], [.6, -.125], [.64, -.115], [.68, -.07], [.685, -.02], [.665, .02], [.645, .03], [.665, .055], [.665, .1], [.635, .145], [.61, .155], [.6, .165], [.605, .2], [.575, .245], [.51, .278], [.41, .29], [.29, .275], [.15, .228], [0, .165]], t: [[.13, -.11], [.28, -.17], [.42, -.13], [.52, -.05]], tw: [.1, .082], grip: [.93, -.2], arm: 0 },
  Pinch: { m: [[0, -.165], [.13, -.215], [.29, -.255], [.5, -.262], [.72, -.232], [.84, -.155], [.76, -.105], [.64, -.115], [.72, -.105], [.79, -.06], [.8, -.005], [.755, .035], [.7, .035], [.745, .055], [.765, .1], [.735, .15], [.68, .16], [.66, .16], [.675, .195], [.65, .245], [.585, .278], [.47, .29], [.32, .275], [.15, .228], [0, .165]], t: [[.12, -.11], [.34, -.29], [.56, -.315], [.76, -.255]], tw: [.105, .08], grip: [.83, -.2], arm: 0 },
};
export const PULL = .17;   // how far the boy's hand sits back in his sleeve (hand lengths)
for (const [n, q] of Object.entries(HN)) for (const [p, d] of [["tg", 0], ["tb", PULL]]) HANDS[p + n] ??= { arm: 0, f: [[.3, -.06], [.4, -.06], [.48, -.05], [.54, -.04]], fw: .07, n: [], ...q, m: q.m.map(([x, y], i) => [i === 0 || i === 24 ? x : x - d, y]), t: q.t.map(([x, y]) => [x - d, y]), grip: [q.grip[0] - d, q.grip[1]] };

// ---------- cloth drawn with love: small flowers with a leaf, folds as swelling strokes, the light side as few strokes
const P2 = (p) => `${f1(p[0])} ${f1(p[1])}`;
const FLW = (() => { let d = ""; for (let i = 0; i < 5; i++) { const v = i * 1.2566, x = Math.cos(v) * 62, y = Math.sin(v) * 62; d += `M${Math.round(x - 46)} ${Math.round(y)}a46 46 0 1 0 92 0a46 46 0 1 0-92 0`; } return d; })();
const flowers = (L, k, c) => { const id = uid("fw"); return L.length ? `<defs><g id="${id}"><path d="${FLW}" fill="${c.f}"/>${k > 110 ? `<path d="M-27 0a27 27 0 1 0 54 0a27 27 0 1 0-54 0" fill="${c.m}"/><path d="M-120 100q8 40 60 32q-12-42-60-32" fill="${c.l}"/>` : ""}</g></defs>` + L.map(({ p, sx, r = .055, h = 0 }) => { const R = r * k / 100, a = h * 6.28, C = Math.cos(a) * R, S = Math.sin(a) * R, n = (v) => (Math.round(v * 1000) / 1000).toString().replace("0.", "."); return `<use href="#${id}" transform="matrix(${n(C * sx)} ${n(S)} ${n(-S * sx)} ${n(C)} ${f1(p[0])} ${f1(p[1])})"/>`; }).join("") : ""; };
const print = (X, k, c, { rows, cols, i0, i1, off = 0 }) => { const L = []; for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const f = -180 + 360 * (j + (i % 2) / 2 + .16 * hash(i * 7 + j * 3 + off)) / cols, y = lerp(i0, i1, i / (rows - 1 || 1)) + .3 * (hash(i * 3 + j + off) - .5), v = X.seen(f, y); if (v < .16 || y < 0 || y > X.n || X.folded(f, y, 1)) continue; L.push({ p: X.pt(f, y), sx: Math.max(.35, v), h: hash(i * 5 + j) }); } return flowers(L, k, c); };
const onSl = (pts, k0, c) => (q) => { const A = onArm(q, q.fore), L = pts.map(([a, v], i) => { const e = A(a, v); return e && { p: e.p, sx: 1, h: hash(i * 3.3) }; }).filter(Boolean); return flowers(L, q.k * k0, c); };
const crease = (X, L, c, w, op) => { const l = X.line(L, .1); return l && l.length > 1 ? taperLine(l, w, { col: c, a: .5, b: .5, op }) : ""; };
const pipe = (l, w, c) => (l && l.length > 1 ? `<path d="M${l.map(P2).join("L")}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"/>` : "");
const pipeH = (X, i, w, c) => pipe(Array.from({ length: 17 }, (_, j) => X.pt(X.at(i).mid - 89 + j * 178 / 16, i)), w, c);
const slFold = (q, L, c, w) => { const A = onArm(q, q.fore), l = L.map(([a, v]) => A(a, v)).filter(Boolean).map((e) => e.p); return l.length > 2 ? taperLine(l, w * q.k, { col: c, a: .5, b: .6 }) : ""; };
const slBand = (q, a0, a1, c) => { const A = onArm(q, q.fore), E = [A(a0, -1.2), A(a0 - .012, 0), A(a0, 1.2), A(a1, 1.2), A(a1 - .012, 0), A(a1, -1.2)]; return E.every(Boolean) ? `<path d="M${E.map((e) => P2(e.p)).join("L")}Z" fill="${c}"/>` : ""; };
const headOpts = (st, a) => ({ ...a, ...(st.face ?? {}), t: st.t ?? 0, blink: st.face?.blink ?? 0, ...(st.hd ?? {}), past: st.hdPast });
// running: the knee that drives up stretches the cloth. hull = the tent hip - knee - fall under the knee; art = shade under it, light on it, pulled folds (u 0..1 = how high the knee is, so nothing pops)
const kneeUp = (q) => ["L", "R"].map((S) => { const { J, k, cam } = q, K = J["knee" + S], H = J["hip" + S], a = cam.px(K), h = cam.px(H), v = clamp((K[1] - H[1] + .8) / .5), u = v * v * (3 - 2 * v); return { u, a, h, k, g: Math.sign(a[0] - h[0]) || 1, low: Math.min(a[1] + .5 * k * u, cam.px(q.K[q.K.length - 1].c)[1] - .1 * k) }; }).filter((e) => e.u > .01);
const disc = (p, r) => Array.from({ length: 14 }, (_, i) => [p[0] + r * Math.cos(i * TAU / 14), p[1] + r * Math.sin(i * TAU / 14)]), TAU = Math.PI * 2;
const tent = (q) => kneeUp(q).map(({ u, a, h, k, low }) => "M" + hull([...disc([h[0], h[1] - .1 * k], .24 * k * u), ...disc(a, .235 * k * u), ...disc([lerp(a[0], h[0], .22), low], .15 * k * u)]).map(P2).join("L") + "Z");
const tentArt = (q, c, li) => kneeUp(q).map(({ u, a, h, k, g }) => { const T = (x, y) => [a[0] + g * x * k, a[1] + y * k], S = (L, w, col, op) => taperLine(L.map(([x, y]) => T(x, y)), w * k, { col, a: .3, b: .2, op: op * u }), n = (h[0] - a[0]) * g / k;
  return `<path d="${path([[-.34, .16], [-.12, .2], [.06, .19], [.26, .04], [.3, .3], [.16, .62], [.02, .9], [-.08, .56], [-.2, .34]].map(([x, y]) => T(x, y)))}" fill="${c.gownD}" opacity="${(.55 * u).toFixed(2)}"/>` + S([[-.13, -.05], [-.02, -.13], [.12, -.08]], .06, c.gownL, .95) + S([[.1, .17], [-.04, .19], [-.2, .12]], .03, li, .9) + S([[-.2, .02], [n - .25, -.02], [n - .42, .1]], .024, li, .8) + S([[-.14, .22], [-.3, .42], [-.52, .54]], .026, li, .85) + S([[.05, .24], [.02, .45], [-.06, .64]], .022, li, .8); }).join("");
const FOOT = { toes: false, lobes: true };

export const GIRL_PROP = { H: 4.88, hip: 2.1, knee: 1.15, ankle: .19, shoulder: 3.46, neck: 3.72, head: 4.37, sw: .365, hw: .17, ua: .76, fa: .68, hand: .45, foot: .52, hunch: 0 };
export function makeTgGirl(o = {}) {
  const M = TL.M, SK = skinOf(), c = { gown: M.gown, gownD: M.gownS, gownL: M.gownL }, cl = colour(c.gown, c.gownD, c.gownL), li = mixc(c.gownD, INK, .45), prop = { ...GIRL_PROP }, w = .95, fl = { f: M.gflow, m: M.gownL, l: mixc(M.gflow, M.leaf, .7) };
  return person({
    id: o.id ?? "girl", kind: "child", prop, handLen: .43, headSize: 1, skin: SK, colours: c, hangOut: .2, neckR: .125, rings: ringsFor(prop, [...SHAPES.dress.slice(0, -2), [1.176, .25, .175, -.01], [1.2, .19, .165]], { w, n: 15 }), waist: prop.hip + .46 * w, skirtLen: o.skirtLen ?? 2.02, onePiece: true,
    faces: feelings(B0, TG_EXPR.girl, "calm", {}, .9),
    top: { c: cl, marks: (q) => shade(q.S, q.n, c.gownD, .42) + print(q.S, q.k, fl, { rows: 4, cols: 9, i0: q.n * .1, i1: q.n * .8 }) + vline(q.S, 0, 0, q.n, li, q.w * .6)
      + [[-24, 1], [27, 1], [-50, .7], [52, .7]].map(([f, z], i) => crease(q.S, Array.from({ length: 6 }, (_, j) => [f * (1 + .1 * j / 5) + (i % 2 ? 1 : -1) * j * .8, lerp(q.n * (i > 1 ? .1 : .3), q.n * (i > 1 ? .52 : .78), j / 5)]), li, q.w * .75 * z)).join("")
      + crease(q.S, [[-14, q.n * .74], [-17, q.n * .5], [-15, q.n * .2]], c.gownL, q.k * .028, .9) + crease(q.S, [[40, q.n * .8], [44, q.n * .6], [42, q.n * .36]], c.gownL, q.k * .034, .9)
      + buttons(q, q.S, 5, [.1, .38, .66].map((v) => v * q.n), mixc(c.gownL, "#ffffff", .3), .03) },
    skirt: { rings: skirtOf([[0, .445 * w, .36 * w], [.2, .475 * w, .41 * w], [.45, .52 * w, .46 * w], [.72, .57 * w, .51 * w], [1, .62 * w * (o.wide ?? 1), .56 * w * (o.wide ?? 1)]]), c: cl, marks: (q) => shadeLow(q.Q, q.m, c.gownD, .34) + folds(q.Q, q.m, c.gownD, [-150, 150, 74, -76, 34, -38], .5, .2) + print(q.Q, q.k, fl, { rows: 8, cols: 11, i0: q.m * .1, i1: q.m * .88, off: 5 }) + [-55, -12, 18, 60, 128, -130, 172].map((f, i) => crease(q.Q, Array.from({ length: 6 }, (_, j) => [f + j * (i % 2 ? 1.2 : -1), lerp(q.m * (.24 + .1 * hash(i)), q.m * (.84 + .1 * hash(i * 3)), j / 5)]), li, q.w * .75)).join("") + hline(q.Q, q.m * .93, li, q.w * .5) + (o.run ? tentArt(q, c, li) : ""), ...(o.run ? { hem: tent } : {}) },
    seamArt: (q, X) => shadeLow(X, X.n, c.gownD, .42) + print(X, q.k, fl, { rows: 2, cols: 9, i0: X.n * .3, i1: X.n * .7, off: 9 }) + vline(X, 0, 0, X.n, li, q.w * .6),
    collar: (q) => { const kc = colour(mixc(c.gown, c.gownL, .6), c.gownD), rd = (a, r) => (a < r ? 1 - Math.sqrt(Math.max(0, 1 - ((r - a) / r) ** 2)) : 0); return { front: cape({ ...q, w: q.w * .8 }, kc, { low: (a) => prop.shoulder + .1 - .015 * Math.cos(a / 57.3 * 2) + .1 * rd(a - 5, 26) + .07 * rd(172 - a, 20), out: .03, top: .02, gap: 5, n: 48, sh: .02 }) }; },
    arm: { widths: [.178, .182, .168, .142], cloth: () => cl, cuff: .1, ...sleeves((q) => onSl([[.3, .35], [.52, -.4], [.8, .3], [1.12, -.35], [1.34, .4], [1.6, -.2]], 1, fl)(q) + slFold(q, [[.72, .95], [.86, .5], [.98, .1]], li, .022) + slFold(q, [[1.04, .98], [1.16, .55], [1.3, .25]], li, .02) + slFold(q, [[1.5, -.9], [1.62, -.5], [1.72, -.1]], li, .016) + slBand(q, 1.86, 2.1, mixc(c.gown, c.gownL, .7)) + slBand(q, 1.845, 1.865, li)) },
    foot: { w: .118, h: .16, ankle: .094, shaft: .094, up: o.footUp ?? .42, ...FOOT, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => { const h = girlHead(headOpts(st, { ...a, owner: o.id ?? "girl", seed: 3 })), b = st.braidsAt?.(h.at, a) ?? { back: "", front: "" }; return { back: h.back + b.back, front: b.over ? h.front + b.front : b.front + h.front, at: h.at }; },
  });
}

export const BOY_PROP = { H: 4.12, hip: 1.6, knee: .88, ankle: .17, shoulder: 2.8, neck: 3.02, head: 3.6, sw: .36, hw: .17, ua: .63, fa: .56, hand: .42, foot: .46, hunch: 0 };
export function makeTgBoy(o = {}) {
  const M = TL.M, SK = skinOf(), c = { f: M.pyj, d: M.pyjS, l: M.pyjL }, cl = colour(c.f, c.d, c.l), li = mixc(c.d, INK, .45), prop = { ...BOY_PROP }, pp = M.pipe;
  const legFold = (q) => { const { G } = q, F = [[.5, 20], [.6, -30], [.74, 14], [.82, -24], [.9, 10]]; return `<path d="${G.strip(70, 150, 0, G.n, 8)}${G.strip(-150, -100, 0, G.n, 8)}" fill="${c.d}" opacity=".45"/>` + F.map(([v, f], i) => crease(G, [[f - 52, G.n * (v + .03)], [f - 18, G.n * v], [f + 22, G.n * (v - .012)], [f + 48, G.n * (v + .022)]], li, q.w * (.95 - .08 * i))).join("") + crease(G, [[-8, G.n * .2], [-12, G.n * .4], [-6, G.n * .56]], c.l, q.k * .03, .8) + pipeH(G, G.n * .955, q.k * .022, pp); };
  const sl = (q) => slFold(q, [[.12, -.5], [.4, -.6], [.7, -.45]], c.l, .034) + slFold(q, [[1.1, -.55], [1.35, -.62], [1.6, -.5]], c.l, .03) + [[[.66, .98], [.8, .5], [.92, .1]], [[.84, .98], [.96, .55], [1, .3]], [[1.03, .98], [1.14, .5], [1.28, .1]], [[1.2, .98], [1.32, .6], [1.46, .35]], [[1.46, -.95], [1.56, -.45], [1.6, .1]], [[1.62, .95], [1.7, .4], [1.74, -.2]]].map((L, i) => slFold(q, L, li, .024 - .001 * i)).join("") + slBand(q, 1.86, 1.9, pp);
  return person({
    id: o.id ?? "boy", kind: "child", prop, handLen: .45, headSize: 1, skin: SK, colours: c, hangOut: .2, neckR: .13, rings: ringsFor(prop, [[-.12, .475, .37], [.08, .465, .36], [.3, .45, .345], [.5, .45, .34], [.7, .465, .34, .01], [.88, .48, .33, .01], [1, .47, .29], [1.12, .4, .225, -.01], [1.2, .27, .18, -.01], [1.25, .19, .16]], { n: 17 }),
    faces: feelings(B0, TG_EXPR.boy, "calm", {}, .9),
    top: { c: cl, marks: (q) => shade(q.S, q.n, c.d, .48) + [[-30, .1, .62], [33, .05, .55], [-58, .3, .8], [60, .34, .82], [150, .1, .6], [-146, .12, .66], [176, .3, .7]].map(([f, a, b], i) => crease(q.S, Array.from({ length: 6 }, (_, j) => [f + (i % 2 ? -1 : 1) * j * 1.6, lerp(q.n * a, q.n * b, j / 5)]), li, q.w * .85)).join("") + crease(q.S, [[-20, q.n * .8], [-25, q.n * .55], [-22, q.n * .24]], c.l, q.k * .034, .85) + crease(q.S, [[46, q.n * .82], [50, q.n * .62], [47, q.n * .4]], c.l, q.k * .034, .85) + crease(q.S, [[-160, q.n * .86], [-166, q.n * .6], [-160, q.n * .3]], c.l, q.k * .034, .7)
      + vline(q.S, 1, 0, q.n * .8, li, q.w * .7) + pipe(q.S.line(Array.from({ length: 9 }, (_, i) => [-3.5, q.n * .1 * i]), .06), q.k * .02, pp) + pipeH(q.S, q.n * .035, q.k * .022, pp) + buttons(q, q.S, 7, [.14, .4, .64].map((v) => v * q.n), pp, .032) },
    collar: (q) => { const r = shirtCollar(q, { f: mixc(c.f, c.l, .3), d: c.d, l: c.l }, SK, .78); return r; },
    arm: { widths: [.185, .195, .19, .178], cloth: () => cl, cuff: .03, ...sleeves(sl) },
    leg: trousers(prop, { up: .4, w: .5, d: .37, r: [.29, .245, .225], hem: 1.0 }), legC: { f: c.f, d: c.d }, legMarks: legFold,
    foot: { w: .112, h: .15, ankle: .09, shaft: .09, up: .36, ...FOOT, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => boyHead(headOpts(st, { ...a, owner: o.id ?? "boy", seed: 5 })),
  });
}
void SHAPE; void scatter; void clamp; void L2;

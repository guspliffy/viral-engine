// Movement base: THE WARDROBE. A person = proportions + head + pieces of clothing from here; no body is drawn by hand any more.
//   person({ id, kind, prop, headSize, handLen, skin, rings, top: { c, marks(q), over(q), extra(q) -> more outlines }, arm, foot,
//            leg + legC (trousers), skirt: { rings, c, marks(q), hem(q) }, skirtLen, waist, onePiece (dress, coat: no seam at the waist), belt: { c, low, high, art(q) }, collar(q) -> { back, front, open }, neckR,
//            hang, hair(st, cam, i) -> { back, front }, head(st, a), faces }) -> a person every move understands
//   q = { st, cam, s, J, k, w, T, S (torso marks: phi, ring), n, iOf(h), K, Q (skirt marks), m }
//            bareLegs: true (leg in the skin's colours under a short skirt)
//            sock: true (the foot's sock lies over the shin), shorts: { c, from, to, skin, wide } (cloth over the thigh, 0..1 along the leg; the skin starts at `skin`)
//            seamArt(q, X): what runs on over the hidden waist of a one-piece (a button line, the shade); X = marks from the skirt's 4th ring (0) up to the bodice's 4th (X.n)
//   pieces: ringsFor(prop, shape), grow(list, s), SHAPE.man | woman | child, roundCollar, standCollar, vNeck, onArm, sprig, diamonds, loose (long open hair)
import { propOf, lerp, clamp, add, sub, mul, mv, unit, len, D2R } from "../../kit/skeleton.mjs";
import { smoothRings, torsoRings, solved, skinOfRings, chainHulls, blob, footSvg, legRings } from "./figure.mjs";
import { skirtRings } from "./skirt.mjs";
import { taperLine, lineW, mixc, path, INK, f1, uid } from "./limbs.mjs";
import { ringPts, neck, headArt, waistband, towards } from "./people/kate.mjs";
import { collar as shirtCollarOf } from "./people/wendigo-dad.mjs";
export { lerp, clamp, add, sub, mul, mv, unit, taperLine, mixc, path, INK, f1, smoothRings, blob, ringPts, chainHulls };
const TAU = Math.PI * 2;

// ---------- bodies: u 0 = hip joint, 1 = shoulder line; w, d half width and depth (hh)
export const SHAPE = {
  man: [[0.18, 0.5, 0.36], [0.33, 0.51, 0.37], [0.52, 0.57, 0.39, 0.02], [0.756, 0.64, 0.41, 0.02], [0.94, 0.67, 0.38], [1.058, 0.57, 0.31, -0.02], [1.14, 0.38, 0.25, -0.03], [1.2, 0.26, 0.21, -0.02]],
  woman: [[0.2, 0.4, 0.32], [0.34, 0.38, 0.3], [0.54, 0.42, 0.33, 0.02], [0.76, 0.49, 0.37, 0.04], [0.94, 0.52, 0.33, 0.01], [1.05, 0.45, 0.27, -0.01], [1.13, 0.3, 0.21, -0.02], [1.19, 0.2, 0.18, -0.01]],
  child: [[0.36, 0.352, 0.285], [0.46, 0.36, 0.285], [0.64, 0.4, 0.3, 0.01], [0.84, 0.45, 0.31, 0.01], [1, 0.455, 0.28], [1.116, 0.4, 0.22, -0.01], [1.196, 0.27, 0.18, -0.01], [1.246, 0.18, 0.16]],
};
export const ringsFor = (P, shape, o = {}) => smoothRings(shape.map(([u, w, d, off]) => ({ h: P.hip + u * (P.shoulder - P.hip), w: w * (o.w ?? 1), d: d * (o.d ?? o.w ?? 1), off: off ?? 0 })), o.n ?? 16);
export const grow = (p, s, fix = []) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, typeof v === "number" && !fix.includes(k) && k !== "hunch" ? v * s : v]));
export const skirtOf = (L, n = 19) => smoothRings(L.map(([h, w, d]) => ({ h, w, d })), n).map((r) => ({ s: r.h, w: r.w, d: r.d }));

// ---------- the person
export function person(spec) {
  const P = { kind: "man", headSize: 1, hangOut: 0.14, neckR: 0.17, ...spec, prop: propOf({ ...spec.prop }), skin: () => spec.skin }; P.skirtSpec = spec.skirt; P.skirt = spec.skirt?.rings; if (!P.skirt) delete P.skirt;
  P.lowerSets = (st) => [...(P.skirt ? [skirtRings(st, P.skirt)] : []), ...(P.leg ? [legRings(st, "L"), legRings(st, "R")] : [])];
  P.draw = (st, cam) => {
    const s = solved(st), { J } = s, k = cam.k, w = lineW(k), T = torsoRings(st), S = skinOfRings(T, cam), n = S.n, R = P.rings, iOf = (h) => { let i = 0; while (i < n - 1 && R[i + 1].h < h) i++; return i + clamp((h - R[i].h) / (R[i + 1].h - R[i].h)); };
    const K = P.skirt ? skirtRings(st, P.skirt) : null, Q = K && skinOfRings(K, cam), q = { st, cam, s, J, k, w, T, S, n, iOf, K, Q, m: Q?.n, P }, L = P.leg ? { L: legRings(st, "L"), R: legRings(st, "R") } : null;
    const zl = (a) => (cam.z(J["knee" + a]) * (L ? 1 : 0) + cam.z(J["ankle" + a]) + cam.z(J["hip" + a]) * (L ? 1 : 0)), ord = ["L", "R"].sort((a, b) => zl(a) - zl(b));
    const legArt = (a) => { if (!L) return footSvg(st, a, cam); const under = P.sock ? "" : footSvg(st, a, cam), over = P.sock ? footSvg(st, a, cam) : ""; const G = skinOfRings(L[a], cam), cr = G.line(Array.from({ length: 6 }, (_, i) => [a === "L" ? 12 : -12, 2.2 + i * 0.5])); const sh = P.shorts, i0 = sh ? Math.round(sh.skin * G.n) : 0, wide = (r, v) => ({ ...r, a: mul(r.a, v), b: mul(r.b, v) }), short = sh ? blob(chainHulls(L[a].slice(Math.round(sh.from * G.n), Math.round(sh.to * G.n) + 1).map((r, i, z) => ringPts(wide(r, lerp(1, sh.wide ?? 1.12, i / (z.length - 1)) * Math.sqrt(1 - (1 - clamp((i + 0.6) / (z.length * 0.55))) ** 2)), cam))), sh.c, cam) : "";
      return under + blob(chainHulls(L[a].slice(i0).map((r) => ringPts(r, cam))), P.legC, cam, (P.legMarks?.({ ...q, G, a }) ?? "") + (cr && !sh && !P.sock && !P.bareLegs ? taperLine(cr, w * 0.6, { col: mixc(P.legC.d, INK, 0.5) }) : "")) + short + over + (P.legOver?.({ ...q, G, a }) ?? ""); };
    const sp = P.skirtSpec, sk = K ? blob([...(sp.hem?.(q) ?? []), ...chainHulls(K.map((r) => ringPts(r, cam)))], sp.c, cam, sp.marks?.(q) ?? "") : "";
    const fore = P.splitLegs ? ord.filter((a) => cam.z(J["ankle" + a]) - cam.z(J.pelvis) > 0.05) : [];   // a baby's legs lie apart: each one in front of or behind the body by itself
    const lower = ord.filter((a) => !fore.includes(a)).map(legArt).join("") + (sp?.back?.(q) ?? "") + sk + (sp?.over?.(q) ?? "");
    // upper body
    const body = blob([...chainHulls(T.map((r) => ringPts(r, cam))), ...(P.top.extra?.(q) ?? [])], P.top.c, cam, P.top.marks?.(q) ?? "") + (P.onePiece ? seam(q) : "") + (P.top.over?.(q) ?? "") + fore.map(legArt).join("");
    const B = P.belt, belt = B ? waistband({ c: add(T[0].c, mv(s.Rl, [0, B.low ?? -0.06, 0])), a: mul(T[0].a, B.wide ?? 1.07), b: mul(T[0].b, B.wide ?? 1.07) }, { c: add(T[0].c, mv(s.Rl, [0, B.high ?? 0.07, 0])), a: mul(T[0].a, B.wide ?? 1.05), b: mul(T[0].b, B.wide ?? 1.05) }, B.c, cam, w * 0.9) + (towards(s, cam) ? "" : B.art?.(q) ?? "") : "";
    const co = P.collar?.(q) ?? {}, nk = neck(st, cam, spec.skin, P.neckR, co.open ? 0.02 : undefined), h = headArt(st, cam), hair = [].concat(P.hang ?? []).map((_, i) => (st.swing?.braid ? P.hair(st, cam, i) : { back: "", front: "" }));
    const away = !K && cam.z(mv(s.Ru, [0, 1, 0])) < -0.5, lap = !K && Math.min(cam.z(J.kneeL), cam.z(J.kneeR)) - cam.z(J.pelvis) > (st.on ? 0.15 : 0.45), bk = co.back ?? "", fr = co.front ?? "";
    return { lower, ...(L ? { lowerSets: P.lowerSets(st) } : { lowerRings: K }), lowerOver: !P.splitLegs && (lap || away), torso: away ? nk + bk + fr + belt + body : bk + (co.open ? body + nk : nk + body) + belt + fr, headBack: h.back + hair.map((x) => x.back).join(""), hairMid: hair.map((x) => x.mid ?? "").join(""), headFront: (P.hairUnder ? hair.map((x) => x.front).join("") + h.front : P.hairOver ? h.front + hair.map((x) => x.front).join("") : hair.map((x) => x.front).join("") + h.front), at: h.at };
  };
  return P;
}
// a dress or a coat in one piece: the ink between skirt and bodice is covered by cloth, the outline stays
function seam(q) {
  const { T, K, cam, k, P } = q;
  const thin = (r, v) => ({ ...r, a: mul(r.a, v), b: mul(r.b, v) }), L = [K[3], K[2], K[1], K[0], T[0], T[1], T[2]], id = uid("s"), D = chainHulls(L.map((r) => ringPts(thin(r, 0.965), cam))).join(""), c = P.top.c;
  return `<clipPath id="${id}"><path d="${D}"/></clipPath><g clip-path="url(#${id})"><path d="${D}" fill="${mixc(c.f, c.d, 0.62)}"/><path d="${chainHulls(L.map((r) => ringPts(thin(r, 0.985), cam))).join("")}" transform="translate(${f1(0.055 * k * (cam.lt ?? 1))} 0)" fill="${c.f}"/>${P.seamArt ? P.seamArt(q, skinOfRings([...L, T[3]], cam)) : ""}</g>`;
}

// ---------- collars
export function roundCollar(q, c, o = {}) {   // a soft band round the neck
  const { T, n, s, cam, w } = q, y = o.y ?? 0, cr = [{ ...T[n], c: add(T[n].c, mv(s.Ru, [0, y - 0.06, 0])), a: mul(T[n].a, 1.34), b: mul(T[n].b, 1.3) }, { ...T[n], c: add(T[n].c, mv(s.Ru, [0, y + (o.h ?? 0.03), 0])), a: mul(T[n].a, 1.12), b: mul(T[n].b, 1.15) }];
  return blob(chainHulls(cr.map((r) => ringPts(r, cam))), c, cam, "", { sh: 0.03, w: w * 0.85 });
}
export function standCollar(q, c, o = {}) {   // a stiff one that stands up, open in front: back half behind the neck, front half with its two corners
  const { T, n, s, cam, w, S } = q, h = o.h ?? 0.2, lo = { c: add(T[n].c, mv(s.Ru, [0, -0.1, 0])), a: mul(T[n].a, 1.42), b: mul(T[n].b, 1.42) }, hi = { c: add(T[n].c, mv(s.Ru, [0, h, 0.02])), a: mul(T[n].a, 1.2), b: mul(T[n].b, 1.28) }, G = skinOfRings([lo, hi], cam), g = o.gap ?? 13; void S;
  const side = (a, b) => { const d = G.patch(a, b, 0, 1, 2); return d ? blob([d], c, cam, "", { sh: 0.03, w: w * 0.85 }) : ""; }, E = [lo, hi].map((r) => ringPts(r, cam)), front = cam.z(mv(s.Ru, [0, 0, 1])) > -0.2;
  return { back: blob(chainHulls(E), { f: mixc(c.d, INK, 0.25), d: mixc(c.d, INK, 0.4) }, cam, "", { sh: 0.02, w: w * 0.85 }), front: (front ? side(g, 180) + side(-180, -g) : side(g, 360 - g)) };
}
export const shirtCollar = (q, shirt, skin, z = 1) => shirtCollarOf(q.st, q.cam, q.T, q.n, q.S, shirt, skin, null, q.w, z);   // z = size (a child about 0.75)
// the open throat: skin in a V down to height h0, its edge a band { c, w deg, dots }; all of it lies on the body
export function vNeck(q, o) {
  const { S, n, iOf, w, k } = q, i0 = iOf(o.h0), W = o.w ?? 34, e = (v) => W * Math.pow(v, o.pow ?? 0.8), b = o.band ?? 0, skin = mixc(o.skin.f, o.skin.s, 0.3); let s = "";
  const V = S.patch((v) => -e(v), (v) => e(v), i0, n, 10); if (V) s += `<path d="${V}" fill="${skin}"/><path d="${S.patch((v) => -e(v), (v) => -e(v) * 0.55, i0, n, 10)}" fill="${o.skin.s}" opacity=".35"/>`;
  for (const g of [-1, 1]) {
    const at = (v, u) => [g * (e(v) + b * u), lerp(i0, n, v)], L = (u, a = 0) => S.line(Array.from({ length: 9 }, (_, i) => at(lerp(a, 1, i / 8), u)), 0.02);
    if (b) { const A = L(0), B = L(1); if (A && B && A.length > 2) s += `<path d="M${[...A, ...B.reverse()].map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z" fill="${o.c}"/>`; }
    for (const u of b ? [0, 1] : [0]) { const l = L(u); if (l) s += taperLine(l, w * (u ? 0.7 : 0.9), { a: 0, b: 0 }); }
    if (o.dots) for (let i = 0; i < 6; i++) { const [f, r] = at(0.08 + i * 0.16, 0.5); if (S.seen(f, r) > 0.15) { const p = S.pt(f, r); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.021 * k)}" fill="${o.dots}"/>`; } }
  }
  return s;
}

// goes with vNeck, as the collar's front: the skin runs from the V up into the neck, over the top edge of the cloth
export function throat(q, o) {
  const { T, n, s, cam, w, P } = q, W = (o.w ?? 34) * 0.97, t = T[n], up = { c: add(t.c, mv(s.Ru, [0, o.up ?? 0.15, 0.01])), a: mul(t.a, P.neckR / (Math.hypot(...t.a) || 1)), b: mul(t.b, P.neckR / (Math.hypot(...t.b) || 1)) }, dn = { ...T[n - 1], c: add(mul(T[n - 1].c, 0.35), mul(t.c, 0.65)), a: add(mul(T[n - 1].a, 0.35), mul(t.a, 0.65)), b: add(mul(T[n - 1].b, 0.35), mul(t.b, 0.65)) };
  const G = skinOfRings([dn, t, up], cam), wide = Math.asin(clamp(Math.hypot(...t.a) * Math.sin(W * D2R) / P.neckR, 0, 0.96)) / D2R, wAt = (v) => (v < 0.5 ? W : lerp(W, wide, v * 2 - 1)), d = G.strip((v) => -wAt(v), wAt, 0, 2, 8), sp = G.span(-W, W, 1); if (!d || !sp || G.seen(0, 1) < -0.35) return "";
  const m = G.at(1).mid, rim = [sp[0] > -W + 1 ? -90 : 0, sp[1] < W - 1 ? 90 : 0].filter(Boolean).map((g) => taperLine([0, 0.5, 1, 1.5, 2].map((i) => G.pt(G.at(i).mid + g, i)), w * 0.95, { a: 0, b: 0 })).join(""); void m;
  return `<path d="${d}" fill="${mixc(o.skin.f, o.skin.s, 0.3)}"/>${rim}`;
}

// ---------- patterns
// a place on a sleeve: a 0 shoulder .. 1 elbow .. 2 wrist, v -1..1 across -> { p, dir } or null where this piece of the arm does not reach
export function onArm({ C, H, El, upper, short, S: _s }, from) {
  const n = C.length, D = [0]; for (let i = 1; i < n; i++) D.push(D[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]));
  let iE = n - 1; if (!upper && !short && !from && El && !(typeof El === "number")) iE = C.reduce((b, p, i) => (Math.hypot(p[0] - El[0], p[1] - El[1]) < Math.hypot(C[b][0] - El[0], C[b][1] - El[1]) ? i : b), 0);
  const lo = from ? 1 : 0, whole = iE < n - 1; void _s;
  return (a, v = 0) => {
    let d; if (from) { if (a < 1) return null; d = (a - 1) * D[n - 1]; } else if (!whole) { if (a > 1) return null; d = a * D[n - 1]; } else d = a <= 1 ? a * D[iE] : D[iE] + (a - 1) * (D[n - 1] - D[iE]); void lo;
    let j = 0; while (j < n - 2 && D[j + 1] < d) j++; const u = clamp((d - D[j]) / ((D[j + 1] - D[j]) || 1)), t = Math.atan2(C[j + 1][1] - C[j][1], C[j + 1][0] - C[j][0]), h = H((j + u) / (n - 1)) * v;
    return { p: [lerp(C[j][0], C[j + 1][0], u) - Math.sin(t) * h, lerp(C[j][1], C[j + 1][1], u) + Math.cos(t) * h], dir: t, r: H((j + u) / (n - 1)) };
  };
}
// art on a sleeve, whole or folded: fn(A, q), A = onArm's place finder
export const sleeveArt = (fn) => ({ inside: (q) => fn(onArm(q), q), foreInside: (q) => fn(onArm(q, true), q) });
export function armBandArt(A, q, a0, a1, col, line = true) { const E = [A(a0, -1.25), A(a0, 1.25), A(a1, 1.25), A(a1, -1.25)]; return E.every(Boolean) ? `<path d="M${E.map((r) => `${f1(r.p[0])} ${f1(r.p[1])}`).join("L")}Z" fill="${col}"${line ? ` stroke="${INK}" stroke-width="${f1(0.016 * q.k)}"` : ""}/>` : ""; }
const leafAt = (p, dir, l, wd) => { const c = Math.cos(dir), s = Math.sin(dir), P = (x, y) => [p[0] + c * x * l - s * y * wd, p[1] + s * x * l + c * y * wd]; const [a, b, d, e] = [P(0, 0), P(0.45, -0.5), P(1, 0), P(0.45, 0.5)]; return `M${f1(a[0])} ${f1(a[1])}Q${f1(b[0] + (b[0] - (a[0] + d[0]) / 2) * 0.5)} ${f1(b[1] + (b[1] - (a[1] + d[1]) / 2) * 0.5)} ${f1(d[0])} ${f1(d[1])}Q${f1(e[0] + (e[0] - (a[0] + d[0]) / 2) * 0.5)} ${f1(e[1] + (e[1] - (a[1] + d[1]) / 2) * 0.5)} ${f1(a[0])} ${f1(a[1])}Z`; };
// a twig with leaves in pairs along any curve pt(u) 0..1 -> [x, y] | null (out of sight). l = length of a leaf in px
export function sprig(pt, o) {
  const n = o.n ?? 5, l = o.l, P = Array.from({ length: n * 2 + 1 }, (_, i) => pt(i / (n * 2))); let d = "", stem = "";
  for (let i = 0; i < P.length - 1; i++) if (P[i] && P[i + 1]) stem += `M${f1(P[i][0])} ${f1(P[i][1])}L${f1(P[i + 1][0])} ${f1(P[i + 1][1])}`;
  for (let i = 1; i <= n; i++) { const a = P[i * 2 - 1], b = P[i * 2]; if (!a || !b) continue; const t = Math.atan2(b[1] - a[1], b[0] - a[0]), z = l * (1 - 0.35 * Math.abs(i / n - 0.45)); for (const g of [-1, 1]) d += leafAt(a, t + g * 0.75, z, z * 0.42); if (i === n) d += leafAt(b, t, z * 0.9, z * 0.4); }
  return `<path d="${stem}" stroke="${o.c}" stroke-width="${f1(o.w ?? l * 0.14)}" stroke-linecap="round" fill="none"/><path d="${d}" fill="${o.c}"/>`;
}
// small diamonds in rows round a skirt
export function diamonds(Q, m, k, c, o = {}) {
  let d = ""; const nr = o.rows ?? 8, nc = o.cols ?? 12, r = (o.r ?? 0.085) * k;
  for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) {
    const phi = -180 + 360 * (j + (i % 2) / 2) / nc, y = m * (0.09 + 0.88 * i / (nr - 0.4)), v = Q.seen(phi, y); if (v < 0.12 || Q.folded(phi, y, 1)) continue; const p = Q.pt(phi, y), a = Q.pt(phi + 4, y), b = Q.pt(phi, Math.min(m, y + 0.4)), ux = unit3([a[0] - p[0], a[1] - p[1]]), uy = unit3([b[0] - p[0], b[1] - p[1]]), sx = r * 0.62 * Math.max(0.25, v), sy = r;
    const P = (x, z) => `${f1(p[0] + ux[0] * x * sx + uy[0] * z * sy)} ${f1(p[1] + ux[1] * x * sx + uy[1] * z * sy)}`, dm = (x, z, q) => `M${P(x, z - q)}L${P(x + q, z)}L${P(x, z + q)}L${P(x - q, z)}Z`; d += dm(0, -0.62, 0.36) + dm(0, 0.62, 0.36) + dm(-0.62, 0, 0.36) + dm(0.62, 0, 0.36) + dm(0, 0, 0.2);
  }
  return `<path d="${d}" fill="${c}"/>`;
}
const unit3 = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
// little bows along the lowest ring: a scalloped hem (more outlines for blob)
export function scallops(q, R, r = 0.075, cnt = 18) { const G = skinOfRings(R, q.cam), o = []; for (let j = 0; j < cnt; j++) { const f = -180 + 360 * j / cnt; if (G.seen(f, 0) < -0.05) continue; const p = G.pt(f, 0), a = Math.max(0.35, G.seen(f, 0)); o.push("M" + Array.from({ length: 14 }, (_, i) => `${f1(p[0] + Math.cos(TAU * i / 14) * r * a * q.k)} ${f1(p[1] + Math.sin(TAU * i / 14) * r * 0.8 * q.k)}`).join("L") + "Z"); } return o; }

// ---------- a shawl: lies on the shoulders, a point in front and one at the back, fringes. The pieces over the arms are arm.over (shawlArm)
export function shawl(q, o) {
  const { S, n, cam, k, w, iOf } = q, mid = S.at(n * 0.6).mid, iF = iOf(o.front), iB = iOf(o.back), iS = iOf(o.side), low = (f) => { const a = Math.abs(((f + 540) % 360) - 180), e = a <= 90 ? lerp(iF, iS, clamp(a / 72)) : lerp(iB, iS, clamp((180 - a) / 72)); return e; };
  const P = (f, i, out = 0.05) => { const p = S.p3(f, i), c = S.at(i).c, v = sub(p, c), l = len(v) || 1; return cam.px(add(p, mul(v, out / l))).slice(0, 2); }, F = Array.from({ length: 25 }, (_, j) => mid - 92 + j * 184 / 24), lo = F.map((f) => P(f, low(f))), edge = (f) => Array.from({ length: 9 }, (_, j) => P(f, lerp(low(f), n - 0.15, (j + 0.5) / 9), 0.05)), hi = [...edge(F[0]), ...F.map((f) => P(f, n - 0.15, 0.03)), ...edge(F[24]).reverse()], D = `M${[...hi, ...lo.reverse()].map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z`; lo.reverse();
  let fr = "", pat = ""; for (let j = 1; j < 24; j++) { const p = lo[j]; fr += `M${f1(p[0])} ${f1(p[1])}l${f1(((j % 3) - 1) * 0.012 * k)} ${f1(0.105 * k)}`; }
  for (let r = 0; r < 6; r++) for (let j = 0; j < 14; j++) { const f = -180 + 360 * (j + (r % 2) / 2) / 14, i = lerp(iF, n, 0.12 + r * 0.145); if (i < low(f) + n * 0.05 || i > n * 0.93 || S.seen(f, i) < 0.15) continue; const p = P(f, i, 0.05), z = 0.034 * k; pat += `M${f1(p[0])} ${f1(p[1] + z)}q${f1(-z * 0.2)} ${f1(-z)} ${f1(-z)} ${f1(-z * 1.5)}M${f1(p[0])} ${f1(p[1] + z)}V${f1(p[1] - z)}M${f1(p[0])} ${f1(p[1] + z)}q${f1(z * 0.2)} ${f1(-z)} ${f1(z)} ${f1(-z * 1.5)}`; }
  if (o.zigzag) { pat = ""; for (const [v, a] of [[0.14, 0.03], [0.36, 0.036], [0.6, 0.034]]) pat += "M" + Array.from({ length: 31 }, (_, j) => { const f = mid - 92 + j * 184 / 30, l = low(f); return P(f, lerp(l, n, v) + (j % 2 ? a : -a) * n, 0.05); }).map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L"); }
  const ed = F.map((f) => [f, low(f)]).map(([f, i]) => P(f, i + n * 0.035, 0.05)), fold = [[-24, -10], [26, 12]].map(([a, b]) => S.line(Array.from({ length: 7 }, (_, i) => [lerp(a, b, i / 6), lerp(n * 0.94, iF + n * 0.12, i / 6)]), 0.1)).filter(Boolean);
  return `<path d="${fr}" stroke="${INK}" stroke-width="${f1(0.036 * k + w)}" stroke-linecap="round"/><path d="${fr}" stroke="${o.c.f}" stroke-width="${f1(0.032 * k)}" stroke-linecap="round"/>` + blob([D], o.c, cam, `<path d="${pat}" stroke="${o.pat}" stroke-width="${f1((o.zigzag ? 0.03 : 0.016) * k)}" fill="none" stroke-linecap="round"/><path d="M${ed.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}" stroke="${o.pat}" stroke-width="${f1(0.018 * k)}" fill="none"/>` + fold.map((l) => taperLine(l, w * 0.6, { col: mixc(o.c.d, INK, 0.4) })).join(""), { sh: 0.05 });
}
export const shawlArm = (c, pat, o = {}) => ({ to: o.to ?? 0.78, widths: o.widths ?? [0.2, 0.22, 0.225, 0.23], cloth: () => c, cuff: 0.05,
  hem: ({ k, P }) => { let d = ""; for (let i = 0; i < 7; i++) { const a = P(-0.85 + i * 0.283, -0.02), b = P(-0.85 + i * 0.283 + ((i % 3) - 1) * 0.05, 0.1); d += `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`; } const w = lineW(k); return `<path d="${d}" stroke="${INK}" stroke-width="${f1(0.036 * k + w)}" stroke-linecap="round"/><path d="${d}" stroke="${c.f}" stroke-width="${f1(0.032 * k)}" stroke-linecap="round"/>`; },
  inside: (q) => { const A = onArm(q); let d = ""; const z = 0.034 * q.k; for (const [a, v] of [[0.5, -0.35], [0.66, 0.4], [0.82, -0.3]]) { const r = A(a, v); if (r) d += `M${f1(r.p[0])} ${f1(r.p[1] + z)}V${f1(r.p[1] - z)}M${f1(r.p[0])} ${f1(r.p[1] + z)}q${f1(-z * 0.2)} ${f1(-z)} ${f1(-z)} ${f1(-z * 1.5)}M${f1(r.p[0])} ${f1(r.p[1] + z)}q${f1(z * 0.2)} ${f1(-z)} ${f1(z)} ${f1(-z * 1.5)}`; } return `<path d="${d}" stroke="${pat}" stroke-width="${f1(0.016 * q.k)}" fill="none" stroke-linecap="round"/>`; } });

// ---------- long open hair: a thick rope of locks along the points of swing.mjs, sorted in front of and behind the body
//   loose(st, cam, h, { n locks, lock(pts, width px, i) -> svg, width(u) hh })
export function loose(st, cam, h, o) {
  const B = st.swing.braid[h], k = cam.k, N = B.length - 1, rings = torsoRings(st), J = solved(st).J, top = rings[rings.length - 1].c, n = o.n ?? 6;
  const front = B.map((p) => { let r = rings[0], bd = 1e9; for (const q of rings) { const d = Math.abs(p[1] - q.c[1]) + 0.3 * len(sub(p, q.c)); if (d < bd) { bd = d; r = q; } } return cam.z(sub(p, p[1] > top[1] ? [lerp(top[0], J.head[0], 0.5), 0, lerp(top[2], J.head[2], 0.5)] : r.c)) > -0.03; });
  const C = B.map((p) => cam.px(p)), nrm = C.map((_, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return l < 2 ? [1, 0] : [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const art = Array.from({ length: n }, (_, j) => (j % 2 ? n - 1 - (j >> 1) : j >> 1)).map((j) => { const v = (j / (n - 1)) * 2 - 1, L = C.map((p, i) => { const u = i / N, off = (v * o.width(u) + 0.03 * Math.sin(u * 7 + j * 2.1) * u) * k, dn = 0.1 * ((j * 7) % 3 - 1) * u * u * k; return [p[0] + nrm[i][0] * off, p[1] + nrm[i][1] * off + dn]; }); return o.lock(L, (o.lw ?? 0.2) * k, j); }).join("");
  // hair that hangs down the back is one mass: all of it behind the body, or over the body but under the nearer arm, or over everything
  if ([].concat(st.P.hang)[h].side === "back") { if (front.filter(Boolean).length < front.length / 2) return { back: art, front: "" }; const m = B[N >> 1], arm = Math.max(...["L", "R"].map((S) => cam.z(J["elbow" + S]))); return arm > cam.z(m) ? { back: "", front: "", mid: art } : { back: "", front: art }; }
  if (front.every((v) => v)) return { back: "", front: art }; if (!front.some((v) => v)) return { back: art, front: "" };
  const part = (on) => { const d = []; C.forEach((p, i) => { if (front[i] === on) for (const e of [0, 0.5]) { const q = C[Math.min(N, i + 1)], same = front[Math.min(N, i + 1)] === on; if (e && !same) continue; const x = lerp(p[0], q[0], e), y = lerp(p[1], q[1], e), r = 0.42 * k; d.push("M" + Array.from({ length: 16 }, (_, a) => `${f1(x + Math.cos(TAU * a / 16) * r)} ${f1(y + Math.sin(TAU * a / 16) * r)}`).join("L") + "Z"); } }); const id = uid("l"); return `<clipPath id="${id}">${d.map((x) => `<path d="${x}"/>`).join("")}</clipPath><g clip-path="url(#${id})">${art}</g>`; };
  return { back: part(false), front: part(true) };
}
void D2R;

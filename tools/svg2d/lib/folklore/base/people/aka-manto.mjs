// Movement base: KIYO (12, white headscarf, moss green cardigan with sleeves far too short, cream apron over a dark skirt, thick socks, wooden sandals) and THE CARETAKER (22, thin, white shirt, dark waistcoat, flat cap) of Red or blue? (Aka Manto). K1, 24 Dec 2026.
//   makeKiyo({ id, porcelain 0..1 (neck and hands get paler) })      makeMan({ id })
//   Colours come from AM.M at the moment of the call: AM.mood(..) first, then make a new person in every frame (cheap; legend-am-people.mjs does it).
//   st.face goes to the head as it is (cast/am-heads.mjs: expr, look, talk, blink, tear, wetFace, porcelain, rainEyes, lt, rim + pitch, roll, yaw = overrides of what the skeleton says)
//   P.sleeve = what legend-am-people.mjs draws the arms from: { c cloth, w [root, middle, elbow, end] half widths hh, to (1 = to the wrist, .5 = to the middle of the forearm), rib { len, w, c }, patch colour | null, bare [elbow, wrist] half widths of the arm in it }
import * as AM from "../../../legend-am-look.mjs";
import { kiyoSkin, kiyoHead, manHead, KIYO_EXPR, MAN_EXPR, B0, brush, stroke } from "../../cast/am-heads.mjs";
import { person, ringsFor, skirtOf, standCollar, sleeveArt, mixc, lerp, INK, f1 } from "../wardrobe.mjs";
import { shade, jacket, trousers, colour, feelings } from "../garments.mjs";
import { solved, ellipsoid, chainHulls } from "../figure.mjs";
import { blob } from "../figure.mjs";
import { skirtRings } from "../skirt.mjs";
import { add, sub, mul, unit, len } from "../../../kit/skeleton.mjs";

export const KIYO_PROP = { H: 5.21, hip: 2.5, knee: 1.37, ankle: 0.21, shoulder: 3.86, neck: 4.06, head: 4.71, sw: 0.4, hw: 0.18, ua: 0.86, fa: 0.78, hand: 0.45, foot: 0.52, hunch: 0 };
export const MAN_PROP = { H: 6.66, hip: 3.46, knee: 1.84, ankle: 0.26, shoulder: 5.14, neck: 5.36, head: 6.1, sw: 0.47, hw: 0.2, ua: 1.16, fa: 1.03, hand: 0.54, foot: 0.7, hunch: 0 };
const BODY = {
  kiyo: [[-0.16, 0.575, 0.45], [0.02, 0.565, 0.445], [0.2, 0.53, 0.41], [0.4, 0.5, 0.375], [0.6, 0.485, 0.355, 0.01], [0.78, 0.485, 0.335, 0.01], [0.93, 0.475, 0.3], [1.03, 0.42, 0.25, -0.01], [1.11, 0.3, 0.195, -0.01], [1.17, 0.195, 0.16, -0.01], [1.21, 0.15, 0.145]],
  man: [[-0.1, 0.43, 0.33], [0.1, 0.42, 0.325], [0.3, 0.415, 0.32], [0.52, 0.45, 0.335, 0.01], [0.756, 0.515, 0.35, 0.01], [0.92, 0.53, 0.32], [1.05, 0.44, 0.26, -0.02], [1.14, 0.28, 0.2, -0.03], [1.2, 0.17, 0.155, -0.02]],
};
const P2 = (p) => `${f1(p[0])} ${f1(p[1])}`;
// a line on the cloth from few points, thin - thick - thin; X = marks of a body part, L = [[phi, ring], ..]
const mark = (X, L, w, c, op = 1) => { const d = L.filter(([a, b]) => X.seen(a, b) > 0.05).map(([a, b]) => X.pt(a, b)); return d.length > 1 ? stroke(d, w, c, op) : ""; };
const run = (f, i0, i1, n = 6) => Array.from({ length: n }, (_, j) => [typeof f === "function" ? f(j / (n - 1)) : f, lerp(i0, i1, j / (n - 1))]);
const solid = (X, L, w, c) => { const d = L.filter(([a, b]) => X.seen(a, b) > 0.04).map(([a, b]) => X.pt(a, b)); return d.length > 1 ? `<path d="M${d.map(P2).join("L")}" stroke="${c}" stroke-width="${f1(w)}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` : ""; };
const dot = (X, f, i, r, c, w, k) => { if (X.seen(f, i) < 0.15) return ""; const p = X.pt(f, i), s = Math.max(0.45, X.seen(f, i)); return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(r * k * s)}" ry="${f1(r * k)}" fill="${c}" stroke="${INK}" stroke-width="${f1(w)}"/>`; };
const headOf = (fn) => (st, a) => { const f = st.face ?? {}; return fn({ ...a, ...f, t: st.t ?? 0, owner: st.P.id, blink: f.blink ?? 0 }); };
const lean = (P, own = {}) => { const d = P.draw; return Object.assign(P, own, { draw(st, cam) { const r = d(st, cam); if (st.noLegs) return { ...r, lower: "" }; if (!P.soles) return r; const [legs, skirt] = (P.soles(st, cam) + r.lower).split("@@"); if (!st.hemClip) return { ...r, lower: legs + (skirt ?? "") }; const K = skirtRings(st, P.skirt), y = cam.px(K[K.length - 1].c)[1] - 0.14 * cam.k, x = cam.px(K[0].c)[0], id = AM.uid("hc"); return { ...r, lower: `<clipPath id="${id}"><rect x="${f1(x - 4 * cam.k)}" y="${f1(y)}" width="${f1(8 * cam.k)}" height="${f1(5 * cam.k)}"/></clipPath><g clip-path="url(#${id})">${legs}</g>${skirt ?? ""}` }; } }); };
// the generic sleeve of the base (for its own moves); the wrapper draws its own
const baseSleeve = (skin, c, to) => sleeveArt((A, q) => { if (to >= 1) return ""; const w = Math.max(2, 0.014 * q.k), L = [2, 1.85, 1 + to].flatMap((a) => { const r = A(a, 1.3), s = A(a, -1.3); return r && s ? [[r.p, s.p]] : []; }); if (L.length < 2) return ""; const poly = [...L.map((v) => v[0]), ...L.map((v) => v[1]).reverse()]; return `<path d="M${poly.map(P2).join("L")}Z" fill="${skin.f}" stroke="${INK}" stroke-width="${f1(w * 1.2)}"/>`; });

const w1 = (q) => q.w;
// the small round collar of the blouse: two petals in front, a low band round the neck behind. T = how far down it lies at an angle from the front
const PET = [[3, 0.17], [6, 0.075], [12, 0.0], [21, -0.045], [31, -0.035], [40, 0.02], [48, 0.1], [58, 0.155], [90, 0.175], [180, 0.16]];
function petals(q, c, prop, w) {
  const { S, cam, k, iOf } = q, abs = (f) => Math.abs(((f + 540) % 360) - 180), lo = (f) => { const a = abs(f); let i = 0; while (i < PET.length - 2 && a > PET[i + 1][0]) i++; const u = Math.min(1, Math.max(0, (a - PET[i][0]) / (PET[i + 1][0] - PET[i][0]))); const g = (j) => PET[Math.min(PET.length - 1, Math.max(0, j))][1], p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); return 0.5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u ** 3); };
  const P = (f, h, e) => { const i = iOf(prop.shoulder + h), p = S.p3(f, i), v = sub(p, S.at(i).c), l = len(v) || 1; const q2 = cam.px(add(p, mul(v, e / l))).slice(0, 2); if (h > 0.25) q2[1] -= 0.03 * k; return q2; }, mid = S.at(iOf(prop.shoulder + 0.1)).mid, part = (a, b) => { const n = Math.max(3, Math.round((b - a) / (k > 350 ? 2 : 3.2))), F = Array.from({ length: n + 1 }, (_, j) => lerp(a, b, j / n)), d = "M" + [...F.map((f) => P(f, lo(f), 0.03)), ...F.reverse().map((f) => P(f, 0.255, 0.018))].map(P2).join("L") + "Z", st = F.reverse().filter((f) => abs(f) > 5 && abs(f) < 60).map((f) => P(f, lo(f) + 0.028, 0.03)); return blob([d], c, cam, st.length > 3 && k > 150 ? `<path d="M${st.map(P2).join("L")}" fill="none" stroke="${mixc(c.d, INK, 0.2)}" stroke-width="${f1(w * 0.35)}"/>` : "", { sh: 0.022, w: w * 0.8 }); };
  const A = mid - 90, B = mid + 90, z = []; for (const s of [-360, 0, 360]) { const a = Math.max(A, 3 + s), b = Math.min(B, 357 + s); if (b > a + 6) z.push(part(a, b)); } return z.join("");
}
export function makeKiyo(o = {}) {
  const M = AM.M, pc = 0.75 * (o.porcelain ?? 0), SK = kiyoSkin(pc), prop = { ...KIYO_PROP }, ca = colour(mixc(M.cardi, M.cardiS, 0.2), mixc(M.cardiS, INK, 0.12), mixc(M.cardiL, M.cardi, 0.25)), bl = colour(M.blouse, M.blouseS), ap = colour(M.apron, M.apronS, M.apronL), sk = colour(M.skirt, M.skirtS, M.skirtL), so = colour(M.sock, M.sockS), wo = colour(M.sandal, M.sandalS), dk = mixc(M.cardiS, INK, 0.35), adk = mixc(M.apronS, INK, 0.28);
  const S1 = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); }, e = (v) => 26 + 4 * S1((v - 0.05) / 0.4) + 12 * S1((v - 0.7) / 0.3);
  const P = person({
    id: o.id ?? "kiyo", kind: "child", prop, handLen: prop.hand, headSize: 1, skin: SK, colours: {}, hangOut: 0.24, neckR: 0.122, rings: ringsFor(prop, BODY.kiyo, { n: 17 }), waist: prop.hip + 0.4, skirtLen: 1.98,
    faces: feelings(B0, KIYO_EXPR, "calm", {}, 1),
    top: { c: ca, marks: (q) => { const { S, n, k, w, iOf } = q, at = (v) => v * n, iw = iOf(prop.hip + 0.36), ih = iOf(prop.hip + 0.5), lt = q.cam.lt ?? 1, mid = S.at(n * 0.5).mid ?? 0, ws = mixc(M.cardi, M.cardiS, 0.35);
      // ONE hard shadow side, its edge steps along the folds
      const sd = (v) => mid - lt * (34 - 9 * Math.sin(v * 7) + 7 * Math.sin(v * 17 + 1)), sh = S.patch((v) => (lt > 0 ? mid - 96 : sd(v)), (v) => (lt > 0 ? sd(v) : mid + 96), 0, n * 0.93, 12);
      let s = sh ? `<path d="${sh}" fill="${M.cardiS}" opacity=".62"/>` : "";
      s += jacket(q, { e, inner: { f: M.blouse, d: M.blouseS }, edge: { c: mixc(M.cardi, M.cardiS, 0.32), w: 8 }, marks: () => {
        const low = S.patch((v) => -e(lerp(0, iw / n, v)), (v) => e(lerp(0, iw / n, v)), 0, iw, 5), band = S.patch((v) => -e(lerp(iw / n, ih / n, v)), (v) => e(lerp(iw / n, ih / n, v)), iw, ih, 3);
        return mark(S, run(0.5, ih, n * 0.97), w * 0.7, mixc(M.blouseS, INK, 0.3)) + [0.62, 0.78, 0.92].map((v) => dot(S, 2.5, at(v), 0.02, M.apronL, w * 0.4, k)).join("") + mark(S, run((u) => -14 + 4 * u, ih + 0.3, at(0.72)), w * 0.9, M.blouseS) + mark(S, run((u) => 17 - 5 * u, ih + 0.3, at(0.66)), w * 0.9, M.blouseS) + mark(S, run((u) => -20 + 9 * u, ih + 0.2, at(0.5)), w * 0.8, M.blouseS)
          + (low ? `<path d="${low}" fill="${M.apron}"/>` + [-16, -9, -2, 6, 13].map((f, i) => mark(S, run(f, iw, iw * (i % 2 ? 0.1 : 0.35)), w * 0.7, adk, 0.8)).join("") : "") + (band ? `<path d="${band}" fill="${M.apronL}"/>` + solid(S, run((v) => lerp(-32, 32, v), iw, iw, 9), w * 0.5, adk) + solid(S, run((v) => lerp(-32, 32, v), ih, ih, 9), w * 0.6, INK) : ""); } });
      // the button band: ribbed all the way up, buttons on her left edge, holes on the right one
      let rib = ""; for (const g of [-1, 1]) for (let j = 0; j < 26; j++) { const v = 0.09 + 0.9 * j / 26, a = [g * (e(v) + 1.5), at(v)], b = [g * (e(v) + 6.5), at(v) - 0.05]; if (S.seen(...a) > 0.12 && S.seen(...b) > 0.05) rib += `M${P2(S.pt(...a))}L${P2(S.pt(...b))}`; }
      s += `<path d="${rib}" stroke="${dk}" stroke-width="${f1(w * 0.32)}" fill="none" opacity=".75"/>`;
      s += [0.13, 0.3, 0.47, 0.63, 0.79].map((v) => dot(S, e(v) + 4, at(v), 0.03, M.patch, w * 0.45, k) + (k > 200 && S.seen(e(v) + 4, at(v)) > 0.15 ? (([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(0.009 * k)}" fill="${INK}"/>`)(S.pt(e(v) + 4, at(v))) : "") + solid(S, [[-e(v) - 2.4, at(v)], [-e(v) - 5.6, at(v)]], w * 0.55, INK)).join("");
      // two sagging pockets with a knitted top
      for (const g of [-1, 1]) { const X = (u, v) => [g * (lerp(35, 70, u) + (v < 0.2 ? (u < 0.5 ? 3 : -3) * (1 - v / 0.2) : 0)), n * (lerp(0.12, 0.33, v) - 0.012 * Math.sin(Math.PI * u))], ring = [[0.08, 1], [0, 0.75], [0, 0.4], [0, 0.1], [0.1, 0], [0.5, 0], [0.9, 0], [1, 0.1], [1, 0.4], [1, 0.75], [0.96, 1], [0.5, 1]].map(([u, v]) => X(u, v)); if (ring.some(([a, b]) => S.seen(a, b) < 0.03)) continue; const d = "M" + ring.map(([a, b]) => P2(S.pt(a, b))).join("L") + "Z";
        s += `<path d="${d}" fill="${ws}" stroke="${mixc(dk, INK, 0.45)}" stroke-width="${f1(w * 0.55)}" stroke-linejoin="round"/>` + solid(S, run((u) => g * lerp(36, 69, u), n * 0.292, n * 0.292, 5), w * 0.4, dk) + [0.15, 0.32, 0.5, 0.68, 0.85].map((u) => solid(S, [X(u, 0.98), X(u, 0.83)], w * 0.32, dk)).join("") + mark(S, [X(0.3, 0.7), X(0.35, 0.45), X(0.28, 0.2)], w * 0.8, dk, 0.8) + mark(S, [X(0.72, 0.66), X(0.66, 0.5), X(0.7, 0.34)], w * 1.1, M.cardiL, 0.7); }
      // folds: from the armpits, over the belly, above the hem
      for (const g of [-1, 1]) for (const [a, i, b, j, z, c] of [[60, 0.62, 38, 0.5, 1.5, dk], [68, 0.55, 48, 0.42, 1.3, dk], [54, 0.72, 40, 0.84, 1.1, dk], [44, 0.36, 38, 0.52, 1.2, dk], [76, 0.36, 70, 0.52, 1, dk], [80, 0.1, 74, 0.26, 1.1, dk], [42, 0.09, 46, 0.2, 0.9, dk], [46, 0.38, 40, 0.56, 1.5, M.cardiL], [60, 0.7, 48, 0.82, 1.8, M.cardiL]]) s += mark(S, run((u) => g * lerp(a, b, u) + 5 * Math.sin(u * 3) * g, at(i), at(j), 5), w * z, c, 0.85);
      // worn wool: little light flecks in groups, two bare places, by hand
      for (const [f, i, m] of [[-50, 0.8, 5], [-40, 0.68, 3], [46, 0.78, 6], [56, 0.66, 4], [-62, 0.5, 3], [52, 0.42, 3], [140, 0.5, 5], [-150, 0.62, 5], [170, 0.4, 4], [120, 0.7, 4]]) for (let j = 0; j < m; j++) { const a = f + 9 * Math.sin(j * 2.4 + i * 9), b = i + 0.035 * Math.cos(j * 1.9 + f); s += mark(S, [[a, at(b)], [a + 2, at(b + 0.028)]], w * (0.5 + 0.25 * (j % 3)), M.cardiL, 0.75); }
      s += mark(S, run(180, at(0.1), at(0.9)), w * 0.6, dk, 0.5) + mark(S, run((u) => 150 + 8 * u, at(0.1), at(0.5)), w * 0.9, dk, 0.8) + mark(S, run((u) => -150 - 6 * u, at(0.08), at(0.42)), w * 0.9, dk, 0.8);
      // the ribbed hem
      let rb = ""; const i1 = n * 0.075; for (let j = 0; j < 52; j++) { const f = -180 + 360 * j / 52; if (Math.abs(f) < e(0) + 8 || S.seen(f, 0.4) < 0.1) continue; rb += `M${P2(S.pt(f, 0))}L${P2(S.pt(f, i1))}`; }
      return s + solid(S, run((v) => lerp(e(0) + 8, 359 - e(0) - 8, v), i1, i1, 40), w * 0.55, dk) + `<path d="${rb}" stroke="${dk}" stroke-width="${f1(w * 0.42)}" fill="none"/>`; } },
    skirt: { back: () => "@@", rings: skirtOf([[0, 0.42, 0.34], [0.18, 0.5, 0.42], [0.42, 0.56, 0.485], [0.7, 0.6, 0.53], [1, 0.64, 0.57]], 15), c: sk,
      marks: (q) => { const { Q, m, w } = q, d2 = mixc(M.skirtS, INK, 0.3); let s = `<path d="${Q.strip(60, 122, 0, m, 6)}${Q.strip(-122, -60, 0, m, 6)}" fill="${M.skirtS}" opacity=".5"/>`; for (let j = 0; j < 14; j++) { const f = -180 + 360 * (j + 0.5) / 14, L = run((u) => f + 3 * u, m * 0.3, m, 6).filter(([a, i]) => !Q.folded(a, i)); s += mark(Q, L, w * 0.9, d2, 0.9); if (j % 2) s += mark(Q, run(f + 7, m * 0.6, m * 0.94, 4).filter(([a, i]) => !Q.folded(a, i)), w * 0.9, M.skirtL, 0.8); } return s; },
      over: (q) => { const { Q, m, w, k } = q; const W = (v) => 47 + 7 * v, lt = q.cam.lt ?? 1, d = Q.strip((v) => -W(v), (v) => W(v), 0, m * 0.94, 9); if (!d) return ""; const id = AM.uid("ap"), ok = ([a, i]) => !Q.folded(a, i), rust = mixc(M.patch, M.apron, 0.25);
        let s = `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(w * 1.7)}" stroke-linejoin="round"/><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.apron}"/><g clip-path="url(#${id})">`;
        // ONE shadow side, long shadow folds
        const ed = (v) => 20 + 6 * v + 5 * Math.sin(v * 5), S0 = Q.strip((v) => (lt > 0 ? -W(v) - 3 : ed(v)), (v) => (lt > 0 ? -ed(v) : W(v) + 3), 0, m * 0.94, 8); s += `<path d="${S0}" fill="${M.apronS}" opacity=".6"/>`;
        for (const [f, i0, i1, a, b] of [[-31, 0, 0.9, 1.5, 4], [-13, 0, 0.66, 1.2, 3], [2, 0.05, 0.94, 1, 4.5], [17, 0, 0.5, 1.5, 3], [33, 0.6, 0.94, 1, 4]]) { const L = Q.strip((v) => f + 4 * v * Math.sign(f + 0.1), (v) => f + 4 * v * Math.sign(f + 0.1) + lerp(a, b, v), m * i0, m * i1, 6); if (L) s += `<path d="${L}" fill="${M.apronS}" opacity=".75"/>`; }
        // washed-out stains: rust and dirty water, soft shapes with a darker foot
        for (const [f, i, rx, ry, op, c] of [[-27, 0.84, 0.15, 0.07, 0.3, rust], [-20, 0.72, 0.05, 0.1, 0.22, rust], [32, 0.76, 0.1, 0.12, 0.26, rust], [7, 0.88, 0.13, 0.05, 0.24, M.apronS], [-6, 0.34, 0.06, 0.11, 0.16, rust], [38, 0.52, 0.07, 0.05, 0.28, rust], [-38, 0.42, 0.08, 0.05, 0.26, rust], [16, 0.62, 0.035, 0.09, 0.2, rust]]) if (Q.seen(f, m * i) > 0.2) { const p = Q.pt(f, m * i), z = Math.max(0.5, Q.seen(f, m * i)); s += `<path d="${blobD(p, rx * k * z, ry * k, f)}" fill="${c}" opacity="${op}"/><path d="${blobD([p[0] + 0.01 * k, p[1] + ry * 0.35 * k], rx * 0.6 * k * z, ry * 0.5 * k, f + 2)}" fill="${c}" opacity="${f1(op * 0.8 * 10) / 10}"/>`; }
        for (const [f, i, g, j, z] of [[-42, 0.02, -46, 0.62, 1], [-34, 0.02, -38, 0.3, 0.8], [-24, 0.02, -29, 0.86, 1.1], [-10, 0.02, -12, 0.42, 0.9], [2, 0.02, 1, 0.66, 1], [13, 0.02, 15, 0.26, 0.8], [25, 0.02, 30, 0.3, 0.9], [38, 0.02, 42, 0.24, 0.8], [30, 0.62, 34, 0.93, 1], [-38, 0.6, -42, 0.93, 0.9], [18, 0.5, 20, 0.9, 0.9]]) s += mark(Q, run((u) => lerp(f, g, u), m * i, m * j, 6).filter(ok), w * z, adk, 0.85);
        for (const [f, i, g, j] of [[-17, 0.08, -20, 0.6], [8, 0.1, 8, 0.52], [22, 0.6, 25, 0.88], [-6, 0.6, -7, 0.88]]) s += mark(Q, run((u) => lerp(f, g, u), m * i, m * j, 5).filter(ok), w * 1.7, M.apronL, 0.9);
        // two sewn-on pockets, round below, one mouth sagging
        for (const g of [-1, 1]) { const X = (u, v) => [g * (lerp(15, 45, u) + 1.5 * v + (v > 0.8 ? (u < 0.5 ? 3 : -3) * (v - 0.8) / 0.2 : 0)), m * (lerp(0.27, 0.53, v) + (v < 0.1 ? 0.012 * Math.sin(Math.PI * u) * (g > 0 ? 1.6 : 0.6) : 0))], ring = [[0, 0], [0.25, 0], [0.5, 0], [0.75, 0], [1, 0], [1, 0.4], [1, 0.8], [0.93, 1], [0.5, 1.01], [0.07, 1], [0, 0.8], [0, 0.4]].map(([u, v]) => X(u, v)); if (ring.some((p) => Q.seen(...p) < 0.04 || Q.folded(...p))) continue; const pk = "M" + ring.map((p) => P2(Q.pt(...p))).join("L") + "Z";
          s += `<path d="${pk}" fill="${mixc(M.apron, g * lt > 0 ? M.apronL : M.apronS, g * lt > 0 ? 0.35 : 0.5)}" stroke="${mixc(adk, INK, 0.55)}" stroke-width="${f1(w * 0.6)}" stroke-linejoin="round"/>` + solid(Q, run((u) => g * lerp(17, 44, u), m * 0.305, m * 0.305, 6), w * 0.4, adk) + mark(Q, [X(0.35, 0.25), X(0.3, 0.55), X(0.4, 0.85)], w * 0.8, adk, 0.8) + (Q.seen(...X(0.7, 0.7)) > 0.2 ? `<path d="${blobD(Q.pt(...X(0.68, 0.72)), 0.055 * k, 0.04 * k, g)}" fill="${rust}" opacity=".3"/>` : ""); }
        return s + solid(Q, run((v) => lerp(-54, 54, v), m * 0.905, m * 0.905, 14).filter(ok), w * 0.45, adk) + "</g>"; } },
    collar: (q) => { P.collarSvg = petals(q, bl, prop, w1(q), dk); return {}; },
    arm: { widths: [0.17, 0.165, 0.14, 0.12], cloth: () => ca, cuff: 0, ...baseSleeve(SK, ca, 0.5) },
    leg: { top: { h: prop.hip + 0.1, w: 0.32, d: 0.22 }, r: [0.16, 0.135, 0.122], hem: 0.95 }, legC: so, bareLegs: true, sock: true,
    foot: { w: 0.135, h: 0.17, ankle: 0.125, shaft: 0.132, up: 0.34, col: () => so, marks: ({ at, cam, k }) => [0.95, 0.62, 0.3].map((u, i) => { const a = cam.px(at(u, -0.9)), m = cam.px(at(u - 0.07, 0.1)), b = cam.px(at(u + 0.02, 0.9)); return stroke([a, m, b].map((p) => p.slice(0, 2)), 0.018 * k, mixc(M.sockS, INK, 0.25), 0.8 - 0.15 * i); }).join("") },
    legOver: ({ st, cam, a }) => strapArt(st, a, cam, M),
    head: headOf(kiyoHead),
  });
  return lean(P, { soles: (st, cam) => ["L", "R"].sort((a, b) => cam.z(solved(st).J["ball" + a]) - cam.z(solved(st).J["ball" + b])).map((a) => soleArt(st, a, cam, wo)).join(""),
    sleeve: { c: ca, w: [0.17, 0.172, 0.176, 0.168], to: 0.42, rib: { len: 0.1, w: 0.13, c: { f: mixc(M.cardi, M.cardiS, 0.4), d: M.cardiS } }, patch: M.patch, bare: [0.1, 0.073], dk, l: M.cardiL }, tips: true });
}
const blobD = (p, rx, ry, s) => "M" + Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2, r = 1 + 0.25 * Math.sin(i * 2.3 + s); return `${f1(p[0] + Math.cos(a) * rx * r)} ${f1(p[1] + Math.sin(a) * ry * r)}`; }).join("L") + "Z";
// the wooden sole under a foot: a thick board, its top edge light
function footAxes(st, S) { const J = solved(st).J, he = J["heel" + S], ba = J["ball" + S], to = J["toe" + S], f = unit(sub(ba, he)), x0 = unit(sub(J.hipL, J.hipR)), up0 = unit([f[1] * x0[2] - f[2] * x0[1], f[2] * x0[0] - f[0] * x0[2], f[0] * x0[1] - f[1] * x0[0]]), up = up0[1] < 0 && Math.abs(f[1]) < 0.7 ? mul(up0, -1) : up0, x = unit([up[1] * f[2] - up[2] * f[1], up[2] * f[0] - up[0] * f[2], up[0] * f[1] - up[1] * f[0]]); return { he, ba, to, f, up, x, F: st.P.foot }; }
function soleArt(st, S, cam, c) {
  const { he, to, f, up, x, F } = footAxes(st, S), W = F.w * 1.12, T = 0.095, ring = (p, r, h) => ellipsoid(add(p, mul(up, h)), mul(x, r), mul(f, r), mul(up, 0.004), cam, 18), a = add(he, mul(f, F.w * 0.75)), b = add(to, mul(f, -F.w * 0.75)), lay = (h) => [ring(a, W * 0.92, h), ring(b, W, h)], lo = lay(-T), hi = lay(0.0);
  const body = chainHulls(lo).concat(chainHulls(hi), chainHulls([lo[0], hi[0]]), chainHulls([lo[1], hi[1]])); return blob(body, { f: mixc(c.f, c.d, 0.45), d: c.d }, cam, `<path d="${chainHulls(hi).join("")}" fill="${c.f}"/>`, { sh: 0.02 });
}
function strapArt(st, S, cam, M) {
  const { he, ba, f, up, x, F } = footAxes(st, S); if (cam.z(up) + 0.12 * up[1] < -0.12) return ""; const mid = add(mul(ba, 0.86), mul(he, 0.14)), h = F.h, k = cam.k, band = (z) => Array.from({ length: 9 }, (_, i) => { const a = -100 + 200 * i / 8, r = a * Math.PI / 180; return { p: add(add(mid, mul(f, z)), add(mul(x, Math.sin(r) * F.w * 1.1), mul(up, Math.max(0, Math.cos(r)) * h * 0.82 + 0.02))), n: add(mul(x, Math.sin(r)), mul(up, Math.cos(r))) }; });
  const A = band(-0.055), B = band(0.075), on = A.map((q) => cam.z(q.n) + cam.tilt * q.n[1] * 4 > -0.25), idx = on.map((v, i) => (v ? i : -1)).filter((i) => i >= 0); if (idx.length < 3) return ""; const pa = idx.map((i) => cam.px(A[i].p)), pb = idx.map((i) => cam.px(B[i].p)), d = "M" + [...pa, ...pb.reverse()].map(P2).join("L") + "Z";
  return `<path d="${d}" fill="${M.strap}" stroke="${INK}" stroke-width="${f1(Math.max(2.4, 0.018 * k))}" stroke-linejoin="round"/>`;
}

export function makeMan(o = {}) {
  const M = AM.M, SK = kiyoSkin(0.12), prop = { ...MAN_PROP }, sh = colour(M.shirt, M.shirtS), ve = colour(M.vest, M.vestS), tr = colour(M.trous, M.trousS), vl = mixc(M.vest, M.capL, 0.4), dk = mixc(M.vestS, INK, 0.5), sdk = mixc(M.shirtS, INK, 0.35), e = (v) => (v < 0.42 ? 0.6 : 0.6 + 25 * ((v - 0.42) / 0.58) ** 0.85);
  const P = person({
    id: o.id ?? "man", kind: "man", prop, handLen: prop.hand, headSize: 1, skin: SK, colours: {}, hangOut: 0.16, neckR: 0.135, rings: ringsFor(prop, BODY.man, { n: 17 }), faces: feelings(B0, MAN_EXPR, "kind", {}, 1),
    top: { c: ve, marks: (q) => { const { S, n, k, w } = q, at = (v) => v * n; let s = shade(S, n, M.vestS, 0.5) + jacket(q, { e, inner: { f: M.shirt, d: M.shirtS }, marks: () => mark(S, run(0, at(0.42), n), w * 0.6, sdk) + [0.6, 0.76, 0.9].map((v) => dot(S, 0, at(v), 0.018, M.shirt, w * 0.4, k)).join("") });
      s += [0.06, 0.18, 0.3, 0.41].map((v) => dot(S, 4, at(v), 0.024, vl, w * 0.45, k)).join("");
      for (const g of [-1, 1]) { s += solid(S, run((v) => g * (e(lerp(0.42, 1, v)) + 3), at(0.42), n, 8), w * 0.5, vl); for (const [a, i, b, j, z, c] of [[50, 0.3, 40, 0.5, 1, dk], [66, 0.24, 58, 0.42, 0.9, dk], [40, 0.32, 30, 0.44, 1.3, vl], [58, 0.6, 46, 0.78, 1.2, vl], [28, 0.02, 24, 0.2, 0.8, dk]]) s += mark(S, run((u) => g * lerp(a, b, u), at(i), at(j), 5), w * z, c, 0.9); const L = run((v) => g * lerp(32, 56, v), at(0.2), at(0.2), 5); s += solid(S, L, w * 0.9, INK) + solid(S, L.map(([a, b]) => [a, b - 0.022 * n]), w * 0.45, vl); }
      return s + mark(S, run(180, 0, n * 0.9), w * 0.6, dk) + mark(S, run(150, n * 0.3, n * 0.6), w * 0.8, dk) + mark(S, run(-150, n * 0.3, n * 0.6), w * 0.8, dk); } },
    collar: (q) => standCollar(q, sh, { h: 0.075, gap: 12 }),
    arm: { widths: [0.2, 0.19, 0.165, 0.12], cloth: () => sh, cuff: 0.12 },
    leg: trousers(prop, { up: 0.1, w: 0.42, d: 0.32, r: [0.25, 0.19, 0.165], hem: 0.93 }), legC: tr, legMarks: ({ G, w }) => [[8, 2.4, 8, 4.4], [-30, 2.0, -20, 3.0], [34, 2.6, 26, 3.6]].map(([a, i, b, j]) => mark(G, run((u) => lerp(a, b, u), i * G.n / 6, Math.min(G.n, j * G.n / 6), 5), w * 0.8, mixc(M.trousS, INK, 0.4), 0.9)).join(""),
    foot: { w: 0.15, h: 0.21, ankle: 0.12, shaft: 0.12, up: 0.2, sole: INK, col: () => ({ f: mixc(M.trousS, INK, 0.25), d: INK }) },
    head: headOf(manHead),
  });
  return lean(P, { sleeve: { c: sh, w: [0.2, 0.19, 0.175, 0.158], to: 0.9, rib: { len: 0.13, w: 0.112, c: sh, plain: true }, patch: null, bare: [0.11, 0.08], dk: sdk, l: mixc(M.shirt, "#ffffff", 0.5) }, tips: false });
}
export const MAKE = { kiyo: makeKiyo, man: makeMan };
void len; void brush;

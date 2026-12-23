// Movement base: GRANDPA (about seventy, The ladle / Funayurei): bald, twisted white head cloth, short white beard, dark-green jacket with waves, straw cape on the shoulders, brown sash, dark short trousers, bare feet and arms.
//   const gran = makeGran({ id });      st.wet 0..1, st.wind [dx, dy], st.t      colours follow FY.mood() of the frame
import * as FY from "../../../legend-fy-look.mjs";
import { granHead, GRAN_EXPR, GRAN_B0 } from "../../cast/fy-gran.mjs";
import { person, SHAPE, ringsFor, skirtOf, throat, mixc, INK, f1, taperLine, blob, add, sub, mul } from "../wardrobe.mjs";
import { shade, shadeLow, vline, wrap, feelings, trousers } from "../garments.mjs";
import { live, skinLive, headIn, dress, crease, wristArt } from "./fy-nami.mjs";
const { M, hash } = FY, P2 = (p) => `${f1(p[0])} ${f1(p[1])}`;
// waves: rows of half circles, each row lies over the one above it
function waves(q, X, rows, cols, r, keep) {
  let s = ""; for (const i of rows.map((v, j) => [v, j])) { const [y, j] = i; let a = "", b = ""; for (let c = 0; c < cols; c++) { const f = -180 + 360 * (c + (j % 2) / 2) / cols; if (!keep(f, j) || X.seen(f, y) < 0.14 || X.folded(f, y, 1)) continue; const p = X.pt(f, y), sx = Math.max(0.3, X.seen(f, y)), R = r * q.k; a += `M${f1(p[0] - R * sx)} ${f1(p[1])}a${f1(R * sx)} ${f1(R)} 0 0 1 ${f1(2 * R * sx)} 0Z`; for (const z of [0.66, 0.34]) b += `M${f1(p[0] - R * sx * z)} ${f1(p[1])}a${f1(R * sx * z)} ${f1(R * z)} 0 0 1 ${f1(2 * R * sx * z)} 0`; } if (a) s += `<path d="${a}" fill="${M.green}"/><path d="${a.replaceAll("Z", "")}${b}" fill="none" stroke="${mixc(M.wave, M.green, 0.22)}" stroke-width="${f1(Math.max(1, 0.015 * q.k))}"/>`; }
  return s;
}
// the straw cape: long uneven stalks from the neck over the shoulders. rows: the long lower one, the short upper one
function strawCape(q, c) {
  const { S, n, cam, k, w, st } = q, mid = S.at(n * 0.7).mid, t = st.t ?? 0, wet = st.wet ?? 0, wd = (st.wind?.[0] ?? 0) + (st.swing?.skirt ? cam.dir(st.swing.skirt.o)[0] * 0.5 : 0);
  const P = (f, i, e) => { const p = S.p3(f, i), v = sub(p, S.at(i).c), l = Math.hypot(...v) || 1; return cam.px(add(p, mul(v, e / l))).slice(0, 2); };
  const layer = (lowF, out, top, seed, col) => {
    const L = [], gap = 21, sts = 5; for (let f = -180; f < 180; f += sts) { const g = f - mid, d = ((g + 540) % 360) - 180, ab = Math.abs(f); if (Math.abs(d) > 95 || ab < gap) continue; L.push([d, f]); } L.sort((a, b) => a[0] - b[0]);
    const runs = [[]]; for (const e of L) { const r = runs[runs.length - 1]; if (r.length && e[0] - r[r.length - 1][0] > sts * 1.5) runs.push([e]); else r.push(e); }
    return runs.filter((r) => r.length > 1).map((r) => {
      const up = r.map(([, f]) => P(f, n - top, 0.05)), lo = [], ms = []; r.forEach(([, f], j) => { const h = hash(seed * 77 + Math.round(f + 180)), ab = Math.abs(f), y = lowF(ab) , i0 = q.iOf(y), a = P(f - sts * 0.45, i0, out * 0.92), b = P(f, i0, out), len = (0.12 + 0.17 * h) * k * (1 - 0.1 * wet), sw = (wd * 0.35 + 0.008 * Math.sin(t * 1.8 + f * 0.05)) * k; lo.push([a[0], a[1] - 0.02 * k], [b[0] + sw, b[1] + len]); ms.push([P(f, n - top - (n - top - i0) * (0.12 + 0.3 * h), out * 0.7), P(f, i0 + (n - i0) * 0.1, out), [b[0] + sw * 0.8, b[1] + len * 0.7]]); if (j === r.length - 1) lo.push(P(f + sts * 0.45, i0, out * 0.92)); });
      const d = `M${[...up, ...lo.reverse()].map(P2).join("L")}Z`, ln = (o, w2) => ms.filter((_, j) => j % 2 === o).map(([a, m, b]) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1, nx = -y / l * w2, ny = x / l * w2; return `M${P2(a)}Q${f1(m[0] + nx)} ${f1(m[1] + ny)} ${P2(b)}Q${f1(m[0] - nx)} ${f1(m[1] - ny)} ${P2(a)}Z`; }).join("");
      return blob([d], col, cam, `<path d="${ln(0, w * 0.8)}" fill="${mixc(col.d, INK, 0.25)}"/><path d="${ln(1, w * 0.9)}" fill="${col.l}"/>`, { sh: 0.05, w: w * 0.9 });
    }).join("");
  };
  const sh = q.P.prop.shoulder, dk = { f: mixc(c.f, c.d, 0.45), d: mixc(c.d, INK, 0.2), l: c.f };
  return layer((a) => sh - 0.42 - 0.62 * Math.max(0, (a - 70) / 110) ** 0.8, 0.15, 0.4, 3, dk) + layer((a) => sh - 0.16 - 0.3 * Math.max(0, (a - 70) / 110), 0.13, 0.25, 8, c);
}
export function makeGran(o = {}) {
  const gr = live("green", "greenD", "greenL"), tr = live("gtrouser", "gtrouserD"), sw = live("straw", "strawD", "strawL", 0.36), SK = skinLive("gskin", "gskinS", "gskinL"), sash = { get f() { return mixc(M.patchB, INK, 0.35); }, get d() { return mixc(M.patchB, INK, 0.62); }, get l() { return M.patchB; }, wetTo() {} };
  const prop = { H: 4.5, hip: 1.88, knee: 1.01, ankle: 0.18, shoulder: 3.08, neck: 3.22, head: 3.88, sw: 0.57, hw: 0.27, ua: 0.77, fa: 0.7, hand: 0.55, foot: 0.56, hunch: 4 };
  const straws = (q) => { const { C, H, k, S } = q, n = C.length - 1; let a = "", b = ""; for (let j = 0; j < 9; j++) { const v = -0.9 + 1.8 * j / 8, at = (u) => { const x = u * n, i = Math.min(n - 1, Math.floor(x)), e = x - i, p = C[i], r = C[i + 1], g = Math.atan2(r[1] - p[1], r[0] - p[0]), h = H(u) * v; return [p[0] + (r[0] - p[0]) * e - Math.sin(g) * h, p[1] + (r[1] - p[1]) * e + Math.cos(g) * h]; }, z = hash(j * 5 + (S === "L" ? 3 : 1)), p = at(0.25 + 0.3 * z), m = at(0.7), r = at(1), l = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1, x = -(r[1] - p[1]) / l * 0.016 * k, y = (r[0] - p[0]) / l * 0.016 * k, d = `M${P2(p)}Q${f1(m[0] + x)} ${f1(m[1] + y)} ${P2(r)}Q${f1(m[0] - x)} ${f1(m[1] - y)} ${P2(p)}Z`; if (j % 2) a += d; else b += d; } return `<path d="${a}" fill="${mixc(sw.d, INK, 0.2)}"/><path d="${b}" fill="${sw.l}"/>`; };
  // ragged ends of the straw over the upper arm: long and short stalks, the inner line stays free of ink
  const ragged = ({ k, S, st, P: T }) => { const w = 0.02 * k, n = 9, L = [T(-0.55, -0.62), T(-1.0, -0.42)], D = []; for (let j = 0; j < n; j++) { const v = -1 + 2 * (j + 0.5) / n, h = hash(j * 9 + (S === "L" ? 40 : 7)), e = 1 - 0.35 * v * v, z = (0.02 + 0.2 * h) * e + 0.01 * Math.sin((st.t ?? 0) * 1.9 + j); L.push(T((v - 0.04) * 1.12, z - 0.17), T(v * 1.2, z)); D.push([T(v * 0.75, -0.4), T(v * 1.05, z - 0.17), T(v * 1.17, z - 0.04)]); } L.push(T(1.0, -0.42), T(0.55, -0.62)); const d = `M${L.map(P2).join("L")}Z`; return { d, svg: `<path d="${d}" fill="${mixc(sw.f, sw.d, 0.35)}" stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" paint-order="stroke"/>` + D.map((l, j) => taperLine(l, w * 0.8, { a: 0.3, b: 0.4, col: j % 2 ? sw.d : sw.l })).join("") }; };
  const P = person({
    id: o.id ?? "gran", kind: "man", prop, handLen: 0.55, headSize: 1, skin: SK, colours: { jacket: "#2f6b4c" }, hangOut: 0.2, neckR: 0.15, rings: ringsFor(prop, SHAPE.man, { w: 0.96 }), waist: prop.hip + 0.3, skirtLen: 0.72,
    faces: feelings(GRAN_B0, GRAN_EXPR, "calm", {}, 0.85),
    top: { c: gr, marks: (q) => { const { S, n } = q, dk = mixc(gr.d, INK, 0.3); return waves(q, S, [0.44, 0.34, 0.24, 0.14, 0.04].map((v) => v * n), 17, 0.125, (f, j) => (j > 0 || Math.abs(f) > 28) && Math.abs(f - 4) > 13 - j) + shade(S, n, gr.d, 0.4) + crease(q, S, [[-20, 0, -30, n * 0.3], [30, 0, 42, n * 0.34], [150, 0, 146, n * 0.3], [-150, 0, -144, n * 0.3]], dk) + wrap(q, { h0: prop.shoulder - 0.56, w: 27, band: 12, c: mixc(gr.f, gr.d, 0.35), skin: SK, to: -34 }); }, over: (q) => strawCape(q, sw) },
    belt: { c: sash, low: -0.07, high: 0.06, wide: 1.05, art: ({ S, w, k }) => { const v = S.seen(20, 0); if (v < 0.2) return ""; const p = S.pt(20, 0); return [[-0.05, 0.3], [0.08, 0.24]].map(([x, l]) => { const L = [p, [p[0] + x * 0.6 * k, p[1] + l * 0.5 * k], [p[0] + x * k, p[1] + l * k]]; return taperLine(L, 0.09 * k + w * 1.5, { a: 0, b: 0 }) + taperLine(L, 0.09 * k, { a: 0, b: 0, col: sash.f }); }).join("") + `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(0.08 * k)}" ry="${f1(0.075 * k)}" fill="${sash.f}" stroke="${INK}" stroke-width="${f1(w * 0.8)}"/>`; } },
    skirt: { rings: skirtOf([[0, 0.5, 0.375], [0.4, 0.55, 0.43], [1, 0.6, 0.48]], 11), c: gr, marks: (q) => { const { Q, m } = q; return waves(q, Q, [0.3, 0.44, 0.58, 0.72, 0.86, 1].map((v) => v * m), 17, 0.125, (f, j) => Math.abs(f + 26) > 9 && (j > 1 || Math.abs(((f + 540) % 360) - 180) > 60 || Math.abs(f) > 70)) + shadeLow(Q, m, gr.d, 0.35) + vline(Q, (v) => -26 - 2 * v, 0, m, INK, q.w * 0.85) + crease(q, Q, [[-8, 0, -12, m * 0.5], [40, 0, 46, m * 0.4], [170, 0, 172, m * 0.5]], mixc(gr.d, INK, 0.3)); } },
    collar: (q) => ({ front: throat(q, { w: 27, skin: SK }) + tie(q, sw) }),
    arm: { widths: [0.185, 0.155, 0.145, 0.108], cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, over: { to: 0.86, widths: [0.29, 0.3, 0.24, 0.04], cloth: (st) => { sw.wetTo(st.wet ?? 0); return sw; }, cuff: 0, inside: straws, hem: (q) => ragged({ ...q, P: (v, d = 0) => q.P(v / 0.04 * 0.31, d) }).svg + wristArt(q.st, q.S, q.k, SK.f, 0.098) } },
    leg: trousers(prop, { up: 0.16, w: 0.5, d: 0.36, r: [0.27, 0.23, 0.215], hem: 0.34 }), legC: tr,
    foot: { w: 0.155, h: 0.2, ankle: 0.115, shaft: 0.125, up: 0.86, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => granHead({ ...headIn(st, a), owner: o.id ?? "gran", expr: st.face?.expr ?? "calm", look: st.face?.look, talk: st.face?.talk, blink: st.face?.blink, tears: st.face?.tears0 ?? 0, wet: st.wet, wind: st.wind, rim: st.rim, light: st._cam?.lt, t: st.t ?? 0, seed: 5 }),
  });
  return dress(P, [gr, tr, sw]);
}
// the cord that ties the cape under the chin
function tie(q, c) { const { S, n, k, w } = q, i = n * 0.86, v = S.seen(0, i); if (v < 0.25) return ""; const L = S.line([[-24, i], [-10, i - 0.25], [0, i - 0.35], [10, i - 0.25], [24, i]]), p = S.pt(0, i - 0.35); return (L ? taperLine(L, 0.05 * k + w * 1.4, { a: 0, b: 0 }) + taperLine(L, 0.05 * k, { a: 0, b: 0, col: c.f }) : "") + [[-0.05, 0.2], [0.05, 0.24]].map(([x, l]) => { const T = [p, [p[0] + x * 0.5 * k, p[1] + l * 0.5 * k], [p[0] + x * k, p[1] + l * k]]; return taperLine(T, 0.045 * k + w * 1.4, { a: 0, b: 0 }) + taperLine(T, 0.045 * k, { a: 0, b: 0, col: c.f }); }).join("") + `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.045 * k)}" fill="${c.f}" stroke="${INK}" stroke-width="${f1(w * 0.8)}"/>`; }

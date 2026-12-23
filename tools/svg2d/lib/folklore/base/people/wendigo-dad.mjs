// Movement base: THE FATHER of The Wendigo (warm, healthy), on the shared skeleton. Head = his own film head (g 0); shirt, braces, trousers and boots are drawn from the joints.
//   const dad = makeDad({ id: "dad", colours: { shirt, bar, brace, trousers, boot ... }, patch: "L" | "R" | null });
import * as WL from "../../../legend-wen-look.mjs";
import { dadHead, DAD_EXPR, B0 } from "../../cast/wen-dad-head.mjs";
import { propOf, lerp, clamp, add, sub, mul, mv, unit } from "../../../kit/skeleton.mjs";
import { smoothRings, torsoRings, solved, skinOfRings, chainHulls, blob, footSvg, legRings, plaid, plaidArm } from "../figure.mjs";
import { taperLine, lineW, mixc, path, INK, f1 } from "../limbs.mjs";
import { ringPts, neck, headArt, waistband } from "./kate.mjs";

const COL = { shirt: "#c23c36", shirtD: "#7e2836", bar: "#42203a", brace: "#c98c50", braceD: "#86563c", trousers: "#4a3040", trousersD: "#2e1e34", boot: "#5a3626", bootD: "#38201c", sole: "#2a1a1c", patch: "#3f72b4", skin: "#cb8450", skinS: "#96543c", skinL: "#e6a468" };
export const DAD_PROP = { H: 6.55, hip: 3.3, knee: 1.75, ankle: 0.26, shoulder: 5.02, neck: 5.24, head: 6.04, sw: 0.56, hw: 0.24, ua: 1.12, fa: 1.0, hand: 0.56, foot: 0.72, hunch: 0 };
export function makeDad(o = {}) {
  const c = { ...COL, ...(o.colours ?? {}) }, shirt = { f: c.shirt, d: c.shirtD, l: c.shirt }, skin = { f: c.skin, s: c.skinS, l: c.skinL }, tr = { f: c.trousers, d: c.trousersD }, br = { f: c.brace, d: c.braceD }, patchOn = o.patch === undefined ? "L" : o.patch;
  const pl = (k) => plaidArm(c.bar, k);
  return {
    id: o.id ?? "dad", kind: "man", hangOut: 0.14, prop: propOf({ ...DAD_PROP }), handLen: 0.56, headSize: 1, colours: c,
    faces: { B0, E: DAD_EXPR, calm: "smile", fear: [{ name: "controlledFear", mo: 0.06, mw: 0.8 }, { name: "understands", mo: 0.3, mw: 0.86, mr: 0.3, open: 1.24, iris: 0.8, bi: 0.05, wet: 0 }], cry: [{ name: "grief", open: 0.6, low: 0.25, wet: 1 }, { name: "grief", open: 0.6, low: 0.4, mo: 0.42, mw: 1.02, ms: -0.9, wet: 1, kn: 0.004 }],
      scream: [{ name: "understands", mo: 0.82, mw: 1.02, mr: 0.7, ms: -1.4, open: 1.25, iris: 0.76, bi: 0.03, bo: -0.034, kn: 0.018, tilt: 0.012, crease: 1 }, { name: "understands", mo: 1.12, mw: 1.12, mr: 0.7, ms: -1.6, open: 1.32, iris: 0.72, bi: 0.03, bo: -0.04, kn: 0.022, tilt: 0.014, crease: 1 }], lie: [{ name: "forcedSmile", wet: 0, ms: 0.5, mw: 0.9 }, { name: "forcedSmile", wet: 0, ms: 1.2, mw: 1.12 }], relief: [{ name: "loving", ms: 0.2, mo: 0.2, mw: 0.7, mr: 0.6, bi: 0.03 }, { name: "loving", wet: 0.5 }] }, skin: () => skin,
    rings: smoothRings([{ h: 3.62, w: 0.52, d: 0.38 }, { h: 3.86, w: 0.54, d: 0.39 }, { h: 4.2, w: 0.6, d: 0.41, off: 0.02 }, { h: 4.6, w: 0.67, d: 0.43, off: 0.02 }, { h: 4.92, w: 0.7, d: 0.4 }, { h: 5.12, w: 0.6, d: 0.32, off: -0.02 }, { h: 5.26, w: 0.4, d: 0.26, off: -0.03 }, { h: 5.36, w: 0.27, d: 0.22, off: -0.02 }], 16),
    arm: { widths: [0.232, 0.212, 0.172, 0.15], cloth: () => shirt, cuff: 0.13, inside: (q) => pl(q.k)(q) + (patchOn === q.S ? patchArt(q, c) : ""), foreInside: (q) => pl(q.k)(q) },
    leg: { top: { h: 3.74, w: 0.56, d: 0.39 }, r: [0.31, 0.235, 0.2], hem: 0.96 },
    foot: { w: 0.185, h: 0.27, ankle: 0.17, shaft: 0.17, up: 0.3, sole: c.sole, col: () => ({ f: c.boot, d: c.bootD }) },
    head: (st, a) => { WL.mood(st.mood === "day" ? "day" : "candle"); return dadHead({ ...a, g: 0, expr: "smile", ...(st.face ?? {}), t: st.t ?? 0, seed: 1 }); },
    lowerSets: (st) => [legRings(st, "L"), legRings(st, "R")],
    draw(st, cam) {
      const s = solved(st), { J } = s, k = cam.k, w = lineW(k), T = torsoRings(st), S = skinOfRings(T, cam), n = S.n;
      const leg = (q) => { const R = legRings(st, q), G = skinOfRings(R, cam), cr = G.line(Array.from({ length: 6 }, (_, i) => [q === "L" ? 12 : -12, 2.2 + i * 0.5])); return { R, svg: footSvg(st, q, cam) + blob(chainHulls(R.map((r) => ringPts(r, cam))), tr, cam, cr ? taperLine(cr, w * 0.6, { col: mixc(c.trousersD, INK, 0.5) }) : "") }; };
      const zl = (q) => (cam.z(J["knee" + q]) + cam.z(J["ankle" + q]) + cam.z(J["hip" + q])) / 3, ord = ["L", "R"].sort((a, b) => zl(a) - zl(b)), LL = { L: leg("L"), R: leg("R") };
      const away = cam.z(mv(s.Ru, [0, 1, 0])) < -0.5;   // bent or crawling away from us: seat and back lie over belt and collar
      const lap = Math.min(cam.z(J.kneeL), cam.z(J.kneeR)) - cam.z(J.pelvis) > (st.on ? 0.15 : 0.45);
      // shirt: checks, button line, braces over it, collar
      const iOf = (h) => { let i = 0; const R = st.P.rings; while (i < n - 1 && R[i + 1].h < h) i++; return i + clamp((h - R[i].h) / (R[i + 1].h - R[i].h)); };
      const shade = `<path d="${S.patch((v) => 58 - 6 * v, 122, 0, n * 0.75, 6)}${S.patch(-122, (v) => -58 + 6 * v, 0, n * 0.75, 6)}" fill="${c.bar}" opacity=".22"/>`, but = S.line(Array.from({ length: 9 }, (_, i) => [0, lerp(0, iOf(5.02), i / 8)]));
      let btn = ""; for (const h of [3.95, 4.3, 4.65]) if (S.seen(5, iOf(h)) > 0.2) { const p = S.pt(6, iOf(h)); btn += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.032 * k)}" fill="${c.bar}" stroke="${INK}" stroke-width="${f1(w * 0.5)}"/>`; }
      const strap = (f0, f1_, i0, i1) => { const d = S.patch((v) => lerp(f0, f1_, v) - 6.5, (v) => lerp(f0, f1_, v) + 6.5, i0, i1, 10); return d ? `<path d="${d}" fill="${c.brace}" stroke="${INK}" stroke-width="${f1(w * 0.8)}" stroke-linejoin="round"/>` : ""; };
      const sh = iOf(5.17), mid = iOf(4.45), straps = strap(-29, -40, 0, sh) + strap(29, 40, 0, sh) + strap(180, 180, 0, mid) + strap(178, 141, mid, sh) + strap(182, 219, mid, sh) + strap(-178, -141, mid, sh);
      const body = blob(chainHulls(T.map((r) => ringPts(r, cam))), shirt, cam, plaid(S, c.bar, { nu: 11, nv: 9 }) + shade + (but ? taperLine(but, w * 0.6) : "") + btn + straps);
      const col = collar(st, cam, T, n, S, shirt, skin, c, w), nk = neck(st, cam, skin, 0.185, col.open ? 0.02 : undefined), h = headArt(st, cam);
      // belt line: the shirt goes into the trousers
      const wr = [{ c: add(T[0].c, mv(s.Rl, [0, -0.05, 0])), a: mul(T[0].a, 1.08), b: mul(T[0].b, 1.08) }, { c: add(T[0].c, mv(s.Rl, [0, 0.05, 0])), a: mul(T[0].a, 1.06), b: mul(T[0].b, 1.06) }], belt = waistband(wr[0], wr[1], tr, cam, w * 0.9);
      return { lower: LL[ord[0]].svg + LL[ord[1]].svg, lowerSets: [LL.L.R, LL.R.R], lowerOver: lap || away, torso: away ? nk + col.back + col.front + belt + body : col.back + (col.open ? body + nk : nk + body) + belt + col.front, headBack: h.back, headFront: h.front, at: h.at };
    },
  };
  function patchArt({ C, H, upper }) {
    const m = Math.min(C.length - 2, Math.round((C.length - 1) * (upper ? 0.6 : 0.56))), p = C[m], q = C[m + 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]), h = H(m / (C.length - 1)), P = [[-1.0, -0.55], [1.0, -0.62], [0.95, 0.5], [-1.05, 0.56]].map(([x, y]) => [p[0] + (Math.cos(a) * x - Math.sin(a) * y) * h, p[1] + (Math.sin(a) * x + Math.cos(a) * y) * h, 1]);
    return `<path d="${path(P)}" fill="${c.patch}" stroke="${INK}" stroke-width="${f1(h * 0.09)}" stroke-dasharray="${f1(h * 0.3)} ${f1(h * 0.16)}"/>`;
  }
}
// a shirt collar: a band round the neck, two points in front, the open throat between them
export function collar(st, cam, T, n, S, shirt, skin, c, w, z0 = 1) {
  const s = solved(st), P = (x, y, z) => cam.px(add(T[n].c, mv(s.Ru, [x * z0, y * z0, z * z0]))), fr = cam.rot(mv(s.Ru, [0, 0, 1])), front = fr[2] + 0.9 * cam.z(mv(s.Ru, [0, 1, 0])) * Math.abs(fr[1]) > -0.25, poly = (L, cor = 1) => path(L.map((p) => [p[0], p[1], cor]));
  const band = [{ c: add(T[n].c, mv(s.Ru, [0, -0.1, -0.02])), a: mv(s.Ru, [0.36 * z0, 0, 0]), b: mv(s.Ru, [0, 0, 0.29 * z0]) }, { c: add(T[n].c, mv(s.Ru, [0, 0.07, -0.05])), a: mv(s.Ru, [0.265 * z0, 0, 0]), b: mv(s.Ru, [0, 0, 0.23 * z0]) }], ring = blob(chainHulls(band.map((r) => ringPts(r, cam))), { f: mixc(shirt.f, shirt.d, 0.25), d: shirt.d }, cam, "", { sh: 0.03, w: w * 0.85 });
  if (!front) return { back: "", front: ring };
  const v = `<path d="${poly(Math.abs(fr[0]) > 0.82 ? [P(-0.24, 0.05, 0.05), P(0.24, 0.05, 0.05), P(0.17, -0.1, 0.27), P(0, -0.42, 0.42), P(-0.17, -0.1, 0.27)] : [P(-0.26, 0.04, -0.03), P(-0.2, 0.1, 0.17), P(0, 0.1, 0.25), P(0.2, 0.1, 0.17), P(0.26, 0.04, -0.03), P(0.17, -0.1, 0.27), P(0, -0.42, 0.42), P(-0.17, -0.1, 0.27)])}" fill="${mixc(skin.f, skin.s, 0.3)}" />`;
  const flap = (q) => [q, blob([poly([P(q * 0.27, 0.08, -0.04), P(q * 0.2, 0.0, 0.2), P(q * 0.03, -0.38, 0.4), P(q * 0.24, -0.46, 0.43), P(q * 0.4, -0.16, 0.24), P(q * 0.37, -0.02, -0.02)])], { f: mixc(shirt.f, shirt.d, 0.15), d: shirt.d }, cam, "", { sh: 0.03, w: w * 0.85 })];
  const side = Math.sign(cam.dir(mv(s.Ru, [1, 0, 0]))[0] || 1), far = fr[0] > 0 ? side : -side;   // the flap that turns away is drawn first
  const F = [flap(far), flap(-far)].map((x) => x[1]); void c; void S; void sub; void unit;
  return { back: Math.abs(fr[0]) > 0.4 ? "" : ring, front: v + F.join(""), open: Math.abs(fr[0]) < 0.82 };
}

// Movement base: KATE (The Dullahan, a girl of ten), on the shared skeleton. Head = her own film head; body, dress and apron are drawn from the joints.
//   const kate = makeKate({ id: "kate", colours: { dress, apron, skin ... } });      st = { P: kate, pose, pos, yaw, face: { expr, look, blink, talk } }
import * as DU from "../../../legend-dul-look.mjs";
import { kateHead } from "../../cast/dul-heads.mjs";
import { propOf, lerp, clamp, add, sub, mul, len, unit, mv } from "../../../kit/skeleton.mjs";
import { smoothRings, torsoRings, solved, skinOfRings, chainHulls, blob, footSvg, cross } from "../figure.mjs";
import { taperLine, lineW, mixc, path, INK, f1 } from "../limbs.mjs";

const COL = { dress: "#46689e", dressD: "#2a3f70", dressL: "#7096c4", apron: "#f4e2c2", apronD: "#bfa49c", sprig: "#3f6aa0", skin: "#f7bd8e", skinS: "#d98c66", skinL: "#ffd6a8" };
const L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
export const KATE_PROP = { H: 5, hip: 2.12, knee: 1.16, ankle: 0.2, shoulder: 3.5, neck: 3.74, head: 4.5, sw: 0.35, hw: 0.17, ua: 0.72, fa: 0.64, hand: 0.47, foot: 0.5, hunch: 0 };

// the skirt hangs from the waist over hips and knees to the hem; it follows the legs when she walks, kneels or sits
export function skirtRings(st, T) {   // T = [{ s 0 waist .. 1 hem, w, d }]
  const s = solved(st), { J, Rl, P } = s, ax = unit(mv(Rl, [1, 0, 0])), waist = add(J.pelvis, mv(Rl, [0, st.P.waist - P.hip, 0])), an = L3(J.ankleL, J.ankleR, 0.5), k0 = L3(J.kneeL, J.kneeR, 0.5), ln = sub(an, J.pelvis), hangs = add(J.pelvis, mul(ln, (P.hip - P.knee) / (P.hip - P.ankle))), off = len(sub(k0, hangs)), kn = L3(hangs, k0, clamp((off - 0.14) / 0.3) ** 1.5);
  const A = [waist, J.pelvis, kn, an], D = [0]; for (let i = 1; i < 4; i++) D.push(D[i - 1] + len(sub(A[i], A[i - 1])));
  const total = st.P.skirtLen, at = (x) => { let i = 0; while (i < 2 && D[i + 1] < x) i++; return L3(A[i], A[i + 1], (x - D[i]) / ((D[i + 1] - D[i]) || 1)); }, split = (x) => { const u = (x - D[1]) / (D[3] - D[1]), d = u < 0.5 ? L3(sub(J.hipL, J.hipR), sub(J.kneeL, J.kneeR), clamp(u * 2)) : L3(sub(J.kneeL, J.kneeR), sub(J.ankleL, J.ankleR), clamp(u * 2 - 1)); return d; };
  const th = unit(sub(kn, J.pelvis)), flat = clamp(1 + th[1] * 1.15), out = [], sh = unit(sub(an, kn)), hang = clamp(-sh[1]);
  for (const r of T) {
    const x = r.s * total, e = 0.16, a0 = at(Math.max(0, x - e)), a1 = at(x + e), t = unit(sub(a1, a0)); let f = cross(t, ax); f = len(f) < 1e-3 ? mv(Rl, [0, 0, 1]) : unit(f); if (f[1] < -0.99) f = mv(Rl, [0, 0, 1]);
    const x3 = unit(cross(f, t)), g = split(x), low = clamp((x - 0.5) / 1.0), w = Math.max(lerp(r.w, Math.min(r.w, 0.46), flat * 0.8), Math.abs(g[0] * x3[0] + g[1] * x3[1] + g[2] * x3[2]) / 2 + 0.2 + 0.08 * low), d = Math.max(lerp(r.d, Math.min(r.d, 0.33), flat * (x < D[2] ? 1 : 0.5)), low * (Math.abs(g[0] * f[0] + g[1] * f[1] + g[2] * f[2]) / 2 + 0.24));
    out.push({ s: r.s, c: at(x), a: mul(x3, w), b: mul(f, d) });
  }
  void hang; return out;
}

export function makeKate(o = {}) {
  const c = { ...COL, ...(o.colours ?? {}) }, dress = { f: c.dress, d: c.dressD, l: c.dressL }, apron = { f: c.apron, d: c.apronD, l: c.apron }, skin = { f: c.skin, s: c.skinS, l: c.skinL };
  return {
    id: o.id ?? "kate", kind: "child", hangOut: 0.24, prop: propOf({ ...KATE_PROP }), handLen: 0.47, headSize: 0.98, waist: 2.66, skirtLen: 2.1, colours: c, skin: () => skin,
    rings: smoothRings([{ h: 2.62, w: 0.352, d: 0.285 }, { h: 2.76, w: 0.36, d: 0.285 }, { h: 3.0, w: 0.4, d: 0.3, off: 0.01 }, { h: 3.28, w: 0.45, d: 0.31, off: 0.01 }, { h: 3.5, w: 0.455, d: 0.28 }, { h: 3.66, w: 0.4, d: 0.22, off: -0.01 }, { h: 3.77, w: 0.27, d: 0.18, off: -0.01 }, { h: 3.84, w: 0.18, d: 0.16 }], 15),
    arm: { widths: [0.168, 0.158, 0.13, 0.11], cloth: () => dress, cuff: 0.075 },
    foot: { w: 0.125, h: 0.17, ankle: 0.1, shaft: 0.1, up: 0.42, toes: true, col: () => ({ f: skin.f, d: skin.s }) },
    skirt: smoothRings([{ h: 0, w: 0.36, d: 0.3 }, { h: 0.18, w: 0.44, d: 0.38 }, { h: 0.42, w: 0.51, d: 0.45 }, { h: 0.7, w: 0.57, d: 0.51 }, { h: 1, w: 0.63, d: 0.57 }], 11).map((r) => ({ s: r.h, w: r.w, d: r.d })),
    head: (st, a) => { DU.mood(st.mood ?? "room"); return kateHead({ ...a, expr: "calm", ...(st.face ?? {}), hair: st.hair ?? {}, t: st.t ?? 0, seed: 1 }); },
    draw(st, cam) {
      const s = solved(st), { J } = s, k = cam.k, w = lineW(k), T = torsoRings(st), S = skinOfRings(T, cam), n = S.n, K = skirtRings(st, this.skirt), Q = skinOfRings(K, cam), m = Q.n;
      // skirt, apron, band, bow
      const folds = [-150, -115, 115, 150, 78, -78].map((f) => Q.patch((v) => f + 1 - 5 * v, (v) => f + 2 + 7 * v, m * 0.2, m, 6)).join("");
      const ap = Q.patch(-62, 62, 0, m * 0.8, 8), hem = Q.line(Array.from({ length: 19 }, (_, i) => [-62 + i * 124 / 18, m * 0.8])), sideL = Q.line(Array.from({ length: 9 }, (_, i) => [-62, i / 8 * m * 0.8])), sideR = Q.line(Array.from({ length: 9 }, (_, i) => [62, i / 8 * m * 0.8]));
      let sprig = "", dots = ""; for (let i = 0; i < 10; i++) { const f = -56 + i * 112 / 9, y = m * 0.755; if (Q.seen(f, y) < 0.2) continue; const p = Q.pt(f, y), q = Q.pt(f + 4.2, y - 0.26), r = Q.pt(f - 4.2, y - 0.26), u = Q.pt(f, y - 0.42), e = Q.pt(f + 5.6, m * 0.7); for (const z of [q, r, u]) sprig += `M${f1(p[0])} ${f1(p[1])}L${f1(z[0])} ${f1(z[1])}`; dots += `M${f1(u[0])} ${f1(u[1] - 0.045 * k)}h.1M${f1(e[0])} ${f1(e[1] - 0.02 * k)}h.1`; }
      const inner = `<path d="${folds}" fill="${c.dressD}" opacity=".6"/>` + (ap ? `<path d="${ap}" fill="${c.apron}"/><path d="${Q.patch((v) => 26 + 4 * v, (v) => 32 + 14 * v, m * 0.05, m * 0.8, 6)}" fill="${c.apronD}" opacity=".5"/><path d="${Q.patch((v) => -24 - 4 * v, (v) => -19 + 2 * v, m * 0.05, m * 0.8, 6)}" fill="${c.apronD}" opacity=".4"/>` : "") + `<path d="${sprig}" stroke="${c.sprig}" stroke-width="${f1(0.034 * k)}" stroke-linecap="round" fill="none"/><path d="${dots}" stroke="${c.sprig}" stroke-width="${f1(0.032 * k)}" stroke-linecap="round"/>`
        + [hem, sideL, sideR].map((l) => (l ? `<path d="${path(l, false)}" fill="none" stroke="${INK}" stroke-width="${f1(w * 0.9)}" stroke-linecap="round"/>` : "")).join("");
      const zs = (a) => cam.z(J["ankle" + a]), feet = ["L", "R"].sort((a, b) => zs(a) - zs(b)).map((q) => footSvg(st, q, cam)).join("");
      const E = K.map((r) => ringPts(r, cam)), sk = blob(chainHulls(E), dress, cam, inner);
      const wr = [{ ...K[0], c: add(K[0].c, mul(unit(sub(K[0].c, K[1].c)), 0.06)) }, { ...K[0], c: add(K[0].c, mul(unit(sub(K[1].c, K[0].c)), 0.07)) }].map((r) => ({ ...r, a: mul(r.a, 1.04), b: mul(r.b, 1.05) })), band = blob(chainHulls(wr.map((r) => ringPts(r, cam))), apron, cam, "", { sh: 0.03, w: w * 0.9 });
      // the bow behind her: loops and two tails that hang from the band
      const B = Q.p3(180, 0.25), bz = cam.dir(mv(s.Rl, [0, 0, -1])), bs = cam.px(B), sd = cam.dir(mv(s.Rl, [1, 0, 0]))[0], swing = (st.sway ?? 0) * 0.05, bw = (x, y) => [bs[0] + ((bz[0] * 0.08) + x) * k, bs[1] + y * k], wd = 0.35 + 0.65 * Math.abs(sd);
      const tail = (q) => path([bw(q * 0.02, 0.02), bw((q * 0.09) * wd + swing + bz[0] * 0.05, 0.28), bw((q * 0.17) * wd + swing + bz[0] * 0.1, 0.6), bw((q * 0.05) * wd + swing + bz[0] * 0.1, 0.62), bw(q * -0.02 + swing * 0.5 + bz[0] * 0.03, 0.3)].map((p) => [...p])), loop = (q) => path([bw(0, 0), bw(q * 0.13 * wd, -0.12), bw(q * 0.26 * wd + bz[0] * 0.04, -0.07), bw(q * 0.2 * wd + bz[0] * 0.03, 0.07), bw(q * 0.05, 0.05)]);
      const bow = [tail(-1), tail(1), loop(-1), loop(1), path([bw(-0.05, -0.05), bw(0.05, -0.05), bw(0.06, 0.06), bw(-0.06, 0.06)])].map((d) => blob([d], apron, cam, "", { sh: 0.02, w: w * 0.85 })).join(""), bowFront = cam.z(mv(s.Rl, [0, 0, -1])) > 0.12;
      const lower = feet + (bowFront ? "" : bow) + sk;
      // bodice, collar, neck
      const seam = S.line(Array.from({ length: 8 }, (_, i) => [0, 1 + i / 7 * (n - 4)])), seamB = S.line(Array.from({ length: 8 }, (_, i) => [180, 1 + i / 7 * (n - 4)])), top = blob(chainHulls(T.map((r) => ringPts(r, cam))), dress, cam, `<path d="${S.patch((v) => 62 - 10 * v, 118, 0, n * 0.8, 6)}${S.patch(-118, (v) => -62 + 10 * v, 0, n * 0.8, 6)}" fill="${c.dressD}" opacity=".35"/>` + [seam, seamB].map((l) => (l ? taperLine(l, w * 0.55, { col: mixc(c.dressD, INK, 0.4) }) : "")).join(""));
      const nk = neck(st, cam, skin, 0.125), cr = [{ ...T[n], c: add(T[n].c, mv(s.Ru, [0, -0.06, 0])), a: mul(T[n].a, 1.34), b: mul(T[n].b, 1.3) }, { ...T[n], c: add(T[n].c, mv(s.Ru, [0, 0.03, 0])), a: mul(T[n].a, 1.12), b: mul(T[n].b, 1.15) }], collar = blob(chainHulls(cr.map((r) => ringPts(r, cam))), { f: mixc(c.dress, c.dressL, 0.35), d: c.dressD }, cam, "", { sh: 0.03, w: w * 0.85 });
      const h = headArt(st, cam);
      return { lower, lowerRings: K, torso: nk + top + band + (bowFront ? bow : "") + collar, headBack: h.back, headFront: h.front, at: h.at };
    },
  };
}
export const ringPts = (R, cam, m = 34) => { const c = cam.px(R.c), a = cam.dir(R.a), b = cam.dir(R.b), k = cam.k; return Array.from({ length: m }, (_, i) => { const t = Math.PI * 2 * i / m, x = Math.cos(t), y = Math.sin(t); return [c[0] + (a[0] * x + b[0] * y) * k, c[1] + (a[1] * x + b[1] * y) * k]; }); };
export function neck(st, cam, skin, r) {
  const { J, Ru, Rh } = solved(st), a = add(J.neck, mv(Ru, [0, -0.16, 0])), b = add(J.head, mv(Rh, [0, -0.28, -0.06])), R = (c, q) => ({ c, a: mv(Ru, [q, 0, 0]), b: mv(Ru, [0, 0, q]) }), E = [R(a, r * 1.04), R(L3(a, b, 0.4), r), R(b, r)].map((x) => ringPts(x, cam, 20));
  return blob(chainHulls(E), { f: mixc(skin.f, skin.s, 0.45), d: skin.s }, cam, "", { sh: 0.05 });
}
// the film head sits on the head joint: turn, nod and tilt come from the skeleton
export function headArt(st, cam) {
  const s = solved(st), f = cam.rot(mv(s.Rh, [0, 0, 1])), up = cam.rot(mv(s.Rh, [0, 1, 0])), body = cam.rot(mv(s.Ru, [0, 0, 1])), p = cam.px(s.J.head), D = 180 / Math.PI;
  let yaw = Math.atan2(f[0], f[2]) * D; const flat = Math.hypot(f[0], f[2]); if (flat < 0.15) yaw = Math.atan2(body[0], body[2]) * D;
  const roll = Math.atan2(up[0], up[1]) * D, pitch = clamp(Math.asin(clamp(-f[1], -1, 1)) * D * (Math.abs(yaw) > 60 ? 0.35 : 0.8), -20, 28);
  const prof = clamp((Math.abs(yaw) - 30) / 50) * (Math.abs(yaw) > 120 ? 0 : 1);   // seen from the side a nod is a turn in the picture
  const hy = Math.abs(yaw) > 96 && Math.abs(yaw) < 120 ? Math.sign(yaw) * (Math.abs(yaw) < 108 ? 96 : 120) : yaw;
  return st.P.head(st, { x: p[0], y: p[1], k: cam.k * st.P.headSize, yaw: hy, roll: lerp(clamp(roll, -40, 40), roll, prof), pitch: pitch * (1 - 0.6 * prof), bodyYaw: Math.atan2(body[0], body[2]) * D });
}

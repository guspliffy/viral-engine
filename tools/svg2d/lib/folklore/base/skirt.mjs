// Movement base: THE SKIRT. One cloth for everybody who wears a skirt, a dress or a long robe: it hangs from the waist and follows the legs.
//   skirtRings(st, T)      T = person.skirt = [{ s: 0 waist .. 1 hem, w, d }]; person.skirtLen (hh), person.waist (hh)      -> world rings for skinOfRings / blob, .mound = 0..1 (1 = she kneels, the cloth lies round her on the floor)
// standing, walking, running: the hem stays almost level and swings after the legs | sitting: it lies over the thighs and falls from the knees | kneeling, crawling: it stands round thighs and shins down to the floor
import { lerp, clamp, add, sub, mul, dot, len, unit, mv, Ry, smooth } from "../../kit/skeleton.mjs";
import { solved, cross } from "./figure.mjs";
const L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), DOWN = [0, -1, 0];
export function skirtRings(st, T) {
  const s = solved(st), { J, Rl, P, M } = s, ax = unit(mv(Rl, [1, 0, 0])), fw = mv(M, [0, 0, 1]), waist = add(J.pelvis, mv(Rl, [0, st.P.waist - P.hip, 0]));
  const an0 = L3(J.ankleL, J.ankleR, 0.5), k0 = L3(J.kneeL, J.kneeR, 0.5), sh0 = unit(sub(an0, k0)), th0 = unit(sub(k0, J.pelvis));
  // on one knee: the cloth falls from the raised knee to the ground in front and lies over the other shin behind
  const kd = J.kneeL[1] < J.kneeR[1] ? "L" : "R", ku = kd === "L" ? "R" : "L", shd = unit(sub(J["ankle" + kd], J["knee" + kd])), shu = unit(sub(J["ankle" + ku], J["knee" + ku]));
  const one = smooth((shd[1] - shu[1] - 0.25) / 0.45) * smooth(-dot(shd, fw) * 1.6) * smooth((0.75 * P.knee - J["knee" + kd][1]) / (0.4 * P.knee));
  const mound = Math.max(one, smooth((0.62 + sh0[1]) / 0.42) * smooth(-dot(sh0, fw) * 2.2)), hangs = (1 - mound) * smooth((-th0[1] - 0.45) / 0.4);   // hangs = 1: she is on her feet
  // the line the cloth follows: waist, pelvis, knees, ankles; on her feet the hem lags behind the ankles, on her knees it goes down to the floor between knees and heels
  const ln = sub(an0, J.pelvis), straight = add(J.pelvis, mul(ln, (P.hip - P.knee) / (P.hip - P.ankle))), off = len(sub(k0, straight)), knL = L3(straight, k0, clamp((off - 0.14) / 0.3) ** 1.5);
  const zs = [J.kneeL, J.kneeR, J.ankleL, J.ankleR].map((p) => dot(sub(p, J.pelvis), fw)), z0 = Math.min(...zs), z1 = Math.max(...zs), floor = add([J.pelvis[0], 0.05, J.pelvis[2]], mul(fw, (z0 + z1) / 2));
  const anL = add(an0, mul(fw, -dot(sub(an0, J.pelvis), fw) * 0.35 * hangs)), kn = L3(knL, L3(J.pelvis, floor, 0.55), mound), an = L3(anL, floor, mound);
  const A = [waist, J.pelvis, kn, an], D = [0]; for (let i = 1; i < 4; i++) D.push(D[i - 1] + len(sub(A[i], A[i - 1])));
  const total = lerp(st.P.skirtLen, D[3], mound), at = (x) => { let i = 0; while (i < 2 && D[i + 1] < x) i++; return L3(A[i], A[i + 1], (x - D[i]) / ((D[i + 1] - D[i]) || 1)); }, mid = (x) => { const e = Math.min(0.2, x), q = [-1, -0.5, 0, 0.5, 1].map((j) => at(Math.min(x + j * e, lerp(1e9, total, mound)))); return mul(q.reduce((a, b) => add(a, b), [0, 0, 0]), 0.2); };
  const split = (x) => { const u = (x - D[1]) / (D[3] - D[1]); return u < 0.5 ? L3(sub(J.hipL, J.hipR), sub(J.kneeL, J.kneeR), clamp(u * 2)) : L3(sub(J.kneeL, J.kneeR), sub(J.ankleL, J.ankleR), clamp(u * 2 - 1)); };
  const flat = clamp(1 + unit(sub(kn, J.pelvis))[1] * 1.15) * (1 - mound), out = [], deep = (z1 - z0) / 2;
  for (const r of T) {
    const x = r.s * total, e = 0.16, a0 = mid(Math.max(0, x - e)), a1 = mid(x + e), low = clamp((x - 0.5) / 1.0), t = unit(L3(unit(sub(a1, a0)), DOWN, 0.72 * low * hangs + 0.9 * mound * clamp(r.s * 2)));
    let f = cross(t, ax); f = len(f) < 1e-3 ? mv(Rl, [0, 0, 1]) : unit(f); if (f[1] < -0.99) f = mv(Rl, [0, 0, 1]);
    const x3 = unit(cross(f, t)), g = split(x), w0 = Math.max(lerp(r.w, Math.min(r.w, 0.46), flat * 0.8), Math.abs(dot(g, x3)) / 2 + 0.2 + 0.08 * low), d0 = Math.max(lerp(r.d, Math.min(r.d, 0.33), flat * (x < D[2] ? 1 : 0.5)), low * (Math.abs(dot(g, f)) / 2 + 0.24));
    const dH = lerp(d0, Math.min(d0, r.d * 1.42), hangs), dM = lerp(r.d, deep + 0.2, smooth(r.s * 1.25)), wM = lerp(r.w, Math.max(r.w, Math.abs(dot(sub(J.kneeL, J.kneeR), ax)) / 2 + 0.3), r.s), c = mid(x), w = lerp(w0, wM, mound);
    let d = lerp(dH, dM, mound);
    if (one > 0) { const K = J["knee" + ku], n = Math.sign(dot(f, fw)) || 1, gap = dot(sub(K, c), fw) + 0.16 - d * Math.abs(dot(f, fw)), e = Math.max(0, gap) * one * smooth((K[1] + 0.28 - c[1]) / 0.3); if (e > 0) { d += e / 2; c.splice(0, 3, ...add(c, mul(f, n * e / 2))); } }
    const lowest = c[1] - Math.abs(f[1]) * d; if (lowest < 0.03) c[1] += 0.03 - lowest;   // the cloth never goes into the ground
    out.push({ s: r.s, c, a: mul(x3, w), b: mul(f, d) });
  }
  const sw = st.swing?.skirt; if (sw) for (const r of out) {   // what swing.mjs counted: the hem trails, twists after a turn, billows when she drops
    const u = r.s ** 1.7 * (1 - mound * 0.85), q = Ry(sw.tw * u), l = Math.hypot(sw.o[0], sw.o[2]) * u; r.c = add(r.c, add(mul(sw.o, u), [0, 0.3 * sw.fl * u, 0])); r.a = mul(mv(q, r.a), 1 + 0.16 * sw.fl * u + 0.3 * l); r.b = mul(mv(q, r.b), 1 + 0.2 * sw.fl * u + 0.45 * l);
  }
  // a leg that steps out in front (running) takes the cloth along: at the height of every ring the leg is inside it, so no foot ever stands apart from the hem
  if (hangs > 0.02) for (const S of ["L", "R"]) for (const r of out) {
    const H = J["hip" + S], K = J["knee" + S], N = J["ankle" + S], y = r.c[1], [p0, p1] = y > K[1] ? [H, K] : [K, N]; if (y > H[1] || Math.abs(p0[1] - p1[1]) < 0.05) continue;
    const p = L3(p0, p1, clamp((p0[1] - y) / (p0[1] - p1[1]))), f = unit(r.b), d = len(r.b), z = dot(sub(p, r.c), f), need = (Math.abs(z) + 0.15 - d) * hangs * smooth(r.s * 2 - 0.4); if (need <= 0) continue;
    r.c = add(r.c, mul(f, Math.sign(z) * need / 2)); r.b = mul(f, d + need / 2);
  }
  // a foot that is lifted above the hem lies under the cloth, not through it: the rings round it reach out to its tip
  if (hangs > 0.02) { const hemC = out[out.length - 1].c; for (const S of ["L", "R"]) for (const n of ["heel", "toe"]) {
    const p = J[n + S], lift = smooth((p[1] - hemC[1] + 0.05) / 0.3) * hangs; if (lift < 0.01) continue;
    for (const r of out) { const dy = r.c[1] - p[1], w = lift * (dy > 0 ? smooth(1 - dy / 0.9) : 1 - 0.6 * smooth(-dy / 0.7)), f = unit(r.b), d = len(r.b), z = dot(sub(p, r.c), f), need = Math.abs(z) + 0.14 - d; if (w < 0.01 || need <= 0) continue; const e = Math.sign(z) * need * w * 0.5; r.c = add(r.c, mul(f, e)); r.b = mul(f, d + Math.abs(e)); }
  } }
  out.mound = mound; return out;
}

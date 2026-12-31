// White foam, red foam: THE SNAKE KING, BODY. K, 24 Dec 2026. Usage: the header of eg-snake.mjs (scene writers read only that).
// A round trunk along a track of points. The pattern (scales, belly plates, scar, barnacles, weed) lives in the track's own length and is pushed along it by `flow`: it pours, the outline stands.
import * as EG from "../../legend-eg-look.mjs";
import { rel, barn, norm, dot, ss, taperLine, D, TAU, M, E, hash, clamp, lerp, mix } from "./eg-snake-head.mjs";
const cr = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
const R1 = (v) => Math.round(v * 10) / 10;
export function track(pts, w, step) {      // even samples along the curve: [x, y, tx, ty, half width, length so far, z]
  const N = pts.length, raw = [], g = (i, q) => i < 0 ? 2 * pts[0][q] - pts[1][q] : i >= N ? 2 * pts[N - 1][q] - pts[N - 2][q] : pts[i][q], W = (u) => { const f = u * (w.length - 1), i = Math.min(w.length - 2, Math.floor(f)); return w.length < 2 ? w[0] : cr(w[Math.max(0, i - 1)], w[i], w[i + 1], w[Math.min(w.length - 1, i + 2)], f - i); };
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < 24; j++) { const u = j / 24; raw.push([cr(g(i - 1, 0), g(i, 0), g(i + 1, 0), g(i + 2, 0), u), cr(g(i - 1, 1), g(i, 1), g(i + 1, 1), g(i + 2, 1), u), lerp(pts[i][2] ?? 0, pts[i + 1][2] ?? 0, u)]); }
  raw.push([pts[N - 1][0], pts[N - 1][1], pts[N - 1][2] ?? 0]);
  const S = [0]; for (let i = 1; i < raw.length; i++) S.push(S[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const len = S[S.length - 1], n = Math.max(6, Math.round(len / step)), out = []; let j = 0;
  for (let i = 0; i <= n; i++) { const s = len * i / n; while (j < S.length - 2 && S[j + 1] < s) j++; const u = (s - S[j]) / (S[j + 1] - S[j] || 1), p = [0, 1, 2].map((q) => lerp(raw[j][q], raw[j + 1][q], u)); out.push([p[0], p[1], 0, 0, W(i / n) / 2, s, p[2]]); }
  for (let i = 0; i <= n; i++) { const a = out[Math.max(0, i - 1)], b = out[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; out[i][2] = (b[0] - a[0]) / l; out[i][3] = (b[1] - a[1]) / l; }
  return { P: out, len };
}
export function body(o) {
  const { pts, k = 200, t = 0, flow = 0, belly = 118, wet = 1, seed = 1, tip = null, dim = 0 } = o, w = (o.w ?? [2.6]).map((v) => v * k), wm = Math.max(...w), sh = o.shade ?? 1;
  const { P: C, len } = track(pts, w, Math.max(5, wm / 13)), n = C.length - 1, uid = EG.uid("sb"), q = wm < 110 ? 10 : 1, lod = wm < 60 ? 0 : wm < 150 ? 1 : 2, wI = Math.max(2.5, 0.02 * k), fl = flow * k, rim = o.rim ?? { side: sh || 1, col: E.rimIce, a: 0.9 };
  if (o.speak) for (const c of C) { const f = Math.max(0, 1 - c[5] / k / 2.6); c[4] *= 1 + o.speak * 0.022 * f * Math.sin(TAU * 11 * t - c[5] / k * 3.2); }
  const L = norm(o.light ?? [-sh * 0.5, -0.74, 0.45]), RD = [rim.side * 0.8, -0.6], bulge = o.bulge ?? 0.1;
  const at = (s) => { const f = clamp(s / len, 0, 1) * n, i = Math.min(n - 1, Math.floor(f)), u = f - i, a = C[i], b = C[i + 1]; const r = [0, 1, 2, 3, 4].map((z) => lerp(a[z], b[z], u)); if (s < 0 || s > len) { const e = s < 0 ? s : s - len; r[0] += r[2] * e; r[1] += r[3] * e; } return r; };
  // a point on the skin: s along (px), f round it (deg, + = the right-hand side of the way it goes), h lifted (part of half width)
  const P = (s, f, h = 0) => { const c = at(s), S = Math.sin(f * D), Q = Math.cos(f * D), hw = c[4] * (1 + h); return [c[0] - c[3] * S * hw + c[2] * Q * hw * bulge, c[1] + c[2] * S * hw + c[3] * Q * hw * bulge, Q]; };
  const lamAt = (s, f) => { const c = at(s), S = Math.sin(f * D), Q = Math.cos(f * D); return dot([-c[3] * S, c[2] * S, Q], L); };
  // ---- outline: small teeth of the scales travel along it
  const Ls = 0.36 * (o.scale ?? 1) * Math.min(k, wm / 2.1), nr = Math.max(7, Math.round((wm / 2 * Math.PI) / (Ls * 0.72))), dA = 180 / nr, BH = 50;
  const edge = (sd) => C.map((c, i) => { const v = ((c[5] - fl) / Ls + 99) % 1, e = c[4] * (1 + 0.022 * (lod ? (v < 0.75 ? v : (1 - v) * 3) : 0)) * sd; return [c[0] - c[3] * e, c[1] + c[2] * e]; });
  const A = edge(-1), B = edge(1), body2 = tip ? [...A, [C[n][0] + C[n][2] * C[n][4] * tip, C[n][1] + C[n][3] * C[n][4] * tip], ...B.slice().reverse()] : [...A, ...B.slice().reverse()], dB = rel(body2, 10);
  let s = "";
  if (o.on?.length) s += `<clipPath id="${uid}o">${o.on.map((i) => `<use href="#${i}"/>`).join("")}</clipPath><path d="${rel(A, q, false)}${rel(B, q, false)}" clip-path="url(#${uid}o)" fill="none" stroke="#030708" stroke-width="${R1(wm * 0.34)}" opacity=".5"/>`;
  else if (o.shadow !== 0) { const sx = (o.shadowAt ?? [0, 0.12]); s += `<path d="${dB}" transform="translate(${R1(sx[0] * wm)} ${R1(sx[1] * wm)})" fill="#030708" stroke="#030708" stroke-width="${R1(wm * 0.09)}" stroke-linejoin="round" opacity="${o.shadow ?? 0.55}"/>`; }
  s += `<clipPath id="${uid}"><path id="${uid}p" d="${dB}"/></clipPath><path d="${rel(A, q, false)}${rel(B, q, false)}" fill="none" stroke="${EG.INK}" stroke-width="${R1(wI * 2.6)}" stroke-linejoin="round"/><use href="#${uid}p" fill="${M.scD}"/><g clip-path="url(#${uid})">`;
  // ---- scales in rows, small toward the edge
  const T = ["", "", "", ""]; let kD = "", kL = "", gl = "", scarS = ""; const j0 = Math.floor((-Ls - fl) / Ls), j1 = Math.ceil((len + Ls - fl) / Ls), rr = Math.ceil(180 / dA), back0 = belly + 180;
  const scar = o.scar ? { a: o.scar[0] * k, b: o.scar[1] * k, f: o.scar[2] ?? 0 } : null, wrap = (v) => ((v + 540) % 360) - 180;
  const inScar = (s1, f) => { if (!scar) return 0; const u = (s1 - scar.a) / (scar.b - scar.a); if (u < 0 || u > 1) return 0; return Math.abs(wrap(f - scar.f - 9 * Math.sin(u * 6))) < 9 * Math.sin(Math.PI * Math.min(1, u * 1.02)) + 3 ? 1 : 0; };
  for (let j = j0; j <= j1; j++) for (let r = -rr; r <= rr; r++) {
    const f = wrap(back0 + (r + 0) * dA), rowA = Math.abs(r * dA); if (Math.abs(f) > 91 || rowA > 180 - BH + 4) continue;
    const s1 = (j + (Math.abs(r) % 2) / 2) * Ls, sc = s1 + fl; if (sc < -Ls || sc > len + Ls || inScar(s1, f)) continue;
    const hs = hash(j * 12.7 + r * 5.3 + seed), g = Math.abs(f) > 74 ? 0.8 : 1, a = 0.47 * g, V = [[0.64, 0], [0.16, a], [-0.2, a * 0.8], [-0.36, 0], [-0.2, -a * 0.8], [0.16, -a]].map(([u, v]) => P(sc + u * Ls * (1 + 0.08 * (hs - 0.5)), clamp(f + v * dA, -90, 90)));
    const bu = s1 / k / 1.55 + seed * 0.37, bar = rowA > 52 && rowA < 126 && bu - Math.floor(bu) < 0.34 + 0.12 * hash(Math.floor(bu) + r) ? 0.75 : 0, pn = 0.3 * Math.sin(s1 / k * 1.3 + r * 0.42 + seed) + 0.2 * Math.sin(s1 / k * 3.1 - r * 0.8), lm = lamAt(sc, f), v = lm + (hs - 0.5) * 0.3 + pn - bar, i = v < 0.02 ? 0 : v < 0.45 ? 1 : v < 0.86 ? 2 : 3, d = rel(V, q);
    T[i] += d; if (lod && Math.abs(f) < 82) { const m = rel([P(sc - 0.26 * Ls, f), P(sc + 0.46 * Ls, f)], q, false); if (v > 0.42) kL += m; else if (v > -0.1 && !(dim > 0.2)) kD += m; if (lm > 0.8 && v > 0.5 && hs > 0.5) gl += rel([P(sc - 0.1 * Ls, f - dA * 0.24), P(sc + 0.26 * Ls, f - dA * 0.2)], q, false); }
  }
  const op = lod === 0;
  s += `<path d="${T[0]}" fill="${mix(M.scD, M.sc, 0.55)}"/><path d="${T[1]}" fill="${mix(M.sc, M.sc2, 0.55)}"/><path d="${T[2]}" fill="${mix(M.sc2, M.scL, 0.4)}"/><path d="${T[3]}" fill="${mix(M.scL, M.ridge, 0.22)}"/>`;
  if (!op) s += `<path d="${kD}" fill="none" stroke="${mix(M.sc2, M.scL, 0.5)}" stroke-width="${R1(Ls * 0.055)}" stroke-linecap="round"/><path d="${kL}" fill="none" stroke="${M.ridge}" stroke-width="${R1(Ls * 0.085)}" stroke-linecap="round"/>`;
  // ---- belly plates like piano keys
  const bV = Math.abs(wrap(belly)) - BH < 86; if (bV) { let bB = "", bK = "", bL = ""; const Lb = Ls * 0.72, i0 = Math.floor((-Lb - fl) / Lb), i1 = Math.ceil((len + Lb - fl) / Lb), b0 = wrap(belly), lo = clamp(b0 - BH, -90, 90), hi = clamp(b0 + BH, -90, 90);
    const key = (s0, s1, f0, f1, e = 0) => { const V = [], m = 5; for (let i = 0; i <= m; i++) { const f = lerp(f0, f1, i / m); V.push(P(s0 + e * Math.cos((f - b0) / BH * 1.4) * Lb * 0.34, f, 0.005)); } for (let i = m; i >= 0; i--) { const f = lerp(f0, f1, i / m); V.push(P(s1 + e * Math.cos((f - b0) / BH * 1.4) * Lb * 0.34, f, 0.005)); } return rel(V, q); };
    for (let i = i0; i <= i1; i++) { const a = i * Lb + fl; if (hi - lo < 3) break; bB += key(a + Lb * 0.06, a + Lb * 0.95, lo, hi, 1); const side = i & 1 ? 1 : -1, hk = hash(i * 1.7 + seed), block = (c0, c1, u0, u1) => { const f0 = clamp(Math.min(c0, c1), lo, hi), f1 = clamp(Math.max(c0, c1), lo, hi); if (f1 - f0 > 2) bK += key(a + Lb * u0, a + Lb * u1, f0, f1, 1); };
      block(b0 + side * BH, b0 + side * (BH - 26 - 20 * hk), 0.12, 0.9); if (hk > 0.25) block(b0 - side * (3 + 14 * hash(i * 2.9)), b0 - side * (20 + 16 * hash(i * 4.1)), 0.3, 0.92); if (hk < 0.6) block(b0 - side * BH, b0 - side * (BH - 6), 0.1, 0.7); if (lod > 1) { const m = []; for (let u = 0; u <= 4; u++) { const f = lerp(lo, hi, u / 4); m.push(P(a + Lb * 0.86 + Math.cos((f - b0) / BH * 1.4) * Lb * 0.34, f, 0.005)); } bL += rel(m, q, false); } }
    s += `<path d="${bB}" fill="${mix(M.belly, M.bellyD, 0.12)}"/><path d="${bL}" fill="none" stroke="${M.bellyD}" stroke-width="${R1(Ls * 0.1)}"/><path d="${bK}" fill="${M.bblock}"/>`; }
  // ---- the long bare scar
  if (scar) { const m = Math.max(6, Math.round((scar.b - scar.a) / (Ls * 0.45))), X = [], Y = [], Z = []; let st = ""; for (let i = 0; i <= m; i++) { const u = i / m, s1 = lerp(scar.a, scar.b, u) + fl, f = scar.f + 9 * Math.sin(u * 6), h = (7.5 * Math.sin(Math.PI * Math.min(1, u * 1.02)) + 0.6) * (0.8 + 0.4 * hash(i * 2.3)); if (s1 < -Ls || s1 > len + Ls || Math.abs(f) > 88) continue; X.push(P(s1, f - h)); Y.push(P(s1, f + h)); Z.push(P(s1, f + h * 0.2)); if (i % 2) st += rel([P(s1 + Ls * 0.1, f - h * 1.9), P(s1, f), P(s1 - Ls * 0.14, f + h * 1.8)], q, false); }
    if (X.length > 2) scarS = `<path d="${rel([...X, ...Y.reverse()], q)}" fill="${M.scar}" stroke="${EG.INK}" stroke-width="${R1(k * 0.035)}" stroke-linejoin="round"/><path d="${rel(Z, q, false)}" fill="none" stroke="${mix(M.scar, "#ffffff", 0.3)}" stroke-width="${R1(k * 0.02)}"/><path d="${st}" fill="none" stroke="${M.scarD}" stroke-width="${R1(k * 0.022)}" stroke-linecap="round"/>`; }
  s += scarS;
  // ---- hard light: the side away from it goes black, one wet line on the crown of the coil, the rim
  const strip = (fa, fb) => { const X = [], Y = []; for (let i = 0; i <= n; i++) { const a = fa(i), b = fb(i); if (a === null) { X.push(null); continue; } X.push(P(C[i][5], a)); Y.push(P(C[i][5], b)); } let d = "", r = [], y = [], z = 0; for (const p of [...X, null]) { if (p) { r.push(p); y.push(Y[z++]); } else { if (r.length > 1) d += rel([...r, ...y.reverse()], q); r = []; y = []; } } return d; };
  const wv = (i, a, b) => a * Math.sin((C[i][5]) / k * 3.1 + seed) + b * Math.sin((C[i][5]) / k * 7.7 + seed * 2);
  const term = (i, lev) => { const c = C[i], m = -c[3] * L[0] + c[2] * L[1], a = Math.atan2(L[2], m) / D, amp = Math.hypot(m, L[2]); const x2 = clamp(lev / amp, -1, 1), hf = Math.acos(x2) / D, mid = 90 - a; return [mid - hf, mid + hf]; };   // lit between these angles
  const shadeD = (lev, ex) => strip((i) => { const [a, b] = term(i, lev), v = wv(i, 5, 3); return -ex > 0 ? (a + v < -90 ? -90 : -90) : clamp(b + v, -90, 90); }, (i) => { const [a, b] = term(i, lev), v = wv(i, 5, 3); return -ex > 0 ? clamp(a + v, -90, 90) : 90; });
  if (o.lit !== 1) { const T1 = o.term ?? 0.42, T2 = T1 - 0.34, a = shadeD(T1, 1), b = shadeD(T1, -1), c = shadeD(T2, 1), d = shadeD(T2, -1); s += `<path d="${a}${b}" fill="${mix(M.scD, EG.INK, 0.5)}" opacity=".62"/><path d="${c}${d}" fill="#04080a" opacity=".72"/>`; }
  if (wet && lod) { s += `<path d="${gl}" fill="none" stroke="${mix(M.plateL, E.white, 0.6)}" stroke-width="${R1(Ls * 0.07)}" stroke-linecap="round" opacity=".9"/>`; }
  if (rim.a !== 0) { let d = ""; for (const sd of [-1, 1]) d += strip((i) => { const c = C[i], m = (-c[3] * sd * RD[0] + c[2] * sd * RD[1]); const p0 = C[Math.max(0, i - 2)], p1 = C[Math.min(n, i + 2)], kv = (p0[2] * p1[3] - p0[3] * p1[2]) / Math.max(1, p1[5] - p0[5]); return m < 0.12 || kv * sd * c[4] > 0.82 ? null : sd * (84 - 11 * ss(0.1, 0.9, m) * (0.75 + 0.35 * Math.sin((c[5] - fl) / Ls * TAU))); }, (i) => { return sd * 84; }); s += `<path d="${d}" fill="${rim.col}" opacity="${rim.a ?? 0.9}"/>`; }
  if (dim > 0) s += `<use href="#${uid}p" fill="${o.dimCol ?? M.deep}" opacity="${Math.round(dim * 100) / 100}"/>`;
  s += "</g>";
  // ---- barnacles, weed, water
  const L2 = [L[0], L[1]]; if (lod && dim < 0.6) { const per = 5.2 * k, c0 = Math.floor((-fl) / per) - 1, c1 = Math.ceil((len - fl) / per); let b = "", we = "";
    for (let c = c0; c <= c1; c++) { const h = hash(c * 7.3 + seed * 3), s0 = (c + h) * per + fl, f0 = wrap(back0 + (hash(c * 3.1 + seed) - 0.5) * 150), m = 4 + Math.floor(5 * hash(c * 1.9 + seed)); if (Math.abs(f0) < 78) for (let i = 0; i < m; i++) { const r = k * (0.08 + 0.2 * Math.sqrt(i / m)), a = i * 2.4 + c, rr2 = (0.05 + 0.06 * hash(c * 3 + i * 5)) * k * (i ? 1 : 1.35); const S0 = s0 + Math.cos(a) * r, F0 = f0 + Math.sin(a) * r / (wm / 2) / D; if (S0 < rr2 || S0 > len - rr2 || Math.abs(F0) > 74) continue; b += barn((dz, da, h2) => { const p = P(S0 + dz * 1, F0 + da / (wm / 2) / D, h2 / wm * 1.2); return p; }, rr2, c * 13 + i + seed, k, q, L2); }
      const s2 = (c + hash(c * 5.7 + seed)) * per * 1 + fl, f2 = wrap(back0 + (hash(c * 8.1 + seed) - 0.5) * 130); if (o.weed !== 0 && Math.abs(f2) < 80 && s2 > 0 && s2 < len) for (let j = 0; j < 3; j++) { const p = P(s2 + j * k * 0.05, f2), l = k * (0.45 + 0.7 * hash(c * 2.7 + j)), sw = l * (0.09 * Math.sin(t * 1.1 + c + j) + 0.2 * (hash(c + j * 3.3) - 0.5)); we += taperLine([p, [p[0] + sw * 0.25, p[1] + l * 0.35], [p[0] + sw * 0.9 + l * 0.05, p[1] + l * 0.7], [p[0] + sw, p[1] + l]], k * 0.065, { col: (c + j) % 3 ? M.weedD : M.weed, a: 0.1, b: 0.7 }); } }
    s += b + we; }
  if (o.drip) { let d = "", dr = ""; const m = Math.round(len / (k * 0.55)); for (let i = 0; i < m; i++) { const c = C[Math.round((i + 0.2 + 0.6 * hash(i * 3.3 + seed)) / m * n)], sd = c[2] > 0 ? 1 : -1; if (Math.abs(c[2]) < 0.35) continue; const x = c[0] - c[3] * c[4] * sd, y = c[1] + c[2] * c[4] * sd - 3, l = k * o.drip * (0.12 + 0.7 * hash(i * 7.1 + seed) ** 2); d += `M${R1(x)} ${R1(y)}v${R1(l)}`; const per = 1.1 + 0.9 * hash(i * 5.9), f = (t / per + hash(i * 2.3 + seed)) % 1, z = k * 0.026, yy = y + l * 0.8 + k * 3 * f * f; dr += `M${R1(x)} ${R1(yy - z * 2.6)}q${R1(z)} ${R1(z * 2)} 0 ${R1(z * 3.4)}q${R1(-z)} ${R1(-z * 1.4)} 0 ${R1(-z * 3.4)}z`; } s += `<path d="${d}" fill="none" stroke="${mix(M.glint, "#ffffff", 0.35)}" stroke-width="${R1(Math.max(1.5, k * 0.011))}" stroke-linecap="round" opacity=".7"/><path d="${dr}" fill="${mix(M.glint, "#ffffff", 0.45)}" opacity=".8"/>`; }
  if (o.cut !== undefined) { const id = EG.uid("sw"), y = o.cut, V = []; for (let x = -200; x <= 1280; x += 40) V.push([x, y + k * 0.045 * Math.sin(x / k * 2.3 + t * 2.1) + k * 0.03 * Math.sin(x / k * 5.1 - t * 1.4)]); s = `<clipPath id="${id}"><path d="${rel([[-200, -900], ...V, [1280, -900]], 1)}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; }
  return { svg: s, id: uid + "p", at: (u) => { const c = C[Math.round(clamp(u) * n)]; return { x: c[0], y: c[1], ang: Math.atan2(c[3], c[2]) / D, hw: c[4], nx: -c[3], ny: c[2] }; }, len: len / k, P, C };
}
// a track that crosses itself: points carry z (0, 1, 2 .. = the layer); parts come back lowest first
export function pieces(o) {
  const { P: C, len } = track(o.pts, [1], 12), parts = [], out = [], ids = []; let i0 = 0; const lay = (i) => Math.round(C[i][6]), wa = o.w ?? [2.6], W = (u) => { const f = u * (wa.length - 1), z = Math.min(wa.length - 2, Math.floor(f)); return wa.length < 2 ? wa[0] : lerp(wa[z], wa[z + 1], f - z); };
  for (let i = 1; i <= C.length; i++) if (i === C.length || lay(i) !== lay(i0)) { parts.push([lay(i0), Math.max(0, i0 - 2), Math.min(C.length - 1, i + 1)]); i0 = i; }
  for (const [z, a, b] of parts.sort((p, q) => p[0] - q[0])) { const m = Math.max(3, Math.round((b - a) / 5)), Q = Array.from({ length: m + 1 }, (_, j) => { const c = C[Math.round(lerp(a, b, j / m))]; return [c[0], c[1]]; }); const r = body({ ...o, on: ids.slice(), shadow: 0, pts: Q, w: Array.from({ length: 5 }, (_, j) => W(lerp(C[a][5], C[b][5], j / 4) / len)), flow: (o.flow ?? 0) - C[a][5] / o.k }); ids.push(r.id); out.push({ z, svg: r.svg }); }
  return out;
}

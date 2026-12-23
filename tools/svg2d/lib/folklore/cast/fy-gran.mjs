// The ladle (Funayurei): GRANDPA'S HEAD (designer P, 23 Dec 2026): bald, a twisted white cloth with a knot at HIS LEFT side, short white beard, thick white brows, big ears, friendly wrinkles. Truth: ref/crop-nami-grandpa, key-I6. Kit: fy-nami.mjs.
// ============================== USAGE ==============================
//   import { granHead, GRAN_EXPR } from "./fy-gran.mjs";      the same contract as namiHead (fy-nami.mjs header): granHead({ x, y, k, yaw, pitch, roll, expr, look, talk, blink, t, seed, wet, tears, wind, rim, light }) -> { back, front, at }
//   Expressions: calm shout urgent relief fault sayNo (breaks while he says it: wob trembles) strain understands gentle listen tears + the base's five feelings (faces). mix two of them, never cut.
//   Budget: about 35-50 KB. Gate: owner "gran".
// ===================================================================
import * as FY from "../../legend-fy-look.mjs";
import { path, sample, tubePts, taperLine, lineW, f1, drop } from "./fy-hands.mjs";
import { logHead } from "../../limbs.mjs";
import { skull, stand, outline, eye, brow, mouth, ear, stream, drops, lock, blades, along, form, P0, rimArt, blinkNow, exprOf, B0, ss, nape } from "./fy-nami.mjs";
const { M, E, hash, clamp, lerp, mix } = FY, D = Math.PI / 180, TAU = Math.PI * 2, gs = (x, a) => Math.exp(-(x * x) / (a * a)), g1 = (y, c, a, b = a) => gs(y - c, y < c ? a : b);
const ROWS = [[-0.5, -0.5, 0, 0, 0], [-0.485, -0.485, 0.13, 0.13, 0.17], [-0.43, -0.43, 0.24, 0.25, 0.31], [-0.33, -0.33, 0.315, 0.335, 0.405], [-0.2, -0.2, 0.345, 0.37, 0.435], [-0.06, -0.07, 0.345, 0.372, 0.425], [0.05, 0.03, 0.342, 0.362, 0.385], [0.15, 0.11, 0.338, 0.366, 0.33], [0.25, 0.17, 0.318, 0.364, 0.27], [0.33, 0.21, 0.29, 0.358, 0.22], [0.405, 0.245, 0.248, 0.352, 0.17], [0.46, 0.27, 0.185, 0.33, 0.13], [0.49, 0.29, 0.12, 0.28, 0.1], [0.5, 0.31, 0, 0.13, 0.05]];
const BUMP = (x, y) => gs(x, 0.062) * 0.105 * g1(y, 0.165, 0.13, 0.034) + (gs(x - 0.062, 0.035) + gs(x + 0.062, 0.035)) * 0.03 * g1(y, 0.18, 0.035, 0.028) + 0.022 * gs(x, 0.26) * g1(y, -0.075, 0.045) - (gs(x - 0.16, 0.07) + gs(x + 0.16, 0.07)) * 0.022 * g1(y, 0.02, 0.05) + (gs(x - 0.21, 0.08) + gs(x + 0.21, 0.08)) * 0.014 * g1(y, 0.12, 0.05) + gs(x, 0.1) * (0.014 * g1(y, 0.3, 0.02) + 0.016 * g1(y, 0.345, 0.02));
const S = skull(ROWS, BUMP);
const UP = [[-1, 0.2], [-0.7, -0.45], [-0.2, -0.86], [0.35, -0.84], [0.8, -0.36], [1, 0.3]], LO = [[-1, 0.2], [-0.6, 0.6], [-0.1, 0.8], [0.4, 0.78], [0.8, 0.58], [1, 0.3]];
const TUFTS = [-172, -156, -140, -125, -110, 110, 125, 140, 156, 172].map((phi, i) => ({ phi, y0: -0.2, y: [0.2, 0.235, 0.205, 0.225, 0.15, 0.16, 0.215, 0.205, 0.24, 0.21][i], w: 0.075, d: [2, -3, 4, -5, -8, 8, 5, -4, 3, -2][i], out: 0.022, thick: 0.024, cut: 0.05, pt: 0.45, in: 0.2, flick: 0.4 })), TEMPLE = [-73, 73].map((phi) => ({ phi, y0: -0.2, y: 0.185, w: 0.05, d: 0, out: 0.012, thick: 0.014, cut: 0.4, pt: 0.6 }));
export const GRAN_EXPR = {
  calm: { ms: 0.5, open: 0.86, bi: 0.012, crow: 0.8 }, shout: { open: 1.24, bi: 0.036, bo: -0.004, kn: 0.012, mo: 0.15, mw: 1.16, ms: -0.25, mr: 0.45, fur: 0.9 }, urgent: { open: 1.12, bi: 0.03, bo: -0.012, kn: 0.018, mo: 0.05, mw: 1.0, ms: -0.4, fur: 1 },
  relief: { open: 0.62, low: 0.25, bi: 0.046, bo: -0.012, mo: 0.03, mw: 1.0, ms: 0.55, wet: 0.8, crow: 1, fur: 0.5 }, fault: { open: 0.92, low: 0.06, bi: 0.062, bo: -0.026, mo: 0.026, mw: 0.86, ms: -0.7, wet: 0.7, fur: 1, look: [0, 0.4] },
  sayNo: { open: 0.72, low: 0.26, bi: 0.05, bo: -0.034, kn: 0.02, mo: 0.02, mw: 0.98, ms: -1, wet: 1, tear: 0.9, wob: 1, fur: 1, crow: 0.6 }, strain: { open: 0.4, low: 0.35, sq: 0.6, bi: -0.03, bo: 0.012, kn: 0.024, mo: 0.055, mw: 1.2, ms: -0.45, mt: 1, fur: 0.7, crow: 1 },
  understands: { open: 0.88, low: 0.1, bi: 0.056, bo: -0.014, ms: -0.35, mw: 0.9, wet: 1, tear: 0.35, fur: 0.8 }, gentle: { open: 0.66, low: 0.2, bi: 0.044, bo: -0.012, ms: 0.35, mw: 0.96, wet: 0.7, crow: 0.9, fur: 0.4 }, listen: { open: 1.1, bi: 0.03, bo: 0.006, ms: -0.15, mw: 0.86, wet: 0.3, fur: 0.7 },
};
const BASE = { ...B0, fur: 0.35, crow: 0.5, bl: 0.3 };
export { BASE as GRAN_B0 };
export function granHead(o) {
  const V = stand(o), k = o.k, w = lineW(k), t = o.t ?? 0, seed = o.seed ?? 5, e = exprOf(GRAN_EXPR, o.expr, BASE), wet = clamp(o.wet ?? 0), light = o.light ?? 1, talk = clamp(o.talk ?? 0), bk = o.blink ?? blinkNow(t, seed), sk = { f: M.gskin, s: M.gskinS, l: M.gskinL }, line = mix(sk.s, E.ink, 0.45), zf = V.rot([0, 0, 1])[2];
  const nzOf = (x, y) => { const p = S.on(x, y), a = Math.atan2(p[0], p[2]); return V.rot([Math.sin(a), 0, Math.cos(a)])[2]; }, F = (L, lift = 0) => L.map(([x, y]) => V.p(S.on(x, y, lift)));
  // a wrinkle: only the part of it that faces us
  const wr = (L, wd, op = {}) => { const P = sample(L, 3).filter(([x, y]) => nzOf(x, y) > 0.08); return P.length > 2 ? taperLine(P.map(([x, y]) => V.p(S.on(x, y))), w * wd, { a: 0.35, b: 0.55, st: 1, col: line, ...op }) : ""; };
  const lag = o.past ? (() => { const q = o.past(Math.max(0, t - 0.1)); return clamp((q.x - o.x) / k, -0.15, 0.15); })() : 0, wind = (o.wind?.[0] ?? 0) + lag + 0.004 * Math.sin(t * 1.9);
  const hairs = [...TUFTS, ...TEMPLE].map((l) => lock(S, V, l, { wide: 0.05, sway: V.rot([wind * 0.6, 0, 0]) })).sort((a, b) => a.z - b.z), hB = hairs.filter((q) => q.zTip < -0.02), hF = hairs.filter((q) => q.zTip >= -0.02), W = { f: M.ghair, s: M.ghairS };
  const fine = (L) => blades(L.flatMap((q) => [along(q, 0.3, 0.95, 0.45, w * 0.45), along(q, 0.35, 0.92, -0.35, w * 0.45)]), W.s);
  const ears = [1, -1].map((s) => ear(S, V, { side: s, y: 0.075, phi: 90, off: 42, s: 1.32, skin: sk.f, skinS: sk.s })), earB = ears.filter((q) => q.z < 0).map((q) => q.svg).join(""), earF = ears.filter((q) => q.z >= 0).map((q) => q.svg).join("");
  // the beard: short thick locks along the jaw, it goes down with the chin when he opens his mouth
  const mo = Math.max(0, e.mo + talk * 0.075), jaw = mo * 0.42, BL = [];
  for (let i = -8; i <= 8; i++) { const a = i * 10.4, u = Math.abs(i) / 8, y0 = lerp(0.4, 0.13, u ** 1.7), v = S.vOf(y0, a), p = S.at(v, a, 0.006), ln = lerp(0.2, 0.13, u) + 0.028 * (hash(i + 31) - 0.5) * 2, out = lerp(0.03, 0.055, u), q = S.at(lerp(v, 0.93, lerp(0.95, 0.72, u)), a, out), r = Math.hypot(q[0], q[2]) || 1, sw = wind * 0.5 * (1 - u); const C3 = [p, [lerp(p[0], q[0], 0.6), lerp(p[1], q[1], 0.6) + jaw * 0.8, lerp(p[2], q[2], 0.6) + 0.015], [q[0], q[1] + jaw * (1 - u), q[2]], [q[0] * (1 - 0.12 * (1 - u)) + sw, q[1] + ln * 0.42 + jaw * (1 - u), q[2] - 0.03 / r * 0.3]].map(V.P); const C = sample(C3.map((c) => c.slice(0, 2)), 3), h = (s) => k * 0.056 * (0.75 + 0.35 * Math.sin(Math.PI * Math.min(1, s * 1.5))) * (1 - 0.95 * clamp((s - 0.35) / 0.65) ** 1.4); BL.push({ d: path(tubePts(C, h, { tip: false })), C, h, z: C3[1][2] }); }
  const bB = BL.filter((q) => q.z < 0), bF = BL.filter((q) => q.z >= 0).sort((a, b) => a.z - b.z), chinTuft = zf > 0 ? path(F([[-0.075, 0.405 + jaw], [-0.03, 0.375 + mo * 0.66], [0, 0.368 + mo * 0.66], [0.03, 0.375 + mo * 0.66], [0.075, 0.405 + jaw], [0.05, 0.47 + jaw * 0.6], [-0.05, 0.47 + jaw * 0.6]], 0.008)) : "";
  // the twisted cloth: a ring of slanted rolls
  const N = 21, ring = (phi, h = 0, lift = 0) => { const y = -0.262 + 0.022 * Math.cos(phi * D) + h, p = S.at(S.vOf(y, phi), phi, 0.032 + lift); return [p[0], y, p[2]]; }, rolls = [];
  for (let i = 0; i < N; i++) { const a = -180 + (i + 0.5) * 360 / N, da = 360 / N, T = (u, v) => ring(a + da * (u * 0.66 + v * 0.42), v * -0.052, 0.012 * (1 - v * v)), c = V.P(ring(a, 0, 0.02)); if (c[2] < -0.12) continue; rolls.push({ d: path([[-1, -0.75], [-0.55, -1.05], [0.1, -0.98], [0.75, -0.55], [1, 0.55], [0.6, 1.05], [-0.1, 0.98], [-0.75, 0.5]].map(([u, v]) => V.p(T(u, v)))), sh: path([[-0.95, -0.7], [-0.4, -1.0], [0.5, -0.85], [0.35, -0.5], [-0.35, -0.55]].map(([u, v]) => V.p(T(u, v)))), ln: [T(0.1, 0.62), T(0.38, 0.05), T(0.2, -0.45)].map(V.p), z: c[2] }); }
  rolls.sort((a, b) => a.z - b.z); const lw = `stroke="${E.ink}" stroke-width="${f1(w * 1.5)}" stroke-linejoin="round" paint-order="stroke"`, band = rolls.map((q) => `<path d="${q.d}" fill="${M.cloth}" ${lw}/>${P0(q.sh, M.clothD, ' opacity=".7"')}${taperLine(q.ln, w * 0.45, { col: M.clothD, st: 1 })}`).join("");
  const kn = ring(62, 0, 0.03), kz = V.P(kn)[2], rad = [Math.sin(62 * D), 0, Math.cos(62 * D)], tan = [Math.cos(62 * D), 0, -Math.sin(62 * D)], fl = 0.012 * Math.sin(t * 2.2 + 1) + wind, K = (r, u, tn = 0) => V.p([kn[0] + rad[0] * r + tan[0] * tn + fl * Math.max(0, r - 0.05) * 5, kn[1] - u * (1 - 0.2 * wet) + 0.03 * wet, kn[2] + rad[2] * r + tan[2] * tn]);
  const knot = [[[0, 0.02], [0.03, 0.1], [0.085, 0.185], [0.135, 0.165], [0.15, 0.12], [0.1, 0.055]], [[0.02, 0.03], [0.1, 0.075], [0.185, 0.085], [0.205, 0.02], [0.17, -0.02], [0.08, -0.02]]].map((L, i) => { const p = path(L.map(([r, u]) => K(r, u, i ? 0.02 : -0.03))); return `<path d="${p}" fill="${M.cloth}" ${lw}/>` + taperLine([L[0], [(L[1][0] + L[5][0]) / 2, (L[1][1] + L[5][1]) / 2], [(L[2][0] + L[4][0]) / 2, (L[2][1] + L[4][1]) / 2]].map(([r, u]) => K(r, u, i ? 0.02 : -0.03)), w * 0.6, { col: M.clothD, st: 2 }); }).join("") + `<path d="${path([[-0.035, 0.03], [0.02, 0.062], [0.066, 0.03], [0.062, -0.03], [0.01, -0.055], [-0.035, -0.03]].map(([r, u]) => K(r, u)))}" fill="${M.cloth}" ${lw}/>` + taperLine([K(0.0, 0.03), K(0.03, 0.0), K(0.02, -0.035)], w * 0.5, { col: M.clothD });
  // the skin
  const face = path(outline(S, V, { mid: [0, 0, 0], map: nape(V) })), id = FY.uid("f"); let f = "";
  { const p = V.P(S.at(S.vOf(-0.4, 28 * light), 28 * light)); f += p[2] > 0 ? P0(path([[-0.09, 0.03], [-0.05, -0.02], [0.03, -0.035], [0.09, -0.005], [0.04, 0.012], [-0.03, 0.02]].map(([a, b]) => [p[0] + a * k, p[1] + b * k])), sk.l, ' opacity=".85"') : ""; }
  if (zf > -0.4) {
    const yw = Math.atan2(V.rot([0, 0, 1])[0], zf) / D, ns = Math.abs(yw) > 8 ? Math.sign(yw) : -light;
    // shade under the cloth, in the cheeks, beside the nose
    if (Math.abs(yw) < 62) f += P0(path([...F([[-0.33, -0.2], [-0.17, -0.18], [0, -0.17], [0.17, -0.18], [0.33, -0.2]]), ...F([[0.33, -0.27], [0, -0.26], [-0.33, -0.27]])]), sk.s, ' opacity=".5"');
    for (const s of [1, -1]) { if (nzOf(s * 0.2, 0.15) < 0.1) continue; f += P0(path(F([[s * 0.2, 0.17], [s * 0.27, 0.13], [s * 0.3, 0.2], [s * 0.25, 0.3], [s * 0.2, 0.33], [s * 0.215, 0.24]])), sk.s, ' opacity=".42"') + P0(path(F([[s * 0.09, 0.045], [s * 0.16, 0.085], [s * 0.235, 0.06], [s * 0.22, 0.095], [s * 0.15, 0.115], [s * 0.095, 0.085]])), sk.s, ' opacity=".5"') + P0(path(F([[s * 0.13, 0.105], [s * 0.2, 0.1], [s * 0.24, 0.13], [s * 0.18, 0.16], [s * 0.13, 0.145]])), sk.l, ' opacity=".5"'); }
    f += P0(path(F([[-0.02 * light, 0.02], [0.022 * light, 0.02], [0.034 * light, 0.12], [0.03 * light, 0.17], [-0.01 * light, 0.15]])), sk.l, ' opacity=".6"');
    // wrinkles: forehead (deeper when the brows go up), beside the eyes, cheek folds
    const up = clamp(0.35 + e.fur * 0.5 + (e.bi + e.bo) * 4, 0.3, 1.1); for (const [y, x, q] of [[-0.185, 0.2, 0.9], [-0.15, 0.23, 1]]) f += wr([[-x, y + 0.012], [-x * 0.5, y - 0.01 - 0.2 * e.bi], [0, y + 0.004 - 0.25 * e.bi], [x * 0.5, y - 0.01 - 0.2 * e.bi], [x, y + 0.012]], 0.62 * q * up);
    for (const s of [1, -1]) {
      const c = 0.4 + 0.6 * e.crow; f += wr([[s * 0.252, 0.0], [s * 0.285, -0.018], [s * 0.312, -0.022]], 0.6 * c) + wr([[s * 0.257, 0.026], [s * 0.292, 0.026], [s * 0.32, 0.034]], 0.66 * c) + wr([[s * 0.25, 0.052], [s * 0.28, 0.072], [s * 0.303, 0.094]], 0.6 * c);
      f += wr([[s * 0.088, 0.17], [s * (0.125 + 0.01 * e.ms), 0.225], [s * (0.142 + 0.012 * e.ms), 0.29], [s * 0.132, 0.35]], 0.95) + wr([[s * 0.095, 0.09], [s * 0.15, 0.122], [s * 0.21, 0.112]], 0.62) + wr([[s * 0.232, 0.17], [s * 0.226, 0.235], [s * 0.2, 0.292]], 0.55);
      if (e.fur > 0.45) f += wr([[s * 0.02, -0.085], [s * 0.028, -0.055], [s * 0.018, -0.02]], 0.85 * e.fur);
    }
    const lk = o.look ?? e.look ?? [0, 0], eo = { w: 0.074, h: 0.056, x: 0.162, y: 0.032, e, blink: bk, look: lk, iris: 0.041, col: "#4a2c1e", colL: "#7a4d30", light, up: UP, lo: LO, wet: Math.max(e.wet, o.tears ?? 0), line, lashW: 1.35, flick: 0.01, white: mix(E.white, sk.l, 0.18) };
    f += eye(S, V, { ...eo, side: 1 }).svg + eye(S, V, { ...eo, side: -1 }).svg;
    // the heavy lid
    for (const s of [1, -1]) f += wr([[s * 0.095, 0.012 - e.bi * 0.35], [s * 0.15, -0.03 - e.bi * 0.3 - 0.012 * (e.open - 0.9)], [s * 0.215, -0.018 - e.bo * 0.3], [s * 0.247, 0.022]], 0.8);
    // nose: broad, two wings, the tip in the light
    f += taperLine(F([[-0.074, 0.166], [-0.084, 0.192], [-0.06, 0.208], [-0.036, 0.2]]), w * 0.85, { a: 0.4, b: 0.4 }) + taperLine(F([[0.074, 0.166], [0.084, 0.192], [0.06, 0.208], [0.036, 0.2]]), w * 0.85, { a: 0.4, b: 0.4 }) + taperLine(F([[-0.036, 0.206], [0, 0.219], [0.036, 0.206]]), w * 0.85, { a: 0.4, b: 0.4 }) + P0(path(F([[-0.05, 0.212], [0, 0.224], [0.05, 0.212], [0.026, 0.246], [-0.026, 0.246]])), sk.s, ' opacity=".6"');
    if (Math.abs(yw) > 10 && Math.abs(yw) < 78) f += taperLine(F([[0.026 * ns, 0.03], [0.034 * ns, 0.08], [0.05 * ns, 0.13], [0.058 * ns, 0.165]]), w * 0.85 * ss(10, 30, Math.abs(yw)), { a: 0.6, b: 0.2 });
    f += mouth(S, V, { y: 0.312, w: 0.098, e, talk, t, line, teeth: "#e9dcc2", talkH: 0.075 }).svg;
    const tr = Math.max(e.tear, o.tears ?? 0); if (tr > 0.02) f += stream(S, V, { side: 1, x: 0.165, y: 0.0, a: tr, t, seed: 0.2 }) + stream(S, V, { side: -1, x: 0.165, y: 0.0, a: tr * 0.85, t, seed: 0.7 }); if (wet > 0.05) f += drops(S, V, { n: 11, t, seed, a: wet });
  }
  const q = 0.055, skin = `<defs><path id="${id}" d="${face}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${sk.s}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" paint-order="stroke"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${f1(q * k * light)}" y="${f1(-q * 0.5 * k)}" fill="${sk.f}"/>${f}</g>`;
  const bp = [[0.068, -0.052, 0.02], [0.12, -0.082, 0.032], [0.19, -0.095, 0.034], [0.26, -0.078, 0.027], [0.315, -0.036, 0.007]], br = zf > -0.2 ? [1, -1].map((s) => brow(S, V, { side: s, e: { ...e, kn: e.kn }, pts: bp, col: W.f, ink: true, over: (Q) => { const c = S.on(Q[1][0], Q[1][1]), a = Math.atan2(c[0], c[2]); return V.rot([Math.sin(a), 0, Math.cos(a)])[2] < 0.1 ? "" : blades([0.8, 1.5, 2.2, 2.9].map((i) => { const j = Math.floor(i), u = i - j, x = lerp(Q[j][0], Q[j + 1][0], u), y = lerp(Q[j][1], Q[j + 1][1], u), h = lerp(Q[j][2], Q[j + 1][2], u), p = [[x - s * 0.02, y + h * 0.4], [x, y], [x + s * 0.026, y - h * 0.35]].map(([X, Y]) => V.p(S.on(X, Y, 0.006))); return [...p, w * 0.4]; }), W.s); } })).join("") : "";
  const back = form(hB.map((p) => p.d), W.f, w) + fine(hB) + (bB.length ? form(bB.map((p) => p.d), W.f, w) : "") + (kz < -0.02 ? knot : "");
  const beard = bF.length ? form([...bF.map((p) => p.d), chinTuft], W.f, w) + blades(bF.flatMap((p) => [along(p, 0.35, 0.94, 0.4, w * 0.5), along(p, 0.42, 0.9, -0.3, w * 0.42)]), W.s) : "";
  const wetD = wet > 0.3 && zf > 0 ? bF.filter((_, i) => i % 3 === 1).map((p, i) => { const u = (t * 1.1 + hash(i + 9)) % 1, c = p.C[p.C.length - 1]; return drop(c[0], c[1] + (u < 0.5 ? 0 : (u - 0.5) ** 2 * 3 * k) + 0.014 * k, k * 0.013 * wet * (u < 0.5 ? u * 2 : 2 - u * 2)); }).join("") : "";
  const front = earB + skin + br + (hF.length ? form(hF.map((p) => p.d), W.f, w) + fine(hF) : "") + earF + beard + band + (kz >= -0.02 ? knot : "") + wetD + rimArt(face, V, null);
  const at = { crown: V.p([0, -0.5, 0]), chin: V.p(S.on(0, 0.49)), mouth: V.p(S.on(0, 0.312)), nose: V.p(S.on(0, 0.17)), eyeL: V.p(S.on(0.162, 0.032)), eyeR: V.p(S.on(-0.162, 0.032)), cheekL: V.p(S.on(0.23, 0.2)), cheekR: V.p(S.on(-0.23, 0.2)), earL: ears[0].at, earR: ears[1].at, neckTop: V.p([0, 0.34, -0.06]) };
  if (o.log !== false) logHead({ owner: o.owner ?? "gran", head: [o.x, o.y], headH: k, headW: 0.8 * k, rot: o.roll ?? 0, jaw: V.p([0, 0.3, 0]), neckTop: at.neckTop, neckBase: at.neckTop, k: 1, hidden: true });
  return { back, front, at };
}
void TAU;

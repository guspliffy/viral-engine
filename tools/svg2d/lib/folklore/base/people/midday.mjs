// Movement base: THE BOY (12, thin, white linen shirt with the red cross-stitched collar, patched brown trousers, rope), THE FARMER (45, big, rolled white sleeves, dark blue waistcoat, boots) and THE LITTLE ONE (7, plain shirt, dark blue shorts) of Until one o'clock. K1, 24 Dec 2026.
//   makeBoy({ id, size, shirt: "new" | "old", soil 0..1, snap1, snap2 0..1 })      makeFarmer({ id, size })      makeLittle({ id, size })
//   Colours come from LL.M at the moment of the call: LL.mood(..) first, then make a new person in every frame (cheap; legend-lm-people.mjs does it).
//   size = world size (1 = one head is one hh of the camera): several people in one scene() with heads of different size.
//   snap1 = the cross at the collar's corner on the SCREEN-left side of the opening tears, snap2 = the one on the right: the thread curls and hangs.
//   st.face goes to the head as it is (lm-heads.mjs); st.headArt(a) draws another head.   st.noLegs = without legs.   P.marksAt = { stitch1, stitch2, collarL, collarR, collarMid, neckW } px after draw()
import * as LL from "../../../legend-lm-look.mjs";
import { lmBoy, lmLittle, lmFarmer, LM_EXPR, B0, brush } from "../../cast/lm-heads.mjs";
import { person, ringsFor, grow, roundCollar, sleeveArt, blob, ringPts, chainHulls, mixc, lerp, add, mul, mv, INK, f1 } from "../wardrobe.mjs";
import { skinOfRings } from "../figure.mjs";
import { shade, buttons, jacket, trousers, colour, feelings } from "../garments.mjs";
const HEADS = { boy: lmBoy, farmer: lmFarmer, little: lmLittle };
export const BOY_PROP = { H: 5.5, hip: 2.55, knee: 1.38, ankle: 0.2, shoulder: 4.02, neck: 4.26, head: 4.95, sw: 0.37, hw: 0.18, ua: 0.88, fa: 0.8, hand: 0.44, foot: 0.6, hunch: 0 };
export const FARMER_PROP = { H: 5.9, hip: 2.72, knee: 1.46, ankle: 0.26, shoulder: 4.4, neck: 4.62, head: 5.2, sw: 0.63, hw: 0.28, ua: 1.1, fa: 0.96, hand: 0.56, foot: 0.74, hunch: 0 };
export const LITTLE_PROP = { H: 3.72, hip: 1.22, knee: 0.66, ankle: 0.15, shoulder: 2.32, neck: 2.52, head: 3.03, sw: 0.32, hw: 0.165, ua: 0.56, fa: 0.5, hand: 0.35, foot: 0.42, hunch: 0 };
const BODY = {
  boy: [[0.1, 0.36, 0.28], [0.2, 0.45, 0.35, 0.01], [0.36, 0.45, 0.34, 0.01], [0.6, 0.41, 0.3], [0.86, 0.425, 0.285, 0.01], [1, 0.41, 0.255], [1.09, 0.33, 0.2, -0.01], [1.16, 0.22, 0.165, -0.01], [1.2, 0.16, 0.145]],
  farmer: [[0.0, 0.6, 0.47, 0.03], [0.2, 0.67, 0.55, 0.06], [0.44, 0.7, 0.57, 0.08], [0.7, 0.71, 0.51, 0.05], [0.92, 0.71, 0.41, 0], [1.04, 0.6, 0.34, -0.02], [1.13, 0.41, 0.28, -0.03], [1.2, 0.28, 0.23, -0.02]],
  little: [[-0.06, 0.475, 0.4], [0.12, 0.455, 0.38], [0.36, 0.43, 0.355, 0.01], [0.62, 0.41, 0.33, 0.01], [0.86, 0.39, 0.295, 0.01], [1, 0.36, 0.255], [1.1, 0.28, 0.2, -0.01], [1.19, 0.2, 0.165, -0.01], [1.24, 0.155, 0.145]],
};
const taperLine = (P, w, o = {}) => { const n = P.length; return brush(P, P.map((_, i) => w * Math.max(0.12, Math.min(1, (o.a ?? 0.12) > 0 ? 0.12 + i / (n - 1) / (o.a ?? 0.12) / 2.2 : 1, (o.b ?? 0.12) > 0 ? 0.12 + (1 - i / (n - 1)) / (o.b ?? 0.12) / 2.2 : 1))), o.col ?? INK); };
const vline = (X, f, i0, i1, c, w, o = {}) => { const g = typeof f === "function" ? f : () => f, L = Array.from({ length: 6 }, (_, i) => [g(i / 5), lerp(i0, i1, i / 5)]).filter(([a, b]) => X.seen(a, b) > 0.06).map(([a, b]) => X.pt(a, b)); return L.length > 1 ? taperLine(L, w, { a: o.a ?? 0, b: o.b ?? 0, col: c }) : ""; };
const solid = (X, L, c, w) => { const d = L.filter(([a, b]) => X.seen(a, b) > 0.05).map(([a, b]) => X.pt(a, b)); return d.length > 1 ? `<path d="M${d.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}" stroke="${c}" stroke-width="${f1(w)}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` : ""; };
const folds = (X, n, L, c, w) => L.map(([a, i, b, j, z = 1]) => vline(X, (u) => lerp(a, b, u), i * n, j * n, c, w * z, { a: 0.4, b: 0.6 })).join("");
const sc = (v, z) => (Array.isArray(v) ? v.map((x) => sc(x, z)) : v * z);
const headOf = (who) => (st, a) => { const f = st.face ?? {}, q = { ...a, expr: "calm", ...f, t: st.t ?? 0, seed: who === "farmer" ? 4 : who === "little" ? 7 : 2, blink: f.blink ?? 0, owner: st.P.id }; return st.headArt ? { back: "", at: {}, ...st.headArt(q) } : HEADS[who](q); };
const lean = (P) => ({ ...P, draw: ((d) => (st, cam) => { const r = d(st, cam); return st.noLegs ? { ...r, lower: "" } : r; })(P.draw) });
const sleeve = (c, l, more = () => "") => sleeveArt((A, q) => { const w = Math.max(2, 0.014 * q.k), dk = mixc(c.d, INK, 0.2), st = (L, col, z, op = 1) => { const P = L.map(([a, v]) => A(a, v)); return P.every(Boolean) ? `<g opacity="${op}">${taperLine(P.map((r) => r.p), w * z, { a: 0.4, b: 0.5, col })}</g>` : ""; }; return st([[0.22, -0.55], [0.42, -0.35], [0.62, -0.5]], l, 1.5, 0.9) + st([[0.3, 0.2], [0.5, 0.45], [0.72, 0.4]], dk, 1.1, 0.8) + st([[0.86, -0.2], [0.98, 0.1], [1.12, 0.12]], dk, 1.1, 0.8) + st([[1.18, 0.5], [1.4, 0.3], [1.62, 0.42]], dk, 1.1, 0.8) + st([[1.3, -0.5], [1.5, -0.36], [1.7, -0.5]], l, 1.4, 0.9) + more(A, q); });
const faces = (calm = "calm") => feelings(B0, LM_EXPR, calm, {}, 1);
const cross = (p, ax, ay, c, w) => `<path d="M${f1(p[0] - ax[0] - ay[0])} ${f1(p[1] - ax[1] - ay[1])}L${f1(p[0] + ax[0] + ay[0])} ${f1(p[1] + ax[1] + ay[1])}M${f1(p[0] + ax[0] - ay[0])} ${f1(p[1] + ax[1] - ay[1])}L${f1(p[0] - ax[0] + ay[0])} ${f1(p[1] - ax[1] + ay[1])}" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round"/>`;
// one red cross on a surface X at (phi, ring): h = half its height in px
const crossAt = (X, phi, i, h, c, w, dphi) => { if (X.seen(phi, i) < 0.12) return ""; const p = X.pt(phi, i), a = X.pt(phi + dphi, i), b = X.pt(phi, i + 0.5), l = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1; return cross(p, [(a[0] - p[0]), (a[1] - p[1])], [(b[0] - p[0]) / l * h, (b[1] - p[1]) / l * h], c, w); };
const curl = (p, u, k, s) => { const l = 0.13 * k * Math.min(1, u * 2), P = [[0, 0], [0.3 * s, 0.35], [-0.12 * s, 0.7], [0.12 * s, 1]].map(([x, y]) => [p[0] + x * l * 0.6, p[1] + y * l]); return brush(P, [0.016, 0.02, 0.016, 0.01].map((v) => v * k), LL.E.red); };

// the stand-up collar with its cross-stitches, open in front; red = false: plain linen
function stitched(q, c, o, out) {
  const { T, n, s, cam, w, k } = q, h = o.h, lo = { c: add(T[n].c, mv(s.Ru, [0, -0.09 * o.z, 0])), a: mul(T[n].a, o.wide ? 1.72 : 1.5), b: mul(T[n].b, o.wide ? 1.6 : 1.46) }, hi = { c: add(T[n].c, mv(s.Ru, [0, h, 0.015 * o.z])), a: mul(T[n].a, o.wide ? 1.52 : 1.26), b: mul(T[n].b, o.wide ? 1.52 : 1.32) }, G = skinOfRings([lo, hi], cam), g = o.gap, E = [lo, hi].map((r) => ringPts(r, cam)), front = cam.z(mv(s.Ru, [0, 0, 1])) > -0.2;
  const lw = Math.max(1.3, 0.014 * k * o.z), marks = () => { if (!o.red) return ""; let r = ""; const N = 7, px = 0.036 * k * o.z; for (const sd of [-1, 1]) for (let i = 0; i < N; i++) { const f = sd * (g + 11 + i * 23), tear = i === 0 ? (sd < 0 ? o.snap?.[0] : o.snap?.[1]) ?? 0 : 0; if (tear < 0.02) r += crossAt(G, f, 0.5, px, LL.E.red, lw * 1.35, 6.5); } return r; };
  const M2 = marks(), side = (a, b) => { const d = G.patch(a, b, 0, 1, 2); return d ? blob([d], c, cam, M2, { sh: 0.03, w: w * 0.85 }) : ""; };
  const inner = blob(chainHulls(E), { f: mixc(c.d, INK, 0.25), d: mixc(c.d, INK, 0.4) }, cam, "", { sh: 0.02, w: w * 0.85 }); let fr = front ? side(g, 180) + side(-180, -g) : side(g, 360 - g);
  const near = cam.dir(mv(s.Ru, [1, 0, 0]))[0] >= 0 ? 1 : -1, P = (f, i) => G.pt(f, i).slice(0, 2); Object.assign(out, { collarL: P(-g * near, 0.9), collarR: P(g * near, 0.9), stitch1: P(-(g + 11) * near, 0.5), stitch2: P((g + 11) * near, 0.5), collarMid: P(0, 0.1), neckW: Math.abs(P(90, 1)[0] - P(-90, 1)[0]) / 2 });
  if (o.red && front) for (const [u, p, sd] of [[o.snap?.[0], G.pt(-(g + 11), 0.5), -1], [o.snap?.[1], G.pt(g + 11, 0.5), 1]]) if (u > 0.02) fr += curl(p, u, k * o.z, sd);
  return { back: inner, front: fr };
}

export function makeBoy(o = {}) {
  const M = LL.M, z = o.size ?? 1, SK = { f: M.bskin, s: M.bskinS, l: M.bskinL }, prop = grow(BOY_PROP, z), old = o.shirt === "old", sh = old ? colour(M.old, M.oldS, mixc(M.old, M.shirt, 0.3)) : colour(M.shirt, M.shirtS, M.shirtL), dk = mixc(sh.d, INK, 0.3), tr = colour(M.trous, M.trousS, M.trousL), R = LL.E.red, out = {}, soil = Math.max(0, Math.min(1, o.soil ?? 0)), sm1 = mixc(M.earth, M.earthD, 0.35);
  const P = lean(person({
    id: o.id ?? "boy", kind: "child", prop, handLen: 0.45 * z, headSize: z, skin: SK, hangOut: 0.21 * z, neckR: 0.122 * z, rings: ringsFor(prop, BODY.boy, { w: z, d: z, n: 17 }), faces: faces(),
    top: { c: sh, marks: (q) => { const { S, n, k, w } = q, lw = Math.max(1.3, 0.014 * k * z), i0 = n * 0.52; let s = shade(S, n, sh.d, 0.42);
      s += folds(S, n, [[-30, 0.02, -24, 0.3], [-12, 0.0, -10, 0.2], [16, 0.0, 20, 0.24], [36, 0.02, 28, 0.36], [-52, 0.04, -44, 0.24], [54, 0.05, 46, 0.26], [40, 0.62, 30, 0.76, 0.8], [-42, 0.6, -30, 0.74, 0.8], [150, 0, 156, 0.3], [-160, 0, -154, 0.26], [180, 0.05, 176, 0.24], [150, 0.7, 162, 0.86, 0.8]], dk, w * 0.6) + folds(S, n, [[-20, 0.06, -17, 0.3], [27, 0.05, 23, 0.32]], sh.l, w * 1.1);
      if (old) {   // the grey one: torn at the neck, a hole, a patch
        const V = S.patch((v) => -13 * v - (v > 0.5 ? 3 : 0), (v) => 9 * v + (v > 0.4 && v < 0.75 ? 5 : 0), n * 0.66, n, 9); if (V) s += `<path d="${V}" fill="${mixc(SK.f, SK.s, 0.3)}" stroke="${INK}" stroke-width="${f1(w * 0.7)}" stroke-linejoin="round"/>`; const pt = S.patch(20, 44, n * 0.16, n * 0.4, 3); if (pt) s += `<path d="${pt}" fill="${M.oldS}" stroke="${dk}" stroke-width="${f1(w * 0.6)}" stroke-dasharray="${f1(0.05 * k)} ${f1(0.035 * k)}"/>`; const ho = S.patch((v) => -38 - 6 * Math.sin(v * 3.1), (v) => -34 + 5 * Math.sin(v * 3.1), n * 0.36, n * 0.52, 5); if (ho) s += `<path d="${ho}" fill="${mixc(SK.s, INK, 0.2)}" stroke="${INK}" stroke-width="${f1(w * 0.5)}"/>`; return s;
      }
      // the slit and its two bands of red crosses
      const e = (v) => 0.9 + 13 * Math.max(0, (v - 0.25) / 0.75) ** 1.4, V = S.patch((v) => -e(v), (v) => e(v), lerp(i0, n, 0.12), n, 10), W = 21; if (V) s += `<path d="${V}" fill="${mixc(SK.f, SK.s, 0.4)}"/>` + vline(S, (u) => -e(u), lerp(i0, n, 0.12), n, INK, w * 0.7) + vline(S, (u) => e(u), lerp(i0, n, 0.12), n, INK, w * 0.7);
      for (const g of [-1, 1]) { s += solid(S, [0, 0.25, 0.5, 0.75, 1].map((v) => [g * W * (1 + 0.55 * v), lerp(i0, n, v)]), R, lw); for (let j = 0; j < 5; j++) { const v = 0.1 + j * 0.2; s += crossAt(S, g * (lerp(W * 0.53, W * 1.13, v ** 1.2)), lerp(i0, n, v), 0.032 * k * z, R, lw * 1.35, 4.2); } }
      s += solid(S, [[-W, i0], [-W / 2, i0], [0, i0], [W / 2, i0], [W, i0]], R, lw);
      if (soil > 0) [[-30, 0.32, 13, 0.13], [22, 0.16, 16, 0.1], [40, 0.5, 9, 0.11], [-8, 0.24, 8, 0.08], [-48, 0.62, 9, 0.09], [170, 0.4, 18, 0.12], [-140, 0.24, 12, 0.1]].forEach(([f, i, a, b], j) => { const d = S.patch((v) => f - 1.9 * a * Math.sin(Math.PI * (0.08 + 0.84 * v)) * (0.8 + 0.35 * Math.sin(v * 9 + j)), (v) => f + 1.9 * a * Math.sin(Math.PI * (0.08 + 0.84 * v)) * (0.8 + 0.35 * Math.sin(v * 8 + j * 2)), n * (i - b * 0.55), n * (i + b * 0.55), 9); if (d) s += `<path d="${d}" fill="${sm1}" opacity="${f1(soil * 0.62)}"/>`; });
      return s; } },
    belt: { c: colour(M.cord, M.cordD), low: -0.05 * z, high: 0.06 * z, wide: 1.09 },
    collar: (q) => { const { S, k, w } = q; let rope = "";   // the rope's twist, and the knot with its two ends beside the slit
      const L = 26; for (let i = 0; i < L; i++) { const f = -90 + i * 360 / L, a = S.pt(f, 0), b = S.pt(f + 7, 0); if (S.seen(f, 0) < 0.1 || S.seen(f + 7, 0) < 0.1) continue; const r = (p, d) => [p[0], p[1] + d]; rope += taperLine([r(a, 0.05 * k * z), r(b, -0.055 * k * z)], w * 0.6, { a: 0, b: 0, col: mixc(M.cordD, INK, 0.35) }); }
      if (S.seen(24, 0) > 0.15) { const p = S.pt(24, 0), kk = k * z, sw = Math.sin((q.st.t ?? 0) * 1.6) * 0.02, end = (dx, l) => [[p[0], p[1]], [p[0] + dx * 0.5 * kk, p[1] + l * 0.5 * kk], [p[0] + (dx + sw) * kk, p[1] + l * kk]]; for (const [dx, l] of [[0.07, 0.36], [-0.03, 0.27]]) rope += brush(end(dx, l), [0.075, 0.075, 0.085].map((v) => v * kk), INK) + brush(end(dx, l), [0.04, 0.04, 0.05].map((v) => v * kk), M.cord); rope += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(0.062 * kk)}" ry="${f1(0.055 * kk)}" fill="${M.cord}" stroke="${INK}" stroke-width="${f1(w * 0.7)}"/>`; }
      if (old) return { front: roundCollar(q, sh, { y: -0.03 * z, h: 0.0 }) + rope }; const c = stitched(q, sh, { h: 0.105 * z, gap: 24, wide: true, red: true, z, snap: [o.snap1 ?? 0, o.snap2 ?? 0] }, out); return { back: c.back, front: c.front + rope }; },
    arm: { widths: sc([0.165, 0.175, 0.182, 0.185], z), cloth: () => sh, cuff: 0.06 * z, ...sleeve(sh, sh.l, (A, q) => { let s = ""; if (!old) { const L = [-1, -0.5, 0, 0.5, 1].map((v) => A(1.86, v)); if (L.every(Boolean)) s += `<path d="M${L.map((r) => `${f1(r.p[0])} ${f1(r.p[1])}`).join("L")}" stroke="${R}" stroke-width="${f1(Math.max(1.2, 0.013 * q.k * z))}" fill="none"/>`; } if (soil > 0) for (const [a, v, r] of [[1.55, 0.2, 0.09], [1.2, -0.3, 0.06], [1.72, -0.4, 0.05]]) { const p = A(a, v); if (p) s += `<ellipse cx="${f1(p.p[0])}" cy="${f1(p.p[1])}" rx="${f1(r * q.k * z)}" ry="${f1(r * 0.7 * q.k * z)}" fill="${sm1}" opacity="${f1(soil * 0.6)}"/>`; } return s; }) },
    leg: trousers(prop, { up: 0.3 * z, w: 0.4 * z, d: 0.31 * z, r: sc([0.235, 0.186, 0.19], z), hem: 0.76 }), legC: { f: tr.f, d: tr.d },
    legMarks: (q) => { const { G, k, w, a } = q, m = G.n, sd = a === "L" ? 1 : -1; let s = ""; const d = G.patch(-30 + 6 * sd, 30 + 6 * sd, m * 0.52, m * 0.66, 3); if (d) { s += `<path d="${d}" fill="${M.patch}" stroke="${INK}" stroke-width="${f1(w * 0.6)}" stroke-linejoin="round"/>`; const st = (f, i, f2, i2) => (G.seen(f, i) > 0.1 && G.seen(f2, i2) > 0.1 ? taperLine([G.pt(f, i), G.pt(f2, i2)], w * 0.55, { a: 0, b: 0 }) : ""); for (const u of [0.15, 0.5, 0.85]) s += st(-40 + 6 * sd, m * lerp(0.52, 0.66, u), -28 + 6 * sd, m * lerp(0.52, 0.66, u)) + st(20 + 6 * sd, m * lerp(0.52, 0.66, u), 32 + 6 * sd, m * lerp(0.52, 0.66, u)); } void k;
      if (soil > 0) { const e = G.patch(-46, 44, m * 0.68, m * 0.9, 4); if (e) s += `<path d="${e}" fill="${sm1}" opacity="${f1(0.5 * soil)}"/>`; } return s + folds(G, m, [[-50, 0.2, -30, 0.36], [52, 0.3, 34, 0.42], [30, 0.76, 22, 0.94], [-24, 0.8, -16, 0.98]], mixc(tr.d, INK, 0.35), w * 0.6) + folds(G, m, [[10, 0.12, 6, 0.4]], tr.l, w * 1.0); },
    legOver: ({ G, w }) => { const m = G.n; let s = ""; for (const f of [-62, -18, 22, 58, 130, -120, 175]) if (G.seen(f, m) > 0.12) { const a = G.pt(f - 7, m), b = G.pt(f + 7, m), c = G.pt(f + 1, m - 1.9); s += `<path d="M${f1(a[0])} ${f1(a[1] + w)}L${f1(c[0])} ${f1(c[1])}L${f1(b[0])} ${f1(b[1] + w)}Z" fill="${INK}"/>`; } return s; },
    foot: { w: 0.128 * z, h: 0.165 * z, ankle: 0.088 * z, shaft: 0.092 * z, up: 0.5, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: headOf("boy"),
  })); P.marksAt = out; return P;
}

export function makeFarmer(o = {}) {
  const M = LL.M, z = o.size ?? 1, SK = { f: M.fskin, s: M.fskinS, l: M.fskinL }, prop = grow(FARMER_PROP, z), sh = colour(M.sleeve, M.sleeveS, M.shirtL), ve = colour(mixc(M.vest, M.hat, 0.32), mixc(M.vestS, M.hatS, 0.3), mixc(M.vestL, M.hatL, 0.3)), dk = mixc(M.vestS, INK, 0.35), e = (v) => 1 + 34 * Math.max(0, (v - 0.4) / 0.6) ** 1.05, tr = colour(M.trousF, M.trousFS);
  return lean(person({
    id: o.id ?? "farmer", kind: "man", prop, handLen: 0.6 * z, headSize: z, skin: SK, hangOut: 0.21 * z, neckR: 0.21 * z, rings: ringsFor(prop, BODY.farmer, { w: z, d: z, n: 17 }), faces: faces(),
    top: { c: ve, extra: ({ S, k }) => [-1, 1].map((g) => { if (S.seen(g * 15, 0) < 0.1) return ""; const a = S.pt(g * 1.5, 0.2), c = S.pt(g * 32, 0.2), m = S.pt(g * 14, 0); return `M${f1(a[0])} ${f1(a[1])}L${f1(c[0])} ${f1(c[1])}L${f1(m[0])} ${f1(m[1] + 0.13 * k * z)}Z`; }).filter(Boolean), marks: (q) => { const { S, n, k, w } = q, at = (v) => v * n; let s = shade(S, n, M.vestS, 0.5) + jacket(q, { e, inner: { f: M.sleeve, d: M.sleeveS }, marks: () => vline(S, 0, at(0.44), n, mixc(M.sleeveS, INK, 0.35), w * 0.6) + [0.62, 0.78].map((v) => { if (S.seen(0, at(v)) < 0.2) return ""; const p = S.pt(3, at(v)); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.02 * k * z)}" fill="${M.shirtL}" stroke="${INK}" stroke-width="${f1(w * 0.4)}"/>`; }).join("") });
      s += buttons(q, S, -7, [0.06, 0.18, 0.3, 0.42].map(at), M.silver, 0.034 * z);
      for (const g of [-1, 1]) { s += solid(S, Array.from({ length: 8 }, (_, i) => [g * (e(0.42 + i / 7 * 0.58) + 3), at(0.42 + i / 7 * 0.58)]), M.vestL, w * 0.45); const y = at(0.17), L = [30, 38, 46, 54].map((f) => [g * f, y + 0.12 * n * 0.1]); if (L.every(([a, b]) => S.seen(a, b) > 0.1)) { const A = L.map(([a, b]) => S.pt(a, b)), B = L.map(([a, b]) => { const p = S.pt(a, b); return [p[0], p[1] + 0.055 * k * z]; }); s += `<path d="M${[...A, ...B.reverse()].map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z" fill="${mixc(M.vest, M.vestL, 0.35)}" stroke="${INK}" stroke-width="${f1(w * 0.6)}" stroke-linejoin="round"/>`; }
        s += folds(S, n, [[g * 60, 0.3, g * 48, 0.44], [g * 66, 0.1, g * 58, 0.24], [g * 22, 0.3, g * 16, 0.4, 0.8]], dk, w * 0.7) + folds(S, n, [[g * 40, 0.46, g * 36, 0.78]], M.vestL, w * 0.9); }
      return s + vline(S, 180, 0, n * 0.92, dk, w * 0.7) + folds(S, n, [[150, 0.1, 158, 0.34], [-150, 0.1, -158, 0.3], [140, 0.62, 152, 0.8], [-140, 0.62, -152, 0.8]], dk, w * 0.8) + folds(S, n, [[128, 0.3, 134, 0.7], [-128, 0.3, -134, 0.7]], M.vestL, w * 0.8); } },
    collar: (q) => { const c = stitched(q, sh, { h: 0.075 * z, gap: 24, wide: true, red: false, z: z * 1.1 }, {}); return c; },
    arm: { widths: sc([0.18, 0.188, 0.172, 0.13], z), cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, inside: () => "", over: { to: 1.12, widths: sc([0.285, 0.295, 0.28, 0.265], z), cloth: () => sh, cuff: 0.17 * z } },
    leg: trousers(prop, { up: 0.34 * z, w: 0.6 * z, d: 0.46 * z, r: sc([0.345, 0.285, 0.3], z), hem: 0.54 }), legC: { f: tr.f, d: tr.d }, sock: true,
    legMarks: ({ G, w }) => folds(G, G.n, [[-34, 0.24, -18, 0.42], [40, 0.36, 22, 0.52], [16, 0.12, 12, 0.34], [-20, 0.7, -12, 0.92], [28, 0.72, 20, 0.95]], mixc(M.trousF, M.hatL, 0.6), w * 0.7),
    foot: { w: 0.185 * z, h: 0.27 * z, ankle: 0.175 * z, shaft: 0.225 * z, up: 0.56, sole: M.hatS, col: () => ({ f: M.boot, d: mixc(M.boot, INK, 0.55) }), marks: ({ at, cam, k }) => { const L = (u0, v0, u1, v1, c, w) => { const a = cam.px(at(u0, v0)), b = cam.px(at(u1, v1)), m = cam.px(at((u0 + u1) / 2, (v0 + v1) / 2)); return brush([a, [m[0], m[1] + 0.02 * k], b].map((p) => p.slice(0, 2)), [0.004, w, 0.004].map((v) => v * k), c); }; return L(0.32, -0.7, 0.24, 0.2, mixc(M.boot, INK, 0.6), 0.024) + L(0.12, -0.6, 0.06, 0.5, mixc(M.boot, INK, 0.6), 0.022) + L(0.9, 0.35, 0.4, 0.45, M.bootL, 0.03); } },
    head: headOf("farmer"),
  }));
}

export function makeLittle(o = {}) {
  const M = LL.M, z = o.size ?? 1, SK = { f: M.lskin, s: M.lskinS, l: M.lskinL }, prop = grow(LITTLE_PROP, z), sh = colour(M.lshirt, M.lshirtS, M.shirtL), dk = mixc(M.lshirtS, INK, 0.3), so = colour(mixc(M.shorts, M.hat, 0.25), mixc(M.shortsS, M.hatS, 0.2));
  return lean(person({
    id: o.id ?? "little", kind: "child", prop, handLen: 0.35 * z, headSize: z, skin: SK, hangOut: 0.2 * z, neckR: 0.118 * z, rings: ringsFor(prop, BODY.little, { w: z, d: z, n: 15 }), faces: faces(),
    top: { c: sh, marks: (q) => { const { S, n, w } = q; let s = shade(S, n, sh.d, 0.4); const V = S.patch((v) => -0.6 - 8 * v ** 1.3, (v) => 0.6 + 8 * v ** 1.3, n * 0.7, n, 8); if (V) s += `<path d="${V}" fill="${mixc(SK.f, SK.s, 0.35)}"/>` + [-1, 1].map((g) => vline(S, (u) => g * (0.6 + 8 * u ** 1.3), n * 0.7, n, INK, w * 0.7)).join("");
      return s + folds(S, n, [[-34, 0.0, -28, 0.3], [30, 0.0, 26, 0.34], [-10, 0.02, -8, 0.24], [56, 0.02, 48, 0.3], [-58, 0.04, -50, 0.26], [44, 0.6, 32, 0.74], [-44, 0.6, -32, 0.74], [160, 0, 164, 0.4], [-150, 0, -156, 0.34]], dk, w * 0.6) + folds(S, n, [[-22, 0.04, -19, 0.4], [40, 0.04, 36, 0.3]], sh.l, w); } },
    collar: (q) => stitched(q, sh, { h: 0.085 * z, gap: 15, red: false, z }, {}),
    arm: { widths: sc([0.15, 0.155, 0.155, 0.15], z), cloth: () => sh, cuff: 0.05 * z, ...sleeve(sh, sh.l) },
    leg: { top: { h: prop.hip + 0.16 * z, w: 0.37 * z, d: 0.31 * z }, r: sc([0.205, 0.125, 0.098], z), hem: 1 }, legC: { f: SK.f, d: SK.s }, bareLegs: true, shorts: { c: so, from: 0, to: 0.64, skin: 0.4, wide: 1.3 },
    foot: { w: 0.112 * z, h: 0.155 * z, ankle: 0.088 * z, shaft: 0.092 * z, up: 0.4, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: headOf("little"),
  }));
}
export const MAKE = { boy: makeBoy, farmer: makeFarmer, little: makeLittle };

// Tailypo: THE THREE DOGS (C2, 23 Dec 2026): Calico after key-I1 (white, black over back and eyes, rust cheeks, eyebrows, shoulder and haunch, white blaze, chest, legs and tail tip) and the two brown hounds. The stock dog's skeleton (stock/animals/four.mjs) with its own coat, head and acting.
// ============================== USAGE ==============================
//   import * as DG from "./folklore/cast/tp-dogs.mjs";      TP.resetIds(); TP.mood(...) first. Pure in (t, numbers). x, y, k (px per cm), yaw = PL.VIEWS[..].dogs as they stand there (yaw 0 faces us, 90 screen right, 180 from behind; x, y = the ground under its middle).
//   DG.calico({ act, t, x, y, k, yaw, collar true, light, ... })        DG.hound(1 | 2, { ... })  (1 brown collar, 2 green)       -> { svg, back, front, at }
//      svg = shadow + dog. back = all but the head, front = head: shot 17 draws back, then Ada's near arm, then front (her far arm goes under back).
//      at: { crown (a hand lies here), nose, mouth, head, neck, collar (Pa's fist), tag, chest, back, paws [FL, FR, HL, HR], tail (tip) }
//      light: { from: -1 | 1 (screen side), col, a } default the cold snow light from the left; false = none.  collar: false from shot 25 on.  shadow: false in a crack or on snow you draw yourself.  tilt (deg we look down, 8).
//   ACTS (t = seconds since the shot began; every time below can be given again)
//      "growl"   1, 2   head low, lips up, tail stiff; bark: [s, ...] = barks at these times. lookYaw (picture direction of the head, default 40: at the thing over the bed)
//      "nose"    9b     sniffs, head stretched forward; scared: 1 = ears flat, head down (Calico in 9b)            see also noses()
//      "wont"    15c    stands, ears flat, stares at us, low growl; stepAt 1.0 = one step back
//      "lookUp"  16b    from behind, looks up over its shoulder; upAt 0.2, wagAt 0.7 = one wag
//      "hug"     17     sits, held round the neck, trembles, eyes up; lean deg (into her)
//      "pulled"  18a    four feet braced, pulled to the side it faces by the collar; tugs [s, ...] = each slides it `step` cm (14); struggle 0..1
//      "lookBack" 18b   stands in the door from behind; lookAt 0.5 = head comes round to us, ears up
//      "jump" | "lick" | "wag"   25a    jumps up (beat 0.9 s; reach 0..1), licks a face above it, dances and wags
//      "stop"    25b    runs in, stops dead at stopAt 0.55, sniffs, pawAt 0.95 paw up, tailAt 1.05 tail goes down. x, y, k = where it STOPS; far 170 cm it comes from
//      "pa"      27     stands (sit: true sits) under a hand; growlAt 1.9 = lips up a little, eyes to the bed
//      "stand"          still, breathing. every act: mod(pose, state) to change numbers by hand, headYaw / headUp (deg, added)
//   DG.noses({ x, y (middle of the crack, height of the upper nose), w (crack), h, k 9, t, scared }) -> svg: the two hounds' noses pushed through a door crack, already clipped to it (door and light are yours)
// ===================================================================
import * as TP from "../../legend-tp-look.mjs";
import { animal, shadow } from "../stock/animals/index.mjs";
import { drawFour } from "../stock/animals/four.mjs";
import { outline, curve, stroke, fill, clipTo, tuft, ease, D2R, mixPose, env } from "../stock/animals/kit.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, clamp, lerp, mix } = TP, hash = (i, s = 0) => { const v = Math.sin((i + 1) * 127.1 + (s + 1) * 311.7) * 43758.5453; return v - Math.floor(v); };
const n = (v) => Math.round(v * 10) / 10, len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) || 1e-6;

// ---------------------------------------------------------------- the brush
// a patch of fur: the outline cut into N locks (N is fixed, so nothing flickers when it turns)
function jag(P, N, amp, seed = 1, lean = 0.6) {
  const L = P.map((p, i) => len(p, P[(i + 1) % P.length])), S = L.reduce((a, b) => a + b, 0); let i = 0, r = 0, d = "", area = 0; P.forEach((p, j) => { const q = P[(j + 1) % P.length]; area += p[0] * q[1] - q[0] * p[1]; }); const sg = area > 0 ? 1 : -1;
  const at = (s) => { while (r + L[i] < s && i < P.length - 1) r += L[i++]; const u = clamp((s - r) / L[i]), a = P[i], b = P[(i + 1) % P.length], l = L[i]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), (b[1] - a[1]) / l * sg, -(b[0] - a[0]) / l * sg, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  for (let j = 0; j < N; j++) { const a = at((j + 0.24 * hash(j, seed)) / N * S), h = amp * (0.45 + 0.75 * hash(j, seed + 3)), b = at((j + 0.55 + 0.2 * hash(j, seed + 7)) / N * S), tip = [b[0] + b[2] * h + b[4] * h * lean, b[1] + b[3] * h + b[5] * h * lean]; d += `${j ? "L" : "M"}${n(a[0] - a[2] * h * 0.15)} ${n(a[1] - a[3] * h * 0.15)}Q${n((a[0] + b[0]) / 2 + b[2] * h * 0.5)} ${n((a[1] + b[1]) / 2 + b[3] * h * 0.5)} ${n(tip[0])} ${n(tip[1])}`; }
  return d + "Z";
}
const lock = (a, b, w, bend = 0.12) => { const dx = b[0] - a[0], dy = b[1] - a[1], c = [(a[0] + b[0]) / 2 - dy * bend, (a[1] + b[1]) / 2 + dx * bend], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2; return `M${n(a[0])} ${n(a[1])}Q${n(c[0] + nx)} ${n(c[1] + ny)} ${n(b[0])} ${n(b[1])}Q${n(c[0] - nx)} ${n(c[1] - ny)} ${n(a[0])} ${n(a[1])}Z`; };
const rimOf = (d, dx, dy, col, a) => `<path transform="translate(${n(dx)} ${n(dy)})" fill-rule="evenodd" d="M-6000 -6000H9000V9000H-6000Z${d}" fill="${col}" opacity="${a}"/>`;
const ell = (c, rx, ry, col, a = 1, rot = 0) => `<ellipse cx="${n(c[0])}" cy="${n(c[1])}" rx="${n(rx)}" ry="${n(ry)}" fill="${col}"${a < 1 ? ` opacity="${a}"` : ""}${rot ? ` transform="rotate(${n(rot)} ${n(c[0])} ${n(c[1])})"` : ""}/>`;

// ---------------------------------------------------------------- coats. A patch lies on the round trunk: points [u 0 hip .. 1 chest, degrees from the spine]
const COATS = {
  calico: {
    black: [[-0.34, 0], [-0.3, 48], [-0.14, 78], [0.04, 70], [0.2, 52], [0.33, 66], [0.46, 94], [0.62, 104], [0.76, 88], [0.86, 62], [1.0, 52], [1.12, 44], [1.3, 24], [1.3, 0]],
    rust: [[[-0.34, 44], [-0.36, 104], [-0.22, 140], [-0.06, 132], [0.06, 108], [0.06, 66], [-0.12, 70]], [[0.8, 74], [0.72, 98], [0.76, 126], [0.88, 138], [1.0, 118], [1.12, 84], [1.12, 40], [0.92, 50]]],
  },
  hound: { black: [[-0.34, 0], [-0.32, 40], [-0.05, 62], [0.2, 54], [0.5, 70], [0.74, 62], [0.95, 48], [1.3, 30], [1.3, 0]], rust: [] },
};
const ringAt = (B, u) => { let i = 0; while (i < B.length - 2 && B[i + 1][0] < u) i++; const a = B[i], b = B[i + 1], v = clamp((u - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], v), lerp(a[2], b[2], v), lerp(a[3], b[3], v)]; };
const inPoly = (p, P) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > p[1]) !== (P[j][1] > p[1]) && p[0] < (P[j][0] - P[i][0]) * (p[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; };
function painter(who, tone) {
  const cal = who === "calico", K = cal ? COATS.calico : COATS.hound, BODY = [[-0.2, 2.5, 6.6, 6], [0, 0, 9.8, 8.4], [0.3, 0.3, 9, 7.8], [0.62, -1.6, 11.4, 9.2], [0.92, -2.2, 12, 9.2], [1.12, -1, 9, 7.4]];
  const surf = (X, u, a, z, push = 1) => { const [v, r, rz] = ringAt(BODY, u), g = a * D2R, N = X.V.N([0, Math.cos(g), z * Math.sin(g)]), q = N[2] < 0.12 ? 1.35 : 1, c = X.T(u, v + X.arch(u) + r * Math.cos(g) * q * push); return [...X.V.P([c[0], c[1], z * rz * Math.sin(g) * q * push]), N[2]]; };
  const sides = (X) => [1, -1].filter((z) => X.V.N([0, 0.35, z * 0.94])[2] > -0.05);
  const patch = (X, L, col, N, amp, seed) => sides(X).map((z) => { const P = L.map(([u, a], i) => surf(X, u, a, z, a ? 1 : 1.15)); return fill(jag(P, N, amp * X.k, seed + (z > 0 ? 9 : 0)), col); }).join("");
  const blk = () => tone.dark, dk = () => mix(tone.dark, E.ink, 0.45);
  const coat = (X) => K.rust.map((L, i) => patch(X, L, tone.rust, 22, 1.1, 4 + i)).join("") + patch(X, K.black, blk(), 46, 1.25, 1);
  const shade = (X) => fill(curve(outline(X.V, X.body, { off: { x: 0.12 * X.lx, y: 0.66, r: 0.7 } }), 0.5), E.ink, 0.2) + fill(curve(outline(X.V, X.body, { off: { x: 0.2 * X.lx, y: -0.8, r: 0.42 } }), 0.5), M.cold, 0.13);
  const P = {
    trunk: (X) => coat(X) + shade(X),
    leg: (X) => { const N = X.l.nodes, V = X.V, sh = (a) => fill(curve(outline(V, N, { m: 3, off: { x: -0.62 * X.lx, y: 0.1, r: 0.72 } }), 0.5), E.ink, a); let m = "";
      if (cal) { if (!X.far) { const L = X.l.f ? [[...N[0].slice(0, 3), N[0][3] * 0.8, N[0][4] * 0.8], [...N[1].slice(0, 3), N[1][3] * 0.62, N[1][4] * 0.62]] : [[...N[0].slice(0, 3), N[0][3] * 0.9, N[0][4] * 0.9], [...N[1].slice(0, 3), N[1][3] * 0.8, N[1][4] * 0.8], [...N[1].map((v, i) => lerp(v, N[2][i], 0.55)).slice(0, 3), N[1][3] * 0.36, N[1][4] * 0.36]]; m += fill(jag(outline(V, L, { off: { x: X.l.f ? 0.25 : -0.34 * Math.sign(V.s || 1), y: -0.1, r: 0.86 } }), 20, 1.1 * X.k, 13 + X.l.i), tone.rust) + coat(X); m += sh(0.13); } }
      else { if (!X.far) m += coat(X); const S = N.slice(-3).map((v) => [v[0], v[1], v[2], v[3] * 1.3, v[4] * 1.3]); m += fill(jag(outline(V, S), 18, 0.9 * X.k, 5 + X.l.i), X.far ? mix(tone.light, E.ink, 0.3) : tone.light) + fill(curve(outline(V, X.l.pw.map((v) => [v[0], v[1], v[2], v[3] * 1.1, v[4] * 1.1])), 0.5), X.far ? mix(tone.light, E.ink, 0.3) : tone.light) + sh(0.16); }
      if (X.far) m += sh(0.1); return m + rimOf(curve(X.l.poly, 0.55), -tone.side * X.k * 0.34, X.k * 0.05, tone.rim, X.far ? 0.35 : 0.6); },
    neck: (X) => { const nk = X.neck, f = (v, dx, dy, r) => [v[0] + dx, v[1] + dy, v[2], v[3] * r, v[4] * r], a = X.p.neckA * D2R, bx = -Math.sin(a), by = Math.cos(a), N = [[...X.T(1.0, 6), 0, 8.4, 8], f(nk[1], bx * 4.4, by * 4.4, 0.92), f(nk[2], bx * 4.6, by * 4.6, 1)];
      const thr = cal ? "" : fill(jag(outline(X.V, [f(nk[0], -bx * 6 + 4, -by * 6, 0.62), f(nk[1], -bx * 5, -by * 5, 0.5), f(nk[2], -bx * 4, -by * 4, 0.6)]), 22, 1.1 * X.k, 8), tone.light);
      return (cal ? fill(jag(outline(X.V, [f(nk[1], bx * 1.6, by * 1.6, 0.86), f(nk[2], bx * 1.6, by * 1.6, 1.05)]), 22, 1.3 * X.k, 6), tone.rust) : "") + fill(jag(outline(X.V, N), 28, 1.3 * X.k, 3), blk()) + thr + fill(curve(outline(X.V, nk.slice(1), { off: { x: -0.35 * X.lx, y: 0.3, r: 0.72 } }), 0.5), E.ink, 0.12) + rimOf(curve(outline(X.V, nk), 0.5), -tone.side * X.k * 0.4, X.k * 0.12, tone.rim, 0.6); },
    tail: (X) => { const t = X.tn, w = (a, r) => t.slice(a).map((v) => [v[0], v[1], v[2], v[3] * r, v[3] * r]); return (cal ? fill(jag(outline(X.V, w(0, 1.7)), 24, 0.5 * X.k, 2), blk()) + fill(jag(outline(X.V, w(3, 1.6)), 20, 1.1 * X.k, 3), tone.rust) + fill(jag(outline(X.V, w(4, 1.8)), 18, 1.2 * X.k, 4), M.dogW) : fill(jag(outline(X.V, w(0, 1.7)), 24, 0.5 * X.k, 2), blk()) + fill(jag(outline(X.V, w(5, 1.7)), 14, 0.9 * X.k, 3), tone.light)) + fill(curve(outline(X.V, t, { m: 3, off: { x: 0.1, y: 0.55, r: 0.75 } }), 0.4), E.ink, 0.16); },
    // locks of fur on the finished trunk: they sit on the body, so they travel with it
    over: (X, all) => { const N = X.k < 5 ? 20 : X.k < 10 ? 44 : 78, on = { d: "", w: "" }; for (const z of sides(X)) for (let i = 0; i < N; i++) { const u = lerp(-0.2, 1.08, hash(i, 21)), a = lerp(6, 104, hash(i, 33 + z)), q = surf(X, u, a, z); if (q[3] < 0.18) continue; const l = lerp(0.09, 0.2, hash(i, 41)) , e = surf(X, u - l, a + 16 * hash(i, 45), z); on[inPoly([u, a], K.black) ? "d" : "w"] += lock(q, e, X.k * lerp(0.3, 0.62, hash(i, 51))); }
      return clipTo(all, fill(on.d, mix(tone.dark, M.cold, 0.34), 0.75) + fill(on.w, cal ? M.dogWD : tone.dark, cal ? 0.6 : 0.5)); },
    collar: (X) => ruff(X, cal, tone) + (tone.coll ? collarOf(X, tone) : ""),
    head: (X) => (cal ? calicoHead : houndHead)(X, tone), face: (X) => face(X, tone, cal), ear: (X) => ear(X, tone, cal),
  };
  return P;
}
// cheek and neck fur that stands out behind the jaw, under the head
function ruff(X, cal, tone) {
  const L = [], q = (v) => X.V.P(X.G(v)); if (!cal) return ""; const w = clamp(1.7 + X.k * 0.32, 2, 7);
  for (const z of [1, -1]) for (const [i, [x, y, zz, l, a]] of [[1.8, -3.6, 5, 4.6, 0], [0, -5, 4.2, 5.2, 14], [-2.6, -4.4, 4.6, 5, -8], [3.4, -5, 2.6, 4, 26]].entries()) { const p = q([x, y, zz * z]), c = q([x + 3, y + 4, 0]), an = Math.atan2(p[1] - c[1], p[0] - c[0]) / D2R; L.push([p, lerp(an, 90, 0.45) + a * (p[0] > c[0] ? -0.4 : 0.4), l * X.k * (0.8 + 0.3 * hash(i, z + 4)), X.k * 1.9]); }
  const d = L.map(([p, a, l, wd]) => tuft(p, a, l, wd, 0.16)); return `<path d="${d.join("")}" fill="none" stroke="${E.ink}" stroke-width="${n(w * 1.5)}" stroke-linejoin="round"/>` + d.map((s, i) => fill(s, i % 4 < 1 ? tone.rust : i % 4 === 2 ? tone.dark : i % 2 ? M.dogW : mix(M.dogW, M.dogWD, 0.6))).join("");
}
// the leather collar: a real ring round the neck, its near half drawn, buckle on the side, tag at the throat
function collarOf(X, tone) {
  const { V, H, k } = X, nb = [X.nb[0], X.nb[1], 0], ax = H.map((v, i) => v - nb[i]), l = Math.hypot(...ax), A = ax.map((v) => v / l), c = nb.map((v, i) => lerp(v, H[i], 0.5)), e1 = [-A[1], A[0], 0].map((v, _, a) => v / Math.hypot(...a)), e2 = [A[1] * e1[2] - A[2] * e1[1], A[2] * e1[0] - A[0] * e1[2], A[0] * e1[1] - A[1] * e1[0]], R = [7.7, 7.1], b = 1.45, w = clamp(1.7 + k * 0.32, 2, 7);
  const pt = (g, e = 0, q = 1) => V.P([0, 1, 2].map((i) => c[i] + (e1[i] * Math.cos(g) * R[0] + e2[i] * Math.sin(g) * R[1]) * q + A[i] * e)).slice(0, 2), nz = (g) => V.N(e1.map((v, i) => v * Math.cos(g) + e2[i] * Math.sin(g)))[2], g0 = Math.atan2(V.N(e2)[2], V.N(e1)[2]), G = Array.from({ length: 17 }, (_, i) => g0 + (i / 16 - 0.5) * Math.PI * 1.02), wob = (g) => b * (1 + 0.07 * Math.sin(g * 5 + 1));
  const d = curve([...G.map((g) => pt(g, wob(g))), ...G.slice().reverse().map((g) => pt(g, -wob(g)))], 0.4), col = tone.coll, st = (e) => stroke(G.slice(1, -1).map((g) => pt(g, e * wob(g))), mix(col, E.flameL, 0.42), Math.max(1.1, k * 0.13), 0.85).replace("/>", ` stroke-dasharray="${n(k * 0.55)} ${n(k * 0.45)}"/>`);
  let o = `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${n(w * 1.7)}" stroke-linejoin="round"/>` + fill(d, col) + clipTo([d], stroke(G.map((g) => pt(g, -0.8 * wob(g))), mix(col, E.ink, 0.45), k * 0.9, 0.7) + stroke(G.map((g) => pt(g, 0.95 * wob(g))), mix(col, M.lit, 0.4), k * 0.4, 0.7)) + (k > 5 ? st(0.55) + st(-0.55) : "");
  const gb = g0 + (V.s >= 0 ? 0.42 : -0.42), bq = (q, e) => [pt(gb - q, e), pt(gb + q, e), pt(gb + q, -e), pt(gb - q, -e)], pl = (L) => "M" + L.map((p) => `${n(p[0])} ${n(p[1])}`).join("L") + "Z";
  if (Math.abs(V.c) < 0.96) o += `<path d="${pl(bq(0.27, b * 1.3))}${pl(bq(0.13, b * 0.7))}" fill-rule="evenodd" fill="${M.buckle}" stroke="${E.ink}" stroke-width="${n(w * 0.6)}" stroke-linejoin="round"/>` + stroke([pt(gb + 0.22, 0), pt(gb - 0.2, 0)], M.buckle, k * 0.36);
  const gt = Math.PI, tg = pt(gt, -0.2, 1.03), vis = nz(gt); if (vis > -0.25) { const r = 2.1 * k, sw = (X.p.wag ?? 0) * 0.006, F = ([a, bb]) => [tg[0] + a * r + bb * r * sw, tg[1] + bb * r], td = curve([[-0.2, 0.2], [0.24, 0.2], [0.66, 0.6], [0.62, 1.2], [0.1, 1.55], [-0.5, 1.36], [-0.7, 0.86], [-0.52, 0.42]].map(F), 0.5); o += `<path d="M${F([0, -0.15]).map(n).join(" ")}L${F([0.02, 0.42]).map(n).join(" ")}" stroke="${E.ink}" stroke-width="${n(w * 1.1 + k * 0.4)}" stroke-linecap="round"/><path d="M${F([0, -0.1]).map(n).join(" ")}L${F([0.02, 0.36]).map(n).join(" ")}" stroke="${M.ironL}" stroke-width="${n(k * 0.4)}" stroke-linecap="round"/>` + `<path d="${td}" fill="${M.buckle}" stroke="${E.ink}" stroke-width="${n(w * 0.8)}"/>` + stroke([[-0.42, 0.72], [-0.12, 0.46], [0.2, 0.46]].map(F), E.glint, k * 0.25, 0.85) + stroke([[-0.26, 1.04], [0.28, 0.9]].map(F), mix(M.buckle, E.ink, 0.6), k * 0.34); }
  return o;
}

// ================================================================ HEADS (cm in the head's frame: X to the nose, Y up, Z its left)
const both = (X, d, f) => [1, -1].map((z) => (X.Nn([d[0], d[1], d[2] * z])[2] > -0.12 ? f(z) : "")).join("");
function calicoHead(X, tone) {
  const { V, W2, gn, k, headBack } = X, P = (L, N, amp, seed, col, a = 1) => fill(jag(X.outline(W2, gn(L)), N, amp * k, seed), col, a), dk = tone.dark;
  let m = `<rect x="-9000" y="-9000" width="29999" height="29999" fill="${dk}"/>`; if (!headBack) {
    m += fill(curve(X.outline(W2, gn([[-2, 5.2, 0, 2.6, 4.6], [3, 5.4, 0, 2, 3.6]])), 0.5), M.cold, 0.13);
    m += both(X, [0.35, -0.3, 0.9], (z) => P([[7.4, -1.4, 4.1 * z, 2], [4.6, -3.4, 5 * z, 3], [1.2, -5, 4.8 * z, 3.4]], 20, 0.9, 5, tone.rust));
    m += P([[0.5, -7.6, 0, 3, 6], [6, -5.6, 0, 2.6, 5]], 22, 0.9, 8, M.dogW);
    m += P([[8.4, -3.2, 0, 3, 3.9], [11.5, -2.4, 0, 3.6, 3.5], [16.5, -2, 0, 3.6, 3.2]], 26, 0.55, 2, M.dogW);
    m += P([[11, 0.2, 0, 2.5, 2.3], [7.6, 3, 0, 1.7, 1.5], [4.2, 5.7, 0, 1.4, 1.15], [0.4, 6.9, 0, 1, 0.7]], 26, 0.42, 7, M.dogW);
    m += both(X, [0.72, 0.5, 0.5], (z) => P([[7.1, 4, 2.5 * z, 0.85, 0.7], [6, 4.6, 3.8 * z, 0.8, 0.8]], 10, 0.45, 3, tone.rust));
    m += fill(curve(X.outline(W2, gn([[4, -5.4, 0, 2.6, 4.6], [10, -5, 0, 2, 3.2], [15.6, -4.4, 0, 1.6, 2.4]])), 0.5), M.dogWD, 0.6);
    m += both(X, [0.1, 0.1, 1], (z) => fill([[9.6, 0.4, 2.7, -2.4, -0.7, 0.5], [2.6, -2.4, 6, -2.6, -1.6, 0], [1.4, -4.4, 5.8, -2.4, -1.6, 0], [4.2, -4.2, 5.2, -2.4, -1.4, 0], [3.4, 1.4, 5.4, -2.6, -0.4, 0.4], [1.4, 3.4, 5, -2.6, 0.2, 0.4], [0.6, 0.6, 6.2, -2.8, -1, 0.2]].map(([x, y, c, a, b, e]) => lock(V.P(X.G([x, y, c * z])), V.P(X.G([x + a, y + b, (c + e) * z])), k * 0.55)).join(""), mix(tone.dark, M.cold, 0.3), 0.55));
  } else m += fill([...Array(9)].map((_, i) => { const y = lerp(5, -3, hash(i, 2)), z = lerp(-4.6, 4.6, (i + 0.5) / 9); return lock(V.P(X.G([-3, y, z])), V.P(X.G([-4.4, y - 3, z * 1.1])), k * 0.55); }).join(""), mix(tone.dark, M.cold, 0.32), 0.7);
  return m + rimOf(X.D, -tone.side * k * 0.42, k * 0.3, tone.rim, 0.75);
}
function houndHead(X, tone) {
  const { V, W2, gn, k, headBack } = X, P = (L, N, amp, seed, col, a = 1) => fill(jag(X.outline(W2, gn(L)), N, amp * k, seed), col, a); let m = "";
  m += P([[-3, 3.4, 0, 4.6, 5.6], [2.4, 5, 0, 2.6, 3.8], [6.4, 4.2, 0, 1.2, 1.4]], 26, 0.7, 2, tone.dark, 0.8);
  if (!headBack) { m += P([[8, -4, 0, 2.6, 3.6], [11.5, -2.8, 0, 3, 3.1], [16, -2.2, 0, 3.2, 2.9]], 24, 0.5, 4, tone.muzzle); m += both(X, [0.72, 0.5, 0.5], (z) => P([[7, 4.3, 2.4 * z, 0.75, 0.6], [6, 4.8, 3.5 * z, 0.6, 0.6]], 9, 0.35, 3, tone.light, 0.8)); m += both(X, [0.2, -0.4, 0.9], (z) => P([[4, -4.6, 4.4 * z, 2.2], [0, -6, 3.8 * z, 2.6]], 16, 0.8, 5, tone.light, 0.6));
    m += fill(curve(X.outline(W2, gn([[4, -5.4, 0, 2.6, 4.6], [10, -5, 0, 2, 3.2], [15.6, -4.4, 0, 1.6, 2.4]])), 0.5), E.ink, 0.2) + both(X, [0.1, 0.1, 1], (z) => fill([[2.6, -2.4, 6], [4.4, -4, 5], [3.4, 1.4, 5.4]].map(([x, y, c]) => lock(V.P(X.G([x, y, c * z])), V.P(X.G([x - 2.5, y - 1.2, c * z])), k * 0.5)).join(""), tone.dark, 0.5)); }
  return m + rimOf(X.D, -tone.side * k * 0.42, k * 0.3, tone.rim, 0.7);
}
function ear(X, tone, cal) {
  const { G, V, p, s, sd, k, w } = X, e = clamp(p.ear + (s.earFlick?.[sd > 0 ? 0 : 1] ?? 0) * 0.4), up = clamp(-p.ear * 2), sw = p.earSw ?? 0, L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), P = (v) => V.P(G([v[0], v[1], v[2] * sd])).slice(0, 2);
  const K = cal ? [[[2.8, 5.4, 2.2], [0.4, 5.2, 2.6]], [[2.9, 7.4 + 1.6 * up, 4.6], [-1.6, 6, 4.6]], [[3.6, 5.8 + 1.6 * up, 7.4], [-4.4, 5.6, 6.6]], [[4.6, 2.6 + up, 9 + sw], [-7.4, 3.4, 7.6]], [[4, -0.6 + 1.2 * up, 9.4 + sw * 1.5], [-9.8, 1, 7.6]], [[1.4, 0.6 + up, 9 + sw], [-8, -0.6, 7.2]], [[-1.4, 3.6 + up, 7.8], [-5.4, 0.8, 7]], [[-2.4, 5, 5.2], [-3, 3, 6]]]
    : [[[2.2, 5, 3], [0.6, 4.8, 3.2]], [[3.6, 3.4, 6.4], [0.6, 3.6, 6.2]], [[4.2, -2 , 8 + sw * 0.6], [-1.6, -2, 7.6]], [[3.6, -8, 8 + sw * 1.3], [-4.6, -7.4, 7]], [[1, -11, 7.6 + sw * 1.7], [-7.4, -9.6, 6.6]], [[-2, -8.6, 7.4 + sw * 1.4], [-8, -7, 6.8]], [[-3.6, -2.6, 7.2 + sw * 0.6], [-6, -1.6, 7]], [[-2.8, 3.4, 5.4], [-3, 3, 5.6]]];
  const pts = K.map(([a, b]) => L3(a, b, e)), q = pts.map(P), d = curve(q, 0.5), c = tone.ear, r = k * 0.4;
  const sh = (dx, dy) => curve(q.map((v) => [v[0] + dx, v[1] + dy]), 0.5); let m = fill(sh(-X.X.lx * r * 1.3, r * 3.4), mix(c, E.ink, 0.5), 0.75), f = "";
  for (let i = 0; i < (k > 5 ? 9 : 4); i++) { const u = (i + 0.5) / 9, a = L3(pts[1], pts[7], u), b = L3(pts[3], pts[5], u), g = 0.15 + 0.5 * hash(i, 3), h = g + 0.3; f += lock(P(L3(a, b, g)), P(L3(a, b, h)), k * 0.45); } m += fill(f, mix(c, M.cold, 0.32), 0.6);
  if (cal) m += stroke([1, 2].map((i) => q[i]).concat([q[7]]).map((v, i) => [v[0], v[1] + r * 0.6]), mix(c, M.cold, 0.3), k * 0.4, 0);
  return { d, svg: `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${n(w * 1.9)}" stroke-linejoin="round"/>` + fill(d, c) + clipTo([d], m + rimOf(d, -tone.side * r * 0.95, r * 0.8, tone.rim, 0.7)) };
}
// eyes with light in them, a wet nose, lips that lift, whiskers
function face(X, tone, cal) {
  const { G, V, Nn, p, s, h, k, w, hs, jaw } = X, K = k * hs, f = (v) => V.P(G(v)).slice(0, 2), fine = k > 7, nz = Nn([1, 0, 0]), up = Nn([0, 1, 0]), roll = Math.atan2(up[0], -up[1]) / D2R, g = clamp(p.snarl ?? 0), dark = mix(tone.dark, E.ink, 0.6); let o = "";
  // muzzle folds
  if (g > 0.1) for (const z of [1, -1]) if (Nn([0.5, 0.5, z * 0.7])[2] > 0) o += [[13.4, 0.2, 1.4, 12.4, -1, 2.7], [11.8, 0.7, 1.4, 10.8, -0.9, 2.9], [10.2, 1.2, 1.3, 9.2, -0.5, 3]].map((q) => stroke([f([q[0], q[1], q[2] * 0.4 * z]), f([(q[0] + q[3]) / 2 + 0.5, (q[1] + q[4]) / 2 + 0.3, (q[2] + q[5]) / 2 * z]), f([q[3], q[4], q[5] * z])], mix(cal ? M.dogWD : tone.muzzle, E.ink, 0.45), w * 0.6, 0.85 * g)).join("");
  for (const z of [1, -1]) {
    const seen = Nn([0.25, -0.1, z * 0.9])[2] > 0.02; if (!seen) continue;
    const LP = [[15.6, -3.2, 0.3], [13.4, -4.3, 2.1], [10.6, -4.6, 3], [7.8, -4.2, 3.7], [5.2, -2.7, 4.6]], lift = [0.5, 1.9, 1.5, 1.2, 0.5], line = LP.map(([x, y, q], i) => [x, y + lift[i] * g, q * z]);
    if (g > 0.12) { const low = LP.map(([x, y, q], i) => [x, y - [0.1, 0.5, 0.6, 0.6, 0][i] * g, q * z * 0.97]), d = curve([...line, ...low.reverse()].map(f), 0.45), gum = mix(M.gum, M.lip, 0.45); o += fill(d, mix(M.mouthIn, M.gum, 0.4)) + stroke(line.map(([x, y, q]) => f([x, y - 0.35 * g, q])), gum, K * 0.75 * g, 1);
      const T = [[14.6, 1, 0.42, 0.7], [13.2, 2.5, 0.62, 1.75], [11.6, 1, 0.5, 2.5], [10.5, 1.1, 0.55, 2.8], [9.3, 1.3, 0.62, 3.2], [8, 1, 0.6, 3.6]], yl = (x) => { let i = 0; while (i < line.length - 2 && line[i + 1][0] > x) i++; const u = (line[i][0] - x) / (line[i][0] - line[i + 1][0]); return lerp(line[i][1], line[i + 1][1], u); };
      for (const [x, l, r, q] of T) { const y = yl(x) - 0.35 * g, L = l * g, a = f([x + r, y, q * z]), b = f([x - r, y, q * z]), t = f([x - r * 0.25, y - L, q * z * 1.02]), m1 = f([x + r * 0.7, y - L * 0.55, q * z]), m2 = f([x - r * 0.75, y - L * 0.45, q * z]); o += `<path d="M${a.map(n).join(" ")}Q${m1.map(n).join(" ")} ${t.map(n).join(" ")}Q${m2.map(n).join(" ")} ${b.map(n).join(" ")}Z" fill="${mix(M.tooth, E.white, 0.55)}" stroke="${E.ink}" stroke-width="${n(w * 0.4)}" stroke-linejoin="round"/>`; } }
    o += stroke(line.map(f), E.ink, w * (fine ? 0.95 : 0.8)); if (g < 0.5) { const a = f(LP[4].map((v, i) => (i === 2 ? v * z : v))); o += stroke([a, f([4.4, -3 - 0.6 * g, 4.7 * z])], E.ink, w * 0.7, 0.8 * (1 - g), false); }
  }
  // eyes
  for (const z of [1, -1]) {
    const N = Nn([h.eyeN[0], h.eyeN[1], h.eyeN[2] * z]); if (N[2] < 0.06) continue; const ey = [h.eye[0] - 0.2, h.eye[1], h.eye[2] * z], c = f(ey), inn = f([ey[0] + 1.6, ey[1] - 0.2, ey[2] * 0.5]), sg = Math.sign((inn[0] - c[0]) * Math.cos(roll * D2R) + (inn[1] - c[1]) * Math.sin(roll * D2R)) || 1, sq = lerp(0.4, 1, clamp(N[2] * 1.2)), wd = clamp(p.wide ?? 0), r = 1.42 * K, rx = r * sq * 1.08, ry = r * (0.9 + 0.13 * wd), lid = clamp(Math.max(p.lid ?? 0, s.blink ?? 0)), lk = p.look ?? [0, 0], sad = p.sad ?? 0;
    const inY = 0.3 - 0.55 * sad + 0.2 * g, topIn = -0.62 - 0.45 * sad + 0.62 * g, topOut = -0.95 + 0.35 * sad, Q = ([a, b]) => `${n(a * rx * sg)} ${n(b * ry)}`, alm = `M${Q([1.18, inY + 0.12])}C${Q([0.85, topIn])} ${Q([0.2, topIn - 0.38])} ${Q([-0.3, topOut])}C${Q([-0.85, topOut + 0.2])} ${Q([-1.1, -0.35])} ${Q([-1.12, 0.05])}C${Q([-0.8, 0.8])} ${Q([-0.1, 1.05])} ${Q([0.45, 0.86])}C${Q([0.8, 0.72])} ${Q([1, 0.5])} ${Q([1.18, inY + 0.12])}Z`;
    let e; if (lid > 0.8) e = `<path d="M${Q([1.1, 0.3])}Q${Q([0, 1.1])} ${Q([-1.1, 0.1])}" fill="none" stroke="${E.ink}" stroke-width="${n(w * 1.5)}" stroke-linecap="round"/><path d="M${Q([0.9, 0])}Q${Q([0, 0.7])} ${Q([-0.9, -0.15])}" fill="none" stroke="${mix(tone.dark, M.cold, 0.35)}" stroke-width="${n(w * 0.5)}" stroke-linecap="round"/>`;
    else { const ix = (lk[0] * 0.34 + nz[0] * 0.1) * rx, iy = lk[1] * ry * 0.34 + ry * 0.02, ir = ry * lerp(0.94, 0.8, wd), pr = ir * lerp(0.6, 0.42, g), iris = tone.iris, id = TP.uid("e");
      e = `<path d="${alm}" fill="none" stroke="${mix(tone.dark, M.cold, cal ? 0.3 : 0.18)}" stroke-width="${n(w * 1.7 + K * 0.34)}" stroke-linejoin="round" opacity=".85"/><path d="${alm}" fill="${mix(E.white, M.dogWD, 0.22)}" stroke="${E.ink}" stroke-width="${n(w * 1.25)}" stroke-linejoin="round"/><clipPath id="${id}"><path d="${alm}"/></clipPath><g clip-path="url(#${id})">` + ell([ix, iy], ir * lerp(0.75, 1, sq), ir, mix(iris, E.ink, 0.55)) + ell([ix, iy + ir * 0.04], ir * 0.86 * lerp(0.75, 1, sq), ir * 0.86, iris) + ell([ix + ir * 0.1, iy + ir * 0.4], ir * 0.56 * sq, ir * 0.34, mix(iris, E.flameL, 0.45), 0.8) + ell([ix, iy], pr * lerp(0.8, 1, sq), pr, E.pin) + `<path d="M${Q([1.3, -1.6])}L${Q([1.3, topIn + 0.25 * inY])}Q${Q([0, topIn + 0.1])} ${Q([-1.3, topOut + 0.55])}L${Q([-1.3, -1.6])}Z" fill="${E.ink}" opacity=".32"/>` + ell([ix - ir * 0.3 * (tone.side < 0 ? 1 : -1) * 1, iy - ir * 0.34], ir * 0.27, ir * 0.24, E.glint) + ell([ix + ir * 0.34 * (tone.side < 0 ? 1 : -1), iy + ir * 0.36], ir * 0.12, ir * 0.1, E.glint, 0.85) + (p.tear ? ell([ix, ry * 0.78], rx * 0.8, ry * 0.16, E.tear, 0.8) : "") + (lid > 0.02 ? `<path d="M${n(-rx * 1.6)} ${n(-ry * 1.8)}H${n(rx * 1.6)}V${n(ry * (-1.1 + 2.2 * lid))}Q0 ${n(ry * (-0.9 + 2.3 * lid))} ${n(-rx * 1.6)} ${n(ry * (-1.1 + 2.2 * lid))}Z" fill="${tone.lid}" stroke="${E.ink}" stroke-width="${n(w * 0.8)}"/>` : "") + "</g>"; }
    o += `<g transform="translate(${n(c[0])} ${n(c[1])}) rotate(${n(roll)})">${e}</g>`;
    if (fine) { const b = (x, y, q) => f([x, y, q * z]); o += stroke([b(8.4, 3.5 + 1.1 * sad - 1.3 * g, 1.5), b(7.4, 4.3 + 0.2 * sad - 0.4 * g, 2.7), b(5.4, 4.2, 4.6)], cal ? mix(tone.dark, E.ink, 0.5) : mix(tone.dark, E.ink, 0.3), w * 0.8, 0.75); }
  }
  // nose
  if (nz[2] > -0.4) { const c = f([h.nose[0], h.nose[1] + 0.15 * g, 0]), rx = 1.95 * K * lerp(0.7, 1, clamp(nz[2])), ry = 1.6 * K, sx = clamp(nz[0], -1, 1), d = `M${n(-rx * 0.96)} ${n(-ry * 0.42)}C${n(-rx * 0.86)} ${n(-ry * 1.08)} ${n(-rx * 0.3)} ${n(-ry * 1.12)} ${n(sx * rx * 0.1)} ${n(-ry * 1.02)}C${n(rx * 0.4)} ${n(-ry * 1.12)} ${n(rx * 0.92)} ${n(-ry * 1.02)} ${n(rx * 0.98)} ${n(-ry * 0.34)}C${n(rx * 1.02)} ${n(ry * 0.3)} ${n(rx * 0.5)} ${n(ry * 0.5)} ${n(rx * 0.2)} ${n(ry * 0.98)}Q${n(sx * rx * 0.12)} ${n(ry * 1.16)} ${n(-rx * 0.18)} ${n(ry * 0.98)}C${n(-rx * 0.5)} ${n(ry * 0.5)} ${n(-rx * 1.04)} ${n(ry * 0.26)} ${n(-rx * 0.96)} ${n(-ry * 0.42)}Z`, no = mix(E.ink, M.gum, 0.22), fl = 1 + 0.25 * (p.sniff ?? 0);
    const nos = (q) => { const vis = q * sx > -0.75 ? 1 : 0, x = q * rx * 0.5 + sx * rx * 0.22; return vis ? `<path d="M${n(x - q * rx * 0.2)} ${n(-ry * 0.12)}Q${n(x + q * rx * 0.1)} ${n(-ry * 0.42 * fl)} ${n(x + q * rx * 0.28)} ${n(-ry * 0.04)}Q${n(x + q * rx * 0.2)} ${n(ry * 0.28 * fl)} ${n(x - q * rx * 0.02)} ${n(ry * 0.2)}Q${n(x + q * rx * 0.08)} ${n(0)} ${n(x - q * rx * 0.2)} ${n(-ry * 0.12)}Z" fill="${E.pin}"/>` : ""; };
    const a = f([h.nose[0] - 0.4, h.nose[1] - 1.4, 0]), b = f([15.4, -3.3, 0]); if (nz[2] > 0.15) o += stroke([a, b], E.ink, w * 0.8, 1, false);
    o += `<g transform="translate(${n(c[0])} ${n(c[1])}) rotate(${n(roll)})"><path d="${d}" fill="${no}" stroke="${E.ink}" stroke-width="${n(w * 0.9)}" stroke-linejoin="round"/>` + (fine ? nos(1) + nos(-1) : "") + `<path d="M${n(-rx * 0.62)} ${n(-ry * 0.62)}Q${n(-rx * 0.2)} ${n(-ry * 1.02)} ${n(rx * 0.44)} ${n(-ry * 0.74)}Q${n(-rx * 0.1)} ${n(-ry * 0.72)} ${n(-rx * 0.62)} ${n(-ry * 0.62)}Z" fill="${E.glint}" opacity=".78"/>` + (fine ? ell([rx * 0.62, -ry * 0.42], rx * 0.09, ry * 0.09, E.glint, 0.8) : "") + "</g>"; }
  // whisker pads and whiskers
  if (fine) for (const z of [1, -1]) if (Nn([0.4, 0, z * 0.9])[2] > -0.1) { let d = "", dt = ""; for (let i = 0; i < 5; i++) { const x = 13.6 - 0.9 * i, y = -1.9 - 0.55 * (i % 3), a = f([x, y, (2.5 + 0.16 * i) * z]), tw = (p.sniff ?? 0) * 0.6, b = f([x - 2.6 - 0.8 * i, y - 1.6 + 1 * (i % 3) + tw + 0.2 * Math.sin((s.t ?? 0) * 3 + i), (7.4 + 1.3 * hash(i, 2)) * z]); d += lock(a, b, K * 0.2, 0.1 * z); dt += `<circle cx="${n(a[0])}" cy="${n(a[1])}" r="${n(K * 0.15)}"/>`; } o += `<g fill="${dark}" opacity=".7">${dt}</g>` + fill(d, mix(E.white, tone.rim, 0.25), 0.9); }
  // the tongue out to lick
  if ((p.lick ?? 0) > 0.03) { const l = p.lick, a = f([14.6, -3.6, -1.1]), b = f([14.6, -3.6, 1.1]), t = f([16.4 + 4.2 * l, -3.4 + 4.4 * l, 0.6]), m1 = f([16.6 + 1.8 * l, -4.4, -1.6]), m2 = f([16.6 + 1.8 * l, -4.4, 1.8]), d = `M${a.map(n).join(" ")}Q${m1.map(n).join(" ")} ${t.map(n).join(" ")}Q${m2.map(n).join(" ")} ${b.map(n).join(" ")}Z`; o += `<path d="${d}" fill="${mix(M.lip, M.blush, 0.5)}" stroke="${E.ink}" stroke-width="${n(w * 0.8)}" stroke-linejoin="round"/>`; }
  return o;
}

// ================================================================ ACTING: a stock script + what this film's shot adds to the pose
const POSE = { // whole postures the stock dog doesn't have (cm, its own numbers)
  brace: { hip: [-24, 31], ch: [9, 33], neckA: 22, headP: -2, tailA: 250, tailC: 16, dF: [13, 2.5], dH: [9, 2.5], ear: 1, arch: 1.5, wide: 1, sad: 0.8 },
  up: { hip: [-15, 36], ch: [5, 63], neckA: 74, headP: 16, tailA: 200, tailC: -9, dF: [0, 0], dH: [4, 1.5], ear: 0.35 },
};
const pulse = (t, at, up, dn) => (t <= at ? 0 : t < at + up ? ease((t - at) / up) : ease(1 - (t - at - up) / dn)), to = (t, at, d = 0.3) => ease((t - at) / d);
const ACTS = {
  stand: () => ({}),
  growl: (o) => ({ start: "growl", mod(p, st, t) { const br = 0.5 + 0.5 * Math.sin(t * 5.2), bk = (o.bark ?? []).reduce((m, a) => Math.max(m, pulse(t, a, 0.07, 0.2)), 0); p.neckA += -3 + 4 * br + 14 * bk; p.headP += 5 + 11 * bk; p.snarl = 1; p.jaw = Math.max(0.34 + 0.12 * br + 0.04 * Math.sin(t * 61), 0.85 * bk); p.ear = 0.75 + 0.15 * br - 0.3 * bk; p.lid = 0.04; p.wide = 0.8; p.tailA = 138 + 3 * br; p.tailC = -9; p.ch[1] += 1.6 * bk; p.ch[0] += 1.4 * br * 0.5; p.dF = [3, 1.5]; }, look: o.lookYaw ?? 40, lookU: () => 1 }),
  nose: (o) => ({ start: o.scared ? "stand" : "sniff", mod(p, st, t) { const q = Math.max(0, Math.sin(t * 2.1 + (o.seed ?? 1) * 2)), sn = Math.sin(t * 38) * q; if (!o.scared) { p.neckA = 6 + 4 * Math.sin(t * 1.9 + (o.seed ?? 0)); p.headP = 6 + 1.6 * sn; } else { p.neckA = 16; p.headP = -14; p.ear = 1; p.wide = 1; p.sad = 0.8; p.hip[1] -= 5; p.ch[1] -= 4; p.tailA = 256; p.tailC = 18; p.hip[0] += 0.16 * Math.sin(t * 50); p.ch[0] += 0.16 * Math.sin(t * 47); } p.sniff = Math.max(0, sn); } }),
  wont: (o) => { const s = o.stepAt ?? 1; return { script: [{ at: s, do: "back", dist: 24, dur: 0.75 }], mod(p, st, t) { const br = 0.5 + 0.5 * Math.sin(t * 5), q = to(t, s - 0.12, 0.3); p.ear = 1; p.neckA = 27 - 7 * q; p.headP = -12 - 2 * q; p.snarl = 0.42 + 0.1 * br + 0.14 * q; p.jaw = 0; p.wide = 1; p.sad = 0.15; p.lid = 0.02; p.tailA = 252; p.tailC = 18; p.hip[1] -= 3 + 3 * q; p.ch[1] -= 1.5 + 2.5 * q; p.headY *= 0.15; p.ch[0] += 0.12 * Math.sin(t * 52); } }; },
  lookUp: (o) => ({ mod(p, st, t) { const u = to(t, o.upAt ?? 0.2, 0.35), w = env(t, o.wagAt ?? 0.7, 0.42, 0.08, 0.16); p.neckA += 16 * u; p.headP += 30 * u; p.ear = 0.25 * u; p.sad = 0.6 * u; p.wag = 34 * w * Math.sin((t - (o.wagAt ?? 0.7)) * 15); p.tailA = 214 - 26 * w; p.headR += 7 * u; }, look: o.lookYaw ?? 60, lookU: (t) => 0.75 * to(t, o.upAt ?? 0.2, 0.35) }),
  hug: (o) => ({ start: "sit", mod(p, st, t) { const tr = Math.sin(t * 57) * 0.14; p.ear = 0.72 + 0.1 * Math.sin(t * 2.2); p.neckA = 73 + Math.sin(t * 2.6) * 0.8; p.headP = 3 + 3 * Math.sin(t * 1.3); p.headR = -7 + 2 * Math.sin(t * 1.1); p.headY *= 0.3; p.sad = 1; p.wide = 0.35; p.look = [0.25 * Math.sin(t * 1.7), -0.35]; p.ch[0] += tr; p.hip[0] += tr * 0.5; p.tip = 3 * Math.sin(t * 2); } }),
  pulled: (o) => { const T = o.tugs ?? [0.15, 0.75, 1.35], step = o.step ?? 14; return { shift: (t) => T.reduce((m, a) => m + step * to(t, a, 0.36), 0), mod(p, st, t) { const g = T.reduce((m, a) => Math.max(m, pulse(t, a, 0.16, 0.34)), 0), str = clamp(o.struggle ?? 1); Object.assign(p, mixPose(p, { ...p, ...POSE.brace }, 1)); p.hip = [POSE.brace.hip[0] - 2 * g, POSE.brace.hip[1] - 2 * g]; p.ch = [POSE.brace.ch[0] + 3.5 * g, POSE.brace.ch[1] - 1 * g]; p.neckA = 20 + 10 * g; p.headP = -4 - 12 * g; p.stretch = 1.6 * g; p.headR = 9 * Math.sin(t * 7) * str * (1 - g); p.look = [-0.6, 0.1]; p.snarl = 0; p.jaw = 0.1 * g; p.lid = 0.05; p.tip = 4 * Math.sin(t * 9); for (const f of st.feet) f.off = null; }, feet(st, p) { st.feet.forEach((f, i) => { f.off = i < 2 ? p.dF : p.dH; }); } }; },
  lookBack: (o) => ({ mod(p, st, t) { const a = o.lookAt ?? 0.5, u = to(t, a + 0.06, 0.34), e = to(t, a, 0.25); p.ear = lerp(0.35, -0.12, e) ; p.neckA += 8 * u; p.headP += 2 * u; p.sad = 0.85; p.wide = 0.3; p.tailA = 232; p.tailC = 4; p.tip = 4 * Math.sin(t * 1.6); p.headR += 3 * u; p.look = [0.3 * u, 0]; }, look: 0, lookU: (t) => to(t, (o.lookAt ?? 0.5) + 0.06, 0.34) }),
  jump: (o) => ({ mod(p, st, t) { const T = o.beat ?? 0.9, q = (((t + (o.phase ?? 0)) % T) + T) % T / T, h = Math.pow(Math.sin(Math.PI * clamp(q / 0.86)), 0.75) * (o.reach ?? 1), cr = q > 0.86 || q < 0.06 ? 1 : 0; Object.assign(p, mixPose(p, { ...p, ...POSE.up }, h)); p.jaw = 0.32 + 0.1 * Math.sin(t * 19); p.pant = 1; p.lick = clamp((h - 0.75) * 4) * Math.max(0, Math.sin(t * 15)); p.wag = 40 * Math.sin(t * 17); p.ear = 0.3 + 0.4 * h - 0.3 * cr; p.earSw = 1.6 * Math.sin(t * 14); p.sad = 0; [0, 1].forEach((i) => { const f = st.feet[i]; f.lift = (30 - 3 * i) * h + (3 + 2 * Math.sin(t * 16 + i * 2)) * h; f.p = [f.p[0] + 3.5 * h + i * 1.5 * h, f.p[1]]; f.u = -1; }); } }),
  lick: (o) => ({ mod(p, st, t) { const q = 0.5 + 0.5 * Math.sin(t * 13); p.neckA = 66 + 8 * q; p.headP = 22 + 12 * q; p.lick = Math.pow(q, 0.8); p.jaw = 0.12 + 0.2 * q; p.ear = 0.75; p.lid = 0.35; p.wag = 38 * Math.sin(t * 16); p.tailA = 170; p.hip[2] = 0; p.ch[1] += 1.5 * q; } }),
  wag: (o) => ({ mod(p, st, t) { const q = Math.sin(t * 8.2 + (o.phase ?? 0)); p.jaw = 0.4 + 0.08 * Math.sin(t * 20); p.pant = 1; p.ear = 0.2 + 0.1 * q; p.earSw = 1.2 * Math.sin(t * 16.4); p.wag = 46 * Math.sin(t * 16.4); p.tailA = 168; p.hip[1] -= 1.5 + 1.5 * q; p.ch[1] -= 2.4 - 2.4 * q; p.neckA += 8; p.headP += 8 * q; p.sad = 0; [0, 1].forEach((i) => { const l = Math.max(0, i ? -q : q); st.feet[i].lift += 5 * l; }); } }),
  stop: (o) => { const s = o.stopAt ?? 0.55, far = o.far ?? 170, pw = o.pawAt ?? 0.95, tl = o.tailAt ?? 1.05; return { far, script: [{ at: 0, do: "run", dist: far, dur: s, enter: true, speed: 0.9 }], grow: (t) => lerp(o.farScale ?? 0.62, 1, 1 - (1 - clamp(t / s)) ** 1.4), mod(p, st, t) { const k = Math.max(0, t - s), sk = t > s - 0.12 ? Math.exp(-Math.max(0, k) * 7) * to(t, s - 0.12, 0.12) : 0, sn = to(t, s + 0.12, 0.25), q = Math.sin(t * 36) * sn * (0.5 + 0.5 * Math.sin(t * 4)); const u = to(t, pw, 0.26); p.hip[1] -= 6 * sk; p.hip[0] += 2 * sk; p.ch[1] -= 2 * sk; p.neckA = lerp(p.neckA, 30, sn); p.headP = lerp(p.headP, 4 + 2.2 * q, sn); p.sniff = Math.max(0, q); p.ear = lerp(p.ear, t > pw ? 0.65 : 0.1, sn); p.wide = sn; p.sad = 0.7 * to(t, pw, 0.3); p.wag = 32 * Math.sin(t * 15) * (1 - to(t, s, 0.3)); p.tailA = lerp(lerp(p.tailA, 176, 1 - to(t, s, 0.2)), 262, to(t, tl, 0.4)); p.tailC = lerp(p.tailC, 15, to(t, tl, 0.4)); p.ch[0] -= 3 * u; p.headY *= 0.4; const f = st.feet[0]; if (t > s) { f.lift += 11 * u; f.p = [f.p[0] + 1.5 * u, f.p[1] * (1 - 0.1 * u)]; } if (t < s) { p.jaw = 0.3; p.pant = 1; p.earSw = 2 * Math.sin(t * 15); } } }; },
  pa: (o) => ({ start: o.sit ? "sit" : "stand", mod(p, st, t) { const g = to(t, o.growlAt ?? 1.9, 0.35); p.neckA += o.sit ? -4 : -2; p.headP += -4 - 5 * g; p.headY *= 0.4 * (1 - g); p.ear = lerp(0.3, 0.95, g); p.snarl = 0.55 * g + 0.06 * g * Math.sin(t * 40); p.wide = 0.5 + 0.5 * g; p.sad = 0.35 * (1 - g); p.wag = 16 * Math.sin(t * 11) * (1 - g); p.tailA += o.sit ? 0 : 14 * g; p.look = [0, -0.15]; } }),
};
function tones(who, o) {
  const coll = o.collar === false ? null : { calico: M.coll3, hound1: M.coll1, hound2: M.coll2 }[who], light = o.light === false ? null : { from: -1, col: M.cold, a: 0.7, ...(o.light ?? {}) }, base = { coll, side: light?.from ?? -1, rim: light?.col ?? M.cold, light };
  if (who === "calico") return { ...base, fur: { c: M.dogW, s: mix(M.dogW, M.dogWD, 0.72), l: mix(M.dogW, E.white, 0.6) }, light: light, light2: M.dogW, dark: M.dogB, rust: M.dogR, ear: mix(M.dogB, E.ink, 0.12), lid: M.dogB, iris: mix(M.dogR, E.eyeD, 0.45), muzzle: M.dogW };
  const two = who === "hound2", fur = two ? mix(M.hound, M.houndL, 0.35) : M.hound; return { ...base, fur: { c: fur, s: mix(fur, M.houndD, 0.75), l: mix(fur, M.houndL, 0.8) }, dark: two ? mix(M.houndD, M.hound, 0.35) : M.houndD, rust: M.hound, ear: two ? mix(M.houndD, M.hound, 0.15) : mix(M.houndD, E.ink, 0.12), lid: fur, iris: mix(E.iris, E.eyeD, 0.4), muzzle: two ? mix(M.houndL, M.houndD, 0.75) : mix(M.houndL, M.dogW, 0.2), lightFur: mix(M.houndL, M.dogW, 0.32) };
}
const BUILDS = { calico: { size: 1, legs: 0.93, body: 0.86, head: 1.14, muzzle: 0.86, chest: 0.94, tail: 1.05, tailR: 1.3 }, hound1: { size: 1.14, legs: 1, body: 0.97, head: 1.04, muzzle: 1.08, tail: 1.05 }, hound2: { size: 1.1, legs: 0.97, body: 1, head: 1.06, muzzle: 1.02, chest: 1.05, tail: 1 } };
function dog(who, o = {}) {
  const act = ACTS[o.act ?? "stand"]; if (!act) throw new Error(`tp-dogs: no act "${o.act}" (${Object.keys(ACTS)})`); const t = o.t ?? 0, R = act(o), T = tones(who, o), B = BUILDS[who], k0 = o.k ?? 9, yaw = o.yaw ?? 60, tilt = o.tilt ?? 8, tone = { ...T, light: T.lightFur ?? M.dogW };
  const an = animal("dog", { look: { fur: T.fur.c, white: M.dogW, ears: "drop", socks: 0, bib: 0, shag: who === "calico" ? 0.85 : 0, eye: E.iris, nose: E.ink, muzzle: T.muzzle, tones: { fur: T.fur, white: { c: M.dogW, s: M.dogWD, l: E.white } }, paint: painter(who, tone), build: B }, seed: o.seed ?? { calico: 3, hound1: 7, hound2: 12 }[who], yaw, start: R.start ?? "stand", still: false, script: R.script ?? [] });
  const st = an.state(t), p = { ...st.pose, hip: st.pose.hip.slice(), ch: st.pose.ch.slice() }; st.pose = p; st.feet = st.feet.map((f) => ({ ...f, p: f.p.slice() })); if (R.start === "growl") st.feet.forEach((f, i) => { f.off = i < 2 ? an.A.poses.growl.dF : an.A.poses.growl.dH; });
  const gr = R.grow?.(t) ?? 1, k = k0 * gr, sh = (R.shift?.(t) ?? 0) * k; R.mod?.(p, st, t); R.feet?.(st, p);
  if (R.look != null) { const u = R.lookU?.(t) ?? 1, w = (((R.look - (st.root.h + yaw) + 180) % 360) + 360) % 360 - 180; p.headY = lerp(p.headY, clamp(w, -118, 118), u); }
  p.headY += o.headYaw ?? 0; p.headP += o.headUp ?? 0; o.mod?.(p, st);
  const y0 = yaw * D2R, sT = Math.sin(tilt * D2R), far = (R.far ?? 0), at = { x: (o.x ?? 540) + sh * Math.sin(y0) - far * k * Math.sin(y0), y: (o.y ?? 1500) + sh * Math.cos(y0) * sT - far * k * Math.cos(y0) * sT, k, yaw, tilt, light: T.light ? { ...T.light, a: 0.7 } : undefined };
  const d = drawFour(an.A, st, at), s = o.shadow === false ? "" : shadow(an.A, st, at), q = (v) => d.V.P(d.G(v)).slice(0, 2), hs = an.A.q.head, nk = d.V.P([0, 1, 2].map((i) => lerp(d.nb[i] ?? 0, d.H[i], 0.5))).slice(0, 2);
  const A = { ...d.at, crown: q([0.5, 7.2, 0]), nose: q([16.3, -0.9, 0]), collar: nk, tag: [nk[0], nk[1] + 9 * d.V.k], chest: d.V.P([...d.T(1.05, -6), 0]).slice(0, 2), back: d.V.P([...d.T(0.5, 9), 0]).slice(0, 2), paws: st.feet.map((f, i) => { const v = f.off ?? (i < 2 ? p.dF : p.dH); return d.V.P([f.p[0] + v[0], f.lift, f.p[1] + (i % 2 ? -1 : 1) * v[1]]).slice(0, 2); }), k: d.V.k };
  const h0 = q([0, 0, 0]), up = q([0, 5, 0]); logHead({ owner: who, head: h0, rot: Math.atan2(up[0] - h0[0], h0[1] - up[1]) / D2R, headH: 13 * hs * d.V.k, headW: 13 * hs * d.V.k, jaw: h0, neckTop: h0, neckBase: d.at.neck, view: Math.abs(d.V.s) > 0.6 ? "side" : d.V.c < 0 ? "back" : "front", hidden: true });
  return { svg: s + d.svg, back: s + d.body, front: d.front, at: A };
}
export const calico = (o = {}) => dog("calico", o);
export const hound = (i, o = {}) => dog(`hound${i === 2 ? 2 : 1}`, o);
export function noses(o = {}) {
  const { x = 420, y = 960, w = 150, h = 900, k = 9, t = 0 } = o, id = TP.uid("nz"), one = (i, dy, yaw) => { const a = hound(i, { act: "nose", t, x: 0, y: 0, k, yaw, seed: i, shadow: false, light: o.light, tilt: 4 }), n0 = a.at.nose; return { a, dx: x + (i === 1 ? -w * 0.02 : w * 0.06) - n0[0], dy: y + dy - n0[1] }; };
  const A = one(1, 0, 24), B = one(2, 17 * k, -22), sway = Math.sin(t * 2.3) * k * 0.5; const g = (q, s) => `<g transform="translate(${n(q.dx + s)} ${n(q.dy)})">${q.a.svg}</g>`;
  return `<clipPath id="${id}"><rect x="${n(x - w / 2)}" y="${n(y - h / 2)}" width="${n(w)}" height="${n(h)}"/></clipPath><g clip-path="url(#${id})">${g(A, sway)}${g(B, -sway * 0.8)}</g>`;
}
export const DOG_ACTS = Object.keys(ACTS);

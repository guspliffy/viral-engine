// Until one o'clock (Lady Midday): THE STRAW HAT, one shared drawing: on the boy's head, on her belt, in her hand, on the ground. K1, 24 Dec 2026.
// ============================== USAGE ==============================
//   import { strawHat, hatOnHead, BRIM } from "./legend-lm-hat.mjs";      per frame first: LL.resetIds(); LL.mood(..)
//   strawHat({ x, y, k, yaw, pitch, roll, size, wear, seed, cord, t }) -> { back, front, svg, at }
//     x, y      the middle of the OPENING (where the head goes in), px.    k = px per head height of the person it belongs to.   size 1 = the boy's (brim 1.5 k wide, crown .45 k high), .5 = a five-year-old's
//     pitch     0 = level, seen from the side; + = the crown tips toward us (we see its top: 20 on the ground, 75..90 hanging flat on a belt, crown to us); - = we see under the brim (-20 in GROUND views, -90 = the opening)
//     roll      + = clockwise on the screen.   yaw turns it round its own axis (the frayed notch and the band's knot wander along)
//     wear      0..1 frayed brim: missing bites, loose straws (default .55, his = .55; older hats on the belt .8 .. 1)      seed: another number = another hat
//     cord      a colour (M.cordD) instead of the brown band: hats of other summers must not all be the same
//     kind      "felt" = the farmer's black hat in the same turn and order (narrower brim, pinched crown)
//     back      the brim behind the head;   front = crown + front brim.   svg = the whole hat alone, in the right order for any pitch (belt, hand, ground)
//     at        { crown (top), brimL, brimR (outermost left / right), front, rear (edge of the brim there), hole (= x, y), band }  px. Her fingers hold at.crown or at.rear; the belt loop ties at.crown.
//   hatOnHead({ x, y, k, yaw, pitch, roll, ...same }) -> the same; x, y, k, yaw, pitch, roll are those of the HEAD (head centre). DRAW: hat.back, head.back, body, head.front, hat.front.
//   It casts no shadow of its own: on the ground the set puts a dot under it.
// Weight: 20 KB at k > 110, 7 KB below (fewer rings).
// ===================================================================
import * as LL from "./legend-lm-look.mjs";
import { curve, brush } from "./folklore/cast/tu-heads.mjs";
const { M, INK, lerp, clamp, hash, mix, uid } = LL, D = Math.PI / 180, R1 = (v) => Math.round(v * 10) / 10;
// path numbers without the letters nobody needs: the same picture, a quarter lighter
export const pack = (svg) => svg.replace(/ d="([^"]*)"/g, (m, d) => ` d="${d.replace(/(^|[^\d.])0\.(?=\d)/g, "$1.").replace(/ (?=-)/g, "").replace(/([a-zA-Z]) /g, "$1").replace(/(?<=c[-\d. ]*\d)c/g, " ").replace(/ (?=-)/g, "")}"`);
export const BRIM = 0.8;                        // half width in heads, size 1
const N = 48;   // opening half width / depth, crown height
export function strawHat(o = {}) {
  const x = o.x ?? 540, y = o.y ?? 900, z = o.size ?? 1, k = (o.k ?? 200) * z, sd = (o.seed ?? 1) * 3.7, a = (o.yaw ?? 0) * D, p = (o.pitch ?? 0) * D, r = (o.roll ?? 0) * D, ca = Math.cos(a), sa = Math.sin(a), cp = Math.cos(p), sp = Math.sin(p), cr = Math.cos(r), sr = Math.sin(r), lw = Math.max(k > 90 ? 3.2 : 2, 0.022 * k), li = lw * 0.5, big = k > 200, t = o.t ?? 0;
  const F = o.kind === "felt", BR = F ? 0.72 : BRIM, RX = F ? 0.41 : 0.435, RZ = F ? 0.455 : 0.475, HI = F ? 0.42 : 0.44, C = F ? { f: M.hat, l: M.hatL, d: M.hatS, s: mix(M.hatS, INK, 0.3), ring: M.hatL } : { f: M.straw, l: M.strawL, d: M.strawD, s: M.strawS, ring: M.strawS }, wear = F ? 0 : clamp(o.wear ?? 0.55);
  const P = (X, Y, Z) => { const u = X * ca + Z * sa, w = -X * sa + Z * ca, v = Y * cp + w * sp, d = w * cp - Y * sp; return [x + (u * cr - v * sr) * k, y + (u * sr + v * cr) * k, d]; };
  // ---- the brim: rad 0 at the opening .. 1 at the edge, th from the hat's own front
  const bite = (th) => { let b = 0; for (let i = 0; i < 5; i++) { const c = hash(sd + i * 5.3) * 360, d = Math.abs(((th - c + 540) % 360) - 180); b = Math.max(b, (0.1 + 0.13 * hash(sd + i * 2.1)) * Math.max(0, 1 - d / (7 + 7 * hash(sd + i)))); } return b * wear; };
  const edge = (th) => 1 + 0.022 * Math.sin(th * D * 3 + sd) + 0.02 * wear * Math.sin(th * D * 11 + sd * 2) - bite(th);
  const by = (th, v) => 0.075 * v * v + 0.05 * v * Math.sin(th * D * 2 + 0.6 + sd) + 0.028 * v * Math.sin(th * D * 3 + sd * 1.7) + 0.006 * Math.sin(t * 1.9 + th * D) * v;
  const B = (th, v, cut = true) => { const e = cut ? edge(th) : 1, u = Math.min(v, e), q = th * D; return P(Math.sin(q) * lerp(RX, BR, u), by(th, u), Math.cos(q) * lerp(RZ, BR * 1.02, u)); };
  const st = 360 / N, ang = Array.from({ length: N }, (_, i) => i * st), out = ang.map((th) => B(th, 1.2)), inn = ang.map((th) => B(th, 0)), cen = P(0, 0, 0)[2];
  const near = (i) => (inn[i % N][2] + inn[(i + 1) % N][2]) / 2 >= cen, area = (i) => { const j = (i + 1) % N, A = inn[i], C = out[i], E = out[j], F = inn[j]; return (E[0] - A[0]) * (F[1] - C[1]) - (E[1] - A[1]) * (F[0] - C[0]); }, topUp = (i) => area(i) < 0;
  const runs = (ok) => { const f = ang.map((_, i) => ok(i)), R = []; if (f.every(Boolean)) return [[0, N]]; for (let i = 0; i < N; i++) if (f[i] && !f[(i + N - 1) % N]) { let n = 0; while (f[(i + n) % N]) n++; R.push([i, n]); } return R; };
  const arc = (v, i, n, cut) => Array.from({ length: n + 1 }, (_, j) => { const th = (i + j) * st; return B(th, v, cut); });
  const D1 = (L, close) => { let a = R1(L[0][0]), b = R1(L[0][1]), d = `M${a} ${b}l`; for (let i = 1; i < L.length; i++) { const X = R1(L[i][0]), Y = R1(L[i][1]), u = R1(X - a), w = R1(Y - b); d += `${u < 0 || i === 1 ? "" : " "}${u}${w < 0 ? "" : " "}${w}`; a = X; b = Y; } return d + (close ? "Z" : ""); }, stroke = (d, w, c, op) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"${op ? ` opacity="${op}"` : ""}/>`;
  const shade = mix(C.d, C.s, 0.45), inkS = mix(C.s, INK, 0.25);
  const part = (which) => {   // which: null = whole, true = front half, false = rear half
    let s = "";
    for (const up of [false, true]) for (const [i, n] of runs((j) => topUp(j) === up && (which === null || near(j) === which))) {
      const full = n === N, O = arc(1.2, i, n), I = arc(0, i, n).reverse(), f = up ? C.f : shade;
      s += stroke(D1(O, full), lw * 2, INK) + `<path fill-rule="evenodd" d="${D1(full ? O : [...O, ...I], true)}${full ? D1(I, true) : ""}" fill="${f}"/>`;
      if (up) { s += `<path d="${D1([...arc(0, i, n), ...arc(0.3, i, n).reverse()], true)}" fill="${C.d}" opacity=".75"/>`; if (big) s += stroke(D1(arc(0.8, i, n)), 0.05 * k * clamp(Math.abs(sp) * 3.2, 0.14, 1), C.l, 0.75); }
      else s += `<path d="${D1([...arc(0, i, n), ...arc(0.42, i, n).reverse()], true)}" fill="${C.s}" opacity=".8"/>`;
      const rings = big ? [0.17, 0.34, 0.51, 0.68, 0.86] : [0.35, 0.7]; for (const v of F ? (up ? [0.88] : []) : rings) s += stroke(D1(arc(v, i, n)), li, up ? C.ring : inkS, 0.75);
      if (big && !F) { let d = ""; for (let q = 0; q < n * 5; q++) { const h = hash(sd + (i * 5 + q) % (N * 5) * 1.31); if (h > 0.62) continue; const th = i * st + (q + 0.5) * st / 5, b = Math.floor(hash(q * 2.7 + i) * 6), v0 = 0.02 + b * 0.17, A = B(th - 1.6, v0), C = B(th + 1.6, v0 + 0.13); d += `M${R1(A[0])} ${R1(A[1])}l${R1(C[0] - A[0])} ${R1(C[1] - A[1])}`; } s += stroke(d, li * 0.75, up ? C.ring : inkS, 0.6); }
      s += full ? "" : stroke(D1(arc(0, i, n)), li * 1.2, INK);
      // loose straws at the bites
      if (wear > 0.1) { let d = "", e = ""; for (let q = 0; q < 16; q++) { const c = hash(sd + (q % 5) * 5.3) * 360 + (hash(sd + q * 1.9) - 0.5) * 34, j = (c / st + N * 2) % N, rel = (j - i + N) % N; if (rel >= n) continue; const A = B(c, 0.93), q2 = c * D + (hash(q * 3.3 + sd) - 0.5) * 0.2, l = BR * (1 + (0.0 + 0.11 * hash(q + sd)) * wear), G = P(Math.sin(q2) * l, by(c, 1) + 0.05 * (hash(q * 7.1) - 0.3), Math.cos(q2) * l * 1.02); d += brush([A, G], [0.02 * k + li * 1.6, 0.008 * k + li * 1.4], INK); e += brush([A, G], [0.02 * k, 0.008 * k], up ? C.f : shade); } s += d + e; }
    }
    return s;
  };
  // ---- the crown: rings, and their common outline as seen from here
  const prof = F ? [[0, 1], [0.1, 0.985], [0.2, 0.95], [0.3, 0.9], [0.365, 0.82], [0.41, 0.62], [HI, 0.4], [0.37, 0]] : [[0, 1], [0.06, 1.0], [0.14, 0.99], [0.25, 0.95], [0.34, 0.87], [0.4, 0.74], [0.435, 0.52], [HI, 0]], cy = (th, h) => -h * (1 - 0.05 * Math.sin(th * D + sd)) + (h > 0.38 ? 0.03 * (1 - Math.abs(Math.cos(th * D))) : 0);
  const K = (th, h, f) => P(Math.sin(th * D) * RX * f, cy(th, h), Math.cos(th * D) * RZ * f), rAt = (h) => { let i = 0; while (i < prof.length - 2 && h > prof[i + 1][0]) i++; const u = (h - prof[i][0]) / (prof[i + 1][0] - prof[i][0]); return lerp(prof[i][1], prof[i + 1][1], clamp(u)); };
  const hull = (L) => { const S = L.map((q) => [q[0], q[1]]).sort((q, w) => q[0] - w[0] || q[1] - w[1]), c = (q, w, e) => (w[0] - q[0]) * (e[1] - q[1]) - (w[1] - q[1]) * (e[0] - q[0]), h = (W) => { const H = []; for (const q of W) { while (H.length > 1 && c(H.at(-2), H.at(-1), q) <= 0) H.pop(); H.push(q); } H.pop(); return H; }; return [...h(S), ...h([...S].reverse())]; };
  const all = []; for (const [h, f] of prof) for (let th = 0; th < 360; th += 15) all.push(K(th, h, f));
  const vis = (h, f, th) => { const n = [Math.sin(th * D), 0, Math.cos(th * D)], w = -n[0] * sa + n[2] * ca, up = h > 0.4 ? 0.9 : h > 0.3 ? 0.5 : 0.08; return w * cp + up * sp > 0.02; };
  const ring = (h) => { const f = rAt(h), L = []; let run = []; for (let th = 0; th <= 720; th += 7.5) { if (vis(h, f, th)) { run.push(K(th, h, f)); if (run.length > 49) break; } else { if (run.length > 1 && th > 360) { L.push(run); break; } run = []; } } if (!L.length && run.length > 1) L.push(run); return L[0] ?? null; };
  const crown = () => {
    const id = uid("h"), d = curve(hull(all).filter((q, i, A) => { const w = A[(i + 1) % A.length]; return Math.hypot(q[0] - w[0], q[1] - w[1]) > 0.012 * k; })); let s = `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${C.d}" stroke="${INK}" stroke-width="${R1(lw * 2)}" stroke-linejoin="round"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${R1(0.075 * k)}" y="${R1(-0.045 * k)}" fill="${C.f}"/>`;
    if (big) { const L = ring(0.37); if (L && L.length > 5) { const n = L.length, Q = L.slice(Math.floor(n * 0.42), Math.floor(n * 0.85)); if (Q.length > 2) s += brush(Q, Q.map((_, i) => (i === 0 || i === Q.length - 1 ? 0.1 : 1) * 0.06 * k), C.l, 0.85); } }
    for (const h of F ? [] : big ? [0.17, 0.22, 0.27, 0.32, 0.365, 0.4, 0.425] : [0.2, 0.3, 0.4]) { const L = ring(h); if (L) s += stroke(D1(L), li, C.ring, 0.75); }
    if (big && !F) { let q = ""; for (let i = 0; i < 90; i++) { const th = hash(i * 1.7 + sd) * 360, h = 0.15 + 0.05 * Math.floor(hash(i * 2.9 + sd) * 4.4), f = rAt(h); if (!vis(h, f, th)) continue; const A = K(th - 3, h, f), C = K(th + 3, h + 0.045, rAt(h + 0.045)); q += `M${R1(A[0])} ${R1(A[1])}L${R1(C[0])} ${R1(C[1])}`; } s += stroke(q, li * 0.75, C.ring, 0.6); }
    if (F) { const L = [[-34, 0.3, 0.72], [-22, 0.36, 0.62], [-8, 0.33, 0.7], [0, 0.26, 0.86]].map(([th, h, f]) => K(th, h, f)); if (vis(0.3, 0.8, -20)) s += brush(L, [0.01, 0.055, 0.05, 0.008].map((v) => v * k), C.d) + brush(L.map(([q, w]) => [q + 0.012 * k, w + 0.03 * k]), [0.003, 0.014, 0.014, 0.003].map((v) => v * k), C.l, 0.8); }
    const b0 = ring(0.0), b1 = ring(0.115); if (b0 && b1 && sp > -0.75) { const c = o.cord ?? (F ? mix(M.hat, M.hatL, 0.5) : M.band), dk = mix(c, INK, 0.45); s += `<path d="${D1([...b0, ...b1.slice().reverse()], true)}" fill="${dk}"/>`; const m0 = ring(0.035), m1 = ring(0.095); if (m0 && m1) s += stroke(D1(ring(0.065)), 0.055 * k * Math.max(0.25, cp), c); s += stroke(D1(b1), li * 1.4, INK);
      if (big && !F && vis(0.06, 1, 62)) { const q = K(62, 0.06, 1.02), g = K(56, 0.0, 1.04), e = K(70, -0.02, 1.1); s += brush([K(66, 0.115, 1), q, g], [0.03 * k, 0.045 * k, 0.02 * k], INK) + brush([K(66, 0.1, 1), q, g], [0.012 * k, 0.026 * k, 0.006 * k], c) + brush([q, e], [0.03 * k, 0.012 * k], dk); } }
    return s + "</g>";
  };
  const hole = () => { const L = ang.map((th) => B(th, 0)); return `<path d="${D1(L, true)}" fill="${mix(M.strawS, INK, 0.45)}" stroke="${INK}" stroke-width="${R1(lw)}"/>`; };
  const rear = part(false), frontB = part(true), cw = crown(), under = sp < 0;
  const back = (under ? hole() : "") + rear, front = (() => {   // from below the head fills the opening: the crown stays outside of it
    if (!under) return frontB + cw; const id = uid("h"), [i, n] = runs(near)[0] ?? [0, N], L = arc(0, i, n), q = 2 * k, w = lw * 1.5, f = L[0][0] * cr + L[0][1] * sr < L.at(-1)[0] * cr + L.at(-1)[1] * sr ? 1 : -1, U = (e, s, u) => [e[0] + cr * s + sr * u, e[1] + sr * s - cr * u];
    return `<clipPath id="${id}"><path d="${D1([U(L[0], -f * w, 0), ...L, U(L.at(-1), f * w, 0), U(L.at(-1), f * w, q), U(L[0], -f * w, q)], true)}"/></clipPath><g clip-path="url(#${id})">${cw}</g>${frontB}`; })();
  const ex = (f) => out.reduce((b, q) => (f(q) > f(b) ? q : b)).slice(0, 2), c2 = (q) => q.slice(0, 2);
  const at = { crown: c2(P(0, -HI, 0)), brimL: ex((q) => -q[0]), brimR: ex((q) => q[0]), front: c2(B(0, 1)), rear: c2(B(180, 1)), hole: [x, y], band: c2(K(0, 0.06, 1)) };
  return { back: pack(back), front: pack(front), get svg() { return pack(under ? cw + hole() + part(null) : part(null) + cw); }, at };
}
// on a head: the opening sits a hand's breadth above the brow, tipped a little back
export function hatOnHead(o = {}) {
  const k = o.k ?? 200, a = (o.yaw ?? 0) * D, p = (o.pitch ?? 0) * D, r = (o.roll ?? 0) * D, tip = o.tip ?? -7, X = 0, Y = o.seat ?? -0.235, Z = -0.03, u = X * Math.cos(a) + Z * Math.sin(a), w = -X * Math.sin(a) + Z * Math.cos(a), v = Y * Math.cos(p) + w * Math.sin(p);
  const lift = o.lift ?? [0, 0];
  return strawHat({ ...o, x: o.x + (u * Math.cos(r) - v * Math.sin(r)) * k + lift[0], y: o.y + (u * Math.sin(r) + v * Math.cos(r)) * k + lift[1], pitch: (o.pitch ?? 0) + tip * Math.cos(a), roll: (o.roll ?? 0) + tip * Math.sin(a) * -1 });
}

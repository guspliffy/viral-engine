// Movement base: WHAT HANGS AND SWINGS. A braid is a string of points with weight that lies on the shoulder and the chest; the hem of a skirt trails behind the body, twists after a turn and lifts in a fall.
//   MOVES are wrapped with swinging(move) already: every person of f.people gets st.swing = { braid: [world points], skirt: { o: [x, y, z] hh the hem is off its place, tw: deg, fl: 0..1 it billows } } and st.past = (t) => the same person earlier
//   person.hang = one or a list of { root: [x, y, z] of the head (1 = head size), back: root when it hangs down the back, len hh, r = half its thickness, side: "front" | "back" }      o.braid of a move: "back" = down the back for the whole move
// Deterministic: always counted from the start of the move in fixed steps, so any moment can be asked in any order.
import { add, sub, mul, dot, len, unit, mv, lerp, clamp, smooth, D2R } from "../../kit/skeleton.mjs";
import { solved, torsoRings, surf } from "./figure.mjs";
import { skirtRings } from "./skirt.mjs";
const listOf = (P) => [].concat(P.hang ?? []);
const L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), HZ = 30, SUB = 4, DT = 1 / HZ / SUB, PRE = 1.2, N = 9, G = 26;

// everything one person's hair and skirt need to know of one moment
function sample(st) {
  const s = solved(st), P = st.P, L = listOf(P), o = { yaw: st.yaw ?? 0 };
  if (L.length) { o.head = s.J.head; o.rings = torsoRings(st).map((r) => [...r.c, ...r.a, ...r.b]); o.up = smooth((mv(s.Ru, [0, 1, 0])[1] - 0.72) / 0.22) * smooth((mv(s.Rh, [0, 1, 0])[1] - 0.6) / 0.3); }
  L.forEach((H, h) => {
    const sg = H.root[0] > 0 ? 1 : -1, back = (st.braidSide ?? H.side) === "back", R = back ? H.back : H.root, y0 = P.prop.head + R[1] * P.headSize, sh = P.prop.shoulder + 0.16, W = (v) => add(s.J.head, mv(s.Rh, mul(v, P.headSize)));
    o["root" + h] = W(R);
    // where it would lie on somebody who stands still: from behind the ear over the shoulder and down the chest, or straight down the back
    o["guide" + h] = Array.from({ length: N }, (_, i) => { const y = y0 - (i / (N - 1)) * H.len * 0.97, phi = back ? H.backPhi ?? 180 : sg * lerp(H.phi?.[0] ?? 46, H.phi?.[1] ?? 30, clamp((sh - y) / 0.8)), at = surf(st, Math.min(y, sh), phi, H.r * 0.9).p; return y > sh ? L3(o["root" + h], at, smooth((y0 - y) / (y0 - sh))) : at; });
  });
  if (P.skirt) { const sw = st.swing; st.swing = null; const R = skirtRings(st, P.skirt); st.swing = sw; o.hem = R[R.length - 1].c; o.free = 1 - R.mound; o.py = s.J.pelvis[1]; }
  return o;
}
const mix = (a, b, u) => { const o = {}; for (const k in a) o[k] = typeof a[k] === "number" ? lerp(a[k], b[k], u) : Array.isArray(a[k][0]) ? a[k].map((v, i) => L3(v, b[k][i], u)) : L3(a[k], b[k], u); return o; };
// push a point out of the body: the nearest ring of the spine decides
function outOf(p, rings, r) {
  let q = null, bd = 1e9; for (const g of rings) { const a = g.slice(3, 6), b = g.slice(6, 9), n = unit([b[1] * a[2] - b[2] * a[1], b[2] * a[0] - b[0] * a[2], b[0] * a[1] - b[1] * a[0]]), d = sub(p, g.slice(0, 3)), h = Math.abs(dot(d, n)); if (h < bd) { bd = h; q = [d, a, b]; } }
  if (bd > 0.12) return p; const [d, a, b] = q, wa = len(a), wb = len(b), x = dot(d, a) / wa, z = dot(d, b) / wb, e = Math.hypot(x / (wa + r), z / (wb + r)); if (e >= 1 || e < 1e-4) return p;
  return add(p, add(mul(a, x * (1 / e - 1) / wa), mul(b, z * (1 / e - 1) / wb)));
}
// in bed the hair rests where it would lie on her; only Kate still wears her film braid there (bedHair)
const lying = (st) => { const o = sample(st); return listOf(st.P).length ? listOf(st.P).map((_, h) => o["guide" + h]) : null; };
function tracker(m, i) {
  const S = [], F = []; const POS = [], OLD = []; let sk = { o: [0, 0, 0], v: [0, 0, 0], tw: 0, tv: 0, fl: 0, fv: 0, hem: null, yaw: 0 };
  const st = (n) => { const f = m.at(n / HZ - PRE).people[i]; return sample(f); }, get = (n) => (S[n] ??= st(n));
  const step = (A, B, u, HS) => {
    const q = mix(A, B, u), T = HZ;
    HS.forEach((H, h) => {
      const root = q["root" + h], guide = q["guide" + h], ga = A["guide" + h], gb = B["guide" + h]; let pos = POS[h], old = OLD[h];
      const seg = H.len / (N - 1), K = 90 * q.up; if (!pos) { pos = POS[h] = guide.map((v) => v.slice()); old = OLD[h] = pos.map((v) => v.slice()); }
      const vg = guide.map((_, j) => mul(sub(gb[j], ga[j]), T));
      for (let j = 1; j < N; j++) {
        const v = mul(sub(pos[j], old[j]), 1 / DT), f = add(add([0, -G * (1 - 0.8 * q.up), 0], mul(sub(guide[j], pos[j]), K * (1 - 0.45 * j / N))), add(mul(v, -1.1), mul(sub(vg[j], v), 5 * q.up)));
        old[j] = pos[j]; pos[j] = add(pos[j], mul(add(v, mul(f, DT)), DT));
      }
      for (let it = 0; it < 10; it++) {
        pos[0] = root.slice();
        for (let j = 1; j < N; j++) { const d = sub(pos[j], pos[j - 1]), l = len(d) || 1e-6, e = (l - seg) / l, a = j === 1 ? 0 : 0.5; pos[j - 1] = add(pos[j - 1], mul(d, e * a)); pos[j] = sub(pos[j], mul(d, e * (1 - a))); }
        for (let j = 1; j < N; j++) { pos[j] = outOf(pos[j], q.rings, H.r * 0.85); const d = sub(pos[j], q.head), l = len(d), r = 0.4; if (j > 1 && l < r) pos[j] = add(q.head, mul(d, r / (l || 1e-6))); if (pos[j][1] < H.r) pos[j][1] = H.r; }
      }
    });
    if (q.hem) {
      const vh = mul(sub(B.hem, A.hem), T), vy = (B.py - A.py) * T, w = sk.o.map((v, j) => (j === 1 ? 0 : -52 * v - 5.2 * sk.v[j] - 5 * vh[j]));   // seen from the body: the cloth is pulled back to its place, the air holds it
      const acc = sk.hv ? mul(sub(vh, sk.hv), 0.2) : [0, 0, 0]; sk.hv = vh; sk.v = sk.v.map((v, j) => (j === 1 ? 0 : v + w[j] * DT - acc[j])); sk.o = add(sk.o, mul(sk.v, DT)); const l = Math.hypot(sk.o[0], sk.o[2]); if (l > 0.3) sk.o = mul(sk.o, 0.3 / l);
      const dy = (((B.yaw - A.yaw) + 540) % 360 - 180) * T; sk.tv += (-60 * sk.tw - 6 * sk.tv - 9 * dy) * DT; sk.tw = clamp(sk.tw + sk.tv * DT, -34, 34);
      sk.fv += (70 * (clamp(-vy * 0.16 + Math.abs(dy) * 0.0009, 0, 0.8) - sk.fl) - 10 * sk.fv) * DT; sk.fl = clamp(sk.fl + sk.fv * DT, 0, 1);
    }
  };
  const upTo = (n, P) => { while (F.length <= n) { const k = F.length; if (k) { const A = get(k - 1), B = get(k); for (let s = 1; s <= SUB; s++) step(A, B, s / SUB, listOf(P)); } else { const A = get(0); if (A.root0) step(A, A, 0, listOf(P)); } F.push({ braid: POS.length ? POS.map((q) => q.map((v) => v.slice())) : null, skirt: S[k].hem ? { o: sk.o.slice(), tw: sk.tw, fl: sk.fl } : null }); if (k > 1) S[k - 2] = null; } return F[n]; };
  return (t, P) => { const x = Math.max(0, (t + PRE) * HZ), n = Math.floor(x + 1e-6), u = clamp(x - n), a = upTo(n, P), b = u > 1e-4 ? upTo(n + 1, P) : a; return { braid: a.braid && b.braid ? a.braid.map((q, h) => q.map((v, j) => L3(v, b.braid[h][j], u))) : a.braid, skirt: a.skirt && b.skirt ? { o: L3(a.skirt.o, b.skirt.o, u), tw: lerp(a.skirt.tw, b.skirt.tw, u), fl: lerp(a.skirt.fl, b.skirt.fl, u) } : null }; };
}
export function swinging(m, o = {}) {
  const T = [], at0 = (t) => { const f = m.at(t); for (const st of f.people) if (o.braid) st.braidSide = o.braid; return f; }, raw = { at: at0 };
  const hung = (st, i, t) => { if (st.P.hang || st.P.skirt) { st.swing = (T[i] ??= tracker(raw, i))(t, st.P); if (st.hairFor) st.swing.braid = st.P.bedHair ? null : lying(st); } return st; }, seen = new Map();
  const push = (i) => (k) => { const id = `${i}/${k}`; if (!seen.has(id)) seen.set(id, m.after.push(hung(at0(k / 15).people[i], i, k / 15))); return seen.get(id); };
  return { ...m, at(t) {
    const f = at0(t);
    f.people.forEach((st, i) => { st.past = (q) => m.at(q).people[i]; hung(st, i, t); m.after?.(st, push(i)); });   // after: what has to look at the cloth where it hangs now
    return f;
  } };
}
void D2R;

const dotRing = (x, y, r = 1.5, rr = 0.34, a = 0) => Array.from({ length: 5 }, (_, i) => { const t = a + Math.PI * 2 * i / 5; return `<circle cx="${f(x + Math.cos(t) * r)}" cy="${f(y + Math.sin(t) * r)}" r="${rr}" fill="${M.girlDots}"/>`; }).join("");
const dotField = (box, n, seed, r = 1.5, rr = 0.34) => Array.from({ length: n }, (_, i) => dotRing(lerp(box[0], box[2], hash(seed + i * 3)), lerp(box[1], box[3], hash(seed + i * 3 + 1)), r, rr, hash(seed + i * 3 + 2) * 6.28)).join("");
function girlHead(R, E, Lt) {   // cropped close hair, 1.5 u high, a soft round hairline with 9 seeded curl marks at the edge only, small ears showing (headBase)
  const F = R.F, fx = R.fx, S = R.S, hair = M.girlHair, hairS = M.girlHairT, hx = fx * 2;
  const nape = 3.8 * Math.min(1, Math.abs(fx) / 0.8), cap = [[hx - F.rx * 1.05 - fx * 1.2, -0.5 + nape], [hx - F.rx * 1.08 - fx * 1.2, -8], [hx - 6, -F.ry * 1.08], [hx + 6, -F.ry * 1.08], [hx + F.rx * 1.06, -8], [hx + F.rx * 1.03, -1.5], [hx + F.rx * 0.84, -6.2], [hx + 4, -9.6], [hx, -9.8], [hx - 4, -9.6], [hx - F.rx * 0.84, -6.2]];
  const crown = () => { let c = ""; for (let i = 0; i < 9; i++) { const a = Math.PI * (1.12 + 0.76 * (i + 0.5 * hash(5 + i)) / 9); c += curl(hx + F.rx * 1.02 * Math.cos(a) - fx * 1.2 * (1 - Math.abs(Math.cos(a))), F.ry * 1.04 * Math.sin(a) + 0.6, a, hairS); } return c; };
  if (R.hback) return paint([[-F.rx * 1.06, 3], [-F.rx * 1.08, -8], [-6, -F.ry * 1.08], [6, -F.ry * 1.08], [F.rx * 1.08, -8], [F.rx * 1.06, 3], [F.rx * 0.8, 8], [0, 10], [-F.rx * 0.8, 8]], hair, hairS, Lt, { seed: 211, tones: false, inkW: 0.8 }) + crown();
  let s = paint(cap.map((p, i) => i < 7 ? [p[0], p[1] + 1] : p), hair, hairS, Lt, { seed: 212, tones: false, inkW: 0.5, ink: false });
  const hb = headBase(R, S.sk, S.skS, Lt); s += hb.s;
  s += faceCommon(R, E, S, { hb, ey: -0.6, ew: 3.0, eh: 2.3, iris: M.girlHair, browY: 4.9, brow: 0, browCol: hair, my: 8.2, mw: 2.7, gap: 4.9, flick: false, irisK: 0.56 });
  s += paint(cap, hair, hairS, Lt, { seed: 213, amp: 0.15, per: 3, tones: [mix(hair, M.wallMoon, 0.3)], pa: 0.4, inkW: 0.8, shX: 0.16 });
  if (E.wet) s += [[-4.6, -7.2], [0.8, -7.7], [5.2, -6.6]].map((q, i) => `<ellipse cx="${f(hb.ex + q[0])}" cy="${f(q[1])}" rx="${i === 1 ? 0.95 : 0.8}" ry="0.5" fill="${M.moonCut}" opacity="0.8"/>`).join("");   // 3 painted wet glints on the brow
  const sg = Math.sign(fx), nb = Math.abs(fx) > 0.35 ? [0, 1, 2, 3, 4].map((i) => curl(hx - sg * F.rx * (1.0 - 0.04 * i), -7.5 + i * 2.7 + (i % 2) * 0.5, sg > 0 ? Math.PI : 0, hairS)).join("") : "";
  return s + crown() + nb;
}
function puffShape(cx, cy, r, seed) { return Array.from({ length: 11 }, (_, i) => { const a = Math.PI * 2 * i / 11, rr = r * (i % 2 ? 0.86 : 1.08) * (1 + 0.1 * (hash(seed + i) - 0.5)); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.92]; }); }
function gogoHead(R, E, Lt) {   // the indigo dot-ring doek tied low on the forehead, knotted at the nape with two short uneven tails; o.slip = pushed back 2 u + grey temple marks
  const F = R.F, fx = R.fx, S = R.S, sc = M.gogoDoek, scS = M.gogoDoekT, hx = fx * 2, side = fx >= 0 ? -1 : 1, kx = side * (F.rx * (1.0 - 0.5 * Math.abs(fx))) - fx * 2, sl = (R.ch.o?.slip ?? 0) ? 2 : 0;
  const wrapPts = [[hx - F.rx * 1.12 - fx * 1.5, 2], [hx - F.rx * 1.2 - fx * 1.5, -8], [hx - 8, -F.ry * 1.22], [hx + 2, -F.ry * 1.34], [hx + 10, -F.ry * 1.2], [hx + F.rx * 1.14, -8], [hx + F.rx * 1.08, -1], [hx + F.rx * 0.9, -6.2 - sl], [hx + 4, -9.2 - sl], [hx - 3, -9.6 - sl], [hx - F.rx * 0.88, -6.4 - sl]];
  const fold = () => { let d = ""; [0, 1, 2].forEach((i) => { const y = -F.ry * (0.62 + 0.2 * i); d += `<path d="M${f(hx - F.rx * 1.05)},${f(y + 5)} Q${f(hx)},${f(y - 2.4 - i)} ${f(hx + F.rx * 1.05)},${f(y + 3)}" stroke="${scS}" stroke-width="0.7" fill="none" opacity="0.8"/>`; }); return d; };
  const knot = () => paint(puffShape(kx, 2.5, 5.6, 250), sc, scS, Lt, { seed: 251, wob: false, tones: [mix(sc, M.girlDots, 0.12)], pa: 0.3, inkW: 0.9 }) + paint([[kx - 2.4, 6], [kx + 3.4, 6.6], [kx + 4.4 + side, 16], [kx - 1 + side * 1.4, 18]], sc, scS, Lt, { seed: 252, amp: 0.2, tones: false, inkW: 0.9 }) + paint([[kx + 1.6, 6], [kx + 5.6, 6.4], [kx + 7.2 + side * 2, 12.2], [kx + 3 + side, 11.4]], sc, scS, Lt, { seed: 257, amp: 0.2, tones: false, inkW: 0.9 }) + qline([kx - 2, 0], [kx + side * 1.4, 3], [kx + 2, 5], 0.6, scS, 0.9);
  if (R.hback) return knot() + paint([[-F.rx * 1.1, 4], [-F.rx * 1.18, -8], [-8, -F.ry * 1.24], [2, -F.ry * 1.36], [10, -F.ry * 1.22], [F.rx * 1.14, -8], [F.rx * 1.08, 4], [0, 10]], sc, scS, Lt, { seed: 253, extra: fold() + dotField([-9, -F.ry * 1.2, 9, 4], 9, 254), tones: [mix(sc, M.girlDots, 0.1)], inkW: 1 });
  let s = knot();
  const hb = headBase(R, S.sk, S.skS, Lt); s += hb.s;
  const ex = hb.ex, ey = -1.2;
  s += `<path d="M${f(ex - 8)},${f(ey + 4.5)} Q${f(ex - 5.8)},${f(ey + 9)} ${f(ex - 2.6)},${f(ey + 10.6)} Q${f(ex - 6.4)},${f(ey + 8)} ${f(ex - 8)},${f(ey + 4.5)} Z" fill="${S.skS}" opacity="0.28"/>`;   // the high cheekbone wedge
  s += faceCommon(R, E, S, { hb, ey, ew: 3.0, eh: 2.55, iris: M.girlHair, browY: 5.2, brow: 0, browCol: mix(M.girlHair, M.gogoTempleT, 0.35), my: 8.4, mw: 2.4, ez: 1.12 });
  // age: 3 fine lines at each eye corner, 2 from nose to mouth (drawn in the shade skin)
  if (Math.abs(fx) < 0.85) [-1, 1].forEach((sg) => {
    for (let i = 0; i < 3; i++) s += `<path d="M${f(ex + sg * 8.3)},${f(ey - 0.4 + i * 1.5)} l${f(sg * 1.9)},${f(-0.6 + i * 1.1)}" stroke="${S.skS}" stroke-width="0.35" stroke-linecap="round" fill="none" opacity="0.9"/>`;
    for (let i = 0; i < 2; i++) s += `<path d="M${f(ex + sg * (2.5 + i * 0.7))},${f(4.6 + i * 0.4)} q${f(sg * 1.4)},${f(2.2)} ${f(sg * (0.9 + i * 0.5))},${f(5.2 - i * 0.3)}" stroke="${S.skS}" stroke-width="0.4" stroke-linecap="round" fill="none" opacity="0.85"/>`;
  });
  if (sl) for (let i = 0; i < 6; i++) { const sg = i < 3 ? -1 : 1; s += `<path d="M${f(hx + sg * (F.rx * 0.84 - (i % 3) * 1.1))},${f(-7.8 - sl + (i % 3) * 1.6 + sl)} l${f(sg * 1.6)},${f(1.4)}" stroke="${M.gogoTemple}" stroke-width="0.6" stroke-linecap="round" fill="none"/>`; }
  s += paint(wrapPts, sc, scS, Lt, { seed: 255, amp: 0.2, per: 4, tones: [mix(sc, M.girlDots, 0.1), mix(sc, scS, 0.5)], inkW: 1, shX: 0.18, extra: fold() + dotField([hx - 9, -F.ry * 1.3, hx + 9, -8 - sl], 9, 256) });
  return s;
}
function headSvg(R, E, Lt) {
  const inner = R.ch.name === "girl" ? girlHead(R, E, Lt) : gogoHead(R, E, Lt);
  return `<g transform="translate(${P(R.headC)}) rotate(${f(R.tilt)})">${inner}</g>`;
}

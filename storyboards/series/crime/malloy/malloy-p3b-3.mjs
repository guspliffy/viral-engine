// Iron Mike Malloy board, PART 3b slice 3: S59-S62 (112.76-120.85 s at 1x, black from 120.65). Builder p3b-3, 4 Dec 2026.
// Spec: SHOT-SPEC-P3.md S59-S62 (+ part rules). Contract: BOARD-CONTRACT.md. One owner: this file.
// Local helpers (lib gaps, no lib edits): e3Cam (a local mkCam so the door bottom lands on the spec px), shoePair (four pairs of shoes + cuffs),
// doorOpen (the lit doorway + swinging leaf over room()'s always-closed door), keys (S60-S61 spec keys), e5Cam world + floorAt + glass2d (S62).
// Captions: no CAP lines in P3 -> y 330, phrases from SHOT-SPEC-P3 section 0.
import * as R from "../../../../tools/svg2d/lib/crime-malloy-room.mjs";
import { mkCam, proj, P3, pth } from "../../../../tools/svg2d/lib/oldcel3d.mjs";
import { shape } from "../../../../tools/svg2d/lib/oldcel.mjs";

const n = (v) => Math.round(v * 100) / 100;
const E = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, u) => a + (b - a) * u;
const cap = (y, ph) => ({ x: 540, y, width: 940, ph });
const CY = 330, INK = "#2d241f";
const KEY = (k, f) => { if (f <= k[0][0]) return k[0][1]; for (let i = 0; i < k.length - 1; i++) if (f <= k[i + 1][0]) { const u = (f - k[i][0]) / (k[i + 1][0] - k[i][0]); const a = k[i][1], b = k[i + 1][1]; return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u); } return k[k.length - 1][1]; };
const stepE = (v, steps) => { v = cl(v); const s = Math.min(steps - 1, Math.floor(v * steps)), w = v * steps - s; return (s + E(w * 1.6)) / steps; };   // v 0..1 in `steps` little steps

export const shots = [];

// ================================================================ S59 112.76-114.40 they back out and shut the door
// Local cameras (the lib's E3 / E5 do not land the spec px): aimCam turns the eye C + lens f into a camera whose view puts world point P at screen (sx, sy).
function aimCam(C, f, P, sx, sy, psi0 = 0.9) {
  const mk = (psi, th) => mkCam(C, [C[0] + Math.sin(psi) * Math.cos(th), C[1] + Math.sin(th), C[2] - Math.cos(psi) * Math.cos(th)], f);
  let psi = psi0, p = 0.2;
  for (let i = 0; i < 60; i++) {
    const a = proj(mk(psi, p), P); if (!a) break;
    const h = 1e-4, a1 = proj(mk(psi + h, p), P), a2 = proj(mk(psi, p + h), P), e0 = a[0] - sx, e1 = a[1] - sy;
    const J = [[(a1[0] - a[0]) / h, (a2[0] - a[0]) / h], [(a1[1] - a[1]) / h, (a2[1] - a[1]) / h]], d = J[0][0] * J[1][1] - J[0][1] * J[1][0];
    psi -= (J[1][1] * e0 - J[0][1] * e1) / d; p -= (-J[1][0] * e0 + J[0][0] * e1) / d;
  }
  return mk(psi, p);
}
// S59: door bottom centre (1.5, 0, 0.6) at (700, 1480), eye 0.22, from the far end of the right wall so the hose lies along the skirting in the near right
const E3K = aimCam([1.05, 0.22, 3.45], 1000, [1.5, 0, 0.6], 700, 1480, 0.1);
const e3Cam = () => E3K;
const DOOR = [[1.5, 0, 0.2], [1.5, 0, 1.0], [1.5, 2.0, 1.0], [1.5, 2.0, 0.2]];
// four pairs of shoes + trouser cuffs seen from low in front: Tony (black + cream spats), Red (long tan), Undertaker (narrow black, tall), Fruit Man (brown)
const PAIRS = [
  { name: "red", x0: 330, y0: 1600, sc: 1.18, shoe: "#9A6B3E", shoeS: "#6E4A2A", trou: "#4F4A57", cuff: "#6C6676", gap: 90, len: 1.25 },
  { name: "tony", x0: 560, y0: 1650, sc: 1.28, shoe: "#241C1A", shoeS: "#120D0C", trou: "#38343C", cuff: "#E2D2AE", gap: 80, len: 1.0 },
  { name: "ut", x0: 800, y0: 1580, sc: 1.1, shoe: "#1B1514", shoeS: "#0D0909", trou: "#2A2630", cuff: "#4A4452", gap: 60, len: 0.9 },
  { name: "fruit", x0: 960, y0: 1630, sc: 1.2, shoe: "#6A4B36", shoeS: "#463020", trou: "#5A5240", cuff: "#7A7058", gap: 76, len: 1.0 },
];
function shoePair(p, x, y, s, op) {
  let o = `<g opacity="${n(op)}">`;
  for (const side of [-1, 1]) {
    const cx = x + side * p.gap * s / 2, w = 52 * s, L = 92 * s * p.len, top = y - 330 * s;
    // trouser leg + cuff (leg runs up out of the toe-low view), dark ink
    o += shape([[cx - w * 0.62, top], [cx + w * 0.62, top], [cx + w * 0.66, y - 62 * s], [cx - w * 0.66, y - 62 * s]], p.trou, { w: 5, seed: 700 + side, col: INK });
    o += shape([[cx - w * 0.7, y - 90 * s], [cx + w * 0.7, y - 90 * s], [cx + w * 0.74, y - 56 * s], [cx - w * 0.74, y - 56 * s]], p.cuff, { w: 5, seed: 710 + side, col: INK });
    // shoe: toe toward the viewer (down), heel up, slightly turned to the door (right)
    const toe = [[cx - w * 0.5, y - 58 * s], [cx + w * 0.5, y - 58 * s], [cx + w * 0.62, y - 10 * s + 0], [cx + w * 0.3, y + L * 0.28], [cx - w * 0.3, y + L * 0.3], [cx - w * 0.62, y - 6 * s]];
    o += shape(toe, p.shoe, { w: 6, seed: 720 + side, col: INK });
    o += `<path d="M${n(cx - w * 0.34)},${n(y + L * 0.18)} Q${n(cx)},${n(y + L * 0.3)} ${n(cx + w * 0.34)},${n(y + L * 0.18)}" stroke="${p.shoeS}" stroke-width="${n(5 * s)}" fill="none" stroke-linecap="round"/>`;
    o += `<path d="M${n(cx - w * 0.28)},${n(y - 40 * s)} L${n(cx - w * 0.24)},${n(y + 6 * s)}" stroke="#FFE4A5" stroke-width="${n(4 * s)}" stroke-linecap="round" opacity="0.5"/>`;
    o += `<ellipse cx="${n(cx)}" cy="${n(y + L * 0.34)}" rx="${n(w * 0.8)}" ry="${n(7 * s)}" fill="#150f0c" opacity="0.35"/>`;
  }
  return o + "</g>";
}
// the lit doorway while the door is open (warm hall) + the leaf swinging shut (a = degrees open; 0 = closed)
function doorOpen(K, a) {
  const q = P3(K, DOOR); if (!q) return "";
  const id = "e3dc" + Math.round(a * 10);
  let s = `<clipPath id="${id}"><path d="${pth(q)}Z"/></clipPath><g clip-path="url(#${id})">`;
  s += `<path d="${pth(q)}Z" fill="#D9A94A"/><path d="${pth(q)}Z" fill="#8D693A" opacity="0.35"/>`;
  if (a > 0.5) { const r = a * Math.PI / 180, L = 0.8, fz = 0.2 + L * Math.cos(r), fx = 1.5 + L * Math.sin(r), lf = P3(K, [[1.5, 0, 0.2], [fx, 0, fz], [fx, 2.0, fz], [1.5, 2.0, 0.2]]); if (lf) s += `<path d="${pth(lf)}Z" fill="#3A2A20" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`; }
  return s + `</g>`;
}
shots.push({
  id: "59", at: 112.76, end: 114.40, cap: cap(CY, "And his death certificate|never said gas."),
  fn: (u, x) => {
    const t = x.t, K = e3Cam();
    const strip = t < 113.80 ? 1 : 1 - E((t - 113.80) / 0.15);
    const openA = t < 113.50 ? 78 : t < 113.76 ? 78 * (1 - E((t - 113.50) / 0.26)) ** 1.5 : 0;
    let s = R.room(K, t, { strip, mike: false, lift: 3.2 });
    // room()'s own hose is dropped by the near plane from this eye: the tap hose down the wall and along the skirting, redone here
    s += R.hoseSvg(K, [[1.40, 0.77, 2.6], [1.41, 0.6, 2.61], [1.45, 0.4, 2.64], [1.47, 0.12, 2.7], [1.42, 0.0125, 2.95], [1.40, 0.0125, 3.12]], { dia: 0.03 });
    if (t < 113.77) s += doorOpen(K, openA);
    for (let i = 0; i < 4; i++) {
      const p = PAIRS[i], ts = 112.80 + 0.1 * i, te = 113.10 + 0.1 * i, v = stepE((t - ts) / (te - ts), 3);
      const ex = 640 + 18 * i, ey = 1500 - 6 * i, ps = p.sc * lerp(1, 0.5, v), op = 1 - E((v - 0.8) / 0.2);
      if (op > 0.02) s += shoePair(p, lerp(p.x0, ex, v), lerp(p.y0, ey, v), ps, op);
    }
    // dark settle: the darkest frame at 113.95 (the strip is off, the room stays >= 22 % mean)
    return `<g transform="translate(700 1480) scale(${n(1 + 0.03 * E(u / 1.64))}) translate(-700 -1480)">${s}</g>`;
  },
});

// ================================================================ S60 114.40-116.23 + S61 116.23-119.05: one take, E4 flat (Sol 5): the hand, the glass slips off the bed edge
const PIV = [645, 1265];
const e4Take = (t) => {
  const f = (t - 114.4) * 30, u = t - 114.4;
  // push: 1.000 -> 1.012 at 116.23 -> 1.032 at 119.05, linear after a 0.3 s ease-in (about the mitten centre, own wrapper)
  const g = u < 0.3 ? u * u / 0.6 : u - 0.15, sc = 1 + 0.00714 * g;
  const lean = KEY([[0, 11], [13, 17], [25, 13], [37, 20], [48, 11]], f % 48);
  const hand = { thumb: KEY([[0, 0], [63, 0], [95, 6], [110, 12], [139, 12]], f), glass: KEY([[0, [0, 0]], [105, [0, 0]], [115, [1, 3]], [122, [4, 18]], [131, [9, 66]], [139, [13, 124]]], f), tilt: KEY([[0, 12], [12, 12], [24, 15], [105, 15], [122, 24], [139, 38]], f) };
  let s = R.e4Flat(t, { push: 0, lean, hand });
  // shoulder breath under the blanket: +3 px at 114.90, +2 px at 116.10, none after (the bed layer rises, hand + glass stay)
  const pulse = (c, a) => a * Math.sin(Math.PI * cl((t - (c - 0.3)) / 0.6)) ** 2 * (t > c - 0.3 && t < c + 0.3 ? 1 : 0);
  const lift = pulse(114.90, 3) + pulse(116.10, 2);
  s = s.replace('<g id="e4-bed">', `<g id="e4-bed" transform="translate(0 ${n(-lift)})">`);
  return `<g transform="translate(${PIV[0]} ${PIV[1]}) scale(${n(sc)}) translate(${-PIV[0]} ${-PIV[1]})">${s}</g>`;
};
shots.push({ id: "60", at: 114.40, end: 116.23, fn: (u, x) => e4Take(x.t) });
shots.push({ id: "61", at: 116.23, end: 119.05, cap: { x: 540, y: CY, width: 600, ph: "Gas.|The one thing Mike couldn't drink." }, fn: (u, x) => e4Take(x.t) });

// ================================================================ S62 119.05-120.85 the glass lands, rolls, stops against the hose; black at 120.65
// S62: the floor hose point (-0.15, 0, 2.45) at (640, 1345), eye 0.20
const E5K = aimCam([0.1, 0.20, 1.9], 1100, [-0.15, 0.0125, 2.45], 640, 1345, 3.5);
const e5Cam = () => E5K;
// the floor point (y 0) under a screen px, Newton on (x, z)
function floorAt(K, sx, sy) {
  let x = 0, z = 2.0;
  for (let i = 0; i < 40; i++) {
    const a = proj(K, [x, 0, z]); if (!a) { z += 0.2; continue; }
    const h = 1e-3, b = proj(K, [x + h, 0, z]) || a, c = proj(K, [x, 0, z + h]) || a;
    const J = [[(b[0] - a[0]) / h, (c[0] - a[0]) / h], [(b[1] - a[1]) / h, (c[1] - a[1]) / h]], d = J[0][0] * J[1][1] - J[0][1] * J[1][0] || 1e-9, e0 = a[0] - sx, e1 = a[1] - sy;
    x -= (J[1][1] * e0 - J[0][1] * e1) / d; z -= (-J[1][0] * e0 + J[0][0] * e1) / d;
  }
  return [x, z];
}
const glass2d = (x, y, rot, s) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(s)}) translate(0 84)">${R.propTumbler({ level: 0.2 })}</g>`;
shots.push({
  id: "62", at: 119.05, end: 120.85,
  fn: (u, x) => {
    if (x.t >= 120.65) return `<rect x="-20" y="-20" width="1120" height="1960" fill="#000"/>`;
    const K = e5Cam();
    let s = R.room(K, x.t, { strip: 0, mike: false });
    // bottom of frame: the near plane leaves a black band under the floor; a dark floor tone covers it
    s += `<defs><linearGradient id="e5fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2C1F18" stop-opacity="0"/><stop offset="0.35" stop-color="#2C1F18"/></linearGradient></defs><rect x="-10" y="1700" width="1100" height="260" fill="url(#e5fl)"/>`;
    // the gas hose crossing the frame low-right (the glass comes to rest against it at ~ (690, 1320))
    const HP = "M960,1120 C820,1190 712,1250 706,1320 S690,1500 662,1960";
    s += `<path d="${HP}" stroke="${INK}" stroke-width="44" fill="none" stroke-linecap="round"/><path d="${HP}" stroke="#713F34" stroke-width="32" fill="none" stroke-linecap="round"/><path d="M958,1112 C818,1182 704,1244 698,1320 S682,1500 654,1960" stroke="#9A5A4A" stroke-width="6" fill="none" opacity="0.8"/><path d="M976,1134 C832,1204 722,1262 716,1320 S700,1500 672,1960" stroke="#4E302A" stroke-width="8" fill="none" opacity="0.7"/>`;
    const L = [420, 1180], Rp = [600, 1320], land = 0.03, r0 = 0.30, r1 = 1.20;
    if (u >= land) {
      const v = cl((u - r0) / (r1 - r0)), e = 1 - (1 - v) ** 2, cx = lerp(L[0], Rp[0], e), cy = lerp(L[1], Rp[1], e);
      const bounce = u < 0.3 ? -4 * Math.abs(Math.sin((u - land) * 14)) * (1 - (u - land) / 0.27) : 0;
      const rock = u > r1 ? 2 * Math.sin((u - r1) * 31) * (1 - (u - r1) / 0.2) * (u < r1 + 0.2 ? 1 : 0) : 0;
      const gx = cx + rock, gy = cy + bounce;
      s += `<ellipse cx="${n(gx)}" cy="${n(gy + 34)}" rx="95" ry="16" fill="#150f0c" opacity="0.5"/>`;
      // thin whiskey trail behind the glass
      if (e > 0.01) s += `<path d="M${L[0]},${L[1] + 10} L${n(cx - 10)},${n(cy + 12)}" stroke="#8A4A16" stroke-width="5" stroke-linecap="round" opacity="0.75"/><path d="M${L[0] + 6},${L[1] + 8} L${n(cx - 30)},${n(cy + 10)}" stroke="#F4B053" stroke-width="2" stroke-linecap="round" opacity="0.5"/>`;
      s += glass2d(gx, gy, 90, 0.89);
    }
    return s;
  },
});

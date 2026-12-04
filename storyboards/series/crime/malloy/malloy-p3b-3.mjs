// Iron Mike Malloy board, PART 3b slice 3: S59-S62 (112.76-120.85 s at 1x, black from 120.65). Builder p3b-3, 4 Dec 2026.
// Spec: SHOT-SPEC-P3.md S59-S62 (+ part rules). Contract: BOARD-CONTRACT.md. One owner: this file.
// Local helpers (lib gaps, no lib edits): e3Cam (a local mkCam so the door bottom lands on the spec px), man (four whole men backing out),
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
  { name: "red", x0: 330, y0: 1600, sc: 1.0, shoe: "#9A6B3E", shoeS: "#6E4A2A", trou: "#4F4A57", cuff: "#6C6676", coat: "#8A6A45", hatc: "#5C4630", hat: "cap", gap: 80, len: 1.25, h: 1.0 },
  { name: "tony", x0: 560, y0: 1650, sc: 1.08, shoe: "#241C1A", shoeS: "#120D0C", trou: "#38343C", cuff: "#E2D2AE", coat: "#2A2730", hatc: "#1C1A20", hat: "fedora", gap: 72, len: 0.9, h: 1.0 },
  { name: "ut", x0: 800, y0: 1580, sc: 0.95, shoe: "#1B1514", shoeS: "#0D0909", trou: "#2A2630", cuff: "#4A4452", coat: "#19161C", hatc: "#121014", hat: "stove", gap: 54, len: 1.1, h: 1.12 },
  { name: "fruit", x0: 960, y0: 1630, sc: 1.02, shoe: "#6A4B36", shoeS: "#463020", trou: "#5A5240", cuff: "#7A7058", coat: "#6B5A3C", hatc: "#4A3C28", hat: "bowler", gap: 68, len: 0.9, h: 0.95 },
];
// a whole man backing away, seen from low in front (S59 fix 4 Dec: legs + coat + arms + head under a low hat, no face marks): feet at (x, y), s = scale, op = opacity
function man(p, x, y, s, op) {
  const H = p.h, hipY = y - 430 * s * H, shY = hipY - 300 * s * H, hem = hipY + (80 + 70 * (p.len - 0.9)) * s, hd = shY - 78 * s;
  let o = `<g opacity="${n(op)}">`;
  for (const side of [-1, 1]) {
    const cx = x + side * p.gap * s / 2, w = 50 * s, L = 92 * s * p.len;
    o += shape([[cx - w * 0.7, hipY], [cx + w * 0.7, hipY], [cx + w * 0.62, y - 62 * s], [cx - w * 0.62, y - 62 * s]], p.trou, { w: 5, seed: 700 + side, col: INK });
    o += shape([[cx - w * 0.7, y - 90 * s], [cx + w * 0.7, y - 90 * s], [cx + w * 0.74, y - 56 * s], [cx - w * 0.74, y - 56 * s]], p.cuff, { w: 5, seed: 710 + side, col: INK });
    o += shape([[cx - w * 0.5, y - 58 * s], [cx + w * 0.5, y - 58 * s], [cx + w * 0.62, y - 10 * s], [cx + w * 0.3, y + L * 0.28], [cx - w * 0.3, y + L * 0.3], [cx - w * 0.62, y - 6 * s]], p.shoe, { w: 6, seed: 720 + side, col: INK });
    o += `<path d="M${n(cx - w * 0.34)},${n(y + L * 0.18)} Q${n(cx)},${n(y + L * 0.3)} ${n(cx + w * 0.34)},${n(y + L * 0.18)}" stroke="${p.shoeS}" stroke-width="${n(5 * s)}" fill="none" stroke-linecap="round"/>`;
    o += `<ellipse cx="${n(cx)}" cy="${n(y + L * 0.34)}" rx="${n(w * 0.8)}" ry="${n(7 * s)}" fill="#150f0c" opacity="0.35"/>`;
  }
  const sw = 96 * s, hw = 116 * s;   // shoulder / hem half width
  // arms hang at the sides, a skin mitten at each end
  for (const side of [-1, 1]) {
    const ax = x + side * (sw + 6 * s), bx = x + side * (hw + 26 * s), top = shY + 8 * s, bot = hipY + 90 * s;
    o += shape([[ax - 30 * s, top], [ax + 30 * s, top], [bx + 26 * s, bot], [bx - 26 * s, bot]], p.coat, { w: 5, seed: 730 + side, col: INK });
    o += shape([[bx - 22 * s, bot - 6 * s], [bx + 22 * s, bot - 6 * s], [bx + 18 * s, bot + 50 * s], [bx - 18 * s, bot + 50 * s]], "#C98F7A", { w: 4, seed: 735 + side, col: INK });
  }
  // coat: shoulders, body, hem over the thighs; a darker front opening
  o += shape([[x - 52 * s, shY - 14 * s], [x + 52 * s, shY - 14 * s], [x + sw, shY + 20 * s], [x + hw, hem], [x - hw, hem], [x - sw, shY + 20 * s]], p.coat, { w: 6, seed: 740, col: INK });
  o += `<path d="M${n(x)},${n(shY)} L${n(x)},${n(hem)}" stroke="${INK}" stroke-width="${n(5 * s)}" fill="none" opacity="0.55"/><path d="M${n(x - 40 * s)},${n(shY - 8 * s)} L${n(x)},${n(shY + 120 * s)} L${n(x + 40 * s)},${n(shY - 8 * s)}" stroke="${INK}" stroke-width="${n(4 * s)}" fill="#E8DCC0" fill-opacity="0.55" stroke-linejoin="round"/>`;
  // head under the hat: neck, a dark face (shadowed, no marks), hat per man
  o += shape([[x - 20 * s, shY - 20 * s], [x + 20 * s, shY - 20 * s], [x + 24 * s, hd + 30 * s], [x - 24 * s, hd + 30 * s]], "#9A6A58", { w: 4, seed: 750, col: INK });
  o += shape([[x - 42 * s, hd - 10 * s], [x - 46 * s, hd + 24 * s], [x - 20 * s, hd + 58 * s], [x + 20 * s, hd + 58 * s], [x + 46 * s, hd + 24 * s], [x + 42 * s, hd - 10 * s]], "#6A4638", { w: 5, seed: 751, col: INK });
  const hy = hd - 12 * s;
  if (p.hat === "cap") o += shape([[x - 56 * s, hy + 6 * s], [x - 44 * s, hy - 44 * s], [x + 44 * s, hy - 44 * s], [x + 62 * s, hy + 6 * s], [x + 8 * s, hy + 18 * s]], p.hatc, { w: 5, seed: 752, col: INK });
  else if (p.hat === "stove") o += shape([[x - 70 * s, hy + 6 * s], [x - 38 * s, hy], [x - 34 * s, hy - 120 * s], [x + 34 * s, hy - 120 * s], [x + 38 * s, hy], [x + 70 * s, hy + 6 * s], [x, hy + 20 * s]], p.hatc, { w: 5, seed: 753, col: INK });
  else if (p.hat === "bowler") o += shape([[x - 62 * s, hy + 8 * s], [x - 44 * s, hy - 14 * s], [x - 36 * s, hy - 62 * s], [x + 36 * s, hy - 62 * s], [x + 44 * s, hy - 14 * s], [x + 62 * s, hy + 8 * s], [x, hy + 20 * s]], p.hatc, { w: 5, seed: 754, col: INK });
  else o += shape([[x - 84 * s, hy + 8 * s], [x - 42 * s, hy - 6 * s], [x - 36 * s, hy - 70 * s], [x + 36 * s, hy - 70 * s], [x + 42 * s, hy - 6 * s], [x + 84 * s, hy + 8 * s], [x, hy + 24 * s]], p.hatc, { w: 5, seed: 755, col: INK });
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
    let s = R.room(K, t, { strip, mike: false, lift: 3.2, lever: 90 });   // lever 90: the tap stays turned from S58
    // room()'s own hose is dropped by the near plane from this eye: the tap hose down the wall and along the skirting, redone here
    s += R.hoseSvg(K, [[1.40, 0.77, 2.6], [1.41, 0.6, 2.61], [1.45, 0.4, 2.64], [1.47, 0.12, 2.7], [1.42, 0.0125, 2.95], [1.40, 0.0125, 3.12]], { dia: 0.03 });
    if (t < 113.77) s += doorOpen(K, openA);
    const men = [];
    for (let i = 0; i < 4; i++) {
      const p = PAIRS[i], ts = 112.80 + 0.1 * i, te = 113.10 + 0.1 * i, v = stepE((t - ts) / (te - ts), 3);
      const ex = 690 + 6 * i, ey = 1495 - 3 * i, ps = p.sc * lerp(1, 0.22, v), op = 1 - E((v - 0.88) / 0.12), y = lerp(p.y0, ey, v);
      if (op > 0.02) men.push([y, p, lerp(p.x0, ex, v), ps, op]);
    }
    men.sort((a, b) => a[0] - b[0]);   // far (small y) first
    for (const m of men) s += man(m[1], m[2], m[0], m[3], m[4]);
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
  const hand = { thumb: KEY([[0, 0], [63, 0], [95, 6], [110, 12], [139, 12]], f), glass: KEY([[0, [-34, -52]], [105, [-34, -52]], [115, [-32, -48]], [122, [-27, -30]], [131, [-8, 50]], [139, [13, 250]]], f), tilt: KEY([[0, 12], [12, 12], [24, 15], [105, 15], [122, 24], [139, 38]], f) };
  let s = R.e4Flat(t, { push: 0, lean, hand });
  // the glass sits IN the mitten: its layer goes behind the hand layer, the held position overlaps the palm (3D-free, the lib's order is glass over hand)
  { const iH = s.indexOf('<g id="e4-hand">'), iG = s.indexOf('<g id="e4-glass">'), iP = s.indexOf('<g id="e4-post">'); if (iH > 0 && iG > iH && iP > iG) s = s.slice(0, iH) + s.slice(iG, iP) + s.slice(iH, iG) + s.slice(iP); }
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
    // the glass drops in from the top at u 0 (continuing the S61 fall, rot from the S61 tilt 52) and lands on its side at 119.08, then ROLLS at once (half a turn, no pause) to the hose
    const L = [420, 1180], Rp = [598, 1292], land = 0.033, r1 = 1.20;
    let gx, gy, rot;
    if (u < land) { const q = u / land; gx = lerp(L[0] - 14, L[0], q); gy = lerp(-30, L[1], q * q); rot = lerp(56, 90, q); }
    else {
      const v = cl((u - land) / (r1 - land)), e = 1 - (1 - v) ** 2, cx = lerp(L[0], Rp[0], e), cy = lerp(L[1], Rp[1], e);
      const bounce = u < 0.3 ? -4 * Math.abs(Math.sin((u - land) * 14)) * (1 - (u - land) / 0.27) : 0;
      const rock = u > r1 ? 2 * Math.sin((u - r1) * 31) * (1 - (u - r1) / 0.2) * (u < r1 + 0.2 ? 1 : 0) : 0;
      gx = cx + rock; gy = cy + bounce; rot = 90 + 180 * e + rock * 1.5;
      // thin whiskey trail behind the glass
      if (e > 0.01) s += `<path d="M${L[0]},${L[1] + 10} L${n(cx - 10)},${n(cy + 12)}" stroke="#8A4A16" stroke-width="5" stroke-linecap="round" opacity="0.75"/><path d="M${L[0] + 6},${L[1] + 8} L${n(cx - 30)},${n(cy + 10)}" stroke="#F4B053" stroke-width="2" stroke-linecap="round" opacity="0.5"/>`;
    }
    if (u >= land) s += `<ellipse cx="${n(gx)}" cy="${n(gy + 34)}" rx="95" ry="16" fill="#150f0c" opacity="0.5"/>`;
    s += glass2d(gx, gy, rot, 0.89);
    // ONE gas hose: the room's 3D floor run from the far wall to (-0.7, 2.5), where the room's own under-bed piece takes over (room() drops its tap run from this eye, so it is redone here from the floor)
    s += R.hoseSvg(K, [[0.2, 0.0125, 3.05], [0.15, 0.0125, 2.7], [-0.15, 0.0125, 2.45], [-0.45, 0.0125, 2.42], [-0.7, 0.0125, 2.5], [-0.9, 0.0125, 2.9]]);
    return s;
  },
});

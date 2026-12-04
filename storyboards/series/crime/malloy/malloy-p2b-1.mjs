// Iron Mike Malloy board, PART 2b slice 1: S32-S35 (63.45-71.63 s at 1x), the park. Builder p2b-1, 4 Dec 2026. Spec: SHOT-SPEC-P2.md S32-S35.
// Contract: BOARD-CONTRACT.md. One owner: this file. No lib edits; local helpers (lib gaps):
//   about(): "push about (px,py)" as a cam (the contract cam puts the page point at the screen centre, so cx,cy are solved so (px,py) stays fixed)
//   lyingChest (S32): Mike's chest + open collar + head as a screen-space close-up (the lib has only the Sol lying figure and a round placeholder)
//   murphyHands (S32): Murphy's two sleeves + pinch/open mittens from the right edge
//   heldBucket / bucketMan (S33): the held bucket (local flat) + the faceless bucket man silhouette; the lib's ground bucket is covered by a snow patch
//     while the man holds his (director decision, BOARD-FINDINGS Park); ice crust / water sheet / splash / icicles are local flat shapes
//   flake (S35): the lit snowflake + frost flecks; far blurred flakes
// Captions: the P2 blocks carry no CAP line: y 330 (above the 640 face line), phrases from the L19 / L20 text.
import * as O from "../../../../tools/svg2d/lib/crime-malloy-out.mjs";
import { mikeCh, mikeLyingSol, MIKE } from "../../../../tools/svg2d/lib/crime-malloy-mike.mjs";
import { mitten } from "../../../../tools/svg2d/lib/kit/mitten.mjs";
import { shape, ink, ell, n } from "../../../../tools/svg2d/lib/oldcel.mjs";

const { CAM, snowPark, parkSol, snowAll, breath, dolly, keyed, PM, PARKLIPS } = O;
const E = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const ramp = (u, a, b) => E((u - a) / (b - a));
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const hash = (i, s = 1) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const cap = (y, ph) => ({ x: 540, y, width: 940, ph });
const CY = 330;
const INK = MIKE.ink;
// cam that keeps page point (px, py) fixed on the screen while scaling by z (the contract cam sends (cx, cy) to the centre)
const about = (px, py, z) => ({ z, cx: px - (px - 540) / z, cy: py - (py - 960) / z });
// Mike variants by frost (frost is a build option of the skin): 0, 0.34, 0.67, 1
const FR = [0, 0.34, 0.67, 1];
const MK = FR.map((f) => mikeCh("A", { open: 0.55, frost: f, hat: false }));
const mikeHead = (fi, o) => MK[fi].skin.head({ yaw: 0, nod: 0, blink: 0, expr: { s: "sleep", noCollar: true }, owner: "p2b1", ...o });
const rot = (p, c, deg) => { const a = deg * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), dx = p[0] - c[0], dy = p[1] - c[1]; return [c[0] + dx * ca - dy * sa, c[1] + dx * sa + dy * ca]; };
const P = (pts) => pts.map((p) => `${n(p[0])},${n(p[1])}`).join(" ");

// ================================================================ S32 helpers
const HEAD32 = { x: 380, y: 820, k: 300, tilt: -50 };   // face 330 px at (380, 820)
const V32 = (o) => { const L = [545 - 100 * o, 1030 + 6 * o], R = [575 + 100 * o, 1046], A = [560, 1062 + 210 * o]; return { L, R, A }; };
function lyingChest(o, fi) {
  const { L, R, A } = V32(o); let s = "";
  const sh = (pts, fill, w = 6, e = {}) => shape(pts, fill, { w, col: INK, ...e });
  // coat mass diagonal from the shoulders to the lower right, snow left of it
  s += sh([[190, 1000], [330, 975], [480, 1010], [700, 1034], [900, 1070], [1020, 1200], [1090, 1380], [1090, 1920], [420, 1920], [330, 1620], [262, 1300]], MIKE.coat, 7, { seed: 3201 });
  s += shape([[262, 1300], [330, 1620], [420, 1920], [520, 1920], [430, 1600], [360, 1300]], MIKE.coatS, { line: false, seed: 3202 });
  s += shape([[700, 1100], [900, 1150], [1090, 1420], [1090, 1920], [820, 1920], [830, 1500]], MIKE.coatS, { line: false, seed: 3203 });
  // patch + toggle detail low on the coat (reads as the same coat as Sol)
  s += sh([[520, 1560], [650, 1540], [670, 1680], [530, 1700]], MIKE.patch1, 4, { seed: 3204 });
  // lapels
  s += sh([[470, 1010], [330, 1010], [300, 1200], [420, 1420], [470, 1330]].map((p, i) => i === 4 ? [A[0] - 30, A[1] + 70] : p), MIKE.coatS, 5, { seed: 3205 });
  s += sh([[640, 1030], [800, 1070], [790, 1280], [690, 1420], [640, A[1] + 70]], MIKE.coatS, 5, { seed: 3206 });
  // shirt under the V, skin V, collar flaps
  s += sh([[452, 1010], [650, 1030], [R[0] + 20, R[1] + 40], [A[0] + 60, A[1] + 25], [A[0] - 60, A[1] + 25], [L[0] - 20, L[1] + 40]], MIKE.cream, 4, { seed: 3207 });
  if (o > 0.02) {
    s += sh([L, R, A], MIKE.skin, 5, { seed: 3208 });
    s += shape([[L[0] + 30, L[1] + 8], [R[0] - 20, R[1] + 8], [A[0] + 10, A[1] - 40]], MIKE.skinS, { line: false });
    s += ink([[A[0] - 25, A[1] - 90], [A[0] - 12, A[1] - 70], [A[0] - 30, A[1] - 55]], { w: 3, col: INK, seed: 3209 });
    s += ink([[A[0] + 30, A[1] - 110], [A[0] + 44, A[1] - 92], [A[0] + 28, A[1] - 78]], { w: 3, col: INK, seed: 3210 });
    s += sh([[L[0] + 12, L[1] - 6], [L[0] - 80, L[1] + 56], [L[0] - 56, L[1] + 150], [L[0] + 30, L[1] + 92]], MIKE.cream, 5, { seed: 3211 });
    s += sh([[R[0] - 12, R[1] - 6], [R[0] + 80, R[1] + 56], [R[0] + 56, R[1] + 150], [R[0] - 30, R[1] + 92]], MIKE.cream, 5, { seed: 3212 });
  } else {
    s += ink([[560, 1050], [560, 1200]], { w: 4, col: INK, seed: 3213 });
    for (const y of [1085, 1150]) s += `<circle cx="560" cy="${y}" r="7" fill="${MIKE.brass}" stroke="${INK}" stroke-width="3"/>`;
  }
  // the head, tilted toward the chest, face 330 px
  s += mikeHead(fi, { ...HEAD32, owner: "p2b1s32" });
  return s;
}
// a hand reaching along `dir` to `target` (fingertips at the target), sleeve from `from`
function murphyHand(from, target, pose, id) {
  const dx = target[0] - from[0], dy = target[1] - from[1], d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, sc = 0.7, reach = 255 * sc;
  const w = [target[0] - ux * reach, target[1] - uy * reach];   // wrist
  const a = Math.atan2(ux, -uy) * 180 / Math.PI, SL = "#4a4458", SLS = "#332f40";
  const sleeve = `<path d="M${n(from[0])},${n(from[1])} L${n(w[0])},${n(w[1])}" stroke="${INK}" stroke-width="112" stroke-linecap="round" fill="none"/><path d="M${n(from[0])},${n(from[1])} L${n(w[0])},${n(w[1])}" stroke="${SL}" stroke-width="98" stroke-linecap="round" fill="none"/>`
    + `<path d="M${n(from[0])},${n(from[1] + 36)} L${n(w[0])},${n(w[1] + 36)}" stroke="${SLS}" stroke-width="50" stroke-linecap="round" fill="none" opacity="0.7"/>`;
  return sleeve + mitten({ x: w[0], y: w[1], ang: a, scale: sc, pose, skin: "#D99A7A", skinS: "#B07458", line: INK, w: 5, owner: id });
}
const button = (x, y) => `<circle cx="${n(x)}" cy="${n(y)}" r="8" fill="${MIKE.brass}" stroke="${INK}" stroke-width="3"/>`;

// ================================================================ S32 63.45-65.20
const LIPS32 = [432, 884];
export const shots = [];
shots.push({
  id: "32", at: 63.45, end: 65.20, cap: cap(CY, "Opened his shirt.|Poured five gallons of water on his chest."),
  cam: (u) => about(440, 950, 1 + 0.06 * E(u / 1.75)),
  fn: (u, x) => {
    const K = CAM.D1, o = ramp(u, 0.3, 0.6), fi = u < 0.55 ? 0 : u < 1.05 ? 1 : 2;
    let s = snowPark(K, u, { drawMikeAt: () => "", bucket: { tip: 0, ice: 0 } }) + snowAll(u);
    s += lyingChest(o, fi);
    x.K.face(380, 820, 165);
    // Murphy's hands: pinch on the collar edges, then open and lift away
    const { L, R } = V32(o), lift = ramp(u, 0.62, 1.0), pinch = u < 0.62 ? "pinch" : "open";
    const tL = [L[0] - 6 - 50 * lift, L[1] + 40 - 55 * lift], tR = [R[0] + 6 + 40 * lift, R[1] + 46 - 50 * lift];
    s += murphyHand([1260, 1560], tR, pinch, "murphyB") + murphyHand([1280, 640], tL, pinch, "murphyA");
    // two buttons pop at 63.75 and drop into the snow
    for (const [i, b] of [[0, { p0: [520, 1090], p1: [210, 1560], vy: -150 }], [1, { p0: [600, 1110], p1: [300, 1690], vy: -120 }]]) {
      const w = (u - 0.3 - 0.05 * i) / 0.55; if (w < 0) continue; const q = cl(w), px = lerp(b.p0[0], b.p1[0], q), py = lerp(b.p0[1], b.p1[1], q * q) + b.vy * q * (1 - q) * 2;
      s += button(px, py);
    }
    // breath cloud 1 (loop at 1.5x, 64.05-64.85), cloud 2 smaller (64.85-65.20), gone by the cut
    if (u > 0.6 && u < 1.5) s += breath((u - 0.6) * 1.5, LIPS32, { k: 1 - ramp(u, 1.2, 1.5) });
    if (u >= 1.4) { const k2 = 0.7 * (1 - ramp(u, 1.5, 1.74)); if (k2 > 0.01) s += `<g transform="translate(${LIPS32[0]} ${LIPS32[1]}) scale(0.7) translate(${-LIPS32[0]} ${-LIPS32[1]})">${breath((u - 1.4) * 1.5, LIPS32, { k: k2 / 0.7 * 0.7 })}</g>`; }
    return s;
  },
});

// ================================================================ S33 65.20-68.25
const D2F = [0.6, 0.8, 3.4], GB = [1.1, 0, 3.0];
const HELD = [620, 563];   // held bucket centre
const SC_HELD = 1.5, PIV = [0, -115];   // local pivot (body centre); local origin = base centre
function heldBucket(cx, cy, scale, tipDeg) {
  const body = `<g transform="translate(${n(cx)} ${n(cy)}) rotate(${n(-tipDeg)}) scale(${n(scale)}) translate(0 115)">`
    + shape([[-100, -230], [100, -230], [86, 0], [-86, 0]], PM.bucket, { seed: 3301, w: 5, col: INK })
    + shape([[30, -230], [100, -230], [86, 0], [40, 0]], PM.bucketS, { line: false })
    + shape(ell(0, -230, 100, 24, 12), PM.bucketS, { seed: 3302, w: 5, col: INK }) + shape(ell(0, -226, 82, 15, 12), "#3c4058", { seed: 3303, w: 3, col: INK })
    + ink([[-100, -232], [-132, -330], [0, -372], [132, -330], [100, -232]], { w: 6, col: INK, seed: 3304 })
    + `</g>`;
  return body;
}
// local point of the held bucket -> page
const heldPt = (loc, cx, cy, scale, tipDeg) => rot([cx + (loc[0]) * scale, cy + (loc[1] + 115) * scale], [cx, cy], -tipDeg);
function iceCrust(c, sp) {   // crust over the chest at c, white edges first
  if (sp < 0.03) return "";
  let s = `<g opacity="${n(Math.min(1, sp * 1.6))}">` + shape(ell(c[0], c[1], 190 * (0.5 + 0.5 * sp), 82 * (0.5 + 0.5 * sp), 16), "#7e9fca", { seed: 3410, w: 4, col: "#3b4a70" });
  s += shape(ell(c[0] - 8, c[1] - 6, 160 * (0.5 + 0.5 * sp), 60 * (0.5 + 0.5 * sp), 16), PM.ice, { seed: 3411, w: 3, col: "#3b4a70" });
  for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2 + 0.2, L = (50 + 60 * hash(i, 3)) * sp, bx = c[0] + Math.cos(a) * 150 * sp, by = c[1] + Math.sin(a) * 62 * sp, tx = bx + Math.cos(a) * L, ty = by + Math.sin(a) * L * 0.7 - 36 * sp * hash(i, 5), w = 14;
    s += shape([[bx - Math.sin(a) * w, by + Math.cos(a) * w * 0.5], [tx, ty], [bx + Math.sin(a) * w, by - Math.cos(a) * w * 0.5]], i % 2 ? PM.ice : "#f4faff", { seed: 3420 + i, w: 3, col: "#3b4a70" }); }
  return s + `</g>`;
}
// wet dark patch on the coat (stays after the splash is gone), ellipse (cx,cy) rx,ry rotated rot degrees, grown by k 0..1
function wetPatch(cx, cy, rx, ry, rot, k, seed) {
  if (k < 0.02) return "";
  const pts = ell(0, 0, rx * k, ry * k, 14).map((p) => rot2(p, rot));
  return `<g transform="translate(${n(cx)} ${n(cy)})" opacity="0.82">` + shape(pts, "#2f2a3c", { seed, w: 0, line: false }) + `</g>`
    + `<g transform="translate(${n(cx)} ${n(cy)})" opacity="0.5">` + shape(ell(-rx * 0.15, -ry * 0.2, rx * 0.55 * k, ry * 0.4 * k, 12).map((p) => rot2(p, rot)), "#3d3a52", { seed: seed + 1, line: false }) + `</g>`;
}
const rot2 = (p, deg) => { const a = deg * Math.PI / 180; return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; };
// Mike's shirt opened wide over the chest (matches S32's V: skin V, cream flaps), axis from the neck T down to the tip A
function openShirt() {
  const T = [322, 1198], d = [0.6, 0.8], q = [0.8, -0.6], A = [T[0] + d[0] * 150, T[1] + d[1] * 150];
  const at = (b, k, e) => [b[0] + q[0] * k + d[0] * e, b[1] + q[1] * k + d[1] * e];
  return shape([at(T, -84, 0), at(T, 84, 0), at(A, 40, 28), at(A, -40, 28)], MIKE.cream, { seed: 3350, w: 5, col: INK })
    + shape([at(T, -56, 4), at(T, 56, 4), at(A, 0, 10)], MIKE.skin, { seed: 3351, w: 4, col: INK })
    + shape([at(T, -20, 10), at(T, 56, 4), at(A, 0, 10)], MIKE.skinS, { line: false });
}
function bucketMan(u, hands) {   // faceless silhouette looming from the top edge
  const C = "#2f2b3b", CS = "#24212e"; let s = "";
  s += shape([[250, -20], [980, -20], [960, 250], [880, 420], [440, 440], [310, 300]], C, { seed: 3501, w: 7, col: INK });
  s += shape([[560, 120], [980, -20], [960, 250], [880, 420], [740, 330]], CS, { line: false });
  s += shape(ell(600, 190, 98, 112, 16), "#3b2f33", { seed: 3502, w: 6, col: INK });   // head, in the hat's shadow
  s += shape([[420, 150], [510, 60], [690, 56], [790, 150], [680, 176], [520, 178]], CS, { seed: 3503, w: 6, col: INK });   // bowler crown
  s += shape(ell(605, 182, 235, 36, 16), "#25222f", { seed: 3504, w: 6, col: INK });   // brim over the face
  return s + hands;
}
shots.push({
  id: "33", at: 65.20, end: 68.25,
  cam: () => ({ z: 1, cx: 540, cy: 960 }),
  fn: (u, x) => {
    const K = dolly(CAM.D2, 0.06 * E(u / 3.05), D2F);
    const SG = O.toCam(K, GB), gq = O.proj(K, GB), sg = K.f3 * 0.00148 / SG[2];   // ground bucket scale (px per local unit)
    const tip = ramp(u, 0.3, 0.6), tipDeg = 100 * tip, held = u < 2.6, fall = ramp(u, 2.6, 2.75), landed = u >= 2.75;
    const rollT = ramp(u, 2.75, 3.05);
    const ice = ramp(u, 0.8, 1.6);
    const MIKE33 = `<g transform="translate(88.5 317) scale(0.7)">${mikeLyingSol({ head: [245, 1090], boots: [840, 1760], hat: [-3000, -3000], t: u })}</g>`;
    let s = snowPark(K, u, { drawMikeAt: () => MIKE33, bucket: { tip: landed ? lerp(0.78, 1, rollT) : 1, ice } }) + snowAll(u);
    // cover the lib's ground bucket (it sits across Mike's legs) until the man's bucket lands on it; Mike's legs are redrawn over the patch
    if (!landed) {
      const cc = [575, 1385];
      s += `<defs><filter id="p2b33blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter><clipPath id="p2b33cut"><ellipse cx="${cc[0]}" cy="${cc[1]}" rx="205" ry="165"/></clipPath></defs>`
        + `<ellipse cx="${cc[0]}" cy="${cc[1]}" rx="178" ry="138" fill="#cad6e7" filter="url(#p2b33blur)"/><g clip-path="url(#p2b33cut)">${MIKE33}</g>`;
    }
    const C = [380, 1240];   // chest (the Sol lying figure scaled 0.7 puts the open coat here)
    x.K.face(260, 1080, 100);
    s += openShirt();
    const wetK = ramp(u, 0.9, 1.7), crust = ice * (1 - ramp(u, 2.3, 3.0));
    s += wetPatch(395, 1328, 125, 62, 40, wetK, 3360);
    s += iceCrust(C, crust);
    // water sheet from the lip, 66.00-66.50 on, then the tail runs out
    const lip = heldPt([0, -230], HELD[0], HELD[1], SC_HELD, tipDeg), sh0 = 0.8, shHead = ramp(u, sh0, sh0 + 0.25), shTail = ramp(u, 1.35, 1.65);
    if (u > sh0 && shTail < 1) {
      const y0 = lip[1] + 10 + (C[1] - lip[1]) * shTail, y1 = lip[1] + 10 + (C[1] - 20 - lip[1]) * shHead, wob = (yy) => 14 * Math.sin(yy * 0.03 + u * 14), xl = (yy) => lerp(lip[0] - 50, C[0] - 70, (yy - lip[1]) / (C[1] - lip[1])), xr = (yy) => lerp(lip[0] + 40, C[0] + 70, (yy - lip[1]) / (C[1] - lip[1]));
      if (y1 > y0 + 4) { const ys = [0, 1, 2, 3, 4, 5].map((i) => lerp(y0, y1, i / 5)); const col = ice > 0.4 ? mixC("#9fc4e0", PM.ice, ice) : "#9fc4e0";
        s += shape([...ys.map((yy) => [xl(yy) + wob(yy), yy]), ...ys.slice().reverse().map((yy) => [xr(yy) + wob(yy + 40), yy])], col, { seed: 3430, w: 4, col: "#3b4a70" });
        s += shape([[xl(y0) + 20, y0], [xl(y0) + 40, y0], [xl(y1) + 60, y1], [xl(y1) + 30, y1]], "#e6f3fb", { line: false }); }
    }
    // splash: 14 drops fan up and fall back
    if (u > 1.05 && u < 1.7) for (let i = 0; i < 14; i++) { const t = u - 1.05 - 0.02 * (i % 4), a = (-150 + i * 21) * Math.PI / 180 * 0.9 - Math.PI / 2 + 0.1 * (i % 3), v = 330 + 140 * hash(i, 7);
      if (t < 0) continue; const px = C[0] + 20 + Math.cos(a) * v * t * 0.8, py = C[1] - 30 + Math.sin(a) * v * t + 780 * t * t, op = 1 - ramp(t, 0.35, 0.6); if (op < 0.02) continue;
      s += `<ellipse cx="${n(px)}" cy="${n(py)}" rx="${n(8 - 3 * (i % 3) * 0.5)}" ry="${n(11 - 2 * (i % 3) * 0.5)}" fill="${ice > 0.5 ? PM.ice : "#9fc4e0"}" stroke="#3b4a70" stroke-width="2.5" opacity="${n(op)}"/>`; }
    // Mike's one small breath at 67.0 (u 1.8)
    if (u > 1.5 && u < 2.9) s += `<g transform="translate(346 1094) scale(0.6) translate(-346 -1094)">${breath((u - 1.5) * 1.1, [346, 1094], { k: 1 })}</g>`;
    // the bucket man's silhouette + held bucket (tipping 65.50-65.80, released 67.80)
    let bx = HELD[0], by = HELD[1], bs = SC_HELD, bdeg = tipDeg;
    if (u >= 2.6) { const fq = fall; bx = lerp(HELD[0], 585, fq); by = lerp(HELD[1], 1390, fq * fq); bs = lerp(SC_HELD, 1.0, fq); bdeg = lerp(100, 58, fq); }
    const gripP = heldPt([0, -300], HELD[0], HELD[1], SC_HELD, tipDeg), underP = heldPt([0, 40], HELD[0], HELD[1], SC_HELD, tipDeg)   /* hands stay where the grip was: arms keep their length while the bucket drops */, open = held ? 0 : 1, up = held ? 0 : ramp(u, 2.6, 2.9) * 70;
    const hnd = (p, a, pose, id) => mitten({ x: p[0], y: p[1], ang: a, scale: 0.8, pose, skin: "#3a3340", skinS: "#262230", line: INK, w: 5, owner: id });
    let hands = "";
    const SLV = (a, b) => `<path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])}" stroke="${INK}" stroke-width="100" stroke-linecap="round"/><path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])}" stroke="#2f2b3b" stroke-width="86" stroke-linecap="round"/>`;
    const gw = [gripP[0] - 105 - 20 * open, gripP[1] - up * 0.6], uw = [underP[0] + 115 + 30 * open, underP[1] + 20 - up * 0.3];
    hands += SLV([250, 150], gw) + hnd(gw, 90, held ? "grip" : "open", "bm1") + SLV([930, 190], uw) + hnd(uw, -90, "open", "bm2");
    s += bucketMan(u, "");
    // 3 icicles freeze under the lip at 67.40 (hang from the lip, fall with the bucket)
    const ic = ramp(u, 2.2, 2.45);
    s += heldBucket(bx, by, bs, bdeg);
    if (ic > 0.02) { const lp = heldPt([0, -230], bx, by, bs, bdeg); for (const [dx, dy, L] of [[-30, 20, 70], [4, 34, 100], [38, 22, 60]]) s += shape([[lp[0] + dx - 9, lp[1] + dy], [lp[0] + dx + 9, lp[1] + dy], [lp[0] + dx + 1, lp[1] + dy + L * ic]], PM.ice, { seed: 3440 + dx, w: 3, col: "#3b4a70" }); }
    s += hands;
    return s;
  },
});
function mixC(a, b, t) { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const A = h(a), B = h(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, "0")).join(""); }

// ================================================================ S34 68.25-69.62 (hero image I6, the Sol 3 picture)
shots.push({
  id: "34", at: 68.25, end: 69.62, cap: null,
  fn: (u, x) => {
    const f = Math.min(41, Math.round(u * 30)), push = keyed([[0, 0], [45, 0.012], [90, 0.026]], f);
    let s = parkSol(u, { push, mike: mikeLyingSol, drawBowlerGround: () => "" }) + snowAll(u);
    s += wetPatch(392, 1385, 160, 88, 42, 1, 3361);   // the splash is gone, the coat stays wet (patch grown in S33)
    const bt = u - 0.27;   // cycle starts 68.52, peak on 69.05
    if (bt > 0 && u < 1.05) s += breath(bt, PARKLIPS, { k: 0.7 * (1 - ramp(u, 0.82, 1.02)) });
    // 69.45 a little snow slides off the near tree's lowest fork: 6 flakes, 0.3 s
    const w = (u - 1.2) / 0.3;
    if (w > 0 && w < 1.2) for (let i = 0; i < 6; i++) { const px = 92 + 18 * (i - 2.5) + 6 * hash(i, 2), py = 520 + 150 * w * w * (1 + 0.3 * hash(i, 4)) + 8 * i, op = 1 - ramp(w, 0.8, 1.2);
      s += `<ellipse cx="${n(px)}" cy="${n(py)}" rx="${n(9 + 3 * hash(i, 9))}" ry="${n(7 + 2 * hash(i, 8))}" fill="#eef3fb" stroke="#8ea4c8" stroke-width="2" opacity="${n(op)}"/>`; }
    return s;
  },
});

// ================================================================ S35 69.62-71.63
const HEAD35 = { x: 540, y: 960, k: 680, tilt: 0 };
const hT = (x, y) => [540 + (x - 540) * 680 / 640, 960 + (y - 1000) * 680 / 640];   // a point of the k 640 test head -> placed head
function flake(x, y, r, a = 1, rotd = 0) {
  let q = `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rotd)})" opacity="${n(a)}">`;
  for (let i = 0; i < 3; i++) q += `<path d="M${n(-r)},0 L${n(r)},0" transform="rotate(${i * 60})" stroke="#f4faff" stroke-width="${n(Math.max(2.5, r * 0.22))}" stroke-linecap="round"/>`;
  return q + `<circle r="${n(r * 0.28)}" fill="#ffffff"/></g>`;
}
shots.push({
  id: "35", at: 69.62, end: 71.63, cap: cap(CY, "He didn't even wake up."),
  cam: (u) => ({ z: 1 + 0.025 * E(u / 2.01), cx: 540, cy: 960 }),
  fn: (u, x) => {
    const K = CAM.D4, fi = u < 1.2 ? 2 : 3;
    let s = snowPark(K, u, { drawMikeAt: () => "", bucket: { tip: 1, ice: 1 } });
    // snow-blue bank behind the head, out-of-focus far flakes
    s += `<rect x="-40" y="-40" width="1160" height="2000" fill="#3a4c78" opacity="0.55"/>`;
    s += shape([[-40, 1500], [200, 1380], [560, 1430], [900, 1360], [1120, 1440], [1120, 1960], [-40, 1960]], "#a9bddb", { seed: 3601, w: 3, col: "#4b5f8c" });
    s += `<ellipse cx="540" cy="1000" rx="520" ry="610" fill="#d9a09a" opacity="0"/>`;
    // neck, collar and coat shoulders under the head (the head sits on a body), the near drift lapping over the lowest coat
    s += shape([[40, 1960], [60, 1620], [190, 1430], [380, 1340], [700, 1340], [890, 1430], [1030, 1620], [1060, 1960]], MIKE.coat, { seed: 3620, w: 7, col: INK });
    s += shape([[700, 1340], [890, 1430], [1030, 1620], [1060, 1960], [800, 1960], [860, 1600]], MIKE.coatS, { line: false, seed: 3621 });
    s += shape([[420, 1230], [660, 1230], [680, 1400], [540, 1470], [400, 1400]], MIKE.skin, { seed: 3622, w: 6, col: INK });   // neck
    s += shape([[420, 1230], [660, 1230], [670, 1330], [410, 1330]], MIKE.skinS, { line: false, seed: 3623 });
    s += shape([[400, 1320], [330, 1420], [370, 1560], [540, 1500], [470, 1380]], MIKE.cream, { seed: 3624, w: 6, col: INK });   // open collar flaps
    s += shape([[680, 1320], [750, 1420], [710, 1560], [540, 1500], [610, 1380]], MIKE.cream, { seed: 3625, w: 6, col: INK });
    s += shape([[300, 1360], [400, 1330], [470, 1420], [380, 1580], [240, 1560]], MIKE.coatS, { seed: 3626, w: 6, col: INK });   // lapels
    s += shape([[780, 1360], [680, 1330], [610, 1420], [700, 1580], [840, 1560]], MIKE.coatS, { seed: 3627, w: 6, col: INK });
    for (const [bx, by, w] of [[190, 1470, 150], [880, 1480, 160], [520, 1540, 110]]) s += shape([[bx - w, by + 30], [bx - w * 0.6, by - 26], [bx, by - 36], [bx + w * 0.6, by - 20], [bx + w, by + 30], [bx, by + 48]], "#eaf1fa", { seed: 3630 + bx, w: 4, col: "#8ea4c8" });   // snow on the shoulders
    s += shape([[-40, 1780], [220, 1690], [560, 1740], [900, 1670], [1120, 1760], [1120, 1960], [-40, 1960]], "#a9bddb", { seed: 3640, w: 3, col: "#4b5f8c" });
    s += mikeHead(fi, { ...HEAD35, owner: "p2b1s35" });
    x.K.face(540, 960, 330);
    // 3 frost flecks on the lashes (left eye centre ~ (415, 975))
    for (const [fx0, fy0, r] of [[262, 1024, 7], [318, 1062, 6], [385, 1052, 7]]) { const [fx, fy] = hT(fx0, fy0); s += `<circle cx="${n(fx)}" cy="${n(fy)}" r="${r}" fill="#f4faff" stroke="#8ea4c8" stroke-width="2"/>`; }
    // the flake drifts in 70.02-70.62 (u 0.4-1.0), lands on the left lashes and stays
    const p = ramp(u, 0.4, 1.0), fxp = lerp(690, hT(330, 1050)[0], p) + 40 * Math.sin(p * 5) * (1 - p), fyp = lerp(560, hT(330, 1050)[1], p * p * 0.4 + p * 0.6);
    if (u > 0.4) { s += `<circle cx="${n(fxp)}" cy="${n(fyp)}" r="${n(34 + 20 * ramp(u, 0.9, 1.2))}" fill="#ffffff" opacity="${n(0.25 * (0.6 + 0.4 * ramp(u, 0.9, 1.2)))}"/>` + flake(fxp, fyp, 24, 1, p * 140); }
    // thinnest breath from the lower edge 70.82-71.10 (u 1.2-1.48), opacity 0.15, rises past the nose
    if (u > 1.2 && u < 1.5) { const b = (u - 1.2) / 0.28, by = lerp(1760, 1230, b), op = 0.15 * Math.sin(Math.PI * cl(b)); s += `<g opacity="${n(op * 2.2)}">${[[0, 0, 150], [-90, 30, 110], [95, -20, 120]].map(([dx, dy, r], i) => shape(ell(580 + dx + 18 * b, by + dy, r, r * 0.8, 10), "#eef3f9", { seed: 3610 + i, w: 2.2, col: "#8ea4c8" })).join("")}</g>`; }
    // near flakes: 6 sparse, falling; far blurred discs
    for (let i = 0; i < 6; i++) { const per = 2.4 + 0.3 * i, ph = (u / per + hash(i, 1)) % 1, fx = 120 + 820 * hash(i, 2) - 70 * ph, fy = -40 + 2000 * ph; s += `<ellipse cx="${n(fx)}" cy="${n(fy)}" rx="${10 + 5 * (i % 3)}" ry="${14 + 6 * (i % 3)}" fill="#e8eff8" opacity="0.85" transform="rotate(-18 ${n(fx)} ${n(fy)})"/>`; }
    for (let i = 0; i < 7; i++) { const per = 4.5 + 0.5 * i, ph = (u / per + hash(i, 11)) % 1, fx = 40 + 1000 * hash(i, 12) - 40 * ph, fy = -60 + 1500 * ph + (i % 2 ? 0 : 400); if (fy > 640 && fy < 1300 && Math.abs(fx - 540) < 480) continue; s += `<circle cx="${n(fx)}" cy="${n(fy)}" r="${26 + 8 * (i % 3)}" fill="#cfdcf0" opacity="0.22"/>`; }
    return s;
  },
});

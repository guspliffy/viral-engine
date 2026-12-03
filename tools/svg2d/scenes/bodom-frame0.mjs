// Lake Bodom FRAME 0 composite (shot 1, 0-2.6 s): both libs in one scene (T3, Opus senior builder, 3 Dec 2026; FABLE-CHECK F1-F3, NOTES D1-D5).
// USAGE (the director reads this)
//   BOF0=frame0 | strip | phone | sets | k1    node tools/svg2d/render.mjs tools/svg2d/scenes/bodom-frame0.mjs out/bodom/design/raw/f0.mp4 --stills 0 --dir out/bodom/design/raw
//   frame0 = 1080x1920 at clip time BOT (default 1.8 s, the blade at 170 px); strip = 0-2.5 s at 12 fps (31 cells); phone = 360x640 tiles
//   (frame, people off, black-filled people, 64 px wide); sets = the set alone (people layer off); k1 = the kneeling killer outline alone, black.
// Camera (F1): C (0.75, 0.85, -0.70) -> T (-0.70, 0.50, 0.70), f3 1500, tent plan of DESIGN-SETS (ridge 1.45, walls z +-1.15 at 0.35 m,
//   back gable x -1.1, lake = +z). The push (+5 % over 2.6 s, eased, never back) is a 2D zoom about the frame centre for every layer.
// Sleepers (F2): people lib lyingInBag() along Fable's screen axes. Shadow (F3): people lib KNEEL_OUT -> sets lib shadowOnCanvas (projection
//   along SUN.dir onto the lake slope), at [-0.88, 1.28] (fitted to hip 675,1005 / shoulder 457,736 / crown 330,580). The blade is drawn here
//   (SETS ask in the T3 report: blade() cap 0.22 m and these keys). Deterministic: clip time only.
import * as B from "../lib/crime-bodom-people.mjs";
import { mkCam, proj, shadowOnCanvas } from "../lib/crime-bodom-sets.mjs";
import { P3 } from "../lib/oldcel3d.mjs";
import { mix } from "../lib/oldcel.mjs";
const MODE = process.env.BOF0 || "frame0", BOT = +(process.env.BOT ?? 1.8);
const SZ = { frame0: [1080, 1920], sets: [1080, 1920], strip: [3040, 1500], phone: [1440, 640], k1: [800, 1000] };
export const [W, H] = SZ[MODE] || [1080, 1920];
export const FPS = 30, DUR = 1;
const INK = "#1c1a28", PI = Math.PI, n = (v) => +(+v).toFixed(1), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ez = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const K = mkCam([0.75, 0.85, -0.70], [-0.70, 0.50, 0.70], 1500), pth = (q) => q.map((p, i) => `${i ? "L" : "M"}${n(p[0])},${n(p[1])}`).join("") + "Z";
const poly3 = (pts, fill, ex = "") => { const q = P3(K, pts); return q ? `<path d="${pth(q)}" fill="${fill}" ${ex}/>` : ""; };
const seg = (a, b, w, col, op = 1) => { const q = []; for (let i = 0; i <= 40; i++) { const u = i / 40, p = proj(K, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]); if (p && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000) q.push(p); } return q.length < 2 ? "" : `<path d="${q.map((p, i) => `${i ? "L" : "M"}${n(p[0])},${n(p[1])}`).join("")}" stroke="${col}" stroke-width="${w}" opacity="${op}" fill="none" stroke-linecap="round"/>`; };
const lab = (t, x, y, sz = 22, fill = "#1c1a28") => `<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="${sz}" fill="${fill}">${t}</text>`;
const SLOPE = [[-1.1, 0.35, 1.15], [1.1, 0.35, 1.15], [1.1, 1.45, 0], [-1.1, 1.45, 0]], CUT = P3(K, SLOPE);
const ENTRY = [725, 820], TIPDIR = (() => { const d = [690 - 725, 985 - 820], l = Math.hypot(d[0], d[1]); return [d[0] / l, d[1] / l]; })();
// the blade length keys (px inside the tent): 0.40-0.80 -> 80, 1.0 -> 110, 1.8 -> 170, hold + 2 px tremble at 1.5 Hz
const bladeLen = (t) => t < 0.4 ? 0 : t < 0.8 ? 80 * ez((t - 0.4) / 0.4) : t < 1.0 ? 80 + 30 * ez((t - 0.8) / 0.2) : t < 1.8 ? 110 + 60 * ez((t - 1.0) / 0.8) : 170 + 2 * Math.sin(2 * PI * 1.5 * (t - 1.8));
// the shadow fit: body outline (KNEEL_OUT, true metres) -> card (u, v) by ONE affine map solved so that hip, crown and the door-side shoulder
// land on F3's screen points after shadowOnCanvas projects them (the slope is seen obliquely; without it the man shears into a bird)
const AT = [-0.88, 1.28], fwd = (u, v) => { const r = shadowOnCanvas(K, () => [[u, v], [u + 1e-4, v], [u, v + 1e-4]], null, 0, { at: AT }); return proj(K, r.pts[0]); };
const inv = (S) => { let u = 0, v = 0.6; for (let i = 0; i < 30; i++) { const f = fwd(u, v), fu = fwd(u + 1e-4, v), fv = fwd(u, v + 1e-4), a = (fu[0] - f[0]) / 1e-4, b = (fv[0] - f[0]) / 1e-4, c = (fu[1] - f[1]) / 1e-4, d = (fv[1] - f[1]) / 1e-4, det = a * d - b * c, ex = S[0] - f[0], ey = S[1] - f[1]; u += (d * ex - b * ey) / det; v += (-c * ex + a * ey) / det; } return [u, v]; };
export const FIT = (() => { const hip = inv([705, 1010]), cr = inv([360, 580]), sh = inv([630, 762]), e1 = [0, 0.695], e2 = [0.25, 0.53], d1 = [cr[0] - hip[0], cr[1] - hip[1]], d2 = [sh[0] - hip[0], sh[1] - hip[1]], det = e1[0] * e2[1] - e2[0] * e1[1];
  const iE = [[e2[1] / det, -e2[0] / det], [-e1[1] / det, e1[0] / det]], M = [[d1[0] * iE[0][0] + d2[0] * iE[1][0], d1[0] * iE[0][1] + d2[0] * iE[1][1]], [d1[1] * iE[0][0] + d2[1] * iE[1][0], d1[1] * iE[0][1] + d2[1] * iE[1][1]]];
  return { M, hip, map: ([u, v]) => [hip[0] + M[0][0] * u + M[0][1] * (v - 0.3), hip[1] + M[1][0] * u + M[1][1] * (v - 0.3)], scr: (p) => { const q = [hip[0] + M[0][0] * p[0] + M[0][1] * (p[1] - 0.3), hip[1] + M[1][0] * p[0] + M[1][1] * (p[1] - 0.3)]; return fwd(q[0], q[1]); } }; })();
const bodyOf = (S) => { let b = [0.3, 0.7]; for (let i = 0; i < 40; i++) { const f = FIT.scr(b), fu = FIT.scr([b[0] + 1e-4, b[1]]), fv = FIT.scr([b[0], b[1] + 1e-4]), a = (fu[0] - f[0]) / 1e-4, c = (fu[1] - f[1]) / 1e-4, bb = (fv[0] - f[0]) / 1e-4, d = (fv[1] - f[1]) / 1e-4, dt = a * d - bb * c, ex = S[0] - f[0], ey = S[1] - f[1]; b = [b[0] + (d * ex - bb * ey) / dt, b[1] + (-c * ex + a * ey) / dt]; } return b; };
const ARM = (() => { const e0 = bodyOf([820, 690]), e1 = bodyOf([860, 835]), fi = bodyOf([735, 812]); return { el: e0, elD: [e1[0] - e0[0], e1[1] - e0[1]], fi }; })();   // F3: elbow out, travels 150 px down-forward; fist at the blade entry
const KFIG = (pose, t) => B.KNEEL_OUT({ ...ARM, ...pose }, t).map(FIT.map);
// F3's outline is specified as SCREEN numbers (the slope is seen obliquely, so a true-metres body shears into a bird: tried, OPEN note):
// the read silhouette is laid out on screen, taken back to the canvas card by inv(), and shadowOnCanvas projects it (lands on the same px).
// T5 (F3 leftover): no bird. Far shoulder rounded (no wing tip), head oval sunk into the collar, the knife arm RAISED: shoulder joint (600, 760) ->
// elbow up and out (825, 660; within the 40 px tolerance of (800, 690) so the arm reads raised) -> fist (735, 812) at the blade entry; upper arm
// 95 px, forearm 80, fist r 40; the light gap forearm -> torso 80 px or more. The elbow travels 60 px down-forward over 0.40-2.6 s and stays
// above the fist (150 px would drop it below the fist = a hanging wing again: OPEN number for the director).
const SIL = (grow, arm, t) => { const Hh = [675, 1005], C = [330, 580], A = [(C[0] - Hh[0]) / 547, (C[1] - Hh[1]) / 547], Sd = (() => { const pa = [-A[1], A[0]], c = Math.cos(15 * PI / 180), sn = Math.sin(15 * PI / 180); return [pa[0] * c - pa[1] * sn, pa[0] * sn + pa[1] * c]; })(), S = [Hh[0] + A[0] * 345, Hh[1] + A[1] * 345], br = 3 * Math.sin(2 * PI * t / 4.2);
  const P = (p, x, y) => [p[0] + Sd[0] * x + A[0] * y, p[1] + Sd[1] * x + A[1] * y], head = [], nr = (v) => { const l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; }, add = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k];
  const hc = P(C, 0, -76); for (let i = 0; i <= 16; i++) { const th = PI + 0.15 + (i / 16) * (PI - 0.3); head.push(P(hc, 66 * Math.cos(th) * -1, 76 * Math.sin(th) * -1)); }
  const SH = [600, 760], el = [825 - 20 * arm, 660 + 57 * arm], fi = [735, 812], u = nr([el[0] - SH[0], el[1] - SH[1]]), nu = [u[1], -u[0]], w = nr([fi[0] - el[0], fi[1] - el[1]]), wo = [w[1], -w[0]];
  const arc = (c, r, a0, a1, m = 6) => { const q = []; for (let i = 0; i <= m; i++) { const a = a0 + (a1 - a0) * i / m; q.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); } return q; };
  let aN = Math.atan2(nu[1], nu[0]), aW = Math.atan2(wo[1], wo[0]); while (aW < aN) aW += 2 * PI;
  let fA = Math.atan2(wo[1], wo[0]), fB = Math.atan2(-wo[1], -wo[0]); while (fB < fA) fB += 2 * PI;
  const crease = add(el, nr([-wo[0] - nu[0], -wo[1] - nu[1]]), 44);
  const pts = [P(Hh, -125, 40), P(Hh, -124, -20), P(S, -128, -150), P(S, -146, -90), P(S, -150, -40 + br), P(S, -140, -8 + br), P(S, -118, 14 + br), P(S, -88, 26), P(S, -56, 30), P(S, -48, 50), P(S, -36, 38), ...head.reverse(), P(S, 36, 38), P(S, 48, 50), P(S, 58, 30), P(S, 100, 22 + br), P(S, 132, 8 + br),
    ...arc(el, 47.5, aN, aW, 7), ...arc(fi, 40, fA, fB, 7), crease, add(SH, nu, -47.5), [604, 806], P(Hh, 92, -60), P(Hh, 100, 40)];
  const g = 1 + 0.06 * grow; return pts.map((p) => [Hh[0] + (p[0] - Hh[0]) * g, Hh[1] + (p[1] - Hh[1]) * g]); };
const lean = (t) => ez((t - 0.3) / 0.1);   // 0.30-0.40 lean in

// ---------------------------------------------------------------- F1: the tent interior
function setLayer(t) {
  const L = lean(t); let s = `<rect width="1080" height="1920" fill="#6f8cc4"/>`;
  s += poly3([[-1.1, 1.45, 0], [1.1, 1.45, 0], [1.1, 0.35, -1.15], [-1.1, 0.35, -1.15]], "#7f97c8");                     // forest slope corner (canvas, not a wedge)
  s += `<defs><radialGradient id="hot" gradientUnits="userSpaceOnUse" cx="560" cy="640" r="330"><stop offset="0" stop-color="#eef2e6"/><stop offset="0.3" stop-color="#e2e9e8"/><stop offset="0.55" stop-color="#cbd8ea"/><stop offset="0.8" stop-color="#b6c9e8"/><stop offset="1" stop-color="#a9c0e6"/></radialGradient>`
    + `<radialGradient id="dent" gradientUnits="userSpaceOnUse" cx="${ENTRY[0]}" cy="${ENTRY[1]}" r="22.5"><stop offset="0" stop-color="#1c2048" stop-opacity="0.55"/><stop offset="0.4" stop-color="#2a2f66" stop-opacity="0.35"/><stop offset="0.75" stop-color="#2a2f66" stop-opacity="0.12"/><stop offset="1" stop-color="#2a2f66" stop-opacity="0"/></radialGradient></defs>`;
  s += poly3(SLOPE, "#a9c0e6") + `<path d="${pth(CUT)}" fill="url(#hot)"/>`;
  s += poly3([[-1.1, 0, 1.15], [1.1, 0, 1.15], [1.1, 0.35, 1.15], [-1.1, 0.35, 1.15]], "#8ea6d2");                       // the low lake wall (0.35 m)
  s += poly3([[-1.1, 0.24, 1.15], [1.1, 0.24, 1.15], [1.1, 0.35, 1.15], [-1.1, 0.35, 1.15]], "#5a3a4a");                 // sod band along the eave
  s += poly3([[-1.1, 0, -1.15], [-1.1, 0, 1.15], [-1.1, 0.35, 1.15], [-1.1, 1.45, 0], [-1.1, 0.35, -1.15]], "#6f8cc4");   // back gable
  s += poly3([[-1.1, 0.002, -1.15], [1.1, 0.002, -1.15], [1.1, 0.002, 1.15], [-1.1, 0.002, 1.15]], "#34443a") + `<path d="M-20,1500 Q300,1560 520,1760 M-20,1560 Q220,1640 380,1800" stroke="#2a3830" stroke-width="3" fill="none"/>`;           // ground sheet
  // 4 seams on the lake slope, converging to the upper left, each sagging 6-10 px; 3 of them pulled 6 px toward the dent at the lean-in
  [-0.75, -0.4, -0.05, 0.3].forEach((x, i) => { const a = proj(K, [x, 0.35, 1.15]), b = proj(K, [x, 1.45, 0.25]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]), sg = 6 + i;
    let c = [m[0] - d[1] / l * sg * 2, m[1] + d[0] / l * sg * 2]; if (i < 3) { const v = [ENTRY[0] - c[0], ENTRY[1] - c[1]], vl = Math.hypot(v[0], v[1]); c = [c[0] + v[0] / vl * 12 * L, c[1] + v[1] / vl * 12 * L]; }
    s += `<path d="M${n(a[0])},${n(a[1])}Q${n(c[0])},${n(c[1])} ${n(b[0])},${n(b[1])}" stroke="#8fa6cf" stroke-width="3" fill="none"/>`; });
  // eave scallops between guy points (3 cm), the corner seam, the ridge
  let sc = ""; for (let x = -1.1; x < 1.1; x += 0.25) { const a = proj(K, [x, 0.35, 1.15]), b = proj(K, [x + 0.25, 0.35, 1.15]), m = proj(K, [x + 0.125, 0.38, 1.12]); sc += `M${n(a[0])},${n(a[1])}Q${n(m[0])},${n(m[1])} ${n(b[0])},${n(b[1])}`; }
  s += `<path d="${sc}" stroke="${INK}" stroke-width="3" fill="none"/>` + seg([-1.1, 0.35, 1.15], [1.1, 0.35, 1.15], 3, INK, 0.7) + seg([-1.1, 0.35, 1.15], [-1.1, 1.45, 0], 4, INK) + seg([-1.1, 1.45, 0], [1.1, 1.45, 0], 7, INK) + seg([-1.1, 0, 1.15], [-1.1, 0.35, 1.15], 3, INK, 0.8);
  return s; }
// ---------------------------------------------------------------- F3: the shadow + the blade
function shadowLayer(t, blackK = null) {
  const L = lean(t), arm = ez((t - 0.4) / 2.2), pose = { grow: L, arm }, sil = SIL(L, arm, t), card = sil.map(inv), r = shadowOnCanvas(K, () => card, pose, t, { at: AT });
  const q0 = P3(K, r.pts); if (!q0) return ""; const q = (() => { const sm = []; for (let i = 0; i < q0.length; i++) { const a = q0[i], b = q0[(i + 1) % q0.length]; sm.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } return sm; })();
  const core = blackK || mix("#353b76", "#2a2f66", L), d = pth(q), cid = "slope" + Math.round(t * 1000);
  const hip = proj(K, r.pts[0]) && null;
  const GAB = P3(K, [[-1.1, 0, -1.15], [-1.1, 0, 1.15], [-1.1, 0.35, 1.15], [-1.1, 1.45, 0], [-1.1, 0.35, -1.15]]);
  let s = `<defs><clipPath id="${cid}"><path d="${pth(CUT)}"/></clipPath><clipPath id="g${cid}"><path d="${pth(GAB)}"/></clipPath><filter id="soft${cid}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>`
    + `<linearGradient id="sm${cid}" gradientUnits="userSpaceOnUse" x1="760" y1="840" x2="360" y2="600"><stop offset="0" stop-color="#fff"/><stop offset="0.35" stop-color="#fff"/><stop offset="0.75" stop-color="#fff" stop-opacity="0.25"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="m${cid}"><rect width="1080" height="1920" fill="url(#sm${cid})"/></mask></defs>`;
  s += `<g clip-path="url(#g${cid})"><g transform="translate(-3,3)"><path d="${d}" fill="${mix(core, "#10123a", 0.3)}" filter="url(#soft${cid})" opacity="0.85"/></g></g>`;
  s += `<g clip-path="url(#${cid})"><path d="${d}" fill="${core}" filter="url(#soft${cid})"/><path d="${d}" fill="${core}" mask="url(#m${cid})"/>`;
  if (!blackK) { // the fist + forearm edge stays hard (touching the canvas); the blade's own outside shadow 90 px beyond the fist before it goes in
    if (t < 0.4) s += `<path d="M${ENTRY[0] - 6},${ENTRY[1] - 8}L${n(ENTRY[0] + TIPDIR[0] * 90)},${n(ENTRY[1] + TIPDIR[1] * 90)}L${ENTRY[0] + 10},${ENTRY[1] - 4}Z" fill="${core}" opacity="0.9"/>`;
    if (t >= 0.3) s += `<circle cx="${ENTRY[0]}" cy="${ENTRY[1]}" r="22.5" fill="url(#dent)" opacity="${n(L)}"/>`; }
  return s + `</g>`; }
function bladeLayer(t) {
  const len = bladeLen(t); if (len <= 0) return ""; const d = TIPDIR, nx = -d[1], ny = d[0], E = ENTRY, w0 = 32, tip = [E[0] + d[0] * len, E[1] + d[1] * len];
  // single-edged: spine on the +n side (straight), the edge curves to the tip; bevel band 8 px along the edge
  const sp0 = [E[0] + nx * w0 / 2, E[1] + ny * w0 / 2], ed0 = [E[0] - nx * w0 / 2, E[1] - ny * w0 / 2], spT = [tip[0] + nx * 3, tip[1] + ny * 3], edM = [E[0] + d[0] * len * 0.7 - nx * w0 * 0.42, E[1] + d[1] * len * 0.7 - ny * w0 * 0.42];
  let s = `<path d="M${n(E[0] - nx * 22)},${n(E[1] - ny * 22)}L${n(E[0] + nx * 22)},${n(E[1] + ny * 22)}" stroke="#141630" stroke-width="2" opacity="0.9"/>`;   // the slit, 2 px each side
  s += `<path d="M${n(sp0[0])},${n(sp0[1])}L${n(spT[0])},${n(spT[1])}L${n(tip[0])},${n(tip[1])}Q${n(edM[0])},${n(edM[1])} ${n(ed0[0])},${n(ed0[1])}Z" fill="#e4ecf6" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
  const b0 = [ed0[0] + nx * 8, ed0[1] + ny * 8], bM = [edM[0] + nx * 8, edM[1] + ny * 8];
  s += `<path d="M${n(ed0[0])},${n(ed0[1])}Q${n(edM[0])},${n(edM[1])} ${n(tip[0])},${n(tip[1])}Q${n(bM[0])},${n(bM[1])} ${n(b0[0])},${n(b0[1])}Z" fill="#b9c6d8"/>`;
  s += `<path d="M${n(sp0[0] - nx * 3)},${n(sp0[1] - ny * 3)}L${n(spT[0] - nx * 2)},${n(spT[1] - ny * 2)}" stroke="#5a6478" stroke-width="6" stroke-linecap="round"/>`;
  if (t > 0.9 && t < 1.1) { const u = (t - 0.9) / 0.2, g = [E[0] + d[0] * len * u, E[1] + d[1] * len * u]; s += `<path d="M${n(g[0] - d[0] * 15)},${n(g[1] - d[1] * 15)}L${n(g[0] + d[0] * 15)},${n(g[1] + d[1] * 15)}" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/><circle cx="${n(g[0])}" cy="${n(g[1])}" r="9" fill="#ffffff" opacity="0.6"/>`; }
  return s; }
// ---------------------------------------------------------------- F2: the sleepers
function peopleLayer(t, sil = null) {
  let s = "";
  // Seppo: a navy mound across the lower-left corner, one knee up, below y 1690 (turned away, D1)
  const sep = B.lyingInBag("seppo", { head: [-260, 1790], hip: [520, 2010], hpx: 210, t, ph: 2.1, band: false, quilt: 4, wS: 300, wH: 360, e: { back: 1 }, roll: 70 });
  s += sep.svg + `<path d="M180,1735 Q300,1640 420,1720" fill="none" stroke="#c4d3e0" stroke-width="3" opacity="0.7"/>`;
  // Nils on his back, 3/4 head turned 20 deg to Maila; his left forearm on top of his bag
  const brow = t > 1.9 && t < 2.3 ? 0.35 * Math.sin(PI * (t - 1.9) / 0.4) : 0;
  const ni = B.lyingInBag("nils", { head: [224, 1215], hip: [750, 1475], hpx: 198, roll: 50, t, ph: 0, dark: 0.22, wS: 250, wH: 330, e: { asleep: 1, mouth: "sleep", turn: 0.28, brow },
    arm: { elbow: [430, 1335], wrist: [610, 1330], pose: "open" } });
  // Maila on her side facing Nils and the camera, her open hand on his upper arm near (500, 1250)
  const ma = B.lyingInBag("maila", { head: [585, 1168], hip: [1080, 1300], hpx: 155, roll: 52, t, ph: 0.9, wS: 200, wH: 250, e: { asleep: 1, mouth: "sleep", turn: -0.45 },
    hand: { root: [648, 1272], wrist: [540, 1262], scale: 155 / 270 } });
  // the valley between the two bags (20-30 px dark)
  const v = `<path d="M470,1240 Q760,1300 1080,1395" stroke="#141a30" stroke-width="26" fill="none" opacity="0.85" stroke-linecap="round"/>`;
  // Seppo's tweed cap + ONE enamel mug at the gable foot
  const mug = `<g transform="translate(58,1268)"><ellipse cx="0" cy="44" rx="40" ry="10" fill="#141a20" opacity="0.5"/><path d="M-34,-36 L-30,40 Q0,50 30,40 L34,-36 Z" fill="#d8dcd4" stroke="${INK}" stroke-width="4"/><ellipse cx="0" cy="-36" rx="34" ry="9" fill="#2c3a5a" stroke="${INK}" stroke-width="4"/><path d="M-34,-36 Q0,-26 34,-36" stroke="#2a4a8a" stroke-width="5" fill="none"/><path d="M33,-16 q26,4 22,24 q-4,14 -24,12" fill="none" stroke="${INK}" stroke-width="9"/><path d="M33,-16 q26,4 22,24 q-4,14 -24,12" fill="none" stroke="#d8dcd4" stroke-width="4"/><path d="M-20,-20 L-18,30" stroke="#ffffff" stroke-width="5" opacity="0.7"/></g>`;
  const cap = `<g transform="translate(110,1640) rotate(-14) scale(1.5)"><path d="M-70,10 Q-62,-48 0,-52 Q62,-48 70,6 Q0,26 -70,10Z" fill="#6b5a44" stroke="${INK}" stroke-width="4"/><path d="M-60,-8 Q0,-28 60,-10" stroke="#4a3a2c" stroke-width="3" fill="none"/><path d="M20,-6 Q70,-4 96,18 Q60,34 10,22 Z" fill="#5a4a38" stroke="#1c1a28" stroke-width="4"/><circle cx="0" cy="-50" r="6" fill="#4a3a2c"/><path d="M-66,10 Q-20,30 20,22" fill="none" stroke="${INK}" stroke-width="4"/><path d="M-40,-30 l6,4 M-10,-38 l6,4 M20,-36 l6,4" stroke="#8a7a5e" stroke-width="3"/></g>`;
  const cs = (P) => `<path d="M${P.map((p) => `${n(p[0])},${n(p[1] + 14)}`).join(" L")}" stroke="#0c120e" stroke-width="30" fill="none" opacity="0.55" stroke-linecap="round"/>`;
  s += cs(ni.lo.slice(2, 30)) + cap + ni.svg + v + mug + ma.svg;
  // rim on the canvas side of each head (3 px #c4d3e0)
  for (const [x, y, r] of [[224, 1215, 104], [585, 1168, 82]]) s += `<path d="M${n(x - r * 0.95)},${n(y - r * 0.35)}A${r},${r} 0 0 1 ${n(x + r * 0.55)},${n(y - r * 0.85)}" stroke="#c4d3e0" stroke-width="3" fill="none" opacity="0.8"/>`;
  return sil ? B.silhouette(s, sil) : s; }
// the DAWN grade: a multiply over everything except a soft hole at the hot spot (keeps it the brightest area)
const grade = (amt = 0.7) => `<defs><radialGradient id="gh" gradientUnits="userSpaceOnUse" cx="560" cy="640" r="520"><stop offset="0" stop-color="#ffffff"/><stop offset="0.45" stop-color="#ffffff"/><stop offset="1" stop-color="${mix("#ffffff", "#6c7cb4", amt)}"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#gh)" style="mix-blend-mode:multiply"/>`;
const FRAME = (t, o = {}) => { const z = 1 + 0.05 * ez(t / 2.6);
  const body = setLayer(t) + shadowLayer(t) + (o.people === false ? "" : peopleLayer(t, o.sil)) + bladeLayer(t) + (o.sil ? "" : grade());
  return `<g transform="translate(540,960) scale(${n(z * 1000) / 1000}) translate(-540,-960)">${body}</g>`; };
const wrap = (b, bg = "#e8dcc4") => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${bg}"/>${b}</svg>`;
export function draw(t) { const T = MODE === "frame0" ? BOT : t;
  if (MODE === "frame0") return wrap(FRAME(T));
  if (MODE === "sets") return wrap(FRAME(BOT, { people: false }));
  if (MODE === "k1") { const pts = B.KNEEL_OUT({}, 0); const sx = (u) => 400 + u * 500, sy = (v) => 950 - v * 800; return wrap(`<path d="${pth(pts.map(([u, v]) => [sx(u), sy(v)]))}" fill="#101216"/>` + lab("K1 kneeling outline (metres x 500), black-filled", 20, 40, 24), "#e8dcc4"); }
  if (MODE === "strip") { let s = ""; for (let f = 0; f < 31; f++) { const tt = f / 12, x = (f % 16) * 190, y = Math.floor(f / 16) * 740; s += `<svg x="${x}" y="${y}" width="190" height="338" viewBox="0 0 1080 1920">${FRAME(tt)}</svg>` + lab(tt.toFixed(2) + " s", x + 4, y + 360, 18);
      s += `<svg x="${x}" y="${y + 370}" width="190" height="338" viewBox="300 500 600 1066">${FRAME(tt)}</svg>`; }
    return wrap(s + lab("shot 1, 0-2.5 s at 12 fps (lean-in 0.30, blade from 0.40); lower row of each band = crop on the blade", 20, 1490, 22)); }
  if (MODE === "phone") { const tile = (i, b, l) => `<svg x="${i * 360}" y="0" width="360" height="640" viewBox="0 0 1080 1920">${b}</svg>` + lab(l, i * 360 + 6, 630, 16, "#fff");
    return wrap(tile(0, FRAME(BOT), "frame 1.8 s") + tile(1, FRAME(BOT, { people: false }), "people off") + tile(2, `<rect width="1080" height="1920" fill="#c8d0d8"/>` + peopleLayer(BOT, "#101216"), "people black-filled") + `<svg x="1080" y="0" width="64" height="114" viewBox="0 0 1080 1920">${FRAME(BOT)}</svg>` + lab("64 px", 1150, 60, 16), "#333"); }
  return wrap(FRAME(t)); }
export const TIMELINE = [{ id: "1", at: 0, end: 2.6 }];
export const probe = () => null;

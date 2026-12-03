// PEOPLE of the Gardner heist (Fable spec DESIGN-PEOPLE.md, 3 Dec 2026; typed by the builder). The rig is the Villisca v4 people kit
// (tools/svg2d/lib/crime-villisca.mjs: head kit, fig, armS, simpleHand, sideFig, turnaround), copied here unchanged where the spec says so
// and extended with the opt-in parts of spec section 0 (cap8, e.brim, chev / block moustaches, pony / curl / crop hair, mouth half,
// e.tape, d.older, e.sweat, e.press, hand poses thumb / pinch, gloved, arms "cuffed", pose "floor", lean, e.candle). crime-villisca.mjs is not edited.
//
// USAGE (the director reads this header, not the file)
//   import * as P from "./crime-heist-people.mjs";   P.setTime(t) first (idle life is a function of the clip time only; it also resets the ids)
//   P.cast(who, opts) -> SVG of a figure on a card (feet at 0, up is negative, card px). P.castH(who), P.geo(who, o), P.turnaround(who, view, o),
//     P.sideFig({ who, ... }) (profile, faces +x), P.head(who, e), P.headL(who, e) (layers), P.glove(pose, k), P.isabella(o) (the painting, section 6).
//   who: "cop_s" (COP_S, H 760, bw 232, stocky, chev moustache) | "cop_t" (COP_T, H 835, bw 216, long, crooked block moustache) |
//        "guard" (GUARD 23, H 772, bw 176, ponytail, uniform a size too big) | "guard2" (GUARD2 25, H 778, bw 236, curls, fitting uniform) |
//        "morning" (MORNING 45, H 785, bw 214, grey side hair, wire glasses, tan coat, NO cap, no gloves) | "isabella" (use P.isabella).
//   Card scale: a head px size in the frame (chin to crown) K = head_px / (2.05 * hh); hh = P.HD[who].hh (cop_s 60, cop_t 64, guard 60, guard2 60, morning 61).
//   cast opts (all optional; the rig's own defaults in brackets):
//     q [0] -1..1 view (0 front, +-0.7 true 3/4, + = faces screen right) | back [false] | side: 1 / -1 = profile (sideFig) | walk [none] phase 0..1
//     tilt [0] head tilt deg | headX, headY [0] | e { mouth: line|smile|open|o|tight|grin|sleep|half, look [x,y], lid [0.12], brow [0] (+ worried, - frown),
//       shock [0], turn [-1.2..1.2], blink, brim 0..1 [0.85 for caps, 0 else], glint 0..1 [0], tape 0..1 [0], sweat 0..1 [0], press -1..1 [0] (sign = wall side),
//       candle 0..1 [0], hang deg (ponytail plumb), tailK px (ponytail kick, lag it 0.12 s in the clip), tailPipe 0..1 (tail bent out, caught by the pipe),
//       mousTilt deg (overrides d.mousTilt: shot 1 uses 12) }
//     arms [down, down] = [left of the screen, right of the screen] each "down" | "hip" | "lap" | "fist" | { to: [x,y] wrist, elbow: [x,y] hint, pose, bar: { d, fill }, behind, front, slide }
//       or the string "cuffed" (both wrists behind the back; cuffTo: "pipe" | "leg", pipeX [0] card x of the pipe, pull 0..1 [0] chain slack -> straight, rock px [0])
//       hand poses: open | grip | palm | point | hold | thumb | pinch (thumb + one lobe meeting at their tips); gloved [true for cops] 1.15 x, glove colour, cuff seam
//     pose "floor" [stand] (GUARD knees up, GUARD2 legs out) | lean [0] -30..45 deg about the hips, + = forward (toward the facing side; at q 0 toward the camera)
//     still [true for cops] (breath only) | breathP, breathK (fear: 2.2 s, 1.6) | older 1 (GUARD, shot 35b) | watch 1 (COP_T left wrist; GUARD wide strap)
//     uniform parts are on by default for each who; glare etc. belong to the sets.
//   Origin: feet at (0,0) between the shoes. Hand holds: the `hold` fist closes round a bar crossing the wrist at 120 px (rig rule); the bar is drawn for the sheets only.
//   Flashlight, tape roll etc. are the sets' props (crime-heist-sets.mjs); a `hold` hand shows a plain bar.
// HEADCHECK / ARMCHECK: every neck goes through limbs.attachedNeck with owner (logHead); every arm calls logArm once.
// Deterministic: h2() seeds and the clip time only.
import { PAL, n, ns, lerp, clamp, mix, ell, g } from "./oldcel.mjs";
import { h2 } from "./oldcel3d.mjs";
import { rootPoint, attachedNeck, logArm } from "./limbs.mjs";
import { arm as wlArm } from "./crime-walls.mjs";
PAL.ink = "#1c1a28";   // the Villisca ink (process-local, set after the imports so it wins)
export { logArm };
let TT = 0, WID = 0, AK = 1;
const PI = Math.PI;
const SK = "#efbb98";
const uid = (p) => `hp${p}${WID++}`;
export const setTime = (t) => { TT = +t || 0; WID = 0; };
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const ramp = (v, a, b) => clamp((v - a) / (b - a));
const cp = (x, y, r) => `M${n(x - r)},${n(y)}a${n(r)},${n(r)} 0 1,0 ${n(2 * r)},0a${n(r)},${n(r)} 0 1,0 ${n(-2 * r)},0Z`;
const bzD = (p, closed = true, ten = 1) => { const N = p.length, at = (i) => (closed ? p[((i % N) + N) % N] : p[clamp(i, 0, N - 1)]), segs = closed ? N : N - 1, k = ten / 6, same = (u, v) => Math.abs(u[0] - v[0]) + Math.abs(u[1] - v[1]) < 0.01; let d = `M${n(p[0][0])},${n(p[0][1])}`;
  for (let i = 0; i < segs; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2); if (same(b, c)) continue; const k1 = (closed || i > 0) && same(a, b) ? 0 : k, k2 = (closed || i + 2 < N) && same(c, e) ? 0 : k;   // a doubled point = a true corner
    d += `C${n(b[0] + (c[0] - a[0]) * k1)},${n(b[1] + (c[1] - a[1]) * k1)} ${n(c[0] - (e[0] - b[0]) * k2)},${n(c[1] - (e[1] - b[1]) * k2)} ${n(c[0])},${n(c[1])}`; }
  return d + (closed ? "Z" : ""); };
const LW = (w) => n(w * AK), DW = (w) => n(w * Math.min(AK, 1.6)), OP = (o) => ` opacity="${ns(o * 100) / 100}"`;   // outline weight (constant on screen), detail weight (thins when small)
const sol = (d, fill, w = 3, x = "") => `<path d="${d}" fill="${fill}"${w ? ` stroke="${PAL.ink}" stroke-width="${LW(w)}" stroke-linejoin="round"` : ""}${x}/>`;
const blob = (pts, fill, w = 3, x = "", ten = 1) => sol(bzD(pts, true, ten), fill, w, x);
const lnS = (pts, w = 2, col = PAL.ink, op = 1) => `<path d="${bzD(pts, false)}" fill="none" stroke="${col}" stroke-width="${DW(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? OP(op) : ""}/>`;
const circ = (x, y, r, fill, x_ = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${x_}/>`;
const elp = (x, y, rx, ry, fill, x_ = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(Math.max(0.1, rx))}" ry="${n(Math.max(0.1, ry))}" fill="${fill}"${x_}/>`;
const rot2 = (p, a, c = [0, 0]) => { const cs = Math.cos(a), sn = Math.sin(a), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * cs - y * sn, c[1] + x * sn + y * cs]; };

function patOf(pt, fill, x0, x1, y0, y1) { const gp = pt.gap || 26, a = pt.a || mix(fill, "#000000", 0.25), b = pt.b || mix(fill, "#ffffff", 0.4), X0 = Math.floor(x0 / gp) * gp;
  if (pt.kind === "dots") { let dd = ""; const gy = gp * 0.7, Y0 = Math.floor(y0 / (2 * gy)) * 2 * gy; for (let y = Y0, j = 0; y < y1; y += gy, j++) for (let x = X0 + (j % 2 ? gp / 2 : 0); x < x1; x += gp) dd += cp(x, y, pt.r || 3); return `<path d="${dd}" fill="${b}" opacity="0.9"/>`; }
  if (pt.kind === "stripe") { let dd = ""; for (let x = X0; x < x1; x += gp) dd += `M${n(x)},${n(y0)}V${n(y1)}`; return `<path d="${dd}" fill="none" stroke="${a}" stroke-width="${pt.w || gp * 0.4}" opacity="0.7"/>`; }
  if (pt.kind === "check") { let dd = ""; const Y0 = Math.floor(y0 / gp) * gp; for (let x = X0; x < x1; x += gp) dd += `M${n(x)},${n(y0)}V${n(y1)}`; for (let y = Y0; y < y1; y += gp) dd += `M${n(x0)},${n(y)}H${n(x1)}`; return `<path d="${dd}" fill="none" stroke="${a}" stroke-width="${n(gp * 0.36)}" opacity="0.4"/>`; }
  if (pt.kind === "sprig") { let dp = "", dc = ""; const gy = gp * 0.8, Y0 = Math.floor(y0 / (2 * gy)) * 2 * gy; for (let y = Y0, j = 0; y < y1; y += gy, j++) for (let x = X0 + (j % 2 ? gp / 2 : 0); x < x1; x += gp) { for (let q = 0; q < 3; q++) dp += cp(x + Math.cos(q * 2.1 + j) * 3.2, y + Math.sin(q * 2.1 + j) * 3.2, 2.2); dc += cp(x, y, 1.4); } return `<path d="${dp}" fill="${a}" opacity="0.8"/><path d="${dc}" fill="${b}"/>`; }
  return ""; }
const clo = (pts, fill, o = {}) => { const d = bzD(pts, true, o.ten ?? 1); let s = `<path d="${d}" fill="${fill}"/>`;
  if (o.pat) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of pts) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } const id = uid("pc"); s += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${patOf(o.pat, fill, x0 - 30, x1 + 30, y0 - 30, y1 + 30)}</g>`; }
  return s + (o.w === 0 ? "" : `<path d="${d}" fill="none" stroke="${PAL.ink}" stroke-width="${LW(o.w ?? 3)}" stroke-linejoin="round"/>`); };
// a smooth centre line sampled (k per span) + its two offset sides for a tapered tube (sleeve, leg, braid)
const crS = (p, k = 4) => { const N = p.length, at = (i) => p[clamp(i, 0, N - 1)], out = []; for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t, f = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3); out.push([f(0), f(1)]); } } out.push(p[N - 1]); return out; };
const tubeR = (axis, ws, k = 4) => { const d = crS(axis, k), N = d.length, A = [], B = []; for (let i = 0; i < N; i++) { const a = d[Math.max(0, i - 1)], b = d[Math.min(N - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m; const x = i / (N - 1) * (ws.length - 1), q = Math.min(ws.length - 2, Math.floor(x)), hw = lerp(ws[q], ws[q + 1], x - q) / 2; A.push([d[i][0] - ty * hw, d[i][1] + tx * hw]); B.push([d[i][0] + ty * hw, d[i][1] - tx * hw]); } return { A, B, d }; };
const limb = (axis, ws, fill, w = 3, o = {}) => { const { A, B } = tubeR(axis, ws, o.k || 3); return clo([...A, ...B.reverse()], fill, { w, pat: o.pat, ten: 0.9 }); };

// ---- IDLE LIFE (hash-seeded, a function of the clip time only): a blink that closes and opens over 6 frames (now and then a
// double), eye darts that jump and settle, breath, a slow head turn and nod, a slow weight shift, cloth / hair sway with a lag
function idle(seed, dk = 1) {
  const p = 3.3 + 1.8 * h2(seed, 1), tp = TT + h2(seed, 2) * p, tb = tp % p, cyc = Math.floor(tp / p), bk = (x) => (x < 0 || x > 0.2 ? 0 : x < 0.05 ? x / 0.05 : x < 0.11 ? 1 : 1 - (x - 0.11) / 0.09);
  const blink = Math.max(bk(tb), h2(seed, cyc, 9) < 0.22 ? bk(tb - 0.3) : 0), td = (TT + h2(seed, 4) * 2) * dk / 1.9, k = Math.floor(td), f = ease(clamp((td - k) / 0.07)), dj = (i, c) => h2(seed, i, c) - 0.5;
  return { blink, blinkSlow: h2(seed, cyc, 8) < 0.5 ? bk(tb) : 0, breath: Math.sin(2 * PI * TT / (3.4 + 0.8 * h2(seed, 3)) + seed), sway: Math.sin(TT * 1.1 + seed * 0.7), sway2: Math.sin(TT * 1.1 + seed * 0.7 - 0.9),
    dart: [lerp(dj(k - 1, 5), dj(k, 5), f) * 0.34, lerp(dj(k - 1, 6), dj(k, 6), f) * 0.14], turn: 0.07 * Math.sin(TT * 0.43 + seed * 1.3) + 0.03 * Math.sin(TT * 1.07 + seed), nod: Math.sin(TT * 0.61 + seed * 0.37), shift: Math.sin(TT * 0.37 + seed * 0.9) };
}
// a face's e with the idle life folded in (an explicit e.blink wins; o.still = the preacher's odd stillness: breath and a rare blink only)
const lifeE = (seed, e = {}, o = {}) => { const L = idle(seed, o.dartK || 1), lk = e.look || [0, 0];
  // mouth "half" (the uneasy half smile, GUARD): every 1.5-2.5 s (seeded) it drops to `line` for 0.2 s and comes back
  const hp = 1.5 + h2(seed, 11), mouth = e.mouth === "half" && ((TT + h2(seed, 12) * hp) % hp) < 0.2 ? "line" : e.mouth;
  if (o.still) return { ...e, mouth, back: o.back, blink: e.blink ?? L.blinkSlow, sway: 0, sway2: 0, breath: e.breath ?? L.breath };
  return { ...e, mouth, back: o.back, blink: e.blink ?? L.blink, look: [lk[0] + L.dart[0], lk[1] + L.dart[1]], sway: L.sway, sway2: L.sway2, breath: e.breath ?? L.breath }; };


// the skull: a soft egg (x in hw, y in hh; right half, crown -> chin). t = the turn -1..1 (+ = toward screen right): the
// cheek on the facing side flattens, the back of the skull swells on the other side, the chin swings with the face
const SKULL = [[0, -1.13], [0.5, -1.06], [0.87, -0.76], [1.0, -0.32], [0.99, 0.1], [0.9, 0.46], [0.7, 0.78], [0.36, 0.98]];
function skullPts(d, t = 0, pad = 0, yTop = 0) { const { hw, hh } = d, at = Math.abs(t), fs = Math.sign(t) || 1, jw = d.jaw ?? 0.88, R = [], Lf = [];
  for (let i = 0; i < SKULL.length; i++) for (const sd of [1, -1]) { if (i === 0 && sd < 0) continue; const [x0, y] = SKULL[i]; let x = x0 * (y > 0.3 ? lerp(1, jw, clamp((y - 0.3) / 0.5)) : 1);
    if (sd === fs) x *= y > -0.5 ? 1 - 0.13 * at : 1 - 0.04 * at; else x *= y < 0.3 ? 1 + 0.07 * at : 1;
    (sd > 0 ? R : Lf).push([sd * x * hw * (1 + pad) + (y > 0.6 ? t * hw * 0.15 * clamp((y - 0.6) / 0.4) : 0), y * hh * (1 + (y < 0 ? pad * 0.6 + yTop : 0))]); }
  return { R, Lf, chin: [t * hw * 0.16, hh * 1.03] }; }
const skullRing = (S) => [...S.R, S.chin, ...S.Lf.slice().reverse()];
const arcPts = (S, jL, jR = jL) => [...S.Lf.slice(0, jL).reverse(), ...S.R.slice(0, jR + 1)];   // crown arc from SKULL row jL on the left to row jR on the right
const hairCols = (c) => ({ D: mix(c, "#1a0a10", 0.4), L: mix(c, "#ffffff", 0.32) });
// a plait: a tapered tube with chevrons, a ribbon bow near its end and a loose tuft below (axis = points from the top down)
function braidS(axis, w, col, bow, seed) { const d = crS(axis, 6), N = d.length, cum = [0]; let len = 0; for (let i = 1; i < N; i++) { len += Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]); cum.push(len); }
  const at = (u) => { const L_ = clamp(u) * len; let i = 1; while (i < N - 1 && cum[i] < L_) i++; const f = (L_ - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]); return [lerp(d[i - 1][0], d[i][0], f), lerp(d[i - 1][1], d[i][1], f)]; };
  const nb = Math.max(4, Math.round(len / (w * 0.62))), tip = at(1), tp = at(0.96), ta = Math.atan2(tip[1] - tp[1], tip[0] - tp[0]) - PI / 2;
  let s = blob([[-w * 0.3, -w * 0.3], [w * 0.3, -w * 0.3], [w * 0.14, w * 0.62], [-w * 0.14, w * 0.62]].map((p) => rot2(p, ta)).map((p) => [p[0] + tip[0], p[1] + tip[1]]), col, 2);
  for (let j = nb - 1; j >= 0; j--) { const u = (j + 0.5) / nb, c = at(u), a0 = at(u - 0.03), a1 = at(u + 0.03), ang = Math.atan2(a1[1] - a0[1], a1[0] - a0[0]) - PI / 2, k = lerp(1, 0.74, u), sg = j % 2 ? 1 : -1;
    s += blob(ell(sg * w * 0.07, 0, w * 0.55 * k, w * 0.4 * k, 8).map((p) => rot2(p, ang + sg * 0.44)).map((p) => [p[0] + c[0], p[1] + c[1]]), col, 1.9); }
  if (bow) { const e = at(0.88); s += [-1, 1].map((sd) => blob([[e[0], e[1]], [e[0] + sd * w * 1.15, e[1] - w * 0.7], [e[0] + sd * w * 1.35, e[1] + w * 0.2], [e[0] + sd * w * 0.9, e[1] + w * 0.65]], bow, 2.2)).join("") + circ(e[0], e[1], w * 0.3, mix(bow, "#000000", 0.2), ` stroke="${PAL.ink}" stroke-width="${LW(1.6)}"`); }
  return s; }
// a ribbon bow (two loops, two tails, a knot) at (x, y), size r
const bowS = (x, y, r, col, sw = 0) => [-1, 1].map((sd) => blob([[x, y], [x + sd * r * 0.9, y - r * 0.75 + sd * sw], [x + sd * r * 1.45, y - r * 0.1 + sd * sw], [x + sd * r * 0.95, y + r * 0.5]], col, 2.4) + lnS([[x + sd * r * 0.3, y - r * 0.05], [x + sd * r * 0.95, y - r * 0.15 + sd * sw]], 1.4, mix(col, "#000000", 0.35), 0.6)
  + blob([[x + sd * r * 0.1, y + r * 0.1], [x + sd * r * 0.55, y + r * 0.95 + sw], [x + sd * r * 0.2, y + r * 1.1 + sw]], mix(col, "#000000", 0.1), 2)).join("") + circ(x, y, r * 0.28, mix(col, "#000000", 0.18), ` stroke="${PAL.ink}" stroke-width="${LW(1.8)}"`);
// the felt hats (front and back the same): the marshal's wide soft brim with a creased crown, a townsman's bowler
function hatF(d, t, back) { const { hw, hh } = d, c = d.hatCol || "#4a4038", cD = mix(c, "#0a0810", 0.4), cx = t * hw * 0.12, by = -hh * 0.6; let s = "";
  if (d.hat === "bowler") { s += blob([[cx - hw * 1.0, by], [cx - hw * 0.98, by - hh * 0.62], [cx - hw * 0.6, by - hh * 1.06], [cx, by - hh * 1.16], [cx + hw * 0.6, by - hh * 1.06], [cx + hw * 0.98, by - hh * 0.62], [cx + hw * 1.0, by]], c, 3);
    s += blob([[cx - hw * 1.0, by - hh * 0.03], [cx - hw * 0.98, by - hh * 0.24], [cx, by - hh * 0.3], [cx + hw * 0.98, by - hh * 0.24], [cx + hw * 1.0, by - hh * 0.03], [cx, by - hh * 0.08]], cD, 2);
    s += blob([[cx - hw * 1.36, by - hh * 0.08], [cx - hw * 0.8, by + hh * 0.07], [cx, by + hh * 0.12], [cx + hw * 0.8, by + hh * 0.07], [cx + hw * 1.36, by - hh * 0.08], [cx + hw * 0.9, by - hh * 0.03], [cx, by - hh * 0.02], [cx - hw * 0.9, by - hh * 0.03]], c, 2.8);
    return s + lnS([[cx - hw * 0.5, by - hh * 0.98], [cx - hw * 0.1, by - hh * 1.08]], 3, mix(c, "#ffffff", 0.3), 0.5); }
  s += blob([[cx - hw * 1.0, by], [cx - hw * 0.94, by - hh * 0.7], [cx - hw * 0.72, by - hh * 1.14], [cx - hw * 0.3, by - hh * 1.2], [cx, by - hh * 1.08], [cx + hw * 0.3, by - hh * 1.2], [cx + hw * 0.72, by - hh * 1.14], [cx + hw * 0.94, by - hh * 0.7], [cx + hw * 1.0, by]], c, 3);
  s += lnS([[cx, by - hh * 1.06], [cx + hw * 0.04, by - hh * 0.74]], 2, cD, 0.6) + blob([[cx - hw * 1.0, by - hh * 0.03], [cx - hw * 0.97, by - hh * 0.26], [cx, by - hh * 0.32], [cx + hw * 0.97, by - hh * 0.26], [cx + hw * 1.0, by - hh * 0.03], [cx, by - hh * 0.09]], cD, 2);
  s += blob([[cx - hw * 1.86, by - hh * 0.2], [cx - hw * 1.2, by + hh * 0.06], [cx, by + hh * (back ? 0.02 : 0.16)], [cx + hw * 1.2, by + hh * 0.06], [cx + hw * 1.86, by - hh * 0.2], [cx + hw * 1.1, by - hh * 0.08], [cx, by - hh * 0.04], [cx - hw * 1.1, by - hh * 0.08]], mix(c, "#ffffff", 0.06), 3);
  return s + lnS([[cx - hw * 1.5, by - hh * 0.1], [cx - hw * 0.7, by + hh * 0.04]], 2.4, mix(c, "#ffffff", 0.3), 0.45); }
// one eye, front or 3/4 (xs = its x squeeze): the white, a big coloured iris with a pupil and two catch-lights, the lid's
// shadow on the eyeball, a firm upper lid, a faint lower one, lashes for the women and girls; closed = one soft arc
function eyeF(cx, cy, r, xs, e, d, sd) { const sh = e.shock || 0, bl = clamp(e.blink || 0), lid = clamp(e.lid ?? 0.12, -0.4, 1), open = clamp((1 - 0.72 * lid) * (1 + 0.3 * sh) * (1 - bl), 0, 1.45), rx = r * 1.12 * xs, ry = r * 0.84 * open, lk = e.look || [0, 0], skD = mix(d.sk || SK, "#7a3a50", 0.45);
  if (open < 0.18) { let s = lnS([[cx - rx, cy + r * 0.02], [cx - rx * 0.45, cy + r * 0.3], [cx + rx * 0.45, cy + r * 0.3], [cx + rx, cy + r * 0.02]], 2.6);
    if (d.fem) for (const k of [0.5, 0.9]) s += lnS([[cx + sd * rx * k, cy + r * (0.3 - 0.26 * k * k)], [cx + sd * rx * (k + 0.2), cy + r * (0.52 - 0.3 * k)]], 1.5);
    return s; }
  const id = uid("ey"), wy = cy + r * 0.04, ir = r * (0.6 - 0.1 * sh), ix = cx + clamp(lk[0], -1.2, 1.2) * Math.max(0, rx - ir * 0.72) * 0.9, iy = wy + clamp(lk[1], -1, 1) * r * 0.3 + ry * 0.06;
  let s = `<clipPath id="${id}"><ellipse cx="${n(cx)}" cy="${n(wy)}" rx="${n(rx)}" ry="${n(ry)}"/></clipPath>` + elp(cx, wy, rx, ry, "#fbf7ee");
  s += `<g clip-path="url(#${id})">` + circ(ix, iy, ir, d.iris || "#5a4028") + circ(ix, iy, ir * 0.5, "#1a1014") + elp(cx, wy - ry * 1.02, rx * 1.15, ry * 0.42, "#5a4468", OP(0.25)) + circ(ix - ir * 0.36, iy - ir * 0.4, ir * 0.3, "#ffffff") + circ(ix + ir * 0.32, iy + ir * 0.38, ir * 0.13, "#ffffff", OP(0.75)) + "</g>";
  s += lnS([[cx - rx * 1.07, wy + ry * 0.14], [cx - rx * 0.64, wy - ry * 0.8], [cx, wy - ry * 1.03], [cx + rx * 0.64, wy - ry * 0.8], [cx + rx * 1.07, wy + ry * 0.14]], 3) + lnS([[cx - rx * 0.8, wy + ry * 0.7], [cx, wy + ry * 1.02], [cx + rx * 0.8, wy + ry * 0.7]], 1.3, skD, 0.75);
  if (d.fem) for (const k of [0.62, 0.95]) s += lnS([[cx + sd * rx * k, wy - ry * (1.0 - 0.6 * k * k)], [cx + sd * rx * (k + 0.22), wy - ry * (1.25 - 0.5 * k)]], 1.5);
  return s; }
// a brow: one tapered soft shape. e.brow > 0 = worried (the inner end rises), < 0 = a frown (the inner end drops)
function browF(cx, cy, r, xs, sd, e, d) { const b = clamp(e.brow || 0, -1, 1), sh = e.shock || 0, th = r * 0.3 * (d.browW || (d.kid ? 0.62 : d.fem ? 0.66 : 1)), w = r * 1.3 * xs, y0 = cy - r * (1.72 + 0.3 * Math.max(0, b) + 0.4 * sh + (d.kid || 0) * 0.1) + (d.browDrop || 0) * d.hh;
  const xi = cx - sd * w * 0.92, xo = cx + sd * w * 1.08, yi = y0 - b * r * 0.42, yo = y0 + b * r * 0.26 + r * 0.14, ym = y0 - r * 0.2 + Math.min(0, b) * r * 0.1, c = d.browC || mix(d.hair, "#1a0a10", d.fem || d.kid ? 0.25 : 0.45);
  return blob([[xi, yi - th * 0.5], [cx, ym - th * 0.55], [xo, yo], [cx, ym + th * 0.45], [xi, yi + th * 0.55]], c, 0); }
// the mouth (xs = [near, far] x squeezes in a 3/4): line | smile | open (talking, teeth and tongue) | o | tight | grin | sleep
function mouthF(mx, my, d, e, xn, xf, fs) { const { hw, hh } = d, m = e.mouth || "line", w0 = hw * (d.mw || 0.3), X = (k) => mx + k * w0 * (k * fs > 0 ? xf : xn), sk = d.sk || SK, lip = mix(sk, "#a9485a", d.lipK ?? (d.kid ? 0.3 : 0.2)), dark = "#5c1c26"; let s = "";
  if (m === "open" || m === "grin" || m === "o") { const o_ = m === "o", wk = o_ ? 0.48 : m === "grin" ? 1.1 : 0.82, top = my - hh * (o_ ? 0.07 : 0.03), bot = my + hh * (o_ ? 0.15 : m === "grin" ? 0.13 : 0.17), id = uid("mo");
    const P = o_ ? [[X(-wk), my + hh * 0.04], [X(-wk * 0.7), top], [X(0), top - hh * 0.02], [X(wk * 0.7), top], [X(wk), my + hh * 0.04], [X(wk * 0.7), bot], [X(0), bot + hh * 0.02], [X(-wk * 0.7), bot]] : [[X(-wk), top - hh * (m === "grin" ? 0.03 : 0)], [X(-wk * 0.4), top + hh * 0.012], [X(wk * 0.4), top + hh * 0.012], [X(wk), top - hh * (m === "grin" ? 0.03 : 0)], [X(wk * 0.62), bot - hh * 0.03], [X(0), bot], [X(-wk * 0.62), bot - hh * 0.03]], dd = bzD(P);
    s += `<clipPath id="${id}"><path d="${dd}"/></clipPath><path d="${dd}" fill="${dark}"/><g clip-path="url(#${id})">` + (o_ ? "" : `<rect x="${n(X(-wk))}" y="${n(top - hh * 0.06)}" width="${n(X(wk) - X(-wk))}" height="${n(hh * (m === "grin" ? 0.12 : 0.1))}" fill="#fbf6ea"/>`) + elp(X(0.05), bot + hh * 0.02, w0 * wk * 0.6, hh * 0.085, "#d06a72") + "</g>";
    return s + `<path d="${dd}" fill="none" stroke="${o_ ? mix(lip, "#5a1a22", 0.35) : PAL.ink}" stroke-width="${DW(o_ ? 3.2 : 2.4)}" stroke-linejoin="round"/>` + (o_ ? "" : lnS([[X(-wk * 0.45), bot + hh * 0.045], [X(0), bot + hh * 0.06], [X(wk * 0.45), bot + hh * 0.045]], 1.4, mix(sk, "#7a3a50", 0.45), 0.6)); }
  const sm = m === "smile" ? 1 : m === "tight" ? -0.5 : m === "sleep" ? 0.15 : 0.22, wk = m === "tight" ? 0.72 : m === "smile" ? 1.08 : 0.9, cy_ = my + hh * 0.012 * (sm > 0 ? 1 + sm : 0.3), ey_ = my - hh * 0.045 * sm;
  if (d.fem || d.kid) s += blob([[X(-wk * 0.8), cy_ - hh * 0.005], [X(-wk * 0.3), cy_ - hh * 0.03], [X(0), cy_ - hh * 0.018], [X(wk * 0.3), cy_ - hh * 0.03], [X(wk * 0.8), cy_ - hh * 0.005], [X(wk * 0.4), cy_ + hh * 0.055], [X(-wk * 0.4), cy_ + hh * 0.055]], lip, 0, OP(d.kid && !d.lipK ? 0.55 : 0.85));
  const hf = m === "half", pe = hf ? [X(wk) + hw * 0.03, ey_ - hh * 0.045] : [X(wk), ey_];
  s += lnS([[X(-wk), ey_], [X(-wk * 0.45), cy_], [X(wk * 0.45), cy_], pe], m === "tight" ? 2.8 : 2.4, mix(PAL.ink, "#6a2a30", 0.25));
  if (hf) s += lnS([[pe[0] + hw * 0.05, pe[1] - hh * 0.05], [pe[0] + hw * 0.08, pe[1] + hh * 0.01]], 1.5, mix(sk, "#7a3a50", 0.5), 0.7);
  if (m === "smile") s += lnS([[X(-wk * 1.12), ey_ - hh * 0.035], [X(-wk * 1.2), ey_ + hh * 0.01]], 1.5, mix(sk, "#7a3a50", 0.5), 0.7) + lnS([[X(wk * 1.12), ey_ - hh * 0.035], [X(wk * 1.2), ey_ + hh * 0.01]], 1.5, mix(sk, "#7a3a50", 0.5), 0.7);
  if (m === "sleep") s += elp(X(0), cy_ + hh * 0.02, w0 * 0.3, hh * 0.026 * (e.part ?? 1), dark, OP(0.7));
  return s + lnS([[X(-0.36), my + hh * 0.105], [X(0), my + hh * 0.12], [X(0.36), my + hh * 0.105]], 1.3, mix(sk, "#7a3a50", 0.45), 0.5); }
// the moustaches of 1912: full (Josiah), droop (Ross), handle (the marshal), walrus (the senator)
function mousF(mx, my, d, xn, xf, fs, e = {}) { if (d.mous === "chev" || d.mous === "block") return mousHeist(mx, my, d, xn, xf, fs, e); const { hw, hh } = d, w = hw * 0.3, k = d.mous, c = k === "walrus" ? "#e4e0d8" : mix(d.hair, "#1a0a10", 0.15), X = (q) => mx + q * w * (q * fs > 0 ? xf : xn), { D } = hairCols(c);
  const H_ = { full: [[0, -0.2], [0.8, -0.19], [1.5, -0.07], [1.66, 0.03], [1.0, 0.0], [0.35, -0.04], [0, -0.07]], droop: [[0, -0.2], [0.8, -0.18], [1.45, -0.04], [1.6, 0.15], [1.1, 0.04], [0.4, -0.03], [0, -0.07]], handle: [[0, -0.21], [0.8, -0.21], [1.5, -0.1], [1.92, -0.2], [1.6, 0.0], [0.5, -0.02], [0, -0.06]], walrus: [[0, -0.23], [0.9, -0.21], [1.62, -0.03], [1.72, 0.14], [1.05, 0.1], [0.42, 0.05], [0, 0.02]] }[k] || [];
  if (!H_.length) return ""; const P = [...H_.map(([x, y]) => [X(x), my + y * hh]), ...H_.slice(1, -1).reverse().map(([x, y]) => [X(-x), my + y * hh])];
  let s = blob(P, c, 2.4); for (const sd of [-1, 1]) for (const q of [0.5, 1.0]) s += lnS([[X(sd * q * 0.5), my + (H_[0][1] + 0.05) * hh], [X(sd * (q + 0.35)), my + (H_[3][1] - 0.07) * hh]], 1.3, D, 0.6);
  return s; }

// THE HEAD, front and 3/4 (e.turn -1..1; beyond 0.86 it is the profile head, e.back = from behind). Origin = the middle of
// the skull, the chin at +1.03 hh. e: mouth, look [x, y], lid, brow, blink 0..1, shock, turn, back, sway, hang (the head's
// tilt in degrees, so braids and long hair stay plumb)
// draft-3 HAIR LAYERS (Jonny 2 Dec: "the hair is in front of the neck"): a head is drawn in three layers. back = the hair mass that hangs BEHIND the
// neck and shoulders (long hair, a bun, a lock): draw it BEFORE the neck and body. mid = plaits that hang in front of the shoulders: after the body,
// under the face, starting at the sides of the head. face = ear, skull, face, front hair (forehead down to the brow line, the outer 15 % of the
// face at the sides) and what sits on top. head() = back + mid + face for callers that draw a head alone.
export const headL = (who, e = {}) => { const d = e.older ? olderOf(HD[who]) : HD[who]; if (!d) return { back: "", mid: "", face: "" }; if (e.prof) return headSideL(who, e); if (e.back) return headBackL(who, e);
  const t0 = clamp(e.turn || 0, -1.2, 1.2); if (Math.abs(t0) > 0.86) { const F = headSideL(who, { ...e, look: e.look ? [e.look[0] * Math.sign(t0), e.look[1]] : undefined, hang: (e.hang || 0) * Math.sign(t0) }), fl = (x) => (x ? `<g transform="scale(${t0 < 0 ? -1 : 1},1)">${x}</g>` : ""); if (HC.on && HC.cur && t0 < 0) HC.cur.flip = true; return { back: fl(F.back), mid: fl(F.mid), face: fl(F.face) }; }
  return headF(who, e, d, t0); };
export const head = (who, e = {}) => { const L = headL(who, e); return L.back + L.mid + L.face; };
// the head-check collector (storyboards/series/crime/villisca/vl-headcheck.mjs): off in every render, never changes a picture. When on,
// the head functions leave their skull ring, front-hair shapes, plaits and face boxes in HC.cur and fig() / sideFig() / sleeper() push a
// record with the head's transform and the neck they drew.
export const HC = { on: false, old: false, rec: [], cur: null, tag: "" };   // old = draw the hair mass after the body as in draft 2 (the headcheck "before" count)
function headF(who, e, d, t0) {
  const FP = [], BR = [], BKP = [], bkb = (pts, ...a) => { if (HC.on) BKP.push(pts); return blob(pts, ...a); }, frb = (pts, ...a) => { if (HC.on) FP.push(pts); return blob(pts, ...a); }, brd = (axis, ...a) => { if (HC.on) BR.push(axis); return braidS(axis, ...a); };
  const t = t0, at = Math.abs(t), fs = Math.sign(t) || 1, { hw, hh } = d, kid = d.kid || 0, sk = d.sk || SK, skS = mix(sk, "#a0506a", 0.3), skD = mix(sk, "#7a3a50", 0.45), hair = d.hair, { D: hD, L: hL } = hairCols(hair), seed = d.seed, st = e.night && d.style === "pin" ? "nightplait" : d.style, bowC = e.night ? null : d.bow;
  const tx = t * hw * 0.3, xF = 1 - 0.42 * at, xN = 1 - 0.1 * at, fx = (x) => tx + x * (x * fs > 0 ? xF : xN), xs = (sd) => (sd === fs ? xF : xN), S = skullPts(d, t), ring = e.press ? pressRing(skullRing(S), Math.sign(e.press), hw, hh) : skullRing(S), sw = e.sway || 0, sw2 = e.sway2 ?? sw, hsh = Math.tan((e.hang || 0) * PI / 180);
  const hg = ([x, y]) => [x + Math.max(0, y - hh * 0.2) * hsh + sw2 * 3 * clamp((y - hh * 0.6) / (hh * 1.6)), y];
  const ey = hh * (0.04 + 0.07 * kid), ex = hw * 0.42, er = hw * (0.2 + 0.03 * kid), ny = hh * (0.37 + 0.03 * kid), my = hh * (0.64 + 0.02 * kid); let bk = "", bk0 = "", s = "", fr = "", top = "";
  const O = (pad, yT, jL, jR = jL) => arcPts(skullPts(d, t, pad, yT), jL, jR), jA = (sd) => (at > 0.25 && sd !== fs ? 4 : 3), yE = (sd) => (at > 0.25 && sd !== fs ? 0.12 : -0.05), Hm = (pts) => pts.map(([x, y]) => [fx(x * hw), y * hh]), row = (Sx, sd, i) => (sd > 0 ? Sx.R[i] : Sx.Lf[i - 1]);
  // draft-3: front hair stays above the brow line and in the outer 15 % of the face width at each side (a hairline point inside the face band moves out sideways, or up to the brow line)
  const browY = ey - er * 1.5, rowE = (y) => { const xs_ = []; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a_ = ring[i], b_ = ring[j]; if ((a_[1] > y) !== (b_[1] > y)) xs_.push(a_[0] + ((y - a_[1]) * (b_[0] - a_[0])) / (b_[1] - a_[1])); } return xs_.length ? [Math.min(...xs_), Math.max(...xs_)] : null; };
  const bandAt = (y) => { const re = rowE(y); if (!re) return null; const W = re[1] - re[0]; return { lo: re[0] + 0.12 * W, hi: re[1] - 0.12 * W, xc: (re[0] + re[1]) / 2, W }; };
  const clampPx = (pts) => { const q = pts.map(([x, y]) => { if (y <= browY - 2) return [x, y]; const B = bandAt(y); if (!B) return [x, y]; return x > B.lo && x < B.hi ? (Math.abs(x - B.xc) > B.W * 0.28 ? [x < B.xc ? B.lo : B.hi, y] : [x, browY - 2]) : [x, y]; }), o = [];
    q.forEach((p, i) => { o.push(p); const nx = q[i + 1]; if (nx && (p[1] > browY - 2) !== (nx[1] > browY - 2)) { const B = bandAt(browY - 2), u = (browY - 2 - p[1]) / (nx[1] - p[1]), xm = p[0] + (nx[0] - p[0]) * u; if (B && xm > B.lo && xm < B.hi) o.push([xm < B.xc ? B.lo : B.hi, browY - 2]); } }); return o; }, Hc = (pts) => clampPx(Hm(pts));
  const strands = (us, y0, y1) => us.map((u) => lnS(Hm([[u * 0.45, y0], [u * 0.8, lerp(y0, y1, 0.6)], [u * 0.96, y1]]), 1.5, hD, 0.45)).join("");
  const sweep = (hl, f) => lnS(Hc(hl).slice(1, -1).map(([x, y]) => [lerp(x, tx * 0.6, f * 0.55), lerp(y, -hh * 1.08, f)]), 1.5, hD, 0.5);
  const bun = (x, y, r) => blob(ell(x, y, r, r * 0.92, 8), hair, 2.8) + lnS([[x - r * 0.5, y + r * 0.15], [x - r * 0.15, y - r * 0.45], [x + r * 0.45, y - r * 0.2], [x + r * 0.2, y + r * 0.3]], 1.5, hD, 0.6);
  const earR = d.ears || 1, ear = (sd) => { const near = sd !== fs || at < 0.02, x = sd * hw * (near ? 0.99 - 0.3 * at : 0.99 - 0.16 * at), kx = near ? 1 + 0.25 * at : Math.max(0, 1 - 2.4 * at); if (kx < 0.2) return ""; const rx = hw * 0.15 * earR * kx, ry = hh * 0.2 * earR, cy = hh * 0.14;
    return blob([[x - sd * rx * 0.5, cy - ry], [x + sd * rx, cy - ry * 0.8], [x + sd * rx * 1.08, cy - ry * 0.1], [x + sd * rx * 0.55, cy + ry], [x - sd * rx * 0.5, cy + ry * 0.7]], sd > 0 ? mix(sk, skS, 0.45) : sk, 2.6) + lnS([[x + sd * rx * 0.1, cy - ry * 0.5], [x + sd * rx * 0.6, cy - ry * 0.3], [x + sd * rx * 0.42, cy + ry * 0.3]], 1.4, skD, 0.7); };
  // ---- the hair by style: bk = behind the skull, fr = over the forehead, top = hat / bow
  if (st === "bald" || st === "hat") { const S5 = skullPts(d, t, st === "bald" ? 0.035 : 0.05); for (const sd of [-1, 1]) { const r2 = row(S5, sd, 2), r3 = row(S5, sd, 3), nr = sd !== fs ? at : 0, bald = st === "bald";
      fr += frb([bald ? [lerp(r2[0], r3[0], 0.88), lerp(r2[1], r3[1], 0.88)] : r2, r3, row(S5, sd, 4), ...Hc(bald ? [[sd * 0.97, 0.08], [sd * (0.95 - 0.1 * nr), -0.12], [sd * (0.95 - 0.08 * nr), -0.34]] : [[sd * 0.92, 0.1], [sd * 0.8, -0.3], [sd * 0.72, -0.66]])], hair, 2.6) + (bald ? "" : lnS(Hm([[sd * 0.9, -0.5], [sd * 0.88, -0.05]]), 1.3, hD, 0.45)); }
    if (st === "bald") for (let i = 0; i < 4; i++) fr += lnS(Hm([[-0.62 + i * 0.06, -0.8 - i * 0.03], [-0.1 + i * 0.05, -1.0 - i * 0.02], [0.5 + i * 0.05, -0.86 - i * 0.03]]), 1.5, mix(hair, "#7a7480", 0.5), 0.75); else top = hatF(d, t, false); }
  else if (st === "crop") { for (const sd of [-1, 1]) fr += frb(Hm([[sd * 0.99, -0.5], [sd * 0.955, -0.5], [sd * 0.93, -0.1], [sd * 0.94, 0.14], [sd * 0.99, 0.14], [sd * 1.0, -0.1]]), hair, 2);   // only the sideburns show (to the ear's middle); the nape is for the back and profile views
    if (d.hat === "cap8") top = capF(d, t, e, e.light ?? -1); }
  else if (st === "pony") { const hlY = d.older ? 0.07 : 0, hl = [[1.0, yE(1)], [0.93, -0.30 - hlY], [0.7, -0.6 - hlY], [0.25, -0.72], [0, -0.68], [-0.25, -0.72], [-0.7, -0.6 - hlY], [-0.93, -0.30 - hlY], [-1.0, yE(-1)]];
    // BACK layer (drawn before neck and body): the gathered hair, the tie 0.1 hh under the skull's base, the tail 1.5 hh long lying down the BACK; in front view only a sliver beside the neck shows
    const nwH = hw * (d.neckK ?? 0.4), tieY = hh * 1.08, Ln = 1.5 * hh * (d.ponyK ?? 1), wt = 0.42 * hw * (d.older ? 0.8 : 1), sdT = at > 0.1 ? -fs : -1, x0 = sdT * Math.max(0, nwH + 0.15 * hw - wt / 2) * (1 - at) - t * hw * 0.5;
    const tailX = (u) => x0 + (e.tailK || 0) * u * u + sdT * 0.55 * hw * (e.tailPipe || 0) * u ** 3, wd = (u) => wt / 2 * (1 - 0.92 * u ** 1.3) + 0.4, us = [0, 0.2, 0.4, 0.6, 0.8, 0.94], Lp = us.map((u) => hg([tailX(u) - wd(u), tieY + u * Ln])), Rp = us.map((u) => hg([tailX(u) + wd(u), tieY + u * Ln])), tip = hg([tailX(1), tieY + Ln]);
    bk0 += blob(ell(-t * hw * 0.72, hh * 0.42, hw * 0.46, hh * 0.52, 10), hair, 2.8) + blob([...Lp, tip, ...Rp.slice().reverse()], hair, 2.8);
    for (const j of [-0.7, -0.4, -0.1, 0.2, 0.5, 0.75]) bk0 += lnS([0.06, 0.4, 0.88].map((u) => hg([tailX(u) + j * wd(u), tieY + u * Ln])), 1.5, hD, 0.5);
    bk0 += lnS([0.1, 0.45, 0.8].map((u) => hg([tailX(u) + 0.12 * wd(u), tieY + u * Ln])), 3, hL, 0.55) + blob(ell(...hg([x0, tieY + 3]), wt * 0.62, hh * 0.05, 8), "#2a2a30", 1.6);
    fr += frb([...O(0.03, 0.03, jA(-1), jA(1)), ...Hc(hl)], hair, 3) + sweep(hl, 0.35) + sweep(hl, 0.7) + lnS(Hm([[0, -0.7], [0.01, -1.08]]), 1.6, hD, 0.7) + lnS(O(0.0, 0.01, 2).slice(1, 4), 4, hL, 0.3);
    if (d.strand && !e.tape) { const k2 = sw2 * 2.5; fr += blob(Hm([[-0.03, -0.74], [-0.14, -0.54], [-0.27, -0.4], [-0.4, -0.24], [-0.34, -0.3], [-0.22, -0.48], [-0.09, -0.7]]).map(([x, y], i) => [x + k2 * (i % 7 > 2 ? 1 : 0.3), y]), hair, 1.8); }   // the loose strand: from the part to his right brow
    if (d.greys || d.older) for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) fr += lnS(Hm([[sd * (0.9 - 0.04 * i), -0.18 - 0.1 * i], [sd * (0.8 - 0.05 * i), -0.5 - 0.06 * i]]), 1.8, "#b9b6b4", 0.8); }
  else if (st === "curl") { const hl = [[1.0, yE(1)], [0.94, -0.36], [0.6, -0.62], [0.12, -0.68], [-0.34, -0.66], [-0.8, -0.52], [-0.94, -0.36], [-1.0, yE(-1)]], sc = scallopArc(crS(O(0.08, 0.06, jA(-1), jA(1)), 3), 10, 0.075 * hh, [tx * 0.5, 0]);
    fr += frb([...sc, ...Hc(hl)], hair, 3); for (const u of [-0.72, -0.42, -0.12, 0.18, 0.46, 0.74]) fr += lnS(Hm([[u - 0.09, -0.92], [u, -0.82], [u + 0.1, -0.93]]), 1.8, mix(hair, "#ffffff", 0.2), 0.7); }
  else if (st === "pin") { const pf = d.pouf ?? 0.1, bx = -t * hw * 0.3, hl = [[1.0 + pf * 0.3, yE(1)], [0.9, -0.32], [0.6, -0.6], [0.22, -0.74], [0, -0.7], [-0.22, -0.74], [-0.6, -0.6], [-0.9, -0.32], [-(1.0 + pf * 0.3), yE(-1)]];
    bk0 += d.lowBun ? bun(bx, -hh * 1.12, hw * 0.34) : bun(bx, -hh * 1.26, hw * (d.bunK ?? 0.5));
    fr += frb([...O(pf, 0.05, jA(-1), jA(1)), ...Hc(hl)], hair, 3) + sweep(hl, 0.35) + sweep(hl, 0.7) + lnS(O(pf - 0.04, 0.03, 2).slice(1, 4), 4, hL, 0.3);
    if (d.lowBun) { fr += lnS(Hm([[0, -0.7], [0.01, -1.08]]), 1.6, hD, 0.7); for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6 * 2 - 1; fr += lnS(Hm([[u * 0.75, -0.62 + 0.2 * u * u], [u * 0.5, -1.0]]), 1.6, "#ffffff", 0.5); } } }
  else if (st === "long") { const hl = [[0.98, 0.1], [0.92, -0.3], [0.62, -0.52], [0.2, -0.42], [-0.3, -0.58], [-0.7, -0.5], [-0.92, -0.3], [-0.98, 0.1]], L_ = [[1.2, 0.9], [1.26, 1.8], [0.86, 2.1], [0.3, 1.96], [-0.3, 2.0], [-0.86, 2.1], [-1.26, 1.8], [-1.2, 0.9]].map(([x, y]) => hg([x * hw - t * hw * 0.2, y * hh]));
    bk0 += bkb([...O(0.1, 0.05, 4), ...L_], mix(hair, "#1a0a10", 0.12), 3) + [-0.9, -0.45, 0.45, 0.9].map((u) => lnS([hg([u * hw, hh * 0.5]), hg([u * hw * 1.1, hh * 1.3]), hg([u * hw * 1.05, hh * 1.95])], 1.5, hD, 0.5)).join("");
    fr += frb([...O(0.07, 0.04, 4), ...Hc(hl)], hair, 3) + strands([-0.75, -0.35, 0.15, 0.55, 0.85], -1.0, -0.56) + lnS(O(0.02, 0.02, 2).slice(1, 4), 4, hL, 0.3); if (!e.night) top = bowS(tx * 0.4 - fs * hw * 0.25 * at + hw * 0.3, -hh * 1.12, hw * 0.46, d.bow || "#c86a7a", sw * 1.5); }
  else if (st === "nightplait") { const hl = [[0.98, 0.1], [0.9, -0.3], [0.6, -0.6], [0.22, -0.74], [0, -0.7], [-0.22, -0.74], [-0.6, -0.6], [-0.9, -0.3], [-0.98, 0.1]];
    bk += brd([hg([-hw * 0.9, hh * 0.2]), hg([-hw * 0.86, hh * 0.95]), hg([-hw * 0.96, hh * 1.7]), hg([-hw * 1.0, hh * 2.4])], hw * 0.4, hair, null, seed);
    fr += frb([...O(0.07, 0.04, 4), ...Hc(hl)], hair, 3) + sweep(hl, 0.35) + sweep(hl, 0.7) + lnS(O(0.02, 0.02, 2).slice(1, 4), 4, hL, 0.3); }
  else if (st === "braids") { const hl = d.bangs ? [[0.84, 0.44], [0.87, 0.05], [0.88, -0.3], [0.6, -0.42], [0.25, -0.36], [-0.1, -0.42], [-0.5, -0.36], [-0.88, -0.3], [-0.87, 0.05], [-0.84, 0.44]] : [[0.84, 0.44], [0.88, 0.05], [0.88, -0.32], [0.55, -0.6], [0.12, -0.78], [0, -0.86], [-0.12, -0.78], [-0.55, -0.6], [-0.88, -0.32], [-0.88, 0.05], [-0.84, 0.44]];
    for (const sd of [-1, 1]) { const far = sd === fs && at > 0.02, k = far ? 1 - 0.5 * at : 1 + 0.08 * at; const ly = e.lay || 0, lw = (v, w_) => lerp(v, w_, ly); bk += brd([hg([sd * hw * 0.98 * k, hh * 0.44]), hg([lw(sd * hw * 0.97 * k, sd * hw * 1.25 * k), lw(hh * 0.95, hh * 0.72)]), hg([lw(sd * hw * 1.0 * k, sd * hw * 1.8 * k), lw(hh * 1.6, hh * 0.98)]), hg([lw(sd * hw * 1.02 * k, sd * hw * 2.4 * k), lw(hh * 2.25, hh * 1.2)])], hw * 0.33, hair, bowC, seed + sd); }   // e.lay 0..1 (S03b, FIX 10): the plaits lie out across the pillow instead of hanging plumb
    fr += frb([...O(0.05, 0.03, 5), ...Hc(hl)], hair, 3) + (d.bangs ? strands([-0.8, -0.45, -0.1, 0.25, 0.6, 0.85], -0.98, -0.5) : sweep(hl.slice(2, -2), 0.4) + sweep(hl.slice(2, -2), 0.75)) + lnS(Hm([[0, d.bangs ? -0.5 : -0.86], [0.01, -1.1]]), 1.6, hD, 0.7) + lnS(O(0.0, 0.01, 2).slice(1, 4), 4, hL, 0.3); }
  else { const hl = st === "side" ? (d.slick ? [[0.95, 0.04], [0.88, -0.4], [0.56, -0.7], [0.1, -0.8], [-0.34, -0.9], [-0.6, -0.68], [-0.88, -0.42], [-0.95, 0.04]] : d.lock ? [[0.95, 0.04], [0.9, -0.36], [0.62, -0.5], [0.3, -0.4], [-0.05, -0.56], [-0.36, -0.84], [-0.62, -0.6], [-0.88, -0.4], [-0.95, 0.04]] : [[0.95, 0.04], [0.88, -0.4], [0.58, -0.62], [0.1, -0.7], [-0.34, -0.88], [-0.6, -0.64], [-0.88, -0.4], [-0.95, 0.04]])
      : st === "cow" ? [[0.96, 0.06], [0.9, -0.3], [0.62, -0.44], [0.36, -0.3], [0.06, -0.48], [-0.26, -0.32], [-0.58, -0.46], [-0.9, -0.3], [-0.96, 0.06]] : [[0.95, 0.02], [0.86, -0.44], [0.45, -0.72], [0, -0.76], [-0.45, -0.72], [-0.86, -0.44], [-0.95, 0.02]];
    fr += frb([...O(d.slick ? 0.035 : 0.06, d.slick ? 0.01 : 0.04, jA(-1), jA(1)), ...Hc(hl)], hair, 3) + (st === "cow" ? strands([-0.8, -0.45, -0.05, 0.35, 0.7], -1.0, -0.52) : sweep(hl, 0.35) + sweep(hl, 0.7)) + lnS(O(0.0, 0.01, 2).slice(st === "side" ? 2 : 1, 4), 4, hL, d.slick ? 0.45 : 0.3);
    if (st === "cow") { const cx = tx * 0.3 + hw * 0.1, k = d.cow || 0.7; bk0 += blob([[cx - hw * 0.24, -hh * 1.06], [cx - hw * 0.1 + sw * 2, -hh * (1.25 + 0.04 * k)], [cx + hw * 0.16 + sw * 4 * k, -hh * (1.28 + 0.1 * k)], [cx + hw * 0.1 + sw * 2, -hh * 1.2], [cx + hw * 0.3, -hh * 1.05]], hair, 2.8);
      if (d.curl) for (const u of [-0.7, -0.25, 0.3, 0.72]) fr += lnS(Hm([[u - 0.08, -0.52], [u, -0.4], [u + 0.1, -0.5]]), 1.5, hD, 0.5); } }
  // ---- ears, the skull, one soft gradient from the light side, the face
  if (st !== "braids") for (const sd of [-1, 1]) if (!(sd !== fs && at > 0.3)) s += ear(sd);
  { const gid = uid("fg"), rd = bzD(ring); s += `<linearGradient id="${gid}" x1="0" x2="1" y1="0" y2="0.3"><stop offset="0.42" stop-color="${skS}" stop-opacity="0"/><stop offset="1" stop-color="${skS}" stop-opacity="0.52"/></linearGradient><path d="${rd}" fill="${sk}"/><path d="${rd}" fill="url(#${gid})"/><path d="${rd}" fill="none" stroke="${PAL.ink}" stroke-width="${LW(3.2)}" stroke-linejoin="round"/>`; }
  if (d.stubble) s += blob([[fx(-hw * 0.74), hh * 0.42], [fx(-hw * 0.3), hh * 0.5], [fx(hw * 0.3), hh * 0.5], [fx(hw * 0.74), hh * 0.42], [fx(hw * 0.5), hh * 0.86], [tx * 0.5, hh * 0.98], [fx(-hw * 0.5), hh * 0.86]], "#5a4a52", 0, OP(0.13));
  for (const sd of [-1, 1]) { const bx = fx(sd * hw * 0.6), k = xs(sd); if (d.blush) s += elp(bx, hh * (0.4 + 0.02 * kid), hw * 0.24 * k, hh * 0.13, "#ec8078", OP(d.blush * 0.45)) + elp(bx, hh * (0.4 + 0.02 * kid), hw * 0.15 * k, hh * 0.08, "#ec8078", OP(d.blush * 0.6));
    if (d.freckles) { let fd = ""; for (let i = 0; i < 6; i++) fd += cp(fx(sd * hw * (0.36 + 0.36 * h2(seed, i, sd + 20))), hh * (0.27 + 0.16 * h2(seed, i, sd + 30)), 1.5); s += `<path d="${fd}" fill="#b06a48" opacity="0.6"/>`; } }
  const capB = (e.brim ?? 0) > 0 && d.hat === "cap8";
  for (const sd of [-1, 1]) { const cx = fx(sd * ex), k = xs(sd); s += capB ? "" : eyeF(cx, ey, er, k, e, d, sd) + browF(cx, ey, er, k, sd, e, d);
    if (d.age) s += lnS([[cx - er * 0.8 * k, ey + er * 1.0], [cx, ey + er * 1.22], [cx + er * 0.8 * k, ey + er * 1.0]], 1.2, skD, 0.3 * Math.min(2, d.age));
    if (d.age >= 2) s += lnS([[cx + sd * er * 1.3 * k, ey - er * 0.2], [cx + sd * er * 1.7 * k, ey - er * 0.45]], 1.1, skD, 0.5) + lnS([[cx + sd * er * 1.3 * k, ey + er * 0.2], [cx + sd * er * 1.7 * k, ey + er * 0.4]], 1.1, skD, 0.5) + lnS([[fx(sd * hw * 0.2), ny + hh * 0.02], [fx(sd * hw * 0.37), my - hh * 0.08], [fx(sd * hw * 0.4), my + hh * 0.05]], 1.3, skD, 0.5); }
  if (d.age >= 2) s += lnS(Hm([[-0.4, -0.5], [0, -0.53], [0.4, -0.5]]), 1.2, skD, 0.4) + lnS(Hm([[-0.32, -0.4], [0, -0.43], [0.32, -0.4]]), 1.2, skD, 0.35);
  { const nx = fx(0) + t * hw * 0.14, nw = hw * (0.15 - 0.04 * kid) * (d.nose || 1) * (1 - 0.15 * at), bs = at > 0.12 ? fs : 1;
    s += elp(nx, ny - hh * 0.035, nw * 0.9, hh * 0.07, mix(sk, "#e07a6a", 0.22), OP(0.7)) + lnS([[nx + bs * nw * 0.4 - t * hw * 0.1, ey + er * 0.6], [nx + bs * nw * (0.8 + 0.3 * at), ny - hh * 0.14], [nx + bs * nw * 1.02, ny - hh * 0.045]], 1.6, skD, 0.3 + 0.55 * at);
    s += lnS([[nx - nw, ny - hh * 0.045], [nx - nw * 0.72, ny + hh * 0.028], [nx, ny + hh * 0.048], [nx + nw * 0.72, ny + hh * 0.028], [nx + nw, ny - hh * 0.045]], 2, mix(PAL.ink, skD, 0.4)); }
  if (capB) { const [shs, shc, yc0] = brimShadow(d, ring, e.brim, (u) => fx(u * hw), sk), lt = lighter(shc, 1.25); s += shs;   // brim shadow: the eyes and brows barely there, no whites
    for (const sd of [-1, 1]) { const cx = fx(sd * ex), k = xs(sd); s += browF(cx, ey, er, k, sd, e, { ...d, browC: lt, browW: (d.browW || 1) * 0.9 }); if (yc0 > ey + 0.03 * hh) s += elp(cx, ey + er * 0.1, er * 1.1 * k, er * 0.5, lt); if (e.glint) s += circ(cx + sd * er * 0.15, ey + er * 0.1, 0.035 * hw, "#cfe0ff", OP(clamp(e.glint))); } }
  { const mx = fx(0) + t * hw * 0.08 - Math.sign(e.press || 0) * hw * 0.03; s += mouthF(mx, my, d, d.mous === "walrus" && (e.mouth || "line") !== "o" && e.mouth !== "open" ? { ...e, mouth: "line" } : e, xN, xF, fs); if (d.mous) s += mousF(mx, my - (d.mous === "walrus" ? 0 : hh * 0.02), d, xN, xF, fs, e); }
  if (d.chinHair) for (let i = 0; i < 5; i++) s += lnS([[fx((i - 2) * hw * 0.07), my + hh * (0.2 + 0.01 * (i % 2))], [fx((i - 2) * hw * 0.07 + hw * 0.01), my + hh * (0.25 + 0.015 * (i % 2))]], 1.3, hair, 0.3);
  if (d.older) { for (const sd of [-1, 1]) { const cx = fx(sd * ex), k = xs(sd); s += lnS([[cx + sd * er * 1.4 * k, ey + er * 0.0], [cx + sd * er * 1.9 * k, ey - er * 0.3]], 1.1, skD, 0.6) + lnS([[cx + sd * er * 1.4 * k, ey + er * 0.35], [cx + sd * er * 1.85 * k, ey + er * 0.5]], 1.1, skD, 0.6) + lnS([[fx(sd * hw * 0.3), my - hh * 0.04], [fx(sd * hw * 0.34), my + hh * 0.06]], 1.2, skD, 0.6); }
    let sd_ = ""; for (let i = 0; i < 15; i++) { const u = h2(seed, i, 61), v = h2(seed, i, 62), lip = i < 4; sd_ += cp(fx((u - 0.5) * hw * (lip ? 0.55 : 0.8)), lip ? my - hh * (0.12 + 0.05 * v) : hh * (0.74 + 0.2 * v) - Math.abs(u - 0.5) * hh * 0.25, 0.85); } s += `<path d="${sd_}" fill="${mix(hair, "#8a8a90", 0.4)}" opacity="0.6"/>`; }
  if (d.specs) { for (const sd of [-1, 1]) { const cx = fx(sd * ex), k = xs(sd); s += `<ellipse cx="${n(cx)}" cy="${n(ey + er * 0.1)}" rx="${n(er * 1.5 * k)}" ry="${n(er * 1.42)}" fill="#ffffff" fill-opacity="0.16" stroke="#8a6a36" stroke-width="${DW(2.4)}"/>` + lnS([[cx + sd * er * 1.5 * k, ey], [fx(sd * hw * 0.96), ey - er * 0.2]], 1.8, "#8a6a36"); }
    s += lnS([[fx(-ex) + er * 1.5 * xs(-1), ey], [fx(0), ey - er * 0.35], [fx(ex) - er * 1.5 * xs(1), ey]], 2, "#8a6a36"); }
  let tp = "";
  if (e.tape > 0) { tp += tapeF(d, e, ring, ey, seed, e.light ?? -1);
    for (const sd of [-1, 1]) { const nx_ = fx(0) + t * hw * 0.14 + sd * hw * 0.1 * (1 + 0.2 * Math.max(0, e.breath ?? 0)), ny_ = ny + hh * 0.03; tp += lnS([[nx_ - 2.5, ny_ - 1], [nx_, ny_ + 1.6], [nx_ + 2.5, ny_ - 1]], 1.5, skD, 0.8); }
    if (d.strand) tp += lnS(Hm([[-0.4, 0.26], [-0.42, 0.36]]), 2.4, hair, 0.95); }
  if (e.sweat > 0 || e.beads) { const sdw = at > 0.05 ? -fs : -1; tp += sweatF(d, e.sweat || 0, ring, sdw, ey, seed);
    for (const [bx_, by_] of [[-0.3, -0.42], [0.26, -0.38], [0.08, my / hh - 0.09]]) tp += circ(fx(bx_ * hw), by_ * hh, 0.028 * hw + 0.6, "#cfe3f2", ` stroke="${PAL.ink}" stroke-width="${LW(0.9)}"`) + circ(fx(bx_ * hw) - 0.6, by_ * hh - 0.6, 0.5, "#ffffff"); }
  if (e.press) { const sg = Math.sign(e.press); bk0 += `<rect x="${n(sg > 0 ? hw * 0.98 : -hw * 1.1)}" y="${n(-1.13 * hh)}" width="${n(hw * 0.12)}" height="${n(2.16 * hh)}" fill="#14102a" opacity="0.35"/>`; }
  if (e.candle > 0) { const cf = 1 + 0.06 * Math.sin(2 * PI * (7 + 2 * h2(seed, 7)) * TT + seed), cid = uid("cd"); tp += `<clipPath id="${cid}"><path d="${bzD(ring)}"/></clipPath><g clip-path="url(#${cid})"><rect x="${n(-hw * 1.2)}" y="${n(ey - 0.25 * hh)}" width="${n(hw * 2.4)}" height="${n(0.5 * hh)}" fill="#ffcf8a" opacity="${n(0.3 * cf * clamp(e.candle))}" style="mix-blend-mode:screen"/></g>`; }
  if (HC.on) HC.cur = { view: "front", who, t, at, fs, hw, hh, ring, FP, BR, BKP, brW: hw * (st === "braids" ? 0.33 : 0.4), ey, er, ex, ny, my, nx: fx(0) + t * hw * 0.14, nw: hw * (0.15 - 0.04 * kid) * (d.nose || 1), mx: fx(0) + t * hw * 0.08, mw: hw * (d.mw || 0.3), fx0: fx(0), xF, xN, fx, st, bangs: !!d.bangs, flip: false, mouth: e.mouth || "line" };
  return { back: bk0, mid: bk, face: s + fr + tp + (at > 0.3 && st !== "braids" ? ear(-fs) : "") + top };
}
// the back of the head; with e.turn a 3/4 back view: the cheek, the brow and the tip of the nose show past the hair
function headBackL(who, e = {}) { const d = e.older ? olderOf(HD[who]) : HD[who], { hw, hh } = d, t = clamp(e.turn || 0, -1, 1), at = Math.abs(t), fs = Math.sign(t) || 1, sk = d.sk || SK, skS = mix(sk, "#a0506a", 0.3), skD = mix(sk, "#7a3a50", 0.45), hair = d.hair, { D: hD, L: hL } = hairCols(hair), st = d.style, sw = e.sway || 0, sw2 = e.sway2 ?? sw, hsh = Math.tan((e.hang || 0) * PI / 180), sx = -t * hw * 0.12;
  const hg = ([x, y]) => [x + Math.max(0, y - hh * 0.2) * hsh + sw2 * 3 * clamp((y - hh * 0.6) / (hh * 1.6)), y], Sh = ([x, y]) => [x + sx * (y < hh * 0.3 ? 1 : 0.4), y], O = (pad, yT, j) => arcPts(skullPts(d, 0, pad, yT), j).map(Sh), M = (pts) => pts.map(([x, y]) => Sh([x * hw, y * hh])); let s = "";
  if (at > 0.2) { const k = clamp((at - 0.2) / 0.6); s += blob([[fs * hw * 0.6, -hh * 0.4], [fs * hw * (0.92 + 0.06 * k), -hh * 0.3], [fs * hw * (0.98 + 0.1 * k), -hh * 0.02], [fs * hw * (1.0 + 0.24 * k), hh * 0.3], [fs * hw * (0.96 + 0.1 * k), hh * 0.46], [fs * hw * (0.94 + 0.08 * k), hh * 0.72], [fs * hw * 0.7, hh * 0.96], [fs * hw * 0.4, hh * 0.6]], sk, 2.8) + (k > 0.4 ? lnS([[fs * hw * (0.9 + 0.08 * k), -hh * 0.02], [fs * hw * (1.0 + 0.07 * k), hh * 0.02]], 2.4) + lnS([[fs * hw * (0.86 + 0.08 * k), -hh * 0.2], [fs * hw * (1.02 + 0.07 * k), -hh * 0.16]], 2.6, mix(hair, "#1a0a10", 0.4)) : ""); }
  const ear = (sd) => { const x = sd * hw * (sd === fs ? 1.0 - 0.42 * at : 1.0) + sx, rx = hw * 0.15 * (d.ears || 1), ry = hh * 0.2 * (d.ears || 1), cy = hh * 0.14; return blob([[x - sd * rx * 0.5, cy - ry], [x + sd * rx, cy - ry * 0.8], [x + sd * rx * 1.08, cy - ry * 0.1], [x + sd * rx * 0.55, cy + ry], [x - sd * rx * 0.5, cy + ry * 0.7]], sk, 2.6); };
  for (const sd of [-1, 1]) if (!(sd === fs && at > 0.25) && !(sd !== fs && at > 0.3)) s += ear(sd);
  s += blob(skullRing(skullPts(d, 0)).map(Sh), mix(sk, skS, 0.25), 3);
  const napeM = [[0.62, 0.6], [0.25, 0.52], [0, 0.6], [-0.25, 0.52], [-0.62, 0.6]], bun = (x, y, r) => blob(ell(x, y, r, r * 0.92, 8), hair, 2.8) + lnS([[x - r * 0.5, y + r * 0.1], [x - r * 0.1, y - r * 0.45], [x + r * 0.45, y - r * 0.1], [x + r * 0.1, y + r * 0.35], [x - r * 0.15, y + r * 0.05]], 1.6, hD, 0.65);
  if (st === "pin") { const pf = d.pouf ?? 0.1; s += blob([...O(pf, 0.05, 5), ...M(d.lowBun ? [[0.66, 0.74], [0.36, 0.9], [0, 0.95], [-0.36, 0.9], [-0.66, 0.74]] : [[0.6, 0.72], [0, 0.82], [-0.6, 0.72]])], hair, 3); const by = d.lowBun ? hh * 0.5 : -hh * 0.66, br_ = hw * (d.lowBun ? 0.5 : 0.52);
    if (d.lowBun) { const sg = mix(hair, "#4a4452", 0.55);   // draft-2: a grey hair mass: strand lines from the crown, the part, the bun at the back, a pin
      for (const u of [-0.75, -0.45, -0.2, 0.2, 0.45, 0.75]) s += lnS([Sh([u * hw * 0.35, -hh * 0.92]), Sh([u * hw * 0.85, -hh * 0.35]), Sh([u * hw * 0.8, hh * 0.1]), Sh([u * hw * 0.3, by - br_ * 0.5])], 1.7, sg, 0.55);
      s += lnS([Sh([0, -hh * 0.95]), Sh([0, -hh * 0.3])], 2, sg, 0.6) + lnS([Sh([-hw * 0.9, hh * 0.2]), Sh([-hw * 0.5, hh * 0.45])], 1.5, sg, 0.5) + lnS([Sh([hw * 0.9, hh * 0.2]), Sh([hw * 0.5, hh * 0.45])], 1.5, sg, 0.5);
      s += bun(sx, by, br_) + lnS([Sh([-br_ * 0.7, by - br_ * 0.2]), Sh([br_ * 0.8, by + br_ * 0.15])], 3, "#6a4a34", 0.9); }
    else { for (const u of [-0.8, -0.4, 0.4, 0.8]) s += lnS([Sh([u * hw * 1.0, -hh * 0.5 + Math.abs(u) * hh * 0.5]), Sh([u * hw * 0.45, by - br_ * 0.2])], 1.5, hD, 0.5); s += bun(sx, by, br_); } }
  else if (st === "curl") { s += blob([...scallopArc(crS(O(0.07, 0.05, 5), 3), 10, 0.075 * hh, [sx, 0]), ...M(napeM)], hair, 3); for (const u of [-0.6, -0.3, 0, 0.3, 0.6]) s += lnS(M([[u - 0.08, -0.7], [u, -0.6], [u + 0.09, -0.7]]), 1.6, mix(hair, "#ffffff", 0.2), 0.7); }
  else if (st === "long") { s += blob([...O(0.1, 0.05, 4), ...[[1.2, 0.9], [1.26, 1.9], [0.7, 2.5], [0, 2.38], [-0.7, 2.5], [-1.26, 1.9], [-1.2, 0.9]].map(([x, y]) => hg([x * hw + sx, y * hh]))], hair, 3);
    for (const u of [-0.8, -0.4, 0, 0.4, 0.8]) s += lnS([hg([u * hw, -hh * 0.2]), hg([u * hw * 1.1, hh * 1.2]), hg([u * hw, hh * 2.3])], 1.5, hD, 0.5); s += bowS(sx, -hh * 0.72, hw * 0.52, d.bow || "#c86a7a", sw * 1.5); }
  else { s += blob([...O(0.05, 0.03, 5), ...M(napeM)], hair, 3);
    if (st === "braids") { s += lnS(M([[0, -1.1], [0.01, 0.5]]), 1.6, hD, 0.7); for (const sd of [-1, 1]) s += braidS([hg([sd * hw * 0.5 + sx, hh * 0.5]), hg([sd * hw * 0.58, hh * 1.3]), hg([sd * hw * 0.52, hh * 2.0]), hg([sd * hw * 0.55, hh * 2.5])], hw * 0.34, hair, d.bow, d.seed + sd); }
    else { for (const u of [-0.5, 0, 0.5]) s += lnS(M([[u * 0.5, -0.7], [u * 0.9, 0.0], [u * 0.7, 0.45]]), 1.5, hD, 0.45);
      if (st === "bald") { s += elp(sx, -hh * 0.7, hw * 0.6, hh * 0.34, mix(sk, skS, 0.2)); for (let i = 0; i < 3; i++) s += lnS(M([[-0.5, -0.66 - i * 0.1], [0, -0.74 - i * 0.1], [0.5, -0.66 - i * 0.1]]), 1.4, mix(hair, "#7a7480", 0.5), 0.7); }
      if (st === "cow") s = blob([[sx - hw * 0.24, -hh * 1.06], [sx - hw * 0.08 + sw * 2, -hh * 1.28], [sx + hw * 0.16 + sw * 4, -hh * 1.34], [sx + hw * 0.1 + sw * 2, -hh * 1.2], [sx + hw * 0.3, -hh * 1.05]], hair, 2.8) + s;
      if (st === "hat") s += hatF(d, -t * 0.6, true); } }
  if (st === "pony") { const tieY = hh * 1.08, Ln = 1.5 * hh * (d.ponyK ?? 1), wt = 0.42 * hw * (d.older ? 0.8 : 1), tx_ = (u) => sx + (e.tailK || 0) * u * u + (e.tailPipe || 0) * 0.55 * hw * u ** 3, wd = (u) => wt / 2 * (1 - 0.92 * u ** 1.3) + 0.4, us = [0, 0.2, 0.4, 0.6, 0.8, 0.94], Lp = us.map((u) => hg([tx_(u) - wd(u), tieY + u * Ln])), Rp = us.map((u) => hg([tx_(u) + wd(u), tieY + u * Ln]));
    s += blob([...Lp, hg([tx_(1), tieY + Ln]), ...Rp.slice().reverse()], hair, 2.8);
    for (const j of [-0.7, -0.4, -0.1, 0.2, 0.5, 0.75]) s += lnS([0.06, 0.4, 0.88].map((u) => hg([tx_(u) + j * wd(u), tieY + u * Ln])), 1.5, hD, 0.5);
    s += lnS([0.1, 0.45, 0.8].map((u) => hg([tx_(u) + 0.12 * wd(u), tieY + u * Ln])), 3, hL, 0.55) + blob(ell(...hg([sx, tieY + 3]), wt * 0.62, hh * 0.05, 8), "#2a2a30", 1.6); }
  if (at > 0.25) s += ear(fs);
  if (d.hat === "cap8") s += capBackF(d, t);
  if (e.tape > 0) s += tapeF(d, e, skullRing(skullPts(d, 0)).map(Sh), hh * (0.04 + 0.07 * (d.kid || 0)), d.seed, e.light ?? -1, { noDent: true, noTear: false, noTicks: false });
  if (HC.on) HC.cur = { view: "back", who, hw, hh, ring: skullRing(skullPts(d, 0)).map(Sh), FP: [], BR: [], flip: false };
  return { back: "", mid: "", face: s }; }
// THE PROFILE HEAD (facing +x): a true side view, not a squeezed front
function headSideL(who, e = {}) { const d = e.older ? olderOf(HD[who]) : HD[who], { hw, hh } = d, kid = d.kid || 0, hd = hw * 1.08, sk = d.sk || SK, skS = mix(sk, "#a0506a", 0.3), skD = mix(sk, "#7a3a50", 0.45), hair = d.hair, { D: hD, L: hL } = hairCols(hair), st = d.style, nz = (d.nose || 1) * (1 - 0.35 * kid), sw = e.sway || 0, sw2 = e.sway2 ?? sw, hsh = Math.tan((e.hang || 0) * PI / 180);
  const P = (pts) => pts.map(([x, y]) => [x * hd, y * hh]), hg = ([x, y]) => [x + Math.max(0, y - hh * 0.2) * hsh + sw2 * 3 * clamp((y - hh * 0.6) / (hh * 1.6)), y], jw = d.jaw ?? 0.88, fl = kid * 0.05; let s = "", bk = "", bk0 = "", top = "";
  const FP = [], BR = [], BKP = [], bkb = (pts, ...a) => { if (HC.on) BKP.push(pts); return blob(pts, ...a); }, frb = (pts, ...a) => { if (HC.on) FP.push(pts); return blob(pts, ...a); }, brd = (axis, ...a) => { if (HC.on) BR.push(axis); return braidS(axis, ...a); };
  const m = e.mouth || "line", opn = m === "open" || m === "o" || m === "grin" ? 1 : 0, capB = (e.brim ?? 0) > 0 && d.hat === "cap8";
  const ring = P([[0, -1.13], [0.46, -1.05], [0.78 + fl, -0.72], [0.88 + fl, -0.34], [0.86, -0.1], [0.9, 0.08], [0.94 + 0.24 * nz, 0.3], [0.88 + 0.05 * nz, 0.41], [0.9, 0.5], [0.85, 0.585], [0.87, 0.67 + 0.05 * opn], [0.8, 0.8 + 0.05 * opn], [0.76, 0.93 + 0.04 * opn], [0.5, 1.03 + 0.03 * opn], [0.08, 0.88 * lerp(1, jw, 0.3)], [-0.24, 0.66], [-0.6, 0.6], [-0.98, 0.22], [-1.08, -0.3], [-0.88, -0.82], [-0.46, -1.07]]);
  const ey = hh * (0.04 + 0.07 * kid), er = hw * (0.2 + 0.03 * kid), exx = hd * 0.52, lk = e.look || [0, 0], bl = clamp(e.blink || 0), sh = e.shock || 0, open = clamp((1 - 0.72 * clamp(e.lid ?? 0.12, -0.4, 1)) * (1 + 0.3 * sh) * (1 - bl), 0, 1.45);
  // hair behind the skull
  if (st === "pony") { const tieP = [-hd * 0.78, hh * 0.72], Ln = 1.5 * hh * (d.ponyK ?? 1), wt = 0.42 * hw * (d.older ? 0.8 : 1), tx_ = (u) => tieP[0] - hw * 0.18 * u + (e.tailK || 0) * u * u - (e.tailPipe || 0) * 0.55 * hw * u ** 3, wd = (u) => wt / 2 * (1 - 0.92 * u ** 1.3) + 0.4, us = [0, 0.2, 0.4, 0.6, 0.8, 0.94], Lp = us.map((u) => hg([tx_(u) - wd(u), tieP[1] + u * Ln])), Rp = us.map((u) => hg([tx_(u) + wd(u), tieP[1] + u * Ln]));
    bk0 += blob(P([[-0.3, -1.1], [-0.95, -0.95], [-1.15, -0.4], [-1.1, 0.2], [-0.9, 0.55], [-0.7, 0.6], [-0.5, 0.2]]), hair, 2.8) + blob([...Lp, hg([tx_(1), tieP[1] + Ln]), ...Rp.slice().reverse()], hair, 2.8);
    for (const j of [-0.7, -0.35, 0, 0.35, 0.7]) bk0 += lnS([0.06, 0.45, 0.88].map((u) => hg([tx_(u) + j * wd(u), tieP[1] + u * Ln])), 1.5, hD, 0.5);
    bk0 += lnS([0.1, 0.5, 0.85].map((u) => hg([tx_(u) + 0.1 * wd(u), tieP[1] + u * Ln])), 3, hL, 0.55) + blob(ell(tieP[0], tieP[1] + 2, wt * 0.6, hh * 0.05, 8), "#2a2a30", 1.6); }
  if (st === "pin") bk0 += blob(ell(...(d.lowBun ? [-hd * 1.12, hh * 0.06] : [-hd * 0.55, -hh * 1.28]), hw * (d.lowBun ? 0.4 : 0.5), hw * (d.lowBun ? 0.38 : 0.44), 8), hair, 2.8);
  if (st === "long") bk0 += bkb([...P([[-0.2, -1.2], [-0.9, -0.95], [-1.2, -0.3]]), ...[[-1.24, 0.7], [-1.34, 1.7], [-0.95, 2.3], [-0.5, 2.1], [-0.42, 1.1], [-0.3, 0.3]].map(([x, y]) => hg([x * hd, y * hh]))], mix(hair, "#1a0a10", 0.1), 3) + [-1.05, -0.75].map((u) => lnS([hg([u * hd, hh * 0.2]), hg([u * hd * 1.08, hh * 1.3]), hg([u * hd, hh * 2.1])], 1.5, hD, 0.5)).join("");
  { const gid = uid("fg"), rd = bzD(ring); s += `<linearGradient id="${gid}" x1="1" x2="0" y1="0" y2="0.3"><stop offset="0.4" stop-color="${skS}" stop-opacity="0"/><stop offset="1" stop-color="${skS}" stop-opacity="0.5"/></linearGradient><path d="${rd}" fill="${sk}"/><path d="${rd}" fill="url(#${gid})"/><path d="${rd}" fill="none" stroke="${PAL.ink}" stroke-width="${LW(3.2)}" stroke-linejoin="round"/>`; }
  if (d.stubble) s += blob(P([[0.3, 0.45], [0.84, 0.5], [0.76, 0.92], [0.4, 1.0], [0, 0.82]]), "#5a4a52", 0, OP(0.13));
  if (d.blush) s += elp(hd * 0.42, hh * 0.42, hw * 0.22, hh * 0.12, "#ec8078", OP(d.blush * 0.5));
  if (d.freckles) { let fd = ""; for (let i = 0; i < 6; i++) fd += cp(hd * (0.3 + 0.36 * h2(d.seed, i, 21)), hh * (0.27 + 0.16 * h2(d.seed, i, 31)), 1.5); s += `<path d="${fd}" fill="#b06a48" opacity="0.6"/>`; }
  // the eye (a wedge of white with the iris at its front), lid, lash, brow
  if (capB) { /* under the brim: no eye */ }
  else if (open < 0.18) { s += lnS([[exx - er * 0.75, ey + er * 0.05], [exx - er * 0.1, ey + er * 0.3], [exx + er * 0.62, ey + er * 0.08]], 2.6); if (d.fem) s += lnS([[exx + er * 0.5, ey + er * 0.14], [exx + er * 0.85, ey + er * 0.36]], 1.5); }
  else { const id = uid("ey"), ry = er * 0.8 * open, W = [[exx - er * 0.85, ey + er * 0.06], [exx - er * 0.2, ey - ry], [exx + er * 0.62, ey - ry * 0.7], [exx + er * 0.74, ey + ry * 0.1], [exx + er * 0.4, ey + ry * 0.85], [exx - er * 0.3, ey + ry * 0.8]], wd = bzD(W), ir = er * (0.56 - 0.1 * sh), ix = exx + er * 0.32 + clamp(lk[0], -1, 1) * er * 0.22, iy = ey + clamp(lk[1], -1, 1) * er * 0.26;
    s += `<clipPath id="${id}"><path d="${wd}"/></clipPath><path d="${wd}" fill="#fbf7ee"/><g clip-path="url(#${id})">` + elp(ix, iy, ir * 0.8, ir, d.iris || "#5a4028") + elp(ix + ir * 0.1, iy, ir * 0.4, ir * 0.5, "#1a1014") + circ(ix - ir * 0.2, iy - ir * 0.4, ir * 0.28, "#ffffff") + "</g>";
    s += lnS([[exx - er * 0.9, ey + er * 0.1], [exx - er * 0.2, ey - ry * 1.02], [exx + er * 0.66, ey - ry * 0.72], [exx + er * 0.8, ey + ry * 0.05]], 3) + lnS([[exx - er * 0.3, ey + ry * 0.86], [exx + er * 0.42, ey + ry * 0.9]], 1.3, skD, 0.7);
    if (d.fem) s += lnS([[exx + er * 0.7, ey - ry * 0.6], [exx + er * 1.05, ey - ry * 0.95]], 1.5) + lnS([[exx + er * 0.8, ey - ry * 0.25], [exx + er * 1.15, ey - ry * 0.4]], 1.5); }
  if (!capB) { const b = clamp(e.brow || 0, -1, 1), th = er * 0.3 * (d.browW || (kid ? 0.62 : d.fem ? 0.66 : 1)), y0 = ey - er * (1.7 + 0.3 * Math.max(0, b) + 0.4 * sh), c = d.browC || mix(hair, "#1a0a10", d.fem || kid ? 0.25 : 0.45);
    s += blob([[exx - er * 0.9, y0 + b * er * 0.22 + er * 0.1 - th * 0.3], [exx, y0 - er * 0.18 - th * 0.5], [exx + er * 0.98, y0 - b * er * 0.4 - th * 0.5], [exx + er * 0.98, y0 - b * er * 0.4 + th * 0.5], [exx, y0 - er * 0.18 + th * 0.45]], c, 0); }
  if (d.age) s += lnS([[exx - er * 0.5, ey + er * 1.0], [exx + er * 0.2, ey + er * 1.2], [exx + er * 0.7, ey + er * 1.0]], 1.2, skD, 0.3 * Math.min(2, d.age));
  if (d.age >= 2) s += lnS(P([[0.5, 0.42], [0.62, 0.56], [0.6, 0.72]]), 1.3, skD, 0.5) + lnS(P([[0.3, -0.52], [0.7, -0.5]]), 1.2, skD, 0.4);
  s += lnS(P([[0.8 + 0.1 * nz, 0.36], [0.74 + 0.06 * nz, 0.4], [0.76 + 0.04 * nz, 0.44]]), 1.6, skD, 0.8);
  // the mouth: a short line back from the lips (a smile lifts its end), an opening when it talks or sings
  { const lip = mix(sk, "#a9485a", d.lipK ?? (kid ? 0.3 : 0.2)), sm = m === "smile" ? 1 : m === "tight" ? -0.6 : m === "half" ? 0.5 : 0.2;
    if (opn) s += blob(P([[0.87, 0.57], [0.66, 0.6], [0.6, 0.66], [0.72, 0.72 + 0.04], [0.86, 0.72 + 0.04]]), "#5c1c26", 2.2) + (m === "o" ? "" : blob(P([[0.86, 0.575], [0.7, 0.595], [0.72, 0.625], [0.86, 0.615]]), "#fbf6ea", 0));
    else { if (d.fem || kid) s += blob(P([[0.88, 0.54], [0.74, 0.575], [0.72, 0.62], [0.86, 0.66]]), lip, 0, OP(kid && !d.lipK ? 0.55 : 0.85)); s += lnS(P([[0.86, 0.59], [0.72, 0.6 - 0.006 * sm], [0.58, 0.6 - 0.05 * sm]]), 2.4, mix(PAL.ink, "#6a2a30", 0.25)); if (m === "smile") s += lnS(P([[0.54, 0.5], [0.5, 0.58]]), 1.5, skD, 0.7); } }
  if (d.mous === "block") s += blob(P([[0.93, 0.4], [1.0, 0.47], [1.0, 0.62], [0.74, 0.645], [0.56, 0.62], [0.58, 0.45], [0.8, 0.41]]), d.mousC, 2.4) + lnS(P([[0.9, 0.46], [0.66, 0.5]]), 1.6, mix(d.mousC, "#ffffff", 0.45), 0.8);
  else if (d.mous) { const c = d.mousC || (d.mous === "walrus" ? "#e4e0d8" : mix(hair, "#1a0a10", 0.15)), dr = d.mous === "droop" || d.mous === "walrus" ? 0.1 : d.mous === "handle" ? -0.08 : d.mous === "chev" ? 0.07 : 0; s += blob(P([[0.93, 0.43], [1.0, 0.5], [0.94, 0.58], [0.74, 0.62 + dr * 0.5], [0.56, 0.6 + dr], [0.66, 0.52], [0.8, 0.45]]), c, 2.4) + lnS(P([[0.9, 0.5], [0.7, 0.57 + dr * 0.5]]), 1.3, hairCols(c).D, 0.6); }
  // the ear, then the hair by style
  { const rx = hd * 0.17 * (d.ears || 1), ry = hh * 0.22 * (d.ears || 1), x = -hd * 0.14, cy = hh * 0.12; s += blob([[x + rx * 0.55, cy - ry * 0.75], [x - rx * 0.4, cy - ry], [x - rx, cy - ry * 0.3], [x - rx * 0.7, cy + ry * 0.6], [x + rx * 0.1, cy + ry], [x + rx * 0.5, cy + ry * 0.3]], sk, 2.6) + lnS([[x + rx * 0.2, cy - ry * 0.5], [x - rx * 0.5, cy - ry * 0.35], [x - rx * 0.35, cy + ry * 0.3]], 1.4, skD, 0.7); }
  const capO = [[0.8, -0.64], [0.6, -1.06], [0, -1.2], [-0.5, -1.13], [-0.94, -0.85], [-1.14, -0.3], [-1.03, 0.24], [-0.62, 0.6]], capI = [[-0.38, 0.34], [-0.3, -0.02], [-0.02, -0.14], [0.04, 0.1], [0.06, -0.08], [0.07, -0.26], [0.4, -0.4], [0.62, -0.52]];   // draft-3: the hairline stays behind the ear line below the brow line
  if (st === "bald" || st === "hat") { s += frb(P([[-0.2, -0.56], [-0.9, -0.66], [-1.12, -0.3], [-1.03, 0.24], [-0.62, 0.6], ...capI.slice(0, 5), [0.06, -0.42]]), hair, 2.8) + lnS(P([[-0.8, -0.4], [-0.6, 0.3]]), 1.4, hD, 0.45);
    if (st === "bald") for (let i = 0; i < 4; i++) s += lnS(P([[-0.7, -0.92 - i * 0.03], [-0.1, -1.08 - i * 0.01], [0.5, -0.9 - i * 0.03]]), 1.4, mix(hair, "#7a7480", 0.5), 0.7);
    else { const c = d.hatCol || "#4a4038", cD = mix(c, "#0a0810", 0.4), by = -0.6;
      if (d.hat === "bowler") top = blob(P([[-1.0, by], [-0.98, by - 0.62], [-0.55, by - 1.08], [0, by - 1.16], [0.55, by - 1.06], [0.88, by - 0.6], [0.9, by]]), c, 3) + blob(P([[-1.0, by - 0.03], [-0.99, by - 0.24], [0.89, by - 0.24], [0.9, by - 0.03]]), cD, 2) + blob(P([[-1.3, by - 0.06], [-0.6, by + 0.04], [0.6, by + 0.06], [1.36, by + 0.0], [1.42, by - 0.08], [0.6, by - 0.04], [-0.6, by - 0.05]]), c, 2.8);
      else top = blob(P([[-1.0, by], [-0.96, by - 0.7], [-0.7, by - 1.16], [-0.2, by - 1.1], [0.3, by - 1.2], [0.78, by - 1.1], [0.9, by - 0.66], [0.9, by]]), c, 3) + blob(P([[-1.0, by - 0.03], [-0.98, by - 0.26], [0.9, by - 0.26], [0.9, by - 0.03]]), cD, 2) + blob(P([[-1.78, by - 0.12], [-0.9, by + 0.04], [0.6, by + 0.08], [1.7, by + 0.06], [1.9, by - 0.04], [0.8, by - 0.05], [-0.8, by - 0.06]]), mix(c, "#ffffff", 0.06), 3) + lnS(P([[-0.2, by - 1.06], [0.2, by - 0.8]]), 2, cD, 0.5); } }
  else if (st === "crop") { s += frb(P([[-0.12, -0.5], [0.04, -0.46], [0.04, 0.1], [-0.1, 0.1]]), hair, 2) + frb(P([[-0.98, -0.56], [-1.1, -0.2], [-1.0, 0.26], [-0.62, 0.6], [-0.5, 0.42], [-0.58, 0.0], [-0.66, -0.5]]), hair, 2.4);
    if (d.hat === "cap8") top = capSideF(d); }
  else if (st === "curl") { const sc = scallopArc(P(capO.slice(1)), 8, 0.075 * hh, [0, 0]); s += frb([...sc, ...P(capI)], hair, 3);
    for (const u of [-0.7, -0.4, -0.1, 0.2, 0.5]) s += lnS(P([[u - 0.09, -0.6], [u, -0.5], [u + 0.1, -0.6]]), 1.6, mix(hair, "#ffffff", 0.2), 0.7); }
  else if (st === "pin") { const pf = (d.pouf ?? 0.1) * 1.4; s += frb(P([[0.72, -0.6], [0.62 + pf * 0.3, -1.1 - pf * 0.4], [0, -1.24 - pf * 0.5], [-0.6, -1.2 - pf * 0.5], [-1.06 - pf * 0.4, -0.9], [-1.2 - pf * 0.5, -0.3], [-1.08 - pf * 0.3, 0.3], [-0.66, 0.58], [-0.4, 0.3], [-0.3, 0.0], [-0.04, -0.12], [0.06, -0.14], [0.07, -0.26], [0.4, -0.4], [0.6, -0.5]]), hair, 3);
    for (const u of [0.3, 0.6]) s += lnS(P([[0.5, -0.6 - u * 0.3], [-0.2, -0.5 - u * 0.5], [-0.9, -0.2 - u * 0.5]]), 1.5, d.lowBun ? "#ffffff" : hD, 0.5); s += lnS(P([[0.3, -1.06], [-0.3, -1.16]]), 4, hL, 0.3); }
  else { const fr = st === "cow" ? [[0.84, -0.3], [0.7, -0.42], [0.62, -0.3]] : d.lock ? [[0.86, -0.42], [0.7, -0.5]] : [], O_ = st === "side" && !d.slick ? [[0.86, -0.66], [0.66, -1.1], ...capO.slice(2)] : capO;
    s += frb(P([...fr, ...O_, ...capI]), hair, 3) + lnS(P([[0.5, -0.8], [-0.2, -0.9], [-0.8, -0.5]]), 1.5, hD, 0.5) + lnS(P([[0.3, -0.56], [-0.3, -0.5], [-0.8, -0.1]]), 1.5, hD, 0.45) + lnS(P([[0.3, -1.04], [-0.3, -1.12]]), 4, hL, d.slick ? 0.45 : 0.3);
    if (st === "cow") bk0 += blob([[hd * 0.1, -hh * 1.05], [hd * -0.06 - sw * 2, -hh * 1.26], [hd * -0.34 - sw * 4, -hh * 1.34], [hd * -0.26 - sw * 2, -hh * 1.2], [hd * -0.42, -hh * 1.04]], hair, 2.8);
    if (st === "long") top = bowS(-hd * 0.5, -hh * 1.14, hw * 0.44, d.bow || "#c86a7a", sw * 1.5);
    if (st === "braids") top = brd([hg([-hd * 0.34, hh * 0.32]), hg([-hd * 0.4, hh * 1.0]), hg([-hd * 0.16, hh * 1.75]), hg([-hd * 0.06, hh * 2.35])], hw * 0.34, hair, d.bow, d.seed); }
  if (capB) { const yc = lerpN(-0.40, 0.30, clamp(e.brim, 0, 1.2)) * hh, sh = mix(sk, "#141a3a", 0.62), cid = uid("sb"); s += `<clipPath id="${cid}"><path d="${bzD(ring)}"/></clipPath><g clip-path="url(#${cid})">${blob([[-0.1 * hd, -1.3 * hh], [1.3 * hd, -1.3 * hh], [1.3 * hd, yc - 0.06 * hh], [0.8 * hd, yc], [0.3 * hd, yc - 0.03 * hh], [-0.1 * hd, yc - 0.08 * hh]], sh, 0, "", 0.7)}</g>`; }
  if (d.chinHair) for (let i = 0; i < 5; i++) s += lnS(P([[0.5 + 0.05 * i, 0.9], [0.5 + 0.05 * i - 0.01, 0.95]]), 1.2, hair, 0.3);
  if (e.tape > 0) s += tapeF(d, e, ring, ey, d.seed, e.light ?? -1, { noTear: false });
  if (e.sweat > 0) s += sweatF(d, e.sweat, ring, 1, ey, d.seed);
  if (HC.on) HC.cur = { view: "side", who, hw, hh, hd, ring, FP, BR, BKP, brW: hw * 0.34, ey, er, exx, nz, ear: { x: -hd * 0.14, rx: hd * 0.17 * (d.ears || 1) }, kid, mouth: m, flip: false };
  return { back: bk0, mid: "", face: bk + s + top }; }

export const MPP = 0.0021;
// an arm: ONLY limbs.mjs attachedArm (through crime-walls arm()), ink weight kept, + small nails on the open fingers
// the hand itself (in attachedArm's hand space: wrist at 0,0, fingers toward -y, the back of the hand to us): a tapered
// palm, four separate tapered fingers (two joints each, a knuckle crease, a small nail), the thumb low on the side
// THE HAND (Jonny 1 Dec, PR #409): one clean silhouette, a clear thumb, 3 short rounded lobes, no knuckle lines, nails or
// creases. Drawn in attachedArm's hand space (wrist at 0,0, fingers toward -y). pose: open | palm | grip | point | hold.
// hold: the fist closes round a bar crossing it square to the arm at (0, -120) (limbs.barAt gives that point in the frame);
// the bar's middle is redrawn under the fingers, with contact shadows at both sides, so the grip reads solid.
function simpleHand0(pose, skin, sw, o = {}) {
  const sS = mix(skin, "#4a2a50", 0.3), ik = PAL.ink, st = (w) => n(w * sw), L = (d, f = skin) => `<path d="${d}" fill="${f}" stroke="${ik}" stroke-width="${st(2.8)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const tub = (d, w) => `<path d="${d}" fill="none" stroke="${ik}" stroke-width="${n(w + 2 * 2.8 * sw)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${skin}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (pose === "hold" || pose === "grip" || pose === "point") {
    const hold = pose === "hold", d = hold ? clamp(o.barD ?? 34, 22, 90) : 40, t = -120 - d / 2, b = -120 + d / 2; let s = "";
    if (hold && !o.barBare) s += `<rect x="-150" y="${n(t)}" width="300" height="${n(d)}" fill="${o.barFill || "#6a4a2a"}"/><path d="M-150,${n(t)}H150M-150,${n(b)}H150" stroke="${ik}" stroke-width="${st(2.6)}"/><rect x="-108" y="${n(t)}" width="20" height="${n(d)}" fill="#000" opacity="0.3"/><rect x="88" y="${n(t)}" width="20" height="${n(d)}" fill="#000" opacity="0.3"/>`;
    s += L(`M-84,10 Q-100,-60 -92,${n(t - 22)} Q-62,${n(t - 52)} -30,${n(t - 42)} Q0,${n(t - 56)} 30,${n(t - 42)} Q62,${n(t - 52)} 92,${n(t - 22)} Q102,-60 84,10 Q0,32 -84,10Z`);
    s += `<path d="M44,0 Q70,-60 66,${n(t - 26)} L88,${n(t - 22)} Q100,-60 84,10Z" fill="${sS}" opacity="0.3"/>`;
    if (pose === "point") s += tub(`M-20,${n(t - 30)} L-24,${n(t - 150)}`, 40);
    // the curled fingers across the front of the bar: one band, its lower edge three soft lobes
    s += L(`M-90,${n(t - 6)} L90,${n(t - 6)} Q98,${n(b + 6)} 74,${n(b + 18)} Q50,${n(b + 28)} 28,${n(b + 14)} Q0,${n(b + 30)} -28,${n(b + 14)} Q-50,${n(b + 28)} -74,${n(b + 18)} Q-98,${n(b + 6)} -90,${n(t - 6)}Z`);
    s += `<path d="M-70,${n(b + 6)} Q0,${n(b + 16)} 70,${n(b + 6)}" fill="none" stroke="${sS}" stroke-width="${st(5)}" opacity="0.35"/>`;
    return s + tub(`M-78,-30 Q-112,${n(b + 10)} -66,${n(b + 6)} L-34,${n(b + 2)}`, 42);
  }
  const palm = pose === "palm", sp = palm ? 0.6 : 1;
  let s = `<path d="M-70,-26 Q-128,-56 ${n(-142 - 10 * sp)},-116 Q-150,-150 -122,-152 Q-98,-146 -86,-96 Z" fill="${skin}" stroke="${ik}" stroke-width="${st(2.8)}" stroke-linejoin="round"/>`;
  s += L(`M-78,10 C-92,-50 -94,-120 -86,-158 Q${n(-90 - 8 * sp)},-214 -54,-216 Q-30,-214 -27,-178 Q-24,-236 2,-238 Q30,-236 30,-180 Q${n(34)},-218 ${n(60 + 6 * sp)},-214 Q${n(88 + 6 * sp)},-206 84,-156 C92,-110 88,-40 76,10 Q0,30 -78,10Z`);
  return s + `<path d="M46,4 C70,-50 74,-110 64,-160 L84,-156 C92,-110 88,-40 76,10Z" fill="${sS}" opacity="0.28"/>`;
}
// ---- HANDS (spec section 0): the rig's simple hand + two poses. thumb: the grip fist turned thumb-side to camera, the thumb ONE rounded lobe 0.55 palm-widths (92) long pointing at the
// target (-y); o.press 0..1 = the tip travels 0.12 palm widths (20) and the lobe flattens 10 %. pinch: the thumb lobe and ONE merged finger lobe meet at their tips (o.close 0..1),
// the other fingers folded into the palm shape. o.gl = a glove (black leather): one highlight stroke along the back of the hand, one on the thumb.
function simpleHand(pose, skin, sw, o = {}) { const ik = PAL.ink, st = (w) => n(w * sw), sS = mix(skin, "#4a2a50", 0.3), L = (d, f = skin) => `<path d="${d}" fill="${f}" stroke="${ik}" stroke-width="${st(2.8)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const tub = (d, w) => `<path d="${d}" fill="none" stroke="${ik}" stroke-width="${n(w + 2 * 2.8 * sw)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${skin}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const hl = (d, w = 4) => (o.gl ? `<path d="${d}" fill="none" stroke="#3d3f52" stroke-width="${n(w * sw)}" stroke-linecap="round" opacity="0.9"/>` : "");
  let s;
  if (pose === "thumb") { const pr = clamp(o.press ?? 0), tw = 54 * (1 + 0.1 * pr), tip = -212 - 20 * pr;
    s = L("M-74,10 Q-92,-40 -84,-96 Q-76,-138 -34,-146 Q0,-152 34,-146 Q76,-138 84,-96 Q92,-40 74,10 Q0,28 -74,10Z") + `<path d="M46,4 C70,-50 74,-110 66,-146 L84,-96 C92,-40 88,-20 74,10Z" fill="${sS}" opacity="0.28"/>`;
    s += L("M-80,-64 L80,-64 Q92,-34 68,-20 Q44,-8 24,-22 Q0,-4 -24,-22 Q-44,-8 -68,-20 Q-92,-34 -80,-64Z") + tub(`M-4,-122 L-4,${n(tip + tw * 0.5 + 8)}`, tw) + hl("M-70,-96 Q-72,-130 -50,-142") + hl(`M-14,-130 L-14,${n(tip + 24)}`, 3); }
  else if (pose === "pinch") { const c = clamp(o.close ?? 1), gap = (1 - c) * 36;
    s = L("M-72,10 Q-88,-40 -80,-84 Q-70,-120 -30,-126 Q0,-132 30,-126 Q70,-120 78,-84 Q88,-40 72,10 Q0,28 -72,10Z") + `<path d="M46,4 C70,-50 74,-90 66,-120 L78,-84 C88,-40 84,-20 72,10Z" fill="${sS}" opacity="0.28"/>`;
    s += tub(`M-52,-52 Q-92,-120 ${n(-10 - gap / 2)},-188`, 44) + tub(`M26,-92 Q62,-160 ${n(10 + gap / 2)},-194`, 40) + hl("M-34,-100 Q-30,-130 -14,-150") + hl("M24,-110 Q34,-140 24,-160", 3); }
  else { s = simpleHand0(pose, skin, sw, o);
    if (o.gl) s += pose === "grip" || pose === "hold" || pose === "point" ? hl("M-60,-150 Q0,-166 60,-150") + hl("M-70,-40 Q-100,-60 -92,-110", 3) : hl("M-44,-30 Q-52,-100 -44,-170") + hl("M-100,-70 Q-130,-96 -140,-130", 3); }
  return s; }
// two steel cuffs on the wrists (outer width 25 px, band 6 px) joined by 2 chain links; pull 0 = slack, 1 = straight
export function cuffRings(A, B, pull = 0, pipe = 0) { const ring = ([x, y]) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="12.5" ry="8" fill="none" stroke="${PAL.ink}" stroke-width="${LW(10)}"/><ellipse cx="${n(x)}" cy="${n(y)}" rx="9.5" ry="5.5" fill="none" stroke="${SILV}" stroke-width="${n(6 * Math.min(AK, 1.6))}"/><path d="M${n(x - 7)},${n(y - 5)}q5,-2 10,-1" stroke="#ffffff" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M${n(x - 9)},${n(y + 3)}q9,6 18,0" stroke="#7d8594" stroke-width="2" fill="none" opacity="0.7"/>`;
  const sag = (1 - pull) * 12, m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + sag], l1 = [lerp(A[0], m[0], 0.5), lerp(A[1], m[1], 0.5) + sag * 0.25], l2 = [lerp(B[0], m[0], 0.5), lerp(B[1], m[1], 0.5) + sag * 0.25];
  const link = ([x, y], a) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="7" ry="3.6" fill="none" stroke="${PAL.ink}" stroke-width="${LW(5)}" transform="rotate(${n(a)} ${n(x)} ${n(y)})"/><ellipse cx="${n(x)}" cy="${n(y)}" rx="6" ry="2.8" fill="none" stroke="#9aa2b2" stroke-width="${n(2.4 * Math.min(AK, 1.6))}" transform="rotate(${n(a)} ${n(x)} ${n(y)})"/>`;
  const ang = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / PI;
  return `<path d="M${n(A[0])},${n(A[1])}Q${n(m[0])},${n(m[1] + sag * 0.4)} ${n(B[0])},${n(B[1])}" fill="none" stroke="${PAL.ink}" stroke-width="${LW(4)}"/>` + link(l1, ang) + link(l2, ang + 90) + ring(A) + ring(B); }
export function arm(root, hand, o = {}) {
  const r = rootPoint(root), dx = hand.x - r.x, dy = hand.y - r.y, len = Math.hypot(dx, dy), k = clamp(o.scale ?? 0.2, 0.15, Math.max(0.15, len / 300));
  let s = wlArm(root, hand, { skin: SK, ...o, pose: "open", scale: k, inkW: (o.inkW ?? 3.2) * (o.frame ? 1 : AK) });
  const pose = o.pose || "open", cut = s.indexOf('<path d="M-72,-40'); if (cut < 0) return s;
  const m = /stroke-width="([\d.]+)"/.exec(s), sw = m ? +m[1] / 3 : 1, a = Math.atan2(dx, -dy), want = o.side != null ? -o.side : (hand.x > 540 ? -1 : 1);
  const mir = o.mirror ?? (Math.abs(Math.cos(a)) > 0.3 ? Math.sign(-Math.cos(a)) !== want : Math.sin(a) < 0);
  let nn = "";
  if (o.stain) nn += `<path d="M-70,${n(o.stain * 1)}l30,-26 22,30 30,-34 24,36 34,-22 6,150q-90,40 -176,-6z" fill="#5a1418" opacity="0.92"/><path d="M-84,${n(o.stain - 6)}l34,-30 26,34 30,-38 28,40 40,-26" fill="none" stroke="${mix(o.sleeve || "#888888", "#ffffff", 0.5)}" stroke-width="7" stroke-linejoin="round"/><path d="M-40,${n(o.stain + 60)}q30,40 10,90M20,${n(o.stain + 40)}q20,50 50,60" fill="none" stroke="#3a0c10" stroke-width="6" opacity="0.6"/>`;
  return s.slice(0, cut) + (mir ? `<g transform="scale(-1,1)">` : "<g>") + simpleHand(pose, o.handCol || o.skin || SK, sw, { barD: o.bar ? o.bar.d / k : 34, barFill: o.bar && o.bar.fill, barBare: o.bar && o.bar.bare }) + "</g>" + nn + "</g>";
}

// ---- ARMS. Two bones of fixed length (a reaching arm is as long as the hanging one; it only stretches when the target is
// further than the arm): the elbow from the shoulder S, the wrist W and a hint for the bend side
function ik2(S, W, L1, L2, hint, sd = 1) { let dx = W.x - S.x, dy = W.y - S.y, D = Math.max(1, Math.hypot(dx, dy)); const far = (L1 + L2) * 1.05; if (D > far) { W.x = S.x + dx / D * far; W.y = S.y + dy / D * far; dx = W.x - S.x; dy = W.y - S.y; D = far; }
  const k = D > (L1 + L2) * 0.99 ? D / ((L1 + L2) * 0.99) : 1; L1 *= k; L2 *= k;
  const a = clamp((L1 * L1 - L2 * L2 + D * D) / (2 * D), -L1, L1), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)), mx = S.x + dx / D * a, my = S.y + dy / D * a, px = -dy / D, py = dx / D;
  let sg; if (hint) sg = (hint.x - S.x) * px + (hint.y - S.y) * py >= 0 ? 1 : -1; else sg = Math.abs(py) > 0.25 ? (py > 0 ? 1 : -1) : (px * sd > 0 ? 1 : -1);
  return { x: mx + px * h * sg, y: my + py * h * sg }; }
// ONE ARM: the simple hand on the wrist, then one continuous tapered sleeve shoulder -> elbow -> cuff over the hand's base,
// all in one group (no shoulder cap, no elbow ball: the bend is the curve of the tube, with two soft creases inside it).
// o: aw (sleeve width), hs (hand scale), sleeve, skin, pose, sd, bar, mirror, pat, cuff (a shirt cuff's colour), roll
// (sleeves rolled to the elbow), root (true = ink the armhole end too: a shirt sleeve out of a waistcoat), garter
function armS(S0, E, W, o) { const aw = o.aw, hs = o.hs, col = o.sleeve, a = Math.atan2(W.x - E.x, -(W.y - E.y)), pose = o.pose === "fist" ? "grip" : (o.pose || "open"), mir = o.mirror ?? (o.sd * Math.cos(a) < 0), dk = mix(col, "#1a1030", 0.5);
  let s = `<g transform="translate(${n(W.x)},${n(W.y)}) rotate(${n(a * 180 / PI)}) scale(${ns((mir ? -1 : 1) * hs)},${ns(hs)})">${simpleHand(pose, o.skin, AK / hs, { barD: o.bar ? o.bar.d / hs : 34, barFill: o.bar && o.bar.fill, barBare: o.bar && o.bar.bare, press: o.press, close: o.close, gl: o.gl })}</g>`;
  const wsA = o.roll ? [1.04, 1.0, 0.9, 0.72, 0.6] : [1.04, 1.0, 0.94, 0.84, 0.74], T = tubeR([[S0.x, S0.y], [lerp(S0.x, E.x, 0.62), lerp(S0.y, E.y, 0.62)], [E.x, E.y], [lerp(E.x, W.x, 0.38 - 0.2 * (o.slide || 0)), lerp(E.y, W.y, 0.38 - 0.2 * (o.slide || 0))], [lerp(W.x, E.x, 0.55 * (o.slide || 0)), lerp(W.y, E.y, 0.55 * (o.slide || 0))]], wsA.map((w) => w * aw), 3), N = T.d.length, m = Math.floor(N / 2);
  if (o.slide) { const F = tubeR([[lerp(W.x, E.x, 0.55 * o.slide), lerp(W.y, E.y, 0.55 * o.slide)], [W.x, W.y]], [aw * 0.6, aw * 0.5], 3); s += clo([...F.A, ...F.B.slice().reverse()], o.skin, { w: 2.6, ten: 0.9 });
    if (o.watch) { const wp = [lerp(W.x, E.x, 0.55 * o.slide * 0.7), lerp(W.y, E.y, 0.55 * o.slide * 0.7)], ax = Math.atan2(W.y - E.y, W.x - E.x) * 180 / PI;
      s += o.watch === "steel" ? `<g transform="translate(${n(wp[0])},${n(wp[1])}) rotate(${n(ax)})"><rect x="-5" y="${n(-aw * 0.3)}" width="10" height="${n(aw * 0.6)}" fill="#8b93a3" stroke="${PAL.ink}" stroke-width="${LW(1.6)}"/><circle cx="0" cy="0" r="${n(aw * 0.3)}" fill="${SILV}" stroke="${PAL.ink}" stroke-width="${LW(1.8)}"/><circle cx="0" cy="0" r="${n(aw * 0.2)}" fill="#3a4256"/><path d="M-3,-4l3,-3l3,3" stroke="#cfe0ff" stroke-width="1.8" fill="none"/></g>` : `<g transform="translate(${n(wp[0])},${n(wp[1])}) rotate(${n(ax)})"><rect x="-9" y="${n(-aw * 0.34)}" width="18" height="${n(aw * 0.68)}" fill="#6a4a30" stroke="${PAL.ink}" stroke-width="${LW(1.8)}"/><rect x="-5" y="${n(-aw * 0.2)}" width="10" height="${n(aw * 0.4)}" fill="#d8dce4" stroke="${PAL.ink}" stroke-width="${LW(1.4)}"/></g>`; } }
  for (let i = 1; i < N - 1; i++) { const a_ = T.d[i - 1], b_ = T.d[i], c_ = T.d[i + 1], cr = (b_[0] - a_[0]) * (c_[1] - b_[1]) - (b_[1] - a_[1]) * (c_[0] - b_[0]); if (Math.abs(cr) < 1e-6) continue;
    const R = Math.hypot(b_[0] - a_[0], b_[1] - a_[1]) * Math.hypot(c_[0] - b_[0], c_[1] - b_[1]) * Math.hypot(c_[0] - a_[0], c_[1] - a_[1]) / (2 * Math.abs(cr)), In = cr > 0 ? T.A : T.B, f = clamp(R / (Math.hypot(In[i][0] - b_[0], In[i][1] - b_[1]) * 1.25), 0.12, 1); In[i] = [b_[0] + (In[i][0] - b_[0]) * f, b_[1] + (In[i][1] - b_[1]) * f]; }
  const d0 = Math.hypot(E.x - S0.x, E.y - S0.y) || 1, cap = [S0.x - (E.x - S0.x) / d0 * aw * 0.42, S0.y - (E.y - S0.y) / d0 * aw * 0.42], capInk = o.capY != null && cap[1] < o.capY + aw * 0.22, bx = o.bx ?? S0.x - o.sd * aw, outA = Math.abs(T.A[0][0] - bx) > Math.abs(T.B[0][0] - bx);
  const outl = (n1) => { const A_ = T.A.slice(0, n1), B_ = T.B.slice(0, n1); return o.root ? [[...A_, ...B_.reverse(), cap], true] : capInk ? [outA ? [cap, ...A_, ...B_.slice(1).reverse()] : [...A_.slice(1), ...B_.reverse(), cap], false] : [[...A_.slice(1), ...B_.slice(1).reverse()], false]; };
  const stroke = (pts, closed) => `<path d="${bzD(pts, closed, 0.9)}" fill="none" stroke="${PAL.ink}" stroke-width="${LW(3)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  if (o.roll) { s += clo([...T.A.slice(m - 1), ...T.B.slice(m - 1).reverse()], o.skin, { w: 3, ten: 0.9 }); const R_ = [...T.A.slice(0, m + 1), ...T.B.slice(0, m + 1).reverse(), cap]; s += clo(R_, col, { w: 0, pat: o.pat, ten: 0.9 }) + stroke(...outl(m + 1));
    s += `<path d="${bzD([T.A[m - 1], T.A[m], T.B[m], T.B[m - 1]], true, 0.6)}" fill="${mix(col, "#ffffff", 0.2)}" stroke="${PAL.ink}" stroke-width="${LW(2.2)}" stroke-linejoin="round"/>`; }
  else { s += clo([...T.A, ...T.B.slice().reverse(), cap], col, { w: 0, pat: o.pat, ten: 0.9 }) + stroke(...outl(N));
    if (o.cuff) s += `<path d="${bzD([T.A[N - (o.cuffLen || 2)], T.A[N - 1], T.B[N - 1], T.B[N - (o.cuffLen || 2)]], true, 0.5)}" fill="${o.cuff}" stroke="${PAL.ink}" stroke-width="${LW(2)}" stroke-linejoin="round"/>`; else s += lnS([T.A[N - 2], T.B[N - 2]], 1.6, dk, 0.55); }
  const cx = (S0.x + W.x) / 2, cy = (S0.y + W.y) / 2, inA = Math.hypot(T.A[m][0] - cx, T.A[m][1] - cy) < Math.hypot(T.B[m][0] - cx, T.B[m][1] - cy), I = inA ? T.A : T.B, bend = Math.hypot(E.x - cx, E.y - cy) / aw;
  if (bend > 0.35 && !o.roll) s += lnS([I[m], [lerp(I[m][0], T.d[m][0], 0.6), lerp(I[m][1], T.d[m][1], 0.6)]], 1.6, dk, 0.5) + lnS([I[m - 1], [lerp(I[m - 1][0], T.d[m - 1][0], 0.5), lerp(I[m - 1][1], T.d[m - 1][1], 0.5)]], 1.4, dk, 0.4);
  if (o.big) for (const i of [N - 6, N - 5, N - 4]) s += lnS([T.A[i], [lerp(T.A[i][0], T.B[i][0], 0.6), lerp(T.A[i][1], T.B[i][1], 0.6)]], 1.6, "#a8946c", 0.65);
  if (o.patch) { const ci = Math.max(1, Math.round(N * 0.22)), c = T.d[ci], c2 = T.d[ci + 1], an = Math.atan2(c2[1] - c[1], c2[0] - c[0]) * 180 / PI - 90, w_ = aw * 0.26, h_ = aw * 0.3;
    s += `<g transform="translate(${n(c[0])},${n(c[1])}) rotate(${n(an)})"><path d="M${n(-w_)},${n(-h_)} Q0,${n(-h_ * 1.15)} ${n(w_)},${n(-h_)} L${n(w_)},${n(h_ * 0.3)} Q0,${n(h_ * 1.2)} ${n(-w_)},${n(h_ * 0.3)}Z" fill="${o.patch.fill}" stroke="${o.patch.edge}" stroke-width="${LW(1.8)}" stroke-linejoin="round"/></g>`; }
  if (o.garter) s += lnS([T.A[2], T.B[2]], 3.2, o.garter, 0.95);
  return `<g>${s}</g>`; }

// THE RIG, front / true 3/4 / back. o: who, H (height px), bw (shoulder width px, deltoid to deltoid), kind "pants" | "long"
// (ankle skirt, gown, nightshirt) | "skirt" (a girl's knee dress), col, pat, skirtCol, waisted (a blouse tucked into a skirt
// at the natural waist), gown (one piece from the shoulders), legs, knee (a boy's knee breeches), socks, shoe ("bare"),
// pose "chair" | "sit", seat, walk (phase), back, q (-1..1, the 3/4 turn), squeeze (a turn on the spot), contra (the side of
// the relaxed leg), arms [l, r] ("down" | "hip" | "lap" | "fist" | { to, elbow (a hint), pose, bar, behind }), tilt, headX,
// headY, still, extras: coat (+ under, coatOpen), vest (+ vestPat), collar "shirt" | "peter" | "sailor" | "high", tie, braces,
// belt, sash, apron, henley, buttons, badge, chain, roll, garter, cuff; prop / held / mid / front (svg), armsOver, e (face)
export function fig(o) {
  const d = HD[o.who], seed = o.seed || d.seed + 500, { H = 760, bw = 160, kind = "skirt", col = "#7a8a6a", back = false } = o, hh = d.hh, hw = d.hw, sk = d.sk || SK, fem = !!d.fem, kidB = H < 660, pants = kind === "pants";
  const L = idle(seed, o.dartK || 1), st = !!o.still, br = (o.breathP ? Math.sin(2 * PI * TT / o.breathP + seed) : L.breath) * (o.breathK || 1) * (st ? 0.5 : 1), sway = st ? 0 : L.sway, sway2 = st ? 0 : L.sway2, wk = !!o.walk, f = wk ? o.walk * 2 * PI : 0, sw = wk ? Math.sin(f) : 0;
  const sit = o.pose === "sit", chair = o.pose === "chair", floor = o.pose === "floor", seat = o.seat ?? 215, w0 = -(H - hh * 1.13) + hh * 1.02 + 20 + H * 0.29, dy = floor ? -0.11 * H - w0 : sit ? H * 0.4 : chair ? -w0 - seat - 64 : 0, bob = wk && !o.noBob ? Math.abs(Math.cos(f)) * 10 : 0;
  const hc = -(H - hh * 1.13) + dy + bob, chin = hc + hh * 1.02, shB = chin + 20, shY = shB - br * 2, tH = H * (sit ? 0.27 : 0.29), waist = shB + tH, wy = shB + tH * 0.72;
  const sho = bw / 2, aw = o.aw ?? clamp(bw * 0.2 + 5, 26, 54), sl = o.slope ?? (fem ? 24 : kidB ? 18 : 16), nw = hw * (o.neckK ?? (kidB ? 0.36 : fem ? 0.36 : 0.46)), chest = sho - aw * 0.62, wst = sho * (o.waistK ?? (o.gown ? 0.74 : fem && !kidB ? 0.58 : 0.72)), hip = sho * (o.hipK ?? (fem && !kidB ? 0.8 : 0.7)) * (floor ? 1.1 : 1);
  const skc = o.skirtCol || col, legs = o.legs || "#e8d8c8", shoeC = o.shoe || "#3a2a22", dkOf = (c) => mix(c, "#1a1440", 0.42), sx = sway * 4 + sw * 12;
  // the 3/4 map (the far half narrower, the centre line toward the side he faces) + the weight shift (hips over the standing leg)
  const q = back ? 0 : clamp(o.q || 0, -1, 1), aq = Math.abs(q), fs = Math.sign(q) || 1, kw = (1 - 0.2 * aq) * (o.squeeze ?? 1), qc = q * sho * 0.2 * (o.squeeze ?? 1), QX = (x) => (x * fs >= 0 ? qc + x * (kw - Math.abs(qc) / sho) : qc + x * (kw + Math.abs(qc) / sho));
  const stand = !wk && !sit && !chair && !floor, rl = stand ? (o.contra ?? (h2(seed, 7) < 0.5 ? -1 : 1)) : 0, ws = stand ? (st ? 0.5 : 0.75 + 0.25 * L.shift) : 0, hpS = -rl * ws * hip * 0.14 + (wk ? sw * 3 : 0), shS = rl * ws * 2.5 - (wk ? sw * 2 : 0);
  const X = (x, y) => QX(x) + (y <= shB ? shS : y >= waist ? hpS * clamp(1 + (y - waist) / Math.min(-1, waist)) : lerp(shS, hpS, (y - shB) / tH)), pt = (x, y) => [X(x, y), y], M = (pts) => pts.map(([x, y]) => pt(x, y));
  let lo = "", s = "", lap = "";
  const shoe = (fx, lift, sd, k = 1) => { const wS = clamp(hip * 0.37, 14, 30) * k * kw, dir = (sd * 4 + q * 13) * k, y = -lift;
    if (shoeC === "bare") return blob([[fx - wS * 0.72, y - 30], [fx + wS * 0.72, y - 30], [fx + wS * 1.0 + dir, y - 9], [fx + wS * 0.72 + dir * 1.3, y + 3], [fx - wS * 0.72 + dir * 1.3, y + 3], [fx - wS * 1.0 + dir, y - 9]], sk, 2.6) + (back ? "" : [-0.4, 0, 0.4].map((u) => lnS([[fx + u * wS + dir * 1.3, y - 3], [fx + u * wS + dir * 1.3, y + 2]], 1.2, mix(sk, "#7a3a50", 0.5), 0.7)).join(""));
    return blob([[fx - wS * 0.8, y - 34], [fx + wS * 0.8, y - 34], [fx + wS * 1.05 + dir, y - 10], [fx + wS * 0.74 + dir * 1.3, y + 4], [fx - wS * 0.74 + dir * 1.3, y + 4], [fx - wS * 1.05 + dir, y - 10]], shoeC, 2.8) + (back ? "" : lnS([[fx - wS * 0.55 + dir * 1.2, y - 8], [fx + dir * 1.3, y - 3], [fx + wS * 0.55 + dir * 1.2, y - 8]], 2, mix(shoeC, "#ffffff", 0.4), 0.7)); };
  const hemW = (y) => hip * 1.05 + (y - waist) * 0.075 + (o.flare || 0), hemPts = (hemY, hw_, k = 1) => { const P = []; for (let i = 0; i <= 4; i++) { const u = 1 - i / 2, y = hemY + [0, 6, -1, 6, 0][i]; P.push([X(u * hw_, 0) + sx * k, y]); if (i === 0 || i === 4) P.push([X(u * hw_, 0) + sx * k, y]); } return P; };
  const foldsS = (x0, y0, x1, y1, c, us = [-0.62, 0.08, 0.66]) => us.map((u, i) => lnS([[X(u * x0, y0), y0], [X(u * lerp(x0, x1, 0.6), y0) + sx * 0.5, lerp(y0, y1, 0.55)], [X(u * x1, 0) + sx, y1 - 5]], 1.7, dkOf(c), 0.5 - 0.08 * i)).join("");
  // ---- BELOW THE WAIST
  const knY = -seat + 30, qk = q * hip * 0.55, sp = pants ? 0.62 : 0.52, Kn = [-1, 1].map((sd) => ({ kx: QX(sd * hip * sp * 1.25) + qk, fx: QX(sd * hip * sp * 1.3) + qk * 1.25 })), trou = o.knee || legs;
  if (chair) {
    if (o.chairDraw) { const cc = o.chairCol || "#6a3e22", cw = sho * 0.95; for (const sd of [-1, 1]) lo += limb([[sd * cw, -seat], [sd * cw * 1.04, 0]], [15, 12], cc, 2.6) + limb([[sd * cw * 0.9, shB + tH * 0.1], [sd * cw, -seat]], [13, 13], mix(cc, "#1a1030", 0.25), 2.6); lo += blob([[-cw, shB + tH * 0.12], [0, shB + tH * 0.02], [cw, shB + tH * 0.12], [cw, shB + tH * 0.3], [0, shB + tH * 0.22], [-cw, shB + tH * 0.3]], cc, 2.6) + blob([[-cw * 1.06, -seat - 8], [cw * 1.06, -seat - 8], [cw * 1.08, -seat + 14], [-cw * 1.08, -seat + 14]], cc, 2.6); }
    if (back) { for (const sd of [-1, 1]) lo += (pants || kind === "skirt" ? limb([[X(sd * hip * 0.55, 0), -seat + 10], [X(sd * hip * 0.58, 0), -32]], [hip * 0.6, hip * 0.5], pants ? trou : legs, 2.8) : "") + shoe(X(sd * hip * 0.58, 0), 0, sd, 0.9);
      lo += pants ? blob(M([[-hip, waist - 6], [hip, waist - 6], [hip * 1.2, -seat - 8], [hip * 1.15, -seat + 16], [-hip * 1.15, -seat + 16], [-hip * 1.2, -seat - 8]]), trou, 3) : clo([pt(-hip, waist - 6), pt(hip, waist - 6), [X(hip * 1.25, 0), -seat], ...(kind === "long" ? hemPts(-24, hip * 1.3, 0.3) : hemPts(-seat + 60, hip * 1.3, 0.3)), [X(-hip * 1.25, 0), -seat]], skc, { pat: o.skirtPat ?? o.pat }); }
    else { const long = kind === "long", hem2 = long ? -H * (o.hem ?? 0.05) * 0.6 - 6 : knY + 74;
      for (const [i, sd] of [[0, -1], [1, 1]]) { const K = Kn[i]; lo += shoe(K.fx, 0, sd) + (pants ? limb([[K.kx, knY + 6], [K.fx, -32]], [hip * 0.7 * kw, hip * 0.56 * kw], trou, 3) + (o.knee ? limb([[lerp(K.kx, K.fx, 0.3), knY + 50], [K.fx, -32]], [hip * 0.5, hip * 0.42], o.socks || legs, 2.8) : "") : long && (o.hem ?? 0.05) < 0.1 ? "" : limb([[K.kx, knY + 20], [K.fx, -32]], [hip * 0.46, hip * 0.36], shoeC === "bare" ? sk : legs, 2.8)); }
      if (!pants) { const xl = Kn[0].kx - hip * 0.52, xr = Kn[1].kx + hip * 0.52, P = [[xl, knY - 10], [xr, knY - 10], [xr + hip * 0.06 + sx * 0.3, hem2], [xr + hip * 0.06 + sx * 0.3, hem2], [lerp(xl, xr, 0.72) + sx * 0.3, hem2 + 6], [lerp(xl, xr, 0.5) + sx * 0.3, hem2 - 1], [lerp(xl, xr, 0.28) + sx * 0.3, hem2 + 6], [xl - hip * 0.06 + sx * 0.3, hem2], [xl - hip * 0.06 + sx * 0.3, hem2]];
        lo += clo(P, skc, { pat: o.skirtPat ?? o.pat }) + [0.2, 0.5, 0.8].map((u) => lnS([[lerp(xl, xr, u), knY + 14], [lerp(xl, xr, u) + sx * 0.3, hem2 - 6]], 1.7, dkOf(skc), 0.45)).join("") + blob([[xl, knY + 2], [xr, knY + 2], [xr, knY + 26], [xl, knY + 26]], dkOf(skc), 0, OP(0.22)); }
      // the lap, drawn over the torso's lower edge: thighs coming at us, two knees, hands lie on it
      const [A_, B_] = Kn, mx = (A_.kx + B_.kx) / 2, top = fem && !kidB && o.waisted ? [pt(-wst * 1.02, wy + 10), pt(wst * 1.02, wy + 10), pt(hip * 1.04, waist)] : [pt(-hip, waist - 8), pt(hip, waist - 8)], topL = fem && !kidB && o.waisted ? [pt(-hip * 1.04, waist)] : [];
      if (pants) { lap += blob([...top, [B_.kx + hip * 0.44 * kw, knY - 16], [B_.kx + hip * 0.42 * kw, knY + 16], [B_.kx, knY + 26], [B_.kx - hip * 0.38 * kw, knY + 12], [mx, knY - 6], [A_.kx + hip * 0.38 * kw, knY + 12], [A_.kx, knY + 26], [A_.kx - hip * 0.42 * kw, knY + 16], [A_.kx - hip * 0.44 * kw, knY - 16], ...topL], trou, 3);
        for (const K of Kn) lap += elp(K.kx, knY - 12, hip * 0.2, hip * 0.12, mix(trou, "#ffffff", 0.25), OP(0.5)) + lnS([[lerp(X(Math.sign(K.kx - mx) * hip * 0.5, waist), K.kx, 0.15), waist + 10], [K.kx, knY - 20]], 1.6, dkOf(trou), 0.45); lap += lnS([[mx, waist + 12], [mx, knY - 10]], 1.8, dkOf(trou), 0.6); }
      else { lap += clo([...top, [B_.kx + hip * 0.56, knY - 18], [B_.kx + hip * 0.56, knY + 4], [B_.kx, knY + 12], [mx, knY + 4], [A_.kx, knY + 12], [A_.kx - hip * 0.56, knY + 4], [A_.kx - hip * 0.56, knY - 18], ...topL], skc, { pat: o.skirtPat ?? o.pat });
        for (const K of Kn) lap += elp(K.kx, knY - 12, hip * 0.26, hip * 0.13, mix(skc, "#ffffff", 0.3), OP(0.16)); lap += lnS([[A_.kx + hip * 0.2, knY - 14], [mx, knY - 2], [B_.kx - hip * 0.2, knY - 14]], 1.7, dkOf(skc), 0.5); } }
  } else if (floor) {   // seated on the floor, back toward the pipe / bench (section 5): GUARD knees up, GUARD2 legs out. The legs are drawn after the torso (lap): thighs come toward us.
    const dr = fs, fx = lerp(1, 0.45, clamp(aq / 0.7)), hp0 = [X(0, waist), waist - 6], trouC = trou, sockC = "#8a8d96", up_ = o.legsOut ? false : o.who !== "guard2", drk = (c) => mix(c, "#14102a", 0.2);
    lo += `<ellipse cx="${n(X(0, waist) + dr * hip * 0.4)}" cy="2" rx="${n(hip * 1.7)}" ry="12" fill="#0e0a1e" opacity="0.32"/>`;
    for (const [i, far] of [[0, true], [1, false]]) { const dx = far ? -dr * 14 : 0, dyy = far ? -12 : 0, c = far ? drk(trouC) : trouC;
      if (up_) { const kn = [hp0[0] + dr * 0.30 * H * fx + dx, -0.36 * H + dyy * 0.5], an = [hp0[0] + dr * 0.42 * H * fx + dx, -30 + dyy * 0.3], hm = [lerp(kn[0], an[0], 0.72), lerp(kn[1], an[1], 0.72) - 0];
        lap += shoe(an[0], 0, dr, 1) + limb([kn, an], [hip * 0.4, hip * 0.32], far ? drk(sockC) : sockC, 2.8) + limb([kn, [lerp(kn[0], an[0], 0.5), lerp(kn[1], an[1], 0.5)], hm], [hip * 0.5, hip * 0.46, hip * 0.4], c, 3) + limb([[hp0[0] + dx * 0.4, hp0[1]], [lerp(hp0[0] + dx * 0.4, kn[0], 0.5), lerp(hp0[1], kn[1], 0.5) - 0.03 * H], kn], [hip * 0.7, hip * 0.58, hip * 0.5], c, 3) + lnS([[kn[0] - 10, kn[1] - 6], [kn[0], kn[1] + 4], [kn[0] + 10, kn[1] - 4]], 1.6, dkOf(c), 0.5); }
      else { const kn = [hp0[0] + dr * 0.34 * H * fx + dx, -58 + dyy * 0.4], an = [hp0[0] + dr * 0.62 * H * fx + dx, -30 + dyy * 0.3];
        lap += limb([[hp0[0] + dx * 0.4, hp0[1] + 6], [lerp(hp0[0] + dx * 0.4, kn[0], 0.55), lerp(hp0[1], kn[1], 0.55) - 8], kn, an], [hip * 0.68, hip * 0.6, hip * 0.48, hip * 0.42], c, 3) + g(shoe(0, 0, dr, 1), { x: an[0] + dr * 6, y: an[1] + 10, r: dr * (90 - 30) }) + lnS([[kn[0] - 10, kn[1] - 14], [kn[0], kn[1] - 8], [kn[0] + 10, kn[1] - 14]], 1.6, dkOf(c), 0.5);
        lo += `<ellipse cx="${n(an[0] + dr * 14)}" cy="3" rx="${n(hip * 0.5)}" ry="7" fill="#0e0a1e" opacity="0.3"/>`; } }
  } else if (sit) {   // cross-legged on the floor (or a small child carried): one lap, the shins crossed, a shoe at each knee
    const c = pants ? trou : skc; for (const sd of [-1, 1]) lo += g(shoe(0, 0, sd, 0.9), { x: X(sd * sho * 0.95, 0), y: -14, r: sd * 76 });
    lo += clo([pt(-hip, waist - 8), pt(hip, waist - 8), [X(sho * 1.3, 0), -56], [X(sho * 1.36, 0), -24], [X(sho * 0.9, 0), -3], [X(0, 0), 0], [X(-sho * 0.9, 0), -3], [X(-sho * 1.36, 0), -24], [X(-sho * 1.3, 0), -56]], c, { pat: pants ? null : o.skirtPat ?? o.pat });
    for (const sd of [1, -1]) lo += limb([[X(sd * sho * 1.1, 0), -36], [X(sd * sho * 0.3, 0), -30 + sd * 4], [X(-sd * sho * 0.5, 0), -18]], [hip * 0.52, hip * 0.46, hip * 0.38], pants ? (o.socks || trou) : (shoeC === "bare" ? sk : legs), 2.8);
  } else if (pants) {
    const cr = waist + H * 0.085, Lg = [-1, 1].map((sd) => { let lift = wk ? Math.max(0, -sd * sw) * 30 : 0, so = 0; const rel = rl === sd ? ws : 0, sup = rl === -sd ? ws : 0;
      if (wk && o.stride) { const pp_ = (o.walk + 0.25 + (sd > 0 ? 0.5 : 0)) % 1, A_ = o.stride * (Math.sign(q) || 1); if (pp_ < 0.5) { so = A_ * (1 - 4 * pp_); lift = 0; } else { const u_ = (pp_ - 0.5) * 2; so = A_ * (-1 + 2 * ease(u_)); lift = 36 * Math.sin(u_ * PI); } }   // Josiah's walk (FIX 13): a planted stance foot slides back at body speed, the other foot lifts and swings forward
      if (o.feetH) lift = o.feetH[sd > 0 ? 1 : 0];   // FIX 2: each foot's own height (px) above the card's floor: boots on separate treads
      const fx0 = sd * hip * 0.56 + rel * sd * hip * 0.3 - sup * sd * hip * 0.1 + so, ky = waist * 0.5 + rel * 8 - lift * 0.6; return { sd, lift, rel, fx: X(fx0, 0), kx: X(sd * hip * 0.54 + rel * sd * hip * 0.03 - sup * sd * hip * 0.04 + so * 0.5, ky), ky }; });
    const kq = hip * 0.39 * kw, hq = hip * (o.knee ? 0.36 : 0.33) * kw, hemY = (G_) => (o.knee ? G_.ky + 24 : -30 - G_.lift), [Lf, Rt] = Lg;
    for (const G_ of Lg) lo += shoe(G_.fx, G_.lift, G_.sd) + (o.knee ? limb([[G_.kx, G_.ky + 10], [G_.fx, -32 - G_.lift]], [hip * 0.56 * kw, hip * 0.44 * kw], o.socks || legs, 2.8) : "");
    const fxh = (G_) => (o.knee ? lerp(G_.kx, G_.fx, 0.1) : G_.fx);
    lo += blob([pt(-hip * 0.92, waist - 6), pt(hip * 0.92, waist - 6), pt(hip * 1.02, waist + 22), [Rt.kx + kq, Rt.ky], [fxh(Rt) + hq, hemY(Rt)], [fxh(Rt) + hq, hemY(Rt)], [fxh(Rt) - hq, hemY(Rt)], [fxh(Rt) - hq, hemY(Rt)], [Rt.kx - kq * 0.86, Rt.ky + 8], [X(0, cr), cr], [Lf.kx + kq * 0.86, Lf.ky + 8], [fxh(Lf) + hq, hemY(Lf)], [fxh(Lf) + hq, hemY(Lf)], [fxh(Lf) - hq, hemY(Lf)], [fxh(Lf) - hq, hemY(Lf)], [Lf.kx - kq, Lf.ky], pt(-hip * 1.02, waist + 22)], trou, 3, "", 0.85);
    for (const G_ of Lg) { if (!back && !o.knee) lo += lnS([[lerp(X(G_.sd * hip * 0.5, waist), G_.kx, 0.3), waist + 50], [G_.kx, G_.ky], [G_.fx, -40 - G_.lift]], 1.4, dkOf(trou), 0.35); if (G_.rel > 0.2 || G_.lift > 6) lo += lnS([[G_.kx - kq * 0.6, G_.ky - 4], [G_.kx, G_.ky + 3], [G_.kx + kq * 0.6, G_.ky - 6]], 1.6, dkOf(trou), 0.5);
      if (o.knee) lo += lnS([[fxh(G_) - hq, hemY(G_) - 7], [fxh(G_) + hq, hemY(G_) - 7]], 1.8, dkOf(trou), 0.7); }
    lo += lnS([[X(0, cr), cr - 4], [X(0, waist), waist + 14]], 1.6, dkOf(trou), 0.5);
  } else {   // a skirt, a dress or a gown that hangs: straight from the hip, a gentle flare, a soft hem that sways; feet under it
    const hemY = -H * (o.hem ?? (kind === "long" ? 0.05 : 0.27)), show = hemY < -H * 0.09;
    for (const sd of [-1, 1]) { const lift = wk ? Math.max(0, -sd * sw) * 26 : 0, rel = rl === sd ? ws : 0, fx = X(sd * hip * (show ? 0.42 : 0.4) + rel * sd * hip * 0.16, 0);
      lo += shoe(fx, lift, sd) + (show ? limb([[X(sd * hip * 0.4, hemY), hemY - 14], [fx, -32 - lift]], [hip * 0.46 * kw, hip * 0.34 * kw], shoeC === "bare" ? sk : legs, 2.8) : ""); }
    if (!o.gown) { const hw_ = hemW(hemY) * (kind === "skirt" ? 1.22 : 1), top = o.waisted ? [pt(-wst, wy - 6), pt(wst, wy - 6), pt(hip * 1.04, waist + 6)] : [pt(-hip * 0.98, waist - 8), pt(hip * 0.98, waist - 8)], topL = o.waisted ? [pt(-hip * 1.04, waist + 6)] : [];
      lo += clo([...top, ...hemPts(hemY, hw_), ...topL], skc, { pat: o.skirtPat ?? (o.skirtCol ? null : o.pat) }) + blob([pt(hip * 0.45, waist + 8), pt(hip * 1.0, waist + 8), [X(hw_ * 0.98, 0) + sx, hemY - 2], [X(hw_ * 0.5, 0) + sx, hemY + 2]], dkOf(skc), 0, OP(0.2));
      lo += kind === "skirt" ? foldsS(hip * 0.9, waist + 8, hw_, hemY, skc, [-0.75, -0.4, -0.05, 0.3, 0.62, 0.86]) : foldsS(hip * 0.8, waist + 26, hw_, hemY, skc); } }
  // ---- ARMS
  const L1 = tH * 0.6 * (o.armK || 1), L2 = tH * 0.57 * (o.armK || 1), hs = (o.hand ?? aw / 190) * (o.handK ?? 1) * (o.gloved ? 1.15 : 1), sleeve = o.sleeve || col, cuffed = o.arms === "cuffed", spec = cuffed ? [null, null] : (o.arms || ["down", "down"]);
  const lean = o.lean || 0, lk = clamp(aq / 0.5), rotDeg = lean * (aq > 0.001 ? fs : 1) * lk + (o.rock || 0) / tH * 57.3, sqY = lean && lk < 1 ? lerp(Math.cos(lean * PI / 180), 1, lk) : 1, pv = { x: X(0, waist), y: waist };
  const unlean = ([x, y]) => { const a_ = -rotDeg * PI / 180, dx = x - pv.x, dy = y - pv.y; return [pv.x + dx * Math.cos(a_) - dy * Math.sin(a_), pv.y + (dx * Math.sin(a_) + dy * Math.cos(a_)) / sqY]; };
  const arms = [-1, 1].map((sd, i) => { let a = spec[i]; const S0 = { x: X(sd * (sho - aw * 0.44), shB), y: shY + sl + aw * 0.42 + (cuffed ? 6 : 0) }; let W, E, pose = "open", front = true;
    if (cuffed) a = { to: [(o.pipeX || 0) + sd * (o.cuffTo ? 24 + 8 * (o.pull || 0) : 13), (floor ? waist - 16 : waist + 0.05 * H)], elbow: [sd * 0.6 * bw, S0.y + L1 * 0.9], pose: "grip", behind: true }; else if (a && a.to && (rotDeg || sqY !== 1)) a = { ...a, to: unlean(a.to), elbow: a.elbow ? unlean(a.elbow) : a.elbow };
    if (a && a.to) { W = { x: a.to[0], y: a.to[1] }; pose = a.pose || "open"; E = ik2(S0, W, L1, L2, a.elbow ? { x: a.elbow[0], y: a.elbow[1] } : null, sd); front = a.front || (!a.behind && !back); }
    else if (a === "lap" && chair) { const mx = (Kn[0].kx + Kn[1].kx) / 2; E = { x: S0.x + sd * aw * 0.16, y: S0.y + L1 * 0.9 }; W = { x: mx + sd * hip * (o.still ? 0.13 : 0.42), y: waist + (o.still ? 40 : 36) + (sd < 0 ? 0 : 5) }; pose = "palm"; front = !back; }   // hands in the lap, the elbows by the ribs (the forearm comes at us)
    else if (a === "lap") { W = { x: X(sd * hip * 0.9, 0), y: waist + 26 }; E = ik2(S0, W, L1, L2, { x: S0.x + sd * L1, y: S0.y + L1 * 0.7 }, sd); pose = "palm"; front = !back; }
    else if (a === "hip") { W = { x: X(sd * hip * 1.06, waist) + sd * 8, y: wy + tH * 0.16 }; E = ik2(S0, W, L1 * 0.84, L2 * 0.7, { x: S0.x + sd * L1, y: S0.y + L1 * 0.5 }, sd); pose = "grip"; front = !back; }   // the elbow goes back a little: both bones shorter on screen
    else { const swg = wk ? -sd * sw : 0, ab = (o.armBend || 0) * (1 + 0.25 * Math.sin(TT * 0.9 + sd + seed)), asw = (o.armSw || 0) * swg; E = { x: S0.x + sd * aw * 0.2 + rl * ws * 2 + sd * ab, y: S0.y + L1 * (1 - 0.03 * Math.abs(swg)) - ab * 0.4 - asw * 0.35 }; W = { x: E.x - sd * aw * 0.12 + swg * 5 + rl * ws * 2 - sd * ab * 1.6, y: E.y + L2 * (1 - 0.12 * Math.max(0, swg)) - ab * 0.6 - asw * 0.65 }; /* armSw (px): the arms swing opposite the legs (FIX 15) */ pose = a === "fist" ? "grip" : "open"; front = !(aq > 0.25 && sd === fs); }
    const gl = o.gloved || (a && a.gloved), isL = back ? sd < 0 : sd > 0, wnum = a && a.watch != null ? a.watch : (o.watch && isL ? o.watch : null);
    const fw = ([x, y]) => { if (!rotDeg && sqY === 1) return [x, y]; const a_ = rotDeg * PI / 180, dx = x - pv.x, dy = (y - pv.y) * sqY; return [pv.x + dx * Math.cos(a_) - dy * Math.sin(a_), pv.y + dx * Math.sin(a_) + dy * Math.cos(a_)]; };   // the lean group's map: the check sees the arm as drawn
    const ent = logArm({ owner: (o.owner || o.who) + (sd < 0 ? ".L" : ".R"), shoulder: fw([S0.x, S0.y]), elbow: fw([E.x, E.y]), wrist: fw([W.x, W.y]), k: o.k || 1, headH: 2.05 * hh, headW: 2 * hw, handLen: 190 * hs, sleeveW: aw, cuff: fw([W.x, W.y]), glove: fw([W.x, W.y]), midX: fw([X(0, shB), shB])[0], holding: !!(a && a.bar), fore: 1 }); if (ent) ent.under = !front;
    return { front, svg: o.noArms ? "" : armS(S0, E, W, { aw, hs: hs * (!o.gloved && a && a.gloved ? 1.15 : 1), sleeve: (a && a.sleeve) || sleeve, skin: gl ? GLOVE : (o.handCol || sk), gl: !!gl, pose, sd: back ? -sd : sd, bar: a && a.bar, mirror: a && a.mirror, pat: sleeve === col ? o.pat : null, cuff: o.cuff, cuffLen: o.sleeveShort ? 4 : o.big ? 4 : 2, roll: o.roll, garter: o.garter, capY: shY + sl, bx: X(0, shB), press: a && a.press, close: a && a.close, slide: a && a.slide, watch: wnum, patch: o.patch ? { fill: "#3a4470", edge: "#c9a44a" } : o.big || o.fits ? { fill: "#2e2a30", edge: "#1c1a28" } : null, big: o.big, still: st }) }; });
  if (o.part === "arms") return arms.map((A) => A.svg).join("");
  const sLow = (cuffed ? arms.filter((A) => !A.front).map((A) => A.svg).join("") : "") + lo; for (const A of arms) if (!A.front && !cuffed) s += A.svg;
  // ---- NECK + TORSO (one silhouette: neck, sloped shoulders, chest, waist; a gown or a coat carries on down)
  const turn0 = (o.e && o.e.turn != null) ? o.e.turn : q * 0.85, HR = (o.tilt || 0) + (st ? 0 : L.nod * 1.3 + sway * 0.5), HX = (o.headX || 0) + X(0, shB) * 0.85 + (st ? 0 : sway) + (o.older ? hw * 0.12 : 0), HY = hc - br * 2 + (o.headY || 0);
  // draft-3: the head's layers first; the hair that hangs BEHIND the neck and shoulders goes under the neck and the body
  const e = { ...lifeE(seed, o.e || {}, o), breath: br }, turn = clamp(turn0 + (st || back || Math.abs(turn0) > 0.7 ? 0 : L.turn), -1.2, 1.2), HT = { x: HX, y: HY, r: HR, sx: o.hs || 1 };
  const HL = headL(o.who, { ...e, back, turn, hang: HR, night: o.wear === "night" }), hcCur = HC.on ? HC.cur : null;
  const neckO = { base: { x: X(0, shB), y: shY + 14 }, head: { x: HX, y: HY }, rot: HR, scale: o.hs || 1, jaw: hh * (back ? 0.7 : Math.abs(turn) > 0.86 || (o.e && o.e.prof) ? 0.62 : 0.92), wTop: nw * 0.9, wBot: nw * 1.05, skin: sk, skinS: mix(sk, "#5a2a50", 0.4), lw: 3 * AK, owner: o.owner || o.who, headH: 2.05 * hh, headW: 2 * hw, k: o.k || 1, view: back ? "back" : "front" };
  if (HL.back && !HC.old) s += g(HL.back, HT);
  s += attachedNeck(neckO);
  const side = (sd) => [[sd * nw, shY - 8], [sd * sho * 0.56, shY + sl * 0.3], [sd * (sho - aw * 0.46), shY + sl * 0.95], [sd * (sho - aw * 0.54), shY + sl + aw * 0.5], [sd * chest, shB + tH * 0.36], [sd * lerp(wst, chest, 0.35), shB + tH * 0.56], [sd * wst, wy]];
  const gHem = -H * (o.hem ?? 0.05), coatY = waist + H * (o.coatLen ?? 0.09), bot = o.gown && !chair && !sit ? null : o.coat ? [[hip * 1.14, waist], [hip * 1.17, coatY - 6], [hip * 1.1, coatY], [hip * 0.2, coatY + 2], [0, coatY - 4], [-hip * 0.2, coatY + 2], [-hip * 1.1, coatY], [-hip * 1.17, coatY - 6], [-hip * 1.14, waist]]
    : o.waisted && !chair ? [[wst * 0.98, wy + 12], [-wst * 0.98, wy + 12]] : o.vest || chair || sit ? [[hip, waist], [hip * 0.98, waist + 10], [-hip * 0.98, waist + 10], [-hip, waist]] : [[hip, waist - 12], [hip * 0.99, waist - 2], [-hip * 0.99, waist - 2], [-hip, waist - 12]];
  const torP = bot ? M([...side(1), ...bot, ...side(-1).reverse()]) : [...M([...side(1), [hip * 1.05, waist + 10]]), ...hemPts(gHem, hemW(gHem)), ...M([[-hip * 1.05, waist + 10], ...side(-1).reverse()])];
  const tcol = col; s += clo(torP, tcol, { pat: o.pat, w: 3.2 });
  if (!bot) s += foldsS(hip * 0.7, shB + tH * 0.5, hemW(gHem), gHem, col) + blob([pt(chest * 0.5, shB + tH * 0.4), pt(chest, shB + tH * 0.4), pt(hip * 1.03, waist + 10), [X(hemW(gHem), 0) + sx, gHem - 2], [X(hemW(gHem) * 0.55, 0) + sx, gHem + 2]], dkOf(col), 0, OP(0.16));
  else s += blob(M([[sho * 0.4, shY + sl * 0.3], [sho - aw * 0.4, shY + sl + 4], [chest, shB + tH * 0.36], [lerp(wst, chest, 0.35), shB + tH * 0.56], [wst, wy - 2], [wst * 0.5, wy - 2], [chest * 0.55, shB + tH * 0.4]]), dkOf(tcol), 0, OP(0.16));
  const btn = (x, y, r, c) => { const p_ = pt(x, y); return circ(p_[0], p_[1], r, c, ` stroke="${PAL.ink}" stroke-width="${DW(1.2)}"`); }, band = (y, hw_, hgt, c) => blob(M([[-hw_, y - hgt], [hw_, y - hgt], [hw_ * 1.02, y + hgt], [-hw_ * 1.02, y + hgt]]), c, 2.4, "", 0.5);
  if (back) {
    if (o.collar === "peter") s += blob(M([[-nw * 1.25, shY - 10], [-nw * 0.6, shY - 16], [nw * 0.6, shY - 16], [nw * 1.25, shY - 10], [nw * 1.6, shY + 8], [nw * 0.8, shY + 20], [-nw * 0.8, shY + 20], [-nw * 1.6, shY + 8]]), "#fbf6ea", 2.4, "", 0.7);   // draft-2: the collar's back overlaps the neck base
    s += lnS(M([[0, shY + 14], [1, (bot ? waist : wy) + 4]]), 1.6, dkOf(tcol), 0.4) + lnS(M([[-chest * 0.8, shB + tH * 0.2], [0, shB + tH * 0.25], [chest * 0.8, shB + tH * 0.2]]), 1.5, dkOf(tcol), 0.4);
    if (o.vest) s += clo(M([[-nw * 1.2, shY], [-sho * 0.6, shY + sl * 0.5], [-chest * 0.86, shB + tH * 0.24], [-chest, shB + tH * 0.42], [-wst, wy], [-hip * 0.96, waist + 6], [hip * 0.96, waist + 6], [wst, wy], [chest, shB + tH * 0.42], [chest * 0.86, shB + tH * 0.24], [sho * 0.6, shY + sl * 0.5], [nw * 1.2, shY]]), mix(o.vest, "#8a8a90", 0.25), { w: 2.6 }) + band(wy + 4, wst * 0.5, 5, mix(o.vest, "#000000", 0.2));
    else if (o.braces) for (const sd of [-1, 1]) s += blob(M([[sd * sho * 0.36, shY + sl * 0.4], [sd * sho * 0.48, shY + sl * 0.45], [-sd * hip * 0.2, waist], [-sd * hip * 0.36, waist]]), "#5a3a2a", 2, "", 0.4);
    if (o.coat) s += lnS(M([[0, waist - 10], [1, coatY - 2]]), 2, dkOf(col), 0.7);
    if (o.belt) s += band(o.waisted ? wy + 2 : waist + 6, (o.waisted ? wst : hip) * 1.03, 9, o.belt);
    if (o.sash) s += band(waist + 2, hip * 1.03, 10, o.sash) + bowS(X(0, waist), waist + 2, hip * 0.5, o.sash, sway * 2);
    if (o.apron) s += lnS(M([[-wst, wy + 2], [0, wy + 6], [wst, wy + 2]]), 4, o.apron) + bowS(X(0, wy), wy + 6, wst * 0.42, o.apron, sway * 2);
  } else {
    if (o.coat) { const bp = shB + tH * 0.52; if (o.coatOpen) s += blob(M([[-hip * 0.62, waist + 2], [hip * 0.62, waist + 2], [hip * 0.74, coatY + 3], [-hip * 0.74, coatY + 3]]), legs, 0) + blob(M([[-nw * 1.05, shY - 4], [nw * 1.05, shY - 4], [wst * 0.5, shB + tH * 0.56], [hip * 0.63, waist + 4], [hip * 0.56, waist + 18], [0, waist + 6], [-hip * 0.56, waist + 18], [-hip * 0.63, waist + 4], [-wst * 0.5, shB + tH * 0.56]]), o.vest || o.under || "#f2eee4", 2, "", 0.5);
      else s += blob(M([[-nw * 1.05, shY - 4], [nw * 1.05, shY - 4], [5, bp], [-5, bp]]), o.vest || o.under || "#f2eee4", 2, "", 0.5);
      if (o.vest) { s += blob(M([[-nw * 0.9, shY - 4], [nw * 0.9, shY - 4], [0, shB + tH * 0.34]]), o.under || "#f2eee4", 1.6, "", 0.5); for (let i = 0; i < 4; i++) s += btn(0, shB + tH * (0.44 + i * 0.13), 3.4, "#d8c070"); } }
    if (o.vest && !o.coat) { for (const sd of [-1, 1]) s += clo(M([[sd * nw * 1.2, shY], [sd * sho * 0.6, shY + sl * 0.5], [sd * chest * 0.84, shB + tH * 0.24], [sd * chest * 0.99, shB + tH * 0.42], [sd * wst, wy], [sd * hip * 0.97, waist + 4], [sd * hip * 0.4, waist + 22], [sd * (o.vestOpen ? wst * 0.3 : 3), waist + 6], [sd * (o.vestOpen ? chest * 0.34 : 3), shB + tH * 0.42]]), o.vest, { w: 2.6, pat: o.vestPat });
      if (!o.vestOpen) for (let i = 0; i < 4; i++) s += btn(6, shB + tH * (0.5 + i * 0.13), 3.2, mix(o.vest, "#ffffff", 0.45)); else s += lnS(M([[-chest * 0.5, shB + tH * 0.72], [-chest * 0.86, shB + tH * 0.74]]), 1.6, dkOf(o.vest), 0.6); }
    if (o.braces && !o.vest && !o.coat) for (const sd of [-1, 1]) s += blob(M([[sd * sho * 0.36, shY + sl * 0.4], [sd * sho * 0.49, shY + sl * 0.46], [sd * hip * 0.62, waist], [sd * hip * 0.46, waist]]), "#5a3a2a", 2, "", 0.4) + btn(sd * hip * 0.54, waist - 12, 4, "#c9a64a");
    if (o.henley) { s += blob(M([[-nw * 0.95, shY - 4], [nw * 0.95, shY - 4], [nw * 0.5, shY + 16], [0, shY + 24], [-nw * 0.5, shY + 16]]), sk, 2.2) + lnS(M([[0, shY + 24], [0, shB + tH * 0.52]]), 1.8, dkOf(col), 0.6); for (let i = 0; i < 3; i++) s += btn(5, shY + 40 + i * tH * 0.13, 3.2, "#e8e0d0"); }
    if (o.collar === "shirt" || o.collar === "high") { s += blob(M([[-nw * 0.8, shY - 6], [nw * 0.8, shY - 6], [0, shY + (o.collar === "high" ? 4 : 18)]]), o.collar === "high" ? "#fbf6ea" : sk, 0); for (const sd of [-1, 1]) s += blob(M(o.collar === "high" ? [[sd * 1, shY + 12], [sd * nw * 1.02, shY - 18], [sd * nw * 1.12, shY + 6], [sd * nw * 0.5, shY + 20]] : [[sd * 2, shY + 14], [sd * nw * 1.2, shY - 10], [sd * nw * 1.5, shY + 18], [sd * nw * 0.6, shY + 36]]), o.collarCol || (o.coat || o.vest ? o.under || mix(col, "#ffffff", 0.3) : mix(col, "#ffffff", 0.3)), 2.2); }
    if (o.collar === "peter") for (const sd of [-1, 1]) s += blob(M([[sd * 2, shY - 2], [sd * nw * 1.5, shY - 9], [sd * nw * 2.0, shY + 18], [sd * nw * 1.2, shY + 34], [sd * 5, shY + 22]]), "#fbf6ea", 2.2);
    if (o.collar === "sailor") { s += blob(M([[-nw * 1.1, shY - 6], [nw * 1.1, shY - 6], [sho * 0.7, shY + sl * 0.7], [sho * 0.56, shB + tH * 0.3], [0, shB + tH * 0.46], [-sho * 0.56, shB + tH * 0.3], [-sho * 0.7, shY + sl * 0.7]]), o.sailor || "#3a4a7a", 2.4, "", 0.6) + blob(M([[-nw * 0.8, shY - 6], [nw * 0.8, shY - 6], [0, shB + tH * 0.3]]), sk, 1.6, "", 0.5) + bowS(X(0, shB), shB + tH * 0.44, hw * 0.3, "#c84a4a", 0); }
    if (o.brooch) s += circ(X(0, shB), shY + 16, 5.5, "#c8a050", ` stroke="${PAL.ink}" stroke-width="${DW(1.4)}"`) + circ(X(0, shB), shY + 16, 2.6, "#f6efe0");
    if (o.tie) s += blob(M([[-7, shY + 18], [7, shY + 18], [10, shB + tH * 0.5], [0, shB + tH * 0.6], [-10, shB + tH * 0.5]]), o.tie, 2, "", 0.5) + blob(M([[-8, shY + 12], [8, shY + 12], [6, shY + 26], [-6, shY + 26]]), mix(o.tie, "#000000", 0.15), 1.8, "", 0.5);
    if (o.buttons && !o.coat) { s += lnS(M([[4, shY + 36], [4, wy]]), 1.4, dkOf(col), 0.4); for (let i = 0; i < 4; i++) s += btn(4, shY + 52 + i * tH * 0.16, 3, o.buttons); }
    if (o.coat) { for (const sd of [-1, 1]) s += blob(M([[sd * nw * 1.15, shY - 6], [sd * sho * 0.5, shY + sl * 0.5], [sd * chest * 0.66, shB + tH * 0.25], [sd * (o.coatOpen ? wst * 0.5 : 5), shB + tH * (o.coatOpen ? 0.56 : 0.5)], [sd * nw * 0.95, shY + 16]]), mix(col, "#ffffff", 0.08), 2.4, "", 0.6);
      if (!o.coatOpen) { s += lnS(M([[5, shB + tH * 0.5], [6, coatY - 2]]), 1.8, dkOf(col), 0.7); for (let i = 0; i < 3; i++) s += btn(-4, shB + tH * (0.58 + i * 0.17), 4, mix(col, "#000000", 0.35)); }
      else for (const sd of [-1, 1]) s += lnS(M([[sd * wst * 0.5, shB + tH * 0.56], [sd * hip * 0.62, waist + 4], [sd * hip * 0.72, coatY - 3]]), 2, PAL.ink, 0.9);
      for (const sd of [-1, 1]) s += lnS(M([[sd * hip * 0.5, waist - 2], [sd * hip * 0.95, waist]]), 1.6, dkOf(col), 0.5); if (o.hanky) s += blob(M([[-chest * 0.6, shB + tH * 0.3], [-chest * 0.42, shB + tH * 0.24], [-chest * 0.3, shB + tH * 0.31]]), "#fbf6ea", 1.6, "", 0.4); }
    if (o.apron) { const ap = { pat: { kind: "check", gap: 14, a: "#8aa0c0" } }, hemA = gHem - H * 0.085, wA = hip * 0.7;
      for (const sd of [-1, 1]) s += lnS(M([[sd * chest * 0.4, shB + tH * 0.36], [sd * sho * 0.4, shY + sl * 0.4]]), 4.4, o.apron);
      s += clo(M([[-chest * 0.42, shB + tH * 0.34], [chest * 0.42, shB + tH * 0.34], [wst * 0.7, wy], [-wst * 0.7, wy]]), o.apron, { w: 2.4, ...ap, ten: 0.5 });
      if (!chair && !sit) s += clo([pt(-wst * 0.8, wy), pt(wst * 0.8, wy), pt(hip * 0.78, waist + 6), [X(wA * 1.12, 0) + sx, hemA], [X(wA * 1.12, 0) + sx, hemA], [X(0, 0) + sx, hemA + 6], [X(-wA * 1.12, 0) + sx, hemA], [X(-wA * 1.12, 0) + sx, hemA], pt(-hip * 0.78, waist + 6)], o.apron, { w: 2.6, ...ap }) + blob(M([[hip * 0.12, waist + 44], [hip * 0.54, waist + 44], [hip * 0.52, waist + 84], [hip * 0.14, waist + 84]]), mix(o.apron, "#c8b890", 0.25), 1.8, "", 0.4) + foldsS(hip * 0.5, waist + 20, wA, hemA, o.apron, [-0.5, 0.2]);
      s += band(wy + 1, wst * 1.03, 6, mix(o.apron, "#b8a880", 0.3)); }
    if (o.belt) s += band(o.waisted ? wy + 2 : waist + 6, (o.waisted ? wst : hip) * 1.03, 9, o.belt) + blob(M([[-9, (o.waisted ? wy : waist + 4) - 9], [9, (o.waisted ? wy : waist + 4) - 9], [9, (o.waisted ? wy : waist + 4) + 13], [-9, (o.waisted ? wy : waist + 4) + 13]]), (o.buckle || "#c9a64a"), 1.8, "", 0.4);
    if (o.sash && !chair) s += band(waist + 2, hip * 1.03, 10, o.sash) + bowS(X(-hip * 0.86, waist), waist + 4, hip * 0.36, o.sash, sway * 2);
    if (o.badge) { const p_ = pt(-chest * 0.5, shB + tH * 0.36); s += blob(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 2 * PI - PI / 2, r = i % 2 ? 7.5 : 17; return [p_[0] + Math.cos(a) * r, p_[1] + Math.sin(a) * r]; }), "#dcc472", 2, "", 0.25) + circ(p_[0] - 3, p_[1] - 4, 3.2, "#fff6c8"); }
    if (o.chain) s += lnS(M([[-hip * 0.62, shB + tH * 0.7], [-hip * 0.2, shB + tH * 0.82], [hip * 0.28, shB + tH * 0.7]]), 3, "#e8c860") + btn(hip * 0.28, shB + tH * 0.7, 5, "#e8c860");
  }
  // ---- THE UNIFORMS (DESIGN-PEOPLE.md sections 1 and 3): the fake cops' patrol jacket, the guards' shirt, the older GUARD's jumper
  if (!back && o.jacket === "patrol") { const dkJ = "#151a30", jc = mix(col, "#ffffff", 0.07), kk = o.tieBig ? 1.35 : 1, wb = waist - 0.03 * H;
    s += blob(M([[-nw * 0.8, shY - 10], [nw * 0.8, shY - 10], [0, shY + 8]]), "#9fb4d2", 0);   // the shirt collar: a one-finger sliver of pale blue, the only light thing on him
    s += blob(M([[-5 * kk, shY + 6], [5 * kk, shY + 6], [4 * kk, shY + 24], [-4 * kk, shY + 24]]), "#12141f", 1.8, "", 0.4) + blob(M([[-7, shY + 20], [7, shY + 20], [9, shB + tH * 0.5], [0, shB + tH * 0.58], [-9, shB + tH * 0.5]]), "#12141f", 2, "", 0.5);
    for (const sd of [-1, 1]) s += blob(M([[sd * 2, shY + 14], [sd * nw * 1.2, shY - 14], [sd * nw * 1.7, shY + 18], [sd * nw * 0.7, shY + 38]]), jc, 2.2, "", 0.6);   // the turned-down collar, with points
    s += lnS(M([[1, shY + 38], [2, wb]]), 1.8, SILV_D, 0.9) + blob(M([[-3, shY + 44], [3, shY + 44], [3, shY + 62], [-3, shY + 62]]), SILV, 1.4, "", 0.2);   // the zip + its silver pull
    for (const sd of [-1, 1]) { s += blob(M([[sd * chest * 0.14, shB + tH * 0.38], [sd * chest * 0.74, shB + tH * 0.38], [sd * chest * 0.74, shB + tH * 0.5], [sd * chest * 0.44, shB + tH * 0.55], [sd * chest * 0.14, shB + tH * 0.5]]), jc, 2, "", 0.4) + btn(sd * chest * 0.44, shB + tH * 0.5, 3.2, SILV);   // pocket flaps
      s += blob(M([[sd * nw * 1.4, shY + 1], [sd * sho * 0.64, shY + sl * 0.5 + 1], [sd * sho * 0.62, shY + sl * 0.5 + 13], [sd * nw * 1.4, shY + 13]]), mix(col, "#14102a", 0.25), 1.8, "", 0.3) + btn(sd * sho * 0.55, shY + sl * 0.5 + 7, 2.8, SILV);   // epaulettes
      for (let i = 0; i < 2; i++) s += lnS(M([[sd * chest * 0.96, shB + tH * (0.36 + 0.03 * i)], [sd * chest * (0.62 - 0.08 * i), shB + tH * (0.5 + 0.06 * i)]]), 1.5, dkJ, 0.55); }   // two pull lines from each armpit
    { const bw_ = 0.11 * bw, bhh = 0.12 * bw, [bx, by] = pt(chest * 0.42, shB + tH * 0.24 - br * 1.2); s += blob([[bx - bw_ / 2, by - bhh / 2], [bx + bw_ / 2, by - bhh / 2], [bx + bw_ / 2, by + bhh * 0.1], [bx, by + bhh / 2], [bx - bw_ / 2, by + bhh * 0.1]], SILV, 1.8, "", 0.3) + elp(bx, by - bhh * 0.02, bw_ * 0.26, bhh * 0.24, SILV_D) + circ(bx - bw_ * 0.2 + br * 2.5, by - bhh * 0.2 + br * 1.2, 1.8, "#ffffff"); }   // the badge on the wearer's LEFT chest, no number plate
    s += blob(M([[-hip * 0.99, wb - 0.02 * H], [hip * 0.99, wb - 0.02 * H], [hip * 1.03, wb], [-hip * 1.03, wb]]), mix(col, "#14102a", 0.42), 0, OP(0.5), 0.5) + blob(M([[-hip * 0.99, wb], [hip * 0.99, wb], [hip, waist + 1], [-hip, waist + 1]]), dkJ, 2.6, "", 0.4);   // soft overhang roll + the knit waistband
    for (const u of [-0.6, 0.1, 0.7]) s += lnS(M([[u * hip, wb + 3], [u * hip, waist - 2]]), 1.3, mix(dkJ, "#ffffff", 0.2), 0.6);
    if (o.belt) s += blob(M([[-hip * 0.98, waist + 14], [-hip * 0.62, waist + 14], [-hip * 0.62, waist + 48], [-hip * 0.98, waist + 48]]), GLOVE, 2, "", 0.4) + circ(...pt(-hip * 0.8, waist + 34), 2.4, SILV_D) + `<ellipse cx="${n(pt(-hip * 0.36, waist + 24)[0])}" cy="${n(waist + 24)}" rx="6" ry="10" fill="none" stroke="${GLOVE}" stroke-width="${LW(3)}"/>`; }   // snap pouch (the handcuff case) + baton ring on his right; NO holster, no gun
  if (o.jacket === "patrol" && back) s += blob(M([[-hip * 0.99, waist - 0.03 * H], [hip * 0.99, waist - 0.03 * H], [hip, waist + 1], [-hip, waist + 1]]), "#151a30", 2.6, "", 0.4);
  if (!back && (o.big || o.fits)) { const gd = "#a8946c", gap = hw * 0.05;
    for (const sd of [-1, 1]) s += blob(M([[sd * 2, shY + 12], [sd * (nw + gap) * 1.25, shY - 16], [sd * (nw + gap + 16), shY + 14], [sd * nw * 0.7, shY + 38]]), mix(col, "#ffffff", 0.1), 2.2, "", 0.6);   // the collar stands away from the neck (the dark gap behind it)
    s += (o.big ? blob(M([[-nw * 0.95, shY - 6], [nw * 0.95, shY - 6], [0, shY + 20]]), "#3a2c24", 0) : "") + "";
    s += btn(2, shY + 30, 2.6, "#d8c070"); s += blob(M([[-5, shY + 22 + (o.big ? 0.02 * H : 0)], [5, shY + 22 + (o.big ? 0.02 * H : 0)], [6, shY + 38 + (o.big ? 0.02 * H : 0)], [-6, shY + 38 + (o.big ? 0.02 * H : 0)]]), mix(o.tie || GUARD_U.tie, "#000000", 0.15), 1.8, "", 0.4);
    { const [bx, by] = pt(chest * 0.5, shB + tH * 0.3 - br); s += elp(bx, by, 8, 11, "#c8a040") + `<ellipse cx="${n(bx)}" cy="${n(by)}" rx="8" ry="11" fill="none" stroke="${PAL.ink}" stroke-width="${LW(1.8)}"/>` + circ(bx - 2, by - 3, 1.6, "#fff0b0"); }   // the brass oval badge, blank
    if (o.big) { for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) s += lnS(M([[sd * (sho * 0.96 + 0.06 * bw * 0.4) - sd * i * 4, shY + sl + 0.012 * H + 4 + i * 8], [sd * (sho * 0.8 - i * 4), shY + sl + 0.012 * H + 22 + i * 8]]), 1.6, gd, 0.7);   // the sleeve head droops: seams 0.06 bw outside, 0.012 H low
      s += blob(M([[-hip * 1.0, waist - 4], [hip * 1.0, waist - 4], [hip * 1.08, waist + 10], [hip * 0.5, waist + 0.03 * H], [0, waist + 0.024 * H], [-hip * 0.5, waist + 0.03 * H], [-hip * 1.08, waist + 10]]), col, 2.2, "", 0.6) + blob(M([[bw * 0.04, waist + 8], [bw * 0.04 + 10, waist + 8], [bw * 0.04 + 12, waist + 8 + 0.09 * bw], [bw * 0.04 + 2, waist + 8 + 0.09 * bw]]), o.belt, 1.6, "", 0.3);   // the shirt blouses over the belt; the spare belt end hangs
      { const kx = pt(-hip * 0.9 + sway * 4, waist + 18)[0]; s += blob(M([[-hip * 0.86, waist + 2], [-hip * 0.72, waist + 2], [-hip * 0.72, waist + 14], [-hip * 0.86, waist + 14]]), "#2a2420", 1.6, "", 0.2) + `<ellipse cx="${n(kx)}" cy="${n(waist + 26)}" rx="7" ry="9" fill="none" stroke="#9a9ca4" stroke-width="${LW(2.4)}"/>` + [0, 1, 2, 3, 4].map((i_) => `<g transform="translate(${n(kx + (i_ - 2) * 5 + sway * 2)},${n(waist + 33)}) rotate(${(i_ - 2) * 14})"><path d="M-2.4,0h4.8v22h-4.8z" fill="${i_ % 2 ? "#c8a040" : "#b8bcc4"}" stroke="${PAL.ink}" stroke-width="${LW(1.1)}"/><circle cx="0" cy="3" r="2" fill="#2a2420"/></g>`).join(""); } }   // the ring of 5 keys on a belt clip at his right hip
    if (o.fits) { for (let i = 0; i < 2; i++) s += lnS(M([[-hip * 0.62, waist - 34 + i * 8], [0, waist - 30 + i * 8], [hip * 0.62, waist - 34 + i * 8]]), 1.6, gd, 0.7) + btn(1, waist - 33, 2.6, "#d8c070");   // GUARD2: pull creases at the lowest button
      if (o.who === "guard2") s += blob(M([[-chest * 0.64, shB + tH * 0.3], [-chest * 0.22, shB + tH * 0.3], [-chest * 0.22, shB + tH * 0.46], [-chest * 0.43, shB + tH * 0.5], [-chest * 0.64, shB + tH * 0.46]]), mix(col, "#ffffff", 0.06), 2, "", 0.4) + lnS(M([[-chest * 0.46, shB + tH * 0.22], [-chest * 0.44, shB + tH * 0.42]]), 3, "#243a6a", 1) + elp(pt(-hip * 0.9, waist + 62)[0], waist + 64, 13, 21, mix(legs, "#ffffff", 0.12), OP(0.75)); } }
  if (!back && o.crew) { s += blob(M([[-nw * 1.15, shY - 8], [nw * 1.15, shY - 8], [nw * 0.8, shY + 12], [0, shY + 18], [-nw * 0.8, shY + 12]]), o.under, 2.2, "", 0.6) + lnS(M([[-nw * 1.2, shY - 4], [-nw * 0.8, shY + 14], [0, shY + 22], [nw * 0.8, shY + 14], [nw * 1.2, shY - 4]]), 5, mix(col, "#14102a", 0.3), 0.9); }   // the older GUARD: a plain dark crew-neck jumper over a grey T-shirt edge
  if (hcCur) HC.rec.push({ kind: "fig", who: o.who, tag: HC.tag, T: HT, cur: hcCur, neck: neckO, torso: torP, pose: o.pose || (wk ? "walk" : "stand"), back });
  s += lap;
  if (o.prop) s += o.prop;
  if (o.held) s += o.held;   // what the hands hold: over the body, under the front arms
  for (const A of arms) if (A.front && !o.armsOver) s += A.svg;
  // ---- THE HEAD on its neck: it turns with the body, tilts about the chin, and never holds still (a slow turn and nod)
  s += g((HC.old ? HL.back : "") + HL.mid + HL.face, HT);
  if (o.mid) s += o.mid;
  if (o.armsOver) for (const A of arms) if (A.front) s += A.svg;
  if (cuffed && (back || o.cuffsShown)) { const rings = [-1, 1].map((sd) => { const px = (o.pipeX || 0) + sd * (o.cuffTo ? 24 + 8 * (o.pull || 0) : 13), py = waist + 0.05 * H; return [px, py]; }); s += cuffRings(rings[0], rings[1], o.pull || 0, o.cuffTo ? 1 : 0); }
  if (rotDeg || sqY !== 1) s = `<g transform="translate(${n(pv.x)},${n(pv.y)}) rotate(${n(rotDeg)}) scale(1,${n(sqY)}) translate(${n(-pv.x)},${n(-pv.y)})">${s}</g>`;
  return sLow + s + (o.front || "");
}
// geometry of a figure (card px): head centre, chin, shoulder y, waist y, for props + reach targets

export function sideFig(o = {}) {
  const who = o.who || "manA", Wd = { ...W_[who](o), ...o }, d = HD[who], H = Wd.H, bw = Wd.bw, sk = d.sk || SK, col = Wd.col, kind = Wd.kind, pants = kind === "pants", seed = d.seed + 900, L = idle(seed, o.dartK || 1), fem = !!d.fem, kidB = H < 660, hh = d.hh, hw = d.hw;
  const G = figGeo(who, H), ph = o.walk, wk = ph != null, f = wk ? ph * 2 * PI : 0, br = L.breath, sway = L.sway, sway2 = L.sway2, sho = bw / 2, aw = clamp(bw * 0.2 + 5, 26, 54), tH = G.tH, sl = Wd.slope ?? (fem ? 24 : kidB ? 18 : 16), nw = hw * (Wd.neckK ?? (kidB ? 0.36 : fem ? 0.36 : 0.46));
  const td = bw * 0.2, hipF = sho * (Wd.hipK ?? (fem && !kidB ? 0.8 : 0.7)), legs = Wd.legs || "#3a3640", shoeC = Wd.shoe === "bare" ? sk : (Wd.shoe || "#2a2220"), skc = Wd.skirtCol || col, trou = Wd.knee || legs, dkOf = (c) => mix(c, "#1a1440", 0.42), far_ = (c) => mix(c, "#14102a", 0.2);
  const belly = Wd.waistK > 0.9 ? 0.5 : kidB ? 0.1 : fem ? 0 : 0.04, bust = fem && !kidB ? 0.16 : 0, A = wk ? (pants ? 0.4 : kind === "skirt" ? 0.38 : 0.27) : 0, hipY0 = G.waist + H * 0.03, LL = -hipY0 - 30, Lt = LL * 0.5, Ls = LL * 0.5;
  const legK = (phi, far) => { const th = wk ? A * Math.sin(phi) : o.stance ? (far ? -0.14 : 0.14) : (far ? -0.045 : 0.04), kb = wk ? 0.95 * Math.max(0, Math.cos(phi)) ** 1.3 * (1 - 0.45 * Math.max(0, Math.sin(phi))) + 0.05 : o.stance && !far ? 0.16 : 0.02, hx = far ? 5 : -3;
    const kn = [hx + Lt * Math.sin(th), Lt * Math.cos(th)], an = [kn[0] + Ls * Math.sin(th - kb), kn[1] + Ls * Math.cos(th - kb)]; return { hx, kn, an, pitch: wk ? clamp(kb * 0.6 - th * 0.35, -0.3, 0.9) : 0, far }; };
  const LN = legK(f, false), LF = legK(f + PI, true), hy = -(Math.max(LN.an[1], LF.an[1]) + 30), up = hy - hipY0, shY = G.shY + up - br * 1.6, shB = G.shY + up, waist = G.waist + up, wy = shB + tH * 0.72, hc = G.hc + up - br * 1.6;
  const ksh = clamp(hipF / 70, 0.6, 1.05), shoeP = (K) => { const a = [K.an[0], hy + K.an[1]], P = (Wd.shoe === "bare" ? [[-14, -6], [12, -8], [24, 8], [50, 19], [57, 26], [49, 31], [-16, 31], [-21, 12]] : [[-17, -8], [13, -10], [26, 5], [54, 15], [61, 25], [53, 31], [-19, 31], [-23, 10]]).map(([x, y]) => rot2([a[0] + x * ksh, a[1] + y * ksh], -K.pitch, a));
    return blob(P, K.far ? far_(shoeC) : shoeC, 2.8) + (Wd.shoe === "bare" ? "" : lnS([P[5], P[6]], 2, mix(shoeC, "#ffffff", 0.3), 0.6)); };
  const tw = hipF * 0.9, legP = (K) => { const h_ = [K.hx, hy], kn = [K.kn[0], hy + K.kn[1]], an = [K.an[0], hy + K.an[1] - 4], c = K.far ? far_(trou) : trou; let s_ = shoeP(K);
    if (pants && Wd.knee) { const st = K.far ? far_(Wd.socks || legs) : (Wd.socks || legs), m = [lerp(kn[0], an[0], 0.14), lerp(kn[1], an[1], 0.14)]; return s_ + limb([kn, an], [tw * 0.6, tw * 0.44], st, 2.8) + limb([h_, kn, m], [tw, tw * 0.82, tw * 0.74], c, 3) + lnS([[m[0] - tw * 0.36, m[1] - 5], [m[0] + tw * 0.36, m[1] - 5]], 1.8, dkOf(c), 0.7); }
    if (pants) return s_ + limb([h_, kn, an], [tw, tw * 0.8, tw * 0.62], c, 3);
    return s_ + limb([h_, kn, an], [tw * 0.62, tw * 0.52, tw * 0.4], K.far ? far_(Wd.shoe === "bare" ? sk : legs) : (Wd.shoe === "bare" ? sk : legs), 2.8); };
  // arms: the shoulder joint, the swing against the same-side leg, or a reach to o.near.to / o.far.to
  const S0 = { x: -td * 0.1, y: shY + sl + 10 }, L1 = tH * 0.6 * (Wd.armK || 1), L2 = tH * 0.57 * (Wd.armK || 1), hs = aw / 190 * (Wd.handK ?? 1) * (Wd.gloved ? 1.15 : 1), sleeve = Wd.sleeve || col;
  const armP = (spec, far) => { let E, W, pose = "open"; if (spec && spec.to) { W = { x: spec.to[0], y: spec.to[1] }; pose = spec.pose || (spec.bar ? "hold" : "open"); E = ik2(S0, W, L1, L2, { x: S0.x - 60, y: S0.y + L1 }, 1); }
    else { const a1 = wk ? (far ? 1 : -1) * 0.5 * Math.sin(f) : (far ? -0.04 : 0.05) + 0.012 * br, eb = 0.16 + (wk ? 0.3 * Math.max(0, (far ? 1 : -1) * Math.sin(f)) : 0); E = { x: S0.x + L1 * Math.sin(a1), y: S0.y + L1 * Math.cos(a1) }; W = { x: E.x + L2 * Math.sin(a1 + eb), y: E.y + L2 * Math.cos(a1 + eb) }; pose = spec && spec.pose ? spec.pose : "open"; }
    const ent = logArm({ owner: (o.owner || who) + (far ? ".far" : ".near"), shoulder: [S0.x, S0.y], elbow: [E.x, E.y], wrist: [W.x, W.y], k: o.k || 1, headH: 2.05 * hh, headW: 2 * hw, handLen: 190 * hs, sleeveW: aw * 0.94, cuff: [W.x, W.y], glove: [W.x, W.y], side: true, holding: !!(spec && spec.bar), fore: 1 }); if (ent) ent.under = far;
    const isL = far, wn = spec && spec.watch != null ? spec.watch : (Wd.watch && isL ? Wd.watch : null);
    return armS(S0, E, W, { aw: aw * 0.94, hs, sleeve: far ? far_(sleeve) : sleeve, skin: Wd.gloved ? (far ? far_(GLOVE) : GLOVE) : far ? mix(sk, "#3a2a50", 0.15) : sk, gl: !!Wd.gloved, pose, sd: -1, bar: spec && spec.bar, pat: sleeve === col ? Wd.pat : null, cuff: Wd.cuff, cuffLen: Wd.sleeveShort || Wd.big ? 4 : 2, roll: Wd.roll, garter: Wd.garter, root: !far, press: spec && spec.press, close: spec && spec.close, slide: spec && spec.slide, watch: wn, patch: Wd.patch ? { fill: "#3a4470", edge: "#c9a44a" } : Wd.big || Wd.fits ? { fill: "#2e2a30", edge: "#1c1a28" } : null, big: Wd.big }); };
  let s = armP(o.far, true) + legP(LF) + legP(LN);
  // the skirt / dress / gown in profile: front and back fall straight from the hip, the hem trails the back foot
  const hemY = -H * (Wd.hem ?? (kind === "long" ? 0.05 : 0.27)), fxm = Math.max(LN.an[0], LF.an[0]), bxm = Math.min(LN.an[0], LF.an[0]), kxm = Math.max(LN.kn[0], LF.kn[0]);
  const xf = Math.max(td * 1.02, (kind === "skirt" ? kxm : fxm * 0.82) + td * 0.5) + sway * 2, xb = Math.min(-td * 1.16, (kind === "skirt" ? Math.min(LN.kn[0], LF.kn[0]) : bxm * 0.82) - td * 0.62) + sway2 * 4;
  const hemL = [[xf, hemY], [xf, hemY], [lerp(xf, xb, 0.35), hemY + 5], [lerp(xf, xb, 0.7), hemY - 1], [xb, hemY + 2], [xb, hemY + 2]], foldL = (x0, y0, c) => [0.25, 0.55, 0.82].map((u, i) => lnS([[lerp(x0 + td * 0.5, x0 - td * 0.9, u), y0], [lerp(xf, xb, u) * 0.92, lerp(y0, hemY, 0.6)], [lerp(xf, xb, u * 0.96 + 0.03), hemY - 5]], 1.7, dkOf(c), 0.5 - 0.08 * i)).join("");
  if (!pants && !Wd.gown) { const tp = Wd.waisted ? [[td * 0.64, wy - 6], [td * 0.9, waist + 8]] : [[td * 0.86, waist - 6]], tb = Wd.waisted ? [[-td * 1.1, waist + H * 0.03], [-td * 0.56, wy - 6]] : [[-td * 0.95, waist - 6]];
    s += clo([...tp, ...hemL, ...tb], skc, { pat: Wd.skirtPat ?? (Wd.skirtCol ? null : Wd.pat) }) + foldL(0, waist + 20, skc); }
  // the torso: chest, belly, the small of the back, the seat; a coat or a gown carries on down
  const coatY = waist + H * (Wd.coatLen ?? 0.09), front = [[td * 0.3, shY - 10], [td * (0.96 + bust), shB + tH * 0.32], [td * (0.8 + belly * 1.1 - (bust ? 0.14 : 0)), wy - tH * 0.02]], backP = [[-td * 0.62, wy - tH * 0.02], [-td * 1.0, shB + tH * 0.26], [-td * 0.55, shY - 6]];
  const bot = Wd.gown ? [[td * (0.92 + belly), waist + 6], ...hemL, [-td * 1.06, waist + H * 0.03]] : Wd.coat ? [[td * (0.9 + belly), waist + 4], [td * (0.86 + belly * 0.6), coatY], [td * (0.86 + belly * 0.6), coatY], [-td * 1.04, coatY], [-td * 1.04, coatY], [-td * 1.08, waist + 6]]
    : Wd.waisted ? [[td * 0.66, wy + 10], [-td * 0.58, wy + 10]] : pants ? [[td * (0.8 + belly), waist - 2], [td * 0.56, waist + H * 0.07], [-td * 0.6, waist + H * 0.078], [-td * 1.04, waist + H * 0.02]] : [[td * 0.86, waist - 4], [td * 0.84, waist + 4], [-td * 0.94, waist + 4], [-td * 0.96, waist - 4]];
  const tcol = Wd.vest && !Wd.coat ? Wd.vest : col;
  if (pants && !Wd.coat) s += blob([[td * (0.8 + belly), waist - 8], [td * 0.6, waist + H * 0.075], [-td * 0.6, waist + H * 0.08], [-td * 1.06, waist + H * 0.025], [-td * 0.86, waist - 8]], trou, 3);
  // draft-3: the neck follows the head's own nod (it used o.nod only, the head also nods with the idle life) and ends deeper inside the skull;
  // the hair that hangs behind the neck is drawn under the neck and the body
  const e = { ...lifeE(seed, { ...(W_[who](o).e || {}), ...(o.e || {}), ...(o.older ? { older: 1 } : {}) }, { ...o, still: o.still ?? Wd.still }), breath: br }, HR = (o.nod || 0) + (o.still ?? Wd.still ? 0 : L.nod * 1.2), HT = { x: td * 0.2, y: hc, r: HR }, ca = Math.cos(HR * PI / 180), sa = Math.sin(HR * PI / 180);
  const turned = o.e && o.e.turn != null && Math.abs(o.e.turn) < 0.86, HL = turned ? headL(who, { ...e, hang: HR, turn: o.e.turn }) : headSideL(who, { ...e, hang: HR, night: Wd.gown }), hcCur = HC.on ? HC.cur : null;
  const neckO = { owner: o.owner || who, headH: 2.05 * hh, headW: 2.16 * hw, k: o.k || 1, view: "side", base: { x: -td * 0.02, y: shY + (HC.old ? 10 : 22) }, head: HC.old ? { x: td * 0.2 - hw * 0.22, y: hc } : { x: td * 0.2 - hw * 0.22 * (o.e && o.e.turn != null ? 0 : ca), y: hc - hw * 0.22 * sa }, rot: HC.old ? o.nod || 0 : HR, jaw: hh * (HC.old ? 0.9 : 0.55), wTop: nw * 0.95, wBot: nw * (HC.old ? 1.12 : 0.85), skin: sk, skinS: mix(sk, "#5a2a50", 0.4), lw: 3 * AK };
  if (HL.back && !HC.old) s += g(HL.back, HT);
  s += attachedNeck(neckO);
  s += clo([...front, ...(pants && !Wd.coat ? [[td * (0.8 + belly), waist - 2], [-td * 0.84, waist - 2]] : bot), ...backP], tcol, { pat: Wd.vest && !Wd.coat ? Wd.vestPat : Wd.pat, w: 3.2 });
  if (Wd.gown) s += foldL(0, shB + tH * 0.5, col);
  if (Wd.vest && !Wd.coat) s += blob([[td * 0.2, shY - 6], [td * 0.5, shY + 6], [td * 0.3, shY + 22], [-td * 0.1, shY + 8]], Wd.under || col, 2, "", 0.6);
  if (Wd.collar) s += blob([[td * 0.08, shY - 8], [td * 0.4, shY - 13], [td * 0.5, shY + 3], [td * 0.2, shY + 8]], Wd.collar === "sailor" ? (Wd.sailor || "#3a4a7a") : "#fbf6ea", 2.2, "", 0.7) + (Wd.collar === "sailor" ? blob([[-td * 0.5, shY - 4], [td * 0.1, shY - 2], [-td * 0.1, shB + tH * 0.3], [-td * 0.94, shB + tH * 0.26]], Wd.sailor || "#3a4a7a", 2.2, "", 0.6) : "");
  if (Wd.tie) s += blob([[td * 0.4, shY + 12], [td * 0.62, shY + 14], [td * (0.92 + bust), shB + tH * 0.4], [td * 0.74, shB + tH * 0.46]], Wd.tie, 1.8, "", 0.5);
  if (Wd.coat) s += lnS([[td * 0.42, shY + 2], [td * 0.9, shB + tH * 0.3], [td * (0.72 + belly), shB + tH * 0.52]], 2, dkOf(col), 0.8) + lnS([[td * (0.72 + belly), shB + tH * 0.52], [td * (0.8 + belly * 0.6), coatY - 4]], 1.6, dkOf(col), 0.6);
  if (Wd.belt) s += blob([[td * 0.68, wy - 4], [td * 0.7, wy + 12], [-td * 0.6, wy + 12], [-td * 0.6, wy - 4]], Wd.belt, 2.2, "", 0.5);
  if (Wd.sash) s += blob([[td * 0.88, waist - 8], [td * 0.9, waist + 10], [-td * 0.98, waist + 10], [-td * 0.98, waist - 8]], Wd.sash, 2.2, "", 0.5) + bowS(-td * 1.0, waist + 2, td * 0.5, Wd.sash, sway * 2);
  if (Wd.apron) { s += clo([[td * 0.5, shB + tH * 0.34], [td * (0.99 + bust), shB + tH * 0.36], [td * 0.7, wy], [td * 0.3, wy]], Wd.apron, { w: 2.2, pat: { kind: "check", gap: 14, a: "#8aa0c0" } }) + clo([[td * 0.2, wy + 4], [td * 0.7, wy + 4], [td * 0.92, waist + 8], [xf + 3, hemY - H * 0.085], [xf + 3, hemY - H * 0.085], [xf - td * 0.8, hemY - H * 0.08], [-td * 0.1, waist + 10]], Wd.apron, { w: 2.4, pat: { kind: "check", gap: 14, a: "#8aa0c0" } });
    s += lnS([[td * 0.7, wy + 2], [-td * 0.58, wy + 4]], 4, Wd.apron) + bowS(-td * 0.66, wy + 6, td * 0.36, Wd.apron, sway * 2); }
  if (Wd.badge) s += circ(td * 0.6, shB + tH * 0.36, 7, "#dcc472", ` stroke="${PAL.ink}" stroke-width="${DW(1.6)}"`);
  if (Wd.chain) s += lnS([[td * (0.9 + belly), shB + tH * 0.7], [td * (0.6 + belly), shB + tH * 0.8], [td * 0.3, shB + tH * 0.7]], 3, "#e8c860");
  if (Wd.jacket === "patrol") { const wb = waist - 0.03 * H; s += blob([[td * (0.82 + belly), wb], [td * 0.58, waist + H * 0.01], [-td * 0.62, waist + H * 0.01], [-td * 1.05, wb]], "#151a30", 2.4, "", 0.4) + blob([[td * 0.08, shY - 8], [td * 0.4, shY - 10], [td * 0.46, shY + 4], [td * 0.2, shY + 8]], "#9fb4d2", 0) + blob([[td * 0.7, wy - 4], [td * 0.78, wy - 4], [td * 0.78, wy + 12], [td * 0.7, wy + 12]], SILV, 1.4, "", 0.2)
    + blob([[-td * 0.1, wy + 2], [-td * 0.5, wy + 2], [-td * 0.5, wy + 38], [-td * 0.1, wy + 38]], GLOVE, 1.8, "", 0.4); }
  if (hcCur) HC.rec.push({ kind: "side", who, tag: HC.tag, T: HT, cur: hcCur, neck: neckO, torso: [...front, ...(pants && !Wd.coat ? [[td * (0.8 + belly), waist - 2], [-td * 0.84, waist - 2]] : bot), ...backP], pose: "side" });
  s += g((HC.old ? HL.back : "") + HL.mid + HL.face, HT);
  s += (o.prop || "") + armP(o.near, false) + (o.over || "");
  return g(s, { r: (o.tilt || 0) + (wk ? 1.5 : 0) });
}
// a 3/4 or side or front pose of any cast member for the turnaround sheet: view 0 front, 0.5 three-quarter, 1 profile, 2 back
export function turnaround(who, view, o = {}) {
  if (view >= 2) return cast(who, { ...o, back: true });
  if (view >= 1) return sideFig({ who, ...o });
  if (view <= 0) return cast(who, o);
  return cast(who, { ...o, q: 0.85 });
}

// ================================================================ THE CAST (DESIGN-PEOPLE.md sections 1-4, 6). hw / hh = half width / height of the head in card px.
export const SKIN_COP = { cop_s: "#dcae8c", cop_t: "#e4b594" };
export const HD = {
  // COP_S: the shorter one, does the talking. Square jaw, broad nose, thick neck, `chev` moustache (a tone darker than the sideburns)
  cop_s: { hw: 55, hh: 60, hair: "#2a2428", style: "crop", hat: "cap8", seed: 71100, iris: "#3a3028", mous: "chev", mousC: "#1c1618", mousTilt: 0, sk: "#dcae8c", jaw: 1.0, age: 1, browW: 1.3, nose: 1.1, noseBroad: 1, capLow: 0 },
  // COP_T: the taller one, never talks. Long chin, long nose, Adam's apple, `block` moustache sitting crooked (9 deg, shifted 0.05 hw, a shade sliver under the higher end)
  cop_t: { hw: 50, hh: 64, hair: "#3a2e26", style: "crop", hat: "cap8", seed: 71200, iris: "#3a3028", mous: "block", mousC: "#1a1416", mousTilt: 9, mousGap: 1, sk: "#e4b594", jaw: 0.84, age: 1, browW: 1.0, nose: 1.2, capLow: 0.04, adam: 1 },
  guard: { hw: 49, hh: 60, hair: "#7a5632", style: "pony", seed: 71300, iris: "#5f7f9a", sk: "#efc3a2", jaw: 0.86, blush: 0.22, kid: 0.25, browW: 0.8, chinHair: 1, strand: 1, neckK: 0.38 },
  guard2: { hw: 55, hh: 60, hair: "#2a2220", style: "curl", seed: 71400, iris: "#4a3626", sk: "#d9a37c", jaw: 1.02, browW: 1.2, blush: 0.12, dblChin: 1 },
  morning: { hw: 52, hh: 61, hair: "#6a625e", style: "side", seed: 71500, iris: "#4a4a50", sk: "#e6b896", jaw: 0.95, age: 1, specs: 1, greyTemples: 1 },
  isabella: { hw: 47, hh: 60, hair: "#6a3a26", style: "pin", seed: 71600, fem: 1, iris: "#5a6a78", sk: "#ecd3bd", jaw: 0.82, blush: 0.2, lipK: 0.35, paint: 1 },
};
const NAVY = "#232a46", GLOVE = "#17161d", SILV = "#c9ced6", SILV_D = "#8b93a3";
const COP = (H, bw, x = {}) => ({ H, bw, kind: "pants", col: NAVY, legs: NAVY, shoe: "#101017", jacket: "patrol", tieC: "#12141f", belt: GLOVE, buckle: SILV, gloved: true, still: true, cuff: GLOVE, patch: 1, e: { brim: 0.85 }, ...x });
const GUARD_U = { shirt: "#cdbb93", trou: "#4d4638", tie: "#5a2c2c", belt: "#2a2420", shoe: "#2a2220" };
export const W_ = {
  cop_s: () => COP(760, 232, { waistK: 0.9, hipK: 0.8, neckK: 0.56, tieBig: 1 }),
  cop_t: () => COP(835, 216, { neckK: 0.42, sleeveShort: 1 }),
  guard: (o) => (o.older ? { H: 772, bw: 176, kind: "pants", col: "#3a4050", under: "#8a8d96", crew: 1, legs: "#2e2c34", shoe: "#2a2220", waistK: 0.66, neckK: 0.38, handK: 0.95, older: 1 }
    : { H: 772, bw: 176, kind: "pants", col: GUARD_U.shirt, under: GUARD_U.shirt, tie: GUARD_U.tie, legs: GUARD_U.trou, shoe: GUARD_U.shoe, belt: GUARD_U.belt, waistK: 0.66, neckK: 0.38, big: 1, handK: 0.95 }),
  guard2: () => ({ H: 778, bw: 236, kind: "pants", col: GUARD_U.shirt, under: GUARD_U.shirt, tie: GUARD_U.tie, legs: GUARD_U.trou, shoe: GUARD_U.shoe, belt: GUARD_U.belt, waistK: 1.0, hipK: 0.88, neckK: 0.52, roll: true, fits: 1 }),
  morning: () => ({ H: 785, bw: 214, kind: "pants", col: "#b79a6a", collar: "shirt", tie: GUARD_U.tie, legs: GUARD_U.trou, shoe: GUARD_U.shoe, belt: GUARD_U.belt, coat: true, coatOpen: true, under: GUARD_U.shirt }),   // col = the tan car coat
  isabella: () => ({ H: 780, bw: 168, kind: "long", col: "#17151c", gown: true, hem: 0.05 }),
};
export const castH = (who, o = {}) => W_[who](o).H;
export const figGeo = (who, H = 760, sit = false, seat = 215) => { const d = HD[who], w0 = -(H - d.hh * 1.13) + d.hh * 1.02 + 20 + H * 0.29, hc = -(H - d.hh * 1.13) + (sit === "chair" ? -w0 - seat - 64 : sit === "floor" ? -0.11 * H - w0 : sit ? H * 0.4 : 0), chin = hc + d.hh * 1.02, shY = chin + 20, tH = H * (sit && sit !== "chair" && sit !== "floor" ? 0.27 : 0.29); return { hc, chin, shY, waist: shY + tH, tH, hw: d.hw, hh: d.hh, H }; };
export const geo = (who, o = {}) => figGeo(who, castH(who, o), o.pose === "chair" ? "chair" : o.pose === "floor" ? "floor" : o.pose === "sit", o.seat ?? 215);
// head px (chin to crown, no cap) -> card scale K
export const kFor = (who, headPx) => headPx / (2.05 * HD[who].hh);
export function cast(who, o = {}) {
  if (o.side) { const sf = sideFig({ who, ...o }); return o.side < 0 ? g(sf, { sx: -1, sy: 1 }) : sf; }
  const w = W_[who](o);
  const body = fig({ who, ...w, ...o, e: { ...(w.e || {}), ...(o.older ? { older: 1 } : {}), ...(o.e || {}) } });
  return rimOf(body, o);
}
// the rim line of a dark-navy figure on its light side (design guide A8): the silhouette's lit edge, o.rim colour, o.rimW card px (3 frame px / K), o.rimSide -1 = light from the left
function rimOf(svg, o) { if (!o.rim) return svg; const id = uid("rim"), w = o.rimW ?? 3, dx = -(o.rimSide ?? -1) * w * -1;   // the mask is shifted AWAY from the light; what the shifted mask misses is the lit strip
  return `<filter id="${id}" x="-20%" y="-10%" width="140%" height="120%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx="${n(-(o.rimSide ?? -1) * w)}" dy="0" result="sh"/><feComposite in="SourceAlpha" in2="sh" operator="out" result="rm"/><feFlood flood-color="${o.rim}" result="fc"/><feComposite in="fc" in2="rm" operator="in" result="rim"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="rim"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`; }
export const glove = (pose = "open", k = 1) => simpleHand(pose, GLOVE, 1 / k, { gl: 1 });

// ================================================================ HEIST HEAD PARTS (section 0: cap8, brim, tape, sweat, press, scallops, older)
const CAP = { crown: "#1d2340", band: "#11141f", visor: "#0c0d14", hi: "#5a6488", silver: SILV, silverD: SILV_D };
const lerpN = (a, b, u) => a + (b - a) * u;
const inkP = (d, fill, w, extra = "") => `<path d="${d}" fill="${fill}" stroke="${PAL.ink}" stroke-width="${LW(w)}" stroke-linejoin="round"${extra}/>`;
// a polygon with its corners rounded (radius r px): the soft 8-point crown
function roundPoly(P, r) { const N = P.length; let d = "";
  for (let i = 0; i < N; i++) { const a = P[(i + N - 1) % N], b = P[i], c = P[(i + 1) % N], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, r1 = Math.min(r, l1 / 2), r2 = Math.min(r, l2 / 2);
    const p1 = [b[0] + (a[0] - b[0]) / l1 * r1, b[1] + (a[1] - b[1]) / l1 * r1], p2 = [b[0] + (c[0] - b[0]) / l2 * r2, b[1] + (c[1] - b[1]) / l2 * r2];
    d += `${i ? "L" : "M"}${n(p1[0])},${n(p1[1])}Q${n(b[0])},${n(b[1])} ${n(p2[0])},${n(p2[1])}`; }
  return d + "Z"; }
// the 8-point police cap, front and 3/4 (units: hw across, hh down, origin = skull middle; t = the head's turn). The cap is the head's child.
function capF(d, t, e, light = -1) {
  const { hw, hh } = d, at = Math.abs(t), fs = Math.sign(t) || 1, tx = t * hw * 0.3, xF = 1 - 0.42 * at, xN = 1 - 0.1 * at, low = (d.capLow || 0) * hh;
  const X = (u) => tx + u * hw * (u * fs > 0 ? xF : xN), P = (u, v) => [X(u), v * hh + low], dk = mix(CAP.crown, "#1a1440", 0.42);
  const crown = [[-1.06, -0.78], [-1.34, -1.02], [-1.34, -1.24], [-0.62, -1.38], [0.62, -1.38], [1.34, -1.24], [1.34, -1.02], [1.06, -0.78]].map(([u, v]) => P(u, v)), cd = roundPoly(crown, 0.08 * hw);
  let s = inkP(cd, CAP.crown, 3);
  const id = uid("cap"); s += `<clipPath id="${id}"><path d="${cd}"/></clipPath><g clip-path="url(#${id})">${blob([P(light < 0 ? 0.62 : -1.5, -1.5), P(light < 0 ? 1.6 : -0.62, -1.5), P(light < 0 ? 1.6 : -0.62, -0.7), P(light < 0 ? 0.62 : -1.5, -0.7)], dk, 0, "", 0.5)}</g>`;
  for (const u of [-0.62, 0.62]) s += lnS([P(u, -1.38), P(u * 1.08, -1.1), P(u * 1.16, -0.8)], 1.6, mix(CAP.crown, "#000000", 0.5), 0.8);
  const band = [P(-1.06, -0.8), P(0, -0.82), P(1.06, -0.8), P(1.06, -0.58), P(0, -0.54), P(-1.06, -0.58)];
  s += blob(band, CAP.band, 2.8, "", 0.6);
  const vis = [P(-1.02, -0.58), P(0, -0.54), P(1.02, -0.58), P(0.85, -0.47), P(0.5, -0.42), P(0, -0.40), P(-0.5, -0.42), P(-0.85, -0.47)];
  s += blob(vis, CAP.visor, 2.8, "", 0.7) + lnS([P(-0.62, -0.47), P(-0.3, -0.43), P(0.1, -0.425)], 3, CAP.hi, 0.85);
  s += lnS([P(-1.0, -0.6), P(0, -0.565), P(1.0, -0.6)], 1.3, CAP.silver, 0.8);                                    // the thin chin-strap line above the visor
  const bx = X(0) + 0, by = -1.06 * hh + low, bwid = 0.36 * hw * (1 - 0.3 * at), bh = 0.34 * hh;               // the badge: a shield, a darker inner oval, one glint that travels with the turn
  s += blob([[bx - bwid / 2, by - bh / 2], [bx + bwid / 2, by - bh / 2], [bx + bwid / 2, by + bh * 0.1], [bx, by + bh / 2], [bx - bwid / 2, by + bh * 0.1]], CAP.silver, 1.8, "", 0.35) + elp(bx, by - bh * 0.02, bwid * 0.28, bh * 0.26, CAP.silverD) + circ(bx - bwid * 0.2 + clamp(t, -1, 1) * 0.1 * hw, by - bh * 0.22, 1.7, "#ffffff");
  return s; }
// the cap in profile (facing +x): crown overhangs the back of the skull by 0.2 hw, the visor sticks out 0.75 hw in front of the brow
function capSideF(d) { const { hw, hh } = d, hd = hw * 1.08, low = (d.capLow || 0) * hh, Q = (u, v) => [u * hd, v * hh + low];
  const crown = [Q(-1.0, -0.8), [-hd - 0.2 * hw, -1.0 * hh + low], [-hd - 0.2 * hw, -1.28 * hh + low], Q(-0.3, -1.33), Q(0.7, -1.38), Q(1.0, -1.15), Q(0.98, -0.8)];
  let s = inkP(roundPoly(crown, 0.08 * hw), CAP.crown, 3) + blob([Q(-1.04, -0.8), Q(0.99, -0.8), Q(1.0, -0.58), Q(-1.02, -0.56)], CAP.band, 2.8, "", 0.5);
  s += blob([Q(0.45, -0.58), [0.92 * hd + 0.75 * hw, -0.52 * hh + low], [0.92 * hd + 0.78 * hw, -0.45 * hh + low], Q(0.5, -0.47)], CAP.visor, 2.8, "", 0.6) + lnS([Q(0.55, -0.545), [0.92 * hd + 0.5 * hw, -0.5 * hh + low]], 2.6, CAP.hi, 0.85);
  s += lnS([Q(-0.9, -0.58), Q(0.9, -0.585)], 1.3, CAP.silver, 0.8) + blob([Q(0.8, -1.2), Q(0.9, -1.2), Q(0.9, -0.96), Q(0.85, -0.9), Q(0.8, -0.96)], CAP.silver, 1.6, "", 0.3) + circ(0.86 * hd, -1.1 * hh + low, 1.5, "#ffffff");
  return s; }
// the cap from behind: band + crown, back peak 0.10 hh lower than the front, the short hair and neck under it
function capBackF(d, t) { const { hw, hh } = d, low = (d.capLow || 0) * hh, sx = -t * hw * 0.12, P = (u, v) => [sx + u * hw, v * hh + low];
  const crown = [[-1.06, -0.78], [-1.34, -1.02], [-1.34, -1.14], [-0.62, -1.28], [0.62, -1.28], [1.34, -1.14], [1.34, -1.02], [1.06, -0.78]].map(([u, v]) => P(u, v));
  let s = inkP(roundPoly(crown, 0.08 * hw), CAP.crown, 3);
  for (const u of [-0.62, 0.62]) s += lnS([P(u, -1.28), P(u * 1.08, -1.0), P(u * 1.16, -0.8)], 1.6, mix(CAP.crown, "#000000", 0.5), 0.8);
  s += blob([P(-1.06, -0.8), P(0, -0.82), P(1.06, -0.8), P(1.06, -0.58), P(0, -0.55), P(-1.06, -0.58)], CAP.band, 2.8, "", 0.6) + lnS([P(-0.5, -0.62), P(0, -0.6), P(0.5, -0.62)], 1.2, CAP.silver, 0.7);
  return s; }
// min / max x of a closed ring at height y
function ringRow(ring, y) { const xs = []; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i], b = ring[j]; if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1])); } return xs.length ? [Math.min(...xs), Math.max(...xs)] : null; }
// the brim shadow: ONE flat shape, mix(skin, #141a3a, 0.62), from the visor down to a soft curved lower edge at lerp(-0.40, 0.30, brim) hh, clipped to the face ring.
// xm(u) maps hw units to x. Returns [shadowSvg, shadowColour, edgeY(x px)].
function brimShadow(d, ring, brim, xm, sk) { const { hw, hh } = d, yc = lerpN(-0.40, 0.30, clamp(brim, 0, 1.2)) * hh, col = mix(sk, "#141a3a", 0.62), id = uid("br");
  const ye = (u) => yc - 0.10 * hh * u * u, pts = [[xm(-1.4), -1.4 * hh], [xm(1.4), -1.4 * hh], [xm(1.4), ye(1.4)], [xm(0.7), ye(0.7)], [xm(0), yc], [xm(-0.7), ye(0.7)], [xm(-1.4), ye(1.4)]];
  return [`<clipPath id="${id}"><path d="${bzD(ring)}"/></clipPath><g clip-path="url(#${id})">${blob(pts, col, 0, "", 0.8)}</g>`, col, yc]; }
const lighter = (c, k) => { const m = /^#?([0-9a-f]{6})$/i.exec(c); if (!m) return c; const v = parseInt(m[1], 16), f = (s) => Math.min(255, Math.round(((v >> s) & 255) * k)); return `#${[16, 8, 0].map((s) => f(s).toString(16).padStart(2, "0")).join("")}`; };
// duct tape wound round the head over the eyes: 3 wraps 0.2 hh high, stepped edges, a torn end at his right temple (screen left), wrinkle ticks, nostril dent.
// ring = the head ring (any view), ey = the eye line y, light = side the light comes from (-1 left)
function tapeF(d, e, ring, ey, seed, light = -1, o = {}) { const { hw, hh } = d, hT = 0.2 * hh, tp = clamp(e.tape, 0, 1), nW = Math.ceil(tp * 3 - 1e-6), S = "#8d9098", SD = "#666a75", HL = "#bfc3ca"; let s = "";
  for (let i = 0; i < nW; i++) { const yc = ey + (i - 1) * 0.13 * hh + (h2(seed, i, 41) - 0.5) * 0.03 * hh, a = (h2(seed, i, 42) * 2 - 1) * 3 * PI / 180, y0 = yc - hT / 2, y1 = yc + hT / 2, rE = ringRow(ring, yc); if (!rE) continue;
    const L = rE[0] - 0.03 * hw + (h2(seed, i, 43) - 0.5) * 0.04 * hh, R = rE[1] + 0.03 * hw, cxm = (L + R) / 2, sag = 0.015 * hh, dent = i === 2 && !o.noDent ? -0.04 * hh : 0;
    const rot = (p) => rot2(p, a, [cxm, yc]), top = [0, 0.25, 0.5, 0.75, 1].map((u) => rot([lerpN(L, R, u), y0 + sag * (1 - (2 * u - 1) ** 2)])), bot = [1, 0.75, 0.5, 0.25, 0].map((u) => rot([lerpN(L, R, u), y1 + sag * (1 - (2 * u - 1) ** 2) + (u === 0.5 ? dent : 0)]));
    const cd = bzD([...top, ...bot], true, 0.5), id = uid("tp");
    s += `<clipPath id="${id}"><path d="${cd}"/></clipPath><path d="${cd}" fill="${S}"/><g clip-path="url(#${id})">${blob([rot([L, yc + hT * 0.17]), rot([R, yc + hT * 0.17]), rot([R, y1 + 4]), rot([L, y1 + 4])], SD, 0, "", 0.5)}${light < 0 ? blob([rot([lerpN(L, R, 0.78), y0 - 4]), rot([R + 4, y0 - 4]), rot([R + 4, y1 + 4]), rot([lerpN(L, R, 0.78), y1 + 4])], SD, 0, OP(0.7), 0.5) : blob([rot([L - 4, y0 - 4]), rot([lerpN(L, R, 0.22), y0 - 4]), rot([lerpN(L, R, 0.22), y1 + 4]), rot([L - 4, y1 + 4])], SD, 0, OP(0.7), 0.5)}</g>`;
    s += `<path d="${cd}" fill="none" stroke="${PAL.ink}" stroke-width="${LW(2.4)}" stroke-linejoin="round"/>` + lnS([rot([lerpN(L, R, 0.14), y0 + hT * 0.3]), rot([lerpN(L, R, 0.5), y0 + hT * 0.26 + sag * 0.5]), rot([lerpN(L, R, 0.86), y0 + hT * 0.3])], 2.2, HL, 0.9);
    if (i === 1 && !o.noTear) { const tz = [[L + 1, y0 + hT * 0.05], [L - 0.1 * hw, y0 + 0.02 * hh + hT * 0.05], [L - 0.17 * hw, y0 + 0.05 * hh + hT * 0.1], [L - 0.11 * hw, y0 + 0.08 * hh + hT * 0.2], [L - 0.18 * hw, y0 + 0.1 * hh + hT * 0.4], [L - 0.1 * hw, y0 + 0.13 * hh + hT * 0.55], [L - 0.14 * hw, y1 + 0.02 * hh], [L + 1, y1]].map(rot);
      s += `<path d="M${tz.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}Z" fill="${S}" stroke="${PAL.ink}" stroke-width="${LW(1.8)}" stroke-linejoin="round"/>` + lnS([tz[2], tz[4]], 1.4, SD, 0.8); }
    if (i === 1 && !o.noTicks) for (let k = 0; k < 5; k++) { const x = (light < 0 ? R : L) + (light < 0 ? -1 : 1) * hw * (0.06 + 0.07 * k), y = y0 + hT * (0.15 + 0.5 * h2(seed, k, 44)); s += lnS([[x, y], [x + hw * 0.07, y + hT * 0.3]], 1.1, SD, 0.85); } }
  return s; }
// the sweat drop (u 0..1): swells from under the tape at the outer eye corner, runs down the cheek inside the outline, hangs on the jaw, drops
function sweatF(d, u, ring, sd, ey, seed) { const { hw, hh } = d; if (u <= 0) return ""; const yA = ey + 0.2 * hh, yJ = 0.78 * hh, inset = 0.18 * hw; let y, k = 1, ex = 0;
  if (u < 0.25) { y = yA; k = u / 0.25; } else if (u < 0.85) { const v = (u - 0.25) / 0.6; y = lerpN(yA, yJ, v * v); } else if (u < 0.95) { y = yJ; } else { y = yJ + (u - 0.95) / 0.05 * 0.22 * hh; k = 1 - (u - 0.95) / 0.05 * 0.6; }
  const xAt = (yy) => { const r = ringRow(ring, Math.min(yy, yJ)); return r ? (sd > 0 ? r[1] - inset : r[0] + inset) : sd * hw * 0.8; };
  let tr = ""; const ys = []; for (let q = 0; q <= 8; q++) { const yy = yA + (Math.min(y, yJ) - yA) * q / 8; ys.push([xAt(yy), yy]); }
  if (u > 0.25) tr = lnS(ys, 2, "#f7d9c4", 0.5);
  const x = xAt(y) + ex, w = 0.11 * hw * k, hgt = 0.16 * hh * k;
  const drop = `<path d="M${n(x)},${n(y - hgt * 0.6)}Q${n(x + w * 0.8)},${n(y + hgt * 0.1)} ${n(x)},${n(y + hgt * 0.4)}Q${n(x - w * 0.8)},${n(y + hgt * 0.1)} ${n(x)},${n(y - hgt * 0.6)}Z" fill="#cfe3f2" stroke="${PAL.ink}" stroke-width="${LW(1.2)}" stroke-linejoin="round"/>` + circ(x - w * 0.25, y, Math.max(0.6, w * 0.16), "#ffffff");
  return tr + drop; }
// scalloped outer edge (GUARD2's tight curls): k arches along a polyline, doubled sample points = cusps between them, the arch bulges away from the head centre
function scallopArc(pts, k, amp, c = [0, 0]) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const tot = L[L.length - 1], at = (u) => { const q = u * tot; let i = 1; while (i < pts.length - 1 && L[i] < q) i++; const f = (q - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return [lerpN(pts[i - 1][0], pts[i][0], f), lerpN(pts[i - 1][1], pts[i][1], f)]; }, out = [];
  for (let i = 0; i <= k; i++) { const p = at(i / k); out.push(p); if (i && i < k) out.push(p); if (i < k) { const a = at(i / k), b = at((i + 1) / k), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dx = m[0] - c[0], dy = m[1] - c[1], dl = Math.hypot(dx, dy) || 1; out.push([m[0] + dx / dl * amp, m[1] + dy / dl * amp]); } }
  return out; }
// the cheek flattened on a wall (e.press: sign = the wall side): the ring runs straight along the wall, bulging 0.06 hw above and below the contact
function pressRing(ring, sg, hw, hh) { return ring.map(([x, y]) => { if (Math.sign(x) !== sg || y < -0.35 * hh || y > 0.85 * hh) return [x, y]; const b = clamp(Math.abs((y / hh - 0.25) / 0.6)); return [sg * hw * (0.9 + 0.06 * b * b * b), y]; }); }
// GUARD about 17 years on: the same man (shot 35b)
function olderOf(d) { return { ...d, hair: "#6a5038", kid: 0, jaw: 0.9, lipK: 0.12, blush: 0.12, older: 1, chinHair: 0, browDrop: 0.03, age: 1, greys: 1, ponyK: 0.67 }; }
// the two fake moustaches: `chev` (the rig's `full`, 15 % narrower, ends turned DOWN past the mouth corners by 0.06 hh) and `block` (a thick straight bar 1.5 x the `full` height,
// square ends). One tone darker than the sideburns, a hard even lower edge, a waxy highlight stroke instead of hair strokes. COP_T's is crooked: tilted about the point under
// the nose (his left end, screen right, LOWER), shifted 0.05 hw toward his left, and under the higher end a 2 px shade sliver (mousGap) as if that end has come unstuck.
function mousHeist(mx, my, d, xn, xf, fs, e) { const { hw, hh } = d, w = hw * 0.3, k = d.mous, c = d.mousC, tilt = (e.mousTilt ?? d.mousTilt ?? 0) * PI / 180, X = (q) => mx + (k === "block" ? 0.05 * hw : 0) + q * w * (q * fs > 0 ? xf : xn), skD = mix(d.sk, "#7a3a50", 0.45);
  const H_ = k === "chev" ? [[0, -0.2], [0.68, -0.19], [1.275, 0.0], [1.41, 0.09], [0.85, 0.0], [0.3, -0.04], [0, -0.07]] : [[0, -0.2], [1.3, -0.2], [1.3, -0.2], [1.3, 0.04], [1.3, 0.04], [0, 0.04]], piv = [X(0), my - 0.22 * hh], R = ([x, y]) => rot2([x, y], tilt, piv);
  const P = [...H_.map(([x, y]) => R([X(x), my + y * hh])), ...H_.slice(1, -1).reverse().map(([x, y]) => R([X(-x), my + y * hh]))];
  let s = blob(P, c, 2.4, "", k === "block" ? 0.5 : 1);
  for (const sd of [-1, 1]) s += lnS([R([X(sd * 0.35), my + (H_[0][1] + 0.06) * hh]), R([X(sd * 0.9), my + (H_[0][1] + 0.06) * hh]), R([X(sd * 1.3), my + (k === "block" ? -0.12 : -0.04) * hh])], 1.7, mix(c, "#ffffff", 0.45), 0.8);
  if (d.mousGap && tilt > 0) s += lnS([R([X(-1.55), my + 0.012 * hh]), R([X(-1.0), my + 0.014 * hh]), R([X(-0.45), my + 0.012 * hh])], 2, skD, 0.95);
  return s; }

// ================================================================ ISABELLA (section 6): a PAINTING of her, never a living figure. Built on the rig (fig q 0, woman's proportions), then repainted:
// umber outline at 60 % width instead of black ink, three values per form, 14-18 brush strokes, a craquelure of 20-30 hairlines, a varnish glare band, a brocade ground with one
// large pattern ring behind the head, the pearls, hands joined low. She does not blink or breathe; o.candle 0..1 slides a warm band from her hands up to her eyes (and the
// pearl dots + catch-lights flicker with it, 7-9 Hz, seeded). Card px, origin = the feet; the picture is the rect returned by isabellaRect (to mid-thigh). o.frameless: no ground.
export const isabellaRect = () => { const H = W_.isabella().H, g_ = figGeo("isabella", H); return { x0: -250, x1: 250, y0: g_.hc - 1.9 * HD.isabella.hh, y1: -0.33 * H }; };
export function isabella(o = {}) {
  const w = W_.isabella(), H = w.H, G = figGeo("isabella", H), d = HD.isabella, hw = d.hw, hh = d.hh, u = clamp(o.candle ?? 0), R = isabellaRect(), seed = 71600;
  const inkO = PAL.ink, akO = AK; PAL.ink = "#4a2e22"; AK = 0.6;
  const sho = w.bw / 2, shY = G.shY, tH = G.tH, waist = G.waist, hy = waist + 22, fl = (c) => 1 + 0.08 * Math.sin(2 * PI * (7 + 2 * h2(seed, 3)) * TT + c) * u;
  let s = `<rect x="${R.x0}" y="${R.y0}" width="${R.x1 - R.x0}" height="${R.y1 - R.y0}" fill="#4a2420"/>`;
  { const cx = 0, cy = G.hc, rr = hh * 2.25; s += `<circle cx="${cx}" cy="${cy}" r="${n(rr)}" fill="none" stroke="#8a5a2a" stroke-width="16"/><circle cx="${cx}" cy="${cy}" r="${n(rr * 0.86)}" fill="none" stroke="#8a5a2a" stroke-width="4" opacity="0.8"/>`;
    for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI; s += `<circle cx="${n(Math.cos(a) * rr * 1.0)}" cy="${n(cy + Math.sin(a) * rr)}" r="4" fill="#a8723a" opacity="0.8"/>`; }
    for (const [x, y] of [[-190, R.y0 + 70], [190, R.y0 + 70], [-200, -330], [200, -330]]) s += `<path d="M${x},${y - 34}L${x + 22},${y}L${x},${y + 34}L${x - 22},${y}Z" fill="#8a5a2a" opacity="0.85"/><circle cx="${x}" cy="${y}" r="7" fill="#4a2420"/>`; }   // 4 pattern repeats, no lettering
  const arms = [{ to: [-14, hy + 6], elbow: [-0.56 * w.bw, shY + 150], pose: "palm" }, { to: [12, hy + 14], elbow: [0.56 * w.bw, shY + 150], pose: "grip" }];
  s += fig({ who: "isabella", ...w, q: 0, still: true, breathK: 1e-6, arms, roll: true, k: o.k || 1, owner: "isabella", e: { brow: 0, lid: 0.2, mouth: "line", look: [0, 0], blink: 0, ...(o.e || {}) } });
  // three values: light / mid / shade on the black dress, the pale V of skin, edges a little ragged (jitter 2 px)
  const J = (pts, sd) => pts.map(([x, y], i) => [x + (h2(seed, i, sd) - 0.5) * 4, y + (h2(seed, i, sd + 1) - 0.5) * 4]);
  s += blob(J([[-sho * 0.78, shY + 30], [-sho * 0.34, shY + 56], [-sho * 0.4, waist - 14], [-sho * 0.74, waist - 10]], 5), "#3a3646", 0, OP(0.85), 0.8) + blob(J([[-sho * 0.1, shY + 70], [sho * 0.44, shY + 60], [sho * 0.5, waist - 10], [-sho * 0.06, waist - 4]], 7), "#262330", 0, OP(0.8), 0.8) + blob(J([[-sho * 0.5, waist + 4], [-sho * 0.26, waist + 4], [-sho * 0.34, -0.33 * H], [-sho * 0.72, -0.33 * H]], 9), "#2a2736", 0, OP(0.8), 0.8) + blob(J([[sho * 0.46, waist], [sho * 0.8, waist + 4], [sho * 0.84, -0.33 * H], [sho * 0.5, -0.33 * H]], 11), "#0f0d14", 0, OP(0.6), 0.8);
  s += blob([[-hw * 0.62, shY - 4], [hw * 0.62, shY - 4], [0, shY + tH * 0.52]], d.sk, 2, "", 0.4) + lnS([[-hw * 0.6, shY - 2], [0, shY + tH * 0.5], [hw * 0.6, shY - 2]], 2.2, "#4a2e22", 0.85);   // the deep V, a pale triangle of skin
  const pearl = (x, y, r, dot) => circ(x, y, r, "#f2ead8", ` stroke="#8a7a62" stroke-width="${n(0.8 * AK)}"`) + circ(x - r * 0.3, y - r * 0.3, r * 0.34, "#ffffff", OP(clamp(dot ?? 1)));
  for (let i = 0; i < 9; i++) { const t = i / 8, x = lerp(-hw * 0.5, hw * 0.5, t), y = shY + 2 + 7 * Math.sin(t * PI); s += pearl(x, y, hw * 0.075, 0.9 * fl(i)); }
  s += `<path d="M-3,${n(shY + 12)}q3,12 0,18q-3,-6 0,-18z" fill="#a02a34" stroke="#4a2e22" stroke-width="${n(AK)}"/>`;   // the choker + one ruby drop
  for (const [j, off] of [[0, 0], [1, 9]]) for (let i = 0; i < 16; i++) { const t = i / 15, x = lerp(-sho * 0.6, sho * 0.6, t), y = waist - 2 + off + 18 * Math.sin(t * PI); s += pearl(x, y, hw * 0.035 + 0.6, (0.8 + 0.2 * h2(seed, i, j)) * fl(i + j * 7)); }
  s += `<path d="M-3,${n(waist + 22)}q3,11 0,16q-3,-5 0,-16z" fill="#a02a34" stroke="#4a2e22" stroke-width="${n(AK)}"/>`;   // the double rope of pearls round the waist + a ruby drop
  // brush strokes (14-18, 8 % lighter or darker), the craquelure (20-30 hairlines, mostly in the dark), the varnish glare band top-left
  for (let i = 0; i < 16; i++) { const x = R.x0 + 30 + h2(seed, i, 21) * 440, y = R.y0 + 30 + h2(seed, i, 22) * (R.y1 - R.y0 - 60), a = (h2(seed, i, 23) - 0.5) * 2; s += lnS([[x, y], [x + 26, y + a * 14], [x + 52, y + a * 4]], 5, i % 2 ? "#ffffff" : "#000000", 0.08); }
  for (let i = 0; i < 26; i++) { const x = R.x0 + h2(seed, i, 31) * 500, y = R.y0 + h2(seed, i, 32) * (R.y1 - R.y0), pts = [[x, y]]; for (let q = 1; q < 5; q++) pts.push([pts[q - 1][0] + (h2(seed, i, 33 + q) - 0.5) * 40, pts[q - 1][1] + (h2(seed, i, 40 + q) - 0.3) * 36]); s += `<path d="M${pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}" fill="none" stroke="#2a1c16" stroke-width="${n(AK * 1.2)}" opacity="0.25"/>`; }
  s += `<path d="M${R.x0},${n(R.y0 + 160)}L${R.x0 + 190},${R.y0}L${R.x0 + 260},${R.y0}L${R.x0},${n(R.y0 + 300)}Z" fill="#ffffff" opacity="0.1"/>`;
  if (u > 0) { const yb = lerp(hy, G.hc + 0.04 * hh, ease(u)), id = uid("cb"); s += `<clipPath id="${id}"><rect x="${R.x0}" y="${R.y0}" width="${R.x1 - R.x0}" height="${R.y1 - R.y0}"/></clipPath><g clip-path="url(#${id})"><rect x="${R.x0}" y="${n(yb - 0.25 * hh)}" width="${R.x1 - R.x0}" height="${n(0.5 * hh)}" fill="#ffcf8a" opacity="${n(0.3 * fl(0))}" style="mix-blend-mode:screen"/></g>`; }
  PAL.ink = inkO; AK = akO;
  return s; }

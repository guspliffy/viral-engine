// Godfather Death: DEATH'S BODY: the coat of burnt wicks, the wax arms and hands, his ways of moving (D2, 23 Dec 2026). Colours GD.M / GD.E only, geometry from GP.
// ============================== USAGE ==============================
//   import { death, deathHand, wallArms } from "./folklore/cast/gd-death-body.mjs";      GD.resetIds() + GD.mood(...) first in every frame.
//   const D = death(pose, { ...GP.VIEWS.<VIEW>.at.d, t, seed, <the pose's own numbers> })  -> { back, front, smoke, light, hands, at }   HEAD INCLUDED (D1's deathHead)
//     draw order:  room back -> D.back (coat, far arm) -> D.front (neck, head) -> the person / bed / cradle -> D.hands (the arm that reaches over them) -> D.smoke -> D.light (screen)
//     x, y, k = HEAD CENTRE and px per hh, exactly the plan's anchor; the whole body hangs on it (move x, y or k and everything follows). Other head options go through: yaw pitch roll jaw want look talk wind shade rim lit.
//     every pose: t (s, required), seed, flow 0..1 (the hem melts forward and sets), sway -1..1 (coat and ropes swing: give the speed of the move, 4-6 f late), frost 0..1 (on the reaching hand), dx, dy (px, shifts the reaching hand)
//     at: { headAt {x,y,k}, handL, handR (wrists), tipL, tipR (middle lobe), grip, hem, stumps: [{x,y,k}] }  L / R = SCREEN left / right.
//   pose       view      own numbers (all 0..1, all smooth, all default to the picture's held state)
//   door       DOORLOW   reach (0 = arm raised in the door, 1 = hangs a hair above her toes)
//   over       UNDER     lift (0 face down over hers, 1 face into the lens), curl (his lobes draw back)
//   cradle     CRADLE    finger (0 up at his chest, 1 = at the fist), close (the other lobes fold round the fist), jstump (true = Jakob's stump on the sleeve)
//   sit        CRADLE    give at.sit; rock -1..1 (finger and rim move together: +1 = rim 14 px down)
//   ear        EAR       hand: "shoulder" (8: give at.d8) | "hair" (9A), stroke 0..1 (brow -> neck). His arm goes BEHIND the person (in back), the hand comes over from the far side (in hands)
//   goOut      DOORGO    u (flows backwards from at.d to d1, the dark takes him, the eye flames last): clip it to the door opening
//   behindBed  KNOCK     creep (lobes come over the board one after the other), knock 0..1 (three slow knocks), feel (along the seam), leave (flows out left). No head; x, y = at.coat, k = 520
//   stand      FEET      close (the hand sinks and shuts over the feet, the head bows)
//   shadow     FEET      only his tall shadow (21): fall 0..1 = how far it has fallen over the bed; draw .front with the room's light
//   cave       CAVEWIDE  unfold (bent double -> straight as a church; the coat spreads and sets), bow (head bends down to the little man)
//   offer      CAVETWO   lift 0..1 (the hand rises with the candle). Draw the candle at at.grip BETWEEN D.back/D.front and D.hands
//   top        TOP       arm 0..1 (1 = over her feet), turn deg (his head follows the bed)
//   deathHand(pose, { x, y (WRIST), ang (deg, where the lobes point: 0 right, 90 down), k (his hh), side 1 | -1 (thumb on the other flank), t, frost, arm: [[x,y]...] (px from the wrist back to where the arm leaves the frame; default a straight forearm 1.6 k) })
//     poses: over, curl, point, shield, rim, stroke, shoulder, knock, close, hold; mix them: to: "<pose>", u: 0..1.  -> { back, front, at: { wrist, tip, grip, tips } }; hold: back = the thumb, front = arm + hand: draw the held thing between them
//   wallArms({ t, u 0..1 (drops -> runs -> sets -> two arms -> hands), stretch 0..1, snap 0..1, frost, drop [0,0] (px the hands have travelled with the bed while stretching) }) -> { back (cracks, wet wall), front (arms + hands), at }
// Pure functions of (t, numbers). He never breathes, blinks or steps. Budget: door, cave <= 260 KB with head; the others <= 160 KB.
import * as GD from "../../legend-gd-look.mjs"; import * as GP from "../../legend-gd-plan.mjs"; import { logArm, logHand } from "../../limbs.mjs";
const HD = await import("./gd-death-head.mjs").catch((e) => { if (e.code !== "ERR_MODULE_NOT_FOUND") throw e; return null; });
const { M, E, hash, mix, lerp, clamp, uid } = GD, D2R = Math.PI / 180, V = GP.VIEWS;
const f = (v) => Math.round(v * 10) / 10, P = (p) => `${f(p[0])},${f(p[1])}`, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (u, a, b) => ease((u - a) / (b - a)), L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], LL = (A, B, u) => A.map((p, i) => L2(p, B[i], u));
const lwOf = (k) => clamp(0.0135 * k, 3.5, 8);
// ---------- curves
const catm = (a, b, c, d, u, i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * u * u * u);
export const at = (pts, u) => { const N = pts.length - 1, q = clamp(u) * N, i = Math.min(N - 1, Math.floor(q)), g = (j) => pts[Math.max(0, Math.min(N, j))]; return [0, 1].map((c) => catm(g(i - 1), g(i), g(i + 1), g(i + 2), q - i, c)); };
const curve = (pts, m) => Array.from({ length: m }, (_, i) => at(pts, i / (m - 1)));
const wAt = (ws, u) => { const q = clamp(u) * (ws.length - 1), i = Math.min(ws.length - 2, Math.floor(q)); return lerp(ws[i], ws[i + 1], ease(q - i)); };
const num = (v) => { const r = Math.round(v * 10) / 10; return (r === 0 ? "0" : String(r)).replace(/^(-?)0\./, "$1."); }, join = (a) => a.map((v, i) => { const q = num(v); return (i && q[0] !== "-" ? " " : "") + q; }).join("");
const smooth = (pts, closed = true, ten = 1) => { const N = pts.length, g = (i) => closed ? pts[(i + N) % N] : pts[clamp(i, 0, N - 1)], q = ten / 6; let cx = f(pts[0][0]), cy = f(pts[0][1]), d = `M${cx} ${cy}c`; for (let i = 0; i < (closed ? N : N - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2), z = [b[0] + (c[0] - a[0]) * q - cx, b[1] + (c[1] - a[1]) * q - cy, c[0] - (e[0] - b[0]) * q - cx, c[1] - (e[1] - b[1]) * q - cy, c[0] - cx, c[1] - cy], s = join(z); d += (i && s[0] !== "-" ? " " : "") + s; cx += Math.round(z[4] * 10) / 10; cy += Math.round(z[5] * 10) / 10; } return d + (closed ? "z" : ""); };
const cw = (pts) => { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a < 0 ? pts.slice().reverse() : pts; };
// a tube along points with a width profile; r = round far end (1), round near end (r0)
const tube = (pts, ws, r = 1, r0 = 0) => { const N = pts.length, A = [], B = []; let n0, nz; for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, w = wAt(ws, i / (N - 1)) / 2; A.push([pts[i][0] - ty * w, pts[i][1] + tx * w]); B.push([pts[i][0] + ty * w, pts[i][1] - tx * w]); if (!i) n0 = [tx, ty, w]; nz = [tx, ty, w]; }
  const e = pts[N - 1], s = pts[0]; if (r) A.push([e[0] + nz[0] * nz[2] * r, e[1] + nz[1] * nz[2] * r]); const o = A.concat(B.reverse()); if (r0) o.push([s[0] - n0[0] * n0[2] * r0, s[1] - n0[1] * n0[2] * r0]); return cw(o); };
const poly = (d, fill, x = "") => `<path d="${d}" fill="${fill}"${x}/>`, line = (d, c, w, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round"${x}/>`;
// ---------- WAX: any number of parts melt into ONE shape: ink outside, base, one hard shadow, light strokes, a cold rim
export function wax(parts, o) {
  const id = uid("w"), k = o.k, lw = o.lw ?? lwOf(k), d = parts.map((p) => smooth(p)).join(""), sh = o.sh ?? [-0.034 * k, -0.026 * k], rm = o.rim === 0 ? 0 : (o.rimW ?? clamp(0.008 * k, 2, 5)), rd = o.rimDir ?? [1, 0.55];
  const u = (tr, a) => `<use href="#${id}"${tr ? ` transform="translate(${f(tr[0])} ${f(tr[1])})"` : ""} ${a}/>`;
  return `<defs><path id="${id}" d="${d}"/><clipPath id="${id}c">${u(0, "")}</clipPath>${rm ? `<clipPath id="${id}r">${u([rd[0] * rm, rd[1] * rm], "")}</clipPath>` : ""}</defs>`
    + u(0, `fill="${E.ink}" stroke="${E.ink}" stroke-width="${f(lw * 2)}" stroke-linejoin="round"`) + `<g clip-path="url(#${id}c)">` + (rm ? u(0, `fill="${o.rimC ?? E.rimCold}"`) + `<g clip-path="url(#${id}r)">` : "") + u(0, `fill="${o.shade ?? M.waxS}"`) + u(sh, `fill="${o.fill ?? M.wax}"`) + (o.inner ?? "") + (rm ? "</g>" : "") + `</g>`;
}
// a drip hanging from (x, y): flared root, thin neck, a bulb
const drip = (x, y, len, w, fl = 1) => cw([[x - 1.25 * w * fl, y - 0.5 * w / fl], [x - 0.42 * w, y + 0.16 * len], [x - 0.3 * w, y + 0.55 * len], [x - 0.47 * w, y + len - 0.55 * w], [x, y + len], [x + 0.47 * w, y + len - 0.55 * w], [x + 0.3 * w, y + 0.55 * len], [x + 0.42 * w, y + 0.16 * len], [x + 1.25 * w * fl, y - 0.5 * w / fl]]);
// its life: grows, hangs, lets a drop fall, sets again (no pops). -> { g: length factor, fall: null | s }
const life = (seed, t) => { const T = 6.5 + 5 * hash(seed), ph = (((t / T + hash(seed + 3)) % 1) + 1) % 1; return { g: 0.45 + 0.55 * (ph < 0.72 ? ease(ph / 0.72) : 1 - ease((ph - 0.72) / 0.28)), fall: ph > 0.72 && (ph - 0.72) * T < 0.6 ? (ph - 0.72) * T : null }; };
const falling = (x, y, w, s, k) => { const r = w * 0.5 * (1 - (s / 0.6) ** 3), yy = y + 2.6 * k * s * s; return r < 0.6 ? "" : `<path d="M${P([x, yy - 2.4 * r])}Q${P([x + 1.3 * r, yy + r])} ${P([x, yy + r])}Q${P([x - 1.3 * r, yy + r])} ${P([x, yy - 2.4 * r])}Z" fill="${M.wax}" stroke="${E.ink}" stroke-width="3"/>`; };
// ---------- FROST on a hand or a wrist: ferns that creep up from the touch (the bed's frost is W's)
const fern = (x, y, a, l, seed) => { let d = `M${P([x, y])}`, px = x, py = y, an = a; const m = 5; for (let j = 1; j <= m; j++) { an += (hash(seed + j) - 0.5) * 0.35; const st = l / m; px += Math.cos(an) * st; py += Math.sin(an) * st; d += `L${P([px, py])}`; const q = l * 0.34 * (1.15 - j / m); for (const g of [-1, 1]) if (q > 2) d += `l${P([Math.cos(an + g * 0.85) * q, Math.sin(an + g * 0.85) * q])}M${P([px, py])}`; } return d; };
const needles = (x, y, r, m, seed, a0 = 0, sp = 360) => { let d = ""; for (let i = 0; i < m; i++) d += fern(x, y, (a0 + ((i + 0.5) / m - 0.5) * sp + (hash(seed + i) - 0.5) * 24) * D2R, r * (0.55 + 0.6 * hash(seed + i * 3)), seed + i * 7); return d; };
// ---------- THE HAND. Local units: 1 = wrist to the middle tip when open; x forward, y across (thumb on -y). lobe = [bx, by, angle, length, bend (deg, spread along it), w0, w1]
const HL = 0.66;   // hand length in hh
const HP = {
  over:     { p: [0.36, 0.30], th: [0.13, -0.10, -58, 0.44, 66, 0.12, 0.05], l: [[0.30, -0.095, -22, 0.62, 26, 0.13, 0.05], [0.33, 0.0, -3, 0.70, 8, 0.135, 0.052], [0.29, 0.10, 17, 0.62, -22, 0.125, 0.048]] },
  curl:     { p: [0.36, 0.29], th: [0.13, -0.10, -44, 0.40, 104, 0.12, 0.05], l: [[0.30, -0.09, -20, 0.52, 118, 0.13, 0.055], [0.33, 0.0, -4, 0.54, 124, 0.135, 0.058], [0.29, 0.09, 12, 0.48, 120, 0.125, 0.055]] },
  point:    { p: [0.37, 0.27], th: [0.12, -0.10, -36, 0.36, 78, 0.115, 0.055], l: [[0.31, -0.075, -4, 0.80, 9, 0.13, 0.046], [0.33, 0.02, 12, 0.50, 142, 0.13, 0.06], [0.29, 0.09, 24, 0.42, 146, 0.12, 0.058]] },
  shield:   { p: [0.36, 0.30], th: [0.13, -0.11, -66, 0.42, 44, 0.12, 0.05], l: [[0.30, -0.09, -12, 0.64, 60, 0.13, 0.05], [0.33, 0.0, 0, 0.70, 66, 0.135, 0.052], [0.29, 0.095, 10, 0.62, 70, 0.125, 0.05]] },
  rim:      { p: [0.36, 0.28], th: [0.13, -0.10, -40, 0.38, 60, 0.115, 0.05], l: [[0.31, -0.08, -10, 0.60, 44, 0.13, 0.05], [0.33, 0.01, 4, 0.60, 74, 0.13, 0.054], [0.29, 0.09, 14, 0.52, 84, 0.12, 0.05]] },
  stroke:   { p: [0.37, 0.29], th: [0.13, -0.10, -50, 0.40, 40, 0.12, 0.05], l: [[0.31, -0.09, -9, 0.62, 20, 0.13, 0.052], [0.33, 0.0, 1, 0.68, 22, 0.135, 0.054], [0.29, 0.095, 11, 0.62, 22, 0.125, 0.05]] },
  shoulder: { p: [0.36, 0.33], th: [0.13, -0.12, -70, 0.46, 58, 0.125, 0.052], l: [[0.29, -0.11, -20, 0.60, 14, 0.14, 0.055], [0.33, 0.0, -2, 0.68, 4, 0.145, 0.056], [0.29, 0.11, 15, 0.62, -8, 0.135, 0.054]] },
  knock:    { p: [0.38, 0.29], th: [0.13, -0.10, -30, 0.36, 92, 0.12, 0.055], l: [[0.32, -0.085, -6, 0.44, 112, 0.14, 0.07], [0.34, 0.005, 2, 0.46, 116, 0.145, 0.072], [0.30, 0.09, 10, 0.42, 118, 0.13, 0.068]] },
  close:    { p: [0.36, 0.32], th: [0.12, -0.12, -72, 0.56, 104, 0.125, 0.056], l: [[0.30, -0.10, -24, 0.60, 44, 0.14, 0.058], [0.33, 0.0, 2, 0.62, -6, 0.145, 0.06], [0.29, 0.11, 32, 0.62, -66, 0.135, 0.056]] },
  hold:     { p: [0.37, 0.33], th: [0.20, -0.13, -40, 0.42, 34, 0.125, 0.06], l: [[0.31, -0.11, -5, 0.46, 34, 0.145, 0.066], [0.33, 0.0, 2, 0.48, 30, 0.15, 0.068], [0.29, 0.112, 9, 0.44, 26, 0.14, 0.064]] },
};
const mixHand = (A, B, u) => ({ p: A.p.map((v, i) => lerp(v, B.p[i], u)), th: A.th.map((v, i) => lerp(v, B.th[i], u)), l: A.l.map((q, j) => q.map((v, i) => lerp(v, B.l[j][i], u))) });
// geometry in px. g: grow per lobe [thumb, 1, 2, 3] 0..1 (they run out of the wax); idle life: a lobe tip drifts, never still
function handGeo(o) {
  const A = typeof o.pose === "string" ? HP[o.pose] : o.pose, H = o.to ? mixHand(A, HP[o.to] ?? o.to, ease(o.u ?? 0)) : A, U = o.k * HL * (o.size ?? 1), a = o.ang * D2R, c = Math.cos(a), s = Math.sin(a), sd = o.side ?? 1, W = (x, y) => [o.x + (x * c - y * sd * s) * U, o.y + (x * s + y * sd * c) * U], g = o.g ?? [1, 1, 1, 1], t = o.t ?? 0;
  const lobe = (q, i) => { const [bx, by, a0, len, bend, w0, w1] = q, m = 6, pts = [[bx, by]], gi = g[i]; let x = bx, y = by; for (let j = 0; j < m; j++) { const v = (j + 0.5) / m, an = (a0 + bend * v * v * 1.35 + 2.2 * Math.sin(t * 0.8 + i * 1.7) * v) * D2R; x += Math.cos(an) * len * gi / m; y += Math.sin(an) * len * gi / m; pts.push([x, y]); } const back = [bx - Math.cos(a0 * D2R) * 0.12, by - Math.sin(a0 * D2R) * 0.12]; return { c: [back, ...pts], p: tube([back, ...pts].map((p) => W(...p)), [w0 * 1.1 * U, w0 * 1.06 * U, lerp(w0, w1, 0.36) * U, lerp(w0, w1, 0.62) * 1.05 * U, w1 * 1.16 * U], 1), tip: W(x, y) }; };
  const [pl, pw] = H.p, ww = (o.wristW ?? 0.17), palm = cw([[-0.06, -ww / 2], [0.08, -pw * 0.40], [0.2, -pw * 0.52], [pl * 0.9, -pw * 0.52], [pl + 0.05, -pw * 0.26], [pl + 0.055, pw * 0.26], [pl * 0.9, pw * 0.52], [0.2, pw * 0.46], [0.08, pw * 0.36], [-0.06, ww / 2]].map((p) => W(...p)));
  const Ls = H.l.map((q, i) => lobe(q, i + 1)), T = lobe(H.th, 0); return { W, U, palm, L: Ls, T, H, tip: Ls[1].tip, tips: [T.tip, ...Ls.map((l) => l.tip)], grip: W(0.36, -0.02), wristW: ww * U };
}
// light strokes on a hand: one per lobe on the lit flank, one hollow in the palm. No knuckles, no nails, no lines across.
const handMarks = (G, k, lit = -1) => { let s = ""; const ln = (c, a, b, off, col, w) => { const n = c.length - 1, q = [a, (a + b) / 2, b].map((u) => { const i = u * n, j = Math.min(n - 1, Math.floor(i)); const p = L2(c[j], c[j + 1], i - j), dx = c[j + 1][0] - c[j][0], dy = c[j + 1][1] - c[j][1], l = Math.hypot(dx, dy) || 1; return G.W(p[0] - dy / l * off, p[1] + dx / l * off); }); return line(smooth(q, false), col, w); };
  for (const l of [...G.L, G.T]) s += ln(l.c, 0.36, 0.78, 0.018 * lit, M.waxL, 0.016 * k); const q = [G.W(0.1, 0.05), G.W(0.2, 0.075), G.W(0.3, 0.06)]; return s + line(smooth(q, false), M.waxL, 0.012 * k); };
// folds that go round a tube (elbow, neck): a dark crease + a light lip, on the far flank only
const rings = (pts, ws, us, k, seed) => us.map((u, i) => { const c = at(pts, u), c2 = at(pts, u + 0.02), l = Math.hypot(c2[0] - c[0], c2[1] - c[1]) || 1, tx = (c2[0] - c[0]) / l, ty = (c2[1] - c[1]) / l, h = wAt(ws, u) / 2, sg = -tx * 0.9 + ty * 0.5 > 0 ? -1 : 1, a = 0.98 * sg, b = (0.25 - 0.5 * hash(seed + i * 3)) * sg, Q = (v, e) => [c[0] - ty * h * v + tx * e * h, c[1] + tx * h * v + ty * e * h]; return poly(smooth([Q(a, -0.06), Q((a + b) / 2, 0.2), Q(b, 0.1), Q((a + b) / 2, 0.27), Q(a, 0.08)]), M.waxD, ' opacity=".85"') + line(smooth([Q(a * 0.8, 0.13), Q((a * 0.8 + b) / 2, 0.33), Q(b * 1.1, 0.22)], false), M.waxL, 0.008 * k); }).join("");
// ---------- A LIMB: arm + hand as ONE piece of wax. pts: shoulder ... wrist (3-4 points, px), w: width profile in hh, h: hand options (ang, pose, side ...). split: thumb goes to `top` (something is held between)
function limb(o) {
  const { k, t = 0, seed = 1 } = o, C = curve(o.pts, 15), ws = (o.w ?? [0.27, 0.215, 0.2, 0.225, 0.185, 0.15, 0.125]).map((v) => v * k), W0 = o.pts[o.pts.length - 1], parts = [tube(C, ws, 0.2, o.cap ?? 0)];
  const H = o.h ? handGeo({ x: W0[0], y: W0[1], k, t, ...o.h }) : null; let fall = "", inner = "";
  if (H) { parts.push(H.palm, ...H.L.filter((_, i) => (o.h.g?.[i + 1] ?? 1) > 0.02).map((l) => l.p)); if (!o.split && (o.h.g?.[0] ?? 1) > 0.02) parts.push(H.T.p); }
  // drips off the underside
  const nd = o.drips ?? 6, from = o.dripFrom ?? 0.3; for (let i = 0; i < nd; i++) { const u = lerp(from, 0.97, (i + 0.2 + 0.6 * hash(seed + i)) / nd), c = at(o.pts, u), c2 = at(o.pts, u + 0.02), w = wAt(ws, u) / 2, dx = c2[0] - c[0], dy = c2[1] - c[1], l = Math.hypot(dx, dy) || 1, fl = dx > 0 ? 1 : -1, flat = Math.abs(dx / l), nx = -dy / l * fl, ny = dx / l * fl, li = life(seed * 7 + i, t), big = hash(seed + i * 5), len = (lerp(0.2, 0.09, flat) + 0.32 * big * big) * k * li.g * (o.dripL ?? 1), dw = (0.028 + 0.026 * hash(seed + i * 9)) * k * lerp(0.8, 1, flat), x = c[0] + nx * w * lerp(1.0, 0.8, flat), y = c[1] + ny * w * lerp(0.6, 0.8, flat); if (flat < 0.45 && i % 3) continue; parts.push(drip(x, y, len, dw, flat < 0.45 ? 0.5 : 1)); if (li.fall !== null) fall += falling(x, y + len, dw, li.fall, k); }
  // marks: a long broken light stroke on the lit side, runs of set wax, folds in the elbow
  const off = (u, q) => { const c = at(o.pts, u), c2 = at(o.pts, Math.min(1, u + 0.01)), c1 = at(o.pts, Math.max(0, u - 0.01)), l = Math.hypot(c2[0] - c1[0], c2[1] - c1[1]) || 1, w = wAt(ws, u) / 2 * q; let nx = -(c2[1] - c1[1]) / l, ny = (c2[0] - c1[0]) / l; if (nx * 0.8 + ny * 0.6 > 0) { nx = -nx; ny = -ny; } return [c[0] + nx * w, c[1] + ny * w]; };
  for (const [a, b, q, w] of [[0.1, 0.34, 0.5, 0.02], [0.42, 0.5, 0.52, 0.014], [0.56, 0.86, 0.46, 0.018], [0.66, 0.74, 0.1, 0.012]]) inner += line(smooth([off(a, q), off((a + b) / 2, q * 1.08), off(b, q)], false), M.waxL, w * k);
  for (let i = 0; i < (o.runs ?? 5); i++) { const u = 0.12 + 0.8 * (i + hash(seed + i * 11)) / (o.runs ?? 5), q = -0.1 - 0.6 * hash(seed + i * 13), p = off(u, q), l = (0.06 + 0.1 * hash(seed + i * 17)) * k, w = 0.014 * k; inner += poly(smooth([[p[0] - w * 0.6, p[1]], [p[0] - w * 0.5, p[1] + l * 0.6], [p[0] - w, p[1] + l], [p[0], p[1] + l + w], [p[0] + w, p[1] + l], [p[0] + w * 0.5, p[1] + l * 0.6], [p[0] + w * 0.6, p[1]]]), i % 2 ? M.waxD : M.waxL, ` opacity="${i % 2 ? 0.75 : 0.9}"`); }
  const eu = o.elbow ?? 0.5; inner += rings(o.pts, ws, [eu - 0.05, eu, eu + 0.055], k, seed);
  if (H) inner += handMarks(H, k, o.h.lit ?? -1);
  if (H && o.frost) { const fr = clamp(o.frost), b = o.h.ang + 180; let d = ""; for (const [x, y, da, l] of [[0.16, 0.1, -10, 0.34], [0.12, -0.05, 14, 0.4], [0.24, 0.02, 150, 0.16], [0.2, -0.1, 40, 0.18], [0.3, 0.1, 190, 0.2]]) d += fern(...H.W(x, y), (b + da * (o.h.side ?? 1)) * D2R, l * k * fr, seed + l * 90); inner += line(d, E.frostL, 0.0062 * k, ' stroke-opacity=".92"'); }
  let s = wax(parts, { k, ...o.paint, inner }), top = "";
  if (H && o.split) top = wax([H.T.p], { k, ...o.paint });
  if (o.owner) { const e = Math.round(eu * 14); logArm({ owner: o.owner, shoulder: C[0], elbow: C[e], wrist: W0, k: 1, headH: k, headW: 0.7 * k, handLen: HL * k, sleeveW: ws[0], cuff: W0, glove: W0, side: true, creature: true, edge: o.edge, fore: o.fore ?? 0.8, deep: true, holding: !!o.holds, under: o.under }); if (H) logHand({ owner: o.owner, wrist: W0, tip: H.tip, grip: H.grip, pose: typeof o.h.pose === "string" ? o.h.pose : "over", headH: k, big: true, creature: true, holds: o.holds, touch: o.touch, reach: o.reach }); }
  return { s: s + fall, top, H, wrist: W0, C, ws };
}
// ---------- THE COAT: burnt wicks in hanging ropes and layers, melted together. A layer hangs from curve a down to curve b.
const swing = (p, t, a) => [p[0] + a * Math.sin(t * 0.62 + p[1] * 0.0045 + p[0] * 0.002), p[1] + a * 0.45 * Math.sin(t * 0.5 - p[0] * 0.005)];
function layer(o) {
  const { a, b, n: N, w, k, t, seed = 1, sway = 0 } = o, lw = lwOf(k), q = o.q; let s = "";
  const under = curve(a, 9).concat(curve(b, 9).map((p, i) => L2(at(a, i / 8), p, 0.86)).reverse()); s += poly(smooth(under, true, 0.8), M.coatD, ` stroke="${E.ink}" stroke-width="${f(lw)}"`);
  const order = Array.from({ length: N }, (_, i) => i).sort((x, y) => hash(seed + x * 1.31) - hash(seed + y * 1.31)); s += `<g stroke="${E.ink}" stroke-width="${f(lw * 0.55)}" stroke-linejoin="round">`;
  for (const i of order) {
    const h = (j) => hash(seed * 3.1 + i * 7.7 + j), u = clamp((i + 0.5 + (h(1) - 0.5) * 0.9) / N), A = at(a, u), B0 = at(b, u), len = 0.72 + 0.42 * h(2), B1 = L2(A, B0, len), L = Math.hypot(B1[0] - A[0], B1[1] - A[1]); if (o.gap && u > o.gap[0] && u < o.gap[1]) continue;
    const sw = (Math.sin(t * 0.75 + u * 4 + h(3) * 1.2) * 0.018 + sway * 0.13) * L, bow = (o.bow ?? 0.06) * L * (u < (o.mid ?? 0.5) ? -1 : 1) + (h(4) - 0.5) * 0.1 * L, B = [B1[0] + sw, B1[1]], m1 = L2(A, B1, 0.36), m2 = L2(A, B1, 0.7), c = [A, [m1[0] + bow + sw * 0.15, m1[1]], [m2[0] + bow * 0.7 + sw * 0.5, m2[1]], B], ww = w * (0.55 + 0.8 * h(5));
    const kind = h(6), lit = clamp((o.lit ? o.lit(u) : 0.5) + (h(7) - 0.5) * 0.5), col = mix(M.coatD, lit > 0.5 ? M.wick : M.coat, 0.35 + 0.65 * Math.round(lit * 4) / 4);
    s += poly(smooth(tube([0, 0.3, 0.68, 1].map((v) => at(c, v)), [0.8, 1.14, 0.84, 0.3 + 0.3 * h(8)].map((v) => v * ww), 0.9)), col);
    if (kind < 0.36) { let d = ""; const m = 6 + Math.floor(h(12) * 6); for (let j = 1; j < m; j++) { const v = j / m, p = at(c, v), hw = ww * wAt([0.8, 1.12, 0.95, 0.62, 0.4], v) * 0.34; d += `M${P([p[0] - hw, p[1] + hw * 0.7])}l${P([hw * 2, -hw * 1.4])}`; } s += line(d, lit > 0.45 ? M.wickL : M.coatL, ww * 0.13, ` stroke-opacity=".85"`); }   // a twisted cord
    else if (kind < 0.86) { const e = -0.24 * ww, z = 0.35 + 0.5 * h(9); s += line(smooth([0.08, z * 0.5, z].map((v) => { const p = at(c, v); return [p[0] + e, p[1]]; }), false), lit > 0.62 ? M.wickL : M.coatL, ww * (0.09 + 0.09 * h(10))); }   // a run of set black wax
    if (kind > 0.93 && ww > w * 0.75) s += poly(smooth(drip(B[0], B[1] - ww * 0.7, ww * 1.9, ww * 0.42)), M.waxS);   // dipped once in tallow
    if (o.gold && h(13) < o.gold) s += line(smooth([0.35, 0.6, 0.86].map((v) => { const p = at(c, v); return [p[0] + ww * 0.36 * (1.3 - v * 0.6), p[1]]; }), false), E.rimGold, clamp(0.006 * k, 1.6, 3.2), ' stroke-opacity=".8"');   // the lamp's thin edge
    if (o.rim && lit > 0.35 && h(11) < o.rim) s += line(smooth([0.02, 0.2, 0.42].map((v) => { const p = at(c, v); return [p[0] + (o.rimS ?? -1) * ww * 0.46, p[1]]; }), false), E.rimCold, clamp(0.006 * k, 1.6, 3.4));
  }
  return s + "</g>";
}
// a rope of twisted wick from p to q, sagging: the ones that swing late
function rope(p, q, sag, w, k, t, seed, sway = 0, n = 26) { const m = [(p[0] + q[0]) / 2 + sag * 0.35 * Math.sin(t * 0.6 + seed) * 0.5 + sway * sag, Math.max(p[1], q[1]) * 0.5 + Math.min(p[1], q[1]) * 0.5 + sag], c = [p, [lerp(p[0], m[0], 0.55), lerp(p[1], m[1], 0.72)], m, [lerp(q[0], m[0], 0.55), lerp(q[1], m[1], 0.72)], q], C = curve(c, 9); let d = ""; for (let j = 1; j < n; j++) { const a = at(c, j / n), b = at(c, (j + 0.4) / n), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, h = w * 0.36; d += `M${P([a[0] - ty * h - tx * h * 0.7, a[1] + tx * h - ty * h * 0.7])}L${P([a[0] + ty * h + tx * h * 0.7, a[1] - tx * h + ty * h * 0.7])}`; }
  const D = smooth(C, false); return line(D, E.ink, w + lwOf(k) * 1.1) + line(D, M.wick, w) + line(d, M.wickL, w * 0.2); }
// a small crooked candle melted onto the hump (x, y = its foot), r = lean deg, h = height px
function candle(x, y, h, r, seed, t, k) { const w = h * (0.3 + 0.14 * hash(seed)), a = r * D2R, W = (u, v) => [x + u * Math.cos(a) + v * Math.sin(a), y + u * Math.sin(a) - v * Math.cos(a)], hw = w / 2, top = W(0, h), li = life(seed + 90, t);
  const body = cw([W(-hw * 1.7, -h * 0.12), W(-hw * 1.05, h * 0.12), W(-hw, h * 0.6), W(-hw * 1.06, h), W(-hw * 0.3, h * 1.06), W(hw * 0.4, h * 0.98), W(hw * 1.06, h * 1.05), W(hw, h * 0.6), W(hw * 1.1, h * 0.1), W(hw * 1.8, -h * 0.14), W(0, -h * 0.22)]), e = W(-hw * 0.7, h * 0.98), g = W(hw * 0.75, h * 0.96), z = W(-hw * 1.1, 0);
  let s = wax([body, drip(e[0], e[1], h * 0.42 * li.g, w * 0.2), drip(g[0], g[1], h * 0.62, w * 0.17), drip(z[0], z[1], h * 0.34, w * 0.22)], { k, lw: lwOf(k) * 0.62, sh: [-w * 0.24, -w * 0.1], rimW: Math.max(1.6, w * 0.07) });
  const w1 = W(hw * 0.1, h * 1.22), fh = h * (0.36 + 0.07 * Math.sin(t * 7.3 + seed * 5) + 0.05 * Math.sin(t * 11.9 + seed)), lean = Math.sin(t * 2.3 + seed * 3) * fh * 0.14, fl = (q) => `M${P([w1[0] - fh * 0.2 * q, w1[1]])}Q${P([w1[0] - fh * 0.24 * q + lean * 0.4, w1[1] - fh * 0.45 * q])} ${P([w1[0] + lean, w1[1] - fh * q])}Q${P([w1[0] + fh * 0.26 * q + lean * 0.4, w1[1] - fh * 0.4 * q])} ${P([w1[0] + fh * 0.2 * q, w1[1]])}Q${P([w1[0], w1[1] + fh * 0.2 * q])} ${P([w1[0] - fh * 0.2 * q, w1[1]])}Z`;
  s += line(`M${P(W(0, h * 0.98))}Q${P(W(-hw * 0.3, h * 1.12))} ${P(w1)}`, E.ink, Math.max(2.4, w * 0.13)) + poly(fl(1), E.ember) + poly(fl(0.55), E.emberCore);
  return { s, top: [w1[0] + lean, w1[1] - fh] }; }
// smoke: a ribbon that ALWAYS rises
function smokeRibbon(x, y, h, w, seed, t, wind = 0) { const m = 11, c = []; for (let i = 0; i < m; i++) { const v = i / (m - 1), ph = v * 6.2 - t * 1.9 + seed * 2.7; c.push([x + Math.sin(ph) * w * 1.5 * v ** 0.7 + Math.sin(ph * 0.43 + seed) * w * 1.6 * v + wind * h * 0.5 * v * v, y - h * v]); } return poly(smooth(tube(c, [w * 0.12, w * 0.5, w * 0.85, w * 0.6, w * 0.95, w * 0.5, 0.5], 0.5)), E.smoke, ` opacity="${f(0.34 + 0.16 * hash(seed))}"`); }
// the hem: black wax that melts forward in tongues, sets, melts on. pts: the hem line; dir: [x, y] where it flows
function hem(pts, dir, flow, o) { const { k, t, seed = 1 } = o, parts = [curve(pts, 12).concat(curve(pts, 12).reverse().map((p) => [p[0] - dir[0] * 0.12 * k, p[1] - 0.16 * k]))].map(cw), N = o.n ?? 8; let inner = "", drops = "";
  for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, p = at(pts, u), g = seg(flow * 1.35 - 0.35 * hash(seed + i * 3), 0, 1), l = (0.1 + 0.16 * hash(seed + i) + 0.42 * g * (0.4 + 0.6 * hash(seed + i * 5))) * k, sp = (u - 0.5) * 1.6, d = [dir[0] + sp, dir[1]], q = Math.hypot(...d) || 1, e = [p[0] + d[0] / q * l, p[1] + d[1] / q * l * 0.42], m = L2(p, e, 0.5), w = (0.1 + 0.09 * hash(seed + i * 7)) * k; parts.push(tube(curve([[p[0], p[1] - 0.05 * k], m, e], 5), [w * 1.5, w * 0.8, w * 0.7], 1)); inner += line(smooth([L2(p, m, 0.4), m, L2(m, e, 0.8)].map((c) => [c[0] - w * 0.14, c[1] - w * 0.12]), false), M.wickL, 0.012 * k); if (hash(seed + i * 13) < 0.45) drops += `<ellipse cx="${f(e[0] + w * 0.9)}" cy="${f(e[1] + w * 0.2)}" rx="${f(w * 0.36)}" ry="${f(w * 0.12)}" fill="${M.wax}" stroke="${E.ink}" stroke-width="3"/>`; }
  return drops + wax(parts, { k, fill: M.coat, shade: M.coatD, sh: [-0.02 * k, -0.03 * k], inner, rimW: 3 }); }
// ---------- head and stumps: D1's, a grey stand-in until they land
const headOf = (o) => { if (HD?.deathHead) return HD.deathHead(o); const k = o.k, r = o.roll ?? 0, R = (x, y) => { const a = r * D2R; return [o.x + (x * Math.cos(a) - y * Math.sin(a)) * k, o.y + (x * Math.sin(a) + y * Math.cos(a)) * k]; }, y = Math.sin((o.yaw ?? 0) * D2R) * 0.12; return { back: "", front: `<g stroke="${E.ink}" stroke-width="${f(lwOf(k))}">` + poly(smooth([[-0.3, -0.48], [0.3, -0.48], [0.31, -0.1], [0.2, 0.2], [0.12, 0.5], [-0.1, 0.5], [-0.2, 0.2], [-0.31, -0.1]].map((p) => R(...p))), "#a09c94") + poly(smooth([[-0.17 + y, -0.14], [-0.06 + y, -0.14], [-0.06 + y, 0], [-0.17 + y, 0]].map((p) => R(...p))), "#222") + poly(smooth([[0.06 + y, -0.08], [0.18 + y, -0.08], [0.18 + y, 0.06], [0.06 + y, 0.06]].map((p) => R(...p))), "#222") + poly(smooth([[-0.09 + y, 0.14], [0.1 + y, 0.14], [0.07 + y, 0.42], [-0.06 + y, 0.42]].map((p) => R(...p))), "#222") + "</g>", smoke: "", light: "", at: { neckTop: R(-Math.sin((o.yaw ?? 0) * D2R) * 0.2, 0.05), crown: R(0, -0.5), chin: R(0, 0.5) } }; };
const FACES = ["oldman", "bride", "soldier", "woman", "youth", "granny"];
const stumpOf = (o) => { if (HD?.stump) { const s = HD.stump(o); return typeof s === "string" ? { front: s, smoke: "", light: "" } : s; } const h = o.k; return { front: poly(smooth([[o.x - 0.3 * h, o.y - 0.45 * h], [o.x + 0.3 * h, o.y - 0.45 * h], [o.x + 0.32 * h, o.y + 0.3 * h], [o.x, o.y + 0.5 * h], [o.x - 0.32 * h, o.y + 0.3 * h]]), M.stump, ` stroke="${E.ink}" stroke-width="4"`), smoke: "", light: "" }; };

// ---------- ONE FIGURE = a list of things in painter's order, written in the plan's px (A = the anchor they were written at), carried to st.x, st.y, st.k
//   z "back" | "front" | "hands"; every point waves slowly (the shoulders are a slow wave, he never breathes)
function figure(A, st, items, extra = {}) {
  const k = st.k, s = k / A.k, t = st.t ?? 0, sway = st.sway ?? 0, T = (p) => [st.x + (p[0] - A.x) * s, st.y + (p[1] - A.y) * s], wv = (p, a = 1) => swing(T(p), t, a * 0.014 * k), R = { back: "", front: "", hands: "", smoke: "", light: "" }, AT = { stumps: [] };
  const hd = extra.head ?? {}, hx = T([hd.x ?? A.x, hd.y ?? A.y]), hk = k * (hd.kk ?? 1), { x: _1, y: _2, k: _3, kk: _4, ...hrest } = hd, H = extra.noHead ? null : headOf({ yaw: 0, pitch: 0, roll: 0, jaw: 0.3, want: 0.4, look: [0, 0], ...hrest, ...pickHead(st, hrest), x: hx[0], y: hx[1], k: hk, t, seed: st.seed ?? 1 }); if (H) AT.headAt = { x: hx[0], y: hx[1], k: hk };
  let ci = 0;
  for (const o of items) { if (!o) continue; const z = o.z ?? "back", seed = (o.seed ?? 1) + (st.seed ?? 1) * 0.37; let out = "";
    if (o.layer) out = layer({ ...o, a: o.a.map((p) => wv(p, o.wave ?? 1)), b: o.b.map((p) => wv(p, (o.wave ?? 1) * 1.8)), w: o.w * s, k, t, seed, sway: sway + (o.sway ?? 0) });
    else if (o.mass) out = poly(smooth(o.mass.map((p) => wv(p, o.wave ?? 1))), o.fill ?? M.coatD, ` stroke="${E.ink}" stroke-width="${f(lwOf(k))}"`);
    else if (o.head) { R.back += o.headBack === false ? "" : ""; out = (H.back ?? "") + H.front; R.smoke += H.smoke ?? ""; R.light += H.light ?? ""; }
    else if (o.neck) { const pts = o.neck.map((p) => wv(p, 0.7)); if (H && o.join !== 0) pts.push(H.at?.neckTop ?? hx); out = neck(pts, o.w, k, t, seed); }
    else if (o.limb) { const pts = o.limb.map((p, i) => i === o.limb.length - 1 ? T(p) : wv(p, 1 - i / o.limb.length)); if (o.h && !o.fixed) { pts[pts.length - 1][0] += st.dx ?? 0; pts[pts.length - 1][1] += st.dy ?? 0; } const l = limb({ ...o, pts, k, t, seed, frost: o.reach ? st.frost ?? o.frost ?? 0 : o.frost, owner: "death." + o.who }); out = l.s; if (l.top) R.back += l.top; if (l.H) { AT["hand" + o.who] = l.wrist; AT["tip" + o.who] = l.H.tip; if (o.reach) AT.grip = l.H.grip; } }
    else if (o.candles) { for (const [u, h, r, dy = 0] of o.candles) { const p = wv(at(o.on, u)), c = candle(p[0], p[1] + dy * s, h * s, r + 3 * sway, seed + ci, t, k); out += c.s; if (o.smoke !== 0) R.smoke += smokeRibbon(c.top[0], c.top[1] - 2, (h * (2.2 + 1.4 * hash(ci * 3.3))) * s, h * 0.2 * s, ci + 1, t, st.wind ?? 0) + (h * s > 40 ? smokeRibbon(c.top[0], c.top[1] - 2, (h * (1.5 + hash(ci * 5.3))) * s, h * 0.13 * s, ci + 31, t, st.wind ?? 0) : ""); ci++; } }
    else if (o.stumps) { o.stumps.forEach(([x, y, kk, face], i) => { const p = wv([x, y], 1.3), q = stumpOf({ x: p[0], y: p[1], k: kk * s, face: face ?? FACES[i % 6], lit: o.lit ?? 0.6, glow: 0, t, seed: seed + i }); out += (q.back ?? "") + q.front; R.smoke += q.smoke ?? ""; R.light += q.light ?? ""; AT.stumps.push({ x: p[0], y: p[1], k: kk * s }); }); }
    else if (o.rope) out = o.rope.map(([a, b, sag, w], i) => rope(wv(a), wv(b), sag * s, w * s, k, t, seed + i, sway * 0.5, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) * 1.25 / w))).join("");
    else if (o.curtain) { const N = o.n ?? 9, parts = [], c0 = o.curtain.map((p) => wv(p)); parts.push(tube(curve(c0, 9), [o.w * s, o.w * 1.3 * s, o.w * s], 1, 1)); for (let i = 0; i < N; i++) { const p = at(c0, (i + 0.5) / N), li = life(seed + i * 3, t); parts.push(drip(p[0], p[1], o.len * s * (0.35 + 0.8 * hash(seed + i)) * (0.8 + 0.2 * li.g), (0.03 + 0.025 * hash(seed + i * 5)) * k)); if (li.fall !== null && hash(seed + i * 9) < 0.4) out += falling(p[0], p[1] + o.len * s * 0.8, 0.04 * k, li.fall, k); } out = wax(parts, { k, sh: [-0.014 * k, -0.02 * k], fill: M.waxS, shade: M.waxD, rim: 0 }) + out; }
    else if (o.hem) { const pts = o.hem.map((p) => wv(p, 0.4)); out = hem(pts, o.dir ?? [-0.3, 1], st.flow ?? o.flow ?? 0.4, { k, t, seed, n: o.n }); AT.hem = T(o.hem[Math.floor(o.hem.length / 2)]); }
    else if (o.raw) out = o.raw({ T, wv, k, s, t, H });
    R[z] += out;
  }
  return { ...R, at: AT, head: H };
}
const HK = ["yaw", "pitch", "roll", "jaw", "want", "look", "talk", "wind", "shade", "rim", "lit"], pickHead = (st, own) => Object.fromEntries(HK.filter((q) => st[q] !== undefined && !(own._own ?? []).includes(q)).map((q) => [q, st[q]]));
function neck(pts, w, k, t, seed) { const C = curve(pts, 13), ws = w.map((v) => v * k), parts = [tube(C, ws, 0.3)]; let inner = ""; inner += rings(pts, ws, [0.1, 0.2, 0.31, 0.42, 0.54, 0.66, 0.78, 0.9], k, seed) + rings(pts, ws, [0.26, 0.6], k, seed + 9);
  for (let i = 0; i < 6; i++) { const u = 0.1 + i * 0.15, c = at(pts, u), li = life(seed + i, t); parts.push(drip(c[0], c[1] + wAt(ws, u) * 0.4, (0.08 + 0.22 * hash(seed + i * 5)) * k * li.g, (0.032 + 0.025 * hash(seed + i)) * k)); }
  return wax(parts, { k, sh: [-0.02 * k, -0.05 * k], inner }); }

// ============================== THE POSES (written in the plan's px)
const POSE = {
  door(st) {
    const A = V.DOORLOW.at.d, r = ease(st.reach ?? 1), ridge = [[190, 640], [300, 500], [460, 400], [640, 352], [800, 392], [930, 490], [1010, 600]];
    const wr = L2([890, 610], [738, 776], r), el = L2([1030, 470], [1012, 545], r);
    return figure(A, st, [
      { mass: [[230, 560], [440, 400], [640, 356], [850, 420], [985, 600], [1010, 900], [985, 1190], [560, 1230], [110, 1230], [190, 900], [180, 700]] },
      { layer: 1, a: [[560, 560], [760, 560], [960, 640]], b: [[540, 1200], [760, 1210], [1000, 1190]], n: 17, w: 44, seed: 11, lit: (u) => 0.15 + 0.5 * u, bow: 0.03 },
      { hem: [[70, 1190], [230, 1215], [420, 1200], [600, 1210]], dir: [-0.5, 1], seed: 4, n: 7 },
      { layer: 1, a: [[190, 700], [300, 650], [420, 640]], b: [[70, 1215], [220, 1235], [400, 1215]], n: 13, w: 46, seed: 23, lit: (u) => 0.75 - 0.5 * u, bow: 0.04, rim: 0.4 },
      { curtain: [[500, 850], [580, 900], [680, 860], [740, 780]], n: 8, len: 230, w: 60, seed: 6 },
      { limb: [[230, 680], [95, 740], [50, 860], [90, 1010]], elbow: 0.5, who: "L", seed: 31, h: { pose: "shoulder", ang: 58, side: -1, size: 0.95 }, drips: 6, frost: 0.8 },
      { layer: 1, a: [[640, 420], [800, 450], [960, 590]], b: [[600, 900], [790, 960], [1010, 900]], n: 17, w: 42, seed: 37, lit: (u) => 0.3 + 0.5 * u, rim: 0.2 },
      { candles: [[0.17, 66, -20], [0.27, 84, -12], [0.38, 74, -4], [0.5, 112, 3], [0.6, 80, -2], [0.69, 98, 8], [0.79, 72, 14], [0.88, 60, 22]], on: ridge.map(([x, y]) => [x, y + 14]), seed: 3 },
      { layer: 1, a: [[470, 402], [350, 455], [250, 555], [185, 655]], b: [[420, 690], [330, 790], [200, 870], [70, 850]], n: 15, w: 40, seed: 41, lit: (u) => 0.35 + 0.6 * u, rim: 0.6, rimS: 1, bow: 0.1, mid: 0 },
      { neck: [[815, 600], [720, 575], [610, 610]], w: [0.46, 0.44, 0.4, 0.34], seed: 8 },
      { layer: 1, a: [[560, 392], [640, 358], [790, 390], [920, 480], [1005, 605]], b: [[690, 610], [770, 730], [860, 800], [960, 790], [1050, 700]], n: 21, w: 40, seed: 53, lit: (u) => 0.35 + 0.55 * u, rim: 0.5, bow: 0.12, mid: 0.2 },
      { candles: [[0.2, 44, 6], [0.62, 50, -6]], on: [[640, 470], [760, 500], [900, 600]], seed: 17 },
      { rope: [[[880, 640], [1000, 860], 120, 17], [[690, 660], [905, 930], 150, 15], [[120, 860], [330, 900], 130, 15]], seed: 2 },
      { stumps: [[790, 610, 92], [905, 745, 84], [745, 860, 80, "woman"], [965, 960, 70], [205, 770, 74], [280, 1010, 84, "granny"], [150, 1105, 58, "youth"]], seed: 5 },
      { head: 1, z: "front" },
      { limb: [[850, 560], [950, 500], el, L2(L2(el, wr, 0.5), [900, 740], 0.2), wr], elbow: 0.46, who: "R", z: "hands", seed: 61, reach: 1, frost: 0.9, h: { pose: "over", ang: lerp(118, 108, r), side: 1, to: "curl", u: 0.35 * (1 - r) }, w: [0.3, 0.24, 0.215, 0.235, 0.19, 0.155, 0.13], drips: 7, reachFor: "feet" },
      { layer: 1, z: "hands", a: [[860, 500], [950, 520], [1010, 600]], b: [[880, 720], [975, 720], [1080, 690]], n: 8, w: 40, seed: 71, lit: () => 0.8, rim: 0.7, bow: 0.05 },
    ], { head: { yaw: A.yaw, pitch: A.pitch, roll: A.roll, jaw: 0.35, want: 0.8 } });
  },
};
export function death(pose, st = {}) {
  if (!POSE[pose]) throw new Error(`death: no pose "${pose}" (have ${Object.keys(POSE).join(", ")})`);
  const r = POSE[pose](st); return r;
}
export function deathHand(pose, o) {
  const k = o.k, a = o.ang * D2R, L = (o.fore ?? 1.6) * k, t = o.t ?? 0, c = [Math.cos(a), Math.sin(a)], back = o.arm ? [[o.x, o.y], ...o.arm].reverse() : [[o.x - c[0] * L + c[1] * 0.18 * k, o.y - c[1] * L - c[0] * 0.18 * k], [o.x - c[0] * L * 0.5 + c[1] * 0.1 * k, o.y - c[1] * L * 0.5 - c[0] * 0.1 * k], [o.x, o.y]], split = o.split ?? (pose === "hold");
  const l = limb({ pts: back, k, t, seed: o.seed ?? 3, elbow: 0.12, runs: 6, drips: o.drips ?? 6, w: [0.22, 0.225, 0.215, 0.19, 0.16, 0.135], split, frost: o.frost, holds: o.holds, touch: o.touch, owner: o.owner === null ? null : o.owner ?? "death.R", edge: true, h: { pose, to: o.to, u: o.u, ang: o.ang, side: o.side ?? 1, size: o.size, g: o.g } });
  return { back: l.top, front: l.s, smoke: "", light: "", at: { wrist: l.wrist, tip: l.H.tip, grip: l.H.grip, tips: l.H.tips } };
}
export function wallArms() { return { back: "", front: "", at: {} }; }

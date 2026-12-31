// Godfather Death: DEATH'S BODY: the coat of burnt wicks, the wax arms and hands, his ways of moving (D2, 23 Dec 2026). Colours GD.M / GD.E only, geometry from GP.
// ============================== USAGE ==============================
//   import { death, deathHand, wallArms } from "./folklore/cast/gd-death-body.mjs";      GD.resetIds() + GD.mood(...) first in every frame.
//   const D = death(pose, { ...GP.VIEWS.<VIEW>.at.d, t, seed, <the pose's own numbers> })  -> { back, front, smoke, light, hands, at }   HEAD INCLUDED (D1's deathHead)
//     draw order:  room.back -> D.back (coat, far arm) + D.front (neck, head) -> room.doorFront (posts, lintel) -> room.mid -> the person / bed / cradle -> room.front -> D.hands (the arm that reaches over them) -> D.smoke -> D.light (screen) -> room.over.   The proof's REAL table shows every pose that way: copy it.
//     x, y, k = HEAD CENTRE and px per hh, exactly the plan's anchor; the whole body hangs on it (move x, y or k and everything follows). Other head options go through: yaw pitch roll jaw want look talk wind shade rim lit.
//     every pose: t (s, required), seed, flow 0..1 (the hem melts forward and sets), sway -1..1 (coat and ropes swing: give the speed of the move, 4-6 f late), frost 0..1 (on the reaching hand), dx, dy (px, shifts the reaching hand)
//     at: { headAt {x,y,k}, handL, handR (wrists), tipL, tipR (middle lobe), grip, hem, stumps: [{x,y,k}] }  L / R = SCREEN left / right.
//   pose       view      own numbers (all 0..1, all smooth, all default to the picture's held state)
//   door       DOORLOW   reach (0 = arm raised in the door, 1 = hangs a hair above her toes)
//   over       UNDER     lift (0 face down over hers, 1 face into the lens), curl (his lobes draw back)
//   cradle     CRADLE    finger (0 up at his chest, 1 = at the fist), close (the other lobes fold round the fist), jstump (true = Jakob's stump on the sleeve)
//   sit        CRADLE    give at.sit; rock -1..1 (finger and rim move together: +1 = rim 14 px down)
//   ear        EAR       hand: "shoulder" (8: give at.d8) | "hair" (9A), stroke 0..1 (from the brow back over the crown, the lobes stay on the hair). His arm goes BEHIND the person (in back), the hand comes over from the far side (in hands)
//   goOut      DOORGO    u (flows backwards from at.d to d1, the dark takes him, the eye flames last): clip it to the door opening
//   behindBed  KNOCK     creep (lobes come over the board one after the other), knock 0..1 (three slow knocks), feel (along the seam), leave (flows out left). No head; x, y = at.coat, k = 520
//   stand      FEET      close (the hand sinks and shuts over the feet, the head bows)
//   shadow     FEET      only his tall shadow (21): fall 0..1 = how far it has fallen over the bed; draw .front with the room's light
//   cave       CAVEWIDE  unfold (bent double -> straight as a church; the coat spreads and sets), bow (head bends down to the little man)
//   offer      CAVETWO   lift 0..1 (the hand rises with the candle), open 0..1 (lobes and thumb let go, stay open). He holds its lower end: D.hands, CANDLE, then D.hands again clipped by the path D.thumb.d (= his thumb lies in front)
//   top        TOP       all of him is in .hands (over the bed); arm 0..1 (1 = over her feet), turn deg (his head follows the bed)
//   deathHand(pose, { x, y (WRIST), ang (deg, where the lobes point: 0 right, 90 down), k (his hh), side 1 | -1 (thumb on the other flank), t, frost, arm: [[x,y]...] (px from the wrist back to where the arm leaves the frame; default a straight forearm 1.6 k) })
//     poses: over, curl, point, shield, rim, stroke, shoulder, knock, close, hold; mix them: to: "<pose>", u: 0..1.  -> { back, front, at: { wrist, tip, grip, tips } }; hold: back = the thumb, front = arm + hand: draw the held thing between them
//   wallArms({ t, u 0..1 (drops -> runs -> sets -> two arms -> hands), stretch 0..1, snap 0..1, frost, drop [0,0] (px the hands have travelled with the bed while stretching) }) -> { back (cracks, wet wall), front (arms + hands: draw AFTER the bed), at }
// Pure functions of (t, numbers). He never breathes, blinks or steps. Weight with head: door 247, cave 226, over 182, cradle 155 (jstump 165), the others under 160 KB. GD_GREY=1 = a grey head, for quick tests.
import * as GD from "../../legend-gd-look.mjs"; import * as GP from "../../legend-gd-plan.mjs"; import { logArm, logHand } from "../../limbs.mjs";
const HD = globalThis.process?.env?.GD_GREY ? null : await import("./gd-death-head.mjs").catch((e) => { if (e.code !== "ERR_MODULE_NOT_FOUND") throw e; return null; });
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
  const e = pts[N - 1], s = pts[0]; if (r) A.push([e[0] + nz[0] * nz[2] * r, e[1] + nz[1] * nz[2] * r]); const o = A.concat(B.reverse()); if (r0) o.push([s[0] - n0[0] * n0[2] * r0, s[1] - n0[1] * n0[2] * r0]); return o.reverse(); };   // the turning sense never flips: overlapping parts stay one shape
const poly = (d, fill, x = "") => `<path d="${d}" fill="${fill}"${x}/>`, line = (d, c, w, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round"${x}/>`;
// ---------- WAX: any number of parts melt into ONE shape: ink outside, base, one hard shadow, light strokes, a cold rim
export function wax(parts, o) {
  const id = uid("w"), k = o.k, lw = o.lw ?? lwOf(k), d = parts.map((p) => smooth(p)).join(""), sh = o.sh ?? [-0.034 * k, -0.026 * k], rm = o.rim === 0 ? 0 : (o.rimW ?? clamp(0.008 * k, 2, 5)), rd = o.rimDir ?? [1, 0.55];
  const u = (tr, a) => `<use href="#${id}"${tr ? ` transform="translate(${f(tr[0])} ${f(tr[1])})"` : ""} ${a}/>`;
  // wall: [y0, y1]: above y0 the shape lies ON the wall (thin soft ink, no rim, a flat shadow), below y1 it hangs free (full ink, cold rim); between them it slides over
  const ws = o.wall, gr = (n, a, b) => `<linearGradient id="${id}${n}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(ws[0])}" x2="0" y2="${f(ws[1])}">${a}${b}</linearGradient>`, so = (q, c, a = 1) => `<stop offset="${q}" stop-color="${c}" stop-opacity="${a}"/>`, soft = ws ? mix(E.ink, M.plasterD, 0.35) : "";
  if (ws) o = { ...o, rimC: `url(#${id}g)` };
  return `<defs><path id="${id}" d="${d}"/>${ws ? gr("g", so(0, o.shade ?? M.waxS), so(1, E.rimCold)) + gr("i", so(0, E.ink, 0), so(1, E.ink)) + gr("s", so(0.3, M.plasterD, 0.5), so(1.3, M.plasterD, 0)) : ""}<clipPath id="${id}c">${u(0, "")}</clipPath>${rm ? `<clipPath id="${id}r">${u([rd[0] * rm, rd[1] * rm], "")}</clipPath>` : ""}</defs>`
    + (ws ? u([14, 22], `fill="url(#${id}s)"`) + u(0, `fill="${soft}" stroke="${soft}" stroke-width="${f(lw * 0.9)}" stroke-linejoin="round"`) : "") + u(0, `fill="${ws ? soft : E.ink}" stroke="${ws ? `url(#${id}i)` : E.ink}" stroke-width="${f(lw * 2)}" stroke-linejoin="round"`) + `<g clip-path="url(#${id}c)">` + (rm ? u(0, `fill="${o.rimC ?? E.rimCold}"`) + `<g clip-path="url(#${id}r)">` : "") + u(0, `fill="${o.shade ?? M.waxS}"`) + u(sh, `fill="${o.fill ?? M.wax}"`) + (o.inner ?? "") + (rm ? "</g>" : "") + `</g>`;
}
// a drip hanging from (x, y): flared root, thin neck, a bulb
const drip = (x, y, len, w, fl = 1) => cw([[x - 1.25 * w * fl, y - 0.5 * w / fl], [x - 0.42 * w, y + 0.16 * len], [x - 0.3 * w, y + 0.55 * len], [x - 0.47 * w, y + len - 0.55 * w], [x, y + len], [x + 0.47 * w, y + len - 0.55 * w], [x + 0.3 * w, y + 0.55 * len], [x + 0.42 * w, y + 0.16 * len], [x + 1.25 * w * fl, y - 0.5 * w / fl]]);
// its life: grows, hangs, lets a drop fall, sets again (no pops). -> { g: length factor, fall: null | s }
const life = (seed, t) => { const T = 6.5 + 5 * hash(seed), ph = (((t / T + hash(seed + 3)) % 1) + 1) % 1; return { g: 0.45 + 0.55 * (ph < 0.72 ? ease(ph / 0.72) : 1 - ease((ph - 0.72) / 0.28)), fall: ph > 0.72 && (ph - 0.72) * T < 0.6 ? (ph - 0.72) * T : null }; };
const falling = (x, y, w, s, k) => { const r = w * 0.5 * (1 - (s / 0.6) ** 3), yy = y + 2.6 * k * s * s; return r < 0.6 ? "" : `<path d="M${P([x, yy - 2.4 * r])}Q${P([x + 1.3 * r, yy + r])} ${P([x, yy + r])}Q${P([x - 1.3 * r, yy + r])} ${P([x, yy - 2.4 * r])}Z" fill="${M.wax}" stroke="${E.ink}" stroke-width="3"/>`; };
// ---------- FROST on a hand or a wrist: ferns that creep up from the touch (the bed's frost is W's)
const fern = (x, y, a, l, seed) => { let d = `M${P([x, y])}`, px = x, py = y, an = a; const m = 10; for (let j = 1; j <= m; j++) { an += (hash(seed + j) - 0.5) * 0.4; const st = l / m; px += Math.cos(an) * st; py += Math.sin(an) * st; d += `L${P([px, py])}`; const q0 = l * 0.42 * Math.sin(Math.PI * (0.15 + 0.85 * (1 - j / m))); for (const g of [-1, 1]) { const q = q0 * (0.5 + 0.8 * hash(seed + j * 3 + g)); if (q < 3) continue; const b = an + g * 0.95, c = [Math.cos(b) * q, Math.sin(b) * q]; d += `l${P(c)}M${P([px, py])}`; if (q > 0.2 * l && j % 2) { const e = [px + c[0] * 0.5, py + c[1] * 0.5]; d += `m${P([c[0] * 0.5, c[1] * 0.5])}l${P([Math.cos(an) * q * 0.4, Math.sin(an) * q * 0.4])}M${P([px, py])}`; } } } return d; };
// ---------- THE HAND. Local units: 1 = wrist to the middle tip when open; x forward, y across (thumb on -y). lobe = [bx, by, angle, length, bend (deg, spread along it), w0, w1]
const HL = 0.66;   // hand length in hh
const HP = {
  over:     { p: [0.36, 0.30], th: [0.13, -0.10, -58, 0.44, 66, 0.12, 0.05], l: [[0.30, -0.095, -22, 0.62, 26, 0.13, 0.05], [0.33, 0.0, -3, 0.70, 8, 0.135, 0.052], [0.29, 0.10, 17, 0.62, -22, 0.125, 0.048]] },
  curl:     { p: [0.36, 0.29], th: [0.13, -0.10, -44, 0.40, 104, 0.12, 0.05], l: [[0.30, -0.09, -20, 0.52, 118, 0.13, 0.055], [0.33, 0.0, -4, 0.54, 124, 0.135, 0.058], [0.29, 0.09, 12, 0.48, 120, 0.125, 0.055]] },
  point:    { p: [0.37, 0.28], th: [0.13, -0.10, -44, 0.44, 66, 0.12, 0.056], l: [[0.31, -0.07, -4, 0.80, 9, 0.155, 0.056], [0.33, 0.03, 6, 0.21, 60, 0.15, 0.13], [0.27, 0.095, 6, 0.19, 50, 0.14, 0.12]] },
  roundFist: { p: [0.37, 0.29], th: [0.15, -0.10, -27, 0.70, 50, 0.12, 0.058], l: [[0.31, -0.06, -4, 0.60, 6, 0.15, 0.056], [0.32, 0.045, 31, 0.66, -46, 0.135, 0.062], [0.27, 0.10, 42, 0.60, -44, 0.13, 0.06]] },
  shield:   { p: [0.36, 0.30], th: [0.13, -0.11, -66, 0.42, 44, 0.12, 0.05], l: [[0.30, -0.09, -12, 0.64, 60, 0.13, 0.05], [0.33, 0.0, 0, 0.70, 66, 0.135, 0.052], [0.29, 0.095, 10, 0.62, 70, 0.125, 0.05]] },
  rim:      { p: [0.36, 0.28], th: [0.13, -0.10, -40, 0.38, 60, 0.115, 0.05], l: [[0.31, -0.08, -10, 0.60, 44, 0.13, 0.05], [0.33, 0.01, 4, 0.60, 74, 0.13, 0.054], [0.29, 0.09, 14, 0.52, 84, 0.12, 0.05]] },
  stroke:   { p: [0.37, 0.29], th: [0.13, -0.10, -50, 0.40, 40, 0.12, 0.05], l: [[0.31, -0.09, -9, 0.62, 20, 0.13, 0.052], [0.33, 0.0, 1, 0.68, 22, 0.135, 0.054], [0.29, 0.095, 11, 0.62, 22, 0.125, 0.05]] },
  shoulder: { p: [0.36, 0.33], th: [0.13, -0.12, -70, 0.46, 58, 0.125, 0.052], l: [[0.29, -0.11, -20, 0.60, 14, 0.14, 0.055], [0.33, 0.0, -2, 0.68, 4, 0.145, 0.056], [0.29, 0.11, 15, 0.62, -8, 0.135, 0.054]] },
  knock:    { p: [0.38, 0.29], th: [0.13, -0.10, -30, 0.36, 92, 0.12, 0.055], l: [[0.32, -0.085, -6, 0.44, 112, 0.14, 0.07], [0.34, 0.005, 2, 0.46, 116, 0.145, 0.072], [0.30, 0.09, 10, 0.42, 118, 0.13, 0.068]] },
  close:    { p: [0.36, 0.32], th: [0.12, -0.12, -72, 0.56, 104, 0.125, 0.056], l: [[0.30, -0.10, -24, 0.60, 44, 0.14, 0.058], [0.33, 0.0, 2, 0.62, -6, 0.145, 0.06], [0.29, 0.11, 32, 0.62, -66, 0.135, 0.056]] },
  hold:     { p: [0.36, 0.34], th: [0.22, -0.14, -34, 0.44, 22, 0.13, 0.066], l: [[0.30, -0.115, -4, 0.38, 58, 0.15, 0.074], [0.32, 0.0, 2, 0.39, 54, 0.155, 0.076], [0.28, 0.115, 8, 0.35, 48, 0.145, 0.07]] },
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
const rings = (pts, ws, us, k, seed, lip = M.waxL) => us.map((u, i) => { const c = at(pts, u), c2 = at(pts, u + 0.02), l = Math.hypot(c2[0] - c[0], c2[1] - c[1]) || 1, tx = (c2[0] - c[0]) / l, ty = (c2[1] - c[1]) / l, h = wAt(ws, u) / 2, sg = -clamp((-tx * 0.9 + ty * 0.5) * 4, -1, 1), a = 0.98 * sg, b = (0.25 - 0.5 * hash(seed + i * 3)) * sg, Q = (v, e) => [c[0] - ty * h * v + tx * e * h, c[1] + tx * h * v + ty * e * h]; return poly(smooth([Q(a, -0.06), Q((a + b) / 2, 0.2), Q(b, 0.1), Q((a + b) / 2, 0.27), Q(a, 0.08)]), M.waxD, ' opacity=".85"') + line(smooth([Q(a * 0.8, 0.13), Q((a * 0.8 + b) / 2, 0.33), Q(b * 1.1, 0.22)], false), lip, 0.008 * k); }).join("");
// ---------- A LIMB: arm + hand as ONE piece of wax. pts: shoulder ... wrist (3-4 points, px), w: width profile in hh, h: hand options (ang, pose, side ...). split: thumb goes to `top` (something is held between)
function limb(o) {
  if (o.aim && o.h) { const n = o.pts.length - 1, w = o.pts[n], g = handGeo({ x: w[0], y: w[1], k: o.k, t: o.t ?? 0, ...o.h, g: [1, 1, 1, 1] }), q = o.aimAt === "grip" ? g.grip : g.tips[o.aimAt ?? 2], d = [o.aim[0] - q[0], o.aim[1] - q[1]]; o = { ...o, pts: o.pts.map((c, i) => { const v = [0, 0.12, 0.5, 1][Math.max(0, 3 - (n - i))]; return i === n ? [c[0] + d[0], c[1] + d[1]] : i === 0 ? c : [c[0] + d[0] * v, c[1] + d[1] * v]; }) }; }
  const { k, t = 0, seed = 1 } = o, C = curve(o.pts, 15), ws = (o.w ?? [0.27, 0.215, 0.2, 0.225, 0.185, 0.15, 0.125]).map((v) => v * k), W0 = o.pts[o.pts.length - 1], parts = [tube(C, ws, 0.2, o.cap ?? 0)];
  const H = o.h ? handGeo({ x: W0[0], y: W0[1], k, t, ...o.h }) : null; let fall = "", inner = "";
  if (H) { parts.push(H.palm, ...H.L.filter((_, i) => (o.h.g?.[i + 1] ?? 1) > 0.02).map((l) => l.p)); if (!o.split && (o.h.g?.[0] ?? 1) > 0.02) parts.push(H.T.p); }
  // drips off the underside
  const nd = o.drips ?? 6, from = o.dripFrom ?? 0.3; for (let i = 0; i < nd; i++) { const u = lerp(from, 0.97, (i + 0.2 + 0.6 * hash(seed + i)) / nd), c = at(o.pts, u), c2 = at(o.pts, u + 0.02), w = wAt(ws, u) / 2, dx = c2[0] - c[0], dy = c2[1] - c[1], l = Math.hypot(dx, dy) || 1, fl = clamp(dx / l * 4, -1, 1), flat = Math.abs(dx / l), fq = i % 3 ? seg(flat, 0.3, 0.55) : 1, nx = -dy / l * fl, ny = dx / l * fl, li = life(seed * 7 + i, t), big = hash(seed + i * 5), len = (lerp(0.2, 0.09, flat) + 0.32 * big * big) * k * li.g * (o.dripL ?? 1) * fq, dw = (0.028 + 0.026 * hash(seed + i * 9)) * k * lerp(0.8, 1, flat) * fq, x = c[0] + nx * w * lerp(1.0, 0.8, flat), y = c[1] + ny * w * lerp(0.6, 0.8, flat); if (fq < 0.03) continue; parts.push(drip(x, y, len, dw, lerp(0.5, 1, seg(flat, 0.35, 0.6)))); if (li.fall !== null) fall += falling(x, y + len, dw, li.fall, k); }
  // marks: a long broken light stroke on the lit side, runs of set wax, folds in the elbow
  const off = (u, q) => { const c = at(o.pts, u), c2 = at(o.pts, Math.min(1, u + 0.01)), c1 = at(o.pts, Math.max(0, u - 0.01)), l = Math.hypot(c2[0] - c1[0], c2[1] - c1[1]) || 1, w = wAt(ws, u) / 2 * q; let nx = -(c2[1] - c1[1]) / l, ny = (c2[0] - c1[0]) / l; const sg = -clamp((nx * 0.8 + ny * 0.6) * 4, -1, 1); nx *= sg; ny *= sg; return [c[0] + nx * w, c[1] + ny * w]; };
  for (const [a, b, q, w] of [[0.1, 0.34, 0.5, 0.02], [0.42, 0.5, 0.52, 0.014], [0.56, 0.86, 0.46, 0.018], [0.66, 0.74, 0.1, 0.012]]) inner += line(smooth([off(a, q), off((a + b) / 2, q * 1.08), off(b, q)], false), M.waxL, w * k);
  for (let i = 0; i < (o.runs ?? 5); i++) { const u = 0.12 + 0.8 * (i + hash(seed + i * 11)) / (o.runs ?? 5), q = -0.1 - 0.6 * hash(seed + i * 13), p = off(u, q), l = (0.06 + 0.1 * hash(seed + i * 17)) * k, w = 0.014 * k; inner += poly(smooth([[p[0] - w * 0.6, p[1]], [p[0] - w * 0.5, p[1] + l * 0.6], [p[0] - w, p[1] + l], [p[0], p[1] + l + w], [p[0] + w, p[1] + l], [p[0] + w * 0.5, p[1] + l * 0.6], [p[0] + w * 0.6, p[1]]]), i % 2 ? M.waxD : M.waxL, ` opacity="${i % 2 ? 0.75 : 0.9}"`); }
  const eu = o.elbow ?? 0.5; inner += rings(o.pts, ws, [eu - 0.05, eu, eu + 0.055], k, seed);
  if (H) inner += handMarks(H, k, o.h.lit ?? -1);
  let ice = ""; if (H && o.frost) { const fr = clamp(o.frost), b = o.h.ang + 180, sd = o.h.side ?? 1; let d = ""; for (const [x, y, da, l] of [[0.2, 0.1, -10, 0.38], [0.16, -0.06, 10, 0.46], [0.3, -0.12, 156, 0.2], [0.32, 0.06, 190, 0.24]]) d += fern(...H.W(x, y), (b + da * sd) * D2R, l * k * fr, seed + l * 90); inner += line(d, E.frostL, 0.0036 * k, ' stroke-opacity=".92"'); ice = line(fern(...H.W(0.06, -0.085), (b + 32 * sd) * D2R, 0.1 * k * fr, seed + 5) + fern(...H.W(0.02, 0.08), (b - 30 * sd) * D2R, 0.09 * k * fr, seed + 6), E.frost, 0.0045 * k); }
  let s = wax(parts, { k, ...o.paint, inner }), top = "";
  if (H && o.split) top = wax([H.T.p], { k, ...o.paint });
  if (o.owner) { const e = Math.round(eu * 14); logArm({ owner: o.owner, shoulder: C[0], elbow: C[e], wrist: W0, k: 1, headH: k, headW: 0.7 * k, handLen: HL * k, sleeveW: ws[0], cuff: W0, glove: W0, side: true, creature: true, edge: o.edge, fore: o.fore ?? 0.8, deep: true, holding: !!o.holds, under: o.under }); if (H) logHand({ owner: o.owner, wrist: W0, tip: H.tip, grip: H.grip, pose: typeof o.h.pose === "string" ? o.h.pose : "over", headH: k, big: true, creature: true, holds: o.holds, touch: o.touch, reach: o.reach }); }
  if (o.joint) s += poly(smooth(tube([L2(at(o.pts, 0), at(o.pts, 0.3), -0.7), at(o.pts, 0), at(o.pts, 0.35)], [ws[0] * 0.84, ws[0] * 0.84, ws[1] * 0.7], 0)), M.wax);
  return { s: s + ice + fall, top, H, wrist: W0, C, ws };
}
// ---------- THE COAT: burnt wicks in hanging ropes and layers, melted together. A layer hangs from curve a down to curve b.
const swing = (p, t, a) => [p[0] + a * Math.sin(t * 0.62 + p[1] * 0.0045 + p[0] * 0.002), p[1] + a * 0.45 * Math.sin(t * 0.5 - p[0] * 0.005)];
function layer(o) {
  const { a, b, n: N, w, k, t, seed = 1, sway = 0 } = o, lw = lwOf(k), q = o.q; let s = "";
  const under = curve(a, 9).concat(curve(b, 9).map((p, i) => L2(at(a, i / 8), p, 0.86)).reverse()); s += poly(smooth(under, true, 0.8), M.coatD, ` stroke="${E.ink}" stroke-width="${f(lw)}"`);
  const order = Array.from({ length: N }, (_, i) => i).sort((x, y) => hash(seed + x * 1.31) - hash(seed + y * 1.31)); s += `<g stroke="${E.ink}" stroke-width="${f(lw * 0.55)}" stroke-linejoin="round">`;
  for (const i of order) {
    const h = (j) => hash(seed * 3.1 + i * 7.7 + j), u = clamp((i + 0.5 + (h(1) - 0.5) * 0.9) / N), uc = clamp((Math.floor((i + 0.5) / 4) * 4 + 2) / N), A = at(a, u), B0 = at(b, lerp(u, uc, 0.5 * (o.clump ?? 1))), len = 0.62 + 0.52 * h(2), B2 = L2(A, B0, len), B1 = [B2[0] + (h(14) - 0.5) * w * 1.3, B2[1]], L = Math.hypot(B1[0] - A[0], B1[1] - A[1]); if (o.gap && u > o.gap[0] && u < o.gap[1]) continue;
    const sw = (Math.sin(t * 0.75 + u * 4 + h(3) * 1.2) * 0.018 + sway * 0.13) * L, bow = (o.bow ?? 0.06) * L * (u < (o.mid ?? 0.5) ? -1 : 1) + (h(4) - 0.5) * 0.1 * L, B = [B1[0] + sw, B1[1]], m1 = L2(A, B1, 0.36), m2 = L2(A, B1, 0.7), c = [A, [m1[0] + bow + sw * 0.15, m1[1]], [m2[0] + bow * 0.7 + sw * 0.5, m2[1]], B], ww = w * (0.42 + 1.05 * h(5) ** 1.4);
    const kind = h(6), lit = clamp((o.lit ? o.lit(u) : 0.5) + (h(7) - 0.5) * 0.5), col = mix(M.coatD, lit > 0.5 ? M.wick : M.coat, 0.35 + 0.65 * Math.round(lit * 4) / 4);
    const nib = h(8) < 0.4;   // some end in a hanging drop of black wax
    s += poly(smooth(tube((nib ? [0, 0.35, 0.74, 0.95, 1] : [0, 0.3, 0.68, 1]).map((v) => at(c, v)), (nib ? [0.8, 1.14, 0.42, 0.44, 0.4] : [0.8, 1.14, 0.8, 0.2 + 0.7 * h(8) - 0.1]).map((v) => v * ww), 0.9)), col);
    if (kind < 0.36) { let d = ""; const m = 6 + Math.floor(h(12) * 6); for (let j = 1; j < m; j++) { const v = j / m, p = at(c, v), hw = ww * wAt([0.8, 1.12, 0.95, 0.62, 0.4], v) * 0.34; d += `M${P([p[0] - hw, p[1] + hw * 0.7])}l${P([hw * 2, -hw * 1.4])}`; } s += line(d, lit > 0.45 ? M.wickL : M.coatL, ww * 0.13, ` stroke-opacity=".85"`); }   // a twisted cord
    else if (kind < 0.86) { const e = -0.24 * ww, z = 0.35 + 0.5 * h(9); s += line(smooth([0.08, z * 0.5, z].map((v) => { const p = at(c, v); return [p[0] + e, p[1]]; }), false), lit > 0.62 ? M.wickL : M.coatL, ww * (0.09 + 0.09 * h(10))); }   // a run of set black wax
    if (kind > 0.93 && ww > w * 0.7) s += poly(smooth(tube([0.78, 0.9, 1, 1.05].map((v) => v > 1 ? [B[0], B[1] + ww * 0.7] : at(c, v)), [ww * 0.5, ww * 0.72, ww * 0.5, ww * 0.34], 1, 0.7)), M.waxS);   // dipped once in tallow
    if (o.gold && h(13) < o.gold) s += line(smooth([0.35, 0.6, 0.86].map((v) => { const p = at(c, v); return [p[0] + ww * 0.36 * (1.3 - v * 0.6), p[1]]; }), false), E.rimGold, clamp(0.006 * k, 1.6, 3.2), ' stroke-opacity=".8"');   // the lamp's thin edge
    if (o.rim && lit > 0.35 && h(11) < o.rim) s += line(smooth([0.02, 0.2, 0.42].map((v) => { const p = at(c, v); return [p[0] + (o.rimS ?? -1) * ww * 0.46, p[1]]; }), false), E.rimCold, clamp(0.006 * k, 1.6, 3.4));
  }
  return s + "</g>";
}
// a mantle of black wax that has run over the wicks and set: one smooth shape, its lower edge hangs in tongues
function melt(o) { const { a, b, k, t, seed = 1, sway = 0 } = o, N = o.n ?? 9, fr = o.fr ?? 0.3, up = curve(a, 9), dn = curve(b, 9).map((p, i) => L2(up[i], p, fr * (0.75 + 0.5 * hash(seed + i)))), parts = [cw(up.concat(dn.slice().reverse())), tube(up, [0.05 * k, 0.07 * k, 0.05 * k], 1, 1), tube(dn, [0.05 * k, 0.08 * k, 0.05 * k], 1, 1)]; let inner = "";
  for (let i = 0; i < N; i++) { const h = (j) => hash(seed * 2.3 + i * 5.1 + j), u = clamp((i + 0.5 + (h(0) - 0.5) * 0.7) / N), A = L2(at(a, u), at(b, u), fr * 0.55), B0 = at(b, u), v = fr + (0.12 + 0.62 * h(1) ** 1.5) * (1 - fr), B = L2(at(a, u), B0, v), l = Math.hypot(B[0] - A[0], B[1] - A[1]), sw = (Math.sin(t * 0.7 + u * 4) * 0.012 + sway * 0.08) * l, w = (0.07 + 0.09 * h(2)) * k, m = [lerp(A[0], B[0], 0.5) + (h(3) - 0.5) * 0.2 * l, lerp(A[1], B[1], 0.5)], c = [A, m, [B[0] + sw, B[1]]];
    parts.push(tube([0, 0.3, 0.62, 0.9, 1].map((q) => at(c, q)), [w * 1.5, w * 1.05, w * 0.62, w * 0.66, w * 0.6], 1, 0.8)); inner += line(smooth([0.12, 0.45, 0.8].map((q) => { const p = at(c, q); return [p[0] - w * 0.2, p[1]]; }), false), h(4) < 0.5 ? M.wickL : M.coatL, 0.013 * k); if (h(5) < 0.3) inner += line(smooth([0.0, 0.2, 0.4].map((q) => { const p = at(c, q); return [p[0] + w * 0.5, p[1]]; }), false), M.coatD, 0.016 * k); }
  return wax(parts, { k, lw: lwOf(k) * 0.8, fill: o.lit === 0 ? M.coat : mix(M.coat, M.wick, 0.6), shade: M.coatD, sh: [-0.022 * k, -0.018 * k], inner, rim: o.rim, rimW: o.rimW ?? clamp(0.007 * k, 2, 4), rimDir: o.rimDir }); }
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
function hem(pts, dir, flow, o) { const { k, t, seed = 1 } = o, parts = [tube(curve(pts, 12).map((p, i) => [p[0], p[1] - (0.05 + 0.05 * hash(seed + i)) * k]), [0.13 * k, 0.2 * k, 0.15 * k, 0.2 * k, 0.12 * k], 1, 1)], N = o.n ?? 8; let inner = "", drops = "";
  for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, p = at(pts, u), g = seg(flow * 1.35 - 0.35 * hash(seed + i * 3), 0, 1), l = (0.1 + 0.2 * hash(seed + i) + 0.62 * g * (0.25 + 0.95 * hash(seed + i * 5) ** 2)) * k * (o.len ?? 1), sp = (u - 0.5) * 2.2 + (hash(seed + i * 19) - 0.5) * 0.7, d = [dir[0] + sp, dir[1]], q = Math.hypot(...d) || 1, e = [p[0] + d[0] / q * l, p[1] + d[1] / q * l * 0.42], m = L2(p, e, 0.5), w = (0.07 + 0.13 * hash(seed + i * 7)) * k; parts.push(tube(curve([[p[0], p[1] - 0.05 * k], m, e], 5), [w * 1.7, w * 0.85, w * 0.62, w * 0.75], 1, 0.6)); inner += line(smooth([L2(p, m, 0.4), m, L2(m, e, 0.8)].map((c) => [c[0] - w * 0.14, c[1] - w * 0.12]), false), M.wickL, 0.012 * k); if (hash(seed + i * 13) < 0.45) drops += `<ellipse cx="${f(e[0] + w * 0.9)}" cy="${f(e[1] + w * 0.2)}" rx="${f(w * 0.36)}" ry="${f(w * 0.12)}" fill="${M.wax}" stroke="${E.ink}" stroke-width="3"/>`; }
  return drops + wax(parts, { k, fill: M.coat, shade: M.coatD, sh: [-0.02 * k, -0.03 * k], inner, rimW: 3 }); }
// file weight only: absolute paths -> relative ones (D1's traced shapes shrink to half), the picture stays the same
const thin = (p, e) => { if (p.length < 4) return p; const keep = new Uint8Array(p.length), st = [[0, p.length - 1]]; keep[0] = keep[p.length - 1] = 1; while (st.length) { const [a, b] = st.pop(); if (b - a < 2) continue; const dx = p[b][0] - p[a][0], dy = p[b][1] - p[a][1], l = Math.hypot(dx, dy); let m = 0, q = a; for (let i = a + 1; i < b; i++) { const d = l > 0.01 ? Math.abs((p[i][0] - p[a][0]) * dy - (p[i][1] - p[a][1]) * dx) / l : Math.hypot(p[i][0] - p[a][0], p[i][1] - p[a][1]); if (d > m) { m = d; q = i; } } if (m > e) { keep[q] = 1; st.push([a, q], [q, b]); } } return p.filter((_, i) => keep[i]); };
const poly2 = (d, e) => { let o = ""; for (const [, a, z] of d.matchAll(/M([^MZz]*)([Zz]?)/g)) { const [h, ...r] = a.split("l"), v = h.match(/-?\d*\.?\d+/g).map(Number); let x = v[0], y = v[1]; const p = [[x, y]]; for (const q of [v.slice(2), ...r.map((c) => (c.match(/-?\d*\.?\d+/g) ?? []).map(Number))]) for (let i = 0; i + 1 < q.length; i += 2) { x += q[i]; y += q[i + 1]; p.push([x, y]); } const t = thin(p, e); if (t.length < 2) continue; let cx = f(t[0][0]), cy = f(t[0][1]); const n = []; for (const c of t.slice(1)) { const dx = Math.round((c[0] - cx) * 10) / 10, dy = Math.round((c[1] - cy) * 10) / 10; n.push(dx, dy); cx += dx; cy += dy; } o += `M${join([f(t[0][0]), f(t[0][1])])}l${join(n)}${z ? "z" : ""}`; } return o; };
const slim = (svg, e = 0.4) => svg.replace(/ d="([^"]*)"/g, (m, d) => { if (/^M[-\d.,\s]*l[MlZz\d.,\s-]*$/.test(d)) return ` d="${poly2(d, e)}"`; if (/[a-yAHVST]/.test(d.replace(/e-?\d+/g, "")) ) return m; let cx = 0, cy = 0, sx = 0, sy = 0, o = "", last = ""; for (const [, c, a] of d.matchAll(/([MLCQZz])([^MLCQZz]*)/g)) { if (c === "Z" || c === "z") { o += "z"; cx = sx; cy = sy; last = "z"; continue; } const v = (a.match(/-?\d*\.?\d+/g) ?? []).map(Number), st = { M: 2, L: 2, C: 6, Q: 4 }[c]; for (let i = 0; i + st <= v.length; i += st) { if (c === "M" && i === 0) { cx = f(v[0]); cy = f(v[1]); sx = cx; sy = cy; o += `M${join([cx, cy])}`; last = "M"; continue; } const cc = c === "M" ? "l" : c.toLowerCase(), r = []; for (let j = 0; j < st; j += 2) r.push(v[i + j] - cx, v[i + j + 1] - cy); const q = join(r); o += (last === cc ? (q[0] === "-" ? "" : " ") : cc) + q; last = cc; cx += Math.round(r[st - 2] * 10) / 10; cy += Math.round(r[st - 1] * 10) / 10; } } return ` d="${o}"`; });
const twin = (svg) => svg.replace(/<path d="([^"]{60,})"([^>]*)\/><clipPath id="([^"]*)"><path d="\1"\/><\/clipPath>/g, (m, d, a, id) => `<path id="${id}p" d="${d}"${a}/><clipPath id="${id}"><use href="#${id}p"/></clipPath>`);
const slimAll = (h) => ({ ...h, back: slim(h.back ?? ""), front: twin(slim(h.front ?? "")), smoke: slim(h.smoke ?? ""), light: slim(h.light ?? "") });
// ---------- head and stumps: D1's, a grey stand-in until they land
const headOf = (o) => { if (HD?.deathHead) return slimAll(HD.deathHead(o)); const k = o.k, r = o.roll ?? 0, R = (x, y) => { const a = r * D2R; return [o.x + (x * Math.cos(a) - y * Math.sin(a)) * k, o.y + (x * Math.sin(a) + y * Math.cos(a)) * k]; }, y = Math.sin((o.yaw ?? 0) * D2R) * 0.12; return { back: "", front: `<g stroke="${E.ink}" stroke-width="${f(lwOf(k))}">` + poly(smooth([[-0.3, -0.48], [0.3, -0.48], [0.31, -0.1], [0.2, 0.2], [0.12, 0.5], [-0.1, 0.5], [-0.2, 0.2], [-0.31, -0.1]].map((p) => R(...p))), "#a09c94") + poly(smooth([[-0.17 + y, -0.14], [-0.06 + y, -0.14], [-0.06 + y, 0], [-0.17 + y, 0]].map((p) => R(...p))), "#222") + poly(smooth([[0.06 + y, -0.08], [0.18 + y, -0.08], [0.18 + y, 0.06], [0.06 + y, 0.06]].map((p) => R(...p))), "#222") + poly(smooth([[-0.09 + y, 0.14], [0.1 + y, 0.14], [0.07 + y, 0.42], [-0.06 + y, 0.42]].map((p) => R(...p))), "#222") + "</g>", smoke: "", light: "", at: { neckTop: R(-Math.sin((o.yaw ?? 0) * D2R) * 0.2, 0.05), crown: R(0, -0.5), chin: R(0, 0.5) } }; };
const FACES = ["oldman", "bride", "soldier", "woman", "youth", "granny"];
const stumpOf = (o) => { if (HD?.stump) { const s = HD.stump(o); return slimAll(typeof s === "string" ? { front: s } : s); } const h = o.k; return { front: poly(smooth([[o.x - 0.3 * h, o.y - 0.45 * h], [o.x + 0.3 * h, o.y - 0.45 * h], [o.x + 0.32 * h, o.y + 0.3 * h], [o.x, o.y + 0.5 * h], [o.x - 0.32 * h, o.y + 0.3 * h]]), M.stump, ` stroke="${E.ink}" stroke-width="4"`), smoke: "", light: "" }; };

// ---------- ONE FIGURE = a list of things in painter's order, written in the plan's px (A = the anchor they were written at), carried to st.x, st.y, st.k
//   z "back" | "front" | "hands"; every point waves slowly (the shoulders are a slow wave, he never breathes)
function figure(A, st, items, extra = {}) {
  const k = st.k, s = k / A.k, t = st.t ?? 0, sway = st.sway ?? 0, sk = extra.sink, T = (p) => [st.x + (p[0] - A.x) * s, st.y + (p[1] + (sk ? sk[2] * clamp((sk[0] - p[1]) / (sk[0] - sk[1])) : 0) - A.y) * s], wv = (p, a = 1) => swing(T(p), t, a * 0.014 * k), R = { back: "", front: "", hands: "", smoke: "", light: "" }, AT = { stumps: [] };
  const hd = extra.head ?? {}, hx = T([hd.x ?? A.x, hd.y ?? A.y]), hk = k * (hd.kk ?? 1), { x: _1, y: _2, k: _3, kk: _4, ...hrest } = hd, H = extra.noHead ? null : headOf({ yaw: 0, pitch: 0, roll: 0, jaw: 0.3, want: 0.4, look: [0, 0], ...hrest, ...pickHead(st, hrest), x: hx[0], y: hx[1], k: hk, t, seed: st.seed ?? 1 }); if (H) AT.headAt = { x: hx[0], y: hx[1], k: hk };
  let ci = 0;
  for (const o of items) { if (!o) continue; const z = o.z ?? "back", seed = (o.seed ?? 1) + (st.seed ?? 1) * 0.37; let out = "";
    if (o.layer) out = layer({ ...o, a: o.a.map((p) => wv(p, o.wave ?? 1)), b: o.b.map((p) => wv(p, (o.wave ?? 1) * 1.8)), w: o.w * s, k, t, seed, sway: sway + (o.sway ?? 0) });
    else if (o.melt) out = melt({ ...o, a: o.a.map((p) => wv(p)), b: o.b.map((p) => wv(p, 1.6)), k, t, seed, sway: sway });
    else if (o.mass) out = poly(smooth(o.mass.map((p) => wv(p, o.wave ?? 1))), o.fill ?? M.coatD, ` stroke="${E.ink}" stroke-width="${f(lwOf(k))}"`);
    else if (o.head) { R.back += o.headBack === false ? "" : ""; out = (H.back ?? "") + H.front; R.smoke += H.smoke ?? ""; R.light += H.light ?? ""; }
    else if (o.neck) { const pts = o.neck.map((p) => wv(p, 0.7)); if (H && o.join !== 0) pts.push(H.at?.neckTop ?? hx); out = neck(pts, H?.at?.neckR ? [...o.w.slice(0, -1), Math.max(o.w[o.w.length - 1] * 0.8, 2 * H.at.neckR / k)] : o.w, k, t, seed, o); }
    else if (o.limb) { if (o.who === null) { out = limb({ ...o, pts: o.limb.map((p) => wv(p, 0.5)), k, t, seed }).s; R[z] += out; continue; } const pts = o.limb.map((p, i) => i === o.limb.length - 1 ? T(p) : wv(p, 1 - i / o.limb.length)); if (o.h && !o.fixed) { pts[pts.length - 1][0] += st.dx ?? 0; pts[pts.length - 1][1] += st.dy ?? 0; } const l = limb({ ...o, pts, k, t, seed, aim: o.aim ? T(o.aim).map((v, i) => v + ((i ? st.dy : st.dx) ?? 0)) : null, frost: o.reach ? st.frost ?? o.frost ?? 0 : o.frost, owner: "death." + (o.who === "back" ? "L0" : o.who) }); out = l.s; if (l.top) R.back += l.top; if (o.thumb && l.H) R.thumb = { d: smooth(tube(l.H.T.c.map((p) => l.H.W(...p)), [0.155, 0.15, 0.13, 0.12, 0.1].map((v) => v * l.H.U + 2 * lwOf(k)), 1)), tip: l.H.T.tip }; if (l.H) { AT["hand" + o.who] = l.wrist; AT["tip" + o.who] = l.H.tip; if (o.reach) AT.grip = l.H.grip; } }
    else if (o.candles) { for (const [u, h0, r, dy = 0] of o.candles) { const h = h0 * (extra.short ?? 1); const p = wv(at(o.on, u)), c = candle(p[0], p[1] + dy * s, h * s, r + 3 * sway, seed + ci, t, k); out += c.s; if (o.smoke !== 0) R.smoke += smokeRibbon(c.top[0], c.top[1] - 2, (h * (2.2 + 1.4 * hash(ci * 3.3))) * s, h * 0.2 * s, ci + 1, t, st.wind ?? 0) + (h0 > 50 ? smokeRibbon(c.top[0], c.top[1] - 2, (h * (1.5 + hash(ci * 5.3))) * s, h * 0.13 * s, ci + 31, t, st.wind ?? 0) : ""); ci++; } }
    else if (o.stumps) { o.stumps.forEach(([x, y, kk, face], i) => { const p = wv([x, y], 1.3), q = stumpOf({ x: p[0], y: p[1], k: kk * s, face: face ?? FACES[i % 6], lit: o.lit ?? 0.6, glow: 0, t, seed: seed + i }); out += (q.back ?? "") + q.front; R.smoke += q.smoke ?? ""; R.light += q.light ?? ""; AT.stumps.push({ x: p[0], y: p[1], k: kk * s }); }); }
    else if (o.rope) out = o.rope.map(([a, b, sag, w], i) => rope(wv(a), wv(b), sag * s, w * s, k, t, seed + i, sway * 0.5, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) * 1.25 / w))).join("");
    else if (o.curtain) { const N = o.n ?? 9, parts = [], c0 = o.curtain.map((p) => wv(p)); parts.push(tube(curve(c0, 9), [o.w * s, o.w * 1.3 * s, o.w * s], 1, 1)); for (let i = 0; i < N; i++) { const p = at(c0, (i + 0.5) / N), li = life(seed + i * 3, t); parts.push(drip(p[0], p[1], o.len * s * (0.35 + 0.8 * hash(seed + i)) * (0.8 + 0.2 * li.g), (0.03 + 0.025 * hash(seed + i * 5)) * k)); if (li.fall !== null && hash(seed + i * 9) < 0.4) out += falling(p[0], p[1] + o.len * s * 0.8, 0.04 * k, li.fall, k); } out = wax(parts, { k, sh: [-0.014 * k, -0.02 * k], fill: M.waxS, shade: M.waxD, rim: 0 }) + out; }
    else if (o.hem) { const pts = o.hem.map((p) => wv(p, 0.4)); out = hem(pts, o.dir ?? [-0.3, 1], st.flow ?? o.flow ?? 0.4, { k, t, seed, n: o.n, len: o.len }); AT.hem = T(o.hem[Math.floor(o.hem.length / 2)]); }
    else if (o.raw) out = o.raw({ T, wv, k, s, t, H });
    if (globalThis.__SZ) { const q = Object.keys(o).find((c) => ["layer", "melt", "mass", "head", "neck", "limb", "candles", "stumps", "rope", "curtain", "hem", "raw"].includes(c)); __SZ[q] = (__SZ[q] ?? 0) + out.length; }
    R[z] += out;
  }
  return { ...R, at: AT, head: H };
}
const HK = ["yaw", "pitch", "roll", "jaw", "want", "look", "talk", "wind", "shade", "rim", "lit"], pickHead = (st, own) => Object.fromEntries(HK.filter((q) => st[q] !== undefined && !(own._own ?? []).includes(q)).map((q) => [q, st[q]]));
// o.dark 0..1: the neck lies in the shade of the hump; o.tongues [[u, length in hh, w in hh]]: wax that has run from its underside down over the wicks
function neck(pts, w, k, t, seed, o = {}) { const C = curve(pts, 13), ws = w.map((v) => v * k), parts = [tube(C, ws, 0.3)]; const lip = o.dark ? mix(M.wax, M.waxD, o.dark) : M.waxL; let inner = ""; inner += rings(pts, ws, [0.1, 0.2, 0.29, 0.38, 0.47, 0.55, 0.63, 0.71, 0.79, 0.87], k, seed, lip) + (o.dark ? "" : rings(pts, ws, [0.25, 0.43, 0.59, 0.75], k, seed + 9)); if (o.dark) for (const [a, b] of [[0.42, 0.66], [0.7, 0.8]]) inner += line(smooth([a, (a + b) / 2, b].map((u) => { const c = at(pts, u); return [c[0], c[1] - wAt(ws, u) * 0.3]; }), false), lip, 0.014 * k); for (let i = 0; i < 5; i++) { const u = 0.2 + i * 0.14, c = at(pts, u), h = wAt(ws, u) / 2, x = c[0] + (hash(seed + i) - 0.5) * h, y = c[1] - h * (0.75 - 0.5 * hash(seed + i * 7)); inner += line(`M${P([x, y])}l${P([0.012 * k, 0.05 * k])}l${P([-0.018 * k, 0.035 * k])}M${P([x + 0.012 * k, y + 0.05 * k])}l${P([0.03 * k, 0.02 * k])}`, M.waxD, 0.006 * k); }
  for (let i = 0; i < 6; i++) { const u = 0.1 + i * 0.15, c = at(pts, u), li = life(seed + i, t); parts.push(drip(c[0], c[1] + wAt(ws, u) * 0.4, (0.08 + 0.22 * hash(seed + i * 5)) * k * li.g, (0.032 + 0.025 * hash(seed + i)) * k)); }
  for (const [i, [u, l, tw, dx = 0]] of (o.tongues ?? []).entries()) { const c = at(pts, u), x = c[0], y = c[1] + wAt(ws, u) * 0.36, li = life(seed + 40 + i, t), L = l * k * (0.94 + 0.06 * li.g), W = tw * k, m = [0, 0.16, 0.4, 0.7, 0.9, 1].map((v) => [x + dx * k * v + Math.sin(v * 5 + i * 2) * 0.018 * k, y + L * v]); parts.push(tube(m, [W * 2.2, W * 1.15, W * 0.8, W * 0.62, W * 0.86, W * 0.7], 1, 0.5)); inner += line(smooth([m[1], m[2], m[3]].map((p) => [p[0] - W * 0.2, p[1]]), false), lip, 0.011 * k); }
  { const e = pts[pts.length - 1], q = at(pts, 0.74), r = at(pts, 0.86), w2 = ws[ws.length - 1]; inner += poly(smooth(tube([[lerp(q[0], r[0], 0.6), lerp(q[1], r[1], 0.6)], r, e], [w2 * 0.6, w2 * 1.15, w2 * 1.4], 1, 0.8)), M.waxD, ' opacity=".5"'); }   // the head's own shadow
  return wax(parts, { k, sh: [-0.02 * k, -0.075 * k], inner, ...(o.dark ? { fill: mix(M.waxS, M.waxD, o.dark), shade: mix(M.waxD, M.coat, 0.25 + 0.5 * o.dark) } : {}) }); }

// ============================== THE POSES (written in the plan's px)
const seven = [0.26, 0.215, 0.185, 0.21, 0.175, 0.145, 0.125], shift = (a, dx, dy) => a.map((p) => [p[0] + dx, p[1] + dy]);
const POSE = {
  door(st) {
    const A = V.DOORLOW.at.d, r = ease(st.reach ?? 1), ridge = [[190, 640], [300, 500], [460, 400], [640, 352], [800, 392], [930, 490], [1010, 600]];
    const wr = L2([850, 560], [800, 680], r), el = L2([1012, 470], [1004, 585], r);
    return figure(A, st, [
      { mass: [[230, 560], [440, 400], [640, 356], [850, 420], [960, 600], [965, 900], [960, 1190], [560, 1230], [110, 1230], [190, 900], [180, 700]] },
      { layer: 1, a: [[560, 560], [760, 560], [960, 640]], b: [[540, 1200], [760, 1210], [960, 1190]], n: 17, w: 40, seed: 11, lit: (u) => 0.15 + 0.5 * u, bow: 0.03, gold: 0.25 },
      { hem: [[70, 1190], [230, 1215], [420, 1200], [600, 1210]], dir: [-0.5, 1], seed: 4, n: 7 },
      { layer: 1, a: [[190, 700], [300, 650], [420, 640]], b: [[70, 1215], [220, 1235], [400, 1215]], n: 14, w: 40, seed: 23, lit: (u) => 0.75 - 0.5 * u, bow: 0.04, rim: 0.4 },
      { layer: 1, a: [[640, 420], [800, 450], [960, 590]], b: [[600, 900], [780, 960], [945, 900]], n: 17, w: 40, seed: 37, lit: (u) => 0.3 + 0.5 * u, rim: 0.2, gold: 0.2 },
      { candles: [[0.17, 70, -20], [0.27, 92, -12], [0.37, 80, -4], [0.45, 104, 2], [0.52, 78, -3], [0.59, 118, 4], [0.66, 84, 1], [0.73, 104, 9], [0.8, 80, 14], [0.88, 66, 22]], on: shift(ridge, 0, 14), seed: 3 },
      { layer: 1, a: [[470, 402], [350, 455], [250, 555], [185, 655]], b: [[420, 690], [330, 790], [200, 870], [70, 850]], n: 15, w: 40, seed: 41, lit: (u) => 0.35 + 0.6 * u, rim: 0.6, rimS: 1, bow: 0.1, mid: 0 },
      { layer: 1, a: [[560, 392], [640, 358], [790, 390], [910, 480], [955, 605]], b: [[690, 560], [780, 690], [860, 790], [920, 790], [965, 700]], n: 22, w: 38, seed: 53, lit: (u) => 0.35 + 0.55 * u, rim: 0.5, bow: 0.12, mid: 0.2 },
      { melt: 1, a: [[640, 360], [470, 404], [340, 465], [240, 560], [185, 655]], b: [[600, 640], [430, 690], [300, 760], [190, 840], [80, 850]], n: 9, seed: 43, fr: 0.2 },
      { melt: 1, a: [[890, 460], [930, 530], [955, 600]], b: [[900, 800], [940, 820], [975, 740]], n: 5, seed: 58, fr: 0.26 },
      { candles: [[0.2, 44, 6], [0.62, 50, -6]], on: [[640, 470], [760, 500], [900, 600]], seed: 17 },
      { rope: [[[880, 640], [1000, 860], 120, 17], [[690, 700], [905, 930], 150, 15], [[120, 860], [330, 900], 130, 15]], seed: 2 },
      { stumps: [[872, 905, 98], [870, 1070, 84, "woman"], [775, 660, 84, "soldier"], [222, 868, 96, "bride"], [312, 1030, 94, "granny"]], seed: 5 },
      // neck and collar: his coat goes up to the jaw, dark wicks all the way (no pale neck beside the face: F1)
      { layer: 1, a: [[520, 430], [690, 415], [880, 470]], b: [[540, 800], [690, 830], [850, 850]], n: 19, w: 42, seed: 90, lit: (u) => 0.2 + 0.35 * u, bow: 0.04, mid: 0.2 },
      { layer: 1, a: [[560, 470], [670, 500], [790, 480]], b: [[590, 690], [690, 730], [790, 700]], n: 12, w: 40, seed: 101, lit: (u) => 0.1 + 0.5 * u, bow: 0.08, mid: 0.1 },
      { head: 1, z: "front" },
      { layer: 1, z: "front", a: [[720, 440], [800, 400], [905, 460]], b: [[760, 700], [860, 760], [960, 640]], n: 13, w: 38, seed: 71, lit: () => 0.8, rim: 0.7, bow: 0.05 },
      { melt: 1, z: "front", a: [[545, 384], [655, 362], [790, 388], [930, 474]], b: [[600, 560], [730, 690], [850, 770], [975, 640]], n: 11, seed: 73, fr: 0.27 },
      { limb: [[770, 470], [900, 452], el, L2(el, wr, 0.55), wr], aim: L2([735, 800], [650, 930], r), elbow: 0.5, who: "R", z: "hands", seed: 61, reach: 1, frost: 0.45, h: { pose: "over", ang: lerp(124, 118, r), side: 1, size: 0.9, to: "curl", u: 0.35 * (1 - r) }, w: [0.2, 0.17, 0.165, 0.2, 0.175, 0.15, 0.125], drips: 6, dripFrom: 0.5 },
      { melt: 1, z: "hands", a: [[720, 376], [815, 394], [900, 450]], b: [[745, 580], [815, 585], [895, 560]], n: 6, seed: 78, fr: 0.42 },
      { limb: [[222, 690], [205, 684], [186, 684], [160, 694]], who: "L", z: "hands", seed: 31, elbow: 0.1, drips: 3, runs: 2, frost: 0.2, w: [0.2, 0.18, 0.15, 0.125], h: { pose: "shoulder", ang: 128, side: -1, size: 0.62 } },
      { melt: 1, z: "hands", a: [[262, 540], [215, 590], [178, 650]], b: [[262, 800], [225, 830], [180, 780]], n: 5, seed: 79, fr: 0.5 },
    ], { sink: [650, 400, 44], short: 0.66, head: { yaw: A.yaw, pitch: A.pitch, roll: A.roll, jaw: 0.35, want: 0.8 } });
  },
  over(st) {
    const A = V.UNDER.at.d, B = V.UNDER.at.d1, u = clamp(st.lift ?? 0), e = ease(u), h = ease(st.curl ?? 0), arc = Math.sin(Math.PI * e), ridge = [[40, 640], [160, 450], [350, 335], [560, 292], [770, 335], [950, 455], [1060, 660]];
    return figure(A, st, [
      { mass: [[20, 720], [150, 460], [350, 330], [560, 290], [770, 330], [960, 460], [1065, 700], [1080, 1240], [560, 1260], [0, 1240]] },
      { layer: 1, a: [[620, 640], [860, 620], [1050, 740]], b: [[620, 1250], [850, 1270], [1110, 1230]], n: 10, w: 54, seed: 12, lit: (v) => 0.2 + 0.5 * v, bow: 0.03, gold: 0.25 },
      { layer: 1, a: [[40, 740], [240, 620], [480, 640]], b: [[-20, 1230], [240, 1270], [500, 1250]], n: 10, w: 54, seed: 24, lit: (v) => 0.8 - 0.5 * v, bow: 0.03, rim: 0.3 },
      { candles: [[0.12, 70, -22], [0.23, 92, -14], [0.34, 80, -8], [0.47, 120, 2], [0.58, 84, 4], [0.69, 104, 9], [0.8, 74, 16], [0.9, 62, 24]], on: shift(ridge, 0, 16), seed: 3 },
      { neck: [[620, 500 + 20 * e], [600, 560 + 40 * e]], w: [0.42, 0.42, 0.36], seed: 8 },
      { layer: 1, a: [[560, 300], [350, 340], [160, 455], [50, 650]], b: [[470, 620], [330, 800], [150, 930], [-20, 960]], n: 12, w: 52, seed: 42, lit: (v) => 0.35 + 0.6 * v, rim: 0.55, rimS: 1, bow: 0.1, mid: 0 },
      { layer: 1, a: [[540, 300], [770, 338], [950, 460], [1055, 655]], b: [[640, 620], [790, 800], [950, 920], [1110, 930]], n: 12, w: 52, seed: 54, lit: (v) => 0.35 + 0.5 * v, rim: 0.5, bow: 0.1, mid: 0, gold: 0.15 },
      { melt: 1, a: [[540, 296], [350, 338], [160, 452], [48, 650]], b: [[470, 620], [330, 800], [150, 930], [-20, 960]], n: 8, seed: 44, fr: 0.24, rimDir: [1, 0.4] },
      { melt: 1, a: [[530, 296], [770, 336], [950, 456], [1058, 655]], b: [[640, 620], [790, 800], [950, 920], [1110, 930]], n: 8, seed: 57, fr: 0.24, rimDir: [-0.6, 1] },
      { rope: [[[90, 760], [330, 860], 130, 17], [[800, 760], [1040, 860], 140, 17]], seed: 5 },
      { stumps: [[290, 960, 96, "granny"], [170, 1120, 84, "soldier"], [860, 1010, 92, "bride"]], seed: 5 },
      { head: 1, z: "front" },
      { limb: [[180, 760], [60, 800], [20, 910], [80, 1000]], who: "L", z: "hands", seed: 33, h: { pose: "rim", ang: 74, side: -1, size: 0.92 }, aim: [215, 1205], frost: 0.6, elbow: 0.55 },
      { limb: [[850, 660], [990, 640], [1045, 760], [990, 900]], who: "R", z: "hands", seed: 62, reach: 1, frost: 0.5, w: seven, elbow: 0.5, h: { pose: "over", to: "curl", u: h, ang: 134 - 8 * h, side: -1 }, aim: [705 + 95 * h, 1165 - 40 * h] },
      { layer: 1, z: "hands", a: [[770, 470], [890, 440], [1040, 580]], b: [[800, 840], [930, 850], [1080, 770]], n: 9, w: 44, seed: 72, lit: () => 0.75, rim: 0.7 },
      { layer: 1, z: "hands", a: [[40, 600], [160, 500], [280, 520]], b: [[-10, 840], [110, 890], [240, 860]], n: 8, w: 44, seed: 74, lit: () => 0.75, rim: 0.5, rimS: 1 },
    ], { sink: [700, 330, 62], short: 0.62, head: { _own: ["pitch", "yaw", "roll"], x: lerp(A.x, B.x, e) - 10 * arc, y: lerp(A.y, B.y, e) + 34 * arc, kk: lerp(1, B.k / A.k, e), yaw: lerp(A.yaw, B.yaw, e), pitch: lerp(A.pitch, B.pitch, seg(u, 0.08, 1)), roll: lerp(A.roll, B.roll, seg(u, 0.25, 1)), jaw: 0.3, want: lerp(0.25, 0.75, e) } });
  },
  cradle(st) {
    const A = V.CRADLE.at.d, F = V.CRADLE.at.fist, J = V.CRADLE.at.jstump, g = ease(st.finger ?? 1), c = ease(st.close ?? 0), ridge = [[-100, 660], [-10, 470], [130, 365], [280, 345], [420, 420]], pt = mixHand(HP.point, HP.roundFist, c);
    return figure(A, st, [
      { mass: [[-110, 700], [-10, 470], [140, 365], [290, 350], [400, 430], [410, 700], [360, 1100], [345, 1560], [-110, 1600]] },
      { layer: 1, a: [[-90, 800], [140, 720], [390, 680]], b: [[-100, 1590], [140, 1640], [350, 1600]], n: 15, w: 46, seed: 13, lit: (v) => 0.2 + 0.4 * v, bow: 0.02, gold: 0.15 },
      { hem: [[-90, 1590], [120, 1620], [360, 1590]], dir: [1, 0.7], seed: 5, n: 10, len: 1.2 },
      { curtain: [[330, 620], [390, 660], [430, 600]], n: 5, len: 260, w: 60, seed: 6 },
      { candles: [[0.14, 66, -26], [0.28, 88, -16], [0.42, 76, -10], [0.56, 108, -2], [0.7, 82, 5], [0.84, 66, 14]], on: shift(ridge, 0, 14), seed: 3 },
      { neck: [[230, 500], [350, 415], [470, 420]], w: [0.46, 0.42, 0.37, 0.33], seed: 8 },
      { layer: 1, a: [[-90, 660], [0, 470], [140, 368], [290, 352], [400, 410]], b: [[-110, 1010], [40, 1060], [180, 1000], [300, 840], [350, 640]], n: 19, w: 44, seed: 44, lit: (v) => 0.7 - 0.3 * v, rim: 0.6, bow: 0.08, mid: 1 },
      { candles: [[0.3, 50, -8], [0.75, 44, 6]], on: [[-20, 600], [120, 520], [260, 520]], seed: 19 },
      { rope: [[[-70, 980], [220, 1010], 150, 16], [[40, 1220], [330, 1180], 130, 15]], seed: 5 },
      { stumps: [[45, 1140, 100, "soldier"], [245, 1290, 92, "granny"], [90, 1450, 78, "youth"]], seed: 5 },
      { head: 1, z: "front" },
      { limb: [[210, 640], [120, 800], [220, 910], [390, 860]], who: "R", z: "hands", seed: 63, reach: 1, frost: st.frost ?? 0, w: seven, elbow: 0.52, h: { pose: pt, ang: lerp(4, 17, g), side: 1 }, aim: L2([640, 965], [F.x - 8, F.y - 4], g), aimAt: 1, drips: 6 },
      { layer: 1, z: "hands", a: [[50, 540], [180, 470], [310, 540]], b: [[60, 980], [220, 1050], [390, 960]], n: 12, w: 42, seed: 75, lit: () => 0.6, rim: 0.4, gold: 0.15 },
      { melt: 1, z: "hands", a: [[-60, 560], [40, 440], [160, 364], [300, 356], [390, 420]], b: [[-60, 960], [60, 1000], [190, 1030], [320, 960], [380, 800]], n: 11, seed: 76, fr: 0.22 },
      st.jstump ? { z: "hands", stumps: [[J.x - 20, J.y - 20, J.k * 1.15, "jakob"]], seed: 9, lit: 0 } : null,
    ], { head: { yaw: A.yaw, pitch: A.pitch, roll: A.roll, jaw: 0.1, want: 0.2 } });
  },
  sit(st) {
    const A = V.CRADLE.at.sit, F = V.CRADLE.at.rim, rk = st.rock ?? 0, ridge = [[-140, 960], [-90, 720], [10, 560], [140, 490], [260, 560]];
    const knee = (x, y, seed) => ({ limb: [[x - 330, y + 170], [x - 170, y + 20], [x, y], [x + 30, y + 150], [x + 4, y + 330]], who: null, seed, w: [0.4, 0.44, 0.47, 0.4, 0.33, 0.3], drips: 5, elbow: 0.52, runs: 6, dripFrom: 0.5 });
    return figure(A, st, [
      { mass: [[-150, 1000], [-90, 720], [10, 560], [140, 490], [260, 560], [330, 760], [360, 1100], [330, 1590], [-120, 1600]] },
      { candles: [[0.16, 62, -26], [0.32, 84, -16], [0.5, 72, -8], [0.66, 98, 2], [0.82, 68, 12]], on: shift(ridge, 0, 14), seed: 3 },
      { layer: 1, a: [[-120, 960], [80, 860], [300, 860]], b: [[-120, 1590], [100, 1610], [350, 1590]], n: 13, w: 46, seed: 14, lit: () => 0.35, bow: 0.02 },
      { neck: [[70, 680], [150, 610], [230, 650]], w: [0.46, 0.42, 0.38, 0.34], seed: 8 },
      { layer: 1, a: [[-140, 960], [-90, 725], [10, 565], [140, 495], [235, 540]], b: [[-150, 1230], [-20, 1230], [120, 1130], [190, 960], [200, 800]], n: 17, w: 44, seed: 45, lit: (v) => 0.7 - 0.3 * v, rim: 0.6, bow: 0.08, mid: 1 },
      { melt: 1, a: [[-140, 955], [-90, 720], [10, 560], [140, 490], [250, 545]], b: [[-150, 1230], [-20, 1230], [120, 1130], [200, 960], [240, 760]], n: 8, seed: 49, fr: 0.24 },
      { ...knee(345, 1215, 21), z: "back" }, { ...knee(225, 1285, 22), z: "back" },
      { melt: 1, a: [[-120, 1230], [60, 1170], [230, 1170], [330, 1130]], b: [[-120, 1540], [60, 1480], [200, 1420], [330, 1340]], n: 8, seed: 50, fr: 0.3 },
      { layer: 1, a: [[-120, 1330], [0, 1300], [120, 1330]], b: [[-120, 1600], [30, 1620], [150, 1600]], n: 9, w: 42, seed: 77, lit: (v) => 0.6 - 0.2 * v, rim: 0.2, bow: 0.04 },
      { hem: [[-110, 1590], [120, 1620], [390, 1590]], dir: [1, 0.7], seed: 5, n: 9 },
      { stumps: [[20, 1000, 92, "bride"], [-20, 1400, 84, "soldier"], [95, 1480, 78, "granny"]], seed: 5 },
      { head: 1, z: "front" },
      { limb: [[80, 800], [-10, 960], [70, 1080], [240, 1060]], who: "R", z: "hands", seed: 64, reach: 1, w: seven, elbow: 0.5, h: { pose: "point", ang: 26 + 3 * rk, side: -1 }, aim: [F.x + 10, F.y + 6 + 14 * rk], aimAt: 1 },
      { layer: 1, z: "hands", a: [[-60, 700], [50, 620], [170, 690]], b: [[-60, 1090], [70, 1160], [220, 1100]], n: 9, w: 42, seed: 78, lit: () => 0.6, rim: 0.4 },
    ], { head: { yaw: A.yaw, pitch: A.pitch, roll: A.roll, jaw: 0.05, want: 0.35, look: [0.5, 0.4] } });
  },
  ear(st) {
    const A0 = V.EAR.at.d, hair = (st.hand ?? "hair") === "hair", A = hair ? A0 : V.EAR.at.d8, dx = A.x - A0.x, dy = A.y - A0.y, q = ease(st.stroke ?? 0), S = (a) => shift(a, dx, dy), ridge = S([[590, 560], [700, 400], [860, 300], [1030, 290], [1190, 400]]);
    const wr = hair ? at([[186, 800], [172, 690], [100, 700], [52, 800]], q) : [232, 1296], an = hair ? at([[2, 0], [2, 0], [-4, 0], [-20, 0]], q)[0] : 66, arm = hair ? [[900, 1200], [600, 1290], [340, 1290], [lerp(190, 120, q), lerp(1120, 1170, q)], wr] : [[900, 1240], [640, 1290], [430, 1230], [300, 1238], wr];
    const n = arm.length, p1 = hair ? [wr[0] - Math.cos((an - 40) * D2R) * 50, wr[1] - Math.sin((an - 40) * D2R) * 50] : [282, 1244];
    return figure(A, st, [
      { mass: S([[560, 700], [600, 540], [710, 400], [870, 300], [1030, 290], [1200, 400], [1200, 1980], [760, 1980], [700, 1300]]) },
      { limb: [...arm.slice(0, n - 1), p1, wr], who: "back", seed: 34, drips: 6, elbow: hair ? 0.6 : 0.4, w: [0.3, 0.24, 0.215, 0.215, 0.19, 0.155, 0.13], under: true },
      { layer: 1, a: S([[740, 1000], [930, 920], [1190, 900]]), b: [[720, 1960], [950, 2010], [1210, 1960]], n: 12, w: 54, seed: 15, lit: (v) => 0.5 - 0.3 * v, bow: 0.02, rim: 0.3 },
      { candles: [[0.14, 70, -16], [0.28, 96, -10], [0.42, 80, -4], [0.56, 116, 3], [0.7, 88, 8]], on: shift(ridge, 0, 16), seed: 3 },
      { neck: S([[1130, 640], [1080, 540], [980, 560]]), w: [0.46, 0.43, 0.38, 0.34], seed: 8 },
      { layer: 1, a: S([[600, 552], [700, 408], [860, 306], [1030, 296], [1190, 400]]), b: S([[600, 800], [760, 700], [930, 660], [1060, 760], [1210, 1000]]), n: 17, w: 48, seed: 46, lit: (v) => 0.7 - 0.2 * v, rim: 0.6, bow: 0.08, mid: 1 },
      { melt: 1, a: S([[596, 550], [700, 404], [860, 302], [1030, 292], [1195, 400]]), b: S([[600, 800], [760, 720], [930, 700], [1060, 800], [1210, 1000]]), n: 8, seed: 59, fr: 0.26 },
      { layer: 1, a: S([[960, 700], [1070, 640], [1190, 700]]), b: S([[900, 1290], [1050, 1330], [1210, 1290]]), n: 9, w: 50, seed: 48, lit: () => 0.45, gold: 0.2 },
      { melt: 1, a: S([[950, 700], [1070, 636], [1195, 700]]), b: S([[900, 1290], [1050, 1330], [1210, 1290]]), n: 5, seed: 60, fr: 0.3 },
      { rope: [[S([[900, 1080]])[0], S([[1130, 1180]])[0], 170, 18]], seed: 5 },
      { stumps: [[...S([[1010, 900]])[0], 112, "oldman"], [...S([[905, 1330]])[0], 104, "bride"], [...S([[1040, 1580]])[0], 100, "granny"]], seed: 5 },
      { head: 1, z: "front" },
      { limb: [p1, wr], who: "L", z: "hands", seed: 65, reach: 1, frost: hair ? 0.25 : 0.7, drips: 0, runs: 0, elbow: -1, joint: 1, w: [0.15, 0.135], h: { pose: hair ? "stroke" : "shoulder", ang: an, side: hair ? -1 : -1, size: hair ? 0.8 : 0.84 }, fore: 0.5 },
    ], { head: { yaw: A.yaw, pitch: A.pitch, roll: A.roll, jaw: 0.1, want: 0.35 } });
  },
  goOut(st) {
    const dk = seg(clamp(st.u ?? 0), 0.25, 0.85); if (dk > 0 && !st._dark) { const m = { ...M }, e = { ...E }; try { for (const q of ["wax", "waxS", "waxD", "waxL", "waxH", "coat", "coatD", "coatL", "wick", "wickL", "stump", "stumpS", "stumpL", "throat"]) M[q] = mix(M[q], M.nightHi, 0.94 * dk); for (const q of ["rimCold", "rimGold", "ink", "smoke"]) E[q] = mix(E[q], m.nightHi, 0.9 * dk); return POSE.goOut({ ...st, _dark: true }); } finally { Object.assign(M, m); Object.assign(E, e); } }
    const A = V.DOORGO.at.d, B = V.DOORGO.at.d1, u = clamp(st.u ?? 0), e = ease(u), s = st.k / A.k, ridge = [[440, 660], [530, 470], [690, 372], [850, 430], [945, 640]];
    const F = figure(A, { ...st, x: st.x + (B.x - A.x) * s * e, y: st.y + (B.y - A.y) * s * e, k: st.k * lerp(1, B.k / A.k, e), flow: st.flow ?? 1 - u, lit: (st.lit ?? 1) * (1 - 0.95 * seg(u, 0.35, 0.85)) }, [
      { mass: [[440, 700], [530, 470], [690, 375], [850, 430], [950, 680], [960, 1290], [690, 1320], [430, 1290]] },
      { layer: 1, a: [[450, 780], [690, 700], [940, 780]], b: [[400, 1290], [690, 1320], [980, 1290]], n: 28, w: 26, seed: 16, lit: (v) => 0.6 - 0.3 * v, bow: 0.02, gold: 0.15 },
      { hem: [[420, 1280], [690, 1310], [960, 1285]], dir: [0, 1], seed: 5, n: 10 },
      { candles: [[0.2, 44, -20], [0.33, 58, -10], [0.46, 50, -3], [0.58, 70, 4], [0.72, 52, 12], [0.85, 40, 22]], on: shift(ridge, 0, 10), seed: 3 },
      { limb: [[500, 690], [430, 830], [440, 960], [470, 1060]], who: "L", seed: 35, h: { pose: "over", ang: 88, side: -1 }, elbow: 0.45 },
      { limb: [[880, 690], [955, 830], [940, 960], [905, 1060]], who: "R", seed: 36, h: { pose: "over", ang: 94, side: 1 }, elbow: 0.45 },
      { neck: [[760, 540], [730, 570]], w: [0.44, 0.42, 0.36], seed: 8 },
      { layer: 1, a: [[690, 380], [530, 475], [445, 665]], b: [[610, 600], [520, 800], [390, 880]], n: 16, w: 25, seed: 47, lit: () => 0.7, rim: 0.6, rimS: 1, bow: 0.1, mid: 0 },
      { layer: 1, a: [[680, 380], [850, 435], [940, 650]], b: [[750, 620], [870, 800], [1000, 880]], n: 14, w: 28, seed: 49, lit: () => 0.55, rim: 0.5, bow: 0.1, mid: 0 },
      { melt: 1, a: [[445, 660], [530, 472], [690, 374], [850, 430], [942, 645]], b: [[390, 880], [530, 760], [690, 600], [870, 780], [1000, 880]], n: 11, seed: 61, fr: 0.24 },
      { stumps: [[560, 620, 64], [860, 690, 60, "bride"], [600, 960, 56, "granny"], [800, 1080, 54, "soldier"]], seed: 5 },
      { head: 1, z: "front" },
    ], { sink: [640, 400, 34], short: 0.7, head: { yaw: A.yaw, pitch: 6, roll: lerp(A.roll, B.roll, e), jaw: 0.2, want: 0.5 } });
    const o1 = f(1 - seg(u, 0.74, 0.97)), o2 = f(1 - seg(u, 0.8, 1)); const ef = seg(u, 0.55, 0.8) * (1 - seg(u, 0.95, 1)), fl = F.head?.at?.eyeL && ef > 0 ? [F.head.at.eyeL, F.head.at.eyeR].map((q, i) => { const h = 0.11 * F.at.headAt.k * (1 + 0.08 * Math.sin((st.t ?? 0) * 7 + i)), d = (z) => `M${P([q[0] - 0.34 * h * z, q[1]])}Q${P([q[0] - 0.3 * h * z, q[1] - 0.5 * h * z])} ${P([q[0], q[1] - h * z])}Q${P([q[0] + 0.3 * h * z, q[1] - 0.5 * h * z])} ${P([q[0] + 0.34 * h * z, q[1]])}Q${P([q[0], q[1] + 0.4 * h * z])} ${P([q[0] - 0.34 * h * z, q[1]])}Z`; return poly(d(1), E.ember) + poly(d(0.55), E.emberCore); }).join("") : ""; F.light += fl ? `<g opacity="${f(ef)}">${fl}</g>` : ""; const o3 = f(1 - seg(u, 0.95, 1)); return { ...F, back: `<g opacity="${o1}">${F.back}</g>`, front: `<g opacity="${o2}">${F.front}</g>`, smoke: `<g opacity="${o1}">${F.smoke}</g>`, light: `<g opacity="${o3}">${F.light}</g>` };
  },
  behindBed(st) {
    const B = V.KNOCK.at, A = { x: B.coat.x, y: B.coat.y, k: 520 }, c = clamp(st.creep ?? 1), kn = clamp(st.knock ?? 0), fe = ease(st.feel ?? 0), lv = clamp(st.leave ?? 0), k3 = (kn * 3) % 1, tap = kn > 0 && kn < 1 ? (k3 < 0.62 ? ease(k3 / 0.62) : 1 - ((k3 - 0.62) / 0.12 < 1 ? ((k3 - 0.62) / 0.12) ** 2 : 1)) : 0, kp = seg(kn, 0, 0.12) * (1 - seg(kn, 0.92, 1)), out = ease(lv), gone = seg(lv, 0, 0.35), t = st.t ?? 0;
    const g = [seg(c, 0.55, 1), seg(c, 0, 0.45), seg(c, 0.18, 0.63), seg(c, 0.36, 0.82)].map((v) => v * (1 - gone)), tx = lerp(610, B.seam.x - 6, fe) + 10 * fe * Math.sin(t * 2.1), ty = lerp(1105, 1080, fe) + 34 * fe * Math.sin(t * 1.3) - 64 * tap;
    const F = figure(A, { ...st, x: (st.x ?? A.x) - 1250 * out * ((st.k ?? 520) / 520), y: st.y ?? A.y, k: st.k ?? 520, flow: st.flow ?? 0.4 + 0.6 * out, sway: (st.sway ?? 0) + 0.9 * Math.sin(Math.PI * lv) }, [
      { mass: [[150, -120], [900, -120], [960, 300], [930, 1240], [110, 1240], [100, 300]] },
      { layer: 1, a: [[120, 640], [520, 620], [930, 640]], b: [[80, 1230], [520, 1260], [950, 1230]], n: 18, w: 50, seed: 17, lit: (v) => 0.45 - 0.2 * v, bow: 0.02 },
      { layer: 1, a: [[110, 260], [520, 200], [930, 280]], b: [[60, 830], [520, 900], [980, 820]], n: 18, w: 50, seed: 18, lit: (v) => 0.6 - 0.3 * v, bow: 0.04, rim: 0.2 },
      { layer: 1, a: [[130, -110], [520, -110], [910, -110]], b: [[60, 420], [500, 500], [960, 440]], n: 17, w: 50, seed: 19, lit: (v) => 0.75 - 0.3 * v, bow: 0.06, rim: 0.35 },
      { melt: 1, a: [[130, -120], [520, -120], [910, -120]], b: [[60, 420], [500, 500], [960, 440]], n: 9, seed: 62, fr: 0.4 },
      { melt: 1, a: [[110, 300], [300, 260], [480, 320]], b: [[70, 850], [280, 900], [500, 820]], n: 5, seed: 63, fr: 0.2 },
      { rope: [[[160, 340], [470, 420], 190, 18], [[430, 620], [830, 560], 200, 18]], seed: 5 },
      { stumps: [[250, 260, 128], [590, 330, 120, "bride"], [180, 660, 116, "soldier"], [440, 760, 110, "granny"], [850, 180, 110, "youth"]], seed: 5, lit: 0.8 },
      { limb: [[790, 330], [900, 480], [860, 640], [680, 790]], who: "R", z: "hands", seed: 66, reach: 1, frost: 0.4, w: seven, elbow: 0.45, h: { pose: "rim", to: "knock", u: kp, ang: lerp(98, 78, fe) + 10 * tap, side: 1, g }, aim: [tx, ty] },
      { layer: 1, z: "hands", a: [[690, 260], [800, 190], [920, 260]], b: [[720, 600], [850, 660], [980, 580]], n: 10, w: 46, seed: 79, lit: () => 0.6, rim: 0.5 },
    ], { noHead: true }); return F;
  },
  stand(st) {
    const A = V.FEET.at.d, c = clamp(st.close ?? 0), e = seg(c, 0, 0.65), cl = seg(c, 0.35, 1), bw = seg(c, 0.3, 1), ridge = [[355, 660], [430, 470], [590, 368], [760, 400], [855, 600]];
    return figure(A, st, [
      { mass: [[350, 700], [430, 470], [590, 370], [760, 402], [860, 620], [880, 1010], [340, 1010]] },
      { layer: 1, a: [[380, 720], [600, 700], [850, 720]], b: [[330, 1030], [600, 1040], [890, 1030]], n: 24, w: 27, seed: 26, lit: (v) => 0.6 - 0.2 * v, bow: 0.02 },
      { candles: [[0.16, 48, -20], [0.29, 62, -12], [0.42, 54, -4], [0.55, 78, 3], [0.68, 58, 9], [0.82, 46, 20]], on: shift(ridge, 0, 10), seed: 3 },
      { neck: [[730, 530], [700, 560]], w: [0.44, 0.42, 0.36], seed: 8 },
      { limb: [[430, 650], [350, 700], [320, 790], [350, 860]], who: "L", seed: 37, h: { pose: "rim", ang: 78, side: -1, size: 0.85 }, aim: [395, 990], elbow: 0.5, drips: 4 },
      { layer: 1, a: [[600, 372], [430, 475], [358, 665]], b: [[530, 590], [430, 770], [310, 830]], n: 17, w: 26, seed: 50, lit: () => 0.75, rim: 0.7, rimS: 1, bow: 0.1, mid: 0 },
      { layer: 1, a: [[590, 372], [760, 406], [850, 610]], b: [[680, 610], [790, 760], [880, 800]], n: 14, w: 29, seed: 51, lit: () => 0.6, rim: 0.6, bow: 0.1, mid: 0 },
      { melt: 1, a: [[358, 660], [430, 472], [600, 369], [760, 403], [856, 608]], b: [[310, 830], [430, 770], [600, 600], [790, 750], [880, 800]], n: 10, seed: 64, fr: 0.24 },
      { stumps: [[455, 620, 72], [560, 900, 66, "bride"], [735, 870, 62, "youth"]], seed: 5 },
      { head: 1, z: "front" },
      { limb: [[770, 580], [875, 520], [945, 590], [890, 700]], who: "R", z: "hands", seed: 67, reach: 1, frost: 0.8, w: seven, elbow: 0.5, h: { pose: "over", to: "close", u: cl, ang: lerp(114, 104, e), side: 1, size: lerp(1, 1.34, e) }, aim: L2([775, 905], [788, 1092], e) },
      { layer: 1, z: "hands", a: [[700, 420], [780, 425], [870, 520]], b: [[740, 660], [820, 700], [920, 630]], n: 13, w: 26, seed: 80, lit: () => 0.75, rim: 0.7 },
    ], { sink: [640, 400, 36], short: 0.66, head: { _own: ["pitch", "roll"], y: A.y + 34 * bw, yaw: A.yaw, pitch: A.pitch + 20 * bw, roll: A.roll - 5 * bw, jaw: 0.2, want: lerp(0.6, 0.15, bw) } });
  },
  shadow(st) {
    // his own outline lying on the bed, crown towards us (he stands in the door): coat, hump with candles, the long head with three small flames on its crown, one long arm whose lobes reach for the feet. Written flat in px, T lays it down (fall)
    const A = V.FEET.at.d, u = ease(st.fall ?? 1), t = st.t ?? 0, s = (st.k ?? A.k) / A.k, sw = 7 * Math.sin(t * 0.6), T = (p) => [(st.x ?? A.x) + (p[0] - A.x + sw * clamp((p[1] - 960) / 700)) * s, (st.y ?? A.y) + (960 + (p[1] - 960) * u - A.y) * s];
    const coat = [[530, 958], [524, 1110], [500, 1230], [390, 1300], [318, 1390], [330, 1462], [430, 1510], [570, 1528], [710, 1510], [812, 1460], [838, 1390], [800, 1290], [730, 1190], [700, 1080], [692, 958]], arc = [[322, 1420], [352, 1476], [430, 1508], [570, 1526], [710, 1508], [790, 1474], [830, 1420]];
    const drop = (x, y, w, h, fl) => cw([[x - w / 2, y], [x, y - w * 0.4], [x + w / 2, y], [x + w * 0.32, y + h * 0.5], [x + fl, y + h], [x - w * 0.32, y + h * 0.5]]);
    const cd = [[0.05, 46, 22], [0.17, 62, 24], [0.29, 40, 20], [0.68, 66, 24], [0.8, 48, 22], [0.93, 58, 22]].map(([v, h, w]) => { const a = at(arc, v), x = (v - 0.5) * 0.7, W = (q, z) => [a[0] + x * z + q, a[1] + z - x * q], e = W(0, h + 12); return [cw([W(-w * 0.8, -12), W(-w * 0.5, h * 0.35), W(-w * 0.5, h), W(w * 0.5, h), W(w * 0.5, h * 0.35), W(w * 0.8, -12)]), drop(e[0], e[1], w * 0.55, 30, x * 30 + 2 * Math.sin(t * 6 + v * 20))]; }).flat();
    const c0 = [492, 1690], ro = 9 * D2R, R = (x, y) => [c0[0] + x * Math.cos(ro) - y * Math.sin(ro), c0[1] + x * Math.sin(ro) + y * Math.cos(ro)], neckS = tube([[590, 1450], [560, 1520], [515, 1590]], [150, 110, 100]);
    const hd = [[-30, -196], [30, -198], [56, -150], [76, -80], [92, -10], [94, 50], [104, 92], [62, 104], [2, 100], [-56, 104], [-104, 88], [-94, 40], [-94, -20], [-74, -90], [-54, -150]].map((q) => R(...q));
    const wicks = [[-66, 40], [-4, 54], [58, 44]].flatMap(([x, h], i) => { const l = x * 0.12, e = R(x + l, 104); const fl = -7 + 3 * Math.sin(t * 7 + i * 2), H1 = h * 1.6; return [tube([R(x, 80), R(x + l * 0.5, 94), e], [20, 16, 14], 1), cw([[-6, -4], [-17, H1 * 0.26], [-12, H1 * 0.56], [fl, H1], [9, H1 * 0.56], [16, H1 * 0.26], [6, -4]].map((p) => [e[0] + p[0], e[1] - 2 + p[1]]))]; });
    const H = handGeo({ x: 952, y: 1276, ang: -120, k: 330, pose: "over", side: -1, t }), arm = tube(curve([[780, 1420], [890, 1494], [992, 1462], [1000, 1360], [952, 1276]], 12), [104, 76, 66, 58, 44]);
    const pa = (L) => L.map((q) => smooth(cw(q.map(T)))).join("");
    // one flat clear shape: no eyes, no inner marks; the quilt shows through
    return { back: "", front: `<path d="${pa([coat, neckS, hd, ...cd, ...wicks, arm, H.palm, H.T.p, ...H.L.map((l) => l.p)])}" fill="${mix(M.nightHi, E.ink, 0.3)}" opacity="${f(0.6 * Math.min(1, u * 3))}" style="mix-blend-mode:multiply"/>`, hands: "", smoke: "", light: "", at: { tipR: T(H.tip), stumps: [] } };
  },
  cave(st) {
    const A = V.CAVEWIDE.at.d, u = clamp(st.unfold ?? 1), a = seg(u, 0, 0.65), b = seg(u, 0.05, 0.85), c = seg(u, 0.15, 1), w = seg(st.bow ?? 0, 0, 1), sp = seg(u, 0.2, 1);
    const ridge = LL([[300, 1250], [380, 1050], [590, 965], [800, 1040], [900, 1260]], [[395, 880], [480, 715], [650, 640], [835, 700], [940, 890]], b), mid = LL([[330, 1290], [610, 1230], [880, 1290]], [[430, 1000], [665, 920], [915, 1000]], b), low = LL([[330, 1420], [620, 1400], [900, 1420]], [[470, 1390], [665, 1350], [870, 1390]], a), foot7 = LL([[270, 1650], [380, 1670], [500, 1690], [620, 1690], [750, 1690], [870, 1670], [980, 1650]], [[60, 1590], [250, 1700], [430, 1640], [610, 1750], [800, 1660], [960, 1730], [1130, 1580]], sp);
    const foot = LL([[270, 1650], [610, 1690], [980, 1650]], [[150, 1610], [600, 1700], [1030, 1610]], sp), hh = L2([360, 1270], [A.x - 26 * w, A.y + 34 * w], c), nk = LL([[590, 1090], [470, 1110]], [[668, 790], [650, 700]], b), hang = seg(u, 0.35, 1);
    return figure(A, st, [
      { mass: [ridge[0], ridge[1], ridge[2], ridge[3], ridge[4], L2(low[2], foot[2], 0.2), [foot[2][0], foot[2][1] + 10], [foot[1][0], foot[1][1] + 10], [foot[0][0], foot[0][1] + 10], L2(low[0], foot[0], 0.2)] },
      { hem: foot, dir: [0, 1], seed: 5, n: 17, flow: sp, len: 1.7 },
      { layer: 1, a: low, b: foot7, n: 38, w: 30, clump: 1.6, seed: 27, lit: (v) => 0.25 + 0.5 * v, bow: 0.05, gold: 0.35, rim: 0.12 },
      { candles: Array.from({ length: 9 }, (_, i) => [0.06 + i * 0.11, 30 + 16 * hash(i + 3), -14 + 28 * hash(i * 3)]), on: LL(low, foot, 0.72), seed: 23, smoke: 0 },
      { layer: 1, a: mid, b: LL(low, foot, 0.32), n: 34, w: 26, seed: 28, lit: (v) => 0.3 + 0.4 * v, bow: 0.05, gold: 0.3, rim: 0.15 },
      { candles: [[0.12, 34, -10], [0.36, 42, 4], [0.62, 36, -6], [0.86, 44, 10]], on: LL(mid, low, 0.72), seed: 33, smoke: 0 },
      { limb: LL([[420, 1180], [310, 1290], [330, 1430], [390, 1510]], [[450, 850], [375, 1000], [375, 1140], [412, 1270]], b), who: "L", seed: 38, h: { pose: "over", ang: lerp(60, 96, hang), side: -1 }, elbow: 0.48, w: seven },
      { limb: LL([[800, 1180], [930, 1290], [950, 1420], [900, 1520]], [[880, 860], [962, 1010], [958, 1150], [920, 1280]], b), who: "R", seed: 39, h: { pose: "over", ang: lerp(110, 88, hang), side: 1 }, elbow: 0.48, w: seven },
      { curtain: [[...L2(mid[1], ridge[2], 0.5)].map((v, i) => v + (i ? 10 : -70)), [...L2(mid[1], ridge[2], 0.4)], [...L2(mid[1], ridge[2], 0.5)].map((v, i) => v + (i ? 0 : 60))], n: 6, len: 170, w: 34, seed: 6 },
      { candles: [[0.1, 42, -20], [0.22, 52, -10], [0.36, 46, -4], [0.62, 60, 3], [0.74, 48, 10], [0.88, 40, 20]], on: shift(ridge, 0, 9), seed: 3 },
      { neck: nk, w: [0.46, 0.44, 0.38], seed: 8 },
      { layer: 1, a: [ridge[2], ridge[1], ridge[0]], b: [L2(mid[1], ridge[2], 0.4), L2(mid[0], low[0], 0.35), [low[0][0] - 60, L2(mid[0], low[0], 0.5)[1]]], n: 19, w: 25, seed: 55, lit: () => 0.6, rim: 0.65, rimS: 1, bow: 0.1, mid: 0, gold: 0.1 },
      { layer: 1, a: [ridge[2], ridge[3], ridge[4]], b: [L2(mid[1], ridge[2], 0.3), L2(mid[2], low[2], 0.35), [low[2][0] + 60, L2(mid[2], low[2], 0.5)[1]]], n: 19, w: 25, seed: 56, lit: () => 0.55, rim: 0.6, bow: 0.1, mid: 0, gold: 0.25 },
      { melt: 1, a: ridge, b: [low[0], L2(ridge[1], mid[0], 0.9), mid[1], L2(ridge[3], mid[2], 0.9), low[2]], n: 11, seed: 65, fr: 0.2 },
      { candles: [[0.18, 34, -8], [0.8, 36, 8]], on: LL(ridge, [mid[0], mid[0], mid[1], mid[2], mid[2]], 0.6), seed: 43, smoke: 0 },
      { stumps: [[...L2(ridge[1], mid[0], 0.75), 62], [...L2(ridge[3], mid[2], 0.7), 60, "bride"], [...L2(mid[0], low[0], 0.8), 58, "granny"], [...L2(mid[1], low[1], 0.6), 60, "soldier"], [...L2(low[2], foot[2], 0.4), 60, "youth"], [...L2(low[1], foot[1], 0.55), 58, "woman"], [...L2(low[0], foot[0], 0.5), 60]], seed: 5 },
      { head: 1, z: "front" },
    ], { head: { _own: ["pitch", "roll"], x: hh[0], y: hh[1], yaw: A.yaw, pitch: lerp(44, A.pitch, c) + 16 * w, roll: lerp(-34, A.roll, c) - 5 * w, jaw: 0.3, want: 0.5 } });
  },
  offer(st) {
    const A = V.CAVETWO.at.d, C = V.CAVETWO.at.candle, l = ease(st.lift ?? 1), ridge = [[600, 480], [740, 310], [920, 225], [1090, 270], [1200, 420]];
    return figure(A, st, [
      { mass: [[610, 500], [740, 312], [920, 228], [1090, 272], [1200, 420], [1200, 1980], [800, 1980], [760, 1200], [700, 760]] },
      { layer: 1, a: [[740, 1000], [960, 940], [1190, 960]], b: [[770, 1960], [980, 2010], [1210, 1960]], n: 13, w: 52, seed: 29, lit: (v) => 0.6 - 0.3 * v, bow: 0.02, gold: 0.4 },
      { candles: [[0.18, 70, -18], [0.32, 92, -10], [0.45, 78, -4], [0.58, 110, 3], [0.72, 80, 9]], on: shift(ridge, 0, 15), seed: 3 },
      { neck: [[1090, 560], [1030, 455], [930, 470]], w: [0.46, 0.43, 0.38, 0.34], seed: 8 },
      { layer: 1, a: [[620, 470], [740, 318], [920, 232], [1090, 276], [1190, 420]], b: [[640, 700], [790, 620], [960, 600], [1080, 760], [1210, 940]], n: 18, w: 46, seed: 57, lit: (v) => 0.65 - 0.2 * v, rim: 0.6, bow: 0.08, mid: 1, gold: 0.15 },
      { melt: 1, a: [[616, 470], [740, 312], [920, 228], [1090, 272], [1195, 420]], b: [[640, 700], [790, 640], [960, 640], [1080, 780], [1210, 940]], n: 9, seed: 66, fr: 0.26 },
      { layer: 1, a: [[780, 760], [980, 640], [1180, 740]], b: [[760, 1300], [980, 1340], [1210, 1300]], n: 13, w: 48, seed: 58, lit: () => 0.5, gold: 0.35 },
      { rope: [[[840, 1300], [1130, 1380], 180, 17]], seed: 5 },
      { stumps: [[1030, 850, 108], [860, 1000, 96, "bride"], [1050, 1560, 100, "granny"], [890, 1720, 92, "soldier"]], seed: 5 },
      { head: 1, z: "front" },
      { limb: [[960, 860], [1090, 1010], [1010, 1220], [800, 1310]], who: "R", z: "hands", seed: 68, reach: 1, w: seven, elbow: 0.48, drips: 5, holds: (st.open ?? 0) > 0 ? undefined : "tall", h: { pose: "hold", to: "shoulder", u: st.open ?? 0, ang: 180 - 6 * (st.open ?? 0), side: -1 }, aim: [C.x + 60, lerp(C.y + 350, C.y + 217, l)], aimAt: "grip", thumb: 1 },
      { layer: 1, z: "hands", a: [[850, 700], [980, 620], [1130, 700]], b: [[880, 1100], [1010, 1170], [1190, 1080]], n: 10, w: 44, seed: 81, lit: () => 0.6, gold: 0.4, rim: 0.3 },
    ], { head: { yaw: A.yaw, pitch: A.pitch, roll: A.roll, jaw: 0.1, want: 0.3 } });
  },
  top(st) {
    const A = V.TOP.at.d, u = ease(st.arm ?? 1), turn = (st.turn ?? 0) * D2R, HC = [540, 1520];
    const F = figure(A, st, [
      { mass: [[300, 1700], [360, 1580], [470, 1540], [620, 1540], [730, 1590], [790, 1710], [800, 1980], [280, 1980]] },
      { hem: [[270, 1880], [540, 1960], [810, 1880]], dir: [0, 1], n: 8, seed: 5 },
      { layer: 1, a: [[470, 1690], [540, 1720], [610, 1690]], b: [[230, 1900], [540, 2060], [850, 1900]], n: 26, w: 24, seed: 82, lit: (v) => 0.6 - 0.2 * v, rim: 0.3 },
      { limb: LL([[660, 1610], [760, 1560], [740, 1470], [700, 1420]], [[660, 1610], [790, 1520], [760, 1370], [660, 1290]], u), who: "R", seed: 69, reach: 1, frost: 0.8, w: seven, elbow: 0.45, h: { pose: "over", ang: lerp(-110, -128, u), side: -1, size: 1.05 }, aim: L2([640, 1330], [545, 1215], u), drips: 3 },
      { layer: 1, a: [[440, 1660], [540, 1600], [640, 1660]], b: [[270, 1690], [330, 1540], [540, 1500], [750, 1540], [810, 1690]], n: 24, w: 24, seed: 83, lit: (v) => 0.75 - 0.3 * v, rim: 0.5 },
      { layer: 1, a: [[500, 1660], [540, 1640], [580, 1660]], b: [[340, 1840], [540, 1900], [740, 1840]], n: 18, w: 24, seed: 84, lit: () => 0.7, rim: 0.2 },
      { raw: ({ wv, k, s, t }) => { // seven stumps of three sizes, off the line, leaning; wax has run from one to the next
        const L = [[560, 1632, 18, 9, -13, 1], [517, 1662, 11, -9, -5, 0], [562, 1698, 26, 15, -10, 1], [519, 1740, 16, -13, 2, 1], [558, 1776, 11, 8, 6, 0], [524, 1812, 23, -13, 10, 1], [563, 1862, 13, 10, 10, 0]].map(([x, y, r, lx, ly, fl], i) => ({ p: wv([x, y]), r: r * s, l: [lx * s, ly * s], fl, i })), rg = (c, q, n, sd) => Array.from({ length: n }, (_, j) => { const a = j / n * 6.283, rr = q * (1 + 0.13 * (hash(sd + j) - 0.5) * 2); return [c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr]; });
        const run = (a, b, w, bow) => tube(curve([a.p, [(a.p[0] + b.p[0]) / 2 + bow * s, (a.p[1] + b.p[1]) / 2], b.p], 6), [w * 1.5 * s, w * 0.7 * s, w * s, w * 1.4 * s], 1), side = (a, dx, dy, w) => tube(curve([a.p, [a.p[0] + dx * 0.55 * s, a.p[1] + dy * 0.35 * s], [a.p[0] + dx * s, a.p[1] + dy * s]], 5), [w * 1.8 * s, w * s, w * 0.8 * s, w * 1.1 * s], 1);
        let o = wax([...L.map((c) => rg(c.p, c.r * 1.3, 9, c.i)), run(L[0], L[2], 13, 9), run(L[2], L[3], 15, -8), run(L[3], L[5], 12, 10), run(L[5], L[6], 11, -6), side(L[2], 52, 26, 11), side(L[3], -46, 30, 10), side(L[5], -44, 38, 12), side(L[0], 34, 24, 8)], { k, lw: 3.2, fill: M.waxS, shade: M.waxD, sh: [-3, -3], rim: 0 });
        for (const c of L) { const q = [c.p[0] + c.l[0], c.p[1] + c.l[1]], w = 2 * c.r; o += wax([tube([c.p, L2(c.p, q, 0.5), q], [w * 1.1, w, w * 0.98], 1, 1)], { k, lw: 3.2, sh: [-3, -3], rim: 0 }) + poly(smooth(rg(q, c.r * 0.8, 8, c.i + 9)), M.waxL) + poly(smooth(rg(q, c.r * 0.56, 8, c.i + 19)), M.waxS); const m = Math.hypot(...c.l), n = [c.l[0] / m, c.l[1] / m], fh = c.r * (1.05 + 0.1 * Math.sin(t * 8 + c.i * 2)), e = [q[0] + n[0] * fh, q[1] + n[1] * fh], g = (z) => poly(smooth(tube([q, L2(q, e, 0.45 * z), L2(q, e, z)], [0.42 * c.r * z, 0.5 * c.r * z, 0.06 * c.r], 0.4, 0.8)), z < 1 ? E.emberCore : E.ember); o += c.fl ? g(1) + g(0.6) : line(`M${P(q)}L${P([q[0] + n[0] * c.r * 0.55, q[1] + n[1] * c.r * 0.55 - 2])}`, E.ink, 3.2); }
        return o; } },
      { stumps: [[400, 1770, 50], [690, 1760, 50, "bride"]], seed: 5 },
      { raw: (c) => crownTop(c, HC, turn, st) },
    ], { noHead: true }); return { ...F, back: "", hands: F.back };
  },
};
// his head from straight above: the broken rim, the pool of wax, the crooked wicks, brow, nose and jaw reaching out in front
function crownTop({ T, k, s, t }, C, turn, st) {
  const c = T(C), R = (x, y) => [c[0] + (x * Math.cos(turn) - y * Math.sin(turn)) * k, c[1] + (x * Math.sin(turn) + y * Math.cos(turn)) * k], ring = (r, n, sd, am) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, q = r * (1 + am * (hash(sd + i) - 0.5)); return R(Math.cos(a) * q, Math.sin(a) * q * 1.04); });
  const jaw = [[-0.13, -0.12], [-0.12, -0.3], [-0.07, -0.44], [0, -0.48], [0.07, -0.43], [0.12, -0.3], [0.13, -0.12]].map((p) => R(...p)), nose = [[-0.05, -0.18], [-0.035, -0.33], [0.005, -0.38], [0.04, -0.32], [0.05, -0.18]].map((p) => R(...p));
  let o = wax([cw(jaw), ...[-0.2, 0.2].map((x) => tube([R(x * 0.8, 0), R(x, -0.14), R(x * 0.9, -0.24)], [0.12 * k, 0.09 * k, 0.05 * k], 1))], { k, fill: M.waxS, shade: M.waxD }) + poly(smooth(cw([[-0.06, -0.26], [0, -0.42], [0.06, -0.26]].map((p) => R(...p)))), M.throat) + wax([cw(nose)], { k, lw: 3.5 }) + wax([ring(0.282, 13, 3, 0.16)], { k }) + poly(smooth(ring(0.204, 11, 7, 0.1)), M.waxS, ` stroke="${E.ink}" stroke-width="3.5"`) + poly(smooth(ring(0.156, 10, 9, 0.12)), M.waxD);
  const tips = [[-0.096, -0.06], [0.06, -0.108], [0.12, 0.036], [-0.036, 0.108], [0.0, 0.0]].map(([x, y], i) => { const a = R(x, y), b = R(x * 1.5 + 0.03 * Math.sin(i * 3), y * 1.5 - 0.03); return { l: line(`M${P(a)}Q${P(R(x * 1.4, y * 0.9))} ${P(b)}`, E.ink, 0.03 * k) + `<circle cx="${f(b[0])}" cy="${f(b[1])}" r="${f((0.02 + 0.004 * Math.sin(t * 9 + i * 2)) * k)}" fill="${E.ember}"/><circle cx="${f(b[0])}" cy="${f(b[1])}" r="${f(0.01 * k)}" fill="${E.emberCore}"/>`, b }; });
  o += tips.map((q) => q.l).join(""); for (let i = 0; i < 3; i++) o += smokeRibbon(tips[i].b[0], tips[i].b[1], 0.75 * k, 0.045 * k, i + 2, t, (st.wind ?? 0) + 0.25); return o;
}
export function death(pose, st = {}) {
  if (!POSE[pose]) throw new Error(`death: no pose "${pose}" (have ${Object.keys(POSE).join(", ")})`);
  const r = POSE[pose](st); return r;
}
export function deathHand(pose, o) {
  const k = o.k, a = o.ang * D2R, L = (o.fore ?? 1.6) * k, t = o.t ?? 0, c = [Math.cos(a), Math.sin(a)], back = o.arm ? [[o.x, o.y], ...o.arm].reverse() : [[o.x - c[0] * L + c[1] * 0.18 * k, o.y - c[1] * L - c[0] * 0.18 * k], [o.x - c[0] * L * 0.5 + c[1] * 0.1 * k, o.y - c[1] * L * 0.5 - c[0] * 0.1 * k], [o.x, o.y]], split = o.split ?? (pose === "hold");
  const l = limb({ pts: back, k, t, seed: o.seed ?? 3, elbow: 0.12, runs: 6, drips: o.drips ?? 6, w: [0.22, 0.225, 0.215, 0.19, 0.16, 0.135], split, frost: o.frost, holds: o.holds, touch: o.touch, owner: o.owner === null ? null : o.owner ?? "death.R", edge: true, h: { pose, to: o.to, u: o.u, ang: o.ang, side: o.side ?? 1, size: o.size, g: o.g } });
  return { back: l.top, front: l.s, smoke: "", light: "", at: { wrist: l.wrist, tip: l.H.tip, grip: l.H.grip, tips: l.H.tips } };
}
// ---------- OUT OF THE WALL (GP.VIEWS.WALL): wax pours from the cracks, sets, runs on, two arms; then they are pulled thin and tear
export function wallArms(st = {}) {
  const k = 560, t = st.t ?? 0, u = clamp(st.u ?? 1), sx = clamp(st.stretch ?? 0), sn = clamp(st.snap ?? 0), A = V.WALL.at, lw = lwOf(k), out = { back: "", front: "", at: {} }, drop = st.drop ?? [0, 300 * ease(sx)];
  const g = 0.1 * seg(u, 0, 0.1) + 0.28 * seg(u, 0.1, 0.27) + 0.3 * seg(u, 0.32, 0.5) + 0.32 * seg(u, 0.54, 0.74), wd = lerp(0.3, 1, seg(u, 0.2, 0.95)), grow = [0.86, 0.7, 0.75, 0.8].map((a) => seg(u, a, a + 0.18)), pull = ease(sx);
  for (const [nm, sg, root, path, tip, an] of [["L", -1, [A.armL.x, A.armL.y], [[-86, 120], [-62, 290], [46, 380]], [A.handL.x, A.handL.y + 40], 52], ["R", 1, [A.armR.x, A.armR.y], [[84, 122], [66, 290], [-44, 378]], [A.handR.x, A.handR.y + 40], 128]]) {
    const seed = sg > 0 ? 7 : 2, home = [root, ...path.map((p) => [root[0] + p[0], root[1] + p[1]])]; { const w = home[3], q = handGeo({ x: w[0], y: w[1], ang: an, k, pose: "over", side: sg > 0 ? 1 : -1, t }), d = [tip[0] - q.tip[0], tip[1] - q.tip[1]]; home[3] = [w[0] + d[0], w[1] + d[1]]; home[2] = [home[2][0] + d[0] * 0.5, home[2][1] + d[1] * 0.5]; }
    const fly = sn * sn * 1500, hx = [home[3][0] + drop[0] + sg * 60 * sn, home[3][1] + drop[1] + fly], sp = (v) => { const a = at(home, v), e = L2(home[0], [home[3][0] + drop[0], home[3][1] + drop[1]], v), m = L2([a[0] + drop[0] * v ** 1.4, a[1] + drop[1] * v ** 1.4], e, 0.85 * pull); return m; };
    const full = [0.1, 0.175, 0.19, 0.215, 0.18, 0.15, 0.125], W = (v) => wAt(full, v) * k * wd * (1 - pull * 0.93 * Math.sin(Math.PI * clamp(v * 1.02)) ** 0.55) + pull * 0.022 * k * (0.5 + Math.sin(v * 19 + seed) * 0.5), parts = [], loose = []; let inner = "", fall = "";
    // the root = the crack itself: a narrow seam of wax (90-130 px), four runs that pour out of it and melt into the forearm, two that stay on the plaster
    const r0 = seg(u, 0, 0.3), K = k / 560; if (u > 0.005) { parts.push(tube([[-66, -5], [-36, 5], [0, 0], [32, -8], [64, 7]].map((q) => [root[0] + q[0] * K * (0.3 + 0.7 * r0), root[1] + q[1] * K]), [5 * K, 17 * K, 22 * K, 17 * K, 5 * K].map((v) => v * (0.4 + 0.6 * r0)), 1, 1));
      [[-46, 0.34, 0.036, -0.3], [-14, 0.27, 0.042, -0.1], [20, 0.3, 0.038, 0.12], [48, 0.38, 0.033, 0.3]].forEach(([dx, ve, w0, of], i) => { const on = seg(u, 0.03 * i, 0.26 + 0.05 * i); if (on < 0.03) return; const e = sp(ve), a = [root[0] + dx * K, root[1] + 2], b = [a[0] + (e[0] - a[0]) * 0.1, lerp(a[1], e[1], 0.42)], z = [e[0] + of * 0.17 * k * wd, e[1]], c = [a, b, L2(b, z, 0.55), z], fr = 1 - 0.55 * pull; parts.push(tube(Array.from({ length: 9 }, (_, j) => at(c, on * j / 8)), [w0 * 0.9 * k * fr, w0 * 0.7 * k * fr, w0 * k * fr, w0 * 1.5 * k * fr], 1, 0.4)); inner += line(smooth([0.12, 0.35, 0.6].map((v) => { const p = at(c, on * v); return [p[0] - 0.008 * k, p[1]]; }), false), M.waxL, 0.009 * k); });
      for (const [i, dx] of [[0, -62 * sg], [1, 60 * sg]]) { const li = life(seed + i, t), on = seg(u, 0.1 + 0.15 * i, 0.5 + 0.2 * i); if (on > 0.02) parts.push(drip(root[0] + dx * K, root[1] + 6 * K, (0.12 + 0.17 * hash(seed + i * 9)) * k * on * (0.88 + 0.12 * li.g), 0.024 * k * (0.5 + 0.5 * on), 0.6)); } }
    // side runs race ahead of the arm and are swallowed by it
    for (const [of, q0] of [[-0.085, 0.8], [0.09, 1.12]]) { const gg = clamp(g * q0), q = 1 - seg(u, 0.6, 0.85); if (gg > 0.03 && q > 0.05) { const c = Array.from({ length: 8 }, (_, i) => { const v = gg * i / 7, p = sp(v); return [p[0] + of * k * q * Math.min(1, v * 6), p[1]]; }); parts.push(tube(c, [0.03 * k, 0.034 * k, 0.03 * k, 0.05 * k], 1)); } }
    const ang = an + sg * -10 * pull + sg * 75 * sn, H = handGeo({ x: hx[0], y: hx[1], ang, k, pose: "over", to: "curl", u: 0.15 + 0.5 * pull - 0.4 * sn, side: sg > 0 ? 1 : -1, g: grow, t, size: 1.05 });
    const range = (a, b, m = 15) => Array.from({ length: m }, (_, i) => lerp(a, b, i / (m - 1)));
    if (sn <= 0) { if (g > 0.01) { const vs = range(0, g), c = vs.map(sp), ws = vs.map((v) => W(v) * lerp(1, 0.8, v / g * clamp((1 - g) * 5))); { const q = clamp((1 - g) * 5); ws[13] *= 1 + 0.25 * q; ws[14] *= 1 + 0.45 * q; } parts.push(tube(c, ws, 1)); } }
    else { const e = ease(sn), a = 0.5 - 0.3 * e, b = 0.5 + 0.3 * e, c = range(0, a, 11).map(sp), n = c.length - 1, r = 0.12 * k * e; for (let i = 6; i <= n; i++) { const q = (i - 5) / (n - 5); c[i] = [c[i][0] + sg * r * 1.6 * q * q, c[i][1] - r * 1.5 * q ** 3]; }   // the stub curls back
      const ws = range(0, a, 11).map((v, i) => Math.max(W(v), (0.03 + 0.05 * e * (i / n)) * k)); parts.push(tube(c, ws, 1), drip(c[n][0], c[n][1], (0.05 + 0.22 * e) * k, 0.03 * k));
      const c2 = range(1, b, 9).map((v) => { const p = sp(v), q = sp(1); const an2 = sg * 75 * sn * D2R, dx = p[0] - q[0], dy = p[1] - q[1]; return [hx[0] + (dx * Math.cos(an2) - dy * Math.sin(an2)) * (1 - 0.4 * e), hx[1] + (dx * Math.sin(an2) + dy * Math.cos(an2)) * (1 - 0.4 * e)]; }); loose.push(tube(c2, range(1, b, 9).map((v) => Math.max(W(v), 0.035 * k)), 1)); fall += falling(sp(0.5)[0], sp(0.5)[1] + 40, 0.05 * k, sn * 0.55, k) + falling(sp(0.5)[0] + 30, sp(0.5)[1], 0.035 * k, sn * 0.5, k); }
    if (g > 0.93) { const q = seg(g, 0.93, 1), palm = H.palm.map((p) => L2([hx[0], hx[1]], p, 0.4 + 0.6 * q)); (sn > 0 ? loose : parts).push(palm, ...[...H.L.map((l, i) => [l, grow[i + 1]]), [H.T, grow[0]]].filter((x) => x[1] > 0.03).map((x) => x[0].p)); if (grow[1] > 0.5) inner += handMarks(H, k); }
    // threads between stub and hand: they break one after the other
    if (sx > 0.15) for (let i = 0; i < 4; i++) { const brk = clamp((sx - 0.5 - 0.13 * i) / 0.14) , off = (i % 2 ? 1 : -1) * (0.05 + 0.035 * i) * k, th = (v) => { const p = sp(v); return [p[0] + off * Math.sin(Math.PI * clamp((v - 0.12) / 0.76)) * (0.6 + 0.4 * pull), p[1] + 14 * Math.sin(t * 5 + i) * pull * Math.sin(Math.PI * v)]; }, w = [0.05 * k, 0.012 * k, 0.05 * k * 0.8]; if (sn <= 0 && brk <= 0) parts.push(tube(range(0.12, 0.88, 9).map(th), w)); else { const z = 0.34 * (1 - ease(brk)) * (1 - ease(sn)) + 0.03; parts.push(tube(range(0.12, 0.12 + z, 5).map(th), [0.05 * k, 0.018 * k, 0.028 * k], 1)); if (sn <= 0) parts.push(tube(range(0.88, 0.88 - z, 5).map(th), [0.04 * k, 0.018 * k, 0.026 * k], 1)); } }
    // drips on the arm
    if (g > 0.5) for (let i = 0; i < 4; i++) { const v = 0.3 + 0.17 * i; const gv = seg(g, v + 0.08, v + 0.25) * (v > 0.2 ? 1 - seg(sx, 0.75, 1) : 1); if (gv < 0.02) continue; const p = sp(v), li = life(seed * 3 + i, t); parts.push(drip(p[0] + sg * W(v) * 0.42, p[1], (0.12 + 0.2 * hash(seed + i * 3)) * k * li.g * seg(u, 0.5 + 0.1 * i, 0.9) * gv, 0.026 * k * (1 - 0.5 * pull) * gv, 0.5)); if (li.fall !== null && u > 0.95) fall += falling(p[0] + sg * W(v) * 0.42, p[1] + 0.2 * k, 0.03 * k, li.fall, k); }
    const vm = Math.min(g, 0.9) * (sn > 0 ? 0.2 : 1), mk = (a, b, q) => line(smooth([a, (a + b) / 2, b].map((v) => { const p = sp(v * vm); return [p[0] + q * W(v * vm), p[1]]; }), false), M.waxL, 0.017 * k * (1 - 0.6 * pull)); if (g > 0.1) inner += mk(0.08, 0.35, -0.26) + mk(0.45, 0.6, -0.28) + mk(0.66, 0.92, -0.24);
    if ((st.frost ?? 0) > 0 && grow[1] > 0.6) { let d = ""; for (const [x, y, da, l] of [[0.16, 0.1, -10, 0.3], [0.12, -0.05, 14, 0.36], [0.3, 0.1, 190, 0.2]]) d += fern(...H.W(x, y), (ang + 180 + da * sg) * D2R, l * k * st.frost * seg(grow[1], 0.6, 1), seed + l * 90); inner += line(d, E.frostL, 0.0044 * k, ' stroke-opacity=".9"'); }
    const wet = seg(u, 0, 0.12); out.back += `<g opacity="${f(0.3 * wet)}">` + poly(smooth(Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 6.283, q = 0.2 * k * (0.7 + 0.5 * hash(seed + i * 7)); return [root[0] + Math.cos(a) * q * 0.8, root[1] + 50 + Math.sin(a) * q * 1.15]; })), M.plasterD) + "</g>" + line(smooth([[root[0] - 0.24 * k * wet, root[1] - 34], [root[0] - 40, root[1] + 6], [root[0] + 30, root[1] - 10], [root[0] + 0.25 * k * wet, root[1] + 30]], false), E.ink, 5 + 4 * wet);
    if (parts.length) out.front += wax(parts, { k, wall: [root[1] + 30, root[1] + 230], inner: sn > 0 ? inner.slice(0, 0) + (g > 0.1 ? mk(0.08, 0.5, -0.26) : "") : inner });
    if (loose.length && sn < 0.98) out.front += wax(loose, { k, inner: handMarks(H, k) }); out.front += fall;
    out.at["hand" + nm] = hx; out.at["tip" + nm] = H.tip; out.at["root" + nm] = root;
    if (g > 0.95) { logArm({ owner: "death.w" + nm, shoulder: root, elbow: sp(0.5), wrist: hx, k: 1, headH: k, headW: 0.7 * k, handLen: HL * k, sleeveW: 0.2 * k, cuff: hx, glove: hx, side: true, creature: true, edge: true, fore: 0.8, deep: true }); logHand({ owner: "death.w" + nm, wrist: hx, tip: H.tip, grip: H.grip, pose: "over", headH: k, big: true, creature: true }); }
  }
  return out;
}

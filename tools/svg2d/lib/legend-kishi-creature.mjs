// The Kishi (legend/kishi DESIGN.md sections 1, 2; 10 Dec 2026): the stock man with the Kishi identity + the spotted-hyena face on the
// back of his head, inside a curtain of 10 locks. One coded creature, every yaw, four states with a continuous blend.
//   import * as KC from "./legend-kishi-creature.mjs";
//   const kishi = KC.kishi();                                   // makeStock("man", { owner "kishi", head fine, hair locks, face clean, garment pano, palette wine })
//   resetIds();                                                 // stock.mjs, once per frame
//   svg += KC.draw(kishi, pose, { x, y, k, yaw, on }, st, o);   // = drawStock(person, pose, at, o) with the head layer; pose / at / o as in stock.mjs
// st (every key optional):
//   face   "hidden" | "eyes" | "grin" | "open", or a number 0..3 for blends (default 0). Pass LINEAR ramps: the sub-timing of DESIGN 2.6 is
//          built in (0-1: locks bow, lids open last, shine at 0.8; 1-2: swing, muzzle out, teeth last; 2-3: 27 % anticipation, whip throw with
//          overshoot, ears, jaw). KC.faceAt(t, [[t0, state], ...]) makes that ramp with the right lengths (10 / 16 / 11 f up, 20 f down).
//   talk   0..1 (default 0): the grin opens to speak (jaw 0..14 deg); at "open" the jaw is already down, use `jaw` there
//   jaw    0..1 (default: from face; 1 = gape 28 deg), from state 2 up
//   laugh  0..1 (default 0): the state-3 laugh (jaw 28 <-> 16 on a 6 f cycle, bursts of 3 + 5 f pause, mask lift, lock shake), runs on st.t
//   part   0..1 hair parting = how far the lock roots are pulled to the sides (default: follows the 2-3 throw)
//   sway   lock sway phase in rad (default null = still): the wrong wind, 0.02 hh at the lock ends, 0.6 rad later per lock; swayAmp (default 1)
//   look   -1..1 (default 0): the back eyes slide (iris travel 0.45 x half W; + = screen right at yaw 180)
//   t      s (default 0): laugh cycle + ear flick (one ear, 3 f, every 40-70 f by hash, states 2-3)
//   front  "sweet" | "cold" (default sweet): the man's front face (DESIGN 1); from state 1 his front face is frozen (blink off)
//   rim    colour or true (#9fb0e6; default off): the moon rim on the upper screen-left hair contour, back views
//   lod    "hero" | "medium" | "wide" (default by k: >= 470, >= 300, below; DESIGN 2.8: medium adds an amber disc behind each eye and drops
//          whiskers, dots and small spots; wide is meant for states 0-1 only)
// Size: hair 1.04 hh wide (2.1 flared at state 3: use k <= 400 there), top -0.62, lock ends +0.62 round the head centre; hyena face 0.64 x 0.80 (chin +0.66 at full gape);
// ears 0.30 x 0.32 at (+-0.36, -0.38), to -0.56. Origin = the stock figure's (floor point under the pelvis). Nothing is held. Back face shows from |yaw| ~ 87 (profile: half
// face on the contour) to 180; in front views only the locks, the flared hair and the raised ears show past the head.
// Layers: front views = everything in the stock back-hair layer; back views (|yaw| > 120) = over neck and collar, under the near arm.
// Also logs a second head (logHead) the size of the hair mass (width 1.04 hh, to 2.08 with the state-3 throw) so facecheck guards the hair, not the skull.
// Deterministic: hashes only. Colours of the face: COL below (DESIGN 2.3); hair, bead, sheen come from the person's palette.
import { makeStock, drawStock } from "./folklore/stock/stock.mjs";
import MAN from "./folklore/stock/man.mjs";
import { INK, n, D2R, clamp, lerp, mix, uid, pathD, smoothD, line, ellipse, inkW, lineW, P2, toScreen, capLocal } from "./folklore/stock/draw.mjs";
import { logHead } from "./limbs.mjs";

export const COL = { fur: "#c9a66b", furS: "#9a7a4e", pale: "#e2cda0", spot: "#4a3426", muzzle: "#2b1d1c", rim: "#1c1216", iris: "#f2b33a", shine: "#ffd76a",
  pupil: "#0b0710", tooth: "#f1e6c8", toothS: "#cdbb92", gum: "#7a2e3e", mouth: "#2a0c18", throat: "#14060e", nose: "#1c1216", nostril: "#050308",
  noseHi: "#6a5560", tongue: "#b8505e", tongueL: "#8a3a48", earRim: "#8a6a48", earIn: "#b9826e", earPocket: "#4a3426", dark: "#0b0710", moon: "#9fb0e6" };
export const IDENTITY = { owner: "kishi", head: "fine", hair: "locks", face: "clean", garment: "pano", palette: "wine" };
const FACES = { hidden: 0, eyes: 1, grin: 2, open: 3 };

const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const hash = (i, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
const backOut = (u) => { u = clamp(u); const c1 = 2.2, v = u - 1; return 1 + (c1 + 1) * v * v * v + c1 * v * v; };   // overshoots ~15 %
const fillP = (d, fill, extra = "") => `<path d="${d}" fill="${fill}"${extra}/>`;
const strokeP = (d, col, w, extra = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;

// ---------------------------------------------------------------- the person and the draw call
export function kishi(identity = {}) {
  const p = makeStock("man", { ...IDENTITY, ...identity });
  p.def = { ...p.def, hair: kishiHair };
  return p;
}
export function draw(person, pose = {}, at = {}, st = {}, o = {}) {
  const S = stateOf(st), ex = typeof pose.expr === "object" && pose.expr ? { ...pose.expr } : pose.expr ? { state: pose.expr } : {};
  if (st.front === "cold") ex.state = "cold";
  const p2 = { ...pose, kishi: st, expr: ex };
  if (S.s >= 0.5 || st.front === "cold") { ex.blink = 0; p2.blink = 0; }            // the tell: back eyes open = front face frozen
  else if (ex.blink == null && pose.blink == null) ex.blink = 0.2;                  // sweet: calm lids
  return drawStock(person, p2, at, o);
}
// a linear state ramp with the DESIGN 2.6 lengths: cues = [[t, state], ...] (state number or name), each change STARTS at its t
export function faceAt(t, cues, fps = 30) {
  let s = 0;
  for (const [t0, v] of cues) {
    const to = typeof v === "string" ? FACES[v] ?? 0 : v;
    if (t < t0) break;
    let u = s, left = (t - t0) * fps;
    while (u !== to && left > 0) { const up = to > u, nx = up ? Math.min(to, Math.floor(u + 1e-9) + 1) : to, len = up ? [10, 16, 11][Math.floor(u + 1e-9)] * (nx - u) / 1 : 20, d = Math.min(left, len); u += (nx - u) * (d / len); left -= d; if (d < len) break; }
    s = u;
  }
  return s;
}

// ---------------------------------------------------------------- state -> the values that move
export function stateOf(st = {}) {
  const s = clamp(typeof st.face === "string" ? FACES[st.face] ?? 0 : +st.face || 0, 0, 3), e1 = clamp(s), e2 = clamp(s - 1), e3 = clamp(s - 2), t = st.t ?? 0;
  const ant = e3 > 0 && e3 < 0.27 ? Math.sin(Math.PI * e3 / 0.27) : 0, thr = smooth((e3 - 0.27) / 0.5);
  const lw = clamp(st.laugh ?? 0) * thr, ph = ((t % 0.7667) + 0.7667) % 0.7667, beat = ph < 0.6 ? 0.5 - 0.5 * Math.cos(2 * Math.PI * ph / 0.2) : 0;
  let J = smooth((e3 - 0.27) / 0.45) * (1 - 0.43 * beat * lw);
  J += (1 - J) * 0.5 * clamp(st.talk ?? 0) * smooth(e2 / 0.5);
  if (st.jaw != null) J = clamp(st.jaw) * smooth(e2 / 0.5);
  const fr = Math.floor(t * 30 + 1e-6), bi = Math.floor(fr / 55), f0 = bi * 55 + 10 + Math.floor(hash(bi, 3) * 30);
  return { s, e1, e2, e3, ant, thr, J, t, bow: smooth(e1 / 0.6), lid: smooth((e1 - 0.6) / 0.4), shine: e1 >= 0.8, swing: smooth(e2 / 0.625), push: smooth((e2 - 0.25) / 0.5),
    T: smooth((e2 - 0.625) / 0.375), E: 0.45 * smooth(e2 / 0.6) + 0.55 * backOut((e3 - 0.27) / 0.36) * (e3 > 0.27 ? 1 : 0), flick: s >= 2 && fr >= f0 && fr < f0 + 3 ? (hash(bi, 7) < 0.5 ? -1 : 1) : 0,
    part: st.part != null ? clamp(st.part) : thr, sway: st.sway == null ? null : st.sway, swayAmp: 0.02 * (st.swayAmp ?? 1), shake: 0.01 * beat * lw, look: clamp(st.look ?? 0, -1, 1),
    lift: 0.015 * beat * lw, zn: 0.02 + 0.13 * smooth((e2 - 0.25) / 0.5) + 0.14 * thr };
}

// ---------------------------------------------------------------- the back frame: face coords (x + = screen right at yaw 180, y down, z out of the back of the head)
// A tent-shaped plate behind the skull (DESIGN 2.7): X = x C + (d0 - tau |x|) g(y) sb + z sb; at yaw 145 that is the block shift 0.18, far side x0.6,
// near side x1.15; at profile both halves fold onto the back contour (0.60 behind the centre), so a shape split at its midline shows as a profile.
const ZL = 0.07;   // the locks lie this far over the face surface
function backFrame(F) {
  const sb = -F.s, cb = -F.cy, a = Math.abs(sb), t2 = smooth((a - 0.574) / 0.426), sg = sb < 0 ? -1 : 1;
  const C = (cb < 0 ? -1 : 1) * Math.pow(Math.abs(cb), 0.7), d0 = lerp(0.312, 0.6, t2), tau = lerp(lerp(0.2, 0.48, smooth((cb + 0.2) / 0.4)), 0.75, t2);
  const g = (y) => lerp(0.25, 1, smooth((y + 0.62) / 0.5)), dep = (x, y) => (d0 - tau * Math.min(Math.abs(x), 0.6)) * g(y);
  return { sb, cb, a, t2, C, k: F.k, F,
    X: (x, y, z = 0) => x * C + (dep(x, y) + z) * sb,
    M: (x, y, z = 0) => F.p(x * C + (dep(x, y) + z) * sb, y),
    scale: (x) => clamp(Math.abs(C - tau * (x < 0 ? -1 : 1) * sb), 0.45, 1.15),
    zc: (x, y) => dep(x, y) * cb - x * sb,
    far: (x) => x * sg > 0,                    // the half that turns away
    order: sg > 0 ? [1, -1] : [-1, 1] };       // far half first
}

// Catmull-Rom through face-coord points, `sub` samples per span
function dense(pts, closed, sub = 4) {
  const N = pts.length, out = [], gp = (i) => (closed ? pts[((i % N) + N) % N] : pts[clamp(i, 0, N - 1)]);
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p0 = gp(i - 1), p1 = gp(i), p2 = gp(i + 1), p3 = gp(i + 2);
    for (let j = 0; j < sub; j++) { const t = j / sub, tt = t * t, t3 = tt * t; out.push([0, 1].map((q) => 0.5 * (2 * p1[q] + (p2[q] - p0[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * tt + (3 * p1[q] - p0[q] - 3 * p2[q] + p3[q]) * t3))); }
  }
  if (!closed) out.push(pts[N - 1].slice());
  return out;
}
// a shape symmetric about the midline, from its right half (x >= 0, top midline point first, bottom one last) -> two screen polygons, far half first.
// Each half closes along the midline (0.006 past it, so the halves overlap and no seam shows); mp(x, y) -> screen point.
function sym(G, half, mp, sub = 4) {
  const mir = half.slice(1, -1).reverse().map((q) => [-q[0], q[1]]), full = dense(half.concat(mir), true, sub), nR = (half.length - 1) * sub;
  const top = half[0], bot = half[half.length - 1], nm = Math.max(2, Math.ceil(Math.abs(bot[1] - top[1]) / 0.04));
  const side = (sg) => {
    const run = sg > 0 ? full.slice(0, nR + 1) : full.slice(nR).concat([full[0]]).reverse();   // top -> bottom on that side
    const pts = run.map((q) => [sg * Math.max(0, sg * q[0]), q[1]]);
    for (let i = 0; i <= nm; i++) pts.push([-sg * 0.006, lerp(bot[1], top[1], i / nm)]);
    return pts.map((q) => mp(q[0], q[1]));
  };
  return G.order.map((sg) => side(sg));
}
const symSvg = (halves, fill, ink, w) => (ink ? halves.map((p) => strokeP(pathD(p), ink, 2 * w)).join("") : "") + halves.map((p) => fillP(pathD(p), fill)).join("");
const blob = (G, mp, pts, fill, extra) => fillP(smoothD(pts.map((q) => mp(q[0], q[1])), true, 0.35), fill, extra);

// ---------------------------------------------------------------- the hair: 10 locks, hinged on the root arc
const LW = 0.104, YC = 0.05, RYD = 0.67, AW = 0.52, NS = 18;   // FX-K: 18 spans (was 9: a 0.36 leaf fell between the samples)
const wOf = (y) => (y <= YC ? Math.sqrt(Math.max(0, 1 - ((YC - y) / RYD) ** 2)) : 1 - 0.1 * ((y - YC) / 0.57) ** 2);   // the mass profile: dome, then a slight taper
const rootY = (x) => -0.05 - 0.41 * Math.sqrt(Math.max(0, 1 - (x / 0.46) ** 2));                                       // the root arc
const HX = [0.034, 0.105, 0.187, 0.283, 0.398], PARTX = [0.14, 0.2, 0.26, 0.33, 0.41], A2 = [14, 7, 0, 0, 0], A3 = [70, 56, 42, 28, 14];   // FX-K item 8: the throw, degrees from straight down (root -> tip chord)
const endY = (i) => 0.62 - 0.006 * (i - 1) ** 2;
const BEADS = { "-1": [1, 3, 5], 1: [2, 4, 5] };   // L1, L3, L5, R2, R4, R5
// FX-K item 1 (FABLE-CHECK): the state-1 eye gap = a leaf 0.16 x 0.36 per side, top point (0.15, -0.24), widest at y -0.12, bottom point (0.13, +0.12).
// leafP = its width profile 0..1 (pointed ends), leafX = its centre line. State 2 = an outward bow, full on y -0.20..-0.08: BOW2 (L1, L2, L3).
// Measured (yaw 180): the check's 0.14 / 0.12 with a 0.08 lower ease gave an opening of 0.37 at eye height and 0.28 at the mouth (30 % of each eye under
// L1 / R1); its targets 0.46 / 0.36 need L1 0.18, L3 0.03 (L3 lay over the outer eye corner) and eases a rope can make: in from y -0.42 (0.08 was one
// 0.18 sideways kink), out to y 0.36. The targets win.
const leafP = (y) => (y <= -0.24 || y >= 0.12 ? 0 : y < -0.12 ? 1 - ((-0.12 - y) / 0.12) ** 2 : 1 - ((y + 0.12) / 0.24) ** 2);
const leafX = (y) => 0.15 - 0.02 * (y + 0.24) / 0.36;
const openP = (y) => smooth((y + 0.42) / 0.22) * (1 - smooth((y + 0.08) / 0.44));
const LEAF = [-0.036, 0.124, 0], BOW2 = [0.18, 0.12, 0.03];

function lockPts(S, sg, i) {
  const hx0 = HX[i - 1], hx = lerp(hx0, PARTX[i - 1], S.part), y0 = rootY(hx0), ye = endY(i);
  const b1 = i <= 3 ? LEAF[i - 1] * S.bow * (1 - S.swing) : 0, b2 = i <= 3 ? BOW2[i - 1] * S.swing * (1 - S.thr) : 0;
  const xn = (y) => (i - 0.5) * LW * wOf(y) + b1 * leafP(y) + b2 * openP(y);
  const f = backOut((S.e3 - 0.27 - 0.035 * (i - 1)) / 0.55) * (S.e3 > 0.27 ? 1 : 0), a2 = A2[i - 1] * S.swing * (1 - 0.2 * S.ant) * (1 - clamp(f)), a3 = A3[i - 1] * f;
  const sw = (S.sway == null ? 0 : S.swayAmp * Math.sin(S.sway - 0.6 * i)) + S.shake * (i % 2 ? 1 : -1);
  const pts = [[hx, rootY(hx)]], ws = [];
  for (let j = 0; j <= NS; j++) {
    const y = lerp(y0, ye, j / NS);
    ws.push(Math.max(0.05, LW * Math.max(0.62, wOf(y)) * (1 - 0.23 * smooth((j / NS - 0.75) / 0.25))));
    if (j === NS) break;
    const y1 = lerp(y0, ye, (j + 1) / NS), dx = xn(y1) - xn(y), dy = y1 - y, v = (j + 0.5) / NS, an = (a2 * smooth(v / 0.2) + a3 * (1.3 - 0.9 * v)) * D2R, p = pts[j];
    pts.push([p[0] + dx * Math.cos(an) + dy * Math.sin(an), p[1] - dx * Math.sin(an) + dy * Math.cos(an)]);
  }
  return { pts: pts.map((p, j) => [sg * (p[0] + sw * (j / NS) ** 2), p[1]]), ws };
}
// centre line + widths (px) -> outline polygon with a round end
function ribbon(C, W, from = 0) {
  const L = [], R = [], N = C.length;
  for (let j = from; j < N; j++) {
    const a = C[Math.max(0, j - 1)], b = C[Math.min(N - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, h = W[j] / 2;
    L.push([C[j][0] + nx * h, C[j][1] + ny * h]); R.push([C[j][0] - nx * h, C[j][1] - ny * h]);
  }
  const e = C[N - 1], p = C[N - 2], d = Math.hypot(e[0] - p[0], e[1] - p[1]) || 1, tip = [e[0] + (e[0] - p[0]) / d * W[N - 1] * 0.45, e[1] + (e[1] - p[1]) / d * W[N - 1] * 0.45];
  return { L, R, pts: L.concat([tip], R.reverse()) };
}
function buildLocks(G, S, c) {
  const k = G.k, list = [];
  for (const sg of G.order) for (let i = 5; i >= 1; i--) {
    const { pts, ws } = lockPts(S, sg, i), jm = (NS >> 1) + 1, xm = pts[jm][0], sc = G.scale(sg * 0.3);
    const Cs = pts.map((p) => G.M(p[0], p[1], ZL)), W = ws.map((w) => w * sc * k), rb = ribbon(Cs, W), rbI = ribbon(Cs, W, 2);
    const layer = G.cb > -0.17 && (G.F.back || G.zc(xm, pts[jm][1]) > 0) ? "front" : "back";
    list.push({ sg, i, Cs, W, rb, d: smoothD(rb.pts, true, 0.25), dInk: smoothD(rbI.pts, true, 0.25), layer, sc, bead: BEADS[sg].includes(i) });
  }
  return list;
}
function locksSvg(list, G, S, c, lod) {
  const k = G.k, lw = lineW(k), lit = mix(c.hair, c.sheen ?? "#3a3152", 0.5), tick = c.sheen ? mix(c.hair, c.sheen, 0.28) : c.hairS;
  // FX-K item 8: every lock = a lighter tone on its lit 40 % (screen left; the upper side once it is thrown flat), 7 chevron ticks, a 0.022 edge line
  const eW = Math.max(1.2, 0.022 * k), LIT = "#2a2136", TICK = "#0d0a14";
  let s = "";
  for (const L of list) s += strokeP(L.dInk, INK, 2 * inkW(k));
  for (const L of list) {
    s += fillP(L.d, c.hair);
    { const N = L.Cs.length, nrm = (j) => { const a = L.Cs[Math.max(0, j - 1)], b = L.Cs[Math.min(N - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; };
      const nm = nrm(N >> 1), side = -nm[0] - 0.6 * nm[1] > 0 ? 1 : -1, offs = (fr) => L.Cs.map((p, j) => { const q = nrm(j), h = L.W[j] / 2 * fr * side; return [p[0] + q[0] * h, p[1] + q[1] * h]; }).slice(1);
      s += fillP(smoothD(offs(0.96).concat(offs(0.2).reverse()), true, 0.2), LIT); }
    const nL = L.rb.L.length, edgeR = L.rb.pts.slice(nL + 1), edgeL = L.rb.L;   // R is stored reversed (end -> root)
    s += strokeP(smoothD(edgeL, false, 0.3), COL.dark, eW) + strokeP(smoothD(edgeR, false, 0.3), COL.dark, eW);
    const at = (v) => { const u = v * NS, j = Math.min(NS - 1, Math.floor(u)), f = u - j, a = L.Cs[j], b = L.Cs[j + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return { c: [lerp(a[0], b[0], f), lerp(a[1], b[1], f)], t: [(b[0] - a[0]) / d, (b[1] - a[1]) / d], w: lerp(L.W[j], L.W[j + 1], f) }; };
    if (k >= 110) for (const v of [0.1, 0.225, 0.35, 0.475, 0.6, 0.725, 0.85]) {   // twist chevrons
      const q = at(v), h = q.w * 0.36, nx = -q.t[1], ny = q.t[0], dn = 0.03 * k;
      s += strokeP(`M${n(q.c[0] + nx * h - q.t[0] * dn * 0.4)},${n(q.c[1] + ny * h - q.t[1] * dn * 0.4)} L${n(q.c[0] + q.t[0] * dn * 0.6)},${n(q.c[1] + q.t[1] * dn * 0.6)} L${n(q.c[0] - nx * h - q.t[0] * dn * 0.4)},${n(q.c[1] - ny * h - q.t[1] * dn * 0.4)}`, TICK, Math.max(1, 0.022 * k));
    }
    if (k >= 110 && L.sg < 0 && L.i >= 3) {   // sheen on the 3 locks nearest the light (screen left)
      const a = at(0.3), b = at(0.4), e = at(0.5), off = (q) => [q.c[0] - q.t[1] * -q.w * 0.22, q.c[1] + q.t[0] * -q.w * 0.22];
      s += strokeP(smoothD([off(a), off(b), off(e)], false, 0.3), c.sheen ?? "#3a3152", Math.max(1.2, 0.02 * k));
    }
    if (L.bead) {
      const e = at(0.995), rx = Math.max(1.8, 0.05 * k * Math.max(0.8, L.sc)), ry = Math.max(1.8, 0.05 * k);   // r 0.05, on the tip
      s += ellipse(e.c, rx, ry, c.bead ?? "#c9a24a", { stroke: INK, sw: Math.max(0.8, lw * 0.9) });
      if (k >= 110) s += strokeP(`M${n(e.c[0] - rx * 0.1)},${n(e.c[1] + ry * 0.55)} Q${n(e.c[0] + rx * 0.6)},${n(e.c[1] + ry * 0.5)} ${n(e.c[0] + rx * 0.62)},${n(e.c[1] - ry * 0.1)}`, c.beadS ?? "#9a7a30", lw) +
        ellipse([e.c[0] - rx * 0.35, e.c[1] - ry * 0.35], rx * 0.22, ry * 0.22, mix(c.bead ?? "#c9a24a", "#ffffff", 0.55));
    }
  }
  return s;
}
// the dome behind the head in front views (the stock cap is the crown there; this is the halo past it)
function domeSvg(G, c) {
  const o = [];
  for (let j = 0; j <= 14; j++) { const tau = lerp(Math.PI - 0.165, 0.165, j / 14); o.push([AW * Math.cos(tau), YC - RYD * Math.sin(tau)]); }
  for (const x of [0.44, 0.33, 0.2, 0.07, -0.07, -0.2, -0.33, -0.44]) o.push([x, rootY(x * 0.95) + 0.07]);
  const d = smoothD(o.map((q) => G.M(q[0], q[1], ZL)), true, 0.3);
  return strokeP(d, INK, 2 * inkW(G.k)) + fillP(d, c.hair);
}
// longitude lines from the crown to each lock root (back views, over the stock cap)
function longitudes(G, S) {
  let s = "";
  for (const sg of [-1, 1]) for (let i = 0; i <= 5; i++) {
    if (i === 0 && sg > 0) continue;
    const hx = i === 0 ? 0 : lerp(HX[i - 1], PARTX[i - 1], S.part) + LW * 0.33 * (i < 5 ? 1 : 0.9), pts = [[sg * i * LW * wOf(-0.585), -0.585], [sg * lerp(i * LW * wOf(-0.5), hx, 0.5), -0.52], [sg * hx, rootY(Math.min(0.45, hx)) + 0.01]];
    s += strokeP(smoothD(pts.map((q) => G.M(q[0], q[1], ZL)), false, 0.3), COL.dark, lineW(G.k) * 1.2);
  }
  return s;
}

// ---------------------------------------------------------------- the hyena face (DESIGN 2.2), face coords at yaw 180
const lipY = (x) => { const ax = Math.abs(x); return ax <= 0.03 ? 0.225 + 0.02 * ax / 0.03 : 0.245 - 0.075 * Math.pow(Math.min(1, (ax - 0.03) / 0.18), 1.3); };
const SPOTS = (() => {   // FX-K item 4a: 26 spots in rows, r 0.022-0.045 (forehead 5 / 6 / 3, 1 per temple, 5 per cheek); keep = the 14 biggest (medium, wide)
  const o = [];
  for (const [y, xs, r] of [[-0.35, [-0.14, -0.07, 0, 0.07, 0.14], 0.023], [-0.295, [-0.18, -0.105, -0.035, 0.035, 0.105, 0.18], 0.03], [-0.24, [-0.07, 0, 0.07], 0.024], [-0.13, [-0.268, 0.268], 0.034]]) for (const x of xs) o.push([x, y, r]);
  for (const sg of [-1, 1]) for (const [x, y, r] of [[0.272, -0.04, 0.038], [0.29, 0.05, 0.045], [0.262, 0.14, 0.04], [0.24, 0.045, 0.026], [0.228, 0.2, 0.028]]) o.push([sg * x, y, r]);
  const cutR = o.map((q) => q[2]).sort((a, b) => b - a)[13];
  return o.map(([x, y, r], i) => { const np = 3 + Math.floor(hash(i, 1) * 3), a0 = hash(i, 4) * 6.28;
    return { r, keep: r >= cutR, c: [x + (hash(i, 6) - 0.5) * 0.012, y + (hash(i, 8) - 0.5) * 0.008],
      pts: Array.from({ length: np + 2 }, (_, j) => { const a = a0 + (j / (np + 2)) * 6.283, q = r * (0.85 + 0.3 * hash(i * 9 + j, 5)); return [q * Math.cos(a), q * Math.sin(a) * 0.9]; }) }; });
})();

function faceSvg(G, S, lod, only) {
  const k = G.k, hero = lod === "hero", J = S.J, T = S.T, lift = S.lift, bg = 0.03 * S.thr, w18 = Math.max(1, 0.018 * k), w12 = Math.max(1, 0.012 * k), wC = Math.max(3, 0.03 * k);
  const muz = (x, y) => Math.max(0, 1 - (Math.abs(x) / 0.21) ** 2) * smooth((y + 0.12) / 0.26) * (1 - 0.45 * smooth((y - 0.26) / 0.2));
  const zf = (x, y) => 0.05 * Math.max(0, 1 - (x / 0.34) ** 2) + S.zn * muz(x, y);
  const mp = (x, y) => G.M(x, y - lift, zf(x, y)), mz = (dz) => (x, y) => G.M(x, y - lift, zf(x, y) + dz);
  // the lower jaw: shut coords (x, y) -> dropped; wj = how far below the hinge line
  const wj = (y) => clamp((y - 0.14) / 0.26), drop = 0.26 * J, open = (x) => (0.105 * T + 0.25 * J) * Math.pow(Math.max(0, 1 - (Math.abs(x) / 0.215) ** 2), 0.7);
  const rimY = (x) => lipY(x) + open(x);
  const mj = (x, y) => G.M(x * (1 - 0.1 * J * wj(y)), y + drop * wj(y), zf(x, y) * (1 - 0.3 * J) - 0.03 * J);        // outer jaw contour
  const mr = (x, y) => G.M(x, y, zf(x, lipY(x)) * (1 - 0.3 * J) - 0.03 * J);                                           // points given at their open y (rim, lower teeth)
  let s = "";
  // the eyes (section 8) as a closure: `only` = "eyes" returns them alone, without the brow (the state-1 gap layer, FX-K item 1)
  const eyes = (brow) => { let s = "";
  if (S.lid > 0.03) for (const sg of G.order) {
    const cx = sg * 0.15, cy = -0.14, hh = 0.0425 * S.lid, inn = mp(sg * 0.075, cy + 0.01), out = mp(sg * 0.225, cy - 0.01), wpx = Math.abs(out[0] - inn[0]);
    if (wpx < 0.04 * k) continue;                                            // folded away (far eye near profile)
    const top = mp(cx, cy - 2 * hh), bot = mp(cx, cy + 2 * hh - 2 * 0.015 * T), mid = mp(cx, cy + 0.6 * hh), ce = mp(cx + S.look * 0.45 * 0.075, cy), sx = wpx / (0.15 * k);
    const dE = `M${n(inn[0])},${n(inn[1])} Q${n(top[0])},${n(top[1])} ${n(out[0])},${n(out[1])} Q${n(bot[0])},${n(bot[1])} ${n(inn[0])},${n(inn[1])} Z`, eid = uid("ke");
    if (lod !== "hero") s += ellipse(mp(cx, cy), 0.11 * k * sx, 0.11 * k * (brow ? 1 : 0.62), COL.iris, { op: 0.35 });
    s += strokeP(dE, COL.rim, 2 * 0.025 * k) + fillP(dE, COL.iris) + `<clipPath id="${eid}"><path d="${dE}"/></clipPath><g clip-path="url(#${eid})">` +
      fillP(`M${n(inn[0])},${n(inn[1])} Q${n(mid[0])},${n(mid[1])} ${n(out[0])},${n(out[1])} Q${n(bot[0])},${n(bot[1])} ${n(inn[0])},${n(inn[1])} Z`, COL.shine) +
      ellipse(ce, lerp(0.022, 0.014, S.thr) * k * Math.max(0.6, sx), lerp(0.022, 0.014, S.thr) * k, COL.pupil) +
      (S.shine ? ellipse([ce[0] - 0.022 * k * sx, ce[1] - 0.016 * k], Math.max(1, 0.012 * k), Math.max(1, 0.012 * k), "#ffffff") : "") + "</g>";
    if (!brow) continue;
    // brow ridge: a shade wedge sloping 12 deg down toward the nose, its lower edge cuts the top of the eye
    const br = [[0.05, -0.178], [0.15, -0.226], [0.255, -0.238], [0.25, -0.196], [0.15, -0.172], [0.058, -0.146]].map((q) => mp(sg * q[0], q[1]));
    s += fillP(smoothD(br, true, 0.25), COL.furS) + strokeP(smoothD(br.slice(3), false, 0.3), COL.rim, wC * 0.6);
  }
  return s; };
  if (only === "eyes") return eyes(false);
  // 1 fur mask + ruff scallops + contour
  const maskHalf = [[0, -0.4], [0.12, -0.388], [0.24, -0.34], [0.292, -0.2], [0.32 + bg, -0.06], [0.312 + bg, 0.05], [0.27 + bg * 0.5, 0.16], [0.225, 0.24], [0.17, 0.3], [0.09, 0.375], [0, 0.4]];
  const mask = sym(G, maskHalf, mp), cid = uid("km");
  let ruff = "";
  for (const sg of G.order) for (let j = 0; j < 5; j++) {   // FX-K item 4b: 5 cheek tufts with round ends (tip r 0.015), none above y -0.10
    const y = -0.06 + 0.07 * j, x0 = (y < 0.05 ? 0.312 : 0.312 - (y - 0.05) * 0.42) + bg;
    ruff += smoothD([[x0 - 0.04, y - 0.034], [x0 + 0.02, y - 0.026], [x0 + 0.045, y - 0.004], [x0 + 0.058, y + 0.014], [x0 + 0.043, y + 0.03], [x0 - 0.04, y + 0.034]].map((q) => mp(sg * q[0], q[1])), true, 0.3) + " "; }
  s += strokeP(ruff, COL.rim, 2 * wC) + mask.map((p) => strokeP(pathD(p), COL.rim, 2 * wC)).join("") + fillP(ruff, COL.fur) + mask.map((p) => fillP(pathD(p), COL.fur)).join("");
  s += `<clipPath id="${cid}">${mask.map((p) => `<path d="${pathD(p)}"/>`).join("")}</clipPath>`;
  // 2 hard shade on the screen-right 30 %, pale patches, brow shade
  const xs = mask.flat().map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), ys = mask.flat().map((p) => p[1]);
  let on = `<rect x="${n(x1 - (x1 - x0) * 0.3)}" y="${n(Math.min(...ys))}" width="${n((x1 - x0) * 0.3 + 2)}" height="${n(Math.max(...ys) - Math.min(...ys))}" fill="${COL.furS}"/>`;
  const ell = (cx, cy, rx, ry, m = mp) => Array.from({ length: 10 }, (_, i) => [cx + rx * Math.cos(i * 0.6283), cy + ry * Math.sin(i * 0.6283)]);
  for (const sg of G.order) on += blob(G, mp, ell(sg * 0.155, -0.05, 0.075, 0.04), COL.pale) + blob(G, mp, ell(sg * 0.14, -0.245, 0.024, 0.02), COL.pale);
  // 3 spots
  const sMin = k >= 300 ? 7 : Math.min(7, 0.045 * k);   // minimum drawn radius, px (the 14 biggest below hero)
  for (const sp of SPOTS) if (hero || sp.keep) { const f = hero ? 1 : Math.min(1.5, Math.max(1, sMin / (sp.r * k))); on += blob(G, mp, sp.pts.map((q) => [sp.c[0] + q[0] * f, sp.c[1] + q[1] * f]), COL.spot); }
  s += `<g clip-path="url(#${cid})">${on}</g>`;
  // 4 muzzle shield, tear stripes, nose wrinkles
  // FX-K item 4c: the shield starts at y 0.00, 0.34 wide at the nose; the bridge above it is fur with one shade wedge
  const shield = sym(G, [[0, 0.0], [0.07, 0.012], [0.125, 0.05], [0.16, 0.1], [0.172, 0.13], [0.19, 0.165], [0.2, 0.185], [0.1, 0.232], [0.03, 0.245], [0, 0.225]], mp);
  s += symSvg(sym(G, [[0, -0.15], [0.028, -0.1], [0.07, 0.012], [0, 0.012]], mp), COL.furS) + symSvg(shield, COL.muzzle);
  // the eye mask: a spot-brown patch 0.20 x 0.11 round each eye at 70 %, running down as the tear stripe to the mouth corner
  for (const sg of G.order) s += `<g opacity="0.7">` + blob(G, mp, ell(sg * 0.15, -0.14, 0.1, 0.055), COL.spot) + blob(G, mp, [[0.1, -0.1], [0.2, -0.1], [0.215, 0.0], [0.234, 0.15], [0.205, 0.165], [0.17, 0.02]].map((q) => [sg * q[0], q[1]]), COL.spot) + "</g>";
  if (S.thr > 0.3) for (const [y, w] of [[0.045, 0.06], [0.005, 0.05], [-0.035, 0.04]]) s += strokeP(smoothD([[-w, y + 0.012], [0, y - 0.008], [w, y + 0.012]].map((q) => mz(0.004)(q[0], q[1])), false, 0.4), COL.rim, w18, ` opacity="${n(S.thr)}"`);
  // 5 mouth: inside, throat, tongue, lower teeth, lower jaw + lip
  const XS = [-0.212, -0.19, -0.16, -0.12, -0.08, -0.04, 0, 0.04, 0.08, 0.12, 0.16, 0.19, 0.212];
  const tooth = (m, x, y0, w, h, kind, up) => {   // y0 = the gum line, the tooth points down (up = -1: up)
    const d = up, pts = kind === "inc" ? [[x - w / 2, y0], [x + w / 2, y0], [x + w / 2, y0 + d * h * 0.8], [x + w * 0.25, y0 + d * h], [x - w * 0.25, y0 + d * h], [x - w / 2, y0 + d * h * 0.8]]
      : kind === "can" ? [[x - w / 2, y0], [x + w / 2, y0], [x + w * 0.42, y0 + d * h * 0.45], [x + (x < 0 ? 0.004 : -0.004), y0 + d * h], [x - w * 0.42, y0 + d * h * 0.45]]
        : [[x - w / 2, y0], [x + w / 2, y0], [x + w * 0.3, y0 + d * h * 0.7], [x, y0 + d * h], [x - w * 0.3, y0 + d * h * 0.7]];
    const sc = pts.map((q) => m(q[0], q[1])), dd = smoothD(sc, true, kind === "inc" ? 0.15 : 0.2), a = m(x + w * 0.2, y0 + d * h * 0.2), b = m(x + w * 0.16, y0 + d * h * 0.62);
    return fillP(dd, COL.tooth, ` stroke="${COL.rim}" stroke-width="${n(k >= 150 ? w18 : 0.018 * k)}" stroke-linejoin="round"`) + (hero || k >= 300 ? strokeP(pathD([a, b], false), COL.toothS, w12) : "");
  };
  if (open(0) > 0.004) {
    const mid = uid("km"), inner = XS.map((x) => mp(x, lipY(x) - 0.004)).concat(XS.slice().reverse().map((x) => mr(x, rimY(x) + 0.012))), dIn = pathD(inner);
    s += `<clipPath id="${mid}"><path d="${dIn}"/></clipPath>` + fillP(dIn, COL.mouth) + `<g clip-path="url(#${mid})">`;
    if (J > 0.15) {
      const ty = lipY(0) + open(0) * 0.42, tg = rimY(0) - 0.095 - 0.02 * (S.lift ? 1 : 0), jm = Math.min(1, J * 1.7);
      s += fillP(smoothD(ell(0, ty, 0.05 * jm, 0.04 * jm).map((q) => mr(q[0], q[1])), true, 0.35), COL.throat);
      const tn = sym(G, [[0, tg - 0.07 * jm], [0.05 * jm, tg - 0.062 * jm], [0.08 * jm, tg - 0.01], [0.07 * jm, tg + 0.05], [0, tg + 0.07]], mr);
      s += symSvg(tn, COL.tongue) + strokeP(pathD([mr(0, tg - 0.05 * jm), mr(0, tg + 0.05)], false), COL.tongueL, w18);
    }
    for (const [x, w, h, kind] of [[0.015, 0.03, 0.035, "inc"], [0.045, 0.03, 0.035, "inc"], [0.073, 0.026, 0.032, "inc"], [0.105, 0.04, 0.08, "can"], [0.145, 0.034, 0.05, "cone"], [0.18, 0.03, 0.038, "cone"]])
      for (const sg of G.order) s += tooth(mr, sg * x, rimY(x) + 0.008, w, h * Math.min(1, open(x) / 0.05), kind, -1);
    s += "</g>";
  }
  const jawHalf = [[0, 0], [0.05, 0], [0.1, 0], [0.15, 0], [0.19, 0], [0.214, 0]].map(([x]) => [x, rimY(x)]);
  const jawOut = [[0.232, 0.185], [0.222, 0.245], [0.17, 0.3], [0.09, 0.375], [0, 0.4]];
  const jaw = (() => {   // rim points at their open y, outer contour dropped: map each with its own rule, so build the polygon by hand
    const side = (sg) => dense(jawHalf.map((q) => [q[0], q[1]]), false, 3).map((q) => mr(sg * q[0], q[1]))
      .concat(dense(jawOut, false, 3).map((q) => mj(sg * q[0], q[1])), [mj(-sg * 0.006, 0.4), mr(-sg * 0.006, rimY(0))]);
    return G.order.map(side);
  })();
  s += symSvg(jaw, COL.fur, COL.rim, wC * 1.2);
  const chinY = 0.4 + drop, jid = uid("km");
  s += `<clipPath id="${jid}">${jaw.map((p) => `<path d="${pathD(p)}"/>`).join("")}</clipPath><g clip-path="url(#${jid})">` +
    fillP(smoothD(ell(0, chinY - 0.055, 0.085, 0.045).map((q) => G.M(q[0], q[1], zf(q[0], 0.34) * (1 - 0.3 * J) - 0.03 * J)), true, 0.35), COL.pale);
  if (hero) for (const [x, y] of [[-0.045, -0.07], [-0.015, -0.05], [0.015, -0.05], [0.045, -0.07]]) s += ellipse(G.M(x, chinY + y, zf(x, 0.34) * (1 - 0.3 * J) - 0.03 * J), 0.008 * k, 0.008 * k, COL.spot);
  // black lower lip with 6 scallops along the rim
  const rimPts = XS.map((x) => mr(x, rimY(x) + 0.004));
  s += strokeP(smoothD(rimPts, false, 0.3), COL.rim, Math.max(2, 0.04 * k));
  for (const x of [-0.15, -0.09, -0.03, 0.03, 0.09, 0.15]) s += ellipse(mr(x, rimY(x) + 0.02), 0.022 * k * G.scale(x), 0.016 * k, COL.rim);
  s += "</g>";
  // 6 upper lip, gums, upper teeth
  if (T > 0.02) {
    const gum = XS.slice(1, -1).map((x) => mp(x, lipY(x) + 0.002)).concat(XS.slice(1, -1).reverse().map((x) => mp(x, lipY(x) + 0.004 + 0.024 * T * (1 - (x / 0.2) ** 2))));
    s += fillP(pathD(gum), COL.gum);
    const inc3 = !hero && k < 300;
    for (const [x, w, h, kind] of [[0.0175, 0.035, 0.04, "inc"], [0.0525, 0.035, 0.04, "inc"], [0.086, 0.032, 0.036, "inc"], [0.128, 0.045, 0.1, "can"], [0.168, 0.034, 0.05, "cone"], [0.198, 0.026, 0.036, "cone"]])
      for (const sg of G.order) s += tooth(mp, sg * x, lipY(x) + 0.016 * T * (1 - (x / 0.22) ** 2), w, h * smooth(T * 1.2), kind, 1);
  }
  const lip = [-0.25, -0.212, -0.16, -0.1, -0.03, 0, 0.03, 0.1, 0.16, 0.212, 0.25].map((x) => mp(x, Math.abs(x) > 0.22 ? 0.155 : lipY(x)));
  s += strokeP(smoothD(lip, false, 0.25), COL.rim, Math.max(1.5, 0.022 * k));
  // 7 nose
  const nz = mz(0.015), nose = sym(G, [[0, 0.092], [0.045, 0.095], [0.08, 0.112], [0.058, 0.16], [0.018, 0.182], [0, 0.178]], nz, 3);   // pad 0.16 x 0.09
  s += symSvg(nose, COL.nose);
  for (const sg of G.order) s += strokeP(smoothD([[0.018, 0.14], [0.036, 0.132], [0.044, 0.15]].map((q) => nz(sg * q[0], q[1])), false, 0.4), COL.nostril, Math.max(1.5, 0.02 * k));
  s += strokeP(pathD([nz(-0.035, 0.113), nz(0.022, 0.108)], false), COL.noseHi, w18) + strokeP(pathD([nz(0, 0.178), mp(0, 0.224)], false), COL.nostril, w18);
  // 8 eyes
  s += eyes(true);
  // 9 whisker dots + whiskers (hero only)
  if (hero) for (const sg of G.order) {
    for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) s += ellipse(mp(sg * (0.192 + 0.024 * q), 0.105 + 0.03 * r + 0.004 * q), w12, w12, COL.spot);
    for (let i = 0; i < 6; i++) { const y = 0.1 + 0.018 * i, a = (-18 + 9 * i) * D2R; s += strokeP(pathD([mp(sg * 0.25, y), mp(sg * (0.25 + 0.14 * Math.cos(a)), y + 0.14 * Math.sin(a))], false), COL.rim, w12, ' opacity="0.8"'); }
  }
  return s;
}
// FX-K item 1: the state-1 gap layer, over the locks: the two leaf gaps (dark inside, 0.03 contour on the lock edges round them) with the full eye in each.
// It fades with the 1 -> 2 swing (the real opening takes over); the locks bow round the same leaf (LEAF in lockPts).
function gapSvg(G, S, lod) {
  const op = S.bow * (1 - S.swing), eo = S.thr > 0 || S.bow < 0.02 ? 0 : 1 - smooth((S.e2 - 0.625) / 0.225); if (op < 0.02 && eo < 0.02) return "";   // eo: the eyes stay over L1 / R1 while those swing across them (1 -> 2), then hand over to the face
  let d = "";
  for (const sg of G.order) {
    const R = [], L = [];
    for (let j = 0; j <= 18; j++) { const y = lerp(-0.24, 0.12, j / 18), hw = 0.08 * leafP(y) * S.bow; R.push(G.M(sg * (leafX(y) + hw), y, ZL + 0.01)); L.push(G.M(sg * (leafX(y) - hw), y, ZL + 0.01)); }
    d += pathD(R.concat(L.reverse())) + " ";
  }
  return (op < 0.02 ? "" : fillP(d, COL.dark, ` stroke="${COL.dark}" stroke-width="${n(0.03 * G.k * S.bow)}" stroke-linejoin="round" opacity="${n(op)}"`)) + (eo < 0.02 ? "" : `<g opacity="${n(eo)}">` + faceSvg(G, S, lod, "eyes") + "</g>");
}
// crest tufts along the crown, running into the hair (over the hair from state 2.5)
function crestSvg(G, S) {
  const g = smooth((S.e3 - 0.3) / 0.5); if (g <= 0.02) return "";
  let d = "";
  for (const [x, h, lean] of [[-0.11, 0.1, -0.05], [-0.055, 0.15, -0.025], [0, 0.18, 0], [0.055, 0.15, 0.025], [0.11, 0.1, 0.05]])
    d += pathD([[x - 0.034, -0.36], [x + lean * g, -0.4 - h * g], [x + 0.034, -0.36]].map((q) => G.M(q[0], q[1], 0.06))) + " ";
  return strokeP(d, COL.rim, Math.max(2, 0.02 * G.k)) + fillP(d, COL.spot);
}
// one ear (DESIGN 2.2, FX-K item 4e): 0.30 x 0.32 at (+-0.36, -0.38) when up, tilted 20 deg outward, notch 0.05; cupped outward so it still has width in profile; from the front only its back shows
function earSvg(G, S, sg, over) {
  const E = clamp(S.E, 0, 1.15), k = G.k; if (E < 0.05) return "";
  const sc = 0.7 + 0.3 * Math.min(1, E), cx = 0.36, cy = -0.38 + 0.09 * (1 - Math.min(E, 1.1)), rx = 0.15 * sc * (S.flick === sg ? 0.72 : 1), ry = 0.16 * sc;
  const tl = 20 * D2R * Math.min(1, E), ct = Math.cos(tl), sl = Math.sin(tl), pts = [];
  const m = (x, y) => { const dx = x - cx, dy = y - cy, x2 = cx + dx * ct - dy * sl, y2 = cy + dx * sl + dy * ct; return G.M(sg * x2, y2, -0.04 - 0.7 * (x2 - cx)); };
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; let r = 1; if (sg < 0 && i === 10) r = 0.68; pts.push(m(cx + rx * r * Math.cos(a), cy + ry * r * Math.sin(a))); }   // i 10 = upper outer rim: the notch on his right ear
  const d = smoothD(pts, true, sg < 0 ? 0.28 : 0.35), wC = Math.max(3, 0.03 * k);
  let s = strokeP(d, COL.rim, 2 * wC) + fillP(d, G.cb < 0 ? COL.fur : COL.earRim);
  if (G.cb >= 0) {
    const inn = Array.from({ length: 10 }, (_, i) => m(cx - 0.012 + rx * 0.66 * Math.cos(i * 0.6283), cy + 0.02 + ry * 0.7 * Math.sin(i * 0.6283)));
    const pk = Array.from({ length: 8 }, (_, i) => m(cx - 0.03 + rx * 0.32 * Math.cos(i * 0.785), cy + 0.055 + ry * 0.42 * Math.sin(i * 0.785)));
    s += fillP(smoothD(inn, true, 0.35), COL.earIn) + fillP(smoothD(pk, true, 0.35), COL.earPocket);
    if (k >= 300) for (let i = 0; i < 4; i++) s += strokeP(pathD([m(cx - 0.07 + 0.04 * i, cy + ry * 0.92), m(cx - 0.075 + 0.045 * i, cy + ry * 0.6)], false), COL.pale, Math.max(1, 0.014 * k));
    if (over) for (let i = 0; i < 3; i++) { const x = cx - 0.08 + 0.07 * i, t = [[x - 0.03, cy + ry * 1.02], [x + 0.005, cy + ry * 0.66], [x + 0.035, cy + ry * 1.02]].map((q) => m(q[0], q[1])); s += fillP(pathD(t), COL.dark); }   // hair tufts on the base
  }
  return s;
}

// ---------------------------------------------------------------- the hair slot hook (replaces man.mjs hair for this person)
function kishiHair(F, c, ctx) {
  const st = ctx.pose.kishi ?? {}, S = stateOf(st), k = F.k, G = backFrame(F), lod = st.lod ?? (k >= 470 ? "hero" : k >= 300 ? "medium" : "wide");
  const ny = clamp(F.nod / 18, -1.4, 1.2) * 0.06 - (ctx.e.up ?? 0) * 0.06;
  const cap = capLocal(F, { vol: 1.22, side: -0.12 + ny, nape: 0.34, fringe: -0.4 + ny, temple: -0.36 + ny, backY: -0.2 });
  F.napeShade = 0.2;
  const locks = buildLocks(G, S, c), inBack = locks.filter((L) => L.layer === "back"), inFront = locks.filter((L) => L.layer === "front");
  const faceOn = G.cb > -0.05 && S.s > 0.02, earsOver = S.E >= 0.5, ears = (over) => (S.E < 0.05 ? "" : G.order.map((sg) => earSvg(G, S, sg, over)).join(""));
  let back = "", front = "";
  const ul = [[-0.47, -0.3], [0.47, -0.3], [0.5, 0.1], [0.44, 0.42], [0.2, 0.54], [-0.2, 0.54], [-0.44, 0.42], [-0.5, 0.1]].map((q) => G.M(q[0], q[1], 0)), ulD = smoothD(ul, true, 0.3);
  // FX-K item 1: in state 1 the face lies in the dark of the hair (the eyes alone show, in the gap layer); the dark lifts with the 1 -> 2 swing
  const veil = faceOn && S.swing < 0.98 ? fillP(ulD, COL.dark, ` opacity="${n(1 - S.swing)}"`) : "", gap = faceOn ? gapSvg(G, S, lod) : "";
  if (F.back) {
    front += fillP(ulD, COL.dark) + longitudes(G, S) + (earsOver ? "" : ears(false)) + (faceOn ? faceSvg(G, S, lod) + veil : "") + locksSvg(inFront, G, S, c, lod) + gap + (earsOver ? ears(true) : "") + (faceOn ? crestSvg(G, S) : "");
    if (st.rim) {   // the moon rim on the upper screen-left contour of the cap
      const pts = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.02 + 0.4 * i / 8); pts.push(F.p(F.rx * 1.22 * Math.cos(a), 1.05 * F.ry * 1.22 * Math.sin(a))); }
      front += strokeP(smoothD(pts, false, 0.3), st.rim === true ? COL.moon : st.rim, Math.max(2, 0.007 * k));
    }
  } else {
    back += (G.cb < 0 ? ears(false) : "") + domeSvg(G, c) + locksSvg(inBack, G, S, c, lod);
    if (G.cb >= 0) front += (earsOver ? "" : ears(false)) + (faceOn ? faceSvg(G, S, lod) + veil : "");
    front += locksSvg(inFront, G, S, c, lod) + (G.cb >= 0 ? gap : "");
    if (G.cb >= 0) front += (earsOver ? ears(true) : "") + (faceOn ? crestSvg(G, S) : "");
  }
  // the hair mass as a second head for the face-cross gate (DESIGN 4)
  logHead({ owner: ctx.owner, head: [F.x, F.y], rot: F.tilt, headH: k, headW: (1.04 + 1.04 * S.thr) * k, jaw: F.p(0, F.chin * F.ry), neckTop: F.p(0, 0.32), neckBase: P2(ctx.R.torso.neck), k: 1,
    view: F.back ? "back" : F.as > 0.7 ? "side" : "front" });
  return { cap, fill: "hair", shade: "hairS", back, front };
}
export const _internal = { backFrame, lockPts, stateOf, kishiHair, MAN, toScreen };

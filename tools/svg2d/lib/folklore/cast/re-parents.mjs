// The Red Envelope: THE PARENTS' BODIES (C1, Opus, 22 Dec 2026). A kind, grieving couple of about fifty: she in a dark plum jacket with cream piping and a grey skirt, he in a dark blue jacket, both rounder and softer than the young ones.
// ============================== USAGE ==============================
//   import { motherBody, fatherBody, parent } from "./re-parents.mjs";     RE.resetIds() + RE.mood(..) first in every frame
//   const b = motherBody(pose, st) | fatherBody(pose, st)  -> { back, front, hands, handsUnder, at: { headAt: { x, y, k, yaw, pitch, roll }, neck, chest, handL, handR (screen left / right grip points), near, far (hand points), env: { x, y, k, ang }, feet } }
//   DRAW ORDER one person: head.back, b.back, b.front, head.front, b.hands.   (b.handsUnder is already inside b.hands, before the envelope.)
//   parent("mother" | "father", pose, { ...st, face: {head options: expr, look, talk, blink, tears ...} }) -> { svg, at } = body + head in the right order: the short way.
//   st: { head: [x, y] = where the HEAD CENTRE stands at rest (RP.VIEWS.<view>.people.mother)  |  x, y = base of the neck (bust) or the floor under the body (all others),
//         k px per hh, flip true = faces screen LEFT, lean deg (+ forward), twist -1..1, sh 0..1 shoulders up, breath (1), t, seed, sway -1..1 cloth lag, light 1 | -1,
//         near, far = what an arm does: { pose (re-hands HANDS), grip: [x, y] | wrist: [x, y] SCREEN px, ang, bend, side, mix 0..1 (from the rest arm to there), hide }; left out = the pose's own arm }
//   MOTHER  run   (4)  arms open, hurrying to him; phase = steps (1 = one foot; ~0.26 s each), she moves 0.84 hh per step by herself (st.x / st.head stay where phase 0 stood)
//           bust  (5-10, 31) chest up. act: "env" (default) both hands hold the open envelope before her, env: { open, notes, ring, hair } | "arm" one hand reaches out (arm: [x, y] = the point on his arm it lies on), the other on her heart |
//                     "heart" both hands on her chest | "free" arms hang.   look 0..1 = she bends over the envelope and looks in (sets lean + head pitch)
//           stand (5)  beside the doorway, hands folded before her
//           burst (31) in the door, out of breath, the open envelope in the raised near hand, the other hand thrown out: "Don't!"; u 0..1 = she comes in (one step + the arms go up)
//   FATHER  run   (4)  like hers | stand (5) hands folded, a little bent | crouch (6) before the fire bowl, u 0..1 = he reaches out and lays the little shoes in (shoes leave his hand at .7; at.bowl = where they land); shoes: false = empty hands
// Pure functions of (t, numbers).
import * as RE from "../../legend-re-look.mjs";
import * as RX from "../../legend-re-props.mjs";
import { limb, skin } from "./re-hands.mjs";
import { motherHead, fatherHead } from "./re-heads.mjs";
import { logLeg } from "../../limbs.mjs";
const { M, E, clamp, lerp, mix } = RE;
const { path, sample, tubePts, taperLine, form, line, fill, plum, ease, ss, r1, D, TAU } = RX;
// ---------- rig: typed units (100 = hh; y 0 = base of the neck or the floor) -> warps -> screen
function rig(org, hp, st, warps = []) {
  const f = st.flip ? -1 : 1, s = st.k / 100, X = st.head ? st.head[0] - (hp[0] - org[0]) * s * f : st.x, Y = st.head ? st.head[1] - (hp[1] - org[1]) * s : st.y;
  const W = (p) => warps.reduce((q, g) => g(q), [p[0], p[1]]), T = (p) => { const q = W(p); return [X + (q[0] - org[0]) * s * f, Y + (q[1] - org[1]) * s, ...(p[2] ? [1] : [])]; };
  const R = { k: st.k, s, f, st, T, P: (L) => L.map(T), w: Math.max(3, 0.021 * st.k), sh: [(st.light ?? 1) * 0.045 * st.k, -0.03 * st.k], rot: (p) => { const a = W(p), b = W([p[0], p[1] - 5]); return Math.atan2(b[0] - a[0], a[1] - b[1]) / D; } };
  R.part = (L, c, d, inside = "", o = {}) => form(R.P(L), c, { w: R.w, shade: d, sh: R.sh, inside, ...o }); R.fold = (L, c, w = 0.026) => taperLine(R.P(L), w * R.k, { col: c, a: 0.2, b: 0.6 }); R.flat = (L, c, op) => fill(path(R.P(L)), c, op); R.ln = (L, c, w) => line(path(R.P(L), false), c, w * R.k);
  return R;
}
const rotW = (px, py, h, deg) => { const a0 = (deg ?? 0) * D; return ([x, y]) => { const a = a0 * ss(0, 1, (py - y) / h + 0.1), dx = x - px, dy = y - py, c = Math.cos(a), s = Math.sin(a); return [px + dx * c - dy * s, py + dx * s + dy * c]; }; };
const chestW = (cx, cy, r, st, amp = 2.2) => { const b = (st.breath ?? 1) * Math.sin(TAU * (st.t ?? 0) / (st.fast ? 1.05 : 3.6) + (st.seed ?? 1) * 1.7) * amp * (st.fast ? 1.9 : 1), sh = (st.sh ?? 0) * 12, tw = (st.twist ?? 0) * 8; return ([x, y]) => { const v = Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r)); return [x + (x - cx) * v * b * 0.006 + tw * v, y - (b + sh) * v]; }; };
const swayW = (y0, h, st) => { const a = (st.sway ?? 0) * 12 + Math.sin(TAU * (st.t ?? 0) / 4.3 + (st.seed ?? 1)) * 1.5; return ([x, y]) => [x + a * ss(0, 1, (y - y0) / h), y]; };
// ---------- clothes
const LOOK = { mother: () => ({ c: M.plum, d: M.plumD, trim: mix(M.plum, M.mflower, 0.72), mot: mix(M.plum, M.mflower, 0.2), arm: [0.205, 0.195, 0.195, 0.215], hand: "lin" }), father: () => ({ c: M.coat, d: M.coatD, trim: mix(M.coat, M.mflower, 0.45), mot: null, arm: [0.22, 0.205, 0.185, 0.19], hand: "jun" }) };
// arm: joints and hand from re-hands, the sleeve is ours: one soft tube shoulder - elbow - wrist, a turned cuff, the hollow under it
function armOf(R, C, name, who, d, o = {}) {
  const c = { ...d, ...(o ?? {}) }; if (c.hide) return { arm: "", under: "", over: "", at: null }; const F = R.f, S = R.T(d.S), k = R.k; let g = o?.grip, wr = o?.wrist ?? (g ? undefined : R.T(d.W));
  if (c.mix !== undefined && (g || o?.wrist)) { const z = R.T(d.W), m = clamp(c.mix), q = g ?? o.wrist, v = [lerp(z[0], q[0], m), lerp(z[1], q[1], m)]; if (g) g = v; else wr = v; }
  const ang = o?.ang !== undefined ? o.ang : c.ang === undefined || o?.pose || o?.grip || o?.wrist ? undefined : F > 0 ? c.ang : 180 - c.ang;
  const r = limb({ from: S, pose: c.pose ?? "rest", ...(g ? { grip: g } : { wrist: wr }), ang, to2: c.to2, u: c.u, bend: (c.bend ?? 1) * F, side: (c.side ?? 1) * F, k, who: C.hand, sleeve: false, light: R.st.light ?? 1, owner: `${who}.${name}`, fore: c.fore, l: c.l });
  const El = r.elbow, W = r.at.wrist ?? wr, a = Math.atan2(W[1] - El[1], W[0] - El[0]), len = Math.hypot(W[0] - El[0], W[1] - El[1]), cu = Math.max(0.3 * len, len - 0.1 * k), Cw = [El[0] + Math.cos(a) * cu, El[1] + Math.sin(a) * cu], w = C.arm.map((v) => v * k), n = [-Math.sin(a), Math.cos(a)], hc = w[3];
  const sag = 0.05 * k, P = [S, [lerp(S[0], El[0], 0.5), lerp(S[1], El[1], 0.5) + sag * 0.4], El, [lerp(El[0], Cw[0], 0.5), lerp(El[1], Cw[1], 0.5) + sag], Cw], tube = tubePts(sample(P, 4), w, { root: true, tip: false }), at = (x, y) => [Cw[0] + Math.cos(a) * x * k + n[0] * y * hc, Cw[1] + Math.sin(a) * x * k + n[1] * y * hc];
  const ua = Math.atan2(El[1] - S[1], El[0] - S[0]), turn = Math.sin(a - ua), sg = turn >= 0 ? 1 : -1, pit = [El[0] + n[0] * sg * w[1] * 0.85, El[1] + n[1] * sg * w[1] * 0.85];
  // the shoulder flows out of the jacket: no ink where sleeve and jacket are one cloth. Outer line from the top of the shoulder, inner line from the armpit
  const C0 = sample(P, 4), N = C0.length, side = (z) => C0.map((c, i) => { const p = C0[Math.max(0, i - 1)], q = C0[Math.min(N - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, v = i / (N - 1) * 3, j = Math.min(2, Math.floor(v)), h = lerp(w[j], w[j + 1], ease(v - j)); return [c[0] - (q[1] - p[1]) / l * h * z, c[1] + (q[0] - p[0]) / l * h * z]; });
  const cc = R.T([0, d.S[1] + 45]), A = side(1), B = side(-1), out = (A[0][0] - S[0]) * (S[0] - cc[0]) + (A[0][1] - S[1]) * (S[1] - cc[1]) >= 0 ? 1 : -1, O = out > 0 ? A : B, I = out > 0 ? B : A;
  let an = Math.atan2(O[0][1] - S[1], O[0][0] - S[0]); const cap = [], h0 = w[0]; for (let i = 0; i < 9; i++) { const nx = an + out * 0.26; if (Math.sin(an) < -0.97 || (i && Math.sin(nx) > Math.sin(an))) break; an = nx; cap.unshift([S[0] + Math.cos(an) * h0, S[1] + Math.sin(an) * h0]); }
  const st2 = (L) => { const q = path(L, false), at2 = `fill="none" stroke="${E.ink}" stroke-width="${r1(R.w * 2)}" stroke-linecap="round" stroke-linejoin="round"`; return `<path d="${q}" ${at2}/>`; };
  let s = form([at(0, -0.98), at(0.03, 0), at(0, 0.98), at(-0.06, 0.6), at(-0.06, -0.6)], C.d, { w: R.w }) + r.arm + st2([...cap, ...O]) + st2(I.slice(3)) + form(tube, C.c, { w: 0, shade: C.d, sh: [R.sh[0] * 0.8, R.sh[1] * 0.8], inside: Math.abs(turn) > 0.3 ? taperLine([pit, [lerp(pit[0], El[0], 0.5), lerp(pit[1], El[1], 0.5)], [El[0] - Math.cos(ua) * 0.05 * k, El[1] - Math.sin(ua) * 0.05 * k]], 0.034 * k, { col: mix(C.d, E.ink, 0.35), a: 0, b: 0.8 }) : "" }) + line(path([...I.slice(0, 3).reverse(), ...[0.4, 0.8, 1.2, 1.6, 2, 2.4, 2.8].map((z) => { const b0 = Math.atan2(I[0][1] - S[1], I[0][0] - S[0]) + out * -z; return [S[0] + Math.cos(b0) * h0, S[1] + Math.sin(b0) * h0]; }).slice(0, cap.length ? 3 : 7)], false), C.c, Math.max(2.5, 0.014 * k));   // no hairline where sleeve and jacket are one cloth
  s += form([at(-0.13, -1.06), at(-0.02, -1.1), at(0.015, -0.9), at(0.045, 0), at(0.015, 0.9), at(-0.02, 1.1), at(-0.13, 1.06), at(-0.09, 0)], who === "mother" ? C.c : mix(C.c, C.trim, 0.35), { w: R.w * 0.9, shade: C.d, sh: [R.sh[0] * 0.6, R.sh[1] * 0.6], inside: line(path([at(-0.045, -1.1), at(-0.015, 0), at(-0.045, 1.1)], false), C.trim, 0.022 * k) });
  return { ...r, arm: s };
}
const neckOf = (R, y) => { const sk = skin(); return R.part([[-12, y - 50], [-13, y - 26], [-16, y - 8], [2, y + 6], [18, y - 8], [15, y - 26], [16, y - 50]], sk.f, null, R.flat([[-14, y - 50], [-13, y - 30], [3, y - 15], [15, y - 25], [18, y - 50]], M.skinS)); };
const knot = (R, x, y, c) => { const a = R.T([x - 8, y]), b = R.T([x + 5, y]); return line(`M${r1(a[0])} ${r1(a[1])}L${r1(b[0])} ${r1(b[1])}`, E.ink, 0.045 * R.k + R.w) + line(`M${r1(a[0])} ${r1(a[1])}L${r1(b[0])} ${r1(b[1])}`, c, 0.04 * R.k) + `<circle cx="${r1(b[0])}" cy="${r1(b[1])}" r="${r1(0.034 * R.k)}" fill="${c}" stroke="${E.ink}" stroke-width="${r1(R.w * 0.6)}"/>`; };
// jacket from the neck (typed at y) down to y + len, 3/4 to the right
function jacket(R, C, who, y, len) {
  const m = who === "mother", b = y + len, L = m ? [[-14, y - 13, 1], [-32, y - 5], [-46, y + 11], [-48, y + 50], [-45, y + 92], [-44, y + 128], [-49, y + 170], [-56, b, 1], [0, b + 6], [55, b, 1], [48, y + 170], [43, y + 126], [45, y + 90], [45, y + 48], [41, y + 9], [28, y - 5], [16, y - 13, 1]]
    : [[-15, y - 13, 1], [-36, y - 4], [-53, y + 13], [-55, y + 55], [-51, y + 100], [-50, y + 140], [-52, y + 180], [-55, b, 1], [0, b + 5], [54, b, 1], [51, y + 180], [49, y + 138], [50, y + 96], [51, y + 50], [47, y + 11], [31, y - 5], [16, y - 13, 1]];
  let ins = R.flat([[L[2][0] - 10, y + 60], [-34, y + 100], [-30, y + 140], [-38, b + 9], [-70, b + 9]], C.d, 0.75);
  if (m) { const q = [[-26, 34], [8, 62], [-14, 100], [24, 120], [-28, 154], [6, 172], [34, 190], [-34, 214], [14, 226], [32, 44]].filter((z) => z[1] < len - 6); ins += q.map(([x, v], i) => { const z = R.T([x, y + v]); return plum(z[0], z[1], 0.075 * R.k, C.mot, null, i * 1.3); }).join("");
    ins += R.ln([[4, y + 8], [22, y + 20], [35, y + 40], [40, y + 70]], C.trim, 0.024) + R.fold([[38, y + 72], [36, y + 130], [40, b]], C.d, 0.02) + R.ln([[-60, b - 7], [0, b - 1], [60, b - 7]], C.trim, 0.024); }
  else ins += R.ln([[4, y + 8], [9, y + 60], [10, y + 130], [11, b + 5]], mix(C.d, E.ink, 0.3), 0.018) + R.fold([[-20, y + 128], [-4, y + 134], [6, y + 132]], C.d) + (len > 170 ? R.part([[20, y + 150, 1], [42, y + 149, 1], [41, y + 154, 1], [20, y + 155, 1]], C.d, null, "", { w: R.w * 0.5 }) : "");
  ins += R.fold([[-34, y + 104], [-20, y + 112], [-6, y + 110]], C.d) + R.fold([[42, y + 108], [30, y + 116], [20, y + 116]], C.d);
  let s = neckOf(R, y) + R.part(L, C.c, C.d, ins);
  s += R.part([[-13, y - 31, 1], [-18, y - 10], [2, y + 9, 1], [19, y - 10], [16, y - 30, 1], [4, y - 14, 1]], C.c, C.d, R.ln([[-13, y - 28], [4, y - 10], [16, y - 27]], C.trim, 0.022), { w: R.w * 0.9, sh: [R.sh[0] * 0.5, R.sh[1] * 0.5] });
  s += m ? knot(R, 6, y + 11, C.trim) + knot(R, 34, y + 40, C.trim) : [16, 58, 100].map((v) => knot(R, 9, y + v, C.trim)).join("");
  return s;
}
// ---------- legs. gait: x (hh/100 from the body), lift; a planted foot stays where it stands on the floor
const gait = (ph, st) => [0, 1].map((i) => { const c = (((ph + i) / 2) % 1 + 1) % 1; return c < 0.5 ? { x: st * (0.5 - c * 2), lift: 0, pitch: c > 0.4 ? (c - 0.4) * 260 : 0 } : { x: st * (-0.5 + ease((c - 0.5) * 2)), lift: Math.sin(Math.PI * (c - 0.5) * 2), pitch: 34 * Math.cos(Math.PI * (c - 0.5) * 2) }; });
const shoe = (R, [x, y], pitch = 0, sc = 1) => { const c = Math.cos(pitch * D) * sc, s = Math.sin(pitch * D) * sc, q = ([u, v, z]) => [x + u * c - v * s, y + u * s + v * c, z]; return R.part([[-14, -6], [-15, 10], [-12, 17, 1], [30, 17, 1], [41, 13], [36, 3], [14, -5], [8, -10]].map(q), M.shoe, mix(M.shoe, E.ink, 0.5), "", { w: R.w * 0.9 }) ; };
const legLog = (R, who, i, hip, kn, an, planted) => logLeg({ owner: `${who}.leg${i ? "R" : "L"}`, fig: who, hip: R.T(hip), knee: R.T(kn), ankle: R.T(an), heel: R.T([an[0] - 14, an[1] + 17]), toe: R.T([an[0] + 40, an[1] + 17]), k: 1, headH: R.k, fwd: [R.f, 0], planted, pelvis: R.T([0, hip[1]]) });
function skirt(R, G, top) {
  const F = G.map((g, i) => [g.x + (i ? 4 : -4), -17 - g.lift * 16 - (i ? 4 : 0), g.pitch * 0.7]), a = Math.min(F[0][0], F[1][0]) - 38, b = Math.max(F[0][0], F[1][0]) + 38, L = [[-44, top, 1], [-52, top + 70], [lerp(-52, a, 0.6), -150], [a, -30, 1], [lerp(a, b, 0.25), -20], [lerp(a, b, 0.5), -17], [lerp(a, b, 0.78), -21], [b, -34, 1], [lerp(52, b, 0.6), -150], [50, top + 70], [44, top, 1]];
  F.forEach((f, i) => legLog(R, "mother", i, [i ? 10 : -10, top], [lerp(i ? 10 : -10, f[0], 0.5) + 8, top / 2], f, !G[i].lift));
  const fo = (u) => [[lerp(-40, 40, u), top], [lerp(-50, 50, u), top / 2], [lerp(a, b, u), -14]];
  return shoe(R, F[1], F[1][2], 0.88) + shoe(R, F[0], F[0][2], 0.88) + R.part(L, M.gskirt, M.gskirtD, [0.14, 0.32, 0.5, 0.68, 0.86].map((u, i) => i % 2 ? R.fold(fo(u), M.gskirtD, 0.03) : R.flat([...fo(u), ...fo(u + 0.07).reverse()], M.gskirtD, 0.75)).join(""));
}
function trouLeg(R, hip, an, bend, who, i, planted, pitch, straight = false) {
  const dx = an[0] - hip[0], dy = an[1] - hip[1], LG = straight ? Math.hypot(dx, dy) / 2 + 0.25 : 160, d = Math.min(Math.hypot(dx, dy), 2 * LG - 0.5), a = Math.atan2(dy, dx) - Math.acos(clamp(d / 2 / LG, -1, 1)) * bend, kn = [hip[0] + Math.cos(a) * LG, hip[1] + Math.sin(a) * LG]; legLog(R, who, i, hip, kn, an, planted);
  const P = R.P([hip, kn, [an[0], an[1] + 2]]), k = R.k; return shoe(R, an, pitch) + form(tubePts(sample(P, 5), [0.3 * k, 0.225 * k, 0.17 * k], { tip: false, root: true }), M.trou, { w: R.w, shade: M.trouD, sh: R.sh, inside: R.fold([[kn[0] - 14, kn[1] + 6], [kn[0], kn[1] + 2], [kn[0] + 16, kn[1] + 8]], M.trouD) });
}
const headAt = (R, p, o) => { const q = R.T(p), r = R.rot([p[0], p[1] + 30]); return { x: q[0], y: q[1], k: R.k, yaw: (o.yaw ?? 28) * R.f, pitch: o.pitch ?? 0, roll: ((o.roll ?? 0) + r * 0.7) * R.f }; };
function pack(R, bk, torso, far, near, at, prop = "", nearTop = true) {
  const g = (h) => h.at?.grip ?? h.at?.wrist, a = g(near), b = g(far), l = !b || (a && a[0] <= b[0]) ? a : b, r = l === a ? b : a;
  return { back: bk, front: torso + far.arm + (nearTop ? "" : near.arm), handsUnder: far.under + near.under, hands: far.under + near.under + prop + far.over + (nearTop ? near.arm : "") + near.over, at: { ...at, handL: l, handR: r, near: near.at, far: far.at } };
}
// ---------- the open envelope between two hands (or in one)
const envAt = (R, p, ang, o = {}) => { const q = R.T(p), a = ang * R.f, e = { x: q[0], y: q[1], k: R.k * (o.size ?? 1.0), ang: a }; return { e, p: RX.envelope({ ...e, open: 1, notes: 0.35, ring: false, print: true, ...o }) }; };

// ================================================================ MOTHER
const MOTHER = {
  bust(st) {
    const C = LOOK.mother(), act = st.act ?? "env", lk = ease(st.look ?? 0), hp = [4 + 5 * lk, -63 + 5 * lk], R = rig([0, 0], [4, -63], st, [chestW(0, 60, 75, st), rotW(0, 200, 210, (st.lean ?? 0) + 5 * lk)]);
    let nr = { S: [-37, 26], W: [-52, 190], bend: 1, pose: "rest", side: -1, l: [0.86, 0.68] }, fr = { S: [33, 25], W: [48, 190], bend: -1, pose: "rest", side: 1, l: [0.84, 0.66] }, no = st.near, fo = st.far, prop = "", env = null;
    if (act === "env") { const { e, p } = envAt(R, [18, 142 + 1.5 * Math.sin(TAU * (st.t ?? 0) / 3.6)], -3, { size: 1.12, ...st.env }); env = { ...e, at: p.at }; prop = p.svg; const l = R.f > 0 ? p.at.gripL : p.at.gripR, r = R.f > 0 ? p.at.gripR : p.at.gripL, i = 0.07 * R.k * R.f; nr = { ...nr, W: [-20, 160] }; fr = { ...fr, W: [50, 150] };
      no = { pose: "holdEdge", grip: [l[0] + i, l[1] + 0.05 * R.k], side: 1, bend: 1, ...st.near }; fo = { pose: "holdEdge", grip: [r[0] - i, r[1] + 0.05 * R.k], side: -1, bend: -1, ...st.far }; }
    else if (act === "arm") { fr = { ...fr, W: [105, 70], bend: 1, pose: "flat", side: -1 }; if (st.arm) fo = { grip: st.arm, ...st.far }; nr = { ...nr, W: [2, 88], bend: 1, pose: "flat", side: 1, ang: -38 }; }
    else if (act === "heart") { nr = { ...nr, W: [0, 92], bend: 1, pose: "flat", side: 1, ang: -36 }; fr = { ...fr, W: [28, 104], bend: 1, pose: "flat", side: -1, ang: 205 }; }
    const far = armOf(R, C, "far", "mother", fr, fo), near = armOf(R, C, "near", "mother", nr, no);
    return pack(R, "", jacket(R, C, "mother", 0, 250), far, near, { headAt: headAt(R, hp, { yaw: st.yaw ?? 30, pitch: 22 * lk }), neck: R.T([0, 0]), chest: R.T([0, 70]), env }, prop);
  },
  whole(st, o = {}) {
    const C = LOOK.mother(), ph = st.phase ?? 0, str = o.stride ?? 0, root = ph * str, Y = -510, G = str ? gait(ph, str) : [{ x: -9, lift: 0, pitch: 0 }, { x: 12, lift: 0, pitch: 0 }], bob = str ? -5 * Math.abs(Math.sin(Math.PI * ph)) : 0, mv = ([x, y]) => [x + root, y + bob], mv0 = ([x, y]) => [x + root, y];
    const R = rig([0, 0], [5, Y - 63], st, [chestW(0, Y + 60, 75, st), rotW(0, -310, 110, (st.lean ?? 0) + (o.lean ?? 0)), mv]), R0 = rig([0, 0], [5, Y - 63], st, [swayW(-300, 300, st), mv0]);
    const low = skirt(R0, G, -318), ar = o.arms(R, ph, C), far = armOf(R, C, "far", "mother", { S: [33, Y + 26], ...ar.far }, { ...ar.farO, ...st.far }), near = armOf(R, C, "near", "mother", { S: [-37, Y + 27], ...ar.near }, { ...ar.nearO, ...st.near });
    return pack(R, "", low + jacket(R, C, "mother", Y, 226), far, near, { headAt: headAt(R, [5, Y - 63], { yaw: st.yaw ?? o.yaw ?? 28, pitch: o.pitch, roll: o.roll }), neck: R.T([0, Y]), chest: R.T([0, Y + 70]), env: ar.env, feet: G.map((g) => R0.T([g.x, 0])) }, ar.prop ?? "");
  },
  stand(st) { return MOTHER.whole(st, { pitch: 5, arms: () => ({ near: { W: [-4, -334], bend: 1, pose: "clasp", side: 1, ang: -2, l: [0.88, 0.68] }, far: { W: [34, -340], bend: -1, l: [0.88, 0.66], pose: "flat", side: -1, ang: 196 } }) }); },
  run(st) { const w = Math.sin(Math.PI * (st.phase ?? 0)) * 6; return MOTHER.whole({ ...st, sway: (st.sway ?? 0) - 0.5 }, { stride: 84, lean: 14, yaw: 32, pitch: -4, arms: () => ({ near: { W: [68, -430 + w], bend: 1, pose: "palmUp", side: 1, l: [1.05, 0.82] }, far: { W: [122, -492 - w], bend: 1, pose: "palmUp", side: 1, l: [1.05, 0.82] } }) }); },
  burst(st) {
    const u = ease(st.u ?? 1), k = st.k; void k; return MOTHER.whole({ fast: true, ...st, phase: (st.phase ?? 0) + lerp(0, 0.45, u), sh: (st.sh ?? 0) + 0.35 }, { stride: 62, lean: lerp(2, 8, u), yaw: 24, arms: (R) => { const w = [lerp(-130, -112, u), lerp(-466, -500, u)], { e, p } = envAt(R, [w[0] + 3, w[1] - 46], lerp(4, -12, u), { size: 0.86, notes: 0.3, ...st.env });
      return { env: { ...e, at: p.at }, prop: p.svg, near: { W: w, bend: -1, pose: "holdFront", side: 1, l: [0.9, 0.72] }, nearO: { pose: "holdEdge", grip: [p.at.bottom[0], p.at.bottom[1] - 0.06 * R.k], ang: R.f > 0 ? -80 : -100 }, far: { W: [lerp(108, 118, u), lerp(-446, -508, u)], bend: 1, pose: "stop", side: 1 } }; } });
  },
};
export const MOTHER_POSES = ["run", "bust", "stand", "burst"];
export function motherBody(pose, st) { if (!MOTHER_POSES.includes(pose)) throw new Error(`motherBody: no pose "${pose}" (have ${MOTHER_POSES.join(", ")})`); return MOTHER[pose](st); }

// ================================================================ FATHER
const FATHER = {
  whole(st, o) {
    const C = LOOK.father(), ph = st.phase ?? 0, str = o.stride ?? 0, root = ph * str, Y = -536, G = str ? gait(ph, str) : [{ x: -13, lift: 0, pitch: 0 }, { x: 13, lift: 0, pitch: 0 }], bob = str ? -6 * Math.abs(Math.sin(Math.PI * ph)) + 6 : 2, mv = ([x, y]) => [x + root, y + bob], mv0 = ([x, y]) => [x + root, y];
    const R = rig([0, 0], [6, Y - 63], st, [chestW(0, Y + 60, 80, st), rotW(0, -320, 120, (st.lean ?? 0) + (o.lean ?? 0)), mv]), R0 = rig([0, 0], [6, Y - 63], st, [mv0]);
    const leg = (i) => trouLeg(R0, [i ? 17 : -17, -328 + bob], [G[i].x + (i ? 5 : -5), -17 - G[i].lift * 52 - (i ? 4 : 0)], 1, "father", i, !G[i].lift, G[i].pitch, !str), ar = o.arms(ph), far = armOf(R, C, "far", "father", { S: [38, Y + 29], ...ar.far }, st.far), near = armOf(R, C, "near", "father", { S: [-42, Y + 30], ...ar.near }, st.near);
    return pack(R, "", leg(1) + leg(0) + jacket(R, C, "father", Y, 238), far, near, { headAt: headAt(R, [6, Y - 63], { yaw: st.yaw ?? o.yaw ?? 28, pitch: o.pitch }), neck: R.T([0, Y]), chest: R.T([0, Y + 70]), feet: G.map((g) => R0.T([g.x, 0])) });
  },
  stand(st) { return FATHER.whole(st, { lean: 3, pitch: 7, arms: () => ({ near: { W: [-6, -350], bend: 1, pose: "clasp", side: 1, ang: -2, l: [0.98, 0.72] }, far: { W: [38, -356], bend: -1, l: [0.96, 0.7], pose: "flat", side: -1, ang: 196 } }) }); },
  run(st) { const w = Math.sin(Math.PI * (st.phase ?? 0)) * 7; return FATHER.whole(st, { stride: 100, lean: 13, yaw: 32, arms: () => ({ near: { W: [70, -444 - w], bend: 1, pose: "palmUp", side: 1 }, far: { W: [130, -500 + w], bend: 1, pose: "palmUp", side: 1 } }) }); },
  // side on, squatting on his heels before the bowl (its middle at about x 168)
  crouch(st) {
    const C = LOOK.father(), u = ease((st.u ?? 0) / 0.7), v = ease(((st.u ?? 0) - 0.72) / 0.28), re = u * (1 - 0.55 * v), hp = [44, -288], R = rig([0, 0], hp, st, [chestW(0, -170, 80, st, 1.8), rotW(-30, -60, 130, (st.lean ?? 0) + 7 * re)]), R0 = rig([0, 0], hp, st, []);
    const th = (hip, kn, an, i) => { legLog(R0, "father", i, hip, kn, an, true); const k = R.k, q = (A, B, w) => tubePts(sample(R0.P([A, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 3], B]), 4), w.map((z) => z * k), { root: true }); return shoe(R0, an, 0) + form(q([an[0] + 2, an[1] + 2], kn, [0.17, 0.2, 0.22]), M.trou, { w: R.w, shade: M.trouD, sh: R.sh }) + form(q(hip, kn, [0.32, 0.29, 0.235]), M.trou, { w: R.w, shade: M.trouD, sh: R.sh, inside: R0.fold([[kn[0] - 60, kn[1] + 26], [kn[0] - 38, kn[1] + 14], [kn[0] - 20, kn[1] + 14]], M.trouD) }); };
    const farLeg = th([-26, -62], [84, -128], [40, -17], 1), nearLeg = th([-38, -56], [62, -108], [10, -17], 0);
    const Y = -224, neck = R.part([[8, Y - 34], [4, Y - 8], [2, Y + 14], [30, Y + 20], [42, Y + 4], [40, Y - 26]], skin().f, null, R.flat([[4, Y - 40], [16, Y - 18], [44, Y - 8], [50, Y - 40]], M.skinS));
    const torso = R.part([[2, Y - 6, 1], [-24, Y + 4], [-50, Y + 32], [-70, Y + 84], [-77, Y + 140], [-72, -40], [-54, -28, 1], [10, -36], [46, -62], [50, -110], [58, Y + 70], [58, Y + 40], [44, Y + 14, 1]], C.c, C.d, R.flat([[-90, Y + 60], [-52, Y + 80], [-50, -70], [-30, -20], [-90, -20]], C.d, 0.8) + R.fold([[36, -72], [10, -92], [-14, -96]], C.d, 0.035) + R.fold([[44, -100], [22, -114], [4, -114]], C.d, 0.03) + R.fold([[-20, -46], [-8, -72], [10, -80]], C.d, 0.03));
    const collar = R.part([[0, Y - 24, 1], [-5, Y - 2], [24, Y + 20], [44, Y + 20, 1], [45, Y + 2], [22, Y - 2]], C.c, C.d, R.ln([[0, Y - 21], [22, Y + 1], [44, Y + 4]], C.trim, 0.022), { w: R.w * 0.9, sh: [R.sh[0] * 0.5, R.sh[1] * 0.5] });
    const land = R0.T([168, -52]), hold = R.T([lerp(98, 158, re), lerp(-150, -92, re)]), far = armOf(R, C, "far", "father", { S: [34, Y + 42], W: [lerp(104, 166, re), lerp(-140, -84, re)], bend: 1, l: [0.95, 0.75], pose: "palmUp", side: 1 }, st.far), near = armOf(R, C, "near", "father", { S: [-14, Y + 44], W: [lerp(84, 140, re), lerp(-146, -92, re)], bend: 1, pose: "palmUp", side: 1 }, st.near);
    const g = near.at?.grip ?? hold, sp = v <= 0 ? [g[0] + 0.06 * R.k * R.f, g[1] - 0.02 * R.k] : [lerp(g[0], land[0], v), lerp(g[1], land[1], v * v)]; void hold;
    const prop = st.shoes === false ? "" : RX.shoes({ x: sp[0], y: sp[1], k: R.k * 1.05, ang: -4 * R.f + 10 * v * R.f, flip: R.f < 0 }).svg;
    const p = pack(R, "", farLeg + neck + torso + collar + nearLeg, far, near, { headAt: headAt(R, hp, { yaw: st.yaw ?? 62, pitch: 14, roll: 6 }), neck: R.T([20, Y]), chest: R.T([20, Y + 60]), bowl: land, feet: [R0.T([10, 0]), R0.T([40, 0])] });
    return { ...p, front: farLeg + far.arm + neck + torso + collar + nearLeg, hands: far.under + near.under + far.over + prop + near.arm + near.over };
  },
};
export const FATHER_POSES = ["run", "stand", "crouch"];
export function fatherBody(pose, st) { if (!FATHER_POSES.includes(pose)) throw new Error(`fatherBody: no pose "${pose}" (have ${FATHER_POSES.join(", ")})`); return FATHER[pose](st); }
export function parent(who, pose, st = {}) {
  const b = (who === "father" ? fatherBody : motherBody)(pose, st), h = (who === "father" ? fatherHead : motherHead)({ ...b.at.headAt, t: st.t, seed: st.seed ?? (who === "father" ? 5 : 3), ...st.face });
  return { svg: h.back + b.back + b.front + h.front + b.hands, at: { ...b.at, head: h.at } };
}

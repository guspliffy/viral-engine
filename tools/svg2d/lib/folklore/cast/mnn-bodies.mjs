// Manananggal: THE BODIES of Mateo and his mother (D3, 22 Dec 2026). Every part is a curve typed off key-I1 / I7 / I8; the poses without a key are drawn in the same proportions.
// ============================== USAGE ==============================
//   import { mateoBody, nanayBody, mateoHalf } from "./folklore/cast/mnn-bodies.mjs";     MN.resetIds() + MN.mood(..) first in every frame
//   const b = mateoBody(pose, st) | nanayBody(pose, st)   -> { back, front, handsUnder, hands, at }
//   DRAW ORDER: head.back, b.back, b.front, head.front, [b.handsUnder, the held thing,] b.hands.      head = mateoHead({ ...b.at.headAt, expr, look, t, ... })   (headAt = { x, y, k, yaw, pitch, roll }; override freely)
//      A thing IN the hands (bowl, sack, anklet): give st.split: true, draw it between handsUnder and hands. Without split everything is in `hands`.
//   st: { head: [x, y] = where the HEAD CENTRE stands at rest (take it from MP.VIEWS; lean, breath move away from there) | x, y = the pose's own point (busts: base of the neck; whole figures: the floor under the body), k (px per hh),
//         flip (true = faces screen left; all poses are typed facing right), lean deg (+ = forward), twist -1..1, sh 0..1 (shoulders up), breath (1; 0 = off, 2 = heavy), t, seed, sway -1..1 (cloth lags), light 1 | -1 (lamp / sun right | left),
//         rim: { side: -1 | 1, col, a }, split,
//         near, far = what an arm does (near = the arm closer to us): { pose (mnn-hands POSES), grip: [x, y] | wrist: [x, y] (SCREEN), ang (screen deg, left out = natural), to2 + u, bend, side, l, roll, holds, touch,
//                     mix 0..1 (the way from the pose's rest arm to grip / wrist: this is how an arm MOVES), top: true (the whole arm goes into b.hands, over the head or a held thing), behind: true (the hand stays in `front`, behind what comes after), hide: true } }
//   at: { headAt, neck, chest, waist, near, far (hand points: wrist, palm, tip, thumb, grip), handL, handR (the screen left / right hand's grip), shoulderL, shoulderR, miss: { near, far } (px an arm falls short: 0 = it reaches), ... }
//   MATEO  kneelFoot (key-I1; near and far default = both hands on a foot whose instep is at at.foot) | bust { view: "34" | "front" } | drag { u 0..1 how far he is pulled back; at.grab = the shirt at his nape } (whole, sits, heels dig) |
//          standBack (from behind 3/4, to the thighs; at.sleeve = where she holds him, at.bowl) | side (profile, to the knees) | hug (order: b.back, b.front, head, HER, b.hands: the near arm goes round her, the far one is behind her; far hand: at.far) |
//          kneelAsh (front 3/4, thighs at the bottom; near = the hand with the anklet) | half { grey 0..1 (default 1) } (key-I7: at.waist = the middle of the torn edge, at.waistW px, at.wingRootL / R on his back)
//   NANAY  ladder { u 0..1 she bends down and pulls } (whole; x, y = the lower foot's rung; far = the hand on the rail, near = the pulling hand) | bust { view } | turned (side-on, chest up; near arm goes back to his sleeve) |
//          kneelSmall (sits on her heels, whole; near strokes, far tips the sack) | standSack (whole; at.sack = the middle of the bundle, both hands round it) |
//          run { run: s | fall: s } (from the front, whole, 8 drawings: 4 of the run at 8 a second, then 4 of the fall in 0.7 s; give `fall` = seconds since the sun hits her; x, y = the floor; she grows by herself 5 % a drawing in the fall) |
//          allFours (key-I8; at.foot = { ankle, heel, toe }, foot: false leaves her front foot out and shows the shin's end at at.foot.ankle; the ground of her hands is 2.4 hh under the head centre)
//   mateoHalf({ x, y (HEAD CENTRE), k, flip, t, head: { head options }, wings: {}, petals: {}, near, far, grey, creep 0..1 (skin on the face) }) -> { back (wings), front, hands, at }: torso + head + D1's wings + D2's petals.
// Pure functions of (t, numbers).
import * as MN from "../../legend-mnn-look.mjs";
import { logLeg } from "../../limbs.mjs";
import { limb, path, poly, sample, tubePts, ink, taperLine, f1, l2, lineW, skinOf, sprig } from "./mnn-hands.mjs";
import { mateoHead } from "./mnn-heads.mjs";
const { M, E, mix, lerp, clamp, uid } = MN, D = Math.PI / 180, TAU = Math.PI * 2, ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---------- the rig: typed points (U units = one hh) -> warps -> screen
function rig(U, org, st, warps = []) {
  const k = st.k, f = st.flip ? -1 : 1, s = k / U, W = (p) => { let q = [p[0], p[1]]; for (const g of warps) q = g(q); return q; };
  const mk = (ox, oy) => {
    const T = (p) => { const q = W([p[0] + ox, p[1] + oy]); return [st.x + (q[0] - org[0]) * s * f, st.y + (q[1] - org[1]) * s, ...(p[2] ? [1] : [])]; };
    const R = { k, f, s, U, st, w: lineW(k), lt: st.light ?? 1, T, P: (L) => L.map(T), rot: (p) => { const a = T(p), b = T([p[0], p[1] - U * 0.05]); return Math.atan2(b[0] - a[0], a[1] - b[1]) / D; }, sub: (x, y) => mk(ox + x, oy + y) };
    R.line = (L, w = 0.6, o = {}) => taperLine(R.P(L), R.w * w, o); R.flat = (L, col, op = 1) => `<path d="${path(R.P(L))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
    return R;
  }; return mk(0, 0);
}
const rotW = (px, py, h, deg) => { const a0 = deg * D; return a0 ? ([x, y]) => { const a = a0 * ss(0, 1, (py - y) / h + 0.15), dx = x - px, dy = y - py, c = Math.cos(a), s = Math.sin(a); return [px + dx * c - dy * s, py + dx * s + dy * c]; } : (p) => p; };
const chestW = (cx, cy, r, st) => { const b = (st.breath ?? 1) * Math.sin(TAU * (st.t ?? 0) / 3.6 + (st.seed ?? 1) * 1.7), sh = (st.sh ?? 0) * 0.1 * r, tw = st.twist ?? 0; return ([x, y]) => { const v = Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r)); return [x + (x - cx) * v * b * 0.013 + tw * 0.07 * r * v, y - (b * 0.02 * r + sh) * v]; }; };
const swayW = (y0, h, st, amp = 1) => { const a = (st.sway ?? 0) * 0.07 * h + amp * 0.008 * h * Math.sin(TAU * (st.t ?? 0) / 4.3 + (st.seed ?? 1)); return ([x, y]) => [x + a * ss(0, 1, (y - y0) / h), y]; };
const placed = (U, org, hp, st) => { if (!st.head) return { x: 540, y: 960, k: 200, ...st }; const s = st.k / U, f = st.flip ? -1 : 1; return { ...st, x: st.head[0] - (hp[0] - org[0]) * s * f, y: st.head[1] - (hp[1] - org[1]) * s }; };
// a painted form: shadow tone, the light tone pushed toward the lamp, what lies on it, a rim, the ink. open: [i, j] = ink only along these typed points
function form(R, L, fill, shade, inside = "", o = {}) {
  const pts = o.raw ? L : R.P(L), d = path(pts), id = uid("b"), q = (o.sh ?? 0.05) * R.k, u = (x, y, at) => `<use href="#${id}"${x || y ? ` x="${f1(x)}" y="${f1(y)}"` : ""} ${at}/>`, w = o.w ?? R.w, rm = R.st.rim;
  let s = `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>` + u(0, 0, `fill="${shade ?? fill}"`) + `<g clip-path="url(#${id}c)">` + (shade ? u(q * R.lt, -q * 0.7, `fill="${fill}"`) : "") + inside;
  if (rm && o.rim !== 0) { const z = Math.max(4, 0.016 * R.k) + w / 2; s += `<path d="${d}M-9000 -9000H9000V9000H-9000Z" fill-rule="evenodd" transform="translate(${f1(-z * (rm.side ?? 1))} ${f1(z * 0.5)})" fill="${rm.col ?? E.rim}" opacity="${rm.a ?? 0.85}"/>`; }
  s += `</g>`; if (o.ink === 0) return s; const st = `fill="none" stroke="${E.ink}" stroke-linejoin="round" stroke-width="${f1(w)}"`, sw = w * 0.2;
  return s + (o.open ? ink(path(pts.slice(o.open[0], o.open[1]), false), w) : u(0, 0, st) + u(sw, sw, st));
}
const shirt = (R, L, inside, o) => form(R, L, M.shirt, M.shirtS, inside, o), trou = (R, L, inside, o) => form(R, L, M.trou, M.trouS, inside, o), blouse = (R, L, inside, o) => form(R, L, M.blouse, M.blouseS, inside, o);
const fold = (R, L, w = 0.55, c = M.shirtS) => R.line(L, w, { col: mix(c, E.ink, 0.4), a: 0.15, b: 0.6 });
const neckOf = (R, L, shadow, g = 0) => { const sk = skinOf(g); return form(R, L, sk.f, null, R.flat(shadow, g ? M.tskinS : M.skinS), { rim: 0 }); };
const headAt = (R, p, o = {}) => { const q = R.T(p), r = R.rot([p[0], p[1] + R.U * 0.3]); return { x: q[0], y: q[1], k: R.k, yaw: (o.yaw ?? 25) * R.f, pitch: o.pitch ?? 0, roll: (o.roll ?? 0) * R.f + r }; };

// ---------- arms: d = the pose's own arm (typed units), o = the scene's wish (screen px)
function armOf(R, who, name, d, o = {}) {
  const c = { ...d, ...o }; if (c.hide) return { arm: "", under: "", over: "", at: null, miss: 0, hide: true };
  const F = R.f, S = R.T(d.S), own = !o.wrist && !o.grip, tgt = o.grip ?? o.wrist, side = (c.side ?? 1) * F, bend = (o.bend ?? (d.auto && !own ? ((tgt[0] - S[0]) * F >= 0 ? 1 : -1) : d.bend ?? 1)) * F;
  const ang = o.ang !== undefined ? o.ang : d.ang !== undefined && !o.pose && own ? (F > 0 ? d.ang : 180 - d.ang) : undefined; let g = o.grip, wr = o.wrist;
  if (own) { if (d.G) g = R.T(d.G); else wr = R.T(d.W); } else if (o.mix !== undefined) { const rest = R.T(d.W ?? d.G), m = clamp(o.mix); if (g) g = l2(rest, g, m); else wr = l2(rest, wr, m); }
  const r = limb({ from: S, pose: c.pose ?? "rest", ...(g ? { grip: g } : { wrist: wr }), ang, to2: c.to2, u: c.u, bend, side, k: R.k, who, l: c.l, light: R.lt, roll: c.roll, size: c.size, grey: c.grey, sleeve: c.sleeve, holds: c.holds, touch: c.touch, cover: c.cover ?? (c.behind ? "body" : undefined), flexMax: c.flexMax, elbow: d.El && own && !o.free ? R.T(d.El) : undefined, fore: c.fore ?? (d.l ? Math.min(1, (d.l[0] + d.l[1]) / 2.05) : 1), owner: `${who}.${name}`, edge: c.edge });
  if (d.seam && R.T(d.seam)) { const L = R.P(d.seam); r.arm += form(R, L, who === "mateo" ? M.shirt : M.blouse, null, "", { raw: 1, ink: 0, rim: 0 }); }
  return { ...r, top: c.top, behind: c.behind, noHand: c.noHand };
}
function pack(R, bk, torso, far, near, at, o = {}) {
  const inF = (a) => (a.top ? "" : a.arm) + (a.behind && !a.top && !a.noHand ? a.under + a.over : ""), hu = (a) => (a.behind && !a.top || a.noHand ? "" : a.under), ho = (a) => (a.top ? a.arm : "") + (a.behind && !a.top || a.noHand ? "" : a.over), hs = [near.at, far.at].filter(Boolean).sort((a, b) => a.grip[0] - b.grip[0]), sh = [R.T(o.S?.[0] ?? [-45, 12]), R.T(o.S?.[1] ?? [45, 12])].sort((a, b) => a[0] - b[0]);
  const under = (o.farFirst ? "" : hu(far) + hu(near)), split = R.st.split;
  const hands = (o.pre ?? "") + (split ? ho(far) + ho(near) : (far.top ? far.arm + hu(far) + ho({ ...far, top: 0 }) : hu(far) + ho(far)) + (near.top ? near.arm + hu(near) + ho({ ...near, top: 0 }) : hu(near) + ho(near)));
  return { back: bk + (o.farBack ? inF(far) : "") + (o.nearBack ? inF(near) : ""), front: torso + (o.farBack ? "" : inF(far)) + (o.nearBack ? "" : inF(near)) + (o.post ?? ""), handsUnder: split ? under : "", hands, at: { ...at, near: near.at, far: far.at, nearElbow: near.elbow, farElbow: far.elbow, handL: hs[0]?.grip, handR: hs[1]?.grip ?? hs[0]?.grip, shoulderL: sh[0], shoulderR: sh[1], miss: { near: near.miss, far: far.miss } } };
}

// ---------- the mother's skirt: one pattern per frame (wine, cream double check, a small flower in every other square)
function checks(R, rot = 0) {
  const id = uid("p"), c = 0.44 * R.k, h = c / 2, r = 0.022 * R.k, fl = (x, y) => [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([a, b]) => `<circle cx="${f1(x + a * r * 1.05)}" cy="${f1(y + b * r * 1.05)}" r="${f1(r)}"/>`).join(""), b = (w, op, off = 0) => `<path d="M${f1(h / 2 + off)} 0V${f1(c)}M${f1(h * 1.5 + off)} 0V${f1(c)}M0 ${f1(h / 2 + off)}H${f1(c)}M0 ${f1(h * 1.5 + off)}H${f1(c)}" stroke="${M.check}" stroke-width="${f1(w * R.k)}" opacity="${op}"/>`, o = R.T([0, 0]);
  const def = `<defs><pattern id="${id}" width="${f1(c)}" height="${f1(c)}" patternUnits="userSpaceOnUse" patternTransform="translate(${f1(o[0])} ${f1(o[1])}) rotate(${rot * R.f})">${b(0.036, 0.6)}${b(0.01, 0.55, 0.036 * R.k)}<g fill="${M.check}" opacity="0.9">${fl(0, 0)}${fl(c, 0)}${fl(0, c)}${fl(c, c)}${fl(h, h)}</g></pattern></defs>`;
  return { def, over: (R2, L) => `<path d="${path(R2.P(L))}" fill="url(#${id})"/>` };
}
const skirt = (R, C, L, inside = "", o = {}) => form(R, L, M.skirt, null, C.over(R, L) + inside, o);
const dots = (R, L, r = 0.021, n = 8) => { const c = sample(L, 6); let len = 0; const a = [0]; for (let i = 1; i < c.length; i++) a.push(len += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); let s = ""; for (let i = 0; i < n; i++) { const q = len * i / (n - 1); let j = 1; while (j < a.length - 1 && a[j] < q) j++; const p = R.T(l2(c[j - 1], c[j], clamp((q - a[j - 1]) / (a[j] - a[j - 1] || 1)))); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r * R.k)}"/>`; } return `<g fill="${M.emb}">${s}</g>`; };
const spr = (R, x, y, r = 1) => sprig((a, b) => R.T([x + b * R.U * r, y + a * R.U * r]), 0, 0, R.k, R.k);

// ---------- bare feet and trouser legs (U 100)
const toes = (R, T, L, w = 0.5) => L.map((l) => R.line(l.map(T), w, { a: 0, b: 0.6 })).join("");
// side view, toes to the right; a = ankle, pitch + = toes down
function footSide(R, a, pitch = 0, sz = 1) {
  const c = Math.cos(pitch * D), s = Math.sin(pitch * D), T = ([x, y, q]) => [a[0] + (x * c - y * s) * sz, a[1] + (x * s + y * c) * sz, q];
  return form(R, [[-13, -26], [-14, -6], [-21, 9], [-19, 24], [-6, 28], [18, 25], [40, 28], [66, 29], [78, 25], [79, 16], [70, 9], [50, 1], [28, -8], [15, -18], [14, -27]].map(T), M.skin, M.skinS, "", { sh: 0.035 }) + toes(R, T, [[[74, 25], [69, 20], [62, 19]], [[66, 28], [62, 22], [55, 21]], [[57, 29], [53, 23], [47, 22]], [[47, 29], [44, 24], [39, 23]]]);
}
// from the front, toes towards us; c = the middle of the ankle, sole 26 below
function footFront(R, c, sz = 1, turn = 0) {
  const T = ([x, y, q]) => [c[0] + (x + turn * (y + 26) * 0.18) * sz, c[1] + y * sz, q];
  return form(R, [[-12, -30], [-13, -8], [-20, 8], [-23, 18], [-19, 26], [0, 29], [18, 27], [23, 19], [19, 7], [13, -8], [12, -30]].map(T), M.skin, M.skinS, "", { sh: 0.03 }) + toes(R, T, [-11, -2, 6, 14].map((x) => [[x, 28], [x * 0.96, 21], [x * 0.9, 16]]));
}
// a soft yellow trouser leg hip -> knee -> ankle, rolled at mid calf, a bare calf and foot under it
function trouLeg(R, name, H, K, An, o = {}) {
  const W = o.w ?? [36, 33, 29, 27, 27], cut = l2(K, An, o.cut ?? 0.62), C = sample([H, l2(H, K, 0.55), l2(l2(H, An, 0.5), K, 0.92), l2(K, cut, 0.55), cut], 4), pts = tubePts(C, (v) => { const i = Math.min(3, Math.floor(v * 4)), q = v * 4 - i; return lerp(W[i], W[i + 1], q); }, { tip: false, root: true });
  const d = [An[0] - K[0], An[1] - K[1]], dl = Math.hypot(...d) || 1, f = [d[0] / dl, d[1] / dl], n = [-f[1], f[0]], at = (a, b) => [cut[0] + f[0] * a + n[0] * b, cut[1] + f[1] * a + n[1] * b], calf = tubePts([l2(K, An, 0.4), l2(K, An, 0.7), l2(K, An, 1.02)], (v) => lerp(19, 12.5, v), { tip: false });
  logLeg({ owner: name, fig: name.split(".")[0], hip: R.T(H).slice(0, 2), knee: R.T(K).slice(0, 2), ankle: R.T(An).slice(0, 2), heel: R.T([An[0] - 18, An[1] + 24]).slice(0, 2), toe: R.T([An[0] + 76, An[1] + 24]).slice(0, 2), k: 1, headH: R.k, fwd: [R.f, 0], fore: o.fore ?? 1, planted: true, pelvis: R.T(H).slice(0, 2) });
  const sk = skinOf(0), foot = o.foot === 0 ? "" : footSide(R, An, o.pitch ?? 0);
  return form(R, calf, sk.f, sk.s, "", { sh: 0.03 }) + foot + `<path d="${path(R.P([l2(K, An, 0.86), l2(K, An, 1.0)].flatMap((p, i) => i ? [[p[0] + n[0] * -10, p[1] + n[1] * -10], [p[0] + n[0] * 10, p[1] + n[1] * 10]] : [[p[0] + n[0] * 11, p[1] + n[1] * 11], [p[0] - n[0] * 11, p[1] - n[1] * 11]])))}" fill="${sk.f}"/>`
    + trou(R, pts, R.flat([l2(H, K, 0.2), l2(H, K, 0.7), l2(K, cut, 0.2), l2(K, cut, 0.9), at(0, -40), at(-30, -60), [K[0] + n[0] * -60, K[1] + n[1] * -60], [H[0], H[1] + 60]].map((p) => p), M.trouS, 0.0) + fold(R, [l2(H, K, 0.4), l2(H, K, 0.8), l2(K, cut, 0.1)].map((p) => [p[0] + 6, p[1] + 8]), 0.5, M.trouS) + fold(R, [[K[0] - 4, K[1] + 16], [K[0] + 6, K[1] + 4], [K[0] + 20, K[1] - 4]], 0.5, M.trouS))
    + trou(R, [at(-9, -28), at(0, -31), at(9, -29), at(12, -10), at(12, 10), at(9, 29), at(0, 31), at(-9, 28), at(-6, 10), at(-6, -10)], fold(R, [at(4, -18), at(1, 0), at(2, 16)], 0.45, M.trouS), { sh: 0.03 });
}

// ---------- Mateo's torso, chest up. 0,0 = base of the neck; three quarters to the right, or front
function mTorso(R, view, len = 350, g = 0) {
  const F = view === "front", B = F ? [[-52, 11], [-38, -3], [-21, -13], [0, -7], [21, -13], [38, -3], [52, 11], [48, 50], [45, 90], [47, 140], [52, 240], [54, len, 1], [-54, len, 1], [-52, 240], [-47, 140], [-45, 90], [-48, 50]] : [[-51, 10], [-37, -4], [-20, -14], [0, -8], [21, -12], [35, -3], [46, 11], [45, 50], [43, 90], [46, 140], [50, 240], [52, len, 1], [-59, len, 1], [-55, 240], [-50, 140], [-46, 90], [-46, 50]], c = F ? 0 : 6;
  const V = F ? [[-15, -52], [-16, -24], [-22, -10], [-13, 22], [0, 58, 1], [13, 22], [22, -10], [16, -24], [15, -52]] : [[-15, -52], [-17, -24], [-21, -10], [-9, 24], [8, 58, 1], [17, 20], [22, -10], [18, -24], [19, -52]];
  let s = shirt(R, B, R.flat(F ? [[-60, 20], [-32, 70], [-30, 150], [-36, len], [-70, len]] : [[-60, 30], [-34, 66], [-28, 140], [-34, len], [-70, len]], M.shirtS, 0.8) + R.flat([[c - 2, 62], [c + 12, 110], [c + 4, 190], [c + 10, len], [c - 5, len], [c - 4, 150]], M.shirtS, 0.65) + R.flat([[24, 60], [36, 84], [30, 120], [18, 96]], M.shirtS, 0.6) + fold(R, [[c, 58], [c - 2, 140], [c - 3, len]], 0.6) + fold(R, [[-30, 74], [-18, 96], [-10, 128]]) + fold(R, [[34, 66], [24, 96], [20, 134]], 0.5) + fold(R, [[-40, 170], [-22, 186], [-14, 214]], 0.5) + [104, 156, 208].map((y) => { const q = R.T([c + 5, y]); return `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(R.k * 0.014)}" fill="${mix(M.shirtS, E.ink, 0.6)}"/>`; }).join(""));
  s += neckOf(R, V, F ? [[-18, -54], [-16, -26], [0, -8], [16, -26], [18, -54]] : [[-16, -54], [-15, -28], [2, -8], [18, -20], [22, -54]], g) + (g ? "" : R.line([[c - 12, 4], [c - 4, 10], [c + 2, 9]], 0.5, { col: M.skinS }) + R.line([[c + 12, 4], [c + 6, 9], [c + 3, 9]], 0.45, { col: M.skinS }));
  const w = { w: R.w * 0.85, sh: 0.03 };
  return s + (F ? shirt(R, [[-18, -25, 1], [-27, -6], [-20, 22], [-3, 52, 1], [0, 60, 1], [-4, 34], [-11, 14], [-17, -6]], "", w) + shirt(R, [[18, -25, 1], [27, -6], [20, 22], [3, 52, 1], [0, 60, 1], [4, 34], [11, 14], [17, -6]], "", w)
    : shirt(R, [[-19, -24, 1], [-28, -5], [-18, 22], [4, 52, 1], [8, 60, 1], [2, 34], [-7, 14], [-15, -6]], "", w) + shirt(R, [[20, -22, 1], [27, -4], [23, 20], [11, 50, 1], [8, 60, 1], [10, 36], [16, 14], [18, -4]], "", w));
}
const mArms = { far: { S: [40, 31], W: [52, 232], auto: true, bend: -1, pose: "rest", side: 1 }, near: { S: [-42, 32], W: [-60, 234], auto: true, bend: 1, pose: "rest", side: -1 } };

const MATEO = {
  // key-I1, typed in key px
  kneelFoot(st) {
    const U = 261, org = [215, 1575], hp = [436, 1012]; st = placed(U, org, hp, st); const R = rig(U, org, st, [chestW(210, 1180, 170, st), rotW(140, 1320, 330, st.lean ?? 0)]), R0 = rig(U, org, st, []);
    const sk = M.skin, foot = form(R0, [[52, 1424], [28, 1432], [16, 1460], [8, 1510], [3, 1545], [10, 1566], [34, 1573], [64, 1573], [84, 1566], [88, 1546], [74, 1526], [64, 1508], [72, 1500], [100, 1530], [130, 1500], [104, 1462], [78, 1430]], sk, M.skinS, "", { sh: 0.03 }) + R0.line([[54, 1486], [66, 1504], [96, 1530]], 0.7) + [[[26, 1570], [27, 1560], [22, 1550]], [[42, 1572], [42, 1560], [36, 1549]], [[56, 1572], [55, 1560], [50, 1549]], [[70, 1570], [68, 1560], [62, 1551]]].map((L) => R0.line(L, 0.55, { a: 0, b: 0.6 })).join("");
    const farLeg = trou(R0, [[290, 1330], [335, 1345], [378, 1378], [420, 1432], [446, 1480], [436, 1520], [400, 1536], [330, 1536], [290, 1500]], R0.flat([[300, 1360], [340, 1420], [420, 1470], [450, 1540], [300, 1550]], M.trouS, 0.9) + fold(R0, [[342, 1514], [365, 1512], [388, 1502]], 0.5, M.trouS));
    const near = trou(R0, [[52, 1296], [44, 1340], [44, 1380], [60, 1420], [100, 1458], [132, 1478], [180, 1500], [170, 1574], [230, 1580], [290, 1578], [318, 1562], [329, 1526], [322, 1480], [292, 1422], [240, 1362], [196, 1318], [120, 1300]], R0.flat([[70, 1300], [62, 1360], [96, 1430], [170, 1470], [260, 1490], [310, 1530], [330, 1500], [330, 1590], [150, 1590], [150, 1480], [40, 1420], [30, 1310]], M.trouS, 0.38) + R0.flat([[165, 1494], [190, 1520], [238, 1546], [210, 1520], [186, 1498]], M.trouS, 0.9) + fold(R0, [[78, 1322], [64, 1368], [66, 1412]], 0.55, M.trouS) + fold(R0, [[112, 1332], [96, 1390], [104, 1452]], 0.5, M.trouS) + fold(R0, [[152, 1346], [212, 1398], [262, 1462], [282, 1520], [262, 1566]], 0.55, M.trouS) + fold(R0, [[124, 1441], [165, 1449], [208, 1466]], 0.55, M.trouS));
    const cuff = trou(R0, [[118, 1482], [104, 1512], [108, 1548], [124, 1566], [148, 1582], [165, 1576], [158, 1540], [158, 1506], [168, 1480], [146, 1470]], R0.flat([[104, 1480], [100, 1560], [130, 1580], [132, 1520], [140, 1482]], M.trouS, 0.7) + fold(R0, [[140, 1478], [130, 1520], [136, 1572]], 0.7, M.trouS)) + R0.line([[164, 1480], [200, 1482], [246, 1492]], 0.8);
    let s = shirt(R, [[297, 988], [250, 998], [200, 1026], [152, 1078], [112, 1150], [80, 1222], [48, 1268], [44, 1288], [62, 1308], [118, 1326], [200, 1336], [280, 1326], [322, 1240], [362, 1200], [398, 1150], [402, 1118], [376, 1078], [330, 1040]], R.flat([[210, 1040], [250, 1022], [290, 1024], [312, 1060], [300, 1130], [280, 1210], [240, 1200], [196, 1140]], M.shirtS, 0.75) + R.flat([[128, 1160], [108, 1200], [104, 1230], [130, 1250], [172, 1240], [168, 1200], [146, 1190]], M.shirtS, 0.6) + R.flat([[74, 1280], [110, 1254], [164, 1236], [146, 1268], [100, 1286]], M.shirtS, 0.9) + fold(R, [[184, 1084], [170, 1130], [166, 1200], [178, 1268], [188, 1300]], 0.7) + fold(R, [[150, 1142], [154, 1190], [168, 1238]], 0.45) + fold(R, [[122, 1308], [156, 1302], [184, 1288]], 0.45));
    s += neckOf(R, [[300, 1000], [308, 1040], [322, 1080], [322, 1124, 1], [340, 1104], [372, 1080], [392, 1060], [400, 1000], [350, 975]], [[356, 1010], [350, 1050], [360, 1086], [400, 1076], [404, 1000]]) + R.line([[336, 1092], [348, 1082], [364, 1080]], 0.7);
    s += shirt(R, [[296, 987, 1], [286, 998], [300, 1034], [310, 1068], [306, 1120, 1], [320, 1130, 1], [332, 1094], [324, 1064], [312, 1030]], fold(R, [[290, 1012], [306, 1052], [306, 1108]], 0.4), { w: R.w * 0.85 }) + shirt(R, [[366, 1078, 1], [346, 1112], [318, 1154, 1], [352, 1150], [388, 1132], [402, 1112], [392, 1080]], R.flat([[360, 1100], [330, 1150], [404, 1150], [404, 1120]], M.shirtS, 0.55), { w: R.w * 0.85 });
    const far = armOf(R, "mateo", "far", { S: [362, 1150], W: [474, 1452], l: [0.45, 1.0], bend: 1, pose: "holdFoot", side: 1, ang: 24 }, st.far), nr = armOf(R, "mateo", "near", { S: [238, 1106], W: [428, 1478], l: [0.68, 1.06], bend: 1, pose: "holdFoot", side: 1, ang: 46 }, st.near);
    return pack(R, "", foot + farLeg + near + cuff + s, far, nr, { headAt: headAt(R, hp, { yaw: 64, pitch: 8, roll: 26 }), neck: R.T([340, 1080]), chest: R.T([250, 1180]), waist: R.T([140, 1320]), foot: R0.T([510, 1510]), ground: R0.T([0, 1575])[1] }, { S: [[238, 1080], [380, 1110]] });
  },
  bust(st) {
    const F = st.view === "front", hp = F ? [0, -66] : [6, -67]; st = placed(100, [0, 0], hp, st); const R = rig(100, [0, 0], st, [chestW(0, 60, 75, st), rotW(0, 200, 210, st.lean ?? 0)]), s = mTorso(R, st.view);
    const A = F ? { far: { ...mArms.far, S: [44, 32] }, near: { ...mArms.near, S: [-44, 32] } } : mArms;
    return pack(R, "", s, armOf(R, "mateo", "far", A.far, st.far), armOf(R, "mateo", "near", A.near, st.near), { headAt: headAt(R, hp, { yaw: F ? 0 : 28 }), neck: R.T([0, 0]), chest: R.T([0, 80]), waist: R.T([0, 240]) });
  },
  // he sits on the ground, dragged back (to the left) by the shirt; the heels dig in
  drag(st) {
    const u = clamp(st.u ?? 0.5), hp = [-58, -306]; st = placed(100, [0, 0], hp, st); const lean = -10 * u + (st.lean ?? 0), R = rig(100, [0, 0], st, [chestW(-40, -190, 75, st), rotW(-6, -50, 170, lean)]), R0 = rig(100, [0, 0], st, []), kn = 10 * u;
    const legF = trouLeg(R0, "mateo.R", [16, -44], [146, -104 + kn], [262, -34], { pitch: -24, w: [36, 32, 28, 26, 26] }), legN = trouLeg(R0, "mateo.L", [4, -42], [116, -138 + kn], [212, -36], { pitch: -20 });
    const T = R.sub(-62, -238), torso = shirt(R, [[-104, -252, 1], [-86, -250], [-60, -240], [-38, -236], [-22, -214], [-18, -170], [-8, -120], [16, -72], [34, -48], [20, -14], [-20, -6], [-48, -16], [-62, -60], [-84, -120], [-100, -170], [-112, -214]], R.flat([[-110, -230], [-92, -200], [-80, -140], [-50, -70], [-40, 0], [-80, 0], [-130, -200]], M.shirtS, 0.8) + fold(R, [[-106, -248], [-84, -220], [-50, -204]], 0.6) + fold(R, [[-106, -240], [-94, -196], [-70, -160]], 0.6) + fold(R, [[-100, -222], [-88, -170], [-62, -120]], 0.5) + fold(R, [[-36, -150], [-24, -110], [0, -76]], 0.5) + R.flat([[-44, -150], [-20, -120], [10, -60], [-14, -50], [-40, -100]], M.shirtS, 0.6));
    const nk = neckOf(T, [[-16, -52], [-20, -26], [-20, -8], [-4, 18], [18, 40, 1], [22, 14], [24, -6], [18, -24], [20, -52]], [[-16, -54], [-16, -26], [4, -6], [20, -18], [24, -54]]), col = shirt(T, [[-20, -22, 1], [-28, -8], [-14, 18], [12, 40, 1], [19, 44, 1], [10, 22], [-4, 6], [-15, -6]], "", { w: R.w * 0.85, sh: 0.03 }) + shirt(T, [[21, -20, 1], [28, -4], [28, 18], [19, 44, 1], [19, 20], [21, 2]], "", { w: R.w * 0.85, sh: 0.03 });
    // the pulled cloth at the nape
    const g = shirt(R, [[-84, -262, 1], [-104, -270], [-128, -262 - 8 * u, 1], [-132, -246 - 8 * u, 1], [-112, -236], [-96, -212], [-76, -226]], fold(R, [[-126, -252], [-104, -252], [-86, -240]], 0.6) + fold(R, [[-124, -248], [-106, -240], [-92, -222]], 0.5), { w: R.w * 0.9 });
    const far = armOf(R, "mateo", "far", { S: [-28, -200], W: [92, -236], auto: true, bend: 1, pose: "open", side: 1 }, st.far), nr = armOf(R, "mateo", "near", { S: [-78, -202], W: [-104, -34], auto: true, bend: -1, pose: "ground", side: 1, ang: 172, flexMax: 130, l: [1.0, 0.86] }, st.near);
    return pack(R, "", legF + legN + g + torso + nk + col, far, nr, { headAt: headAt(R, hp, { yaw: 20, pitch: 6 }), neck: T.T([0, 0]), chest: R.T([-40, -170]), waist: R.T([-10, -40]), grab: R.T([-130, -254 - 8 * u]) }, { S: [[-84, -220], [-26, -214]] });
  },
  // from behind, three quarters, facing right and away; both forearms are in front of him
  standBack(st) {
    const hp = [14, -66]; st = placed(100, [0, 0], hp, st); const R = rig(100, [0, 0], st, [chestW(0, 60, 75, st), rotW(0, 220, 220, st.lean ?? 0), swayW(120, 200, st)]);
    const trs = trou(R, [[-46, 214], [-54, 270], [-52, 350], [-50, 460, 1], [52, 460, 1], [54, 350], [54, 270], [46, 214]], R.flat([[-60, 220], [-24, 270], [-18, 360], [-20, 470], [-70, 470]], M.trouS, 0.8) + fold(R, [[4, 262], [8, 340], [6, 450]], 0.8, M.trouS) + fold(R, [[-40, 268], [-10, 292], [4, 296]], 0.5, M.trouS) + fold(R, [[46, 262], [26, 288], [10, 294]], 0.5, M.trouS));
    const B = [[-46, 6], [-34, -6], [-14, -18], [4, -20], [24, -14], [38, -2], [48, 14], [49, 60], [46, 110], [46, 170], [52, 244], [4, 254], [-52, 246], [-50, 170], [-50, 110], [-51, 56], [-52, 20]];
    const s = shirt(R, B, R.flat([[-54, 16], [-26, 50], [-22, 120], [-28, 200], [-24, 256], [-64, 250]], M.shirtS, 0.85) + R.flat([[10, 30], [18, 90], [14, 170], [22, 250], [6, 250], [6, 130]], M.shirtS, 0.6) + fold(R, [[10, 8], [14, 60], [12, 130], [14, 190]], 0.6) + fold(R, [[-26, 40], [-14, 70], [-12, 100]], 0.5) + fold(R, [[-42, 200], [-22, 190], [-4, 196]], 0.5) + fold(R, [[40, 170], [26, 186], [20, 214]], 0.5));
    const nk = neckOf(R, [[-14, -52], [-14, -26], [-20, -12], [6, 0], [28, -10], [20, -24], [20, -52]], [[-16, -54], [-14, -36], [4, -22], [20, -30], [22, -54]]), col = shirt(R, [[-22, -24, 1], [-24, -10], [2, 4], [28, -4], [31, -18, 1], [22, -14], [4, -10], [-12, -16]], "", { w: R.w * 0.85, sh: 0.02 });
    const far = armOf(R, "mateo", "far", { S: [42, 36], W: [84, 158], auto: true, bend: 1, pose: "cup", side: 1, l: [1.0, 0.74] }, st.far), nr = armOf(R, "mateo", "near", { S: [-42, 34], El: [-72, 128], W: [-10, 158], bend: 1, pose: "cup", side: 1, noHand: true, cover: "body" }, st.near);
    // the near sleeve's top lies over the back's edge
    const cap = shirt(R, [[-34, -5], [-48, 6], [-58, 30], [-66, 62], [-52, 78], [-40, 56], [-30, 24]], "", { open: [0, 4], rim: 0 });
    const wantsNear = st.near && (st.near.grip || st.near.wrist);
    return pack(R, "", trs + s + (wantsNear ? "" : cap) + nk + col, far, { ...nr, noHand: !wantsNear }, { headAt: headAt(R, hp, { yaw: 118 }), neck: R.T([4, -14]), nape: R.T([-2, -34]), chest: R.T([0, 80]), waist: R.T([0, 240]), sleeve: R.T([-70, 110]), bowl: R.T([112, 146]) }, { farBack: true, nearBack: !wantsNear });
  },
  // profile, to the knees
  side(st) {
    const hp = [16, -67]; st = placed(100, [0, 0], hp, st); const R = rig(100, [0, 0], st, [chestW(6, 60, 70, st), rotW(0, 230, 230, st.lean ?? 0), swayW(200, 250, st)]);
    const trs = trou(R, [[-38, 214], [-48, 262], [-46, 330], [-36, 420], [-32, 520, 1], [34, 520, 1], [40, 420], [44, 330], [44, 262], [38, 214]], R.flat([[-50, 220], [-22, 270], [-16, 380], [-14, 530], [-50, 530]], M.trouS, 0.8) + fold(R, [[30, 262], [12, 286], [6, 320]], 0.55, M.trouS) + fold(R, [[18, 300], [16, 400], [14, 510]], 0.4, M.trouS));
    const s = shirt(R, [[-22, -16], [-36, -2], [-47, 28], [-51, 70], [-47, 120], [-43, 170], [-46, 220], [-48, 250, 1], [0, 258], [46, 250, 1], [44, 210], [42, 160], [46, 110], [48, 74], [42, 36], [30, 4], [16, -12]], R.flat([[-60, 0], [-34, 40], [-30, 110], [-24, 180], [-30, 262], [-64, 262]], M.shirtS, 0.85) + R.flat([[6, 110], [30, 140], [40, 180], [28, 190], [6, 150]], M.shirtS, 0.55) + fold(R, [[40, 130], [24, 150], [6, 154]], 0.5) + fold(R, [[-36, 176], [-14, 190], [2, 214]], 0.5) + fold(R, [[40, 196], [26, 206], [18, 230]], 0.45) + fold(R, [[33, 20], [42, 70], [38, 120]], 0.45));
    const nk = neckOf(R, [[-18, -52], [-20, -28], [-22, -14], [0, 6], [26, 26, 1], [26, 6], [18, -10], [18, -26], [24, -52]], [[-4, -54], [2, -30], [18, -14], [28, -54]]), col = shirt(R, [[-23, -28, 1], [-28, -12], [-8, 10], [18, 28], [30, 40, 1], [27, 24, 1], [10, 10], [-10, -8]], "", { w: R.w * 0.85, sh: 0.03 });
    const far = armOf(R, "mateo", "far", { S: [14, 38], W: [30, 236], auto: true, bend: 1, pose: "rest", side: 1 }, st.far), nr = armOf(R, "mateo", "near", { S: [-6, 38], W: [-2, 240], auto: true, bend: 1, pose: "rest", side: 1 }, st.near);
    return pack(R, "", trs + s + nk + col, far, nr, { headAt: headAt(R, hp, { yaw: 78 }), neck: R.T([0, -4]), nape: R.T([-20, -30]), chest: R.T([20, 80]), waist: R.T([0, 240]) }, { farBack: true, S: [[-8, 14], [14, 16]] });
  },
  // he holds half a woman: his far arm behind her, his near arm round her in front
  hug(st) {
    const hp = [10, -62]; st = placed(100, [0, 0], hp, st); const R = rig(100, [0, 0], st, [chestW(0, 60, 75, st), rotW(0, 220, 220, 4 + (st.lean ?? 0))]), s = mTorso(R, "34", 330);
    const trs = trou(R, [[-56, 250], [-62, 330], [-60, 430, 1], [58, 430, 1], [58, 330], [50, 250]], R.flat([[-66, 250], [-30, 290], [-26, 440], [-70, 440]], M.trouS, 0.8) + fold(R, [[4, 330], [2, 380], [4, 430]], 0.7, M.trouS));
    const hem = shirt(R, [[-55, 236], [-58, 292], [0, 304], [54, 290], [50, 236], [0, 250]], R.flat([[-60, 230], [-34, 250], [-30, 310], [-64, 310]], M.shirtS, 0.8), { open: [1, 4], rim: 0 });
    const far = armOf(R, "mateo", "far", { S: [38, 34], W: [128, 118], auto: true, bend: 1, pose: "flat", side: 1, behind: true }, st.far), nr = armOf(R, "mateo", "near", { S: [-40, 34], G: [108, 136], auto: true, bend: 1, pose: "flat", side: 1, ang: -8, top: true }, st.near);
    return pack(R, "", trs + s + hem, far, nr, { headAt: headAt(R, hp, { yaw: 40, pitch: 10, roll: 6 }), neck: R.T([0, 0]), chest: R.T([20, 80]), waist: R.T([0, 280]) });
  },
  kneelAsh(st) {
    const hp = [12, -64]; st = placed(100, [0, 0], hp, st); const R = rig(100, [0, 0], st, [chestW(0, 60, 75, st), rotW(0, 200, 200, 7 + (st.lean ?? 0))]), R0 = rig(100, [0, 0], st, []), s = mTorso(R, "34", 236);
    const th = trou(R0, [[4, 176], [40, 160], [84, 172], [112, 206], [116, 262], [96, 300], [30, 306], [0, 270]], R0.flat([[0, 200], [36, 220], [60, 300], [0, 310]], M.trouS, 0.85) + fold(R0, [[24, 184], [56, 190], [82, 212]], 0.55, M.trouS)) + trou(R0, [[-66, 186], [-24, 166], [24, 178], [56, 214], [62, 268], [44, 306], [-40, 312], [-76, 280], [-80, 226]], R0.flat([[-84, 210], [-44, 236], [-26, 312], [-90, 312]], M.trouS, 0.85) + fold(R0, [[-46, 200], [-8, 200], [24, 226]], 0.55, M.trouS) + fold(R0, [[-58, 240], [-34, 262], [-4, 270]], 0.45, M.trouS));
    const far = armOf(R, "mateo", "far", { S: [40, 32], G: [78, 186], auto: true, bend: -1, pose: "flat", side: 1, ang: 40 }, st.far), nr = armOf(R, "mateo", "near", { S: [-42, 32], G: [30, 104], auto: true, bend: 1, pose: "pinch", side: 1, ang: -24 }, st.near);
    return pack(R, "", s + th, far, nr, { headAt: headAt(R, hp, { yaw: 24, pitch: -6 }), neck: R.T([0, 0]), chest: R.T([0, 80]), waist: R.T([0, 200]), ground: R0.T([0, 308])[1] });
  },
  // key-I7, typed in key px, mirrored so that he faces right like all the others
  half(st) {
    const U = 172, X = (L) => L.map(([x, y, c]) => [1240 - x, y, c]), org = [1240 - 650, 600], hp = [1240 - 612, 276]; st = placed(U, org, hp, st); const g = clamp(st.grey ?? 1), t = st.t ?? 0, R = rig(U, org, st, [chestW(590, 460, 130, st), rotW(590, 640, 260, st.lean ?? 0), swayW(500, 130, st, 2)]);
    const tear = [[771, 566, 1], [749, 556, 1], [760, 600, 1], [737, 580, 1], [732, 614, 1], [712, 582], [706, 562, 1], [698, 580], [694, 616, 1], [668, 586, 1], [652, 606], [638, 632, 1], [633, 604, 1], [608, 618, 1], [600, 584]];
    const B = [[646, 366, 1], [676, 372], [704, 392], [722, 428], [734, 470], [744, 512], ...tear, [588, 560], [570, 516], [552, 478], [547, 446], [556, 416], [580, 392], [610, 372]];
    const inn = R.flat(X([[700, 430], [716, 470], [700, 520], [690, 560], [660, 600], [610, 620], [590, 560], [640, 540], [680, 500]]), M.shirtS, 0.7) + fold(R, X([[684, 394], [698, 440], [692, 490]]), 0.55) + fold(R, X([[698, 502], [720, 524], [745, 542]]), 0.6) + fold(R, X([[706, 526], [712, 550], [722, 560]]), 0.5) + fold(R, X([[566, 452], [580, 510], [590, 560]]), 0.7);
    const hole = (L) => `<path d="${path(R.P(X(L)))}" fill="${g ? M.tskinS : M.skinS}" stroke="${E.ink}" stroke-width="${f1(R.w * 0.6)}" stroke-linejoin="round"/>`;
    let s = shirt(R, X(B), inn + "") + hole([[678, 566, 1], [686, 580], [682, 598, 1], [675, 584]]) + hole([[731, 552, 1], [741, 572, 1], [733, 566]]) + hole([[646, 574, 1], [648, 590], [643, 606, 1], [641, 588]]);
    s += neckOf(R, X([[556, 350], [574, 372], [594, 412], [602, 486, 1], [608, 440], [608, 410], [630, 390], [645, 372], [634, 336], [590, 330]]), X([[552, 340], [586, 356], [612, 372], [640, 350], [600, 320]]), g);
    if (g > 0.4) s += [[[594, 352], [600, 376], [612, 390], [608, 404]], [[596, 376], [592, 394], [598, 410]], [[612, 362], [620, 378], [626, 384]]].map((L) => R.line(X(L), 0.5, { col: M.vein, a: 0.3, b: 0.8 })).join("") + R.flat(X([[582, 424], [600, 436], [603, 486], [592, 456]]), M.skin, 0.9 * (1 - g * 0.3));
    s += shirt(R, X([[646, 364, 1], [650, 378], [632, 396], [612, 412], [604, 486, 1], [602, 440], [608, 408], [628, 388]]), "", { w: R.w * 0.85, sh: 0.02 }) + shirt(R, X([[578, 392, 1], [562, 408], [557, 432, 1], [570, 422, 1], [586, 446], [602, 486, 1], [590, 430]]), "", { w: R.w * 0.85, sh: 0.02 });
    const far = armOf(R, "mateo", "far", { S: [1240 - 586, 440], W: [1240 - 474, 540], auto: true, bend: 1, pose: "clasp", side: 1, grey: g, l: [0.86, 0.86], roll: 0.04 }, { grey: g, ...st.far }), nr = armOf(R, "mateo", "near", { S: [1240 - 664, 432], W: [1240 - 496, 532], auto: true, bend: 1, pose: "clasp", side: 1, grey: g, l: [0.98, 0.9], roll: 0.04 }, { grey: g, ...st.near });
    const L = R.T(X([[770, 580]])[0]), Q = R.T(X([[604, 600]])[0]);
    return pack(R, "", s, far, nr, { headAt: headAt(R, hp, { yaw: 74, pitch: -8, roll: -4 }), neck: R.T(X([[612, 380]])[0]), chest: R.T(X([[630, 480]])[0]), waist: R.T(X([[678, 590]])[0]), waistW: Math.abs(L[0] - Q[0]), wingRootL: R.T(X([[700, 420]])[0]).slice(0, 2), wingRootR: R.T(X([[668, 404]])[0]).slice(0, 2) }, { farBack: true, S: [X([[600, 400]])[0], X([[690, 400]])[0]] });
  },
};

// La Lechuza (new version): THE HANDS AND ARMS of everybody. = say-hands.mjs (La Sayona, 22 Dec 2026), only the colours and sleeve names are ours: sleeve "gown" = Luz (size child), "gdress" = Grandma dark green, "shawl" = Grandma rust shawl, "shirt" = the neighbour; skinOf("skin") = the children, skinOf("grandma").
// ============================== USAGE ==============================
//   import { hand, handAt, arm, HANDS, skinOf } from "./lz-hands.mjs";     colours come from LZ.M: call LZ.mood() first
//   hand(pose, { x, y (WRIST, screen px), k (px per hh of its OWNER), size "man" | "woman" | "child" | "bone", side 1 | -1,
//        aim (deg, the screen direction the hand works in: 0 right, 90 down, -90 up, 180 left)  OR  ang (deg added to the pose as typed),
//        fdir (= arm().dir: wrist and forearm become ONE outline; always pass it when there is an arm; null = no wrist stub), stub (= arm().stub),
//        to, u (blend to another pose, any pair, nothing pops), skin (skinOf(...)), ring true (gold band), far true (darker: the far arm), owner, holds, touch, cover })
//     -> { svg, under, over, at: { wrist, tip, thumb, index, grip }, arm }     under = what goes BEHIND the thing held, over = in front of it; svg = both
//     side: as typed the hand works to the right with its THUMB UP. side -1 = mirrored: works to the left, thumb still up. With `aim`: side 1 = thumb on the left of the
//     direction it works in, -1 = thumb on its right (aim -90 (up), side 1 = thumb at screen left).
//   handAt(pose, { grip: [x, y], ...the same }) = the pose's GRIP point (pinch point, fist hole, middle of the palm, fingertip of point / touch) lands on [x, y]; read .at.wrist for the arm.
//   poses  rest (on a lap) relax (hangs: aim 90) open stop (palm up at you) fist wheel (closed round a rim, rim runs ACROSS the hand) grip (a bar, a mirror edge) pinch (thumb + one finger: the ring;
//          grip = between the tips) point touch push (flat palm) hold (cradles a phone / a doll: mitt under, thumb over) cup (palm up, the ring lies at grip) spreadBack (on a child's back)
//   arm({ from [x, y] shoulder, to [x, y] wrist, bend 1 | -1 (elbow side, fixed per shot), k, sleeve "shirt" (rolled to the elbow) | "gown" | "gdress" | "shawl" (hers, woven) | null (bare),
//         size (default by sleeve), len: scale | [upper, fore] hh, w: width scale, far, owner, skin, elbow: [x, y], weave: "url(#id)" (a cloth pattern over the sleeve),
//         open: true (no ring of ink at the shoulder: draw .below BEFORE the trunk, .svg after it, trunk and sleeve in one colour) })
//     -> { svg, wrist (softly clamped to the reach: put the hand HERE), elbow, dir (deg), stub, cuff }     draw arm, then hand. The shoulder end is round and open: the body's armhole covers it.
//   attach(pose, armOpts, handOpts) -> { svg, arm, hand } = both at once, the hand on the clamped wrist; handOpts.bent = deg off the forearm's own direction, when no aim is given.
//   limb({ from, to (the GRIP point of the hand: rim, ring, mirror edge, child's back), pose, poseTo, u, aim | bent, side, bend, k, sleeve, size, owner, far, ring, skin, holds, touch, len, slack (0.12; .03 = a nearly straight arm that hangs), min (shortest drawn length, 0.62 of the arm), split (share of the upper arm while short), swing 1 (front views: the elbow finds the lower, outer side by itself, smoothly), by: "wrist" })
//     -> { arm (svg), hand (= hand()), a (= arm()), grip }     arm + hand solved together: the pose's grip point lands on `to`; an arm whose target comes close is drawn shorter (it points at the camera), smoothly. Use this for acting.
//   Tools for say-him / say-wife (and whoever wants them): path, sample, tubePts, tube, ink, shape, taperLine, tr, f1
// Pure functions, no state, no random.
import * as LZ from "../../legend-lz-look.mjs";
import { path, sample, tubePts, tr, f1 } from "./kun-hands.mjs";
import { logArm, logHand } from "../../limbs.mjs";
export { path, sample, tubePts, tr, f1 };
const { M, E, clamp, lerp, mix } = LZ, D = Math.PI / 180;
export const tube = (C, w, o) => path(tubePts(C, w, o));
export const lw = (k) => Math.max(3.5, 0.02 * k);
const ln2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ---------- the painter's tools
// the ink line: one stroke and a second one pushed to the lower right, so it swells on the shadow side
export function ink(d, w, { col = E.ink, swell = 0.2, cap = "round" } = {}) {
  const a = `fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="${cap}"`;
  if (!swell || w < 3) return `<path d="${d}" ${a}/>`;
  const id = LZ.uid("i"), o = f1(w * swell); return `<path id="${id}" d="${d}" ${a}/><use href="#${id}" x="${o}" y="${o}"/>`;
}
// a line that thins at its ends; P = points, w = widest
export function taperLine(P, w, { col = E.ink, a = 0.12, b = 0.12, op = 1 } = {}) {
  const C = sample(P, 3);
  return `<path d="${path(tubePts(C, (s) => w / 2 * Math.max(0.12, Math.min(1, a > 0 ? 0.12 + s / a / 2.2 : 1, b > 0 ? 0.12 + (1 - s) / b / 2.2 : 1)), { tip: false }))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
}
// a painted form: fill, what lies inside it (clipped), the ink
export function shape(P, fill, inside = "", w = 0, o = {}) {
  const d = typeof P === "string" ? P : path(P); let s = `<path d="${d}" fill="${fill}"/>`;
  if (inside) { const id = LZ.uid("c"); s = `<clipPath id="${id}"><path d="${d}"/></clipPath>` + s + `<g clip-path="url(#${id})">${inside}</g>`; }
  return s + (w > 0 ? ink(d, w, o) : "");
}
// several overlapping forms as ONE outline: ink under all of them, shadow tone, then the light tone pushed off the shadow side
function union(ds, w, f, s, off, inside = "") {
  const id = LZ.uid("u"), use = ds.map((_, i) => `<use href="#${id}_${i}"/>`).join("");
  return `<defs>${ds.map((d, i) => `<path id="${id}_${i}" d="${d}"/>`).join("")}</defs><g fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round">${use}</g><g fill="${s}">${use}</g>` +
    `<clipPath id="${id}c">${use}</clipPath><g clip-path="url(#${id}c)"><g fill="${f}" transform="translate(${f1(off[0])} ${f1(off[1])})">${use}</g>${inside}</g>`;
}

// the same for a sleeve that flows out of the trunk: one light fill, the shadow only as a strip that starts below the shoulder
function flow(d, dLow, f, s, off, inside) {
  const id = LZ.uid("u"), x = f1(off[0]), y = f1(off[1]);
  return `<path id="${id}" d="${d}" fill="${f}"/><clipPath id="${id}a"><use href="#${id}"/></clipPath><clipPath id="${id}b"><path d="${dLow}"/></clipPath><g clip-path="url(#${id}b)"><path d="${dLow}" fill="${s}"/><use href="#${id}" x="${x}" y="${y}"/></g><g clip-path="url(#${id}a)">${inside}</g>`;
}
// a tube cut off square at both ends: its four corners stay corners
const butt = (P) => { const n = P.length, h = n / 2; return P.map((p, i) => i === 0 || i === n - 1 || i === h || i === h - 1 ? [p[0], p[1], 1] : p); };
// ---------- skin
export function skinOf(who = "skin") { return who === "bone" ? { f: M.mask, s: M.maskS, l: M.maskL } : who === "grandma" ? { f: M.gskin, s: M.gskinS, l: M.gskinL } : { f: M.skin, s: M.skinS, l: M.skinL }; }
const farOf = (c) => ({ f: mix(c.f, c.s, 0.45), s: mix(c.s, E.ink, 0.14), l: mix(c.l, c.s, 0.45) });

// ---------- the poses. Units: 1 = an open hand, wrist to fingertip; wrist at 0,0, working to the right, thumb up (-y).
// palm = 9 points round; A (index) B C = the three lobes [base, middle, tip, half width]; T = thumb [base, middle, tip, w root, w tip]; grip; under = parts behind the thing held
const PO = {}, WR = 0.125;
const FLAT = [[0, -WR], [0.15, -0.165], [0.34, -0.2], [0.49, -0.19], [0.54, 0], [0.49, 0.18], [0.34, 0.205], [0.14, 0.165], [0, WR]];
const BALL = [[0, -WR], [0.12, -0.2], [0.28, -0.25], [0.42, -0.21], [0.47, 0], [0.42, 0.2], [0.28, 0.24], [0.1, 0.19], [0, WR]];
const add = (n, palm, A, B, C, T, grip, o = {}) => { PO[n] = { palm, A, B, C, T, grip, under: o.under ?? "", curled: !!o.curled }; };
const cA = [[0.3, -0.13], [0.39, -0.145], [0.455, -0.14], 0.105], cB = [[0.32, 0.01], [0.42, 0.01], [0.5, 0.015], 0.105], cC = [[0.29, 0.14], [0.38, 0.15], [0.44, 0.155], 0.1];
add("open", FLAT, [[0.4, -0.11], [0.64, -0.13], [0.84, -0.145], 0.108], [[0.42, 0], [0.68, 0.005], [0.89, 0.01], 0.11], [[0.4, 0.11], [0.6, 0.135], [0.79, 0.155], 0.104], [[0.13, -0.07], [0.29, -0.27], [0.45, -0.4], 0.1, 0.08], [0.4, 0]);
add("stop", FLAT, [[0.4, -0.11], [0.64, -0.14], [0.83, -0.17], 0.108], [[0.42, 0], [0.68, 0], [0.89, 0.0], 0.11], [[0.4, 0.11], [0.6, 0.145], [0.78, 0.175], 0.104], [[0.13, -0.07], [0.27, -0.29], [0.37, -0.46], 0.1, 0.082], [0.4, 0]);
add("push", FLAT, [[0.4, -0.11], [0.62, -0.13], [0.8, -0.14], 0.096], [[0.42, 0], [0.65, 0], [0.85, 0.0], 0.1], [[0.4, 0.12], [0.58, 0.135], [0.74, 0.145], 0.094], [[0.13, -0.08], [0.26, -0.27], [0.42, -0.35], 0.1, 0.08], [0.42, 0]);
add("spreadBack", FLAT, [[0.4, -0.11], [0.61, -0.155], [0.77, -0.19], 0.108], [[0.42, 0], [0.65, -0.002], [0.83, -0.005], 0.11], [[0.4, 0.11], [0.58, 0.15], [0.73, 0.185], 0.106], [[0.13, -0.07], [0.25, -0.28], [0.34, -0.43], 0.1, 0.082], [0.42, 0]);
add("rest", FLAT, [[0.4, -0.11], [0.61, -0.11], [0.77, -0.05], 0.096], [[0.42, 0], [0.64, 0.02], [0.8, 0.08], 0.1], [[0.39, 0.12], [0.56, 0.15], [0.7, 0.2], 0.094], [[0.13, -0.07], [0.3, -0.2], [0.48, -0.21], 0.1, 0.078], [0.45, 0.05]);
add("relax", FLAT, [[0.39, -0.1], [0.58, -0.1], [0.73, -0.05], 0.096], [[0.41, 0], [0.61, 0.03], [0.76, 0.09], 0.098], [[0.38, 0.11], [0.54, 0.15], [0.66, 0.2], 0.092], [[0.12, -0.06], [0.3, -0.18], [0.48, -0.17], 0.098, 0.078], [0.45, 0.05]);
add("fist", BALL, cA, cB, cC, [[0.1, -0.13], [0.26, -0.21], [0.43, -0.13], 0.098, 0.084], [0.3, 0], { curled: 1 });
add("wheel", BALL, cA, cB, cC, [[0.12, -0.12], [0.28, -0.245], [0.45, -0.24], 0.1, 0.085], [0.3, 0.02], { curled: 1, under: "T" });
add("grip", BALL, cA, cB, cC, [[0.12, -0.1], [0.34, -0.26], [0.56, -0.25], 0.1, 0.082], [0.32, 0.02], { curled: 1, under: "T" });
add("point", BALL, [[0.32, -0.14], [0.6, -0.17], [0.9, -0.17], 0.088], [[0.31, 0.01], [0.41, 0.015], [0.485, 0.02], 0.105], cC, [[0.1, -0.12], [0.22, -0.27], [0.38, -0.36], 0.098, 0.08], [0.98, -0.17], { curled: 1 });
add("touch", BALL, [[0.32, -0.14], [0.57, -0.19], [0.8, -0.13], 0.088], [[0.32, 0.01], [0.46, 0.03], [0.55, 0.08], 0.102], [[0.29, 0.14], [0.4, 0.16], [0.47, 0.2], 0.096], [[0.1, -0.12], [0.26, -0.26], [0.45, -0.29], 0.098, 0.078], [0.87, -0.11], { curled: 1 });
add("pinch", BALL, [[0.33, -0.12], [0.58, -0.1], [0.72, -0.25], 0.088], [[0.32, 0.02], [0.43, 0.03], [0.51, 0.045], 0.105], [[0.29, 0.14], [0.39, 0.155], [0.45, 0.165], 0.1], [[0.1, -0.13], [0.26, -0.33], [0.53, -0.39], 0.098, 0.078], [0.68, -0.385], { curled: 1 });
add("hold", FLAT, [[0.4, -0.12], [0.62, -0.19], [0.74, -0.32], 0.094], [[0.42, 0], [0.67, -0.03], [0.81, -0.14], 0.098], [[0.4, 0.12], [0.62, 0.12], [0.77, 0.03], 0.092], [[0.12, -0.08], [0.24, -0.27], [0.42, -0.3], 0.1, 0.082], [0.46, -0.12], { under: "PABC" });
add("cup", [[0, -WR], [0.15, -0.09], [0.32, -0.03], [0.47, -0.01], [0.54, 0.07], [0.48, 0.18], [0.33, 0.215], [0.14, 0.18], [0, WR]], [[0.42, 0.08], [0.64, 0.05], [0.8, -0.09], 0.082], [[0.42, 0.1], [0.68, 0.09], [0.87, -0.03], 0.088], [[0.4, 0.13], [0.62, 0.14], [0.8, 0.05], 0.082], [[0.12, -0.03], [0.26, -0.19], [0.4, -0.27], 0.094, 0.078], [0.42, -0.03]);
export const HANDS = Object.keys(PO);
const LEN = { man: 0.74, woman: 0.64, child: 0.6, bone: 0.72 }, FAT = { man: 1.06, woman: 0.93, child: 1.12, bone: 0.86 };
const poseOf = (n, to, u) => {
  const a = PO[n]; if (!a) throw new Error(`lz-hands: no pose "${n}" (have ${HANDS.join(", ")})`); if (!to || !u) return a; const b = PO[to]; if (!b) throw new Error(`lz-hands: no pose "${to}"`);
  const mixL = (p, q) => p.map((v, i) => Array.isArray(v) ? v.map((x, j) => lerp(x, q[i][j], u)) : lerp(v, q[i], u));
  return { palm: mixL(a.palm, b.palm), A: mixL(a.A, b.A), B: mixL(a.B, b.B), C: mixL(a.C, b.C), T: mixL(a.T, b.T), grip: [lerp(a.grip[0], b.grip[0], u), lerp(a.grip[1], b.grip[1], u)], under: u < 0.5 ? a.under : b.under, curled: a.curled || b.curled };
};
const angOf = (o) => o.aim !== undefined ? ((o.side ?? 1) > 0 ? o.aim : o.aim - 180) : (o.ang ?? 0);
export function hand(name, o = {}) {
  const u = clamp(o.u ?? 0), P = poseOf(name, o.to, u), size = o.size ?? "man", k = o.k ?? 200, S = LEN[size] * k * (o.scale ?? 1), fat = FAT[size], side = o.side ?? 1, a = angOf(o) * D, X = o.x ?? 0, Y = o.y ?? 0, w = o.lw ?? lw(k);
  let sk = o.skin ?? skinOf(size === "bone" ? "bone" : "skin"); if (o.far) sk = farOf(sk);
  const cs = Math.cos(a), sn = Math.sin(a), T = (p) => { const x = p[0] * S * side, y = p[1] * S * fat; return [X + x * cs - y * sn, Y + x * sn + y * cs]; };
  const slim = w * 0.3, fing = (F) => { const C = sample(F.slice(0, 3).map(T), 4), h = F[3] * S * fat; return tube(C, (s) => h * (1 - 0.1 * s) - slim, { root: true }); };
  const TC = sample(P.T.slice(0, 3).map(T), 4), th = (s) => lerp(P.T[3], P.T[4], s) * S * fat * (1 + 0.05 * Math.cos(s * 9)) - slim;
  const pm = P.palm.map(T); if (o.fdir !== null && o.fdir !== undefined) { const h0 = (o.stub?.hw?.(0) ?? WR * S * fat), n = [-Math.sin(o.fdir * D) * h0, Math.cos(o.fdir * D) * h0], dt = (pm[0][0] - X) * n[0] + (pm[0][1] - Y) * n[1], bl = clamp(Math.abs(dt) / (h0 * h0) * 2 - 0.2), sg = dt < 0 ? -1 : 1; for (const [i, z] of [[0, sg], [8, -sg]]) pm[i] = [lerp(pm[i][0], X + n[0] * z, bl), lerp(pm[i][1], Y + n[1] * z, bl)]; }
  const parts = { P: path(pm), A: fing(P.A), B: fing(P.B), C: fing(P.C) }, off = [-0.045 * S, -0.055 * S];
  // the wrist: a piece of the forearm between the hand's ink and its skin, so both are one outline
  let st = "", stubPath = "", stubLit = "", stubSh = "", fa = 0;
  if (o.fdir !== null) {
    fa = (o.fdir ?? (side > 0 ? a / D : 180 + a / D)) * D; const hw = o.stub?.hw ?? (() => WR * S * fat - slim), L = o.stub?.len ?? 0.12 * k, q = (d) => [X + Math.cos(fa) * d, Y + Math.sin(fa) * d], e = 0.1 * S;
    const C = [-L, -L * 0.66, -L * 0.33, 0, e].map(q), R = tubePts(C, (v) => hw(Math.max(0, L - v * (L + e))), { tip: false }); stubPath = path(butt(R)); const SL = tubePts([-L * 1.8, -L, -L * 0.4, 0, e].map(q), (v) => hw(Math.max(0, L * 1.8 - v * (L * 1.8 + e))), { tip: false }), so = -0.05 * k; stubLit = path(butt(SL)); stubSh = path(butt(SL.map((p) => [p[0] + so, p[1] + so])));
    st = ink(path(R.slice(0, 5), false), w * 2, { swell: 0, cap: "butt" }) + ink(path(R.slice(5), false), w * 2, { swell: 0, cap: "butt" });
  }
  const inU = (f) => (o.under ?? P.under).includes(f);
  // the mitt: palm + three lobes = one outline
  const mitt = (fs) => {
    if (!fs.length) return "";
    const ds = fs.map((f) => parts[f]), id = LZ.uid("u"), use = ds.map((_, i) => `<use href="#${id}_${i}"/>`).join("");
    const all = use + (stubPath && fs.includes("P") ? `<path d="${stubPath}"/>` : "");
    return `<defs>${ds.map((d, i) => `<path id="${id}_${i}" d="${d}"/>`).join("")}</defs><g fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round">${use}</g>` + (fs.includes("P") && st ? st : "") +
      `<g fill="${sk.s}">${use}</g><clipPath id="${id}c">${all}</clipPath><g clip-path="url(#${id}c)">${stubPath && fs.includes("P") ? `<path d="${stubLit}" fill="${sk.f}"/><path d="${stubLit}${stubSh}" fill="${sk.s}" fill-rule="evenodd"/>` : ""}<g fill="${sk.f}" transform="translate(${f1(off[0])} ${f1(off[1])})">${use}</g></g>`;
  };
  // the thumb: its ink fades toward its root, so it grows out of the palm
  const thumb = (joined) => `<path d="${tube(TC.slice(joined ? 2 : 0), (v) => th(lerp(joined ? 0.25 : 0, 1, v)) + w * 0.87 * (joined ? clamp(v * 2.6) : 1))}" fill="${E.ink}"/><path d="${tube(TC, th, { root: true })}" fill="${sk.f}"/><path d="${path(tubePts(TC.slice(4), (v) => th(0.5 + v / 2) * 0.42 * Math.sin(Math.PI * clamp(0.1 + v * 0.8))).map(([x, y]) => [x - off[0] * 0.7, y - off[1] * 0.7]))}" fill="${sk.s}" opacity="0.38"/>`;
  const F = ["P", "A", "B", "C"], tU = inU("T"), under = (tU ? thumb(false) : "") + mitt(F.filter(inU));
  let over = mitt(F.filter((f) => !inU(f))) + (tU ? "" : `${thumb(true)}`);
  
  let band = "";
  if (o.ring) { const f = P.B, v = P.curled ? 0.55 : 0.36, m = v < 0.5 ? ln2(f[0], f[1], v * 2) : ln2(f[1], f[2], v * 2 - 1), n = [f[2][0] - f[0][0], f[2][1] - f[0][1]], l = Math.hypot(...n), c = [n[0] / l, n[1] / l], h = f[3] * 0.86, q = (x, y) => T([m[0] + c[0] * x - c[1] * y, m[1] + c[1] * x + c[0] * y]);
    const arc = [q(0, -h), q(0.03, -h * 0.4), q(0.035, h * 0.3), q(0, h)], t = 0.038 * S; band = `<path d="${tube(sample(arc, 3), () => t / 2 + w * 0.42, { tip: false })}" fill="${E.ink}"/><path d="${tube(sample(arc, 3), () => t / 2, { tip: false })}" fill="${o.far ? E.goldD : E.gold}"/>` + taperLine(arc.slice(0, 3), t * 0.4, { col: E.goldL }); }
  const at = { wrist: [X, Y], tip: T(P.B[2]), index: T(P.A[2]), thumb: T(P.T[2]), grip: T(P.grip) };
  if (o.owner) logHand({ owner: o.owner, wrist: [X, Y], tip: at.tip, grip: at.grip, pose: name, headH: k * 0.9, holds: o.holds, touch: o.touch, reach: o.reach, big: o.big ?? P.curled, cover: o.cover, arm: o.arm });
  return inU("B") ? { svg: under + band + over, under: under + band, over, at, arm: 0 } : { svg: under + over + band, under, over: over + band, at, arm: 0 };
}
export function wristFor(name, o) { const P = poseOf(name, o.to, clamp(o.u ?? 0)), sz = o.size ?? "man", S = LEN[sz] * (o.k ?? 200) * (o.scale ?? 1), a = angOf(o) * D, x = P.grip[0] * S * (o.side ?? 1), y = P.grip[1] * S * FAT[sz]; return [o.grip[0] - (x * Math.cos(a) - y * Math.sin(a)), o.grip[1] - (x * Math.sin(a) + y * Math.cos(a))]; }
export function handAt(name, o) { const [x, y] = wristFor(name, o); return hand(name, { ...o, x, y }); }

// ---------- the arm: a soft line through shoulder, elbow, wrist; sleeve and forearm are tubes round it
const REACH = { man: [1.12, 1.0], woman: [1.0, 0.92], child: [0.86, 0.78], bone: [1.2, 1.1] };
const FORE = { man: [0.158, 0.16, 0.128, 0.096], woman: [0.118, 0.12, 0.095, 0.072], child: [0.118, 0.122, 0.102, 0.082], bone: [0.075, 0.07, 0.062, 0.07] };
const SLEEVE = { shirt: [0.2, 0.208, 0.205, 0.19], gown: [0.17, 0.178, 0.18, 0.172, 0.168, 0.152], gdress: [0.16, 0.163, 0.158, 0.146, 0.14, 0.118], shawl: [0.15, 0.156, 0.152, 0.138, 0.126, 0.1] };
const SZ = { shirt: "man", gown: "child", gdress: "woman", shawl: "woman" };
const COL = { shirt: () => [M.nsleeve, M.nsleeveD, M.nsleeveL], gown: () => [M.gown, M.gownD, M.gownL], gdress: () => [M.gdress, M.gdressD, M.gdressL], shawl: () => [M.shawl, M.shawlD, M.shawl] };
const along = (ws) => (s) => { const n = ws.length - 1, i = Math.min(n - 1, Math.floor(clamp(s) * n)), v = clamp(s) * n - i; return lerp(ws[i], ws[i + 1], v * v * (3 - 2 * v)); };
export function arm(o) {
  const size = o.size ?? SZ[o.sleeve] ?? "woman", k = o.k, L0 = Array.isArray(o.len) ? o.len : REACH[size].map((v) => v * (o.len ?? 1)), [l1, l2] = L0.map((v) => v * k), S = o.from, wd = o.w ?? 1, w = o.lw ?? lw(k); let W = o.to.slice(0, 2);
  let dx = W[0] - S[0], dy = W[1] - S[1], d = Math.hypot(dx, dy) || 1; const max = (l1 + l2) * 0.995, soft = max * 0.93;
  if (d > soft) { const e = soft + (max - soft) * (1 - Math.exp(-(d - soft) / (max - soft))); W = [S[0] + dx / d * e, S[1] + dy / d * e]; dx = W[0] - S[0]; dy = W[1] - S[1]; d = e; }
  const near = Math.max(d, Math.abs(l1 - l2) + 0.1 * k), a = Math.atan2(dy, dx) + (o.bend ?? 1) * Math.acos(clamp((l1 * l1 + near * near - l2 * l2) / (2 * l1 * near), -1, 1)), El = o.elbow ?? [S[0] + Math.cos(a) * l1, S[1] + Math.sin(a) * l1];
  const ud = Math.atan2(El[1] - S[1], El[0] - S[0]), fd = Math.atan2(W[1] - El[1], W[0] - El[0]), U = [Math.cos(ud), Math.sin(ud)], F = [Math.cos(fd), Math.sin(fd)], la = Math.hypot(El[0] - S[0], El[1] - S[1]), lf = Math.hypot(W[0] - El[0], W[1] - El[1]) || 1;
  let sk = o.skin ?? skinOf(size === "bone" ? "bone" : (o.sleeve === "shawl" || o.sleeve === "gdress") ? "grandma" : "skin"); if (o.far) sk = farOf(sk);
  const slim = w * 0.4, r = Math.min(0.2 * k, la * 0.45, lf * 0.45), P1 = [El[0] - U[0] * r, El[1] - U[1] * r], P2 = [El[0] + F[0] * r, El[1] + F[1] * r];
  const bow = Array.from({ length: 5 }, (_, i) => { const u = i / 4, v = 1 - u; return [v * v * P1[0] + 2 * v * u * El[0] + u * u * P2[0], v * v * P1[1] + 2 * v * u * El[1] + u * u * P2[1]]; });
  const seg = (A0, B0, m) => Array.from({ length: m }, (_, i) => ln2(A0, B0, i / m)), upC = seg(S, P1, 5), foC = [...seg(P2, W, 5).slice(1), W];
  const fw = along(FORE[size].map((v) => v * k * wd)), stub = { len: (o.sleeve === "shawl" ? 0.012 : o.sleeve === "gown" || o.sleeve === "gdress" ? 0.036 : 0.12) * k, hw: (q) => { const j = q * 5 / Math.max(1, lf - r), i = Math.floor(j); return Math.max(1, lerp(fw(1 - i / 7), fw(1 - (i + 1) / 7), j - i) - slim); } };
  const off = [-0.05 * k * wd, -0.05 * k * wd], turn = Math.abs(((fd - ud) / D + 540) % 360 - 180), inn = [(-U[0] + F[0]) / 2, (-U[1] + F[1]) / 2], il = Math.hypot(...inn) || 1, I = [inn[0] / il, inn[1] / il];
  const folds = (hw, col) => { if (turn < 24) return ""; const op = clamp((turn - 24) / 40), Bm = bow[2], p = [Bm[0] + I[0] * hw * 1.02, Bm[1] + I[1] * hw * 1.02], one = (dd, sc) => { const e = [Bm[0] - I[0] * hw * 0.05 + dd[0] * hw * 0.55 * sc, Bm[1] - I[1] * hw * 0.05 + dd[1] * hw * 0.55 * sc]; return taperLine([p, [lerp(p[0], e[0], 0.5) + dd[1] * hw * 0.08, lerp(p[1], e[1], 0.5) - dd[0] * hw * 0.08], e], w * 0.75, { col, a: 0, b: 0.7, op }); }; return turn > 150 ? "" : one([(F[0] - U[0] * 0.25), (F[1] - U[1] * 0.25)], 1); };
  let s = "", cuff = W, below = ""; const open = !!o.open, capInk = (d) => { below = `<path d="${d}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/>`; };
  // an open root: the cap's ink goes under the trunk (o.open: draw .below before the trunk), on top only the two sides from a little below the shoulder + a thin armhole seam
  const lowOf = (c, h) => { const n = c.length; return path(butt(tubePts(c.slice(1), (v) => h((1 + v * (n - 2)) / (n - 1)), { tip: false }))); };
  const sides = (pts, m, h, c, hf) => { const cd = sample(c, 3), keep = (L) => { const r2 = L.filter((p) => { let b = 1e9, bi = 0; cd.forEach((z, i) => { const e = Math.hypot(p[0] - z[0], p[1] - z[1]); if (e < b) { b = e; bi = i; } }); return b > hf(bi / (cd.length - 1)) * 0.93; }); return r2.length > 1 ? r2 : L; }, N = [-U[1], U[0]], q = (x, y) => [S[0] + U[0] * x * k + N[0] * y * h, S[1] + U[1] * x * k + N[1] * y * h]; return `<g transform="translate(0 0)">${ink(path(keep(pts.slice(1, m)), false), w * 1.15, { swell: 0 })}${ink(path(keep(pts.slice(pts.length - m - 3, pts.length - 4)), false), w * 1.15, { swell: 0 })}</g>` + taperLine([q(-0.02, -0.98), q(0.07, -0.45), q(0.09, 0.15), q(0.04, 0.9)], w * 0.6, { a: 0.1, b: 0.5 }); };
  const foreT = tube([...bow.slice(2), ...foC], (v) => fw(v) - slim, { root: true });
  if (!o.sleeve) { const c = [...upC, ...bow, ...foC], all = along([...FORE[size].slice(0, 1).map((v) => v * 1.04 * k * wd), FORE[size][0] * 1.06 * k * wd, FORE[size][0] * k * wd, ...FORE[size].map((v) => v * k * wd).slice(1)]); s = union([tube(c, (v) => all(v) - slim, { root: true })], w, sk.f, sk.s, off, folds(FORE[size][0] * k, mix(sk.s, E.ink, 0.35))); }
  else {
    let [cf, csh, cl] = COL[o.sleeve](); if (o.far) { cf = mix(cf, csh, 0.6); csh = mix(csh, E.ink, 0.18); cl = mix(cl, csh, 0.6); }
    const ws = SLEEVE[o.sleeve].map((v) => v * k * wd), hw = along(ws), wv = (d) => o.weave ? `<path d="${d}" fill="${o.weave}"/>` : "";
    if (o.sleeve === "shirt") {
      s = union([foreT], w, sk.f, sk.s, off, `<path d="${tube([El, ln2(El, W, 0.24)], () => fw(0.2) * 1.1, { root: true })}" fill="${sk.s}" opacity="0.5"/>`);
      const c = [...upC, ...bow.slice(0, 3)], dU = tube(c, (v) => hw(v) - slim, { root: true, tip: false });
      if (open) capInk(dU); const un = (i2) => open ? flow(dU, lowOf(c, (v) => hw(v) - slim), cf, csh, off, i2) : union([dU], w, cf, csh, off, i2); s += un(wv(dU) + taperLine([ln2(S, El, 0.5), ln2(S, El, 0.72), ln2(S, El, 0.88)].map((p, i) => [p[0] + I[0] * ws[1] * (0.1 + i * 0.22), p[1] + I[1] * ws[1] * (0.1 + i * 0.22)]), w * 0.6, { col: mix(csh, E.ink, 0.4), a: 0.6 })) + (open ? sides(tubePts(c, (v) => hw(v) - slim + w * 0.5, { root: true, tip: false }), c.length, ws[0], c, hw) : "");
      // the roll: a soft cuff round the elbow, turned a little into the forearm
      const m = Math.atan2(U[1] * 0.62 + F[1] * 0.38, U[0] * 0.62 + F[0] * 0.38), cx = [Math.cos(m), Math.sin(m)], ny = [-cx[1], cx[0]], h = 0.212 * k * wd, C0 = [El[0] - cx[0] * 0.05 * k, El[1] - cx[1] * 0.05 * k], q = (x, y, c2) => [C0[0] + cx[0] * x * k + ny[0] * y * h, C0[1] + cx[1] * x * k + ny[1] * y * h, ...(c2 ? [c2] : [])];
      const roll = [q(-0.115, -0.95), q(0, -1.07), q(0.115, -0.97), q(0.15, -0.5), q(0.16, 0), q(0.15, 0.5), q(0.115, 0.97), q(0, 1.07), q(-0.115, 0.95), q(-0.085, 0.5), q(-0.075, 0), q(-0.085, -0.5)];
      s += shape(roll, csh, `<path d="${path(roll)}" transform="translate(${f1(off[0])} ${f1(off[1])})" fill="${mix(cf, cl, 0.22)}"/>` + taperLine([q(0.02, -0.9), q(0.055, -0.3), q(0.055, 0.35), q(0.03, 0.8)], w * 0.55, { col: mix(csh, E.ink, 0.45), a: 0.3, b: 0.5 }), w);
      cuff = q(0.15, 0);
    } else {
      const cut = o.sleeve === "shawl" ? 0.02 * k : 0.05 * k, Wc = [W[0] - F[0] * cut, W[1] - F[1] * cut], c = [...upC, ...bow, ...seg(P2, Wc, 5).slice(1), Wc], pts = tubePts(c, (v) => hw(v) - slim, { root: true, tip: false }), n1 = c.length, h = ws[ws.length - 1] - slim, N = [-F[1], F[0]], qq = (x, y, c2) => [Wc[0] + F[0] * x * k + N[0] * y * h, Wc[1] + F[1] * x * k + N[1] * y * h, ...(c2 ? [c2] : [])];
      s = union([foreT], w, sk.f, sk.s, off, `<path d="${path([qq(-0.1, -1.2), qq(0.05, -1), qq(0.08, 0), qq(0.05, 1), qq(-0.1, 1.2)])}" fill="${sk.s}"/>`);
      const dS = path([...pts.slice(0, n1 - 1), qq(-0.02, -1, 1), qq(0.025, 0), qq(-0.02, 1, 1), ...pts.slice(n1 + 1)]);
      const bandW = o.sleeve === "shawl" ? 0.05 : 0.09, band = path([qq(-bandW, -1.3, 1), qq(-bandW + 0.03, 0), qq(-bandW, 1.3, 1), qq(0.2, 1.3, 1), qq(0.2, -1.3, 1)]);
      if (open) capInk(dS); const un = (i2) => open ? flow(dS, lowOf(c, (v) => hw(v) - slim), cf, csh, off, i2) : union([dS], w, cf, csh, off, i2); s += un(wv(dS) + `<path d="${band}" fill="${csh}" opacity="0.45"/>` + taperLine([qq(-bandW, -1), qq(-bandW + 0.028, 0), qq(-bandW, 1)], w * 0.55, { col: mix(csh, E.ink, 0.45) }) + folds(ws[3], mix(csh, E.ink, 0.55))); if (open) { const p2 = tubePts(c, (v) => hw(v) - slim + w * 0.5, { root: true, tip: false }); s += sides(p2, n1, ws[0], c, hw) + ink(path([qq(-0.03, -1.03), qq(0.028, 0), qq(-0.03, 1.03)], false), w * 1.1, { swell: 0 }); }
      cuff = Wc;
    }
  }
  if (o.owner) logArm({ owner: o.owner, shoulder: S, elbow: El, wrist: W, k: 1, headH: k * (size === "child" ? 0.8 : 0.84), headW: 0.7 * k, handLen: LEN[size] * k, sleeveW: 0.36 * k * wd, cuff: W /* bare skin runs on under the hand: no gap to judge */, glove: W, side: o.side ?? true, creature: size === "bone", holding: !!o.holding, edge: o.edge, fore: o.fore ?? 1 });
  return { svg: s, below, wrist: W, elbow: El, dir: fd / D, udir: ud / D, cuff, stub };
}
export function attach(pose, ao, ho = {}) {
  const a = arm(ao), size = ho.size ?? ao.size ?? SZ[ao.sleeve] ?? "woman", h = hand(pose, { k: ao.k, size, far: ao.far, owner: ao.owner, fdir: a.dir, stub: a.stub, skin: (ao.sleeve === "shawl" || ao.sleeve === "gdress") && !ao.skin ? skinOf("grandma") : ao.skin, ...ho, x: a.wrist[0], y: a.wrist[1], ...(ho.aim === undefined && ho.ang === undefined ? { aim: a.dir + (ho.bent ?? 0) } : {}) });
  return { svg: a.svg + h.svg, arm: a, hand: h };
}
// arm + hand to one point; short distances = the arm is foreshortened, never folded into a hairpin
export function limb(o) {
  const size = o.size ?? SZ[o.sleeve] ?? "woman", k = o.k, R = REACH[size], full = R[0] + R[1], side = o.side ?? 1, pose = o.pose ?? "relax", base = { k, size, side, to: o.poseTo, u: o.u, scale: o.handScale };
  let W = o.to.slice(0, 2), a = null, aim = o.aim;
  for (let i = 0; i < 4; i++) {
    const d = Math.hypot(W[0] - o.from[0], W[1] - o.from[1]) / k, tot = Math.min(full, Math.max((o.min ?? 0.62) * full, d * (1 + (o.slack ?? .12)) + 0.8 * (o.slack ?? .12) * full)), up1 = lerp(o.split ?? R[0] / full, R[0] / full, clamp((tot / full - 0.55) / 0.4)), len = o.len ?? [tot * up1, tot * (1 - up1)];
    let elbow = o.elbow;
    if (o.swing && !elbow) {   // people's elbows point down and out: when the hand goes out or up, the elbow swings through the arm's line to the lower side (nothing flips)
      const [l1, l2] = len, dd = Math.max(0.02, Math.min(d, (l1 + l2) * 0.985), Math.abs(l1 - l2) + 0.02), x = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), bd = o.bend ?? 1, th = Math.atan2(W[1] - o.from[1], W[0] - o.from[0]); let ph = (bd > 0 ? th / D - 90 : 90 - th / D); ph = ((ph + 120) % 360 + 360) % 360 - 120;
      const v = clamp((ph - 12) / 66), g = (1 - 2 * v * v * (3 - 2 * v)) * bd * o.swing, u1 = [Math.cos(th), Math.sin(th)]; elbow = [o.from[0] + (u1[0] * x - u1[1] * h * g) * k, o.from[1] + (u1[1] * x + u1[0] * h * g) * k];
    }
    a = arm({ ...o, to: W, size, len, elbow, owner: i === 3 ? o.owner : undefined, fore: tot / full, holding: !!o.holds }); if (i === 3) break;
    if (o.aim === undefined) aim = a.dir + (o.bent ?? 0);
    if (o.by !== "wrist") W = wristFor(pose, { ...base, aim, grip: o.to });
  }
  const h = hand(pose, { ...base, aim, x: a.wrist[0], y: a.wrist[1], far: o.far, ring: o.ring, owner: o.owner, fdir: a.dir, stub: a.stub, skin: o.skin ?? (o.sleeve === "shawl" || o.sleeve === "gdress" ? skinOf("grandma") : undefined), holds: o.holds, touch: o.touch, cover: o.cover, under: o.under });
  return { arm: a.svg, below: a.below, hand: h, a, grip: h.at.grip };
}

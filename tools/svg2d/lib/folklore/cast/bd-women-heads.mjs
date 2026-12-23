// Only in the mirror: THE GIRL'S AND THE YOUNG WOMAN'S HEAD, typed off key-I5 (girl) and key-I10 (woman). A3, 23 Dec 2026.
// ============================== USAGE ==============================
//   import { girlHead, womanHead, blinkAt } from "./folklore/cast/bd-women-heads.mjs";     BD.resetIds() + BD.mood() first, once per frame. (Whole figures: bd-women.mjs, it calls these.)
//   const h = girlHead({ x, y (head centre px), k (px crown to chin), yaw -45..45 (+ = faces screen right), pitch (+ down), roll (+ clockwise), expr, look: [lx, ly], talk 0..1, blink: blinkAt(t, 3), t, seed, past })  -> { back, front, at }
//     draw: h.back (hair behind the body), body with neck, h.front
//     expr: a name | { from, to, u } (always for a change) | { name, ...fields of B0 }
//       GIRL_EXPR  happy (smile) calls (12: mouth open, calls Papa) curious (14: eyes past the camera, down to the small picture) delighted (15) worried (17 start) sad (17 end) puzzled (30)
//       WOMAN_EXPR sad (always the start) waveKind (15) crying (17: tears run by themselves) pleads (28 start) forgives (28 end, brows let go) shock (23c: for four frames)
//     girl only:  crown 0..1 (paper crown, 1 = on; default 1), near 0..1 (30: nose almost on the camera, wide angle)
//     woman only: tears 0..1 (default from expr), wet 0..1 (drops on the skin, default .8), leaf 0..1 (default 1), long 0..1 (length of the front locks, default 1), rim: colour | false (light edge on the hair, default E.rimIce)
//     past: (t) => ({ x, y, roll, yaw }) = the same head earlier: hair and crown lag behind it (without: slow sway only)
//     woman, split: true = the long front locks come apart as `locks` (they lie over the dress but under a lifted hand)
//   at = { crown, chin, mouth, nose, eyeL, eyeR (screen left / right), earL, earR, neckTop } screen px
// The woman never smiles, is never angry; blink her as a living person (only the mask never blinks).
// ===================================================================
import * as BD from "../../legend-bd-look.mjs";
import { logHead } from "../../limbs.mjs";
import { curve, brush } from "./kun-heads.mjs";
export { blinkAt } from "./kun-heads.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = BD, D2R = Math.PI / 180, R1 = (v) => Math.round(v * 10) / 10;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const fillP = (d, c, op = 1) => op <= .01 ? "" : `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const inkP = (d, w, c = E.ink) => { const id = uid("i"); return `<path id="${id}" d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/><use href="#${id}" x="${R1(w * .2)}" y="${R1(w * .22)}"/>`; };   // the line swells down right
const oval = (cx, cy, rx, ry, rot = 0, n = 8) => { const c = Math.cos(rot), s = Math.sin(rot); return Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [cx + x * c - y * s, cy + x * s + y * c]; }); };

// ---------- expressions. open upper lid, low lower lid pushed up, arc where shut lids meet (+ happy bow, - resting), bi bo ba = brow inner / outer / arch lift (+ up), kn brows together, mo mouth open, ms corners (+ up),
//   mw width, mr round, sq square, bl blush, iris size, lx ly own look, wet shine in the eye, tears running, puff lower lip up
export const B0 = { open: 1, low: 0, arc: -.4, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: .3, mw: 1, mr: 0, sq: 0, bl: .8, iris: 1, lx: 0, ly: 0, wet: 0, tears: 0, puff: 0, skew: 0, teeth: 1 };
export const GIRL_EXPR = {
  happy: { mo: .046, ms: 1.05, mw: 1.0, bi: .004, ba: .008 }, calls: { mo: .062, ms: .95, mw: 1.08, bi: .012, ba: .016, open: 1.04 }, curious: { open: 1.02, mo: .012, ms: .1, mw: .5, mr: .8, bi: .02, bo: .012, ba: .014, skew: 1, lx: -.5, ly: .7, iris: 1.1, teeth: 0 },
  delighted: { open: .95, low: .2, mo: .066, ms: 1.3, mw: 1.2, bi: .02, bo: .012, ba: .02, bl: 1.1 }, worried: { open: 1.06, bi: .05, bo: -.016, ms: -.35, mw: .62, bl: .5, wet: .5, iris: .97 }, sad: { open: .86, low: .08, bi: .062, bo: -.026, ms: -.85, mw: .68, bl: .6, wet: 1, puff: 1, ly: .1 },
  puzzled: { open: 1.0, iris: 1.08, mo: .014, ms: -.05, mw: .56, mr: .7, bi: .012, bo: .01, ba: .012, skew: 1.6, teeth: 0 },
};
export const WOMAN_EXPR = {
  shock: { open: 1.42, low: -.14, bi: .05, bo: .018, ms: -.35, mo: .06, mw: .8, wet: .4, bl: .1, teeth: 0 },
  sad: { open: .92, bi: .026, bo: -.008, ms: -.2, wet: .5, bl: .5 }, waveKind: { open: .92, low: .06, bi: .022, bo: 0, ms: .1, mw: .98, wet: .5, bl: .75 }, crying: { open: .78, low: .16, bi: .04, bo: -.014, kn: .006, ms: -.5, mw: .94, mo: .004, wet: 1, tears: 1, bl: .8, ly: .12 },
  pleads: { open: 1.05, bi: .036, bo: -.006, ms: -.3, mo: .012, mw: .86, wet: .9, bl: .5, teeth: 0 }, forgives: { open: .9, low: .05, bi: -.002, bo: .002, ms: .12, mw: .96, wet: .9, bl: .75 },
};
const pick = (T, def, e) => {
  const one = (q) => { if (q?.from !== undefined) return pick(T, def, q); const nm = typeof q === "string" ? q : q?.name ?? def; if (!T[nm]) throw new Error(`bd-women-heads: no expr "${nm}" (have ${Object.keys(T).join(", ")})`); return { ...B0, ...T[nm], ...(q && typeof q === "object" ? q : {}) }; };
  if (e?.from !== undefined) { const a = one(e.from), b = one(e.to), u = clamp(e.u ?? 0), o = {}; for (const q of Object.keys(B0)) o[q] = lerp(a[q], b[q], u); return o; } return one(e);
};

// ---------- outlines (hh, origin = head centre), at yaw 0 (right half, mirrored) and at yaw 40 facing right (far side down, chin, near side up)
const full = (a) => [...a, ...a.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
const G_SKIN = [full([[0, -.42], [.2, -.37], [.305, -.22], [.33, -.05], [.335, .1], [.326, .225], [.29, .335], [.215, .43], [.115, .488], [0, .503]]),
  [[.04, -.42], [.24, -.35], [.325, -.2], [.328, -.05], [.348, .1], [.342, .22], [.308, .33], [.245, .425], [.155, .488], [.05, .5], [-.075, .478], [-.18, .425], [-.262, .325], [-.305, .21], [-.318, .08], [-.31, -.06], [-.275, -.2], [-.15, -.36]]];
const W_SKIN = [full([[0, -.42], [.17, -.37], [.262, -.23], [.288, -.08], [.292, .06], [.281, .17], [.249, .28], [.188, .388], [.096, .47], [0, .5]]),
  [[.03, -.42], [.21, -.36], [.285, -.21], [.286, -.075], [.312, .045], [.309, .155], [.282, .27], [.238, .385], [.168, .472], [.078, .5], [-.035, .472], [-.135, .4], [-.213, .3], [-.255, .18], [-.268, .06], [-.262, -.08], [-.235, -.22], [-.13, -.36]]];
// the outer hair: 0 crown, then far side down to the lower corner; near side the same way (two lists, joined over the crown)
const G_CAP = [[[0, -.5], [.19, -.478], [.345, -.375], [.43, -.2], [.472, 0], [.5, .17], [.527, .33], [.545, .45]], [[0, -.5], [.19, -.478], [.345, -.375], [.43, -.2], [.472, 0], [.5, .17], [.527, .33], [.545, .45]],
  [[.03, -.505], [.21, -.468], [.345, -.36], [.4, -.2], [.415, 0], [.425, .17], [.43, .33], [.425, .44]], [[.03, -.505], [-.18, -.49], [-.38, -.385], [-.5, -.2], [-.54, 0], [-.56, .17], [-.578, .33], [-.585, .455]]];
const W_CAP = [[[0, -.5], [.145, -.474], [.282, -.392], [.372, -.255], [.408, -.08], [.425, .14], [.44, .36], [.45, .6]], [[0, -.5], [.145, -.474], [.282, -.392], [.372, -.255], [.408, -.08], [.425, .14], [.44, .36], [.45, .6]],
  [[.02, -.505], [.19, -.468], [.31, -.365], [.365, -.21], [.37, -.05], [.36, .14], [.36, .36], [.36, .6]], [[.02, -.505], [-.18, -.485], [-.36, -.385], [-.465, -.21], [-.5, -.03], [-.505, .17], [-.505, .38], [-.5, .6]]];
const HC = { get f() { return mix(M.bhair, "#141923", .55); }, get s() { return mix(M.bhairS, "#0b0f16", .5); }, get l() { return mix(M.bhairL, "#5b6b7c", .5); }, get w() { return mix(M.bhairL, "#b4c8d2", .55); } };   // blue-black as in the keys, warm rooms do not turn it brown
const mixL = (a, b, u) => a.map((p, i) => [lerp(p[0], b[i][0], u), lerp(p[1], b[i][1], u)]);

// ---------- one head's geometry
function geo(o) {
  const k = o.k ?? 240, yaw = clamp(o.yaw ?? 0, -62, 62), s = yaw < 0 ? -1 : 1, u = Math.min(Math.abs(yaw), 62) / 40, roll = o.roll ?? 0, pitch = o.pitch ?? 0, near = clamp(o.near ?? 0);
  const cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), cp = Math.cos(pitch * D2R), sp = Math.sin(pitch * D2R), cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), nx = sy * .26, ny = .1 + sp * .26;
  const wide = (x, y) => { if (near < .005) return [x, y]; const dx = x - nx, dy = y - ny, r2 = dx * dx + dy * dy, m = 1 + near * (.42 * Math.exp(-r2 / .055) + .16 * Math.exp(-r2 / .25)); return [nx + dx * m, ny + dy * m]; };   // wide angle: what is near the lens grows
  const put = (x, y) => { [x, y] = wide(x, y); return [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k]; };
  const P = ([x, y], z = 0) => put(x * s, y * (1 - .08 * Math.abs(sp)) + z * sp);        // a point of an outline
  const Z = ([x, , z]) => z * cy - x * sy;
  const Q = ([x, y, z]) => put(x * cy + z * sy, y * cp + Z([x, y, z]) * sp);            // a signed point on the head (x screen right at yaw 0)
  const F = ([x, y], up = 0) => Q([x, y, .235 * Math.sqrt(Math.max(.03, 1 - (x / .4) ** 2)) * (1 - .22 * ((y - .08) / .5) ** 2) + up]);
  const lag = (tt) => { if (!o.past) return 0; const now = o.past(o.t ?? 0), a = o.past((o.t ?? 0) - tt), b = o.past((o.t ?? 0) - tt - .13), dx = (q) => (q.x - now.x) / k + ((q.roll ?? 0) - (now.roll ?? 0)) * .006 - ((q.yaw ?? 0) - (now.yaw ?? 0)) * .003; return clamp(dx(a) * 1.3 - dx(b) * .45, -.16, .16); };   // + one small overshoot
  return { k, yaw, s, u, roll, pitch, near, P, Q, Z, F, put, cy, sy, sp, lag, t: o.t ?? 0, seed: o.seed ?? 1, lw: Math.max(3.2, .0168 * k), nx };
}
// a hanging or lying lock of hair: root .. tip (px), width px, ink on both sides, a light stroke on it
function lock(G, pts, w, o = {}) {
  const N = pts.length, A = [], B = [], prof = o.prof ?? ((u) => u < .15 ? .55 + 3 * u : 1 - .94 * clamp((u - .4) / .6) ** 1.6);
  for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, h = w * prof(i / (N - 1)) / 2; A.push([pts[i][0] - dy / l * h, pts[i][1] + dx / l * h]); B.push([pts[i][0] + dy / l * h, pts[i][1] - dx / l * h]); }
  const tip = pts[N - 1], L = [...A.slice(0, -1), tip, ...B.slice(0, -1).reverse()], c = o.col ?? HC.f; let r = fillP(curve(L, [N - 1]), c) + inkP(curve(o.root ? [...L, L[0]] : L, [N - 1], false), G.lw * (o.lw ?? .7));
  if (o.sheen !== 0) { const off = (q) => pts.slice(1, -1).map((p, i) => [p[0] + (A[i + 1][0] - p[0]) * q, p[1] + (A[i + 1][1] - p[1]) * q]), m = pts.length - 2; if (m > 1) r += brush(off(o.side ?? .35), off(0).map((_, i) => i === 0 || i === m - 1 ? .5 : w * .13), HC.l, o.sheen ?? .75); }
  return r;
}

// ---------- the features
function eye(G, C, X, sd, blink, o) {
  const { k, F } = G, [cx, cy] = C.eye, hw = C.eyeW / 2, shut = clamp(1 - (1 - blink) * clamp(X.open, 0, 1)), op = Math.max(1, X.open), hu = C.eyeU * op, hl = C.eyeD * (1 - X.low), til = C.tilt, full_ = blink > .985;
  const bow = -.012 * X.arc, base = (u) => -til * u, meet = (u) => base(u) + .012 + bow * (1 - u * u) * 1.6;
  const pt = (u, v) => F([sd * (cx + u * hw), cy + v]), up = (u) => lerp(base(u) - hu * (1 - Math.abs(u) ** C.pw) ** .8, meet(u), full_ ? 1 : shut), lo = (u) => lerp(base(u) + hl * (1 - u * u) ** .7, meet(u) + .002, full_ ? 1 : shut * .9);
  const US = [-1, -.72, -.36, 0, .36, .72, 1], Up = US.map((u) => pt(u, up(u))), Lo = US.slice().reverse().map((u) => pt(u, lo(u))); let r = "";
  if (!full_ && shut < .97) {
    const d = curve([...Up, ...Lo.slice(1, -1)], [0, 6]), id = uid("e"), lx = clamp((o.look?.[0] ?? 0) + X.lx, -1, 1), ly = clamp((o.look?.[1] ?? 0) + X.ly, -1, 1), ir = C.iris * X.iris, ic = F([sd * cx + lx * hw * .5, cy + (hl - hu) * .3 + ly * .03 + (1 - Math.min(1, X.open)) * .012]);
    const e1 = pt(-.4, 0), e2 = pt(.4, 0), sq = clamp(Math.hypot(e1[0] - e2[0], e1[1] - e2[1]) / (.8 * hw * k), .5, 1.6) , wd = E.white;
    r += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fillP(d, wd) + `<g clip-path="url(#${id})">` + fillP(curve([...US.map((u) => pt(u, up(u) - .02)), ...US.slice().reverse().map((u) => pt(u, up(u) + .021 * (1 - .3 * u * u)))]), mix(C.skS(), "#ffffff", .25), .75)
      + fillP(curve(oval(...ic, ir * k * sq, ir * k * C.irH)), E.iris) + fillP(curve(oval(ic[0], ic[1] + ir * .62 * k, ir * .56 * k * sq, ir * .3 * k)), mix(E.iris, C.skS(), .42), .75) + fillP(curve(oval(...ic, ir * .68 * k * sq, ir * .76 * k)), E.ink)
      + fillP(curve(oval(ic[0] - ir * .32 * k, ic[1] - ir * .42 * k, ir * .26 * k, ir * .3 * k)), E.white) + fillP(curve(oval(ic[0] + ir * .4 * k, ic[1] + ir * .42 * k, ir * .13 * k, ir * .13 * k)), E.white, .75)
      + (X.wet > .1 ? brush([-.7, -.2, .3, .75].map((u) => pt(u, lo(u) - .008)), [.3, .013 * k * X.wet, .013 * k * X.wet, .3], E.tear, .9) : "") + `</g>`;
    r += brush(Lo, [.002, .006, .0075, .0085, .0075, .006, .002].map((v) => v * k), mix(E.ink, C.skS(), .25));
  }
  const W = C.lash * k * lerp(1, .8, shut), wg = C.wing;
  r += brush([...Up, pt(1 + .12 * wg, lerp(up(1), up(1) - .02 * wg, 1))], [.12, .7, 1, 1.05, 1.05, .95, .6, .1].map((v) => v * W), E.ink);
  if (C.lashes && !full_) for (const [u, l] of [[.9, .026]]) { const a = pt(u, up(u) - .004), b = pt(u + .16, up(u) - l * (1 - shut)); r += brush([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + .003 * k], b], [.013 * k, .009 * k, .3], E.ink); }
  if (C.crease && shut < .7) r += brush([-.8, -.4, .1, .6, .95].map((u) => pt(u, up(u) - C.crease * (1 - .45 * Math.abs(u)))), [.001, .006, .0075, .006, .001].map((v) => v * k * (1 - shut)), mix(C.skS(), E.ink, .4));
  if (C.bag) r += brush([-.55, 0, .55].map((u) => pt(u, C.eyeD + .026 - .014 * u * u)), [.3, .0062 * k, .3], mix(C.skS(), E.ink, .22), .8);
  return r;
}
function brow(G, C, X, sd, blink) {
  const { k, F, s } = G, sk = X.skew * (sd > 0 ? .02 : -.008), dn = blink * .008, ou = (X.open > 1 ? (X.open - 1) * .06 : 0);
  const D = [X.bo, X.bo * .6 + X.ba * .7, X.ba + (X.bi + X.bo) * .5, X.bi * .8 + X.ba * .4, X.bi]; void s;
  return brush(C.brow.map(([x, y], i) => F([sd * (x - X.kn * i / 4), y - D[i] - ou - sk + dn], .01)), C.browP.map((v) => v * C.browW * k), E.ink);
}
function nose(G, C) {
  const { k, Q } = G, q = clamp(G.yaw / 14, -1, 1), a = Math.abs(q), y = C.noseY, col = mix(C.skS(), E.ink, .62); let r = "";
  if (C.bridge) { const g = q || .001; r += brush([[-.028 * (a > .3 ? Math.sign(q) * -1 : 1) * (1 - a) + .012 * q, y - .115, .262], [.004 * g, y - .05, .285], [.012 * g - .012 * (1 - a), y - .008, .31]].map(Q), [.3, .0085 * k, .008 * k], col, .9); }
  r += brush([[-.036, y - .006, .268], [-.02, y + .006, .29], [0, y + .002 + .008 * a, .305], [.02, y + .006, .29], [.036, y - .006, .268]].map(Q), [.3, C.noseW, .55 * C.noseW, C.noseW, .3].map((v) => v === .3 ? v : v * k), col);
  r += fillP(curve(oval(...Q([.0, y - .022, .31]), .016 * k, .011 * k)), C.skL(), .55);
  return r;
}
function mouth(G, C, X, talk) {
  const { k, F, lw } = G, mo = X.mo + talk * C.talk * (1 - .35 * X.mr), w = C.mouthW * X.mw * lerp(1, .84, X.mr * clamp(mo * 16)) * (1 - .08 * talk), cy = C.mouth, smile = clamp(X.ms), N = 9, up = [], lo = [];
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, a = 1 - u * u, bow = X.ms * .026 * (a * 1.45 - 1), b = Math.sqrt(a); up.push([u * w, cy + bow - mo * b * lerp(.7, .12, smile) - (C.lips ? .006 * Math.exp(-((Math.abs(u) - .3) ** 2) / .03) : 0)]); lo.push([u * w * lerp(1, .96, smile), cy + bow + mo * lerp(b, Math.pow(a, .62), smile) * lerp(.95, 1.55, smile)]); }
  const Pu = up.map((p) => F(p, .012)), Pl = lo.map((p) => F(p, .012)), ink_ = mix(E.ink, C.lipC(), .15); let r = "";
  if (C.lips) { const L = (pts, dy, f, op) => fillP(curve([...pts, ...pts.slice(1, -1).reverse().map(([x, y], i) => [x, y + dy * k * (1 - ((i - (N - 3) / 2) / ((N - 1) / 2)) ** 2)])], [0, N - 1]), f, op); r += L(Pu, -.018, mix(C.lipC(), C.skS(), .25), .8) + L(Pl, .03, C.lipC(), .85) + fillP(curve(oval(...F([-.004, cy + X.ms * .01 + mo + .015], .015), .018 * k, .0045 * k)), C.skL(), .5); }
  if (mo > .004) {
    const d = curve([...Pu, ...Pl.slice(1, -1).reverse()], [0, N - 1]), id = uid("m"), low = F([0, lo[4][1]], .012), g = sm(.012, .03, mo);
    r += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fillP(d, "#54201f") + `<g clip-path="url(#${id})">` + fillP(curve(oval(low[0], low[1] + mo * .1 * k, w * .66 * k, mo * .85 * k)), "#d3705f", g) + (X.teeth > .02 ? fillP(curve([...up.map(([x, y]) => F([x * 1.04, y - .01], .012)), ...up.slice().reverse().map(([x, y]) => F([x * 1.0, y + Math.min(.026, mo * .5) * X.teeth * (1 - .25 * (x / w) ** 2)], .012))], [0, N - 1, N, 2 * N - 1]), E.white, g) : "") + `</g>` + inkP(d, lw * .62, ink_);
  } else r += brush(Pu, [.12, .55, .85, 1, 1.05, 1, .85, .55, .12].map((v) => v * C.lipW * k), ink_);
  if (X.ms > .4) for (const sd of [-1, 1]) { const c = sd < 0 ? up[0] : up[N - 1]; r += brush([[c[0] - sd * .008, c[1] + .01], [c[0] + sd * .01, c[1] - .003], [c[0] + sd * .014, c[1] - .02]].map((p) => F(p, .01)), [.3, .009 * k * sm(.4, 1, X.ms), .3], ink_); }
  if (X.ms < -.2) for (const sd of [-1, 1]) { const c = sd < 0 ? up[0] : up[N - 1]; r += brush([[c[0] - sd * .004, c[1] - .004], [c[0] + sd * .009, c[1] + .008]].map((p) => F(p, .01)), [.009 * k * clamp(-X.ms), .3], ink_); }
  const u0 = lo[4][1] + (mo > .02 ? .035 : C.lips ? .048 : .04); r += brush([[-.03, u0 - .003], [0, u0 + .002 - X.puff * .007], [.03, u0 - .003]].map((p) => F(p, .01)), [.3, (.008 + .003 * X.puff) * k, .3], mix(C.skS(), E.ink, .18), .75);
  return r;
}
// tears run by themselves: a wet track that stays, and drops that slide down it, one after the other, uneven
function tears(G, C, a) {
  if (a < .02) return ""; const { k, F, t } = G; let r = ""; const edge = mix(C.skS(), E.ink, .1);
  for (const sd of [-1, 1]) {
    const x0 = C.eye[0] + (sd > 0 ? .02 : -.004), y0 = C.eye[1] + C.eyeD * .9, len = (sd > 0 ? .33 : .27) * sm(.05, .9, a), way = (v) => [sd * (x0 + .026 * Math.sin(v * 2.1) - .03 * v * v), y0 + v * len];
    const T = [0, .3, .62, 1].map((v) => F(way(v), .006)); r += brush(T, [.006, .013, .012, .004].map((v) => v * k * sm(0, .4, a) + 1.2), edge, .5) + brush(T, [.005, .012, .011, .003].map((v) => v * k * sm(0, .4, a)), E.tear, .72);
    const per = sd > 0 ? 1.55 : 1.9; for (const ph of [0, .55]) { const v = ((t + (sd > 0 ? .3 : 1.1)) / per + ph) % 1, e = v * v * (1.6 - .6 * v), p = F(way(e * 1.06), .008), z = .017 * k * sm(0, .16, v) * (1 - sm(.9, 1, v)) * sm(.2, .7, a); if (z > .4) r += `<path d="${curve([[p[0], p[1] - z * 2.1], [p[0] + z * .95, p[1] + z * .15], [p[0], p[1] + z * 1.15], [p[0] - z * .95, p[1] + z * .15]], [0])}" fill="${E.tear}" fill-opacity=".88" stroke="${edge}" stroke-width="${R1(Math.max(.8, .0045 * k))}"/>` + fillP(curve(oval(p[0] - z * .3, p[1] + z * .1, z * .25, z * .42)), E.white); }
  }
  return r;
}

// ---------- the face: skin with hand-cut tones, ears, features. hairShade = px points of the hair edge that throws its shadow
function face(G, C, X, o, hairShade) {
  const { k, P, F, Q, Z, u, s, lw } = G, sk = mixL(C.skin[0], C.skin[1], Math.min(u, 1.35)), jd = (X.mo + (o.talk ?? 0) * C.talk) * .32; for (const [i, w] of [[7, .35], [8, .8], [9, 1], [10, .85], [11, .4]]) sk[i] = [sk[i][0], sk[i][1] + jd * w];
  const SZ = [.12, .12, .1, .09, .09, .1, .1, .1, .11, .12, .1, .07, .04, .02, 0, 0, .03, .08], skP = sk.map((p, i) => P(p, SZ[i])), d = curve(skP), id = uid("f"), ft = {}; let r = "";
  const ear = (sd) => { const c = Q([sd * C.ear[0], C.ear[1], -.05]), z = C.earR * k, wv = 1 + .25 * (sd * -s) * Math.min(1, u) * Math.abs(G.sy) * 1.4, E1 = oval(0, 0, .62 * z * wv, z, 0, 10).map(([x, y], i) => [c[0] + (x * Math.cos(G.roll * D2R) - y * Math.sin(G.roll * D2R)) * (i % 5 ? 1 : 1.04), c[1] + y * Math.cos(G.roll * D2R) + x * Math.sin(G.roll * D2R)]), de = curve(E1); ft[sd < 0 ? "earL" : "earR"] = c;
    return fillP(de, mix(C.sk(), C.skS(), .3)) + inkP(de, lw * .85) + brush([[sd * .1, -.62], [sd * .42, -.3], [sd * .3, .15], [sd * .08, .42]].map(([a, b]) => [c[0] + a * z, c[1] + b * z]), [.3, .014 * k, .012 * k, .3], mix(C.skS(), E.ink, .4)); };
  r += ear(-1) + ear(1) + `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fillP(d, C.sk()) + `<g clip-path="url(#${id})">`;
  // light: a warm plane on brow, cheek and nose on the lit side (screen left for the girl's lamp, C.lit), a cut shadow on the other
  const lt = C.lit; r += fillP(curve([[lt * .02, -.26], [lt * .2, -.24], [lt * .27, -.06], [lt * .285, .12], [lt * .225, .27], [lt * .15, .22], [lt * .13, .02], [lt * .03, -.06]].map((p) => F(p))), C.skL(), .36);
  const e = lt < 0 ? [2, 3, 4, 5, 6, 7, 8, 9] : [16, 15, 14, 13, 12, 11, 10, 9], ix = s > 0 ? e : e.map((i) => (18 - i) % 18), wd = [.02, .035, .05, .062, .068, .062, .045, .01];
  r += fillP(curve([...ix.map((i) => { const q = skP[i]; return [q[0] - lt * 9, q[1]]; }), ...ix.slice().reverse().map((i, j) => { const q = skP[i], v = wd[7 - j] * (.9 + .35 * hash(j + 5)); return [q[0] + lt * v * k, q[1] - (j < 4 ? .012 * k * (4 - j) : 0)]; })], [0, 7, 8, 15]), C.skS(), .55);
  r += fillP(curve(hairShade.map(([x, y]) => [x - lt * .012 * k, y + .04 * k])), C.skS(), .6);
  for (const sd of [-1, 1]) { const c = F([sd * C.blush[0], C.blush[1]]), v = sm(-.05, .12, Z([sd * C.blush[0], 0, .2])); r += fillP(curve(oval(...c, C.blush[2] * k * (.45 + .55 * v), C.blush[3] * k, sd * -.12, 9)), M.blush, X.bl * C.blushA * (.4 + .6 * v)); if (C.blushA > .4) r += brush([[-.03, .012], [.01, -.014]].map(([a, b]) => [c[0] + a * k, c[1] + b * k]), [.3, .01 * k], C.skL(), .5 * X.bl * v); }
  r += C.under ? [-1, 1].map((sd) => fillP(curve([[C.eye[0] - .075, C.eye[1] + .03], [C.eye[0], C.eye[1] + .062], [C.eye[0] + .075, C.eye[1] + .034], [C.eye[0] + .05, C.eye[1] + .092], [C.eye[0] - .02, C.eye[1] + .1]].map(([x, y]) => F([sd * x, y]))), C.skS(), C.under)).join("") : "";
  r += `</g>`; const blink = clamp(o.blink ?? 0), g = [-1, 1];
  // the far eye may touch the edge of the face, never cross it
  const inside = `<g clip-path="url(#${id})">` + g.map((sd) => eye(G, C, X, sd, blink, o)).join("") + `</g>`;
  r += inside + nose(G, C) + mouth(G, C, X, clamp(o.talk ?? 0));
  for (const sd of g) ft[sd < 0 ? "eyeL" : "eyeR"] = F([sd * C.eye[0], C.eye[1]]);
  Object.assign(ft, { chin: skP[9], mouth: F([0, C.mouth]), nose: F([0, C.noseY], .05), crown: G.put(0, -.5), neckTop: P([lerp(0, -.05, u), .4]) });
  return { svg: r + inkP(d, lw), brows: g.map((sd) => brow(G, C, X, sd, blink)).join(""), at: ft, skP, clip: id };
}

// ================= THE GIRL
const GIRL = { skin: G_SKIN, sk: () => M.gskin, skS: () => M.gskinS, skL: () => M.gskinL, lipC: () => mix(M.gskinS, "#b04a40", .5), lit: -1, eye: [.176, .092], eyeW: .165, eyeU: .072, eyeD: .062, pw: 2.5, tilt: .004, iris: .0475, irH: 1.24, lash: .024, wing: .5, lashes: 1, brow: [[.268, -.012], [.225, -.04], [.17, -.052], [.12, -.047], [.084, -.034]], browP: [.15, .75, 1, .9, .35], browW: .024,
  ear: [.372, .165], earR: .088, noseY: .218, noseW: .014, mouth: .315, mouthW: .122, lipW: .014, talk: .045, blush: [.232, .222, .075, .052], blushA: .62 };
const capLine = (G, T, sway = 0) => { const u = Math.min(G.u, 1.3), far = mixL(T[0], T[2], u), nr = mixL(T[1].map(([x, y]) => [-x, y]), T[3], u), w = (L) => L.map(([x, y]) => { const v = clamp((y + .1) / .6); return G.P([x + G.s * sway * v * v, y], y < -.1 ? -.03 : 0); }); return { far: w(far), near: w(nr) }; };
export function girlHead(o) {
  const G = geo(o), { k, lw, Q, s, t } = G, X = pick(GIRL_EXPR, "happy", o.expr), sway = G.lag(.18) + .006 * Math.sin(t * 1.7 + G.seed), c = capLine(G, G_CAP, sway), at = {}, L = s > 0 ? c.near : c.far, R = s > 0 ? c.far : c.near;
  // ---- behind the body: the whole bob, its ends cut straight with a few loose tufts
  const loc = (p, x, y) => [p[0] + x * k, p[1] + y * k], EN = [[-.03, -.045], [-.085, .035], [-.1, -.02], [-.175, .045], [-.215, -.005], [-.3, -.02]], sw = (y) => sway * (y > 0 ? 1.5 : 1);   // the ends curl in: three soft tufts on each side, the middle hides behind the neck
  const ends = [...EN.map(([x, y]) => loc(R[7], x + sw(y) * .4, y)), ...EN.slice().reverse().map(([x, y]) => loc(L[7], -x + sw(y) * .4, y))];
  const outer = [...L.slice(1).reverse(), L[0], ...R.slice(1), ...ends], n0 = 15, bd = curve(outer, [0, 14, ...[0, 1, 2, 3, 8, 9, 10, 11].map((i) => n0 + i)]), bid = uid("b");
  let back = `<clipPath id="${bid}"><path d="${bd}"/></clipPath>` + fillP(bd, HC.f) + `<g clip-path="url(#${bid})">` + fillP(curve([[-.3, .1], [.3, .1], [.36, .56], [-.36, .56]].map(([x, y]) => G.put(x + G.sy * .1, y))), HC.s, .9);
  for (const [P7, d1] of [[L, 1], [R, -1]]) for (const [a, w, op] of [[.035, .014, .75], [.085, .009, .5], [.13, .02, .32]]) back += brush([3, 4, 5, 6, 7].map((i) => loc(P7[i], d1 * a * (1 + .4 * hash(i + a * 50)), 0)), [.3, w * k, w * 1.2 * k, w * k, .3], HC.l, op);
  back += `</g>` + inkP(bd, lw * 1.05);
  // ---- fringe and temple locks: signed points on the hair ball
  const z = (x) => .3 * Math.sqrt(Math.max(.02, 1 - (x / .46) ** 2)), B = (x, y, dz = 0) => Q([x, y, z(x) + dz]), fl = sway * .25;
  const cut = [[-.352, .01], [-.338, -.055], [-.25, -.086], [-.182, -.102], [-.166, -.21], [-.15, -.11], [-.112, -.114], [-.1, -.245], [-.076, -.112], [.02, -.11], [.064, -.114], [.088, -.23], [.106, -.112], [.19, -.103], [.208, -.19], [.222, -.095], [.31, -.062], [.352, .01]];
  const temple = (sd) => [[.352, .02, .02], [.349, .1, .0], [.345, .17, -.005], [.352, .245, -.01], [.366, .17, -.03], [.385, .06, -.05], [.41, -.08, -.1]].map(([x, y, q]) => { const p = Q([sd * x, y, .12 + q]); return [p[0] + (sway + fl) * k * clamp(y * 3) * .7, p[1]]; });
  const fr = cut.map(([x, y]) => { const p = B(x, y); return [p[0] + fl * k, p[1]]; }), tl = temple(-1), tr = temple(1);
  const bottom = [...tl.slice(0, 6).reverse(), ...fr.slice(1, -1), ...tr.slice(0, 6)], nb = bottom.length, hood = [...[4, 3, 2, 1].map((i) => R[i]), R[0], ...[1, 2, 3, 4].map((i) => L[i])];
  const fd = curve([...bottom, ...hood], [2, ...[4, 5, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 20].map((i) => i + 2).filter((i) => i < nb - 3), nb - 3, 0, nb - 1]), F = face(G, GIRL, X, o, [...tl.slice(0, 4).reverse(), ...fr.slice(1, -1), ...tr.slice(0, 4), B(.2, -.4), B(-.2, -.4)]), hid = uid("h");
  let h = `<clipPath id="${hid}"><path d="${fd}"/></clipPath>` + fillP(fd, HC.f) + `<g clip-path="url(#${hid})">` + fillP(curve([...fr.slice(1, -1), B(.33, -.17), B(.12, -.215), B(-.12, -.21), B(-.33, -.17)]), HC.s, .75);
  // the shine: a broken band of short strokes across the crown, each along the hair
  for (let i = 0; i < 19; i++) { const x = -.36 + i * .04 + .012 * (hash(i * 2.7) - .5), a = hash(i * 5.3 + 2), top = -.335 + .16 * (x / .36) ** 2 - .02 * a, len = .055 + .075 * a, g = (y) => B(x * (1 + (y + .3) * .35), y, .03); if (Math.abs(x) < .025) continue; h += brush([g(top), g(top + len * .45), g(top + len)], [.3, (.012 + .012 * hash(i + 9)) * k, .3], HC.l, .55 + .35 * a); }
  for (const [x0, x1, y1, op] of [[-.03, -.13, -.13, .5], [.035, .04, -.14, .5], [.05, .17, -.13, .45], [-.05, -.25, -.12, .45], [.07, .28, -.11, .45]]) h += brush([B(x0, -.44), B(lerp(x0, x1, .6), -.33, .02), B(x1, y1, .01)], [.3, .009 * k, .3], E.ink, op + .2);
  h += `</g>`; const edge = curve(bottom, [2, ...[4, 5, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 20].map((i) => i + 2).filter((i) => i < nb - 3), nb - 3], false); h += inkP(edge, lw * .72) + inkP(curve(hood, [], false), lw * 1.05);
  const cr = crown(G, o.crown ?? 1, sway); Object.assign(at, F.at);
  finish(o, G, at, "girl"); return { back, front: cr.back + F.svg + h + F.brows + cr.front, at };
}
// the paper crown: a ring of gold card, five points, a little too big, a little crooked
function crown(G, on, sway) {
  if (on < .02) return { back: "", front: "" }; const { k, Q, lw, t } = G, tilt = .13 + sway * 1.6 + .012 * Math.sin(t * 1.3), r = .33, y0 = -.385 - (1 - on) * .25, pt = (a, y) => { const x = Math.sin(a * D2R) * r, zz = Math.cos(a * D2R) * r - .02; return Q([x - y * tilt * .8 - .012, y0 + y + x * tilt - .02 * Math.abs(x), zz]); };
  const hgt = (a) => { const q = ((a % 36) + 36) % 36, i = Math.floor(a / 36), u = 1 - Math.abs(q - 18) / 18; return lerp(-.06, -.2 * (.94 + .12 * hash(((i % 10) + 10) % 10 + 3)), u); };   // ten points round the ring
  const ring = (a0, a1) => { const v = [a0]; for (let a = Math.ceil((a0 + .5) / 18) * 18; a < a1 - .5; a += 18) v.push(a); v.push(a1); const top = v.map((a) => pt(a, hgt(a))), bot = Array.from({ length: 9 }, (_, i) => pt(lerp(a1, a0, i / 8), .045)); return { top, bot }; };
  const f = ring(-G.yaw - 88, -G.yaw + 88), b = ring(-G.yaw + 92, -G.yaw + 268), D = (q) => curve([...q.top, ...q.bot], [...q.top.map((_, i) => i), q.top.length, q.top.length + 8], true, .3), df = D(f), id = uid("c"), va = (a) => a - G.yaw;
  let s = `<clipPath id="${id}"><path d="${df}"/></clipPath>` + fillP(df, M.crown) + `<g clip-path="url(#${id})">` + fillP(curve([pt(va(28), -.3), pt(va(95), -.3), pt(va(95), .08), pt(va(18), .08), pt(va(34), -.06)], [0, 1, 2, 3]), M.crownS, .62) + fillP(curve([pt(va(-88), -.26), pt(va(-60), -.27), pt(va(-66), -.05), pt(va(-60), .06), pt(va(-90), .06)], [0, 1, 4]), M.pjL, .7);
  for (const a of [-126, -90, -54, -18, 18, 54, 90, 126]) { const p = pt(a, -.022), v = Math.cos((a + G.yaw) * D2R); if (v > .15) s += fillP(curve(oval(...p, .02 * k * v, .02 * k)), (a + 126) % 72 ? "#cf5a48" : "#4f9aa0"); }
  s += brush([-90, -45, 0, 45, 90].map((a) => pt(va(a), .024)), [.3, .009, .009, .009, .3].map((v) => v > .1 ? v : v * k), M.crownS) + brush([pt(-13, -.2), pt(-10, -.1), pt(-14, .03)], [.3, .007 * k, .3], M.crownS, .8) + `</g>` + inkP(df, lw * .8); const db = D(b);
  return { back: fillP(db, M.crownS) + inkP(db, lw * .7), front: s };
}

// ================= THE YOUNG WOMAN
const WOMAN = { skin: W_SKIN, sk: () => M.yskin, skS: () => M.yskinS, skL: () => M.yskinL, lipC: () => mix(M.yskinS, "#a4544c", .55), lit: -1, eye: [.152, .055], eyeW: .16, eyeU: .05, eyeD: .036, pw: 2.2, tilt: .004, iris: .0415, irH: 1.06, lash: .021, wing: .7, crease: .021, bag: 1, under: .22, brow: [[.245, -.022], [.2, -.045], [.15, -.056], [.1, -.056], [.058, -.05]], browP: [.12, .65, 1, .95, .35], browW: .026,
  ear: [.318, .1], earR: .085, noseY: .212, noseW: .0125, bridge: 1, mouth: .335, mouthW: .076, lips: 1, lipW: .012, talk: .028, blush: [.185, .18, .07, .04], blushA: .16 };
export function womanHead(o) {
  const G = geo(o), { k, lw, Q, s, t, F: FF } = G, X = pick(WOMAN_EXPR, "sad", o.expr), wet = o.wet ?? .8, long = o.long ?? 1, rim = o.rim === false ? null : o.rim ?? E.rimIce, lagU = (u) => G.lag(.1 + .16 * u) * u ** 1.3 * 1.4, sway = lagU(.35), c = capLine(G, W_CAP, sway), L = s > 0 ? c.near : c.far, R = s > 0 ? c.far : c.near;
  // hair hangs down in the picture however the head tips: root on the head, the rest by weight
  const hang = (root, pts, seed) => { const p = Q(root); return [p, ...pts.map(([x, y]) => { const u = clamp(y / 1.1), w = .008 * u * Math.sin(t * 1.35 + seed - u * 1.6); return [p[0] + (x + lagU(u) + w) * k, p[1] + y * long * k]; })]; }, lk = (root, L3, w, seed, q) => lock(G, hang(root, L3, seed), w * k, { lw: .8, ...q });
  const off = (p, x, y) => [p[0] + (x + lagU(clamp(.45 + y))) * k, p[1] + y * long * k];
  // ---- behind the body: the wet sheet down the back; at the sides it runs out in three uneven points each
  const side = (P7, d1) => [off(P7[7], d1 * .012, .12), off(P7[7], d1 * .03, .3), off(P7[7], -d1 * .03, .16), off(P7[7], -d1 * .045, .42), off(P7[7], -d1 * .1, .2), off(P7[7], -d1 * .16, .46)], outer = [...L.slice(1).reverse(), L[0], ...R.slice(1), ...side(R, 1), ...side(L, -1).reverse()], bd = curve(outer, [16, 18, 20, 21, 23, 25]), bid = uid("b");
  let back = `<clipPath id="${bid}"><path d="${bd}"/></clipPath>` + fillP(bd, HC.f) + `<g clip-path="url(#${bid})">` + fillP(curve([[-.3, .1], [.3, .1], [.36, 1.1], [-.36, 1.1]].map(([x, y]) => G.put(x + G.sy * .06, y))), HC.s, .9);
  for (const [P7, d1, n] of [[L, 1, 0], [R, -1, 9]]) for (const [a, w, op] of [[.035, .012, .6], [.08, .008, .4], [.12, .015, .28]]) back += brush([[P7[4][0] + d1 * a * k, P7[4][1]], [P7[5][0] + d1 * a * k * .8, P7[5][1]], [P7[6][0] + d1 * a * 1.1 * k, P7[6][1]], off(P7[7], d1 * a, .02 + .16 * hash(n + a * 40))], [.3, w * k, w * 1.2 * k, .3], HC.l, op);
  if (rim) back += brush([3, 4, 5, 6, 7].map((i) => [R[i][0] - .014 * k, R[i][1]]), [.3, .012, .013, .01, .3].map((v) => v > .1 ? v : v * k), rim, .55);
  back += `</g>` + inkP(bd, lw);
  for (const [P7, d1, a] of [[L, -1, 1], [R, 1, .8]]) back = lock(G, [[P7[3][0] - d1 * .02 * k, P7[3][1]], off(P7[4], d1 * .02, 0), off(P7[5], d1 * .05 * a, .04), off(P7[6], d1 * .035 * a, .06), off(P7[6], d1 * .06 * a, .24)], .05 * k, { lw: .6, sheen: 0 }) + back;   // a loose strand on each side
  // ---- the hair over the head, parted a little to screen left, tucked behind the ears
  const z = (x) => .27 * Math.sqrt(Math.max(.02, 1 - (x / .43) ** 2)), B = (x, y, dz = 0) => Q([x, y, z(x) + dz]), px = -.045;
  const eL = [[-.1, -.3], [-.165, -.205], [-.22, -.1], [-.255, -.01], [-.268, .06]], eR = [[.03, -.32], [.115, -.24], [.185, -.14], [.235, -.04], [.262, .055]], tuck = (sd) => [Q([sd * .315, .035, .02]), Q([sd * .37, .04, -.09])];
  const inn = [...tuck(-1).reverse(), ...eL.slice().reverse().map(([x, y]) => B(x, y)), B(px, -.38), ...eR.map(([x, y]) => B(x, y)), ...tuck(1)], hood = [R[4], R[3], R[2], R[1], R[0], L[1], L[2], L[3], L[4]], hd = curve([...inn, ...hood], [6 + 1, 14, 15, 23, 0]), hid = uid("h");
  const F = face(G, WOMAN, X, o, [...inn.slice(2, 13), B(.3, -.4), B(-.3, -.4)]);
  let h = `<clipPath id="${hid}"><path d="${hd}"/></clipPath>` + fillP(hd, HC.f) + `<g clip-path="url(#${hid})">` + fillP(curve([...inn, B(.36, -.05), B(.29, -.13), B(.2, -.24), B(.08, -.35), B(px, -.42), B(-.12, -.33), B(-.22, -.2), B(-.3, -.07), B(-.36, -.02)], [7]), HC.s, .8);
  for (const [x0, x1, y1, w, op] of [[-.07, -.24, -.16, .008, .8], [-.1, -.33, -.09, .011, .8], [-.02, .17, -.25, .008, .8], [.01, .27, -.16, .011, .8], [.05, .35, -.08, .008, .7]]) h += brush([B(x0, -.45), B(lerp(x0, x1, .55), lerp(-.44, y1, .26), .03), B(lerp(x0, x1, .88), lerp(-.44, y1, .66), .02), B(x1, y1 + .06, 0)], [.3, w * k, w * k, .3], E.ink, op);
  // wet shine: two torn patches of short strokes, along the hair
  for (const [cx, cy, n, d1] of [[-.215, -.285, 6, -1], [.125, -.33, 5, 1], [.3, -.15, 3, 1], [-.325, -.12, 3, -1]]) for (let i = 0; i < n; i++) { const a = hash(i * 4.1 + cx * 30), x = cx + (i - (n - 1) / 2) * .03, y = cy + d1 * (i - (n - 1) / 2) * .016 - .03 * a, l = .05 + .05 * a; h += brush([B(x, y, .03), B(x + d1 * l * .3, y + l * .55, .03), B(x + d1 * l * .75, y + l, .02)], [.3, (.007 + .009 * hash(i * 7 + 2)) * k, .3], i % 3 === 1 ? HC.w : HC.l, .9 * (.6 + .4 * wet)); }
  if (rim) h += brush([1, 2, 3, 4].map((i) => [R[i][0] - .014 * k, R[i][1] + .006 * k]), [.3, .012 * k, .013 * k, .012 * k], rim, .55);
  h += `</g>` + inkP(curve(inn, [7], false), lw * .7) + inkP(curve(hood, [], false), lw);
  // thin wet strands: out of the parting across the brow, and stuck to the cheeks
  const st = (L3, w, tipLag) => { const q = L3.map(([x, y, dz], i) => { const p = i === 0 ? B(x, y, .02) : FF([x, y], .015 + (dz ?? 0)); return [p[0] + tipLag * lagU(.4) * k * i / L3.length, p[1]]; }); return lock(G, q, w * k, { lw: .42, sheen: 0, prof: (u) => u < .2 ? .7 + 1.5 * u : 1 - .95 * clamp((u - .2) / .8) ** 1.2 }); };
  const strands = st([[-.03, -.385], [-.022, -.3], [.0, -.2], [.022, -.11], [.012, -.035]], .03, .5) + st([[-.07, -.36], [-.115, -.275], [-.14, -.19], [-.145, -.1]], .042, .5) + st([[.02, -.35], [.075, -.265], [.105, -.19], [.112, -.125]], .036, .5) + st([[.08, -.3], [.15, -.21], [.19, -.12], [.198, -.05]], .042, .4) + st([[-.225, -.13], [-.262, -.02], [-.262, .09], [-.232, .2], [-.236, .29]], .032, .2) + st([[.222, -.1], [.262, .02], [.262, .14], [.24, .24]], .026, .2);
  // the long front locks: from behind the ears over the shoulders to the chest, each with a second, shorter point
  const S1 = Math.abs(G.sy), front = lk([-.335, .1, -.08], [[-.035, .14], [-.045, .3], [-.015, .46], [-.05, .64], [-.005, .78]], .07, 2, { sheen: .5 }) + lk([-.31, .08, -.04], [[-.02, .16], [-.01, .36], [.03, .55], [.015, .74], [.08, .93]], .118, 1, { sheen: .8 }) + lk([.34, .1, -.08], [[.03, .15], [.055, .33], [.03, .5], [.085, .68], [.075, .84]], .075, 4, { side: -.35, sheen: .5 }) + lk([.31, .08, -.04], [[.02, .18], [.01, .4], [-.035, .6], [-.005, .81], [-.06, 1.02]], .126, 3, { side: -.3, sheen: .8 }); void S1;
  // wet skin: a few drops, one runs now and then
  let dr = ""; const drop = (p, zz) => { dr += `<path d="${curve([[p[0], p[1] - zz * 2.2], [p[0] + zz, p[1]], [p[0], p[1] + zz * 1.1], [p[0] - zz, p[1]]], [0])}" fill="${mix(M.yskinL, E.drop, .6)}" stroke="${mix(M.yskinS, E.ink, .1)}" stroke-width="${R1(Math.max(.7, .004 * k))}"/>` + fillP(curve(oval(p[0] - zz * .3, p[1], zz * .22, zz * .4)), E.white, .9); };
  if (wet > .1) { [[-.075, -.16, 2.9, .0], [.215, .23, 3.7, 1.3], [-.2, .3, 4.3, 2.2]].forEach(([x, y, per, ph], i) => { const v = ((t + ph) / per) % 1, run = sm(.55, 1, v), zz = .0115 * k * wet * sm(0, .12, v) * (1 - sm(.93, 1, v)); if (zz > .5) drop(FF([x, y + run * (i ? .1 : .055)], .01), zz); }); }
  const lf = (o.leaf ?? 1) > .01 ? leaf(G, B, wet) : "";
  finish(o, G, F.at, "woman"); return { back, ...(o.split ? { locks: front } : {}), front: (o.split ? "" : front) + F.svg + tears(G, WOMAN, o.tears ?? X.tears) + h + F.brows + dr + strands + lf, at: F.at };
}
function leaf(G, B, wet) {
  const { k, lw } = G, a = B(.175, -.395, .045), b = B(.285, -.2, .05), dx = b[0] - a[0], dy = b[1] - a[1], P = (u, v) => [a[0] + dx * u - dy * v, a[1] + dy * u + dx * v], d = curve([P(0, 0), P(.22, -.19), P(.55, -.24), P(.85, -.1), P(1.04, .02), P(.82, .16), P(.5, .27), P(.2, .19)], [0, 4]), id = uid("l");
  let r = `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fillP(d, M.leaf) + `<g clip-path="url(#${id})">` + fillP(curve([P(0, 0), P(.5, .03), P(1.05, .02), P(.8, .3), P(.2, .3)], [0, 2]), M.leafS, .6) + `</g>` + inkP(d, lw * .62) + brush([P(-.2, .04), P(.1, 0), P(.55, .02), P(.98, .02)], [.012 * k, .01 * k, .008 * k, .3], E.ink); void wet;
  for (const [u, v] of [[.25, -.15], [.48, -.18], [.7, -.12], [.28, .16], [.5, .2], [.7, .13]]) r += brush([P(u - .08, .01), P(u + .06, v)], [.007 * k, .3], M.leafS); return r;
}
function finish(o, G, at, who) { logHead({ owner: o.owner ?? who, head: [o.x, o.y], rot: G.roll, headH: G.k, headW: .8 * G.k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: [at.neckTop[0], at.neckTop[1] + .42 * G.k], k: 1, view: "front", hidden: true }); }

// Pesta's cloth: the blood-red skirt (a bell in space: one drawing for every side, also from above), the cord with the things of the houses, the wall of red, the hem at the back, the ash line. A2, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as CL from "./folklore/cast/pesta-cloth.mjs";     bodies (pesta-body.mjs) wear it by themselves; a scene writer needs only these:
//   CL.hemBack({ x, y, w, t, clack: [times], swing: deg, side: -1 | 1 (where the fire is), depth: 0..1 }) -> { svg }      THEFT, any "she stands at the back" shot: only the lower skirt, its fringe on the floor at y, w wide, cut off by whatever is in front of it. y - 0.75 w = where it ends on top
//        clack = seconds at which the things knock together; swing: 0 = everything hangs still, 6 = one shoe swings (o.only: "shoe" = only that one)
//   CL.skirtWall({ x: 540, y (the hem), w: 1500, t, pull: 0..1, clack, side, floor }) -> { svg, at: { hem } }      DRAG: the red skirt fills the back like a wall; pull makes it lean and drag to the right
//   CL.ash([[x, y, w], ...], { t, seed, soft }) -> svg      the grey ash line behind her hem, first point = where it begins, last = at her hem (lay it on the floor UNDER her)
//   CL.thing(kind, [x, y], size px, angle deg) -> svg      kind: "spoon" "key" "mitten" "shoe" "horse": one thing hanging from [x, y]
//   CL.skirt(PR, o) = the bell itself: PR(r, h, f) -> [x, y, s] a projection in head heights; see pesta-body.mjs
import { M, E, n, lerp, clamp, hash, mix, smoothPath, uid } from "../../legend-pe-look.mjs";
const R = Math.PI / 180, TAU = Math.PI * 2;
export const r1 = (v) => Math.round(v * 10) / 10, pt = (p) => `${r1(p[0])},${r1(p[1])}`, F = (d, fill, x = "") => `<path d="${d}" fill="${fill}"${x}/>`, S = (d, col, w, x = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${x}/>`, OUT = (d, w, fill = "none", x = "") => `<path d="${d}" fill="${fill}" stroke="${E.ink}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"${x}/>`;
export const poly = (a) => "M" + a.map(pt).join("L") + "Z", mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// one blade: root a, w wide, bends by b, ends in a point at c.    wedge: pointed at both ends, w wide at b
export const blade = (a, b, c, w) => { const dx = c[0] - a[0], dy = c[1] - a[1], d = Math.hypot(dx, dy) || 1, x = -dy / d * w / 2, y = dx / d * w / 2; return `M${r1(a[0] + x)},${r1(a[1] + y)}Q${r1(b[0] + x * 0.8)},${r1(b[1] + y * 0.8)} ${pt(c)}Q${r1(b[0] - x * 0.8)},${r1(b[1] - y * 0.8)} ${r1(a[0] - x)},${r1(a[1] - y)}Z`; };
export const wedge = (a, b, c, w) => { const dx = c[0] - a[0], dy = c[1] - a[1], d = Math.hypot(dx, dy) || 1, x = -dy / d * w, y = dx / d * w; return `M${pt(a)}Q${r1(b[0] + x)},${r1(b[1] + y)} ${pt(c)}Q${r1(b[0] - x * 0.4)},${r1(b[1] - y * 0.4)} ${pt(a)}Z`; };
// a painted form: ink round it, fill, everything in inner stays inside the outline
export const form = (d, fill, sw, inner = "") => { const id = uid("cf"); if (!inner) return OUT(d, sw * 2, fill); return OUT(d, sw * 2, fill, ` id="${id}p"`) + `<clipPath id="${id}"><use href="#${id}p"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
// file weight only: every path in short relative steps of 0.1 px (paths drawn in units, all numbers under 4, stay as they are). CL.tight(svg) works on any figure of this film.
export const tight = (svg, pr = 10) => svg.replace(/ d="([^"]*)"/g, (m, d) => { const T = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g); if (!T) return m; let big = false; for (const q of T) if (Math.abs(+q) >= 4) { big = true; break; } if (!big) return m; let x = 0, y = 0, sx = 0, sy = 0, c = "", o = "", i = 0; const f = (v) => { v = Math.round(v * pr) / pr; const q = v === 0 ? "0" : String(v).replace(/^(-?)0\./, "$1."); return q; }, put = (L) => { let z = ""; for (const v of L) { const q = f(v); z += (z && q[0] !== "-" ? " " : "") + q; } return z; };
  while (i < T.length) { if (/[a-zA-Z]/.test(T[i])) c = T[i++]; const U = c.toUpperCase(), rel = c !== U, n = { M: 2, L: 2, C: 6, Q: 4, H: 1, V: 1, Z: 0, S: 4, T: 2 }[U]; if (n === undefined) return m; if (U === "Z") { o += "z"; x = sx; y = sy; continue; } const a = []; for (let j = 0; j < n; j++) a.push(+T[i++]);
    if (U === "H" || U === "V") { const t2 = U === "H" ? (rel ? x + a[0] : a[0]) : (rel ? y + a[0] : a[0]), dl = Math.round((t2 - (U === "H" ? x : y)) * pr) / pr; o += c.toLowerCase() + f(dl); if (U === "H") x += dl; else y += dl; continue; }
    const p = a.map((v, j) => rel ? v : v - (j % 2 ? y : x)); if (U === "M") { const X = rel ? x + a[0] : a[0], Y = rel ? y + a[1] : a[1]; x = Math.round(X * pr) / pr; y = Math.round(Y * pr) / pr; sx = x; sy = y; o += "M" + put([x, y]); c = rel ? "l" : "L"; continue; }
    o += U.toLowerCase() + put(p); x += Math.round(p[n - 2] * pr) / pr; y += Math.round(p[n - 1] * pr) / pr; }
  return ` d="${o}"`; });

// ---------------------------------------------------------------- the things of the houses, each drawn 1 long, hanging from 0,0
const r3 = (v) => Math.round(v * 1000) / 1000, SU = (d, col, w) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r3(w)}" stroke-linecap="round" stroke-linejoin="round"/>`, OU = (d, w, fill, x = "") => `<path d="${d}" fill="${fill}" stroke="${E.ink}" stroke-width="${r3(w)}" stroke-linejoin="round"${x}/>`;
const TH = {
  spoon: (w) => OU("M-.035,0C-.05,.2 -.03,.38 -.035,.5C-.16,.55 -.19,.7 -.15,.85C-.1,1.01 .1,1.02 .15,.86C.2,.7 .15,.55 .04,.5C.035,.35 .055,.2 .04,0Z", w, M.spoon) + F("M-.1,.68C-.12,.8 -.08,.92 .02,.93C.1,.9 .11,.72 .02,.62C-.04,.58 -.08,.6 -.1,.68Z", mix(M.spoon, E.ink, 0.42)) + SU("M.015,.08L.01,.42", mix(M.spoon, "#ffffff", 0.35), 0.022),
  key: (w) => ["rotate(24)", "rotate(-20)", "rotate(3)"].map((r, i) => `<g transform="translate(0 .1) ${r}">` + SU("M0,.1L0,.82", E.ink, 0.075 + w) + SU("M.02,.62L.15,.62M.02,.76L.17,.76", E.ink, 0.06 + w) + OU("M0,-.02C.13,0 .16,.2 0,.25C-.16,.2 -.13,0 0,-.02ZM0,.055C-.06,.07 -.07,.16 0,.18C.07,.16 .06,.07 0,.055Z", w, i === 2 ? M.key : mix(M.key, E.ink, 0.3), ` fill-rule="evenodd"`) + SU("M0,.26L0,.81", i === 2 ? M.key : mix(M.key, E.ink, 0.3), 0.07) + SU("M.03,.62L.14,.62M.03,.76L.16,.76", i === 2 ? M.key : mix(M.key, E.ink, 0.3), 0.055) + "</g>").join("") + SU("M-.09,.1C-.12,-.06 .12,-.06 .09,.1", E.ink, 0.055 + w * 0.6) + SU("M-.09,.1C-.12,-.06 .12,-.06 .09,.1", M.key, 0.04),
  mitten: (w) => OU("M-.17,.1C-.08,.07 .08,.06 .17,.1L.18,.33C.2,.36 .28,.4 .34,.38C.42,.4 .42,.52 .34,.58C.28,.63 .22,.62 .2,.62C.2,.8 .14,.97 -.02,.98C-.2,.97 -.24,.78 -.22,.6C-.21,.45 -.19,.4 -.18,.33Z", w, M.mitten) + F("M-.22,.6C-.24,.78 -.2,.97 -.02,.98C-.1,.88 -.12,.7 -.1,.5L-.12,.34L-.18,.33Z", mix(M.mitten, E.ink, 0.4)) + SU("M-.17,.2C-.06,.17 .06,.17 .17,.2M-.18,.29C-.06,.26 .06,.26 .18,.29", mix(M.mitten, "#ffffff", 0.4), 0.035) + SU("M.02,.45L.02,.45M-.02,.6L-.02,.6M.1,.55L.1,.55M.08,.75L.08,.75", mix(M.mitten, "#ffffff", 0.4), 0.045),
  shoe: (w) => OU("M-.13,.08C-.02,.03 .09,.05 .14,.12C.13,.3 .17,.42 .2,.56C.25,.74 .22,.96 .07,.99C-.09,1.01 -.18,.88 -.18,.7C-.19,.5 -.2,.24 -.13,.08Z", w, M.shoe) + F("M-.13,.08C-.2,.24 -.19,.5 -.18,.7C-.18,.88 -.09,1.01 .07,.99C-.04,.9 -.08,.75 -.08,.55C-.08,.35 -.09,.2 -.03,.07Z", mix(M.shoe, E.ink, 0.42)) + F("M-.05,.13C.02,.1 .08,.12 .1,.16C.09,.28 .1,.36 .08,.42C.02,.44 -.03,.42 -.05,.38Z", E.ink) + SU("M-.06,.47C.02,.51 .1,.5 .17,.46", mix(M.shoe, "#ffffff", 0.3), 0.03),
  horse: (w) => OU("M-.42,.32C-.3,.24 -.1,.27 .08,.25C.14,.16 .2,.02 .26,-.06L.3,-.13L.34,-.05C.44,0 .53,.07 .54,.14C.53,.2 .46,.21 .4,.18C.36,.28 .34,.38 .32,.46L.35,.82L.22,.83L.17,.56C.02,.6 -.12,.6 -.24,.56L-.3,.83L-.43,.82L-.4,.5C-.48,.56 -.5,.66 -.55,.68C-.6,.56 -.52,.38 -.42,.32Z", w, M.horse) + F("M-.4,.5C-.2,.47 .1,.52 .32,.42L.35,.82L.22,.83L.17,.56C.02,.6 -.12,.6 -.24,.56L-.3,.83L-.43,.82Z", mix(M.horse, E.ink, 0.38)) + SU("M.36,.05L.36,.05", E.ink, 0.045) + SU("M.1,.26C.15,.17 .2,.06 .25,-.02M-.1,.28C-.08,.38 -.08,.46 -.1,.56", mix(M.horse, E.ink, 0.55), 0.035),
};
export const thing = (kind, p, z, ang = 0, flip = 1) => `<g transform="translate(${pt(p)}) rotate(${r1(ang)}) scale(${r1(z * flip)} ${r1(z)})">${TH[kind](Math.min(0.085, 5.5 / z))}</g>`;
const RING = [["spoon", 0.3], ["mitten", 0.27], ["key", 0.27], ["shoe", 0.27], ["horse", 0.3], ["spoon", 0.32], ["shoe", 0.25], ["key", 0.25], ["spoon", 0.28], ["mitten", 0.24], ["shoe", 0.28], ["horse", 0.26], ["spoon", 0.3]];
// how far a hanging thing swings: slow idle, the swing of the walk, and a knock at every clack time (neighbours go apart, then back)
export function hang(i, t, o = {}) { let a = 2.2 * Math.sin(t * 1.9 + i * 1.7) * (o.idle ?? 1) + (o.swing ?? 0) * Math.sin(t * 5.2 - i * 0.5); for (const c of o.clack ?? []) { const q = t - c; if (q > 0) a += (i % 2 ? 1 : -1) * 21 * Math.exp(-3.4 * q) * Math.sin(q * 11); } return a; }

// ---------------------------------------------------------------- THE SKIRT, a bell in space
// PR(r, h, f) -> [x, y, s]: r to her left (screen right when she looks at us), h up, f forward, all in head heights; s = px per head height there. cam = azimuth of the camera (deg, 0 = we look at her front).
// o { t, cam, f0, top: [h, radius], hem: [h, radius], sway: (v) => [dr, df], side: -1 | 1 light, sw, things, belt, clack, swing, rim: 1|-1|0, ring: RING offset, above: true (the camera looks down on it), lit 0..1, seed }
export function skirt(PR, o = {}) {
  const t = o.t ?? 0, cam = (o.cam ?? 0) * R, f0 = o.f0 ?? 0, [ht, rt] = o.top ?? [2.9, 0.42], [hh, rh] = o.hem ?? [0.12, 0.98], sway = o.sway ?? ((v) => [0.02 * v * Math.sin(t * 1.3), 0]), sd = o.side ?? -1, seed = o.seed ?? 4, sw = o.sw ?? 5, sq = o.squash ?? 1, det = o.detail ?? 1;
  const rad = (v, th) => lerp(rt, rh, 1 - Math.pow(1 - clamp(v, 0, 1), 1.55)) * (1 + v * (0.045 * Math.sin(th * 9 + 0.7 + 0.25 * Math.sin(t * 1.1)) + 0.03 * Math.sin(th * 5 + 2)));
  const at = (v, th) => { const q = rad(v, th), [dr, df] = sway(Math.min(1, v)); return PR(q * Math.sin(th) + dr, lerp(ht, hh, v) + v * v * 0.045 * Math.sin(th * 9 + 2.1), f0 + sq * q * Math.cos(th) + df); };
  const face = (th) => o.above ? 1 : Math.cos(th - cam), px = at(0.6, cam)[2];
  const K = 34, A0 = cam - Math.PI / 2, A1 = cam + Math.PI / 2, V = 9; let D;
  // screen right = growing angle seen from the front half (cam + 90 deg is her left = screen right when cam = 0)
  if (o.above) D = smoothPath(Array.from({ length: 54 }, (_, i) => at(1, i / 54 * TAU)), true, 0.6);
  else D = smoothPath([...Array.from({ length: V }, (_, i) => at(i / V, A0)), ...Array.from({ length: K + 1 }, (_, i) => at(1, lerp(A0, A1, i / K))), ...Array.from({ length: V }, (_, i) => at(1 - (i + 1) / V, A1))], true, 0.55);
  let inn = "", fr = "", frL = "";
  // the shadow side with a hand-cut edge
  if (!o.above) { const e = Array.from({ length: 9 }, (_, i) => at(i / 8 * 1.04, cam - sd * (0.18 + 0.16 * Math.sin(i * 1.9) - 0.35 * (1 - i / 8)))), b = Array.from({ length: 9 }, (_, i) => { const p = at(i / 8 * 1.04, cam - sd * Math.PI / 2); return [p[0] - sd * px, p[1]]; }); inn += F(smoothPath([...e, ...b.reverse()], true, 0.5), M.skirtD, ` opacity=".78"`); }
  else for (let i = 0; i < 18; i++) if (i % 2) inn += F(poly([at(0.1, i / 18 * TAU), at(1.05, (i - 0.1) / 18 * TAU), at(1.05, (i + 0.8) / 18 * TAU)]), M.skirtD, ` opacity=".5"`);
  const NF = o.folds ?? 22; let dk = "", ln = "", hl = "", md = "";
  for (let j = 0; j < NF; j++) { const th = (j + 0.7 * hash(seed + j * 3)) / NF * TAU, c = face(th); if (c < 0.04) continue; const v0 = 0.12 + 0.42 * hash(seed + j * 5), w = px * 0.105 * (0.5 + hash(seed + j * 7)) * Math.min(1, c * 1.6) * (o.foldW ?? 1), a = at(1.06, th), b = at(0.62, th + 0.09 * (hash(j) - 0.5)), q = at(v0, th + 0.05);
    dk += blade(a, b, q, w); md += blade(at(1.05, th + 0.12), at(0.7, th + 0.1), at(v0 + 0.16, th + 0.07), w * 1.5); if (det > 0.5) ln += `M${pt(at(0.97, th + 0.2))}Q${pt(at(0.8, th + 0.19))} ${pt(at(0.5 + 0.3 * hash(j * 3), th + 0.15))}`;
    const lit = o.above ? Math.sin(th - 0.6) : sd * Math.sin(th - cam); if (lit > -0.25) hl += blade(at(1.0, th - 0.12), at(0.66, th - 0.1), at(v0 + 0.1, th - 0.06), w * (0.45 + 0.6 * Math.max(0, lit))); }
  inn += F(md, M.skirtD, ` opacity=".6"`) + F(hl, M.skirtL, ` opacity="${r1(0.55 + 0.4 * (o.lit ?? 0.5))}"`) + F(dk, mix(M.skirtD, E.ink, 0.55)) + S(ln, M.skirtD, sw * 0.6);
  // patches with stitches
  for (const [th, v, dt, dv, col, rot] of [[-0.62, 0.52, 0.34, 0.15, M.patch, 0.05], [0.75, 0.58, 0.3, 0.16, M.patchL, -0.04], [2.3, 0.5, 0.36, 0.16, M.patch, 0.06], [-2.2, 0.62, 0.3, 0.13, M.patchL, -0.05], [-0.28, 0.74, 0.2, 0.1, M.patchL, 0.03], [3.3, 0.72, 0.26, 0.12, M.patchL, 0.02], [1.55, 0.7, 0.24, 0.12, M.patch, 0.03]]) { const c = face(th); if (c < 0.12) continue; const cr = [[-1, -1], [0, -1.08], [1, -0.94], [1.05, 0.1], [0.94, 1], [0, 0.95], [-1.04, 1.03], [-0.97, 0]].map(([a, b]) => at(v + b * dv / 2 + a * rot * 0.5, th + a * dt / 2)); inn += OUT(smoothPath(cr, true, 0.22), sw * 0.6, col) + F(poly([cr[3], cr[4], cr[5], cr[6], mid(cr[6], cr[7], 0.3), mid(cr[4], cr[3], 0.35)]), M.skirtD, ` opacity=".45"`); let st = ""; for (let i = 0; i < 8; i++) { const a = cr[i], b = cr[(i + 1) % 8]; for (const u of det > 0.5 ? [0.2, 0.7] : [0.5]) { const p = mid(a, b, u), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, z = px * 0.022; st += `M${r1(p[0] - dy / l * z)},${r1(p[1] + dx / l * z)}L${r1(p[0] + dy / l * z)},${r1(p[1] - dx / l * z)}`; } } inn += S(st, E.ink, sw * 0.5); }
  // dust and ash climb up from the hem
  if (det > 0.5) { let a = ""; for (let i = 0; i < 34; i++) { const th = o.above ? TAU * hash(i * 3.3) : lerp(A0, A1, hash(seed + i * 3.3)), v = 1 - 0.28 * hash(i * 5.7) * hash(i * 2.1), p = at(v, th), z = px * (0.008 + 0.02 * hash(i)); a += `M${pt(p)}l${r1(z)},${r1(-z * 0.3)}`; } inn += S(a, M.ash, px * 0.011, ` opacity=".55"`); }
  if (o.rim) { const g = o.rim, e = (k) => Array.from({ length: 11 }, (_, i) => { const p = at(0.02 + i / 10 * 0.96, cam + g * Math.PI / 2); return [p[0] - g * k, p[1]]; }); if (!o.above) inn += F(smoothPath([...e(-sw * 2), ...e(sw * 1.5).reverse()], true, 0.5), o.rimCol ?? M.rimC, ` opacity=".7"`); }
  if (o.shade) inn += o.shade(at, px);
  // torn fringe
  const NZ = Math.round(52 * (o.above ? 2 : 1) * det) || 24; for (let i = 0; i < NZ; i++) { const th = o.above ? i / NZ * TAU : lerp(A0, A1, (i + 0.5) / NZ), a = at(0.985, th), q = 0.05 + 0.075 * hash(seed + i * 2.7) * (i % 7 === 0 ? 1.9 : 1), c = o.above ? at(1 + q * 0.7, th + 0.03 * (hash(i) - 0.5)) : [a[0] + px * 0.05 * (hash(i * 7) - 0.5) + px * 0.03 * Math.sin(t * 2 + i), a[1] + px * q]; (i % 3 ? null : 0); const b = blade(a, mid(a, c), c, px * (0.035 + 0.03 * hash(i * 3))); fr += b; if (i % 3 === 0) frL += blade(a, mid(a, c), mid(a, c, 0.85), px * 0.02); }
  let s = OUT(fr, sw * 1.1, M.skirtD) + F(frL, M.skirt) + form(D, M.skirt, sw, inn);
  // the cords: a line all round, held at nine points, hanging in between; things hang at the lowest points
  let back = "", front = ""; const cord = (vc, sag, cnt, from, list) => {
    const L = []; let run = []; const n2 = cnt * 6; for (let i = 0; i <= n2; i++) { const u = i / n2, th = from + u * TAU, v = vc + sag * Math.abs(Math.sin(u * cnt * Math.PI)); if (face(th) > 0.02) run.push(at(v, th)); else if (run.length) { L.push(run); run = []; } } if (run.length) L.push(run);
    for (const q of L) if (q.length > 2) { const d = smoothPath(q, false, 0.6); front += S(d, E.ink, sw * 1.5) + S(d, M.rope, sw * 0.8); }
    list.forEach(([kind, z], i) => { const th = from + (i + 0.5) / list.length * TAU, c = face(th); if (c < 0.1) return; const p = at(vc + sag * Math.abs(Math.sin((i + 0.5) / list.length * cnt * Math.PI)), th), a = o.above ? Math.atan2(p[1] - at(0.5, th)[1], p[0] - at(0.5, th)[0]) / R - 90 : (o.only && o.only !== kind ? hang(i, t, { idle: 0.3 }) : hang(i, t, o)) + (o.tilt ?? 0); front += thing(kind, p, z * p[2] * 1.32 * (o.thingZ ?? 1), a, i % 2 ? 1 : -1); });
  };
  if (o.things !== false) cord(0.79, 0.045, RING.length, 0.1 + (o.ring ?? 0), RING);
  if (o.belt) o.beltThings ? cord(o.beltV ?? 0.2, 0.05, 11, 0.32, o.beltThings) : cord(0.2, 0.05, 9, -0.35, [["key", 0.27], ["shoe", 0.25], ["spoon", 0.32], ["mitten", 0.25], ["spoon", 0.3], ["horse", 0.27], ["shoe", 0.25], ["spoon", 0.33], ["spoon", 0.3]]);
  return { svg: `<g>${s}${front}</g>`, at: (v, th) => at(v, th), D };
}

// ---------------------------------------------------------------- the red wall, the hem at the back, the ash
const flat = (x, y, k, tilt = 0.16) => (r, h, f) => [x + r * k, y - h * k + f * k * tilt, k];
export function skirtWall(o = {}) {
  const w = o.w ?? 1500, k = w / 2, t = o.t ?? 0, p = clamp(o.pull ?? 0), e = p * p * (3 - 2 * p);
  const z = skirt(flat(o.x ?? 540, o.y ?? 1120, k, 0.1), { t, top: [2.1, 0.62], hem: [0.06, 1], folds: 30, sw: 8, side: o.side ?? -1, lit: 0.7, sway: (v) => [0.16 * e * (1 - v * 0.55) + 0.012 * Math.sin(t * 1.4 - v * 2), 0], clack: o.clack, swing: (o.swing ?? 0) + 9 * Math.sin(p * Math.PI), tilt: -12 * Math.sin(p * Math.PI), foldW: 0.62, thingZ: 0.62, ring: -0.32 });
  return { svg: z.svg, at: { hem: [o.x ?? 540, o.y ?? 1120] } };
}
export function hemBack(o) {
  const k = o.w / 2, id = uid("hb"), z = skirt(flat(o.x, o.y, k, 0.12), { t: o.t ?? 0, top: [2.3, 0.6], hem: [0.07, 1], folds: 24, sw: o.sw ?? 6, side: o.side ?? -1, lit: 0.6, clack: o.clack, swing: o.swing ?? 0, only: o.only, foldW: 0.75, thingZ: 0.8, ring: 0.3, sway: (v) => [0.008 * Math.sin((o.t ?? 0) * 0.9), 0] }), top = o.y - 1.5 * k;
  return { svg: `<clipPath id="${id}"><rect x="${r1(o.x - 2 * k)}" y="${r1(top)}" width="${r1(4 * k)}" height="${r1(2 * k)}"/></clipPath><g clip-path="url(#${id})">${z.svg}${o.depth ? `<clipPath id="${id}d"><path d="${z.D}"/></clipPath>` + F(poly([[o.x - 2 * k, top], [o.x + 2 * k, top], [o.x + 2 * k, top + k * 0.7], [o.x + k * 0.3, top + k * 0.95], [o.x - k * 0.6, top + k * 0.75], [o.x - 2 * k, top + k * 0.9]]), M.wallD, ` opacity="${r1(0.75 * o.depth)}" clip-path="url(#${id}d)"`) : ""}</g>` };
}
export function ash(P, o = {}) {
  const seed = o.seed ?? 6, L = [], Q = [], l2 = []; P.forEach(([x, y, w], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, q = w / 2 * (0.75 + 0.5 * hash(seed + i * 3)); L.push([x - dy / l * q, y + dx / l * q * 0.6]); Q.push([x + dy / l * q, y - dx / l * q * 0.6]); l2.push([x, y, w]); });
  let g = "", d2 = ""; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < 7; j++) { const u = hash(seed + i * 9 + j), a = P[i], b = P[i + 1], x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), w = lerp(a[2], b[2], u), q = (hash(seed + i * 5 + j * 3) - 0.5) * 1.9, z = w * (0.03 + 0.05 * hash(i + j * 7)); const s = `M${r1(x + q * w - z)},${r1(y + q * w * 0.3)}q${r1(z)},${r1(-z)} ${r1(2 * z)},0q${r1(-z)},${r1(z)} ${r1(-2 * z)},0Z`; if (j % 2) g += s; else d2 += s; }
  const D = smoothPath([...L, ...Q.reverse()], true, 0.6), l3 = l2.slice(0, -1).map((a, i) => { const b = l2[i + 1], u = 0.15 + 0.3 * hash(seed + i * 7), v = u + 0.35 + 0.2 * hash(i), A = mid(a, b, u), B = mid(a, b, v); return wedge([A[0], A[1] - a[2] * 0.1], [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - a[2] * 0.08], [B[0], B[1] - a[2] * 0.02], a[2] * 0.2); }).join("");
  return `<g>${F(D, M.ash)}${F(l3, M.ashL, ` opacity=".55"`)}${F(g, M.ash)}${F(d2, M.soot, ` opacity=".6"`)}</g>`;
}
export { RING, TH };

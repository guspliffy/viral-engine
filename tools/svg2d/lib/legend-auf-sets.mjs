// Legend "The Aufhocker": the sets, code-drawn, prefix AU (see legend-auf.mjs for the cast). Screen space 1080 x 1920.
// One light idea everywhere outside: amber lamp pools in blue snow night (never near-black, snow reads bright); inside
// Oma's house: warm lamp light, the stairs going up into deep blue. No lettering anywhere (the signpost arms are blank,
// the clock has ticks only). Each set returns { back, light } (draw figures between) plus the points a shot needs.
//
// BASICS defs()  sky(y1, o)  lamp(x, y, h, o { on, t, tilt })  -> svg, lamp head at { x, y - h*1.18 }   pool(x, y, rx, ry, a)
//        beech(pts, w0, w1, o)   snowBank(..)   flakes(t, o)   vignette(a)
// SETS   lanePersp(t, o { vp, lamps [{x,y,h}], house 0|1 })   laneSide(t, o { rim, floor, lampX, lampH, dark })
//        churchyard(t, o { clock [h, m], tower {x,y,s} })   clockFace(x, y, r, h, m, o)   crossroads(t, o { bus 0..1, dogLamp })
//        bridgeSide(t, o)   water(t, o)   houseFront(t, o { door 0..1, light })   hall(t, o { cam 'door'|'hooks'|'back', pack 0|1, prints 0..1 })
//        kitchen(t, o)
import { W, H, lerp, clamp, hash, mix } from "./legend.mjs";
import * as YO from "./legend-yuki.mjs";
import { INK, A, loop, smooth, crv, silDefs } from "./legend-auf.mjs";

const TAU = Math.PI * 2;
const f = (v) => Math.round(v * 100) / 100;
const op = (v) => Math.round(clamp(v) * 100) / 100;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const pp = (p) => `${f(p[0])},${f(p[1])}`;
const sk = (w = 2) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const strokeP = (d, w, col, extra = "") => `<path d="${d}" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" fill="none" ${extra}/>`;
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${extra}/>`;
const poly = (pts, fill, extra = "") => `<path d="M${pts.map(pp).join(" L")} Z" fill="${fill}" ${extra}/>`;
const SCR = `style="mix-blend-mode:screen"`, MUL = `style="mix-blend-mode:multiply"`;
let UID = 0;
export function resetIds() { UID = 0; }
const uid = (p) => `${p}${UID++}`;
export const glow = YO.glow;
const lg = (id, x1, y1, x2, y2, stops) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;
const rg = (id, cx, cy, r, stops) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</radialGradient>`;

// the rim light: a 3-4 px band on the lamp-facing edge only (Fable R1 #12), #e8a050 at 70 %; cool rims #b8ccf4
const RIMF = (id, dx, dy, col, a) => `<filter id="au-rim-${id}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx="${dx}" dy="${dy}" result="o1"/><feComposite in="SourceAlpha" in2="o1" operator="out" result="e1"/><feFlood flood-color="${col}" flood-opacity="${a}"/><feComposite in2="e1" operator="in" result="r1"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="r1"/></feMerge></filter>`;
// the night grade: a multiply over the SET only (sky, banks, snow), set per shot; figures, lamps and halos stay at full value
export const GRADE = { g: 0, col: "#3e4a8e" };
export const gradeRect = () => (GRADE.g > 0 ? `<rect x="-1500" y="-1500" width="${W + 3000}" height="${H + 3000}" fill="${GRADE.col}" opacity="${f(GRADE.g)}" style="mix-blend-mode:multiply"/>` : "");
export function defs() {
  return YO.defs() + `<defs>${silDefs()}${RIMF("lampL", 3.5, 1, "#e8a050", 0.7)}${RIMF("lampR", -3.5, 1, "#e8a050", 0.7)}${RIMF("blueL", 3.5, 1, "#b8ccf4", 0.7)}${RIMF("blueR", -3.5, 1, "#b8ccf4", 0.7)}${RIMF("moon", 3, 3, "#c8d8f8", 0.7)}<filter id="au-shag" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="22" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="au-desat" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0.72"/></filter>
  <radialGradient id="au-pool"><stop offset="0" stop-color="#ffe3a8" stop-opacity="0.95"/><stop offset="0.35" stop-color="#ffc46a" stop-opacity="0.6"/><stop offset="0.7" stop-color="#f0a050" stop-opacity="0.2"/><stop offset="1" stop-color="#f0a050" stop-opacity="0"/></radialGradient>
  <radialGradient id="au-dark"><stop offset="0" stop-color="#141a44" stop-opacity="0.55"/><stop offset="1" stop-color="#141a44" stop-opacity="0"/></radialGradient>
  <radialGradient id="au-vig" gradientUnits="userSpaceOnUse" cx="${W / 2}" cy="${H / 2}" r="0.78" gradientTransform="translate(${W / 2} ${H / 2}) scale(${W} ${H}) translate(${-W / 2} ${-H / 2})"><stop offset="0.55" stop-color="#101845" stop-opacity="0"/><stop offset="1" stop-color="#101845" stop-opacity="0.7"/></radialGradient>
  <filter id="au-ripple6" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.03" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="au-ripple" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.03" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="au-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="au-blur12" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="12"/></filter>
  <pattern id="au-boards" width="160" height="40" patternUnits="userSpaceOnUse"><rect width="160" height="40" fill="#9a6a44"/><path d="M0,39 H160" stroke="#5e3a22" stroke-width="3"/><path d="M0,14 Q60,10 120,15 T160,14 M10,28 Q70,32 150,27" stroke="#7c5132" stroke-width="1.6" fill="none" opacity="0.7"/><path d="M96,0 V40" stroke="#5e3a22" stroke-width="2.4"/></pattern>
  <pattern id="au-brick" width="64" height="32" patternUnits="userSpaceOnUse"><rect width="64" height="32" fill="#9a5a4c"/><path d="M0,0 H64 M0,16 H64 M32,0 V16 M0,16 V32 M64,16 V32" stroke="#d9c7b4" stroke-width="3" opacity="0.55"/><rect x="4" y="3" width="24" height="10" fill="#7e4438" opacity="0.4"/><rect x="38" y="19" width="22" height="9" fill="#b56a58" opacity="0.35"/></pattern>
  <pattern id="au-stone" width="90" height="56" patternUnits="userSpaceOnUse"><rect width="90" height="56" fill="#7d7c96"/><path d="M0,1 H90 M0,28 H90 M44,1 V28 M14,28 V56 M70,28 V56" stroke="#4e4d68" stroke-width="3"/><path d="M4,6 h30 M50,33 h16" stroke="#a9a8c0" stroke-width="2" opacity="0.6"/></pattern>
  <pattern id="au-plaster" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="120" height="120" fill="#efe1c8"/><circle cx="20" cy="30" r="1.6" fill="#c9b694" opacity="0.6"/><circle cx="80" cy="90" r="1.4" fill="#c9b694" opacity="0.6"/><circle cx="60" cy="10" r="1.2" fill="#c9b694" opacity="0.5"/></pattern>
  </defs>`;
}
// the vignette is the same ellipse as before (0.78 of the frame size) but drawn far past the frame, so a panned or pushed camera never shows its edge as a seam
export const vignette = (a = 1) => `<rect x="-1500" y="-1500" width="${W + 3000}" height="${H + 3000}" fill="url(#au-vig)" opacity="${op(a)}"/>`;
export const pool = (x, y, rx, ry, a = 1) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#au-pool)" opacity="${op(a)}" ${SCR}/>`;
export const flakes = (t, o = {}) => YO.snow(t, { cnt: 80, speed: 110, wind: -30, r: 4.2, a: 0.85, ...o });
export function sky(y1 = 900, o = {}) {
  const id = uid("ask");
  return `<defs>${lg(id, 0, 0, 0, y1, [[0, o.c0 ?? A.sky0], [0.6, o.c1 ?? A.sky1], [1, o.c2 ?? A.sky2]])}</defs>${rect(-300, 0, W + 600, y1 + 4, `url(#${id})`)}` +
    [0, 1, 2].map((i) => `<ellipse cx="${f(200 + i * 340 + jit(i, 60))}" cy="${f(y1 * (0.25 + i * 0.18))}" rx="${260 + i * 40}" ry="60" fill="#8fa6e0" opacity="0.12" filter="url(#au-blur12)"/>`).join("");
}
// a tapered ribbon along a smooth centre line (trunks, branches, roots)
function ribbon(pts, w0, w1) {
  const S = [], N = Math.max(8, pts.length * 6);
  for (let i = 0; i <= N; i++) { const u = i / N * (pts.length - 1), i0 = Math.min(pts.length - 2, Math.floor(u)), v = u - i0, p0 = pts[Math.max(0, i0 - 1)], p1 = pts[i0], p2 = pts[i0 + 1], p3 = pts[Math.min(pts.length - 1, i0 + 2)];
    const cr = (a, b, c, d) => 0.5 * ((2 * b) + (-a + c) * v + (2 * a - 5 * b + 4 * c - d) * v * v + (-a + 3 * b - 3 * c + d) * v * v * v); S.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])]); }
  const L = [], R = [];
  S.forEach((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / (S.length - 1)) / 2; L.push([p[0] - dy / d * w, p[1] + dx / d * w]); R.unshift([p[0] + dy / d * w, p[1] - dx / d * w]); });
  return { d: `M${pp(L[0])}${crv(L)} L${pp(R[0])}${crv(R)} Z`, S, L, R };
}
// a beech: smooth grey bark, a lit edge, the dark "eyes" beech bark has, thin branches, snow along the top
export function forkTree(x, y, w, h, g, seed, o = {}) {
  const col = o.col ?? "#3a4274", hi = o.hi ?? "#56609a", iw = Math.max(1.4, w * 0.03);
  let s = "", snow = "";
  const limb = (p0, ang, len, w0, w1, depth, sd) => {
    const a = ang + jit(sd, 0.12), mid = [p0[0] + Math.sin(a) * len * 0.5 + jit(sd + 1, len * 0.06), p0[1] - Math.cos(a) * len * 0.5], end = [p0[0] + Math.sin(a + jit(sd + 2, 0.1)) * len, p0[1] - Math.cos(a) * len];
    const r = ribbon([p0, mid, end], w0, w1); s += `<path d="${r.d}" fill="${col}" ${sk(iw)}/>` + strokeP(smooth((g > 0 ? r.R : r.L).filter((_, i) => i % 2 === 0)), Math.max(1.5, w0 * 0.12), hi, `opacity="0.5"`);
    if (depth > 0 && Math.abs(Math.sin(a)) > 0.25) { const top = (Math.sin(a) > 0 ? r.L : r.R); snow += strokeP(smooth(top.slice(2)), Math.max(2.5, w1 * 0.7 + 2), "#e6eefc", `opacity="0.92"`); }
    if (depth < 2) { [-1, 1].forEach((k2) => limb(end, a + k2 * (0.38 + 0.15 * hash(sd + k2)) , len * (0.62 + 0.1 * hash(sd * 3 + k2)), w1, w1 * 0.55, depth + 1, sd * 7 + k2 * 3)); }
    else for (let i = 0; i < 4; i++) { const u = 0.3 + i * 0.2, q = [lerp(p0[0], end[0], u), lerp(p0[1], end[1], u)], b2 = a + (i % 2 ? 0.7 : -0.7); s += strokeP(`M${pp(q)} l${f(Math.sin(b2) * len * 0.35)},${f(-Math.cos(b2) * len * 0.35)}`, Math.max(1.4, w1 * 0.5), col); }
  };
  limb([x, y], g * -0.08, h * 0.5, w, w * 0.5, 0, seed);
  // the root flare where it stands on the rim, snow banked against its foot
  s += `<path d="M${f(x - w * 0.9)},${f(y + 6)} Q${f(x - w * 0.45)},${f(y - w * 0.2)} ${f(x - w * 0.4)},${f(y - w * 0.6)} L${f(x + w * 0.4)},${f(y - w * 0.6)} Q${f(x + w * 0.45)},${f(y - w * 0.2)} ${f(x + w * 0.9)},${f(y + 6)} Z" fill="${col}" ${sk(iw)}/>`;
  s += `<ellipse cx="${f(x)}" cy="${f(y + 4)}" rx="${f(w * 1.1)}" ry="${f(w * 0.22)}" fill="#dfe8fb"/>`;
  return s + snow;
}
export function beech(pts, w0, w1, o = {}) {
  const r = ribbon(pts, w0, w1), lit = o.lit ?? 1, col = o.col ?? "#565c88", seed = o.seed ?? 1;
  let s = `<path d="${r.d}" fill="${col}" ${sk(o.iw ?? 2.4)}/>`;
  s += strokeP(smooth((lit > 0 ? r.L : r.R.slice().reverse()).filter((_, i) => i % 2 === 0)), Math.max(2, w0 * 0.1), o.hi ?? "#9aa2c8", `opacity="0.55"`);
  s += strokeP(smooth((lit > 0 ? r.R.slice().reverse() : r.L).filter((_, i) => i % 2 === 0)), Math.max(2, w0 * 0.22), o.lo ?? "#4a5078", `opacity="0.55"`);
  for (let i = 0; i < (o.eyes ?? 3); i++) { const q = r.S[Math.floor(r.S.length * (0.2 + 0.55 * hash(seed + i * 3)))], w = lerp(w0, w1, 0.4) * 0.3; s += `<path d="M${f(q[0] - w)},${f(q[1])} Q${f(q[0])},${f(q[1] - w * 0.5)} ${f(q[0] + w)},${f(q[1])} Q${f(q[0])},${f(q[1] + w * 0.4)} ${f(q[0] - w)},${f(q[1])} Z" fill="#3a3f66" opacity="0.7"/>`; }
  (o.branches ?? []).forEach((b, i) => { const rb = ribbon(b, o.bw ?? w1 * 0.7, 3); s += `<path d="${rb.d}" fill="${col}" ${sk(1.6)}/>` + strokeP(smooth(rb.S), 3, "#eef3ff", `opacity="0.75" transform="translate(0,-${f((o.bw ?? w1 * 0.7) * 0.35)})"`); });
  if (o.snow !== 0) s += strokeP(smooth(r.L.filter((_, i) => i % 3 === 0)), Math.max(3, w0 * 0.1), "#eef3ff", `opacity="0.6"`);
  return s;
}
// the cast-iron street lamp: plinth, fluted shaft, collar, ladder bar, a six-sided lantern with a snow cap; h = plinth to lantern foot
export function lamp(x, y, h, o = {}) {
  const on = o.on ?? 1, t = o.t ?? 0, w = h * 0.032, iron = o.iron ?? "#2f3354", ironL = "#6a75a8", ly = y - h, lw = h * 0.11, lh = h * 0.2, fl = 1 + 0.04 * Math.sin(t * 7.3) * on;
  let s = "";
  s += `<path d="M${f(x - w * 2.4)},${f(y)} L${f(x - w * 2.0)},${f(y - h * 0.1)} Q${f(x - w * 1.2)},${f(y - h * 0.16)} ${f(x - w)},${f(y - h * 0.2)} L${f(x - w * 0.7)},${f(ly)} L${f(x + w * 0.7)},${f(ly)} L${f(x + w)},${f(y - h * 0.2)} Q${f(x + w * 1.2)},${f(y - h * 0.16)} ${f(x + w * 2)},${f(y - h * 0.1)} L${f(x + w * 2.4)},${f(y)} Z" fill="${iron}" ${sk(Math.max(1.4, h * 0.004))}/>`;
  s += strokeP(`M${f(x - w * 0.3)},${f(y - h * 0.2)} L${f(x - w * 0.2)},${f(ly)}`, Math.max(1.5, w * 0.3), ironL, `opacity="0.7"`);
  s += rect(x - w * 1.5, y - h * 0.58, w * 3, h * 0.025, iron, sk(1.2)) + rect(x - w * 1.3, ly - h * 0.01, w * 2.6, h * 0.03, iron, sk(1.2));
  s += strokeP(`M${f(x - w * 4.5)},${f(ly + h * 0.06)} L${f(x + w * 4.5)},${f(ly + h * 0.06)}`, Math.max(2, w * 0.45), iron) + [-1, 1].map((g) => `<circle cx="${f(x + g * w * 4.5)}" cy="${f(ly + h * 0.06)}" r="${f(w * 0.5)}" fill="${iron}"/>`).join("");
  s += strokeP(`M${f(x - w * 4.5)},${f(ly + h * 0.06 - w * 0.4)} L${f(x + w * 4.5)},${f(ly + h * 0.06 - w * 0.4)}`, Math.max(1.5, w * 0.2), "#eef3ff", `opacity="0.8"`);
  // lantern
  const g0 = ly - h * 0.02, g1 = g0 - lh, bw = lw * 0.55, tw = lw;
  s += poly([[x - bw, g0], [x + bw, g0], [x + tw, g1], [x - tw, g1]], on ? "#ffe9b0" : "#4a5280", sk(Math.max(1.4, h * 0.004)));
  if (on) s += poly([[x - bw * 0.6, g0 - 2], [x + bw * 0.6, g0 - 2], [x + tw * 0.6, g1 + 4], [x - tw * 0.6, g1 + 4]], "#fff8e0", `opacity="${op(0.8 * fl)}"`) + `<ellipse cx="${f(x)}" cy="${f((g0 + g1) / 2 + lh * 0.1)}" rx="${f(lw * 0.2)}" ry="${f(lh * 0.22)}" fill="#fffef4"/>`;
  s += strokeP(`M${f(x - bw * 0.33)},${f(g0)} L${f(x - tw * 0.33)},${f(g1)} M${f(x + bw * 0.33)},${f(g0)} L${f(x + tw * 0.33)},${f(g1)}`, Math.max(1.5, w * 0.28), iron);
  s += poly([[x - tw * 1.2, g1], [x + tw * 1.2, g1], [x + tw * 0.2, g1 - lh * 0.45], [x - tw * 0.2, g1 - lh * 0.45]], iron, sk(Math.max(1.4, h * 0.004)));
  s += `<circle cx="${f(x)}" cy="${f(g1 - lh * 0.52)}" r="${f(w * 0.7)}" fill="${iron}"/>`;
  s += `<path d="M${f(x - tw * 1.25)},${f(g1 + 2)} Q${f(x - tw * 0.6)},${f(g1 - lh * 0.5)} ${f(x)},${f(g1 - lh * 0.5)} Q${f(x + tw * 0.7)},${f(g1 - lh * 0.45)} ${f(x + tw * 1.25)},${f(g1 + 2)} Q${f(x)},${f(g1 - lh * 0.12)} ${f(x - tw * 1.25)},${f(g1 + 2)} Z" fill="#eef3ff" ${sk(1.2)}/>`;
  s += `<path d="M${f(x - w * 2.4)},${f(y)} Q${f(x)},${f(y - h * 0.05)} ${f(x + w * 2.4)},${f(y)} Z" fill="#eef3ff"/>`;
  const head = { x, y: (g0 + g1) / 2 };
  const halo = on ? glow(head.x, head.y, h * 0.55, "warm", 0.55 * fl) + glow(head.x, head.y, h * 0.16, "hot", 0.9) : "";
  return { svg: s, head, halo };
}
// a snowy floor in perspective or flat: base colour, wind ripples, sparkle
export function snowFloor(pts, o = {}) {
  const id = uid("asf"), y0 = Math.min(...pts.map((p) => p[1])), y1 = Math.max(...pts.map((p) => p[1]));
  let s = `<defs>${lg(id, 0, y0, 0, y1, [[0, o.far ?? "#8c9ed2"], [1, o.near ?? "#c6d3f2"]])}</defs>` + poly(pts, `url(#${id})`);
  const xs = pts.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
  const sc = o.scroll ?? 0, wrapX = (x) => (sc ? ((((x - sc) - (x0 - 300)) % (x1 - x0 + 600)) + (x1 - x0 + 600)) % (x1 - x0 + 600) + (x0 - 300) : x);   // o.scroll: px the ground has slid left (wraps outside the frame)
  for (let i = 0; i < (o.ripples ?? 14); i++) { const y = lerp(y0, y1, (i + 0.5) / (o.ripples ?? 14)) + jit(i * 3.7, 10), x = wrapX(lerp(x0, x1, hash(i * 5.1))), w = 60 + (y - y0) * 0.4; s += strokeP(`M${f(x - w)},${f(y)} q${f(w * 0.5)},-6 ${f(w)},0 t${f(w)},0`, 2.4, "#7f92c6", `opacity="0.5"`); }
  for (let i = 0; i < (o.sparks ?? 30); i++) { const x = wrapX(lerp(x0, x1, hash(i * 7.3 + 1))), y = lerp(y0, y1, hash(i * 2.9 + 2) ** 0.8); s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.2 + 1.6 * hash(i))}" fill="#ffffff" opacity="0.75"/>`; }
  return s;
}
// boot prints in snow: an oval hollow, a shadowed back wall, a lit front lip, crumbs; depth 0..1 (the counter: deeper each step)
export function bootPrint(x, y, w, depth, rot = 0, o = {}) {
  // a boot-shaped HOLLOW (2.4:1 in plan, squashed by the view): sole + heel block, the wall nearest the lamp in shadow,
  // a pale pushed-up rim on the far side, the floor #6f80bb with 3 tread bars, crumbs beside the deep ones.
  // w = print width on screen, depth 0..1 -> wall 10..40 px (o.wall overrides), o.sq = view squash, o.side 1|-1 = right|left boot
  const d = clamp(depth), sq = o.sq ?? 0.5, Lp = 2.4 * w * sq, g = o.side ?? 1, wall = o.wall ?? lerp(10, 40, d) * Math.min(1.4, w / 90), id = uid("bp");
  const sole = [[0, -0.5], [0.34, -0.47], [0.5, -0.36], [0.48, -0.12], [0.38, 0.06], [0.32, 0.14], [-0.3, 0.14], [-0.38, 0.04], [-0.46, -0.16], [-0.44, -0.38], [-0.3, -0.48]].map(([u, v]) => [u * w * (1 + 0.06 * g * v), v * Lp]);
  const heel = [[-0.36, 0.2], [0.36, 0.2], [0.4, 0.36], [0.3, 0.5], [-0.3, 0.5], [-0.4, 0.36]].map(([u, v]) => [u * w, v * Lp]);
  const shp = `<path d="${loop(sole)}"/><path d="${loop(heel)}"/>`;
  let s = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})">`;
  // the rim: snow pushed up and lit on the far side (down-right, away from the lamp)
  s += `<g fill="#eef3ff" opacity="0.95" transform="translate(${f(wall * 0.12)},${f(wall * 0.22)}) scale(1.08)">${shp}</g>`;
  // o.recess 0..1 (deep prints): a raised pale rim all round the hollow, and a darker heel recess in the floor
  const rc = clamp(o.recess ?? 0);
  if (rc > 0.02) s += `<g fill="none" stroke="#f8fbff" stroke-width="${f(Math.max(2.5, wall * 0.5 * rc))}" stroke-linejoin="round" opacity="${f(0.9 * rc)}" transform="translate(${f(wall * 0.06)},${f(wall * 0.12)}) scale(1.05)">${shp}</g>`;
  s += `<clipPath id="${id}">${shp}</clipPath><g fill="#3a4682">${shp}</g>`;
  s += `<g clip-path="url(#${id})"><g fill="${o.floor ?? "#6f80bb"}" transform="translate(${f(wall * 0.35)},${f(wall)})">${shp}</g>`;
  if (rc > 0.02) s += `<path d="${loop(heel)}" fill="#1c2766" opacity="${f(0.72 * rc)}" transform="translate(${f(wall * 0.35)},${f(wall * 1.05)})"/>`;
  s += [-0.36, -0.22, -0.08].map((v) => `<path d="M${f(-w * 0.34 + wall * 0.35)},${f(v * Lp + wall)} L${f(w * 0.36 + wall * 0.35)},${f(v * Lp + wall)}" stroke="#56659e" stroke-width="${f(Math.max(2, Lp * 0.04))}" stroke-linecap="round"/>`).join("") + `</g>`;
  if (d > 0.35) s += [0, 1, 2, 3].map((i) => `<ellipse cx="${f((i % 2 ? 1 : -1) * w * (0.6 + 0.2 * hash(i + x)))}" cy="${f((hash(i * 3 + y) - 0.3) * Lp)}" rx="${f(2 + w * 0.05)}" ry="${f(1.5 + w * 0.035)}" fill="#f4f8ff"/>`).join("");
  return s + `</g>`;
}
// the sunken lane's bank seen face-on (side shots): earth wall with strata, hanging roots, stones, a snow cap, beeches on the rim
export function laneSide(t, o = {}) {
  const rim = o.rim ?? 760, floor = o.floor ?? 1500, x0 = o.x0 ?? 0, lampX = o.lampX, lampH = o.lampH ?? 900, seed = o.seed ?? 3, dk = o.dark ?? 0;
  // o.scroll: px the earth wall has slid left (the lane goes by, steady); o.floorScroll: the snow underfoot (default = scroll);
  // o.lamps2: x of further lamps (each with its own pool)
  const sc = o.scroll ?? 0, fsc = o.floorScroll ?? sc, wrapB = (x) => (sc ? ((((x - sc * 0.5 + 250) % 1500) + 1500) % 1500) - 250 : x);
  // o.ext: px the whole lane is drawn further to the LEFT of x 0 as ONE drawing (a tight crop never runs out of background; no mirrored copy, no seam)
  const ex = sc ? 0 : (o.ext ?? 0), nb = Math.ceil(ex / 200), ne = Math.ceil(ex / 100), ne2 = Math.ceil(ex / 170);
  let back = sky(rim, {}) ;
  // far beeches behind the rim (cool, faint), then the near ones rooted on the rim, arching over
  for (let i = -nb; i < 6; i++) { const x = wrapB(x0 + 60 + i * 200 + jit(seed + i, 40)); back += beech([[x, rim + 10], [x + jit(i * 7 + seed, 30), rim - 300], [x + jit(i * 5 + seed, 80), rim - 700], [x + 120 * (i % 2 ? 1 : -1), -50]], 26, 10, { col: "#3a4478", hi: "#58649a", lo: "#2c3462", iw: 1.4, eyes: 1, seed: seed + i, snow: 0 }); }
  const trunks = o.trunks ?? [[160, 1], [880, -1]];
  trunks.forEach(([x, dir], i) => { back += beech([[x, rim + 30], [x + dir * 20, rim - 260], [x + dir * 110, rim - 620], [x + dir * 330, -80]], 92, 34, { seed: seed + 11 + i, eyes: 4, branches: [[[x + dir * 60, rim - 420], [x + dir * 240, rim - 540], [x + dir * 420, rim - 520]], [[x + dir * 110, rim - 600], [x - dir * 90, rim - 760], [x - dir * 220, rim - 900]]] }); });
  // the earth wall
  const id = uid("ae");
  back += `<defs>${lg(id, 0, rim, 0, floor, [[0, mix("#6a5878", "#3a3054", dk)], [0.6, mix("#544468", "#2e2848", dk)], [1, mix("#3e3456", "#241f3c", dk)]])}</defs>`;
  const sh = Math.floor(sc / 100), sf = sc - sh * 100;
  const top = Array.from({ length: (sc ? 18 : 13) + ne }, (_, q) => { const i = q - ne; return [x0 - 40 + i * 100 - sf, rim + jit(seed + (i + sh) * 2.1, 14)]; });
  back += `<path d="M${pp(top[0])}${crv(top)} L${sc ? W + 600 : W + 60},${floor} L${sc ? -400 : -60 - ex},${floor} Z" fill="url(#${id})"/>`;
  const sh2 = Math.floor(sc / 170), sf2 = sc - sh2 * 170;
  for (let i = 0; i < 7; i++) { const y = lerp(rim + 60, floor - 40, i / 6), pts = Array.from({ length: (sc ? 11 : 8) + ne2 }, (_, q) => { const j = q - ne2; return [x0 - 40 + j * 170 - sf2, y + jit(seed + i * 9 + j + sh2, 12)]; }); back += strokeP(smooth(pts), 3 + (i % 2) * 2, i % 2 ? "#2c2546" : "#7a6680", `opacity="${i % 2 ? 0.5 : 0.35}"`); }
  const stoneCells = sc ? Array.from({ length: 22 }, (_, k) => { const m = Math.floor(sc / 70) - 1 + k; return [m + 40, m * 70 + hash(seed + m * 4.3) * 70 - sc]; }) : [...Array.from({ length: 16 }, (_, i) => [i, x0 + hash(seed + i * 4.3) * W]), ...Array.from({ length: ex ? Math.ceil(ex / 70) : 0 }, (_, i) => [100 + i, -ex + hash(seed + (100 + i) * 4.3) * ex])];
  for (const [i, x] of stoneCells) { const y = lerp(rim + 80, floor - 60, hash(seed + i * 2.7)), r = 8 + 14 * hash(i * 3.1 + seed); back += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r * 1.3)}" ry="${f(r)}" fill="#6c6a88" ${sk(1.4)}/><path d="M${f(x - r)},${f(y - r * 0.3)} q${f(r)},${f(-r * 0.6)} ${f(r * 2)},0" stroke="#eef3ff" stroke-width="3" fill="none" opacity="0.7"/>`; }
  // roots: thick ones out of the rim, thin hairs, a frosting on top
  const rootCells = sc ? Array.from({ length: 14 }, (_, k) => { const m = Math.floor(sc / 120) - 1 + k; return [m + 20, x0 + 40 + m * 120 + jit(seed + (m + 20) * 6.1, 40) - sc]; }) : [...Array.from({ length: 9 }, (_, i) => [i, x0 + 40 + i * 120 + jit(seed + i * 6.1, 40)]), ...Array.from({ length: ex ? Math.ceil(ex / 120) : 0 }, (_, i) => [-1 - i, x0 + 40 - (1 + i) * 120 + jit(seed + (-1 - i) * 6.1, 40)])];
  for (const [i, x] of rootCells) { const L = 160 + 260 * hash(seed + i * 1.9), sw = Math.sin(t * 0.8 + i) * 3, pts = [[x, rim + 20], [x + jit(i, 40), rim + L * 0.4], [x + jit(i + 9, 70) + sw, rim + L * 0.75], [x + jit(i + 4, 60) + sw * 2, rim + L]], rb = ribbon(pts, 24 - (i % 3) * 5, 4);
    back += `<path d="${rb.d}" fill="#4a3a52" ${sk(1.6)}/>` + strokeP(smooth(rb.L.filter((_, j) => j % 2 === 0)), 3, "#9a7e88", `opacity="0.7"`) + strokeP(smooth(rb.S.slice(0, 12)), 3, "#e4ecfb", `opacity="0.6" transform="translate(-3,-6)"`);
    for (let j = 0; j < 3; j++) { const q = rb.S[Math.floor(rb.S.length * (0.4 + j * 0.18))]; back += strokeP(`M${pp(q)} q${f(jit(i * 3 + j, 20))},20 ${f(jit(i * 5 + j, 30))},${f(40 + 20 * hash(i + j))}`, 2, "#5a4a60"); } }
  // the snow cap: a soft overhang with a blue shadow under its lip, dead grass tufts poking through
  const cap = top.map(([x, y], i) => [x, y - 26 - 8 * hash(seed + (i + sh) * 5.3)]), lip = top.map(([x, y], i) => [x, y + 18 + 10 * hash(seed + (i + sh) * 3.7)]);
  back += `<path d="M${pp(lip[0])}${crv(lip)} L${pp(cap[cap.length - 1])}${crv(cap.slice().reverse())} Z" fill="#dfe8fb" ${sk(2)}/>` + strokeP(smooth(lip.map(([x, y]) => [x, y + 12])), 16, "#3a3a6a", `opacity="0.35"`) + strokeP(smooth(cap.map(([x, y]) => [x, y + 6])), 6, "#ffffff", `opacity="0.8"`);
  const tuftCells = sc ? Array.from({ length: 18 }, (_, k) => { const m = Math.floor(sc / 90) - 1 + k; return [m + 30, m * 90 + hash(seed + (m + 30) * 8.3) * 90 - sc]; }) : [...Array.from({ length: 12 }, (_, i) => [i, x0 + hash(seed + i * 8.3) * W]), ...Array.from({ length: ex ? Math.ceil(ex / 90) : 0 }, (_, i) => [100 + i, -ex + hash(seed + (100 + i) * 8.3) * ex])];
  for (const [i, x] of tuftCells) { const y = rim - 24; back += [0, 1, 2].map((j) => strokeP(`M${f(x + j * 6)},${f(y)} q${f(-4 + j * 4)},-20 ${f(-8 + j * 8)},-34`, 2.4, "#8a7a64")).join(""); }
  // the lane floor
  back += snowFloor(sc ? [[-400, floor - 10], [W + 400, floor - 10], [W + 400, H + 20], [-400, H + 20]] : [[-20 - ex, floor - 10], [W + 20, floor - 10], [W + 20, H + 20], [-20 - ex, H + 20]], { far: "#a8b8e4", near: "#c8d4f2", ripples: 8, sparks: 30, scroll: fsc });
  back += strokeP(`M${sc ? -400 : -20 - ex},${floor - 6} ${Array.from({ length: (sc ? 17 : 12) + ne }, (_, q) => { const i = sc ? q : q - ne; return `L${f(i * 100)},${f(floor - 12 + jit(seed + i, 8))}`; }).join(" ")}`, 18, "#4a4270", `opacity="0.35"`);
  back += [0.35, 0.62].map((u, i) => strokeP(`M${sc ? -400 : -20 - ex},${f(lerp(floor, H, u))} Q540,${f(lerp(floor, H, u) - 16)} ${sc ? W + 400 : W + 20},${f(lerp(floor, H, u) + 8)}`, 30 + i * 16, "#8a9cd0", `opacity="0.55"`)).join("");    // two old cart ruts
  let light = "", lampSvg = null;
  if (lampX != null) { lampSvg = lamp(lampX, o.lampY ?? floor + 60, lampH, { t }); back += pool(lampX, floor + 140, 640, 230, 0.9) + pool(lampX, floor - 300, 560, 520, 0.5); }
  let frontX = lampSvg ? lampSvg.svg : "";
  (o.lamps2 ?? []).forEach((lx) => { const l2 = lamp(lx, o.lampY ?? floor + 60, lampH, { t }); back += pool(lx, floor + 140, 640, 230, 0.9) + pool(lx, floor - 300, 560, 520, 0.5); frontX += l2.svg; light += l2.halo; });
  back += gradeRect();
  return { back, front: frontX, light: (lampSvg ? lampSvg.halo : "") + light, rim, floor, lamp: lampSvg };
}
// the sunken lane in perspective (frame 0, the five lamps): banks converge on vp, beeches arch over, lamps along the left foot
export function lanePersp(t, o = {}) {
  const vp = o.vp ?? [540, 820], seed = o.seed ?? 5, yb = o.floorNear ?? H + 40;
  const L0 = o.l0 ?? [[-40, 480], [-40, yb]], R0 = o.r0 ?? [[W + 40, 440], [W + 40, yb]];
  const floorL = (u) => [lerp(o.flx ?? 160, vp[0] - 26, u), lerp(yb, vp[1] + 18, u)], floorR = (u) => [lerp(o.frx ?? 940, vp[0] + 26, u), lerp(yb, vp[1] + 18, u)];
  const wob = (u, sd) => (1 - u) * (24 * Math.sin(u * 11 + sd) + 14 * Math.sin(u * 23 + sd * 2.1));
  const rimL = (u) => [lerp(-40, vp[0] - 60, u), lerp(o.rimLy ?? 560, vp[1] - 70, u) + wob(u, 1)], rimR = (u) => [lerp(W + 40, vp[0] + 60, u), lerp(o.rimRy ?? 520, vp[1] - 70, u) + wob(u, 4)];
  let back = sky(vp[1] + 40, { c0: "#16224f", c1: "#26397a", c2: "#4c66ad" });
  // far end: the next lamps, and Oma's house with its warm window
  if (o.house) { const hx = vp[0] + 10 + (o.houseDx ?? 0), hy = vp[1] + 4, s = o.houseS ?? 1;
    back += poly([[hx - 70 * s, hy], [hx - 70 * s, hy - 70 * s], [hx, hy - 120 * s], [hx + 70 * s, hy - 70 * s], [hx + 70 * s, hy]], "#3a3a64", sk(1.4)) + poly([[hx - 80 * s, hy - 66 * s], [hx, hy - 128 * s], [hx + 80 * s, hy - 66 * s], [hx + 66 * s, hy - 60 * s], [hx, hy - 112 * s], [hx - 66 * s, hy - 60 * s]], "#e8eefc") + rect(hx - 30 * s, hy - 56 * s, 26 * s, 24 * s, "#ffcf78", sk(1.2)) + rect(hx + 10 * s, hy - 40 * s, 18 * s, 40 * s, "#3f7466", sk(1.2)) + glow(hx - 17 * s, hy - 44 * s, 90 * s, "warm", 0.9) + rect(hx + 30 * s, hy - 118 * s, 12 * s, 30 * s, "#3a3a64"); }
  back += `<ellipse cx="${vp[0]}" cy="${vp[1]}" rx="220" ry="90" fill="#8fa6e0" opacity="0.35" filter="url(#au-blur12)"/>`;
  // the floor
  back += snowFloor([floorL(0), floorR(0), floorR(1), floorL(1)], { far: "#8a9dd3", near: "#c9d6f4", ripples: 0, sparks: 50 });
  for (let i = 0; i < 2; i++) { const pts = Array.from({ length: 9 }, (_, j) => { const u = j / 8, a = floorL(u), b = floorR(u); return [lerp(a[0], b[0], i ? 0.7 : 0.3), a[1]]; }); back += strokeP(smooth(pts), 3, "#8193c8", `opacity="0.0"`) + `<path d="M${pp(pts[0])}${crv(pts)}" stroke="#8a9cd0" stroke-width="44" fill="none" opacity="0.4" stroke-linecap="round"/>`; }
  // banks: earth faces between rim and floor edge, strata converging, roots, snow rims
  const bank = (rim, fl, g) => {
    const id = uid("ab"); let s = `<defs>${lg(id, g < 0 ? 0 : W, 0, vp[0], 0, [[0, "#5a4a6c"], [1, "#2c2648"]])}</defs>`;
    const pts = [...Array.from({ length: 9 }, (_, i) => rim(i / 8)), ...Array.from({ length: 9 }, (_, i) => fl(1 - i / 8))];
    s += `<path d="M${pts.map(pp).join(" L")} Z" fill="url(#${id})"/>`;
    for (let j = 1; j < 6; j++) { const pts2 = Array.from({ length: 9 }, (_, i) => { const a = rim(i / 8), b = fl(i / 8); return [lerp(a[0], b[0], j / 6) + jit(seed + i + j * 9, 6), lerp(a[1], b[1], j / 6) + jit(seed + i * 3 + j, 6)]; }); s += strokeP(smooth(pts2), 2 + (j % 2) * 2, j % 2 ? "#251f3e" : "#7a6680", `opacity="0.4"`); }
    for (let i = 0; i < 4; i++) { const u = (i + 0.3) / 4 * 0.7, a = rim(u), b = fl(u), L = (b[1] - a[1]) * (0.45 + 0.3 * hash(seed + i * 3.3)), sc = 1 - u * 0.9, x = a[0] + jit(seed + i, 10), sw = Math.sin(t * 0.8 + i) * 2;
      const rb = ribbon([[x, a[1] + 4], [x + g * 30 * sc + jit(i * 7, 20 * sc), a[1] + L * 0.4], [x + g * -20 * sc + jit(i * 3, 30 * sc) + sw, a[1] + L]], 46 * sc + 4, 3); s += `<path d="${rb.d}" fill="#3e3048" ${sk(1.4)}/>` + strokeP(smooth(rb.L.filter((_, j) => j % 2 === 0)), 3, "#9a7e88", `opacity="0.7"`);
      const q = [lerp(a[0], b[0], 0.6), lerp(a[1], b[1], 0.6)]; s += `<ellipse cx="${f(q[0] + g * 30 * sc)}" cy="${f(q[1])}" rx="${f(26 * sc + 4)}" ry="${f(16 * sc + 3)}" fill="#6a6280" ${sk(1.2)}/><path d="M${f(q[0] + g * 30 * sc - 20 * sc)},${f(q[1] - 10 * sc)} q${f(14 * sc)},${f(-8 * sc)} ${f(30 * sc)},0" stroke="#e6eefc" stroke-width="${f(4 * sc + 1)}" fill="none"/>`; }
    for (let i = 0; i < 6; i++) { const u = 0.05 + i * 0.13, a = rim(u), sc = 1 - u * 0.9; s += strokeP(`M${f(a[0] - 6 * sc)},${f(a[1] + 14 * sc)} l${f(-8 * sc)},${f(-24 * sc)} M${f(a[0])},${f(a[1] + 14 * sc)} l${f(2 * sc)},${f(-30 * sc)} M${f(a[0] + 6 * sc)},${f(a[1] + 14 * sc)} l${f(10 * sc)},${f(-22 * sc)}`, 2.5 * sc + 1, "#8a8a6a"); }
    const cap = Array.from({ length: 9 }, (_, i) => rim(i / 8)), cw = (i) => 40 * (1 - i / 8) + 8;
    s += `<path d="M${cap.map(([x, y], i) => pp([x, y + cw(i) * 0.5])).join(" L")} L${cap.slice().reverse().map(([x, y], i) => pp([x, y - cw(8 - i) * 0.8])).join(" L")} Z" fill="#dfe8fb" ${sk(1.6)}/>` + strokeP(`M${cap.map(([x, y], i) => pp([x, y + cw(i) * 0.6])).join(" L")}`, 10, "#3a3a6a", `opacity="0.3"`);
    [0.12, 0.38, 0.62].forEach((u, i) => { const a = rim(u), sc = 1 - u * 0.9, dx = g * -24 * sc; s += `<path d="M${f(a[0] - 60 * sc)},${f(a[1] - 6)} Q${f(a[0] + dx)},${f(a[1] - 30 * sc)} ${f(a[0] + 60 * sc)},${f(a[1] - 4)} Q${f(a[0] + 50 * sc + dx)},${f(a[1] + 34 * sc)} ${f(a[0] + dx)},${f(a[1] + 30 * sc)} Q${f(a[0] - 40 * sc + dx)},${f(a[1] + 36 * sc)} ${f(a[0] - 60 * sc)},${f(a[1] - 6)} Z" fill="#e4ecfb" ${sk(1.4)}/>` + strokeP(`M${f(a[0] - 40 * sc + dx)},${f(a[1] + 28 * sc)} Q${f(a[0] + dx)},${f(a[1] + 36 * sc)} ${f(a[0] + 40 * sc + dx)},${f(a[1] + 26 * sc)}`, 5 * sc + 1, "#9aaad8", `opacity="0.8"`); });
    return s;
  };
  back += bank(rimL, floorL, -1) + bank(rimR, floorR, 1);
  // beeches on both rims, arching inward over the lane: the tunnel
  let arch = "";
  if (o.trees !== 0) [-1, 1].forEach((g) => [0.02, 0.24, 0.46].forEach((u, i) => { const p = g < 0 ? rimL(u) : rimR(u), sc = 1 - u * 1.4, w = (o.treeW ?? 84) * sc + 8; arch += forkTree(p[0] + g * -30 * sc, p[1] + 8, w, (p[1] + 120) * 1.3, g, 5 + i * 11 + (g > 0 ? 50 : 0)); }));
  back += arch;
  // lamps along the left foot of the lane
  let front = "", halos = "", heads = [];
  (o.lamps ?? []).forEach((L) => { const l = lamp(L.x, L.y, L.h, { t, on: L.on ?? 1 }); back += pool(L.x + L.h * 0.15, L.y + L.h * 0.08, L.h * 0.9 * (L.pr ?? 1), L.h * 0.26 * (L.pr ?? 1), L.a ?? 1); front += l.svg; halos += l.halo; heads.push(l.head); });
  back += gradeRect();
  return { back, front, light: halos, floorL, floorR, rimL, rimR, heads };
}
// the church clock: a whole face, 12 ticks (no numerals), black hands 9 and 6 px wide (A1/A2)
export function clockFace(x, y, r, hh, mm, o = {}) {
  let s = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 1.12)}" fill="${o.ring ?? "#3a3048"}" ${sk(2)}/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${o.face ?? "#fbe6b8"}" ${sk(2)}/>`;
  s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.92)}" fill="none" stroke="#b08850" stroke-width="${f(Math.max(1.5, r * 0.02))}"/>`;
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, L = i % 3 ? 0.12 : 0.2, w = i % 3 ? Math.max(3, r * 0.035) : Math.max(5, r * 0.06); s += strokeP(`M${f(x + Math.sin(a) * r * 0.86)},${f(y - Math.cos(a) * r * 0.86)} L${f(x + Math.sin(a) * r * (0.86 - L))},${f(y - Math.cos(a) * r * (0.86 - L))}`, w, "#2a2030"); }
  const ha = ((hh % 12) + mm / 60) / 12 * TAU, ma = mm / 60 * TAU, hw = o.hw ?? Math.max(4, r * 0.075), mw = o.mw ?? Math.max(3, r * 0.05);
  s += `<path d="M${f(x)},${f(y)} L${f(x + Math.sin(ha) * r * 0.52)},${f(y - Math.cos(ha) * r * 0.52)}" stroke="#1e1624" stroke-width="${f(hw)}" stroke-linecap="round"/>`;
  s += `<path d="M${f(x)},${f(y)} L${f(x + Math.sin(ma) * r * 0.8)},${f(y - Math.cos(ma) * r * 0.8)}" stroke="#1e1624" stroke-width="${f(mw)}" stroke-linecap="round"/>`;
  s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(hw * 0.9)}" fill="#b08850" ${sk(1.4)}/>`;
  return s + glow(x, y, r * 1.6, "warm", 0.5);
}
// the churchyard: a stone wall with a snow cap, crosses behind it (iron, stone), the Romanesque tower with its lit clock
export function churchyard(t, o = {}) {
  const wallY = o.wallY ?? 1240, floor = o.floor ?? 1520, tx = o.tower?.x ?? 820, ts = o.tower?.s ?? 1, seed = 7, sc = o.scroll ?? 0;   // o.scroll: px the lane has slid by (wall stones, crosses 0.6x, snow)
  let back = sky(1300, {});
  // the tower: rough stone, a pyramid roof, paired arched louvres (the bell shows through), the clock
  const tw = 300 * ts, ttop = o.tower?.y ?? 260, ry = ttop + 80 * ts;
  back += `<g transform="translate(${f(tx)},0)"><rect x="${f(-tw / 2)}" y="${f(ry)}" width="${f(tw)}" height="${f(wallY - ry)}" fill="url(#au-stone)" ${sk(2)}/></g>` + `<rect x="${f(tx - tw / 2)}" y="${f(ry)}" width="${f(tw * 0.32)}" height="${f(wallY - ry)}" fill="#1c2350" opacity="0.35"/>`;
  back += poly([[tx - tw * 0.58, ry], [tx + tw * 0.58, ry], [tx, ry - 330 * ts]], "#3c3a62", sk(2)) + poly([[tx - tw * 0.58, ry], [tx - tw * 0.2, ry - 210 * ts], [tx, ry - 330 * ts], [tx - tw * 0.1, ry - 220 * ts], [tx - tw * 0.4, ry - 30 * ts]], "#e6eefc", `opacity="0.9"`);
  back += strokeP(`M${f(tx)},${f(ry - 330 * ts)} L${f(tx)},${f(ry - 400 * ts)} M${f(tx - 22 * ts)},${f(ry - 375 * ts)} L${f(tx + 22 * ts)},${f(ry - 375 * ts)}`, 6 * ts, "#2a2a48");
  [-1, 1].forEach((g) => { const ax = tx + g * tw * 0.2, ay = ry + 70 * ts; back += `<path d="M${f(ax - 32 * ts)},${f(ay + 110 * ts)} L${f(ax - 32 * ts)},${f(ay)} Q${f(ax)},${f(ay - 40 * ts)} ${f(ax + 32 * ts)},${f(ay)} L${f(ax + 32 * ts)},${f(ay + 110 * ts)} Z" fill="#1d2048" ${sk(2)}/>` + [0, 1, 2, 3].map((i) => strokeP(`M${f(ax - 28 * ts)},${f(ay + (20 + i * 24) * ts)} L${f(ax + 28 * ts)},${f(ay + (28 + i * 24) * ts)}`, 7 * ts, "#4a4a72")).join(""); });
  back += `<path d="M${f(tx - 30 * ts)},${f(ry + 170 * ts)} Q${f(tx)},${f(ry + 120 * ts)} ${f(tx + 30 * ts)},${f(ry + 170 * ts)} Z" fill="#b08850" opacity="0.8"/>`;
  const cy = ry + 290 * ts, cr = 92 * ts * (o.clockK ?? 1);
  back += clockFace(tx, cy, cr, ...(o.clock ?? [11, 56]));
  back += [0, 1].map((i) => strokeP(`M${f(tx - tw / 2)},${f(ry + (i ? 420 : 4) * ts)} L${f(tx + tw / 2)},${f(ry + (i ? 420 : 4) * ts)}`, 14 * ts, "#e6eefc", `opacity="0.85"`)).join("");
  // the nave behind (a dark roof with snow, a lit arched window)
  back += poly([[-40, wallY - 120], [tx - tw / 2, wallY - 120], [tx - tw / 2, 820], [140, 820]], "#433f6a", sk(2)) + poly([[140, 820], [tx - tw / 2, 820], [tx - tw / 2, 790], [160, 790]], "#e6eefc") + rect(-300, wallY - 120, tx - tw / 2 + 300, 200, "url(#au-stone)", sk(2));
  back += `<path d="M${f(tx - tw / 2 - 150)},${wallY - 10} L${f(tx - tw / 2 - 150)},${wallY - 100} Q${f(tx - tw / 2 - 120)},${wallY - 140} ${f(tx - tw / 2 - 90)},${wallY - 100} L${f(tx - tw / 2 - 90)},${wallY - 10} Z" fill="#8a8fa8" ${sk(2)}/>` + `<path d="M${f(tx - tw / 2 - 152)},${wallY - 96} Q${f(tx - tw / 2 - 120)},${wallY - 150} ${f(tx - tw / 2 - 88)},${wallY - 96} Q${f(tx - tw / 2 - 120)},${wallY - 112} ${f(tx - tw / 2 - 152)},${wallY - 96} Z" fill="#eef3ff" ${sk(1.4)}/>` + strokeP(`M${f(tx - tw / 2 - 136)},${wallY - 80} l0,60`, 4, "#6a6e88");
  // snowy graves and crosses behind the wall
  let crosses = "";
  (o.crosses ?? [[90, 1, "iron"], [260, 0.85, "stone"], [420, 1.05, "iron"], [560, 0.8, "stone"], [690, 0.95, "iron"], ...(sc ? [[860, 0.9, "stone"], [1010, 1.0, "iron"], [1150, 0.85, "stone"], [1290, 1.05, "iron"], [1420, 0.8, "stone"]] : [])]).forEach(([x0c, s, kind], i) => {
    const x = x0c - sc * 0.6;
    const y = wallY - 20 - 10 * hash(i), h = 190 * s, w = 110 * s, c = kind === "iron" ? "#2c2c4a" : "#8a88a6";
    if (kind === "iron") crosses += strokeP(`M${f(x)},${f(y)} L${f(x)},${f(y - h)} M${f(x - w / 2)},${f(y - h * 0.68)} L${f(x + w / 2)},${f(y - h * 0.68)}`, 12 * s, c) + `<circle cx="${f(x)}" cy="${f(y - h * 0.68)}" r="${f(24 * s)}" fill="none" stroke="${c}" stroke-width="${f(6 * s)}"/>` + [[0, -h], [-w / 2, -h * 0.68], [w / 2, -h * 0.68]].map(([dx, dy]) => `<path d="M${f(x + dx - 9 * s)},${f(y + dy)} l${f(9 * s)},${f(-14 * s)} l${f(9 * s)},${f(14 * s)} Z" fill="${c}"/>`).join("");
    else crosses += `<path d="M${f(x - 14 * s)},${f(y)} L${f(x - 14 * s)},${f(y - h * 0.6)} L${f(x - w / 2)},${f(y - h * 0.6)} L${f(x - w / 2)},${f(y - h * 0.78)} L${f(x - 14 * s)},${f(y - h * 0.78)} L${f(x - 14 * s)},${f(y - h)} L${f(x + 14 * s)},${f(y - h)} L${f(x + 14 * s)},${f(y - h * 0.78)} L${f(x + w / 2)},${f(y - h * 0.78)} L${f(x + w / 2)},${f(y - h * 0.6)} L${f(x + 14 * s)},${f(y - h * 0.6)} L${f(x + 14 * s)},${f(y)} Z" fill="${c}" ${sk(1.8)}/>` + strokeP(`M${f(x - 10 * s)},${f(y - h * 0.95)} l0,${f(h * 0.8)}`, 4 * s, "#5e5c7c");
    crosses += strokeP(`M${f(x - w / 2 - 4)},${f(y - h * 0.68 - (kind === "iron" ? 8 : 14 * s) * s)} L${f(x + w / 2 + 4)},${f(y - h * 0.68 - (kind === "iron" ? 8 : 14 * s) * s)} M${f(x - 10 * s)},${f(y - h - 4)} L${f(x + 10 * s)},${f(y - h - 4)}`, 8 * s, "#eef3ff");
    crosses += `<ellipse cx="${f(x)}" cy="${f(y + 4)}" rx="${f(w * 0.7)}" ry="${f(20 * s)}" fill="#e2eafb"/>`;
    if (i % 2 === 0) crosses += `<path d="M${f(x + 20)},${f(y)} q6,-30 20,-10 q8,-24 18,4" fill="#3a5a4a" ${sk(1.2)}/><circle cx="${f(x + 34)}" cy="${f(y - 18)}" r="5" fill="#c03a3a"/>`;   // a fir sprig with a red berry on a grave
  });
  back += crosses;
  // the wall: stone courses, a snow cap with a blue lip shadow, a lantern on the wall (the grave light)
  back += `<g transform="translate(${-(sc % 90)},0)">` + rect(-300, wallY, W + 690, floor - wallY, "url(#au-stone)", sk(2)) + `</g>` + rect(-300, wallY, W + 600, 24, "#2a2a50", `opacity="0.5"`);
  back += `<path d="M-300,${wallY + 14} Q${W / 2},${wallY + 24} ${W + 300},${wallY + 12} L${W + 300},${wallY - 26} Q${W / 2},${wallY - 46} -300,${wallY - 24} Z" fill="#e4ecfb" ${sk(2)}/>`;
  if (o.graveLight !== 0) { const gx = o.graveX ?? 330, gy = wallY - 30; back += `<path d="M${gx - 16},${gy} L${gx + 16},${gy} L${gx + 12},${gy - 38} L${gx - 12},${gy - 38} Z" fill="#c8343a" ${sk(1.6)}/><ellipse cx="${gx}" cy="${gy - 20}" rx="6" ry="9" fill="#ffd27a"/>` + glow(gx, gy - 20, 80, "warm", 0.8); }
  back += snowFloor([[-20, floor], [W + 20, floor], [W + 20, H + 20], [-20, H + 20]], { far: "#a8b8e4", near: "#cad6f4", ripples: 8, scroll: sc });
  { const gid = uid("acf"); back += `<defs>${lg(gid, 0, floor, 0, H + 20, [[0, "#a8b8e4"], [1, "#cad6f4"]])}</defs>` + rect(-300, floor, 282, H + 320 - floor, `url(#${gid})`) + rect(W + 18, floor, 282, H + 320 - floor, `url(#${gid})`); }   // bleed: the snow runs on past both edges (the camera pans)
  let lampSvg = null; if (o.lampX != null) { lampSvg = lamp(o.lampX, o.lampY ?? floor + 120, o.lampH ?? 820, { t }); back += pool(o.lampX, floor + 200, 560, 200, 0.9); }
  back += gradeRect();
  return { back, front: lampSvg ? lampSvg.svg : "", light: lampSvg ? lampSvg.halo : "", wallY, floor, clock: { x: tx, y: cy, r: cr } };
}
// the clock close (shot 14): the face big, stone around it, snow on the ledge, the bell in the louvre above
export function clockClose(t, o = {}) {
  let back = rect(0, 0, W, H, "url(#au-stone)") + rect(0, 0, W, H, "#1a2050", `opacity="0.35"`);
  const x = o.x ?? 540, y = o.y ?? 1140, r = o.r ?? 330;
  back += `<path d="M${x - 230},700 L${x - 230},420 Q${x},200 ${x + 230},420 L${x + 230},700 Z" fill="#1a1d44" ${sk(3)}/>`;
  back += `<path d="M${x - 110},640 Q${x - 100},430 ${x},410 Q${x + 100},430 ${x + 110},640 Z" fill="#a8823e" ${sk(3)}/><path d="M${x - 80},620 Q${x - 70},470 ${x},450" stroke="#e0b860" stroke-width="10" fill="none" opacity="0.6"/>` + [0, 1, 2, 3, 4].map((i) => strokeP(`M${x - 220},${f(460 + i * 50)} L${x + 220},${f(476 + i * 50)}`, 18, "#3c3e66")).join("");
  back += rect(x - 260, 700, 520, 34, "#e6eefc", sk(2));
  back += clockFace(x, y, r, ...(o.clock ?? [11, 58]), { hw: 26, mw: 17 });
  back += `<path d="M${x - r * 1.2},${y + r * 1.2} Q${x},${y + r * 1.1} ${x + r * 1.2},${y + r * 1.2} L${x + r * 1.2},${y + r * 1.32} L${x - r * 1.2},${y + r * 1.32} Z" fill="#e6eefc" ${sk(2)}/>`;
  return { back, light: glow(x, y, r * 2.2, "warm", 0.35) };
}
// the crossroads: snowy roads crossing, the wooden signpost (blank arms), the bus shelter, the bus pulling away
export function crossroads(t, o = {}) {
  const hor = o.hor ?? 980, bus = o.bus ?? 0, seed = 11;
  let back = sky(hor + 20, {});
  back += [0, 1, 2, 3, 4].map((i) => `<path d="M${f(-40 + i * 260)},${hor + 6} q60,-${f(60 + 40 * hash(i))} 140,-${f(30 + 30 * hash(i + 2))} q50,30 120,${f(30 + 30 * hash(i + 2))}" fill="#33407a" opacity="0.8"/>`).join("");
  for (let i = 0; i < 9; i++) { const x = 60 + i * 120 + jit(i, 30); back += `<path d="M${f(x)},${hor + 4} L${f(x - 26)},${hor - 20} L${f(x - 10)},${hor - 22} L${f(x - 22)},${hor - 48} L${f(x)},${hor - 70} L${f(x + 22)},${hor - 48} L${f(x + 10)},${hor - 22} L${f(x + 26)},${hor - 20} Z" fill="#2a3a64"/><path d="M${f(x - 20)},${hor - 46} L${f(x)},${hor - 66} L${f(x + 18)},${hor - 46}" stroke="#dfe8fb" stroke-width="4" fill="none"/>`; }
  back += snowFloor([[-20, hor], [W + 20, hor], [W + 20, H + 20], [-20, H + 20]], { far: "#9aabdc", near: "#ccd8f4", ripples: 10, sparks: 50 });
  // the road toward the horizon (tyre tracks) and the crossing road
  back += poly([[440, hor], [620, hor], [1100, H], [-20, H]], "#aebce4", `opacity="0.5"`) + [0.38, 0.62].map((u) => strokeP(`M${f(lerp(470, 590, u))},${hor} L${f(lerp(-160, 1240, u))},${H}`, 26, "#7f90c4", `opacity="0.5"`)).join("");
  back += poly([[-20, hor + 120], [W + 20, hor + 90], [W + 20, hor + 230], [-20, hor + 280]], "#aebce4", `opacity="0.4"`);
  // the bus shelter (left back): glass panes, a roof with snow, a bench
  const sx = o.shelterX ?? 120, sy = hor + 160;
  back += rect(sx - 10, sy - 300, 280, 300, "#9fb6e4", `opacity="0.25" ${sk(2)}`) + rect(sx - 20, sy - 316, 300, 22, "#3a4068", sk(2)) + `<path d="M${sx - 24},${sy - 316} Q${sx + 130},${sy - 346} ${sx + 284},${sy - 316} Z" fill="#e6eefc" ${sk(1.6)}/>` + [0, 1, 2].map((i) => rect(sx - 10 + i * 136, sy - 296, 8, 296, "#3a4068")).join("") + rect(sx + 20, sy - 110, 220, 14, "#8a5a3a", sk(1.4)) + rect(sx + 26, sy - 96, 8, 60, "#3a4068") + rect(sx + 226, sy - 96, 8, 60, "#3a4068") + rect(sx + 40, sy - 250, 70, 90, "#f0e6c8", sk(1.4)) + strokeP(`M${sx + 50},${sy - 230} l50,0 M${sx + 50},${sy - 210} l40,0 M${sx + 50},${sy - 190} l46,0`, 5, "#9a9078");   // a timetable frame: pictograph bars, no letters
  // the bus pulling away down the road
  if (bus > 0) { const bx = lerp(560, 540, bus), by = lerp(hor + 260, hor + 20, bus), s = lerp(1.1, 0.25, bus) * (o.busS ?? 1);
    back += `<g transform="translate(${f(bx)},${f(by)}) scale(${f(s)})"><rect x="-200" y="-330" width="400" height="330" rx="22" fill="#d8dce8" ${sk(3)}/><rect x="-170" y="-300" width="340" height="120" rx="10" fill="#2a3458" ${sk(2)}/><rect x="-200" y="-150" width="400" height="26" fill="#c8343a"/><rect x="-120" y="-90" width="240" height="44" fill="#eef0f6" ${sk(2)}/><rect x="-200" y="-30" width="400" height="34" fill="#3a3a50"/><path d="M-196,-334 Q0,-350 196,-334 Z" fill="#f4f8ff"/>` +
      [-1, 1].map((g) => `<rect x="${g * 168 - 18}" y="-110" width="36" height="56" rx="8" fill="#ff3a3a" ${sk(2)}/>`).join("") + `</g>` + [-1, 1].map((g) => glow(bx + g * 168 * s, by - 82 * s, 160 * s + 40, "warm", 0.0) + `<ellipse cx="${f(bx + g * 168 * s)}" cy="${f(by - 82 * s)}" rx="${f(130 * s + 30)}" ry="${f(130 * s + 30)}" fill="#ff4a3a" opacity="0.35" filter="url(#au-blur12)" ${SCR}/>` + `<ellipse cx="${f(bx + g * 168 * s)}" cy="${f(by + 40 * s + 30)}" rx="${f(120 * s + 30)}" ry="${f(30 * s + 10)}" fill="#ff5a4a" opacity="0.3" filter="url(#au-blur12)" ${SCR}/>`).join(""); }
  // the signpost: a weathered post, two blank arrow boards, snow on top, a little moss
  const px = o.postX ?? 760, py = o.postY ?? hor + 520, ph = o.postH ?? 760;
  let post = rect(px - 22, py - ph, 44, ph, "#7a5a3c", sk(2.4)) + rect(px - 22, py - ph, 14, ph, "#9a7a54", `opacity="0.7"`) + `<path d="M${px - 26},${py - ph} L${px},${py - ph - 30} L${px + 26},${py - ph} Z" fill="#e6eefc" ${sk(2)}/>`;
  post += [[-1, py - ph + 70, 300], [1, py - ph + 170, 260]].map(([g, y, w]) => `<path d="M${px},${y} L${f(px + g * w)},${y} L${f(px + g * (w + 50))},${y + 40} L${f(px + g * w)},${y + 80} L${px},${y + 80} Z" fill="#e8dcbc" ${sk(2.4)}/>` + strokeP(`M${f(px + g * 30)},${y + 26} L${f(px + g * (w - 20))},${y + 26}`, 4, "#b8a888") + strokeP(`M${px},${y - 4} L${f(px + g * w)},${y - 4} L${f(px + g * (w + 46))},${y + 36}`, 10, "#f2f6ff")).join("");
  post += `<ellipse cx="${px}" cy="${py + 6}" rx="70" ry="16" fill="#3a4478" opacity="0.4"/>`;
  let lampSvg = null; if (o.lampX != null) { lampSvg = lamp(o.lampX, o.lampY ?? hor + 600, o.lampH ?? 900, { t }); back += pool(o.lampX, (o.lampY ?? hor + 600) + 60, 600, 220, 1); }
  back += gradeRect();
  return { back, post, front: lampSvg ? lampSvg.svg : "", light: lampSvg ? lampSvg.halo : "", hor, postAt: { x: px, y: py } };
}
// the little stone bridge (side view): an arch over the black brook, a parapet with a snow cap, a lamp at its end
export function bridgeSide(t, o = {}) {
  const deck = o.deck ?? 1250, seed = 13;
  let back = sky(1100, {});
  for (let i = 0; i < 6; i++) { const x = 40 + i * 200 + jit(i * 2, 50); back += beech([[x, 1150], [x + jit(i, 20), 800], [x + jit(i + 3, 60), 400], [x + jit(i + 5, 120), -40]], 30, 10, { col: "#4f5a8c", hi: "#7d88b8", lo: "#3c4470", iw: 1.4, eyes: 1, seed: i, snow: 0 }); }
  back += `<path d="M-20,1150 Q300,1090 540,1130 T1100,1120 L1100,1260 L-20,1260 Z" fill="#dfe8fb" ${sk(2)}/>`;
  // the brook below, black-teal with the lamp's broken reflection
  const wy = o.waterY ?? 1640;
  back += rect(-20, wy, W + 40, H - wy + 20, "#16284a") + [0, 1, 2, 3, 4, 5].map((i) => strokeP(`M${f(60 + hash(i) * 900)},${f(wy + 40 + i * 42)} l${f(60 + hash(i + 3) * 120)},0`, 4, "#4a6aa8", `opacity="0.6"`)).join("");
  back += `<path d="M-20,${wy - 10} Q200,${wy - 70} 300,${wy + 10} L-20,${wy + 60} Z" fill="#dfe8fb" ${sk(2)}/><path d="M780,${wy + 10} Q900,${wy - 80} 1100,${wy - 60} L1100,${wy + 60} Z" fill="#dfe8fb" ${sk(2)}/>`;
  // the arch
  const ax = o.archX ?? 540, aw = 560;
  let br = `<path d="M-20,${deck} L1100,${deck} L1100,${wy + 20} L${ax + aw / 2},${wy + 20} Q${ax + aw / 2},${deck + 120} ${ax},${deck + 110} Q${ax - aw / 2},${deck + 120} ${ax - aw / 2},${wy + 20} L-20,${wy + 20} Z" fill="url(#au-stone)" ${sk(2.4)}/>`;
  br += `<path d="M${ax - aw / 2},${wy + 20} Q${ax - aw / 2},${deck + 120} ${ax},${deck + 110} Q${ax + aw / 2},${deck + 120} ${ax + aw / 2},${wy + 20} Z" fill="#141c3c"/>` + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const a = Math.PI * (i / 8), x = ax - Math.cos(a) * aw / 2, y = wy + 20 - Math.sin(a) * (wy - deck - 110); return strokeP(`M${f(x)},${f(y)} L${f(ax - Math.cos(a) * (aw / 2 + 50))},${f(y - Math.sin(a) * 50 - 6)}`, 3, "#4e4d68"); }).join("");
  br += `<ellipse cx="${ax}" cy="${wy + 60}" rx="${aw * 0.4}" ry="24" fill="#0e1830"/>` + glow(ax + 160, wy + 70, 120, "warm", 0.5, 0.25);
  // parapet: a low stone wall with a rounded snow cap (railing height ~ his hip)
  const py = deck - (o.paraH ?? 230);
  const parapet = rect(-20, py, W + 40, deck - py, "url(#au-stone)", sk(2.4)) + rect(-20, py, W + 40, 18, "#2a2a50", `opacity="0.4"`) + `<path d="M-20,${py + 10} Q${W / 2},${py + 18} ${W + 20},${py + 8} L${W + 20},${py - 26} Q${W / 2},${py - 40} -20,${py - 24} Z" fill="#e4ecfb" ${sk(2)}/>` + [120, 470, 820].map((x) => `<path d="M${x},${py - 30} q14,-10 28,0" stroke="#ffffff" stroke-width="5" fill="none" opacity="0.8"/>`).join("");
  back += br;
  let lampSvg = null; if (o.lampX != null) { lampSvg = lamp(o.lampX, deck, o.lampH ?? 880, { t }); back += pool(o.lampX, deck - 60, 520, 200, 0.9); }
  back += gradeRect();
  return { back, parapet, front: lampSvg ? lampSvg.svg : "", light: lampSvg ? lampSvg.halo : "", deck, paraY: py };
}
// the water mirror (shot 17, from above): a black-teal brook; the reflection is drawn by the shot inside reflect()
export function water(t, o = {}) {
  let back = `<rect width="${W}" height="${H}" fill="#14284a"/>`;
  return { back };
}
// reflect(svg): the picture in the water, wobbled by a ripple, darkened toward teal, rings where snowflakes land
export function reflect(inner, t, o = {}) {
  const sh = Math.sin(t * 1.4) * 6;
  let s = `<g filter="url(#au-ripple)"><g transform="translate(${f(sh)},0)">${inner}</g></g>`;
  s += `<rect width="${W}" height="${H}" fill="#1a3a5c" opacity="${op(o.tint ?? 0.32)}" ${MUL}/>`;
  for (let i = 0; i < 18; i++) { const y = 80 + i * 105 + jit(i, 20), x = hash(i * 3.3) * W, w = 120 + 200 * hash(i * 1.7); s += strokeP(`M${f(x - w / 2 + Math.sin(t + i) * 20)},${f(y)} q${f(w / 4)},-6 ${f(w / 2)},0 t${f(w / 2)},0`, 3, "#8fb2e6", `opacity="0.35"`); }
  for (let i = 0; i < 7; i++) { const u = (t * 0.6 + hash(i * 2.1)) % 1, x = 100 + hash(i * 5.3) * 880, y = 200 + hash(i * 7.9) * 1500; s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(8 + u * 60)}" ry="${f(3 + u * 18)}" fill="none" stroke="#cfe0ff" stroke-width="2.4" opacity="${op(0.7 * (1 - u))}"/>`; }
  return s;
}
// Oma's house from outside: a half-timbered front (white plaster, dark timbers), the green door, a lit window, a wall lamp
export function houseFront(t, o = {}) {
  const gy = o.ground ?? 1560, dx = o.doorX ?? 640, door = clamp(o.door ?? 0), wall = o.wallTop ?? 120;
  let back = sky(gy, {}) + rect(-20, wall, W + 40, gy - wall, "url(#au-plaster)", sk(2));
  back += rect(-20, wall, W + 40, gy - wall, "#3a4a8a", `opacity="0.35" ${MUL}`);
  // night plaster (o.nightWall): #6f7396 by the door falling to #4a4e78 away from it
  if (o.nightWall) back += `<defs><radialGradient id="au-nwall" cx="${dx}" cy="${gy - 400}" r="900" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6f7396"/><stop offset="1" stop-color="#4a4e78"/></radialGradient></defs>` + rect(-20, wall, W + 40, gy - wall, "url(#au-nwall)", `opacity="0.92"`);
  // timbers
  const tim = (d, w = 34) => strokeP(d, w + 4, INK) + strokeP(d, w, "#4a3426");
  back += tim(`M-20,${wall + 30} L${W + 20},${wall + 30}`) + tim(`M-20,${gy - 560} L${W + 20},${gy - 560}`) + tim(`M120,${wall + 30} L120,${gy}`) + tim(`M${dx - 200},${wall + 30} L${dx - 200},${gy}`) + tim(`M${dx + 210},${wall + 30} L${dx + 210},${gy}`) + tim(`M120,${gy - 560} L${dx - 200},${wall + 40}`, 26) + tim(`M${dx + 210},${gy - 560} L${W + 20},${wall + 300}`, 26);
  back += rect(-20, gy - 140, W + 40, 140, "url(#au-stone)", sk(2));
  // the window (left), warm, a geranium pot and a lace half-curtain, snow on the sill, a frost corner
  const wx = o.winX ?? 230, wy = o.winY ?? gy - 860, ww = 300, wh = 380;
  back += rect(wx - 20, wy - 20, ww + 40, wh + 40, "#4a3426", sk(2)) + rect(wx, wy, ww, wh, "#ffc878", sk(2)) + glow(wx + ww / 2, wy + wh / 2, 380, "warm", 0.8);
  back += `<path d="M${wx},${wy + wh * 0.5} Q${wx + ww / 4},${wy + wh * 0.58} ${wx + ww / 2},${wy + wh * 0.5} Q${wx + ww * 0.75},${wy + wh * 0.58} ${wx + ww},${wy + wh * 0.5} L${wx + ww},${wy + wh} L${wx},${wy + wh} Z" fill="#fff6e4" opacity="0.8"/>` + strokeP(`M${wx + ww / 2},${wy} L${wx + ww / 2},${wy + wh} M${wx},${wy + wh * 0.45} L${wx + ww},${wy + wh * 0.45}`, 12, "#f2ece0") + `<path d="M${wx + 30},${wy + wh - 4} l10,-50 l40,0 l10,50 Z" fill="#b8643a" ${sk(1.6)}/><circle cx="${wx + 52}" cy="${wy + wh - 80}" r="22" fill="#d8343a" ${sk(1.4)}/><circle cx="${wx + 76}" cy="${wy + wh - 70}" r="16" fill="#e84a4a" ${sk(1.4)}/>`;
  back += `<path d="M${wx - 30},${wy + wh + 20} Q${wx + ww / 2},${wy + wh + 6} ${wx + ww + 30},${wy + wh + 20} L${wx + ww + 30},${wy + wh + 44} L${wx - 30},${wy + wh + 44} Z" fill="#e6eefc" ${sk(1.6)}/>` + `<path d="M${wx},${wy} l70,0 q-30,20 -40,50 q-10,-20 -30,-10 Z" fill="#eef6ff" opacity="0.6"/>`;
  // the door: green, panelled, a brass knob; door 0 shut .. 1 open inward (the warm hall shows)
  const dw = 300, dh = 640, dtop = gy - 40 - dh;
  back += rect(dx - dw / 2 - 30, dtop - 30, dw + 60, dh + 30, "#4a3426", sk(2));
  if (door > 0 && o.hallIn) { const hk = dh / 1500, hb = hall(t, { floorY: 1380, hookX: 120, hookY: 470, stairX: 760, lampX: 380, lampY: 150, photoX: 560, photoY: 300 }).back;
    back += `<defs><clipPath id="au-din"><rect x="${dx - dw / 2}" y="${dtop}" width="${dw}" height="${dh}"/></clipPath></defs><g clip-path="url(#au-din)"><rect x="${dx - dw / 2}" y="${dtop}" width="${dw}" height="${dh}" fill="#e8c890"/><g transform="translate(${f(dx - 540 * hk)},${f(dtop - 120 * hk)}) scale(${f(hk)})">${hb}</g></g>` + glow(dx, dtop + dh * 0.45, 250, "warm", 0.7); }
  if (door > 0) { if (!o.hallIn) back += rect(dx - dw / 2, dtop, dw, dh, "#ffcf86") + rect(dx - dw / 2, dtop + dh * 0.55, dw, dh * 0.45, "#c88a54") + rect(dx - dw / 2, dtop, dw, dh, "url(#au-boards)", `opacity="0.0"`) + glow(dx, dtop + dh * 0.45, 420, "warm", 0.9);
    if (!o.hallIn) back += strokeP(`M${dx - dw / 2 + 60},${dtop + 60} L${dx - dw / 2 + 60},${dtop + dh * 0.6}`, 6, "#8a5a32") + `<path d="M${dx - dw / 2 + 40},${dtop + dh * 0.62} Q${dx - dw / 2 + 60},${dtop + dh * 0.5} ${dx - dw / 2 + 80},${dtop + dh * 0.62} Z" fill="#c8343a"/>`;   // a coat on a hook inside
    if (o.stick !== 0) back += strokeP(`M${dx + dw / 2 - 40},${dtop + dh - 6} L${dx + dw / 2 - 70},${dtop + dh * 0.45}`, 12 + 4, INK) + strokeP(`M${dx + dw / 2 - 40},${dtop + dh - 6} L${dx + dw / 2 - 70},${dtop + dh * 0.45}`, 12, "#8a5a32") + strokeP(`M${dx + dw / 2 - 70},${dtop + dh * 0.45} q-10,-30 20,-34 q24,0 22,20`, 12 + 4, INK) + strokeP(`M${dx + dw / 2 - 70},${dtop + dh * 0.45} q-10,-30 20,-34 q24,0 22,20`, 12, "#8a5a32");   // Opa's walking stick, crook handle
    const lw = dw * (1 - door * 0.82); back += (o.leafRight ? `<g transform="translate(${2 * dx},0) scale(-1,1)">` : "<g>") + poly([[dx - dw / 2, dtop], [dx - dw / 2 + lw, dtop + 20 * door], [dx - dw / 2 + lw, dtop + dh - 20 * door], [dx - dw / 2, dtop + dh]], A.door ?? "#3f7466", sk(2)) + "</g>";
  } else { back += rect(dx - dw / 2, dtop, dw, dh, "#3f7466", sk(2)) + [[30, 40], [30, dh * 0.52]].map(([px, py]) => rect(dx - dw / 2 + px, dtop + py, dw - 60, dh * 0.4, "#356458", sk(1.6))).join("") + `<circle cx="${dx + dw / 2 - 40}" cy="${dtop + dh * 0.52}" r="12" fill="#d8b050" ${sk(1.4)}/>`; }
  back += rect(dx - dw / 2 - 50, gy - 40, dw + 100, 40, "#8a8aa6", sk(2)) + `<path d="M${dx - dw / 2 - 50},${gy - 40} Q${dx},${gy - 56} ${dx + dw / 2 + 50},${gy - 40} Z" fill="#e6eefc"/>`;
  // wall lamp by the door
  const lx = dx + dw / 2 + 80, ly = dtop + 40; back += `<path d="M${lx - 4},${ly + 40} L${lx - 4},${ly + 60} L${lx - 30},${ly + 60}" stroke="#2a2a48" stroke-width="6" fill="none"/><path d="M${lx - 20},${ly} L${lx + 20},${ly} L${lx + 14},${ly + 40} L${lx - 14},${ly + 40} Z" fill="#ffe6a8" ${sk(1.6)}/><path d="M${lx - 26},${ly} L${lx},${ly - 18} L${lx + 26},${ly} Z" fill="#2a2a48"/>`;
  back += snowFloor([[-20, gy], [W + 20, gy], [W + 20, H + 20], [-20, H + 20]], { far: "#b0bfe6", near: "#cdd9f4", ripples: 6 });
  if (door > 0) back += poly([[dx - dw / 2, gy], [dx + dw / 2, gy], [dx + dw / 2 + 260, H + 20], [dx - dw / 2 - 160, H + 20]], "#ffd890", `opacity="${op(0.55 * door)}" ${SCR}`);
  return { back, light: glow(lx, ly + 20, 260, "warm", 0.7) + glow(lx, ly + 20, 60, "hot", 0.8), door: { x: dx, y: gy - 40, w: dw, h: dh, top: dtop }, win: { x: wx, y: wy, w: ww, h: wh } };
}
// Oma's hall (inside): plank floor with a runner, the coat hooks by the door, the stairs going up into deep blue,
// Opa's walking stick in the stand, a boot tray, a framed photo, a wall lamp. cam 'hooks' (the hero end shot) | 'wide'
export function hall(t, o = {}) {
  const cam = o.cam ?? "hooks", fy = o.floorY ?? 1260;
  let back = "", front = "";
  // back wall (warm plaster, a wainscot), left wall in perspective, the floor
  back += rect(0, 0, W, fy, "url(#au-plaster)") + rect(0, 0, W, fy, "#d89a5a", `opacity="0.22" ${MUL}`);
  back += rect(0, fy - 300, W, 300, "#8a5a3a", sk(2)) + [0, 1, 2, 3, 4, 5, 6].map((i) => rect(20 + i * 156, fy - 270, 120, 230, "#7a4c30", sk(1.4))).join("") + rect(0, fy - 312, W, 18, "#6a4028", sk(1.6));
  back += poly([[0, fy], [W, fy], [W, H], [0, H]], "url(#au-boards)") + poly([[0, fy], [W, fy], [W, H], [0, H]], "#000", `opacity="0.12"`);
  // the stairs (right): treads rising toward the back right, swallowed by deep blue near the top
  const sx = o.stairX ?? 640, steps = 9;
  let st = "";
  for (let i = steps - 1; i >= 0; i--) { const x0 = sx + i * 44, y0 = fy - i * 96, w = W - x0 + 40, dk = clamp(i / (steps - 1));
    const dk2 = clamp((i - 3) / 5);
    st += rect(x0, y0 - 96, w, 96, mix("#9a6a44", "#1c1626", dk2 * 0.95), sk(1.6)) + rect(x0, y0 - 96, w, 18, mix("#c08a5a", "#4a3038", dk2 * 0.95), sk(1.4)) + rect(x0 + 40, y0 - 96, w, 96, mix("#7a4c30", "#18204a", dk), `opacity="0.0"`); }
  // the stairwell is a real opening: the upstairs dark falls off warm (#4a3038 -> #1c1626), a ceiling edge, a wall return
  { const gid = uid("sw"), top = fy - steps * 96 + 96; back += `<defs><linearGradient id="${gid}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#4a3038"/><stop offset="1" stop-color="#1c1626"/></linearGradient></defs>` + rect(sx - 10, 0, W - sx + 20, top, `url(#${gid})`) + rect(sx - 10, top - 160, W - sx + 20, 30, "#2e2024", `opacity="0.7"`) + poly([[sx - 10, 0], [sx + 34, 0], [sx + 34, fy - 200], [sx - 10, fy - 140]], "#c89a6a", sk(1.6)) + poly([[sx - 10, 0], [W + 10, 0], [W + 10, 60], [sx + 34, 90]], "#b08458", sk(1.6)); }
  back += st;
  back += `<path d="M${sx},${fy} L${sx + 9 * 44},${fy - 9 * 96}" stroke="#4a2c1c" stroke-width="22"/><path d="M${sx},${fy - 130} L${sx + 9 * 44},${fy - 9 * 96 - 130}" stroke="#6a4028" stroke-width="18" ${sk(2)}/><path d="M${sx + 9 * 44},${fy - 9 * 96 - 130} L${sx + 12 * 44},${fy - 12 * 96 - 130}" stroke="#3a2620" stroke-width="16"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => strokeP(`M${sx + 20 + i * 44},${fy - 40 - i * 96} L${sx + 20 + i * 44},${fy - 150 - i * 96}`, 8, mix("#6a4028", "#1e2650", i / 8))).join("") + rect(sx - 20, fy - 200, 40, 200, "#6a4028", sk(2)) + `<circle cx="${sx}" cy="${fy - 212}" r="24" fill="#8a5a3a" ${sk(2)}/>`;
  back += `<rect x="${sx}" y="0" width="${W - sx}" height="${fy - 400}" fill="url(#au-dark)" opacity="0.0"/>`;
  // the coat hooks (left): a board with five iron hooks; Opa's hat and grey coat; Oma's shawl
  const hx = o.hookX ?? 110, hy = o.hookY ?? 560;
  back += rect(hx - 20, hy - 30, 520, 56, "#7a4c30", sk(2)) + [0, 1, 2, 3, 4].map((i) => `<path d="M${hx + 30 + i * 110},${hy} q0,40 22,40" stroke="#2a2a3a" stroke-width="9" fill="none" stroke-linecap="round"/>`).join("");
  // Opa's grey loden coat (kept): 300 px wide, rounded shoulders hanging from its loop, collar, sleeves, buttons
  { const cx = hx + 40, cy = hy + 34; back += `<path d="M${cx},${cy} Q${cx - 90},${cy + 6} ${cx - 140},${cy + 70} Q${cx - 156},${cy + 260} ${cx - 150},${cy + 470} L${cx + 150},${cy + 470} Q${cx + 156},${cy + 260} ${cx + 140},${cy + 70} Q${cx + 90},${cy + 6} ${cx},${cy} Z" fill="#5e6274" ${sk(2)}/>` +
    `<path d="M${cx - 50},${cy + 14} L${cx},${cy + 120} L${cx + 50},${cy + 14}" fill="#4a4e60" ${sk(1.6)}/>` + strokeP(`M${cx - 120},${cy + 90} Q${cx - 110},${cy + 260} ${cx - 116},${cy + 420} M${cx + 120},${cy + 90} Q${cx + 110},${cy + 260} ${cx + 116},${cy + 420}`, 4, "#4a4e60") + [0, 1, 2].map((i) => `<circle cx="${cx + 8}" cy="${cy + 160 + i * 90}" r="9" fill="#3a3a44"/>`).join(""); }
  // Opa's hat on the NEXT peg, tipped on its hook
  { const tx = hx + (o.hatDX ?? 140), ty = hy + 44; back += `<g transform="rotate(-8,${tx},${ty})"><ellipse cx="${tx}" cy="${ty}" rx="72" ry="16" fill="#4a4436" ${sk(2)}/><path d="M${tx - 40},${ty - 4} Q${tx - 30},${ty - 62} ${tx},${ty - 64} Q${tx + 30},${ty - 62} ${tx + 40},${ty - 4} Z" fill="#5a5444" ${sk(2)}/><rect x="${tx - 38}" y="${ty - 22}" width="76" height="12" fill="#2e2a24"/></g>`; }
  back += `<path d="M${hx + 360},${hy + 12} Q${hx + 330},${hy + 120} ${hx + 350},${hy + 260} L${hx + 400},${hy + 250} Q${hx + 390},${hy + 120} ${hx + 380},${hy + 12} Z" fill="#c8a04a" ${sk(2)}/>` + [0, 1, 2, 3].map((i) => strokeP(`M${hx + 352 + i * 12},${hy + 260} l0,24`, 4, "#a8803a")).join("");   // Oma's shawl
  // the umbrella stand with Opa's walking stick, the boot tray with Oma's boots
  const ux = hx + 40, uy = fy + 120;
  back += rect(ux - 40, uy - 160, 80, 160, "#3a5a6a", sk(2)) + strokeP(`M${ux + 6},${uy - 150} L${ux + 30},${uy - 520} q2,-40 40,-36 q30,6 20,40`, 18, INK) + strokeP(`M${ux + 6},${uy - 150} L${ux + 30},${uy - 520} q2,-40 40,-36 q30,6 20,40`, 13, "#8a5a32");
  back += rect(hx + 140, fy + 160, 300, 30, "#5a4a3a", sk(2)) + [0, 1].map((i) => `<path d="M${hx + 170 + i * 120},${fy + 160} L${hx + 170 + i * 120},${fy + 60} L${hx + 230 + i * 120},${fy + 60} L${hx + 240 + i * 120},${fy + 130} L${hx + 280 + i * 120},${fy + 140} L${hx + 280 + i * 120},${fy + 160} Z" fill="#4a3a30" ${sk(2)}/>`).join("");
  // a framed photo (a couple on a bench: two simple heads, no text) and the wall lamp
  const fx = o.photoX ?? 430, fyy = o.photoY ?? 300;
  back += rect(fx - 70, fyy - 90, 140, 180, "#6a4028", sk(2)) + rect(fx - 54, fyy - 74, 108, 148, "#c8b48a") + `<circle cx="${fx - 18}" cy="${fyy - 10}" r="16" fill="#8a7458"/><circle cx="${fx + 20}" cy="${fyy - 6}" r="15" fill="#8a7458"/><path d="M${fx - 40},${fyy + 70} Q${fx - 18},${fyy + 6} ${fx},${fyy + 70} M${fx},${fyy + 70} Q${fx + 20},${fyy + 10} ${fx + 40},${fyy + 70}" fill="#7a6448"/>`;
  const lx = o.lampX ?? 300, ly = o.lampY ?? 150;
  back += `<path d="M${lx - 30},${ly - 20} L${lx + 30},${ly - 20} L${lx + 50},${ly + 40} L${lx - 50},${ly + 40} Z" fill="#f4d79a" ${sk(2)}/><path d="M${lx},${ly - 20} L${lx},${ly - 80}" stroke="#2a2a3a" stroke-width="6"/>`;
  // the runner rug: red with a cream border and fringe, in perspective toward the stairs
  back += poly([[60, H], [620, H], [600, fy + 40], [240, fy + 40]], "#9a2e34", sk(2)) + poly([[100, H], [580, H], [566, fy + 60], [270, fy + 60]], "none", `stroke="#e8d4a8" stroke-width="8"`) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => strokeP(`M${f(250 + i * 46)},${fy + 40} l0,-16`, 4, "#e8d4a8")).join("");
  const light = glow(lx, ly + 30, 700, "warm", 0.6) + glow(lx, ly + 20, 80, "hot", 0.9);
  return { back, front, light, fy, hooks: { x: hx, y: hy }, stair: { x: sx, y: fy, dx: 44, dy: 96 } };
}
// Oma's kitchen (phone call): tiled wall, the wall phone with a curly cord, the dresser with plates, a lamp over the table
export function kitchen(t, o = {}) {
  let back = rect(0, 0, W, H, "#e8d2a4") + rect(0, 0, W, H, "#d88a4a", `opacity="0.2" ${MUL}`);
  const ty = o.tileY ?? 1000;
  for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) back += rect(i * 96, ty + j * 96, 94, 94, (i + j) % 2 ? "#f2ead8" : "#9ab8c4", `opacity="0.6"`);
  back += rect(0, ty - 14, W, 14, "#6a4a3a");
  // the dresser shelf with plates (blue rims), a cuckoo-less clock (ticks only), a calendar of pictures (no letters)
  back += rect(60, 260, 420, 30, "#8a5a3a", sk(2)) + [0, 1, 2, 3].map((i) => `<ellipse cx="${110 + i * 100}" cy="200" rx="44" ry="56" fill="#f4f0e6" ${sk(2)}/><ellipse cx="${110 + i * 100}" cy="200" rx="32" ry="42" fill="none" stroke="#3a64a8" stroke-width="6"/>`).join("");
  back += rect(640, 160, 220, 280, "#f4f0e6", sk(2)) + rect(660, 180, 180, 140, "#7a9a6a") + `<path d="M660,320 L720,250 L770,300 L800,270 L840,320 Z" fill="#4a6a4a"/>` + [0, 1, 2, 3, 4].map((i) => [0, 1, 2, 3, 4, 5].map((j) => rect(664 + j * 29, 340 + i * 18, 20, 12, i === 2 && j === 3 ? "#c8343a" : "#d8d0c0")).join("")).join("");
  // the wall phone (cream, a dial) with the curly cord
  const px = o.phoneX ?? 860, py = o.phoneY ?? 760;
  back += rect(px - 70, py - 110, 140, 200, "#efe6d0", sk(2)) + `<circle cx="${px}" cy="${py + 10}" r="44" fill="#d8ccb0" ${sk(2)}/>` + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<circle cx="${f(px + Math.cos(i / 10 * TAU) * 30)}" cy="${f(py + 10 + Math.sin(i / 10 * TAU) * 30)}" r="6" fill="#efe6d0" ${sk(1)}/>`).join("");
  back += rect(0, 1500, W, 420, "#7a4c30", sk(2)) + rect(0, 1500, W, 30, "#9a6a44", sk(2)) + [0, 1, 2].map((i) => `<ellipse cx="${200 + i * 320}" cy="1560" rx="90" ry="20" fill="#f4f0e6" ${sk(1.6)}/>`).join("");
  const lx = o.lampX ?? 380; back += `<path d="M${lx},0 L${lx},120" stroke="#2a2a3a" stroke-width="5"/><path d="M${lx - 120},230 Q${lx},90 ${lx + 120},230 Z" fill="#f2c86a" ${sk(2)}/>`;
  // the window: blue night, snow
  back += rect(60, 480, 360, 420, "#4a64a8", sk(2)) + strokeP(`M240,480 L240,900 M60,690 L420,690`, 14, "#f4f0e6") + `<path d="M60,880 Q240,840 420,870 L420,900 L60,900 Z" fill="#e6eefc"/>`;
  return { back, light: glow(lx, 240, 760, "warm", 0.7) + glow(lx, 220, 120, "hot", 0.8), phone: { x: px, y: py } };
}

// ---------------------------------------------------------------- overlay limbs and hands (screen space; used by the sheet shots)
// auLimb(a, e, w, [wa, we, ww], col, colS, iw?)  a bony grey limb shoulder -> elbow -> wrist, tapered, ink-lined, a knob at the elbow.
//   Points are screen px [x, y]; widths px. Returns svg. (Same palette as the creature: pass tone(A.au, night), tone(A.auS, night).)
export function auLimb(a, e, w, wd, col, colS, iw = 4) {
  const seg = (p, q, wp, wq) => { const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    const poly4 = (k) => `M${f(p[0] + nx * (wp + k) / 2)},${f(p[1] + ny * (wp + k) / 2)} L${f(q[0] + nx * (wq + k) / 2)},${f(q[1] + ny * (wq + k) / 2)} L${f(q[0] - nx * (wq + k) / 2)},${f(q[1] - ny * (wq + k) / 2)} L${f(p[0] - nx * (wp + k) / 2)},${f(p[1] - ny * (wp + k) / 2)} Z`;
    return { ink: `<path d="${poly4(iw * 2)}" fill="${INK}" stroke="${INK}" stroke-width="${f(iw)}" stroke-linejoin="round"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(wp / 2 + iw)}" fill="${INK}"/><circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(wq / 2 + iw)}" fill="${INK}"/>`,
      fill: `<path d="${poly4(0)}" fill="${col}"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(wp / 2)}" fill="${col}"/><circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(wq / 2)}" fill="${col}"/>` + strokeP(`M${f(p[0] + nx * wp * 0.22)},${f(p[1] + ny * wp * 0.22)} L${f(q[0] + nx * wq * 0.22)},${f(q[1] + ny * wq * 0.22)}`, Math.max(3, (wp + wq) * 0.2), colS, `opacity="0.4"`) }; };
  const s1 = seg(a, e, wd[0], wd[1]), s2 = seg(e, w, wd[1], wd[2]);
  return s1.ink + s2.ink + s1.fill + s2.fill + `<circle cx="${f(e[0])}" cy="${f(e[1])}" r="${f(wd[1] * 0.62)}" fill="${col}" stroke="${INK}" stroke-width="${f(iw)}"/>`;
}
// auHand(x, y, ang, close, o { s: palm size px, side: 1|-1 which way the fingers curl, col, colS, iw, long: 1 = the creature's long thin fingers })
//   a hand with its wrist at (x, y), pointing along `ang` degrees (0 = +x, 90 = down); close 0 = fingers straight, 1 = fingers closed round
//   what the palm lies on (they curl to the `side` of the axis). Thumb folds in as it closes.
export function auHand(x, y, ang, close, o = {}) {
  const s = o.s ?? 60, side = o.side ?? 1, c = clamp(close), iw = o.iw ?? 3, col = o.col ?? A.au, colS = o.colS ?? A.auS, lg2 = o.long ? 1.25 : 1, fw = s * (o.long ? 0.17 : 0.21);
  let ink = "", fil = "";
  const finger = (bx, by, l1, l2, a1, a2) => { const r1 = (a1 * Math.PI) / 180, r2 = ((a1 + a2) * Math.PI) / 180, p1 = [bx + Math.cos(r1) * l1, by + Math.sin(r1) * l1], p2 = [p1[0] + Math.cos(r2) * l2, p1[1] + Math.sin(r2) * l2], d = `M${f(bx)},${f(by)} L${pp(p1)} L${pp(p2)}`;
    ink += `<path d="${d}" stroke="${INK}" stroke-width="${f(fw + iw * 2)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`; fil += `<path d="${d}" stroke="${col}" stroke-width="${f(fw)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`; };
  [-0.36, -0.12, 0.12, 0.36].forEach((u, i) => { const len = [0.78, 0.9, 0.84, 0.66][i] * s * lg2; finger(s * 0.92, u * s * 0.9, len * 0.55, len * 0.5, side * c * (58 + i * 4), side * c * (66 + i * 6)); });
  // thumb: from the palm's other edge, folding across as the hand closes
  { const ta = -side * (28 - c * 62), tb = s * 0.3, tl = s * 0.62; finger(tb, -side * s * 0.4, tl * 0.55, tl * 0.5, ta, side * c * 40); }
  const palm = `M0,${f(-s * 0.42)} Q${f(s * 0.5)},${f(-s * 0.52)} ${f(s * 0.98)},${f(-s * 0.44)} L${f(s * 0.98)},${f(s * 0.44)} Q${f(s * 0.5)},${f(s * 0.52)} 0,${f(s * 0.42)} Z`;
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(ang)})">${ink}<path d="${palm}" fill="${INK}" stroke="${INK}" stroke-width="${f(iw * 2)}" stroke-linejoin="round"/>${fil}<path d="${palm}" fill="${col}"/>` + strokeP(`M${f(s * 0.12)},${f(side * s * 0.3)} Q${f(s * 0.5)},${f(side * s * 0.4)} ${f(s * 0.9)},${f(side * s * 0.3)}`, Math.max(2, s * 0.06), colS, `opacity="0.5"`) + `</g>`;
}

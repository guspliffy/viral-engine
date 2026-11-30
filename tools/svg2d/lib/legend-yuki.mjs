// Legend channel, "Yuki-onna" (Japan; Lafcadio Hearn, Kwaidan 1904): the designs, code-drawn, prefix YO.
// Everything is 2D screen space (1080 x 1920). Figures are rigs in local cm (feet at 0, up = -y, facing +x), placed with
// st { x, y (floor point, px), k (px per cm), flip 1|-1 }. Every wobble is seeded with hash(); all motion comes from t and params.
// Never near-black: moonlit blue, snow glow, firelight. No lettering anywhere.
//
// BASICS   defs()  resetIds()  vignette(a)  C = palette
// PARTS    hand(o)         o { x, y (wrist), rot deg (fingers point along +x), s, flip, pose "open"|"flat"|"relaxed"|"point"|"pinch"|
//                          "fist"|"stiff" | [4 curls], skin, thumb 0..1 } -> { svg, tip, pinch }  (knuckles, creases, nails)
//          head(o)         o { fx -1..1, kind "woman"|"man"|"old"|"kid", skin, hair, open, look, lookY, talk, smile, joy, brow, fear,
//                          bun 0..1, age 0..1, frost 0..1, stubble 0..1, style (kid hair 0..3) }
// CAST     figure(st, t)   st { x, y, k, flip, kind "yuki"|"man"|"woman", pose "stand"|"kneel"|"over"|"crawl"|"sit"|"chop"|"walk",
//                          tr 0..1 (O-Yuki the wife -> snow woman: skin, kimono, hair fall), hairLift 0..1, melt 0..1 (to mist),
//                          age 0..1, young (the daughter), mino 0|1, frost 0..1 (climbs the chest), hold "axe"|"umbrella"|"sew"|"cane",
//                          swing 0..1 (axe), walk (phase), wN/wF [x,y] (wrist targets), handN/handF (hand pose), hrN/hrF (deg),
//                          tilt (deg, added), fx, open, look, lookY, talk, smile, joy, brow, fear, lean (cm), breathe (default on) }
//                          -> { svg, head, mouth, handN, handF, tipN, top } (screen px)
//          yuki / oyuki / daughter / minokichi / villager (st, t)   presets of figure
//          sleeper(st, t)  lying under a quilt. st { x, y, k, flip, kind "old"|"man", frost 0..1 (beard ice, icicles, stiff fingers),
//                          open (eye), look, tuck 0..1 (quilt over the mouth), hand 0|1, age, quilt [colours] } -> { svg, face, beard }
//          kids(st, t)     the row under one patchwork futon. st { x, y, k, cnt, cloud 0..1 (their breath shows), pull 0..1 } -> { svg, mouths }
// FX       breathStream(a, b, t, o { amt 0..1, w })   her bright white smoke, with sparkles (draw late, screen blend)
//          puff(x, y, r, t, a)   a mortal's breath cloud      fern(x, y, ang, len, seed, grow, w)   one frost fern
//          frostField(from, to, reach 0..1, t, seed, o)   frost racing over a surface      snow(t, o)      fire(x, y, s, t, amt)
//          footprints(a, b, cnt, u, s0, s1)      mist(x, y, r, t, a, seed)
// SETS     hut(t, o { fire 0..1, door 0..1, dawn 0..1 }) -> { back, light, floorY, hearth, doorP }
//          hutOutside(t, o { glow })   road(t, o { night 0..1 }) -> { back, front, horizon }   clearing(t)
//          room(t, o { blue 0..1, frostLamp 0..1, cold 0..1, mist 0..1, lamp {x,y,s} }) -> { back, lamp, light, floorY, hole }
//          andon(x, y, s, t, o { blue, frost }) -> { svg, light }      yourWindow(t, o { frost 0..1, look }) (last shot)
// HERO     frame0(t, o)  F1, self-animating from t.   needleClose(t, o { ice 0..1, lift 0..1 })   frostRace(t, o { reach 0..1 })
import { attachedNeck } from "./limbs.mjs";
import { W, H, INK, n, lerp, clamp, ease, hash, mix, headPath } from "./legend.mjs";

const TAU = Math.PI * 2, rad = (d) => d * Math.PI / 180, deg = (r) => r * 180 / Math.PI;
const f = (v) => Math.round(v * 100) / 100;
const pp = (p) => `${f(p[0])},${f(p[1])}`;
const op = (v) => Math.round(clamp(v) * 100) / 100;
const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const rot2 = (p, d) => { const a = rad(d), c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
const SCR = `style="mix-blend-mode:screen"`;
const S6 = `stroke="${INK}" stroke-width="0.6" stroke-linejoin="round" stroke-linecap="round"`;
const lim = (pts, w, col, ink = 1.2) => { const d = "M" + pts.map(pp).join(" L"); return `<path d="${d}" stroke="${INK}" stroke-width="${f(w + ink)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${d}" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`; };
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
export const glow = (x, y, r, g, a = 1, sq = 1) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * sq)}" fill="url(#yo-${g})" opacity="${op(a)}" ${SCR}/>`;
let UID = 0;
export function resetIds() { UID = 0; }

export const C = {
  night: "#1d2c58", night2: "#2c4279", night3: "#40599a", moon: "#a9c4f2", moonHi: "#e8f1ff", snow: "#e3ecfc", snowS: "#a3b7e0", ice: "#cfeaff",
  fire: "#ff9a3a", fireHi: "#ffeaa8", ember: "#e2552a",
  skinW: "#f3d5bf", skinP: "#e6eefa", skinM: "#e3b592", skinO: "#d9b79c",
  hair: "#17142e", hairHi: "#4a4a86", indigo: "#33508c", indigoS: "#263c6c", white: "#f1f6ff", whiteS: "#c2d1ee",
  wood: "#7d5a3c", woodS: "#5a3e2a", woodN: "#4a4460", woodNS: "#3a3652", straw: "#cdae62", strawS: "#9c7d3e", tatami: "#bdb06c", paper: "#f5e8c9",
};
const G = (id, c, a0, a1 = 0.4) => `<radialGradient id="yo-${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a0}"/><stop offset="0.45" stop-color="${c}" stop-opacity="${a0 * a1}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const RIM = (id, dx, dy, col, a, dx2, dy2, col2, a2) => `<filter id="yo-${id}" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx="${dx}" dy="${dy}" result="o1"/><feComposite in="SourceAlpha" in2="o1" operator="out" result="e1"/><feFlood flood-color="${col}" flood-opacity="${a}"/><feComposite in2="e1" operator="in" result="r1"/>` + (col2 ? `<feOffset in="SourceAlpha" dx="${dx2}" dy="${dy2}" result="o2"/><feComposite in="SourceAlpha" in2="o2" operator="out" result="e2"/><feFlood flood-color="${col2}" flood-opacity="${a2}"/><feComposite in2="e2" operator="in" result="r2"/><feGaussianBlur in="r2" stdDeviation="3" result="r2b"/><feComposite in="r2b" in2="SourceAlpha" operator="in" result="r2c"/>` : "") + `<feMerge><feMergeNode in="SourceGraphic"/>${col2 ? `<feMergeNode in="r2c"/>` : ""}<feMergeNode in="r1"/></feMerge></filter>`;
const litW = (lit, s) => lit ? `<g filter="url(#yo-${lit})">${s}</g>` : s;
// a pool of light: everything outside it falls off to deep blue (multiply), never black
export function dark(x, y, r, a = 0.75, col = "#182050") { const id = `yod${UID++}`; return `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${n(x)}" cy="${n(y)}" r="${n(r)}"><stop offset="0.2" stop-color="${col}" stop-opacity="0"/><stop offset="0.65" stop-color="${col}" stop-opacity="${op(a * 0.55)}"/><stop offset="1" stop-color="${col}" stop-opacity="${op(a)}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})" style="mix-blend-mode:multiply"/>`; }
export function defs() {
  return `<defs>${G("warm", "#ffb45a", 0.85)}${G("hot", "#fff0c0", 0.95, 0.3)}${G("cool", "#a9c8ff", 0.7)}${G("white", "#ffffff", 0.9)}${G("blue", "#7fb4ff", 0.8)}
  <radialGradient id="yo-vig" cx="0.5" cy="0.5" r="0.8"><stop offset="0.45" stop-color="#0f1840" stop-opacity="0"/><stop offset="1" stop-color="#0f1840" stop-opacity="0.8"/></radialGradient>
  <radialGradient id="yo-shadow"><stop offset="0" stop-color="#141c40" stop-opacity="0.5"/><stop offset="1" stop-color="#141c40" stop-opacity="0"/></radialGradient>
  ${RIM("hut", -9, 5, "#bcd6ff", 0.9, 3, -12, "#ffa24a", 0.8)}${RIM("lampR", -9, 2, "#ffc878", 0.85)}${RIM("lampL", 9, 2, "#ffc878", 0.85)}${RIM("blueR", -9, 2, "#a8d0ff", 0.9)}${RIM("blueL", 9, 2, "#a8d0ff", 0.9)}${RIM("moon", 7, 7, "#dbe8ff", 0.9)}<filter id="yo-bloom" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="yo-b2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter>
  <filter id="yo-b6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="yo-b14" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="yo-b30" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="30"/></filter></defs>`;
}
export const vignette = (a = 1) => `<rect width="${W}" height="${H}" fill="url(#yo-vig)" opacity="${op(a)}"/>`;

// ---------------------------------------------------------------- FX
const star = (x, y, r, a = 1, col = "#ffffff") => `<path d="M${n(x - r)},${n(y)} L${n(x + r)},${n(y)} M${n(x)},${n(y - r)} L${n(x)},${n(y + r)} M${n(x - r * 0.5)},${n(y - r * 0.5)} L${n(x + r * 0.5)},${n(y + r * 0.5)} M${n(x - r * 0.5)},${n(y + r * 0.5)} L${n(x + r * 0.5)},${n(y - r * 0.5)}" stroke="${col}" stroke-width="${n(Math.max(0.2, r * 0.22))}" stroke-linecap="round" opacity="${op(a)}" fill="none"/>`;
export function snow(t = 0, o = {}) {
  const { cnt = 90, seed = 1, wind = -40, speed = 130, x0 = 0, y0 = 0, x1 = W, y1 = H, r = 3.2, a = 0.9, col = "#f4f8ff" } = o, w = x1 - x0, h = y1 - y0;
  let s = "";
  for (let i = 0; i < cnt; i++) {
    const z = 0.35 + hash(seed + i * 1.3) * 0.65, yy = y0 + (hash(seed + i * 2.7) * h + t * speed * z) % h;
    const xx = x0 + (((hash(seed + i * 5.1) * w + t * wind * z + Math.sin(t * 1.5 + i) * 8) % w) + w) % w;
    s += `<circle cx="${n(xx)}" cy="${n(yy)}" r="${n(r * z)}" fill="${col}" opacity="${op(a * z)}"/>`;
  }
  return s;
}
export function puff(x, y, r, t = 0, a = 1, seed = 1) {
  let s = "";
  for (let i = 0; i < 6; i++) { const u = (t * 0.35 + hash(seed + i) ) % 1; s += `<circle cx="${n(x + jit(seed + i * 3, r * 0.5) + u * r * 0.9)}" cy="${n(y - u * r * 0.8 + jit(seed + i * 7, r * 0.2))}" r="${n(r * (0.3 + u * 0.5))}" fill="#eef4ff" opacity="${op(a * 0.42 * (1 - u))}"/>`; }
  return `<g filter="url(#yo-b6)">${s}</g>`;
}
export function mist(x, y, r, t = 0, a = 1, seed = 1) {
  let s = "";
  for (let i = 0; i < 9; i++) { const u = (t * 0.22 + hash(seed + i * 1.9)) % 1; s += `<ellipse cx="${n(x + jit(seed + i * 3, r) + Math.sin(t * 0.9 + i) * r * 0.15)}" cy="${n(y - u * r * 1.6)}" rx="${n(r * (0.5 + u * 0.4))}" ry="${n(r * (0.3 + u * 0.25))}" fill="#f2f7ff" opacity="${op(a * 0.34 * Math.sin(u * Math.PI))}"/>`; }
  return `<g filter="url(#yo-b14)">${s}</g>`;
}
export function fern(x, y, ang, len, seed = 1, grow = 1, w = 2, col = C.ice, barb = 0.34, wig = 0.2) {
  const L = len * clamp(grow); if (L < 3) return "";
  const step = Math.max(6, len / 16), N = Math.ceil(L / step); let a = ang, px = x, py = y, d = `M${n(x)},${n(y)}`, b = "";
  for (let i = 0; i < N; i++) {
    a += jit(seed + i * 1.7, wig); const l = Math.min(step, L - i * step); px += Math.cos(a) * l; py += Math.sin(a) * l; d += ` L${n(px)},${n(py)}`;
    const bl = (L - i * step) * barb * (0.5 + hash(seed + i * 2.3));
    if (bl > 2.5) for (const sd of [i % 2 ? 1 : -1]) { const ba = a + sd * (0.85 + jit(seed + i * 4.1 + sd, 0.2)), ex = px + Math.cos(ba) * bl, ey = py + Math.sin(ba) * bl, mx = px + Math.cos(ba) * bl * 0.55, my = py + Math.sin(ba) * bl * 0.55; b += ` M${n(px)},${n(py)} L${n(ex)},${n(ey)} M${n(mx)},${n(my)} l${n(Math.cos(ba + sd * 0.8) * bl * 0.3)},${n(Math.sin(ba + sd * 0.8) * bl * 0.3)} M${n(mx)},${n(my)} l${n(Math.cos(ba - sd * 0.8) * bl * 0.25)},${n(Math.sin(ba - sd * 0.8) * bl * 0.25)}`; }
  }
  return `<path d="${d}" stroke="${col}" stroke-width="${n(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${b}" stroke="${col}" stroke-width="${n(w * 0.6)}" fill="none" stroke-linecap="round" opacity="0.85"/>`;
}
export function frostField(from, to, reach = 1, t = 0, seed = 1, o = {}) {
  const { lanes = 9, fan = 0.5, w = 2.6, film = 0.4, sq = 0.3, barb = 0.34, wig = 0.2 } = o, dx = to.x - from.x, dy = to.y - from.y, D = Math.hypot(dx, dy), a0 = Math.atan2(dy, dx), r = clamp(reach);
  if (r <= 0.01) return "";
  let s = `<ellipse cx="${n(from.x + dx * r * 0.5)}" cy="${n(from.y + dy * r * 0.5)}" rx="${n(D * r * 0.62)}" ry="${n(D * r * sq + 30)}" transform="rotate(${n(deg(a0))} ${n(from.x + dx * r * 0.5)} ${n(from.y + dy * r * 0.5)})" fill="#eaf4ff" opacity="${op(film)}" filter="url(#yo-b14)"/>`;
  for (let i = 0; i < lanes; i++) {
    const u = lanes > 1 ? i / (lanes - 1) - 0.5 : 0, a = a0 + u * fan * 0.55, L = D * (0.8 + hash(seed + i) * 0.3), off = u * D * fan * 0.5;
    const sx = from.x - Math.sin(a0) * off * sq * 2.2, sy = from.y + Math.cos(a0) * off * sq * 2.2;
    s += fern(sx, sy, a, L, seed + i * 13, r * (0.85 + hash(seed + i * 5) * 0.25), w * (0.7 + hash(seed + i * 9) * 0.6), i % 3 ? C.ice : "#ffffff", barb, wig);
    const hx = sx + Math.cos(a) * L * r, hy = sy + Math.sin(a) * L * r; s += star(hx, hy, 7 + 4 * Math.sin(t * 9 + i), 0.9) + glow(hx, hy, 34, "white", 0.5);
  }
  for (let i = 0; i < 26; i++) { const u = hash(seed + i * 3.3) * r, v = jit(seed + i * 7.7, fan * 0.3); s += star(from.x + dx * u - Math.sin(a0) * v * D * sq * 2, from.y + dy * u + Math.cos(a0) * v * D * sq * 2, 3 + 3 * hash(i), 0.4 + 0.6 * Math.abs(Math.sin(t * 5 + i * 1.7))); }
  return `<g filter="url(#yo-bloom)">${s}</g>`;
}
// her breath: a bright white smoke stream a -> b (screen px), flowing with t
export function breathStream(a, b, t = 0, o = {}) {
  const { amt = 1, w = 44, seed = 3, sag = 0.18 } = o, A = clamp(amt); if (A <= 0.01) return "";
  const dx = b.x - a.x, dy = b.y - a.y, D = Math.hypot(dx, dy), nx = -dy / D, ny = dx / D, cx = (a.x + b.x) / 2 + nx * D * sag, cy = (a.y + b.y) / 2 + ny * D * sag;
  const at = (u) => ({ x: (1 - u) ** 2 * a.x + 2 * u * (1 - u) * cx + u * u * b.x, y: (1 - u) ** 2 * a.y + 2 * u * (1 - u) * cy + u * u * b.y });
  const line = (j, amp, ph) => { let d = ""; for (let i = 0; i <= 18; i++) { const u = i / 18 * A, p = at(u), sp = Math.sqrt(u) * w, o2 = Math.sin(u * 8 - t * 7 + ph) * sp * amp + j * sp * 0.42; d += `${i ? "L" : "M"}${n(p.x + nx * o2)},${n(p.y + ny * o2)} `; } return d; };
  let s = `<path d="${line(0, 0.25, 0)}" stroke="#dfeaff" stroke-width="${n(w * 1.5)}" fill="none" stroke-linecap="round" opacity="0.5" filter="url(#yo-b14)"/>`;
  for (let j = -2; j <= 2; j++) s += `<path d="${line(j, 0.55, j * 1.9 + seed)}" stroke="#ffffff" stroke-width="${n(w * (j ? 0.16 : 0.3))}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${j ? 0.62 : 0.95}" filter="url(#yo-b2)"/>`;
  for (let j = -1; j <= 1; j += 2) s += `<path d="${line(j * 1.6, 0.9, j * 3.1 + seed)}" stroke="#eaf2ff" stroke-width="${n(w * 0.07)}" fill="none" stroke-linecap="round" opacity="0.7"/>`;
  const e = at(A);
  if (A > 0.85) for (let i = 0; i < 7; i++) { const u = (t * 0.5 + hash(seed + i * 2.1)) % 1, an = (i / 7) * Math.PI - Math.PI + jit(i, 0.3); s += `<circle cx="${n(e.x + Math.cos(an) * u * w * 2.6)}" cy="${n(e.y + Math.sin(an) * u * w * 1.1 + 6)}" r="${n(w * (0.35 + u * 0.55))}" fill="#f4f8ff" opacity="${op(0.42 * (1 - u) * (A - 0.85) / 0.15)}" filter="url(#yo-b6)"/>`; }
  for (let i = 0; i < 16; i++) { const u = ((t * (0.5 + hash(seed + i) * 0.5) + hash(seed + i * 4.3)) % 1) * A, p = at(u), sp = Math.sqrt(u) * w * 1.2; s += star(p.x + nx * jit(seed + i * 6.1, sp) , p.y + ny * jit(seed + i * 8.3, sp), 4 + 5 * hash(seed + i * 9), 0.5 + 0.5 * Math.sin(t * 11 + i * 2)); }
  return `<g ${SCR}>${glow(a.x, a.y, w * 1.6, "white", 0.55)}<g filter="url(#yo-bloom)">${s}</g></g>`;
}
export function fire(x, y, s = 100, t = 0, amt = 1) {
  const A = clamp(amt), tongue = (ox, w, h, col, ph) => { const hh = h * (1 + 0.13 * Math.sin(t * 9 + ph) + 0.07 * Math.sin(t * 17 + ph * 2)), sw = Math.sin(t * 6 + ph) * w * 0.35; return `<path d="M${n(x + ox - w)},${n(y)} Q${n(x + ox - w * 1.25)},${n(y - hh * 0.45)} ${n(x + ox + sw)},${n(y - hh)} Q${n(x + ox + w * 1.2)},${n(y - hh * 0.4)} ${n(x + ox + w)},${n(y)} Q${n(x + ox)},${n(y + w * 0.35)} ${n(x + ox - w)},${n(y)} Z" fill="${col}"/>`; };
  const k = s * (0.25 + 0.75 * A);
  let o = `<ellipse cx="${n(x)}" cy="${n(y + 4)}" rx="${n(s * 0.75)}" ry="${n(s * 0.16)}" fill="${C.ember}" opacity="${op(0.5 + 0.4 * Math.sin(t * 3) ** 2)}"/>`;
  for (let i = 0; i < 7; i++) o += `<circle cx="${n(x + jit(i * 3.1, s * 0.6))}" cy="${n(y + 4 + jit(i * 5.3, s * 0.08))}" r="${n(s * 0.05)}" fill="${C.fireHi}" opacity="${op(0.4 + 0.6 * Math.abs(Math.sin(t * 4 + i)))}"/>`;
  o += tongue(-k * 0.34, k * 0.26, k * 0.8, C.ember, 1) + tongue(k * 0.36, k * 0.24, k * 0.7, C.ember, 2.4) + tongue(0, k * 0.4, k * 1.35, "#f0672a", 0.3) + tongue(-k * 0.1, k * 0.28, k * 1.0, C.fire, 1.7) + tongue(k * 0.12, k * 0.2, k * 0.78, "#ffc45a", 3.1) + tongue(0, k * 0.12, k * 0.5, C.fireHi, 4.2);
  for (let i = 0; i < Math.round(3 + 8 * A); i++) { const u = (t * (0.4 + hash(i) * 0.4) + hash(i * 3.7)) % 1; o += `<circle cx="${n(x + jit(i * 2.9, k * 0.5) + Math.sin(t * 3 + i) * 10 * u)}" cy="${n(y - k * 0.6 - u * s * 2.2)}" r="${n(2.6 * (1 - u) + 0.8)}" fill="#ffd27a" opacity="${op(1 - u)}"/>`; }
  return o;
}
export function footprints(a, b, cnt, u = 1, s0 = 1, s1 = 0.4) {
  let s = "";
  for (let i = 0; i < Math.floor(cnt * clamp(u)); i++) { const v = i / Math.max(1, cnt - 1), k = lerp(s0, s1, v), sd = i % 2 ? 1 : -1, x = lerp(a.x, b.x, v) + sd * 16 * k, y = lerp(a.y, b.y, v); s += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(13 * k)}" ry="${n(7 * k)}" fill="#7f95c8"/><path d="M${n(x - 13 * k)},${n(y)} Q${n(x)},${n(y + 10 * k)} ${n(x + 13 * k)},${n(y)}" stroke="#f6f9ff" stroke-width="${n(2 * k)}" fill="none"/>`; }
  return s;
}

// ---------------------------------------------------------------- hand (local: wrist at 0,0, fingers along +x, thumb on the -y side)
const HP = { open: [0.06, 0.1, 0.14, 0.2], flat: [0, 0.02, 0.04, 0.07], relaxed: [0.3, 0.4, 0.48, 0.55], point: [0, 0.92, 1, 1], fist: [0.95, 1, 1, 1], pinch: [0.35, 0.56, 0.66, 0.74], stiff: [0.5, 0.12, 0.62, 0.3] };
export function hand(o = {}) {
  const { x = 0, y = 0, rot = 0, s = 1, flip = 1, pose = "relaxed", skin = C.skinW, spread = 1, thumb = 0.35 } = o;
  const cu = Array.isArray(pose) ? pose : HP[pose] || HP.relaxed, pinch = pose === "pinch";
  const sh = o.shade || mix(skin, "#6a5a8a", 0.32), nail = mix(skin, "#ffffff", 0.6);
  const B = [[9.2, -3.3], [9.9, -1.1], [9.6, 1.1], [8.7, 3.1]], LEN = [7.2, 8, 7.4, 5.8], WID = [2.1, 2.2, 2.05, 1.8];
  const st = (d, w, col) => `<path d="${d}" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  let fg = "", tip = B[0];
  for (let i = 3; i >= 0; i--) {
    const c = cu[i], a1 = rad((i - 1.5) * 5 * spread + c * 75), a2 = a1 + rad(c * 85), a3 = a2 + rad(c * 60), L = LEN[i], w = WID[i], p0 = B[i];
    const p1 = add(p0, [Math.cos(a1) * L * 0.45, Math.sin(a1) * L * 0.45]), p2 = add(p1, [Math.cos(a2) * L * 0.3, Math.sin(a2) * L * 0.3]), p3 = add(p2, [Math.cos(a3) * L * 0.25, Math.sin(a3) * L * 0.25]);
    fg += st(`M${pp(p0)} L${pp(p1)} L${pp(p2)} L${pp(p3)}`, w + 0.75, INK) + st(`M${pp(p0)} L${pp(p1)}`, w, skin) + st(`M${pp(p1)} L${pp(p2)}`, w * 0.93, skin) + st(`M${pp(p2)} L${pp(p3)}`, w * 0.84, skin);
    for (const [q, an] of [[p1, a1], [p2, a2]]) fg += st(`M${pp(add(q, [-Math.sin(an) * w * 0.4, Math.cos(an) * w * 0.4]))} Q${pp(add(q, [Math.cos(an) * 0.35, Math.sin(an) * 0.35]))} ${pp(add(q, [Math.sin(an) * w * 0.4, -Math.cos(an) * w * 0.4]))}`, 0.3, sh);
    const nq = [lerp(p2[0], p3[0], 0.72), lerp(p2[1], p3[1], 0.72)];
    fg += `<ellipse cx="${f(nq[0])}" cy="${f(nq[1])}" rx="${f(w * 0.36)}" ry="${f(w * 0.27)}" transform="rotate(${f(deg(a3))} ${f(nq[0])} ${f(nq[1])})" fill="${nail}" stroke="${sh}" stroke-width="0.2"/>`;
    fg += `<path d="M${f(p0[0] - 0.9)},${f(p0[1] - 0.8)} q1,0.8 0,1.6" stroke="${sh}" stroke-width="0.35" fill="none" stroke-linecap="round"/>`;
    if (i === 0) tip = p3;
  }
  const palm = `<path d="M-1.6,-3.6 Q4,-5.2 9.3,-4.7 Q11.2,-1 10.6,2 Q9.8,4.6 8,4.6 Q3,5 -1.6,3.6 Z" fill="${skin}" ${S6}/><path d="M2.5,-1.6 L8,-2.6 M2.5,0.4 L8.2,-0.2 M2.5,2 L7.6,2.2" stroke="${sh}" stroke-width="0.3" opacity="0.6" fill="none"/><path d="M-1.2,2.4 Q3,4 8,3.9 Q5,4.9 -1.4,3.5 Z" fill="${sh}" opacity="0.5"/>`;
  const tb = [3.2, -3.6]; let t1, t2;
  if (pinch) { const dx = tip[0] - tb[0], dy = tip[1] - 0.9 - tb[1], d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) - 0.3; t1 = add(tb, [Math.cos(a) * d * 0.56, Math.sin(a) * d * 0.56]); t2 = [tip[0] - 0.3, tip[1] - 1.5]; }
  else { const th = rad(-52 + thumb * 48); t1 = add(tb, [Math.cos(th) * 4.9, Math.sin(th) * 4.9]); t2 = add(t1, [Math.cos(th + 0.35) * 4.1, Math.sin(th + 0.35) * 4.1]); }
  const ta = Math.atan2(t2[1] - t1[1], t2[0] - t1[0]), tn = [lerp(t1[0], t2[0], 0.7), lerp(t1[1], t2[1], 0.7)];
  const th = st(`M${pp(tb)} L${pp(t1)} L${pp(t2)}`, 3.5, INK) + st(`M${pp(tb)} L${pp(t1)}`, 2.9, skin) + st(`M${pp(t1)} L${pp(t2)}`, 2.45, skin) + st(`M${pp(add(t1, [-Math.sin(ta) * 0.9, Math.cos(ta) * 0.9]))} L${pp(add(t1, [Math.sin(ta) * 0.9, -Math.cos(ta) * 0.9]))}`, 0.3, sh) +
    `<ellipse cx="${f(tn[0])}" cy="${f(tn[1])}" rx="1" ry="0.72" transform="rotate(${f(deg(ta))} ${f(tn[0])} ${f(tn[1])})" fill="${nail}" stroke="${sh}" stroke-width="0.2"/><path d="M1,-3 Q3.5,-1.5 5.5,-3.2" stroke="${sh}" stroke-width="0.3" fill="none"/>`;
  const T = (p) => { const q = rot2([p[0] * s, p[1] * s * flip], rot); return { x: x + q[0], y: y + q[1] }; };
  return { svg: `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)}) scale(${f(s)},${f(s * flip)})">${palm}${fg}${th}</g>`, tip: T(tip), pinch: T([(tip[0] + t2[0]) / 2, (tip[1] + t2[1]) / 2]) };
}

// ---------------------------------------------------------------- head (local: centre 0,0; rx 11, ry 13.5)
function eyeF(x, y, w, h, o) {
  const { look = 0, lookY = 0, open = 1, dir = 1, iris = "#2a2038", lash = 1, joy = 0 } = o, id = `yoe${UID++}`;
  if (joy > 0.5) return `<path d="M${f(x - w)},${f(y + 0.4)} Q${f(x)},${f(y - h * 1.3)} ${f(x + w)},${f(y + 0.4)}" stroke="${INK}" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
  if (open < 0.16) return `<path d="M${f(x - w)},${f(y - 0.1)} Q${f(x)},${f(y + h * 0.6)} ${f(x + w)},${f(y - 0.1)}" stroke="${INK}" stroke-width="0.8" fill="none" stroke-linecap="round"/>` + (lash ? `<path d="M${f(x + w * dir)},${f(y - 0.1)} l${f(0.9 * dir)},0.6 M${f(x + w * 0.5 * dir)},${f(y + h * 0.25)} l${f(0.5 * dir)},0.8 M${f(x)},${f(y + h * 0.32)} l0,0.8" stroke="${INK}" stroke-width="0.35" fill="none" stroke-linecap="round"/>` : "");
  const O = Math.min(1.25, open), top = y - h * (1.5 * O - 0.3), inn = x - w * dir, out = x + w * dir;
  const shape = `M${f(inn)},${f(y + h * 0.15)} Q${f(x - w * 0.2 * dir)},${f(top)} ${f(out)},${f(y - h * 0.2)} Q${f(x + w * 0.2 * dir)},${f(y + h * 0.8)} ${f(inn)},${f(y + h * 0.15)} Z`;
  const ix = x + look * w * 0.42, iy = y - h * 0.12 + lookY * h * 0.5, ir = Math.min(w * 0.5, h * 0.95);
  return `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="#f6f2ee"/><g clip-path="url(#${id})"><circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir)}" fill="${iris}"/><circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir * 0.72)}" fill="none" stroke="#5a4c78" stroke-width="${f(ir * 0.14)}" opacity="0.7"/><circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir * 0.42)}" fill="#120e1c"/><circle cx="${f(ix + ir * 0.38)}" cy="${f(iy - ir * 0.38)}" r="${f(ir * 0.26)}" fill="#fff"/><circle cx="${f(ix - ir * 0.35)}" cy="${f(iy + ir * 0.4)}" r="${f(ir * 0.12)}" fill="#cfe0ff"/><path d="M${f(inn)},${f(y - h * 0.2)} Q${f(x)},${f(top - h * 0.1)} ${f(out)},${f(y - h * 0.5)} L${f(out)},${f(top - h)} L${f(inn)},${f(top - h)} Z" fill="#3a3358" opacity="0.22"/></g>` +
    `<path d="M${f(inn)},${f(y + h * 0.15)} Q${f(x - w * 0.2 * dir)},${f(top)} ${f(out)},${f(y - h * 0.2)}" stroke="${INK}" stroke-width="${lash ? 0.85 : 0.7}" fill="none" stroke-linecap="round"/>${lash ? `<path d="M${f(out)},${f(y - h * 0.2)} l${f(0.9 * dir)},-0.55 M${f(x + w * 0.74 * dir)},${f(lerp(top, y, 0.5))} l${f(0.55 * dir)},-0.6" stroke="${INK}" stroke-width="0.4" fill="none" stroke-linecap="round"/>` : ""}<path d="M${f(x - w * 0.5 * dir)},${f(y + h * 0.55)} Q${f(x + w * 0.2 * dir)},${f(y + h * 0.85)} ${f(out)},${f(y - h * 0.1)}" stroke="${INK}" stroke-width="0.3" fill="none" opacity="0.6"/>`;
}
const KIDHAIR = ["#1d1930", "#2a2030", "#1a1a34", "#30243a"];
export function head(o = {}) {
  const { fx = 0.6, kind = "woman", open = 1, look = 0, lookY = 0, talk = 0, smile = 0, joy = 0, brow = 0, fear = 0, bun = 1, age = 0, frost = 0, stubble = 0, style = 0, blush = 0.5 } = o;
  const male = kind === "man" || kind === "old", old = kind === "old", kid = kind === "kid";
  const skin = mix(o.skin || (male ? (old ? C.skinO : C.skinM) : C.skinW), "#cfdff4", frost * 0.8), sh = mix(skin, "#6a5a9a", 0.24), hair = o.hair || (kid ? KIDHAIR[style % 4] : C.hair);
  const ex = fx * 5, sg = fx >= 0 ? 1 : -1, ey = kid ? 0.5 : -1.5, ew = kid ? 2.6 : male ? 2.6 : 3, eh = kid ? 2.4 : male ? 2 : 2.4;
  let s = "";
  if (male || kid) s += `<path d="M${f(-sg * 10.2)},-2 q${f(-sg * 3.4)},-0.5 ${f(-sg * 2.6)},3.4 q${f(sg * 0.6)},2.6 ${f(sg * 2.4)},1.6 Z" fill="${skin}" ${S6}/>`;
  s += `<path d="${headPath(0, 0, 11, 13.5, fx, kid ? 0.88 : male ? 1.08 : 1.04)}" fill="${skin}" ${S6}/>`;
  s += `<path d="M${f(-sg * 10.6)},-2 Q${f(-sg * 10)},8 ${f(-sg * 3)},13 Q${f(-sg * 7)},6 ${f(-sg * 8)},-3 Z" fill="${sh}" opacity="0.26"/>`;
  if (!male && blush > 0) s += [-1, 1].map((d) => `<ellipse cx="${f(ex + d * 6)}" cy="3.4" rx="2.4" ry="1.5" fill="#f08a8a" opacity="${op(blush * (kid ? 0.6 : 0.4) * (1 - frost))}"/>`).join("");
  if (age > 0.05) s += `<path d="M${f(ex - 3)},4.5 q-1.6,2 -1,4.4 M${f(ex + 3.4)},4.5 q1.6,2 1,4.4 M${f(ex - 7.6)},-1 l-1.6,-0.8 M${f(ex - 7.6)},0 l-1.7,0.6 M${f(ex + 7.6)},-1 l1.4,-0.8 M${f(ex - 5)},-10 q5,-1.2 10,0 M${f(ex - 4)},-11.8 q4,-1 8,0 M${f(ex - 5.6)},1.6 q1.8,1 3.6,0.2 M${f(ex + 2.4)},1.8 q1.8,0.8 3.4,-0.2" stroke="${mix(skin, "#5a3a4a", 0.55)}" stroke-width="0.4" fill="none" stroke-linecap="round" opacity="${op(age)}"/>`;
  // hair cap
  if (old) s += `<path d="M${f(-sg * 11.2)},1 Q${f(-sg * 14)},-8 ${f(-sg * 8)},-14.5 Q${f(-sg * 9.4)},-7 ${f(-sg * 9.6)},1 Z" fill="${mix("#e6e2da", "#e8f4ff", frost)}" ${S6}/><path d="M${f(sg * 10.4)},-5 q${f(sg * 1.2)},-5 ${f(-sg * 2)},-8" stroke="#e6e2da" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  else if (kid) s += [`M-12.3,1 Q-14,-20.5 0,-20 Q14,-20.5 12.3,1 Q11,-5.5 ${f(8 + fx)},-6 L${f(-8 + fx)},-6 Q-11,-5.5 -12.3,1 Z`, `M-12,-3 Q-13.5,-20 0,-19.6 Q13.5,-20 12,-3 Q6,-12 ${f(fx * 3)},-12.5 Q-6,-12 -12,-3 Z M-2,-19 q2,-9 4,0 Z`, `M-12.6,6 Q-15,-21 0,-20 Q15,-21 12.6,6 Q11.4,-3 ${f(7 + fx)},-7 Q0,-9 ${f(-7 + fx)},-7 Q-11.4,-3 -12.6,6 Z`, `M-11.6,-6 Q-12.5,-19.5 0,-19.2 Q12.5,-19.5 11.6,-6 Q6,-14 0,-14.2 Q-6,-14 -11.6,-6 Z`][style % 4].replace(/^/, `<path d="`) + `" fill="${hair}" ${S6}/>`;
  else if (male) s += `<path d="M-12,-1 Q-13.4,-19.6 ${f(fx * 2)},-19 Q13.4,-19.6 12,-1 Q9,-10 ${f(fx * 4)},-11.6 Q-9,-10 -12,-1 Z" fill="${hair}" ${S6}/><path d="M${f(-sg * 5.5)},-19.5 q${f(sg * 1)},-5.5 ${f(sg * 7)},-4 q${f(sg * 2.6)},1.2 ${f(sg * 0.6)},3.4 Z" fill="${hair}" ${S6}/><path d="M${f(-sg * 2.4)},-20.6 l${f(sg * 0.6)},-2.6" stroke="#b9a070" stroke-width="1" stroke-linecap="round"/>`;
  else {
    if (bun > 0.03) s += `<g transform="translate(${f(-fx * 6)},-20) scale(${f(bun)})"><ellipse cx="0" cy="-2" rx="7.4" ry="5.6" fill="${hair}" ${S6}/><path d="M-5,-3 Q0,-7 5,-3 M-4,-0.5 Q0,-3.4 4,-0.5" stroke="${C.hairHi}" stroke-width="0.5" fill="none" opacity="0.7"/><path d="M-10,-5 L10,-0.5" stroke="#c9a85a" stroke-width="0.9" stroke-linecap="round"/><circle cx="-10" cy="-5" r="1.5" fill="#c9413f" ${S6}/></g>`;
    s += `<path d="M-12.3,0 Q-14,-20.4 ${f(fx * 2)},-19.8 Q14,-20.4 12.3,0 Q${f(10 + fx * 2)},-9.5 ${f(fx * 5)},-12.6 Q${f(-10 + fx * 2)},-9.5 -12.3,0 Z" fill="${hair}" ${S6}/><path d="M${f(-7 + fx * 2)},-17 Q${f(fx * 2)},-13.6 ${f(6 + fx * 2)},-17 M${f(-9.6)},-11 Q-8,-15 -4,-17" stroke="${C.hairHi}" stroke-width="0.8" fill="none" stroke-linecap="round" opacity="0.75"/>`;
    if (o.fringe) s += `<path d="M${f(-9.5 + fx * 2)},-11 L${f(9.5 + fx * 2)},-11 L${f(9 + fx * 3)},-6 L${f(-9 + fx * 3)},-6 Z" fill="${hair}" ${S6}/>`;
  }
  // brows
  const bc = old ? mix("#e9e6de", "#ffffff", frost) : male ? "#241e30" : INK, bw = old ? 1.5 : male ? 1.1 : 0.6, bb = brow * 1.5 - fear * 1.2, by = ey - (male ? 4.4 : 5.2) - fear * 0.8;
  s += `<path d="M${f(ex - 7.6)},${f(by + 0.6 - bb * 0.5)} Q${f(ex - 4.8)},${f(by - 0.9)} ${f(ex - 1.9)},${f(by + bb)} M${f(ex + 1.9)},${f(by + bb)} Q${f(ex + 4.8)},${f(by - 0.9)} ${f(ex + 7.6)},${f(by + 0.6 - bb * 0.5)}" stroke="${bc}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`;
  const eo = { look, lookY, open, joy, lash: !male, iris: male ? "#2e2428" : "#241c34" };
  s += eyeF(ex - 4.7, ey, ew * (fx < -0.3 ? 0.85 : 1), eh, { ...eo, dir: -1 }) + eyeF(ex + 4.7, ey, ew * (fx > 0.3 ? 0.85 : 1), eh, { ...eo, dir: 1 });
  if (frost > 0.3 && open < 0.2) s += [-4.7, 4.7].map((d) => [0, 1, 2].map((i) => `<circle cx="${f(ex + d - 2 + i * 2)}" cy="${f(ey + 1.3)}" r="0.4" fill="#fff"/>`).join("")).join("");
  s += `<path d="M${f(ex + fx * 1.4)},${f(ey + 2.6)} q${f(fx * 2.8 + 0.5)},${kid ? 2 : 3.2} -0.5,${kid ? 2.8 : 4.1}" stroke="${mix(skin, "#5a3040", 0.55)}" stroke-width="0.5" fill="none" stroke-linecap="round"/>`;
  // mouth
  const mx = ex + fx * 0.7, my = kid ? 7 : 7.7, lips = o.lips || (male ? mix(skin, "#8a4a4a", 0.5) : mix("#c96a70", "#b9c3e6", frost)), sm = smile * 1.1 + joy * 1.3, tk = Math.max(talk, joy * 0.8, kid ? 0.25 : 0);
  const mw = male ? 2.8 : 2.4;
  if (tk > 0.1) s += `<path d="M${f(mx - mw)},${f(my - sm)} Q${f(mx)},${f(my - 0.4)} ${f(mx + mw)},${f(my - sm)} Q${f(mx)},${f(my + 1 + tk * 3.6)} ${f(mx - mw)},${f(my - sm)} Z" fill="#5a2434" stroke="${lips}" stroke-width="${male ? 0.3 : 0.7}" stroke-linejoin="round"/>` + (joy > 0.5 ? `<path d="M${f(mx - mw * 0.7)},${f(my - sm + 0.5)} Q${f(mx)},${f(my + 0.3)} ${f(mx + mw * 0.7)},${f(my - sm + 0.5)}" stroke="#fff" stroke-width="0.7" fill="none"/>` : "");
  else if (male) s += `<path d="M${f(mx - mw)},${f(my - sm + fear * 0.6)} Q${f(mx)},${f(my + 0.7 - fear)} ${f(mx + mw)},${f(my - sm + fear * 0.6)}" stroke="#6a3440" stroke-width="0.75" fill="none" stroke-linecap="round"/>`;
  else s += `<path d="M${f(mx - mw)},${f(my - sm)} Q${f(mx - 1.1)},${f(my - 1.1)} ${f(mx)},${f(my - 0.5)} Q${f(mx + 1.1)},${f(my - 1.1)} ${f(mx + mw)},${f(my - sm)} Q${f(mx)},${f(my + 2)} ${f(mx - mw)},${f(my - sm)} Z" fill="${lips}"/><path d="M${f(mx - mw)},${f(my - sm)} Q${f(mx)},${f(my + 0.5)} ${f(mx + mw)},${f(my - sm)}" stroke="${mix(lips, INK, 0.5)}" stroke-width="0.35" fill="none"/>`;
  if (stubble > 0) for (let i = 0; i < 46; i++) { const a = hash(i * 1.7) * Math.PI, r = 0.45 + hash(i * 3.1) * 0.55, px = mx + Math.cos(a) * 7.4 * r, py = 4.6 + Math.sin(a) * 8.4 * r; if (Math.hypot(px - mx, py - my) > 2.4) s += `<circle cx="${f(px)}" cy="${f(py)}" r="0.26" fill="#3a3450" opacity="${op(stubble * 0.75)}"/>`; }
  if (old) {
    const bcol = mix("#e9e5db", "#e6f5ff", frost), bs = mix("#b9b3a8", "#9fc4ee", frost);
    s += `<path d="M-9.8,2.5 Q-13,17 ${f(-5 + fx * 3)},27 Q${f(fx * 6)},33 ${f(7 + fx * 3)},26 Q13.5,16 ${f(9.8 + fx)},2.5 Q${f(ex + 6)},7.4 ${f(mx + 3.4)},5.6 Q${f(mx)},4.4 ${f(mx - 3.4)},5.6 Q${f(ex - 6)},7.4 -9.8,2.5 Z" fill="${bcol}" ${S6}/>`;
    for (let i = 0; i < 9; i++) { const u = i / 8, x0 = lerp(-8, 9, u) + fx * 2; s += `<path d="M${f(x0)},${f(8 + Math.abs(u - 0.5) * 2)} Q${f(x0 + jit(i, 1.5))},${f(17)} ${f(lerp(-4, 6, u) + fx * 4)},${f(25 + jit(i * 3, 2.5))}" stroke="${bs}" stroke-width="0.4" fill="none" stroke-linecap="round"/>`; }
    s += `<path d="M${f(mx - 5)},${f(my - 0.6)} Q${f(mx - 2)},${f(my - 3.4)} ${f(mx)},${f(my - 1.9)} Q${f(mx + 2)},${f(my - 3.4)} ${f(mx + 5)},${f(my - 0.6)} Q${f(mx + 2)},${f(my - 0.4)} ${f(mx)},${f(my - 0.9)} Q${f(mx - 2)},${f(my - 0.4)} ${f(mx - 5)},${f(my - 0.6)} Z" fill="${bcol}" ${S6}/><path d="M${f(mx - 1.6)},${f(my + 0.4)} q1.6,${f(0.8 + talk * 2)} 3.2,0" stroke="#6a3440" stroke-width="0.7" fill="none" stroke-linecap="round"/>`;
    if (frost > 0.02) {
      for (let i = 0; i < 44; i++) { const px = jit(i * 2.3, 9.5) + fx * 3, py = 5 + hash(i * 4.7) * 23, d = Math.hypot(px - mx, py - my) / 24; if (d < frost * 1.15 && Math.abs(px - fx * 3) < 11 - (py - 5) * 0.28) s += star(px, py, 0.7 + hash(i * 9.1) * 1.1, 0.95, i % 4 ? "#ffffff" : "#9fd0ff"); }
      const ic = clamp((frost - 0.45) / 0.55); if (ic > 0) for (let i = 0; i < 7; i++) { const u = i / 6, bx = lerp(-7, 9, u) + fx * 3, byy = 26 - Math.abs(u - 0.5) * 12 + (u > 0.3 && u < 0.7 ? 3 : 0), L = ic * (4 + hash(i * 6) * 4.5); s += `<path d="M${f(bx - 0.9)},${f(byy - 1)} L${f(bx + jit(i, 0.5))},${f(byy + L)} L${f(bx + 0.9)},${f(byy - 1)} Z" fill="#e9f6ff" stroke="#8fbfee" stroke-width="0.25"/>`; }
    }
  }
  return s;
}

// ---------------------------------------------------------------- the rig
export const POSE = {
  stand: { hip: [0, -86], col: [2, -136], hd: [4, -152], tilt: 0, kN: [0, -44], fN: [-3, 0], kF: [4, -44], fF: [6, 0], wN: [11, -92], wF: [14, -91] },
  kneel: { hip: [-8, -31], col: [-2, -80], hd: [0, -96], tilt: 0, kN: [26, -10], fN: [-24, -7], kF: [30, -12], fF: [-19, -8], wN: [15, -42], wF: [20, -44] },
  over: { hip: [-12, -34], col: [27, -62], hd: [45, -63], tilt: 52, kN: [24, -10], fN: [-30, -7], kF: [28, -12], fF: [-25, -8], wN: [35, -5], wF: [63, -8] },
  crawl: { hip: [-34, -40], col: [15, -38], hd: [32, -47], tilt: 8, kN: [-30, -9], fN: [-78, -6], kF: [-13, -9], fF: [-62, -6], wN: [45, -4], wF: [13, -4] },
  sit: { hip: [0, -24], col: [3, -72], hd: [5, -88], tilt: 0, kN: [30, -11], fN: [9, -5], kF: [27, -25], fF: [36, -3], wN: [25, -27], wF: [28, -34] },
  chop: { hip: [0, -84], col: [9, -132], hd: [14, -147], tilt: 8, kN: [-9, -43], fN: [-17, 0], kF: [14, -44], fF: [21, 0], wN: [30, -150], wF: [34, -150] },
  walk: { hip: [0, -85], col: [3, -135], hd: [5, -151], tilt: 0, kN: [6, -44], fN: [12, 0], kF: [-4, -43], fF: [-14, -1], wN: [-6, -88], wF: [12, -92] },
};
function ik(a, b, l1, l2, bend) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(0.01, Math.hypot(dx, dy)), D = Math.min(d, l1 + l2 - 0.2), k = D / d, a0 = Math.atan2(dy, dx);
  const c = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D))));
  return { el: [a[0] + Math.cos(a0 + c * bend) * l1, a[1] + Math.sin(a0 + c * bend) * l1], wr: [a[0] + dx * k, a[1] + dy * k] };
}
const mark = (x, y, tr, r = 1.5) => tr < 0.5 ? `<path d="M${f(x - r)},${f(y)} L${f(x + r)},${f(y)} M${f(x)},${f(y - r)} L${f(x)},${f(y + r)}" stroke="#dfe8fa" stroke-width="0.5" opacity="${op((1 - 2 * tr) * 0.8)}" fill="none"/>` : star(x, y, r * 1.3, (2 * tr - 1) * 0.75, "#8fbff0");
export function figure(st, t = 0) {
  const { x = 540, y = 1400, k = 5, flip = 1, kind = "yuki", pose = "stand", tr = 0, age = 0, hold = null, melt = 0, frost = 0 } = st;
  const P0 = typeof pose === "object" ? pose : POSE[pose] || POSE.stand, yk = kind === "yuki", man = kind === "man", br = st.breathe === 0 ? 0 : Math.sin(t * 1.5 + (st.seed || 0)) * 0.8;
  const lean = (st.lean || 0) + age * 14, hip = P0.hip.slice(), col = [P0.col[0] + lean, P0.col[1] - br + age * 12], hd = [P0.hd[0] + lean * 1.5, P0.hd[1] - br * 1.3 + age * 17];
  let kN = P0.kN, fN = P0.fN, kF = P0.kF, fF = P0.fF;
  if (pose === "walk") { const ph = st.walk || 0, sN = Math.sin(ph), sF = -sN; fN = [sN * 16, -Math.max(0, Math.cos(ph)) * 5]; fF = [sF * 16, -Math.max(0, -Math.cos(ph)) * 5]; kN = [sN * 9 + 4, -44]; kF = [sF * 9 + 4, -44]; hip[1] += Math.abs(sN) * 1.5 - 1.5; }
  const tilt = P0.tilt + (st.tilt || 0), fx = st.fx ?? 0.6;
  // colours
  const skin = st.skin || (yk ? mix(C.skinW, C.skinP, tr) : man ? C.skinM : mix(C.skinW, C.skinO, age)), hairC = yk ? C.hair : man ? "#201a2c" : mix("#241c2c", "#c9c6c8", age);
  const cl = st.colors || {}, kim = yk ? mix(C.indigo, C.white, tr) : cl.kim || (man ? "#5f7096" : "#8a6a5a"), kimS = yk ? mix(C.indigoS, C.whiteS, tr) : cl.kimS || mix(kim, "#2a2a55", 0.3);
  const obi = yk ? mix("#b8523f", "#d8e6fb", tr) : cl.obi || (man ? "#8a7a55" : "#4a5a7a"), jub = yk ? mix("#f6efe6", "#bcd3f5", tr) : "#efe6d6", kimF = mix(kim, "#e2f1ff", frost * 0.75);
  // arms
  const shN = add(col, [-6, 3.5]), shF = add(col, [7, 3.5]);
  let wN = st.wN || P0.wN, wF = st.wF || P0.wF, axe = "";
  if (pose === "chop") { const u = ease(st.swing ?? 0), th = rad(lerp(-78, 52, u)), ha = rad(lerp(-112, 38, u)); wN = add(add(col, [4, 8]), [Math.cos(th) * 36, Math.sin(th) * 36]); wF = add(wN, [Math.cos(ha) * 13, Math.sin(ha) * 13]); const e0 = add(wN, [-Math.cos(ha) * 9, -Math.sin(ha) * 9]), e1 = add(wN, [Math.cos(ha) * 58, Math.sin(ha) * 58]); axe = `${lim([e0, e1], 2.6, "#a07a4a")}<g transform="translate(${pp(e1)}) rotate(${f(deg(ha))})"><path d="M-5,-2 L4,-2.6 L5,9 Q0,13 -6,12 Q-3,5 -5,-2 Z" fill="#9aa7c0" ${S6}/><path d="M-5.4,10.4 Q0,11.6 4.8,8" stroke="#eef4ff" stroke-width="0.8" fill="none"/></g>`; }
  const aN = ik(shN, wN, 26, 24, st.bendN ?? 1), aF = ik(shF, wF, 26, 24, st.bendF ?? 1);
  const sway = Math.sin(t * 1.3 + 1) * (1.5 + (st.hairLift || 0) * 3);
  const arm = (a, sh, near) => {
    const fa = Math.atan2(a.wr[1] - a.el[1], a.wr[0] - a.el[0]), hr = deg(fa) + ((near ? st.hrN : st.hrF) || 0), hp = (near ? st.handN : st.handF) || (hold && near ? (hold === "sew" ? "pinch" : "fist") : "relaxed");
    const up = Math.sin(fa) > 0.5 ? -1 : 1, hh = hand({ x: a.wr[0], y: a.wr[1], rot: hr, s: man ? 1.05 : 0.95, flip: (near ? st.hfN : st.hfF) ?? up, pose: hp, skin: mix(skin, "#cfe4ff", frost * 0.5) });
    const cuff = add(a.wr, [-Math.cos(fa) * 2.4, -Math.sin(fa) * 2.4]), c = near ? kimF : kimS;
    let s = hh.svg; const dP = "M" + [sh, a.el, cuff].map(pp).join(" L"), aw = man ? 8.6 : 10, sp = (w, col) => `<path d="${dP}" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    if (man) s += sp(aw + 1.2, INK) + sp(aw, c);
    else {
      const drop = (st.sleeve ?? 30) - age * 6, b0 = [lerp(sh[0], a.el[0], 0.3), lerp(sh[1], a.el[1], 0.3) + 3], lo = Math.max(b0[1], a.el[1], cuff[1]);
      const e1 = [cuff[0] + sway + 1, Math.min(cuff[1] + drop * 0.95, -1.5)], e0 = [Math.min(b0[0], a.el[0]) - 2 + sway * 0.7, Math.min(lo + drop * 0.8, -1.5)];
      const bag = `M${pp(b0)} L${pp(a.el)} L${pp(cuff)} Q${f(cuff[0] + 3 + sway * 0.5)},${f((cuff[1] + e1[1]) / 2)} ${pp(e1)} Q${f((e0[0] + e1[0]) / 2)},${f(Math.max(e0[1], e1[1]) + 3.5)} ${pp(e0)} Q${f(e0[0] - 2.5)},${f((e0[1] + b0[1]) / 2)} ${pp(b0)} Z`;
      const fold = (u) => { const q = [lerp(a.el[0], cuff[0], u), lerp(a.el[1], cuff[1], u) + 4], bt = lerp(e0[1], e1[1], u); return `M${pp(q)} Q${f(q[0] - 2 + sway * 0.4)},${f((q[1] + bt) / 2)} ${f(q[0] + sway * 0.7 - 1)},${f(lerp(q[1], bt, 0.82))}`; };
      s += sp(aw + 1.2, INK) + `<path d="${bag}" fill="${c}" ${S6}/>` + sp(aw, c) + `<path d="${bag}" fill="${c}"/><path d="M${pp(e0)} Q${f((e0[0] + e1[0]) / 2)},${f(Math.max(e0[1], e1[1]) + 3.5)} ${pp(e1)} L${f(e1[0] - 1)},${f(e1[1] - 4)} Q${f((e0[0] + e1[0]) / 2)},${f(Math.max(e0[1], e1[1]) - 1.5)} ${f(e0[0] + 1)},${f(e0[1] - 4)} Z" fill="${mix(c, "#2a2a60", 0.22)}"/><path d="${fold(0.2)} ${fold(0.55)} ${fold(0.85)}" stroke="${mix(c, INK, 0.35)}" stroke-width="0.55" fill="none" stroke-linecap="round"/><path d="M${pp(cuff)} Q${f(cuff[0] + 3 + sway * 0.5)},${f((cuff[1] + e1[1]) / 2)} ${f(lerp(cuff[0], e1[0], 0.8))},${f(lerp(cuff[1], e1[1], 0.8))}" stroke="${jub}" stroke-width="1.1" fill="none" stroke-linecap="round"/>${yk ? mark((e0[0] + e1[0]) / 2, lerp(lo, Math.max(e0[1], e1[1]), 0.6), tr) : ""}`;
    }
    s += `<path d="M${pp(add(cuff, [Math.sin(fa) * 4.6, -Math.cos(fa) * 4.6]))} L${pp(add(cuff, [-Math.sin(fa) * 4.6, Math.cos(fa) * 4.6]))}" stroke="${jub}" stroke-width="1.3" stroke-linecap="round"/>`;
    return { svg: s, h: hh };
  };
  const AF = arm(aF, shF, 0), AN = arm(aN, shN, 1);
  // legs / skirt
  let lower = "", feet = "";
  if (man) {
    const tro = cl.tro || "#3d4c74", leg = (kk, ff, c) => lim([hip, kk, ff], 9.4, c) + lim([[lerp(kk[0], ff[0], 0.35), lerp(kk[1], ff[1], 0.35)], ff], 8.4, "#cfc6a6", 0.8) + `<path d="M${f(ff[0] - 4)},${f(ff[1] - 1)} L${f(ff[0] + 9)},${f(ff[1] - 1)}" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M${f(ff[0] - 4)},${f(ff[1] - 1)} L${f(ff[0] + 9)},${f(ff[1] - 1)}" stroke="${C.straw}" stroke-width="3.2" stroke-linecap="round"/><path d="M${f(ff[0] + 1)},${f(ff[1] - 3.4)} l3,2.6 M${f(ff[0] - 2)},${f(ff[1] - 3.6)} l0.4,3" stroke="${C.strawS}" stroke-width="0.7"/>`;
    lower = leg(kF, fF, mix(tro, "#20264a", 0.3)) + leg(kN, fN, tro);
  } else if (pose === "stand" || pose === "walk") {
    const tw = 13, hw = 15 + tr * 3, sw2 = Math.sin(t * 1.1) * (1 + tr * 2.5), trail = tr * 20;
    lower = `<path d="M${f(hip[0] - tw)},${f(hip[1] - 6)} Q${f(hip[0] - tw - 2)},${f(-40)} ${f(hip[0] - hw - trail + sw2)},-1 Q${f(hip[0])},${f(1.5)} ${f(hip[0] + hw + sw2 * 0.5)},-1.5 Q${f(hip[0] + tw + 1)},-40 ${f(hip[0] + tw)},${f(hip[1] - 6)} Z" fill="${kimF}" ${S6}/><path d="M${f(hip[0] - tw)},${f(hip[1] - 6)} Q${f(hip[0] - tw - 2)},-40 ${f(hip[0] - hw - trail + sw2)},-1 L${f(hip[0] - 4 + sw2)},0 Q${f(hip[0] - 7)},-40 ${f(hip[0] - 5)},${f(hip[1] - 6)} Z" fill="${kimS}" opacity="0.8"/><path d="M${f(hip[0] + 6)},${f(hip[1])} Q${f(hip[0] + 3)},-40 ${f(hip[0] + 8 + sw2 * 0.5)},-1" stroke="${mix(kimS, INK, 0.3)}" stroke-width="0.6" fill="none"/><path d="M${f(hip[0] - hw - trail + sw2 + 2)},-4 Q${f(hip[0])},-1.5 ${f(hip[0] + hw + sw2 * 0.5 - 1)},-4.5" stroke="${jub}" stroke-width="0.9" fill="none" opacity="0.8"/>`;
    if (yk) for (let i = 0; i < 7; i++) lower += mark(hip[0] + jit(i * 3.3, 9), -12 - i * 9.5, tr);
    if (tr < 0.6 || !yk) feet = `<path d="M${f(hip[0] + 5)},-3.2 q7,-1.6 11,1.4 l0,1.8 l-11,0 Z" fill="#f4f1ea" ${S6} opacity="${op(yk ? 1 - tr * 1.6 : 1)}"/><path d="M${f(hip[0] + 3)},0.4 l15,0" stroke="${C.strawS}" stroke-width="1.6" stroke-linecap="round" opacity="${op(yk ? 1 - tr * 1.6 : 1)}"/>`;
  } else {
    const px0 = Math.min(fN[0], fF[0]) - 22 - tr * 10, px1 = Math.min(fN[0], fF[0]) + 14;
    lower = (pose === "sit" ? "" : `<path d="M${f(px0)},1 Q${f(px0 + 2)},-5 ${f(px0 + 11)},-8.5 Q${f(px1 - 8)},-17 ${f(px1)},-5 L${f(px1 + 5)},1 Q${f((px0 + px1) / 2)},2.4 ${f(px0)},1 Z" fill="${kimS}" ${S6}/><path d="M${f(px0 + 6)},0 Q${f(px0 + 12)},-5 ${f(px0 + 20)},-9 M${f(px0 + 15)},0.4 Q${f(px0 + 20)},-5 ${f(px0 + 29)},-10" stroke="${mix(kimS, INK, 0.3)}" stroke-width="0.5" fill="none"/>`) + lim([hip, kF, fF], 20, kimS) + lim([hip, kN, fN], 23, kimF) + `<path d="M${pp(add(hip, [4, 4]))} Q${pp([(hip[0] + kN[0]) / 2, (hip[1] + kN[1]) / 2 + 5])} ${pp(add(kN, [-3, 3]))}" stroke="${mix(kimS, INK, 0.25)}" stroke-width="0.6" fill="none"/>`;
    if (yk) lower += mark(lerp(hip[0], kN[0], 0.35), lerp(hip[1], kN[1], 0.35) - 3, tr) + mark(lerp(hip[0], kN[0], 0.75), lerp(hip[1], kN[1], 0.75) + 2, tr) + mark(lerp(kN[0], fN[0], 0.7), lerp(kN[1], fN[1], 0.7), tr);
    if (pose !== "sit" && !(yk && tr > 0.5)) feet = `<path d="M${f(fN[0] - 9)},${f(fN[1] + 5)} q-7,-1 -9,-6 q6,-2 11,0 Z" fill="${yk ? mix("#f4f1ea", C.skinP, tr) : "#f4f1ea"}" ${S6}/>`;
  }
  // torso (local frame: origin at the collar, +y toward the hip)
  const A = Math.atan2(hip[1] - col[1], hip[0] - col[0]), TL = Math.hypot(hip[0] - col[0], hip[1] - col[1]), hw = man ? 13.5 : 12.4;
  let torso = `<path d="M${-hw},1 Q${-hw - 1},-3 ${-hw + 5},-4 L${hw - 5},-4 Q${hw + 1},-3 ${hw},1 Q${hw + 1.8},${f(TL * 0.5)} ${hw - 1},${f(TL + (man ? 12 : 6))} L${-hw + 1},${f(TL + (man ? 12 : 6))} Q${-hw - 3.2},${f(TL * 0.5)} ${-hw},1 Z" fill="${kimF}" ${S6}/><path d="M${-hw},1 L${-hw + 0.6},${f(TL + (man ? 12 : 6))} L${-hw + 6},${f(TL + (man ? 12 : 6))} Q${-hw + 4},${f(TL * 0.5)} ${-hw + 5},-3 Z" fill="${kimS}" opacity="0.75"/>`;
  torso += `<path d="M-5.4,-4.4 L3,${man ? 19 : 16} L8.6,-4.4 L5.6,-4.6 L3,6 L-2.6,-4.6 Z" fill="${jub}" ${S6}/><path d="M-6.6,-4.4 L3,${man ? 22 : 18} L${f(hw - 2)},${f(TL * 0.55)} M9.8,-4.4 L3,${man ? 22 : 18}" stroke="${mix(kimS, INK, 0.35)}" stroke-width="0.7" fill="none"/><path d="M-3,-4.6 L3,7 L6,-4.6 Z" fill="${skin}"/><path d="M-4.3,-4.6 L3,10.5 L7.3,-4.6" stroke="${yk ? mix("#c9413f", "#8fb6ec", tr) : man ? "#3a4266" : "#b85a4a"}" stroke-width="0.7" fill="none"/><path d="M${f(-hw + 3)},6 Q${f(-hw + 5)},${f(TL * 0.2)} ${f(-hw + 2.5)},${f(TL * 0.36)} M${f(hw - 3)},8 Q${f(hw - 5)},${f(TL * 0.22)} ${f(hw - 2.5)},${f(TL * 0.38)}" stroke="${mix(kimS, INK, 0.3)}" stroke-width="0.5" fill="none" stroke-linecap="round"/>`;
  if (man) torso += `<path d="M${-hw + 0.3},${f(TL - 5)} L${hw - 0.3},${f(TL - 5)} L${hw - 0.3},${f(TL - 1)} L${-hw + 0.3},${f(TL - 1)} Z" fill="${obi}" ${S6}/><path d="M5,${f(TL - 3)} q4,5 2,10 M5,${f(TL - 3)} q-2,6 -5,8" stroke="${obi}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  else {
    const oy = TL * 0.44, ohh = yk ? 12 : 11, oD = mix(obi, INK, 0.2);
    torso += `<path d="M${f(-hw - 1)},${f(oy + 1)} q-8,-4 -9.5,2.2 q-1.4,5.6 2,8.4 q4.4,2.2 7.5,-1.4 Z" fill="${oD}" ${S6}/><path d="M${f(-hw - 6.5)},${f(oy + 9)} q-3.4,7 -1.4,13.5 l4.2,-1.2 q-1.2,-6 1.2,-11 Z" fill="${oD}" ${S6}/><path d="M${f(-hw - 7.5)},${f(oy + 3)} q3,2 5.5,0.4" stroke="${mix(obi, "#ffffff", 0.4)}" stroke-width="0.4" fill="none"/>`;
    torso += `<path d="M${f(-hw - 0.7)},${f(oy)} Q0,${f(oy + 2)} ${f(hw + 0.9)},${f(oy)} L${f(hw + 1.2)},${f(oy + ohh)} Q0,${f(oy + ohh + 2)} ${f(-hw - 1.2)},${f(oy + ohh)} Z" fill="${obi}" ${S6}/><path d="M${f(-hw - 0.9)},${f(oy + ohh * 0.5)} Q0,${f(oy + ohh * 0.5 + 2)} ${f(hw + 1)},${f(oy + ohh * 0.5)}" stroke="${yk ? mix("#f0d79a", "#ffffff", tr) : "#d9c9a0"}" stroke-width="1.1" fill="none"/><circle cx="${f(hw - 5)}" cy="${f(oy + ohh * 0.5 + 1.2)}" r="1.3" fill="${yk ? mix("#f0d79a", "#ffffff", tr) : "#d9c9a0"}" ${S6}/><path d="M${f(-hw + 1)},${f(oy + 2.6)} Q0,${f(oy + 4.6)} ${f(hw - 1)},${f(oy + 2.6)} M${f(-hw + 1)},${f(oy + ohh - 2.4)} Q0,${f(oy + ohh - 0.4)} ${f(hw - 1)},${f(oy + ohh - 2.4)}" stroke="${mix(obi, "#ffffff", 0.35)}" stroke-width="0.35" stroke-dasharray="1.2 1.2" fill="none"/>`;
    if (yk) torso += mark(-6, oy - 9, tr) + mark(7, oy - 5, tr, 1.2) + mark(-4, oy + ohh + 6, tr);
  }
  if (frost > 0.02) { const fy = TL + 6 - frost * (TL + 8); torso += `<g opacity="0.95">${[-8, -3, 3, 8].map((fxx, i) => fern(fxx, TL + 8, -Math.PI / 2 + jit(i, 0.3), (TL + 8 - fy) * (0.75 + hash(i) * 0.3), 30 + i, 1, 0.6, "#ffffff")).join("")}</g>`; }
  if (st.mino) { let m = ""; for (let j = 2; j >= 0; j--) { const y1 = 16 + j * 15, w2 = 17 + j * 4.5; let d = `M${-w2 + 3},${f(-5 + j * 9)} L${w2 - 3},${f(-5 + j * 9)} L${w2},${y1 - 3}`; for (let i = 0; i <= 12; i++) d += ` L${f(w2 - i * w2 / 6)},${f(y1 + (i % 2 ? 4 : 0) + jit(i + j * 7, 1.2))}`; m += `<path d="${d} L${-w2},${y1 - 3} Z" fill="${j % 2 ? C.straw : mix(C.straw, C.strawS, 0.35)}" ${S6}/>`; for (let i = 0; i < 15; i++) { const sx = -w2 + 2 + i * (w2 * 2 - 4) / 14; m += `<path d="M${f(sx * 0.82)},${f(-3 + j * 9)} L${f(sx + jit(i + j, 0.8))},${f(y1 + 1)}" stroke="${C.strawS}" stroke-width="0.35" opacity="0.8"/>`; } } torso += m + `<path d="M-9,-4 Q0,2 10,-4" stroke="#7a6038" stroke-width="1.2" fill="none"/>` + (st.snowOn ? `<path d="M-14,-5 Q-6,-9 0,-6 Q8,-9 14,-5 Q6,-3 0,-3.6 Q-8,-2.4 -14,-5 Z" fill="${C.snow}"/>` : ""); }
  const torsoG = `<g transform="translate(${pp(col)}) rotate(${f(deg(A) - 90)})">${torso}</g>`;
  // head + hair
  const hk = st.young ? 0.96 : 1, nk = mix(skin, "#6a5a9a", 0.14), neck = attachedNeck({ base: { x: col[0] + 1, y: col[1] - 1 }, head: { x: hd[0], y: hd[1] }, rot: tilt, scale: st.young ? 0.96 : 1, jaw: 9, wTop: 3.1, wBot: 3.6, skin: nk, skinS: mix(nk, INK, 0.4), lw: 0.6 });
  const headG = `<g transform="translate(${pp(hd)}) rotate(${f(tilt)}) scale(${hk})">${head({ fx, kind: man ? "man" : "woman", skin, hair: hairC, open: st.open ?? (1 - Math.max(0, 1 - Math.abs(((t + (st.seed || 0) * 0.37) % 3.7) - 3.4) / 0.08)), look: st.look ?? 0.3, lookY: st.lookY ?? 0, talk: st.talk || 0, smile: st.smile ?? (yk ? 0.25 * (1 - tr) : 0.1), joy: st.joy || 0, brow: st.brow ?? (yk ? tr * 0.25 : 0), fear: st.fear || 0, bun: yk ? 1 - clamp(tr * 1.6) : 1, age, frost: frost * 0.5, stubble: man ? (st.stubble ?? age) : 0, fringe: st.young, blush: yk ? 0.6 * (1 - tr) : 0.4 })}</g>`;
  let hairB = "", hairFr = "";
  const grow = yk ? clamp((tr - 0.25) / 0.6) : 0;
  if (grow > 0) {
    const lift = st.hairLift ?? 0.12, N = 15, Lh = (st.hairLen ?? 150) * grow, tent = tilt > 30, S0 = (u) => add(hd, rot2([lerp(-12.6, 11, u) * hk, lerp(-2, -9, Math.sin(u * Math.PI)) - 2], tilt));
    if (tent) { const p0 = S0(0), p1 = S0(1), yb = Math.min(-1, p0[1] + Lh * 0.9); hairB += `<path d="M${pp(p0)} L${pp(p1)} Q${f(p1[0] + 5)},${f((p1[1] + yb) / 2)} ${f(p1[0] + 3)},${f(yb)} L${f(p0[0] - 5)},${f(yb)} Q${f(p0[0] - 6)},${f((p0[1] + yb) / 2)} ${pp(p0)} Z" fill="${C.hair}"/>`; }
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), s0 = S0(u), sw = Math.sin(t * 1.6 + i * 0.8) * (2 + lift * 8) + Math.sin(t * 0.7 + i * 2.1) * 1.6, wisp = i % 4 === 1;
      const L = Lh * (0.86 + hash(i * 3.7) * 0.18); let e = [s0[0] + (tent ? 2 + jit(i * 5.1, 5) : -3 + jit(i * 5.1, 3)) + sw * 0.6, s0[1] + L];
      if (e[1] > -1) { const ex2 = e[1] + 1; e = [e[0] - (tent ? jit(i * 8.3, 7) : ex2 * (0.5 + hash(i) * 0.25) + 2), -1 - hash(i * 7) * 2]; }
      const lf = Math.min(1.1, lift * (0.35 + hash(i * 2.9) * 0.5) * (wisp ? 2.6 : tent ? 0.15 : 1));
      e = [e[0] - lf * (26 + 40 * (1 - u)) + sw * lf * 2, e[1] - lf * L * 0.5 - lf * 5 * Math.sin(t * 1.2 + i)];
      const c = [s0[0] - 2 - lf * 5 + sw * 0.3, lerp(s0[1], e[1], 0.5) + L * 0.3 * lf + 5], w = (wisp ? 1.6 : tent ? 4.6 : 3.4) + hash(i * 1.9) * 1.4;
      const p = `<path d="M${f(s0[0] - w)},${f(s0[1])} Q${f(c[0] - w * 0.8)},${f(c[1])} ${pp(e)} Q${f(c[0] + w * 0.8)},${f(c[1])} ${f(s0[0] + w)},${f(s0[1])} Z" fill="${C.hair}" stroke="${INK}" stroke-width="0.4"/>` + (i % 3 === 1 ? `<path d="M${pp(s0)} Q${pp(c)} ${pp(e)}" stroke="${C.hairHi}" stroke-width="0.5" fill="none" opacity="0.6"/>` : "");
      if (i < 2 && !tent) hairFr += p; else hairB += p;
    }
  }
  // held things (after the near hand)
  let held = "";
  const hN = AN.h.pinch, hNl = aN.wr;
  if (hold === "umbrella") { const tp = add(hNl, [5, -66]); held = lim([add(hNl, [-1, 8]), tp], 1.6, "#6a4a2c") + `<g transform="translate(${pp(tp)})"><path d="M-50,17 Q-30,-16 0,-21 Q30,-16 50,17 Q25,7 0,9 Q-25,7 -50,17 Z" fill="#d6ad62" ${S6}/><path d="M0,-21 L-50,17 M0,-21 L-26,9 M0,-21 L0,9 M0,-21 L26,9 M0,-21 L50,17" stroke="#8a6534" stroke-width="0.6"/><path d="M-44,10 Q-22,2 0,3 Q22,2 44,10" stroke="#8a2f2a" stroke-width="2" fill="none"/><path d="M-34,-3 Q-18,-19 0,-22.6 Q18,-19 34,-3 Q16,-13 0,-15 Q-16,-13 -34,-3 Z" fill="${C.snow}" stroke="${C.snowS}" stroke-width="0.4"/><circle cx="0" cy="-22" r="1.6" fill="#5a3a20"/></g>`; }
  if (hold === "cane") held = lim([add(hNl, [-2, -8]), [hNl[0] + 6, 0]], 2, "#7a5a3a");
  if (hold === "sew") { const pl = [(hN.x - x) / (k * flip), (hN.y - y) / k]; held = `<path d="M${f(pl[0] + 2)},${f(pl[1] - 5)} L${f(pl[0] - 2.4)},${f(pl[1] + 5)}" stroke="#eef2f8" stroke-width="0.5" stroke-linecap="round"/><path d="M${f(pl[0] + 2)},${f(pl[1] - 5)} Q${f(pl[0] + 9)},${f(pl[1] - 12)} ${f(pl[0] + 4)},${f(pl[1] + 9)}" stroke="#c9413f" stroke-width="0.3" fill="none"/>`; }
  const cloth = hold === "sew" ? `<path d="M${f(wF[0] - 12)},${f(wF[1] + 2)} Q${f(wF[0])},${f(wF[1] - 4)} ${f(wF[0] + 12)},${f(wF[1] + 3)} Q${f(wF[0] + 16)},${f(wF[1] + 16)} ${f(wF[0] + 8)},${f(wF[1] + 24)} Q${f(wF[0] - 4)},${f(wF[1] + 20)} ${f(wF[0] - 15)},${f(wF[1] + 22)} Z" fill="#e8dcc4" ${S6}/><path d="M${f(wF[0] - 9)},${f(wF[1] + 8)} l20,2 M${f(wF[0] - 10)},${f(wF[1] + 14)} l20,2" stroke="#33508c" stroke-width="0.5" stroke-dasharray="1.6 1.2"/>` : "";
  const TS = (p) => ({ x: x + p[0] * k * flip, y: y + p[1] * k });
  const id = `yom${UID++}`, mk = melt > 0.01 ? `<defs><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="-175" x2="0" y2="5"><stop offset="${op(1 - melt * 1.25)}" stop-color="#fff"/><stop offset="${op(1.35 - melt * 1.25)}" stop-color="#000"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="-260" y="-320" width="520" height="340"><rect x="-260" y="-320" width="520" height="340" fill="url(#${id}g)"/></mask></defs>` : "";
  const carry = st.baby ? baby({ x: wN[0] - 9, y: wN[1] - 8, k: 1, rot: st.baby.rot ?? 25, flower: st.baby.flower || 0 }, t).svg : "";
  const body = `${hairB}${AF.svg}${lower}${feet}${cloth}${torsoG}${neck}${headG}${hairFr}${carry}${AN.svg}${axe}${held}`;
  const shadowE = st.noShadow ? "" : `<ellipse cx="${f(hip[0] + 4)}" cy="1" rx="${pose === "stand" || pose === "walk" || pose === "chop" ? 24 : 44}" ry="5" fill="url(#yo-shadow)" opacity="${op(1 - melt)}"/>`;
  const TF = `transform="translate(${n(x)},${n(y)}) scale(${f(k * flip)},${f(k)})"`, svg = `<g ${TF}>${shadowE}</g>` + litW(st.lit, `<g ${TF}>${mk}<g ${melt > 0.01 ? `mask="url(#${id})"` : ""}>${body}</g></g>`) + (melt > 0.01 ? mist(x, y - (1 - melt) * 150 * k * 0.5 - 20 * k, 30 * k * (0.5 + melt), t, melt, 7) : "");
  const mth = add(hd, rot2([fx * 5.6 + 2, 7.7], tilt));
  return { svg, head: TS(hd), mouth: TS(mth), handN: TS(aN.wr), handF: TS(aF.wr), tipN: AN.h.tip && { x: x + AN.h.tip.x * k * flip, y: y + AN.h.tip.y * k }, top: TS(add(hd, [0, -16])), col: TS(col) };
}
export const yuki = (st, t) => figure({ kind: "yuki", tr: 1, hairLift: 0.2, look: 0.5, ...st }, t);
export const oyuki = (st, t) => figure({ kind: "yuki", tr: 0, ...st }, t);
export const daughter = (st, t) => figure({ kind: "yuki", tr: 1, young: 1, hairLift: 0.1, hairLen: 118, smile: 0.5, ...st }, t);
export const minokichi = (st, t) => figure({ kind: "man", age: 0, stubble: st.age ? 0.9 : 0, ...st, colors: st.age ? { kim: "#6a6f8c", tro: "#444a6a", obi: "#7a5a44" } : undefined }, t);
export const villager = (st, t) => figure({ kind: "woman", hold: (st.age || 0) > 0.5 ? "cane" : null, wN: (st.age || 0) > 0.5 ? [26, -78] : undefined, ...st }, t);

// ---------------------------------------------------------------- sleepers
const QUILT = ["#7a4a52", "#49608f", "#b08a4c", "#5d7a6a", "#8f5a3c", "#d8cbb0"];
export function sleeper(st, t = 0) {
  const { x = 540, y = 1400, k = 6, flip = 1, kind = "old", frost = 0, tuck = 0 } = st, old = kind === "old", b = Math.sin(t * 1.25 + (st.seed || 0)) * 1.4 * (1 - frost), q = st.quilt || (old ? ["#6a5a7a", "#8a6a5a", "#4f6390", "#a08a5c"] : ["#49608f", "#7a4a52", "#5d7a6a", "#b08a4c"]);
  const id = `yoq${UID++}`, top = (xx) => -6 - Math.sin(clamp((xx - 10) / 165) * Math.PI) ** 0.6 * (24 + b) + (xx > 110 ? (xx - 110) * 0.06 : 0);
  const qp = `M11,0 L10,-7 Q15,${f(-25 - b)} 40,${f(-29 - b)} Q84,${f(-33 - b)} 124,-24 Q156,-18 170,-8 L174,0 Z`;
  let s = `<path d="M-30,0 L190,0 L196,5 L-36,5 Z" fill="${C.straw}" ${S6}/>${Array.from({ length: 22 }, (_, i) => `<path d="M${-30 + i * 10.4},0.6 l-2,4" stroke="${C.strawS}" stroke-width="0.5"/>`).join("")}`;
  s += `<path d="M-15,-1 Q-17,-8 -10,-8.4 L9,-8.4 Q14,-8 13,-1 Z" fill="${mix(C.straw, "#8a6a4a", 0.4)}" ${S6}/><path d="M-12,-6 L10,-6 M-12,-3.4 L10,-3.4" stroke="${C.strawS}" stroke-width="0.4"/>`;
  s += lim([[3, -11], [20, -10]], 6, mix(old ? C.skinO : C.skinM, "#cfdff4", frost * 0.8), 1) + `<path d="M8,-2 L12,-16 L24,-20 L26,-2 Z" fill="${old ? "#8f8a9a" : "#5f7096"}" ${S6}/><path d="M12,-16 L20,-6" stroke="#efe6d6" stroke-width="1.6"/>`;
  s += `<clipPath id="${id}"><path d="${qp}"/></clipPath><path d="${qp}" fill="${q[0]}" ${S6}/><g clip-path="url(#${id})">`;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { const x0 = 8 + i * 19 + (j ? 8 : 0), c = q[(i * 3 + j * 2 + (i % 2)) % q.length]; s += `<path d="M${x0},${j ? 0 : f(top(x0) - 4)} L${x0 + 19.5},${j ? 0 : f(top(x0 + 19) - 4)} L${x0 + 21},${j ? 2 : f(top(x0 + 19) * 0.5)} L${x0 + 1},${j ? 2 : f(top(x0) * 0.5)} Z" transform="translate(0,${j ? f(top(x0 + 10) * 0.5 - 2) : 0})" fill="${c}"/>`; if ((i + j) % 3 === 0) for (let m = 0; m < 3; m++) s += `<path d="M${x0 + 3 + m * 5.5},${f(top(x0 + 10) * (j ? 0.3 : 0.8))} l3.5,0 M${x0 + 4.7 + m * 5.5},${f(top(x0 + 10) * (j ? 0.3 : 0.8) - 1.7)} l0,3.5" stroke="#efe6d0" stroke-width="0.5" opacity="0.8"/>`; s += `<path d="M${x0},${f(top(x0) - 2)} L${x0 + 2},2" stroke="#efe6d0" stroke-width="0.45" stroke-dasharray="1.6 1.4" opacity="0.8"/>`; }
  s += `<path d="M10,${f(top(60) * 0.5)} Q90,${f(top(90) * 0.56)} 174,${f(top(170) * 0.5 - 1)}" stroke="#efe6d0" stroke-width="0.45" stroke-dasharray="1.6 1.4" fill="none" opacity="0.8"/><path d="M11,0 L10,-7 Q15,${f(-25 - b)} 40,${f(-29 - b)} L42,${f(-22 - b)} Q20,-19 17,0 Z" fill="#e9dfc8" opacity="0.9"/><path d="M40,0 Q90,-10 174,-3 L174,0 Z" fill="#20244a" opacity="0.28"/>`;
  if (frost > 0.05) { s += `<rect x="0" y="-40" width="${f(30 + frost * 150)}" height="42" fill="#eaf4ff" opacity="${op(frost * 0.35)}"/>`; for (let i = 0; i < 4; i++) s += fern(12 + i * 2, -4 - i * 6, -0.08 + jit(i, 0.2), 150 * (0.5 + hash(i) * 0.5), 60 + i, frost, 0.5, "#ffffff"); }
  s += `</g>`;
  if (st.hand) { const hx = st.handX ?? 47, hy = -30 - b, rc = old ? "#7d86a8" : "#5f7096"; s += hand({ x: hx, y: hy, rot: 8, s: 1.05, flip: 1, pose: frost > 0.35 ? "stiff" : "relaxed", spread: 1 + frost, skin: mix(old ? C.skinO : C.skinM, "#cfe0f6", frost * 0.85) }).svg + `<path d="M21,${f(-16 - b)} Q${f(hx - 18)},${f(-38 - b)} ${f(hx - 1)},${f(hy - 5.6)} L${f(hx + 0.6)},${f(hy + 5.4)} Q${f(hx - 9)},${f(hy + 10)} 31,${f(-12 - b * 0.5)} Z" fill="${rc}" ${S6}/><path d="M${f(hx - 3.6)},${f(hy - 5.6)} L${f(hx - 2.2)},${f(hy + 5.8)}" stroke="#efe6d6" stroke-width="1.5" stroke-linecap="round"/><path d="M${f(hx - 16)},${f(hy - 4)} Q${f(hx - 12)},${f(hy + 2)} ${f(hx - 15)},${f(hy + 8)} M${f(hx - 9)},${f(hy - 5)} Q${f(hx - 6)},${f(hy + 1)} ${f(hx - 8)},${f(hy + 7)}" stroke="${mix(rc, INK, 0.4)}" stroke-width="0.5" fill="none" stroke-linecap="round"/>` + (frost > 0.5 ? star(hx + 14, hy - 3, 2, 1) + star(hx + 9, hy + 3, 1.4, 1) : ""); }
  s += `<g transform="translate(0,-13) rotate(${f(-90 + (st.roll ?? 8))})">${head({ fx: st.fx ?? 0.55, kind, frost, open: st.open ?? 0, look: st.look ?? 0, lookY: st.lookY ?? 0, age: old ? 1 : st.age || 0, stubble: st.stubble || 0, fear: st.fear || 0, talk: st.talk ?? (old && frost < 0.5 ? 0.25 : 0) })}</g>`;
  if (tuck > 0) s += `<path d="M${f(lerp(14, 4, tuck))},0 Q${f(lerp(14, 3, tuck))},-20 ${f(lerp(18, 9, tuck))},${f(-27 - b)} L22,${f(-27 - b)} L20,0 Z" fill="#e9dfc8" ${S6}/><path d="M${f(lerp(16, 6, tuck))},-4 Q${f(lerp(16, 6, tuck))},-18 ${f(lerp(19, 11, tuck))},-24" stroke="#b9ad90" stroke-width="0.5" stroke-dasharray="1.6 1.4" fill="none"/>`;
  const TS = (p) => ({ x: x + p[0] * k * flip, y: y + p[1] * k });
  return { svg: litW(st.lit, `<g transform="translate(${n(x)},${n(y)}) scale(${f(k * flip)},${f(k)})">${s}</g>`), face: TS([3, -19]), beard: TS([17, -17]), mouth: TS([8, -17]) };
}
export function kids(st, t = 0) {
  const { x = 540, y = 1300, k = 5, cnt = 4, cloud = 0, pull = 0 } = st, sp = 31, x0 = -(cnt - 1) * sp / 2, id = `yok${UID++}`, hw = cnt * sp / 2 + 8, qy = 9.5 - pull * 5;
  let s = `<path d="M${-hw - 6},-16 L${hw + 6},-16 L${hw + 22},86 L${-hw - 22},86 Z" fill="#d9d0b4" ${S6}/><path d="M${-hw - 6},-16 L${hw + 6},-16 L${hw + 8},-8 L${-hw - 8},-8 Z" fill="#f2ecd8"/>`, mouths = [];
  for (let i = 0; i < cnt; i++) { const cx = x0 + i * sp, tl = jit(i * 3.3 + 1, 9), sc = 0.86 - (i === cnt - 1 ? 0.1 : 0) + jit(i, 0.03), hy = -1 + jit(i * 7, 1.5); s += `<path d="M${f(cx - 13)},${f(hy - 9)} q13,-6 26,0 l1,14 q-14,4 -28,0 Z" fill="${["#efe7d2", "#d9c2b0", "#e6e2c8", "#cfd6e2"][i % 4]}" ${S6}/><g transform="translate(${f(cx)},${f(hy)}) rotate(${f(tl)}) scale(${f(sc)})">${lim([[0, 8], [0, 18]], 5, "#eac4a8", 0.8)}${head({ fx: st.awake === i ? 0.7 : jit(i * 5.5, 0.35), kind: "kid", style: i, open: st.awake === i ? 1.1 : 0, look: st.awake === i ? 0.7 : 0, lookY: st.awake === i ? 0.3 : 0, skin: mix(C.skinW, "#f0c0a0", hash(i)), blush: 1 })}</g>`; mouths.push({ x: x + cx * k, y: y + (hy + 7) * k }); }
  const b = (i) => Math.sin(t * 1.5 + i * 1.3) * 1.1, qp = `M${-hw - 3},${f(qy)} ${Array.from({ length: cnt }, (_, i) => `Q${f(x0 + i * sp)},${f(qy - 3.5 - b(i))} ${f(x0 + i * sp + sp / 2)},${f(qy + (i === cnt - 1 ? 0 : 1.5))}`).join(" ")} L${hw + 3},${f(qy)} L${hw + 20},84 L${-hw - 20},84 Z`;
  s += `<clipPath id="${id}"><path d="${qp}"/></clipPath><path d="${qp}" fill="${QUILT[1]}" ${S6}/><g clip-path="url(#${id})">`;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) { const w0 = (hw + 4 + r * 3.6) * 2 / 8, xa = -hw - 4 - r * 3.6 + c * w0, ya = qy - 6 + r * 17, col = QUILT[(c * 2 + r * 3 + (c * r) % 3) % 6], pid = (c + r * 5) % 5; s += `<path d="M${f(xa)},${f(ya)} L${f(xa + w0)},${f(ya)} L${f(xa + w0 * 1.02 + 0.6)},${f(ya + 17)} L${f(xa - 0.4)},${f(ya + 17)} Z" fill="${col}"/>`; const lc = col === QUILT[5] ? "#49608f" : "#efe6d0"; if (pid === 0) for (let m = 0; m < 4; m++) s += `<path d="M${f(xa + 2)},${f(ya + 3 + m * 3.6)} l${f(w0 - 4)},0" stroke="${lc}" stroke-width="0.55" opacity="0.8"/>`; else if (pid === 1) for (let m = 0; m < 6; m++) s += `<circle cx="${f(xa + 3 + (m % 3) * (w0 - 6) / 2)}" cy="${f(ya + 5 + Math.floor(m / 3) * 7)}" r="0.9" fill="${lc}" opacity="0.85"/>`; else if (pid === 2) s += star(xa + w0 / 2, ya + 8.5, 4, 0.8, lc); else if (pid === 3) s += `<path d="M${f(xa + 2)},${f(ya + 14)} l${f(w0 / 2 - 2)},-10 l${f(w0 / 2 - 2)},10" stroke="${lc}" stroke-width="0.55" fill="none" opacity="0.8"/>`; s += `<path d="M${f(xa)},${f(ya + 0.8)} l${f(w0)},0 M${f(xa + 0.8)},${f(ya)} l0,17" stroke="#f4eedc" stroke-width="0.4" stroke-dasharray="1.5 1.3" opacity="0.85"/>`; }
  for (let i = 0; i < cnt; i++) s += `<ellipse cx="${f(x0 + i * sp)}" cy="${f(qy + 36)}" rx="9" ry="${f(34 + b(i))}" fill="#fff" opacity="0.1"/><ellipse cx="${f(x0 + i * sp + sp / 2)}" cy="${f(qy + 40)}" rx="4" ry="36" fill="#1c2250" opacity="0.2"/>`;
  s += `</g><path d="M${-hw - 3},${f(qy)} ${Array.from({ length: cnt }, (_, i) => `Q${f(x0 + i * sp)},${f(qy - 3.5 - b(i))} ${f(x0 + i * sp + sp / 2)},${f(qy + (i === cnt - 1 ? 0 : 1.5))}`).join(" ")} L${hw + 3},${f(qy)} L${hw + 4},${f(qy + 7)} Q0,${f(qy + 5)} ${-hw - 4},${f(qy + 7)} Z" fill="#efe7d2" ${S6}/><path d="M${-hw - 2},${f(qy + 5)} Q0,${f(qy + 3)} ${hw + 2},${f(qy + 5)}" stroke="#c9413f" stroke-width="0.45" stroke-dasharray="1.6 1.4" fill="none"/>`;
  s += hand({ x: x0 + sp * 1 + 9, y: qy + 0.5, rot: 96, s: 0.5, flip: 1, pose: "relaxed", skin: "#f3cdb4" }).svg + hand({ x: x0 + sp * 2 - 8, y: qy + 0.2, rot: 84, s: 0.52, flip: -1, pose: [0.5, 0.55, 0.6, 0.7], skin: "#f3d2ba" }).svg + `<path d="M${f(x0 + sp + 5)},${f(qy - 0.6)} l8,0 M${f(x0 + sp * 2 - 12)},${f(qy - 0.8)} l8,0" stroke="#efe7d2" stroke-width="2.4" stroke-linecap="round"/>`;
  let cl = ""; if (cloud > 0) cl = mouths.map((m, i) => puff(m.x + 2 * k, m.y - 3 * k, 8 * k, t + i * 0.6, cloud * (0.5 + 0.5 * Math.sin(t * 1.5 + i * 1.3) ** 2), 20 + i)).join("");
  return { svg: litW(st.lit, `<g transform="translate(${n(x)},${n(y)}) scale(${f(k)})">${s}</g>`) + cl, mouths };
}
// a swaddled baby (local cm, centre of the bundle at 0,0, head toward -x/up). o { x, y, k, rot, flower 0..1 (frost flower on the cheek), cloud }
export function baby(o = {}, t = 0) {
  const { x = 540, y = 900, k = 6, rot = -25, flower = 0 } = o, b = Math.sin(t * 2) * 0.5;
  let s = `<path d="M-8,-9 Q8,${f(-13 - b)} 24,-8 Q31,0 25,9 Q8,14 -8,9 Q-13,0 -8,-9 Z" fill="#e9d9bd" ${S6}/><path d="M-6,-8 Q6,2 -4,9 M4,-11 Q14,0 8,11 M16,-10 Q22,0 20,10" stroke="#c9413f" stroke-width="0.5" stroke-dasharray="1.6 1.4" fill="none"/><path d="M-9,-6 Q2,0 -7,8" stroke="#b9a684" stroke-width="0.7" fill="none"/>`;
  s += `<g transform="translate(-13,-3) rotate(-24) scale(0.74)">${head({ fx: 0.25, kind: "kid", style: 3, open: 0, blush: 1, skin: "#f6d6c2" })}${flower > 0.02 ? `<g transform="translate(6.6,4)">${Array.from({ length: 6 }, (_, i) => fern(0, 0, i * TAU / 6, 4.8, 5 + i, flower, 0.4, "#ffffff")).join("")}<circle r="${f(0.7 * flower)}" fill="#fff"/><circle r="${f(5.4 * flower)}" fill="#bfe2ff" opacity="0.45"/></g>` : ""}</g>`;
  s += hand({ x: -1, y: -9, rot: -110, s: 0.36, pose: "relaxed", skin: "#f6d6c2" }).svg;
  return { svg: `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)}) scale(${f(k)})">${s}</g>`, cheek: { x: x - 9 * k, y: y - 2 * k } };
}

// ---------------------------------------------------------------- sets
const grain = (x, y0, y1, seed, col, cnt = 3, w = 90) => Array.from({ length: cnt }, (_, j) => { const gx = x + (j + 0.5) * w / cnt + jit(seed + j, 8); return `<path d="M${n(gx)},${n(y0)} Q${n(gx + jit(seed + j * 3, 14))},${n((y0 + y1) / 2)} ${n(gx + jit(seed + j * 5, 8))},${n(y1)}" stroke="${col}" stroke-width="1.6" fill="none" opacity="0.5"/>`; }).join("");
function tree(x, y, len, ang, depth, seed, w, o = {}) {
  if (depth <= 0 || len < 8) return (o.fruit && hash(seed) > 0.45 ? `<circle cx="${n(x)}" cy="${n(y + 9)}" r="${n(o.fruit)}" fill="#f08a2a" stroke="${INK}" stroke-width="1.5"/><path d="M${n(x - 4)},${n(y + 2)} l8,0" stroke="#5a7a3a" stroke-width="3"/>` : "") + (o.bloom ? `<circle cx="${n(x)}" cy="${n(y)}" r="${n(o.bloom * (0.6 + hash(seed)))}" fill="${hash(seed * 3) > 0.5 ? "#ffd0de" : "#ffe6ee"}" opacity="0.9"/>` : "");
  const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len, mx = (x + ex) / 2 + jit(seed, len * 0.12), my = (y + ey) / 2 + jit(seed * 2, len * 0.1);
  let s = `<path d="M${n(x)},${n(y)} Q${n(mx)},${n(my)} ${n(ex)},${n(ey)}" stroke="${o.col || "#4a3a4a"}" stroke-width="${n(w)}" fill="none" stroke-linecap="round"/>`;
  if (o.snow && Math.abs(Math.cos(ang)) > 0.35) s += `<path d="M${n(x)},${n(y - w * 0.45)} Q${n(mx)},${n(my - w * 0.6 - 3)} ${n(ex)},${n(ey - w * 0.45)}" stroke="${C.snow}" stroke-width="${n(Math.max(2, w * 0.5))}" fill="none" stroke-linecap="round"/>`;
  return s + tree(ex, ey, len * (0.66 + hash(seed + 1) * 0.12), ang - 0.45 - hash(seed + 2) * 0.3, depth - 1, seed * 1.7 + 1, w * 0.62, o) + tree(ex, ey, len * (0.62 + hash(seed + 3) * 0.14), ang + 0.4 + hash(seed + 4) * 0.3, depth - 1, seed * 2.3 + 2, w * 0.6, o);
}
function farmhouse(x, y, s, lit = 1, snowy = 1) {
  let o = `<path d="M${n(x - 60 * s)},${n(y)} L${n(x - 60 * s)},${n(y - 34 * s)} L${n(x + 60 * s)},${n(y - 34 * s)} L${n(x + 60 * s)},${n(y)} Z" fill="#5a4a5e"/><path d="M${n(x - 78 * s)},${n(y - 30 * s)} Q${n(x - 40 * s)},${n(y - 84 * s)} ${n(x)},${n(y - 92 * s)} Q${n(x + 40 * s)},${n(y - 84 * s)} ${n(x + 78 * s)},${n(y - 30 * s)} Z" fill="${C.strawS}" stroke="${INK}" stroke-width="${n(1.5 * s)}"/>`;
  for (let i = 0; i < 12; i++) o += `<path d="M${n(x + (i - 5.5) * 5 * s)},${n(y - 86 * s)} L${n(x + (i - 5.5) * 12.5 * s)},${n(y - 32 * s)}" stroke="#6a5630" stroke-width="${n(1.1 * s)}" opacity="0.7"/>`;
  if (snowy) o += `<path d="M${n(x - 70 * s)},${n(y - 40 * s)} Q${n(x - 38 * s)},${n(y - 86 * s)} ${n(x)},${n(y - 95 * s)} Q${n(x + 38 * s)},${n(y - 86 * s)} ${n(x + 70 * s)},${n(y - 40 * s)} Q${n(x + 30 * s)},${n(y - 66 * s)} ${n(x)},${n(y - 70 * s)} Q${n(x - 30 * s)},${n(y - 66 * s)} ${n(x - 70 * s)},${n(y - 40 * s)} Z" fill="${C.snow}"/>`;
  return o + rect(x - 30 * s, y - 26 * s, 20 * s, 18 * s, lit ? "#ffcf7a" : "#3a4470") + rect(x + 8 * s, y - 28 * s, 16 * s, 28 * s, "#3d3348") + (lit ? glow(x - 20 * s, y - 17 * s, 46 * s, "warm", 0.8) : "");
}
export function hut(t = 0, o = {}) {
  const { fire: fa = 1, door = 0, dawn = 0 } = o, fy = 1020, hx = 760, hy = o.hearthY ?? 1730;
  let s = rect(0, 0, W, H, "#3a3d6c");
  for (let i = 0; i < 13; i++) { const x = i * 90 - 30, c = mix(mix(C.woodN, C.wood, 0.3 + dawn * 0.35), "#34386a", hash(i * 3.1) * 0.4); s += rect(x, 150, 88, fy - 150, c) + grain(x, 150, fy, i * 7, mix(c, "#22244a", 0.5)) + (hash(i * 9.7) > 0.5 ? `<ellipse cx="${x + 30 + hash(i) * 30}" cy="${300 + hash(i * 5) * 600}" rx="9" ry="15" fill="none" stroke="${mix(c, "#22244a", 0.6)}" stroke-width="3"/>` : "");
    if (hash(i * 5.3) > 0.3) { const gh = 200 + hash(i * 2.2) * 500, gy = 190 + hash(i * 4.4) * (fy - 260 - gh), gc = mix(C.moon, "#ffd9a8", dawn); s += rect(x - 3, gy, 4 + hash(i) * 4, gh, gc) + `<rect x="${x - 22}" y="${n(gy)}" width="46" height="${n(gh)}" fill="${gc}" opacity="0.22" filter="url(#yo-b14)"/>`; for (let j = 0; j < 7; j++) { const u = (t * (0.5 + hash(i + j) * 0.5) + hash(i * 3 + j * 7)) % 1; s += `<circle cx="${n(x + u * (90 + hash(j) * 80))}" cy="${n(gy + hash(i + j * 3.3) * gh + u * 130)}" r="${n(3.4 - u * 1.6)}" fill="#f4f8ff" opacity="${op(1 - u)}"/>`; } } }
  s += rect(0, 0, W, 170, "#2c2f5c"); for (let i = 0; i < 9; i++) s += `<path d="M${i * 150 - 80},175 L${i * 150 + 70},0" stroke="#4a4468" stroke-width="22"/>` + Array.from({ length: 6 }, (_, j) => `<path d="M${i * 150 - 60 + j * 22},${160 - j * 4} l40,-150" stroke="${C.strawS}" stroke-width="3" opacity="0.35"/>`).join("");
  s += rect(0, 150, W, 34, "#5a4a5e", `stroke="${INK}" stroke-width="3"`) + rect(0, 590, W, 22, "#54465c", `stroke="${INK}" stroke-width="2"`) + grain(0, 150, 184, 3, "#3a3050", 1, 1080);
  // wall props: straw hat, coiled rope, oar, hanging mino
  s += `<g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M110,470 Q190,360 270,470 Q190,500 110,470 Z" fill="${C.straw}"/><path d="M190,398 L130,472 M190,398 L165,484 M190,398 L215,484 M190,398 L250,472" stroke="${C.strawS}" stroke-width="2"/><circle cx="430" cy="330" r="46" fill="none" stroke="#a08a5a" stroke-width="13"/><circle cx="430" cy="330" r="46" fill="none" stroke="#6a5a3a" stroke-width="2" stroke-dasharray="8 7"/><path d="M36,${fy} L84,250 L98,250 L62,${fy} Z" fill="#7a6a5a"/><path d="M76,250 Q60,190 86,140 Q112,190 104,250 Z" fill="#8a7a66"/></g>`;
  // door (right)
  const dx = 800, dw = 210, dy = 400; s += rect(dx - 14, dy - 14, dw + 28, fy - dy + 14, "#4a3f58", `stroke="${INK}" stroke-width="3"`);
  if (door > 0.02) { s += rect(dx, dy, dw, fy - dy, "#6f8fd0") + `<path d="M${dx},${fy} L${dx},${fy - 90} Q${dx + 100},${fy - 130} ${dx + dw},${fy - 80} L${dx + dw},${fy} Z" fill="${C.snow}"/>` + `<g>${snow(t, { cnt: 40, seed: 9, x0: dx, x1: dx + dw, y0: dy, y1: fy, wind: -160, speed: 220, r: 4 })}</g>` + `<path d="M${dx + dw},${dy} L${n(dx + dw + 150 * door)},${dy + 26} L${n(dx + dw + 150 * door)},${fy + 40} L${dx + dw},${fy} Z" fill="#5d4c60" stroke="${INK}" stroke-width="3"/>`; }
  else s += rect(dx, dy, dw, fy - dy, "#584a62") + grain(dx, dy, fy, 77, "#3a3050", 4, dw) + rect(dx, dy + 200, dw, 20, "#4a3f58") + rect(dx - 5, dy, 5, fy - dy, C.moon) + rect(dx, fy - 7, dw, 7, C.moon) + `<rect x="${dx - 30}" y="${dy}" width="50" height="${fy - dy}" fill="${C.moon}" opacity="0.25" filter="url(#yo-b14)"/>`;
  // floor: earth + straw mats
  s += rect(0, fy, W, H - fy, mix("#4d4a70", "#7a6a70", dawn)) + `<path d="M0,${fy} L${W},${fy}" stroke="${INK}" stroke-width="4"/>`;
  const mat = (x0, y0, x1, y1, sk) => { let m = `<path d="M${x0 + sk},${y0} L${x1 + sk * 0.6},${y0} L${x1},${y1} L${x0},${y1} Z" fill="${mix(C.straw, "#5a5a8a", 0.38)}" stroke="${INK}" stroke-width="3"/>`; for (let i = 1; i < 16; i++) { const yy = lerp(y0, y1, (i / 16) ** 1.3); m += `<path d="M${n(lerp(x0 + sk, x0, (yy - y0) / (y1 - y0)))},${n(yy)} L${n(lerp(x1 + sk * 0.6, x1, (yy - y0) / (y1 - y0)))},${n(yy)}" stroke="${C.strawS}" stroke-width="2" opacity="0.5" stroke-dasharray="${30 + (i % 3) * 14} 5"/>`; } return m; };
  s += mat(300, fy + 10, 1130, 1120, 60) + mat(-60, 1230, 1140, 1480, 70);
  // hearth (front layer)
  let fr = `<path d="M${hx - 290},${hy - 70} L${hx + 260},${hy - 70} L${hx + 330},${hy + 90} L${hx - 350},${hy + 90} Z" fill="#6a5548" stroke="${INK}" stroke-width="4"/><path d="M${hx - 245},${hy - 44} L${hx + 220},${hy - 44} L${hx + 268},${hy + 62} L${hx - 290},${hy + 62} Z" fill="#8f8a94" stroke="${INK}" stroke-width="3"/>` + grain(hx - 340, hy + 62, hy + 90, 5, "#3a3050", 2, 660);
  for (let i = 0; i < 30; i++) fr += `<circle cx="${n(hx + jit(i * 2.1, 230))}" cy="${n(hy + 8 + jit(i * 3.7, 46))}" r="${n(3 + hash(i) * 4)}" fill="${hash(i * 5) > 0.5 ? "#a9a4ae" : "#77727f"}"/>`;
  fr += `<g stroke="${INK}" stroke-width="3" stroke-linecap="round"><path d="M${hx - 130},${hy + 30} L${hx + 30},${hy - 6}" stroke-width="30"/><path d="M${hx - 130},${hy + 30} L${hx + 30},${hy - 6}" stroke="#5a4032" stroke-width="24"/><path d="M${hx + 140},${hy + 34} L${hx - 20},${hy - 2}" stroke-width="28"/><path d="M${hx + 140},${hy + 34} L${hx - 20},${hy - 2}" stroke="#4a3830" stroke-width="22"/><path d="M${hx - 30},${hy + 2} L${hx + 40},${hy + 2}" stroke="${C.ember}" stroke-width="12"/></g>`;
  fr += fire(hx + 4, hy, o.fireS ?? 210, t, fa) + `<g stroke="${INK}" stroke-width="3"><path d="M${hx - 250},${hy + 10} q-36,-6 -40,-40 q40,-24 84,0 q-4,34 -44,40 Z" fill="#555a78"/><path d="M${hx - 262},${hy - 30} q14,-34 34,0" fill="none" stroke-width="5"/><path d="M${hx - 208},${hy - 22} l34,-14 l4,8 Z" fill="#555a78"/></g>`;
  const light = dark(o.poolX ?? hx, o.poolY ?? hy - 240, 950 + 450 * fa, 0.8 * (1 - dawn * 0.6)) + glow(hx, hy - 120, 420 + 760 * fa, "warm", 0.35 + 0.5 * fa, 0.9) + glow(hx, hy - 60, 240 + 520 * fa, "warm", 0.25 + 0.6 * fa, 0.8) + glow(hx, hy - 50, 60 + 150 * fa, "hot", 0.7 * fa) + glow(dx + dw / 2, 700, 480 + door * 300, "cool", 0.3 + door * 0.5) + (dawn ? glow(540, 500, 900, "warm", dawn * 0.35) : "");
  return { back: s, front: fr, light, floorY: 1390, hearth: { x: hx, y: hy }, doorP: { x: dx + dw / 2, y: fy } };
}
export function hutOutside(t = 0, o = {}) {
  const { glow: gl = 1 } = o; let s = rect(0, 0, W, H, C.night2) + glow(760, 330, 420, "cool", 0.9) + `<circle cx="760" cy="330" r="74" fill="${C.moonHi}" opacity="0.85"/><path d="M0,420 Q300,330 620,410 Q880,350 1080,400 L1080,560 L0,560 Z" fill="#6f88c8" opacity="0.55" filter="url(#yo-b14)"/>`;
  s += `<path d="M0,820 Q260,740 520,800 Q820,740 1080,810 L1080,1300 L0,1300 Z" fill="#5873b4"/>` + tree(120, 1000, 150, -1.5, 5, 3, 20, { snow: 1, col: "#3a3a5e" }) + tree(960, 980, 110, -1.6, 4, 8, 14, { snow: 1, col: "#3a3a5e" });
  // hut, half buried
  s += `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M250,1130 L250,880 L800,880 L800,1130 Z" fill="#5a4c66"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${250 + i * 61},880 l0,250" stroke="#3a3050" stroke-width="2"/>`).join("")}<path d="M180,900 Q300,700 525,640 Q750,700 870,900 Q700,870 525,870 Q350,870 180,900 Z" fill="${C.strawS}"/></g>` + Array.from({ length: 20 }, (_, i) => `<path d="M${n(525 + (i - 9.5) * 9)},660 L${n(525 + (i - 9.5) * 34)},880" stroke="#6a5630" stroke-width="2.4" opacity="0.6"/>`).join("");
  s += `<path d="M196,880 Q310,690 525,622 Q740,690 854,880 Q700,800 525,790 Q350,800 196,880 Z" fill="${C.snow}" stroke="${C.snowS}" stroke-width="3"/><path d="M300,800 Q420,720 525,700" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.8"/>` + rect(560, 950, 110, 180, "#44384e", `stroke="${INK}" stroke-width="4"`) + rect(560, 950, 7, 180, "#ffb45a") + rect(560, 1122, 110, 6, "#ffb45a") + glow(566, 1050, 150 * gl, "warm", 0.9) + Array.from({ length: 5 }, (_, i) => `<path d="M${330 + i * 96},878 l-7,${30 + hash(i) * 40} l-7,-${30 + hash(i) * 40} Z" fill="${C.ice}" opacity="0.9"/>`).join("");
  s += `<path d="M0,1100 Q200,1010 420,1090 Q640,1150 860,1080 Q980,1050 1080,1090 L1080,1420 L0,1420 Z" fill="${C.snow}"/><path d="M0,1180 Q260,1110 520,1180 Q800,1230 1080,1160" stroke="${C.snowS}" stroke-width="5" fill="none" opacity="0.6"/>`;
  // river + ferry boat
  s += `<path d="M0,1400 Q300,1350 600,1390 Q860,1420 1080,1370 L1080,1920 L0,1920 Z" fill="#30488a"/>` + Array.from({ length: 14 }, (_, i) => `<path d="M${n(hash(i) * 1000)},${n(1460 + hash(i * 3) * 420)} q${n(60 + hash(i * 5) * 80)},${n(-10 + Math.sin(t * 2 + i) * 6)} ${n(140 + hash(i * 7) * 100)},0" stroke="#7f9bd8" stroke-width="5" fill="none" opacity="0.6" stroke-linecap="round"/>`).join("") + [[160, 1560, 90], [900, 1700, 120], [640, 1820, 80]].map(([x, y, r], i) => `<ellipse cx="${n(x + Math.sin(t + i) * 10)}" cy="${y}" rx="${r}" ry="${r * 0.28}" fill="${C.snow}" stroke="${C.snowS}" stroke-width="3"/>`).join("");
  const by = 1560 + Math.sin(t * 1.4) * 5; s += `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M300,${n(by)} L860,${n(by - 20)} L800,${n(by + 110)} L380,${n(by + 120)} Z" fill="${C.wood}"/><path d="M300,${n(by)} L860,${n(by - 20)} L840,${n(by + 22)} L326,${n(by + 40)} Z" fill="${C.woodS}"/><path d="M420,${n(by + 2)} l10,34 M560,${n(by - 4)} l8,34 M700,${n(by - 10)} l8,34" stroke-width="3"/><path d="M880,${n(by - 150)} L330,${n(by - 30)}" stroke="#8a6a44" stroke-width="10" stroke-linecap="round"/></g><path d="M306,${n(by - 3)} Q580,${n(by - 40)} 856,${n(by - 24)} L840,${n(by - 4)} Q580,${n(by - 6)} 326,${n(by + 14)} Z" fill="${C.snow}" stroke="${C.snowS}" stroke-width="2"/>`;
  s += `<path d="M220,1250 L232,1500" stroke="${INK}" stroke-width="26" stroke-linecap="round"/><path d="M220,1250 L232,1500" stroke="#6a5444" stroke-width="20" stroke-linecap="round"/><ellipse cx="220" cy="1244" rx="18" ry="10" fill="${C.snow}"/><path d="M224,1330 Q270,1480 306,${n(by + 6)}" stroke="#b9a070" stroke-width="5" fill="none"/>`;
  s += Array.from({ length: 12 }, (_, i) => { const u = (t * (0.6 + hash(i)) + hash(i * 3)) % 1; return `<path d="M${n(1200 - u * 1500)},${n(200 + hash(i * 7) * 1500 + u * 160)} q-90,6 -200,34" stroke="#eaf2ff" stroke-width="${n(3 + hash(i) * 4)}" fill="none" opacity="${op(0.45 * Math.sin(u * Math.PI))}" stroke-linecap="round"/>`; }).join("") + snow(t, { cnt: 170, wind: -260, speed: 300, r: 5 });
  return s;
}
export function road(t = 0, o = {}) {
  const { night = 0 } = o, hz = 900, sky = (a, b) => mix(a, b, night);
  let s = `<defs><linearGradient id="yo-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky("#3d4688", "#22346a")}"/><stop offset="0.55" stop-color="${sky("#8f74ac", "#3a5596")}"/><stop offset="1" stop-color="${sky("#f6b08c", "#7f9bd8")}"/></linearGradient><linearGradient id="yo-snowg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky("#e9d9ea", "#a9bfee")}"/><stop offset="1" stop-color="${sky("#93a6d6", "#5f7cc0")}"/></linearGradient></defs>` + rect(0, 0, W, hz + 20, "url(#yo-dusk)") + glow(300, hz - 20, 520, night ? "cool" : "warm", 0.8, 0.5);
  s += `<path d="M0,${hz - 120} Q200,${hz - 250} 420,${hz - 150} Q640,${hz - 260} 860,${hz - 160} Q980,${hz - 200} 1080,${hz - 140} L1080,${hz} L0,${hz} Z" fill="${sky("#7a6fa8", "#3f5a9c")}"/><path d="M0,${hz - 60} Q300,${hz - 130} 560,${hz - 60} Q820,${hz - 120} 1080,${hz - 50} L1080,${hz + 10} L0,${hz + 10} Z" fill="${sky("#b9a8cc", "#6f8cc8")}"/>`;
  s += farmhouse(700, hz, 1.25, 1) + farmhouse(930, hz - 16, 0.8, 1) + farmhouse(470, hz - 22, 0.6, !night) + rect(0, hz, W, H - hz, "url(#yo-snowg)");
  s += `<path d="M560,${hz} Q500,1100 420,1300 Q330,1560 200,1920 L880,1920 Q700,1500 640,1200 Q610,1040 600,${hz} Z" fill="#fff" opacity="0.28"/><path d="M0,1180 Q200,1120 380,1170 M700,1120 Q900,1080 1080,1130 M0,1560 Q160,1500 300,1540" stroke="#fff" stroke-width="6" fill="none" opacity="0.5" stroke-linecap="round"/>`;
  for (let i = 0; i < 7; i++) { const u = i / 6, x = lerp(690, 1040, u ** 1.4), y = lerp(hz + 30, 1500, u ** 1.6), k = lerp(0.35, 1.3, u); s += `<path d="M${n(x)},${n(y)} l0,${n(-110 * k)}" stroke="${INK}" stroke-width="${n(15 * k)}" stroke-linecap="round"/><path d="M${n(x)},${n(y)} l0,${n(-110 * k)}" stroke="#6a5464" stroke-width="${n(11 * k)}" stroke-linecap="round"/><ellipse cx="${n(x)}" cy="${n(y - 114 * k)}" rx="${n(11 * k)}" ry="${n(6 * k)}" fill="${C.snow}"/>`; }
  s += tree(150, 1260, 250, -1.48, 6, 4, 34, { snow: 1, fruit: 13, col: "#4a3848" }) + `<ellipse cx="150" cy="1262" rx="110" ry="24" fill="${C.snow}"/>`;
  // stone lantern
  const lx = 900, ly = 1420; s += `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round" fill="#8d93ae"><path d="M${lx - 60},${ly} l14,-34 l92,0 l14,34 Z"/><path d="M${lx - 24},${ly - 34} l4,-150 l40,0 l4,150 Z"/><path d="M${lx - 56},${ly - 184} l112,0 l-12,-26 l-88,0 Z"/><path d="M${lx - 40},${ly - 210} l0,-74 l80,0 l0,74 Z" fill="#7a809c"/><path d="M${lx - 84},${ly - 284} Q${lx},${ly - 350} ${lx + 84},${ly - 284} Z"/></g>` + rect(lx - 20, ly - 268, 40, 44, "#ffcf7a", `stroke="${INK}" stroke-width="3"`) + `<path d="M${lx},${ly - 268} l0,44 M${lx - 20},${ly - 246} l40,0" stroke="${INK}" stroke-width="3"/><path d="M${lx - 82},${ly - 288} Q${lx},${ly - 372} ${lx + 82},${ly - 288} Q${lx},${ly - 318} ${lx - 82},${ly - 288} Z" fill="${C.snow}" stroke="${C.snowS}" stroke-width="2"/><circle cx="${lx}" cy="${ly - 352}" r="13" fill="${C.snow}"/><ellipse cx="${lx}" cy="${ly + 2}" rx="90" ry="16" fill="${C.snow}"/>` + glow(lx, ly - 246, 150, "warm", 0.75 + 0.1 * Math.sin(t * 7));
  return { back: s, front: snow(t, { cnt: 120, wind: -30, speed: 110, r: 5 }), horizon: hz };
}
export function clearing(t = 0, o = {}) {
  const { drop = 0 } = o; let s = `<defs><linearGradient id="yo-spring" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd8ee"/><stop offset="0.5" stop-color="#e9f3c8"/><stop offset="1" stop-color="#b9dc8a"/></linearGradient></defs>` + rect(0, 0, W, H, "url(#yo-spring)") + glow(820, 240, 620, "hot", 0.9);
  for (let i = 0; i < 9; i++) { const x = 40 + i * 130 + jit(i, 30), w = 40 + hash(i * 3) * 50; s += `<path d="M${n(x)},1120 L${n(x + 10)},0 L${n(x + 10 + w)},0 L${n(x + w + 16)},1120 Z" fill="${mix("#7f9a86", "#a9c4a0", hash(i * 7))}" opacity="0.75"/>`; }
  for (let i = 0; i < 5; i++) s += `<path d="M${820 - i * 30},200 L${n(200 + i * 190)},1500 L${n(330 + i * 190)},1500 Z" fill="#fff6c8" opacity="0.16" ${SCR}/>`;
  s += `<path d="M0,1080 Q300,1020 600,1070 Q860,1110 1080,1050 L1080,1920 L0,1920 Z" fill="#8fc070"/><path d="M0,1500 Q400,1420 1080,1520 L1080,1920 L0,1920 Z" fill="#79ad62"/>` + [[120, 1130, 150], [940, 1210, 120], [470, 1760, 190]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.2}" fill="${C.snow}" stroke="${C.snowS}" stroke-width="2"/>`).join("");
  for (let i = 0; i < 60; i++) { const x = hash(i * 1.3) * 1080, y = 1100 + hash(i * 2.9) * 800; s += `<path d="M${n(x)},${n(y)} q${n(-4 + Math.sin(t * 2 + i) * 3)},-18 2,-30 M${n(x + 8)},${n(y)} q6,-14 ${n(10 + Math.sin(t * 2 + i) * 3)},-22" stroke="#4f8a4a" stroke-width="3" fill="none" stroke-linecap="round"/>` + (i % 5 === 0 ? `<circle cx="${n(x + 4)}" cy="${n(y - 30)}" r="6" fill="${i % 2 ? "#fff" : "#ffd84a"}"/>` : ""); }
  // big tree left with the snowy branch over him + blossom tree right, logs, block
  s += `<path d="M-40,1300 Q20,700 -10,0 L170,0 Q150,700 230,1300 Z" fill="#6a4c3c" stroke="${INK}" stroke-width="4"/>` + grain(0, 0, 1250, 12, "#4a3428", 3, 170) + `<path d="M120,330 Q420,300 720,380 Q760,392 740,404 Q430,350 130,400 Z" fill="#6a4c3c" stroke="${INK}" stroke-width="4"/><path d="M130,330 Q420,296 ${n(lerp(735, 420, drop))},${n(lerp(382, 318, drop))} Q${n(lerp(700, 400, drop))},${n(lerp(340, 290, drop))} 420,268 Q260,270 130,300 Z" fill="${C.snow}" stroke="${C.snowS}" stroke-width="3"/>`;
  s += tree(1000, 1130, 260, -1.75, 6, 14, 36, { bloom: 22, col: "#6a4c50" });
  s += `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round">${[[640, 1420, 0], [730, 1420, 1], [820, 1420, 2], [685, 1348, 3], [775, 1348, 4], [730, 1276, 5]].map(([x, y, i]) => `<circle cx="${x + 190}" cy="${y}" r="44" fill="#d9b888"/><circle cx="${x + 190}" cy="${y}" r="26" fill="none" stroke="#a8845a" stroke-width="3"/><circle cx="${x + 190}" cy="${y}" r="10" fill="none" stroke="#a8845a" stroke-width="3"/>`).join("")}<path d="M330,1470 L340,1380 L480,1380 L490,1470 Z" fill="#7a5a44"/><ellipse cx="410" cy="1380" rx="70" ry="20" fill="#e0c090"/><ellipse cx="410" cy="1380" rx="40" ry="11" fill="none" stroke="#a8845a" stroke-width="3"/><path d="M390,1376 l14,-74 l44,0 l-10,74 Z" fill="#e6c898"/></g>`;
  let fr = ""; for (let i = 0; i < 26; i++) { const u = (t * 0.16 * (0.6 + hash(i)) + hash(i * 3.3)) % 1; fr += `<ellipse cx="${n(1080 - u * 900 - hash(i * 2) * 300 + Math.sin(t * 2 + i) * 30)}" cy="${n(200 + u * 1500 + hash(i * 5) * 200)}" rx="9" ry="5" transform="rotate(${n(t * 90 + i * 40)} ${n(1080 - u * 900 - hash(i * 2) * 300)} ${n(200 + u * 1500)})" fill="#ffd6e2"/>`; }
  const dropAt = { x: o.dropX ?? 470, y: lerp(380, 1000, ease(drop, "in")) }; if (drop > 0.02) { fr += `<path d="M${dropAt.x - 60},${n(dropAt.y)} q30,-50 70,-30 q50,-20 60,30 q-10,40 -70,36 q-50,6 -60,-36 Z" fill="${C.snow}" stroke="${C.snowS}" stroke-width="4"/>`; for (let i = 0; i < 12; i++) fr += `<circle cx="${n(dropAt.x + jit(i, 60))}" cy="${n(dropAt.y - 60 - hash(i * 3) * 300 * drop)}" r="${n(5 + hash(i) * 9)}" fill="#fff"/>`; }
  return { back: s, front: fr, dropAt, floorY: 1470 };
}
export function andon(x, y, s = 1, t = 0, o = {}) {
  const { blue = 0, frost = 0 } = o, w = 96 * s, h = 250 * s, fl = (1 + 0.08 * Math.sin(t * 11) + 0.05 * Math.sin(t * 23)) * (o.flame ?? 1), pc = mix("#ffe2a0", "#bfe0ff", blue), fc = mix("#ff9a3a", "#58a8ff", blue);
  let g = `<g stroke="${INK}" stroke-width="${n(3.5 * s)}" stroke-linejoin="round"><path d="M${n(x - w * 0.62)},${n(y)} l${n(w * 1.24)},0 l${n(-w * 0.1)},${n(-20 * s)} l${n(-w * 1.04)},0 Z" fill="#4a3440"/><path d="M${n(x - w / 2)},${n(y - 20 * s)} L${n(x - w * 0.42)},${n(y - h)} L${n(x + w * 0.42)},${n(y - h)} L${n(x + w / 2)},${n(y - 20 * s)} Z" fill="${pc}"/></g>`;
  for (let i = 0; i < 26; i++) g += `<path d="M${n(x + jit(i * 2.3, w * 0.4))},${n(y - 30 * s - hash(i * 3.1) * (h - 40 * s))} l${n(jit(i, 7) * s)},${n(jit(i * 5, 5) * s)}" stroke="#c9a868" stroke-width="${n(1.2 * s)}" opacity="0.6"/>`;
  g += `<path d="M${n(x - 10 * s)},${n(y - 60 * s)} Q${n(x - 16 * s)},${n(y - 100 * s * fl)} ${n(x + Math.sin(t * 8) * 4 * s)},${n(y - 60 * s - 86 * s * fl)} Q${n(x + 16 * s)},${n(y - 100 * s * fl)} ${n(x + 10 * s)},${n(y - 60 * s)} Z" fill="${fc}" opacity="0.85" filter="url(#yo-b2)"/><ellipse cx="${n(x)}" cy="${n(y - 78 * s)}" rx="${n(6 * s)}" ry="${n(16 * s * fl)}" fill="#fff" opacity="0.9"/>`;
  g += `<g stroke="${INK}" stroke-width="${n(5 * s)}" stroke-linecap="round" fill="none"><path d="M${n(x - w / 2)},${n(y - 20 * s)} L${n(x - w * 0.42)},${n(y - h)} M${n(x + w / 2)},${n(y - 20 * s)} L${n(x + w * 0.42)},${n(y - h)} M${n(x - w * 0.42)},${n(y - h)} l${n(w * 0.84)},0 M${n(x - w * 0.46)},${n(y - h * 0.52)} l${n(w * 0.92)},0 M${n(x - w * 0.3)},${n(y - h)} q${n(w * 0.3)},${n(-70 * s)} ${n(w * 0.6)},0"/></g>`;
  if (frost > 0.02) g += [[-0.42, -0.94, 0.9], [0.42, -0.94, 2.3], [-0.48, -0.14, -0.7], [0.48, -0.14, -2.4], [0, -0.52, 1.57], [0, -0.52, -1.57]].map(([a, b, an], i) => fern(x + a * w, y + b * h, an, 120 * s, 40 + i, frost, 2.2 * s, "#ffffff")).join("") + `<path d="M${n(x - w / 2)},${n(y - 20 * s)} L${n(x - w * 0.42)},${n(y - h)} L${n(x + w * 0.42)},${n(y - h)} L${n(x + w / 2)},${n(y - 20 * s)} Z" fill="#dff0ff" opacity="${op(frost * 0.3)}"/>`;
  return { svg: g, light: glow(x, y - h * 0.55, 620 * s * fl, blue > 0.5 ? "blue" : "warm", 0.8) + glow(x, y - h * 0.55, 190 * s, blue > 0.5 ? "white" : "hot", 0.6) };
}
export function room(t = 0, o = {}) {
  const { blue = 0, frostLamp = 0, cold = 0, mist: mi = 0 } = o, fy = 1090, L = o.lamp || { x: 610, y: 1360, s: 1.15 }, vpY = fy - 520, ray = (xb, yy) => 540 + (xb - 540) * (yy - vpY) / (H - vpY);
  const wall = mix("#8a735e", "#5f6f9a", cold); let s = rect(0, 0, W, fy, wall);
  // roof beams + smoke hole
  s += rect(0, 0, W, 300, mix("#4a3c4c", "#3a4470", cold)) + Array.from({ length: 8 }, (_, i) => `<path d="M${i * 160 - 60},300 L${i * 160 + 40},0" stroke="${mix("#6a5346", "#4f5a84", cold)}" stroke-width="26"/><path d="M${i * 160 - 60},300 L${i * 160 + 40},0" stroke="${INK}" stroke-width="2" transform="translate(13,0)"/>`).join("") + Array.from({ length: 30 }, (_, i) => `<path d="M${n(hash(i) * 1080)},${n(20 + hash(i * 3) * 240)} l${n(30 + hash(i * 5) * 40)},-40" stroke="${C.strawS}" stroke-width="3" opacity="0.4"/>`).join("");
  const hole = { x: 560, y: 110 }; s += `<path d="M430,40 L690,40 L720,190 L400,190 Z" fill="#3f5aa0" stroke="${INK}" stroke-width="5"/>` + star(520, 100, 8, 1) + star(640, 140, 5, 0.9) + star(590, 70, 4, 0.8) + snow(t, { cnt: 10, x0: 430, x1: 690, y0: 40, y1: 190, r: 3, speed: 60, seed: 4 }) + `<path d="M400,190 L720,190" stroke="#5a4636" stroke-width="16"/><path d="M430,40 L400,190 M690,40 L720,190" stroke="#5a4636" stroke-width="12"/>`;
  s += rect(0, 290, W, 34, "#5a4636", `stroke="${INK}" stroke-width="3"`);
  // shoji (left two thirds): paper, fibres, snow shadows, branch shadow
  const sx0 = 0, sx1 = 720, sy0 = 350; s += rect(sx0, sy0, sx1, fy - sy0, mix("#e9dcc0", "#cfe0fa", 0.35 + cold * 0.5)) + glow(300, 700, 480, "cool", 0.55);
  s += `<g opacity="0.3" filter="url(#yo-b6)"><path d="M0,520 Q200,560 330,470 Q400,430 470,450 M330,470 Q360,560 430,590 M200,548 Q210,470 260,430" stroke="#40508a" stroke-width="12" fill="none" stroke-linecap="round"/>${snow(t, { cnt: 46, x0: sx0, x1: sx1, y0: sy0, y1: fy, r: 9, speed: 90, wind: -20, col: "#40508a", seed: 12 })}</g>`;
  for (let i = 0; i < 70; i++) s += `<path d="M${n(hash(i * 1.7) * sx1)},${n(sy0 + hash(i * 2.9) * (fy - sy0))} l${n(jit(i, 12))},${n(jit(i * 3, 7))}" stroke="#b9a984" stroke-width="1.4" opacity="0.5"/>`;
  for (let i = 0; i <= 8; i++) s += rect(sx0 + i * 90 - 4, sy0, i % 4 === 0 ? 14 : 7, fy - sy0, "#5a4636");
  for (let j = 0; j <= 6; j++) s += rect(sx0, sy0 + j * ((fy - sy0 - 150) / 6) - 3, sx1, j % 6 === 0 ? 12 : 6, "#5a4636");
  s += rect(sx0, fy - 150, sx1, 150, mix("#7a604a", "#5a6488", cold), `stroke="${INK}" stroke-width="3"`) + grain(0, fy - 150, fy, 31, "#4a3a30", 8, sx1) + rect(sx1, 320, 30, fy - 320, "#5a4636", `stroke="${INK}" stroke-width="3"`);
  // clay wall right: shelf, dried persimmons, toys
  for (let i = 0; i < 40; i++) s += `<path d="M${n(760 + hash(i * 1.3) * 310)},${n(340 + hash(i * 2.1) * 720)} l${n(8 + hash(i) * 10)},${n(jit(i, 4))}" stroke="${mix(wall, "#3a3050", 0.3)}" stroke-width="2" opacity="0.5"/>`;
  s += rect(780, 640, 270, 16, "#5a4636", `stroke="${INK}" stroke-width="3"`) + `<g stroke="${INK}" stroke-width="3"><path d="M820,640 l0,-56 q16,-30 32,0 l0,56 Z" fill="#c9413f"/><circle cx="836" cy="560" r="20" fill="#f3d5bf"/><path d="M900,640 l22,-44 l22,44 Z" fill="#49608f"/><path d="M922,596 l0,-18" /><ellipse cx="1000" cy="622" rx="32" ry="18" fill="#7a8ab0"/></g><path d="M800,345 Q900,380 1040,345" stroke="#8a7a55" stroke-width="4" fill="none"/>` + Array.from({ length: 7 }, (_, i) => `<path d="M${815 + i * 34},${n(352 + Math.sin(i * 0.5) * 10)} l0,34" stroke="#8a7a55" stroke-width="2"/><ellipse cx="${815 + i * 34}" cy="${n(402 + Math.sin(i * 0.5) * 10 + Math.sin(t * 2 + i) * 2)}" rx="12" ry="17" fill="#e8822e" stroke="${INK}" stroke-width="2.5"/>`).join("");
  // tatami
  s += rect(0, fy, W, H - fy, mix(C.tatami, "#8fa6c8", cold * 0.6)) + `<path d="M0,${fy} L${W},${fy}" stroke="${INK}" stroke-width="4"/>`;
  for (let i = 1; i < 60; i++) { const yy = fy + (H - fy) * (i / 60) ** 1.7; s += `<path d="M0,${n(yy)} L${W},${n(yy)}" stroke="${mix("#8f8650", "#6f84a8", cold * 0.6)}" stroke-width="${n(1 + i * 0.03)}" opacity="0.55" stroke-dasharray="${40 + (i * 37) % 60} ${3 + (i % 3)}"/>`; }
  for (const xb of [-700, 60, 900, 1700]) s += `<path d="M${n(ray(xb, fy))},${fy} L${n(ray(xb + 16, fy))},${fy} L${xb + 70},${H} L${xb},${H} Z" fill="${mix("#33456e", "#2c3c70", cold)}" stroke="${INK}" stroke-width="2"/>`;
  s += `<path d="M${n(ray(-700, 1380))},1380 L${n(ray(60, 1380))},1380 L${n(ray(60, 1404))},1404 L${n(ray(-700, 1404))},1404 Z M${n(ray(970, 1560))},1560 L${n(ray(1770, 1560))},1560 L${n(ray(1770, 1590))},1590 L${n(ray(970, 1590))},1590 Z" fill="${mix("#33456e", "#2c3c70", cold)}" stroke="${INK}" stroke-width="2"/>`;
  // sewing box
  const bx = 380, byy = 1560; s += `<g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"><path d="M${bx - 80},${byy} l0,-96 l160,0 l0,96 Z" fill="#8a5a3c"/><path d="M${bx - 80},${byy - 96} l26,-26 l160,0 l-26,26 Z" fill="#a8744c"/><path d="M${bx + 80},${byy} l26,-26 l0,-96 l-26,26 Z" fill="#6a4430"/><path d="M${bx - 70},${byy - 48} l140,0" /><circle cx="${bx}" cy="${byy - 70}" r="6" fill="#c9a85a"/><circle cx="${bx}" cy="${byy - 24}" r="6" fill="#c9a85a"/><ellipse cx="${bx - 10}" cy="${byy - 122}" rx="30" ry="16" fill="#c9413f"/><path d="M${bx - 22},${byy - 130} l-6,-22 M${bx - 6},${byy - 132} l2,-24 M${bx + 6},${byy - 128} l10,-20" stroke="#dfe6f2" stroke-width="2.5"/><rect x="${bx + 44}" y="${byy - 140}" width="26" height="24" rx="4" fill="#33508c"/></g>`;
  const la = andon(L.x, L.y, L.s, t, { blue, frost: frostLamp, flame: o.flame });
  const light = dark(L.x, L.y - 140 * L.s, o.pool ?? 1050, 0.82, blue > 0.5 ? "#15245c" : "#1c2052") + la.light + (mi > 0 ? mist(hole.x, 420, 150, t, mi, 5) + mist(hole.x, 230, 110, t + 1, mi, 9) : "");
  return { back: s, lamp: la.svg, light, floorY: fy, hole, lampP: L };
}
export function yourWindow(t = 0, o = {}) {
  const { frost = 0.6 } = o, x0 = 190, x1 = 890, y0 = 330, y1 = 1230, id = `yow${UID++}`;
  let s = rect(0, 0, W, H, "#3a4678") + Array.from({ length: 12 }, (_, i) => `<path d="M${i * 96},0 l0,${H}" stroke="#44528a" stroke-width="3" opacity="0.5"/>`).join("");
  let out = rect(x0, y0, x1 - x0, y1 - y0, "#34509a") + glow(760, 560, 300, "warm", 0.8) + `<path d="M770,560 l0,700" stroke="#2a3a70" stroke-width="12"/><circle cx="760" cy="556" r="22" fill="#ffe2a0"/><path d="M${x0},1010 Q400,940 600,990 Q760,1020 ${x1},960 L${x1},${y1} L${x0},${y1} Z" fill="#9fb6e6"/><path d="M${x0},900 l70,-80 l90,80 l0,120 l-160,0 Z" fill="#2f4384"/><path d="M${x0 - 10},902 l80,-90 l100,90 Z" fill="${C.snow}"/>` + rect(x0 + 60, 930, 40, 44, "#ffcf7a") + snow(t, { cnt: 70, x0, x1, y0, y1, r: 5, speed: 80, wind: -20, seed: 31 });
  const d = daughter({ x: 500, y: 1760, k: 7.6, fx: 0.25, look: -0.3, open: 1.05, hairLift: 0.18, noShadow: 1, tilt: o.tilt || 0, lookY: o.lookY || 0 }, t);
  out += glow(d.head.x, d.head.y, 300, "white", 0.4) + d.svg;
  let fr = ""; if (frost > 0.02) { fr += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="#dfeeff" opacity="${op(frost * 0.14)}"/>`; [[x0, y1, -0.8], [x1, y1, -2.3], [x0, y0, 0.8], [x1, y0, 2.4], [x0, 780, 0], [x1, 780, Math.PI], [360, y1, -1.2], [720, y1, -1.9]].forEach(([fx2, fy2, an], i) => { for (let j = -1; j <= 1; j++) fr += fern(fx2, fy2, an + j * 0.42, 330 - Math.abs(j) * 80, 70 + i * 5 + j, frost, 3.2, j ? C.ice : "#ffffff"); }); for (let i = 0; i < 30; i++) fr += star(x0 + hash(i) * (x1 - x0), y0 + hash(i * 3) * (y1 - y0), 4 + hash(i * 5) * 5, frost * (0.4 + 0.6 * Math.abs(Math.sin(t * 4 + i)))); fr += glow(d.mouth.x + 10, d.mouth.y + 30, 120 * frost, "white", 0.25); }
  s += `<clipPath id="${id}"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/></clipPath><g clip-path="url(#${id})">${out}${fr}</g>`;
  s += `<g fill="none" stroke="#dfe6f6" stroke-linejoin="round"><rect x="${x0 - 14}" y="${y0 - 14}" width="${x1 - x0 + 28}" height="${y1 - y0 + 28}" stroke-width="30"/><path d="M540,${y0} l0,${y1 - y0} M${x0},780 l${x1 - x0},0" stroke-width="20"/></g><g fill="none" stroke="${INK}" stroke-width="3"><rect x="${x0 - 30}" y="${y0 - 30}" width="${x1 - x0 + 60}" height="${y1 - y0 + 60}"/><rect x="${x0}" y="${y0}" width="${340}" height="${440}"/><rect x="550" y="${y0}" width="340" height="440"/><rect x="${x0}" y="790" width="340" height="440"/><rect x="550" y="790" width="340" height="440"/></g>` + rect(120, y1 + 30, 840, 40, "#c9d2ea", `stroke="${INK}" stroke-width="3"`);
  // curtains, sill things, the bed (your knees under the duvet)
  for (const sd of [-1, 1]) { const cx = sd < 0 ? 0 : 900; s += `<path d="M${cx},210 L${cx + 180},210 Q${cx + 170 + Math.sin(t + sd) * 8},800 ${cx + (sd < 0 ? 150 : 30)},1480 L${cx + (sd < 0 ? 0 : 180)},1480 Z" fill="#6a78b4" stroke="${INK}" stroke-width="3"/>` + Array.from({ length: 5 }, (_, i) => `<path d="M${cx + 20 + i * 34},214 Q${cx + 30 + i * 30},800 ${cx + 16 + i * 30},1476" stroke="#4f5c98" stroke-width="6" fill="none" opacity="0.7"/>`).join(""); }
  s += rect(0, 190, W, 26, "#8f9ac8", `stroke="${INK}" stroke-width="3"`) + `<g stroke="${INK}" stroke-width="3"><path d="M250,${y1 + 30} l8,-70 l64,0 l8,70 Z" fill="#c98a6a"/><path d="M290,${y1 - 40} q-50,-70 -20,-120 q20,60 20,120 q10,-80 50,-110 q0,70 -50,110" fill="#5f9a7a"/><path d="M700,${y1 + 30} l0,-56 l60,0 l0,56 Z" fill="#e6e9f6"/><path d="M760,${y1 - 14} q26,0 26,18 q0,16 -26,14" fill="none" stroke-width="7"/></g>`;
  s += `<path d="M0,1640 Q200,1520 420,1560 Q540,1470 700,1540 Q900,1500 1080,1600 L1080,1920 L0,1920 Z" fill="#5a6cb0" stroke="${INK}" stroke-width="4"/><path d="M0,1700 Q260,1600 420,1640 M520,1560 Q600,1640 560,1920 M700,1600 Q900,1580 1080,1680" stroke="#4558a0" stroke-width="7" fill="none"/>` + Array.from({ length: 14 }, (_, i) => star(60 + hash(i * 2.1) * 960, 1640 + hash(i * 3.7) * 260, 9, 0.35, "#aebcf0")).join("");
  return s + glow(540, 780, 760, "cool", 0.6);
}

// ---------------------------------------------------------------- hero shots
// F1 / frame 0: she kneels over old Mosaku. Self-animating: breath flows in by 0.5 s, frost creeps, fire shrinks, hair sways.
// F1 figure: she kneels in seiza at his head, leaning forward from the hips; one clean kimono silhouette, a hair curtain past her face.
// st { x, y, k, flip, hairLift, talk, open, look, lookY, tilt, lit } -> { svg, front (near sleeve + hand, draw after the sleeper), head, mouth }
export function kneelOver(st = {}, t = 0) {
  const { x = 250, y = 1390, k = 7.8, flip = 1, hairLift = 0.3 } = st, sk = C.skinP, sw = Math.sin(t * 1.4) * 1.3, sw2 = Math.sin(t * 1.9 + 1) * 1.1, tilt = 40 + Math.sin(t * 1.1) * 2 + (st.tilt || 0), hd = [43, -63 - Math.sin(t * 1.5) * 0.5], ln = mix(C.whiteS, INK, 0.3), id = `yoko${UID++}`;
  const body = "M19,-64 Q4,-59 -11,-41 Q-22,-28 -30,-10 Q-35,-3 -41,0 L27,0 Q32,-6 28,-13 Q20,-21 10,-22 Q22,-35 31,-52 Q29,-61 19,-64 Z";
  let s = `<ellipse cx="2" cy="1" rx="50" ry="5" fill="url(#yo-shadow)"/>`;
  s += `<path d="M49,-71 Q58,-52 ${f(56 + sw)},-28 L${f(54.5 + sw)},-33 L${f(53 + sw)},-28 Q51,-50 45,-66 Z" fill="${C.hair}" ${S6}/>`;
  s += `<path d="M27,-56 Q40,-53 ${f(42 + sw2 * 0.6)},-32 Q${f(41 + sw2)},-21 ${f(34 + sw2)},-20 Q27,-32 24,-50 Z" fill="${C.whiteS}" ${S6}/><path d="M${f(41.4 + sw2 * 0.7)},-30 Q${f(40 + sw2)},-22.4 ${f(35 + sw2)},-21.4" stroke="#8fb6ec" stroke-width="1" fill="none"/>`;
  s += `<clipPath id="${id}"><path d="${body}"/></clipPath><path d="${body}" fill="${C.white}" ${S6}/><g clip-path="url(#${id})"><path d="M-30,-10 Q-35,-3 -41,0 L27,0 Q32,-6 28,-13 Q10,-7 -10,-8.5 Q-22,-9 -30,-10 Z" fill="${C.whiteS}" opacity="0.75"/><path d="M19,-64 Q4,-59 -11,-41 Q-22,-28 -30,-10 L-22,-10 Q-14,-30 -2,-44 Q8,-55 19,-60 Z" fill="${C.whiteS}" opacity="0.6"/><g transform="translate(4,-39) rotate(-42)"><rect x="-6.5" y="-18" width="13" height="36" fill="#d5e3fa" ${S6}/><path d="M0,-18 L0,18" stroke="#ffffff" stroke-width="1.2"/><path d="M-4.6,-18 L-4.6,18 M4.6,-18 L4.6,18" stroke="#9fb9e6" stroke-width="0.35" stroke-dasharray="1.2 1.2"/></g>${mark(-14, -18, 1)}${mark(8, -10, 1, 1.2)}${mark(18, -44, 1, 1.1)}${mark(-24, -5, 1, 1)}</g>`;
  s += `<path d="M-13,-47 q-7,-5 -9.5,0.6 q-1.6,5.4 2.6,7.6 q4.6,1 6.4,-3 Z" fill="#c3d4f2" ${S6}/><path d="M-18,-40 q-4,6 -3,12 l4,-1.4 q-0.6,-5 2,-9 Z" fill="#c3d4f2" ${S6}/>`;
  s += `<path d="M10,-22 Q2,-16 -9,-15 M-34,-2 Q-26,-8.5 -15,-9.5 M-24,0 Q-17,-5 -6,-6 M24,-2 Q27,-8 25,-13 M12,-30 Q17,-38 20,-47" stroke="${ln}" stroke-width="0.55" fill="none" stroke-linecap="round"/><path d="M21,-63.4 Q28,-52 15,-33" stroke="#bcd3f5" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M22.6,-63 Q29.6,-52 16.6,-33" stroke="${ln}" stroke-width="0.5" fill="none"/><path d="M19.6,-63.6 Q26,-52 13.6,-34" stroke="#8fb6ec" stroke-width="0.6" fill="none"/>`;
  s += `<path d="M26,-71 Q8,-62 -6,-44 Q-18,-28 -27,-5 Q-19,-9 -13,-24 Q-3,-44 13,-56 Q21,-60 29,-62 Z" fill="${C.hair}" ${S6}/><path d="M20,-65 Q4,-56 -8,-38 Q-16,-26 -21,-12" stroke="${C.hairHi}" stroke-width="0.6" fill="none" opacity="0.6"/>`;
  { const nk = mix(sk, "#6a5a9a", 0.16); s += attachedNeck({ base: { x: 25, y: -59 }, head: { x: hd[0], y: hd[1] }, rot: tilt, scale: 1, jaw: 9, wTop: 3, wBot: 3.5, skin: nk, skinS: mix(nk, INK, 0.4), lw: 0.6 }); }
  s += `<g transform="translate(${pp(hd)}) rotate(${f(tilt)})">${head({ fx: 0.6, skin: sk, bun: 0, open: st.open ?? 0.7, look: st.look ?? 0.1, lookY: st.lookY ?? 0.8, talk: st.talk || 0, lips: "#b4a6d6", brow: 0.2, blush: 0 })}</g>`;
  let cur = `M30,-69 Q26.5,-50 ${f(28.5 + sw)},-31`; for (let i = 0; i < 7; i++) cur += ` l0.9,${f(4 + hash(i) * 3)} l0.9,${f(-4 - hash(i + 3) * 2.4)}`;
  s += `<path d="${cur} Q${f(42 + sw * 0.5)},-44 39.5,-56 Q36,-67 30,-69 Z" fill="${C.hair}" ${S6}/><path d="M33,-64 Q30.5,-48 ${f(32 + sw)},-30 M36.5,-60 Q35.6,-46 ${f(37 + sw)},-31" stroke="${C.hairHi}" stroke-width="0.55" fill="none" opacity="0.65"/>`;
  for (let i = 0; i < 5; i++) { const lf = hairLift * (0.6 + hash(i * 3) * 0.8), dr = Math.sin(t * 1.5 + i * 1.3) * (3 + lf * 6); s += `<path d="M${27 - i},${-67 + i} Q${f(12 - i * 3)},${f(-66 - lf * 16 + dr * 0.4)} ${f(-4 - i * 7 - lf * 16 + dr)},${f(-58 + i * 3 - lf * 26 + dr * 0.6)}" stroke="${C.hair}" stroke-width="${f(1.3 - i * 0.16)}" fill="none" stroke-linecap="round"/>`; }
  const hh = hand({ x: 21, y: -4.2, rot: 3, s: 0.98, pose: "flat", spread: 1.5, thumb: 0.5, skin: sk });
  const fr = hh.svg + `<path d="M11,-58 Q21,-63 26,-54 Q30,-30 ${f(29 + sw2 * 0.4)},-9 Q${f(28.5 + sw2)},-3.4 ${f(21 + sw2)},-2.8 Q${f(11 + sw2)},-3 ${f(8.5 + sw2 * 0.6)},-12 Q7.5,-36 11,-58 Z" fill="${C.white}" ${S6}/><path d="M11,-58 Q7.5,-36 ${f(8.5 + sw2 * 0.6)},-12 Q${f(11 + sw2)},-3 ${f(15 + sw2)},-3 Q12.6,-30 15.4,-58 Z" fill="${C.whiteS}" opacity="0.7"/><path d="M19,-50 Q20.5,-30 ${f(18 + sw2 * 0.6)},-9 M23.4,-46 Q26,-28 ${f(24.6 + sw2 * 0.6)},-10" stroke="${ln}" stroke-width="0.55" fill="none" stroke-linecap="round"/><path d="M${f(28.6 + sw2 * 0.5)},-8.4 Q${f(27.6 + sw2)},-4.4 ${f(21 + sw2)},-3.8" stroke="#8fb6ec" stroke-width="1.1" fill="none" stroke-linecap="round"/>${mark(17, -24, 1, 1.3)}`;
  const TF = `transform="translate(${n(x)},${n(y)}) scale(${f(k * flip)},${f(k)})"`, TS = (p) => ({ x: x + p[0] * k * flip, y: y + p[1] * k });
  return { svg: litW(st.lit, `<g ${TF}>${s}</g>`), front: litW(st.lit, `<g ${TF}>${fr}</g>`), head: TS(hd), mouth: TS(add(hd, rot2([5.4, 7.7], tilt))), hand: TS([30, -4]) };
}
// F1 / frame 0: she kneels over old Mosaku. Self-animating: breath flows in by 0.5 s, frost creeps, fire shrinks, hair sways.
export function frame0(t = 0, o = {}) {
  const breath = o.breath ?? ease(t / 0.55, "out"), frost = o.frost ?? clamp(0.1 + t / 2.6), fa = o.fire ?? clamp(1 - t * 0.28, 0), lift = o.hairLift ?? 0.4 + 0.25 * Math.sin(t * 1.9);
  const h = hut(t, { fire: Math.max(0.12, fa), fireS: 150, hearthY: 1800, poolX: 640, poolY: 1180 }), fl = h.floorY, k = 7.8, fk = 1 + 0.04 * Math.sin(t * 9) + 0.02 * Math.sin(t * 17);
  const wallSh = `<g filter="url(#yo-b14)" opacity="${op(0.28 + 0.3 * fa)}" fill="#161e4c" transform="translate(${n(-30 * fk)},${n(-40 * fk)})"><ellipse cx="430" cy="600" rx="${n(230 * fk)}" ry="${n(270 * fk)}"/><path d="M-60,1020 Q80,600 430,440 Q640,600 600,1020 Z"/></g>`;
  const mk = sleeper({ x: 1060, y: 1090, k: 4.6, flip: -1, kind: "man", tuck: 1, open: o.eye ?? 0, seed: 2, lit: "hut" }, t);
  const y = kneelOver({ x: 250, y: fl, k, hairLift: lift, talk: 0.55 * breath, lit: "hut" }, t);
  const mo = sleeper({ x: 612, y: fl + 14, k, kind: "old", frost, seed: 1, lit: "hut" }, t);
  const br = breathStream(y.mouth, { x: mo.face.x + 34, y: mo.face.y - 6 }, t, { amt: breath, w: 40, sag: 0.1 });
  const ff = frostField({ x: mo.face.x + 10, y: fl + 34 }, { x: mo.face.x + 340, y: fl + 70 }, frost * 0.9, t, 5, { lanes: 4, w: 2.4, film: 0.22, barb: 0.22 });
  return h.back + wallSh + mk.svg + y.svg + mo.svg + y.front + ff + h.front + h.light + glow(y.head.x + 30, y.head.y + 120, 460, "cool", 0.55) + glow(y.head.x + 20, y.head.y + 60, 260, "white", 0.3) + br + glow(mo.face.x, mo.face.y, 220, "white", 0.3 * breath);
}
// the needle: O-Yuki's hand, the needle and thread icing over, her eyes lifting
export function needleClose(t = 0, o = {}) {
  const { ice = 0, lift = 0 } = o, I = clamp(ice), Lf = ease(lift), tr = o.tr ?? I * 0.12, skin = mix(C.skinW, C.skinP, tr), kim = mix(C.indigo, C.white, tr), kimS = mix(C.indigoS, C.whiteS, tr);
  let s = rect(0, 0, W, H, mix("#7a5e52", "#4a5f96", I * 0.8));
  s += `<g filter="url(#yo-b14)" opacity="0.8">${rect(-40, 80, 520, 1100, mix("#e6d6b6", "#bcd3f5", 0.3 + I * 0.5))}${Array.from({ length: 5 }, (_, i) => rect(-40 + i * 120, 80, 14, 1100, "#5a4636")).join("")}${Array.from({ length: 5 }, (_, i) => rect(-40, 80 + i * 240, 520, 12, "#5a4636")).join("")}</g>` + glow(960, 420, 620, I > 0.5 ? "blue" : "warm", 0.95) + `<g filter="url(#yo-b6)"><path d="M880,640 L900,180 L1090,180 L1090,640 Z" fill="${mix("#ffe2a0", "#bfe0ff", I)}"/><path d="M880,640 L900,180 M880,400 l210,0" stroke="#4a3440" stroke-width="12"/></g>` + (I > 0.1 ? [[900, 200, 1.2], [1080, 640, -2.2], [890, 640, -1]].map(([a, b, an], i) => fern(a, b, an, 260, 90 + i, I, 4, "#ffffff")).join("") : "");
  // shoulders, neck, head
  const hc = { x: 520, y: 590 }, tilt = lerp(13, 2, Lf) + Math.sin(t * 1.2) * 0.8;
  s += `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M-60,1420 Q60,1020 400,940 L650,940 Q1000,1020 1140,1420 L1140,1960 L-60,1960 Z" fill="${kim}"/><path d="M-60,1420 Q60,1020 400,940 L470,960 Q200,1100 120,1960 L-60,1960 Z" fill="${kimS}" stroke="none" opacity="0.8"/><path d="M400,940 L520,1290 L650,940 L610,930 L522,1130 L440,930 Z" fill="${mix("#f6efe6", "#bcd3f5", tr)}"/><path d="M455,935 L522,1130 L598,935 Z" fill="${mix(skin, "#6a5a9a", 0.14)}" stroke="none"/><path d="M380,948 L520,1330 L1010,1500 M670,948 L520,1330" fill="none" stroke-width="4"/></g>` + Array.from({ length: 9 }, (_, i) => mark(110 + hash(i * 2.2) * 860, 1080 + hash(i * 4.1) * 300, tr, 16).replace(/stroke-width="[\d.]+"/g, 'stroke-width="5"')).join("");
  s += `<path d="M455,1000 L462,840 L590,840 L598,1000 Q522,1060 455,1000 Z" fill="${mix(skin, "#6a5a9a", 0.14)}" stroke="${INK}" stroke-width="5"/><path d="M462,850 Q522,930 590,850 L590,900 Q522,970 462,900 Z" fill="#4a3a7a" opacity="0.3"/>`;
  s += `<g transform="translate(${hc.x},${hc.y}) rotate(${f(tilt)}) scale(26)">${head({ fx: 0.12, skin, open: lerp(0.5, 1.12, Lf), look: lerp(0.1, 0, Lf), lookY: lerp(0.95, -0.15, Lf), smile: lerp(0.25, -0.15, Lf), brow: Lf * 0.3, bun: 1, frost: I * 0.12, blush: 0.6 * (1 - I * 0.8) })}</g>`;
  s += glow(hc.x + 260, hc.y - 20, 300, I > 0.5 ? "blue" : "warm", 0.3);
  // cloth
  s += `<path d="M-40,1700 Q200,1560 470,1640 Q700,1590 1120,1740 L1120,1960 L-40,1960 Z" fill="#ece2cc" stroke="${INK}" stroke-width="5"/><path d="M-40,1760 Q220,1640 470,1700 M470,1640 Q520,1800 480,1960" stroke="#c4b79a" stroke-width="5" fill="none"/>` + Array.from({ length: 5 }, (_, j) => `<path d="M${40 + j * 20},${1790 + j * 34} Q300,${1690 + j * 34} ${j === 0 ? 505 : 1060},${j === 0 ? 1668 : 1800 + j * 30}" stroke="${C.indigo}" stroke-width="5" stroke-dasharray="20 13" fill="none"/>`).join("") + Array.from({ length: 6 }, (_, i) => `<path d="M${640 + i * 76},${1760 + i * 12} l30,26 l-30,26 l-30,-26 Z" fill="none" stroke="${C.indigo}" stroke-width="4" stroke-dasharray="10 7"/>`).join("");
  const tipP = { x: 512, y: 1668 };
  if (I > 0.02) s += `<g opacity="0.95">${Array.from({ length: 6 }, (_, i) => fern(tipP.x, tipP.y + 20, i * TAU / 6 + 0.5, 150 + hash(i) * 110, 20 + i, I, 3.4, i % 2 ? "#ffffff" : C.ice)).join("")}</g>` + `<ellipse cx="${tipP.x}" cy="${tipP.y + 10}" rx="${n(260 * I)}" ry="${n(90 * I)}" fill="#fff" opacity="0.35" filter="url(#yo-b14)"/>`;
  // left hand holds the cloth
  const hs = mix(skin, "#cfe4ff", I * 0.35), lh = hand({ x: 170, y: 1640, rot: -8, s: 21, flip: 1, pose: [0.38, 0.46, 0.52, 0.6], skin: hs, thumb: 0.55 });
  s += lh.svg + `<path d="M-60,1500 L190,1560 L200,1740 L-60,1800 Z" fill="${kim}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M186,1562 L196,1738" stroke="${mix("#f6efe6", "#bcd3f5", tr)}" stroke-width="16"/>`;
  // right hand pinches the needle
  const tw = (Math.sin(t * 2.2) * 2 + (o.sew ? Math.sin(t * 7) * 16 * o.sew : 0)) * (1 - I), rh = hand({ x: 912, y: 1536 + tw, rot: 192, s: 22, flip: -1, pose: "pinch", skin: hs });
  const pc = rh.pinch, na = rad(118), eyeP = { x: pc.x - Math.cos(na) * 170, y: pc.y - Math.sin(na) * 170 }, nt = { x: pc.x + Math.cos(na) * 150, y: pc.y + Math.sin(na) * 150 };
  const thread = `M${n(eyeP.x)},${n(eyeP.y)} Q${n(eyeP.x + 130)},${n(eyeP.y - 190 + (1 - I) * Math.sin(t * 2) * 14)} ${n(eyeP.x + 40)},${n(eyeP.y + 40)} Q${n(eyeP.x - 110)},${n(eyeP.y + 250)} ${n(tipP.x - 6)},${n(tipP.y)}`;
  const needle = `<path d="${thread}" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="${thread}" stroke="${mix("#c9413f", "#f4fbff", I * 0.7)}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${n(eyeP.x)},${n(eyeP.y)} L${n(nt.x)},${n(nt.y)}" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M${n(eyeP.x)},${n(eyeP.y)} L${n(nt.x)},${n(nt.y)}" stroke="${mix("#dfe6f2", "#ffffff", I)}" stroke-width="6.5" stroke-linecap="round"/><path d="M${n(eyeP.x + 4)},${n(eyeP.y + 6)} l-8,11" stroke="${INK}" stroke-width="2.5"/>`;
  let icy = ""; if (I > 0.02) { for (let i = 0; i < 9; i++) { const u = i / 8, px = lerp(eyeP.x, nt.x, u), py = lerp(eyeP.y, nt.y, u); if (u < I * 1.15) icy += `<path d="M${n(px - 5)},${n(py)} L${n(px + jit(i, 3))},${n(py + (16 + hash(i * 3) * 30) * I)} L${n(px + 5)},${n(py)} Z" fill="#eaf6ff" stroke="#8fbfee" stroke-width="1.5"/>` + star(px + jit(i * 5, 12), py - 10 + jit(i * 7, 8), 7 + hash(i) * 7, 0.6 + 0.4 * Math.sin(t * 9 + i)); } for (let i = 0; i < 6; i++) { const px = eyeP.x + 40 + jit(i * 2, 70), py = eyeP.y - 60 + hash(i * 3) * 190; icy += star(px, py, 6 + hash(i) * 6, I * (0.5 + 0.5 * Math.sin(t * 8 + i * 2))); } icy += glow(pc.x, pc.y, 240 * I, "white", 0.55) + [0, 1, 2].map((i) => star(rh.tip.x + 14 - i * 22, rh.tip.y - 14 - i * 12, 7, I)).join(""); }
  s += needle + rh.svg + `<path d="M${n(pc.x - 4)},${n(pc.y + 4)} L${n(nt.x)},${n(nt.y)}" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M${n(pc.x - 4)},${n(pc.y + 4)} L${n(nt.x)},${n(nt.y)}" stroke="${mix("#dfe6f2", "#ffffff", I)}" stroke-width="6.5" stroke-linecap="round"/><path d="M${n(pc.x - 10)},${n(pc.y + 8)} L${n(nt.x + 12)},${n(nt.y - 22)}" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>` + `<path d="M1140,1380 L888,1450 L880,1640 L1140,1760 Z" fill="${kim}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M892,1452 L884,1638" stroke="${mix("#f6efe6", "#bcd3f5", tr)}" stroke-width="16"/>` + icy;
  return s + dark(900, 560, 1500, 0.72, I > 0.5 ? "#15245c" : "#1c2052") + glow(960, 420, 520, I > 0.5 ? "blue" : "warm", 0.6) + (I > 0.02 ? `<g ${SCR} filter="url(#yo-b6)">${needle}</g>` + glow(pc.x, pc.y, 300 * I, "white", 0.5) : "");
}
// frost racing over the tatami toward Minokichi, the children asleep behind him
export function frostRace(t = 0, o = {}) {
  const { reach = 0.8, chest = 0 } = o, r = room(t, { blue: 1, frostLamp: 1, cold: 0.75, lamp: { x: 470, y: 1250, s: 0.8 }, pool: 1250 });
  const y = yuki({ x: 170, y: 1500, k: 5.6, hairLift: 0.7, look: 0.6, brow: 0.6, wN: [34, -112], handN: "open", hrN: 0, seed: 3, lit: "blueR" }, t);
  const kd = kids({ x: 800, y: 1190, k: 3.5, cloud: 0.8, pull: 0.6 }, t);
  const m = minokichi({ x: 800, y: 1560, k: 5.2, flip: -1, age: 1, pose: "kneel", wN: [-30, -52], wF: [36, -60], handN: "open", handF: "open", bendN: -1, fear: 1, open: 1.2, talk: 0.4, look: 0.6, frost: chest, lean: -4, lit: "blueL" }, t);
  // ferns run along the tatami weave: long straight spines, short barbs, a bright head on each
  let ff = `<path d="M150,1500 Q${n(150 + 420 * reach)},1470 ${n(190 + 560 * reach)},1560 Q${n(150 + 420 * reach)},1700 110,1640 Z" fill="#eaf4ff" opacity="0.2" filter="url(#yo-b14)"/>`;
  for (let i = 0; i < 9; i++) { const u = i / 8, sy = 1520 + u * 150, ty = 1500 + u * 210, L = (m.col.x - 250) * (0.92 + hash(i * 3) * 0.2), a = Math.atan2(ty - sy, L), g = clamp(reach * (0.8 + hash(i * 5) * 0.35)); ff += fern(200 + hash(i) * 50, sy, a, L, 100 + i * 7, g, 3.6 + u * 2, i % 2 ? C.ice : "#ffffff", 0.11, 0.035); const hx = 200 + hash(i) * 50 + Math.cos(a) * L * g, hy = sy + Math.sin(a) * L * g; ff += star(hx, hy, 12 + 5 * Math.sin(t * 9 + i), 1) + glow(hx, hy, 60, "white", 0.7); }
  return r.back + r.lamp + kd.svg + `<g filter="url(#yo-bloom)">${ff}</g>` + y.svg + m.svg + r.light + puff(m.mouth.x - 40, m.mouth.y, 60, t, 0.9, 4) + glow(y.head.x, y.head.y + 200, 560, "white", 0.3) + `<g ${SCR} opacity="0.6">${ff}</g>`;
}
// she walks out into the storm: seen from inside the hut, fresh snow behind her with no prints, our side lit by the fire
export function doorway(t = 0, o = {}) {
  const { fire: fa = 0.7 } = o;
  let s = `<defs><linearGradient id="yo-storm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#24386f"/><stop offset="0.55" stop-color="#5f80c8"/><stop offset="1" stop-color="#9fb8ec"/></linearGradient></defs>` + rect(0, 0, W, H, "url(#yo-storm)") + glow(640, 480, 560, "cool", 0.9);
  s += tree(300, 1010, 130, -1.5, 4, 5, 14, { snow: 1, col: "#3a4a84" }) + tree(830, 1000, 100, -1.62, 4, 9, 11, { snow: 1, col: "#3a4a84" }) + `<path d="M0,1010 Q280,940 560,990 Q820,945 1080,1000 L1080,1920 L0,1920 Z" fill="#cfdcf8"/><path d="M0,1130 Q300,1070 620,1120 Q860,1150 1080,1100 M0,1300 Q360,1230 700,1290 Q900,1320 1080,1280 M100,1440 Q460,1380 980,1440" stroke="#ffffff" stroke-width="7" fill="none" opacity="0.55" stroke-linecap="round"/><path d="M0,1180 Q300,1120 620,1170 Q860,1200 1080,1150 L1080,1230 Q700,1260 0,1240 Z" fill="#a9bfe8" opacity="0.35"/>`;
  for (let i = 0; i < 24; i++) s += star(180 + hash(i * 1.7) * 720, 1040 + hash(i * 3.1) * 480, 4 + hash(i) * 5, 0.4 + 0.6 * Math.abs(Math.sin(t * 4 + i)));
  const y = yuki({ x: o.x ?? 560, y: o.y ?? 1500, k: o.k ?? 6.8, hairLift: 0.8, look: -0.6, fx: 0.2, noShadow: 1, lit: "moon", seed: 2 }, t);
  s += y.svg;
  for (let i = 0; i < 16; i++) { const u = (t * (0.5 + hash(i) * 0.6) + hash(i * 3.3)) % 1, cx = 1180 - u * 1300, cy = 260 + hash(i * 7.1) * 1200 + Math.sin(u * 6 + i) * 60; s += `<path d="M${n(cx)},${n(cy)} q-110,${n(40 * Math.sin(i))} -230,${n(20 + 50 * Math.cos(i * 2))} q-70,-10 -110,${n(-50 * Math.sin(i * 1.3))}" stroke="#f4f8ff" stroke-width="${n(3 + hash(i * 5) * 5)}" fill="none" opacity="${op(0.6 * Math.sin(u * Math.PI))}" stroke-linecap="round"/>`; }
  s += snow(t, { cnt: 150, wind: -320, speed: 260, r: 6, seed: 5 });
  // inside: jambs, lintel, the flung door, threshold, the floor in firelight
  const wd = "#5a4658", jamb = (x0, w) => rect(x0, 0, w, 1640, wd, `stroke="${INK}" stroke-width="5"`) + grain(x0, 0, 1640, x0 + 3, "#3a2c44", 3, w);
  let fr = jamb(0, 180) + jamb(900, 180) + rect(0, 0, W, 250, "#4f3e52", `stroke="${INK}" stroke-width="5"`) + grain(0, 0, 250, 21, "#3a2c44", 1, W) + Array.from({ length: 7 }, (_, i) => `<path d="M${200 + i * 110},250 l-7,${n(40 + hash(i * 3) * 70)} l-7,-${n(40 + hash(i * 3) * 70)} Z" fill="${C.ice}" opacity="0.9"/>`).join("");
  fr += `<path d="M0,330 L150,300 L150,1600 L0,1700 Z" fill="#6a5262" stroke="${INK}" stroke-width="5"/>` + grain(0, 330, 1650, 44, "#3a2c44", 2, 150) + rect(0, 760, 150, 26, "#4a3a4c") + rect(176, 250, 8, 1390, "#ffb060", `opacity="${op(0.5 * fa)}"`) + rect(896, 250, 8, 1390, "#ffb060", `opacity="${op(0.7 * fa)}"`);
  fr += rect(0, 1600, W, 70, "#6a5468", `stroke="${INK}" stroke-width="5"`) + rect(0, 1670, W, 250, "#5d5068") + `<path d="M180,1600 Q420,1560 660,1600 Q560,1700 300,1760 Q200,1700 180,1600 Z" fill="${C.snow}" stroke="${C.snowS}" stroke-width="3"/><path d="M560,1740 L1080,1720 L1080,1920 L500,1920 Z" fill="${mix(C.straw, "#6a5a7a", 0.3)}" stroke="${INK}" stroke-width="4"/>` + Array.from({ length: 9 }, (_, i) => `<path d="M${540 - i * 6},${1750 + i * 20} L1080,${1736 + i * 21}" stroke="${C.strawS}" stroke-width="3" opacity="0.6" stroke-dasharray="46 6"/>`).join("");
  fr += dark(540, 2100, 1500, 0.55) + glow(760, 1980, 760 * fa + 200, "warm", 0.95, 0.7) + glow(760, 1940, 300 * fa, "hot", 0.6) + snow(t, { cnt: 26, wind: -200, speed: 200, r: 7, seed: 15, y0: 1300, x0: 150, x1: 900 });
  return { svg: s + fr, yuki: y };
}
// F2: her white face hangs upside down over his; her hair falls round his head like a tent; one finger on his lips
export function lipsClose(t = 0, o = {}) {
  const { touch = 1, fp = 1, shake = 0 } = o, sc = 21, hc = { x: 540, y: 400 }, mc = { x: 540, y: 1330 }, sk = C.skinP;
  let s = rect(0, 0, W, H, "#2c3a74") + `<path d="M120,1150 Q540,1060 960,1150 L1000,1620 Q540,1690 80,1620 Z" fill="#a58a66" stroke="${INK}" stroke-width="6"/>` + Array.from({ length: 12 }, (_, i) => `<path d="M${130 - i * 3},${1190 + i * 36} Q540,${1110 + i * 40} ${950 + i * 3},${1190 + i * 36}" stroke="#7a6444" stroke-width="3" fill="none" opacity="0.6" stroke-dasharray="50 7"/>`).join("");
  const strand = (sd, i, front) => { const x0 = hc.x + sd * (40 + i * 34), xe = 540 + sd * (310 + i * 62), sw = Math.sin(t * 1.4 + i + sd) * 18, d = `M${n(x0)},${hc.y + 80} C${n(x0 + sd * 50)},${hc.y + 520} ${n(xe - sd * 70 + sw)},1080 ${n(xe + sw * 1.5)},1990`, w = 62 + hash(i + sd) * 26; return `<path d="${d}" stroke="${INK}" stroke-width="${n(w + 8)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${C.hair}" stroke-width="${n(w)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${C.hairHi}" stroke-width="5" fill="none" opacity="0.5" transform="translate(${n(sd * w * 0.2)},0)"/>`; };
  s += `<path d="M300,${hc.y} Q60,900 -60,1920 L1140,1920 Q1020,900 780,${hc.y} Z" fill="#232a5c"/>`;
  for (let i = 6; i >= 0; i--) s += strand(-1, i) + strand(1, i);
  // Minokichi: quilt to the chin, both fists on its edge
  s += `<path d="M430,1560 L650,1560 L680,1800 L400,1800 Z" fill="${mix(C.skinM, "#6a5a9a", 0.2)}" stroke="${INK}" stroke-width="6"/><g transform="translate(${n(mc.x + shake * Math.sin(t * 41) * 4)},${n(mc.y + shake * Math.sin(t * 29) * 3)}) scale(${sc})">${head({ kind: "man", fx: 0.04, open: 1.3, look: 0, lookY: -0.85, fear: 1, talk: 0.12, frost: touch * 0.25 })}</g>`;
  const hl = hand({ x: 250, y: 1840, rot: -86, s: 13, pose: "fist", skin: C.skinM }), hr = hand({ x: 830, y: 1840, rot: -94, s: 13, flip: -1, pose: "fist", skin: C.skinM });
  s += hl.svg + hr.svg + `<path d="M-40,1760 Q540,1690 1120,1760 L1120,1960 L-40,1960 Z" fill="#49608f" stroke="${INK}" stroke-width="6"/><path d="M-40,1760 Q540,1690 1120,1760 L1120,1810 Q540,1740 -40,1810 Z" fill="#e9dfc8" stroke="${INK}" stroke-width="5"/><path d="M-40,1792 Q540,1722 1120,1792" stroke="#c9413f" stroke-width="4" stroke-dasharray="18 12" fill="none"/>` + Array.from({ length: 8 }, (_, i) => rect(i * 150 - 30, 1830 + Math.abs(i - 3.5) * 6, 140, 120, QUILT[(i * 2) % 6], `opacity="0.85"`) + star(i * 150 + 40, 1890, 22, 0.6, "#efe6d0")).join("");
  // her: neck + collar from the top edge, the face upside down
  s += `<path d="M250,-20 L830,-20 L650,150 L430,150 Z" fill="${C.white}" stroke="${INK}" stroke-width="6"/><path d="M430,150 L540,40 L650,150" fill="none" stroke="#8fb6ec" stroke-width="8"/><path d="M465,-20 L615,-20 L608,170 L472,170 Z" fill="${mix(sk, "#6a5a9a", 0.16)}" stroke="${INK}" stroke-width="6"/><g transform="translate(${hc.x},${hc.y}) rotate(180) scale(${sc})">${head({ fx: 0, skin: sk, bun: 0, open: 0.92, look: 0, lookY: -0.9, lips: "#a9b6e0", brow: 0.25, blush: 0, talk: o.talk ?? 0.25 })}</g>`;
  const mouth = { x: mc.x + 4, y: mc.y + 7.9 * sc }, h0 = hand({ rot: 128, s: 14, pose: "point", skin: sk, flip: -1 }), hx = mouth.x - h0.tip.x + 6 + (1 - fp) * 520, hy = mouth.y - h0.tip.y - 8 - (1 - fp) * 380, hh = hand({ x: hx, y: hy, rot: 128, s: 14, pose: "point", skin: sk, flip: -1 });
  s += hh.svg + `<path d="M${n(hx - 62)},${n(hy - 28)} L${n(hx + 34)},${n(hy + 52)} Q${n(hx + 260)},${n(hy - 60)} 1140,${n(hy - 330)} L1140,${n(hy - 700)} Q${n(hx + 200)},${n(hy - 330)} ${n(hx - 62)},${n(hy - 28)} Z" fill="${C.white}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M${n(hx - 52)},${n(hy - 18)} L${n(hx + 30)},${n(hy + 44)}" stroke="#bcd3f5" stroke-width="16" stroke-linecap="round"/><path d="M${n(hx + 60)},${n(hy - 30)} Q${n(hx + 300)},${n(hy - 200)} 1100,${n(hy - 470)} M${n(hx + 30)},${n(hy - 80)} Q${n(hx + 280)},${n(hy - 300)} 1100,${n(hy - 600)}" stroke="${C.whiteS}" stroke-width="5" fill="none"/>`;
  if (touch > 0.02) s += `<g filter="url(#yo-bloom)">${Array.from({ length: 6 }, (_, i) => fern(mouth.x, mouth.y, i * TAU / 6 + 0.4, 90, 300 + i, touch, 2.6, "#ffffff", 0.3)).join("")}</g>` + glow(mouth.x, mouth.y, 150, "white", 0.5 * touch);
  return s + dark(540, 1560, 1500, 0.7) + glow(540, 2000, 900, "warm", 0.8, 0.6) + glow(hc.x, hc.y + 60, 520, "cool", 0.55) + breathStream({ x: hc.x, y: hc.y - 150 }, { x: hc.x + 200, y: hc.y - 330 }, t, { amt: 0, w: 30 });
}

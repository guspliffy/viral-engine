// Crime set bank: helpers shared by every set file (sets/<name>.mjs). Copied in shape from folklore's cabin.mjs / Kelpie sets (those files stay untouched).
//   camXform(cam, d)   cam { z zoom about the frame centre, x y pan in px of the actor plane }, layer depth d: scale 1 + (z - 1) d, shift -d (x, y). Actors go in camXform(cam, 1).
//   loadSet(name)      -> { DIR, LY, href(n), img(n), g(cam, n, extra) }  layers are WebP with alpha in <repo>/assets/crime-sets/<name>/ (in git, farm-safe); the page must allow file:// images.
//   rng(seed)          mulberry32, deterministic;  makeLight(sources) -> { lightAt, figureFilter }  (warm / cool Gaussians);  glow(), shaft(), motes(), rain(), ripples(), reflection()
//   defs               shared <defs> (cs-* ids): soft shadow, warm / cool / white glows, vignette, shaft gradient, rain streak gradient.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
export const W = 1080, H = 1920, PX = W / 941, PY = H / 1672, TAU = Math.PI * 2;
export const f1 = (v) => Math.round(v * 10) / 10, f3 = (v) => Math.round(v * 1000) / 1000;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const PL = `scale(${f3(PX)} ${f3(PY)})`;                       // plate px -> frame px, inside a layer group

// ---- camera (identical to cabin.mjs)
export const camMatrix = (cam = {}, d = 1) => { const z = cam.z ?? 1, s = 1 + (z - 1) * d, ox = -d * (cam.x ?? 0), oy = -d * (cam.y ?? 0); return [s, 0, 0, s, 540 - s * 540 + ox, 960 - s * 960 + oy]; };
export const camXform = (cam, d = 1) => `matrix(${camMatrix(cam, d).map(f3).join(" ")})`;

export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function loadSet(name) {
  const DIR = fileURLToPath(new URL(`../../../../../assets/crime-sets/${name}/`, import.meta.url));
  const LJ = JSON.parse(readFileSync(`${DIR}layers.json`)), LY = LJ.layers;
  const href = (n) => `file://${DIR}${LY[n].file}`;
  const img = (n) => { const r = LY[n]; return `<image href="${href(n)}" x="${f1(r.x)}" y="${f1(r.y)}" width="${f1(r.w)}" height="${f1(r.h)}"/>`; };
  const g = (cam, n, extra = "", d = LY[n]?.depth ?? 1) => `<g transform="${camXform(cam, d)}">${LY[n] ? img(n) : ""}${extra}</g>`;
  return { DIR, LY, LJ, href, img, g };
}

// ---- light: sources { x, y (frame px, camera 0), rx, ry, k (strength 0..1.2), kind "warm" | "cool", pulse(t) -> ~1 }
export function makeLight(sources) {
  const lightAt = (x, y, t = 0) => {
    let warm = 0, cool = 0;
    for (const s of sources) { const v = s.k * Math.exp(-(((x - s.x) / s.rx) ** 2 + ((y - s.y) / s.ry) ** 2)) * (s.pulse ? s.pulse(t) : 1); if (s.kind === "cool") cool += v; else warm += v; }
    return { warm: clamp(warm), cool: clamp(cool) };
  };
  // CSS filter for an actor group: warm lamps push sepia / brightness, cool window light hue-shifts a little bluer
  const figureFilter = (x, y, t = 0, o = {}) => { const { warm, cool } = lightAt(x, y, t); return `sepia(${f1((o.sepia ?? 0.05) + 0.13 * warm)}) saturate(${f3(1.02 + 0.06 * warm - 0.05 * cool)}) hue-rotate(${f1(-5 * cool + (o.hue ?? 0))}deg) brightness(${f3((o.bright ?? 0.95) + 0.05 * warm - 0.02 * cool)})`; };
  return { lightAt, figureFilter };
}

export const defs = `<defs>
<radialGradient id="cs-shad"><stop offset="0" stop-color="#2a1608" stop-opacity="0.7"/><stop offset="0.6" stop-color="#2a1608" stop-opacity="0.4"/><stop offset="1" stop-color="#2a1608" stop-opacity="0"/></radialGradient>
<radialGradient id="cs-warm" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffc468" stop-opacity="1"/><stop offset="0.4" stop-color="#ff9e3a" stop-opacity="0.45"/><stop offset="1" stop-color="#ff8a20" stop-opacity="0"/></radialGradient>
<radialGradient id="cs-white" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff6dc" stop-opacity="1"/><stop offset="0.4" stop-color="#ffe6a8" stop-opacity="0.45"/><stop offset="1" stop-color="#ffdc90" stop-opacity="0"/></radialGradient>
<radialGradient id="cs-cool" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#a8c8ff" stop-opacity="0.8"/><stop offset="0.5" stop-color="#8ab0f0" stop-opacity="0.3"/><stop offset="1" stop-color="#7a9ce0" stop-opacity="0"/></radialGradient>
<radialGradient id="cs-vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stop-color="#1a0c04" stop-opacity="0"/><stop offset="1" stop-color="#1a0c04" stop-opacity="0.4"/></radialGradient>
<linearGradient id="cs-shaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2cc" stop-opacity="0.9"/><stop offset="1" stop-color="#ffe2a8" stop-opacity="0"/></linearGradient>
<linearGradient id="cs-rain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe8f8" stop-opacity="0"/><stop offset="0.5" stop-color="#e8f0ff" stop-opacity="1"/><stop offset="1" stop-color="#dfe8f8" stop-opacity="0"/></linearGradient>
<linearGradient id="cs-refl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<filter id="cs-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="cs-blur3" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3"/></filter>
</defs>`;

// ---- living parts (all pure functions of t)
export const slow = (t, f, p = 0) => Math.sin(TAU * f * t + p);
export const breathe = (t, f = 0.35, p = 0, a = 0.08) => 1 + a * slow(t, f, p) + a * 0.5 * slow(t, f * 2.7, p + 1.3);
/** screen-blend radial glow (frame px, in the layer group the caller puts it in) */
export const glow = (x, y, rx, ry, op, id = "cs-warm") => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#${id})" opacity="${f3(clamp(op, 0, 1))}" style="mix-blend-mode:screen"/>`;
/** soft light shaft: quad from the window (top edge x0..x1 at y0) falling to (x2..x3 at y1); breathes slowly; frame px */
export function shaft(t, i, [x0, x1, y0], [x2, x3, y1], op = 0.12) {
  const o = op * (0.8 + 0.2 * slow(t, 0.07 + 0.013 * i, i * 1.9) + 0.1 * slow(t, 0.19, i));
  return `<polygon points="${f1(x0)},${f1(y0)} ${f1(x1)},${f1(y0)} ${f1(x3)},${f1(y1)} ${f1(x2)},${f1(y1)}" fill="url(#cs-shaft)" opacity="${f3(o)}" filter="url(#cs-blur)" style="mix-blend-mode:screen"/>`;
}
/** slow dust motes, seeded; box = [x0, y0, x1, y1] frame px; they drift up and sway, brighter inside the lit box */
export function motes(t, n, seed, box = [0, 0, W, H], col = "#ffe6b4", op = 0.22, rmax = 2.4) {
  const [x0, y0, x1, y1] = box, w = x1 - x0, h = y1 - y0; let s = "";
  for (let i = 0; i < n; i++) { const r = rng(seed + i), bx = r() * w, by = r() * h, v = 3 + r() * 8, a = 8 + r() * 22, f = 0.06 + r() * 0.16, p = r() * TAU, rr = 0.9 + r() * (rmax - 0.9), o = op * (0.5 + 0.5 * r()) * (0.75 + 0.25 * slow(t, 0.3 + r() * 0.3, p));
    s += `<circle cx="${f1(x0 + (bx + a * slow(t, f, p) + w) % w)}" cy="${f1(y0 + ((by - v * t) % h + h) % h)}" r="${f1(rr)}" fill="${col}" opacity="${f3(o)}"/>`; }
  return s;
}
/** rain streaks in one depth layer. slant = dx per dy (the plate's angle), len px, speed px/s, box = [x0,y0,x1,y1]; positions are hash-seeded + moved by t, wrapped in the box */
export function rain(t, { n = 60, seed = 1, slant = -0.18, len = 40, speed = 900, w = 1.1, op = 0.5, box = [0, 0, W, H], col = "#e4edff" } = {}) {
  const [x0, y0, x1, y1] = box, bw = x1 - x0, bh = y1 - y0 + len; let s = "";
  const nx = slant / Math.hypot(1, slant), ny = 1 / Math.hypot(1, slant);
  for (let i = 0; i < n; i++) { const r = rng(seed * 1000 + i), px = r() * (bw + Math.abs(slant) * bh), py = r() * bh, v = speed * (0.85 + 0.3 * r()), l = len * (0.7 + 0.6 * r()), o = op * (0.5 + 0.5 * r());
    const d = (py + v * t) % bh, y = y0 + d - len, x = x0 + ((px + slant * (d - py) + bw * 4) % (bw + Math.abs(slant) * bh)) - (slant < 0 ? 0 : 0);
    s += `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x + nx * l)}" y2="${f1(y + ny * l)}" stroke="${col}" stroke-width="${f1(w * (0.8 + 0.5 * r()))}" stroke-linecap="round" opacity="${f3(o)}"/>`; }
  return s;
}
/** expanding ripple rings on the ground plane: n seeded spots in the polygon-free box [x0,y0,x1,y1] (frame px), perspective flatness k = ry / rx at row y: kFar..kNear between yFar..yNear */
export function ripples(t, { n = 30, seed = 5, box, yFar, yNear, kFar = 0.14, kNear = 0.3, rmaxFar = 10, rmaxNear = 34, period = 1.3, col = "#dde8ff", op = 0.5 } = {}) {
  const [x0, y0, x1, y1] = box; let s = "";
  for (let i = 0; i < n; i++) { const r = rng(seed * 777 + i), cx = x0 + r() * (x1 - x0), cy = y0 + r() * (y1 - y0), ph = r(), per = period * (0.8 + 0.5 * r()), u = ((t / per + ph) % 1 + 1) % 1;
    const dep = clamp((cy - yFar) / (yNear - yFar)), rm = rmaxFar + (rmaxNear - rmaxFar) * dep, k = kFar + (kNear - kFar) * dep, rr = rm * (0.15 + 0.85 * u), o = op * (1 - u) * (1 - u) * (0.5 + 0.5 * r());
    s += `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rr)}" ry="${f1(rr * k)}" fill="none" stroke="${col}" stroke-width="${f1(1 + 1.3 * dep)}" opacity="${f3(o)}"/>`;
    if (u > 0.25) s += `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rr * 0.55)}" ry="${f1(rr * 0.55 * k)}" fill="none" stroke="${col}" stroke-width="${f1(0.7 + dep)}" opacity="${f3(o * 0.6)}"/>`; }
  return s;
}
/** wet-floor reflection of an actor group drawn by the caller: mirror about the feet row y (frame px, in the actor plane), faded, rippled by t. Pass the same svg string the actor uses. */
export const reflection = (figSvg, x, y, t, op = 0.35, hFade = 400) => `<g opacity="${f3(op)}"><g transform="translate(${f1(x + 2.2 * slow(t, 0.9))} ${f1(2 * y + 2)}) scale(1 -1) translate(${-f1(x)} 0)" filter="url(#cs-blur3)">${figSvg}</g></g>`;
/** soft contact shadow ellipse (frame px) */
export const shadow = (x, y, rx, ry, op = 1) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#cs-shad)" opacity="${f3(op)}"/>`;
/** a linear interpolation along a polyline [[x, y, ...]] at u 0..1 by arc length (the walk lines) */
export function along(pts, u) { const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = seg.reduce((a, b) => a + b, 0); let d = clamp(u) * tot, i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; } const k = seg[i] ? d / seg[i] : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; }
/** the adult head height px (7.4 heads = 1.75 m) at floor row y: a floor with horizon row hy (frame px) seen from eye height eyeM */
export const headAt = (hy, eyeM) => (y) => 0.2365 * (y - hy) / eyeM;

// Folklore set bank, set 3: UNDERWATER in the loch (Codex plate underwater-2): green water, rippled surface light at the top, light shafts, weeds, a mud floor with rocks. No ground to stand on:
// figures drift / sink in the water volume (S.sink), the floor is only the bottom of the frame.
//   import { underwaterSet, camXform, A } from ".../cast/sets/underwater.mjs";
//   const S = underwaterSet({ t, cam: { z: 1.04, x: 20, y: 0 } });                  // all strings are 1080x1920 frame px, camera already applied
//   svg = S.back + S.mid + `<g transform="${camXform(cam)}">` + S.sink({ svg: fig, x, y, t }) ... + `</g>` + S.front + S.light
// Arguments  t seconds (pure functions of t) | cam { z, x, y } as the cabin | dim 0..1 (default 0: 1 = darker, the water seen from deeper; tints back + light)
// Returns    back   bg water + shafts (0.70, waver) + the rippled surface band (0.74, strips shift sideways) + 3 synthetic light shafts (sway, pulse) + far specks (0.85) + foreground weeds (0.90, two clumps bend)
//            mid    the mud floor + rocks (1.0)
//            front  near specks drifting up (1.08) + bottom shade
//            light  green grade, a soft light pool under the surface, vignette (screen / multiply)
//            sink   S.sink({ svg, x, y, t, bob = 1, id }) -> svg string: the figure (placed as you like, e.g. head near (x, y - H)) bobbing slowly by (x, y) = a reference point of the figure (its centre), tinted murky silver-green,
//                   with depth fog over it: 12 % at the top of the water, 72 % at the floor (the fog colour is the water). Use it inside <g transform=camXform(cam, 1)>.
//            meniscus  S.meniscus({ y = 860, t }) -> svg: the water line seen from the side (split-surface shot): 6 px #cfe6d6, wobbles 8 px in 1.2 s; draw it in frame px, over the set and under the actors
//            A      anchors (frame px, camera 0)
// Camera     as the cabin: layer depth d scale 1 + (z - 1) d, shift -d (x, y). Parallax 0.70 / 0.74 / 0.90 / 1.0 / 1.08. Keep x <= 540 (z - 1); the layers carry 34 px side padding.
// Anchors    A.scale (adult head px at mid depth, y 960) | A.surfaceY (the surface band ends here) | A.floorY (top of the mud at the centre) | A.mid { x, y } (open water centre)
//            A.scaleAt(y) = adult head px at y (a figure lower in the frame is nearer: 0.85 at the surface .. 1.15 at the floor times A.scale) | A.weeds { L: x, R: x }
// Layers     WebP in assets/folklore-sets/underwater/ (in git): sets/prep-underwater.sh builds them. The page must be allowed file:// images.
// Living     (Fable 9 Dec: motion must read at phone size) surface band scrolls sideways ~30 px/s (mirror-tiled, seamless, loops after ~77 s) on top of its ripple shift; 3 synthetic shafts sway about 44 px at their feet
//            on a 6 s cycle (baked shafts waver 7 px); weeds bend ~5 deg on 3-3.7 s cycles, out of phase; 26 motes (4-8 px) rise 40-60 px/s (fading at the surface and the floor); a few slow specks. Pure functions of t.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { camXform, camMatrix } from "./cabin.mjs";
export { camXform, camMatrix };
const D = fileURLToPath(new URL("../../../../../../assets/folklore-sets/underwater/", import.meta.url));
const L = JSON.parse(readFileSync(`${D}layers.json`)).layers;
const W = 1080, H = 1920;
const f1 = (v) => Math.round(v * 10) / 10, f3 = (v) => Math.round(v * 1000) / 1000;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, u) => a + (b - a) * u;
export const DEPTH = { bg: 0.7, surface: 0.74, shafts: 0.78, weeds: 0.9, floor: 1.0, front: 1.08 };
const FLOOR_Y = 1740, SURF_Y = 345, SCALE = 140;
export const A = { scale: SCALE, surfaceY: SURF_Y, floorY: FLOOR_Y, mid: { x: 540, y: 960 }, scaleAt: (y) => SCALE * lerp(0.85, 1.15, clamp((y - SURF_Y) / (FLOOR_Y - SURF_Y))), weeds: { L: 120, R: 900 } };
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const img = (name) => { const b = L[name]; return `<image href="file://${D}${b.file}" x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" preserveAspectRatio="none"/>`; };
function strips(name, cam, d, y0, y1, step, off, content) {
  const b = L[name], im = content ?? img(name); let s = "";
  for (let ya = y0; ya < y1; ya += step) {
    const yb = Math.min(y1, ya + step), fa = off(ya), fb = off(yb), k = (fb - fa) / (yb - ya);
    s += `<g transform="${camXform(cam, d)}"><svg x="${f1(b.x)}" y="${f1(ya - 1.5)}" width="${f1(b.w)}" height="${f1(yb - ya + 3)}" viewBox="${f1(b.x)} ${f1(ya - 1.5)} ${f1(b.w)} ${f1(yb - ya + 3)}" overflow="hidden"><g transform="matrix(1 0 ${f3(k)} 1 ${f3(fa - k * ya)} 0)">${im}</g></svg></g>`;
  }
  return s;
}
// the image of layer `name` scrolled sideways by `sc` px, mirror-tiled so the scroll is seamless (period 2 w)
function scrolled(name, sc) {
  const b = L[name], im = img(name), per = 2 * b.w, s0 = ((sc % per) + per) % per; let o = "";
  for (let j = Math.floor(-s0 / b.w); j <= Math.floor((b.w - s0) / b.w); j++) { const X = j * b.w + s0; o += (((j % 2) + 2) % 2 === 0) ? `<g transform="translate(${f1(X)} 0)">${im}</g>` : `<g transform="translate(${f1(2 * b.x + b.w + X)} 0) scale(-1 1)">${im}</g>`; }
  return o;
}
const bend = (rootY, topY, amp, t, ph, f) => (y) => { const u = clamp((rootY - y) / (rootY - topY)); return amp * Math.pow(u, 1.5) * (Math.sin(2 * Math.PI * f * t + ph) + 0.4 * Math.sin(2 * Math.PI * f * 2.1 * t + ph * 1.7)); };
const SPECK = (n, seed, big) => { const r = rng(seed); return Array.from({ length: n }, () => ({ x: r() * W, y: r() * H, v: 4 + r() * 9, a: 6 + r() * 22, f: 0.08 + r() * 0.18, p: r() * 6.283, r: big ? 2 + r() * 3 : 0.9 + r() * 1.6, o: 0.25 + r() * 0.4 })); };
const SP_BACK = SPECK(34, 3, false), SP_FRONT = SPECK(14, 9, true);
const specks = (S, t, k) => S.map((s) => `<circle cx="${f1(((s.x + s.a * Math.sin(2 * Math.PI * s.f * t + s.p)) % W + W) % W)}" cy="${f1((((s.y - s.v * t) % H) + H) % H)}" r="${f1(s.r)}" fill="#d9e8a8" opacity="${f3(s.o * k)}"/>`).join("");
// rising motes (4-8 px, 40-60 px/s): seeded; y wraps between the floor and the surface, fading at both ends
const MOTE = (n, seed) => { const r = rng(seed); return Array.from({ length: n }, () => ({ x: r() * W, y0: r() * (FLOOR_Y - SURF_Y), v: 40 + 20 * r(), a: 8 + 14 * r(), f: 0.1 + 0.15 * r(), p: r() * 6.283, r: 2 + 2 * r(), o: 0.35 + 0.35 * r() })); };
const MO_BACK = MOTE(14, 41), MO_FRONT = MOTE(12, 77);
const motes = (M, t) => M.map((m) => { const span = FLOOR_Y - SURF_Y - 40, c = ((m.y0 + m.v * t) % span + span) % span, y = FLOOR_Y - 20 - c, e = Math.min(1, c / 120, (span - c) / 160);
  return `<circle cx="${f1(((m.x + m.a * Math.sin(2 * Math.PI * m.f * t + m.p)) % W + W) % W)}" cy="${f1(y)}" r="${f1(m.r)}" fill="#e4f0b8" opacity="${f3(m.o * e)}"/>`; }).join("");
export const defs = `<defs>
<linearGradient id="uw-shaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8f4b8" stop-opacity="0.55"/><stop offset="0.5" stop-color="#b7d98e" stop-opacity="0.22"/><stop offset="1" stop-color="#9cc880" stop-opacity="0"/></linearGradient>
<filter id="uw-blur" x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation="14"/></filter>
<radialGradient id="uw-pool" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#d8eeb0" stop-opacity="0.9"/><stop offset="1" stop-color="#9cc880" stop-opacity="0"/></radialGradient>
<linearGradient id="uw-floorshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06140c" stop-opacity="0"/><stop offset="1" stop-color="#06140c" stop-opacity="0.45"/></linearGradient>
<radialGradient id="uw-vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.5" stop-color="#03100a" stop-opacity="0"/><stop offset="1" stop-color="#03100a" stop-opacity="0.6"/></radialGradient>
<linearGradient id="uw-fog" gradientUnits="userSpaceOnUse" x1="0" y1="${SURF_Y}" x2="0" y2="${FLOOR_Y}"><stop offset="0" stop-color="#fff" stop-opacity="0.12"/><stop offset="1" stop-color="#fff" stop-opacity="0.72"/></linearGradient>
<mask id="uw-fogmask" maskUnits="userSpaceOnUse" x="-600" y="0" width="${W + 1200}" height="${H}"><rect x="-600" y="0" width="${W + 1200}" height="${H}" fill="url(#uw-fog)"/></mask>
<filter id="uw-murk" color-interpolation-filters="sRGB" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix type="saturate" values="0.55"/><feColorMatrix type="matrix" values="0.78 0 0 0 0.05  0 0.84 0 0 0.07  0 0 0.8 0 0.05  0 0 0 1 0"/></filter>
<filter id="uw-fogfill" color-interpolation-filters="sRGB" x="-10%" y="-10%" width="120%" height="120%"><feFlood flood-color="#2c5a44"/><feComposite in2="SourceAlpha" operator="in"/></filter>
</defs>`;
export function underwaterSet({ t = 0, cam = {}, dim = 0 } = {}) {
  const cx = (d) => camXform(cam, d), tr = (o) => o;
  const bgOff = (y) => 7 * clamp(1 - (y + 69) / 1000) * Math.sin(2 * Math.PI * (y / 170 - 0.16 * t));
  let back = defs + strips("bg", cam, DEPTH.bg, -69, 1000, 14, bgOff) + `<g transform="${cx(DEPTH.bg)}"><svg x="-34" y="999" width="1150" height="${H - 999 + 60}" viewBox="-34 999 1150 ${H - 999 + 60}" overflow="hidden">${img("bg")}</svg></g>`;
  const sb = L.surface;
  back += strips("surface", cam, DEPTH.surface, sb.y, sb.y + sb.h - 2, 8, (y) => 3.6 * Math.sin(2 * Math.PI * (y / 40 - 0.22 * t)) + 1.8 * Math.sin(2 * Math.PI * (y / 17 + 0.31 * t) + 0.7), scrolled("surface", 30 * t));
  // three synthetic shafts: soft trapezoids from the surface, sway + pulse, drawn in the shafts' own depth
  const sh = [[330, 230, 0.55, 0.0], [560, 300, 0.7, 2.1], [760, 200, 0.45, 4.0]].map(([x0, w, o, ph], i) => { const sw = 10 * Math.sin(2 * Math.PI * (0.165 + 0.012 * i) * t + ph) + 3 * Math.sin(2 * Math.PI * 0.41 * t + ph * 2), pu = 0.7 + 0.3 * Math.sin(2 * Math.PI * (0.11 + 0.03 * i) * t + ph * 1.3);
    return `<polygon points="${f1(x0 + sw)},130 ${f1(x0 + w + sw)},130 ${f1(x0 - 190 + sw * 2.2 + w * 0.5)},1250 ${f1(x0 - 190 + sw * 2.2 - w * 0.4)},1250" fill="url(#uw-shaft)" opacity="${f3(o * pu * (1 - 0.5 * dim))}"/>`; }).join("");
  back += `<g transform="${cx(DEPTH.shafts)}" style="mix-blend-mode:screen"><g filter="url(#uw-blur)">${sh}</g></g>`;
  back += `<g transform="${cx(0.85)}">${specks(SP_BACK, t, 1)}${motes(MO_BACK, t)}</g>`;
  const wl = L.weedsL, wr = L.weedsR;
  back += strips("weedsL", cam, DEPTH.weeds, wl.y, wl.y + wl.h, 18, bend(wl.rootY, wl.y, 62, t, 0.3, 0.33)) + strips("weedsR", cam, DEPTH.weeds, wr.y, wr.y + wr.h, 18, bend(wr.rootY, wr.y, 58, t, 2.6, 0.27));
  const mid = `<g transform="${cx(DEPTH.floor)}">${img("floor")}</g>`;
  const front = `<g transform="${cx(DEPTH.front)}">${specks(SP_FRONT, t, 0.8)}${motes(MO_FRONT, t)}<rect x="-80" y="1500" width="${W + 160}" height="${H - 1500 + 80}" fill="url(#uw-floorshade)"/></g>`;
  const light = `<g transform="${cx(1)}"><ellipse cx="560" cy="330" rx="620" ry="300" fill="url(#uw-pool)" opacity="${f3(0.22 * (1 - 0.6 * dim) * (0.85 + 0.15 * Math.sin(2 * Math.PI * 0.13 * t)))}" style="mix-blend-mode:screen"/></g>
   <rect width="${W}" height="${H}" fill="#0a2a1c" opacity="${f3(0.45 * dim)}" style="mix-blend-mode:multiply"/><rect width="${W}" height="${H}" fill="url(#uw-vig)"/>`;
  function sink({ svg, x = 540, y = 960, t: tt = t, bob = 1, id } = {}) {
    const ID = id ?? "uw" + hash(svg), dy = bob * 7 * Math.sin(2 * Math.PI * 0.21 * tt + x * 0.013), dx = bob * 4 * Math.sin(2 * Math.PI * 0.13 * tt + y * 0.01);
    return `<g transform="translate(${f1(dx)} ${f1(dy)})"><defs><g id="${ID}">${svg}</g></defs><g filter="url(#uw-murk)"><use href="#${ID}"/></g><g mask="url(#uw-fogmask)" opacity="0.85"><g filter="url(#uw-fogfill)"><use href="#${ID}"/></g></g></g>`;
  }
  const meniscus = ({ y = 860, t: tt = t } = {}) => { let d = ""; for (let x = -40; x <= W + 40; x += 30) d += `${d ? "L" : "M"}${x} ${f1(y + 4 * Math.sin(2 * Math.PI * (tt / 1.2 + x / 260)) + 1.5 * Math.sin(2 * Math.PI * (tt / 0.7 - x / 90)))} `;
    return `<path d="${d}" fill="none" stroke="#cfe6d6" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>`; };
  return { back, mid, front, light, A, sink, meniscus };
}

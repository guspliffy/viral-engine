// The Kelpie's close-up heads, traced from K2 (drawings 1, 2, 3, 5, 6) and K2-b (drawing 4): trace/kelpie-heads-seeds.json -> trace/kelpie-heads/<name>.json.gz
//   drawKelpieHead(name, x, y, H, { flip = 1, id = "kelpieHead", t = 0, palette = "film", zoom = true }) -> SVG group string
//   H     the cast's one head height px, the same H as drawKelpie (KH = 2 H, poll to muzzle). A head drawn at H is the kelpie of drawKelpie at H.
//   t     seconds: the mane blades drift (3 s, phase per blade, 4.6 deg at the tip, up and back), as the mane of drawKelpie. Ears / hide are still.
//   name  "soft"   K2 1  side, SOFT eye (iris, slot pupil, highlight), ears up. Origin: the neck cut's middle (x, y = the bottom edge of the neck)
//         "flat"   K2 2  side, FLAT eye (black disc, ring), ears pinned back. Same head and same size as "soft": the eye swap is soft <-> flat in place
//         "low"    K2 3  3/4 view, head lowered, SOFT eye, ears up. Origin: the neck cut's middle
//         "front"  K2-b 4  front, head + neck, both eyes FLAT (ring in the hide highlight tone), ears laid back (two short tips). Origin: the neck cut's middle
//         "eye"    K2 5  eye macro (soft, slot pupil), a rounded square crop of the hide. Origin: the crop's middle
//         "muzzle" K2 6  muzzle macro (nostril, lips, 6 weed whiskers). Origin: the crop's middle
//   flip  -1 mirrors about the origin (the sheet faces screen-right).
//   zoom  macros only: true (default) draws the macro MAGNIFIED by ZOOM[name], i.e. the same patch of the head that "soft" shows at H, enlarged so its eye / nostril is
//         as big as the macro's drawing; false = 1:1 (the crop is then only about 0.5 H wide).
// Parts per drawing: mane0.. / mane1.. (blades, behind), earF, head (hide, neck stub, eye, all shading), earN; macros: head only. Colours: "film" (DESIGN, as drawKelpie) | "sheet".
import { loadTraced, pathD } from "./traced.mjs";
const DIR = new URL("./trace/kelpie-heads/", import.meta.url);
const f = (v) => Math.round(v * 10) / 10;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const hx = (a) => "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
// the sheet's colours -> film (same map as kelpie.mjs; local copy because kelpie.mjs does not export it)
const MAP = [["#3d4563", "#1c2030"], ["#2a304a", "#10121b"], ["#232840", "#0c0e15"], ["#8fb0cf", "#5f80a3"], ["#4d5674", "#2c3245"], ["#2f6a58", "#234a40"], ["#1f4a44", "#142e2c"], ["#8cc4a6", "#6fa58c"]];
const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
function film(c) {
  const a = hex(c), lum = 0.299 * a[0] + 0.587 * a[1] + 0.114 * a[2];
  if (lum < 28) return "#06070b";
  if (a[1] > a[2] + 14 && a[0] > a[2] + 14 && lum < 150) return hx(a.map((v) => v * 0.62));   // olive weed: darker, own hue
  let best = MAP[0], d = 1e9; for (const m of MAP) { const e = dist(a, hex(m[0])); if (e < d) { d = e; best = m; } }
  const fb = hex(best[1]), sb = hex(best[0]); return hx(a.map((v, i) => fb[i] * (v / Math.max(1, sb[i])) ** 0.6));
}
export const NAMES = ["soft", "flat", "low", "front", "eye", "muzzle"];
// magnification of the macros against the head at the same H (feature size in the macro / the same feature in "soft": eye width, nostril length)
export const ZOOM = { eye: 8.1, muzzle: 5.6 };
const ext = (p) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const s of p.d) for (let i = 1; i < s.length; i += 2) { a = Math.min(a, s[i]); c = Math.max(c, s[i]); b = Math.min(b, s[i + 1]); d = Math.max(d, s[i + 1]); } return [a, b, c, d]; };
// paper-tan specks in mane / ears / whiskers (antialiasing halo of the ink: fill r > b + 25, lum > 120; the head keeps its eye)
const tan = (p, name) => { if (name === "head") return false; const c = hex(p.fill); return c[0] > c[2] + 25 && c[1] > c[2] && 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2] > 120; };
const rot = (p, c, a) => { const s = Math.sin(a), k = Math.cos(a), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k]; };
const smooth = (e0, e1, x) => { const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
// a blade drifts about its root (the point nearest the hide's middle): rotation grows 0 -> 1 along the blade (smooth), 4.6 deg at the tip, 3 s, phase per blade
function drift(T, name, k, t) {
  const pts = []; for (const p of T.parts[name].paths) for (const c of p.d) for (let i = 1; i < c.length; i += 2) pts.push([c[i], c[i + 1]]);
  const hh = T.parts.head.paths.map(ext), hb = [Math.min(...hh.map((e) => e[0])), Math.min(...hh.map((e) => e[1])), Math.max(...hh.map((e) => e[2])), Math.max(...hh.map((e) => e[3]))];
  const mid = [(hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2];
  const dm = (p) => Math.hypot(p[0] - mid[0], p[1] - mid[1]);
  const root = pts.reduce((b, p) => (dm(p) < dm(b) ? p : b)), far = Math.max(...pts.map((p) => Math.hypot(p[0] - root[0], p[1] - root[1])));
  const a = (4.6 * Math.sin(2 * Math.PI * (t / 3 + k * 0.37)) * Math.PI) / 180;
  return (p) => rot(p, root, a * smooth(0, 1, Math.hypot(p[0] - root[0], p[1] - root[1]) / Math.max(0.5, far)));
}
export function drawKelpieHead(name, x = 0, y = 0, H = 120, { flip = 1, id = "kelpieHead", t = 0, palette = "film", zoom = true } = {}) {
  if (!NAMES.includes(name)) throw new Error("no kelpie head " + name + " (" + NAMES.join(" | ") + ")");
  const T = loadTraced(DIR, name), Z = zoom && ZOOM[name] ? ZOOM[name] : 1, h = H * Z;
  const col = palette === "sheet" ? (c) => c : film, line = palette === "sheet" ? T.line ?? "#1e1512" : "#06070b";
  const scr = (p) => [x + flip * p[0] * h, y - p[1] * h];
  const o = []; let k = 0;
  for (const nm of T.order) {
    const P = T.parts[nm]; if (!P) continue;
    const mv = /^mane\d/.test(nm) ? drift(T, nm, ++k, t) : (p) => p;
    // paper-tan specks are repainted in the part's main colour (a hole would show the background)
    const main = P.paths.filter((p) => !tan(p, nm)).map((p) => [p, (() => { const e = ext(p); return (e[2] - e[0]) * (e[3] - e[1]); })()]).sort((a, b) => b[1] - a[1])[0]?.[0].fill;
    o.push(`<g data-part="${nm}">` + P.paths.map((p) => `<path d="${pathD(p.d, (q) => scr(mv(q)))}" fill="${p.fill === T.line ? line : col(tan(p, nm) && main ? main : p.fill)}"/>`).join("") + "</g>");
  }
  return `<g id="${id}">${o.join("")}</g>`;
}

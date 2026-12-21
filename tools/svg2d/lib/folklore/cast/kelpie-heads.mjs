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
// Part 5 (K2 fix round): manes are rebuilt from the union of each blade's traced paths (one even olive fill per view, thin outline, no blotches); soft / low irises
//   are a gradient polygon (T.iris, from trace/kelpie-heads-prep.py extras) over the head; the eye macro's iris is one smooth gradient; the muzzle whiskers are the sheet's 6 whisker polygons (T.whisk).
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
  if (a[0] > a[1] + 10 && a[0] > a[2] + 14 && lum < 160) return hx(a.map((v) => v * 0.95));   // warm brown (iris): keeps its hue and most of its value
  if (a[1] > a[2] + 14 && a[0] > a[2] + 14 && lum < 200) return hx(a.map((v) => v * 0.62));   // olive weed (mane, whiskers): darker, own hue
  let best = MAP[0], d = 1e9; for (const m of MAP) { const e = dist(a, hex(m[0])); if (e < d) { d = e; best = m; } }
  const fb = hex(best[1]), sb = hex(best[0]); return hx(a.map((v, i) => fb[i] * (v / Math.max(1, sb[i])) ** 0.6));
}
export const NAMES = ["soft", "flat", "low", "front", "eye", "muzzle"];
// magnification of the macros against the head at the same H (feature size in the macro / the same feature in "soft": eye width, nostril length)
export const ZOOM = { eye: 8.1, muzzle: 5.6 };
const ext = (p) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const s of p.d) for (let i = 1; i < s.length; i += 2) { a = Math.min(a, s[i]); c = Math.max(c, s[i]); b = Math.min(b, s[i + 1]); d = Math.max(d, s[i + 1]); } return [a, b, c, d]; };
// paper-tan specks in mane / ears / whiskers (antialiasing halo of the ink: fill r > b + 25, lum > 120; the head keeps its eye)
const tan = (p, name) => { if (name === "head") return false; const c = hex(p.fill); return c[0] > c[2] + 25 && c[1] > c[2] && 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2] > 120; };
// a tiny path (< 0.06 H) with no bigger path of its part within 0.06 H is an isolated trace speck (K2 3 film column: a speck left of the lowered head): dropped
const BIGPTS = new WeakMap();
function stray(P, p) {
  const e = ext(p); if (Math.max(e[2] - e[0], e[3] - e[1]) >= 0.06) return false;
  let pts = BIGPTS.get(P); if (!pts) { pts = []; for (const q of P.paths) { const g = ext(q); if (Math.max(g[2] - g[0], g[3] - g[1]) >= 0.06) for (const s of q.d) for (let i = 1; i < s.length; i += 2) pts.push([s[i], s[i + 1]]); } BIGPTS.set(P, pts); }
  const cx = (e[0] + e[2]) / 2, cy = (e[1] + e[3]) / 2; for (const q of pts) if (Math.hypot(q[0] - cx, q[1] - cy) < 0.06) return false;
  return true;
}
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
// the view's mane olive: area-weighted mean of the olive-hue blade paths (tan halo and ink dropped), so every blade of a drawing is one even tone
const OLIVE = new WeakMap();
function olive(T) {
  let o = OLIVE.get(T); if (o) return o; let s = [0, 0, 0], w = 0;
  for (const n of T.order) if (/^mane\d/.test(n) && T.parts[n]) for (const p of T.parts[n].paths) {
    const c = hex(p.fill), l = 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]; if (!(c[1] > c[2] + 14 && c[0] > c[2] + 14 && l > 35 && l < 130)) continue;
    const e = ext(p), a = (e[2] - e[0]) * (e[3] - e[1]); for (let i = 0; i < 3; i++) s[i] += c[i] * a; w += a;
  }
  o = w ? hx(s.map((v) => v / w)) : "#4a5239"; OLIVE.set(T, o); return o;
}
const polyD = (polys, S) => polys.map((q) => "M" + q.map((p) => { const r = S(p); return `${f(r[0])},${f(r[1])}`; }).join("L") + "Z").join("");
export function drawKelpieHead(name, x = 0, y = 0, H = 120, { flip = 1, id = "kelpieHead", t = 0, palette = "film", zoom = true } = {}) {
  if (!NAMES.includes(name)) throw new Error("no kelpie head " + name + " (" + NAMES.join(" | ") + ")");
  const T = loadTraced(DIR, name), Z = zoom && ZOOM[name] ? ZOOM[name] : 1, h = H * Z;
  const col = palette === "sheet" ? (c) => c : film, line = palette === "sheet" ? T.line ?? "#1e1512" : "#06070b";
  const scr = (p) => [x + flip * p[0] * h, y - p[1] * h];
  const o = []; let k = 0, under = false;
  // the lowest mane blade lies along the neck edge: its outline and the neck's outline leave a hairline of paper between them. An olive underlay of the head (grown ~1.5 px), drawn
  // between the blades and the head and masked to a band round that blade, closes it (the neck's own outline stays on top)
  const mb = T.order.filter((n) => /^mane\d/.test(n) && T.parts[n]).map((n) => ({ n, e: T.parts[n].paths.map(ext).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]) })).sort((a, b) => a.e[1] - b.e[1])[0];
  const k0 = 1 + T.order.filter((n) => /^mane\d/.test(n) && T.parts[n]).indexOf(mb?.n);
  const oliveC = col(olive(T)), maneLine = palette === "sheet" ? "#0a0c08" : "#06070b", tw = Math.max(1.1, 0.008 * h);
  for (const nm of T.order) {
    const P0 = T.parts[nm]; if (!P0) continue;
    let P = { ...P0, paths: P0.paths.filter((p) => !stray(P0, p)) };
    if (mb && !under && !/^mane\d/.test(nm) && T.parts.head) {
      under = true; const mv0 = drift(T, mb.n, k0, t);
      o.push(`<mask id="${id}-gm" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000"><g fill="#fff" stroke="#fff" stroke-width="${f(0.09 * h)}" stroke-linejoin="round">` +
        T.parts[mb.n].paths.map((p) => `<path d="${pathD(p.d, (q) => scr(mv0(q)))}"/>`).join("") + `</g></mask><g mask="url(#${id}-gm)" data-part="gap">` +
        T.parts.head.paths.filter((p) => !stray(T.parts.head, p)).map((p) => `<path d="${pathD(p.d, scr)}" fill="${oliveC}" stroke="${oliveC}" stroke-width="${f(0.05 * h)}" stroke-linejoin="round"/>`).join("") + "</g>");
    }
    if (/^mane\d/.test(nm)) {   // one even olive blade: every traced path of the blade (olive, shade, ink, halo) is the same olive, over a line-colour pass 2 tw wide -> a thin outline root to tip
      const mv1 = drift(T, nm, ++k, t), ds = P.paths.filter((p) => { const e = ext(p); return Math.max(e[2] - e[0], e[3] - e[1]) >= 0.075; }).map((p) => pathD(p.d, (q) => scr(mv1(q))));
      o.push(`<g data-part="${nm}"><g fill="${maneLine}" stroke="${maneLine}" stroke-width="${f(2.6 * tw)}" stroke-linejoin="round">${ds.map((d) => `<path d="${d}"/>`).join("")}</g>` +
        `<g fill="${oliveC}" stroke="${oliveC}" stroke-width="${f(1.0 * tw)}" stroke-linejoin="round">${ds.map((d) => `<path d="${d}"/>`).join("")}</g></g>`);
      continue;
    }
    // muzzle: the traced whisker part keeps only its head-coloured + ink paths (they fill the chin where the whiskers were cut out of the head); the whiskers are the sheet polygons below
    if (nm === "whisk" && T.whisk) P.paths = P.paths.filter((p) => { const c = hex(p.fill); return !(c[0] > c[2] + 8) && ext(p)[1] > -0.235; });
    // paper-tan specks are repainted in the part's main colour (a hole would show the background)
    const main = P.paths.filter((p) => !tan(p, nm)).map((p) => [p, (() => { const e = ext(p); return (e[2] - e[0]) * (e[3] - e[1]); })()]).sort((a, b) => b[1] - a[1])[0]?.[0].fill;
    // macros: the hide's tone bands are soft in the sheet (gradients the vectoriser flattens): a band lighter than the hide is halved in contrast, and every hide-tone band bleeds
    // a 50 % rim of its own colour over its edge (stroke), so no band edge reads hard (nostril rim, eye cheek)
    const macro = (name === "eye" || name === "muzzle") && nm === "head", hm = macro ? hex(main) : null, lumOf = (c) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
    const mk = (p) => {
      let c = p.fill; const a = hex(c), hide = macro && a[2] > a[0] && lumOf(a) > 40 && lumOf(a) < 110, e = hide ? ext(p) : null, area = hide ? (e[2] - e[0]) * (e[3] - e[1]) : 0;
      if (hide && lumOf(a) > lumOf(hm) + 8 && area > 0.003) c = hx(a.map((v, i) => hm[i] + (v - hm[i]) * 0.5));
      const fl = p.fill === T.line ? line : col(tan(p, nm) && main ? main : c), d = pathD(p.d, scr);
      return `<path d="${d}" fill="${fl}"${hide && area > 0.003 ? ` stroke="${fl}" stroke-opacity="0.5" stroke-width="${f(0.007 * h)}" stroke-linejoin="round"` : ""}/>`;
    };
    // eye macro: the iris is one smooth gradient (dark lid-shaded top -> warm lower half, a soft vignette), no tone-band edge: every brown path of the eyeball (a cutout trace: the lighter band
    // is a second path) is painted with the same gradient, in user space over their joint box
    const brown = (p) => { const c = hex(p.fill); return c[0] > c[2] + 10 && c[0] > c[1] + 4 && lumOf(c) < 160; };
    const irisG = (gid, rgb, bx) => `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(bx[1])}" x2="0" y2="${f(bx[1] + bx[3])}">${[[0, 0.55], [0.45, 0.82], [0.65, 0.96], [1, 1.02]].map(([o2, m]) => `<stop offset="${o2}" stop-color="${col(hx(rgb.map((v) => v * m)))}"/>`).join("")}</linearGradient>` +
      (bx[4] ? `<radialGradient id="${gid}v" gradientUnits="userSpaceOnUse" cx="${f(bx[0] + bx[2] / 2)}" cy="${f(bx[1] + 0.62 * bx[3])}" r="${f(0.62 * Math.max(bx[2], bx[3]))}"><stop offset="0.55" stop-color="${col("#140e0c")}" stop-opacity="0"/><stop offset="1" stop-color="${col("#140e0c")}" stop-opacity="0.45"/></radialGradient>` : "");
    const boxOf = (ps) => { let r = [1e9, 1e9, -1e9, -1e9]; for (const p of ps) { const e = ext(p); r = [Math.min(r[0], e[0]), Math.min(r[1], e[1]), Math.max(r[2], e[2]), Math.max(r[3], e[3])]; } return r; };
    const scrBox = (e, vig) => { const a = scr([e[0], e[3]]), b = scr([e[2], e[1]]); return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), vig]; };
    const bp = name === "eye" && nm === "eyeball" ? P.paths.filter(brown) : [];
    // macros: the bleed strokes of the hide bands would spill a pale scalloped halo past the card edge: the head group is clipped to the union of its own paths
    const clipM = macro ? `<clipPath id="${id}-mc">${P.paths.map((p) => `<path d="${pathD(p.d, scr)}"/>`).join("")}</clipPath>` : "";
    o.push(clipM + `<g data-part="${nm}"${macro ? ` clip-path="url(#${id}-mc)"` : ""}>` + (bp.length ? irisG(`${id}-ir`, [84, 61, 50], scrBox(boxOf(bp), 1)) + (() => { const d = bp.map((p) => pathD(p.d, scr)).join(""); return `<path d="${d}" fill="url(#${id}-ir)" stroke="url(#${id}-ir)" stroke-width="${f(0.012 * h)}" stroke-linejoin="round"/><path d="${d}" fill="url(#${id}-irv)"/>`; })() : "") + P.paths.filter((p) => !bp.includes(p)).map(mk).join("") + "</g>");
    // soft / lowered heads: the sheet's brown iris (the cluster trace merges it into the hide's grey), polygons with holes for pupil + highlight, one gradient, over the head
    if (nm === "head" && T.iris) {
      const I = T.iris;
      o.push(`<g data-part="iris">${irisG(`${id}-is`, I.rgb, scrBox([I.box[0], I.box[1], I.box[2], I.box[3]], 0))}<path d="${polyD(I.polys, scr)}" fill="url(#${id}-is)" fill-rule="evenodd"/></g>`);
    }
  }
  // the muzzle's whiskers: the sheet's six whisker polygons (ink outline polygon, olive polygon), one olive tone each
  if (T.whisk) o.push(`<g data-part="whisk">` + T.whisk.map((w) => `<path d="${polyD(w.o, scr)}" fill="${line}"/><path d="${polyD(w.i, scr)}" fill="${col(hx(w.rgb))}"/>`).join("") + "</g>");
  // the eye macro's wet lower rim: one continuous stroke (T.rim, read off the sheet by the prep), sheet rose / film #8fb4cf
  if (T.rim) {
    const q = T.rim.pts.map((p) => scr(p)), d = "M" + q.map((p) => `${f(p[0])},${f(p[1])}`).join("L");
    o.push(`<g data-part="rim"><path d="${d}" fill="none" stroke="${palette === "sheet" ? "#b97f7b" : "#8fb4cf"}" stroke-width="${f(T.rim.w * h)}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="${palette === "sheet" ? 0.95 : 0.9}"/></g>`);
  }
  return `<g id="${id}">${o.join("")}</g>`;
}

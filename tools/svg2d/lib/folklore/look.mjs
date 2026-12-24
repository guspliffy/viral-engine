// THE folklore look (4 Dec 2026, base step 2a). One version of what the Erlking, Adze, Changeling and Tokoloshe look modules each copied
// (grade was defined in 35 lib files, lightBlobs in 19, mood in 20; Tokoloshe's builder picked a 1-argument clamp and called it with 3).
// The painterly marks (lightBlobs, ink, patches, dabs, blades, wob, grain, smoothPath, taper, paint, compact) live here ONCE; a video
// brings only its palette, as data:
//   import { makeLook, BASE_SRC } from "./folklore/look.mjs";
//   export const LK = makeLook({ name: "tokoloshe", src: { ...BASE_SRC, wall: ["s", "#72374D"], ... }, state: { NIGHT: 0.2, LAMP: -0.2 },
//     sky: (M) => [M.sky, M.sky, M.skyT, M.skyT, M.skyT], grade: { cold: "wallMoon", coldAmt: 0.3, warm: "wallWarm", warmAmt: 0.2 }, vig: 0.15 });
//   LK.mood(threat) FIRST in every frame -> LK.M.<key> colours; ... set, people, creature ...; then LK.grade() + LK.vignette() + LK.grain(seed)
// A src entry is [kind, calm hex] (relief / threat stops derived by the kind, the Tokoloshe way), or explicit stops [relief, calm, threat]
// or [relief, calm, half, threat] (the Changeling / Erlking way; null = take the nearest stop), or one hex (constant).
// Kinds (Sol-safe: shifts go toward the light colours, never toward grey):
//   s surface (relief warm .30, threat dark .40)  c cloth (.18 / .30)  k skin (relief amber .28, threat violet .35)  d line (.12 / .25)
//   w cold outdoor (.08 / .35)  e emissive (constant: a light never changes colour, it grows or shrinks)
// Deterministic: hash() seeds only. Everything is screen px on the 1080 x 1920 frame (W, H from legend.mjs).
import { W, H, PAL, n, lerp, clamp, hash, mix, defs as baseDefs } from "../legend.mjs";

export const INK = "#15152B";
export { W, H, n, lerp, clamp, hash, mix };

// the house folklore palette (the Lechuza / Night Marchers first look: bold saturated colour, thin dark outlines, a warm lamp against
// a cold night): every base set and base person reads only these keys, so they work in any video; a video overrides any of them.
export const BASE_SRC = {
  ink: ["e", INK], vig: ["e", "#15132E"],
  // room
  wall: ["s", "#72374D"], wallT: ["s", "#4E2B53"], wallWarm: ["s", "#D05824"], wallMoon: ["w", "#3E4498"],
  floor: ["s", "#3A2C55"], floorT: ["s", "#271F43"], wood: ["s", "#8A5236"], woodT: ["s", "#5A3229"], beam: ["s", "#4A2A30"],
  thatch: ["s", "#AF663D"], thatchT: ["s", "#814430"], stone: ["w", "#4A567C"], stoneT: ["w", "#363950"],
  window: ["w", "#2B6891"], windowT: ["w", "#1F496E"], door: ["w", "#377F7D"], doorT: ["w", "#256064"], under: ["d", "#15162D"],
  bed: ["s", "#373D75"], bedT: ["s", "#252954"], sheet: ["c", "#DFC49E"], sheetT: ["c", "#98839C"], blanket: ["c", "#9E394F"], blanketT: ["s", "#6E294C"], pillow: ["c", "#E7BD85"],
  hearth: ["s", "#5B3A3A"], hearthT: ["s", "#3A2430"], pot: ["d", "#1E1A2E"],
  // light (emissive)
  moon: ["e", "#416AB8"], moonCut: ["e", "#B8DFFF"], moonDisc: ["e", "#B3D3DA"], lampPool: ["e", "#F8A33D"],
  flame: ["e", "#FFBC48"], flameCore: ["e", "#FFE293"], ember: ["e", "#E2552A"], amberRim: ["e", "#E9A43E"],
  // outside
  sky: ["w", "#141D58"], skyT: ["w", "#171B58"], skyLow: ["w", "#2A2A6A"], cloud: ["w", "#182363"], hill: ["w", "#121238"], farTrees: ["w", "#171D4D"],
  tree: ["w", "#1B2A3E"], treeT: ["w", "#111C2C"], leaf: ["w", "#2E4A3E"], leafT: ["w", "#1D3330"], grass: ["w", "#3D5A3A"], grassT: ["w", "#26402D"], path: ["s", "#5B4A5E"], pathT: ["s", "#3E3248"],
  houseWall: ["s", "#8C6A72"], houseWallT: ["s", "#5E4458"], roof: ["s", "#4E3049"], roofT: ["s", "#33223A"], fence: ["s", "#6A4A3E"],
  // people (base cast colours; a video's cast overrides them)
  skin: ["k", "#C98A62"], skinT: ["k", "#9A5E45"], skinDark: ["k", "#7A452E"], skinDarkT: ["k", "#5A3126"], skinPale: ["k", "#E8C2A0"], skinPaleT: ["k", "#B98E78"],
  hair: ["d", "#21182D"], hairT: ["d", "#31223B"], hairGrey: ["c", "#BCB4A7"], hairGreyT: ["c", "#8D8797"],
  cloth1: ["c", "#F0CC92"], cloth1T: ["c", "#BFA181"], cloth2: ["c", "#A95263"], cloth2T: ["s", "#79394E"], cloth3: ["s", "#36325E"], cloth3T: ["s", "#24213E"],
  cloth4: ["c", "#4E7A5A"], cloth4T: ["s", "#33543E"], shoe: ["d", "#2A1D1A"], eye: ["e", "#F3ECDA"], pupil: ["d", "#131323"], mouth: ["d", "#5A1E2A"],
  // creature (base; every creature video overrides)
  hide: ["s", "#79798E"], hideT: ["s", "#53536E"], claw: ["d", "#181527"], creatureEye: ["e", "#E8D9A0"], teeth: ["e", "#DDC49B"], gape: ["d", "#141329"],
};
const KIND = { s: ["#D05824", 0.3, "#15162D", 0.4], c: ["#D05824", 0.18, "#15162D", 0.3], k: ["#E9A43E", 0.28, "#58416A", 0.35], d: ["#D05824", 0.12, "#15132E", 0.25], w: ["#D05824", 0.08, "#15162D", 0.35], e: null };
export function stops(v, kinds = KIND) {
  if (typeof v === "string") return [v, v, v];
  if (v.length === 2 && typeof v[0] === "string" && v[0].length === 1) { const k = kinds[v[0]], c = v[1]; if (k === undefined) throw new Error(`look: unknown kind ${v[0]}`); return k ? [mix(c, k[0], k[1]), c, mix(c, k[2], k[3])] : [c, c, c]; }
  return v.map((x, i) => { if (x) return x; for (let d = 1; d < 4; d++) { if (v[i + d]) return v[i + d]; if (v[i - d]) return v[i - d]; } throw new Error("look: key without any hex"); });
}
// one palette key at a threat: below 0 relief <- calm; above, calm -> (half ->) threat
export function blend(m, th) { return th < 0 ? mix(m[1], m[0], -th) : m.length === 4 ? (th < 0.5 ? mix(m[1], m[2], th * 2) : mix(m[2], m[3], th * 2 - 1)) : mix(m[1], m[2], th); }

// ---- the stateless painterly marks (screen px)
const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const pt = (p) => `${n(p.x ?? p[0])},${n(p.y ?? p[1])}`;
const blobD = (a) => { const m = a.map((p, i) => { const q = a[(i + 1) % a.length]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; }); return `M${pt(m[m.length - 1])} ` + a.map((p, i) => `Q${pt(p)} ${pt(m[i])}`).join(" ") + " Z"; };
// painted light: nested hand-cut flat shapes, screen blend (lamp pool, window glow, fire, sun patch)
export function lightBlobs(x, y, radii, col, alphas, seed = 1, squash = 1) {
  let s = "";
  radii.forEach((r, j) => {
    const a = Array.from({ length: 18 }, (_, i) => { const an = i / 18 * Math.PI * 2, rr = r * (1 + jit(seed + j * 31 + i, 0.07)); return { x: x + Math.cos(an) * rr, y: y + Math.sin(an) * rr * squash }; });
    s += `<path d="${blobD(a)}" fill="${col}" opacity="${n(alphas[j])}" style="mix-blend-mode:screen"/>`;
  });
  return s;
}
// an ink line that swells and thins (two strokes, one dashed at 1.9x)
export function ink(d, w, seed = 1, k = 1, col = INK) {
  const da = Array.from({ length: 6 }, (_, i) => n((7 + hash(seed * 7 + i) * 30) * k)).join(" ");
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w * 1.9)}" stroke-dasharray="${da}" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>`;
}
// wobble a polygon's edges (a hand-cut edge), returns points
export function wob(pts, seed = 1, amp = 4, per = 60) {
  const out = [];
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length], ax = a.x ?? a[0], ay = a.y ?? a[1], bx = b.x ?? b[0], by = b.y ?? b[1];
    const len = Math.hypot(bx - ax, by - ay), k = Math.max(1, Math.round(len / per)), nx = -(by - ay) / (len || 1), ny = (bx - ax) / (len || 1);
    for (let j = 0; j < k; j++) { const u = j / k, d = j === 0 ? 0 : jit(seed * 131 + i * 17 + j, amp); out.push({ x: lerp(ax, bx, u) + nx * d, y: lerp(ay, by, u) + ny * d }); }
  });
  return out;
}
// 2-3 hand-cut tone patches inside a box (call inside the shape's clip group): colour varies inside every big shape
export function patches(box, cols, seed = 1, count = 3, a = 0.35) {
  const [x0, y0, x1, y1] = box; let s = "";
  for (let i = 0; i < count; i++) {
    const cx = lerp(x0, x1, hash(seed + i * 7)), cy = lerp(y0, y1, hash(seed + i * 7 + 1)), rx = (x1 - x0) * (0.25 + 0.3 * hash(seed + i * 7 + 2)), ry = (y1 - y0) * (0.2 + 0.3 * hash(seed + i * 7 + 3));
    const p = Array.from({ length: 12 }, (_, j) => { const an = j / 12 * Math.PI * 2, rr = 1 + jit(seed + i * 19 + j, 0.18); return { x: cx + Math.cos(an) * rx * rr, y: cy + Math.sin(an) * ry * rr }; });
    s += `<path d="${blobD(p)}" fill="${cols[i % cols.length]}" opacity="${n(a)}"/>`;
  }
  return s;
}
// seeded brush dabs (plaster, thatch, cloth weave, bark)
export function dabs(box, count, seed, cols, len = 30, w = 6, a = 0.5) {
  const [x0, y0, x1, y1] = box; let s = "";
  for (let i = 0; i < count; i++) {
    const x = lerp(x0, x1, hash(seed + i * 3)), y = lerp(y0, y1, hash(seed + i * 3 + 1)), L = len * (0.4 + hash(seed + i * 3 + 2)), an = jit(seed + i * 5, 0.3), ww = w * (0.5 + hash(seed + i * 7));
    s += `<path d="M${n(x)},${n(y)} l${n(L * Math.cos(an))},${n(L * Math.sin(an))}" stroke="${cols[i % cols.length]}" stroke-width="${n(ww)}" stroke-linecap="round" opacity="${n(a * (0.6 + 0.6 * hash(seed + i * 11)))}"/>`;
  }
  return s;
}
// grass / reed blades: thin tapered triangles
export function blades(x0, x1, yb, h, count, seed, cols, lean = 0) {
  let s = "";
  for (let i = 0; i < count; i++) {
    const x = lerp(x0, x1, hash(seed + i * 1.7)), hh = h * (0.5 + 0.7 * hash(seed + i * 2.3)), w = 3 + 6 * hash(seed + i * 3.1), l = lean * hh + jit(seed + i * 4.3, hh * 0.25);
    s += `<path d="M${n(x - w)},${n(yb)} Q${n(x + l * 0.4)},${n(yb - hh * 0.6)} ${n(x + l)},${n(yb - hh)} Q${n(x + l * 0.3 + w * 0.3)},${n(yb - hh * 0.5)} ${n(x + w)},${n(yb)} Z" fill="${cols[i % cols.length]}"/>`;
  }
  return s;
}
// paper grain over the whole frame: 1-2 px dots. Opacity is written with one decimal: under .05 every dot would get opacity 0, 70 KB a
// frame that nobody can see (the default until 23 Dec 2026), so nothing is written. For grain you can see: a >= .05 (written as .1).
export function grain(seed = 1, a = 0.04) {
  if (n(a) === 0) return "";
  let s = "";
  for (let i = 0; i < 900; i++) s += `<rect x="${n(hash(seed + i * 3.7) * W)}" y="${n(hash(seed + i * 5.1 + 2) * H)}" width="${n(1 + hash(i))}" height="${n(1 + hash(i + 9))}" fill="${i % 2 ? "#ffffff" : INK}" opacity="${n(a)}"/>`;
  return s;
}
// figure helpers: smoothPath (Catmull-Rom through points -> path d), taper (a brush stroke w0 -> w1 that swells), paint (a painted form: shade base,
// lit shape, tone patches, rim crescent, swelling ink; o { id (unique clip id), fill, shade, rim, side, off, rimW, cols, np, pa, seed, ink, kd, ten, extra })
const f2 = (v) => Math.round(v * 100) / 100, pt2 = (p) => `${f2(p.x ?? p[0])},${f2(p.y ?? p[1])}`;
export function smoothPath(pts, closed = true, ten = 0.5) {
  const N = pts.length; if (N < 3) return "M" + pts.map(pt).join("L") + (closed ? "Z" : "");
  const P = (i) => closed ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))], X = (p) => p.x ?? p[0], Y = (p) => p.y ?? p[1];
  let d = `M${pt2(pts[0])}`; const last = closed ? N : N - 1;
  for (let i = 0; i < last; i++) { const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    d += `C${f2(X(p1) + (X(p2) - X(p0)) * ten / 3)},${f2(Y(p1) + (Y(p2) - Y(p0)) * ten / 3)} ${f2(X(p2) - (X(p3) - X(p1)) * ten / 3)},${f2(Y(p2) - (Y(p3) - Y(p1)) * ten / 3)} ${pt2(p2)}`; }
  return d + (closed ? "Z" : "");
}
export function taperPts(pts, w0, w1, swell = 0, seed = 1) {
  const N = pts.length, L = [], R = [], X = (p) => p.x ?? p[0], Y = (p) => p.y ?? p[1];
  for (let i = 0; i < N; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = X(b) - X(a), dy = Y(b) - Y(a), l = Math.hypot(dx, dy) || 1, s = i / Math.max(1, N - 1);
    const w = Math.max(0.05, (lerp(w0, w1, s) + swell * Math.sin(Math.PI * s) * (0.7 + 0.6 * hash(seed + i * 3.3))) / 2);
    L.push([X(pts[i]) - dy / l * w, Y(pts[i]) + dx / l * w]); R.push([X(pts[i]) + dy / l * w, Y(pts[i]) - dx / l * w]);
  }
  return L.concat(R.reverse());
}
export const taper = (pts, w0, w1, swell = 0, seed = 1) => smoothPath(taperPts(pts, w0, w1, swell, seed), true, 0.4);
export function paint(pts, o = {}) {
  const ten = o.ten ?? 0.5, d = smoothPath(pts, true, ten), side = o.side ?? 1, off = o.off ?? 2, rw = o.rimW ?? 0, X = (p) => p.x ?? p[0], Y = (p) => p.y ?? p[1];
  const xs = pts.map(X), ys = pts.map(Y), bx = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], sh = (dx, dy) => smoothPath(pts.map((p) => [X(p) + dx, Y(p) + dy]), true, ten);
  let s = `<clipPath id="${o.id}"><path d="${d}"/></clipPath><path d="${d}" fill="${o.shade ?? o.fill}"/><g clip-path="url(#${o.id})">`;
  if (o.shade) s += `<path d="${sh(side * off, -off * 0.3)}" fill="${o.fill}"/>`;
  if (o.cols) s += patches(bx, o.cols, o.seed ?? 1, o.np ?? 3, o.pa ?? 0.3);
  if (o.extra) s += o.extra;
  if (rw > 0 && o.rim) s += `<path fill-rule="evenodd" d="M${f2(bx[0] - 99)},${f2(bx[1] - 99)}H${f2(bx[2] + 99)}V${f2(bx[3] + 99)}H${f2(bx[0] - 99)}Z ${sh(-side * rw, rw * 0.35)}" fill="${o.rim}"/>`;
  s += `</g>`;
  if (o.ink !== 0) s += ink(d, o.ink ?? 0.8, o.seed ?? 1, o.kd ?? 0.25);
  return s;
}
// file weight only (the picture is unchanged): rounds path data, ink pairs -> one path + <use>, clipPaths <use> their filled twin
export function compact(svg, o = {}) {
  const dec = o.dec ?? 1, p = 10 ** dec, pre = o.id ?? "lkc";
  const r = (v) => (Math.round(+v * p) / p).toString().replace(/^(-?)0\./, "$1.");
  let s = svg.replace(/ d="([^"]*)"/g, (m, d) => ` d="${d.replace(/-?\d*\.\d+/g, r)}"`), i = 0;
  s = s.replace(/<path d="([^"]*)" fill="none" stroke="([^"]*)" stroke-width="([^"]*)" stroke-linejoin="round" stroke-linecap="round"\/><path d="\1" fill="none" stroke="\2" stroke-width="([^"]*)" stroke-dasharray="([^"]*)" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"\/>/g,
    (m, d, c, w, w2, da) => { const id = `${pre}i${i++}`; return `<g stroke-width="${w}"><path id="${id}" d="${d}" fill="none" stroke="${c}" stroke-linejoin="round" stroke-linecap="round"/></g><use href="#${id}" stroke-width="${w2}" stroke-dasharray="${da}" opacity="0.55"/>`; });
  s = s.replace(/<path d="([^"]*)" fill="([^"]*)"\/><clipPath id="([^"]*)"><path d="\1"\/><\/clipPath>/g, (m, d, f, id) => `<path id="${id}s" d="${d}" fill="${f}"/><clipPath id="${id}"><use href="#${id}s"/></clipPath>`);
  s = s.replace(/<clipPath id="([^"]*)"><path d="([^"]*)"\/><\/clipPath><path d="\2" fill="([^"]*)"\/>/g, (m, id, d, f) => `<clipPath id="${id}"><use href="#${id}s"/></clipPath><path id="${id}s" d="${d}" fill="${f}"/>`);
  return s;
}

// ---- one video's look: the palette + its mood, grade, vignette and defs. Returns an object with the same API the old per-video look modules
// exported (M, mood, threat, STATE, defs, grade, vignette, grain, + every painterly mark), so a board or a builder that knows them needs no new words.
//   name   the PAL key legend.mjs's defs() reads (sky / fog gradients)
//   src    the palette (default BASE_SRC; spread it and override)        kinds  override KIND (rare)
//   state  default threat per light state, e.g. { NIGHT: 0.2, LAMP: -0.2, DARK: 0.85 }
//   sky    (M, th) -> five sky stops for legend.mjs (default the night sky keys)    pal  (M, th) -> extra PAL fields (moon, stars, fog, hills)
//   grade  { cold: key | hex (multiply above 0), coldAmt (.3), warm: key | hex (screen below 0), warmAmt (.2) }
//   vig    max vignette opacity (.15)    grainA  default grain alpha (.04)
export function makeLook({ name = "folklore", src = BASE_SRC, kinds = KIND, state = {}, sky = null, pal = null, grade = {}, vig = 0.15, grainA = 0.04 } = {}) {
  const MOODS = {}; for (const k in src) MOODS[k] = stops(src[k], kinds);
  const M = {}; let TH = 0;
  const clampTh = (v) => Math.max(-1, Math.min(1, v));   // legend.mjs clamp is 0..1 and ate relief (threat < 0)
  const col = (v) => (v && v[0] === "#" ? v : M[v]);
  const G = { cold: "wallMoon", coldAmt: 0.3, warm: "wallWarm", warmAmt: 0.2, ...grade };
  function mood(threat = 0) {
    TH = clampTh(threat);
    for (const k in MOODS) M[k] = blend(MOODS[k], TH);
    PAL[name] = { sky: sky ? sky(M, TH) : [M.sky, M.sky, M.skyT, M.skyLow ?? M.skyT, M.skyLow ?? M.skyT], fog: M.farTrees ?? M.hill, fogC: M.cloud ?? M.sky, hills: [M.hill, M.farTrees], pag: [M.hill, M.farTrees], moon: false, stars: false, ...(pal ? pal(M, TH) : {}) };
    return M;
  }
  mood(0);
  return {
    name, M, mood, threat: () => TH, STATE: { ...state }, keys: Object.keys(MOODS), INK,
    defs: () => baseDefs(name).replace(/<radialGradient id="vig"[^]*?<\/radialGradient>/, `<radialGradient id="vig" cx="0.5" cy="0.5" r="0.78"><stop offset="0.5" stop-color="${M.vig}" stop-opacity="0"/><stop offset="1" stop-color="${M.vig}" stop-opacity="${vig}"/></radialGradient>`),
    grade() {
      if (TH > 0.02) return `<rect width="${W}" height="${H}" fill="${mix("#ffffff", col(G.cold), Math.min(1, TH * G.coldAmt))}" style="mix-blend-mode:multiply"/>`;
      if (TH < -0.02) return `<rect width="${W}" height="${H}" fill="${col(G.warm)}" opacity="${n(-TH * G.warmAmt)}" style="mix-blend-mode:screen"/>`;
      return "";
    },
    vignette: () => `<rect width="${W}" height="${H}" fill="url(#vig)"/>`,
    grain: (seed = 1, a = grainA) => grain(seed, a),
    lightBlobs, ink, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, n, lerp, clamp, hash, mix, W, H,
  };
}

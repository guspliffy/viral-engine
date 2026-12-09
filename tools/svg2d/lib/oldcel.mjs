// "Old hand-inked cartoon cel" kit (28 Nov 2026), code-drawn only. Every line is a filled variable-width polygon
// (Catmull-Rom + pressure + tapered ends + slight wobble), never an SVG stroke. Every call takes a seed, so a part
// redraws identically on every frame (no shimmer); only what the scene changes moves.
// Used by tools/svg2d/scenes/oldcel-*.mjs. Film finish for the whole frame: tools/svg2d/oldcel-finish.mjs.
export const PAL = {
  ink: "#170b08", red: "#4d140a",
  blue: "#5873dc", blueD: "#4257b8",            // the one blue (cobalt / periwinkle)
  skin: "#f28a8e", skinS: "#cc5c78", skinH: "#fbb9ae",   // one skin for the whole cast + one shadow + one highlight
  cream: "#f4e6c6", lilac: "#d3caf0",           // the pale
  gold: "#e3aa3c", rust: "#cb4a30",             // accents
  sky: "#afd2ee", lit: "#f5cfa5", litH: "#fbe2be", mortar: "#dba886", wood: "#b9794a",
  shadow: "#8f8ce8",                            // multiply overlay tone -> blue-violet shadow side
  shadeTo: "#4a40a8", mouth: "#42101a",
};
export const n = (v) => Math.round(v * 10) / 10;
// Scale factors need more than n()'s 0.1 steps: scale(${n(1.04)}) snaps a slow push-in by 10 % in one frame.
export const ns = (v) => Math.round(v * 1e4) / 1e4;
export const lerp = (a, b, u) => a + (b - a) * u;
export const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, u) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, "0")).join(""); };
export const shade = (c, k = 0.42) => mix(c, PAL.shadeTo, k);   // flat blue-violet shadow version of a colour
export function rng(seed) { let a = (Math.imul(seed | 0, 2654435761) ^ 0x9e3779b9) >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function noise1(seed, k = 4, periodic = false) {
  const r = rng(seed), v = Array.from({ length: k + 1 }, () => r() * 2 - 1); if (periodic) v[k] = v[0];
  return (u) => { const x = clamp(u) * k, i = Math.min(k - 1, Math.floor(x)), f = x - i, s = f * f * (3 - 2 * f); return v[i] + (v[i + 1] - v[i]) * s; };
}
export const pp = (...a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
export const ell = (x, y, rx, ry = rx, k = 10, a0 = 0) => Array.from({ length: k }, (_, i) => { const a = a0 + i / k * Math.PI * 2; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
export const mirror = (pts) => pts.map(([x, y]) => [-x, y]).reverse();
const toPath = (d) => "M" + d.map((p) => `${n(p[0])},${n(p[1])}`).join("L");
// group with a pivot: translate(x,y) rotate(r) scale(sx,sy) about the local point (px,py)
export const g = (s, { x = 0, y = 0, r = 0, sx = 1, sy = sx, px = 0, py = 0, extra = "" } = {}) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(r)}) scale(${Math.round(sx * 1000) / 1000} ${Math.round(sy * 1000) / 1000}) translate(${n(-px)} ${n(-py)})" ${extra}>${s}</g>`;
// pose snap: 1 on the first frame, rings down to 0 (use as an overshoot amount)
export const ring = (dt, k = 10, w = 30) => (dt < 0 ? 0 : Math.exp(-k * dt) * Math.cos(w * dt));

// ink scale: a flat character card drawn at scale k calls setInk(1 / k) first, so its lines keep a constant width on screen
let INK_K = 1;
export const setInk = (k) => { INK_K = k; };
// stable ink (opt-in, a shot whose camera drifts): the pressure / wobble noise of ink() gets a knot count from the seed only, not from the
// line's length on screen, so an outline no longer re-jitters in one frame each time a line's length crosses a knot step (Setagaya S08)
let INK_STABLE = false;
export const setInkStable = (on) => { INK_STABLE = !!on; };
export function smooth(p, closed = false, step = 14) {
  if (!p) return [];   // a null / missing path (a projected shape off the near plane): nothing to draw, never a throw (Setagaya S33)
  const N = p.length; if (N < 2) return p.slice();
  const out = [], at = (i) => (closed ? p[((i % N) + N) % N] : p[clamp(i, 0, N - 1)]), segs = closed ? N : N - 1;
  for (let i = 0; i < segs; i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), k = clamp(Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / (step * INK_K)), 1, 12);
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t, f = (q) => 0.5 * (2 * b[q] + (-a[q] + c[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (-a[q] + 3 * b[q] - 3 * c[q] + d[q]) * t3);
      out.push([f(0), f(1)]);
    }
  }
  if (!closed) out.push(p[N - 1].slice());
  return out;
}
// THE ink function: point list -> filled variable-width polygon. o: w (px), seed, col, closed, taper (share of the
// length each end takes to come to a point), wob (px of wander), press (width swell), op, raw (points already smooth)
export function ink(pts, o = {}) {
  const { w = 4.2, seed = 1, col = PAL.ink, closed = false, taper = 0.24, wob = 1.1, press = 0.32, op, raw = false } = o;
  const d = raw ? pts : smooth(pts, closed), N = d.length; if (N < 2) return "";
  const L = [0]; for (let i = 1; i < N; i++) L[i] = L[i - 1] + Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]);
  const T = (closed ? L[N - 1] + Math.hypot(d[0][0] - d[N - 1][0], d[0][1] - d[N - 1][1]) : L[N - 1]) || 1;
  const nw = noise1(seed * 7 + 1, INK_STABLE ? 5 : Math.max(3, Math.round(T / 55)), closed), nb = noise1(seed * 7 + 2, INK_STABLE ? 4 : Math.max(3, Math.round(T / 85)), closed);
  const A = [], B = [];
  for (let i = 0; i < N; i++) {
    const a = closed ? d[(i - 1 + N) % N] : d[Math.max(0, i - 1)], b = closed ? d[(i + 1) % N] : d[Math.min(N - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
    const u = L[i] / T, e = closed ? 1 : Math.sin(clamp(Math.min(u, 1 - u) / taper) * Math.PI / 2) ** 0.85;
    const hw = Math.max(0.12 * INK_K, (w * INK_K / 2) * (closed ? 0.78 + 0.38 * nw(u) : e * (0.86 + press * nw(u)))), off = wob * INK_K * nb(u) * (closed ? 1 : e);
    const cx = d[i][0] - ty * off, cy = d[i][1] + tx * off;
    A.push([cx - ty * hw, cy + tx * hw]); B.push([cx + ty * hw, cy - tx * hw]);
  }
  const at = `fill="${col}"${op != null ? ` opacity="${op}"` : ""}`;
  return closed ? `<path d="${toPath(A)}Z${toPath(B.reverse())}Z" fill-rule="evenodd" ${at}/>` : `<path d="${toPath(A)}L${toPath(B.reverse()).slice(1)}Z" ${at}/>`;
}
// finest marks: translucent dark red
export const fine = (pts, o = {}) => ink(pts, { w: 2.4, col: PAL.red, op: 0.8, ...o });
// ---- look mode (crime base, Dec 2026 style frames): one switch that changes how EVERY filled shape of the crime universe is painted
// (sets, props and kit people all fill through shape / poly / tube). "classic" = flat fills (Hinterkaifeck); "lit" = each fill a soft top-light
// gradient (form + light falloff); "noir" = deeper darks + ink hatching in the shadows; "paint" = gradient + a gouache grain inside every shape.
// lookReset() before a frame, lookDefs() appended to it. Deterministic.
let LOOK = "classic", LSEEN = new Map();
export const setLook = (m) => { LOOK = m || "classic"; LSEEN = new Map(); };
export const getLook = () => LOOK;
export const lookReset = () => { LSEEN = new Map(); };
// the defs the look used in this frame: append once to the frame (anywhere in the svg; a reference may come before its def)
export const lookDefs = () => (LSEEN.size ? `<defs>${[...LSEEN.values()].join("")}</defs>` : "");
const lum_ = (c) => { const h = hex(c); return h ? (0.3 * h[0] + 0.59 * h[1] + 0.11 * h[2]) / 255 : 0.5; };
const once = (id, def) => { if (!LSEEN.has(id)) LSEEN.set(id, def); return ""; };
function lookFill(fill, d) {
  if (LOOK === "classic" || typeof fill !== "string" || fill[0] !== "#" || fill.length !== 7) return { attr: `fill="${fill}"`, pre: "", over: "" };
  const id = `lk${LOOK[0]}${fill.slice(1)}`, L = lum_(fill);
  if (LOOK === "noir") {
    const f = mix(fill, "#0d0a10", L < 0.3 ? 0.25 : 0.08);
    const pre = once("lkhatch", `<pattern id="lkhatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="1.4" height="7" fill="${PAL.ink}"/></pattern><pattern id="lkhatch2" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-50)"><rect width="1.2" height="6" fill="${PAL.ink}"/></pattern>`);
    const over = L < 0.34 ? `<path d="${d}" fill="url(#lkhatch)" opacity="${n(Math.min(0.55, (0.34 - L) * 2.6 + 0.12))}"/>` + (L < 0.18 ? `<path d="${d}" fill="url(#lkhatch2)" opacity="0.4"/>` : "") : "";
    return { attr: `fill="${f}"`, pre, over };
  }
  const top = mix(fill, "#fff1d6", LOOK === "paint" ? 0.16 : 0.13), bot = mix(fill, "#24141c", LOOK === "paint" ? 0.22 : 0.2);
  let pre = once(id, `<linearGradient id="${id}" x1="0" y1="0" x2="0.18" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="0.42" stop-color="${fill}"/><stop offset="1" stop-color="${bot}"/></linearGradient>`), over = "";
  if (LOOK === "paint") {
    pre += once("lkgrain", `<filter id="lkgrainf" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.09" numOctaves="4" seed="3"/><feColorMatrix type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.1  0 0 0 0 0.08  0 0 0 -1.6 1.1"/></filter><pattern id="lkgrain" width="600" height="600" patternUnits="userSpaceOnUse"><rect width="600" height="600" filter="url(#lkgrainf)"/></pattern>`);
    over = `<path d="${d}" fill="url(#lkgrain)" opacity="0.32"/>`;
  }
  return { attr: `fill="url(#${id})"`, pre, over };
}
// smooth closed flat shape, hand-cut jitter, inked outline. o: seed, jit, line (false = fill only), w, col
export function shape(pts, fill, o = {}) {
  const { seed = 1, jit = 0, line = true } = o; let p = pts;
  if (!pts || pts.length < 2) return "";   // an empty / degenerate / null outline draws nothing (was a throw in smooth(null))
  if (jit) { const r = rng(seed * 13 + 5); p = pts.map(([x, y]) => [x + (r() - 0.5) * 2 * jit, y + (r() - 0.5) * 2 * jit]); }
  const d = smooth(p, true), dd = `${toPath(d)}Z`, F = lookFill(fill, dd);
  return F.pre + `<path d="${dd}" ${F.attr}/>` + F.over + (o.plaid ? plaid(o.plaid.id, d, o.plaid) : "") + (line ? ink(d, { ...o, closed: true, raw: true }) : "");
}
// patterned cloth: plaid bands clipped to a (smoothed) outline. id must be unique in the frame. Use via shape(..., { plaid: { id, gap } })
export function plaid(id, d, o = {}) {
  const { a = "#3c4eb0", b = PAL.cream, gap = 74, ang = -7, x0 = -400, x1 = 1500, y0 = -500, y1 = 2300, cx = 540, cy = 300 } = o;
  let s = `<clipPath id="${id}"><path d="${toPath(d)}Z"/></clipPath><g clip-path="url(#${id})"><g transform="rotate(${ang} ${cx} ${cy})">`;
  for (let x = x0; x < x1; x += gap) s += `<rect x="${n(x)}" y="${y0}" width="${n(gap * 0.3)}" height="${y1 - y0}" fill="${a}" opacity="0.5"/><rect x="${n(x + gap * 0.62)}" y="${y0}" width="${n(gap * 0.07)}" height="${y1 - y0}" fill="${b}" opacity="0.8"/>`;
  for (let y = y0; y < y1; y += gap) s += `<rect x="${x0}" y="${n(y)}" width="${x1 - x0}" height="${n(gap * 0.3)}" fill="${a}" opacity="0.5"/><rect x="${x0}" y="${n(y + gap * 0.62)}" width="${x1 - x0}" height="${n(gap * 0.07)}" fill="${b}" opacity="0.8"/>`;
  return s + "</g></g>";
}
// straight-edged shape: each edge is its own tapered pen stroke that overshoots the corner a touch (hand-ruled)
export function poly(pts, fill, o = {}) {
  const { seed = 1, jit = 0, line = true, over = 4, w = 3.6 } = o, r = rng(seed * 17 + 3);
  if (!pts || pts.length < 2) return "";
  const p = jit ? pts.map(([x, y]) => [x + (r() - 0.5) * 2 * jit, y + (r() - 0.5) * 2 * jit]) : pts;
  const dd = `${toPath(p)}Z`, F = lookFill(fill, dd);
  let s = F.pre + `<path d="${dd}" ${F.attr}/>` + F.over;
  if (line) p.forEach((a, i) => { const b = p[(i + 1) % p.length], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / m * over, uy = (b[1] - a[1]) / m * over; s += ink([[a[0] - ux, a[1] - uy], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [b[0] + ux, b[1] + uy]], { ...o, w, seed: seed * 31 + i, taper: 0.12 }); });
  return s;
}
// limb / finger / braid: an axis and a list of widths (spread evenly along it) -> padded tube with a round tip
export function tube(axis, widths, fill, o = {}) {
  if (!axis || axis.length < 2) return "";
  const d = smooth(axis, false, 12), N = d.length, A = [], B = [];
  for (let i = 0; i < N; i++) {
    const a = d[Math.max(0, i - 1)], b = d[Math.min(N - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
    const x = (i / (N - 1)) * (widths.length - 1), k = Math.min(widths.length - 2, Math.floor(x)), hw = lerp(widths[k], widths[k + 1], x - k) / 2;
    A.push([d[i][0] - ty * hw, d[i][1] + tx * hw]); B.push([d[i][0] + ty * hw, d[i][1] - tx * hw]);
    if (i === N - 1) A.push([d[i][0] + tx * hw * 0.8, d[i][1] + ty * hw * 0.8]);
  }
  const ring_ = A.concat(B.reverse());
  const dd = `${toPath(ring_)}Z`, F = lookFill(fill, dd);
  return F.pre + `<path d="${dd}" ${F.attr}/>` + F.over + (o.line === false ? "" : ink(ring_, { w: 3.6, ...o, closed: true, raw: true }));
}
// point + normal at share u of a polyline (for marks that must ride a limb)
export function along(axis, u) {
  const d = smooth(axis, false, 12), x = clamp(u) * (d.length - 1), i = Math.min(d.length - 2, Math.floor(x)), f = x - i, a = d[i], b = d[i + 1], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return { x: lerp(a[0], b[0], f), y: lerp(a[1], b[1], f), tx: (b[0] - a[0]) / m, ty: (b[1] - a[1]) / m };
}
const tickPath = (x, y, a, len, w) => { const c = Math.cos(a) * len / 2, s = Math.sin(a) * len / 2, px = -Math.sin(a) * w * INK_K / 2, py = Math.cos(a) * w * INK_K / 2; return `M${n(x - c)},${n(y - s)}L${n(x + px)},${n(y + py)}L${n(x + c)},${n(y + s)}L${n(x - px)},${n(y - py)}Z`; };
// short ticks scattered in a box (o.inside(x,y) can mask). One path for the lot.
export function ticks(x, y, w, h, count, o = {}) {
  const { seed = 1, len = 12, ang = 0, angVar = 0.5, col = PAL.red, tw = 2.6, op = 0.8, inside } = o, r = rng(seed * 19 + 7); let d = "";
  for (let i = 0; i < count; i++) { const tx = x + r() * w, ty = y + r() * h, a = ang + (r() - 0.5) * 2 * angVar, l = len * (0.6 + 0.8 * r()); if (!inside || inside(tx, ty)) d += tickPath(tx, ty, a, l, tw); }
  return `<path d="${d}" fill="${col}" opacity="${op}"/>`;
}
export function dots(x, y, w, h, count, o = {}) {
  const { seed = 1, r0 = 1.8, col = PAL.red, op = 0.8, inside } = o, r = rng(seed * 23 + 9); let d = "";
  for (let i = 0; i < count; i++) { const tx = x + r() * w, ty = y + r() * h, q = r0 * (0.6 + 0.8 * r()); if (!inside || inside(tx, ty)) d += `M${n(tx - q)},${n(ty)}a${n(q)},${n(q)} 0 1,0 ${n(2 * q)},0a${n(q)},${n(q)} 0 1,0 ${n(-2 * q)},0Z`; }
  return `<path d="${d}" fill="${col}" opacity="${op}"/>`;
}
// a row of small dashes riding a polyline (knit, fur, tiles, stitches). ang = dash angle relative to the line
export function dashRow(pts, o = {}) {
  const { seed = 1, gap = 16, len = 9, ang = Math.PI / 2, col = PAL.red, tw = 2.6, op = 0.85, jit = 0.25 } = o, r = rng(seed * 29 + 11), d0 = smooth(pts, false, 8); let d = "", acc = gap * r();
  for (let i = 1; i < d0.length; i++) {
    const a = d0[i - 1], b = d0[i], m = Math.hypot(b[0] - a[0], b[1] - a[1]); acc += m;
    if (acc >= gap) { acc = 0; d += tickPath(b[0] + (r() - 0.5) * 2, b[1] + (r() - 0.5) * 2, Math.atan2(b[1] - a[1], b[0] - a[0]) + ang + (r() - 0.5) * 2 * jit, len * (0.7 + 0.6 * r()), tw); }
  }
  return `<path d="${d}" fill="${col}" opacity="${op}"/>`;
}
// branching crack
export function crack(x, y, len, ang, o = {}) {
  const { seed = 1, depth = 2, w = 2.8 } = o, r = rng(seed * 37 + 1), pts = [[x, y]]; let a = ang, s = "";
  const k = Math.max(3, Math.round(len / 22));
  for (let i = 0; i < k; i++) { a += (r() - 0.5) * 1.1; const q = pts[pts.length - 1]; pts.push([q[0] + Math.cos(a) * len / k, q[1] + Math.sin(a) * len / k]); if (depth > 0 && r() < 0.4) s += crack(q[0], q[1], len * 0.4, a + (r() < 0.5 ? 0.9 : -0.9), { seed: seed * 3 + i, depth: depth - 1, w: w * 0.8 }); }
  return ink(pts.map((p) => p), { w, seed, col: PAL.red, op: 0.85, taper: 0.4, raw: true }) + s;
}
// stone wall texture: broken course lines, short joints, a few pores and one or two cracks. No fill (draw on a flat).
export function masonry(x, y, w, h, o = {}) {
  const { seed = 1, course = 46, cracks = 1, col = PAL.red } = o, r = rng(seed * 41 + 13); let s = "", row = 0;
  for (let yy = y + course; yy < y + h - 4; yy += course, row++) {
    let xx = x + r() * 30;
    while (xx < x + w - 20) { const l = 40 + r() * 110, e = Math.min(x + w, xx + l); s += ink(pp(xx, yy + (r() - 0.5) * 3, (xx + e) / 2, yy + (r() - 0.5) * 4, e, yy + (r() - 0.5) * 3), { w: 2.8, seed: seed * 5 + row * 7 + Math.round(xx), col, op: 0.8, taper: 0.3 }); xx = e + 14 + r() * 50; }
    for (let j = x + (row % 2 ? course * 0.9 : course * 0.3) + r() * 20; j < x + w - 10; j += course * (1.5 + r() * 1.2)) if (r() < 0.75) s += ink(pp(j, yy - course * (0.25 + 0.7 * r()), j + (r() - 0.5) * 4, yy), { w: 2.6, seed: seed * 9 + Math.round(j) + row, col, op: 0.8 });
  }
  s += dots(x, y, w, h, Math.round(w * h / 9000), { seed, col }) + ticks(x, y, w, h, Math.round(w * h / 16000), { seed: seed + 3, len: 9, col });
  for (let i = 0; i < cracks; i++) s += crack(x + w * (0.2 + 0.6 * r()), y + h * (0.1 + 0.3 * r()), Math.min(w, h) * 0.5, 1.2 + r() * 0.8, { seed: seed * 3 + i });
  return s;
}
// wood: grain ticks along the plank + the odd seam. ang = plank direction (radians)
export function grain(x, y, w, h, o = {}) {
  const { seed = 1, ang = 0, dens = 1 } = o;
  return ticks(x, y, w, h, Math.round(w * h / 2600 * dens), { seed, len: 17, ang, angVar: 0.08, tw: 2.4, col: PAL.red, op: 0.75 });
}
// cobbled ground in rough perspective: rows grow from h0 (far) to h1 (near). tones = flat fills picked per stone
export function cobbleField(x0, x1, y0, y1, o = {}) {
  const { seed = 1, h0 = 40, h1 = 150, tones = [PAL.lit, "#f1c398", PAL.litH, "#eebb92"], w = 3 } = o, r = rng(seed * 43 + 17); let s = "", row = 0;
  for (let y = y0; y < y1; row++) {
    const u = (y - y0) / (y1 - y0), rh = lerp(h0, h1, u), gap = rh * 0.09; let x = x0 - r() * rh;
    while (x < x1) {
      const cw = rh * (1.15 + 0.7 * r()), a = x + gap, b = x + cw - gap, c = y + gap, e = y + rh - gap, k = rh * 0.2, sd = seed * 100 + row * 37 + Math.round(x);
      s += shape(pp(a + k, c, b - k, c, b, c + k, b, e - k, b - k, e, a + k, e, a, e - k, a, c + k), tones[Math.floor(r() * tones.length)], { seed: sd, jit: rh * 0.06, w: w * (0.75 + 0.25 * u), wob: 0.6 });
      if (r() < 0.5) s += ink(pp(a + cw * 0.2, c + rh * 0.24, a + cw * 0.45, c + rh * 0.18), { w: 2.2, seed: sd, col: PAL.red, op: 0.7 });
      if (r() < 0.3) s += dots(a + k, c + k, cw - 2 * k - gap, rh - 2 * k - gap, 3, { seed: sd });
      x += cw;
    }
    y += rh;
  }
  return s;
}
// eye: lilac white, small pupil, hooded lid with a thick lash line, stacked bags. shock = disc size (x r), blink = shut
export function eye(x, y, r, o = {}) {
  const { look = [0, 0], lid = 0.45, shock = 0, blink = 0, seed = 1, skin = PAL.skinS, white = PAL.lilac, bags = 2 } = o; let s = "";
  const ry = r * 0.72;
  if (blink) s += ink(pp(x - r * 1.15, y - r * 0.05, x - r * 0.35, y + r * 0.32, x + r * 0.5, y + r * 0.3, x + r * 1.2, y - r * 0.1), { w: r * 0.2 + 2.6, seed });
  else if (shock) {
    const R = r * shock; s += shape(ell(x, y, R, R * 0.96, 10), white, { seed, jit: R * 0.03, w: Math.min(4.6, 2.4 + R * 0.04) });
    s += `<circle cx="${n(x + look[0] * R * 0.3)}" cy="${n(y + look[1] * R * 0.3)}" r="${n(Math.max(2.2, R * 0.1))}" fill="${PAL.ink}"/>`;
  } else {
    const yl = y - ry + 2 * ry * lid;
    s += shape(ell(x, y, r, ry, 8), white, { seed, w: Math.min(3.2, 1.6 + r * 0.05) });
    s += `<circle cx="${n(x + look[0] * r * 0.5)}" cy="${n(y + ry * 0.15 + look[1] * ry * 0.35)}" r="${n(r * 0.34)}" fill="${PAL.ink}"/>`;
    s += shape(pp(x - r * 1.15, y - ry * 0.1, x - r * 0.85, y - ry * 1.25, x, y - ry * 1.5, x + r * 0.85, y - ry * 1.25, x + r * 1.15, y - ry * 0.1, x + r * 0.5, yl, x - r * 0.5, yl), skin, { line: false });
    s += ink(pp(x - r * 1.28, y - ry * 0.02, x - r * 0.5, yl, x + r * 0.5, yl, x + r * 1.3, y - ry * 0.08), { w: r * 0.2 + 2.4, seed: seed + 1, taper: 0.3 });
  }
  for (let i = 1; i <= bags; i++) s += fine(pp(x - r * (0.95 - i * 0.1), y + ry + i * r * 0.3, x, y + ry + i * r * 0.46, x + r * (0.9 - i * 0.1), y + ry + i * r * 0.26), { seed: seed + 10 + i, w: Math.min(2.6, 1.4 + r * 0.04) });
  return s;
}
// a row of teeth, one by one. up = teeth grow upward from y (lower row)
export function teeth(x0, x1, y, h, count, o = {}) {
  const { seed = 1, up = false, fill = PAL.cream } = o, r = rng(seed * 47 + 3), tw = (x1 - x0) / count; let s = "";
  for (let i = 0; i < count; i++) { const a = x0 + i * tw + 1, b = a + tw - 2, hh = h * (0.8 + 0.3 * r()) * (up ? -1 : 1), k = Math.min(5, tw * 0.25); s += shape(pp(a, y, b, y, b, y + hh - Math.sign(hh) * k, b - k, y + hh, a + k, y + hh, a, y + hh - Math.sign(hh) * k), fill, { seed: seed * 3 + i, w: 2.2, jit: 0.8, wob: 0.4 }); }
  return s;
}
// hand, wrist at (0,0), fingers up: padded joints, knuckle crease ticks, a short dark nail that stops at the fingertip,
// optional ring. skin = the fill (pass the shadow tone for the hand in shade). spread = finger fan, curl 0..1 shortens
export function hand(o = {}) {
  const { skin = PAL.skin, seed = 1, spread = 1, curl = 0, ring: rg = false, thumb = -1 } = o; let s = "";
  const F = [[-44, -112, -17, 88], [-15, -124, -5, 108], [15, -122, 6, 100], [43, -110, 19, 78]];
  s += tube(pp(thumb * 46, -30, thumb * 80, -62, thumb * 104, -112 + curl * 20), [40, 38, 30, 33, 24], skin, { seed: seed + 9 });
  s += shape(ell(thumb * 103, -112 + curl * 20, 7.5, 9, 6), PAL.red, { line: false });
  F.forEach(([bx, by, a, L], i) => {
    const an = (a * spread - 90) * Math.PI / 180, l = L * (1 - curl * 0.45), ex = bx + Math.cos(an) * l, ey = by + Math.sin(an) * l, ax = pp(bx, by + 26, lerp(bx, ex, 0.5), lerp(by, ey, 0.5), ex, ey);
    s += tube(ax, [35, 32, 37, 30, 33, 25], skin, { seed: seed + i, w: 3.2 });
    for (const u of [0.5, 0.74]) { const q = along(ax, u); s += fine([[q.x - q.ty * 9, q.y + q.tx * 9], [q.x + q.tx * 3, q.y + q.ty * 3], [q.x + q.ty * 9, q.y - q.tx * 9]], { seed: seed + i * 5 + u * 10, w: 2.2 }); }
    s += shape(ell(ex - Math.cos(an) * 5, ey - Math.sin(an) * 5, 7, 8.5, 6), PAL.red, { line: false });
    if (rg && i === 2) { const q = along(ax, 0.38); s += shape(pp(q.x - q.ty * 15, q.y + q.tx * 15, q.x - q.ty * 15 + q.tx * 11, q.y + q.tx * 15 + q.ty * 11, q.x + q.ty * 15 + q.tx * 11, q.y - q.tx * 15 + q.ty * 11, q.x + q.ty * 15, q.y - q.tx * 15), PAL.gold, { seed: seed + 77, w: 2.4 }); }
  });
  s += shape(pp(-56, 10, -66, -60, -56, -112, -28, -126, 0, -130, 30, -126, 56, -112, 64, -60, 54, 10), skin, { seed: seed + 20, jit: 2 });
  for (const [bx, by] of F) s += fine(pp(bx - 9, by + 4, bx, by - 3, bx + 9, by + 4), { seed: seed + bx, w: 2.2 });
  s += fine(pp(-30, -40, -8, -58, 20, -52), { seed: seed + 31 }) + fine(pp(-38, -14, -10, -24, 26, -12), { seed: seed + 32 });
  return s;
}
// four-point sparkle glint for a lamp, coin or blade
export const glint = (x, y, r, col = "#fff8e2") => `<path d="M${n(x)},${n(y - r)}L${n(x + r * 0.16)},${n(y - r * 0.16)}L${n(x + r)},${n(y)}L${n(x + r * 0.16)},${n(y + r * 0.16)}L${n(x)},${n(y + r)}L${n(x - r * 0.16)},${n(y + r * 0.16)}L${n(x - r)},${n(y)}L${n(x - r * 0.16)},${n(y - r * 0.16)}Z" fill="${col}"/>`;
// flat shadow side: a polygon multiplied over what is under it (hard edge, blue-violet)
export const shadowPoly = (pts, col = PAL.shadow) => `<path d="${toPath(pts)}Z" fill="${col}" style="mix-blend-mode:multiply"/>`;
// camera: one transform per depth layer. par < 1 = far (moves less), > 1 = foreground
export const layer = (s, c, par = 1, W = 1080, H = 1920) => `<g transform="translate(${W / 2} ${H / 2}) rotate(${n(c.r || 0)}) scale(${Math.round((1 + (c.z - 1) * (0.5 + 0.5 * par)) * 1000) / 1000}) translate(${n(-(W / 2 + (c.x - W / 2) * par))} ${n(-(H / 2 + (c.y - H / 2) * par))})">${s}</g>`;

// ================================================================ 2.5D: depth planes, depth of field, haze, cast shadows, air
// camera c = { x, y (truck, px on the D = 1 plane), p (dolly: how far the camera has pushed in), r }. A plane at depth D
// (1 = the cast, < 1 = foreground, > 1 = back) scales by D / (D - p) and slides by truck / D, so near planes rush past
// and far ones barely move. A plane the camera has passed (D - p < 0.1) is dropped. o.blur = 2 | 4 | 8 | 14 (depth of field).
export const pz = (z) => 1 - 1 / z;   // dolly amount that gives the D = 1 plane a zoom of z
export function plane(s, c, D, o = {}) {
  const d = D - (c.p || 0); if (d < 0.1) return "";
  const k = Math.round(D / d * 1000) / 1000, gg = `<g transform="translate(540 960) rotate(${n(c.r || 0)}) scale(${k}) translate(${n(-(540 + (c.x - 540) / D))} ${n(-(960 + (c.y - 960) / D))})">${s}</g>`;
  return o.blur ? `<g filter="url(#dof${o.blur})">${gg}</g>` : gg;
}
export const DEPTH_DEFS = [2, 4, 8, 14].map((b) => `<filter id="dof${b}" filterUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><feGaussianBlur stdDeviation="${b}"/></filter>`).join("")
  + `<filter id="sil" x="-30%" y="-30%" width="160%" height="160%"><feColorMatrix type="matrix" values="0 0 0 0 0.56  0 0 0 0 0.55  0 0 0 0 0.91  0 0 0 1 0"/></filter>`
  + `<linearGradient id="haze" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1920"><stop offset="0" stop-color="#cfe0f4" stop-opacity="0.35"/><stop offset="0.45" stop-color="#e9e2f2" stop-opacity="0.75"/><stop offset="0.62" stop-color="#f6e6d8" stop-opacity="1"/><stop offset="0.8" stop-color="#f6e6d8" stop-opacity="0.3"/><stop offset="1" stop-color="#f6e6d8" stop-opacity="0"/></linearGradient>`
  + `<linearGradient id="shaft" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#fff1cf" stop-opacity="0.75"/><stop offset="1" stop-color="#fff1cf" stop-opacity="0"/></linearGradient>`;
// atmospheric fade: draw between two planes; everything behind it goes paler
export const haze = (op = 0.4) => `<rect width="1080" height="1920" fill="url(#haze)" opacity="${op}"/>`;
// cast shadow on the ground: the figure itself (feet at 0,0), laid flat and skewed, in the flat shadow tone
export const castShadow = (inner, x, y, s = 1, lean = -0.9, flat = 0.36) => `<g transform="matrix(${s},0,${n(lean * s * 100) / 100},${n(-flat * s * 100) / 100},${n(x)},${n(y)})" filter="url(#sil)" style="mix-blend-mode:multiply">${inner}</g>`;
// a shaft of light (soft-edged quad) and dust motes drifting in it: give them their own plane
export const shaft = (pts, op = 0.3) => `<path d="${toPath(pts)}Z" fill="url(#shaft)" opacity="${op}" style="mix-blend-mode:screen"/>`;
export function motes(t, seed, count = 26, o = {}) {
  const { x0 = -100, y0 = 0, w = 1300, h = 1900, col = "#fff3d6" } = o, r = rng(seed * 53 + 1); let s = "";
  for (let i = 0; i < count; i++) { const bx = r() * w, by = r() * h, vx = 14 + r() * 30, ph = r() * 6.3, rr = 2 + r() * 4.5, op = 0.25 + r() * 0.45; s += `<circle cx="${n(x0 + ((bx + t * vx) % w))}" cy="${n(y0 + ((by + t * -18 + 30 * Math.sin(t * 1.3 + ph) + h) % h))}" r="${n(rr)}" fill="${col}" opacity="${n(op * (0.6 + 0.4 * Math.sin(t * 3 + ph)))}"/>`; }
  return s;
}

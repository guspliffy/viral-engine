// THE EVIL EYE (Mexico): THE EYE ITSELF. Opus 5.6, 29 Dec 2026, coded for this film only, shares nothing with another monster.
// An eye that EATS: an upright split that opens sideways, lids = black wet gums, needles instead of lashes, a black oily ball, one sick pale iris.
// Truth = design/DESIGN.md "The evil eye" and design/google/s1-eye-mouth.jpg. Own units: the hole is 200 high (y -100..100), centre 0,0; the caller scales and bends it onto a forehead.
//   eye({ t, open 0..1, look:[x,y] -1..1, blink 0..1 (needles lock), speak 0..1 + talk 0..1 (mouth value), gulp [phase 0..1, strength], squeeze 0..1 (dying: gums pucker shut),
//         mirror 0..1, inside: svg in units of the iris window (circle r 100), dim 0..1 (night), rim: colour of the last light, lod 0..1, seed }) -> svg
//   under({ t, press 0..1, seam 0..1, skin:[f, s, l] })   the needle points from inside, then the hair-thin seam      lump({ x, y, r, a, skin, t })   the thing that rolls under the skin
//   dead({ a, r, folds, dim })   the skin that dies round it, no edge       veins({ from, to:[[x,y],..], grow 0..1, seed, w, dim }) -> svg   black roots, in the caller's own units
import { hash, uid, mix, lerp, clamp } from "../../legend-bn-look.mjs";
const R = (v) => Math.round(v * 100) / 100, ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, TAU = Math.PI * 2;
const noise = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i * 12.9 + s * 78.2), hash((i + 1) * 12.9 + s * 78.2), u) * 2 - 1; };
// smooth path through points (open or closed), and a stroke that thins out
const path = (P, closed) => { const n = P.length, g = (i) => (closed ? P[(i + n) % n] : P[clamp(i, 0, n - 1)]); let d = `M${R(P[0][0])} ${R(P[0][1])}`; for (let i = 0; i < (closed ? n : n - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); d += `C${R(b[0] + (c[0] - a[0]) / 6)} ${R(b[1] + (c[1] - a[1]) / 6)} ${R(c[0] - (e[0] - b[0]) / 6)} ${R(c[1] - (e[1] - b[1]) / 6)} ${R(c[0])} ${R(c[1])}`; } return d + (closed ? "Z" : ""); };
const taper = (P, W) => { const n = P.length, L = [], Q = []; for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = (typeof W === "function" ? W(i / (n - 1)) : lerp(W[0], W[1], i / (n - 1))) / 2; L.push([P[i][0] - dy / l * w, P[i][1] + dx / l * w]); Q.push([P[i][0] + dy / l * w, P[i][1] - dx / l * w]); } return path([...L, ...Q.reverse()], true); };
const fill = (d, f, a = 1, more = "") => `<path d="${d}" fill="${f}"${a < 1 ? ` opacity="${R(a)}"` : ""}${more}/>`, stroke = (d, c, w, a = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${R(a)}"` : ""}/>`;
const grad = (cx, cy, r, stops) => { const id = uid("ee"); return [id, `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${R(cx)}" cy="${R(cy)}" r="${R(r)}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ""}/>`).join("")}</radialGradient>`]; };
const G = { ink: "#070309", edge: "#150a1a", outer: "#2c1737", mid: "#46244f", roll: "#653566", lip: "#5a1f3c", lipD: "#3a1228", wine: "#742a42", wineL: "#c07a8c", gloss: "#ecd6ee", glossV: "#9a7ab4", bone: "#e9dcae", boneL: "#fff8da", boneS: "#a8854c", boneD: "#5e3d28", ball: "#040307", ballL: "#2b2a40", spit: "#8d86a0", iris: "#f3f4d2", irisL: "#fffff0", irisS: "#b6b58c", irisD: "#4a4a34" };

const N = 34, VV = Array.from({ length: N + 1 }, (_, i) => -1 + 2 * i / N);
// half width of the hole at height v; the two sides are never alike, it is widest a little below the middle
const prof = (v, s, sd) => { const p = v < .14 ? (v + 1) / 1.14 : (1 - v) / .86; return Math.pow(Math.max(0, Math.sin(p * Math.PI / 2)), v < .14 ? 1.25 : .92) * (1 + .1 * noise(v * 2.6 + 9, sd + s * 3)) + .05 * noise(v * 7, sd + s * 5 + 1) * (1 - v * v); };
const mid = (v, sd) => 7 * Math.sin(v * 2.2 + .7) * (1 - .3 * v * v) + 3.2 * noise(v * 3.1 + 4, sd + 2) - 2;

export function eye(o = {}) {
  const { t = 0, open = 1, look = [0, 0], blink = 0, speak = 0, talk = 0, gulp = [0, 0], squeeze = 0, mirror = 0, inside = "", dim = 0, rim = null, lod = 1, seed = 3, thick = 1, folds = 1 } = o;
  const breath = 1 + .025 * Math.sin(t * 1.5) + .012 * Math.sin(t * 2.3 + 1), op = clamp(open) * breath * (1 - blink) * lerp(1, .42 + .58 * talk, speak) * (1 - squeeze);
  const WM = 58, H = 100, TH = 31 * thick * (1 + .16 * (1 - op)) * lerp(1, .8, squeeze), pal = (c, d = 1) => (dim ? mix(c, "#0c0a2c", dim * .55 * d) : c), g = Object.fromEntries(Object.entries(G).map(([k, c]) => [k, pal(c, /^iris/.test(k) ? .25 : 1)]));
  const wv = (v, s) => { const gg = gulp[1] * Math.exp(-(((v - lerp(-1.3, 1.3, gulp[0])) / .34) ** 2)); return Math.max(0, prof(v, s, seed)) * WM * op * (1 - .55 * gg) * (1 + speak * .1 * Math.sin(v * 5 + t * 11 + s)); };
  // a point of a gum: side s, height v, o = 0 inner edge .. 1 outer edge
  const gum = (s, v, q, wob = 0) => { const e = Math.pow(1 - Math.abs(v) ** 3.4, .8); return [mid(v, seed) + s * (wv(v, s) + q * TH * e * (1 + .34 * noise(v * 3.9 + 20, seed + s * 7)) + wob * e), v * (H + q * 34 + (v > 0 ? q * 4 : q * 8))]; };
  const edge = (s, q, w = 0, k = 0) => VV.map((v) => gum(s, v, q, w ? w * noise(v * 5.2 + k * 3, seed + s * 11 + k) : 0)), ring = (q, w = 0, k = 0) => [...edge(1, q, w, k), ...edge(-1, q, w, k).reverse().slice(1, -1)];
  let out = "", A = (x) => (out += x);
  const dOut = path(ring(1, 3.6, 1), true), hole = path(ring(0), true), hid = uid("eh"), oid = uid("eo");
  A(`<clipPath id="${hid}"><path d="${hole}"/></clipPath><clipPath id="${oid}"><path d="${dOut}"/></clipPath>`);
  if (folds > 0) { let Fo = ""; for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const h = (q) => hash(i * 7.9 + q * 3.1 + seed + s * 4), v = -.93 + 1.86 * (i + h(1) * .8) / 12, a = gum(s, v, .8), l = (13 + 26 * h(2)) * folds, up = v * 1.15 + (h(3) - .5) * .5, n = Math.hypot(1, up), P = [a, [a[0] + s * l * .5 / n, a[1] + up * l * .5 / n], [a[0] + s * l / n, a[1] + up * l * 1.25 / n]]; Fo += fill(taper(P, (u) => lerp(14, 3, u)), "#170a20", .62) + fill(taper(P.map(([x, y]) => [x, y - 8]), (u) => lerp(7, 2, u)), "#a68fc0", .42); } const b = uid("eb"); A(`<filter id="${b}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.6"/></filter><g filter="url(#${b})">${Fo}</g>`); }
  // --- the gums: one black wet mass, rolls laid over each other, from almost black outside to wine at the teeth
  A(fill(dOut, g.ink, 1, ` stroke="${g.ink}" stroke-width="5" stroke-linejoin="round"`)); A(fill(dOut, g.outer));
  const ROLL = [[.76, g.outer, g.mid, 7], [.5, g.mid, g.roll, 6], [.27, g.outer, g.lip, 3.4]]; let L = "";
  ROLL.forEach(([q, f, l, wb], k) => { const P = ring(q, wb, k * 2.7 + 4), d = path(P, true); L += stroke(d, g.ink, 3.4) + fill(d, f); const P2 = ring(q - .06, wb * 1.15, k * 2.7 + 4); L += fill(path(P2, true), l, .6); const P3 = ring(q - .13, wb * 1.3, k * 2.7 + 4); L += fill(path(P3, true), f, .55);
    // the furrow between two rolls is deep in places and closes in others
    for (const s of [-1, 1]) L += fill(taper(edge(s, q, wb, k * 2.7 + 4).slice(2, -2), (u) => 1.5 + 7 * Math.max(0, noise(u * 6 + k * 3, seed + s)) * Math.sin(Math.PI * clamp(u, .02, .98))), g.ink, .85);
    // wrinkles across every roll, drawn towards the hole
    if (lod > .3) for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const v = -.9 + 1.8 * (i + hash(i * 3.1 + k * 7 + s)) / 26, a = gum(s, v, q - .02, 1), b = gum(s, v + .035 * (hash(i + k) - .5), q - .1 - .1 * hash(i * 5 + k)); L += fill(taper([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 1.2], b], [1.2 + 2 * hash(i * 2.7 + k), .2]), g.ink, .62); } });
  if (lod > .4) for (const s of [-1, 1]) for (let i = 0; i < 44; i++) { const h = (k) => hash(i * 3.7 + k * 9.1 + s * 2 + seed), v = -.92 + 1.84 * (i + h(1)) / 44, q = .5 + .46 * h(2), P = [0, .5, 1].map((u) => gum(s, v + u * (.03 + .06 * h(3)), q - .05 * u, 2)); L += fill(taper(P, [1.4 * h(4) + .5, .2]), h(5) > .4 ? g.ink : g.glossV, h(5) > .4 ? .6 : .34); }
  // the shine: broken wet bars along the top of each roll, stronger on the side of the light
  if (lod > .15) [[.9, 1], [.8, .8], [.62, 1.3], [.41, 1.25]].forEach(([q, w], k) => { for (const s of [-1, 1]) for (let i = 0; i < 13; i++) { const h = hash(i * 7.7 + k * 3.3 + s * 2.1 + seed); if (h < .38) continue; const v0 = -.88 + 1.74 * i / 13 + .05 * h, len = .025 + .1 * h * h, P = [0, .33, .66, 1].map((u) => gum(s, v0 + len * u, q, 1)); L += fill(taper(P, (u) => w * 2.5 * Math.sin(Math.PI * clamp(u, .04, .96))), s < 0 ? g.gloss : g.glossV, (s < 0 ? .78 : .5) * (k === 0 ? .7 : 1)); } });
  A(`<g clip-path="url(#${oid})">${L}</g>`);
  // warts and pores: something alive, not a sticker
  if (lod > .5) for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, v = -.75 + 1.5 * hash(i * 4.3), [x, y] = gum(s, v, .62 + .3 * hash(i * 2.2), 1), r = .8 + 1.5 * hash(i * 9.1); A(`<circle cx="${R(x)}" cy="${R(y)}" r="${R(r)}" fill="${g.ink}" opacity=".75"/><circle cx="${R(x - .5)}" cy="${R(y - .7)}" r="${R(r * .4)}" fill="${g.glossV}" opacity=".6"/>`); }
  // --- the hole
  const wide = 58 * Math.min(1, op), IR = lerp(25, 27, open) * Math.min(1, .5 + op * .9), ix = mid(.05, seed) + look[0] * Math.max(0, wide - IR - 6) * .95, iy = 7 + look[1] * 34;
  if (op > .015) {
    let I = fill(hole, "#050106");
    // the throat round the ball: dark striped flesh that vanishes behind it
    for (const s of [-1, 1]) for (let i = 0; i < 13; i++) { const v = -.8 + 1.62 * i / 12, a = gum(s, v, .06), b = [a[0] - s * 15, a[1] * .93]; I += fill(taper([a, [(a[0] + b[0]) / 2, a[1]], b], [6.5, 1]), mix(g.wine, "#050106", .45 + .3 * hash(i + s)), .8); }
    const [bid, bg] = grad(-8, -14, 92, [[0, pal("#26263c")], [.3, pal("#12111f")], [.72, "#050409"], [.93, "#020104"], [1, pal("#15101f")]]);
    I += bg + `<ellipse cx="${R(mid(0, seed) + look[0] * 3)}" cy="6" rx="66" ry="84" fill="url(#${bid})" stroke="#000" stroke-width="3"/>`;
    // the oil: fine dark vessels in the ball and long wet reflections that follow its curve
    if (lod > .3) { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + hash(i) * .4, P = [0, 1, 2, 3].map((k) => { const r = IR + 6 + k * 13, b = a + .16 * noise(k * 1.7 + i * 5, seed); return [ix + Math.cos(b) * r * .8, iy + Math.sin(b) * r * 1.1]; }); I += stroke(path(P), pal("#4a2f5e"), .9, .5); } }
    const gl = pal("#a9b4d8", .5); I += fill(taper([[-34, -34], [-27, -50], [-15, -63], [-2, -70]], (u) => 8 * Math.sin(Math.PI * clamp(u, .05, .95))), gl, .5) + fill(taper([[-39, -20], [-38, -26], [-36, -30]], (u) => 6 * Math.sin(Math.PI * clamp(u, .1, .9))), gl, .42) + fill(taper([[34, 40], [26, 58], [12, 72]], (u) => 5 * Math.sin(Math.PI * clamp(u, .05, .95))), rim ?? pal("#5b5f92", .5), .55);
    // the iris: milky, sick, the brightest thing in the picture
    const mr = lerp(IR, 80, ss(mirror)), mx = lerp(ix, mid(0, seed), ss(mirror)), my = lerp(iy, 6, ss(mirror));
    if (mirror > .02) { const cid = uid("em"); I += `<circle cx="${R(mx)}" cy="${R(my)}" r="${R(mr + 3)}" fill="#1b0c06"/><clipPath id="${cid}"><circle r="100"/></clipPath><g transform="translate(${R(mx)} ${R(my)}) scale(${R(mr) / 100})"><g clip-path="url(#${cid})">${inside}</g><circle r="100" fill="none" stroke="#3a1c08" stroke-width="7" opacity=".7"/></g>`; }
    if (mirror < .98) { const [i1, d1] = grad(ix, iy, IR, [[0, "#e2dfae"], [.3, "#efecc6"], [.66, g.irisL], [.86, "#e6e4bd"], [.95, g.irisS], [1, g.irisD]]), a = 1 - ss(mirror * 1.4); let Q = d1 + `<circle cx="${R(ix)}" cy="${R(iy)}" r="${R(IR + 3)}" fill="#000"/><circle cx="${R(ix)}" cy="${R(iy)}" r="${R(IR)}" fill="url(#${i1})"/>`;
      if (lod > .25) for (let i = 0; i < 46; i++) { const b = i / 46 * TAU + .1 * hash(i), r0 = IR * (.3 + .25 * hash(i * 3)), r1 = IR * (.82 + .14 * hash(i * 7)); Q += stroke(`M${R(ix + Math.cos(b) * r0)} ${R(iy + Math.sin(b) * r0)}L${R(ix + Math.cos(b + .05) * r1)} ${R(iy + Math.sin(b + .05) * r1)}`, i % 4 ? "#cfcb9a" : g.irisS, .5 + .9 * hash(i * 2), .55); }
      Q += `<circle cx="${R(ix)}" cy="${R(iy)}" r="${R(IR * .2)}" fill="#000"/><circle cx="${R(ix)}" cy="${R(iy)}" r="${R(IR * .3)}" fill="none" stroke="${g.irisD}" stroke-width=".8" opacity=".6"/><ellipse cx="${R(ix - IR * .42)}" cy="${R(iy - IR * .46)}" rx="${R(IR * .2)}" ry="${R(IR * .15)}" fill="#fff" transform="rotate(-35 ${R(ix - IR * .42)} ${R(iy - IR * .46)})"/>`; I += a < 1 ? `<g opacity="${R(a)}">${Q}</g>` : Q; }
    // the lids throw a shadow into the hole
    const [sid, sg] = grad(0, 0, 100, [[0, "#000", 0], [.6, "#000", 0], [1, "#000", 0]]); I += stroke(hole, "#050106", 13, .55) + stroke(hole, "#050106", 6, .8);
    A(`<g clip-path="url(#${hid})">${I}</g>`);
  } else A(stroke(path(VV.map((v) => gum(1, v, 0))), g.ink, 4.5 * (1 - .4 * squeeze)));
  // --- the inner lip: raw, dark wine, swollen round every root
  const lipW = 7.5 * lerp(1, .5, squeeze); for (const s of [-1, 1]) { const a = edge(s, .02), b = edge(s, .26, 1.4, 9); A(fill(path([...a, ...b.reverse()], true), g.lip)); if (lod > .2) A(stroke(path(edge(s, .1).slice(3, -3)), g.wineL, 1.3, .5)); }
  // --- the needles
  const TEETH = [[-1, 11], [1, 10]], roots = []; let T = "", B = "";
  for (const [s, n] of TEETH) for (let i = 0; i < n; i++) {
    const h = (k) => hash(i * 17.3 + s * 5.9 + k * 3.7 + seed), v = lerp(-.8, .84, (i + .5 + (h(1) - .5) * .5) / n), big = h(2) > .62 ? 1.32 : h(2) < .22 ? .66 : 1, mid1 = 1 - .55 * Math.abs(v) ** 2.2;
    const [rx, ry] = gum(s, v, .1), tilt = -v * (.35 + .3 * h(3)) - Math.sign(v) * .1 + (h(4) - .5) * .4; let len = 41 * big * mid1 * lerp(.55, 1, clamp(open * 1.3)) * (1 - .55 * squeeze);
    // they leave the iris free, unless they lock
    const kb = -(Math.sign(v) || 1) * (.16 + .26 * h(5)) * (h(8) > .86 ? -1 : 1), free = (l) => [.55, .8, 1].every((u) => Math.hypot(rx - s * u * l * Math.cos(tilt) + s * kb * l * u * u * Math.sin(tilt) - ix, ry + u * l * Math.sin(tilt) + kb * l * u * u * Math.cos(tilt) - iy) > IR + 2.5);
    let near = len; if (mirror > .3) near = len * .8; else for (let k = 0; k < 12 && !free(near); k++) near *= .92; len = lerp(near, len, clamp(blink * 1.6 + squeeze));
    const c = Math.cos(tilt), sn = Math.sin(tilt), D = (u, k) => [rx - s * u * len * c + s * k * sn, ry + u * len * sn + k * c], bend = kb * len, wd = (5 + 2.8 * h(6)) * (big > 1 ? 1.15 : 1), P = [0, .25, .5, .75, 1].map((u) => D(u, bend * u * u));
    const W = (u) => wd * Math.pow(1 - u, .8) + .5; T += fill(taper(P, (u) => W(u) + 3.2 * (1 - u * .5)), g.ink) + fill(taper(P, W), g.bone);
    if (lod > .15) { const up = P.map(([x, y], k) => [x, y - W(k / 4) * .2]), lo = P.map(([x, y], k) => [x, y + W(k / 4) * .3]); T += fill(taper(lo, (u) => W(u) * .42), g.boneS, .85) + fill(taper(up.slice(0, 4), (u) => W(u) * .22), g.boneL, .9); T += fill(taper(P.slice(0, 3), (u) => wd * (1 - u) * .95), g.boneD, .38); if (h(7) > .5) T += stroke(path([P[1], [(P[1][0] + P[2][0]) / 2 + .8, (P[1][1] + P[2][1]) / 2 - .5], P[2]]), g.boneD, .55, .8); }
    roots.push([s, v, D(1, bend)]); const r = wd * .8, rot = R(tilt * -s * -57.3 * s), cuff = [[s * 12, -r * 1.7], [s * 3, -r * 1.25], [-s * 3.2, -r * .8], [-s * 5, -r * .45], [-s * 1.4, -r * .05], [-s * 1.6, r * .2], [-s * 4.4, r * .6], [-s * 1.5, r * 1.05], [s * 4, r * 1.35], [s * 12, r * 1.7]], q = cuff.map(([x, y]) => [rx + x + s * 1.5, ry + y]);
    B += stroke(path(q.slice(1, 9)), g.ink, 2, .85) + fill(path(q, true), g.lip) + (lod > .2 ? fill(taper([[rx + s * 9, ry - r * .15], [rx + s * 5, ry - r * .3], [rx + s * .5, ry - r * .5]], (u) => 1 + 5 * Math.sin(Math.PI * clamp(u, .05, .95))), g.wine) + fill(taper([[rx + s * 4.5, ry - r * .62], [rx + s * 1, ry - r * .66], [rx - s * 1.5, ry - r * .52]], (u) => 1.7 * Math.sin(Math.PI * clamp(u, .08, .92))), g.wineL, .95) + stroke(`M${R(rx + s * 11)} ${R(ry + r * .9)}Q${R(rx + s * 6)} ${R(ry + r * .5)} ${R(rx + s * 2.5)} ${R(ry + r * .35)}`, g.ink, .8, .6) : "");
  }
  // threads of dark spit that stretch when it opens
  const lf = roots.filter((q) => q[0] < 0), rt = roots.filter((q) => q[0] > 0); let Z = "";
  if (op > .12 && lod > .2) for (const [a, b, sag, w] of [[1, 1, 7, 1.2], [8, 7, 9, 1.5], [10, 8, 6, 1]]) { const p = lf[a][2], q = rt[b][2], m = [(p[0] + q[0]) / 2 + 3 * Math.sin(t * .9 + a), (p[1] + q[1]) / 2 + sag * op + 1.5 * Math.sin(t * 1.3 + b)], d = path([p, [(p[0] + m[0]) / 2 - 1, (p[1] + m[1]) / 2 + sag * .35], m, [(q[0] + m[0]) / 2 + 1, (q[1] + m[1]) / 2 + sag * .35], q]); Z += stroke(d, "#0a0610", w + 1.4, .7) + stroke(d, g.spit, w, .75) + `<ellipse cx="${R(m[0])}" cy="${R(m[1] + 1.6)}" rx="${R(w * 1.1)}" ry="${R(w * 1.9)}" fill="${g.spit}" opacity=".85"/>`; }
  let Rl = ""; for (const s of [-1, 1]) { const a = edge(s, .22, 1.6, 12), b = edge(s, .42, 4, 13); Rl += fill(path([...a, ...b.slice().reverse()], true), g.lipD) + stroke(path(a), g.ink, 1.6, .7); if (lod > .2) for (let i = 0; i < 18; i++) { const h = hash(i * 6.1 + s + seed), v = -.85 + 1.7 * (i + h) / 18, p = gum(s, v, .24, 1), e = gum(s, v + .02, .4, 1); Rl += fill(taper([p, [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2 + 1], e], [.6, 2.2]), h > .55 ? g.lip : g.ink, .8); if (h > .6) { const c = [0, .5, 1].map((u) => gum(s, v + u * .06 * h, .31, 1)); Rl += fill(taper(c, (u) => 2 * Math.sin(Math.PI * clamp(u, .06, .94))), g.gloss, .6); } } }
  A(T + B + Rl + Z);
  if (rim) A(stroke(path(edge(1, .96, 3.6, 1).slice(6, -6)), rim, 1.8, .7));
  return out;
}

// the skin that dies round it: grey-violet, sunken, drawn into folds towards the gums; no edge
export function dead({ a = 1, r = 175, sx = .8, col = "#4a3358" } = {}) {
  if (a <= .01) return ""; const [i, d] = grad(0, 0, r, [[0, "#22122c"], [.42, "#33203f", .92], [.66, col, .6], [.86, col, .2], [1, col, 0]]); let o = d + `<g opacity="${R(a)}"><ellipse rx="${R(r)}" ry="${R(r)}" transform="scale(${sx} 1)" fill="url(#${i})"/>`;
  return o + "</g>";
}

// what the skin shows before it splits: needle points in one upright line, then a seam as thin as a hair
export function under({ press = 0, seam = 0, skin = ["#dba077", "#a0624e", "#f3c79c"], seed = 3, t = 0 }) {
  if (press <= 0 && seam <= 0) return ""; let o = "";
  if (press > .01) for (let i = 0; i < 9; i++) { const v = -.82 + 1.64 * i / 8, w = clamp(press * 1.7 - .7 * hash(i * 3.3)), s = i % 2 ? 1 : -1, x = mid(v, seed) + s * (4 + 5 * hash(i)), y = v * 100, r = 7.5 * ss(w); if (r < .4) continue; const l = 13 * w, id = uid("en"); o += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${R(x + s * l * 1.3)}" y1="0" x2="${R(x - s * l * .5)}" y2="0"><stop offset="0" stop-color="${skin[1]}" stop-opacity="0"/><stop offset=".55" stop-color="${skin[2]}" stop-opacity=".9"/><stop offset="1" stop-color="#fffbe4"/></linearGradient>` + fill(taper([[x + s * l * 1.2, y + 5], [x + s * l * .3, y + 5], [x - s * l * .55, y + 2.5]], (u) => 9 * Math.sin(Math.PI * clamp(.25 + u * .7, 0, .97))), skin[1], .5 * w) + fill(taper([[x + s * l * 1.3, y - 1], [x + s * l * .3, y], [x - s * l * .6, y]], (u) => lerp(9, .8, u * u)), `url(#${id})`); }
  if (seam > .01) { const P = VV.filter((v) => Math.abs(v) <= seam * 1.001).map((v) => [mid(v, seed) + 1.5 * noise(v * 9, 4), v * 100]); if (P.length > 2) o += fill(taper(P, (u) => .6 + 6.5 * Math.sin(Math.PI * clamp(u, .02, .98))), skin[1], .8) + fill(taper(P, (u) => .4 + 2.8 * Math.sin(Math.PI * clamp(u, .02, .98))), "#140812"); }
  return o;
}
export function lump({ x = 0, y = 0, r = 40, a = 1, skin = ["#dba077", "#a0624e", "#f3c79c"], tilt = 0 }) {
  if (a <= .01) return ""; const [i, d] = grad(x - r * .3, y - r * .36, r * 1.25, [[0, skin[2]], [.38, skin[0]], [.72, mix(skin[0], skin[1], .55)], [.93, skin[1], .7], [1, skin[1], 0]]), [j, e] = grad(x, y + r * .3, r * 1.5, [[0, skin[1], .9], [.6, skin[1], .5], [1, skin[1], 0]]);
  return d + e + `<g opacity="${R(a)}" transform="rotate(${R(tilt)} ${R(x)} ${R(y)})"><ellipse cx="${R(x)}" cy="${R(y + r * .3)}" rx="${R(r * 1.5)}" ry="${R(r * 1.3)}" fill="url(#${j})"/><ellipse cx="${R(x)}" cy="${R(y)}" rx="${R(r * 1.12)}" ry="${R(r * 1.18)}" fill="url(#${i})"/><ellipse cx="${R(x - r * .34)}" cy="${R(y - r * .46)}" rx="${R(r * .2)}" ry="${R(r * .12)}" fill="#fffdf0" opacity=".85" transform="rotate(-30 ${R(x - r * .34)} ${R(y - r * .46)})"/></g>`;
}

// black raised roots from its lower point to his own eyes and into the lids; they grow, they never jump
export function veins({ from = [0, 100], to = [], grow = 1, seed = 1, w = 9, dim = 0, lod = 1, bush = 1 }) {
  if (grow <= .005) return ""; const S = [];
  const run = (p, q, wd, a, b, sd, depth) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(4, Math.round(L / (w * 1.6))), nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L, P = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, k = Math.sin(Math.PI * u) * L * .2 * noise(u * 4 + sd * 3, sd) + (i && i < n ? w * .55 * noise(i * 1.7, sd + 5) : 0); return [lerp(p[0], q[0], u) + nx * k, lerp(p[1], q[1], u) + ny * k]; });
    const u = clamp((grow - a) / (b - a)); if (u > .02) { const m = u * n, i = Math.floor(m), C = P.slice(0, i + 1); if (i < n) C.push([lerp(P[i][0], P[i + 1][0], m - i), lerp(P[i][1], P[i + 1][1], m - i)]); if (C.length > 1) S.push([C, wd * lerp(.55, 1, u), lerp(.12, .3, 1 - u) * wd]); }
    if (depth < (lod > .4 ? 3 : 2)) { const kn = Math.round((depth === 0 ? 5 : 3) * (bush < 1 && depth ? .67 : 1)); for (let k = 0; k < kn; k++) { const f = .18 + .72 * (k + .6 * hash(sd * 3 + k)) / kn, i = Math.round(f * n), c = P[i], sg = (k + Math.round(sd)) % 2 ? 1 : -1, dir = Math.atan2(q[1] - p[1], q[0] - p[0]) + sg * (.5 + .6 * hash(sd * 7 + k)), l = L * (depth === 0 ? .42 : .5) * (.55 + .6 * hash(sd + k * 5)) * bush; run(c, [c[0] + Math.cos(dir) * l, c[1] + Math.sin(dir) * l], wd * .52, lerp(a, b, f), Math.min(1, lerp(a, b, f) + .4), sd * 1.7 + k * 2.3 + 1, depth + 1); } } };
  to.forEach((q, i) => run(from, q, w, 0, .72, seed + i * 4.1, 0)); let A = "", B = "", C = ""; const hi = dim ? mix("#7d5a92", "#1c1c50", dim * .5) : "#8a6399";
  for (const [P, a, b] of S) { A += fill(taper(P, [a * 2.1, b * 2.4]), "#3a2145", .38); B += fill(taper(P, [a, b]), "#0b040f"); if (a > w * .4) C += fill(taper(P.map(([x, y]) => [x - a * .18, y - a * .2]), [a * .2, b * .1]), hi, .75); }
  return A + B + C;
}

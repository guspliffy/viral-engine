// Pesta, the plague child: THE THINGS IN THE KITCHEN + the painter's tools of the room. R1 (Opus 5.6), 28 Dec 2026. Colours = legend-pc-look.mjs (PC.mood() first), places = legend-pc-plan.mjs.
// ============================== USAGE ==============================
//   import * as PR from "./legend-pc-props.mjs";   Pure functions of their arguments. x, y, w in screen px, r in degrees (+ = clockwise), t in seconds. Each returns a svg string unless it says { ... }.
//   pot({ x, y, w, chain, soup, e, hot }) -> { back, front, at: { rim, foot, soup } }   x, y = middle of the RIM, w = rim width. Draw: back, spoon, front. chain = px of chain above it (0 none), hot 0..1 fire light on its belly, e = rim height / width (.2)
//   spoon({ from, to, w })                 long wooden spoon: from = end of the handle, to = its bowl. A hand lies over it
//   bun({ x, y, w, bite, r })              one plain round dark rye bun, x, y = its middle, bite 0..1 eaten from the left (1 = half gone)
//   basket({ x, y, w, logs, r }) -> { back, front }   wood basket, x, y = its middle, logs 0..4 (default 0 = empty). A hand on the handle: between or after
//   woodArm({ x, y, w, r, snow, n })       an armful of birch logs with snow, x, y = its middle; draw it, then the two forearms / hands over its lower edge; birch: true (22) = thicker logs, round sawn ends with rings, black bark marks, a little snow.     log({ x, y, w, h, r, snow, seed }) one log
//   stool({ x, y, w })                     x, y = middle of the seat
//   chair({ x, y, w }) -> { back, front }  Mom's chair with the high carved back, x, y = middle of the seat's front edge; front = the two arm rests
//   table({ x, y, w, h, things, flick, t, dy }) -> { back, front, light, at }   x, y = middle of the top's front edge, h = down to the floor; back = the table, front = what stands on it (cloth, bowl of buns, candle, jug); things: "all" | "morning" (jug with catkins, no candle) | "candle" (jug + candle) | ""
//        at: { edge y, bowl [x, y, w], candle [x, y] (its flame) }
//   candle({ x, y, h, flick, t, dish }) -> { svg, light, at }   x, y = its foot, h to the wick; flick 0 = out        jug({ x, y, w, twigs })   bowl({ x, y, w, buns })   crock({ x, y, w, h, col })   x, y = foot
//   bolt({ x, y, w, u })                   the big black iron bolt, x, y = its middle, u 0 open .. 1 shut (the bar runs to the LEFT into the post). boltKnob({ x, y, w, u }) -> [x, y] = where a hand holds it
//   chairJam({ x, y, w, u })               a chair tipped with its back under the latch + the bench pushed in front; x, y = its middle; u 0 not there .. 1 stands (slides in from below right)
//   ribbonBow({ x, y, w, r, u, t, col })   RED bow; x, y = the knot, w = its width, u 0 loose .. 1 pulled tight, t = tails stir, tails = their length, col = another ribbon
//   gownFolded({ x, y, w, r })             Elsa's second nightgown, folded, the RED hem on top; x, y = its middle
//   steam({ x, y, h, w, t, a })   dust({ x, y, w, h, t, u, n }) snow dust / dust that falls, u 0..1 = its age   embers({ x, y, w, h, t, n, a }) sparks that rise
//   flames({ x, y, w, h, t, fire, logs })  the hand-cut log fire: x, y = middle of its foot, w wide, h high at fire 1; fire .12 = only embers
//   hanging({ x, y, w, h })  the painted wall hanging, x, y = its top left   frieze({ x, y, w, h })   flower({ x, y, h, st, fl, fl2, lf })  one folk flower, x, y = its foot   herbs({ x, y, h, seed })   shoes({ x, y, w })
//   Tools (room, proofs, other pc- files may import them): P C oval quad fill line lens brush cut clipTo g op grit glow noise nid withIds cached slug rnd jit
import * as PC from "./legend-pc-look.mjs";
const { M, E, mix, hash, lerp, clamp } = PC;
const INK = PC.INK;
export const TAU = Math.PI * 2, D2R = Math.PI / 180;
export const rnd = (v) => Math.round(v * 10) / 10;
export const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const R3 = (v) => Math.round(v * 1000) / 1000;
export const noise = (x, s = 0) => { const i = Math.floor(x), f = x - i, q = f * f * (3 - 2 * f); return lerp(hash(i * 1.7 + s), hash((i + 1) * 1.7 + s), q); };
let PRE = null, IDN = 0, GR = null;
export const withIds = (pre, fn) => { const a = PRE, b = IDN, c = GR; PRE = pre; IDN = 0; GR = {}; try { return fn(); } finally { PRE = a; IDN = b; GR = c; } };
export const nid = () => (PRE === null ? PC.uid("p") : `${PRE}_${IDN++}`);
const CACHE = new Map();
export const cached = (key, fn) => { const m = PC.moodNow(), k = `${key}|${m.a}|${m.b}|${m.u}`; if (CACHE.has(k)) return CACHE.get(k); const v = fn(); if (CACHE.size > 120) CACHE.delete(CACHE.keys().next().value); CACHE.set(k, v); return v; };
export const slug = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36); };
// ---------------------------------------------------------------- marks
export const P = (p, close = true, dec = 0) => { if (!p || p.length < 2) return ""; const q = 10 ** dec, R = (v) => Math.round(v * q); let x = R(p[0][0]), y = R(p[0][1]), s = `M${x / q} ${y / q}l`, first = true; for (let i = 1; i < p.length; i++) { const X = R(p[i][0]), Y = R(p[i][1]), a = (X - x) / q, b = (Y - y) / q; if (!a && !b) continue; s += `${first || a < 0 ? "" : " "}${a}${b < 0 ? "" : " "}${b}`; first = false; x = X; y = Y; } return first ? s + "0 0" : s + (close ? "z" : ""); };
export const C = (p, close = true, ten = 1, dec = 0) => PC.smoothPath(p, close, ten).replace(/-?\d+\.\d+/g, (v) => (dec ? rnd(+v) : Math.round(+v))).replace(/,/g, " ").replace(/ -/g, "-");
export const oval = (x, y, rx, ry = rx) => `M${rnd(x - rx)} ${rnd(y)}a${rnd(rx)} ${rnd(ry)} 0 1 0 ${rnd(rx * 2)} 0a${rnd(rx)} ${rnd(ry)} 0 1 0 ${rnd(-rx * 2)} 0z`;
export const quad = (x0, y0, x1, y1) => `M${rnd(x0)} ${rnd(y0)}H${rnd(x1)}V${rnd(y1)}H${rnd(x0)}z`;
export const fill = (d, c, a = 1, bl = "") => (!d || a <= 0.004 ? "" : `<path d="${d}" fill="${c}"${a >= 0.996 ? "" : ` opacity="${R3(a)}"`}${bl ? ` style="mix-blend-mode:${bl}"` : ""}/>`);
export const line = (d, c, w, a = 1) => (!d || a <= 0.004 ? "" : `<path d="${d}" fill="none" stroke="${c}" stroke-width="${rnd(w)}" stroke-linecap="round" stroke-linejoin="round"${a >= 0.996 ? "" : ` opacity="${R3(a)}"`}/>`);
export const clipTo = (d, s) => { if (!s || !d) return ""; const i = nid(); return `<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})">${s}</g>`; };
export const g = (s, x = 0, y = 0, k = 1, r = 0) => (s ? `<g transform="translate(${rnd(x)} ${rnd(y)})${r ? `rotate(${rnd(r)})` : ""}${Array.isArray(k) ? `scale(${R3(k[0])} ${R3(k[1])})` : k === 1 ? "" : `scale(${R3(k)})`}">${s}</g>` : "");
export const op = (s, a, bl = "") => (!s || a <= 0.004 ? "" : `<g opacity="${R3(a)}"${bl ? ` style="mix-blend-mode:${bl}"` : ""}>${s}</g>`);
export const lens = (ax, ay, bx, by, w, bend = 0) => { const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, a = bend + w, b = bend - w, f = l > 40 ? Math.round : rnd; const X = f(dx), Y = f(dy); return `M${f(ax)} ${f(ay)}q${rnd(dx / 2 + nx * a)} ${rnd(dy / 2 + ny * a)} ${X} ${Y}q${rnd(-dx / 2 + nx * b)} ${rnd(-dy / 2 + ny * b)} ${-X} ${-Y}z`.replace(/ -/g, "-"); };
export const brush = (pts, w, { seed = 1, ends = 0.15, close = false, vary = 0.45, dec = w < 4 ? 1 : 0 } = {}) => {
  const N = pts.length, L = [], R = [];
  for (let i = 0; i < N; i++) { const a = close ? pts[(i - 1 + N) % N] : pts[Math.max(0, i - 1)], b = close ? pts[(i + 1) % N] : pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, s = i / Math.max(1, N - 1), e = close ? 1 : Math.min(1, ends + (1 - ends) * Math.min(1, Math.min(s, 1 - s) * 5 + (N < 4 ? 0.5 : 0))), h = w * 0.5 * e * (1 - vary / 2 + vary * hash(seed + i * 3.7)); L.push([pts[i][0] - dy / l * h, pts[i][1] + dx / l * h]); R.push([pts[i][0] + dy / l * h, pts[i][1] - dx / l * h]); }
  return close ? C(L, true, 1, dec) + C(R.reverse(), true, 1, dec) : C(L.concat(R.reverse()), true, 0.9, dec);
};
// a shape with its ink: thicker on the side away from the light (down right). `inner` = marks clipped to the shape
export const cut = (d, col, w, inner = "", o = {}) => { const k = o.k ?? 1, sh = `transform="translate(${rnd(w * 0.28 * k)} ${rnd(w * 0.42 * k)})"`, st = `stroke="${INK}" stroke-width="${rnd(w)}" stroke-linejoin="round"`; if (d.length < 110 && !inner) return `<path d="${d}" fill="${INK}" ${st} ${sh}/><path d="${d}" fill="${col}" ${st}/>`; const i = nid(), u = `<use href="#${i}"`; return `<defs><path id="${i}" d="${d}"/></defs>${u} fill="${INK}" ${st} ${sh}/>${u} fill="${col}"${inner ? "" : " " + st}/>${inner ? `<clipPath id="${i}c">${u}/></clipPath><g clip-path="url(#${i}c)">${inner}</g>${u} fill="none" ${st}/>` : ""}`; };
export const grit = (d, a = 0.5, seed = 1, S = 170, N = 62) => { if (PRE !== null && GR?.id) return `<path d="${d}" fill="url(#${GR.id})" opacity="${R3(a)}"/>`; const i = nid(); if (PRE !== null && GR) GR.id = i; let dk = "", lt = ""; for (let j = 0; j < N; j++) { const x = Math.round(hash(seed + j * 3.1) * S), y = Math.round(hash(seed + j * 5.3) * S), r = 1 + Math.round(hash(j + seed) * 2.2), q = `M${x} ${y}h${r}v${1 + (j % 3 === 0)}h-${r}z`; if (j % 5 < 3) dk += q; else lt += q; } return `<pattern id="${i}" width="${S}" height="${S}" patternUnits="userSpaceOnUse"><path d="${dk}" fill="${INK}" opacity=".34"/><path d="${lt}" fill="#fff4e0" opacity=".26"/></pattern><path d="${d}" fill="url(#${i})" opacity="${R3(a)}"/>`; };
export const glow = (x, y, rx, ry, col, a, bl = "screen") => { if (a <= 0.004) return ""; const i = nid(), st = [[0, 1], [0.2, 0.74], [0.45, 0.36], [0.72, 0.1], [1, 0]].map(([o, k]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${R3(a * k)}"/>`).join(""); return `<radialGradient id="${i}">${st}</radialGradient><ellipse cx="${Math.round(x)}" cy="${Math.round(y)}" rx="${Math.round(rx)}" ry="${Math.round(ry)}" fill="url(#${i})"${bl ? ` style="mix-blend-mode:${bl}"` : ""}/>`; };
const ink = (w) => clamp(w, 1.6, 8);
// ---------------------------------------------------------------- folk flowers. Unit: 100 high, foot at 0,0, up = -y
export function flower({ x = 0, y = 0, h = 100, w = 1, st = M.hangG, lf = M.hangG, fl = M.hangR, fl2 = M.hangL, dk = null, buds = 1, r = 0 } = {}) {
  let a = "", b = "", c = "", d = "";
  a += lens(0, 0, 0, -62, 2);
  for (const s of [-1, 1]) {
    a += lens(0, -6, 30 * s, -34, 1.6, 9 * s) + lens(0, -26, 26 * s, -58, 1.4, 8 * s);
    b += lens(4 * s, -8, 30 * s, -12, 7, -5 * s) + lens(9 * s, -20, 38 * s, -26, 6.5, -5 * s) + lens(3 * s, -30, 20 * s, -36, 5, -4 * s) + lens(5 * s, -42, 26 * s, -46, 4.5, -4 * s) + lens(2 * s, -46, 12 * s, -58, 3.4, -3 * s);
    if (buds) { c += lens(30 * s, -34, 38 * s, -48, 6, -2 * s) + lens(26 * s, -58, 33 * s, -72, 5, -2 * s); d += oval(32 * s, -34, 2.6) + oval(27 * s, -58, 2.2); }
  }
  c += `M0-58C-12-58-17-68-15-78C-14-84-17-90-20-94C-12-93-8-88-6-84C-5-90-3-96 0-100C3-96 5-90 6-84C8-88 12-93 20-94C17-90 14-84 15-78C17-68 12-58 0-58z`;
  d += lens(0, -62, 0, -90, 3.2) + lens(-5, -63, -11, -82, 1.7, -2) + lens(5, -63, 11, -82, 1.7, 2);
  return g(fill(a, st) + fill(b, lf) + fill(c, fl) + fill(d, fl2) + (dk ? fill(lens(3, -60, 13, -80, 2, 3), dk, 0.6) : ""), x, y, [h / 100 * w, h / 100], r);
}
const daisy = (x, y, r, c, m) => { let d = ""; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; d += lens(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.42); } return fill(d, c) + fill(oval(x, y, r * 0.24), m); };
// horse and rider, facing right, 100 x 80
const rider = (hc, hd, cc, cl, dk) => fill("M15 36C6 38 1 48 3 60C7 56 8 52 13 47z", hd) + fill("M14 44C10 35 16 29 27 31C40 34 52 33 58 28C61 19 65 11 73 8L76 2L80 8C87 11 93 18 96 23C97 27 93 30 88 27C84 25 81 24 79 25C79 33 77 41 72 47L82 53C88 55 88 59 85 66L80 65L80 60C74 59 69 57 65 54L66 63L67 78L61 78L60 60C50 58 40 57 33 56L31 64L34 78L28 78L24 64L18 69L16 79L10 79L12 63C14 57 14 50 14 44z", hc)
  + fill("M58 28C61 19 65 11 73 8L70 7C62 9 56 17 54 27z" + lens(20, 38, 44, 40, 2.4, 3) + lens(66, 40, 74, 26, 1.6, 2), hd) + fill("M38 30L62 28L62 34L40 37z", cl) + fill("M46 29L58 28L61 43L65 46L56 47L53 37L46 36z", dk) + fill("M44 31C42 20 46 12 51 12C57 12 60 19 59 30z", cc) + fill(lens(50, 16, 69, 23, 2.6, 3), cc) + fill(oval(52, 7, 4.6, 5), M.clayL) + fill(lens(42, 3, 63, 3, 2.2, -1) + "M47 3C47-3 57-3 58 3z", dk) + line("M68 23L84 21M58 34L56 54", dk, 0.8) + fill(oval(86, 16, 1), dk);
// ---------------------------------------------------------------- the wall hanging (own units 200 x 130)
export function hanging({ x = 0, y = 0, w = 340, h = 230, fringe = true, rod = true } = {}) {
  const k = w / 200, H = h / k, li = ink(w * 0.016) / k, L = M.hangL, R = M.hangR, B = M.hangB, G = M.hangG, dk = mix(M.logD, M.hangB, 0.35);
  const sheet = `M2 3C40 5 80 1 120 4S180 2 198 4C200 ${H * 0.35} 197 ${H * 0.7} 199 ${H}C160 ${H + 2.5} 130 ${H - 1.5} 100 ${H + 1.5}S40 ${H - 1} 1 ${H + 1}C3 ${H * 0.7} 0 ${H * 0.4} 2 3z`;
  let s = "", vine = "", lf = "", dots = "";
  for (const yy of [13, H - 11]) { const sg = yy < 40 ? 1 : -1; let d = ""; for (let i = 0; i < 9; i++) { const a = 8 + i * 21, b = i % 2 ? 1 : -1; d += `${i ? "" : `M${a} ${yy}`}q10.5 ${b * 7} 21 0`; lf += lens(a + 8, yy + b * 2.6, a + 15, yy - b * 4.5, 1.8, b); dots += oval(a + 4, yy - b * 3.2, 1.7); } vine += d; s += line(`M5 ${yy + 7.5 * sg}H195`, B, 1.5) + line(`M5 ${yy - 7 * sg}H195`, R, 1.1); }
  s += line(vine, G, 1.2) + fill(lf, G) + fill(dots, R);
  const mh = H - 44, my = 22 + mh, hk = Math.min(mh / 118, 0.64), hy = my - hk * 80 - Math.max(0, mh - 80) * 0.24;
  s += flower({ x: 100, y: my, h: mh * 0.98, w: 0.95, fl: R, fl2: L, st: G, lf: B });
  s += g(rider(mix(R, M.logD, 0.25), mix(R, M.logD, 0.62), B, L, dk), 13, hy, hk) + `<g transform="translate(187 ${rnd(hy)})scale(${R3(-hk)} ${R3(hk)})">${rider(mix(R, M.logD, 0.4), mix(R, M.logD, 0.7), G, L, dk)}</g>`;
  s += daisy(20, 30, 6, R, L) + daisy(180, 30, 6, R, L) + daisy(56, 27, 4.4, B, L) + daisy(144, 27, 4.4, B, L) + flower({ x: 24, y: my + 2, h: Math.max(15, my - hy - hk * 80), fl: B, fl2: L, buds: 0 }) + flower({ x: 70, y: my + 2, h: 13, fl: R, fl2: L, buds: 0 }) + flower({ x: 176, y: my + 2, h: Math.max(15, my - hy - hk * 80), fl: B, fl2: L, buds: 0 }) + flower({ x: 130, y: my + 2, h: 13, fl: R, fl2: L, buds: 0 });
  // folds of old cloth
  const fo = mix(M.hang, M.plasD, 0.55); s += fill(lens(38, 0, 34, H, 3.5, 2) + lens(121, 0, 126, H, 4, -2) + lens(172, 0, 170, H, 3, 1), fo, 0.4) + fill(`M196 0C190 ${H * 0.5} 196 ${H * 0.8} 192 ${H + 4}H204V0z`, fo, 0.7) + fill(lens(60, 4, 57, H - 6, 1.6, 1) + lens(148, 6, 150, H - 10, 1.8, -1), L, 0.5);
  let fr = ""; if (fringe) for (let i = 0; i < 34; i++) fr += lens(3 + i * 5.85, H - 1, 3 + i * 5.85 + jit(i, 1.4), H + 9 + jit(i + 9, 1.5), 1.5, jit(i + 3, 1));
  const top = rod ? cut(quad(-7, -3, 207, 2.5), M.wood, li * 0.8) + cut(oval(-9, 0, 4), M.woodL, li * 0.8) + cut(oval(209, 0, 4), M.woodL, li * 0.8) : "";
  return g(fill(`M8 9H206V${H + 7}H8z`, INK, 0.35) + (fr ? line(fr, INK, li * 0.6) + fill(fr, M.hang) : "") + cut(sheet, M.hang, li, s) + top, x, y, k);
}
// a long low painted strip (over the door)
export function frieze({ x = 0, y = 0, w = 420, h = 90 } = {}) {
  const k = h / 40, W2 = w / k, li = ink(h * 0.05) / k; let s = line(`M0 4H${W2}M0 36H${W2}`, M.hangB, 1.6) + line(`M0 7H${W2}`, M.hangR, 0.8), n = Math.max(1, Math.round(W2 / 52)), dk = mix(M.logD, M.hangB, 0.35);
  for (let i = 0; i < n; i++) { const a = (i + 0.5) * W2 / n; s += flower({ x: a, y: 35, h: 26, fl: M.hangR, fl2: M.hangL, st: M.hangG, lf: M.hangB }); for (const q of [-1, 1]) s += `<g transform="translate(${rnd(a + q * 25)} 13)scale(${R3(-q * 0.2)} .27)">${rider(mix(M.hangR, M.logD, 0.35), mix(M.hangR, M.logD, 0.7), i % 2 ? M.hangG : M.hangB, M.hangL, dk)}</g>`; }
  return g(cut(`M0 1L${W2} 0L${W2 - 1} 40L1 39z`, M.hang, li, s), x, y, k);
}
// ---------------------------------------------------------------- iron
const chainPath = (x, y0, y1, r) => { let d = ""; for (let y = y1, i = 0; y > y0; y -= r * 2.3, i++) d += i % 2 ? `M${rnd(x)} ${rnd(y)}v${rnd(-r * 2.2)}` : oval(x, y - r, r * 0.62, r * 1.25); return d; };
export function pot({ x = 540, y = 960, w = 300, chain = 0, soup = true, e = 0.2, hot = 0.7, legs = true } = {}) {
  const k = w / 100, li = ink(w * 0.022) / k, ry = 50 * e, I = M.iron, IL = M.ironL, D = mix(M.iron, INK, 0.55);
  let b = ""; if (chain > 0) { const top = -46 - chain / k; const d = chainPath(0, top, -50, 3.4); b += line(d, INK, 3.6) + line(d, IL, 1.4); }
  const arch = "M-46-2C-50-34-24-50 0-50S50-34 46-2"; b += line(arch, INK, 4.4 + li) + line(arch, I, 3.2) + line("M-43-14C-42-30-24-46-4-47", IL, 1.1);
  b += cut(oval(0, 0, 50, ry), D, li) + (soup ? clipTo(oval(0, ry * 0.05, 45, ry * 0.84), fill(oval(0, ry * 0.5, 45, ry * 0.86), mix(M.basket, M.clay, 0.35)) + fill(lens(-30, ry * 0.42, 6, ry * 0.12, 1.4, -1) + lens(8, ry * 0.8, 32, ry * 0.5, 1.2, 1), M.basketL) + fill(oval(-12, ry * 0.75, 4, 1.4) + oval(18, ry * 0.4, 3.4, 1.2) + oval(4, ry * 0.95, 3, 1), M.hangR) + fill(oval(24, ry * 0.8, 3, 1.1) + oval(-26, ry * 0.8, 2.6, 1), M.hangG)) : "") + line(`M-46 ${rnd(-ry * 0.2)}A46 ${rnd(ry * 0.86)} 0 0 1 46 ${rnd(-ry * 0.2)}`, INK, li * 0.7);
  const wall = `M-50 0A50 ${rnd(ry)} 0 0 0 50 0L48 7C57 20 55 48 36 62C22 71-22 71-36 62C-55 48-57 20-48 7z`;
  let f = ""; if (legs) f += cut("M-34 56L-40 76L-33 77L-24 62z", D, li) + cut("M34 56L40 76L33 77L24 62z", D, li);
  let inn = fill("M20-4C40 14 34 52 8 72L64 74V-4z", D) + fill("M-45 14C-50 30-46 48-34 57C-40 42-41 26-37 12z", IL) + fill(lens(-31, 14, -30, 40, 1.4, 2), IL, 0.7) + fill(`M-50 1A50 ${rnd(ry)} 0 0 0 50 1V7A50 ${rnd(ry)} 0 0 1-50 7z`, mix(I, IL, 0.45)) + line(`M-48 9A49 ${rnd(ry)} 0 0 0 48 9`, INK, li * 0.7);
  if (hot > 0) inn += fill("M-40 58C-20 72 20 72 40 58C30 80-30 80-40 58z", E.flameO, 0.75 * hot) + fill("M-30 64C-10 71 14 71 30 64C20 78-20 78-30 64z", E.flame, 0.8 * hot) + fill("M-50 34C-48 48-40 56-32 61L-38 66C-52 56-56 44-50 34z", E.rimFire, 0.8 * hot);
  f += cut(wall, I, li, inn);
  for (const s of [-1, 1]) f += cut(oval(47 * s, 1, 3.6, 4.6), I, li * 0.8);
  return { back: g(b, x, y, k), front: g(f, x, y, k), at: { rim: [x, y], foot: [x, y + 72 * k], soup: [x, y + ry * 0.4 * k] } };
}
export function bolt({ x = 540, y = 960, w = 360, u = 1 } = {}) {
  const k = w / 100, li = ink(w * 0.02) / k, I = mix(M.iron, INK, 0.25), IL = M.ironL, dx = lerp(26, 0, clamp(u));
  const plate = (a, h) => cut(`M${a - 5} ${-h}Q${a}-${h + 3} ${a + 5} ${-h}L${a + 4} ${h}Q${a} ${h + 4} ${a - 4} ${h}z`, I, li, fill(lens(a - 3, -h + 1, a - 3, h - 1, 0.8), IL, 0.8));
  const bar = `M${-50 + dx}-3.4L${-46 + dx}-5L${50 + dx}-5L${50 + dx} 5L${-46 + dx} 5L${-50 + dx} 3.4z`;
  let s = plate(-38, 12) + plate(2, 13) + plate(34, 12);
  s += cut(bar, I, li, fill(`M${-52 + dx}-6H${54 + dx}V-1.8C${20 + dx}-2.6 ${-20 + dx}-1.4 ${-52 + dx}-2z`, IL, 0.75) + fill(lens(-30 + dx, 3, 10 + dx, 3, 0.7), INK, 0.6)) + cut(`M${15 + dx} 4L${14 + dx} 18C${12 + dx} 23 ${22 + dx} 23 ${20 + dx} 18L${20 + dx} 4z`, I, li, fill(lens(16 + dx, 6, 15.6 + dx, 18, 0.9), IL));
  for (const a of [-38, 2, 34]) s += cut(`M${a - 4.5}-8Q${a}-10 ${a + 4.5}-8L${a + 4.5} 8Q${a} 10 ${a - 4.5} 8z`, I, li, fill(lens(a - 2.6, -6, a - 2.6, 6, 0.9), IL)) + cut(oval(a, -11.5, 1.5), IL, li * 0.6) + cut(oval(a, 11.5, 1.5), IL, li * 0.6);
  return g(s, x, y, k);
}
export const boltKnob = ({ x, y, w, u = 1 }) => [x + (17 + lerp(26, 0, clamp(u))) * w / 100, y + 14 * w / 100];
// ---------------------------------------------------------------- wood
export function spoon({ from = [300, 300], to = [500, 700], w = 0 } = {}) {
  const dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy) || 1, r = Math.atan2(dy, dx) / D2R, q = w || clamp(L * 0.055, 8, 34), li = ink(q * 0.24), bl = q * 2.5;
  const d = `M0 ${rnd(-q * 0.42)}Q${rnd(-q * 0.5)} 0 0 ${rnd(q * 0.42)}L${rnd(L - bl)} ${rnd(q * 0.34)}C${rnd(L - bl * 0.8)} ${rnd(q * 0.9)} ${rnd(L)} ${rnd(q * 1.35)} ${rnd(L + q * 0.6)} 0C${rnd(L)} ${rnd(-q * 1.35)} ${rnd(L - bl * 0.8)} ${rnd(-q * 0.9)} ${rnd(L - bl)} ${rnd(-q * 0.34)}z`;
  return g(cut(d, M.wood, li, fill(quad(-q, -q * 0.42, L - bl, -q * 0.08), M.woodL) + fill(oval(L - q * 0.55, 0, q * 0.9, q * 0.62), M.woodD) + fill(lens(L - q * 1.2, -q * 0.36, L, -q * 0.36, q * 0.09), M.woodL) + fill(lens(L * 0.2, q * 0.1, L * 0.6, q * 0.12, q * 0.05), M.woodD)), from[0], from[1], 1, r);
}
export function log({ x = 540, y = 960, w = 300, h = 0, r = 0, snow = 0.7, seed = 1, flip = false, birch = false } = {}) {
  const H = h || w * 0.24, a = w / 2, b = H / 2, li = ink(H * 0.09), er = b * (birch ? 0.82 : 0.5); let bark = "", hi = "", sn = "";
  const top = [], N = 7; for (let i = 0; i <= N; i++) top.push([lerp(-a, a - er, i / N), -b + jit(seed + i, b * 0.1)]); const bot = top.map(([px], i) => [px, b + jit(seed + i + 20, b * 0.1)]).reverse();
  const body = P([...top, [a - er, -b], [a, 0], [a - er, b], ...bot, [-a - er * 0.6, b * 0.3], [-a - er * 0.5, -b * 0.5]], true, 1);
  for (let i = 0; i < 9; i++) { const px = lerp(-a, a - er * 2, hash(seed + i * 2.7)), py = jit(seed + i * 4.1, b * 0.72), l = H * (0.16 + 0.3 * hash(seed + i)); bark += lens(px, py - l / 2, px + jit(seed + i * 9, 4), py + l / 2, Math.max(1, H * 0.035), 2); }
  let mk = ""; if (birch) for (let i = 0; i < 7; i++) { const px = lerp(-a * 0.9, a - er * 2.3, (i + 0.2 + 0.6 * hash(seed + i * 3.3)) / 7), py = [-0.35, 0.3, -0.05, 0.55, -0.5, 0.15, 0.45][(i + seed) % 7] * b, l = H * (0.17 + 0.2 * hash(seed + i * 6.1)); mk += lens(px - l, py, px + l, py + jit(seed + i, 3), H * (0.09 + 0.07 * hash(seed + i * 2.9)), 2) + (i % 3 ? "" : lens(px - l * 0.5, py - H * 0.09, px + l * 0.4, py - H * 0.08, H * 0.025, 2)); }
  for (let i = 0; i < 3; i++) hi += lens(lerp(-a, 0, hash(seed + i + 40)), -b * (0.3 + 0.35 * hash(i + seed)), lerp(0, a - er * 2, hash(seed + i + 50)), -b * (0.3 + 0.3 * hash(i + seed + 2)), H * 0.03);
  let s = cut(body, M.birch, li, fill(P([[-a - er, b * 0.35], [0, b * 0.22], [a, b * 0.35], [a, b * 1.3], [-a - er, b * 1.3]]), mix(M.birchD, M.birch, 0.35)) + fill(hi, M.birchL) + fill(bark, M.birchD) + fill(mk, mix(INK, M.birchD, 0.18)));
  s += cut(oval(a - er, 0, er, b * 0.98), birch ? mix(M.woodL, M.birchL, 0.5) : M.woodL, li, birch ? fill(oval(a - er, b * 0.03, er * 0.3, b * 0.28), M.wood) : fill(oval(a - er * 0.9, b * 0.1, er * 0.62, b * 0.64), M.wood) + fill(oval(a - er * 0.9, b * 0.05, er * 0.46, b * 0.48), M.woodL) + fill(oval(a - er * 0.9, b * 0.05, er * 0.2, b * 0.2), M.woodD));
  if (birch) s += line(oval(a - er, 0, er * 0.8, b * 0.78) + oval(a - er, b * 0.02, er * 0.56, b * 0.54) + oval(a - er, b * 0.03, er * 0.32, b * 0.3), M.woodD, Math.max(1.6, H * 0.022)) + line(`M${rnd(a - er * 0.9)} ${rnd(b * 0.05)}L${rnd(a - er * 0.35)} ${rnd(-b * 0.62)}`, M.woodD, Math.max(1.6, H * 0.022));
  if (snow > 0) { const q = [[-a * 0.92, -b * 0.78]]; const n = 8; for (let i = 0; i <= n; i++) q.push([lerp(-a * 0.9, a - er * 2.2, i / n), -b - H * (0.05 + 0.17 * snow * (0.5 + 0.8 * hash(seed + i * 3 + 7))) * Math.sin(Math.PI * clamp((i + 0.5) / (n + 1), 0.12, 0.88))]); q.push([a - er * 2, -b * 0.72]); for (let i = n; i >= 0; i--) q.push([lerp(-a * 0.86, a - er * 2.4, i / n), -b * (0.72 - 0.55 * snow * hash(seed + i * 5 + 3))]); sn = cut(C(q, true, 0.9), E.flake, li * 0.7, fill(P(q.slice(n + 2).map(([px, py]) => [px, py - H * 0.09]).concat([[-a, b], [a, b]])), mix(M.snowL, E.flake, 0.25), 0.9)); }
  return g(s + sn, x, y, flip ? [-1, 1] : 1, r);
}
export function woodArm({ x = 540, y = 960, w = 400, r = 0, snow = 0.8, n = 5, birch = false } = {}) {
  if (birch) return g([[0.06, -0.27, 0.74, -7, 0, 0.5], [-0.03, -0.13, 0.86, 5, 0, 0.3], [0.05, 0.02, 0.98, -5, 0, 0], [-0.03, 0.18, 0.9, 4, 0, 0]].map(([a, b, l, q, f, sn], i) => log({ x: a * w, y: b * w, w: l * w, h: w * 0.2, r: q, snow: sn, seed: 11 + i * 13, flip: !!f, birch })).join(""), x, y, 1, r);
  const S = [[-0.02, -0.21, 0.8, -9, 1], [0.03, -0.08, 0.92, 6, 0], [-0.04, 0.03, 0.98, -13, 0], [0.05, 0.14, 0.9, 3, 1], [-0.02, 0.23, 0.86, -6, 0]]; let s = "";
  S.slice(5 - clamp(n, 1, 5)).forEach(([a, b, l, rr, f], i) => { s += log({ x: a * w, y: b * w, w: l * w, h: w * 0.165, r: rr, snow: snow * (i > 2 ? 0.75 : 1), seed: 11 + i * 13, flip: !!f }); });
  return g(s, x, y, 1, r);
}
const legP = (x0, y0, x1, y1, w0, w1) => `M${rnd(x0 - w0)} ${rnd(y0)}L${rnd(x0 + w0)} ${rnd(y0)}L${rnd(x1 + w1)} ${rnd(y1)}L${rnd(x1 - w1)} ${rnd(y1)}z`;
export function stool({ x = 540, y = 1440, w = 240, h = 0 } = {}) {
  const H = (h || w * 1.05) * 100 / w, k = w / 100, li = ink(w * 0.024) / k, W1 = M.wood, L = M.woodL, D = M.woodD, leg = (a, b, dk) => cut(legP(a, 8, b, H, 5, 6), dk ? D : W1, li, dk ? "" : fill(legP(a + 3, 8, b + 4, H, 3, 4), D) + fill(lens(a - 3, 14, b - 3, H - 6, 0.8), L));
  return g(fill(oval(0, H, 60, 9), INK, 0.35) + leg(-14, -20, 1) + leg(16, 24, 1) + cut(legP(-30, H * 0.55, 34, H * 0.5, 0, 0).replace(/z/, "") + `L34 ${H * 0.5 + 6}L-34 ${H * 0.55 + 6}z`, W1, li) + leg(-33, -44) + leg(33, 44) + cut("M-50 0V8C-46 22 46 22 50 8V0z", D, li, fill(lens(-40, 13, 0, 17, 1), W1)) + cut(oval(0, 0, 50, 13), W1, li, fill("M-50 0C-40-12 10-15 40-7C10-6-20-2-34 9z", L) + line("M-30 5C-10 9 20 8 36 3M-20-3C0-6 16-5 28-2", D, 0.9)), x, y, k);
}
export function chair({ x = 540, y = 1330, w = 420, h = 0 } = {}) {
  const k = w / 100, H = h ? h / k : 74, li = ink(w * 0.017) / k, W1 = M.wood, L = M.woodL, D = M.woodD;
  const post = (s) => cut(`M${43 * s}-2L${41 * s}-112Q${46 * s}-122 ${49 * s}-112L${51 * s}-2z`, W1, li, fill(`M${s > 0 ? 47 : -45}-120L${s > 0 ? 54 : -42}-120V0H${s > 0 ? 47 : -44}z`, D) + fill(lens(43.6 * s, -104, 45 * s, -12, 0.9), L)) + cut(oval(45 * s, -119, 5, 5.6), L, li, fill(oval(47 * s, -116, 4.4, 5), W1));
  let b = fill(oval(4, H, 62, 7), INK, 0.35);
  b += cut(`M-44-104C-30-120-14-112 0-126C14-112 30-120 44-104L44-82C20-88-20-88-44-82z`, W1, li, fill("M-44-104C-30-120-14-112 0-126L0-120C-12-108-28-114-44-98z", L) + flower({ x: 0, y: -86, h: 32, st: L, lf: L, fl: L, fl2: D }) + fill("M-46-86C-20-92 20-92 46-86V-78H-46z", D, 0.8));
  for (const a of [-30, -15, 0, 15, 30]) b += cut(`M${a - 4.4}-86C${a - 6}-60 ${a - 2.5}-50 ${a - 4.4}-26L${a + 4.4}-26C${a + 2.5}-50 ${a + 6}-60 ${a + 4.4}-86z`, mix(W1, D, 0.25), li * 0.8, fill(lens(a - 2.4, -82, a - 2.4, -32, 0.8), L, 0.8));
  b += cut("M-44-30L44-30L44-20L-44-20z", W1, li, fill(quad(-46, -24, 46, -18), D)) + post(-1) + post(1);
  b += cut(`M-38 4L-41 ${H}L-49 ${H}L-49 4z`, W1, li, fill(lens(-46, 8, -46, H, 1), L)) + cut(`M38 4L41 ${H}L49 ${H}L49 4z`, W1, li, fill(quad(44, 0, 52, H), D)) + cut(`M-42 ${H * 0.6}H42V${H * 0.6 + 7}H-42z`, D, li);
  b += cut("M-42-16L42-16L53 0L53 9L-53 9L-53 0z", W1, li, fill("M-54 0H54V12H-54z", D) + fill("M-42-16L36-16L20-9C-10-11-34-8-50-1z", L) + line("M-30-6L-36 0M2-14L2 0M26-10L31 0", D, 0.8));
  const arm = (s) => cut(`M${44 * s}-40L${50 * s}-40L${58 * s}-34C${62 * s}-31 ${60 * s}-26 ${56 * s}-27L${43 * s}-34z`, L, li, fill(`M${44 * s}-35L${60 * s}-29L${58 * s}-22L${42 * s}-30z`, W1)) + cut(`M${51 * s}-28L${57 * s}-27L${55 * s} 4L${49 * s} 4z`, W1, li, fill(quad(s > 0 ? 54 : -52, -30, s > 0 ? 60 : -47, 6), D));
  return { back: g(b, x, y, k), front: g(arm(-1) + arm(1), x, y, k) };
}
export function chairJam({ x = 700, y = 1400, w = 380, u = 1, bench = true } = {}) {
  u = clamp(u); if (u <= 0) return ""; const k = w / 100, li = ink(w * 0.019) / k, W1 = M.wood, L = M.woodL, D = M.woodD, e = 1 - (1 - u) ** 2;
  const bar = (p, w0, c = W1, hi = 1) => { const [a, b] = p, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l * w0, ny = dx / l * w0; return cut(P([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], true, 1), c, li, hi ? fill(lens(a[0] - nx * 0.5, a[1] - ny * 0.5, b[0] - nx * 0.5, b[1] - ny * 0.5, w0 * 0.22), L) + fill(lens(a[0] + nx * 0.6, a[1] + ny * 0.6, b[0] + nx * 0.6, b[1] + ny * 0.6, w0 * 0.3), D) : ""); };
  // the chair leans with its back against the door, tipped on its hind legs
  let c = bar([[30, 60], [22, 4]], 3.6, D, 0) + bar([[-14, 64], [-30, -62]], 3.8) + bar([[26, 58], [12, -68]], 3.8);
  for (const [v, h] of [[0.93, 6], [0.72, 5], [0.51, 5]]) { const a = [lerp(-14, -30, v), lerp(64, -62, v)], b = [lerp(26, 12, v), lerp(58, -68, v)]; c += bar([[a[0] + 2, a[1]], [b[0] - 2, b[1]]], h); }
  c += cut("M-20 14L22 8L46 20L2 30z", W1, li, fill("M-20 14L22 8L30 12L-10 20z", L)) + cut("M2 30L46 20V27L2 37z", D, li) + bar([[4, 34], [-2, 78]], 3.6) + bar([[43, 26], [44, 72]], 3.6) + bar([[1, 56], [44, 50]], 2.4);
  let q = ""; if (bench) q = fill(oval(4, 97, 74, 5), INK, 0.4) + cut("M-58 72L-50 72L-47 97L-57 97z", D, li) + cut("M48 70L57 70L61 96L51 96z", D, li) + cut("M-70 60L64 56L74 66L-66 71z", W1, li, fill("M-70 60L64 56L66 60L-60 65z", L) + line("M-40 66L10 64M22 63L60 62", D, 0.9)) + cut("M-66 71L74 66V74L-66 79z", D, li, fill(lens(-50, 76, 20, 73, 0.9), W1));
  return g(g(c, (1 - e) * 60, (1 - e) * 26, 1, (1 - e) * 24) + (q ? g(q, (1 - clamp(u * 1.5 - 0.5)) * -170, 0) : ""), x, y, k);
}
export function basket({ x = 540, y = 1300, w = 330, logs = 0, r = 0 } = {}) {
  const k = w / 100, li = ink(w * 0.02) / k, B = M.basket, L = M.basketL, D = mix(M.basket, INK, 0.5); let b = "", f = "";
  const arch = "M-38-14C-40-70 40-70 38-14"; b += line(arch, INK, 6 + li) + line(arch, B, 5) + line(arch, L, 1.4); for (let i = 1; i < 14; i++) { const a = Math.PI * (1 - i / 14), px = Math.cos(a) * 36, py = -15 - Math.sin(a) * 41; b += line(lens(px - 2, py - 2.6, px + 2, py + 2.6, 0.5), D, 0.8); }
  b += cut(oval(0, -14, 50, 12), D, li); for (let i = 0; i < logs; i++) b += log({ x: [-14, 16, 0, 8][i], y: [-20, -22, -30, -16][i], w: 66, h: 15, r: [-7, 9, -3, 4][i], snow: 0, seed: 5 + i * 7, flip: i % 2 === 1 });
  const wall = "M-50-14C-50 0-46 26-40 36C-30 44 30 44 40 36C46 26 50 0 50-14C40 1-40 1-50-14z"; let a = fill("M12-10C34 0 34 30 14 46H60V-20z", D, 0.45), l = "", d = "";
  for (let j = 0; j < 7; j++) { const v = j / 6.4, hw = lerp(49, 38, v), yy = lerp(-6, 38, v); for (let i = 0; i < 9; i++) { const p = (i + (j % 2) * 0.5) / 9 * 2 - 1, xx = p * hw, c = 12 * Math.sqrt(Math.max(0, 1 - p * p)) - 4; if (Math.abs(p) > 1) continue; l += lens(xx - 5.4, yy + c - 2, xx + 5.4, yy + c - 2, 2.4, -1.4); d += lens(xx - 5.4, yy + c + 1.7, xx + 5.4, yy + c + 1.7, 0.9, -1.2); } }
  a += fill(d, D) + fill(l, L, 0.85) + fill(l.replace(/M/g, "M"), B, 0.25);
  f += cut(wall, B, li, a); const rim = "M-50-14C-40 3 40 3 50-14"; f += line(rim, INK, 6 + li) + line(rim, B, 5) + line("M-46-11C-34 1 10 1 30-3", L, 1.6); for (let i = 1; i < 12; i++) { const p = i / 12, px = lerp(-48, 48, p), py = -13 + 13 * Math.sin(Math.PI * p) * 0.98; f += line(`M${rnd(px - 2)} ${rnd(py - 2.6)}L${rnd(px + 2)} ${rnd(py + 2.6)}`, D, 0.9); }
  return { back: g(b, x, y, k, r), front: g(f, x, y, k, r) };
}
// ---------------------------------------------------------------- what stands on the table
export function bun({ x = 540, y = 960, w = 120, bite = 0, r = 0 } = {}) {
  const k = w / 100, li = ink(w * 0.045) / k, o = [], N = 30, D = M.bunS; for (let i = 0; i < N; i++) { const a = i / N * TAU, c = Math.cos(a), s = Math.sin(a); o.push([c * 50, s * (s > 0 ? 34 : 42) + 2 + jit(i, 0.7)]); }
  const wh = C(o, true, 1, 1); if (bite <= 0) return g(bunBody(wh, li), x, y, k, r);
  const e = lerp(-50, 2, clamp(bite)), q = o.filter(([a]) => a > e); q.sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0])); const top = q[0], bot = q[q.length - 1], n = 4, bt = []; for (let i = 0; i <= n * 4; i++) { const v = i / (n * 4); bt.push([lerp(bot[0], top[0], v) + 9 * Math.abs(Math.sin(v * n * Math.PI)), lerp(bot[1], top[1], v)]); }
  const d = P([...q, ...bt], true, 1), cr = P([...bt, ...bt.slice().reverse().map(([a, b]) => [a + 10 * Math.sin(Math.PI * clamp((b + 40) / 76)) + 2, b])], true, 1); return g(bunBody(d, li, fill(cr, mix(M.bunL, M.clayL, 0.45)) + line(P(bt, false, 1), D, 1.2)), x, y, k, r);
}
const bunBody = (d, li, more = "") => { let sp = ""; for (let i = 0; i < (li > 6 ? 0 : 14); i++) sp += oval(jit(i * 3.3, 34), -14 + jit(i * 5.7, 18), 0.7 + hash(i) * 0.7); return cut(d, M.bun, li, fill("M-60 8C-30 24 26 22 58-6V60H-60z", M.bunS) + fill("M-42-10C-34-34 0-42 24-32C6-30-18-20-26-2C-32 4-42 2-42-10z", M.bunL) + fill(lens(-18, -24, -4, 4, 1.8, 4) + lens(4, -30, 16, 0, 1.9, 4) + lens(24, -24, 34, -2, 1.5, 3), M.bunS) + fill(lens(-15, -24, -1, 2, 0.8, 4) + lens(7, -29, 19, -2, 0.8, 4), mix(M.bunL, M.clayL, 0.4)) + fill(sp, M.clayL, 0.55) + more); };
export function bowl({ x = 540, y = 1300, w = 260, buns = 4 } = {}) {
  const k = w / 100, li = ink(w * 0.022) / k; let s = fill(oval(6, 1, 46, 5), INK, 0.35) + cut(oval(0, -28, 50, 10), M.woodD, li); const B = [[-20, -36, 0], [21, -37, 1], [0, -44, 2], [-2, -33, 3], [30, -32, 4]]; for (let i = 0; i < Math.min(5, buns); i++) s += bun({ x: B[i][0], y: B[i][1], w: 37, r: B[i][2] * 23 - 20 });
  return g(s + cut("M-50-28C-48-12-34 0-20 1H20C34 0 48-12 50-28C40-16-40-16-50-28z", M.wood, li, fill("M8-24C30-20 34-8 16 4H56V-30z", M.woodD) + fill(lens(-44, -20, -22, -5, 1.6, 2), M.woodL) + line("M-40-13C-20-6 10-5 34-10", M.woodD, 0.8)), x, y, k);
}
export function crock({ x = 540, y = 900, w = 70, h = 90, col = null, ear = true } = {}) {
  const c = col ?? M.brick, k = w / 100, H = h / k, li = ink(w * 0.06) / k, D = mix(c, INK, 0.45), L = mix(c, M.clayL, 0.35);
  return g((ear ? line(`M40 ${-H * 0.72}C62 ${-H * 0.72} 60 ${-H * 0.38} 44 ${-H * 0.36}`, INK, 9 + li) + line(`M40 ${-H * 0.72}C62 ${-H * 0.72} 60 ${-H * 0.38} 44 ${-H * 0.36}`, c, 8) : "") + cut(`M-30 0C-52 ${-H * 0.3} -48 ${-H * 0.62} -32 ${-H * 0.8}L-36 ${-H}H36L32 ${-H * 0.8}C48 ${-H * 0.62} 52 ${-H * 0.3} 30 0z`, c, li, fill(`M8 ${-H}C22 ${-H * 0.6} 24 ${-H * 0.3} 4 4H60V${-H}z`, D) + fill(lens(-34, -H * 0.62, -32, -H * 0.24, 4, 3), L) + line(`M-34 ${-H * 0.8}Q0 ${-H * 0.72} 34 ${-H * 0.8}`, INK, li * 0.8)) + cut(oval(0, -H, 37, 8), D, li * 0.9), x, y, k);
}
export function jug({ x = 540, y = 1300, w = 150, twigs = false } = {}) {
  const k = w / 100, li = ink(w * 0.035) / k; let s = fill(oval(6, 0, 44, 6), INK, 0.35); if (twigs) for (let i = 0; i < 5; i++) { const a = -34 + i * 17 + jit(i, 3), X = a * 1.5 + 8, Y = -190 - 40 * hash(i * 3) + Math.abs(a); s += line(`M${rnd(a * 0.3)}-118Q${rnd(a * 0.7)}-160 ${rnd(X)} ${rnd(Y)}`, M.woodD, 2.6); for (let j = 0; j < 5; j++) { const v = 0.35 + j * 0.16, px = lerp(a * 0.3, X, v), py = lerp(-118, Y, v), q = j % 2 ? 1 : -1; const cz = lens(px, py, px + q * 8, py - 15, 5.4, q); s += line(cz, INK, li * 1.1) + fill(cz, M.linenL); } }
  s += line("M-38-92C-70-94-66-44-42-38", INK, 10 + li) + line("M-38-92C-70-94-66-44-42-38", M.clay, 8);
  s += cut("M-30 0C-56-26-48-72-30-92L-34-116H34L30-92C48-72 56-26 30 0z", M.clay, li, fill("M10-120C26-70 28-30 6 4H60V-120z", M.clayD, 0.75) + fill(lens(-36, -70, -34, -26, 3.4, 3), M.clayL) + flower({ x: 0, y: -14, h: 66, st: M.paintB, lf: M.paintB, fl: M.paintB, fl2: M.clayL }) + line("M-40-90Q0-82 40-90M-36-6Q0 2 36-6", M.paintB, 2.6)) + cut(oval(0, -116, 35, 7), M.clayD, li);
  return g(s, x, y, k);
}
export function candle({ x = 540, y = 1300, h = 150, flick = 1, t = 0, dish = true } = {}) {
  const k = h / 100, li = ink(h * 0.022) / k, n = flick * (0.92 + 0.12 * noise(t * 7, 3)), sw = (noise(t * 3.1, 8) - 0.5) * 9, fh = 34 * n; let s = "";
  if (dish) s += fill(oval(5, 1, 40, 6), INK, 0.35) + line("M26-10C44-14 44 2 28 0", INK, 5 + li) + line("M26-10C44-14 44 2 28 0", M.basket, 4) + cut("M-34-9C-28 2 28 2 34-9z", M.basket, li, fill(lens(-26, -5, 0, -1, 1.6), M.basketL)) + cut(oval(0, -9, 34, 6), M.basketL, li, fill(oval(3, -7, 24, 4), M.basket));
  s += cut("M-11-8L-10-88C-6-92 6-92 10-88L11-8C6-4-6-4-11-8z", M.linenL, li, fill("M3-94H14V-2H1C5-30 1-60 3-94z", M.linenS) + fill("M-11-88C-4-84-6-66-3-62C0-66-1-80 4-84L10-88L0-94z", "#ffffff", 0.7)) + cut("M-11-80C-15-70-15-60-12-54C-9-58-9-70-8-78z", M.linenL, li * 0.7) + line("M0-90V-98", INK, 2);
  if (flick > 0.03) { const f = (z, c) => fill(`M${rnd(-7.5 * z)}-98C${rnd(-9 * z)} ${rnd(-98 - fh * 0.42 * z)} ${rnd(sw * 0.4 - 1)} ${rnd(-98 - fh * 0.6 * z)} ${rnd(sw * z)} ${rnd(-98 - fh * z)}C${rnd(sw * 0.5 + 3)} ${rnd(-98 - fh * 0.6 * z)} ${rnd(9.5 * z)} ${rnd(-98 - fh * 0.4 * z)} ${rnd(7.5 * z)}-98C${rnd(5 * z)}-93 ${rnd(-5 * z)}-93 ${rnd(-7.5 * z)}-98z`, c); s += f(1, E.flameO) + f(0.82, E.flame) + f(0.5, E.flameL); }
  return { svg: g(s, x, y, k), light: glow(x, y - 115 * k, h * 1.5, h * 1.4, E.pool, 0.42 * n), at: { flame: [x, y - 115 * k], foot: [x, y] } };
}
export function table({ x = 640, y = 1330, w = 600, h = 520, things = "all", flick = 1, t = 0, dy = 0.17, cloth = true } = {}) {
  const li = ink(w * 0.013), a = w / 2, D0 = w * dy, T = w * 0.06, W1 = M.wood, L = M.woodL, D = M.woodD, lw = w * 0.055; let b = fill(oval(0, h, a * 1.05, w * 0.05), INK, 0.35);
  const leg = (px, y1, c, d) => cut(P([[px - lw, T], [px + lw, T], [px + lw * 0.86, y1], [px - lw * 0.86, y1]]), c, li, d ? "" : fill(quad(px + lw * 0.25, 0, px + lw * 2, y1), D) + fill(lens(px - lw * 0.5, T * 2, px - lw * 0.5, y1 - 20, lw * 0.09), L) + line(`M${rnd(px)} ${rnd(T * 3)}V${rnd(y1 * 0.6)}`, D, 2));
  b += leg(-a * 0.7, h * 0.8, D, 1) + leg(a * 0.7, h * 0.8, D, 1) + cut(P([[-a * 0.88, T], [a * 0.88, T], [a * 0.86, T * 2.6], [-a * 0.86, T * 2.6]]), mix(W1, D, 0.5), li, fill(quad(-a, T, a, T * 1.45), INK, 0.4)) + leg(-a * 0.84, h, W1) + leg(a * 0.84, h, W1);
  const top = [[-a * 0.86, -D0], [a * 0.86, -D0], [a, 0], [-a, 0]]; let bo = "", li2 = "", gr = "";
  for (let i = 1; i < 4; i++) { const v = i / 4, yy = -D0 + D0 * v * (0.8 + 0.2 * v), e = lerp(0.86, 1, v); bo += lens(-a * e, yy, a * e, yy + jit(i, 2), 2.4, 1); }
  for (let i = 0; i < 16; i++) { const v = hash(i * 3.3), xx = jit(i * 7.1, a * 0.8), l = w * (0.06 + 0.12 * hash(i)); if (i % 3) gr += lens(xx, -D0 * v, xx + l, -D0 * v + jit(i, 2), 1.3); else li2 += lens(xx, -D0 * v, xx + l * 1.4, -D0 * v, 2); }
  b += cut(P(top), W1, li, fill(P([[-a * 0.86, -D0], [a * 0.3, -D0], [a * 0.05, 0], [-a, 0]]), mix(W1, L, 0.45)) + fill(li2, L) + fill(gr, D) + fill(bo, INK, 0.75)) + cut(P([[-a, 0], [a, 0], [a, T], [-a, T]]), D, li, fill(quad(-a, 0, a * 0.2, T * 0.42), W1) + fill(lens(-a * 0.7, T * 0.7, a * 0.2, T * 0.68, 1.6), INK, 0.6));
  let f = "", lt = ""; const at = { edge: y, bowl: null, candle: null };
  if (cloth && things) { const c0 = things === "morning" ? -0.1 : 0.02, cw = 0.2, q = [[(c0 - cw * 0.86) * w, -D0], [(c0 + cw * 0.86) * w, -D0], [(c0 + cw) * w, 0], [(c0 + cw) * w, T * 2.9], [(c0 - cw) * w, T * 3.05], [(c0 - cw) * w, 0]]; let st = "", fr = ""; for (const s of [-1, 1]) for (const z of [0.72, 0.8, 0.88]) st += `M${rnd((c0 + s * cw * z * 0.86) * w)} ${rnd(-D0)}L${rnd((c0 + s * cw * z) * w)} 0V${rnd(T * 3)}`; for (let i = 0; i < 18; i++) { const px = lerp(c0 - cw, c0 + cw, (i + 0.5) / 18) * w; fr += lens(px, T * 2.9, px + jit(i, 3), T * 3.75 + jit(i + 4, 3), 2.6); }
    f += line(fr, INK, 2) + fill(fr, M.linen) + cut(P(q), M.linen, li * 0.8, fill(P([[(c0 - cw) * w, 0], [(c0 + cw) * w, 0], [(c0 + cw) * w, T * 4], [(c0 - cw) * w, T * 4]]), M.linenS, 0.55) + line(st, M.hangR, w * 0.006) + line(`M${rnd((c0 - cw) * w)} ${rnd(T * 2.35)}H${rnd((c0 + cw) * w)}M${rnd((c0 - cw) * w)} ${rnd(T * 2.6)}H${rnd((c0 + cw) * w)}`, M.hangB, w * 0.006) + flower({ x: c0 * w, y: T * 2.2, h: T * 1.9, fl: M.hangR, st: M.hangB, lf: M.hangB, fl2: M.linenL })); }
  if (things === "all" || things === "candle") { const cn = candle({ x: x + w * 0.02, y: y - D0 * 0.42, h: w * 0.2, flick, t }); f += g(jug({ x: -w * 0.27, y: -D0 * 0.5, w: w * 0.145 }) + (things === "all" ? bowl({ x: w * 0.27, y: -D0 * 0.22, w: w * 0.32 }) : "")); f = g(f, x, y) + cn.svg; lt = cn.light; at.candle = cn.at.flame; at.bowl = [x + w * 0.27, y - D0 * 0.22 - w * 0.11, w * 0.32]; }
  else if (things === "morning") { f += jug({ x: -w * 0.06, y: -D0 * 0.45, w: w * 0.21, twigs: true }) + bowl({ x: w * 0.27, y: -D0 * 0.5, w: w * 0.24, buns: 0 }); f = g(f, x, y); }
  else f = g(f, x, y);
  return { back: g(b, x, y), front: f, light: lt, at };
}
// ---------------------------------------------------------------- cloth
export function ribbonBow({ x = 540, y = 960, w = 140, r = 0, u = 1, t = 0, tails = 1, col = null } = {}) {
  const k = w / 100, li = ink(w * 0.032) / k, c = col ?? M.RED, L = col ? mix(col, "#ffffff", 0.3) : M.redL, D = col ? mix(col, INK, 0.45) : M.redS, z = lerp(0.72, 1, clamp(u)), a = lerp(14, 0, clamp(u)), s1 = Math.sin(t * 2.1) * 3, s2 = Math.sin(t * 1.7 + 1) * 3;
  const tail = (s, dx) => cut(`M${3 * s} 4C${10 * s} 20 ${8 * s + dx} 36 ${19 * s + dx} ${62 * tails}L${26 * s + dx} ${54 * tails}L${36 * s + dx} ${60 * tails}C${28 * s + dx} 38 ${22 * s} 18 ${9 * s}-1z`, c, li, fill(`M${6 * s} 6C${14 * s} 24 ${14 * s + dx} 40 ${23 * s + dx} ${66 * tails}L${13 * s + dx} ${70 * tails}L0 10z`, D, 0.9) + fill(lens(12 * s, 10, 26 * s + dx, 48 * tails, 1.4, -2 * s), L));
  const loop = (s) => cut(`M${4 * s}-5C${16 * s} ${-26 + a} ${40 * s * z} ${-32 + a} ${48 * s * z} ${-23 + a}C${54 * s * z} ${-12 + a} ${50 * s * z} ${14 + a} ${43 * s * z} ${19 + a}C${32 * s * z} ${20 + a} ${14 * s} 10 ${4 * s} 6z`, c, li, fill(`M${2 * s} 0C${20 * s}-4 ${34 * s * z} ${-8 + a} ${44 * s * z} ${-12 + a}C${46 * s * z} ${2 + a} ${40 * s * z} ${10 + a} ${34 * s * z} ${11 + a}C${22 * s} 8 ${12 * s} 4 ${2 * s} 0z`, D) + fill(lens(12 * s, -14, 40 * s * z, -23 + a, 1.8, -3 * s), L));
  return g(tail(-1, s1) + tail(1, s2) + loop(-1) + loop(1) + cut("M-9-8C-4-12 5-12 9-8C12-2 12 5 8 9C3 12-4 12-8 9C-12 4-12-3-9-8z", c, li, fill("M2-12C6-4 6 4 1 12H16V-12z", D) + fill(lens(-5, -6, -5, 5, 1.4), L)), x, y, k, r);
}
export function gownFolded({ x = 540, y = 960, w = 330, r = 0 } = {}) {
  const k = w / 100, li = ink(w * 0.02) / k, c = M.gown, L = M.gownL, D = M.gownS; let d = "";
  // two sleeves folded behind, the body in three layers, collar at the left, the embroidered hem folded to the front
  for (let i = 0; i < 6; i++) { const a = -38 + i * 15.4, yy = 21 + 1.6 * Math.sin((i + 0.6) / 6 * Math.PI); d += lens(a, yy, a, yy - 11, 0.9) + lens(a, yy - 3, a - 5, yy - 8, 1.4, 1.4) + lens(a, yy - 3, a + 5, yy - 8, 1.4, -1.4) + lens(a, yy - 8, a, yy - 13.5, 1.8) + oval(a + 7.7, yy - 3, 0.9); }
  const layer = (y0, y1, dx) => cut(`M${-49 + dx} ${y0}C-20 ${y0 + 2} 22 ${y0 + 3} ${49 + dx} ${y0 - 1}C${54 + dx} ${lerp(y0, y1, 0.4)} ${54 + dx} ${lerp(y0, y1, 0.8)} ${49 + dx} ${y1}C20 ${y1 + 3}-22 ${y1 + 2} ${-49 + dx} ${y1}C${-53 + dx} ${lerp(y0, y1, 0.8)} ${-53 + dx} ${lerp(y0, y1, 0.4)} ${-49 + dx} ${y0}z`, c, li, fill(quad(-60, lerp(y0, y1, 0.55), 60, y1 + 6), D, 0.75) + fill(lens(-44 + dx, y0 + 2.6, 10, y0 + 4, 1, 1), L));
  return g(layer(27, 36, 1) + layer(19, 29, -1) + cut("M-47-17C-22-23 24-23 46-18C52-12 53 14 51 23C20 28-20 27-51 23C-54 12-52-10-47-17z", c, li, fill("M-50-4C-20-1 20-2 52-7V3C20 8-20 9-52 6z", D, 0.5) + fill(lens(-40, -14, 30, -17, 1.6, -2), L) + line("M-52 4.5C-20 8 20 8 52 2.5M-52 25C-20 29 20 29 52 24", M.RED, 1.3) + fill(d, M.RED) + fill(lens(-30, -20, -36, 0, 1, 2) + lens(12, -20, 16, -2, 1, -2), D))
    + cut("M-30-19C-24-29-6-31 6-28C14-26 18-22 16-17C2-11-18-11-30-19z", L, li, fill("M-22-19C-16-25-2-26 8-22C2-16-14-15-22-19z", D) + line("M-8-14.4L-6-8", INK, li * 0.7)) + cut("M18-22C30-27 44-24 50-14C44-9 32-9 26-12C22-15 19-18 18-22z", L, li, fill("M26-14C36-16 44-16 50-14V-6H26z", D, 0.7) + line("M44-22L46-10", M.RED, 1.2)), x, y, k, r);
}
export function herbs({ x = 540, y = 200, h = 160, seed = 1, col = null } = {}) {
  const k = h / 100, li = 2 / k, c = col ?? mix(M.hangG, M.woodD, 0.3), L = mix(c, M.hangL, 0.35), D = mix(c, INK, 0.45); let st = "", a = "", b = "", d = "";
  for (let i = 0; i < 9; i++) { const q = -24 + i * 6 + jit(seed + i, 2), l = 78 + 20 * hash(seed + i * 3); st += lens(q * 0.12, 8, q, l, 0.8, q * 0.12); for (let j = 0; j < 6; j++) { const v = 0.42 + j * 0.11, px = lerp(q * 0.12, q, v) + q * 0.1, py = lerp(8, l, v), s = j % 2 ? 1 : -1, z = lens(px, py, px + s * (6 + 4 * hash(i + j)), py + 9, 2.6, s); if ((i + j) % 3 === 0) b += z; else if ((i + j) % 3 === 1) a += z; else d += z; } }
  return g(line("M0-14V6", M.basketL, 2) + line(st + a + b + d, INK, li) + fill(st, D) + fill(d, D) + fill(a, c) + fill(b, L) + cut("M-5 6H5L6 15H-6z", M.basket, li), x, y, k);
}
export function shoes({ x = 540, y = 1500, w = 130 } = {}) {
  const k = w / 100, li = ink(w * 0.035) / k, one = (dx, dy) => g(cut("M-22-22C-24-10-22 0-18 1H26C36 0 36-10 24-13C14-15 8-18 4-26C-4-29-16-28-22-22z", M.shoe, li, fill("M-24-8C0-4 20-4 36-7V6H-24z", mix(M.shoe, INK, 0.45)) + fill(lens(8, -14, 25, -10, 1.4, -1), M.shoeL)) + cut(oval(-9, -25, 13, 4.2), mix(M.shoe, INK, 0.6), li) + line("M4-18L12-12M0-14L8-9", M.basketL, 1.6), dx, dy);
  return g(fill(oval(4, 1, 56, 6), INK, 0.35) + one(-20, -6) + one(18, 2), x, y, k);
}
// ---------------------------------------------------------------- what moves
export function steam({ x = 540, y = 900, h = 300, w = 120, t = 0, a = 0.5, n = 4 } = {}) {
  let s = ""; const col = mix(M.linenL, M.snowL, 0.3); for (let i = 0; i < n; i++) { const c = t / 3.4 + i / n, ph = c % 1, k = Math.floor(c), al = Math.sin(Math.PI * ph) ** 0.8, x0 = x + jit(i * 3.1 + k * 1.7, w * 0.36), A = [], Z = [], N = 12, W0 = w * (0.05 + 0.07 * ph); for (let j = 0; j <= N; j++) { const v = j / N, yy = y - h * (ph * 0.5 + v * 0.5), xx = x0 + Math.sin(v * 5.2 + i * 2.1 - t * 0.9) * w * 0.13 * (0.25 + v), q = W0 * Math.sin(Math.PI * Math.pow(v, 0.7)) + 0.4; A.push([xx - q, yy]); Z.push([xx + q, yy]); } s += fill(C([...A, ...Z.reverse()], true, 0.9), col, a * al * 0.55); } return s;
}
export function dust({ x = 540, y = 600, w = 300, h = 400, t = 0, u = 0.5, n = 26, seed = 1, col = null } = {}) { if (u <= 0 || u >= 1) return ""; let s = ""; for (let i = 0; i < n; i++) { const r = hash(seed + i * 3.7), v = clamp(u * 1.5 - r * 0.5); if (v <= 0 || v >= 1) continue; const q = 2 + 4 * hash(seed + i * 9.1); s += oval(x + jit(seed + i * 1.9, w / 2) + Math.sin(u * 9 + i) * 7, y + h * v * v * (0.6 + 0.5 * hash(seed + i * 5.3)), q * (1 - v * 0.5)); } return fill(s, col ?? E.flake, 0.85 * Math.min(1, (1 - u) * 3)); }
export function embers({ x = 540, y = 900, w = 200, h = 300, t = 0, n = 10, a = 1, seed = 1 } = {}) { let s = "", l = ""; for (let i = 0; i < n; i++) { const L = 1.6 + 1.4 * hash(seed + i), c = t / L + hash(seed + i * 7.7), ph = c % 1, k = Math.floor(c), px = x + jit(seed + i * 3.1 + k * 1.3, w / 2) + Math.sin(ph * 7 + i) * w * 0.07, py = y - h * ph * (0.6 + 0.4 * hash(i + k)), q = 3.4 * (1 - ph) * Math.min(1, ph * 9); if (i % 3) s += oval(px, py, q); else l += oval(px, py, q * 1.1); } return fill(s, E.emberL, a) + fill(l, E.flameL, a); }
export function flames({ x = 540, y = 1200, w = 300, h = 300, t = 0, fire = 1, logs = true, seed = 1 } = {}) {
  const F = clamp(fire, 0, 1.2), k = w / 100, n = 9, li = ink(w * 0.016) / k; let b = "";
  if (logs) { const lg = (x0, y0, x1, y1, q) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l * q, ny = dx / l * q; return cut(P([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 + dx / l * 2, y1], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny], [x0 - dx / l * 2, y0]], true, 1), mix(M.woodD, INK, 0.45), li, fill(lens(x0 + dx * 0.15, y0 - ny * 0.7, x0 + dx * 0.8, y1 - dy * 0.2 - ny * 0.7, q * 0.32), E.ember) + fill(lens(x0 + dx * 0.3, y0 + dy * 0.3 - ny * 0.6, x0 + dx * 0.6, y0 + dy * 0.6 - ny * 0.6, q * 0.16), E.emberL)); };
    let em = "", el = ""; for (let i = 0; i < 26; i++) { const q = 1.6 + 2.4 * hash(seed + i * 3), px = jit(seed + i * 1.7, 48), py = 1 - 5 * hash(seed + i * 2.9); const gl = clamp((noise(t * 1.4 + i, i) - 0.42) * 4); em += oval(px, py, q, q * 0.7); if (gl > 0.02) el += oval(px, py, q * gl, q * 0.7 * gl); }
    b = cut("M-56 3C-40-8-20-10 0-9S44-9 57 3z", mix(M.soot, INK, 0.4), li, fill(em, E.ember) + fill(el, E.emberL)) + lg(-44, -4, 20, -13, 5.4) + lg(46, -3, -16, -14, 5) + lg(-26, -14, 32, -18, 4.4); }
  const lay = [["", 1, E.flameO], ["", 0.78, E.flame], ["", 0.46, E.flameL]], Hh = h / k; let fl = "";
  for (let i = 0; i < n; i++) { const rk = [0.02, 0.3, 0.14, 0.5, 0.24, 0.62, 0.4, 0.75, 0.56][i], on = clamp((F - 0.1 - rk * 0.75) / 0.3); if (on <= 0) continue; const px = [0, -26, 20, -40, -12, 40, 31, -33, 9][i], sz = [1, 0.72, 0.86, 0.42, 0.9, 0.46, 0.62, 0.55, 0.78][i], H0 = Hh * sz * on * (0.35 + 0.65 * Math.min(1, F)) * (0.78 + 0.34 * noise(t * 3.3 + i * 5, seed + i)), wd = 13 * (0.7 + 0.4 * sz) * (0.5 + 0.5 * on), sw = (noise(t * 2.2 + i * 3, i + 20) - 0.5) * 24 + px * -0.12, s2 = (noise(t * 2.9 + i * 2, i + 40) - 0.5) * 14;
    for (const L of lay) { const z = L[1], a = wd * z, hh = H0 * (0.12 + 0.88 * z), y0 = -9; L[0] += `M${rnd(px - a)} ${y0}C${rnd(px - a * 1.5 + s2 * 0.3)} ${rnd(y0 - hh * 0.34)} ${rnd(px + a * 0.35 + s2)} ${rnd(y0 - hh * 0.55)} ${rnd(px + sw * z)} ${rnd(y0 - hh)}C${rnd(px + a * 0.9 + s2)} ${rnd(y0 - hh * 0.66)} ${rnd(px + a * 0.5 + s2 * 0.4)} ${rnd(y0 - hh * 0.46)} ${rnd(px + a * 1.05)} ${rnd(y0 - hh * 0.3)}C${rnd(px + a * 1.4)} ${rnd(y0 - hh * 0.14)} ${rnd(px + a)} ${y0} ${rnd(px + a * 0.8)} ${y0 + 3}H${rnd(px - a * 0.8)}z`; } }
  // small torn-off tongues
  if (F > 0.45) for (let i = 0; i < 4; i++) { const c = t * 0.9 + i * 0.27, ph = c % 1, px = jit(i * 3 + Math.floor(c), 26), py = -Hh * (0.62 + 0.42 * ph) * F, q = 5 * Math.sin(Math.PI * ph) * clamp((F - 0.45) * 4); lay[1][0] += lens(px, py + q * 1.6, px + jit(i, 4), py - q * 1.6, q * 0.7, 2); }
  fl = lay.map(([d, , c]) => fill(d, c)).join("");
  return g(b + fl, x, y, k);
}

// The coin game: THE PAPER DOORS WITH A LAMP BEHIND THEM (shots 44-48, creative director, 25 Dec 2026). The same doors as in every MIO view: the two outer ones are the room's own (lattice 4 x 7, torn pane with the paper flower);
// between them, where the dark gap is in the rest of the film, stands the middle pair of the same doors. Unlit it is nearly as dark as the gap; the lamp shows it.
// ============================== USAGE ==============================
//   const D = doors("MIO" | "MIOWIDE" | "MIONEAR", { t, lamp 0..1, sick 0..1 (the lamp turns from warm to dirty), shadow: svg (from legend-ko-door-shadow.mjs, clipped to the paper here), hole: [[x, h], ..] | null (metres: torn open), inside (svg seen in the hole), shake px, wash 0..1 })
//      -> { svg }     goes straight after R.back, before the people.       paint(view, { lamp, sick }) -> { defs, url }: the glowing paper as a fill (for holes in a shadow)
//   Metres: x 0 = the middle of the wall, h = height over the mats. KR.wallAt(view).X(x, h) -> screen. Pure in the numbers.
// ===================================================================
import * as KL from "./legend-ko-look.mjs";
import * as KR from "./legend-ko-room.mjs";
import * as KT from "./legend-ko-props.mjs";
import { P, C, fill, line, clip, grad, wood, face, seg, rr } from "./legend-ko-props.mjs";
const { M, E, INK, mix, lerp, clamp, hash } = KL;
export const PANE = { top: 1.745, foot: 0.45, ch: 0.185, rows: 7 };
const HB = 0.0135;
// [x0 of the panes, x1, columns, own?]   own = the middle pair, drawn here from top to foot: one whole door, the other half behind its neighbour, so no post stands in the middle
const PART = -0.3, STILE = 0.032;
export const PANELS = [[-1.456, -0.664, 4, 0], [-0.606, PART - STILE, 1.4, 1], [PART + STILE, 0.606, 4, 1], [0.664, 1.456, 4, 0]];
export const LAMP = [0.03, 1.2];
export function paint(view, { sick = 0 } = {}) {
  const K = KR.wallAt(view), c = K.X(...LAMP), r = 1.75 * K.s, a = [mix(E.flameC, E.flameL, 0.35), mix(E.flameL, E.rimWarm, 0.35), mix(E.pool, E.flameL, 0.2), mix(E.pool, M.gate, 0.42)], b = [mix(E.flameC, E.flameL, 0.45), mix(E.flameL, E.pool, 0.34), mix(E.pool, M.gate, 0.22), mix(M.gate, E.pool, 0.18)];
  const [d, u] = grad("r", [c[0], c[1], r, r], [0, 0.24, 0.55, 1].map((o, i) => [o, mix(a[i], b[i], sick)])); return { defs: d, url: u };
}
export function doors(view, o = {}) {
  const K = KR.wallAt(view), { X, s: S, lw } = K, { t = 0, lamp = 0, sick = 0, hole = null, shake = 0 } = o, { top, foot, ch, rows } = PANE, bw = HB * S, pt = paint(view, { sick });
  const box = (x0, h1, x1, h0) => P([X(x0, h1), X(x1, h1), X(x1, h0), X(x0, h0)]), seen = PANELS.filter(([a, b]) => X(b, 1)[0] > -130 && X(a, 1)[0] < 1210);
  const region = seen.map(([a, b]) => box(a, top, b, foot)).join("");
  // the paper: every pane its own tone, a hard darker corner from the lattice, fibres
  let tone = "", tone2 = "", cor = "", fib = "", vb = "", hb = "", vo = "", ho = ""; for (const [a, b, n, own] of seen) { const cw = n % 1 ? 0.2 : (b - a) / n, x0 = n % 1 ? b - 2 * cw : a; for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { const x = x0 + i * cw, h = top - j * ch, q = hash(i * 7 + j * 13 + Math.round(a * 50)), p0 = X(x, h), W0 = cw * S, H0 = ch * S; if (q < 0.3) tone += box(x, h, x + cw, h - ch); else if (q > 0.76) tone2 += box(x, h, x + cw, h - ch);
      cor += P([p0, [p0[0] + W0, p0[1]], [p0[0] + W0, p0[1] + H0 * 0.07], [p0[0] + W0 * 0.12, p0[1] + H0 * 0.12], [p0[0] + W0 * 0.08, p0[1] + H0], [p0[0], p0[1] + H0]]); for (let k = 0; k < 3; k++) fib += `M${KT.rnd(p0[0] + W0 * (0.2 + 0.6 * hash(q + k * 3)))} ${KT.rnd(p0[1] + H0 * (0.2 + 0.6 * hash(q * 9 + k)))}q${KT.rnd(9 * hash(k + q) - 4)} 7 ${KT.rnd(16 * hash(q + k * 5) - 8)} ${KT.rnd(16 * hash(q * 3 + k) - 6)}`; }
    let v = "", w = ""; for (let i = 1; i < n; i++) v += seg(X(x0 + i * cw, top), X(x0 + i * cw, foot)); for (let j = 1; j < rows; j++) w += seg(X(a, top - j * ch), X(b, top - j * ch)); if (own) { vo += v; ho += w; } else { vb += v; hb += w; } }
  const wood0 = mix(M.latD, INK, 0.35), woodL = mix(M.lat, E.rimWarm, 0.12 + 0.2 * lamp);
  const lat = (v, h, a) => line(v + h, INK, bw + lw * 0.9, a) + line(v + h, wood0, bw * 0.9, a) + (a > 0.3 ? `<g transform="translate(${KT.r2(-bw * 0.24)} ${KT.r2(bw * 0.26)})">${line(h + v, woodL, bw * 0.24, 0.6 * a)}</g>` : "");
  const lit = lamp > 0.004 ? `<g opacity="${KT.r2(lamp)}">` + pt.defs + fill(region, pt.url) + clip(region, fill(tone, M.tabD, 0.1) + fill(tone2, E.flameC, 0.16) + fill(cor, M.tabD, 0.16) + line(fib, M.canD, 1.8, 0.4)) + "</g>" : "";
  // the shadow on the paper; the lamp stands low behind her: the paper gets paler again towards the foot, so that a dark head in front of it stays readable
  const wa = (o.wash ?? 1) * 0.66, [wd, wu] = grad("l", [0, X(0, 1.12)[1], 0, X(0, 0.62)[1]], [[0, E.rimWarm, 0], [1, mix(E.rimWarm, E.pool, 0.4 + 0.5 * sick), wa]]), sh = o.shadow && lamp > 0.004 ? `<g opacity="${KT.r2(clamp(lamp * 1.15))}">${clip(region, o.shadow + wd + fill(region, wu))}</g>` : "";
  // the torn pane of the right door with its paper flower: against the light only its shape
  const rp = seen.find(([a, , , own]) => !own && a > 0), fl = rp && lamp > 0.05 ? (() => { const c = X(0.61 + 0.054 + 0.198 * 0.52, top - ch * 2.45), r = S * 0.064; return `<g opacity="${KT.r2(lamp)}">` + KT.flowerPatch({ x: c[0] - r * 0.12, y: c[1] - r * 0.16, r: r * 0.98, w: lw * 0.7, c: mix(E.pool, M.gate, 0.5), d: mix(M.gate, INK, 0.4) }) + "</g>"; })() : "";
  // the middle pair itself: paper that is nearly dark, stiles, rails, the wooden foot
  const own = seen.filter((q) => q[3]); let mid = "", fr = ""; if (own.length) { const reg = own.map(([a, b]) => box(a, top, b, foot)).join(""), fo = own.map(([a, b]) => face([X(a - 0.02, foot - 0.03), X(b + 0.02, foot - 0.03), X(b + 0.02, 0.03), X(a - 0.02, 0.03)])); mid = fill(reg, mix(E.hole, M.paneD, 0.52), 0.8) + fill(own.map(([a, b]) => P([X(a, top), X(b, top), X(b, top - 0.12), X(a, top - 0.2)])).join(""), E.hole, 0.35);
    const fw = mix(mix(M.beam, INK, 0.45), E.rimWarm, 0.06 * lamp), bar = (x0, h1, x1, h0) => { const d = box(x0, h1, x1, h0); return line(d, INK, lw * 1.5) + fill(d, mix(mix(M.lat, M.beam, 0.5), INK, 0.34)) + line(seg(X(x0, h0), X(x1, h0)), woodL, lw * 0.5, 0.5); };
    fr = fo.map((f, i) => line(f.d, INK, lw * 1.4) + fill(f.d, fw) + clip(f.d, wood(f, { dir: "v", n: 40, w: 2.4, seed: 41 + i, len: 0.45, tone: 0, c: fw, d: INK, l: mix(M.beam, M.beamL, 0.4), a: 0.6 }))).join("") + bar(-0.61, foot + 0.012, 0.61, foot - 0.045) + bar(-0.61, 1.8, 0.61, top) + bar(-0.61, 0.07, 0.61, 0.0) + bar(PART - STILE, 1.8, PART, 0.0) + bar(PART, 1.8, PART + STILE, 0.0);
    fr += [-1, 1].map((g) => { const p = X(PART + 0.016 * g, 0.86); return line(rr(p[0] - S * 0.008, p[1] - S * 0.035, p[0] + S * 0.008, p[1] + S * 0.035, 3), M.iron, 2.4); }).join(""); }
  const body = mid + lit + sh + lat(vb, hb, lamp) + fl + lat(vo, ho, lerp(0.62, 1, lamp)) + fr, sk = shake ? `<g transform="translate(${KT.r2(shake)} 0)">${body}</g>` : body;
  if (!hole) return { svg: sk };
  const id = KL.uid("dh"), hd = P(hole.map(([x, h]) => X(x, h)));
  return { svg: `<clipPath id="${id}"><path d="M-300 -300H1400V2300H-300Z${hd}" clip-rule="evenodd"/></clipPath>` + fill(hd, E.hole) + clip(hd, o.inside ?? "") + `<g clip-path="url(#${id})">${sk}</g>`, hd };
}
// light that comes through the paper into the room: on the wall, the floor, the air. After doors(), before the people
export function spill(view, a, sick = 0) {
  if (a < 0.01) return ""; const K = KR.wallAt(view), c = K.X(LAMP[0], 1.0), f = K.X(0, 0), S = K.s, q = (x, y, rx, ry, col, op) => { const [d, u] = grad("r", [x, y, rx, ry], [[0, col, op], [0.5, col, op * 0.5], [1, col, 0]]); return d + `<ellipse cx="${KT.r2(x)}" cy="${KT.r2(y)}" rx="${KT.r2(rx)}" ry="${KT.r2(ry)}" fill="${u}" style="mix-blend-mode:screen"/>`; }, col = mix(E.pool, M.gate, 0.25 * sick);
  return q(c[0], c[1], 2.0 * S, 1.45 * S, col, 0.34 * a) + q(f[0], f[1] + 0.22 * S, 1.5 * S, 0.42 * S, E.rimWarm, 0.42 * a);
}

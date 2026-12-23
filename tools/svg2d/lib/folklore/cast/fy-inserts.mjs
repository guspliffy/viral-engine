// The ladle (Funayurei): THE FIELD OF HANDS (34, 35) + THE CLOSE PICTURES of the hands (4b, 5, 16-18, 20, 23, 32). Designer H, 23 Dec 2026.
// ============================== USAGE ==============================
//   import { field, cordInsert, overHand, palms, give, crush, cordOnLadle } from "./fy-inserts.mjs";      FY.resetIds() + FY.mood() first; every function is pure in (t, st), t = seconds after the shot's start
//   field(t, { wave 0..1, clear: { x, w } (the girl's place), fill 0..1 (35: the hands of her lane come up out of the water), sway }) -> svg     mood "dawn". Draw it over the sea, under the girl. wave = one small wave from the fog to the beach: 0 none, 0.5 it stands over the front rows, 1 gone; the hands are still there
//   every close picture returns { back (its own set: black water / cloth / sand + lamp glow), front (hands, things), svg = both, at }. Whole frame 1080x1920; put FY.grade() + vignette + grain on top as always. Times run by themselves (t = 0 at the CUT); the st values override them
//   cordInsert(t)                      4b   mood "lamp"   her fist tightens round the handle at 0.5 s, the cord's ends swing.   at { wrist, cord }
//   overHand(t, { u 0..1, rim, bg: false (only the hand: draw her back yourself, then .front) })    5   mood "sea"   his open hand rises 30 px in 1.5 s and stops (FP.VIEWS.OVER).   at = the hand's
//   palms(t, { shot: 16 | 17 | 18, rise, turn, settle, close (all 0..1), nami: false })     mood "lamp"   16 his hand rises 0.1-1.05 s, hers comes up beside it at 0.35 s | 17 turns over 0.25-1.35 s and becomes "ask" like all the others |
//                                      18 closes 0.05-0.5 s, swings over the edge, knocks at FP.KNOCKS[18] exactly.   at { father, nami, touch: [x, y] on the wood, hit 0..1 }     Grandpa (17): draw him between .back and .front
//             (16-18 of the film do NOT use palms(): they are drawn in legend-fy-scene-b.mjs palms() / askers(), tilted begging bowls instead of high fives, director's note 2)
//   give(t, { u 0..1 instead of t / 2.3 })   20   mood "lamp"   his hand comes 0-0.55, closes 0.45-0.85, hers lets go 0.95-1.35, the cords touch 1.25, a drop runs over 1.25-2.0, his hand sinks with the ladle from 1.75.   at { ladle, father, nami }
//   crush(t)                           23   mood "sea" / "lamp"   four hands tear at the handle, his closes on it at 0.5 s: everything stops, then he pulls it up.   at { father, grip }
//   cordOnLadle(t, { u 0..1 the turn })  32   mood "dawn"   her two hands roll the handle 0.2-1.15 s until the knot faces us.   at { knot }
//   darkWater(t, { y0, y1, lx (x of the lamp's gold), gold: 0, seed }), woodEdge(t, { y, h, ang }), longHandle([x, y], [x, y], half width px, t) -> svg     the small sets, free to use
import * as FY from "../../legend-fy-look.mjs";
import * as FP from "../../legend-fy-plan.mjs";
import { hand, handAt, cord, cordOnHandle, knockMove, sleeveEnd, wristHW, path, poly, sample, tubePts, taperLine, lineW, f1, l2, ease, drop } from "./fy-hands.mjs";
import { ladle, CUP } from "./fy-ladle.mjs";
const { M, E, hash, clamp, lerp, mix } = FY, D = Math.PI / 180, TAU = Math.PI * 2;
const P0 = (d, fill, x = "") => d ? `<path d="${d}" fill="${fill}"${x}/>` : "";
export const SWAY = 4.2;   // s: the dead sway in one rhythm, everywhere

// ---------- 34, 35: the field
const RATIO = 0.745, KF = 268;
export function field(t = 0, st = {}) {
  const V = FP.VIEWS.LAST, F = V.field, hz = V.horizon, H0 = F.y1 - hz, wave = clamp(st.wave ?? 0), clr = st.clear ?? { x: V.heads.nami.x, w: 185 }, fill = clamp(st.fill ?? 0), rise = (r, x) => (fill >= 1 || !lane(r, x) ? 1 : fill), sw = Math.sin(t / SWAY * TAU) * (st.sway ?? 1);
  const rows = Array.from({ length: F.rows }, (_, i) => { const z = RATIO ** i; return { i, z, y: hz + H0 * z, k: KF * z, fog: clamp((1 - z) * 0.86) }; });
  // the wave = a height over the water at every depth: h(y) px; it runs from row 5 to the beach
  const yW = lerp(hz + H0 * 0.2, F.y1 + 330, wave), hOf = (y, x) => { if (wave <= 0 || wave >= 1) return 0; const z = (y - hz) / H0, d = (y - yW) / (z * 150), sh = d > 0 ? Math.exp(-d * d * 14) : Math.exp(-d * d * 0.9); return KF * 0.9 * z * sh * (0.9 + 0.1 * Math.sin(x * 0.011 / z + 1.3) + 0.05 * Math.sin(x * 0.027 / z + t * 2)) * clamp(wave * 7) * clamp((1 - wave) * 5); };
  const tone = (u) => { const g = (c) => mix(c, M.fog, u); return { f: g(mix(M.dskin, M.dskinL, 0.18)), s: g(M.dskinS), d: g(mix(M.dskinS, M.dskinD, 0.7)), l: g(M.dskinL), i: g(E.ink) }; };
  const lane = (r, x) => r.y > V.heads.nami.y - 130 && Math.abs(x - clr.x) < clr.w * (r.y - r.k * 0.95 < V.heads.nami.y + 130 && r.i > 1 ? 0.8 : 1) + r.k * 0.3;
  let defs = "", s = "";
  const one = (r) => {   // one hand of this row, standing in the water at 0,0
    const k = r.k, lean = sw * 2.1, arm = 0.29 * k, fd = -78 + lean, ang = -33 + lean, wr = [Math.cos(fd * D) * arm, Math.sin(fd * D) * arm], passed = wave > 0 && wave < 1 && r.i < 4 ? clamp((yW - r.y) / (r.z * 150) * 1.2 - 0.6) * clamp(1.9 - (yW - r.y) / (r.z * 260)) : 0;
    const h = hand("askLow", { to: "ask", u: 0.35, x: wr[0], y: wr[1], k, ang, fdir: fd, who: "dead", t, fore: 0.38, tone: tone(r.fog), plain: r.i > 1, far: r.i > 3 ? 2 : 0, seed: 3, wet: 1, water: r.i < 3 ? Math.max(passed, r.i < 2 ? 0.12 : 0) : 0, lw: Math.max(1.1, lineW(k) * (r.i > 3 ? 0.62 + 0.38 * r.z : 1)) }).svg;
    if (r.i > 2) return h; const sl = sleeveEnd({ x: Math.cos(fd * D) * arm * 0.5, y: Math.sin(fd * D) * arm * 0.5, k, ang: fd, t, seed: 4, len: 0.25, w: 0.135, flare: 1.6, fog: r.fog }); return sl.back + h + sl.front;
  };
  const ringOf = (r) => {   // where it breaks the water: dark reflection behind, rings that widen slowly, a bright line in front
    const k = r.k, g = (c, u = r.fog) => mix(c, M.fog, u * 0.9), el = (rx, ry, a0, a1, N = 7) => Array.from({ length: N }, (_, i) => { const a = lerp(a0, a1, i / (N - 1)) * D; return [Math.cos(a) * rx * k, Math.sin(a) * ry * k]; }); let b = "", f = "";
    b += P0(path([[-0.27 * k, 0], [0, -0.05 * k], [0.27 * k, 0], [0.2 * k, 0.1 * k], [0.12 * k, 0.13 * k], [0.03 * k, 0.24 * k], [-0.09 * k, 0.12 * k]]), g(mix(M.sea, M.deep, 0.65)), ` opacity=".75"`);
    if (r.i < 8) for (let j = 0; j < (r.i < 4 ? 3 : 1); j++) { const v = ((t * 0.22 + j / 3) % 1), rx = 0.25 + 0.34 * v, op = f1((1 - v) * Math.min(1, v * 6) * 0.9 * 10) / 10; if (op > 0.05) b += `<g opacity="${op}">${taperLine(el(rx, rx * 0.24, 200, 330), Math.max(1, 0.016 * k), { col: g(M.glint), st: 1, a: 0.3, b: 0.3 })}${taperLine(el(rx, rx * 0.24, 18, 152), Math.max(1.2, 0.02 * k), { col: g(M.glint), st: 1, a: 0.3, b: 0.3 })}</g>`; }
    f = P0(path([...el(0.235, 0.06, 186, -6, 7), ...el(0.235, 0.1, -6 + 0, 186, 7)].map((p) => [p[0], p[1] + 0.012 * k])), g(M.sea)) + taperLine(el(0.225, 0.055, 178, 2).map((p, i) => [p[0], p[1] + Math.sin(t * 2 + i) * 0.006 * k]), Math.max(1.2, 0.026 * k), { col: g(M.foam), st: 1, a: 0.25, b: 0.25 }); return [b, f];
  };
  const strip = (y, y1, u, last) => {   // a slice of the wave, back to front
    const X = Array.from({ length: 13 }, (_, i) => i * 90), hs = X.map((x) => hOf(y, x)), mx = Math.max(...hs); if (mx < 1.5) return ""; const front = y > yW, tall = KF * 0.86 * (y - hz) / H0, c = mix(front ? mix(M.sea, M.deep, 0.28) : mix(M.sea, M.seaL, 0.35), M.fog, u * 0.9), top = X.map((x, i) => [x, y - hs[i]]);
    return `<path d="${path(top, false)}${last ? "L" + X.slice().reverse().map((x) => `${x} ${f1(y1 + 2 + 7 * Math.sin(x * 0.013 + t) + 4 * Math.sin(x * 0.031))}`).join("L") : `V${f1(y1 + 2)}H0`}Z" fill="${c}"${front ? (mx < tall ? ` opacity="${Math.max(0.05, (mx / tall) ** 1.1).toFixed(2)}"` : "") : mx < 8 ? ` opacity="${f1(mx / 8 * 10) / 10}"` : ""}/>` + (mx > 14 ? [0, 1, 2, 3, 4].map((j) => { const z = (y - hz) / H0, x = 1080 * ((hash(j * 7.7 + Math.round(y)) + t * 0.01) % 1), l = (90 + 160 * hash(j + y)) * z, yy = (v) => y - hOf(y, v) + 5 * z; return taperLine([0, 0.33, 0.66, 1].map((v) => [x + v * l, yy(x + v * l) + Math.sin(v * 5 + j) * 4 * z]), Math.max(1, (front ? 5 : 4) * z), { col: mix(front ? M.seaL : M.glint, M.fog, u * 0.9), st: 1, a: 0.4, b: 0.4, op: front ? 0.8 : 0.6 }); }).join("") : "");
  };
  const xOf = (r, j) => 540 + (j + (r.i % 2 ? 0 : 0.5)) * r.k * 0.9 + (hash(j * 7.3 + r.i * 31) - 0.5) * r.k * 0.144;
  // the face of the wave, drawn once over all its slices: light from behind in the thin upper part, the hands of the rows inside it dark, streaks drawn up it, then the lip breaks down over it
  const face = () => {
    const z = (yW - hz) / H0, u = clamp((1 - z) * 0.86), Y = (x) => yW - hOf(yW, x), hh = hOf(yW, 300); if (hh < 10) return ""; const foot = (x) => yW + 62 * z + (9 * Math.sin(x * 0.012 / z + t) + 5 * Math.sin(x * 0.031 / z)) * z, fg = (c, q = u * 0.8) => mix(c, M.fog, q), X = Array.from({ length: 19 }, (_, i) => i * 60), id = FY.uid("w"), y0 = Math.min(...X.map(Y)), y1 = yW + 75 * z, am = clamp(hh / (110 * z));
    const shape = `${path(X.map((x) => [x, Y(x)]), false)}L${X.slice().reverse().map((x) => `${x} ${f1(foot(x))}`).join("L")}Z`, st = (o, c, n) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${n}"/>`;
    let d = `<defs><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${f1(y0)}" y2="${f1(y1)}">${st(0, fg(mix(M.seaL, M.glint, 0.55)), 0.95)}${st(0.38, fg(mix(M.seaL, M.glint, 0.12)), 0.85)}${st(0.75, fg(mix(M.sea, M.deep, 0.2)), 0.8)}${st(1, fg(mix(M.sea, M.deep, 0.45)), 0.55)}</linearGradient><clipPath id="${id}c"><path d="${shape}"/></clipPath></defs>`, in_ = "";
    d += `<path d="${shape}" fill="url(#${id}g)"/>`;
    let pa = "", fi = ""; for (const r of rows) { if (r.i > 5 || r.y > yW + 60 * z || r.y < yW - 330 * z) continue; const n0 = Math.ceil(1080 / r.k / 1.8) + 1; for (let j = -n0; j <= n0; j++) { const x = xOf(r, j), k = r.k, m = hash(j * 5.9 + r.i * 13) < (x > 540 ? 0.9 : 0.1) ? -1 : 1; if (x < -k * 0.5 || x > 1080 + k * 0.5) continue; const q = (a, b) => `${f1(x + m * a * k)} ${f1(r.y + b * k + Math.sin(t * 3 + j) * 3 * z)}`; pa += `M${q(0, 0.1)}L${q(0.04, -0.3)}L${q(0.1, -0.52)}`; fi += `M${q(0.05, -0.5)}L${q(0.06, -0.86)}M${q(0.12, -0.5)}L${q(0.2, -0.9)}M${q(0.18, -0.48)}L${q(0.32, -0.8)}M${q(0.05, -0.36)}L${q(-0.15, -0.58)}`; } fi = fi && `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${pa}" stroke-width="${f1(0.2 * r.k)}"/><path d="${fi}" stroke-width="${f1(0.115 * r.k)}"/></g>`; in_ += fi; pa = fi = ""; }
    d += `<g clip-path="url(#${id}c)"><g stroke="${fg(mix(M.deep, M.sea, 0.25), u * 0.6)}" opacity=".62">${in_}</g>`;
    for (let i = 0; i < 34; i++) { const x = 1140 * hash(i * 6.7 + 1) - 30, v = (hash(i * 2.9) + t * 0.55) % 1, H = foot(x) - Y(x), a = 1 - v * 0.75, b = Math.max(0.04, a - 0.3 - 0.35 * hash(i * 4.1)), bow = (hash(i * 8.3) - 0.5) * 90 * z, at = (w) => [x + bow * (1 - w) ** 2, Y(x) + H * w]; d += taperLine([at(a), at(lerp(a, b, 0.35)), at(lerp(a, b, 0.7)), at(b)], (7 + 10 * hash(i * 3.3)) * z, { col: fg(i % 3 ? M.foamD : M.deep), st: 1, a: 0.2, b: 0.5, op: f1((i % 3 ? 0.8 : 0.45) * Math.min(1, v * 5, (1 - v) * 5) * 10) / 10 }); }
    d += "</g>";
    // the lip: it hangs over and breaks in tongues of foam, holes in it, froth where it lands
    const nz = (x, q, L = 62) => { const c = x / (L * z) + q, i = Math.floor(c), f = c - i, w = f * f * (3 - 2 * f); return lerp(hash(i * 3.7 + q), hash((i + 1) * 3.7 + q), w); }, step = Math.max(9, 11 * z), XX = Array.from({ length: Math.ceil(1100 / step) + 1 }, (_, i) => i * step - 10), fall = (x, m) => am * hh * m * (0.05 + 0.55 * nz(x + t * 26 * z, 3, 95) ** 2 + 0.75 * nz(x + t * 34 * z, 11, 27) ** 3 * nz(x, 5, 130)) + 3 * z, tops = XX.map((x, i) => [x, Y(x) - z * am * (3 + 22 * nz(x - t * 30 * z, 7, 33) ** 2)]), curt = (m) => path([...tops, ...XX.slice().reverse().map((x) => [x, Y(x) + fall(x, m)])]);
    for (let i = 0; i < 30; i++) { const x = 1100 * hash(i * 5.3) - 10, l = (0.3 + 0.6 * hash(i * 2.1)) * hh * am, b = (hash(i * 9) - 0.5) * 70 * z, y = Y(x) + 6 * z; d += taperLine([[x, y], [x + b * 0.7, y + l * 0.4], [x + b, y + l * 0.75], [x + b * 0.5, y + l]], (4 + 6 * hash(i)) * z * am, { col: fg(i % 3 ? M.foamD : M.foam), st: 1, a: 0, b: 0.8 }); }
    d += P0(curt(0.62), fg(mix(M.foamD, M.seaL, 0.25)), ' opacity=".85"') + P0(curt(0.27), fg(mix(M.foam, M.foamD, 0.15)));
    let ho = "", fr = ""; const el = (x, y, rx, ry) => `M${f1(x - rx)} ${f1(y)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(rx * 2)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-rx * 2)} 0Z`;
    for (let i = 0; i < 26; i++) { const x = 1080 * hash(i * 4.7 + 2), f = fall(x, 0.27); if (f > 20 * z) ho += el(x, Y(x) + f * (0.4 + 0.4 * hash(i)), (3 + 5 * hash(i * 2)) * z, (2 + 3 * hash(i * 3)) * z); }
    for (const [q, w, dy] of [[21, 20, 0], [33, 9, 13]]) { const th = (x) => Math.max(0, nz(x - t * 40 * z, q, 80) - 0.34) * 1.5 * w * z * am * (0.55 + 0.9 * nz(x, q + 4, 19)); fr += path([...XX.map((x) => [x, foot(x) + dy * z - th(x)]), ...XX.slice().reverse().map((x) => [x, foot(x) + dy * z + th(x) * 0.5])]); }
    d += P0(ho, fg(M.foamD)) + P0(fr, fg(M.foam), ' opacity=".85"');
    for (let i = 0; i < 18; i++) { const v = (hash(i * 3.9) + t * 1.4) % 1, x = 1080 * hash(i * 8.1); d += drop(x + v * 14, Y(x) - Math.sin(v * Math.PI) * 48 * z * (0.5 + hash(i)), 5 * z * am * (0.6 + hash(i * 2)), 1).replace(M.glint, fg(M.foam)); }
    return d; };
  const yF = yW + 62 * (yW - hz) / H0; let faced = !(wave > 0 && wave < 1);
  for (const r of rows.slice().reverse()) {
    const id = FY.uid("f"), [rb, rf] = r.k > 13 ? ringOf(r) : ["", ""], sp = r.k * 0.9, n0 = Math.ceil(1080 / sp / 2) + 1, y0 = r.y; let bb = "", hh = "", ff = "";
    defs += `<g id="${id}">${one(r)}</g>${rb ? `<g id="${id}b">${rb}</g><g id="${id}f">${rf}</g>` : ""}`;
    for (let j = -n0; j <= n0; j++) { const x = xOf(r, j), y = y0 + (hash(j * 3.1 + r.i * 17) - 0.5) * r.k * 0.13; if (x < -r.k * 0.5 || x > 1080 + r.k * 0.5) continue; const mr = hash(j * 5.9 + r.i * 13) < (x > 540 ? 0.9 : 0.1), g = rise(r, x), dx = f1(x + (mr ? 0.1 : -0.1) * r.k), at = `${g < 1 ? ` opacity="${clamp(g * 1.6 - 0.2).toFixed(2)}"` : ""} transform="translate(${dx} ${f1(y + (1 - g) ** 1.5 * 0.55 * r.k)})${mr ? "scale(-1 1)" : ""}"/>`, up = Math.round(-30 * clamp(1.15 - Math.abs(x - 540) / 380)), atH = up ? at.replace('"/>', `rotate(${up})"/>`) : at; if (g <= 0.13) continue; if (rb) { bb += `<use href="#${id}b"${at}`; ff += `<use href="#${id}f"${at}`; } hh += `<use href="#${id}"${atH}`; }
    s += bb + hh + ff;
    if (wave > 0 && wave < 1 && r.i < 7) { const nx = r.i ? rows[r.i - 1].y : F.y1 + 330, NN = r.i > 3 ? 3 : r.i ? 7 : 13; for (let q = 0; q < NN; q++) { const y = lerp(r.y, nx, q / NN) + 1, y2 = lerp(r.y, nx, (q + 1) / NN) + 1; s += strip(y, y2, r.fog, y > yW && hOf(y2, 400) < 2.5); if (!faced && yF < y2) { s += face(); faced = true; } } }
  }
  if (!faced) s += face();
  return `<defs>${defs}</defs>${s}`;
}

// ---------- small sets of simple shapes: black water with the lamp in it, the boat's edge
const rect = (y0, y1, f, x = "") => `<rect x="-60" y="${f1(y0)}" width="1200" height="${f1(y1 - y0)}" fill="${f}"${x}/>`;
// water seen at a slant from y0 (far) to y1 (near): long moving swells, ice glints, the lamp's broken gold under lx
export function darkWater(t, { y0 = -20, y1 = 1940, lx = 760, gold = 1, seed = 1, n: N = 46 } = {}) {
  let s = rect(y0, y1, M.deep); const row = (i, m) => { const v = (hash(i * 3.17 + seed) + t * 0.006 * (1 + hash(i))) % 1, z = 0.25 + 0.75 * v, y = lerp(y0, y1, v ** 1.15), x = -160 + 1400 * ((hash(i * 7.31 + seed * 2) + t * (0.012 + 0.014 * hash(i * 2))) % 1), l = (150 + 330 * hash(i * 5.7)) * z * m; return { v, z, y, x, l }; };
  const lens = ({ z, y, x, l }, h, i) => path([[x, y, 1], [x + l * 0.3, y - h * z + Math.sin(t * 1.7 + i) * 3 * z], [x + l * 0.7, y - h * 0.6 * z + Math.sin(t * 1.5 + i * 2) * 3 * z], [x + l, y + 2 * z, 1], [x + l * 0.62, y + h * 0.7 * z], [x + l * 0.28, y + h * 0.5 * z]]);
  let a = "", b = ""; for (let i = 0; i < N; i++) { const q = row(i, 1.25); if (i % 3) a += lens(q, 17, i); else b += lens(q, 9, i); } s += P0(a, M.sea) + P0(b, mix(M.sea, M.seaL, 0.6));
  for (let i = 0; i < N * 0.6; i++) { const { v, z, y, x, l } = row(i + 100, 0.7), al = Math.sin(clamp(v * 1) * Math.PI), warm = gold && Math.abs(x + l / 2 - lx) < 230; s += taperLine([[x, y], [x + l * 0.35, y - 6 * z + Math.sin(t * 2 + i) * 3 * z], [x + l * 0.7, y - 2 * z], [x + l, y + 3 * z]], 7 * z, { col: warm ? M.spray : M.glint, st: 1, a: 0.4, b: 0.4, op: f1(clamp((warm ? 0.85 : 0.5) * (0.3 + al)) * 10) / 10 }); }
  return s;
}
// the boat's edge from inside: top face lit by the lamp, the planks under it
export function woodEdge(t, { y = 1420, h = 74, ang = 0, seed = 1, wet = 1 } = {}) {
  const Y = (x, d = 0) => y + d + (x - 540) * Math.tan(ang * D) + Math.sin(x * 0.004 + seed) * 5, X = [-60, 200, 480, 760, 1140], ln = (d) => X.map((x) => [x, Y(x, d)]), band = (d0, d1, f, x = "") => P0(path([...ln(d0).map((p, i) => i % 4 ? p : [...p, 1]), ...ln(d1).reverse().map((p, i) => i % 4 ? p : [...p, 1])]), f, x), ink = ` stroke="${E.ink}" stroke-width="13" paint-order="stroke"`;
  let s = band(h - 6, 900, M.woodD, ink); for (let j = 0; j < 3; j++) s += band(h + 8 + j * 172, h + 60 + j * 172, M.wood) + taperLine(ln(h + 166 + j * 172), 11, { st: 2, a: 0, b: 0 }) + taperLine(ln(h + 12 + j * 172), 6, { col: M.woodL, st: 2, a: 0, b: 0 });
  s += band(0, h, M.wood, ink) + band(2, h * 0.36, M.woodL) + band(h * 0.82, h, M.woodD);
  for (let i = 0; i < 16; i++) { const x = 1200 * hash(i * 3.3 + seed) - 60, d = i < 9 ? h * (0.15 + 0.75 * hash(i * 5)) : h + 40 + 420 * hash(i * 7), l = 90 + 190 * hash(i * 2); s += taperLine([[x, Y(x, d)], [x + l * 0.5, Y(x + l / 2, d + 5)], [x + l, Y(x + l, d)]], 5, { col: M.woodDD, st: 1, a: 0.4, b: 0.4, op: 0.7 }); }
  if (wet) for (let i = 0; i < 7; i++) { const x = 1140 * hash(i * 9.1 + seed), z = Math.sin(t * 1.3 + i) * 6; s += taperLine([[x, Y(x, 10)], [x + 40 + z, Y(x, 13)], [x + 90 + z, Y(x, 10)]], 7, { col: mix(M.woodL, "#ffffff", 0.55), st: 1, a: 0.4, b: 0.4 }); if (i < 4) { const v = (t * 0.35 + i * 0.27) % 1; s += taperLine([[x + 20, Y(x, h)], [x + 22, Y(x, h + 60 * v + 20)], [x + 20, Y(x, h + 150 * v + 30)]], 9, { col: M.glint, st: 1, a: 0, b: 0.6, op: 0.8 }); } }
  return s;
}
const glow = (x, y, r, a = 0.4, col = E.lamp) => { const id = FY.uid("w"); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop offset="0" stop-color="${col}" stop-opacity="${a}"/><stop offset=".45" stop-color="${col}" stop-opacity="${f1(a * 4) / 10}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><rect x="-60" y="-20" width="1200" height="1960" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
const seg = (t, a, b) => ease((t - a) / (b - a));
const breath = (t) => Math.sin(t / 3.4 * TAU);
// a sleeve round a forearm that leaves the frame: draw back, the arm, then front
const cuff = (h, k, who, d, o = {}) => { const a = h.at.dir * D; return sleeveEnd({ x: h.at.wrist[0] - Math.cos(a) * d * k, y: h.at.wrist[1] - Math.sin(a) * d * k, k, ang: h.at.dir, who, ...o }); };
const pack = (back, front, at = {}) => ({ back, front, svg: back + front, at });
const LAMP = [-0.55, -0.85];

// ---------- 4b: her own cord, her fist round the handle, the ladle against her jacket
export function cordInsert(t = 0, st = {}) {
  const V = FP.VIEWS.CORD.wrist, k = V.k, br = breath(t) * 7, tight = seg(t, 0.5, 0.9) - 0.6 * seg(t, 1.2, 1.9), wx = V.x - 30, wy = V.y + 40 + br, ang = -38 - 3 * tight, cl = (P, f, x = "") => P0(path(P), f, x);
  let b = rect(-20, 1940, M.jacket) + cl([[-60, 1150, 1], [120, 1120], [330, 1240], [520, 1500], [620, 1940, 1], [-60, 1940, 1]], M.jacketD) + cl([[1140, 420, 1], [960, 640], [900, 980], [960, 1400], [930, 1940, 1], [1140, 1940, 1]], M.jacketD) + cl([[-60, -20, 1], [520, -20, 1], [470, 160], [250, 330], [-60, 420, 1]], M.jacketL, ' opacity=".5"');
  // the collar and a patch: mustard, stitched on
  b += `<g stroke="${E.ink}" stroke-width="13" stroke-linejoin="round">${cl([[560, -40, 1], [800, -40, 1], [560, 700], [300, 1200], [120, 1960, 1], [-80, 1960, 1], [120, 1050], [380, 480]], M.jacketD)}${cl([[860, 1480 + br, 1], [1110, 1450 + br, 1], [1140, 1740 + br, 1], [890, 1770 + br, 1]], M.patchA)}</g>` + cl([[1070, 1462 + br, 1], [1108, 1458 + br, 1], [1136, 1734 + br, 1], [1085, 1740 + br, 1]], mix(M.patchA, M.jacketD, 0.35));
  for (let i = 0; i < 7; i++) { b += taperLine([[852 + i * 5, 1502 + i * 40 + br], [890 + i * 5, 1498 + i * 40 + br]], 8, { col: M.jacketD, st: 1 }) + taperLine([[884 + i * 34, 1462 - i * 3 + br], [888 + i * 34, 1498 - i * 3 + br]], 8, { col: M.jacketD, st: 1 }); }
  for (let i = 0; i < 12; i++) { const v = i / 11; b += taperLine([[lerp(660, 215, v ** 0.8) + 30, lerp(140, 1700, v)], [lerp(660, 215, v ** 0.8) + 12, lerp(140, 1700, v) + 46]], 9, { col: M.stitch, st: 1, op: 0.8 }); }
  b += taperLine([[1000, 300], [880, 700 + br], [900, 1060 + br], [860, 1200 + br]], 16, { col: M.jacketD }) + taperLine([[210, 200], [140, 460], [180, 700]], 14, { col: M.jacketD });
  const h = hand("grip", { x: wx, y: wy, k, ang, fdir: -52, who: "nami", side: 1, t, cord: { seed: 2, wet: 0.3 }, fore: 0.62, light: LAMP, owner: "nami.R", cover: "sleeve", arm: true, ...st.hand }), l = ladle("good", { x: h.at.grip[0], y: h.at.grip[1], k: 1000, ang: ang - 90, tilt: 32, len: 0.36, t, side: -1 }), c = cuff(h, k, "nami", 0.36, { t, w: 0.13, len: 0.8, flare: 1.5 });
  return pack(b, c.back + h.under + l.svg + h.over + c.front + glow(860, 300, 1250, 0.3), { wrist: h.at.wrist, cord: h.at.cord });
}

// ---------- 5: his hand behind her back
export function overHand(t = 0, st = {}) {
  const V = FP.VIEWS.OVER.hand, u = st.u ?? 1 - (1 - clamp(t / 1.5)) ** 3, sw = Math.sin(t / SWAY * TAU) * 5, x = V.x + 46 - 24 * u + sw, y = V.y + 58 - 30 * u, h = hand("ask", { x, y, k: V.k, ang: V.ang, fdir: V.ang - 22, side: -1, who: "father", t, fore: 0.8, water: 0.75 - 0.3 * u, light: [-0.75, -0.65], rim: st.rim ?? { side: 1, col: E.rimIce, a: 0.9 }, owner: "father.R", cover: "sleeve", arm: true, ...st.hand }), c = cuff(h, V.k, "dead", 0.62, { t, w: 0.2, len: 0.7, flare: 1.35 });
  return pack(st.bg === false ? "" : darkWater(t, { lx: 420 }) + glow(330, 420, 1100, 0.26), c.back + h.svg + c.front, h.at);
}

// ---------- 16, 17, 18: the palms; his hand among them; hers beside it
export function palms(t = 0, st = {}) {
  const V = FP.VIEWS.PALMS, shot = st.shot ?? 16, kn = FP.KNOCKS[18], sw = Math.sin((t + (shot - 16) * 1.3) / SWAY * TAU), rail = V.rail.y;
  const rise = st.rise ?? (shot === 16 ? 1 - (1 - clamp((t - 0.1) / 0.95)) ** 3 : 1), turn = st.turn ?? (shot === 16 ? 0 : shot === 17 ? seg(t, 0.25, 1.35) : 1), close = st.close ?? (shot === 18 ? seg(t, 0.05, 0.5) : 0), over = shot === 18 ? seg(t, 0.3, kn[0] - 0.12) : 0, m = shot === 18 ? knockMove(t, kn) : { lift: 1, hit: 0 };
  // the others: one hand, one pose, only nearer or farther
  const tier = (id, k, fog, det) => { const g = (c) => mix(c, M.fog2, fog), tone = { f: g(M.dskin), s: g(M.dskinS), d: g(mix(M.dskinS, M.dskinD, 0.7)), l: g(M.dskinL), i: g(E.ink) }; return `<g id="${id}">${hand("ask", { x: 0, y: 0, k, ang: -92 + sw * 1.6, fdir: -90 + sw * 1.6, side: -1, t, seed: 5, fore: det > 1 ? 0.9 : 0.6, tone, plain: det < 1, far: det < 1 ? 1 : 0, water: det > 1 ? 0.35 : 0 }).svg}${det > 1 ? "" : P0(path([[-0.34 * k, 0.5 * k, 1], [-0.12 * k, 0.455 * k], [0.12 * k, 0.455 * k], [0.36 * k, 0.5 * k, 1], [0.2 * k, 0.66 * k], [-0.2 * k, 0.66 * k]]), g(M.deep)) + taperLine([[-0.26 * k, 0.485 * k], [-0.1 * k, 0.5 * k + Math.sin(t * 2) * 2], [0.12 * k, 0.5 * k], [0.28 * k, 0.485 * k]], 0.022 * k, { col: g(M.glint), st: 1, a: 0.3, b: 0.3 })}</g>`; };
  const A = FY.uid("p"), B = FY.uid("p"), C = FY.uid("p"), use = (id, x, y) => `<use href="#${id}" x="${f1(x + sw * 4)}" y="${f1(y)}"/>`; let far = "", mid = "", near = "";
  for (let i = 0; i < 9; i++) far += use(C, -20 + i * 136 + 26 * hash(i * 3), 880 + 34 * hash(i * 7)); for (let i = 0; i < 6; i++) mid += use(B, 40 + i * 205 + 30 * hash(i * 5), 1080 + 40 * hash(i * 9));
  for (const [x, y] of [[70, 1290], [352, 1330], [835, 1300], [1040, 1250]]) near += use(A, x, y);
  let b = darkWater(t, { y0: -20, y1: rail + 40, lx: 780 }) + glow(800, 300, 1150, 0.24) + `<defs>${tier(A, 450, 0, 2)}${tier(B, 330, 0.34, 1)}${tier(C, 215, 0.62, 0)}</defs>` + far + mid;
  // his: straight up out of the sea, then it leans over and turns; 18: fist, elbow up, down on the wood
  const k = V.father.k, ln = shot === 16 ? 0 : turn, W0 = [V.father.x + sw * 4, V.father.y + 760 * (1 - rise)], tx = V.knock.x - 30, ty = V.knock.y + 6, angK = 128, S = 0.71 * k, wk = [tx - Math.cos(angK * D) * 0.6 * S, ty - Math.sin(angK * D) * 0.6 * S], lift = m.lift * over;
  const ang0 = lerp(-93, -97, ln) + sw * 1.2, fd0 = lerp(-90, -114, ln), up = [Math.cos(-0.9) * 120, Math.sin(-0.9) * 170], x = lerp(W0[0], wk[0] + up[0] * lift, over), y = lerp(W0[1], wk[1] + up[1] * lift, over) - Math.sin(over * Math.PI) * 60, ang = lerp(ang0, -360 + angK + 26 * lift, over), fd = lerp(fd0, -195 + 10 * lift, over);
  const base = { x, y, k, ang, fdir: fd, side: -1, who: "father", t, fore: 0.98, water: shot === 16 ? 0.9 : shot === 17 ? 0.55 : 0.4, light: LAMP, rim: { side: 1, col: E.rimIce, a: 0.9 }, owner: "father.R", cover: "water, frame edge", arm: true }, h = shot < 18 ? hand("turn", { ...base, turn, to: turn >= 1 ? "ask" : undefined, u: st.settle ?? seg(t, 1.35, 1.8) }) : hand("ask", { ...base, to: close > 0 ? "fist" : undefined, u: close });
  const set = b; b = near + h.svg + woodEdge(t, { y: rail });
  const N = V.nami.hand, nh = hand("ask", { x: N.x + breath(t) * 3, y: N.y + 14 + (shot === 16 ? 220 * (1 - seg(t, 0.35, 1.0)) : 0) + Math.sin(t * 19) * 1.2, k: N.k, ang: -82 + breath(t), fdir: -86, side: -1, who: "nami", cord: { seed: 4, wet: 0.4 }, t, fore: 0.7, light: LAMP, owner: "nami.R", cover: "sleeve", arm: true }), nc = cuff(nh, N.k, "nami", 0.36, { t, len: 1.4, w: 0.15, flare: 1.7 });
  let f = "";
  // over the wood: the fist lands on top of the edge
  if (over > 0.5) f += h.svg;
  if (m.hit > 0) for (let i = 0; i < 9; i++) { const g = -Math.PI * (0.08 + 0.84 * i / 8), v = 1 - m.hit, r = 60 + 190 * v * (0.6 + 0.6 * hash(i * 3)); f += drop(tx + Math.cos(g) * r * 1.2, ty + Math.sin(g) * r + 160 * v * v, 12 * m.hit * (0.6 + hash(i)), 1); }
  f = b + f + (st.nami === false || shot === 18 ? "" : nc.back + nh.svg + nc.front); return pack(set, f, { father: h.at, nami: nh.at, touch: [tx, ty], hit: m.hit });
}

// ---------- 20: she gives it to him
export function give(t = 0, st = {}) {
  const V = FP.VIEWS.GIVE, kn = V.nami.k, kd = V.dead.k * 0.9, u = st.u === undefined ? t : st.u * 2.3, reach = seg(u, 0, 0.55), shut = seg(u, 0.45, 0.85), let_ = seg(u, 0.95, 1.35), near = seg(u, 0.9, 1.25), sink = seg(u, 1.75, 2.7), br = breath(t) * 4;
  const HA = -11, along = (x) => [x, 905 + (x - 500) * Math.tan(HA * D) + br], dn = [40 * sink, 210 * sink], gN = along(420), gD = along(655).map((v, i) => v + dn[i]);
  const l = ladle("good", { x: gN[0] + dn[0], y: gN[1] + dn[1], k: kn, ang: HA, tilt: 34, len: 0.56, t, wet: 1 });
  const d = hand("open", { ...(() => { const a = hand("grip", { x: 0, y: 0, k: kd, ang: -112, side: -1, who: "father", cord: false, plain: true }).at.grip; return { x: gD[0] - a[0] + 90 * (1 - reach), y: gD[1] - a[1] + 260 * (1 - reach) }; })(), to: "grip", u: shut, held: true, k: kd, ang: -112, fdir: -122, side: -1, who: "father", t, fore: 0.8, water: 0.6, light: LAMP, rim: { side: 1, col: E.rimIce, a: 0.9 }, owner: "father.R", cover: "sleeve", arm: true, holds: "ladle", cord: { seed: 6 } });
  const g0 = hand("grip", { x: 0, y: 0, k: kn, ang: -84, side: -1, who: "nami" }).at.grip, nx = gN[0] - g0[0] + 232 * near, ny = gN[1] - g0[1] + 135 * near + 20 * sink, wd = d.at.wrist;
  const n1 = hand("grip", { to: "ask", u: let_, held: true, x: nx, y: ny, k: kn, ang: -84 - 36 * near, fdir: -66 - 6 * near, side: -1, who: "nami", t, cord: { seed: 2, wet: 0.5 }, fore: 0.7, light: LAMP, owner: "nami.R", cover: "sleeve", arm: true });
  const cn = cuff(n1, kn, "nami", 0.36, { t, len: 1.2, w: 0.14, flare: 1.6 }), cd = cuff(d, kd, "dead", 0.5, { t, len: 1, w: 0.2, flare: 1.4 });
  let dr = ""; const ka = n1.at.cord.knot, kb = d.at.cord.knot, v = clamp((u - 1.25) / 0.75); if (v > 0 && v < 1) { const a = [ka[0] + 40, ka[1] + 10], m = [(a[0] + kb[0]) / 2, Math.max(a[1], kb[1]) + 26], e = ease(v), p = l2(l2(a, m, e), l2(m, kb, e), e); dr = `<g>${drop(p[0], p[1], 15 * Math.min(1, v * 6, (1 - v) * 8))}<circle cx="${f1(p[0] - 4)}" cy="${f1(p[1] + 3)}" r="4.5" fill="#fff"/></g>`; }
  // both hands lie behind the handle, all lobes in front of it
  return pack(darkWater(t, { lx: 520, seed: 3 }) + glow(330, 380, 1200, 0.34), cd.back + d.under + cd.front + cn.back + n1.under + cn.front + (let_ > 0.4 ? n1.over : "") + (shut < 0.3 ? d.over : "") + l.svg + (shut < 0.3 ? "" : d.over) + (let_ > 0.4 ? "" : n1.over) + dr, { ladle: l.at, father: d.at, nami: n1.at });
}

// ---------- 23: in the crush one more hand closes on the handle
export function crush(t = 0, st = {}) {
  const V = FP.VIEWS.CRUSH, a = V.handle.from, b = V.handle.to, HA = Math.atan2(b[1] - a[1], b[0] - a[0]) / D, k = V.hand.k * 0.86, inn = st.u ?? 1 - (1 - clamp((t - 0.12) / 0.3)) ** 2, shut = seg(t, 0.32, 0.52), calm = seg(t, 0.45, 0.62), sh = (1 - calm), J = [(Math.sin(t * 31) * 9 + Math.sin(t * 47 + 1) * 5) * sh, (Math.sin(t * 27 + 2) * 12 + Math.sin(t * 53) * 5) * sh - 26 * seg(t, 0.75, 1.5)], hit = Math.exp(-Math.max(0, t - 0.5) * 9) * (t > 0.5 ? 1 : 0) * 9 * clamp((t - 0.5) * 20);
  const on = (u) => [lerp(a[0], b[0], u) + J[0], lerp(a[1], b[1], u) + J[1] + hit], g0 = (pose, o) => hand(pose, { x: 0, y: 0, plain: true, cord: false, ...o }).at.grip, hdl = longHandle(on(-0.1), on(1.1), 47, t);
  let bk = darkWater(t, { lx: 300, seed: 5 }) + glow(300, 260, 1100, 0.22), un = "", ov = "";
  const push = 46 * inn, set = [[0.05, HA - 84, -1, 0.72, "grip", 34], [0.265, HA + 96, 1, 0.74, "gripBack", 2], [0.81, HA + 92, -1, 0.76, "gripBack", 34], [1.0, HA - 88, 1, 0.74, "grip", -4]];
  set.forEach(([u, ang, side, z, pose, bend], i) => { const kk = 1000 * z, o = { k: kk, ang, side, who: "dead" }, g = g0(pose, o), p = on(u), dx = (u < 0.5 ? -1 : 1) * push * (i === 1 || i === 2 ? 1 : 0.5), al = [Math.cos(HA * D) * dx, Math.sin(HA * D) * dx], h = hand(pose, { ...o, x: p[0] - g[0] + al[0], y: p[1] - g[1] + al[1], fdir: ang + bend, t, seed: 11 + i * 3, fore: 1.75, water: 0.4, light: LAMP, owner: `dead${i + 1}.R`, cover: "frame edge", arm: true, holds: "ladle", rim: i % 2 ? undefined : { side: 1, col: E.rimIce, a: 0.8 } }); un += h.under; ov += h.over; });
  const oF = { k, ang: HA - 92, side: -1, who: "father" }, gF = g0("grip", oF), p = on(0.535), f = hand("open", { ...oF, to: "grip", u: shut, held: true, x: p[0] - gF[0] + 60 * (1 - inn), y: p[1] - gF[1] + 760 * (1 - inn), fdir: -78, t, fore: 1.0, water: 0.8, light: LAMP, rim: { side: 1, col: E.rimIce, a: 0.9 }, owner: "father.R", cover: "frame edge", arm: true, holds: "ladle", cord: { drag: [0, -90 * (1 - inn)], seed: 3 } });
  return pack(bk, un + f.under + (shut < 0.3 ? f.over : "") + hdl + ov + (shut < 0.3 ? "" : f.over), { father: f.at, grip: p });
}
// a long piece of the good handle, as thick as `hw` px on each side
export function longHandle(a, b, hw, t = 0) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), h = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], v = [h[1], -h[0]], q = (u, s) => [a[0] + h[0] * u * L + v[0] * s * hw, a[1] + h[1] * u * L + v[1] * s * hw], ln = (s0, s1) => poly([q(0, s0), q(1, s0), q(1, s1), q(0, s1)]); let s = `<path d="${ln(1, -1)}" fill="${M.cedar}" stroke="${E.ink}" stroke-width="24" paint-order="stroke"/>` + P0(ln(-0.35, -1), M.cedarD) + P0(ln(0.82, 0.42), M.cedarL);
  for (let i = 0; i < 16; i++) { const u = i / 16 + 0.04 * hash(i), z = (hash(i * 3) - 0.5) * 1.5, l = 0.05 + 0.05 * hash(i * 7); s += taperLine([q(u, z), q(u + l / 2, z + 0.12), q(u + l, z)], 5, { col: i % 3 ? M.cedarD : M.cedarDD, st: 1, a: 0.4, b: 0.4 }); }
  for (let i = 0; i < 5; i++) { const u = (i + 0.4) / 5 + 0.006 * Math.sin(t * 2 + i); s += taperLine([q(u, 0.66), q(u + 0.03, 0.7), q(u + 0.07, 0.66)], 9, { col: "#ffffff", st: 1, a: 0.4, b: 0.4, op: 0.8 }); } return s;
}

// ---------- 32: his cord, tied with care
export function cordOnLadle(t = 0, st = {}) {
  const V = FP.VIEWS.CORD2, a = V.handle.from, b = V.handle.to, HA = Math.atan2(b[1] - a[1], b[0] - a[0]) / D, u = st.u ?? seg(t, 0.2, 1.15), br = breath(t) * 5, turn = lerp(-0.92, 0.12, u), on = (z) => [lerp(a[0], b[0], z), lerp(a[1], b[1], z) + br], K = 820;
  // wet sand, a thin film of sea that comes and goes
  let s = rect(-20, 1940, M.wet); for (let i = 0; i < 26; i++) { const x = -100 + 1240 * hash(i * 3.3), y = 1960 * hash(i * 7.7), l = 150 + 300 * hash(i * 2); s += taperLine([[x, y], [x + l / 2, y - 12], [x + l, y + 4]], 16, { col: i % 2 ? M.sandD : mix(M.wet, M.sand, 0.5), st: 1, a: 0.4, b: 0.4 }); }
  const fy = 560 + 60 * Math.sin(t * 0.9), X = Array.from({ length: 14 }, (_, i) => i * 100 - 100), edge = (d) => X.map((x, i) => [x, fy + d + 46 * Math.sin(i * 0.9 + t * 0.7) + 22 * Math.sin(i * 2.1 - t)]); s += P0(path([[-100, -40, 1], [1200, -40, 1], ...edge(0).reverse()]), M.sea) + P0(path([[-100, -40, 1], [1200, -40, 1], ...edge(-190).reverse()]), mix(M.sea, M.seaL, 0.35)) + P0(path([...edge(-16), ...edge(12).map((p, i) => [p[0], p[1] + (i % 2 ? 26 : 4)]).reverse()]), M.foam);
  for (let i = 0; i < 9; i++) { const x = 1100 * hash(i * 5.1), y = fy - 60 - 420 * hash(i * 2.9), l = 160 + 200 * hash(i); s += taperLine([[x, y], [x + l * 0.4, y - 10 + 5 * Math.sin(t * 2 + i)], [x + l, y + 4]], 8, { col: M.glint, st: 1, a: 0.4, b: 0.4, op: 0.8 }); }
  // her two hands roll the handle a little; the knot comes round to us
  const roll = (u - 0.5) * 9, h1 = handOn(on(0.17), HA - 80 + roll, -1, -58), h2 = handOn(on(0.86), HA - 98 + roll, 1, -118), c = cordOnHandle({ x: on(0.52)[0], y: on(0.52)[1], k: V.knot.k, ang: HA, hw: 0.049, turn, t, seed: 5, drag: [Math.sin(u * Math.PI) * 26, 0], wet: 1 });
  function handOn(p, ang, side, fd) { const o = { k: K, ang, side, who: "nami" }, g = hand("grip", { ...o, x: 0, y: 0 }).at.grip, h = hand("grip", { ...o, x: p[0] - g[0], y: p[1] - g[1], fdir: fd, t, fore: 0.75, wet: 0.5, light: [-0.3, -0.95], owner: side < 0 ? "nami.L" : "nami.R", cover: "sleeve", arm: true, holds: "ladle", cord: side > 0 ? { seed: 2, wet: 1 } : undefined }); return { h, c: cuff(h, K, "nami", 0.34, { t, len: 1.3, w: 0.14, flare: 1.6 }) }; }
  const hd = longHandle(on(-0.12), on(1.15), 49, t);
  return pack(s, [h1, h2].map((q) => q.c.back + q.h.under + q.c.front).join("") + c.under + hd + c.over + h1.h.over + h2.h.over, { knot: c.at.knot });
}

// Hoichi without ears: THE HILL PATH: the walk through the moon fog (shot 7), the dark path between the hedges (shot 22), the ground from above. A6 (Opus 5.6), 23 Dec 2026. Numbers = legend-ho-plan.mjs, colours = legend-ho-look.mjs, stones and pines = legend-ho-graves.mjs.
// ============================== USAGE ==============================
//   import * as HW from "./legend-ho-path.mjs";     per frame: HO.resetIds(); HO.mood("grave") for FOG, HO.mood("night") for BACK; const G = HW.path("FOG", t, { travel });
//   views: FOG (7, side view, they walk to the right) | BACK.A BACK.B (22: the same path toward us between tall hedges) | BACK.foot (22 insert: the earth from above, the foot at [540, 1080])
//   -> { back, mid, front, light, at(name, i) }      DRAW ORDER: G.back -> G.mid (prints, wet earth) -> people, crabs -> G.front (thin fog at the ankles, low grass under y 1750; never near a face) -> G.light -> HO.grade() HO.vignette() HO.grain()
//   o:  travel px     FOG: how far they have walked, rising (about 150-190 px a second). Path, stones, prints slide left 1:1, pines and hills slower. Endless. A planted foot must slide left by the same px.
//       prints        FOG: default = two trails that follow travel: the samurai's big sandals (step 235) and Hoichi's (step 150); a print shows when the foot has left it and fills with black water one step later. Or your own [{ x, y, k, ang: 90, side, big, fill 0..1 | t0 }], or false
//       run           BACK.A / B: how far the camera has gone back before the boy, in hedge steps (rising; walking about 0.9 a second, running 2.2). Default 0 = standing
//       lantern       BACK: { x, y, k } the priest's far lantern (default the plan's [840, 760], k 1). Smaller k = farther away, 0 = gone
//       ink 0..3      BACK.foot: how many black drops lie on the earth beside the foot, 1.4 = the second one is spreading
//       wind -1..1    mist 0..1.5    moon false (no moon)    grey: true
//   at: "moon" [x, y, r] | "lantern" [x, y] | "feet" y | "print", i -> [x, y] (i = 0 the newest of the samurai's) | "drop", i -> [x, y]
//   prints({ list, t }) = the one of legend-ho-graves.mjs, again here.
// Pure functions of (t, numbers). 60-130 KB a view.
import * as HO from "./legend-ho-look.mjs";
import * as HP from "./legend-ho-plan.mjs";
import * as HG from "./legend-ho-graves.mjs";
const { M, E, hash, mix, clamp, lerp, uid } = HO, { fill, line, sp, cut, lump, radial, vert, pack } = HG;
export const prints = HG.prints;
const R = Math.round, R1 = (v) => Math.round(v * 10) / 10, O = (v) => Math.round(v * 100) / 100, j = (s, a = 1) => (hash(s) * 2 - 1) * a, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, wrap = (a, b) => ((a % b) + b) % b;
const soft = (c, a) => [[0, c, a], [0.3, c, a * 0.62], [0.6, c, a * 0.24], [0.82, c, a * 0.06], [1, c, 0]], box = (f, y = -90, h = 2100, x = "") => `<rect x="-90" y="${R(y)}" width="1260" height="${R(h)}" fill="${f}"${x}/>`;
const go = (x, svg, y = 0, k = 1) => `<g transform="translate(${R1(x)} ${R1(y)})${k === 1 ? "" : ` scale(${Math.round(k * 1e4) / 1e4})`}">${svg}</g>`;
// things that slide past: every `gap` px one, at world place i * gap; f = their speed
const slots = (travel, f, gap, make, w = 420) => { let g = ""; const T = travel * f, i0 = Math.floor((T - w) / gap), i1 = Math.ceil((T + 1080 + w) / gap); for (let i = i0; i <= i1; i++) { const s = make(wrap(i, 997), i); if (s) g += go(i * gap - T, s); } return g; };
// a bank of fog: a cut, rolling top edge, fading downward; it drifts
const bank = (y, h, amp, col, a, sd, sh) => { const P = []; for (let x = -100; x <= 1190; x += 60) { const X = x + sh; P.push([x, y - amp * (0.55 * Math.sin(X * 0.0061 + sd) + 0.3 * Math.sin(X * 0.0137 + sd * 2) + 0.15 * Math.abs(Math.sin(X * 0.021 + sd * 3)))]); } const [u, d] = vert(y - amp, y + h, [[0, col, a], [0.35, col, a * 0.62], [1, col, 0]]); return `${d}<path d="${sp(P, false)}L1190,${R(y + h)}L-100,${R(y + h)}Z" fill="${u}"/>`; };
const ridge = (y, amp, sd, sh, col, st = 45) => { const P = []; for (let x = -100; x <= 1190; x += st) { const X = x + sh; P.push([x, y - amp * (0.6 * Math.sin(X * 0.0034 + sd) + 0.28 * Math.sin(X * 0.0083 + sd * 2.1) + 0.12 * Math.sin(X * 0.019 + sd))]); } return `<path d="${sp(P, false)}L1190,2010L-100,2010Z" fill="${col}"/>`; };
// the two trails of shot 7
export const trail = (travel, { x, step, k, y, big = false }) => { const l = []; for (let i = Math.floor((travel + x) / step); i * step > travel - 160; i--) { const X = i * step - travel; l.push({ x: X, y: y + (wrap(i, 2) ? 13 : -13), k, ang: 90 + j(wrap(i, 99), 6), side: wrap(i, 2) ? 1 : -1, big, sq: 0.44, fill: sm((x - X - step * 0.55) / (step * 1.25)) }); } return l; };
function fog(t, o) {
  const V = HP.VIEWS.FOG, tv = o.travel ?? 0, wind = o.wind ?? 0.3, mi = o.mist ?? 1, moon = [236, 330, 92], hz = 1010, fy = V.feetY, grey = !!o.grey, c = { t, rain: 0, lan: null, wind, grey, ms: -1, deep: 0.3 }, F0 = mix(M.skyLow, M.seaLit, 0.5), F1 = mix(F0, M.moon, 0.32); let back = "", mid = "", front = "", light = "";
  const list = Array.isArray(o.prints) ? o.prints : o.prints === false ? [] : [...trail(tv, { x: V.sam[0] - 10, step: 235, k: 104, y: fy + 6, big: true }), ...trail(tv, { x: V.hoichi[0] - 10, step: 150, k: 66, y: fy + 34 })];
  const at = (n, i = 0) => { const v = { moon, feet: fy, print: list[i] && [list[i].x, list[i].y] }[n]; if (v === undefined) throw new Error(`path.at: no "${n}" in FOG`); return v; };
  if (grey) return { view: "FOG", back: box(M.sky) + `<circle cx="${moon[0]}" cy="${moon[1]}" r="${moon[2]}" fill="${M.moon}"/>` + box(F0, 900, 700) + box(M.grass, 1500, 500) + box(M.path, 1595, 130) + slots(tv, 1, 560, (i) => HG.stone(["slab", "tower", "pillar"][i % 3], 200, 1590, 170, i, { c })), mid: prints({ list, t }), front: "", light: "", at };
  back += HG.sky(t, { moon, hz }, c);
  back += ridge(900, 90, 1.2, tv * 0.05, mix(M.tree, F0, 0.62)) + bank(960, 300, 34, F1, 0.5 * mi, 2, tv * 0.07 + t * 9);
  // the second hill with a row of far pines, half drowned in fog
  back += ridge(1090, 70, 3.4, tv * 0.14, mix(M.tree, F0, 0.4)) + `<g opacity="0.5">` + slots(tv, 0.14, 330, (i) => HG.pine(80 + 120 * hash(i), 1120 + 30 * hash(i + 3), 150 + 90 * hash(i + 5), hash(i) > 0.4 ? 1 : -1, i % 7, t, { wind, far: 1 }), 300) + `</g>` + bank(1140, 330, 46, F1, 0.62 * mi, 5, tv * 0.2 - t * 13);
  // a pale patch behind the two, so their outline reads
  { const [u, d] = radial(soft(mix(F1, M.moon, 0.25), 0.62), { x: 640, y: 900, r: 760 }); back += d + box(u); }
  // bent pines on the slope behind the path, their crowns above or beside the heads, pale
  back += ridge(1370, 46, 0.4, tv * 0.42, mix(M.grass, F0, 0.34)) + `<g opacity="0.62">` + slots(tv, 0.42, 860, (i) => HG.pine(150 + 160 * hash(i + 1), 1430, 640 + 200 * hash(i + 2), i % 3 ? 1 : -1, 3 + (i % 5), t, { wind, far: 0.9 }), 760) + `</g>` + bank(1440, 260, 40, F1, 0.6 * mi, 8, tv * 0.5 + t * 16);
  // the bank of the path, the path itself
  const top = (x) => 1522 + 12 * Math.sin((x + tv) * 0.0062) + 6 * Math.sin((x + tv) * 0.017 + 1), pe = (x, y, a, q) => y + a * Math.sin((x + tv) * 0.011 + q) + a * 0.5 * Math.sin((x + tv) * 0.029 + q * 2), edge = (f, st = 45) => { const P = []; for (let x = -100; x <= 1190; x += st) P.push([x, f(x)]); return P; };
  const [gu, gd] = vert(1510, 1960, [[0, mix(M.grass, F0, 0.2)], [0.25, mix(M.grass, M.grassD, 0.45)], [1, mix(M.grassD, M.ink, 0.35)]]); back += `${gd}<path d="${sp(edge(top), false)}L1190,2010L-100,2010Z" fill="${gu}"/>`;
  for (const [i, y] of [1540, 1566, 1590].entries()) back += HG.row(y, 40 + 8 * i, 60, i * 9 + 3, t, wind, i % 2 ? mix(M.grass, M.grassLit, 0.4) : mix(M.grassD, M.grass, 0.4), { sh: -tv, jy: 14 });
  const A = edge((x) => pe(x, 1604, 7, 0)), B = edge((x) => pe(x, 1744, 9, 2)).reverse(), [pu, pd] = vert(1590, 1750, [[0, mix(M.path, F0, 0.25)], [0.4, M.path], [1, mix(M.pathD, M.path, 0.35)]]); back += `${pd}<path d="${sp(A, false)}L${sp(B, false).slice(1)}Z" fill="${pu}" stroke="${mix(M.grassD, M.ink, 0.45)}" stroke-width="5"/>`;
  back += slots(tv, 1, 300, (i) => { let d = "", e = "", l = ""; for (let q = 0; q < 6; q++) { const X = 300 * hash(i * 3 + q), Y = 1622 + 112 * hash(i * 5 + q * 3), r = 5 + 12 * hash(i + q * 7); d += lump(X, Y, r, r * 0.5, i + q, 6); e += lump(X - r * 0.15, Y - r * 0.16, r * 0.6, r * 0.22, i + q + 9, 5); } for (let q = 0; q < 4; q++) { const X = 300 * hash(i * 7 + q), Y = 1625 + 100 * hash(i * 2 + q * 3); l += `M${R(X)},${R(Y)}q${R(40 + 30 * hash(q + i))},${R(j(i + q, 9))} ${R(90 + 50 * hash(q))},${R(j(i + q + 4, 6))}`; } return line(l, M.pathD, 4, 0.6) + `<path d="${d}" fill="${M.stone}" stroke="${mix(E.ink, M.pathD, 0.2)}" stroke-width="3"/>` + fill(e, M.stoneLit); }, 340);
  back += slots(tv, 1, 1130, (i) => HG.puddle(240 + 200 * hash(i), 1712, 105, i * 3 + 1, t, c), 500);
  // small stone markers and silver grass along the far edge
  back += slots(tv, 0.96, 470, (i) => { const k = ["slab", "tower", "pillar", "slab", "fallen", "tower"][i % 6], h = [128, 205, 170, 100, 74, 160][i % 6]; return HG.stone(k, 190 + 90 * hash(i), 1598, h, 40 + i % 12, { lean: j(i + 2, 8), c }) + (i % 2 ? HG.reed(360 + 60 * hash(i), 1604, 250 + 60 * hash(i + 1), i % 9, t, wind) : ""); }, 520);
  mid += prints({ list, t });
  front += bank(1690, 150, 16, F1, 0.34 * mi, 3, tv * 1.05 + t * 22) + HG.mistOf(t, { y: 1660, h: 110, n: 5, a: 0.22 * mi, seed: 6, wind: -30 });
  const lo = (y, h, n, sd, col, f) => HG.row(y, h, n, sd, t, wind, col, { sh: -tv * f, jy: 16 }); front += lo(1840, 105, 46, 51, mix(M.grassD, M.ink, 0.25), 1.15) + lo(1905, 130, 46, 61, mix(M.grassD, M.grass, 0.45), 1.25) + lo(1975, 150, 50, 71, mix(M.grassD, M.ink, 0.5), 1.4);
  { const [u, d] = radial(soft(mix(M.moon, M.seaLit, 0.3), 0.26), { x: moon[0], y: moon[1] + 120, r: 1100 }); light += d + box(u, -90, 1500, ` style="mix-blend-mode:screen"`); }
  return { view: "FOG", back, mid, front, light, at };
}
// ---------------------------------------------------------------- shot 22: the path between the hedges. s = nearness (1 = at our feet)
const YH = 742, Yo = (s) => YH + s * 1230, CX = (s) => lerp(846, 520, Math.pow(clamp(s, 0, 1.4), 0.42)), HWd = (s) => 10 + s * 400;
// one hedge bush about 100 px wide, foot at 0,0; lit from the moon at the left
function bush(sd, u) { const n = 17, P = [[-54, 4]]; for (let i = 0; i < n; i++) { const a = Math.PI * (1 + i / (n - 1)), q = 1 + (i % 2 ? 0.1 : -0.07) + j(sd * 3 + i, 0.07); P.push([Math.cos(a) * 55 * q, -84 + Math.sin(a) * 92 * q * (0.9 + 0.2 * hash(sd))]); } P.push([54, 4]); const d = sp(P), id = uid("b"), F = (c) => mix(c, M.skyLow, u * 0.34); let l1 = "", l2 = "", lf = "", dk = "";
  for (let i = 0; i < 6; i++) { const X = -34 + 62 * hash(sd + i * 3), Y = -26 - 128 * hash(sd + i * 5), r = 13 + 9 * hash(sd + i); dk += lump(X + 5, Y + 7, r * 1.15, r * 0.9, sd + i, 9, 0.2); l1 += lump(X, Y, r, r * 0.72, sd + i + 30, 9, 0.22); l2 += lump(X - r * 0.25, Y - r * 0.28, r * 0.55, r * 0.32, sd + i + 60, 8, 0.25); }
  for (let i = 0; i < 16; i++) { const X = -48 + 96 * hash(sd + i * 7), Y = -12 - 150 * hash(sd + i * 9), a = j(sd + i, 3); lf += `M${R1(X)},${R1(Y)}q${R1(2.5 + a)},-3.4 6,${R1(-1 + a * 0.4)}q-3,3 -6,${R1(1 - a * 0.4)}z`; }
  return `<clipPath id="${id}"><path id="${id}p" d="${d}"/></clipPath><g clip-path="url(#${id})"><use href="#${id}p" fill="${F(mix(M.tree, M.treeD, 0.45))}"/>${fill(dk, F(M.treeD), 0.9)}${fill(l1, F(M.tree))}${fill(l2, F(mix(M.tree, M.treeLit, 0.62)), 0.9)}${fill(lf, F(M.treeLit), 0.7)}<path d="M-70,6V-30Q-30,-16 0,-24T70,-34V6Z" fill="${F(mix(M.treeD, M.ink, 0.5))}" opacity="0.8"/></g><use href="#${id}p" fill="none" stroke="${mix(E.ink, M.skyLow, u * 0.3)}" stroke-width="1.7"/>`; }
function backView(view, t, o) {
  const V = HP.VIEWS.BACK, run = o.run ?? 0, wind = o.wind ?? 0.25, mi = o.mist ?? 1, lp = o.lantern ?? {}, lx = lp.x ?? V.A.lanternFar[0], ly = lp.y ?? V.A.lanternFar[1], lk = lp.k ?? 1, moon = [236, 262, 68], c = { t, rain: 0, lan: null, wind, grey: !!o.grey, ms: -1, deep: 0.24 }; let back = "", mid = "", front = "", light = "";
  const at = (n) => { const v = { moon, lantern: [lx, ly], feet: 1920 }[n]; if (v === undefined) throw new Error(`path.at: no "${n}" in ${view}`); return v; }, S = [0.004, 0.02, 0.05, 0.1, 0.18, 0.3, 0.46, 0.66, 0.9, 1.1], side = (q, e = 0) => S.map((s) => [CX(s) + q * (HWd(s) + e * s), Yo(s)]);
  back += HG.sky(t, { moon, hz: YH + 40 }, c);
  const hill = (y, h, sd, col) => { const P = []; for (let x = -100; x <= 1190; x += 86) P.push([x, y - h * (0.6 * Math.sin(x * 0.006 + sd) + 0.4 * Math.sin(x * 0.015 + sd * 2))]); return `<path d="${sp(P, false)}L1190,1200L-100,1200Z" fill="${col}"/>`; }; back += hill(690, 44, 1, mix(M.tree, M.skyLow, 0.55)) + hill(724, 22, 3.6, mix(M.treeD, M.skyLow, 0.35)) + HG.mistOf(t, { y: 735, h: 90, n: 5, a: 0.36 * mi, seed: 4, wind: 9 });
  const [gu, gd] = vert(YH, 1960, [[0, mix(M.grass, M.skyLow, 0.2)], [0.25, mix(M.grassD, M.grass, 0.4)], [1, mix(M.grassD, M.ink, 0.4)]]); back += gd + box(gu, YH, 1300);
  const [pu, pd] = vert(YH, 1960, [[0, mix(M.path, M.skyLow, 0.2)], [0.3, mix(M.path, M.pathD, 0.3)], [1, mix(M.pathD, M.ink, 0.18)]]); back += `${pd}<path d="${sp(side(-1), false, 0.15)}L${sp(side(1).reverse(), false, 0.15).slice(1)}Z" fill="${pu}" stroke="${mix(M.grassD, M.ink, 0.5)}" stroke-width="5"/>`;
  // ruts, and what lies on the path: it moves away while he comes toward us
  for (const q of [-0.42, 0.36]) back += line(sp(S.map((s) => [CX(s) + q * HWd(s) + 5 * Math.sin(s * 30), Yo(s)]), false), M.pathD, 9, 0.6);
  const N = 10, st = []; for (let i = 0; i < N; i++) { const w = i + run, z = wrap(w, N), id = Math.floor(w / N) * 7 + i, s = 1.36 / (1 + 0.72 * z); st.push({ s, z, id: wrap(id, 991) }); } st.sort((a, b) => a.s - b.s);
  let near = ""; for (const { s, id } of st) { let d = "", e = ""; for (let q = 0; q < 7; q++) { const X = CX(s) + HWd(s) * j(id * 3 + q, 0.88), Y = Yo(s) + s * 150 * j(id + q * 5), r = s * (9 + 20 * hash(id + q * 9)); d += lump(X, Y, r, r * 0.5, id + q, 6); e += lump(X - r * 0.15, Y - r * 0.18, r * 0.6, r * 0.24, id + q + 9, 5); } back += `<path d="${d}" fill="${M.stoneD}" stroke="${mix(E.ink, M.pathD, 0.2)}" stroke-width="${R1(1 + 3 * s)}"/>` + fill(e, M.stone); if (id % 4 === 1) back += HG.puddle(CX(s) + HWd(s) * 0.4, Yo(s), 190 * s, id, t, c); }
  // far end of the hedges, then bush after bush
  for (const q of [-1, 1]) { const P = [0.022, 0.05, 0.09, 0.14, 0.2].map((s) => [CX(s) + q * (HWd(s) + 8), Yo(s)]), T = [0.2, 0.16, 0.12, 0.085, 0.055, 0.03, 0.022].map((s, i) => [CX(s) + q * (HWd(s) + s * 460), Yo(s) - s * (1420 + 260 * hash(i + q)) - 6]); back += `<path d="${sp(P, false)}L${sp(T, false).slice(1)}Z" fill="${mix(M.treeD, M.skyLow, 0.22)}" stroke="${mix(E.ink, M.skyLow, 0.25)}" stroke-width="3"/>`; }
  { const [u, d] = radial(soft(E.halo, 0.8 * Math.min(1, lk)), { x: lx, y: ly, r: 190 * Math.sqrt(lk) + 1 }); if (lk > 0.02) back += d + box(u, 540, 480, ` style="mix-blend-mode:screen"`); }
  for (const { s, id, z } of st) { const u = sm((z - 1) / 8), k = s * 7.4; let g = ""; for (const q of [-1, 1]) { const x = CX(s) + q * (HWd(s) + s * 300) + s * 5 * Math.sin(t * 0.9 + id + q), kk = k * (0.94 + 0.16 * hash(id + q * 2)); if (x < -60 * k || x > 1080 + 60 * k) continue; g += go(x, bush((id * 2 + (q > 0 ? 1 : 0)) % 37 + 1, u), Yo(s), kk) + fill(HG.tuft(x - 48 * k, x + 48 * k, Yo(s) + 6 * k * 0.4, 21 * k, 13, id + q, t, wind), mix(M.grassD, M.grass, 0.35)); } const f = sm((N - z) / 1.4); near += f < 0.99 ? `<g opacity="${O(f)}">${g}</g>` : g; }
  // the far paper lantern, swinging in an old man's hand
  const sw = 4 * Math.sin(t * 2.3) * lk; if (lk > 0.02) near = near + `<g transform="translate(${R1(lx + sw)} ${R1(ly)}) scale(${O(lk)})"><path d="M0,-34V-17" stroke="${E.ink}" stroke-width="4"/><path d="M-10,-17Q-17,0 -10,17H10Q17,0 10,-17Z" fill="${E.flame}" stroke="${E.ink}" stroke-width="3.5"/><path d="M-5,-9Q-8,1 -4,11H4Q8,1 5,-9Z" fill="${E.flameCore}"/><path d="M-11,-6H11M-12,5H12" stroke="${E.flameEdge}" stroke-width="2" opacity="0.7"/></g>` + ((k, [u, d]) => d + `<rect x="${R(lx - 130)}" y="${R(ly - 130)}" width="260" height="260" fill="${u}" style="mix-blend-mode:screen"/>`)(0, radial(soft(E.halo, 0.7), { x: lx, y: ly, r: 120 * lk + 1 })) + `<path d="${lump(CX(0.05), Yo(0.05) + 4, 30, 5, 3, 8)}" fill="${E.flame}" opacity="0.55"/>`;
  back += near + `<rect x="-90" y="-90" width="1260" height="2100" fill="${mix(M.seaD, M.ink, 0.6)}" opacity="0.14"/>`;
  front += HG.mistOf(t, { y: 1800, h: 180, n: 4, a: 0.2 * mi, seed: 9, wind: 18 }); { const [u, d] = vert(1650, 1960, [[0, M.ink, 0], [1, M.ink, 0.5]]); front += d + box(u, 1640, 370); }
  { const [u, d] = radial(soft(mix(M.moon, M.seaLit, 0.3), 0.24), { x: moon[0], y: moon[1] + 200, r: 1000 }); light += d + box(u, -90, 1500, ` style="mix-blend-mode:screen"`); }
  return { view, back, mid, front, light, at };
}
// ---------------------------------------------------------------- the earth from above
const DROPS = [[738, 1010, 30], [706, 1196, 22], [800, 1124, 17]];
function foot(t, o) {
  const wind = o.wind ?? 0.25, ink = o.ink ?? 0, c = { t, rain: 0, lan: null, wind }; let g = "", d = "", e = "", l = "", b = "", h = "";
  const at = (n, i = 0) => { const v = { drop: DROPS[i]?.slice(0, 2), feet: 1080 }[n]; if (v === undefined) throw new Error(`path.at: no "${n}" in BACK.foot`); return v; };
  g += box(mix(M.path, M.pathD, 0.4)); for (let i = 0; i < 7; i++) (i % 2 ? (d += lump(hash(i * 3) * 1080, hash(i * 5 + 1) * 1920, 330, 190, i, 12, 0.25)) : (e += lump(hash(i * 3) * 1080, hash(i * 5 + 1) * 1920, 260, 140, i, 12, 0.25))); g += fill(d, M.pathD, 0.6) + fill(e, M.path, 0.75); d = e = "";
  for (let i = 0; i < 9; i++) { const X = hash(i * 7 + 2) * 1080, Y = hash(i * 4 + 5) * 1920; l += `M${R(X)},${R(Y)}l${R(j(i, 60))},${R(50)}l${R(j(i + 3, 70))},${R(44)}l${R(j(i + 6, 50))},${R(60)}`; } g += line(l, mix(M.pathD, M.ink, 0.35), 5, 0.55);
  g += HG.puddle(170, 640, 250, 7, t, c).replace(/^/, `<g transform="translate(0 -900) scale(1 2.4)">`) + "</g>";
  for (let i = 0; i < 46; i++) { const X = hash(i * 2.3) * 1120 - 20, Y = hash(i * 3.9 + 4) * 1920, r = 8 + 30 * hash(i * 5.1) ** 2; if (Math.hypot(X - 540, (Y - 1080) * 0.8) < 190) continue; d += lump(X, Y, r, r * 0.78, i, 8, 0.2); e += lump(X - r * 0.2, Y - r * 0.2, r * 0.55, r * 0.4, i + 9, 6); h += lump(X + r * 0.25, Y + r * 0.35, r, r * 0.75, i, 8, 0.2); } g += fill(h, M.ink, 0.45) + `<path d="${d}" fill="${M.stoneD}" stroke="${E.ink}" stroke-width="4.5"/>` + fill(e, M.stone);
  // a few dead leaves and straws
  for (let i = 0; i < 6; i++) { const X = 90 + 900 * hash(i * 9 + 1), Y = 120 + 1700 * hash(i * 6 + 2); if (Math.hypot(X - 540, Y - 1080) < 240) continue; b += `<g transform="translate(${R(X)} ${R(Y)}) rotate(${R(360 * hash(i))})"><path d="M-44,0Q-10,-26 44,0Q-6,24 -44,0Z" fill="${i % 2 ? M.reedD : M.rustD}" stroke="${E.ink}" stroke-width="4.5"/><path d="M-56,1L36,0M-14,-2L0,-11M4,0L16,9" stroke="${E.ink}" stroke-width="2.6" fill="none"/></g>`; } g += b;
  // grass leans in from the two sides
  for (const [x, q] of [[-30, 1], [1110, -1]]) for (let i = 0; i < 5; i++) { const Y = 160 + i * 420 + 60 * hash(i + q); g += `<g transform="translate(${x} ${R(Y)}) rotate(${q * (72 + 14 * hash(i))})">${fill(HG.tuft(-120, 120, 0, 230, 15, i * 3 + q + 5, t, wind * 0.4), mix(M.grassD, M.ink, 0.25))}${fill(HG.tuft(-110, 110, 6, 185, 12, i * 5 + q + 9, t, wind * 0.4), M.grass)}</g>`; }
  // black drops of his brush
  for (const [i, [X, Y, r]] of DROPS.entries()) { const u = sm((ink - i) * 1.4); if (u < 0.02) continue; let s = lump(X, Y, r * (0.4 + 0.6 * u), r * 0.8 * (0.4 + 0.6 * u), i + 3, 11, 0.16); for (let q = 0; q < 6; q++) { const a = q * 1.05 + i, D = r * (1 + 0.7 * hash(q + i)) * (0.5 + 0.5 * u); s += lump(X + Math.cos(a) * D, Y + Math.sin(a) * D * 0.8, r * 0.13, r * 0.11, q, 5); } g += fill(s, E.mark) + line(`M${R(X - r * 0.4)},${R(Y - r * 0.3)}q${R(r * 0.25)},${R(-r * 0.2)} ${R(r * 0.5)},${R(-r * 0.1)}`, M.seaLit, 3.5, 0.7 * u); }
  const [u, dd] = radial([[0, M.ink, 0], [0.5, M.ink, 0.05], [1, M.ink, 0.55]], { x: 540, y: 1020, r: 1150 }), [w, wd] = radial(soft(mix(M.moon, M.seaLit, 0.35), 0.24), { x: 470, y: 960, r: 620 });
  return { view: "BACK.foot", back: g + dd + box(u), mid: "", front: "", light: wd + box(w, -90, 2100, ` style="mix-blend-mode:screen"`), at };
}
export function path(view, t, o = {}) { const G = view === "FOG" ? fog(t, o) : view === "BACK.foot" || view === "foot" ? foot(t, o) : view === "BACK.A" || view === "BACK.B" ? backView(view, t, o) : null; if (!G) throw new Error(`path: no view "${view}" (have FOG, BACK.A, BACK.foot, BACK.B)`); return { ...G, back: pack(G.back), mid: pack(G.mid), front: pack(G.front), light: pack(G.light) }; }

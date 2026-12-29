// "The Sin-Eater" (Welsh border, about 1700): THE LOOK. Opus 5.6, 29 Dec 2026. Truth = storyboards/series/legend/sin-eater/design/DESIGN.md + RESULTS.md.
// SNOW LIGHT IS BLUE, FIRE IS ORANGE, THE LAST MORNING IS GOLD. Red hair and one green eye are the only loud colours; Tess alone wears yellow.
// ============================== USAGE ==============================
//   import * as SL from "./legend-sin-look.mjs";   per frame: SL.resetIds(); SL.mood("snow") FIRST; draw; one <svg viewBox="0 0 1080 1920"> with SL.defs(); then SL.vignette() + SL.grain(seed)
//   mood(a, b = a, u = 0)   snow (hard blue-white window) fire1 fire2 fire3 (the sun goes, the hearth wins) storm (open door against fire) night (one candle) pre (cold green-grey before dawn) sun (gold)
//   Y  the shot's colours   out: sky0 sky1 sky2 hill flake · room: stone stoneL stoneD mort beam beamL beamD plank plankL plankD table tableL tableD linen linenS linenL iron ironL · fire 0..1, key (light colour) rim (edge light)
//      people: skin.. (Tess) mskin.. (Father) oskin.. (the old man) dead.. (Mama on the table) her.. (Mama alive) red.. (their hair) grey.. dark.. (Father's hair) yel.. shawl.. vest.. shirt.. sack.. trou.. boot.. coatA.. coatB.. crust.. (S shade, L light, D deepest) · green greenL vein
//   stoneWall(x0, y0, x1, y1, seed, size)   memo'd wall of field stones, whitewashed    beam(P, w)    planks(...)     inkHatch(P, ang, len, n, w, c)
// ===================================================================
import * as YW from "./legend-yel-look.mjs";
export const { cv, curve, brush, brushD, fillP, line, oval, clipTo, along, mix, lerp, clamp, hash, uid, defs, vignette, grain, R1, R2, ss, sm, glow, shade, rect, polyD, poly, lines, cam, grp, g, K, hit, shake, flick, L2, TAU, D2R, mul, specks, cap, hatch, hand, shp, tube, limbs, grad, fog, puff, breathing } = YW;
export const INK = "#120d12";
export const resetIds = () => YW.resetIds();
//            sky top, middle, low             hill       flake      room: multiply, towards, how much      people: multiply, towards, how much    key light   rim        fire
const MO = {
  snow:  ["#9fc4ea", "#cfe4f8", "#eef7ff", "#a8c0dc", "#ffffff", ["#c4d8f4", "#1c3468", .2], ["#eef2ff", "#38589c", .08], "#cfe6ff", "#a8d4ff", 0],
  fire1: ["#5f7cba", "#a3a4d0", "#f0b48c", "#6c7cac", "#e4ecff", ["#e8b48c", "#241430", .27], ["#ffe2c4", "#5a2430", .1], "#ffab54", "#ff9440", .75],
  fire2: ["#1f2e62", "#4c4c8c", "#a8608c", "#34407c", "#c4d0f4", ["#d89868", "#1a0e28", .37], ["#ffd2a4", "#541a28", .13], "#ff9636", "#ff8a30", 1],
  fire3: ["#182656", "#304680", "#54649c", "#28386c", "#c8d8f8", ["#d88c58", "#180c26", .34], ["#ffcc9c", "#541828", .13], "#ff8c2c", "#ff8428", 1],
  storm: ["#14224e", "#28467f", "#4c74ac", "#24406f", "#dcebff", ["#a49cb0", "#101a44", .34], ["#e8dcdc", "#243468", .15], "#9cc4f8", "#8cc0ff", .55],
  night: ["#060b22", "#10204c", "#2a4682", "#18305e", "#c4d8f8", ["#96908c", "#0a1032", .46], ["#ffdcb4", "#1c1c4a", .16], "#ffc060", "#88b0ec", .3],
  pre:   ["#1c3a5c", "#3a6c84", "#84aeb0", "#3c6474", "#dcecf0", ["#8ca4a8", "#0c2432", .4], ["#d4e0e0", "#1c4454", .2], "#a8d0d0", "#a0dce0", .12],
  sun:   ["#ffd27c", "#ffe6a4", "#fff6d8", "#eebc78", "#ffffff", ["#ffdca0", "#5c2c20", .13], ["#fff0d4", "#a05020", .05], "#ffd070", "#ffd884", 0],
};
const ROOM = { stone: "#8f9298", stoneL: "#b9bcc0", stoneD: "#5f6470", mort: "#3b3d48", beam: "#54392c", beamL: "#7c5840", beamD: "#2e1e1c", plank: "#8a6244", plankL: "#ac8258", plankD: "#56392c", table: "#93633c", tableL: "#bd8a54", tableD: "#5a3826", linen: "#eceae4", linenS: "#a9adbc", linenL: "#ffffff", linenD: "#767c94", iron: "#4c4e58", ironL: "#8c909c", ironD: "#26262e", clay: "#a4694a", clayS: "#643c30", snow: "#f0f6ff", snowS: "#b4c8e8" };
const PEOPLE = {
  skin: "#f3bd98", skinS: "#bf7562", skinL: "#ffdfbc", mskin: "#d99f78", mskinS: "#93594a", mskinL: "#f0c398", oskin: "#c79c74", oskinS: "#7d5344", oskinL: "#e2c096", dead: "#cdd3dc", deadS: "#8389a2", deadL: "#eef3f6", deadD: "#535872", her: "#f7cfb2", herS: "#c88874", herL: "#ffe9d2",
  red: "#c4481f", redS: "#7c2418", redL: "#ee7a38", grey: "#a5a5a8", greyS: "#62636e", greyL: "#d6d8d8", dark: "#32241f", darkS: "#1a1214", darkL: "#64493a", white: "#c4c4c4", whiteS: "#80828c", lip: "#b85a50",
  yel: "#d39c26", yelS: "#8c5a1c", yelL: "#f2c450", shawl: "#6a4030", shawlS: "#3f2422", shawlL: "#94614a", apron: "#dcb868", vest: "#33548c", vestS: "#1d3058", vestL: "#527cb8", shirt: "#ece4d4", shirtS: "#a29a9c", shirtL: "#fffaf0", trou: "#5c4c42", trouS: "#362c2c", trouL: "#84705c", boot: "#6a4230", bootS: "#3a2422", bootL: "#96664a", sock: "#a49a90", sockS: "#645c5c",
  sack: "#a07c50", sackS: "#5f4632", sackL: "#c7a470", sackD: "#3c2a22", patch: "#7a4e38", rope: "#c2a068", ropeS: "#765634", coatA: "#363c48", coatAS: "#1c1f2a", coatAL: "#586072", coatB: "#5c4030", coatBS: "#33221e", coatBL: "#84604a", hat: "#221f28", hatL: "#4c4858",
  crust: "#b8763a", crustS: "#6c3a1c", crustL: "#e6ae62", crustD: "#2c1510", crumb: "#e8c488", loaf: "#5a3422", loafS: "#2e1a16", loafL: "#925a34",
};
// his wounds and her eye take the mood only a little
const HIM = { green: "#35c24a", greenL: "#a4ff8a", greenD: "#0e5c2c", vein: "#17101a", veinL: "#46304a", goo: "#1c1418", tooth: "#e0cc98", toothS: "#96774a", gum: "#6c2a30", hole: "#0c0608", coal: "#1b181c", coalL: "#4a4650", ember: "#ff6a24", collar: "#a03c26", collarS: "#5c1e1a", collarL: "#d0643c", brass: "#e2b04c", brassS: "#8a5c20", silver: "#c8d0da", silverS: "#707a8c" };
export const Y = {}; export const MOODS = Object.keys(MO); let NOW = ["snow", "snow", 0];
export function mood(a = "snow", b = a, u = 0) {
  const A = MO[a], B = MO[b]; if (!A || !B) throw new Error(`sin look: no mood "${a}" / "${b}"`); u = clamp(u); NOW = [a, b, u]; YW.mood("night"); const M = (f) => (u <= 0 || a === b ? f(A) : u >= 1 ? f(B) : mix(f(A), f(B), u));
  ["sky0", "sky1", "sky2", "hill", "flake"].forEach((k, i) => { Y[k] = M((q) => q[i]); }); Y.key = M((q) => q[7]); Y.rim = M((q) => q[8]); Y.fire = lerp(A[9], B[9], u);
  const all = (S, i, m = 1, w = 0) => { for (const k in S) Y[k] = M((q) => mix(mul(S[k], w ? mix("#ffffff", q[i][0], w) : q[i][0]), q[i][1], q[i][2] * m)); };
  all(ROOM, 5); all(PEOPLE, 6); all(HIM, 6, .5, .5); Y.ink = INK; return Y;
}
mood();
export const moodNow = () => NOW;
export const st = (P, w, c, o = 1) => `<path d="${curve(P, [], false)}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${R2(o)}"` : ""}/>`;
export const pen = (P, w, c = INK, o = 1) => brush(P, P.map((_, i) => (i === 0 || i === P.length - 1 ? w * .15 : w)), c, o);
export function rimOn(d, dx, dy, col, a = 1) { const m = uid("rm"); return `<mask id="${m}"><path d="${d}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(${R1(dx)} ${R1(dy)})"/></mask><path d="${d}" fill="${col}" opacity="${R2(a)}" mask="url(#${m})"/>`; }
export function clipOut(d, inner) { const m = uid("co"); return `<mask id="${m}" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="5000" height="6000"><rect x="-2000" y="-2000" width="5000" height="6000" fill="#fff"/><path d="${d}" fill="#000"/></mask><g mask="url(#${m})">${inner}</g>`; }
// pen strokes side by side along P, all in one direction: the ink shading of the whole film
export const inkHatch = (P, ang, len, n, w, c = INK, a = .55, sd = 1) => { let d = ""; const cx = Math.cos(ang * D2R), sy = Math.sin(ang * D2R); for (let i = 0; i < n; i++) { const p = along(P, (i + .5) / n), l = len * (.55 + .7 * hash(i * 2.3 + sd)), j = (hash(i * 5.1 + sd) - .5) * w * 2; d += brushD([[p[0] + j, p[1]], [p[0] + cx * l * .5 + j - sy * l * .05, p[1] + sy * l * .5 + cx * l * .05], [p[0] + cx * l + j, p[1] + sy * l]], [w * 1.2, w, .4]); } return fillP(d, c, a); };
// ---------- wall, wood: remembered per colour, no ids inside
const MEMO = new Map(); const memo = (key, f) => { let v = MEMO.get(key); if (v === undefined) { v = f(); if (MEMO.size > 60) MEMO.clear(); MEMO.set(key, v); } return v; };
export function stoneWall(x0, y0, x1, y1, seed = 1, size = 150) {
  return memo(["w", x0, y0, x1, y1, seed, size, Y.stone, Y.mort].join(), () => {
    let base = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${Y.mort}"/>`, A = "", Lt = "", Sh = "", In = "", y = y0, r = 0; const B = {};
    while (y < y1) { const h = size * (.52 + .34 * hash(r * 3.1 + seed)); let x = x0 - size * hash(r * 1.7 + seed);
      let i = 0; while (x < x1) { const w = size * (.7 + .95 * hash(i * 2.3 + r * 7.7 + seed)), q = i * 13.7 + r * 5.3 + seed, m = size * .035, j = (n) => (hash(q + n) - .5) * size * .13, X0 = x + m, X1 = x + w - m, Y0 = y + m, Y1 = y + h - m, c = Math.min(w, h) * .2;
        const P = [[X0 + c + j(1), Y0 + j(2) * .5], [lerp(X0, X1, .55), Y0 + j(3) * .6], [X1 - c + j(4), Y0 + j(5) * .5], [X1 + j(6) * .3, lerp(Y0, Y1, .4)], [X1 - c * .6 + j(7), Y1 + j(8) * .4], [lerp(X0, X1, .45), Y1 + j(9) * .4], [X0 + c * .8 + j(10), Y1 + j(11) * .4], [X0 + j(12) * .3, lerp(Y0, Y1, .55)]], d = cv(P), tone = hash(q * 1.9), f = tone < .3 ? mix(Y.stone, Y.stoneD, .35) : tone > .72 ? mix(Y.stone, Y.stoneL, .5) : Y.stone;
        B[f] = (B[f] ?? "") + d; Lt += brushD([P[7], P[0], P[1], P[2]].map(([a, b]) => [a + (a < x + w / 2 ? 5 : -4), b + size * .055]), [.5, size * .035, size * .04, .5]); Sh += brushD([P[3], P[4], P[5], P[6]].map(([a, b]) => [a - 5, b - size * .05]), [.5, size * .1, size * .11, .5]);
        if (hash(q * 4.4) > .35) for (let z = 0; z < 5; z++) { const a = lerp(P[5][0], P[4][0], z / 5), b = P[4][1] - size * .05; In += brushD([[a, b], [a + size * .05, b - size * .1 * (.6 + hash(q + z))]], [size * .012, .4]); }
        if (hash(q * 2.7) > .6) { const a = lerp(X0, X1, .3 + .3 * hash(q)), b = lerp(Y0, Y1, .4); In += brushD([[a, b], [a + size * .07, b + size * .05], [a + size * .05, b + size * .13]], [.5, size * .014, .5]); }
        A += d; x += w; i++; } y += h; r++; }
    return base + `<path d="${A}" fill="none" stroke="${INK}" stroke-width="${R1(size * .034)}" stroke-linejoin="round" opacity=".8"/>` + Object.entries(B).map(([f, d]) => `<path d="${d}" fill="${f}"/>`).join("") + fillP(Sh, Y.stoneD, .6) + fillP(Lt, Y.stoneL, .65) + fillP(In, INK, .6); });
}
export function beam(x0, y0, x1, y1, w0, w1, seed = 1) {   // a rough timber from one end to the other
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a), n = 7, T = [], B = []; for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u), w = lerp(w0, w1, u) / 2, j = (hash(seed + i * 2.1) - .5) * w * .16; T.push([x - nx * (w + j), y - ny * (w + j)]); B.push([x + nx * (w - j), y + ny * (w - j)]); }
  const d = curve([...T, ...B.reverse()], [0, n, n + 1, 2 * n + 1]); B.reverse(); let gr = "", li = ""; for (let i = 0; i < 9; i++) { const v = (i + .5) / 9 - .5, u0 = .02 + .5 * hash(i + seed), u1 = u0 + .25 + .25 * hash(i * 3 + seed), p = (u) => { const w = lerp(w0, w1, u); return [lerp(x0, x1, u) + nx * v * w * .9, lerp(y0, y1, u) + ny * v * w * .9 + 3 * Math.sin(u * 9 + i)]; }; const q = brushD([p(u0), p((u0 + u1) / 2), p(Math.min(.99, u1))], [.5, 3.4, .5]); if (i % 3) gr += q; else li += q; }
  const low = fillP(curve([...B, ...B.slice().reverse().map(([x, y]) => [x - nx * w0 * .34, y - ny * w0 * .34])]), Y.beamD, .8);
  return line(d, 12, INK) + fillP(d, Y.beam) + low + fillP(gr, INK, .55) + fillP(li, Y.beamL, .8) + brush(T.map(([x, y]) => [x + nx * 7, y + ny * 7]), T.map(() => 5), Y.beamL, .7);
}
export function planks(x0, y0, x1, y1, n, seed = 1, vx = 540, persp = .5) {   // floor boards that run away from us
  return memo(["f", x0, y0, x1, y1, n, seed, vx, persp, Y.plank].join(), () => { let s = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${Y.plank}"/>`, ln = "", a = "", li = ""; for (let i = 0; i <= n; i++) { const xb = lerp(x0, x1, i / n), xt = lerp(xb, vx, persp), nb = lerp(x0, x1, (i + 1) / n), nt = lerp(nb, vx, persp), tone = hash(i * 3.7 + seed); if (tone > .6) a += polyD([[xt, y0], [nt, y0], [nb, y1], [xb, y1]]); else if (tone < .25) li += polyD([[xt, y0], [nt, y0], [nb, y1], [xb, y1]]); ln += brushD([[xt, y0], [lerp(xt, xb, .5) + 3 * Math.sin(i), lerp(y0, y1, .5)], [xb, y1]], [3, 6, 9]); for (let z = 0; z < 3; z++) { const v = hash(i * 7 + z * 3 + seed), w = hash(i * 5 + z), p = (q) => [lerp(lerp(xt, nt, w), lerp(xb, nb, w), q), lerp(y0, y1, q)]; ln += brushD([p(v), p(v + .08), p(v + .16)], [.4, 3, .4]); } const v = .2 + .6 * hash(i * 9 + seed), p = (q) => [lerp(lerp(xt, xb, v), lerp(nt, nb, v), q), lerp(y0, y1, v)]; ln += brushD([p(0), p(1)], [5, 5]); } return s + fillP(a, Y.plankD, .5) + fillP(li, Y.plankL, .5) + fillP(ln, INK, .8); });
}
// firelight from below on a head (skull = its outline points)
export const YWunder = (d, skull) => YW.under(d, Math.min(...skull.map((p) => p[1])), Math.max(...skull.map((p) => p[1])), .8);

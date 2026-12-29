// Yuki-onna "Hold my baby" (Japan): THE LOOK. Opus 5.6, 28 Dec 2026. Truth = the project folder's yuki-onna-baby/design/DESIGN.md and design/google/*.
// ALIVE IS WARM (orange, mustard). WHAT THE SNOW HAS TAKEN IS ICE BLUE AND BLACK AT THE ENDS. The mittens are the only red.
// ============================== USAGE ==============================
//   import * as YK from "./legend-yk-look.mjs";   per frame: YK.resetIds(); YK.mood("storm") FIRST; draw; one <svg viewBox="0 0 1080 1920"> with YK.defs(); then YK.vignette() + YK.grain(seed)
//   mood(a, b = a, u = 0)   storm forest weight blade anger ring false pull dead deep w1 w2 w3 morning house.  u 0..1 = the way from a to b
//   Y   the shot's colours: sky skyM skyL far tree treeL snow snowM snowD snowDD (light to dark) rim (cold edge light) warm (how much lantern) + people: straw strawS strawL coat coatS coatL must mustS mustL trou trouS (Kenji) · kim kimS kimL kimP ice iceS (she) · white whiteS whiteD (children) · quilt[] · red redS redL
//   setMan(old, dead)   the colours of the borrowed Oiwa head + hand for Kenji (skin, hair); call before each head
//   tube(P, W, fill, o)  a limb or finger with one ink line      shp(P, fill, w, inner, o)  a closed soft form      hand(o)  the one simple hand      specks / hatch  snow and pen marks inside a form
// ===================================================================
import * as OI from "./legend-oi-look.mjs";
export const { cv, curve, brush, brushD, fillP, line, oval, clipTo, along, mix, lerp, clamp, hash, uid, resetIds, defs, vignette, grain, R1, R2, ss, sm, glow, shade, rect, polyD, poly, lines, cam, grp, g, K, hit, shake, flick, L2, TAU, D2R } = OI;
export const INK = "#0f0d18", L = { orange: "#ff9a3c", core: "#ffe2a0", ice: "#a8dcf4", iceL: "#e6f8ff", gold: "#ffc476" };
const mul = (a, b) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return "#" + x.map((v, i) => Math.round(v * y[i] / 255).toString(16).padStart(2, "0")).join(""); };
export { mul };
//             sky top, middle, low       far hills  trees               snow light .. dark                               people: multiply, towards, how much      cold rim   lantern
const MO = {
  storm:   ["#171338", "#3a2f6e", "#6a5fa6", "#4a4a86", "#15183a", "#2a3160", "#d3dcf4", "#a3b2dd", "#6b7cb8", "#3e4a88", "#f2e8ee", "#2c2a66", .12, "#9fc8f4", 1],
  forest:  ["#0e1a44", "#243a7c", "#4464a8", "#33508c", "#0e1834", "#22345e", "#d6e4f8", "#a0bade", "#6384bc", "#365490", "#c8d6f0", "#1c3270", .22, "#a4d0f8", 0],
  weight:  ["#0c1038", "#1d2a6c", "#34489a", "#2c3c80", "#0c122e", "#1c2852", "#b9c8ee", "#7f95cc", "#4a60a4", "#28387a", "#f0e0dc", "#241f5c", .14, "#88b4f0", 1],
  blade:   ["#070a26", "#111b4c", "#1e2e6c", "#1c2860", "#080c22", "#141e42", "#9db0dc", "#6379b4", "#364a88", "#1c2a60", "#f4e4d8", "#1c1a50", .12, "#7ca8e8", 1],
  anger:   ["#03080e", "#0c2430", "#1f4c56", "#163a44", "#040c12", "#10282e", "#bfe0dc", "#7eb0b4", "#40747c", "#1c444e", "#dfe8e4", "#123c4c", .16, "#9cf0e4", .55],
  ring:    ["#1a1244", "#3c2a78", "#6a50ac", "#4a4490", "#171438", "#2c2a5c", "#c9d6f4", "#98a9de", "#5f70b8", "#383f88", "#f2e6ea", "#2c2468", .13, "#a0ecec", 1],
  false:   ["#1c2456", "#5a4a86", "#e09a78", "#a8788c", "#1c1c40", "#3c3866", "#ffe6c4", "#e8bfae", "#8c86b8", "#46508c", "#fff0e0", "#6a3c5c", .08, "#ffd49c", 0],
  pull:    ["#0a1234", "#1c2e64", "#3c5490", "#2c4478", "#0a1028", "#1c2a50", "#bccbec", "#8096c8", "#4c629c", "#283c74", "#e8dedc", "#20285c", .16, "#94bcf0", .25],
  dead:    ["#030812", "#08242e", "#125058", "#0e3a44", "#030a12", "#0c242c", "#c4f0ec", "#7cc4c4", "#33808a", "#114652", "#c8dcdc", "#0c3c4c", .2, "#a8fff4", 0],
  deep:    ["#070d2c", "#122456", "#24407c", "#1c346a", "#070d24", "#14224a", "#b4c8ec", "#7490c8", "#3c5c9c", "#1c3870", "#ccd6ec", "#18285c", .22, "#90c0f8", 0],
  w1:      ["#1c1240", "#44307c", "#7258ae", "#564890", "#1a1438", "#302a5c", "#dcd8f6", "#aca4dc", "#7068b4", "#443c84", "#dcd4ec", "#30246c", .2, "#c4b8fc", 0],
  w2:      ["#062430", "#125260", "#2c8490", "#1c6470", "#061a24", "#103c46", "#cdeef0", "#90c8d0", "#4c94a0", "#24606e", "#cce0e0", "#104858", .2, "#a0f0f0", 0],
  w3:      ["#060a20", "#101c4a", "#223668", "#1c2e60", "#060a1c", "#121e40", "#b8c8e8", "#788fc0", "#40588e", "#203664", "#d0d8ec", "#162450", .2, "#94bcf0", 0],
  morning: ["#5c6cae", "#d89cb0", "#ffd2a4", "#a890b8", "#3a3c6c", "#6c6494", "#fff2ea", "#e4cfe0", "#9ca4d2", "#6c7ab4", "#dcdcf0", "#5060a0", .24, "#ffe0c0", 0],
  house:   ["#04060c", "#0a1020", "#142038", "#0c1428", "#04060c", "#0c1424", "#9cbcf0", "#5c7cb8", "#2c4478", "#142448", "#8c9cc4", "#101c40", .3, "#8cb4f4", 0],
};
const PEOPLE = {
  straw: "#c9a04e", strawS: "#7a562c", strawL: "#eccb78", coat: "#6a4230", coatS: "#3c2420", coatL: "#8e5e40", must: "#e0a226", mustS: "#96601c", mustL: "#f8cc58", trou: "#4a3a3c", trouS: "#2a2028", trouL: "#6c5650",
  mskin: "#dda277", mskinS: "#96594c", mskinL: "#f4c493", hair: "#1b131c", hairL: "#57444e", lip: "#a85a50", wood: "#7c5034", woodL: "#ac7a4c", woodS: "#46291f", steel: "#b8c6d6", steelL: "#f4faff", steelS: "#66758e",
};
const SHE = { kim: "#2a2d58", kimS: "#14142f", kimL: "#474d86", kimP: "#98a8dc", ice: "#a4d2dc", iceS: "#5c8ca0", iceL: "#e0f6f6", skin: "#b3a8c6", skinS: "#6c5c86", skinL: "#d8d2e8", skinD: "#38284c", tip: "#17121f", hair: "#0c0b18", hairL: "#3c4470", col: "#dce6ee", white: "#e9f1fb", whiteS: "#a9bddf", whiteD: "#6780b4", snowS: "#f6fbff", kstraw: "#cfd0cc", kstrawS: "#8a92a8", foot: "#1c1826" };
const QUILT = ["#4d74a8", "#6b93c0", "#38578c", "#86a8cc", "#2c4478", "#5a86a8", "#7c98b8"], RED = { red: "#d42a2e", redS: "#8a1424", redL: "#f4645a" };
const SKY = ["sky", "skyM", "skyL", "far", "tree", "treeL", "snow", "snowM", "snowD", "snowDD"];
export const Y = {}; export const MOODS = Object.keys(MO); let NOW = ["storm", "storm", 0];
export function mood(a = "storm", b = a, u = 0) {
  const A = MO[a], B = MO[b]; if (!A || !B) throw new Error(`yk look: no mood "${a}" / "${b}"`); u = clamp(u); NOW = [a, b, u]; OI.mood("lamp"); const M = (f) => (u <= 0 || a === b ? f(A) : u >= 1 ? f(B) : mix(f(A), f(B), u));
  SKY.forEach((k, i) => { Y[k] = M((q) => q[i]); }); Y.rim = M((q) => q[13]); Y.warm = lerp(A[14], B[14], u);
  for (const k in PEOPLE) Y[k] = M((q) => mix(mul(PEOPLE[k], q[10]), q[11], q[12])); for (const k in SHE) Y[k] = M((q) => mix(SHE[k], q[11], q[12] * .55)); Y.quilt = QUILT.map((c) => M((q) => mix(mul(c, q[10]), q[11], q[12] * .8))); for (const k in RED) Y[k] = M((q) => mix(RED[k], q[11], q[12] * .3));
  Y.ink = INK; return Y;
}
mood();
export const moodNow = () => NOW;
export function setMan(old = 0, dead = 0) { const C = OI.C, f = (c) => mix(c, "#7f98c4", dead * .62), w = (c, o) => mix(c, o, old); C.mskin = f(w(Y.mskin, mix(Y.mskin, "#d8b4a0", .4))); C.mskinS = mix(w(Y.mskinS, mix(Y.mskinS, "#8a6470", .5)), "#46588c", dead * .6); C.mskinL = f(Y.mskinL); C.hair = w(Y.hair, mix("#dfe6f0", Y.snowM, .3)); C.hairL = w(Y.hairL, "#9fb0cc"); C.lip = mix(Y.lip, "#5c6c98", dead * .7); C.lipS = mix(Y.lip, INK, .4); C.crest = Y.straw; C.skin = C.mskin; C.skinS = C.mskinS; C.skinL = C.mskinL; }
// ---------- forms
export const shp = (P, f, w = 5, inner = "", o = {}) => { const d = typeof P === "string" ? P : cv(P, o.cor ?? []); return (w ? `<path d="${d}" fill="${o.ink ?? INK}" stroke="${o.ink ?? INK}" stroke-width="${R1(w * 1.7)}" stroke-linejoin="round"/>` : "") + fillP(d, f) + (inner ? clipTo(d, inner) : ""); };
export function tube(P, Ws, f, o = {}) { const w = o.w ?? 5, d = brushD(P, Ws), e = P[P.length - 1], b = P[0], r1 = Ws[Ws.length - 1] / 2, r0 = Ws[0] / 2, caps = (o.cap === false ? "" : oval(e[0], e[1], r1, r1, "@")) + (o.cap0 ? oval(b[0], b[1], r0, r0, "@") : ""), all = `<path d="${d}" fill="@"/>` + caps, ink = o.ink ?? INK; return (w ? `<g stroke="${ink}" stroke-width="${R1(w * 1.8)}" stroke-linejoin="round">${all.replace(/@/g, ink)}</g>` : "") + all.replace(/@/g, f) + (o.inner ? clipTo(d, o.inner) : ""); }
// many tubes as ONE form: ink behind all of them first
export function limbs(T, f, w = 5, over = "", ink = INK) { const one = ([P, Ws, c0]) => { const e = P[P.length - 1], b = P[0]; return `<path d="${brushD(P, Ws)}"/><circle cx="${R1(e[0])}" cy="${R1(e[1])}" r="${R1(Ws[Ws.length - 1] / 2)}"/>` + (c0 === false ? "" : `<circle cx="${R1(b[0])}" cy="${R1(b[1])}" r="${R1(Ws[0] / 2)}"/>`); }, s = T.map(one).join(""); return `<g fill="${ink}" stroke="${ink}" stroke-width="${R1(w * 1.8)}" stroke-linejoin="round">${s}</g><g fill="${f}">${s}</g>${over}`; }
export const specks = (x0, y0, x1, y1, n, seed, c, r = 6, a = .9) => { let d = ""; for (let i = 0; i < n; i++) { const x = lerp(x0, x1, hash(seed + i * 1.7)), y = lerp(y0, y1, hash(seed * 1.3 + i * 2.9)), q = r * (.3 + hash(i * 3.3 + seed)); d += `M${R1(x - q)} ${R1(y)}a${R1(q)} ${R1(q * .7)} ${R1(hash(i) * 60)} 1 0 ${R1(2 * q)} 0a${R1(q)} ${R1(q * .7)} 0 1 0 ${R1(-2 * q)} 0Z`; } return fillP(d, c, a); };
// packed snow lying on an edge: lumpy on top, soft below. P = the edge from left to right
export function cap(P, h, c = Y.snowS, cs = Y.whiteS, seed = 1, w = 4) { const n = Math.max(5, P.length * 3), T = [], B = []; for (let i = 0; i <= n; i++) { const u = i / n, p = along(P, u), e = Math.sin(Math.PI * clamp(u * .94 + .03)) ** .5, r = hash(seed + i * 2.3); T.push([p[0], p[1] - h * e * (.55 + .5 * r)]); B.push([p[0], p[1] + h * e * (.25 + .75 * hash(seed * 2 + i * 1.9))]); } const d = cv([...T, ...B.reverse()]); return (w ? line(d, w, INK) : "") + fillP(d, cs) + clipTo(d, brush(T.map((p) => [p[0], p[1] + h * .28]), T.map(() => h * .95), c)); }
export const hatch = (P, dx, dy, n, w, c, a = .6) => { let d = ""; for (let i = 0; i < n; i++) { const u = (i + .5) / n, p = along(P, u), q = .55 + .6 * hash(i * 2.7 + n); d += brushD([p, [p[0] + dx * q * .5 + dy * .06, p[1] + dy * q * .5], [p[0] + dx * q, p[1] + dy * q]], [w * .4, w, .5]); } return fillP(d, c, a); };
// ---------- the one simple hand. Local frame: wrist at 0,0, fingers along +x, thumb on the -y side. Unit = S px (wrist to finger tips about 1)
const PO = {   // palm [x, y, rx, ry], fingers [root, middle, tip], thumb
  over: { p: [.3, .02, .27, .215], f: [[[.38, -.14], [.72, -.2], [1.02, -.13]], [[.42, -.02], [.8, -.05], [1.12, .04]], [[.4, .09], [.74, .12], [1.02, .2]], [[.34, .17], [.6, .25], [.82, .34]]], th: [[.14, -.12], [.34, -.36], [.62, -.44]] },
  spread: { p: [.3, .02, .27, .22], f: [[[.38, -.14], [.68, -.3], [.94, -.42]], [[.44, -.03], [.8, -.09], [1.1, -.14]], [[.42, .08], [.76, .13], [1.04, .16]], [[.34, .17], [.58, .32], [.78, .44]]], th: [[.12, -.12], [.24, -.42], [.42, -.6]] },
  hold: { p: [.28, .02, .27, .22], f: [[[.38, -.12], [.64, -.18], [.82, -.12]], [[.42, 0], [.7, -.03], [.88, .03]], [[.4, .1], [.64, .12], [.82, .17]], [[.32, .17], [.52, .25], [.66, .3]]], th: [[.1, -.12], [.28, -.34], [.5, -.36]] },
  open: { p: [.3, .02, .27, .225], f: [[[.38, -.13], [.68, -.19], [.95, -.24]], [[.44, -.02], [.78, -.04], [1.04, -.06]], [[.42, .08], [.74, .11], [.98, .12]], [[.34, .16], [.58, .24], [.78, .27]]], th: [[.1, -.14], [.26, -.36], [.46, -.46]] },
  claw: { p: [.28, .02, .26, .2], f: [[[.36, -.12], [.66, -.36], [.96, -.24]], [[.42, -.02], [.8, -.16], [1.08, .02]], [[.4, .08], [.74, .06], [.98, .22]], [[.32, .15], [.58, .22], [.74, .4]]], th: [[.1, -.1], [.2, -.44], [.48, -.5]] },
  fist: { p: [.3, .0, .3, .27], f: [[[.4, -.18], [.58, -.14], [.5, -.02]], [[.42, -.05], [.62, 0], [.52, .1]], [[.4, .08], [.58, .13], [.48, .2]]], th: [[.14, -.2], [.36, -.32], [.56, -.2]] },
};
export function hand(o) {   // { x, y, a (deg), S, pose, pose2, u, flip, col, colS, tip (black ends), w (finger width), ink } -> svg; .at(u, v) = a point of the hand on screen
  const a = o.a * D2R, c = Math.cos(a), s = Math.sin(a), f = o.flip ? -1 : 1, S = o.S, at = ([u, v]) => [o.x + (u * c - v * f * s) * S, o.y + (u * s + v * f * c) * S], A = PO[o.pose ?? "hold"], B = PO[o.pose2 ?? o.pose ?? "hold"], u = o.u ?? 0, M = (p, q) => p.map((v, i) => lerp(v, q[i], u)), fw = (o.fw ?? .135) * S, W = o.lw ?? Math.max(2.4, S * .022), n = Math.min(A.f.length, B.f.length);
  const F = []; for (let i = 0; i < n; i++) F.push(A.f[i].map((p, j) => at(M(p, B.f[i][j])))); const th = A.th.map((p, j) => at(M(p, B.th[j]))), pm = M(A.p, B.p), col = o.col, cs = o.colS;
  const T = [[[at([-.16, 0]), at([.12, .01]), at([pm[0], pm[1]])], [.3 * S, .32 * S, pm[3] * 2 * S], false], [[at([.12, 0]), at([pm[0] + .1, pm[1]])], [pm[3] * 1.7 * S, pm[3] * 1.85 * S]], ...F.map((P) => [P, [fw * 1.12, fw, fw * .78]]), [th, [fw * 1.35, fw * 1.05, fw * .82]]];
  let over = ""; if (cs) over += brush([at([-.1, .12]), at([.2, .19]), at([.42, .2])], [.5, .06 * S, .5], cs, .55); // the little valleys between the fingers
  for (let i = 0; i < n - 1; i++) { const p = [lerp(F[i][0][0], F[i + 1][0][0], .5), lerp(F[i][0][1], F[i + 1][0][1], .5)], q = [lerp(F[i][1][0], F[i + 1][1][0], .5), lerp(F[i][1][1], F[i + 1][1][1], .5)]; over += brush([L2(p, q, .1), L2(p, q, .6), L2(p, q, 1)], [.6, W * .9, W * 1.2], INK); }
  if (o.tip) for (const P of [...F, th]) { const g0 = L2(P[1], P[2], .1), m = L2(P[1], P[2], .55); over += brush([L2(P[0], P[1], .75), g0, m, P[2]], [.5, fw * .5, fw * .84, fw * .78], o.tip, .95) + `<circle cx="${R1(P[2][0])}" cy="${R1(P[2][1])}" r="${R1(fw * .39)}" fill="${o.tip}"/>`; }
  return { svg: limbs(T, col, W, over, o.ink ?? INK), at };
}

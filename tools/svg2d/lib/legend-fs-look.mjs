// The Fox Sister (Yeou nui, Korea): THE LOOK. Opus 5.6, 28 Dec 2026. Truth = the project folder's fox-sister/design/DESIGN.md and design/google/*.
// ALL THE COLOUR IN THIS HOUSE BELONGS TO HER. Everybody else wears undyed white and smoke brown, because they gave her everything.
// ============================== USAGE ==============================
//   import * as F from "./legend-fs-look.mjs";   per frame: F.resetIds(); F.mood("lamp") FIRST; draw; one <svg viewBox="0 0 1080 1920"> with F.defs(); then F.vignette() + F.grain(seed)
//   mood(a, b = a, u = 0)   lamp snow barn flash rose dusk warm ink last day end1 end2 end3 flash2.   u 0..1 = the way from a to b
//   Y   people of this shot: jun/fa/mo/gi + "" S L (skin, shade, light) · hair hairL · wh whS whL whD (undyed white) · vest vestS vestL · smoke smokeS smokeL (Mother's skirt) · red redS redL gold goldS goldL stripe[] (HER) · fur furL furD tip gum tooth (THE FOX)
//   st(hex)  a set colour in this light      pt(hex, own = 1)  a people colour in this light (own 0..1 = how much the light may take of it)
//   amber   lamp strength of the mood 0..1       rim   colour of the cold edge      bolt(t, t0) 0..1  a lightning flash that starts at t0 and flickers out
//   hand / tube / limbs / shp / cap / hatch / specks as in legend-yk-look.mjs
// ===================================================================
import * as YK from "./legend-yk-look.mjs";
export const { cv, curve, brush, brushD, fillP, line, oval, clipTo, along, mix, lerp, clamp, hash, uid, resetIds, defs, vignette, grain, R1, R2, ss, sm, glow, shade, rect, polyD, poly, lines, cam, grp, g, K, hit, shake, flick, L2, TAU, D2R, mul, shp, tube, limbs, specks, hatch, hand, cap } = YK;
export const INK = "#120c14", L = { amber: "#ffa53c", core: "#ffeab0", moon: "#8fe6ee", ice: "#a9d4f8", tear: "#e6f4ff", bolt: "#f2fdff" };
//          people: multiply, towards, how much     set: multiply, towards, how much      cold rim   lamp
const MO = {
  lamp:   [["#fff0d8", "#5a1c4a", .05], ["#ffe0b0", "#2a0f33", .2], "#7c8fd8", 1],
  snow:   [["#eef2ff", "#4a5cb0", .08], ["#f4f7ff", "#6a7cc8", .05], "#dce9ff", 0],
  barn:   [["#b2d6ea", "#0e3654", .15], ["#6fc0c6", "#06283c", .3], "#8ff0f0", 0],
  flash:  [["#f0ffff", "#1a5a68", .04], ["#d4fdff", "#0c3c48", .06], "#ffffff", 0],
  rose:   [["#ffece4", "#a05a80", .06], ["#ffdcd4", "#a8587c", .12], "#ffd4c8", 0],
  dusk:   [["#c6e2d8", "#143c44", .13], ["#86c2b0", "#0a3038", .26], "#a8f0d8", 0],
  warm:   [["#fff2da", "#8a3a1c", .03], ["#ffe6b0", "#5c1f1e", .08], "#c890a0", 1],
  ink:    [["#8c9ee4", "#101848", .28], ["#6474c0", "#0a0f34", .36], "#a4bcff", 0],
  last:   [["#ffe0b4", "#2a0c2c", .12], ["#f4bc84", "#1a081e", .34], "#6474c4", .85],
  day:    [["#ffffff", "#ccd6ea", .03], ["#fffcf4", "#dce4f4", .1], "#ffffff", 0],
  end1:   [["#ffe8c8", "#481640", .07], ["#fcd09a", "#22092c", .28], "#7484d4", .85],
  end2:   [["#ffdcb0", "#340e34", .12], ["#eeb47c", "#180622", .42], "#6c80d8", .65],
  end3:   [["#ffd4a4", "#280a30", .16], ["#dc9c68", "#12041c", .54], "#6c84e0", .48],
  flash2: [["#f4f8ff", "#28306c", .04], ["#dce6ff", "#1c2460", .1], "#ffffff", .2],
};
const PEOPLE = { jun: "#eab890", junS: "#ad7264", junL: "#fbd9b2", fa: "#cf9870", faS: "#8a574a", faL: "#eabd92", mo: "#eebf9a", moS: "#b67c6c", moL: "#fcdcb8", hair: "#17111a", hairL: "#4c4256", wh: "#efe7d8", whS: "#b9a99e", whL: "#fffbf0", whD: "#83747c", vest: "#5e3c2b", vestS: "#38221d", vestL: "#86593a", smoke: "#80604c", smokeS: "#543c36", smokeL: "#a27f64", lip: "#c2665c", silver: "#c8d2de", silverL: "#ffffff", silverS: "#6c7688", brass: "#c08a34", brassL: "#f4cf74", brassS: "#6e4720", bam: "#b89458", bamS: "#6e5230", cow: "#c98a44", cowS: "#8a5428", cowL: "#eab46c" };
const HER = { gi: "#f8cfae", giS: "#cc8478", giL: "#ffe9cc", red: "#d81f2c", redS: "#8a1026", redL: "#ff5a44", gold: "#ffc61e", goldS: "#c47a10", goldL: "#fff0a0", jac: "#f4e8cc", jacS: "#c6a48a", jacL: "#fffaee", blood: "#a80f1c", bloodS: "#5e0814" };
const STRIPE = ["#6a78cc", "#98c85e", "#f4d358", "#e85a4c", "#8f7cd2", "#f08a94"];
const FOX = { fur: "#0d0a13", furD: "#050308", furL: "#363350", tip: "#eceff6", tipS: "#9aa4c4", gum: "#3a0f1c", gumL: "#7c2a3c", tooth: "#f2e8cc", toothS: "#a89878", bone: "#241c2c" };
export const Y = {}; export let amber = 1, rim = "#fff", NOW = ["lamp", "lamp", 0]; let PM = MO.lamp, SM = null; let ap = null, as = null;
export const MOODS = Object.keys(MO);
export function mood(a = "lamp", b = a, u = 0) {
  const A = MO[a], B = MO[b]; if (!A || !B) throw new Error(`fs look: no mood "${a}" / "${b}"`); u = clamp(u); NOW = [a, b, u]; YK.mood("storm"); const same = a === b || u <= 0;
  const f = (i, own = 1) => (c) => { const q = (M) => mix(own < 1 ? mix(c, mul(c, M[i][0]), .35 + .65 * own) : mul(c, M[i][0]), M[i][1], M[i][2] * own); return same ? q(A) : mix(q(A), q(B), u); };
  ap = (c, own = 1) => f(0, own)(c); as = f(1); amber = same ? A[3] : lerp(A[3], B[3], u); rim = same ? A[2] : mix(A[2], B[2], u);
  for (const k in PEOPLE) Y[k] = ap(PEOPLE[k]); for (const k in HER) Y[k] = ap(HER[k], .5); Y.stripe = STRIPE.map((c) => ap(c, .5)); for (const k in FOX) Y[k] = ap(FOX[k], .6); Y.ink = INK; return Y;
}
mood();
export const st = (c) => as(c), pt = (c, own = 1) => ap(c, own), moodNow = () => NOW;
export const bolt = (t, t0, d = .55) => { const s = t - t0; if (s < 0 || s > 2.2) return 0; const f = Math.exp(-s / d); return clamp(f * (s < .07 ? 1 : s < .13 ? .35 : s < .24 ? 1 : s < .3 ? .55 : .8 + .2 * Math.sin(s * 60))); };
export const grad = (P, y0, y1, x0 = 0, x1 = 0) => { const id = uid("gr"); return [`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${R1(x0)}" y1="${R1(y0)}" x2="${R1(x1)}" y2="${R1(y1)}">${P.map(([u, c, a]) => `<stop offset="${u}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ""}/>`).join("")}</linearGradient>`, `url(#${id})`]; };
export const rp = (t, a, b) => ss(clamp((t - a) / (b - a)));
export const back = (t, a, d = .35) => { const u = clamp((t - a) / d); return u >= 1 ? 1 : 1 - (1 - u) ** 3 * Math.cos(u * 4.2); };   // quick, a little too far, back
export const blinkAt = (t, seed = 2) => { const S = 3.1, i = Math.floor(t / S); let v = 0; for (const j of [i - 1, i]) { const t0 = (j + .1 + .75 * hash(seed * 3.1 + j * 7.7)) * S, u = (t - t0) * 30; if (u > 0 && u < 7) v = Math.max(v, u < 3 ? ss(u / 3) : 1 - ss((u - 3) / 4)); } return v; };

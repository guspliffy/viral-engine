// Jiangshi: DAD'S HEAD, one man in three states (D1, Opus, 22 Dec 2026). Truth: dad-monster-v4.jpg (EMPTY = top panel, AWAKE = head at the bottom, 2nd from right), dad-sheet-v2.jpg.
// USAGE: see the header of js-dad.mjs (dadHead is re-exported there).
import * as JS from "../../legend-js-look.mjs";
import * as JX from "../../legend-js-props.mjs";
import { logHead } from "../../limbs.mjs";
import { path, poly, sample, tubePts, taperLine, f1 } from "./js-hands.mjs";
const { M, E, clamp, lerp, mix, hash } = JS, D = Math.PI / 180;
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), ...(a[2] || b[2] ? [1] : [])];
const lp = (A, B, u) => A.map((p, i) => l2(p, B[i], u));
const fillD = (d, c, op = 1) => op <= .01 ? "" : `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;

// ---------- awake faces. bIn / bOut brow ends up (hh), open lids, low = lower lid comes up, curve = smile, gap = mouth open, mx = mouth width, line = laugh lines, lx ly = where he looks by himself
const Z0 = { bIn: 0, bOut: 0, open: 1, low: 0, curve: .5, gap: 0, mx: 1, line: 1, lx: 0, ly: 0 };
export const DAD_EXPR = {
  calm: {}, waking: { open: .5, curve: .15, bIn: .008 }, know: { open: 1.12, bIn: .03, bOut: .016, curve: 1, gap: .05, low: .1 }, laugh: { open: .5, low: .7, curve: 1.6, gap: .5, line: 1.35, mx: 1.1, bIn: .02, bOut: .01 },
  serious: { bIn: -.012, curve: -.1, open: .92, mx: .92 }, soft: { open: .82, low: .25, curve: .8, bIn: .022, bOut: -.004 }, pleading: { bIn: .046, bOut: -.018, curve: -.45, mx: .85 }, afraid: { bIn: .055, bOut: .004, open: 1.25, curve: -.6, gap: .12, mx: .85 },
  listen: { curve: .75, bIn: .02, bOut: .01, open: 1.03 }, hush: { curve: .55, open: .95, mx: .68, bIn: .026, bOut: .02, low: .2 }, love: { open: .8, low: .35, curve: 1.15, bIn: .034, bOut: -.008, line: 1.15 }, sad: { open: .7, bIn: .04, bOut: -.01, curve: -.25 },
};
export function exprOf(e = "calm") {
  if (typeof e === "string") { if (!DAD_EXPR[e]) throw new Error(`js-dad: no expr "${e}" (have ${Object.keys(DAD_EXPR).join(", ")})`); return { ...Z0, ...DAD_EXPR[e] }; }
  if (e.from) { const a = exprOf(e.from), b = exprOf(e.to), o = {}; for (const k in Z0) o[k] = lerp(a[k], b[k], clamp(e.u ?? 0)); return o; }
  const { name, ...r } = e; return { ...exprOf(name ?? "calm"), ...r };
}
// ---------- the three skins. one place for head, neck and hands
export const skinAt = (awake, empty) => ({ f: mix(mix(M.waxF, M.warmF, awake), M.deadF, empty), s: mix(mix(M.waxS, M.warmS, awake), M.deadS, empty), l: mix(mix(M.waxL, M.warmL, awake), M.deadL, empty) });
export const STATES = { asleep: { nostril: .65, awake: 0, empty: 0, frost: 1, dark: .55, under: .35 }, awake: { awake: 1, empty: 0, frost: .35, dark: 0, under: 0 }, empty: { awake: 0, empty: 1, jaw: 2, crack: 1, pin: 1, frost: 1, throat: .35, dark: 1, under: .8 } };

// ---------- outlines at these yaws (+ = faces right), hh from the head centre
const YAW = [0, 35, 60, 90, 135, 160];
// FAR = the side he turns to, temple -> chin. each [x, y]
const FAR = [
  [[.322, -.23], [.335, -.11], [.334, -.01], [.33, .1], [.31, .2], [.268, .305], [.21, .385], [.132, .455], [.06, .492], [0, .5]],
  [[.3, -.25], [.33, -.13], [.31, -.04], [.336, .06], [.31, .18], [.287, .28], [.272, .37], [.225, .45], [.14, .497], [.06, .497]],
  [[.295, -.26], [.347, -.135], [.33, -.05], [.342, .06], [.34, .17], [.35, .25], [.345, .34], [.318, .435], [.24, .497], [.14, .492]],
  [[.29, -.28], [.355, -.14], [.338, -.055], [.345, .06], [.352, .16], [.372, .245], [.362, .335], [.35, .44], [.275, .5], [.17, .484]],
  [[.29, -.2], [.32, -.12], [.325, -.03], [.34, .06], [.335, .16], [.315, .25], [.28, .33], [.215, .395], [.16, .41], [.12, .4]],
  [[.2, -.2], [.2, -.12], [.2, -.03], [.2, .05], [.2, .1], [.18, .15], [.15, .2], [.1, .24], [.05, .26], [0, .26]]];
// NEAR jaw, chin -> ear lobe
const NEAR = [
  [[-.06, .492], [-.135, .452], [-.215, .385], [-.27, .31], [-.308, .21], [-.33, .1]],
  [[-.01, .485], [-.08, .45], [-.155, .385], [-.215, .3], [-.25, .2], [-.27, .09]],
  [[.07, .468], [0, .425], [-.065, .365], [-.115, .285], [-.145, .2], [-.16, .09]],
  [[.1, .455], [.03, .41], [-.02, .35], [-.05, .27], [-.06, .19], [-.065, .09]],
  [[.1, .37], [.09, .33], [.09, .29], [.1, .23], [.11, .16], [.12, .08]],
  [[.02, .26], [.08, .245], [.13, .21], [.16, .155], [.18, .1], [.18, .05]]];
// the whole hair (skull) from the far sideburn over the crown to the near nape
const HAIR = [
  [[.345, .05], [.4, -.06], [.418, -.19], [.375, -.32], [.275, -.425], [.14, -.485], [0, -.5], [-.14, -.485], [-.275, -.425], [-.375, -.32], [-.418, -.19], [-.4, -.06], [-.345, .05], [-.25, .1], [0, .1], [.25, .1]],
  [[.31, -.12], [.335, -.2], [.335, -.29], [.29, -.385], [.21, -.45], [.1, -.492], [-.03, -.5], [-.17, -.482], [-.3, -.42], [-.4, -.31], [-.445, -.17], [-.43, -.02], [-.375, .13], [-.3, .2], [-.13, .1], [.2, .05]],
  [[.29, -.2], [.32, -.25], [.32, -.31], [.275, -.395], [.19, -.455], [.08, -.493], [-.05, -.5], [-.19, -.48], [-.33, -.41], [-.425, -.29], [-.457, -.15], [-.432, .005], [-.365, .14], [-.27, .21], [-.12, .13], [.06, .05]],
  [[.27, -.22], [.3, -.275], [.3, -.325], [.255, -.405], [.17, -.46], [.06, -.495], [-.07, -.5], [-.21, -.475], [-.345, -.4], [-.44, -.27], [-.462, -.12], [-.43, .02], [-.35, .13], [-.25, .2], [-.08, .16], [.06, .05]],
  [[.27, -.02], [.315, -.12], [.33, -.22], [.3, -.34], [.22, -.43], [.1, -.485], [-.03, -.5], [-.17, -.48], [-.3, -.415], [-.395, -.3], [-.43, -.16], [-.4, .0], [-.33, .14], [-.2, .24], [-.02, .27], [.12, .18]],
  [[.33, .08], [.395, -.05], [.415, -.18], [.375, -.32], [.275, -.425], [.14, -.485], [0, -.5], [-.14, -.485], [-.275, -.425], [-.375, -.32], [-.415, -.18], [-.395, -.05], [-.33, .08], [-.22, .235], [0, .29], [.22, .235]]];
const atYaw = (T, a) => { let i = 0; while (i < YAW.length - 2 && a > YAW[i + 1]) i++; const u = clamp((a - YAW[i]) / (YAW[i + 1] - YAW[i])); return lp(T[i], T[i + 1], u); };
// hairline (front, right half; far side), widow's peak -> sideburn -> ear: the teeth of the fringe are corners
const LZ = [.37, .35, .33, .31, .3, .23, .19, .15, .09, .03, -.02, -.05];
const LINE = [[.0, -.262, 1], [.052, -.318], [.098, -.352, 1], [.112, -.312, 1], [.138, -.345, 1], [.2, -.302], [.232, -.282, 1], [.24, -.248, 1], [.285, -.215], [.312, -.15], [.32, -.06], [.33, .06]];
const LINE_L = [[.0, -.262, 1], [-.05, -.312], [-.095, -.348, 1], [-.118, -.3, 1], [-.145, -.35, 1], [-.205, -.292, 1], [-.222, -.312, 1], [-.248, -.24, 1], [-.29, -.21], [-.313, -.15], [-.322, -.06], [-.332, .06]];
// the split lower face: the right cheek's hanging edge, lip corner -> inner strip -> tips -> jaw angle, at jaw 0, 1, 2 (hh, front)
const SIDE = [
  [[.187, .283, 1], [.187, .32], [.18, .37], [.167, .41], [.15, .447, 1], [.17, .435, 1], [.195, .405, 1], [.215, .385, 1], [.24, .352, 1], [.258, .328, 1]],
  [[.136, .218, 1], [.153, .32], [.15, .44], [.135, .57], [.104, .76, 1], [.184, .54, 1], [.202, .62, 1], [.222, .42, 1], [.248, .49, 1], [.264, .345, 1]],
  [[.128, .212, 1], [.142, .32], [.134, .47], [.108, .66], [.078, .95, 1], [.186, .64, 1], [.206, .76, 1], [.226, .45, 1], [.256, .575, 1], [.27, .345, 1]]];
const LIP = [[[.12, .285], [.0, .297]], [[.082, .203], [0, .197]], [[.075, .198], [0, .193]]];   // upper lip edge: half, middle
const JAW = [
  [[-.187, .285], [-.1, .3], [0, .31], [.1, .3], [.187, .285], [.18, .36], [.155, .43], [.07, .485], [0, .5], [-.07, .485], [-.155, .43], [-.18, .36]],
  [[-.142, .525, 1], [-.078, .56], [0, .572], [.078, .56], [.142, .525, 1], [.136, .615], [.112, .69], [.056, .762], [0, .782], [-.056, .762], [-.112, .69], [-.136, .615]],
  [[-.118, .6, 1], [-.065, .645], [0, .66], [.065, .645], [.118, .6, 1], [.112, .69], [.088, .77], [.045, .85], [0, .888], [-.045, .85], [-.088, .77], [-.112, .69]]];
// the same pieces seen from the side (he faces right): x is screen hh here. cheek's edge | lip | jaw
const SIDE_P = [
  [[.2, .283, 1], [.198, .32], [.19, .37], [.176, .42], [.17, .475, 1], [.15, .455, 1], [.12, .435, 1], [.09, .41, 1], [.05, .385, 1], [.0, .36, 1]],
  [[.205, .225, 1], [.215, .32], [.205, .43], [.195, .56], [.205, .76, 1], [.15, .54, 1], [.125, .59, 1], [.09, .42, 1], [.05, .49, 1], [.01, .36, 1]],
  [[.2, .212, 1], [.215, .32], [.2, .48], [.19, .66], [.215, .95, 1], [.13, .64, 1], [.105, .77, 1], [.08, .46, 1], [.04, .6, 1], [.0, .37, 1]]];
const LIP_P = [[[.27, .297], [.355, .285]], [[.27, .21], [.352, .202]], [[.265, .2], [.35, .194]]];   // near half, front
const JAW_P = [
  [[.2, .285], [.24, .3], [.28, .3], [.33, .29], [.362, .28], [.365, .35], [.355, .42], [.33, .47], [.28, .495], [.23, .47], [.2, .43], [.19, .36]],
  [[.2, .5, 1], [.24, .54], [.275, .55], [.315, .53], [.35, .49, 1], [.355, .59], [.345, .67], [.315, .74], [.27, .77], [.225, .72], [.2, .66], [.19, .59]],
  [[.2, .62, 1], [.238, .65], [.268, .655], [.3, .64], [.338, .59, 1], [.342, .7], [.33, .79], [.3, .86], [.262, .9], [.225, .85], [.2, .78], [.188, .7]]];
const at3 = (T, j) => j <= 1 ? lp(T[0], T[1], clamp(j)) : lp(T[1], T[2], clamp(j - 1));

const EYE = {   // eye outlines round their centre; inner corner first, over the upper lid to the outer corner, back under
  A: [[-.092, .014, 1], [-.055, -.024], [0, -.043], [.052, -.028], [.104, .002, 1], [.056, .026], [0, .034], [-.052, .028]],
  R: [[-.058, .002], [-.043, -.034], [0, -.047], [.043, -.034], [.06, .0], [.044, .034], [0, .045], [-.044, .034]],
  S: [[-.09, .012, 1], [-.05, .012], [0, .014], [.052, .009], [.1, -.004, 1], [.054, .037], [0, .053], [-.05, .041]] };
const CRACKS = [[[.105, -.3], [.12, -.245], [.098, -.205], [.075, -.18]], [[.12, -.245], [.17, -.225], [.165, -.19]], [[-.17, -.27], [-.148, -.21], [-.19, -.18]], [[-.148, -.21], [-.085, -.195]], [[.0, -.2], [.022, -.15], [.0, -.1], [.012, -.06]], [[.235, .05], [.25, .1], [.228, .15], [.24, .2]], [[.25, .1], [.285, .12]], [[-.225, .06], [-.205, .105], [-.235, .15]], [[-.205, .105], [-.165, .11], [-.15, .14]], [[-.27, -.02], [-.292, .04], [-.275, .08]], [[.15, .09], [.165, .13]], [[-.31, .02], [-.27, .035], [-.255, .07]], [[.27, -.03], [.295, .02], [.28, .05]], [[-.12, -.33], [-.11, -.29], [-.135, -.26]], [[.24, -.24], [.2, -.255], [.17, -.225]], [[-.2, .2], [-.225, .25], [-.21, .3]], [[.205, .2], [.23, .24], [.215, .29]]];

// a cold fringe of ice needles along a line (screen px); a = needle length, w = thickness of the band
export function iceEdge(P, a, w, seed = 1, o = {}) {
  const C = [], st = o.step ?? a * .36; let L = 0;
  for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < .01) continue; for (let s = (st - L % st) % st; s < l; s += st) C.push([lerp(p[0], q[0], s / l), lerp(p[1], q[1], s / l), Math.atan2(q[1] - p[1], q[0] - p[0])]); L += l; }
  if (C.length < 3) return ""; const N = C.length, wd = C.map((_, i) => w * (.12 + 1.05 * hash(seed * 2.3 + i * 4.1) ** 2) * Math.min(1, .25 + i * .3, .25 + (N - 1 - i) * .3)), A = [], B = [], out = -(o.side ?? 1);
  C.forEach((c, i) => { const nx = -Math.sin(c[2]), ny = Math.cos(c[2]); A.push([c[0] + nx * wd[i], c[1] + ny * wd[i]]); B.push([c[0] - nx * wd[i], c[1] - ny * wd[i]]); }); let d = path([...A, ...B.reverse()]), d2 = "";
  C.forEach((c, i) => { const h = hash(seed * 7.1 + i * 3.3), g = hash(seed * 3.7 + i * 9.1); if (g < .2) return; const inn = h < (o.inside ?? .3), dn = Math.sin(c[2]) * (h > .9 ? -1 : 1) >= -.06 ? 1 : -1, base = dn > 0 ? c[2] : c[2] + Math.PI, off = (inn ? -1 : 1) * out * dn * (.16 + .85 * g * g), an = base + off, l = a * (.45 + 1.35 * hash(seed + i * 5.9) ** 2), n = [-Math.sin(an), Math.cos(an)], b = w * (.55 + .5 * h), x0 = c[0] - Math.cos(an) * l * .25, y0 = c[1] - Math.sin(an) * l * .25;
    const sh = (q, lq) => `M${f1(x0)} ${f1(y0)}L${f1(x0 + Math.cos(an) * l * .4 + n[0] * b * q)} ${f1(y0 + Math.sin(an) * l * .4 + n[1] * b * q)}L${f1(x0 + Math.cos(an) * l * lq)} ${f1(y0 + Math.sin(an) * l * lq)}L${f1(x0 + Math.cos(an) * l * .4 - n[0] * b * q)} ${f1(y0 + Math.sin(an) * l * .4 - n[1] * b * q)}Z`; d += sh(1, 1.25); if (o.core && h > .55) d2 += sh(.45, .95); });
  return `<path d="${d}" fill="${o.col ?? M.ice}"${o.op != null && o.op < 1 ? ` opacity="${f1(o.op * 10) / 10}"` : ""}/>` + (d2 ? `<path d="${d2}" fill="${M.iceL}"${o.op != null && o.op < 1 ? ` opacity="${f1(o.op * 10) / 10}"` : ""}/>` : "");
}
export const icicle = (x, y, l, w, lean = 0) => `<path d="M${f1(x - w)} ${f1(y)}L${f1(x + lean)} ${f1(y + l)}L${f1(x + w)} ${f1(y)}Z" fill="${M.ice}"/><path d="M${f1(x - w * .3)} ${f1(y)}L${f1(x + lean * .8)} ${f1(y + l * .8)}L${f1(x + w * .25)} ${f1(y)}Z" fill="${M.iceL}"/>`;

// the same outline drawn as ink, clip and fill is written once: <defs> + <use>
export function thrift(svg) {
  const seen = new Map(), re = /<path d="([^"]{140,})"/g; let m; while ((m = re.exec(svg))) seen.set(m[1], (seen.get(m[1]) ?? 0) + 1);
  const ids = new Map(); let defs = ""; for (const [d, c] of seen) if (c > 1) { const id = JS.uid("u"); ids.set(d, id); defs += `<path id="${id}" d="${d}"/>`; }
  return defs ? `<defs>${defs}</defs>` + svg.replace(re, (a, d) => ids.has(d) ? `<use href="#${ids.get(d)}"` : a) : svg;
}
export function dadHead(o = {}) {
  const pre = STATES[o.state ?? "asleep"] ?? STATES.asleep, v = { jaw: 0, crack: 0, pin: 0, eyesOut: 0, throat: 0, cross: 0, slit: 0, nostril: .3, blink: 0, talk: 0, t: 0, seed: 1, yaw: 0, pitch: 0, roll: 0, k: 300, x: 540, y: 960, ...pre, ...Object.fromEntries(Object.entries(o).filter(([, q]) => q !== undefined)) };
  const { x: X0, y: Y0, k, seed } = v, aw = clamp(v.awake), em = clamp(v.empty), sleep = (1 - aw) * (1 - em), jaw = clamp(v.jaw, 0, 2), cr = clamp(v.crack), dead = 1 - aw * (1 - em);
  let yaw = ((v.yaw + 540) % 360) - 180; const m = yaw < 0 ? -1 : 1; yaw = Math.abs(yaw);   // drawn facing right, mirrored for the other side
  const cy = Math.cos(yaw * D), sy = Math.sin(yaw * D) * lerp(.66, .86, sm(38, 88, yaw)), cp = Math.cos(v.pitch * D), sp = Math.sin(v.pitch * D), cr0 = Math.cos(v.roll * D), sr0 = Math.sin(v.roll * D), w = Math.max(3.2, .024 * k), small = k < 145, G = (q) => w * q;
  const S = (X, Y) => { const a = X * m * k, b = Y * k; return [X0 + a * cr0 - b * sr0, Y0 + a * sr0 + b * cr0]; };
  const cz = [0, .03, .05, .08, .13, .18, .24, .3, .33, .34], pY = (Y, Z) => (Y - .05) * cp + Z * sp + .05 - .08 * sp;
  // the face as a surface: front x, y -> depth
  const zf = (x, y) => { const a = y < -.1 ? lerp(.41, .27, sm(-.1, -.4, y)) : y < .05 ? lerp(.41, .385, sm(-.1, .03, y)) : y < .28 ? lerp(.385, .42, sm(.05, .28, y)) : lerp(.42, .38, sm(.35, .5, y)); return a * Math.max(0, 1 - (x / .37) ** 2) ** .62; };
  const F0 = atYaw(FAR, yaw), N0 = atYaw(NEAR, yaw), H0 = atYaw(HAIR, yaw);
  const farX = (y) => { if (y <= F0[0][1]) return F0[0][0]; for (let i = 1; i < 8; i++) if (y <= F0[i][1]) return lerp(F0[i - 1][0], F0[i][0], (y - F0[i - 1][1]) / (F0[i][1] - F0[i - 1][1])); return F0[7][0]; };
  const split = yaw < 136 && (em > .5 && (jaw > 0 || cr > .98) || jaw > 1), ex = exprOf(v.expr), gap = clamp(Math.max(ex.gap, v.talk * .62) * aw * (1 - em)), drop = split ? 0 : gap * .07 + sleep * clamp(jaw) * .2 + (1 - aw) * em * 0;
  const dY = (y) => drop * sm(.27, .4, y), un = (y) => { let a = 0, b = y; for (let i = 0; i < 14; i++) { const c = (a + b) / 2; if (c + dY(c) < y) a = c; else b = c; } return a; };   // un = where a point must be typed to land at y
  // P(x, y, dz) front point -> screen. Points past the edge of the face lie on its edge
  const P = (x, y, dz = 0, free) => { const z = (free ?? zf(x, y)) + dz; let X = x * cy + z * sy; const Z = z * cy - x * sy; if (free === undefined && !dz && x > 0) { const fx = farX(y); if (X > fx || (z / .16) * cy - (x / .137) * sy < 0) X = fx; } return [...S(X, pY(y + dY(y), Z))]; };
  const L = (A, dz) => A.map((p) => [...P(p[0], p[1], dz), ...(p[2] ? [1] : [])]);
  const C2 = (p, i) => S(p[0], pY(p[1] + dY(p[1]), cz[i] * cy));
  // ---------- colours
  const old = skinAt(aw, 0), nu = skinAt(aw, 1), climb = em >= 1 ? 1 : em <= 0 ? 0 : clamp(em * 1.15 - .1), sk = climb >= 1 ? nu : old, skM = skinAt(aw, em), dark = clamp(v.dark ?? 0) * (yaw > 60 && m * (v.light ?? 1) > 0 ? .72 : 1), darkC = mix(mix(skM.s, E.ink, .56), M.robeD, .18), litSide = (v.light ?? 1), inkC = E.ink;
  // ---------- hair mass
  const HP = H0.map((p) => S(p[0], pY(p[1], 0))), hairN = small ? 1 : 1;
  const crown = sample(HP.slice(0, 13), 5), spiky = crown.flatMap((p, i) => { if (i < 2 || i > crown.length - 3 || i % 4) return i % 4 === 0 || i < 2 || i > crown.length - 3 ? [p] : []; const a = crown[i - 1], b = crown[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, h = k * (.022 + .03 * hash(i * 2.3 + 4)), side = i < 33 ? -1 : 1; return [p, [p[0] + (dy / l * m) * h + dx / l * h * side * .8, p[1] - (dx / l * m) * h + dy / l * h * side * .8, 1]].slice(0, 2).reverse().slice(side > 0 ? 0 : 0); });
  const hairD = path([...spiky, ...HP.slice(13)]);
  const hair = `<path d="${hairD}" fill="${M.hair}" stroke="${inkC}" stroke-width="${f1(w * 1.4)}" stroke-linejoin="round"/>` + (yaw > 100 || small ? "" : "");
  // ---------- ears
  const ear = (s) => { const EP = [[0, -.045], [.03, -.06], [.062, -.035], [.07, .03], [.05, .1], [.016, .165], [-.012, .175]], sq = s < 0 ? Math.max(.62, Math.abs(cy) * .4 + .72) : 1; const cx0 = s * .335 * cy - .05 * sy + (s < 0 ? (yaw > 90 ? .0 : 0) : 0), dir = yaw > 90 ? -1 : 1, near = s < 0;
    // the near ear opens as he turns: from a rim beside the face to the whole ear
    const open = near ? sy : 0, T = (p) => S(cx0 + (near ? -1 : 1) * p[0] * sq * (dir > 0 ? 1 : 1) + open * .03, pY(p[1] + .05, 0));
    const Q = EP.map(T); if (near && open > .3) Q.push(T([-.045 * open, .13]), T([-.055 * open, .04])); else Q.push(T([-.02, .05]));
    const inner = [[.02, -.02], [.045, -.01], [.05, .03], [.034, .08], [.018, .1], [.024, .04]].map(T), c = skM;
    const dk = dark > .5 && (near ? -m : m) !== litSide;
    return `<path d="${path(Q)}" fill="${dk ? mix(c.f, darkC, dark * .8) : c.f}" stroke="${inkC}" stroke-width="${f1(w * 1.15)}" stroke-linejoin="round"/>` + (small ? "" : fillD(path(inner), dk ? E.ink : c.s, dk ? .6 : 1) + taperLine([[.012, .02], [.03, -.028], [.052, .0], [.05, .06], [.03, .11]].map(T), w * .7, { col: inkC })); };
  // ---------- face outline
  const seen = yaw < 141, hl = [...LINE_L.slice(1).reverse(), ...LINE], N = N0.map((p, i) => S(p[0], pY(p[1] + dY(p[1]), cz[[8, 7, 6, 5, 4, 3][i]] * cy)));
  let faceP, LS = null, RS = null, jawP = null, holeP = null, lipP;
  const top = hl.map((p, j) => { const i = j - (LINE_L.length - 1), z = i >= 0 ? LZ[i] : LZ[Math.min(11, Math.round(-i))], X0h = p[0] * cy + z * sy, fx = farX(p[1]); return [...S(p[0] > 0 && (X0h > fx || z * cy - p[0] * sy < .02) ? fx : Math.min(X0h, fx), pY(p[1], z * cy - p[0] * sy)), ...(p[2] ? [1] : [])]; }), Fs = F0.map(C2);
  const prof = sm(43, 60, yaw), up2 = (l) => [sr0 * l * k, -cr0 * l * k];
  if (split) {
    const bq = sm(92, 135, yaw), bx = (A) => bq ? A.map((q) => [lerp(q[0], .27 + (q[0] - .27) * .4, bq), q[1], ...(q[2] ? [1] : [])]) : A, sd = at3(SIDE, jaw), sp2 = bx(at3(SIDE_P, jaw)), lip = at3(LIP, jaw), lp2 = bx(at3(LIP_P, jaw)), zs = (p) => zf(p[0], Math.min(p[1], .42)) * lerp(1, .93, sm(.4, .9, p[1]));
    const lim = (s, p, i) => { let X = s * p[0] * cy + zs(p) * sy, Y = pY(p[1], zs(p) * cy - s * p[0] * sy); if (s > 0) X = Math.min(X, farX(Math.min(p[1], .33)) - .004); const q = sp2[i]; return [...S(lerp(X, q[0] + (s > 0 ? .02 : 0), prof), lerp(Y, pY(lerp(p[1], q[1], prof) * (s > 0 && i > 2 ? .93 : 1), 0), prof)), ...(p[2] ? [1] : [])]; };
    const var_ = (s, i, p) => i >= 4 && i <= 8 && i % 2 === 0 ? [p[0], p[1] + (hash(i * 3.3 + (s * m > 0 ? 5 : 11)) - .5) * .13 * jaw / 2, 1] : p;
    RS = sd.map((p, i) => lim(1, var_(1, i, p), i)); LS = sd.map((p, i) => lim(-1, var_(-1, i, p), i));
    const LX = (p, q) => { const a = P(p[0], p[1]); return l2(a, S(q[0], pY(q[1], 0)), prof); };
    lipP = [LX(lip[0], lp2[1]), LX(lip[1], lp2[1]), LX([-lip[0][0], lip[0][1]], lp2[0])];
    const NC = N.slice(4), FC = Fs.slice(0, 5), front3 = prof > .5 ? [S(farX(.2), pY(.2, 0))] : [];
    faceP = prof > .5 ? [...top, ...Fs.slice(1, 5), ...front3, lipP[1], lipP[2], ...LS, ...NC] : [...top, ...FC.slice(1), ...RS.slice().reverse(), ...lipP, ...LS, ...NC];
    const jw = at3(JAW, jaw), jp = bx(at3(JAW_P, jaw)), tw = Math.max(0, jaw - 1), ta = tw * .07;
    jawP = jw.map((p, i) => { const x = p[0] * Math.cos(ta) - (p[1] - .55) * Math.sin(ta) + tw * .012, y = p[1] + p[0] * Math.sin(ta), z = zf(p[0], Math.min(p[1], .42)) + (Math.abs(p[0]) < .09 ? 0 : -.02), q = P(x, y, 0, z), e = S(jp[i][0], pY(jp[i][1], 0)); return [...l2(q.slice(0, 2), e, prof).slice(0, 2), ...(p[2] ? [1] : [])]; });
    const inL = LS.slice(0, 4).reverse().map((p) => p.slice(0, 2)), inR = RS.slice(0, 4).map((p) => p.slice(0, 2));
    holeP = prof > .5 ? [...inL, lipP[2], lipP[1], l2(lipP[1], LS[1], .3), l2(l2(lipP[1], jawP[4], .5), l2(LS[1], LS[2], .5), .45).slice(0, 2), l2(jawP[4], LS[2], .25).slice(0, 2), jawP[4].slice(0, 2), jawP[6], jawP[8], jawP[10]] : [...inL, lipP[2], lipP[1], lipP[0], ...inR, ...[5, 6, 7, 8, 9, 10, 11].map((i) => jawP[i])];
  } else faceP = [...top, ...Fs.slice(1), ...N];
  const faceD = path(faceP);
  // ---------- teeth: long, narrow, uneven
  const teeth = [], tooth = (a, b, tip, lit, thin) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, c = [lerp(mx, tip[0], .45), lerp(my, tip[1], .45)], hx = (b[0] - a[0]) * .5, hy = (b[1] - a[1]) * .5; teeth.push([tip[0], tip[1], tooth.f ?? -1, tooth.q ?? 0]);
    const d = `M${f1(a[0])} ${f1(a[1])}Q${f1(c[0] - hx * 1.02)} ${f1(c[1] - hy * 1.02)} ${f1(tip[0])} ${f1(tip[1])}Q${f1(c[0] + hx * 1.02)} ${f1(c[1] + hy * 1.02)} ${f1(b[0])} ${f1(b[1])}Z`;
    return `<path d="${d}" fill="${lit}" stroke="${inkC}" stroke-width="${f1(w * (thin ?? .42))}" stroke-linejoin="round"/>`; };
  let mouthS = "", at = {};
  const thr = clamp(v.throat), tLit = mix(mix(M.tooth, "#ffffff", .12), E.throat, thr * .35), tDk = mix(M.toothS, M.gum, .25);
  // a row along a line of roots; dir -1 = pointing up
  const row = (A, n, len, dir, o = {}) => { const C = sample(A.map((p) => p.slice(0, 2)), 6), D2 = [0]; for (let i = 1; i < C.length; i++) D2.push(D2[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1])); const T2 = D2[D2.length - 1], g = (u) => { let i = 1; while (i < C.length - 1 && D2[i] < u * T2) i++; return lerp2(C[i - 1], C[i], (u * T2 - D2[i - 1]) / (D2[i] - D2[i - 1] || 1)); }, ord = Array.from({ length: n }, (_, i) => i).sort((a, b) => Math.abs(b - n / 2) - Math.abs(a - n / 2)); let s = ""; const tips = [];
    for (const i of ord) { const a = g(clamp((i + .02) / n)), b = g(clamp((i + .98) / n)), c = lerp2(a, b, .5), q = (i + .5) / n * 2 - 1, l = len * (.76 + .46 * hash(i * 6.1 + (o.s ?? 3))) * (1 - (o.fall ?? .22) * q * q), u = up2(dir < 0 ? l : -l), r0 = up2(dir < 0 ? -.025 : .025), lean = (hash(i * 9.1 + 2) - .5) * .02 * k, tip = [c[0] + u[0] + lean, c[1] + u[1]]; tips.push([i, tip]); s += tooth([a[0] + r0[0], a[1] + r0[1]], [b[0] + r0[0], b[1] + r0[1]], tip, o.col ?? (dark < .3 || (q * m > 0) === (litSide > 0) || prof > .5 ? tLit : mix(tLit, tDk, .75)), o.thin ?? .42); }
    return s; };
  if (split) {
    const hid = JS.uid("d"), jo = sm(.12, .85, jaw), jl0 = sm(.5, 1.3, jaw);
    mouthS += `<clipPath id="${hid}"><path d="${path(holeP)}"/></clipPath><path d="${path(holeP)}" fill="${M.maw}" stroke="${inkC}" stroke-width="${f1(w * 1.2)}"/>`;
    let inn = "";
    const upper = [LS[0].slice(0, 2), lipP[2], lipP[1], ...(prof > .5 ? [] : [lipP[0], RS[0].slice(0, 2)])], jl = jawP.slice(0, 5).map((p) => p.slice(0, 2)), ma = lerp2(lipP[1], [(LS[0][0] + RS[0][0]) / 2, (LS[0][1] + RS[0][1]) / 2], .2), mb = jawP[2];
    if (thr > .02) { const c = lerp2(ma, mb, .62), gid = JS.uid("d"), rx = (.075 + .1 * thr) * k, ry = Math.hypot(mb[0] - ma[0], mb[1] - ma[1]) * (.42 + .3 * thr), a = f1(v.roll); inn += `<radialGradient id="${gid}" cx=".5" cy=".62" r=".5"><stop offset="0" stop-color="#ffffff"/><stop offset=".22" stop-color="${E.throat}" stop-opacity="${f1((.7 + .3 * thr) * 10) / 10}"/><stop offset=".6" stop-color="${E.throat}" stop-opacity="${f1((.12 + .4 * thr) * 100) / 100}"/><stop offset="1" stop-color="${E.throat}" stop-opacity="0"/></radialGradient><ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rx)}" ry="${f1(ry)}" transform="rotate(${a} ${f1(c[0])} ${f1(c[1])})" fill="url(#${gid})" opacity="${f1(clamp(.35 + thr) * 10) / 10}"/>`; }
    const dn = (A, d) => A.map((p) => { const u = up2(d); return [p[0] + u[0], p[1] + u[1]]; }), shr = (A, q) => { const c = A[2] ?? A[1]; return A.map((p) => lerp2(p, c, q)); };
    if (!small && jaw > .5) inn += row(dn(shr(upper, .2), -.035), 6, .06, 1, { col: mix(M.toothS, M.maw, .5), thin: .3, s: 8 }) + row(dn(shr(jl, .18), .03), 6, .085 * jl0, -1, { col: mix(M.toothS, M.maw, .35), thin: .3, s: 5 });
    mouthS += `<g clip-path="url(#${hid})">${inn}</g>` + row(jl, small ? 5 : 7, .115 * jl0, -1, { s: 2 });
    // the loose jaw
    const jid = JS.uid("d"), jc = (u, vv) => { const a = lerp2(jawP[0], jawP[4], u); return lerp2(a, jawP[8], vv); };
    mouthS += `<clipPath id="${jid}"><path d="${path(jawP)}"/></clipPath><path d="${path(jawP)}" fill="${mix(sk.f, sk.s, .6)}" stroke="${inkC}" stroke-width="${f1(w * 1.25)}" stroke-linejoin="round"/><g clip-path="url(#${jid})">`
      + (dark > .05 && prof < .5 ? fillD(poly((litSide * m > 0 ? [jc(-.6, -.3), jc(.5, -.3), jc(.5, 1.3), jc(-3, 1.3)] : [jc(1.6, -.3), jc(.5, -.3), jc(.5, 1.3), jc(3, 1.3)])), darkC, dark * .75) : "")
      + (jo > .1 && !small ? [.2, .42, .63, .82].map((q, i) => taperLine([jc(q, .12), jc(q + .02, .42), jc(q, .72 + .1 * (i % 2))], w * .7, { col: mix(sk.s, E.ink, .6) })).join("") : "") + "@@JAW@@</g>";
    mouthS += row(upper, small ? 6 : 8, .128 * jo, 1, { s: 3 });
  }
  // ---------- skin + light
  const face = [], fid = JS.uid("d");
  const nearN2 = () => S(-.092 * cy + .395 * sy, pY(.17, 0));
  const lp3 = (A, q, op = 1, col = inkC, oo = {}) => q <= 0 ? "" : taperLine(L(A), Math.max(1.1, w * q), { col, op, ...oo });
  const both = (A, q, op, col, oo) => lp3(A, q, op, col, oo) + lp3(A.map(([x, y]) => [-x, y]), q, op, col, oo);
  const mir = (A) => A.map(([x, y, c]) => [-x, y, ...(c ? [1] : [])]);
  let uGrad = null, g = `<path d="${faceD}" fill="${sk.f}"/>`;
  if (climb > 0 && climb < 1) { const y0 = lerp(.62, -.5, climb), E1 = Array.from({ length: 9 }, (_, i) => S(-.6 + i * .15, y0 + (i % 2 ? .03 : -.03) * (.5 + hash(i * 3.1 + 2)))); g += `<path d="${path([...E1.map((p, i) => i && i < 8 ? p : [...p, 1]), [...S(.7, 1.2), 1], [...S(-.7, 1.2), 1]])}" fill="${nu.f}"/><path d="${path(E1, false)}" fill="none" stroke="${nu.s}" stroke-width="${f1(w * .8)}"/>`; }
  const shC = skM.s;
  // sockets and hollows (dead) ; a soft side shade (awake)
  const sock = (s) => { const B = [[-.108, -.045], [-.05, -.098], [.05, -.1], [.125, -.05], [.13, .02], [.075, .088], [0, .1], [-.075, .075], [-.112, .02]].map(([x, y]) => [s * (.155 + x), y - .005]); const b = path(L(B)), i = path(L(B.map(([x, y]) => [s * .155 + (x - s * .155) * .74, y * .76])));
    return fillD(b, mix(shC, inkC, .28 + .2 * em), dead * (sleep ? .74 : .9)) + fillD(i, mix(shC, inkC, .55 + .15 * em), dead * (sleep > .5 ? .5 : .95)); };
  const lid = (s) => fillD(path(L([[-.095, -.055], [0, -.075], [.105, -.05], [.09, -.03], [0, -.052], [-.085, -.035]].map(([x, y]) => [s * (.155 + x), y]))), shC, aw * .7);
  const hollow = (s) => fillD(path(L([[.318, .1], [.27, .135], [.238, .2], [.212, .3], [.21, .37], [.235, .36], [.262, .3], [.292, .22]].map(([x, y]) => [s * x, y]))), shC, lerp(.95, .4, aw * (1 - em)));
  if (!small || k > 100) g += lid(1) + lid(-1) + (split ? "" : hollow(1) + hollow(-1));
  // the chin's and nose's own shade, awake light from the candle side
  if (aw * (1 - em) > .02) { const s = -litSide * m; g += fillD(path(L([[.2, -.36], [.262, -.2], [.268, -.05], [.262, .1], [.235, .24], [.18, .36], [.09, .46], [.0, .52], [.3, .54], [.42, .2], [.42, -.3]].map(([x, y]) => [s * x, y]))), shC, .62 * aw * (1 - em)); }
  if (dark > .02) {   // half of the face black, a hard edge down the nose
    const s = -litSide * m, R0 = [[-.02, -.4, .3], [-.03, -.27, .37], [.0, -.14, .42], [.004, -.05, .42], [.02, .05, .5], [.04, .13, .56], [.052, .175, .55], [.03, .215, .48], [.02, .3, .42], [.03, .42, .4], [.04, .6, .38], [.05, 1.0, .36]].map(([x, y, z]) => [...P(-s * x, y, 0, z)]);
    g += fillD(path([...R0.map((p, i) => i % 11 ? p : [...p, 1]), [...S(s * 1.2, 1.3), 1], [...S(s * 1.2, -.7), 1]]), darkC, dark * .93);
  }
  g += sock(1) + sock(-1);
  // light from below: the candle on chin, strips, nose and cheekbones
  const under = clamp(v.under ?? 0), lowY = split ? .92 : .5;
  if (under > .02) { const a = S(0, lowY), b = S(0, split ? .12 : .05), gid = JS.uid("d"); g += `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}"><stop offset="0" stop-color="${E.halo}" stop-opacity="${f1(under * 1.0 * 10) / 10}"/><stop offset=".45" stop-color="${E.halo}" stop-opacity="${f1(under * .7 * 10) / 10}"/><stop offset="1" stop-color="${E.halo}" stop-opacity="0"/></linearGradient><path d="${faceD}" fill="url(#${gid})"/>`; if (split) uGrad = gid; }
  if (split) mouthS = mouthS.replace("@@JAW@@", uGrad ? `<path d="${path(jawP)}" fill="url(#${uGrad})" opacity=".6"/>` : "");
  // cracks
  const ck = mix(shC, inkC, .5); if (!small) g += CRACKS.map((c, i) => lp3(c, .42, clamp(dead * (sleep ? .75 : 1)), i % 3 === 1 && em > .5 ? M.vein : ck, { b: .5 })).join("") + (aw > .5 && dead < .5 ? "" : "");
  // frost under the hair
  // ---------- laugh lines (the four marks): a brush awake, open cracks later
  const LAUGH = [[.104, .118], [.148, .148], [.184, .205], [.201, .275], [.196, .345], [.17, .43]], lw = lerp(lerp(.8, .56, aw * (1 - em)), 1.2, cr) * (.75 + .25 * ex.line);
  const cw = (A) => { if (!A.length) return ""; const C = sample(L(A), 4), u = cr; return fillD(path(tubePts(C, (s) => Math.max(.6, w * (.38 * lw + 1.5 * u * Math.sin(Math.PI * clamp(s * .86 + .1)) * (s < u * 1.3 ? 1 : .2))), { tip: false })), inkC); };
  if (!split) g += (aw * (1 - em) > .3 ? both([[.12, .13], [.165, .17], [.19, .23], [.2, .3]].map(([x, y]) => [x + .012, y]), 1.6, .5 * aw, shC) : "") + (yaw < 26 ? cw(LAUGH) : cw([[.104, .118], [.14, .145], [.165, .19], [.172, .24]].slice(0, yaw > 46 ? 0 : 4))) + cw(mir(LAUGH));
  // cheek hollow line
  { const H4 = [[.318, .108], [.268, .138], [.243, .192], [.228, .275]]; g += (yaw < 22 ? lp3(H4, .85, 1, inkC, { b: .5 }) : "") + lp3(mir(H4), .85, 1, inkC, { b: .5 }); }
  if (dead > .3 && !split && !small) g += both([[.232, .24], [.222, .32], [.196, .392]], .5, dead * .8, ck);
  if (split) {   // folds along the strips
    const st = (S0, s) => { if (prof > .4) { if (s > 0) return ""; const u = (a, b, q) => lerp2(S0[a], S0[b], q), lc = mix(sk.s, E.ink, .75), nw = nearN2(); return taperLine([nw, lerp2(nw, S0[0], .6), u(0, 1, .6), u(2, 5, .3), u(3, 5, .4), u(4, 5, .3)], w, { col: inkC }) + (small ? "" : taperLine([P(-.27, .24), u(1, 7, .6), u(6, 7, .5), u(6, 7, .1)], w * .7, { col: lc }) + taperLine([P(-.31, .24), u(7, 9, .5), u(8, 7, .3)], w * .6, { col: lc })); } const u = (a, b, q) => [lerp(S0[a][0], S0[b][0], q), lerp(S0[a][1], S0[b][1], q)], A = L([[s * .105, .12], [s * .15, .148], [s * .168, .19]]), lc = mix(sk.s, E.ink, .75);
      return taperLine([...A, [lerp(S0[0][0], S0[1][0], .6) + (S0[5][0] - S0[1][0]) * .25, S0[0][1] * .4 + S0[1][1] * .6], u(2, 5, .35), u(3, 5, .22), u(4, 5, .22)], w * 1.0, { col: inkC }) + (small ? "" : taperLine([P(s * .2, .16), u(1, 7, .55), u(5, 7, .5), u(5, 6, .55)], w * .7, { col: lc }) + taperLine([P(s * .262, .2), u(7, 9, .5), u(7, 8, .5)], w * .6, { col: lc }) + taperLine([P(s * .185, .24), u(2, 5, .7), u(5, 4, .35)], w * .5, { col: lc })); };
    g += st(RS, 1) + st(LS, -1);
  }
  // ---------- mouth of the whole face
  if (!split) {
    const cv = ex.curve * aw * (1 - em) + (em > 0 && aw > 0 ? ex.curve * em * aw : 0), mw = .142 * ex.mx, yc = .285, up = [[-mw, yc - .02 * cv], [-mw * .5, yc + .006 * cv], [0, yc + .012 * cv], [mw * .5, yc + .006 * cv], [mw, yc - .02 * cv]];
    if (sleep > .01) {   // dried lips: both rows are bare, all the time. The arch goes DOWN at the ends: never a grin
      const op = sleep * (.075 + .11 * clamp(jaw)) + .0, ya = .232, W2 = .148, U = [[-W2, ya + .075], [-W2 * .72, ya + .022], [0, ya], [W2 * .72, ya + .022], [W2, ya + .075]], dn = [[W2 * .82, ya + .1 + op * .75], [0, ya + .055 + op], [-W2 * .82, ya + .1 + op * .75]].map(([x, y]) => [x, un(y)]);
      const md = path(L([...U.map((p, i) => i % 4 ? p : [...p, 1]), ...dn])), mid = JS.uid("d"); let ts = ""; const nt = small ? 6 : 9;
      const yl = (q) => ya + .05 + op + q * q * .022;
      tooth.f = 1; for (let i = 0; i < nt; i++) { const q = tooth.q = (i + .5) / nt * 2 - 1, hw = W2 / nt * .94, y1 = yl(q) - drop * .0; ts += tooth(P(q * W2 * .92 - hw, un(y1 + .012)), P(q * W2 * .92 + hw, un(y1 + .012)), P(q * W2 * .92, un(y1 - (.052 + .02 * hash(i * 3.9)))), tDk, .4); }
      tooth.f = -1; for (let i = 0; i < nt; i++) { const q = tooth.q = (i + .5) / nt * 2 - 1, hw = W2 / nt * .97, y1 = ya + .02 * q * q + (q ** 4) * .05; ts += tooth(P(q * W2 * .95 - hw, y1), P(q * W2 * .95 + hw, y1), P(q * W2 * .95, un(y1 + (.066 + .03 * hash(i * 7.7 + 1)) * (1 - .35 * q * q))), tLit, .4); }
      g += `<g${sleep < 1 ? ` opacity="${f1(sleep * 10) / 10}"` : ""}><path d="${md}" fill="${M.maw}" stroke="${mix(M.gum, inkC, .5)}" stroke-width="${f1(w * 1.5)}"/><clipPath id="${mid}"><path d="${md}"/></clipPath><g clip-path="url(#${mid})">${ts}</g>` + (small ? "" : [[-.11, .225], [-.05, .214], [.03, .212], [.1, .222]].map(([x, y], i) => lp3([[x, y], [x * .96, y - .025 - .012 * hash(i)]], .4, 1, ck)).join("")) + `</g>`;
    }
    if (sleep < .99) {
      const oA = 1 - sleep; let q = "";
      if (gap > .03) { const lo = [[mw * .82, yc + .01 + gap * .05], [mw * .4, yc + .02 + gap * .125], [0, yc + .025 + gap * .15], [-mw * .4, yc + .02 + gap * .125], [-mw * .82, yc + .01 + gap * .05]].map(([x, y]) => [x, un(y)]), w2 = lerp(1, .8, clamp(v.talk)), U = up.map(([x, y], i) => [x * w2, y, ...(i % 4 ? [] : [1])]), md = path(L([...U, ...lo.map(([x, y]) => [x * w2, y])])), mid = JS.uid("d");
        q += `<path d="${md}" fill="${mix(M.maw, M.warmS, .16)}" stroke="${inkC}" stroke-width="${f1(w * .8)}"/><clipPath id="${mid}"><path d="${md}"/></clipPath><path clip-path="url(#${mid})" d="${path(L([[-mw, yc - .03], [0, yc - .03], [mw, yc - .03], [mw * .8, yc + .012 + gap * .03], [0, yc + .03 + gap * .035], [-mw * .8, yc + .012 + gap * .03]]))}" fill="${mix(M.tooth, "#ffffff", .45)}"/>`; }
      q += lp3(up, 1.1, 1, inkC, { a: .06, b: .06 }) + both([[mw - .008, yc - .02 * cv - .012], [mw + .006, yc - .02 * cv], [mw + .002, yc - .02 * cv + .012]], .7, clamp(cv + .3));
      if (!small) q += lp3([[-.05, .352 + gap * .1], [0, .362 + gap * .1], [.05, .352 + gap * .1]], 1.3, .8, shC);
      g += oA < 1 ? `<g opacity="${f1(oA * 10) / 10}">${q}</g>` : q;
    }
  }
  // ---------- nose: broad, one far line that becomes the profile, wings, two living holes
  const no = clamp(v.nostril), fl = dead * (.12 + .35 * no), NL = [[.04, -.075, .4, .42], [.046, .03, .44, .485], [.054, .1, .455, .535], [.086 * (1 + fl * .35), .142 - .012 * fl, .4, .56], [.09 * (1 + fl * .35), .185, .395, .545], [.05, .203, .45, .51]];
  const nx = (s, p, i) => { const zr = p[3], X1 = s * p[0] * cy + p[2] * sy, X2 = zr * sy; const X = s > 0 ? Math.max(X1, X2) : X1, Z = (s > 0 && X2 > X1 ? zr : p[2]) * cy - s * p[0] * sy * (X2 > X1 && s > 0 ? 0 : 1); return S(X, pY(p[1], Z)); };
  const farN = NL.map((p, i) => nx(1, p, i)), nearN = NL.map((p, i) => nx(-1, p, i)), base = P(0, .213, 0, .5), nearFade = 1 - sm(8, 34, yaw), noseP = [...farN, base, ...nearN.slice().reverse()];
  let nose = "";
  if (yaw < 112) {
    const nid = JS.uid("d"), isDark = (s) => dark > .3 && s * m !== litSide;
    nose += fillD(path([...farN, base, ...nearN.slice(2).reverse(), nearN[0]]), sk.f, yaw > 30 ? sm(30, 50, yaw) : 0);
    if (yaw > 38 && climb > 0 && climb < 1) nose += "";
    if (dark > .3 && yaw > 30) nose += fillD(path(litSide * m > 0 ? [nearN[0], nearN[2], nearN[3], nearN[4], base, farN[5], P(0, .12, 0, .56), P(0, 0, 0, .46)] : [farN[0], farN[1], farN[2], farN[3], farN[4], farN[5], P(0, .12, 0, .5)]), darkC, dark * .93 * sm(30, 50, yaw) * (1 - prof));
    if (aw * (1 - em) > .1) nose += fillD(path([nearN[4], nearN[5], base, farN[5], farN[4], P(.03, .19, 0, .5), P(-.04, .19, 0, .48)]), shC, aw * .8);
    // wrinkles up to the eyes, like a dog about to bite
    if (!small && dead > .4) nose += both([[.052, .055], [.082, .035], [.1, .012]], .55, dead * .9, ck) + both([[.05, .028], [.072, .006], [.082, -.018]], .5, dead * .8, ck) + lp3([[-.022, -.052], [0, -.06], [.022, -.052]], .5, dead * .8, ck);
    const holes = (s) => { const rx = lerp(.014, .021 + .017 * no, dead), ry = lerp(.006, .013 + .021 * no, dead), cx = s * (.046 + .008 * fl), cyy = lerp(.198, .185, dead), q = (a) => P(cx + Math.cos(a) * rx + s * Math.sin(a) * -.006, cyy + Math.sin(a) * ry, 0, .46 - Math.max(0, Math.sin(a)) * .01); return (s > 0 ? yaw < 48 : yaw < 100) ? fillD(path(Array.from({ length: 8 }, (_, i) => q(i * Math.PI / 4))), E.pin) : ""; };
    nose += holes(1) + holes(-1);
    if (under > .1) nose += taperLine([nearN[4], nearN[5], base, farN[5], farN[4]].map((p) => [p[0] + sr0 * w * .95, p[1] - w * .95]), w * .75, { col: E.halo, op: under });
    nose += taperLine([...farN.slice(0, 5), farN[5], base], w * 1.05, { col: inkC, a: .1, b: .05 });
    if (nearFade > .02) nose += taperLine(nearN.slice(0, 4), w * .95 * nearFade, { col: inkC, a: .1, b: 0 });
    nose += taperLine([lerp2(nearN[2], nearN[3], .55), nearN[3], nearN[4], nearN[5], base], w * 1.05, { col: inkC, a: .06, b: .05 });
  }
  // ---------- eyes
  const look = v.look ?? [0, 0], bl = clamp(v.blink), eyes = [];
  const A2S = (s) => {
    const cx = .155, cyE = -.012, rnd = em, slp = sleep, op = ex.open * (1 - bl);
    const pts = EYE.A.map((a, i) => { let y = a[1]; const upI = i >= 1 && i <= 3, loI = i >= 5, lo = EYE.A[i === 1 ? 7 : i === 2 ? 6 : 5]; if (upI) y = lerp(lo[1] - .003, a[1], op); if (loI) y = lerp(a[1], a[1] - .02, ex.low * (1 - bl)); const A = [a[0], y], Sx = EYE.S[i], R = EYE.R[i], q0 = [lerp(Sx[0], A[0], aw), lerp(Sx[1], A[1], aw)]; const Ry = upI ? lerp(R[1], EYE.R[i === 1 ? 7 : i === 2 ? 6 : 5][1] - .006, bl) : R[1]; return [lerp(q0[0], R[0], rnd), lerp(q0[1], Ry, rnd), ...(a[2] && rnd < .6 ? [1] : [])]; });
    const Q = pts.map(([x, y, c]) => [...P(s * (cx + x), cyE + y), ...(c ? [1] : [])]), d = path(Q), c0 = P(s * cx, cyE), eid = JS.uid("d"); let e = "";
    if (s > 0 && yaw > 66 || yaw > 110) return "";
    const tight = s > 0 ? clamp((66 - yaw) / 12) : 1;
    const white = em > 0 || aw < 1 ? mix(mix(M.iceL, M.waxL, .15), mix("#fff8ec", M.warmF, .06), aw) : mix("#fff8ec", M.warmF, .06), wh = mix(white, E.deadEye, Math.max(em, v.eyesOut));
    if (rnd > .3) e += fillD(path(pts.map(([x, y]) => P(s * (cx + x * 1.32), cyE + y * 1.34))), E.pin, (rnd - .3) / .7);
    e += `<path d="${d}" fill="${wh}"/>`;
    if (rnd > .5 && !small) e += fillD(path([Q[0], Q[1], Q[2], Q[3], Q[4], l2(Q[3], P(s * cx, cyE), .3), l2(Q[2], P(s * cx, cyE), .34), l2(Q[1], P(s * cx, cyE), .3)].map((q) => q.slice(0, 2))), mix(E.deadEye, M.vein, .45), rnd * .8);
    const lx = clamp((look[0] + ex.lx * (em ? 0 : 1)) * m, -1, 1), ly = clamp(look[1] + ex.ly, -1, 1), iris = aw * (1 - clamp(v.eyesOut));
    if (iris > .01 && bl < .9) { const c = P(s * cx + lx * .036, cyE - .004 + ly * .016), r = .046 * k; e += `<clipPath id="${eid}"><path d="${d}"/></clipPath><g clip-path="url(#${eid})"${iris < 1 ? ` opacity="${f1(iris * 10) / 10}"` : ""}><ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(r * lerp(1, .82, sy))}" ry="${f1(r)}" fill="${E.irisWarm}" stroke="${inkC}" stroke-width="${f1(w * .5)}"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r * .48)}" fill="${E.iris}"/><circle cx="${f1(c[0] - r * .34)}" cy="${f1(c[1] - r * .36)}" r="${f1(r * .25)}" fill="${E.glint}"/><circle cx="${f1(c[0] + r * .3)}" cy="${f1(c[1] + r * .34)}" r="${f1(r * .12)}" fill="${E.glint}" opacity=".7"/><path d="${path([Q[0], Q[1], Q[2], Q[3], Q[4], [Q[3][0], Q[3][1] + .016 * k], [Q[2][0], Q[2][1] + .018 * k], [Q[1][0], Q[1][1] + .014 * k]])}" fill="${shC}" opacity=".45"/></g>`; }
    if (sleep > .3) { const c = P(s * cx + clamp(v.slit, -1, 1) * m * .05, cyE + .037), r = .02 * k; e += `<clipPath id="${eid}s"><path d="${d}"/></clipPath><ellipse clip-path="url(#${eid}s)" cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(r * 1.2)}" ry="${f1(r)}" fill="${mix(M.waxS, M.iceL, .55)}" opacity="${f1(sleep * 8) / 10}"/>`; }
    if (v.pin > .01 && bl < .75) { const mine = s * m > 0 ? 1 : -1, cs = v.cross * (mine === litSide ? 0 : 1), px = lerp(look[0], 0, cs) * m, py = lerp(look[1], 0, cs), c = P(s * cx + px * .03, cyE + py * .022), r = Math.max(1.6, .0115 * k * v.pin); e += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}" fill="${E.pin}"/>`; }
    if (rnd > .5 && bl > .05) e += fillD(path([[-.066, -.01], [-.045, -.05], [0, -.062], [.045, -.05], [.068, -.01]].map(([x, y]) => P(s * (cx + x), cyE + y)).concat([Q[3], Q[2], Q[1]].map((p) => p.slice(0, 2)))), mix(shC, inkC, .3), clamp(bl * 4));
    // lids
    const upL = [Q[0], Q[1], Q[2], Q[3], Q[4]].map((p) => p.slice(0, 2)), wing = P(s * (cx + .114), cyE - .001);
    const lidW = lerp(1.12, 1.0, Math.max(rnd, sleep));
    e += taperLine(rnd > .5 ? upL : [...upL, wing], w * lidW, { col: inkC, a: .16, b: .1 }) + taperLine([Q[4], Q[5], Q[6], Q[7], Q[0]].map((p) => p.slice(0, 2)), w * lerp(.6, .8, rnd), { col: inkC, a: .2, b: .3 });
    if (rnd > .6 && !small) e += lp3([[-.1, -.03], [-.055, -.07], [0, -.084], [.06, -.066], [.108, -.02]].map(([x, y]) => [s * (cx + x), y]), .5, rnd, inkC) + lp3([[-.095, .035], [-.04, .073], [.02, .082], [.085, .05]].map(([x, y]) => [s * (cx + x), y]), .6, rnd, inkC);
    if (rnd < .6 && !small) e += lp3([[-.06, .055], [0, .066], [.066, .052]].map(([x, y]) => [s * (cx + x), y]), lerp(.75, .7, aw), 1 - rnd, aw > .5 ? shC : ck) + lp3([[-.075, -.04], [0, -.066], [.08, -.045]].map(([x, y]) => [s * (cx + x), y + .008 * (1 - ex.open)]), lerp(.9, .55, aw), (1 - rnd) * lerp(.9, .8, aw), inkC);
    if (aw > .5 && ex.low > .3 && !small) e += [0, 1].map((i) => lp3([[.128, .0 + i * .022], [.158, -.012 + i * .03]].map(([x, y]) => [s * (cx + x), y]), .5, aw * ex.low, inkC)).join("");
    return tight < 1 ? `<g opacity="${f1(tight * 10) / 10}">${e}</g>` : e;
  };
  // ---------- brows: thick, straight
  const brow = (s) => { if (s > 0 && yaw > 72 || yaw > 112) return ""; const bi = (ex.bIn) * aw - .02 * em * 0, bo = ex.bOut * aw, f = (x, y) => [s * x, y - lerp(bi, bo, clamp((x - .05) / .26)) - (em > .5 ? .0 : 0)], sl = .012 * dead;
    const B = [[.046, -.178 + sl, 1], [.15, -.192], [.25, -.163], [.332, -.08, 1], [.25, -.1], [.15, -.115], [.042, -.108 + sl, 1]].map(([x, y, c]) => [...f(x, y), ...(c ? [1] : [])]);
    let r = fillD(path(L(B)), M.hair); if (v.frost > .05 && !small) r += iceEdge(sample(L([B[1], B[2], B[3]].map((p) => p.slice(0, 2)), 0), 5), .034 * k, Math.max(1.2, .006 * k), seed + s, { op: clamp(v.frost * 1.2), inside: .5 }); return r; };
  // ---------- hair light, frost
  let fr = "";
  if (v.frost > .02 && !small) { const Ls = L([[.225, -.27], [.23, -.2]]), Li = [[-.15, -.345, .055], [.15, -.335, .05], [-.235, -.29, .06], [.24, -.27, .045]]; fr += Li.map(([x, y, l], i) => { const a = P(x, y), b = P(x + .006, y + l * v.frost); return taperLine([a, lerp2(a, b, .5), b], w * .75, { col: M.ice, a: 0, op: .9 }); }).join(""); }
  const rimP = crown.slice(3, 58), rim = v.frost > .02 ? iceEdge(rimP, .075 * k * (.45 + .55 * v.frost), Math.max(1.6, .017 * k * (.35 + .65 * v.frost)), seed, { side: m, inside: .28, core: k > 200, op: clamp(.4 + v.frost) }) : "";
  const strands = true ? "" : [[.2, .75], [.36, .7], [.55, .68], [.7, .74]].map(([u, r], i) => { const p = crown[Math.round(u * (crown.length - 1))], c = S(0, -.12); return taperLine([lerp2(c, p, .93), lerp2(c, p, r + .1)], w * .7, { col: M.sheen, op: .8 }); }).join("");
  // ---------- put together
  let S1 = "";
  const earF = ear(1), earN = ear(-1);
  if (yaw > 90) S1 += (yaw > 150 ? earF : "");
  if (yaw > 150) S1 += earN;
  if (seen) {
    if (yaw > 95) { S1 += `<path d="${faceD}" fill="${sk.f}" stroke="${inkC}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/>`; S1 += hair; }
    else { S1 += hair + strands + (yaw < 30 ? earF : "") + mouthS + `<path d="${faceD}" fill="none" stroke="${inkC}" stroke-width="${f1(w * (split ? 1.6 : 2))}" stroke-linejoin="round"/>`; }
    if (yaw <= 95 || true) { S1 += `<clipPath id="${fid}"><path d="${faceD}"/></clipPath><g clip-path="url(#${fid})">${yaw > 95 ? g.replace(/^<path[^>]*>/, `<path d="${faceD}" fill="${sk.f}"/>`) : g}</g>`; }
    if (yaw > 95) S1 += `<clipPath id="${fid}h"><path d="${faceD}"/></clipPath>`;
    const eyeS = A2S(1) + A2S(-1) + brow(1) + brow(-1);
    S1 += yaw < 50 ? eyeS + nose : `<g clip-path="url(#${fid})">${eyeS}</g>` + nose;
    S1 += fr;
    if (yaw <= 150) S1 += earN;
  } else S1 += hair;
  if (yaw > 150 && !small) S1 += Array.from({ length: 9 }, (_, i) => { const a = lerp(-.8, .8, i / 8), q = (r, dy) => S(Math.sin(a) * r - .04 * sy * 0, -.1 + dy - Math.cos(a) * r * .3); return taperLine([q(.12, .0), q(.24, .1), q(.3, .22)], w * .6, { col: M.sheen, op: .45 }); }).join("");
  S1 += rim;
  // ---------- anchors
  const fore = P(0, -.22), mouth = split ? P(0, lerp(.29, .42, jaw / 2)) : P(0, .29 + drop * .5), noseA = P(0, .185, 0, .5), chin0 = split ? jawP[8] : S(F0[8][0], pY(F0[8][1] + drop, cz[8] * cy)), cand = [chin0, ...(split ? [RS[4], LS[4], RS[6], LS[6]] : [N[0], Fs[9], Fs[7]])], chin = cand.reduce((a, b) => b[1] > a[1] ? b : a);
  const paperO = v.paper; let pap = "", pat = null;
  if (paperO) { const pk = .74; const p = JX.paper({ x: fore[0], y: fore[1], k: k * pk, ang: v.roll, yaw: m * Math.min(yaw, 70), t: v.t, seed, suck: v.paperSuck, shadow: .8, nose: [0, .4 / pk], mouth: [0, .52 / pk, .15 / pk], ...(teeth.length ? { teeth: teeth.map((q) => [q[0], q[1], q[2], q[3]]) } : {}), ...paperO }); pap = p.svg ?? p.front ?? ""; pat = p.at; if (yaw > 95) S1 = pap + S1; }
  at = { mouth, nose: noseA, throat: P(0, split ? .5 : .32, 0, .1), chin, forehead: fore, teeth: teeth.map((p) => p.map((q) => +q.toFixed(2))), crown: S(H0[6][0], pY(H0[6][1], 0)), neckTop: S(lerp(0, -.12, sy) * (cy < 0 ? cy * -1 + 0 : 1), pY(.3, 0)), nape: S(lerp(0, -.26, sy), pY(.12, 0)), eyeL: P(-.155 * m, -.012), eyeR: P(.155 * m, -.012), jawTip: chin0, paper: pat };
  if (v.owner !== null) logHead({ owner: v.owner ?? "dad", head: [X0, Y0], rot: v.roll, headH: k, headW: k * .8, jaw: at.chin, neckTop: at.neckTop, neckBase: v.neckBase ?? at.neckTop, view: yaw > 120 ? "back" : yaw > 55 ? "side" : "front", hidden: true, creature: true });
  return { back: "", front: thrift(yaw > 95 ? S1 : S1 + pap), paper: pap, at };
}
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

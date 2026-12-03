// Lake Bodom HK restyle, kit part B7: the ROOMS S6 HOSPITAL 1960 (shots 23, 24 open), S7 KIOSK on the lake road (27), S8 DARK LAKE 1969 (28), and the cameras of shots 23, 24 (incl. the flash
// cut to the pines), 27, 28 (builder, 3 Dec 2026; spec storyboards/series/crime/bodom/DESIGN-SETS-HK.md sections 2, 4 S6 S7 S8, 5 (shutter), 7, 8 B7). Builds on crime-bodom-sets3.mjs (B1),
// bodom-s3-shore.mjs (B2: the flash shore), bodom-s3-props.mjs (B4: the shutter). Nothing in those files is edited. NO LETTERING. Deterministic: seeds + t only.
//
// ---------------------------------------------------------------- USAGE (the director reads this, not the code)
// Every set is  fn(K, t, o) -> SVG  for K = mkCam(...) (metres, y up). Put DEPTH_DEFS (S.DEPTH_DEFS) in the page <defs>; call S.resetIds() once per frame. People are GREY PLACEHOLDER CARDS at
// true scale (the people lib's cards replace them: `person(K, Ls, pos, o)` is the one place).
//   hospital(K, t, o)   S6 room 1960, light HOSPITAL (window lamp (-1.9, 1.8, -1.1)). Plan x -1.7..1.7, z -2.1..2.1, y 0..3 (the camera looks toward -z: the back wall z -2.1 holds the bed head and the
//                       clock, the window is in the LEFT wall x -1.7, so it is on screen RIGHT). Bed x -0.55..0.35, z -2.05..-0.15 (ASSUMPTION: 1.9 m long), mattress top 0.65, white enamel iron frame
//                       (tubes r 2 cm, 4 knobs with chipped paint). Cabinet x 0.38..0.82, z -2.05..-1.55 (centre (0.6, -1.8)), radiator under the window, clock dia 0.36 at (0.9, 2.1) (12 ticks, a
//                       stepping second hand), chair (1.1, -0.5) with the folded leather jacket. Mint #cfe0d4 over a dado #6e9a88 to 1.2 m, linoleum #a89a80 in 0.3 m squares, sheet #f2f0ea, blanket #7a8090
//                       with 2 stripes #4a5a78. The window pool lies on bed and floor as 6 hard parallelograms (the pane bars cast their shadows between them), light along (0.9, -0.6, 0.12) normalised
//                       (ASSUMPTION), the birch branch shadow moves in it. Detail: lily-of-the-valley in a glass (stems bent at the waterline), glass with a bent glass straw, kidney dish, chipped knobs.
//                       o { lamp [1], nils [true: the placeholder head on the pillow + the hand on the blanket edge], head [[-0.08, 0.80, -1.62] base of the card on the pillow] }
//   kiosk(K, t, o)      S7 light DUSK + the lake: box 2.4 x 1.8 x 2.5 at the origin (x -1.2..1.2, z -0.9..0.9), board-and-batten falu red flaking to grey, gable roof with 0.3 m overhang (ridge along z), hatch
//                       1.0 x 0.7 at y 1.0..1.7 in the +z face, the shutter (props lib), bulb (0, 1.95, 0.2), shelves of bottles and jars, a fly-paper strip turning, the man = flat dark placeholder card behind the
//                       hatch, crate of 12 blank-capped bottles, bicycle with a wicker basket, blank enamel plate on the gable, gravel road along z 3.5 with 2 ruts, the lake at z < -4. The warm wedge on the
//                       road = the hatch seen from the bulb; it shrinks with the shutter and is gone when it is shut. Moths circle the hatch mouth (ASSUMPTION: the bulb at y 1.95 is above the hatch top, no
//                       camera sees it), birch leaves drift.
//                       o { u [shutter 0 open .. 1 shut; the shot drives it: u = clamp((t - 2.2 s) / 0.4)], lamp [1], man [true], birch [true] }
//   darkLake(K, t, o)   S8 light DUSK, water y -0.25, the spot at the origin, camera looks +z. 3 rings grow to r 1.2 m over 2 s (start 0 / 0.3 / 0.6 s, ASSUMPTION) and fade, lit rim #6a7cb0, darker inside;
//                       3 bubbles pop (0.6 / 1.2 / 1.8 s, ASSUMPTION); lily pads at x -2.5 rocking; a reed clump at x -3 (z -1.0, ASSUMPTION); far treeline at z 200 (2 rows); the kiosk bulb a warm point at
//                       (-30, 2, 180) with ONE broken streak #ffb050 60 px wide; orange only in the sky's lowest 6 %; the first star.  o { u0 [ring time offset 0] }
//   flashPines(K, t, o) the flash of 24: the DAWN shore (shore lib) + 2 camera-facing mist bands + K5, a flat placeholder figure (#0c0d12, 1.85 m, mitt hands, feet in mist) at (8.5, ground, -1.55)
//                       between the east pines (7.6, -1.2) and (9.4, -1.9); two red points (core r 12 px #ff2a1c, halo r 31 px #c81e14 at 35 %) fade in over 4 frames from o.red0 [1.1 s].
//   shot(id, t, o)      the whole frame body for story shot id 23 | 24 | 27 | 28 at local second t: o { s [shot scale 1], sway }. Shot 24 switches at 0.9 s (the ONE cut) from the room to flashPines.
//   camFor(id, t, s)    the camera K of a shot at second t (the key list: CAMS[id].keys; 24 has keysA (room) and keysB (shore)).  CAMS, DUR (seconds per shot), LIGHT.DUSK_LAKE (added here: the
//                       water / mat ladder DUSK lacks), person(K, Ls, pos, o) the grey placeholder (o.h [1.75] metres, o.flat colour = flat silhouette, o.kind "stand"|"head").
import { n, lerp, clamp, mix, rng, pp, ell, ink, shape, poly, glint } from "./oldcel.mjs";
import { toCam, proj, P3, L3, pth, h2, cen, vsub, vdot, vnorm, vadd, vcross, card, line3 } from "./oldcel3d.mjs";
import * as S from "./crime-bodom-sets3.mjs";
import { dim, decal, plaster3 } from "./crime-hk-rooms.mjs";
import { shutter } from "./bodom-s3-props.mjs";
import { shoreInto, shoreGrade, groundY, birchSvg } from "./bodom-s3-shore.mjs";
import { teenHead } from "./crime-bodom-hk-people.mjs";
import { kioskKeeper } from "./crime-bodom-hk-cast.mjs";
import { logHand } from "./limbs.mjs";

const { LIGHT } = S, PI = Math.PI, TAU = 2 * PI, sin = Math.sin, cos = Math.cos, INK = "#170b08";
let ID = 0; const uid = (p) => `b7${p}${ID++}`;
const sstep = (a, b, u) => { u = clamp((u - a) / (b - a)); return u * u * (3 - 2 * u); };
const dep = (K, p) => toCam(K, p)[2], kpx = (K, p) => K.f3 / Math.max(0.3, dep(K, p));

// ---------------------------------------------------------------- the water / mat ladder DUSK lacks (a new key, nothing existing changes)
LIGHT.DUSK_LAKE = { ...LIGHT.DUSK, name: "DUSK_LAKE",
  water: { col: "#2b3a58", glit: "#ffb050", rip: "#1e2a44", sheen: "#e89050", mirror: "#6a80b8" },
  mat: { ...LIGHT.NIGHT.mat }, mist: null, shadow: null };

// ---------------------------------------------------------------- cameras (spec section 7)
export const CAMS = {
  23: { dur: 2.6, keys: [{ at: 0, C: [0.75, 1.30, 0.35], T: [-0.1, 0.95, -1.3], f3: 1400 }, { at: 2.6, C: [0.45, 1.22, -0.05], T: [-0.2, 0.98, -1.4], f3: 1500 }] },
  24: { dur: 2.8, cut: 0.9,
    keysA: [{ at: 0, C: [-0.05, 1.0, -1.0], T: [-0.05, 0.95, -1.65], f3: 1300 }, { at: 0.9, C: [-0.05, 0.99, -1.15], T: [-0.05, 0.95, -1.65], f3: 1300 }],
    keysB: [{ at: 0.9, C: [5.6, 1.25, -0.45], T: [8.4, 1.2, -1.6], f3: 1200 }, { at: 2.8, C: [6.1, 1.24, -0.7], T: [8.4, 1.2, -1.6], f3: 1200 }] },
  27: { dur: 2.8, keys: [{ at: 0, C: [-2.8, 1.45, 7.4], T: [0, 1.5, 0.9], f3: 1300 }, { at: 2.8, C: [-1.8, 1.5, 5.9], T: [0, 1.5, 0.9], f3: 1300 }] },
  28: { dur: 2.8, keys: [{ at: 0, C: [0, 0.75, -4.4], T: [0, -0.25, 0], f3: 1100 }, { at: 2.8, C: [0, 0.40, -3.6], T: [0, -0.25, 0], f3: 1100 }] },
};
export const DUR = { 23: 2.6, 24: 2.8, 27: 2.8, 28: 2.8 };
export function camFor(id, t, s = 1, o = {}) {
  const c = CAMS[id], keys = id === 24 ? (t < c.cut * s ? c.keysA : c.keysB) : c.keys;
  return S.camKeys(keys, s, t, { sway: o.sway ?? 1 });
}

// ---------------------------------------------------------------- people: grey placeholder cards at true scale (the people lib replaces these)
const litK = (Ls, p) => clamp(0.35 + S.lum(Ls, p, null) * 0.9, 0.3, 1);
export function person(K, Ls, pos, o = {}) {
  const PHc = o.flat || "#8a8a92", kind = o.kind || "stand", H = o.h ?? 1.75, mpp = kind === "head" ? (o.mpp ?? 0.001) : H / 1000, line = !o.flat;
  const P = (pts, col, sd) => (line ? poly(pts, col, { seed: sd, w: 5, over: 2 }) : `<path d="${pth(pts)}Z" fill="${col}"/>`);
  const E = (x, y, rx, ry, col, sd) => (line ? shape(ell(x, y, rx, ry, 14), col, { seed: sd, w: 5 }) : `<path d="${pth(ell(x, y, rx, ry, 14))}Z" fill="${col}"/>`);
  const build = kind === "head"
    ? () => P(pp(-230, 0, -200, -70, -60, -105, 60, -105, 200, -70, 230, 0), PHc, 3) + E(0, -190, 105, 135, PHc, 4)
    : () => P(pp(-26, -905, 26, -905, 34, -840, -34, -840), PHc, 2)
      + P(pp(-62, 0, -4, 0, -2, -480, -118, -500), PHc, 3) + P(pp(62, 0, 4, 0, 2, -480, 118, -500), PHc, 4)
      + P(pp(-150, -830, -60, -860, 60, -860, 150, -830, 170, -520, 118, -470, -118, -470, -170, -520), PHc, 5)
      + P(pp(-150, -830, -200, -800, -205, -500, -170, -490, -150, -520), PHc, 6) + P(pp(150, -830, 200, -800, 205, -500, 170, -490, 150, -520), PHc, 7)
      + E(0, -935, 62, 78, PHc, 8) + (o.flat ? E(-188, -470, 32, 38, PHc, 9) + E(188, -470, 32, 38, PHc, 10) : "");
  const c = card(K, pos, mpp, build, {}); if (!c) return null;
  return { z: c.z, svg: o.flat ? c.svg : dim(c.svg, litK(Ls, [pos[0], pos[1] + 0.8, pos[2]])) };
}


// ---------------------------------------------------------------- the HK people of this file (people lib: teenHead for Nils 18 in bed, cast kioskKeeper in the hatch); screen-px cards (k = 1: the people's ink scales from their head)
const card1 = (K, pos, build, o = {}) => { const d = dep(K, pos); if (d < 0.45) return null; return card(K, pos, d / K.f3, build, o); };
const softLit = (svg, Ls, p) => dim(svg, 0.78 + 0.22 * litK(Ls, p));
// Nils (18) in the hospital bed, shot 23 (room, from the foot side) and the 0-1.2 s of 24 (extreme close). t = seconds since the shot started (real s; the spec's acting times).
// 23: looks at the window (the only light), +0.8 slow blink, +1.6 the eyes leave the window and the brow lifts (he is trying to remember), +1.9 the hand closes on the blanket edge (grip).
// 24: eyes close up, the irises tremble 0.2-0.7 s, he speaks "A man in" 0.45-1.2 s (bandaged: the lips barely move).
const mixE = (a, b, u) => ({ ...a, ...Object.fromEntries(Object.keys(b).filter((k) => typeof b[k] === "number" && typeof a[k] === "number").map((k) => [k, lerp(a[k], b[k], u)])), look: [lerp(a.look[0], b.look[0], u), lerp(a.look[1], b.look[1], u)], mouth: b.mouth ?? a.mouth });
function nilsActing(t, close) {
  if (close) {
    const trem = clamp((t - 0.2) / 0.5) * clamp((0.7 - t) / 0.1 + 1), sp = clamp((t - 0.45) / 0.1) * clamp((1.25 - t) / 0.1);
    return { e: { lid: 0.34, brow: -0.3, shock: 0.05, mouth: "part", open: sp * (0.008 + 0.012 * Math.abs(sin(t * 11))), look: [0.55 + 0.16 * trem * sin(t * 62), 0.05 + 0.1 * trem * sin(t * 47 + 1)] }, yaw: 6 + 1.5 * sin(t * 0.7), tilt: 4 + 0.8 * sin(t * 0.9), grip: 0 };
  }
  const win = { lid: 0.3, brow: -0.3, shock: 0, mouth: "line", look: [1, 0] }, mem = { lid: 0.12, brow: -0.15, shock: 0.3, mouth: "line", look: [-0.1, 0.55] };
  let e = mixE(win, mem, sstep(1.6, 1.95, t));
  const bl = sstep(0.8, 0.95, t) * (1 - sstep(1.1, 1.3, t));   // the slow blink: the lid sinks over 0.15 s, shut at 0.95-1.1, opens by 1.3
  e = { ...e, lid: lerp(e.lid, 1, bl), blink: bl > 0.85 ? 1 : 0 };
  return { e, yaw: 34 + 2 * sin(t * 0.6), tilt: 6 + 0.8 * sin(t * 0.8), grip: sstep(1.9, 2.15, t) };
}
function nilsBed(HDm, t, K, hp, close) {
  const d = dep(K, hp), u = K.f3 / d, HD = HDm * u, act = nilsActing(t, close), br = sin(TAU * t / 3.4), SKIN = "#f6bdb2", PJ = "#f0eee6";
  return card1(K, hp, () => {
    const sy = -0.004 * HD * br;
    let g = `<path d="${pth(ell(0, -0.3 * HD, 0.52 * HD, 0.1 * HD, 14))}Z" fill="#7a7a96" opacity="0.28"/>`;                                   // the soft shadow of head and shoulders on the pillow
    g += `<g transform="translate(0 ${n(sy)})">` + shape([[-0.12 * HD, -0.46 * HD], [0.12 * HD, -0.46 * HD], [0.14 * HD, -0.3 * HD], [-0.14 * HD, -0.3 * HD]], SKIN, { seed: 5101, w: 4 })       // neck
      + shape([[-0.64 * HD, 0], [-0.6 * HD, -0.18 * HD], [-0.42 * HD, -0.3 * HD], [-0.16 * HD, -0.35 * HD], [0.16 * HD, -0.35 * HD], [0.42 * HD, -0.3 * HD], [0.6 * HD, -0.18 * HD], [0.64 * HD, 0]], PJ, { seed: 5102, w: Math.max(4, 0.016 * HD) })
      + ink([[-0.15 * HD, -0.35 * HD], [0, -0.22 * HD], [0.15 * HD, -0.35 * HD]], { col: "#9a9a96", w: Math.max(3, 0.012 * HD), seed: 5103 }) + `</g>`;                            // pyjama collar
    g += `<g transform="translate(${n(0.012 * HD * sin(t * 0.5))} ${n(sy * 1.4)})"><g transform="translate(0 ${n(-0.6 * HD)})">${teenHead("nils", { ...act.e }, { HD, yaw: act.yaw, tilt: act.tilt, outfit: "hospital", light: "hospital", shadeSide: -1 })}</g></g>`;
    return g;
  });
}
const handOnBlanket = (K, Ls, p, grip, t) => {   // Nils's hand on the blanket edge: the back of the hand, 4 fingers over the edge; grip 0 open .. 1 a fist (the knuckles whiten, the fingers curl in)
  const d = dep(K, p), u = K.f3 / d, SK = "#f6bdb2", SKS = "#e29c92";
  return card1(K, p, (S) => {
    const L = 0.1 * u, W = 0.05 * u; logHand({ owner: "nils.R", wrist: [S[0] + L * 0.9, S[1] - 0.2 * W], tip: [S[0] - L * (1.55 - 0.4 * grip), S[1] - 0.2 * W], grip: [S[0] - L * 0.5, S[1]], pose: grip > 0.5 ? "grip" : "open", arm: true, cover: "the sleeve and arm lie under the blanket", headH: 0.42 * u }); let g = shape(ell(0, -0.2 * W, L * (1 - 0.25 * grip), W, 14), SK, { seed: 5110, w: 4 });
    for (let i = 0; i < 4; i++) { const fy = (i - 1.5) * W * 0.5, fl = L * (0.72 - 0.34 * grip), fx = -L * 0.55 - fl * 0.5, fw = W * 0.26;
      g += shape(ell(fx, -0.2 * W + fy + grip * W * 0.2, fl * 0.5, fw, 10), i % 2 ? SKS : SK, { seed: 5111 + i, w: 3 }); }
    g += shape(ell(L * 0.35, -W * 0.95 + grip * W * 0.3, L * 0.34, W * 0.3, 10), SK, { seed: 5116, w: 3 });
    return g;
  });
};

// ---------------------------------------------------------------- small drawing helpers
// a round rod / tube from A to B (radius r m): ink outline, a toned fill, an optional chrome highlight. Screen stroke, width from the depth.
function rod(K, Ls, A, B, r, col, o = {}) {
  const l = L3(K, A, B); if (!l) return "";
  const m = vadd(A, B, 1).map((v) => v / 2), d = dep(K, m); if (d < 0.26) return "";
  const w = clamp(2 * r * K.f3 / d, o.min ?? 2.2, 240), c = o.flat ? col : S.tone(Ls, col, m, vnorm(vsub(K.C, m)));
  const D = `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`;
  return `<path d="${D}" stroke="${INK}" stroke-width="${n(w + (o.ink ?? 4))}" stroke-linecap="round" fill="none"/><path d="${D}" stroke="${c}" stroke-width="${n(w)}" stroke-linecap="round" fill="none"/>`
    + (o.hl && w > 5 ? `<path d="${D}" stroke="${o.hl}" stroke-width="${n(Math.max(1.5, w * 0.22))}" stroke-linecap="round" opacity="0.8" fill="none" transform="translate(${n(-w * 0.18)} ${n(-w * 0.18)})"/>` : "");
}
const ball = (K, Ls, c, r, col, o = {}) => {   // a lit ball (a bed knob, a bulb): a disc, a lit and a shade half, an ink rim
  const q = proj(K, c); if (!q) return ""; const d = dep(K, c), R = Math.max(2.5, r * K.f3 / d), lt = S.tone(Ls, col, c, vnorm(vsub(K.C, c)));
  return `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(R)}" fill="${lt}" stroke="${INK}" stroke-width="${n(Math.max(2, R * 0.16))}"/>`
    + (R > 5 ? `<circle cx="${n(q[0] - R * 0.3)}" cy="${n(q[1] - R * 0.3)}" r="${n(R * 0.3)}" fill="#ffffff" opacity="0.75"/>` : "") + (o.chips ? o.chips(q, R) : "");
};
function clipRect(pts, x0, x1, z0, z1) {   // Sutherland-Hodgman on [x, z]
  let P = pts;
  for (const [ax, b, keep] of [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]]) {
    const out = [], inside = (p) => (p[ax] - b) * keep >= 0;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], c = P[(i + 1) % P.length], ia = inside(a), ic = inside(c);
      if (ia) out.push(a);
      if (ia !== ic) { const u = (b - a[ax]) / (c[ax] - a[ax]); out.push([a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u]); }
    }
    P = out; if (!P.length) return [];
  }
  return P;
}
const quad = (K, Ls, P, nr, col, sd, o = {}) => S.faceL(K, Ls, P, nr, col, sd, o);
const wallQ = (O, U, len, y0, y1) => [vadd(O, [0, y0, 0]), vadd(vadd(O, U, len), [0, y0, 0]), vadd(vadd(O, U, len), [0, y1, 0]), vadd(O, [0, y1, 0])];

// ================================================================ S6 HOSPITAL ROOM 1960
const HR = { x0: -1.7, x1: 1.7, z0: -2.1, z1: 2.1, Y: 3.0 };
const HOSP = { mint: "#cfe0d4", dado: "#6e9a88", lino: "#a89a80", enamel: "#f2f0ea", sheet: "#f2f0ea", blanket: "#7a8090", stripe: "#4a5a78", jacket: "#5a3a28", wood: "#b07a52" };
const WIN = { z0: -1.7, z1: -0.6, y0: 0.9, y1: 2.5, depth: 0.3 };
const LDIR = vnorm([0.9, -0.6, 0.12]);   // the window light's travel direction (ASSUMPTION)
const paneRects = () => { const zs = [WIN.z0, (WIN.z0 + WIN.z1) / 2, WIN.z1], ys = [WIN.y0, WIN.y0 + (WIN.y1 - WIN.y0) / 3, WIN.y0 + 2 * (WIN.y1 - WIN.y0) / 3, WIN.y1], fw = 0.02, R = [];
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) R.push([zs[i] + fw, zs[i + 1] - fw, ys[j] + fw, ys[j + 1] - fw]); return R; };
// the branch outside (window coordinates z, y), swaying; twigs as polylines + leaf spots
function branchPts(t) {
  const sw = (a) => 0.035 * sin(1.1 * t + a * 2.3), tw = [[[-1.72, 2.46], [-1.55, 2.28], [-1.38, 2.18], [-1.2, 2.0], [-1.0, 1.88], [-0.78, 1.8]], [[-1.38, 2.18], [-1.3, 2.4], [-1.18, 2.52]], [[-1.2, 2.0], [-1.28, 1.76], [-1.18, 1.6]], [[-1.55, 2.28], [-1.62, 2.05], [-1.5, 1.9]]];
  return tw.map((l) => l.map(([z, y], k) => [z + sw(k + z), y + sw(k + 1 + y) * 0.8]));
}
// the window pool on a horizontal plane y = py: 6 lit parallelograms (clipped to the rect) + the branch shadow inside them
function windowPool(K, Ls, py, rect, t, o = {}) {
  const proj0 = (z, y) => { const s = (y - py) / -LDIR[1]; return [-1.7 + LDIR[0] * s, z + LDIR[2] * s]; };
  const polys = paneRects().map(([za, zb, ya, yb]) => clipRect([proj0(za, ya), proj0(zb, ya), proj0(zb, yb), proj0(za, yb)], ...rect)).filter((p) => p.length > 2);
  if (!polys.length) return "";
  const W = (p) => [p[0], py, p[1]], qs = polys.map((p) => P3(K, p.map(W))).filter(Boolean); if (!qs.length) return "";
  const id = uid("wp"); let s = `<g opacity="${o.op ?? 0.42}">${qs.map((q) => `<path d="${pth(q)}Z" fill="${LIGHT.HOSPITAL.hot}"/>`).join("")}</g>`;
  s += `<clipPath id="${id}">${qs.map((q) => `<path d="${pth(q)}Z"/>`).join("")}</clipPath><g clip-path="url(#${id})">`;
  for (const tw of branchPts(t)) {
    const pts = tw.map(([z, y]) => proj0(z, y)).filter((p) => p[0] > rect[0] - 1 && p[0] < rect[1] + 1).map((p) => proj(K, W(p))).filter(Boolean); if (pts.length < 2) continue;
    s += `<path d="${pts.map((q, i) => (i ? "L" : "M") + n(q[0]) + "," + n(q[1])).join("")}" fill="none" stroke="${LIGHT.HOSPITAL.dark}" stroke-width="${n(clamp(0.014 * K.f3 / dep(K, W(proj0(-1.2, 2))), 3, 14))}" stroke-linecap="round" opacity="0.7"/>`;
    for (let k = 1; k < tw.length; k++) { const p = proj0(tw[k][0], tw[k][1]), q = proj(K, W(p)); if (!q) continue; const R = clamp(0.045 * K.f3 / dep(K, W(p)), 4, 26); s += `<path d="${pth(ell(q[0], q[1], R, R * 0.55, 8, k))}Z" fill="${LIGHT.HOSPITAL.dark}" opacity="0.7"/>`; }
  }
  return s + "</g>";
}
export function hospital(K, t, o = {}) {
  ID = 0; const name = "HOSPITAL", Ls = S.lights(name, { lamp: o.lamp }), B = S.bin(K), { x0, x1, z0, z1, Y } = HR, LH = LIGHT.HOSPITAL; let s = `<rect width="1080" height="1920" fill="${LH.dark}"/>`;
  // ---- floor: linoleum in 0.3 m squares, each toned by the lights (so the window light steps across them)
  for (let i = 0; i < 12; i++) for (let j = 0; j < 14; j++) {
    const a = x0 + i * 0.3, b = Math.min(x1, a + 0.3), c = z0 + j * 0.3, d = Math.min(z1, c + 0.3), P = [[a, 0, c], [b, 0, c], [b, 0, d], [a, 0, d]];
    s += quad(K, Ls, P, [0, 1, 0], (i + j) % 2 ? HOSP.lino : mix(HOSP.lino, "#7a6c54", 0.3), 7000 + i * 20 + j, { w: 1.5 });
  }
  // ---- walls: mint over a dado to 1.2 m, a rail line, plaster life; the ceiling
  const walls = [[[x0, 0, z0], [1, 0, 0], x1 - x0, [0, 0, 1], 0], [[x1, 0, z1], [-1, 0, 0], x1 - x0, [0, 0, -1], 1], [[x0, 0, z1], [0, 0, -1], z1 - z0, [1, 0, 0], 2], [[x1, 0, z0], [0, 0, 1], z1 - z0, [-1, 0, 0], 3]];
  for (const [O, U, len, nr, i] of walls) {
    s += S.litPlane(K, Ls, wallQ(O, U, len, 0, 1.2), nr, HOSP.dado, 7100 + i * 3) + S.litPlane(K, Ls, wallQ(O, U, len, 1.2, Y), nr, HOSP.mint, 7101 + i * 3, { line: false });
    if (vdot(nr, vsub(K.C, cen(wallQ(O, U, len, 0, Y)))) > 0) {
      s += S.ink3(K, [vadd(vadd(O, nr, 0.004), [0, 1.2, 0]), vadd(vadd(vadd(O, U, len), nr, 0.004), [0, 1.2, 0])], { w: 3.4, col: "#4a6a5a", op: 0.9 });
      s += plaster3(K, vadd(O, nr, 0.003), U, [0, 1, 0], len, Y, 7200 + i * 13, { col: HOSP.mint, cracks: 1, stains: 1, specks: 40 });
    }
  }
  s += S.litPlane(K, Ls, [[x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1]], [0, -1, 0], "#e4e0d4", 7300);
  // ---- window in the left wall: 6 panes, deep reveals, the birch branch outside
  const M = (a, y, d) => [x0 - d, y, a], D = WIN.depth, wz0 = WIN.z0, wz1 = WIN.z1, wy0 = WIN.y0, wy1 = WIN.y1;
  { const glass = [M(wz0, wy0, D), M(wz1, wy0, D), M(wz1, wy1, D), M(wz0, wy1, D)], gq = P3(K, glass);
    if (gq) { s += `<path d="${pth(gq)}Z" fill="${LH.pane}"/>`;
      const id = uid("gl"); s += `<clipPath id="${id}"><path d="${pth(gq)}Z"/></clipPath><g clip-path="url(#${id})">`;
      for (const tw of branchPts(t)) { const q = tw.map(([z, y]) => proj(K, M(z, y, D + 0.05))).filter(Boolean); if (q.length > 1) s += `<path d="${q.map((p, i) => (i ? "L" : "M") + n(p[0]) + "," + n(p[1])).join("")}" fill="none" stroke="#3a4a40" stroke-width="${n(clamp(0.03 * K.f3 / dep(K, M(-1.2, 2, D)), 4, 26))}" stroke-linecap="round"/>`; }
      for (const tw of branchPts(t)) for (let k = 1; k < tw.length; k++) { const q = proj(K, M(tw[k][0], tw[k][1], D + 0.05)); if (q) { const R = clamp(0.07 * K.f3 / dep(K, M(-1.2, 2, D)), 8, 46); s += shape(ell(q[0], q[1], R, R * 0.6, 8, k), k % 2 ? "#6a8a6a" : "#4e6a52", { seed: 90 + k, w: 3 }); } }
      s += "</g>"; }
    const rv = [[[M(wz0, wy0, 0), M(wz1, wy0, 0), M(wz1, wy0, D), M(wz0, wy0, D)], [0, 1, 0]], [[M(wz0, wy1, 0), M(wz1, wy1, 0), M(wz1, wy1, D), M(wz0, wy1, D)], [0, -1, 0]], [[M(wz0, wy0, 0), M(wz0, wy1, 0), M(wz0, wy1, D), M(wz0, wy0, D)], [0, 0, 1]], [[M(wz1, wy0, 0), M(wz1, wy1, 0), M(wz1, wy1, D), M(wz1, wy0, D)], [0, 0, -1]]];
    rv.forEach(([P, nr], i) => { s += quad(K, Ls, P, nr, "#d8dccf", 7400 + i, { w: 3 }); });
    const fb = (za, zb, ya, yb, sd) => { const P = [M(za, ya, D - 0.03), M(zb, ya, D - 0.03), M(zb, yb, D - 0.03), M(za, yb, D - 0.03)]; return quad(K, Ls, P, [1, 0, 0], HOSP.enamel, sd, { w: 2.6 }); }, fw = 0.035, zm = (wz0 + wz1) / 2;
    s += fb(wz0, wz0 + fw, wy0, wy1, 7410) + fb(wz1 - fw, wz1, wy0, wy1, 7411) + fb(wz0, wz1, wy1 - fw, wy1, 7412) + fb(wz0, wz1, wy0, wy0 + fw, 7413) + fb(zm - fw / 2, zm + fw / 2, wy0, wy1, 7414);
    for (const k of [1, 2]) { const y = wy0 + (wy1 - wy0) * k / 3; s += fb(wz0, wz1, y - fw / 2, y + fw / 2, 7415 + k); }
    s += quad(K, Ls, [M(wz0 - 0.04, wy0, -0.04), M(wz1 + 0.04, wy0, -0.04), M(wz1 + 0.04, wy0, 0.06), M(wz0 - 0.04, wy0, 0.06)], [0, 1, 0], HOSP.enamel, 7420, { w: 2.6 });   // inner sill board
  }
  // ---- window pools on the floor and on the bed
  s += windowPool(K, Ls, 0.003, [x0, x1, z0, z1], t, { op: 0.42 });
  // ---- radiator under the window (8 fins)
  { let rs = S.boxL(K, Ls, [-1.69, 0.18, -1.66], [-1.56, 0.72, -0.64], HOSP.enamel, 7500, { w: 2.4 });
    for (let k = 1; k < 8; k++) rs += S.ink3(K, [[-1.555, 0.2, -1.66 + k * 0.1275], [-1.555, 0.7, -1.66 + k * 0.1275]], { w: 2, col: "#8a8a80", op: 0.8 });
    for (const z of [-1.55, -0.75]) rs += S.boxL(K, Ls, [-1.66, 0.08, z], [-1.6, 0.18, z + 0.05], "#8a8a80", 7510 + z * 10, { w: 2 });
    B.add([-1.62, 0.45, -1.15], rs, 0); }
  // ---- clock (back wall): dia 0.36 at (0.9, 2.1), 12 ticks, no numerals, a stepping second hand
  { const clk = decal(K, [0.9, 2.1, z0 + 0.012], [-1, 0, 0], [0, -1, 0], 0.001, () => {
      let c = shape(ell(0, 0, 184, 184, 22), "#26262a", { seed: 7600, w: 5 }) + shape(ell(0, 0, 160, 160, 22), HOSP.enamel, { seed: 7601, w: 3 });
      for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, r0 = k % 3 ? 128 : 112; c += ink([[sin(a) * r0, -cos(a) * r0], [sin(a) * 146, -cos(a) * 146]], { w: k % 3 ? 5 : 8, col: "#26262a" }); }
      const sec = Math.floor(t) % 60 / 60 * TAU, mn = (0.62 + Math.floor(t) / 3600) * TAU, hr = (10.3 / 12) * TAU;
      c += ink([[0, 0], [sin(hr) * 78, -cos(hr) * 78]], { w: 11, col: "#26262a" }) + ink([[0, 0], [sin(mn) * 118, -cos(mn) * 118]], { w: 7, col: "#26262a" }) + ink([[-sin(sec) * 24, cos(sec) * 24], [sin(sec) * 132, -cos(sec) * 132]], { w: 3.4, col: "#7a2a2a" });
      return c + shape(ell(0, 0, 11, 11, 8), "#26262a", { line: false }); }, { nr: [0, 0, 1] }); if (clk) B.put(clk.z - 0.03, clk.svg); }
  // ---- the bed (white enamel iron: posts r 2 cm, rails, bars, 4 knobs) + mattress + sheet + blanket + pillow
  { const bx0 = -0.55, bx1 = 0.35, bz0 = -2.05, bz1 = -0.15, top = 0.65, E = HOSP.enamel, R = 0.02, posts = [[bx0 + 0.03, bz0 + 0.02, 1.15], [bx1 - 0.03, bz0 + 0.02, 1.15], [bx0 + 0.03, bz1 - 0.02, 0.85], [bx1 - 0.03, bz1 - 0.02, 0.85]];
    let fr = ""; const rd = (A, Bp, r = R) => { fr += rod(K, Ls, A, Bp, r, E, { hl: "#ffffff" }); };
    for (const [x, z, h] of posts) rd([x, 0.0, z], [x, h, z]);
    for (const zz of [bz0 + 0.02, bz1 - 0.02]) { rd([bx0 + 0.03, 0.45, zz], [bx1 - 0.03, 0.45, zz]); }
    for (const xx of [bx0 + 0.03, bx1 - 0.03]) rd([xx, 0.45, bz0 + 0.02], [xx, 0.45, bz1 - 0.02]);
    for (const h of [1.12, 0.78, 0.5]) rd([bx0 + 0.03, h, bz0 + 0.02], [bx1 - 0.03, h, bz0 + 0.02]);       // headboard rails
    for (let k = 0; k <= 7; k++) { const x = lerp(bx0 + 0.03, bx1 - 0.03, k / 7); rd([x, 0.5, bz0 + 0.02], [x, 1.12, bz0 + 0.02], 0.009); }   // headboard bars
    for (const h of [0.82, 0.5]) rd([bx0 + 0.03, h, bz1 - 0.02], [bx1 - 0.03, h, bz1 - 0.02]);              // footboard rails
    for (let k = 0; k <= 4; k++) { const x = lerp(bx0 + 0.03, bx1 - 0.03, k / 4); rd([x, 0.5, bz1 - 0.02], [x, 0.82, bz1 - 0.02], 0.009); }
    B.add([0, 0.6, bz0], fr, 0.5);
    const chips = (q, Rr, sd) => { const r = rng(sd); let c = ""; for (let i = 0; i < 3; i++) { const a = r() * TAU; c += `<path d="${pth(ell(q[0] + cos(a) * Rr * 0.5, q[1] + sin(a) * Rr * 0.5, Rr * 0.28, Rr * 0.2, 7, a))}Z" fill="#4a505a"/>`; } return c; };
    posts.forEach(([x, z, h], k) => B.add([x, h, z], ball(K, Ls, [x, h + 0.03, z], 0.032, E, { chips: (q, Rr) => chips(q, Rr, 7700 + k) }), k > 1 ? -0.3 : 0.2));
    // mattress, sheet, blanket as meshes
    B.add([0, 0.55, -1.1], S.boxL(K, Ls, [bx0 + 0.04, 0.42, bz0 + 0.04], [bx1 - 0.04, 0.58, bz1 - 0.04], "#d8d4c6", 7710, { w: 2.4 }), 0.1);
    const sh = (i, j, NU, NV, zA, zB, hFn, cols) => { const u = i / NU, v = j / NV, x = lerp(bx0 + 0.04, bx1 - 0.04, u), z = lerp(zA, zB, v), edge = Math.min(u, 1 - u) * (bx1 - bx0 - 0.08), drop = edge < 0.05 ? (1 - edge / 0.05) ** 1.4 * 0.16 : 0; return [x, hFn(x, z) - drop, z]; };
    const body = (x, z) => 0.075 * Math.exp(-(((x + 0.1) / 0.17) ** 2)) * sstep(-1.4, -1.1, z) * (1 - 0.6 * sstep(-0.5, -0.2, z));
    const sheetM = S.mesh3(K, Ls, 10, 4, (i, j) => sh(i, j, 10, 4, -1.62, -1.36, (x, z) => top + 0.012 + body(x, z)), (i, j) => HOSP.sheet, { inside: [0, 0.3, -1.5], edgeW: 2.6 });
    const NU = 14, NV = 14, blanM = S.mesh3(K, Ls, NU, NV, (i, j) => sh(i, j, NU, NV, -1.4, bz1 - 0.02, (x, z) => top + 0.04 + body(x, z) + 0.008 * sin(x * 11 + z * 5)), (i, j) => { const sx = i / NU; return (sx > 0.2 && sx < 0.27) || (sx > 0.73 && sx < 0.8) ? HOSP.stripe : HOSP.blanket; }, { inside: [0, 0.3, -0.8], edgeW: 3 });
    B.add([0, top, -1.5], sheetM.svg, 0.05);
    const pil = S.mesh3(K, Ls, 8, 6, (i, j) => { const u = i / 8 * 2 - 1, v = j / 6 * 2 - 1, hh = 0.11 * (1 - u ** 6) * (1 - v ** 4) + 0.01; return [-0.1 + u * 0.3, top + 0.03 + hh, -1.74 + v * 0.18]; }, () => "#f4f2ea", { inside: [-0.1, top - 0.1, -1.74], edgeW: 2.6 });
    B.add([-0.1, top + 0.1, -1.76], pil.svg, 0.12);
    B.add([0, top + 0.05, -0.75], blanM.svg + windowPool(K, Ls, top + 0.075, [bx0, bx1, -1.4, bz1], t, { op: 0.4 }), -0.1);
    // Nils (18, people lib): head + shoulders on the pillow with the chin sling, the hand on the blanket edge. Shot 24's room cut (camera at the bed head) is the extreme close: told by the camera.
    if (o.nils !== false) { const close = o.shot === 24 || (o.shot == null && K.C[2] < -0.5), hp = o.head || [-0.08, 0.74, -1.64], hc = nilsBed(0.42, t, K, hp, close);
      if (hc) B.put(dep(K, hp) - 1.2, softLit(hc.svg, Ls, [hp[0], 0.95, hp[2]]));
      const hq = [0.12, top + 0.075, -1.3], hn = close ? null : handOnBlanket(K, Ls, hq, nilsActing(t, false).grip, t); if (hn) B.put(hn.z - 1.25, softLit(hn.svg, Ls, [0.12, 0.8, -1.3])); }
  }
  // ---- cabinet (0.6, -1.8): lily-of-the-valley, a glass with a bent glass straw, a kidney dish
  { const cx0 = 0.38, cx1 = 0.82, cz0 = -2.05, cz1 = -1.55, ct = 0.8; let cab = S.boxL(K, Ls, [cx0, 0, cz0], [cx1, ct, cz1], "#e2dfd2", 7800, { w: 3 });
    cab += quad(K, Ls, [[cx0 + 0.04, 0.45, cz1 - 0.004], [cx1 - 0.04, 0.45, cz1 - 0.004], [cx1 - 0.04, 0.74, cz1 - 0.004], [cx0 + 0.04, 0.74, cz1 - 0.004]], [0, 0, 1], "#d4d0c2", 7801, { w: 2.4 }) + quad(K, Ls, [[cx0 + 0.04, 0.08, cz1 - 0.004], [cx1 - 0.04, 0.08, cz1 - 0.004], [cx1 - 0.04, 0.4, cz1 - 0.004], [cx0 + 0.04, 0.4, cz1 - 0.004]], [0, 0, 1], "#d4d0c2", 7802, { w: 2.4 });
    for (const y of [0.6, 0.24]) { const q = proj(K, [(cx0 + cx1) / 2, y, cz1 - 0.01]); if (q) cab += ball(K, Ls, [(cx0 + cx1) / 2, y, cz1 + 0.012], 0.014, "#8a8a80"); }
    B.add([0.6, 0.4, -1.8], cab, 0.15);
    const glassAt = (x, z, h, r, sd) => S.cylinder(K, Ls, [x, ct, z], r, h, "#cfe6ea", sd, { facets: 12 });
    // lily-of-the-valley: 5 stems bent at the waterline (offset 1.2 cm below it), bells white, 2 broad leaves
    const lx = 0.49, lz = -1.88, wl = ct + 0.065; let lily = glassAt(lx, lz, 0.1, 0.036, 7810);
    lily += `<path d="${pth(P3(K, [[lx - 0.034, ct + 0.003, lz - 0.0], [lx + 0.034, ct + 0.003, lz], [lx + 0.034, wl, lz], [lx - 0.034, wl, lz]]) || [])}Z" fill="#8ab0bc" opacity="0.5"/>`;
    for (let k = 0; k < 5; k++) { const a = (k - 2) * 0.14, off = 0.012, base = [lx + a * 0.15, ct + 0.01, lz + 0.004 * k - 0.008], br = [base[0] + off, wl, base[2]], tip = [lx + a * 0.9, ct + 0.3 + 0.03 * h2(k, 3), lz + 0.05 * (k - 2) * 0.3];
      lily += S.ink3(K, [base, br], { w: 2.6, col: "#3a5a3a" }) + S.ink3(K, [br, [(br[0] + tip[0]) / 2 + 0.02, (wl + tip[1]) / 2, br[2]], tip], { w: 2.6, col: "#4e7a46" });
      for (let b = 0; b < 4; b++) { const u = 0.55 + b * 0.13, p = [lerp(br[0], tip[0], u) + 0.008 * (b % 2 ? 1 : -1), lerp(wl, tip[1], u) - 0.02 * b, br[2]], q = proj(K, p); if (q) { const Rr = clamp(0.011 * K.f3 / dep(K, p), 2.6, 15); lily += `<path d="${pth(ell(q[0], q[1], Rr, Rr * 1.1, 8, b))}Z" fill="#f8f4ea" stroke="${INK}" stroke-width="1.6"/>`; } } }
    for (const sg of [-1, 1]) lily += S.faceL(K, Ls, [[lx, wl, lz], [lx + sg * 0.1, wl + 0.07, lz + 0.01], [lx + sg * 0.16, wl + 0.02, lz + 0.01], [lx + sg * 0.05, wl - 0.005, lz - 0.01]], [0, 1, 0], "#4e7a46", 7820 + sg, { w: 2 });
    B.add([lx, ct + 0.1, lz], lily, -0.1);
    const gx = 0.7, gz = -1.9; let gs = glassAt(gx, gz, 0.1, 0.036, 7830);   // the glass with the bent glass straw
    gs += S.ink3(K, [[gx + 0.01, ct + 0.01, gz], [gx + 0.012, ct + 0.12, gz], [gx + 0.05, ct + 0.17, gz + 0.01]], { w: 4.4, col: "#dff0f4" }) + S.ink3(K, [[gx + 0.01, ct + 0.01, gz], [gx + 0.012, ct + 0.12, gz], [gx + 0.05, ct + 0.17, gz + 0.01]], { w: 1.8, col: "#8ab0bc", op: 0.9 });
    B.add([gx, ct + 0.05, gz], gs, -0.1);
    const kd = []; for (let k = 0; k < 20; k++) { const a = k / 20 * TAU; kd.push([0.62 + cos(a) * 0.09 - 0.025 * (1 - cos(a)) * 0.0, ct + 0.004, -1.68 + sin(a) * 0.045 - 0.012 * Math.max(0, cos(a * 2))]); }
    const kq = P3(K, kd); if (kq) B.add([0.62, ct, -1.68], `<path d="${pth(kq)}Z" fill="${S.tone(Ls, "#d8dee6", kd[0], [0, 1, 0])}" stroke="${INK}" stroke-width="3"/>` + (P3(K, kd.map((p) => [0.62 + (p[0] - 0.62) * 0.7, ct + 0.006, -1.68 + (p[2] + 1.68) * 0.6])) ? `<path d="${pth(P3(K, kd.map((p) => [0.62 + (p[0] - 0.62) * 0.7, ct + 0.006, -1.68 + (p[2] + 1.68) * 0.6])))}Z" fill="${S.tone(Ls, "#b8c0c8", kd[0], [0, 1, 0])}"/>` : ""), -0.12); }
  // ---- chair (1.1, -0.5) with the folded leather jacket
  { const cx = 1.1, cz = -0.5; let ch = ""; for (const [dx, dz] of [[-0.19, -0.19], [0.17, -0.19], [-0.19, 0.17], [0.17, 0.17]]) ch += S.boxL(K, Ls, [cx + dx, 0, cz + dz], [cx + dx + 0.03, 0.43, cz + dz + 0.03], HOSP.wood, 7900 + dx * 100 + dz * 10, { w: 2 });
    ch += S.boxL(K, Ls, [cx - 0.21, 0.43, cz - 0.21], [cx + 0.21, 0.46, cz + 0.21], HOSP.wood, 7910, { w: 2.6 }) + S.boxL(K, Ls, [cx + 0.17, 0.46, cz - 0.19], [cx + 0.2, 0.92, cz - 0.16], HOSP.wood, 7911, { w: 2 }) + S.boxL(K, Ls, [cx + 0.17, 0.46, cz + 0.16], [cx + 0.2, 0.92, cz + 0.19], HOSP.wood, 7912, { w: 2 });
    for (const y of [0.62, 0.8]) ch += S.boxL(K, Ls, [cx + 0.175, y, cz - 0.16], [cx + 0.195, y + 0.08, cz + 0.16], HOSP.wood, 7913 + y * 10, { w: 2 });
    ch += S.boxL(K, Ls, [cx - 0.17, 0.46, cz - 0.17], [cx + 0.15, 0.55, cz + 0.17], HOSP.jacket, 7920, { w: 3, cols: { top: "#6e4a34" } });
    ch += S.ink3(K, [[cx - 0.17, 0.555, cz - 0.09], [cx + 0.15, 0.555, cz - 0.09]], { w: 2.4, col: "#2a1a12", op: 0.8 }) + S.ink3(K, [[cx - 0.17, 0.555, cz + 0.07], [cx + 0.15, 0.555, cz + 0.07]], { w: 2, col: "#2a1a12", op: 0.6 });
    B.add([cx, 0.45, cz], ch, 0); }
  s += B.out();
  return s + S.grade(K, name, { Ls });
}

// ================================================================ S7 KIOSK on the lake road (DUSK) and S8's shared pieces
const FALU = "#9a3a2a", FALU_D = "#6a2418", GREY_WOOD = "#8a8478", PINE_BOARD = "#b07a52";
// a jagged far treeline: 2 rows of stepped crown silhouettes at z (looking -z: dir -1; looking +z: dir +1), hazed
function treeline(K, name, z, dir, o = {}) {
  const M = LIGHT[name].mat, base = M.pine.lit; let s = "";
  for (let row = 1; row >= 0; row--) {
    const zz = z + dir * row * 14, col = S.hazeCol(name, mix(base, "#000000", row ? 0 : 0.25), 100), top = [];
    for (let x = -300; x <= 300.01; x += 3) { const h = 5 + 5 * h2(Math.round(x / 3), row, 5) + 2 * sin(x * 0.05 + row * 2), peak = Math.round(x / 3) % 2 === 0; top.push([x, (peak ? h : h * 0.55) + (o.lift || 0), zz]); }
    const q = P3(K, top.concat([[300, -0.5, zz], [-300, -0.5, zz]])); if (q) s += S.farBlur(`<path d="${pth(q)}Z" fill="${row ? mix(col, LIGHT[name].haze, 0.2) : col}"/>`);
  }
  return s;
}
export function kiosk(K, t, o = {}) {
  ID = 0; const name = "DUSK", NM = "DUSK_LAKE", Ls = S.lights(name, { lamp: o.lamp }), B = S.bin(K), LD = LIGHT.DUSK, u = clamp(o.u ?? 0), L = [0, 1.95, 0.2];
  let s = S.sky(K, name, t);
  s += treeline(K, NM, -124, -1);
  s += S.water(K, NM, t, { x0: -250, x1: 250, z0: -130, z1: -4.2 });
  // ground: dusk grass, the road along z 3.5 with 2 ruts, the bank lip at z -4
  const G = LIGHT.NIGHT.mat.grass.lit;
  s += S.faceL(K, Ls, [[-80, -0.25, -4], [80, -0.25, -4], [80, 0, -4], [-80, 0, -4]], [0, 0, 1], "#3a3046", 8000, { w: 2 });
  s += S.litPlane(K, Ls, [[-80, 0, -4], [80, 0, -4], [80, 0, 60], [-80, 0, 60]], [0, 1, 0], G, 8001, { line: false });
  s += S.litPlane(K, Ls, [[-80, 0.003, 2.6], [80, 0.003, 2.6], [80, 0.003, 4.4], [-80, 0.003, 4.4]], [0, 1, 0], "#7a7078", 8002, { line: false });
  for (const rz of [3.0, 3.95]) s += S.faceL(K, Ls, [[-80, 0.005, rz - 0.14], [80, 0.005, rz - 0.14], [80, 0.005, rz + 0.14], [-80, 0.005, rz + 0.14]], [0, 1, 0], "#5a5260", 8003 + rz, { w: 1.6, flat: false });
  { const r = rng(88); let gd = ""; for (let i = 0; i < 240; i++) { const p = [K.C[0] + (r() - 0.5) * 16, 0.006, 2.7 + r() * 1.6], q = proj(K, p); if (q && dep(K, p) < 14) { const R = clamp(0.012 * K.f3 / dep(K, p), 1.2, 6); gd += `M${n(q[0] - R)},${n(q[1])}h${n(2 * R)}v${n(R)}h${n(-2 * R)}Z`; } } s += `<path d="${gd}" fill="#4a4450" opacity="0.7"/>`; }
  // the kiosk's long hard shadow (the light is the low sky band behind it) and the warm wedge from the hatch
  const kv = []; for (const x of [-1.5, 1.5]) for (const y of [0, 2.5, 3.1]) for (const z of [-1.2, 1.2]) kv.push([x, y, z]);
  s += S.castHull(K, name, kv, { ground: G, op: 0.5 });
  const yt = 1.7 - 0.7 * sstep(0, 1, u), wedge = (y) => { const k = L[1] / (L[1] - y); return [L[0] + (0.5 - L[0]) * k, L[2] + (0.9 - L[2]) * k]; };
  if (u < 0.999 && o.lamp !== 0) { const a = wedge(1.0), b = wedge(yt), pl = P3(K, [[-a[0], 0.01, a[1]], [a[0], 0.01, a[1]], [b[0], 0.01, b[1]], [-b[0], 0.01, b[1]]]); if (pl) s += `<path d="${pth(pl)}Z" fill="${LD.hot}" opacity="0.52"/>`; }
  // ---- the kiosk body: front wall with the hatch cut out (4 quads), battens, flaking, side walls, gable, roof
  const X = 1.2, ZF = 0.9, ZB = -0.9, WY = 2.5;
  const frontQ = (xa, xb, ya, yb, sd) => { const P = [[xa, ya, ZF], [xb, ya, ZF], [xb, yb, ZF], [xa, yb, ZF]]; let r = S.faceL(K, Ls, P, [0, 0, 1], FALU, sd, { w: 3 });
    for (let bx = -1.2; bx <= 1.21; bx += 0.4) if (bx > xa + 0.03 && bx < xb - 0.03) r += S.faceL(K, Ls, [[bx - 0.035, ya, ZF + 0.012], [bx + 0.035, ya, ZF + 0.012], [bx + 0.035, yb, ZF + 0.012], [bx - 0.035, yb, ZF + 0.012]], [0, 0, 1], mix(FALU, "#c05a40", 0.25), sd + 1 + Math.round(bx * 10), { w: 1.8 }); return r; };
  B.add([-0.85, 1.25, ZF], frontQ(-X, -0.5, 0, WY, 8100), 0); B.add([0.85, 1.25, ZF], frontQ(0.5, X, 0, WY, 8110), 0);
  B.add([0, 0.5, ZF], frontQ(-0.5, 0.5, 0, 1.0, 8120), 0); B.add([0, 2.1, ZF], frontQ(-0.5, 0.5, 1.7, WY, 8130), 0);
  // hatch reveals (the lit frame): 4 faces, warm
  { const hv = [[[[-0.5, 1.0, ZF], [0.5, 1.0, ZF], [0.5, 1.0, ZF - 0.05], [-0.5, 1.0, ZF - 0.05]], [0, 1, 0]], [[[-0.5, 1.7, ZF], [0.5, 1.7, ZF], [0.5, 1.7, ZF - 0.05], [-0.5, 1.7, ZF - 0.05]], [0, -1, 0]], [[[-0.5, 1.0, ZF], [-0.5, 1.7, ZF], [-0.5, 1.7, ZF - 0.05], [-0.5, 1.0, ZF - 0.05]], [1, 0, 0]], [[[0.5, 1.0, ZF], [0.5, 1.7, ZF], [0.5, 1.7, ZF - 0.05], [0.5, 1.0, ZF - 0.05]], [-1, 0, 0]]];
    B.add([0, 1.35, ZF - 0.02], hv.map(([P, nr], i) => S.faceL(K, Ls, P, nr, "#f0ece0", 8140 + i, { w: 2.4 })).join(""), -0.02); }
  // plank counter board (pine #b07a52) at the hatch sill
  B.add([0, 1.0, ZF + 0.1], S.boxL(K, Ls, [-0.56, 0.97, ZF - 0.02], [0.56, 1.01, ZF + 0.22], PINE_BOARD, 8150, { w: 2.6 }), -0.05);
  // side walls, back wall, the gable, the roof
  B.add([-X, 1.25, 0], S.faceL(K, Ls, [[-X, 0, ZB], [-X, 0, ZF], [-X, WY, ZF], [-X, WY, ZB]], [-1, 0, 0], FALU_D, 8160, { w: 3 }) + [-0.5, 0.1, 0.7].map((z, i) => S.faceL(K, Ls, [[-X - 0.012, 0, z - 0.035], [-X - 0.012, 0, z + 0.035], [-X - 0.012, WY, z + 0.035], [-X - 0.012, WY, z - 0.035]], [-1, 0, 0], mix(FALU_D, "#c05a40", 0.2), 8161 + i, { w: 1.8 })).join(""), 0.3);
  B.add([X, 1.25, 0], S.faceL(K, Ls, [[X, 0, ZB], [X, 0, ZF], [X, WY, ZF], [X, WY, ZB]], [1, 0, 0], FALU_D, 8170, { w: 3 }), 0.3);
  { const gp = [[-X, WY, ZF], [X, WY, ZF], [X, WY + 0.12, ZF], [0, WY + 0.6, ZF], [-X, WY + 0.12, ZF]]; let g = S.faceL(K, Ls, gp, [0, 0, 1], FALU, 8180, { w: 3 });
    for (let bx = -0.8; bx <= 0.81; bx += 0.4) g += S.faceL(K, Ls, [[bx - 0.035, WY, ZF + 0.012], [bx + 0.035, WY, ZF + 0.012], [bx + 0.035, WY + 0.5 - 0.4 * Math.abs(bx) * 0.9, ZF + 0.012], [bx - 0.035, WY + 0.5 - 0.4 * Math.abs(bx) * 0.9, ZF + 0.012]], [0, 0, 1], mix(FALU, "#c05a40", 0.25), 8181 + Math.round(bx * 10), { w: 1.6 });
    // the blank enamel plate on the gable (white, blue rim, no lettering)
    const pc = [0, 2.78, ZF + 0.02], pq = proj(K, pc);
    if (pq) { const R = 0.14 * kpx(K, pc), ten = S.tone(Ls, "#f2f0ea", pc, [0, 0, 1]); g += `<ellipse cx="${n(pq[0])}" cy="${n(pq[1])}" rx="${n(R)}" ry="${n(R)}" fill="#2a4a9a" stroke="${INK}" stroke-width="3"/><circle cx="${n(pq[0])}" cy="${n(pq[1])}" r="${n(R * 0.82)}" fill="${ten}"/><circle cx="${n(pq[0])}" cy="${n(pq[1])}" r="${n(R * 0.55)}" fill="none" stroke="${mix(ten, "#2a4a9a", 0.18)}" stroke-width="2"/>`; }
    B.add([0, WY + 0.2, ZF], g, -0.05);
    // roof: soffits of the overhang, the two front barge boards, tar-paper
    const tar = "#2a2a30"; let rf = "";
    for (const sg of [-1, 1]) { rf += S.faceL(K, Ls, [[sg * 1.5, WY, ZF], [sg * 1.5, WY, 1.2], [0, WY + 0.6 + 0.0, 1.2], [0, WY + 0.6, ZF]], [sg * 0.37, -0.93, 0], tar, 8190 + sg, { w: 2.6 }) + S.faceL(K, Ls, [[sg * 1.5, WY, 1.2], [0, WY + 0.6, 1.2], [0, WY + 0.5, 1.2], [sg * 1.5, WY - 0.1, 1.2]], [0, 0, 1], mix(tar, "#5a5a62", 0.3), 8192 + sg, { w: 2.4 }); rf += S.faceL(K, Ls, [[sg * 1.5, WY, -1.2], [sg * 1.5, WY, 1.2], [sg * 1.2, WY, 1.2], [sg * 1.2, WY, -1.2]], [0, -1, 0], tar, 8196 + sg, { w: 2.4 }); }
    B.add([0, WY + 0.2, 1.1], rf, -0.1); }
  // flaking falu red -> grey wood (a decal of irregular patches), thicker near the foot and the corners
  { const fl = decal(K, [-X, WY, ZF + 0.016], [1, 0, 0], [0, -1, 0], 0.001, () => { const r = rng(8210); let c = ""; for (let i = 0; i < 16; i++) { const px = 2400 * r(), py = 2500 * (0.45 + 0.55 * r() ** 0.8), w = 18 + 52 * r(), h = 12 + 30 * r(); if (px > 1250 && px < 1950 && py > 790 && py < 1520) continue; if (px > 1050 && px < 2150 && py < 500) continue; c += shape(ell(px, py, w, h, 9, i), GREY_WOOD, { seed: 8211 + i, w: 2, jit: 6, line: false }) + shape(ell(px + w * 0.5, py - h * 0.3, w * 0.5, h * 0.4, 7, i), mix(FALU, GREY_WOOD, 0.45), { line: false }); } return c; }, { nr: [0, 0, 1] }); if (fl) B.put(fl.z - 0.04, fl.svg);
    const fs = decal(K, [-X - 0.016, WY, ZF], [0, 0, -1], [0, -1, 0], 0.001, () => { const r = rng(8250); let c = ""; for (let i = 0; i < 9; i++) c += shape(ell(1800 * r(), 2500 * (0.5 + 0.5 * r() ** 0.8), 18 + 45 * r(), 12 + 28 * r(), 9, i), GREY_WOOD, { seed: 8251 + i, w: 2, jit: 5, line: false }); return c; }, { nr: [-1, 0, 0] }); if (fs) B.put(fs.z - 0.02, fs.svg); }
  // interior: back wall, side faces, ceiling, shelves with bottles and jars, bulb on its flex, fly-paper strip, the man
  const IN = "#6a4a3a";
  B.add([0, 1.25, ZB + 0.05], S.litPlane(K, Ls, [[-1.15, 0, ZB + 0.05], [1.15, 0, ZB + 0.05], [1.15, WY, ZB + 0.05], [-1.15, WY, ZB + 0.05]], [0, 0, 1], IN, 8300, { line: false }), 1);
  B.add([1.15, 1.25, 0], S.litPlane(K, Ls, [[1.15, 0, ZF - 0.05], [1.15, 0, ZB + 0.05], [1.15, WY, ZB + 0.05], [1.15, WY, ZF - 0.05]], [-1, 0, 0], IN, 8301, { line: false }), 0.9);
  B.add([-1.15, 1.25, 0], S.litPlane(K, Ls, [[-1.15, 0, ZB + 0.05], [-1.15, 0, ZF - 0.05], [-1.15, WY, ZF - 0.05], [-1.15, WY, ZB + 0.05]], [1, 0, 0], IN, 8302, { line: false }), 0.9);
  B.add([0, 0.03, 0], S.litPlane(K, Ls, [[-1.15, 0.03, ZB], [1.15, 0.03, ZB], [1.15, 0.03, ZF], [-1.15, 0.03, ZF]], [0, 1, 0], "#7a5a42", 8303, { line: false }), 0.9);
  { const r = rng(8310); let sh = "";
    for (const y of [1.15, 1.45, 1.75]) { sh += S.boxL(K, Ls, [-1.1, y - 0.03, ZB + 0.05], [1.1, y, ZB + 0.35], PINE_BOARD, 8311 + y * 10, { w: 2.4 });
      for (let x = -1.0; x < 1.0; x += 0.13 + 0.05 * r()) { const kind = r() < 0.3 ? "jar" : r() < 0.5 ? "amber" : "green", p = [x, y, ZB + 0.2 + 0.05 * r()];
        const cc = card(K, p, 0.001, () => { const col = { green: "#4a7a58", amber: "#9a6a30", jar: "#cfe0d4" }[kind], cl = S.tone(Ls, col, p, [0, 0, 1]), lid = S.tone(Ls, "#c8ccd4", p, [0, 0, 1]);
          return (kind === "jar" ? poly(pp(-48, 0, 48, 0, 52, -118, -52, -118), cl, { seed: Math.round(x * 90), w: 4 }) + poly(pp(-54, -118, 54, -118, 54, -140, -54, -140), lid, { seed: Math.round(x * 90) + 1, w: 4 })
            : poly(pp(-34, 0, 34, 0, 36, -140, 14, -190, 14, -240, -14, -240, -14, -190, -36, -140), cl, { seed: Math.round(x * 90), w: 4 }) + poly(pp(-17, -240, 17, -240, 17, -256, -17, -256), lid, { seed: Math.round(x * 90) + 1, w: 3 })) + glint(-16, -80, 13); }); if (cc) sh += cc.svg; } }
    B.add([0, 1.5, ZB + 0.2], sh, 0.8); }
  // the flex + bare bulb (hot disc with 2 hard rings)
  { const bq = proj(K, L), fq = proj(K, [0, WY, L[2]]); let bs = "";
    if (fq && bq) bs += `<path d="M${n(fq[0])},${n(fq[1])}L${n(bq[0])},${n(bq[1] - 10)}" stroke="#1e1e24" stroke-width="3.5" fill="none"/>`;
    if (bq) { const R = 0.05 * kpx(K, L); bs += `<circle cx="${n(bq[0])}" cy="${n(bq[1])}" r="${n(R * 3)}" fill="${LD.hot}" opacity="0.28"/><circle cx="${n(bq[0])}" cy="${n(bq[1])}" r="${n(R * 1.9)}" fill="${LD.hot}" opacity="0.5"/><circle cx="${n(bq[0])}" cy="${n(bq[1])}" r="${n(R)}" fill="#fff6d8" stroke="${INK}" stroke-width="2.4"/>`; }
    B.add(L, bs, 0.3); }
  // fly-paper strip turning, hung inside the hatch top
  { const fx = -0.3, fy1 = 1.66, fy0 = 1.18, fz = ZF - 0.12, wd = 0.045 * Math.abs(cos(t * 0.9 + 0.5)) + 0.004, P = [[fx - wd, fy1, fz], [fx + wd, fy1, fz], [fx + wd, fy0, fz], [fx - wd, fy0, fz]], q = P3(K, P);
    if (q) { let fp = `<path d="${pth(q)}Z" fill="${S.tone(Ls, "#d8b860", [fx, 1.4, fz], [0, 0, 1])}" stroke="${INK}" stroke-width="2.6"/>`; const r = rng(8320); for (let i = 0; i < 9; i++) { const p = proj(K, [fx + (r() - 0.5) * wd * 1.4, lerp(fy0 + 0.04, fy1 - 0.06, r()), fz]); if (p) fp += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(clamp(0.006 * kpx(K, P[0]), 1.5, 6))}" fill="#1a1620"/>`; } const tq = proj(K, [fx, fy1, fz]); if (tq) fp += `<path d="M${n(tq[0])},${n(tq[1])}l0,-14" stroke="#1e1e24" stroke-width="2.4"/>`; B.add([fx, 1.4, fz], fp, 0.2); } }
  // the keeper behind the hatch (cast kioskKeeper: one flat backlit shape, head + shoulders): still, breathing; from lib 1.74 s the head turns after the campers (one ear appears), from 1.85 s an arm
  // reaches up for the shutter cord and is up as the shutter starts to fall (the lib's shutter drops from 2.2 s; the spec's 3.55 s of 4.04 s sits after it: ASSUMPTION, cord timed to the lib's shutter)
  if (o.man !== false) { const mp = [0.05, 0.9, 0.5], tl = t / (o.s ?? 1), turn = sstep(1.74, 2.2, tl), cord = sstep(1.85, 2.2, tl) * (1 - sstep(2.5, 2.8, tl)), W = 0.62, br = sin(TAU * t / 3.4);
    const mc = card1(K, mp, () => { const w = W * K.f3 / dep(K, mp); return `<g transform="translate(${n(0.004 * w * sin(t * 0.7))} ${n(-0.006 * w * br)})">${kioskKeeper({ x: 0, y: 0, w, turn, cord })}</g>`; });
    if (mc) B.put(mc.z + 0.25, mc.svg); }
  // the shutter (props lib): u 0 propped open .. 1 shut
  { const sr = shutter(K, name, [0, 1.7, ZF], { u, ground: 0 }); B.put(dep(K, [0, 1.5, ZF + 0.4]), sr.svg); }
  // crate of 12 blank-capped bottles with glints, at the foot of the left-front corner
  { const cx = -1.0, cz = 1.35; let cr = S.boxL(K, Ls, [cx - 0.24, 0, cz - 0.17], [cx + 0.24, 0.26, cz + 0.17], PINE_BOARD, 8400, { w: 2.6, skip: ["top"] }); const r = rng(8401);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = cx - 0.18 + i * 0.12, z = cz - 0.1 + j * 0.1; cr += S.cylinder(K, Ls, [x, 0.02, z], 0.032, 0.26, "#5a3a22", 8410 + i * 3 + j, { facets: 8, baseInk: false }) + S.cylinder(K, Ls, [x, 0.28, z], 0.018, 0.02, "#c8ccd4", 8440 + i * 3 + j, { facets: 8 });
      if (r() < 0.45) { const q = proj(K, [x - 0.015, 0.2, z + 0.03]); if (q) cr += glint(q[0], q[1], clamp(0.025 * kpx(K, [x, 0.2, z]), 5, 18)); } }
    B.add([cx, 0.15, cz], cr, 0); }
  // bicycle with a wicker basket, leaning at the right-front corner (rings, spokes, tubes, basket)
  { const bxx = 1.62; let bk = ""; const ring = (zc) => { const pts = Array.from({ length: 28 }, (_, i) => [bxx, 0.33 + cos(i / 28 * TAU) * 0.33, zc + sin(i / 28 * TAU) * 0.33]); return S.ink3(K, pts.concat([pts[0]]), { w: 5.5, col: "#26262a" }) + [0, 1, 2, 3, 4, 5].map((k) => { const a = k / 6 * PI; return S.ink3(K, [[bxx, 0.33 + cos(a) * 0.32, zc + sin(a) * 0.32], [bxx, 0.33 - cos(a) * 0.32, zc - sin(a) * 0.32]], { w: 1.3, col: "#c8ccd4", op: 0.8 }); }).join(""); };
    bk += ring(-0.15) + ring(0.85);
    const E2 = "#1e1e24", hl = "#d8dee6", rd2 = (A, Bp, r = 0.012, c = E2) => rod(K, Ls, A, Bp, r, c, { hl });
    bk += rd2([bxx, 0.33, -0.15], [bxx, 0.62, 0.22]) + rd2([bxx, 0.62, 0.22], [bxx, 0.9, 0.72]) + rd2([bxx, 0.33, -0.15], [bxx, 0.9, 0.72], 0.014) + rd2([bxx, 0.33, 0.85], [bxx, 0.95, 0.76], 0.012) + rd2([bxx, 0.33, -0.15], [bxx, 0.62, 0.0], 0.01) + rd2([bxx, 0.95, 0.76], [bxx, 0.98, 0.78], 0.016);
    bk += rd2([bxx - 0.2, 1.0, 0.78], [bxx + 0.2, 1.0, 0.78], 0.01, hl) + S.boxL(K, Ls, [bxx - 0.07, 0.66, 0.1], [bxx + 0.07, 0.7, 0.34], "#5a3422", 8450, { w: 2.2 });   // handlebar, saddle
    const wic = "#b8884a", bq = [bxx - 0.19, 0.78, 0.78]; let bsk = S.boxL(K, Ls, [bxx - 0.19, 0.78, 0.82], [bxx + 0.19, 1.06, 1.18], wic, 8460, { w: 2.6 });   // basket
    for (let k = 1; k < 7; k++) bsk += S.ink3(K, [[bxx - 0.19 + k * 0.054, 0.79, 0.8], [bxx - 0.19 + k * 0.054, 1.05, 0.8]], { w: 1.8, col: "#6a4a28", op: 0.8 });
    for (let k = 1; k < 5; k++) bsk += S.ink3(K, [[bxx - 0.19, 0.78 + k * 0.056, 0.8], [bxx + 0.19, 0.78 + k * 0.056, 0.8]], { w: 1.8, col: "#6a4a28", op: 0.8 });
    void bq; B.add([bxx, 0.5, 0.4], bk, 0); B.add([bxx, 0.9, 1.0], bsk, -0.15); }
  // moths circling the hatch mouth (ASSUMPTION: the bulb is not visible), a few birch leaves drifting
  { let mo = ""; for (let i = 0; i < 6; i++) { const a = t * (1.6 + 0.35 * i) + i * 1.9, rr = 0.14 + 0.07 * h2(i, 2), p = [0.18 * Math.sin(a * 0.5 + i) + rr * cos(a), 1.78 + rr * 0.7 * sin(a * 1.3), ZF + 0.28 + 0.12 * sin(a)], q = proj(K, p); if (!q) continue;
      const R = clamp(0.022 * kpx(K, p), 3, 14), fl = sin(t * 38 + i * 2) * 0.55 + 0.6;
      mo += `<g transform="translate(${n(q[0])} ${n(q[1])})"><path d="${pth(ell(-R * 0.7, 0, R * 0.8, R * fl * 0.7, 8))}Z M${pth(ell(R * 0.7, 0, R * 0.8, R * fl * 0.7, 8)).slice(1)}Z" fill="#cfc8b8" stroke="${INK}" stroke-width="1.6"/><ellipse rx="${n(R * 0.22)}" ry="${n(R * 0.55)}" fill="#3a3040"/></g>`; }
    B.put(dep(K, [0, 1.8, ZF + 0.3]) - 0.4, mo); }
  if (o.birch !== false) { const bp = [-3.9, 0, -1.4]; const b = birchSvg(K, Ls, NM, t, bp[0], bp[2], 6); B.add([bp[0], 6, bp[2]], b.svg, 0);
    let lf = ""; for (let i = 0; i < 9; i++) { const ph = (t * 0.22 + i * 0.113) % 1, p = [bp[0] + 1.6 * h2(i, 3) - 0.2 + 0.5 * sin(t * 1.1 + i), 6.5 * (1 - ph) + 0.2, bp[2] + 1 + 3.5 * h2(i, 5)], q = proj(K, p); if (q) { const R = clamp(0.05 * kpx(K, p), 3, 26); lf += `<path d="${pth(ell(q[0], q[1], R, R * 0.55, 8, i))}Z" fill="#c8a850" stroke="${INK}" stroke-width="1.6" transform="rotate(${n(40 * sin(t * 2.1 + i * 1.7))} ${n(q[0])} ${n(q[1])})"/>`; } }
    B.put(dep(K, [bp[0], 3, 3]), lf); }
  s += B.out();
  return s + S.grade(K, name, { Ls });
}

// ================================================================ S8 DARK LAKE 1969
export function darkLake(K, t, o = {}) {
  ID = 0; const name = "DUSK", NM = "DUSK_LAKE", Ls = S.lights(name, { lamp: 0 }), WY = -0.25, B = S.bin(K), t0 = o.u0 ?? 0, W = LIGHT[NM].water; let s = S.sky(K, name, t);
  const bulb = [-30, 2, 180], bq = proj(K, bulb);
  // far treeline at z 200 (2 card rows), its mirror, the kiosk as a dark speck under its bulb
  s += treeline(K, NM, 200, 1, { lift: 0 });
  const mirror = S.farBlur(`<path d="${pth(P3(K, Array.from({ length: 121 }, (_, i) => S.mirrorY([-300 + i * 5, 6 + 3 * h2(i, 7, 2), 200])).concat([[300, -0.25, 200], [-300, -0.25, 200]])) || [])}Z" fill="${mix(LIGHT.NIGHT.mat.pine.lit, LIGHT[NM].haze, 0.35)}"/>`);
  if (bq) { const R = clamp(2.2 * K.f3 / 180, 6, 40); s += `<path d="${pth(P3(K, [[-31.2, 0, 180], [-28.8, 0, 180], [-28.8, 2.5, 180], [-31.2, 2.5, 180]]) || [])}Z" fill="#0e0c14"/>`; }
  s += S.water(K, NM, t, { x0: -300, x1: 300, z0: -40, z1: 200, mirror });
  // the one broken streak #ffb050 (60 px wide at the near end), the bulb a tiny warm point
  if (bq) { const hy = bq[1] + 60; let st = ""; const r = rng(2802), bot = 1960; let y = bq[1] + 26, i = 0;
    while (y < bot) { const u = clamp((y - hy) / (bot - hy)), w = lerp(4, 60, u ** 1.15) * (0.55 + 0.45 * r()), hh = lerp(3, 26, u) * (0.6 + 0.8 * r()), gap = lerp(5, 38, u) * (0.6 + r() * 0.9), off = (r() - 0.5) * w * 0.3 * Math.sin(t * 0.8 + i);
      if (((t * 0.7 + r()) % 1) < 0.78) st += `<rect x="${n(bq[0] - w / 2 + off)}" y="${n(y)}" width="${n(w)}" height="${n(hh)}" fill="#ffb050" opacity="0.85"/>`; y += hh + gap; i++; }
    s += st + `<circle cx="${n(bq[0])}" cy="${n(bq[1])}" r="9" fill="#ffb050" opacity="0.4"/><circle cx="${n(bq[0])}" cy="${n(bq[1])}" r="3.6" fill="#fff0c0"/>`; }
  // the first star
  { const sp = proj(K, vadd(K.C, vnorm([-0.35, 0.42, 0.8]), 1000)); if (sp) s += glint(sp[0], sp[1], 14 + 3 * sin(t * 2.4), "#f4f4ff") + `<circle cx="${n(sp[0])}" cy="${n(sp[1])}" r="3" fill="#ffffff"/>`; }
  // rings over the spot: grow to r 1.2 m over 2 s, fade; lit rim, darker inside; 3 bubbles pop
  const ringPoly = (r, k) => Array.from({ length: 40 }, (_, i) => { const a = i / 40 * TAU, rr = r * (1 + 0.035 * sin(a * 7 + k * 2 + t * 1.5)); return [cos(a) * rr, WY + 0.002, sin(a) * rr]; });
  let rg = "";
  [0.2, 0.45, 0.7].forEach((st, k) => { const u = (t + t0 - st) / 2; if (u <= 0 || u >= 1) return; const r = 1.2 * (1 - (1 - u) ** 1.7), a = 1 - sstep(0.55, 1, u), outer = P3(K, ringPoly(r, k)), inner = P3(K, ringPoly(r * 0.86, k)); if (!outer || !inner) return;
    rg += `<g opacity="${n(a * 100) / 100}"><path d="${pth(outer)}Z" fill="${W.mirror}"/><path d="${pth(inner)}Z" fill="${mix(W.col, "#101a30", 0.5)}" opacity="0.95"/></g>`; });
  s += rg;
  [[0.8, 0.12, 0.05], [1.3, -0.15, -0.1], [1.8, 0.05, 0.2]].forEach(([tb, x, z]) => { const dt = t + t0 - tb; if (dt < 0 || dt > 0.55) return; const p = [x, WY + 0.01, z]; if (dt < 0.35) { const R = (0.02 + 0.05 * dt / 0.35), q = P3(K, Array.from({ length: 14 }, (_, i) => [x + cos(i / 14 * TAU) * R, WY + 0.01 + sin(i / 14 * TAU) * R * 0.0, z + sin(i / 14 * TAU) * R])); if (q) s += `<path d="${pth(q)}Z" fill="${W.mirror}" opacity="0.55" stroke="#c8d4f0" stroke-width="2.6"/>`; }
    else { const e = (dt - 0.35) / 0.2, R = 0.07 + 0.12 * e, q = P3(K, Array.from({ length: 16 }, (_, i) => [x + cos(i / 16 * TAU) * R, WY + 0.01, z + sin(i / 16 * TAU) * R])); if (q) s += `<path d="${pth(q)}Z" fill="none" stroke="#c8d4f0" stroke-width="${n(3 * (1 - e) + 0.6)}" opacity="${n(1 - e)}"/>`; } void p; });
  // lily pads at x -2.5 rocking on the rings
  for (let k = 0; k < 4; k++) { const z = 2.0 + 0.7 * k + 0.2 * h2(k, 3), rk = 0.015 * sin(t * 3.1 + k * 1.7), p = [-2.5 + 0.2 * h2(k, 4), WY + 0.004, z], R = 0.2 + 0.05 * h2(k, 5);
    const pts = Array.from({ length: 18 }, (_, i) => { const a = 0.35 + i / 17 * (TAU - 0.7); return [p[0] + cos(a) * R, p[1] + rk * cos(a * 1.0 + t) * 0 + rk * sin(a) * 2, p[2] + sin(a) * R * 0.9]; }).concat([[p[0], p[1], p[2]]]), q = P3(K, pts);
    if (q) s += `<path d="${pth(q)}Z" fill="${mix("#2a4a38", W.col, 0.25)}" stroke="${INK}" stroke-width="3"/>`; }
  // reed clump at x -3 (z -1.0), stems bent, plumes
  { const r = rng(2803); let rs = ""; for (let i = 0; i < 16; i++) { const bx = -3 + (r() - 0.5) * 0.7, bz = 3.0 + (r() - 0.5) * 0.5, hh = 1.2 + 0.9 * r(), sw = 0.05 * sin(t * 1.4 + i), bend = (r() - 0.5) * 0.6, A = [bx, WY, bz], Cc = [bx + bend * 0.5 + sw, WY + hh * 0.6, bz], T = [bx + bend + sw * 2, WY + hh, bz], pa = proj(K, A), pc = proj(K, Cc), pt = proj(K, T);
      if (!pa || !pc || !pt) continue; const w = clamp(0.012 * kpx(K, A), 3, 16), col = S.tone(Ls, LIGHT.NIGHT.mat.reeds.lit, A, [0, 0, -1]);
      rs += `<path d="M${n(pa[0])},${n(pa[1])}Q${n(pc[0])},${n(pc[1])} ${n(pt[0])},${n(pt[1])}" fill="none" stroke="${INK}" stroke-width="${n(w + 4)}" stroke-linecap="round"/><path d="M${n(pa[0])},${n(pa[1])}Q${n(pc[0])},${n(pc[1])} ${n(pt[0])},${n(pt[1])}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round"/>`;
      if (r() < 0.6) rs += shape(ell(pt[0], pt[1] - w * 4, w * 1.3, w * 4.6, 8, i), mix(col, "#8a7a70", 0.3), { seed: 2810 + i, w: 3 }); }
    B.add([-3, 0.5, 3], rs, 0); }
  s += B.out();
  return s + S.grade(K, name, { Ls, holes: bq ? [{ x: bq[0], y: bq[1], r: 160, k: 0.45 }] : [] });
}

// K5 (shot 24), Fable check 2 fix 5: rounded shoulders (r 60), arms hung clear of the body (18 gap), head, legs lost in the mist from the knee down. Flat #0c0d12 card, units ~ px at 1.85 m.
function killerFig(K, pos, H = 1.85) {
  const C = "#0c0d12", ID_ = "k5leg";
  const build = () => `<defs><linearGradient id="${ID_}" gradientUnits="userSpaceOnUse" x1="0" y1="-300" x2="0" y2="-110"><stop offset="0" stop-color="${C}" stop-opacity="1"/><stop offset="1" stop-color="${C}" stop-opacity="0"/></linearGradient></defs>`
    + `<path d="M-115,-470 L-115,-770 A60,60 0 0 1 -55,-830 L55,-830 A60,60 0 0 1 115,-770 L115,-470 Z" fill="${C}"/>`
    + `<path d="M-189,-770 A28,28 0 0 1 -133,-770 L-133,-470 L-189,-470 Z" fill="${C}"/>`
    + `<path d="M133,-770 A28,28 0 0 1 189,-770 L189,-470 L133,-470 Z" fill="${C}"/>`
    + `<ellipse cx="-161" cy="-440" rx="32" ry="38" fill="${C}"/><ellipse cx="161" cy="-440" rx="32" ry="38" fill="${C}"/>`
    + `<rect x="-24" y="-870" width="48" height="50" fill="${C}"/><ellipse cx="0" cy="-935" rx="62" ry="78" fill="${C}"/>`
    + `<path d="M-100,-480 L-8,-480 L-6,0 L-84,0 Z M100,-480 L8,-480 L6,0 L84,0 Z" fill="url(#${ID_})"/>`;
  const c = card(K, pos, H / 1000, build, {}); return c ? { z: c.z, svg: c.svg } : null;
}

// ================================================================ the flash of 24: the DAWN shore + K5 between the east pines
function mistBandX(K, name, t, x, y0, y1, z0, z1, kind, seed) {   // a camera-facing hand-cut band at world x (the camera looks along +x here), 2 flat opacities
  const S_ = LIGHT[name], M = S_.mist, op = kind === "low" ? M.low : M.mid, h = y1 - y0, dr = 0.06 * t, zs = []; for (let z = z0; z <= z1 + 0.01; z += 1.5) zs.push(z);
  const topAt = (z, f) => y0 + h * f * (0.78 + 0.22 * (0.5 * sin((z - dr) * 0.9 + seed) + 0.35 * sin((z - dr) * 2.3 + seed * 2) + 0.2 * h2(Math.round((z - dr) / 1.5), seed, 4))) + 0.05 * h * sin(TAU * 0.15 * t + z * 0.4 + seed);
  const mk = (f) => zs.map((z) => [x, topAt(z, f), z]).concat([[x, y0, z1], [x, y0, z0]]), qe = P3(K, mk(1)), qc = P3(K, mk(0.62)); if (!qe) return null;
  const e = op * 0.30 / 0.55, core = (op - e) / (1 - e);
  return { z: dep(K, [x, (y0 + y1) / 2, (z0 + z1) / 2]), svg: `<path d="${pth(qe)}Z" fill="${M.col}" opacity="${n(e * 100) / 100}"/>` + (qc ? `<path d="${pth(qc)}Z" fill="${M.col}" opacity="${n(core * 100) / 100}"/>` : "") };
}
export function flashPines(K, t, o = {}) {
  const name = "DAWN", B = S.bin(K), Ls = S.lights(name), red0 = o.red0 ?? 1.1, fp = [o.fig ? o.fig[0] : 8.5, 0, o.fig ? o.fig[1] : -1.55]; fp[1] = groundY(fp[0], fp[2]);
  const under = shoreInto(K, t, { light: name, mist: false, skipPine: o.skipPine, plate: true }, B);
  for (const [x, y0, y1, kind, sd] of [[8.9, 0, 0.5, "low", 3], [11.5, 0, 6.5, "mid", 5], [16, 0, 8, "mid", 6]]) { const m = mistBandX(K, name, t, x, y0, y1, -14, 12, kind, sd); if (m) B.put(m.z, m.svg); }
  const fc = killerFig(K, fp, 1.85);
  const mf = mistBandX(K, name, t, 7.3, 0, 0.45, -14, 12, "low", 7); if (mf) B.put(mf.z, mf.svg);   // the low mist in front of the feet
  const a = clamp((t - red0) / (4 / 30)), eyes = [[fp[0], fp[1] + 1.7, fp[2] + 0.034], [fp[0], fp[1] + 1.7 - 0.02 * 0.30, fp[2] - 0.034]];
  // Fable check 2 fix 5: no white pupils; core 14 px #ff2a1c, halo 26 px at 35 %
  let red = ""; if (a > 0) for (const e of eyes) { const q = proj(K, e); if (q) red += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="26" fill="#ff2a1c" opacity="${n(0.35 * a * 100) / 100}"/><circle cx="${n(q[0])}" cy="${n(q[1])}" r="14" fill="#ff2a1c" opacity="${n(a * 100) / 100}"/>`; }
  if (fc) B.put(fc.z - 0.02, fc.svg + red);
  return under + B.out() + shoreGrade(K, { light: name });
}

// ================================================================ the shots
export function shot(id, t, o = {}) {
  const s = o.s ?? 1, K = camFor(id, t, s, o);
  S.resetIds();
  if (id === 23) return hospital(K, t, o);
  if (id === 24) return t < CAMS[24].cut * s ? hospital(K, t, o) : flashPines(K, t, { red0: 1.1 * s, ...o });
  if (id === 27) return kiosk(K, t, { u: clamp((t - 2.2 * s) / 0.4), ...o });
  if (id === 28) return darkLake(K, t, o);
  throw new Error("shot " + id);
}

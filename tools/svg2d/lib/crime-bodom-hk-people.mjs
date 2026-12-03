// Lake Bodom PEOPLE in the Hinterkaifeck look (builder, 3 Dec 2026). Spec: storyboards/series/crime/bodom/DESIGN-PEOPLE-HK.md
// (sections 1-5). The four teens as KIT SKINS (tools/svg2d/lib/kit.mjs, look "oldcel"): the kit owns the skeleton, moves, limbs,
// mitt hands, neck and logs; this file draws the heads (per view and face), hair, garments, shoes' details and the 3 details each.
//
// USAGE (a board):
//   import { drawTeen, teen, teenHead, PEOPLE, FACES, SETS, LIGHT } from "../lib/crime-bodom-hk-people.mjs";
//   import { stand, reach, lieInBed, walk } from "../lib/kit.mjs";
//   const pose = stand(t, { contra: 1, blinks: [1.2] }, SETS.nils);
//   svg += drawTeen("nils", pose, { x, y: floorY, k, yaw: 30, owner: "nils", floor }, { face: "laugh", light: "dusk" });
// drawTeen(id, pose, at, o) -> svg. id: "nils" | "maila" | "seppo" | "anja". pose: any kit move's pose (pass the SAME set:
//   SETS[id]; Seppo's is hkTeen with his widths). at: the kit placement { x, y (floor px), k (body unit px), yaw, rot, dz, floor,
//   owner }. The drawn head is headK x k px (hkTeen 2.1, hkGirl 2.05): k = HD / headK.
// o (all optional, default in brackets):
//   face  ["rest"] a FACES name (rest, laugh, sleep, fear, window, remember, hoarse) or an e object { lid, brow, shock, mouth,
//         look:[x,y], blink, cheekUp, open, pupil }; a pose.expr that is a FACES name wins over o.face; pose.blink closes the eyes.
//   e     {} overrides on top of the face (e.g. { look: [0.4, 0] }).
//   outfit ["evening"] Nils: "evening" (leather jacket) | "tent" (creased shirt, socks: o.feet "socks" | "bare") | "hospital"
//         (pyjama, bandage, pale skin). The other three wear their one day outfit.
//   helmet [false] Nils: pudding-basin helmet + goggles (shots 7, 8). kerchief [false] Anja (shot 7). daisy [true] Anja (8 on).
//   capOff [false] Seppo: the cap lies above his head (the sleeping row). fallen [false] Maila: hair over the cheek (sleeping).
//   bag   [null] a sleeping-bag colour: the kit sleepingBag over the body (arms inside unless pose.hands.X.top).
//   light ["none"] a LIGHT state: dusk, night, tentDawn, dawnOut, morning, hospital, forest, lab (cloth and skin mixed to the
//         tint, skin at 0.6 x, so faces stay pink). shadeSide [1] the cel-shade side on screen: 1 = right (key light left).
//   ink   [true] drawTeen scales the oldcel ink to the spec's contour (max(3, 0.023 HD), at most 12 px) for this figure and
//         puts it back to 1 after; do not call setInk around it.
// teen(id, o) -> the kit character { name, prop, skin, look } (for joints / handOf / gripTarget; draw it with drawTeen so the ink scales).
// teenHead(id, face, o) -> svg of the head alone, centred (0,0), for face sheets and close pieces. o: { HD [300], yaw [0], tilt, nod,
//   + the drawTeen o keys }. Size: HD px from crown to chin; origin = the head centre (hair and the helmet rise above it).
// Views by yaw: front < 25 deg, 3/4 25-65, profile 65-115, back > 115 (+ = facing screen right).
// Deterministic: fixed seeds per person and part, no Math.random, no clock. Never: blood, wounds, stains on a person.
import { PAL, shape, ink, tube, ticks, dashRow, mix, shade, ell, pp, setInk, smooth, clamp, lerp } from "./oldcel.mjs";
import { drawFigure, propOf, PROPS, sleepingBag } from "./kit.mjs";

const D2R = Math.PI / 180, INK = "#170b08", RED = "#4d140a", WHITE = "#f4f0ea";
let INKK = 1;                                   // the oldcel ink scale this lib set (drawTeen); every px width below is divided by it
const W = (px) => px / INKK;
const lp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const at2 = (c, d, s) => [c[0] + d[0] * s, c[1] + d[1] * s];
const upv = (a, b) => { const m = d2(a, b) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m]; };
const rightOf = (u) => [-u[1], u[0]];
const hashStr = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 997; };   // = body.mjs's (owner seeds)
const inPoly = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const fnv = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };   // clip ids from content (same path = same id)
export const skinShade = (c) => mix(c, "#7a3e24", 0.2);   // fix r1 #1: skin shade = the skin ~12 % darker toward warm brown (not magenta)
const dk = (c, u = 0.15) => mix(c, "#000000", u);           // fix r1 #2: a garment's shade = its own colour darkened (same hue)
const pathD = (pts) => "M" + pts.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join("L") + "Z";

// ---------------------------------------------------------------- sets (spec 1) and light states (spec 2.5)
export const SETS = {
  nils: "hkTeen", maila: "hkGirl", anja: "hkGirl",
  seppo: { ...PROPS.hkTeen, sw: 1.14, hw: 0.78, armW: 0.56, legW: 0.70, torsoDepth: 0.85 },
};
export const LIGHT = {
  none: null,
  dusk: { tint: "#f0a850", c: 0.20, s: 0.12 }, night: { tint: "#1f2f5c", c: 0.50, s: 0.30 }, tentDawn: { tint: "#6f87a3", c: 0.42, s: 0.25 },
  dawnOut: { tint: "#8fa3b5", c: 0.35, s: 0.21 }, morning: { tint: "#dfe6e6", c: 0.10, s: 0.06 }, hospital: { tint: "#eef2f0", c: 0.08, s: 0.05 },
  forest: { tint: "#2f4a3a", c: 0.30, s: 0.18 }, lab: { tint: "#c8d4dc", c: 0.12, s: 0.07 },
};
const toner = (light) => { const L = LIGHT[light] ?? null; return { C: (c) => (L ? mix(c, L.tint, L.c) : c), S: (c) => (L ? mix(c, L.tint, L.s) : c) }; };

// ---------------------------------------------------------------- the four (spec 4): head numbers in (hw, hh) units
export const PEOPLE = {
  nils: { id: "nils", seed: 5100, r: 0.74, jowl: 0.84, cw: 0.42, cd: 1.06, ex: 0.36, ey: 0.02, er: 0.24, iris: "#6f8fa8", brow: "#9c7e44", browW: 0.05, n: 0.75, nw: 1, ear: [0.20, 0.28, 1.04, 0.02], hair: "#c9a55e", strand: "#8a6a2c", rest: "line", sleepMouth: "soft" },
  seppo: { id: "seppo", seed: 5200, r: 0.92, jowl: 1.15, cw: 0.62, cd: 1.04, ex: 0.36, ey: 0.0, er: 0.21, iris: "#7a7a4a", brow: "#4a3528", browW: 0.07, n: 0.85, nw: 1.3, ear: [0.18, 0.26, 1.02, 0], hair: "#4a3528", strand: "#2e211c", rest: "smile", sleepMouth: "part", smileTilt: 0.04 },
  maila: { id: "maila", seed: 5300, r: 0.90, jowl: 1.0, cw: 0.40, cd: 1.04, ex: 0.38, ey: 0.06, er: 0.27, iris: "#6b4a32", brow: "#2e221f", browW: 0.035, arch: 1, n: 0.5, nw: 1, mw: 0.22, ear: [0.18, 0.26, 1.02, 0], hair: "#2e221f", strand: "#5a4640", girl: true, rest: "line", sleepMouth: "soft" },
  anja: { id: "anja", seed: 5400, r: 0.84, jowl: 0.92, cw: 0.40, cd: 1.07, ex: 0.38, ey: 0.05, er: 0.27, iris: "#5f8fb8", brow: "#b89a5c", browW: 0.035, n: 0.55, nw: 1, ear: [0.18, 0.26, 1.02, 0], hair: "#e3c98a", strand: "#b89a5c", girl: true, freckles: true, rest: "line", sleepMouth: "soft" },
};
// faces (spec 3.9; brow -1 worried .. +1 hard). mouth "rest" / "sleep" = the person's own (Seppo: smile / part)
export const FACES = {
  rest: { lid: 0.22, brow: -0.15, shock: 0, mouth: "rest" },
  laugh: { lid: 0.5, brow: 0, shock: 0, mouth: "laugh", cheekUp: 0.06 },
  sleep: { blink: 1, brow: 0, shock: 0, mouth: "sleep", cheekOp: 0.85 },
  fear: { lid: 0.05, brow: -0.8, shock: 0.6, mouth: "part", pupil: 0.8 },
  window: { lid: 0.3, brow: -0.3, shock: 0, mouth: "line", look: [-1, 0] },
  remember: { lid: 0, brow: -0.7, shock: 0.5, mouth: "line", look: [0, 0.5] },
  hoarse: { lid: 0.3, brow: -0.4, shock: 0.2, mouth: "part", open: 0.04 },
};
export const viewOf = (yaw) => { const a = ((((yaw ?? 0) + 180) % 360) + 360) % 360 - 180, A = Math.abs(a), f = a >= 0 ? 1 : -1; return { v: A < 25 ? "front" : A <= 65 ? "34" : A <= 115 ? "side" : "back", f }; };

// ---------------------------------------------------------------- the head (spec 3): hkHead(spec, e, view, o) -> svg, centre (0,0), y down
export function hkHead(spec, e = {}, view = { v: "front", f: 1 }, o = {}) {
  const HD = o.HD ?? 240, hh = HD / 2.08, hw = spec.r * hh, CW = clamp(0.023 * HD, 3, 12), IW = 0.6 * CW, sd = o.shadeSide ?? 1, T = toner(o.light);
  const v = view.v, f = view.f || 1, q = v === "34", sk = spec.seed, id = spec.id, jit = 3 * HD / 240;
  const hosp = id === "nils" && o.outfit === "hospital", helmet = id === "nils" && o.helmet && !hosp;
  const SK = T.S(hosp ? "#f6bdb2" : "#f7a99d"), SKS = T.S(skinShade(hosp ? "#f6bdb2" : "#f7a99d")), NOSE = T.S(hosp ? "#fbd2c8" : "#fcc6b6"), CHK = T.S(PAL.skin);
  const HAIR = T.C(spec.hair), STR = T.C(spec.strand), HAIRS = mix(HAIR, STR, 0.45);
  const sxF = (x) => (q ? x * (x * f > 0 ? 0.9 : 1.08) : x);   // 3/4: the far hair edge x 0.9, the near x 1.08
  const U = (...a) => { const r = []; for (let i = 0; i < a.length; i += 2) r.push([a[i] * hw, a[i + 1] * hh]); return r; };
  const UH = (...a) => { const r = []; for (let i = 0; i < a.length; i += 2) r.push([sxF(a[i]) * hw, a[i + 1] * hh]); return r; };
  const S = (pts, fill, op = {}) => shape(pts, fill, { col: INK, w: W(op.w ?? CW), seed: op.seed ?? sk, jit: op.jit ?? jit });
  const F = (pts, fill, opac) => shape(pts, fill, { line: false }).replace("<path ", opac != null ? `<path opacity="${opac}" ` : "<path ");
  const L = (pts, op = {}) => ink(pts, { col: op.col ?? INK, w: W(op.w ?? IW), seed: op.seed ?? sk + 7, taper: op.taper ?? 0.3, op: op.op });
  const FN = (pts, op = {}) => ink(pts, { col: op.col ?? RED, op: op.op ?? 0.75, w: W(op.w ?? IW), seed: op.seed ?? sk + 9, taper: 0.3 });
  const tex = HD >= 160;
  const ex0 = spec.ex * hw, er0 = spec.er * hw, nod = clamp(o.nod ?? 0, -30, 30) / 30 * 0.08 * hh;
  const eyY = spec.ey * hh + nod, ny = 0.32 * spec.n * hh + nod, my = hh * (0.5 + 0.1 * spec.n) + nod, mw0 = (spec.mw ?? 0.26) * hw;
  const blink = (e.blink ?? 0) >= 0.5, lid = e.lid ?? 0.22, br = e.brow ?? 0, shock = e.shock ?? 0, look = e.look ?? [0, 0];
  const mouthKind = e.mouth === "rest" ? spec.rest : e.mouth === "sleep" ? spec.sleepMouth : e.mouth ?? "line";
  let s = "";

  // ---- one eye (spec 3.3): white, pupil dot (HD < 300) or iris + pupil (HD >= 300), six-sided catch-light, skin lid, lash line
  const eyeAt = (x, y, R, side, far = false) => {
    let h = "";
    if (blink) {
      h += L(pp(x - 1.1 * R, y - 0.02 * R, x - 0.45 * R, y + 0.3 * R, x + 0.45 * R, y + 0.3 * R, x + 1.1 * R, y - 0.02 * R), { w: Math.max(0.9 * CW, 0.2 * R), seed: sk + 20 + side });
      if (spec.girl) for (const u of [-0.5, 0, 0.5]) h += L(pp(x + u * R, y + 0.3 * R - Math.abs(u) * 0.1 * R, x + u * R * 1.2, y + 0.6 * R), { w: 0.45 * CW, seed: sk + 23 + side, taper: 0.45 });
      return h;
    }
    const rs = R * (1 + 0.25 * shock), ry = rs * 0.86, pc = e.pupil ?? 1;
    h += S(ell(x, y, rs, ry, 12), T.S(WHITE), { w: 0.75 * CW, seed: sk + 30 + side, jit: 0.4 * jit });
    const px = x + look[0] * rs * 0.36 + (far ? 0.1 * f * rs : 0), py = y + ry * 0.1 + look[1] * ry * 0.32;
    if (HD >= 300) h += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(0.62 * R * pc).toFixed(1)}" fill="${T.C(spec.iris)}"/>` + ink(ell(px, py, 0.62 * R * pc, 0.62 * R * pc, 12), { closed: true, col: INK, w: W(0.5 * CW), seed: sk + 33 + side }) + `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(0.34 * R * pc).toFixed(1)}" fill="#1a1210"/>`;
    else h += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(0.45 * R * pc).toFixed(1)}" fill="${INK}"/>`;
    const cl = 0.13 * R; h += `<path d="${pathD(Array.from({ length: 6 }, (_, i) => [px + 0.22 * R + cl * Math.cos(i * Math.PI / 3), py - 0.24 * R + cl * Math.sin(i * Math.PI / 3)]))}" fill="#fffdf6"/>`;
    const yl = y - ry + 2 * ry * lid;
    if (lid > 0.02) h += F(pp(x - 1.15 * rs, y - 0.1 * ry, x - 0.85 * rs, y - 1.3 * ry, x, y - 1.55 * ry, x + 0.85 * rs, y - 1.3 * ry, x + 1.15 * rs, y - 0.1 * ry, x + 0.5 * rs, yl, x - 0.5 * rs, yl), mix(SK, SKS, 0.3));
    if (mouthKind === "laugh") h += F(pp(x - 1.2 * rs, y + 0.92 * ry, x, y + 0.6 * ry, x + 1.2 * rs, y + 0.92 * ry, x + 1.2 * rs, y + 1.25 * ry, x - 1.2 * rs, y + 1.25 * ry), SK) + L(pp(x - 0.8 * rs, y + 0.95 * ry, x, y + 0.6 * ry, x + 0.8 * rs, y + 0.95 * ry), { w: 0.6 * CW, seed: sk + 37 + side });   // laughing: the lower lid pushed up by the cheek
    h += L(pp(x - 1.22 * rs, y - 0.04 * ry, x - 0.5 * rs, Math.min(yl, y - 0.55 * ry), x + 0.5 * rs, Math.min(yl, y - 0.55 * ry), x + 1.25 * rs, y - 0.1 * ry), { w: Math.max(0.95 * CW, 0.17 * R), seed: sk + 36 + side });
    if (spec.girl) { const ox = x + side * 1.2 * rs, oy = y - 0.1 * ry; h += L(pp(ox, oy, ox + side * 0.28 * R, oy - 0.3 * R), { w: 0.7 * CW, seed: sk + 38 + side, taper: 0.5 }); }
    return h;
  };
  // brow (spec 3.4): through (0.35 ex, ey - 1.7 er) (ex, ey - 2.1 er) (1.7 ex, ey - 1.6 er) about each eye; worried / hard; Maila arched
  const browAt = (x, y, R, side, k = 1) => {
    const exk = ex0 * k, wu = br < 0 ? -br : 0, hd = br > 0 ? br : 0, arch = spec.arch ? 0.25 * R : 0;
    const a = [x - side * 0.65 * exk, y - 1.7 * R - 0.4 * R * wu + 0.2 * R * hd], m = [x, y - 2.1 * R + 0.5 * R * hd - arch], b = [x + side * 0.7 * exk, y - 1.6 * R + 0.6 * R * wu];
    return ink([a, m, b], { col: T.C(spec.brow), w: W(Math.max(spec.browW * hw, IW)), seed: sk + 40 + side, taper: 0.35 });
  };
  const noseAt = (x, far = 0) => {   // far = the facing side in 3/4 (its wing drops 0.04 hh); the tip never rises above the wing roots (small n)
    const n = spec.n, nw = spec.nw ?? 1, top = eyY + 0.6 * er0, m = far < 0 ? -1 : 1, fd = far ? 0.04 * hh : 0, nyy = Math.max(ny, top + 0.12 * hh);
    const pts = pp(x - m * 0.08 * hw, top, x - m * 0.18 * n * nw * hw, nyy, x, nyy + 0.08 * hh, x + m * 0.16 * n * nw * hw, nyy + fd, x + m * 0.06 * hw, top);
    return shape(pts, NOSE, { col: INK, w: W(IW), seed: sk + 45 });
  };
  const mouthAt = (mx, mw) => {
    const k = mouthKind, line = (wv = 0.75) => L(pp(mx - mw, my + 0.02 * hh, mx, my - 0.012 * hh, mx + mw, my + 0.028 * hh), { w: wv * CW, seed: sk + 50 });
    if (k === "smile") { const a = (spec.smileTilt ?? 0) * hh; return L(pp(mx - mw, my - a, mx, my + 0.07 * hh, mx + mw, my - 0.01 * hh), { w: 0.75 * CW, seed: sk + 50 }) + FN(pp(mx - mw - 0.02 * hw, my - a - 0.05 * hh, mx - mw + 0.02 * hw, my - a + 0.02 * hh)) + FN(pp(mx + mw + 0.02 * hw, my - 0.06 * hh, mx + mw - 0.02 * hw, my + 0.01 * hh)); }
    if (k === "laugh") { const m = pp(mx - 0.24 * hw, my, mx + 0.24 * hw, my, mx + 0.16 * hw, my + 0.2 * hh, mx - 0.16 * hw, my + 0.2 * hh); return F(m, PAL.mouth) + F(pp(mx - 0.21 * hw, my + 0.01 * hh, mx + 0.21 * hw, my + 0.01 * hh, mx + 0.18 * hw, my + 0.065 * hh, mx - 0.18 * hw, my + 0.065 * hh), T.S(WHITE)) + F(pp(mx - 0.1 * hw, my + 0.16 * hh, mx + 0.1 * hw, my + 0.16 * hh, mx, my + 0.19 * hh), "#c4505a") + ink(smooth(m, true), { closed: true, raw: true, col: INK, w: W(IW), seed: sk + 51 }); }
    if (k === "part") { const g = (e.open ?? 0.05) * hh; return line() + F(ell(mx, my + 0.01 * hh + g * 0.5, 0.15 * hw, g * 0.55, 10), PAL.mouth); }
    if (k === "o") return S(ell(mx, my + 0.05 * hh, 0.13 * hw * 0.6, 0.12 * hh * 0.6, 8), PAL.mouth, { w: IW });
    if (k === "tight") return L(pp(mx - 0.8 * mw, my + 0.03 * hh, mx, my + 0.02 * hh, mx + 0.8 * mw, my + 0.04 * hh), { w: 0.95 * CW, seed: sk + 50 });
    if (k === "soft") return line(0.55);
    return line();
  };
  const earAt = (x, y, col, side) => S(ell(x, y, spec.ear[0] * hw, spec.ear[1] * hh, 10), col, { w: 0.85 * CW, seed: sk + 60 + side, jit: 0.5 * jit }) + FN(pp(x + side * 0.02 * hw, y - 0.12 * hh, x - side * 0.06 * hw, y, x + side * 0.02 * hw, y + 0.12 * hh), { seed: sk + 62 + side });
  const cheeks = (pts) => pts.map(([x, y, w]) => F(ell(x, y - (e.cheekUp ?? 0) * hh, 0.2 * hw * w, 0.12 * hh, 10), CHK, 0.7 * (e.cheekOp ?? 1))).join("");

  // ---- per-person hair, hats and details: H.behind (before the ears / base), H.front (after the face), ears shown
  const H = HAIRDEF[id]({ hw, hh, CW, IW, U, UH, S, F, L, FN, HAIR, HAIRS, STR, SK, SKS, T, sk, jit, v, f, q, tex, o, e, helmet, hosp });

  if (v === "back") {   // spec 3.8 BACK: the base in hair colour, both ears in shade, nape, 12 strand ticks
    s += H.behind ?? "";
    if (H.earsBack !== false && !helmet) for (const sdx of [-1, 1]) s += earAt(sdx * spec.ear[2] * hw, spec.ear[3] * hh, SKS, sdx);
    s += S(U(0, -1, -0.82, -0.82, -1, -0.1, -spec.jowl, 0.52, -spec.cw, 0.98, 0, spec.cd, spec.cw, 0.98, spec.jowl, 0.52, 1, -0.1, 0.82, -0.82), H.backFill ?? HAIR);
    s += F(U(sd * 0.35, -0.9, sd * 0.82, -0.82, sd * 1, -0.1, sd * spec.jowl, 0.52, sd * spec.cw, 0.98, sd * 0.3, 0.9, sd * 0.55, 0.2, sd * 0.4, -0.4), H.backShade ?? HAIRS);
    if (H.nape) s += F(U(-0.34, 0.66, 0, 0.6, 0.34, 0.66, 0.28, 0.98, 0, 1.03, -0.28, 0.98), mix(SK, SKS, 0.35));   // a small nape of skin under the short back
    s += ticks(-0.7 * hw, -0.85 * hh, 1.4 * hw, (H.nape ? 1.25 : 1.6) * hh, 12, { seed: sk + 70, len: 0.16 * hh, ang: Math.PI / 2, angVar: 0.35, col: STR, tw: W(IW), op: 0.8 });
    return s + (H.front ?? "");
  }
  if (v === "side") {   // spec 3.8 PROFILE (facing +x, mirrored for f < 0)
    const n = spec.n, base = U(0, -1, -0.85, -0.8, -1, -0.1, -0.8, 0.6, -0.3, 1, 0.3, 1.02, 0.72, 0.7, 0.8, 0.34, 0.8 + 0.45 * n, 0.3, 0.9, -0.02, 0.84, -0.5, 0.6, -0.9);
    const sl = sd * f;   // the shade on local +x (face) when the screen shade side is the facing side
    let p = H.behind ?? "";
    p += S(base, SK);
    p += sl > 0 ? F(U(0.5, -0.95, 0.6, -0.9, 0.84, -0.5, 0.9, -0.02, 0.8 + 0.45 * n, 0.3, 0.8, 0.34, 0.72, 0.7, 0.3, 1.02, 0.2, 0.96, 0.5, 0.62, 0.62, 0.1, 0.6, -0.5), SKS) : F(U(-0.3, -0.98, -0.85, -0.8, -1, -0.1, -0.8, 0.6, -0.3, 1, -0.5, 0.55, -0.58, 0, -0.5, -0.6), SKS);
    if (!spec.girl || spec.id === "maila") p += F(ell(0.42 * hw, 0.36 * hh - (e.cheekUp ?? 0) * hh, 0.16 * hw, 0.11 * hh, 10), CHK, 0.7 * (e.cheekOp ?? 1));
    else p += F(ell(0.42 * hw, 0.36 * hh - (e.cheekUp ?? 0) * hh, 0.16 * hw, 0.11 * hh, 10), CHK, 0.7 * (e.cheekOp ?? 1));
    const R = er0 * 0.85, ex = 0.5 * hw;
    if (blink) p += L(pp(ex - 0.7 * R, eyY, ex - 0.1 * R, eyY + 0.3 * R, ex + 0.6 * R, eyY + 0.15 * R), { w: Math.max(0.9 * CW, 0.2 * R), seed: sk + 20 });
    else { const ry = R * 0.9 * (1 + 0.2 * shock); p += S(pp(ex - 0.5 * R, eyY - ry, ex + 0.55 * R, eyY - 0.7 * ry, ex + 0.62 * R, eyY + 0.5 * ry, ex - 0.45 * R, eyY + ry), T.S(WHITE), { w: 0.7 * CW, seed: sk + 30, jit: 0.3 * jit });
      p += `<circle cx="${(ex + 0.2 * R).toFixed(1)}" cy="${(eyY + 0.1 * ry).toFixed(1)}" r="${(0.42 * R * (e.pupil ?? 1)).toFixed(1)}" fill="${INK}"/>`;
      p += L(pp(ex - 0.6 * R, eyY - ry * (1 - 2 * lid) - 0.05 * R, ex + 0.65 * R, eyY - 0.75 * ry), { w: Math.max(0.95 * CW, 0.17 * R), seed: sk + 36 }); }
    const bw = br < 0 ? -br : 0;
    p += ink(pp(ex - 0.6 * R, eyY - 1.9 * R - 0.4 * R * bw, ex + 0.1 * R, eyY - 2.2 * R, ex + 0.75 * R, eyY - 1.8 * R + 0.3 * R * bw), { col: T.C(spec.brow), w: W(Math.max(spec.browW * hw, IW)), seed: sk + 40, taper: 0.35 });
    p += FN(U(0.86, 0.12, 0.78 + 0.3 * n, 0.3, 0.84, 0.36), { op: 0.6 });   // the nostril wing on the profile nose
    const mk = mouthKind;
    if (mk === "laugh") p += S(pp(0.42 * hw, my, 0.74 * hw, my - 0.02 * hh, 0.7 * hw, my + 0.15 * hh, 0.5 * hw, my + 0.12 * hh), PAL.mouth, { w: IW });
    else { p += L(pp(0.45 * hw, my + 0.01 * hh, 0.75 * hw, my - (mk === "smile" ? 0.04 : 0) * hh), { w: 0.75 * CW, seed: sk + 50 }); if (mk === "part") p += F(ell(0.66 * hw, my + 0.035 * hh, 0.08 * hw, 0.022 * hh, 8), PAL.mouth); }
    if (H.earSide !== false && !helmet) p += earAt(-0.15 * hw, 0.05 * hh, SK, -1);
    p += H.front ?? "";
    return f < 0 ? `<g transform="scale(-1,1)">${p}</g>` : p;
  }

  // ---- front and 3/4
  const xs = q ? f * 0.18 * hw : 0;
  s += H.behind ?? "";
  if (!helmet) for (const sdx of [-1, 1]) { if (q && sdx === f) continue; if (H.ears && !H.ears.includes(sdx)) continue; s += earAt(sdx * spec.ear[2] * hw, spec.ear[3] * hh, sdx === sd ? SKS : SK, sdx); }
  const lj = hosp ? 0.05 : 0;   // hospital: his left cheek outline +0.05 hw
  const facePts = U(0, -1, -0.82, -0.82, -1, -0.1, -spec.jowl, 0.52, -spec.cw, 0.98, 0, spec.cd, spec.cw, 0.98, spec.jowl + lj, 0.52, 1, -0.1, 0.82, -0.82);
  const faceFill = shape(facePts, SK, { line: false, seed: sk, jit }), faceD = (faceFill.match(/ d="([^"]+)"/) ?? [])[1] ?? "", fid = `hkf${fnv(faceD)}`;
  // the cel shade (fix r1 #1): a crescent hugging the far temple, cheek and jaw, 0.56 hw (28 % of the face) at the cheek, to a point at the chin;
  // its outer edge runs outside the face and is clipped to it, so the only tone edge is the curved inner one
  const jw = spec.jowl + (sd > 0 ? lj : 0), xc = 1 - 0.4 * (1 - jw);   // the outline's x at the cheek (y 0.15)
  const cres = U(sd * 0.62, -1.15, sd * 1.3, -1.0, sd * 1.35, -0.1, sd * (jw + 0.3), 0.6, sd * (spec.cw + 0.3), 1.15, sd * 0.05, spec.cd + 0.25,
    sd * 0.1, spec.cd - 0.03, sd * (spec.cw - 0.16), 0.86, sd * (jw - 0.42), 0.5, sd * (xc - 0.56), 0.15, sd * 0.56, -0.4, sd * 0.58, -0.85);
  s += faceFill + `<clipPath id="${fid}"><path d="${faceD}"/></clipPath><g clip-path="url(#${fid})">${F(cres, SKS)}</g>` + S(facePts, "none");
  s += cheeks(q ? [[xs - f * 0.6 * hw, 0.34 * hh, 1], [xs + f * 0.46 * hw, 0.34 * hh, 0.8]] : [[-0.58 * hw, 0.34 * hh, 1], [0.58 * hw, 0.34 * hh, 1]]);
  if (spec.freckles && HD >= 300) { const fr = [[0.16, 0.18], [0.24, 0.24], [0.3, 0.16], [0.21, 0.3], [0.34, 0.27]]; for (const sdx of [-1, 1]) for (const [x, y] of fr) s += `<circle cx="${(xs + sdx * x * hw * (q && sdx === f ? 0.8 : 1)).toFixed(1)}" cy="${(y * hh + nod).toFixed(1)}" r="${(0.018 * hw).toFixed(1)}" fill="${PAL.rust}" opacity="0.6"/>`; }
  if (q) {
    const nearX = xs - f * ex0, farX = xs + f * 0.24 * hw;
    s += eyeAt(nearX, eyY, er0, -f) + eyeAt(farX, eyY, er0 * 0.85, f, true) + browAt(nearX, eyY, er0, -f) + browAt(farX, eyY, er0 * 0.85, f, 0.85);
    s += noseAt(f * 0.3 * hw, f) + mouthAt(xs + f * 0.04 * hw, mw0 * 0.85);
  } else {
    for (const sdx of [-1, 1]) s += eyeAt(sdx * ex0 + look[0] * 0.02 * hw, eyY, er0, sdx) + browAt(sdx * ex0, eyY, er0, sdx);
    s += noseAt(0) + mouthAt(0, mw0);
  }
  return s + (H.front ?? "");
}

// ---------------------------------------------------------------- hair, hats and head details per person
const HAIRDEF = {
  nils(h) {
    const { hw, hh, U, UH, S, F, L, FN, HAIR, HAIRS, STR, sk, v, f, q, tex, o, helmet, hosp, CW, IW, T } = h;
    let behind = "", front = "";
    if (helmet) return { front: helmetSvg(h), nape: true, earSide: false };
    if (v === "back") front = S(U(-0.3, -1.3, 0.2, -1.24, 0.62, -1.08, 1.0, -0.72, 0.6, -0.86, -0.6, -0.86, -1.0, -0.7, -0.75, -1.12), HAIR, { seed: sk + 80 }) + FN(U(-0.5, -1.0, 0, -1.12, 0.5, -1.0), { col: STR });
    else if (v === "side") {
      front = S(U(0.55, -1.25, 0.9, -1.04, 0.86, -0.74, 0.6, -0.64, 0.28, -0.7, 0, -0.6, -0.28, -0.42, -0.42, -0.06, -0.62, -0.06, -0.86, -0.12, -1.0, -0.32, -0.98, -0.76, -0.7, -1.04, -0.2, -1.2), HAIR, { seed: sk + 80 });
      for (let i = 0; i < 5; i++) front += FN(U(-0.7 + i * 0.3, -0.72 - i * 0.06, -0.5 + i * 0.3, -1.0 - i * 0.03, -0.3 + i * 0.28, -1.14), { col: STR, op: 0.85, seed: sk + 82 + i });
      front += tube(U(0.62, -0.7, 0.74, -0.56, 0.8, -0.42), [0.14 * hw, 0.1 * hw, 0.05 * hw], HAIR, { col: INK, w: W(IW), seed: sk + 88 });
    } else {
      const quiff = UH(-0.25, -1.30, -0.75, -1.12, -1.0, -0.70, -1.02, -0.22, -0.88, -0.40, -0.62, -0.62, -0.15, -0.70, 0.35, -0.66, 0.7, -0.58, 0.9, -0.38, 1.02, -0.22, 1.0, -0.72, 0.62, -1.08, 0.2, -1.24);
      front = S(quiff, HAIR, { seed: sk + 80 }) + F(UH(0.4, -1.12, 0.92, -0.78, 1.0, -0.3, 0.86, -0.42, 0.6, -0.6, 0.62, -0.86), HAIRS);
      front += FN(UH(0.35, -0.66, 0.32, -0.92, 0.26, -1.16), { col: STR, op: 0.95, seed: sk + 81 });   // the part (his left)
      for (let i = 0; i < 5; i++) { const x0 = -0.82 + i * 0.3; front += FN(UH(x0, -0.62 - Math.max(0, 0.08 - Math.abs(x0) * 0.05), x0 * 0.7 - 0.08, -0.98, x0 * 0.45 - 0.2, -1.22), { col: STR, op: 0.85, seed: sk + 82 + i }); }
      front += tube(UH(-0.1, -0.7, 0.0, -0.56, 0.08, -0.42), [0.14 * hw, 0.1 * hw, 0.05 * hw], HAIR, { col: INK, w: W(IW), seed: sk + 88 });   // the loose lock
    }
    if (hosp) front = bandageSvg(h) + front;   // the hair covers the sling ends
    return { behind, front, nape: true };
  },
  seppo(h) {
    const { hw, hh, U, UH, S, F, L, FN, HAIR, STR, sk, v, f, q, tex, o, IW, T } = h;
    const TW = T.C("#6f6558"), TWS = dk(TW, 0.25), BRASS = T.C("#c9a04a"), MEND = T.C("#d9cdb4");
    let front = "";
    const crop = (sdx) => F(UH(sdx * 1.0, -0.5, sdx * 0.84, -0.48, sdx * 0.8, -0.16, sdx * 0.97, -0.1), HAIR) + FN(UH(sdx * 0.95, -0.44, sdx * 0.9, -0.2), { col: STR, op: 0.8, seed: sk + 90 + sdx });
    // fix r1 #3: the peak sits at the FRONT over the brow and follows the yaw (short, drooping a little); off, the cap lies flat on the
    // floor beside his head (seen from above, as the sleeping row is) on a contact shadow, under the head (it is drawn behind it)
    const mend = (pts) => (tex ? dashRow(pts, { seed: sk + 97, gap: 0.07 * hw, len: 0.05 * hw, col: MEND, tw: W(IW * 0.9), op: 0.95, ang: Math.PI / 2 }) : "");   // detail 2: the mended peak, pale stitches
    const lying = () => {   // the cap off: top view, centre beside his head (screen left, the side he rolls away from), turned -30 deg
      const P_ = (...a) => { const r = []; for (let i = 0; i < a.length; i += 2) r.push([a[i] * hw, a[i + 1] * hh]); return r; };
      let c = `<ellipse cx="${(0.06 * hw).toFixed(1)}" cy="${(0.12 * hh).toFixed(1)}" rx="${(0.8 * hw).toFixed(1)}" ry="${(0.66 * hh).toFixed(1)}" fill="${INK}" opacity="0.28"/>`;   // contact shadow
      const pk = P_(-0.52, 0.3, 0, 0.44, 0.52, 0.3, 0.5, 0.56, 0, 0.74, -0.5, 0.56);
      c += S(pk, TWS, { seed: sk + 93 }) + mend(P_(-0.4, 0.6, 0, 0.7, 0.4, 0.6));
      c += S(ell(0, 0, 0.7 * hw, 0.5 * hh, 14), TW, { seed: sk + 92 });
      for (const [x2, y2] of [[-0.66, -0.12], [0.62, -0.2], [0.1, 0.48]]) c += FN(P_(0, -0.04, x2 * 0.5, y2 * 0.5 - 0.02, x2, y2), { col: dk(TW, 0.4), seed: sk + 94 });
      c += shape(ell(0, -0.04 * hh, 0.07 * hw, 0.05 * hh, 8), BRASS, { col: INK, w: W(IW), seed: sk + 95 });
      if (tex) c += ticks(-0.5 * hw, -0.4 * hh, 1.0 * hw, 0.75 * hh, 8, { seed: sk + 96, len: 0.07 * hh, ang: 0.4, angVar: 0.8, col: dk(TW, 0.4), tw: W(IW), op: 0.8 });
      return `<g transform="translate(${(-1.3 * hw).toFixed(1)},${(-0.85 * hh).toFixed(1)}) rotate(-30)">${c}</g>`;
    };
    const behind = o.capOff ? lying() : "";
    if (v === "back") return { behind, front: o.capOff ? "" : S(U(-1.08, -0.46, -1.02, -1.0, -0.2, -1.22, 0.7, -1.14, 1.08, -0.86, 1.08, -0.46, 0, -0.55), TW, { seed: sk + 91 }) + FN(U(-0.9, -0.62, -0.05, -1.17, 0.9, -0.66), { col: dk(TW, 0.4) }), nape: true };
    const mx = q ? f : 1;
    if (o.capOff) {   // Fable fix 3: the cap off = a short brown hair cap #4a3426 (hero-01), hairline ~0.45 hh above the brows, sideburns the same colour, no grey crop patches
      const HC = T.S("#4a3426"), HCS = mix(HC, "#000000", 0.28), S2 = (pts, op = {}) => S(pts, HC, { seed: sk + 120, ...op });
      let hr;
      if (v === "side") hr = S2(U(0.84, -0.8, 0.6, -0.86, 0.1, -0.8, -0.3, -0.6, -0.5, -0.3, -0.58, 0.1, -0.62, 0.5, -0.85, 0.5, -0.98, 0.0, -1.06, -0.5, -0.95, -0.98, -0.3, -1.22, 0.5, -1.14, 0.9, -0.9));
      else hr = S2(UH(-1.0, -0.5, -1.06, -0.85, -0.75, -1.15, 0, -1.26, 0.75, -1.15, 1.06, -0.85, 1.0, -0.5, 0.97, -0.1, 0.84, -0.14, 0.82, -0.5, 0.82, -0.78, 0.5, -0.88, 0, -0.84, -0.5, -0.88, -0.82, -0.78, -0.82, -0.5, -0.84, -0.14, -0.97, -0.1));
      hr += F(v === "side" ? U(-0.2, -1.2, 0.5, -1.12, 0.85, -0.9, 0.5, -0.98, -0.1, -1.04) : UH(0.3, -1.22, 0.75, -1.12, 1.02, -0.85, 0.7, -0.98, 0.3, -1.06), HCS);
      for (let i = 0; i < 5; i++) { const x0 = -0.6 + i * 0.3; hr += FN(UH(x0, -0.95, x0 * 0.8 - 0.05, -1.1, x0 * 0.6 - 0.12, -1.22), { col: HCS, op: 0.8, seed: sk + 122 + i }); }
      front += hr;
    } else if (v !== "side") front += crop(-1) + crop(1);
    else front += F(U(-0.15, -0.52, -0.02, -0.5, 0.02, -0.2, -0.16, -0.16), HAIR) + F(U(-0.98, -0.2, -0.7, -0.1, -0.6, 0.55, -0.85, 0.5), HAIR);
    if (!o.capOff) {
      const crown = v === "side" ? U(-1.05, -0.45, -1.0, -0.95, -0.3, -1.2, 0.5, -1.12, 0.88, -0.84, 0.92, -0.56, 0, -0.52)
        : UH(-1.1 * mx, -0.48, -1.04 * mx, -0.98, -0.25 * mx, -1.23, 0.65 * mx, -1.16, 1.08 * mx, -0.9, 1.1 * mx, -0.5, 0, -0.6);
      // the peak: side = forward 0.36 hw past the brow, tip drooping; 3/4 = shifted to the facing side, its tip just past the near-front
      // outline; front = a thin drooping band across the brow (foreshortened)
      const peak = v === "side" ? U(0.7, -0.66, 1.02, -0.6, 1.26, -0.5, 1.2, -0.44, 0.94, -0.47, 0.72, -0.5)
        : q ? U(-0.82 * f, -0.56, 0.2 * f, -0.63, 0.98 * f, -0.6, 1.2 * f, -0.53, 1.12 * f, -0.47, 0.6 * f, -0.44, 0, -0.45, -0.62 * f, -0.49)
        : U(-0.94, -0.56, -0.4, -0.62, 0.4, -0.62, 0.94, -0.56, 0.98, -0.5, 0.5, -0.45, 0, -0.44, -0.5, -0.45, -0.98, -0.5);
      const edge = v === "side" ? U(0.8, -0.49, 1.0, -0.47, 1.18, -0.46) : q ? U(-0.5 * f, -0.48, 0.2 * f, -0.46, 0.75 * f, -0.46, 1.08 * f, -0.5) : U(-0.75, -0.48, -0.25, -0.46, 0.25, -0.46, 0.75, -0.48);
      front += S(crown, TW, { seed: sk + 92 });
      const btn = v === "side" ? [0.05, -1.17] : [-0.05 * mx, -1.18];
      for (const [x2, y2] of v === "side" ? [[-0.95, -0.62], [0.6, -0.9]] : [[-0.92 * mx, -0.62], [0.2 * mx, -0.66], [0.98 * mx, -0.66]]) front += FN(U(btn[0], btn[1], (btn[0] + x2) / 2, (btn[1] + y2) / 2 - 0.04, x2, y2), { col: dk(TW, 0.4), seed: sk + 94 });
      front += shape(ell(btn[0] * hw, btn[1] * hh, 0.07 * hw, 0.045 * hh, 8), BRASS, { col: INK, w: W(IW), seed: sk + 95 });
      if (tex) front += ticks(-0.7 * hw, -1.08 * hh, 1.3 * hw, 0.4 * hh, 8, { seed: sk + 96, len: 0.07 * hh, ang: 0.4, angVar: 0.8, col: dk(TW, 0.4), tw: W(IW), op: 0.8 });
      front += S(peak, TWS, { seed: sk + 93 }) + mend(edge);
    }
    return { behind, front, nape: true };
  },
  maila(h) {
    const { hw, hh, U, UH, S, F, L, FN, HAIR, STR, sk, v, f, q, tex, o, e, IW, T, CW } = h;
    const SHEEN = T.C("#5a4640"), CLIP = T.C("#b5443a");
    const clip = (x, y, s = 1) => { const r = 0.12 * hw * s; return shape(pp(x, y, x - r, y - 0.6 * r, x - r, y + 0.6 * r), CLIP, { col: INK, w: W(IW * 0.8), seed: sk + 101 }) + shape(pp(x, y, x + r, y - 0.6 * r, x + r, y + 0.6 * r), CLIP, { col: INK, w: W(IW * 0.8), seed: sk + 102 }) + shape(ell(x, y, 0.3 * r, 0.3 * r, 6), CLIP, { col: INK, w: W(IW * 0.7), seed: sk + 103 }); };
    if (v === "back") return { front: S(U(0, -1.14, -0.92, -0.96, -1.24, -0.3, -1.28, 0.55, -1.05, 1.0, 0, 0.95, 1.05, 1.0, 1.28, 0.55, 1.24, -0.3, 0.92, -0.96), HAIR, { seed: sk + 104 }) + F(U(-0.5, -0.95, 0, -1.08, 0.45, -0.98, 0.35, -0.9, -0.1, -0.98), SHEEN) + clip(0.95 * hw, -0.46 * hh, 0.9), earsBack: false };
    if (v === "side") {   // facing +x shows her RIGHT side when f > 0: the tucked ear
      const tucked = f > 0;
      let fr = S(U(0.78, -0.92, 0.2, -1.16, -0.55, -1.05, -1.12, -0.45, -1.2, 0.4, -0.98, 0.98, -0.55, 0.94, tucked ? -0.35 : -0.05, 0.4, tucked ? -0.3 : 0.05, -0.1, 0.1, -0.42, 0.55, -0.38, 0.86, -0.3, 0.88, -0.62), HAIR, { seed: sk + 104 }) + F(U(-0.6, -0.95, 0.1, -1.1, 0.55, -0.92, 0.1, -1.0), SHEEN);
      if (tucked) fr += clip(-0.28 * hw, -0.42 * hh, 0.9);
      if (o.fallen) fr += tube(U(0.3, -0.45, 0.48, 0, 0.5, 0.4), [0.2 * hw, 0.16 * hw, 0.08 * hw], HAIR, { col: INK, w: W(IW), seed: sk + 106 });
      return { front: fr, earSide: tucked };
    }
    const back = UH(0, -1.14, -0.92, -0.96, -1.24, -0.3, -1.28, 0.55, -1.05, 1.0, -0.72, 0.92, 0.72, 0.92, 1.05, 1.0, 1.28, 0.55, 1.24, -0.3, 0.92, -0.96);
    let fr = S(UH(0, -1.1, -1.0, -0.74, -1.08, -0.02, -0.9, -0.36, -0.42, -0.62, 0.1, -0.42, 0.6, -0.3, 0.92, -0.2, 1.08, -0.02, 1.0, -0.74), HAIR, { seed: sk + 105 });
    fr += F(UH(-0.6, -0.92, -0.1, -1.04, 0.4, -0.98, 0.35, -0.92, -0.1, -0.97, -0.55, -0.86), SHEEN);
    for (const [a, b] of [[-0.7, -0.5], [-0.25, -0.62], [0.25, -0.42], [0.6, -0.34]]) fr += FN(UH(a * 0.6, -1.0, a, b), { col: SHEEN, op: 0.9, seed: sk + 107 + a * 10 });
    fr += clip(sxClip(q, f) * hw, -0.5 * hh);   // detail 1: the red enamel clip above the tucked (right = screen-left) ear
    if (o.fallen) fr += tube(UH(f * 0.35, -0.5, f * 0.55, -0.05, f * 0.6, 0.38), [0.2 * hw, 0.16 * hw, 0.08 * hw], HAIR, { col: INK, w: W(IW), seed: sk + 106 });
    return { behind: S(back, HAIR, { seed: sk + 104 }), front: fr, ears: q ? [-1, 1] : [-1] };
  },
  anja(h) {
    const { hw, hh, U, UH, S, F, L, FN, HAIR, HAIRS, STR, sk, v, f, q, tex, o, IW, T, CW } = h;
    const RIB = T.C("#7fa3c2");
    const braid = (axis, wid = [0.5, 0.42, 0.36, 0.3]) => {
      const ax = axis, w = wid.map((x) => x * hw); let b = tube(ax, w, HAIR, { col: INK, w: W(0.85 * CW), seed: sk + 110 });
      b += dashRow(ax, { seed: sk + 111, gap: d2(ax[0], ax[ax.length - 1]) / 9.5, len: 0.34 * hw, ang: 1.1, col: STR, tw: W(IW), op: 0.95 });
      const end = ax[ax.length - 1], dir = upv(ax[ax.length - 2], end);
      b += shape([at2(end, rightOf(dir), 0.14 * hw), at2(at2(end, dir, 0.3 * hw), rightOf(dir), 0.1 * hw), at2(end, dir, 0.36 * hw), at2(at2(end, dir, 0.28 * hw), rightOf(dir), -0.12 * hw), at2(end, rightOf(dir), -0.14 * hw)], HAIR, { col: INK, w: W(IW), seed: sk + 112 });   // the loose tuft
      const bp = lp(ax[ax.length - 2], end, 0.75), nr = rightOf(dir);   // detail 1: the ribbon bow, one loop bigger
      b += shape([bp, at2(at2(bp, nr, 0.3 * hw), dir, -0.12 * hw), at2(at2(bp, nr, 0.32 * hw), dir, 0.1 * hw)], RIB, { col: INK, w: W(IW * 0.8), seed: sk + 113 }) + shape([bp, at2(at2(bp, nr, -0.2 * hw), dir, -0.08 * hw), at2(at2(bp, nr, -0.21 * hw), dir, 0.07 * hw)], RIB, { col: INK, w: W(IW * 0.8), seed: sk + 114 }) + shape(ell(bp[0], bp[1], 0.06 * hw, 0.06 * hw, 6), RIB, { col: INK, w: W(IW * 0.7), seed: sk + 115 });
      return b;
    };
    const daisy = (x, y) => { let d = ""; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 - Math.PI / 2, droop = i === 3, L_ = (droop ? 0.2 : 0.13) * hw, aa = droop ? a + 0.5 : a; d += shape(ell(x + Math.cos(aa) * L_ * 0.6, y + Math.sin(aa) * L_ * 0.6, L_ * 0.55, 0.045 * hw, 6, aa), T.S(WHITE), { col: INK, w: W(IW * 0.6), seed: sk + 116 + i }); } return d + shape(ell(x, y, 0.05 * hw, 0.05 * hw, 6), T.C("#e3aa3c"), { col: INK, w: W(IW * 0.6), seed: sk + 124 }); };   // detail 2: one petal drooping
    const kerchief = (pts) => { let k = S(pts, T.C("#f4e6c6"), { seed: sk + 125 }); for (let i = 0; i < 9; i++) { const [x, y] = [[-0.6, -0.8], [-0.2, -0.95], [0.25, -0.92], [0.65, -0.75], [-0.85, -0.45], [-0.35, -0.7], [0.1, -0.72], [0.5, -0.5], [0.88, -0.35]][i]; k += `<circle cx="${(x * hw).toFixed(1)}" cy="${(y * hh).toFixed(1)}" r="${(0.035 * hw).toFixed(1)}" fill="${T.C("#5873dc")}"/>`; } return k; };
    if (v === "back") {
      let fr = braid(U(-0.3, 0.75, -0.7, 1.0, -0.95, 1.25), [0.5, 0.42, 0.36]) + FN(U(0, -1.0, 0, -0.7), { col: STR });
      if (o.kerchief) fr += kerchief(U(-1.08, -0.3, -1.0, -0.88, 0, -1.16, 1.0, -0.88, 1.08, -0.3, 0, -0.1));
      return { front: fr };
    }
    if (v === "side") {
      const near = f < 0;   // facing -x (mirrored) shows her LEFT side: the braid comes over the near shoulder
      const ax = U(-0.25, 0.25, -0.1, 0.9, 0.25, 1.45, 0.5, 1.95);
      let fr = S(U(0.7, -0.9, 0.15, -1.1, -0.5, -1.0, -1.02, -0.5, -1.0, 0.15, -0.8, 0.35, -0.55, 0.1, -0.3, -0.25, 0.1, -0.5, 0.55, -0.48, 0.86, -0.4, 0.86, -0.62), HAIR, { seed: sk + 117 });
      fr += FN(U(0.6, -0.78, 0.2, -0.98, -0.4, -0.9), { col: STR });
      if (near) fr += braid(ax) + (o.daisy !== false ? daisy(-0.2 * hw, 0.12 * hh) : "");
      if (o.kerchief) fr += kerchief(U(-1.05, -0.2, -0.95, -0.85, 0.1, -1.15, 0.8, -0.85, 0.9, -0.4, 0, -0.55));
      return { behind: near ? "" : braid(ax), front: fr };
    }
    const cap = UH(0, -1.08, -1.0, -0.72, -1.06, 0.0, -0.9, -0.3, -0.5, -0.56, 0, -0.72, 0.5, -0.56, 0.9, -0.3, 1.06, 0.0, 1.0, -0.72);
    let fr = S(cap, HAIR, { seed: sk + 117 }) + F(UH(0.4, -0.98, 0.95, -0.7, 1.02, -0.1, 0.9, -0.3, 0.5, -0.56), HAIRS) + FN(UH(0, -1.06, 0, -0.72), { col: STR, op: 0.95 });
    for (const [a, b, c2, d] of [[-0.25, -0.66, -0.36, -0.42], [0.05, -0.7, 0.0, -0.45], [0.3, -0.64, 0.4, -0.44]]) fr += FN(UH(a, b, (a + c2) / 2 + 0.03, (b + d) / 2, c2, d), { col: STR, op: 0.95, w: IW * 0.8 });   // 3 wispy strands
    for (let i = 0; i < 4; i++) fr += FN(UH(-0.85 + i * 0.12, -0.32 - i * 0.08, -0.7 + i * 0.16, -0.88 + i * 0.03), { col: STR, op: 0.7 });
    if (o.kerchief) fr += kerchief(UH(-1.12, -0.2, -1.05, -0.85, 0, -1.18, 1.05, -0.85, 1.12, -0.2, 0.6, -0.6, 0, -0.68, -0.6, -0.6));
    const bx = (x) => (q ? x * (f > 0 ? 0.9 : 1.08) : x);
    const ax = U(bx(0.8), 0.3, bx(1.0), 0.85, bx(0.9), 1.38, bx(0.5), 1.95);
    if (o.daisy !== false && !o.kerchief) fr += daisy(bx(0.98) * hw, -0.06 * hh);
    return { behind: braid(ax), front: fr };
  },
};
const sxClip = (q, f) => (q ? -0.95 * (f > 0 ? 1.08 : 0.9) : -0.95);

// Nils's helmet (7, 8): pudding basin, one sheen, leather rim and ear flaps, strap + buckle, goggles pushed up; 1.12 x the skull, to the brow line
function helmetSvg(h) {
  const { hw, hh, U, S, F, FN, L, sk, v, IW, CW, T } = h, BAS = T.C("#e6dcc2"), LEA = T.C("#4a3426"), GL = T.C("#a9c4d4");
  let s = "";
  if (v !== "back") for (const sdx of [-1, 1]) s += S(U(sdx * 1.14, -0.36, sdx * 0.9, -0.36, sdx * 0.86, 0.28, sdx * 1.0, 0.36, sdx * 1.16, 0.12), LEA, { seed: sk + 130 + sdx });
  s += L(U(-0.95, 0.3, -0.5, 1.05, 0.5, 1.05, 0.95, 0.3), { col: LEA, w: 0.06 * hw, seed: sk + 133 }) + shape(ell(0.52 * hw, 0.98 * hh, 0.07 * hw, 0.05 * hh, 4, Math.PI / 4), T.C("#b9b2a6"), { col: INK, w: W(IW * 0.7), seed: sk + 134 });
  s += S(U(-1.12, -0.3, -1.1, -0.85, -0.6, -1.24, 0, -1.34, 0.6, -1.24, 1.1, -0.85, 1.12, -0.3), BAS, { seed: sk + 135 });
  s += F(U(-0.75, -0.98, -0.35, -1.2, -0.15, -1.18, -0.55, -0.92), T.C("#f8f2e2")) + F(U(0.5, -1.18, 1.05, -0.84, 1.08, -0.4, 0.75, -0.5), dk(BAS, 0.2));
  s += S(U(-1.16, -0.44, 1.16, -0.44, 1.16, -0.26, 0, -0.3, -1.16, -0.26), LEA, { seed: sk + 136 });
  if (v !== "back") { s += L(U(-1.0, -0.8, 1.0, -0.8), { col: LEA, w: 0.07 * hw, seed: sk + 137 }); for (const sdx of [-1, 1]) { const x = sdx * 0.34 * hw, y = -0.8 * hh, r = 0.2 * hw; s += shape(ell(x, y, r, r * 0.85, 10), GL, { col: INK, w: W(0.85 * CW), seed: sk + 138 + sdx }) + `<path d="M${(x - 0.4 * r).toFixed(1)},${(y - 0.3 * r).toFixed(1)}l${(0.25 * r).toFixed(1)},${(-0.25 * r).toFixed(1)}l${(0.08 * r).toFixed(1)},${(0.12 * r).toFixed(1)}Z" fill="#ffffff"/>`; } }
  return s;
}
// the hospital bandage (23, 24), fix r1 #4: ONE chin sling, nothing else (no forehead band, no weave, no knot ends): from under the chin up
// both cheeks in front of the ears into the hair (drawn before the hair, so the hair covers its ends), 0.22 hw wide, a full ink outline, one
// shade line along its inner edge, a small safety pin at his left temple. Front / 3/4 / profile; none from the back.
function bandageSvg(h) {
  const { hw, hh, U, sk, IW, CW, T, v, f } = h, BD = T.C("#f2eee4"), BDS = T.C(dk("#f2eee4", 0.14)), spec = PEOPLE.nils;
  if (v === "back") return "";
  const bw = 0.22 * hw;
  const axis = v === "side" ? U(0.06, -0.72, 0.1, -0.25, 0.16, 0.3, 0.3, 0.78, 0.46, 1.04, 0.62, 1.0)
    : U(-0.84, -0.74, -0.88, -0.3, -0.86, 0.12, -0.7, 0.62, -0.36, 0.98, 0, spec.cd + 0.01, 0.36, 0.98, 0.72, 0.62, 0.9, 0.12, 0.92, -0.3, 0.88, -0.74);
  const d = smooth(axis, false);
  const off = d.map((p, i) => { const a = d[Math.max(0, i - 1)], b = d[Math.min(d.length - 1, i + 1)], u = upv(a, b), nr = rightOf(u); return at2(p, nr, -0.3 * bw); });   // the inner edge
  let s = ink(d, { raw: true, col: INK, w: W(bw + 2 * CW), seed: sk + 148, taper: 0.01, press: 0.04, wob: 0.3 }) + ink(d, { raw: true, col: BD, w: W(bw), seed: sk + 148, taper: 0.01, press: 0.04, wob: 0.3 });
  s += ink(off.slice(2, -2), { raw: true, col: BDS, w: W(IW * 0.9), seed: sk + 149, taper: 0.2 });   // the one shade line
  if (v !== "side" || f > 0) {   // the safety pin at his left temple (screen right in front)
    const px = (v === "side" ? 0.12 : 0.9) * hw, py = -0.42 * hh;
    s += ink(pp(px, py - 0.1 * hh, px + 0.01 * hw, py + 0.1 * hh), { col: "#8c8c90", w: W(IW * 0.8), seed: sk + 151 }) + shape(ell(px, py - 0.11 * hh, 0.035 * hw, 0.03 * hh, 6), "#b9b2a6", { col: INK, w: W(IW * 0.6), seed: sk + 152 });
  }
  return s;
}

// ---------------------------------------------------------------- the torso outline as body.mjs draws it (to clip garment detail inside it and re-ink it)
function torsoGeom(c) {
  const { J, k, P } = c, Y = c.yaw * D2R, sY = Math.sin(Y), cY = Math.cos(Y), xy = (p) => [p[0], p[1]];
  const pel = xy(J.pelvis), wai = xy(J.waist), che = xy(J.chest), u1 = upv(pel, wai), u2 = upv(wai, che), R1 = rightOf(u1), R2 = rightOf(u2);
  const ex = (a, b) => Math.sqrt((a * cY) ** 2 + (b * sY) ** 2), nearLeft = sY > 0, asym = 1 + 0.15 * Math.abs(Math.sin(2 * Y));
  const half = (a) => { const e = ex(a, P.torsoDepth / 2) * k; return nearLeft ? [e * asym, e] : [e, e * asym]; };
  const sW = half(P.hw * 0.95), sH = half(P.hw + 0.08), lvl = (c_, R, e) => [at2(c_, R, -e[0]), at2(c_, R, e[1])];
  const shP = ["L", "R"].map((S) => xy(J["shoulder" + S])), shOff = shP.map((q) => (q[0] - che[0]) * R2[0] + (q[1] - che[1]) * R2[1]), shM = ex(0.12, P.torsoDepth / 2) * k, [jl, jr] = shOff[0] <= shOff[1] ? shP : [shP[1], shP[0]];
  const sl = at2(jl, R2, -shM * (nearLeft ? asym : 1)), sr = at2(jr, R2, shM * (nearLeft ? 1 : asym));
  const bv = [u1[0] + u2[0], u1[1] + u2[1]], bm = Math.hypot(bv[0], bv[1]), ub = bm > 1e-6 ? [bv[0] / bm, bv[1] / bm] : u1, Rb = rightOf(ub), mit = Math.min(1.5, 1 / Math.max(0.01, ub[0] * u1[0] + ub[1] * u1[1]));
  const [wl, wr] = lvl(wai, Rb, [sW[0] * mit, sW[1] * mit]), [hl, hr] = lvl(pel, R1, sH);
  const pts = [at2(sl, u2, 0.02 * k), at2(lp(sl, sr, 0.28), u2, 0.14 * k), at2(lp(sl, sr, 0.72), u2, 0.14 * k), at2(sr, u2, 0.02 * k), wr, hr, at2(lp(hr, hl, 0.15), u1, -0.14 * k), at2(lp(hr, hl, 0.85), u1, -0.14 * k), hl, wl];
  const Ht = P.shoulder - P.hip, vw = (P.waistH - P.hip) / Ht;
  const edge = (A, B, C, v) => (v <= vw ? lp(A, B, v / vw) : lp(B, C, (v - vw) / (1 - vw)));
  const Tp = (s, v) => lp(edge(hl, wl, sl, v), edge(hr, wr, sr, v), (s + 1) / 2);   // s -1..1 screen left..right edge, v 0 = hip line .. 1 = shoulder line
  const a = P.sw + 0.12, sc = clamp(sY * (P.torsoDepth / 2) / ex(a, P.torsoDepth / 2), -0.85, 0.85), fs = Math.max(0.25, Math.abs(cY) * a / ex(a, P.torsoDepth / 2));
  return { pts, Tp, Ht, vw, sY, cY, sc, fs, pel, che, u1, u2, R1, R2, hl, hr, sl, sr, k, P };
}

// garment detail for one person: { clip (inside the torso outline), free (outside: collars round the neck, keys, rags, leg crease, far-leg shade) }
function garment(id, c, G, o, T) {
  const { k, J, HD, P } = c, { Tp, Ht, cY, sc, fs } = G, CW = clamp(0.023 * HD, 3, 12), IW = 0.6 * CW, tex = HD >= 160, sd = o.shadeSide ?? 1, sk = PEOPLE[id].seed + 300;
  const front = cY > 0.2, back = cY < -0.2, fx = (s) => sc + s * fs, bx = (s) => -sc + s * fs, V = (u) => u / Ht;
  const S = (pts, fill, w = CW, seed = sk) => shape(pts, fill, { col: INK, w: W(w), seed });
  const F = (pts, fill) => shape(pts, fill, { line: false });
  const L = (pts, col = INK, w = IW, seed = sk + 1, op) => ink(pts, { col, w: W(w), seed, taper: 0.25, op });
  const FN = (pts, seed = sk + 2, op = 0.75) => ink(pts, { col: RED, w: W(IW), seed, taper: 0.3, op });
  const btn = (p, r, col, holes = INK, seed = sk + 5) => shape(ell(p[0], p[1], r, r, 8), col, { col: INK, w: W(IW * 0.8), seed }) + `<circle cx="${(p[0] - 0.3 * r).toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(0.16 * r).toFixed(1)}" fill="${holes}"/><circle cx="${(p[0] + 0.3 * r).toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(0.16 * r).toFixed(1)}" fill="${holes}"/>`;
  const gap = 13 * HD / 240, dl = 6 * HD / 240;
  const stitchRow = (pts, col, seed) => (tex ? dashRow(pts, { seed, gap, len: dl, col, tw: W(IW * 0.75), op: 0.8, ang: 0.15 }) : "");
  const band = (top, col, ribs = 8, seed = sk + 10) => { let b = F([Tp(-1.3, top), Tp(1.3, top), Tp(1.3, -0.4), Tp(-1.3, -0.4)], col) + L([Tp(-1.1, top), Tp(0, top - 0.01), Tp(1.1, top)], INK, IW, seed); for (let i = 0; i < ribs; i++) { const s = -0.88 + 1.76 * i / (ribs - 1); b += L([Tp(s, top - 0.01), Tp(s, -0.06)], mix(col, "#000000", 0.35), IW * 0.6, seed + i, 0.8); } return b; };
  const shadeSide = (col) => { const s0 = 0.3, pts = sd > 0 ? [Tp(s0, -0.4), Tp(1.3, -0.4), Tp(1.3, 1.25), Tp(s0, 1.25)] : [Tp(-1.3, -0.4), Tp(-s0, -0.4), Tp(-s0, 1.25), Tp(-1.3, 1.25)]; let t = F(pts, col); const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); if (tex) t += ticks(Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 6, { seed: sk + 20, len: 0.12 * k, ang: Math.PI / 2, angVar: 0.3, col: RED, tw: W(IW), op: 0.6, inside: (x, y) => inPoly([x, y], pts) }); return t; };
  const seams = (col) => (tex ? stitchRow([Tp(-0.9, 0.05), Tp(-0.92, 0.5), Tp(-0.86, 0.92)], col, sk + 30) + stitchRow([Tp(0.9, 0.05), Tp(0.92, 0.5), Tp(0.86, 0.92)], col, sk + 31) : "");
  const folds = () => (tex ? [-1, 1].map((s) => FN([Tp(s * 0.62, G.vw + 0.06), Tp(s * 0.5, G.vw), Tp(s * 0.58, G.vw - 0.08)], sk + 40 + s) + FN([Tp(s * 0.72, G.vw - 0.02), Tp(s * 0.62, G.vw - 0.1)], sk + 42 + s)).join("") : "");
  let clip = "", free = "";
  const legShade = (col) => {   // the far leg whole (spec 2.2), front-ish views only (the legs lie under this hook there)
    if (Math.abs(G.sY) > 0.5) return "";
    const S_ = ["L", "R"].sort((a, b) => sd * (J["hip" + b][0] - J["hip" + a][0]))[0], hp = J["hip" + S_], kn = J["knee" + S_], an = J["ankle" + S_], lw = P.legW * k;
    return tube([lp(hp, kn, 0.3), kn, an], [lw * 0.82 - CW, lw * 0.78 - CW, lw * 0.53 - CW], col, { line: false });
  };
  if (id === "nils") {
    const out = o.outfit ?? "evening";
    if (out === "evening") {
      const JK = T.C("#4a3028"), JKS = T.C(dk("#4a3028")), SHEEN = T.C("#84523a"), RIB = T.C("#2e211c"), SH = T.C("#dfe3ee"), ZIP = T.C("#b9b2a6"), st = mix(JK, "#ffffff", 0.35);
      clip += shadeSide(JKS);
      clip += F(sd > 0 ? [Tp(-0.92, 0.95), Tp(-0.5, 0.98), Tp(-0.58, 0.76), Tp(-0.9, 0.7)] : [Tp(0.92, 0.95), Tp(0.5, 0.98), Tp(0.58, 0.76), Tp(0.9, 0.7)], SHEEN);   // the sheen on the lit shoulder
      clip += seams(st) + folds() + stitchRow([Tp(-0.95, 0.84), Tp(0, 0.87), Tp(0.95, 0.84)], st, sk + 32);   // side seams, the stitched yoke
      if (front) {
        const op = [Tp(fx(-0.3), 1.05), Tp(fx(0.3), 1.05), Tp(fx(0.05), 0.55), Tp(fx(-0.05), 0.55)];
        clip += S(op, SH, IW) + L([Tp(fx(-0.14), 1.0), Tp(fx(-0.02), 0.86), Tp(fx(0.0), 0.9)], INK, IW * 0.8, sk + 50) + L([Tp(fx(0.14), 1.0), Tp(fx(0.02), 0.86)], INK, IW * 0.8, sk + 51);   // the shirt, one button open
        clip += btn(Tp(fx(0), 0.72), 0.035 * k, T.C("#f4f0ea"), INK, sk + 52);
        clip += L([Tp(fx(-0.06), 0.56), Tp(fx(-0.31), 1.04)], ZIP, IW, sk + 53) + L([Tp(fx(0.06), 0.56), Tp(fx(0.31), 1.04)], ZIP, IW, sk + 54) + L([Tp(fx(0), 0.55), Tp(fx(0), V(0.12))], ZIP, IW * 1.1, sk + 55);
        for (const s of [-1, 1]) clip += S([Tp(fx(s * 0.1), 1.03), Tp(fx(s * 0.62), 0.99), Tp(fx(s * 0.34), 0.72)], JK, IW, sk + 56 + s);   // collar wedges (0.5 u, inside 0.7 of the shoulder)
      } else if (back) clip += S([Tp(bx(-0.62), 0.99), Tp(bx(0.62), 0.99), Tp(bx(0.5), 0.9), Tp(bx(-0.5), 0.9)], JK, IW, sk + 58);   // the collar seen from behind
      clip += band(V(0.12), RIB, 8, sk + 60);
      free += legShade(T.C(dk("#5e5868")));
      if (tex && Math.abs(G.sY) < 0.6) for (const S_ of ["L", "R"]) free += FN([lp(J["hip" + S_], J["knee" + S_], 0.35), lp(J["hip" + S_], J["knee" + S_], 0.95)], sk + 70);   // trouser crease to the knee
    } else if (out === "tent") {
      const SH = T.C("#efe9dc");
      clip += shadeSide(T.C(dk("#efe9dc")));
      clip += [[-0.5, 0.75, -0.2, 0.55], [0.45, 0.8, 0.2, 0.6], [-0.6, 0.35, -0.3, 0.2], [0.5, 0.3, 0.25, 0.12]].map(([a, b, c2, d], i) => FN([Tp(a, b), Tp((a + c2) / 2 + 0.05, (b + d) / 2), Tp(c2, d)], sk + 80 + i)).join("");   // 4 creases
      if (front) { clip += L([Tp(fx(0), 0.98), Tp(fx(0.02), -0.2)], INK, IW, sk + 85); for (const v of [0.78, 0.52, 0.26]) clip += btn(Tp(fx(0.05), v), 0.032 * k, T.C("#f4f0ea"), INK, sk + 86); for (const s of [-1, 1]) clip += S([Tp(fx(s * 0.04), 1.02), Tp(fx(s * 0.42), 0.99), Tp(fx(s * 0.2), 0.84)], SH, IW, sk + 88 + s); }
      clip += L([Tp(0.15, 0.02), Tp(0.45, -0.06), Tp(0.8, 0.02)], INK, IW, sk + 90);   // one tail out (its hem line)
      clip += seams(mix(SH, "#8a8f96", 0.5));
    } else if (out === "hospital") {
      const PJ = T.C("#f0eee6"), STP = T.C("#7f8fc4"), halfW = d2(G.sl, G.sr) / 2 || 1, step = 0.18 * k / halfW;
      clip += shadeSide(dk(PJ));
      for (let s = -1.2; s <= 1.2; s += step) clip += L([Tp(s, -0.3), Tp(s, 1.2)], STP, 0.07 * k, sk + 95, 0.9);
      if (front) clip += S([Tp(fx(-0.45), 1.02), Tp(fx(0.45), 1.02), Tp(fx(0), 0.72)], PJ, IW, sk + 96) + L([Tp(fx(-0.45), 1.0), Tp(fx(0), 0.74), Tp(fx(0.45), 1.0)], STP, IW * 1.2, sk + 97);   // the piped collar
    }
  } else if (id === "seppo") {
    const WB = T.C("#4f66b0"), WBS = T.C(dk("#4f66b0")), HEN = T.C("#f4e6c6"), st = mix(WB, "#ffffff", 0.35);
    clip += shadeSide(WBS) + seams(st) + folds();
    if (front) {
      const op = [Tp(fx(-0.24), 1.05), Tp(fx(0.24), 1.05), Tp(fx(0.18), -0.3), Tp(fx(-0.18), -0.3)];
      clip += S(op, HEN, IW) + L([Tp(fx(0), 0.98), Tp(fx(0), 0.7)], INK, IW * 0.8, sk + 100);
      for (const v of [0.94, 0.85, 0.76]) clip += btn(Tp(fx(0.05), v), 0.028 * k, T.C("#d9cdb4"), INK, sk + 101);
      const by = 0.0; clip += L([Tp(fx(-0.2), by), Tp(fx(0.2), by)], T.C("#2e211c"), 0.09 * k, sk + 102) + S([Tp(fx(-0.06), by + 0.035), Tp(fx(0.06), by + 0.035), Tp(fx(0.06), by - 0.035), Tp(fx(-0.06), by - 0.035)], T.C("#c9a04a"), IW * 0.8, sk + 103);   // belt + brass buckle in the open front
      for (const s of [-1, 1]) clip += L([Tp(fx(s * 0.24), 1.04), Tp(fx(s * 0.18), -0.28)], T.C("#c8ccd8"), IW * 0.9, sk + 104 + s);   // open zip edges
      // detail 1: the bike key on a knotted bootlace loop, a blank brass tag (from the belt, front)
      const a = Tp(fx(-0.14), -0.02), b = at2(a, G.u1, -0.32 * k), kx = at2(b, G.R1, 0.02 * k);
      free += L([a, at2(lp(a, b, 0.5), G.R1, -0.04 * k), b], T.C("#6b4a32"), IW * 0.9, sk + 106) + shape(ell(lp(a, b, 0.5)[0] - 0.035 * k, lp(a, b, 0.5)[1], 0.025 * k, 0.025 * k, 6), T.C("#6b4a32"), { col: INK, w: W(IW * 0.6), seed: sk + 107 });
      free += S([kx, at2(kx, G.R1, 0.05 * k), at2(at2(kx, G.R1, 0.05 * k), G.u1, -0.16 * k), at2(kx, G.u1, -0.16 * k)], T.C("#aeb4b8"), IW * 0.7, sk + 108) + S([at2(b, G.R1, -0.1 * k), at2(b, G.R1, -0.02 * k), at2(at2(b, G.R1, -0.03 * k), G.u1, -0.09 * k), at2(at2(b, G.R1, -0.11 * k), G.u1, -0.08 * k)], T.C("#c9a04a"), IW * 0.7, sk + 109);
    } else if (back) {
      clip += stitchRow([Tp(-0.95, 0.84), Tp(0, 0.87), Tp(0.95, 0.84)], st, sk + 110);
      // detail 3: the blue-check rag 0.25 u out of his back pocket
      const p0 = at2(G.Tp(bx(0.45), 0), G.u1, -0.12 * k), w_ = 0.18 * k, rag = [at2(p0, G.R1, -w_ / 2), at2(p0, G.R1, w_ / 2), at2(at2(p0, G.R1, w_ * 0.6), G.u1, -0.25 * k), at2(at2(p0, G.R1, -w_ * 0.3), G.u1, -0.27 * k)];
      const rid = `hkrag${hashStr(c.owner)}`;
      free += `<clipPath id="${rid}"><path d="${pathD(rag)}"/></clipPath>` + shape(rag, T.C("#f4e6c6"), { line: false }) + `<g clip-path="url(#${rid})">` + [0, 1, 2, 3].map((i) => L([at2(at2(p0, G.R1, -w_), G.u1, -0.05 * k - i * 0.065 * k), at2(at2(p0, G.R1, w_), G.u1, -0.05 * k - i * 0.065 * k)], T.C("#5873dc"), 0.025 * k, sk + 111 + i) + L([at2(at2(p0, G.R1, -w_ / 2 + i * 0.06 * k), G.u1, 0.05 * k), at2(at2(p0, G.R1, -w_ / 2 + i * 0.06 * k), G.u1, -0.3 * k)], T.C("#5873dc"), 0.025 * k, sk + 115 + i)).join("") + "</g>" + ink(smooth(rag, true), { closed: true, raw: true, col: INK, w: W(IW), seed: sk + 119 });
    }
    clip += band(V(0.1), T.C(dk("#4f66b0", 0.15)), 14, sk + 120);   // the elastic band, gathered
    free += legShade(T.C(dk("#5e3729")));
    // the stand collar round the neck base (inside the shoulder joints)
    const N = J.neck, R2 = G.R2, u2 = G.u2, wN = 0.42 * k;
    free += S([at2(at2(N, R2, -wN), u2, -0.08 * k), at2(at2(N, R2, -wN * 0.9), u2, 0.12 * k), at2(at2(N, R2, wN * 0.9), u2, 0.12 * k), at2(at2(N, R2, wN), u2, -0.08 * k), at2(N, u2, -0.14 * k)], WB, IW, sk + 122);
  } else if (id === "maila") {
    const CD = T.C("#cb4a30"), CDS = T.C("#9c3524"), BL = T.C("#f4e6c6"), WOOD = T.C("#c9a67a");
    clip += shadeSide(CDS);
    if (tex) for (let r = 0; r < 7; r++) { const v = 0.14 + r * 0.11; clip += dashRow([Tp(-1, v), Tp(0, v + 0.01), Tp(1, v)], { seed: sk + 130 + r, gap: 11 * HD / 240, len: 9 * HD / 240, ang: r % 2 ? 0.6 : -0.6, col: RED, tw: W(IW * 0.8), op: 0.45 }); }   // knit rows
    if (front) {
      clip += S([Tp(fx(-0.36), 1.05), Tp(fx(0.36), 1.05), Tp(fx(0.03), 0.74), Tp(fx(-0.03), 0.74)], BL, IW);   // the blouse in the V
      for (const s of [-1, 1]) clip += S([Tp(fx(s * 0.02), 1.02), Tp(fx(s * 0.3), 1.0), Tp(fx(s * 0.28), 0.9), Tp(fx(s * 0.08), 0.88)], BL, IW, sk + 132 + s);   // round collar
      clip += L([Tp(fx(0.0), 0.75), Tp(fx(0.0), -0.2)], INK, IW, sk + 134);
      // 5 wooden buttons, the top one open (beside its hole), the 4th the odd one: darker, red thread (detail 2)
      [0.68, 0.53, 0.39, 0.25, 0.11].forEach((v, i) => { const odd = i === 3; clip += btn(Tp(fx(i === 0 ? 0.1 : 0.04), v), 0.034 * k, odd ? T.C("#8a5a36") : WOOD, odd ? "#c22a20" : INK, sk + 135 + i); if (i === 0) clip += L([Tp(fx(-0.08), v), Tp(fx(-0.02), v)], RED, IW * 0.7, sk + 141, 0.8); });
      if (tex) for (let i = 0; i < 9; i++) { const s = -0.82 + i * 0.205, v = 0.86 + (i % 2 ? 0.02 : -0.02) * 1.0 / Ht, p = Tp(s, v), r = 0.04 * k; if (Math.abs(s - sc) < 0.2) continue; clip += F([[p[0], p[1] - r], [p[0] + r * 0.7, p[1]], [p[0], p[1] + r], [p[0] - r * 0.7, p[1]]], BL); }   // pale diamonds across the yoke
    } else if (tex) for (let i = 0; i < 9; i++) { const s = -0.82 + i * 0.205, p = Tp(s, 0.86 + (i % 2 ? 0.02 : -0.02) / Ht), r = 0.04 * k; clip += F([[p[0], p[1] - r], [p[0] + r * 0.7, p[1]], [p[0], p[1] + r], [p[0] - r * 0.7, p[1]]], BL); }
    clip += seams(mix(CD, "#ffffff", 0.35)) + band(V(0.12), T.C(dk("#cb4a30", 0.12)), 10, sk + 150);
    free += legShade(T.C(dk("#3d4f7a")));
  } else if (id === "anja") {
    const AN = T.C("#6f9a6a"), ANS = T.C(dk("#6f9a6a")), COL = T.C("#f4e6c6"), st = mix(AN, "#ffffff", 0.35);
    clip += shadeSide(ANS) + seams(st) + folds();
    if (front) {
      for (const s of [-1, 1]) clip += S([Tp(fx(s * 0.02), 1.02), Tp(fx(s * 0.34), 1.0), Tp(fx(s * 0.18), 0.84)], COL, IW, sk + 160 + s);   // white collar points
      clip += L([Tp(fx(0), 0.86), Tp(fx(0), 0.5)], INK, IW * 0.8, sk + 162);
      for (const s of [-1, 1]) { const a = Tp(fx(s * 0.12), 0.95), b = Tp(fx(s * 0.15), 0.66); clip += L([a, lp(a, b, 0.5), b], COL, IW * 1.1, sk + 163 + s) + shape(ell(b[0], b[1], 0.03 * k, 0.03 * k, 6), COL, { col: INK, w: W(IW * 0.6), seed: sk + 165 + s }); }   // the drawstring, two ends
      if (!o._pouchHigh) clip += pouchSvg(G, k, AN, COL, IW, sk, fx, tex);
    } else if (back) {   // the flat hood on the back
      const hood = [Tp(bx(-0.62), 1.0), Tp(bx(0.62), 1.0), Tp(bx(0.5), 0.62), Tp(bx(0), 0.5), Tp(bx(-0.5), 0.62)];
      clip += S(hood, T.C(dk("#6f9a6a", 0.12)), IW, sk + 170) + FN([Tp(bx(0), 0.98), Tp(bx(0), 0.54)], sk + 171) + stitchRow([Tp(bx(-0.55), 0.95), Tp(bx(-0.45), 0.65), Tp(bx(0), 0.55), Tp(bx(0.45), 0.65), Tp(bx(0.55), 0.95)], st, sk + 172);
    }
    clip += band(V(0.1), T.C(dk("#6f9a6a", 0.15)), 8, sk + 175);
    free += legShade(T.C(dk("#7f8fc4")));
  }
  return { clip, free };
}
const pouchSvg = (G, k, AN, COL, IW, sk, fx, tex) => {
  const { Tp } = G, pts = [Tp(fx(-0.58), 0.42), Tp(fx(0.58), 0.42), Tp(fx(0.64), 0.06), Tp(fx(-0.64), 0.06)];
  let s = shape(pts, mix(AN, "#ffffff", 0.06), { col: INK, w: W(IW), seed: sk + 180 }) + ink([Tp(fx(-0.5), 0.36), Tp(fx(-0.62), 0.12)], { col: INK, w: W(IW * 0.9), seed: sk + 181 }) + ink([Tp(fx(0.5), 0.36), Tp(fx(0.62), 0.12)], { col: INK, w: W(IW * 0.9), seed: sk + 182 });
  if (tex) s += dashRow([Tp(fx(-0.52), 0.38), Tp(fx(0.52), 0.38)], { seed: sk + 183, gap: 10, len: 5, col: mix(AN, "#ffffff", 0.4), tw: W(IW * 0.7), op: 0.85 });
  return s;
};

// the high layer (skin.back hook, returned at a depth just over the arms): cuffs, the far arm's shade, elbow folds and patches, ankle bands,
// shoe details, Anja's pouch over her hands. Only for arms / legs in front of the torso (an arm behind the body is not dressed over it).
function highLayer(id, c, G, o, T) {
  const { J, k, HD, P } = c, CW = clamp(0.023 * HD, 3, 12), IW = 0.6 * CW, tex = HD >= 160, sd = o.shadeSide ?? 1, sk = PEOPLE[id].seed + 500, top = PEOPLE[id];
  const armDepth = (S) => (J["shoulder" + S][2] + J["elbow" + S][2] + J["wrist" + S][2]) / 3 + 0.35;
  const seen = (S) => armDepth(S) >= J.waist[2] - 0.05 || !inPoly(J["wrist" + S], G.pts);
  const aw = P.armW * k, items = [];
  let s = "", depth = -1e9;
  const far = ["L", "R"].sort((a, b) => sd * (J["shoulder" + b][0] - J["shoulder" + a][0]))[0];
  const sleeveFrac = id === "seppo" ? 0.6 : 1;
  const cloth = id === "nils" ? (o.outfit === "tent" ? "#efe9dc" : o.outfit === "hospital" ? "#f0eee6" : "#4a3028") : id === "seppo" ? "#4f66b0" : id === "maila" ? "#cb4a30" : "#6f9a6a";
  const hand = (S) => { const sh = J["shoulder" + S], el = J["elbow" + S], wr = J["wrist" + S], l1 = d2(sh, el), l2 = d2(el, wr), tot = l1 + l2 || 1; const at = (u) => { const L_ = u * tot; return L_ <= l1 ? lp(sh, el, L_ / (l1 || 1)) : lp(el, wr, (L_ - l1) / (l2 || 1)); }; const wid = (u) => { const e = l1 / tot; return u <= e ? aw * (1 - 0.15 * u / e) : aw * (0.85 - 0.15 * (u - e) / (1 - e)); }; return { sh, el, wr, at, wid, l1, tot }; };
  if (!o.bag) for (const S of ["L", "R"]) {
    if (!seen(S)) continue;
    depth = Math.max(depth, armDepth(S) + 0.002);
    const A = hand(S), fdir = upv(A.el, A.wr), nr = rightOf(fdir);
    if (S === far && Math.abs(G.sY) < 0.8) {   // the far arm whole in shade (spec 2.2): an inset fill over the sleeve (and the bare forearm in skin shade)
      const u0 = 0.06, u1 = Math.min(0.97, sleeveFrac), ax = [A.at(u0), A.at(Math.min(u1, A.l1 / A.tot * 0.8)), A.el, A.at(Math.min(u1, A.l1 / A.tot + 0.2)), A.at(u1)].filter((p, i, a) => i === 0 || d2(p, a[i - 1]) > 1);
      s += tube(ax, [A.wid(u0) - CW * 1.1, A.wid(0.3) - CW * 1.1, A.wid(A.l1 / A.tot) - CW * 1.1, A.wid(0.75) - CW * 1.1, A.wid(u1) - CW * 1.1], T.C(dk(cloth)), { line: false });
      if (sleeveFrac < 1) s += tube([A.at(sleeveFrac + 0.04), A.at(0.97)], [A.wid(sleeveFrac) - CW * 1.2, A.wid(0.97) - CW * 1.2], T.S(skinShade("#f7a99d")), { line: false });
    }
    if (tex) for (let i = 0; i < 3; i++) s += ink([at2(A.el, nr, (i - 1) * 0.14 * aw), at2(at2(A.el, nr, (i - 1) * 0.18 * aw), fdir, 0.12 * aw)], { col: RED, op: 0.7, w: W(IW * 0.8), seed: sk + i + (S === "L" ? 0 : 5), taper: 0.3 });   // 3 folds at the elbow
    const wr = A.wr, ww = A.wid(1), back = (u) => at2(wr, fdir, -u * k);
    if (id === "nils" && o.outfit !== "tent" && o.outfit !== "hospital") {   // the ribbed wrist band 0.18 u + the cuff turned back once: paler lining 0.1 u (detail 1)
      s += tube([back(0.17), back(0.01)], [ww * 1.02, ww * 1.0], T.C("#2e211c"), { col: INK, w: W(IW), seed: sk + 20 }) + tube([back(0.27), back(0.17)], [ww * 1.08, ww * 1.05], T.C("#84523a"), { col: INK, w: W(IW), seed: sk + 21 });
      for (let i = 0; i < 4; i++) s += ink([at2(back(0.16), nr, (i - 1.5) * 0.22 * ww), at2(back(0.03), nr, (i - 1.5) * 0.22 * ww)], { col: "#000000", op: 0.45, w: W(IW * 0.5), seed: sk + 22 + i });
      if (S !== far && tex) s += tube([A.at(0.62), A.at(0.82)], [0.18 * aw, 0.12 * aw], T.C("#84523a"), { line: false }).replace("<path ", `<path transform="translate(${(nr[0] * -0.18 * aw * sd).toFixed(1)},${(nr[1] * -0.18 * aw * sd).toFixed(1)})" `);   // the forearm sheen on the lit arm
    } else if (id === "maila") {   // a size too big: the knit cuff reaches the thumb base
      s += tube([back(0.14), at2(wr, fdir, 0.1 * k)], [ww * 1.05, ww * 1.12], T.C(dk("#cb4a30", 0.12)), { col: INK, w: W(IW), seed: sk + 30 + (S === "L" ? 0 : 1) });
      for (let i = 0; i < 5; i++) s += ink([at2(back(0.12), nr, (i - 2) * 0.2 * ww), at2(at2(wr, fdir, 0.08 * k), nr, (i - 2) * 0.22 * ww)], { col: RED, op: 0.6, w: W(IW * 0.5), seed: sk + 32 + i });
    } else if (id === "seppo") {   // the sleeve pushed up: a bunched band at its end
      const e0 = A.at(0.6), dir = upv(A.at(0.5), e0);
      s += tube([at2(e0, dir, -0.12 * k), at2(e0, dir, 0.02 * k)], [A.wid(0.55) * 1.08, A.wid(0.6) * 1.1], T.C("#4f66b0"), { col: INK, w: W(IW), seed: sk + 40 + (S === "L" ? 0 : 1) });
      for (let i = 0; i < 3; i++) s += ink([at2(at2(e0, dir, -0.1 * k), rightOf(dir), (i - 1) * 0.3 * aw), at2(at2(e0, dir, -0.02 * k), rightOf(dir), (i - 1) * 0.25 * aw)], { col: RED, op: 0.65, w: W(IW * 0.6), seed: sk + 42 + i });
    } else if (id === "anja" && S === "L") {   // detail 3: the darned left elbow
      const p = A.el, r = 0.2 * k, pts = [at2(p, nr, -r), at2(p, fdir, -r * 0.9), at2(p, nr, r * 0.95), at2(p, fdir, r)];
      s += shape(pts, T.C("#5f8a5c"), { col: INK, w: W(IW), seed: sk + 50 }) + dashRow([...pts, pts[0]], { seed: sk + 51, gap: 7 * HD / 240, len: 5 * HD / 240, col: T.C("#f4e6c6"), tw: W(IW * 0.6), op: 0.9 });
    }
  }
  // Anja's hands in the pouch: when both wrists sit in it, the pouch is drawn over them
  if (id === "anja" && !o.bag && G.cY > 0.2) { const pc = G.Tp(G.sc, 0.24); if (["L", "R"].every((S) => d2(J["wrist" + S], pc) < 0.75 * k)) { s += pouchSvg(G, k, T.C("#6f9a6a"), T.C("#f4e6c6"), IW, sk, (x) => G.sc + x * G.fs, tex); depth = Math.max(depth, armDepth("L") + 0.003, armDepth("R") + 0.003); } }
  // ankle bands and shoe details (not under a sleeping bag)
  if (!o.bag) for (const S of ["L", "R"]) {
    const other = S === "L" ? "R" : "L", frontish = Math.abs(G.sY) < 0.5;
    if (!frontish && J["knee" + S][2] < J["knee" + other][2] - 0.02) continue;   // the far leg in a side view: its ankle is behind the near one
    const an = J["ankle" + S], kn = J["knee" + S], up = upv(an, kn), lw = P.legW * k * 0.56, ball = J["ball" + S], toe = J["toe" + S];
    depth = Math.max(depth, J["knee" + S][2] + 0.002, J.pelvis[2] - 0.4);
    if (id === "maila") {   // white ankle socks, one slipped 0.08 u lower (detail 3); canvas shoes with a rubber toe cap
      const lo = S === "R" ? 0.08 : 0, h0 = at2(an, up, (0.02 - lo * 0.4) * k), h1 = at2(an, up, (0.2 - lo) * k);
      s += tube([h0, h1], [lw * 1.04, lw * 1.08], T.S(WHITE), { col: INK, w: W(IW), seed: sk + 60 + (S === "L" ? 0 : 1) });
      if (S === "R") s += ink([at2(h1, rightOf(up), -0.4 * lw), at2(at2(h1, up, -0.04 * k), rightOf(up), 0.3 * lw)], { col: RED, op: 0.7, w: W(IW * 0.6), seed: sk + 62 });
      const tc = frontish && G.cY > 0 ? [ball[0], Math.max(ball[1], toe[1]) + 0.01 * k] : lp(ball, toe, 0.6);
      if (G.cY > -0.3) s += shape(ell(tc[0], tc[1], (frontish ? 0.17 : 0.13) * k, 0.06 * k, 8), T.C("#ddd6c6"), { col: INK, w: W(IW * 0.8), seed: sk + 64 });
    } else if (id === "anja") {   // pale turn-ups 0.14 u
      s += tube([at2(an, up, 0.04 * k), at2(an, up, 0.18 * k)], [lw * 1.15, lw * 1.18], T.C("#d3caf0"), { col: INK, w: W(IW), seed: sk + 70 + (S === "L" ? 0 : 1) });
    } else if (id === "nils" && o.outfit !== "hospital" && o.feet !== "bare" && o.feet !== "socks") {   // turn-ups 0.12 u; laces, the LEFT one broken and knotted (detail 3)
      s += tube([at2(an, up, 0.06 * k), at2(an, up, 0.18 * k)], [lw * 1.15, lw * 1.18], T.C(dk("#5e5868", 0.08)), { col: INK, w: W(IW), seed: sk + 80 + (S === "L" ? 0 : 1) });
      if (G.cY > -0.2) {
        const lc = frontish ? lp(an, [ball[0], Math.max(ball[1], toe[1])], 0.45) : lp(an, toe, 0.3), x = rightOf(up);
        s += ink([at2(lc, x, -0.08 * k), at2(at2(lc, x, 0.08 * k), up, -0.04 * k)], { col: T.C("#c9a67a"), w: W(IW * 0.9), seed: sk + 82 }) + ink([at2(lc, x, 0.08 * k), at2(at2(lc, x, -0.08 * k), up, -0.04 * k)], { col: T.C("#c9a67a"), w: W(IW * 0.9), seed: sk + 83 });
        if (S === "L") s += shape(ell(lc[0] + 0.05 * k, lc[1] - 0.01 * k, 0.035 * k, 0.03 * k, 6), T.C("#c9a67a"), { col: INK, w: W(IW * 0.7), seed: sk + 84 });
      }
    } else if (id === "seppo") {   // the ankle boot: a seam ring at the top
      if (G.cY > -0.2) s += ink([at2(an, rightOf(up), -lw * 0.55), at2(at2(an, up, -0.03 * k), rightOf(up), lw * 0.55)], { col: "#5a4a40", w: W(IW), seed: sk + 90 });
    }
  }
  return s && depth > -1e8 ? { depth, svg: s } : "";
}

// ---------------------------------------------------------------- the skin + character
export function teen(id, o = {}) {
  const spec = PEOPLE[id]; if (!spec) throw new Error(`crime-bodom-hk-people: unknown teen ${id}`);
  const T = toner(o.light), hosp = id === "nils" && o.outfit === "hospital";
  const SKC = T.S(hosp ? "#f6bdb2" : "#f7a99d");
  const cloth = {
    nils: o.outfit === "tent" ? { top: "#efe9dc", bot: "#6b4a32", shoe: o.feet === "socks" ? ["#8a8f96", "shoe"] : ["#f7a99d", "bare"] } : hosp ? { top: "#f0eee6", bot: "#f0eee6", shoe: ["#f6bdb2", "bare"] } : { top: "#4a3028", bot: "#5e5868", shoe: ["#8a5a36", "shoe"] },
    seppo: { top: "#4f66b0", bot: "#5e3729", shoe: ["#2a1d1a", "boot"], sleeve: 0.6 },
    maila: { top: "#cb4a30", bot: "#3d4f7a", shoe: ["#f4e6c6", "shoe"] },
    anja: { top: "#6f9a6a", bot: "#7f8fc4", shoe: ["#34405a", "shoe"] },
  }[id];
  const shoeCol = cloth.shoe[1] === "bare" ? SKC : T.C(cloth.shoe[0]);
  const skin = {
    skinCol: SKC, top: { col: T.C(cloth.top), sleeve: cloth.sleeve ?? 1 }, bottom: { kind: "trousers", col: T.C(cloth.bot) }, shoe: { col: shoeCol, kind: cloth.shoe[1] },
    over: (c) => {
      const G = torsoGeom(c), g = garment(id, c, G, o, T), cid = `hkp${hashStr(c.owner)}_${Math.round(G.pel[0])}_${Math.round(G.pel[1])}`;
      const outline = ink(smooth(G.pts, true), { seed: 100 + hashStr(c.owner) + 22, closed: true, raw: true });   // body.mjs's own torso outline, re-inked over the clipped detail
      let svg = `<clipPath id="${cid}"><path d="${pathD(smooth(G.pts, true))}"/></clipPath><g clip-path="url(#${cid})">${g.clip}</g>${outline}${g.free}`;
      if (o.bag) { const b = sleepingBag({ col: T.C(o.bag), shadeSide: o.shadeSide ?? 1 })(c); return { depth: b.depth, svg: svg + b.svg }; }
      return svg;
    },
    back: (c) => highLayer(id, c, torsoGeom(c), o, T),
    head: (ctx) => {
      const face = FACES[ctx.expr] ? ctx.expr : o.face ?? "rest", e = { ...(typeof face === "object" ? face : FACES[face] ?? FACES.rest), ...(o.e ?? {}) };
      if ((ctx.blink ?? 0) >= 0.5) e.blink = 1;
      const svg = hkHead(spec, e, viewOf(ctx.yaw), { ...o, HD: ctx.k, nod: ctx.nod });
      return `<g transform="translate(${ctx.x.toFixed(1)},${ctx.y.toFixed(1)}) rotate(${(ctx.tilt ?? 0).toFixed(2)})">${svg}</g>`;
    },
  };
  return { name: o.owner ?? id, prop: SETS[id], skin, look: "oldcel" };
}
export function drawTeen(id, pose, at, o = {}) {
  const ch = teen(id, { ...o, owner: at.owner ?? o.owner ?? id }), HD = (propOf(ch.prop).headK ?? 1) * at.k, K = clamp(0.023 * HD, 3, 12) / 4.2;
  const p = FACES[o.face] && !FACES[pose.expr] ? { ...pose, expr: o.face } : pose;
  if (o.ink !== false) { setInk(K); INKK = K; }
  try { return drawFigure(ch, p, { ...at, owner: at.owner ?? id }); } finally { if (o.ink !== false) { setInk(1); INKK = 1; } }
}
export function teenHead(id, face = "rest", o = {}) {
  const HD = o.HD ?? 300, K = clamp(0.023 * HD, 3, 12) / 4.2, e = { ...(typeof face === "object" ? face : FACES[face] ?? FACES.rest), ...(o.e ?? {}) };
  setInk(K); INKK = K;
  try { const s = hkHead(PEOPLE[id], e, viewOf(o.yaw ?? 0), { ...o, HD }); return o.tilt ? `<g transform="rotate(${o.tilt})">${s}</g>` : s; } finally { setInk(1); INKK = 1; }
}

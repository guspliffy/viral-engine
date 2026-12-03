// Lake Bodom KILLER pieces + SIDE CAST in the Hinterkaifeck look (builder, 3 Dec 2026). Spec: storyboards/series/crime/bodom/DESIGN-PEOPLE-HK.md
// sections 1, 2, 3, 6, 7, 8 (+ v2 DESIGN-PEOPLE.md 5.1-5.6 / 6 for acting keys). Kit skins (tools/svg2d/lib/kit.mjs, look "oldcel") for every
// person; hand-built close pieces for K1 (canvas shadow), K3 (gloved hand), bare feet / old shoes / crowd shoes, lab + officer + search hands,
// the kiosk keeper. The teens are tools/svg2d/lib/crime-bodom-hk-people.mjs (LIGHT and viewOf come from there).
//
// USAGE (a board):
//   import { drawCast, castHead, castSet, CAST, CFACES, drawKiller, killerOutline, closeHand, gloveHand, ... } from "../lib/crime-bodom-hk-cast.mjs";
//   const pose = stand(t, { contra: 1 }, castSet("carpenter"));
//   svg += drawCast("carpenter", pose, { x, y: floorY, k, yaw: 30, owner: "carp", floor }, { face: "fear", light: "morning" });
// ---- people (kit skins)
// drawCast(id, pose, at, o) -> svg. id: CAST key (nils62, carpenter, p1, p2, suitMan, bracesMan, farmer, scarfWoman, dressWoman, conscript,
//   judgeW, judgeM60, judgeM40, boy1, boy2). pose: any kit move's pose made with castSet(id). at: the kit placement { x, y (floor px), k, yaw, rot,
//   dz, floor, owner }. The drawn head is headK x k px (hkAdult 2.15, hkWoman 2.05, hkElder 2.1, hkBoy 2.0): k = HD / headK.
//   BOY 2 = castSet("boy2") (hkBoy) drawn at k x 0.93 of BOY 1 (spec 1) - the board scales k.
// o (all optional, default in brackets):
//   face  ["rest"] a CFACES name (rest, fear, cuffed, bowed, down, turn) or an e object { lid, brow, shock, mouth, look:[x,y], blink, pupil, open };
//         a pose.expr that is a CFACES name wins; pose.blink closes the eyes.   e [{}] overrides on top.
//   outfit Nils 62: ["suit"] (shots 6, 31) | "cuffed" (30: zip jacket + shirt; o.cuffs [true] draws the steel cuffs on both wrists).
//   light ["none"] a LIGHT state (people lib: dusk, night, tentDawn, dawnOut, morning, hospital, forest, lab). shadeSide [1] = shade on screen right.
//   lit [0] underlight 0..1 (lab lamp). ink [true]: drawCast scales the oldcel ink to the spec contour (max(3, 0.023 HD), <= 12 px) and resets it.
// castMember(id, o) -> the kit character { name, prop, skin, look } (joints / handOf / gripTarget). castSet(id) -> the set to pass to the moves.
// castHead(id, face, o) -> svg, the head alone, centred (0,0) on the head centre. o: { HD [300], yaw [0], light, shadeSide, nod }.
// Held props (draw with heldProp from contacts.mjs, origin = the prop's grip point): stickSvg(lenPx, o), notebookSvg(k), handbagSvg(k),
//   binocSvg(pose.binoc, at, off, o) (boys: barrels + the knotted short strap), cuffsSvg(wristL, wristR, k).
// ---- the killer (one build, hkKiller; never a face)
// killerOutline(pose, t, o) -> svg. K1, the CAST SHADOW on the canvas (hand-built, flat, soft edge, skewed). Local frame: origin = the hip line
//   centre (the shadow is cut there), y down, px at shot 1 size (780 px hip to crown, 580 px across the shoulders) x o.scale. pose:
//   "stand" (15: upright, arms down) | "raise" (16: right arm hangs, 0.8-1.9 s rises to the fist above the head, elbow leading) | "push"
//   (1: right fist at chest height + a thin blade shadow 90 px beyond it; 0.30-0.40 s lean in: +6 %, mix 0.58 -> 0.66, edge 6 -> 3 px;
//   0.40-2.6 s the elbow goes down-in 150 px, ease-out) | "arms" (4: two forearm+fist shadows, 500 px each, from o.arms = [{ x, y, ang }] (the
//   forearm's root, ang deg 0 = fist up, + clockwise)). o: { x [0], y [0], scale [1], canvas ["#d8cbb0"] (the canvas colour under it),
//   fill (overrides the mix), mix [0.58], edge [6] px, skew [8] deg (+ = the top leans right), side [1] (the acting arm on screen right),
//   cut [0] (clip below this local y; null = no cut), blade [true] (push) }.
// drawKiller(piece, pose, at, o) -> svg. pose from a kit move with set "hkKiller". piece:
//   "k2" boots + legs (13; walk quiet, frame knee down: knee to ground 700 px -> k 346): full colour, HK rubber boots, wet sheen, beads,
//        grass seed, darker wet band, the tube patch on the LEFT boot's shin.
//   "k4" (2) flat #1c2230 + inner lines (collar wedge, back seam, hem band, boot tops) + rim #dfe8ee 3 px on o.rimSide [-1 = screen left].
//   "k5" (24) flat #0c0d12, no lines, no rim, + the two red points (core r 0.035 hw, halo 2.6 x at 35 %, 0.62 hw apart, the left 0.02 hh lower).
//   "k6" (33) full colour from behind, straw hair #e0cf9a, rim on o.rimSide. Any other view of his head is a dark flat shape, never a face.
//   killerChar(piece, o) -> the kit character. KILLER = his colours.
// ---- close pieces (hand-built, HK ink; each returns svg in screen px)
// closeHand(o): a big mitt hand + sleeve from a frame edge. o: { grip: [x,y] (the hand's grip point lands here; or wrist: [x,y]), ang [0] (deg,
//   0 = fingers up, + clockwise), w [320] px wide, pose ["open"] (open | pinch | grip | palm), skin ["#f28a8e"], glove [null] ("leather" | "latex"),
//   sleeve { col, len px, cuff: "strap" | "knit" | "rolled" | "white" }, forearm [0] px of bare forearm before the sleeve, owner, wet, split }.
//   The origin is the grip point (or the wrist); the sleeve runs back along -fingers.
// gloveHand(o) = K3 (330 px, leather #2e211c, sheen, thumb seam split 20 px with lining #6b5444, wet tips, 140 px sleeve #262c38, strap cuff).
// labHand(o) (29: latex #9cc4d8, white cuff, 320 px), officerHand(o) (30: 2004 sleeve #1f2a44, knit cuff, bare), searchHand(o) (25: bare,
//   120 px forearm, rolled grey cuff). bareFoot(o), oldShoe(o) (Nils 62's black shoe; o.knot [false] = the LEFT shoe's knotted lace),
//   crowdShoe(kind, o) (brogue | rubber | heel | sandal | police; 240 px): side view, o: { x, y (the floor point under the ball), len px, dir [1 =
//   toes to screen right], leg (px of trouser / sock column above, to a frame edge), col }. kioskKeeper(o): flat #1e1a1c head and shoulders
//   300 px wide, origin bottom centre; o: { x, y, w [300], turn [0..1] (12 deg: the outline shifts 10 px, one ear appears), cord [0..1] (arm up) }.
// Deterministic: fixed seeds per person and part, no Math.random, no clock. Never: blood, wounds, stains; never a killer face.
import { PAL, shape, ink, tube, ticks, dashRow, dots, mix, ell, pp, setInk, smooth, clamp, lerp, rng } from "./oldcel.mjs";
import { drawFigure, joints, propOf } from "./kit.mjs";
import { mittHand, logHand, handPoints } from "./limbs.mjs";
import { gripTarget } from "./contacts.mjs";
import { LIGHT, viewOf } from "./crime-bodom-hk-people.mjs";

const D2R = Math.PI / 180, INK = "#170b08", RED = "#4d140a", WHITE = "#f4f0ea";
let INKK = 1;
const W = (px) => px / INKK;
const nn = (v) => Math.round(v * 10) / 10;
const lp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const at2 = (c, d, s) => [c[0] + d[0] * s, c[1] + d[1] * s];
const upv = (a, b) => { const m = d2(a, b) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m]; };
const rightOf = (u) => [-u[1], u[0]];
const hashStr = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 997; };
const pathD = (pts) => "M" + pts.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join("L") + "Z";
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const lum = (c) => { const v = parseInt(c.slice(1), 16); return 0.299 * (v >> 16) + 0.587 * ((v >> 8) & 255) + 0.114 * (v & 255); };
const dk = (c, k = 0.32) => mix(c, "#000000", k);   // garment / skin shade: the same hue darkened (never a hue shift)
const jitter = (pts, seed, jit) => { const r = rng(seed * 13 + 5); return pts.map(([x, y]) => [x + (r() - 0.5) * 2 * jit, y + (r() - 0.5) * 2 * jit]); };
const toner = (light) => { const L = LIGHT[light] ?? null; return { C: (c) => (L ? mix(c, L.tint, L.c) : c), S: (c) => (L ? mix(c, L.tint, L.s) : c) }; };
const fillOnly = (pts, fill, opac) => shape(pts, fill, { line: false }).replace("<path ", opac != null ? `<path opacity="${opac}" ` : "<path ");

// ================================================================ the cast (spec 7): head numbers in (hw, hh) units, body per person
const GREY = "#d8d2c8", GREYT = "#8f8898";
export const CAST = {
  nils62: { set: "hkElder", seed: 6000, r: 0.76, jowl: 0.95, cw: 0.42, cd: 1.06, chinX: 0.05, ex: 0.34, ey: -0.02, er: 0.19, iris: "#6f8fa8", bags: 3, n: 1.1, brow: GREY, browW: 0.1, ear: [0.20, 0.28, 1.04, 0.02],
    hair: { kind: "thin", col: "#b4b2ac", str: "#7c7a76" } },
  carpenter: { set: "hkAdult", seed: 6100, r: 0.88, jowl: 1.2, cw: 0.6, cd: 1.05, ex: 0.32, ey: -0.04, er: 0.19, iris: "#5a6a72", bags: 3, n: 1.2, brow: GREY, browW: 0.1, ear: [0.18, 0.26, 1.02, 0],
    hair: { kind: "short", col: "#b4b2ac", str: GREYT }, hat: { kind: "flat", col: "#3a4658" }, mous: "walrus", stubble: true, pencil: true },
  p1: { set: "hkAdult", seed: 6200, r: 0.9, jowl: 1.25, cw: 0.62, cd: 1.05, ex: 0.31, ey: -0.04, er: 0.17, iris: "#5a6a72", bags: 2, n: 1.15, brow: "#5e5868", browW: 0.09, ear: [0.18, 0.26, 1.02, 0], restBrow: 1,
    hair: { kind: "short", col: "#9a968e", str: "#5e5868" }, hat: { kind: "peaked", col: "#27324a" }, mous: "police" },
  p2: { set: "hkAdult", seed: 6300, r: 0.76, jowl: 0.9, cw: 0.44, cd: 1.06, ex: 0.33, ey: -0.02, er: 0.2, iris: "#6f8fa8", bags: 0, n: 0.95, brow: "#6b4a32", browW: 0.06, ear: [0.2, 0.28, 1.03, 0.04],
    hair: { kind: "short", col: "#6b4a32", str: "#4a3528" }, hat: { kind: "peaked", col: "#27324a", big: true } },
  suitMan: { set: "hkAdult", seed: 6400, r: 0.84, jowl: 1.05, cw: 0.5, cd: 1.05, ex: 0.32, ey: -0.04, er: 0.17, iris: "#6b4a32", bags: 2, n: 1.05, brow: "#4a3528", browW: 0.07, ear: [0.18, 0.26, 1.02, 0],
    hair: { kind: "short", col: "#4a3528", str: "#2e211c" }, hat: { kind: "trilby", col: "#84523a" } },
  bracesMan: { set: "hkAdult", seed: 6500, r: 0.86, jowl: 1.1, cw: 0.56, cd: 1.04, ex: 0.32, ey: -0.04, er: 0.17, iris: "#5a6a4a", bags: 1, n: 1.0, brow: "#8a6a2c", browW: 0.07, ear: [0.18, 0.26, 1.02, 0],
    hair: { kind: "short", col: "#a0623a", str: "#6b4a32" } },
  farmer: { set: "hkAdult", seed: 6600, r: 0.92, jowl: 1.2, cw: 0.6, cd: 1.05, ex: 0.3, ey: -0.05, er: 0.15, iris: "#5a6a72", bags: 1, n: 1.1, brow: "#4a3430", browW: 0.08, ear: [0.18, 0.26, 1.02, 0],
    hair: { kind: "short", col: "#4a3430", str: "#2e211c" }, hat: { kind: "flat", col: "#5f6e5a" }, beard: "#4a3430" },
  scarfWoman: { set: "hkWoman", seed: 6700, r: 0.9, jowl: 1.25, cw: 0.6, cd: 1.04, ex: 0.3, ey: -0.04, er: 0.17, iris: "#6b4a32", bags: 2, n: 0.9, brow: "#5a4640", browW: 0.05, ear: [0.18, 0.26, 1.02, 0],
    hair: { kind: "scarf", col: "#8c86b0", str: "#5e5868" } },
  dressWoman: { set: "hkWoman", seed: 6800, r: 0.82, jowl: 0.95, cw: 0.45, cd: 1.05, ex: 0.33, ey: -0.02, er: 0.19, iris: "#5f8fb8", bags: 1, n: 0.8, brow: "#6b4a32", browW: 0.04, ear: [0.18, 0.26, 1.02, 0],
    hair: { kind: "bob", col: "#6b4a32", str: "#4a3528" } },
  conscript: { set: "hkAdult", seed: 6900, r: 0.8, jowl: 0.95, cw: 0.46, cd: 1.06, ex: 0.33, ey: -0.02, er: 0.2, iris: "#6f8fa8", bags: 0, n: 0.95, brow: "#b89a5c", browW: 0.06, ear: [0.2, 0.28, 1.03, 0.02],
    hair: { kind: "short", col: "#c9a55e", str: "#8a6a2c" }, hat: { kind: "side", col: "#6e7468" } },
  judgeW: { set: "hkWoman", seed: 7000, r: 0.86, jowl: 1.1, cw: 0.5, cd: 1.04, ex: 0.3, ey: -0.04, er: 0.17, iris: "#6f8fa8", bags: 2, n: 0.9, brow: "#8f8898", browW: 0.05, ear: [0.18, 0.26, 1.02, 0],
    hair: { kind: "bob", col: "#b4b2ac", str: "#7c7a76" }, glasses: true },
  judgeM60: { set: "hkAdult", seed: 7100, r: 0.86, jowl: 1.15, cw: 0.55, cd: 1.05, ex: 0.31, ey: -0.02, er: 0.16, iris: "#5a6a72", bags: 3, n: 1.15, brow: GREY, browW: 0.13, ear: [0.19, 0.27, 1.02, 0],
    hair: { kind: "bald", col: "#b4b2ac", str: "#7c7a76" } },
  judgeM40: { set: "hkAdult", seed: 7200, r: 0.8, jowl: 1.0, cw: 0.5, cd: 1.05, ex: 0.32, ey: -0.03, er: 0.18, iris: "#6b4a32", bags: 1, n: 1.0, brow: "#2e221f", browW: 0.07, ear: [0.18, 0.26, 1.02, 0],
    hair: { kind: "short", col: "#2e221f", str: "#5a4640" } },
  boy1: { set: "hkBoy", seed: 7300, young: true, r: 0.86, jowl: 0.95, cw: 0.44, cd: 1.06, ex: 0.36, ey: 0.03, er: 0.25, iris: "#5a6a4a", bags: 0, n: 0.75, brow: "#6b4a32", browW: 0.05, ear: [0.2, 0.28, 1.04, 0.02],
    hair: { kind: "cowlick", col: "#6b4a32", str: "#4a3528" } },
  boy2: { set: "hkBoy", seed: 7400, young: true, r: 0.98, jowl: 1.1, cw: 0.5, cd: 1.05, ex: 0.36, ey: 0.05, er: 0.27, iris: "#6f8fa8", bags: 0, n: 0.65, brow: "#a0623a", browW: 0.05, ear: [0.2, 0.28, 1.04, 0.02],
    hair: { kind: "fringe", col: "#a0623a", str: "#6b4a32" }, hat: { kind: "knit", col: "#34405a" }, freckles: true },
};
for (const [id, c] of Object.entries(CAST)) c.id = id;
// bodies (spec 7): top / bottom / shoes and the garment detail flags read by garment()
const BODY = {
  nils62: (o) => (o.outfit === "cuffed"
    ? { top: "#6c7278", bot: { kind: "trousers", col: "#4a4e58" }, shoe: ["#1e1a1c", "shoe"], skin: "#f28a8e", zip: true, shirt: "#dfe3ee", collar: "none", knot: true }
    : { top: "#343a44", bot: { kind: "trousers", col: "#343a44" }, shoe: ["#1e1a1c", "shoe"], skin: "#f28a8e", collar: "suit", shirt: "#e6e6e0", tie: "#5a3a3a", buttons: 2, btnCol: "#343a44", neckGap: true, knot: true, socks: "#8a8f96" }),
  carpenter: () => ({ top: "#6f84a8", bot: { kind: "coat", col: "#6f84a8", legCol: "#5e5868", hem: 1.42 }, shoe: ["#1e2024", "boot"], skin: "#f28a8e", buttons: 4, btnCol: "#e6e2d6", collar: "fall", pockets: "patch3", rule: true, bag: "#a8946a" }),
  p1: () => ({ top: "#27324a", bot: { kind: "coat", col: "#27324a", legCol: "#27324a", hem: 2.15 }, shoe: ["#16161a", "boot"], skin: "#f28a8e", buttons: 4, btnCol: "#b9b2a6", collar: "stand", pockets: "flap2", belt: "#16161a" }),
  p2: () => ({ top: "#27324a", bot: { kind: "coat", col: "#27324a", legCol: "#27324a", hem: 2.15 }, shoe: ["#16161a", "boot"], skin: "#f28a8e", buttons: 4, btnCol: "#b9b2a6", collar: "stand", pockets: "flap2", belt: "#16161a" }),
  suitMan: () => ({ top: "#5e5868", bot: { kind: "trousers", col: "#5e5868" }, shoe: ["#5a3a2a", "shoe"], skin: "#f28a8e", collar: "suit", shirt: "#e6e6e0", tie: "#5f6e5a", buttons: 2, btnCol: "#3a3640" }),
  bracesMan: () => ({ top: "#7f8fc4", bot: { kind: "trousers", col: "#5e5868" }, shoe: ["#2a1d1a", "shoe"], skin: "#f28a8e", collar: "shirt", buttons: 3, btnCol: WHITE, braces: "#84523a", sleeve: 0.62 }),
  farmer: () => ({ top: "#8c86b0", bot: { kind: "trousers", col: "#5e5868" }, shoe: ["#1e2024", "boot"], skin: "#f28a8e", collar: "fall", buttons: 4, btnCol: "#5e5868", pockets: "patch3", patch: "#a39a84" }),
  scarfWoman: () => ({ top: "#a39a84", bot: { kind: "skirt", col: "#a39a84", hem: 0.95 }, shoe: ["#3a2a24", "shoe"], skin: "#f28a8e", collar: "fall", buttons: 4, btnCol: "#5e5868", pockets: "patch2" }),
  dressWoman: () => ({ top: "#7f8fc4", bot: { kind: "skirt", col: "#7f8fc4", hem: 0.85 }, shoe: ["#3a2a24", "shoe"], skin: "#f28a8e", cardigan: "#84523a", collar: "round", buttons: 4, btnCol: "#e6e2d6" }),
  conscript: () => ({ top: "#6e7468", bot: { kind: "coat", col: "#6e7468", legCol: "#5e6258", hem: 2.15 }, shoe: ["#1e1a1c", "boot"], skin: "#f28a8e", buttons: 4, btnCol: "#5e6258", collar: "stand", pockets: "flap2", belt: "#3a3a32" }),
  judgeW: () => ({ top: "#2f333c", bot: { kind: "skirt", col: "#2f333c", hem: 0.95 }, shoe: ["#1e1a1c", "shoe"], skin: "#f28a8e", collar: "suit", shirt: "#e6e6e0", buttons: 2, btnCol: "#1e1a1c" }),
  judgeM60: () => ({ top: "#3a3f48", bot: { kind: "trousers", col: "#3a3f48" }, shoe: ["#1e1a1c", "shoe"], skin: "#f28a8e", collar: "suit", shirt: "#e6e6e0", tie: "#1e2024", buttons: 2, btnCol: "#1e1a1c" }),
  judgeM40: () => ({ top: "#34383f", bot: { kind: "trousers", col: "#34383f" }, shoe: ["#1e1a1c", "shoe"], skin: "#f28a8e", collar: "suit", shirt: "#e6e6e0", tie: "#5a3a3a", buttons: 2, btnCol: "#1e1a1c" }),
  boy1: () => ({ top: "#4f6650", bot: { kind: "trousers", col: "#6e6e70" }, shoe: ["#1e2024", "boot"], skin: "#f7a99d", knit: true, collar: "round", elbowPatch: "#7a6a52" }),
  boy2: () => ({ top: "#a05a3a", bot: { kind: "trousers", col: "#6e6e70" }, shoe: ["#2a1d1a", "boot"], skin: "#f7a99d", knit: true, collar: "round", shoulderPatch: "#b87050" }),
};
// faces (spec 3.9; HK adults: rest lid 0.42; brow -1 worried .. +1 hard)
export const CFACES = {
  rest: { lid: 0.42, brow: 0, shock: 0, mouth: "line" },
  fear: { lid: 0.05, brow: -0.8, shock: 0.6, mouth: "part", pupil: 0.8 },
  cuffed: { lid: 0.42, brow: -0.2, shock: 0, mouth: "tight" },
  bowed: { lid: 0.42, brow: 0, shock: 0, mouth: "line", blink: 1 },
  down: { lid: 0.5, brow: 0.2, shock: 0, mouth: "line", look: [0, 0.8] },
  turn: { lid: 0.35, brow: 0, shock: 0, mouth: "line", look: [-1, 0] },
};
const boyRest = { lid: 0.22, brow: -0.15, shock: 0, mouth: "line" };
export const castSet = (id) => CAST[id]?.set ?? "hkAdult";

// ================================================================ hair and hats (front units; side = facing +x; back = from behind)
function hairParts(h) {
  const { U, S, F, L, FN, hw, hh, spec, HAIR, HAIRS, STR, SK, SKS, T, sk, v, tex, IW } = h, kind = spec.hair?.kind ?? "short";
  const P = { behind: "", front: "", ears: null, backFill: HAIR, backExtra: "", sideBehind: "", sideFront: "", nape: true };
  const strands = (pts, n, seed) => (tex ? Array.from({ length: n }, (_, i) => FN(pts.map(([x, y]) => [x + (i - (n - 1) / 2) * 0.12 * hw, y]), { seed: seed + i, op: 0.7 })).join("") : "");
  if (kind === "short") {
    P.front = S(U(-1.03, -0.05, -1.0, -0.62, -0.62, -1.03, 0, -1.1, 0.62, -1.03, 1.0, -0.62, 1.03, -0.05, 0.93, -0.3, 0.8, -0.6, 0.3, -0.68, -0.25, -0.62, -0.72, -0.6, -0.93, -0.3), HAIR, { seed: sk + 101 })
      + L(U(-0.35, -1.02, -0.3, -0.66), { col: STR, seed: sk + 102 }) + strands(U(0.3, -0.98, 0.45, -0.72), 3, sk + 103);
    P.sideFront = S(U(-1.0, 0.25, -0.98, -0.62, -0.55, -1.03, 0.2, -1.07, 0.62, -0.92, 0.78, -0.64, 0.5, -0.7, 0.1, -0.64, -0.35, -0.45, -0.55, -0.05, -0.7, 0.3), HAIR, { seed: sk + 104 }) + strands(U(-0.2, -0.95, 0.1, -0.75), 3, sk + 105);
  } else if (kind === "thin") {   // Nils at 62: the teen quiff lowered to -1.08, temples back to -0.8, the same side part with scalp showing, 4 strands
    P.front = S(U(-1.02, -0.15, -0.98, -0.72, -0.6, -1.04, 0.05, -1.08, 0.66, -0.98, 0.98, -0.66, 1.02, -0.15, 0.9, -0.42, 0.72, -0.8, 0.4, -0.74, 0.02, -0.82, -0.36, -0.8, -0.74, -0.8, -0.9, -0.45), HAIR, { seed: sk + 101 })
      + L(U(-0.34, -1.05, -0.36, -0.8), { col: SK, w: IW * 1.4, seed: sk + 102 }) + L(U(-0.2, -1.04, -0.05, -0.86), { col: SK, w: IW * 0.8, seed: sk + 106 })
      + strands(U(0.1, -1.02, 0.35, -0.8), 4, sk + 103);
    P.sideFront = S(U(-1.0, 0.15, -0.96, -0.66, -0.55, -1.02, 0.15, -1.05, 0.55, -0.88, 0.5, -0.8, 0.1, -0.8, -0.35, -0.6, -0.6, -0.15, -0.72, 0.2), HAIR, { seed: sk + 104 }) + strands(U(-0.3, -0.95, 0.05, -0.85), 4, sk + 105);
    P.backExtra = L(U(-0.3, -1.0, -0.32, -0.6), { col: SK, w: IW * 1.3, seed: sk + 107 });
  } else if (kind === "bald") {
    for (const s of [-1, 1]) P.front += S(U(s * 1.05, -0.44, s * 0.92, -0.6, s * 0.8, -0.3, s * 0.84, 0.02, s * 1.03, 0.08), HAIR, { seed: sk + 110 + s });
    P.front += fillOnly(U(-0.42, -0.84, -0.2, -0.94, -0.06, -0.86, -0.3, -0.76), mix(SK, "#ffffff", 0.35));
    P.sideFront = S(U(-0.98, -0.42, -0.6, -0.52, -0.42, 0.05, -0.62, 0.38, -0.92, 0.3), HAIR, { seed: sk + 112 }) + fillOnly(U(0.05, -0.98, 0.3, -0.96, 0.32, -0.88, 0.08, -0.88), mix(SK, "#ffffff", 0.35));
    P.backFill = SK; P.nape = false;
    P.backExtra = S(U(-1.0, -0.38, -0.5, -0.28, 0.5, -0.28, 1.0, -0.38, 0.92, 0.5, 0, 0.66, -0.92, 0.5), HAIR, { seed: sk + 113 });
  } else if (kind === "bob") {
    P.behind = S(U(-1.18, 0.66, -1.22, -0.35, -0.94, -1.0, 0, -1.14, 0.94, -1.0, 1.22, -0.35, 1.18, 0.66, 0.82, 0.74, -0.82, 0.74), HAIR, { seed: sk + 120 });
    P.front = S(U(-1.1, 0.42, -1.08, -0.5, -0.72, -1.02, 0, -1.12, 0.72, -1.02, 1.08, -0.5, 1.1, 0.42, 0.92, 0.46, 0.88, -0.28, 0.6, -0.56, 0.1, -0.5, -0.45, -0.62, -0.86, -0.3, -0.92, 0.46), HAIR, { seed: sk + 121 })
      + strands(U(-0.2, -1.0, -0.4, -0.66), 3, sk + 122);
    P.ears = [];
    P.sideBehind = S(U(-1.12, 0.7, -1.1, -0.5, -0.6, -1.08, 0.2, -1.1, 0.7, -0.88, 0.8, -0.55, 0.35, -0.6, -0.1, -0.45, -0.25, 0.1, -0.3, 0.7), HAIR, { seed: sk + 123 });
    P.nape = false;
  } else if (kind === "fringe") {   // BOY 2: red-brown, cut straight across
    P.front = S(U(-1.05, -0.1, -1.0, -0.72, -0.6, -1.08, 0, -1.14, 0.6, -1.08, 1.0, -0.72, 1.05, -0.1, 0.93, -0.2, 0.9, -0.42, 0.4, -0.43, -0.4, -0.42, -0.9, -0.42, -0.93, -0.2), HAIR, { seed: sk + 130 })
      + strands(U(-0.1, -0.95, -0.1, -0.5), 4, sk + 131);
    P.sideFront = S(U(-1.0, 0.25, -0.98, -0.66, -0.55, -1.06, 0.2, -1.1, 0.7, -0.88, 0.82, -0.42, 0.45, -0.42, 0.0, -0.45, -0.45, -0.25, -0.6, 0.0, -0.72, 0.3), HAIR, { seed: sk + 132 });
  } else if (kind === "cowlick") {   // BOY 1: brown, the cowlick tube 0.2 hw at the crown (reads from behind)
    P.front = S(U(-1.03, -0.05, -1.0, -0.66, -0.6, -1.06, 0, -1.12, 0.6, -1.06, 1.0, -0.66, 1.03, -0.05, 0.92, -0.3, 0.75, -0.56, 0.25, -0.6, -0.3, -0.5, -0.75, -0.56, -0.92, -0.3), HAIR, { seed: sk + 140 })
      + strands(U(0.2, -1.0, 0.4, -0.66), 3, sk + 141);
    P.sideFront = S(U(-1.0, 0.25, -0.98, -0.64, -0.55, -1.04, 0.2, -1.08, 0.66, -0.9, 0.8, -0.58, 0.45, -0.62, 0.05, -0.6, -0.4, -0.4, -0.58, 0, -0.72, 0.3), HAIR, { seed: sk + 142 });
    const cow = tube(U(0.05, -1.04, 0.2, -1.3, 0.02, -1.42), [0.2 * hw, 0.16 * hw, 0.06 * hw], HAIR, { col: INK, w: W(IW * 1.2), seed: sk + 143 });
    P.front += cow; P.backExtra = cow; P.sideFront += cow;
  } else if (kind === "scarf") {   // HK wife's headscarf (no glasses), knotted under the chin
    const sc = U(0, -1.25, -1.05, -0.85, -1.25, 0.2, -1.0, 0.9, -0.7, 0.5, -0.85, -0.2, -0.5, -0.65, 0, -0.72, 0.5, -0.65, 0.85, -0.2, 0.7, 0.5, 1.0, 0.9, 1.25, 0.2, 1.05, -0.85);
    P.front = S(sc, HAIR, { seed: sk + 150 }) + S(ell(0, 1.02 * hh, 0.12 * hw, 0.1 * hh, 7), HAIR, { seed: sk + 151 }) + tube(U(0, 1.05, -0.2, 1.3), [0.18 * hw, 0.12 * hw], HAIR, { col: INK, w: W(IW), seed: sk + 152 }) + tube(U(0, 1.05, 0.24, 1.26), [0.18 * hw, 0.12 * hw], HAIR, { col: INK, w: W(IW), seed: sk + 153 })
      + (tex ? dashRow(U(-0.9, -0.6, 0, -0.9, 0.9, -0.6), { seed: sk + 154, gap: 0.14 * hw, len: 0.06 * hw, col: mix(HAIR, "#ffffff", 0.35), tw: W(IW * 0.7) }) : "");
    P.ears = []; P.nape = false;
    P.sideFront = S(U(0.55, -1.0, -0.2, -1.22, -1.1, -0.8, -1.2, 0.3, -0.75, 0.95, -0.2, 1.08, 0.3, 1.0, 0.5, 0.6, 0.15, 0.4, 0.25, -0.2, 0.5, -0.62), HAIR, { seed: sk + 155 });
    P.backExtra = tube(U(0, 0.9, -0.15, 1.25), [0.18 * hw, 0.1 * hw], HAIR, { col: INK, w: W(IW), seed: sk + 156 });
  }
  return P;
}
function hatParts(h) {
  const { U, S, F, L, FN, hw, hh, spec, T, sk, tex, IW } = h, hat = spec.hat; if (!hat) return null;
  const C = T.C(hat.col), CS = dk(C), st = mix(C, "#ffffff", 0.3), sc = hat.big ? 1.12 : 1, dy = hat.big ? 0.1 : 0;
  const V = (...a) => { const r = []; for (let i = 0; i < a.length; i += 2) r.push([a[i] * sc * hw, (a[i + 1] * sc + dy) * hh]); return r; };
  const P = { front: "", side: "", back: "", earsHidden: false };
  const row = (pts, seed) => (tex ? dashRow(pts, { seed, gap: 0.13 * hw, len: 0.05 * hw, col: st, tw: W(IW * 0.7), op: 0.8 }) : "");
  if (hat.kind === "flat") {   // carpenter / farmer: Seppo's flat cap shape, level
    P.front = S(V(-1.07, -0.42, -1.0, -0.9, -0.5, -1.14, 0.3, -1.16, 0.95, -0.95, 1.08, -0.42), C, { seed: sk + 160 }) + fillOnly(V(0.4, -1.1, 0.95, -0.92, 1.04, -0.5, 0.6, -0.55), CS)
      + S(V(-0.98, -0.5, 0.98, -0.5, 1.12, -0.32, 0, -0.24, -1.12, -0.32), dk(C, 0.2), { seed: sk + 161 }) + row(V(-0.85, -0.6, 0, -0.95, 0.85, -0.65), sk + 162);
    P.side = S(V(-0.98, -0.42, -0.92, -0.92, -0.3, -1.16, 0.5, -1.1, 0.95, -0.76, 1.0, -0.48), C, { seed: sk + 163 }) + S(V(0.62, -0.58, 1.38, -0.46, 1.32, -0.36, 0.7, -0.4), dk(C, 0.2), { seed: sk + 164 });
    P.back = S(V(-1.07, -0.42, -1.0, -0.9, -0.5, -1.14, 0.3, -1.16, 0.95, -0.95, 1.08, -0.42, 0, -0.36), C, { seed: sk + 165 }) + row(V(-0.9, -0.5, 0, -0.44, 0.9, -0.5), sk + 166);
  } else if (hat.kind === "peaked") {   // police 1960: crown, dark band, black peak, a blank silver oval
    const crown = V(-1.12, -0.6, -1.25, -1.0, -0.6, -1.32, 0.6, -1.32, 1.25, -1.0, 1.12, -0.6);
    P.front = S(crown, C, { seed: sk + 170 }) + fillOnly(V(0.5, -1.28, 1.2, -1.0, 1.08, -0.66, 0.6, -0.7), CS) + S(V(-1.08, -0.72, 1.08, -0.72, 1.06, -0.46, -1.06, -0.46), "#16161a", { seed: sk + 171 })
      + S(V(-0.92, -0.5, 0.92, -0.5, 1.02, -0.3, 0, -0.18, -1.02, -0.3), "#101012", { seed: sk + 172 }) + S(ell(0, (-0.94 * sc + dy) * hh, 0.15 * hw, 0.11 * hh, 8), T.C("#b9b2a6"), { seed: sk + 173, w: IW });
    P.side = S(V(-1.0, -0.55, -1.1, -1.02, -0.4, -1.3, 0.6, -1.28, 1.05, -1.0, 0.92, -0.55), C, { seed: sk + 174 }) + S(V(-0.98, -0.7, 0.92, -0.7, 0.9, -0.46, -0.96, -0.46), "#16161a", { seed: sk + 175 }) + S(V(0.7, -0.52, 1.36, -0.34, 1.26, -0.26, 0.72, -0.36), "#101012", { seed: sk + 176 });
    P.back = S(crown, C, { seed: sk + 177 }) + S(V(-1.08, -0.72, 1.08, -0.72, 1.06, -0.46, -1.06, -0.46), "#16161a", { seed: sk + 178 });
    P.earsHidden = !!hat.big;   // P2's cap a size too big sits on his ears
  } else if (hat.kind === "trilby") {
    P.front = S(V(-1.36, -0.6, -0.8, -0.78, 0.8, -0.78, 1.36, -0.6, 1.0, -0.5, 0, -0.46, -1.0, -0.5), C, { seed: sk + 180 }) + S(V(-0.8, -0.7, -0.76, -1.24, -0.22, -1.36, 0, -1.24, 0.22, -1.36, 0.76, -1.24, 0.8, -0.7), C, { seed: sk + 181 })
      + fillOnly(V(0.3, -1.3, 0.74, -1.2, 0.78, -0.76, 0.4, -0.76), CS) + S(V(-0.8, -0.86, 0.8, -0.86, 0.8, -0.72, -0.8, -0.72), "#2a1d1a", { seed: sk + 182, w: IW });
    P.side = S(V(-1.3, -0.58, -0.8, -0.74, 0.9, -0.74, 1.4, -0.6, 1.0, -0.5, -0.9, -0.5), C, { seed: sk + 183 }) + S(V(-0.78, -0.68, -0.74, -1.2, 0, -1.36, 0.78, -1.2, 0.82, -0.68), C, { seed: sk + 184 }) + S(V(-0.78, -0.84, 0.8, -0.84, 0.82, -0.7, -0.8, -0.7), "#2a1d1a", { seed: sk + 185, w: IW });
    P.back = P.front;
  } else if (hat.kind === "side") {   // conscript's side cap
    P.front = S(V(-0.78, -0.76, -0.66, -1.18, 0.1, -1.3, 0.72, -1.16, 0.86, -0.78, 0, -0.86), C, { seed: sk + 190 }) + FN(V(-0.5, -1.12, 0.1, -1.22, 0.6, -1.08), { seed: sk + 191 }) + S(ell(-0.55 * hw, (-0.95 * sc + dy) * hh, 0.06 * hw, 0.06 * hw, 6), "#3a3a32", { seed: sk + 192, w: IW });
    P.side = S(V(-0.9, -0.72, -0.6, -1.2, 0.5, -1.25, 0.82, -0.82, 0, -0.84), C, { seed: sk + 193 });
    P.back = P.front;
  } else if (hat.kind === "knit") {   // BOY 2: knitted cap pushed back
    const cap = V(-0.92, -0.62, -0.96, -0.98, -0.55, -1.3, 0.2, -1.36, 0.8, -1.18, 1.0, -0.66, 0.62, -0.92, 0, -0.98, -0.6, -0.92);
    P.front = S(cap, C, { seed: sk + 195 }) + (tex ? Array.from({ length: 9 }, (_, i) => L(V(-0.8 + i * 0.2, -0.8 - 0.1 * Math.sin(i / 8 * Math.PI), -0.78 + i * 0.2, -1.0 - 0.2 * Math.sin(i / 8 * Math.PI)), { col: dk(C, 0.4), seed: sk + 196 + i, w: IW * 0.7 })).join("") : "");
    P.side = S(V(-1.02, -0.4, -0.95, -0.95, -0.4, -1.28, 0.3, -1.2, 0.2, -0.9, -0.4, -0.72), C, { seed: sk + 206 });
    P.back = S(V(-1.0, -0.5, -0.96, -0.98, -0.55, -1.3, 0.2, -1.36, 0.8, -1.18, 1.02, -0.5, 0, -0.42), C, { seed: sk + 207 });
  }
  return P;
}

// ================================================================ the adult / boy head (spec 3 with the director's face shade: a curved shape on the far cheek / jaw, <= 28 % wide)
export function adultHead(spec, e = {}, view = { v: "front", f: 1 }, o = {}) {
  const HD = o.HD ?? 240, hh = HD / 2.08, hw = spec.r * hh, CW = clamp(0.023 * HD, 3, 12), IW = 0.6 * CW, sd = o.shadeSide ?? 1, T = toner(o.light);
  const v = view.v, f = view.f || 1, q = v === "34", sk = spec.seed, jit = 3 * HD / 240, young = !!spec.young, tex = HD >= 160, lit = o.lit ?? 0;
  let SK = T.S(young ? "#f7a99d" : "#f28a8e"); const SKS = T.S(young ? "#d2707e" : "#cc5c78"), NOSE = T.S(young ? "#fcc6b6" : "#fbb9ae"), CHK = T.S("#f28a8e");
  const HAIR = T.C(spec.hair?.col ?? "#4a3528"), STR = T.C(spec.hair?.str ?? "#2e211c"), HAIRS = dk(HAIR, 0.25);
  const U = (...a) => { const r = []; for (let i = 0; i < a.length; i += 2) r.push([a[i] * hw, a[i + 1] * hh]); return r; };
  const S = (pts, fill, op = {}) => shape(pts, fill, { col: op.col ?? INK, w: W(op.w ?? CW), seed: op.seed ?? sk, jit: op.jit ?? jit });
  const F = fillOnly;
  const L = (pts, op = {}) => ink(pts, { col: op.col ?? INK, w: W(op.w ?? IW), seed: op.seed ?? sk + 7, taper: op.taper ?? 0.3, op: op.op });
  const FN = (pts, op = {}) => ink(pts, { col: op.col ?? RED, op: op.op ?? 0.75, w: W(op.w ?? IW), seed: op.seed ?? sk + 9, taper: 0.3 });
  const nod = clamp(o.nod ?? 0, -30, 30) / 30 * 0.08 * hh, ex0 = spec.ex * hw, er0 = spec.er * hw, eyY = spec.ey * hh + nod, ny = 0.32 * spec.n * hh + nod, my = hh * (0.5 + 0.1 * spec.n) + nod;
  const blink = (e.blink ?? 0) >= 0.5, lid = e.lid ?? 0.42, br = e.brow ?? 0, shock = e.shock ?? 0, look = e.look ?? [0, 0], mouthKind = e.mouth ?? "line", bags = spec.bags ?? 0;
  const h = { U, S, F, L, FN, hw, hh, spec, HAIR, HAIRS, STR, SK, SKS, T, sk, v, tex, IW, CW };
  const HP = hairParts(h), HT = hatParts(h), cx = spec.chinX ?? 0;
  const base = U(0, -1, -0.82, -0.82, -1, -0.1, -spec.jowl, 0.52, -spec.cw + cx, 0.98, cx, spec.cd, spec.cw + cx, 0.98, spec.jowl, 0.52, 1, -0.1, 0.82, -0.82);
  const earAt = (x, y, col, side) => S(ell(x, y, spec.ear[0] * hw, spec.ear[1] * hh, 10), col, { w: 0.85 * CW, seed: sk + 60 + side, jit: 0.5 * jit }) + FN(pp(x + side * 0.02 * hw, y - 0.12 * hh, x - side * 0.06 * hw, y, x + side * 0.02 * hw, y + 0.12 * hh), { seed: sk + 62 + side });
  let s = "";

  if (v === "back") {   // spec 3.8 BACK: the base in hair colour, both ears in shade, nape, 12 strand ticks; the hat from behind
    s += HP.behind;
    if (HP.ears == null && !HT?.earsHidden) for (const sdx of [-1, 1]) s += earAt(sdx * spec.ear[2] * hw, spec.ear[3] * hh, SKS, sdx);
    s += S(base, HP.backFill);
    s += F(U(sd * 0.35, -0.9, sd * 0.82, -0.82, sd * 1, -0.1, sd * spec.jowl, 0.52, sd * spec.cw, 0.98, sd * 0.3, 0.9, sd * 0.55, 0.2, sd * 0.4, -0.4), HP.backFill === SK ? SKS : HAIRS);
    if (HP.nape) s += F(U(-0.34, 0.66, 0, 0.6, 0.34, 0.66, 0.28, 0.98, 0, 1.03, -0.28, 0.98), mix(SK, SKS, 0.35));
    if (HP.backFill !== SK) s += ticks(-0.7 * hw, -0.85 * hh, 1.4 * hw, (HP.nape ? 1.25 : 1.6) * hh, 12, { seed: sk + 70, len: 0.16 * hh, ang: Math.PI / 2, angVar: 0.35, col: STR, tw: W(IW), op: 0.8 });
    return s + HP.backExtra + (HT ? HT.back : "");
  }
  if (lit > 0) SK = mix(SK, "#fff4cf", 0.35 * lit * 0.5);
  const eyeAt = (x, y, R, side, far = false) => {
    let g = "";
    if (blink) return L(pp(x - 1.1 * R, y - 0.02 * R, x - 0.45 * R, y + 0.3 * R, x + 0.45 * R, y + 0.3 * R, x + 1.1 * R, y - 0.02 * R), { w: Math.max(0.9 * CW, 0.2 * R), seed: sk + 20 + side });
    const rs = R * (1 + 0.25 * shock), ry = rs * 0.86, pc = e.pupil ?? 1;
    g += S(ell(x, y, rs, ry, 12), T.S(WHITE), { w: 0.75 * CW, seed: sk + 30 + side, jit: 0.4 * jit });
    const px = x + look[0] * rs * 0.36 + (far ? 0.1 * f * rs : 0), py = y + ry * 0.1 + look[1] * ry * 0.32;
    if (HD >= 300) g += `<circle cx="${nn(px)}" cy="${nn(py)}" r="${nn(0.62 * R * pc)}" fill="${T.C(spec.iris)}"/>` + ink(ell(px, py, 0.62 * R * pc, 0.62 * R * pc, 12), { closed: true, col: INK, w: W(0.5 * CW), seed: sk + 33 + side }) + `<circle cx="${nn(px)}" cy="${nn(py)}" r="${nn(0.34 * R * pc)}" fill="#1a1210"/>`;
    else g += `<circle cx="${nn(px)}" cy="${nn(py)}" r="${nn(0.45 * R * pc)}" fill="${INK}"/>`;
    const cl = 0.13 * R; g += `<path d="${pathD(Array.from({ length: 6 }, (_, i) => [px + 0.22 * R + cl * Math.cos(i * Math.PI / 3), py - 0.24 * R + cl * Math.sin(i * Math.PI / 3)]))}" fill="#fffdf6"/>`;
    const yl = y - ry + 2 * ry * lid;
    if (lid > 0.02) g += F(pp(x - 1.15 * rs, y - 0.1 * ry, x - 0.85 * rs, y - 1.3 * ry, x, y - 1.55 * ry, x + 0.85 * rs, y - 1.3 * ry, x + 1.15 * rs, y - 0.1 * ry, x + 0.5 * rs, yl, x - 0.5 * rs, yl), mix(SK, SKS, 0.3));
    g += L(pp(x - 1.22 * rs, y - 0.04 * ry, x - 0.5 * rs, Math.min(yl, y - 0.55 * ry), x + 0.5 * rs, Math.min(yl, y - 0.55 * ry), x + 1.25 * rs, y - 0.1 * ry), { w: Math.max(0.95 * CW, 0.17 * R), seed: sk + 36 + side });
    return g;
  };
  const ageAt = (x, y, R, side) => {   // spec 3.7: 1 a lower-lid line, 2 + crow's feet, (3: the forehead line is drawn once below)
    let g = "";
    if (bags >= 1) g += FN(pp(x - 0.85 * R, y + 1.12 * R, x, y + 1.38 * R, x + 0.85 * R, y + 1.12 * R), { seed: sk + 80 + side });
    if (bags >= 2) { const ox = x + side * 1.35 * R; g += FN(pp(ox, y - 0.1 * R, ox + side * 0.4 * R, y - 0.38 * R), { seed: sk + 82 + side }) + FN(pp(ox, y + 0.25 * R, ox + side * 0.42 * R, y + 0.42 * R), { seed: sk + 84 + side }); }
    return g;
  };
  const browAt = (x, y, R, side, k = 1) => {
    const exk = ex0 * k, wu = br < 0 ? -br : 0, hd = br > 0 ? br : 0;
    const a = [x - side * 0.65 * exk, y - 1.7 * R - 0.4 * R * wu + 0.2 * R * hd], m = [x, y - 2.1 * R + 0.5 * R * hd], b = [x + side * 0.7 * exk, y - 1.6 * R + 0.6 * R * wu];
    return ink([a, m, b], { col: T.C(spec.brow), w: W(Math.max(spec.browW * hw, IW)), seed: sk + 40 + side, taper: 0.35 });
  };
  const noseAt = (x, far = 0) => {
    const n = spec.n, m = far < 0 ? -1 : 1, fd = far ? 0.04 * hh : 0, top = eyY + 0.6 * er0, nyy = Math.max(ny, top + 0.12 * hh);
    return shape(pp(x - m * 0.08 * hw, top, x - m * 0.18 * n * hw, nyy, x, nyy + 0.08 * hh, x + m * 0.16 * n * hw, nyy + fd, x + m * 0.06 * hw, top), NOSE, { col: INK, w: W(IW), seed: sk + 45 });
  };
  const mouthAt = (mx, mw) => {
    const k = mouthKind, line = (wv = 0.75) => L(pp(mx - mw, my + 0.02 * hh, mx, my - 0.012 * hh, mx + mw, my + 0.028 * hh), { w: wv * CW, seed: sk + 50 });
    if (k === "part") { const g = (e.open ?? 0.05) * hh; return line() + F(ell(mx, my + 0.01 * hh + g * 0.5, 0.15 * hw, g * 0.55, 10), PAL.mouth); }
    if (k === "o") return S(ell(mx, my + 0.05 * hh, 0.13 * hw * 0.6, 0.12 * hh * 0.6, 8), PAL.mouth, { w: IW });
    if (k === "tight") return L(pp(mx - 0.8 * mw, my + 0.03 * hh, mx, my + 0.02 * hh, mx + 0.8 * mw, my + 0.04 * hh), { w: 0.95 * CW, seed: sk + 50 });
    return line();
  };
  const moustache = (mx) => {
    if (spec.mous === "walrus") {   // HK Andreas's walrus at 0.8 x, grey with 10 ticks
      const sc = 0.8, M = [[-0.12, -0.24], [-0.5, -0.11], [-0.78, 0.33], [-0.6, 0.24], [-0.3, 0.11], [0, 0.02], [0.3, 0.11], [0.6, 0.24], [0.78, 0.33], [0.5, -0.11], [0.12, -0.24]].map(([x, y]) => [mx + x * sc * hw, my + y * sc * hh]);
      return S(M, T.C(GREY), { seed: sk + 90, jit: 0.6 * jit }) + ticks(mx - 0.5 * hw, my - 0.16 * hh, hw, 0.22 * hh, 10, { seed: sk + 91, len: 0.1 * hh, ang: Math.PI / 2, angVar: 0.4, col: T.C(GREYT), tw: W(IW * 0.8) });
    }
    if (spec.mous === "police") {   // HK police stroke, grey
      const M = [[-0.62, -0.08], [-0.3, 0.04], [0, -0.02], [0.3, 0.04], [0.62, -0.08]].map(([x, y]) => [mx + x * hw, my - 0.12 * hh + y * hh]);
      return ink(M, { col: INK, w: W(0.2 * hw), seed: sk + 92, taper: 0.45 }) + ink(M, { col: T.C(GREY), w: W(0.2 * hw - 2 * IW), seed: sk + 92, taper: 0.45 });
    }
    return "";
  };

  if (v === "side") {   // spec 3.8 PROFILE (facing +x, mirrored for f < 0)
    const n = spec.n, prof = U(0, -1, -0.85, -0.8, -1, -0.1, -0.8, 0.6, -0.3, 1, 0.3, 1.02, 0.72, 0.7, 0.8, 0.34, 0.8 + 0.45 * n, 0.3, 0.9, -0.02, 0.84, -0.5, 0.6, -0.9), sl = sd * f;
    let p = HP.sideBehind;
    p += S(prof, SK);
    p += sl > 0 ? F(U(0.5, -0.9, 0.66, -0.86, 0.84, -0.5, 0.9, -0.02, 0.8, 0.34, 0.72, 0.7, 0.4, 0.98, 0.5, 0.6, 0.56, 0.1, 0.55, -0.45), SKS) : F(U(-0.4, -0.95, -0.85, -0.8, -1, -0.1, -0.8, 0.6, -0.42, 0.95, -0.6, 0.5, -0.62, -0.1, -0.55, -0.6), SKS);
    if (young) p += F(ell(0.42 * hw, 0.36 * hh, 0.16 * hw, 0.11 * hh, 10), CHK, 0.7);
    const R = young ? er0 * 0.85 : Math.max(er0 * 0.85, 0.19 * hw), ex = (young ? 0.5 : 0.52) * hw;   // cast fix c1 #1: the adult profile eye as big as the teens' (er 0.25 x 0.85)
    if (blink) p += L(pp(ex - 0.7 * R, eyY, ex - 0.1 * R, eyY + 0.3 * R, ex + 0.6 * R, eyY + 0.15 * R), { w: Math.max(0.9 * CW, 0.2 * R), seed: sk + 20 });
    else { const ry = R * 0.9 * (1 + 0.2 * shock); p += S(pp(ex - 0.5 * R, eyY - ry, ex + 0.55 * R, eyY - 0.7 * ry, ex + 0.62 * R, eyY + 0.5 * ry, ex - 0.45 * R, eyY + ry), T.S(WHITE), { w: 0.7 * CW, seed: sk + 30, jit: 0.3 * jit });
      p += `<circle cx="${nn(ex + 0.2 * R)}" cy="${nn(eyY + 0.1 * ry)}" r="${nn(0.42 * R * (e.pupil ?? 1))}" fill="${INK}"/>`;
      p += L(pp(ex - 0.6 * R, eyY - ry * (1 - 2 * lid) - 0.05 * R, ex + 0.65 * R, eyY - 0.75 * ry), { w: Math.max(0.95 * CW, 0.17 * R), seed: sk + 36 }); }
    if (bags >= 1) p += FN(pp(ex - 0.5 * R, eyY + 1.1 * R, ex + 0.5 * R, eyY + 1.2 * R), { seed: sk + 80 });
    if (bags >= 2) p += FN(pp(ex - 0.8 * R, eyY - 0.1 * R, ex - 1.2 * R, eyY - 0.35 * R), { seed: sk + 82 }) + FN(U(0.62, 0.36, 0.58, 0.52, 0.62, 0.66), { seed: sk + 84 });
    const bw = br < 0 ? -br : 0;
    const bW = young ? Math.max(spec.browW * hw, IW) : Math.max(spec.browW * hw, 0.075 * hw, 1.4 * IW), bx = young ? 0 : 0.15 * R;
    p += ink(pp(ex - 0.6 * R - bx, eyY - 1.9 * R - 0.4 * R * bw, ex + 0.1 * R, eyY - 2.2 * R, ex + 0.75 * R + bx, eyY - 1.8 * R + 0.3 * R * bw), { col: T.C(spec.brow), w: W(bW), seed: sk + 40, taper: 0.35 });
    if (!young) {   // cast fix c1 #1: the adult nose as a clear wedge past the profile (skin of its side, inked on its outer edge), a nostril wing
      const nt = 0.94 + 0.34 * n, NS = sl > 0 ? SKS : SK, nose = U(0.8, -0.16, 0.86, -0.02, nt - 0.04, 0.22, nt, 0.3, nt - 0.08, 0.36, 0.84, 0.38, 0.72, 0.36, 0.7, 0.0);
      p += F(nose, NS) + L(U(0.84, -0.12, 0.9, 0.02, nt - 0.03, 0.22, nt, 0.3, nt - 0.1, 0.37, 0.8, 0.38), { w: CW, seed: sk + 46, taper: 0.15 });
      p += L(U(0.8, 0.3, 0.86, 0.24, 0.9, 0.31, 0.84, 0.36), { w: 0.6 * CW, seed: sk + 47, taper: 0.3 });
    } else p += FN(U(0.86, 0.12, 0.78 + 0.3 * n, 0.3, 0.84, 0.36), { op: 0.6 });
    p += L(pp((young ? 0.45 : 0.4) * hw, my + 0.01 * hh, (young ? 0.75 : 0.8) * hw, my), { w: (young ? 0.75 : 0.85) * CW, seed: sk + 50 });
    if (mouthKind === "part") p += F(ell(0.66 * hw, my + 0.035 * hh, 0.08 * hw, 0.022 * hh, 8), PAL.mouth);
    if (spec.mous === "walrus") p += S(U(0.5, 0.48, 0.92, 0.5, 0.86, 0.86, 0.62, 0.7, 0.42, 0.62), T.C(GREY), { seed: sk + 93 });
    if (spec.mous === "police") p += ink(U(0.5, 0.5, 0.72, 0.52, 0.9, 0.46), { col: INK, w: W(0.16 * hw), seed: sk + 94, taper: 0.45 });
    if (spec.beard) p += S(U(-0.5, 0.2, -0.1, 0.62, 0.5, 0.66, 0.86, 0.58, 0.8, 1.0, 0.3, 1.22, -0.35, 1.0), T.C(spec.beard), { seed: sk + 95 });
    if (spec.stubble) p += dots(-0.4 * hw, 0.5 * hh, 1.1 * hw, 0.45 * hh, 18, { seed: sk + 96, col: T.C(GREYT), r0: Math.max(1, 0.012 * hw) });
    if (HP.ears == null && !HT?.earsHidden) p += earAt(-0.15 * hw, 0.05 * hh, SK, -1);
    p += HP.sideFront + (HT ? HT.side : "");
    if (spec.pencil) p += tube(U(-0.3, -0.25, -0.05, -0.05), [0.07 * hw, 0.07 * hw], T.C(PAL.gold), { col: INK, w: W(IW * 0.8), seed: sk + 97 });
    return f < 0 ? `<g transform="scale(-1,1)">${p}</g>` : p;
  }

  // ---- front and 3/4
  const xs = q ? f * 0.18 * hw : 0;
  s += HP.behind;
  const ears = HP.ears ?? [-1, 1];
  if (!HT?.earsHidden) for (const sdx of ears) { if (q && sdx === f) continue; s += earAt(sdx * spec.ear[2] * hw, spec.ear[3] * hh, sdx === sd ? SKS : SK, sdx); }
  const jb = jitter(base, sk, jit), bd = smooth(jb, true), cid = `ahc${sk}_${Math.round(HD)}_${v}${f}_${sd}`;
  s += shape(jb, SK, { line: false });
  const w0 = q && sd === f ? 0.5 : 0.58;   // the inner edge of the curved shade: 0.42-0.5 hw in from the far edge (21-25 % of the face width)
  const shd = U(sd * 0.42, -1.2, sd * 1.4, -1.05, sd * 1.45, 0.7, sd * 0.7, 1.3, sd * 0.2, 1.25, sd * 0.34, 0.98, sd * (w0 - 0.06), 0.72, sd * w0, 0.3, sd * (w0 - 0.02), -0.12, sd * (w0 - 0.08), -0.58, sd * 0.36, -0.98);
  s += `<clipPath id="${cid}"><path d="${pathD(bd)}"/></clipPath><g clip-path="url(#${cid})">${F(shd, SKS)}${lit > 0 ? F(U(-0.7, 0.35, 0, 0.25, 0.7, 0.35, 0.4, 0.95, -0.4, 0.95), mix(SK, "#fff4cf", 0.35 * lit)) : ""}</g>`;
  if (young) s += (q ? [[xs - f * 0.6 * hw, 1], [xs + f * 0.46 * hw, 0.8]] : [[-0.58 * hw, 1], [0.58 * hw, 1]]).map(([x, w]) => F(ell(x, 0.34 * hh, 0.2 * hw * w, 0.12 * hh, 10), CHK, 0.7)).join("");
  if (spec.freckles && HD >= 300) { const fr = [[0.16, 0.18], [0.24, 0.24], [0.3, 0.16], [0.21, 0.3], [0.34, 0.27]]; for (const sdx of [-1, 1]) for (const [x, y] of fr) s += `<circle cx="${nn(xs + sdx * x * hw)}" cy="${nn(y * hh + nod)}" r="${nn(0.018 * hw)}" fill="${PAL.rust}" opacity="0.6"/>`; }
  if (bags >= 3) s += FN(U(-0.3, -0.5, 0, -0.54, 0.3, -0.5).map(([x, y]) => [x + xs, y + nod]), { seed: sk + 86 });
  if (bags >= 2) for (const sdx of [-1, 1]) s += FN([[xs + sdx * 0.2 * hw, 0.32 * hh + nod], [xs + sdx * 0.34 * hw, 0.5 * hh + nod], [xs + sdx * 0.32 * hw, 0.64 * hh + nod]], { seed: sk + 87 + sdx });
  if (spec.stubble) s += dots(-0.75 * hw + xs, 0.55 * hh, 1.5 * hw, 0.4 * hh, 26, { seed: sk + 96, col: T.C(GREYT), r0: Math.max(1, 0.012 * hw) });
  if (spec.beard) s += S(U(-0.95, 0.25, -0.5, 0.55, 0, 0.5, 0.5, 0.55, 0.95, 0.25, 0.75, 1.0, 0, 1.22, -0.75, 1.0).map(([x, y]) => [x + xs * 0.5, y]), T.C(spec.beard), { seed: sk + 95 });
  let ff = "";
  if (q) {
    const nearX = xs - f * ex0, farX = xs + f * 0.24 * hw;
    ff += eyeAt(nearX, eyY, er0, -f) + eyeAt(farX, eyY, er0 * 0.85, f, true) + ageAt(nearX, eyY, er0, -f) + ageAt(farX, eyY, er0 * 0.85, f) + browAt(nearX, eyY, er0, -f) + browAt(farX, eyY, er0 * 0.85, f, 0.85);
    ff += mouthAt(xs + f * 0.04 * hw, 0.22 * hw) + moustache(xs + f * 0.06 * hw) + noseAt(f * 0.3 * hw, f);
  } else {
    for (const sdx of [-1, 1]) ff += eyeAt(sdx * ex0 + look[0] * 0.02 * hw, eyY, er0, sdx) + ageAt(sdx * ex0, eyY, er0, sdx) + browAt(sdx * ex0, eyY, er0, sdx);
    ff += mouthAt(cx * hw, 0.26 * hw) + moustache(0) + noseAt(0);
  }
  if (spec.beard) ff += L(pp(xs - 0.24 * hw, my + 0.04 * hh, xs, my + 0.02 * hh, xs + 0.24 * hw, my + 0.05 * hh), { col: T.C(PAL.cream), w: IW, seed: sk + 98 });
  if (spec.glasses) for (const sdx of [-1, 1]) { const gx = q ? (sdx === -f ? xs - f * ex0 : xs + f * 0.24 * hw) : sdx * ex0, r = 1.55 * er0 * (q && sdx === f ? 0.85 : 1); ff += ink(ell(gx, eyY, r, r * 0.92, 14), { closed: true, col: INK, w: W(IW * 0.9), seed: sk + 99 + sdx }); }
  if (spec.glasses) ff += L(pp(xs - 0.18 * hw, eyY - 0.02 * hh, xs, eyY - 0.06 * hh, xs + 0.18 * hw, eyY - 0.02 * hh), { w: IW * 0.8, seed: sk + 100 });
  s += ff + ink(bd, { closed: true, raw: true, col: INK, w: W(CW), seed: sk });
  const hx = q ? `<g transform="translate(${nn(xs * 0.35)},0)">` : "<g>";
  s += hx + HP.front + (HT ? HT.front : "") + "</g>";
  if (spec.pencil && !q) s += tube(U(0.88, -0.42, 1.12, -0.05), [0.08 * hw, 0.07 * hw], T.C(PAL.gold), { col: INK, w: W(IW * 0.8), seed: sk + 97 });
  return s;
}

// ================================================================ the torso outline as body.mjs draws it (copy of the people lib's torsoGeom)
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
  const Tp = (s, v) => lp(edge(hl, wl, sl, v), edge(hr, wr, sr, v), (s + 1) / 2);
  const a = P.sw + 0.12, sc = clamp(sY * (P.torsoDepth / 2) / ex(a, P.torsoDepth / 2), -0.85, 0.85), fs = Math.max(0.25, Math.abs(cY) * a / ex(a, P.torsoDepth / 2));
  return { pts, Tp, Ht, vw, sY, cY, sc, fs, pel, che, u1, u2, k, P };
}

// ================================================================ garment detail (spec 2.3, 7): { clip (inside the torso outline), free (outside it) }
function garment(spec, B, c, G, o, T) {
  const { k, J, HD, P } = c, { Tp, Ht, cY, sc, fs } = G, CW = clamp(0.023 * HD, 3, 12), IW = 0.6 * CW, tex = HD >= 160, sd = o.shadeSide ?? 1, sk = spec.seed + 300;
  const front = cY > 0.2, back = cY < -0.2, fx = (s) => sc + s * fs, bx = (s) => -sc + s * fs, V = (u) => u / Ht;
  const S = (pts, fill, w = CW, seed = sk) => shape(pts, fill, { col: INK, w: W(w), seed });
  const F = fillOnly;
  const Lc = (pts, col = INK, w = IW, seed = sk + 1) => ink(pts, { col, w: W(w), seed, taper: 0.25 });
  const TOP = T.C(B.top), TOPS = dk(TOP), st = mix(TOP, "#ffffff", 0.35), inner = lum(TOP) < lum("#40384a") ? "#0c0607" : RED;
  const FN = (pts, seed = sk + 2, op = 0.75) => ink(pts, { col: inner, w: W(IW), seed, taper: 0.3, op });
  const gap = 13 * HD / 240, dl = 6 * HD / 240;
  const row = (pts, col, seed) => (tex ? dashRow(pts, { seed, gap, len: dl, col, tw: W(IW * 0.75), op: 0.8, ang: 0.15 }) : "");
  const btn = (p, r, col, seed) => shape(ell(p[0], p[1], r, r, 8), col, { col: INK, w: W(IW * 0.8), seed }) + (tex ? `<circle cx="${nn(p[0] - 0.3 * r)}" cy="${nn(p[1])}" r="${nn(0.16 * r)}" fill="${INK}"/><circle cx="${nn(p[0] + 0.3 * r)}" cy="${nn(p[1])}" r="${nn(0.16 * r)}" fill="${INK}"/>` : "");
  let clip = "", free = "";
  // the cel shade: the far 35 % of the torso (spec 2.2), + 5-7 ticks on it
  { const s0 = 0.3, pts = sd > 0 ? [Tp(s0, -0.4), Tp(1.3, -0.4), Tp(1.3, 1.25), Tp(s0, 1.25)] : [Tp(-1.3, -0.4), Tp(-s0, -0.4), Tp(-s0, 1.25), Tp(-1.3, 1.25)];
    clip += F(pts, TOPS); if (tex) { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); clip += ticks(Math.min(...xs), Math.min(...ys) + 0.2 * (Math.max(...ys) - Math.min(...ys)), Math.max(...xs) - Math.min(...xs), 0.6 * (Math.max(...ys) - Math.min(...ys)), 6, { seed: sk + 3, len: 0.06 * HD, ang: Math.PI / 2, angVar: 0.3, col: inner, tw: W(IW * 0.8), op: 0.6 }); } }
  // side seams, hem row, waist folds
  if (tex) clip += row([Tp(-0.9, 0.05), Tp(-0.92, 0.5), Tp(-0.86, 0.92)], st, sk + 30) + row([Tp(0.9, 0.05), Tp(0.92, 0.5), Tp(0.86, 0.92)], st, sk + 31) + row([Tp(-1.0, 0.06), Tp(0, 0.05), Tp(1.0, 0.06)], st, sk + 32);
  if (tex) for (const s of [-1, 1]) clip += FN([Tp(s * 0.62, G.vw + 0.06), Tp(s * 0.5, G.vw), Tp(s * 0.58, G.vw - 0.08)], sk + 40 + s) + FN([Tp(s * 0.72, G.vw - 0.02), Tp(s * 0.62, G.vw - 0.1)], sk + 42 + s);
  if (B.knit && tex) for (let r = 0; r < 7; r++) { const v = 0.15 + r * 0.11; clip += dashRow([Tp(-0.85, v), Tp(0, v + 0.01), Tp(0.85, v)], { seed: sk + 110 + r, gap: 0.09 * k, len: 0.07 * k, ang: r % 2 ? 0.6 : -0.6, col: dk(TOP, 0.35), tw: W(IW * 0.7), op: 0.6 }); }
  if (B.knit) clip += F([Tp(-1.2, 0.12), Tp(1.2, 0.12), Tp(1.2, -0.3), Tp(-1.2, -0.3)], dk(TOP, 0.15)) + Lc([Tp(-1.1, 0.12), Tp(0, 0.11), Tp(1.1, 0.12)], INK, IW, sk + 112);   // ribbed hem band
  if (B.shoulderPatch) { const c0 = Tp(sd > 0 ? -0.55 : 0.55, 0.84), r = 0.2 * k, pts = [[c0[0] - r, c0[1] - r * 0.9], [c0[0] + r, c0[1] - r], [c0[0] + r * 0.9, c0[1] + r], [c0[0] - r, c0[1] + r * 0.9]]; clip += S(pts, T.C(B.shoulderPatch), IW, sk + 120) + (tex ? dashRow([...pts, pts[0]], { seed: sk + 121, gap: 0.06 * k, len: 0.04 * k, col: T.C(PAL.cream), tw: W(IW * 0.6), op: 0.85 }) : ""); }
  if (front) {
    const op0 = fx(0);
    if (B.zip) { clip += Lc([Tp(op0, 0.95), Tp(op0, 0.02)], T.C("#b9b2a6"), IW * 1.1, sk + 50); for (const s of [-1, 1]) clip += S([Tp(fx(s * 0.06), 1.02), Tp(fx(s * 0.5), 0.99), Tp(fx(s * 0.28), 0.8)], TOP, IW, sk + 51 + s); clip += F([Tp(fx(-0.06), 1.0), Tp(fx(0.06), 1.0), Tp(fx(0), 0.9)], T.C(B.shirt)); }
    if (B.collar === "suit") {   // shirt V + lapels (+ tie)
      clip += S([Tp(fx(-0.3), 1.04), Tp(fx(0.3), 1.04), Tp(fx(0.04), 0.5), Tp(fx(-0.04), 0.5)], T.C(B.shirt), IW, sk + 52);
      if (B.tie) clip += S([Tp(fx(-0.05), 0.98), Tp(fx(0.05), 0.98), Tp(fx(0.07), 0.6), Tp(fx(0), 0.52), Tp(fx(-0.07), 0.6)], T.C(B.tie), IW, sk + 53);
      for (const s of [-1, 1]) clip += S([Tp(fx(s * 0.32), 1.02), Tp(fx(s * 0.5), 0.96), Tp(fx(s * 0.26), 0.8), Tp(fx(s * 0.06), 0.5)], TOP, IW, sk + 54 + s);
      clip += Lc([Tp(fx(0.03), 0.5), Tp(fx(0.04), 0.0)], INK, IW, sk + 56);
    } else if (B.collar === "fall" || B.collar === "stand") {
      clip += Lc([Tp(op0, 0.97), Tp(op0, 0.0)], INK, IW, sk + 57);
      if (B.collar === "fall") for (const s of [-1, 1]) clip += S([Tp(fx(s * 0.04), 1.03), Tp(fx(s * 0.55), 0.99), Tp(fx(s * 0.3), 0.8)], TOP, IW, sk + 58 + s);
      else clip += S([Tp(fx(-0.4), 1.04), Tp(fx(0.4), 1.04), Tp(fx(0.36), 0.92), Tp(fx(-0.36), 0.92)], TOP, IW, sk + 58);
    } else if (B.collar === "shirt") {
      clip += Lc([Tp(op0, 0.97), Tp(op0, 0.0)], INK, IW, sk + 57);
      for (const s of [-1, 1]) clip += S([Tp(fx(s * 0.03), 1.02), Tp(fx(s * 0.38), 0.99), Tp(fx(s * 0.18), 0.84)], B.zip ? T.C(B.shirt) : TOP, IW, sk + 58 + s);
    } else if (B.collar === "round") clip += Lc([Tp(fx(-0.36), 1.02), Tp(fx(0), 0.9), Tp(fx(0.36), 1.02)], INK, IW, sk + 57);
    if (B.cardigan) { for (const s of [-1, 1]) clip += S([Tp(fx(s * 0.12), 1.04), Tp(s > 0 ? 1.3 : -1.3, 1.04), Tp(s > 0 ? 1.3 : -1.3, -0.4), Tp(fx(s * 0.2), -0.4), Tp(fx(s * 0.16), 0.6)], T.C(B.cardigan), IW, sk + 62 + s); clip += row([Tp(fx(0.14), 0.95), Tp(fx(0.2), 0.0)], mix(T.C(B.cardigan), "#ffffff", 0.35), sk + 64); }
    const nb = B.buttons ?? 0;
    for (let i = 0; i < nb; i++) { const v = (B.collar === "suit" ? 0.42 : 0.86) - i * (B.collar === "suit" ? 0.18 : 0.22); clip += btn(Tp(fx(B.cardigan ? 0.17 : 0.07), v), 0.05 * k, T.C(B.btnCol ?? WHITE), sk + 70 + i) + (tex ? FN([Tp(fx(-0.04), v), Tp(fx(-0.12), v - 0.01)], sk + 74 + i, 0.6) : ""); }
    if (B.pockets === "patch3" || B.pockets === "patch2") {
      const pk = (s, v, w, h, seed) => { const a = Tp(fx(s - w), v), b = Tp(fx(s + w), v), c2 = Tp(fx(s + w), v - h), d = Tp(fx(s - w), v - h); return S([a, b, c2, d], TOP, IW, seed) + row([d, a, b, c2], st, seed + 1); };
      if (B.pockets === "patch3") clip += pk(-0.5, 0.82, 0.2, 0.17, sk + 80);
      clip += pk(-0.52, 0.3, 0.26, 0.24, sk + 82) + pk(0.52, 0.3, 0.26, 0.24, sk + 84);
      if (B.rule) clip += S([Tp(fx(-0.62), 0.92), Tp(fx(-0.5), 0.93), Tp(fx(-0.5), 0.78), Tp(fx(-0.62), 0.78)], T.C("#e3aa3c"), IW, sk + 86) + FN([Tp(fx(-0.62), 0.88), Tp(fx(-0.5), 0.88)], sk + 87);   // the yellow folding rule (blank) in the breast pocket
    }
    if (B.pockets === "flap2") for (const s of [-1, 1]) { const a = Tp(fx(s * 0.5 - 0.18), 0.78), b = Tp(fx(s * 0.5 + 0.18), 0.78); clip += S([a, b, Tp(fx(s * 0.5 + 0.16), 0.68), Tp(fx(s * 0.5), 0.64), Tp(fx(s * 0.5 - 0.16), 0.68)], TOP, IW, sk + 88 + s) + btn(Tp(fx(s * 0.5), 0.69), 0.03 * k, T.C(B.btnCol ?? WHITE), sk + 90 + s); }
    if (B.braces) for (const s of [-1, 1]) clip += S([Tp(fx(s * 0.42), 1.05), Tp(fx(s * 0.56), 1.05), Tp(fx(s * 0.38), -0.2), Tp(fx(s * 0.26), -0.2)], T.C(B.braces), IW, sk + 92 + s);
  } else if (back) {
    clip += Lc([Tp(bx(0), 0.95), Tp(bx(0), 0.05)], inner, IW, sk + 94);   // the back seam
    if (B.collar === "fall" || B.collar === "suit" || B.collar === "stand") clip += S([Tp(bx(-0.5), 1.04), Tp(bx(0.5), 1.04), Tp(bx(0.42), 0.92), Tp(bx(-0.42), 0.92)], TOP, IW, sk + 95);
    if (B.braces) clip += S([Tp(bx(-0.4), 1.05), Tp(bx(-0.28), 1.05), Tp(bx(0.06), 0.55), Tp(bx(-0.06), 0.55)], T.C(B.braces), IW, sk + 96) + S([Tp(bx(0.4), 1.05), Tp(bx(0.28), 1.05), Tp(bx(-0.06), 0.55), Tp(bx(0.06), 0.55)], T.C(B.braces), IW, sk + 97) + S([Tp(bx(-0.06), 0.55), Tp(bx(0.06), 0.55), Tp(bx(0.05), -0.2), Tp(bx(-0.05), -0.2)], T.C(B.braces), IW, sk + 98);
  }
  if (B.belt) clip += S([Tp(-1.3, V(0.42)), Tp(1.3, V(0.42)), Tp(1.3, V(0.22)), Tp(-1.3, V(0.22))], T.C(B.belt), IW, sk + 100) + (front ? S([Tp(fx(-0.1), V(0.45)), Tp(fx(0.1), V(0.45)), Tp(fx(0.1), V(0.19)), Tp(fx(-0.1), V(0.19))], T.C("#b9b2a6"), IW * 0.8, sk + 101) : "");
  if (B.bag && Math.abs(G.sY) < 0.8) {   // the carpenter's tool bag: strap from the near shoulder across, the bag at the far hip (outside the outline); its corner patched darker
    const s = front ? -1 : 1, a = Tp(s * 0.62, 1.02), b = Tp(-s * 0.95, 0.12);
    clip += S([a, [a[0] + 0.1 * k * -s, a[1]], [b[0] + 0.1 * k * -s, b[1]], b], T.C("#6b5a3e"), IW, sk + 102);
    const bc = at2(Tp(-s * 1.05, 0.02), [-s, 0], 0.25 * k), BG = T.C(B.bag), bw = 0.62 * k, bh = 0.55 * k, bp = [[bc[0] - bw / 2, bc[1] - bh / 2], [bc[0] + bw / 2, bc[1] - bh / 2], [bc[0] + bw / 2 * 1.05, bc[1] + bh / 2], [bc[0] - bw / 2 * 1.05, bc[1] + bh / 2]];
    free += S(bp, BG, CW, sk + 103) + F([[bc[0] + s * bw * 0.1, bc[1] - bh / 2], [bc[0] + s * bw / 2, bc[1] - bh / 2], [bc[0] + s * bw / 2 * 1.05, bc[1] + bh / 2], [bc[0] + s * bw * 0.25, bc[1] + bh / 2]], dk(BG)) + S([[bc[0] - bw / 2, bc[1] - bh / 2], [bc[0] + bw / 2, bc[1] - bh / 2], [bc[0] + bw / 2, bc[1] - bh * 0.15], [bc[0] - bw / 2, bc[1] - bh * 0.15]], dk(BG, 0.12), IW, sk + 104);
    const pc = [bc[0] - s * bw * 0.32, bc[1] + bh * 0.28], pr = 0.12 * k; free += S([[pc[0] - pr, pc[1] - pr], [pc[0] + pr, pc[1] - pr], [pc[0] + pr, pc[1] + pr], [pc[0] - pr, pc[1] + pr]], dk(BG, 0.3), IW, sk + 105) + (tex ? row([[pc[0] - pr, pc[1] - pr], [pc[0] + pr, pc[1] - pr], [pc[0] + pr, pc[1] + pr]], T.C(PAL.cream), sk + 106) : "");
  }
  if (B.elbowPatch) for (const S_ of ["L", "R"]) { const e = J["elbow" + S_]; free += S(ell(e[0], e[1], 0.17 * k, 0.13 * k, 8), T.C(B.elbowPatch), IW, sk + 107) + (tex ? dashRow(ell(e[0], e[1], 0.15 * k, 0.11 * k, 10), { seed: sk + 108, gap: 0.05 * k, len: 0.03 * k, col: T.C(PAL.cream), tw: W(IW * 0.6), op: 0.8 }) : ""); }
  if (B.neckGap && front) { const nc = lp(Tp(fx(-0.2), 1.04), Tp(fx(0.2), 1.04), 0.5); free += F(ell(nc[0], nc[1] - 0.02 * k, 0.24 * k, 0.06 * k, 10), dk(T.S(B.skin), 0.25)); }   // the suit a little too big at the collar: a 0.06 u gap round the neck
  // the far leg's shade (front-ish views)
  if (Math.abs(G.sY) <= 0.5 && B.bot.kind !== "skirt") {
    const S_ = ["L", "R"].sort((a, b) => sd * (J["hip" + b][0] - J["hip" + a][0]))[0], hp = J["hip" + S_], kn = J["knee" + S_], an = J["ankle" + S_], lw = P.legW * k, legC = T.C(B.bot.kind === "trousers" ? B.bot.col : B.bot.legCol ?? B.bot.col);
    free += tube([lp(hp, kn, B.bot.kind === "coat" ? 0.75 : 0.3), kn, an], [lw * 0.82 - CW, lw * 0.78 - CW, lw * 0.53 - CW], dk(legC), { line: false });
  }
  return { clip, free };
}

// cast fix c1 #3: the far arm whole in shade, the same hue darker (as the teens' highLayer): an inset fill over the far sleeve (and the bare
// forearm in skin shade), drawn just over that arm's own depth so it never paints over the near arm. Front-ish views: the arm on the shade side;
// side views (|sin yaw| >= 0.8): the arm further from the camera.
function farArm(c, B, o, T) {
  const { J, k, HD, P, yaw } = c, CW = clamp(0.023 * HD, 3, 12), sd = o.shadeSide ?? 1, aw = P.armW * k, sleeve = B.sleeve ?? 1;
  const armDepth = (S) => (J["shoulder" + S][2] + J["elbow" + S][2] + J["wrist" + S][2]) / 3 + 0.35;
  const side = Math.abs(Math.sin((yaw ?? 0) * D2R)) >= 0.8;
  const S = side ? (armDepth("L") <= armDepth("R") ? "L" : "R") : (sd * (J.shoulderL[0] - J.shoulderR[0]) > 0 ? "L" : "R");
  const sh = J["shoulder" + S], el = J["elbow" + S], wr = J["wrist" + S], l1 = d2(sh, el), l2 = d2(el, wr), tot = l1 + l2 || 1;
  if (tot < 2) return "";
  const at = (u) => { const L_ = u * tot; return L_ <= l1 ? lp(sh, el, L_ / (l1 || 1)) : lp(el, wr, (L_ - l1) / (l2 || 1)); };
  const wid = (u) => { const e = l1 / tot; return u <= e ? aw * (1 - 0.15 * u / e) : aw * (0.85 - 0.15 * (u - e) / (1 - e)); };
  const inset = CW * 1.1, e = l1 / tot, run = (u0, u1, col) => {
    const us = [u0, (u0 + Math.min(u1, e)) / 2, e, (e + u1) / 2, u1].filter((u, i, a) => u >= u0 && u <= u1 && (i === 0 || u - a[i - 1] > 0.01));
    return us.length < 2 ? "" : tube(us.map(at), us.map((u) => Math.max(1, wid(u) - inset)), col, { line: false });
  };
  let s = run(0.06, Math.min(0.97, sleeve), dk(T.C(B.top)));
  if (sleeve < 0.97) s += run(sleeve + 0.04, 0.97, dk(T.S(B.skin), 0.2));
  return s ? { depth: armDepth(S) + 0.001, svg: s } : "";
}
// ================================================================ the skin + character
export function castMember(id, o = {}) {
  const spec = CAST[id]; if (!spec) throw new Error(`crime-bodom-hk-cast: unknown cast member ${id}`);
  const T = toner(o.light), B = BODY[id](o), SKC = T.S(B.skin);
  const shoeCol = T.C(B.shoe[0]);
  const skin = {
    skinCol: SKC, top: { col: T.C(B.top), sleeve: B.sleeve ?? 1 }, shoe: { col: shoeCol, kind: B.shoe[1] },
    bottom: B.bot.kind === "trousers" ? { kind: "trousers", col: T.C(B.bot.col) } : { ...B.bot, col: T.C(B.bot.col), legCol: B.bot.legCol ? T.C(B.bot.legCol) : B.socks ? T.C(B.socks) : SKC },
    over: (c) => {
      const G = torsoGeom(c), g = garment(spec, B, c, G, o, T), cid = `hkc${hashStr(c.owner)}_${Math.round(G.pel[0])}_${Math.round(G.pel[1])}`;
      const outline = ink(smooth(G.pts, true), { seed: 100 + hashStr(c.owner) + 22, closed: true, raw: true });
      return `<clipPath id="${cid}"><path d="${pathD(smooth(G.pts, true))}"/></clipPath><g clip-path="url(#${cid})">${g.clip}</g>${outline}${g.free}`;
    },
    foot: (f) => {   // HK shoe details: a sole line, Nils 62's knotted LEFT lace (spec 7.8 detail 1)
      if (Math.abs(f.view) < 0.75) return "";
      const fw = upv(f.heel, f.toe), r0 = rightOf(fw), up = r0[1] < 0 ? r0 : [-r0[0], -r0[1]], L_ = d2(f.heel, f.toe), Fk = f.k;
      let s = ink([at2(f.heel, up, 0.06 * Fk), at2(f.toe, up, 0.06 * Fk)], { col: dk(shoeCol, 0.5), w: W(0.06 * Fk), seed: spec.seed + 400, taper: 0.1, op: 0.8 });
      if (B.knot && f.S === "L") { const kp = at2(lp(f.heel, f.toe, 0.62), up, 0.32 * L_); s += shape(ell(kp[0], kp[1], 0.07 * Fk, 0.05 * Fk, 6), T.C("#3a3438"), { col: INK, w: W(2), seed: spec.seed + 401 }) + ink([kp, at2(kp, [fw[0] * 0.6 + up[0] * -0.8, fw[1] * 0.6 + up[1] * -0.8], 0.16 * Fk)], { col: T.C("#3a3438"), w: W(0.035 * Fk), seed: spec.seed + 402 }); }
      return s;
    },
    back: (c) => farArm(c, B, o, T),
    head: (ctx) => {
      const nm = typeof ctx.expr === "string" && CFACES[ctx.expr] ? ctx.expr : null, face = nm ?? o.face ?? "rest";
      const baseE = typeof face === "object" ? face : (spec.young && face === "rest" ? boyRest : CFACES[face] ?? CFACES.rest);
      const e = { ...baseE, ...(face === "rest" && spec.restBrow != null ? { brow: spec.restBrow } : {}), ...(o.e ?? {}) };
      if ((ctx.blink ?? 0) >= 0.5) e.blink = 1;
      const svg = adultHead(spec, e, viewOf(ctx.yaw), { ...o, HD: ctx.k, nod: ctx.nod });
      return `<g transform="translate(${nn(ctx.x)},${nn(ctx.y)}) rotate(${nn(ctx.tilt ?? 0)})">${svg}</g>`;
    },
  };
  return { name: o.owner ?? id, prop: spec.set, skin, look: "oldcel" };
}
const withFeetKind = (pose) => { const p = { ...pose, feet: { ...pose.feet } }; for (const S of ["L", "R"]) if (p.feet[S]) p.feet[S] = { kind: "hk", ...p.feet[S] }; return p; };
export function drawCast(id, pose, at, o = {}) {
  const ch = castMember(id, { ...o, owner: at.owner ?? o.owner ?? id }), HD = (propOf(ch.prop).headK ?? 1) * at.k, K = clamp(0.023 * HD, 3, 12) / 4.2;
  let p = withFeetKind(pose); if (typeof o.face === "string" && CFACES[o.face] && !CFACES[pose.expr]) p.expr = o.face;
  if (o.ink !== false) { setInk(K); INKK = K; }
  try {
    let s = drawFigure(ch, p, { ...at, owner: at.owner ?? id });
    if (id === "nils62" && o.outfit === "cuffed" && o.cuffs !== false) { const { Jp } = joints(ch, p, { ...at, owner: at.owner ?? id }); s += cuffsSvg(Jp.wristL, Jp.wristR, at.k); }
    return s;
  } finally { if (o.ink !== false) { setInk(1); INKK = 1; } }
}
export function castHead(id, face = "rest", o = {}) {
  const spec = CAST[id], HD = o.HD ?? 300, K = clamp(0.023 * HD, 3, 12) / 4.2, e = { ...(typeof face === "object" ? face : CFACES[face] ?? CFACES.rest), ...(o.e ?? {}) };
  setInk(K); INKK = K;
  try { return adultHead(spec, e, viewOf(o.yaw ?? 0), { ...o, HD }); } finally { setInk(1); INKK = 1; }
}

// ================================================================ held props + details (origin = the grip point)
// Nils 62's handcuffs (30): steel rings 0.3 u round each wrist, 2 links between
export function cuffsSvg(wL, wR, k) {
  const r = 0.15 * k, ST = "#aeb4b8", STS = "#7c8388", w = Math.max(2, 0.05 * k);
  let s = "";
  for (const wq of [wL, wR]) s += `<ellipse cx="${nn(wq[0])}" cy="${nn(wq[1])}" rx="${nn(r)}" ry="${nn(r * 0.55)}" fill="none" stroke="${INK}" stroke-width="${nn(w + 3)}"/><ellipse cx="${nn(wq[0])}" cy="${nn(wq[1])}" rx="${nn(r)}" ry="${nn(r * 0.55)}" fill="none" stroke="${ST}" stroke-width="${nn(w)}"/>` + `<path d="M${nn(wq[0] + 0.3 * r)},${nn(wq[1] + 0.5 * r)}a${nn(r)},${nn(r * 0.55)} 0 0 1 ${nn(0.6 * r)},-${nn(0.6 * r)}" fill="none" stroke="${STS}" stroke-width="${nn(w * 0.6)}"/>`;
  const a = [wL[0], wL[1] + 0.5 * r], b = [wR[0], wR[1] + 0.5 * r];
  for (const u of [0.35, 0.65]) { const c = lp(a, b, u); s += `<ellipse cx="${nn(c[0])}" cy="${nn(c[1])}" rx="${nn(0.35 * r)}" ry="${nn(0.22 * r)}" fill="none" stroke="${INK}" stroke-width="${nn(w * 0.8 + 2)}"/><ellipse cx="${nn(c[0])}" cy="${nn(c[1])}" rx="${nn(0.35 * r)}" ry="${nn(0.22 * r)}" fill="none" stroke="${ST}" stroke-width="${nn(w * 0.8)}"/>`; }
  return s;
}
// a searcher's stick (25): grip at 0,0, the stick runs down to the ground lenPx (o.ang deg from straight down, + = tip to screen right)
export function stickSvg(lenPx, o = {}) {
  const a = (o.ang ?? 10) * D2R, w = o.w ?? Math.max(6, lenPx * 0.022), top = [-Math.sin(a) * 0.12 * lenPx, -Math.cos(a) * 0.12 * lenPx], tip = [Math.sin(a) * lenPx, Math.cos(a) * lenPx];
  return tube([top, lp(top, tip, 0.5), tip], [w, w * 0.9, w * 0.7], o.col ?? "#7a5a3a", { col: INK, w: 3, seed: o.seed ?? 8100 }) + ticks(Math.min(top[0], tip[0]), top[1], Math.abs(tip[0] - top[0]) + w, lenPx, 6, { seed: 8101, len: w, ang: a + Math.PI / 2, angVar: 0.2, col: "#4d3420", tw: 1.6, op: 0.6 });
}
// P1's notebook with a rubber band (grip at its lower left corner), the pencil on a string
export function notebookSvg(k) {
  const w = 0.55 * k, h = 0.75 * k;
  return shape(pp(0, 0, w, 0, w, -h, 0, -h), "#2e2a28", { col: INK, w: 3, seed: 8110 }) + shape(pp(0.08 * k, -0.06 * k, w - 0.04 * k, -0.06 * k, w - 0.04 * k, -h + 0.05 * k, 0.08 * k, -h + 0.05 * k), "#e8e0cc", { line: false })
    + `<line x1="${nn(w * 0.7)}" y1="${nn(-h - 2)}" x2="${nn(w * 0.7)}" y2="2" stroke="#8a3a2a" stroke-width="${nn(Math.max(2, 0.03 * k))}"/>` + ink([[w, -h * 0.5], [w + 0.12 * k, -h * 0.2], [w + 0.08 * k, 0.15 * k]], { col: "#5e5868", w: 2, seed: 8111 }) + tube([[w + 0.04 * k, 0.12 * k], [w + 0.14 * k, 0.4 * k]], [0.05 * k, 0.04 * k], PAL.gold, { col: INK, w: 2, seed: 8112 });
}
// the dress woman's handbag, hung from its handle (grip at 0,0)
export function handbagSvg(k) {
  const w = 0.7 * k, h = 0.5 * k, hd = 0.28 * k;
  return ink([[-0.2 * k, hd], [-0.12 * k, 0], [0.12 * k, 0], [0.2 * k, hd]], { col: "#2a1d1a", w: Math.max(3, 0.05 * k), seed: 8120 }) + shape(pp(-w / 2, hd, w / 2, hd, w / 2 * 1.08, hd + h, -w / 2 * 1.08, hd + h), "#3a3036", { col: INK, w: 3, seed: 8121 }) + shape(ell(0, hd + 0.08 * k, 0.05 * k, 0.04 * k, 6), PAL.gold, { col: INK, w: 2, seed: 8122 });
}
// the boys' binoculars from pose.binoc (lieProne), offset by off (the drawn hand's grip vs the projected one): barrels + the man's strap knotted short
export function binocSvg(B, at, project, off = [0, 0], o = {}) {
  const Y = at.yaw ?? 0, q = (p) => { const r = project(p, at, Y); return [r[0] + off[0], r[1] + off[1]]; }, k = at.k, half = 0.5 * B.len, add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, s) => a.map((v) => v * s);
  const depth = (p) => project(p, at, Y)[2], order = depth(B.grips.L) < depth(B.grips.R) ? ["L", "R"] : ["R", "L"];
  const seg = (a, b, w, col) => `<line x1="${nn(a[0])}" y1="${nn(a[1])}" x2="${nn(b[0])}" y2="${nn(b[1])}" stroke="${col}" stroke-width="${nn(w)}" stroke-linecap="round"/>`;
  let s = "";
  const gL = q(B.grips.L), gR = q(B.grips.R), lo = [(gL[0] + gR[0]) / 2, Math.max(gL[1], gR[1]) + 0.45 * k];
  s += ink([gL, [lo[0] - 0.12 * k, lo[1]], [lo[0], lo[1] + 0.05 * k], [lo[0] + 0.12 * k, lo[1]], gR], { col: "#3a2a20", w: Math.max(3, 0.05 * k), seed: 8130 }) + shape(ell(lo[0], lo[1] + 0.04 * k, 0.07 * k, 0.05 * k, 6), "#3a2a20", { col: INK, w: 2, seed: 8131 }) + ink([[lo[0], lo[1] + 0.06 * k], [lo[0] + 0.05 * k, lo[1] + 0.2 * k]], { col: "#3a2a20", w: Math.max(2, 0.035 * k), seed: 8132 });   // the strap, knotted shorter (a man's strap on a boy)
  for (const S of order) { const g = B.grips[S], a = q(add(g, mul(B.F, -half))), b = q(add(g, mul(B.F, half))); s += seg(a, b, 2 * B.r * k + 6, INK) + seg(a, b, 2 * B.r * k, o.col ?? "#3a3a36") + seg(b, b, 2 * B.r * k * 1.2, INK) + seg(lp(a, b, 0.2), lp(a, b, 0.45), 0.6 * B.r * k, "#5a5a52"); }
  s += seg(gL, gR, 0.1 * k, INK);
  return s;
}

// ================================================================ THE KILLER (spec 6)
export const KILLER = { set: "hkKiller", jacket: "#262c38", trousers: "#22252c", boots: "#1e2024", gloves: "#2e211c", hair: "#2a2420", blond: "#e0cf9a", skin: "#f28a8e", k4: "#1c2230", k4line: "#120c0e", k5: "#0c0d12", rim: "#dfe8ee" };
const KSPEC = { id: "killer", seed: 9000, r: 0.84, jowl: 1.15, cw: 0.62, cd: 1.04, ear: [0.17, 0.24, 1.02, 0.02] };
function killerHeadSvg(ctx, piece, T) {   // never a face: from behind the back of the head; any other view is a flat dark shape (only ever seen flat, K5)
  const HD = ctx.k, hh = HD / 2.08, hw = KSPEC.r * hh, CW = clamp(0.023 * HD, 3, 12), IW = 0.6 * CW, sk = KSPEC.seed, jit = 3 * HD / 240, vw = viewOf(ctx.yaw);
  const U = (...a) => { const r = []; for (let i = 0; i < a.length; i += 2) r.push([a[i] * hw, a[i + 1] * hh]); return r; };
  const base = U(0, -1, -0.82, -0.82, -1, -0.1, -KSPEC.jowl, 0.52, -KSPEC.cw, 0.98, 0, KSPEC.cd, KSPEC.cw, 0.98, KSPEC.jowl, 0.52, 1, -0.1, 0.82, -0.82);
  const HAIR = T.C(piece === "k6" ? KILLER.blond : KILLER.hair), SKS = T.S("#cc5c78");
  let s = "";
  if (vw.v === "back") {
    for (const sdx of [-1, 1]) s += shape(ell(sdx * KSPEC.ear[2] * hw, KSPEC.ear[3] * hh, KSPEC.ear[0] * hw, KSPEC.ear[1] * hh, 10), SKS, { col: INK, w: W(0.85 * CW), seed: sk + 60 + sdx });
    s += shape(base, HAIR, { col: INK, w: W(CW), seed: sk, jit });
    s += fillOnly(U(0.35, -0.9, 0.82, -0.82, 1, -0.1, KSPEC.jowl, 0.52, KSPEC.cw, 0.98, 0.3, 0.9, 0.55, 0.2, 0.4, -0.4), dk(HAIR, 0.22));
    s += piece === "k6" ? ink(U(-0.2, -0.8, -0.1, -0.2), { col: dk(HAIR, 0.35), w: W(IW), seed: sk + 3 }) + ink(U(0.25, -0.75, 0.3, -0.25), { col: dk(HAIR, 0.35), w: W(IW), seed: sk + 4 })
      : ticks(-0.7 * hw, -0.85 * hh, 1.4 * hw, 1.25 * hh, 12, { seed: sk + 70, len: 0.16 * hh, ang: Math.PI / 2, angVar: 0.35, col: dk(HAIR, 0.4), tw: W(IW), op: 0.8 });
  } else s += shape(base, T.C(KILLER.k4), { col: INK, w: W(CW), seed: sk, jit }) + shape(U(-0.95, -0.2, -0.9, -0.75, -0.4, -1.02, 0.4, -1.02, 0.9, -0.75, 0.95, -0.2, 0.6, -0.55, -0.6, -0.55), dk(T.C(KILLER.k4), 0.3), { line: false });
  return `<g transform="translate(${nn(ctx.x)},${nn(ctx.y)}) rotate(${nn(ctx.tilt ?? 0)})">${s}</g>`;
}
// K2's HK rubber boot over the kit leg (side views): a knee-high shaft, heel counter, instep and a big round toe cap in one upper; a separate
// rubber sole: heel block, the arch gap, forefoot sole with toe spring, tread lugs + 5 mould ticks; ankle seam ring, 2 ankle creases, trouser
// bagging over the rim; wet: darker band to 0.3 of the height, sheen on shin + toe, 4 beads, a grass seed; 3 drops off the toe in the swing
function k2Boot(f, knee, T, o) {
  const C = T.C(KILLER.boots), WET = "#14161a", SHEEN = "#5d6f80", SOLE = "#2c2f35", sk = KSPEC.seed + 500 + (f.S === "L" ? 0 : 20), Fk = f.k, CW = clamp(0.023 * 1.75 * Fk, 3, 12), IW = 0.6 * CW;
  const fw = upv(f.heel, f.toe), r0 = rightOf(fw), up = r0[1] < 0 ? r0 : [-r0[0], -r0[1]], Lf = d2(f.heel, f.toe), Q = (a, b) => [f.heel[0] + fw[0] * a * Lf + up[0] * b * Lf, f.heel[1] + fw[1] * a * Lf + up[1] * b * Lf];
  const toQ = (p) => [((p[0] - f.heel[0]) * fw[0] + (p[1] - f.heel[1]) * fw[1]) / Lf, ((p[0] - f.heel[0]) * up[0] + (p[1] - f.heel[1]) * up[1]) / Lf];
  const an = f.ankle, top = lp(an, knee, 0.84), sw = 0.58 * Fk, axis = upv(an, top), ax0 = rightOf(axis), sb = (ax0[0] * fw[0] + ax0[1] * fw[1]) < 0 ? 1 : -1, ax = [ax0[0] * sb, ax0[1] * sb];   // +ax = the back of the leg
  const sh = (t, w) => at2(lp(an, top, t), ax, w * sw / 2);   // a point on the shaft: t 0 ankle .. 1 rim, w -1 front .. +1 back
  const afQ = toQ(sh(0.1, -0.96)), abQ = toQ(sh(0.06, 0.98)), ins = [lerp(afQ[0], 0.9, 0.42), lerp(afQ[1], 0.25, 0.42) + 0.035];
  const upper = [sh(1, 1.06), sh(0.55, 1.0), sh(0.2, 0.96), Q(Math.min(abQ[0], -0.02) - 0.02, Math.max(0.24, abQ[1] - 0.06)), Q(-0.045, 0.14), Q(-0.035, 0.085), Q(0.12, 0.08), Q(0.3, 0.075), Q(0.46, 0.06), Q(0.8, 0.055), Q(0.97, 0.075), Q(1.045, 0.13), Q(1.035, 0.215), Q(0.95, 0.275), Q(0.8, 0.29), Q(...ins), sh(0.12, -0.96), sh(0.55, -1.0), sh(1, -1.06)];
  const cid = `k2b_${hashStr(f.owner)}_${f.S}_${Math.round(an[0])}_${Math.round(an[1])}`;
  let s = shape(upper, C, { col: INK, w: W(CW), seed: sk });
  // the darker wet band to 0.3 of the height (sole to rim), clipped to the upper
  const cut = 0.3 * d2(Q(0.5, 0), top) / Lf;
  s += `<clipPath id="${cid}"><path d="${pathD(smooth(upper, true))}"/></clipPath><g clip-path="url(#${cid})">${fillOnly([Q(-0.3, -0.1), Q(1.3, -0.1), Q(1.3, cut), Q(0.7, cut + 0.03), Q(0.2, cut - 0.02), Q(-0.3, cut)], WET)}</g>`;
  // the rubber sole: heel block (square corners), the arch gap, the forefoot sole curling up round the toe; tread lugs under both, 5 mould ticks
  const heel = [Q(-0.05, 0.1), Q(-0.045, 0.1), Q(0.255, 0.098), Q(0.262, 0.092), Q(0.262, 0.012), Q(0.255, 0.0), Q(-0.035, 0.0), Q(-0.05, 0.012)];
  for (const [x0, x1] of [[-0.03, 0.03], [0.06, 0.12], [0.15, 0.21]]) s += fillOnly([Q(x0, 0.02), Q(x1, 0.02), Q(x1 - 0.008, -0.012), Q(x0 + 0.008, -0.012)], INK);
  s += shape(heel, SOLE, { col: INK, w: W(CW), seed: sk + 1 }) + ink([Q(-0.04, 0.055), Q(0.25, 0.053)], { col: "#4a4e56", w: W(IW * 0.8), seed: sk + 2 });
  for (let i = 0; i < 6; i++) { const x0 = 0.43 + i * 0.085; s += fillOnly([Q(x0, 0.02), Q(x0 + 0.05, 0.02), Q(x0 + 0.042, -0.012), Q(x0 + 0.008, -0.012)], INK); }
  s += tube([Q(0.37, 0.055), Q(0.47, 0.025), Q(0.86, 0.025), Q(0.98, 0.055), Q(1.045, 0.13)], [0.05 * Lf, 0.05 * Lf, 0.048 * Lf, 0.042 * Lf, 0.03 * Lf], SOLE, { col: INK, w: W(CW), seed: sk + 3 });
  for (let i = 0; i < 5; i++) { const a = 0.5 + i * 0.09; s += ink([Q(a, 0.004), Q(a + 0.01, 0.046)], { col: "#4a4e56", w: W(IW * 0.8), seed: sk + 4 + i }); }
  // the ankle seam ring and 2 rubber creases on the front of the ankle
  s += ink([sh(0.1, -0.96), sh(0.13, 0), sh(0.1, 0.96)], { col: "#3a3c42", w: W(IW), seed: sk + 9 });
  for (const [t, l] of [[0.2, 0.55], [0.3, 0.4]]) s += ink([sh(t, -0.98), sh(t + 0.04, -0.98 + l)], { col: INK, w: W(IW * 0.8), seed: sk + 10 + Math.round(t * 10) });
  // sheen down the shin and on the toe cap, 4 beads, a grass seed on the toe
  const sx = -1;   /* the sheen runs down the front of the shin */ s += fillOnly([sh(0.2, 0.55 * sx), sh(0.9, 0.55 * sx), sh(0.86, 0.32 * sx), sh(0.24, 0.36 * sx)], SHEEN, 0.85);
  s += fillOnly([Q(0.76, 0.26), Q(0.94, 0.245), Q(1.0, 0.2), Q(0.84, 0.23)], SHEEN, 0.85);
  for (const [a, b] of [[0.62, 0.2], [0.88, 0.13], [0.15, 0.17]]) { const p = Q(a, b); s += `<circle cx="${nn(p[0])}" cy="${nn(p[1])}" r="${nn(0.025 * Fk)}" fill="#a9b8c4"/><circle cx="${nn(p[0] - 0.008 * Fk)}" cy="${nn(p[1] - 0.008 * Fk)}" r="${nn(0.009 * Fk)}" fill="#ffffff"/>`; }
  { const b = sh(0.55, 0.72 * sx); s += `<circle cx="${nn(b[0])}" cy="${nn(b[1])}" r="${nn(0.025 * Fk)}" fill="#a9b8c4"/>`; }
  { const p = Q(0.7, 0.28); s += shape(ell(p[0], p[1], 0.04 * Fk, 0.016 * Fk, 6, 0.4), "#c9b26a", { col: INK, w: W(1.5), seed: sk + 12 }); }
  if (f.S === "L") { const p = lp(an, top, 0.6); s += shape(ell(p[0], p[1], 0.15 * Fk, 0.1 * Fk, 10, Math.atan2(axis[1], axis[0])), T.C("#2a2d33"), { col: INK, w: W(IW), seed: sk + 13 }) + dots(p[0] - 0.1 * Fk, p[1] - 0.05 * Fk, 0.2 * Fk, 0.1 * Fk, 5, { seed: sk + 14, col: "#4a4e56", r0: 0.008 * Fk, op: 0.8 }); }   // the bicycle-tube patch, left boot's shin
  // 3 drops falling from the toe while the boot swings (screen-down; o.t, if given, runs them)
  if (!f.planted) { const tp = Q(1.0, 0.07), ph = o.t == null ? 0 : (o.t * 1.7) % 1;
    for (let i = 0; i < 3; i++) { const fall = ((i / 3 + ph) % 1), y = tp[1] + (0.05 + 0.16 * fall) * Lf, x = tp[0] - 0.03 * fall * Lf * Math.sign(fw[0]), r = (0.045 - 0.007 * i) * Fk;
      s += `<path d="M${nn(x)},${nn(y - 2.4 * r)}Q${nn(x + r)},${nn(y - 0.4 * r)} ${nn(x + r)},${nn(y + 0.2 * r)}A${nn(r)},${nn(r)} 0 0 1 ${nn(x - r)},${nn(y + 0.2 * r)}Q${nn(x - r)},${nn(y - 0.4 * r)} ${nn(x)},${nn(y - 2.4 * r)}Z" fill="#a9b8c4" stroke="${INK}" stroke-width="${nn(W(IW * 0.5))}"/><circle cx="${nn(x - 0.3 * r)}" cy="${nn(y)}" r="${nn(0.3 * r)}" fill="#ffffff"/>`; } }
  // the trouser cloth bagging over the rim (2 creases)
  const TR = T.C(KILLER.trousers), bag = [at2(top, ax, -sw * 0.58), at2(lp(top, knee, 0.5), ax, -sw * 0.5), at2(lp(top, knee, 0.5), ax, sw * 0.5), at2(top, ax, sw * 0.58), at2(lp(top, an, 0.06), ax, sw * 0.3), at2(lp(top, an, 0.04), ax, -sw * 0.2)];
  s += shape(bag, TR, { col: INK, w: W(CW), seed: sk + 15 }) + ink([at2(lp(top, knee, 0.25), ax, -sw * 0.3), at2(lp(top, knee, 0.12), ax, 0), at2(lp(top, knee, 0.22), ax, sw * 0.3)], { col: "#0c0607", w: W(IW), seed: sk + 16, op: 0.75 });
  return s;
}
export function killerChar(piece = "k6", o = {}) {
  const T = toner(o.light), flat = piece === "k4" || piece === "k5";
  const J = T.C(KILLER.jacket), TR = T.C(KILLER.trousers), BO = T.C(KILLER.boots), GL = T.C(KILLER.gloves);
  let JP = null;   // the joints of the current call (K2 boots need the knee)
  const skin = {
    skinCol: T.S(KILLER.skin), glove: GL, top: { col: J, sleeve: 1 }, bottom: { kind: "trousers", col: TR }, shoe: { col: BO, kind: "boot" },
    over: (c) => {   // collar wedges (frayed edge, 3 ticks), back seam, hem band
      const G = torsoGeom(c), HD = c.HD, CW = clamp(0.023 * HD, 3, 12), IW = 0.6 * CW, Tp = G.Tp, bx = (s) => -G.sc + s * G.fs, fx = (s) => G.sc + s * G.fs, back = G.cY < -0.2, sk = KSPEC.seed + 300;
      const cid = `hkk${hashStr(c.owner)}_${Math.round(G.pel[0])}_${Math.round(G.pel[1])}`, JS = dk(J);
      let clip = fillOnly((o.shadeSide ?? 1) > 0 ? [Tp(0.3, -0.4), Tp(1.3, -0.4), Tp(1.3, 1.25), Tp(0.3, 1.25)] : [Tp(-1.3, -0.4), Tp(-0.3, -0.4), Tp(-0.3, 1.25), Tp(-1.3, 1.25)], JS);
      clip += fillOnly([Tp(-1.3, 0.16), Tp(1.3, 0.16), Tp(1.3, -0.4), Tp(-1.3, -0.4)], dk(J, 0.18)) + ink([Tp(-1.1, 0.16), Tp(0, 0.15), Tp(1.1, 0.16)], { col: "#0c0607", w: W(IW), seed: sk + 1 });
      if (back) clip += ink([Tp(bx(0), 0.95), Tp(bx(0), 0.16)], { col: "#0c0607", w: W(IW), seed: sk + 2 });
      else if (G.cY > 0.2) clip += ink([Tp(fx(0), 0.95), Tp(fx(0), -0.3)], { col: "#0c0607", w: W(IW), seed: sk + 3 });
      let free = "";
      for (const s_ of [-1, 1]) {   // two flat wedges, turned up beside the head (each within 0.7 of the shoulder half width)
        const b0 = Tp(s_ * 0.12, 1.0), b1 = Tp(s_ * 0.66, 0.97), tp = at2(Tp(s_ * 0.5, 1.0), G.u2, 0.45 * c.k);
        free += shape([b0, b1, tp], J, { col: INK, w: W(CW), seed: sk + 10 + s_ }) + ticks(Math.min(tp[0], b1[0]) - 0.02 * c.k, tp[1], 0.12 * c.k, 0.12 * c.k, 3, { seed: sk + 12 + s_, len: 0.06 * c.k, ang: 0.3, col: "#5a6070", tw: W(IW * 0.7), op: 0.85 });
      }
      return `<clipPath id="${cid}"><path d="${pathD(smooth(G.pts, true))}"/></clipPath><g clip-path="url(#${cid})">${clip}</g>${ink(smooth(G.pts, true), { seed: 100 + hashStr(c.owner) + 22, closed: true, raw: true })}${free}`;
    },
    foot: (f) => (piece === "k2" && JP && Math.abs(f.view) >= 0.75 ? k2Boot(f, JP["knee" + f.S], T, o) : ""),
    head: (ctx) => (flat ? "" : killerHeadSvg(ctx, piece, T)),   // K4 / K5: drawKiller builds the sunk head into the flat silhouette
  };
  const ch = { name: o.owner ?? "killer", prop: KILLER.set, skin, look: "oldcel" };
  ch.setJoints = (Jp) => { JP = Jp; };
  return ch;
}
const flatFilter = (id, col, rim, dx) => `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">`
  + (col ? `<feFlood flood-color="${col}" result="c"/><feComposite in="c" in2="SourceAlpha" operator="in" result="base"/>` : `<feOffset in="SourceGraphic" dx="0" dy="0" result="base"/>`)
  + (rim ? `<feOffset in="SourceAlpha" dx="${dx}" dy="0" result="sh"/><feComposite in="SourceAlpha" in2="sh" operator="out" result="edge"/><feFlood flood-color="${rim}" result="rc"/><feComposite in="rc" in2="edge" operator="in" result="rim"/><feMerge><feMergeNode in="base"/><feMergeNode in="rim"/></feMerge>` : "")
  + `</filter>`;
export function drawKiller(piece, pose, at, o = {}) {
  const owner = at.owner ?? o.owner ?? "killer", A = { ...at, owner }, ch = killerChar(piece, { ...o, owner }), HD = 1.75 * at.k, K = clamp(0.023 * HD, 3, 12) / 4.2;
  const p = piece === "k2" ? withFeetKind(pose) : pose;
  const { Jp } = joints(ch, p, A); ch.setJoints(Jp);
  setInk(K); INKK = K;
  let fig;
  try { fig = drawFigure(ch, p, A); } finally { setInk(1); INKK = 1; }
  const rimSide = o.rimSide ?? -1, rim3 = 3, fid = `kf_${piece}_${hashStr(owner)}`;
  if (piece === "k4") {   // flat + inner lines (collar edge round the sunk head, back seam, hem band, boot tops) + rim on the lake side
    const LN = KILLER.k4line, k = at.k, w = Math.max(2, 0.6 * clamp(0.023 * HD, 3, 12)), seg = (a, b) => `<path d="M${nn(a[0])},${nn(a[1])}L${nn(b[0])},${nn(b[1])}" stroke="${LN}" stroke-width="${nn(w)}" stroke-linecap="round" fill="none"/>`;
    const crv = (pts) => `<path d="M${pts.map((q) => `${nn(q[0])},${nn(q[1])}`).join("L")}" stroke="${LN}" stroke-width="${nn(w)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    const nk = Jp.neck, ch_ = Jp.chest, pel = Jp.pelvis, hl = Jp.hipL, hr = Jp.hipR, sL = Jp.shoulderL, sR = Jp.shoulderR;
    // the head sunk between hunched shoulders: centre 0.3 u above the neck on the torso axis, behind a shoulder hump that rises 0.62 u
    const tu = upv(pel, nk), tx = rightOf(tu), sx = Math.sign((sR[0] - sL[0]) * tx[0] + (sR[1] - sL[1]) * tx[1]) || 1, hh = HD / 2.08, hw = KSPEC.r * hh * 0.95;
    const hc = at2(nk, tu, 0.3 * k), H = (a, b) => at2(at2(hc, tx, a * hw), tu, -b * hh);   // a: across (+ = toward sR when sx 1), b: down
    const head = shape([H(0, -1), H(-0.8, -0.82), H(-1, -0.1), H(-0.95, 0.6), H(0, 0.9), H(0.95, 0.6), H(1, -0.1), H(0.8, -0.82)].map((q) => q), "#000", { line: false });
    const out = (S, d) => at2(Jp["shoulder" + S], tx, (S === "R" ? 1 : -1) * sx * d * k);
    const hump = shape([at2(out("L", 0.3), tu, 0.2 * k), at2(out("L", 0.05), tu, 0.45 * k), at2(lp(sL, nk, 0.5), tu, 0.62 * k), at2(nk, tu, 0.5 * k), at2(lp(sR, nk, 0.5), tu, 0.62 * k), at2(out("R", 0.05), tu, 0.45 * k), at2(out("R", 0.3), tu, 0.2 * k), at2(out("R", 0.36), tu, -0.7 * k), at2(out("L", 0.36), tu, -0.7 * k)], "#000", { line: false });
    // the press shadow on the canvas under the forearm + hand (soft, under the figure)
    let press = "";
    if (o.press !== false) { const e = Jp.elbowL, wr = Jp.wristL, fd = upv(e, wr), hd_ = at2(wr, fd, 0.5 * k), off = [0.1 * k, 0.12 * k];
      press = `<defs><filter id="${fid}p" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${nn(0.08 * k)}"/></filter></defs><g filter="url(#${fid}p)" opacity="0.45">${tube([at2(e, off, 1), at2(hd_, off, 1)], [0.72 * k, 0.8 * k], "#0e1218", { line: false })}</g>`; }
    let lines = "";
    for (const side of [-1, 1]) lines += crv([at2(at2(nk, tx, side * sx * 0.95 * k), tu, 0.42 * k), H(side * sx * 0.98, 0.55), H(side * sx * 0.55, 0.86), H(0, 0.92)]);   // the turned-up collar's edge round the sunk head
    lines += seg(lp(nk, ch_, 0.4), pel) + seg(lp(hl, pel, -0.25).map((v, i) => v + [0, -0.22 * at.k][i]), lp(hr, pel, -0.25).map((v, i) => v + [0, -0.22 * at.k][i]));
    for (const S of ["L", "R"]) { const b = lp(Jp["ankle" + S], Jp["knee" + S], 0.4), ax = rightOf(upv(Jp["ankle" + S], Jp["knee" + S])); lines += seg(at2(b, ax, -0.32 * at.k), at2(b, ax, 0.32 * at.k)); }
    return `${press}<defs>${flatFilter(fid, T0(o).C(KILLER.k4), KILLER.rim, -rimSide * rim3)}</defs><g filter="url(#${fid})">${fig}${head}${hump}</g>${lines}`;
  }
  if (piece === "k5") {   // flat, no lines, no rim; two red points at the eye line (core 0.035 hw, halo 2.6 x at 35 %, 0.62 hw apart, the left 0.02 hh lower)
    const hh = HD / 2.08, hw = KSPEC.r * hh, hc = Jp.head, tilt = (pose.head?.tilt ?? 0) * D2R, ey = -0.02 * hh, rc = 0.035 * hw, rh = 2.6 * rc;
    const pt = (sx, dy) => { const lx = sx * 0.31 * hw, ly = ey + dy; return [hc[0] + lx * Math.cos(tilt) - ly * Math.sin(tilt), hc[1] + lx * Math.sin(tilt) + ly * Math.cos(tilt)]; };
    const dim = o.dim ?? 1;
    let eyes = "";
    for (const [sx, dy] of [[-1, 0.02 * hh], [1, 0]]) { const c = pt(sx, dy); eyes += `<circle cx="${nn(c[0])}" cy="${nn(c[1])}" r="${nn(rh)}" fill="#c81e14" opacity="${nn(0.35 * dim * 100) / 100}"/><circle cx="${nn(c[0])}" cy="${nn(c[1])}" r="${nn(rc)}" fill="#ff2a1c" opacity="${nn(dim * 100) / 100}"/>`; }
    // ONE smooth flat outline (no joint discs): torso + sunk head + collar wedges in one shape, arm and leg tubes, mitts; all KILLER.k5, no line
    const k = at.k, F = KILLER.k5, rot = (q) => { const lx = q[0], ly = q[1]; return [hc[0] + lx * Math.cos(tilt) - ly * Math.sin(tilt), hc[1] + lx * Math.sin(tilt) + ly * Math.cos(tilt)]; };
    const sl = Jp.shoulderL[0] < Jp.shoulderR[0] ? "L" : "R", sr = sl === "L" ? "R" : "L", J_ = (n, S) => Jp[n + S], pel = Jp.pelvis, nk = Jp.neck;
    const off = (q, dx, dy) => [q[0] + dx * k, q[1] + dy * k];
    const torso = [rot([0, -0.96 * hh]), rot([0.62 * hw, -0.86 * hh]), rot([0.94 * hw, -0.45 * hh]), rot([1.0 * hw, 0.0]), off(nk, 0.86, -0.86), off(nk, 1.12, -0.36), off(J_("shoulder", sr), 0.08, -0.12), off(J_("shoulder", sr), 0.4, 0.3), off(J_("shoulder", sr), 0.36, 1.3),
      off(J_("hip", sr), 0.32, 0.42), off(pel, 0, 0.5), off(J_("hip", sl), -0.32, 0.42), off(J_("shoulder", sl), -0.36, 1.3), off(J_("shoulder", sl), -0.4, 0.3), off(J_("shoulder", sl), -0.08, -0.12), off(nk, -1.12, -0.36), off(nk, -0.86, -0.86),   // the collar wedges rise beside the sunk head
      rot([-1.0 * hw, 0.0]), rot([-0.94 * hw, -0.45 * hh]), rot([-0.62 * hw, -0.86 * hh])];
    let sil = shape(torso, F, { line: false });
    for (const S of ["L", "R"]) {
      sil += tube([off(J_("shoulder", S), 0, 0.3), J_("elbow", S), J_("wrist", S)], [0.8 * k, 0.74 * k, 0.66 * k], F, { line: false });
      const wr = J_("wrist", S), dn = upv(J_("elbow", S), wr), ac = rightOf(dn), mc = at2(wr, dn, 0.42 * k); sil += shape(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 2 * Math.PI; return at2(at2(mc, dn, Math.sin(a) * 0.56 * k), ac, Math.cos(a) * 0.34 * k); }), F, { line: false });   // the mitt
      sil += tube([off(J_("hip", S), 0, -0.1), J_("knee", S), J_("ankle", S)], [0.92 * k, 0.78 * k, 0.7 * k], F, { line: false }) + shape(ell(J_("ankle", S)[0], J_("ankle", S)[1] + 0.24 * k, 0.42 * k, 0.26 * k, 12), F, { line: false });
    }
    return sil + eyes;   // the kit figure is drawn (above) only for its arm / hand / foot logs, not shown
  }
  if (piece === "k6") return `<defs>${flatFilter(fid, null, KILLER.rim, -rimSide * rim3)}</defs><g filter="url(#${fid})">${fig}</g>`;
  return fig;
}
const T0 = (o) => toner(o.light);

// ---------------------------------------------------------------- K1: the cast shadow on the canvas (hand-built; spec 6.1 + v2 5.1 keys)
export function killerOutline(pose = "stand", t = 0, o = {}) {
  const u = 780 / 4.95 * (o.scale ?? 1), side = o.side ?? 1, canvas = o.canvas ?? "#d8cbb0";
  let mk = o.mix ?? 0.58, edge = o.edge ?? 6, grow = 1, blade = "";
  const P = (x, y) => [x * u, y * u];
  const parts = [];
  const arm = (sx, a1, a2) => {   // shoulder (sx 1.5, -3.05), upper 1.75, forearm 1.58, fist; a1 / a2 = angles from straight down, + = outward
    const sh = [sx * 1.5, -3.05], d1 = [sx * Math.sin(a1 * D2R), Math.cos(a1 * D2R)], el = [sh[0] + 1.75 * d1[0], sh[1] + 1.75 * d1[1]], d2_ = [sx * Math.sin(a2 * D2R), Math.cos(a2 * D2R)], wr = [el[0] + 1.58 * d2_[0], el[1] + 1.58 * d2_[1]], fc = [wr[0] + 0.3 * d2_[0], wr[1] + 0.3 * d2_[1]];
    parts.push(tube([P(...sh), P(...el), P(...wr)], [0.74 * u, 0.7 * u, 0.6 * u], "F", { line: false }));
    parts.push(`<circle cx="${nn(fc[0] * u)}" cy="${nn(fc[1] * u)}" r="${nn(0.42 * u)}" fill="F"/>`);
    return { el, wr, fc, d2: d2_ };
  };
  if (pose === "arms") {   // shot 4: two forearm shadows with fists, 500 px each (pushes only)
    const arms = o.arms ?? [{ x: -140, y: 0, ang: 30 }, { x: 140, y: 0, ang: -30 }], Lp = 500 * (o.scale ?? 1);
    for (const a of arms) { const d = [Math.sin(a.ang * D2R), -Math.cos(a.ang * D2R)], fl = Lp - 0.42 * u, f0 = [a.x + d[0] * fl, a.y + d[1] * fl]; parts.push(tube([[a.x, a.y], f0], [0.64 * u, 0.56 * u], "F", { line: false }) + `<circle cx="${nn(f0[0])}" cy="${nn(f0[1])}" r="${nn(0.42 * u)}" fill="F"/>`); }
  } else {
    // head (sunk: the collar wedges rise beside it), torso, collar wedges
    parts.push(shape([P(0, -4.95), P(-0.66, -4.8), P(-0.86, -4.2), P(-0.8, -3.6), P(-0.5, -3.25), P(0, -3.15), P(0.5, -3.25), P(0.8, -3.6), P(0.86, -4.2), P(0.66, -4.8)], "F", { line: false }));
    parts.push(shape([P(-0.5, -3.7), P(-1.25, -3.42), P(-1.75, -3.1), P(-1.62, -2.2), P(-1.2, -1.2), P(-1.12, 0.3), P(1.12, 0.3), P(1.2, -1.2), P(1.62, -2.2), P(1.75, -3.1), P(1.25, -3.42), P(0.5, -3.7)], "F", { line: false }));
    for (const s of [-1, 1]) parts.push(shape([P(s * 0.42, -3.5), P(s * 0.78, -4.22), P(s * 1.15, -3.5)], "F", { line: false }));
    let a1 = 8, a2 = 4;
    if (pose === "raise") { const v = clamp((t - 0.8) / 1.1); a1 = lerp(8, 160, ease(v)); a2 = lerp(4, 172, ease(clamp((v - 0.2) / 0.8))); }   // the elbow leads
    if (pose === "push") {
      const lean = ease((t - 0.3) / 0.1); grow = 1 + 0.06 * lean; mk = lerp(o.mix ?? 0.58, 0.66, lean); edge = lerp(o.edge ?? 6, 3, lean);
      const x = clamp((t - 0.4) / 2.2), v = 1 - (1 - x) * (1 - x); a1 = lerp(62, 32, v); a2 = lerp(150, 135, v);   // the elbow goes down-in 0.906 u = 143 px x the 1.06 grow = 151 px by 2.6 s, slowing with the blade (71 px by 1.0 s)
    }
    const A = arm(side, a1, a2); arm(-side, 8, 4);
    if (pose === "push" && o.blade !== false) {   // a thin single-edged blade shadow 90 px beyond the fist, along the forearm
      const tip = [A.fc[0] + A.d2[0] * (0.42 + 90 / u), A.fc[1] + A.d2[1] * (0.42 + 90 / u)], nx = [-A.d2[1], A.d2[0]], b0 = [A.fc[0] + A.d2[0] * 0.38, A.fc[1] + A.d2[1] * 0.38];
      blade = `<path d="M${nn((b0[0] + nx[0] * 0.08) * u)},${nn((b0[1] + nx[1] * 0.08) * u)}L${nn(tip[0] * u)},${nn(tip[1] * u)}L${nn((b0[0] - nx[0] * 0.06) * u)},${nn((b0[1] - nx[1] * 0.06) * u)}Z" fill="F"/>`;
    }
  }
  const fill = o.fill ?? mix(canvas, "#1a2030", mk), id = `k1e${Math.round(edge * 10)}`, cut = o.cut === undefined ? 0 : o.cut;
  const body = (parts.join("") + blade).replace(/fill="F"/g, `fill="${fill}"`);
  const cid = `k1c${Math.round(u)}_${cut ?? "n"}`, clipR = cut == null ? "" : `<clipPath id="${cid}"><rect x="${nn(-8 * u)}" y="${nn(-9 * u)}" width="${nn(16 * u)}" height="${nn(9 * u + cut)}"/></clipPath>`;
  return `<defs><filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${nn(edge / 2)}"/></filter>${clipR}</defs>`
    + `<g transform="translate(${nn(o.x ?? 0)},${nn(o.y ?? 0)}) skewX(${nn(-(o.skew ?? 8))}) scale(${nn(grow * 1000) / 1000})"><g${cut == null ? "" : ` clip-path="url(#${cid})"`}><g filter="url(#${id})">${body}</g></g></g>`;
}

// ================================================================ close pieces (hand-built, HK ink)
const HANDW = 260;   // the limbs.mjs mitt hand is ~260 units wide (thumb to the little-finger edge)
// the HK close mitt (cast fix c1 #2): the limbs.mjs hand frame (wrist 0,0, fingers up, grip 0,-120; pinch grip -90,-250), drawn in screen px with
// HK ink: one mitten block with long fingers (3 split lines), a clear separate thumb, the same-hue shade down the little-finger edge
const MITT = {
  open: { tip: 368, thumbBehind: true,
    thumb: [[-70, -20], [-118, -70], [-160, -132], [-174, -188], [-152, -210], [-126, -190], [-104, -138], [-80, -98]],
    hand: [[-86, 8], [-96, -90], [-94, -180], [-98, -282], [-86, -340], [-50, -362], [0, -368], [44, -354], [78, -326], [90, -282], [92, -180], [96, -90], [84, 8], [0, 30]],
    shade: [[46, -350], [80, -326], [92, -180], [96, -90], [84, 8], [52, 18], [60, -90], [60, -200], [54, -300]],
    splits: [[[-46, -362], [-44, -300], [-42, -252]], [[2, -366], [2, -300], [3, -248]], [[44, -352], [45, -300], [46, -256]]] },
  grip: { tip: 232,
    thumb: [[-92, -30], [-118, -84], [-104, -140], [-60, -168], [-14, -170], [6, -150], [-8, -128], [-46, -116], [-66, -84], [-62, -40]],
    hand: [[-86, 8], [-98, -100], [-94, -190], [-60, -226], [0, -234], [56, -224], [90, -192], [96, -100], [84, 8], [0, 30]],
    shade: [[50, -222], [90, -192], [96, -100], [84, 8], [52, 18], [62, -100], [62, -200]],
    band: [[-92, -196], [-40, -212], [10, -214], [60, -206], [94, -180], [96, -122], [62, -98], [10, -92], [-40, -94], [-90, -104]],
    splits: [[[-42, -210], [-41, -160], [-40, -96]], [[8, -212], [8, -160], [9, -94]], [[54, -204], [55, -150], [56, -100]]] },
  pinch: { tip: 282,
    thumb: [[-70, -10], [-120, -60], [-150, -140], [-138, -215], [-108, -258], [-82, -252], [-78, -226], [-98, -170], [-90, -100], [-56, -40]],
    hand: [[-82, 8], [-94, -100], [-90, -180], [-50, -216], [10, -224], [60, -212], [90, -182], [96, -100], [84, 8], [0, 30]],
    shade: [[50, -210], [90, -182], [96, -100], [84, 8], [52, 18], [62, -100], [60, -190]],
    band: [[-30, -206], [20, -212], [64, -202], [94, -176], [96, -126], [62, -108], [10, -106], [-30, -114]],
    splits: [[[18, -210], [18, -160], [19, -108]], [[56, -202], [57, -150], [58, -112]]],
    index: [[-60, -176], [-80, -206], [-98, -240], [-112, -270], [-100, -292], [-76, -284], [-54, -246], [-28, -206]] },
};
MITT.palm = MITT.open; MITT.hold = MITT.grip;
function hkMitt(wr, ang, scale, skin, pose, CW, sk, log) {
  const M = MITT[pose] ?? MITT.open, a = ang * D2R, ca = Math.cos(a), sa = Math.sin(a), skS = dk(skin, 0.25);
  const X = (pts) => pts.map(([x, y]) => [wr.x + (x * ca - y * sa) * scale, wr.y + (x * sa + y * ca) * scale]);
  const S = (pts, fill, i) => shape(X(pts), fill, { col: INK, w: W(CW), seed: sk + 30 + i, jit: 1.2 });
  const line = (pts, i, op = 0.85) => ink(X(pts), { col: INK, w: W(0.5 * CW), seed: sk + 40 + i, taper: 0.4, op });
  if (log && globalThis.__HANDLOG) { const P = handPoints(wr, ang, scale, pose); logHand({ owner: log.owner, wrist: [wr.x, wr.y], tip: X([[0, -M.tip]])[0], grip: P.grip, pose, headH: null, big: true, cover: log.cover }); }
  let s = M.thumbBehind ? S(M.thumb, skin, 0) : "";
  s += S(M.hand, skin, 1) + fillOnly(X(M.shade), skS, 0.9);
  if (M.band) s += S(M.band, mix(skin, "#fff4e6", 0.08), 2) + fillOnly(X(M.band.slice(Math.ceil(M.band.length / 2))), skS, 0.35);
  M.splits.forEach((p, i) => { s += line(p, i); });
  if (pose === "open" || pose === "palm") s += line([[-56, -30], [-4, -8], [48, -30]], 9, 0.45);   // the palm crease
  if (M.index) s += S(M.index, skin, 3);
  if (!M.thumbBehind) s += S(M.thumb, skin, 4);
  return s;
}
export function closeHand(o = {}) {
  const w = o.w ?? 320, scale = w / HANDW, pose = o.pose ?? "open", ang = o.ang ?? 0, a = ang * D2R, CW = clamp(0.023 * w * 0.8, 3, 12), IW = 0.6 * CW, sk = o.seed ?? 8200;
  const wr = o.wrist ? { x: o.wrist[0], y: o.wrist[1] } : gripTarget({ grip: o.grip ?? [0, 0], pose: pose === "pinch" ? "pinch" : pose, ang, scale });
  const back = [-Math.sin(a), Math.cos(a)], across = [Math.cos(a), Math.sin(a)], W0 = [wr.x, wr.y], sw = 205 * scale, skin = o.skin ?? "#f28a8e", skS = dk(skin, 0.25);
  const K = CW / 4.2; setInk(K); INKK = K;
  try {
    let s = "";
    const fa = o.forearm ?? 0, sl = o.sleeve ?? { col: "#262c38", len: 140, cuff: "band" }, s0 = at2(W0, back, 0.1 * sw + fa), s1 = at2(W0, back, 0.1 * sw + fa + (sl.len ?? 140));
    // sleeve (runs off the frame edge), then the bare forearm, the hand, the cuff over the wrist
    s += shape([at2(s0, across, -sw * 0.62), at2(s0, across, sw * 0.62), at2(s1, across, sw * 0.7), at2(s1, across, -sw * 0.7)], sl.col, { col: INK, w: W(CW), seed: sk });
    s += fillOnly([at2(s0, across, 0.2 * sw), at2(s0, across, sw * 0.62), at2(s1, across, sw * 0.7), at2(s1, across, 0.25 * sw)], dk(sl.col));
    if (sl.cuff === "strap") { const c = at2(s0, back, 0.18 * sw); s += shape([at2(c, across, -sw * 0.6), at2(c, across, sw * 0.6), at2(at2(c, back, 0.18 * sw), across, sw * 0.62), at2(at2(c, back, 0.18 * sw), across, -sw * 0.62)], dk(sl.col, 0.15), { col: INK, w: W(IW), seed: sk + 1 }); const b = at2(at2(c, back, 0.09 * sw), across, sw * 0.38); s += shape(ell(b[0], b[1], 0.07 * sw, 0.07 * sw, 8), "#3a3640", { col: INK, w: W(IW), seed: sk + 2 }) + `<circle cx="${nn(b[0] - 0.02 * sw)}" cy="${nn(b[1])}" r="${nn(0.012 * sw)}" fill="${INK}"/><circle cx="${nn(b[0] + 0.02 * sw)}" cy="${nn(b[1])}" r="${nn(0.012 * sw)}" fill="${INK}"/>`; }
    if (sl.cuff === "knit") { const c = at2(s0, back, 0.02 * sw); s += shape([at2(c, across, -sw * 0.6), at2(c, across, sw * 0.6), at2(at2(c, back, 0.3 * sw), across, sw * 0.62), at2(at2(c, back, 0.3 * sw), across, -sw * 0.62)], dk(sl.col, 0.1), { col: INK, w: W(IW), seed: sk + 3 }); for (let i = 0; i < 9; i++) { const u_ = -0.5 + i / 8; s += ink([at2(c, across, u_ * sw), at2(at2(c, back, 0.3 * sw), across, u_ * sw)], { col: dk(sl.col, 0.45), w: W(IW * 0.7), seed: sk + 4 + i }); } }
    if (sl.cuff === "white") { const c = at2(s0, back, 0.0); s += shape([at2(c, across, -sw * 0.64), at2(c, across, sw * 0.64), at2(at2(c, back, 0.32 * sw), across, sw * 0.66), at2(at2(c, back, 0.32 * sw), across, -sw * 0.66)], "#eef0ee", { col: INK, w: W(IW), seed: sk + 14 }); }
    if (fa > 0) s += tube([at2(W0, back, -0.05 * sw), at2(W0, back, 0.1 * sw + fa + 6)], [sw * 0.78, sw * 0.86], skin, { col: INK, w: W(CW), seed: sk + 5 }) + fillOnly([at2(W0, across, 0.15 * sw), at2(W0, across, 0.43 * sw), at2(s0, across, 0.43 * sw), at2(s0, across, 0.15 * sw)], skS, 0.9);
    if (sl.cuff === "rolled") { const c = at2(s0, back, -0.06 * sw); s += tube([at2(c, across, -sw * 0.66), at2(c, across, sw * 0.66)], [0.3 * sw, 0.3 * sw], "#8a8f96", { col: INK, w: W(CW), seed: sk + 6 }) + ink([at2(at2(c, back, 0.04 * sw), across, -sw * 0.5), at2(at2(c, back, 0.04 * sw), across, sw * 0.5)], { col: "#5e6268", w: W(IW), seed: sk + 7 }); }
    s += hkMitt(wr, ang, scale, skin, pose, CW, sk, { owner: o.owner ?? "hand", cover: "close piece: the sleeve runs off the frame edge" });
    const tipY = -(MITT[pose] ?? MITT.open).tip, opn = pose === "open" || pose === "palm";
    // glove overlays in the hand's own frame
    const G = (inner) => `<g transform="translate(${nn(wr.x)},${nn(wr.y)}) rotate(${nn(ang)}) scale(${nn(scale)})">${inner}</g>`;
    if (o.glove === "leather") {
      let g = `<path d="M10,-150 Q46,-120 40,-60 Q20,-40 6,-70 Q-4,-120 10,-150 Z" fill="${o.sheen ?? "#5a4638"}" opacity="0.9"/>`;
      g += `<path d="M-72,-38 Q-62,-90 -52,-130" fill="none" stroke="${o.seam ?? "#6b5444"}" stroke-width="5" stroke-dasharray="10 7" stroke-linecap="round"/>`;   // ONE seam round the thumb base
      if (o.split !== false) g += `<path d="M-60,-100 Q-50,-112 -44,-126 Q-56,-120 -64,-104 Z" fill="#6b5444" stroke="${INK}" stroke-width="2"/>`;   // the split: 20 px of paler lining
      if (o.wet !== false) { const y0 = opn ? tipY + 26 : pose === "grip" ? -126 : tipY + 16, dy = opn ? 30 : 24, x0 = pose === "pinch" ? -110 : -82, x1 = pose === "pinch" ? -78 : 84, xm = (x0 + x1) / 2;
        g += `<path d="M${x0},${y0 + 6} Q${xm},${y0 - 14} ${x1},${y0 + 6} L${x1},${y0 + dy} Q${xm},${y0 + dy - 18} ${x0},${y0 + dy} Z" fill="#1f1613" opacity="0.9"/><circle cx="${nn(xm + 0.2 * (x1 - x0))}" cy="${y0 + 4}" r="7" fill="#8a7a70"/><circle cx="${nn(xm - 0.25 * (x1 - x0))}" cy="${y0}" r="5" fill="#8a7a70"/>`; }
      g += `<path d="M-92,-6 Q0,18 90,-6 L92,22 Q0,44 -94,22 Z" fill="${dk(skin, 0.2)}" stroke="${INK}" stroke-width="3"/>`;   // the turned cuff band
      s += G(g);
    }
    if (o.glove === "latex") s += G(`<path d="M40,${opn ? tipY + 30 : -200} Q84,${opn ? -200 : -150} 84,-20 L46,-10 Q58,${opn ? -160 : -110} 40,${opn ? tipY + 30 : -200} Z" fill="${o.shade ?? "#7aa6bd"}" opacity="0.9"/><path d="M-94,-4 Q0,20 92,-4 L94,14 Q0,36 -96,14 Z" fill="${skin}" stroke="${INK}" stroke-width="3"/>`);   // shade + the rolled wrist ring
    return s;
  } finally { setInk(1); INKK = 1; }
}
export const gloveHand = (o = {}) => closeHand({ w: 330, ang: -135, skin: KILLER.gloves, glove: "leather", sleeve: { col: KILLER.jacket, len: 140, cuff: "strap" }, owner: "killer.hand", ...o });
export const labHand = (o = {}) => closeHand({ w: 320, ang: 135, skin: "#9cc4d8", glove: "latex", sleeve: { col: "#eef0ee", len: 120, cuff: "white" }, pose: "pinch", owner: "lab.hand", ...o });
export const officerHand = (o = {}) => closeHand({ w: 320, ang: 90, skin: "#f28a8e", sleeve: { col: "#1f2a44", len: 160, cuff: "knit" }, pose: "grip", owner: "officer.hand", ...o });
export const searchHand = (o = {}) => closeHand({ w: 320, ang: -45, skin: "#f28a8e", forearm: 120, sleeve: { col: "#5e5868", len: 100, cuff: "rolled" }, pose: "open", owner: "search.hand", ...o });

// side-view feet and shoes: origin (x, y) = the floor point under the ball; dir 1 = toes to screen right; the leg column rises off the top (o.leg px)
function footFrame(o) { const len = o.len ?? 240, d = o.dir ?? 1, x0 = o.x ?? 0, y0 = o.y ?? 0; return { len, d, Q: (a, b) => [x0 + d * (a - 0.72) * len, y0 - b * len] }; }
const inkK = (len, fn) => { const CW = clamp(0.023 * len * 1.1, 3, 12), K = CW / 4.2; setInk(K); INKK = K; try { return fn(CW, 0.6 * CW); } finally { setInk(1); INKK = 1; } };
export function bareFoot(o = {}) {   // shot 5: a bare HK foot (round, a big toe + 4 small toe bumps), side view
  const { len, Q } = footFrame({ len: 220, ...o }), skin = o.skin ?? "#f7a99d", sk = o.seed ?? 8300;
  return inkK(len, (CW, IW) => {
    let s = tube([Q(0.12, 0.2), Q(0.14, 0.2 + (o.leg ?? 1.4 * len) / len)], [0.34 * len, 0.36 * len], o.legCol ?? skin, { col: INK, w: W(CW), seed: sk });
    s += shape([Q(-0.02, 0.06), Q(-0.04, 0.24), Q(0.1, 0.4), Q(0.3, 0.36), Q(0.62, 0.24), Q(0.88, 0.2), Q(1.02, 0.12), Q(1.0, 0.02), Q(0.6, 0.0), Q(0.1, 0.0)], skin, { col: INK, w: W(CW), seed: sk + 1, jit: 2 });
    s += fillOnly([Q(0.0, 0.03), Q(0.6, 0.02), Q(0.98, 0.06), Q(0.6, 0.08), Q(0.05, 0.09)], dk(skin, 0.2));
    for (const [a, r] of [[0.9, 0.075], [0.78, 0.055], [0.69, 0.048], [0.61, 0.042]]) { const c = Q(a, 0.15); s += shape(ell(c[0], c[1] - 0.02 * len, r * len, r * len * 0.9, 8), skin, { col: INK, w: W(IW), seed: sk + 2 + a * 10 }); }
    s += ink([Q(0.12, 0.3), Q(0.2, 0.26)], { col: RED, w: W(IW), seed: sk + 9, op: 0.7 });   // the ankle bone
    return s;
  });
}
export function oldShoe(o = {}) {   // shot 6: Nils 62's black shoe, one sheen, grey sock; o.knot = the LEFT shoe's lace knotted mid-lace (as in 1960)
  const { len, Q } = footFrame({ len: 220, ...o }), C = o.col ?? "#1e1a1c", sk = o.seed ?? 8320;
  return inkK(len, (CW, IW) => {
    let s = tube([Q(0.14, 0.3), Q(0.16, 0.3 + (o.leg ?? 1.2 * len) / len)], [0.3 * len, 0.33 * len], o.sock ?? "#8a8f96", { col: INK, w: W(CW), seed: sk });
    s += tube([Q(0.15, 0.62), Q(0.16, 0.62 + (o.leg ?? 1.2 * len) / len)], [0.42 * len, 0.44 * len], o.trouser ?? "#343a44", { col: INK, w: W(CW), seed: sk + 1 });
    s += shape([Q(-0.06, 0.02), Q(-0.08, 0.26), Q(0.06, 0.36), Q(0.3, 0.38), Q(0.62, 0.28), Q(0.96, 0.2), Q(1.08, 0.1), Q(1.04, 0.0), Q(0.5, -0.02)], C, { col: INK, w: W(CW), seed: sk + 2 });
    s += fillOnly([Q(0.7, 0.22), Q(0.95, 0.17), Q(0.98, 0.13), Q(0.74, 0.18)], "#5a5660", 0.9);   // one sheen
    s += ink([Q(-0.06, 0.06), Q(0.5, 0.04), Q(1.05, 0.06)], { col: "#3a3438", w: W(IW), seed: sk + 3 });
    for (const a of [0.34, 0.42, 0.5]) s += ink([Q(a, 0.33), Q(a + 0.05, 0.31)], { col: "#3a3438", w: W(IW), seed: sk + 4 + a * 10 });
    if (o.knot) { const k0 = Q(0.42, 0.33); s += shape(ell(k0[0], k0[1], 0.035 * len, 0.025 * len, 6), "#3a3438", { col: INK, w: W(IW * 0.7), seed: sk + 9 }) + ink([k0, Q(0.38, 0.22)], { col: "#3a3438", w: W(IW), seed: sk + 10 }) + ink([k0, Q(0.5, 0.25)], { col: "#3a3438", w: W(IW), seed: sk + 11 }); }
    return s;
  });
}
export function crowdShoe(kind, o = {}) {   // shot 22: five shoes for the tilt, 240 px long
  const { len, Q } = footFrame({ len: 240, ...o }), sk = (o.seed ?? 8340) + hashStr(kind);
  const C = o.col ?? { brogue: "#7a4a2a", rubber: "#1e2024", heel: "#5a2a2a", sandal: "#8a5a36", police: "#16161a" }[kind] ?? "#2a1d1a";
  const legC = o.legCol ?? { brogue: "#5e5868", rubber: "#5e5868", heel: "#c9a89a", sandal: "#8a8f96", police: "#27324a" }[kind] ?? "#5e5868";
  return inkK(len, (CW, IW) => {
    const legH = (o.leg ?? 1.2 * len) / len, ankle = kind === "rubber" ? 1.0 : kind === "police" ? 0.5 : 0.34;
    let s = tube([Q(0.15, ankle - 0.05), Q(0.17, ankle + legH)], [kind === "heel" ? 0.26 * len : 0.4 * len, kind === "heel" ? 0.3 * len : 0.42 * len], legC, { col: INK, w: W(CW), seed: sk });
    if (kind === "sandal") s += tube([Q(0.14, 0.3), Q(0.15, 0.55)], [0.34 * len, 0.35 * len], "#d8d2c8", { col: INK, w: W(CW), seed: sk + 1 }) + shape([Q(-0.06, 0.03), Q(-0.06, 0.3), Q(0.4, 0.34), Q(0.98, 0.18), Q(1.06, 0.06), Q(0.5, 0.02)], "#d8d2c8", { col: INK, w: W(CW), seed: sk + 2 });   // the sock
    const heelUp = kind === "heel" ? 0.22 : 0;
    const body = kind === "rubber" ? [Q(-0.08, 0.02), Q(-0.1, 1.0), Q(0.42, 1.0), Q(0.4, 0.42), Q(0.7, 0.34), Q(1.0, 0.28), Q(1.12, 0.12), Q(1.06, 0.0), Q(0.5, -0.02)]
      : kind === "police" ? [Q(-0.06, 0.02), Q(-0.08, 0.55), Q(0.36, 0.55), Q(0.4, 0.36), Q(0.66, 0.28), Q(0.98, 0.2), Q(1.08, 0.1), Q(1.04, 0.0), Q(0.5, -0.02)]
      : kind === "heel" ? [Q(0.0, heelUp), Q(-0.02, heelUp + 0.2), Q(0.3, 0.3), Q(0.6, 0.18), Q(0.95, 0.12), Q(1.04, 0.05), Q(0.98, 0.0), Q(0.55, 0.0), Q(0.2, 0.1)]
      : kind === "sandal" ? null
      : [Q(-0.06, 0.02), Q(-0.08, 0.26), Q(0.06, 0.34), Q(0.3, 0.36), Q(0.62, 0.26), Q(0.96, 0.2), Q(1.08, 0.1), Q(1.04, 0.0), Q(0.5, -0.02)];
    if (body) s += shape(body, C, { col: INK, w: W(CW), seed: sk + 3 });
    if (kind === "heel") s += shape([Q(-0.02, heelUp), Q(0.08, heelUp), Q(0.06, 0), Q(0.0, 0)], dk(C, 0.4), { col: INK, w: W(IW), seed: sk + 4 });
    if (kind === "sandal") { s += shape([Q(-0.08, 0.0), Q(1.08, 0.0), Q(1.06, 0.06), Q(-0.08, 0.06)], C, { col: INK, w: W(IW), seed: sk + 5 }); for (const [a, b] of [[0.12, 0.2], [0.55, 0.26], [0.85, 0.16]]) s += ink([Q(a - 0.06, 0.04), Q(a, b + 0.06), Q(a + 0.06, 0.04)], { col: C, w: W(0.05 * len), seed: sk + 6 + a * 10 }); }
    if (kind === "brogue") { s += ink([Q(0.62, 0.26), Q(0.75, 0.1), Q(0.9, 0.2)], { col: INK, w: W(IW * 0.8), seed: sk + 7 }); s += dots(Q(0.6, 0.3)[0] - 0.02 * len, Q(0.6, 0.3)[1], 0.36 * len, 0.06 * len, 10, { seed: sk + 8, col: INK, r0: 0.008 * len, op: 0.8 }); }
    if (kind === "rubber" || kind === "police") s += ink([Q(-0.06, 0.07), Q(0.5, 0.05), Q(1.06, 0.07)], { col: "#3a3c42", w: W(IW), seed: sk + 9 });
    if (kind === "police") for (const b of [0.3, 0.4, 0.5]) s += ink([Q(0.3, b), Q(0.4, b - 0.02)], { col: "#5a5660", w: W(IW * 0.8), seed: sk + 10 + b * 10 });
    if (body) s += fillOnly([Q(0.72, 0.24), Q(0.96, 0.18), Q(1.0, 0.12), Q(0.76, 0.18)], mix(C, "#ffffff", 0.3), 0.8);
    return s;
  });
}
// shot 27: the kiosk keeper, one flat shape #1e1a1c behind the glass: round HK head (r 1.0), sloping shoulders, a bald crown with a tuft each side;
// rounder, shorter, wider than K1, no collar wedges. turn 0..1 = 12 deg after the campers (outline shifts 10 px, one ear appears); cord 0..1 = the arm pulls the shutter cord
export function kioskKeeper(o = {}) {
  const w = o.w ?? 300, x = o.x ?? 0, y = o.y ?? 0, u = w / 3, col = o.col ?? "#1e1a1c", tn = clamp(o.turn ?? 0), cd = clamp(o.cord ?? 0), hx = 10 * tn * w / 300;
  const P = (a, b) => [x + a * u, y - b * u];
  let s = shape([P(-1.5, 0), P(-1.48, 0.5), P(-1.25, 0.95), P(-0.7, 1.2), P(-0.35, 1.3), P(0.35, 1.3), P(0.7, 1.2), P(1.25, 0.95), P(1.48, 0.5), P(1.5, 0)], col, { line: false });
  const hc = [x + hx, y - 2.05 * u], R = 0.82 * u;
  s += shape(ell(hc[0], hc[1], R, R * 1.02, 16), col, { line: false });
  for (const sd of [-1, 1]) s += shape(ell(hc[0] + sd * 0.86 * R, hc[1] - 0.05 * R, 0.16 * R, 0.24 * R, 8, sd * 0.3), col, { line: false });   // the tufts each side of the bald crown
  if (tn > 0.3) s += shape(ell(hc[0] - 0.98 * R, hc[1] + 0.12 * R, 0.14 * R * clamp((tn - 0.3) / 0.4), 0.22 * R, 8), col, { line: false });   // one ear appears
  if (cd > 0) { const sh = P(1.15, 0.9), hand = [sh[0] + 0.3 * u, sh[1] - (0.4 + 1.8 * ease(cd)) * u]; s += tube([sh, [sh[0] + 0.5 * u, sh[1] - 0.3 * u - 0.6 * ease(cd) * u], hand], [0.5 * u, 0.42 * u, 0.36 * u], col, { line: false }) + shape(ell(hand[0], hand[1], 0.22 * u, 0.26 * u, 8), col, { line: false }); }
  return s;
}

// Frau Perchta, the creature rig (T4, 2 Dec 2026; spec storyboards/series/legend/perchta/DESIGN-PEOPLE.md sections 0 and 4).
// Code-drawn SVG, deterministic (seeded hash(), no Math.random, no clock). Local units are cm, feet at 0, up = -y (legend.mjs).
//
// USAGE   import * as PH from "./legend-perchta-hag.mjs";  PH.resetIds();      (once per svg, before the first figure)
//   const r = PH.perchta({ x: 540, y: 1700, k: 6, view: "3q", bend: 0.3, light: "moon" }, t);   // r.svg to put in the page
//   r.m = measurements in cm: { humpTop, skullTop, peakTop, noseTip, noseAhead, collar:{h,f}, head:{x,y} (cm, screen, before k/flip), join }
//   PH.measure(st, t) = the same numbers without drawing.   PH.footShadowPair(st)  PH.goosePrint(st)  PH.shoePrint(st)   (px shapes, below)
//
// PLACEMENT  x, y = floor point px under her (default 540, 1700) | k = px per cm (4) | flip = 1 | -1 mirrors her (screen-left/right swap)
//   light "moon" (default, moonlit bedroom) | "warm" (the base sheet column) | "door" (the door gap, lit from behind: 35 % toward #2a2466, rim 1.5)
//   key = 1 | -1: the screen side the light/rim comes from (1 = screen right; default 1)
//   view "front" (yaw 0) | "3q" (35, true 3/4: her RIGHT side near: knife hand + goose foot) | "3qL" (-35, her LEFT side near: needle, chain, coil)
//        | "side" (90, faces screen-right, her right side near) | "sideL" (-90) | "back" (180) ; yaw = any degrees, overrides view
//   pose = a preset from POSES (see below; every row of "Poses by shot"); any key you pass overrides the preset
// BODY  bend 0..1 (0.3) trunk about the hip x 70 deg + fixed 20 deg hunch | crouch 0..1 (0) hips down 30, knees push the skirt | lean deg (0, + = to her left)
//   handL, handR = { lat, f, h } hand target in rig cm from the floor point (lat + = her left, f + = forward, h up); null = hangs | reach is clamped to the arm
//   handPoseL / handPoseR "H1".."H8" (H1) | handStyle (ignored since FIX 1: one simple hand, 4 joined lobes + thumb, in every shot)
// FEET  gait 0..1 | null (null = standing) | stride cm (50: the shoe steps 0.7*stride = 35; the goose swings gSwing = 70) | webSpread 0..1.15 (1; 0 = folded to 14 wide)
// HEAD  headTurn -50..50 (+ = to her left) | headTilt -20..20 | headNod -15..40 (+ = bows) | hoodShade 0..1 (1) | eyeOpen 0..1.1 (0.65) | look, lookY -1..1
//   blink 0..1 (auto slow blink every 6 s when autoBlink 1; never during a sniff) | browIn, browOut 0..1 (inner / outer ends up) | browLow 0..1 | browAsym -1..1 (her left brow up)
//   sniff 0..1 + sniffRate Hz (4) | noseTwitch -1..1 | nostril 0..1 | smile 0..1 (teeth from 0.6) | talk 0..1 | mouth "rest" | "o" | "wide" | "purse" | "smile"
//   cheek -1..1 (hollow..bulge) | gulp 0..1 | tongue 0..1 + tongueAng deg | squint 0..1 (her right eye shut along the needle) | eyesShut "crescent" | null | noseDot 0|1
//   face = an expression key: P-search P-sniff P-sausage P-sausage-sau P-verdict P-weigh P-bliss P-warn (sets the keys above; your keys win)
// TOOLS knife "low" | "behind" | "up" | "tap" | "belt" (belt) + knifeRaise 0..1 | glint 0..1 (0.3) | sparkle 0..1 (0) | chainOut 0..1 (0) | chainSwing deg (0)
//   needleOut 0|1 (0) | sackTip 0..1 (0) | spill 0..1 (0, a sheaf pile on the floor) | strawRate bits per s (0.3) | breathe 0..1 (1) | hairSway 0..1 (1) | tailSway deg (0)
//   fringeWag deg (0) | bowl { lat, f, h, tilt } a plain sheet-only bowl for shot 19 | silhouette { color, stretch:[sx,sy] } = flat shadow outline (shot 5)
// POSES (by shot): "foot-shadows" (1, 2: returns footShadowPair) "door-gap" (4) "long-shadow" (5) "comes-in" (12) "sniff-leni" (13) "quilt-back" (14) "sausage" (15)
//   "verdict-knife" "verdict-straw" "verdict-chain" (16, one per clause) "the-hold" (17) "bowl-arrives" (18) "weigh" (19a) "eat" (19b) "tap" (19c) "leave" (19d)
// STAMPS (px, for the sets builder):  footShadowPair({ x, y, k, stretch 3, shear 0, web 1, fill, toes "down"|"up", flip })  goosePrint({ x, y, k, ang deg (0 = toes up), web 1, fill, rim })
//   shoePrint({ x, y, k, ang, fill, rim }).  Shoe stamp: sole 19 x 9, round toe, 2 break, heel 6 x 7. Goose: the 34 x 34 fan + three claw dots.
import * as L from "./legend.mjs";
import { attachedNeck, neckPoints, logHead } from "./limbs.mjs";
const { INK, lerp, clamp, hash, mix, talkMouth, headPath } = L;
const RAD = Math.PI / 180;
const f2 = (v) => Math.round(v * 100) / 100;
const pt = (p) => `${f2(p.x)},${f2(p.y)}`;
const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const A3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], S3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], M3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const D3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], N3 = (a) => Math.hypot(a[0], a[1], a[2]);
const U3 = (a) => { const l = N3(a) || 1; return M3(a, 1 / l); };
const lp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
let CID = 0;
const rid = (p) => `${p}${CID++}`;
export function resetIds() { CID = 0; L.resetIds(); }

// ---------------------------------------------------------------- colours (DESIGN-PEOPLE.md 4, "Colours"): [base/warm, moonlit]
const TAB = {
  skin: ["#c9c0d8", "#b9b3da"], skinS: ["#9d92b8", "#8d86bd"], blush: ["#d08aa8", "#c886b4"],
  cloth: ["#f1eee6", "#dfe9fb"], clothS: ["#c9c2b8", "#9fb0e4"], hood: ["#3a2a5a", "#2c2466"], hoodM: ["#8a7fb0", "#6a62b0"], eyeDim: ["#a9a6cc", "#9aa3d6"],
  hair: ["#f4f1ea", "#eef2ff"], hairS: ["#cfc8c0", "#b4bfe8"],
  shawl: ["#96308c", "#8a2f8f"], shawlS: ["#6a2068", "#5f2070"],
  dress: ["#17606a", "#135a6e"], dressS: ["#0f434e", "#0d3e54"], frost: ["#dff3f5", "#9fd6e6"],
  apron: ["#d8d0e0", "#c9c2ea"], apronS: ["#aaa0bd", "#9990d2"], patch: ["#2f3fa8", "#2c3a9a"], dots: ["#fff0d2", "#cdd9f7"],
  belt: ["#5a3a34", "#5a3a4a"], beltS: ["#3e2824", "#3e2838"],
  steel: ["#aab4c4", "#a9bcde"], steelS: ["#70798c", "#6f82b4"], steelH: ["#f4f6fa", "#f2f7ff"],
  sack: ["#b8935a", "#9c8a86"], sackS: ["#8a6a3e", "#6f6078"], twine: ["#e0cfa0", "#d8c9b8"],
  straw: ["#ffd23f", "#f4d35e"], strawS: ["#c9983a", "#c9983a"],
  blade: ["#e8edf2", "#e3ecf8"], bladeS: ["#a9b4c4", "#9fb2d6"], glint: ["#ffffff", "#ffffff"], handle: ["#6b4634", "#5a4266"], handleS: ["#4a2f2a", "#3e2c4c"],
  shoe: ["#2e2233", "#2a2148"], shoeLine: ["#5a4a60", "#5a4f8a"], buckle: ["#c9cdd6", "#b9c6e2"], stock: ["#a79cb0", "#8d86bd"], stockS: ["#7f748c", "#6a63a0"],
  goose: ["#f08a2c", "#e0863f"], gooseS: ["#c2601f", "#a85a3c"], gooseLine: ["#a8552a", "#8a4a3a"], claw: ["#4a2a3a", "#3a2448"],
  eyeW: ["#efe9e0", "#d5dcf5"], iris: ["#d9b24a", "#e3c15a"], irisShade: ["#b89a4e", "#b89a4e"],
  teeth: ["#efe6c8", "#cfd3e8"], tongue: ["#c96a8e", "#b9689e"], mouthIn: ["#5a1f30", "#3a1a40"], lip: ["#8a4a44", "#7a4a6e"],
  bowl: ["#e8dcc4", "#c9cfe4"], bowlS: ["#bfae92", "#9aa3c8"], porridge: ["#efe6c8", "#d5dcf5"],
};
const EXEMPT = new Set(["blade", "bladeS", "glint", "straw", "strawS", "goose", "gooseS", "gooseLine", "claw"]);   // keep their moonlit colours at the door
function palette(light) {
  const idx = light === "warm" ? 0 : 1, o = {};
  for (const k in TAB) { const c = TAB[k][idx]; o[k] = light === "door" && !EXEMPT.has(k) ? mix(c, "#2a2466", 0.35) : c; }
  o.rim = "#bfe0ff"; o.rimW = 1.5; o.useRim = light !== "warm";
  return o;
}

// ---------------------------------------------------------------- projection: world (lat, f, h) -> screen (x, y = -h, d = depth toward the camera)
const VIEWS = { front: 0, "3q": 35, "3qL": -35, side: 90, sideL: -90, back: 180 };
const camOf = (yaw) => ({ yaw, c: Math.cos(yaw * RAD), s: Math.sin(yaw * RAD) });
const pr = (C, p) => ({ x: p[0] * C.c + p[1] * C.s, y: -p[2], d: p[1] * C.c - p[0] * C.s });
function hull(P) {
  const p = P.map((q) => ({ x: q.x, y: q.y })).sort((a, b) => a.x - b.x || a.y - b.y);
  if (p.length < 3) return p;
  const cr = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x), lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  up.pop(); lo.pop(); return lo.concat(up);
}
function thin(P, gap = 0.5) {   // drop near-duplicates, then split long edges so the spline cannot bulge on a straight run
  const o = []; for (const q of P) if (!o.length || Math.hypot(q.x - o[o.length - 1].x, q.y - o[o.length - 1].y) > gap) o.push(q);
  const r = []; for (let i = 0; i < o.length; i++) { const a = o[i], b = o[(i + 1) % o.length], d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(d / 4); r.push(a); for (let j = 1; j < n; j++) r.push({ x: a.x + (b.x - a.x) * j / n, y: a.y + (b.y - a.y) * j / n }); }
  return r;
}
function smoothD(P, closed = true) {
  const N = P.length; if (N < 3) return "";
  let d = `M${pt(P[0])}`;
  const g = (i) => P[closed ? (i + N) % N : Math.max(0, Math.min(N - 1, i))];
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    d += `C${f2(p1.x + (p2.x - p0.x) / 6)},${f2(p1.y + (p2.y - p0.y) / 6)} ${f2(p2.x - (p3.x - p1.x) / 6)},${f2(p2.y - (p3.y - p1.y) / 6)} ${pt(p2)}`;
  }
  return d + (closed ? "Z" : "");
}
const hullD = (P, gap = 0.6) => smoothD(thin(hull(P), gap));
function inPoly(p, H) { let c = false; for (let i = 0, j = H.length - 1; i < H.length; j = i++) if ((H[i].y > p.y) !== (H[j].y > p.y) && p.x < (H[j].x - H[i].x) * (p.y - H[i].y) / (H[j].y - H[i].y) + H[i].x) c = !c; return c; }
function polyGap(A, B) {   // 0 when the two polygons overlap, else the smallest vertex-to-edge distance
  if (A.some((p) => inPoly(p, B)) || B.some((p) => inPoly(p, A))) return 0;
  const seg = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, u = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)); return Math.hypot(p.x - a.x - u * dx, p.y - a.y - u * dy); };
  let m = 1e9;
  for (const [X, Y] of [[A, B], [B, A]]) for (const p of X) for (let i = 0; i < Y.length; i++) m = Math.min(m, seg(p, Y[i], Y[(i + 1) % Y.length]));
  return m;
}

// ---------------------------------------------------------------- state: defaults, expression keys, pose presets
const DEF = {
  x: 540, y: 1700, k: 4, flip: 1, light: "moon", key: 1, view: "front", yaw: null, pose: null, face: null,
  bend: 0.3, crouch: 0, lean: 0, gait: null, stride: 50, gSwing: 70, webSpread: 1, handL: null, handR: null, handPoseL: "H1", handPoseR: "H1", handStyle: null,
  headTurn: 0, headTilt: 0, headNod: 0, hoodShade: 1, eyeOpen: 0.65, look: 0, lookY: 0, blink: 0, autoBlink: 1, browIn: 0, browOut: 0, browLow: 0, browAsym: 0,
  sniff: 0, sniffRate: 4, noseTwitch: 0, nostril: 0, smile: 0, talk: 0, mouth: "rest", cheek: 0, gulp: 0, tongue: 0, tongueAng: 0, squint: 0, eyesShut: null, noseDot: 0, mouthShift: 0,
  knife: "low", knifeRaise: 0, glint: 0.3, sparkle: 0, chainOut: 0, chainSwing: 0, needleOut: 0, sackTip: 0, spill: 0, strawRate: 0.3, breathe: 1, hairSway: 1, tailSway: 0, fringeWag: 0,
  bowl: null, silhouette: null, strawBits: null, weight: 1,
};
export const FACES = {   // DESIGN-PEOPLE.md 4 "Face" table
  "P-search": { eyeOpen: 0.65, mouth: "rest", browIn: 0, browOut: 0 },
  "P-sniff": { eyeOpen: 0.3, browIn: 1, sniff: 1, nostril: 1, mouth: "o", autoBlink: 0 },
  "P-sausage-sau": { eyeOpen: 1.0, cheek: 0.4, browIn: 0.5, browOut: 0.7, mouth: "wide", look: 0.2, lookY: -0.4, autoBlink: 0 },
  "P-sausage": { eyeOpen: 1.0, cheek: 0.4, browIn: 0.5, browOut: 0.7, smile: 1, mouth: "smile", look: 0.2, lookY: -0.4, autoBlink: 0 },
  "P-verdict": { eyeOpen: 0.5, browLow: 1, mouth: "rest", autoBlink: 0 },
  "P-weigh": { eyeOpen: 0.75, browAsym: 1, mouth: "purse", mouthShift: 1, look: 0.7 },
  "P-bliss": { eyesShut: "crescent", cheek: 0.8, smile: 0.35, mouth: "smile", autoBlink: 0 },
  "P-warn": { eyeOpen: 0.7, headNod: 22, lookY: 1, smile: 0.4, mouth: "smile", browAsym: 1, autoBlink: 0 },
};
// hand targets are rig cm from the floor point: lat (+ her left), f (+ forward), h
export const POSES = {
  "foot-shadows": { kind: "shadows" },
  "door-gap": { view: "front", light: "door", bend: 0.45, hoodShade: 1, face: "P-search", eyeOpen: 0.3, knife: "low", glint: 0.5, sparkle: 1, handL: { lat: 25, f: 8, h: 130 }, handPoseL: "H3", handR: { lat: -17, f: 8, h: 95 }, handPoseR: "H2" },
  "long-shadow": { view: "side", bend: 0.5, knife: "low", handR: { lat: -15, f: 38, h: 80 }, handPoseR: "H2", silhouette: { color: "#0b0716", stretch: [1.8, 1] } },
  "comes-in": { view: "3q", bend: 0.45, gait: 0.82, hoodShade: 0.6, face: "P-search", headTurn: 18, knife: "low", handR: { lat: -17, f: 10, h: 82 }, handPoseR: "H2", webSpread: 1.15 },
  "sniff-leni": { view: "3q", yaw: 55, bend: 0.9, crouch: 0.4, hoodShade: 0.5, face: "P-sniff", knife: "behind", handR: { lat: -16, f: -14, h: 70 }, handPoseR: "H2", handL: { lat: 20, f: 46, h: 72 }, handPoseL: "H3", sniff: 1, headTurn: -10 },
  "quilt-back": { view: "3q", bend: 0.7, crouch: 0.15, hoodShade: 0.4, eyeOpen: 0.65, lookY: -1, knife: "low", handR: { lat: -17, f: 10, h: 70 }, handPoseR: "H2", handL: { lat: 10, f: 46, h: 62 }, handPoseL: "H6", glint: 0.6 },
  "sausage": { view: "side", bend: 1.0, crouch: 0.65, hoodShade: 0.1, face: "P-sniff", knife: "low", handR: { lat: -17, f: 14, h: 50 }, handPoseR: "H2", chainSwing: 10 },
  "verdict-knife": { view: "3q", bend: 0.5, hoodShade: 0.35, face: "P-verdict", knife: "up", knifeRaise: 1, glint: 0.9, sparkle: 1, handR: { lat: -26, f: 8, h: 150 }, handPoseR: "H2" },
  "verdict-straw": { view: "3q", bend: 0.5, hoodShade: 0.35, face: "P-verdict", knife: "up", knifeRaise: 1, sackTip: 0.8, spill: 1, strawRate: 6, handR: { lat: -20, f: 22, h: 150 }, handPoseR: "H2", handL: "sack", handPoseL: "H6" },
  "verdict-chain": { view: "3qL", bend: 0.5, hoodShade: 0.35, face: "P-verdict", knife: "up", knifeRaise: 1, chainOut: 1, chainSwing: 0, handL: { lat: 14, f: 25, h: 110 }, handPoseL: "H5", handR: { lat: -26, f: 8, h: 150 }, handPoseR: "H2" },
  "the-hold": { view: "3qL", bend: 0.45, hoodShade: 0.3, eyeOpen: 0.65, shutL: 1, headNod: -10, needleOut: 1, chainOut: 1, chainSwing: 4, knife: "belt", handL: { lat: 16, f: 50, h: 175 }, handPoseL: "H6", glint: 0.6 },
  "bowl-arrives": { view: "3q", bend: 0.5, hoodShade: 0.35, headNod: -10, browIn: 0.8, browOut: 0.9, eyeOpen: 0.95, noseTwitch: 1, nostril: 1, sniff: 0.6, knife: "low", handR: { lat: -17, f: 10, h: 82 }, handPoseR: "H2", handL: { lat: 17, f: 12, h: 90 }, handPoseL: "H1" },
  "weigh": { view: "3q", bend: 0.55, hoodShade: 0.35, face: "P-weigh", headTurn: 25, knife: "low", handR: { lat: -17, f: 8, h: 42 }, handPoseR: "H2", handL: { lat: 9, f: 14, h: 124 }, handPoseL: "H1" },
  "eat": { view: "side", bend: 0.6, hoodShade: 0.25, face: "P-bliss", headNod: 20, knife: "belt", handPoseL: "H5", handPoseR: "H5", bowl: { hf: 1, df: 10, dh: -2.5, tilt: 0 }, cheek: 0.2 },
  "eat-slurp": { view: "side", bend: 0.6, hoodShade: 0.25, face: "P-bliss", headNod: 14, knife: "belt", handPoseL: "H5", handPoseR: "H5", bowl: { hf: 1, df: 13.5, dh: 4.5, tilt: -50 }, cheek: 1 },
  "eat-lick": { view: "front", bend: 0.5, hoodShade: 0.2, eyeOpen: 0.9, mouth: "rest", knife: "belt", handPoseL: "H5", handPoseR: "H5", bowl: { hf: 1, df: 6, dh: -2, tilt: 0, kind: "base", rel: "mouth", dx: 0, dy: 3.5 }, tongue: 0 },
  "tap": { view: "3q", bend: 0.9, crouch: 0.4, hoodShade: 0.1, face: "P-warn", knife: "tap", handR: { lat: -12, f: 34, h: 90 }, handPoseR: "H2", glint: 0.5 },
  "leave": { view: "back", bend: 0.7, crouch: 0.1, gait: 0.87, hoodShade: 1, headTurn: 25, knife: "belt", chainOut: 0.45, chainSwing: 8, strawRate: 5, handL: { lat: 16, f: 12, h: 108 }, handPoseL: "H2" },
};
function norm(st) {
  const pz = st.pose ? POSES[st.pose] : null;
  if (st.pose && !pz) throw new Error("perchta: unknown pose " + st.pose);
  const faceKey = st.face ?? pz?.face;
  const S = Object.assign({}, DEF, pz || {}, faceKey ? FACES[faceKey] || {} : {}, st);
  if (S.pose && pz) { for (const k in st) S[k] = st[k]; }
  S.yaw = S.yaw ?? VIEWS[S.view] ?? 0; S.handStyle = S.handStyle ?? (S.k >= 7 ? "lobes" : "mitt");
  return S;
}

// ---------------------------------------------------------------- 3D helpers, rings, 2-bone IK
function ringPts(C, r, N = 18) { const o = []; for (let i = 0; i < N; i++) { const t = i / N * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t); o.push(pr(C, [r.c[0] + r.a[0] * c + r.b[0] * s, r.c[1] + r.a[1] * c + r.b[1] * s, r.c[2] + r.a[2] * c + r.b[2] * s])); } return o; }
const ringsHull = (C, rings, N = 18) => hull(rings.flatMap((r) => ringPts(C, r, N)));
const ringAt = (sp, rx, rz, lat = 0, f = 0, h = 0) => ({ c: [sp.lat + lat, sp.f + f, sp.h + h], a: [rx, 0, 0], b: [0, rz * sp.dh, -rz * sp.df] });
function ik2(hip, tgt, L1, L2, pole) {
  const d0 = S3(tgt, hip); let d = N3(d0); const dm = L1 + L2 - 0.05; let T = tgt;
  if (d > dm) { T = A3(hip, M3(d0, dm / d)); d = dm; }
  if (d < 1) d = 1;
  const u = U3(S3(T, hip)), a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  let p = S3(pole, M3(u, D3(pole, u))); if (N3(p) < 1e-3) p = [0, 1, 0]; p = U3(p);
  return { mid: A3(A3(hip, M3(u, a)), M3(p, h)), end: T };
}

// ---------------------------------------------------------------- skeleton (side plane f, h; lat for lean) + gait
function gaitState(S) {   // FABLE-CHECK 9: both feet travel 50 per cycle and slide back at the floor's speed (planted drift 0); the limp is in time and height
  const g = ((S.gait % 1) + 1) % 1, A = S.stride, sS = 0.7 * A, o = { lean: 0, sink: 0, nod: 0, bounce: 0, wag: 0, chainSw: 0, web: S.webSpread };
  let sf, sh = 0, sp = 0;   // shoe: swing 0.00-0.30 with a lift of 4, then planted
  if (g < 0.3) { const s = g / 0.3, e = sm(0, 1, s); sf = lerp(-sS / 2, sS / 2, e); sh = 4 * Math.sin(Math.PI * s); sp = 14 * Math.sin(Math.PI * s) * (s < 0.5 ? 1 : -0.5); }
  else sf = sS / 2 - A * (g - 0.3);
  let gf, gh = 0, gp = 0, gweb = 1, knee = 0;   // goose: swing 0.50-0.80 with a lift of 26 and a 2-frame hang at the top, folded foot toes-down 30 deg
  if (g >= 0.5 && g < 0.8) { const s = (g - 0.5) / 0.3; gf = lerp(-sS / 2, sS / 2, sm(0, 1, s)); knee = s < 0.34 ? sm(0, 0.34, s) : s < 0.66 ? 1 : 1 - sm(0.66, 1, s); gh = 26 * knee; gp = -30 * knee; gweb = s < 0.75 ? 1 - sm(0, 0.25, s) : lerp(0, 1.15, (s - 0.75) / 0.25); }
  else { const gw = g >= 0.8 ? g : g + 1; gf = sS / 2 - A * (gw - 0.8); gweb = (gw - 0.8) * 19.2 < 3 ? 1.15 : 1; }
  o.shoe = { f: sf, h: sh, pitch: sp }; o.goose = { f: gf, h: gh, pitch: gp, knee }; o.web = gweb;
  const gw2 = g >= 0.8 ? g : g + 1, kn = (gg) => { const q = ((gg % 1) + 1) % 1; if (q < 0.5 || q >= 0.8) return 0; const s = (q - 0.5) / 0.3; return s < 0.34 ? sm(0, 0.34, s) : s < 0.66 ? 1 : 1 - sm(0.66, 1, s); };
  const con = (c) => { const d = Math.abs(((g - c + 0.5) % 1 + 1) % 1 - 0.5); return d < 0.08 ? Math.cos(d / 0.08 * Math.PI / 2) ** 2 : 0; };
  o.sink = 2 * (con(0.8) + con(0.3)) - 3 * knee;   // hips down 2 at each contact, up 3 at the goose leg's mid-swing
  o.pitch = 3 * knee;   // trunk pitches 3 deg forward as the leg lifts, back on the slap
  o.lean = 0;
  o.nod = g >= 0.8 + 0.104 || g < 0.1 ? 4 * Math.sin(Math.PI * clamp(((g - 0.904 + 1) % 1) / 0.16)) : 0;   // two frames after the slap
  const ga = ((g - 0.8 + 1) % 1) * 1.6;   // seconds since the slap
  const pulse = (lag, amp, fall) => { const a = ga - lag; return a > 0 ? amp * Math.exp(-a * fall) * Math.cos(a * 22) : 0; };
  o.bounce = Math.max(0, pulse(3 / 12, 2, 5)); o.wag = pulse(0.05, 10, 4); o.chainSw = 8 * Math.exp(-ga * 1.5) * (ga < 1.4 ? 1 : 0.2);
  o.swing = clamp(gf / (sS / 2), -1, 1); o.trail = 6;   // the knife hand swings 8 fore and aft against the goose leg; the back hem trails 6
  o.age = ga;
  return o;
}
function skeleton(S, t) {
  const gs = S.gait != null ? gaitState(S) : null;
  const bend = S.bend, th = (bend * 70 + (S.gait != null ? gaitState(S).pitch : 0)) * RAD, hunch = 20 * RAD, cr = S.crouch;
  const lean = (S.lean + (gs ? gs.lean : 0)) * RAD;
  const hipH = 104 + 0 - 30 * cr - (gs ? gs.sink : 0) + (S.breathe ? 0.4 * Math.sin(t * 2 * Math.PI / 4.5) * S.breathe : 0);
  const hipF = -cr * 6;
  const sp = [], N = 16; let f = hipF, h = hipH, lat = 0;
  sp.push({ lat, f, h, df: Math.sin(th), dh: Math.cos(th) });
  for (let i = 1; i <= N; i++) {
    const s = i / N, a = th + hunch * sm(0.3, 1, s - 0.5 / N), df = Math.sin(a), dh = Math.cos(a);
    f += 4 * df; h += 4 * dh; lat += 4 * Math.sin(lean);
    sp.push({ lat, f, h, df, dh });
  }
  const at = (cm) => { const u = clamp(cm / 64) * N, i = Math.min(N - 1, Math.floor(u)), a = sp[i], b = sp[i + 1], w = u - i; return { lat: lerp(a.lat, b.lat, w), f: lerp(a.f, b.f, w), h: lerp(a.h, b.h, w), df: lerp(a.df, b.df, w), dh: lerp(a.dh, b.dh, w) }; };
  const collar = sp[N], Th = Math.atan2(collar.df, collar.dh), ThD = Th / RAD;
  const nAng = (25 + 1.12 * ThD) * RAD, neckTop = [collar.lat, collar.f + 6 * Math.sin(nAng), collar.h + 6 * Math.cos(nAng)];
  const phi = (4 + 0.3 * ThD + S.headNod + (gs ? gs.nod : 0)) * RAD;
  const HC = 15.4, headC = [neckTop[0], neckTop[1] + HC * Math.sin(phi), neckTop[2] + HC * Math.cos(phi)];
  const K = { sp, at, hipH, hipF, collar, Th, neckTop, phi, headC, gs, belt: at(10), waist: at(10), N };
  const shoulder = (side) => { const p = at(60); return [p.lat + side * 14.5, p.f - 1, p.h - 1 - side * 1.0 * S.weight]; };   // weight on the shoe: shoulders tilted 4 deg (left lower)
  K.sh = { l: shoulder(1), r: shoulder(-1) };
  { const fw = [Math.cos(phi), -Math.sin(phi)], up = [Math.sin(phi), Math.cos(phi)]; K.hf = { fw, up }; K.mouthRig = [headC[0], headC[1] + 10 * fw[0] - 8.6 * up[0], headC[2] + 10 * fw[1] - 8.6 * up[1]]; }
  return K;
}

// ---------------------------------------------------------------- drawing helpers: fill + ink + one shade shape + rim
function bbox(P) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); } return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 }; }
// pts = silhouette points (screen cm). side: rig sign of the LIT side (shade goes to the other)
function blob(S, P, fill, shadeCol, o = {}) {
  const Hh = thin(hull(P), o.gap ?? 0.6), d = smoothD(Hh), b = bbox(Hh), ol = o.ol ?? 1.2;
  let s = `<path d="${d}" fill="${fill}"/>`;
  const lit = S.litSide;
  if (shadeCol && o.shade !== false) {
    const id = rid("cs"), w = b.w * (o.shadeW ?? 0.33), x0 = lit > 0 ? b.x0 - 2 : b.x1 + 2, xe = lit > 0 ? b.x0 + w : b.x1 - w, bulge = (lit > 0 ? 1 : -1) * b.w * 0.06;
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="M${f2(x0)},${f2(b.y0 - 2)} L${f2(xe)},${f2(b.y0 - 2)} Q${f2(xe + bulge)},${f2((b.y0 + b.y1) / 2)} ${f2(xe)},${f2(b.y1 + 2)} L${f2(x0)},${f2(b.y1 + 2)} Z" transform="" fill="${shadeCol}" clip-path="url(#${id})"/>`.replace("<path d=\"M", "<path d=\"M");
  }
  if (S.P.useRim && o.rim !== false) s += rimOf(S, d, b, o.rimFrac);
  s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${ol}" stroke-linejoin="round"/>`;   // INK last: the rim lies INSIDE the contour (no second pale outline)
  return { svg: s, d, hull: Hh, b };
}
// lit side = where the key light is: shade on the other. the shade polygon above is drawn on the side away from litSide
function rimOf(S, d, b, frac = 0.16) {
  const id = rid("cr"), lit = S.litSide, w = Math.max(1.5, b.w * frac), x = lit > 0 ? b.x1 - w : b.x0 - 1;
  const id2 = rid("cq");
  return `<clipPath id="${id}"><rect x="${f2(x)}" y="${f2(b.y0 - 2)}" width="${f2(w + 1)}" height="${f2(b.h + 4)}"/></clipPath><clipPath id="${id2}"><path d="${d}"/></clipPath><g clip-path="url(#${id2})"><path d="${d}" fill="none" stroke="${S.P.rim}" stroke-width="${f2(S.P.rimW * 2 + 1.2)}" stroke-linejoin="round" clip-path="url(#${id})"/></g>`;
}
const poly = (P, fill, o = {}) => `<path d="${smoothD(P, true)}" fill="${fill}" ${o.noline ? "" : `stroke="${INK}" stroke-width="${o.ol ?? 0.7}"`} stroke-linejoin="round"${o.op ? ` opacity="${o.op}"` : ""}/>`;
const line = (P, col, w, o = {}) => `<path d="${o.straight ? "M" + P.map(pt).join(" L") : smoothD(P, false)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o.op ? ` opacity="${o.op}"` : ""}/>`;
const inkLine = (P, col, w, o = {}) => line(P, INK, w + 1.2, o) + line(P, col, w, o);
const ell = (c, rx, ry, fill, o = {}) => `<ellipse cx="${f2(c.x)}" cy="${f2(c.y)}" rx="${f2(rx)}" ry="${f2(ry)}" fill="${fill}"${o.noline ? "" : ` stroke="${INK}" stroke-width="${o.ol ?? 0.7}"`}${o.rot ? ` transform="rotate(${f2(o.rot)} ${f2(c.x)} ${f2(c.y)})"` : ""}${o.op ? ` opacity="${o.op}"` : ""}/>`;

// ---------------------------------------------------------------- skirt, belt, apron, shawl, sack
function skirtGeom(S, K, t) {
  const bc = K.belt, hemH = 8 - 5 * S.crouch, hemF = K.hipF * 0.2 - 3 + S.crouch * 4, M = [];
  const rings = [], N = 10, kn = K.goose?.kneeP, trail = K.gs ? K.gs.trail : 0, knAmt = K.gs ? K.gs.goose.knee : 0, crb = S.crouch;
  for (let i = 0; i <= N; i++) {
    const u = i / N, cf = lerp(bc.f, hemF, u ** 1.4), ch = lerp(bc.h, hemH + 0.5, u), rx = (18 + 14 * (1 - (1 - u) ** 4)) * (1 + 0.12 * S.crouch * u), rz0 = 10.5 + 14 * u ** 1.3 + S.crouch * 6 * u;
    let f = cf, rz = rz0;
    if (knAmt > 0.02) { const push = 18 * knAmt * Math.exp(-(((ch - 67) / 11) ** 2)) + 14 * knAmt * u ** 3; f += push / 2; rz += push / 2; }   // the knee is the skirt's CONTOUR: front out by up to 18 at h 60-75, hem swinging forward
    if (trail) { f -= trail / 2 * u ** 3; rz += trail / 2 * u ** 3; }
    if (crb > 0.02) { const kp = (8 + 22 * crb) * Math.exp(-(((ch - 58) / 14) ** 2)) + 10 * crb / 0.65 * u ** 6; f += kp / 2; rz += kp / 2; }   // crouch: knees push the front line out 8 + 22 x crouch; the hem pools 10 past the feet
    rings.push({ c: [0, f, ch], a: [rx, 0, 0], b: [0, rz, 0], u, rx, rz, f, h: ch });
  }
  return { rings, hemH, hemF, at: (u, lat) => { const i = Math.min(N - 1, Math.floor(u * N)), w = u * N - i, a = rings[i], b = rings[i + 1], rx = lerp(a.rx, b.rx, w), rz = lerp(a.rz, b.rz, w), f = lerp(a.f, b.f, w), h = lerp(a.h, b.h, w); return [lat, f + rz * Math.sqrt(Math.max(0, 1 - (lat / rx) ** 2)), h]; } };
}
function skirtSvg(S, K, SK, t) {
  const C = S.C, P = S.P; let pts = ringsHull(C, SK.rings, 20);
  if (Math.abs(C.s) > 0.3) pts.push(pr(C, [0, SK.hemF - SK.rings[10].rz - 6, 5]), pr(C, [0, SK.hemF - SK.rings[10].rz - 5, SK.hemH + 4]));
  const b = blob(S, pts, P.dress, P.dressS, { shadeW: 0.33 });
  // scalloped hem: 5 shallow scallops along the lower edge, frost line above; over the goose foot the hem is worn up to 16 (12 in the side view), the others stay 8 (FABLE-CHECK 5)
  const hb = b.b, x0 = hb.x0 + 0.5, x1 = hb.x1 - 0.5, nS = 5, w = (x1 - x0) / nS, gx = (x0 + x1) / 2 - 18 * C.c, worn = Math.max(lerp(16, 12, C.s * C.s) * (1 - S.crouch * 0.5), K.gs ? 8 + 14 * K.gs.goose.knee : 0);
  const yi = Array.from({ length: nS }, (_, i) => -Math.max(SK.hemH, Math.abs(x0 + w * (i + 0.5) - gx) < 21 + 6 * Math.abs(C.s) ? worn : 0) + 0.5);
  let d = `M${f2(x0)},${f2(yi[0] - 1)} L${f2(x0)},${f2(yi[0])}`, fr = `M${f2(x0)},${f2(yi[0] - 1.2)}`, cl = `M${f2(x0 - 30)},-400 L${f2(x1 + 30)},-400 L${f2(x1 + 30)},${f2(yi[nS - 1] + 3)} L${f2(x1)},${f2(yi[nS - 1] + 3)}`;
  for (let i = 0; i < nS; i++) { const y = yi[i], yn = yi[Math.min(nS - 1, i + 1)], xa = x0 + w * i, xb = x0 + w * (i + 1); if (i) { d += ` L${f2(xa)},${f2(y)}`; fr += ` L${f2(xa)},${f2(y - 1.2)}`; }
    d += ` Q${f2(xa + w * 0.5)},${f2(y + 3.6)} ${f2(xb)},${f2(y)}`; fr += ` Q${f2(xa + w * 0.5)},${f2(y + 2.3)} ${f2(xb)},${f2(y - 1.2)}`; }
  for (let i = nS - 1; i >= 0; i--) cl += ` L${f2(x0 + w * (i + 1))},${f2(yi[i] + 1.5)} L${f2(x0 + w * i)},${f2(yi[i] + 1.5)}`;
  d += ` L${f2(x1)},${f2(yi[nS - 1] - 1)} Z`;
  const cid = rid("ch"); b.svg = `<clipPath id="${cid}"><path d="${cl}Z"/></clipPath><g clip-path="url(#${cid})">${b.svg}</g>`;
  b.svg += `<path d="${d}" fill="${P.dress}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/><path d="${fr}" fill="none" stroke="${P.frost}" stroke-width="0.8" stroke-linecap="round"/>`;
  // tension folds from the knee bulge to the hem (lifted goose leg, crouch)
  { const kk = Math.max(K.gs ? K.gs.goose.knee : 0, S.crouch * 1.4); if (kk > 0.1) for (const lat of [-4, 5]) b.svg += line([0.38, 0.55, 0.78, 0.96].map((u) => pr(C, SK.at(u, lat * (1 + u * 0.4)))), P.dressS, 0.7, { op: Math.min(0.9, kk) }); }
  // two long fold lines
  for (const lat of [-9, 8]) b.svg += line([0.12, 0.4, 0.7, 0.92].map((u) => pr(C, SK.at(u, lat * (1 + u)))), P.dressS, 0.6, { op: 0.8 });
  return b;
}
function beltSvg(S, K, SK) {
  const C = S.C, P = S.P, a = K.belt, rings = [ringAt(a, 17.8, 11.3, 0, 0, -1.75), ringAt(a, 17.8, 11.3, 0, 0, 1.75)];
  const b = blob(S, ringsHull(C, rings, 16), P.belt, P.beltS, { shadeW: 0.3, ol: 0.9, rim: false });
  return b.svg;
}
function apronSvg(S, K, SK) {
  const C = S.C, P = S.P; if (C.c < 0.05) return "";
  const hBot = 30, uB = (K.belt.h - hBot) / (K.belt.h - SK.hemH), pts = [], N = 7;
  const surf = (u, lat) => pr(C, SK.at(u, lat));
  for (let i = 0; i <= N; i++) pts.push(surf(uB * i / N, -11));
  pts.push(surf(uB, -5), surf(uB, 0), surf(uB, 5));
  for (let i = N; i >= 0; i--) pts.push(surf(uB * i / N, 11));
  let s = poly(pts, P.apron, { ol: 0.8 });
  for (const lat of [-3.2, 4.2]) s += line([0.1, 0.3, 0.55, 0.85].map((v) => surf(uB * v, lat)), P.apronS, 0.6);
  // patch 7 x 6 of blue dotted cloth at the lower corner (her left)
  const pch = [surf(uB * 0.99, 4), surf(uB * 0.99, 11), surf(uB * 0.99 - 0.05, 11), surf(uB * 0.99 - 0.05, 4)].map((p, i) => ({ x: p.x, y: p.y + (i < 2 ? 0 : -6) }));
  s += poly([{ x: pch[3].x, y: pch[3].y }, { x: pch[2].x, y: pch[2].y }, { x: pch[1].x, y: pch[1].y }, { x: pch[0].x, y: pch[0].y }], P.patch, { ol: 0.6 });
  const cx = (pch[0].x + pch[1].x) / 2, cy = pch[0].y - 3;
  for (const [dx, dy] of [[-2, -1.4], [0.6, -1.8], [2.2, 0], [-0.8, 0.8], [1, 1.9]]) s += `<circle cx="${f2(cx + dx * Math.abs(C.c))}" cy="${f2(cy + dy)}" r="0.45" fill="${P.dots}"/>`;
  return s;
}
function shawlGeom(S, K) {
  const a = K.at, rs = [[8, 14, 9], [12, 15.8, 10], [26, 20.5, 10.6], [44, 24.6, 10.4], [52, 25, 10.2], [56, 22, 9.6], [60, 15, 8.4], [62.5, 9.8, 7.2], [64, 6.5, 6]];
  return rs.map(([cm, rx, rz]) => ringAt(a(cm), rx, rz));
}
function shawlSvg(S, K, t) {
  const C = S.C, P = S.P, rings = shawlGeom(S, K), b = blob(S, ringsHull(C, rings, 20), P.shawl, P.shawlS, { shadeW: 0.33 });
  let s = b.svg;
  if (C.c > 0.05) {   // the X: two fold LINES (0.6, shade #5f2070), not outlined bands
    const surf = (cm, lat) => { const sp = K.at(cm); const rx = 22, rz = 10.6; return pr(C, [sp.lat + lat, sp.f + rz * sp.dh * Math.sqrt(Math.max(0, 1 - (lat / rx) ** 2)), sp.h - rz * sp.df * Math.sqrt(Math.max(0, 1 - (lat / rx) ** 2))]); };
    s += line([surf(52, -17), surf(34, -5), surf(14, 14)], P.shawlS, 0.6) + line([surf(52, 17), surf(34, 5), surf(14, -14)], P.shawlS, 0.6);
  }
  return { svg: s, b };
}
function shawlPoint(S, K, SK, t) {
  const C = S.C, P = S.P, sp = K.at(52), a = K.belt, hb = a.h - 24, f = SK.at(0.45, 0)[1] - SK.rings[4].rz * 2 - 0;
  const back = (lat, cm) => { const q = K.at(cm); return [q.lat + lat, q.f - 10.6 * q.dh, q.h + 10.6 * q.df]; };
  const top = [back(-17, 48), back(17, 48)], apex = [0, SK.at(0.5, 0)[1] - SK.rings[5].rz + 2.2, a.h - 22];
  const pts = [pr(C, top[0]), pr(C, top[1]), pr(C, apex)];
  const hullP = thin(hull([...pts, pr(C, back(0, 40)), pr(C, back(-9, 22)), pr(C, back(9, 22))]), 0.3);
  let s = `<path d="${smoothD(hullP)}" fill="${S.P.shawl}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>`;
  for (let i = 0; i < 7; i++) {   // fringe: 7 rounded tabs along the two lower edges, wagging one after another
    const e = (i + 0.5) / 7, lr = i < 4 ? [pts[0], pts[2], 1 - i / 3.5 * 0.5] : null;
    const p0 = e < 0.5 ? pts[0] : pts[2], p1 = e < 0.5 ? pts[2] : pts[1], w = e < 0.5 ? e * 2 : (e - 0.5) * 2, x = lerp(p0.x, p1.x, w), y = lerp(p0.y, p1.y, w), wg = (S.fringeWag || 0) * Math.sin(-i * 0.9 + t * 14) * RAD;
    s += `<path d="M${f2(x - 1.3)},${f2(y)} q${f2(Math.sin(wg) * 3)},3.4 ${f2(2.6)},0 z" fill="${S.P.shawl}" stroke="${INK}" stroke-width="0.6" transform="rotate(${f2(S.fringeWag ? Math.sin(-i * 0.9 + t * 14) * S.fringeWag : 0)} ${f2(x)} ${f2(y)})"/>`;
  }
  return s;
}
function sackRings(S, K) {
  const B = K.at(10), up = K.at(46), ang = Math.atan2(up.df, up.dh) * 0.72 + 4 * RAD, dir = [0, Math.sin(ang), Math.cos(ang)], perp = [0, Math.cos(ang), -Math.sin(ang)], rings = [], T = S.sackTip, bounce = S.bounceNow || 0;
  const base = [B.lat, B.f - 9 * B.dh - 15.5 * perp[1] * 0 - 12, B.h + 2 + bounce];
  const o = [B.lat, B.f - 11.5 * Math.cos(ang) + 0, B.h + 2 - 11.5 * 0];
  const c0 = [B.lat, B.f - 6 - 11 * Math.cos(ang), B.h - 2 + 11 * Math.sin(ang) + bounce];
  for (let i = 0; i <= 9; i++) {
    const u = i / 9, prof = u < 0.88 ? 23 * Math.sin(Math.PI * (0.08 + 0.8 * u ** 1.4)) ** 0.8 : lerp(15, 5, (u - 0.88) / 0.12), rx = Math.max(4.5, prof), rz = Math.max(3.5, rx * 0.68);
    const tip = T * u ** 2; let c = A3(c0, M3(dir, 70 * u)); c = [c[0] + 8 * u ** 3 + 26 * tip, c[1] + 34 * tip, c[2] - 24 * tip];
    rings.push({ c, a: [rx, 0, 0], b: M3(perp, rz), u, rx, rz, dir, perp });
  }
  return rings;
}
const sackAt = (R, u, al, extra = 0) => { const i = Math.min(R.length - 2, Math.floor(u * 9)), w = u * 9 - i, a = R[i], b = R[i + 1], c = lp3(a.c, b.c, w), rx = lerp(a.rx, b.rx, w), rz = lerp(a.rz, b.rz, w); const pe = a.perp; return { p: [c[0] + rx * Math.cos(al), c[1] + (rz + extra) * Math.sin(al) * pe[1], c[2] + (rz + extra) * Math.sin(al) * pe[2]], n: [Math.cos(al), Math.sin(al) * pe[1], Math.sin(al) * pe[2]] }; };
function sackSvg(S, K, t) {
  const C = S.C, P = S.P, R = sackRings(S, K), pts = ringsHull(C, R, 20), b = blob(S, pts, P.sack, P.sackS, { shadeW: 0.33 });
  let s = b.svg;
  // burlap weave dashes, three rows, where the surface faces the camera
  for (const u of [0.28, 0.46, 0.64]) for (let j = 0; j < 14; j++) {
    const al = j / 14 * 2 * Math.PI, A = sackAt(R, u, al), vis = A.n[1] * C.c - A.n[0] * C.s;
    if (vis < 0.3) continue;
    const a = pr(C, sackAt(R, u, al - 0.07).p), c = pr(C, sackAt(R, u, al + 0.07).p);
    s += `<path d="M${pt(a)} L${pt(c)}" stroke="${P.sackS}" stroke-width="0.7" stroke-linecap="round"/>`;
  }
  // rope tie at the mouth + the straw tuft: 7 stalks fanned above her left shoulder
  const m = R[9], tie = pr(C, lp3(R[8].c, R[9].c, 0.55)), top = pr(C, m.c), dirp = pr(C, A3(m.c, M3(m.dir, 12)));
  s += ell(tie, 4.5 * Math.max(0.35, Math.abs(C.c) * 0.7 + 0.3), 1.5, P.twine, { ol: 0.6 });
  const dx = dirp.x - top.x, dy = dirp.y - top.y, dl = Math.hypot(dx, dy) || 1, base = Math.atan2(dy, dx);
  const nSp = S.silhouette ? 5 : 7;
  if (S.sackTip < 0.3) for (let i = 0; i < nSp; i++) {
    const a = base + (S.silhouette ? (i - 2) * 25 / 2 * RAD : (i - 3) * 0.2 * (0.6 + 0.4 * Math.abs(C.c))), len = S.silhouette ? 12 : 14 + hash(i + 3) * 8;
    s += inkLine([top, { x: top.x + Math.cos(a) * len * 0.5 + (i - 3) * 0.2, y: top.y + Math.sin(a) * len * 0.5 }, { x: top.x + Math.cos(a) * len, y: top.y + Math.sin(a) * len }], P.straw, 0.7, {});
  }
  // the patch round the mouse hole at the lower right corner (her right), cross-stitched
  const hu = 0.17, A = sackAt(R, hu, -Math.PI * 0.62), vis = A.n[1] * C.c - A.n[0] * C.s;
  if (vis > 0.1) {
    const q = (du, dl2) => pr(C, sackAt(R, hu + du, -Math.PI * 0.62 + dl2).p), pc = pr(C, A.p);
    s += poly([q(-0.06, -0.3), q(-0.06, 0.3), q(0.06, 0.3), q(0.06, -0.3)], P.twine, { ol: 0.6 });
    s += `<ellipse cx="${f2(pc.x)}" cy="${f2(pc.y)}" rx="${f2(2.3 * Math.abs(C.c) + 0.7)}" ry="2.3" fill="#1b1224"/>`;
    for (let j = 0; j < 8; j++) { const a = j / 8 * 6.283, cx = pc.x + Math.cos(a) * 4.2 * Math.abs(C.c) * 0.8 + Math.cos(a) * 0.8, cy = pc.y + Math.sin(a) * 3.6; s += `<path d="M${f2(cx - 0.6)},${f2(cy - 0.6)} l1.2,1.2 m-1.2,0 l1.2,-1.2" stroke="${P.sackS}" stroke-width="0.4"/>`; }
    for (let j = 0; j < 3; j++) s += inkLine([pc, { x: pc.x + (j - 1) * 1.2, y: pc.y + 2.6 }, { x: pc.x + (j - 1) * 2, y: pc.y + 5 + j }], P.straw, 0.55);
  }
  K.sackTop = R[9]; K.sackR = R;
  return { svg: s, b, R };
}

// ---------------------------------------------------------------- THE ONE FOOT STAMP (FABLE-CHECK items 5, 6, 14): goose + shoe, foot frame (a lateral, b along the toes), cm, origin = heel back
// Goose (top view): heel pad dia 8 at b 4; three tapered toes from it: middle 40, outer 36 at 38 deg (x webSpread), 3 wide at the root, 4.5 from 80 %, round tip;
// web between neighbours, concave front edge 12 behind the line joining two tips; claw nub 2 beyond each tip (the figure), 46 long (heel back to the middle tip's cap), 48.8 across the outer tip caps at webSpread 1.
// Shoe: ONE closed sole 27 x 9 (round toe, waist 6.5 at 40 % from the heel, rounded square heel 7 wide, ball 9 at 70 %).
export const STAMP = { gooseLen: 46, gooseAcross: 48, heel: 8, toeMid: 40, toeOut: 36, toeAng: 38, toeW0: 5.5, toeW1: 8, webDip: 12, nub: 2, shank: 7, shoeLen: 27, shoeW: 9, shoeWaist: 6.5, shoeHeel: 7 };
const arcPts = (c, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; });
function toePoly(root, th, L) {
  const u = [Math.sin(th), Math.cos(th)], n = [Math.cos(th), -Math.sin(th)], at = (s, w) => [root[0] + u[0] * s + n[0] * w, root[1] + u[1] * s + n[1] * w], R = 2.25, tipC = at(L, 0);
  const left = [at(0, 1.5), at(0.8 * L, R), at(L, R)], capA = Math.atan2(n[1], n[0]);
  const cap = arcPts(tipC, R, capA, capA + Math.PI, 8).slice(1, -1), right = [at(L, -R), at(0.8 * L, -R), at(0, -1.5)];
  return [...left, ...cap, ...right];
}
export function gooseGeom(web = 1) {
  const ang = (web <= 1 ? lerp(11.2, 38, web) : 38 + (web - 1) * 47) * RAD, root = [0, 4], toes = [-1, 0, 1].map((sg) => {
    const th = sg * ang, L = sg ? STAMP.toeOut : STAMP.toeMid, u = [Math.sin(th), Math.cos(th)];
    return { th, L, u, root, tip: [root[0] + u[0] * L, root[1] + u[1] * L], poly: toePoly(root, th, L) };
  });
  const curve = (A, B) => { const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], d = [B[0] - A[0], B[1] - A[1]], l = Math.hypot(...d) || 1; let nn = [-d[1] / l, d[0] / l]; if (nn[0] * (root[0] - m[0]) + nn[1] * (root[1] - m[1]) < 0) nn = [-nn[0], -nn[1]];
    const c = [m[0] + nn[0] * 2 * STAMP.webDip, m[1] + nn[1] * 2 * STAMP.webDip]; return Array.from({ length: 11 }, (_, i) => { const u = i / 10; return [(1 - u) ** 2 * A[0] + 2 * u * (1 - u) * c[0] + u * u * B[0], (1 - u) ** 2 * A[1] + 2 * u * (1 - u) * c[1] + u * u * B[1]]; }); };
  const c1 = curve(toes[0].tip, toes[1].tip), c2 = curve(toes[1].tip, toes[2].tip);
  const webP = [root, ...c1, ...c2.slice(1)], heel = arcPts([0, 4], STAMP.heel / 2, 0, 2 * Math.PI, 20).slice(0, -1);
  const dipLow = [c1[5], c2[5]];   // the web's low points (the concave front edge)
  return { toes, web: webP, heel, tips: toes.map((t) => t.tip), dipLow, polys: [heel, webP, ...toes.map((t) => t.poly)], root };
}
const SOLE_HW = [[0, 2.6], [0.7, 3.25], [1.6, 3.5], [6, 3.4], [10.8, 3.25], [15, 3.9], [19, 4.5], [22.5, 4.2], [24.8, 3.3], [26.3, 1.9], [27, 0]];
export function shoeGeom() {
  const hw = (b) => { let i = 0; while (i < SOLE_HW.length - 2 && SOLE_HW[i + 1][0] < b) i++; const [b0, w0] = SOLE_HW[i], [b1, w1] = SOLE_HW[i + 1]; return lerp(w0, w1, sm(b0, b1, b)); };
  const bs = Array.from({ length: 55 }, (_, i) => i * 0.5), L = bs.map((b) => [-hw(b), b]), R = bs.map((b) => [hw(b), b]).reverse();
  return { poly: [...L, ...R], hw, waist: hw(0.4 * STAMP.shoeLen) * 2, ball: hw(19) * 2 };
}
const polyD = (P, sx = 1, sy = -1, k = 1) => `M${P.map(([a, b]) => `${f2(a * sx * k)},${f2(b * sy * k)}`).join(" L")}Z`;
const FOOT_X = 18;   // each foot sits 18 off the centre line: the two foot lines 36 apart (FABLE-CHECK item 5; spec said 22)
function footFrame(S, side, f, h, pitch, nu) {   // (a lateral, b along the toes, z up) -> world; HEEL BACK at (side*18, f, h); nu = turn-out deg (+ = toes to her left)
  const sn = Math.sin(nu * RAD), cs = Math.cos(nu * RAD), p = pitch * RAD, ea = [cs, -sn, 0], eb0 = [sn, cs, 0];
  const eb = [eb0[0] * Math.cos(p), eb0[1] * Math.cos(p), Math.sin(p)];
  return (a, b, z = 0) => [side * FOOT_X + a * ea[0] + b * eb[0], f + a * ea[1] + b * eb[1], h + a * ea[2] + b * eb[2] + z];
}
// floor items seen from 30 deg above: the camera pitch is 30 deg in the front views (e = sin 30 = 0.5) and 0 in the side view (a flat wedge ON the floor line, never a fan stacked in the air)
const footE = (S) => 0.5 * Math.abs(S.C.c);
function footScreen(S, K, pts3) { const C = S.C, e = footE(S); return pts3.map((p) => { const q = pr(C, p); return { x: q.x, y: q.y + (q.d - K.dref) * e }; }); }
const areaP = (P) => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p.x * q.y - q.x * p.y; } return Math.abs(a) / 2; };
const polyP = (P) => "M" + P.map(pt).join(" L") + "Z";
const inkFill = (polys, fill, dy = 0, sw = 2.4) => `<g transform="translate(0,${dy})">${polys.map((P) => `<path d="${polyP(P)}" fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`).join("")}${polys.map((P) => `<path d="${polyP(P)}" fill="${fill}"/>`).join("")}</g>`;
const WEDGE = [[0, 1.6], [0.5, 0.4], [1.8, 0], [38, 0], [43, 0.2], [46.3, 1.2], [46.3, 3.4], [44, 3.7], [38, 3.9], [25, 4.7], [12, 5.7], [5, 6.1], [1.5, 5.4]];   // side profile (b, z): 6 thick at the heel, 2.5 at the tips, tips up 1
function gooseSvg(S, K, t) {
  const P = S.P, C = S.C, gs = K.gs, g = K.feet.goose, web = gs ? gs.web : S.webSpread, G = gooseGeom(web), F = footFrame(S, -1, g.f, g.h, g.pitch, g.turn ?? -20);
  let s = "";
  if (Math.abs(C.c) > 0.3) {   // fan, from above
    const polys = G.polys.map((Q) => footScreen(S, K, Q.map(([a, b]) => F(a, b, 0.4)))), all = polys.flat();
    s += inkFill(polys, P.gooseS, 0.9) + inkFill(polys, P.goose, 0);
    for (const tt of G.toes) { const a = footScreen(S, K, [F(tt.root[0], tt.root[1], 0.4), F(tt.tip[0], tt.tip[1], 0.4)]); s += `<path d="M${pt(a[0])} L${pt(a[1])}" stroke="${P.gooseLine}" stroke-width="0.6" stroke-linecap="round"/>`;
      const n = footScreen(S, K, [F(tt.tip[0] + tt.u[0] * 1.8, tt.tip[1] + tt.u[1] * 1.8, 0.4), F(tt.tip[0] + tt.u[0] * 4.3, tt.tip[1] + tt.u[1] * 4.3, 0.4)]); s += `<path d="M${pt(n[0])} L${pt(n[1])}" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/><path d="M${pt(n[0])} L${pt(n[1])}" stroke="${P.claw}" stroke-width="1" stroke-linecap="round"/>`; }
    K.gooseFoot = all; K.gooseTips = G.tips.map(([a, b]) => footScreen(S, K, [F(a, b, 0.4)])[0]); K.gooseDip = G.dipLow.map(([a, b]) => footScreen(S, K, [F(a, b, 0.4)])[0]);
  } else {   // wedge on the floor line
    const wp = WEDGE.map(([b, z]) => footScreen(S, K, [F(0, b, z)])[0]), id = rid("cw");
    s += `<ellipse cx="${f2(footScreen(S, K, [F(0, 23, 0)])[0].x)}" cy="${f2(footScreen(S, K, [F(0, 23, 0)])[0].y + 0.4)}" rx="25" ry="2.5" fill="${INK}" opacity="0.28"/>`;
    s += `<path d="${smoothD(wp)}" fill="${P.goose}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/><clipPath id="${id}"><path d="${smoothD(wp)}"/></clipPath><g clip-path="url(#${id})">`;
    const r0 = footScreen(S, K, [F(0, 4, 5.4)])[0], tip = footScreen(S, K, [F(0, 46, 2.4)])[0], ba = Math.atan2(tip.y - r0.y, tip.x - r0.x);
    for (const da of [-6, 0, 6]) { const a = ba + da * RAD; s += `<path d="M${pt(r0)} L${f2(r0.x + Math.cos(a) * 48)},${f2(r0.y + Math.sin(a) * 48)}" stroke="${P.gooseLine}" stroke-width="0.6" stroke-linecap="round"/>`; }
    s += `<path d="M${pt(footScreen(S, K, [F(0, 0, 0)])[0])} L${pt(footScreen(S, K, [F(0, 46, 0)])[0])}" stroke="${P.gooseS}" stroke-width="2.4"/></g>`;
    const nb = footScreen(S, K, [F(0, 45.6, 2.4), F(0, 48.4, 2.9)]); s += `<path d="M${pt(nb[0])} L${pt(nb[1])}" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/><path d="M${pt(nb[0])} L${pt(nb[1])}" stroke="${P.claw}" stroke-width="1" stroke-linecap="round"/>`;
    K.gooseFoot = wp; K.gooseTips = [footScreen(S, K, [F(0, 46.3, 2)])[0]];
  }
  return s;
}
// the shank (orange, 7 wide, 3 curved scale lines): from the ankle up; 6 shows under the worn hem standing, 20 when the leg lifts
function gooseShank(S, K) {
  const P = S.P, g = K.feet.goose, lift = K.gs ? K.gs.goose.knee : 0, len = lerp(14, 22, lift), Fa = footFrame(S, -1, g.f, g.h, 0, g.turn ?? -20), ank = Fa(0, 4.5, 4.5);
  const top = K.legG ? K.legG.up(len) : [ank[0], ank[1], ank[2] + len], a = footScreen(S, K, [ank, top]);
  const p0 = a[0], p1 = a[1], dx = p1.x - p0.x, dy = p1.y - p0.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  let s = `<path d="M${pt(p0)} L${pt(p1)}" stroke="${INK}" stroke-width="9.4" stroke-linecap="butt"/><path d="M${pt(p0)} L${pt(p1)}" stroke="${P.goose}" stroke-width="7" stroke-linecap="butt"/>`;
  s += `<path d="M${f2(p0.x + nx * 2)},${f2(p0.y + ny * 2)} L${f2(p1.x + nx * 2)},${f2(p1.y + ny * 2)}" stroke="${P.gooseS}" stroke-width="1.8" opacity="0.8"/>`;
  for (const u of [0.3, 0.55, 0.8]) { const x = lerp(p0.x, p1.x, u), y = lerp(p0.y, p1.y, u); s += `<path d="M${f2(x - nx * 2.6)},${f2(y - ny * 2.6)} q${f2(dx / l * 1 + nx * 2.6)},${f2(dy / l * 1 + ny * 2.6)} ${f2(nx * 5.2)},${f2(ny * 5.2)}" stroke="${P.gooseLine}" stroke-width="0.5" fill="none"/>`; }
  K.shankTop = p1; return s;
}
function shoeSvg(S, K, t) {
  const P = S.P, sh = K.feet.shoe, F = footFrame(S, 1, sh.f, sh.h, sh.pitch, 8), So = shoeGeom(), W = (a, b, z) => F(a, b, z), scr = (pts) => footScreen(S, K, pts);
  const ank = scr([W(0, 6, 7), W(0, 5, 24)]);   // the stocking only ABOVE the shoe (drawn first, the shoe covers its foot)
  let s = `<path d="M${pt(ank[0])} L${pt(ank[1])}" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/><path d="M${pt(ank[0])} L${pt(ank[1])}" stroke="${P.stock}" stroke-width="5.2" stroke-linecap="round"/><path d="M${f2(ank[0].x + 1.4)},${f2(ank[0].y)} L${f2(ank[1].x + 1.4)},${f2(ank[1].y)}" stroke="${P.stockS}" stroke-width="1.6"/>`;
  const sole = scr(So.poly.map(([a, b]) => W(a, b, 0))), up0 = So.poly.map(([a, b]) => [a * 0.88, 1.2 + b * 0.97]);
  const upper = hull([...scr(up0.map(([a, b]) => W(a, b, 3))), ...scr([[-2.9, 3], [2.9, 3], [-2.6, 16], [2.6, 16]].map(([a, b]) => W(a, b, 8.4))), ...scr([[-2.2, 22], [2.2, 22]].map(([a, b]) => W(a, b, 5.2)))]);
  s += `<path d="${smoothD(thin(sole, 0.4))}" fill="${P.shoeLine}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>`;
  s += `<path d="${smoothD(thin(upper, 0.4))}" fill="${P.shoe}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>`;
  const bk = scr([W(-1.7, 12.2, 8.2), W(1.7, 12.2, 8.2), W(1.7, 15, 7.8), W(-1.7, 15, 7.8)]);
  s += `<path d="${bk.map((p, i) => (i ? "L" : "M") + pt(p)).join(" ")}Z" fill="${P.buckle}" stroke="${INK}" stroke-width="0.5"/>`;
  K.shoeFoot = upper; return s;
}

// ---------------------------------------------------------------- hands (H1..H8), FIX 1 (2 Dec 2026): the APPROVED simple hand of the family (legend-perchta.mjs hand(), limbs.mjs simpleHand), ported here
// ONE silhouette in every shot (no mitt / lobes split, handStyle is ignored): all ink first, then all skin, no inner lines = a rounded palm + FOUR short round finger lobes
// side by side (joined, no gaps) + a clear thumb + ONE soft crease in her skin shade. No nails, knuckles, claws or finger lines. Hers: palm + ink 12 wide, lobes 15 % longer (an old bony hand).
// Skin = P.skin / P.skinS (the scene light); no rim on hands (nothing pale outside the ink).  Local frame: wrist at 0,0, fingers up (-y), cm.  o.side +1 = the thumb on the local RIGHT (as before).
// H1 rest, H2 fist-grip (thumb folded across the front), H3 over-edge (lobes curl over a band, thumb hidden), H4 flat palm, H5 carry (lobes under the bowl, thumb over the rim), H6 pinch, H7 one lobe up from a fist, H8 open reach.
//   lens: lobe lengths (index nearest the thumb first); fan: lobe angle deg; th: thumb [base, ctrl, tip(, tip2)] (a curved capsule); thw: thumb width; fist: crease across the finger bases; up: one lobe stands up.
const HAND = {
  H1: { lens: [3.2, 4.0, 3.6, 2.8], fan: [-4, 0, 3, 6], th: [[-3.6, -2.2], [-5.6, -3.2], [-5.4, -6.0]] },
  H2: { lens: [1.1, 1.4, 1.3, 1.0], fan: [0, 0, 0, 0], th: [[-3.5, -1.7], [-5.4, -4.7], [-2.4, -4.9], [-0.2, -4.5]], thw: 2.3, fist: 1 },
  H3: { lens: [3.0, 3.6, 3.4, 2.8], fan: [0, 0, 0, 0], th: null },
  H4: { lens: [5.8, 6.8, 6.2, 5.0], fan: [-3, -1, 1, 3], th: [[-3.6, -2.4], [-6.6, -3.4], [-7.4, -7.8]] },
  H5: { lens: [3.0, 3.6, 3.4, 3.0], fan: [0, 0, 0, 0], th: [[-3.6, -3.0], [-6.6, -5.8], [-8.6, -4.6]] },
  H6: { lens: [2.4, 3.0, 2.8, 2.4], fan: [0, 0, 0, 0], th: [[-3.4, -2.6], [-7.0, -5.4], [-3.4, -9.0]] },
  H7: { lens: [1.1, 1.4, 1.3, 1.0], fan: [0, 0, 0, 0], th: [[-3.5, -1.7], [-5.4, -4.7], [-2.4, -4.9], [-0.2, -4.5]], thw: 2.3, fist: 1, up: [1.07, 5.2, -12] },
  H8: { lens: [5.6, 6.8, 6.4, 5.2], fan: [-9, -3, 3, 9], th: [[-3.6, -2.4], [-7.0, -3.2], [-8.4, -6.8]] },
};
const HAND_W = 12, HAND_LEN = 1.15;
// her old thumb sides are kept per pose (callers' wrist angles were tuned on them): the table's thumb is at -x, so mirror = -sd for H1 H4 H8 (thumb on +x), +sd for H2 H5 H6 H7
const HAND_MIR = { H1: -1, H4: -1, H8: -1 };
function handSvg(S, o) {
  const P = S.P, pose = HAND[o.pose] ? o.pose : "H1", sd = o.side || 1, H = HAND[pose], sk = { f: P.skin, s: P.skinS }, sc = HAND_W / 9.8, mir = (HAND_MIR[pose] ?? 1) * sd;
  const LW = 2.3, FX = [-3.2, -1.07, 1.07, 3.2], FY = -5.5, parts = [];   // each: [d, width]
  H.lens.forEach((l, i) => { const a = (H.fan[i] || 0) * RAD, ll = l * HAND_LEN; parts.push([`M${FX[i]},${FY} L${f2(FX[i] + Math.sin(a) * ll)},${f2(FY - Math.cos(a) * ll)}`, LW]); });
  if (H.up) { const [ux, ul, ua] = H.up, a = ua * RAD; parts.push([`M${ux},${FY} L${f2(ux + Math.sin(a) * ul * HAND_LEN)},${f2(FY - Math.cos(a) * ul * HAND_LEN)}`, LW]); }
  if (H.th) { const T = H.th; parts.push([T.length === 3 ? `M${T[0]} Q${T[1]} ${T[2]}` : `M${T[0]} Q${T[1]} ${T[2]} L${T[3]}`, H.thw ?? 2.4]); }
  const palm = `M-4.3,0.3 Q-5,-2.5 -4.35,-5.9 L4.35,-5.9 Q5.05,-2.5 4.2,0.3 Q0,1.5 -4.3,0.3 Z`;
  const g = (col, w0) => `<path d="${palm}" fill="${col}" stroke="${col}" stroke-width="${w0 ? 1.2 : 0}" stroke-linejoin="round"/>` + parts.map(([d, w]) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f2(w + w0)}" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
  let s = g(INK, 1.2) + g(sk.f, 0);
  s += H.fist ? `<path d="M-2.6,-5.2 Q0.6,-4.5 3.4,-5.3" fill="none" stroke="${sk.s}" stroke-width="0.35" stroke-linecap="round" opacity="0.55"/>`
    : `<path d="M-2.7,-1.6 Q-0.2,-0.3 2.3,-1.5" fill="none" stroke="${sk.s}" stroke-width="0.35" stroke-linecap="round" opacity="0.6"/>`;
  const k = (o.s ?? 1) * sc;
  return `<g transform="translate(${f2(o.x)},${f2(o.y)}) rotate(${f2(o.ang)}) scale(${f2(mir * k)},${f2(k)})">${s}</g>`;
}
// knife in the hand's local frame (grip axis = the hand's local -y): handle 12 (1.5 below the wrist to 10.5 up), blade 34
function knifeSvg(S, o) {
  const P = S.P, bl = o.bl ?? 34, hy0 = 1.5, hy1 = -10.5, by = hy1;
  let s = `<g transform="translate(${f2(o.x)},${f2(o.y)}) rotate(${f2(o.ang)})">`;
  s += `<path d="M-1.55,${hy0} L1.55,${hy0} L1.55,${hy1} L-1.55,${hy1} Z" fill="${P.handle}" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"/>`;
  s += `<circle cx="0" cy="-2.5" r="0.45" fill="${P.steelH}"/><circle cx="0" cy="-8" r="0.45" fill="${P.steelH}"/>`;
  // straight back on the local left, curved belly on the right, fine tip
  s += `<path d="M-2.5,${by - 0.9} L-2.5,${by - bl + 3} L0.4,${by - bl} Q3,${by - bl * 0.55} 2.5,${by - 0.9} Z" fill="${P.blade}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>`;
  s += `<path d="M0.4,${by - bl + 1.2} Q2.5,${by - bl * 0.55} 2.2,${by - 1.2} L0.9,${by - 1.2} Q1,${by - bl * 0.55} 0.1,${by - bl + 4} Z" fill="${P.bladeS}" opacity="0.8"/>`;
  const g = clamp(S.glint), gy = by - 2 - g * (bl - 8);
  if (S.glint > 0.02) s += `<path d="M-1.6,${f2(gy + 2.4)} L-0.4,${f2(gy - 2.4)} L0.7,${f2(gy - 2.4)} L-0.5,${f2(gy + 2.4)} Z" fill="#fff"/>`;
  if (S.sparkle > 0.05) { const sk = S.sparkle * 3.2, ty = by - bl; s += `<path d="M0.3,${f2(ty - sk)} L0.7,${f2(ty - 0.5)} L${f2(sk)},${f2(ty)} L0.7,${f2(ty + 0.5)} L0.3,${f2(ty + sk)} L-0.1,${f2(ty + 0.5)} L${f2(-sk)},${f2(ty)} L-0.1,${f2(ty - 0.5)} Z" fill="#fff" opacity="0.95"/>`; }
  return s + "</g>";
}
// one continuous tapered sleeve S -> E -> W (13 -> 11.5 -> 10 wide), frayed cuff of 3 scallops 4 above the wrist, then the wrist
function armSvg(S, K, side, A, t) {
  const P = S.P, C = S.C, [s3, e3, w3] = A.pts, ps = pr(C, s3), pe = pr(C, e3), pw = pr(C, w3);
  const dirv = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1; return { x: dx / l, y: dy / l }; };
  const d1 = dirv(ps, pe), d2 = dirv(pe, pw), dm = { x: d1.x + d2.x, y: d1.y + d2.y }, lm = Math.hypot(dm.x, dm.y) || 1, wr = dirv(ps, pw);
  const cuffAt = (p, d, back) => ({ x: p.x - d.x * back, y: p.y - d.y * back }), cuff = cuffAt(pw, d2, 4);
  const nrm = (d) => ({ x: -d.y, y: d.x }), n1 = nrm(d1), nm = { x: -dm.y / lm, y: dm.x / lm }, n2 = nrm(d2);
  const off = (p, n, w) => ({ x: p.x + n.x * w, y: p.y + n.y * w });
  const Lp = [off(ps, n1, 6.5), off(pe, nm, 5.75), off(cuff, n2, 5)], Rp = [off(ps, n1, -6.5), off(pe, nm, -5.75), off(cuff, n2, -5)];
  const ctl = (p) => ({ x: 2 * p[1].x - (p[0].x + p[2].x) / 2, y: 2 * p[1].y - (p[0].y + p[2].y) / 2 });
  const cl = ctl(Lp), cr = ctl(Rp);
  // cuff scallops across the end: 3
  let d = `M${pt(Lp[0])} Q${pt(cl)} ${pt(Lp[2])}`;
  for (let i = 0; i < 3; i++) { const a = off(cuff, n2, 5 - i * 10 / 3), b = off(cuff, n2, 5 - (i + 1) * 10 / 3), m = off({ x: (a.x + b.x) / 2 + d2.x * 1.7, y: (a.y + b.y) / 2 + d2.y * 1.7 }, n2, 0); d += ` Q${pt(m)} ${pt(b)}`; }
  d += ` Q${pt(cr)} ${pt(Rp[0])} Z`;
  const front = A.under;   // arm under the shawl: round the top off inside the shawl, nothing more
  let s = `<path d="${d}" fill="${P.dress}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`;
  // shade: one shape along the far side (the side away from the key)
  const lit = S.litSide, sgn = lit > 0 ? 1 : -1;
  const sh = `M${pt(off(ps, n1, -6.5 * sgn))} Q${pt(ctl([off(ps, n1, -6.5 * sgn), off(pe, nm, -5.75 * sgn), off(cuff, n2, -5 * sgn)]))} ${pt(off(cuff, n2, -5 * sgn))} L${pt(off(cuff, n2, -1.4 * sgn))} Q${pt(ctl([off(ps, n1, -2.2 * sgn), off(pe, nm, -1.9 * sgn), off(cuff, n2, -1.4 * sgn)]))} ${pt(off(ps, n1, -2.2 * sgn))} Z`;
  const id = rid("ca"); s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${sh}" fill="${P.dressS}" clip-path="url(#${id})"/>`;
  // elbow creases (2-3)
  for (const o of [-0.8, 0.4, 1.6]) s += `<path d="M${f2(pe.x - nm.x * 4.4 + dm.x * o / lm)},${f2(pe.y - nm.y * 4.4 + dm.y * o / lm)} q${f2(nm.x * 4.4)},${f2(nm.y * 4.4)} ${f2(nm.x * 8.8)},${f2(nm.y * 8.8)}" stroke="${P.dressS}" stroke-width="0.5" fill="none" opacity="0.8"/>`;
  // wrist 7 wide out of the cuff, then the hand
  const wc = cuffAt(pw, d2, 1.5), a1 = off(cuff, n2, 3.5), a2 = off(cuff, n2, -3.5), b1 = off(pw, n2, 3.5), b2 = off(pw, n2, -3.5);
  s = `<path d="M${pt(a1)} L${pt(b1)} L${pt(b2)} L${pt(a2)} Z" fill="${P.skin}" stroke="${INK}" stroke-width="0.8"/>` + s;
  const hand = A.hand, ang = hand.ang ?? Math.atan2(d2.x, -d2.y) / RAD;
  return { svg: s, hand: handSvg(S, { x: pw.x, y: pw.y, ang, side: hand.side, pose: hand.pose, style: S.handStyle, s: 1 }), wrist: pw, ang, d2, ps, pe };
}
// arm solve: returns { pts:[S,E,W], hand:{...}, under }
function solveArm(S, K, side, tgt, pose, t) {
  const sh = side > 0 ? K.sh.l : K.sh.r, L1 = 35, L2 = 34;
  let T;
  if (tgt === "sack") { const m = K.sackR[9]; T = A3(m.c, [0, -2, -4]); }
  else if (tgt) T = [tgt.lat, tgt.f, tgt.h];
  else {   // hanging (FABLE-CHECK 2): upper arm 8 deg out, elbow ~6 outside the trunk, forearm 6 deg back in, hands in FRONT of the thighs; left hand 6 higher than the knife hand
    const sw8 = K.gs ? 8 * K.gs.swing * (side < 0 ? -1 : 1) : 0, el = [sh[0] + side * 35 * Math.sin(8 * RAD), sh[1] + 3 + 3 * S.bend + sw8 * 0.5, sh[2] - 35 * Math.cos(8 * RAD)], fd = side > 0 ? U3([-side * 0.1, 0.55, -0.83]) : U3([-side * 0.105, 0.26, -0.96]), wr = A3(el, M3(fd, 34)); wr[1] += sw8 * 0.5;
    const C0 = S.C, wx = pr(C0, wr).x, cx0 = pr(C0, [0, K.sh.l[1], 0]).x, th0 = Math.abs(C0.c) < 0.35 ? (C0.s > 0 ? 1 : -1) : (wx > cx0 ? -1 : 1);
    return { pts: [sh, el, wr], hand: { pose, side: th0 }, under: C0.c > 0.45, side, T: wr };
  }
  const dir0 = U3(S3(T, sh)), W = S3(T, M3(dir0, 7.5)), r = ik2(sh, W, L1, L2, [side * 0.55, -0.35, -0.75]);
  // the hand's thumb side: toward the body centre line on screen, in a side view toward the front
  const C = S.C, wx = pr(C, r.end).x, cx = pr(C, [0, K.sh.l[1], 0]).x;
  const thumb = Math.abs(C.c) < 0.35 ? (C.s > 0 ? 1 : -1) : (wx > cx ? -1 : 1);
  return { pts: [sh, r.mid, r.end], hand: { pose, side: thumb }, under: C.c > 0.45, side, T };
}

// ---------------------------------------------------------------- the head: hood cloth over a skull ellipsoid, features on the skull surface, any yaw / pitch / roll
const SK_RX = 11, SK_RZ = 10.5, SK_UP = 14.3, SK_DN = 15.7;
const zs = (a, v) => SK_RZ * Math.sqrt(Math.max(0, 1 - (a / SK_RX) ** 2 - (v / (v >= 0 ? SK_UP : SK_DN)) ** 2));
function eyeP(S, x, y, w, h0, o) {
  const P = S.P, open = o.open, h = h0 * Math.max(0.08, open), dir = o.dir, id = rid("ce");
  if (o.shut === "crescent") return `<path d="M${f2(x - w)},${f2(y + 0.4)} Q${f2(x)},${f2(y - 2.4)} ${f2(x + w)},${f2(y + 0.4)}" stroke="${INK}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
  if (open < 0.25) return `<path d="M${f2(x - w * dir)},${f2(y)} Q${f2(x)},${f2(y + 1)} ${f2(x + w * dir)},${f2(y - 0.3)}" stroke="${INK}" stroke-width="1" fill="none" stroke-linecap="round"/>`;
  const shape = `M${f2(x - w * dir)},${f2(y + h * 0.1)} Q${f2(x - w * 0.25 * dir)},${f2(y - h * 1.05)} ${f2(x + w * dir)},${f2(y - h * 0.25)} Q${f2(x + w * 0.2 * dir)},${f2(y + h * 0.75)} ${f2(x - w * dir)},${f2(y + h * 0.1)} Z`;
  const ir = 1.3, ix = x + o.look * w * 0.45, iy = y - h * 0.15 - o.lookY * h * 0.3, white = o.dim ? mix(P.eyeW, P.eyeDim, Math.min(1, o.dim * 1.3)) : P.eyeW, iris = P.iris;
  return `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${white}"/><g clip-path="url(#${id})"><circle cx="${f2(ix)}" cy="${f2(iy)}" r="${f2(ir)}" fill="${iris}"/><circle cx="${f2(ix)}" cy="${f2(iy)}" r="0.55" fill="#0b0710"/><circle cx="${f2(ix + ir * 0.4 * S.litSide)}" cy="${f2(iy - ir * 0.4)}" r="0.25" fill="#fff"/></g>` +
    `<path d="M${f2(x - w * dir)},${f2(y + h * 0.1)} Q${f2(x - w * 0.25 * dir)},${f2(y - h * 1.05)} ${f2(x + w * dir)},${f2(y - h * 0.25)}" stroke="${INK}" stroke-width="0.6" fill="none" stroke-linecap="round"/><path d="M${f2(x - w * dir)},${f2(y + h * 0.1)} Q${f2(x - w * 0.2 * dir)},${f2(y + h * 0.75)} ${f2(x + w * dir)},${f2(y - h * 0.25)}" stroke="${INK}" stroke-width="0.3" fill="none" stroke-linecap="round"/>`;
}
function headSvg(S, K, t) {
  const P = S.P, C = S.C, hc = pr(C, K.headC), yawh = S.yaw + S.headTurn, C2 = camOf(yawh), rho = (S.headTilt - 6 * S.weight) * RAD, phi = K.phi;
  const T0 = (a, z, v) => { const a1 = a * Math.cos(rho) + v * Math.sin(rho), v1 = -a * Math.sin(rho) + v * Math.cos(rho), z2 = z * Math.cos(phi) + v1 * Math.sin(phi), v2 = -z * Math.sin(phi) + v1 * Math.cos(phi); return { x: a1 * C2.c + z2 * C2.s, y: -v2, d: z2 * C2.c - a1 * C2.s }; };
  const T = (a, z, v) => { const q = T0(a, z, v); return { x: hc.x + q.x, y: hc.y + q.y, d: q.d }; };
  const surf = (a, v, out = 0) => T(a, zs(a, v) + out, v);
  const nvis = (a, v) => { const z = zs(a, v), rx2 = SK_RX ** 2, ry = v >= 0 ? SK_UP : SK_DN, n = [a / rx2, z / SK_RZ ** 2, v / ry ** 2], l = Math.hypot(...n) || 1; return T0(n[0] / l, n[1] / l, n[2] / l).d; };
  const eyeV = 1.5, hs = S.hoodShade, vEdge0 = hs <= 0.2 ? 11 : hs <= 0.35 ? lerp(11, 2.2, (hs - 0.2) / 0.15) : lerp(2.2, -11, (hs - 0.35) / 0.65), vEdge = (a) => vEdge0 + 0.045 * a * a;
  let behind = "", out = "";
  // ---- neck drawn first (the head and the collar cover its ends)
  const up = T0(0, 0, 1), ul = Math.hypot(up.x, up.y), rotN = Math.atan2(up.x, -up.y) / RAD, cp = pr(C, [K.collar.lat, K.collar.f, K.collar.h - 1]);
  const neck = attachedNeck({ base: { x: cp.x, y: cp.y }, head: { x: hc.x, y: hc.y }, rot: rotN, scale: 1, jaw: 13 * Math.max(0.3, ul), wTop: 4.5, wBot: 4.9, skin: P.skin, skinS: P.skinS, lw: 1 });
  if (globalThis.__HEADLOG) {   // headcheck (geometry only): head origin, chin, neck top and collar point in px (local cm -> S.x/S.y, S.k, S.flip); the picture is unchanged
    const nj = 13 * Math.max(0.3, ul), ra = rotN * RAD, nk = neckPoints({ base: { x: cp.x, y: cp.y }, head: { x: hc.x, y: hc.y }, rot: rotN, scale: 1, jaw: nj }), kx = S.k * S.flip, ky = S.k;
    const px = (x, y) => [S.x + kx * x, S.y + ky * y], hP = px(hc.x, hc.y), jP = px(hc.x - Math.sin(ra) * nj, hc.y + Math.cos(ra) * nj), yw = Math.abs(((yawh + 540) % 360) - 180);
    logHead({ owner: "perchta", head: hP, rot: Math.atan2(hP[0] - jP[0], jP[1] - hP[1]) * 180 / Math.PI, headH: (SK_UP + SK_DN) * S.k, headW: 2 * SK_RX * S.k, jaw: jP, neckTop: px(nk.tx, nk.ty), neckBase: px(nk.bx, nk.by), k: 1, view: yw <= 72 ? "front" : yw <= 108 ? "side" : "back" });
  }
  // ---- collar overlay: the shawl's top rings over the neck root
  const rings = shawlGeom(S, K), col = hull([...ringPts(C, rings[6], 16), ...ringPts(C, rings[7], 14), ...ringPts(C, rings[8], 12)]);
  const collar = `<path d="${smoothD(thin(col, 0.6))}" fill="${P.shawl}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>`;
  // ---- hair strands (3 each side): far side behind the hood, near side in front
  const strands = (sideSel) => {
    let s = "";
    for (const side of [-1, 1]) {
      const nearSide = T0(side * 10, 0, 0).d >= 0; if ((sideSel === "near") !== nearSide) continue;
      for (let i = 0; i < 2; i++) {
        const a = T(side * (12.6 + i * 0.9), -1.5 + i * 0.3, 5.5 - i * 1.4), e = pr(C, [K.collar.lat + side * (12.2 + i * 2.2), K.collar.f + 2.5, K.collar.h - 3 - i * 1.2]);
        const sw = S.hairSway * Math.sin(t * 2 * Math.PI * 0.4 + i * 1.3 + side) * 0.7, k0 = { x: a.x + (e.x - a.x) * 0.5 + side * 2.4 + sw, y: a.y + (e.y - a.y) * 0.5 };
        const pts = [a, { x: lerp(a.x, k0.x, 0.5), y: lerp(a.y, k0.y, 0.5) }, k0, { x: lerp(k0.x, e.x, 0.5) + sw * 0.6, y: lerp(k0.y, e.y, 0.5) }, { x: e.x + sw, y: e.y }];
        s += line(pts, INK, 1.7) + line(pts, P.hair, 0.7);
      }
    }
    return s;
  };
  // ---- hood hull
  const hp = [], cz = -1, cv = -0.5;
  for (let la = -90; la <= 90; la += 15) for (let mu = 0; mu < 360; mu += 15) { const a = 14.5 * Math.cos(la * RAD) * Math.sin(mu * RAD), z = cz + 11.8 * Math.cos(la * RAD) * Math.cos(mu * RAD), v = cv + 18.5 * Math.sin(la * RAD); hp.push(T(a, z, v)); }
  hp.push(T(0, 13.4, 14.2), T(0, -17, -3), T(-7, 5, -14), T(7, 5, -14));
  { const dr = pr(C, [K.collar.lat, K.collar.f - 4, K.collar.h - 2]), dr2 = pr(C, [K.collar.lat + 5, K.collar.f - 2, K.collar.h - 1]), dr3 = pr(C, [K.collar.lat - 5, K.collar.f - 2, K.collar.h - 1]); hp.push(dr, dr2, dr3); }
  const peak = T(0, 13.4, 14.2);
  const hood = blob(S, hp, P.cloth, P.clothS, { shadeW: 0.3 });
  K.hoodHull = hood.hull;
  // ---- face window (skin) on the skull surface: an upright oval 17 x 22 (visible part only)
  const win = [], shadeP = [];
  for (let a = -10.5; a <= 10.51; a += 1.0) for (let v = -13; v <= 13.01; v += 1.0) {
    if ((a / 10.5) ** 2 + (v / 13) ** 2 > 1.001) continue;
    if (nvis(a, v) < 0.06) continue;
    win.push(surf(a, v)); if (v > vEdge(a) && hs > 0.001) shadeP.push(surf(a, v));
  }
  // thin boundary points so the hull is the oval
  for (let k = 0; k < 28; k++) { const tt = k / 28 * 2 * Math.PI, a = 10.5 * Math.sin(tt), v = 13 * Math.cos(tt); if (nvis(a, v) >= 0.06) { win.push(surf(a, v)); if (v > vEdge(a) && hs > 0.001) shadeP.push(surf(a, v)); } }
  let face = "";
  const shadeCol = mix(P.hoodM, "#2c2466", sm(0.8, 1, hs));
  if (win.length > 3) {
    const wd = smoothD(thin(hull(win), 0.4)), gid = rid("cg"), wcl = rid("cw"), wb = bbox(win), l = S.litSide; face += `<clipPath id="${wcl}"><path d="${wd}"/></clipPath>`; K.m = K.m || {}; K.m.faceArea = areaP(hull(win));
    face += `<linearGradient id="${gid}" x1="${l > 0 ? 1 : 0}" y1="0" x2="${l > 0 ? 0 : 1}" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity="0.2"/><stop offset="1" stop-color="${P.skinS}" stop-opacity="0.45"/></linearGradient>`;
    face += `<path d="${wd}" fill="${P.skin}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/><path d="${wd}" fill="url(#${gid})"/>`;
    // cheeks: blush + the apple arc under each eye
    for (const sd of [-1, 1]) {
      if (nvis(sd * 7, -4.2) < 0.15) continue;
      const bl = []; for (let k = 0; k < 12; k++) { const tt = k / 12 * 6.283; bl.push(surf(sd * 7.2 + 1.75 * Math.cos(tt), -4.4 + 1.1 * Math.sin(tt))); }
      face += `<g clip-path="url(#${wcl})"><path d="${smoothD(hull(bl))}" fill="${P.blush}" opacity="0.45"/></g>`;
      const arc = [3.4, 5.2, 7.2].map((a, i) => surf(sd * a, -1.0 - [0.6, 1.4, 0.7][i] - 0.3 * Math.max(0, S.smile)));
      face += line(arc, P.skinS, 0.55, { op: 0.9 });
      if (S.cheek > 0.05) { const r = []; for (let k = 0; k < 8; k++) { const tt = k / 7 * Math.PI; r.push(surf(sd * 7.2 + 3.1 * Math.cos(tt) * 1.0, -5.6 - 2.6 * Math.sin(tt) + 0.6)); } face += line(r, P.skinS, 0.6, { op: 0.8 }); }
      if (S.cheek < -0.05) face += poly([surf(sd * 4.8, -5.5), surf(sd * 8.2, -5.0), surf(sd * 8, -9.5), surf(sd * 5.4, -9)], P.skinS, { noline: true, op: 0.55 * -S.cheek });
    }
    // mouth: 1/3 from the nose base to the chin
    face += mouthSvg(S, P, surf, nvis, T0);
    // chin ball 6 wide + one crease above it
    const chin = []; for (let k = 0; k < 14; k++) { const tt = k / 14 * 6.283, a = 3 * Math.cos(tt), v = -13.1 + 2.7 * Math.sin(tt); chin.push(surf(a, v, 0.9)); }
    if (nvis(0, -13) > 0.05) face += `<path d="${smoothD(thin(hull(chin), 0.3))}" fill="${P.skin}" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"/>` + line([surf(-2.4, -10.9, 0.4), surf(0, -11.3, 0.5), surf(2.4, -10.9, 0.4)], P.skinS, 0.55);
    // the hood shadow inside the window: from the peak down to a curved lower edge
    if (shadeP.length > 3) face += `<path d="${smoothD(thin(hull(shadeP), 0.4))}" fill="${shadeCol}" stroke="none"/>`;
  }
  // ---- eyes, brows (above the shade; eyes dim when they sit in it)
  let eyes = "";
  const blinkAuto = S.autoBlink && S.sniff < 0.1 ? Math.max(0, 1 - Math.abs(((t % 6) - 2.2)) / 0.2) : 0, blink = Math.max(S.blink, blinkAuto);
  for (const sd of [-1, 1]) {
    const a = sd * 5.5, vis = nvis(a, eyeV); if (vis < 0.12) continue;
    const e = surf(a, eyeV, 0.15), sx = clamp(vis, 0.18, 1), inShade = hs > 0.001 && eyeV + 1 > vEdge(a) ? 1 : 0, dim = inShade ? clamp(0.25 + hs * 0.7) : 0;
    if (hs >= 0.95 && !S.showEyes) continue;
    const dir = Math.abs(C2.c) > 0.3 ? sd * (C2.c > 0 ? 1 : -1) : (C2.s > 0 ? 1 : -1);
    const shut = S.eyesShut || ((sd < 0 && S.squint > 0.5) || (sd > 0 && S.shutL) ? "line" : null);
    let open = S.eyeOpen * (1 - blink * 0.9) * (sd < 0 ? 1 - S.squint * 0.8 : 1), smileRise = Math.max(0, S.smile * 0.6 + Math.max(0, S.cheek) * 0.4);
    eyes += `<g transform="translate(${f2(e.x)},${f2(e.y)}) scale(${f2(sx)},1) translate(${f2(-e.x)},${f2(-e.y)})">${eyeP(S, e.x, e.y, 3.0, 2.2 / 0.65, { open: shut === "line" ? 0.1 : open, shut: S.eyesShut, dir, look: S.look, lookY: S.lookY, dim })}`;
    if (!shut && smileRise > 0.05) eyes += `<path d="M${f2(e.x - 2.9)},${f2(e.y + 0.9)} Q${f2(e.x)},${f2(e.y + 1.2 - smileRise * 2.6)} ${f2(e.x + 2.9)},${f2(e.y + 0.9)} Q${f2(e.x)},${f2(e.y + 3.6)} ${f2(e.x - 2.9)},${f2(e.y + 0.9)} Z" fill="${P.skin}"/><path d="M${f2(e.x - 2.9)},${f2(e.y + 0.9)} Q${f2(e.x)},${f2(e.y + 1.2 - smileRise * 2.6)} ${f2(e.x + 2.9)},${f2(e.y + 0.9)}" stroke="${INK}" stroke-width="0.7" fill="none"/>`;
    eyes += "</g>";
    // two short crow's-feet lines at the outer corner
    for (const dv of [0.7, -0.5]) { const p0 = surf(sd * 8.2, eyeV + dv), p1 = surf(sd * 9.8, eyeV + dv * 2.2); if (nvis(sd * 9, eyeV) > 0.1) eyes += `<path d="M${pt(p0)} L${pt(p1)}" stroke="${P.skinS}" stroke-width="0.45" stroke-linecap="round"/>`; }
    // brow: ONE white leaf-shaped tuft, 6 long, 1.6 thick at the inner end, three short nicks at the outer end, INK 0.5, 1.2 above the lid, inside the window
    const inner = sd * 2.6, outer = sd * 8.6, bv = eyeV + 3.2 - 1.5 * S.browLow + (sd > 0 ? S.browAsym * 1.6 : 0), bi = S.browIn * 1.6 - S.browLow * 0.6 + (sd > 0 ? S.browAsym * 0.5 : 0), bo = S.browOut * 1.5 - S.browLow * 0.3 + (sd > 0 ? S.browAsym * 0.5 : 0);
    if (nvis(sd * 5.5, bv) > 0.1) {
      const N = 8, mid = (u) => surf(lerp(inner, outer, u), bv + lerp(bi, bo, u) + 0.9 * Math.sin(Math.PI * u) - 0.2 * u * u * 1.0), wd = (u) => 0.8 * (1 - u) ** 0.8 + 0.12;
      const top = [], bot = [];
      for (let q = 0; q <= N; q++) { const u = q / N, a0 = mid(Math.max(0, u - 0.05)), a1 = mid(Math.min(1, u + 0.05)), dx = a1.x - a0.x, dy = a1.y - a0.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, c = mid(u); top.push({ x: c.x + nx * wd(u), y: c.y + ny * wd(u) }); bot.push({ x: c.x - nx * wd(u), y: c.y - ny * wd(u) }); }
      const tp = top[N], bt = bot[N], c = mid(1), c0 = mid(0.9), dd = Math.hypot(c.x - c0.x, c.y - c0.y) || 1, ux = (c.x - c0.x) / dd, uy = (c.y - c0.y) / dd, nicks = [[-0.7, 1.2], [0, 1.9], [0.7, 1.2]].map(([o, l2]) => ({ x: c.x + ux * l2 - uy * o * 0.9, y: c.y + uy * l2 + ux * o * 0.9 }));
      const outline = [...top.slice(0, N), tp, nicks[0], { x: (nicks[0].x + nicks[1].x) / 2 - ux * 0.6, y: (nicks[0].y + nicks[1].y) / 2 - uy * 0.6 }, nicks[1], { x: (nicks[1].x + nicks[2].x) / 2 - ux * 0.6, y: (nicks[1].y + nicks[2].y) / 2 - uy * 0.6 }, nicks[2], bt, ...bot.slice(0, N).reverse()];
      eyes += `<path d="M${outline.map(pt).join(" L")}Z" fill="${P.hair}" stroke="${INK}" stroke-width="0.5" stroke-linejoin="round"/>`;
    }
  }
  // ---- nose: a soft S bridge 0.7 thick, a round tip ball 4.6 across drooping 1.5 below the nostril wing, one comma nostril, the blush spot inside the ball; 9 out in profile
  const tipUp = 1.2 * S.sniff * Math.max(0, Math.sin(t * 2 * Math.PI * S.sniffRate)) * 1, tw = 0.6 * S.noseTwitch, tipV = -4.2 + tipUp * 0.5;
  const R0 = 2.3, bc = [tw, zs(0, tipV) + (S.silhouette ? 12 : 9) - R0, tipV], ballPts = [];
  for (let la = -90; la <= 90; la += 30) for (let mu = 0; mu < 360; mu += 45) ballPts.push(T(bc[0] + R0 * Math.cos(la * RAD) * Math.sin(mu * RAD), bc[1] + R0 * Math.cos(la * RAD) * Math.cos(mu * RAD), bc[2] + R0 * Math.sin(la * RAD)));
  const bridge = [[1.8, 0.2], [0.8, 0.9], [-0.4, 2.4], [-1.4, 4.6], [-2.4, 6.2]].map(([v, o]) => [v, o]), bPts = [];
  for (const [v, o] of bridge) for (const sg of [-1, 1]) bPts.push(T(sg * (0.7 + 0.5 * (1.8 - v) / 4.2) + tw * (1.8 - v) / 4.2, zs(0, v) + o, v));
  bPts.push(T(0, zs(0, -6.4) + 1.6, -6.4), T(-1, zs(0, -6.4) + 1.2, -6.4), T(1, zs(0, -6.4) + 1.2, -6.4));
  let nose = "";
  const nb = blob(S, [...ballPts, ...bPts], P.skin, P.skinS, { shadeW: 0.3, ol: 0.9, rim: false }); nose += nb.svg;
  const tip = T(bc[0], bc[1] + R0, bc[2]), ballC = T(bc[0], bc[1] + R0 * 0.55, bc[2]);
  const sline = [3.4, 1.6, 0, -1.6, -3.1].map((v, i) => T(tw * (3.4 - v) / 6.5 + (i % 2 ? 0.15 : -0.15) * 0.7, zs(0, v) + [0.5, 1.2, 2.7, 4.8, 6.5][i], v));
  if (Math.abs(C2.c) > 0.15) for (const sg of [-1, 1]) { if (Math.abs(C2.c) < 0.5 && sg !== (C2.s > 0 ? 1 : -1) * 0 + sg * 0 + sg && false) continue; }
  if (Math.abs(C2.c) > 0.5) for (const sg of [-1, 1]) nose += line([3.4, 1.6, 0, -1.6].map((v, i) => T(sg * (1.1 + 0.05 * i) + tw * (3.4 - v) / 6.5, zs(0, v) + [0.5, 1.2, 2.8, 4.9][i], v)), P.skinS, 0.7, { op: 0.9 });
  else nose += line(sline, P.skinS, 0.7, { op: 0.9 });
  nose += `<ellipse cx="${f2(ballC.x)}" cy="${f2(ballC.y)}" rx="${f2(1.4 * Math.max(0.55, Math.abs(C2.c)))}" ry="1.2" fill="${P.blush}" opacity="0.55"/>`;
  if (S.noseDot) nose += `<circle cx="${f2(tip.x + 0.3)}" cy="${f2(tip.y - 0.1)}" r="0.9" fill="${P.porridge}" stroke="${P.skinS}" stroke-width="0.3"/>`;
  { const sg = Math.abs(C2.c) > 0.3 ? 1 : (C2.s > 0 ? 1 : 1), wp = T(sg * 2.2, bc[1] + 0.6, tipV + 0.9), nvv = T0(0, 1, 0).d; if (nvv > 0.1 || Math.abs(C2.s) > 0.5) nose += `<path d="M${f2(wp.x - 0.7)},${f2(wp.y - 0.3)} q${f2(0.9 + 0.4 * S.nostril)},-0.2 ${f2(0.9)},1.1" stroke="${P.claw}" stroke-width="0.7" fill="none" stroke-linecap="round"/>`; }
  if (S.sniff > 0.3) for (const dv of [0, 0.9]) nose += `<path d="M${pt(T(-1.2, zs(0, 3 - dv) + 2.4, 3 - dv))} L${pt(T(1.2, zs(0, 3 - dv) + 2.4, 3 - dv))}" stroke="${P.skinS}" stroke-width="0.45" stroke-linecap="round"/>`;
  // ---- chin knot of the headcloth: a soft bow 5 x 3.5 in the cloth's SHADE colour, one crease, no arc, tails 7 x 2 flat on the shawl's V; 2 below the chin ball, which stays skin
  const kn = T(0, 6.0, -19.4), ks = Math.max(0.55, Math.abs(C2.c) * 0.55 + 0.45), tailS = S.tailSway * Math.sin(t * 7) * RAD;
  let tails = "";
  for (const sd of [-1, 1]) { const a0 = { x: kn.x + sd * 0.8, y: kn.y + 1 }, ang = (sd * 9 * RAD) + tailS, e = { x: a0.x + Math.sin(ang) * 7, y: a0.y + Math.cos(ang) * 7 }, nx = Math.cos(ang) * 1, ny = -Math.sin(ang) * 1;
    tails += `<path d="M${f2(a0.x - nx)},${f2(a0.y - ny)} L${f2(e.x - nx)},${f2(e.y - ny)} Q${f2(e.x + Math.sin(ang) * 0.9)},${f2(e.y + 1.1)} ${f2(e.x + nx)},${f2(e.y + ny)} L${f2(a0.x + nx)},${f2(a0.y + ny)} Z" fill="${P.clothS}" stroke="${INK}" stroke-width="0.7" stroke-linejoin="round"/>`; }
  const bw = 2.5 * ks, bow = `<path d="M${f2(kn.x)},${f2(kn.y)} C${f2(kn.x - bw * 0.5)},${f2(kn.y - 1.9)} ${f2(kn.x - bw)},${f2(kn.y - 1.8)} ${f2(kn.x - bw)},${f2(kn.y)} C${f2(kn.x - bw)},${f2(kn.y + 1.8)} ${f2(kn.x - bw * 0.5)},${f2(kn.y + 1.9)} ${f2(kn.x)},${f2(kn.y)} C${f2(kn.x + bw * 0.5)},${f2(kn.y - 1.9)} ${f2(kn.x + bw)},${f2(kn.y - 1.8)} ${f2(kn.x + bw)},${f2(kn.y)} C${f2(kn.x + bw)},${f2(kn.y + 1.8)} ${f2(kn.x + bw * 0.5)},${f2(kn.y + 1.9)} ${f2(kn.x)},${f2(kn.y)} Z" fill="${P.clothS}" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"/>`;
  const knot = tails + bow + `<path d="M${f2(kn.x - 0.2)},${f2(kn.y - 1)} q0.5,1 0,2" stroke="${INK}" stroke-width="0.5" fill="none" stroke-linecap="round"/>`;
  // ---- assemble
  const faceFront = C2.c > -0.1;
  const rimHood = "";
  const svg = strands("far") + neck + collar + hood.svg + (faceFront ? face + eyes + nose : "") + knot + strands("near");
  // measurements (cm above the floor / screen)
  const sk = []; for (let la = -90; la <= 90; la += 30) for (let mu = 0; mu < 360; mu += 30) sk.push(T(SK_RX * Math.cos(la * RAD) * Math.sin(mu * RAD), SK_RZ * Math.cos(la * RAD) * Math.cos(mu * RAD), (la >= 0 ? SK_UP : SK_DN) * Math.sin(la * RAD)));
  K.m = { mouthP: surf(0, -8.6, 0.25), chinP: surf(0, -13.1, 0.9), faceArea: K.m?.faceArea, hoodArea: areaP(hood.hull), skullTop: -Math.min(...sk.map((p) => p.y)), peakTop: -peak.y, noseTip: tip, headC: hc, neckBase: cp, hoodHull: hood.hull };
  return svg;
}
function mouthSvg(S, P, surf, nvis, T0) {
  const v0 = -8.6; if (nvis(0, v0) < 0.08) return "";
  const sm_ = S.smile, mw = 3.25 + 1.2 * sm_, shift = S.mouthShift * 1.6, mode = S.mouth;
  const pts = (n, f) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1) * 2 - 1; return surf(u * mw + shift, v0 + f(u), 0.25); });
  const ctr = surf(shift, v0, 0.25);
  if (S.talk > 0.12 && mode !== "o" && mode !== "wide") return `<g transform="translate(${f2(ctr.x)},${f2(ctr.y)}) scale(${f2(Math.max(0.3, Math.abs(T0(0, 1, 0).d)))},1) translate(${f2(-ctr.x)},${f2(-ctr.y)})">${talkMouth(ctr.x, ctr.y, 2.6, S.talk, P.mouthIn)}</g>`;
  const ring = (rx, ry) => Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.283; return surf(shift + rx * Math.cos(a), v0 + ry * Math.sin(a), 0.25); });
  const tongue = S.tongue > 0.05 ? (() => { const a = (S.tongueAng + 180) * RAD, l = 6 * S.tongue, e = { x: ctr.x + Math.sin(a + 3.14159) * l * 0, y: ctr.y }; const ang = S.tongueAng * RAD, ex = ctr.x + Math.sin(ang) * l, ey = ctr.y + Math.cos(ang) * l; return `<path d="M${pt(ctr)} L${f2(ex)},${f2(ey)}" stroke="${INK}" stroke-width="3.1" stroke-linecap="round"/><path d="M${pt(ctr)} L${f2(ex)},${f2(ey)}" stroke="${P.tongue}" stroke-width="2.2" stroke-linecap="round"/>`; })() : "";
  if (mode === "o" || mode === "wide") { const [rx, ry] = mode === "wide" ? [1.6, 1.2] : [1.3, 1.5]; return `<path d="${smoothD(ring(rx, ry))}" fill="${P.mouthIn}" stroke="${P.lip}" stroke-width="0.7"/>` + tongue; }
  if (mode === "purse") return line(pts(5, (u) => -0.3 * (1 - u * u)).map((p, i, a) => ({ x: lerp(ctr.x, p.x, 0.5), y: p.y })), P.lip, 0.9) + `<path d="M${pt(surf(shift - 1.8, v0 + 0.8))} l0.4,-0.7 M${pt(surf(shift + 1.8, v0 + 0.8))} l-0.4,-0.7" stroke="${P.skinS}" stroke-width="0.4"/>`;
  if (mode === "smile" || sm_ > 0.05) {
    const up = line(pts(7, (u) => -0.3 - 0.4 * sm_ + 1.4 * sm_ * u * u), P.lip, 0.9);
    if (sm_ >= 0.6) {   // three blunt teeth: two uppers with a gap, one lower off centre
      const hm = 1.5 * sm_, top = pts(7, (u) => -0.3 - 0.4 * sm_ + 1.4 * sm_ * u * u), bot = pts(7, (u) => -0.3 - 0.4 * sm_ + 1.4 * sm_ * u * u - hm * (1 - u * u) * 1.0);
      let s = `<path d="${smoothD([...top, ...bot.slice().reverse().slice(1, -1)])}" fill="${P.mouthIn}" stroke="${P.lip}" stroke-width="0.7"/>`;
      for (const dx of [-1.0, 0.3 + 0.5]) { const a = surf(shift + dx, v0 - 0.2 + 0.0), b = surf(shift + dx + 1.5, v0 - 0.2); const w = Math.abs(b.x - a.x) || 0.5; s += `<rect x="${f2(Math.min(a.x, b.x))}" y="${f2(a.y - 0.1)}" width="${f2(w)}" height="1.1" rx="0.4" fill="${P.teeth}" stroke="${INK}" stroke-width="0.3"/>`; }
      const lo = surf(shift + 0.9, v0 - 1.0 * sm_), lo2 = surf(shift + 2.2, v0 - 1.0 * sm_); s += `<rect x="${f2(Math.min(lo.x, lo2.x))}" y="${f2(lo.y - 0.6)}" width="${f2(Math.abs(lo2.x - lo.x) || 0.5)}" height="0.9" rx="0.4" fill="${P.teeth}" stroke="${INK}" stroke-width="0.3"/>`;
      return s + tongue;
    }
    return up + tongue;
  }
  return line(pts(7, (u) => -0.2 + 0.35 * u * u), P.lip, 0.9) + tongue;   // thin line 6.5 wide, slightly sunken
}

// ---------------------------------------------------------------- chain, needle, straw, bowl
function chainLinks(S, P3, pitch = 3.7) {   // P3 = screen polyline; links alternate: a 4.5 x 3 oval, then a short bar
  const P = S.P; let s = "", dist = 0, i = 0, acc = 0, seg = 0;
  const len = []; let tot = 0; for (let j = 1; j < P3.length; j++) { tot += Math.hypot(P3[j].x - P3[j - 1].x, P3[j].y - P3[j - 1].y); len.push(tot); }
  const at = (d) => { let j = 0; while (j < len.length - 1 && len[j] < d) j++; const a = P3[j], b = P3[j + 1], l0 = j ? len[j - 1] : 0, u = (d - l0) / ((len[j] - l0) || 1); return { x: lerp(a.x, b.x, clamp(u)), y: lerp(a.y, b.y, clamp(u)), ang: Math.atan2(b.y - a.y, b.x - a.x) / RAD }; };
  for (let d = 1.2; d <= tot - 0.5; d += pitch, i++) {
    const q = at(d);
    if (i % 2 === 0) s += `<g transform="translate(${f2(q.x)},${f2(q.y)}) rotate(${f2(q.ang)})"><ellipse rx="2.25" ry="1.5" fill="none" stroke="${INK}" stroke-width="1.5"/><ellipse rx="2.25" ry="1.5" fill="none" stroke="${P.steel}" stroke-width="0.8"/><path d="M-1.4,-0.9 L0.2,-1.2" stroke="${P.steelH}" stroke-width="0.35" stroke-linecap="round"/></g>`;
    else s += `<g transform="translate(${f2(q.x)},${f2(q.y)}) rotate(${f2(q.ang)})"><rect x="-2" y="-0.75" width="4" height="1.5" rx="0.7" fill="${P.steelS}" stroke="${INK}" stroke-width="0.5"/></g>`;
  }
  return s;
}
function needleSvg(S, x, y, ang, held) {
  const P = S.P, u = 6;
  return `<g transform="translate(${f2(x)},${f2(y)}) rotate(${f2(ang)})"><path d="M0,${-u} Q4.2,0 -0.6,${u}" stroke="${INK}" stroke-width="1.9" fill="none" stroke-linecap="round"/><path d="M0,${-u} Q4.2,0 -0.6,${u}" stroke="${P.steel}" stroke-width="0.9" fill="none" stroke-linecap="round"/><path d="M1.2,-3 Q2.6,0 1.5,3" stroke="${P.steelH}" stroke-width="0.35" fill="none"/><ellipse cx="0" cy="${-u + 0.4}" rx="0.55" ry="1.1" fill="${INK}"/>${held ? "" : `<circle cx="-1.8" cy="-0.5" r="0.9" fill="${P.steelS}" stroke="${INK}" stroke-width="0.4"/>`}</g>`;
}
function strawBit(S, p, ang, len, i, t0) {
  const P = S.P, a = ang * RAD, dx = Math.cos(a) * len / 2, dy = Math.sin(a) * len / 2, bent = hash(i + 41) < 0.3;
  const pts = bent ? `M${f2(p.x - dx)},${f2(p.y - dy)} L${f2(p.x)},${f2(p.y)} L${f2(p.x + dy * 0.8)},${f2(p.y - dx * 0.8)}` : `M${f2(p.x - dx)},${f2(p.y - dy)} L${f2(p.x + dx)},${f2(p.y + dy)}`;
  return `<path d="${pts}" stroke="${INK}" stroke-width="1.1" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${pts}" stroke="${P.straw}" stroke-width="0.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${f2(p.x - dy * 0.25)},${f2(p.y + dx * 0.25)} l${f2(dy * 0.5)},${f2(-dx * 0.5)}" stroke="${P.strawS}" stroke-width="0.3"/>`;
}
function strawSvg(S, K, t) {
  const C = S.C, R = K.sackR, hp = sackAt(R, 0.17, -Math.PI * 0.62).p, bits = [];
  const mk = (i, age) => {
    const flut = 40 * Math.sin(2 * Math.PI * 2 * age + i), fall = 60 * age, h0 = hp[2] - 1, h = Math.max(0.4, h0 - fall), landed = h0 - fall <= 0.4;
    const lat = hp[0] + (hash(i) - 0.5) * 6 + (landed ? (hash(i + 7) - 0.5) * 10 : 3 * Math.sin(2 * Math.PI * 2 * age + i)), f = hp[1] - 2 - (hash(i + 3)) * (landed ? 10 : 3);
    const p = pr(C, [lat, f, h]); bits.push(strawBit(S, p, landed ? hash(i + 11) * 180 - 90 : flut - 90 + 90 * hash(i), 4 + hash(i + 5) * 5, i));
  };
  if (K.gs) { for (let i = 0; i < 3; i++) { const age = K.gs.age - 0.03 * i; if (age >= 0 && age < 4) mk(i, age); } }
  else if (S.strawRate > 0) { const n = Math.floor(t * S.strawRate); for (let i = Math.max(0, n - 40); i <= n; i++) { const age = t - i / S.strawRate; if (age >= 0) mk(i, age); } }
  return bits.join("");
}
function spillSvg(S, K, t) {
  if (S.spill <= 0.01) return "";
  const C = S.C; let s = "";
  if (S.sackTip >= 0.3) {   // the sack's neck swung forward, mouth down in front of the chest: a stream 10 wide (36 stalks) falling to a pile 10 high and 35 wide
    const m = pr(C, K.sackR[9].c), n = Math.round(36 * S.spill);
    for (let i = 0; i < n; i++) {
      if (i % 3 === 2) { const u = hash(i + 90), x = m.x + (hash(i + 91) - 0.5) * 35 * (1 - (1 - u) ** 2 * 0.3), top = -10 * (1 - ((x - m.x) / 17.5) ** 2) ** 0.8, y = top * hash(i + 92); s += strawBit(S, { x, y: y - 0.5 }, hash(i + 93) * 140 - 70, 6 + hash(i + 94) * 3, i + 100); }
      else { const x = m.x + (hash(i + 95) - 0.5) * 10, y = lerp(m.y + 2, -9, hash(i + 96)); s += strawBit(S, { x, y }, 80 + hash(i + 97) * 20, 6 + hash(i + 98) * 3, i + 200); }
    }
    return s;
  }
  const P = S.P, n = Math.round(36 * S.spill);
  for (let i = 0; i < n; i++) {
    const u = (hash(i + 90) - 0.5) * 2, lat = 20 + u * 19, f = K.hipF + 28 + (hash(i + 91) - 0.5) * 14, hmax = 10 * (1 - u * u) ** 0.8, h = hash(i + 92) * hmax, p = pr(C, [lat, f, h + 0.5]);
    s += strawBit(S, p, hash(i + 93) * 150 - 75, 6 + hash(i + 94) * 3, i + 100);
  }
  return s;
}
// the bowl (FABLE-CHECK 14: 24 across, 11 high, rim band 2.2 #2f5bd0; the sets lib owns the final one, this is the people-sheet copy). screen cm. kind "side" | "base" (its base to the camera)
function bowlSvg(S, K) {
  const b = S.bowl, P = S.P, m = K.m;
  let p = b.rel === "mouth" ? { x: m.mouthP.x + b.dx, y: m.mouthP.y + b.dy } : pr(S.C, [b.lat, b.f, b.h]);
  if (b.kind === "base") return `<g transform="translate(${f2(p.x)},${f2(p.y)})"><circle r="12" fill="${P.bowl}" stroke="${INK}" stroke-width="0.9"/><circle r="12" fill="none" stroke="#2f5bd0" stroke-width="2.2" transform="scale(0.92)"/><circle r="5.2" fill="${P.bowlS}" stroke="${INK}" stroke-width="0.6"/></g>`;
  return `<g transform="translate(${f2(p.x)},${f2(p.y)}) rotate(${f2(b.tilt || 0)})"><path d="M-12,-5.5 Q-11.5,5.5 0,5.5 Q11.5,5.5 12,-5.5 Z" fill="${P.bowl}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/><path d="M4,-4 Q10,-2 9.4,2.2 Q5,5 0,5.2 Q8,3 4,-4 Z" fill="${P.bowlS}"/><path d="M-12,-5.5 L12,-5.5 L11.7,-3.3 L-11.7,-3.3 Z" fill="#2f5bd0" stroke="${INK}" stroke-width="0.6"/><ellipse cx="0" cy="-5.5" rx="12" ry="2.6" fill="${P.bowl}" stroke="${INK}" stroke-width="0.9"/><ellipse cx="0" cy="-5.4" rx="9.6" ry="1.8" fill="${P.porridge}"/></g>`;
}

// ---------------------------------------------------------------- assemble
function ensure(S) { S.P = palette(S.light); S.C = camOf(S.yaw); S.litSide = S.key * S.flip; return S; }
export function perchta(st = {}, t = 0) {
  const S = ensure(norm(st));
  if (S.kind === "shadows") return { svg: footShadowPair({ x: S.x, y: S.y, k: S.k, web: S.webSpread, stretch: 3, flip: S.flip, t }), m: {} };
  const C = S.C, P = S.P, K = skeleton(S, t), gs = K.gs;
  if (gs) { S.fringeWag = S.fringeWag || gs.wag; S.chainSwing = S.chainSwing + gs.chainSw; S.bounceNow = gs.bounce; }
  // feet
  K.feet = gs ? { shoe: { f: 6 + gs.shoe.f, h: gs.shoe.h, pitch: gs.shoe.pitch }, goose: { f: 6 + gs.goose.f, h: gs.goose.h, pitch: gs.goose.pitch } } : { shoe: { f: 6, h: 0, pitch: 0 }, goose: { f: 6, h: 0, pitch: 0 } };
  const gA = footFrame(S, -1, K.feet.goose.f, K.feet.goose.h, 0, -20)(0, 4.5, 4.5), hipG = [-8, K.hipF, K.hipH], ik = ik2(hipG, gA, 50, 52, [0, 1, 0]);
  K.legG = { up: (len) => A3(gA, M3(U3(S3(ik.mid, gA)), len)), knee: ik.mid };
  const lift = gs ? gs.goose.knee : 0; K.goose = { kneeP: lift > 0.05 ? { f: ik.mid[1], h: 67 } : null };
  const SK = skirtGeom(S, K, t);
  if (S.bowl && S.bowl.hf) { const b0 = S.bowl, mr = K.mouthRig, { fw, up } = K.hf, cf = mr[1] + fw[0] * b0.df + up[0] * b0.dh, ch = mr[2] + fw[1] * b0.df + up[1] * b0.dh; S.bowl = { ...b0, lat: 0, f: cf, h: ch, hf: 0 }; S.handL = { lat: 11, f: cf, h: ch }; S.handR = { lat: -11, f: cf, h: ch }; }
  K.dref = (SK.hemF + SK.rings[10].rz + 9) * C.c;   // the floor line sits under the hem's front edge; items in front of it drop toward the camera
  K.sackR = sackRings(S, K);
  const parts = [], add = (pri, svg, name) => parts.push({ pri, svg, name });
  const front = C.c > 0.25, back = C.c < -0.25;
  // sack first (it also fills K.sackTop / K.m); then body
  const sk = sackSvg(S, K, t); const humpTop = -sk.b.b.y0;
  add(back ? 6 : 1, sk.svg, "sack");
  add(0, spillSvg(S, K, t), "spill");
  add(C.s > 0.2 ? (K.goose.kneeP ? 3.3 : 2.2) : 2, gooseSvg(S, K, t) + gooseShank(S, K), "goose");
  add(2.1, shoeSvg(S, K, t), "shoe");
  const skirt = skirtSvg(S, K, SK, t);
  add(3, skirt.svg + beltSvg(S, K, SK) + apronSvg(S, K, SK), "skirt");
  if (!front) add(3.6, shawlPoint(S, K, SK, t), "shawlpoint");
  const shw = shawlSvg(S, K, t); add(5, shw.svg, "shawl");
  // arms
  const armSet = (side) => {
    const isL = side > 0, pose = isL ? S.handPoseL : S.handPoseR, tgt = isL ? S.handL : S.handR;
    const A = solveArm(S, K, side, tgt, pose, t);
    const mode = S.knife, fwd = C.s > 0.15 ? 1 : C.s < -0.15 ? -1 : 0;
    if (!isL) {   // the knife hand
      const holding = mode !== "belt";
      let th = 180 - 12 * fwd; if (mode === "up") th = lerp(168 - 12 * fwd, 0, S.knifeRaise); else if (mode === "behind") th = 180 + 14 * (fwd || 1); else if (mode === "tap") th = 120 * (fwd || 1);
      A.hand.ang = holding ? th : undefined; A.holding = holding; A.th = th; A.behind = mode === "behind";
    }
    return A;
  };
  const arms = [armSet(1), armSet(-1)].filter((_, i) => !(S.silhouette && i === 0)).map((A) => ({ A, R: armSvg(S, K, A.side, A, t) }));
  const needleAt = pr(C, [K.at(44).lat + 8, K.at(44).f + 10.8 * K.at(44).dh, K.at(44).h - 10.8 * K.at(44).df]);
  for (const { A, R } of arms) {
    const isL = A.side > 0, near = (isL ? -1 : 1) * C.s >= 0;   // the near arm in a side view
    let s = R.svg;
    if (!isL && A.holding && A.behind) add(2.9, knifeSvg(S, { x: R.wrist.x, y: R.wrist.y, ang: A.th, bl: 10 }), "knifeBehind");
    else if (!isL && A.holding) { let kf = knifeSvg(S, { x: R.wrist.x, y: R.wrist.y, ang: A.th }); s += kf; }
    if (isL && S.needleOut) s += needleSvg(S, R.wrist.x + Math.sin(R.ang * RAD) * -6, R.wrist.y - Math.cos(R.ang * RAD) * 9 * 0 - 9, 8, true);
    s += R.hand;
    const pri = back ? 5.2 : front ? (A.under ? 4.5 : 6) : (near ? 6.5 : 2.5);
    add(pri, s, isL ? "armL" : "armR");
  }
  // belt items: the empty knife loop on the right hip, the hook + chain coil on the left hip
  const bt = K.belt;
  let belt = "";
  const hipP = (lat, fo, ho) => pr(C, [bt.lat + lat, bt.f + fo, bt.h + ho]);
  const visR = 0.6 * C.c + C.s > -0.2, visL = 0.6 * C.c - C.s > -0.2;
  if (visR) { const lp = hipP(-17.6, 5.2, -0.5), x = lp.x; belt += `<path d="M${f2(x - 1.7)},${f2(lp.y - 2.4)} L${f2(x - 1.7)},${f2(lp.y + 2.6)} L${f2(x + 1.7)},${f2(lp.y + 2.6)} L${f2(x + 1.7)},${f2(lp.y - 2.4)} Z" fill="${P.belt}" stroke="${INK}" stroke-width="0.7"/><path d="M${f2(x - 1.7)},${f2(lp.y + 0.2)} h3.4" stroke="${P.beltS}" stroke-width="0.5"/>`;
    if (S.knife === "belt") { const kp = lp; belt += knifeSvg(S, { x: kp.x, y: kp.y - 10.5, ang: 180 }); } }
  if (visL) {
    const hk = hipP(15, 6.2, -1.5), sw = (S.chainSwing || 0) * Math.sin(t * 2 * Math.PI * 0.6) * RAD, scale = 1 - S.chainOut;
    belt += `<path d="M${f2(hk.x - 1.2)},${f2(hk.y - 2.2)} L${f2(hk.x - 1.2)},${f2(hk.y + 1)} q0,2.2 2.4,2.2" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M${f2(hk.x - 1.2)},${f2(hk.y - 2.2)} L${f2(hk.x - 1.2)},${f2(hk.y + 1)} q0,2.2 2.4,2.2" stroke="${P.steelS}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
    if (scale > 0.02) [10, 13, 16].forEach((d, i) => { const dd = d * scale, w = 2.4 + i * 0.9, o = (i - 1) * 1.7, pts = [[0, 0], [-w, -dd * 0.45], [-w * 0.5, -dd * 0.9], [0.2, -dd], [w * 0.5, -dd * 0.9], [w, -dd * 0.45], [0, 0]].map(([x, y]) => ({ x: hk.x + o + x * Math.cos(sw) - y * Math.sin(sw) * -1 * -1 * 0 + y * Math.sin(sw) * -1, y: hk.y - y * Math.cos(sw) + x * Math.sin(sw) * 0 + 1.2 }));
      belt += chainLinks(S, pts, Math.max(3.4, pts.reduce((a, p, j) => j ? a + Math.hypot(p.x - pts[j - 1].x, p.y - pts[j - 1].y) : 0, 0) / 5)); });
  }
  add(5.4, belt, "belt");
  // needle on the left chest + the chain: out = hangs from the eye to just above the floor; in = one loose curve to the coil (about 9 links)
  let ndl = "";
  if (C.c - 0.3 * C.s > 0.1 && !S.needleOut) {
    ndl += needleSvg(S, needleAt.x, needleAt.y, 24, false);
    const hk = hipP(15, 6.2, -1.5), sag = { x: (needleAt.x + hk.x) / 2 + 3.5, y: (needleAt.y + hk.y) / 2 }, E = { x: needleAt.x, y: needleAt.y - 4.6 };
    if (S.chainOut < 0.98) { const pts = [E, { x: lerp(E.x, sag.x, 0.5) + 2.2, y: lerp(E.y, sag.y, 0.5) }, sag, { x: lerp(sag.x, hk.x, 0.5) + 1.4, y: lerp(sag.y, hk.y, 0.5) }, hk]; ndl += chainLinks(S, pts, 3.9); }
  }
  if (S.chainOut > 0.02) {
    const E = S.needleOut && arms[0] ? { x: arms[0].R.wrist.x + 1, y: arms[0].R.wrist.y - 8 } : { x: needleAt.x, y: needleAt.y - 4.6 };
    if (S.handL && S.chainOut > 0.9 && !S.needleOut && S.silhouette == null) { const wl = arms.find((q) => q.A.side > 0)?.R.wrist; if (wl) { const pts = [E, { x: lerp(E.x, wl.x, 0.5) + 1, y: lerp(E.y, wl.y, 0.5) }, { x: wl.x, y: wl.y - 1 }, { x: wl.x + 0.4, y: lerp(wl.y, -8, 0.4) }, { x: wl.x + 0.2, y: lerp(wl.y, -8, 0.75) }, { x: wl.x, y: -8 }]; ndl += chainLinks(S, pts, 3.7); } } else {
    const Ltot = 125 * S.chainOut, Lh = Math.min(Ltot, E.y * -1 + K.sackTop.c[2] * 0 + (-E.y) - 3), th = (S.chainSwing || 0) * Math.sin(t * 2 * Math.PI * 0.6) * RAD, n = 14, pts = [];
    const maxLen = Math.max(8, -E.y - 3);
    const len = Math.min(Ltot, maxLen);
    for (let i = 0; i <= n; i++) { const d = len * i / n, sw = Math.sin(th) * d * (0.6 + 0.4 * i / n); pts.push({ x: E.x + sw + Math.sin(th) * 0, y: E.y + Math.cos(th * 0.5) * d }); }
    ndl += chainLinks(S, pts, 3.7);
  } }
  add(S.needleOut ? 6.8 : 5.5, ndl, "chain");
  // head last (in a back view it sits behind the shawl, the hump and the sack)
  const head = headSvg(S, K, t);
  add(back ? 4 : 7, head, "head");
  if (S.bowl) add(8, bowlSvg(S, K), "bowl");
  add(9, strawSvg(S, K, t), "straw");
  parts.sort((a, b) => a.pri - b.pri);
  let body = parts.map((p) => p.svg).join("");
  // the join test: the hood must overlap the shawl, the neck base must sit inside the shawl
  const shHull = shw.b.hull, join = polyGap(K.hoodHull, shHull);
  const nb = K.m.neckBase, joinOk = join < 0.01 && inPoly(nb, shHull);
  const sil = S.silhouette;
  let defs = "", wrapOpen = "", wrapClose = "";
  const T = `translate(${f2(S.x)},${f2(S.y)}) scale(${f2(S.k * S.flip * (sil ? sil.stretch[0] : 1))},${f2(S.k * (sil ? sil.stretch[1] : 1))})`;
  if (sil) { const id = rid("sil"); defs = `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feFlood flood-color="${sil.color}"/><feComposite in2="SourceAlpha" operator="in"/></filter>`; wrapOpen = `<g filter="url(#${id})">`; wrapClose = "</g>"; }
  const shoeToe = K.feet.shoe.f + 27;
  const m = { humpTop, skullTop: K.m.skullTop, peakTop: K.m.peakTop, collar: { h: K.collar.h, f: K.collar.f }, nose: K.m.noseTip && { x: K.m.noseTip.x, h: -K.m.noseTip.y }, noseAheadOfShoe: K.m.noseTip && S.yaw === 90 ? K.m.noseTip.x - shoeToe : null, head: { x: K.m.headC.x, y: K.m.headC.y }, faceArea: K.m.faceArea, hoodArea: K.m.hoodArea, hoodW: bbox(K.m.hoodHull).w, hoodH: bbox(K.m.hoodHull).h, shawlW: shw.b.b.w, goose: K.gooseFoot ? bbox(K.gooseFoot) : null, armL: [35, 34, 21], join: { gap: join, neckInShawl: inPoly(nb, shHull), ok: joinOk }, hipH: K.hipH };
  return { svg: `${defs}<g transform="${T}"><g class="perchta" stroke-linejoin="round">${wrapOpen}${body}${wrapClose}</g></g>`, m, K };
}
export function measure(st = {}, t = 0) { return perchta(st, t).m; }

// ---------------------------------------------------------------- stamps (px): the shoe + goose SHADOW, the shoe + goose SNOW PRINT (FABLE-CHECK item 6). EXPORTED FOR THE SETS LIB.
// Frame of every stamp: x, y = the HEEL BACK of the foot in px, k px per cm, toes up (-y) at ang 0; ang = deg clockwise.
const SHADOW = "#1b1a3a", SNOW = { night: "#8fa6d8", dawn: "#b9c9e8" }, CRESC = "#5f74b8";
export function footShadowPair(st = {}) {   // SHADOW: fill #1b1a3a, crisp edge, no stems, no drips, no claw dots. Goose screen-left (her right foot), lines `sep` cm apart (36).
  const { x = 0, y = 0, k = 6, stretch = 1, shear = 0, web = 1, fill = SHADOW, opacity = 1, toes = "down", flip = 1, sep = 36, shank = 0 } = st, G = gooseGeom(web), So = shoeGeom();
  const dir = toes === "down" ? 1 : -1, tf = (cx) => `translate(${f2(x + cx * k)},${f2(y)}) matrix(${k},0,${f2(shear * dir)},${f2(k * stretch * dir)},0,0)`, ps = (P) => `<path d="${polyD(P, 1, 1)}" fill="${fill}"/>`;
  const bar = shank > 0 ? `<path d="M${-STAMP.shank / 2},${-shank} L${STAMP.shank / 2},${-shank} L${STAMP.shank / 2},4 L${-STAMP.shank / 2},4Z" fill="${fill}"/>` : "";
  return `<g opacity="${opacity}"><g transform="${tf(-sep / 2 * flip)}">${G.polys.map(ps).join("")}${bar}</g><g transform="${tf(sep / 2 * flip)}">${ps(So.poly)}${bar}</g></g>`;
}
export function gooseShadow(st = {}) { const { x = 0, y = 0, k = 6, stretch = 1, shear = 0, web = 1, fill = SHADOW, toes = "down", shank = 0 } = st, G = gooseGeom(web), dir = toes === "down" ? 1 : -1;
  return `<g transform="translate(${f2(x)},${f2(y)}) matrix(${k},0,${f2(shear * dir)},${f2(k * stretch * dir)},0,0)">${G.polys.map((P) => `<path d="${polyD(P, 1, 1)}" fill="${fill}"/>`).join("")}${shank > 0 ? `<path d="M${-STAMP.shank / 2},${-shank} L${STAMP.shank / 2},${-shank} L${STAMP.shank / 2},4 L${-STAMP.shank / 2},4Z" fill="${fill}"/>` : ""}</g>`; }
export function shoeShadow(st = {}) { const { x = 0, y = 0, k = 6, stretch = 1, shear = 0, fill = SHADOW, toes = "down", shank = 0 } = st, So = shoeGeom(), dir = toes === "down" ? 1 : -1;
  return `<g transform="translate(${f2(x)},${f2(y)}) matrix(${k},0,${f2(shear * dir)},${f2(k * stretch * dir)},0,0)"><path d="${polyD(So.poly, 1, 1)}" fill="${fill}"/>${shank > 0 ? `<path d="M${-STAMP.shank / 2},${-shank} L${STAMP.shank / 2},${-shank} L${STAMP.shank / 2},4 L${-STAMP.shank / 2},4Z" fill="${fill}"/>` : ""}</g>`; }
// SNOW PRINT: no INK outline. Pressed in: inside = snow shade (#8fa6d8 night, #b9c9e8 dawn), toe grooves 20 % darker than the web, a crescent 1.5 wide of #5f74b8 along the edge
// nearest the light, a white lit rim 1.2 on the far edge; claw dots 1.5 (goose only) 1.5 ahead of each tip. light = screen deg TOWARD the light (SVG angle: 0 right, 90 down; default 225 = upper left).
function snowPrint(st, polys, extra, groove, line) {
  const { x = 0, y = 0, k = 6, ang = 0, tone = "night", shade, light = 225, rim = "#ffffff", crescent = CRESC } = st, sh = shade || SNOW[tone] || SNOW.night;
  const la = (light - ang) * RAD, lx = Math.cos(la), ly = Math.sin(la);   // light direction in the stamp's own frame (screen-up y)
  const shapes = (fill, ps = polys) => ps.map((P) => `<path d="${polyD(P)}" fill="${fill}"/>`).join(""), cp = (id, dx, dy) => `<clipPath id="${id}">${polys.map((P) => `<path d="${polyD(P)}" transform="translate(${f2(dx)},${f2(dy)})"/>`).join("")}</clipPath>`;
  const i0 = rid("sp"), i1 = rid("sp"), i2 = rid("sp"), d1 = [1.2 * lx, 1.2 * ly], d2 = [-0.3 * lx, -0.3 * ly];
  return `<g transform="translate(${f2(x)},${f2(y)}) rotate(${f2(ang)}) scale(${k})">${cp(i0, 0, 0)}${cp(i1, d1[0], d1[1])}${cp(i2, d2[0], d2[1])}<g clip-path="url(#${i0})">${shapes(rim)}<g clip-path="url(#${i1})">${shapes(crescent)}<g clip-path="url(#${i2})">${shapes(sh)}${groove ? groove(mix(sh, "#000000", 0.2)) : ""}${line ? line(mix(sh, "#000000", 0.2)) : ""}</g></g></g>${extra || ""}</g>`;
}
export function goosePrint(st = {}) {
  const G = gooseGeom(st.web ?? 1), dots = G.toes.map((t) => `<circle cx="${f2(t.tip[0] + t.u[0] * 3.75)}" cy="${f2(-(t.tip[1] + t.u[1] * 3.75))}" r="0.75" fill="${CRESC}"/>`).join("");
  return snowPrint(st, G.polys, dots, (dk) => G.toes.map((t) => `<path d="${polyD(t.poly)}" fill="${dk}"/>`).join(""));
}
export function shoePrint(st = {}) {
  const So = shoeGeom(), bb = 5.5, w = So.hw(bb) + 0.2;
  return snowPrint(st, [So.poly], "", null, (dk) => `<path d="M${-w},${-bb} L${w},${-bb}" stroke="${dk}" stroke-width="0.8"/>`);
}
// ---------------------------------------------------------------- props alone (sheets): px placement, k px per cm, st.light as for the rig
const propS = (st) => ensure(Object.assign({}, DEF, { glint: 0.3, sparkle: 0 }, st));
export function propKnife(st = {}) { const S = propS(st); return `<g transform="translate(${f2(S.x)},${f2(S.y)}) scale(${S.k})">${knifeSvg(S, { x: 0, y: 0, ang: S.ang ?? 90 })}</g>`; }   // lying: ang 90 = blade to the right
export function propNeedle(st = {}) { const S = propS(st); return `<g transform="translate(${f2(S.x)},${f2(S.y)}) scale(${S.k})">${needleSvg(S, 0, 0, S.ang ?? 24, !!S.held)}</g>`; }
export function propChain(st = {}) {   // out 0..1: 0 = three U loops on the iron hook, 1 = hanging from the needle's eye
  const S = propS(st), out = S.out ?? 0, P = S.P; let s = `<g transform="translate(${f2(S.x)},${f2(S.y)}) scale(${S.k})">`;
  s += `<path d="M-1.2,-2.2 L-1.2,1 q0,2.2 2.4,2.2" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M-1.2,-2.2 L-1.2,1 q0,2.2 2.4,2.2" stroke="${P.steelS}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
  [10, 13, 16].forEach((d, i) => { const dd = d * (1 - out), w = 2.4 + i * 0.9, o = (i - 1) * 1.7; if (dd < 0.5) return; const pts = [[0, 0], [-w, dd * 0.45], [-w * 0.5, dd * 0.9], [0.2, dd], [w * 0.5, dd * 0.9], [w, dd * 0.45], [0, 0]].map(([x, y]) => ({ x: o + x, y: 1.2 + y })); s += chainLinks(S, pts, Math.max(3.4, pts.reduce((a, p, j) => j ? a + Math.hypot(p.x - pts[j - 1].x, p.y - pts[j - 1].y) : 0, 0) / 5)); });
  if (out > 0.02) { const n = 12, len = 125 * out, th = (S.swing || 0) * RAD, pts = []; for (let i = 0; i <= n; i++) pts.push({ x: 24 + Math.sin(th) * len * i / n, y: -4 + len * i / n * Math.cos(th) }); s += needleSvg(S, 24, -2, 24, false) + chainLinks(S, pts, 3.7); }
  return s + "</g>";
}
export function propStraw(st = {}) {   // a sheaf of stalks (n) with a tuft and bits
  const S = propS(st), n = S.n ?? 16; let s = `<g transform="translate(${f2(S.x)},${f2(S.y)}) scale(${S.k})">`;
  for (let i = 0; i < n; i++) s += strawBit(S, { x: (hash(i) - 0.5) * 36, y: -hash(i + 4) * 8 }, hash(i + 9) * 160 - 80, 4 + hash(i + 2) * 5, i);
  return s + "</g>";
}

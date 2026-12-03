// Lake Bodom GOLD site plate (builder, 3 Dec 2026): the p06 camp-site plate (painted MORNING, overcast) relit to the evening arrival (GOLD) and to
// DAWN, plus shots 8a / 8b / 8c on GOLD p06 (they were planned on the dropped p07). Pattern of bodom-p25-shots.mjs (imports its H read-only).
//
// ---------------------------------------------------------------- USAGE (the director reads this, not the code)
//   import { SHOTS, shotFrame, shotDur, plateFrame, GOLD_MAP, DAWN_MAP } from "../lib/bodom-p25-gold.mjs";
//   draw(t) { return shotFrame("8a", t); }            // one 1080x1920 <svg> frame, t in shot seconds 0..SHOTS[id].s   (ids "8a" "8b" "8c")
//   plateFrame("gold" | "dawn", { cam: [x, y, z] })   // the relit plate alone (still), no people
//   goldPlate(d) / dawnPlate(d)                       // the relit plate P (plate25), draw it like any plate; defsOf("gold"|"dawn") = the <defs> it needs
//
// RELIGHT METHOD: plate25 relight(P, null, MAP) with MAP = a {from: to} map of the plate's 40-colour palette (GOLD_MAP / DAWN_MAP, built here:
//   the target colours come from the LIGHT.GOLD / LIGHT.DAWN ladders of crime-bodom-sets3 where one fits (sky.top / hor / rose, water col / glit /
//   rip, mat.grass / path / pine / bark / birch / reeds lit + shade, haze, shadow col), the other colours get a warm grade: gain, plum in the
//   shadows, gold in the lights). Exact palette work, no filter. The sky (every #f0e2cf path) and the water (#9699a0) are the only url() fills:
//   p06's sky is one cut-out set, so a GOLD sky = ONE radial gradient round the low sun (disc + 3 hard rings, then peach -> rose -> dusky blue) and
//   the lake = one elliptical gradient under it (gold sheen column), both in plate px so they ride with their layer; defsOf() carries them.
//   GOLD: low evening sun from the right (lake side), peach sky, gold water + the plate's painted glints, violet far shore, warm greens,
//   long soft violet shadows under the people. DAWN: cold blue-grey, contrast pulled in (L' = 0.5 + 0.72 (L - 0.5)), peach band at the left horizon.
//   p06 has NO tent painted: the empty grass ring is where the tent goes (right for the arrival).
//
// SHOTS (SHOTS[id] = { plate "p06", s, light "dusk", d (layer weights), keys (cam25), life, people [...], birds, glints }):
//   8a 2.55 s: Nils helmet off (kit helmetOff dur 1.2, already lifting at the cut, helmet to the right hip), Maila at his right (lake side), heads ~180 px;
//              Seppo + Anja small at bike B behind them (all four off the bikes, D6). Looks: Nils to camera, to Maila 1.4, to the lake 2.1; Maila to the lake 1.6.
//   8b 2.65 s HERO: from behind Nils + Maila; gold lake above their heads; camera pulls back and right; helmet swings once at 0.6, gust 1.0, Maila's head
//              turns to Nils 1.9 (holds); glitter twinkling, swallows crossing the sun.
//   8c 2.30 s: Seppo + Anja walk in from bike B (kit walk quiet, tune step 0.30), Seppo calls (laugh 0.5-0.8), Anja smiles at him 1.2, pushes her kerchief back 1.75.
//   People = HK teens (drawTeen, light "dusk", shadeSide -1 = key light from the right), kit stand / walk / helmetOff, feet on the grass with a
//   contact shadow + a long soft violet cast shadow to the left (multiply). Plate px; they live on slot weight 1.0 (between near and fg).
// Never still: camera drift (cam25 life), kit breath, glitter, swallows.
import { H } from "./bodom-p25-shots.mjs";
import { drawTeen, teen, SETS } from "./crime-bodom-hk-people.mjs";
import { stand, walk, reach, helmetOff, propOf, project, joints, torso } from "./kit.mjs";
import { surface, heldProp } from "./contacts.mjs";
import { mittHand } from "./limbs.mjs";
import { mix } from "./oldcel.mjs";
import { LIGHT as L3 } from "./crime-bodom-sets3.mjs";

const { Q, T2call, clamp, ez, f2, hash, wob } = H;
const lc = (s) => s.toLowerCase(), c01 = (v) => Math.max(0, Math.min(1, v));
const rgb = (h) => { h = lc(h).replace("#", ""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const hex = (c) => "#" + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const lum = (c) => (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255;
const PW = 941, PH = 1672;

// ================================================================ the relight maps
const PALETTE = ["#16100e", "#2d2615", "#38322f", "#3c4a54", "#402119", "#414228", "#553c26", "#58441c", "#595529", "#5d544e", "#667075", "#6d3e2b", "#736029", "#776a5d", "#7f722f", "#84704e", "#847321", "#875939", "#895c22", "#898479", "#9699a0", "#9a8734", "#9f8e7e", "#a0553f", "#a59269", "#ad7f54", "#ae7e36", "#aea599", "#af952b", "#b4b7ba", "#b69a42", "#c7b294", "#c8a96c", "#caac34", "#d0c5b6", "#d29b42", "#dfc570", "#ebd9b1", "#ede1da", "#f0e2cf"];
const G = L3.GOLD, D = L3.DAWN;
// GOLD grade of a colour the ladders do not name: warm gain, plum in the shadows, gold in the lights
function goldGrade(h) {
  const c = rgb(h), l = lum(c); let o = [c[0] * 1.13 + 6, c[1] * 0.97 + 2, c[2] * 0.76];
  o = rgb(mix(hex(o), "#3a2440", 0.34 * c01(1 - l / 0.4)));          // plum in the darks
  return mix(hex(o), "#ffd890", 0.24 * c01((l - 0.25) / 0.6));        // gold in the lights
}
// DAWN grade: cold, desaturated, low contrast
function dawnGrade(h) {
  const c = rgb(h), l = lum(c), l2 = 0.5 + 0.72 * (l - 0.5), g = [l2 * 255, l2 * 255, l2 * 255];
  const des = c.map((v, i) => g[i] + 0.35 * (v - g[i]));
  return mix(hex(des), "#8fa3b5", 0.42 - 0.12 * c01((l - 0.3) / 0.5));
}
const SKY = "#f0e2cf", WATER = "#9699a0";
const GOLD_OVER = {
  [SKY]: "url(#gold-sky)", [WATER]: "url(#gold-water)",
  "#ede1da": "#fbdca0", "#ebd9b1": "#f9d490",                                  // sky shine lines
  "#3c4a54": "#4d4766", "#667075": G.water.rip, "#b4b7ba": G.water.glit,         // far shore (violet haze), dark water ripple, painted glints
  "#d0c5b6": "#f3d8a8", "#aea599": "#b49a9c", "#c7b294": "#ecc98e",             // birch bark lit / violet shade / warm mid
  "#ae7e36": "#f2b84e", "#d29b42": "#ffd274", "#895c22": "#b8742c",             // reeds: gold heads + stems
  "#9699a0": "url(#gold-water)",
  "#a0553f": "#d06a46", "#6d3e2b": "#7e4430",                                   // the red bike
  "#875939": G.mat.bark.shade, "#553c26": "#6a3a30",                            // trunks: orange side + plum
  "#ad7f54": G.mat.path.lit,                                                    // the path
  "#9a8734": "#bba84a", "#b69a42": "#d6bc52", "#caac34": "#f0cc48", "#af952b": "#e2bc3c", "#dfc570": "#fbe090",
  "#16100e": "#1c1018", "#2d2615": "#2e2218",
};
const DAWN_OVER = {
  [SKY]: "url(#dawn-sky)", [WATER]: "url(#dawn-water)",
  "#ede1da": "#d8dfec", "#ebd9b1": "#e0d6d4",
  "#3c4a54": "#46566c", "#667075": D.water.rip, "#b4b7ba": D.water.glit,
  "#d0c5b6": D.mat.birch.lit, "#aea599": D.mat.birch.shade, "#c7b294": "#bcc0cc",
  "#ae7e36": "#a89a90", "#d29b42": "#c0b2a4", "#895c22": "#6a6458",
  "#9a8734": "#6a806c", "#b69a42": "#788c78", "#caac34": "#8c9c84", "#af952b": "#7a8c78", "#dfc570": "#a4b09c",
  "#16100e": "#1a1e2a", "#2d2615": "#242c34",
};
export const GOLD_MAP = Object.fromEntries(PALETTE.map((c) => [c, GOLD_OVER[c] ?? goldGrade(c)]));
export const DAWN_MAP = Object.fromEntries(PALETTE.map((c) => [c, DAWN_OVER[c] ?? dawnGrade(c)]));

// the url() fills (plate px): GOLD sky = a radial round the low sun on the right (disc + 3 hard rings), GOLD water = the gold sheen column under it
const SUN = [0.80 * PW, 0.262 * PH];
const stops = (a) => a.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("");
export function defsOf(kind) {
  if (kind === "dawn") {
    const sky = `<linearGradient id="dawn-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="470">${stops([[0, D.sky.top], [0.55, "#a4b4d0"], [0.86, D.sky.hor], [1, "#ecc4a8"]])}</linearGradient>`;
    const wat = `<linearGradient id="dawn-water" gradientUnits="userSpaceOnUse" x1="0" y1="485" x2="0" y2="720">${stops([[0, "#8ea2c0"], [0.5, "#7488aa"], [1, "#667a9e"]])}</linearGradient>`;
    return sky + wat;
  }
  const R = 900;
  const sky = `<radialGradient id="gold-sky" gradientUnits="userSpaceOnUse" cx="${f2(SUN[0])}" cy="${f2(SUN[1])}" r="${R}">${stops([
    [0, "#fff6d0"], [0.055, "#fff6d0"], [0.055, "#ffe9a6"], [0.105, "#ffe9a6"], [0.105, "#fddc92"], [0.155, "#fddc92"], [0.155, "#f9cf86"], [0.215, "#f9cf86"],
    [0.40, "#f4bf7e"], [0.62, G.sky.rose], [0.86, "#b8a8bc"], [1, "#8fb0d8"]])}</radialGradient>`;
  const wat = `<radialGradient id="gold-water" gradientUnits="userSpaceOnUse" cx="${f2(SUN[0] - 40)}" cy="560" r="520" gradientTransform="translate(${f2(SUN[0] - 40)} 560) scale(1 0.32) translate(${-f2(SUN[0] - 40)} -560)">${stops([
    [0, "#fff0b8"], [0.16, "#fff0b8"], [0.16, "#fad27c"], [0.34, "#f2c070"], [0.62, "#dca060"], [1, "#a8705c"]])}</radialGradient>`;
  return sky + wat;
}

// the relit plates (cached by plate25 on (P, map)); d = layer weights of the shot
const DEP = { far: 0.85, mid: 0.9, near: 1.0, fg: 1.15 };
export const goldPlate = (d = DEP) => Q.relight(Q.loadPlate("p06", { d }), null, GOLD_MAP);
export const dawnPlate = (d = DEP) => Q.relight(Q.loadPlate("p06", { d }), null, DAWN_MAP);
export function plateFrame(kind = "gold", o = {}) {
  const P = kind === "dawn" ? dawnPlate() : goldPlate(), c = o.cam || [0.5, 0.5, 1.0];
  const cam = Q.cam25([[0, c[0], c[1], c[2]]], 0, { P, life: "none" });
  const fx = kind === "gold" ? T2call("glints", 0.4, { rect: [430, 488, 940, 548], n: 16, hz: 0.7, seed: 4, size: 16, col: "#fff6cc" }) : "";
  return Q.svgFrame(Q.drawPlate(P, cam, fx ? [{ at: "mid", svg: fx }] : [], { bg: o.bg }), { defs: defsOf(kind) });
}

// ================================================================ people (plate px)
const FLOORS = {};
const floorOf = (id, x, y) => surface(`floor.${id}`, [x - 400, y], [x + 400, y]);   // logged again in every draw (contactcheck)
const LIGHTN = "dusk";
// the cast shadow: long, soft, falling to the LEFT and a little toward the lens (sun low on the right, far side); multiply, violet (LIGHT.GOLD.shadow)
function shadowSvg(x, y, hd, len = 3.0, op = 0.3) {
  const d = [-0.95, 0.2], n = [0.2, 0.95], P = (u, v) => [x + d[0] * u * hd + n[0] * v * hd, y + d[1] * u * hd + n[1] * v * hd];
  const W = [[0, 0.8], [0.35, 0.8], [0.55, 0.95], [0.72, 1.2], [0.86, 1.05], [0.93, 0.55]].map(([u, w]) => [u * len, w]);   // feet, hips, waist, shoulders, neck (u in head heights x len / 3)
  const L = W.map(([u, w]) => P(u, -w / 2)), R = W.map(([u, w]) => P(u, w / 2)).reverse(), hc = P(len * 1.0, 0), pts = [...L, ...R].map((q) => q.map(f2).join(",")).join("L");
  return `<g style="mix-blend-mode:multiply" opacity="${op}" fill="${G.shadow.col}"><path d="M${pts}Z"/><ellipse cx="${f2(hc[0])}" cy="${f2(hc[1])}" rx="${f2(0.5 * hd)}" ry="${f2(0.36 * hd)}" transform="rotate(${f2(Math.atan2(d[1], d[0]) * 57.3)} ${f2(hc[0])} ${f2(hc[1])})"/></g>`;
}
const contactSvg = (x, y, hd) => `<ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(1.25 * hd)}" ry="${f2(0.2 * hd)}" fill="#3a2440" opacity="0.30"/>`;
const sm = (t, a, b) => ez((t - a) / (b - a));
const lerp = (a, b, u) => a + (b - a) * u;

// the kit's placeholder helmet (kit-moves.mjs helmetSvg), recoloured: cream basin, leather rim band, goggle lenses; drawn from the pose's helmet frame
function helmetProp(Hm, at, Y, off, k, light, swing = 0, pivot = null) {
  const T = (c) => mix(c, "#f0a850", 0.2), BAS = T("#e6dcc2"), LEA = T("#4a3426"), GL = T("#a9c4d4"), INK = "#170b08";
  const q = (p) => { const r = project(p, at, Y); return [r[0] + off[0], r[1] + off[1]]; }, c = q(Hm.c), o = project([0, 0, 0], at, Y), u3 = project(Hm.U, at, Y), u = [u3[0] - o[0], u3[1] - o[1]], ul = Math.min(1, Math.hypot(u[0], u[1]) / k) || 1e-3;
  const un = [u[0] / (ul * k), u[1] / (ul * k)], ac = [-un[1], un[0]], rk = Hm.r * k * 1.12, rim = rk * Math.sqrt(Math.max(0.02, 1 - ul * ul)), dome = Hm.h * k * Math.max(0.25, ul) * 1.05;
  const pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; pts.push([c[0] + ac[0] * rk * Math.cos(a) + un[0] * dome * Math.sin(a), c[1] + ac[1] * rk * Math.cos(a) + un[1] * dome * Math.sin(a)]); }
  for (let i = 1; i < 16; i++) { const a = Math.PI + Math.PI * i / 16; pts.push([c[0] + ac[0] * rk * Math.cos(a) + un[0] * rim * Math.sin(a), c[1] + ac[1] * rk * Math.cos(a) + un[1] * rim * Math.sin(a)]); }
  const P2 = (p) => `${f2(p[0])},${f2(p[1])}`, sw = Math.max(2.2, 0.03 * k);
  const a0 = [c[0] - ac[0] * rk, c[1] - ac[1] * rk], a1 = [c[0] + ac[0] * rk, c[1] + ac[1] * rk];
  const gl = [-0.35, 0.35].map((s) => [c[0] + ac[0] * rk * s + un[0] * dome * 0.35, c[1] + ac[1] * rk * s + un[1] * dome * 0.35]);
  let s = `<polygon points="${pts.map(P2).join(" ")}" fill="${BAS}" stroke="${INK}" stroke-width="${f2(sw)}" stroke-linejoin="round"/>`
    + `<line x1="${f2(a0[0])}" y1="${f2(a0[1])}" x2="${f2(a1[0])}" y2="${f2(a1[1])}" stroke="${LEA}" stroke-width="${f2(0.12 * k)}" stroke-linecap="round"/>`
    + gl.map((g) => `<circle cx="${f2(g[0])}" cy="${f2(g[1])}" r="${f2(0.11 * k)}" fill="${GL}" stroke="${INK}" stroke-width="${f2(sw * 0.7)}"/>`).join("");
  void light;
  return swing && pivot ? `<g transform="rotate(${f2(swing)} ${f2(pivot[0] + off[0])} ${f2(pivot[1] + off[1])})">${s}</g>` : s;
}
const LOGS = ["__ARMLOG", "__HANDLOG", "__HEADLOG", "__PROPLOG", "__SURFLOG", "__FOOTLOG"];
function drawnHand(ch, pose, at, S) {
  const { J, Jp, P, Y } = joints(ch, pose, at), h = pose.hands[S], w = Jp["wrist" + S], A = (a, b) => Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180 / Math.PI;
  const ang = h.ang ?? (h.dir ? A(w, project([J["wrist" + S][0] + h.dir[0], J["wrist" + S][1] + h.dir[1], J["wrist" + S][2] + h.dir[2]], at, Y, J.pelvis)) : A(Jp["elbow" + S], w));
  return { wrist: { x: w[0], y: w[1] }, ang, scale: P.hand * at.k / 280, pose: h.pose ?? "open" };
}
function handOnTop(ch, pose, at, S) {
  const h = drawnHand(ch, pose, at, S), saved = LOGS.map((k) => globalThis[k]); for (const k of LOGS) globalThis[k] = undefined;
  try { return mittHand({ hand: h.wrist, ang: h.ang, scale: h.scale, skin: ch.skin.skinCol, pose: h.pose, owner: `${at.owner}.${S}` }); } finally { LOGS.forEach((k, i) => { globalThis[k] = saved[i]; }); }
}

// one person: { id, x, y (feet, plate px), hd (head height crown-chin, plate px), yaw (body), pose(t) -> kit pose, face(t) -> face name | e object, o (drawTeen extras), helmetOff {...} }
function personSvg(pr, t) {
  const k = pr.hd / propOf(SETS[pr.id]).headK, at = { x: pr.x, y: pr.y, k, yaw: pr.yaw, dz: 0, owner: pr.id, floor: floorOf(pr.id, pr.x, pr.y) };
  const pose = pr.pose(t, at), fc = pr.face ? pr.face(t) : "rest", ho = pose.helmet;
  const o = { face: typeof fc === "string" ? fc : "rest", light: LIGHTN, shadeSide: pr.shade ?? -1, ...(pr.o || {}) };
  if (typeof fc === "object") { o.face = "rest"; o.e = fc; }
  if (ho) o.helmet = !!ho.worn;
  let s = shadowSvg(pr.x, pr.y, pr.hd, pr.shLen ?? 3.4, pr.shOp ?? 0.34) + contactSvg(pr.x, pr.y, pr.hd);
  s += drawTeen(pr.id, pose, at, o);
  if (ho && !ho.worn) {   // the carried helmet, hung from the keeper's hand (heldProp), hands drawn over it
    const ch = teen(pr.id, { light: LIGHTN, owner: pr.id }), Y = (at.yaw ?? 0) + (pose.yaw ?? 0), keep = ho.held.includes("R") ? "R" : ho.held[0] ?? "R";
    const g = project(ho.grips[keep] || ho.c, at, Y), hp = heldProp({ id: "helmet", hand: drawnHand(ch, pose, at, keep), by: ho.held.map((S) => `${pr.id}.${S}`), grip: [0, 0], turn: false });
    const off = [hp.x - g[0], hp.y - g[1]], sw = pr.swing ? pr.swing(t) : 0;
    s += helmetProp(ho, at, Y, off, k, LIGHTN, sw, [hp.x, hp.y]);
    for (const S of ho.held) s += handOnTop(ch, pose, at, S);
  }
  return s;
}
const peopleSvg = (S, t) => [...S.people].sort((a, b) => a.y - b.y).map((p) => personSvg(p, t)).join("");

// ---------------------------------------------------------------- the people of each shot
const BL = (hd) => hd;   // (readability)
const headYaw = (p, yaw) => { p.head.yaw = yaw; return p; };
function nilsA(t, at) {   // 8a: helmet off, already lifting at the cut
  const p = helmetOff(t, { t0: -0.45, dur: 1.2, at, keep: "R", contra: 1, blinks: [1.3] }, SETS.nils);
  return headYaw(p, lerp(lerp(-14, 8, sm(t, 0.9, 1.4)), 34, sm(t, 1.9, 2.3)));
}
function mailaA(t) {
  const p = stand(t, { contra: -1, blinks: [0.8, 2.2] }, SETS.maila);
  return headYaw(p, lerp(lerp(-36, -36, 0), 58, sm(t, 1.4, 1.9)));
}
const standA = (id, c, yaw0, yaw1, a, b) => (t) => headYaw(stand(t, { contra: c, blinks: [1.1 + 0.4 * hash(id)] }, SETS[id]), lerp(yaw0, yaw1, sm(t, a, b)));
const smile = (t, a) => (t < a ? { lid: 0.3, brow: 0.05, shock: 0, mouth: "rest" } : { lid: 0.34, brow: 0.08, shock: 0, mouth: "smile", cheekUp: 0.08 });
const faceA = (t) => smile(t, 0.9);

export const SHOTS = {
  "8a": {
    plate: "p06", s: 2.55, light: LIGHTN, d: DEP,
    keys: [[0, 0.43, 0.46, 1.42], [2.55, 0.47, 0.45, 1.50]],
    people: [
      { id: "seppo", x: 0.385 * PW, y: 0.462 * PH, hd: 76, yaw: 25, pose: standA("seppo", 1, 5, -5, 0.5, 1.5), face: (t) => smile(t, 0.7) },
      { id: "anja", x: 0.300 * PW, y: 0.470 * PH, hd: 74, yaw: 18, pose: standA("anja", -1, -5, 5, 0.8, 1.6), face: (t) => smile(t, 1.0), o: { kerchief: true }, shLen: 3 },
      { id: "nils", x: 0.490 * PW, y: 0.575 * PH, hd: 108, yaw: 22, pose: nilsA, face: faceA, swing: (t) => 3 * Math.sin(6.283 * 0.8 * t) },
      { id: "maila", x: 0.635 * PW, y: 0.585 * PH, hd: 106, yaw: -18, pose: mailaA, face: (t) => smile(t, 1.2) },
    ],
    birds: { from: [900, 330], to: [250, 300], dur: 5, n: 3, size: 20, seed: 5 },
    glints: { rect: [430, 488, 940, 548], n: 14, hz: 0.7, seed: 4, size: 15 },
  },
  "8b": {
    plate: "p06", s: 2.65, light: LIGHTN, d: { far: 0.8, mid: 0.9, near: 1.0, fg: 1.15 },
    keys: [[0, 0.47, 0.42, 1.40], [2.65, 0.56, 0.45, 1.20]],
    people: [
      { id: "nils", x: 0.425 * PW, y: 0.645 * PH, hd: 104, yaw: 172, pose: (t, at) => { const p = helmetOff(9 + 0 * t, { t0: 0, dur: 1.2, at, keep: "L", contra: 1, blinks: [1.5] }, SETS.nils); return headYaw(p, 6 * wob("nh", t, 0.3)); },
        swing: (t) => 14 * Math.exp(-1.6 * Math.max(0, t - 0.6)) * Math.sin(6.283 * 1.3 * Math.max(0, t - 0.6)) * (t > 0.6 ? 1 : 0) },
      { id: "maila", x: 0.548 * PW, y: 0.655 * PH, hd: 103, yaw: 188, pose: (t) => { const p = stand(t, { contra: -1, blinks: [1.2] }, SETS.maila); return headYaw(p, lerp(8, 66, sm(t, 1.7, 2.1))); }, o: {} },
    ],
    birds: { from: [940, 410], to: [330, 380], dur: 4.2, n: 4, size: 30, seed: 7 },
    glints: { rect: [420, 488, 940, 572], n: 40, hz: 0.55, seed: 9, size: 20 }, dashes: true,
  },
  "8c": {
    plate: "p06", s: 2.30, light: LIGHTN, d: DEP,
    keys: [[0, 0.40, 0.45, 1.40], [2.3, 0.45, 0.45, 1.46]],
    people: [
      { id: "seppo", x: 0.385 * PW, y: 0.525 * PH, hd: 106, yaw: 62,
        pose: (t) => headYaw(walk(t, { gait: "quiet", steps: 5, tune: { step: 0.30 }, view: 62, blinks: [1.5] }, SETS.seppo), lerp(0, 25, sm(t, 0.3, 0.7))),
        face: (t) => (t > 0.5 && t < 0.85 ? "laugh" : t >= 0.85 && t < 1.0 ? { lid: 0.4, mouth: "smile", brow: 0.05, shock: 0, cheekUp: 0.08 } : "rest") },
      { id: "anja", x: 0.275 * PW, y: 0.520 * PH, hd: 103, yaw: 60, o: { kerchief: true },
        pose: (t) => { const b = walk(t, { gait: "quiet", steps: 5, tune: { step: 0.30 }, view: 60, blinks: [1.7] }, SETS.anja), P = propOf(SETS.anja); headYaw(b, lerp(lerp(0, 30, sm(t, 1.0, 1.3)), 8, sm(t, 1.8, 2.1)));
          const hdp = torso(b, SETS.anja).head; return t < 1.35 ? b : reach(t, { base: b, hand: "R", target: [hdp[0] - 1.2, hdp[1] + 0.95, hdp[2] + 0.15], t0: 1.4, dur: 0.75, pose: "open", lean: 0 }, SETS.anja); },
        face: (t) => smile(t, 1.2) },
    ],
    birds: { from: [900, 360], to: [300, 340], dur: 6, n: 3, size: 20, seed: 12 },
    glints: { rect: [430, 488, 940, 548], n: 14, hz: 0.7, seed: 6, size: 15 },
  },
};
export const shotDur = (id) => SHOTS[id].s;

// ================================================================ the frame
const COV = {};
export function shotFrame(id, t, o = {}) {
  const S = SHOTS[id], P = goldPlate(S.d), seed = `gold${id}`, opts = { P, seed, life: S.life ?? "drift" };
  const cam = Q.cam25(S.keys, t, opts);
  if (!COV[id]) { COV[id] = Q.coverage(P, S.keys, opts); process.stderr.write(`gold ${id} coverage min ${COV[id].min.px} px (${COV[id].min.layer} ${COV[id].min.axis} @ ${COV[id].min.t} s)\n`); }
  Q.inkShot(`gold${id}`, S.keys, { P, seed });
  const slots = [];
  if (S.glints) slots.push({ at: "mid", svg: T2call("glints", t, { ...S.glints, col: "#fff6cc" }) });
  if (S.dashes) slots.push({ at: "mid", svg: T2call("ripples", t, { kind: "dashes", rect: [420, 492, 940, 575], n: 22, len: 40, speed: 6, seed: 3, col: "#c88a4c", col2: "#fff0b8", light: "GOLD" }) });
  if (S.birds) slots.push({ at: 0.95, svg: T2call("birds", t, { light: "GOLD", ...S.birds, flap: 6.5, col: "#3a2c3c" }) });
  slots.push({ at: 1.0, svg: peopleSvg(S, t) });
  return Q.svgFrame(Q.drawPlate(P, cam, slots, { bg: o.bg }), { defs: defsOf("gold") });
}
void BL;

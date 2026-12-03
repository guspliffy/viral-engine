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
//   9  2.90 s GOLD (PLATES-PLAN row 9, planned on p07, now p06): the tent PITCHED on the ring (tent2d 'A' STANDING, light GOLD, scale 0.5, breath), Nils at its front
//              pole (left), Maila + Anja at the flap (right), backs to us, hd ~85 (small); Seppo FOREGROUND left (hd 190 plate px = head ~285 px on screen), bike B
//              behind him (painted); his right hand + key (~150 px on screen): pinch 0-0.5, into the right trouser pocket 0.5-1.1 (kit pocketAt, one pat 1.2), key gone in
//              the pocket; looks: key 0-0.5, the trees 1.6 (the half smile goes), back to the tent 2.2. Camera tilts up 0.61 -> 0.40 to the dark crown fringe (deep violet
//              shade deepens on the forest edge), the birch branch (top, cut out) dips at 1.4 s. Reeds sway, swallows, glints.
//   13 2.45 s DAWN: the standing tent (DAWN, scale 0.5) far, the K2 rubber boots (cast drawKiller 'k2', walk quiet 2 steps, knee to ground ~700 px on screen, never above the
//              knee: the trousers fade into a mist band) walk left -> right from the pines toward the tent on the wet grass; mist bands drift, dew glints.
//   14 2.15 s DAWN: plate behind blurred (3 px), a code insert in screen space: handlebar, speedo + nacelle in bike B's navy, the ignition with a key in; a gloved hand (cast
//              gloveHand, 330 px) enters from the top right, pinches 0.5, pulls the key straight out 0.6-1.2, the ring tag swings twice 1.2-1.6, the fist closes + leaves 1.5-2.0.
//   People = HK teens (drawTeen, light "dusk", shadeSide -1 = key light from the right), kit stand / walk / helmetOff, feet on the grass with a
//   contact shadow + a long soft violet cast shadow to the left (multiply). Plate px; they live on slot weight 1.0 (between near and fg).
// Never still: camera drift (cam25 life), kit breath, glitter, swallows.
import { H } from "./bodom-p25-shots.mjs";
import { drawTeen, teen, SETS } from "./crime-bodom-hk-people.mjs";
import { stand, walk, reach, helmetOff, propOf, project, joints, torso } from "./kit.mjs";
import { surface, heldProp } from "./contacts.mjs";
import { mittHand } from "./limbs.mjs";
import { drawKiller, gloveHand, killerChar } from "./crime-bodom-hk-cast.mjs";
import { pocketAt, blend } from "./kit.mjs";
import { mix } from "./oldcel.mjs";
import { LIGHT as PLIGHT } from "./crime-bodom-hk-people.mjs";
import { warps } from "./plate25.mjs";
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
  const T = (c) => mix(c, "#f0a850", 0.2), BAS = T("#e6dcc2"), LEA = T("#4a3426"), INK = "#170b08";
  const q = (p) => { const r = project(p, at, Y); return [r[0] + off[0], r[1] + off[1]]; }, c = q(Hm.c), o = project([0, 0, 0], at, Y), u3 = project(Hm.U, at, Y), u = [u3[0] - o[0], u3[1] - o[1]], ul = Math.min(1, Math.hypot(u[0], u[1]) / k) || 1e-3;
  const un = [u[0] / (ul * k), u[1] / (ul * k)], ac = [-un[1], un[0]], rk = Hm.r * k * 1.12, rim = rk * Math.sqrt(Math.max(0.02, 1 - ul * ul)), dome = Hm.h * k * Math.max(0.25, ul) * 1.05;
  const pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; pts.push([c[0] + ac[0] * rk * Math.cos(a) + un[0] * dome * Math.sin(a), c[1] + ac[1] * rk * Math.cos(a) + un[1] * dome * Math.sin(a)]); }
  for (let i = 1; i < 16; i++) { const a = Math.PI + Math.PI * i / 16; pts.push([c[0] + ac[0] * rk * Math.cos(a) + un[0] * rim * Math.sin(a), c[1] + ac[1] * rk * Math.cos(a) + un[1] * rim * Math.sin(a)]); }
  const P2 = (p) => `${f2(p[0])},${f2(p[1])}`, sw = Math.max(2.2, 0.03 * k);
  const rimArc = pts.slice(16).concat([pts[0]]);   // the bottom edge of the basin: the leather rim band (a plain round helmet: no goggles, no line through the middle)
  let s = `<polygon points="${pts.map(P2).join(" ")}" fill="${BAS}" stroke="${INK}" stroke-width="${f2(sw)}" stroke-linejoin="round"/>`
    + `<polyline points="${rimArc.map(P2).join(" ")}" fill="none" stroke="${LEA}" stroke-width="${f2(0.1 * k)}" stroke-linecap="round" stroke-linejoin="round"/>`;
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

// Fable check 2 (3 Dec), fix 6: a head under 200 px on screen (hd < 120 plate px at the p06 zoom) loses the outer eye ring (white + ink outline reads as glasses): the white ellipse,
// its outline and the catch-light go; plain dark pupil + lid line stay. The eye white is the one small path with the light-tinted WHITE fill, its outline is the path right after it.
function smallEyes(svg, hd, light) {
  if (hd >= 120) return svg;
  const L = PLIGHT[light], white = (L ? mix("#f4f0ea", L.tint, L.s) : "#f4f0ea").toLowerCase();
  const re = new RegExp(`<path d="([^"]*)" fill="${white}"/><path [^>]*/>`, "g"), small = (d) => { const n = (d.match(/-?\d+\.?\d*/g) || []).map(Number), xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2 === 1); return Math.max(...xs) - Math.min(...xs) < 0.3 * hd && Math.max(...ys) - Math.min(...ys) < 0.2 * hd; };
  return svg.replace(re, (m, d) => (small(d) ? "" : m)).replace(/<path d="[^"]*" fill="#fffdf6"\/>/g, "");
}
// one person: { id, x, y (feet, plate px), hd (head height crown-chin, plate px), yaw (body), pose(t) -> kit pose, face(t) -> face name | e object, o (drawTeen extras), helmetOff {...} }
function personSvg(pr, t) {
  const k = pr.hd / propOf(SETS[pr.id]).headK, at = { x: pr.x, y: pr.y, k, yaw: pr.yaw, dz: 0, owner: pr.id, floor: floorOf(pr.id, pr.x, pr.y) };
  const pose = pr.pose(t, at), fc = pr.face ? pr.face(t) : "rest", ho = pose.helmet;
  const o = { face: typeof fc === "string" ? fc : "rest", light: LIGHTN, shadeSide: pr.shade ?? -1, ...(pr.o || {}) };
  if (typeof fc === "object") { o.face = "rest"; o.e = fc; }
  if (ho) o.helmet = !!ho.worn;
  let s = shadowSvg(pr.x, pr.y, pr.hd, pr.shLen ?? 3.4, pr.shOp ?? 0.34) + contactSvg(pr.x, pr.y, pr.hd);
  s += smallEyes(drawTeen(pr.id, pose, at, o), pr.hd, LIGHTN);
  if (pr.after) s += pr.after(t, pose, at, k);   // shot 9: the key in Seppo's pinch (drawn over his hand)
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
        pose: (t) => { const w = walk(t, { gait: "quiet", steps: 5, tune: { step: 0.30 }, view: 62, blinks: [1.5] }, SETS.seppo), set = SETS.seppo;   // Fable check 2: both hands in his trouser pockets (kit pocketAt)
          const pk = (S, b) => reach(t, { base: b, target: pocketAt(w, set, S).wrist, t0: -9, dur: 0.1, hand: S, pose: "grip" }, set);
          return headYaw(pk("L", pk("R", w)), lerp(0, 25, sm(t, 0.3, 0.7))); },
        face: (t) => (t > 0.5 && t < 0.85 ? "laugh" : t >= 0.85 && t < 1.0 ? { lid: 0.4, mouth: "smile", brow: 0.05, shock: 0, cheekUp: 0.08 } : "rest") },
      { id: "anja", x: 0.275 * PW, y: 0.520 * PH, hd: 103, yaw: 60, o: { kerchief: true },
        pose: (t) => { const b = walk(t, { gait: "quiet", steps: 5, tune: { step: 0.30, arm: [0, 0] }, view: 60, blinks: [1.7] }, SETS.anja), P = propOf(SETS.anja); headYaw(b, lerp(lerp(0, 30, sm(t, 1.0, 1.3)), 8, sm(t, 1.8, 2.1)));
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
  if (BUILD[id]) return BUILD[id](t, o);   // 9 / 13 / 14 (below)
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

// ================================================================ shots 9 / 13 / 14 (PLATES-PLAN rows 9 / 13 / 14 on p06; SHOT-SPEC-P1 for the acting)
const D2 = L3.DAWN, sm01 = (t, a, b) => c01((t - a) / (b - a));
const TENT = { x: 630, y: 1050, scale: 0.46 };   // the pitched tent on the ring: anchor = the near bottom edge centre, canvas ~450 plate px wide
const tentAt = (t, light) => T2call("tentPiece", "A", "STANDING", t, { x: TENT.x, y: TENT.y, scale: TENT.scale, light, ground: false });
const tentShadow = (kind) => kind === "gold"
  ? `<g style="mix-blend-mode:multiply" opacity="0.34" fill="${G.shadow.col}"><path d="M${TENT.x - 250},${TENT.y - 4}L${TENT.x - 70},${TENT.y - 150}L${TENT.x + 250},${TENT.y - 8}L${TENT.x + 200},${TENT.y + 28}L${TENT.x - 300},${TENT.y + 34}Z"/></g>`
  : `<g style="mix-blend-mode:multiply" opacity="0.28" fill="${D.shadow.col}"><ellipse cx="${TENT.x - 10}" cy="${TENT.y + 8}" rx="270" ry="22"/></g>`;
const KEY_COL = "#d6a845", KEY_INK = "#170b08";
// the bike key at origin = the bow centre, the blade up (-y), units = px; rot deg
function keySvg(x, y, rot, ks) {
  const P2 = (v) => f2(v * ks);
  return `<g transform="translate(${f2(x)} ${f2(y)}) rotate(${f2(rot)})"><rect x="${P2(-0.2)}" y="${P2(-3.2)}" width="${P2(0.4)}" height="${P2(2.7)}" fill="${KEY_COL}" stroke="${KEY_INK}" stroke-width="${f2(Math.max(1.4, 0.2 * ks))}" stroke-linejoin="round"/>`
    + `<rect x="${P2(0.2)}" y="${P2(-3.2)}" width="${P2(0.3)}" height="${P2(0.5)}" fill="${KEY_COL}" stroke="${KEY_INK}" stroke-width="${f2(Math.max(1.2, 0.16 * ks))}"/>`
    + `<circle cx="0" cy="0" r="${P2(1.1)}" fill="${KEY_COL}" stroke="${KEY_INK}" stroke-width="${f2(Math.max(1.6, 0.24 * ks))}"/><circle cx="0" cy="0" r="${P2(0.4)}" fill="#8a7a58" stroke="${KEY_INK}" stroke-width="${f2(Math.max(1.2, 0.14 * ks))}"/></g>`;
}
// Seppo 9 (Fable check 2, fix 6): R hand holds the key up in a pinch at chest height 0-1.45 (90 px brass), his eyes on it (no grin, no look into the lens); then into the
// right trouser pocket (kit pocketAt) 1.45-2.0 with one pat; head: key, the trees 1.6, back to the tent 2.2.
function seppo9(t) {
  const base = stand(t, { contra: 1, blinks: [1.1, 2.5] }, SETS.seppo), pk = pocketAt(base, SETS.seppo, "R");
  const up = [pk.wrist[0] - 0.05, pk.wrist[1] + 1.35, pk.wrist[2] + 0.95];
  const A = reach(t, { base, target: up, t0: -9, dur: 0.1, hand: "R", pose: "pinch", lean: 0 }, SETS.seppo);
  const B = reach(t, { base, target: pk.wrist, t0: -9, dur: 0.1, hand: "R", pose: "pinch" }, SETS.seppo);
  let p = blend(A, B, sm01(t, 1.45, 2.0));
  if (t > 2.2) p = blend(p, base, sm01(t, 2.2, 2.6));
  const pat = (t > 2.0 && t < 2.25) ? Math.sin(Math.PI * (t - 2.0) / 0.25) : 0;   // one pat on the pocket
  if (pat && p.hands.R.at) p.hands.R.at = [p.hands.R.at[0], p.hands.R.at[1] - 0.07 * pat, p.hands.R.at[2]];
  p.hands.R.pose = t < 1.75 ? "pinch" : t < 2.35 ? "grip" : "open";
  p.head.nod = 12 * (1 - sm01(t, 1.5, 1.9)) + 3 * Math.sin(6.283 * 0.3 * t);
  return headYaw(p, lerp(lerp(lerp(-16, -16, 0), -32, sm01(t, 1.6, 1.95)), 26, sm01(t, 2.3, 2.65)));
}
const seppoKey = (t, pose, at, k) => {
  if (t > 1.98) return "";   // in the pocket
  const ch = teen("seppo", { light: LIGHTN, owner: "seppo" }), hp = heldProp({ id: "key", hand: drawnHand(ch, pose, at, "R"), by: ["seppo.R"], grip: [0, 0], turn: true, rot0: 0 });
  return keySvg(hp.x, hp.y, hp.rot, k * 0.17);   // key ~4.3 units long: ~60 plate px = 90 px on screen
};
const backTo = (id, x, y, hd, yaw, c, y0, y1, a, b) => ({ id, x, y, hd, yaw, pose: (t) => headYaw(stand(t, { contra: c, blinks: [1.3 + 0.5 * hash(id)] }, SETS[id]), lerp(y0, y1, sm(t, a, b))), o: id === "anja" ? { kerchief: true } : {}, shLen: 3.0, shOp: 0.3 });

SHOTS["9"] = {
  plate: "p06", s: 2.90, light: LIGHTN, d: DEP,
  keys: [[0, 0.56, 0.61, 1.30], [2.9, 0.56, 0.365, 1.42]],
  people: [
    { id: "seppo", x: 0.275 * PW, y: 0.855 * PH, hd: 172, yaw: 24, pose: seppo9, shLen: 2.6, shOp: 0.30, after: seppoKey,
      face: (t) => (t < 1.6 ? { lid: 0.3, brow: 0.04, shock: 0, mouth: "rest", look: [0.8, 0.8] } : t < 2.2 ? { lid: 0.2, brow: 0.0, shock: 0.1, mouth: "rest", look: [0.5, -0.2] } : { lid: 0.3, brow: 0.04, shock: 0, mouth: "rest" }) },
    backTo("nils", 462, 1074, 84, 176, 1, -10, 14, 1.2, 1.7),
    backTo("maila", 770, 1098, 86, 188, -1, 6, -12, 1.5, 2.0),
    backTo("anja", 826, 1090, 85, 178, 1, -4, 16, 0.8, 1.3),
  ],
  birds: { from: [900, 330], to: [250, 300], dur: 5, n: 3, size: 20, seed: 15 },
  glints: { rect: [430, 488, 940, 548], n: 14, hz: 0.7, seed: 8, size: 15 },
  branch: { rect: { x: 425, y: 0, w: 270, h: 200 }, pivot: [425, 150], dip: 1.4 },
};
function frame9(t, o = {}) {
  const S = SHOTS["9"], P0 = goldPlate(S.d), seed = "gold9", opts = { P: P0, seed, life: S.life ?? "drift" };
  const cam = Q.cam25(S.keys, t, opts);
  if (!COV["9"]) { COV["9"] = Q.coverage(P0, S.keys, opts); process.stderr.write(`gold 9 coverage min ${COV["9"].min.px} px (${COV["9"].min.layer} ${COV["9"].min.axis} @ ${COV["9"].min.t} s)\n`); }
  Q.inkShot("gold9", S.keys, { P: P0, seed });
  const br = Q.cutout(P0, S.branch.rect, { layer: ["near", "mid", "fg"] }), rd = Q.cutout(br.P, { x: 395, y: 540, w: 546, h: 172 }, { layer: ["mid"], by: "all" }), PP = rd.P;
  const dip = 5 * (t > S.branch.dip ? Math.sin(Math.PI * c01((t - S.branch.dip) / 0.9)) ** 1.5 : 0) + 0.8 * Math.sin(6.283 * 0.45 * t);
  const slots = [];
  slots.push({ at: br.layer, svg: br.svg({ pivot: S.branch.pivot, rot: dip }) });
  slots.push({ at: rd.layer, svg: rd.svg({ pivot: [0, 760], warp: warps.sway({ base: 712, top: 545, amp: 5, hz: 0.33, t }) }) });
  slots.push({ at: "mid", svg: T2call("glints", t, { ...S.glints, col: "#fff6cc" }) });
  slots.push({ at: 0.95, svg: T2call("birds", t, { light: "GOLD", ...S.birds, flap: 6.5, col: "#3a2c3c" }) });
  const shade = 0.5 + 0.3 * (t / S.s);   // the forest edge goes deeper into shade as the camera climbs
  slots.push({ at: 1.0, svg: `<defs><radialGradient id="sh9" gradientUnits="userSpaceOnUse" cx="190" cy="230" r="620"><stop offset="0" stop-color="#2a1a40" stop-opacity="${f2(shade)}"/><stop offset="0.6" stop-color="#3a2650" stop-opacity="${f2(shade * 0.55)}"/><stop offset="1" stop-color="#3a2650" stop-opacity="0"/></radialGradient></defs><g style="mix-blend-mode:multiply"><rect x="0" y="0" width="760" height="760" fill="url(#sh9)"/></g>` });
  slots.push({ at: 1.0, svg: tentShadow("gold") + tentAt(t, "GOLD") });
  slots.push({ at: 1.0, svg: peopleSvg(S, t) });
  return Q.svgFrame(Q.drawPlate(PP, cam, slots, { bg: o.bg }), { defs: defsOf("gold") });
}

// ---- shot 13: K2 boots walk from the pines to the tent (DAWN)
SHOTS["13"] = {
  plate: "p06", s: 2.45, light: "dawn", d: DEP,
  keys: [[0, 0.50, 0.61, 1.30], [2.45, 0.48, 0.58, 1.22]],
  boots: { x: 215, y: 1395, k: 230 },
};
function frame13(t, o = {}) {
  const S = SHOTS["13"], P = dawnPlate(S.d), seed = "gold13", opts = { P, seed, life: "drift" };
  const cam = Q.cam25(S.keys, t, opts);
  if (!COV["13"]) { COV["13"] = Q.coverage(P, S.keys, opts); process.stderr.write(`gold 13 coverage min ${COV["13"].min.px} px (${COV["13"].min.layer} ${COV["13"].min.axis} @ ${COV["13"].min.t} s)\n`); }
  Q.inkShot("gold13", S.keys, { P, seed });
  const B = S.boots, fl = surface("floor.k2", [B.x - 600, B.y], [B.x + 900, B.y]);
  const pose = walk(t, { gait: "quiet", steps: 2, view: 90, tune: { T: 2.3, stance: 1.5 }, blinks: [] }, "hkKiller");
  // Fable check 2 (3 Dec): the trousers run up to the frame top, no fade (the figure is drawn whole; the legs go up out of frame); the dew beads are 4 px streaks, not white studs
  const clipTop = B.y - 2.02 * B.k * 1.10;
  const beads = (svg) => svg.replace(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="5.8" fill="#a9b8c4"\/>(<circle [^>]*fill="#ffffff"\/>)?/g, (m0, x, y) => `<path d="M${(+x).toFixed(1)},${(+y - 8).toFixed(1)}L${(+x - 1).toFixed(1)},${(+y + 8).toFixed(1)}" stroke="#a9b8c4" stroke-width="4" stroke-linecap="round" opacity="0.85" fill="none"/>`)
    .replace(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="([\d.]+)" fill="#ffffff"\/>/g, (m0, x, y, r) => `<path d="M${(+x).toFixed(1)},${(+y - 3 - 1.5 * r).toFixed(1)}L${(+x - 0.6).toFixed(1)},${(+y + 3 + 1.5 * r).toFixed(1)}" stroke="#dbe6ee" stroke-width="4" stroke-linecap="round" opacity="0.8" fill="none"/>`);
  const boots0 = beads(drawKiller("k2", pose, { x: B.x, y: B.y, k: B.k, yaw: 90, owner: "k2", floor: fl }, { light: "dawn", t }));
  // only the LEGS are wanted: a clip round each leg's axis (ankle -> knee -> hip -> out of the frame top); the jacket sleeves + gloves hang beside them and are cut away
  const { Jp } = joints(killerChar("k2"), pose, { x: B.x, y: B.y, k: B.k, yaw: 90, floor: fl }), legClip = ["L", "R"].map((S) => {
    const an = Jp["ankle" + S], kn = Jp["knee" + S], hp = Jp["hip" + S], up = [hp[0] + (hp[0] - kn[0]) * 3, hp[1] + (hp[1] - kn[1]) * 3];
    const ax = [an, kn, hp, up], hw = [0.62, 0.56, 0.50, 0.50].map((v) => v * B.k), L = [], R = [];
    ax.forEach((q, i) => { const a = ax[Math.max(0, i - 1)], b = ax[Math.min(3, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m, ny = dx / m; L.push([q[0] + nx * hw[i], q[1] + ny * hw[i]]); R.push([q[0] - nx * hw[i], q[1] - ny * hw[i]]); });
    return `<path d="M${[...L, ...R.reverse()].map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join("L")}Z"/>`; }).join("");
  const boots = `<clipPath id="k2lg13" clipPathUnits="userSpaceOnUse">${legClip}<rect x="${B.x - 600}" y="${f2(B.y - 140)}" width="1800" height="400"/></clipPath><g clip-path="url(#k2lg13)">${boots0}</g>`;
  const prints = [-70, -250, -430].map((dx, i) => `<g fill="#0e151c" opacity="${0.5 - 0.08 * i}"><ellipse cx="${B.x + dx}" cy="${B.y + 8 - 3 * i}" rx="62" ry="10"/><ellipse cx="${B.x + dx - 100}" cy="${B.y + 10 - 3 * i}" rx="22" ry="9"/></g>`).join("");
  const mb = (oo) => T2call("mistBands", t, { x0: 0, x1: P.w, light: "DAWN", ...oo });
  const slots = [];
  slots.push({ at: 0.95, svg: mb({ y: 0.50 * P.h, h: 150, n: 1, steps: 5, speed: 9, seed: 21, op: [0, 0.5] }) });
  slots.push({ at: 1.0, svg: tentShadow("dawn") + tentAt(t, "DAWN") });
  slots.push({ at: 1.0, svg: mb({ y: 0.66 * P.h, h: 90, n: 1, steps: 4, speed: 12, seed: 22, op: [0, 0.36] }) });
  slots.push({ at: 1.0, svg: T2call("glints", t, { rect: [60, 1180, 900, 1480], n: 26, hz: 0.5, seed: 31, size: 7, col: D.water.glit }) });
  slots.push({ at: 1.0, svg: prints + `<ellipse cx="${f2(B.x + 160)}" cy="${B.y + 6}" rx="230" ry="16" fill="#101820" opacity="0.28"/>` + boots });
  return Q.svgFrame(Q.drawPlate(P, cam, slots, { bg: o.bg }), { defs: defsOf("dawn") });
}

// ---- shot 14: the key leaves bike B's ignition (DAWN); the painted bike is ~300 px at max zoom, so the insert is code, matched to bike B's navy + DAWN
SHOTS["14"] = {
  plate: "p06", s: 2.15, light: "dawn", d: DEP,
  keys: [[0, 0.42, 0.44, 1.25], [2.15, 0.38, 0.42, 1.48]],
  ign: { x: 590, y: 1130 },   // the ignition slot (screen px at scale 1, centre of the key's blade line)
};
const NAVY = "#33415e", NAVY_S = "#232d44", CHROME = "#b7c2cf", CHROME_H = "#e8eff6", DARK = "#141922", DIAL = "#cfd5da", INK2 = "#10131a";
const iw = (w) => `stroke="${INK2}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
function insert14(t) {
  const ig = SHOTS["14"].ign, pull = sm(t, 0.6, 1.2), out = 230 * pull;
  // bike parts: handlebar tube across, speedo dial + chrome ring + nacelle (navy), ignition housing right, dew beads on the chrome
  let s = `<path d="M-60,640 Q220,560 520,610 L1160,700 L1160,800 Q760,720 520,712 Q220,690 -60,760Z" fill="#1c222d" ${iw(7)}/><path d="M-60,650 Q220,572 520,622 L1160,708" fill="none" stroke="#586577" stroke-width="10" opacity="0.8"/>`;
  s += `<path d="M120,980 Q120,720 440,700 Q780,690 800,960 L820,1260 Q800,1360 460,1370 Q150,1360 130,1240Z" fill="${NAVY}" ${iw(8)}/><path d="M520,720 Q780,720 800,960 L820,1260 Q800,1360 560,1368 Q700,1200 690,960 Q680,780 520,720Z" fill="${NAVY_S}" opacity="0.85"/>`;
  s += `<circle cx="440" cy="1000" r="262" fill="${CHROME}" ${iw(9)}/><circle cx="440" cy="1000" r="236" fill="${DARK}" ${iw(6)}/><circle cx="440" cy="1000" r="206" fill="${DIAL}" ${iw(5)}/>`;
  for (let i = 0; i < 17; i++) { const a = (-215 + i * 14.5) * Math.PI / 180, r1 = 196, r2 = i % 4 === 0 ? 160 : 176; s += `<line x1="${f2(440 + r1 * Math.cos(a))}" y1="${f2(1000 + r1 * Math.sin(a))}" x2="${f2(440 + r2 * Math.cos(a))}" y2="${f2(1000 + r2 * Math.sin(a))}" stroke="${INK2}" stroke-width="${i % 4 === 0 ? 7 : 4}" stroke-linecap="round"/>`; }
  s += `<path d="M440,1000 L${f2(440 + 150 * Math.cos(-2.35))},${f2(1000 + 150 * Math.sin(-2.35))}" stroke="#b03a30" stroke-width="7" stroke-linecap="round"/><circle cx="440" cy="1000" r="16" fill="${DARK}"/>`;
  s += `<path d="M300,820 Q440,740 600,800 Q470,790 300,820Z" fill="${CHROME_H}" opacity="0.75"/>`;
  for (const [bx, by, br] of [[300, 790, 6], [560, 760, 5], [215, 930, 5], [640, 905, 4]]) s += `<circle cx="${bx}" cy="${by}" r="${br}" fill="#e6eef6" stroke="${INK2}" stroke-width="1.6"/>`;
  // the ignition: a chrome ring with the dark slot, in the navy housing's right face; the key axis is horizontal, the blade runs into the slot
  const pi = `stroke="#1a1420" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;   // Fable check 2: the ignition pod is inked 4 px #1a1420
  s += `<rect x="${ig.x - 150}" y="${ig.y - 130}" width="260" height="260" rx="40" fill="${NAVY}" ${pi}/><rect x="${ig.x - 150}" y="${ig.y - 130}" width="70" height="260" rx="30" fill="${NAVY_S}" opacity="0.9"/>`;
  s += `<circle cx="${ig.x}" cy="${ig.y}" r="86" fill="${CHROME}" ${pi}/><circle cx="${ig.x}" cy="${ig.y}" r="62" fill="${DARK}" ${pi}/><path d="M${ig.x - 62},${ig.y - 62} Q${ig.x},${ig.y - 100} ${ig.x + 62},${ig.y - 62}" fill="none" stroke="${CHROME_H}" stroke-width="7" opacity="0.8"/>`;
  s += `<circle cx="${ig.x - 40}" cy="${ig.y - 96}" r="5" fill="#e6eef6" stroke="${INK2}" stroke-width="1.6"/>`;
  return s;
}
// the key: axis +x (the bow to the right), blade length 190 from the bow, tip pushed into the slot until `out` px have come out
function key14(t, ox, oy, ang, swing) {
  const sl = `<rect x="-180" y="-17" width="190" height="34" fill="${KEY_COL}" ${iw(5)}/>`, teeth = `<path d="M-170,17 L-170,36 L-140,36 L-140,17 M-110,17 L-110,28 L-86,28 L-86,17" fill="${KEY_COL}" ${iw(4)}/>`;
  const bow = `<ellipse cx="46" cy="0" rx="52" ry="58" fill="${KEY_COL}" ${iw(6)}/><ellipse cx="50" cy="0" rx="22" ry="24" fill="#6f6048" ${iw(4)}/>`;
  const tag = `<g transform="rotate(${f2(swing)} 60 40)"><circle cx="60" cy="66" r="24" fill="none" stroke="#8a8f98" stroke-width="7"/><path d="M42,86 L78,86 L84,176 Q60,190 36,176Z" fill="#7a3f30" ${iw(5)}/><circle cx="60" cy="104" r="7" fill="#e3d6b8" stroke="${INK2}" stroke-width="2"/></g>`;
  return `<g transform="translate(${f2(ox)} ${f2(oy)}) rotate(${f2(ang)})">${tag}${sl}${teeth}${bow}</g>`;
}
function frame14(t, o = {}) {
  const S = SHOTS["14"], P = dawnPlate(S.d), seed = "gold14", opts = { P, seed, life: "drift" };
  const cam = Q.cam25(S.keys, t, opts);
  if (!COV["14"]) { COV["14"] = Q.coverage(P, S.keys, opts); process.stderr.write(`gold 14 coverage min ${COV["14"].min.px} px (${COV["14"].min.layer} ${COV["14"].min.axis} @ ${COV["14"].min.t} s)\n`); }
  Q.inkShot("gold14", S.keys, { P, seed });
  const mb = (oo) => T2call("mistBands", t, { x0: 0, x1: P.w, light: "DAWN", ...oo });
  const bg = Q.drawPlate(P, cam, [{ at: 0.95, svg: mb({ y: 0.42 * P.h, h: 200, n: 1, steps: 5, speed: 8, seed: 41, op: [0, 0.55] }) }], { bg: o.bg });
  const ig = S.ign, pull = sm(t, 0.6, 1.2), out = 230 * pull, gone = sm(t, 1.5, 2.0);
  const kx = ig.x + out + gone * 520, ky = ig.y - gone * 640 + 10 * Math.sin(6.283 * 0.5 * t) * gone;   // after 1.5 the key leaves in the fist
  // the hand: comes in 0-0.5 from the top right (grip lands on the bow), pulls with the key, closes round it 1.5 and leaves top right
  const enter = sm(t, 0.0, 0.5), grip = [kx + 62 + (1 - enter) * 330, ky + 4 - (1 - enter) * 450];
  const swing = t > 1.2 ? 26 * Math.exp(-2.4 * (t - 1.2)) * Math.sin(6.283 * 1.7 * (t - 1.2)) : 0;
  const clip = `<clipPath id="slot14"><rect x="${ig.x - 150}" y="0" width="${230 + 150}" height="1920"/></clipPath>`;
  const bladeIn = out < 190;
  let ins = insert14(t);
  // the part of the blade still inside the housing is hidden (clip at the slot face x = ig.x + 62, plus a dark slot mouth drawn over it)
  const faceX = ig.x + 62;
  ins += `<clipPath id="face14"><rect x="${faceX}" y="0" width="1200" height="1920"/></clipPath><g clip-path="url(#face14)">${key14(t, kx, ky, 0, swing)}</g>`;
  ins += bladeIn ? "" : "";
  const hand = gloveHand({ grip, pose: t < 1.5 ? "pinch" : "grip", ang: -140, owner: "killer.hand", seed: 8200 });
  const k = 1 + 0.10 * ez(t / S.s), jit = [3 * Math.sin(6.283 * 0.7 * t + 1), 3 * Math.sin(6.283 * 0.5 * t)], cx = 520, cy = 1020;
  const grp = `<g transform="translate(${f2(cx + jit[0])} ${f2(cy + jit[1])}) scale(${f2(k)}) translate(${-cx} ${-cy})">${ins}${hand}</g>`;
  return Q.svgFrame(`${bg}<rect x="0" y="0" width="1080" height="1920" fill="#101a28" opacity="0.22"/>${grp}${clip}`, { defs: defsOf("dawn") + `<filter id="blur14" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="3"/></filter>` });
}
const BUILD = { "9": frame9, "13": frame13, "14": frame14 };
void BL;

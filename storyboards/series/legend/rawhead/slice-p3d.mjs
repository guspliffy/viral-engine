// Rawhead slice P3d: shot 26 (78.86-80.36 silent: the face in the crack turns UP to Granny, door creaks open, her candle goes out), shot 27 (27a 80.36-82.40
// chairMorn: the empty rocking chair; 27b 82.40-84.37 granLook: chair + shut cupboard). SHOT-SPEC-P3 lines 152-189.
// Mouths: none speaks here (L24 is the narrator). Granny's gasp (talk 0.3, 79.15-79.45) is a plain value, no line plays. No person in 27.
// 26: candle light is local (LT candleGran is 0 from 79.76, the spec wants out at 80.19-80.34): own glow pool + own threat ramp.
// OPEN (slice note): the face goes blobby late in the beat, so the face's own light (st.lit) falls 0.75 -> 1.15 s (candle draught) and only the eye dots
// + tooth glints are left when the door swings; the turn itself (f4-34) is complete by 0.9 s while the face is lit and >= 300 px.
import * as RS from "../../../../tools/svg2d/lib/legend-rawhead-sets.mjs";
import * as RC from "../../../../tools/svg2d/lib/legend-rawhead-creature.mjs";
import * as RF from "../../../../tools/svg2d/lib/legend-rawhead-furniture.mjs";
import * as RG from "../../../../tools/svg2d/lib/legend-rawhead-furniture2.mjs";
import { LK, threatOf, LT } from "../../../../tools/svg2d/lib/legend-rawhead-look.mjs";
import { candleBrass, LAST } from "../../../../tools/svg2d/lib/legend-rawhead-props.mjs";
import { granny, drawPerson } from "../../../../tools/svg2d/lib/legend-rawhead-people.mjs";
import { armTo, PRESET } from "../../../../tools/svg2d/lib/legend-rawhead-actions.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { project } from "../../../../tools/svg2d/lib/kit/skeleton.mjs";
import { handPoints } from "../../../../tools/svg2d/lib/limbs.mjs";

const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const seg = (t, a, b) => cl((t - a) / (b - a));
const T26 = 78.86, T27 = 80.36, T27B = 82.40, T_END = 84.37, HH_G = 25.5;

// ================================================================================================ SHOT 26
const GR = granny("granny"), GA = actor(GR, { dir: -1 });
const TREAD = [218, 12, 118];                          // FIX-1 p3d: Granny's feet moved DOWN from tread 7 to tread 5 (x 218, y 12), so she is close enough to read (face r 33 -> ~84 px)
const CAM26 = (t) => RS.cam("crackUp", 0, { push: null, C: [300, 128, 15 + 2 * ease(seg(t, T26, T26 + 1.0))], yaw: -88, pitch: -64, F: 1500, cx: 1020, cy: 640 });
const GY = 25;                                           // body screen yaw (heading ~63 world: turned to the door, soft 3/4)
// the camera looks steeply up the flight: a stock figure cannot foreshorten, so k comes from the projected height (head at the spec face spot ~(302, 612)),
// and the figure is rolled about its feet toward the verticals vanishing point (ROLL deg, clockwise), spec feet ~(133, 889)
// k and ROLL come from the projected 140 cm vertical (head ~5.03 k above the feet): foot->head vector gives the height (k) and the clockwise roll about the feet
const gOrigin = (c) => { const O = c.project(TREAD), H = c.project([TREAD[0], TREAD[1], TREAD[2] + 140]), dx = H.x - O.x, dy = H.y - O.y; return { x: O.x, y: O.y, k: Math.hypot(dx, dy) / 5.03, roll: 0.6 * Math.atan2(dx, -dy) * 180 / Math.PI }; };
const rot = (O, x, y) => { const a = O.roll * Math.PI / 180, dx = x - O.x, dy = y - O.y; return [O.x + dx * Math.cos(a) - dy * Math.sin(a), O.y + dx * Math.sin(a) + dy * Math.cos(a)]; };
const host = { name: "standhold", dur: 5, at: (u) => { const s = GA.stand(5).at(cl(u, 0, 4.9)); return { ...s, pose: structuredClone(s.pose), Y: GY, x: 0 }; } };
const railTgt = (t, ctx) => ctx.toFig([0.45, 1.5, 0.35]);   // rail: out to the figure side, hip-high (the roll carries it)
const ARM_R = armTo(GA, host, "R", PRESET.carry, { pose: "hold", holds: "brass", ramp: 0, w: () => 1, place: (u) => gOrigin(CAM26(u + T26)) });
const ARM_L = armTo(GA, ARM_R, "L", railTgt, { pose: "hold", ramp: 0, w: () => 1, place: (u) => gOrigin(CAM26(u + T26)) });
const gripOf = (st, at, side = "R", pose = "hold") => {
  const h = st.pose.hands[side], P = GR.fig.P, w = project(h.at, at, st.Y, st.pose.root), sc = P.hand * at.k / 280;
  return { ...handPoints({ x: w[0], y: w[1] }, h.ang ?? 0, sc, pose), ang: h.ang ?? 0, scale: sc, wrist: w };
};
const candleLvl = (t) => (t < 79.59 ? 1 : t < 80.19 ? lerp(1, 0.6, seg(t, 79.59, 80.19)) : 0.6 * (1 - seg(t, 80.19, 80.34)));   // the draught dims it, then out
const blob = (x, y, R, col, a, seed) => LK.lightBlobs(x, y, [R, R * 0.68, R * 0.3], col, [a * 0.2, a * 0.35, a * 0.55], seed, 1);

function draw26(t, X) {
  RS.resetIds(); RC.resetIds(); stockReset();
  const u = t - T26, thr = lerp(0.4, 1.0, ease(seg(t, 80.19, 80.34)));
  LK.mood(thr);
  const c = CAM26(t), cand = candleLvl(t), fire = LT.level("fire", t);
  const swing = 0.32 * ease(seg(t, 78.86, 79.3)) + 0.42 * ease(seg(t, 79.86, 80.36)), crack = 0.55;   // DEPARTURE: 0.32 creep over 78.86-79.3 so the face shows in the gap (the 7 cm slit hides it)
  const faceLit = 1 - ease(seg(u, 0.8, 1.3));
  const r = RS.room(LK, c, t, { crack, swing, lip: Math.min(1, cand * 0.4 + fire * 0.6), granDoor: 0 });
  RS.surfaces(c);
  const f = RC.rawhead(LK, c, u, "up", { crack, swing, lit: faceLit, light: "", ax: 286, ay: 78, ah: 54, glow: lerp(0, 1, seg(u, 0, 0.4)) });
  // Granny
  const at = gOrigin(c), st = ARM_L.at(cl(u, 0, 1.49)), pose = st.pose;
  const gasp = 0.3 * Math.sin(Math.PI * seg(t, 79.15, 79.45));
  const lookIn = t < 79.0 ? { look: 0.3, up: -0.3 } : { look: 0.5, up: -0.5 };
  const blink = 0;
  pose.head = { yaw: 12 - GY, nod: lerp(8, 14, seg(t, 79.0, 79.4)), tilt: 0 };
  pose.expr = t >= 79.0 ? { state: "fear", talk: gasp, ...lookIn } : { state: "talk", talk: 0, ...lookIn, blink };
  pose.breath = 0.5 + 0.5 * Math.sin(u * 2 * Math.PI * 0.5);
  const A = { ...at, yaw: GY };
  const hp = gripOf({ pose, Y: GY }, at, "R", "hold");
  let gs = drawPerson(GR, pose, A);
  const R = GR.fig.solve(pose, A);
  const hf = rot(at, R.head.x, R.head.y);
  X.face(hf[0], hf[1], 0.55 * at.k);
  const lean = 25 * ease(seg(t, 79.59, 79.8));
  const out = t >= 80.19;
  gs += candleBrass({ id: "brass", k: at.k / HH_G, t, state: out ? "hiss" : "lean", u: out ? (t - 80.19) / 1.35 : 0, leanDeg: lean, lit: cand > 0.02 ? cand : 1, hand: hp, by: "gran.R", turn: false });
  // her candle's glow (own, see header) around the flame; gone with the flame
  const fp = { x: rot(at, ...LAST.brass.flame)[0], y: rot(at, ...LAST.brass.flame)[1] };
  gs = `<g transform="rotate(${at.roll.toFixed(2)} ${at.x.toFixed(1)} ${at.y.toFixed(1)})">${gs}</g>`;
  const glow = cand * (t < 80.19 ? 1 : 1 - seg(t, 80.19, 80.34)) > 0.02 ? blob(fp.x, fp.y, 220 * (0.7 + 0.3 * cand) * Math.min(1.3, Math.max(1, at.k / 60)), LK.M.glowCandle, cand, 31) : "";
  const fglow = fire > 0.02 ? blob(c.project([250, 30, 30]).x, c.project([250, 30, 30]).y, 260, LK.M.glowFire, fire, 17) : "";
  X.face(f.box ? (f.box[0] + f.box[2]) / 2 : 476, f.box ? (f.box[1] + f.box[3]) / 2 : 1481, f.box ? (f.box[2] - f.box[0]) / 2 : 235);
  return `${LK.defs()}<rect width="1080" height="1920" fill="#0c0a0c"/>${r.back}${r.inside}${r.leaf}${f.fog}${gs}${r.front}${f.svg}${glow}${fglow}${LK.grade()}${LK.vignette()}${LK.grain(26 + Math.round(t * 30))}`;
}

// ================================================================================================ SHOT 27
const MORN = { light: [220, 5, 120], amb: 0.5, lit: 0.75 };   // spec/furniture2: amb 0.3 lit 0.45; raised so the room reads 40-50 % lum, not grey fog   // furniture2 header: the window's morning key
function room27(c, t, u0, cupCrack) {
  RS.resetIds(); RF.resetIds(); RG.resetIds(); RC.resetIds(); stockReset();
  const win = LT.level("windowMorn", t);
  LK.mood(threatOf(27, t));
  const r = RS.room(LK, c, t, { crack: cupCrack, winMorn: win, lip: 0.4 * win });
  let g = RF.rug(c, MORN) + RF.dresser(c, MORN) + RF.hearth(c, t, { ...MORN, fire: 0 }) + RF.stool(c, MORN) + RF.beamHerbs(c, t, MORN);
  g += RG.chair(c, t - T27, { ...MORN, rock: 4, shawl: "none" });   // chairAngle(t - 80.36, 4, 1.4, 0.6), continuous across 27a / 27b
  const rays = win > 0.02 ? blob2(c, win) : "";
  return { r, g, rays };
}
// the window is the south wall (screen right): a warm-white wash fading to the left, with a soft pool on the floor; keeps the shadows deep (contrast), no grey veil
const blob2 = (c, win) => `<defs><linearGradient id="p3dwin" x1="1" y1="0.1" x2="0.15" y2="0.7"><stop offset="0" stop-color="#FFF1D2" stop-opacity="${(0.5 * win).toFixed(3)}"/><stop offset="0.6" stop-color="#FFE9C0" stop-opacity="${(0.16 * win).toFixed(3)}"/><stop offset="1" stop-color="#FFE9C0" stop-opacity="0"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#p3dwin)"/>`;

function draw27a(t, X) {
  const c = RS.cam("chairMorn", ease(seg(t, T27, T27B)), { cx: 740 });
  const { r, g, rays } = room27(c, t, T27, 0);
  return `${LK.defs()}<rect width="1080" height="1920" fill="#0c0a0c"/>${r.back}${g}${r.inside}${r.leaf}${r.front}${rays}${LK.grade()}${LK.vignette()}${LK.grain(27 + Math.round(t * 30))}`;
}
function draw27b(t, X) {
  const c = RS.cam("granLook", 0, { push: null, F: lerp(1100, 1180, ease(seg(t, T27B, T_END))) });
  const { r, g, rays } = room27(c, t, T27, 0.07);
  return `${LK.defs()}<rect width="1080" height="1920" fill="#0c0a0c"/>${r.back}${g}${r.inside}${r.leaf}${r.front}${rays}${LK.grade()}${LK.vignette()}${LK.grain(28 + Math.round(t * 30))}`;
}
const draw27 = (t, X) => (t < T27B ? draw27a(t, X) : draw27b(t, X));
export const shots = [{ shot: 26, draw: draw26 }, { shot: 27, draw: draw27 }];

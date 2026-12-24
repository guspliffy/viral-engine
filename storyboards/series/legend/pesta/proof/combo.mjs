// The rake or the broom (Pesta): THE PARTS TOGETHER, 18 real frames in the plan's framings (F2, the design check, 24 Dec 2026). THE SCENE WRITERS START HERE.
// ============================== USAGE ==============================
//   node storyboards/series/legend/pesta/proof/combo.mjs sheets              -> SHEETS/combo-1.jpg, combo-2.jpg (9 frames each) and combo-phone.jpg (all 18, 270 px wide)
//   node storyboards/series/legend/pesta/proof/combo.mjs zoom 6 9@1.4 28     -> SHEETS/combo-zoom.jpg     n@t = shot n at t seconds into it      OUT = other folder
//   import { FRAMES, inCam } from "./proof/combo.mjs"      FRAMES[n].draw(t) = the picture of shot n, t = seconds since the shot's t0 (FRAMES[n].t = the moment on the sheet); set PE.resetIds(), PE.mood(...FRAMES[n].mood) first
// Every function is the working DRAW ORDER of its shot with the right calls and states; the moves in it are only what the frame needs (cue(shot, name) = seconds of a cue inside its shot). Write yours from the shot spec.
// A set R / S is one of two: HO.room() -> out, back, glow, mid, front, light;   WI.place() -> back, mid, front, glow, light.
import { createRequire } from "node:module";
import { writeFileSync, readFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as PE from "../../../../../tools/svg2d/lib/legend-pe-look.mjs";
import * as PL from "../../../../../tools/svg2d/lib/legend-pe-plan.mjs";
import * as HO from "../../../../../tools/svg2d/lib/legend-pe-house.mjs";
import * as WI from "../../../../../tools/svg2d/lib/legend-pe-winter.mjs";
import { above, ABOVE } from "../../../../../tools/svg2d/lib/legend-pe-above.mjs";
import * as TH from "../../../../../tools/svg2d/lib/legend-pe-things.mjs";
import * as HER from "../../../../../tools/svg2d/lib/folklore/cast/pesta.mjs";
import * as BO from "../../../../../tools/svg2d/lib/folklore/cast/pesta-body.mjs";
import * as TL from "../../../../../tools/svg2d/lib/folklore/cast/pesta-tools.mjs";
import * as PG from "../../../../../tools/svg2d/lib/folklore/cast/pe-girl.mjs";
import * as PH from "../../../../../tools/svg2d/lib/folklore/cast/pe-home.mjs";
import { grouse, still } from "../../../../../tools/svg2d/lib/folklore/cast/pe-grouse.mjs";

const { clamp, lerp } = PE, V = PL.VIEWS, TIM = JSON.parse(readFileSync(new URL("../timing.json", import.meta.url), "utf8"));
const T0 = Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), LEN = Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t1 - s.t0]));
const cue = (shot, name) => [].concat(TIM.cues[name])[0] - T0[shot];
const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
// one camera round set + creature + people: a push of `amt` to a point over the shot
export const inCam = (n, t, [px, py], amt, s) => `<g transform="${PL.cam(1 + amt * clamp(t / LEN[n]), [px, py])}">${s}</g>`;
const YAW = [30, -40, 60, -20, 45, -65, 10], KIND = ["side", "breast", "side", "breast", "wing", "side", "breast"];
const spoonIn = (at, k) => TH.spoon({ x: at.grip?.[0] ?? at.grip?.x, y: at.grip?.[1] ?? at.grip?.y, len: at.l ?? 0.7 * k, ang: at.rot ?? 120, soup: 0.5 }).svg;

// a soft contact shadow where a thing stands on the ground
const foot = (x, y, w, a = 0.42) => `<path d="${PE.smoothPath([[x - w, y], [x - w * 0.3, y - w * 0.2], [x + w * 0.7, y - w * 0.14], [x + w * 1.2, y + w * 0.06], [x + w * 0.4, y + w * 0.26], [x - w * 0.6, y + w * 0.2]], true, 0.8)}" fill="${PE.E.vig}" opacity="${a}"/>`;

// ================================================================ the frames
const F = {};
// 1 DOOR_A: she has put her last half step, the twigs have just stopped a hair above the floor beside the girl
F[1] = { t: 1.4, mood: ["hearth"], draw(t) {
  const R = HO.room("DOOR_A", { t }), h = BO.body("door", { t, step: t / 0.35, turn: (t - cue(1, "stop1") + TL.TURN) / TL.TURN });
  const g = PG.girl("crouchHush", { t, look: t < 1.7 ? [0.8, 0.5] : [0, 0], shake: 2, light: -1 });
  return inCam(1, t, [450, 1000], 0.05, R.out + R.back + R.glow + h.floor + h.svg + R.mid + g.all + R.front + R.light);
} };
// 3 FACE_IN: body behind the wall, head before the beam
F[3] = { t: 1.6, mood: ["hearth"], draw(t) {
  const R = HO.room("FACE_IN", { t }), h = HER.her("faceIn", { t, u: t / 1.4 });
  return inCam(3, t, [540, 1000], 0.05, R.out + h.back + R.back + R.glow + h.front + R.mid + R.front + h.dust + R.light);
} };
// 6 BOOK: the broom leans free, the handle right before the girl's nose
F[6] = { t: 1.7, mood: ["hearth"], draw(t) {
  const R = HO.room("BOOK", { t }), b = TL.broom(V.BOOK.broom, { t }), h = HER.her("read", { t, lean: ease(t, 0.9, 1.9), broomAt: b.at.grip(0.55).x ? [b.at.grip(0.55).x, b.at.grip(0.55).y] : undefined }), g = PG.girl("underTable", { t, hand: 0, light: 1 });
  return inCam(6, t, [540, 1100], 0.04, R.out + R.back + R.glow + h.back + h.front + R.mid + h.at.holdBook + g.back + foot(596, 1664, 54) + h.at.fist.back + b.svg + h.at.fist.front + g.hands + R.front + h.dust + R.light);
} };
// 9 THEFT: the broom sinks into her lap
F[9] = { t: 1.0, mood: ["hearth"], draw(t) {
  const R = HO.room("THEFT", { t }), c = cue(9, "snap"), g = PG.girl("steal", { t, reach: ease(t, 0, 0.4), u: ease(t, 0.45, c), catch: ease(t, c - 0.3, c), light: 1 }), b = TL.broom(g.at.broom, { t }), hem = BO.body("hemBack", { t, x: 640, y: 1040, w: 1080, swing: 4, only: "shoe" });
  return inCam(9, t, [480, 900], 0.04, R.out + R.back + R.glow + hem.svg + R.mid + g.back + b.svg + g.front + g.hands + R.front + R.light);
} };
// 13 ABOVE: one tooth left of her, one right. F3's file holds the whole picture (room, girl, broom, rake, Pesta, dust, light)
F[13] = { t: 2.5, mood: ["hearth"], draw(t) {
  return inCam(13, t, ABOVE.face, 0.04, above({ t, u: clamp(t / 3.4) }).svg);
} };
// 14 EYE: it looks straight at her
F[14] = { t: 1.3, mood: ["hearth"], draw(t) {
  const R = HO.room("EYE", { t }), g = PG.girl("cheekFloor", { t, view: "EYE", light: -1 }), h = HER.her("eye", { t, k: 1500, x: 520, y: 470, down: t / 0.8, roll: (t - cue(14, "creak")) / 0.45 });
  return inCam(14, t, [500, 900], 0.03, R.out + R.back + R.glow + R.mid + h.back + h.front + g.all + R.front + R.light);   // the girl is nearest to us: the head comes down BEHIND her
} };
// 15 SHADOW: the rake's shadow goes over the shadow of the bed
F[15] = { t: 2.05, mood: ["hearth"], draw(t) {
  const R = HO.room("SHADOW", { t, flat: ease(t, 1.7, 2.3) }), s = V.SHADOW.rakeShadow, u = ease((t % 1.33) / 1.33, 0.05, 0.95), x = lerp(s.from[0], s.to[0], u), y = lerp(s.from[1], s.to[1], u);
  const r = TL.rake({ foot: [x, y + 440], top: [x + 330, y - 520] }, { view: "shadow", down: true, w: s.w }), id = PE.uid("sw"), g = PG.girl("cheekFloor", { t, view: "SHADOW", tear: ease(t, 0.4, 2.2), light: 1 });
  return inCam(15, t, [480, 1100], 0.04, R.back + `<clipPath id="${id}"><rect x="-60" y="-60" width="1200" height="1060"/></clipPath><g clip-path="url(#${id})"><g transform="${R.at.flick}">${r.svg}</g></g>` + R.glow + R.mid + g.all + R.front + R.light);
} };
// 17 DAWN: her hand on the sheepskin, nobody moves
F[17] = { t: 1.2, mood: ["cold"], draw(t) {
  const R = HO.room("DAWN", { t }), g = PG.girl("bedSide", { t, u: ease(t, 0.2, 1.1), wait: ease(t, 1.2, 1.9), light: 1 });
  return inCam(17, t, [540, 960], 0.03, R.back + R.glow + R.mid + g.all + R.front + R.light);
} };
// 18 FIRE: the broom lies in the flames and the flames die
F[18] = { t: 0.8, mood: ["hearth", "cold", 0.25], draw(t) {
  const out = ease(t, 0.4, cue(18, "out18")), R = HO.room("FIRE", { t, fire: 0.7 * (1 - out) }), g = PG.girl("throwFire", { t, u: 0.35 + 0.65 * ease(t, 0, 1.2) }), b = TL.broom(V.FIRE.broom, { t });
  return inCam(18, t, [540, 1000], 0.04, R.back + R.glow + g.all + R.mid + b.svg + R.front + R.light);
} };
// 20 ROCK: a bird on the broom, one on her head
F[20] = { t: 2.0, mood: ["day"], draw(t) {
  const q = V.ROCK, up = [2, 0, 3, 1, 4, 5, 6].map((o) => 1 - ease(t, o * 0.13, o * 0.13 + 0.25)), S = WI.place("ROCK", { t, fire: 0.3, heaps: up }), g = PG.girl("sitBirds", { t, u: ease(t, 1.1, 1.8) }), b = TL.broom(q.broom, { t, frost: 0.4 }), top = g.at.top;
  const birds = q.birds.map(([x, y, k], i) => grouse({ x, y, k, yaw: YAW[i], act: i === 1 ? "look" : "sit", t, seed: i + 1, snow: 0.5 }).svg).join("");
  return inCam(20, t, [500, 1000], 0.04, S.back + b.svg + g.back + birds + S.mid + grouse({ x: q.onBroom[0], y: q.onBroom[1], k: q.onBroom[2], yaw: -40, act: "look", perch: true, t, seed: 8 }).svg + grouse({ x: top[0], y: top[1], k: q.onHead[2], yaw: 25, act: "look", perch: true, t, seed: 9 }).svg + g.hands + S.front + S.glow + S.light);
} };
// 22 SWEEP: the twigs have stopped a hair above the snow; the birds wait
F[22] = { t: 2.4, mood: ["day"], draw(t) {
  const sw = cue(22, "sweep22"), go = clamp((t - sw) / 0.35), fan = t < sw + 0.08 ? null : clamp((t - sw - 0.08) / 0.75), S = WI.place("SWEEP", { t, wall: 1 - ease(t, sw + 0.06, sw + 0.3), fan });
  const g = PG.girl("sweepOut", { t, turn: (t - cue(22, "stop22") + TL.TURN) / TL.TURN, sweep: go }), b = TL.broom(g.at.broom, { t, spread: go > 0 && go < 1 ? 0.7 : 0 });
  const birds = V.SWEEP.birds.map(([x, y, k], i) => grouse({ x, y, k, yaw: YAW[i], act: t > sw - 0.2 ? "liftHead" : "sit", at: sw - 0.2 + 0.02 * i, t, seed: i + 1 }).svg).join("");
  return inCam(22, t, [540, 1000], 0.04, S.back + g.back + S.mid + b.svg + g.hands + birds + S.front + S.glow + S.light);
} };
// 23 STILL: she clucks, nobody answers
F[23] = { t: 1.5, mood: ["day"], draw(t) {
  const S = WI.place("STILL", { t, settle: 0.2 + 0.8 * ease(t, 0, 2.2) }), g = PG.girl("stepWait", { t, u: ease(t, 0.1, 0.7), cluck: Math.max(0, Math.sin((t - cue(23, "cluck1")) * 12)) * (t > cue(23, "cluck1") && t < cue(23, "cluck1") + 0.5 ? 1 : 0) }), b = TL.broom(g.at.broom, { t, dust: 0.6 });
  const bird = V.STILL.birds.map(([x, y, k], i) => [y, still({ x, y, k, flip: i % 2 ? -1 : 1, pose: KIND[i], wind: 0.5, dust: 0.7, t, seed: i + 1, roll: [3, -2, 0, 4, 0, -3, 2][i] }).svg]), birds = (f) => bird.filter((q) => f(q[0])).map((q) => q[1]).join("");
  return inCam(23, t, [540, 1000], 0.04, S.back + S.mid + birds((y) => y < 1500) + foot(545, 1390, 130, 0.3) + g.back + b.svg + g.hands + birds((y) => y >= 1500) + S.front + S.glow + S.light);
} };
// 24 TWIGS: her eyes between the black twigs
F[24] = { t: 2.0, mood: ["night"], draw(t) {
  const g = PG.girl("eyesTwigs", { t, look: [0, 0.2], tear: ease(t, 1.4, 3) }), S = WI.place("TWIGS", { t, eyes: [g.at.eyeL, g.at.eyeR] });
  return inCam(24, t, [540, 820], 0.08, S.back + S.under + g.all + S.front + S.glow + S.light);
} };
// 26 GIVE: he lays it into her arms
F[26] = { t: 1.9, mood: ["day", "night", 0.3], draw(t) {
  const S = WI.place("GIVE", { t, lantern: 1 }), give = ease(t, 1.5, 2.2), d = PH.dad("giveBundle", { t, give, brush: t < 1.5 ? (t / 0.75) % 1 : 0, light: -1 }), g = PG.girl("getBundle", { t, u: give, bundle: d.at.bundle, light: -1 }), b = TL.bundle(d.at.bundle, { t, snow: 0.4 * (1 - give), rim: -1, rimCol: PE.M.rimW });
  return inCam(26, t, [540, 900], 0.04, S.back + d.back + g.back + b.svg + g.hands + d.hands + S.mid + S.front + S.glow + S.light);
} };
// 28 FULL: warm, full, and the boy reaches for the twig
F[28] = { t: 1.5, mood: ["eve"], draw(t) {
  const R = HO.room("FULL", { t }), gp = PH.gramps("tableLaugh", { t, laugh: 0.8 }), da = PH.dad("tableSit", { t, spoon: 0.1 }), to = PH.tot("tableEat", { t, spoon: 0.5 }), m = PH.mum("combBehind", { t, u: (t * 0.9) % 1, laugh: 0.6, light: -1 });
  const pull = ease(t, 1.5, 1.9), g = PG.girl("tableSit", { t, pull, light: -1 }), b = TL.bundle(g.at.bundle, { t, rim: -1, rimCol: PE.M.rimW }), boy = PH.boy("reachTwig", { t, twig: b.at.twig, u: ease(t, 0.8, 1.4), miss: pull, light: -1 }), c = m.at.comb, seat = g.at.seat;
  return inCam(28, t, [480, 900], 0.04, R.out + R.back + R.glow + gp.back + to.back + da.back + R.mid + gp.hands + spoonIn(to.at.spoon, to.at.k) + to.hands + spoonIn(da.at.spoon, da.at.k) + da.hands + m.back + TH.stool({ x: seat[0], y: seat[1], w: 330, h: 300 }).svg + g.back + b.svg + g.hands + TH.comb({ x: c.x, y: c.y, ang: c.rot, len: 110 }).svg + m.hands + boy.back + boy.hands + R.front + R.light);
} };
// 29 KNOT: one hand on her hair, the other on the first knot
F[29] = { t: 2.0, mood: ["eve"], draw(t) {
  const R = HO.room("KNOT", { t }), g = PG.girl("asleep", { t, slip: 1, light: 1 }), b0 = TL.bundle(g.at.bundle, { t }), k = b0.at.knot, m = PH.mum("untie", { t, stroke: (t * 0.5) % 1, u: 0.35 * ease(t, 1, 1.8), light: 1 }), b = TL.bundle(g.at.bundle, { t, open: m.at.open ?? 0, rim: 1, rimCol: PE.M.rimW }); void k;
  return inCam(29, t, [500, 960], 0.04, R.out + R.back + R.glow + m.back + R.mid + g.back + b.svg + R.front + g.hands + m.hands + R.light);
} };
// 32 SCREAM: the whole body screams, the children clap to it
F[32] = { t: 1.4, mood: ["home"], draw(t) {
  const R = HO.room("SCREAM", { t }), bo = PH.boy("clap", { t }), to = PH.tot("clap", { t }), g = PG.girl("bigScream", { t, u: 1, light: -1 }), b = TL.broom(g.at.broom, { t }), hb = b.at.grip(0.3), m = PH.mum("takeBack", { t, u: 0.15, at: g.at.handR, hold: [hb.x, hb.y], light: -1 });
  return inCam(32, t, [480, 960], 0.04, R.out + R.back + R.glow + bo.back + to.back + R.mid + m.back + g.back + b.svg + g.hands + m.hands + R.front + R.light);
} };
// 33 DOOR_B: frame 0 again, in the loved house
F[33] = { t: 2.8, mood: ["dread"], draw(t) {
  const st = cue(33, "stop33"), R = HO.room("DOOR_B", { t }), turn = (t - st + TL.TURN) / TL.TURN, h = BO.body("stand3", { t, close: Math.max(0, Math.sin((t - 0.8) * 5)) * (t < 1.4 ? 1 : 0), nod: (t - cue(33, "nod33")) / 0.7, leave: (t - cue(33, "leave33")) / 1.8 });
  const m = PH.mum("sweepDoor", { t, turn, lift: ease(t, st + 0.9, st + 1.3) }), b = TL.broom(m.at.broom, { t }), f = PH.boy("danglingFeet", { t }).back + PH.tot("danglingFeet", { t }).back, g = PG.girl("crouchHush", { t, view: "DOOR_B", state: "new", look: [0.5, 0], light: 1 });
  return inCam(33, t, [450, 1000], 0.05, R.out + h.floor + h.svg + R.back + R.glow + m.back + b.svg + m.hands + f + R.mid + g.all + R.front + R.light);
} };
export const FRAMES = F;

// ================================================================ the sheets
const require = createRequire("/home/user/viral-engine/x.js"), OUT = process.env.OUT ?? "/mnt/project-files/videos/folklore-legend/pesta/sheets";
export function frame(n, t = F[n].t) { PE.mood(...F[n].mood); return F[n].draw(t) + PE.grade() + PE.vignette() + PE.grain(+n); }
async function sheet(name, list, cols, w, scale = 1) {
  const h = Math.round(w * 16 / 9), W = cols * w, H = Math.ceil(list.length / cols) * h; PE.resetIds();
  const body = list.map(([n, t], i) => { const s = frame(n, t), kb = Math.round(s.length / 1024); if (/NaN|undefined/.test(s)) console.log("NaN in", n); if (kb > 700) console.log("shot", n, kb, "KB"); return `<svg x="${(i % cols) * w}" y="${Math.floor(i / cols) * h}" width="${w - 4}" height="${h - 4}" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice">${s}</svg><text x="${(i % cols) * w + 8}" y="${Math.floor(i / cols) * h + 24}" font-family="sans-serif" font-size="20" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${n}</text>`; }).join("");
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync("/tmp/pecombo-"); writeFileSync(`${dir}/p.html`, `<body style="margin:0;background:#111"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${PE.defs()}${body}</svg>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto(`file://${dir}/p.html`); await p.screenshot({ path: `${dir}/p.png` }); await b.close();
  execFileSync("convert", [`${dir}/p.png`, "-resize", `${Math.round(W * scale)}x`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`);
}
if (process.argv[1]?.endsWith("proof/combo.mjs")) {
  const [cmd = "sheets", ...a] = process.argv.slice(2), N = Object.keys(F).map((n) => [n]);
  if (cmd === "sheets") { await sheet("combo-1", N.slice(0, 9), 3, 400); await sheet("combo-2", N.slice(9), 3, 400); }
  if (cmd === "phone") await sheet("combo-phone", N, 6, 270, 0.74);
  if (cmd === "zoom") await sheet(process.env.NAME ?? "combo-zoom", a.map((q) => { const [n, t] = q.split("@"); return [n, t ? +t : undefined]; }), Math.min(a.length, +(process.env.COLS ?? 3)), +(process.env.WIDTH ?? 400));
}

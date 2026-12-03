// Erlking legend: design sheets for the creature lib (tools/svg2d/lib/legend-erlking-king.mjs), KING sheets (DESIGN-PEOPLE section 9, 10.2).
//   node storyboards/series/legend/erlking/ek-sheets.mjs [--only file-stem] [--write] [workDir] [version]   (env SUFFIX=-r2: every output file name gets it)
// Renders every sheet in SHEETS to <workDir>/<file>.jpg (default /home/user/erlking-look/king/); --write copies each JPG ONCE to
// /mnt/project-files/videos/folklore-legend/erlking/design/ (network mount, trailing slash, nothing searched). Background #2a2466, no lettering.
// Also exports draw(t) (the poses sheet, kings logged) so armcheck / handcheck / precheck can read the arms: node tools/svg2d/armcheck.mjs <this file> --lib <lib>
// SLOT for the daughters / flower builder: push { file: "daughters-turnaround-v3", w, h, svg: () => "<svg ...>" } onto SHEETS in your own file that imports this one,
// or add the entries in the marked block at the bottom of this file. Sheets are independent: this file never calls a daughter or flower function.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import * as EK from "../../../../tools/svg2d/lib/legend-erlking-king.mjs";
import * as LK from "../../../../tools/svg2d/lib/legend-erlking-look.mjs";
import * as EKP from "../../../../tools/svg2d/lib/legend-erlking-puppet.mjs";
// the look: every cell sets the beat colour first (st.threat; default 0 calm night, 0.85 for cold cells), then draws
const K = (st, t) => { LK.mood(st.threat ?? (st.cold > 0.5 ? 0.85 : 0)); return EK.king(st, t); };
const KH = (st, t) => { LK.mood(st.threat ?? (st.cold > 0.5 ? 0.85 : 0)); return EK.head(st, t); };
export const W = 4480, H = 1100, FPS = 30, DUR = 1;
export const TIMELINE = [{ id: "poses", at: 0, end: 1 }];
export const probe = () => ({ faces: [], captions: [] });
const BG = "#2a2466", svgOf = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${BG}"/>${body}</svg>`;
const forearm = (x, y, k, a = 0) => { const M = LK.M, d = LK.taper([[0, 0], [0, 3.5], [0, 7]], 3.4, 4.6, 0.3, 3); return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${LK.ink(d, 0.5, 4, 0.1)}<path d="${d}" fill="${M.kSkin}"/><path d="${LK.taper([[-0.9, 0], [-1.1, 7]], 1.2, 1.6, 0, 5)}" fill="${M.kSkinS}"/></g>`; };

// 1. turnaround: front, 3/4, side, 3/4 back, back
const turnaround = () => { EK.resetIds(); let b = ""; const base = { y: 1100, k: 3.4, trainLen: 230 };
  [0, 40, 90, 135, 180].forEach((yaw, i) => { b += K({ ...base, x: 300 + i * 520, yaw }, 1).svg; });
  return svgOf(2700, 1200, b); };
// 2. heads: sweet tilted, speaking 3/4, mid-turn, cold, lit from below, profile + 3 crowns
const heads = () => { EK.resetIds(); let b = ""; const k = 16, hy = 900, o = { k, hairEnd: 22 };
  const H6 = [{ yaw: 0, tilt: 12, cold: 0 }, { yaw: 40, talk: 1, smile: 0.3, night: 0 }, { yaw: 40, cold: EK.coldAt(0.1, 0), night: 0.5 }, { yaw: 0, cold: 1, night: 1 }, { yaw: 20, cold: 1, night: 1, below: 1 }, { yaw: 90, cold: 0 }];
  H6.forEach((h, i) => { const cx = 380 + (i % 3) * 760, cy = hy + Math.floor(i / 3) * 1280; b += KH({ ...o, ...h, x: cx, y: cy }, 1).svg; });
  [0, 0.5, 1].forEach((n, i) => { LK.mood(n > 0.6 ? 0.85 : 0); b += EK.crown({ x: 380 + i * 760, y: 2560 + 640, k: 10, night: n, yaw: 40, t: 1 }); });
  return svgOf(2280, 3260, b); };
// 3. hands at 300 px (30 u at k 10)
const hands = () => { EK.resetIds(); LK.mood(0); let b = ""; const L = [["reach", 0], ["offer", 62], ["grip", 0], ["cover", 0], ["close", 0]];
  L.forEach(([pose, ang], i) => { const x = 280 + i * 400, y = 460; b += forearm(x, y, 10, ang) .replace("translate", "translate").replace(/rotate\(.*?\)/, `rotate(${ang})`); b += EK.hand({ x, y, k: 10, pose, ang }).svg; });
  return svgOf(2000, 560, b); };
// 4. poses (section 10.2 + frame 0). cells 560 x 1100
export const POSES = [
  { yaw: 0, lean: 0, tilt: 12, armR: { pose: "offer" }, armL: { pose: "hang" } },                                   // 9 at the boy's ear (front reading)
  { yaw: 90, lean: 28, hook: 17, tilt: 12, armR: { pose: "reach", w: [101, 12, 0], pole: "up" }, armL: { pose: "hang", tipH: 95 } },   // v6 the hook (fix 1)                                  // 1 / 5C reach
  { yaw: 40, lean: 28, hook: 17, armR: { pose: "cover" }, armL: { pose: "hang", tipH: 95 }, cold: 1, night: 1 },                          // 28 cover, cold
  { yaw: 40, lean: 28, hook: 17, armR: { pose: "grip", w: [-18, 56, 70] }, armL: { pose: "hang", tipH: 95 }, cold: 1, night: 1 },         // 24 grip
  { yaw: 20, lean: 0, tilt: 12, armR: { pose: "offer" }, armL: { pose: "hang" } },                                    // 19 the ford king (fix 10): offer + a hanging clawed hand, never symmetric
  { yaw: 90, lean: 0, armR: { pose: "offer" }, armL: { pose: "hang" }, cold: 0, night: 0.5 },                        // 21 / 35 profile (banding is an effect: not on the pose sheet, v4)
  { yaw: 40, lean: 28, hook: 17, armR: { pose: "rest" }, armL: { pose: "hang", tipH: 95 }, cold: 1, night: 1 },                           // 50B rest on the fist
];
export function draw(t = 0) { EK.resetIds(); let b = ""; POSES.forEach((p, i) => { b += K({ y: 1040, k: 3.3, trainLen: 230, ...p, x: 280 + i * 560 }, t).svg; });
  b += K({ look: "sol", y: 900, k: 2.4, x: 4200, armR: { pose: "reach" }, armL: { pose: "hang" } }, t).svg;   // the Sol-fit hook (FABLE-SOL-FIT), arms logged
  return svgOf(W, H, b); }
const poses = () => { EK.resetIds(); let b = draw(1).replace(/^<svg[^>]*>|<\/svg>$/g, "").replace(/^<rect[^>]*\/>/, "");
  [0, 1.8, 2.6].forEach((tt, i) => { const f = EK.frame0(tt), r = K({ ...f }, tt); b += `<svg x="${20 + i * 1100}" y="1120" width="1080" height="1920" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="#3a2f7a"/>${r.svg}${i < 2 ? `<circle cx="${r.m.tipR[0]}" cy="${r.m.tipR[1]}" r="6" fill="none" stroke="#ff4040"/>` : ""}</svg>`; });
  return svgOf(4480, 3060, b); };
// 5. phone: 5 cells 360 x 640
const phone = () => { EK.resetIds(); let b = ""; const cell = (i, body) => `<svg x="${i * 360}" y="0" width="360" height="640" viewBox="0 0 360 640" overflow="hidden">${body}</svg>`;
  b += cell(0, K({ x: 180, y: 600, k: 2, yaw: 0, tilt: 12, trainLen: 150 }, 1).svg);
  b += cell(1, K({ x: 120, y: 600, k: 2, yaw: 90, lean: 28, tilt: 12, trainLen: 150, armR: { pose: "reach" } }, 1).svg);
  b += cell(2, K({ x: 180, y: 600, k: 2, yaw: 40, lean: 28, trainLen: 150, cold: 1, night: 1, armR: { pose: "grip", w: [-18, 56, 70] } }, 1).svg);
  b += cell(3, KH({ x: 180, y: 380, k: 7, yaw: 20, cold: 1, night: 1, below: 1, hairEnd: 22 }, 1).svg);
  LK.mood(0); b += cell(4, EK.hand({ x: 180, y: 520, k: 8, pose: "offer", ang: 40 }).svg + forearm(180, 520, 8, 40));
  return svgOf(1800, 640, b); };
// 6. hero (v2, for the Lechuza comparison): the sweet head close (shot 5 scale: cheek + crown) and the full figure in frame-0 pose, on the film's night
const hero = () => { EK.resetIds(); let b = `<rect width="1600" height="1100" fill="#241c5a"/>`;
  LK.mood(0.1); b += LK.lightBlobs(520, 330, [300, 220, 150], LK.M.moon, [0.12, 0.14, 0.2], 5, 1);
  b += KH({ x: 360, y: 520, k: 17, yaw: 25, tilt: 10, hairEnd: 30, threat: 0.1 }, 1.2).svg;
  b += K({ x: 1180, y: 1060, k: 3.2, yaw: 60, lean: 20, tilt: 10, trainLen: 300, threat: 0.3, armR: { pose: "reach" } }, 1.2).svg;
  return svgOf(1600, 1100, b); };
// 7. the king in the forest set, frame 0 (DESIGN-PEOPLE 8; sets: E.forest(E.CAM.side, 0, { light: "LF" }), king slot (v5: x 100, y 1390, k 3.3 = EK.frame0(0), head on the moon)):
//    set back layer (placeholders off: the grey horse + riders would sit over his face), the king (EK.frame0(0)), the set's front layer, grade + vignette. ES is loaded in the main block only.
let ES = null;
const inFrame0 = () => { if (!ES) return svgOf(1080, 1920, ""); ES.resetIds(); EK.resetIds(); const r = ES.forest(ES.CAM.side, 0, { light: "LF", ph: 0 });
  LK.mood(LK.STATE.LF); const kg = EK.king({ ...EK.frame0(0), threat: LK.STATE.LF }, 0).svg; LK.mood(LK.STATE.LF);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${r.layers.back}${kg}${r.layers.front}${ES.grade()}${ES.vignette()}${ES.defs()}</svg>`; };
// 8. the turn (FABLE-CHECK-1 fix 4): 6 frames, sweet -> cold (EK.coldAt), night 1, lit from below by the fist
const turn = () => { EK.resetIds(); let b = ""; for (let i = 0; i < 6; i++) { const c = EK.coldAt((i + 1) / 30, 0); b += KH({ x: 190 + i * 380, y: 420, k: 8.5, yaw: 20, tilt: 8 * (1 - c), cold: c, night: 1, below: 1, hairEnd: 22, threat: 0.85 }, 1).svg; } return svgOf(2280, 640, b); };
// 9. SOL FIT (FABLE-SOL-FIT.md items 1-24): a model sheet like Sol's sheet 1 (the hook, the hanging side view, the front head, the hands row) and a 2 x 2
//    face-stage sheet like Sol's sheet 2 (lure, cracks, the turn, end of night); look "sol". Side by side with Sol's sheets: king-sol-fit-compare (main block).
const SOL = { look: "sol" };
const solModel = () => { EK.resetIds(); LK.mood(0); let b = "";
  b += EK.king({ ...SOL, x: 560, y: 1240, k: 3.8, armR: { pose: "offer" }, armL: { pose: "hang" } }, 1).svg;
  b += EK.head({ ...SOL, view: "front", x: 330, y: 1960, k: 10 }, 1).svg;
  b += EK.king({ ...SOL, x: 980, y: 2140, k: 1.9, tilt: 20, armR: { pose: "hang" }, armL: { pose: "hang" } }, 1).svg;
  [["offer", 70], ["reach", 70], ["grip", 50], ["cover", 10], ["rest", 40]].forEach(([pose, ha], i) => { b += EK.solHandCell({ x: 110 + i * 265, y: 2640, k: 5.5, pose, ang: 0, handAng: ha }); });
  return svgOf(1350, 2700, b); };
const STAGES = [{ night: 0 }, { night: 0.5 }, { stage: "turn", cold: 1, night: 0.5 }, { night: 1 }];
const solFaces = () => { EK.resetIds(); LK.mood(0); let b = "";
  STAGES.forEach((s, i) => { const cx = (i % 2) * 1100, cy = Math.floor(i / 2) * 1300, k = 15, r0 = EK.king({ ...SOL, ...s, x: 0, y: 0, k, log: 0, armR: { pose: "offer" } }, 1), dx = 560 - r0.m.head[0], dy = 600 - r0.m.head[1];
    b += `<svg x="${cx}" y="${cy}" width="1100" height="1300" viewBox="0 0 1100 1300" overflow="hidden"><rect width="1100" height="1300" fill="${BG}"/>${EK.king({ ...SOL, ...s, x: dx, y: dy, k, log: 0, armR: { pose: "offer" } }, 1).svg}</svg>`; });
  return svgOf(2200, 2600, b); };
// 10. TRACE (the cut-out puppet from Sol's traced parts, tools/svg2d/lib/legend-erlking-puppet.mjs; Jonny 3 Dec): SHEET=trace node ek-sheets.mjs
//     trace-model (like Sol's sheet 1), trace-heads (8 heads on the necks), trace-hands (arm-reach + 6 hands), trace-poses (the STORY-v4 king shots),
//     trace-ribbons-strip (t 0..2.2 s), trace-compare (trace-model | erlking-style-1-king.jpg, main block).
const cellAt = (x, y, w, h, body, bg = BG) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`;
// a king whose point `key` of m lands on (px, py) in the cell
const KT = (o, key, px, py) => { const m0 = EKP.king({ ...o, x: 0, y: 0 }).m; return EKP.king({ ...o, x: px - m0[key][0], y: py - m0[key][1] }); };
const traceModel = () => { EKP.resetIds(); LK.mood(0); let b = "";
  b += EKP.king({ view: "34", head: "lure", arm: "reach", hand: "offer", x: 373, y: 1500, k: 1.4, t: 0 }).svg;
  b += EKP.king({ view: "front", head: "front", arm: "hang", hand: "rest", arm2: "hang", hand2: "rest", x: 640, y: 2060, k: 0.62, t: 0.7 }).svg;
  b += EKP.king({ view: "side", head: "profile", arm: "hang", hand: "rest", x: 1000, y: 2060, k: 0.62, t: 1.3 }).svg;
  return svgOf(1350, 2400, b); };
const HEADS8 = ["lure", "profile", "whisper", "crack", "cold", "turn", "end", "front"];
const traceHeads = () => { EKP.resetIds(); LK.mood(0); let b = "";
  HEADS8.forEach((h, i) => { const v = h === "front" ? "front" : "34", r = KT({ view: v, head: h, arm: null, arm2: null, ribbons: false, k: 1.25 }, "neck", 350, 560);
    b += cellAt((i % 4) * 700, Math.floor(i / 4) * 800, 700, 800, r.svg); });
  return svgOf(2800, 1600, b); };
const HANDS6 = ["offer", "reach", "grip", "rest", "frost", "cover"];
const traceHands = () => { EKP.resetIds(); LK.mood(0); let b = "";
  HANDS6.forEach((h, i) => b += cellAt((i % 3) * 900, Math.floor(i / 3) * 460, 900, 460, EKP.arm({ arm: "reach", hand: h, x: 50, y: 200, k: 1.2 }).svg));
  return svgOf(2700, 920, b); };
// the story poses (STORY-v4 king shots); cells 800 x 1000. Shot 2 headRot range: -6 (road) .. +10 (to the boy), both ends shown.
export const TRACE_POSES = [
  { id: "f0" }, { id: "s2" },
  { id: "s3", arm: { arm: "reach", hand: "frost", k: 2.2, armRot: 0 }, at: [300, 500] },
  { id: "s5", arm: { arm: "reach", hand: "rest", k: 2.2, armRot: 0 }, at: [280, 500] },
  { id: "s9", o: { view: "side", head: "whisper", headRot: 25, neckAngle: 45, arm: "hang", hand: "rest", k: 0.85 }, key: "neck", at: [520, 330] },
  { id: "s31", o: { view: "front", head: "front", arm: "hang", hand: "rest", arm2: "hang", hand2: "rest", k: 0.8 }, key: "neck", at: [400, 300] },
  { id: "s32", o: { view: "front", head: "front", arm: "reach", armRot: 12, hand: "offer", arm2: "hang", hand2: "rest", k: 0.8 }, key: "neck", at: [330, 300] },
  { id: "s39", o: { view: "34", head: "cold", arm: null, arm2: null, ribbons: false, k: 2.2 }, key: "head", at: [400, 520] },
  { id: "s40", o: { view: "34", head: "turn", arm: "reach", armRot: 22, hand: "grip", arm2: null, ribbons: false, glow: true, k: 1.5 }, key: "head", at: [330, 330] },
  { id: "s50", arm: { arm: "reach", hand: "cover", k: 2.0, armRot: 25 }, at: [300, 420] },
  { id: "end", o: { view: "34", head: "end", arm: null, arm2: null, ribbons: false, glow: true, k: 2.2 }, key: "head", at: [400, 520] },
  { id: "ice" },
];
const tracePoses = () => { EKP.resetIds(); LK.mood(0); let b = "";
  TRACE_POSES.forEach((P, i) => { const cx = (i % 4) * 800, cy = Math.floor(i / 4) * 1000; let c = "";
    if (P.id === "f0") { const f = EKP.frame0(0.9), r = EKP.king(f); c = `<svg x="119" y="0" width="562" height="1000" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="#3a2f7a"/>${r.svg}<circle cx="${f.tipTarget[0]}" cy="${f.tipTarget[1]}" r="8" fill="none" stroke="#ff4040" stroke-width="3"/><circle cx="${f.hood[0]}" cy="${f.hood[1]}" r="10" fill="none" stroke="#40ff40" stroke-width="3"/></svg>`; }
    else if (P.id === "s2") [-6, 10].forEach((hr, j) => { c += cellAt(j * 400, 0, 400, 1000, KT({ view: "34", head: "profile", headRot: hr, arm: "reach", hand: "reach", ribbons: false, k: 1.5 }, "head", 170, 450).svg); });
    else if (P.id === "ice") { ["frost1", "frost2", "frost3", "frost4"].forEach((n, j) => c += EKP.frost(n, 110 + j * 190, 420, 1)); ["ice1", "ice2", "ice3", "ice4", "ice5", "ice6"].forEach((n, j) => c += EKP.ice(n, 80 + j * 125, 560, 1)); }
    else if (P.arm) { const w0 = EKP.arm({ ...P.arm, x: 0, y: 0 }).wrist; c = EKP.arm({ ...P.arm, x: P.at[0] - w0[0], y: P.at[1] - w0[1] }).svg; }   // at = the wrist
    else c = KT(P.o, P.key, P.at[0], P.at[1]).svg;
    b += cellAt(cx, cy, 800, 1000, c); });
  return svgOf(3200, 3000, b); };
const traceRibbons = () => { EKP.resetIds(); LK.mood(0); let b = "";
  for (let i = 0; i < 12; i++) b += cellAt(i * 300, 0, 300, 640, EKP.king({ view: "34", head: "lure", arm: "reach", hand: "offer", x: 150, y: 330, k: 0.5, t: i * 0.2 }).svg);
  return svgOf(3600, 640, b); };
// the puppet in the forest frame-0 set (t moving), placed by EKP.frame0 (FIX 1 numbers: face (330, 720), k 0.70, moon r 182); the set gets st.f0 (horse stand-in x 700, k 4.6, FIX 2 trunk phase, the moon disc of frame0)
const traceScene = (t, marks = false) => { if (!ES) return ""; ES.resetIds(); const f = EKP.frame0(t);   // EKP ids: reset once per sheet (cells share a page)
  const r = ES.forest(ES.CAM.side, t, { light: "LF", ph: 0, f0: { horse: { x: 700, y: 1735, k: 4.6 }, moon: f.moonDisc, pool: { x: 760, y: 1765 }, king: { x: f.moon[0] - 115, y: f.moon[1] + 138, h: 134 } } });
  LK.mood(LK.STATE.LF); const kg = EKP.king(f).svg; LK.mood(LK.STATE.LF);
  const mk = marks ? `<circle cx="${f.hood[0]}" cy="${f.hood[1]}" r="9" fill="none" stroke="#40ff40" stroke-width="3"/><circle cx="${f.tipTarget[0]}" cy="${f.tipTarget[1]}" r="7" fill="none" stroke="#ff4040" stroke-width="3"/>` : "";
  return `${r.layers.back}${kg}${r.layers.front}${ES.grade()}${ES.vignette()}${ES.defs()}${mk}`; };
const traceInScene = () => { EKP.resetIds(); return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${traceScene(0.9)}</svg>`; };
const traceMotion = () => { EKP.resetIds(); let b = ""; for (let i = 0; i < 12; i++) b += `<svg x="${i * 310}" y="0" width="300" height="420" viewBox="0 300 750 1050" overflow="hidden">${traceScene(i * 0.2)}</svg>`; return svgOf(3720, 420, b); };
// FIX 1 + 2: frame 0 0-2.4 s at 12 fps (29 frames, 5 x 6 cells 270 x 300 = the frame's y 500-1600), hood green, tip target red; the label is the frame number (no lettering in the video, a sheet may)
const traceFrame0Strip = () => { EKP.resetIds(); let b = ""; for (let i = 0; i < 29; i++) b += `<svg x="${(i % 5) * 275}" y="${Math.floor(i / 5) * 305}" width="270" height="300" viewBox="0 500 1080 1200" overflow="hidden">${traceScene(i / 12, true)}</svg>`; return svgOf(1375, 1830, b); };
// FIX 5: the neck at views 34 + side, k 1 and 2.2 (hue / value against the face); arm null, no ribbons
const traceNeck = () => { EKP.resetIds(); LK.mood(0); let b = "";
  [["34", 1, 0], ["side", 1, 1], ["34", 2.2, 2], ["side", 2.2, 3]].forEach(([v, k, i]) => { const o = { view: v, head: v === "side" ? "whisper" : "lure", arm: null, arm2: null, ribbons: false, k }, r = KT(o, "head", 420, 520);
    b += cellAt(i * 840, 0, 840, 1000, r.svg); });
  return svgOf(3360, 1000, b); };
// MISSING 1 headTurn: 12 cells at 12 fps (u = i / 11 over ~1 s), head-profile -> head-turn -> head-lure on the same neck
const traceHeadTurn = () => { EKP.resetIds(); LK.mood(0); let b = "";
  for (let i = 0; i < 12; i++) b += cellAt(i * 360, 0, 360, 460, KT({ view: "34", headTurn: i / 11, arm: null, arm2: null, ribbons: false, k: 0.8, t: i / 12 }, "neck", 50, 270).svg);
  return svgOf(4320, 460, b); };
// ---- fix-libs-3 (3 Dec): armLook, handPose, kingMirror, kingForm. SHEET=fl3 node ek-sheets.mjs out/legend-erlking/fix-libs-3/  (files fixlibs3-*)
const MOON3 = [40, 40];   // the moon, px in a 400 x 640 cell (upper left): the rim must stay on that side
const flKing = (i, o, extra = "") => cellAt(i * 400, 0, 400, 640, KT({ k: 0.42, mood: true, moon: MOON3, ...o }, "neck", 200, 190).svg + extra);
const fl3Arm = () => { EKP.resetIds(); LK.mood(0); let b = "";   // lone arm, t 0..3.3 s in 0.3 s steps (LIFE visible); row 2 = o.look false (the old bare arm, still) for comparison
  for (let i = 0; i < 12; i++) { const o = { arm: "reach", hand: "offer", k: 1.0, moon: [40, 20] }, w0 = EKP.arm({ ...o, x: 0, y: 0 }).wrist;
    b += cellAt(i * 330, 0, 330, 300, EKP.arm({ ...o, t: i * 0.3, x: 180 - w0[0], y: 160 - w0[1] }).svg);
    b += cellAt(i * 330, 310, 330, 300, EKP.arm({ ...o, look: false, t: i * 0.3, x: 180 - w0[0], y: 160 - w0[1] }).svg); }
  return svgOf(3960, 610, b); };
const fl3Hand = () => { EKP.resetIds(); LK.mood(0); let b = "";   // u = i / 11 across ~1 s at 12 fps (slow on purpose); row 1 reach -> grip, row 2 cover -> rest, row 3 grip -> reach (reverse u 1 -> 0)
  [["reach", "grip", 0], ["cover", "rest", 0], ["reach", "grip", 1]].forEach(([h, to, rev], r) => { for (let i = 0; i < 12; i++) { const u = rev ? 1 - i / 11 : i / 11, o = { arm: "reach", hand: h, handTo: to, handU: u, k: 1.0, look: false }, w0 = EKP.arm({ ...o, x: 0, y: 0 }).wrist;
    b += cellAt(i * 330, r * 310, 330, 300, EKP.arm({ ...o, x: 110 - w0[0], y: 150 - w0[1] }).svg); } });
  return svgOf(3960, 920, b); };
const fl3Mirror = () => { EKP.resetIds(); LK.mood(0); let b = "";   // moon upper left in every cell; row: 34 normal | 34 mirrored | side normal | side mirrored | front mirrored | head only mirrored
  const C = [{}, { mirror: true }, { view: "side", head: "profile", arm: "hang", hand: "rest" }, { view: "side", head: "profile", arm: "hang", hand: "rest", mirror: true }, { view: "front", head: "front", arm: "hang", hand: "rest", arm2: "hang", hand2: "rest", mirror: true }, { mirror: true, arm: "reach", hand: "grip", armRot: 15 }];
  C.forEach((o, i) => { b += flKing(i, { view: "34", head: "lure", arm: "reach", hand: "offer", t: 0.6, ...o }); });
  return svgOf(2400, 640, b); };
const fl3Form = () => { EKP.resetIds(); LK.mood(0); let b = "";   // form 0 -> 1 in 12 steps (12 fps: 1 s); reverse = the banding
  for (let i = 0; i < 12; i++) b += flKing(i, { view: "34", head: "lure", arm: "reach", hand: "offer", t: 0.6, form: i / 11 });
  return svgOf(4800, 640, b); };
export const SHEETS = [
  { file: "creature-turnaround-v6", w: 2700, h: 1200, svg: turnaround }, { file: "king-heads-v6", w: 2280, h: 3260, svg: heads },
  { file: "king-hands-v6", w: 2000, h: 560, svg: hands }, { file: "king-poses-v6", w: 4480, h: 3060, svg: poses }, { file: "king-phone-v6", w: 1800, h: 640, svg: phone }, { file: "king-hero-v6", w: 1600, h: 1100, svg: hero },
  { file: "king-in-frame0-v6", w: 1080, h: 1920, svg: () => inFrame0() }, { file: "king-turn-v6", w: 2280, h: 640, svg: turn },
  { file: "king-sol-fit-model", w: 1350, h: 2700, svg: solModel }, { file: "king-sol-fit-faces", w: 2200, h: 2600, svg: solFaces },
  { file: "trace-model", w: 1350, h: 2400, svg: traceModel }, { file: "trace-heads", w: 2800, h: 1600, svg: traceHeads }, { file: "trace-hands", w: 2700, h: 920, svg: traceHands },
  { file: "trace-poses", w: 3200, h: 3000, svg: tracePoses }, { file: "trace-ribbons-strip", w: 3600, h: 640, svg: traceRibbons },
  { file: "trace-in-scene", w: 1080, h: 1920, svg: traceInScene }, { file: "trace-motion-strip", w: 3720, h: 420, svg: traceMotion },
  { file: "trace-frame0-strip", w: 1375, h: 1830, svg: traceFrame0Strip }, { file: "trace-neck", w: 3360, h: 1000, svg: traceNeck }, { file: "trace-headturn-strip", w: 4320, h: 460, svg: traceHeadTurn },
  { file: "fixlibs3-armlook", w: 3960, h: 610, svg: fl3Arm }, { file: "fixlibs3-handpose", w: 3960, h: 920, svg: fl3Hand }, { file: "fixlibs3-mirror", w: 2400, h: 640, svg: fl3Mirror }, { file: "fixlibs3-form", w: 4800, h: 640, svg: fl3Form },
  // ---- SLOT: daughters / flower sheets (other builder): add { file, w, h, svg } entries here ----
];
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const args = process.argv.slice(2), only = args.includes("--only") ? args[args.indexOf("--only") + 1] : (process.env.SHEET === "trace" ? "trace-" : process.env.SHEET === "fl3" ? "fixlibs3-" : null), write = args.includes("--write");
  const pos = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--only"), WORK = pos[0] || "/home/user/erlking-look/king/";
  const SUF = process.env.SUFFIX ?? ""; mkdirSync(WORK, { recursive: true });
  ES = await import("../../../../tools/svg2d/lib/legend-erlking-sets.mjs").catch((e) => { console.log("sets lib not loadable:", e.message); return null; });
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch();
  for (const S of SHEETS) { if (only && !S.file.includes(only)) continue;
    const pg = await br.newPage({ viewport: { width: S.w, height: S.h } }); await pg.setContent(`<body style="margin:0">${S.svg()}</body>`);
    writeFileSync(`${WORK}${S.file}${SUF}.png`, await pg.screenshot({ clip: { x: 0, y: 0, width: S.w, height: S.h } })); await pg.close();
    execFileSync("python3", ["-I", "-c", `from PIL import Image; Image.open("${WORK}${S.file}${SUF}.png").convert("RGB").save("${WORK}${S.file}${SUF}.jpg", quality=90)`]);
    console.log("rendered", S.file + SUF); }
  await br.close();
  if (!only || "king-sol-fit".includes(only) || only.includes("sol-fit")) {   // side by side: Sol 1, Sol 2 | ours: model, faces (all scaled to 1600 px high)
    const D_ = "/mnt/project-files/videos/folklore-legend/erlking/design/", L = [`${D_}erlking-style-1-king.jpg`, `${D_}erlking-style-2-faces.jpg`, `${WORK}king-sol-fit-model.png`, `${WORK}king-sol-fit-faces.png`];
    execFileSync("python3", ["-I", "-c", `import sys\nfrom PIL import Image\nims=[Image.open(p).convert("RGB") for p in sys.argv[2:]]\nims=[i.resize((round(i.width*1600/i.height),1600)) for i in ims]\nW=sum(i.width for i in ims)+30*(len(ims)-1)\nc=Image.new("RGB",(W,1600),(20,16,40))\nx=0\nfor i in ims:\n  c.paste(i,(x,0)); x+=i.width+30\nc.save(sys.argv[1],quality=88)`, `${WORK}king-sol-fit-compare.jpg`, ...L]); console.log("rendered king-sol-fit-compare"); }
  if (only && only.startsWith("trace") && existsSync(`${WORK}trace-model${SUF}.png`)) {   // trace-model | Sol's sheet 1, both 1600 px high
    const L = [`${WORK}trace-model${SUF}.png`, "/mnt/project-files/videos/folklore-legend/erlking/design/erlking-style-1-king.jpg"];
    execFileSync("python3", ["-I", "-c", `import sys\nfrom PIL import Image\nims=[Image.open(p).convert("RGB") for p in sys.argv[2:]]\nims=[i.resize((round(i.width*1600/i.height),1600)) for i in ims]\nW=sum(i.width for i in ims)+30*(len(ims)-1)\nc=Image.new("RGB",(W,1600),(20,16,40))\nx=0\nfor i in ims:\n  c.paste(i,(x,0)); x+=i.width+30\nc.save(sys.argv[1])`, `${WORK}trace-compare${SUF}.png`, ...L]); console.log("rendered trace-compare" + SUF); }
  if (write) for (const S of SHEETS) { if (only && !S.file.includes(only)) continue; execFileSync("cp", [`${WORK}${S.file}${SUF}.jpg`, `/mnt/project-files/videos/folklore-legend/erlking/design/${S.file}${SUF}.jpg`]); console.log("wrote", S.file); }
}

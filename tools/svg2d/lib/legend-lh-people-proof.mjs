// Proof sheets of G1 (the girl of "Which one is your dog?", once and twice). node tools/svg2d/lib/legend-lh-people-proof.mjs [heads | refs | poses | close | strips | name,name ..] [outdir]      SHOTS = good starting values for every shot of the plan, copy them.
import { snap } from "../../../storyboards/series/legend/licked-hand/tools/snap.mjs";
import { readFileSync } from "node:fs";
import * as LH from "./legend-lh-look.mjs";
import * as LP from "./legend-lh-plan.mjs";
import * as PP from "./legend-lh-people.mjs";
import { girlHead, LH_EXPR } from "./folklore/cast/lh-heads.mjs";
const { M, E, INK } = LH, V = LP.VIEWS, W = (v, n = "girl") => V[v].who[n], bg = (c) => `<rect x="-200" y="-200" width="1480" height="2320" fill="${c}"/>`, box = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${INK}" stroke-width="6"/>`;
const start = (m, a, b) => { LH.resetIds(); PP.resetIds(); LH.mood(m, a, b); }, say = (n, p) => { for (const q of p.people ?? [p]) { const m = Object.entries(q.miss ?? {}).filter(([, v]) => v > 12); if (m.length) console.log(n, "MISS", JSON.stringify(m)); } return p; };
const ref = (f) => `<image href="data:image/jpeg;base64,${readFileSync(new URL(`../../../storyboards/series/legend/licked-hand/design/ref/${f}.jpg`, import.meta.url)).toString("base64")}" width="1080" height="1920"/>`;
export const LAMP = { from: [170, 560], col: E.lampPool, a: 0.35 }, FLOOR = { from: [900, 1600], col: E.lampPool, a: 0.45 }, FLOORL = { from: [420, 1640], col: E.lampPool, a: 0.45 };
export const SHOTS = {
  "1 lies"(t = 0.5, u = 0) { start("lamp"); const v = V.FLOOR, g = PP.person({ ...v.who.girl, t, pose: "lieEdge", expr: "smileAsleep", light: LAMP, hands: { right: { at: v.hand, u } } }); return bg(M.boardD) + box(-20, 850, 790, 280, M.sheet) + box(-20, 1130, 790, 70, M.rail) + g.svg; },
  "2 face"(t = 0.5, u = 1) { start("lamp"); const v = V.FACE; return bg(M.boardD) + box(-20, 1060, 1200, 1000, M.sheet) + PP.person({ ...v.who.girl, t, pose: "lieEdge", expr: { from: "smileAsleep", to: "stopped", u }, look: [0.8, -0.2], light: LAMP, hands: { right: { at: v.hand } } }).svg; },
  "3 over"(t = 0.5) { start("lamp"); return bg(M.hwall) + PP.person({ ...W("OVERDOOR"), t, pose: "behind" }).svg; },
  "4 whisper"(t = 0.5) { start("lamp"); const v = V.BEDSIDE, g = say("4", PP.person({ ...v.who.girl, headYaw: 48, t, pose: "sitUp", expr: "whisper", talk: 0.5, look: [0.8, 0], light: LAMP, lap: 1425 })); return bg(M.boardD) + g.front + g.hands + box(-20, 1440, 1120, 500, M.qblue); },
  "7 close"(t = 0.5, u = 0) { start("lamp"); return bg(M.board) + PP.person({ ...W("CLOSE"), t, expr: "fear", look: [Math.cos(u * 6), 0.3 * u], light: LAMP }).svg; },
  "10 wall"(t = 0.5) { start("lamp"); return bg(M.boardD) + PP.person({ ...W("BEDWIDE"), t, pose: "sitUp", knees: true, expr: "terror", shake: 0.6, look: [0.2, 0.9], light: LAMP }).svg; },
  "13 behind"(t = 0.5) { start("floor"); return bg(M.boardD) + PP.person({ ...W("TWODOGS"), t, pose: "behind" }).svg; },
  "16 lap"(t = 0.5) { start("floor"); const v = V.LAP, g = say("16", PP.person({ ...v.who.girl, t, pose: "sitEdge", seat: v.mattress, expr: "relief", pitch: 8, look: [0.5, 0.7], light: FLOOR, hands: { right: { at: v.hand, z: 0.8, pose: "flat", palm: "up", aim: [1, 0.15, 0.1] } } })); return bg(M.boardD) + box(-20, 1420, 330, 90, M.qblue) + g.svg; },
  "17 scream"(t = 0.5) { start("floor"); const v = V.SCREAM; return bg(M.boardD) + say("17", PP.person({ ...v.who.girl, t, pose: "sitUp", bow: 14, expr: "command", talk: 0.8, light: FLOOR, hands: { left: { at: v.hand, stretch: true, pose: "point", aim: [1, 0.1, 0.2] }, right: { at: [330, 1700], z: 0.4, pose: "fist" } } })).svg; },
  "19 door"(t = 0.5) { start("floor"); const v = V.DOORIN; return bg(M.boardD) + box(560, 330, 450, 1200, M.door) + say("19", PP.person({ ...v.who.girl, x: 760, t, pose: "stand", braid: "front", bow: 6, hands: { left: { at: v.key, z: -0.35, pose: "grip", aim: [-0.8, -0.3, -0.4], pole: [-0.5, 1, 0] }, right: { at: [955, 1000], z: -0.35, pose: "push", palm: "away", aim: [0.3, -1, -0.1], pole: [0.6, 1, 0] } } })).svg; },
  "19 turns"(t = 0.5) { start("floor"); return bg(M.boardD) + PP.person({ ...W("DOORIN", "girlTurn"), t, pose: "stand", expr: "relief", light: FLOORL }).svg; },
  "23 palm"(t = 0.5, u = 1) { start("shut"); const v = V.PALM; return bg(M.black) + box(-20, 740, 700, 230, M.sheetD) + PP.person({ ...v.who.girl, t, pose: "lieEdge", expr: "eyesShut", hands: { right: { palm: v.palm, k: v.palm[2], open: u } } }).svg; },
  "24 five"(t = 0.5, u = 1) { start("shut"); const v = V.FIVE; return bg(M.black) + PP.person({ ...v.who.girl, t, pose: "lieEdge", expr: "fear", look: [-0.3, 0.8], hands: { right: { palm: v.hers, k: v.hw, open: 1, held: u, ang: 88 } } }).svg; },
  "25 held"(t = 0.5) { start("shut"); const v = V.RISE, h = PP.heldHands({ x: v.hands[0], y: v.hands[1], k: 270, t, a: [250, 1100], b: [900, 900], sleeves: false, squeeze: 1 }), g = say("25", PP.person({ ...v.who.girl, t, pose: "sitUp", expr: "terror", shake: 1, light: FLOORL, hands: { right: { at: h.at.a, wrist: true, z: 0.9 } } })); return bg(M.boardD) + g.svg + h.hands; },
  "28 pulls"(t = 0.5, u = 1) { start("shut"); const v = V.DOORIN; const h = PP.heldHands({ x: 146, y: 1205, k: 230, t, a: [500, 1000], b: [-500, 1500], sleeves: false, squeeze: 1 }); return bg(M.boardD) + box(560, 330, 450, 1200, M.door) + say("28", PP.person({ ...v.who.girl28, x: 470, t, pose: "pull", u, toward: 1, expr: "effort", look: [0.8, 0.2], light: FLOORL, hands: { left: { at: [850, 1000], stretch: true, pose: "flat", aim: [1, 0.1, 0], palm: "down" }, right: { at: h.at.a, wrist: true, stretch: true } } })).svg + h.hands; },
  "29 key"(t = 0.5, u = 0.55) { start("shut"); const v = V.KEY; return bg(M.doorD) + `<circle cx="${v.key[0]}" cy="${v.key[1]}" r="46" fill="${M.brass}" stroke="${INK}" stroke-width="6"/>` + PP.person({ ...v.who.girl, x: 400, t, pose: "pull", toward: 1, expr: "effort", look: [0.7, 0.5], hands: { left: { key: v.key, k: v.key[2], u } } }).svg; },
  "30 two"(t = 0.5, u = 0) { start("open"); const p = say("30", PP.pair({ shot: 30, t, swing: u, floor: V.TWOGIRLS.floor, light: { from: [560, 1420], col: E.lampPool, a: 0.4 } })); return bg(M.boardD) + p.svg; },
  "30 at LP k"(t = 0.5, u = 0) { start("open"); return bg(M.boardD) + say("30k", PP.pair({ shot: 30, t, swing: u, light: { from: [560, 1420], col: E.lampPool, a: 0.4 } })).svg; },
  "32 sniff"(t = 0.5, u = 1) { start("open"); const v = V.SNIFF, one = (w, h, g) => say("32", PP.person({ ...w, owner: g > 0 ? "real" : "copy", t, pose: "lean", u, expr: "crying", look: [0.7 * g, 0.7], hands: { left: { at: h, z: 0.45, pose: "flat", palm: "up", aim: [g, 0.15, 0.1] } } })).svg; return bg(M.boardD) + one(v.who.left, v.handL, 1) + one(v.who.right, v.handR, -1); },
  "33 faces"(t = 0.5, u = 0) { start("open"); const v = V.TWOFACES, l = { light: { from: [540, 1700], col: E.lampPool, a: 0.35 } }; return bg(M.boardD) + PP.person({ ...v.who.right, ...l, owner: "copy", t, expr: "crying" }).svg + PP.person({ ...v.who.left, ...l, owner: "real", t, expr: { from: "crying", to: "clever", u }, tear: 1 }).svg; },
  "35 drops"(t = 0.5, u = 1) { start("open"); return bg(M.boardD) + say("35", PP.pair({ shot: 35, t, u, floor: V.TWOGIRLS.floor, light: { from: [560, 1420], col: E.lampPool, a: 0.4 } })).svg; },
  "36 cover"(t = 0.5, u = 1) { start("open"); return bg(M.boardD) + say("36", PP.pair({ shot: 36, t, right: { smile: u }, light: { from: [540, 1650], col: E.lampPool, a: 0.4 } })).svg; },
  "37 smile"(t = 0.5, u = 1) { start("open"); return bg(M.boardD) + PP.person({ ...W("SMILE", "copy"), owner: "copy", t, expr: "wideSmile", smile: u, light: { from: [540, 1900], col: E.lampPool, a: 0.4 } }).svg; },
  "38 eyes"(t = 0.5, u = 1) { start("open"); const w = W("EYES", "real"); return bg(M.boardD) + PP.person({ ...w, owner: "real", t, expr: "terror", tear: 1, look: [0.8 * u, 0], light: { from: [540, 1900], col: E.lampPool, a: 0.4 } }).svg + PP.coverMouth({ ...w, t }).svg; },
  "39 tongue"(t = 0.5, u = 1) { start("hall"); return bg(M.boardD) + say("39", PP.pair({ shot: 39, t, right: { tongue: u } })).svg; },
  "hangHand"(t = 0.5, u = 0) { start("lamp"); return bg(M.black) + PP.hangHand({ x: 540, y: 760, k: 1100, u, t }).svg; },
  "heldHands"(t = 0.5) { start("shut"); return bg(M.boardD) + PP.heldHands({ x: 540, y: 1000, k: 900, a: [-300, 600], b: [1400, 700], t }).svg; },
  "keyHand"(t = 0.5, u = 1) { start("shut"); return bg(M.doorD) + PP.keyHand({ x: 700, y: 900, k: 480, u, t }).svg; },
};
export const run = (n, ...a) => { const s = SHOTS[n]; if (!s) throw new Error(`no proof "${n}" (have ${Object.keys(SHOTS).join(", ")})`); return s(...a); };
if (process.argv[1]?.endsWith("legend-lh-people-proof.mjs")) {
  const what = process.argv[2] ?? "poses", dir = process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/licked-hand/sheets", S = (n, l, ...a) => { const svg = run(n, ...a); return { svg, label: l ?? n }; }, face = (e, y, o = {}) => { start("lamp"); return { label: `${e} ${y}`, svg: bg(M.board) + girlHead({ x: 540, y: 560, k: 760, yaw: y, expr: e, t: 0.6, ...o }).front }; };
  if (what === "heads") { const L = Object.keys(LH_EXPR).filter((e) => e !== "calm").flatMap((e) => [0, 40, 85].map((y) => face(e, y, e === "wideSmile" ? { smile: 1 } : {}))); L.push(face("wideSmile", 0, { smile: 0 }), face("wideSmile", 0, { smile: 0.35 }), face("wideSmile", 0, { smile: 0.7 }), face("calm", 130), face("calm", 155), face("calm", 180)); await snap(L, `${dir}/heads.jpg`, { w: 126, cols: 9, crop: [0, 40, 1080, 1180] }); }
  else if (what === "refs") {
    await snap([{ svg: ref("p1"), label: "p1" }, S("1 lies", "ours")], `${dir}/girl-vs-p1.jpg`, { w: 590, cols: 2, crop: [180, 480, 720, 1000] });
    await snap([{ svg: ref("p5"), label: "p5" }, S("30 two", "ours, soles on LP floor"), S("30 at LP k", "ours at LP k 220")], `${dir}/pair-vs-p5.jpg`, { w: 395, cols: 3, crop: [140, 560, 800, 1100] });
    await snap([{ svg: ref("p8"), label: "p8" }, S("36 cover", "ours")], `${dir}/smile-vs-p8.jpg`, { w: 590, cols: 2, crop: [60, 440, 1000, 1200] });
  } else if (what === "poses") await snap(Object.keys(SHOTS).filter((n) => /^\d/.test(n) && !n.includes("LP")).map((n) => S(n)), `${dir}/poses.jpg`, { w: 144, cols: 8 });
  else if (what === "close") await snap([S("hangHand"), S("hangHand", "licked", 0.55, 1), S("heldHands"), S("keyHand", "key .2", 0.5, 0.2), S("keyHand", "key .55", 0.5, 0.55), S("keyHand", "key 1"), S("23 palm", "23 open .3", 0.5, 0.3), S("23 palm"), S("24 five"), S("38 eyes")], `${dir}/closeups.jpg`, { w: 236, cols: 5 });
  else if (what === "strips") {
    await snap(Array.from({ length: 10 }, (_, i) => S("35 drops", `${i}`, i / 12, i / 9)), `${dir}/strip-haunches.jpg`, { w: 236, cols: 5, crop: [80, 560, 920, 1100] });
    await snap(Array.from({ length: 10 }, (_, i) => S("30 two", `${i}`, i / 12, Math.sin(i / 12 * 7))), `${dir}/strip-spin.jpg`, { w: 236, cols: 5, crop: [80, 560, 920, 1100] });
    await snap(Array.from({ length: 8 }, (_, i) => S("37 smile", `${(i / 7).toFixed(2)}`, i / 12, i / 7)), `${dir}/strip-smile.jpg`, { w: 296, cols: 4, crop: [100, 480, 920, 1000] });
  } else await snap(what.split(",").map((n) => S(n)), `${dir}/one.jpg`, { w: 380, cols: 3 });
}

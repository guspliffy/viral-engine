// Shared Proof Board for The Yule Cat (Built Once Rule):
// Proves Sól, Amma, capelet, knitting, stool, and Yule Cat motions/yaws across full transitions through
// limbgate.mjs and headcheck.mjs --fps 12 BEFORE slice waves start.
import * as LK from "../../../../tools/svg2d/lib/legend-yule-look.mjs";
import { makeSol, makeAmma, drawSol, drawAmma, drawCapelet, drawKnitting, drawWallClock, drawOilLamp, drawHearthStool, resetIds, actor } from "../../../../tools/svg2d/lib/legend-yule-cast.mjs";
import { drawBadstofa, ANCHORS } from "../../../../tools/svg2d/lib/legend-yule-sets.mjs";
import { drawYuleCatWindow, drawYuleCatStalk } from "../../../../tools/svg2d/lib/legend-yule-creature.mjs";
import { play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { turnTo } from "../../../../tools/svg2d/lib/folklore/stock/turn.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

export const W = 1080, H = 1920, FPS = 30, DUR = 8.0;
export const TIMELINE = [
  { id: "P01", at: 0.0, end: 2.0 }, // Sól stand + turn + clasped capelet + Amma stand
  { id: "P02", at: 2.0, end: 4.0 }, // Sól sitting on stool shrugging capelet + Yule Cat outside window
  { id: "P03", at: 4.0, end: 6.0 }, // Amma kneeling + clasped capelet + Sól bare + Yule Cat rearing
  { id: "P04", at: 6.0, end: 8.0 }, // Table recoil + Yule Cat lunging through mullions + Sól clasped
];

const sol = makeSol("sol");
const amma = makeAmma("amma");
const solA = actor(sol, { dir: 1 });
const ammaA = actor(amma, { dir: -1 });
const turnClip = turnTo(solA, { pose: solA.stand(1).at(0).pose, yaw: 35, x: 0 }, -35, { via: "front", dur: 1.6 });

export function draw(time) {
  LK.resetIds();
  resetIds();
  const t = Math.min(time, DUR - 1e-6);
  let inner = "";
  if (t < 2.0) {
    const u = t;
    const set = drawBadstofa("wideWindow", t, { windowState: "barred", tableState: "normal" });
    const fy = set.anchors.floorY;
    logSurface({ id: "floor", a: [0, fy], b: [1080, fy] });
    const stS = u < 1.6 ? turnClip.at(u) : turnClip.at(1.6);
    const stA = play(u, ammaA.stand(2.2));
    inner += set.back + set.mid;
    inner += drawWallClock(set.anchors.clockPos.x, set.anchors.clockPos.y, 0.9, { minutesBeforeMidnight: 2 });
    inner += drawOilLamp(set.anchors.lampPos.x, set.anchors.lampPos.y, 0.9, { swayDeg: Math.sin(t * 2) * 3 });
    inner += drawSol(sol, stS.pose, { x: 420 + stS.x * 115, y: fy, k: 115, yaw: stS.yaw, on: "floor" }, { capelet: "clasped" });
    inner += drawAmma(amma, stA.pose, { x: 700 + stA.x * 120, y: fy, k: 120, yaw: stA.yaw, on: "floor" }, { capelet: "none" });
    inner += set.front;
  } else if (t < 4.0) {
    const u = t - 2.0;
    const set = drawBadstofa("wideWindow", t, { windowState: "intact", tableState: "normal" });
    const fy = set.anchors.floorY;
    logSurface({ id: "floor", a: [0, fy], b: [1080, fy] });
    const stool = drawHearthStool(380, fy, 1.0);
    const stS = play(1.2 + u * 0.4, solA.sit(4.2));
    inner += set.behindWindow;
    inner += drawYuleCatWindow({ mode: "outside", x: 760, y: 840, scale: 1.0, t, reach: 0.65 });
    inner += set.interiorWall + set.windowFrame + set.floorLights + set.mid + stool.svg;
    inner += drawSol(sol, stS.pose, { x: 380, y: fy, k: 112, yaw: 35, on: "floor" }, { capelet: "shrug", capeletShrug: Math.min(1, u / 1.5) });
    inner += set.front;
  } else if (t < 6.0) {
    const u = t - 4.0;
    const set = drawBadstofa("interiorClimax", t, { windowState: "demolished", tableState: "ripped" });
    const fy = set.anchors.floorY;
    logSurface({ id: "floor", a: [0, fy], b: [1080, fy] });
    const stA = play(1.7 + u * 0.1, ammaA.kneel());
    const stS = play(u, solA.stand(2.4));
    inner += set.back + set.mid;
    inner += drawAmma(amma, stA.pose, { x: 300, y: fy, k: 115, yaw: 45, on: "floor" }, { capelet: "clasped" });
    logSurface({ id: "floorSol", a: [0, fy + 35], b: [1080, fy + 35] });
    inner += drawSol(sol, { ...stS.pose, expr: "fear" }, { x: 580, y: fy + 35, k: 110, yaw: -35, on: "floorSol" }, { capelet: "none", tear: true });
    inner += drawYuleCatStalk({ mode: "rear", x: 780, y: 1220, scale: 0.95, t, pawRaise: 0.85 });
    inner += drawKnitting(300, fy + 20, 0.7, { loops: 2, unravel: 0.8, flat: true });
    inner += set.front;
  } else {
    const u = t - 6.0;
    const set = drawBadstofa("tableRecoil", t, { windowState: "shattered", tableState: "normal" });
    const fy = set.anchors.floorY;
    logSurface({ id: "floor", a: [0, fy], b: [1080, fy] });
    const stS = play(u, solA.stand(2.4));
    inner += set.behindWindow;
    inner += set.interiorWall + set.windowFrame + set.floorLights + set.mid;
    inner += drawYuleCatWindow({ mode: "table", x: 360, y: 950, scale: 1.0, facing: 1, t });
    inner += drawSol(sol, { ...stS.pose, expr: "fear" }, { x: 720, y: fy, k: 120, yaw: -45, on: "floor" }, { capelet: "clasped" });
    inner += set.front;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LK.defs()}${inner}</svg>`;
}

export function probe() { return { shot: "P01", faces: [], props: [], caption: null, captionLine: null }; }

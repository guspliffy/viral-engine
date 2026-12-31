// Proof board of the new home's people of Pesta (P2): every pose of cast/pe-home.mjs for 1 s over its whole range, only for limbgate and headcheck.   node tools/svg2d/limbgate.mjs tools/svg2d/scenes/pe-home-proof.mjs
import * as PE from "../lib/legend-pe-look.mjs";
import * as HOME from "../lib/folklore/cast/pe-home.mjs";
const s = (u) => u * u * (3 - 2 * u), LIST = [
  ["mum", "combBehind", (u) => ({ u: s(PE.clamp(u * 2.2)), feather: s(PE.clamp(u * 2.4 - 1.1)), laugh: s(PE.clamp(u * 3 - 2)) })], ["mum", "untie", (u) => ({ u: s(u), stroke: u })], ["mum", "twoHands", (u) => ({ turn: (u - 0.1) / 0.75 })],
  ["mum", "takeBack", (u) => ({ u: s(PE.clamp(u * 1.8)), take: s(PE.clamp(u * 2.2 - 1.2)) })], ["mum", "sweepDoor", (u) => ({ turn: (u - 0.1) / 0.75 })], ["mum", "stand", () => ({})],
  ["dad", "liftHands", () => ({})], ["dad", "giveBundle", (u) => ({ brush: PE.clamp(u * 1.08), give: s(PE.clamp(u * 2 - 1)) })], ["dad", "tableSit", (u) => ({ spoon: s(u) })], ["gramps", "tableLaugh", (u) => ({ laugh: u })],
  ["boy", "reachTwig", (u) => ({ u: s(PE.clamp(u * 1.55)), miss: s(PE.clamp(u * 3 - 2)) })], ["boy", "clap", () => ({})], ["boy", "danglingFeet", () => ({})], ["tot", "tableEat", (u) => ({ spoon: s(u) })], ["tot", "clap", () => ({})], ["tot", "danglingFeet", () => ({})]];
export const W = 1080, H = 1920, FPS = 30, D = 1, TIMELINE = LIST.map(([w, p], i) => ({ id: `${w}-${p}`, at: i * D, t0: i * D, t1: (i + 1) * D, start: i * D, end: (i + 1) * D })), DUR = LIST.length * D;
export function draw(t) {
  PE.resetIds(); const i = Math.min(LIST.length - 1, Math.floor(t / D + 1e-6)), [who, p, f] = LIST[i], x = t - i * D, r = HOME[who](p, { t: x, ...f(PE.clamp(x / D)) });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920"><rect width="1080" height="1920" fill="#8f6238"/>${r.all}</svg>`;
}

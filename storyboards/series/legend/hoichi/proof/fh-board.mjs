// Hoichi proof board FH: every movement of the living (shots 5-22, 30-38) out of combo.mjs, for the gates and for strips.
//   node tools/svg2d/limbgate.mjs | headcheck.mjs storyboards/series/legend/hoichi/proof/fh-board.mjs
import { frame } from "./combo.mjs";
const R = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
export const MOVES = [
  ["play5", 2, "EVE.A", () => ({})], ["walk7", 2, "FOG", () => ({})], ["tune9", 1.5, "TUNE.A", () => ({})], ["press12", 1.5, "TUNE.B", () => ({})], ["alone14", 1, "ALONE.A", () => ({})], ["hush15", 1.6, "HUSH.A", (t) => ({ u: R(t, 0.1, 1.3) })], ["drag16", 1.5, "DRAG", () => ({})],
  ["print17", 1, "WRIST.B", (t) => ({ fade: R(t, 0, 1) })], ["paint18", 2.5, "PAINT", (t) => ({ write: 0.15 + 0.65 * R(t, 0, 2.5) })], ["tickle19", 1.2, "TICKLE.A", (t) => ({ u: R(t, 0.2, 0.7) })], ["cheek20", 2, "TICKLE.B", (t) => ({ v: R(t, 0.4, 1.8), wave: 0 })],
  ["called21", 1.5, "CALLED.A", (t) => ({ u: R(t, 0, 0.8) })], ["trot22", 1.2, "BACK.A", () => ({})], ["ear22", 1.4, "BACK.A", (t) => ({ ear: R(t, 0.1, 1.2) })], ["run22", 1, "BACK.B", () => ({})],
  ["morn30", 2, "MORN.A", (t) => ({ u: R(t, 0, 0.8), v: R(t, 0.5, 1.7) })], ["morn31", 3.4, "MORN.B", (t) => ({ turn: -24 * R(t, 0.6, 1) + 50 * R(t, 1.7, 2.2) - 26 * R(t, 2.6, 3), eu: R(t, 0.6, 3), hand: R(t, 2.5, 3.2) })],
  ["pour32", 1.6, "POUR.A", (t) => ({ flinch: R(t, 0.05, 0.25) })], ["print32", 1, "POUR.B", (t) => ({ print: R(t, 0, 0.8) })], ["awake33", 1.2, "AWAKE", (t) => ({ u: R(t, 0.1, 1.1) })],
  ["beg36", 2, "BEG.A", (t) => ({ tug: 0.8, wash: R(t, 0, 2) })], ["stroke37", 1.6, "BEG.B", (t) => ({ stroke: R(t, 0, 1.6) })], ["off37", 1.8, "BEG.B", (t) => ({ stroke: 1, off: R(t, 0, 1.8) })], ["taken38", 2, "TAKEN", (t) => ({ laid: R(t, 0, 1), close: 0.8 * R(t, 1, 1.9) })],
];
let at = 0; export const TIMELINE = MOVES.map(([id, d]) => { const q = { id, at, t0: at, start: at, end: at + d, t1: at + d, dur: d }; at += d; return q; }), DURATION = at;
export const draw = (time) => { const i = Math.max(0, TIMELINE.findIndex((q) => time < q.end - 1e-9)), t = time - TIMELINE[i].at; return frame(MOVES[i][2], t, MOVES[i][3](t)); };

import * as K2 from "../../../../../tools/svg2d/lib/legend-c2-kit.mjs";
import * as PP from "../../../../../tools/svg2d/lib/legend-cu-people.mjs";
const fig = (o, a) => { const F = K2.inside({ x: 640, y: 800, k: 400, t: .4, ...o }); return F.all + (a ? a(F) : ""); };
export const LIST = [
  ["A shut", () => fig({ yaw: -18, roll: -5, pitch: 7 })],
  ["A talk slip", () => fig({ yaw: -34, pitch: 8, roll: -8, talk: .8, slip: 1 })],
  ["arm", () => fig({ yaw: -26, crack: 1, pitch: 6 }, (F) => K2.arm({ from: F.at.shoulderL, to: [150, 1420], bend: 1, k: 400, sleeve: { u: 1.15 }, hand: { ang: 170, side: 1, open: 1 } }).svg)],
  ["split .3", () => fig({ yaw: 0, split: .28, open: .4 })],
  ["split 0", () => fig({ yaw: 0, split: 0, open: .8 }, (F) => K2.arm({ from: F.at.shoulderL, to: [560, 1500], bend: 1, k: 400, l1: 420, l2: 420, hand: { ang: -30, open: .3 } }).svg + K2.arm({ from: F.at.shoulderR, to: [760, 1500], bend: -1, k: 400, l1: 420, l2: 420, kind: "bark", hand: { ang: 210, side: -1, open: .3 } }).svg)],
  ["split -.7", () => fig({ yaw: 0, split: -.75, open: 1 })],
  ["vine", () => K2.table() + K2.vine({ pts: [[120, 700], [400, 560], [700, 760], [960, 600]], w: 30, knots: [[.1, 0], [.3, 0, 1], [.5, .5], [.7, 0], [.9, .9]] }) + K2.cup(500, 1600, 1.6) + K2.vine({ pts: [[100, 1200], [400, 1100], [700, 1260], [960, 1100]], w: 15, knots: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => [i / 10, 0, i === 6]) })],
  ["hands", () => [0, .5, 1].map((o, i) => K2.hand({ x: 200, y: 400 + i * 400, S: 330, ang: 0, open: o }).svg + K2.hand({ x: 640, y: 400 + i * 400, S: 330, ang: 0, open: o, n: i === 2 ? 5 : 4, sk: K2.BARK(), claw: .6 }).svg).join("")],
];

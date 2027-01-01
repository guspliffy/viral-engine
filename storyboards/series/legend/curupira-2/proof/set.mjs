import * as K2 from "../../../../../tools/svg2d/lib/legend-c2-kit.mjs"; import * as S from "../../../../../tools/svg2d/lib/legend-c2-set.mjs"; import * as PP from "../../../../../tools/svg2d/lib/legend-cu-people.mjs"; import { trail } from "../../../../../tools/svg2d/lib/legend-cu-prints.mjs";
const t = .4;
export const LIST = [
  ["win open", () => { const R = S.win({ t, eyes: [190, 760, 9, 1] }), F = K2.inside({ x: 715, y: 800, k: 400, t, yaw: -16, roll: -7, pitch: 7 }), N = PP.person("nina", { x: 350, y: 1200, k: 250, yaw: -30, headYaw: -78, t, legs: false, expr: "wait", hands: { L: { at: [300, 1530], z: .9, pose: "hold", aim: [.6, -.2, .5] }, R: { at: [400, 1530], z: .9, pose: "hold", aim: [-.6, -.2, .5] } } }); return R.back + F.all + N.front + K2.table({ t }) + K2.cup(350, 1590, 1.15) + N.hands + S.candle(150, 1560, 1.5, t) + R.light; }],
  ["win half", () => S.win({ t, shut: .5 }).back], ["win shut", () => S.win({ t, shut: 1, crack: 1 }).back],
  ["door", () => { const R = S.door({ t }), N = PP.person("nina", { x: 330, y: 880, k: 140, yaw: 10, t, expr: "wait" }), F = K2.inside({ x: 760, y: 830, k: 390, t, yaw: -20, roll: -3, pitch: 6 }); return R.back + N.svg + F.all + K2.table({ t, y0: 1540, y1: 1720, y2: 1790 }) + S.candle(150, 1610, 1.4, t) + R.light; }],
  ["low", () => S.low({ t }).back + S.underTable()], ["floor", () => { const R = S.floor({ t }), T = trail("it", [[-.15, 3.2], [-.1, 2.4], [.15, 1.4], [.45, .4]], { cam: R.cam, t, step: .55, len: .5, off: .14 }); return R.back + T.svg; }],
  ["shutter", () => S.shutter({ t, shut: .35, eyes: [470, 980, 16, 1] }).back], ["shutter shut", () => S.shutter({ t, shut: 1, crack: .2, collar: 1 }).back], ["doorway", () => S.doorway({ t }).back, "night"], ["gate", () => S.gate().svg, "night"],
];

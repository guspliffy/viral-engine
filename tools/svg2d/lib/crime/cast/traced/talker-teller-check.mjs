// Limb checks for the Talker's and Teller's ACTION KEYS + WALK PHASES (a board in the format armcheck / legcheck read: TIMELINE + draw(t)): one shot per key, the 8 walk phases (two
// steps through walkPose + armSwing, at their own `at`), and a few arm adjustments the rigs allow (give / take / stair / umbrella arm moves), each drawn at its own scale.
//   node tools/svg2d/armcheck.mjs tools/svg2d/lib/crime/cast/traced/talker-teller-check.mjs --lib tools/svg2d/lib/crime/cast/traced/talker.mjs
//   node tools/svg2d/legcheck.mjs tools/svg2d/lib/crime/cast/traced/talker-teller-check.mjs --lib tools/svg2d/lib/crime/cast/traced/talker.mjs
//   (run from the repo root; handcheck / contactcheck judge props + hands of kit rigs and have nothing to read on a traced actor)
import { drawTalker, walkPose as walkT, armSwing as swingT } from "./talker.mjs";
import { drawTeller, walkPose as walkL, armSwing as swingL } from "./teller.mjs";
const W = { talker: [drawTalker, walkT, swingT], teller: [drawTeller, walkL, swingL] };
const KEYS = [];
for (const who of ["talker", "teller"]) {
  const keys = who === "talker" ? ["kneel", "desk", "carry", "give", "walk", "sit", "gesture", "tq"] : ["stair", "kneel", "umbrella", "desk", "carry", "take", "walk", "sit", "gesture", "tq"];
  for (const k of keys) KEYS.push({ who, id: `${who}-${k}`, view: k, pose: {} });
  for (let i = 0; i < 8; i++) KEYS.push({ who, id: `${who}-walk-ph${i}`, walkT: i / 4 });
}
// arm adjustments the rigs allow
KEYS.push({ who: "talker", id: "talker-give-armF+12", view: "give", pose: { armF: 12, foreF: 6 } }, { who: "talker", id: "talker-give-armF-12", view: "give", pose: { armF: -12, foreF: -6 } },
  { who: "teller", id: "teller-take-armN+10", view: "take", pose: { armN: 10, foreN: 5 } }, { who: "teller", id: "teller-take-armN-10", view: "take", pose: { armN: -10, foreN: -5 } },
  { who: "teller", id: "teller-stair-armN+12", view: "stair", pose: { armN: 12, foreN: 6 } }, { who: "teller", id: "teller-umbrella-armN-12", view: "umbrella", pose: { armN: -12, foreN: -6 } },
  { who: "talker", id: "talker-walk-swing-end", walkT: 2.7, swing: true }, { who: "teller", id: "teller-walk-swing-end", walkT: 2.7, swing: true });
export const TIMELINE = KEYS.map((k, i) => ({ id: k.id, at: i, end: i + 0.95 }));
export function draw(t) {
  const i = Math.min(KEYS.length - 1, Math.floor(t)), k = KEYS[i], [d, walk, swing] = W[k.who];
  let view = k.view, pose = { ground: true, ...k.pose };
  if (k.walkT !== undefined) { const w = walk(k.walkT); view = "walk1"; pose = { ground: true, ...w, ...swing(k.walkT) }; }
  return d({ view, x: 300 - (pose.at?.[0] ?? 0) * 0, y: 560, H: 60, pose, id: "k" + i });
}

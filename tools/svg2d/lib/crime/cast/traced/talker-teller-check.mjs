// Limb checks for the Talker's and Teller's ACTION KEYS + WALK PHASES (a board in the format armcheck / legcheck read: TIMELINE + draw(t)): one shot per key, the 8 walk phases (two
// steps through walkPose + armSwing, at their own `at`), and a few arm adjustments the rigs allow (give / take / stair / umbrella arm moves), each drawn at its own scale.
//   node tools/svg2d/armcheck.mjs tools/svg2d/lib/crime/cast/traced/talker-teller-check.mjs --lib tools/svg2d/lib/crime/cast/traced/talker.mjs
//   node tools/svg2d/legcheck.mjs tools/svg2d/lib/crime/cast/traced/talker-teller-check.mjs --lib tools/svg2d/lib/crime/cast/traced/talker.mjs
//   (run from the repo root; handcheck / contactcheck judge props + hands of kit rigs and have nothing to read on a traced actor)
import { drawTalker, walkPose as walkT, armSwing as swingT, carryWalkPose } from "./talker.mjs";
import { drawTeller, walkPose as walkL, armSwing as swingL, umbrellaWalkPose } from "./teller.mjs";
// Triage of the round-2 views (carry1..4, umbrella1..4; 9 Dec 2026): armcheck ARM_SHORT on talker-carry1..4 (1.4-1.7 hh) = both elbows bent under the box, the shoulder-wrist line is short by design (panel arms are 1.3-1.9 H);
// teller-umbrella armF (1.4-1.7 hh, ARM_RATIO 0.73 / 1.43 on umbrella3 / 4) = the holding arm is mostly hidden behind the vest, elbow set by eye; umbrella4 armN 1.65 = the swinging arm, panel length. legcheck: clean on the new views.
const W = { talker: [drawTalker, walkT, swingT], teller: [drawTeller, walkL, swingL] };
const KEYS = [];
for (const who of ["talker", "teller"]) {
  const keys = who === "talker" ? ["kneel", "desk", "carry", "give", "walk", "sit", "gesture", "tq"] : ["stair", "kneel", "umbrella", "desk", "carry", "take", "walk", "sit", "gesture", "tq"];
  for (const k of keys) KEYS.push({ who, id: `${who}-${k}`, view: k, pose: {} });
  for (let i = 0; i < 8; i++) KEYS.push({ who, id: `${who}-walk-ph${i}`, walkT: i / 4 });
  // round 2 cycles: the 4 drawings of the box carry (Talker) / the umbrella walk (Teller), each once and as the 8 phases of two steps (the held prop's arm stays at 0)
  const cyc = who === "talker" ? ["carry", carryWalkPose] : ["umbrella", umbrellaWalkPose];
  for (let i = 1; i <= 4; i++) KEYS.push({ who, id: `${who}-${cyc[0]}${i}`, view: cyc[0] + i, pose: {} });
  for (let i = 0; i < 8; i++) KEYS.push({ who, id: `${who}-${cyc[0]}-ph${i}`, cycT: i / 4, cyc: cyc[1] });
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
  if (k.cycT !== undefined) { const w = k.cyc(k.cycT); view = w.view; pose = { ground: true, ...w }; }
  if (k.walkT !== undefined) { const w = walk(k.walkT); view = "walk1"; pose = { ground: true, ...w, ...swing(k.walkT) }; }
  return d({ view, x: 300 - (pose.at?.[0] ?? 0) * 0, y: 560, H: 60, pose, id: "k" + i });
}

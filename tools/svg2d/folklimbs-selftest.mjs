// Selftest for lib/folklimbs.mjs (4 Dec 2026, base step 2a): the shared folklore limbs give NO arm, hand or leg finding across
// the poses a folklore video uses, at every yaw, for every proportion set; and the guards hold when a pose asks for a glitch.
//   node tools/svg2d/folklimbs-selftest.mjs [--verbose]     -> "folklimbs-selftest: N poses x yaws, 0 findings" or the findings (exit 1)
import { folkFigure, solveBeast, CREATURES } from "./lib/folklimbs.mjs";
import { judge as armJudge } from "./armcheck.mjs";
import { judge as legJudge, pairJudge } from "./legcheck.mjs";
import { judge as handJudge, handPx, armPx } from "./handcheck.mjs";

const verbose = process.argv.includes("--verbose");
// the poses (kit pose + FK legs + hand targets), named after the folklore shots they stand for
const POSES = {
  stand: {},
  walkStep: { feet: { L: { ball: [0.3, 0, 0.55], planted: true }, R: { ball: [-0.3, 0.12, -0.45], pitch: 25, planted: false } } },
  reachUp: { hands: { R: { at: [-0.6, 7.6, 0.9], pose: "open" } } },
  reachOut: { hands: { L: { at: [1.4, 5.2, 1.8], pose: "grip" }, R: { at: [-0.4, 4.0, 1.2], pose: "open" } } },
  handToFace: { hands: { R: { at: [-0.25, 6.3, 0.6], pose: "palm", touch: { id: "self" } } } },
  armsCrossed: { hands: { L: { at: [-0.3, 5.0, 0.7], pose: "grip", holds: "arm" }, R: { at: [0.3, 4.9, 0.75], pose: "grip", holds: "arm" } } },
  askElbowUp: { hands: { R: { at: [-0.9, 3.6, 0.8], elbow: [-1, 9, 0] } } },          // a pole over the shoulder: the guard moves it down
  sit: { root: [0, 1.95, 0], legs: { L: { hip: 90, knee: 90 }, R: { hip: 88, knee: 85 } } },
  kick: { root: [0, 1.95, 0], pitch: -20, legs: { L: { hip: 70, knee: 10 }, R: { hip: 110, knee: 120 } } },
  askKneeBack: { root: [0, 1.95, 0], legs: { L: { hip: 60, knee: -40 }, R: { hip: 60, knee: 30, foot: -80 } } },   // the clamps hold
  curled: { root: [0, 1.0, 0], pitch: 80, legs: { L: { hip: 120, knee: 140 }, R: { hip: 110, knee: 130 } }, hands: { R: { at: [-1.3, 2.0, 2.5] } } },
  crouch: { root: [0, 2.3, -0.2], bend: 30, feet: { L: { ball: [0.35, 0, 0.6] }, R: { ball: [-0.35, 0, 0.45] } }, hands: { L: { at: [0.6, 0.6, 1.5], pose: "palm" } } },
};
const SETS = ["slim", "slimWoman", "slimChild", "elder", CREATURES.imp, CREATURES.tall, CREATURES.hag];
const YAWS = [0, 30, 60, 90, 135, 180, 225, 270, 315];
// poses that are allowed one specific finding (said here, with the reason), so the test stays strict for the rest
const OK = { "handToFace|HAND_IN_FACE": "the hand touches the own face on purpose", "handToFace|CROSS": "the hand crosses to the face on purpose" };

let n = 0; const bad = [];
for (const [pi, prop] of SETS.entries()) for (const [name, pose] of Object.entries(POSES)) for (const yaw of YAWS) {
  globalThis.__ARMLOG = []; globalThis.__LEGLOG = []; globalThis.__HANDLOG = [];
  const F = folkFigure({ owner: `f${pi}`, prop }), R = F.solve(pose, { x: 540, y: 1600, k: 90, yaw });
  const arms = globalThis.__ARMLOG, legs = globalThis.__LEGLOG, hands = globalThis.__HANDLOG;
  globalThis.__ARMLOG = globalThis.__LEGLOG = globalThis.__HANDLOG = null; n++;
  const found = [...arms.flatMap(armJudge), ...legs.flatMap(legJudge), ...pairJudge(legs), ...hands.flatMap((h) => handJudge(handPx(h), arms.map(armPx), [], 1080, 1920))];
  for (const f of found) if (!OK[`${name}|${f.kind}`]) bad.push(`${typeof prop === "string" ? prop : "creature" + pi} ${name} yaw ${yaw}: ${f.kind} ${f.text}`);
  if (R.parts.some((p) => p.outline.some((q) => !Number.isFinite(q[0]) || !Number.isFinite(q[1])))) bad.push(`${name} yaw ${yaw}: NaN in an outline`);
}
// the quadrupeds: standing and walking, all yaws
for (const set of ["dog", "cat", "goat"]) for (const yaw of YAWS) for (const g of [null, { t: 0.3 }, { t: 0.8 }]) {
  globalThis.__LEGLOG = []; solveBeast(set, { gait: g }, { x: 540, y: 1600, k: 90, yaw }, set); const legs = globalThis.__LEGLOG; globalThis.__LEGLOG = null; n++;
  for (const f of legs.flatMap(legJudge)) bad.push(`${set} yaw ${yaw} gait ${g?.t ?? "-"}: ${f.kind} ${f.text}`);
}
if (verbose || bad.length) for (const b of bad.slice(0, verbose ? 1e9 : 60)) console.log(b);
console.log(`folklimbs-selftest: ${n} pose x yaw x set samples, ${bad.length} findings`);
process.exit(bad.length ? 1 : 0);

// Limb checks for the crime bases' ACTION KEYS (a board in the format armcheck / legcheck read: TIMELINE + draw(t)): one shot per key of the lean and
// the compact (every Codex-panel key + the four walk phases through walkPose + the sheet's tq as the reference), each drawn at its own scale.
//   node tools/svg2d/armcheck.mjs  tools/svg2d/lib/crime/cast/traced/bases-check.mjs --lib tools/svg2d/lib/crime/cast/traced/lean.mjs
//   node tools/svg2d/legcheck.mjs  tools/svg2d/lib/crime/cast/traced/bases-check.mjs --lib tools/svg2d/lib/crime/cast/traced/lean.mjs
//   (run from the repo root; handcheck / contactcheck judge props + hands of kit rigs and have nothing to read on a traced actor)
import { drawLean, walkPose as walkL } from "./lean.mjs";
import { drawCompact, walkPose as walkC } from "./compact.mjs";
const KEYS = [
  ["lean", "tq"], ["lean", "stair"], ["lean", "umbrella"], ["lean", "carry"], ["lean", "give"],
  ["lean", "walk1"], ["lean", "walk2"], ["lean", "walk3"], ["lean", "walk4"],
  ["compact", "tq"], ["compact", "kneel"], ["compact", "desk"], ["compact", "take"],
  ["compact", "walk1"], ["compact", "walk2"], ["compact", "walk3"], ["compact", "walk4"],
  // the supported rig poses (bases-proof.mjs POSES): arm raised, hand to chest, reach, arm out, from behind
  ["lean", "tq", { armN: -50, foreN: -75 }], ["lean", "front", { armN: 0, foreN: 125, head: -4 }], ["lean", "profile", { armN: 38, foreN: 42, torso: 3 }],
  ["lean", "front", { armF: 40, foreF: -20, head: -6 }], ["lean", "back", { armF: 85, foreF: 65 }],
  ["compact", "tq", { armN: -50, foreN: -75 }], ["compact", "front", { armN: 0, foreN: 125, head: -4 }], ["compact", "tq", { armN: 42, foreN: 38, torso: 3 }],
  ["compact", "front", { armF: 40, foreF: -20, head: -6 }], ["compact", "back", { armF: 85, foreF: 65 }],
];
export const TIMELINE = KEYS.map((_, i) => ({ id: `${KEYS[i][0]}-${KEYS[i][1]}${KEYS[i][2] ? "-pose" + i : ""}`, at: i, end: i + 0.95 }));
export function draw(t) {
  const i = Math.min(KEYS.length - 1, Math.floor(t)), [who, view, rig = {}] = KEYS[i];
  const d = who === "lean" ? drawLean : drawCompact, pose = { ground: true, ...(view.startsWith("walk") ? { view } : {}), ...rig };
  return d({ view: view.startsWith("walk") ? "walk1" : view, x: 300, y: 560, H: 60, pose, id: "k" + i });
}

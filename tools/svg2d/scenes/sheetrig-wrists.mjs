// Wrist bend of every hand of every base pose (the angle handcheck judges: forearm elbow -> wrist against wrist -> hand tip), lean or compact.
//   node tools/svg2d/scenes/sheetrig-wrists.mjs [lean|compact]
import { loadSheet, poseSheet } from "../lib/kit/sheetrig.mjs";
import { walk } from "../lib/kit/moves.mjs";
import { POSE_NAMES, poseOf } from "./sheetrig-lean-poses-lib.mjs";
const fig = process.argv[2] ?? "lean", sheet = loadSheet(`tools/svg2d/lib/crime/cast/sheets/${fig}.json`), K = sheet.views.front.landmarks.hh4;
const ang = (a, b) => Math.abs(((Math.atan2(b[1], b[0]) - Math.atan2(a[1], a[0])) * 180 / Math.PI + 540) % 360 - 180);
for (const name of POSE_NAMES) {
  const p = poseOf(name, sheet, walk); const SH = { deskRest: ["LR", [0, 0, 1]], kneelReach: ["R", [0, 0, 1]], carryBox: ["LR", [1, 0, 0]], handoffGive: ["R", [0, 0, 1]], handoffTake: ["L", [0, 0, 1]] }[name]; if (SH) for (const S of SH[0]) p.hands[S].shaft = SH[1];
  for (const S of ["L", "R"]) { const h = p.hands[S]; if (!h?.hand) continue;
    const ps = poseSheet(sheet, p, { x: 0, y: 0, k: K, yaw: p.extra.yaw }), H = ps.hands[S], w = ps.kit.Ppx["wrist" + S], e = ps.kit.Ppx["elbow" + S];
    console.log(name.padEnd(13), S, h.hand.padEnd(10), "bend", ang([w[0] - e[0], w[1] - e[1]], [H.tip[0] - w[0], H.tip[1] - w[1]]).toFixed(0), "deg");
  }
}

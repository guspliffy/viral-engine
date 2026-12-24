// Only in the mirror, scenes A (shots 1-17c): the numbers of the finished frames. node <this> -> per shot: biggest svg KB over the shot (start, 5 steps, end), NaN check, same input = same frame. Pictures: tools/svg2d/film.mjs on board.mjs.
import { readFileSync } from "node:fs";
import * as B from "../board.mjs";
const T = JSON.parse(readFileSync(new URL("../timing.json", import.meta.url), "utf8")).shots.filter((s) => parseInt(s.shot) <= 17); let bad = 0;
for (const s of T) { let mx = 0, at = 0; for (let i = 0; i <= 6; i++) { const t = s.t0 + 0.01 + (s.t1 - s.t0 - 0.03) * i / 6, g = B.draw(t), kb = Math.round(g.length / 1024); if (kb > mx) { mx = kb; at = t; } if (/NaN|undefined/.test(g)) { bad++; console.log(s.shot, t.toFixed(2), "NaN / undefined in the svg"); } if (i === 3 && g !== B.draw(t)) { bad++; console.log(s.shot, "not deterministic"); } } if (mx > 700) bad++; console.log(s.shot.padEnd(4), String(mx).padStart(4) + " KB at " + at.toFixed(2), mx > 700 ? "OVER 700" : ""); }
console.log(bad ? `${bad} problem(s)` : "scene A numbers: OK"); process.exitCode = bad ? 1 : 0;
// LIMB TRIAGE of shots 1-17c, each looked at enlarged (limbgate --look, 23 Dec 2026): copy these lines into CLIP/board.limb-warns.txt for the render gate.
//   intended S01 WRIST_BEND lady.*  her root hands hang over the lower edge of the glass, wood, no human wrist
//   intended S02 WRIST_BEND lady.*  the same root hands on the glass
//   intended S03 WRIST_BEND lady.*  the same, 30 px high in the far mirror
//   intended S04a * lady.*  root arms cut by the mirror, hands on its lower edge
//   intended S04b * lady.*  root arms cut by the mirror, hands on its lower edge
//   intended S07 * lady.*  root arms cut by the mirror, hands on its lower edge
//   intended S09 * lady.*  look 1 root arms to the glass, look 2 fingers over his headrest
//   intended S11 * lady.*  root arms cut by the mirror until the towel covers it
//   intended S04a HAND_EDGE driver.*  his own hands on the wheel, forearms leave the picture below (his view)
//   intended S07 HAND_EDGE driver.*  his own hands on the wheel, forearms leave the picture below (his view)
//   intended S11 ARM_RATIO driver.*  forearm points at the camera, hand on the wheel or up to the mirror
//   intended S12 ARM_RATIO driver.*  forearm points at the camera, hands on the wheel
//   intended S11 ARM_POP driver.R  the throw: hand flings the towel up in 0.3 s
//   intended S11 HAND_POP driver.R  the throw: hand flings the towel up in 0.3 s
//   intended S13 * girl.*  she sits, forearms toward the camera, hand on the blanket
//   intended S14a * girl.*  she sits, forearms toward the camera, hand on the blanket
//   intended S15a * girl.*  waving, other hand on the blanket
//   intended S15c * girl.*  waving, other hand on the blanket
//   intended S17a * girl.*  hand sinks into her lap; the small picture with his head is a layer over her
//   intended S17c * girl.*  hand half up when the call freezes
//   intended S01 ARM_RATIO *  her root arms are cut by the glass; his forearms point at the camera, hands on the wheel
//   intended S02 ARM_RATIO lady.*  root arms cut by the glass
//   intended S03 ARM_RATIO lady.*  root arms cut by the glass
// headcheck: NECK_POP S13 girl 38.70-38.79 intended: the ringing picture becomes the call, a screen change.

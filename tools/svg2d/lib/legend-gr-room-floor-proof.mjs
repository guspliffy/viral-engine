// Proof board for Job B (living-room carpet): mounts legend-gr-room-floor.mjs into s3 room
// without modifying legend-gr-room.mjs. Pure module: draws nothing on import.
import * as GR from "./legend-gr-look.mjs";
import { room } from "./legend-gr-room.mjs";
import { rustCarpet } from "./legend-gr-room-floor.mjs";

export const W = 1536;
export const H = 1024;

export const DUR = 4.5;
export const DURATION = 4.5;
export const TIMELINE = [
  [0, 1.5, (u) => draw(u * 1.5)],
  [1.5, 3.0, (u) => draw(1.5 + u * 1.5)],
  [3.0, 4.5, (u) => draw(3.0 + u * 1.5)],
];

const S3_POLY = [[-360, 718], [510, 621], [852, 622], [1395, 598], [1920, 625], [1920, 2520], [-360, 2520]];

export function roomWithFloor({ t = 0.25, tvGlow = 1.0, freeze = false, viewBox = [0, 0, W, H] } = {}) {
  GR.resetIds();
  GR.mood("tv");
  const R = room("s3", { t, tvGlow, freeze });
  // Replace only the old rustCarpet block (ends at first </g> inside R.floor, before S.table)
  const cut = R.floor.indexOf("</g>");
  const tableOnly = cut >= 0 ? R.floor.slice(cut + 4) : "";
  const newFloor = rustCarpet(S3_POLY, {
    tvFrom: [1345, 585],
    lightBox: [515, 650, 1360, 1005],
    scale: 1,
    tvGlow,
    dense: 1.15,
    seed: 101,
    t,
  });
  const [vx, vy, vw, vh] = viewBox;
  // Room without the three whole-picture haze layers (R.light omitted per TASK-ROOM-2)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}" width="${vw}" height="${vh}">`
    + GR.defs()
    + R.hall + R.wall + newFloor + tableOnly + R.mid + R.front
    + `</svg>`;
}

export function draw(t = 0) {
  if (t < 1.5) return roomWithFloor({ t: 0.25 + t * 0.2, tvGlow: 1.0 });
  if (t < 3.0) return roomWithFloor({ t: 1.9 + (t - 1.5) * 0.3, tvGlow: 0.48 });
  return roomWithFloor({ t: 0.35 + (t - 3.0) * 0.4, tvGlow: 0.94 });
}

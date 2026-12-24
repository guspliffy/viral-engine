// Shots in the first 10 s of the posted film that stand longer than 2.5 s, from the board's cut times alone, so farm.mjs can
// say it BEFORE the render. Same limits as openingcheck.py, which still reads the finished film (it also sees cuts inside a shot).
import { POSTED_SPEED } from "./posted-speed.mjs";
export function longHolds(starts, dur, { speed = POSTED_SPEED, window = 10, max = 2.5 } = {}) {
  const S = [...new Set(starts)].sort((a, b) => a - b);
  return S.map((at, i) => ({ at: at / speed, s: ((S[i + 1] ?? dur) - at) / speed })).filter((h) => h.at < window && h.s > max + 1e-6);
}

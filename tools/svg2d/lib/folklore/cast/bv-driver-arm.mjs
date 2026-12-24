import * as BV from "../../legend-bv-look.mjs";
import { brush } from "./bv-driver-kit.mjs";
export function arm({ from, elbow = null, wrist, w = 60 } = {}) { const p = [from, elbow || [(from[0] + wrist[0]) / 2, (from[1] + wrist[1]) / 2], wrist]; return { back: "", front: brush(p, w, w * 0.8, BV.M.wax), at: { wrist, elbow, cuff: from, ang: 90, free: wrist } }; }

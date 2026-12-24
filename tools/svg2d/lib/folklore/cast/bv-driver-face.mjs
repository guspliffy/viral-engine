import * as BV from "../../legend-bv-look.mjs";
import { fill } from "./bv-driver-kit.mjs";
export function face({ x = 380, top = 690, bottom = 1235, w = 215 } = {}) { return fill([[x - w / 2, top], [x + w / 2, top], [x + w * 0.3, bottom], [x - w * 0.3, bottom]], BV.M.wax); }
export function chin({ x = 360, y = 860, k = 700 } = {}) { return fill([[x - k * 0.14, y - k / 2], [x + k * 0.14, y - k / 2], [x + k * 0.12, y + k / 2], [x - k * 0.12, y + k / 2]], BV.M.wax); }

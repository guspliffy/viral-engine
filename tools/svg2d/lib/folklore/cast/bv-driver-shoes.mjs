import * as BV from "../../legend-bv-look.mjs";
import { fill, inkP, sp } from "./bv-driver-kit.mjs";
export function shoes({ view = "front", L = 400, R = 640, y = 1225, w = 120, step = [1, 1], snow = 1, top = null } = {}) { return [L, R].map((x) => fill([[x - w / 2, y], [x - w / 2, y - w], [x + w / 2, y - w], [x + w / 2, y]], BV.M.shoe)).join(""); }
export function print({ x = 0, y = 0, len = 120, ang = 90, side = 1, squash = 0.5, a = 1 } = {}) { return `<ellipse cx="${x}" cy="${y}" rx="${len * 0.1}" ry="${len / 2 * squash}" fill="${BV.M.snowD}"/>`; }

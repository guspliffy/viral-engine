import * as BV from "../../legend-bv-look.mjs";
import { brush } from "./bv-driver-kit.mjs";
export function hand({ x = 540, y = 960, L = 250, ang = 90 } = {}) { const a = ang * Math.PI / 180, s = [-0.12, -0.04, 0.04, 0.12].map((q) => brush([[x, y], [x + Math.cos(a + q) * L * 0.5, y + Math.sin(a + q) * L * 0.5], [x + Math.cos(a + q) * L, y + Math.sin(a + q) * L]], L * 0.1, L * 0.05, BV.M.wax)).join(""); return { back: "", front: s, at: { wrist: [x, y], palm: [x, y], tips: [], ang } }; }
export const shadowHand = (o) => hand(o).front;

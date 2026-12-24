import * as LB from "../../legend-lb-look.mjs"; import { path, solid, fill, lerp, clamp, f1 } from "./lb-wolf-ink.mjs"; const { M, E } = LB;
// one white eye without lids: the ONLY eye of the wolf and of the sleeping boy in 28b
export const eyeBall = (x, y, rx, ry, a = 0) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" transform="rotate(${f1(a)} ${f1(x)} ${f1(y)})" fill="${E.wolfEye}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(Math.max(1.4, rx * .13))}" fill="${E.wolfRed}"/>`;
export function head(o = {}) { const { x = 540, y = 900, k = 400, jaw = .25 } = o, P = (a, b, z) => [x + a * k, y + b * k, z];
  const front = solid([{ d: path([P(0, -.5), P(.25, -.3), P(.25, 0), P(.1, .3), P(.08, .5 + .2 * jaw), P(-.08, .5 + .2 * jaw), P(-.1, .3), P(-.25, 0), P(-.25, -.3)]), f: M.bone }], { w: Math.max(3.5, .02 * k) }) + [-1, 1].map((s) => eyeBall(...P(s * .16, -.15), .055 * k, .062 * k)).join("");
  return { back: "", front, claws: "", at: { crown: P(0, -.5), chin: P(0, .5), mouth: P(0, .35), eyeL: P(.16, -.15), eyeR: P(-.16, -.15), neckTop: P(0, -.3), forehead: P(.1, -.35) } }; }

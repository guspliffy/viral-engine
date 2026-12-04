// Character kit: face parts for the crime / oldcel skins (4 Dec 2026, DESIGN-PEOPLE s0 "Eyes").
//
//   kitEye(x, y, w, h, o) -> svg      one eye, centre x,y, w x h px (Mike: 0.26 x 0.24 hh). Cream sclera #F4E3C9, pupil #38261F, a heavy upper lid in the skin colour, and NO bags
//                                     (oldcel.mjs eye() draws two stacked bags and a lilac white; this is its crime variant, same lid idea).
//     o.lid     share of the eye height the upper lid covers (default 0.42; 0 = lid up, 1 = shut)
//     o.look    [dx, dy] pupil offset, -1..1 (default [0, 0.35]: low and warm)
//     o.pupil   pupil radius as a share of h (default 0.30; wake: 0.17)
//     o.skin    lid colour (default #E78772)        o.white  sclera (default #F4E3C9)       o.col  ink colour       o.line  outer ink px (default 3)
//     o.shut    "down" | "up": no eyeball, one lash curve (sleep = down-curve, beam / sing = up arc)         o.seed
//     o.round   true = the lid lifts to a thin line (wake: eyes round)
import { shape, ink, PAL, n } from "../oldcel.mjs";

export const EYE_WHITE = "#F4E3C9", EYE_PUPIL = "#38261F";
const ell = (x, y, rx, ry, m = 14) => Array.from({ length: m }, (_, i) => { const a = i / m * Math.PI * 2; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });

export function kitEye(x, y, w, h, o = {}) {
  const { lid = 0.42, look = [0, 0.35], seed = 1, skin = "#E78772", white = EYE_WHITE, col = PAL.ink, line = 3 } = o, rx = w / 2, ry = h / 2;
  if (o.shut) {
    const d = o.shut === "up" ? -1 : 1;   // "down": the lashes curve down (asleep); "up": a happy arc
    return ink([[x - rx * 1.05, y - d * ry * 0.15], [x - rx * 0.4, y + d * ry * 0.5], [x + rx * 0.4, y + d * ry * 0.5], [x + rx * 1.05, y - d * ry * 0.15]], { w: line * 1.6, seed, col, taper: 0.3 });
  }
  let s = shape(ell(x, y, rx, ry), white, { seed, w: line, col });
  const pr = (o.pupil ?? 0.3) * h, px = x + look[0] * rx * 0.4, py = y + ry * 0.12 + look[1] * ry * 0.4;
  s += `<circle cx="${n(px)}" cy="${n(py)}" r="${n(pr)}" fill="${EYE_PUPIL}"/>`;
  const L = o.round ? 0.06 : lid, yl = y - ry + 2 * ry * L;
  // the heavy upper lid: skin colour over the top of the eye, a thick lash line along its edge that overshoots both corners a little
  s += shape([[x - rx * 1.12, y - ry * 0.1], [x - rx * 0.9, y - ry * 1.2], [x, y - ry * 1.45], [x + rx * 0.9, y - ry * 1.2], [x + rx * 1.12, y - ry * 0.1], [x + rx * 0.5, yl - ry * 0.02], [x - rx * 0.5, yl - ry * 0.02]], skin, { line: false, seed });
  s += ink([[x - rx * 1.22, y - ry * 0.05], [x - rx * 0.5, yl], [x + rx * 0.5, yl], [x + rx * 1.24, y - ry * 0.1]], { w: line * 1.5, seed: seed + 1, col, taper: 0.3 });
  return s;
}

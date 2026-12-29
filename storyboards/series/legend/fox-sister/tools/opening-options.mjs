// drawOp(option 1|2|3, t): a full frame of one new opening (29 Dec 2026). Pictures 1-4 from legend-fs-opening.mjs, the rest from the board.
import * as F from "../../../../../tools/svg2d/lib/legend-fs-look.mjs";
import * as O from "../../../../../tools/svg2d/lib/legend-fs-opening.mjs";
import { kitAt, parts } from "../board.mjs";
export function drawOp(op,t){ const p=parts(t),x=kitAt(t); let pic=p.pic; if(x.shot<=4){F.resetIds();F.mood(x.mood,x.moodB,x.moodU);const s=O.opening(op,x.shot,t,x); if(s) pic=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${F.defs()}${s}${F.vignette()}${F.grain(x.shot)}`;} return pic+p.cap+"</svg>"; }

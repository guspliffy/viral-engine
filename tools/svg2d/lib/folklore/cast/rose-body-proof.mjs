// Proof of rose-body.mjs. USAGE: node rose-body-proof.mjs <what> <outdir>   (what: a pose name = one full frame at the plan's anchor; or a sheet: bodies | hook | low | pull | kiss | turn). Writes .svg files; shoot them with out/ug/shot.cjs.
import fs from "node:fs";
import * as UG from "../../legend-ug-look.mjs";
import * as UP from "../../legend-ug-plan.mjs";
import { hair } from "./rose-hair.mjs";
import { roseBody } from "./rose-body.mjs";
const MOOD = { grave: "tender", kiss: "tender", inEarth: "tender", asleep: "cold", garden: "lamp", bedBack: "bed", bedTurn: "bed", bedReach: "bed", bend: "bed", bedTop: "lantern" };
let HEAD = null; try { HEAD = (await import("./rose-head.mjs")).roseHead; } catch { /* R1 not there yet */ }
export function person(pose, st, h = {}) {
  const b = roseBody(pose, st), a = b.at.headAt; let H = { back: "", front: `<ellipse cx="${a.x}" cy="${a.y}" rx="${a.k * 0.36}" ry="${a.k * 0.5}" fill="#888" stroke="#111" stroke-width="4" transform="rotate(${a.roll ?? 0} ${a.x} ${a.y})"/>` };
  if (!HEAD && h.hair !== 0) { const q = hair(h.mode ?? "hang", { stage: st.stage ?? 2, yaw: 0, roll: 0, t: 0, ...a, ...h }); H = { back: q.back, front: q.cap + H.front + q.front + q.strand }; }
  if (HEAD) H = HEAD({ stage: st.stage ?? 2, yaw: 0, t: st.t ?? 0, ...a, ...h });
  return { svg: H.back + b.back + b.front + H.front + b.hands, body: b, bytes: (b.back + b.front + b.hands).length };
}
export const frame = (inner, o = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.box ?? "0 0 1080 1920"}">${UG.defs()}<rect x="-500" y="-500" width="3000" height="4000" fill="${o.bg ?? "#16244a"}"/>${inner}</svg>`;
if (process.argv[1].endsWith("rose-body-proof.mjs")) {
  const [, , what, out = "."] = process.argv, st = JSON.parse(process.argv[4] ?? "{}"), hd = JSON.parse(process.argv[5] ?? "{}");
  UG.resetIds(); UG.mood(st.mood ?? MOOD[what] ?? "cold");
  const p = person(what, st, hd); fs.writeFileSync(`${out}/${what}${st.tag ?? ""}.svg`, frame(p.svg, { box: st.box, bg: st.bg }))/*BOX*/; console.log(what, p.bytes, "holes", p.body.holes.length);
}

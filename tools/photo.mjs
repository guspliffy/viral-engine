// Turns finished svg text into pictures and compares them with the paintings. Never runs code from a job.
import { execFileSync } from "node:child_process";
import { snap } from "./snap.mjs";
const NAMES = ["upright", "sideways", "down", "floor", "sheet", "swing"], REF = /^ref\/[\w-]+\.jpg$/;
export async function photo(jobs) {
  let say = "";
  for (const j of jobs) {
    if (!NAMES.includes(j.name) || (j.ref && !REF.test(j.ref))) { say += "refused: unknown name\n"; continue; }
    if (j.list.some((q) => /<script|<foreignObject|<iframe|<image|<body|<meta|<link|javascript:|\son\w+\s*=|https?:\/\/(?!www\.w3\.org)|<\/svg>.*\S/is.test(q.svg))) { say += `refused ${j.name}: plain svg shapes only\n`; continue; }
    if (!j.ref) { await snap(j.list, `out/${j.name}.jpg`, j.opt); say += `out/${j.name}.jpg\n`; continue; }
    const { w } = j.opt, h = j.opt.crop[3]; await snap(j.list, `out/${j.name}-mine.jpg`, j.opt);
    say += `== ${j.name}  out/${j.name}.jpg\n` + execFileSync(process.execPath, ["tools/match.mjs", j.ref, `out/${j.name}-mine.jpg`, `out/${j.name}.jpg`, "all", `0,18,${w},${h}`], { encoding: "utf8" });
  }
  return say;
}

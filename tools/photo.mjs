// Turns finished svg text into pictures and compares them with the paintings. Never runs code from a job.
// One Chrome for the whole command: in the Codex sandbox on Windows ten Chrome starts in one command lock the sandbox account (error 1909).
import { createRequire } from "node:module";
import { match } from "./match.mjs";
import { snap } from "./snap.mjs";
const NAMES = ["upright", "sideways", "down", "floor", "sheet", "swing", "pull", "stand", "kneel", "turn", "reach", "pulls", "shadow"], REF = /^ref\/[\w-]+\.jpg$/;
export async function photo(jobs) {
  let say = ""; const browser = await createRequire(import.meta.url)("playwright").chromium.launch();
  try {
  for (const j of jobs) {
    if (!NAMES.includes(j.name) || (j.ref && !REF.test(j.ref))) { say += "refused: unknown name\n"; continue; }
    if (j.list.some((q) => /<script|<foreignObject|<iframe|<image|<body|<meta|<link|javascript:|\son\w+\s*=|https?:\/\/(?!www\.w3\.org)|<\/svg>.*\S/is.test(q.svg))) { say += `refused ${j.name}: plain svg shapes only\n`; continue; }
    if (!j.ref) { await snap(j.list, `out/${j.name}.jpg`, { ...j.opt, browser }); say += `out/${j.name}.jpg\n`; continue; }
    const { w } = j.opt, h = j.opt.crop[3]; await snap(j.list, `out/${j.name}-mine.jpg`, { ...j.opt, browser });
    say += `== ${j.name}  out/${j.name}.jpg\n` + await match(j.ref, `out/${j.name}-mine.jpg`, `out/${j.name}.jpg`, "all", `0,18,${w},${h}`, browser);
  }
  } finally { await browser.close(); }
  return say;
}

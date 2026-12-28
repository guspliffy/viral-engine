// Turns finished svg text into pictures and compares them with the paintings. Never runs code from a job.
// One Chrome for the whole command: in the Codex sandbox on Windows ten Chrome starts in one command lock the sandbox account (error 1909).
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { match } from "./match.mjs";
import { snap } from "./snap.mjs";
const NAMES = ["upright", "sideways", "down", "floor", "sheet", "swing", "pull", "stand", "kneel", "turn", "reach", "pulls", "shadow", "walk", "bend", "hug", "behind", "lift", "moves", "plead", "cry", "side", "afraid", "tired", "dead", "faces-moves", "table", "slump", "road", "bride", "portrait", "bouquet", "last-moves", "wedding-moves"], REF = /^ref\/[\w-]+\.jpg$/;
// one sheet: painting | hers for every view of a round, so that one picture shows all of it
async function board(names, file, browser) {
  const im = (f) => "data:image/jpeg;base64," + readFileSync(f).toString("base64"), p = await browser.newPage({ viewport: { width: 1560, height: 1300 } });
  const cell = (j, h) => { const [, , w, hh] = j.opt.crop, W = Math.round(h * w / hh); return `<div style="display:inline-block;margin:0 6px 6px 0"><div style="font:14px sans-serif;color:#ccc;height:18px">${j.name}: painting | yours</div><img src="${im(j.ref)}" width="${W}" height="${h}"><div style="display:inline-block;margin-left:4px;width:${W}px;height:${h}px;overflow:hidden"><img src="${im(`out/${j.name}-mine.jpg`)}" style="width:${W}px;margin-top:${-18 * W / w}px"></div></div>`; };
  const five = names.length >= 5, four = names.length === 4, cells = names.map((j, i) => cell(j, five ? (names.length === 6 ? 440 : 640) : four ? 415 : i ? 425 : 880));
  await p.setContent(`<body style="margin:0;background:#111"><div id="all" style="display:inline-block;white-space:nowrap">${names.length === 6 ? cells.slice(0, 2).join("") + "<br>" + cells.slice(2, 4).join("") + "<br>" + cells.slice(4).join("") : five ? cells.slice(0, 3).join("") + "<br>" + cells.slice(3).join("") : four ? cells.slice(0, 2).join("") + "<br>" + cells.slice(2).join("") : `<div style="display:inline-block;vertical-align:top">${cells[0]}</div><div style="display:inline-block;vertical-align:top">${cells.slice(1).join("<br>")}</div>`}</div></body>`);
  await p.locator("#all").screenshot({ path: file, type: "jpeg", quality: 90 }); await p.close();
}
export async function photo(jobs) {
  let say = ""; const browser = await createRequire(import.meta.url)("playwright").chromium.launch();
  try {
  for (const j of jobs) {
    if (!NAMES.includes(j.name) || (j.ref && !REF.test(j.ref))) { say += "refused: unknown name\n"; continue; }
    if (j.list.some((q) => /<script|<foreignObject|<iframe|<image|<body|<meta|<link|javascript:|\son\w+\s*=|https?:\/\/(?!www\.w3\.org)|<\/svg>.*\S/is.test(q.svg))) { say += `refused ${j.name}: plain svg shapes only\n`; continue; }
    if (!j.ref) { await snap(j.list, `out/${j.name}.jpg`, { ...j.opt, browser }); say += `out/${j.name}.jpg\n`; continue; }
    const { w } = j.opt, h = j.opt.crop[3]; await snap(j.list, `out/${j.name}-mine.jpg`, { ...j.opt, browser });
    say += `== ${j.name}  out/${j.name}.jpg  ` + (await match(j.ref, `out/${j.name}-mine.jpg`, `out/${j.name}.jpg`, "all", `0,18,${w},${Math.round(h * w / j.opt.crop[2])}`, browser)).split("\n").find((l) => l.startsWith("colour")) + "\n";
  }
  const all = jobs.filter((j) => j.ref && NAMES.includes(j.name)); if (all.length > 1) { const f = all[0].name === "table" ? "out/last-all.jpg" : all[0].name === "road" ? "out/wedding-all.jpg" : all.length === 6 ? "out/faces-all.jpg" : all.length === 5 ? "out/poses-all.jpg" : all.length === 4 ? "out/head-all.jpg" : "out/nell-all.jpg"; await board(all, f, browser); say += `ALL IN ONE PICTURE: ${f}\n`; }
  } finally { await browser.close(); }
  return say;
}

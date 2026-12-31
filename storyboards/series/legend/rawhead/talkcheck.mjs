// talkcheck: every on-screen spoken word must drive a mouth (Jonny on Kishi, 10 Dec: "mouths arent moving while people talk").
//   node storyboards/series/legend/rawhead/talkcheck.mjs [--every 0.1]
// For each word span of an on-screen line (legend-rawhead-talk.mjs LINES), the frame's draw must call x.talk(<line>, t).
// OFF lists lines whose speaker is intentionally off screen / back-turned (with a reason) — the director fills it from NOTES.
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const a = process.argv.slice(2), every = +(a[a.indexOf("--every") + 1] || 0.1) || 0.1;
const B = await import(pathToFileURL(resolve("storyboards/series/legend/rawhead/board.mjs")).href);
const OFF = {};   // whole lines off screen: { id: "why" }
const OFF_SPAN = { L07: [[25.45, 26.0, "7b insert: Granny's voice over the single nail (cutaway)"]] };   // [t0, t1, why]
let fails = 0, checked = 0;
for (const id in B.SPEAKERS) {
  if (OFF[id]) { console.log(`SKIP ${id}: ${OFF[id]}`); continue; }
  const L = B.SPEAKERS[id];
  for (const [w0, w1] of L.w) for (let t = L.at + w0 + 0.02; t < L.at + w1 - 0.02; t += every) {
    if ((OFF_SPAN[id] ?? []).some(([a, b]) => t >= a && t < b)) continue;
    const p = B.probe(t); checked++;
    if (!p.built) { console.log(`TODO ${id} t=${t.toFixed(2)} ${p.shot} (slice not built)`); break; }
    if (!p.talks.includes(id)) { fails++; console.log(`FAIL MOUTH_STATIC ${id} (${L.who}) t=${t.toFixed(2)} ${p.shot}: draw never calls x.talk("${id}", t)`); }
  }
}
console.log(`talkcheck: ${checked} frames, ${fails} FAIL`);
process.exit(fails ? 1 : 0);

// Self-test for tools/svg2d/hookcheck.mjs: three tiny scripts with known resets.  node tools/svg2d/hookcheck-selftest.mjs
import { scan, estLength, readThrough } from "./hookcheck.mjs";
const kinds = (lines) => scan(lines).map((f) => `${f.kind}@${f.id}`).join(" ");
const cases = [
  [[["L01", "N", "If someone taps your shoulder tonight, don't turn your head."], ["L02", "N", "In Taiwan, the seventh month is Ghost Month."]], "PLACE@L02"],
  [[["L01", "G", "Don't open it. That's not a baby."], ["L02", "N", "In Mexico, they call her La Lechuza."]], "NAME@L02"],
  [[["L01", "N", "Check your fridge tonight."], ["L02", "N", "Kasuya, Japan. 2008. He lives alone."], ["L03", "N", "Kenta's first day was boring."]], "PLACE@L02 TIME@L02 BACKSTORY@L03"],
  [[["L01", "N", "In Austria, if you hear bells at night, don't open the door."], ["L02", "N", "In Japan, the snow woman knocks."]], "PLACE@L02"],
  [[["L01", "N", "One two three four five six seven eight nine ten ".repeat(4)], ["L02", "N", "Years later, nobody knew."]], ""],
];
let bad = 0;
for (const [lines, want] of cases) { const got = kinds(lines); if (got !== want) { bad++; console.error(`FAIL: got "${got}", want "${want}"`); } }
{ const e = estLength([["L01", "N", "a b c d e f g h i j k l m"], ["L02", "N", "n"]]); if (Math.abs(e.s - 5.69) > 0.05 || e.words !== 14) { bad++; console.error(`FAIL: estLength ${e.words} words ${e.s.toFixed(2)} s, want 14 words 5.69 s`); } }
// read-through (22 Dec 2026): the usual narrator, the first line, one spelling per name
const N = { N: { ref: "engine/voice/targets/reaper-ref.wav" } }, n = ["L09", "N", "It waits."];
const reads = [
  [{ voices: N, lines: [["L01", "N", "That's Mom's voice. That's not Mom's leg."]] }, "REPEAT"],
  [{ voices: N, lines: [["L01", "N", "He came to pick her up. He drowned last week."]] }, ""],
  [{ _about: "The Wendigo (folklore)", voices: N, lines: [["L03", "N", "The Ojibwe have a word for that."], ["L18", "N", "A Windigo grows with every meal."]] }, "SPELLING"],
  [{ _about: "The Sandman (Germany)", voices: N, lines: [["L04", "N", "The German Sandman feeds eyes to his children."]] }, ""],
  [{ voices: { G: { ref: "engine/voice/targets/zoe-girl-C.wav" } }, lines: [["L02", "G", "If he smells one breath, he drinks them all."]] }, "NARRATOR"],
  [{ voices: { N: { ref: "engine/voice/targets/zoe-girl-C.wav" } }, lines: [n] }, "NARRATOR"],
  [{ voices: { N: { cast: "narrator" } }, lines: [n] }, ""],
  [{ voices: { N: { cast: "girl" } }, lines: [n] }, "NARRATOR"],
];
for (const [d, want] of reads) { const got = readThrough(d, { folklore: true }).map((r) => r.msg.match(/^(?:WARN|FAIL) (\w+)/)?.[1]).filter(Boolean).join(" "); if (got !== want) { bad++; console.error(`FAIL: read-through got "${got}", want "${want}"`); } }
if (readThrough({ lines: [["L01", "T", "It waits."]] }).some((r) => r.fail)) { bad++; console.error("FAIL: a crime script needs no role N"); }
console.log(bad ? `hookcheck selftest: ${bad} FAIL` : "hookcheck selftest ok");
process.exit(bad ? 1 : 0);

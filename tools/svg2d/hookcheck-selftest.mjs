// Self-test for tools/svg2d/hookcheck.mjs: three tiny scripts with known resets.  node tools/svg2d/hookcheck-selftest.mjs
import { scan, estLength } from "./hookcheck.mjs";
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
console.log(bad ? `hookcheck selftest: ${bad} FAIL` : "hookcheck selftest ok");
process.exit(bad ? 1 : 0);

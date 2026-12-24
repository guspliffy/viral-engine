// Selftest for licencecheck.mjs: made-up lines.   node tools/sound/licencecheck-selftest.mjs
import { judge, scan } from "./licencecheck.mjs";
let bad = 0; const eq = (n, g, w) => { const ok = JSON.stringify(g) === JSON.stringify(w); if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${n}${ok ? "" : `: ${JSON.stringify(g)}  want ${JSON.stringify(w)}`}`); };
eq("CC0", judge('"koto":(365242,"Improv","Somebody","CC0",[(1,2)]),'), "ok");
eq("CC BY 4.0", judge('"sham":(195521,"Ueno Shamisen","Somebody","CC BY 4.0",[(66,9)]),'), "credit");
eq("CC-BY 3.0", judge("| `obi` | Obi | CC-BY 3.0 |"), "credit");
eq("a licence link", judge("https://creativecommons.org/licenses/by/4.0/"), "credit");
eq("CC BY-NC is not allowed", judge("| a | b | CC BY-NC 4.0 |"), "no");
eq("CC BY-SA is not allowed", judge("| a | b | CC BY-SA 4.0 |"), "no");
eq("Sampling+", judge("freesound 1234, Sampling+"), "no");
eq("a recording without a licence", judge("| door | https://freesound.org/s/123456/ |"), "?");
eq("a number in a report without a licence", judge("  1.00  door-01  [freesound 123456 Somebody]"), "?");
eq("an ordinary line", judge("def fade(x): return x  # by hand"), null);
eq("the word attribution alone", judge("co-author attribution"), null);
eq("line numbers", scan("a\nCC0 b\n\nCC BY 4.0 c").map((r) => [r.n, r.k]), [[2, "ok"], [4, "credit"]]);
console.log(bad ? `licencecheck-selftest: ${bad} FAILED` : "licencecheck-selftest: all ok"); process.exit(bad ? 1 : 0);

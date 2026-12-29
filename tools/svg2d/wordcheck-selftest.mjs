// Selftest for wordcheck.mjs: made-up voices (tone and silence).   node tools/svg2d/wordcheck-selftest.mjs
import { voiced, judge, lay } from "./wordcheck.mjs";
const sr = 8000, voice = (len, on) => ({ sr, x: Float32Array.from({ length: len * sr }, (_, i) => (on.some(([a, b]) => i / sr >= a && i / sr < b) ? 0.3 * Math.sin(i * 0.4) : 0)) });
let bad = 0; const eq = (n, g, w) => { const ok = JSON.stringify(g) === JSON.stringify(w); if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${n}${ok ? "" : `: ${JSON.stringify(g)}  want ${JSON.stringify(w)}`}`); };
const kinds = (w, r) => judge(w, r).map((f) => f.kind).join(",");
eq("two stretches", voiced(voice(2, [[0, 0.5], [1, 1.6]])), [[0, 0.5], [1, 1.6]]);
eq("a short gap is speech", voiced(voice(1, [[0, 0.4], [0.5, 0.9]])), [[0, 0.9]]);
eq("a good line", kinds([["So,", 0, 0.45], ["who?", 1, 1.6]], [[0, 0.5], [1, 1.6]]), "");
eq("past the end", kinds([["Any", 0, 0.99], ["children?", 0.99, 1.34]], [[0.02, 0.68]]), "PAST_END");
eq("over a pause", kinds([["So,", 0, 1.4], ["who?", 1.4, 1.6]], [[0, 0.5], [1, 1.6]]), "STRETCH");
eq("words packed into one spot", kinds([["What's", 0, 0.51], ["under", 0.41, 0.51], ["there?", 0.41, 0.51]], [[0, 0.51]]), "CRAMMED");
eq("words that touch are fine", kinds([["Your", 0, 0.3], ["tie", 0.29, 0.6]], [[0, 0.6]]), "");
const f = lay([["So,", 0, 0.77], ["who", 1.34, 1.7], ["with?", 1.7, 2.17]], [[0, 0.5], [1.08, 1.82]]);
eq("the pause falls behind the comma", [f[0][1], f[0][2], f[1][1], f[2][2]], [0, 0.5, 1.08, 1.82]); eq("laid words are clean", kinds(f, [[0, 0.5], [1.08, 1.82]]), "");
eq("fewer words than stretches", lay([["Nobody.", 0, 1]], [[0, 0.3], [0.6, 0.9]]), [["Nobody.", 0, 0.9]]);
console.log(bad ? `wordcheck-selftest: ${bad} FAILED` : "wordcheck-selftest: all ok"); process.exit(bad ? 1 : 0);

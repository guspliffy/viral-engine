// Selftest for moodcheck.mjs with the Selkie's real night colours, before and after.   node tools/svg2d/moodcheck-selftest.mjs
import { dist, moodcheck } from "./moodcheck.mjs";
const lamp = { hair: "#dca04a", gown: "#cf8f2e", skin: "#efb98a", hide: "#6c7a90" };
const before = { hair: "#9c94b0", gown: "#8a7ca0", skin: "#bdb4cc", hide: "#6c84bc" }, after = { hair: "#c89b5c", gown: "#bf8842", skin: "#dbb6a6", hide: "#7b8aa2" };
const K = Object.keys(lamp); let bad = 0;
const t = (name, ok) => { if (!ok) bad++; console.log(ok ? "ok  " : "BAD ", name); };
const b = moodcheck([["lamp", lamp], ["blue", before]], K), a = moodcheck([["lamp", lamp], ["blue", after]], K);
t("lavender night: hair and gown merge with the hide", b.some((f) => f.a === "hair" && f.b === "hide") && b.some((f) => f.a === "gown" && f.b === "hide"));
t("own colours by night pass", a.length === 0);
t("a pair that is close from the start is not judged", !b.some((f) => f.a === "hair" && f.b === "gown"));
t("the first mood is the measure and never fails", moodcheck([["lamp", lamp]], K).length === 0);
t("black to white is 1 in OKLab", Math.abs(dist("#000000", "#ffffff") - 1) < 1e-3);
console.log(bad ? `${bad} selftest(s) FAILED` : "all selftests passed"); process.exit(bad ? 1 : 0);

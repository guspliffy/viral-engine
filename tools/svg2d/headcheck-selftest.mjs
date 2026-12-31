// Selftest for headcheck.mjs: synthetic head entries, one per finding kind and one clean case.   node tools/svg2d/headcheck-selftest.mjs
import { judge, popJudge, matchHeads, overCut, frontJudge } from "./headcheck.mjs";
import { logHead, logHair, attachedNeck } from "./lib/limbs.mjs";
const base = { owner: "t", head: [0, -100], rot: 0, headH: 40, jaw: [0, -80], neckTop: [0, -88], neckBase: [0, -70], k: 1, view: "front" };
const kinds = (h) => judge(h).map((f) => f.kind).join(",");
let bad = 0;
const eq = (name, got, want) => { const ok = got === want; if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${name}: ${got || "(none)"}${ok ? "" : `  want ${want || "(none)"}`}`); };
eq("clean", kinds(base), "");
eq("NECK_GAP (top 12 px below the jaw)", kinds({ ...base, neckTop: [0, -68], neckBase: [0, -60] }), "NECK_GAP");
eq("NECK_GAP (top 8 px sideways)", kinds({ ...base, neckTop: [8, -88] }), "NECK_GAP");
eq("NECK_LONG", kinds({ ...base, neckBase: [0, -40], neckTop: [0, -88] }), "NECK_LONG");
eq("NECK_SHORT", kinds({ ...base, neckBase: [0, -81], neckTop: [0, -88] }), "NECK_SHORT");
eq("hidden neck is not short", kinds({ ...base, neckBase: [0, -81], hidden: true }), "");
eq("HEAD_TILT (a tilted head on an upright neck also gaps)", kinds({ ...base, rot: 60 }), "NECK_GAP,HEAD_TILT");
eq("HEAD_TILT alone (head turned 60 on an upright neck, jaw follows)", kinds({ ...base, rot: 60, jaw: [-17.32, -90], neckTop: [-11.26, -93.5], neckBase: [0, -70] }), "HEAD_TILT");
eq("HEAD_GHOST: a face half faded out", kinds({ ...base, fade: .5 }), "HEAD_GHOST");
eq("a whole face, only hair: no ghost", kinds({ ...base, fade: 0 }) + kinds({ ...base, fade: 1 }), "");
eq("k scales (headH in units, k 2)", kinds({ ...base, k: 2, neckTop: [0, -88] }), "");
const A = { head: [0, -100], neckBase: [0, -70], k: 1 }, B = (dx, bx) => ({ head: [dx, -100], neckBase: [bx, -70], k: 1 });
eq("HEAD_POP", popJudge(A, B(60, 5)).map((f) => f.kind).join(","), "HEAD_POP");
eq("body moves with the head: no HEAD_POP", popJudge(A, B(60, 60)).map((f) => f.kind).join(","), "");
eq("NECK_POP", popJudge(A, B(80, 80)).map((f) => f.kind).join(","), "NECK_POP");
eq("small move", popJudge(A, B(20, 20)).map((f) => f.kind).join(","), "");
// two instances of one owner that swap draw order still pair by nearest neck base; a count change is skipped
const e = (o, x) => ({ h: { owner: o, head: [x, -100], neckBase: [x, -70], k: 1 } }), pr = (A, B) => matchHeads(A, B).map(([a, b]) => `${a.h.neckBase[0]}>${b.h.neckBase[0]}`).sort().join(" ");
eq("same-owner swap pairs by position", pr([e("m", 100), e("m", 800)], [e("m", 805), e("m", 102)]), "100>102 800>805");
eq("count differs: skipped", pr([e("m", 100), e("m", 800)], [e("m", 102)]), "");
eq("other owners pair on their own", pr([e("a", 0), e("b", 500)], [e("b", 504), e("a", 3)]), "0>3 500>504");
// a framing cut inside the shot is no pop; a pop beside it still counts
eq("cut between the samples", String(overCut(1, 1.083, [0.5, 1.05])), "true");
eq("cut on the second sample", String(overCut(1, 1.083, [1.083])), "true");
eq("cut on the first sample is over", String(overCut(1, 1.083, [1])), "false");
eq("no CUTS on the board", String(overCut(1, 1.083, undefined)), "false");
// HEAD_FRONT: a body turned 40 deg with the face at 5 in three shots; two shots are staging; a face that follows is clean
const F = (ids, yaw, head) => ids.map((id) => ({ id, who: "rosa", yaw, head })), who = (A) => frontJudge(A).map((r) => r.who).join(",");
eq("HEAD_FRONT", who(F(["1", "2", "3"], 40, 5)), "rosa");
eq("HEAD_FRONT, two shots only: staging", who(F(["1", "2"], 40, 5)), "");
eq("the face follows the body", who(F(["1", "2", "3"], 40, 31)), "");
eq("body to the front is not judged", who(F(["1", "2", "3"], 10, 0)), "");
// the logger: nothing without __HEADLOG, an entry with it; attachedNeck logs with an owner and its svg does not change
const svg = attachedNeck({ base: { x: 0, y: 0 }, head: { x: 0, y: -30 }, rot: 5, jaw: 12 });
eq("logHead off", String(logHead({ owner: "x" })), "null");
globalThis.__HEADLOG = [];
const svg2 = attachedNeck({ base: { x: 0, y: 0 }, head: { x: 0, y: -30 }, rot: 5, jaw: 12, owner: "n", headH: 30 });
eq("attachedNeck logs with owner", String(globalThis.__HEADLOG.length), "1");
eq("attachedNeck svg identical", String(svg === svg2), "true");
eq("logged neck is clean", kinds(globalThis.__HEADLOG[0]), "");
// a plait over an eye (Hanako-san, Frau Trude, 30 Dec 2026)
const plait = (x) => { globalThis.__HEADLOG = []; logHead({ owner: "aiko", head: [0, 0], headH: 100 }); logHair({ owner: "aiko", eyes: [[-15, 0], [15, 0]], pts: [[x, -10], [x + 2, 20], [x + 4, 50]], w: 6 }); return kinds(globalThis.__HEADLOG[0]); };
eq("plait over an eye", plait(14), "HAIR_OVER_EYE");
eq("plait beside the cheek", plait(38), "");
eq("strand between two samples of its line still counts", (() => { globalThis.__HEADLOG = []; logHead({ owner: "a", head: [0, 0], headH: 100 }); logHair({ owner: "a", eyes: [[0, 0]], pts: [[0, -60], [0, 60]], w: 5 }); return kinds(globalThis.__HEADLOG[0]); })(), "HAIR_OVER_EYE");
eq("logHair for an owner without a head", String(logHair({ owner: "nobody" })), "null");
globalThis.__HEADLOG = null;
console.log(bad ? `headcheck-selftest: ${bad} FAILED` : "headcheck-selftest: all ok");
process.exit(bad ? 1 : 0);

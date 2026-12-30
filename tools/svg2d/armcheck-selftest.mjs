// Self-test for tools/svg2d/armcheck.mjs: synthetic arms with known faults.  node tools/svg2d/armcheck-selftest.mjs
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { armcheck, armless, judge, popJudge, flipJudge, frontal, usualArm, armHeads, ownSize, popPartner } from "./armcheck.mjs";
const base = { k: 1, headH: 100, headW: 80, midX: 0, side: false, holding: false, shoulder: [40, 0], elbow: [50, 140], wrist: [60, 280], sleeveW: 50 };
const kinds = (a) => judge({ ...base, ...a }).map((f) => f.kind).join(" ");
const cases = [
  [{}, ""],                                                                                       // a hanging arm, 2.8 heads, ratio 1
  [{ elbow: [50, 80] }, "ARM_RATIO"],                                                             // upper 82 / fore 201
  [{ elbow: [50, 200], wrist: [60, 400] }, "ARM_LONG"],                                           // 4 heads
  [{ elbow: [50, 90], wrist: [60, 180] }, "ARM_SHORT"],                                           // 1.8 heads
  [{ elbow: [60, -60], wrist: [60, 100], shoulder: [40, 0] }, "ARM_RATIO ELBOW_UP"],              // elbow over the shoulder, wrist below
  [{ elbow: [-40, 140], wrist: [-60, 270] }, "CROSS"],                                            // sleeve and forearm over the midline
  [{ elbow: [-40, 140], wrist: [-60, 270], holding: true }, ""],                                  // a prop held at the chest: the pose
  [{ elbow: [-40, 140], wrist: [-60, 270], under: true }, ""],                                    // drawn behind the torso
  [{ elbow: [-40, 140], wrist: [-60, 270], side: true }, ""],                                     // a profile has no midline
  [{ cuff: [60, 280], glove: [60, 300] }, "CUFF_GAP"],                                            // the glove starts 20 px past the cuff
  [{ cuff: [60, 280], glove: [60, 270] }, ""],                                                    // the glove overlaps the cuff
  [{ fore: 0.5, elbow: [50, 70], wrist: [55, 140] }, ""],                                         // pointing at the camera: no length judged
  [{ elbow: [50, 80], real: [1.0, 1.05] }, ""],                                                    // a 3-D skeleton: the upper arm only looks short
  [{ real: [1.0, 1.6] }, "ARM_RATIO"],                                                             // a 3-D skeleton with a wrong forearm
  [{ edge: true, elbow: null }, ""],                                                              // shoulder off frame
];
let bad = 0;
for (const [a, want] of cases) { const got = kinds(a); if (got !== want) { bad++; console.error(`FAIL: ${JSON.stringify(a)} got "${got}", want "${want}"`); } }
const pop = popJudge({ elbow: [0, 0], wrist: [0, 100], k: 1 }, { elbow: [0, 10], wrist: [90, 100], k: 1 }).map((f) => f.kind).join(" ");
if (pop !== "ARM_POP") { bad++; console.error(`FAIL: popJudge got "${pop}"`); }
if (popJudge({ elbow: [0, 0], wrist: [0, 0], k: 0.5 }, { elbow: [100, 0], wrist: [0, 100], k: 0.5 }).length) { bad++; console.error("FAIL: popJudge ignores k"); }
// a figure seen from the front whose log says "side": still judged; a real profile (shoulders close together) is left alone
const pair = (dx) => frontal([{ ...base, owner: "ma.L", side: true, midX: undefined, shoulder: [dx, 0], elbow: [-40, 140], wrist: [-60, 270] }, { ...base, owner: "ma.R", side: true, midX: undefined, shoulder: [-dx, 0], elbow: [-dx - 10, 140], wrist: [-dx - 20, 280] }]).map((a) => judge(a).map((f) => f.kind).join(" ")).join("|");
if (pair(40) !== "CROSS|") { bad++; console.error(`FAIL: frontal pair got "${pair(40)}"`); }
if (pair(12) !== "|") { bad++; console.error(`FAIL: profile pair got "${pair(12)}"`); }
// a pop pair never reaches over the shot's end or over a cut inside the shot (CUTS)
const near = (a, b) => (a === null || b === null ? a === b : Math.abs(a - b) < 1e-9), sh = { at: 0, end: 2 }, d = 1 / 12;
for (const [t, cuts, want] of [[0.5, [], 0.5 + d], [1.95, [], 1.95 - d], [1, [1.05], 1 - d], [1.05, [1.05], 1.05 + d], [1.95, [1.9], null], [1, undefined, 1 + d]]) { const got = popPartner(t, sh, cuts); if (!near(got, want)) { bad++; console.error(`FAIL: popPartner(${t}, cuts ${cuts}) got ${got}, want ${want}`); } }
// the elbow on the other side a moment later (Oiwa, the raised sword); a slow pass through straight, a turning figure and a straight arm are fine
const arm = (S, E, W, o) => ({ ...base, shoulder: S, elbow: E, wrist: W, ...o }), flip = (a, b) => flipJudge(a, b).map((f) => f.kind).join(" "), L = arm([0, 0], [-90, 100], [0, 200]), R = arm([0, 0], [90, 100], [0, 200]);
for (const [name, a, b, want] of [["flip", L, R, "ELBOW_FLIP"], ["same side", L, arm([5, 0], [-80, 100], [10, 200]), ""], ["through straight", arm([0, 0], [-15, 100], [0, 200]), arm([0, 0], [15, 100], [0, 200]), ""],
  ["turning round", L, arm([200, 0], [290, 100], [200, 200]), ""], ["off frame", arm([0, 0], null, [0, 200], { edge: true }), R, ""], ["tiny figure", { ...L, k: 0.2 }, { ...R, k: 0.2 }, ""]]) { const got = flip(a, b); if (got !== want) { bad++; console.error(`FAIL: ${name} got "${got}", want "${want}"`); } }
// what a figure's arms usually measure: needs 6 measured arms in 2 shots; bent moments don't pull it down
const us = (h, ids) => usualArm(h.map((v, i) => ({ h: v, id: ids[i % ids.length] })));
for (const [name, got, want] of [["usual", us([1.34, 1.34, 1.34, 1.34, .6, .7], ["a", "b"]), 1.34], ["too few", us([1.3, 1.3], ["a", "b"]), null], ["one shot", us([1, 1, 1, 1, 1, 1], ["a"]), null]]) if (got !== want) { bad++; console.error(`FAIL: usualArm ${name} got ${got}`); }
{ // ownSize: small hands in the whole film = one "*" line; the one hand that is far off its own size keeps its shot line; a figure of normal size keeps the fixed limit
  const run = (hs) => { const F = new Map(), L = hs.map((h, i) => ({ h, id: "S" + (i % 3), key: "haru.L#0", t: i })); for (const q of L) if (q.h < .45 || q.h > 1.2) F.set(`${q.id}|HAND_SIZE|${q.key}`, { id: q.id }); ownSize(F, new Map([["haru", L]]), { min: .45, max: 1.2, kind: () => "HAND_SIZE", what: "hands of", span: [0, 9] }); return [...F.keys()].map((k) => k.split("|")[0]).sort().join(" "); };
  for (const [hs, want] of [[[.4, .4, .41, .4, .39, .4], "*"], [[.4, .4, .41, .4, .39, .25], "* S2"], [[.4, 1.6, .41, .4, .39, .4], "* S1"], [[.7, .7, .7, .7, .7, .4], "S2"], [[.4, .4], "S0 S1"]]) if (run(hs) !== want) { bad++; console.error(`FAIL: ownSize ${hs} got "${run(hs)}", want "${want}"`); }
}
if (armHeads({ shoulder: [0, 0], elbow: [0, 100], wrist: [0, 200], headH: 100 }) !== 2 || armHeads({ shoulder: [0, 0], elbow: [0, 100], wrist: [0, 200], headH: 100, creature: true }) !== null) { bad++; console.error("FAIL: armHeads"); }
// a body without arms: her own arm clears her, somebody else's does not; close-ups, creatures and far figures are left alone
const hd = (o = {}) => ({ owner: "jun", head: [500, 600], jaw: [500, 700], ...o }), less = (h, a = []) => armless(h, a).map((f) => f.owner).join(" ");
for (const [name, got, want] of [["no arm", less([hd()]), "jun"], ["own arm", less([hd()], [{ owner: "jun.L" }]), ""], ["another's arm", less([hd()], [{ owner: "father.L" }]), "jun"], ["close-up", less([hd({ head: [500, 1400], jaw: [500, 1700] })]), ""],
  ["creature", less([hd({ creature: true })]), ""], ["far", less([hd({ head: [500, 690], jaw: [500, 700] })]), ""]]) if (got !== want) { bad++; console.error(`FAIL: armless, ${name}: got "${got}", want "${want}"`); }
// limbgate.mjs runs the samples and the flips in parts, side by side: together they must find exactly what one run finds
const dir = mkdtempSync(join(tmpdir(), "armparts-")), board = join(dir, "board.mjs");
writeFileSync(board, `export const TIMELINE = [0, 1, 2, 3, 4].map((i) => ({ id: "S" + i, at: i, end: i + 1 }));
export function draw(t) { const s = t % 1 > .52 && Math.floor(t) % 2 ? 1 : -1; globalThis.__ARMLOG.push({ owner: "m.L", k: 1, headH: 100, midX: -300, shoulder: [0, 0], elbow: [s * 90, 100], wrist: [0, 200] }); return ""; }`);
const flat = (rows) => rows.map((r) => `${r.id} ${r.kind} ${r.owner} ${r.t0.toFixed(3)}`).sort().join("\n"), whole = (await armcheck(board)).rows, parts = (await Promise.all([false, [0, 3], [1, 3], [2, 3]].map((flips) => armcheck(board, { flips })))).flatMap((r) => r.rows);
if (whole.filter((r) => r.kind === "ELBOW_FLIP").length !== 2 || flat(whole) !== flat(parts)) { bad++; console.error(`FAIL: the parts don't add up\n${flat(whole)}\n--\n${flat(parts)}`); }
rmSync(dir, { recursive: true, force: true });
console.log(bad ? `armcheck selftest: ${bad} FAIL` : "armcheck selftest ok");
process.exit(bad ? 1 : 0);

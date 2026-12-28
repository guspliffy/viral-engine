// Self-test for tools/svg2d/handcheck.mjs: synthetic hands modelled on real Sol round-1 items.  node tools/svg2d/handcheck-selftest.mjs
import { judge, popJudge, handPx, armPx, headPx, insideLen } from "./handcheck.mjs";
const arm = armPx({ owner: "mia.R", shoulder: [500, 900], elbow: [520, 1040], wrist: [540, 1180], headH: 200 });
const hand = (h) => handPx({ owner: "mia.R", wrist: [540, 1180], tip: [550, 1330], grip: [545, 1260], pose: "open", ...h });
const head = (h) => headPx({ owner: "mia", head: [500, 700], jaw: [500, 800], headH: 200, headW: 170, ...h });
const kinds = (h, arms = [arm], heads = []) => judge(hand(h), arms, heads).map((f) => f.kind).join(" ");
const cases = [
  [{}, [arm], [], ""],                                                                          // a hand on its arm, 0.75 head heights
  [{}, [], [], "HAND_ALONE"],                                                                   // Bloody Mary FIX 7: a palm floating with no arm
  [{ cover: "the door edge" }, [], [], ""],                                                     // wrist hidden on purpose
  [{ arm: true }, [], [], ""],                                                                  // the rig drew it joined
  [{ wrist: [600, 1180], tip: [610, 1330] }, [arm], [], "HAND_ALONE"],                          // El Coco FIX 19: fist 60 px off its cuff
  [{ wrist: [20, 1180], tip: [60, 1300], grip: [40, 1240] }, [armPx({ owner: "mia.R", shoulder: [-300, 1100], elbow: [-150, 1150], wrist: [20, 1180] })], [], "HAND_EDGE"],   // El Coco FIX 24 / Hachi FIX 13: fingers at the edge
  [{ tip: [560, 1480], grip: [550, 1330] }, [arm], [], "HAND_SIZE"],                            // Hachi FIX 17: an oversized hand, 1.5 heads
  [{ tip: [560, 1480], grip: [550, 1330], big: true }, [arm], [], ""],                         // a monster's big hand by design
  [{ tip: [690, 1170], grip: [615, 1175] }, [arm], [], "WRIST_BEND"],                          // hand at 90 deg to the forearm
  [{ wrist: [540, 860], tip: [520, 720], grip: [530, 790] }, [armPx({ owner: "mia.R", shoulder: [600, 1000], elbow: [640, 900], wrist: [540, 860] })], [head()], "HAND_IN_FACE"],   // El Coco FIX 25: claw sinking into the face
  [{ wrist: [540, 860], tip: [520, 720], grip: [530, 790], touch: { id: "mia" } }, [armPx({ owner: "mia.R", shoulder: [600, 1000], elbow: [640, 900], wrist: [540, 860] })], [head()], ""],   // hand over her own mouth, meant
  [{ wrist: [1500, 1180], tip: [1510, 1330] }, [], [], ""],                                     // out of shot: not judged
];
let bad = 0;
{ const h = handPx({ owner: "elsa", at: [500, 900] }), k = judge(h).map((f) => f.kind).join(" "); if (k !== "HAND_NO_WRIST" || popJudge(h, h).length) { bad++; console.error(`FAIL: a hand logged without a wrist got "${k}"`); } }   // Pesta, 28 Dec 2026: crashed before
for (const [h, arms, heads, want] of cases) { const got = kinds(h, arms, heads); if (got !== want) { bad++; console.error(`FAIL: ${JSON.stringify(h)} got "${got}", want "${want}"`); } }
const pk = (a, b) => popJudge(hand(a), hand(b)).map((f) => f.kind).join(" ");
for (const [a, b, want] of [
  [{}, { wrist: [540, 1080], tip: [550, 1230] }, "HAND_POP"],                                   // Hachi FIX 31: cup hand chest -> lap in one step
  [{}, { tip: [690, 1170] }, "HAND_POP"],                                                       // the hand flips 90 deg
  [{}, { pose: "grip", tip: [550, 1290] }, "HAND_SNAP"],                                        // closes AND jumps 40 px: a swap
  [{}, { pose: "grip", tip: [550, 1320] }, ""],                                                 // closes in place: a grab
]) { const got = pk(a, b); if (got !== want) { bad++; console.error(`FAIL pop: ${JSON.stringify(b)} got "${got}", want "${want}"`); } }
if (Math.abs(insideLen([-100, 0], [100, 0], 1080, 1920) - 100) > 1e-6) { bad++; console.error("FAIL: insideLen"); }
if (handPx({ wrist: [1, 2], tip: [1, 12], k: 2, o: [100, 100] }).W[0] !== 102) { bad++; console.error("FAIL: o + p * k"); }
console.log(bad ? `handcheck selftest: ${bad} FAIL` : "handcheck selftest ok");
process.exit(bad ? 1 : 0);

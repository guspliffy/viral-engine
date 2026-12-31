// Selftest: legcheck judges, the limb gate's triage, the light timeline and the cut-state table (4 Dec 2026, base step 2a).
//   node tools/svg2d/limbgate-selftest.mjs     -> "limbgate-selftest: N ok" or the first failure (exit 1)
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import { judge, pairJudge, popJudge, legless } from "./legcheck.mjs";
import { logFeet } from "./lib/limbs.mjs";
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { gate, parseWarns, triage, lookCells, openList, fingerprint, codeTree, passKey, writePass, readPass, stampFile, handDrawers, silentFiles } from "./limbgate.mjs";
import { lightTimeline } from "./lib/lighttime.mjs";
import { cutTable } from "./lib/cutstate.mjs";

let ok = 0;
const t = (name, f) => { try { f(); ok++; } catch (e) { console.log(`limbgate-selftest: FAIL ${name}\n${e.message}`); process.exit(1); } };
const kinds = (fs) => fs.map((f) => f.kind).sort();
// a side-on leg (figure faces screen right, fwd = [1, 0]), head height 30 px: hip 100 px above the ankle
const leg = (o = {}) => ({ owner: "a.L", hip: [0, 0], knee: [6, 50], ankle: [0, 100], heel: [-6, 108], toe: [24, 108], headH: 30, fwd: [1, 0], planted: true, ...o });

t("a good leg has no finding", () => assert.deepEqual(judge(leg()), []));
t("knee behind the hip-ankle line", () => assert.deepEqual(kinds(judge(leg({ knee: [-8, 50] }))), ["KNEE_BACK"]));
t("front view: no knee judgement", () => assert.deepEqual(judge(leg({ knee: [-8, 50], fwd: [0, 0] })), []));
t("toes up the shin", () => assert.ok(kinds(judge(leg({ heel: [-4, 106], toe: [14, 84], planted: false }))).includes("FOOT_UP")));
t("planted toe up", () => assert.ok(kinds(judge(leg({ fwd: [0, 0], heel: [-6, 108], toe: [18, 96] }))).includes("FOOT_UP")));
t("foot points backwards", () => assert.ok(kinds(judge(leg({ heel: [6, 108], toe: [-24, 108] }))).includes("FOOT_BACK")));
t("thigh / shin ratio", () => assert.deepEqual(kinds(judge(leg({ knee: [6, 30] }))), ["LEG_RATIO"]));
t("creature leg: ratio against its drawn rest ratio", () => { assert.deepEqual(kinds(judge(leg({ creature: true, restRatio: 1 }))), []); assert.deepEqual(kinds(judge(leg({ knee: [6, 30], creature: true, restRatio: 1 }))), ["LEG_RATIO"]); });
t("drawnFold skips the ankle-angle FOOT_UP", () => { const g = leg({ toe: [0, 80], heel: [0, 108], planted: false }); assert.ok(kinds(judge(g)).includes("FOOT_UP")); assert.ok(!kinds(judge({ ...g, drawnFold: true })).includes("FOOT_UP")); });
t("creature leg: ratio only with its own band", () => { assert.deepEqual(kinds(judge(leg({ knee: [6, 30], creature: true }))), []); assert.deepEqual(kinds(judge(leg({ knee: [6, 30], creature: true, ratio: [0.6, 1.0] }))), ["LEG_RATIO"]); });
t("short leg, not for creatures", () => { assert.ok(kinds(judge(leg({ headH: 60 }))).includes("LEG_SHORT")); assert.deepEqual(judge(leg({ headH: 60, creature: true })), []); });
t("foreshortened leg: no length", () => assert.deepEqual(judge(leg({ headH: 60, fore: 0.6 })), []));
t("pelvis outside both planted feet", () => {
  assert.deepEqual(pairJudge([leg({ pelvis: [10, 0] }), leg({ owner: "a.R", pelvis: [10, 0] })]), []);
  assert.deepEqual(kinds(pairJudge([leg({ pelvis: [60, 0] }), leg({ owner: "a.R", pelvis: [60, 0] })])), ["FOOT_OFF"]);
});
t("horse hind leg: the hock bends back, in front is the fault", () => { const h = { creature: true, kind: "hock" }; assert.deepEqual(kinds(judge(leg({ knee: [-20, 50], ...h }))), []); assert.deepEqual(kinds(judge(leg({ knee: [20, 50], ...h }))), ["HOCK_FRONT"]); });
t("a hoof in the air may fold back", () => { const g = leg({ heel: [6, 108], toe: [-24, 108] }); assert.ok(!kinds(judge({ ...g, swing: true })).includes("FOOT_BACK")); });
t("a gallop has its own pop limit", () => { assert.deepEqual(popJudge(leg({ popPx: 200 }), leg({ knee: [80, 50] })), []); assert.deepEqual(kinds(popJudge(leg({ popPx: 70 }), leg({ knee: [80, 50] }))), ["LEG_POP"]); });
t("knee pop", () => assert.deepEqual(kinds(popJudge(leg(), leg({ knee: [80, 50] }))), ["LEG_POP"]));

// a head of 100 px (eyes 50 above the chin) whose chin is at y = 900: ten head heights of picture below it
const hd = (o = {}) => ({ owner: "gran", head: [500, 850], jaw: [500, 900], headH: 50, k: 1, rot: 0, ...o }), who = (r) => r.out.map((f) => f.owner);
t("LEGLESS: room below the head and no leg logged", () => assert.deepEqual(who(legless([hd()], [])), ["gran"]));
t("LEGLESS: a body that ends at the belt (Rozafa's aunt, 2.92), not one framed above it (2.0)", () => { assert.deepEqual(who(legless([hd({ head: [500, 552], jaw: [500, 752] })], [])), ["gran"]); assert.deepEqual(who(legless([hd({ head: [500, 920], jaw: [500, 1120] })], [])), []); });
t("LEGLESS: her own legs clear her, somebody else's do not", () => { assert.deepEqual(who(legless([hd()], [leg({ owner: "gran.L" })])), []); assert.deepEqual(who(legless([hd()], [leg({ owner: "mei.L" })])), ["gran"]); assert.deepEqual(who(legless([hd({ owner: "kenji-old" })], [leg({ owner: "kenji.L" })])), []); });
t("LEGLESS: close-up, out of the picture, lying, tiny, creature", () => assert.deepEqual(who(legless([hd({ head: [500, 1400], jaw: [500, 1650] }), hd({ head: [500, -80], jaw: [500, 20] }), hd({ rot: 90 }), hd({ jaw: [500, 860] }), hd({ creature: true })], [])), []));
t("LEGLESS: own units need o, else NOT PLACED", () => { const e = hd({ head: [0, -5], jaw: [0, 0], k: 10 }); assert.equal(legless([e], []).unplaced, 1); assert.deepEqual(who(legless([{ ...e, o: [500, 900] }], [])), ["gran"]); });
t("feet under a gown (logFeet): two clear the figure, one alone is ONE_FOOT, unless it says so", () => {
  const log = (feet, o) => { globalThis.__LEGLOG = []; logFeet("gran", feet, o); const l = globalThis.__LEGLOG; globalThis.__LEGLOG = null; return l; }, f = { ankle: [480, 1700], heel: [470, 1730], tip: [520, 1735] }, k = (l) => legless([hd()], l).out.map((q) => q.kind);
  assert.deepEqual(k(log([f, f])), []); assert.deepEqual(k(log([f])), ["ONE_FOOT"]); assert.deepEqual(k(log([f], { alone: true })), []); assert.deepEqual(k([]), ["LEGLESS"]);
  assert.deepEqual(log([f, f]).flatMap(judge), []);
  assert.equal(triage([{ id: "S07", kind: "ONE_FOOT", owner: "gran#0", t0: 1, t1: 1 }], parseWarns("intended * * * nobody walks in this film\n").rules).untriaged.length, 1);
});
t("LEGLESS: a line for all shots does not count, one per shot does", () => {
  const row = { id: "S07", kind: "LEGLESS", owner: "gran#0", t0: 1, t1: 1 }, n = (x) => triage([row], parseWarns(x).rules).untriaged.length;
  assert.equal(n("intended * * * nobody walks in this film\n"), 1); assert.equal(n("intended S7 LEGLESS gran she sits behind the table\n"), 0);
});
t("LEGLESS: --look draws every framing", () => assert.equal(lookCells([{ id: "S07", kind: "LEGLESS", owner: "gran#0", t0: 1, t1: 1 }, { id: "S07", kind: "LEGLESS", owner: "gran#1", t0: 3, t1: 3 }]).length, 2));

t("triage: intended, real, untriaged, stale, bad lines", () => {
  const { rules, bad } = parseWarns("intended S1 ARM_SHORT girl.R  the arm points at the camera\nreal S2 KNEE_BACK * fix in lib\nintended S9 * * nothing here any more\nintended S3 * * too short\n# comment\n");
  assert.equal(bad.length, 1);
  const T = triage([{ id: "S1", kind: "ARM_SHORT", owner: "girl.R#0" }, { id: "S2", kind: "KNEE_BACK", owner: "girl.L#0" }, { id: "S4", kind: "FOOT_UP", owner: "x#0" }], rules);
  assert.equal(T.intended.length, 1); assert.equal(T.real.length, 1); assert.equal(T.untriaged.length, 1); assert.equal(T.stale.length, 1);
});

// the gate end to end on a tiny board: one figure whose left knee bends backwards in shot B
const here = dirname(fileURLToPath(import.meta.url)), dir = mkdtempSync(join(tmpdir(), "limbgate-")), board = join(dir, "board.mjs");
writeFileSync(board, `import { logArm, logLeg } from ${JSON.stringify(pathToFileURL(resolve(here, "lib/limbs.mjs")).href)};
export const TIMELINE = [{ id: "A", at: 0, end: 1 }, { id: "B", at: 1, end: 2 }];
export function draw(t) {
  logArm({ owner: "m.R", shoulder: [0, 0], elbow: [0, 40], wrist: [0, 78], headH: 30 });
  const kx = t >= 1 ? -8 : 6;
  logLeg({ owner: "m.L", hip: [0, 100], knee: [kx, 150], ankle: [0, 200], heel: [-6, 208], toe: [24, 208], headH: 30, fwd: [1, 0], planted: true, pelvis: [0, 100] });
  logLeg({ owner: "m.R", hip: [0, 100], knee: [6, 150], ankle: [0, 200], heel: [-6, 208], toe: [24, 208], headH: 30, fwd: [1, 0], planted: true, pelvis: [0, 100] });
  return "<svg/>";
}
`);
const keep = mkdtempSync(join(tmpdir(), "limbkeep-")), G = await gate(board, { keep });
t("gate FAILs on an untriaged finding", () => { assert.equal(G.pass, false); assert.ok(G.untriaged.some((r) => r.kind === "KNEE_BACK" && r.id === "B")); });
writeFileSync(join(dir, "board.limb-warns.txt"), "intended B KNEE_BACK m.L  a test pose, bent on purpose\n");
const G2 = await gate(board, { keep });
t("gate PASSes once triaged intended", () => assert.equal(G2.pass, true, G2.text));
writeFileSync(join(dir, "board.limb-warns.txt"), "real B KNEE_BACK m.L  fix it\n");
t("the same code is measured once: a new triage line reads the kept findings", () => { assert.equal(G.known, false); assert.equal(G2.known, true); assert.deepEqual(G2.rows, G.rows); assert.match(G2.text, /same code/); });
const print = fingerprint(board); writeFileSync(join(dir, "part.mjs"), "export const a = 1;\n");
t("one changed file beside the board = a new measurement", () => assert.notEqual(fingerprint(board), print));
const G4 = await gate(board, { keep }), G5 = await gate(board, { keep, fresh: true });
t("changed code and --fresh measure again", () => { assert.equal(G4.known, false); assert.equal(G5.known, false); assert.deepEqual(G4.rows, G.rows); });
const G3 = await gate(board, { keep });
t("a real line blocks", () => { assert.equal(G3.pass, false); assert.equal(G3.real.length, 1); });
rmSync(dir, { recursive: true, force: true }); rmSync(keep, { recursive: true, force: true });

t("light timeline: windows, fade, keys, cues, flicker stays in range", () => {
  const L = lightTimeline({ lamp: { on: [[2, 5]], fade: 0.5 }, hearth: { keys: [[0, 1], [10, 1], [12, 0]] }, candle: { level: 0.8, flicker: { hz: 7, amt: 0.2 } } });
  assert.equal(L.level("lamp", 1), 0); assert.equal(L.level("lamp", 3), 1); assert.equal(L.level("lamp", 6), 0); assert.ok(L.level("lamp", 1.75) > 0 && L.level("lamp", 1.75) < 1);
  assert.equal(L.level("hearth", 11), 0.5); assert.equal(L.on("hearth", 12.5), false);
  for (let x = 0; x < 3; x += 0.033) { const v = L.level("candle", x); assert.ok(v >= 0.8 * 0.8 - 1e-9 && v <= 0.8 + 1e-9); assert.equal(v, L.level("candle", x)); }
  assert.deepEqual(L.cues().map((c) => `${c.t}${c.name}${c.to}`), ["2lampon", "5lampoff", "12hearthoff"]);
});
t("cut-state table: start = previous end; diffs at cuts", () => {
  const TL = [{ id: "S1", at: 0, end: 2 }, { id: "S2", at: 2, end: 4 }, { id: "S3", at: 4, end: 6 }];
  const story = (x) => ({ door: x >= 4 ? "open" : "shut", stone: { holder: x > 1 ? "girl.R" : "floor" } });
  const C = cutTable(TL, story);
  assert.deepEqual(C.start("S2"), { door: "shut", stone: { holder: "girl.R" } });
  assert.deepEqual(C.rows.map((r) => r.diff.length), [0, 1]); assert.match(C.report()[0], /S2>S3\s+door: shut -> open/);
});
t("a bare shot id S5 matches the gates' S05 (and S05 still matches)", () => {
  const { rules } = parseWarns("intended S5 ARM_POP devil* burst by design here\nintended S12 LEG_POP * a framing cut here");
  const T = triage([{ id: "S05", kind: "ARM_POP", owner: "devil.R#0" }, { id: "S12", kind: "LEG_POP", owner: "girl.L#0" }, { id: "S15", kind: "ARM_POP", owner: "devil.R#0" }], rules);
  assert.equal(T.intended.length, 2); assert.equal(T.untriaged.length, 1); assert.equal(T.untriaged[0].id, "S15");
});
t("--look: one cell per shot + limb, at the finding's middle, all kinds in the label, in film order", () => {
  const C = lookCells([{ id: "S2", kind: "ARM_POP", owner: "girl.R#0", t0: 4, t1: 5 }, { id: "S2", kind: "HAND_POP", owner: "girl.R#1", t0: 4.6, t1: 5 }, { id: "S1", kind: "LEG_POP", owner: "m.L", t0: 1, t1: 1 }, { id: "*", kind: "NO_LEGS", owner: "*", t0: 0, t1: 0 }]);
  assert.deepEqual(C, [{ t: 1, label: "S1 m.L", kinds: ["LEG_POP"] }, { t: 4.5, label: "S2 girl.R", kinds: ["ARM_POP", "HAND_POP"] }]);
});
t("--list: one look line per open shot + kind + owner; left as it is it decides nothing, turned into intended it does", () => {
  const rows = [{ id: "S05", kind: "ARM_POP", owner: "kara.R#1", t0: 9, t1: 9, text: "wrist moves 80 px" }, { id: "S05", kind: "ARM_POP", owner: "kara.R#0", t0: 8, t1: 9, text: "wrist moves 90 px" }, { id: "S02", kind: "KNEE_BACK", owner: "kara.leg0#0", t0: 2, t1: 3, text: "knee" }];
  const L = openList(rows), P = parseWarns(L); assert.equal(L.trim().split("\n").length, 2); assert.match(L, /^look S02 KNEE_BACK kara\.leg0 /);
  assert.equal(P.rules.length, 0); assert.equal(P.bad.length, 0); assert.equal(triage(rows, P.rules).untriaged.length, 3);
  const done = parseWarns(L.replace(/^look (.*?)  #.*$/gm, "intended $1 looked at, a fast leap")); assert.equal(done.bad.length, 0); assert.equal(triage(rows, done.rules).intended.length, 3);
});
t("--look: open findings come first and are marked", () => {
  const C = lookCells([{ id: "S1", kind: "ARM_POP", owner: "a", t0: 1, t1: 1 }, { id: "S9", kind: "ARM_POP", owner: "a", t0: 9, t1: 9, open: true }]);
  assert.deepEqual(C.map((c) => [c.label, !!c.open]), [["S9 a", true], ["S1 a", false]]);
});
t("codeTree: same files = same tree, committed or not; any change or new file = another; no git = null", () => {
  const d = mkdtempSync(join(tmpdir(), "gate-t-")), git = (...a) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...a], { cwd: d, stdio: "ignore" });
  try {
    assert.equal(codeTree(d), null);
    git("init", "-q"); mkdirSync(join(d, "tools")); writeFileSync(join(d, "tools/a.mjs"), "1"); writeFileSync(join(d, ".gitignore"), "out/\n"); git("add", "-A"); git("commit", "-qm", "a");
    const a = codeTree(d); assert.ok(a); assert.equal(codeTree(d), a);
    writeFileSync(join(d, "tools/a.mjs"), "2"); const b = codeTree(d); assert.notEqual(b, a);
    git("add", "-A"); git("commit", "-qm", "b"); assert.equal(codeTree(d), b);          // committing the checked state keeps the verdict
    writeFileSync(join(d, "tools/new.mjs"), "3"); assert.notEqual(codeTree(d), b);       // a new file counts too
    writeFileSync(join(d, "notes.md"), "x"); rmSync(join(d, "tools/new.mjs")); assert.equal(codeTree(d), b);   // text outside the code does not
  } finally { rmSync(d, { recursive: true, force: true }); }
});
t("the stamp: only the same key reads it, and no key (--lib, --warns, no git) never does", () => {
  const b = "gate-selftest-board.mjs", f = stampFile(b);
  try {
    assert.equal(passKey("T"), "T"); assert.equal(passKey("T", { libs: ["x"] }), null); assert.equal(passKey("T", { warns: "w" }), null); assert.equal(passKey(null), null);
    writePass(b, null, "limbgate: PASS"); assert.equal(readPass(b, null), null);
    writePass(b, "T", "limbgate: PASS  3\nmore"); assert.equal(readPass(b, "T"), "limbgate: PASS  3"); assert.equal(readPass(b, "U"), null); assert.equal(readPass(b, null), null);
  } finally { rmSync(f, { force: true }); }
});
t("SILENT_HANDS: a file that draws hands and tells nobody is named; one that logs, or is drawn by a rig that logs, is not", () => {
  const draw = 'export function sHand(x, y) {\n  return shp([[x, y]], "#777", 3);\n}\n', by = (o) => silentFiles(new Map(Object.entries(o))).map((x) => `${x.f} ${x.names}`);
  assert.deepEqual(by({ "/l/beast.mjs": draw, "/l/scene.mjs": 'import { sHand } from "./beast.mjs";\nimport { man } from "./man.mjs";\n', "/l/man.mjs": "logArm({});\n" }), ["/l/beast.mjs sHand"]);   // the man logs, the beast does not
  assert.deepEqual(by({ "/l/beast.mjs": draw + "export function longArm(P) { logArm({ shoulder: P[0] }); }\n" }), []);
  assert.deepEqual(by({ "/l/part.mjs": draw, "/l/rig.mjs": 'import { sHand,\n  more } from "./part.mjs";\nlogHand({});\n' }), []);
  assert.deepEqual(by({ "/l/part.mjs": draw, "/l/rig.mjs": 'import { sHand } from "./part.mjs";\nimport { arm } from "./arm.mjs";\n', "/l/arm.mjs": "logArm({});\n" }), []);   // the rig's arm logs
  assert.deepEqual(by({ "/l/part.mjs": draw, "/l/look.mjs": 'export { sHand } from "./part.mjs";\n', "/l/rig.mjs": 'import { sHand } from "./look.mjs";\nlogArm({});\n' }), []);   // passed on by a look file
  assert.deepEqual(handDrawers("const hand = 3;\nconst clawAt = [1, 2];\n// function paw(x) { return shp(x); }\nconst gripHand = (t) => man({ x: t });\n"), []);
});
console.log(`limbgate-selftest: ${ok} ok`);

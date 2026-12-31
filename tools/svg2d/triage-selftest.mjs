// Self-test for triage.mjs (fix-pass triage, 11 Dec 2026): node tools/svg2d/triage-selftest.mjs
import { parsePrecheck, parseSol, triageRows } from "./triage.mjs";
import { parseWarns } from "./limbgate.mjs";

let bad = 0;
const ok = (name, cond) => { console.log(`${cond ? "ok  " : "FAIL"} ${name}`); if (!cond) bad++; };

const PRE = `# Pre-Sol check
## armcheck (exit 0)

\`\`\`
4.07-4.07 s  WARN ARM_RATIO  shot S03  demon.L#0  upper/forearm 0.32 (limit 0.75-1.33)  (1 sample)
4.07-4.07 s  WARN ARM_RATIO  shot S03  demon.R#0  upper/forearm 0.32 (limit 0.75-1.33)  (1 sample)
11.97-16.25 s  WARN CROSS  shot S07  wang.L#0  0.54 head widths over the midline  (2 samples)
22.82-22.82 s  WARN ARM_POP  shot S09  taoist.R#0  wrist moves 185.72 px in 1/12 s (limit 60)  (2 samples) intended: the strike
40.00-40.00 s  WARN ARM_POP  shot S17  demon.L#0  wrist moves 106.23 px in 1/12 s (limit 60)  (2 samples)
\`\`\`

## framecheck (exit 1)

\`\`\`
83.30-84.70  FAIL FACE_EDGE     f0 face up to 71% outside the frame  [shot S38]
\`\`\`

## cutcheck (exit 0)

\`\`\`
2.10 s  WARN CUT_REACH  cut S01 -> S02  demon.L  wrist -2.27 -> -0.55 head heights: the hand jumps across the cut
\`\`\`
`;
const SOL = `1. **BLOCKING** | 11.95–16.28 | \`shot-S07.jpg\`, \`phone.jpg\` | Boots hang below the robe.
2. **VISIBLE** | 83.20–84.00 | \`shot-S38.jpg\` | Her face is cut at the edge.`;

const rows = parsePrecheck(PRE);
ok("parses every finding line (7)", rows.length === 7);
ok("framecheck [shot S38] form is read", rows.some((r) => r.kind === "FACE_EDGE" && r.shot === 38 && r.level === "FAIL"));
ok("a cut line goes to the shot after the cut", rows.find((r) => r.kind === "CUT_REACH").shot === 2);
const sol = parseSol(SOL);
ok("Sol items parsed with level, span and shots", sol.length === 2 && sol[0].level === "BLOCKING" && sol[0].shots[0] === 7 && sol[0].spans[0][0] === 11.95);
const cx = parseSol("1. S03–S04 | 7.03–8.08 s | girl face | VISIBLE\n11. S29 | 77.40–81.48 s and 81.5 s | the eye | BLOCKING");
ok("Codex form 'n. S03–S04 | time | what | LEVEL' is read", cx.length === 2 && cx[0].shots.join() === "3,4" && cx[1].level === "BLOCKING" && cx[1].shots[0] === 29 && cx[0].spans[0][1] === 8.08);

const { rules } = parseWarns("intended S17 ARM_POP demon.L the claw slap is the beat itself\n");
const t = triageRows(rows, rules, sol);
ok("an 'intended:' note on the line is left out", !t.items.some((i) => i.kind === "ARM_POP" && i.shot === 9));
ok("an intended line in the warns file is left out", !t.items.some((i) => i.shot === 17));
ok("left and right arm, same fault = ONE item", t.items.filter((i) => i.kind === "ARM_RATIO").length === 1 && t.merged === 1);
ok("a line in a Sol item's shot and time is marked near it, and stays an item", t.items.find((i) => i.shot === 7).sol === 1);
ok("FAIL lines are never dropped", t.items.some((i) => i.level === "FAIL" && i.shot === 38));
ok("nothing undecided is lost (4 items, 2 decided)", t.items.length === 4 && t.decided.length === 2);

// slicecheck: only the builder's own shots, intended lines left out, head findings triaged by the same warns file
const { pick, shotsOfSlice } = await import("./slicecheck.mjs");
const R = (id, kind, owner = "girl#0") => ({ id, kind, owner, t0: 1, t1: 2, text: "x" });
const limb = { real: [R("S03", "KNEE_BACK")], untriaged: [R("S04", "ARM_POP"), R("S09", "ARM_POP")], intended: [R("S03", "ARM_SHORT")] };
const P = pick(limb, [R("S04", "NECK_POP"), R("S04", "HEAD_TILT", "silbon#0"), R("S12", "NECK_GAP")], parseWarns("intended S04 HEAD_TILT silbon the bow is the pose itself\n").rules, [3, 4]);
ok("slicecheck keeps only its shots", P.real.length === 1 && P.untriaged.length === 1 && P.untriaged[0].id === "S04");
ok("slicecheck leaves intended head lines out", P.head.length === 1 && P.head[0].kind === "NECK_POP" && P.intended === 2);
ok("slicecheck reads a slice's shots", shotsOfSlice("{ shot: 3, a }, { shot: 4 }, { shot: 3 }").join() === "3,4");
// withShots: the checkers get a board with only these shots, the same draw, and nothing is left behind
const { withShots } = await import("./slicecheck.mjs"), { mkdtempSync, writeFileSync: wf, readdirSync, rmSync: rm } = await import("node:fs"), { tmpdir } = await import("node:os"), { join: jn } = await import("node:path"), { pathToFileURL: url } = await import("node:url");
const sd = mkdtempSync(jn(tmpdir(), "slice-")), sb = jn(sd, "board.mjs");
wf(sb, `export const TIMELINE = [{ id: "S01", at: 0, end: 1 }, { id: "S02A", at: 1, end: 2 }, { id: "S02B", at: 2, end: 3 }, { id: "S12", at: 3, end: 4 }];\nexport const draw = (t) => "t" + t;\n`);
const part = await withShots(sb, [2], async (f) => { const m = await import(url(f).href); return { ids: m.TIMELINE.map((x) => x.id).join(), d: m.draw(1.5) }; });
ok("slicecheck draws only its shots, framings too", part.ids === "S02A,S02B" && part.d === "t1.5");
ok("slicecheck leaves no file behind", readdirSync(sd).join() === "board.mjs");
rm(sd, { recursive: true, force: true });

console.log(bad ? `${bad} FAIL` : "all ok");
process.exit(bad ? 1 : 0);

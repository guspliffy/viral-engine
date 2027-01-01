// Limb gate (4 Dec 2026, Jonny on the Tokoloshe final: "arms, hands, legs and feet dont look weird or glitched"). Tokoloshe went
// out with 157 arm WARNs waved through as "0 FAIL". From now on a full render waits until every limb finding is a decision:
//   node tools/svg2d/limbgate.mjs <board.mjs> [--lib <lib.mjs> ...] [--warns <file>] [--look <out prefix>] [--list <file>] [--fresh]
// --look draws every "intended" finding at its own moment (one cell per shot + limb, straight from the board) on contact sheets. READ them
// before the farm: Teke Teke (22 Dec 2026) shipped arms and boots that an "intended" line had waved through, La Lechuza had one too.
// Findings with no line yet are drawn first, marked OPEN (Say "black", 24 Dec 2026: 74 reasons had to be typed before the gate drew a
// single picture, so the verdict came before the look). --list <file> writes one "look ..." line per open finding: look, then change
// "look" to "intended" + a why, or to "real". A "look" line decides nothing, so a list left as it is keeps the gate on FAIL.
// Runs armcheck, handcheck, legcheck and contactcheck's foot kinds (FOOT_FLOAT / SINK / SLIDE / GLIDE) on the board (no render),
// then reads the triage file (default: the board path with .mjs -> .limb-warns.txt). One line per decision:
//   intended <shot|*> <KIND|*> <owner|*>  <why, in words>      the pose is meant (a strip around the time was looked at)
//   real     <shot|*> <KIND|*> <owner|*>  <note>               a glitch: blocks until the finding is gone (fix it in the lib)
// Cuts inside one shot (framings A / B): export const CUTS = [seconds] in the board, then no pop is measured over them.
// Owners match exactly, or by prefix up to "#" ("girl.R" matches "girl.R#0"), "*" anywhere is a wildcard. "#" starts a comment.
// A board that logs no arm or no leg at all gets a NO_ARMS / NO_LEGS finding: a line says why (e.g. "intended * NO_LEGS * only
// heads and hands in this video"), so a rig that is silent to the checks can't slip through.
// LEGLESS (a figure with room below it and no legs) needs a line per shot: "intended * ..." does not count for it. The Yellow Weasel (29 Dec
// 2026) went out with nine such pictures behind one "intended * NO_LEGS *" line.
// SILENT_HANDS (The Satori, 31 Dec 2026: the gate said PASS while the monster's own hands were logged nowhere; once logged, 43 findings and
// 3 real faults came up: a loose hand at the edge, a hand turned round, a claw at the edge): a file of the film draws hands, paws or claws
// and calls no logArm / logHand. Log them (a creature: judge its findings by eye), or a line per file: "intended * SILENT_HANDS <file> <why>".
// Result: PASS when every finding has an "intended" line and no "real" line matches; otherwise FAIL with the untriaged list and
// the strips command to look at them. REMEMBERS (24 Dec 2026, Egle: the same 8 minutes ran three times, the last time inside farm.mjs):
// the findings are kept in out/.limbgate/ under a fingerprint of every source file the board can reach (tools/svg2d + the board's
// folder), so a second run on the same code only reads the triage file again; one changed letter measures anew. --fresh measures anyway.
// render.mjs (full render) and farm.mjs call gate() and stop on FAIL (--force "<why>" over it).
import { resolve, dirname, basename, join } from "node:path";
import { availableParallelism, tmpdir } from "node:os";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { armcheck } from "./armcheck.mjs";
import { handcheck } from "./handcheck.mjs";
import { legcheck } from "./legcheck.mjs";
import { contactcheck } from "./contactcheck.mjs";

export const FOOT_KINDS = /^FOOT_(FLOAT|SINK|SLIDE|GLIDE)$/;
export const warnsPath = (board) => resolve(board).replace(/\.mjs$/, "") + ".limb-warns.txt";
const glob = (p) => new RegExp("^" + p.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$");
// shot ids: the gates log "S05", triage.mjs and people write "S5": a bare S<n> matches both (Jersey Devil, 11 Dec 2026: ten
// "S5" lines matched nothing and the limb gate failed on findings the director had already decided)
const shotGlob = (p) => /^S\d+$/i.test(p) ? new RegExp(`^S0*${+p.slice(1)}$`) : glob(p);

// one "look" line per shot + kind + owner that has no verdict, in film order, with the seconds and the measured text behind "#"
export function openList(untriaged) {
  const M = new Map();
  for (const r of [...untriaged].sort((a, b) => a.t0 - b.t0)) { const k = `look ${r.id} ${r.kind} ${String(r.owner).split("#")[0]}`; if (!M.has(k)) M.set(k, `${k}  # at ${r.t0.toFixed(2)} s: ${String(r.text ?? "").replace(/#/g, "")}`); }
  return [...M.values()].join("\n") + (M.size ? "\n" : "");
}
export function parseWarns(text) {
  const out = [], bad = [];
  text.split("\n").forEach((raw, i) => {
    const l = raw.replace(/#(?![\d])(.*)$/, "").trim();   // "# comment"; keeps owner#0
    if (!l) return;
    if (/^look\s/.test(l)) return;   // still open: the finding itself stays untriaged
    const m = l.match(/^(intended|real)\s+(\S+)\s+(\S+)\s+(\S+)\s*(.*)$/);
    if (!m) { bad.push(`line ${i + 1}: "${raw.trim()}" (want: intended|real <shot> <KIND> <owner> <why>)`); return; }
    if (m[1] === "intended" && m[5].trim().split(/\s+/).filter(Boolean).length < 3) { bad.push(`line ${i + 1}: an intended line needs a why of 3+ words`); return; }
    out.push({ verdict: m[1], shot: shotGlob(m[2]), kind: glob(m[3]), owner: m[4], everywhere: m[2] === "*", why: m[5].trim(), line: i + 1, used: 0 });
  });
  return { rules: out, bad };
}
const ownerHit = (rule, owner) => { const o = String(owner); return rule.owner === "*" || o === rule.owner || o.split("#")[0] === rule.owner || glob(rule.owner).test(o); };
export function triage(rows, rules) {
  const untriaged = [], real = [], intended = [];
  for (const r of rows) {
    const hits = rules.filter((x) => !(/^(LEGLESS|ONE_FOOT)$/.test(r.kind) && x.everywhere && x.verdict === "intended") && x.shot.test(String(r.id)) && x.kind.test(r.kind) && ownerHit(x, r.owner));
    hits.forEach((x) => x.used++);
    if (hits.some((x) => x.verdict === "real")) real.push(r); else if (hits.length) intended.push(r); else untriaged.push(r);
  }
  return { untriaged, real, intended, stale: rules.filter((x) => !x.used) };
}

// what --look draws: one cell per shot + limb, at the middle of its first finding; the label carries every kind it was let through for
export function lookCells(intended) {
  const M = new Map();
  for (const r of intended) { if (r.id === "*") continue; const o = String(r.owner).split("#")[0], k = `${r.id} ${o}${r.kind === "LEGLESS" ? " " + r.t0.toFixed(1) + " s" : ""}`, c = M.get(k); if (!c) M.set(k, { t: +((r.t0 + r.t1) / 2).toFixed(3), label: k, kinds: [r.kind], ...(r.open ? { open: true } : {}) }); else if (!c.kinds.includes(r.kind)) c.kinds.push(r.kind); if (c && r.open) c.open = true; }
  return [...M.values()].sort((a, b) => !!b.open - !!a.open || a.t - b.t);
}
// 380 px a cell (La Llorona, 30 Dec 2026): at 236 px a hand is about 25 px, and three hands bent the wrong way + a wrist thread in
// pieces went past the reader; drawn at 380 px all four were seen at once
export async function look(board, cells, out, { w = 380, cols = 4, rows = 2 } = {}) {
  const B = await import(pathToFileURL(resolve(board)).href), h = Math.round(w * (B.H ?? 1920) / (B.W ?? 1080)), n = cols * rows, files = [];
  mkdirSync(dirname(resolve(out)), { recursive: true });
  const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: w, height: h } }), sh = await b.newPage({ viewport: { width: cols * (w + 2), height: rows * (h + 2) } });
  for (let i = 0; i < cells.length; i += n) {
    const im = [];
    for (const c of cells.slice(i, i + n)) { await pg.setContent(`<body style="margin:0"><style>svg{display:block}body>svg{width:${w}px;height:${h}px}</style>${B.HEAD ?? ""}${B.draw(c.t)}</body>`); im.push([(await pg.screenshot({ type: "jpeg", quality: 88 })).toString("base64"), c]); }
    await sh.setContent(`<body style="margin:0;background:#111;display:flex;flex-wrap:wrap;align-content:flex-start;font:11px sans-serif;color:#fff">${im.map(([u, c]) => `<div style="position:relative;margin:1px;width:${w}px;height:${h}px"><img src="data:image/jpeg;base64,${u}" width=${w} height=${h}><b style="position:absolute;left:0;bottom:0;background:#000c;padding:1px 3px">${c.open ? "<i style=\"color:#ff6\">OPEN</i> " : ""}${c.t} s ${c.label}<br>${c.kinds.join(" ")}</b></div>`).join("")}</body>`);
    await sh.evaluate(() => Promise.all([...document.images].map((x) => x.decode())));
    files.push(`${out}-${String(i / n).padStart(2, "0")}.jpg`); await sh.screenshot({ path: files.at(-1), type: "jpeg", quality: 80 });
  }
  await b.close(); return files;
}

// One verdict per state of the code (Count the brothers, 24 Dec 2026): the gate had just passed (8 min 40 with its look sheets) and the
// farm ran all of it once more on the same files. A PASS leaves a stamp in out/ with the git tree of tools/ + storyboards/ + assets/ as
// they lie on the disk, committed or not; farm.mjs skips the second run only when that tree is still the same.
export const stampFile = (board) => resolve("out", "gates", `limb-${basename(board, ".mjs")}-${createHash("sha1").update(resolve(board)).digest("hex").slice(0, 8)}.json`);
export function codeTree(dir = process.cwd()) {   // null = git can't say: then nothing is skipped
  const tmp = mkdtempSync(join(tmpdir(), "gate-")), env = { ...process.env, GIT_INDEX_FILE: join(tmp, "index") };
  const git = (...args) => execFileSync("git", args, { cwd: dir, env, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  try {
    const root = git("rev-parse", "--show-toplevel"), at = ["tools", "storyboards", "assets"].filter((d) => existsSync(join(root, d)));
    if (!at.length) return null;
    copyFileSync(resolve(dir, execFileSync("git", ["rev-parse", "--git-path", "index"], { cwd: dir, encoding: "utf8" }).trim()), env.GIT_INDEX_FILE);   // a copy of the real index: git then reads only files that changed
    execFileSync("git", ["add", "-A", "--", ...at], { cwd: root, env, stdio: "ignore" });
    return git("write-tree");
  } catch { return null; } finally { rmSync(tmp, { recursive: true, force: true }); }
}
export const passKey = (tree, { libs = [], warns = null } = {}) => tree && !libs.length && !warns ? tree : null;   // only the plain run counts, the one the farm does
export function writePass(board, key, text) { if (!key) return; const f = stampFile(board); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify({ key, text: text.split("\n")[0] }) + "\n"); }
export function readPass(board, key) { try { const s = JSON.parse(readFileSync(stampFile(board), "utf8")); return key && s.key === key ? s.text : null; } catch { return null; } }

// the fingerprint: name + content of every code and data file under tools/svg2d and the board's own folder, + the extra libs.
// The triage file is not in it: it changes no measurement. Nor are the small boards slicecheck.mjs puts there for a
// moment: a builder beside us may take his away while we read.
const SVG2D = dirname(fileURLToPath(import.meta.url)), SOURCE = /\.(mjs|js|json)$/;
export function fingerprint(board, libs = []) {
  const h = createHash("sha256"), seen = new Set();
  const add = (f) => { if (!seen.has(f)) { seen.add(f); h.update(f + "\0"); h.update(readFileSync(f)); h.update("\0"); } };
  const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) { const f = join(d, e.name); if (e.isDirectory()) { if (e.name !== "node_modules") walk(f); } else if (SOURCE.test(e.name) && !e.name.startsWith(".slicecheck-")) add(f); } };
  h.update(resolve(board) + "\0" + libs.join("\0") + "\0"); walk(SVG2D); walk(dirname(resolve(board))); add(resolve(board)); libs.forEach((l) => add(resolve(l)));
  return h.digest("hex").slice(0, 24);
}
// a file's code -> the names of the functions that draw a hand, paw or claw; and does the file tell the checks about limbs at all?
const LOGS = /\blog(Arm|Hand|Leg|Limb|Big|A)\b|\b(attachedArm|mittHand)\b/, bare = (code) => code.replace(/^\s*\/\/.*$/gm, "");
export function handDrawers(code) {
  const s = bare(code), at = [...s.matchAll(/^(?:export )?(?:function|const) (\w+)/gm)];
  return at.filter((m, i) => /^\w*([Hh]and|[Pp]aw|[Cc]law)s?$/.test(m[1]) && /\b(limb|shp|fill|line|brush|sp)\(|<path/.test(s.slice(m.index, at[i + 1]?.index))).map((m) => m[1]);
}
// files = Map(path -> code) of one film: which hand drawers does nobody log? A file counts as heard when it logs, or builds on a part that
// does, or when a RIG that imports it is heard. A scene, board or stage that imports it proves nothing: the people beside the beast log too.
export function silentFiles(files) {
  const deps = new Map([...files].map(([f, c]) => [f, [...c.matchAll(/^\s*(?:import|export)\b[^"'`;]*?["'](\.[^"']+\.mjs)["']/gm)].map((m) => resolve(dirname(f), m[1]))])), own = new Set([...files].filter(([, c]) => LOGS.test(bare(c))).map(([f]) => f));
  const logs = (f) => own.has(f) || (deps.get(f) ?? []).some((d) => own.has(d));   // one step only: over many steps every look file reaches some rig that logs
  const rigs = new Map(); for (const [f, D] of deps) if (!/scene|board|stage|film/.test(basename(f))) for (const d of D) rigs.set(d, [...(rigs.get(d) ?? []), f]);
  const heard = (f, seen = new Set()) => logs(f) || (rigs.get(f) ?? []).some((r) => !seen.has(r) && (seen.add(r), heard(r, seen)));   // up through look files that only pass it on
  return [...files].filter(([f]) => !heard(f)).map(([f, c]) => ({ f, names: handDrawers(c) })).filter((x) => x.names.length);
}
// Which of them does the film really call? Node counts the calls itself (precise coverage), in three moments of every shot.
export async function silentcheck(board) {
  const { Session } = await import("node:inspector/promises"), S = new Session(); S.connect();
  await S.post("Profiler.enable"); await S.post("Profiler.startPreciseCoverage", { callCount: true, detailed: false });
  const B = await import(pathToFileURL(resolve(board)).href), url = (r) => r.url.startsWith("file:") && !r.url.includes("/node_modules/");
  const take = async () => (await S.post("Profiler.takePreciseCoverage")).result.filter(url), files = new Map(), rows = new Map(); let silent = null;
  if (B.SUBS && "on" in B.SUBS) B.SUBS.on = false;
  for (const r of await take()) files.set(fileURLToPath(r.url), "");
  for (const f of files.keys()) files.set(f, readFileSync(f, "utf8"));
  silent = new Map(silentFiles(files).map((x) => [x.f, new Set(x.names)])); if (!silent.size) return { rows: [] };
  for (const sh of B.TIMELINE) for (const u of [.1, .5, .9]) {
    const t = sh.at + (sh.end - sh.at) * u; B.draw(t);
    for (const r of await take()) { const N = silent.get(fileURLToPath(r.url)); if (!N) continue;
      for (const q of r.functions) if (N.has(q.functionName) && q.ranges[0].count > 0) { const k = `${sh.id}|${r.url}`, w = rows.get(k) ?? { id: sh.id, kind: "SILENT_HANDS", owner: basename(fileURLToPath(r.url), ".mjs"), t0: t, t1: t, names: new Set() }; w.t1 = t; w.names.add(q.functionName); rows.set(k, w); } }
  }
  S.disconnect();
  return { rows: [...rows.values()].map(({ names, ...w }) => ({ ...w, text: `${[...names].join(", ")} draws here and no arm or hand is logged: no check has judged it` })) };
}

// The checks don't need each other, so they run in threads side by side, the slow one (armcheck's walk along every elbow) in parts (30 Dec 2026,
// Nyi Roro Kidul: one after the other the gate took 3 min 43, and it runs again after every change of the drawing). Each thread loads the
// board itself: the same moments, the same findings.
const CHECKS = { armcheck, handcheck, legcheck, contactcheck, silentcheck: (b) => silentcheck(b) };
const aside = ([check, opts]) => new Promise((ok, no) => {
  const w = new Worker(new URL(import.meta.url), { workerData: { limbgate: { check, opts } }, execArgv: [] });
  w.once("message", (json) => ok(JSON.parse(json))); w.once("error", no); w.once("exit", () => no(new Error(`limbgate: ${check} ended without an answer`)));
});
if (!isMainThread && workerData?.limbgate) { const { check, opts: { board, ...o } } = workerData.limbgate; parentPort.postMessage(JSON.stringify(await CHECKS[check](board, o))); }

async function measure(board, libs) {
  const n = Math.max(1, Math.min(6, availableParallelism())), jobs = [["handcheck", { libs }], ["contactcheck", { libs }], ["armcheck", { libs, flips: false }], ["legcheck", { libs }], ["silentcheck", {}], ...Array.from({ length: n }, (_, i) => ["armcheck", { libs, flips: [i, n] }])], got = [];
  const next = async () => { while (got.length < jobs.length) { const i = got.push(null) - 1; got[i] = await aside([jobs[i][0], { board, ...jobs[i][1] }]); } };
  await Promise.all(Array.from({ length: n }, next));
  const [H, C, A, L, Q, ...flips] = got; A.rows = [...A.rows, ...flips.flatMap((f) => f.rows)].sort((a, b) => a.t0 - b.t0 || a.kind.localeCompare(b.kind));
  const rows = [
    ...A.rows.map((r) => ({ ...r, check: "armcheck" })), ...H.rows.map((r) => ({ ...r, check: "handcheck" })), ...L.rows.map((r) => ({ ...r, check: "legcheck" })),
    ...C.rows.filter((r) => FOOT_KINDS.test(r.kind)).map((r) => ({ ...r, owner: r.key, check: "contactcheck" })),
  ];
  if (!A.nArms) rows.push({ id: "*", kind: "NO_ARMS", owner: "*", t0: 0, t1: 0, text: "no arm was logged: armcheck judged nothing", check: "limbgate" });
  rows.push(...Q.rows.map((r) => ({ ...r, check: "limbgate" })));
  if (!L.nLegs) rows.push({ id: "*", kind: "NO_LEGS", owner: "*", t0: 0, t1: 0, text: "no leg was logged: legcheck judged nothing", check: "limbgate" });
  return rows;
}

export async function gate(board, { libs = [], warns = null, fresh = false, keep = "out/.limbgate" } = {}) {
  const store = join(keep, fingerprint(board, libs) + ".json"), known = !fresh && existsSync(store);
  const rows = known ? JSON.parse(readFileSync(store, "utf8")) : await measure(board, libs);
  if (!known) { mkdirSync(keep, { recursive: true }); writeFileSync(store, JSON.stringify(rows)); }
  const file = warns ?? warnsPath(board), have = existsSync(file);
  const { rules, bad } = parseWarns(have ? readFileSync(file, "utf8") : "");
  const T = triage(rows, rules), pass = !T.untriaged.length && !T.real.length && !bad.length;
  const line = (r) => `${r.t0.toFixed(2)}-${r.t1.toFixed(2)} s  ${r.kind}  shot ${r.id}  ${r.owner}  ${r.text}  [${r.check}]`;
  const shots = [...new Set([...T.untriaged, ...T.real].map((r) => r.id).filter((s) => s !== "*"))].join(",");
  const text = [
    `limbgate: ${pass ? "PASS" : "FAIL"}  ${rows.length} limb findings: ${T.intended.length} intended, ${T.real.length} real, ${T.untriaged.length} untriaged  (${have ? file : file + " does not exist yet"})`,
    ...(known ? ["limbgate: same code as an earlier run, findings read from " + store + " (--fresh measures again)"] : []),
    ...bad.map((b) => `limbgate: BAD ${b}`),
    ...T.real.map((r) => "REAL       " + line(r)), ...T.untriaged.map((r) => "UNTRIAGED  " + line(r)),
    ...T.stale.map((x) => `limbgate: NOTE line ${x.line} of the triage file matches nothing now (fixed? delete it)`),
    ...(T.intended.length ? [`limbgate: READ the intended ones once before the farm: node tools/svg2d/limbgate.mjs ${board} --look out/limbs`] : []),
    ...(shots ? [`look at them in motion: node tools/svg2d/strips.mjs ${board} <draft.mp4> <outdir> --fps 12 --shots ${shots}`,
      `all of them as pictures, OPEN ones first: --look out/limbs; as a list to fill in: --list ${file}`,
      `then add a line per finding to ${file}: "intended <shot> <KIND> <owner> <why>" or fix it in the lib ("real" lines block until it is gone)`] : []),
  ].join("\n");
  return { pass, rows, ...T, bad, file, text, known };
}

if (isMainThread && import.meta.url === pathToFileURL(process.argv[1]).href) {   // a thread of measure() sees the same argv
  const a = process.argv.slice(2), o = { lib: [], warns: null, look: null, list: null, fresh: false }, pos = [];
  for (let i = 0; i < a.length; i++) { if (a[i] === "--lib") o.lib.push(a[++i]); else if (a[i] === "--warns") o.warns = a[++i]; else if (a[i] === "--look") o.look = a[++i]; else if (a[i] === "--list") o.list = a[++i]; else if (a[i] === "--fresh") o.fresh = true;
    else if (a[i].startsWith("--")) { console.error(`limbgate: unknown option ${a[i]} (this gate always checks the whole film; for a few shots: node tools/svg2d/slicecheck.mjs <board.mjs> --shots 3,4)`); process.exit(2); } else pos.push(a[i]); }
  if (!pos[0]) { console.log("usage: limbgate.mjs <board.mjs> [--lib <lib.mjs> ...] [--warns <file>] [--look <out prefix>] [--list <file>] [--fresh]"); process.exit(2); }
  const key = passKey(codeTree(), { libs: o.lib, warns: o.warns }), r = await gate(pos[0], { libs: o.lib, warns: o.warns, fresh: o.fresh });
  console.log(r.text);
  if (r.pass) writePass(pos[0], key, r.text);   // key read BEFORE the run: a file changed meanwhile makes it useless
  if (o.look) { const f = await look(pos[0], lookCells([...[...r.untriaged, ...r.real].map((q) => ({ ...q, open: true })), ...r.intended]), o.look); console.log(f.length ? `limbgate: ${f.length} sheet(s) to read: ${f.join(" ")}` : "limbgate: no finding to look at"); }
  if (o.list) { if (existsSync(o.list)) { console.error(`limbgate: ${o.list} exists, not written over`); process.exit(2); } writeFileSync(o.list, openList(r.untriaged)); console.log(`limbgate: open findings -> ${o.list} ("look" lines: look first, then "intended ... <why>" or "real")`); }
  process.exit(r.pass ? 0 : 1);
}

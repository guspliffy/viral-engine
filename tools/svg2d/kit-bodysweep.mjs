// Body sweep (9 Dec 2026): proves bodyOf's safe ranges (lib/kit/skeleton.mjs BODY_RANGE) and draws the example bodies.
//   node tools/svg2d/kit-bodysweep.mjs [--quick] [--jobs 4] [--only <substr>]   run from the repo root; exit 1 on any NEW finding
//   node tools/svg2d/kit-bodysweep.mjs --sheet [out.jpg]                          the sheet: 6 example bodies + lean + compact, front / three-quarter / profile, MANNEQUIN skin
// The sweep: for each body (one field at its min / mid / max, 6 mixed extreme corners, 24 seeded pseudo-random samples over all ranges at once, the 6 example bodies, the presets; on the lean AND the
// compact base) every kit move of moves.mjs (the kit-selftest MOVE_CASES, at yaw 0 / 45 / 90, sampled every 4th frame) is drawn on a floor and judged by armcheck, handcheck, legcheck and the foot kinds
// of contactcheck (= limbgate's four), no browser. A finding is NEW when the same (shot, kind, owner) is not found on the BASE set's same move. One line per body: spec, findings per check, new.
// This file is also the board the checks import (W, H, TIMELINE, draw); draw() reads the body from globalThis.__BODY.
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createRequire } from "node:module";
import { drawFigure, MANNEQUIN, PROPS, BODY_RANGE, BODY_SPECS, bodyOf, bodyClamps, stand, walk, sitToStand, reach, lieInBed, turn, kneel, crawl, climbStairs, hagWalk, stumble, fall, recoil, propOf } from "./lib/kit.mjs";
import { surface } from "./lib/contacts.mjs";

export const W = 1080, H = 1920, FPS = 30;
const FLOOR = 1560, K = 100, N = (v) => Math.round(v * 10) / 10;
// the kit-selftest MOVE_CASES (every move of moves.mjs with its options), one pose function per case
const CASES = [
  ["stand", (t, p) => stand(t, { contra: 1, blinks: [1] }, p)], ["stand-contra", (t, p) => stand(t, { contra: -1 }, p)],
  ["walk-quiet", (t, p) => walk(t, { gait: "quiet", steps: 3 }, p)], ["walk-shut", (t, p) => walk(t, { gait: "shut", steps: 2 }, p)], ["walk-back", (t, p) => walk(t, { gait: "back" }, p)],
  ["walk-run", (t, p) => walk(t, { gait: "run", steps: 3 }, p)],
  ["sit-up", (t, p) => sitToStand(t, { t0: 0.3, dir: "up" }, p)], ["sit-down", (t, p) => sitToStand(t, { t0: 0.3, dir: "down" }, p)],
  ["reach", (t, p) => reach(t, { t0: 0.3, back: 2 }, p)], ["bed", (t, p) => lieInBed(t, { peek: 1, peekAt: 0.5 }, p)],
  ["turn-180", (t, p) => turn(t, { from: 0, to: 180, t0: 0.3 }, p)], ["turn-45", (t, p) => turn(t, { from: 0, to: 45, t0: 0.3 }, p)],
  ["kneel-down", (t, p) => kneel(t, { t0: 0.2, dir: "down" }, p)], ["kneel-up", (t, p) => kneel(t, { t0: 0.2, dir: "up" }, p)], ["kneel-one", (t, p) => kneel(t, { t0: 0.2, knees: "one" }, p)],
  ["kneel-over", (t, p) => kneel(t, { t0: 0.2, lean: 1 }, p)], ["kneel-over-up", (t, p) => kneel(t, { t0: 0.2, lean: 1, dir: "up" }, p)],
  ["crawl", (t, p) => crawl(t, {}, p)], ["crawl-4", (t, p) => crawl(t, { steps: 2 }, p)],
  ["stairs-up", (t, p) => climbStairs(t, { t0: 0.2 }, p)], ["stairs-down", (t, p) => climbStairs(t, { t0: 0.2, dir: "down" }, p)],
  ["hag-walk", (t, p) => hagWalk(t, {}, p)],
  ["stumble", (t, p) => stumble(t, { t0: 0.64 }, p)], ["fall", (t, p) => fall(t, { t0: 0.2 }, p)], ["fall-from-stumble", (t, p) => fall(t, { t0: 1.6, from: (tt) => stumble(tt, { t0: 0.64 }, p) }, p)],
  ["recoil", (t, p) => recoil(t, { t0: 0.2 }, p)],
];
const YAWS = [0, 45, 90], DUR = 4;
const SHOTS = CASES.flatMap(([id, f]) => YAWS.map((yaw) => ({ id: `${id}@${yaw}`, f, yaw }))).filter((s) => !process.env.SWEEP_MOVES || new RegExp(process.env.SWEEP_MOVES).test(s.id));   // SWEEP_MOVES=<regex>: only those shots (debugging)
let t0_ = 0;
export const TIMELINE = SHOTS.map((s) => { const r = { id: s.id, at: t0_, end: t0_ + DUR, cut: "time" }; t0_ += DUR; return r; });
export const SUBS = { on: false };
export function draw(time) {
  const P = globalThis.__BODY ?? "lean";
  let i = Math.min(SHOTS.length - 1, Math.max(0, Math.floor(time / DUR))); const sh = SHOTS[i], lt = Math.min(Math.max(time - TIMELINE[i].at, 0), DUR - 1e-6), sn = Math.sin(sh.yaw * Math.PI / 180);
  const z0 = sh.f(0, P).root[2], z1 = sh.f(DUR, P).root[2], floor = surface("floor", [0, FLOOR], [W, FLOOR]);   // a walker travels: centre its middle on the frame
  const at = { x: 540 - (z0 + z1) / 2 * sn * K, y: FLOOR, k: K, yaw: sh.yaw, dz: 0, owner: "b", floor };
  const ch = { name: "b", prop: P, skin: MANNEQUIN, look: "legend" };
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#1b1a26"/>` + drawFigure(ch, sh.f(lt, P), at) + `</svg>`;
}

// ---- the bodies
const LCG = (seed) => { let a = seed >>> 0; return () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; }; };
const FIELDS = Object.keys(BODY_RANGE), BASES = ["lean", "compact"];
const mid = (k) => (BODY_RANGE[k][0] + BODY_RANGE[k][1]) / 2;
export function bodyList(quick = false) {
  if (process.env.SWEEP_SPEC) return [{ name: "custom", base: JSON.parse(process.env.SWEEP_SPEC).base ?? "lean", spec: JSON.parse(process.env.SWEEP_SPEC) }];   // SWEEP_SPEC='{"heads":8}': judge this one body (debugging)
  const out = [];
  for (const base of BASES) {
    out.push({ name: `${base}`, base, spec: { base } });
    for (const k of FIELDS) for (const [tag, v] of [["min", BODY_RANGE[k][0]], ["mid", mid(k)], ["max", BODY_RANGE[k][1]]]) if (base === "lean" || tag !== "mid") out.push({ name: `${base}/${k}=${tag}`, base, spec: { base, [k]: v } });
    const r = LCG(7);
    const corners = [FIELDS.map(() => 0), FIELDS.map(() => 1), ...[1, 2, 3, 4].map(() => FIELDS.map(() => (r() < 0.5 ? 0 : 1)))];
    corners.forEach((bits, i) => out.push({ name: `${base}/corner${i + 1}`, base, spec: { base, ...Object.fromEntries(FIELDS.map((k, j) => [k, BODY_RANGE[k][bits[j]]])) } }));
  }
  const r = LCG(20261209);
  for (let i = 0; i < 24; i++) out.push({ name: `${BASES[i % 2]}/rand${String(i + 1).padStart(2, "0")}`, base: BASES[i % 2], spec: { base: BASES[i % 2], ...Object.fromEntries(FIELDS.map((k) => [k, +(BODY_RANGE[k][0] + r() * (BODY_RANGE[k][1] - BODY_RANGE[k][0])).toFixed(3)])) } });
  for (const n of Object.keys(BODY_SPECS)) out.push({ name: `example/${n}`, base: BODY_SPECS[n].base ?? "lean", spec: BODY_SPECS[n], P: PROPS[n] });
  return quick ? out.filter((b, i) => i % 5 === 0 || b.name.startsWith("example/")) : out;
}

// ---- the checks (in process): rows keyed check|shot|kind|owner
async function findings(P) {
  globalThis.__BODY = P;
  const here = fileURLToPath(import.meta.url), every = 4 / FPS;
  const { armcheck } = await import("./armcheck.mjs"), { handcheck } = await import("./handcheck.mjs"), { legcheck } = await import("./legcheck.mjs"), { contactcheck } = await import("./contactcheck.mjs");
  const FOOT = /^FOOT_(FLOAT|SINK|SLIDE|GLIDE)$/, out = { arm: new Map(), hand: new Map(), leg: new Map(), foot: new Map() };
  const put = (m, rows, pick = () => true) => { for (const r of rows) if (pick(r)) m.set(`${r.id}|${r.kind}|${r.owner ?? r.key}`, r.text); };
  put(out.arm, (await armcheck(here, { every })).rows); put(out.hand, (await handcheck(here, { every })).rows); put(out.leg, (await legcheck(here, { every })).rows);
  put(out.foot, (await contactcheck(here, { every })).rows, (r) => FOOT.test(r.kind));
  globalThis.__BODY = null;
  return out;
}
const baseCache = new Map();
// a finding is NEW when the body is WORSE than the base on that move: the base's worst overshoot of that kind over all the move's yaws and both limbs is the bar (a camera yaw or the left arm instead of the right is
// the same 3D pose seen differently, not a new glitch; the base itself sits on some limits, e.g. a kneel's elbow pops at 70 px), and the body is over it by more than TOL (a share of the limit). A kind the base never
// shows on that move, or one with no number (HAND_SNAP, KNEE_BACK ...) the base does not show, is new as soon as it is over its limit. (9 Dec 2026: was keyed on the exact shot + limb, which called a short body's
// 67 px kneel pop "new" because the base's 74 px pop was on the other arm.) SIZE kinds (bone length in head heights) are a property of the range, not of a move: counted apart, never failing (the report lists them).
export const TOL = 0.1, SIZE = /^(LEG_SHORT|LEG_LONG|ARM_SHORT|ARM_LONG)$/;
const over = (text) => {   // how far past its limit a finding is, as a share of the limit; Infinity when the text has no "(limit ...)"
  const m = /\(limit ([\d.]+)(?:-([\d.]+))?\)/.exec(text), v = /-?[\d.]+/.exec(text.replace(/^\S*\//, ""));
  if (!m || !v) return Infinity;
  const x = Math.abs(+v[0]), lo = +m[1], hi = m[2] != null ? +m[2] : lo;
  return x > hi ? (x - hi) / hi : x < lo ? (lo - x) / lo : 0;
};
const baseBar = (B) => { const m = new Map(); for (const c of Object.keys(B)) for (const [k, text] of B[c]) { const [id, kind] = k.split("|"), q = `${c}|${id.split("@")[0]}|${kind}`, o = over(text); m.set(q, Math.max(m.get(q) ?? 0, o)); } return m; };
async function judgeBody(b) {
  const P = b.P ?? bodyOf(b.spec), base = b.base ?? "lean";
  if (!baseCache.has(base)) baseCache.set(base, await findings(PROPS[base]));
  const F = await findings(P), B = baseCache.get(base);
  if (process.env.SWEEP_DUMP) for (const c of Object.keys(F)) for (const [k, text] of F[c]) console.error(`DUMP ${b.name} ${c}|${k}|${text}`);   // every finding of the body (debugging)
  const row = { name: b.name, spec: b.spec, clamped: bodyClamps(b.spec), counts: {}, fresh: [], marginal: 0, size: 0 };
  const bar = baseBar(B);
  for (const c of Object.keys(F)) {
    row.counts[c] = F[c].size;
    for (const [k, text] of F[c]) {
      const [id, kind] = k.split("|"), q = `${c}|${id.split("@")[0]}|${kind}`, ov = over(text), b0 = bar.get(q);
      if (SIZE.test(kind)) row.size++;
      else if (ov > (b0 ?? 0) + (/^FOOT_/.test(kind) ? 1 : TOL)) row.fresh.push(`${c}|${k}|${text}`);
      else if (!B[c].has(k)) row.marginal++;
    }
  }
  row.baseCounts = Object.fromEntries(Object.keys(B).map((c) => [c, B[c].size]));
  return row;
}
const line = (r) => `${r.name.padEnd(26)} arm ${r.counts.arm} hand ${r.counts.hand} leg ${r.counts.leg} foot ${r.counts.foot} (base ${r.baseCounts.arm}/${r.baseCounts.hand}/${r.baseCounts.leg}/${r.baseCounts.foot})  new ${r.fresh.length} (+${r.marginal} marginal, ${r.size} size)${r.clamped.length ? ` clamped ${r.clamped.map((x) => x.join(":")).join(" ")}` : ""}  ${JSON.stringify(r.spec).replace(/"/g, "")}`;

// ---- the sheet: front, three-quarter, profile of the 6 examples + the presets, MANNEQUIN skin, one k for all (heights compare)
async function sheet(out) {
  const require = createRequire(resolve("tools/svg2d/render.mjs")), { chromium } = require("playwright");
  const names = [...Object.keys(BODY_SPECS), "lean", "compact"], VIEWS = [["front", 0], ["3/4", 45], ["profile", 90]], k = 46, cw = 250, ch_ = 450, top = 60;
  let svg = "";
  names.forEach((nm, c) => VIEWS.forEach(([vn, yaw], r) => {
    const x = c * cw + cw / 2, y = top + r * ch_ + ch_ - 40, P = PROPS[nm], pose = stand(0.5, { contra: 1 }, P);
    svg += `<line x1="${c * cw + 10}" y1="${y}" x2="${c * cw + cw - 10}" y2="${y}" stroke="#3a3858" stroke-width="2"/>` + drawFigure({ name: "s", prop: P, skin: MANNEQUIN, look: "legend" }, pose, { x, y, k, yaw, dz: 0, owner: `s${c}${r}` });
    svg += `<text x="${c * cw + 12}" y="${top + r * ch_ + 24}" font-family="sans-serif" font-size="16" fill="#8a86b0">${vn}</text>`;
  }));
  names.forEach((nm, c) => { const P = propOf(PROPS[nm]); svg += `<text x="${c * cw + cw / 2}" y="30" font-family="sans-serif" font-size="20" font-weight="700" fill="#e8e6f6" text-anchor="middle">${nm}</text><text x="${c * cw + cw / 2}" y="50" font-family="sans-serif" font-size="13" fill="#8a86b0" text-anchor="middle">${P.H} heads, legs ${(P.hip / P.H).toFixed(2)}, sw ${P.sw}</text>`; });
  const Wd = names.length * cw, Hd = top + 3 * ch_;
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: Wd, height: Hd } });
  await page.setContent(`<html><body style="margin:0;background:#1b1a26"><svg xmlns="http://www.w3.org/2000/svg" width="${Wd}" height="${Hd}" viewBox="0 0 ${Wd} ${Hd}"><rect width="${Wd}" height="${Hd}" fill="#1b1a26"/>${svg}</svg></body></html>`);
  mkdirSync(dirname(out), { recursive: true });
  const png = out.replace(/\.jpg$/, ".png");
  await page.screenshot({ path: png, clip: { x: 0, y: 0, width: Wd, height: Hd } }); await browser.close();
  await new Promise((res, rej) => spawn("convert", [png, "-quality", "88", out]).on("exit", (c) => (c ? rej(new Error("convert " + c)) : res())));
  console.log("sheet", out);
}

// ---- main
async function main() {   // not awaited at the top level: the checks import this module as the board, which must finish evaluating first
  const a = process.argv.slice(2), has = (f) => a.includes(f), val = (f, d) => (a.includes(f) ? a[a.indexOf(f) + 1] : d);
  if (has("--sheet")) { await sheet(a[a.indexOf("--sheet") + 1]?.startsWith("--") === false ? a[a.indexOf("--sheet") + 1] : "/mnt/project-files/videos/old-cartoon/crime-base/bodies-sweep.jpg"); process.exit(0); }
  if (has("--worker")) {   // child: bodies i, i + jobs, ... as JSON lines
    const [i, jobs] = val("--worker", "0/1").split("/").map(Number), list = bodyList(has("--quick")).filter((b, j) => j % jobs === i && (!val("--only") || new RegExp(val("--only")).test(b.name)));
    for (const b of list) console.log(JSON.stringify(await judgeBody(b)));
    process.exit(0);
  }
  const jobs = +val("--jobs", 4), rows = [], extra = [...a.filter((x) => x === "--quick"), ...(val("--only") ? ["--only", val("--only")] : [])];
  await Promise.all(Array.from({ length: jobs }, (_, i) => new Promise((res) => {
    const p = spawn("node", [fileURLToPath(import.meta.url), "--worker", `${i}/${jobs}`, ...extra], { stdio: ["ignore", "pipe", "inherit"] }); let buf = "";
    p.stdout.on("data", (d) => { buf += d; let j; while ((j = buf.indexOf("\n")) >= 0) { const l = buf.slice(0, j); buf = buf.slice(j + 1); try { const r = JSON.parse(l); rows.push(r); console.log(line(r)); const hist = {}; for (const f of r.fresh) { const q = f.split("|")[2]; hist[q] = (hist[q] ?? 0) + 1; } if (r.fresh.length) console.log("    NEW kinds " + JSON.stringify(hist)); for (const f of r.fresh.slice(0, process.env.SWEEP_ALL ? 999 : 3)) console.log("    NEW " + f.slice(0, 200)); } catch { console.log(l); } } });
    p.on("exit", res);
  })));
  const bad = rows.filter((r) => r.fresh.length);
  console.log(`kit-bodysweep: ${rows.length} bodies x ${SHOTS.length} shots (${CASES.length} moves x ${YAWS.length} yaws), ${bad.length} bodies with new findings (${bad.reduce((s, r) => s + r.fresh.length, 0)} findings)`);
  if (bad.length) console.log("FAIL: " + bad.map((r) => r.name).join(", "));
  process.exit(bad.length ? 1 : 0);
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) main();

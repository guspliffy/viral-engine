// Malloy (SomeOnesCrime, Iron Mike), code-drawn board INFRA. Contract: BOARD-CONTRACT.md (one owner per file; parts = malloy-p1a ... p3b, each `export const shots`).
//   node tools/svg2d/board-render.mjs storyboards/series/crime/malloy/malloy.mjs <out-subs.mp4> [<out-nosubs.mp4>]
//   Stills: node storyboards/series/crime/malloy/mal-still.mjs <outdir> <t | sID | sID@frac> ...   Strip: mal-strip.mjs <sID> <outdir> [fps]
// Parts load with a guarded dynamic import (file missing = no shots). A gap in the timeline (> 0.02 s, also before the first and
// after the last framing) throws, unless env MAL_PARTIAL=1: then each gap is a flat dark grey (#2a2622) frame with no text.
// A part that fails to load throws too (under MAL_PARTIAL=1 it is warned about and skipped, so one broken file does not stop the others).
// Frame = <svg viewBox 1080x1920> black page + <g camera>body</g> + caption + </svg>. Before fn every crime-malloy lib's resetIds() runs.
// Caption: a framing's cap is used as given; an OMITTED cap (undefined) keeps the last cap given for the same line; cap null = none.
// Time: T / x.t = seconds on the 1x timeline, u = seconds since the framing's start. Exports: W H FPS DUR HEAD TIMELINE LINE LINES KIT SUBS parts probe draw (+ AT ORDER).
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";

export const W = 1080, H = 1920, FPS = 30, DUR = 120.85;
const VO = "out/malloy/vo", SPEC = JSON.parse(readFileSync("storyboards/series/crime/malloy/lines.json", "utf8"));
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const PARTIAL = process.env.MAL_PARTIAL === "1";
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, w) => a + (b - a) * w;
const E = (v) => { const x = clamp(v); return x * x * (3 - 2 * x); };
const lin = (v) => clamp(v);
const tr = (pairs, v) => { if (v <= pairs[0][0]) return pairs[0][1]; for (let i = 1; i < pairs.length; i++) if (v <= pairs[i][0]) { const [a, x] = pairs[i - 1], [b, y] = pairs[i]; return x + (y - x) * (v - a) / (b - a); } return pairs[pairs.length - 1][1]; };

// ---------------------------------------------------------------- voices (SHOT-SPEC-P1 section 0 table: absolute starts, never trimmed; end = start + wav length)
export const AT = { L01: 0.10, L02: 1.85, L03: 5.80, L04: 8.68, L05: 11.97, L06: 14.66, L07: 18.06, L08: 21.62, L09: 27.40, L10: 32.49, L11: 36.62, L12: 40.85, L13: 43.66, L14: 48.40, L15: 50.21, L16: 54.03, L17: 55.55, L18: 60.22, L19: 63.64, L20: 69.82, L21: 71.93, L22: 74.69, L23: 78.13, L24: 80.16, L25: 83.67, L26: 86.85, L27: 90.27, L28: 93.98, L29: 95.79, L30: 100.78, L31: 104.07, L32: 108.20, L33: 112.86, L34: 116.33 };
const wavSec = (f) => { const b = readFileSync(f); let p = 12, rate = 0; while (p + 8 <= b.length) { const id = b.toString("ascii", p, p + 4), n = b.readUInt32LE(p + 4); if (id === "fmt ") rate = b.readUInt32LE(p + 16); if (id === "data") return Math.min(n, b.length - p - 8) / rate; p += 8 + n + (n & 1); } throw new Error("no data chunk in " + f); };
export const LINE = {};
for (const [id, who, text] of SPEC.lines) {
  const wf = `${VO}/${id}.words.json`, af = `${VO}/${id}.wav`;
  if (!existsSync(wf) || !existsSync(af)) throw new Error(`missing voice ${id} (copy /mnt/project-files/videos/old-cartoon/crime-malloy/vo/ to ${VO}/)`);
  if (AT[id] == null) throw new Error("no AT for " + id);
  const heard = JSON.parse(readFileSync(wf, "utf8")), rel = align(text.split(/\s+/), heard), len = wavSec(af);
  LINE[id] = { id, who, text, at: AT[id], len, end: AT[id] + len, rel, words: rel.map(([w, a, b]) => [w, AT[id] + a, AT[id] + b]) };   // words absolute 1x (K.LINE); rel = from the line start (captions)
}
export const ORDER = Object.keys(LINE).sort((a, b) => LINE[a].at - LINE[b].at);
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));

// ---------------------------------------------------------------- kit, faces
let T = 0, FACES = [];
const face = (x, y, r) => { FACES.push({ x, y, r }); };
export const KIT = { E, lin, clamp, lerp, tr, face, LINE, AT, DUR };
Object.defineProperty(KIT, "T", { get: () => T });
const f3 = (v) => +(+v).toFixed(3);

// ---------------------------------------------------------------- parts (guarded), resetIds of the malloy libs
const here = (f) => new URL(f, import.meta.url), have = (f) => existsSync(here(f));
async function load(f, imp) {
  if (!have(f)) return [];
  try { const m = await imp(); return Array.isArray(m.shots) ? m.shots : []; }
  catch (e) { if (PARTIAL) { console.warn(`malloy: part ${f} failed to load, skipped (MAL_PARTIAL=1): ${e.message}`); return []; } throw e; }
}
const PART_SHOTS = [
  await load("./malloy-p1a.mjs", () => import("./malloy-p1a.mjs")), await load("./malloy-p1b.mjs", () => import("./malloy-p1b.mjs")),
  await load("./malloy-p2a.mjs", () => import("./malloy-p2a.mjs")), await load("./malloy-p2b.mjs", () => import("./malloy-p2b.mjs")),
  await load("./malloy-p3a.mjs", () => import("./malloy-p3a.mjs")), await load("./malloy-p3b.mjs", () => import("./malloy-p3b.mjs")),
];
const RESET = [];
{
  const LIB = "../../../../tools/svg2d/lib/", seen = new Set();
  const add = async (n, imp) => { if (seen.has(n)) return; seen.add(n); if (!have(LIB + n)) return; try { const m = await imp(); if (typeof m.resetIds === "function") RESET.push(m.resetIds); } catch (e) { console.warn(`malloy: lib ${n} not loaded for resetIds: ${e.message}`); } };
  await add("crime-malloy-bar.mjs", () => import("../../../../tools/svg2d/lib/crime-malloy-bar.mjs"));
  await add("crime-malloy-barcams.mjs", () => import("../../../../tools/svg2d/lib/crime-malloy-barcams.mjs"));
  await add("crime-malloy-room.mjs", () => import("../../../../tools/svg2d/lib/crime-malloy-room.mjs"));
  await add("crime-malloy-out.mjs", () => import("../../../../tools/svg2d/lib/crime-malloy-out.mjs"));
  await add("crime-malloy-cast.mjs", () => import("../../../../tools/svg2d/lib/crime-malloy-cast.mjs"));
  await add("crime-malloy-mike.mjs", () => import("../../../../tools/svg2d/lib/crime-malloy-mike.mjs"));
  const dir = new URL(LIB, import.meta.url);   // any other crime-malloy-*.mjs lib (loaded by name; skipped when the snapshot has no copy)
  if (existsSync(dir)) for (const n of readdirSync(dir).filter((q) => /^crime-malloy-.*\.mjs$/.test(q)).sort()) await add(n, () => import(LIB + n));
}
export const parts_loaded = PART_SHOTS.map((a) => a.length);

// ---------------------------------------------------------------- timeline: parts sorted by `at`, gaps filled (partial) or thrown
const GAP = 0.02, GREY = "#2a2622";
const SHOTS = PART_SHOTS.flat().map((s) => ({ ...s })).sort((a, b) => a.at - b.at);
{
  const out = [], bad = [];
  const fill = (a, b) => { if (b - a > GAP) { if (PARTIAL) out.push({ id: "gap" + a.toFixed(2), at: a, end: b, gap: true, cap: null, fn: () => `<rect width="${W}" height="${H}" fill="${GREY}"/>` }); else bad.push(`gap ${a.toFixed(2)} -> ${b.toFixed(2)} (${(b - a).toFixed(2)} s, no framing)`); } };
  let prev = 0, pid = "start";
  for (const s of SHOTS) {
    if (!(s.end > s.at)) bad.push(`shot ${s.id} has no length`);
    if (s.at < prev - GAP) bad.push(`overlap ${pid} end ${prev.toFixed(2)} -> ${s.id} at ${s.at}`);
    else fill(prev, s.at);
    out.push(s); prev = Math.max(prev, s.end); pid = s.id;
  }
  fill(prev, DUR);
  if (bad.length) throw new Error("malloy timeline: " + bad.join("; ") + "  (set MAL_PARTIAL=1 while parts are missing)");
  SHOTS.length = 0; SHOTS.push(...out);
}
export const TIMELINE = SHOTS;
const shotAt = (time) => { let s = SHOTS[0]; for (const q of SHOTS) if (time >= q.at - 1e-9) s = q; return s; };

// the line a framing belongs to: biggest overlap with [at, end]
const capKey = (t) => (t || "").replace(/\|/g, " ").toLowerCase().replace(/[^a-z0-9 ]/g, "").trim().split(/\s+/).slice(0, 3).join(" ");
// a framing with its own cap belongs to the line whose text holds that cap (thread 6: S11 overlaps L07 more but shows L08's words)
const lineOfCap = (s) => { const k = s.cap?.ph && capKey(s.cap.ph); if (!k) return null; for (const id of ORDER) if (LINE[id].at < s.end + 1 && LINE[id].end > s.at - 1 && LINE[id].text.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").includes(k)) return LINE[id]; return null; };
const lineOfShot = (s) => { const lc = lineOfCap(s); if (lc) return lc; let best = null, bo = 0; for (const id of ORDER) { const ln = LINE[id], o = Math.min(s.end, ln.end + 0.25) - Math.max(s.at, ln.at - 0.04); if (o > bo) { bo = o; best = ln; } } return best; };
{
  const last = {};   // line id -> the last cap given
  for (const s of SHOTS) {
    if (s.gap) { s.line = null; s.capEff = null; continue; }
    const ln = lineOfShot(s); s.line = ln?.id ?? null;
    if (s.cap !== undefined && ln) last[ln.id] = s.cap;
    s.capEff = s.cap !== undefined ? s.cap : (ln ? last[ln.id] ?? null : null);
    if (ln && s.capEff?.ph && !ln.cap) ln.cap = s.capEff.ph;
    if (ln && s.cap?.ph && !(ln.caps ??= []).includes(s.cap.ph)) ln.caps.push(s.cap.ph);   // every distinct cap of a line, in order (thread 6: L29 lost "Time was nearly up.")
    if (ln?.caps?.length) ln.cap = ln.caps.join("|");
  }
  for (const ln of Object.values(LINE)) { ln.phrases = phrases(ln.rel, ln.text, ln.cap); ln.lastCap = last[ln.id] ?? null; }
}

// ---------------------------------------------------------------- captions (house style: captions.mjs, max 74 px, each word lit as spoken)
const holdEnd = (ln) => Math.min(ln.end + 0.25, ...SHOTS.filter((q) => q.at >= ln.end - 1e-6).map((q) => q.at));
const lineAtTime = (t) => { let k = null; for (const id of ORDER) { const ln = LINE[id]; if (t >= ln.at - 1e-9 && t < holdEnd(ln)) k = ln; } return k; };
const OPT = { maxFs: 74, width: 940, wrapAt: 19, reveal: true };
const capFor = (s, ln) => (s.line === ln.id ? s.capEff : ln.lastCap);   // a line's tail that runs into a framing of the next line keeps its own cap
const capOpts = (c) => ({ ...OPT, x: c.x ?? 540, y: c.y ?? 430, width: c.width ?? 940 });
function capBox(ph, c) {
  const o = capOpts(c), ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length;
  let k = ws.length;
  if (len(ws) > o.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const rows = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...rows.map(len)), fs = Math.min(o.maxFs, Math.round(o.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = rows.length * fs * 1.08 + 12;
  return { x0: o.x - w / 2, x1: o.x + w / 2, y0: o.y - h / 2, y1: o.y + h / 2 };
}
const phraseAt = (ln, t) => { const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i; return pi; };
function captions(t) {
  const s = shotAt(t), ln = lineAtTime(t), c = ln && capFor(s, ln); if (!c || phraseAt(ln, t) < 0) return "";
  return captionSvg(ln.phrases, t - ln.at, capOpts(c));
}
export const SUBS = { on: true };

// ---------------------------------------------------------------- one frame
function bodyAt(time) {
  for (const r of RESET) r();
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6), u = t - s.at;
  T = t; FACES = [];
  const x = { t, u, dur: s.end - s.at, s, K: KIT }, inner = s.fn(u, x);
  const c = s.cam ? s.cam(u, x) : {}, z = c.z ?? 1, cx = c.cx ?? 540, cy = c.cy ?? 960;
  const sc = (q) => ({ x: (q.x - cx) * z + 540, y: (q.y - cy) * z + 960, r: (q.r ?? 0) * z });   // faces: page px -> screen px
  const body = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#000"/>`
    + (z === 1 && cx === 540 && cy === 960 ? inner : `<g transform="translate(540 960) scale(${f3(z)}) translate(${f3(-cx)} ${f3(-cy)})">${inner}</g>`);
  return { body, shot: s.id, faces: FACES.map(sc), cam: { z, cx, cy } };
}
export function parts(time) { const b = bodyAt(time); return { pic: b.body, cap: captions(time), shot: b.shot, faces: b.faces, cam: b.cam }; }
export function probe(time) {
  const p = parts(time), ln = lineAtTime(time), s = shotAt(time), c = ln && capFor(s, ln);
  let caption = null, captionLine = null;
  if (SUBS.on && ln && p.cap && c) { const pi = phraseAt(ln, time); if (pi >= 0) { const b = capBox(ln.phrases[pi], c); caption = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }; captionLine = ln.id; } }
  return { shot: p.shot, faces: p.faces.map((q, i) => ({ id: "f" + i, x: q.x, y: q.y, r: q.r + 30 })), props: [], caption, captionLine };   // face circles padded by 30 px (caption rule)
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

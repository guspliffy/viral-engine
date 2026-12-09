// Crime base: the board INFRA every crime video shares (lifted unchanged from Malloy's malloy.mjs, Dec 2026, so no video writes it
// again). A video's board file is ~15 lines:
//   import { crimeBoard } from "../../../../tools/svg2d/lib/crime/board.mjs";
//   const B = await crimeBoard({ name: "malloy", dur: 120.85, at: { L01: 0.10, ... }, lines: "storyboards/series/crime/malloy/lines.json",
//     vo: "out/malloy/vo", parts: [new URL("./malloy-p1a.mjs", import.meta.url), ...], resets: [R.resetIds, ...] });
//   export const { W, H, FPS, DUR, HEAD, TIMELINE, LINE, LINES, ORDER, AT, KIT, SUBS, parts, probe, draw } = B;
// Run it like any board (tools/svg2d/board-render.mjs, farm.mjs, precheck). Env <NAME>_PARTIAL=1 (or BOARD_PARTIAL=1) while parts are
// missing: each gap is a flat dark grey frame. Malloy's rules stay as they were: gaps throw, a shot's cap belongs to the line whose
// text holds it, captions upper third via captions.mjs, faces kept for the caption rule. A part file exports `shots`:
//   [{ id, at, end, fn(u, x) -> svg body, cap: { ph, x, y } | null | undefined, cam?(u, x) -> { z, cx, cy } }]  (x = { t, u, dur, s, K: KIT })
// Every frame runs lib/crime/util.mjs resetIds() and each `resets` function first (the libs' per-frame id counters).
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { align, phrases, captionSvg } from "../captions.mjs";
import { resetIds as utilReset } from "./util.mjs";

export async function crimeBoard(cfg) {

const W = 1080, H = 1920, FPS = 30, DUR = cfg.dur, NAME = cfg.name || "board";
const VO = cfg.vo, SPEC = JSON.parse(readFileSync(cfg.lines, "utf8"));
const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const PARTIAL = process.env[NAME.toUpperCase() + "_PARTIAL"] === "1" || process.env.BOARD_PARTIAL === "1";
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, w) => a + (b - a) * w;
const E = (v) => { const x = clamp(v); return x * x * (3 - 2 * x); };
const lin = (v) => clamp(v);
const tr = (pairs, v) => { if (v <= pairs[0][0]) return pairs[0][1]; for (let i = 1; i < pairs.length; i++) if (v <= pairs[i][0]) { const [a, x] = pairs[i - 1], [b, y] = pairs[i]; return x + (y - x) * (v - a) / (b - a); } return pairs[pairs.length - 1][1]; };

// ---------------------------------------------------------------- voices (SHOT-SPEC-P1 section 0 table: absolute starts, never trimmed; end = start + wav length)
const AT = cfg.at;
const wavSec = (f) => { const b = readFileSync(f); let p = 12, rate = 0; while (p + 8 <= b.length) { const id = b.toString("ascii", p, p + 4), n = b.readUInt32LE(p + 4); if (id === "fmt ") rate = b.readUInt32LE(p + 16); if (id === "data") return Math.min(n, b.length - p - 8) / rate; p += 8 + n + (n & 1); } throw new Error("no data chunk in " + f); };
const LINE = {};
for (const [id, who, text] of SPEC.lines) {
  const wf = `${VO}/${id}.words.json`, af = `${VO}/${id}.wav`;
  if (!existsSync(wf) || !existsSync(af)) throw new Error(`missing voice ${id} (put the voice wavs + words.json in ${VO}/)`);
  if (AT[id] == null) throw new Error("no AT for " + id);
  const heard = JSON.parse(readFileSync(wf, "utf8")), rel = align(text.split(/\s+/), heard), len = wavSec(af);
  LINE[id] = { id, who, text, at: AT[id], len, end: AT[id] + len, rel, words: rel.map(([w, a, b]) => [w, AT[id] + a, AT[id] + b]) };   // words absolute 1x (K.LINE); rel = from the line start (captions)
}
const ORDER = Object.keys(LINE).sort((a, b) => LINE[a].at - LINE[b].at);
const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));

// ---------------------------------------------------------------- kit, faces
let T = 0, FACES = [];
const face = (x, y, r) => { FACES.push({ x, y, r }); };
const KIT = { E, lin, clamp, lerp, tr, face, LINE, AT, DUR };
Object.defineProperty(KIT, "T", { get: () => T });
const f3 = (v) => +(+v).toFixed(3);

// ---------------------------------------------------------------- parts (guarded), resets
async function load(f) {
  if (!existsSync(f)) return [];
  try { const m = await import(f.href ?? f); return Array.isArray(m.shots) ? m.shots : []; }
  catch (e) { if (PARTIAL) { console.warn(`${NAME}: part ${f} failed to load, skipped (partial): ${e.message}`); return []; } throw e; }
}
const PART_SHOTS = [];
for (const f of cfg.parts || []) PART_SHOTS.push(await load(f));
const RESET = [utilReset, ...(cfg.resets || [])];
const parts_loaded = PART_SHOTS.map((a) => a.length);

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
  if (bad.length) throw new Error(`${NAME} timeline: ` + bad.join("; ") + `  (set ${NAME.toUpperCase()}_PARTIAL=1 while parts are missing)`);
  SHOTS.length = 0; SHOTS.push(...out);
}
const TIMELINE = SHOTS;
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
const SUBS = { on: true };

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
function parts(time) { const b = bodyAt(time); return { pic: b.body, cap: captions(time), shot: b.shot, faces: b.faces, cam: b.cam }; }
function probe(time) {
  const p = parts(time), ln = lineAtTime(time), s = shotAt(time), c = ln && capFor(s, ln);
  let caption = null, captionLine = null;
  if (SUBS.on && ln && p.cap && c) { const pi = phraseAt(ln, time); if (pi >= 0) { const b = capBox(ln.phrases[pi], c); caption = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }; captionLine = ln.id; } }
  return { shot: p.shot, faces: p.faces.map((q, i) => ({ id: "f" + i, x: q.x, y: q.y, r: q.r + 30 })), props: [], caption, captionLine };   // face circles padded by 30 px (caption rule)
}
function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }
return { W, H, FPS, DUR, HEAD, AT, LINE, ORDER, LINES, KIT, TIMELINE, SUBS, parts_loaded, parts, probe, draw };
}

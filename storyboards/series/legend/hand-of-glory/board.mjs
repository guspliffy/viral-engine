// Legend: the Hand of Glory (England, 1790s), all-code recipe A (10 Dec 2026). Board core: times, voices, captions, slices.
//   node tools/svg2d/farm.mjs storyboards/series/legend/hand-of-glory/board.mjs --name legend-hand-of-glory --extra out/hand-of-glory/vo
// Times are 1x seconds (timing.json, from the final VoxCPM2 reads; posted = 1x / 1.08 by speed.mjs).
// Slices p1a.. p3c (SHOT-SPEC-P1/2/3.md; every p*.mjs beside this file is loaded) each export
//   shots = [{ shot: <n or "4b">, draw: (t, x) => svg }]    t = board time (1x s); x = the kit below
// draw returns the whole frame body (set, people, the Hand, LK.grade/vignette/grain); the board adds the root, LK.defs() and captions.
// Kit x: { u (shot-local s), t0, t1, shot, T ({ <shot>: t0, END }), face(x, y, r) (caption check),
//   talk(id, t) (0..1 mouth from the voice envelope: EVERY speaking on-screen mouth uses it), word(id, w, k) (board time of a spoken word's start), wordEnd(id, w, k), LINE }.
// A missing slice renders its shots black with the shot number (so parts can be built and rendered apart). HOG_PART=1|2|3 limits TIMELINE.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { LK } from "../../../../tools/svg2d/lib/legend-glory-sets.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";

export const W = 1080, H = 1920, FPS = 30;
const DIR = "storyboards/series/legend/hand-of-glory", VO = existsSync("out/hand-of-glory/vo") ? "out/hand-of-glory/vo" : "/mnt/project-files/videos/folklore-legend/hand-of-glory/vo";
const TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8")), SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const DUR = TIM.end;
export const T = Object.assign(Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), { END: TIM.end });   // { 1: t0, "4b": t0, ..., END }

function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
const capText = (text) => { const ws = text.split(/\s+/), tot = text.length, k = Math.ceil(tot / 36); if (k < 2) return text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) out.push([]); out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
const rows = (SPEC.lines ?? SPEC).filter((r) => Array.isArray(r));
const AT = Object.fromEntries(TIM.lines);
export const LINE = {};
for (const [id, who, text] of rows) {
  if (AT[id] == null) continue;
  const { sr, s } = readWav(`${VO}/${id}.wav`), hop = Math.round(sr / FPS), env = [];
  for (let i = 0; i < s.length; i += hop) { let a = 0; for (let j = i; j < Math.min(s.length, i + hop); j++) a += (s[j] / 32768) ** 2; env.push(Math.sqrt(a / hop)); }
  const mx = Math.max(...env) || 1, words = align(text.split(/\s+/), JSON.parse(readFileSync(`${VO}/${id}.words.json`, "utf8")));
  const ln = { id, who, text, at: AT[id], dur: s.length / sr, env: env.map((v) => clamp((v / mx - 0.08) * 1.6)), words };
  ln.phrases = phrases(words, text, capText(text));
  for (let i = 1; i < ln.phrases.length; i++) { const pv = ln.phrases[i - 1], lw = pv.ws[pv.ws.length - 1]; ln.phrases[i].at = Math.max(ln.phrases[i].at, Math.min(ln.phrases[i].at + 0.55, lw[1] + 0.35)); }
  ln.end = ln.at + Math.max(ln.dur, words[words.length - 1][2]);
  LINE[id] = ln;
}
export const ORDER = Object.keys(LINE).sort((a, b) => LINE[a].at - LINE[b].at);
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
const findW = (id, w, k = 0) => { const ln = LINE[id], a = nw(w); let xs = ln.words.filter((q) => nw(q[0]) === a); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(a)); if (!xs[k]) throw new Error("no word " + w + " in " + id); return xs[k]; };
const word = (id, w, k) => LINE[id].at + findW(id, w, k)[1], wordEnd = (id, w, k) => LINE[id].at + findW(id, w, k)[2];
const talk = (id, t) => { const ln = LINE[id]; if (!ln) return 0; const i = Math.floor((t - ln.at) * FPS); return i < 0 || i >= ln.env.length ? 0 : ln.env[i]; };

// ---------------------------------------------------------------- shots from the slices
const SLICES = readdirSync(DIR).filter((f) => /^p\d[a-z]\.mjs$/.test(f)).sort().map((f) => f.slice(0, -4)), DRAW = {};
const ONLY = process.env.HOG_SLICE ? process.env.HOG_SLICE.split(",") : null;   // a builder loads only its own slice (others may be mid-edit)
for (const sl of SLICES) { if (ONLY && !ONLY.includes(sl)) continue; try { const m = await import(`./${sl}.mjs`); for (const s of m.shots) DRAW[String(s.shot)] = s.draw; } catch (e) { console.error(`slice ${sl} failed to load: ${e.message}`); if (process.env.HOG_STRICT) throw e; } }
const PARTOF = (n) => { const k = parseInt(n, 10); return k <= 11 ? 1 : k <= 24 ? 2 : 3; };
const ALL = TIM.shots.map((s) => ({ id: "S" + String(s.shot).padStart(2, "0"), n: String(s.shot), at: s.t0, end: s.t1, part: PARTOF(s.shot) }));
const PART = process.env.HOG_PART ? +process.env.HOG_PART : 0;
const SHOTS = PART ? ALL.filter((s) => s.part === PART) : ALL;
export const TIMELINE = SHOTS.map((s) => ({ id: s.id, at: s.at, end: s.end }));
function shotAt(t) { let s = null; for (const q of ALL) if (t >= q.at && t < q.end + 1e-9) s = q; return s ?? ALL[ALL.length - 1]; }

// ---------------------------------------------------------------- captions (upper third, band y 200-640)
const KEY = /glory|hanged|asleep|nobody|thumb|awake|boots|flame|foot|move|door|wake|water|beer|milk|gun|crossroads|hand|burning/i;
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true, y: 420 };
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3, ...TIM.shots.filter((q) => q.t0 >= LINE[ORDER[i]].end - 0.02).map((q) => q.t0));   // a caption never carries over a cut (framecheck CAPTION_CARRY)
const lineAt = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };
function phraseAt(t) { const ln = lineAt(t); if (!ln) return null; const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i; return pi < 0 ? null : { ln, u, pi }; }
function capBox(ph, y) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length; let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const r = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...r.map(len)), fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = r.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
export const SUBS = { on: true };

// ---------------------------------------------------------------- frames
let FACES = [];
function body(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), u = t - s.at; FACES = [];
  const f = DRAW[s.n];
  const inner = f ? f(t, { u, t0: s.at, t1: s.end, shot: s.n, T, LINE, word, wordEnd, talk, face: (x, y, r = 60) => FACES.push({ x, y, r }) })
    : `<rect width="${W}" height="${H}" fill="#08060c"/><text x="540" y="1000" fill="#555" font-size="90" text-anchor="middle" font-family="sans-serif">shot ${s.n}</text>`;
  return { pic: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LK.defs()}${inner}`, shot: s.id };
}
export function parts(time) { const b = body(time), p = phraseAt(time); return { pic: b.pic, cap: p ? captionSvg(p.ln.phrases, p.u, OPT) : "", shot: b.shot, faces: FACES.slice() }; }
export function probe(time) {
  const p = parts(time), q = phraseAt(time); let caption = null, captionLine = null;
  if (SUBS.on && q && p.cap) { const b = capBox(q.ln.phrases[q.pi], OPT.y); caption = b; captionLine = q.ln.id; }
  return { shot: p.shot, faces: p.faces.map((f, i) => ({ id: "f" + i, ...f })), props: [], caption, captionLine };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

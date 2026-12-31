// Legend: Huapi, The Painted Skin (China), all-code recipe A (11 Dec 2026). Board core: times, voices, captions, slices (copy of the Kuchisake core + SLICES.md "Board core").
//   node tools/svg2d/farm.mjs storyboards/series/legend/painted-skin/board.mjs --name legend-painted-skin --extra out/legend-painted-skin/vo
// Times are 1x seconds (timing.json; posted = 1x / 1.08 by speed.mjs). No trims (timing.json `trim` is empty).
// Slices p1a..p3c (SHOT-SPEC-P1/2/3.md) each export
//   shots = [{ shot: <n>, draw: (t, x) => svg }]    t = board time (1x s); x = the kit below
// draw returns the whole frame body (set, people, creature, PK.grade / vignette / grain); the board adds the root, PK.defs() and captions.
// Kit x: { u (shot-local s), t0, t1, shot, T ({ <shot n>: t0, END }, the PW.SHOT_T form: pass x.T to PW.light / PW.shotBeats),
//   talk(id, t) (0..1 mouth of line id, word-time driver folklore/talk.mjs), mouth(who, t) (0..1, max over a speaker's lines),
//   word(id, w, k) / wordEnd(id, w, k) (board time of a spoken word's start / end), LINE, face(x, y, r) (caption check) }.
// A missing slice renders its shots black with the shot number. PSKIN_PART=1|2|3 limits TIMELINE.
// BLACK windows: the board returns a full black frame (no set, no captions) whatever the slice draws.
import { readFileSync, existsSync } from "node:fs";
import * as PK from "../../../../tools/svg2d/lib/legend-pskin-look.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
import { makeTalk } from "../../../../tools/svg2d/lib/folklore/talk.mjs";
export const W = 1080, H = 1920, FPS = 30;
const DIR = "storyboards/series/legend/painted-skin", VO = existsSync("out/legend-painted-skin/vo") ? "out/legend-painted-skin/vo" : "/mnt/project-files/videos/folklore-legend/painted-skin/vo";
const TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8")), SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const DUR = Math.floor(TIM.end * 30 + 1e-6) / 30;   // whole frames (102.95 is a half frame: the farm's last chunk broke on it)
export const T = Object.assign(Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), { END: TIM.end });   // KW.SHOT_T form: { 1: t0, ..., 30: t0, END }

function wavDur(p) {   // seconds from the wav header (no envelope: mouths come from talk.mjs word times)
  const b = readFileSync(p); let o = 12, sr = 44100, n = 0;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { n = Math.min(sz, b.length - o - 8) >> 1; break; } o += 8 + sz + (sz & 1); }
  return n / sr;
}
const capText = (text) => { const ws = text.split(/\s+/), tot = text.length, k = Math.ceil(tot / 36); if (k < 2) return text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) out.push([]); out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
const rows = (SPEC.lines ?? SPEC).filter((r) => Array.isArray(r));
const AT = Object.fromEntries(TIM.lines);
export const LINE = {};
for (const [id, who, text] of rows) {
  if (AT[id] == null) continue;
  const dur = wavDur(`${VO}/${id}.wav`), words = align(text.split(/\s+/), JSON.parse(readFileSync(`${VO}/${id}.words.json`, "utf8")).map((q) => [q[0], q[1], q[2]]));
  const ln = { id, who, text, at: AT[id], dur, words };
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
const TK = makeTalk({ lines: LINE, vo: VO, loud: ["L06", "L11", "L14", "L17"] });
const talk = (id, t) => TK.talkAt(id, t), mouth = (who, t) => TK.mouthOf(who, t);

// ---------------------------------------------------------------- shots from the slices
const SLICES = ["p1a", "p1b", "p1c", "p1d", "p2a", "p2b", "p2c", "p2d", "p3a", "p3b", "p3c"], DRAW = {};
for (const sl of SLICES) { if (!existsSync(`${DIR}/${sl}.mjs`)) continue; const m = await import(`./${sl}.mjs`); for (const s of m.shots) DRAW[s.shot] = s.draw; }
const PARTOF = (n) => (n <= 15 ? 1 : n <= 31 ? 2 : 3);
const ALL = TIM.shots.map((s) => ({ id: "S" + String(s.shot).padStart(2, "0"), n: s.shot, at: s.t0, end: s.t1, part: PARTOF(s.shot) }));
const PART = process.env.PSKIN_PART ? +process.env.PSKIN_PART : 0;
const SHOTS = PART ? ALL.filter((s) => s.part === PART) : ALL;
export const TIMELINE = SHOTS.map((s) => ({ id: s.id, at: s.at, end: s.end }));
function shotAt(t) { let s = null; for (const q of ALL) if (t >= q.at && t < q.end + 1e-9) s = q; return s ?? ALL[ALL.length - 1]; }

// ---------------------------------------------------------------- captions (upper third, band y 200-640)
const KEY = /face|skin|huapi|painted|never|watching|demon|heart|whisk|cannot|girl|mouth|took|wash|show|bring|madman|bear|eat|sleep/i;
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true, y: 420 };
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3, ...TIM.shots.filter((q) => q.t0 >= LINE[ORDER[i]].end - 0.06).map((q) => q.t0));   // a caption never carries over a cut (framecheck CAPTION_CARRY)
const lineAt = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };
function phraseAt(t) { if (isBlack(t)) return null; const ln = lineAt(t); if (!ln) return null; const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i; return pi < 0 ? null : { ln, u, pi }; }
function capBox(ph, y) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length; let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const r = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...r.map(len)), fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = r.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
export const SUBS = { on: true };
export const BLACK = [[93.30, 93.70], [102.15, 102.95]];   // full black frame (no set, no captions)
const isBlack = (t) => BLACK.some(([a, b]) => t >= a && t < b);

// ---------------------------------------------------------------- frames
let FACES = [];
function body(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), u = t - s.at; FACES = [];
  const f = DRAW[s.n];
  if (isBlack(time)) return { pic: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#000"/>`, shot: s.id };
  const inner = f ? f(t, { u, t0: s.at, t1: s.end, shot: s.n, T, LINE, word, wordEnd, talk, mouth, face: (x, y, r = 60) => FACES.push({ x, y, r }) })
    : `<rect width="${W}" height="${H}" fill="#08060c"/><text x="540" y="1000" fill="#555" font-size="90" text-anchor="middle" font-family="sans-serif">shot ${s.n}</text>`;
  return { pic: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${PK.defs()}${inner}`, shot: s.id };
}
export function parts(time) { const b = body(time), p = phraseAt(time); return { pic: b.pic, cap: p ? captionSvg(p.ln.phrases, p.u, OPT) : "", shot: b.shot, faces: FACES.slice() }; }
export function probe(time) {
  const p = parts(time), q = phraseAt(time); let caption = null, captionLine = null;
  if (SUBS.on && q && p.cap) { const b = capBox(q.ln.phrases[q.pi], OPT.y); caption = b; captionLine = q.ln.id; }
  return { shot: p.shot, faces: p.faces.map((f, i) => ({ id: "f" + i, ...f })), props: [], caption, captionLine };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

// Legend: Jorogumo (Japan), all-code recipe A (11 Dec 2026). Board core B0: times, voices, the talk driver, captions, the kit, slices (copy of the Kuchisake core + SLICES.md "Board core").
//   node tools/svg2d/farm.mjs storyboards/series/legend/jorogumo/board.mjs --name legend-jorogumo --extra out/legend-jorogumo/vo
// Times are 1x seconds (timing.json; posted = 1x / 1.08). Slices p1a p1b p1c p2a p2b p3a p3b (SLICES.md; SHOT-SPEC-P1/2/3.md) each export
//   shots = [{ shot: <n>, draw: (t, x) => svg }]    t = board time (1x s); x = the kit below
// draw returns the whole frame body (set, people, creature, LK.grade/vignette/grain); the board adds the root, LK.defs() and captions.
// Kit x: { u (shot-local s), t0, t1, shot, T ({ <shot n>: t0, END }), face(x, y, r) (caption check),
//   talk(id, t) (0..1 mouth of line id; closes at LINE[id].at + timing.voEnd[id] + 0.03), mouth(who, t) (max over that speaker's lines),
//   word(id, i) / wordEnd(id, i) (board time of word i's start / end; i = index or the word), LINE, TIM (timing.json: cues, bones, voEnd) }.
// Kit also has cut (the shot timing.json cuts array or []). Two looks: shots 1-17 JLK.defs(), 18-39 KLK.defs(). A missing slice renders its shots black with the shot number. JORO_PART=1|2|3 limits TIMELINE (shots 1-17, 18-29, 30-39).
// From timing.json cues.black (84.25) a full black frame (no set, no captions) to END.
import { readFileSync, existsSync } from "node:fs";
import * as JLK from "../../../../tools/svg2d/lib/legend-joro-look.mjs";
import * as KLK from "../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
import { makeTalk } from "../../../../tools/svg2d/lib/folklore/talk.mjs";

export const W = 1080, H = 1920, FPS = 30;
const DIR = "storyboards/series/legend/jorogumo", VO = existsSync("out/legend-jorogumo/vo") ? "out/legend-jorogumo/vo" : "/mnt/project-files/videos/folklore-legend/jorogumo/vo";
const TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8")), SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const DUR = TIM.end;
export const T = Object.assign(Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), { END: TIM.end });   // KW.SHOT_T form: { 1: t0, ..., 30: t0, END }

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
  const raw = readWav(`${VO}/${id}.wav`), sr = raw.sr, trim = TIM.trim?.[id] ?? 0, s = raw.s.subarray(Math.round(trim * sr)), hop = Math.round(sr / FPS), env = [];   // trim: silent lead cut from the wav (L05 1.20, L23 0.70); the mix cuts the same
  for (let i = 0; i < s.length; i += hop) { let a = 0; for (let j = i; j < Math.min(s.length, i + hop); j++) a += (s[j] / 32768) ** 2; env.push(Math.sqrt(a / hop)); }
  const mx = Math.max(...env) || 1, words = align(text.split(/\s+/), JSON.parse(readFileSync(`${VO}/${id}.words.json`, "utf8")).map((q) => [q[0], Math.max(0, q[1] - trim), Math.max(0, q[2] - trim)]));
  const ln = { id, who, text, at: AT[id], dur: s.length / sr, env: env.map((v) => clamp((v / mx - 0.08) * 1.6)), words };
  ln.phrases = phrases(words, text, capText(text));
  for (let i = 1; i < ln.phrases.length; i++) { const pv = ln.phrases[i - 1], lw = pv.ws[pv.ws.length - 1]; ln.phrases[i].at = Math.max(ln.phrases[i].at, Math.min(ln.phrases[i].at + 0.55, lw[1] + 0.35)); }
  ln.end = ln.at + Math.max(ln.dur, words[words.length - 1][2]);
  LINE[id] = ln;
}
export const ORDER = Object.keys(LINE).sort((a, b) => LINE[a].at - LINE[b].at);
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));
const TK = makeTalk({ lines: LINE, vo: VO, loud: ["L17"], trim: TIM.trim });   // ONE driver for every mouth (folklore/talk.mjs)
const talk = (id, t) => (LINE[id] && t - LINE[id].at <= TIM.voEnd[id] + 0.03 ? TK.talkAt(id, t) : 0);   // closes where the voice ends (L04 / L16 words.json run past it)
const mouth = (who, t) => { let m = 0; for (const id in LINE) if (LINE[id].who === who) m = Math.max(m, talk(id, t)); return m; };
const word = (id, i) => TK.word(id, i), wordEnd = (id, i) => TK.wordEnd(id, i);

// ---------------------------------------------------------------- shots from the slices
const SLICES = ["p1a", "p1b", "p1c", "p1d", "p2a", "p2b", "p2c", "p3a", "p3b", "p3c"], DRAW = {};
for (const sl of SLICES) { if (!existsSync(`${DIR}/${sl}.mjs`)) continue; const m = await import(`./${sl}.mjs`); for (const s of m.shots) DRAW[s.shot] = s.draw; }
const PARTOF = (n) => (n <= 17 ? 1 : n <= 29 ? 2 : 3);
const ALL = TIM.shots.map((s) => ({ id: "S" + String(s.shot).padStart(2, "0"), n: s.shot, at: s.t0, end: s.t1, part: PARTOF(s.shot) }));
const PART = process.env.JORO_PART ? +process.env.JORO_PART : 0;
const SHOTS = PART ? ALL.filter((s) => s.part === PART) : ALL;
export const TIMELINE = SHOTS.map((s) => ({ id: s.id, at: s.at, end: s.end }));
function shotAt(t) { let s = null; for (const q of ALL) if (t >= q.at && t < q.end + 1e-9) s = q; return s ?? ALL[ALL.length - 1]; }

// ---------------------------------------------------------------- captions (upper third, band y 200-640)
const KEY = /never|tell|jor|spider|bride|clever|axe|yours|saw|come|night|listened|sandal|lady|river|spoke|sleep|followed|ceiling|takes|woman|waterfall/i;
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true, y: 420 };
// caption y by time (Sol r1 22: S28 over the spider abdomen -> between her hair and the girl; precheck CAPTION_FACE S08C 14.45+ over his face -> low band)
const CAP_Y = [[14.45, 15.35, 1640], [64.10, 66.10, 1150]];
const capY = (t) => (CAP_Y.find(([a, b]) => t >= a && t < b) ?? [0, 0, OPT.y])[2];
const optAt = (t) => ({ ...OPT, y: capY(t) });
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3, ...TIM.shots.filter((q) => q.t0 >= LINE[ORDER[i]].end - 0.06).map((q) => q.t0));   // a caption never carries over a cut (framecheck CAPTION_CARRY)
const lineAt = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };
function phraseAt(t) { if (t >= BLACK_AT) return null; const ln = lineAt(t); if (!ln) return null; const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i; return pi < 0 ? null : { ln, u, pi }; }
function capBox(ph, y) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length; let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const r = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...r.map(len)), fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = r.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
export const SUBS = { on: true };
const BLACK_AT = TIM.cues.black[0];   // from here a full black frame (no set, no captions) to END

// ---------------------------------------------------------------- frames
let FACES = [];
function body(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), u = t - s.at; FACES = [];
  const f = DRAW[s.n];
  if (time >= BLACK_AT) return { pic: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#000"/>`, shot: s.id };
  const inner = f ? f(t, { u, t0: s.at, t1: s.end, shot: s.n, T, LINE, TIM, cut: TIM.shots.find((q) => q.shot === s.n)?.cuts ?? [], word, wordEnd, talk, mouth, face: (x, y, r = 60) => FACES.push({ x, y, r }) })
    : `<rect width="${W}" height="${H}" fill="#08060c"/><text x="540" y="1000" fill="#555" font-size="90" text-anchor="middle" font-family="sans-serif">shot ${s.n}</text>`;
  return { pic: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${(s.n <= 17 ? JLK : KLK).defs()}${inner}`, shot: s.id };
}
export function parts(time) { const b = body(time), p = phraseAt(time); return { pic: b.pic, cap: p ? captionSvg(p.ln.phrases, p.u, optAt(time)) : "", shot: b.shot, faces: FACES.slice() }; }
export function probe(time) {
  const p = parts(time), q = phraseAt(time); let caption = null, captionLine = null;
  if (SUBS.on && q && p.cap) { const b = capBox(q.ln.phrases[q.pi], capY(time)); caption = b; captionLine = q.ln.id; }
  const talks = Object.fromEntries(Object.keys(TIM.onScreen).map((id) => [id, talk(id, time)]));
  return { shot: p.shot, faces: p.faces.map((f, i) => ({ id: "f" + i, ...f })), props: [], caption, captionLine, talks };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

// Legend: Rawhead and Bloody Bones (England), all-code recipe A (10 Dec 2026). Board core: times, voices, captions, slices.
//   node tools/svg2d/farm.mjs storyboards/series/legend/rawhead/board.mjs --name legend-rawhead --extra out/legend-rawhead/vo
// Times are 1x board seconds (timing.json, from the final VoxCPM2 takes; posted = 1x / 1.08 by speed.mjs).
// Slices slice-p1a..p1e, slice-p2a..p2e, slice-p3a..p3f (SHOT-SPEC-P1/2/3.md) each export
//   shots = [{ shot: <n 1-30>, draw: (t, x) => svg }]     t = board time (1x s); sub-shots (11a/11b ...) are cuts inside one draw by x.u
// draw returns the whole frame body (set, people, creature, light, LK grade/vignette/grain); the board adds the root svg and captions.
// Kit x: { u (shot-local s), t0, t1, shot, T ({ n: t0, END }), LINE, word(id, w, k), wordEnd(id, w, k),
//   talk(id, t) (0..1 mouth from the take's WORD times, legend-rawhead-talk.mjs; logged for talkcheck), speaking(t),
//   face(x, y, r) (caption check) }.
// MOUTH RULE (Jonny on Kishi, 10 Dec): an on-screen speaker's mouth is ALWAYS x.talk(<line>, t) while the line plays.
// A missing slice renders its shot black with the shot number. RAWHEAD_PART=1|2|3 limits TIMELINE (1 = shots 1-10, 2 = 11-20, 3 = 21-30).
import { readFileSync, existsSync } from "node:fs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
import { talkAt, speaking, LINES as TALK_LINES } from "../../../../tools/svg2d/lib/legend-rawhead-talk.mjs";

export const W = 1080, H = 1920, FPS = 30;
const DIR = "storyboards/series/legend/rawhead", VO = existsSync("out/legend-rawhead/vo") ? "out/legend-rawhead/vo" : "/mnt/project-files/videos/folklore-legend/rawhead/vo";
const TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8")), SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const DUR = TIM.end;
export const T = Object.assign(Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), { END: TIM.end });

function wavDur(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, ch = 1, bits = 16;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") { ch = b.readUInt16LE(o + 10); sr = b.readUInt32LE(o + 12); bits = b.readUInt16LE(o + 22); } if (id === "data") return sz / (sr * ch * bits / 8); o += 8 + sz + (sz & 1); }
  return 0;
}
const capText = (text) => { const ws = text.split(/\s+/), tot = text.length, k = Math.ceil(tot / 36); if (k < 2) return text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) out.push([]); out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
const AT = Object.fromEntries(TIM.lines);
export const LINE = {};
for (const [id, who, text] of SPEC.lines.filter((r) => Array.isArray(r))) {
  if (AT[id] == null) continue;
  const words = align(text.split(/\s+/), JSON.parse(readFileSync(`${VO}/${id}.words.json`, "utf8")));
  const ln = { id, who, text, at: AT[id], dur: wavDur(`${VO}/${id}.wav`), words };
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
// talk: word-driven mouth; every call is logged per frame so talkcheck.mjs can prove the speaker's mouth is driven.
let TALKS = [];
const talk = (id, t) => { TALKS.push(id); return talkAt(id, t); };
export const SPEAKERS = TALK_LINES;

// ---------------------------------------------------------------- shots from the slices
const SLICES = ["p1a", "p1b", "p1c", "p1d", "p1e", "p2a", "p2b", "p2c", "p2d", "p2e", "p3a", "p3b", "p3c", "p3d", "p3e", "p3f"], DRAW = {};
for (const sl of SLICES) { const f = `${DIR}/slice-${sl}.mjs`; if (!existsSync(f)) continue; const m = await import(`./slice-${sl}.mjs`); for (const s of m.shots) (DRAW[s.shot] ??= []).push(s.draw); }
// a shot split across two slices (24: p3b owns 24a, p3c 24b-c): each part returns "" outside its range; the first non-empty wins
const drawShot = (fs, t, x) => { for (const f of fs) { const r = f(t, x); if (r) return r; } return ""; };
const PARTOF = (n) => (n <= 10 ? 1 : n <= 20 ? 2 : 3);
// sub-shot hard cuts inside one slice draw (from the slices; the checks must know every cut)
export const SUBCUTS = { 4: [12.82], 7: [25.45], 5: [17.40], 6: [21.70], 10: [33.107], 11: [38.45], 13: [43.55], 15: [49.95], 22: [65.33], 23: [69.80], 24: [73.40, 75.05], 27: [82.40], 28: [85.85], 30: [91.45] };
const ALL = TIM.shots.flatMap((s) => {
  const id = "S" + String(s.shot).padStart(2, "0"), cuts = SUBCUTS[s.shot] ?? [];
  if (!cuts.length) return [{ id, n: s.shot, at: s.t0, end: s.t1, part: PARTOF(s.shot) }];
  const ed = [s.t0, ...cuts, s.t1];
  return cuts.concat([null]).map((_, i) => ({ id: id + "abcd"[i], n: s.shot, at: ed[i], end: ed[i + 1], part: PARTOF(s.shot) }));
});
const PART = process.env.RAWHEAD_PART ? +process.env.RAWHEAD_PART : 0;
const SHOTS = PART ? ALL.filter((s) => s.part === PART) : ALL;
export const TIMELINE = SHOTS.map((s) => ({ id: s.id, at: s.at, end: s.end }));
function shotAt(t) { let s = null; for (const q of ALL) if (t >= q.at && t < q.end + 1e-9) s = q; return s ?? ALL[ALL.length - 1]; }

// ---------------------------------------------------------------- captions (upper third)
const KEY = /rawhead|bloody|bones|cupboard|stairs|crack|lie|lied|lies|liar|liars|jug|candle|hand|breathing|voice|singing|hers/i;
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true, y: 420 };
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3, ...ALL.filter((q) => q.at >= LINE[ORDER[i]].end - 0.02).map((q) => q.at));
const lineAt = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - (ALL.some((q) => Math.abs(q.at - ln.at) < 0.06) ? -0.005 : 0.04) && t < holdEnd(i)) k = ln; }); return k; };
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
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), sh = TIM.shots.find((q) => q.shot === s.n), u = t - sh.t0; FACES = []; TALKS = [];   // the kit stays shot-level (sub-cuts are only for the checks)
  const f = DRAW[s.n];
  const inner = f ? drawShot(f, t, { u, t0: sh.t0, t1: sh.t1, shot: s.n, T, LINE, word, wordEnd, talk, speaking, face: (x, y, r = 60) => FACES.push({ x, y, r }) }) || `<rect width="${W}" height="${H}" fill="#08060c"/>`
    : `<rect width="${W}" height="${H}" fill="#08060c"/><text x="540" y="1000" fill="#555" font-size="90" text-anchor="middle" font-family="sans-serif">shot ${s.n}</text>`;
  return { pic: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${inner}`, shot: s.id, n: s.n, built: !!f };
}
export function parts(time) { const b = body(time), p = phraseAt(time); return { pic: b.pic, cap: p ? captionSvg(p.ln.phrases, p.u, OPT) : "", shot: b.shot, n: b.n, built: b.built, faces: FACES.slice(), talks: TALKS.slice() }; }
export function probe(time) {
  const p = parts(time), q = phraseAt(time); let caption = null, captionLine = null;
  if (SUBS.on && q && p.cap) { caption = capBox(q.ln.phrases[q.pi], OPT.y); captionLine = q.ln.id; }
  return { shot: p.shot, faces: p.faces.map((f, i) => ({ id: "f" + i, ...f })), props: [], caption, captionLine, talks: p.talks, built: p.built };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

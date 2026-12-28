// La Tunda, board core (director, 22 Dec 2026; pattern = the Kuntilanak core). Times are 1x board seconds (timing.json, written by make-timing.py; posted = 1x / 1.08).
// The composers' files legend-tunda-scene-a / -b / -c.mjs each export SHOTS = [numbers] and draw(shot, t, x) => svg of the whole picture without grade / vignette / grain / captions.
// Kit x = { shot, t0, t1, u (0..1 through the shot), cues, T, LINE, talk(id, t) (0..1, 0 after the voice), word(id, n), mood }. The board does TL.resetIds(), TL.mood(...), draw, TL.grade / vignette / grain, captions.
import { readFileSync } from "node:fs";
import * as TL from "../../../../tools/svg2d/lib/legend-tunda-look.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";

export const W = 1080, H = 1920, FPS = 30;
// The farm has no Inter: without this the captions fall back to a serif face and the page gets a black line on top.
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const DIR = "storyboards/series/legend/la-tunda";
const TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8")), SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const DUR = TIM.end;
export const T = Object.assign(Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), { END: TIM.end });

// Splits at sentence ends (the splitter of PR 534, copied until that is on main).
function capText(text, max = 40, ideal = 24) {
  const ws = text.trim().split(/\s+/), n = ws.length, best = [0], from = [0];
  for (let e = 1; e <= n; e++) {
    best[e] = Infinity;
    const brk = /[.!?…]["”’']?$/.test(ws[e - 1]) ? 0 : /[,;:]$/.test(ws[e - 1]) ? 60 : 260;
    for (let a = e - 1; a >= 0; a--) {
      const l = ws.slice(a, e).join(" ").length;
      if (l > max && e - a > 1) break;
      const c = best[a] + (l - ideal) ** 2 + (l < 9 ? 200 : 0) + brk + 150;
      if (c < best[e]) { best[e] = c; from[e] = a; }
    }
  }
  const out = [];
  for (let e = n; e > 0; e = from[e]) out.unshift(ws.slice(from[e], e).join(" "));
  return out.join("|");
}
// Word starts read off the loudness pieces where Whisper was wrong (counted numbers up to 1.2 s early, last words after the voice).
const SYL = (w) => Math.max(1, (w.toLowerCase().replace(/e\b(?!')/, '').match(/[aeiouy]+/g) || []).length);   // one mouth opening per syllable
const WAT = { L02: [3.4, 3.64, 4.2, 4.36], L05: [10.42, 10.6, 10.88, 11.06, 11.13], L17: [49.68, 50.66, 51.05], L22: [61.53, 62.59, 62.72, 63.0, 63.48], L30: [107.2, 107.88, 108.26, 108.5], L31: [110.24, 110.42, 110.7, 110.88, 110.95] };
const heard = (id, text, tl) => { const ws = text.split(/\s+/), P = tl.pieces, W = WAT[id] ?? (["L11", "L18", "L24", "L25", "L28", "L29"].includes(id) && P.length === ws.length ? P.map((p) => p[0]) : null); if (!W) return tl.words; const pe = (t) => (P.find((p) => t < p[1]) ?? P[P.length - 1])[1]; return ws.map((w, i) => [w, W[i], Math.min(pe(W[i]), W[i + 1] ?? 1e9)]); };
const CAPS = { L01: "That's Mom's voice,|but not Mom's leg.", L07: "He should run.|But he broke Mama's whisk today,|and she shouted.", L24: "Uno... tres... no.|Uno..." };   // split by hand
const rows = (SPEC.lines ?? SPEC).filter((r) => Array.isArray(r));
export const LINE = {};
for (const [id, who, text] of rows) {
  const tl = TIM.lines[id] && { ...TIM.lines[id], words: heard(id, text, TIM.lines[id]) }; if (!tl) continue;
  const at = tl.at, words = align(text.split(/\s+/), tl.words.map((q) => [q[0], q[1] - at, q[2] - at]));
  const ln = { id, who, text, at, dur: tl.dur, voEnd: tl.voEnd, words, abs: tl.words.map((q) => [q[0], q[1], q[2]]) };
  ln.phrases = phrases(words, text, CAPS[id] ?? capText(text));
  for (let i = 1; i < ln.phrases.length; i++) { const pv = ln.phrases[i - 1], lw = pv.ws[pv.ws.length - 1]; ln.phrases[i].at = Math.max(ln.phrases[i].at, Math.min(ln.phrases[i].at + 0.55, lw[1] + 0.35)); }
  ln.end = tl.voEnd;
  LINE[id] = ln;
}
export const ORDER = Object.keys(LINE).sort((a, b) => LINE[a].at - LINE[b].at);
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));

// mouth driver: word runs (gap >= 0.12 s closes), cosine flutter 0.55..1.0, 0.06 s ramp, 0 after voEnd (word times from timing.json win)
const RAMP = 0.06;
function talkAt(id, t) {
  const ln = LINE[id]; if (!ln || t > ln.voEnd) return 0;
  const w = ln.abs, runs = [];
  for (const q of w) { const r = runs[runs.length - 1]; if (r && q[1] - r.e < 0.12) { r.e = q[2]; r.w.push(q); } else runs.push({ s: q[1], e: q[2], w: [q] }); }
  for (const r of runs) {
    if (t < r.s - RAMP / 2 || t > r.e + RAMP / 2) continue;
    const ramp = clamp((t - (r.s - RAMP / 2)) / RAMP) * clamp((r.e + RAMP / 2 - t) / RAMP);
    let q = r.w[0]; for (const x of r.w) if (t >= x[1]) q = x;
    const len = Math.max(0.05, q[2] - q[1]), flaps = SYL(q[0]), p = clamp((t - q[1]) / len);
    return ramp * (0.22 + 0.78 * (0.5 - 0.5 * Math.cos(p * flaps * 2 * Math.PI)));
  }
  return 0;
}
const talk = (id, t) => talkAt(id, t);
const word = (id, n) => { const ln = LINE[id]; if (!ln) return null; const i = typeof n === "number" ? n : ln.abs.findIndex((q) => q[0] === n); return ln.abs[i]?.[1] ?? null; };

// ---------------------------------------------------------------- slices
const DRAW = {};
for (const part of ["a", "b", "c"]) { const m = await import(`../../../../tools/svg2d/lib/legend-tunda-scene-${part}.mjs`).catch((e) => { if (e.code === "ERR_MODULE_NOT_FOUND" && /scene-/.test(e.message)) return null; throw e; }); if (m) for (const s of m.SHOTS) DRAW[s] = (t, x) => m.draw(s, t, x); }
const SH = Object.fromEntries(TIM.shots.map((s) => [s.shot, s]));
const ALL = TIM.shots.map((s, i) => ({ id: "S" + String(s.shot).padStart(2, "0"), n: s.shot, at: s.t0, end: i === TIM.shots.length - 1 ? TIM.end : s.t1 }));
export const TIMELINE = ALL.map((s) => ({ id: s.id, at: s.at, end: s.end }));
function shotAt(t) { let s = null; for (const q of ALL) if (t >= q.at && t < q.end + 1e-9) s = q; return s ?? ALL[ALL.length - 1]; }
const BLACK_AT = 1e9;

// ---------------------------------------------------------------- captions (upper band y 200-640; capY per shot, default 420)
const CAPY = { 2: 1180, 3: 225, 5: 380, 8: 1180, 14: 330, 15: 230, 16: 380, 17: 300, 18: 330, 19: 330, 20: 520, 21: 215, 22: 330, 23: 950, 25: 215, 26: 480, 10: 210, 11: 360, 31: 270, 33: 215, 36: 1130 };   // { shot: y } where a face sits in the default band
const KEY = /mom|voice|leg|tunda|three|hands|many|almost|love|run|whisk|angry|shrimp|home|nobody|uno|dos|tres|cuatro|mama|luz|nilo|who|count|know|here/i;
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true, y: 420 };
const optAt = (n) => (CAPY[n] ? { ...OPT, y: CAPY[n] } : OPT);
const holdEnd = (i) => Math.min(ORDER[i] === "L11" ? TIM.cues.beat4 : 1e9, i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3, ...TIM.shots.filter((q) => q.t0 >= LINE[ORDER[i]].end - 0.06).map((q) => q.t0));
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

// ---------------------------------------------------------------- kit
const moodFor = (s, t) => { const m = TL.SHOT_MOOD[s.n]; if (s.n === 11 && t >= TIM.cues.beat4) return ["still", "still", 0]; if (s.n === 30) return ["slip", "relief", ease((t - TIM.cues.sink) / 0.8)]; return [m, m, 0]; };
export function kitAt(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), sh = SH[s.n];
  let framing = null, f0 = null, f1 = null;
  for (const [k, a, b] of sh.framings ?? []) if (t >= a - 1e-9 && t < b) { framing = k; f0 = a; f1 = b; }
  const [ma, mb, mu] = moodFor(s, t);
  return { shot: s.n, t0: s.at, t1: s.end, u: clamp((t - s.at) / (s.end - s.at)), cues: TIM.cues, T, LINE, talk, word, TL, mood: ma, moodB: mb, moodU: mu };
}
// No false ending (28 Dec 2026): the wooden leg comes BEFORE the hug. Seconds [SWAP, T33) show shot 32 first, then the near hug of shot 31; captions and voices stay on the film's own clock.
const SWAP = (word("L28", 1) ?? 0) + 0.12, LEG = SH[32].t1 - SH[32].t0;
const picTime = (t) => (t < SWAP || t >= SH[33].t0 ? t : t < SWAP + LEG ? t - SWAP + SH[32].t0 : t - LEG);
function body(time) {
  const t0 = Math.min(time, DUR - 1e-6), t = Math.min(picTime(t0), DUR - 1e-6), s = shotAt(t), x = kitAt(t), head = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  if (time >= BLACK_AT) return { pic: `${head}<rect width="${W}" height="${H}" fill="#000"/>`, shot: s.id };
  TL.resetIds(); TL.mood(x.mood, x.moodB, x.moodU);
  if (t !== t0) x.talk = () => 0;      // she has already called them
  const f = DRAW[s.n];
  const inner = f ? f(t, x) + TL.grade() + TL.vignette() + TL.grain(typeof s.n === "number" ? s.n : 11.5)
    : `<rect width="${W}" height="${H}" fill="${TL.M.wall}"/><text x="540" y="1000" fill="${TL.M.wallD}" font-size="140" text-anchor="middle" font-family="sans-serif">shot ${s.n}</text>` + TL.vignette();
  return { pic: `${head}${TL.defs()}${inner}`, shot: s.id, n: s.n };
}
export function parts(time) { const b = body(time), p = phraseAt(time); return { pic: b.pic, cap: p ? captionSvg(p.ln.phrases, p.u, optAt(shotAt(time).n)) : "", shot: b.shot, faces: [] }; }
export function probe(time) {
  const p = parts(time), q = phraseAt(time); let caption = null, captionLine = null;
  if (SUBS.on && q && p.cap) { caption = capBox(q.ln.phrases[q.pi], optAt(shotAt(time).n).y); captionLine = q.ln.id; }
  const talks = Object.fromEntries(ORDER.map((id) => [id, talk(id, time)]));
  return { shot: p.shot, faces: [], props: [], caption, captionLine, talks };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

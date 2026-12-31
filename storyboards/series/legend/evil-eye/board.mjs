// The Evil Eye (Mexico), board core (30 Dec 2026), from Rozafa's. Times are 1x board seconds (timing.json; posted = 1x / 1.08).
// draw(shot, t, x) of the two scene libs draws and moves every shot. Kit x = { shot, t0, t1, d, s (seconds since the shot's start), framing, f0, f1, talk(id, t), word(id, n), voEnd(id), LINE, cue }.
// The board does resetIds, mood, vignette, grain, captions. The film ends on its last picture, never on black.
import { readFileSync, existsSync } from "node:fs";
import * as TL from "../../../../tools/svg2d/lib/legend-ee-look.mjs";
import { align, phrases, captionSvg, capGroups } from "../../../../tools/svg2d/lib/captions.mjs";

export const W = 1080, H = 1920, FPS = 30;
// The farm has no Inter: without this the captions fall back to a serif face and the page gets a black line on top.
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const DIR = "storyboards/series/legend/evil-eye";
const TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8")), SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const DUR = TIM.end;
export const T = Object.assign(Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), { END: TIM.end });

const BREAKS = {"L01": "You're so beautiful...", "L02": "Elena!|Don't wake him!", "L03": "What is that?", "L04": "The evil eye!|Somebody praised him|and didn't touch him!", "L05": "Everybody|praised him today!", "L06": "It's eating his eyes!|If they close,|he's dead!", "L07": "Only Elena knew|who it was.|And she was too scared|to say it.", "L08": "Only the one who said it|can save him!|With one touch!", "L09": "Please! Touch him!", "L10": "That's why, in Mexico,|mothers still ask|strangers to touch|their baby.", "L11": "It was another guest!|I'll find them!", "L12": "Mama?|Hold my hand.|I have to|tell you something.", "L13": "In a minute, Elena!", "L14": "Stay awake, my love...", "L15": "By the second night,|Mama couldn't|stay awake herself.", "L16": "Then the evil eye spoke.|And only Elena|could hear it.", "L17": "If you tell her,|she'll hate you.", "L18": "If he lives,|Mama stays with him.|Sing him to sleep...|and she's yours again.", "L19": "Close your eyes, my love...|close your eyes...", "L20": "Mama used to sing that|to Elena.|Until her brother|was born.", "L21": "But then|he smiled at her.|And she couldn't do it.", "L22": "No! Don't sleep!", "L23": "Elena!|Get away from him!", "L24": "It was me!|I said he was beautiful!", "L25": "Then touch him! Now!", "L26": "I only wanted you back,|Mama.", "L27": "He's back...|but where did|the eye go?", "L28": "You saved him...|my beautiful girl.", "L29": "She called you beautiful,|Elena.|She didn't touch you.|Close your eyes,|and you're mine.", "L30": "Mama... I'm so tired.|Hold my hand.", "L31": "In a minute, Elena.", "L32": "Close your eyes, my love...|close your eyes..."};
const rows = (SPEC.lines ?? SPEC).filter((r) => Array.isArray(r));
export const LINE = {};
for (const [id, who, text] of rows) {
  const tl = TIM.lines[id]; if (!tl) continue;
  const at = tl.at, words = align(text.split(/\s+/), tl.words.map((q) => [q[0], q[1] - at, q[2] - at]));
  const ln = { id, who, text, at, dur: tl.dur, voEnd: tl.voEnd, words, abs: tl.words.map((q) => [q[0], q[1], q[2]]) };
  ln.phrases = phrases(words, text, BREAKS[id] ?? capGroups(text));
  for (let i = 1; i < ln.phrases.length; i++) { const pv = ln.phrases[i - 1], lw = pv.ws[pv.ws.length - 1]; ln.phrases[i].at = Math.max(ln.phrases[i].at, Math.min(ln.phrases[i].at + 0.55, lw[1] + 0.35)); }
  // a cut in the pause between two phrases: the old words go with their picture (46 A | B)
  for (let i = 1; i < ln.phrases.length; i++) { const pw = ln.phrases[i - 1].ws, e = at + pw[pw.length - 1][2], c = TIM.shots.flatMap((q) => [q.t0, ...(q.framings ?? []).map((f) => f[1])]).find((v) => v >= e && v < at + ln.phrases[i].at); if (c) ln.phrases[i].at = c - at; }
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
    const len = Math.max(0.05, q[2] - q[1]), flaps = Math.max(1, Math.round(len / 0.25 * 3)), p = clamp((t - q[1]) / len);
    return ramp * (0.55 + 0.45 * (0.5 + 0.5 * Math.cos(p * flaps * 2 * Math.PI)));
  }
  return 0;
}
const talk = (id, t) => talkAt(id, t);
const word = (id, n) => { const ln = LINE[id]; if (!ln) return null; const i = typeof n === "number" ? n : ln.abs.findIndex((q) => q[0] === n); return ln.abs[i]?.[1] ?? null; };

// ---------------------------------------------------------------- scenes
import * as SA from "../../../../tools/svg2d/lib/legend-ee-scene-a.mjs";   // literal imports: the render snapshot follows only these
import * as SB from "../../../../tools/svg2d/lib/legend-ee-scene-b.mjs";
const DRAW = {};
for (const m of [SA, SB]) for (const n of m.HAS) DRAW[n] = (t, x) => m.draw(n, t, x);
const SH = Object.fromEntries(TIM.shots.map((s) => [s.shot, s]));
const ALL = TIM.shots.map((s, i) => ({ id: "S" + String(s.shot).padStart(2, "0"), n: s.shot, at: s.t0, end: i === TIM.shots.length - 1 ? TIM.end : s.t1 }));
export const TIMELINE = ALL.map((s) => ({ id: s.id, at: s.at, end: s.end }));
function shotAt(t) { let s = null; for (const q of ALL) if (t >= q.at && t < q.end + 1e-9) s = q; return s ?? ALL[ALL.length - 1]; }

// ---------------------------------------------------------------- captions (band y 150-420; CAPY per shot, default 285)
const CAPY = Object.fromEntries([1, 2, 3, 4, 5, 6, 8, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23].map((n) => [n, 205]));   // default 285; over a face as high as it goes
const KEY = /^(beautiful|evil|eye|eyes|dead|touch|praised|everybody|scared|save|one|please|mexico|guest|find|hold|minute|awake|second|spoke|hear|hate|lives|sleep|yours|close|until|born|smiled|couldn't|me|it|back|now|where|saved|didn't|mine|tired)\W*$/i;
const OPT = { key: KEY, keyColor: "#ffc23c", maxFs: 74, width: 940, wrapAt: 19, reveal: true, y: 285 };
const frAt = (t) => { for (const q of TIM.shots) for (const [k, a, b] of q.framings ?? []) if (t >= a - 1e-9 && t < b) return k; return "A"; };
const CAPF = { "2C": 430, "3A": 340, "3B": 300, "6B": 480, "6C": 480, "6D": 480, "10B": 560, "12C": 420, "13B": 475, "15B": 420 };   // the close pictures: over collar and tuft, under Mama's mouth
const optAt = (n, t) => { const y = (t === undefined ? null : CAPF[n + frAt(t)]) ?? CAPY[n]; return y ? { ...OPT, y } : OPT; };
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3, ...TIM.shots.flatMap((q) => [q.t0, ...(q.framings ?? []).map((f) => f[1])]).filter((v) => v >= LINE[ORDER[i]].end - 0.06));
const lineAt = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };
function phraseAt(t) { const ln = lineAt(t); if (!ln) return null; const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i; return pi < 0 ? null : { ln, u, pi }; }
function capBox(ph, y) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length; let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const r = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...r.map(len)), fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = r.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
// cuts inside a shot, told to the checks (openinghold, limb gates, motioncheck)
export const CUTS = TIM.shots.flatMap((q) => (q.framings ?? []).slice(1).map((f) => f[1]));
export const CUE = TIM.cues;
export const SUBS = { on: true };

const MOODF = {};
const moodFor = (s, t, f) => { const m = MOODF[s.n + (f ?? "")] ?? SH[s.n].mood; return [m, m, 0]; };
export function kitAt(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), sh = SH[s.n];
  let framing = null, f0 = null, f1 = null;
  for (const [k, a, b] of sh.framings ?? []) if (t >= a - 1e-9 && t < b) { framing = k; f0 = a; f1 = b; }
  const [ma, mb, mu] = moodFor(s, t, framing);
  return { shot: s.n, t0: s.at, t1: s.end, u: clamp((t - s.at) / (s.end - s.at)), framing, f0: f0 ?? s.at, f1: f1 ?? s.end, fs: t - (f0 ?? s.at), fu: clamp((t - (f0 ?? s.at)) / ((f1 ?? s.end) - (f0 ?? s.at))), view: sh.view, T, LINE, talk, word, d: s.end - s.at, s: t - s.at, voEnd: (id) => LINE[id]?.voEnd, at: (id) => LINE[id]?.at, cue: CUE, TL, mood: ma, moodB: mb, moodU: mu };
}
function body(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), x = kitAt(time), head = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  TL.resetIds(); TL.mood(x.mood, x.moodB, x.moodU);
  const f = DRAW[s.n];
  const inner = f ? f(t, x) + TL.vignette() + TL.grain(s.n)
    : `<rect width="${W}" height="${H}" fill="#223"/><text x="540" y="1000" fill="#eef" font-size="140" text-anchor="middle" font-family="sans-serif">shot ${s.n}</text>` + TL.vignette();
  return { pic: `${head}${TL.defs()}${inner}`, shot: s.id, n: s.n };
}
export function parts(time) { const b = body(time), p = phraseAt(time); return { pic: b.pic, cap: p ? captionSvg(p.ln.phrases, p.u, optAt(shotAt(time).n, time)) : "", shot: b.shot, faces: [] }; }
export function probe(time) {
  const p = parts(time), q = phraseAt(time); let caption = null, captionLine = null;
  if (SUBS.on && q && p.cap) { caption = capBox(q.ln.phrases[q.pi], optAt(shotAt(time).n, time).y); captionLine = q.ln.id; }
  const talks = Object.fromEntries(ORDER.map((id) => [id, talk(id, time)]));
  return { shot: p.shot, faces: [], props: [], caption, captionLine, talks };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

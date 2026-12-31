// He is already home (vardøger), board core (24 Dec 2026), from the doll's. Times are 1x board seconds (timing.json; posted = 1x / 1.08).
// The composers' scene libs draw and move every shot: draw(shot, t, x) => svg body. A missing one shows the mood's wall colour + the shot number.
// Kit x = { shot, t0, t1, d (length), s (seconds since the shot's start), u (0..1), fr (0, 1, 2: which framing of this shot), framing (its VP view name), f0, f1, f (seconds since the framing's start), fd (its length), view, talk(id, t) (0..1, 0 after voEnd),
//   word(id, n | "word") (board time), voEnd(id), at(id), LINE, VD, mood, EV (events, board times: step1 handle cough key boots bootsShort nailIn ding knocks unlock doorOpen doorShut lockLast; lists run over the whole film),
//   knock (0..1: 1 at a knock on the door, gone 0.2 s later), handle (0..1 the latch jerks down, 0.15 s), step(n) (board times of the four steps of the n-th boots recording) }.
// The board does VD.resetIds(), VD.mood(...), draw, VD.grade / vignette / grain, captions. The cut to black = the end of the film (no black frames drawn).
import { readFileSync } from "node:fs";
import * as VD from "../../../../tools/svg2d/lib/legend-vd-look.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";

export const W = 1080, H = 1920, FPS = 30;
// The farm has no Inter: without this the captions fall back to a serif face and the page gets a black line on top.
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const DIR = "storyboards/series/legend/vardoger";
const TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8")), SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const DUR = TIM.end;
export const T = Object.assign(Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), { END: TIM.end });

const capText = (text) => { const ws = text.split(/\s+/), tot = text.length, k = Math.ceil(tot / 36); if (k < 2) return text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) out.push([]); out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
// caption breaks by hand where the length split would tear a sentence apart
const CUT = { L04: "Every night, they heard him|before he came.", L05: "Boots.|A cough.|The key.|And nobody there.", L06: "That's his vardøger.|It walks ahead of him|and guards us.|You hardly ever see it.", L08: "And ten minutes later,|he always was.", L09: "But tonight,|they heard nothing.|And there he sat.", L10: "Then came the boots.|And this time,|somebody was in them.", L11: "One of them wasn't Dad.|Let the wrong one in,|and the real one comes home|to an empty house.", L13: "He didn't answer.|His soup was full.|And his boots were dry.", L15: "Astrid?|It's me.|The key is frozen.", L17: "Astrid.|Who is that|in there with you?", L18: "First you hear him.|Then he comes.|And nobody had heard|the man inside.", L01: "Dad is home.|So who's on the stairs?", L12: "Dad?|We didn't hear you|come in." };
const rows = (SPEC.lines ?? SPEC).filter((r) => Array.isArray(r));
export const LINE = {};
for (const [id, who, text] of rows) {
  const tl = TIM.lines[id]; if (!tl) continue;
  const at = tl.at, words = align(text.split(/\s+/), tl.words.map((q) => [q[0], q[1] - at, q[2] - at]));
  const ln = { id, who, text, at, dur: tl.dur, voEnd: tl.voEnd, words, abs: tl.words.map((q) => [q[0], q[1], q[2]]) };
  ln.phrases = phrases(words, text, CUT[id] ?? capText(text));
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
    const len = Math.max(0.05, q[2] - q[1]), flaps = Math.max(1, Math.round(len / 0.25 * 3)), p = clamp((t - q[1]) / len);
    return ramp * (0.55 + 0.45 * (0.5 + 0.5 * Math.cos(p * flaps * 2 * Math.PI)));
  }
  return 0;
}
const talk = (id, t) => talkAt(id, t);
const word = (id, n) => { const ln = LINE[id]; if (!ln) return null; const i = typeof n === "number" ? n : ln.abs.findIndex((q) => q[0] === n); return ln.abs[i]?.[1] ?? null; };

// ---------------------------------------------------------------- scenes
import * as SA from "../../../../tools/svg2d/lib/legend-vd-scene-a.mjs";   // literal imports: the render snapshot follows only these
import * as SB from "../../../../tools/svg2d/lib/legend-vd-scene-b.mjs";
const DRAW = {};
for (const [m, a, b] of [[SA, 1, 18], [SB, 19, 34]]) for (let n = a; n <= b; n++) if (m.HAS.includes(n)) DRAW[n] = (t, x) => m.draw(n, t, x);
const SH = Object.fromEntries(TIM.shots.map((s) => [s.shot, s]));
const ALL = TIM.shots.map((s, i) => ({ id: "S" + String(s.shot).padStart(2, "0"), n: s.shot, at: s.t0, end: i === TIM.shots.length - 1 ? TIM.end : s.t1 }));
export const TIMELINE = ALL.map((s) => ({ id: s.id, at: s.at, end: s.end }));
function shotAt(t) { let s = null; for (const q of ALL) if (t >= q.at && t < q.end + 1e-9) s = q; return s ?? ALL[ALL.length - 1]; }

// ---------------------------------------------------------------- captions (band y 150-420; CAPY per shot, default 285)
const CAPY = {};   // { shot: y } where a face sits in the default band
const KEY = /^(dad|home|stairs|cough|open|nobody|vardøger|guards|ten|tonight|nothing|boots|somebody|wrong|empty|soup|dry|full|nils|key|frozen|who|inside|not|guarding)\W*$/i;
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true, y: 285 };
const optAt = (n) => (CAPY[n] ? { ...OPT, y: CAPY[n] } : OPT);
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3, ...TIM.shots.filter((q) => q.t0 >= LINE[ORDER[i]].end - 0.06).map((q) => q.t0));
const lineAt = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };
function phraseAt(t) { const ln = lineAt(t); if (!ln) return null; const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i; return pi < 0 ? null : { ln, u, pi }; }
function capBox(ph, y) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length; let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const r = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...r.map(len)), fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = r.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
export const EV = TIM.events;
const pulse = (list, t, len) => { let a = 0; for (const k of list) if (t >= k && t < k + len) a = Math.max(a, 1 - (t - k) / len); return a; };
const jerk = (list, t) => { let a = 0; for (const k of list) { const q = (t - k) / 0.24; if (q > 0 && q < 1) a = Math.max(a, Math.sin(Math.PI * Math.min(1, q))); } return a; };
export const SUBS = { on: true };

// ---------------------------------------------------------------- kit
const moodFor = (s, t, m) => {
  const k = t - s.at;
  if (s.n === 29) return ["glad", "uneasy", ease(k / 0.9)];
  if (s.n === 30) return ["uneasy", "door", 0.4];
  if (s.n === 32) return ["uneasy", "door", 0.4 + 0.6 * ease(k / 2)];
  if (s.n === 33) return ["door", "black", ease((k - 0.2) / 0.9)];
  return [m, m, 0];
};
export function kitAt(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), sh = SH[s.n];
  let fr = 0, framing = sh.view, f0 = s.at, f1 = s.end, m = sh.mood;
  (sh.framings ?? []).forEach(([k, a, b, mm], i) => { if (t >= a - 1e-9 && t < b) { fr = i; framing = k; f0 = a; f1 = b; m = mm; } });
  const [ma, mb, mu] = moodFor(s, t, m);
  return { shot: s.n, t0: s.at, t1: s.end, u: clamp((t - s.at) / (s.end - s.at)), fr, framing, f0, f1, f: t - f0, fd: f1 - f0, view: sh.view, T, LINE, talk, word, d: s.end - s.at, s: t - s.at, voEnd: (id) => LINE[id]?.voEnd, at: (id) => LINE[id]?.at,
    EV, step: (n) => EV.boots[n], knock: pulse(EV.knocks, t, 0.2), handle: jerk(EV.handle, t), VD, mood: ma, moodB: mb, moodU: mu };
}
function body(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), x = kitAt(time), head = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  VD.resetIds(); VD.mood(x.mood, x.moodB, x.moodU);
  const f = DRAW[s.n];
  const inner = f ? f(t, x) + VD.grade() + VD.vignette() + VD.grain(s.n)
    : `<rect width="${W}" height="${H}" fill="${VD.M.tar}"/><text x="540" y="1000" fill="${VD.M.tarL}" font-size="140" text-anchor="middle" font-family="sans-serif">shot ${s.n}</text>` + VD.vignette();
  return { pic: `${head}${VD.defs()}${inner}`, shot: s.id, n: s.n };
}
export function parts(time) { const b = body(time), p = phraseAt(time); return { pic: b.pic, cap: p ? captionSvg(p.ln.phrases, p.u, optAt(shotAt(time).n)) : "", shot: b.shot, faces: [] }; }
export function probe(time) {
  const p = parts(time), q = phraseAt(time); let caption = null, captionLine = null;
  if (SUBS.on && q && p.cap) { caption = capBox(q.ln.phrases[q.pi], optAt(shotAt(time).n).y); captionLine = q.ln.id; }
  const talks = Object.fromEntries(ORDER.map((id) => [id, talk(id, time)]));
  return { shot: p.shot, faces: [], props: [], caption, captionLine, talks };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

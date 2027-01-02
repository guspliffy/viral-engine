// The wife who never eats ("two mouths"), board core (22 Dec 2026), from the Kuntilanak's board. Times are 1x board seconds (timing.json; posted = 1x / 1.08).
// Pictures AND movement live in LIB/legend-tm-scene-house.mjs (shots 1-8, 10-18, 22-24, 36-38) and LIB/legend-tm-scene-out.mjs (9, 19-21, 25-35), each: draw(shot, t, x) -> svg.
// Kit x = { shot, t0, t1, u (0..1 through the shot), framing (name or null), f0, f1, view, cues, talk(id, t) (0..1, 0 after voEnd), word(id, n), TM, mood }.
// The board does TM.resetIds(), TM.mood(...), the scene's draw, TM.grade/vignette/grain, captions. A missing shot renders the mood's wall colour with its number. From cues.black a full black frame.
import * as HOUSE from "../../../../tools/svg2d/lib/legend-tm-scene-house.mjs";
import * as OUTS from "../../../../tools/svg2d/lib/legend-tm-scene-out.mjs";
import { readFileSync } from "node:fs";
import * as TM from "../../../../tools/svg2d/lib/legend-tm-look.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";

export const W = 1080, H = 1920, FPS = 30;
// The farm has no Inter: without this the captions fall back to a serif face and the page gets a black line on top.
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const DIR = "storyboards/series/legend/two-mouths";
const TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8")), SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const DUR = TIM.end;
export const T = Object.assign(Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), { END: TIM.end });

const halves = (text) => { const ws = text.split(/\s+/), tot = text.length, k = Math.ceil(tot / 36); if (k < 2) return text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) out.push([]); out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
const capText = (text) => (text.length <= 36 ? text : (text.match(/[^.?!]+[.?!]+/g) ?? [text]).map((s) => halves(s.trim())).join("|"));   // a phrase never crosses a sentence end
const rows = (SPEC.lines ?? SPEC).filter((r) => Array.isArray(r));
export const LINE = {};
for (const [id, who, text] of rows) {
  const tl = TIM.lines[id]; if (!tl) continue;
  const at = tl.at, words = align(text.split(/\s+/), tl.words.map((q) => [q[0], q[1] - at, q[2] - at]));
  const ln = { id, who, text, at, dur: tl.dur, voEnd: tl.voEnd, words, abs: tl.words.map((q) => [q[0], q[1], q[2]]) };
  ln.phrases = phrases(words, text, capText(text));
  for (let i = 1; i < ln.phrases.length; i++) { const pv = ln.phrases[i - 1], lw = pv.ws[pv.ws.length - 1]; ln.phrases[i].at = Math.max(ln.phrases[i].at, Math.min(ln.phrases[i].at + 0.55, lw[1] + 0.35)); }
  ln.end = tl.voEnd;
  LINE[id] = ln;
}
export const ORDER = Object.keys(LINE).sort((a, b) => LINE[a].at - LINE[b].at);
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));

// mouth driver: word runs (gap >= 0.12 s closes), ONE opening per syllable (never faster than 0.17 s: 3 flaps per 0.25 s made the big mouth's
// lips buzz), 0.4..1.0, 0.08 s ramp, 0 after voEnd (word times from timing.json win)
const RAMP = 0.08, SYL = (w) => Math.max(1, (w.toLowerCase().replace(/[^a-z]/g, "").replace(/e$/, "").match(/[aeiouy]+/g) ?? [1]).length);
function talkAt(id, t) {
  const ln = LINE[id]; if (!ln || t > ln.voEnd) return 0;
  const w = ln.abs, runs = [];
  for (const q of w) { const r = runs[runs.length - 1]; if (r && q[1] - r.e < 0.12) { r.e = q[2]; r.w.push(q); } else runs.push({ s: q[1], e: q[2], w: [q] }); }
  for (const r of runs) {
    if (t < r.s - RAMP / 2 || t > r.e + RAMP / 2) continue;
    const ramp = clamp((t - (r.s - RAMP / 2)) / RAMP) * clamp((r.e + RAMP / 2 - t) / RAMP);
    let q = r.w[0]; for (const x of r.w) if (t >= x[1]) q = x;
    const len = Math.max(0.05, q[2] - q[1]), flaps = Math.max(1, Math.min(SYL(q[0]), Math.floor(len / 0.17))), p = clamp((t - q[1]) / len);
    return ramp * (0.4 + 0.6 * Math.sin(p * flaps * Math.PI) ** 2);
  }
  return 0;
}
const talk = (id, t) => talkAt(id, t);
const word = (id, n) => { const ln = LINE[id]; if (!ln) return null; const i = typeof n === "number" ? n : ln.abs.findIndex((q) => q[0] === n); return ln.abs[i]?.[1] ?? null; };

// ---------------------------------------------------------------- slices
const OUTSHOTS = new Set([9, 19, 20, 21, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35]);
const DRAW = {};
for (const s of TIM.shots) { const m = OUTSHOTS.has(s.shot) ? OUTS : HOUSE; if (m && (!m.SHOTS || m.SHOTS.includes(s.shot))) DRAW[s.shot] = (t, x) => m.draw(s.shot, t, x); }
// beat(t): how far through the current beat, and its number. "tune" = 0.5 s grid from 0; "march" = 0.6 s grid from 59.5
export const beat = (t, kind = "tune") => { const [o, d] = kind === "march" ? [59.5, 0.6] : [0, 0.5], q = (t - o) / d + 1e-6; return { n: Math.floor(q), u: q - Math.floor(q) }; };
const SH = Object.fromEntries(TIM.shots.map((s) => [s.shot, s]));
const ALL = TIM.shots.map((s, i) => ({ id: "S" + String(s.shot).padStart(2, "0"), n: s.shot, at: s.t0, end: i === TIM.shots.length - 1 ? TIM.end : s.t1 }));
export const TIMELINE = ALL.map((s) => ({ id: s.id, at: s.at, end: s.end }));
function shotAt(t) { let s = null; for (const q of ALL) if (t >= q.at && t < q.end + 1e-9) s = q; return s ?? ALL[ALL.length - 1]; }
const BLACK_AT = TIM.cues.black == null ? Infinity : [].concat(TIM.cues.black)[0];   // no black in this film since 2 Jan 2027: it stops on its last real picture

// ---------------------------------------------------------------- captions (upper band y 200-640; capY per shot, default 420)
const CAPY = { 1: 235, 7: 190, 23: 235, 33: 165, 34: 165, 38: 175 };   // { shot: y }: the BEAM view has a face right under the default band, in 33 and 34 she lies on the roof there
const KEY = /never|hair|salty|futakuchi|onna|mouths?|fish|rice|next|dinner|ready|eating|eat|thin|sweating|money|iris|safe|inside|leave|chase|knew|hear|fresh|japan|sell|enough|yours/i;
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true, y: 400 };
const optAt = (n) => (CAPY[n] ? { ...OPT, y: CAPY[n] } : OPT);
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3, ...TIM.shots.filter((q) => q.t0 >= LINE[ORDER[i]].end - 0.06).map((q) => q.t0));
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
const C = TIM.cues;
const moodFor = (s, t) => {
  const m = SH[s.n].mood;
  if (s.n === 16) return ["cosy", "cold", ease((t - s.at) / 0.33)];
  if (s.n === 3) return ["cosy", "cold", 0.35 * ease((t - s.at) / 1.2)];
  if (s.n === 6) return ["cold", "cosy", ease((t - C.fishPull) / 0.5)];
  if (s.n === 7) return ["cosy", "cold", ease((t - 14) / 0.6)];
  if (s.n === 37) return ["cosy", "cold", 0.4 * ease((t - s.at) / 1.2)];
  if (s.n === 38) return ["cold", "cosy", 0.6 + 0.4 * ease((t - s.at) / 0.8)];
  return [m, m, 0];
};
export function kitAt(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), sh = SH[s.n];
  let framing = null, f0 = null, f1 = null;
  for (const [k, a, b] of sh.framings ?? []) if (t >= a - 1e-9 && t < b) { framing = k; f0 = a; f1 = b; }
  const [ma, mb, mu] = moodFor(s, t);
  return { shot: s.n, t0: s.at, t1: s.end, u: clamp((t - s.at) / (s.end - s.at)), framing, f0, f1, view: sh.view, cues: TIM.cues, T, LINE, talk, word, beat, TM, mood: ma, moodB: mb, moodU: mu };
}
function body(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), x = kitAt(time), head = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  if (time >= BLACK_AT) return { pic: `${head}<rect width="${W}" height="${H}" fill="#000"/>`, shot: s.id };
  TM.resetIds(); TM.mood(x.mood, x.moodB, x.moodU);
  const f = DRAW[s.n];
  const inner = f ? f(t, x) + TM.grade() + TM.vignette() + TM.grain(s.n)
    : `<rect width="${W}" height="${H}" fill="${TM.M.wall}"/><text x="540" y="1000" fill="${TM.M.wallD}" font-size="140" text-anchor="middle" font-family="sans-serif">shot ${s.n}</text>` + TM.vignette();
  return { pic: `${head}${TM.defs()}${inner}`, shot: s.id, n: s.n };
}
export function parts(time) { const b = body(time), p = phraseAt(time); return { pic: b.pic, cap: p ? captionSvg(p.ln.phrases, p.u, optAt(shotAt(time).n)) : "", shot: b.shot, faces: [] }; }
export function probe(time) {
  const p = parts(time), q = phraseAt(time); let caption = null, captionLine = null;
  if (SUBS.on && q && p.cap) { caption = capBox(q.ln.phrases[q.pi], optAt(shotAt(time).n).y); captionLine = q.ln.id; }
  const talks = Object.fromEntries(ORDER.map((id) => [id, talk(id, time)]));
  return { shot: p.shot, faces: [], props: [], caption, captionLine, talks };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

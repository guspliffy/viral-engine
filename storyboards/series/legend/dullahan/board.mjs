// The Dullahan, board core B0 (22 Dec 2026). Copy of the Kuntilanak core, changed per briefs/B0-board.md.
// Times are 1x board seconds (timing.json; posted = 1x / 1.08). Slices s1..s6 each export shots = [{ shot, draw: (t, x) => svg }].
// Kit x = { shot, t0, t1, u (0..1 through the shot), framing (name or null), f0, f1, view, cues, talk(id, t) (0..1, 0 after voEnd),
//   word(id, n) (board time of word n), DU, mood, moodB, moodU, scene(which "A"|"B", id, t, x) }. The board does DU.resetIds(), DU.mood(...), slice draw, DU.grade/vignette/grain, captions.
// Scenes: A = legend-dul-scene-door.mjs, B = legend-dul-scene-room.mjs, both export draw(shot, t, x) => svg (shot = number, or "20A" / "20B").
// A missing scene, or a draw that throws or returns nothing, renders the mood's wall colour with the shot number (warned once on stderr). From cues.black a full black frame.
import { readFileSync, existsSync } from "node:fs";
import * as DU from "../../../../tools/svg2d/lib/legend-dul-look.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";

export const W = 1080, H = 1920, FPS = 30;
// The farm has no Inter: without this the captions fall back to a serif face and the page gets a black line on top.
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const DIR = "storyboards/series/legend/dullahan";
const TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8")), SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const DUR = TIM.end;
export const T = Object.assign(Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), { END: TIM.end });

const half = (text) => { const ws = text.split(/\s+/), tot = text.length, k = Math.ceil(tot / 36); if (k < 2) return [text]; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) out.push([]); out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")); };
// a caption never runs over a full stop into the next sentence, except two short ones that fit together ("And you? Are you Kate?")
const capText = (text) => (text.match(/(?:[^.?!]|\.\.\.|\.(?=\S))+[.?!]*\s*/g) ?? [text]).map((q) => q.trim()).filter(Boolean).reduce((a, q) => { if (a.length && (a[a.length - 1] + " " + q).length <= 26) a[a.length - 1] += " " + q; else a.push(q); return a; }, []).flatMap(half).join("|");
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

// ---------------------------------------------------------------- scenes (the composers' pictures) and slices
const SCENES = {};
for (const [k, f] of [["A", "legend-dul-scene-door"], ["B", "legend-dul-scene-room"]]) {
  const url = new URL(`../../../../tools/svg2d/lib/${f}.mjs`, import.meta.url);
  if (!existsSync(url)) continue;
  try { SCENES[k] = await import(url.href); } catch (e) { console.warn(`board: scene ${f} does not load: ${e.message}`); }
}
const warned = new Set();
const card = (id) => `<rect width="${W}" height="${H}" fill="${DU.M.wall}"/><text x="540" y="1000" fill="${DU.M.wallD}" font-size="140" font-weight="900" text-anchor="middle" font-family="Inter, sans-serif">shot ${id}</text>`;
function scene(which, id, t, x) {
  const sc = SCENES[which];
  if (sc) try { const out = sc.draw(id, t, x); if (out) return out; } catch (e) { if (!warned.has(id)) { warned.add(id); console.warn(`board: scene ${which} shot ${id} at ${t.toFixed(2)}: ${e.message}`); } }
  return card(id);
}
const SLICES = ["s1", "s2", "s3", "s4", "s5", "s6"], DRAW = {};
for (const sl of SLICES) { if (!existsSync(`${DIR}/${sl}.mjs`)) continue; const m = await import(`./${sl}.mjs`); for (const s of m.shots) DRAW[s.shot] = s.draw; }
const SH = Object.fromEntries(TIM.shots.map((s) => [s.shot, s]));
const ALL = TIM.shots.map((s, i) => ({ id: "S" + String(s.shot).padStart(2, "0"), n: s.shot, at: s.t0, end: i === TIM.shots.length - 1 ? TIM.end : s.t1 }));
export const TIMELINE = ALL.map((s) => ({ id: s.id, at: s.at, end: s.end }));
function shotAt(t) { let s = null; for (const q of ALL) if (t >= q.at && t < q.end + 1e-9) s = q; return s ?? ALL[ALL.length - 1]; }
const BLACK_AT = [].concat(TIM.cues.black)[0];

// ---------------------------------------------------------------- captions (upper band y 200-640; capY per shot, default 420)
const CAPY = { 1: 250, 6: 230, 20: 235 };   // { shot: y } where a face sits in the default band
const KEY = /\b(kate|dullahan|die|silent|house|face|three|rain|answer|two|one|night|lied|all|fire|call|heart|slow|another|here)(s|ed)?\b/i;
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true, y: 420 };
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
const span = (t, [a, b]) => ease((t - a) / (b - a));
const STROKE = 0.15;   // each of the twelve strokes takes 1/12 of the warmth in this time
const moodFor = (s, t) => {
  if (s.n === 11) return ["room", "cold", span(t, TIM.cues.topOpen)];
  if (s.n === 18) return ["cold", "room", span(t, TIM.cues.gone)];
  if (s.n === 20 && t >= 46.1) return ["glass", "glass", 0];
  if (s.n === 34) return ["room", "midnight", TIM.cues.strokes.reduce((u, a) => u + ease((t - a) / STROKE), 0) / TIM.cues.strokes.length];
  const m = SH[s.n].mood;
  return [m, m, 0];
};
export function kitAt(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), sh = SH[s.n];
  let framing = null, f0 = null, f1 = null;
  for (const [k, a, b] of sh.framings ?? []) if (t >= a - 1e-9 && t < b) { framing = k; f0 = a; f1 = b; }
  const [ma, mb, mu] = moodFor(s, t);
  return { shot: s.n, t0: s.at, t1: s.end, u: clamp((t - s.at) / (s.end - s.at)), framing, f0, f1, view: sh.view, cues: TIM.cues, T, LINE, talk, word, DU, scene, mood: ma, moodB: mb, moodU: mu };
}
function body(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), x = kitAt(time), head = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  if (time >= BLACK_AT) return { pic: `${head}<rect width="${W}" height="${H}" fill="#000"/>`, shot: s.id };
  DU.resetIds(); DU.mood(x.mood, x.moodB, x.moodU);
  const f = DRAW[s.n];
  const inner = (f ? f(t, x) : card(s.n)) + DU.grade() + DU.vignette() + DU.grain(s.n);
  return { pic: `${head}${DU.defs()}${inner}`, shot: s.id, n: s.n };
}
export function parts(time) { const b = body(time), p = phraseAt(time); return { pic: b.pic, cap: p ? captionSvg(p.ln.phrases, p.u, optAt(shotAt(time).n)) : "", shot: b.shot, faces: [] }; }
export function probe(time) {
  const p = parts(time), q = phraseAt(time); let caption = null, captionLine = null;
  if (SUBS.on && q && p.cap) { caption = capBox(q.ln.phrases[q.pi], optAt(shotAt(time).n).y); captionLine = q.ln.id; }
  const talks = Object.fromEntries(ORDER.map((id) => [id, talk(id, time)]));
  return { shot: p.shot, faces: [], props: [], caption, captionLine, talks };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

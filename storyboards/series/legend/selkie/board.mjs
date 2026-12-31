// The Selkie's skin ("Dad hid Mom's skin."), board core (22 Dec 2026), the Sayona core with this film's kit.
// Times are 1x board seconds (timing.json; posted = 1x / 1.08). Slices s1, s2 = the composers' scene libs, each exports shots = [{ shot, draw: (t, x) => svg }].
// Kit x = { shot (1 | "5a" ..), t0, t1, u (0..1 through the shot), view, cues, T, LINE, talk(id, t) (0..1, 0 after voEnd), word(id, n) (board time of word n), SK, drip(t) }.
//   drip(t) = { u } while a drop falls: u = seconds since the last drip of cues.drips (null before the first); the ONE clock of the skin, picture and sound read it.
// The board does SK.resetIds(), SK.mood(...), slice draw, SK.grade / vignette / grain, captions. The film ends hard at timing.end, in the middle of the count.
import { readFileSync, existsSync } from "node:fs";
import * as SK from "../../../../tools/svg2d/lib/legend-sk-look.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";

export const W = 1080, H = 1920, FPS = 30;
// The farm has no Inter: without this the captions fall back to a serif face and the page gets a black line on top.
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const DIR = "storyboards/series/legend/selkie";
const TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8")), SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const DUR = TIM.end;
export const T = Object.assign(Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), { END: TIM.end });

// captions break where a sentence or a thought ends, never inside one (typed by hand)
const BREAK = { L04: "Inga, my love.|Have you seen my skin?", L06: "Mom was a selkie.|Without that skin,|she could never go home.", L07: "Every night, the seals|came to get her.|But they were looking at Inga.", L10: "So Inga kept quiet.|And without the sea,|Mom began to crack.", L21: "But if Mom forgot her,|why did Dad nail the window shut?" };
const capText = (text) => { const hand = Object.values(BREAK).find((b) => b.replaceAll("|", " ") === text); if (hand) return hand; const ws = text.split(/\s+/), tot = text.length, k = Math.ceil(tot / 36); if (k < 2) return text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) out.push([]); out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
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

// ---------------------------------------------------------------- slices
const SLICES = ["s1", "s2"], DRAW = {};
for (const sl of SLICES) { if (!existsSync(`${DIR}/${sl}.mjs`)) continue; const m = await import(`./${sl}.mjs`); for (const s of m.shots) DRAW[s.shot] = s.draw; }
const SH = Object.fromEntries(TIM.shots.map((s) => [s.shot, s]));
const ALL = TIM.shots.map((s, i) => ({ id: "S" + String(s.shot).padStart(2, "0"), n: s.shot, at: s.t0, end: i === TIM.shots.length - 1 ? TIM.end : s.t1 }));
import { INNER } from "./s1.mjs";
export const TIMELINE = ALL.flatMap((s) => (INNER[s.n] ? [{ id: s.id, at: s.at, end: INNER[s.n] }, { id: s.id + "i", at: INNER[s.n], end: s.end }] : [{ id: s.id, at: s.at, end: s.end }]));
function shotAt(t) { let s = null; for (const q of ALL) if (t >= q.at && t < q.end + 1e-9) s = q; return s ?? ALL[ALL.length - 1]; }
const BLACK_AT = 1e9;

// ---------------------------------------------------------------- captions (upper band y 200-640; capY per shot, default 420)
const CAPY = Object.fromEntries(TIM.shots.map((s) => [s.shot, s.capY]));   // the caption centre per shot, from make-timing.py
const KEY = /skin|mom|selkie|seals|inga\.|forgets|forget|crack|three|hundred|air|learn|window|pulled|eyes|nail|dripped|came|back|dad|place|deep|one|two/i;
const OPT = { key: KEY, keyColor: "#8fe0ff", maxFs: 74, width: 940, wrapAt: 19, reveal: true, y: 330 };
const optAt = (n, t = 0) => (n === 4 && t >= INNER[4] - 1e-6 ? { ...OPT, y: 1680 } : CAPY[n] ? { ...OPT, y: CAPY[n] } : OPT);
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
const sm = ease;
export const DRIP_FALL = 0.42;   // the drop leaves this long before its cue and LANDS on the cue (the sound sits on the cue)
export const dripAt = (t) => { let l = null; for (const d of TIM.cues.drips) if (t >= d - DRIP_FALL) l = d - DRIP_FALL; return l === null ? null : t - l; };
const moodFor = (s, t) => {
  const C = TIM.cues, m = SH[s.n].mood;
  if (s.n === "17a") return ["hearth", "moon", ease((t - C.lampOut) / 0.12)];
  if (s.n === 29) return ["bay", "under", ease((t - C.waterOver) / 0.35)];
  return [m, m, 0];
};
export function kitAt(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), sh = SH[s.n];
  let framing = null, f0 = null, f1 = null;
  for (const [k, a, b] of sh.framings ?? []) if (t >= a - 1e-9 && t < b) { framing = k; f0 = a; f1 = b; }
  const [ma, mb, mu] = moodFor(s, t);
  return { shot: s.n, t0: s.at, t1: s.end, u: clamp((t - s.at) / (s.end - s.at)), framing, f0, f1, view: sh.view, cues: TIM.cues, T, LINE, talk, word, SK, mood: ma, moodB: mb, moodU: mu, drip: dripAt(t) };
}
function body(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), x = kitAt(time), head = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  if (time >= BLACK_AT) return { pic: `${head}<rect width="${W}" height="${H}" fill="#000"/>`, shot: s.id };
  SK.resetIds(); SK.mood(x.mood, x.moodB, x.moodU);
  const f = DRAW[s.n];
  const inner = f ? f(t, x) + SK.grade() + SK.vignette() + SK.grain(parseInt(s.n, 10))
    : `<rect width="${W}" height="${H}" fill="${SK.M.stoneD}"/><text x="540" y="1000" fill="${SK.M.stoneL}" font-size="140" text-anchor="middle" font-family="sans-serif">shot ${s.n}</text>` + SK.vignette();
  return { pic: `${head}${SK.defs()}${inner}`, shot: s.id, n: s.n };
}
export function parts(time) { const b = body(time), p = phraseAt(time); return { pic: b.pic, cap: p ? captionSvg(p.ln.phrases, p.u, optAt(shotAt(time).n, time)) : "", shot: b.shot, faces: [] }; }
export function probe(time) {
  const p = parts(time), q = phraseAt(time); let caption = null, captionLine = null;
  if (SUBS.on && q && p.cap) { caption = capBox(q.ln.phrases[q.pi], optAt(shotAt(time).n, time).y); captionLine = q.ln.id; }
  const talks = Object.fromEntries(ORDER.map((id) => [id, talk(id, time)]));
  return { shot: p.shot, faces: [], props: [], caption, captionLine, talks };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

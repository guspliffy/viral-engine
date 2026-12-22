// Izanami ("That's not his wife's hand."), board core (22 Dec 2026), from the board of The wife who never eats. Times are 1x board seconds (timing.json; posted = 1x / 1.08).
// Pictures AND movement live in LIB/legend-iz-scene-cave.mjs (shots 1-12, 35, 36), LIB/legend-iz-scene-hall.mjs (13-19, 24, 26, 27) and LIB/legend-iz-scene-out.mjs (20-23, 25, 28-34), each: export SHOTS = [...], draw(shot, t, x) -> svg.
// Kit x = { shot, t0, t1, u (0..1 through the shot), framing (name or null), f0, f1, view, cues, T, LINE, talk(id, t) (0..1, 0 after voEnd), word(id, n) (board time of word n), IZ, mood }.
// The board does IZ.resetIds(), IZ.mood(...), the scene's draw, IZ.grade / vignette / grain, captions. A missing shot renders the mood's rock colour with its number. From cues.black a full black frame.
import { readFileSync, existsSync } from "node:fs";
import * as IZ from "../../../../tools/svg2d/lib/legend-iz-look.mjs";
import * as IP from "../../../../tools/svg2d/lib/legend-iz-plan.mjs";
import { mouthAt } from "../../../../tools/svg2d/lib/mouthtime.mjs";
import { align, phrases, captionSvg, capGroups } from "../../../../tools/svg2d/lib/captions.mjs";

export const W = 1080, H = 1920, FPS = 30;
// The farm has no Inter: without this the captions fall back to a serif face and the page gets a black line on top.
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const DIR = "storyboards/series/legend/izanami";
const TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8")), SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const DUR = TIM.end;
export const T = Object.assign(Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), { END: TIM.end });

const rows = (SPEC.lines ?? SPEC).filter((r) => Array.isArray(r));
export const LINE = {};
// one sentence, one caption (the automatic split mixed the end of one with the start of the next)
const GROUPS = { L02: "Izanami.|I'd know your hand anywhere.", L06: "Whoever eats down there,|stays there.|His wife already had.", L07: "Almost, my love!|They may let me go!", L08: "Was that my comb?|No light!|If you see me, I can't come home!", L13: "Don't look at me.|Not yet.", L22: "Then fifteen hundred|will be born.|Every day.", L24: "After that, nobody lit|just one light at night.|He did.|For her." };
for (const [id, who, text] of rows) {
  const tl = TIM.lines[id]; if (!tl) continue;
  const at = tl.at, words = align(text.split(/\s+/), tl.words.map((q) => [q[0], q[1] - at, q[2] - at]));
  const ln = { id, who, text, at, dur: tl.dur, voEnd: tl.voEnd, words, abs: tl.words.map((q) => [q[0], q[1], q[2]]) };
  ln.phrases = phrases(words, text, GROUPS[id] ?? capGroups(text));
  { const cut = TIM.shots.find((q) => q.t0 > at + 0.01 && q.t0 < at + 0.3); if (cut) ln.phrases[0].at = Math.max(ln.phrases[0].at, cut.t0 - at + 0.04); }   // a line that starts just before a cut shows its caption with the new picture
  for (let i = 1; i < ln.phrases.length; i++) { const pv = ln.phrases[i - 1], lw = pv.ws[pv.ws.length - 1]; ln.phrases[i].at = Math.max(ln.phrases[i].at, Math.min(ln.phrases[i].at + 0.55, lw[1] + 0.35)); }
  ln.end = tl.voEnd;
  LINE[id] = ln;
}
export const ORDER = Object.keys(LINE).sort((a, b) => LINE[a].at - LINE[b].at);
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));

const talkAt = (id, t) => (LINE[id] ? mouthAt(LINE[id].abs, t, LINE[id].voEnd) : 0);
const talk = (id, t) => talkAt(id, t);
const word = (id, n) => { const ln = LINE[id]; if (!ln) return null; const i = typeof n === "number" ? n : ln.abs.findIndex((q) => q[0] === n); return ln.abs[i]?.[1] ?? null; };

// ---------------------------------------------------------------- slices
const DRAW = {};
for (const lib of ["cave", "hall", "out"]) { const f = `tools/svg2d/lib/legend-iz-scene-${lib}.mjs`; if (!existsSync(f)) continue; const m = await import(`../../../../${f}`); for (const n of m.SHOTS) DRAW[n] = (t, x) => m.draw(n, t, x); }
const SH = Object.fromEntries(TIM.shots.map((s) => [s.shot, s]));
const ALL = TIM.shots.map((s, i) => ({ id: "S" + String(s.shot).padStart(2, "0"), n: s.shot, at: s.t0, end: i === TIM.shots.length - 1 ? TIM.end : s.t1 }));
export const TIMELINE = ALL.map((s) => ({ id: s.id, at: s.at, end: s.end }));
function shotAt(t) { let s = null; for (const q of ALL) if (t >= q.at && t < q.end + 1e-9) s = q; return s ?? ALL[ALL.length - 1]; }
const BLACK_AT = [].concat(TIM.cues.black)[0];

// ---------------------------------------------------------------- captions (upper band y 200-640; capY per shot, default 420)
const CAPY = Object.fromEntries(TIM.shots.map((q) => [q.shot, q.capY ?? IP.VIEWS[q.view].capY]));
const KEY = /\bnot\b|wife|hand|izanami|goddess|dead|cold|rice|eats|stays|almost|love|light|comb|home|anyway|yes|look|step|shamed|hungry|herself|leave|thousand|hundred|born|word|nobody|never/i;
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
  const m = SH[s.n].mood, q = (at, f) => clamp((t - at) * FPS / f);
  if (s.n === 10) return ["blue", "flame", q(C.flameOn, 4)];
  if (s.n === 20) return ["flame", "blue", q(C.flameDies, 6)];
  if (s.n === 23) return ["blue", "day", q(s.at, 8)];
  if (s.n === 33) return ["home", "hflame", q(C.flame2, 4)];
  if (s.n === 36) return ["home", "home", 0];
  if (s.n === 35) return ["hflame", "home", q(C.pinch + 0.07, 3)];
  return [m, m, 0];
};
export function kitAt(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), sh = SH[s.n];
  let framing = null, f0 = null, f1 = null;
  for (const [k, a, b] of sh.framings ?? []) if (t >= a - 1e-9 && t < b) { framing = k; f0 = a; f1 = b; }
  const [ma, mb, mu] = moodFor(s, t);
  return { shot: s.n, t0: s.at, t1: s.end, u: clamp((t - s.at) / (s.end - s.at)), framing, f0, f1, view: sh.view, cues: TIM.cues, T, LINE, talk, word, IZ, mood: ma, moodB: mb, moodU: mu };
}
function body(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), x = kitAt(time), head = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  if (time >= BLACK_AT) return { pic: `${head}<rect width="${W}" height="${H}" fill="#000"/>`, shot: s.id };
  IZ.resetIds(); IZ.mood(x.mood, x.moodB, x.moodU);
  const f = DRAW[s.n];
  const inner = f ? f(t, x) + IZ.grade() + IZ.vignette() + IZ.grain(s.n)
    : `<rect width="${W}" height="${H}" fill="${IZ.M.rock}"/><text x="540" y="1000" fill="${IZ.M.rockD}" font-size="140" text-anchor="middle" font-family="sans-serif">shot ${s.n}</text>` + IZ.vignette();
  return { pic: `${head}${IZ.defs()}${inner}`, shot: s.id, n: s.n };
}
export function parts(time) { const b = body(time), p = phraseAt(time); return { pic: b.pic, cap: p ? captionSvg(p.ln.phrases, p.u, optAt(shotAt(time).n)) : "", shot: b.shot, faces: [] }; }
export function probe(time) {
  const p = parts(time), q = phraseAt(time); let caption = null, captionLine = null;
  if (SUBS.on && q && p.cap) { caption = capBox(q.ln.phrases[q.pi], optAt(shotAt(time).n).y); captionLine = q.ln.id; }
  const talks = Object.fromEntries(ORDER.map((id) => [id, talk(id, time)]));
  return { shot: p.shot, faces: [], props: [], caption, captionLine, talks };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

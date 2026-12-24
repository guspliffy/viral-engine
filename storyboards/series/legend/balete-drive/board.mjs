// Only in the mirror (White Lady of Balete Drive), board core (23 Dec 2026), the Teke Teke core with this film's kit.
// Times are 1x board seconds (timing.json; posted = 1x / 1.08). Slices s1, s2 = the composers' scene libs, each exports shots = [{ shot: "4b", draw: (t, x) => svg }].
// Kit x = { shot, t0, t1, u (0..1 through the shot), view, cues, T, LINE, talk(id, t) (0..1, 0 after voEnd), word(id, n | "text") (board time of a word), BD, mood }.
// The board does BD.resetIds(), BD.mood(...), slice draw, BD.grade / vignette / grain, captions. Black frames: from cues.black to the end, and from cues.bang to shot 24.
import { readFileSync, existsSync } from "node:fs";
import { resetIds as figureIds } from "../../../../tools/svg2d/lib/folklore/base/figure.mjs";
import { resetIds as stockIds } from "../../../../tools/svg2d/lib/folklore/stock/draw.mjs";
import * as BD from "../../../../tools/svg2d/lib/legend-bd-look.mjs";
import { mouthAt } from "../../../../tools/svg2d/lib/mouthtime.mjs";
import { align, phrases, captionSvg, capGroups } from "../../../../tools/svg2d/lib/captions.mjs";

export const W = 1080, H = 1920, FPS = 30;
// The farm has no Inter: without this the captions fall back to a serif face and the page gets a black line on top.
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const DIR = "storyboards/series/legend/balete-drive";
const TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8")), SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const DUR = TIM.end;
export const T = Object.assign(Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), { END: TIM.end });

const rows = (SPEC.lines ?? SPEC).filter((r) => Array.isArray(r));
export const LINE = {};
for (const [id, who, text] of rows) {
  const tl = TIM.lines[id]; if (!tl) continue;
  const at = tl.at, words = align(text.split(/\s+/), tl.words.map((q) => [q[0], q[1] - at, q[2] - at]));
  const ln = { id, who, text, at, dur: tl.dur, voEnd: tl.voEnd, words, abs: tl.words.map((q) => [q[0], q[1], q[2]]) };
  ln.phrases = phrases(words, text, capGroups(text));
  for (let i = 1; i < ln.phrases.length; i++) { const pv = ln.phrases[i - 1], lw = pv.ws[pv.ws.length - 1]; ln.phrases[i].at = Math.max(ln.phrases[i].at, Math.min(ln.phrases[i].at + 0.55, lw[1] + 0.35)); }
  ln.end = tl.voEnd;
  LINE[id] = ln;
}
export const ORDER = Object.keys(LINE).sort((a, b) => LINE[a].at - LINE[b].at);
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));

// mouth: the shared driver (lib/mouthtime.mjs), 0 after voEnd
const talk = (id, t) => { const ln = LINE[id]; return ln ? mouthAt(ln.abs, t, ln.voEnd) : 0; };
const word = (id, n) => { const ln = LINE[id]; if (!ln) return null; const i = typeof n === "number" ? n : ln.abs.findIndex((q) => q[0] === n); return ln.abs[i]?.[1] ?? null; };

// ---------------------------------------------------------------- slices
const SLICES = ["s1", "s2"], DRAW = {};
for (const sl of SLICES) { if (!existsSync(`${DIR}/${sl}.mjs`)) continue; const m = await import(`./${sl}.mjs`); for (const s of m.shots) DRAW[s.shot] = s.draw; }
const SH = Object.fromEntries(TIM.shots.map((s) => [s.shot, s]));
const ALL = TIM.shots.map((s, i) => ({ id: "S" + (/^\d(\D|$)/.test(s.shot) ? "0" : "") + s.shot, n: s.shot, at: s.t0, end: i === TIM.shots.length - 1 ? TIM.end : s.t1 }));
export const TIMELINE = ALL.map((s) => ({ id: s.id, at: s.at, end: s.end }));
function shotAt(t) { let s = null; for (const q of ALL) if (t >= q.at && t < q.end + 1e-9) s = q; return s ?? ALL[ALL.length - 1]; }
const BLACK_AT = TIM.cues.black, isBlack = (t) => t >= BLACK_AT || (t >= TIM.cues.bang && t < T["24"]);

// ---------------------------------------------------------------- captions (upper band y 200-640; capY per shot, default 420)
const CAPY = Object.fromEntries(TIM.shots.map((s) => [s.shot, s.capY]));   // the caption centre per shot, from make-timing.py
const KEY = /mirror|empty|turn|around|white|lady|balete|closer|look|me|behind|seven|shoe|empty|headlights|moving|crying|back|sorry|tree|never|came|home/i;
const OPT = { key: KEY, keyColor: "#ffd84a", maxFs: 74, width: 940, wrapAt: 19, reveal: true, y: 330 };
const FS = { FRONT_IN: 62, FACE: 66 };   // FRONT_IN: the captions stand in the narrow band between mirror and hair
const optAt = (n) => ({ ...OPT, y: CAPY[n] ?? OPT.y, maxFs: FS[SH[n]?.view] ?? OPT.maxFs });
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3, ...TIM.shots.filter((q) => q.t0 >= LINE[ORDER[i]].end - 0.06).map((q) => q.t0));
const lineAt = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };
function phraseAt(t) { if (isBlack(t)) return null; const ln = lineAt(t); if (!ln) return null; const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i; return pi < 0 ? null : { ln, u, pi }; }
function capBox(ph, y, max = OPT.maxFs) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length; let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const r = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...r.map(len)), fs = Math.min(max, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = r.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
export const SUBS = { on: true };

// ---------------------------------------------------------------- kit
export function kitAt(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), sh = SH[s.n];
  return { shot: s.n, t0: s.at, t1: s.end, u: clamp((t - s.at) / (s.end - s.at)), view: sh.view, cues: TIM.cues, T, LINE, talk, word, BD, mood: sh.mood };
}
function body(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), x = kitAt(time), head = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  if (isBlack(time)) return { pic: `${head}<rect width="${W}" height="${H}" fill="#000"/>`, shot: s.id };
  BD.resetIds(); figureIds(); stockIds(); BD.mood(x.mood);
  const f = DRAW[s.n];
  const inner = f ? f(t, x) + BD.grade() + BD.vignette() + BD.grain(parseInt(s.n))
    : `<rect width="${W}" height="${H}" fill="${BD.M.sky}"/><text x="540" y="1000" fill="${BD.M.maskL}" font-size="140" text-anchor="middle" font-family="sans-serif">shot ${s.n}</text>` + BD.vignette();
  return { pic: `${head}${BD.defs()}${inner}`, shot: s.id, n: s.n };
}
export function parts(time) { const b = body(time), p = phraseAt(time); return { pic: b.pic, cap: p ? captionSvg(p.ln.phrases, p.u, optAt(shotAt(time).n)) : "", shot: b.shot, faces: [] }; }
export function probe(time) {
  const p = parts(time), q = phraseAt(time); let caption = null, captionLine = null;
  if (SUBS.on && q && p.cap) { caption = capBox(q.ln.phrases[q.pi], optAt(shotAt(time).n).y, optAt(shotAt(time).n).maxFs); captionLine = q.ln.id; }
  const talks = Object.fromEntries(ORDER.map((id) => [id, talk(id, time)]));
  return { shot: p.shot, faces: [], props: [], caption, captionLine, talks };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

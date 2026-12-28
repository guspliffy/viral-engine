// Mae Nak (Thailand), board core (28 Dec 2026), from the Headless Mule's. Times are 1x board seconds (timing.json; posted = 1x / 1.08).
// The four scene files draw and move every shot: draw(shot, s, x), s = seconds into the shot, x = { t, d, u, talk(role), cue(name) }. The board does resetIds, mood, light, grain, captions. Cue black31 = black.
import { readFileSync, existsSync } from "node:fs";
import * as TL from "../../../../tools/svg2d/lib/legend-nak-look.mjs";
import { resetIds as figIds } from "../../../../tools/svg2d/lib/legend-nak-people.mjs";
import { align, phrases, captionSvg, capGroups } from "../../../../tools/svg2d/lib/captions.mjs";

export const W = 1080, H = 1920, FPS = 30;
// The farm has no Inter: without this the captions fall back to a serif face and the page gets a black line on top.
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const DIR = "storyboards/series/legend/mae-nak";
const TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8")), SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const DUR = TIM.end;
export const T = Object.assign(Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), { END: TIM.end });

const BREAKS = { L01: "Never tell his wife|that she's dead.", L02: "Why are you shaking,|my love?", L03: "He came home|from the war tonight.|Then the wind|opened the window.|Two graves.|Hers,|and their baby's.", L04: "Eat.|It's still warm.", L05: "Psst! Don't say it!|The midwife talked.|She was dead|by morning.", L06: "Run to the temple.|The dead can't|pass the gate.", L07: "Who are you|talking to?", L08: "A rat.|Just a rat.", L09: "In Bangkok,|people still bring|Mae Nak dresses.|And toys|for the baby.", L10: "You're...|you're so beautiful.", L13: "For a moment,|he forgot|she was dead.", L14: "Oh.|My lime.", L15: "Your rat|has five toes.", L16: "Look at me.|I missed you.|Every single day.", L17: "It was the only thing|he didn't lie about.", L18: "Then hold your son.|He never cries.|Isn't he good?", L19: "He's so cold.|I'll get some wood.", L20: "Promise|you'll come back.", L22: "Don't run.|Not while|she's watching.", L24: "You're dead!|You're both dead!", L26: "I only hoped|nobody|would tell you." };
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
import * as SA from "../../../../tools/svg2d/lib/legend-nak-scene-a.mjs";   // literal imports: the render snapshot follows only these
import * as SB from "../../../../tools/svg2d/lib/legend-nak-scene-b.mjs";
import * as SC from "../../../../tools/svg2d/lib/legend-nak-scene-c.mjs";
import * as SD from "../../../../tools/svg2d/lib/legend-nak-scene-d.mjs";
const DRAW = {};
for (const m of [SA, SB, SC, SD]) for (const n of m.HAS) DRAW[n] = m.draw;
const SH = Object.fromEntries(TIM.shots.map((s) => [s.shot, s]));
const ALL = TIM.shots.map((s, i) => ({ id: "S" + String(s.shot).padStart(2, "0"), n: s.shot, at: s.t0, end: i === TIM.shots.length - 1 ? TIM.end : s.t1 }));
export const TIMELINE = ALL.map((s) => ({ id: s.id, at: s.at, end: s.end }));
function shotAt(t) { let s = null; for (const q of ALL) if (t >= q.at && t < q.end + 1e-9) s = q; return s ?? ALL[ALL.length - 1]; }

// ---------------------------------------------------------------- captions (band y 150-420; CAPY per shot, default 285)
const CAPY = { 5: 1560, 7: 300 };   // default 285
const KEY = /^(dead|graves|baby's|baby|never|midwife|temple|gate|rat|toes|lime|wife|cold|promise|promised|know|cries|tell|five|run)\W*$/i;
const OPT = { key: KEY, keyColor: "#ffc23c", maxFs: 74, width: 940, wrapAt: 19, reveal: true, y: 285 };
const optAt = (n) => (CAPY[n] ? { ...OPT, y: CAPY[n] } : OPT);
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
export const CUE = Object.fromEntries(Object.entries(TIM.cues).map(([k, v]) => [k, SH[+k.match(/\d+$/)[0]].t0 + v]));   // board seconds
export const SUBS = { on: true };

const cue = (n) => { if (!(n in TIM.cues)) throw new Error(`mae-nak board: no cue "${n}"`); return TIM.cues[n]; };
export function kitAt(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), sh = SH[s.n]; let framing = null; for (const [k, a, z] of sh.framings ?? []) if (t >= a - 1e-9 && t < z) framing = k;
  return { shot: s.n, t, t0: s.at, t1: s.end, d: s.end - s.at, s: t - s.at, u: clamp((t - s.at) / (s.end - s.at)), framing, mood: sh.mood, T, LINE, word, cue, talk: (who) => { let m = 0; for (const id of ORDER) if (LINE[id].who === who) m = Math.max(m, talkAt(id, t)); return m; } };
}
function body(time) {
  const x = kitAt(time), head = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`, id = "S" + String(x.shot).padStart(2, "0");
  if (x.framing === "black31") return { pic: `${head}<rect width="${W}" height="${H}" fill="#000"/>`, shot: id, n: x.shot };
  TL.resetIds(); figIds(); TL.mood(x.mood); const inner = DRAW[x.shot](x.shot, x.s, x);
  return { pic: `${head}${TL.defs()}${inner}${TL.grade()}${TL.vignette(.45)}${TL.grain(x.shot)}`, shot: id, n: x.shot };
}
export function parts(time) { const b = body(time), p = phraseAt(time); return { pic: b.pic, cap: p ? captionSvg(p.ln.phrases, p.u, optAt(shotAt(time).n)) : "", shot: b.shot, faces: [] }; }
export function probe(time) {
  const p = parts(time), q = phraseAt(time); let caption = null, captionLine = null;
  if (SUBS.on && q && p.cap) { caption = capBox(q.ln.phrases[q.pi], optAt(shotAt(time).n).y); captionLine = q.ln.id; }
  const talks = Object.fromEntries(ORDER.map((id) => [id, talk(id, time)]));
  return { shot: p.shot, faces: [], props: [], caption, captionLine, talks };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

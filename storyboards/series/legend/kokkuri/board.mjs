// The coin game (Kokkuri-san), board core (25 Dec 2026), from the clown's. Times are 1x board seconds (timing.json; posted = 1x / 1.08).
// The composers' scene libs draw and move every shot: draw(shot, t, x) => svg body. SCENES below says which lib has which shot. A missing one shows the mood's wall colour + the shot number.
// Kit x = { shot, t0, t1, d (length), s (seconds since the shot's start), u (0..1), framing ("A" | "B" | "W" | null), f0, f1, view, talk(id, t) (0..1, 0 after voEnd), word(id, n | "word") (board time), voEnd(id), at(id), LINE, KL, mood,
//   cue (every named moment of timing.json `cues`, BOARD seconds, the same list the sound uses), coin [u, v] (where it is now), coinAt(t) (where it was), lag [u, v] (two frames ago), wax 0..1, cool 0..1, hot (bool), candle 1..0 (its height), black (31: the picture is black) }.
// The board does KL.resetIds(), KL.mood(...), draw, KL.grade / vignette / grain, captions. Framing BLACK of shot 31 = black, drawn here, no scene called.
import { readFileSync, existsSync } from "node:fs";
import * as KL from "../../../../tools/svg2d/lib/legend-ko-look.mjs";
import { align, phrases, captionSvg, capGroups } from "../../../../tools/svg2d/lib/captions.mjs";

export const W = 1080, H = 1920, FPS = 30;
// The farm has no Inter: without this the captions fall back to a serif face and the page gets a black line on top.
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const DIR = "storyboards/series/legend/kokkuri";
const TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8")), SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const DUR = TIM.end;
export const T = Object.assign(Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), { END: TIM.end });

const BREAKS = { L04: "Whoever lets go|of the coin first|belongs to it.", L06: "It answers|four questions.|One answer|is a lie.", L07: "After four|it has to go.|Ask it something we know.", L08: "Did Yui eat|my pudding?", L11: "Kokkuri-san|doesn't like|being laughed at.", L12: "It can't pull you|off the coin.|Only your sister can.", L31: "Kokkuri-san,|please go home.", L33: "Girls?|I'm home.|You can|let go now.", L35: "Mio.|We only|asked two.", L36: "Let go, Mio.", L14: "Did she ever wish|I was never born?", L15: "That's the lie!|Mio, that's the lie!", L16: "Then the last one|has to be true.", L18: "Is Yui ever|going to leave me?", L19: "You're leaving me|with it.", L20: "Your finger|was slipping.|I was trying|to hold you on.", L21: "The wish was true.|I was four.", L28: "I'm not leaving you." };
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
import { RAM, CUT, setMarks } from "../../../../tools/svg2d/lib/legend-ko-coin.mjs";
import * as SA from "../../../../tools/svg2d/lib/legend-ko-scene-a.mjs";   // literal imports: the render snapshot follows only these
import * as SB from "../../../../tools/svg2d/lib/legend-ko-scene-b.mjs";
import * as SC from "../../../../tools/svg2d/lib/legend-ko-scene-c.mjs";
import * as SM from "../../../../tools/svg2d/lib/legend-ko-scene-m.mjs";   // 40-43: wax, please go home, it is gone
import * as SD from "../../../../tools/svg2d/lib/legend-ko-scene-d.mjs";   // 44-48: Mama at the door
const DRAW = {};
for (const [m, a, b] of [[SA, 1, 7], [SC, 8, 17], [SB, 18, 31], [SM, 40, 43], [SD, 44, 48]]) for (let n = a; n <= b; n++) if (m.HAS.includes(n)) DRAW[n] = (t, x) => m.draw(n, t, x);
const SH = Object.fromEntries(TIM.shots.map((s) => [s.shot, s]));
const ALL = TIM.shots.map((s, i) => ({ id: "S" + String(s.shot).padStart(2, "0"), n: s.shot, at: s.t0, end: i === TIM.shots.length - 1 ? TIM.end : s.t1 }));
export const TIMELINE = ALL.map((s) => ({ id: s.id, at: s.at, end: s.end }));
function shotAt(t) { let s = null; for (const q of ALL) if (t >= q.at && t < q.end + 1e-9) s = q; return s ?? ALL[ALL.length - 1]; }

// ---------------------------------------------------------------- captions (band y 150-420; CAPY per shot, default 285)
const CAPY = { 1: 1765, 30: 1765 };   // { shot: y } where a face sits in the default band
const KEY = /^(behind|no|lied|first|belongs|go|four|questions|lie|leave|one|three|pudding|laughed|kokkuri-san|yourself|hand|third|born|true|leaving|slipping|hold|four|had|didn't|yui|gone|mama|home|two)\W*$/i;
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true, y: 285 };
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
export const CUE = TIM.cues;
export const SUBS = { on: true };

// ---------------------------------------------------------------- the coin, the wax, the candle: one state for the whole film (STATE table of SHOT-SPEC.md)
const NO = [0.27, 0.70], YES = [0.73, 0.70], GATE = [0.5, 0.34], MID = [0.5, 0.70];
const mv = (a, b, u, bow = 0) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + bow * Math.sin(Math.PI * clamp(u))];
const lin = (t, [a, b]) => clamp((t - a) / (b - a)), q = CUE;
const REST = { 1: NO, 2: NO, 3: NO, 4: YES, 5: YES, 6: YES, 7: YES, 8: GATE, 9: GATE, 10: GATE, 11: YES, 40: RAM, 41: RAM, 42: RAM, 43: GATE, 44: GATE, 45: GATE, 46: GATE, 47: GATE, 48: GATE, 12: GATE, 13: GATE, 14: GATE, 15: GATE, 16: YES, 17: YES, 18: GATE, 19: GATE, 20: GATE };
export function coinAt(n, t) {
  if (n === 3) { const u = lin(t, q.scrape3); return mv(NO, YES, u < 0.16 ? 0.1 * ease(u / 0.16) : u < 0.3 ? 0.1 : 0.1 + 0.9 * Math.pow(clamp((u - 0.3) / 0.7), 0.7) + (u >= 1 ? 0.018 * Math.exp(-(t - q.scrape3[1]) * 22) * Math.cos((t - q.scrape3[1]) * 60) : 0)); }
  if (n === 8) { const u = lin(t, q.home8), g = ease(clamp(u / 0.55)), h = ease(clamp((u - 0.67) / 0.33)); return mv(YES, GATE, 0.6 * g + 0.4 * h, -0.02); }      // 8 T: home by itself, light and slow, one tiny stop (score.py way8)
  if (n === 10) return mv(GATE, YES, ease(lin(t, q.scrape10)));
  if (n === 11) return mv(YES, RAM, Math.pow(lin(t, q.tear11), 1.5));
  if (n === 42) { const u = lin(t, q.home42); return mv(RAM, GATE, ease(u), 0.02); }
  if (n === 15) return mv(GATE, YES, lin(t, q.scrape15) * 0.94 + 0.06 * ease(lin(t, q.scrape15)));
  if (n === 20) { const g = ease(lin(t, q.scrape20)), near = mv(GATE, NO, 0.86 * g, 0.02); return t < q.swerve20[0] ? near : mv(mv(GATE, NO, 0.86, 0.02), YES, 1 - Math.pow(1 - lin(t, q.swerve20), 2.2), 0.12); }
  return REST[n] ?? YES;
}
const WAX = (n, t) => (n < 11 ? 0 : n === 11 ? 0.35 * clamp((t - q.tear11[1]) / 0.3) : n === 40 ? 0.35 + 0.4 * lin(t, [q.wax40[0], q.wax40[0] + 0.7]) + 0.2 * lin(t, [q.wax40[1], q.wax40[1] + 0.7]) : 0.95);
const COOL = (n) => (n < 12 ? 0 : { 40: 0, 41: 0.05, 42: 0.08, 43: 0.1, 44: 0.12, 45: 0.14, 46: 0.16, 47: 0.18, 48: 0.2, 12: 0.22, 13: 0.25, 14: 0.4, 15: 0.6, 16: 0.8, 17: 0.9 }[n] ?? 1);
const CAND = { 1: 1, 2: 1, 3: 1, 4: 0.95, 5: 0.95, 6: 0.9, 7: 0.9, 8: 0.85, 9: 0.85, 10: 0.8, 11: 0.7, 40: 0.68, 41: 0.67, 42: 0.66, 43: 0.65, 44: 0.64, 45: 0.63, 46: 0.62, 47: 0.61, 48: 0.6, 12: 0.58, 13: 0.55, 14: 0.55, 15: 0.5, 16: 0.45, 17: 0.45, 18: 0.4, 19: 0.4, 20: 0.35, 21: 0.3, 22: 0.3, 23: 0.3, 24: 0.3, 25: 0.25, 26: 0.25, 27: 0.15 };
const moodFor = (s, t) => {
  if (s.n === 11) return ["gold", "cold", clamp((t - q.snap11) / 0.12)];
  if (s.n === 42) return ["cold", "gold", ease(clamp((t - q.home42[1] + 0.3) / 0.5))];
  if (s.n === 47) return ["gold", "cold", ease(clamp((t - q.jaw47[0]) / 0.7))];
  if (s.n === 18 || s.n === 19) return ["gold", "cold", 0.4];
  if (s.n === 28) return ["cold", "moon", ease((t - q.out28) / 0.35)];
  const m = SH[s.n].mood; return [m, m, 0];
};
export function kitAt(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), sh = SH[s.n];
  let framing = null, f0 = null, f1 = null;
  for (const [k, a, b] of sh.framings ?? []) if (t >= a - 1e-9 && t < b) { framing = k; f0 = a; f1 = b; }
  const [ma, mb, mu] = moodFor(s, t);
  return { shot: s.n, t0: s.at, t1: s.end, u: clamp((t - s.at) / (s.end - s.at)), framing, f0, f1, view: sh.view, T, LINE, talk, word, d: s.end - s.at, s: t - s.at, voEnd: (id) => LINE[id]?.voEnd, at: (id) => LINE[id]?.at, cue: CUE, coin: coinAt(s.n, t), coinAt: (q) => coinAt(s.n, Math.max(s.at, q)), lag: coinAt(s.n, Math.max(s.at, t - 2 / 30)), wax: WAX(s.n, t), cool: COOL(s.n), hot: s.n === 11 || s.n === 40, candle: CAND[s.n] ?? 0.12, KL, mood: ma, moodB: mb, moodU: mu };
}
function body(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), x = kitAt(time), head = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  if (x.framing === "BLACK") return { pic: `${head}<rect width="${W}" height="${H}" fill="#000"/>`, shot: s.id, n: s.n };
  KL.resetIds(); KL.mood(x.mood, x.moodB, x.moodU); setMarks(CUE.mark.map((m) => clamp((t - m) / CUT)));      // the count: one mark cut into the paper for every answered question
  const f = DRAW[s.n];
  const inner = f ? f(t, x) + KL.grade() + KL.vignette() + KL.grain(s.n)
    : `<rect width="${W}" height="${H}" fill="${KL.M.wall}"/><text x="540" y="1000" fill="${KL.M.wallD}" font-size="140" text-anchor="middle" font-family="sans-serif">shot ${s.n}</text>` + KL.vignette();
  return { pic: `${head}${KL.defs()}${inner}`, shot: s.id, n: s.n };
}
export function parts(time) { const b = body(time), p = phraseAt(time); return { pic: b.pic, cap: p ? captionSvg(p.ln.phrases, p.u, optAt(shotAt(time).n)) : "", shot: b.shot, faces: [] }; }
export function probe(time) {
  const p = parts(time), q = phraseAt(time); let caption = null, captionLine = null;
  if (SUBS.on && q && p.cap) { caption = capBox(q.ln.phrases[q.pi], optAt(shotAt(time).n).y); captionLine = q.ln.id; }
  const talks = Object.fromEntries(ORDER.map((id) => [id, talk(id, time)]));
  return { shot: p.shot, faces: [], props: [], caption, captionLine, talks };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

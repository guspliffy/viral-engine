// La Llorona (Mexico, new film), board core (30 Dec 2026), from Nyi Roro Kidul's. Times are 1x board seconds (timing.json; posted = 1x / 1.08).
// draw(shot, t, x) of the two scene libs draws and moves every shot. Kit x = { shot, t0, t1, d, s (seconds since the shot's start), framing, f0, f1, talk(id, t), word(id, n), voEnd(id), LINE, cue }.
// The board does resetIds, mood, vignette, grain, captions. The film ends on its last picture, never on black.
import { readFileSync, existsSync } from "node:fs";
import * as TL from "../../../../tools/svg2d/lib/legend-llr-look.mjs";
import { align, phrases, captionSvg, capGroups } from "../../../../tools/svg2d/lib/captions.mjs";

export const W = 1080, H = 1920, FPS = 30;
// The farm has no Inter: without this the captions fall back to a serif face and the page gets a black line on top.
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const DIR = "storyboards/series/legend/llorona-redo";
const TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8")), SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const DUR = TIM.end;
export const T = Object.assign(Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), { END: TIM.end });

const BREAKS = {"L01": "Ssh!|That's my mom.", "L02": "Why are you hiding|from your mom?", "L03": "Because she|drowned me.", "L04": "His mother is|the one who cries|at the river|every night.|She drowned|her own children,|and she can't|stop looking|for them.", "L05": "Mateo,|we're going home.", "L06": "She's right|up there.|Every night she|comes for me.|Unless she's holding|another boy's hand.", "L07": "If she sees him,|she'll take him.|Stay.|I'll hide you.", "L08": "The river|was so loud,|they couldn't|hear her words.|Only the crying.", "L09": "She sounds|like Mama.", "L10": "She always does.", "L11": "People say|she takes|any child she finds|near the water.", "L12": "But Mateo|was five.|At five,|you take every hand|that's held out|to you.", "L13": "It let|something fall,|and was gone.|Only Mateo|saw what.", "L14": "She's getting|quieter.", "L15": "And every child|in Mexico knows|what that means.|The quieter|La Llorona cries,|the closer she is.", "L16": "Mateo tried|to tell his sister|something.|She should have|let him.", "L17": "Quieter.|Quieter.|Then nothing.", "L18": "What had fallen|was a little|yellow jacket.", "L19": "In the collar,|in their mother's|handwriting:|Mateo.", "L20": "I tried|to tell you.|That was Mama.", "L21": "Mama!|Come back!|We're down here!", "L22": "And somebody|came back.|No crying.|Even the river|was silent.", "L24": "Mateo.|You forgot your jacket.|Give me your hand.", "L25": "Lucía...|that's not Mama.", "L26": "Of course it is.|Take it!", "L27": "So Mateo did|what his big sister|told him.", "L29": "Lucía! Mateo!|Where are you?", "L30": "That one's|your mom.|This one's mine.", "L31": "La Llorona|had a son again.|She stopped crying.", "L32": "And the boy|she drowned|could finally|leave the river.", "L33": "Mateo!|There you are.", "L34": "Mama...|that's not Mateo.", "L35": "Of course it is.|Take his hand!", "L36": "Ssh!"};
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
import * as SA from "../../../../tools/svg2d/lib/legend-llr-scene-a.mjs";   // literal imports: the render snapshot follows only these
import * as SB from "../../../../tools/svg2d/lib/legend-llr-scene-b.mjs";
import { live } from "../../../../tools/svg2d/lib/legend-llr-kit.mjs";
import * as SC from "../../../../tools/svg2d/lib/legend-llr-scene-c.mjs";
const DRAW = {};
for (const m of [SA, SB, SC]) for (const n of m.HAS) DRAW[n] = (t, x) => m.draw(n, t, x);
const SH = Object.fromEntries(TIM.shots.map((s) => [s.shot, s]));
const ALL = TIM.shots.map((s, i) => ({ id: "S" + String(s.shot).padStart(2, "0"), n: s.shot, at: s.t0, end: i === TIM.shots.length - 1 ? TIM.end : s.t1 }));
export const TIMELINE = ALL.map((s) => ({ id: s.id, at: s.at, end: s.end }));
function shotAt(t) { let s = null; for (const q of ALL) if (t >= q.at && t < q.end + 1e-9) s = q; return s ?? ALL[ALL.length - 1]; }

// ---------------------------------------------------------------- captions (band y 150-420; CAPY per shot, default 285)
const CAPY = { 16: 215, 27: 172 };   // default 285
const CAPF = { "21A": 615, "15C2": 700 };
const KEY = /^(mom|cries|children|looking|child|water|fall|son|stopped|leave|jacket|hiding|drowned|breathing|home|every|night|hand|take|stay|hide|crying|mama|always|planks|five|dropped|gone|quieter|closer|llorona|mexico|mouth|harder|nothing|yellow|jacket|mateo|back|silent|again|not|course|took|river|lucía|where|yours?|mine)\W*$/i;
const OPT = { key: KEY, keyColor: "#ffc23c", maxFs: 74, width: 940, wrapAt: 19, reveal: true, y: 285 };
const optAt = (n, t) => { const q = SH[n]?.framings?.find(([k, a, b]) => t >= a - 1e-9 && t < b)?.[0], y = CAPF[n + q] ?? CAPY[n]; return y ? { ...OPT, y } : OPT; };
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

const MOODF = { "4B": "glass", "4C": "blue" };
const moodFor = (s, t, f) => { const m = MOODF[s.n + (f ?? "")] ?? SH[s.n].mood; return [m, m, 0]; };
export function kitAt(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), sh = SH[s.n];
  let framing = null, f0 = null, f1 = null;
  for (const [k, a, b] of sh.framings ?? []) if (t >= a - 1e-9 && t < b) { framing = k; f0 = a; f1 = b; }
  const cut = framing ?? "A", c0 = f0 ?? s.at, c1 = f1 ?? s.end, G = (sh.framings ?? []).filter((f) => f[0][0] === cut[0]); if (G.length) { framing = cut[0]; f0 = G[0][1]; f1 = G[G.length - 1][2]; }      // "A2" = the picture A goes on, another camera (CROP)
  const [ma, mb, mu] = moodFor(s, t, framing);
  return { shot: s.n, fB: (sh.framings ?? []).find((q) => q[0] === "B")?.[1], t0: s.at, t1: s.end, u: clamp((t - s.at) / (s.end - s.at)), framing, cut, c0, c1, f0: f0 ?? s.at, f1: f1 ?? s.end, fs: t - (f0 ?? s.at), fu: clamp((t - (f0 ?? s.at)) / ((f1 ?? s.end) - (f0 ?? s.at))), view: sh.view, T, LINE, talk, word, d: s.end - s.at, s: t - s.at, voEnd: (id) => LINE[id]?.voEnd, at: (id) => LINE[id]?.at, cue: CUE, TL, mood: ma, moodB: mb, moodU: mu };
}
function body(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), x = kitAt(time), head = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  TL.resetIds(); TL.mood(x.mood, x.moodB, x.moodU);
  const f = DRAW[s.n];
  const inner = f ? live(f(t, x), t, x) + TL.vignette() + TL.grain(s.n)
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

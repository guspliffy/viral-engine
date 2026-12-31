// Which one is your dog?, SECOND CUT (new storyteller lines, Jonny 26 Dec 2026, 23:15 Berlin): ../licked-hand/board.mjs with this folder's lines + timing, its own line breaks and caption keys. Pictures: the same scene libs.
// Which one is your dog?, board core (26 Dec 2026), from the clown film's. Times are 1x board seconds (timing.json; posted = 1x / 1.08).
// The composers' scene libs draw and move every shot: draw(shot, t, x) => svg body. SCENES below says which lib has which shot. A missing one shows the mood's wall colour + the shot number.
// Kit x = { shot, t0, t1, d (length), s (seconds since the shot's start), u (0..1), framing ("A" | "B" | "C" | "OFF" (4: the TV is off) | null), f0, f1, view, talk(id, t) (0..1, 0 after voEnd), word(id, n | "word") (board time), voEnd(id), at(id), LINE, LH, mood,
//   mark(name, i), marks(name) (board times shared with the sound: timing.json marks) }.
// The board does LH.resetIds(), LH.mood(...), draw, LH.grade / vignette / grain, captions. Framing BLACK of shot 39 = black, drawn here, no scene called.
import { readFileSync, existsSync } from "node:fs";
import * as LH from "../../../../tools/svg2d/lib/legend-lh-look.mjs";
import { align, phrases, captionSvg, capGroups } from "../../../../tools/svg2d/lib/captions.mjs";

export const W = 1080, H = 1920, FPS = 30;
// The farm has no Inter: without this the captions fall back to a serif face and the page gets a black line on top.
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const DIR = "storyboards/series/legend/licked-hand-told";
const TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8")), SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const DUR = TIM.end;
export const T = Object.assign(Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), { END: TIM.end });

const BREAKS = { L01: "If your dog licks|your hand at night,|check where he is.", L05: "Biscuit?|Sit.", L04: "Nobody would be home|before morning.", L06: "Only one of them|had learned that|from her.", L07: "The other one|had been listening|for weeks.", L08: "She looked|at their faces,|not at the wall.", L10: "She was sure|only Biscuit|would bring it back.", L34: "Biscuit had never|disobeyed her.|Not once.", L12: "She had just|locked out|the only help she had.", L14: "And in this room,|it was done|being a dog.", L25: "After all that licking,|they even|smelled the same.", L22: "It had learned|that word|too well.", L11: "Out!|Bad dog!|Out!", L15: "Biscuit?|Paw.", L16: "What it licks,|it becomes.", L24: "Once it has her face,|nobody will know|the difference.", L18: "Biscuit!|It's her!", L23: "Out.|Bad dog.|Out.", L26: "This is a real|American legend.", L27: "They tell it about|another girl,|alone at night.", L28: "Whenever she got scared,|her dog|licked her hand.", L29: "In the morning,|she found him.|He had been dead|all night.", L30: "And on the wall it said:|people can lick too.", L31: "Everyone thinks|it was a man.", L33: "Only its shadow|stays the same." };
const rows = (SPEC.lines ?? SPEC).filter((r) => Array.isArray(r));
export const LINE = {};
for (const [id, who, text] of rows) {
  const tl = TIM.lines[id]; if (!tl) continue;
  const at = tl.at, words = align(text.split(/\s+/), tl.words.map((q) => [q[0], q[1] - at, q[2] - at]));
  const ln = { id, who, text, at, dur: tl.dur, voEnd: tl.voEnd, words, abs: tl.words.map((q) => [q[0], q[1], q[2]]) };
  ln.phrases = phrases(words, text, BREAKS[id] ?? capGroups(text));
  for (let i = 1; i < ln.phrases.length; i++) { const pv = ln.phrases[i - 1], lw = pv.ws[pv.ws.length - 1]; ln.phrases[i].at = Math.max(ln.phrases[i].at, Math.min(ln.phrases[i].at + 0.55, lw[1] + 0.35)); }
  ln.end = tl.voEnd;
  LINE[id] = ln;
}
// L19 = the words of L18 at the same moment: no caption of its own
export const ORDER = Object.keys(LINE).filter((id) => id !== "L19").sort((a, b) => LINE[a].at - LINE[b].at);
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
import * as SA from "../../../../tools/svg2d/lib/legend-lh-scene-a.mjs";   // literal imports: the render snapshot follows only these
import * as SB from "../../../../tools/svg2d/lib/legend-lh-scene-b.mjs";
import * as SC from "../../../../tools/svg2d/lib/legend-lh-scene-c.mjs";   // 40-47: the real legend, the shadow rule
const DRAW = {};
for (const [m, a, b] of [[SA, 1, 22], [SB, 23, 39], [SC, 40, 47]]) for (let n = a; n <= b; n++) if (m.HAS.includes(n)) DRAW[n] = (t, x) => m.draw(n, t, x);
const SH = Object.fromEntries(TIM.shots.map((s) => [s.shot, s]));
const ALL = TIM.shots.map((s, i) => ({ id: "S" + String(s.shot).padStart(2, "0"), n: s.shot, at: s.t0, end: i === TIM.shots.length - 1 ? TIM.end : s.t1 }));
export const TIMELINE = ALL.map((s) => ({ id: s.id, at: s.at, end: s.end }));
function shotAt(t) { let s = null; for (const q of ALL) if (t >= q.at && t < q.end + 1e-9) s = q; return s ?? ALL[ALL.length - 1]; }

// ---------------------------------------------------------------- captions (band y 150-420; CAPY per shot, default 285)
const CAPY = { 13: 205, 14: 205, 15: 205, 16: 205, 17: 205, 35: 215 };   // { shot: y } where a face sits in the default band
const KEY = /^(dog|licks|where|one|both|sit|out|boy|becomes|face|her|girl|same|paw|night|nobody|morning|learned|weeks|wall|biscuit|never|once|help|done|well|scared|bad|real|legend|dead|people|lick|too|man|shadow|another|licked)\W*$/i;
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
// the shared moments (timing.json marks), in board time: x.mark(name, i = 0) -> board time, x.marks(name) -> all of them inside this shot
const MARKS = TIM.marks;
// cuts inside a shot (board seconds): the farm and the limb checks read them
export const CUTS = TIM.shots.flatMap((s) => (s.framings ?? []).slice(1).map((f) => f[1]));
export const SUBS = { on: true };

// ---------------------------------------------------------------- kit
const moodFor = (s, t, fr) => {
  const m = SH[s.n].mood;
  if (s.n === 12) return ["lamp", "floor", ease((t - MARKS.lampFall[0]) / 0.5)];
  if (s.n === 19) return ["floor", "shut", ease((t - MARKS.doorShut[0] + 0.12) / 0.3)];
  if (s.n === 40) return ["shut", "old", ease((t - MARKS.fade[0]) / 0.6)];   // the colour drains out of the picture: another girl
  return [m, m, 0];
};
export function kitAt(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), sh = SH[s.n];
  let framing = null, f0 = null, f1 = null;
  for (const [k, a, b] of sh.framings ?? []) if (t >= a - 1e-9 && t < b) { framing = k; f0 = a; f1 = b; }
  const [ma, mb, mu] = moodFor(s, t, framing);
  return { shot: s.n, t0: s.at, t1: s.end, u: clamp((t - s.at) / (s.end - s.at)), framing, f0, f1, view: sh.view, T, LINE, talk, word, d: s.end - s.at, s: t - s.at, voEnd: (id) => LINE[id]?.voEnd, at: (id) => LINE[id]?.at, mark: (k, i = 0) => MARKS[k][i], marks: (k) => MARKS[k].filter((q) => q >= s.at - 1e-6 && q < s.end), LH, mood: ma, moodB: mb, moodU: mu };
}
function body(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), x = kitAt(time), head = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  if (x.framing === "BLACK") return { pic: `${head}<rect width="${W}" height="${H}" fill="#000"/>`, shot: s.id, n: s.n };
  LH.resetIds(); LH.mood(x.mood, x.moodB, x.moodU);
  const f = DRAW[s.n];
  const inner = f ? f(t, x) + LH.grade() + LH.vignette() + LH.grain(s.n)
    : `<rect width="${W}" height="${H}" fill="${LH.M.board}"/><text x="540" y="1000" fill="${LH.M.boardD}" font-size="140" text-anchor="middle" font-family="sans-serif">shot ${s.n}</text>` + LH.vignette();
  return { pic: `${head}${LH.defs()}${inner}`, shot: s.id, n: s.n };
}
export function parts(time) { const b = body(time), p = phraseAt(time); return { pic: b.pic, cap: p ? captionSvg(p.ln.phrases, p.u, optAt(shotAt(time).n)) : "", shot: b.shot, faces: [] }; }
export function probe(time) {
  const p = parts(time), q = phraseAt(time); let caption = null, captionLine = null;
  if (SUBS.on && q && p.cap) { caption = capBox(q.ln.phrases[q.pi], optAt(shotAt(time).n).y); captionLine = q.ln.id; }
  const talks = Object.fromEntries(ORDER.map((id) => [id, talk(id, time)]));
  return { shot: p.shot, faces: [], props: [], caption, captionLine, talks };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

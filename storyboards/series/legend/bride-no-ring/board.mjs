// The bride without a ring finger, board core (27 Dec 2026), from the bowl of rings film. Times are 1x board seconds (timing.json; posted = 1x / 1.08).
// The composers' scene libs draw and move every shot: draw(shot, t, x) => svg body. SCENES below says which lib has which shot. A missing one shows the mood's wall colour + the shot number.
// Kit x = { shot, t0, t1, d (length), s (seconds since the shot's start), u (0..1), framing ("A" | "B" | "C" | null), f0, f1, view, talk(id, t) (0..1, 0 after voEnd), word(id, n | "word") (board time), voEnd(id), at(id), LINE, BN, mood,
//   mark(name, i), marks(name) (board times shared with the sound: timing.json marks) }.
// The board does BN.resetIds(), BN.mood(...), draw, BN.grade / vignette / grain, captions. Shot 28 = black, drawn here, no scene called.
import { readFileSync, existsSync } from "node:fs";
import * as BN from "../../../../tools/svg2d/lib/legend-bn-look.mjs";
import { align, phrases, captionSvg, capGroups } from "../../../../tools/svg2d/lib/captions.mjs";

export const W = 1080, H = 1920, FPS = 30;
// The farm has no Inter: without this the captions fall back to a serif face and the page gets a black line on top.
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const DIR = "storyboards/series/legend/bride-no-ring";
const TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8")), SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const DUR = TIM.end;
export const T = Object.assign(Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), { END: TIM.end });

const BREAKS = { L01: "His bride|has no ring finger.|And only his|little sister|has seen it.", L02: "Shh.|That's our secret,|little one.", L03: "If a wedding ring|touches her,|you see|her real face.|So she bit|the finger off.", L04: "Every time she holds|Luca's hand,|she takes a year.", L05: "But everybody|loved her.|Since she came,|even his sister Pia|had stopped coughing.", L06: "Luca,|there's something|wrong with her.", L09: "Tomorrow,|he says yes.|And then she never|lets go of|his hand again.", L10: "So Pia ran for help.|To the friar|who had found|the bride for him.", L12: "The grooms|before him.|They all said yes.", L13: "That friar|was real.|Bologna|condemned him|for giving men|to demons.", L14: "Do you want her,|Luca?", L16: "Three.|Four...|Five?", L17: "The ring slid on.|And she kept|her beautiful face.", L20: "Pia pushed the ring|onto her|real thumb.", L21: "You should have kept|our secret,|little one.", L22: "Luca!|Count|her fingers!", L23: "I did.|On the first day.", L24: "You were dying,|Pia.|She takes my years.|And gives them|to you.", L26: "Luca left with her.|An old man|of twenty.", L27: "Luca had paid|for fifty years.|Today,|Pia started|to cough again.", L28: "Grandma!|This is my bride.", L29: "Shh.|That's our secret,|little one." };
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
import * as SA from "../../../../tools/svg2d/lib/legend-bn-scene-a.mjs";   // literal imports: the render snapshot follows only these
import * as SB from "../../../../tools/svg2d/lib/legend-bn-scene-b.mjs";
import * as SC from "../../../../tools/svg2d/lib/legend-bn-scene-c.mjs";
const DRAW = {};
for (const [m, a, b] of [[SA, 1, 27], [SB, 1, 27], [SC, 1, 27]]) for (let n = a; n <= b; n++) if (m.HAS.includes(n)) DRAW[n] = (t, x) => m.draw(n, t, x);
const SH = Object.fromEntries(TIM.shots.map((s) => [s.shot, s]));
const ALL = TIM.shots.map((s, i) => ({ id: "S" + String(s.shot).padStart(2, "0"), n: s.shot, at: s.t0, end: i === TIM.shots.length - 1 ? TIM.end : s.t1 }));
export const TIMELINE = ALL.map((s) => ({ id: s.id, at: s.at, end: s.end }));
function shotAt(t) { let s = null; for (const q of ALL) if (t >= q.at && t < q.end + 1e-9) s = q; return s ?? ALL[ALL.length - 1]; }

// ---------------------------------------------------------------- captions (band y 150-420; CAPY per shot, default 285)
// where a face sits in the default band: every scene lib may export CAPY = { shot: y } or { shot: { A: y, B: y } }
const CAPY = { ...(SA.CAPY ?? {}), ...(SB.CAPY ?? {}), ...(SC.CAPY ?? {}) };
const framingAt = (n, t) => { for (const [k, a, b] of SH[n].framings ?? []) if (t >= a - 1e-9 && t < b) return k; return "A"; };
const KEY = /^(finger|fingers|secret|ring|real|face|bit|year|years|coughing|hand|wrong|yes|never|friar|rings|demons|condemned|four|five|beautiful|wax|thumb|count|day|dying|you|don't|twenty|fifty|cough|bride)\W*$/i;
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true, y: 285 };
const optAt = (n, t) => { const c = CAPY[n], y = c && typeof c === "object" ? c[framingAt(n, t)] : c; return y ? { ...OPT, y } : OPT; };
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
  if (s.n === 18) return ["church", "violet", ease((t - MARKS.scream[0] + 0.2) / 0.4)];   // every candle goes out
  if (s.n === 22 && fr !== "A") return ["feast", "feast", 0];   // the first picture again
  if (s.n === 23) return ["violet", "church", ease((t - MARKS.close23[0]) / 0.9)];
  return [m, m, 0];
};
export function kitAt(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), sh = SH[s.n];
  let framing = null, f0 = null, f1 = null;
  for (const [k, a, b] of sh.framings ?? []) if (t >= a - 1e-9 && t < b) { framing = k; f0 = a; f1 = b; }
  const [ma, mb, mu] = moodFor(s, t, framing);
  return { shot: s.n, t0: s.at, t1: s.end, u: clamp((t - s.at) / (s.end - s.at)), framing, f0, f1, view: sh.view, T, LINE, talk, word, d: s.end - s.at, s: t - s.at, voEnd: (id) => LINE[id]?.voEnd, at: (id) => LINE[id]?.at, mark: (k, i = 0) => MARKS[k][i], marks: (k) => MARKS[k].filter((q) => q >= s.at - 1e-6 && q < s.end), BN, mood: ma, moodB: mb, moodU: mu };
}
function body(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), x = kitAt(time), head = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  if (s.n === 28) return { pic: `${head}<rect width="${W}" height="${H}" fill="#000"/>`, shot: s.id, n: s.n };
  BN.resetIds(); BN.mood(x.mood, x.moodB, x.moodU);
  const f = DRAW[s.n];
  const inner = f ? f(t, x) + BN.grade() + BN.vignette() + BN.grain(s.n)
    : `<rect width="${W}" height="${H}" fill="${BN.M.stone}"/><text x="540" y="1000" fill="${BN.M.stoneL}" font-size="140" text-anchor="middle" font-family="sans-serif">shot ${s.n}</text>` + BN.vignette();
  return { pic: `${head}${BN.defs()}${inner}`, shot: s.id, n: s.n };
}
export function parts(time) { const b = body(time), p = phraseAt(time); return { pic: b.pic, cap: p ? captionSvg(p.ln.phrases, p.u, optAt(shotAt(time).n, time)) : "", shot: b.shot, faces: [] }; }
export function probe(time) {
  const p = parts(time), q = phraseAt(time); let caption = null, captionLine = null;
  if (SUBS.on && q && p.cap) { caption = capBox(q.ln.phrases[q.pi], optAt(shotAt(time).n, time).y); captionLine = q.ln.id; }
  const talks = Object.fromEntries(ORDER.map((id) => [id, talk(id, time)]));
  return { shot: p.shot, faces: [], props: [], caption, captionLine, talks };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

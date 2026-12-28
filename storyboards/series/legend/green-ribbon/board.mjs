// The Green Ribbon, board core (28 Dec 2026). Times are 1x board seconds (timing.json; posted = 1x / 1.08).
// Scene libs draw and move every shot: draw(shot, t, x) => svg body. Missing shots show their number on black.
// Kit x = { shot, t0, t1, d, s, u, framing, f0, f1, view, talk(id, t), word(id, n | "word"), voEnd(id), at(id), LINE, GR, mood,
//   mark(name, i), marks(name), finish: { cam, tv, faces } }.
// Job T sets the finish here once for all jobs: soft edge shade (corners 25% darker) + paperDef()/grainFill() (none on TV glass, half on faces).
import { readFileSync } from "node:fs";
import * as GR from "../../../../tools/svg2d/lib/legend-gr-look.mjs";
import { align, phrases, captionSvg, capGroups } from "../../../../tools/svg2d/lib/captions.mjs";

export const W = 1080, H = 1920, FPS = 30;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const DIR = "storyboards/series/legend/green-ribbon";
const TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8")), SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r1 = GR.r1;
export const DUR = TIM.end;
export const T = Object.assign(Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), { END: TIM.end });

const BREAKS = {
  L01: "Every night,|while he slept,|she pulled it tighter.",
  L02: "Your tie slipped,|darling.",
  L03: "What's under there?",
  L04: "Please.|Never untie it.",
  L05: "It's too tight.",
  L06: "Never loosen it, Jack.|Never.",
  L07: "That evening,|he loosened it.|Just a finger's width.",
  L08: "What did I tell you,|darling?",
  L09: "What did you|do to me?",
  L10: "You weren't wearing it|when I married you.",
  L11: "It isn't my secret,|Jack.",
  L12: "Paris knew a bride|with a ribbon like that.",
  L13: "She had already been|to the guillotine.",
  L14: "Hold still,|darling.",
  L15: "For two hundred years,|the story ended|right here.",
  L16: "Jack.|Don't touch your tie.",
  L17: "Nell...|what am I?",
  L18: "Our wedding night.|We never got home.",
  L19: "I had one ribbon.|I tied you first.",
  L20: "You opened your eyes|and said: we made it.|I let you believe it.",
  L21: "Every night,|she pulled his.|Nobody ever pulled hers.",
  L22: "It takes two hands|to tie a ribbon.",
  L23: "It's all right,|darling.",
  L24: "Nell?",
  L25: "Your tie slipped,|darling.",
};
const rows = (SPEC.lines ?? SPEC).filter((r) => Array.isArray(r));
export const LINE = {};
for (const [id, who, text] of rows) {
  const tl = TIM.lines[id]; if (!tl) continue;
  const at = tl.at, words = align(text.split(/\s+/), tl.words.map((q) => [q[0], q[1] - at, q[2] - at]));
  const ln = { id, who, text, at, dur: tl.dur, voEnd: tl.voEnd, words, abs: tl.words.map((q) => [q[0], q[1], q[2]]) };
  ln.phrases = phrases(words, text, BREAKS[id] ?? capGroups(text));
  for (let i = 1; i < ln.phrases.length; i++) {
    const pv = ln.phrases[i - 1], lw = pv.ws[pv.ws.length - 1];
    ln.phrases[i].at = Math.max(ln.phrases[i].at, Math.min(ln.phrases[i].at + 0.55, lw[1] + 0.35));
  }
  ln.end = tl.voEnd;
  LINE[id] = ln;
}
export const ORDER = Object.keys(LINE).sort((a, b) => LINE[a].at - LINE[b].at);
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));

// mouth driver: word runs (gap >= 0.12 s closes), cosine flutter 0.55..1.0, 0.06 s ramp, 0 after voEnd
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
import * as ST from "../../../../tools/svg2d/lib/legend-gr-scene-t.mjs";
const DRAW = {};
for (const m of [ST]) for (const n of m.HAS) DRAW[n] = (t, x) => m.draw(n, t, x);
const SH = Object.fromEntries(TIM.shots.map((s) => [s.shot, s]));
const ALL = TIM.shots.map((s, i) => ({ id: "S" + String(s.shot).padStart(2, "0"), n: s.shot, at: s.t0, end: i === TIM.shots.length - 1 ? TIM.end : s.t1 }));
export const TIMELINE = ALL.map((s) => ({ id: s.id, at: s.at, end: s.end }));
function shotAt(t) { let s = null; for (const q of ALL) if (t >= q.at && t < q.end + 1e-9) s = q; return s ?? ALL[ALL.length - 1]; }

// ---------------------------------------------------------------- captions (upper third y 200-640; gold key accent, zero green)
const CAPY = { 2: 225 };
const KEY = /^(tighter|slipped|darling|under|never|untie|tight|loosen|jack|finger's|width|married|secret|paris|bride|ribbon|guillotine|still|ended|touch|tie|nell|wedding|night|home|first|believe|pulled|two|hands|right)\W*$/i;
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
const MARKS = TIM.marks;
export const CUTS = TIM.shots.flatMap((s) => (s.framings ?? []).slice(1).map((f) => f[1]));
export const SUBS = { on: true };

// ---------------------------------------------------------------- finish (25% edge shade below, deterministic 2-4px paper grain above)
function camTr(cam) {
  if (!cam) return "";
  const { s = 1, cx = 540, cy = 960, tx = 0, ty = 0, rot = 0 } = cam;
  const parts = [];
  if (Math.abs(tx) > 0.05 || Math.abs(ty) > 0.05) parts.push(`translate(${r1(tx)} ${r1(ty)})`);
  if (Math.abs(rot) > 0.005) parts.push(`rotate(${r1(rot)} ${r1(cx)} ${r1(cy)})`);
  if (Math.abs(s - 1) > 0.0005) parts.push(`translate(${r1(cx)} ${r1(cy)}) scale(${Math.round(s * 10000) / 10000}) translate(${r1(-cx)} ${r1(-cy)})`);
  return parts.join(" ");
}

function edgeShade() {
  const id = GR.uid("v");
  return `<defs><radialGradient id="${id}" cx="50%" cy="48%" r="72%" fx="50%" fy="48%">`
    + `<stop offset="52%" stop-color="${GR.E.black}" stop-opacity="0"/>`
    + `<stop offset="82%" stop-color="${GR.E.black}" stop-opacity="0.11"/>`
    + `<stop offset="100%" stop-color="${GR.E.black}" stop-opacity="0.28"/>`
    + `</radialGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
}

function paperOverlay(fin) {
  const pdef = GR.paperDef();
  const mid = GR.uid("gm");
  const cam = fin?.cam ?? null;
  const tr = camTr(cam);
  const camMoves = !!(cam && (cam.moves || Math.abs((cam.s ?? 1) - 1) >= 0.01 || Math.hypot(cam.tx ?? 0, cam.ty ?? 0) >= 11 || Math.abs(cam.rot ?? 0) >= 0.5));
  let holes = "";
  for (const f of fin?.faces ?? []) {
    if (typeof f === "string") holes += `<path d="${f}" fill="#808080"/>`;
    else holes += `<ellipse cx="${r1(f.cx)}" cy="${r1(f.cy)}" rx="${r1(f.rx)}" ry="${r1(f.ry)}"${f.rot ? ` transform="rotate(${r1(f.rot)} ${r1(f.cx)} ${r1(f.cy)})"` : ""} fill="#808080"/>`;
  }
  for (const d of fin?.tv ?? []) if (d) holes += `<path d="${d}" fill="#000"/>`;
  const maskInner = `<rect x="-400" y="-400" width="2000" height="2800" fill="#fff"/>${holes ? (tr ? `<g transform="${tr}">${holes}</g>` : holes) : ""}`;
  // Layered 1x + 2x soft-light paperDef/grainFill gives crisp 2-4 px specks in dark velvet & wood without starry dots in black voids
  const specks = GR.grainFill(GR.RECT, 0.14)
    + `<g style="mix-blend-mode:soft-light">${GR.grainFill(GR.RECT, 0.9)}</g>`
    + `<g transform="translate(31 47) scale(2)" style="mix-blend-mode:soft-light">${GR.grainFill(GR.RECT, 1)}</g>`;
  GR.paperOff();
  const moved = camMoves && tr ? `<g transform="${tr}">${specks}</g>` : specks;
  return `${pdef}<defs><mask id="${mid}">${maskInner}</mask></defs><g mask="url(#${mid})">${moved}</g>`;
}

// ---------------------------------------------------------------- kit & draw
const moodFor = (s) => { const m = SH[s.n].mood; return [m, m, 0]; };
export function kitAt(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), sh = SH[s.n];
  let framing = null, f0 = null, f1 = null;
  for (const [k, a, b] of sh.framings ?? []) if (t >= a - 1e-9 && t < b) { framing = k; f0 = a; f1 = b; }
  const [ma, mb, mu] = moodFor(s, t, framing);
  return {
    shot: s.n, t0: s.at, t1: s.end, u: clamp((t - s.at) / (s.end - s.at)), framing, f0, f1, view: sh.view,
    T, LINE, talk, word, d: s.end - s.at, s: t - s.at,
    voEnd: (id) => LINE[id]?.voEnd, at: (id) => LINE[id]?.at,
    mark: (k, i = 0) => MARKS[k][i], marks: (k) => MARKS[k].filter((q) => q >= s.at - 1e-6 && q < s.end),
    GR, mood: ma, moodB: mb, moodU: mu,
    finish: { cam: null, tv: [], faces: [] },
  };
}

function body(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), x = kitAt(time);
  const head = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  GR.resetIds(); GR.mood(x.mood, x.moodB, x.moodU);
  const f = DRAW[s.n];
  const inner = f
    ? f(t, x) + GR.grade() + edgeShade() + paperOverlay(x.finish)
    : `<rect width="${W}" height="${H}" fill="${GR.E.black}"/><text x="540" y="1000" fill="${GR.M.shirt}" font-size="140" text-anchor="middle" font-family="sans-serif">${s.n}</text>`;
  return { pic: `${head}${GR.defs()}${inner}`, shot: s.id, n: s.n };
}

export function parts(time) { const b = body(time), p = phraseAt(time); return { pic: b.pic, cap: p ? captionSvg(p.ln.phrases, p.u, optAt(shotAt(time).n)) : "", shot: b.shot, faces: [] }; }
export function probe(time) {
  const p = parts(time), q = phraseAt(time); let caption = null, captionLine = null;
  if (SUBS.on && q && p.cap) { caption = capBox(q.ln.phrases[q.pi], optAt(shotAt(time).n).y); captionLine = q.ln.id; }
  const talks = Object.fromEntries(ORDER.map((id) => [id, talk(id, time)]));
  return { shot: p.shot, faces: [], props: [], caption, captionLine, talks };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

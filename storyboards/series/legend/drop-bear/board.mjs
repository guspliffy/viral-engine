// Legend: The Drop Bear (Australia, bush folklore), all-code recipe A (20 Dec 2026).
// Board core: 1x timing, resilient voices/captions (WAV when on disk, deterministic fallback before VO lands), 4 slices (p1..p4).
//   node tools/svg2d/farm.mjs storyboards/series/legend/drop-bear/board.mjs --name legend-drop-bear --extra out/legend-drop-bear/vo
// Times are 1x seconds (timing.json, 30 fps whole-frame snapped; posted = 1x / 1.08 by speed.mjs).
// Slices p1 (S01-S07), p2 (S08-S14), p3 (S15-S21), p4 (S22-S28) each export:
//   shots = [{ shot: <n>, draw: (t, x) => svg }]   t = board time (1x s); x = kit below
// draw returns the frame body (set, cast, creature, LK.grade/vignette/grain); board adds root <svg>, LK.defs(), and captions.
// Kit x: { u, t0, t1, dur, shot, T, CUES, LINE, word(id, w, k), wordEnd(id, w, k), talk(id, t), face(x, y, r) }.
// Missing slices render dark placeholder frames with shot number so slices can be built & checked independently.
// DROPBEAR_PART=1|2|3|4 limits TIMELINE to one slice.
import { readFileSync, existsSync } from "node:fs";
import * as LK from "../../../../tools/svg2d/lib/legend-dropbear-look.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";

export const W = 1080, H = 1920, FPS = 30;
const FONT_B64 = existsSync("assets/fonts/Inter-Black.otf")
  ? readFileSync("assets/fonts/Inter-Black.otf").toString("base64")
  : "";
export const HEAD = FONT_B64
  ? `<style>@font-face{font-family:'Inter';font-weight:900;src:url(data:font/otf;base64,${FONT_B64}) format('opentype');}</style>`
  : "";
const DIR = "storyboards/series/legend/drop-bear";
const VO = "out/legend-drop-bear/vo";
const TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8"));
const SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export const DUR = TIM.end;
export const T = Object.assign(Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), { END: TIM.end });
const BLACK_AT = TIM.blackAt ?? (TIM.end - 0.4);

function readWav(p) {
  const b = readFileSync(p);
  let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) {
    const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4);
    if (id === "fmt ") sr = b.readUInt32LE(o + 12);
    if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; }
    o += 8 + sz + (sz & 1);
  }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}

const capText = (text) => {
  const ws = text.split(/\s+/), tot = text.length, k = Math.ceil(tot / 36);
  if (k < 2) return text;
  const out = [[]];
  let acc = 0;
  for (const w of ws) {
    if (out.length < k && acc + w.length / 2 > (tot * out.length) / k) out.push([]);
    out[out.length - 1].push(w);
    acc += w.length + 1;
  }
  return out.map((a) => a.join(" ")).join("|");
};

function synthWords(text, dur) {
  const ws = text.trim().split(/\s+/).filter(Boolean);
  const wt = ws.map((w) => w.length + 2);
  const tot = wt.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  return ws.map((w, i) => {
    const t0 = (dur * acc) / tot;
    acc += wt[i];
    const t1 = (dur * acc) / tot;
    return [w, t0, t1];
  });
}

function synthEnv(dur, seed) {
  const n = Math.max(1, Math.ceil(dur * FPS));
  const env = [];
  for (let i = 0; i < n; i++) {
    const u = i / Math.max(1, n - 1);
    const gate = Math.sin(Math.min(1, u * 8) * (Math.PI / 2)) * Math.sin(Math.min(1, (1 - u) * 8) * (Math.PI / 2));
    const wave = 0.5 + 0.4 * Math.sin(i * 0.85 + seed * 1.7) * Math.cos(i * 0.31 + seed);
    env.push(clamp(wave * gate));
  }
  return env;
}

const rows = (SPEC.lines ?? SPEC).filter((r) => Array.isArray(r));
const AT = Object.fromEntries(TIM.lines);
export const LINE = {};

rows.forEach(([id, who, text], idx) => {
  if (AT[id] == null) return;
  const wavPath = `${VO}/${id}.wav`;
  const wordsPath = `${VO}/${id}.words.json`;
  const hasWav = existsSync(wavPath);
  let dur, env, words;

  if (hasWav) {
    const raw = readWav(wavPath), sr = raw.sr, trim = TIM.trim?.[id] ?? 0;
    const s = raw.s.subarray(Math.round(trim * sr)), hop = Math.round(sr / FPS);
    const rms = [];
    for (let i = 0; i < s.length; i += hop) {
      let a = 0;
      for (let j = i; j < Math.min(s.length, i + hop); j++) a += (s[j] / 32768) ** 2;
      rms.push(Math.sqrt(a / hop));
    }
    const mx = Math.max(...rms) || 1;
    dur = s.length / sr;
    env = rms.map((v) => clamp((v / mx - 0.08) * 1.6));
    if (existsSync(wordsPath)) {
      const heard = JSON.parse(readFileSync(wordsPath, "utf8")).map((q) => [q[0], Math.max(0, q[1] - trim), Math.max(0, q[2] - trim)]);
      words = align(text.split(/\s+/), heard);
    } else {
      words = synthWords(text, dur);
    }
  } else {
    dur = TIM.lineDur?.[id] ?? Math.max(0.85, text.split(/\s+/).length / 3.1 + 0.25);
    env = synthEnv(dur, idx + 1);
    words = synthWords(text, dur);
  }

  const ln = { id, who, text, at: AT[id], dur, env, words };
  ln.phrases = phrases(words, text, capText(text));
  for (let i = 1; i < ln.phrases.length; i++) {
    const pv = ln.phrases[i - 1], lw = pv.ws[pv.ws.length - 1];
    ln.phrases[i].at = Math.max(ln.phrases[i].at, Math.min(ln.phrases[i].at + 0.55, lw[1] + 0.35));
  }
  ln.end = ln.at + Math.max(ln.dur, words[words.length - 1][2]);
  LINE[id] = ln;
});

export const ORDER = Object.keys(LINE).sort((a, b) => LINE[a].at - LINE[b].at);
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));

const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
const findW = (id, w, k = 0) => {
  const ln = LINE[id], a = nw(w);
  let xs = ln.words.filter((q) => nw(q[0]) === a);
  if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(a));
  if (!xs[k]) throw new Error("no word " + w + " in " + id);
  return xs[k];
};
const word = (id, w, k) => LINE[id].at + findW(id, w, k)[1];
const wordEnd = (id, w, k) => LINE[id].at + findW(id, w, k)[2];
const talk = (id, t) => {
  const ln = LINE[id];
  if (!ln) return 0;
  const i = Math.floor((t - ln.at) * FPS);
  return i < 0 || i >= ln.env.length ? 0 : ln.env[i];
};

// ---------------------------------------------------------------- shots from slices p1..p4
const SLICES = ["p1", "p2", "p3", "p4"], DRAW = {};
for (const sl of SLICES) {
  if (!existsSync(`${DIR}/${sl}.mjs`)) continue;
  const m = await import(`./${sl}.mjs`);
  for (const s of m.shots) DRAW[s.shot] = s.draw;
}
const PARTOF = (n) => (n <= 7 ? 1 : n <= 14 ? 2 : n <= 21 ? 3 : 4);
const ALL = TIM.shots.map((s) => ({ id: "S" + String(s.shot).padStart(2, "0"), n: s.shot, at: s.t0, end: s.t1, part: PARTOF(s.shot) }));
const PART = process.env.DROPBEAR_PART ? +process.env.DROPBEAR_PART : 0;
const SHOTS = PART ? ALL.filter((s) => s.part === PART) : ALL;
export const TIMELINE = SHOTS.map((s) => ({ id: s.id, at: s.at, end: s.end }));

function shotAt(t) {
  let s = null;
  for (const q of ALL) if (t >= q.at && t < q.end + 1e-9) s = q;
  return s ?? ALL[ALL.length - 1];
}

// ---------------------------------------------------------------- captions (upper third, band y 200-640)
const KEY = /never|bare|bitter|paste|drop|five|washed|prank|last|dead|mesh|claws|bulged|worked|saved|every|alone|dry|empty|own|neck/i;
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true, y: 380 };
// Per-shot Y overrides inside the safe upper-third band (y 200-640) so captions stay clear of upside-down bear heads & eye crowns
const CAP_Y = {
  1: 290, 2: 290, 3: 290, 4: 290,
  14: 285, 15: 285, 16: 285,
  20: 490,
};
const optFor = (shotNum) => (CAP_Y[shotNum] != null ? { ...OPT, y: CAP_Y[shotNum] } : OPT);

const holdEnd = (i) => Math.min(
  i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9,
  LINE[ORDER[i]].end + 0.3,
  ...TIM.shots.filter((q) => q.t0 >= LINE[ORDER[i]].end - 0.06).map((q) => q.t0)
);
const lineAt = (t) => {
  let k = null;
  ORDER.forEach((id, i) => {
    const ln = LINE[id];
    if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln;
  });
  return k;
};
function phraseAt(t) {
  if (t >= BLACK_AT) return null;
  const ln = lineAt(t);
  if (!ln) return null;
  const u = t - ln.at;
  let pi = -1;
  for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
  return pi < 0 ? null : { ln, u, pi };
}
function capBox(ph, y) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length;
  let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) {
    let best = 1e9;
    for (let i = 1; i < ws.length; i++) {
      const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i)));
      if (d < best) { best = d; k = i; }
    }
  }
  const r = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws];
  const mx = Math.max(...r.map(len));
  const fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = r.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
export const SUBS = { on: true };

// ---------------------------------------------------------------- frames
let FACES = [];
function body(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), u = t - s.at;
  FACES = [];
  if (time >= BLACK_AT) {
    return {
      pic: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#000"/>`,
      shot: s.id,
      shotNum: s.n,
    };
  }
  const f = DRAW[s.n];
  const inner = f
    ? f(t, {
        u,
        t0: s.at,
        t1: s.end,
        dur: s.end - s.at,
        shot: s.n,
        T,
        CUES: TIM.cues,
        LINE,
        word,
        wordEnd,
        talk,
        face: (x, y, r = 60) => FACES.push({ x, y, r }),
      })
    : `<rect width="${W}" height="${H}" fill="#08060c"/><text x="540" y="1000" fill="#555" font-size="90" text-anchor="middle" font-family="sans-serif">shot ${s.n}</text>`;
  return {
    pic: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LK.defs()}${inner}`,
    shot: s.id,
    shotNum: s.n,
  };
}

export function parts(time) {
  const b = body(time), p = phraseAt(time), o = optFor(b.shotNum);
  return {
    pic: b.pic,
    cap: p ? captionSvg(p.ln.phrases, p.u, o) : "",
    shot: b.shot,
    faces: FACES.slice(),
  };
}

export function probe(time) {
  const p = parts(time), q = phraseAt(time), s = shotAt(Math.min(time, DUR - 1e-6));
  let caption = null, captionLine = null;
  if (SUBS.on && q && p.cap) {
    const o = optFor(s.n);
    caption = capBox(q.ln.phrases[q.pi], o.y);
    captionLine = q.ln.id;
  }
  return {
    shot: p.shot,
    faces: p.faces.map((f, i) => ({ id: "f" + i, ...f })),
    props: [],
    caption,
    captionLine,
  };
}

export function draw(time) {
  const p = parts(time);
  return p.pic + (SUBS.on ? p.cap : "") + "</svg>";
}

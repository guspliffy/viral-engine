// talk.mjs — ONE word-time talk driver for every folklore board (base v2, 11 Dec 2026).
// Why: Rawhead kept its own word table, Kuchisake rebuilt a wav envelope in its board, and Jonny still saw mouths still while people talk.
// A board builds one driver from its LINE map and the vo folder, then feeds every speaker's mouth from it.
//
//   import { makeTalk } from ".../folklore/talk.mjs";
//   const T = makeTalk({ lines: LINE, vo: "<folder with Lxx.words.json + Lxx.wav>", scream: ["L19"], loud: ["L21"] });
//   expr: { state: "talk", talk: T.mouthOf("G", t) }          // stock faces (exprOf in stock/draw.mjs reads e.talk)
//
// makeTalk(opts)
//   lines   { id: { at, who } }  at = board seconds (1x) where the take's t=0 sits, who = speaker key. Extra keys (text, words...) are ignored.
//   vo      folder with <id>.words.json ([[word, start s, end s], ...] from the take) and <id>.wav
//   fps     30     frame rate of the fallback wav envelope
//   ramp    0.06   s, the mouth opens/closes over this, centred on a word's start / end (so 0.03 s before the word, 0.03 s after it)
//   scream  []     line ids held at 1.0 from the first word's start to the last word's end (gaps included)
//   loud    []     line ids whose flutter floor is 0.75 (not 0.55)
//   trim    {}     { id: s } silent lead cut from the take (word times and the wav envelope shift by it), like the Kuchisake timing.trim
// Words in a line are grouped into runs; a gap >= 0.12 s between two words ends a run (the mouth closes fully in the gap, there is a
// 0.06 s dead window at 0 for a 0.12 s gap). Inside a run the mouth stays open and flutters per word: 0.55..1.0 (loud 0.75..1.0), 3 flaps
// per 0.25 s of word length (whole flaps, at least 1), cosine so it is smooth and every word starts and ends at 1.0. Outside the line: 0.
// A line without words.json uses the wav envelope instead (rectified RMS per fps frame, / the line's 95th percentile, linear between frames);
// then word()/wordEnd() return null.
// Returns
//   talkAt(id, t)        0..1 mouth of line `id` at board time t (0 outside the line, 0 for an unknown id)
//   speaking(t)          { id, who, open } for the line whose span holds t (span = first word start - ramp/2 .. last word end + ramp/2;
//                        open = talkAt, can be 0 in a gap between runs), else null. Narrator lines count: filter on who.
//   mouthOf(who, t)      0..1, max over the speaker's lines (the number a face wants)
//   word(id, i)          board time of word i's start (i = index, or the word as a string, 1st match); wordEnd(id, i) its end
//   words(id)            [[text, start, end]] in board time (trim applied), [] for an envelope-only line
// Deterministic: no random, no clock.
import { readFileSync, existsSync } from "node:fs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sstep = (x) => { const u = clamp(x); return u * u * (3 - 2 * u); };
const nw = (w) => String(w).toLowerCase().replace(/[^a-z0-9']/g, "");

function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) {
    const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4);
    if (id === "fmt ") sr = b.readUInt32LE(o + 12);
    if (id === "data") { data = b.subarray(o + 8, o + 8 + Math.min(sz, b.length - o - 8)); break; }
    o += 8 + sz + (sz & 1);
  }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}

// wav -> per-frame envelope 0..1 (normalised to the 95th percentile of the frames, a small floor removed)
function envelope(path, trim, fps) {
  const raw = readWav(path), sr = raw.sr, s = raw.s.subarray(Math.round(trim * sr)), hop = Math.max(1, Math.round(sr / fps)), env = [];
  for (let i = 0; i < s.length; i += hop) { let a = 0; for (let j = i; j < Math.min(s.length, i + hop); j++) a += (s[j] / 32768) ** 2; env.push(Math.sqrt(a / hop)); }
  const sorted = [...env].sort((a, b) => a - b), p95 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))] || 1e-9;
  return { env: env.map((v) => clamp((v / p95 - 0.08) * 1.1)), dur: s.length / sr };
}

export function makeTalk({ lines, vo, fps = 30, ramp = 0.06, scream = [], loud = [], trim = {} } = {}) {
  const GAP = 0.12, H = ramp / 2, L = {};
  for (const id of Object.keys(lines)) {
    const ln = lines[id]; if (ln?.at == null) continue;
    const tr = trim[id] ?? 0, wf = `${vo}/${id}.words.json`, scr = scream.includes(id), lo = loud.includes(id) ? 0.75 : 0.55;
    if (existsSync(wf)) {
      const ws = JSON.parse(readFileSync(wf, "utf8")).map((q) => [q[0], Math.max(0, q[1] - tr), Math.max(0, q[2] - tr)]);
      if (!ws.length) continue;
      // runs: consecutive words with gaps < GAP; each word gets a span that splits the in-run gap with its neighbours
      const runs = []; let cur = null;
      ws.forEach((w, i) => {
        if (!cur || w[1] - ws[i - 1][2] >= GAP) runs.push(cur = { a: w[1], b: w[2], sp: [] });
        cur.b = Math.max(cur.b, w[2]); cur.sp.push({ a: w[1], b: w[2] });
      });
      for (const r of runs) {
        if (scr) { r.sp = [{ a: r.a, b: r.b }]; continue; }
        r.sp.forEach((s, j) => { const p = r.sp[j - 1], n = r.sp[j + 1]; s.wa = s.a; s.wb = s.b; if (p) s.a = (p.b + s.wa) / 2; if (n) s.b = (s.wb + n.a) / 2; });
      }
      if (scr) { const a = ws[0][1], b = ws[ws.length - 1][2]; runs.length = 0; runs.push({ a, b, sp: [{ a, b }] }); }
      L[id] = { id, who: ln.who, at: ln.at, ws, runs, scr, lo, t0: ln.at + ws[0][1] - H, t1: ln.at + Math.max(...ws.map((w) => w[2])) + H };
    } else {
      const { env, dur } = envelope(`${vo}/${id}.wav`, tr, fps);
      L[id] = { id, who: ln.who, at: ln.at, ws: null, env, scr, t0: ln.at, t1: ln.at + dur };
    }
  }

  const talkAt = (id, t) => {
    const l = L[id]; if (!l || t < l.t0 || t > l.t1) return 0;
    if (!l.ws) {                                   // wav envelope, linear between frames
      const f = (t - l.at) * fps, i = Math.floor(f), a = l.env[i] ?? 0, b = l.env[i + 1] ?? 0;
      return l.scr ? Math.max(a, b) > 0.05 ? 1 : 0 : clamp(a + (b - a) * (f - i));
    }
    const r = t - l.at;
    for (const run of l.runs) {
      const e = sstep((r - (run.a - H)) / ramp) * sstep(((run.b + H) - r) / ramp);
      if (e <= 0) continue;
      if (l.scr) return e;
      let s = run.sp.find((q) => r >= q.a && r < q.b) ?? run.sp[run.sp.length - 1];
      const d = Math.max(1e-3, (s.wb ?? s.b) - (s.wa ?? s.a)), k = Math.max(1, Math.round(d / 0.25 * 3)), u = clamp((r - s.a) / Math.max(1e-3, s.b - s.a));
      const flap = l.lo + (1 - l.lo) * (0.5 + 0.5 * Math.cos(2 * Math.PI * k * u));   // 1.0 at both word edges, lo at the trough
      return clamp(e * flap);
    }
    return 0;
  };
  const speaking = (t) => {
    for (const id in L) if (t >= L[id].t0 && t <= L[id].t1) return { id, who: L[id].who, open: talkAt(id, t) };
    return null;
  };
  const mouthOf = (who, t) => { let m = 0; for (const id in L) if (L[id].who === who && t >= L[id].t0 && t <= L[id].t1) m = Math.max(m, talkAt(id, t)); return m; };
  const pick = (id, i) => {
    const l = L[id]; if (!l?.ws) return null;
    if (typeof i === "number") return l.ws[i] ?? null;
    const a = nw(i); return l.ws.find((q) => nw(q[0]) === a) ?? l.ws.find((q) => nw(q[0]).startsWith(a)) ?? null;
  };
  const word = (id, i) => { const w = pick(id, i); return w ? L[id].at + w[1] : null; };
  const wordEnd = (id, i) => { const w = pick(id, i); return w ? L[id].at + w[2] : null; };
  const words = (id) => (L[id]?.ws ?? []).map((q) => [q[0], L[id].at + q[1], L[id].at + q[2]]);
  return { talkAt, speaking, mouthOf, word, wordEnd, words };
}

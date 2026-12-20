// Timing builder for The Drop Bear (Australian bush folklore, 28 shots / 28 lines, 1x board clock at 30 fps).
//   node storyboards/series/legend/drop-bear/make-timing.mjs [--vo out/legend-drop-bear/vo]
// If all 28 L01.wav..L28.wav exist on disk, measures exact WAV durations & .words.json end times.
// Otherwise generates deterministic whole-frame-snapped 1x estimates matching STORY.md (~96.5 s posted at 1.08x).
// Every shot t0, t1, end, and blackAt is snapped to an exact whole 30 fps frame so board-render.mjs & farm.mjs
// partition frames with 0 rounding mismatch.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const FPS = 30;
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../../..");
const SPEC = JSON.parse(readFileSync(resolve(HERE, "lines.json"), "utf8"));
const ROWS = (SPEC.lines ?? SPEC).filter((r) => Array.isArray(r));
const BY_ID = Object.fromEntries(ROWS.map(([id, who, text]) => [id, { id, who, text }]));

const argVoIdx = process.argv.indexOf("--vo");
const VO_DIR = argVoIdx > 0 && process.argv[argVoIdx + 1]
  ? resolve(process.argv[argVoIdx + 1])
  : resolve(ROOT, "out/legend-drop-bear/vo");

// Optional per-line leading silence trims (seconds) once real WAVs are audited
const TRIM = {};

function readWavDur(p) {
  const b = readFileSync(p);
  let o = 12, sr = 44100, channels = 1, bps = 16, dataBytes = 0;
  while (o < b.length - 8) {
    const id = b.toString("ascii", o, o + 4);
    const sz = b.readUInt32LE(o + 4);
    if (id === "fmt ") {
      channels = b.readUInt16LE(o + 10);
      sr = b.readUInt32LE(o + 12);
      bps = b.readUInt16LE(o + 22);
    }
    if (id === "data") {
      dataBytes = sz;
      break;
    }
    o += 8 + sz + (sz & 1);
  }
  const bytesPerSec = sr * channels * (bps / 8);
  return bytesPerSec > 0 ? dataBytes / bytesPerSec : 0;
}

// Deterministic 1x speech duration estimate calibrated to tempo 1.15 (~96.5 s posted at 1.08x incl. action/silence beats)
function estimateLineDur(who, text) {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  const words = tokens.length;
  const dashes = (text.match(/—|--/g) || []).length;
  const commas = (text.match(/[,;]/g) || []).length;
  const stops = (text.match(/[.!?]/g) || []).length;
  const wps = who === "G" ? 3.05 : who === "K" ? 3.20 : 3.22;
  const base = words / wps + dashes * 0.15 + commas * 0.08 + Math.max(0, stops - 1) * 0.16 + 0.20;
  return Math.max(0.75, Math.round(base * 100) / 100);
}

const allWavsExist = ROWS.every(([id]) => existsSync(resolve(VO_DIR, `${id}.wav`)));

const lineDur = {};
for (const [id, who, text] of ROWS) {
  if (allWavsExist) {
    const trim = TRIM[id] ?? 0;
    let d = Math.max(0.25, readWavDur(resolve(VO_DIR, `${id}.wav`)) - trim);
    const wp = resolve(VO_DIR, `${id}.words.json`);
    if (existsSync(wp)) {
      const ws = JSON.parse(readFileSync(wp, "utf8"));
      if (Array.isArray(ws) && ws.length) {
        const lastEnd = Math.max(0, ws[ws.length - 1][2] - trim);
        d = Math.max(d, lastEnd);
      }
    }
    lineDur[id] = Math.round(d * 1000) / 1000;
  } else {
    lineDur[id] = estimateLineDur(who, text);
  }
}

// 28-shot blueprint matching STORY.md exactly:
// Each shot specifies spoken line entries (lead before line, tail/action beat after line) or pure action/silence duration.
const PLAN = [
  { shot: 1,  dur: 0.85 },                                                                    // [I1] Silent cold shock (branch creak + claw click)
  { shot: 2,  lines: [{ id: "L01", pre: 0.10, post: 0.20 }] },                                // [I1] Tight push onto bare ear
  { shot: 3,  lines: [{ id: "L02", pre: 0.10, post: 0.20 }] },                                // [I1] Bear teeth + Grandpa behind screen door grabbing jar
  { shot: 4,  lines: [{ id: "L03", pre: 0.10, post: 0.22 }] },                                // [I1] Nearly empty jar + torch click + screen door push
  { shot: 5,  lines: [{ id: "L04", pre: 0.10, post: 1.80 }] },                                // [I2] Door burst + yank clear + starfish drop + 5-rip hammock + tree scramble
  { shot: 6,  lines: [{ id: "L05", pre: 0.12, post: 0.22 }] },                                // [I2] Latch slam + shredded hammock swinging through screen
  { shot: 7,  lines: [{ id: "L06", pre: 0.12, post: 0.24 }] },                                // [I3] Bare ear reveal ("You washed it off!")
  { shot: 8,  lines: [{ id: "L07", pre: 0.10, post: 0.20 }] },                                // [I3] Smeared hanky + tourist prank mistake
  { shot: 9,  lines: [{ id: "L08", pre: 0.10, post: 0.22 }] },                                // [I3] Girl's defense ("It smelled awful...")
  { shot: 10, lines: [{ id: "L09", pre: 0.12, post: 0.28 }] },                                // [I4] Close-up scraping last black smear from yellow-lid jar
  { shot: 11, lines: [{ id: "L10", pre: 0.12, post: 0.24 }] },                                // [I4] Grandpa pauses, rubs every drop behind her ears
  { shot: 12, lines: [{ id: "L11", pre: 0.12, post: 0.26 }, { id: "L12", pre: 0.00, post: 0.26 }] }, // [I5] Passing the guard (hat, torch, bat)
  { shot: 13, lines: [{ id: "L13", pre: 0.12, post: 2.30 }] },                                // [I5] Horror silence drop + heavy corrugated roof scrape
  { shot: 14, lines: [{ id: "L14", pre: 0.12, post: 0.22 }] },                                // [I6] Locked key: shield nose flattened against fly-screen
  { shot: 15, lines: [{ id: "L15", pre: 0.10, post: 0.22 }] },                                // [I6] Ten claws pushing wire mesh till it bulges
  { shot: 16, lines: [{ id: "L16", pre: 1.40, post: 0.28 }] },                                // [I6] 1.4s wet sniff beat -> recoil & vanish over roof
  { shot: 17, lines: [{ id: "L17", pre: 0.10, post: 0.22 }] },                                // [I6] Girl touches smeared ear in stunned relief
  { shot: 18, lines: [{ id: "L18", pre: 0.12, post: 0.55 }] },                                // [I7] Fragile warmth relief: Grandpa on veranda watch
  { shot: 19, lines: [{ id: "L19", pre: 0.10, post: 0.22 }] },                                // [I8] Clouds part over tall white ghost gums
  { shot: 20, lines: [{ id: "L20", pre: 0.12, post: 0.34 }] },                                // [I9] Locked key: Yard wide — eyes glint in every tree
  { shot: 21, lines: [{ id: "L21", pre: 0.10, post: 0.24 }] },                                // [I9b] Push onto Grandpa's bare neck under overhang
  { shot: 22, lines: [{ id: "L22", pre: 0.10, post: 1.70 }, { id: "L23", pre: 0.00, post: 0.26 }] }, // [I9b] 3 dry leaves -> ambush thud/clatter -> "Grandpa!"
  { shot: 23, lines: [{ id: "L24", pre: 0.10, post: 0.22 }] },                                // [I10] Burst onto veranda — 10 claws beside Grandpa's head
  { shot: 24, lines: [{ id: "L25", pre: 0.10, post: 0.24 }] },                                // [I10] Yellow lid off -> scrapes dry glass -> jar rolls
  { shot: 25, lines: [{ id: "L26", pre: 0.12, post: 0.30 }] },                                // [I10] Wipes paste off her own ears -> smears behind his
  { shot: 26, lines: [{ id: "L27", pre: 1.40, post: 0.28 }] },                                // [I10] 1.4s dead silence + sniff -> bear pulls back
  { shot: 27, lines: [{ id: "L28", pre: 0.12, post: 0.30 }] },                                // [I10] Locked key: black eyes lift straight to her bare neck
  { shot: 28, dur: 3.00, blackTail: 0.40 },                                                   // [I10] 2.60s eye-lock & snap + 0.40s hard black tail
];

const toSec = (f) => Math.round((f / FPS) * 10000) / 10000;
const r3 = (v) => Math.round(v * 1000) / 1000;

let curFrame = 0;
const shots = [];
const lines = [];
const lineAtMap = {};
const lineEndMap = {};
const shotMap = {};
let blackAt = 0;

for (const p of PLAN) {
  const f0 = curFrame;
  const t0 = toSec(f0);
  let rel = 0;
  if (p.lines) {
    for (const entry of p.lines) {
      rel += entry.pre;
      const at = r3(t0 + rel);
      const d = lineDur[entry.id];
      lines.push([entry.id, at]);
      lineAtMap[entry.id] = at;
      lineEndMap[entry.id] = r3(at + d);
      rel += d + entry.post;
    }
  } else {
    rel = p.dur;
  }
  const df = Math.max(1, Math.round(rel * FPS));
  const f1 = f0 + df;
  const t1 = toSec(f1);
  const rec = { shot: p.shot, t0, t1, dur: toSec(df), f0, f1 };
  shots.push(rec);
  shotMap[p.shot] = rec;
  if (p.blackTail) {
    const bf = f1 - Math.round(p.blackTail * FPS);
    blackAt = toSec(bf);
  }
  curFrame = f1;
}

const end = toSec(curFrame);
const S = (n) => shotMap[n];

// Exact shot-relative sound cue timestamps (1x board clock) for drop-bear-mix.mjs
const cues = {
  _about: "1x board-clock timestamps (seconds) for drop-bear-mix.mjs; regional acoustic/orchestral score 0.00-blackAt.",
  BRANCH_CREAK: [r3(S(1).t0 + 0.05), r3(S(9).t1 - 0.55), r3(S(28).t0 + 2.48)],
  CLAW_CLICK:   [r3(S(1).t0 + 0.42), r3(S(28).t0 + 2.48)],
  TORCH_CLICK:  [r3(S(4).t0 + Math.min(1.50, S(4).dur * 0.55))],
  DOOR_BURST:   [r3(S(5).t0 + 0.14)],
  HAMMOCK_RIP:  [r3(lineEndMap.L04 + 0.35)],
  BARK_SCRATCH: [r3(lineEndMap.L04 + 1.15)],
  LATCH_SLAM:   [r3(S(6).t0 + 0.18)],
  JAR_SCRAPE:   [r3(lineAtMap.L09 + lineDur.L09 * 0.45)],
  DOOR_CLOSE:   [r3(S(12).t1 - 0.32)],
  ROOF_SCRAPE:  [r3(lineEndMap.L13 + 1.35)],
  WIRE_BULGE:   [r3(lineAtMap.L15 + lineDur.L15 * 0.45)],
  SNIFF_RECOIL: [r3(S(16).t0 + 0.35), r3(S(16).t0 + 1.28)],
  LEAVES_BRUSH: [r3(lineAtMap.L22 + lineDur.L22 * 0.42)],
  AMBUSH_THUD:  [r3(lineEndMap.L22 + 0.48)],
  BAT_CLATTER:  [r3(lineEndMap.L22 + 0.78)],
  JAR_ROLL:     [r3(lineAtMap.L25 + lineDur.L25 * 0.62)],
  CLIMAX_SNIFF: [r3(S(26).t0 + 0.72)],
  FINAL_STING:  [r3(S(28).t0 + 2.48)],
  black:        [blackAt],
};

const out = {
  _about: `The Drop Bear timing at 1x (${FPS} fps whole-frame snapped; source: ${allWavsExist ? "wav" : "estimate"}; posted = 1x / 1.08 = ${(end / 1.08).toFixed(2)} s incl. 0.40 s hard black tail).`,
  source: allWavsExist ? "wav" : "estimate",
  fps: FPS,
  frames: curFrame,
  end,
  blackAt,
  shots,
  lines,
  lineDur,
  trim: TRIM,
  cues,
};

const outPath = resolve(HERE, "timing.json");
writeFileSync(outPath, JSON.stringify(out, null, 1) + "\n", "utf8");
console.log(`Wrote ${outPath} (${out.source}): ${shots.length} shots, ${lines.length} lines, ${curFrame} frames, end=${end}s (posted ${(end / 1.08).toFixed(2)}s), blackAt=${blackAt}s`);

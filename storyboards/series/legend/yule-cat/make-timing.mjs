// Timing builder for The Yule Cat (Jólakötturinn, Iceland, 33 shots / 28 lines, 1x board clock at 30 fps).
//   node storyboards/series/legend/yule-cat/make-timing.mjs [--vo out/yule-cat/vo]
// Measures exact WAV durations & .words.json end times once Cloud Voices land, snapping every shot to whole 30 fps frames.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const FPS = 30;
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../../..");
const SPEC = JSON.parse(readFileSync(resolve(HERE, "lines.json"), "utf8"));
const ROWS = (SPEC.lines ?? SPEC).filter((r) => Array.isArray(r));

const argVoIdx = process.argv.indexOf("--vo");
const VO_DIR = argVoIdx > 0 && process.argv[argVoIdx + 1]
  ? resolve(process.argv[argVoIdx + 1])
  : resolve(ROOT, "out/yule-cat/vo");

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
    if (id === "data") { dataBytes = sz; break; }
    o += 8 + sz + (sz & 1);
  }
  const bytesPerSec = sr * channels * (bps / 8);
  return bytesPerSec > 0 ? dataBytes / bytesPerSec : 0;
}

function estimateLineDur(who, text) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const dashes = (text.match(/—|--/g) || []).length;
  const commas = (text.match(/[,;]/g) || []).length;
  const stops = (text.match(/[.!?]/g) || []).length;
  const wps = who === "G" ? 3.05 : who === "K" ? 3.20 : 3.22;
  const base = words / wps + dashes * 0.14 + commas * 0.08 + Math.max(0, stops - 1) * 0.14 + 0.18;
  return Math.max(0.70, Math.round(base * 100) / 100);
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

// 33-shot blueprint matching STORY.md v3 (every shot <= 3.78s 1x = <= 3.5s posted at 1.08x!)
const PLAN = [
  { shot: 1,  dur: 0.78 },                                                  // [PEAK 1] Stop-scroll shock (key-I1 cape shrug -> claws on glass)
  { shot: 2,  lines: [{ id: "L01", pre: 0.06, post: 0.12 }] },              // Frost-masked grin + shadow spill
  { shot: 3,  lines: [{ id: "L02", pre: 0.06, post: 0.14 }] },              // Sól stunned face -> tilt to dropped cape & knitting (rule stated by ~4.9s posted!)
  { shot: 4,  lines: [{ id: "L03", pre: 0.08, post: 0.20 }] },              // Latch pops, sash flings wide, Amma yanks Sól back
  { shot: 5,  lines: [{ id: "L04", pre: 0.08, post: 0.22 }] },              // Hooked claw slashes red yarn skein & yanks ball into snow -> crossbar slams (~8.8s posted!)
  { shot: 6,  lines: [{ id: "L05", pre: 0.18, post: 0.28 }] },              // [VALLEY 1] Overhead roof paws + swaying lamp + one small cape vs needles
  { shot: 7,  lines: [{ id: "L06", pre: 0.12, post: 0.24 }] },              // [COMMENT MAGNET #1] Amma drapes capelet, Sól's guilty confession
  { shot: 8,  dur: 1.55 },                                                  // 0.5s roof-stop hush -> frost spider-web crack across glass!
  { shot: 9,  lines: [{ id: "L07", pre: 0.12, post: 0.22 }] },              // [PEAK 2] Glass explodes inward as Amma snaps front brass clasp shut
  { shot: 10, lines: [{ id: "L08", pre: 0.10, post: 0.22 }] },              // [key-I2] Narrow mullions funnel jaws straight at Sól's clasped cape
  { shot: 11, lines: [{ id: "L09", pre: 0.12, post: 0.36 }] },              // Extreme CU: black nose presses fresh Nordic-star wool -> deep SNIFF
  { shot: 12, lines: [{ id: "L10", pre: 0.10, post: 0.24 }] },              // Amber slits narrow -> disgusted HISS & violent recoil
  { shot: 13, lines: [{ id: "L11", pre: 0.10, post: 0.24 }] },              // Amma & Sól jam heavy timber table upright across shattered sill
  { shot: 14, lines: [{ id: "L12", pre: 0.18, post: 1.02 }] },              // [VALLEY 2] Warm golden-lamp hug (~2.2s true T1 relief)
  { shot: 15, lines: [{ id: "L13", pre: 0.14, post: 0.26 }] },              // Ice-cold creep: pale frost eye & nose slide to sill crack, clock 11:59
  { shot: 16, lines: [{ id: "L14", pre: 0.12, post: 0.28 }] },              // Close-up through crack: long inhale past Sól at Grandma's old sleeve
  { shot: 17, lines: [{ id: "L15", pre: 0.12, post: 0.62 }] },              // Sól follows stare -> 0.5s breath -> clock 12:00 CHIME 1
  { shot: 18, lines: [{ id: "L16", pre: 0.12, post: 0.26 }] },              // [PEAK 3] Amma snatches needles off stool (12 loops), Chimes 2 & 3
  { shot: 19, lines: [{ id: "L17", pre: 0.10, post: 0.24 }] },              // Claws rip wedged table sideways (BOOM!), Chimes 4 & 5
  { shot: 20, lines: [{ id: "L18", pre: 0.10, post: 0.22 }] },              // 9 -> 6 stitches; short frayed cut tail creeps across floorboards, Chimes 6 & 7
  { shot: 21, lines: [{ id: "L19", pre: 0.10, post: 0.24 }] },              // 3 left -> entire oak window frame explodes in blizzard snow, Chime 8
  { shot: 22, lines: [{ id: "L20", pre: 0.10, post: 0.30 }] },              // [SCARCITY PAYOFF] 2 left -> cut end slips clean through fingers & unravels, Chime 9
  { shot: 23, lines: [{ id: "L21", pre: 0.14, post: 0.36 }] },              // [key-I3 entry] Colossal Yule Cat steps FULLY INSIDE beneath herb rafters
  { shot: 24, dur: 2.25 },                                                  // [VALLEY 3 TOTAL MUSIC OUT] Silent 4-beat panther prowl + hollow Chime 10
  { shot: 25, lines: [{ id: "L22", pre: 0.14, post: 0.32 }] },              // Scythe-claws sink into pine boards measuring Grandma's throat (still 0 music)
  { shot: 26, dur: 2.30 },                                                  // Silent Clasp-Pop Beat: Sól's trembling fingers pop open front brass clasp (*clink*)
  { shot: 27, lines: [{ id: "L23", pre: 0.12, post: 0.26 }] },              // [PEAK 4] Kneeling Amma pleads as beast coils haunches to pounce
  { shot: 28, lines: [{ id: "L24", pre: 0.10, post: 0.22 }] },              // [COMMENT MAGNET #2 CUT A] Sól whips off her only new cape
  { shot: 29, lines: [{ id: "L25", pre: 0.10, post: 0.26 }] },              // [COMMENT MAGNET #2 CUT B] Wraps Amma & snaps front brass clasp shut (Chime 11)
  { shot: 30, lines: [{ id: "L26", pre: 0.10, post: 0.28 }] },              // Beast lunges, smells fresh wool, skids & arches violently back
  { shot: 31, dur: 1.15 },                                                  // 0.7s TOTAL DEAD SILENCE -> monumental CHIME 12 (12:00)!
  { shot: 32, lines: [{ id: "L27", pre: 0.10, post: 0.26 }] },              // Lethal snap-turn onto bare-shouldered Sól in old slate-blue dress
  { shot: 33, lines: [{ id: "L28", pre: 0.08, post: 1.38 }] },              // [key-I3 climax] "Sól—NO!" -> rising rear beneath lamp, 5 claws snuff flame -> HARD CUT (0.0s tail)
];

const toSec = (f) => Math.round((f / FPS) * 10000) / 10000;
const r3 = (v) => Math.round(v * 1000) / 1000;

let curFrame = 0;
const shots = [];
const lines = [];
const lineAtMap = {};
const lineEndMap = {};
const shotMap = {};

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
  curFrame = f1;
}

const end = toSec(curFrame);
const blackAt = end; // 0.0 s tail hard cut on maximum highpoint per STORY.md!
const S = (n) => shotMap[n];

// Exact 1x board-clock sound cue timestamps for yule-cat-mix.mjs
const cues = {
  _about: "1x board-clock timestamps (seconds) for yule-cat-mix.mjs; Icelandic acoustic horror score + 4 Peaks / 3 Valleys.",
  GLASS_SCRAPE:  [r3(S(1).t0 + 0.32)],
  LATCH_POP:     [r3(S(4).t0 + 0.08)],
  YARN_SLASH:    [r3(lineAtMap.L04 + 0.25)],
  BAR_SLAM:      [r3(S(5).t1 - 0.28)],
  ROOF_PAWS:     [r3(S(6).t0 + 0.35), r3(S(6).t0 + 1.55), r3(S(7).t0 + 0.45), r3(S(7).t0 + 1.55)],
  ROOF_HUSH_AT:  [r3(S(8).t0)],
  GLASS_CRACK:   [r3(S(8).t0 + 0.62)],
  GLASS_SHATTER: [r3(S(9).t0 + 0.06)],
  CLASP_SNAP:    [r3(lineEndMap.L07 - 0.32), r3(lineEndMap.L25 - 0.28)],
  TABLE_SLAM:    [r3(S(10).t0 + 0.15)],
  SNIFF_WOOL:    [r3(lineEndMap.L09 - 0.12), r3(S(30).t0 + 0.62)],
  HISS_RECOIL:   [r3(lineAtMap.L10 + 0.85), r3(S(30).t0 + 1.15)],
  TABLE_JAM:     [r3(S(13).t0 + 0.35)],
  SILL_INHALE:   [r3(lineAtMap.L14 + 0.35)],
  CHIME: [
    r3(S(17).t1 - 0.42),                           // Chime 1 (12:00!)
    r3(S(18).t0 + 0.25), r3(S(18).t1 - 0.45),      // Chimes 2, 3
    r3(S(19).t0 + 0.20), r3(S(19).t1 - 0.45),      // Chimes 4, 5
    r3(S(20).t0 + 0.22), r3(S(20).t1 - 0.45),      // Chimes 6, 7
    r3(S(21).t0 + 0.35),                           // Chime 8
    r3(S(22).t0 + 0.30),                           // Chime 9
    r3(S(24).t0 + 1.10),                           // Chime 10 (hollow in Valley 3 silence!)
    r3(S(29).t1 - 0.38),                           // Chime 11 (clasp snaps on Amma!)
    r3(S(31).t0 + 0.76),                           // Chime 12 (after 0.7s TOTAL DEAD SILENCE!)
  ],
  TABLE_RIP:     [r3(lineAtMap.L17 + 0.65)],
  FRAME_EXPLODE: [r3(lineAtMap.L19 + 0.55)],
  YARN_SLIP:     [r3(lineAtMap.L20 + 0.82)],
  BREACH_STEP:   [r3(S(23).t0 + 0.25)],
  SILENT_CREAK:  [r3(S(24).t0 + 0.20), r3(S(24).t0 + 1.55), r3(S(25).t0 + 0.45)],
  CLASP_POP:     [r3(S(26).t0 + 1.42)],
  CAPE_WHIP:     [r3(S(28).t0 + 0.28)],
  SNAP_TURN:     [r3(S(32).t0 + 0.14)],
  FINAL_STING:   [r3(S(33).t1 - 0.95)],
  LAMP_SNUFF:    [r3(S(33).t1 - 0.26)],
  black:         [blackAt],
};

const out = {
  _about: `The Yule Cat timing at 1x (${FPS} fps whole-frame snapped; source: ${allWavsExist ? "wav" : "estimate"}; posted = 1x / 1.08 = ${(end / 1.08).toFixed(2)} s, 0.0 s hard-cut tail).`,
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

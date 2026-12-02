// SomeOnesCrime, The Villisca axe murders, ROUGH DRAFT 1. Full-episode board: timeline from the voice files (30 lines, 35 shots, SHOTS.md +
// BOARD-BRIEF.md), word-by-word captions in the upper third. Pattern = the Axeman board (axeman.mjs): LINE/GAP timeline, parts(t) -> {pic, cap},
// TIMELINE, DUR. Renderer: vl-render.mjs, mix: vl-mix.mjs, one command: vl-make.sh.
// Builder only: the picture, every camera and all acting come from tools/svg2d/lib/crime-villisca.mjs (VL.shot(id, u, t, over, which)); this file
// only times it (shot starts, gaps, u easing) and draws the captions. Where the brief was unclear the simplest reading is marked "READ:".
import { readFileSync, existsSync } from "node:fs";
import { DEPTH_DEFS, lerp, clamp, setInk } from "../../../../tools/svg2d/lib/oldcel.mjs";
import { VL } from "../../../../tools/svg2d/lib/crime-villisca.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
export const W = 1080, H = 1920, FPS = 30;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const VO = "out/vl-voice", SPEC = JSON.parse(readFileSync("storyboards/series/crime/villisca/lines.json", "utf8"));
const KEY = /^(attic|asleep|eight|none|woke|midnight|lamp|mirror|mirrors|face|silent|axe|bloody|bacon|preacher|confessed|walked|free|senator|killed|railroad|trains|nobody|convicted|stands|sleep)$/i;   // READ: key words in the accent colour (my pick, one or two per line)

// ---------------------------------------------------------------- voice: durations + word times
function wavDur(p) {
  const b = readFileSync(p); let o = 12, byteRate = 88200, sz = 0;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), s = b.readUInt32LE(o + 4); if (id === "fmt ") byteRate = b.readUInt32LE(o + 16); if (id === "data") { sz = Math.min(s, b.length - o - 8); break; } o += 8 + s + (s & 1); }
  return sz / byteRate;
}
export const LINE = Object.fromEntries(SPEC.lines.map(([id, who, text]) => [id, { id, who, text }]));
export const ORDER = SPEC.lines.map((l) => l[0]);
for (const ln of Object.values(LINE)) {
  const ws = ln.text.split(/\s+/), has = existsSync(`${VO}/${ln.id}.wav`), hw = existsSync(`${VO}/${ln.id}.words.json`);
  ln.real = has && hw;
  ln.len = has ? wavDur(`${VO}/${ln.id}.wav`) : ws.length / 2.9;   // READ: no voice file yet -> 2.9 words per second
  if (hw) { const heard = JSON.parse(readFileSync(`${VO}/${ln.id}.words.json`, "utf8")); ln.words = align(ws, heard); ln.len = Math.min(ln.len, heard[heard.length - 1][2] + 0.2); }   // trailing silence of a take overlaps the next line (no audio is cut)
  else ln.words = ws.map((w, i) => [w, i * ln.len / ws.length, (i + 0.9) * ln.len / ws.length]);
  ln.phrases = phrases(ln.words, ln.text, autoCap(ln.text));
}
// gaps after each line (s). Danger runs 0.15-0.3; FELT CALM beats longer (BOARD-BRIEF): L07 one breath, church, the quiet morning, the court
const GAP = Object.fromEntries(ORDER.map((id) => [id, 0.25]));
for (const id of ["L01", "L02", "L03", "L04", "L05"]) GAP[id] = 0.15;   // hook: tight (opening rule: no shot over 2.6 s)
GAP.L06 = 0.3; GAP.L07 = 1.0;                    // one breath of near-silence after "And every face."
GAP.L09 = 0.45; GAP.L10 = 1.0;                   // READ: "church +1.0 s" = 0.2 s extra after L09 and 0.75 s extra after L10 (the Sunday calm, S08-S09)
GAP.L13 = 1.2;                                   // the quiet morning
GAP.L23 = 0.6;                                   // the walk out of the courthouse
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.at + prev.len + GAP[prev.id] : 0; ln.end = ln.at + ln.len; prev = ln; } }
export const LINES_AT = Object.fromEntries(ORDER.map((id) => [id, +LINE[id].at.toFixed(3)]));
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
// absolute time of the word matching re in line id (k-th match), start or end; `back` steps that many words earlier (the word before "turned")
export const wordT = (id, re, k = 0, back = 0, end = false) => { const ln = LINE[id], ix = ln.words.map((q, i) => (re.test(nw(q[0])) ? i : -1)).filter((i) => i >= 0), i = Math.max(0, (ix[k] ?? Math.floor(ln.words.length / 2)) - back), x = ln.words[i]; return ln.at + x[end ? 2 : 1]; };
const L30_END = LINE.L30.end;
export const DUR = +(L30_END + 1.6).toFixed(2);   // the last shot S28 holds 1.6 s after L30, then a HARD cut (no fade)

// ---------------------------------------------------------------- tools
const ease = (a) => { a = clamp(a); return a * a * (3 - 2 * a); };
// camera progress: the module's u is linear shot progress; the mild ease keeps 60 % of the linear speed at both ends, so the last 0.3 s still moves
const camU = (r) => lerp(r, ease(r), 0.4);

// ---------------------------------------------------------------- shots: id -> start time. A shot runs to the start of the next one.
// BOARD-BRIEF "Line -> shots"; a split shot cuts at the word named (its start is the word before it where the brief names two: "He turned").
const SHOTS = [];
const shot = (id, first, start) => SHOTS.push({ id, first, start });
const L = (id, d = 0.1) => () => LINE[id].at - d;                       // d s before the line (its first word is at 0.0)
const Wd = (id, re, back = 0, d = 0.05) => () => wordT(id, re, 0, back) - d;   // d s before the word (back words earlier)
shot("S01a", "L01", () => 0);                                           // FRAME 0 at t 0
shot("S01b", "L02", L("L02"));
shot("S02a", "L02", Wd("L02", /^fall$/));                               // "fall asleep"
shot("S03a", "L03", L("L03"));
shot("S03b", "L04", L("L04"));
shot("S04a", "L05", L("L05"));
shot("S04b", "L05", Wd("L05", /^turned$/, 1));                          // "He turned"
shot("S05", "L06", L("L06"));
shot("S06", "L07", L("L07"));
shot("S07", "L08", L("L08"));
shot("S08", "L09", L("L09"));
shot("S09", "L10", L("L10"));
shot("S10a", "L11", L("L11"));
shot("S10b", "L11", Wd("L11", /^father$/, 1));                          // "The father"
shot("S11", "L12", L("L12"));
shot("S12", "L13", L("L13"));
shot("S13", "L14", L("L14"));
shot("S14", "L15", L("L15"));
shot("S15a", "L16", L("L16"));
shot("S15b", "L16", Wd("L16", /^found$/, 1));                           // "he found"
shot("S16", "L17", L("L17"));
shot("S17", "L18", L("L18"));
shot("S18", "L19", L("L19"));
shot("S19", "L20", L("L20"));
shot("S20a", "L21", L("L21"));
shot("S20b", "L21", Wd("L21", /^left$/, 1));                            // "He left"
shot("S21", "L22", L("L22"));
shot("S22", "L23", L("L23"));
shot("S23a", "L24", L("L24"));
shot("S23a2", "L24", Wd("L24", /^josiah$/));                           // FIX 27: "Josiah had quit working ..." (the senator is alone before it)
shot("S23b", "L25", L("L25"));
shot("S24", "L26", L("L26"));
shot("S25", "L27", L("L27"));
shot("S26", "L28", L("L28"));
shot("S27", "L29", L("L29"));
shot("S28", "L30", L("L30"));
// captions in short phrases (max 4 words, break after , . ? ! ...)
function autoCap(text) { const w = text.split(/\s+/), out = []; let cur = []; for (const x of w) { cur.push(x); if (cur.length >= 4 || /[,.?!:]$/.test(x) || /^…$/.test(x)) { out.push(cur.join(" ")); cur = []; } } if (cur.length) out.push(cur.join(" ")); return out.join("|"); }
// ---------------------------------------------------------------- timeline
SHOTS.forEach((s) => { s.at = Math.max(0, s.start()); });
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; s.d = s.end - s.at; });
export const TIMELINE = SHOTS.map(({ id, first, at, end }) => ({ id, first, at, end }));
// OPENING RULE (hook trial C1 + Jonny): until 10.5 s no shot holds longer than 2.6 s. Tested here, listed in OPENING; make.sh fails on a violation.
export const OPENING = SHOTS.filter((s) => s.at < 10.5).map((s) => ({ id: s.id, at: +s.at.toFixed(2), d: +s.d.toFixed(2), ok: s.d <= 2.6 + 1e-6 }));
export const OPENING_OK = OPENING.every((s) => s.ok);
const shotAt = (t) => { let s = SHOTS[0]; for (const q of SHOTS) if (t >= q.at) s = q; return s; };

// ---------------------------------------------------------------- captions: upper third (y 330), word by word, fixed layout per phrase
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; const nxt = i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.02 : 1e9; if (t >= ln.at - 0.04 && t < Math.min(nxt, ln.end + 0.3)) k = ln; }); return k; };
function captions(t, y = 330, x = 540) {
  const ln = lineAtTime(t); if (!ln) return "";
  const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
  return pi < 0 ? "" : captionSvg(ln.phrases, u, { ...OPT, y, x });
}
const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEPTH_DEFS}</defs>${inner}`;
export const THROWN = [];
const CAP_Y = { S02a: 270, S04b: 250 };   // Sol r1 FIX 28 + 17: the caption block up to y 250 on these two shots so it clears the cigarette hand + ember and the chimney lift
export function parts(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t); setInk(1);
  // READ: a design-module frame can throw. Draw the nearest frame that works (<= 0.3 s away) but LOG every throw ("THROW ..." in the render log):
  // vl-make.sh fails on any such line.
  let body = null;
  for (const off of [0, -1, 1, -2, 2, -3, 3, -4, 4, -6, 6, -9, 9]) {
    const tt = clamp(t + off / FPS, s.at, s.end - 1e-4);
    try { body = VL.shot(s.id, camU((tt - s.at) / Math.max(1e-6, s.d)), tt, {}, null); break; }
    catch (e) { setInk(1); if (off === 0) { const m = `THROW t=${t.toFixed(2)} shot=${s.id}: ${String(e && e.stack || e).split("\n").slice(0, 3).join(" | ")}`; THROWN.push(m); console.log(m); } }
  }
  if (body == null) throw new Error("no drawable frame near " + t); setInk(1);
  return { pic: frame(body), cap: captions(t, CAP_Y[s.id] ?? 330), shot: s.id };
}
export const draw = (time) => { const p = parts(time); return p.pic + p.cap + "</svg>"; };
export function probe(time) { const s = shotAt(time), ln = lineAtTime(time); let w = null; if (ln) { const u = time - ln.at; for (const q of ln.words) if (u >= q[1]) w = q[0]; } return { t: time, shot: s.id, shotAt: +s.at.toFixed(2), shotEnd: +s.end.toFixed(2), line: ln?.id ?? null, word: w }; }

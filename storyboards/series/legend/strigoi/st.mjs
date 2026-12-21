// Legend: Strigoi, code-drawn ROUGH DRAFT 1 (shot list: SHOTS.md, lines: lines.json, music: SOL-MUSIC.md).
//   node storyboards/series/legend/strigoi/st-render.mjs <out-subs.mp4> <out-nosubs.mp4> [--from s --to s]
// Voice-led like sandman/sm.mjs: each line starts when the previous line's last sound has ended (+ a gap); no voice is cut.
// ST_DEV=1: stand-in timing for takes that are not written yet (per line). No banner, no lettering except the subtitles.
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as ST from "../../../../tools/svg2d/lib/legend-strigoi.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { lerp, clamp, tr, ease, n } = L;

export const W = 1080, H = 1920, FPS = 30;
const VO = "out/legend-strigoi/vo", SYNTH = "out/legend-strigoi/synth", SPEC = JSON.parse(readFileSync("storyboards/series/legend/strigoi/lines.json", "utf8"));
const KEY = /strigoi|grain|millet|bolt|bolted|keyhole|wheat|breathing|counted?|grave|funeral/i;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
// L08.wav is a broken take (silent after 0.1 s): until a good one lands, a synthesised whisper stand-in is used (st-synth.py)
export const voFile = (id) => { if (id === "L08") { try { const { s } = readWav(`${VO}/L08.wav`); let a = 0; for (const v of s) a += (v / 32768) ** 2; if (Math.sqrt(a / s.length) < 0.02 && existsSync(`${SYNTH}/st-l08-placeholder.wav`)) return `${SYNTH}/st-l08-placeholder.wav`; } catch {} } return `${VO}/${id}.wav`; };
export const DEV = process.env.ST_DEV === "1";
// long lines are split into phrases of at most ~36 characters so the subtitle stays at 74 px (two rows of <= 19)
const capText = (ln) => { if (SPEC.captions?.[ln.id]) return SPEC.captions[ln.id]; const ws = ln.text.split(/\s+/), tot = ln.text.length, k = Math.ceil(tot / 36); if (k < 2) return ln.text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) { out.push([]); } out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
export const LINE = Object.fromEntries(SPEC.lines.map(([id, who, text]) => [id, { id, who, text }]));
export const FAKE = [];
for (const ln of Object.values(LINE)) {
  ln.cuts = [];
  if (!existsSync(`${VO}/${ln.id}.words.json`) || !existsSync(voFile(ln.id))) {
    if (!DEV) throw new Error("missing voice " + ln.id);
    FAKE.push(ln.id);
    const ws = ln.text.split(/\s+/), tt = ws.map((w, i) => [w, i * 0.4, i * 0.4 + 0.35]);
    ln.dur = ws.length * 0.4; ln.env = new Array(Math.ceil(ln.dur * FPS)).fill(0.4); ln.words = tt; ln.phrases = phrases(ln.words, ln.text, capText(ln)); ln.len = ln.dur; ln.shift = (t) => t; continue;
  }
  let { sr, s } = readWav(voFile(ln.id));
  // long stretches of REAL silence (< -55 dBFS, >= 0.5 s, strictly between two sounds) are shortened to 0.3 s; no sound is touched
  { const h = Math.round(sr / 100), cuts = []; let st = null, lastLoud = 0, firstLoud = null;
    const db = []; for (let i = 0; i + h <= s.length; i += h) { let a = 0; for (let j = i; j < i + h; j++) a += (s[j] / 32768) ** 2; db.push(10 * Math.log10(a / h + 1e-18)); }
    db.forEach((v, i) => { if (v >= -55) { lastLoud = i; if (firstLoud === null) firstLoud = i; } });
    for (let i = 0; i <= db.length; i++) { const q = i < db.length && db[i] < -55; if (q && st === null) st = i; if (!q && st !== null) { if (i - st >= 50 && st > firstLoud && i - 1 < lastLoud) cuts.push([(st + 15) / 100, (i - 15) / 100]); st = null; } }
    ln.cuts = cuts;
    if (cuts.length) { const keep = []; for (let i = 0; i < s.length; i++) { const t = i / sr; if (!cuts.some(([a, b]) => t >= a && t < b)) keep.push(s[i]); } s = Int16Array.from(keep); } }
  ln.shift = (t) => t - ln.cuts.reduce((a, [c0, c1]) => a + Math.max(0, Math.min(t, c1) - c0), 0);
  ln.dur = s.length / sr;
  const hop = Math.round(sr / FPS), env = []; let last = 0;
  for (let i = 0; i < s.length; i += hop) { let a = 0; for (let j = i; j < Math.min(s.length, i + hop); j++) a += (s[j] / 32768) ** 2; const r = Math.sqrt(a / hop); env.push(r); if (r > 0.004) last = (i + hop) / sr; }
  const mx = Math.max(...env) || 1; ln.env = env.map((v) => clamp((v / mx - 0.08) * 1.6));
  const heard = JSON.parse(readFileSync(`${VO}/${ln.id}.words.json`, "utf8"));
  if (!heard.length) {   // L08: no word timings, the count whisper is one block spread evenly over its loud span
    let a = 0, b = env.length - 1; while (a < env.length && env[a] <= 0.004) a++; while (b > a && env[b] <= 0.004) b--;
    const ws = ln.text.split(/\s+/), t0 = a / FPS, t1 = (b + 1) / FPS, wt = ws.map((w) => w.length + 2), tot = wt.reduce((x, y) => x + y, 0); let acc = 0;
    ln.words = ws.map((w, i) => { const s0 = t0 + (t1 - t0) * acc / tot; acc += wt[i]; return [w, s0, t0 + (t1 - t0) * acc / tot]; });
  } else ln.words = align(ln.text.split(/\s+/), heard.map(([w, a, b]) => [w, ln.shift(a), ln.shift(b)]));
  ln.phrases = phrases(ln.words, ln.text, capText(ln));
  ln.len = Math.max(last, ln.words[ln.words.length - 1][2]);
}
const CAP_DEF = [560, 480, 400, 330, 260, 180, 1480, 1600, 1720];
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
const wordAt = (ln, w, k = 0) => { let xs = ln.words.filter((q) => nw(q[0]) === w); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); const x = xs[k]; if (!x) throw new Error("no word " + w + " in " + ln.id); return x[1]; };
const wordEnd = (ln, w, k = 0) => { let xs = ln.words.filter((q) => nw(q[0]) === w); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); return xs[k][2]; };

// Jonny 30 Nov 15:03: "cut the explanation (L02 + L03) ... and switch faster to the counting scenes"
export const CUT_LINES = new Set(["L02", "L03"]);
export const ORDER = Object.keys(LINE).filter((id) => !CUT_LINES.has(id)).sort();
const LN = (id) => LINE[id], WD = (id, w, k = 0) => LINE[id].at + wordAt(LINE[id], w, k), WE = (id, w, k = 0) => LINE[id].at + wordEnd(LINE[id], w, k);
export const WDt = WD, WEt = WE;
// breath after the previous line's last sound (SHOTS.md: 0.15-0.35 in a scene, 0.4-0.6 on a scene change; the gaps named below win).
// L05 -> L06: 0.5 after the lullaby. L12: the bolt hold (>= 1.2 s on the open bolt). L13: one beat after the line, 2.1 s score silence ends.
// L15 / L18 are placed by the score silences (below): L15's first "one" lands as the 850 ms silence ends; L18 starts 1.12 s after the aborted inhale.
const GAP = { L04: 0.35, L05: 0.25, L06: 0.35, L07: 0.3, L08: 0.3, L09: 0.35, L10: 0.2, L11: 0.2, L12: 0.8, L13: 0.55, L14: 0.25, L15: 0.3, L16: 0.35, L17: 0.35, L18: 0.5, L19: 0.3, L20: 0.25, L21: 0.45, L22: 0.45, L23: 0.25, L24: 0.45, L25: 0.35, L26: 0.6 };   // Jonny 30 Nov 15:04: "the rest ... could still be a bit sped up" (gaps ~0.7x; the score-silence and bolt-hold gaps kept)
export const HOLD = 1.0, INHALE = 0.4;   // the aborted inhale (INHALE s, hard cut) then HOLD s of total silence on the eye
{ let prev = null;
  for (const id of ORDER) {
    const ln = LINE[id]; let at = prev ? prev.end + GAP[id] : 0;
    if (id === "L15") at = Math.max(prev.end + 0.2, WD("L14", "froze") + 0.75 - ln.words[0][1]);               // SILENCE 2: "one" is the first sound as the 850 ms window ends
    if (id === "L18") at = prev.end + 0.1 + INHALE + HOLD + 0.12;                                                // aborted inhale, then 1.0 s on the eye, then L18 (shot starts 0.12 before)
    ln.at = at; ln.end = ln.at + ln.len; prev = ln;
  } }
for (let i = 1; i < ORDER.length; i++) if (LINE[ORDER[i]].at < LINE[ORDER[i - 1]].end) throw new Error("voices overlap at " + ORDER[i]);
// the ending: tambal strike just after "fingernail", the nail clicks once, hard cut 0.3 s later
export const STRIKE = LINE.L26.end + 0.08, CLICK = LINE.L26.end + 0.42;
export const DUR = +(CLICK + 0.3).toFixed(2);
export const TL_LINES = ORDER.map((id) => LINE[id]);
// events shared with the mix
export const INHALE_AT = LINE.L17.end + 0.1;        // Ioana's inhale, cut off at INHALE_AT + INHALE
export const SLAM = () => WD("L23", "slammed") + 0.2;
export const SWING = () => WD("L19", "open") - 0.4; // handle turn; the door swings from here (last drum tap)
export const COFFIN_TAP = () => LINE.L25.end + 0.3;
const tri = (t, c, h) => clamp(1 - Math.abs(t - c) / h);
const RC = ST.ROOM.cam, camL = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k) });
const wrapG = (r, tf) => ({ ...r, svg: `<g transform="${tf}">${r.svg}</g>` });
// the slide into the gap and the brush: shared with the mix (knuckle = first visible knuckle)
const GREY_T = () => SL13().b + 0.05, greyAt = (t) => 0.95 * E((t - GREY_T()) / 1.6);   // F19: one grey spread carried across the 14 -> 15 cut
const SL13 = () => ({ a: LINE.L13.at + 0.4, b: WD("L13", "grey") + 0.3 });
export const KNUCKLE = () => { const s = SL13(); return s.a + 0.3 * (s.b - s.a); };

// ---------------------------------------------------------------- the shots (sheet still N = shots[N-1] in strigoi-sheet.mjs)
const SHOTS = [];
const shot = (id, line, off, fn, capPref) => SHOTS.push({ id, line, off, fn, capPref });
const CAP_TOP = [300, 240, 360, 180, 1500, 1620, 1740];
const CAP_BLUE = [250, 200, 320, 380, 1500, 1620];   // the open blue upper third; falls to the bottom only when a face is there
const E = (v) => ease(clamp(v));
// 1 L01 FRAME 0: the nail presses the grain at 0.4 s
shot("1", "L01", () => 0, (u, x) => ST.threshold(x.t, { push: lerp(0, 0.45, E(u / x.dur)), air: 12 * (1 - E((x.t - 0.26) / 0.14)), walk: 1, head: 1.25 * E((x.t - 0.25) / 0.55) }), CAP_BLUE);   // F1: the nail hangs clear of the grain, presses at 0.40 s; F3: caption pinned in the blue
// Jonny 30 Nov 15:03: one image held max 2.5 s in the opening. L01 is covered by three framings:
// 1 (frame 0, the threshold) -> 3 the macro: she counts grain by grain on "The dead who come home" -> 2 the family asleep in the dark front room on "feed on their own family"
export const MACRO_AT = () => WD("L01", "the") - 0.15, FACE_AT = () => WD("L01", "feed") - 0.15;
shot("3", "L01", () => MACRO_AT(), (u, x) => ST.threshold(x.t, { macro: 0.4 * E(u / 1.0), roll: u }));   // F5: grains roll in one by one, the nail lifts between them
shot("2", "L01", () => FACE_AT(), (u, x) => ST.frontRoom(x.t, { cam: camL({ x: 930, y: RC.wide.y - 40, z: 0.66 }, { x: 960, y: RC.wide.y - 40, z: 0.7 }, E(u / x.dur)), ioana: "bed", ioanaBed: { expr: "sleep" }, bunicu: {} }));   // "their own family": the sleeping house, a new angle
// 4 L04 the warm memory room, slow push to the bench, candle flicker (t)
shot("4", "L04", () => LN("L04").at - 0.12, (u, x) => ST.frontRoom(x.t, { cam: camL(RC.bench, { x: RC.bench.x + 20, y: RC.bench.y, z: 1.14 }, E(u / x.dur)), memory: 1, ioana: "bed", ioanaBed: { expr: "relief" }, bunica: { x: 730, dir: -1, reach: [-40, -74], count: 1, look: -0.6, lookY: 0.5 } }));
// 4a (30 Nov): on "buried", close on Ioana asleep on the pillow, the warm memory light
shot("4a", "L04", () => WD("L04", "buried") - 0.12, (u, x) => ST.frontRoom(x.t, { cam: camL({ x: 330, y: 1150, z: 2.3 }, { x: 340, y: 1150, z: 2.45 }, E(u / x.dur)), memory: 1, ioana: "bed", ioanaBed: { expr: "relief" }, bunica: { x: 730, dir: -1, reach: [-40, -74], count: 1, look: -0.6, lookY: 0.5 } }));
// 4b (30 Nov, max hold 2.5 s in the opening): a closer angle on Grandma counting at the bed from "Every night"
shot("4b", "L04", () => WD("L04", "every") - 0.12, (u, x) => ST.frontRoom(x.t, { cam: camL({ x: 470, y: 1110, z: 1.7 }, { x: 480, y: 1110, z: 1.8 }, E(u / x.dur)), memory: 1, ioana: "bed", ioanaBed: { expr: "relief" }, bunica: { x: 730, dir: -1, reach: [-40, -74], count: 1, look: -0.6, lookY: 0.5 } }));
// 5 L05 Grandma's hand on the blanket (face-close family: caption at the top)
shot("5", "L05", () => LN("L05").at - 0.12, (u, x) => ST.memoryHand(x.t, { push: 0.1 * E(u / x.dur), pat: Math.max(...["one", "two", "three"].map((w) => tri(x.t, WD("L05", w) + 0.12, 0.3))) }), [180, 150, 240, 300, 1500, 1620, 1740]);   // F6 headroom, F7 the hand eases down on each number
// 6 L06 the bowl at the empty chair; it touches wood at the start
shot("6", "L06", () => LN("L06").at - 0.12, (u, x) => ST.bowlClose(x.t, { push: E(u / x.dur) * 0.6, set: 1.4 * clamp(u / 1.9) }));   // F8: lowered in Ioana's hands, shadow locks on contact, hands leave
// 7 L07 the porch, push toward the sack hole on "run out"
shot("7", "L07", () => LN("L07").at - 0.12, (u, x) => ST.porch(x.t, { push: 0.7 * E((x.t - LN("L07").at) / (WD("L07", "run") + 0.4 - LN("L07").at)) }));
// 8 L08 the leaking sack in the dark (still 07 at night), then Ioana's eyes open at the end of the whisper (8b)
shot("8", "L08", () => LN("L08").at - 0.1, (u, x) => ST.porch(x.t, { night: lerp(0.42, 0.95, E(u / 0.6)), spill: E(u / 0.7), push: lerp(0.7, 1, E(u / 0.5)), down: E((u - 0.1) / (x.dur - 0.1)) }), [1700, 1620]);   // R2 FIX2: the tilt takes both heads out of the top, so the caption rides low on the dark boards   // F10: starts on shot 7's last transform, darkens in place
const L08CUT = () => LN("L08").end - 0.65;
shot("8b", "L08", () => L08CUT(), (u, x) => ST.ioanaClose(x.t, { mode: "wake", eyes: E(u / 0.45), push: E(u / x.dur) }), CAP_TOP);
// 9 L09 front room wide -> Grandpa asleep by the door, bare ankle in the light (cut on "Grandpa")
shot("9", "L09", () => LN("L09").at - 0.05, (u, x) => ST.frontRoom(x.t, { cam: camL(RC.wide, { x: RC.wide.x + 120, y: RC.wide.y, z: 0.86 }, E(u / x.dur)), ioana: "bed", ioanaBed: { expr: "awake" }, bunicu: {} }));
shot("9b", "L09", () => WD("L09", "grandpa") - 0.05, (u, x) => ST.frontRoom(x.t, { cam: camL(RC.chair, { x: RC.chair.x, y: RC.chair.y + 20, z: 1.5 }, E(u / x.dur)), bunicu: {} }));
// 10 L10 Ioana at the keyhole from behind, push
shot("10", "L10", () => LN("L10").at - 0.05, (u, x) => ST.doorClose(x.t, { ioana: "peek", scratches: 1, push: E(u / x.dur) }));
// 11 L10 end -> L11 keyhole POV, Grandma's back counting
shot("11", "L10", () => LN("L10").end - 0.4, (u, x) => ST.keyholePOV(x.t, { push: E(u / x.dur), u }));
// 12 L11 "sweetheart": Ioana slides the bolt OPEN (her mistake, hold >= 1.2 s)
shot("12", "L11", () => WD("L11", "sweetheart") - 0.6, (u, x) => ST.doorClose(x.t, { ioana: "bolt", bolt: E((x.t - WD("L11", "sweetheart") + 0.5) / 0.35) }), [170, 230]);   // F15: the pull starts in late L11, the open bolt holds >= 1.2 s, caption above the hardware
// 13 L12 the nail lifts off the last grain
shot("13", "L12", () => LN("L12").at - 0.12, (u, x) => ST.threshold(x.t, { lift: E((x.t - LN("L12").at - 0.4) / 1.0), push: 0.5, last: 1 }), CAP_BLUE);
// 14 L13 fingers slide under the door, brush the ankle, the skin greys from the touch
shot("14", "L13", () => LN("L13").at - 0.12, (u, x) => { const s = SL13(), tb = s.b + 0.05; return ST.underDoor(x.t, { slide: E((x.t - s.a) / (s.b - s.a)), brush: x.t >= tb ? 1 : 0, reach: E((x.t - tb + 0.3) / 0.35), grey: greyAt(x.t), reveal: E((x.t - s.a) / (s.b - s.a)) }); });   // F18: the fingertips arc onto the ankle   // F17: tips, palm, forearm through a mask
// 15 L14 + L15 the pinch: hand frozen, counting; one grain tapped per number
shot("15", "L14", () => LN("L14").at - 0.12, (u, x) => { const tb = SL13().b + 0.05; return ST.underDoor(x.t, { slide: 1, brush: 1, reach: E((x.t - tb + 0.3) / 0.35) * (1 - E((x.t - WD("L14", "pinch") - 0.37) / 0.3)), grey: greyAt(x.t), pu: E((x.t - WD("L14", "pinch") - 0.05) / 0.4), pinch: x.t >= WD("L14", "pinch") + 0.05 ? 1 : 0, freeze: x.t >= WD("L14", "froze") ? 1 : 0, count: ["one", "two", "three"].reduce((a, w) => a + clamp((x.t - WD("L15", w)) / 0.15), 0), pulse: Math.max(...["one", "two", "three"].map((w) => tri(x.t, WD("L15", w) + 0.12, 0.12))), reveal: 1 - E((x.t - (x.s.end - 0.7)) / 0.55) }); });   // F18 peel away before the pinch; F21 three taps, then the wrist slips back under the sill
// 16 L16-L17 THE EYE (send moment): very slow push, one blink at the end of L16; the same still continues through "I can hear you"
const S16 = () => LN("L16").at - 0.12;
const EYE = (x, o = {}) => ST.eyeKeyhole(x.t, { push: Math.min(1, ((x.t - S16()) / 9)), blink: tri(x.t, LN("L16").end - 0.1, 0.16), ...o });
shot("16", "L16", () => S16(), (u, x) => EYE(x), CAP_TOP);
// 17 Ioana breath-held at "breathing"; her inhale is cut off; BACK to the eye for 1.0 s of total silence
shot("17b", "L17", () => WD("L17", "breathing") - 0.02, (u, x) => ST.ioanaClose(x.t, { mode: "breath", inh: E(u / 0.3), up: E((u - 0.18) / 0.22), push: E(u / x.dur) }), CAP_TOP);   // F22: hands come up on "breathing", then snap still
shot("17c", "L17", () => INHALE_AT + INHALE - 0.1, (u, x) => EYE(x), CAP_TOP);
// 18 L18 the sack squeezed flat, Grandpa greys, the latch rattles
shot("18", "L18", () => LN("L18").at - 0.12, (u, x) => ST.sackClose(x.t, { rattle: 1, squash: E((x.t - WD("L18", "empty")) / 0.4), grey: lerp(0.85, 1, E((x.t - WD("L18", "gone")) / 0.5)), push: 0.4 * E(u / x.dur) }));   // F23: the grey carries forward
// 19 L19 the bolt open, the door swings in
shot("19", "L19", () => LN("L19").at - 0.12, (u, x) => { const sw = SWING(); return ST.frontRoom(x.t, { cam: "door", pinch: 1, bunicu: { pale: 1 }, door: E((x.t - sw - 0.3) / 1.0), bolt: 1, handle: E((x.t - sw) / 0.3), fg: ST.ioanaBack(1560, 1990, 6.6, { night: 0.8, t: x.t, drop: E((x.t - LN("L19").at + 0.05) / 0.5), lift: E((x.t - (x.s.end - 1.2)) / 1.0) }).svg }); });
// 20 L20 the grey hand grips Ioana's wrist in the open doorway
shot("20", "L20", () => LN("L20").at - 0.12, (u, x) => ST.doorway(x.t, { push: 0.3 * E(u / x.dur), enter: E(u / 0.5), pull: 0.85 * E((u - 0.4) / 0.7) + 0.15 * E((u - 1.6) / 0.6) }));   // F29
// 21 L21 the bowl flung, grains in the air (slowed)
shot("21", "L21", () => LN("L21").at - 0.12, (u, x) => ST.doorway(x.t, { throw: E((x.t - WD("L21", "threw") + 0.1) / 1.5), push: 0.3 * E(u / x.dur), pull: 1 }));
// 22 L22 on her knees at the sill, clawing at the grains
shot("22", "L22", () => LN("L22").at - 0.12, (u, x) => ST.clawing(x.t, { push: 0.12 * E(u / x.dur), settle: E(u / 1.2), crouch: E((u - 0.3) / 1.1) }));   // F35: a smaller push, the hands stay in frame
// 23 L23 slam (0.15 s shake) + bolt
shot("23", "L23", () => LN("L23").at - 0.12, (u, x) => { const ts = SLAM(), ph = (x.t - ts) / 0.15, sh = ph >= 0 && ph < 1 ? (1 - ph) * 18 : 0; return wrapG(ST.doorClose(x.t, { cx: 620, ioana: "bolt", grandma: 1, open: 1 - E((x.t - ts + 0.3) / 0.3), palm: E((x.t - ts - 0.05) / 0.45), bolt: 1 - E((x.t - WD("L23", "bolted")) / 0.25), scratches: 1 }), `translate(${(sh * Math.sin(x.t * 120)).toFixed(1)},${(sh * 0.6 * Math.cos(x.t * 140)).toFixed(1)})`); }, [190, 150, 250]);   // F37: caption above the bolt
// 24 L24 dawn: the nail scrapes backward under the bolted door -> Grandpa breathing (cut on "Grandpa")
shot("24", "L24", () => LN("L24").at - 0.12, (u, x) => ST.underDoor(x.t, { dawn: lerp(0.7, 1, E(u / x.dur)), grey: 0.95, retreat: E((x.t - WD("L24", "counting")) / (x.s.end - 0.12 - WD("L24", "counting"))) }));   // F40: his foot stays grey
shot("24b", "L24", () => WD("L24", "grandpa") - 0.05, (u, x) => ST.frontRoom(x.t, { cam: "wide", dawn: lerp(0.7, 1, E(u / x.dur)), floorGrains: 1, bowl: 0, bunicu: { pale: lerp(0.9, 0, E((x.t - WE("L24", "breath")) / 0.45)), breath: tri(x.t, WD("L24", "breath") + 0.1, 0.35), rise: tri(x.t, WD("L24", "breath") + 0.12, 0.34) }, ioana: { pose: "stand", dir: -1, expr: "relief", x: 1300 } }));
// 25 L25 graveyard wide push -> the spade lifts the lid (cut on "grave")
shot("25", "L25", () => LN("L25").at - 0.12, (u, x) => ST.graveyard(x.t, { push: E(u / x.dur) }), [140, 200, 260]);   // F42: caption high in the sky
shot("25b", "L25", () => WD("L25", "grave") - 0.05, (u, x) => ST.graveyard(x.t, { view: "lid", lift: 1.7 * E(u / (x.dur - 0.05)), push: E(u / x.dur) * 0.5 }));
// 26 L26 hands turn her face down (cut on "face down") -> the last shot: the nail + wheat + the split kernel (on "wheat")
shot("26", "L26", () => LN("L26").at - 0.12, (u, x) => ST.coffinTurn(x.t, { turn: E((x.t - WD("L26", "turned")) / 0.9), push: 0.65 * E(u / x.dur) }), [110, 160, 220, 1650, 1750, 1830]);   // F44
shot("26b", "L26", () => WD("L26", "face") - 0.05, (u, x) => ST.coffinTurn(x.t, { turn: E((x.t - WD("L26", "turned")) / 0.9), push: 0.65 + 0.1 * E(u / x.dur) }), [110, 160, 220]);   // F45: same scale as shot 26, rolls through the turn
shot("27", "L26", () => WD("L26", "wheat") - 0.05, (u, x) => ST.coffinHand(x.t, { push: E(u / (x.dur - 0.5)), twitch: tri(x.t, CLICK, 0.07) }));

// ---------------------------------------------------------------- timeline
for (const s of SHOTS) { const ln = LINE[s.line]; s.at = Math.max(0, s.off()); if (s.at < ln.at - 0.12) s.at = ln.at - 0.12; }
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; });
for (const s of SHOTS) if (s.end - s.at < 0.2) throw new Error("shot too short " + s.id + " " + s.at.toFixed(2) + "-" + s.end.toFixed(2));
export const TIMELINE = SHOTS;
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3);
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };
const shotAt = (time) => { let s = SHOTS[0]; for (const q of SHOTS) if (time >= q.at) s = q; return s; };

// ---------------------------------------------------------------- captions: upper third at the captions.mjs defaults, moved only when a face sits there
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
function capBox(ph, y) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length;
  let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const rows = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...rows.map(len)), fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = rows.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
const hit = (b, f) => { const dx = Math.max(b.x0 - f.x, 0, f.x - b.x1), dy = Math.max(b.y0 - f.y, 0, f.y - b.y1); return dx * dx + dy * dy < (f.r + 14) ** 2; };
const facesAt = (t) => render(t).faces;
const CAPCACHE = new Map();
function capY(ln, pi, ph, time) {
  const s = shotAt(time), key = ln.id + ":" + pi + ":" + s.id;
  if (CAPCACHE.has(key)) return CAPCACHE.get(key);
  const t0 = Math.max(s.at, ln.at + ph.at), t1 = Math.min(s.end, pi + 1 < ln.phrases.length ? ln.at + ln.phrases[pi + 1].at : ln.end + 0.3);
  const ts = []; for (let t = t0 + 0.02; t < t1; t += 0.3) ts.push(t); ts.push(Math.max(t0, t1 - 0.03));
  const fs = ts.map((t) => facesAt(Math.min(t, DUR - 0.01))).flat();
  let best = null, bs = 1e9;
  for (const y of s.capPref || CAP_DEF) { const b = capBox(ph, y); const bad = fs.filter((f) => hit(b, f)).length; if (!bad) { best = y; break; } if (bad < bs) { bs = bad; best = y; } }
  CAPCACHE.set(key, best); return best;
}
const phraseAt = (ln, u) => { let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i; return pi; };
// a caption never survives into a shot that began after its line ended
const capVisible = (ln, time) => { const s = shotAt(time); return !(s.at >= ln.end - 1e-6 && time >= s.at); };
function captions(t) {
  const ln = lineAtTime(t); if (!ln || !capVisible(ln, t)) return "";
  const u = t - ln.at, pi = phraseAt(ln, u); if (pi < 0) return "";
  return captionSvg(ln.phrases, u, { ...OPT, y: capY(ln, pi, ln.phrases[pi], t) });
}
export const SUBS = { on: true };
function render(time) {
  L.resetIds(); ST.resetIds();
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6), ln = lineAtTime(t) || LINE[s.line];
  const r = s.fn(t - s.at, { ln, lu: t - ln.at, t, s, dur: s.end - s.at });
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${ST.defs()}${r.svg}${ST.vignette(0.8)}${ST.grade()}`, faces: r.faces || [], shot: s.id };
}
export function parts(time) { const r = render(time); return { pic: r.svg, cap: captions(time), shot: r.shot, faces: r.faces }; }
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));
export function probe(time) {
  const p = parts(time), ln = lineAtTime(time);
  let caption = null, captionLine = null;
  if (SUBS.on && ln && p.cap) {
    const pi = phraseAt(ln, time - ln.at);
    if (pi >= 0) { const b = capBox(ln.phrases[pi], capY(ln, pi, ln.phrases[pi], time)); caption = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }; captionLine = ln.id; }
  }
  return { shot: p.shot, faces: p.faces.map((f, i) => ({ id: "f" + i, x: f.x, y: f.y, r: f.r })), props: [], caption, captionLine };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

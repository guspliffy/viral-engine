// SomeOnesCrime ep 3, The closet woman, ROUGH DRAFT 1. Full-episode board: timeline from the voice files, 23 shots (SHOTS.md),
// word-by-word captions in the upper third. Built exactly like The Watcher (wa.mjs): LINE/GAP timeline, glide()/camAB cameras that
// never stop, parts(t) -> {pic, cap}, TIMELINE, DUR. Renderer: cl-render.mjs, mix: cl-mix.mjs, one command: cl-make.sh.
// Builder only: framings, actions and cues come from SHOTS.md; where it was unclear the simplest reading is marked "READ:".
// The picture itself comes from tools/svg2d/lib/crime-closet.mjs (CL.shot(id, u, t, over, which)); this file only times it.
import { readFileSync, existsSync } from "node:fs";
import { DEPTH_DEFS, n, lerp, clamp, setInk, g } from "../../../../tools/svg2d/lib/oldcel.mjs";
import * as CL from "../../../../tools/svg2d/lib/crime-closet.mjs";
import { proj } from "../../../../tools/svg2d/lib/oldcel3d.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
export const W = 1080, H = 1920, FPS = 30;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const VO = "out/cl-voice", SPEC = JSON.parse(readFileSync("storyboards/series/crime/closet/lines.json", "utf8"));
const KEY = /alone|camera|stranger|year|missing|lower|buzzes|walking|police|locked|shut|inside|empty|looks|slides|open|curled|nowhere|home|unlocked|already/i;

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
  ln.len = has ? wavDur(`${VO}/${ln.id}.wav`) : ws.length / 2.9;
  if (hw) { const heard = JSON.parse(readFileSync(`${VO}/${ln.id}.words.json`, "utf8")); ln.words = align(ws, heard); ln.len = Math.min(ln.len, heard[heard.length - 1][2] + 0.2); }   // trailing silence of a take overlaps the next line (no audio is cut)
  else ln.words = ws.map((w, i) => [w, i * ln.len / ws.length, (i + 0.9) * ln.len / ws.length]);
  ln.phrases = phrases(ln.words, ln.text, autoCap(ln.text));
}
const GAP = Object.fromEntries(ORDER.map((id) => [id, 0.25]));
GAP.L02 = 0.05;                       // hook (L01+L02) done fast: the last word of L02 ends ~6.8 s
GAP.L09 = 0.6;                        // READ: a quiet office beat BEFORE the buzz (build before the event, swipe review)
GAP.L17 = 0.5;                        // 0.5 s silence before "He slides it open."
GAP.L18 = 0.75;                       // READ: the eyes hold, the hard sting rings ~0.8 s, then 0.5 s silence (music map) before "There she was."
GAP.L23 = 0.4;                        // 0.4 s silence before the last line
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.at + prev.len + GAP[id] : 0.05; ln.end = ln.at + ln.len; prev = ln; } }
export const LINES_AT = Object.fromEntries(ORDER.map((id) => [id, +LINE[id].at.toFixed(3)]));
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
// absolute time of the word matching re in line id (k-th match), start or end; falls back to 50 % of the line
export const wordT = (id, re, k = 0, end = false) => { const ln = LINE[id], xs = ln.words.filter((q) => re.test(nw(q[0]))); const x = xs[k] || xs[0]; return ln.at + (x ? x[end ? 2 : 1] : ln.len * 0.5); };
export const DUR = +(LINE.L23.at + LINE.L23.words[LINE.L23.words.length - 1][2] + 0.15).toFixed(2);   // S23: hard cut to black 0.15 s after the last word of L23

// ---------------------------------------------------------------- tools
const ease = (a) => { a = clamp(a); return a * a * (3 - 2 * a); };
const glide = (a) => { a = clamp(a); return lerp(a, a * a * (3 - 2 * a), 0.6); };   // smoothstep blended with linear: eased, never stops dead
const ramp = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a));
const PI = Math.PI;

// ---------------------------------------------------------------- framings: a new framing every 2-4 s inside one shot
// A shot longer than 4 s is cut into n framings of the SAME set: the camera path (preset from -> to) runs on continuously,
// the lens punches in at each cut (a different zoom + pivot). From L13 on the zoom only grows (push-ins only, never a pull back).
// Inside every framing the lens drifts in slowly, so the last 0.3 s of every shot is still moving.
const PIV = [[540, 1000], [470, 1060], [620, 1000], [540, 1120]];
function framing(c, o = {}) {
  const d = c.d, n_ = o.cuts ? o.cuts.length + 1 : d > 4.05 ? Math.ceil(d / 4) : 1, rel = c.t - c.at;
  const B = [0, ...(o.cuts || Array.from({ length: n_ - 1 }, (_, i) => d * (i + 1) / n_)), d];
  let i = 0; for (let k = 0; k < n_; k++) if (rel >= B[k]) i = k;
  const q = clamp((rel - B[i]) / Math.max(1e-6, B[i + 1] - B[i])), u0 = i / n_, u1 = (i + 1) / n_;
  const mono = c.at >= LINE.L13.at - 0.3;                                    // from L13 on: push-ins only
  const zs = o.zoom || (mono ? [1, 1.15, 1.3, 1.45] : [1, 1.2, 1.07, 1.24]), z = (zs[i] ?? 1.3) * (1 + (o.drift ?? 0.05) * glide(q));
  return { i, n: n_, q, uu: lerp(u0, u1, o.linear ? q : glide(q)), z, piv: o.piv || PIV[i % PIV.length] };
}
const zoomed = (svg, fr) => (fr.z > 1.0005 ? g(svg, { x: fr.piv[0], y: fr.piv[1], sx: fr.z, sy: fr.z, px: fr.piv[0], py: fr.piv[1] }) : svg);
// standard shot: over(c, fr) -> option overrides for CL.shot(id, uu, t, over, which)
const STD = (id, over = () => ({}), o = {}) => (c) => { const fr = framing(c, o); return zoomed(CL.shot(id, fr.uu, c.t, over(c, fr) || {}, o.which || null), fr); };

// ---------------------------------------------------------------- shots. fn(c) -> svg body (c.t abs, c.u since shot, c.d shot length, c.at/c.end abs)
const SHOTS = [];
const shot = (id, first, fn, o = {}) => SHOTS.push({ id, first, fn, ...o });
const T0 = (c) => c.t - c.at;                                       // seconds since the shot started

// S1 FRAME 0 (L01): the phone in his hand, the feed; at 0.4 s the figure turns her head toward the camera; slow push into the screen
shot("S01", "L01", STD("S01", (c) => ({ feed: { turn: ramp(c.t, 0.4, 0.9) } })), { start: () => 0 });
// S2 (L02): the push continues INTO the screen until the grainy feed fills the frame; she walks toward the dark doorway (the closet gap far behind)
// READ: the preset's "then: feed" is not used: switching from the cropped phone screen to the full feed would be a pull-back, so the shot stays on phoneShot to push = 1
shot("S02", "L02", STD("S02", (c) => ({ feed: { walk: 0.04 + 0.86 * clamp(T0(c) / c.d), turn: 1 } })), { start: () => LINE.L02.at - 0.1 });
// S3a (L03 start .. "2008.", CALM, opens on the person): close moving framing on the man at his front door in morning light, camera 1.4 m from the door,
// a slow glide along the wall; he slides the door shut, locks it, rattles it twice. READ: the cat cameo is dropped (the block wall is behind this camera).
const K3A = [[0.5, 1.3, -1.45], [1.9, 1.3, -1.45]], T3A = [[0.8, 1.15, 0], [1.6, 1.15, 0]];
shot("S03a", "L03", (c) => {
  const fr = framing(c, { cuts: [], drift: 0.04 }), tt = T0(c), q = fr.uu, mv = ease(ramp(tt, 0.3, 1.5)), rat = ramp(tt, 3.5, 3.6) * (1 - ramp(tt, 3.75, 3.85)) + ramp(tt, 4.1, 4.2) * (1 - ramp(tt, 4.35, 4.45));
  // polish: the lens follows him (he was cut by the right edge): the target stays on him, the camera glides with him, wider lens
  const mx = lerp(1.0, 1.85, mv), K = CL.mkCam([mx - 0.55 + 0.25 * q, 1.3, -1.6], [mx - 0.12 + 0.1 * q, 1.12, 0], 620);
  return zoomed(CL.street3c(K, c.t, { mode: "day", frontOpen: tt < 1.5 ? 1 - ease(ramp(tt, 0.4, 1.3)) : 0.07 * rat, man: { pos: [mx, 0.15, lerp(-0.3, -0.55, mv)], side: true, keys: true, walk: mv > 0 && mv < 1 ? (tt * 1.1) % 1 || 0.01 : 0 } }), fr);
}, { start: () => LINE.L03.at - 0.15 });
// S3b ("He's fifty-seven" .. end of L03): inside the dim tatami room in the morning, lamps off, the closet gap as in S23; a slow push toward the top door and its dark gap
shot("S03b", "L03", (c) => {
  const fr = framing(c, { drift: 0.04 }), A = CL.CAMS.S23.from, B = CL.CAMS.S23.to, e = fr.uu, L = (a, b2) => [lerp(a[0], b2[0], e), lerp(a[1], b2[1], e), lerp(a[2], b2[2], e)];
  const K = CL.mkCam(L(A.C, B.C), L(A.T, B.T), lerp(A.f3, B.f3, e));
  return zoomed(CL.houseIn(K, c.t, { mode: "day", dim: true, lampsOn: [], gap: 0.02, gapCheat: 0.08, gapLight: { k: 0.9, R: 1.0, col: "#f2c27a", at: [-2.2, 0.9, 8.0] } }), fr);
}, { start: () => wordT("L03", /^he's$/, 0) - 0.1 });
// S4 (L04, CALM + one small wrong thing): glide from the genkan into the kitchen, he opens the fridge: gaps on the shelves (preset)
shot("S04", "L04", STD("S04"), { start: () => LINE.L04.at - 0.15 });
// S5 (L05, CALM): lateral glide: wallet on the table untouched, the TV, his watch by the sink: nothing taken
shot("S05", "L05", STD("S05"), { start: () => LINE.L05.at - 0.15 });
// S6 (L06): fridge door close, push on the juice bottle; his hand draws the pen line; match cut on "Next evening": the level is a finger lower
{ const cutAt = () => wordT("L06", /^next$/, 0) - 0.1;
  shot("S06", "L06", (c) => {
    const cut = cutAt(), second = c.t >= cut, fr = { z: 1 + 0.05 * ((c.t - c.at) / c.d), piv: second ? PIV[1] : PIV[0] }, push = glide((c.t - c.at) / c.d) * 0.85;   // one continuous push across both halves; the second half punches in (match cut)
    const level = second ? 0.72 - 0.1 * ease(ramp(c.t, wordT("L06", /^it's$/, 0) - 0.15, wordT("L06", /^lower$/, 0, true))) : 0.72;
    return zoomed(CL.fridgeDoor(c.t, { push, draw: second ? 1 : ramp(c.t, LINE.L06.at + 0.25, LINE.L06.at + 1.3), level, line: 0.72, evening: second }), { ...fr, z: fr.z * (second ? 1.18 : 1) });
  }, { start: () => LINE.L06.at - 0.15 }); }
// S7 (L08 first half, 'After months'): slow orbit round the table; light changes evening to evening (grade shifts); a second cup upside down in the drying rack
shot("S07", "L08", STD("S07", (c, fr) => ({ cup2: true, grade: lerp(0.18, 0.46, ease(T0(c) / c.d)) })), { start: () => LINE.L08.at - 0.15 });
// S8 (L08 second half): push from behind him as he sets the small camera on the shelf; its red dot lights; behind him through the doorway the closet gap (plant)
shot("S08", "L08", STD("S08", (c) => ({ cam: T0(c) < 1.0 ? 1 : 2, gap: 0.02 })), { start: () => wordT("L08", /^hides$/, 0) - 0.1 });
// S9 (L09, CALM -> startle): low glide along the desks to his desk; the phone buzzes + lights on "buzzes"
shot("S09", "L09", STD("S09", (c) => ({ buzz: ramp(c.t, wordT("L09", /^buzzes$/, 0) - 0.02, wordT("L09", /^buzzes$/, 0) + 0.05) })), { start: () => LINE.L09.at - 0.55 });
// S10 (L10): push into the phone screen: the grainy feed, a thin figure walking through his kitchen, back to us, held frames
shot("S10", "L10", STD("S10"), { start: () => LINE.L10.at - 0.15 });
// S11 (L11) a: push on his face lit by the screen, glasses; b: whip-glide along the street, the police car pulls up at his gate
shot("S11", "L11", STD("S11"), { start: () => LINE.L11.at - 0.15 });
shot("S11b", "L11", STD("S11", (c, fr) => ({ car: { pos: [lerp(-13, 1.0, ease(fr.uu * 1.6)), 0, -4.9], yaw: 0, lights: true } }), { which: "b" }), { start: () => wordT("L11", /^a$/, 0) - 0.15 });
// S12 (L12): low tracking along the front wall past the windows; the white-gloved hand tries the sliding door: locked; another checks each window (preset officers)
shot("S12", "L12", STD("S12"), { start: () => LINE.L12.at - 0.15 });
// S13 (L13, THE TURN): push through the opened door into the dim hallway; at the far end the tatami room door slides by itself a few cm, closing (live sign)
shot("S13", "L13", STD("S13", (c) => ({ hallDoor: lerp(0.14, 0.02, ease(ramp(T0(c), 1.0, 3.2))) })), { start: () => LINE.L13.at - 0.15 });
// S14 (L14): push-ins only, torches sweeping; false relief on "empty": a torch beam slides across the tatami and stops
// READ: one preset (the tatami room, low); the rooms of the brief (under the table, bathroom, behind a sliding door) are not separate presets, so the sweep + the punch-ins carry the beat
// polish: three real search framings (the bathroom, under the low table, behind the hall's sliding door), then the tatami sweep that
// stops on "empty". Each framing is its own short push-in (zoom only grows), torches sweeping.
const S14F = [
  { C: [[1.68, 1.45, 2.2], [1.8, 1.4, 2.3]], T: [2.75, 0.45, 3.1], f3: 640, o: { mode: "evening", lampsOn: [], bathDoor: 1, room: "bath" }, tc: (k) => ({ pos: [1.7, 1.45, 2.1], at: [2.5 + 0.3 * k, 0.3, 2.6 + 0.6 * (k * 0.5 + 0.5)] }) },
  { C: [[1.3, 0.38, 5.75], [1.0, 0.37, 5.95]], T: [-0.8, 0.2, 6.95], f3: 1050, o: { mode: "evening", lampsOn: [], gap: 0.02, room: "tatami" }, tc: (k) => ({ pos: [0.6, 0.55, 6.0], at: [-0.9 + 0.35 * k, 0.05, 6.95] }) },
  { C: [[1.0, 1.4, 3.3], [1.0, 1.35, 3.75]], T: [0.75, 1.0, 6.2], f3: 680, o: { mode: "evening", lampsOn: [], hallDoor: 0.5, deep: true, room: "hall" }, tc: (k) => ({ pos: [1.25, 1.4, 3.6], at: [0.4 + 0.5 * k, 0.6, 6.6] }) },
];
shot("S14", "L14", (c) => {
  const e = wordT("L14", /^empty$/, 0), sweepAt = e - 0.9, tt = c.t - c.at;
  if (c.t < sweepAt) { const seg = (sweepAt - c.at) / 3, i = Math.min(2, Math.floor(tt / seg)), q = clamp((tt - i * seg) / seg), F = S14F[i], k = Math.sin(tt * 4.1 + i);
    const K = CL.mkCam([lerp(F.C[0][0], F.C[1][0], glide(q)), lerp(F.C[0][1], F.C[1][1], glide(q)), lerp(F.C[0][2], F.C[1][2], glide(q))], F.T, F.f3 * (1 + 0.06 * q));
    return CL.houseIn(K, c.t, { ...F.o, torches: [F.tc(k)] }); }
  const q = clamp((c.t - sweepAt) / (c.end - sweepAt)), sw = c.t < e ? Math.sin((c.t - c.at) * 2.3) : 0, stop = ease(ramp(c.t, e - 0.6, e));
  return zoomed(CL.shot("S14", 0.4 + 0.6 * glide(q), c.t, { mode: "evening", lampsOn: [], torches: [{ pos: [0.9, 1.3, 5.2], at: [lerp(-1.9 + 1.3 * sw, -0.9, stop), 0.0, lerp(7.2, 7.6, stop)] }] }), { z: 1 + 0.05 * q, piv: [540, 1100] });
}, { start: () => LINE.L14.at - 0.15 });
// S15 (L15): push on an officer from below as his face tilts up; his torch beam rises up the fusuma
shot("S15", "L15", STD("S15", (c) => { const e = ease(T0(c) / c.d); return { officers: [{ pos: [-1.3, 0, 7.85], torch: 1, arms: ["down", "lampUp"], look: [0.2, lerp(-0.9, 0.8, e)], lit: "#dfe6ff" }], torches: [{ pos: [-1.0, 1.6, 7.7], at: [-2.2, lerp(0.0, 1.7, e), 8.6] }] }; }), { start: () => LINE.L15.at - 0.15 });
// S16 (L16): slow crane up along the fusuma to the top tier: the top door, the finger-wide dark gap (preset torch + officer)
// READ: the man in the room doorway is BEHIND the lens in this camera (the doorway is the z 5.0 wall, the lens looks toward z 8.6): not drawn here, he comes in S18 b
// polish: the punch-ins pivot on the gap (it reads at phone size); then a short reverse from the closet: the officer's torch in front,
// the man come home standing in the lit hall doorway behind them (lesson 4: the threat reaches him)
const gapPiv = (id, u) => { const K = CL.shotCam(id, u), p = proj(K, [-2.85, 1.33, 8.6]); return [clamp(p[0], 200, 880), clamp(p[1], 500, 1400)]; };
const REV16 = 0.62;   // the closet crane takes the first 62 %
shot("S16", "L16", (c) => {
  const tt = c.t - c.at, q = tt / c.d;
  if (q < REV16) { const u = glide(q / REV16), fr = { z: 1 + 0.35 * ease(q / REV16), piv: gapPiv("S16", u) }; return zoomed(CL.shot("S16", u, c.t), fr); }
  const r = (q - REV16) / (1 - REV16), K = CL.mkCam([-1.85, 1.2, 8.25], [lerp(0.95, 1.0, r), 1.0, 5.0], lerp(800, 1000, glide(r)));
  return CL.houseIn(K, c.t, { mode: "evening", lampsOn: ["hall"], hallDoor: 0.62, gap: 0.02, gapCheat: 0.08, room: "tatami", officers: [{ pos: [-0.5, 0, 7.95], torch: 1, arms: ["down", "down"], look: [-0.5, 0.2] }], man: { pos: [1.0, 0, 4.75], arms: ["down", "down"], look: [-0.4, 0], brow: 0.8 }, torches: [{ pos: [-1.2, 1.4, 7.5], at: [-2.6, 1.3, 8.58] }] });
}, { start: () => LINE.L16.at - 0.15 });
// S17 (L17, THE MOMENT): extreme close, push into the gap as the door slides open slowly: darkness, a breath; then two eyes in the dark on "open"
const EYES = () => wordT("L17", /^open$/, 0, true) - 0.2;           // the eyes appear (+ the hard sting in the mix)
shot("S17", "L17", STD("S17", (c) => ({ open: lerp(0.05, 0.6, ease(ramp(c.t, wordT("L17", /^slides$/, 0) - 0.1, wordT("L17", /^open$/, 0, true)))), eyes: ramp(c.t, EYES(), EYES() + 0.45) }), { drift: 0.02 }), { start: () => LINE.L17.at - 0.35 });   // READ: starts 0.35 s before the voice so the dark close-up sits inside the 0.5 s silence
// S18 (L18) a: push on her (curled on her side, frightened, alive); b: reverse push on the man's face a few metres away (the threat reaches him)
shot("S18", "L18", STD("S18", () => ({ open: 1, woman: { look: [0, 0.1], fear: 0.9 } })), { start: () => LINE.L18.at - 0.15 });
shot("S18b", "L18", STD("S18", () => ({}), { which: "b" }), { start: () => wordT("L18", /^curled$/, 0) - 0.12 });
// S19 (L19, CALM): slow push along the shelf at her level: mattress, bottles, folded clothes, a towel, a bag: a tiny room
shot("S19", "L19", STD("S19"), { start: () => LINE.L19.at - 0.15 });
// S20 (L20): push in on her thin hands gripping the mattress edge
shot("S20", "L20", STD("S20", (c) => ({ woman: { grip: lerp(0.35, 1, ease(T0(c) / c.d)) } })), { start: () => LINE.L20.at - 0.15 });
// S21 (L21): her bare feet at the shelf edge, toes curled; the front door far behind, out of focus (live sign)
shot("S21", "L21", STD("S21", (c) => ({ woman: { toes: lerp(0.2, 1, ease(T0(c) / c.d)) } })), { start: () => LINE.L21.at - 0.15 });
// S22 (L22): dusk (a past evening): slow push from the street at his back; he unlocks the sliding door, porch light on, a bag of groceries in his hand
shot("S22", "L22", STD("S22", (c) => { const q = T0(c) / c.d; return { frontOpen: 0.5 * ease(ramp(q, 0.55, 0.95)), man: { pos: [1.0, 0.15, lerp(-0.9, -0.6, ease(q))], back: true, arms: ["down", "lampUp"], bag: true } }; }), { start: () => LINE.L22.at - 0.15 });
// S23 (L23): the tatami room at dusk from his point of view, push toward the closet: the top door, the finger-wide dark gap. HARD CUT 0.15 s after "home"
shot("S23", "L23", (c) => { const q = (c.t - c.at) / c.d, u = glide(q); return zoomed(CL.shot("S23", u, c.t), { z: 1 + 0.12 * ease(q), piv: gapPiv("S23", u) }); }, { start: () => LINE.L23.at - 0.15 });   // polish: the push pivots on the gap

// captions in short phrases (max 4 words, break after , . ? ! ...)
function autoCap(text) { const w = text.split(/\s+/), out = []; let cur = []; for (const x of w) { cur.push(x); if (cur.length >= 4 || /[,.?!]$/.test(x) || /^…$/.test(x)) { out.push(cur.join(" ")); cur = []; } } if (cur.length) out.push(cur.join(" ")); return out.join("|"); }
// ---------------------------------------------------------------- timeline
SHOTS.forEach((s) => { s.at = s.start ? s.start() : LINE[s.first].at - 0.15; });
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; s.d = s.end - s.at; });
export const TIMELINE = SHOTS.map(({ id, first, at, end }) => ({ id, first, at, end }));
const shotAt = (t) => { let s = SHOTS[0]; for (const q of SHOTS) if (t >= q.at) s = q; return s; };

// ---------------------------------------------------------------- captions: upper third, word by word
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; const nxt = i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.02 : 1e9; if (t >= ln.at - 0.04 && t < Math.min(nxt, ln.end + 0.3)) k = ln; }); return k; };
function captions(t, y) {
  const ln = lineAtTime(t); if (!ln) return "";
  const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
  return pi < 0 ? "" : captionSvg(ln.phrases, u, { ...OPT, y });
}
const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEPTH_DEFS}</defs>${inner}`;
export const THROWN = [];
export function parts(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t); setInk(1);
  // READ: a design-module frame can throw (a degenerate door line). Draw the nearest frame that works (<= 0.3 s away), but LOG every throw
  // ("THROW ..." in the render log) so a silent fallback can be found afterwards: the make script fails on any such line.
  let body = null;
  for (const off of [0, -1, 1, -2, 2, -3, 3, -4, 4, -6, 6, -9, 9]) { const tt = clamp(t + off / FPS, s.at, s.end - 1e-4); try { body = s.fn({ t: tt, u: tt - s.at, d: s.d, at: s.at, end: s.end }); break; } catch (e) { setInk(1); if (off === 0) { const m = `THROW t=${t.toFixed(2)} shot=${s.id}: ${String(e && e.stack || e).split("\n").slice(0, 6).join(" | ")}`; THROWN.push(m); console.log(m); } } }
  if (body == null) throw new Error("no drawable frame near " + t); setInk(1);
  return { pic: frame(body), cap: captions(t, s.capY ?? 330), shot: s.id };
}
export const draw = (time) => { const p = parts(time); return p.pic + p.cap + "</svg>"; };
export function probe(time) { const s = shotAt(time), ln = lineAtTime(time); let w = null; if (ln) { const u = time - ln.at; for (const q of ln.words) if (u >= q[1]) w = q[0]; } return { t: time, shot: s.id, shotAt: +s.at.toFixed(2), shotEnd: +s.end.toFixed(2), line: ln?.id ?? null, word: w }; }

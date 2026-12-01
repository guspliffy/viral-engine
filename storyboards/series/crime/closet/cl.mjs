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
  // Sol r1 (33-38): the lens punch-ins at each framing read as one-frame jumps. Now one continuous camera path + one slow
  // continuous push-in per shot (no steps in position, aim, focal length or zoom).
  const qa = clamp(rel / Math.max(1e-6, d)), z = 1 + (o.push ?? (mono ? 0.16 : 0.1)) * glide(qa);
  return { i, n: n_, q, uu: o.linear ? qa : glide(qa), z, piv: o.piv || PIV[0] };
}
const zoomed = (svg, fr) => (fr.z > 1.0005 ? g(svg, { x: fr.piv[0], y: fr.piv[1], sx: fr.z, sy: fr.z, px: fr.piv[0], py: fr.piv[1] }) : svg);
// standard shot: over(c, fr) -> option overrides for CL.shot(id, uu, t, over, which)
const STD = (id, over = () => ({}), o = {}) => (c) => { const fr = framing(c, o); return zoomed(CL.shot(id, fr.uu, c.t, over(c, fr) || {}, o.which || null), fr); };

// ---------------------------------------------------------------- shots. fn(c) -> svg body (c.t abs, c.u since shot, c.d shot length, c.at/c.end abs)
const SHOTS = [];
const shot = (id, first, fn, o = {}) => SHOTS.push({ id, first, fn, ...o });
const T0 = (c) => c.t - c.at;
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];                                       // seconds since the shot started

// S1 FRAME 0 (L01): the phone in his hand, the feed; at 0.4 s the figure turns her head toward the camera; slow push into the screen
// Sol r1 (30, 56, 38): the preset's feed zoom was lost (the override replaced the whole feed object): she was tiny. Now one
// feed lens through S01 + S02 (FEEDZ), a smaller phone at frame 0 (SC0: the thumb and fingers round its base read), her head
// turn bigger. S02 keeps the same lens and phone scale law, so the push into the screen is one continuous move.
const FEEDZ = 0.72, SC0 = 1.36;   // Sol r2 (R1-30): her a touch bigger in the feed
shot("S01", "L01", STD("S01", (c) => ({ sc0: SC0, feed: { turn: ramp(c.t, 0.4, 0.9), zoom: FEEDZ } })), { start: () => 0 });
// S2 (L02): the push continues INTO the screen until the grainy feed fills the frame; she walks toward the dark doorway (the closet gap far behind)
// READ: the preset's "then: feed" is not used: switching from the cropped phone screen to the full feed would be a pull-back, so the shot stays on phoneShot to push = 1
// Sol r1-9: she walks the whole path, then (exit) left along the tatami behind the doorway's left jamb: out of the feed ~0.3 s before the cut
shot("S02", "L02", STD("S02", (c) => { const q = T0(c) / c.d; return { sc0: SC0, feed: { walk: 0.96 * ease(ramp(q, 0.0, 0.12)) * clamp(q / 0.7) + 0.04 * clamp(q / 0.7), reach: 1 - ease(ramp(T0(c), 0.0, 0.4)), exit: ramp(q, 0.7, 0.92), turn: 1 - ease(ramp(T0(c), 0.2, 1.0)), zoom: lerp(FEEDZ, 0.2, glide(q)), T: lerp3(lerp3(CL.FEEDCAM.T, CL.FEEDCLOSE.T, lerp(FEEDZ, 0.2, glide(q))), [-2.0, 1.25, 8.6], 0.42 * ease(ramp(q, 0.5, 1))) } }; }), { start: () => LINE.L02.at - 0.1 });
// S3a (L03 start .. "2008.", CALM, opens on the person): close moving framing on the man at his front door in morning light, camera 1.4 m from the door,
// a slow glide along the wall; he slides the door shut, locks it, rattles it twice. READ: the cat cameo is dropped (the block wall is behind this camera).
// Sol r1 (5, 55): he steps out THROUGH the open panel (no more slices through the wall), turns side-on to the landing, slides the
// panel shut with his left hand (the fusuma sound at +0.45), turns the key in the latch (click +1.45) and tests it twice
// (rattles +3.5, +4.1: cl-mix). The glide reframes from the doorway onto his key hand and the latch.
const K3A = [[0.5, 1.3, -1.45], [1.9, 1.3, -1.45]], T3A = [[0.8, 1.15, 0], [1.6, 1.15, 0]];
shot("S03a", "L03", (c) => {
  const fr = framing(c, { cuts: [], drift: 0.04 }), tt = T0(c), q = fr.uu, pull = (a, b) => Math.max(0, Math.sin(PI * ramp(tt, a, b)));
  // Sol r2 (R1-55, FIX 4): he turns to the panel with arms down (planted), then his hand meets the panel edge BEFORE it slides
  // shut (1.0-1.6, the fusuma sound at +1.0); the key goes into the plate, the wrist turns on the click (+1.95), then two tugs
  // on the rattles (+3.5, +4.1): the panel jolts a few mm and stays seated
  const rat = pull(3.45, 3.8) + pull(4.05, 4.4), out = ease(ramp(tt, 0.0, 0.5)), side = ease(ramp(tt, 0.45, 0.85)), shut = ease(ramp(tt, 1.0, 1.6)), kt = ease(ramp(tt, 1.82, 2.0)) * (1 - ease(ramp(tt, 2.5, 2.7)));
  const cm = ease(ramp(tt, 0.2, 2.4)), K = CL.mkCam([lerp(1.05, 1.15, cm) + 0.06 * q, lerp(1.45, 1.32, cm), lerp(-2.7, -1.75, cm)], [lerp(1.15, 1.25, cm), lerp(1.08, 1.02, cm), 0], lerp(600, 820, cm));
  const pos = [lerp(lerp(1.22, 1.25, out), 1.56, side) + 0.02 * rat, 0.15, lerp(-0.16, -0.45, out)], walking = (tt > 0.02 && tt < 0.5) || (tt > 0.45 && tt < 0.85);
  const man = tt < 0.45 ? { pos, keys: true, arms: ["down", "down"], walk: walking ? (tt * 1.6) % 1 || 0.01 : 0, look: [0.3, 0], bias: -0.3 } : tt < 0.8 ? { pos, side: true, keys: true, walk: (tt * 1.6) % 1 || 0.01, bias: -0.2 } : tt < 0.97 ? { pos, back: true, keys: true, keysHand: 1, arms: ["down", "down"], bias: -0.2 } : { pos, back: true, keys: true, keysHand: 0, keyTurn: kt, keyScale: 1.7, arms: ["reach", "down"], bias: -0.2 };
  return zoomed(CL.street3c(K, c.t, { mode: "day", frontOpen: tt < 1.7 ? 1 - shut : 0.02 * rat, man }), fr);
}, { start: () => LINE.L03.at - 0.15 });
// S3b ("He's fifty-seven" .. end of L03): inside the dim tatami room in the morning, lamps off, the closet gap as in S23; a slow push toward the top door and its dark gap
shot("S03b", "L03", (c) => {
  const fr = framing(c, { drift: 0.04 }), A = CL.CAMS.S23.from, B = CL.CAMS.S23.to, e = fr.uu, L = (a, b2) => [lerp(a[0], b2[0], e), lerp(a[1], b2[1], e), lerp(a[2], b2[2], e)];
  const K = CL.mkCam(L(A.C, B.C), L(A.T, B.T), lerp(A.f3, B.f3, e));
  return zoomed(CL.houseIn(K, c.t, { mode: "day", dim: true, lampsOn: [], gap: 0.02, gapCheat: 0.08, gapLight: { k: 0.9, R: 1.0, col: "#f2c27a", at: [-2.2, 0.9, 8.0] } }), fr);
}, { start: () => wordT("L03", /^he's$/, 0) - 0.1 });
// S4 (L04, CALM + one small wrong thing): glide from the genkan into the kitchen, he opens the fridge: gaps on the shelves (preset)
// Sol r1-15: both hands on the shut fridge's handle (hidden in front of him); on "But" he pulls, the door swings open, he lets go
// and steps aside: the push ends on the gapped shelves and the juice bottle beside him
// Sol r2-9: "He always locks his door" plays over a tight insert of the front-door latch (the same latch as S03a): a hand turns
// the key, the lock clicks (the mix); the fridge is revealed on "But"
shot("S04a", "L04", (c) => { const q = T0(c) / c.d, wl = wordT("L04", /^locks$/, 0), K = CL.mkCam([lerp(1.16, 1.12, glide(q)), lerp(1.14, 1.12, glide(q)), lerp(-0.5, -0.44, glide(q))], [1.0, 1.06, -0.1], lerp(1250, 1400, glide(q)));
  return CL.street3c(K, c.t, { mode: "day", laundry: false, lockTurn: ease(ramp(c.t, wl - 0.05, wl + 0.3)), lockIn: ease(ramp(c.t, c.at, c.at + 0.45)) }); }, { start: () => LINE.L04.at - 0.15 });
// Sol r2 (R1-15): his hand (one 3D arm; the card arm is tucked behind his back) holds the handle; on "But" he pulls, the hand
// travels with the handle through the first part of the swing, lets go, comes down to his side, and he steps aside
shot("S04", "L04", STD("S04", (c) => { const b = wordT("L04", /^but$/, 0), op = ease(ramp(c.t, b - 0.1, b + 0.75)), st = ease(ramp(c.t, b + 0.6, b + 1.3)), rel = ease(ramp(c.t, b + 0.32, b + 0.62));
  const ang = 0.85 * op * 1.75, hdl = [-2.92 + Math.cos(Math.min(ang, 0.75)) * 0.64, 1.12, 4.31 - Math.sin(Math.min(ang, 0.75)) * 0.64 - 0.03], px = lerp(-2.05, -1.72, st), sh = [px - 0.13, 1.28, 3.68], rest = [px - 0.16, 0.86, 3.74];
  const hand = lerp3(hdl, rest, rel), armOn = rel < 0.999;
  return { fridge: 0.85 * op, man: { pos: [px, 0, 3.75], back: true, home: true, arms: armOn ? ["mouth", "down"] : ["down", "down"], walk: st > 0.02 && st < 0.98 ? (c.t * 1.4) % 1 || 0.01 : 0 }, arms3: armOn ? [{ from: sh, to: hand, elbow: [0.04, -0.12, -0.08] }] : [] }; }), { start: () => wordT("L04", /^but$/, 0) - 0.45 });
// S5 (L05, CALM): lateral glide: wallet on the table untouched, the TV, his watch by the sink: nothing taken
// Sol r1 (10, 34): three readable stops on the words: the wallet on the table ("Not money."), the TV ("Not his TV."), the open
// fridge with its gaps ("Just food."). One continuous camera between key poses (eased glides, a slow drift while it holds).
const keyCam = (t, keys) => { let i = 0; while (i + 1 < keys.length && t >= keys[i + 1].t) i++; const A = keys[i], B = keys[Math.min(i + 1, keys.length - 1)];
  const q = B === A ? 0 : glide(ramp(t, A.t + (A.hold || 0), B.t)), L = (a, b) => [0, 1, 2].map((k) => lerp(a[k], b[k], q));
  // Sol r2 (FIX 7): the lens widens before the pan and tightens after it (log-space focal), so a long-lens pan no longer sweeps chairs + floor
  const qf = B.f < A.f ? 1 - (1 - q) ** 2.2 : q ** 2.2; return CL.mkCam(L(A.C, B.C), L(A.T, B.T), Math.exp(lerp(Math.log(A.f), Math.log(B.f), qf))); };
shot("S05", "L05", (c) => {
  const wm = wordT("L05", /^money$/, 0), wt = wordT("L05", /^tv$/, 0), wf = wordT("L05", /^food$/, 0);
  // Sol r2 (FIX 7, R1-10): one camera spot by the hall doorway, three eased pans: the wallet + watch on the table (held through
  // "Not money."), the TV (held through "Not his TV."), then straight on to the open fridge for "Just food."
  const K = keyCam(c.t, [{ t: c.at, C: [-0.3, 1.45, 1.25], T: [-1.3, 0.7, 2.41], f: 4200, hold: wm - c.at + 0.45 }, { t: wt - 0.2, C: [-0.27, 1.45, 1.27], T: [0.05, 0.64, 2.4], f: 1550, hold: wt - 0.2 > 0 ? 0.98 : 0 }, { t: wf - 0.15, C: [-0.35, 1.45, 1.35], T: [-2.58, 1.1, 4.7], f: 1000 }, { t: c.end + 0.6, C: [-0.45, 1.45, 1.5], T: [-2.58, 1.1, 4.72], f: 1080 }]);
  return CL.houseIn(K, c.t, { mode: "evening", fridge: ramp(c.t, wt + 0.3, wf - 0.2) * 0.85, gaps: true });
}, { start: () => LINE.L05.at - 0.15 });
// S6 (L06): fridge door close, push on the juice bottle; his hand draws the pen line; match cut on "Next evening": the level is a finger lower
// Sol r1 (11, 12, 13): a clean bottle; the hand reaches in from the lower right, the ink appears behind the nib; on "Next evening"
// the same framing (bottle in the same place, no punch-in), no hand, the juice already below the line and settling a touch lower
{ const cutAt = () => wordT("L06", /^next$/, 0) - 0.1;
  shot("S06", "L06", (c) => {
    const cut = cutAt(), second = c.t >= cut, fr = { z: 1 + 0.05 * ((c.t - c.at) / c.d), piv: PIV[0] }, push = glide((c.t - c.at) / c.d) * 0.85, d0 = LINE.L06.at + 0.55;
    const level = second ? 0.62 - 0.03 * ease(ramp(c.t, wordT("L06", /^it's$/, 0) - 0.15, wordT("L06", /^lower$/, 0, true))) : 0.72;
    return zoomed(CL.fridgeDoor(c.t, { push, reach: second ? 0 : Math.min(ramp(c.t, d0 - 0.55, d0), 1 - ramp(c.t, d0 + 1.15, d0 + 1.6)), draw: second ? 1.1 : ramp(c.t, d0, d0 + 1.05), level, line: 0.72, evening: second }), fr);
  }, { start: () => LINE.L06.at - 0.15 }); }
// S7 (L08 first half, 'After months'): slow orbit round the table; light changes evening to evening (grade shifts); a second cup upside down in the drying rack
// Sol r1-20: a short glide: the open fridge with the marked bottle below its line, then two distinct cups in the drying rack
// Sol r2-6: no whip across the counter: a cut on the reframe. The low juice in the open door (0.45 of the shot, a slow drift),
// then the two cups in the drying rack (a slow push)
shot("S07", "L08", (c) => { const q = T0(c) / c.d, a = q < 0.45, u = a ? q / 0.45 : (q - 0.45) / 0.55, K = a ? CL.mkCam([lerp(-2.0, -2.04, u), 1.15, lerp(3.45, 3.52, u)], [-2.96, 0.9, 4.14], lerp(2500, 2650, u)) : CL.mkCam([-1.95, 1.3, 2.5], [-2.62, 0.92, 2.2], lerp(2050, 2250, u));
  return CL.houseIn(K, c.t, { mode: "evening", cup2: true, fridge: 0.85, level: 0.55, line: 0.72, grade: lerp(0.18, 0.46, ease(q)) }); }, { start: () => LINE.L08.at - 0.15 });
// S8 (L08 second half): push from behind him as he sets the small camera on the shelf; its red dot lights; behind him through the doorway the closet gap (plant)
// Sol r1-14: he lifts the small camera from his side onto the shelf, sets it down, presses its switch (the red dot lights at that
// touch, on the housing), and lowers his hand again. One 3D arm (a card arm cannot reach above his head); his card arm is hidden.
shot("S08", "L08", STD("S08", (c) => {   // Sol r2-1: the card arm is tucked behind his back ("mouth" in a back view): only the 3D arm moves
  const tt = T0(c), up = ease(ramp(tt, 0.05, 0.95)), down = ease(ramp(tt, 1.45, 2.1)), rest = [0.42, 0.98, 2.22], shelf = [0.31, 1.93, 2.38], press = [0.24, 1.99, 2.36];
  const hand = tt < 1.0 ? lerp3(rest, shelf, up) : tt < 1.45 ? lerp3(shelf, press, ease(ramp(tt, 1.0, 1.2)) * (1 - ease(ramp(tt, 1.3, 1.45)))) : lerp3(shelf, rest, down);
  return { cam: tt < 1.22 ? 1 : 2, camPos: tt < 0.95 ? [hand[0] - 0.01, hand[1] - 0.03, hand[2] + 0.02] : null, gap: 0.02, man: { pos: [0.22, 0, 2.3], back: true, home: true, arms: ["down", "mouth"] },
    arms3: [{ from: [0.37, 1.24, 2.32], to: hand, finger: tt > 1.0 && tt < 1.45 ? 1 : 0 }] };
}), { start: () => wordT("L08", /^hides$/, 0) - 0.1 });
// S9 (L09, CALM -> startle): low glide along the desks to his desk; the phone buzzes + lights on "buzzes"
// Sol r1 (6, 19): the glide stays in the walkway beside the desk island (no camera through monitors), turns onto his desk and
// ends looking down on the red flip phone at tabletop height; it buzzes (shakes + lights) on "buzzes" (~36.1 s, the mix's buzz)
shot("S09", "L09", (c) => {
  const wb = wordT("L09", /^buzzes$/, 0), bz = ramp(c.t, wb - 0.02, wb + 0.05) * (1 - 0.6 * ramp(c.t, wb + 0.5, wb + 0.7));
  // Sol r2 (FIX 14): one eased move (a quadratic curve through the walkway point) instead of three glides that braked and surged;
  // then a slow settle. (R1-19) two short nudges on "buzzes"
  const bez = (A, B, C3, u) => [0, 1, 2].map((k) => (1 - u) * (1 - u) * A[k] + 2 * u * (1 - u) * B[k] + u * u * C3[k]);
  const u = glide(ramp(c.t, c.at, wb - 0.25)), st = ease(ramp(c.t, wb - 0.25, c.end + 0.4)), fa = u < 0.6 ? lerp(700, 800, u / 0.6) : lerp(800, 1800, ease((u - 0.6) / 0.4));
  const K = CL.mkCam(lerp3(bez([-0.95, 1.32, 0.7], [-0.85, 1.3, 2.9], [0.26, 1.34, 3.92], u), [0.3, 1.31, 4.0], st), lerp3(bez([-0.55, 0.95, 6.0], [0.25, 0.85, 5.4], [0.95, 0.74, 4.55], u), [0.95, 0.74, 4.55], st), lerp(fa, 1950, st));
  const pulse = (a, b) => Math.sin(PI * ramp(c.t, a, b));
  return CL.office3(K, c.t, { buzz: bz, nudge: pulse(wb, wb + 0.16) + pulse(wb + 0.3, wb + 0.46) });
}, { start: () => LINE.L09.at - 0.55 });
// S10 (L10): push into the phone screen: the grainy feed, a thin figure walking through his kitchen, back to us, held frames
shot("S10", "L10", STD("S10"), { start: () => LINE.L10.at - 0.15 });
// S11 (L11) a: push on his face lit by the screen, glasses; b: whip-glide along the street, the police car pulls up at his gate
// Sol r1-18: keep the reaction push; on "calls" his thumb presses the call icon, then the phone lifts to his ear
shot("S11", "L11", STD("S11", (c) => ({ call: ramp(c.t, wordT("L11", /^calls$/, 0) - 0.35, wordT("L11", /^police$/, 0, true) + 0.1) })), { start: () => LINE.L11.at - 0.15 });
shot("S11b", "L11", STD("S11", (c, fr) => ({ car: { pos: [lerp(-13, 1.0, ease(fr.uu * 1.6)), 0, -3.6], yaw: 0, lights: true, bias: -1.5 } }), { which: "b" }), { start: () => wordT("L11", /^a$/, 0) - 0.15 });
// S12 (L12): low tracking along the front wall past the windows; the white-gloved hand tries the sliding door: locked; another checks each window (preset officers)
// Sol r1 (4, 16, 17, 35, 47): three staged beats instead of one push. a) "Officers reach the house": both walk in from the
// gate (no reach arms, no laundry pole in front); b) "The front door: locked": 3/4 on the door, his hand on the latch, two
// tugs, the panel rattles in its track and stays shut; c) "Every window: shut": the partner's hand on the closed window
// sash. Each beat is one continuous camera move (cuts between beats, no steps inside one).
const camAt = (A, B, f, f2 = f) => (q) => CL.mkCam([0, 1, 2].map((i) => lerp(A[0][i], B[0][i], q)), [0, 1, 2].map((i) => lerp(A[1][i], B[1][i], q)), lerp(f, f2, q));   // A, B = [C, T]
shot("S12", "L12", (c) => {
  const wF = wordT("L12", /^the$/, 0) - 0.12, wE = wordT("L12", /^every$/, 0) - 0.12, wL = wordT("L12", /^locked$/, 0), base = { mode: "day", laundry: false, car: { pos: [5.2, 0, -5.0], yaw: 0, lights: true } };
  if (c.t < wF) { const q = clamp((c.t - c.at) / (wF - c.at)), e = glide(q), K = camAt([[-0.4, 1.65, -4.7], [0.8, 1.0, 0]], [[0.1, 1.58, -3.95], [0.85, 1.05, 0]], 640), w = (c.t * 1.05) % 1 || 0.01;
    return zoomed(CL.street3c(K(e), c.t, { ...base, gateOpen: 1, officers: [{ pos: [lerp(1.35, 1.1, e), lerp(0, 0.15, ramp(e, 0.6, 1)), lerp(-2.7, -0.75, e)], back: true, arms: ["down", "down"], walk: e < 0.98 ? w : 0 }, { pos: [lerp(0.6, -0.7, e), 0.01, lerp(-3.0, -1.2, e)], back: true, arms: ["down", "down"], walk: e < 0.98 ? (w + 0.5) % 1 : 0, seed: 3 }] }), { z: 1 + 0.04 * q, piv: [540, 1000] }); }
  if (c.t < wE) { const q = clamp((c.t - wF) / (wE - wF)), wD = wordT("L12", /^door$/, 0), tug = Math.max(0, Math.sin(PI * ramp(c.t, wD - 0.05, wD + 0.25))) + Math.max(0, Math.sin(PI * ramp(c.t, wL - 0.05, wL + 0.25))), K = camAt([[1.95, 1.45, -2.05], [1.0, 1.1, 0]], [[1.8, 1.42, -1.7], [1.0, 1.1, 0]], 760);
    // Sol r2 (R1-16): his hand (a 3D arm; the card arm tucked) on the latch at the meeting stiles; two short sideways tugs, the
    // panel jolts a few mm and stays seated in its track
    const px = 1.62 + 0.02 * tug, hnd = [1.05 + 0.02 * tug, 1.07, -0.14];
    return zoomed(CL.street3c(K(glide(q)), c.t, { ...base, frontOpen: 0.012 * tug, officers: [{ pos: [px, 0.15, -0.36], back: true, arms: ["mouth", "down"] }], arms3: [{ from: [px - 0.15, 1.44, -0.43], to: hnd, elbow: [0.02, -0.14, -0.08], col: "#8fb0d8", skin: "#e8b8a0" }] }), { z: 1 + 0.05 * q, piv: [540, 1000] }); }
  const q = clamp((c.t - wE) / (c.end - wE)), K = camAt([[-2.75, 1.0, -2.35], [-1.95, 1.45, 0]], [[-2.6, 1.0, -2.0], [-1.95, 1.48, 0]], 700), wS = wordT("L12", /^shut$/, 0), press = Math.sin(PI * ramp(c.t, wS - 0.1, wS + 0.3));
  // Sol r2 (R1-17): the tall officer's hand on the window's lower sash rail (beside the grille), a short sideways test on
  // "shut": the sash does not move
  const hw = [-1.8 + 0.025 * press, 1.43, -0.07];
  return zoomed(CL.street3c(K(glide(q)), c.t, { ...base, extra: [{ pos: [-2.38 + 0.01 * press, 0.01, -0.28], mpp: CL.MPP.officer * 1.1, build: () => CL.officer({ back: true, arms: ["down", "mouth"], seed: 3 }) }], arms3: [{ from: [-2.22 + 0.01 * press, 1.47, -0.34], to: hw, elbow: [0.0, -0.16, -0.06], col: "#8fb0d8", skin: "#e8b8a0" }] }), { z: 1 + 0.05 * q, piv: [540, 1000] });
}, { start: () => LINE.L12.at - 0.15 });
// S13 (L13, THE TURN): push through the opened door into the dim hallway; at the far end the tatami room door slides by itself a few cm, closing (live sign)
// Sol r1 (49 bridge, 24, 48): the lens steps up from the tataki behind the lead officer, the front door already open behind
// them (its daylight on the tataki and the hall floor, his shadow in it), down the dark hall; the far tatami-room panel slides a hand's width shut against
// its fixed jamb (the torch beam on its moving edge), then the slit holds.
shot("S13", "L13", (c) => {
  const tt = T0(c), q = tt / c.d, e = glide(q), w = ease(ramp(tt, 0.0, 2.8)), sl = ease(ramp(tt, 1.0, 2.5)), hd = lerp(0.2, 0.05, sl), edge = [0.45 + (1.1 - 0.02 - hd), 1.0, 4.95];
  const K = CL.mkCam([lerp(1.08, 1.0, e), lerp(1.3, 1.05, e), lerp(0.12, 1.5, e)], [lerp(1.0, 1.06, e), lerp(0.95, 0.88, e), 5.0], lerp(600, 1250, e));
  const op = [lerp(0.8, 0.6, w), lerp(-0.3, 0, ease(ramp(w, 0.1, 0.24))), lerp(0.75, 3.6, w)], hand = [op[0] + 0.25, op[1] + 1.0, op[2] + 0.1];
  return CL.houseIn(K, c.t, { mode: "dark", frontOpen: 1, frontGlow: "#f2eedf", hallDoor: hd, deep: true, room: "hall",
    floorLights: [{ room: "hall", y: -0.296, pts: [[0.55, 0.02], [1.45, 0.02], [1.6, 0.98], [0.42, 0.98]], col: "#fbf4dc", op: 0.55, shadow: [[op[0] - 0.12, Math.max(0.05, op[2] - 0.3)], [op[0] + 0.12, Math.max(0.05, op[2] - 0.3)], [op[0] + 0.2, op[2] + 0.6], [op[0] - 0.2, op[2] + 0.6]], shadowOp: 0.5 }, { room: "hall", y: 0.004, pts: [[0.6, 1.0], [1.4, 1.0], [1.5, 2.3], [0.5, 2.3]], col: "#fbf4dc", op: 0.3 }],
    officers: [{ pos: op, back: true, torch: 1, arms: ["down", "down"], walk: w > 0.01 && w < 0.99 ? (tt * 1.2) % 1 || 0.01 : 0, bias: -0.1 }],
    torches: [{ pos: hand, at: [edge[0] - 0.1, 0.3, 4.7], r: 0.2, op: 0.12 }] });   // Sol r2 (R1-24): the beam low on the floor before the door: the moving edge + the fixed jamb read, not washed out
}, { start: () => LINE.L13.at - 0.15 });
// S14 (L14): push-ins only, torches sweeping; false relief on "empty": a torch beam slides across the tatami and stops
// READ: one preset (the tatami room, low); the rooms of the brief (under the table, bathroom, behind a sliding door) are not separate presets, so the sweep + the punch-ins carry the beat
// polish: three real search framings (the bathroom, under the low table, behind the hall's sliding door), then the tatami sweep that
// stops on "empty". Each framing is its own short push-in (zoom only grows), torches sweeping.
// Sol r1 (50-53): daylight outside (the windows glow day, the rooms stay dark: no lamps, a heavy grade), every beam comes out
// of the lead officer's hand (he is in frame), the bath tub open (basin, rim, tap, hose), the hall slider: the lens angles
// through the opening and the beam sweeps the pocket behind the panel while the partner checks down the hall.
const S14D = { mode: "day", dim: true, lampsOn: [], grade: 0.55 };
// the lead officer's own gloved hand + torch entering the frame from the lower right (a 3D sleeve + a torch card): the beam is his
const heldTorch = (K, side = 1) => { const C = K.C, fw0 = [K.T[0] - C[0], 0, K.T[2] - C[2]], fl = Math.hypot(fw0[0], fw0[2]) || 1, fw = [fw0[0] / fl, 0, fw0[2] / fl], rt = [fw[2] * side, 0, -fw[0] * side], P = (a, r, y) => [C[0] + a * fw[0] + r * rt[0], C[1] + y, C[2] + a * fw[2] + r * rt[2]];
  const hand = P(0.62, 0.2, -0.38), from = P(0.05, 0.42, -0.75);
  return { hand, arms3: [{ from, to: hand, col: "#8fb0d8", skin: "#f4f4f0" }], extra: [{ pos: [hand[0], hand[1] - 0.03, hand[2]], mpp: 0.0011, build: () => g(CL.torch({ on: 1 }), { sx: -side, r: 12 * side }), bias: -0.3 }] }; };
const S14F = [
  { C: [[1.62, 1.45, 2.15], [1.75, 1.4, 2.25]], T: [2.7, 0.45, 3.15], f3: 640, o: { ...S14D, bathDoor: 1, room: "bath", tubOpen: true }, tc: (k) => [2.45 + 0.3 * k, 0.6, 3.0 + 0.2 * k] },
  { C: [[1.3, 0.42, 5.75], [1.0, 0.4, 5.95]], T: [-0.8, 0.2, 6.95], f3: 1050, o: { ...S14D, gap: 0.02, room: "tatami" }, partner: [-2.3, 0, 6.45], tc: (k) => [-0.9 + 0.35 * k, 0.05, 6.95] },
  { C: [[1.45, 1.4, 4.0], [1.52, 1.22, 4.72]], T: [0.72, 0.55, 5.6], f3: 700, o: { ...S14D, hallDoor: 0.5, deep: true, room: "hall" }, tc: (k, q) => lerp3([1.1, 0.95, 5.03], [0.74 + 0.05 * k, 0.03, 5.42], ease(ramp(q, 0.15, 0.85))) },   // Sol r2 (R1-53): the lens slides through the opening, the beam climbs off the panel's back edge into the pocket behind it
];
shot("S14", "L14", (c) => {
  const e = wordT("L14", /^empty$/, 0), sweepAt = e - 0.9, tt = c.t - c.at;
  if (c.t < sweepAt) { const seg = (sweepAt - c.at) / 3, i = Math.min(2, Math.floor(tt / seg)), q = clamp((tt - i * seg) / seg), F = S14F[i], k = Math.sin(tt * 4.1 + i);
    const K = CL.mkCam([lerp(F.C[0][0], F.C[1][0], glide(q)), lerp(F.C[0][1], F.C[1][1], glide(q)), lerp(F.C[0][2], F.C[1][2], glide(q))], F.T, F.f3 * (1 + 0.06 * q)), ht = heldTorch({ C: K.C, T: F.T });
    const officers = F.partner ? [{ pos: F.partner, back: false, torch: 1, torchHand: 0, arms: ["down", "down"], seed: 3, look: [-0.6, 0.1] }] : [];
    const torches = [{ pos: ht.hand, at: F.tc(k, q) }]; if (F.partner) torches.push({ pos: [F.partner[0] - 0.2, 1.05, F.partner[2]], at: [-2.95, 1.1 + 0.2 * k, 6.7], r: 0.25, op: 0.22 });
    return CL.houseIn(K, c.t, { ...F.o, officers, torches, arms3: ht.arms3, extra: ht.extra }); }
  const q = clamp((c.t - sweepAt) / (c.end - sweepAt)), sw = c.t < e ? Math.sin((c.t - c.at) * 2.3) : 0, stop = ease(ramp(c.t, e - 0.6, e)), lead = [0.62, 0, 6.4];
  const K = CL.mkCam([lerp(0.6, 0.5, glide(q)), 1.38, lerp(5.3, 5.55, glide(q))], [-0.9, 0.35, 7.6], 760 * (1 + 0.05 * q));
  return CL.houseIn(K, c.t, { ...S14D, gap: 0.02, hair: { room: "tatami", pos: [-1.6, 0, 7.2] }, officers: [{ pos: lead, back: true, torch: 1, torchHand: 0, arms: ["down", "down"], bias: -0.1 }], torches: [{ pos: [lead[0] - 0.24, 1.05, lead[2] + 0.05], at: [lerp(-1.9 + 1.3 * sw, -0.9, stop), 0.0, lerp(7.2, 7.6, stop)] }] });
}, { start: () => LINE.L14.at - 0.15 });
// S15 (L15): push on an officer from below as his face tilts up; his torch beam rises up the fusuma
// Sol r1 (7, 25): his face stays clear (head over the vest) and in frame; on "looks up" his eyes, head and torch wrist rise together,
// the beam climbs the closet with them
shot("S15", "L15", STD("S15", (c) => { const e = ease(ramp(c.t, wordT("L15", /^looks$/, 0) - 0.35, wordT("L15", /^up$/, 0, true) + 0.05)); return { officers: [{ pos: [-0.72, 0, 7.85], torch: 1, torchHand: 0, arms: ["lampUp", "down"], torchR: lerp(195, 240, e), tilt: e, look: [-0.35, lerp(-0.7, 0.85, e)], lit: "#dfe6ff" }], torches: [{ pos: [-1.3, lerp(1.2, 1.32, e), 7.65], at: [-2.35, lerp(0.15, 1.75, e), 8.6] }] }; }), { start: () => LINE.L15.at - 0.15 });
// S16 (L16): slow crane up along the fusuma to the top tier: the top door, the finger-wide dark gap (preset torch + officer)
// READ: the man in the room doorway is BEHIND the lens in this camera (the doorway is the z 5.0 wall, the lens looks toward z 8.6): not drawn here, he comes in S18 b
// polish: the punch-ins pivot on the gap (it reads at phone size); then a short reverse from the closet: the officer's torch in front,
// the man come home standing in the lit hall doorway behind them (lesson 4: the threat reaches him)
const gapPiv = (id, u) => { const K = CL.shotCam(id, u), p = proj(K, [-2.85, 1.33, 8.6]); return [clamp(p[0], 200, 880), clamp(p[1], 500, 1400)]; };
const REV16 = 0.62;   // the closet crane takes the first 62 %
shot("S16", "L16", (c) => {
  const tt = c.t - c.at, q = tt / c.d;
  if (q < REV16) { const u = glide(q / REV16), fr = { z: 1 + 0.35 * ease(q / REV16), piv: gapPiv("S16", u) }; return zoomed(CL.shot("S16", u, c.t), fr); }
  // Sol r1-23: the officer whole in frame, facing the closet (the lens) with his torch raised on the same sightline (its glare),
  // the man come home small but clear in the lit hall doorway behind him
  const r = (q - REV16) / (1 - REV16), K = CL.mkCam([-1.95, 1.3, 8.3], [lerp(0.5, 0.6, r), 1.0, 5.0], lerp(720, 780, glide(r)));
  return CL.houseIn(K, c.t, { mode: "evening", lampsOn: ["hall"], hallDoor: 0.62, gap: 0.02, gapCheat: 0.08, room: "tatami", officers: [{ pos: [-1.08, 0, 7.15], torch: 1, torchHand: 0, torchFront: true, arms: ["hold", "down"], look: [0, 0.1], lit: "#dfe6ff" }], man: { pos: [-0.9, 0, 4.85], arms: ["down", "down"], look: [0.3, 0], brow: 0.8 } });
}, { start: () => LINE.L16.at - 0.15 });
// S17 (L17, THE MOMENT): extreme close, push into the gap as the door slides open slowly: darkness, a breath; then two eyes in the dark on "open"
const EYES = () => wordT("L17", /^open$/, 0, true) - 0.2;           // the eyes appear (+ the hard sting in the mix)
// Sol r1 (8, 21, 37, 42): the glove arrives on its sleeve and takes the edge before the slide; the panel keeps travelling to
// the clear opening of S18; the face (the same head as S18) comes up out of the dark as the light rises
shot("S17", "L17", STD("S17", (c) => { const sl = wordT("L17", /^slides$/, 0) - 0.1, op = wordT("L17", /^open$/, 0, true); return { glove: ramp(c.t, c.at + 0.05, sl), open: lerp(0.05, 0.6, ease(ramp(c.t, sl, op))) + 0.3 * ease(ramp(c.t, op, c.end)), eyes: ramp(c.t, EYES() - 0.25, EYES() + 0.75) }; }, { drift: 0.02 }), { start: () => LINE.L17.at - 0.35 });   // READ: starts 0.35 s before the voice so the dark close-up sits inside the 0.5 s silence
// S18 (L18) a: push on her (curled on her side, frightened, alive); b: reverse push on the man's face a few metres away (the threat reaches him)
shot("S18", "L18", STD("S18", () => ({ open: 1, woman: { look: [0, 0.1], fear: 0.9 } })), { start: () => LINE.L18.at - 0.15 });
shot("S18b", "L18", STD("S18", () => ({}), { which: "b" }), { start: () => wordT("L18", /^side/, 0) - 0.05 });   // Sol r1-43: her full silhouette holds through "Curled up on her", his face on the tail
// S19 (L19, CALM): slow push along the shelf at her level: mattress, bottles, folded clothes, a towel, a bag: a tiny room
shot("S19", "L19", STD("S19"), { start: () => LINE.L19.at - 0.15 });
// S20 (L20): push in on her thin hands gripping the mattress edge
shot("S20", "L20", STD("S20", (c) => ({ woman: { grip: lerp(0.35, 1, ease(T0(c) / c.d)) } })), { start: () => LINE.L20.at - 0.15 });
// S21 (L21): her bare feet at the shelf edge, toes curled; the front door far behind, out of focus (live sign)
// Sol r2 (R1-27): her toes curl, release and curl again (a nervous grip), not one held bend
shot("S21", "L21", STD("S21", (c) => ({ woman: { toes: 0.25 + 0.7 * Math.pow(Math.sin(PI * clamp(T0(c) / 0.85)), 2) * (T0(c) < 0.85 ? 1 : 0) + (T0(c) >= 0.85 ? 0.25 + 0.6 * ease(ramp(T0(c), 1.05, 1.5)) : 0) } })), { start: () => LINE.L21.at - 0.15 });
// S21b (L21, Sol r1-58): on "when he left the door unlocked": the front sliding door in daylight standing a hand's width open, nobody
shot("S21b", "L21", STD("S21b"), { start: () => wordT("L21", /^when$/, 0) - 0.1 });
// S22 (L22): dusk (a past evening): slow push from the street at his back; he unlocks the sliding door, porch light on, a bag of groceries in his hand
// Sol r1-28: he walks up to the closed door (bag in the far hand), the key hand reaches the lock, the key turns (the lock
// sound at 0.5 of the shot), then the panel slides (the slide sound at 0.62)
// Sol r2 (R1-28, FIX 21): a short walk onto the landing; his hand (a 3D arm) puts the key in the cylinder (the key shown big at
// the lock as the push arrives), turns it (the lock sound at 0.5), lets go, regrips the panel's meeting stile and slides it (0.62)
shot("S22", "L22", STD("S22", (c) => { const q = T0(c) / c.d, wk = ramp(q, 0.02, 0.3), fo = 0.5 * ease(ramp(q, 0.62, 0.95)), op = fo * 0.48, z = lerp(-1.5, -0.55, ease(wk));
  const sh = [0.69, 1.38, z - 0.04], rest = [0.72, 0.9, z - 0.02], key = [1.0, 1.06, -0.16], stile = [1.08 - op, 1.12, -0.1];
  const toKey = ease(ramp(q, 0.3, 0.4)), regrip = ease(ramp(q, 0.54, 0.62)), hand = q < 0.54 ? lerp3(rest, key, toKey) : lerp3(key, stile, regrip), armOn = q > 0.28;
  return { gateOpen: 1, frontOpen: fo, lockTurn: q > 0.36 && q < 0.6 ? ease(ramp(q, 0.42, 0.52)) : null, lockHand: false, lockScale: 0.0007,
    man: { pos: [0.55, 0.15, z], back: true, arms: ["down", armOn ? "mouth" : "down"], walk: wk > 0 && wk < 1 ? (wk * 2.2) % 1 : 0, bag: true, bagSway: wk >= 1 ? 5 * Math.sin((q - 0.3) * 30) * Math.exp(-(q - 0.3) * 12) : 3 * Math.sin(wk * 14) },
    arms3: armOn ? [{ from: sh, to: hand, elbow: [0.06, -0.16, -0.1], col: CL.CC ? CL.CC.shirt : "#f2f2ee", skin: "#e2ae98" }] : [] }; }), { start: () => LINE.L22.at - 0.15 });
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
const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEPTH_DEFS}</defs>${CL.clipBig(inner)}`;   // Sol r1-2: near-plane polygons clipped (see clipBig)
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

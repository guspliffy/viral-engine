// SomeOnesCrime ep 4, The buried school bus, ROUGH DRAFT 1. Full-episode board: timeline from the voice files, 21 shots
// (story-v3.md, SHOTS.md), word-by-word captions in the upper third. Built exactly like The Watcher (wa.mjs): LINE/GAP
// timeline, glide()/camAB/camPath cameras that never stop, parts(t) -> {pic, cap}, TIMELINE, DUR. Renderer: bus-render.mjs,
// mix: bus-mix.mjs, one command: bus-make.sh. Builder only: framings, actions and cues come from story-v3.md + SHOTS.md; where it
// was unclear the simplest reading is marked "READ:".
import { readFileSync, existsSync } from "node:fs";
import { DEPTH_DEFS, n, lerp, clamp, setInk, g } from "../../../../tools/svg2d/lib/oldcel.mjs";
import { card } from "../../../../tools/svg2d/lib/oldcel3d.mjs";
import * as B from "../../../../tools/svg2d/lib/crime-bus.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { mkCam } = B;
export const W = 1080, H = 1920, FPS = 30;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const VO = "out/bus-voice", SPEC = JSON.parse(readFileSync("storyboards/series/crime/bus/lines.json", "utf8"));
const KEY = /breathe|fans|air|stumbled|brakes|masked|gun|twelve|hands|ladder|lid|hatch|wouldn't|rest|stopped|roof|give|mattress|mattresses|shifted|wood|digging|light|dust|nothing|reached|twenty-seven|ground|buried/i;
const PI = Math.PI, TC = B.TRUCK.cams, RC = B.ROAD.cams;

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
// gaps between lines; the calms need room (Jonny's cue plan): ~1.5 s quiet after L04 (bus calm), ~3 s after L11 (the rest), ~1.2 s held after L18 (the light)
const GAP = Object.fromEntries(ORDER.map((id) => [id, 0.25]));
GAP.L02 = 0.08; GAP.L03 = 0.08;                                  // hook done fast
GAP.L05 = 1.5; GAP.L12 = 3.0; GAP.L19 = 1.2;
GAP.L06 = 0.45; GAP.L09 = 0.35; GAP.L13 = 0.6; GAP.L21 = 0.5;
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.at + prev.len + GAP[id] : 0.15; ln.end = ln.at + ln.len; prev = ln; } }
export const LINES_AT = Object.fromEntries(ORDER.map((id) => [id, +LINE[id].at.toFixed(3)]));
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
// absolute time of the word matching re in line id (k-th match), start or end; falls back to 50 % of the line
const wordT = (id, re, k = 0, end = false) => { const ln = LINE[id], xs = ln.words.filter((q) => re.test(nw(q[0]))); const x = xs[k] || xs[0]; return ln.at + (x ? x[end ? 2 : 1] : ln.len * 0.5); };
// READ: the last word of L21 + 0.5 s: the warm chord (bus-release) rings for that half second and fades, then the cut (story: "then cut")
export const DUR = +(LINE.L21.at + LINE.L21.words[LINE.L21.words.length - 1][2] + 0.5).toFixed(2);

// ---------------------------------------------------------------- tools
const ease = (a) => { a = clamp(a); return a * a * (3 - 2 * a); };
const glide = (a) => { a = clamp(a); return lerp(a, a * a * (3 - 2 * a), 0.6); };   // smoothstep blended with linear: eased, never stops dead
const lp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const cam = (C, T, f3 = 900) => ({ C, T, f3 });
const ramp = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a));
// camera between two presets (+ a breath of hand-held drift so even the "still" end moves; sk = [t0, amp]: an impact shake)
const camAB = (A, Bq, u, t = 0, sk = null) => {
  const e = glide(u), C = lp3(A.C, Bq.C, e), T = lp3(A.T, Bq.T, e); let dx = 0.012 * Math.sin(t * 1.3), dy = 0.008 * Math.sin(t * 1.7 + 1);
  if (sk) { const d = t - sk[0]; if (d > 0 && d < 1.4) { const a = sk[1] * Math.exp(-d * 5); dx += a * Math.sin(d * 58); dy += 0.8 * a * Math.sin(d * 71 + 1); } }
  return mkCam([C[0] + dx, C[1] + dy, C[2]], [T[0] + 0.5 * dx, T[1] + 0.5 * dy, T[2]], lerp(A.f3, Bq.f3, e));
};
const camPath = (keys, u, t = 0, sk = null) => { const k = clamp(u) * (keys.length - 1), i = Math.min(keys.length - 2, Math.floor(k)); return camAB(keys[i], keys[i + 1], k - i, t, sk); };
const wrapG = (svg, cx, cy, k, dx = 0, dy = 0) => `<g transform="translate(${n(cx + dx)} ${n(cy + dy)}) scale(${n(k)}) translate(${-cx} ${-cy})">${svg}</g>`;   // a screen-space "camera" for the flat sets
// a slow push / drift on a screen-composed shot: the camera never stops
const push = (svg, p, cx = 540, cy = 960, k1 = 1.1, dx = 0, dy = 0) => wrapG(svg, cx, cy, lerp(1, k1, glide(p)), dx * p, dy * p);
const black = (a) => (a > 0.001 ? `<rect width="1080" height="1920" fill="#0a0604" opacity="${n(clamp(a))}"/>` : "");

// the two little fans: spin 14 rad/s, one stumble on "stumbled" (L03), winding down to a standstill at "the fans stopped" (L12)
export const FANT = { stumble: wordT("L03", /^stumbled/, 0), stop: LINE.L12.at - 0.05 };
const fanSpeed = (t) => { let s = 1; const a = FANT.stumble - 0.05; if (t > a && t < a + 0.85) s = 1 - 0.88 * Math.sin(PI * (t - a) / 0.85); if (t > FANT.stop) s *= Math.max(0, 1 - (t - FANT.stop) / 0.9) ** 2; return s; };
const fanAng = (t) => { let a = 0; const dt = 1 / 60; for (let x = 0; x < t; x += dt) a += 14 * fanSpeed(x + dt / 2) * Math.min(dt, t - x); return a; };
const fanO = (t) => { const a = fanAng(t), b = clamp((fanSpeed(t) - 0.25) / 0.75); return { fans: [a, a + 1], fanBlur: [b, b] }; };

// the cards of the sheet: Ed / the boy as standing figures in the truck
const edCard = (pos, pose, mpp = 0.001, o = {}) => ({ pos: [pos[0], pos[1] + 800 * mpp, pos[2]], ay: -800, mpp, h: 0.2, bias: -0.1, build: (L) => B.ed({ pose, dk: L.dk * 0.7, li: L.li, ...o }) });
const boyCard = (pos, pose, mpp = 0.00105, o = {}) => ({ pos: [pos[0], pos[1] + 800 * mpp, pos[2]], ay: -800, mpp, h: 0.2, bias: -0.12, build: (L) => B.boy({ pose, dk: L.dk * 0.7, lit: 0.5, ...o }) });
const edAt = [-0.45, 0.22, 3.15], FANCLOSE = cam([0.05, 1.52, 2.95], [0.8, 1.6, 2.1], 1100);
// READ: the fan scene lit stronger (lamp k x1.9, wider reach, some ambient) so nothing in the first 8 s is near-black (coordinator: mean luma >= 70)
const fansLit = (t) => B.TRUCK.lights.fans(t).map((L, i) => ({ ...L, k: L.k * 1.9, R: L.R * 1.4, amb: i === 0 ? 0.09 : L.amb }));

// ---------------------------------------------------------------- shots. fn(c) -> svg body (c.t abs, c.u since shot, c.d shot length, c.at, c.end)
const SHOTS = [];
const shot = (id, first, fn, o = {}) => SHOTS.push({ id, first, fn, ...o });
const wrap = (body) => body;

// S1 (L01) FRAME 0: the dirt thread from a ceiling seam onto ONE small upturned face in the flashlight beam (designer's frame0Shot); slow push, a pulse of grains at 0.3-0.8 s
shot("S1", "L01", (c) => {
  const p = c.u / c.d, pulse = ease(ramp(c.t, 0.3, 0.8));
  return push(B.frame0Shot(c.t, { amt: 0.55 + 0.45 * pulse, flinch: 0.7 * ease(ramp(c.t, 0.4, 0.9)) }), p, 540, 975, 1.12, -10, -40);
}, { start: () => 0 });
// S2 (L02): the fan in the vent pipe, the kids' faces turned toward the sound (designer's fanShot): wide, then pushing in to the close fan
shot("S2", "L02", (c) => {
  const p = c.u / c.d, a = fanAng(c.t), run = fanSpeed(c.t) > 0.3 ? 1 : 0;
  return p < 0.55 ? push(B.fanShot(c.t, { run, a }), p / 0.55, 700, 700, 1.18, -60, 0) : push(B.fanShot(c.t, { run, a, close: true }), (p - 0.55) / 0.45, 560, 900, 1.1, 0, 20);
});
// S3 (L03): the fan stutters once (close), then hold on Ed listening (the fan hum dips with it)
shot("S3", "L03", (c) => {
  const cut = FANT.stumble + 0.55;
  if (c.t < cut) { const q = (c.t - c.at) / (cut - c.at); return push(B.fanShot(c.t, { run: fanSpeed(c.t) > 0.3 ? 1 : 0, a: fanAng(c.t), close: true }), q, 560, 900, 1.15, 20, -20); }
  const q = (c.t - cut) / (c.end - cut);
  return push(B.edUnderShot(c.t, {}), q, 560, 700, 1.08, 0, -10);   // r1: Ed listening, cropped at the chest by the frame (no floating bust)
});
// S4 (L04) CALM 1: opens TIGHT ON ED smiling in the big mirror (coordinator), glides back down the aisle to the kids at the open windows, then the wide
// road shot of the bus only in the 1.5 s before the van appears (last 1.1 s: the mirror view, the van across the road ahead)
const BUSV = 9, S4AT = () => SHOTS.find((s) => s.id === "S4").at, brakesT = () => wordT("L05", /^brakes/, 0) - 0.05;
const busRoadX = (t) => { const d = t - brakesT(), v = BUSV, x0 = 200 + v * (Math.min(t, brakesT()) - S4AT()); return d <= 0 ? x0 : x0 + v * (Math.min(d, 0.8) - Math.min(d, 0.8) ** 2 / 1.6); };   // the bus drives at 9 m/s, brakes to a stop in 0.8 s after "brakes"
const MIRT = cam([-0.12, 1.85, 8.4], [-0.24, 2.0, 9.0], 1450);
shot("S4", "L04", (c) => {
  const vanT = c.end - 1.1, wideT = vanT - 1.5, u = c.t, A1 = c.at + 2.3;
  if (c.t < A1) return B.busInt3(camAB(MIRT, B.BUSINT.cams.mirror, (c.t - c.at) / (A1 - c.at), c.t), c.t, { u: busRoadX(u) });
  if (c.t < wideT) return B.busInt3(camAB(cam([0.3, 1.34, 4.6], [0.0, 1.5, 9.0], 880), cam([0.1, 1.3, 1.0], [0.0, 1.1, 9.0], 820), (c.t - A1) / (wideT - A1), c.t), c.t, { u: busRoadX(u) });
  if (c.t < vanT) { const q = (c.t - wideT) / (vanT - wideT); return B.road3(camAB(cam([5.6, 0.8, -5.6], [1.2, 2.0, 1.6], 740), cam([6.4, 0.85, -5.4], [2.4, 2.0, 1.6], 740), q, c.t), c.t, { bus: { u: lerp(-0.6, 1.4, glide(q)) } }); }   // r1 (B6): the whole bus, front included, in frame; it rolls a little
  return B.busInt3(camAB(B.BUSINT.cams.mirror, cam([0.3, 1.42, 5.9], [0.0, 1.55, 9.0], 950), (c.t - vanT) / 1.1, c.t), c.t, { u: busRoadX(u), vanAhead: true });
});
// S5 (L05): the brake (the bus stops, Ed in the mirror, the van across the road); on "masked man" cut to the road: a stocking-mask silhouette steps up, a gun held low
shot("S5", "L05", (c) => {
  const cut = wordT("L05", /^masked/, 0) - 0.25;
  if (c.t < cut) { const q = (c.t - c.at) / (cut - c.at), sk = [brakesT(), 0.05]; return B.busInt3(camAB(B.BUSINT.cams.mirror, cam([0.3, 1.42, 5.9], [0.0, 1.55, 9.0], 950), q, c.t, sk), c.t, { u: busRoadX(c.t), vanAhead: true }); }
  const q = (c.t - cut) / (c.end - cut);
  return push(B.doorShot(c.t, { step: ease(ramp(q, 0.0, 0.55)) }), q, 600, 900, 1.12, -20, 0);   // READ: the designer's doorShot (mask silhouette in Ed's door glass, gun held low, muzzle down)
});
// S6 (L06): inside the van, slits of light, her small hands gripping his (the PLANT); a slow push
shot("S6", "L06", (c) => {
  const p = c.u / c.d, K = camAB(B.VANINT.cams.back, cam([0.08, 0.72, 0.35], [-0.05, 0.52, 3.0], 880), p, c.t);
  return B.vanInt3(K, c.t, {});
});
// S7 (L07): the doors open to night (cold light floods in); her hands slide from his (designer's vanInt3 {apart})
shot("S7", "L07", (c) => {
  const p = c.u / c.d, K = camAB(cam([0.08, 0.72, 0.35], [-0.05, 0.52, 3.0], 880), cam([0.0, 0.7, 0.9], [-0.1, 0.6, 3.0], 820), p, c.t);
  const apart = ease(ramp(c.t, wordT("L07", /^doors$/, 0), wordT("L07", /^hands$/, 0, true)));
  return B.vanInt3(K, c.t, { apart, bump: 1 - 0.8 * apart });
});
// S8 (L08): (a) the hole, the ladder, kids going down into a beam; (b) on "buried": the crane up through the soil
shot("S8", "L08", (c) => {
  const cut = wordT("L08", /^buried$/, 0) - 0.5;
  if (c.t < cut) { const q = (c.t - c.at) / (cut - c.at); return push(B.ladderShot(c.t, { slide: 0, kids: q }), q, 540, 900, 1.08, 0, 20); }   // r1 (B1): kids climbing down, whole bodies
  const q = (c.t - cut) / (c.end - cut), S = B.SOIL.cams;
  return B.soil3(camPath([S.bottom, S.mid, S.top], q, c.t), c.t, {});
});
// S9 (L09): the ladder goes up (designer's ladderShot slides it out of the hatch square); on "lid" the hatch slams (truck3, shake), then dark: batteries thud, dirt pours (sound only)
shot("S9", "L09", (c) => {
  const lidT = wordT("L09", /^lid$/, 0), cut = lidT - 0.3;
  if (c.t < cut) { const q = (c.t - c.at) / (cut - c.at); return push(B.ladderShot(c.t, { slide: ease(ramp(q, 0.1, 0.9)) }), q, 540, 900, 1.1, 0, 30); }
  const slam = ease(ramp(c.t, lidT - 0.05, lidT + 0.12)), K = camAB(cam([0.1, 0.5, 2.1], [0.0, 2.3, 0.95], 820), cam([0.2, 0.6, 2.3], [0.0, 2.3, 0.95], 850), (c.t - cut) / (c.end - cut), c.t, [lidT + 0.06, 0.07]);
  const Ls = B.TRUCK.lights.hatch(c.t).map((L) => ({ ...L, k: L.k * (1 - 0.88 * ramp(c.t, lidT + 0.1, lidT + 0.5)) }));
  return B.truck3(K, c.t, { lights: Ls, kids: "none", lid: 0.95 * (1 - slam), torchHand: false, dirt: ramp(c.t, lidT + 0.3, lidT + 1.4), dust: 0.9, seep: 0.6, ...fanO(c.t) });
});
// S10 (L10): Ed and Mike's four hands flat on the cold lid from below (designer's lidShot), straining, the plate does not move
shot("S10", "L10", (c) => {
  const p = c.u / c.d;
  return push(B.lidShot(c.t, { push: ease(ramp(p, 0.1, 0.7)) }), p, 540, 700, 1.1, 0, 30);
});
// S11 (L11) CALM 2: breathing settles, heads on shoulders, a flashlight on the floor; slow glide, the hold after the line is the felt calm
shot("S11", "L11", (c) => {
  const p = c.u / c.d, K = camPath([TC.calm, cam([0.35, 0.62, 5.7], [-0.7, 0.5, 3.4], 900), cam([0.0, 0.5, 4.6], [-0.8, 0.42, 3.2], 950)], p, c.t);
  return B.truck3(K, c.t, { light: "calm", kids: "calm", seep: 0.08, dust: 0.3, torchHand: false, ...fanO(c.t) });
});
// S12 (L12): the still blade (fanShot, wound down to a standstill)
shot("S12", "L12", (c) => {
  const p = c.u / c.d;
  return push(B.fanShot(c.t, { run: fanSpeed(c.t) > 0.3 ? 1 : 0, a: fanAng(c.t), close: true }), p, 560, 900, 1.16, 10, -10);
});
// S13 (L13) THE TURN: the roof buckles, a post cracks (the wood crack is the sting), dust spills onto Ed
shot("S13", "L13", (c) => {
  const e = c.t - c.at - 0.1, bow = ease(ramp(e, 0, 0.9)), split = ease(ramp(e, 0.05, 0.5)), K = camAB(TC.bowTurn, TC.split, c.u / c.d, c.t, [c.at + 0.1, 0.06]);
  return B.truck3(K, c.t, { light: "bowTurn", kids: "bowTurn", bow, split, seep: 0.15 + 0.85 * bow, dust: 0.9, flick: 1, cards: [edCard([-0.35, 0, 3.0], "front", 0.00098, { look: [0.3, -1], smile: -0.3 })], torchHand: false, ...fanO(c.t) });   // r1 (B3): Ed whole, standing on the floor
});
// S14 (L14): Ed's face lit from below, then on "mattress" he lifts one
shot("S14", "L14", (c) => {
  const mt = wordT("L14", /^mattress$/, 0) - 0.5;
  if (c.t < mt) { const q = (c.t - c.at) / (mt - c.at); return push(B.edUnderShot(c.t, {}), q, 560, 700, 1.14, 0, -10); }   // READ: the designer's edUnderShot (face lit from below)
  const q = (c.t - mt) / (c.end - mt);
  return B.truck3(camAB(TC.lift, cam([0.42, 0.72, 2.45], [-0.1, 1.5, 3.9], 520), q, c.t), c.t, { lights: [B.lamp([0.4, 0.3, 2.7], { dir: [-0.3, 1.4, 0.8], ang: 0.5, k: 2.6, R: 1.6, spill: 0.08 }), B.lamp([0.2, 0.9, 3.2], { k: 0.4, R: 0.9 })], kids: "none", bow: 0.8, split: 0.9, seep: 0.7, cards: [edCard([-0.1, 0.2 + 0.05 * ease(ramp(q, 0, 0.5)), 3.62], "lift", 0.00096, { smile: 0 })], torchHand: false });   // r1 (B3): Ed whole under the mattress
});
// S15 (L15): the mattress stack under the bowing roof; on "shifted" the lid moves and the batteries crash down past them
shot("S15", "L15", (c) => {
  // r1 (B3): the round-2 crash framing: the mattress stack under the hatch, Ed whole (standing, his arm across two kids), the
  // lid moves on "hatch", one battery falls (smear + dirt curtain) and lands clear of them (dust puff + dent)
  const sh = wordT("L15", /^hatch$/, 0), p = c.u / c.d, K = camAB(cam([-0.85, 0.95, 0.35], [0.45, 0.95, 2.7], 640), B.BOOST.crash, p, c.t, [sh + 0.5, 0.08]);
  const fall = (a) => ramp(c.t, sh + a, sh + a + 0.5) ** 2, f0 = fall(0.05), f1 = fall(0.25), bat = (f, A, Bq) => ({ c: [lerp(A[0], Bq[0], f), lerp(A[1], Bq[1], f), lerp(A[2], Bq[2], f)], yaw: 0.3 + 0.4 * f, roll: f < 1 ? 0.6 * f : 0, fall: f > 0.02 && f < 1, land: f >= 1 });
  return B.truck3(K, c.t, { lights: [B.lamp([0.3, 0.9, 1.6], { dir: [-0.2, 1.2, -0.8], ang: 0.5, k: 2.4, R: 1.8, spill: 0.08 }), B.lamp([-0.2, 0.6, 2.2], { k: 0.5, R: 1 })], kids: "none", stack: B.STACK, lid: 0.8 * ease(ramp(c.t, sh - 0.1, sh + 0.3)), brk: ramp(c.t, sh + 0.1, sh + 0.5), dirt: ramp(c.t, sh + 0.2, sh + 0.9), bow: 0.8, split: 0.9, seep: 0.8,
    batts: [f0 > 0.02 ? 1 : 0, f1 > 0.02 ? 1 : 0], battsAt: [bat(f0, [0.15, 2.3, 0.8], [0.25, 0.11, 0.95]), bat(f1, [-0.1, 2.3, 0.7], [-0.35, 0.11, 1.35])], cards: [{ pos: [0.6, 0, 2.9], mpp: 0.00098, build: (L) => B.shieldArt(L), bias: -0.1 }], torchHand: false });
});
// S16 (L16): Ed boosts Mike up; Mike in the narrow wooden box, his fist hits wood on "wood" (designer's boxShot)
shot("S16", "L16", (c) => {
  const wd = wordT("L16", /^wood$/, 0), cut = wd - 0.5;
  if (c.t < cut) { const q = (c.t - c.at) / (cut - c.at), K = camAB(B.BOOST.cam, cam([0.8, 0.5, 2.35], [-0.25, 1.55, 1.0], 520), q, c.t); return B.truck3(K, c.t, { lights: [B.lamp([-0.65, 0.06, 2.1], { dir: [0.5, 1.6, -0.9], ang: 0.5, k: 2.6, R: 1.8, spill: 0.08 }), B.lamp([0.3, 0.8, 1.8], { k: 0.4, R: 1 })], kids: "none", stack: B.STACK, dent: [-0.3, 1.7], lid: 0, vent: false, bow: 0.8, split: 0.9, seep: 0.8, cards: [B.boostCard(K)], torchHand: false }); }   // r1 (B4): Ed in a stirrup on the stack, the boy's legs + feet going up into the hatch
  const q = (c.t - cut) / (c.end - cut);
  return push(B.boxShot(c.t, { hit: ease(ramp(c.t, wd - 0.05, wd + 0.12)) }), q, 540, 1000, 1.08, 0, -20);
});
// S17 (L17): splinters, dirt falling on his face as he digs (boxShot, the fist keeps working)
shot("S17", "L17", (c) => {
  const p = c.u / c.d;
  return push(B.boxShot(c.t, { hit: 1 }), p, 540, 1000, 1.14, 0, -30);
});
// S18 (L18) THE SEND MOMENT: one hard gold ray of 8 pm light down into the opening, dust only in it; held for a breath (sendRay)
shot("S18", "L18", (c) => {
  const p = c.u / c.d, rise = ease(ramp(c.t, c.at + 0.35, c.at + 2.3));
  return push(B.sendRay(c.t, { rise, face: false }), p, 540, 700, 1.1, -18, 24);   // r1 (H7): no stray eye
});
// S19 (L19): Mike's eyes at ground level, the empty evening quarry, nobody (quarryEmpty); the view drifts left then right: he checks for the men
shot("S19", "L19", (c) => {
  const p = c.u / c.d;
  return wrapG(B.quarryEmpty(c.t, {}), 540, 880, lerp(1.0, 1.12, glide(p)), 60 * Math.sin(p * 4.2), 0);
});
// S20 (L20): he reaches back down into the hole
shot("S20", "L20", (c) => {
  const p = c.u / c.d;
  return push(B.rescueFront(c.t, { reach: true }), p, 470, 1300, 1.08, 0, -20);   // r1 (B5): Mike flat on his belly at the rim, one arm reaching down into the hole
});
// S21 (L21) LAST SHOT: Mike catches a small hand and pulls a child up into the light
shot("S21", "L21", (c) => {
  const p = c.u / c.d;
  return push(B.rescueFront(c.t, { pull: ease(ramp(p, 0.1, 0.9)) }), p, 470, 1400, 1.08, 0, -20);   // r1 (H9): everything joined: his arm, her two hands, her head + shoulders
});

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
export const ERRORS = [];   // every shot that threw, with the time: grep the render log for "SHOT ERROR"
export function parts(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t); setInk(1);
  // READ: a frame that throws inside the design module is logged (SHOT ERROR) and the nearest frame that works (<= 0.3 s away) is drawn instead
  let body = null;
  for (const off of [0, -1, 1, -2, 2, -3, 3, -4, 4, -6, 6, -9, 9]) {
    const tt = clamp(t + off / FPS, s.at, s.end - 1e-4);
    try { body = s.fn({ t: tt, u: tt - s.at, d: s.d, at: s.at, end: s.end }); if (off !== 0) console.error(`SHOT ERROR ${s.id} t=${t.toFixed(2)}: drew the frame ${off} instead (${ERRORS.at(-1)?.msg})`); break; }
    catch (e) { setInk(1); if (off === 0) { const msg = String(e?.stack || e).split("\n").slice(0, 2).join(" | "); ERRORS.push({ shot: s.id, t, msg }); console.error(`SHOT ERROR ${s.id} t=${t.toFixed(2)}: ${msg}`); } }
  }
  if (body == null) throw new Error("no drawable frame near " + t + " in " + s.id); setInk(1);
  return { pic: frame(body), cap: captions(t, s.capY ?? 330), shot: s.id };
}
export const draw = (time) => { const p = parts(time); return p.pic + p.cap + "</svg>"; };
export function probe(time) { const s = shotAt(time), ln = lineAtTime(time); let w = null; if (ln) { const u = time - ln.at; for (const q of ln.words) if (u >= q[1]) w = q[0]; } return { t: time, shot: s.id, shotAt: +s.at.toFixed(2), shotEnd: +s.end.toFixed(2), line: ln?.id ?? null, word: w }; }

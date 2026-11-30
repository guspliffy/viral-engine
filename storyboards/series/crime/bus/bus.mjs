// SomeOnesCrime ep 4, The buried school bus, ROUGH DRAFT 1. Full-episode board: timeline from the voice files, 21 shots
// (story-v3.md, SHOTS.md), word-by-word captions in the upper third. Built exactly like The Watcher (wa.mjs): LINE/GAP
// timeline, glide()/camAB/camPath cameras that never stop, parts(t) -> {pic, cap}, TIMELINE, DUR. Renderer: bus-render.mjs,
// mix: bus-mix.mjs, one command: bus-make.sh. Builder only: framings, actions and cues come from story-v3.md + SHOTS.md; where it
// was unclear the simplest reading is marked "READ:".
import { readFileSync, existsSync } from "node:fs";
import { DEPTH_DEFS, n, lerp, clamp, setInk, g, mix } from "../../../../tools/svg2d/lib/oldcel.mjs";
import { card, proj } from "../../../../tools/svg2d/lib/oldcel3d.mjs";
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
const f4 = (v) => (Math.round(v * 1e4) / 1e4).toString();   // r2: full precision (n() rounds to 0.1: that snapped every push by 10 % at once, Sol 53-61)
const wrapG = (svg, cx, cy, k, dx = 0, dy = 0) => `<g transform="translate(${f4(cx + dx)} ${f4(cy + dy)}) scale(${f4(k)}) translate(${-cx} ${-cy})">${svg}</g>`;   // a screen-space "camera" for the flat sets
// a slow push / drift on a screen-composed shot: the camera never stops
const push = (svg, p, cx = 540, cy = 960, k1 = 1.1, dx = 0, dy = 0) => wrapG(svg, cx, cy, lerp(1, k1, glide(p)), dx * p, dy * p);
const black = (a) => (a > 0.001 ? `<rect width="1080" height="1920" fill="#0a0604" opacity="${n(clamp(a))}"/>` : "");

// the two little fans: spin 14 rad/s, one stumble on "stumbled" (L03), winding down to a standstill at "the fans stopped" (L12)
export const FANT = { stumble: wordT("L03", /^stumbled/, 0), stop: LINE.L12.at - 0.05 };
const fanSpeed = (t) => { let s = 1; const a = FANT.stumble - 0.05; if (t > a && t < a + 0.42) s = 1 - 0.9 * Math.sin(PI * (t - a) / 0.42); if (t > FANT.stop) s *= Math.max(0, 1 - (t - FANT.stop) / 0.9) ** 2; return s; };
const fanAng = (t) => { let a = 0; const dt = 1 / 60; for (let x = 0; x < t; x += dt) a += 14 * fanSpeed(x + dt / 2) * Math.min(dt, t - x); return a; };
const fanO = (t) => { const a = fanAng(t), b = clamp((fanSpeed(t) - 0.25) / 0.75); return { fans: [a, a + 1], fanBlur: [b, b] }; };

// the cards of the sheet: Ed / the boy as standing figures in the truck
const edCard = (pos, pose, mpp = 0.001, o = {}) => ({ pos: [pos[0], pos[1] + 800 * mpp, pos[2]], ay: -800, mpp, h: 0.2, bias: -0.1, build: (L) => g((o.shadow ? `<ellipse cx="0" cy="8" rx="280" ry="34" fill="#140c08" opacity="0.55"/>` : "") + B.ed({ pose, dk: L.dk * 0.7, li: L.li, ...o }), { r: o.rot || 0 }) });   // r3: o.rot leans him (feet stay put)   // r2 (Sol 43): o.shadow = a contact shadow under his shoes
// r3 (Sol 24): the pile of mattresses Ed takes the top one from (design px, feet at 0,0; 4 slabs to hip height)
const pileCard = (pos, mpp = 0.00096) => ({ pos, ay: 0, mpp, h: 0.4, bias: -0.14, build: (L) => { let p = `<ellipse cx="0" cy="10" rx="820" ry="40" fill="#140c08" opacity="0.55"/>`; for (let k = 0; k < 4; k++) { const y1 = -k * 170, y0 = y1 - 160, x = 760 - 12 * k, c = mix(["#d8cdb6", "#e6dcc6", "#dcd0b8", "#e6dcc6"][k], "#1a120c", L.dk * 0.6); p += `<path d="M${-x},${y0 + 20}Q${-x},${y0} ${-x + 20},${y0}L${x - 20},${y0}Q${x},${y0} ${x},${y0 + 20}L${x},${y1 - 10}Q${x},${y1} ${x - 20},${y1}L${-x + 20},${y1}Q${-x},${y1} ${-x},${y1 - 10}Z" fill="${c}" stroke="#2a1a10" stroke-width="5"/>`; for (let q = 0; q < 22; q++) if (q % 3 !== 2) { const xx = -x + 30 + (2 * x - 60) * q / 21; p += `<path d="M${xx.toFixed(1)},${y0 + 14}L${xx.toFixed(1)},${y1 - 14}" stroke="${["#7f8fa6", "#9a6a5a"][k % 2]}" stroke-width="7" opacity="0.6"/>`; } } return p; } });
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
  const cut = FANT.stumble + 0.3;   // r3 (Sol 47): the hitch + recovery, then a longer hold on Ed (~0.4 s); r2 (Sol 47): the hitch and its recovery play out, then Ed holds ~0.3 s (the line timing caps it)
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
  const vanT = c.end - 1.1, wideT = vanT - 1.5, u = c.t, A1 = c.at + 2.3, e = c.t - c.at;
  // r2 (Sol 48): in the mirror Ed's eyes are open on the road, one quick blink, then the smile grows (eyes stay open)
  const mirror = { smile: lerp(0.2, 1, ease(ramp(e, 0.8, 1.4))), shut: Math.max(Math.exp(-(((e - 0.55) / 0.06) ** 2)), 0.25 * ease(ramp(e, 1.0, 1.5))), look: [0, 0.15] };
  if (c.t < A1) return B.busInt3(camAB(MIRT, B.BUSINT.cams.mirror, (c.t - c.at) / (A1 - c.at), c.t), c.t, { u: busRoadX(u), mirror });
  if (c.t < wideT) return B.busInt3(camAB(B.BUSINT.cams.mirror, cam([0.1, 1.85, 3.4], [0.0, 0.95, 9.0], 820), (c.t - A1) / (wideT - A1), c.t), c.t, { u: busRoadX(u), mirror });
  if (c.t < vanT) { const q = (c.t - wideT) / (vanT - wideT); return B.road3(camAB(cam([0.4, 1.3, -17.0], [0.0, 1.9, 1.6], 1500), cam([2.8, 1.3, -17.0], [2.4, 1.9, 1.6], 1500), q, c.t), c.t, { bus: { u: lerp(-0.6, 3.4, q), dust: 1 } }); }   // r1 (B6): the whole bus, front included, in frame; it rolls a little   // r2 (Sol 50): a longer lens (wheels match), the bus keeps rolling, a dust wake
  return B.busInt3(camAB(B.BUSINT.cams.mirror, cam([0.3, 1.42, 5.9], [0.0, 1.55, 9.0], 950), (c.t - vanT) / 1.1, c.t), c.t, { u: busRoadX(u), vanAhead: true, mirror: { smile: lerp(1, 0.6, ease(ramp(c.t - vanT, 0, 1))), shut: 0.15, look: [0, 0.1] } });
});
// S5 (L05): the brake (the bus stops, Ed in the mirror, the van across the road); on "masked man" cut to the road: a stocking-mask silhouette steps up, a gun held low
shot("S5", "L05", (c) => {
  const cut = wordT("L05", /^masked/, 0) - 0.25;
  if (c.t < cut) { const q = (c.t - c.at) / (cut - c.at), bt = c.t - brakesT(), tip = bt > 0 ? Math.sin(PI * clamp(bt / 0.7)) * Math.exp(-bt * 1.5) * 1.6 : 0;
    // r2 (Sol 34, 51): continues S4's last camera (no reset), a small push; on "brakes" everyone pitches forward and settles
    // r3 (Sol 34): a real jolt: the camera lurches forward + pitches down on the brake and rocks back, the shake is strong
    const K0 = camAB(cam([0.3, 1.42, 5.9], [0.0, 1.55, 9.0], 950), cam([0.3, 1.45, 6.3], [0.0, 1.5, 9.0], 950), q, c.t, [brakesT(), 0.16]), lj = tip * 0.35;
    return B.busInt3(B.mkCam([K0.C[0], K0.C[1] - 0.1 * lj, K0.C[2] + lj], [K0.C[0] + 3 * K0.f[0], K0.C[1] + 3 * K0.f[1] - 1.2 * lj, K0.C[2] + 3 * K0.f[2] + lj], K0.f3), c.t, { u: busRoadX(c.t), vanAhead: true, tip: clamp(tip), mirror: { smile: lerp(0.6, -0.5, ease(ramp(bt, -0.4, 0.1))), shut: 0, look: [0, 0.1] } }); }
  const q = (c.t - cut) / (c.end - cut);
  return push(B.doorShot(c.t, { step: ease(ramp(q, 0.0, 0.55)), tight: ease(ramp(q, 0.45, 0.62)), gun: ease(ramp(c.t, wordT("L05", /^gun/, 0) - 0.2, wordT("L05", /^gun/, 0) + 0.2)) }), q, 600, 900, 1.12, -20, 0);   // READ: the designer's doorShot (mask silhouette in Ed's door glass, gun held low, muzzle down)
});
// S6 (L06): inside the van, slits of light, her small hands gripping his (the PLANT); a slow push
shot("S6", "L06", (c) => {
  const p = c.u / c.d, K = camAB(B.VANINT.cams.back, cam([0.08, 0.72, 0.35], [-0.05, 0.52, 3.0], 880), p, c.t);
  return B.vanInt3(K, c.t, { bladeOff: 140 * Math.sin(c.t * 0.9), second: { from: [1180, 1700], at: [230, 170], ang: -40, bend: 60 } });   // r2 (Sol 9, 20): the slit's beam drifts across the hands as the van moves; his other hand rests over hers
});
// S7 (L07): the doors open to night (cold light floods in); her hands slide from his (designer's vanInt3 {apart})
shot("S7", "L07", (c) => {
  const p = c.u / c.d, K = camAB(cam([0.08, 0.72, 0.35], [-0.05, 0.52, 3.0], 880), cam([0.0, 0.7, 0.9], [-0.1, 0.6, 3.0], 820), p, c.t);
  const apart = ease(ramp(c.t, wordT("L07", /^doors$/, 0), wordT("L07", /^hands$/, 0, true)));
  // r2 (Sol 20, 21): the right door leaf swings open onto the night on "doors"; his other hand works her fingers loose: the
  // hand on his fingers peels away first, then the one on his thumb
  const door = ease(ramp(c.t, wordT("L07", /^doors$/, 0) - 0.3, wordT("L07", /^doors$/, 0) + 0.6)), aA = ease(ramp(apart, 0, 0.6)), aB = ease(ramp(apart, 0.4, 1)), mv = ease(ramp(apart, 0.3, 0.6));
  return B.vanInt3(K, c.t, { apart, apartAB: [aA, aB], door, bump: 1 - 0.8 * apart, second: { from: [1180, 1700], at: [lerp(230, 150, mv), lerp(170, -60, mv)], ang: lerp(-40, -75, mv), bend: 60, kind: apart > 0.1 && apart < 0.9 ? "grip" : "open" } });
});
// S8 (L08): (a) the hole, the ladder, kids going down into a beam; (b) on "buried": the crane up through the soil
shot("S8", "L08", (c) => {
  const cut = wordT("L08", /^buried$/, 0) - 0.5;
  if (c.t < cut) { const q = (c.t - c.at) / (cut - c.at); return `<rect width="1080" height="1920" fill="#2a1c14"/><g transform="translate(0 260)">${push(B.ladderShot(c.t, { slide: 0, kids: q }), q, 540, 900, 1.08, 0, 20)}</g>`; }   // r3 (Sol 62): the frame sits 260 px lower: the caption band above the hatch is clear   // r1 (B1): kids climbing down, whole bodies
  const q = (c.t - cut) / (c.end - cut), S = B.SOIL.cams;
  void S; return B.soil3(camAB(cam([0.25, -1.75, -7.0], [0.2, -1.75, 2], 1500), cam([0.25, -1.55, -6.2], [0.2, -1.55, 2], 1500), q, c.t), c.t, { open: true });   // r2 (Sol 37): surface, open shaft and truck roof in one frame
});
// S9 (L09): the ladder goes up (designer's ladderShot slides it out of the hatch square); on "lid" the hatch slams (truck3, shake), then dark: batteries thud, dirt pours (sound only)
shot("S9", "L09", (c) => {
  const lidT = wordT("L09", /^lid$/, 0), cut = lidT - 0.3;
  if (c.t < cut) { const q = (c.t - c.at) / (cut - c.at); return `<rect width="1080" height="1920" fill="#2a1c14"/><g transform="translate(0 260)">${push(B.ladderShot(c.t, { slide: ease(ramp(q, 0.1, 0.9)) }), q, 540, 900, 1.1, 0, 30)}</g>`; }
  const slam = ease(ramp(c.t, lidT - 0.05, lidT + 0.12)), K = camAB(cam([0.1, 0.5, 2.1], [0.0, 2.3, 0.95], 820), cam([0.2, 0.6, 2.3], [0.0, 2.3, 0.95], 850), (c.t - cut) / (c.end - cut), c.t, [lidT + 0.06, 0.07]);
  const Ls = B.TRUCK.lights.hatch(c.t).map((L) => ({ ...L, k: L.k * (1 - 0.7 * ramp(c.t, lidT + 0.1, lidT + 0.5)) }));   // r2 (Sol 41): enough light left to see the dirt spill at the seam
  return B.truck3(K, c.t, { lights: Ls, kids: "none", lid: 0.95 * (1 - slam), torchHand: false, dirt: ramp(c.t, lidT + 0.12, lidT + 1.0), dust: 0.9, seep: 0.6, ...fanO(c.t) });
});
// S10 (L10): Ed and Mike's four hands flat on the cold lid from below (designer's lidShot), straining, the plate does not move
shot("S10", "L10", (c) => {
  const p = c.u / c.d;
  return push(B.lidShot(c.t, { push: ease(ramp(p, 0.1, 0.7)) }), p, 560, 700, 1.06, 0, 30);   // r3 (Sol 57): a margin round Ed's outer thumb
});
// S11 (L11) CALM 2: breathing settles, heads on shoulders, a flashlight on the floor; slow glide, the hold after the line is the felt calm
shot("S11", "L11", (c) => {
  const p = c.u / c.d, K = camPath([TC.calm, cam([0.35, 0.62, 5.7], [-0.7, 0.5, 3.4], 900), cam([0.0, 0.5, 4.6], [-0.8, 0.42, 3.2], 950)], p, c.t);
  // r3 (Sol 46): ONE flashlight lying on the boards, its lens on the one beam it throws along the floor toward the kids
  const FP = [0.15, 0.07, 4.95], FD = [-0.28, -0.03, -1], a = proj(K, FP), b = proj(K, [FP[0] + FD[0] * 0.3, FP[1] + FD[1] * 0.3, FP[2] + FD[2] * 0.3]), ang = a && b ? Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / PI + 90 : 0;
  const lights = [B.lamp(FP, { dir: FD, ang: 0.32, k: 2.0, R: 1.6, spill: 0.1 }), B.lamp([0.6, 0.6, 5.4], { k: 0.35, R: 0.9 })];
  const torch = { pos: [FP[0], 0.0, FP[2]], mpp: 0.0006, h: 0.1, bias: -0.2, ay: 0, build: () => g(B.flashlightCard({ on: 1 }), { r: ang, y: -40 }) + `<ellipse cx="0" cy="20" rx="120" ry="22" fill="#120a06" opacity="0.5"/>` };
  return B.truck3(K, c.t, { lights, kids: "calm", seep: 0.08, dust: 0.3, torchHand: false, cards: [torch], dawn: ease(ramp(p, 0.15, 0.85)), settle: ramp(p, 0.0, 0.85), ...fanO(c.t) });   // r2 (Sol 38): the hatch seam greys with daylight while they rest
});
// S12 (L12): the still blade (fanShot, wound down to a standstill)
shot("S12", "L12", (c) => {
  const p = c.u / c.d;
  // r3 (Sol 38): it is day now: a thin sunbeam through the seam slants across the still fan, motes in it
  const mo = Array.from({ length: 26 }, (_, i) => { const v = ((i * 0.6180339) % 1 + c.t * 0.03) % 1, x = lerp(140, 980, v) + 30 * Math.sin(i * 2.1), y = lerp(-20, 1940, v); return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(2 + (i % 3))}" fill="#fff6d8" opacity="0.8"/>`; }).join("");
  return push(B.fanShot(c.t, { run: fanSpeed(c.t) > 0.3 ? 1 : 0, a: fanAng(c.t), close: true }), p, 560, 900, 1.16, 10, -10) + `<path d="M120,-20L160,-20L1010,1940L930,1940Z" fill="#fff1c8" opacity="0.32" style="mix-blend-mode:screen"/><path d="M134,-20L146,-20L975,1940L955,1940Z" fill="#fffbe8" opacity="0.5" style="mix-blend-mode:screen"/>${mo}`;
});
// S13 (L13) THE TURN: the roof buckles, a post cracks (the wood crack is the sting), dust spills onto Ed
shot("S13", "L13", (c) => {
  // r2 (Sol 42, 43): the established roofline first, then it bows; the post splits on "give" with a dust fall; Ed flinches
  // (drops a little, eyes snap up), shoes on the floor with a contact shadow
  // r3 (Sol 42, 43): the roof starts straight; Ed breathes + shifts his weight, looks up as it bows, and on the split he
  // ducks back a step (lean + drop); no flare on his face
  const e = c.t - c.at - 0.1, gv = wordT("L13", /^give/, 0), bow = ease(ramp(e, 0.15, 1.4)), split = ease(ramp(c.t, gv - 0.1, gv + 0.25)), fl = Math.sin(PI * ramp(c.t, gv - 0.05, gv + 0.5)), K = camAB(TC.bowTurn, TC.split, c.u / c.d, c.t, [gv, 0.06]);
  return B.truck3(K, c.t, { light: "bowTurn", kids: "bowTurn", bow, split, seep: 0.15 + 0.85 * bow, dust: 0.4 + 0.6 * split, flick: 0.3, cards: [edCard([-0.27, -0.06 * fl, 3.0 - 0.06 * split], "front", 0.00098, { rot: 2.5 * Math.sin(c.t * 1.4) + 6 * fl, look: [0.3 - 0.2 * split, lerp(-0.2, -1, ease(ramp(c.t, c.at + 0.3, gv)))], smile: -0.3 - 0.3 * fl, shadow: true })], torchHand: false, ...fanO(c.t) });   // r1 (B3): Ed whole, standing on the floor
});
// S14 (L14): Ed's face lit from below, then on "mattress" he lifts one
shot("S14", "L14", (c) => {
  const mt = wordT("L14", /^mattress$/, 0) - 0.5;
  if (c.t < mt) { const q = (c.t - c.at) / (mt - c.at); return push(B.edUnderShot(c.t, {}), q, 560, 700, 1.14, 0, -10); }   // READ: the designer's edUnderShot (face lit from below)
  const q = (c.t - mt) / (c.end - mt);
  return B.truck3(camAB(TC.lift, cam([0.42, 0.72, 2.45], [-0.1, 1.5, 3.9], 520), q, c.t), c.t, { lights: [B.lamp([0.4, 0.3, 2.7], { dir: [-0.3, 1.4, 0.8], ang: 0.5, k: 2.6, R: 1.6, spill: 0.08 }), B.lamp([0.2, 0.9, 3.2], { k: 0.4, R: 0.9 })], kids: "none", bow: 0.8, split: 0.9, seep: 0.7, cards: [edCard([-0.1, 0.0, 3.62], "lift", 0.00096, { smile: 0, up: lerp(-0.4, 1, ease(ramp(q, 0.1, 0.62))) }), pileCard([-0.1, 0.0, 3.5])], torchHand: false });   // r3 (Sol 24): he takes the top mattress off a pile in front of him and lifts it overhead   // r1 (B3): Ed whole under the mattress
});
// S15 (L15): the mattress stack under the bowing roof; on "shifted" the lid moves and the batteries crash down past them
shot("S15", "L15", (c) => {
  // r2 (Sol 23-26, 40): the boost set (stackShot, the same stack + hatch as S16): Ed's and Mike's arms slide the last mattress
  // onto the stack; on "hatch" the steel lid tilts down at one end (a dark gap, dirt), the two batteries drop through it one
  // after the other, land on the stack with a bounce, the kids in the foreground duck
  const sh = wordT("L15", /^hatch$/, 0), p = c.u / c.d, fall = (a) => ramp(c.t, sh + a, sh + a + 0.55);
  // r3 (Sol 23, 26, B7): Ed walks the mattress in (footfalls), Mike takes the far end, the two lower it together; the batteries
  // land on the top mattress inside the shot, bounce, tip and the cable settles before the cut
  return wrapG(B.stackShot(c.t, { carry: ramp(c.t, c.at + 0.05, c.at + 1.45), lower: ramp(c.t, c.at + 1.5, c.at + 2.2), back: ease(ramp(c.t, c.at + 2.25, c.at + 2.6)), lid: 0.5 * ease(ramp(c.t, sh - 0.15, sh + 0.2)), b0: fall(0.05), b1: fall(0.2), duck: ease(ramp(c.t, sh + 0.3, sh + 0.55)) }), 560, 1110, lerp(1.0, 1.06, glide(p)), 0, 0);
});
// S16 (L16): Ed boosts Mike up; Mike in the narrow wooden box, his fist hits wood on "wood" (designer's boxShot)
shot("S16", "L16", (c) => {
  const wd = wordT("L16", /^wood$/, 0), cut = wd - 0.5;
  // r2 (Sol 4, 12, 22): the boost, side-on (boostShot): Ed straightens and pushes, Mike's shoulders go up through the opening
  if (c.t < cut) { const q = (c.t - c.at) / (cut - c.at); return wrapG(B.boostShot(c.t, { lift: ease(ramp(q, 0.12, 0.85)) }), 540, 900, lerp(1.04, 1.12, glide(q)), 0, 0); }
  const q = (c.t - cut) / (c.end - cut);
  return push(B.boxShot(c.t, { hit: c.t < wd ? 0.5 * ramp(c.t, cut, wd) : 0.5 + 0.5 * ramp(c.t, wd, wd + 0.7) }), q, 540, 1000, 1.08, 0, -20);   // r2 (Sol 27): wind-up, one strike on "wood", a plank piece kicks loose, recoil
});
// S17 (L17): splinters, dirt falling on his face as he digs (boxShot, the fist keeps working)
shot("S17", "L17", (c) => {
  const p = c.u / c.d;
  return wrapG(B.boxShot(c.t, { hit: 1, dig: ease(ramp(p, 0, 0.3)), ph0: 0.3 - ((c.end * 1.5) % 1) }), 540, 1000, lerp(1.08, 1.14, glide(p)), 0, -20 - 10 * glide(p));   // r2 (Sol 28, 59): he digs, soil past his cheek; continues the S16 framing (no jump at the cut)
});
// S18 (L18) THE SEND MOMENT: one hard gold ray of 8 pm light down into the opening, dust only in it; held for a breath (sendRay)
shot("S18", "L18", (c) => {
  const p = c.u / c.d, rise = ease(ramp(c.t, c.at + 0.35, c.at + 2.3));
  const open = ease(ramp(c.t, c.at + 0.05, Math.max(c.at + 0.8, wordT("L18", /^light/, 0) + 0.15)));   // r2 (Sol 29): the plug drops, a thin ray widens to full on "light"
  return push(B.sendRay(c.t, { rise, face: false, open }), p, 540, 700, 1.1, -18, 24);   // r1 (H7): no stray eye
});
// S19 (L19): Mike's eyes at ground level, the empty evening quarry, nobody (quarryEmpty); the view drifts left then right: he checks for the men
shot("S19", "L19", (c) => {
  const p = c.u / c.d;
  // r2 (Sol 30, 60): first his eyes just above the dirt sweep left and right, then cut on his eyeline to the empty quarry;
  // the quarry move keeps a margin (scale >= 1.1) so no edge is ever exposed while it drifts
  const cut = c.at + 0.95; if (c.t < cut) { const q = (c.t - c.at) / 0.95; return wrapG(B.eyesAtRim(c.t, { look: Math.sin(q * PI * 1.6) * 0.9 }), 560, 1200, lerp(1.0, 1.04, q), 0, 0); }
  const q = (c.t - cut) / (c.end - cut);
  return wrapG(B.quarryEmpty(c.t, {}), 540, 880, lerp(1.1, 1.18, glide(q)), 40 * Math.sin(q * 3.6), 0);
});
// S20 (L20): he reaches back down into the hole. r2 (Sol 18, 31, 32): side-on at ground level, Mike prone on the dirt (chest +
// hips down, the free palm planted); he looks round, shifts onto the bracing arm, then lowers his hand into the dark
// r3 (Sol 52, 61, B10): ONE camera across S20 + S21 (no reframe at the cut), the brace hand kept clear of the right edge
const rescueCam = (svg, t) => { const a = SHOTS.find((s) => s.id === "S20").at, q = glide((t - a) / (DUR - a)); return wrapG(svg, 560, lerp(1160, 1100, q), lerp(1.2, 1.4, q), 0, 0); };
shot("S20", "L20", (c) => {
  const p = c.u / c.d;
  return rescueCam(B.rescueSide(c.t, { widen: ease(ramp(p, 0.04, 0.42)), reach: ease(ramp(p, 0.42, 1.0)), look: ease(ramp(p, 0, 0.45)) }), c.t);
});
// S21 (L21) LAST SHOT: r3 (Sol 1-3, B8): her first hand rises into his open palm, his fingers close round her wrist, her second
// hand wraps his forearm; he rocks back and draws her up (her elbows bend), she plants a hand on the near lip and gets a knee
// onto the ground; only then his relief
shot("S21", "L21", (c) => {
  const p = c.u / c.d;
  return rescueCam(B.rescueSide(c.t, { reach: 1, look: 1, catchA: ease(ramp(p, 0, 0.26)), catchB: ease(ramp(p, 0.34, 0.56)), pull: ease(ramp(p, 0.36, 0.96)) }), c.t);
});

// captions in short phrases (max 4 words, break after , . ? ! ...)
function autoCap(text) { const w = text.split(/\s+/), out = []; let cur = []; for (const x of w) { cur.push(x); if (cur.length >= 4 || /[,.?!]$/.test(x) || /^…$/.test(x)) { out.push(cur.join(" ")); cur = []; } } if (cur.length) out.push(cur.join(" ")); return out.join("|"); }
// ---------------------------------------------------------------- timeline
SHOTS.forEach((s) => { s.at = s.start ? s.start() : LINE[s.first].at - 0.15; });
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; s.d = s.end - s.at; });
export const TIMELINE = SHOTS.map(({ id, first, at, end }) => ({ id, first, at, end }));
const shotAt = (t) => { let s = SHOTS[0]; for (const q of SHOTS) if (t >= q.at) s = q; return s; };

// r3 (Sol 62, B13): the default upper-third band (y 330) wherever the top is not the action; S8/S9 ladder frames are reframed
// lower so the band is clear above the hatch; S1 sits on her shirt (the dirt thread runs down the top); where the action fills
// the top (S16 strike, S17 dig, S18 the hand + ray) the caption goes in clear space beside it: the bare planks / dark wall
// top-left, never across a hand, forearm or face. A value is a y, or {y, x, width}, or a function of t giving either.
const BESIDE = { y: 250 };   // above the strike / the hole, on the bare planks
const CAPY = { S1: 1640, S16: (t) => (t < wordT("L16", /^wood$/, 0) - 0.5 ? 150 : BESIDE), S17: BESIDE, S18: { y: 520, x: 172, width: 330, wrapAt: 9 } };
for (const q of SHOTS) if (CAPY[q.id] != null) q.capY = CAPY[q.id];
// ---------------------------------------------------------------- captions: upper third, word by word
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; const nxt = i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.02 : 1e9; if (t >= ln.at - 0.04 && t < Math.min(nxt, ln.end + 0.3)) k = ln; }); return k; };
function captions(t, y) {
  const ln = lineAtTime(t); if (!ln) return "";
  const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
  return pi < 0 ? "" : captionSvg(ln.phrases, u, typeof y === "object" ? { ...OPT, ...y } : { ...OPT, y });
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
  const ln = lineAtTime(t), stale = ln && ln.at + ln.len < s.at && t > s.at;   // r2 (Sol 62): a finished line's caption does not run into the next shot
  return { pic: frame(body), cap: stale ? "" : captions(t, typeof s.capY === "function" ? s.capY(t) : s.capY ?? 330), shot: s.id };
}
export const draw = (time) => { const p = parts(time); return p.pic + p.cap + "</svg>"; };
export function probe(time) { const s = shotAt(time), ln = lineAtTime(time); let w = null; if (ln) { const u = time - ln.at; for (const q of ln.words) if (u >= q[1]) w = q[0]; } return { t: time, shot: s.id, shotAt: +s.at.toFixed(2), shotEnd: +s.end.toFixed(2), line: ln?.id ?? null, word: w }; }

// SomeOnesCrime ep 1: Hinterkaifeck. Full-episode board: timeline from the voice files, 29 shots (SHOTS.md), word-by-word captions.
//   node storyboards/series/crime/hinterkaifeck/hk-render.mjs <out.mp4> [--from s --to s] | --stills shots|t1,t2 --dir d
// Builder (no new creative decisions): every shot follows SHOTS.md; interpretations are noted "READ:" in comments.
import { readFileSync, existsSync } from "node:fs";
import { PAL, DEPTH_DEFS, n, lerp, clamp, mix, shade, pp, ell, g, ink, shape, poly, tube, dots, setInk, plane, pz, motes } from "../../../../tools/svg2d/lib/oldcel.mjs";
import { mkCam, proj, card, face3, line3, P3, fillP, h2, toCam } from "../../../../tools/svg2d/lib/oldcel3d.mjs";
import * as X from "../../../../tools/svg2d/lib/crime-hk.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const HK = X.HK;
export const W = 1080, H = 1920, FPS = 30;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const VO = "out/hk-voice", SPEC = JSON.parse(readFileSync("storyboards/series/crime/hinterkaifeck/lines.json", "utf8"));
const KEY = /footsteps|attic|dead|nobody|hatch|weapon|never|alone|none|nothing|gone|barn|smoke|alive|open|flat/i;
const NIGHTBLACK = "#0c0a14";

// ---------------------------------------------------------------- voice: durations + word times (estimate when a take is missing)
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
  if (hw) { const heard = JSON.parse(readFileSync(`${VO}/${ln.id}.words.json`, "utf8")); ln.words = align(ws, heard); ln.len = Math.max(ln.len, heard[heard.length - 1][2]); }
  else ln.words = ws.map((w, i) => [w, i * ln.len / ws.length, (i + 0.9) * ln.len / ws.length]);
  ln.phrases = phrases(ln.words, ln.text, autoCap(ln.text));
}
const GAP = Object.fromEntries(ORDER.map((id) => [id, 0.25]));
GAP.L16 = 0.6;    // held beat after "Who's there?" (S12)
GAP.L24 = 1.2 + 0.15; // black 1.2 s after L23 (S19), the shot of L24 starts 0.15 s before its first word
GAP.L33 = 0.9;    // dry board creak after L32 (S25)
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.at + prev.len + GAP[id] : 0.15; ln.end = ln.at + ln.len; prev = ln; } }
export const LINES_AT = Object.fromEntries(ORDER.map((id) => [id, +LINE[id].at.toFixed(3)]));
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
// absolute time of word matching re in line id (k-th match), start or end; falls back to 50 % of the line
const wordT = (id, re, k = 0, end = false) => { const ln = LINE[id], xs = ln.words.filter((q) => re.test(nw(q[0]))); const x = xs[k] || xs[0]; return ln.at + (x ? x[end ? 2 : 1] : ln.len * 0.5); };
export const DUR = +(LINE.L37.at + (LINE.L37.words[LINE.L37.words.length - 1][2]) + 0.05).toFixed(2);   // S29: hard cut on the last word

// ---------------------------------------------------------------- tools
const ease = (a) => { a = clamp(a); return a * a * (3 - 2 * a); };
const lp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const black = (a) => (a > 0.001 ? `<rect width="1080" height="1920" fill="${NIGHTBLACK}" opacity="${n(clamp(a))}"/>` : "");
const snow = (t, cnt, op = 0.9) => { let s = ""; for (let i = 0; i < cnt; i++) { const x = (h2(i, 1) * 1200 - 60 + 30 * Math.sin(t * 0.9 + i)) , y = ((h2(i, 2) * 2100 + t * (90 + 80 * h2(i, 3))) % 2100) - 90; s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(2 + h2(i, 4) * 4)}" fill="#ffffff" opacity="${n(op * (0.5 + 0.5 * h2(i, 5)))}"/>`; } return s; };
const dustFall = (t, y0, y1, cnt, x0 = 100, x1 = 980) => { let s = ""; for (let i = 0; i < cnt; i++) { const x = x0 + h2(i, 1) * (x1 - x0), y = y0 + ((t * (120 + 80 * h2(i, 2)) + h2(i, 3) * (y1 - y0)) % (y1 - y0)); s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(2 + h2(i, 4) * 3)}" fill="#f2e6c8" opacity="0.85"/>`; } return s; };
const pl = (svg, x, y, z, o = {}) => plane(svg, { x, y, p: pz(z), r: o.r || 0 }, 1, o);
const rect = (x, y, w, h) => pp(x, y, x + w, y, x + w, y + h, x, y + h);
// lantern-hand offsets in design px for a person's lantern arm, relative to the card origin (feet at 0,0)
const lampOff = (p, arm) => { const A = { lampUp: [0.45, 0.18, 0.38, -0.12], lantern: [0.25, 0.62, 0.62, 0.58] }[arm], L = p.bh * 0.95, sho = p.bw * 0.62, hu = (p.hunch || 0) * 30, top = -(p.legH + p.bh), shx = sho * 0.92, shy = top + 34 + hu; return [shx + A[2] * L * 0.55, shy + A[3] * L * 0.55 + 4 + 102]; };
const ANDREAS = { bw: 104, bh: 350, legH: 260, hunch: 0.35 }, VIKTORIA = { bw: 92, bh: 300, legH: 230, hunch: 0 };
// screen light for a lantern carried on a card at pos (mpp = metres per design px)
function lampLight(K, pos, mpp, p, arm, r = 640, k = 1) { const c = card(K, pos, mpp, () => ""); if (!c) return null; const [ox, oy] = lampOff(p, arm); return { x: c.S[0] + ox * c.k, y: c.S[1] + oy * c.k, r: r * clamp(c.k * 900, 0.55, 1.4), k }; }
// people as sorted cards
const cards = (K, list) => list.map((p) => { const c = card(K, p.pos, p.mpp || 0.0026, p.build, p.o || {}); return c; }).filter(Boolean).sort((a, b) => b.z - a.z).map((c) => c.svg).join("");
const backHead = (col, o = {}) => g(shape(pp(-62, -10, -56, -70, -10, -86, 44, -80, 66, -20, 54, 50, 0, 66, -50, 52), col, { seed: o.seed || 4790, jit: 3, w: 3.4 }) + shape(ell(-64, 6, 12, 20, 6), PAL.skin, { seed: 4791, w: 2.6 }) + shape(ell(64, 6, 12, 20, 6), PAL.skin, { seed: 4792, w: 2.6 }), {});
// own boot prints on the -z side (the lib's trail runs behind the house)
function prints(K, a, b, o = {}) {
  const { step = 0.75, upto = 1, seed = 6300 } = o, len = Math.hypot(b[0] - a[0], b[2] - a[2]), N = Math.floor(len / step * upto), dx = (b[0] - a[0]) / len, dz = (b[2] - a[2]) / len; let s = "";
  for (let i = 0; i < N; i++) { const u = i * step, side = i % 2 ? 0.17 : -0.17, cx = a[0] + dx * u - dz * side, cz = a[2] + dz * u + dx * side, fx = dx, fz = dz, rx = -dz, rz = dx;
    const q = (f, r) => [cx + fx * f + rx * r, 0.006, cz + fz * f + rz * r];
    s += face3(K, [q(-0.17, -0.08), q(-0.17, 0.08), q(0.04, 0.1), q(0.17, 0.06), q(0.17, -0.07), q(0.02, -0.09)], i % 3 ? HK.snowD : shade(HK.snowD, 0.2), { seed: seed + i, w: 2.6 }); }
  return s;
}
const DOOR = X.FARM.door, BARN = X.FARM.barnDoor;
const farmGrade = (K, amt, lights = []) => X.nightGrade(lights, amt);

// ---------------------------------------------------------------- shots. fn(c) -> svg body (c.t abs, c.u since shot, c.d shot length)
const SHOTS = [];
const shot = (id, first, last, fn, o = {}) => SHOTS.push({ id, first, last, fn, ...o });

// S1 frame 0 = the eye, held; blink at the end of "alone"; then looks at camera
shot("S1", "L01", "L02", (c) => {
  const K = X.camHatch(c.u, { dur: c.d }), bl = wordT("L01", /^alone$/, 0, true), look = c.t < bl - 0.02 ? [0.7, 0.45] : [0.02, 0.12];
  const blink = c.t > bl - 0.06 && c.t < bl + 0.1 ? 1 : 0;
  return X.setHatch(K, c.t, { eyeAct: { look, blink }, flick: c.t }) + X.nightGrade(X.hatchLights(K), 0.45);
}, { capY: 360 });
// S2 climbing out of the hatch, seen from the floor
shot("S2", "L03", "L03", (c) => {
  // designer fix: seen from inside the attic, Andreas rises out of the hatch toward us, lit from below
  const e = ease(c.u / c.d), y = lerp(-1.25, -0.15, e), C = [0.7, lerp(1.25, 1.15, e), lerp(2.6, 2.3, e)], K = mkCam(C, [0.85, 0.55, 0], 1100), pos = [0.85, y, 0.05], mpp = 0.0026;
  const fig = { pos, mpp, build: () => X.andreas({ arms: ["down", "lampUp"], flick: c.t, e: { look: [0.3, -0.4], lit: 1, mouth: "tight", brow: -0.5 } }) };
  const lamp = lampLight(K, pos, mpp, ANDREAS, "lampUp", 700, 1);
  return X.setAttic(K, c.t, { hollow: 0, extra: [fig], hatchGlow: 0.6 }) + X.nightGrade([lamp].filter(Boolean), 0.6);
}, { capY: 330 });
// S3 the farm small in the dark, one lit window that goes out on "dead"
shot("S3", "L04", "L04", (c) => {
  const e = ease(c.u / c.d), C0 = [-30, 3, -40], T0 = [8, 3, 4], K = mkCam(lp3(C0, T0, 0.2 * e), T0, 1100), z0 = X.FARM ? 0 : 0;
  let s = X.setFarm(K, c.t, { night: 1, lit: 0, smoke: 0, prints: 0 });
  const win = (cx, cy, col) => face3(K, [[cx - 0.28, cy - 0.36, -0.03], [cx + 0.28, cy - 0.36, -0.03], [cx + 0.28, cy + 0.36, -0.03], [cx - 0.28, cy + 0.36, -0.03]], col, { seed: 6900 + cx * 10, w: 3 });
  const dead = wordT("L04", /^dead$/, 0, false), lit = 1 - ease((c.t - dead) / 0.3);
  for (const cx of [1.4, 2.8, 6.2, 7.6]) s += win(cx, 1.55, cx === 6.2 ? mix(HK.nightD, HK.lamp, lit) : HK.nightD);
  const p = proj(K, [6.2, 1.55, -0.03]);
  return s + X.nightGrade(p && lit > 0.05 ? [{ x: p[0], y: p[1], r: 90, k: 0.8 * lit }] : [], 0.5);
}, { capY: 330 });
// S4 dawn crane down to the house front
shot("S4", "L05", "L05", (c) => {
  const e = ease(c.u / c.d), K = mkCam([lerp(-9, -0.5, e), lerp(25, 1.7, e), lerp(-45, -15, e)], [lerp(7, 4.8, e), lerp(7, 2.4, e), 3], 1100);
  return X.setFarm(K, c.t, { prints: 0, smoke: 0 });
}, { capY: 330 });
// S5 the family in the stube
shot("S5", "L06", "L06", (c) => {
  const e = ease(c.u / c.d), z = lerp(1, 1.12, e), W_ = (e_) => e_;
  const seats = [{ fig: X.andreas({ arms: ["hold", "hold"], noHat: true }), x: 420 }, { fig: X.wife({ e: { mouth: "line" } }), x: 600 }, { fig: X.viktoria({ arms: ["hold", "hold"] }), x: 790 }, { fig: X.girl({ e: { look: [-0.8, 0] } }), x: 950, sx: 0.9 }];
  const s = X.stube(c.t, { seats }) + g(X.cradle({}), { x: 1050, y: 1760, sx: 0.8 }) + g(X.witness({ tail: c.t * 2.2 }), { x: 150, y: 612, sx: 0.2 });
  return pl(s, lerp(540, 480, e), lerp(960, 1000, e), z);
}, { capY: 330 });
// S6 old maid looks up, dust sifts, shock on L08
shot("S6", "L07", "L08", (c) => {
  const e = ease(c.u / c.d), shock = ease((c.t - LINE.L08.at) / 0.25) * 1.2;
  const maid = g(X.oldMaid({ arms: ["hold", "hold"], e: { look: [0, -1], mouth: shock > 0.3 ? "o" : "line", shock } }), { x: 520, y: 1700, sx: 0.9 });
  const s = X.stube(c.t, { seats: [] }) + maid + (c.t > LINE.L08.at - 0.3 ? dustFall(c.t, 430, 1100, 18, 380, 700) : "");
  return pl(s, lerp(540, 520, e), lerp(960, 1210, e), lerp(1.1, 3.4, e));
}, { capY: 330 });
// S7 track along the prints toward the door (READ: the lib's trail lies behind the house, so the trail is drawn on the field side)
const TRAIL0 = [-9, 0, -24];
shot("S7", "L09", "L09", (c) => {
  const e = ease(c.u / c.d), dir = [DOOR[0] - TRAIL0[0], 0, DOOR[2] - TRAIL0[2]], L = Math.hypot(dir[0], dir[2]), d = [dir[0] / L, 0, dir[2] / L];
  const along = lerp(-2, 10, e), C = [TRAIL0[0] + d[0] * along + d[2] * 0.7, 0.5, TRAIL0[2] + d[2] * along - d[0] * 0.7], K = mkCam(C, [DOOR[0], 1.1, DOOR[2]], 1100);
  return X.setFarm(K, c.t, { prints: 0 }) + prints(K, TRAIL0, DOOR);
}, { capY: 330 });
// S8 Andreas at the door looks for prints leading away; none
const andreasDown = () => X.andreas({ arms: ["down", "down"], back: true, e: { look: [0, 0.6] } });
shot("S8", "L10", "L10", (c) => {
  const none = wordT("L10", /^none$/, 0), e = ease((c.t - none + 0.3) / 1), K = mkCam([4.0, lerp(1.45, 2.1, e), -0.5], [3.4, lerp(1.0, 1.3, e), -14], 1100);
  return X.setFarm(K, c.t, { prints: 0 }) + prints(K, TRAIL0, [DOOR[0], 0, -1.2]) + cards(K, [{ pos: [4.2, 0, -3.0], mpp: 0.0026, build: andreasDown }]);
}, { capY: 330 });
// S9 relief shot, then night on "Until that night."
shot("S9", "L11", "L12", (c) => {
  // designer fix: the house + Andreas at the door, slow pull back
  const e = ease(c.u / c.d), K = mkCam([lerp(-1, -4, e), lerp(1.6, 2.4, e), lerp(-11, -15, e)], [4, 1.6, 0], 1100), nt = ease((c.t - LINE.L12.at) / 0.5);
  const fig = cards(K, [{ pos: [4.4, 0, -1.4], mpp: 0.0026, build: () => X.andreas({ arms: ["down", "down"], e: { look: [-0.3, 0.2], mouth: "line" } }) }]);
  const day = X.setFarm(K, c.t, { prints: 0 }) + prints(K, TRAIL0, [DOOR[0], 0, -1.2]) + fig;
  if (nt <= 0) return day;
  const night = X.setFarm(K, c.t, { night: 1, prints: 0 }) + prints(K, TRAIL0, [DOOR[0], 0, -1.2]) + fig + X.nightGrade([], 0.5);
  return day + `<g opacity="${n(nt)}">${night}</g>`;
}, { capY: 330 });
// S10 bedroom, push to Andreas's face
shot("S10", "L13", "L13", (c) => {
  const e = ease(c.u / c.d), dust = c.t >= wordT("L13", /^footsteps$/, 0) ? 1 : 0;
  const s = X.bedroom(c.t, { dust, eyesOpen: 1, look: [0, -1] }) + X.nightGrade([{ x: 260, y: 820, r: 700, k: 0.6 }], 0.42);
  return pl(s, lerp(540, 360, e), lerp(960, 1330, e), lerp(1, 2.2, e));
}, { capY: 330 });
// S11 hand + lantern rise into frame, pushes the hatch open
shot("S11", "L14", "L14", (c) => {
  const e = ease(c.u / c.d), K = X.camHatch(0, { from: [0.08, lerp(0.55, 0.95, e), lerp(0.0, 0.3, e)], to: [0.08, lerp(0.55, 0.95, e), lerp(0.0, 0.3, e)], look: [0, 2.6, 1.05], lookTo: [0, 2.6, 1.05] });
  const open = ease((c.u - c.d * 0.35) / (c.d * 0.5)) * 0.6, Y = 2.6, a = open * Math.PI * 0.47, Ll = 0.8;
  const tip = proj(K, [0, Y - Math.sin(a) * Ll - 0.01, 1.2 - Math.cos(a) * Ll]) || [540, 900], rise = ease(c.u / (c.d * 0.35));
  const hx = lerp(700, tip[0] + 40, 0.9), hy = lerp(2150, tip[1] + 40, rise);
  let s = X.setHatch(K, c.t, { eye: false, lamp: false, open, flick: c.t });
  s += tube(pp(hx + 150, 2100, hx + 70, (hy + 2100) / 2, hx, hy + 30), [120, 100, 80], HK.wool, { seed: 8100, w: 4 }) + shape(ell(hx, hy, 52, 44, 9), PAL.skin, { seed: 8101, w: 3 });
  const lx = hx + 150, ly = hy + 120; s += g(X.lantern({ lit: 1, flick: c.t }), { x: lx, y: ly - 50, sx: 1.9, r: 4 * Math.sin(c.t * 3) });
  return s + X.nightGrade([{ x: lx, y: ly + 100, r: 760, k: 1 }, { x: 540, y: 700, r: 600, k: 0.5 }], 0.5);
}, { capY: 330 });
// S12 attic: "Who's there?", beat of silence, hay pressed flat; the cat on the collar beam
const AP = [0.6, 1.2, 1.4];
shot("S12", "L15", "L16", (c) => {
  const orb = ease(c.u / (LINE.L16.at - LINE.L15.at + 1.5)) * 25 * Math.PI / 180, tp = wordT("L16", /^pressed$/, 0) - 0.3, ps = ease((c.t - tp) / 1.6);
  const off = [1.2 - AP[0], 1.5 - AP[1], -2.2 - AP[2]], ca = Math.cos(orb), sa = Math.sin(orb), o2 = [off[0] * ca + off[2] * sa, off[1], -off[0] * sa + off[2] * ca];
  const C0 = [AP[0] + o2[0], AP[1] + o2[1], AP[2] + o2[2]], T0 = [-0.2, 1.4, 4.5], HAY = [1.9, 0.9, 5.6];
  const K = mkCam(lp3(C0, [1.5, 1.2, 2.4], ps), lp3(T0, HAY, ps), 1100), pos = [0.6, 0, 1.4], mpp = 0.0026;
  const fig = { pos, mpp, build: () => X.andreas({ arms: ["down", "lampUp"], back: true, flick: c.t }) };
  const catC = card(K, [-1.5, 2.0, 4.4], 0.0010, () => X.witness({ tail: Math.sin(c.t) * 0.4 }));   // drawn over the rafters (READ: sits on the collar beam, in front of the nearer rafters)
  const hollow = ease((c.t - tp) / 1.5);
  const lamp = lampLight(K, pos, mpp, ANDREAS, "lampUp", 820, 1);
  const cp = proj(K, [-1.5, 2.1, 4.4]);
  return X.setAttic(K, c.t, { hollow, hatchGlow: 0.6, extra: [fig] }) + (catC ? catC.svg : "") + X.nightGrade([lamp, cp && { x: cp[0], y: cp[1], r: 120, k: 0.5 }].filter(Boolean), 0.5);
}, { capY: 330 });
// S13 the newspaper on the snow
shot("S13", "L17", "L17", (c) => {
  const e = ease(c.u / c.d), P = [3.0, 0.04, -3.4], K = mkCam([lerp(1.6, 3.2, e), lerp(1.3, 0.55, e), lerp(-9.5, -5.9, e)], [3.0, 0.1, -3.4], 1100);
  return X.setFarm(K, c.t, { prints: 0 }) + cards(K, [{ pos: P, mpp: 0.0030, build: () => g(X.newspaper({}), { sy: 0.7 }) }]);
}, { capY: 330 });
// S14 empty key nail -> whip -> broken lock on the machine shed door
const wallScene = () => `<rect width="1080" height="1920" fill="${HK.plaster}"/>` + X.nightGrade([], 0) + [0, 1, 2].map((i) => poly(rect(-60, 200 + i * 600, 1200, 70), HK.timber, { seed: 8200 + i, w: 3.4 })).join("") + g(X.keyNail({}), { x: 540, y: 880, sx: 1.7 });
const doorScene = () => `<rect width="1080" height="1920" fill="${HK.plankD}"/>` + Array.from({ length: 8 }, (_, i) => poly(rect(-40 + i * 160, -60, 154, 2040), i % 2 ? HK.plank : mix(HK.plank, HK.plankD, 0.3), { seed: 8210 + i, w: 3.6 })).join("") + poly(rect(-60, 520, 1200, 60), HK.timberD, { seed: 8230, w: 3.4 }) + poly(rect(-60, 1380, 1200, 60), HK.timberD, { seed: 8231, w: 3.4 }) + g(X.brokenLock({ swing: Math.sin(0) }), { x: 540, y: 1000, sx: 1.9 });
shot("S14", "L18", "L18", (c) => {
  const tw = wordT("L18", /^someone$/, 0) - 0.05, dt = c.t - tw, A = (z, o) => pl(wallScene(), 540, 880, z, o), B = (z, o) => pl(doorScene(), 540, 1000, z, o);
  if (dt < 0) { const k = clamp(1 + dt / 0.1); return k > 0 ? A(lerp(lerp(1.0, 1.5, ease((c.t - c.at) / (tw - c.at))), 4.2, k * k), { blur: 8 }) : A(lerp(1.0, 1.5, ease((c.t - c.at) / (tw - c.at)))); }
  const k = clamp(1 - dt / 0.1);
  return k > 0 ? B(lerp(1.0, 5, k * k), { blur: 8 }) : B(lerp(1.0, 1.45, ease((c.t - tw - 0.1) / (c.end - tw - 0.1))));
}, { capY: 330 });
// S15 two-shot at the fence line: neighbour offers, Andreas shakes his head
const fence = (K) => { let s = ""; for (let i = 0; i < 14; i++) { const x = -2 + i * 1.5; s += face3(K, [[x - 0.05, 0, -4], [x + 0.05, 0, -4], [x + 0.05, 1.2, -4], [x - 0.05, 1.2, -4]], HK.timberD, { seed: 8300 + i, w: 3 }); } for (const y of [0.55, 1.0]) s += line3(K, [-2, y, -4], [19, y, -4], { seed: 8330 + y * 10, w: 9, col: HK.timber }); return s; };
shot("S15", "L19", "L19", (c) => {
  const e = ease(c.u / c.d), K = mkCam([lerp(5.6, 6.1, e), 1.35, -9.2], [6.7, 1.15, -4], 1250), sh = Math.sin(c.u * 8) * 6 * clamp(1 - Math.abs(c.u / c.d - 0.55) * 1.4);
  const head = g(X.andreasHead({ mouth: "tight", look: [0.2, 0] }), { r: sh });
  const s = X.setFarm(K, c.t, { prints: 0 }) + fence(K) + cards(K, [{ pos: [6.0, 0, -4.4], mpp: 0.0027, build: () => X.andreas({ arms: ["down", "down"], head }) }, { pos: [7.4, 0, -4.5], mpp: 0.0027, build: () => X.neighbour({ arms: ["reach", "down"], e: { look: [-0.6, 0] } }) }]);
  return s;
}, { capY: 330 });
// S16 Andreas at the window at dusk
shot("S16", "L20", "L20", (c) => {
  const e = ease(c.u / c.d), eyes = { look: [0.7, -0.05], lid: 0.55, mouth: "tight", brow: -0.6 };
  const s = X.stube(c.t, { seats: [] }) + g(X.andreas({ arms: ["down", "down"], noHat: true, e: eyes }), { x: 660, y: 2150, sx: 1.7 }) + X.nightGrade([{ x: 620, y: 700, r: 900, k: 0.7 }, { x: 830, y: 760, r: 380, k: 0.5 }], 0.4);
  return pl(s, lerp(560, 640, e), lerp(1050, 1020, e), lerp(1.05, 1.5, e));
}, { capY: 330 });
// S17 the new maid arrives
shot("S17", "L21", "L21", (c) => {
  const e = clamp(c.u / (wordT("L21", /^last$/, 1, false) - c.at)), x = lerp(-3.2, 3.75, e), pos = [x, 0, -1.3], hid = c.t > wordT("L21", /^also$/, 0) + 0.05 && e > 0.95;
  const K = mkCam([x - 0.1, 1.3, -6.0], [x + 0.5, 1.2, -1.3], 1100), walk = (x * 0.9) % 1, smile = e > 0.55 ? "line" : "line";
  const last = wordT("L21", /^last$/, 1, true), open = clamp(1 - Math.abs(c.t - (last - 0.2)) / 0.4) * (c.t > wordT("L21", /^also$/, 0) ? 1 : 0), closed = c.t > last - 0.12;
  let s = X.setFarm(K, c.t, { prints: 0 });
  if (e > 0.9 && !closed) s += face3(K, [[DOOR[0] - 0.5, 0, -0.05], [DOOR[0] + 0.5, 0, -0.05], [DOOR[0] + 0.5, 2.05, -0.05], [DOOR[0] - 0.5, 2.05, -0.05]], HK.nightD, { seed: 8400, w: 3 });
  const walker = [{ pos, mpp: 0.0026, build: () => X.newMaid({ walk: e < 0.97 ? walk : 0, e: { look: e > 0.5 ? [0, -0.8] : [0.4, 0], mouth: "line" } }) }];
  s += e < 0.985 ? cards(K, walker) : "";
  return s + X.nightGrade([], 0.4) + (closed && c.t < last + 0.2 ? "" : "");
}, { capY: 330 });
// S18 the lantern figures go into the barn
const lanternFig = (pp_, arm) => ({ ...pp_ });
const barnWalk = (K, c, who, t0, t1, off) => {
  const e = clamp((c.t - t0) / (t1 - t0)); if (e <= 0 || e >= 1) return null;
  const pos = [lerp(9.2, BARN[0] + off, e), 0, lerp(-3.4, -0.5, e * e)]; return { pos, who, e };
};
const barnShot = (c, bo, extraBlack = 0) => {
  const d = c.d, e = ease(c.u / d), K = mkCam([lerp(11.5, 12.8, e), 0.8, lerp(-9, -6.8, e)], [BARN[0] - 0.3, 1.5, 0], 1100);
  const t0 = LINE.L22.at + 0.5, v = barnWalk(K, c, "v", t0, t0 + 3.2, -0.5), a = barnWalk(K, c, "a", t0 + 3.2, t0 + 6.4, 0.3);
  const list = [], lights = [];
  if (v) { list.push({ pos: v.pos, mpp: 0.0026, build: () => X.viktoria({ back: true, arms: ["down", "lantern"], walk: (v.pos[0] * 0.8) % 1, flick: c.t }) }); lights.push(lampLight(K, v.pos, 0.0026, VIKTORIA, "lantern", 200, 0.45)); }
  if (a) { list.push({ pos: a.pos, mpp: 0.0026, build: () => X.andreas({ back: true, arms: ["down", "lampUp"], walk: (a.pos[0] * 0.8) % 1, flick: c.t }) }); lights.push(lampLight(K, a.pos, 0.0026, ANDREAS, "lampUp", 200, 0.45)); }
  const s = X.setFarm(K, c.t, { night: 1, prints: 0, barnOpen: bo }) + cards(K, list);
  return s + X.nightGrade(lights.filter(Boolean), 0.55);
};
shot("S18", "L22", "L22", (c) => barnShot(c, 0.3), { capY: 330 });
// S19 the barn door swings shut, then black 1.2 s
shot("S19", "L23", "L23", (c) => {
  const tEnd = LINE.L23.end, shut = ease((c.t - (LINE.L23.at + 0.1)) / Math.max(0.5, LINE.L23.len - 0.4)), K = mkCam([13.4, 0.8, -6.8], [BARN[0] - 0.3, 1.5, 0], 1100);
  const s = X.setFarm(K, c.t, { night: 1, prints: 0, barnOpen: 0.3 * (1 - shut) }) + X.nightGrade([], 0.55);
  return s + black(c.t >= tEnd + 0.05 ? 1 : 0);
}, { capY: 330 });
// S20 black -> the farm at night, very slow push
shot("S20", "L24", "L24", (c) => {
  const e = ease(c.u / c.d), K = mkCam(lp3([-26, 3, -40], [-18, 3, -33], e), [8, 3, 4], 1100);
  return X.setFarm(K, c.t, { night: 1, prints: 0 }) + X.nightGrade([], 0.5) + black(1 - ease(c.u / 0.6));
}, { capY: 330 });
// S21 the cow chewing, then the torn loaf on the stube table
shot("S21", "L25", "L25", (c) => {
  const split = LINE.L25.at + LINE.L25.len * 0.5;
  if (c.t < split) { const e = ease((c.t - c.at) / (split - c.at));
    const s = `<rect width="1080" height="1920" fill="${HK.plankD}"/>` + Array.from({ length: 9 }, (_, i) => poly(rect(i * 130 - 40, 0, 126, 1500), i % 2 ? HK.plank : mix(HK.plank, HK.plankD, 0.3), { seed: 8500 + i, w: 3.4 })).join("") + poly(rect(-60, 1500, 1200, 500), mix(HK.hay, HK.hayD, 0.4), { seed: 8520, w: 3.6 }) + poly(rect(-60, 700, 1200, 50), HK.timberD, { seed: 8521, w: 3.4 }) + poly(rect(-60, 1020, 1200, 50), HK.timberD, { seed: 8522, w: 3.4 }) + g(X.cow({ chew: c.t * 1.6 }), { x: 430, y: 1700, sx: 0.72 });
    return pl(s + X.nightGrade([{ x: 560, y: 1000, r: 1000, k: 0.8 }], 0.4), lerp(540, 700, e), lerp(960, 1330, e), lerp(1, 1.45, e)); }
  const e = ease((c.t - split) / (c.end - split));
  const loaf = g(shape(pp(-150, 0, -120, -45, -30, -60, 60, -30, 90, 0), "#c98a4a", { seed: 8530, jit: 3, w: 3.4 }) + shape(pp(-110, -20, -70, -40, -10, -30, -20, -10), PAL.cream, { seed: 8531, w: 2.4 }), { x: 520, y: 1295, sx: 1.1 }) + g(shape(pp(-80, 0, -50, -35, 10, -40, 70, -20, 80, 0), "#c98a4a", { seed: 8532, jit: 3, w: 3.4 }) + shape(pp(-60, -10, -30, -28, 20, -26, 10, -8), PAL.cream, { seed: 8533, w: 2.4 }), { x: 700, y: 1298, sx: 1.0, r: 8 }) + dots(480, 1280, 280, 24, 14, { seed: 8534, col: "#c98a4a", op: 0.9 });
  return pl(X.stube(c.t, { seats: [] }) + loaf, lerp(540, 600, e), lerp(1100, 1260, e), lerp(1.2, 1.9, e));
}, { capY: 330 });
// S22 smoke rises from the chimney (overcast day)
shot("S22", "L26", "L27", (c) => {
  const e = ease(c.u / c.d), K = mkCam([lerp(-5, -1.5, e), lerp(1.6, 9.5, e), lerp(-15, -13, e)], [3, lerp(3, 10, e), 5], 1100);
  return X.setFarm(K, c.t, { prints: 0, smoke: 1 }) + X.nightGrade([], 0.2);
}, { capY: 330 });
// S23 three neighbours at the barn door, from behind
shot("S23", "L28", "L28", (c) => {
  const e = ease(c.u / c.d), K = mkCam([lerp(15.5, 16.1, e), 1.45, -8], [BARN[0] + 0.2, 1.3, 0], 1100);
  const mk = (seed, cap, beard, arms) => () => X.neighbour({ back: true, arms, head: backHead(cap, { seed }), body: undefined });
  const list = [{ pos: [14.9, 0, -2.2], mpp: 0.0027, build: mk(1, "#4f4a40", 0, ["down", "down"]) }, { pos: [16.4, 0, -2.5], mpp: 0.0027, build: () => X.neighbour({ back: true, arms: ["down", "down"], head: backHead("#3a2f28", { seed: 2 }) }) }, { pos: [18.0, 0, -2.2], mpp: 0.0027, build: () => X.neighbour({ back: true, arms: ["down", "down"], head: backHead("#5a4a3a", { seed: 3 }) }) }];
  const axe = { pos: [16.95, 0, -2.5], mpp: 0.0027, build: () => tube(pp(0, 0, 4, -320, 10, -640), [14, 12, 12], HK.timberD, { seed: 8600, w: 3 }) };
  const hay = { pos: [15.4, 0, -0.5], mpp: 0.0010, build: () => X.hayPile({ seed: 8610, w: 500, h: 220 }) };
  return X.setFarm(K, c.t, { prints: 0, barnOpen: 0.2 }) + cards(K, [...list, axe, hay]) + X.nightGrade([], 0.2);
}, { capY: 330 });
// S24 gendarme at the desk, then the four suspect portraits pinned on a board
const portrait = (k, x, y, shadow) => {
  let h = "";
  const card_ = poly(rect(-190, -250, 380, 500), mix(PAL.cream, "#e8dcc4", 0.5), { seed: 8700 + k, w: 3.6 }) + poly(rect(-170, -230, 340, 460), mix(HK.plasterS, HK.plaster, 0.5), { seed: 8710 + k, w: 2.4 });
  if (k === 0 || k === 3) h = g(X.neighbourHead({ look: [0.1, 0], mouth: "line" }, { seed: 4700 + k * 50, beard: k ? "#7a6a58" : "#4a3430", cap: k ? "#3a4a44" : "#4f4a40" }), { x: 0, y: 20, sx: 2.2 }) + shape(pp(-170, 250, -150, 140, -60, 110, 60, 110, 150, 140, 170, 250), k ? "#5f7a5a" : "#6b5238", { seed: 8720 + k, w: 3 });
  if (k === 1) h = shape(pp(-170, 250, -150, 140, -60, 110, 60, 110, 150, 140, 170, 250), "#3a3446", { seed: 8730, w: 3 }) + g(X.neighbourHead({ look: [0.3, 0.1], mouth: "tight" }, { seed: 4900, beard: "#2a2220", cap: "#2a2430" }), { x: 0, y: 10, sx: 2.1 }) + poly(pp(-120, 150, -70, 50, -30, 110, -20, 190), "#3a3446", { seed: 8731, w: 3 }) + poly(pp(120, 150, 70, 50, 30, 110, 20, 190), "#3a3446", { seed: 8732, w: 3 });   // collar up
  if (k === 2) h = shape(pp(-170, 250, -150, 150, -60, 120, 60, 120, 150, 150, 170, 250), "#2b2430", { seed: 8740, w: 3 }) + shape(ell(0, 30, 70, 82, 10), "#2b2430", { seed: 8741, w: 3 }) + shape(pp(-80, -30, -70, -110, 0, -130, 70, -110, 80, -30, 0, -50), "#2b2430", { seed: 8742, w: 3 });   // soldier silhouette
  const sh = shadow ? `<rect x="-170" y="-230" width="340" height="460" fill="${HK.nightD}" opacity="0.5"/>` : "";
  return g(card_ + h.replace("<g", "<g") + sh + shape(ell(0, -236, 14, 14, 8), PAL.rust, { seed: 8750 + k, w: 2.6 }), { x, y });
};
const POS = [[290, 640], [790, 640], [290, 1250], [790, 1250]];
const boardBg = () => `<rect width="1080" height="1920" fill="${mix(HK.plank, HK.plankD, 0.4)}"/>` + Array.from({ length: 6 }, (_, i) => poly(rect(-40, i * 330 - 20, 1160, 322), i % 2 ? HK.plank : mix(HK.plank, HK.plankD, 0.35), { seed: 8760 + i, w: 3.2 })).join("");
shot("S24", "L29", "L31", (c) => {
  const t30 = LINE.L30.at - 0.05;
  if (c.t < t30) { const e = ease((c.t - c.at) / (t30 - c.at));
    const desk = `<rect width="1080" height="1920" fill="${HK.plaster}"/>` + g(X.gendarme({ arms: ["hold", "hold"] }), { x: 540, y: 1580, sx: 1.0 }) + poly(pp(-100, 1380, 1180, 1380, 1180, 1500, -100, 1500), HK.timber, { seed: 8800, w: 4 }) + poly(pp(-100, 1500, 1180, 1500, 1180, 1960, -100, 1960), HK.timberD, { seed: 8801, w: 4 }) + [0, 1, 2, 3, 4].map((i) => poly(pp(180 + i * 4, 1350 - i * 14, 460 + i * 4, 1352 - i * 14, 470 + i * 4, 1388 - i * 14, 190 + i * 4, 1388 - i * 14), PAL.cream, { seed: 8810 + i, w: 2.6 })).join("") + poly(pp(640, 1370, 900, 1360, 920, 1400, 660, 1410), PAL.cream, { seed: 8820, w: 2.6 });
    return pl(desk, 540, lerp(1000, 940, e), lerp(1, 1.18, e)); }
  const tN = wordT("L30", /^neighbou?r$/, 0) - 0.25, tS = wordT("L30", /^stranger$/, 0) - 0.25, tH = wordT("L30", /^husband/, 0) - 1.1, tA = LINE.L31.at - 0.2;
  const keys = [[0, 540, 960, 1.0], [tN, ...POS[0], 2.3], [tS, ...POS[1], 2.3], [tH, ...POS[2], 2.3], [tA, 540, 960, 1.0]];
  let cur = keys[0]; for (const k of keys) if (c.t >= k[0]) cur = k; const prev = keys[Math.max(0, keys.indexOf(cur) - 1)], a = ease((c.t - cur[0]) / 0.28);
  const x = lerp(prev[1], cur[1], a), y = lerp(prev[2], cur[2], a), z = lerp(prev[3], cur[3], a) * (1 + 0.04 * ease((c.t - c.at) / c.d));
  const board = boardBg() + POS.map((p, i) => portrait(i, p[0], p[1], i === 1 || i === 3)).join("");
  return pl(board, x, y, z);
}, { capY: 330 });
// S25 black 0.3 s, then the empty attic, dust, slow push to the floor
shot("S25", "L32", "L32", (c) => {
  const e = ease(c.u / (c.d + 0.9)), K = mkCam([lerp(1.2, 0.9, e), lerp(1.5, 0.45, e), lerp(-2.2, 0.6, e)], [lerp(-0.2, 0.2, e), lerp(1.2, 0.0, e), 4.5], 1100);
  return X.setAttic(K, c.t, { hollow: 0, hatchGlow: 0.3 }) + X.nightGrade([{ x: 540, y: 1200, r: 900, k: 0.5 }], 0.55) + `<g opacity="0.8">${motes(c.t, 11, 24, { col: "#f2e6c8" })}</g>` + black(1 - ease((c.u - 0.3) / 0.15));
}, { capY: 330 });
// S26 the workers lift the boards; the bundle; then the hatch with an empty slit
shot("S26", "L33", "L34", (c) => {
  const cut = LINE.L34.at - 0.02;
  if (c.t >= cut) { const K = X.camHatch(0, { dur: 6 }); return X.setHatch(K, c.t, { eye: false, flick: c.t }) + X.nightGrade(X.hatchLights(K), 0.45); }
  const e = ease((c.t - c.at) / (cut - c.at)), K = mkCam([lerp(0.4, -0.6, e), lerp(2.2, 1.3, e), lerp(-1.2, 0.2, e)], [-0.8, 0, lerp(2.4, 2.2, e)], 1100);
  const lift = ease((c.t - c.at - 0.6) / 1.4) * 80 * Math.PI / 180, X0 = -1.3, X1 = -0.5, Z0 = 1.6, Z1 = 3.0;
  let s = X.setAttic(K, c.t, { hollow: 0, hatchGlow: 0.2 });
  s += fillP(P3(K, [[X0, 0.004, Z0], [X1, 0.004, Z0], [X1, 0.004, Z1], [X0, 0.004, Z1]]), HK.nightD);
  for (const x of [X0 + 0.04, X1 - 0.04]) s += face3(K, [[x - 0.04, 0.004, Z0], [x + 0.04, 0.004, Z0], [x + 0.04, 0.004, Z1], [x - 0.04, 0.004, Z1]], HK.timber, { seed: 8900 + x * 10, w: 3 });
  const bun = card(K, [-0.9, 0.0, 2.3], 0.0017, () => X.bundle({}), { r: -4 }); if (bun) s += bun.svg;
  // two boards hinged on the outer joists, rotating up
  const board = (xh, dir, seed) => { const q = (d, z) => [xh + dir * Math.cos(lift) * d, Math.sin(lift) * d, z]; return face3(K, [q(0, Z0), q(0.8, Z0), q(0.8, Z1), q(0, Z1)], HK.plank, { seed, w: 3.6 }) + line3(K, q(0.4, Z0), q(0.4, Z1), { seed: seed + 1, w: 2.6, col: PAL.red }); };
  s += board(X0, 1, 8910) + board(X1, -1, 8920);
  // designer fix: no worker hands (they read as posts); the boards lift on their own
  return s + X.nightGrade([{ x: 520, y: 1050, r: 900, k: 0.6 }], 0.3);
}, { capY: 330 });
// S27 the empty farm, snow, pull back to wide
shot("S27", "L35", "L35", (c) => {
  const e = ease(c.u / c.d), K = mkCam([lerp(2.0, -14, e), lerp(2.2, 4.5, e), lerp(-10, -40, e)], [lerp(6, 8, e), 3, 4], 1100);
  return X.setFarm(K, c.t, { prints: 0, smoke: 0 }) + X.nightGrade([], 0.25) + snow(c.t, 60);
}, { capY: 330 });
// S28 modern hatch, closed, hall at night with a phone glow
const modernCam = (t, z) => X.camHatch(t, { from: [0.0, 1.3, -0.3], to: [0.0, 1.3, -0.3], look: [0, 2.6, 0.9], lookTo: [0, 2.6, 0.9] });
shot("S28", "L36", "L36", (c) => {
  const K = modernCam(0);
  return X.setHatch(K, c.t, { modern: true, open: 0 }) + X.nightGrade([{ x: 540, y: 2150, r: 700, k: 0.5 }], 0.82);
}, { capY: 330 });
// S29 the hatch hangs open; dust motes; push in 3 %
shot("S29", "L37", "L37", (c) => {
  const e = ease(c.u / c.d), K = X.camHatch(0, { from: [0, lerp(1.3, 1.5, e) , lerp(-0.3, -0.25, e)], to: [0, lerp(1.3, 1.5, e), lerp(-0.3, -0.25, e)], look: [0, 2.6, 0.9], lookTo: [0, 2.6, 0.9] });
  return X.setHatch(K, c.t, { modern: true, open: 1 }) + X.nightGrade([{ x: 540, y: 2150, r: 700, k: 0.5 }], 0.8);
}, { capY: 330 });

// captions in short phrases (max 4 words, break after , . ? ! ...) so every phrase shows at house size
function autoCap(text) { const w = text.split(/\s+/), out = []; let cur = []; for (const x of w) { cur.push(x); if (cur.length >= 4 || /[,.?!]$/.test(x)) { out.push(cur.join(" ")); cur = []; } } if (cur.length) out.push(cur.join(" ")); return out.join("|"); }
// ---------------------------------------------------------------- timeline
SHOTS.forEach((s, i) => { s.at = i === 0 ? 0 : LINE[s.first].at - 0.15; });
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; s.d = s.end - s.at; });
export const TIMELINE = SHOTS.map(({ id, first, last, at, end, capY }) => ({ id, first, last, at, end, capY }));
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
export function parts(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t); setInk(1);
  const body = s.fn({ t, u: t - s.at, d: s.d, at: s.at, end: s.end }); setInk(1);
  return { pic: frame(body), cap: captions(t, s.capY ?? 330), shot: s.id };
}
export const draw = (time) => { const p = parts(time); return p.pic + p.cap + "</svg>"; };
export function probe(time) { const s = shotAt(time), ln = lineAtTime(time); let w = null; if (ln) { const u = time - ln.at; for (const q of ln.words) if (u >= q[1]) w = q[0]; } return { t: time, shot: s.id, shotAt: +s.at.toFixed(2), shotEnd: +s.end.toFixed(2), line: ln?.id ?? null, word: w }; }

// Legend: The Tiger at the Door (Korea), code-drawn ROUGH DRAFT (shot list: SHOTS.md, lines: lines.json, music: Sol, project files tiger-door/sol-music).
//   node storyboards/series/legend/tiger-door/tg-render.mjs <out.mp4> [--from s --to s]   (one export, with subtitles; no banner)
// Voice-led like kp.mjs: every line starts after the previous line's last sound + a gap; no voice is cut off.
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as KOR from "../../../../tools/svg2d/lib/legend-korea.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { lerp, clamp, tr, ease, blinkAmt, n } = L;

export const W = 1080, H = 1920, FPS = 30;
const VO = "out/legend-tiger/vo", SPEC = JSON.parse(readFileSync("storyboards/series/legend/tiger-door/lines.json", "utf8"));
const KEY = /tiger|hand|open|knock/i;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

// ---------------------------------------------------------------- voice: lengths, mouth envelopes, word times
function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
export const DEV = process.env.TG_DEV === "1";          // dev only: stand-in timing for takes that are not written yet
export const CUTS = {};                                  // no take is trimmed
export const LINE = Object.fromEntries(SPEC.lines.map(([id, who, text]) => [id, { id, who, text }]));
for (const ln of Object.values(LINE)) {
  ln.cuts = [];
  if (!existsSync(`${VO}/${ln.id}.words.json`)) {
    if (!DEV) throw new Error("missing voice " + ln.id);
    const ws = ln.text.split(/\s+/), tt = ws.map((w, i) => [w, i * 0.4, i * 0.4 + 0.35]);
    ln.dur = ws.length * 0.4; ln.env = new Array(Math.ceil(ln.dur * FPS)).fill(0.4); ln.words = tt; ln.phrases = phrases(ln.words, ln.text, SPEC.captions?.[ln.id]); ln.len = ln.dur; continue;
  }
  let { sr, s } = readWav(`${VO}/${ln.id}.wav`);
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
  ln.words = align(ln.text.split(/\s+/), JSON.parse(readFileSync(`${VO}/${ln.id}.words.json`, "utf8")).map(([w, a, b]) => [w, ln.shift(a), ln.shift(b)]));
  ln.phrases = phrases(ln.words, ln.text, SPEC.captions?.[ln.id]);
  ln.len = Math.max(last, ln.words[ln.words.length - 1][2]);   // the last sound, or the last word as Whisper heard it
}
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
// the k-th (0-based) word starting with w
const wordAt = (ln, w, k = 0) => { let xs = ln.words.filter((q) => nw(q[0]) === w); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); const x = xs[k]; if (!x) throw new Error("no word " + w + " in " + ln.id); return x[1]; };
const wordEnd = (ln, w, k = 0) => { const xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); return xs[k][2]; };

// order and the breath between lines (seconds after the previous line's last sound); scene changes get more air
export const ORDER = SPEC.lines.map((l) => l[0]);
const SCENE = new Set(["L04", "L06", "L11", "L23", "L27"]);
const GAP = Object.fromEntries(ORDER.map((id) => [id, SCENE.has(id) ? 0.4 : 0.18]));
GAP.L02 = 0.25; GAP.L19 = 0.55; GAP.L29 = 0.3; GAP.L30 = 0.3;   // the footsteps leave before "Until"; the modern knock before the voice
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.end + GAP[id] : 0.35; ln.end = ln.at + ln.len; prev = ln; } }   // L01 after the first knock
export const DUR = +(LINE.L30.at + LINE.L30.len + 0.75).toFixed(2);   // hard end: the striped hand lands after the last word (Sol r2), then cut
export const TL_LINES = ORDER.map((id) => LINE[id]);
const prevEnd = (id) => { const i = ORDER.indexOf(id); return i ? LINE[ORDER[i - 1]].end : 0; };

// ---------------------------------------------------------------- faces (captions keep clear of them)
let FACES = [];
const face = (f, pad = 10) => { if (f && f.r) FACES.push({ x: f.x, y: f.y, r: f.r + pad }); };
const T_ = (c, st, t) => { const o = KOR.tiger(c, st, t); face(o.face, 20); return o.svg; };
const M_ = (c, st, t) => { const o = KOR.mother(c, st, t); face(o.face); return o.svg; };
const B_ = (c, st, t) => { const o = KOR.boy(c, st, t); face(o.face); return o; };
const S_ = (c, st, t) => { const o = KOR.sister(c, st, t); face(o.face); return o.svg; };
const talkAt = (ln, lu) => clamp(ln.env[Math.round(lu * FPS)] ?? 0);
const bl = (t, seed = 0) => blinkAmt(t, [0.6 + seed, 2.1 + seed * 1.7, 3.9 + seed, 5.5 + seed * 0.6, 7.7 + seed]);
const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${KOR.defs()}${inner}${KOR.grade()}${KOR.vignette()}`;
const HO = KOR.HOUSE, HI = KOR.HILLS, WE = KOR.WELL;
const push = (c, u, dz = 0.05, dy = 0) => ({ ...c, z: c.z + u * dz, y: c.y + u * dy });
// a knock: the raised paw taps at the given times (seconds of shot time)
const knockAt = (u, ts) => 1 - 0.35 * Math.max(0, ...ts.map((k) => Math.max(0, 1 - Math.abs(u - k) / 0.12)));
export const KNOCKS = [];   // absolute knock times for the mix

// ---------------------------------------------------------------- shots
const SHOTS = [];
const shot = (id, line, off, fn) => SHOTS.push({ id, line, off, fn });
const LN = (id) => LINE[id], WD = (id, w, k = 0) => LINE[id].at + wordAt(LINE[id], w, k);
const T = (id) => LINE[id].at;

// 1 FRAME 0 (F1), held, slow push: "mother" from behind knocking with a striped paw, a tail under the hem
const K0 = [0.2, 1.7, 3.4]; KNOCKS.push(...K0);
shot("1", "L01", () => 0, (u) => { KOR.mood("night"); const c = { ...HO.cam.outsideBack, z: HO.cam.outsideBack.z + u * 0.09 }, s = KOR.house(c, u, {});
  return s.back + T_(c, { ...HO.stand, back: 1, dress: 1, knock: knockAt(u, K0), tail: 1, rim: 1, warm: 0.25, ears: 0.5 }, u) + s.front; });
// 1b L02 closer, still from behind; the tail flicks
shot("1b", "L02", () => T("L02") + 0.6, (u, x) => { KOR.mood("night"); const c = push(HO.cam.outsideClose, u, 0.06), s = KOR.house(c, x.t, {});
  return s.back + T_(c, { ...HO.stand, back: 1, dress: 1, knock: knockAt(x.t, K0), tail: 1, rim: 1, warm: 0.3, ears: 0.5, turn: 0.1 }, x.t) + s.front; });
// 2 L03 the head turns: whiskers, one yellow eye under the scarf
shot("2", "L03", () => T("L03") - 0.05, (u, x) => { KOR.mood("night"); const c = push(HO.cam.outsideClose, u, 0.035), s = KOR.house(c, u, {});
  return s.back + T_(c, { ...HO.stand, back: 1, dress: 1, knock: 0.6, tail: 1, turn: ease(clamp((u - 0.3) / 1.6)), grin: 0.4 * ease(clamp((u - 0.8) / 0.6)), rim: 1, warm: 0.3, glint: 1, ears: 0.5 }, u) + s.front; });
// 3 L04 dawn: the real mother at the open door, basket on her hip, the kids inside
const dawnCam = { x: 0.1, y: 1.15, z: 2.9, h0: 1100 };
function dawn(c, u, o) {
  const kidsCam = { inside: true, x: c.x, y: c.y, z: c.z, h0: c.h0 };
  const inner = B_(kidsCam, { X: 0.18, Y: HO.base, Z: 7.5, dir: -1, nod: o.nod ?? 0, blink: bl(u) }, u).svg + S_(kidsCam, { X: 0.5, Y: HO.base, Z: 7.6, dir: -1, hold: 1, worry: 0.5, blink: bl(u, 0.4) }, u);
  const s = KOR.house(c, u, { open: 1, glow: 0.35, inside: inner });
  return s.back + M_(c, { X: -0.75, Z: 5.9, dir: 1, point: o.point ?? 0, talk: o.talk ?? 0, hip: 1, cakes: 5, blink: bl(u, 0.2), smile: o.smile ?? 0.3 }, u) + s.front;
}
shot("3", "L04", () => T("L04") - 0.1, (u) => { KOR.mood("dawn"); return dawn(push({ ...dawnCam, x: -0.2 }, u, 0.05), u, {}); });
// 3b L05 the rule: she points; push in on her
shot("3b", "L05", () => T("L05") - 0.05, (u, x) => { KOR.mood("dawn"); const c = { ...dawnCam, x: -0.45, z: 3.5 + u * 0.06 };
  return dawn(c, u, { point: ease(clamp(u / 0.4)), talk: talkAt(x.ln, x.lu), smile: 0, nod: x.lu > 2.4 ? 6 : 0 }); });
// 4 L06 dusk hills, she is small on the ridge path; a striped shape steps out ahead
shot("4", "L06", () => T("L06") - 0.1, (u, x) => { KOR.mood("dusk"); const c = push(HI.cam.wide, u, 0.04), s = KOR.hills(c, u, {});
  const st0 = WD("L06", "something") - x.ln.at - u + u, step = ease(clamp((x.lu - (WD("L06", "something") - x.ln.at) + 0.2) / 1.1)), mw = ease(clamp(u / 2.6));
  return s.back + M_(c, { ...HI.mother, X: HI.mother.X - 0.6 * (1 - mw), dir: 1, basket: 1, cakes: 5, walk: mw < 1 ? (u * 0.9) % 1 : null, scarf: 1 }, u) + (step > 0 ? T_(c, { ...HI.tiger, X: HI.tiger.X + 2.4 * (1 - step), pose: "stand4", dir: -1, walk: step < 1 ? (u * 1.1) % 1 : null }, u) : "") + s.front; });
// 5 L07 the tiger's face, close, polite and hungry, paw held out
shot("5", "L07", () => T("L07") - 0.05, (u, x) => { KOR.mood("dusk"); const c = push(HI.cam.face, u, 0.07), s = KOR.hills(c, u, { hill: 1, sun: false });
  return s.back + T_(c, { ...HI.tiger, pose: "stand4", dir: 1, turn: 1, grin: 0.7, talk: talkAt(x.ln, x.lu), reach: ease(clamp((u - 1.5) / 0.6)) * 0.9, glint: 0.6, blink: bl(u) }, u) + s.front; });
// 6 L08 a cake per hill (two pictures)
shot("6", "L08", () => T("L08") - 0.05, (u) => { KOR.mood(1.3); const c = push(HI.cam.two, u, 0.05), s = KOR.hills(c, u, { hill: 1 });
  return s.back + M_(c, { X: -0.75, Z: 7, dir: 1, basket: 1, cakes: 3, give: 1, worry: 1, scarf: 1 }, u) + T_(c, { X: 0.95, Z: 7, pose: "stand4", dir: -1, grin: 1, reach: 0.7 }, u) + s.front; });
shot("6b", "L08", () => WD("L08", "hill") - 0.05, (u) => { KOR.mood(1.7); const c = push({ ...HI.cam.two, x: HI.cam.two.x + 0.3 }, u, 0.05), s = KOR.hills(c, u, { hill: 2 });
  return s.back + M_(c, { X: -0.75, Z: 7, dir: 1, basket: 1, cakes: 1, give: 1, worry: 1, scarf: 1 }, u) + T_(c, { X: 0.95, Z: 7, pose: "stand4", dir: -1, grin: 1, reach: 0.7 }, u) + s.front; });
// 7 L09 the empty basket and her scarf on the path
shot("7", "L09", () => T("L09") - 0.1, (u) => { KOR.mood("night"); const c = push(HI.cam.ground, u, 0.07), s = KOR.hills(c, u, { hill: 2, moon: [760, 300, 110], lights: 1 });
  return s.back + KOR.basketProp(c, { ...HI.basket, scarf: 0 }) + s.front; });
// 8 L10 pulling on her jacket against the moon; then down toward the house lights
shot("8", "L10", () => T("L10") - 0.05, (u) => { KOR.mood("night"); const c = push(HI.cam.moon, u, 0.04), s = KOR.hills(c, u, { hill: 3, moon: [540, 800, 350] });
  return s.back + KOR.sil(KOR.tiger(c, { X: 0.3, Z: 7, pose: "upright", back: 0, dress: lerp(0, 1, ease(clamp((u - 0.2) / 1.8))), turn: 0, tail: 1, dir: 1, ears: 0.5 }, u).svg) + s.front; });
shot("8b", "L10", () => WD("L10", "walked") - 0.1, (u) => { KOR.mood("night"); const c = HO.cam.outsideWide, s = KOR.house(c, u, { glow: 1 });
  return s.back + T_(c, { ...HO.stand, Z: HO.stand.Z - 1.4 + u * 0.5, back: 1, dress: 1, tail: 1, rim: 0.6, ears: 0.5 }, u) + s.front; });
// 9 L11 inside: the kids by the lamp, the rule
shot("9b", "L11", () => WD("L11", "if") - 0.1, (u) => { KOR.mood("inside"); const c = push({ ...HO.cam.insideRoom, z: HO.cam.insideRoom.z + 1.1 }, u, 0.06), s = KOR.house(c, u, { flicker: 1 });
  return s.back + S_(c, { ...HO.in.sister, dir: 1, sit: 1, worry: 0.8, look: 0.6, blink: bl(u, 0.3) }, u) + B_(c, { ...HO.in.boy, dir: 1, sit: 1, look: 0.7, sus: 0.6, blink: bl(u) }, u).svg + s.front; });
shot("9", "L11", () => T("L11") - 0.1, (u) => { KOR.mood("inside"); const c = push(HO.cam.insideRoom, u, 0.05), s = KOR.house(c, u, { flicker: 1 });
  return s.back + S_(c, { ...HO.in.sister, dir: 1, sit: 1, worry: 0.6, blink: bl(u, 0.3) }, u) + B_(c, { ...HO.in.boy, dir: 1, sit: 1, look: 0.4, blink: bl(u) }, u).svg + s.front; });
// 10 L12 the paper door from inside: a woman's shadow, knocking
const K1 = () => [T("L12") - 0.55, T("L12") - 0.25];
shot("10", "L12", () => T("L12") - 0.8, (u, x) => { KOR.mood("inside"); const c = push(HO.cam.insideDoor, u, 0.05), s = KOR.house(c, u, { shadow: { kind: "woman", x: 0, knock: knockAt(x.t, K1()) } });
  return s.back + s.front; });
// 11 L13 the boy at the door, suspicious
const DOORC = { ...HO.cam.insideDoor, x: HO.cam.insideDoor.x - 0.18 };
const atDoor = (c, u, o, x) => { const b = B_(c, { ...HO.in.atDoor, dir: 1, sus: o.sus ?? 1, shock: o.shock ?? 0, poke: o.poke ?? 0, latch: o.latch ?? 0, talk: x && x.ln.who === "K" ? talkAt(x.ln, x.lu) : 0, blink: bl(u), reachTo: o.reachTo }, u); return b.svg; };
shot("11", "L13", () => T("L13") - 0.05, (u, x) => { KOR.mood("inside"); const c = push(DOORC, u, 0.06), s = KOR.house(c, u, { shadow: { kind: "woman", x: 0.1, knock: 0 } });
  return s.back + atDoor(c, u, {}, x) + s.front; });
// 12 L14 outside, close: the tiger in the scarf, sweet
shot("12", "L14", () => T("L14") - 0.05, (u, x) => { KOR.mood("night"); const c = push(HO.cam.outsideClose, u, 0.07), s = KOR.house(c, u, {});
  return s.back + T_(c, { ...HO.stand, back: 1, dress: 1, knock: 0.3, tail: 1, turn: 1, grin: 0.5, talk: talkAt(x.ln, x.lu), rim: 1, warm: 0.4, glint: 0.5, ears: 0.5 }, u) + s.front; });
// 13 L15 he wets a finger and pokes a hole in the paper
shot("13", "L15", () => T("L15") - 0.05, (u, x) => { KOR.mood("inside"); const c = push(DOORC, u, 0.05), tp = WD("L16", "poked"), th = WD("L16", "hole"), t = x.t;
  const p = t < tp - 0.2 ? 0.35 * ease(clamp((u - 0.2) / 0.6)) : lerp(0.35, 1, ease(clamp((t - tp + 0.2) / 0.5)));
  const s = KOR.house(c, u, { shadow: { kind: "woman", x: 0.1, knock: 0 }, hole: ease(clamp((t - th + 0.1) / 0.25)), tear: ease(clamp((t - th - 0.1) / 0.3)) });
  return s.back + atDoor(c, u, { poke: p, reachTo: p > 0.4 ? s.hole : undefined }, x) + s.front; });
// 14 L16 through the hole: hairy, striped, clawed
shot("14", "L16", () => WD("L16", "the", 1) - 0.1, (u) => { KOR.mood("inside"); const c = push(HO.cam.insideHole, u, 0.04), s = KOR.house(c, u, { hole: 1, tear: 1, shadow: { kind: "tiger", x: 0.25, knock: 0 } });
  const a = ease(clamp(u / 0.45));
  face({ x: s.hole.x, y: s.hole.y - s.hole.r * 1.1, r: s.hole.r * 1.5 }, 0);
  return s.back + KOR.paw(s.hole.x, s.hole.y, s.hole.r / 15, { rot: -8, root: 1, arm: 9 * a, claws: a, spread: 0.8 * a }) + s.front; });
// 15 L17 he pulls back from the door, shocked
shot("15", "L17", () => T("L17") - 0.05, (u, x) => { KOR.mood("inside"); const c = push(DOORC, u, -0.05), s = KOR.house(c, u, { hole: 1, tear: 1, shadow: { kind: "tiger", x: 0.25, knock: 0 } });
  return s.back + atDoor(c, u, { shock: 1, sus: 0 }, x) + s.front; });
// 16 L18 the shadow leaves; the kids by the lamp breathe out
shot("16", "L18", () => T("L18") - 0.05, (u) => { KOR.mood("inside"); const c = HO.cam.insideDoor, gone = ease(clamp(u / 1.4));
  const s = KOR.house(c, u, { hole: 1, tear: 1, shadow: gone < 1 ? { kind: "woman", x: 0.25 + gone * 1.6, knock: 0 } : null });
  return s.back + s.front; });
shot("16b", "L18", () => WD("L18", "his") - 0.1, (u) => { KOR.mood("inside"); const c = push(HO.cam.insideRoom, u, 0.04), s = KOR.house(c, u, { flicker: 0.3, hole: 1, tear: 1 });
  return s.back + S_(c, { ...HO.in.sister, dir: 1, sit: 1, worry: 0.3, smile: 0.3, blink: bl(u, 0.3) }, u) + B_(c, { ...HO.in.boy, dir: 1, sit: 1, look: 0.4, blink: bl(u) }, u).svg + s.front; });
// 17 L19 + L20 "Until the knock came back": the shadow is back, a hard knock; then outside, the sweet voice
const K2 = () => [T("L19") - 0.08];
shot("17", "L19", () => T("L19") - 0.45, (u, x) => { KOR.mood("inside"); const c = push(HO.cam.insideDoor, u, 0.1), back = ease(clamp((u - 0.05) / 0.3)), s = KOR.house(c, u, { hole: 1, tear: 1, flicker: 1, shadow: back > 0 ? { kind: "woman", x: 0.15 + 1.6 * (1 - back), knock: knockAt(x.t, K2()) } : null });
  return s.back + s.front; });
shot("17b", "L20", () => T("L20") - 0.05, (u, x) => { KOR.mood("night"); const c = push(HO.cam.outsideClose, u, 0.05), s = KOR.house(c, u, { hole: 0.6 });
  return s.back + T_(c, { ...HO.stand, back: 1, dress: 1, knock: 0.3, tail: 1, turn: 1, grin: 0.3, talk: talkAt(x.ln, x.lu), flour: 1, rim: 1, warm: 0.4, ears: 0.5 }, u) + s.front; });
// 18 L21 through the hole: the paw again, white as rice flour, dust falling
shot("18", "L21", () => T("L21") - 0.05, (u) => { KOR.mood("inside"); const c = push(HO.cam.insideHole, u, 0.04), s = KOR.house(c, u, { hole: 1, tear: 1, shadow: { kind: "woman", x: 0.25, knock: 0 } });
  const a = ease(clamp(u / 0.5));
  face({ x: s.hole.x, y: s.hole.y - s.hole.r * 1.1, r: s.hole.r * 1.5 }, 0);
  return s.back + KOR.paw(s.hole.x, s.hole.y, s.hole.r / 15, { rot: 6, root: 1, arm: 9 * a, flour: 1, claws: 0, spread: 0.2 * a, t: u }) + s.front; });
// 19 L22 the honest aside: close on the boy, his hand goes to the latch; it slides at "opened"
shot("19", "L22", () => T("L22") - 0.05, (u, x) => { KOR.mood("inside"); const c = { ...HO.cam.insideDoor, x: HO.cam.insideDoor.x - 0.3, z: HO.cam.insideDoor.z + 0.25 + u * 0.03 };
  const l = ease(clamp((x.lu - wordAt(x.ln, "opened") + 0.3) / 0.6)), op = ease(clamp((x.lu - wordAt(x.ln, "anyway")) / 0.9)) * 0.55;
  const s = KOR.house(c, u, { hole: 1, tear: 1, latch: l, open: op, shadow: { kind: "woman", x: 0.2, knock: 0 } });
  return s.back + atDoor(c, u, { sus: 0, latch: Math.max(0.3, l), reachTo: s.latch }, x) + s.front; });
// 20 L23 back door, run to the well tree; the well water; it climbs
shot("20", "L23", () => T("L23") - 0.1, (u) => { KOR.mood("night"); const c = { ...WE.cam.wide, z: WE.cam.wide.z + 1.6 }, s = KOR.well(c, u, { door: 1 }), r = ease(clamp(u / 1.0));
  return s.back + S_(c, { X: lerp(-2.4, -1.2, r), Z: 9.6, dir: 1, run: (u * 1.6) % 1, shock: 1 }, u) + B_(c, { X: lerp(-1.6, -0.4, r), Z: 9.0, dir: 1, run: (u * 1.6 + 0.4) % 1, shock: 0.6 }, u).svg + s.front; });
shot("20b", "L23", () => WD("L23", "the", 1) - 0.1, (u) => { KOR.mood("night");
  face({ x: 540, y: 1010, r: 560 }, 0);   // the whole well mirror (reflected kids + the tiger): captions go above it (Sol r1 A13)
  return KOR.well(WE.cam.down, u, { reflect: ["moon", "branch", { kind: "kids", shock: 1 }, { kind: "tiger", a: ease(clamp((u - 0.3) / 0.8)), grin: 1 }] }).back; });
shot("20c", "L23", () => WD("L23", "and") - 0.1, (u) => { KOR.mood("night"); const c = push(WE.cam.trunk, u, 0, 0.12), s = KOR.well(c, u, {});
  return s.back + T_(c, { ...WE.climb, Y: (WE.climb.Y ?? 0) + u * 0.8, pose: "climb", climbPh: (u * 1.8) % 1, dress: 1, torn: 0, flour: 0.6, turn: 1, grin: 1, glint: 1, tail: 1 }, u) + s.front; });
// 21 L24 the top branch: he shouts at the sky
shot("21", "L24", () => T("L24") - 0.05, (u, x) => { KOR.mood("night"); const c = push(WE.cam.top, u, 0.05), s = KOR.well(c, u, { moon: [800, 420, 170] });
  return s.back + B_(c, { ...WE.branch[0], dir: 1, sit: 2, shout: 1, talk: talkAt(x.ln, x.lu) }, u).svg + S_(c, { ...WE.branch[1], dir: 1, sit: 2, shock: 0.6, hold: 1 }, u) + s.front; });
// 22 L25 the rope from the sky; they climb; a sun and a moon
shot("22", "L25", () => T("L25") - 0.05, (u) => { KOR.mood(2.4); const c = push(KOR.SKY.cam.rope, u, 0, 0.3), s = KOR.sky(c, u, { rope: ease(clamp(u / 0.9)), to: 6.6 }), cl = clamp((u - 1.0) / 2);
  const c2 = clamp((u - 1.3) / 2);
  return s.back + (u > 0.9 ? S_(c, { X: 0.04, Y: 5.6 + cl * 4.0, Z: 7.6, dir: 1, climb: 1 }, u) + B_(c, { X: 0.04, Y: 4.0 + c2 * 4.3, Z: 7.6, dir: 1, climb: 1 }, u).svg : "") + s.front; });
shot("22b", "L25", () => WD("L25", "became") - 0.15, (u) => { KOR.mood("sky"); const c = push(KOR.SKY.cam.wide, u, 0.04), s = KOR.sky(c, u, { sunmoon: ease(clamp(u / 0.8)) }); return s.back + s.front; });
// 23 L26 the tiger's rope: rotten; the snap; the red sorghum
shot("23", "L26", () => T("L26") - 0.05, (u, x) => { KOR.mood("night"); const c = KOR.SORGHUM.cam.wide, sn = WD("L26", "rotten") - x.ln.at + 0.05;
  const snap = clamp((x.lu - sn) / 0.2), fall = clamp((x.lu - sn) / 0.55) ** 2, land = clamp((x.lu - sn - 0.55) / 0.3), s = KOR.sorghum(c, u, { red: 0.8 * land, hit: 0.7 * land, moon: [230, 240, 100] });
  return s.back + KOR.rope(600, -40, 590, 1010, 4.4, { rotten: 1, snap, at: 0.42, sway: 1 - snap, t: u }) + (land < 1 ? T_(c, { X: 0.25, Y: lerp(5.2, 0.6, fall), Z: 6, pose: "fall", dress: 1, torn: 1, turn: 1, talk: 1, rot: lerp(20, 150, fall), tail: 1, flour: 0.4 }, u) : "") + s.front; });
// 24 L27 today: the narrator's own door, the phone on the shelf
shot("24", "L27", () => T("L27") - 0.15, (u) => { KOR.mood("modern"); const c = push(KOR.HALL.cam.wide, u, 0.05), s = KOR.hallway(c, u, { phone: 1, lamp: 1 }); return s.back + s.front; });
// 25 L28 the knock: two shadows of feet in the light under the door
const K3 = () => [WD("L28", "knocked") + 0.05, WD("L28", "knocked") + 0.35, WD("L28", "knocked") + 0.65];
shot("25", "L28", () => T("L28") - 0.05, (u, x) => { KOR.mood("modern"); const c = push(KOR.HALL.cam.door, u, 0.12), s = KOR.hallway(c, u, { lamp: 1, feet: ease(clamp((x.t - K3()[0] + 0.3) / 0.4)) }); return s.back + s.front; });
// 26 L29 the voice through the door (same door, closer)
// (26 merged into 25: one continuous push, Sol r1 A18)
// 27 L30 the mail slot lifts and a striped hand slides through; hard cut on the last word
shot("27", "L30", () => T("L30") - 0.05, (u, x) => { KOR.mood("modern"); const c = KOR.HALL.cam.slot, h0 = wordAt(x.ln, "hand") + 0.25;
  const sl = ease(clamp((x.lu - h0 + 0.3) / 0.25)), s = KOR.hallway(c, u, { slot: sl, feet: 1 }), a = ease(clamp((x.lu - h0) / 0.35));
  return s.back + (a > 0 ? KOR.paw(s.slot.x, s.slot.y, s.slot.k * 1.15, { rot: 172, root: 1, arm: 13 * a, claws: a, spread: 0.7 * a }) : "") + s.front; });

// ---------------------------------------------------------------- timeline
for (const s of SHOTS) { const ln = LINE[s.line]; let a = s.off(); if (a < ln.at) a = Math.max(a, prevEnd(s.line)); s.at = Math.max(0, a); }
SHOTS.sort((a, b) => a.at - b.at);
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; });
for (const s of SHOTS) if (s.end - s.at < 0.2) throw new Error("shot too short " + s.id + " " + s.at.toFixed(2) + "-" + s.end.toFixed(2));
KNOCKS.push(...K1(), ...K2(), ...K3());
export const TIMELINE = SHOTS;
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.02 : 1e9, LINE[ORDER[i]].end + 0.3);
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };
// ---------------------------------------------------------------- captions: upper third, centre ~540, off every face and the kelpie's eye
const CAPY = [540, 500, 580, 460, 620, 660, 700, 740, 780, 380, 340];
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
const facesAt = (t) => { FACES = []; bodyAt(t); const f = FACES; FACES = []; return f; };
const CAPCACHE = new Map();
function capY(ln, pi, ph) {
  const key = ln.id + ":" + pi;
  if (CAPCACHE.has(key)) return CAPCACHE.get(key);
  const t0 = ln.at + ph.at, t1 = pi + 1 < ln.phrases.length ? ln.at + ln.phrases[pi + 1].at : ln.end + 0.3;
  const fs = [t0 + 0.05, (t0 + t1) / 2, t1 - 0.08].map((t) => facesAt(Math.min(t, DUR - 0.01))).flat();
  let best = null, bs = 1e9;
  for (const y of CAPY) { const b = capBox(ph, y); const bad = fs.filter((f) => hit(b, f)).length; if (!bad) { best = y; break; } if (bad < bs) { bs = bad; best = y; } }
  CAPCACHE.set(key, best); return best;
}
function captions(t) {
  const ln = lineAtTime(t); if (!ln) return "";
  const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
  if (pi < 0) return "";
  return captionSvg(ln.phrases, u, { ...OPT, y: capY(ln, pi, ln.phrases[pi]) });
}
export const SUBS = { on: true };
function shotAt(time) { let s = SHOTS[0]; for (const q of SHOTS) if (time >= q.at) s = q; return s; }
function bodyAt(time) {
  L.resetIds(); KOR.resetIds();
  const s = shotAt(time), ln = LINE[s.line], t = Math.min(time, DUR - 1e-6), u = t - s.at;
  return { body: s.fn(u, { ln, lu: t - ln.at, t }), shot: s.id };
}
export function parts(time) {
  FACES = [];
  const b = bodyAt(time), fcs = FACES.slice();
  const dbg = process.env.DEBUGFACES ? fcs.map((f) => `<circle cx="${n(f.x)}" cy="${n(f.y)}" r="${n(f.r)}" fill="none" stroke="#0f0" stroke-width="3"/>`).join("") : "";
  return { pic: frame(b.body) + dbg, cap: captions(time), shot: b.shot, faces: fcs };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

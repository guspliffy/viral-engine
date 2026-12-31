// Legend: El Coco, code-drawn ROUGH DRAFT 1 (shot list: SHOTS.md, story: STORY-v2.md, lines: lines.json).
//   node storyboards/series/legend/el-coco/co-render.mjs <out-subs.mp4> [<out-nosubs.mp4>] [--from s --to s]
// Voice-led like drude/dr.mjs: every beat starts when the previous beat ends; a line sits inside its beat (lead); a beat is as long
// as the story says (x1.10, calm beats 3 s) or as long as its voice needs. CO_DEV=1: stand-in timing for takes that are not written yet.
// No lettering except the subtitles (word by word, upper third). Designs: tools/svg2d/lib/legend-coco.mjs (CO), calls as in scenes/coco-sheet.mjs.
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as CO from "../../../../tools/svg2d/lib/legend-coco.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { lerp, clamp, ease, tr, hash, n } = L;

export const W = 1080, H = 1920, FPS = 30;
const TAU = Math.PI * 2;
const VO = "out/legend-coco/vo", SPEC = JSON.parse(readFileSync("storyboards/series/legend/el-coco/lines.json", "utf8"));
const KEY = /coco|roof|listening|awake|tapping|window|heart|cat|singing|abuela/i;
export const DEV = process.env.CO_DEV === "1";
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
// long lines are split into phrases of at most ~36 characters so the subtitle stays at 74 px (two rows of <= 19)
const capText = (ln) => { if (SPEC.captions?.[ln.id]) return SPEC.captions[ln.id]; const ws = ln.text.split(/\s+/), tot = ln.text.length, k = Math.ceil(tot / 36); if (k < 2) return ln.text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) { out.push([]); } out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
export const LINE = Object.fromEntries(SPEC.lines.map(([id, who, text]) => [id, { id, who, text }]));
export const FAKE = [];
const SUNG = new Set(["L04", "L13"]);
for (const ln of Object.values(LINE)) {
  ln.cuts = [];
  if (!existsSync(`${VO}/${ln.id}.words.json`) || !existsSync(`${VO}/${ln.id}.wav`)) {
    if (!DEV) throw new Error("missing voice " + ln.id + " (CO_DEV=1 for stand-in timing)");
    FAKE.push(ln.id);
    const ws = ln.text.split(/\s+/), step = SUNG.has(ln.id) ? 0.62 : 0.34, tt = ws.map((w, i) => [w, i * step, i * step + step * 0.85]);
    ln.dur = ws.length * step; ln.env = Array.from({ length: Math.ceil(ln.dur * FPS) }, (_, i) => 0.45 + 0.4 * Math.sin(i * 0.9)); ln.words = tt; ln.phrases = phrases(ln.words, ln.text, capText(ln)); ln.len = ln.dur; ln.shift = (t) => t; continue;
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
  ln.phrases = phrases(ln.words, ln.text, capText(ln));
  ln.len = Math.max(last, ln.words[ln.words.length - 1][2]);
}
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
const wordAt = (ln, w, k = 0) => { let xs = ln.words.filter((q) => nw(q[0]) === w); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); const x = xs[k]; if (!x) throw new Error("no word " + w + " in " + ln.id); return x[1]; };
const wordEnd = (ln, w, k = 0) => { let xs = ln.words.filter((q) => nw(q[0]) === w); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); return xs[k][2]; };
export const ORDER = Object.keys(LINE).sort();

// ---------------------------------------------------------------- the beats (STORY-v2.md): nominal length at 1x = story x 1.10; calm beats (4, 9, 16, 18) <= 3 s
// [beat, line, nominal s, { lead: line starts this long after the beat, tail: air after the line, calm }]
// A beat is as long as max(nominal, lead + line + tail): the voice leads. Beat 13 (the held moment) has no line: sound is OUT.
const CFG = [
  [0, "L00", 2.9, { lead: 0.05, tail: 0.1 }], [1, "L01", 2.5, { lead: 0.05, tail: 0.2 }], [2, "L02", 2.75, { lead: 0.1, tail: 0.2 }], [3, "L03", 3.3, { lead: 0.1, tail: 0.55 }],
  [4, "L04", 3.0, { lead: 0.2, tail: 0.3, calm: 1 }], [5, null, 3.3, {}], [6, "L05", 3.3, { lead: 0.15, tail: 0.2 }], [7, null, 3.3, {}],
  [8, "L06", 3.3, { lead: 0.15, tail: 0.3 }], [9, "L07", 2.9, { lead: 1.55, tail: 0.1, calm: 1 }], [10, null, 3.3, {}],
  [11, "L08", 3.3, { lead: 0.55, tail: 0.5 }], [12, "L09", 3.3, { lead: 0.2, tail: 0.3 }], [13, null, 4.4, {}],
  [14, "L10", 3.3, { lead: 0.45, tail: 0.5 }], [15, "L11", 4.4, { lead: 0.3, tail: 0.4 }], [16, null, 2.8, { calm: 1 }],
  [17, "L12", 3.3, { lead: 0.2, tail: 0.4 }], [18, "L13", 2.8, { lead: 0.2, tail: 0.2, calm: 1 }], [19, "L14", 3.3, { lead: 0.35, tail: 0.3 }], [20, null, 3.0, {}],
];
export const BEAT = {};
{ let cur = 0;
  for (const [nn, id, nom, o] of CFG) {
    const b = { n: nn, line: id, at: cur, calm: !!o.calm }; BEAT[nn] = b;
    const need = id ? (o.lead ?? 0.1) + LINE[id].len + (o.tail ?? 0.25) : 0;
    b.dur = Math.max(nom, need); b.end = b.at + b.dur;
    if (id) { LINE[id].at = b.at + (o.lead ?? 0.1); LINE[id].end = LINE[id].at + LINE[id].len; }
    cur = b.end;
  } }
for (let i = 1; i < ORDER.length; i++) if (LINE[ORDER[i]].at < LINE[ORDER[i - 1]].end) throw new Error("voices overlap at " + ORDER[i]);
const B = (k) => BEAT[k];
export const DUR = +B(20).end.toFixed(2);   // hard cut on her glint: no tail
export const TL_LINES = ORDER.map((id) => LINE[id]);
const LN = (id) => LINE[id], WD = (id, w, k = 0) => LINE[id].at + wordAt(LINE[id], w, k), WE = (id, w, k = 0) => LINE[id].at + wordEnd(LINE[id], w, k);
export const WDt = WD, WEt = WE;

// ---------------------------------------------------------------- timed events shared with the mix
export const TAPS = [B(7).at + 0.32, B(7).at + 1.12];                              // "Tap. Tap." on the roof (beat 7)
export const CAT_LAND = () => B(9).at + 0.6;                                      // the cat steps onto the sill
export const CAT_BOLT = () => B(10).at + 1.2;                                      // fur up (+0.0), bolt
export const SHUTTER_OPEN = () => B(10).at + 1.55;                                 // it creaks open by itself
export const A5 = () => B(5).at + 0.9;                                              // 5a (yawn, blow) starts here; the roof head-lift answers the END OF THE SONG first
export const BLOW_T = () => A5() + 1.55;                                        // Abuela blows the candle out
export const HEAD_LIFT = () => LINE.L04.end - 0.1;                                      // roof: his head lifts (the song ended)
export const TORCH_OFF = () => B(12).at + 0.45;
export const HEART = () => { const out = []; let g = 0.8;                         // the heartbeat: soft timpani, out for the held moment, back on "heart", slowing as she breathes like a sleeper
  for (let t = TORCH_OFF() + 0.4; t < B(13).at - 0.2; t += g) { out.push(+t.toFixed(3)); g = Math.min(1.0, g + 0.03); }
  g = 0.8; for (let t = WD("L10", "heart") + 0.05; t < B(15).end - 0.3; t += g) { out.push(+t.toFixed(3)); g = Math.min(1.35, g + 0.06); }
  return out; };
export const SHUTTER_CLOSE = () => B(16).at + 1.2;
export const WALK = () => [B(16).at + 0.05, B(16).at + 1.3];
export const DOOR_T = () => B(17).at + 2.9;                                       // he steps out, the door swings shut
export const KNOCK_MARK = () => B(20).at;

// ---------------------------------------------------------------- helpers
const talkAt = (ln, lu) => clamp(ln.env[Math.round(lu * FPS)] ?? 0);
const pulse = (t, t0, d = 0.18) => (t >= t0 && t < t0 + d ? 1 : 0);
const tri = (t, c, h) => clamp(1 - Math.abs(t - c) / h);
const ramp = (t, a, b) => ease(clamp((t - a) / Math.max(1e-6, b - a)));
const hz = (k) => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
// deterministic blinks every 2.4-4.8 s, 0.18 s long (a different rhythm per seed)
const blinkAt = (t, seed = 0) => { let a = 0.6 + 1.8 * hz(seed); for (let i = 0; i < 80; i++) { const nx = a + 2.4 + 2.4 * hz(a * 13 + seed); if (nx > t) break; a = nx; } return tri(t, a + 0.09, 0.09); };
const idle = (t, a = 1.4, f = 0.9, p = 0) => a * (Math.sin(t * f + p) + 0.4 * Math.sin(t * f * 2.3 + p * 1.7));
const oneFrame = (t, sec) => Math.round(t * FPS) === Math.round(sec * FPS);
const V = (x, y) => ({ x, y });
const lp = (a, b, u) => V(lerp(a.x, b.x, u), lerp(a.y, b.y, u));
const view = (svg, v) => CO.view(svg, v);
// a point (px) after view({x,y,z}) so faces/captions stay honest
const vp = (p, v) => ({ x: W / 2 + (p.x - v.x) * v.z, y: H / 2 + (p.y - v.y) * v.z });
const face = (p, r, v = null) => (v ? { x: vp(p, v).x, y: vp(p, v).y, r: r * v.z } : { x: p.x, y: p.y, r });
const kv = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k) });
const bg = (c) => `<rect width="${W}" height="${H}" fill="${c}"/>`;
const lift = (svg, a = 0.1) => svg + `<rect x="-10" y="-10" width="1100" height="1940" fill="#c4ccc0" opacity="${a}" style="mix-blend-mode:screen"/>`;
// falling dust: specks drifting down through a box, deterministic
const motes = (t, o = {}) => {
  const { cnt = 40, x0 = 0, x1 = W, y0 = 0, y1 = H, a = 0.7, r0 = 2, r1 = 5, seed = 1, speed = 160, start = 0, col = "#fbf6ea", fade = 0.5 } = o; let s = "";
  const k = clamp((t - start) / fade); if (k <= 0) return "";
  for (let i = 0; i < cnt; i++) {
    const sp = speed * (0.5 + hz(seed + i * 1.7)), span = y1 - y0 + 200, y = y0 - 100 + ((hz(seed + i * 3.1) * span + (t - start) * sp) % span), x = x0 + hz(seed + i * 5.3) * (x1 - x0) + Math.sin(t * 1.3 + i) * 14, r = r0 + (r1 - r0) * hz(seed + i * 9.1);
    s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${col}" opacity="${(a * k * (0.45 + 0.55 * hz(seed + i))).toFixed(2)}"/>`;
  }
  return s;
};
const SCR = `style="mix-blend-mode:screen"`;
const ellp = (x, y, rx, ry, fill, extra = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${extra}/>`;

// ---------------------------------------------------------------- the roof (frame 0 and its crops): roofHero with the head free to lift
export const _dbg = {};
function hero(t, o = {}) {
  const R = CO.roofs(t, o), turn = o.turn ?? 1, tap = o.tap ?? 1, p = { x: R.base.x, y: R.base.y, s: 720 };
  const drum = [0, 1, 2, 3].map((i) => tap * Math.max(0, Math.sin(t * TAU * 1.7 - i * 0.95)) ** 3);
  const co = CO.coco(p, { pose: "crouch", dir: -1, turn, tilt: lerp(-4, -14, turn) + (o.tilt || 0), headX: o.headX ?? lerp(0, -2, turn), headY: o.headY || 0, reveal: o.reveal ?? lerp(0.15, 0.3, turn), glint: o.glint ?? 1, blink: o.blink, talk: o.talk, sniff: o.sniff, ear: o.ear ?? 1, sway: o.sway ?? 1, breathe: o.breathe ?? 1, rimSide: -1, smoke: 0,
    A: { x: 500 + (o.ax || 0), y: 1480 + (o.ay || 0), rot: 14, bend: -0.12, bare: 0.34, hand: { claw: 1, spread: 2.5, curl: [0.62, 0.5, 0.5, 0.66], lift: drum, thumb: 0.9, tcurl: 0.5, side: -1, ...(o.handA || {}) } },
    B: { x: 262 + (o.bx || 0), y: 905 + (o.by || 0), rot: -38, bend: 0.2, bare: 0.3, shadow: { dx: 0.9, dy: -0.7, op: 0.55 }, hand: { spread: 1.7, curl: 0.1, thumb: 1, tcurl: 0, side: 1, lift: [0, 0, 0, o.wallTap ?? 0] } } }, t);
  const sh = ellp(p.x + 60, p.y + 26, 340, 46, "#141a40", `opacity="0.5"`) + ellp(co.handA.x - 20, co.handA.y + 150, 150, 26, "#141a40", `opacity="0.4"`) + ellp(co.handB.x - 30, co.handB.y - 60, 90, 120, "#56689c", `opacity="0.35"`);
  const warmRim = `<g filter="url(#co-soft2)">${ellp(p.x - 40, p.y + 40, 330, 130, "#ffb85a", `opacity="0.05" ${SCR}`)}${ellp(p.x - 40, p.y + 40, 190, 76, "#ffb85a", `opacity="0.05" ${SCR}`)}</g>`;
  const fx = (o.tipFx ? o.tipFx(co) : "") + (o.knee ? kneeSvg(p.x - 272 + (o.kx || 0), p.y - 138 + (o.ky || 0), o.knee, t) : "");
  _dbg.tips = co.tipsA;
  return { tipsA: co.tipsA, tipsB: co.tipsB, tipsA0: co.tipsA0, svg: R.back + R.tiles + R.chimney + R.light + R.eaveSh + sh + fx + co.svg + warmRim + R.frontLo + `<clipPath id="co-lane"><path d="${R.laneD}"/></clipPath><g clip-path="url(#co-lane)">${R.light}</g>`, R, fig: sh + co.svg, co: co.svg, warmRim, head: co.head, handA: co.handA, handB: co.handB };
}
// a clothed bent knee pushed out of the cloak and resting on the tiles (his sitting weight): folds, a moon rim on top, a contact shadow under it
function kneeSvg(x, y, k, t) {
  const pts = [[-135, 70], [-150, -10], [-110, -80], [-30, -112], [60, -100], [130, -50], [150, 40], [120, 84], [20, 96]].map(([a, b], i) => `${(x + a * k).toFixed(1)},${(y + b * k + Math.sin(t * 1.3 + i) * 1.2).toFixed(1)}`);
  const d = "M" + pts.join(" L") + " Z", rag = Array.from({ length: 9 }, (_, i) => `L${(x + (-135 + i * 34) * k).toFixed(1)},${(y + (92 + (i % 2 ? 26 + 10 * hz(i) : 6)) * k).toFixed(1)}`).join(" ");
  return ellp(x + 10, y + 112 * k, 190 * k, 26 * k, "#141a40", `opacity="0.5"`) + `<path d="${d}" fill="#2e3a76" stroke="#15142c" stroke-width="3.4" stroke-linejoin="round"/><path d="M${pts[0]} ${rag} L${pts[7]} L${pts[8]} Z" fill="#1f2858" stroke="#15142c" stroke-width="2.4" stroke-linejoin="round"/>`
    + `<path d="M${(x - 118 * k).toFixed(1)},${(y - 60 * k).toFixed(1)} Q${(x - 40 * k).toFixed(1)},${(y - 118 * k).toFixed(1)} ${(x + 60 * k).toFixed(1)},${(y - 104 * k).toFixed(1)}" stroke="#b4ceff" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.7"/>`
    + `<path d="M${(x - 70 * k).toFixed(1)},${(y - 40 * k).toFixed(1)} q30,50 10,120 M${(x + 20 * k).toFixed(1)},${(y - 70 * k).toFixed(1)} q40,40 36,120 M${(x + 90 * k).toFixed(1)},${(y - 30 * k).toFixed(1)} q20,30 14,90" stroke="#15142c" stroke-width="3" fill="none" opacity="0.55" stroke-linecap="round"/>`;
}
const mirror = (svg) => `<g transform="translate(${W},0) scale(-1,1)">${svg}</g>`;
const BGX = `<rect x="-2000" y="-2000" width="5200" height="6000" fill="#1d2350"/>`;
// a point after mirror() + view(): the real screen spot of a roof-space point
const vpm = (p, v) => vp({ x: W - p.x, y: p.y }, v);
// what the head does in the opening: turns to us from 0.15 s, the eyes catch the light, he blinks
const wallTap = (t) => Math.max(0, Math.sin(t * 5.2)) ** 2;
const heroF0 = (t, o = {}) => hero(t, { turn: 0.25 + 0.75 * ease((t - 0.15) / 0.65), glint: 0.5 + 0.5 * ease((t - 0.4) / 0.45), blink: blinkAt(t, 3.3), wallTap: wallTap(t), tilt: idle(t, 1.2, 1.1), ...o });
const OPEN = {   // the opening cuts, every one a new angle on him
  wide: (u, x, d = {}) => { const r = heroF0(x.t, d.o), v = kv({ x: 540, y: 960, z: 1.0 }, { x: 520, y: 1000, z: 1.07 }, ease(u / x.dur)); return { svg: view(r.svg, v), faces: [face(r.head, 110, v)] }; },
  mid: (u, x) => { const r = hero(x.t, { turn: 1, glint: 1, blink: blinkAt(x.t, 5.1), wallTap: wallTap(x.t), tilt: idle(x.t, 1.6, 0.9) - 2 * ease(u / x.dur) }), v = kv({ x: 430, y: 860, z: 1.55 }, { x: 440, y: 800, z: 1.8 }, ease(u / x.dur)); return { svg: view(r.svg, v), faces: [face(r.head, 110, v)] }; },
  // 2a: SIDE close-up, mirrored and rolled: the hooded head pressed to the bricks, the long ear on the wall, the eye half shut, listening
  ear: (u, x) => { const k = ease(u / x.dur), r = hero(x.t, { turn: lerp(0.1, 0.66, ease((u - 0.25) / 1.7)), ear: 0.5, tilt: 8 - 7 * ease((u - 0.25) / 1.7) + idle(x.t, 1.0, 1.4), headX: -4 + 8 * k, glint: lerp(0.7, 1, ramp(u, 1.2, 2.0)), blink: lerp(0.45, 0, ramp(u, 0.3, 1.9)) + 0.5 * tri(u, 1.0, 0.12), wallTap: Math.max(wallTap(x.t), 0.9 * tri(u, 1.55, 0.2)), sniff: 0.3 * tri(u, 1.3, 0.5), reveal: lerp(0.35, 0.5, ramp(u, 0.3, 1.9)) }), v = { x: r.head.x - 40, y: r.head.y + 60, z: lerp(2.7, 3.1, k), rot: lerp(-6, -3, k) }, hp = vp(r.head, v); return { svg: view(BGX + r.svg, v), faces: [{ x: hp.x, y: hp.y, r: 95 * v.z }] }; },
  // 0b: his fingertips on the tiles. Two fingers (index, middle) take turns: each tip lifts off ONE fixed point on a tile lip and lands on the same point
  // again (a small contact shadow stays under it, a dust ring spreads on every landing); the other tips rest planted on the lip, each with its own shadow
  fingers: (u, x) => {
    const k = ease(u / x.dur), F = 1.7 * TAU, drm = (i, off) => 0.8 * Math.max(0, Math.sin(x.t * F - off)) ** 3, lf = [0, drm(1, 0.2), drm(2, 2.9), 0];
    const tipFx = (co) => { let g = ""; co.tipsA0.slice(0, 4).forEach((q, i) => {
      const hov = lf[i], ph = (((x.t * F - (i === 1 ? 0.2 : 2.9)) / TAU % 1) + 1) % 1, age = ph > 0.5 ? (ph - 0.5) / 0.5 : 9;   // time since the landing (0..1 of the half cycle)
      g += ellp(q.x + 3, q.y + 6, lerp(15, 7, hov), lerp(4.6, 2.4, hov), "#141a40", `opacity="${lerp(0.7, 0.28, hov).toFixed(2)}"`);
      if ((i === 1 || i === 2) && age < 0.5) g += ellp(q.x, q.y + 4, 10 + 46 * age, 3 + 14 * age, "#e8c6a0", `opacity="${(0.6 * (1 - age * 2)).toFixed(2)}"`);
    }); return g; };
    const r = hero(x.t, { turn: 0.7, glint: 0.8, blink: blinkAt(x.t, 7.7), wallTap: wallTap(x.t), tap: 1, tipFx, handA: { claw: 0, spread: 2.6, curl: [0.14, 0.2, 0.3, 0.34], lift: lf, thumb: 0.9, tcurl: 0.3 } }), v = kv({ x: 600, y: 1500, z: 2.45 }, { x: 570, y: 1520, z: 2.7 }, k);
    return { svg: view(r.svg, v), faces: [] }; },
  // 3: LOW ANGLE from the eave up: rolled camera, the warm window light coming up from below, his head tilts down toward us
  low: (u, x) => { const k = ease(u / x.dur), r = hero(x.t, { turn: 0.9, glint: 1, blink: blinkAt(x.t, 8.8), wallTap: wallTap(x.t), ear: 0, tilt: lerp(-18, 10, ease(u / 1.6)) + idle(x.t, 1.0, 0.8), headY: lerp(-6, 8, k), reveal: 0.4, by: 160 }), v = { x: lerp(470, 450, k), y: lerp(850, 820, k), z: lerp(1.6, 1.85, k), rot: lerp(-10, -5, k) };
    const hp = vp(r.head, v), ey = lerp(1620, 1650, k), lips = Array.from({ length: 10 }, (_, i) => `<ellipse cx="${i * 118 - 20}" cy="${n(ey - i * 7 + 4)}" rx="66" ry="28" fill="#232a58" stroke="#15142c" stroke-width="3"/>`).join("");
    const glow = `<g filter="url(#co-soft2)">${ellp(300, ey + 10, 640, 300, "#ffb04a", `opacity="0.6" ${SCR}`)}${ellp(240, ey + 60, 300, 140, "#fff0c0", `opacity="0.5" ${SCR}`)}</g>`;
    const eave = `<path d="M-20,${ey + 6} Q300,${ey - 44} 560,${ey - 28} T1100,${ey - 70} L1100,1940 L-20,1940 Z" fill="#161c46"/>${lips}<path d="M-20,${ey + 40} L1100,${ey - 30} L1100,1940 L-20,1940 Z" fill="#12183c"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${n(40 + i * 230)}" y="${ey + 60}" width="34" height="140" fill="#0f1434"/>`).join("")}`;
    const up = `<linearGradient id="colow" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffb04a" stop-opacity="0.4"/><stop offset="0.3" stop-color="#ff9a52" stop-opacity="0.22"/><stop offset="0.6" stop-color="#ff9a52" stop-opacity="0"/></linearGradient><rect width="${W}" height="${H}" fill="url(#colow)" ${SCR}/>`;
    return { svg: view(BGX + r.svg, v) + glow + eave + up, faces: [{ x: hp.x, y: hp.y, r: 110 * v.z }] }; },
  // (a long narrator: the same hand on the wall, mirrored and rolled the other way)
  hand: (u, x) => { const k = ease(u / x.dur), r = hero(x.t, { turn: 1, glint: 1, blink: blinkAt(x.t, 5.1), wallTap: wallTap(x.t), ear: 0, tilt: idle(x.t, 1.4, 0.9) - 3 * k }), v = { x: 380 - 30 * k, y: 820, z: lerp(1.9, 2.15, k), rot: 7 }, hp = vp(r.head, v); return { svg: view(BGX + r.svg, v), faces: [{ x: hp.x, y: hp.y, r: 110 * v.z }] }; },
  // 2b: LISTENING: he sits folded on the slope, the knee and the hand on the tiles, the head turned and tipped down toward the house
  listen: (u, x) => { const k = ease(u / x.dur), r = hero(x.t, { turn: 0.5, ear: 0, glint: 0.9, blink: blinkAt(x.t, 6.6), tilt: lerp(6, 20, ease(u / 1.0)) + idle(x.t, 0.8, 1.2), headY: lerp(0, 14, ease(u / 1.0)), headX: lerp(0, -6, k), wallTap: 0, tap: 0.5, sniff: 0.3 * tri(u, 0.9, 0.4), bx: 40, by: 260, ax: -60, ay: -90, knee: 1, kx: -90, ky: 30 }), v = kv({ x: 480, y: 1040, z: 1.1 }, { x: 470, y: 1060, z: 1.22 }, k), hp = vp(r.head, v); return { svg: view(BGX + r.svg, v), faces: [{ x: hp.x, y: hp.y, r: 100 * v.z }] }; },
  // 5b: OVER HIS SHOULDER, looking down the roof at the lit window; the hood lifts and turns as the song ends
  back: (u, x) => { const hl = ease(u / 0.8), k = ease(u / x.dur), r = hero(x.t, { turn: lerp(0.12, 0.45, hl), ear: 0, glint: 0.3 + 0.7 * hl, tilt: lerp(5, -8, hl) + idle(x.t, 1, 1.2), headY: 0, headX: lerp(0, -6, hl), tap: 1 - 0.8 * hl, wallTap: 0, blink: blinkAt(x.t, 9.9), reveal: 0.2, bx: 330, by: 150, ax: 60, ay: -230 }), v = { x: 540, y: lerp(1090, 1152, k), z: lerp(1.28, 1.2, k) };
    const sc = view(mirror(r.R.back + r.R.tiles + r.R.front + r.R.light), v), hx = lerp(235, 255, hl), hy = lerp(640, 520, hl), S = 2.1;
    // the lit window is IN the picture: its top edge (lintel, a strip of lit glass, the shutter's edge) at the bottom, and a directional wedge of warm light rising from it over the tiles; the roof above it stays moonlit
    const warm = `<linearGradient id="co-wedge" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd890" stop-opacity="0.5"/><stop offset="0.5" stop-color="#ffc070" stop-opacity="0.18"/><stop offset="1" stop-color="#ffc070" stop-opacity="0"/></linearGradient><polygon points="560,1830 940,1830 1100,1330 430,1380" fill="url(#co-wedge)" ${SCR}/><g filter="url(#co-soft2)">${ellp(750, 1850, 300, 110, "#ffcf7a", `opacity="0.18" ${SCR}`)}</g><rect x="500" y="1816" width="500" height="120" fill="#ffd27a" stroke="#15142c" stroke-width="6"/><rect x="480" y="1796" width="540" height="30" fill="#7a5234" stroke="#15142c" stroke-width="5"/><path d="M750,1826 V1936 M500,1880 H1000" stroke="#8a5a2c" stroke-width="8"/><polygon points="500,1816 560,1816 540,1936 500,1936" fill="#4a3220" stroke="#15142c" stroke-width="4"/><rect x="520" y="1822" width="460" height="20" fill="#fff0c0" opacity="0.5"/>`;
    const fig = `<g transform="translate(${n(hx)},${n(hy)}) scale(${-S},${S}) translate(${n(-r.head.x)},${n(-r.head.y)})">${r.co}</g>`;
    return { svg: sc + warm + fig, faces: [{ x: hx, y: hy, r: 110 * S }] }; },
  // his eye opens in the hood: the lid lifts (blink 1 -> 0), the glint comes up, one slow push
  eye: (u, x, d = {}) => { const o0 = d.at ?? 0.3, k = ease(u / x.dur), op = ramp(u, o0, o0 + 0.5), r = hero(x.t, { turn: 1, ear: 0, reveal: 0.55, glint: lerp(0.15, 1, op), blink: lerp(1, 0, op) + 0.0 * blinkAt(x.t, 4), wallTap: 0, tap: 0.6, tilt: idle(x.t, 1.0, 1.2) - 4 * k }), v = kv({ x: 438, y: 668, z: 3.9 }, { x: 440, y: 664, z: 4.6 }, k); return { svg: view(r.svg, v), faces: [face(r.head, 120, v)] }; },
};
// 12b: the bed from straight above (her head at the bottom, the quilt up the frame); his long shadow comes over the quilt and his hand hovers over it
function topBed(t, o = {}) {
  const u = clamp(o.u ?? 1), eu = ease(u), br = 0.5 + 0.5 * Math.sin(t * 1.5), INKC = "#15142c";
  let s = bg("#b9714a");
  for (let i = 0; i < 8; i++) for (let j = 0; j < 14; j++) s += `<rect x="${i * 160 - 60}" y="${j * 160 - 20}" width="160" height="160" fill="${(i + j) % 2 ? "#c98458" : "#b0663f"}" stroke="#8a4a30" stroke-width="3"/>`;
  s += `<rect x="70" y="-60" width="940" height="2040" fill="#2a1c12" opacity="0.35" filter="url(#co-soft)"/><rect x="90" y="-40" width="900" height="2000" rx="24" fill="#4d3220" stroke="${INKC}" stroke-width="4"/><rect x="120" y="-40" width="840" height="2000" fill="#7a5234"/>`;
  for (const [x, y] of [[96, 1880], [984, 1880]]) s += `<rect x="${x - 40}" y="${y - 40}" width="80" height="80" rx="14" fill="#a2744c" stroke="${INKC}" stroke-width="4"/>`;
  // the established quilt (the same diagonal patchwork as the bedroom and the tent), pulled up over her
  s += `<clipPath id="co-tbq"><rect x="160" y="-20" width="760" height="1350"/></clipPath><g clip-path="url(#co-tbq)"><g transform="translate(160,-20) scale(6.28)">${CO.quiltPattern(0, 0, 121, 215, 5, 0)}</g></g><rect x="160" y="-20" width="760" height="1350" fill="none" stroke="${INKC}" stroke-width="4"/>`;
  // her body is a long lump under the quilt: it rises and falls with her breath
  const brs = Math.sin(t * 1.4) * (o.breathe ?? 1), lump = 1 + 0.02 * (o.breathe ?? 1) * (0.5 + 0.5 * Math.sin(t * 1.4));
  s += `<g transform="translate(540,1300) scale(1,${lump.toFixed(4)}) translate(-540,-1300)"><ellipse cx="560" cy="780" rx="215" ry="640" fill="#fff6e8" opacity="0.1"/><ellipse cx="500" cy="760" rx="170" ry="610" fill="#2a1830" opacity="0.14" filter="url(#co-soft)"/><path d="M360,300 Q540,180 720,300" stroke="#fff6e8" stroke-width="10" opacity="0.18" fill="none"/></g>`;
  // the folded sheet, the pillow, her head (the same curls and face as in the close-ups, chin toward the quilt), her sleeves and hands on the quilt edge
  const rise = -7 * brs;
  s += `<g transform="translate(0,${rise.toFixed(2)})"><rect x="160" y="1330" width="760" height="130" fill="#faf6ee" stroke="#cfc6d6" stroke-width="4"/><path d="M160,1330 Q540,1360 920,1330" stroke="#9a8aa6" stroke-width="6" fill="none" opacity="0.5"/></g>`;
  s += `<rect x="215" y="1420" width="650" height="520" rx="130" fill="#fbf8f0" stroke="#cfc6d6" stroke-width="5"/>`;
  for (let i = 0; i < 6; i++) { const x = 330 + i * 70, y = 1440 + 10 * Math.sin(i * 1.3); s += `<circle cx="${x}" cy="${y}" r="26" fill="#fbf8f0" stroke="#cfc6d6" stroke-width="3"/>`; }
  s += `<path d="M360,1500 Q545,1450 730,1500 L760,1600 Q545,1560 330,1600 Z" fill="${CO.C.night}" stroke="#3a2030" stroke-width="4"/>`;   // her nightdress at the shoulders
  s += `<g transform="translate(545,1690) rotate(180) scale(11.2)">${CO.luciaHead({ turn: 1, spread: 1, lying: 1, eyes: 0, squeeze: 0.9, tremble: o.tremble ?? 0, brow: -1, smile: -0.3, talk: 0.13 * Math.max(0, -brs) ** 2 > 0.1 ? 0.14 : 0 }, t)}</g>`;
  const tr = 1.5 * (o.tremble ?? 0) * Math.sin(t * 31);
  for (const sx of [-1, 1]) s += CO.arm({ root: { x: 545 + sx * 190, y: 1590 }, wrist: V(545 + sx * 232, 1420 + rise + tr), s: 0.98, w0: 110, w1: 80, bare: 0.18, bend: sx * 0.12, sleeve: CO.C.night, cuff: "lace", seed: 4 + sx, t, ink: "#3a2030", rot: -sx * 8, hand: { who: "lucia", side: -sx, curl: [0.75, 0.8, 0.8, 0.75], bend: 1, thumb: 0.2, tcurl: 0.6 } });
  s += full2("#8a9ee0", `mix-blend-mode:multiply`, 1) + `<polygon points="-100,300 330,520 330,1500 -100,1300" fill="#cfe0ff" opacity="0.16" style="mix-blend-mode:screen"/>`;
  // his LONG shadow from the top right edge: the body, then four fingers reaching over the quilt
  const reach = lerp(380, 1080, eu), wx = lerp(930, 640, eu) + 14 * Math.sin(t * 1.9), wy = lerp(560, 880, eu) + 10 * Math.sin(t * 2.3);
  let sh = `<path d="M1240,-120 L520,-120 C470,${n(reach * 0.25)} 560,${n(reach * 0.5)} ${n(wx - 140)},${n(reach * 0.72)} L${n(wx + 60)},${n(reach * 0.78)} C960,${n(reach * 0.5)} 1010,${n(reach * 0.3)} 1240,${n(reach * 0.3)} Z" fill="#1d2350"/>`;
  for (let i = 0; i < 4; i++) { const a = (-18 + i * 14 + 6 * Math.sin(t * 2.2 + i)) * Math.PI / 180, L0 = 250 + 50 * (i % 2), bx = wx - 110 + i * 56, by = reach * 0.74; sh += `<path d="M${n(bx)},${n(by)} L${n(bx + Math.sin(a) * L0)},${n(by + Math.cos(a) * L0)}" stroke="#1d2350" stroke-width="${n(46 - i * 4)}" stroke-linecap="round"/>`; }
  s += `<g opacity="${(0.5 * Math.min(1, u * 3)).toFixed(2)}" style="mix-blend-mode:multiply"><g filter="url(#co-soft2)">${sh}</g></g>`;
  // his hand hovering over the quilt, its own shadow on the cloth below it
  const hd = { who: "coco", len: 1.9, thick: 1.5, curl: [0.34, 0.22, 0.28, 0.4].map((v, i) => v + 0.1 * Math.sin(t * 2.1 + i)), spread: 1.6, thumb: 0.8, tcurl: 0.3, side: -1, lift: [0, 1, 2, 3].map((i) => 0.5 * Math.max(0, Math.sin(t * 3 - i * 0.9)) ** 2) };
  const A = (w) => CO.arm({ root: { edge: "right", at: 0.12 }, wrist: w, s: 2.3, w0: 300, w1: 190, bare: 0.3, bend: 0.12, sleeve: "#222a50", cuff: "rag", seed: 4, t, ink: INKC, rot: 0, hand: hd });
  s += `<g opacity="0.34" style="mix-blend-mode:multiply"><g transform="translate(70,110)" filter="url(#co-soft2)"><g style="filter:brightness(0)">${A(V(wx, wy))}</g></g></g>`;
  s += `<g style="filter:brightness(0.82) saturate(0.9)">${A(V(wx, wy))}</g>`;
  return s + lightBlobs0;
}
const lightBlobs0 = "";
const full2 = (fill, style, op = 1) => `<rect width="${W}" height="${H}" fill="${fill}" opacity="${op}" style="${style}"/>`;
// split [a, b] into equal shots of at most `mx` s, cycling through the variants (the opening: a new angle at most every 2.5 s)
const SHOTS = [];
const shot = (id, beat, off, vig, fn, capPref) => SHOTS.push({ id, beat, off, vig, fn, capPref });
const seq = (idp, beat, a, b, vars, vig, capPref, mx = 2.45) => { const k = Math.max(1, Math.ceil((b - a) / mx - 0.05)); for (let i = 0; i < k; i++) { const f = vars[i % vars.length]; shot(idp + (k > 1 ? String.fromCharCode(97 + i) : ""), beat, () => a + (b - a) * i / k, vig, f, capPref); } };
const NIGHT = 0.5, DAY = 0.4;
const CAP_TOP = [330, 260, 400, 480, 560, 640, 700], CAP_FACE = [300, 230, 380];

// ---- 1-3: THE OPENING (0 - ~13 s): he is on screen in every shot
shot("0a", 0, () => B(0).at, NIGHT, OPEN.wide, CAP_TOP);   // frame 0: the wide roof (command line L00). The only wide: never again
shot("0b", 0, () => Math.max(B(0).at + 1.2, Math.min(B(0).at + 2.5, WD("L00", "close") - 0.15)), NIGHT, OPEN.fingers, CAP_TOP);   // "close your eyes": his fingertips land on the tiles
shot("1a", 1, () => B(1).at, NIGHT, OPEN.ear, CAP_TOP);   // L01: the side close-up, ear on the bricks, the head turns
shot("2a", 2, () => B(2).at, NIGHT, OPEN.hand, CAP_TOP);   // L02: the same wall, from the hand
shot("2b", 2, () => B(2).at + 1.4, NIGHT, OPEN.listen, CAP_TOP);   // "Listening": folded on the slope, the head tipped toward the house
{ const eyeAt = WD("L03", "still") - 0.05, singEnd = Math.min(B(3).at + 2.5, WE("L03", "him") + 0.04);   // the caption groups break at the cuts: "...about him." | "If you're" | "still awake when it ends..."
  shot("3a", 3, () => B(3).at, NIGHT, (u, x) => OPEN.sing(u, x), CAP_TOP);   // "Spanish grandmas sing a song about him": the lullaby, Abuela, in the house
  shot("3b", 3, () => singEnd, NIGHT, OPEN.low, CAP_TOP);   // back to the roof for the warning ("If you're")
  shot("3e", 3, () => eyeAt, NIGHT, (u, x) => OPEN.eye(u, x, { at: 0.25 }), CAP_TOP); }

// ---- the bedroom
const cam = (cx, z = 2.4, y = 1.15, h0 = 1080) => ({ x: cx, y, z, h0 });
const dim = (svg, a) => svg + `<rect width="${W}" height="${H}" fill="#101840" opacity="${a.toFixed(3)}"/>`;
function luciaSt(x, o = {}) { return { pose: "lie", turn: 0.75, eyes: 1, look: 0.4, brow: -0.2, ...o }; }
// Abuela strokes Lucia's hair: the wrist travels over the crown; the fingers stay on her arm
const strokePh = (t) => Math.sin(t * TAU * 0.62);
// the curls under her palm: they flatten and slide with each pass of the stroke, then spring back as the hand lifts
const dentOf = (t) => ({ u: 0.5 + 0.36 * strokePh(t), k: 0.5 - 0.5 * Math.sin(t * TAU * 0.62 + 1.2), dx: 0.7 * strokePh(t) });

// ---- 4 (calm): the lullaby, the candle, the quilt; a tile shifts above, dust drifts down unseen by them
OPEN.sing = (u, x) => {   // 3a: "Spanish grandmas sing a song about him": the lullaby in the house, the candle, Abuela singing at the bedside
  const t = x.t, k = ease(u / x.dur), ph = strokePh(t), sg = 0.4 + 0.3 * Math.sin(t * 5.6) * Math.sin(t * 1.9);
  const r = CO.bedroom(cam(lerp(-0.05, -0.3, k), lerp(1.7, 1.95, k), 1.25, 1100), t, { state: "candle", lucia: luciaSt(x, { turn: 0.75, eyes: 0.7 - 0.25 * k - 0.6 * blinkAt(t, 11.5), look: 0.6, brow: -0.1, smile: 0.4, dent: dentOf(t) }) });
  const a = CO.abuela(r.spots.bedside, { dir: -1, turn: 0.6, talk: sg, lean: 9 + idle(t, 0.8, 0.9), blink: blinkAt(t, 12.4), smile: 0.4, A: { ...r.bedP(36 + 7 * ph, -90 + 2 * Math.cos(t * TAU * 0.62)), rot: -12 + 6 * ph, bend: 0.12, hand: { curl: 0.35 + 0.1 * ph } } }, t);
  return { svg: r.back + r.bed + a.svg + r.tint + r.light, faces: [face(a.head, 120)] };
};
shot("4a", 4, () => B(4).at, NIGHT, (u, x) => {
  const t = x.t, k = ease(u / x.dur), ph = strokePh(t), tk = talkAt(LN("L04"), t - LN("L04").at);
  const r = CO.bedroom(cam(lerp(-0.42, -0.36, k), lerp(2.2, 2.36, k)), t, { state: "candle", lucia: luciaSt(x, { turn: 0.75, eyes: 1 - 0.55 * ramp(u, 0.3, 1.8) - 0.9 * blinkAt(t, 11), look: 0.6, brow: -0.1, smile: 0.5, dent: dentOf(t) }) });
  const hint = oneFrame(t, B(4).at + 1.1) ? 1 : 0;   // lesson 6: for ONE frame her stroking fingers are a touch too long (everything else is an ordinary hand)
  // the stroke: the palm rests on the hair, drags down it and lifts at the end of each pass; the curls move with it
  const lift = 0.5 + 0.5 * Math.sin(t * TAU * 0.62 + 1.2);
  const a = CO.abuela(r.spots.bedside, { dir: -1, turn: 0.6 + 0.05 * Math.sin(t * 0.8), talk: tk, lean: 9 + idle(t, 0.8, 0.9), blink: blinkAt(t, 12), smile: 0.4, fakeHint: hint, A: { ...r.bedP(31 + 6 * ph, -88 - 5 * lift + 2 * Math.cos(t * TAU * 0.62)), rot: -12 + 6 * ph, bend: 0.12, hand: { curl: 0.35 + 0.1 * ph } } }, t);
  const dust = motes(t, { cnt: 14, x0: 120, x1: 960, y0: 60, y1: 900, a: 0.35, r0: 1.5, r1: 3.2, seed: 3, speed: 55, start: B(4).at + 1.2, fade: 0.8 });
  return { svg: r.back + r.bed + a.svg + r.tint + r.light + dust, faces: [face(a.head, 120)] };
}, CAP_TOP);
shot("4b", 4, () => B(4).at + 1.65, NIGHT, (u, x) => {   // the coconut on its shelf, in the lullaby's last bars; above it the dust comes down
  const t = x.t, k = ease(u / x.dur), v = kv({ x: 500, y: 985, z: 1.3 }, { x: 505, y: 990, z: 1.38 }, k);
  return { svg: view(CO.coconutClose(t, { turn: 0.3 + 0.04 * Math.sin(t * 2), dawn: 0.55 }) + motes(t, { cnt: 36, x0: 200, x1: 900, y0: 0, y1: 1100, a: 0.75, r0: 2, r1: 5, seed: 8, speed: 130, start: x.t - u + 0.1, fade: 0.4 }) + `<rect width="${W}" height="${H}" fill="#e8a060" opacity="0.35" style="mix-blend-mode:multiply"/>`, v), faces: [] };
}, CAP_TOP);

// ---- 5: the song ends: THE ROOF answers first (his head lifts), then she yawns and blows the candle out
shot("5b", 5, () => HEAD_LIFT(), NIGHT, OPEN.back, CAP_TOP);   // the roof, over his shoulder, down to the lit window: the head lifts on the last note
shot("5a", 5, () => A5(), NIGHT, (u, x) => {
  const t = x.t, bt = BLOW_T() - A5(), k = ease(u / bt), yawn = tri(u, 0.45, 0.4), lean = lerp(-2, 26, ramp(u, 0.75, 1.3)) + idle(t, 0.8, 0.9), blow = ramp(u, 1.15, 1.35) * (1 - ramp(u, bt + 0.2, bt + 0.4));
  const fl = 1 - ramp(u, bt - 0.05, bt + 0.12), flick = 1 - 0.45 * ramp(u, bt - 0.4, bt) * Math.abs(Math.sin(t * 40)), out = ramp(u, bt + 0.05, bt + 0.9);
  const scene = (state) => { const r = CO.bedroom(cam(lerp(-0.84, -0.78, Math.min(1, k))), t, { state, flame: state === "candle" ? Math.max(0, fl) * 0.8 * flick + 0.1 * fl : 0, puff: ramp(u, bt - 0.1, bt + 0.5) * 0.8 * (1 - ramp(u, bt + 0.9, bt + 1.3)), lucia: luciaSt(x, { turn: 0.6, eyes: 0.5 - 0.3 * ramp(u, 0.8, 1.6), look: -0.4 }) });
    const p = r.at(-0.92, 0, 4.1), h0 = 1 - ramp(u, 0.7, 1.2);
    // the near hand rests on the chair by the candle foot, clear of the wick; the other hand stays in her lap
    const a = CO.abuela(p, { pose: "stand", dir: -1, turn: 0.1, lean, talk: yawn * 0.9, blow, blink: yawn > 0.2 ? 1 : blinkAt(t, 13), A: { x: r.candle.x + 120 - 20 * h0, y: r.candle.y + 120 - 30 * h0, rot: -35, hand: { curl: 0.5 } } }, t);
    return { svg: r.back + r.bed + a.svg + r.tint + r.light, head: a.head }; };
  // the candle's warm spill leaves the room with the flame: two renders cross-fade (candle -> moon) for 0.9 s after the blow
  const sm = out < 0.999 ? scene("candle") : null, mo = out > 0.001 ? scene("moon") : null, svg = mo && sm ? mo.svg + `<g opacity="${(1 - out).toFixed(3)}">${sm.svg}</g>` : (mo || sm).svg, head = (mo || sm).head;
  return { svg, faces: [face(head, 120)] };
}, CAP_TOP);

// ---- 6: "But Lucia wanted to finish her book": the torch glows under the quilt
shot("6a", 6, () => B(6).at, NIGHT, (u, x) => {
  const t = x.t, k = ease(u / x.dur), r = CO.bedroom(cam(lerp(-0.3, -0.2, k), lerp(2.4, 2.55, k)), t, { state: "moon", shutter: 0, lucia: { pose: "tent", torch: 0.9 + 0.06 * Math.sin(t * 7.3), breathe: 1 } });
  return { svg: r.back + r.bed + r.tint + r.light, faces: [] };
}, CAP_TOP);
shot("6b", 6, () => B(6).at + Math.max(1.5, B(6).dur - 1.7), NIGHT, (u, x) => {
  const t = x.t, page = tri(u, 0.7, 0.35), v = kv({ x: 540, y: 950, z: 1.1 }, { x: 560, y: 1000, z: 1.2 }, ease(u / x.dur));
  return { svg: view(CO.torchTent(t, { turnPage: page, shake: 0.05 }), v), faces: [] };
}, CAP_TOP);

// ---- 7: Tap. Tap. On the roof. She freezes, the torch swings up to the ceiling, dust falls on the page.
shot("7a", 7, () => B(7).at, NIGHT, (u, x) => {   // the ceiling beams: the tap comes down, two small puffs of dust leave the seams, the peppers swing
  const t = x.t, tp = Math.max(...TAPS.map((q) => decayP(t, q))), du = clamp((t - TAPS[0] + 0.1) / 1.9), k = ease(u / x.dur);
  const v = kv({ x: 540, y: 975, z: 1.05 }, { x: 556, y: 1010, z: 1.14 }, k);
  return { svg: view(CO.dustFall(t, { tap: Math.max(0.35, tp), u: du, taps: TAPS }), v), faces: [] };
}, CAP_TOP);
function decayP(t, t0) { return t < t0 ? 0 : Math.exp(-(t - t0) / 0.35); }
shot("7b", 7, () => B(7).at + 1.15, NIGHT, (u, x) => {   // her POV: the second tap, the torch swings up toward the ceiling, the light follows it, dust falls on the page
  const t = x.t, sh = clamp(0.4 + ramp(u, 0, 0.3)), up = ramp(u, 0.15, 0.6), v = kv({ x: 540, y: 950, z: 1.1 }, { x: 540, y: 990, z: 1.2 }, ease(u / x.dur)); v.rot = -2.5 * up;
  return { svg: view(CO.torchTent(t, { shake: sh, turnPage: 0.75 * (1 - 0.2 * up), up }) + motes(t, { cnt: 26, x0: 120, x1: 960, y0: 800, y1: 1650, a: 0.8, r0: 2, r1: 5, seed: 21, speed: 220, start: TAPS[0] + 0.1, fade: 0.3 }), v), faces: [] };
}, CAP_TOP);
shot("7c", 7, () => B(7).at + 2.35, NIGHT, (u, x) => {   // she freezes: the lump under the quilt holds its breath, the light trembles
  const t = x.t, k = ease(u / x.dur), r = CO.bedroom(cam(lerp(-0.25, -0.2, k), lerp(2.5, 2.6, k)), t, { state: "moon", shutter: 0, lucia: { pose: "tent", torch: 0.8 + 0.1 * Math.sin(t * 29), shake: 1, breathe: 0.4 } });
  return { svg: r.back + r.bed + r.tint + r.light + motes(t, { cnt: 18, x0: 150, x1: 900, y0: 0, y1: 1100, a: 0.5, r0: 1.5, r1: 3.5, seed: 31, speed: 70, start: B(7).at, fade: 0.1 }), faces: [] };
}, CAP_TOP);

// ---- 8: "Then the tapping moved... to the window": shadow fingertips tap the shutter, one contact at a time
const stepU = (k, n = 5) => { const i = Math.min(n - 1, Math.floor(clamp(k) * n)), f = clamp(k) * n - i; return (i + ease(clamp(f / 0.16))) / n; };   // the shadow hand jumps from knock to knock and HOLDS each silhouette
shot("8a", 8, () => B(8).at, NIGHT, (u, x) => {
  const t = x.t, kk = clamp(u / Math.max(1, B(8).dur - 0.9)), v = kv({ x: 540, y: 960, z: 1.0 }, { x: 520, y: 940, z: 1.08 }, ease(u / x.dur));
  const land = Math.max(...[0, 1, 2, 3, 4].map((i) => tri(kk, (i + 0.45) / 5, 0.05)));   // each step ends with a knock: the shutter jolts a hair
  const touch = Math.max(...[0, 1, 2, 3, 4].map((i) => tri(kk, (i + 0.45) / 5, 0.07)));   // the fingertips touch the wood on each knock, then recoil
  return { svg: view(CO.shadowFingers(t, { u: stepU(kk), creak: 0.35 * land + 0.2 * tri(u, 1.4, 0.5), twitch: land, recoil: ease(1 - touch) }), v), faces: [] };
}, CAP_TOP);
shot("8b", 8, () => Math.max(B(8).end - 0.95, WE("L06", "window") + 0.03), NIGHT, (u, x) => {   // the lump under the quilt, the light shaking, looking at the window; the shutter gives a hand's width
  const t = x.t, k = ease(u / x.dur), r = CO.bedroom(cam(lerp(0.3, 0.55, k), lerp(2.7, 2.9, k), 1.3), t, { state: "moon", shutter: 0.18 * ramp(u, 0.4, x.dur), creak: 0.3, lucia: { pose: "tent", torch: 0.85 + 0.1 * Math.sin(t * 33), shake: 0.7, breathe: 0.5 } });
  return { svg: r.back + r.bed + r.tint + r.light, faces: [] };
}, CAP_TOP);

// ---- 9 (calm): silence; a cat steps onto the sill through the gap, sits, licks a paw. She breathes out and laughs: "Just a cat."
const CATX = 0.4;
const catQ = (r, x = CATX) => { const wl = r.at(0, 0, CO.ROOM.back), cx = lerp(70, 180, x); return V(wl.x + cx * wl.s / 100, wl.y - 95.5 * wl.s / 100); };
// the cat's extras, in its own units (the lib draws them between the window and the shutters): fur tufts, a puffed tail, a licked paw
function catOv(t, o) {
  let ov = ""; const f = o.fur ?? 0, pose = o.pose || "sit";
  if (pose === "sit" && (o.lick ?? 0) > 0.02) {
    const lk = o.lick, w = Math.sin(t * 17) * 0.5 + 0.5, up = V(7.2, -22.5 - 3 * w), base = V(7, -9);
    ov += `<path d="M${base.x},${base.y} L${lerp(base.x, up.x, lk)},${lerp(base.y, up.y, lk)}" stroke="#22202e" stroke-width="4.8" stroke-linecap="round"/><path d="M${base.x},${base.y} L${lerp(base.x, up.x, lk)},${lerp(base.y, up.y, lk)}" stroke="#c2c3cc" stroke-width="3.8" stroke-linecap="round"/><ellipse cx="${lerp(base.x, up.x, lk) + 0.4}" cy="${lerp(base.y, up.y, lk)}" rx="2.7" ry="2.1" fill="#c2c3cc" stroke="#22202e" stroke-width="0.4"/><ellipse cx="${n(7.6)}" cy="${n(-27.4 - 0.6 * w)}" rx="${n(1.5 * lk)}" ry="${n(0.9 * lk)}" fill="#e48a96" opacity="${(0.9 * lk).toFixed(2)}"/>`;
  }
  if (f > 0.02 && pose !== "walk") {
    // fur locks along the rising spine: two layers of soft curved leaf-shaped clumps of different length, width and lean, round tips (not a row of spikes)
    for (const [lay, N, col, sc] of [[0, 9, "#6b6c78", 1.5], [1, 12, "#9a9ba5", 1.1]]) for (let i = 0; i < N; i++) { if (hz(i * 4.7 + lay * 9) < 0.18) continue;
      const u = (i + 0.5 * lay) / (N - 1), bx = (pose === "sit" ? lerp(-9.6, -2.8, u) : lerp(-17, 12, u)) + (hz(i * 2.3 + lay * 5) - 0.5) * 1.1, by = (pose === "sit" ? lerp(-2, -25, u) : -20 + 0.8 * Math.sin(u * 5)) + (hz(i + 6 + lay) - 0.5) * 0.9;
      const h = (1.4 + 4.2 * hz(i * 1.7 + 4 + lay * 3) ** 1.5) * f * sc, w = (1.5 + 2.3 * hz(i * 3.1 + lay)) * (0.6 + 0.4 * f), lean = (hz(i + 9 + lay * 2) - 0.5) * 2.4 * f, nx = pose === "sit" ? -0.85 : 0.0, ny = pose === "sit" ? -0.5 : -1;
      const tx = bx + nx * h + lean, ty = by + ny * h, mx = bx + nx * h * 0.5 + lean * 1.4, my = by + ny * h * 0.55;
      ov += `<path d="M${n(bx - w)},${n(by + 0.5)} Q${n(mx - w * 1.1)},${n(my)} ${n(tx)},${n(ty)} Q${n(mx + w * 1.3)},${n(my + 0.3)} ${n(bx + w)},${n(by + 0.5)} Z" fill="${col}" stroke="#3a3846" stroke-width="0.2" stroke-linejoin="round" opacity="0.95"/>`;
    }
    if (pose === "sit") { const d = "M-7,-3 Q-20,-1 -16,-9 Q-13,-14 -17,-17"; ov += `<path d="${d}" stroke="#22202e" stroke-width="${n(5.4 + 4 * f)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#8f9099" stroke-width="${n(4.2 + 4 * f)}" fill="none" stroke-linecap="round"/>` + [0, 1, 2, 3, 4].map((i) => `<path d="M${n(-18 + i * 0.6)},${n(-3 - i * 3.4)} l${n(-1.6 - 1.2 * f)},${n(-0.5)}" stroke="#a2a3ad" stroke-width="0.7" stroke-linecap="round"/>`).join(""); }
  }
  return ov;
}
const catSpec = (t, o) => ({ ear: o.ear ?? 0, rot: o.rot, stretch: o.stretch, alarm: clamp((o.fur ?? 0) * 1.6), x: o.x ?? CATX, pose: o.pose || "sit", dir: o.dir ?? 1, ph: o.ph, tail: o.tail ?? 1, look: o.look ?? 0, squash: o.squash ?? 0, lift: o.lift ?? 0, ov: catOv(t, o) });
shot("9a", 9, () => B(9).at, NIGHT, (u, x) => {
  const t = x.t, tL = CAT_LAND() - B(9).at, walk = u < tL + 0.1, cx = lerp(0.04, CATX, ease(u / (tL + 0.1))), k = ease(u / x.dur);
  const r = CO.bedroom(cam(lerp(1.0, 1.05, k), lerp(3.3, 3.42, k), 1.25), t, { state: "moon", shutter: lerp(0.18, 0.55, ramp(u, 0, 0.5)), curtain: 0.2, lucia: luciaSt(x, { eyes: 1, look: 0.9, brow: 0, settle: ramp(u, 0.0, 0.75), shake: 0.6 * (1 - ramp(u, 0, 0.5)) }),
    cat: catSpec(t, { x: cx, pose: walk ? "walk" : "sit", ph: t * 2.0, lick: ramp(u, tL + 0.12, tL + 0.4) * (1 - ramp(u, x.dur - 0.15, x.dur)), tail: 1.2 }) });
  return { svg: r.back + r.bed + r.tint + r.light, faces: [] };
}, CAP_TOP);
shot("9b", 9, () => LN("L07").at - 0.25, NIGHT, (u, x) => {   // she breathes out and laughs: her eyes go to the sill, then to us; small mouth shapes
  const t = x.t, k = ease(u / x.dur), tk = talkAt(LN("L07"), t - LN("L07").at), v = kv({ x: 540, y: 960, z: 1.0 }, { x: 540, y: 940, z: 1.05 }, k);
  return { svg: view(CO.luciaClose(t, { eyes: 1, squeeze: 0, tremble: 0.1 * (1 - k), brow: lerp(-0.5, 0.2, ramp(u, 0.1, 1.0)), breathe: lerp(1.6, 1, k), pull: 2.4 * (1 - ramp(u, 0.1, 0.9)), lucia: { smile: 0.4, talk: tk * 0.26, look: lerp(0.95, 0.05, ramp(u, 0.35, 1.1)), grip: 0.6, headDy: 70 * (1 - ramp(u, 0.05, 0.85)) } }) + torchProp(t, true) + bookProp(), v), faces: [face(V(520, 880), 330, v)] };
}, CAP_FACE);
// the book she set down: closed, on the quilt under her left hand (she takes it up again with the torch in 12a)
function bookProp() {
  return `<g transform="translate(205,1600) rotate(-9)"><rect x="-150" y="-62" width="300" height="124" rx="10" fill="#8c2f33" stroke="#15142c" stroke-width="4"/><rect x="-150" y="-62" width="34" height="124" rx="8" fill="#6a2024" stroke="#15142c" stroke-width="3"/><rect x="-108" y="-48" width="236" height="96" rx="6" fill="none" stroke="#e0a04a" stroke-width="3" stroke-dasharray="10 7"/><circle cx="10" cy="0" r="22" fill="#e0a04a" stroke="#15142c" stroke-width="3"/><path d="M-150,62 H150" stroke="#f1ece0" stroke-width="9"/></g>`;
}
// the torch she kept: lying along her right hand on the quilt edge, its beam on her chin (on = lit)
function torchProp(t, on) {
  return `<g transform="translate(790,1585) rotate(-72)"><rect x="-22" y="-150" width="44" height="170" rx="10" fill="#8f98a8" stroke="#15142c" stroke-width="4"/><rect x="-34" y="-196" width="68" height="56" rx="8" fill="#b9c2d0" stroke="#15142c" stroke-width="4"/><rect x="-6" y="-92" width="14" height="30" rx="4" fill="#c23a2e"/><ellipse cx="0" cy="-198" rx="32" ry="9" fill="${on ? "#fff8d8" : "#6a7080"}" stroke="#15142c" stroke-width="3"/></g>` + (on ? `<g style="mix-blend-mode:screen"><ellipse cx="600" cy="1450" rx="260" ry="150" fill="#ffd890" opacity="${(0.2 + 0.03 * Math.sin(t * 7)).toFixed(2)}" filter="url(#co-soft2)"/></g>` : "");
}

// ---- 10: the cat's fur rises, it stares past her into the corner, crouches and bolts; the shutters swing wide by themselves
shot("10a", 10, () => B(10).at, NIGHT, (u, x) => {   // CLOSE on the cat: tufts rise along its back, the tail swells, it stares into the corner
  const t = x.t, fur = ramp(u, 0.5, 1.2), k = ease(u / x.dur);
  const r = CO.bedroom(cam(1.05, 3.42, 1.25), t, { state: "moon", shutter: 0.55, curtain: 0.2, lucia: luciaSt(x, { eyes: 1, look: 0.9, brow: -0.8 }), cat: catSpec(t, { pose: "sit", ear: ramp(u, 0.1, 0.24), look: ramp(u, 0.3, 0.4), fur, tail: 1 + fur, squash: 0.35 * ramp(u, 0.6, 1.0) }) });
  const q = catQ(r);
  return { svg: view(r.back + r.bed + r.tint + r.light, { x: q.x - 20, y: q.y - 80, z: lerp(2.3, 2.6, k) }), faces: [] };
}, CAP_TOP);
shot("10b", 10, () => CAT_BOLT() - 0.4, NIGHT, (u, x) => {   // it crouches, pushes off and is gone behind the shutter; the camera settles on the empty sill
  const t = x.t, k = ease(u / x.dur), c0 = 0.35, sp = 0.14, pu = clamp((u - c0 - sp) / 0.38), spring = u > c0 && u <= c0 + sp, bolt = u > c0 + sp, su = clamp((u - c0) / sp);
  const r = CO.bedroom(cam(lerp(1.05, 1.1, k), lerp(3.42, 3.5, k), 1.25), t, { state: "moon", shutter: 0.55, curtain: 0.2, lucia: luciaSt(x, { eyes: 1, look: 0.9, brow: -0.9 }),
    cat: catSpec(t, { x: bolt ? lerp(CATX - 0.04, -0.5, ease(pu)) : lerp(CATX, CATX - 0.04, su), pose: bolt ? "bolt" : "sit", dir: bolt || spring ? -1 : 1, look: 1, fur: 1, tail: 2, squash: bolt ? 0 : spring ? 0.6 * (1 - su) : ramp(u, 0, c0 - 0.05) * 0.85, stretch: spring ? ease(su) : 0, rot: spring ? 48 * ease(su) : 0, lift: bolt ? 22 * Math.sin(Math.PI * pu) : spring ? 6 * su : 0 }) });
  const q = catQ(r);
  return { svg: view(r.back + r.bed + r.tint + r.light, kv({ x: q.x - 20, y: q.y - 80, z: 2.6 }, { x: q.x - 90, y: q.y - 40, z: 1.6 }, ease(u / 0.9))), faces: [] };
}, CAP_TOP);
shot("10c", 10, () => B(10).at + 1.65, NIGHT, (u, x) => {   // the shutters swing wide on their hinges; the curtains answer; the light slides along the floor toward the corner
  const t = x.t, k = ease(u / x.dur), op = ramp(t, SHUTTER_OPEN() - 0.2, SHUTTER_OPEN() + 0.9), settle = 0.04 * Math.sin((t - SHUTTER_OPEN()) * 9) * Math.exp(-(t - SHUTTER_OPEN()) * 1.4);
  const r = CO.bedroom(cam(lerp(1.1, 1.45, ease(u / x.dur)), lerp(3.5, 3.1, k), 1.25), t, { state: "moon", shutter: clamp(lerp(0.55, 1, op) + (t > SHUTTER_OPEN() + 0.9 ? settle : 0)), creak: tri(t, SHUTTER_OPEN() + 0.3, 0.7), curtain: 0.2, sway: 2.2 + 2 * op + 3 * ramp(u, x.dur - 1.0, x.dur), spillShift: 0.5 * ramp(u, x.dur - 1.3, x.dur), lucia: luciaSt(x, { eyes: 1, look: 0.9, brow: -0.9 }) });
  return { svg: r.back + r.bed + r.tint + r.light, faces: [] };
}, CAP_TOP);

// ---- 11: "Who's still awake?" from the dark corner
shot("11a", 11, () => B(11).at, NIGHT, (u, x) => {
  const t = x.t, k = ease(u / x.dur), r = CO.bedroom(cam(1.2, lerp(1.4, 1.25, k), 1.2, 1100), t, { state: "moon", shutter: 1, curtain: 0.15, lucia: luciaSt(x, { turn: 0.2, eyes: 1, brow: -1, grip: 1, tremble: 0.4, breathe: 1.4 }) });
  const rise = ramp(u, 0.1, 0.9), tk = talkAt(LN("L08"), t - LN("L08").at), step = ramp(u, 0.1, 1.1);
  // he steps out of the dark corner (a shift of weight into the moonlight): fully opaque, only a shadow veil lifts off him
  const co = CO.coco(r.at(lerp(2.25, 1.85, step), 0, lerp(4.9, 4.6, step)), { dir: -1, turn: 0.8 + 0.1 * Math.sin(t * 1.5), talk: tk, glint: 0.5 + 0.5 * rise, headY: lerp(10, 0, rise) + 3 * tk, headX: -4 * tk, tilt: lerp(10, -3, rise) + 5 * tk + idle(t, 1.5, 1.1), blink: blinkAt(t, 14), sway: 1.4, rimSide: 1, walk: u < 1.2 ? 0.25 + 0.5 * u : undefined }, t);
  // the camera pushes in on him (head right of centre, room for the hood and the reaching hand on the side): his face is big enough to read the line
  const zz = lerp(1.7, 2.1, ease(u / x.dur)), cl3 = (a, lo, hi) => Math.min(hi, Math.max(lo, a)), v = { x: cl3(co.head.x - 40, 540 - 540 * (1 - 1 / zz) + 8, 540 + 540 * (1 - 1 / zz) - 8), y: cl3(co.head.y + 230, 960 - 960 * (1 - 1 / zz) + 8, 960 + 960 * (1 - 1 / zz) - 8), z: zz };
  const veil = `<linearGradient id="co-cv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0a0f2a" stop-opacity="0"/><stop offset="0.55" stop-color="#0a0f2a" stop-opacity="0.7"/><stop offset="1" stop-color="#0a0f2a" stop-opacity="0.92"/></linearGradient><rect x="-400" y="-400" width="3000" height="3200" fill="url(#co-cv)" opacity="${(0.95 * (1 - ramp(u, 0.2, 0.85))).toFixed(3)}"/>`;   // the corner's shadow: he starts inside it, his hood and shoulder break out of it before the first word
  return { svg: view(r.back + r.bed + r.tint + r.light + `<g style="filter:brightness(${lerp(0.4, 0.82, rise).toFixed(3)})">${co.svg}</g>` + veil, v), faces: [face(co.head, 100, v)] };
}, [230, 170, 330, 400]);
shot("11b", 11, () => B(11).end - Math.min(1.3, B(11).dur - 2.0), NIGHT, (u, x) => {   // her eyes find the voice in the corner, her grip tightens, then the torch
  const t = x.t, k = ease(u / x.dur), v = kv({ x: 540, y: 960, z: 1.0 }, { x: 540, y: 930, z: 1.1 }, k);
  return { svg: view(CO.luciaClose(t, { eyes: 1, squeeze: 0, tremble: 0.5 + 0.4 * k, brow: -1, breathe: 1.8, shadow: 0.25 + 0.3 * k, lucia: { look: lerp(-0.3, 0.95, ramp(u, 0.1, 0.5)), smile: -0.4, fast: 1, grip: lerp(0.45, 1, ramp(u, 0.3, 0.9)) } }) + torchProp(t, true) + bookProp(), v), faces: [face(V(520, 880), 330, v)] };
}, CAP_FACE);

// ---- 12: "She did the only thing that works": thumb on the switch, light off, the book and torch tucked under, eyes shut
shot("12a", 12, () => B(12).at, NIGHT, (u, x) => {
  const t = x.t, off = ramp(t, TORCH_OFF() - 0.04, TORCH_OFF() + 0.08), press = ramp(t, TORCH_OFF() - 0.25, TORCH_OFF() - 0.05) * (1 - ramp(t, TORCH_OFF() + 0.15, TORCH_OFF() + 0.4));
  const v = kv({ x: 540, y: 950, z: 1.1 }, { x: 540, y: 1000, z: 1.18 }, ease(u / x.dur));
  return { svg: view(CO.torchTent(t, { off, press, approach: ramp(t, TORCH_OFF() - 0.7, TORCH_OFF() - 0.3), rise: ramp(u, 0, 0.32), tuck: ramp(u, x.dur - 0.5, x.dur - 0.02), shake: 0.5 * (1 - off) + 0.1, turnPage: 0 }), v), faces: [] };
}, CAP_TOP);
shot("12b", 12, () => TORCH_OFF() + 0.45, NIGHT, (u, x) => {   // from above: his long shadow comes over the quilt, his hand hovers over her
  const k = ease(u / x.dur), v = kv({ x: 540, y: 960, z: 1.0 }, { x: 540, y: 990, z: 1.08 }, k);
  return { svg: view(topBed(x.t, { u: u / x.dur, tremble: 0.7, breathe: lerp(1.6, 0.7, k) }), v), faces: [face(V(545, 1672), 150, v)] };
}, CAP_TOP);

// ---- 13: THE HELD MOMENT (sound out): his long face leans over her closed eyes, inches away, sniffing her breath
const leanArgs = (r, t, o) => ({ pose: "lean", dir: -1, turn: o.turn ?? 0.3, headX: o.headX, headY: o.headY, tilt: o.tilt, sniff: o.sniff ?? 1, reveal: 0.7, glint: 0.9, poseB: o.poseB, mix: o.mix,
  A: { ...(o.A || r.bedP(40, -64)), rot: o.rot ?? 24, hand: { claw: 1, spread: 2, curl: 0.55, ...(o.hand || {}), lift: [0, 1, 2, 3].map((i) => (o.lift ?? 0.5) * Math.max(0, Math.sin(t * 2.2 - i * 0.9)) ** 3) } } });
shot("13a", 13, () => B(13).at, NIGHT, (u, x) => {   // he leans over the bed; the far hand stays behind his body
  const t = x.t, k = ease(u / x.dur), r = CO.bedroom(cam(-0.35, lerp(2.5, 2.7, k)), t, { state: "moon", shutter: 0, curtain: 0.15, lucia: luciaSt(x, { turn: 0, eyes: 0, squeeze: 0.9, tremble: 1, brow: -1, grip: 1, breathe: 0.5 }) });
  const lean = ramp(u, 0, 1.2), settle = tri(u, 1.35, 0.4), co = CO.coco(r.spots.lean, leanArgs(r, t, { headX: lerp(14, 6, lean) + 3 * settle, headY: lerp(37, 26, lean) + 1.5 * Math.sin(t * 2.1) + 5 * settle, tilt: lerp(26, 14, lean) - 4 * settle }), t);
  return { svg: r.back + r.bed + r.tint + r.light + nite(co.svg), faces: [face(co.head, 100)] };
}, CAP_TOP);
shot("13b", 13, () => B(13).at + 1.5, NIGHT, (u, x) => {   // from above: the face comes down, the nostrils work
  const t = x.t, k = ease(u / x.dur), v = kv({ x: 540, y: 950, z: 1.03 }, { x: 540, y: 985, z: 1.1 }, k);
  return { svg: view(CO.heldMoment(t, { near: lerp(0.45, 1, ease(u / 1.6)), sniff: 1, tremble: 1, glint: 0.9 + 0.1 * Math.sin(t * 3), blink: 0 }), v), faces: [face(V(556, 520), 230, v)] };
}, CAP_TOP);
shot("13c", 13, () => B(13).end - 0.9, NIGHT, (u, x) => {   // her lids tremble, the jaw tightens, a hair's breadth from his face
  const t = x.t, k = ease(u / x.dur), v = kv({ x: 528, y: 900, z: 1.5 }, { x: 548, y: 790, z: 1.0 }, k);   // eases out toward the scale her face has in 14a (the scene has no picture above y=0, so the match stops here)
  return { svg: view(CO.luciaClose(t, { eyes: 0, squeeze: lerp(0.8, 1, tri(u, 0.45, 0.4)), tremble: 1, breathe: 0.4, shadow: 0.85, lucia: { smile: -0.5 * ramp(u, 0.2, 0.7) }, shiftY: 300 * k }), v), faces: [face(V(540, 880 + 300 * k), 330, v)] };
}, CAP_FACE);

// ---- 14: "I can hear your heart." (the heartbeat starts on "heart")
const nite = (svg, b = 0.8) => `<g style="filter:brightness(${b})">${svg}</g>`;
const hbPulse = (t) => { let m = 0; for (const q of HEART()) m = Math.max(m, t >= q && t < q + 0.28 ? Math.sin((t - q) / 0.28 * Math.PI) : 0); return m; };
shot("14a", 14, () => B(14).at, NIGHT, (u, x) => {   // the paired faces sit LOW in the frame: the caption has the whole upper third
  const t = x.t, k = ease(u / x.dur), tk = talkAt(LN("L10"), t - LN("L10").at), v = kv({ x: 548, y: 790, z: 1.0 }, { x: 548, y: 815, z: 1.06 }, k);
  return { svg: view(CO.heldMoment(t, { near: 1, sniff: 0.4, talk: tk, tremble: 1, glint: 1, blink: blinkAt(t, 15) * 0 }), v), faces: [face(V(556, 500), 165, v)] };
}, CAP_TOP);
shot("14b", 14, () => B(14).end - Math.min(1.3, B(14).dur - 1.8), NIGHT, (u, x) => {   // the side lean again, closer and higher: he bows lower with each heartbeat
  const t = x.t, hb = hbPulse(t), k = ease(u / x.dur), r = CO.bedroom(cam(lerp(-0.2, -0.3, k), lerp(2.55, 2.7, k), 1.3), t, { state: "moon", shutter: 0, curtain: 0.15, lucia: luciaSt(x, { turn: 0, eyes: 0, squeeze: 0.9, tremble: 0.8, brow: -1, grip: 1, breathe: 0.6 + 0.8 * hb }) });
  const co = CO.coco(r.spots.lean, leanArgs(r, t, { headX: lerp(10, 4, k), headY: lerp(30, 22, k) + 4 * hb - 6 * ramp(u, 0.7, 1.2), tilt: lerp(16, 8, k) + 3 * ramp(u, 0.7, 1.2), sniff: 0.2, lift: 0.4 * hb, hand: { curl: lerp(0.62, 0.22, ramp(u, 0.6, 1.1)) } }), t);
  return { svg: r.back + r.bed + r.tint + r.light + nite(co.svg), faces: [face(co.head, 100)] };
}, CAP_TOP);

// ---- 15: "She didn't move. She breathed like a sleeping child." his fingers hover over her cheek, then pull back
shot("15a", 15, () => B(15).at, NIGHT, (u, x) => {
  const t = x.t, k = ease(u / x.dur), hv = ramp(u, 0, 0.9) * (1 - ramp(u, x.dur - 1.1, x.dur - 0.2)), wy = lerp(330, 760, hv) + 12 * Math.sin(t * 2.1), wx = lerp(960, 880, hv) + 8 * Math.sin(t * 1.7);
  const base = CO.luciaClose(t, { eyes: 0, squeeze: 0.9, tremble: lerp(0.8, 0.1, ramp(u, 0, 1.8)), breathe: lerp(1.0, 0.45, ramp(u, 0, 1.5)), shadow: 0.55 });
  const hand = `<g>${ellp(wx - 120, wy + 330, 150, 30, "#101840", `opacity="${(0.15 * hv).toFixed(2)}" filter="url(#co-soft2)"`)}${CO_arm(t, wx, wy, hv)}</g>`;   // the shadow lies on her cheek well below the fingertips: a clear air gap
  const v = kv({ x: 560, y: 940, z: 1.05 }, { x: 600, y: 900, z: 1.18 }, k);
  return { svg: view(base + hand, v), faces: [face(V(520, 880), 330, v)] };
}, CAP_TOP);
function CO_arm(t, wx, wy, hv) {   // his hand above her cheek: the fingers hang apart and bent, never touching
  return `<g style="filter:brightness(0.9) saturate(0.9)">` + CO.arm({ root: { edge: "top", at: 0.92 }, wrist: V(wx, wy), s: 2.0, w0: 300, w1: 180, bare: 0.4, bend: 0.1, sleeve: "#303c7a", cuff: "rag", seed: 5, t, ink: "#15142c", rot: 180 + 16, hand: { who: "coco", len: 1.75, thick: 1.8, curl: [0.5, 0.38, 0.44, 0.58].map((v, i) => v + 0.1 * Math.sin(t * 2.3 + i)), spread: 1.9, thumb: 0.7, tcurl: 0.4, side: -1 } }) + `</g>`;
}
shot("15b", 15, () => B(15).end - Math.min(1.7, B(15).dur - 2.2), NIGHT, (u, x) => {   // wide: the retraction goes on from 15a; the chin leads, then the shoulders, then the spine
  const t = x.t, k = ease(u / x.dur), r = CO.bedroom(cam(-0.35, lerp(2.7, 2.55, k)), t, { state: "moon", shutter: 0, curtain: 0.15, lucia: luciaSt(x, { turn: 0, eyes: 0, squeeze: 0.7, tremble: 0.2, brow: -0.6, grip: 0.6, breathe: 0.5 }) });
  const chin = ramp(u, 0, 0.7), body = ramp(u, 0.3, x.dur), args = { headX: lerp(6, -2, chin), headY: lerp(24, -8, chin), tilt: lerp(14, -4, chin), sniff: 0.4 * (1 - chin), rot: lerp(30, 44, k), lift: 0.2, poseB: "stand", mix: ease(body) * 0.9, hand: { claw: 0, spread: 2.6, curl: [0.14, 0.2, 0.3, 0.34] } };
  // the claw was leaving upward in 15a: 15b opens with it still HIGH beside the hood and carries the same outward arc, then the arm comes down to his side by the end of the shot (the same hanging arm 16a opens on)
  const ln = r.spots.lean, kk = ln.s / 100, hi = r.bedP(122, -232), out0 = r.bedP(140, -250), hang = V(ln.x - 30 * kk, ln.y - 96 * kk), lowK = ramp(u, 0.45, x.dur - 0.12), arc = lp(hi, out0, ease(u / x.dur));
  const co = CO.coco(ln, leanArgs(r, t, { ...args, A: lp(arc, hang, lowK) }), t);
  return { svg: r.back + r.bed + r.tint + r.light + nite(co.svg), faces: [face(co.head, 100)] };
}, [170, 230, 330, 400]);

// ---- 16 (calm): the floor creaks away, the shutter closes, he glides out low along the tiles
shot("16a", 16, () => B(16).at, NIGHT, (u, x) => {   // he walks away behind the bed toward the door: weight passes from hip to hip
  const t = x.t, k = u / x.dur, r = CO.bedroom(cam(lerp(-0.1, -0.5, ease(k)), 1.9, 1.25, 1100), t, { state: "moon", shutter: 1, curtain: 0.15, lucia: luciaSt(x, { turn: 0, eyes: 0, squeeze: 0.4, brow: -0.3, breathe: 0.6 }) });
  const co = CO.coco(r.at(lerp(0.9, -1.2, ease(k)), 0, 4.6), { pose: "walk", poseB: "stand", mix: 0.15 * (1 - k), dir: -1, turn: 0, walk: x.t * 0.85, glint: 0.4, sway: 1.3 }, t);
  return { svg: r.back + r.bed + r.tint + r.light + nite(co.svg), faces: [] };
}, CAP_TOP);
shot("16b", 16, () => B(16).at + 1.05, NIGHT, (u, x) => {   // the shutter closes by itself; the lace settles
  const t = x.t, cl = ramp(t, SHUTTER_CLOSE() - 0.1, SHUTTER_CLOSE() + 0.85), k = ease(u / x.dur), r = CO.bedroom(cam(1.0, lerp(3.3, 3.4, k), 1.25), t, { state: "moon", shutter: 1 - cl, creak: 0.8 * tri(t, SHUTTER_CLOSE() + 0.35, 0.5), curtain: 0.2, sway: 1.8, lucia: luciaSt(x, { eyes: 0, squeeze: 0.4 }) });
  return { svg: r.back + r.bed + r.tint + r.light, faces: [] };
}, CAP_TOP);
shot("16c", 16, () => B(16).end - 0.75, NIGHT, (u, x) => {   // low and wide: the whole of him glides over the tiles to the door; the shutters are shut now
  const t = x.t, k = u / x.dur, r = CO.bedroom(cam(lerp(-0.7, -1.2, ease(k)), 1.35, 0.4, 1100), t, { state: "moon", shutter: 0, curtain: 0.15, lucia: luciaSt(x, { eyes: 0, squeeze: 0.4, turn: 0 }) });
  const co = CO.coco(r.at(lerp(-0.6, -1.5, ease(k)), 0, 4.1), { pose: "walk", dir: -1, turn: 0, walk: x.t * 0.85, glint: 0.4, sway: 1.5 }, t);
  return { svg: r.back + r.bed + r.tint + r.light + nite(co.svg), faces: [] };
}, CAP_TOP);

// ---- 17: at the door his hooded head turns back to look at her; then he steps through and the door swings shut
const DOORX = -2.95;   // he walks left across the doorway: the left jamb hides him (body first, the trailing hem last)
shot("17a", 17, () => B(17).at, NIGHT, (u, x) => {   // ONE continuous shot: the door opens, he turns, holds the look at her through "back", steps through the doorway (the jamb hides him), the door swings shut
  const t = x.t, r = CO.bedroom(cam(-1.15, 1.75, 1.25, 1100), t, { state: "moon", shutter: 0, curtain: 0.15, door: 0.65 * ramp(u, 0, 0.5) * (1 - ramp(u, 3.0, 3.3)), lucia: luciaSt(x, { eyes: 0, squeeze: 0.3, turn: 0 }) });
  const a = ramp(u, 0.4, 1.0), b = ramp(u, 1.0, 1.5), c = ramp(u, 2.1, 2.45), d = ramp(u, 2.45, 2.7), go = ramp(u, 2.55, 3.05);
  // the body keeps its one direction (walking left, away); only the HEAD turns: eyes, head, then it looks back over the shoulder (mirrored head, no body flip)
  const dir = -1, backLook = u >= 1.0 && u < 2.45, headDir = backLook ? -1 : 1;
  const turn = u < 1.0 ? a : u < 2.1 ? lerp(1, 0.4, b) : u < 2.45 ? lerp(0.4, 1, c) : lerp(1, 0, d);
  const Z = lerp(4.9, 5.35, go), X = lerp(-1.62, DOORX, ramp(u, 2.3, 3.05));
  const common = { pose: go > 0.05 ? "walk" : "stand", dir, turn, headDir, glint: 0.3 + 0.7 * a, headX: backLook ? -5 * b * (1 - c) : 0, tilt: backLook ? 4 * b * (1 - c) : 0, blink: 0, sway: 1.2, walk: go > 0.05 ? x.t * 0.85 : undefined };
  // his near hand is on the door latch while the door opens, then lets go and hangs
  const dop = 0.65 * ramp(u, 0, 0.5) * (1 - ramp(u, 3.0, 3.3)), hlw = 86 * (1 - 0.8 * dop), hh = r.wall(-228 + hlw * 0.86, -100), g = ramp(u, 0.0, 0.2) * (1 - ramp(u, 0.5, 0.95));
  const co0 = CO.coco(r.at(X, 0, Z), common, t);
  const co = g > 0.001 ? CO.coco(r.at(X, 0, Z), { ...common, A: { x: lerp(co0.handA.x, hh.x, g), y: lerp(co0.handA.y, hh.y, g), rot: 0, hand: { curl: 0.55 * g + 0.25 * (1 - g) } } }, t) : co0;
  const ck = ramp(go, 0.15, 0.75), mg = 0.9 * (1 - ck), q = (X2, Y2) => r.at(X2, Y2, 5), poly = [q(-2.32 - mg, -0.02), q(-1.38 + mg, -0.02), q(-1.38 + mg, 2.1), q(-2.32 - mg, 2.1)].map((p) => `${n(p.x)},${n(p.y)}`).join(" ");
  const fig = go > 0.02 ? `<clipPath id="doorclip"><polygon points="${poly}"/></clipPath><g clip-path="url(#doorclip)">${nite(co.svg)}</g>` : nite(co.svg);   // behind the wall plane only the doorway shows him
  const hd = co.head, h0 = r.at(-1.62, 1.95, 4.9), v = { x: h0.x - 20 - 30 * go, y: h0.y + 170, z: 1.7 };   // the camera holds the doorway: he walks out of it
  return { svg: view(r.back + r.bed + r.tint + r.light + fig, v), faces: go < 0.9 ? [face(co.head, 100, v)] : [] };
}, CAP_TOP);

// her weight on the mattress edge: the quilt sags toward her hip with folds running into it, the pillow-side cushion shadow, her shoe flat on the floor with a contact shadow
function seatFx(r, br = 0) {
  const b = r.spots.bedside, k = b.s / 100, H = { x: b.x + 6 * k, y: b.y - 54 * k };
  let g = ellp(H.x - 6 * k, H.y - 8 * k, 70 * k, 20 * k, "#4a2a3a", `opacity="0.38" style="mix-blend-mode:multiply" filter="url(#co-soft)"`);
  g += `<path d="M${(H.x - 58 * k).toFixed(1)},${(H.y - 30 * k).toFixed(1)} Q${(H.x - 20 * k).toFixed(1)},${(H.y + 6 * k).toFixed(1)} ${(H.x + 36 * k).toFixed(1)},${(H.y - 14 * k).toFixed(1)} L${(H.x + 36 * k).toFixed(1)},${(H.y - 36 * k).toFixed(1)} Z" fill="#5a2a30" opacity="0.5"/>`;
  for (let i = 0; i < 6; i++) { const a = -2.9 + i * 0.28 + 0.03 * br, L = (48 + 26 * ((i * 37) % 5) / 4) * k; g += `<path d="M${(H.x - 10 * k).toFixed(1)},${(H.y - 6 * k).toFixed(1)} q${(Math.cos(a) * L * 0.5).toFixed(1)},${(Math.sin(a) * L * 0.5 - 8 * k).toFixed(1)} ${(Math.cos(a) * L).toFixed(1)},${(Math.sin(a) * L).toFixed(1)}" stroke="${i % 2 ? "#7a2a30" : "#f2c890"}" stroke-width="${(2.2 * k).toFixed(1)}" fill="none" stroke-linecap="round" opacity="${i % 2 ? 0.55 : 0.4}"/>`; }
  return g + ellp(b.x + 40 * k, b.y + 2 * k, 38 * k, 6 * k, "#2a1820", `opacity="0.5"`);
}
// drawn AFTER her: the quilt's edge lies over the top of her thigh (she sits on the mattress under it), so the leg goes down from the bed edge instead of looking knelt on the floor
function seatOver(r) {
  const b = r.spots.bedside, k = b.s / 100, id = `co-seat${Math.round(b.x)}`;
  return `<clipPath id="${id}"><path d="M${(b.x - 118 * k).toFixed(1)},${(b.y - 70 * k).toFixed(1)} L${(b.x - 18 * k).toFixed(1)},${(b.y - 74 * k).toFixed(1)} L${(b.x - 18 * k).toFixed(1)},${(b.y - 50 * k).toFixed(1)} Q${(b.x - 60 * k).toFixed(1)},${(b.y - 40 * k).toFixed(1)} ${(b.x - 118 * k).toFixed(1)},${(b.y - 52 * k).toFixed(1)} Z"/></clipPath><g clip-path="url(#${id})">${r.bed}</g>`;
}
// ---- 18 (calm): dawn at the shutter seam. "Abuela" strokes Lucia's hair and sings, her weight on the mattress edge; Lucia finally relaxes
shot("18a", 18, () => B(18).at, 0.35, (u, x) => {
  const t = x.t, k = ease(u / x.dur), ph = strokePh(t), tk = talkAt(LN("L13"), t - LN("L13").at);
  const r = CO.bedroom(cam(lerp(-0.7, -0.62, k), lerp(1.6, 1.75, k)), t, { state: "dawn", shutter: 0.3, curtain: 0.1, lucia: luciaSt(x, { turn: 0.8, eyes: lerp(1, 0.25, ramp(u, 0.2, 1.8)) * (1 - 0.8 * blinkAt(t, 21)), look: -0.9, brow: lerp(-0.8, 0.1, ramp(u, 0, 1.6)), pale: 0.45, dent: dentOf(t) }) });
  const a = CO.abuela(r.spots.bedside, { seat: 44, dir: -1, turn: 0.75 + 0.05 * Math.sin(t * 0.8), smile: 0.6, talk: tk, lean: 9 + idle(t, 0.8, 0.9), blink: blinkAt(t, 22), A: { ...r.bedP(34 + 6 * ph, -88 + 2 * Math.cos(t * TAU * 0.62)), rot: -12 + 6 * ph, bend: 0.12, hand: { curl: 0.3 + 0.1 * ph } } }, t);
  const dent = ellp(r.spots.bedside.x + 20, r.spots.bedside.y - 14, 120, 20, "#6a4a5a", `opacity="0.3" style="mix-blend-mode:multiply" filter="url(#co-soft)"`);   // the mattress gives under her
  return { svg: r.back + r.bed + dent + seatFx(r, ph) + r.tint + r.light + a.svg + motes(t, { cnt: 22, x0: 100, x1: 980, y0: 300, y1: 1500, a: 0.45, r0: 1.5, r1: 3, seed: 51, speed: 25, start: 0, fade: 0.1, col: "#fff6dc" }), faces: [face(a.head, 120)] };
}, CAP_TOP);
shot("18b", 18, () => B(18).end - Math.min(1.2, B(18).dur - 1.4), 0.35, (u, x) => {   // her face lets go
  const t = x.t, k = ease(u / x.dur), v = kv({ x: 540, y: 960, z: 1.0 }, { x: 540, y: 930, z: 1.08 }, k);
  return { svg: view(CO.luciaClose(t, { dawn: 1, eyes: lerp(0.6, 0, ramp(u, 0.1, 0.8)), squeeze: 0, tremble: 0, breathe: 0.8, brow: 0.2, lucia: { smile: lerp(-0.1, 0.5, k), pale: 0.3, roll: 3 * Math.sin(t * 0.8) }, hand: { stroke: 0 } }), v), faces: [face(V(520, 880), 330, v)] };
}, CAP_FACE);

// ---- 19: the real Abuela's voice from the hall: "Lucia? Who's singing in there?" Lucia's eyes open
shot("19a", 19, () => B(19).at, 0.35, (u, x) => {
  const t = x.t, k = ease(u / x.dur), tk = talkAt(LN("L14"), t - LN("L14").at), dr = ramp(u, 0, 0.5), ph = strokePh(t) * (1 - ramp(u, 0.4, 0.8));
  const r = CO.bedroom(cam(lerp(-0.66, -0.72, k), lerp(1.0, 1.15, k)), t, { state: "dawn", shutter: 0.3, curtain: 0.1, door: dr, hallFigure: { talk: tk, turn: 0.3, dark: 0.9, lean: 5 + 3 * tk }, lucia: luciaSt(x, { turn: 0.8, eyes: ramp(u, 0.35, 0.7), look: -0.9, brow: -1, pale: 0.55 }) });
  const a = CO.abuela(r.spots.bedside, { seat: 44, dir: -1, turn: lerp(0.75, 0.4, ramp(u, 0.1, 0.9)), smile: 0.2, talk: 0, lean: 9 + idle(t, 0.6, 0.9), blink: blinkAt(t, 23), A: { ...r.bedP(34 + 7 * ph * 0.4, -88), rot: -12, bend: 0.12, hand: { curl: 0.3 } } }, t);
  return { svg: r.back + r.bed + seatFx(r, 0) + r.tint + r.light + a.svg, faces: [face(a.head, 120)] };
}, CAP_TOP);
shot("19b", 19, () => B(19).at + Math.max(1.3, B(19).dur - 1.6), 0.35, (u, x) => {   // her eyes open: a glance to the doorway, then down to the hand in her hair
  const t = x.t, k = ease(u / x.dur), v = kv({ x: 540, y: 960, z: 1.0 }, { x: 560, y: 950, z: 1.12 }, k);
  return { svg: view(CO.twistClose(t, { fake: 0, eyes: 1, look: lerp(-0.95, 0.75, ramp(u, 0.25, 0.95)), lookY: -1.1 * ramp(u, 0.45, 1.05), pale: 0.5, stroke: 0, lucia: { tremble: 0.3 + 0.4 * k } }), v), faces: [face(V(480, 880), 330, v)] };
}, CAP_TOP);

// ---- 20: she looks at the hand in her hair: the fingers are far too long (the ONLY shot where they are); "Abuela" leans in from above, solid; one glint like his. Cut.
shot("20a", 20, () => B(20).at, 0.3, (u, x) => {
  const t = x.t, fk = ramp(u, 0.25, 1.7), gl = ramp(u, x.dur - 0.34, x.dur - 0.2), k = ease(u / x.dur), v = kv({ x: 540, y: 960, z: 1.0 }, { x: 560, y: 900, z: 1.1 }, k), arr = ease(ramp(u, 0.1, 1.0));
  const tw = CO.twistClose(t, { fake: fk, eyes: 1, look: lerp(0.75, 1, ramp(u, 0, 0.8)), lookY: lerp(-1, -0.2, ramp(u, 1.3, 1.9)) - 0.5 * ramp(u, 2.2, 2.7), tight: ramp(u, 1.8, 2.6), pale: 0.6, stroke: 0, lucia: { tremble: 0.7 } });
  // her head and shoulder hang in from the top edge on the side that owns the hand: one opaque upside-down face on a neck, the sleeve going up out of frame
  const S = 13.5, th = -150, d0 = CO.abuela({ x: 0, y: 0, s: S * 100 }, { pose: "stand", dir: -1, turn: 0.8 }, 0), hx = lerp(900, 560, arr), hy = lerp(-120, 350, arr);   // she leans in from the right (the side that owns the hand): head, neck and shoulder in the frame, all opaque
  const sung = talkAt(LN("L13"), t - (B(20).at + 0.4));
  const abf = CO.abuela({ x: 0, y: 0, s: S * 100 }, { pose: "stand", dir: -1, turn: 0.8, smile: 0.3, talk: 0.16 * sung, blink: 0, glint: gl, breathe: 0 }, t);
  const fig = `<g transform="translate(${n(hx)},${n(hy)}) rotate(${th}) translate(${n(-d0.head.x)},${n(-d0.head.y)})">${abf.svg}</g>`;
  return { svg: view(tw + fig + (gl > 0.05 ? ellp(hx, hy, 190, 120, "#f6f2c4", `opacity="${(0.14 * gl).toFixed(2)}" ${SCR} filter="url(#co-soft)"`) : ""), v), faces: [face(V(480, 880), 330, v)] };
}, CAP_TOP);

// ---------------------------------------------------------------- timeline
SHOTS.sort((a, b) => a.off() - b.off());
for (const s of SHOTS) s.at = Math.max(0, s.off());
SHOTS.find((s) => s.id === "17a").capEnd = () => DOOR_T() - 0.15;
SHOTS.find((s) => s.id === "15b").capEnd = () => WE("L11", "child") - 0.05;   // his head rises through the upper third: the caption clears as the word ends   // the look-back caption goes as he clears the jamb
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; });
for (const s of SHOTS) if (s.end - s.at < 0.2) throw new Error("shot too short " + s.id + " " + s.at.toFixed(2) + "-" + s.end.toFixed(2));
export const TIMELINE = SHOTS.map((s) => ({ id: s.id, at: s.at, end: s.end, beat: s.beat }));
const shotAt = (time) => { let s = SHOTS[0]; for (const q of SHOTS) if (time >= q.at) s = q; return s; };
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3);
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };

// ---------------------------------------------------------------- captions: upper third at the captions.mjs defaults, moved only when a face sits there
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
const CAP_DEF = [560, 480, 400, 330, 260];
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
// a caption group never crosses a picture cut: in a shot only the words that START inside it are shown, as their own group
const effPhrase = (ln, pi, s) => {
  const ph = ln.phrases[pi], ws = ph.ws.filter((w) => ln.at + w[1] >= s.at - 0.05);
  return ws.length ? { ws, at: ws[0][1] } : null;
};
function capY(ln, pi, ph, time) {
  const s = shotAt(time), key = ln.id + ":" + pi + ":" + s.id;
  if (CAPCACHE.has(key)) return CAPCACHE.get(key);
  const t0 = Math.max(s.at, ln.at + ph.at), t1 = Math.min(s.capEnd ? s.capEnd() : 1e9, s.end, pi + 1 < ln.phrases.length ? ln.at + ln.phrases[pi + 1].at : ln.end + 0.3);
  const ts = []; for (let t = t0 + 0.02; t < t1; t += 0.3) ts.push(t); ts.push(Math.max(t0, t1 - 0.03));
  const fs = ts.map((t) => facesAt(Math.min(t, DUR - 0.01))).flat();
  let best = null, bs = 1e9;
  for (const y of s.capPref || CAP_DEF) { const b = capBox(ph, y); const bad = fs.filter((f) => hit(b, f)).length; if (!bad) { best = y; break; } if (bad < bs) { bs = bad; best = y; } }
  CAPCACHE.set(key, best); return best;
}
const phraseAt = (ln, u) => { let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i; return pi; };
const capVisible = (ln, time) => { const s = shotAt(time); return !(s.at >= ln.end - 1e-6 && time >= s.at); };
// the group on screen at `time`: the current phrase trimmed to this shot, or null (nothing yet / spoken before the cut)
const groupAt = (ln, time) => {
  const s = shotAt(time), u = time - ln.at, pi = phraseAt(ln, u); if (pi < 0 || (s.capEnd && time >= s.capEnd())) return null;
  const e = effPhrase(ln, pi, s); return e && u >= e.at - 0.04 ? { pi, ph: e } : null;
};
function captions(t) {
  const ln = lineAtTime(t); if (!ln || !capVisible(ln, t)) return "";
  const g = groupAt(ln, t); if (!g) return "";
  return captionSvg([g.ph], t - ln.at, { ...OPT, y: capY(ln, g.pi, g.ph, t) });
}
export const SUBS = { on: true };
_dbg.hero = hero; _dbg.OPEN = OPEN;


function render(time) {
  L.resetIds(); CO.resetIds();
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6), r = s.fn(t - s.at, { t, s, dur: s.end - s.at });
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${CO.defs()}${r.svg}${CO.finish(s.vig)}`, faces: r.faces || [], shot: s.id };
}
export function parts(time) { const r = render(time); return { pic: r.svg, cap: captions(time), shot: r.shot, faces: r.faces }; }
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));
export function probe(time) {
  const p = parts(time), ln = lineAtTime(time);
  let caption = null, captionLine = null;
  if (SUBS.on && ln && p.cap) {
    const g = groupAt(ln, time);
    if (g) { const b = capBox(g.ph, capY(ln, g.pi, g.ph, time)); caption = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }; captionLine = ln.id; }
  }
  return { shot: p.shot, faces: p.faces.map((f, i) => ({ id: "f" + i, x: f.x, y: f.y, r: f.r })), props: [], caption, captionLine };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

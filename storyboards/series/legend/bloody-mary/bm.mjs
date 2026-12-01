// Legend: Bloody Mary, code-drawn ROUGH DRAFT 1 (shots: SHOTS.md, lines: lines.json, designs: tools/svg2d/lib/legend-mary.mjs,
// approved stills: tools/svg2d/scenes/mary-sheet.mjs cells, drawn here at the board's own time through SC.cell(i, t)).
//   node storyboards/series/legend/bloody-mary/bm-render.mjs <out-subs.mp4> [<out-nosubs.mp4>|-] [--from s --to s]
// Voice-led like hidebehind/hb.mjs: each line starts when the previous line's last sound has ended (+ a gap); no voice is cut.
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as BM from "../../../../tools/svg2d/lib/legend-mary.mjs";
import * as SC from "../../../../tools/svg2d/scenes/mary-sheet.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { lerp, clamp, ease, n } = L;

export const W = 1080, H = 1920, FPS = 30;
const VO = "out/legend-mary/vo", SPEC = JSON.parse(readFileSync("storyboards/series/legend/bloody-mary/lines.json", "utf8"));
const KEY = /mirror|mary|glass|three|reflection|window|asleep|not|eyes|face|wait/i;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
const CAPS = { L05: "Say it three times in the dark...|and she comes through the glass.", L15: "Her mom was asleep.|Her mom in the mirror...|was not.", L16: "Old families covered every mirror|in a house where someone had died.|Now Mia knew why.", L25: "She doesn't need a mirror.|Just glass...|and your face in it." };
const capText = (ln) => { if (CAPS[ln.id]) return CAPS[ln.id]; const ws = ln.text.split(/\s+/), tot = ln.text.length, k = Math.ceil(tot / 36); if (k < 2) return ln.text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) out.push([]); out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
export const LINE = Object.fromEntries(SPEC.lines.map(([id, who, text]) => [id, { id, who, text }]));
for (const ln of Object.values(LINE)) {
  ln.cuts = [];
  if (!existsSync(`${VO}/${ln.id}.words.json`) || !existsSync(`${VO}/${ln.id}.wav`)) throw new Error("missing voice " + ln.id);
  let { sr, s } = readWav(`${VO}/${ln.id}.wav`);
  // long stretches of REAL silence (< -55 dBFS, >= 0.5 s, strictly between two sounds) are shortened to 0.3 s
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
  for (let i = 1; i < ln.phrases.length; i++) { const pv = ln.phrases[i - 1], lw = pv.ws[pv.ws.length - 1]; ln.phrases[i].at = Math.max(ln.phrases[i].at, Math.min(ln.phrases[i].at + 0.55, lw[1] + 0.35)); }
  ln.len = Math.max(last, ln.words[ln.words.length - 1][2]);
}
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
const wordAt = (ln, w, k = 0) => { let xs = ln.words.filter((q) => nw(q[0]) === w); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); const x = xs[k]; if (!x) throw new Error("no word " + w + " in " + ln.id); return x[1]; };

export const ORDER = SPEC.lines.map(([id]) => id);
// breath after the previous line's last sound. L06 0.7: the turn to "earlier" (calm strings). L13 1.5: the candle drops,
// she runs. L16 2.4: she backs out of Mom's room without a sound. L18b 2.0: calm on the bags. L22 1.4: the drawer slam,
// the hiss, silence. L25 2.4: the phone buzzes, she lifts it.
const GAP = { L01: 0.3, L02: 0.45, L03: 0.45, L04: 0.45, L05: 0.5, L06: 1.0, L07: 0.45, L08: 0.6, L09: 0.45, L10: 0.5, L11: 0.45, L12: 0.5, L13: 1.8, L14: 0.5, L15: 0.5, L16: 2.8, L17: 0.5, L18: 0.5, L18b: 2.4, L19: 0.3, L20: 0.5, L21: 0.5, L22: 1.8, L23: 0.5, L23a: 0.4, L23b: 0.5, L24: 0.6, L25: 2.8 };
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.end + GAP[id] : 0; ln.end = ln.at + ln.len; prev = ln; } }
for (let i = 1; i < ORDER.length; i++) if (LINE[ORDER[i]].at < LINE[ORDER[i - 1]].end) throw new Error("voices overlap at " + ORDER[i]);
export const DUR = +(LINE.L25.at + LINE.L25.len + 0.8).toFixed(2);   // cut on "it" + 0.8 s
export const TL_LINES = ORDER.map((id) => LINE[id]);

// ---------------------------------------------------------------- helpers
const talkAt = (ln, lu) => clamp(ln.env[Math.round(lu * FPS)] ?? 0);
const E = (v) => ease(clamp(v));
const pulse = (u, c, w = 0.09) => clamp(1 - Math.abs(u - c) / w);
const LN = (id) => LINE[id], WD = (id, w, k = 0) => LINE[id].at + wordAt(LINE[id], w, k);
const TALK = (x, who) => (x.ln && x.ln.who === who ? talkAt(x.ln, x.lu) : 0);
const C = BM.C, GR = SC.GR, OVER = SC.OVER;
const HALLW = `<path d="M1080,180 L1080,520 L120,1480 L0,1480 L0,1260 Z" fill="#f0b860" opacity="0.3" style="mix-blend-mode:screen"/>`;
const momMirror = (bw, bh) => `<g transform="scale(${(bw / 620).toFixed(4)})">${SC.momB(620, bh * 620 / bw)}</g>`;
// the hall with the coat over its mirror, Mia with the towel over her forearm (cell 66, here with her eyes and walk free)
function hallMia(tt, o) {
  const h = BM.hall(tt, { coatOver: 1 }), m = BM.fig({ who: "mia", x: o.x, y: 1760, k: 7.6, turn: o.turn ?? 0.45, lean: 4, blink: o.blink, fear: 0.6, mouth: "press", wN: o.wN ?? [36, -112], hN: "open", wF: [26, -84], hF: "open", eF: 1, step: o.step, lt: { dir: [-1, -0.3], col: C.moon, a: 0.5 } }, tt), a = m.hand.F, I = BM.INK;
  const d = `M${a.x - 70},${a.y - 8} Q${a.x - 30},${a.y - 22} ${a.x + 10},${a.y - 10} L${a.x + 22},${a.y + 230} Q${a.x - 6},${a.y + 250} ${a.x - 24},${a.y + 236} L${a.x - 30},${a.y + 40} L${a.x - 52},${a.y + 196} Q${a.x - 76},${a.y + 210} ${a.x - 96},${a.y + 190} Z`;
  return h.svg + BM.contact(o.x, 1760, 90, 0.5, 0.25) + m.svg + `<path d="${d}" fill="#e8e0d0" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>` + `<path d="M${a.x - 92},${a.y + 160} L${a.x - 54},${a.y + 166} M${a.x - 20},${a.y + 196} L${a.x + 18},${a.y + 200}" stroke="#4f8fae" stroke-width="9"/>` + h.light;
}

// ---------------------------------------------------------------- the shots
// fn(u, x) -> { s: svg body (anything after OVER is drawn after the night grade), g: grade [cx, cy, a, r] | null,
// f: faces [[x, y, r]] in screen px before the camera; cam: [k0, k1, cx, cy] slow push over the shot }
const SHOTS = [];
const shot = (id, line, off, cam, fn) => SHOTS.push({ id, line, off, cam, fn });
const lit = (tt) => ({ dir: [0.5, 1], col: "#ffb860", a: 0.7, sh: 0.4 });
// 1 L00 FRAME 0 (F1): the palm presses flat on the glass from inside beside her reflected cheek, slides from 0.3 s
shot("1", "L00", () => 0, [1.0, 1.06, 560, 1000], (u) => { const r = BM.frame0(u); return { s: r.svg + OVER + r.over, g: GR[37], f: [[330, 870, 190]] }; });
// 2 L01 reverse past Mia's shoulder: Zoe in phone light whispering in the door crack; the palm slides back into the dark at the mirror edge
shot("2", "L01", () => LN("L01").at - 0.1, [1.0, 1.05, 600, 900], (u, x) => ({ s: BM.bathDoor(x.t, { crack: 1, sliver: BM.glassPalm({ wrist: { x: 1060 + 120 * E(u / 1.4), y: 900 }, root: { x: 1200, y: 1400 }, k: 0.9, halo: 0.6 }).svg }), g: GR[38], f: [[590, 860, 170]] }));
shot("2b", "L01", () => WD("L01", "her") - 0.1, [1.22, 1.3, 590, 980], (u, x) => ({ s: BM.bathDoor(x.t, { crack: 1 }), g: GR[38], f: [[590, 860, 170]] }));
// 3 L02 mirror close from behind: she lifts her head, the reflection lifts its head a beat LATE
shot("3", "L02", () => LN("L02").at - 0.1, [1.28, 1.34, 830, 1050], (u, x) => ({ s: BM.reflTwo(x.t, { lag: 1 - E((u - 0.75) / 0.5), tear: 0 }).svg, g: GR[39], f: [[830, 1000, 170]] }));
// 4 L03 ECU both faces: Mia blinks, the reflection does not; a dark tear runs
shot("4", "L03", () => LN("L03").at - 0.1, [1.0, 1.05, 540, 1050], (u, x) => ({ s: BM.reflTwo(x.t, { lag: 0, tear: E((u - 0.6) / 1.6), blinkReal: 1, blinkAmt: Math.max(pulse(u, 0.9, 0.12), pulse(u, 2.3, 0.12)) }).svg, g: GR[40], f: [[830, 1000, 170], [250, 1100, 160]] }));
shot("4b", "L03", () => WD("L03", "doesn't") - 0.1, [3.2, 3.3, 870, 930], (u, x) => ({ s: BM.reflTwo(x.t, { lag: 0, tear: 1, blinkReal: 1, blinkAmt: pulse(u, 0.6, 0.12) }).svg, g: GR[40], f: [[830, 1000, 170]] }));
// 5 L04 from behind: her eyes slide to the door; in the glass the reflection's hand rises to the glass
const shot5 = (u, x) => { const mb = `<g opacity="${(0.35 + 0.6 * E((u - 0.3) / 1.4)).toFixed(3)}">${BM.maryGlass(BM.fig({ who: "mary", x: 800, y: 640 + 154 * 6, k: 6, turn: -0.35, legs: "none", stare: 1, tear: 1, tilt: -8, lean: lerp(0, -8, E(u / 2)), look: [-0.6, 0.1], lt: { dir: [0.3, 1], col: "#ffb860", a: 0.3 } }, x.t).svg)}</g>`; return { s: BM.bathClose(x.t, { mia: { x: 400, fear: 0.8, look: [lerp(0, 0.75, E((u - 0.2) / 0.5)), 0], mouth: "press" }, candle: { lit: 1, lean: 0.4 }, door: {}, maryBehind: mb }).svg, g: GR[42], f: [[400, 870, 190]] }; };
shot("5", "L04", () => LN("L04").at - 0.1, [1.4, 1.5, 620, 880], shot5);
shot("5b", "L04", () => WD("L04", "look") - 0.15, [2.2, 2.32, 790, 760], (u, x) => shot5(u + 1.2, x));
// 6 L05 the candle flame leans TOWARD the mirror, the glass fogs from inside
shot("6", "L05", () => LN("L05").at - 0.1, [1.0, 1.08, 600, 1100], (u, x) => { const fg = E(u / 3.5); return { s: BM.bathClose(x.t, { mia: { x: 400, fear: 0.6, look: [0.4, 0] }, candle: { lit: 1, lean: 0.2 + 0.8 * E(u / 2) }, fog: [{ x: 300, y: 500, r: 200 + 180 * fg, a: 0.5 * fg }, { x: 860, y: 700, r: 220 + 200 * fg, a: 0.5 * fg }, { x: 600, y: 1200, r: 160 + 140 * fg, a: 0.35 * fg }], door: {} }).svg, g: GR[42], f: [[400, 870, 190]] }; });
// 7 L06 EARLIER (the turn: calm warm strings): the living room, sleeping bags, Zoe on her phone
shot("7", "L06", () => LN("L06").at - 0.35, [1.0, 1.06, 540, 1100], (u, x) => ({ s: SC.cell(24, x.t), g: null, f: [[380, 860, 90], [700, 860, 90]] }));
// 8 L07 Zoe close 3/4: finger on the bridge of her glasses, laughing
shot("8", "L07", () => LN("L07").at - 0.1, [1.0, 1.05, 520, 900], (u, x) => { const tk = TALK(x, "Z"), z = BM.fig({ who: "zoe", x: 520, y: 760 + 133 * 14.3, k: 14.3, turn: 0.3, hturn: 0.1, legs: "none", wN: [4, -119 + 3 * E((u - 0.3) / 0.4) - 3 * E((u - 0.9) / 0.3)], hN: "point", eN: 1, wF: [8, -96], hF: "grip", eF: 1, smile: 1, mouth: "grin", talk: tk, tilt: -6 + 3 * Math.sin(u * 5), lt: { dir: [-1, -0.4], col: "#ffc070", a: 0.45 } }, x.t); return { s: `<rect width="${W}" height="${H}" fill="#6a5a88"/><rect width="${W}" height="${H}" fill="url(#bm-paper)"/>` + BM.glow(200, 500, 800, "warm", 0.4) + z.svg + BM.phone(z.hand.F.x - 40, z.hand.F.y - 150, 80, 146, { glass: "#e6f1ff", rot: 8 }) + BM.glow(z.hand.F.x, z.hand.F.y - 120, 250, "phone", 0.35), g: null, f: [[540, 880, 230]] }; });
// 9 L08 earlier bathroom, candle just lit: Mia whispers into the mirror, the flame dips on each name
shot("9", "L08", () => LN("L08").at - 0.3, [1.0, 1.07, 520, 1000], (u, x) => { const d = Math.max(pulse(x.t, WD("L08", "mary", 0) + 0.15, 0.35), pulse(x.t, WD("L08", "mary", 1) + 0.15, 0.35)); return { s: BM.bathClose(x.t, { mia: { x: 400, talk: TALK(x, "M"), fear: 0.3, look: [0, 0] }, candle: { lit: 1, dip: d }, lightA: 1.25 - 0.3 * d, door: {} }).svg, g: GR[44], f: [[400, 870, 190]] }; });
// 10 L09 she laughs nervously and steps back from the sink
shot("10", "L09", () => LN("L09").at - 0.1, [1.06, 1.0, 520, 1000], (u, x) => ({ s: BM.bathClose(x.t, { mia: { x: lerp(400, 330, E((u - 0.2) / 0.8)), talk: TALK(x, "M"), smile: 0.4, fear: 0.5, look: [0.2, 0] }, candle: { lit: 1 }, lightA: 1.2, door: {} }).svg, g: GR[44], f: [[370, 870, 190]] }));
// 11 L10 the door crack: Zoe's grin in phone light, whispering the third name
shot("11", "L10", () => LN("L10").at - 0.2, [1.0, 1.12, 590, 900], (u, x) => ({ s: BM.bathDoor(x.t, { crack: 1 }), g: GR[45], f: [[590, 860, 170]] }));
// 11b L11 cut back: the flame dips a third time and goes low
shot("11b", "L11", () => LN("L11").at - 0.1, [1.0, 1.06, 600, 1300], (u, x) => ({ s: BM.bathClose(x.t, { mia: { x: 400, fear: 0.7, look: [0.3, 0] }, candle: { lit: 1, dip: 0.4 + 0.6 * E(u / 1.2) }, lightA: lerp(1.1, 0.75, E(u / 1.5)), door: {} }).svg, g: GR[44], f: [[400, 870, 190]] }));
// 12 L12 now: the palm flat on the glass, the candle out
shot("12", "L12", () => LN("L12").at - 0.2, [1.04, 1.12, 560, 1000], (u, x) => { const r = BM.frame0(2.2 + u, { candle: { lit: 0, smoke: 1 }, mia: { fear: 1, mouth: "o", open: 1.2 } }); return { s: r.svg + OVER + r.over, g: GR[37], f: [[330, 870, 190]] }; });
// 12b she drops the candle and runs (handheld shake)
shot("12b", "L12", () => LN("L12").end + 0.4, [1.08, 1.08, 540, 1100], (u, x) => ({ s: `<g transform="translate(${n(8 * Math.sin(u * 37))},${n(6 * Math.sin(u * 29 + 1))})">${SC.cell(65, x.t)}</g>`, g: null, f: [[520, 520, 120]] }));
// 13 L13 the hall: Mia runs past the hall mirror; her reflection stays behind, head turned after her
shot("13", "L13", () => LN("L13").at - 0.3, [1.0, 1.08, 570, 900], (u, x) => { const h = BM.hall(x.t, { reflFig: `<g filter="url(#bm-glass)">${BM.fig({ who: "mia", x: 565, y: 1480, k: 6.2, turn: 0.25, stare: 1, look: [lerp(0.3, 1, E(u / 1.2)), 0.05], tear: 0, lt: { dir: [-1, 0], col: C.moon, a: 0.45 } }, x.t).svg}</g>` }), mx = lerp(520, 880, E(u / 1.6)); return { s: h.svg + BM.fig({ who: "mia", x: mx, y: 1660, k: 7.2, turn: 0.62, legs: "run", step: 1.2 + u * 2.6, lean: 12, fear: 1, mouth: "o", wN: [16, -100], wF: [-14, -88], hN: "grip", hF: "grip", lt: { dir: [-1, -0.3], col: C.moon, a: 0.5 } }, x.t).svg + h.light, g: GR[47], f: [[565, 800, 70], [mx, 750, 80]] }; });
// 14 L14 Mom's room: Mia slips in through the door
shot("14", "L14", () => LN("L14").at - 0.2, [1.0, 1.08, 600, 1300], (u, x) => { const r = BM.momRoom(x.t, { open: 0 }), mx = lerp(980, 640, E(u / 1.6)); return { s: r.svg + BM.fig({ who: "mia", x: mx, y: 1770, k: 4.6, turn: -0.55, legs: "run", step: 1 + u * 1.6, lean: 6, fear: 0.9, mouth: "o", lt: { dir: [1, 0.2], col: "#ffcf8a", a: 0.4 } }, x.t).svg + r.light, g: null, f: [[mx, 1200, 60]] }; });
// 15 L15 three angles: (a) Mia shakes sleeping Mom from pillow height; (b) the wardrobe mirror, mirror-Mom sits up; (c) the shh close
shot("15a", "L15", () => LN("L15").at - 0.2, [1.0, 1.04, 400, 1300], (u, x) => ({ s: `<g transform="translate(${n(4 * Math.sin(u * 22))},0)">${SC.cell(59, x.t)}</g>`, g: null, f: [[680, 900, 150], [100, 1180, 130]] }));
shot("15b", "L15", () => WD("L15", "mirror") - 0.4, [1.0, 1.1, 820, 1000], (u, x) => { const r = BM.momRoom(x.t, { open: E(u / 0.9), mirrorMom: { sit: 1, shh: 0 }, mirrorView: momMirror }); return { s: r.svg + BM.fig({ who: "mia", x: 430, y: 1770, k: 4.6, turn: -0.55, fear: 0.9, mouth: "o", wN: [30, -76], hN: "palm", lt: { dir: [1, 0.2], col: "#ffcf8a", a: 0.4 } }, x.t).svg + r.light, g: null, f: [[430, 1500, 60], [900, 800, 60]] }; });
shot("15c", "L15", () => WD("L15", "not") - 0.3, [1.0, 1.08, 540, 900], (u, x) => ({ s: SC.cell(11, x.t), g: null, f: [[540, 900, 200]] }));
// 16 after L15: Mia backs out without a sound, her hand over her mouth
shot("16", "L15", () => LN("L15").end + 0.9, [1.1, 1.0, 600, 1300], (u, x) => { const r = BM.momRoom(x.t, { open: 1, mirrorMom: { sit: 1, shh: 1 }, mirrorView: momMirror }), mx = lerp(430, 640, E(u / 1.8)); return { s: r.svg + BM.fig({ who: "mia", x: mx, y: 1770, k: 4.6, turn: -0.55, fear: 1, wN: [4, -118], hN: "open", eN: 1, lt: { dir: [1, 0.2], col: "#ffcf8a", a: 0.4 } }, x.t).svg + r.light, g: null, f: [[mx, 1150, 60]] }; });
// 17 L16 the living room: every mirror covered (old custom), then Mia covers the big mirror, from 3/4 behind
shot("17", "L16", () => LN("L16").at - 0.2, [1.0, 1.05, 540, 1100], (u, x) => ({ s: SC.cell(26, x.t), g: GR[26], f: [[380, 860, 90], [700, 860, 90]] }));
shot("17b", "L16", () => WD("L16", "now") - 0.3, [1.0, 1.06, 600, 900], (u, x) => ({ s: SC.cell(63, x.t), g: null, f: [[700, 900, 130]] }));
// 18 L17 inserts: the oven-door glass and a tea towel; then the blanket over the TV
shot("18", "L17", () => LN("L17").at - 0.2, [1.0, 1.06, 540, 900], (u, x) => ({ s: SC.cell(64, x.t), g: GR[64], f: [] }));
shot("18b", "L17", () => WD("L17", "all") - 0.1, [1.0, 1.05, 540, 960], (u, x) => ({ s: BM.view(SC.cell(26, x.t), { x: 860, y: 940, z: 1.6 }), g: GR[26], f: [] }));
// 19 L18 Zoe laughs... the blanket slides off the big mirror: Mia's reflection faces the wrong way
shot("19", "L18", () => LN("L18").at - 0.2, [1.0, 1.1, 540, 900], (u, x) => ({ s: BM.blanketSlip(x.t, { slide: E((x.t - WD("L18", "until")) / 0.9) }).svg, g: null, f: [[700, 1000, 140], [380, 1000, 140]] }));
// 20 after L18: calm on the bags, the room at night, both breathing
shot("20", "L18", () => LN("L18").end + 0.5, [1.0, 1.03, 540, 1100], (u, x) => ({ s: SC.cell(25, x.t), g: GR[25], f: [[380, 860, 90], [700, 860, 90]] }));
// 21 L18b Zoe looks at the curtains; L19 the black window: the palm presses from the reflected side
shot("21", "L18b", () => LN("L18b").at - 0.2, [1.0, 1.05, 540, 1000], (u, x) => ({ s: SC.cell(51, x.t), g: GR[51], f: [[380, 860, 100], [700, 860, 100]] }));
shot("21b", "L19", () => LN("L19").at - 0.1, [1.0, 1.1, 540, 900], (u, x) => ({ s: BM.windowPalm(u).svg, g: GR[52] ?? null, f: [] }));
// 22 L20 HELD A: Zoe's glasses, Mary grows in each lens
shot("22", "L20", () => LN("L20").at - 0.1, [1.0, 1.06, 560, 1000], (u, x) => ({ s: BM.glassesHeld(x.t, { near: E(u / Math.max(1, x.dur - 0.3)), blink: pulse(u, 1.4, 0.1) }).svg, g: GR[53], f: [[560, 1000, 300]] }));
// 23 L21 the glasses pinched into the drawer; slam; a hiss; silence
shot("23", "L21", () => LN("L21").at - 0.1, [1.0, 1.14, 600, 900], (u, x) => ({ s: SC.cell(54, x.t), g: GR[54], f: [] }));
// 24 L22 the hall: the coat over the hall mirror; Mia stands with the towel over her forearm
shot("24", "L22", () => LN("L22").at - 0.3, [1.0, 1.08, 600, 1100], (u, x) => ({ s: hallMia(x.t, { x: 640, blink: pulse(u, 1.6, 0.1) }), g: GR[66], f: [[640, 900, 80]] }));
// 25 L23 + L23a eyes shut, feeling her way down the hall
shot("25", "L23", () => LN("L23").at - 0.2, [1.04, 1.14, 560, 1100], (u, x) => ({ s: hallMia(x.t, { x: lerp(640, 560, E(u / 3)), blink: 1, step: u * 0.8 }), g: GR[66], f: [[600, 900, 80]] }));
shot("25b", "L23a", () => LN("L23a").at - 0.1, [1.3, 1.36, 600, 900], (u, x) => ({ s: hallMia(x.t, { x: 560, blink: 1, wN: [30, -116] }), g: GR[66], f: [[560, 900, 80]] }));
// 26 L23b counted steps; she throws the towel over the bathroom mirror blind; a hand shape pushes out under it
shot("26", "L23b", () => LN("L23b").at - 0.2, [1.0, 1.08, 540, 900], (u, x) => ({ s: BM.bathClose(x.t, { mia: false, candle: { lit: 0, fallen: 1 }, towel: { push: E((u - 2.6) / 1.4), litSide: 1 }, door: {}, phoneLight: BM.glow(80, 900, 700, "warm", 0.45) }).svg + HALLW, g: GR[55], f: [] }));
// 27 L24 false relief: every light on, every mirror covered
shot("27", "L24", () => LN("L24").at - 0.2, [1.08, 1.0, 540, 1000], (u, x) => ({ s: SC.cell(56, x.t), g: null, f: [[380, 860, 100], [700, 860, 100]] }));
// 28 after L24: the phone buzzes on the pillow; she lifts it
shot("28", "L24", () => LN("L24").end + 0.6, [1.0, 1.1, 400, 1000], (u, x) => ({ s: `<g transform="translate(${n(4 * Math.sin(u * 60) * (1 - E((u - 1) / 0.3)))},0)">${BM.phonePillow(x.t, { buzz: 1, reach: E((u - 0.8) / 1.2) }).svg}</g>`, g: GR[57], f: [] }));
// 29 L25 HELD B: in the black screen Mary right behind her; dead still, then a tiny push; cut on "it" + 0.8 s
shot("29", "L25", () => LN("L25").at - 0.3, [1.0, 1.04, 540, 1000], (u, x) => ({ s: BM.phoneHeld(x.t, { blink: Math.max(pulse(u, 1.3, 0.1), pulse(u, 3.4, 0.1)) }).svg, g: GR[58], f: [[600, 1100, 220], [400, 700, 160]] }));

// ---------------------------------------------------------------- timeline
for (const s of SHOTS) { const ln = LINE[s.line]; let a = s.off(); if (a < ln.at - 0.4) a = ln.at - 0.4; s.at = Math.max(0, a); }
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; });
for (const s of SHOTS) if (s.end - s.at < 0.2) throw new Error("shot too short " + s.id + " " + s.at.toFixed(2) + "-" + s.end.toFixed(2));
for (let i = 1; i < SHOTS.length; i++) if (SHOTS[i].at < SHOTS[i - 1].at) throw new Error("shots out of order " + SHOTS[i].id);
export const TIMELINE = SHOTS;
export const WDt = WD;
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3);
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };
function shotAt(time) { let s = SHOTS[0]; for (const q of SHOTS) if (time >= q.at) s = q; return s; }

// ---------------------------------------------------------------- picture
const camK = (s, u) => lerp(s.cam[0], s.cam[1], E(u / Math.max(0.5, s.end - s.at)));
const camG = (k, cx, cy, inner) => `<g transform="translate(${cx},${cy}) scale(${n(k * 1000) / 1000}) translate(${-cx},${-cy})">${inner}</g>`;
let FACES = [];
function bodyAt(time) {
  BM.resetIds(); L.resetIds?.();
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6), u = t - s.at, ln = lineAtTime(t) || LINE[s.line];
  const r = s.fn(u, { ln, lu: t - ln.at, t, s, dur: s.end - s.at }), k = camK(s, u), [, , cx, cy] = s.cam;
  FACES = r.f.map(([x, y, rr]) => ({ x: cx + (x - cx) * k, y: cy + (y - cy) * k, r: rr * k * 1.2 }));
  const [a, o = ""] = r.s.split(OVER);
  const pic = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${BM.defs()}${BM.printDefs()}<rect width="${W}" height="${H}" fill="#1c2140"/>${camG(k, cx, cy, a)}${r.g ? BM.grade(...r.g) : ""}${o ? camG(k, cx, cy, o) : ""}${BM.vignette(0.5)}`;
  return { body: pic, shot: s.id };
}

// ---------------------------------------------------------------- captions: upper third; moved down only when a face sits there
const CAPY = [400, 320, 250, 470, 560, 620];
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
function capBox(ph, y) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length;
  let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const rows = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...rows.map(len)), fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = rows.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
const hit = (b, f) => { const dx = Math.max(b.x0 - f.x, 0, f.x - b.x1), dy = Math.max(b.y0 - f.y, 0, f.y - b.y1); return dx * dx + dy * dy < (f.r * 0.62 + 10) ** 2; };
const facesAt = (t) => { bodyAt(t); return FACES.slice(); };
const CAPCACHE = new Map();
function capY(ln, pi, ph, time) {
  const sg = shotAt(time), key = ln.id + ":" + pi + ":" + sg.id;
  if (CAPCACHE.has(key)) return CAPCACHE.get(key);
  const t0 = Math.max(ln.at + ph.at, sg.at), t1 = Math.min(pi + 1 < ln.phrases.length ? ln.at + ln.phrases[pi + 1].at : ln.end + 0.3, sg.end);
  const fs = [t0 + 0.05, (t0 + t1) / 2, t1 - 0.08].map((t) => facesAt(Math.min(t, DUR - 0.01))).flat();
  let best = null, bs = 1e9;
  for (const y of CAPY) { const b = capBox(ph, y); const bad = fs.filter((f) => hit(b, f)).length; if (!bad) { best = y; break; } if (bad < bs) { bs = bad; best = y; } }
  CAPCACHE.set(key, best); return best;
}
function captions(t) {
  const ln = lineAtTime(t); if (!ln) return "";
  const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
  if (pi < 0) return "";
  return captionSvg(ln.phrases, u, { ...OPT, y: capY(ln, pi, ln.phrases[pi], t) });
}
export const SUBS = { on: true };
export function parts(time) { const b = bodyAt(time), fcs = FACES.slice(); return { pic: b.body, cap: captions(time), shot: b.shot, faces: fcs }; }
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));
export function probe(time) {
  const p = parts(time), ln = lineAtTime(time);
  let caption = null, captionLine = null;
  if (SUBS.on && ln && p.cap) {
    const u = time - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
    if (pi >= 0) { const b = capBox(ln.phrases[pi], capY(ln, pi, ln.phrases[pi], time)); caption = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }; captionLine = ln.id; }
  }
  return { shot: p.shot, faces: p.faces.map((f, i) => ({ id: "f" + i, x: f.x, y: f.y, r: f.r })), props: [], caption, captionLine };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

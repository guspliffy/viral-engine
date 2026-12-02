// Legend: Bloody Mary, code-drawn ROUGH DRAFT 1 (shots: SHOTS.md, lines: lines.json, designs: tools/svg2d/lib/legend-mary.mjs,
// approved stills: tools/svg2d/scenes/mary-sheet.mjs cells, drawn here at the board's own time through SC.cell(i, t)).
//   node storyboards/series/legend/bloody-mary/bm-render.mjs <out-subs.mp4> [<out-nosubs.mp4>|-] [--from s --to s]
// Voice-led like hidebehind/hb.mjs: each line starts when the previous line's last sound has ended (+ a gap); no voice is cut.
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as BM from "../../../../tools/svg2d/lib/legend-mary.mjs";
import * as SC from "../../../../tools/svg2d/scenes/mary-sheet.mjs";
import { attachedArm } from "../../../../tools/svg2d/lib/limbs.mjs";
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

// ---------------------------------------------------------------- draft1b helpers (sets only; people stay in BM.fig / BM.headAt)
const INK = BM.INK;
const pts = (a) => a.map((p) => `${n(p[0])},${n(p[1])}`).join(" ");
const poly = (a, fill, ex = "") => `<polygon points="${pts(a)}" fill="${fill}" ${ex}/>`;
const SIN = (t, w, ph = 0) => Math.sin(t * w + ph);
// the towel over a forearm (hand point a), sc = figure k / 7.6, sw = swing deg
function towelArm(a, sw = 0, sc = 1) {
  const d = `M${a.x - 70},${a.y - 8} Q${a.x - 30},${a.y - 22} ${a.x + 10},${a.y - 10} L${a.x + 22},${a.y + 230} Q${a.x - 6},${a.y + 250} ${a.x - 24},${a.y + 236} L${a.x - 30},${a.y + 40} L${a.x - 52},${a.y + 196} Q${a.x - 76},${a.y + 210} ${a.x - 96},${a.y + 190} Z`;
  return `<g transform="translate(${n(a.x)},${n(a.y)}) scale(${sc.toFixed(3)}) rotate(${n(sw)}) translate(${n(-a.x)},${n(-a.y)})"><path d="${d}" fill="#e8e0d0" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${a.x - 92},${a.y + 160} L${a.x - 54},${a.y + 166} M${a.x - 20},${a.y + 196} L${a.x + 18},${a.y + 200}" stroke="#4f8fae" stroke-width="9"/></g>`;
}
// one-point view down the hall: walls, boards, the runner, a side door, the hall mirror (coat over it), the far doorway.
// o.far "bath" (dark, a faint mirror glint, the door leaf open) | "living" (warm, o.inDoor drawn inside the opening)
function hallDeep(t, o = {}) {
  const ex = o.ex ?? 540, e = { x0: ex - 150, x1: ex + 150, y0: 560, y1: 1060 }, warm = o.far === "living";
  const LW = (d, v) => { const yf = lerp(1920, e.y1, d), yc = lerp(0, e.y0, d); return [lerp(0, e.x0, d), lerp(yf, yc, v)]; };
  const RW = (d, v) => { const yf = lerp(1920, e.y1, d), yc = lerp(0, e.y0, d); return [lerp(1080, e.x1, d), lerp(yf, yc, v)]; };
  const FL = (d, s) => [lerp(lerp(0, 1080, s), lerp(e.x0, e.x1, s), d), lerp(1920, e.y1, d)];
  let s = poly([[0, 0], [1080, 0], [e.x1, e.y0], [e.x0, e.y0]], "#20263f") + poly([[0, 0], [e.x0, e.y0], [e.x0, e.y1], [0, 1920]], "#3b4572") + poly([[1080, 0], [e.x1, e.y0], [e.x1, e.y1], [1080, 1920]], "#313a63") + poly([[0, 1920], [e.x0, e.y1], [e.x1, e.y1], [1080, 1920]], "#4f3a33") + poly([[e.x0, e.y0], [e.x1, e.y0], [e.x1, e.y1], [e.x0, e.y1]], "#2e3658");
  let b = ""; for (let i = 1; i < 12; i++) { const p = FL(0, i / 12), q = FL(1, i / 12); b += `M${n(p[0])},${n(p[1])} L${n(q[0])},${n(q[1])} `; }
  s += `<path d="${b}" stroke="#36261f" stroke-width="3" opacity="0.7"/>` + poly([LW(0, 0), LW(1, 0), LW(1, 0.05), LW(0, 0.05)], "#cfc6b4", `opacity="0.45"`) + poly([RW(0, 0), RW(1, 0), RW(1, 0.05), RW(0, 0.05)], "#cfc6b4", `opacity="0.45"`);
  s += poly([FL(0, 0.24), FL(1, 0.36), FL(1, 0.64), FL(0, 0.76)], "#8a3434", `stroke="${INK}" stroke-width="3"`) + poly([FL(0, 0.29), FL(1, 0.39), FL(1, 0.61), FL(0, 0.71)], "none", `stroke="#d9a860" stroke-width="6" opacity="0.55"`);
  const SW = o.mirSide === 1 ? LW : RW, MW = o.mirSide === 1 ? RW : LW;
  s += poly([SW(0.3, 0), SW(0.52, 0), SW(0.52, 0.8), SW(0.3, 0.8)], "#4a3f5e", `stroke="${INK}" stroke-width="3"`) + `<circle cx="${n(SW(0.33, 0.4)[0])}" cy="${n(SW(0.33, 0.4)[1])}" r="9" fill="#c9b47a"/>`;
  s += poly([MW(0.2, 0.36), MW(0.48, 0.36), MW(0.48, 0.8), MW(0.2, 0.8)], "#9a7a4a", `stroke="${INK}" stroke-width="3"`) + poly([MW(0.22, 0.39), MW(0.46, 0.39), MW(0.46, 0.77), MW(0.22, 0.77)], "#1a2038");
  if (o.coat) {
    const hk = MW(0.34, 0.86), sw = 1.6 * SIN(t, 1.5) + 0.8 * SIN(t, 3.7, 1), c = [MW(0.17, 0.25), MW(0.51, 0.27), MW(0.5, 0.79), MW(0.18, 0.81)], m0 = MW(0.34, 0.27), m1 = MW(0.34, 0.8);
    s += `<g transform="rotate(${n(sw)} ${n(hk[0])} ${n(hk[1])})">` + poly(c, "#5a4640", `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`) + poly([MW(0.27, 0.81), MW(0.34, 0.66), MW(0.41, 0.8)], "#46352f", `stroke="${INK}" stroke-width="2.4"`) + `<path d="M${n(m0[0])},${n(m0[1])} L${n(m1[0])},${n(m1[1])}" stroke="${INK}" stroke-width="2.4"/>` + poly([MW(0.17, 0.25), MW(0.23, 0.25), MW(0.23, 0.7), MW(0.17, 0.72)], "#4c3a35") + `</g><circle cx="${n(hk[0])}" cy="${n(hk[1])}" r="8" fill="#b8a070"/>`;
  }
  const dw = { x0: ex - 74, x1: ex + 74, y0: 640, y1: e.y1 };
  if (warm) s += `<rect x="${dw.x0}" y="${dw.y0}" width="${dw.x1 - dw.x0}" height="${dw.y1 - dw.y0}" fill="#f2c27a"/>` + BM.glow(ex, 860, 260, "warm", 0.9) + (o.inDoor ?? "");
  else s += `<rect x="${dw.x0}" y="${dw.y0}" width="${dw.x1 - dw.x0}" height="${dw.y1 - dw.y0}" fill="#0b0f20"/><rect x="${ex - 34}" y="${dw.y0 + 70}" width="68" height="130" fill="#7f96d0" opacity="${n(0.16 + 0.08 * SIN(t, 2.3))}"/>` + poly([[dw.x1, dw.y0], [dw.x1 + 46, dw.y0 - 18], [dw.x1 + 46, dw.y1 + 20], [dw.x1, dw.y1]], "#3c3f58", `stroke="${INK}" stroke-width="2.4"`);
  s += `<rect x="${dw.x0}" y="${dw.y0}" width="${dw.x1 - dw.x0}" height="${dw.y1 - dw.y0}" fill="none" stroke="#cfc6b4" stroke-width="8"/>`;
  if (warm) s += poly([[dw.x0, dw.y1], [dw.x1, dw.y1], FL(0.45, 0.72), FL(0.45, 0.28)], "#f0b860", `opacity="0.22" style="mix-blend-mode:screen"`);
  s += BM.shade(ex, 900, 1250, 0.45, C.night, 1);
  return { s, e, dw, FL };
}
// a bare foot seen from the front, low (s = scale, lift 0..1 heel up, inner = side of the big toe)
function bareFoot(x, y, s, lift = 0, inner = 1) {
  const sk = C.mSkin, sh = C.mSkinS, yy = y - 46 * s * lift, sq = 1 - 0.22 * lift;
  let g = `<ellipse cx="${n(x)}" cy="${n(y + 34 * s)}" rx="${n(86 * s * (1 - 0.35 * lift))}" ry="${n(16 * s)}" fill="#000" opacity="${n(0.4 * (1 - 0.5 * lift))}"/>`;
  g += `<rect x="${n(x - 40 * s)}" y="${n(yy - 900 * s)}" width="${n(80 * s)}" height="${n(820 * s)}" fill="${sk}" stroke="${INK}" stroke-width="3"/>`;
  g += `<g transform="translate(0,${n(yy)}) scale(1,${n(sq)}) translate(0,${n(-yy)})"><path d="M${n(x - 46 * s)},${n(yy - 120 * s)} C${n(x - 56 * s)},${n(yy - 40 * s)} ${n(x - 88 * s)},${n(yy + 6 * s)} ${n(x - 70 * s)},${n(yy + 34 * s)} Q${n(x)},${n(yy + 62 * s)} ${n(x + 70 * s)},${n(yy + 34 * s)} C${n(x + 88 * s)},${n(yy + 6 * s)} ${n(x + 56 * s)},${n(yy - 40 * s)} ${n(x + 46 * s)},${n(yy - 120 * s)} Z" fill="${sk}" stroke="${INK}" stroke-width="3"/>`;
  for (let i = 0; i < 5; i++) { const ti = inner > 0 ? 4 - i : i, r = (ti === 4 ? 17 : 11.5 - ti * 0.8) * s, tx = x + (-58 + i * 29) * s; g += `<ellipse cx="${n(tx)}" cy="${n(yy + 40 * s - Math.abs(i - 2) * 4 * s)}" rx="${n(r)}" ry="${n(r * 0.9)}" fill="${sk}" stroke="${INK}" stroke-width="2.2"/>`; }
  g += `<path d="M${n(x - 30 * s)},${n(yy - 60 * s)} Q${n(x)},${n(yy - 72 * s)} ${n(x + 30 * s)},${n(yy - 60 * s)}" fill="none" stroke="${sh}" stroke-width="4"/></g>`;
  g += `<path d="M${n(x - 62 * s)},${n(yy - 1500 * s)} L${n(x + 62 * s)},${n(yy - 1500 * s)} L${n(x + 74 * s)},${n(yy - 520 * s)} L${n(x - 74 * s)},${n(yy - 520 * s)} Z" fill="${C.mPj}" stroke="${INK}" stroke-width="3"/><rect x="${n(x - 76 * s)}" y="${n(yy - 560 * s)}" width="${n(152 * s)}" height="${n(44 * s)}" fill="${C.mPjS}" stroke="${INK}" stroke-width="3"/>`;
  return g;
}
// the sink seen side-on (earlier, warm, the candle just lit): mirror on the right wall receding left
function sinkSide(t, o = {}) {
  const d = o.dip ?? 0;
  let s = `<rect width="${W}" height="${H}" fill="#86697a"/>`;
  let gl = ""; for (let i = 1; i < 12; i++) gl += `M${i * 92},0 L${i * 92},1400 `; for (let j = 1; j < 16; j++) gl += `M0,${j * 92} L1080,${j * 92} `;
  s += `<path d="${gl}" stroke="#73596a" stroke-width="3"/>`;
  const M = [[610, 300], [1080, 150], [1080, 1470], [610, 1350]], Mi = [[634, 330], [1080, 192], [1080, 1432], [634, 1322]];
  s += poly(M, "#8a6a44", `stroke="${INK}" stroke-width="3"`) + `<clipPath id="bmSS"><polygon points="${pts(Mi)}"/></clipPath><g clip-path="url(#bmSS)">` + poly(Mi, "#2e2f4c") + BM.glow(960, 1230, 340, "warm", 0.55 * (1 - 0.4 * d));
  s += `<g opacity="0.8" filter="url(#bm-glass)">${BM.headAt("mia", o.rx ?? 860, 820, 8.6, { look: [-0.7, 0], th: -25, fear: o.fear ?? 0.3, mouth: o.talk > 0.2 ? "o" : "press", smile: o.smile ?? 0, neck: 15, collar: BM.CH.mia.top }, t)}</g>`;
  s += BM.candle(985, 1330, 6, t + 0.05, { lit: 1, dip: d }) + poly([[634, 330], [760, 290], [700, 1340], [634, 1322]], "#ffffff", `opacity="0.06"`) + `</g>`;
  s += poly([[0, 1380], [1080, 1470], [1080, 1580], [0, 1500]], "#ddd6ca", `stroke="${INK}" stroke-width="3"`) + poly([[0, 1500], [1080, 1580], [1080, 1920], [0, 1920]], "#7d6c78", `stroke="${INK}" stroke-width="3"`);
  s += `<ellipse cx="690" cy="1460" rx="190" ry="34" fill="#c9cdd2" stroke="${INK}" stroke-width="3"/><ellipse cx="690" cy="1466" rx="150" ry="20" fill="#9aa2ac"/>`;
  s += BM.candle(880, 1500, 9, t, { lit: 1, dip: d, lean: o.flLean ?? 0 });
  s += o.fig ?? "";
  s += BM.glow(880, 1300, 760, "warm", 0.6 * (1 - 0.35 * d)) + BM.shade(820, 1250, 1350, 0.4, C.night, 1);
  return s;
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
// 2b: a new framing, a tight close on Zoe's face in the crack (BM.bathDoor's door, her head redrawn here so the lips whisper on L01)
function zoeCrack(t, o = {}) {
  const dx = 400, gap = 410, zk = 14.3, zx = dx + gap * 0.5, zy = 860, tk = o.talk ?? 0, wob = 5 * Math.sin(t * 1.9);
  // head with its own neck + collar (the collar is the shoulders); the body block continues from the collar's bottom edge, no gap
  const hx0 = zx + wob, sk = zk * BM.CH.zoe.P.hs, yb = zy + 37 * sk, bw = 34 * sk;
  let z = BM.headAt("zoe", hx0, zy, zk, { th: 12, mouth: "talk", talk: 0.12 + 0.5 * tk, smile: 1, look: [-0.6, 0.1], neck: 15, collar: BM.CH.zoe.top, collarDots: 7, lt: { dir: [0.1, 1], col: "#cfe6ff", a: 0.65, sh: 0.55 } }, t);
  z += `<rect x="${hx0 - bw}" y="${yb - 3}" width="${2 * bw}" height="${2100 - yb}" fill="${C.zPj}"/><path d="M${hx0 - bw},${yb - 3} L${hx0 - bw},2100 M${hx0 + bw},${yb - 3} L${hx0 + bw},2100" stroke="${INK}" stroke-width="3" fill="none"/>`;
  z += BM.glow(zx + 10 + wob, zy + 150, 250, "phone", 0.55) + BM.glow(zx + wob, zy + 20, 150, "phone", 0.22);
  const ph = 0.6 * 24 * zk, pw2 = ph * 0.52, hx = zx + 40, hy = zy + 330 + ph * 0.55;
  z += BM.phone(hx - pw2 / 2, hy - ph, pw2, ph, { glass: "#e6f1ff", rot: -6 }) + `<g filter="url(#bm-ol2)">${attachedArm({ root: { x: hx + 150, y: 2000 }, hand: { x: hx, y: hy + 10 }, scale: 6.4 * zk / 176, sleeve: C.zPj, skin: C.zSkin, pose: "grip", look: "simple", mitt: true })}</g>`;
  return BM.bathDoor(t, { crack: 1, zoe: 0 }) + `<clipPath id="bmZk"><rect x="250" y="0" width="${dx + gap - 250}" height="2000"/></clipPath><g clip-path="url(#bmZk)">${z}${BM.shade(700, 900, 1300, 0.5, C.night, 1)}</g>`;
}
shot("2b", "L01", () => WD("L01", "her") - 0.1, [1.62, 1.72, 600, 1000], (u, x) => ({ s: zoeCrack(x.t, { talk: x.ln.id === "L01" ? talkAt(x.ln, x.lu) : 0 }), g: GR[38], f: [[600, 880, 130]] }));
// 3 L02 mirror close from behind: she lifts her head, the reflection lifts its head a beat LATE
shot("3", "L02", () => LN("L02").at - 0.1, [1.28, 1.34, 830, 1050], (u, x) => ({ s: BM.reflTwo(x.t, { lag: 1 - E((u - 0.75) / 0.5), tear: 0 }).svg, g: GR[39], f: [[830, 1000, 170]] }));
// 4 L03 ECU both faces: Mia blinks, the reflection does not; a dark tear runs
shot("4", "L03", () => LN("L03").at - 0.1, [1.0, 1.05, 540, 1050], (u, x) => ({ s: BM.reflTwo(x.t, { lag: 0, tear: E((u - 0.6) / 1.6), blinkReal: 1, blinkAmt: Math.max(pulse(u, 0.9, 0.12), pulse(u, 2.3, 0.12)) }).svg, g: GR[40], f: [[830, 1000, 170], [250, 1100, 160]] }));
shot("4b", "L03", () => WD("L03", "doesn't") - 0.1, [3.2, 3.3, 870, 930], (u, x) => ({ s: BM.reflTwo(x.t, { lag: 0, tear: 1, blinkReal: 1, blinkAmt: pulse(u, 0.6, 0.12) }).svg, g: GR[40], f: [[830, 1000, 170]] }));
// 5 L04: over Mia's shoulder onto the glass, the reflection's hand rises big into frame toward the glass (no doorway Mary)
const shot5 = (u, x) => { const tt = x.t, rise = E((u - 0.05) / 1.0); const palm = BM.glassPalm({ wrist: { x: 860 - 40 * rise, y: lerp(1760, 1200, rise) }, root: { x: 900, y: 2200 }, W: 300, ang: lerp(-14, -6, rise), press: 0.3 * E((u - 0.9) / 0.3), inGlass: 1 }); const r = BM.bathClose(tt, { mia: { x: 400, fear: 0.6, look: [0.1, 0], mouth: "press" }, candle: { lit: 1, lean: 0.3 + 0.2 * SIN(tt, 3) }, door: {}, maryPalm: palm }); const fg = BM.fig({ who: "mia", x: 400 + 8 * SIN(tt, 1.6), y: 1380 + 133 * 24, k: 24, view: "back", legs: "none", tilt: 3 * SIN(tt, 1.2), lt: { dir: [0.6, -0.3], col: "#ffb860", a: 0.5 } }, tt).svg; return { s: r.svg + fg, g: GR[42], f: [[430, 880, 190], [400, 1380, 250]] }; };
shot("5", "L04", () => LN("L04").at - 0.1, [1.6, 1.72, 800, 900], shot5);
// 5b: ECU, Mia's real eyes slide toward the door (no mirror)
shot("5b", "L04", () => WD("L04", "look") - 0.15, [1.0, 1.08, 540, 900], (u, x) => { const tt = x.t, sl = E((u - 0.1) / 0.95); return { s: `<rect width="${W}" height="${H}" fill="#202842"/>` + BM.glow(1000, 500, 900, "warm", 0.6) + BM.headAt("mia", 600 - 40 * sl, 980, 64, { look: [lerp(-0.15, 1, sl), 0.05], fear: lerp(0.6, 1, sl), mouth: "press", th: 14 * sl, rot: -8 + 4 * sl, blink: E(pulse(u, 1.0, 0.13)), neck: 15, collar: BM.CH.mia.top }, tt), g: [900, 600, 0.5, 1100], f: [[580, 980, 430]] }; });
// 6 L05 the candle flame leans TOWARD the mirror, the glass fogs from inside
shot("6", "L05", () => LN("L05").at - 0.1, [1.0, 1.08, 600, 1100], (u, x) => { const fg = E(u / 3.5); return { s: BM.bathClose(x.t, { mia: { x: 400, fear: 0.6, look: [0.4, 0] }, candle: { lit: 1, lean: 0.2 + 0.8 * E(u / 2) }, fog: [{ x: 300, y: 500, r: 200 + 180 * fg, a: 0.5 * fg }, { x: 860, y: 700, r: 220 + 200 * fg, a: 0.5 * fg }, { x: 600, y: 1200, r: 160 + 140 * fg, a: 0.35 * fg }], door: {} }).svg, g: GR[42], f: [[400, 870, 190]] }; });
// 7 L06 EARLIER: Zoe scrolls and grins, Mia hugs her knees and glances at the hall
shot("7", "L06", () => LN("L06").at - 0.35, [1.0, 1.12, 540, 920], (u, x) => { const tt = x.t, gl = E((u - 0.9) / 0.5) * (1 - E((u - 2.2) / 0.5));
  const mo = { turn: lerp(0.3, -0.3, gl), hturn: lerp(0.15, -0.55, gl), look: [lerp(0.5, -1, gl), 0], fear: 0.3 + 0.3 * gl, mouth: "press", wN: [16, -80], hN: "grip", wF: [-10, -82], hF: "grip", tilt: 4 * SIN(tt, 1.3) };
  const zo = { turn: -0.35, hturn: -0.2, look: [0.3, 0.7], smile: 1, mouth: SIN(tt, 2.2) > 0.3 ? "grin" : "smile", wN: [-16, -98 + 3 * SIN(tt, 5)], hN: "hold", eN: -1, tilt: 5 + 4 * SIN(tt, 1.9), lean: 3 * SIN(tt, 1.1) };
  const post = (ms, zs) => { const lt = { dir: [-1, -0.4], col: "#ffc070", a: 0.45 }, m = BM.fig({ who: "mia", ...ms, legs: "none", lt, ...mo }, tt), z = BM.fig({ who: "zoe", ...zs, legs: "none", lt, ...zo }, tt), k = ms.k, hx = (m.hand.N.x + m.hand.F.x) / 2, hy = (m.hand.N.y + m.hand.F.y) / 2;
    let p = `<ellipse cx="${n(hx)}" cy="${n(hy + 13 * k)}" rx="${n(24 * k)}" ry="${n(15 * k)}" fill="#c76f8a" stroke="${INK}" stroke-width="2.4"/><path d="M${n(hx - 16 * k)},${n(hy + 8 * k)} Q${n(hx)},${n(hy + 2 * k)} ${n(hx + 16 * k)},${n(hy + 8 * k)}" fill="none" stroke="#9c4f6a" stroke-width="3"/>`;
    for (const h of [m.hand.N, m.hand.F]) p += `<ellipse cx="${n(h.x)}" cy="${n(h.y + 2 * k)}" rx="${n(4.4 * k)}" ry="${n(3.6 * k)}" fill="${C.mSkin}" stroke="${INK}" stroke-width="2"/>`;
    const zh = z.hand.N; p += BM.phone(zh.x - 3 * k, zh.y - 15 * k, 9 * k, 16 * k, { glass: "#e6f1ff", rot: -12 }) + BM.glow(zh.x, zh.y - 10 * k, 46 * k, "phone", 0.45 + 0.12 * SIN(tt, 7));
    return p; };
  return { s: BM.view(SC.livingAt(tt, "warm", { mo, zo, post }), { x: 540, y: 1060, z: 2.6 }), g: null, f: [[230, 930, 100], [860, 930, 100]] }; });
// 8 L07 Zoe close 3/4: finger on the bridge of her glasses, laughing
shot("8", "L07", () => LN("L07").at - 0.1, [1.0, 1.05, 520, 900], (u, x) => { const tk = TALK(x, "Z"), z = BM.fig({ who: "zoe", x: 520, y: 760 + 133 * 14.3, k: 14.3, turn: 0.3, hturn: 0.1, legs: "none", wN: [4, -119 + 3 * E((u - 0.3) / 0.4) - 3 * E((u - 0.9) / 0.3)], hN: "point", eN: 1, wF: [8, -96], hF: "grip", eF: 1, smile: 1, mouth: "grin", talk: tk, tilt: -6 + 3 * Math.sin(u * 5), lt: { dir: [-1, -0.4], col: "#ffc070", a: 0.45 } }, x.t); return { s: `<rect width="${W}" height="${H}" fill="#6a5a88"/><rect width="${W}" height="${H}" fill="url(#bm-paper)"/>` + BM.glow(200, 500, 800, "warm", 0.4) + z.svg + BM.phone(z.hand.F.x - 40, z.hand.F.y - 150, 80, 146, { glass: "#e6f1ff", rot: 8 }) + BM.glow(z.hand.F.x, z.hand.F.y - 120, 250, "phone", 0.35), g: null, f: [[540, 880, 230]] }; });
// 9 L08 EARLIER, side 3/4 at the sink, warm, candle just lit: Mia leans to the mirror whispering, the flame dips on each name
shot("9", "L08", () => LN("L08").at - 0.3, [1.0, 1.1, 640, 950], (u, x) => { const tt = x.t, d = Math.max(pulse(tt, WD("L08", "mary", 0) + 0.15, 0.35), pulse(tt, WD("L08", "mary", 1) + 0.15, 0.35)), tk = TALK(x, "M"), li = E(u / 2.2);
  const m = BM.fig({ who: "mia", x: 300 + 40 * li, y: 900 + 133 * 13, k: 13, turn: 0.72, hturn: 0.3, legs: "none", lean: 6 + 10 * li, talk: tk, fear: 0.25, look: [1, -0.05], wN: [44, -78], hN: "grip", eN: 1, tilt: 2 * SIN(tt, 1.4), lt: { dir: [1, 0.3], col: "#ffb860", a: 0.6 } }, tt);
  return { s: sinkSide(tt, { dip: d, fig: m.svg, talk: tk, rx: 850 - 20 * li }), g: null, f: [[m.head.x, m.head.y, m.head.r]] }; });
// 10 L09 the same moment, wider: she laughs nervously and steps back from the sink
shot("10", "L09", () => LN("L09").at - 0.1, [1.12, 0.96, 560, 1000], (u, x) => { const tt = x.t, tk = TALK(x, "M"), bk = E(u / 1.7);
  const m = BM.fig({ who: "mia", x: lerp(340, 230, bk), y: 900 + 20 * bk + 133 * 13, k: 13, turn: lerp(0.72, 0.4, bk), hturn: 0.2, legs: "none", lean: lerp(16, -4, bk), talk: tk, smile: 0.5, fear: 0.45, look: [lerp(1, 0.2, bk), 0], wN: [lerp(44, 20, bk), lerp(-78, -110, bk)], hN: "open", eN: 1, tilt: -4 + 5 * SIN(tt, 6) * (1 - bk * 0.5), lt: { dir: [1, 0.3], col: "#ffb860", a: 0.6 } }, tt);
  return { s: sinkSide(tt, { fig: m.svg, talk: tk, smile: 0.5, rx: lerp(830, 900, bk), flLean: 0.3 * SIN(tt, 2) }), g: null, f: [[m.head.x, m.head.y, m.head.r]] }; });
// 11 L10 the door crack: Zoe's grin in phone light, whispering the third name
shot("11", "L10", () => LN("L10").at - 0.2, [1.0, 1.12, 590, 900], (u, x) => ({ s: BM.bathDoor(x.t, { crack: 1 }), g: GR[45], f: [[590, 860, 170]] }));
// 11b L11: close on the flame: it dips a third time and goes blue
shot("11b", "L11", () => LN("L11").at - 0.1, [1.0, 1.16, 540, 1300], (u, x) => { const tt = x.t, b = E((u - 0.35) / 0.6), dp = Math.max(E(pulse(u, 0.55, 0.55)), 0.5 * b + 0.1 * b * SIN(tt, 9)), k = 46, cx = 540, cy = 2240, top = cy - k * 12.2, fx = cx + k * 0.1, fy = top - k * 0.8;
  let s = `<defs><filter id="bmBlue"><feColorMatrix type="hueRotate" values="200"/></filter></defs><rect width="${W}" height="${H}" fill="#2c2f4c"/>` + `<g filter="url(#bm-b16)" opacity="0.55">${BM.headAt("mia", 330, 780, 20, { fear: 0.8, look: [0.4, 0.2], neck: 15, collar: BM.CH.mia.top }, tt)}<rect x="${330 - 34 * 20 * 0.86}" y="${780 + 37 * 20 * 0.86 - 3}" width="${68 * 20 * 0.86}" height="900" fill="${BM.CH.mia.top}"/></g>` + BM.glow(700, 1250, 160, "warm", 0.4 * (1 - b));
  s += BM.candle(cx, cy, k, tt, { lit: 0 }) + `<g opacity="${(1 - b).toFixed(3)}">${BM.flame(fx, fy, k, tt, { dip: dp })}</g><g opacity="${b.toFixed(3)}" filter="url(#bmBlue)">${BM.flame(fx, fy, k, tt, { dip: dp })}</g>` + `<rect width="${W}" height="${H}" fill="#4060c0" opacity="${(0.22 * b).toFixed(3)}" style="mix-blend-mode:multiply"/>`;
  return { s, g: null, f: [] }; });
// 12 L12 now: the palm flat on the glass, the candle out
shot("12", "L12", () => LN("L12").at - 0.2, [1.04, 1.12, 560, 1000], (u, x) => { const r = BM.frame0(2.2 + u, { candle: { lit: 0, smoke: 1 }, mia: { fear: 1, mouth: "o", open: 1.2 } }); return { s: r.svg + OVER + r.over, g: GR[37], f: [[330, 870, 190]] }; });
// 12b: the candle drops in the bathroom: past the sink, hits the floor, rolls, the light dies (handheld)
shot("12b", "L12", () => LN("L12").end + 0.4, [1.0, 1.08, 600, 1300], (u, x) => { const tt = x.t, fu = clamp(u / 0.42), fall = fu * fu, roll = E((u - 0.42) / 0.5), lt = 1 - E((u - 0.3) / 0.55);
  const px = u < 0.42 ? lerp(640, 700, fall) : lerp(700, 880, roll), py = u < 0.42 ? lerp(1048, 1662, fall) : 1662 - 10 * pulse(u, 0.48, 0.06), ang = u < 0.42 ? 100 * fall : 100 + 40 * roll;
  let s = `<g transform="translate(0,-560)">${BM.bathClose(tt, { mia: false, candle: { lit: 0 }, candleX: -900, door: {} }).svg}</g>` + `<rect y="1358" width="${W}" height="${H - 1358}" fill="#565c6e"/>`;
  let gr = ""; for (let i = -6; i < 14; i++) gr += `M${540 + i * 120},1360 L${540 + i * 190},1920 `; s += `<path d="${gr}M0,1480 L1080,1480 M0,1660 L1080,1660" stroke="#3a3f50" stroke-width="4"/>`;
  s += BM.glow(px, py - 60, 640, "warm", 0.75 * lt) + `<g transform="translate(${n(px)},${n(py)}) rotate(${n(ang)})">${BM.candle(0, 0, 11, tt, { lit: u < 0.45 ? 1 : 0, lean: -0.8, dip: 0.6 * fu, smoke: u < 0.45 ? 0 : 1 - roll * 0.5 })}</g>` + `<rect width="${W}" height="${H}" fill="#0c1026" opacity="${n(0.55 * (1 - lt))}"/>`;
  return { s: `<g transform="translate(${n(10 * Math.sin(u * 37))},${n(8 * Math.sin(u * 29 + 1))})">${s}</g>`, g: null, f: [] }; });
// 13 L13 the hall: Mia runs past the hall mirror; her reflection stays behind, head turned after her
shot("13", "L13", () => LN("L13").at - 0.3, [1.0, 1.1, 570, 900], (u, x) => { const h = BM.hall(x.t, { reflFig: `<g filter="url(#bm-glass)">${BM.fig({ who: "mia", x: 565, y: 1480, k: 6.2, turn: 0.25, stare: 1, look: [lerp(0.3, 1, E(u / 1.2)), 0.05], tear: 0, lt: { dir: [-1, 0], col: C.moon, a: 0.45 } }, x.t).svg}</g>` }), mv = E(u / 1.6), mx = lerp(520, 880, mv); return { s: h.svg + BM.fig({ who: "mia", x: mx, y: 1660, k: 7.2, turn: 0.62, legs: "run", step: 1.2 + (mx - 520) / 36, lean: 4 + 8 * (1 - mv) + 3 * SIN(x.t, 5.5), tilt: 3 * SIN(x.t, 5.5), fear: 1, mouth: "o", wN: [16, -100 + 4 * SIN(x.t, 5.5)], wF: [-14, -88], hN: "grip", hF: "grip", lt: { dir: [-1, -0.3], col: C.moon, a: 0.5 } }, x.t).svg + h.light, g: GR[47], f: [[565, 800, 70], [mx, 750, 80]] }; });
// 14 L14 Mom's room: Mia slips in through the door
shot("14", "L14", () => LN("L14").at - 0.2, [1.0, 1.1, 600, 1300], (u, x) => { const r = BM.momRoom(x.t, { open: 0 }), mx = lerp(980, 640, E(u / 1.6)); return { s: r.svg + BM.fig({ who: "mia", x: mx, y: 1770, k: 4.6, turn: -0.55, legs: "run", step: 1 + (980 - mx) / 26, lean: 6 + 3 * SIN(x.t, 5), fear: 0.9, mouth: "o", lt: { dir: [1, 0.2], col: "#ffcf8a", a: 0.4 } }, x.t).svg + r.light, g: null, f: [[mx, 1200, 60]] }; });
// 15 L15 three angles: (a) Mia shakes sleeping Mom from pillow height; (b) the wardrobe mirror, mirror-Mom sits up; (c) the shh close
shot("15a", "L15", () => LN("L15").at - 0.2, [1.0, 1.04, 100, 1300], (u, x) => ({ s: `<g transform="translate(${n(4 * Math.sin(u * 22))},0)">${SC.cell(59, x.t)}</g>`, g: null, f: [[680, 900, 150], [100, 1180, 130]] }));
shot("15b", "L15", () => WD("L15", "mirror") - 0.4, [1.0, 1.1, 820, 1000], (u, x) => { const r = BM.momRoom(x.t, { open: E(u / 0.9), mirrorMom: { sit: 1, shh: 0 }, mirrorView: momMirror }); return { s: r.svg + BM.fig({ who: "mia", x: 430, y: 1770, k: 4.6, turn: -0.55, fear: 0.9, mouth: "o", wN: [30, -76], hN: "palm", lt: { dir: [1, 0.2], col: "#ffcf8a", a: 0.4 } }, x.t).svg + r.light, g: null, f: [[430, 1500, 60], [900, 800, 60]] }; });
shot("15c", "L15", () => WD("L15", "not") - 0.3, [1.0, 1.08, 540, 900], (u, x) => ({ s: SC.cell(11, x.t), g: null, f: [[540, 900, 200]] }));
// 16 after L15: Mia backs out without a sound, her hand over her mouth
shot("16", "L15", () => LN("L15").end + 0.9, [1.12, 0.98, 600, 1300], (u, x) => { const r = BM.momRoom(x.t, { open: 1, mirrorMom: { sit: 1, shh: 1 }, mirrorView: momMirror }), mx = lerp(430, 640, E(u / 1.8)); return { s: r.svg + BM.fig({ who: "mia", x: mx, y: 1770, k: 4.6, turn: -0.55, legs: "run", step: (mx - 430) / 22, lean: -4 + 2 * SIN(x.t, 3), fear: 1, wN: [4, -118], hN: "open", eN: 1, lt: { dir: [1, 0.2], col: "#ffcf8a", a: 0.4 } }, x.t).svg + r.light, g: null, f: [[mx, 1150, 60]] }; });
// 17 L16 the living room: every mirror covered (old custom), then Mia covers the big mirror, from 3/4 behind
shot("17", "L16", () => LN("L16").at - 0.2, [1.0, 1.16, 540, 1000], (u, x) => { const sc = E(u / 2.8); return { s: BM.view(SC.livingAt(x.t, "covered", { mo: { turn: 0.35, hturn: lerp(-0.5, 0.4, sc), look: [lerp(-1, 0.8, sc), -0.1], fear: 0.5, tilt: 3 * SIN(x.t, 1.2) }, zo: { turn: -0.4, hturn: lerp(0.3, -0.3, sc), look: [lerp(0.8, -0.6, sc), 0], fear: 0.3, tilt: -3 * SIN(x.t, 1.5) } }), { x: 540, y: 1100, z: 1.75 }), g: GR[26], f: [[380, 860, 90], [700, 860, 90]] }; });
shot("17b", "L16", () => WD("L16", "now") - 0.3, [1.0, 1.06, 600, 900], (u, x) => ({ s: SC.cell(63, x.t), g: null, f: [[700, 900, 130]] }));
// 18 L17 inserts: the oven-door glass and a tea towel; then the blanket over the TV
shot("18", "L17", () => LN("L17").at - 0.2, [1.0, 1.06, 540, 900], (u, x) => ({ s: SC.cell(64, x.t), g: GR[64], f: [] }));
// 18b: the last blanket thrown over the TV (its glow goes out under it)
shot("18b", "L17", () => WD("L17", "all") - 0.1, [1.0, 1.1, 540, 960], (u, x) => { const tt = x.t, p = E(u / 0.55), ov = 0.06 * pulse(u, 0.62, 0.12);
  const post = (ms, zs, r) => { const tv = r.tv, cx = tv.x + tv.w / 2; return `<rect x="${n(tv.x)}" y="${n(tv.y)}" width="${n(tv.w)}" height="${n(tv.h)}" fill="#5b9fd6" opacity="${n(1 - p)}"/>` + BM.glow(cx, tv.y + tv.h / 2, 260, "cool", 0.7 * (1 - p)) + `<g transform="rotate(${n(-14 * (1 - p))} ${n(cx)} ${n(tv.y)}) translate(${n(-70 * (1 - p))},${n(-50 * (1 - p))})">${BM.blanketDrape(tv.x - 20, tv.y - 26, tv.w + 40, (tv.h + 60) * (lerp(0.2, 1, p) + ov), "#4f7f6a", "#3b6252", tt, 0)}</g>`; };
  return { s: BM.view(SC.livingAt(tt, "covered", { tvBare: 1, post }), { x: 930, y: 950, z: 2.5 }), g: GR[26], f: [] }; });
// 19 L18 Zoe laughs... the blanket slides off the big mirror: Mia's reflection faces the wrong way
shot("19", "L18", () => LN("L18").at - 0.2, [1.0, 1.26, 540, 900], (u, x) => ({ s: BM.blanketSlip(x.t, { slide: E((x.t - WD("L18", "until")) / 0.9) }).svg, g: null, f: [[700, 1000, 140], [380, 1000, 140]] }));
// 20: close two-shot, their faces on the pillows, breathing; Zoe's eyes go to the curtains
shot("20", "L18", () => LN("L18").end + 0.5, [1.0, 1.1, 560, 1000], (u, x) => { const tt = x.t, bM = SIN(tt, 3.1), bZ = SIN(tt, 2.2, 1), zl = E((u - 0.45) / 0.35);
  let s = `<rect width="${W}" height="${H}" fill="#3a3050"/>` + BM.pillow(330, 1090 + 4 * bM, 480, 330, "#e6deef") + BM.pillow(760, 1090 + 4 * bZ, 480, 330, "#dfe8e4");
  s += BM.headAt("mia", 330, 950 + 6 * bM, 15, { rot: -10 + 2 * bM, look: [0.1, -0.35], fear: 0.55, mouth: "press", blink: pulse(u, 1.25, 0.08), neck: 15, collar: BM.CH.mia.top }, tt) + BM.headAt("zoe", 760, 950 + 6 * bZ, 15, { neck: 15, collar: BM.CH.zoe.top, rot: 10 - 6 * zl, th: 22 * zl, look: [lerp(-0.2, 1, zl), lerp(0, -0.55, zl)], fear: lerp(0.15, 0.7, zl) }, tt);
  s += `<path d="M-20,${n(1190 + 14 * bM)} Q330,${n(1120 + 16 * bM)} 580,${n(1210 + 10 * bM)} L580,1940 L-20,1940 Z" fill="#c76f8a" stroke="${INK}" stroke-width="3"/><path d="M520,${n(1215 + 10 * bZ)} Q760,${n(1130 + 16 * bZ)} 1100,${n(1195 + 14 * bZ)} L1100,1940 L520,1940 Z" fill="#3f8f86" stroke="${INK}" stroke-width="3"/>`;
  s += `<path d="M960,0 L1080,0 L1080,1300 L${n(990 + 14 * SIN(tt, 1.3))},1300 Q${n(1010 + 10 * SIN(tt, 1.1))},650 960,0 Z" fill="#2f6f73" stroke="${INK}" stroke-width="3"/>` + BM.glow(1040, 500, 800, "cool", 0.35);
  return { s, g: [760, 700, 0.45, 1150], f: [[330, 950, 160], [760, 950, 160]] }; });
// 21: Zoe close, pointing at the window, whispering
shot("21", "L18b", () => LN("L18b").at - 0.2, [1.0, 1.1, 520, 900], (u, x) => { const tt = x.t, pt = E((u - 0.15) / 0.5);
  const z = BM.fig({ who: "zoe", x: 430, y: 840 + 133 * 14.3, k: 14.3, turn: 0.35, hturn: 0.35, legs: "none", wN: [lerp(10, 44, pt), lerp(-90, -134, pt)], hN: "point", eN: 1, wF: [-8, -80], hF: "grip", fear: 0.75, talk: TALK(x, "Z"), look: [1, -0.35], tilt: -4 + 2 * SIN(tt, 2.3), lean: 3 * SIN(tt, 1.4), lt: { dir: [1, -0.3], col: C.moon, a: 0.5 } }, tt);
  return { s: `<g filter="url(#bm-b8)">${BM.view(SC.livingAt(tt, "covered"), { x: 520, y: 820, z: 2.4 })}</g>` + z.svg + `<path d="M-20,1560 Q500,1480 1100,1600 L1100,1940 L-20,1940 Z" fill="#3f8f86" stroke="${INK}" stroke-width="3"/>`, g: [700, 800, 0.4, 1100], f: [[430, 840, 150]] }; });
shot("21b", "L19", () => LN("L19").at - 0.1, [1.0, 1.1, 540, 900], (u, x) => ({ s: BM.windowPalm(u).svg, g: GR[52] ?? null, f: [] }));
// 22 L20 HELD A: Zoe's glasses, Mary grows in each lens
shot("22", "L20", () => LN("L20").at - 0.1, [1.0, 1.06, 560, 1000], (u, x) => ({ s: BM.glassesHeld(x.t, { near: E(u / Math.max(1, x.dur - 0.3)), blink: pulse(u, 1.4, 0.1) }).svg, g: GR[53], f: [[560, 1000, 300]] }));
// 23 L21 the glasses pinched into the drawer; slam; a hiss; silence
shot("23", "L21", () => LN("L21").at - 0.1, [1.0, 1.14, 600, 900], (u, x) => ({ s: SC.cell(54, x.t), g: GR[54], f: [] }));
// 24 L22: down the dark hall to the open bathroom door far away; the coat over the hall mirror
shot("24", "L22", () => LN("L22").at - 0.3, [1.0, 1.16, 540, 860], (u, x) => { const tt = x.t, w = E((u - 0.3) / 3.6), mk = lerp(9.5, 5.2, w), mx = lerp(400, 560, w) + 10 * SIN(tt, 2.8), my = lerp(2150, 1330, w);
  const m = BM.fig({ who: "mia", x: mx, y: my, k: mk, view: "back", legs: "run", step: w * 15, lean: 3, tilt: 2 * SIN(tt, 2.8), wF: [26, -84], hF: "open", lt: { dir: [0, -1], col: C.moon, a: 0.35 } }, tt);
  return { s: hallDeep(tt, { coat: 1, far: "bath" }).s + BM.contact(mx, my, 10 * mk, 0.5) + m.svg + towelArm(m.hand.F, 4 * SIN(tt, 2.8), mk / 7.6), g: GR[66], f: [] }; });
// 25 L23 + L23a: reverse, Mia walks toward us eyes shut, the towel over her forearm; Zoe in the lit living-room doorway behind her
shot("25", "L23", () => LN("L23").at - 0.2, [1.0, 1.1, 560, 900], (u, x) => { const tt = x.t, mk = lerp(9.4, 10.8, E(u / 4.6)), bob = 12 * Math.abs(Math.sin(tt * 3.3)), mx = 330 + 16 * SIN(tt, 1.65), hy = 760 + bob;
  const z = BM.fig({ who: "zoe", x: 660, y: 1060, k: 2.9, turn: -0.3, legs: "stand", wN: [-24, -96], hN: "open", eN: -1, fear: 0.6, talk: TALK(x, "Z"), lean: 4 + 3 * TALK(x, "Z"), look: [-0.4, 0], lt: { dir: [0, -1], col: "#ffc070", a: 0.5 } }, tt).svg;
  const KF = 10, rs = mk / KF;   // fig at a fixed k, grown by a wrapper: fig() rounds its inner scale(1/k) to 0.01, so a growing k popped the arms twice (71.70, 74.13)
  const m = BM.fig({ who: "mia", x: mx, y: hy + 133 * KF, k: KF, turn: 0.1 + 0.06 * SIN(tt, 1.65), legs: "none", blink: 1, fear: 0.6, mouth: "press", tilt: 3 * SIN(tt, 1.65), wN: [30, -104 + 4 * SIN(tt, 3.3)], hN: "open", eN: 1, wF: [-6, -84], hF: "open", eF: -1, lt: { dir: [0.5, -0.5], col: "#ffb860", a: 0.4 } }, tt);
  const hd = hallDeep(tt, { far: "living", ex: 640, coat: 1, mirSide: 1, inDoor: `<clipPath id="bmZc"><rect x="566" y="640" width="148" height="420"/></clipPath><g clip-path="url(#bmZc)">${z}</g>` });
  return { s: hd.s + `<g transform="translate(${n(mx)},${n(hy)}) scale(${rs.toFixed(4)}) translate(${n(-mx)},${n(-hy)})">${m.svg}${towelArm(m.hand.F, 4 * SIN(tt, 3.3), KF / 7.6)}</g>`, g: GR[66], f: [[mx + (m.head.x - mx) * rs, hy + (m.head.y - hy) * rs, m.head.r * rs], [660, 680, 40]] }; });
// 25b: low on her bare feet on the runner, the towel end swinging from her forearm
shot("25b", "L23a", () => WD("L23a", "whatever") - 0.15, [1.0, 1.1, 540, 1300], (u, x) => { const tt = x.t, st = E((u - 0.25) / 0.6);
  let s = `<rect width="${W}" height="${H}" fill="#2e3658"/>` + `<rect x="500" y="760" width="90" height="240" fill="#f2c27a"/>` + BM.glow(545, 880, 300, "warm", 0.7) + poly([[0, 1000], [1080, 1000], [1080, 1920], [0, 1920]], "#4f3a33");
  let b = ""; for (let i = -8; i <= 8; i++) b += `M${540 + i * 40},1000 L${540 + i * 190},1920 `; s += `<path d="${b}" stroke="#36261f" stroke-width="3" opacity="0.7"/>` + poly([[440, 1000], [640, 1000], [1000, 1920], [80, 1920]], "#8a3434", `stroke="${INK}" stroke-width="3"`) + poly([[455, 1004], [625, 1004], [940, 1920], [140, 1920]], "none", `stroke="#d9a860" stroke-width="7" opacity="0.55"`) + poly([[500, 1000], [590, 1000], [700, 1920], [380, 1920]], "#f0b860", `opacity="0.16" style="mix-blend-mode:screen"`);
  s += bareFoot(400, 1520, 1.5, 0, 1) + bareFoot(lerp(660, 690, st), lerp(1460, 1640, st), lerp(1.45, 1.62, st), Math.sin(Math.PI * st), -1);
  const tw = 6 * SIN(tt, 3.1); s += `<g transform="rotate(${n(tw)} 860 -40)"><path d="M800,-40 L930,-40 L946,760 Q900,790 866,770 L850,600 L828,740 Q800,756 786,730 Z" fill="#e8e0d0" stroke="${INK}" stroke-width="3"/><path d="M790,640 L846,650 M864,690 L940,700" stroke="#4f8fae" stroke-width="12"/></g>`;
  return { s, g: GR[66], f: [] }; });
// 26 L23b: the hall-light wedge across the towel, five domes push out, then the door slams (the wedge cut, black)
const HALLW2 = (a) => `<path d="M1080,180 L1080,560 L160,1480 L0,1480 L0,1240 Z" fill="#f0b860" opacity="${n(a)}" style="mix-blend-mode:screen"/>`;
shot("26", "L23b", () => LN("L23b").at - 0.2, [1.0, 1.16, 620, 820], (u, x) => { const tt = x.t, sl = E((u - (x.dur - 0.42)) / 0.2), p = E((u - 0.45) / 1.25) * (1 + 0.03 * SIN(tt, 11) * E((u - 1.7) / 0.3)), sh = sl > 0 && sl < 1 ? 1 : sl >= 1 ? 0.4 : 0;
  const s = BM.bathClose(tt, { mia: false, candle: { lit: 0, fallen: 1 }, towel: { push: p, litSide: 1 }, door: {}, phoneLight: BM.glow(80, 900, 700, "warm", 0.45 * (1 - sl)) }).svg + HALLW2(0.42 * (1 - sl));
  return { s: `<g transform="translate(${n(14 * sh * Math.sin(u * 53))},${n(10 * sh * Math.sin(u * 41))})">${s}</g>` + OVER + `<rect x="-200" y="-200" width="1480" height="2320" fill="#05060c" opacity="${n(0.9 * sl)}"/>`, g: [700, 760, 0.3, 1200], f: [] }; });
// 27 L24: pull back from a covered mirror to the two bags
shot("27", "L24", () => LN("L24").at - 0.2, [2.6, 1.0, 270, 655], (u, x) => ({ s: BM.view(SC.livingAt(x.t, "covered", { relief: true }), { x: 400, y: 1050, z: 1.25 }), g: null, f: [] }));
// 28 after L24: the phone buzzes on the pillow; she lifts it
shot("28", "L24", () => LN("L24").end + 0.6, [1.0, 1.1, 400, 1000], (u, x) => ({ s: `<g transform="translate(${n(4 * Math.sin(u * 60) * (1 - E((u - 1) / 0.3)))},0)">${BM.phonePillow(x.t, { buzz: 1, reach: E((u - 0.8) / 1.2) }).svg}</g>`, g: GR[57], f: [] }));
// 29 L25 HELD B: in the black screen Mary right behind her. The hold MOVES (draft 3): Mary leans in ~40 px, Mia's pupils slide up to her at
// ~1.0 s, Mary's pale hand drifts ~20 px toward Mia's shoulder (never touching), the gloss band slides, the camera pushes 1.00 -> 1.06;
// only the last 0.8 s is nearly still. Cut on "it" + 0.8 s. phoneHeldAnim is BM.phoneHeld with those four things on parameters.
const f2 = (v) => +v.toFixed(2), RR = (x, y, w, h, fill, ex = "") => `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" fill="${fill}" ${ex}/>`;
const LL = (d, w, col, ex = "") => `<path d="${d}" stroke="${col}" stroke-width="${f2(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;
function phoneScreenAnim(w, h, t, o) {
  let s = RR(0, 0, w, h, "#14141f") + BM.glow(w * 0.8, h * 0.06, 300, "warm", 0.25);
  const mk = 19, mxh = w * 0.6, myh = h * 0.64, ak = 18, ax = w * 0.3 + 24 * o.lean, ay = h * 0.355 + 28 * o.lean;
  s += `<g filter="url(#bm-mary)">${BM.fig({ who: "mary", x: ax, y: ay + (168 - 13 * 0.86) * ak, k: ak, turn: 0.3, hturn: 0.05, tilt: 8 + 4 * o.lean, legs: "none", stare: 1, open: 1, tear: 1, look: [0.5, 0.35], lt: { dir: [1, -0.5], col: "#e8e4ff", a: 0.25 } }, t).svg}</g>`;
  s += `<g transform="translate(${f2(mxh - 205 + 14 * o.hand)},${f2(myh + 70 + 14 * o.hand)}) rotate(205)">${BM.maryHandLocal(150, { press: 0 }).svg}</g>`;
  s += `<g filter="url(#bm-dim)">` + BM.headAt("mia", mxh, myh, mk, { th: -8, fear: 1, open: 1.2, mouth: "terror", look: [lerp(-0.15, -0.55, o.eyes), lerp(0.15, -0.95, o.eyes)], blink: o.blink ?? 0, neck: 16, collar: C.mPj, lt: { dir: [0.4, -1], col: "#ffc070", a: 0.45 } }, t) + `</g>`;
  s += `<path transform="translate(${f2(70 * o.gloss)},0)" d="M${f2(w * 0.62)},0 L${f2(w * 0.62 + 60)},0 L${f2(w * 0.08 + 60)},${f2(h)} L${f2(w * 0.08)},${f2(h)} Z" fill="#ffffff" opacity="0.12"/>`;
  return s;
}
function phoneHeldAnim(t, o) {
  let s = RR(0, 0, W, H, "#c76f8a") + RR(0, 0, W, 560, "#d8c6a8") + RR(0, 0, W, 560, "url(#bm-paper)") + RR(0, 0, W, 560, "url(#bm-paper)") + BM.glow(540, 200, 900, "warm", 0.45);
  for (let i = 1; i < 6; i++) s += LL(`M0,${640 + i * 230} Q540,${600 + i * 230 + 40} 1080,${640 + i * 230}`, 3, "#9c4f6a", `opacity="0.8"`);
  s += RR(0, 560, W, H - 560, "url(#bm-stitch)") + BM.pillow(540, 470, 980, 330, "#f2ece0") + `<g opacity="0.35"><path d="M70,330 Q540,280 1010,330 L1010,610 Q540,660 70,610 Z" fill="url(#bm-moonmia)"/></g>`;
  const px = 150, py = 370, pw = 780, ph = 1400, rot = -2, arm = (at, x, y) => attachedArm({ root: { edge: "bottom", at }, hand: { x, y }, scale: 1.15, sleeve: C.mPj, skin: "#e9b99a", pose: "grip", look: "simple", mitt: true });
  s += `<g filter="url(#bm-ol2)">${arm(0.05, px + 90, py + ph - 40)}${arm(0.98, px + pw + 10, py + ph - 20)}</g>`;
  s += BM.contact(px + pw / 2 + 20, py + ph + 10, pw * 0.5, 0.6, 0.06);
  s += BM.phone(px, py, pw, ph, { rot, screen: `<g transform="translate(${px + 34},${py + 34})">${phoneScreenAnim(pw - 68, ph - 68, t, o)}</g>`, case: "#3b4a6e", wake: 0 });
  const thumb = (x, y, a) => `<g transform="translate(${f2(x)},${f2(y)}) rotate(${f2(a)})"><path d="M-34,70 L-34,-40 Q-34,-84 0,-84 Q34,-84 34,-40 L34,70 Z" fill="#e9b99a" stroke="${INK}" stroke-width="5"/>${LL(`M-18,-52 Q0,-64 18,-52`, 3, "#c98f74", `opacity="0.7"`)}</g>`;
  return s + thumb(px + 30, py + ph - 330, 10) + thumb(px + pw - 26, py + ph - 310, -10) + BM.shade(540, 900, 1400, 0.28, C.night, 1);
}
shot("29", "L25", () => LN("L25").at - 0.3, [1.0, 1.06, 540, 1000], (u, x) => { const T = x.dur - 0.8, m = E(u / T);
  return { s: phoneHeldAnim(x.t, { lean: m, hand: E((u - 0.3) / (T - 0.3)), eyes: E((u - 0.85) / 0.5), gloss: E(u / T), blink: Math.max(pulse(u, 1.3, 0.1), pulse(u, 3.4, 0.1)) }), g: GR[58], f: [[600, 1100, 220], [400 + 24 * m, 700 + 28 * m, 160]] }; });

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
  const r = s.fn(u, { ln, lu: t - ln.at, t, s, dur: s.end - s.at }), k = camK(s, u) * 1.02, [, , cx0, cy0] = s.cam;
  // handheld drift on every shot (Jonny: no still frames); the 2 % overscan hides the edges
  const cx = cx0 - 7 * Math.sin(t * 0.83) - 3 * Math.sin(t * 2.1 + 1), cy = cy0 - 6 * Math.sin(t * 0.67 + 2) - 2.5 * Math.sin(t * 1.7);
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
const CAPCACHE = new Map(), CAPTOP = 250;
function capY(ln, pi, ph, time) {
  const sg = shotAt(time), key = ln.id + ":" + pi + ":" + sg.id;
  if (ln.id === "L04" && (sg.id === "5" || sg.id === "5b")) return CAPTOP;   // free band at the top (y < 380) over both shots
  if (CAPCACHE.has(key)) return CAPCACHE.get(key);
  const t0 = Math.max(ln.at + ph.at, sg.at), t1 = Math.min(pi + 1 < ln.phrases.length ? ln.at + ln.phrases[pi + 1].at : ln.end + 0.3, sg.end);
  const fs = [t0 + 0.05, (t0 + t1) / 2, t1 - 0.08].map((t) => facesAt(Math.min(t, DUR - 0.01))).flat();
  let best = null, bs = 1e9;
  for (const y of CAPY) { const b = capBox(ph, y); const bad = fs.filter((f) => hit(b, f)).length; if (!bad) { best = y; break; } if (bad < bs) { bs = bad; best = y; } }
  if (sg.id === "29") best -= 25;   // L25 caption 25 px up: clear of Mary's face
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

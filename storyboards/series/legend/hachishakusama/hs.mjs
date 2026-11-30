// Legend: Hachishakusama, code-drawn ROUGH DRAFT 1 (shot list: SHOTS.md, lines: lines.json, music: SOL-MUSIC.md, tension: SWIPE-REVIEW.md).
//   node storyboards/series/legend/hachishakusama/hs-render.mjs <out-subs.mp4> <out-nosubs.mp4> [--from s --to s]
// Voice-led like drude/dr.mjs: each line starts when the previous line's last sound has ended (+ a gap); no voice is cut.
// No banner, no lettering except the subtitles. Designs: tools/svg2d/lib/legend-hachi.mjs (HS), every call as in scenes/hachi-sheet.mjs.
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as HS from "../../../../tools/svg2d/lib/legend-hachi.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { lerp, clamp, ease } = L;

export const W = 1080, H = 1920, FPS = 30;
const VO = "out/legend-hachi/vo", SPEC = JSON.parse(readFileSync("storyboards/series/legend/hachishakusama/lines.json", "utf8"));
const KEY = /hachishakusama|gone|bend|shadow|black|salt|tapped|creaked/i;
// narrow caption phrases beside the hand on the glass (shots 20-21): rows <= 14 characters so the block sits right of it
const CAPS = { L19: "Then something|kept pace|beside|the van.", L20: "Kenta.|Look at me." };
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
// long lines are split into phrases of at most ~36 characters so the subtitle stays at 74 px (two rows of <= 19)
const capText = (ln) => { if (CAPS[ln.id]) return CAPS[ln.id]; if (SPEC.captions?.[ln.id]) return SPEC.captions[ln.id]; const ws = ln.text.split(/\s+/), tot = ln.text.length, k = Math.ceil(tot / 36); if (k < 2) return ln.text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) { out.push([]); } out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
export const LINE = Object.fromEntries(SPEC.lines.map(([id, who, text]) => [id, { id, who, text }]));
for (const ln of Object.values(LINE)) {
  ln.cuts = [];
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
  ln.len = Math.max(last, ln.words[ln.words.length - 1][2]);
}
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
const wordAt = (ln, w, k = 0) => { let xs = ln.words.filter((q) => nw(q[0]) === w); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); const x = xs[k]; if (!x) throw new Error("no word " + w + " in " + ln.id); return x[1]; };
const wordEnd = (ln, w, k = 0) => { let xs = ln.words.filter((q) => nw(q[0]) === w); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); return xs[k][2]; };

export const ORDER = Object.keys(LINE).sort();
// her "po": single syllables cut from po-00 / po-01 / po-11 (hs-synth.py): SYL = their lengths in s (index 0-2 po-00, 3-5 po-01, 6-8 po-11).
// Groups sit at UNEVEN gaps (0.55-1.1 s of silence between syllables), each syllable a little lower in pitch than the one before (rate < 1).
const SYL = [0.67, 0.56, 0.62, 0.48, 0.4, 0.47, 0.6, 0.57, 0.47];
const grp = (lead, syls, gaps, drift = 0.03) => { let t = lead; const offs = syls.map((sy, i) => { const rate = 1 - drift * i, o = { off: t, syl: sy, rate }; t += SYL[sy] / rate + (gaps[i] ?? 0); return o; }); return { offs, span: t }; };
const PO_B = grp(0.3, [1, 5, 4], [0.8, 0.55]), PO_C = grp(0.3, [5, 4, 3], [0.6, 0.9]);
// breath after the previous line's last sound: 0.15-0.35 in a scene, 0.4-0.6 on a scene change; the named holds win (SHOTS.md):
//  L04 0.9 = the cicadas stopped dead, a silent beat before the hat; L10 4.7 = the knee-creak gap (1.9) + CALM 2 (2.2 + 0.6 s of real silence);
//  L11 = the three "po" after the tap; L12 1.1 = the koto pickup; L14 0.9 / L15 1.0 = the bent-shadow silence; L16 2.2 = CALM 3, the dawn hold;
//  L20 = three "po" outside the van + 0.5 s of dead score; L23/L24 follow the statue at once.
const GAP = { L02: 0.3, L03: 0.55, L04: 0.9, L05: 0.5, L06: 0.3, L07: 0.5, L08: 0.4, L09: 0.5, L10: 4.7, L11: +(PO_B.span + 0.4).toFixed(2), L12: 1.1, L13: 0.5, L14: 0.9, L15: 1.0, L16: 2.2, L17: 0.45, L18: 0.3, L19: 0.4, L20: +(PO_C.span + 0.5).toFixed(2), L21: 0.6, L22: 0.5, L23: 0.45, L24: 0.3 };
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.end + GAP[id] : 0; ln.end = ln.at + ln.len; prev = ln; } }
for (let i = 1; i < ORDER.length; i++) if (LINE[ORDER[i]].at < LINE[ORDER[i - 1]].end) throw new Error("voices overlap at " + ORDER[i]);
const LN = (id) => LINE[id], WD = (id, w, k = 0) => LINE[id].at + wordAt(LINE[id], w, k), WE = (id, w, k = 0) => LINE[id].at + wordEnd(LINE[id], w, k);
export const WDt = WD, WEt = WE;
// the last word of the film: one exposed "po" after L24, the picture hard-cuts 0.3 s after it
export const PO_RATE_END = 0.93, PO_LEN = +(SYL[6] / PO_RATE_END).toFixed(2);
export const PO_END = +(LINE.L24.end + 0.5).toFixed(3);
export const DUR = +(PO_END + PO_LEN + 0.3).toFixed(2);
export const TL_LINES = ORDER.map((id) => LINE[id]);

// ---------------------------------------------------------------- timed events shared with the mix
// her "po": never on a music beat. L01: the first one far away at 0.25 s, the next two around the narrator's stresses (far, under him)
export const PO = [
  { t: 0.25, syl: 3, rate: 1.0, far: 1, g: 0.5 },
  { t: 1.25, syl: 4, rate: 0.975, far: 1, g: 0.5 },
  { t: 2.3, syl: 8, rate: 0.95, far: 1, g: 0.55 },
  // after the tap (L10 -> L11), then beside the van through the glass (L19 -> L20)
  ...PO_B.offs.map((o) => ({ t: LINE.L10.end + o.off, syl: o.syl, rate: o.rate, far: 0, g: 0.85 })),
  ...PO_C.offs.map((o) => ({ t: LINE.L19.end + o.off, syl: o.syl, rate: o.rate, far: 2, g: 0.75 })),
  // the end: one exposed "po", dry and close
  { t: PO_END, syl: 6, rate: PO_RATE_END, far: 0, g: 1.0, last: 1 },
];
export const PO_AT = (i) => PO[i].t;

// ---------------------------------------------------------------- helpers
const talkAt = (ln, lu) => clamp(ln.env[Math.round(lu * FPS)] ?? 0);
const pulse = (t, t0, d = 0.18) => (t >= t0 && t < t0 + d ? 1 : 0);
const tri = (t, c, h) => clamp(1 - Math.abs(t - c) / h);
const decay = (t, t0, tau) => (t < t0 ? 0 : Math.exp(-(t - t0) / tau));
const ramp = (t, a, b) => ease(clamp((t - a) / Math.max(1e-6, b - a)));
// zoom / pan the finished picture; faces and keep-clear circles move with it
const mapPts = (r, fn) => ({ faces: (r.faces || []).map(fn), keep: (r.keep || []).map(fn) });
const zoom = (r, z, fx = 540, fy = 960) => ({ svg: `<g transform="translate(${fx},${fy}) scale(${(+z).toFixed(4)}) translate(${-fx},${-fy})">${r.svg}</g>`, ...mapPts(r, (f) => ({ ...f, x: fx + (f.x - fx) * z, y: fy + (f.y - fy) * z, r: f.r * z })) });
const pan = (r, dx, dy = 0) => ({ svg: `<g transform="translate(${dx.toFixed(1)},${dy.toFixed(1)})">${r.svg}</g>`, ...mapPts(r, (f) => ({ ...f, x: f.x + dx, y: f.y + dy })) });
const keepAt = (r, p, rad) => ({ ...r, keep: [...(r.keep || []), { x: p.x, y: p.y, r: rad }] });
// lift the blacks (director: nothing near-black in the first 8 s): a pale screen wash
const lift = (r, a = 0.15) => ({ ...r, svg: r.svg + `<rect x="-10" y="-10" width="1100" height="1940" fill="#c4ccc0" opacity="${a}" style="mix-blend-mode:screen"/>` });
// where the hat is in set px (the hedge's default camera is z 1 around (540, 1000)): { x, y, s } with s = px per metre
const HATC = new Map();
const hatInfo = (glide) => { const key = glide.toFixed(2); if (!HATC.has(key)) { const h = HS.hedge(0, { glide: +key }).hat; HATC.set(key, { x: h.x, y: h.y + 40, s: h.r / 0.36 }); } return HATC.get(key); };

// ---------------------------------------------------------------- the shots
const SHOTS = [];
const shot = (id, line, off, vig, fn, capPref, hold = false, capX = 540, capWrap = 19) => SHOTS.push({ id, line, off, vig, fn, capPref, hold, capX, capWrap });
const NIGHT = 0.85, DAY = 0.4;
const CAP_FACE = [330, 260, 400], CAP_TOP = [420, 340, 280, 230];
// she is in none of the frames before L02; the lane is hers from L04 on
const gpTalk = (x, who = "P") => (x.ln.who === who ? talkAt(x.ln, x.lu) : 0);
const GL3 = (k) => lerp(0.1, 0.5, ease(k));   // the hat's glide on the hedge: one continuous path across shots 3, 3c and 4 (FIX 40)

// 1 L01 FRAME 0: grandma's hand over Kenta's eyes, the hat gliding above the hedge; held, no cut
shot("1", "L01", () => 0, 0.2, (u, x) => {
  const k = clamp(u / x.dur), tD = WD("L01", "don't");
  return lift(pan(HS.window(x.t, { push: lerp(0, 0.5, ease(k)), glide: 0.2 + 0.45 * ease(clamp((x.t - 0.4) / Math.max(1, x.dur - 0.4))), fingers: 1, grip: lerp(0.55, 1, ease(clamp((x.t - tD) / 0.5))) }), lerp(170, 215, ease(k))), 0.17);
}, CAP_TOP);
// 2 L02: the hat close above the hedge (the name); 2b: the same hat + hand, now a distinct closer frame on the leaf contact ("gone in days": the fingers dig in)
shot("2", "L02", () => LN("L02").at - 0.12, 0.2, (u, x) => { const k = clamp(u / x.dur); return lift(zoom(HS.hedge(x.t, { camName: "hat", glide: lerp(0.8, 0.88, k), fingers: 1 }), lerp(1, 1.12, ease(k)))); }, CAP_TOP);
shot("2b", "L02", () => WD("L02", "whoever") - 0.1, 0.2, (u, x) => {
  const k = clamp(u / x.dur), h = hatInfo(0.88), z = 1050 / (1.0 * h.s) * lerp(1, 1.1, ease(k)), dig = ramp(x.t, WD("L02", "gone") - 0.2, WD("L02", "gone") + 0.9);
  return lift(HS.hedge(x.t, { glide: 0.88, fingers: 1, leafPush: dig, cam: { x: h.x + 0.5 * h.s, y: h.y + 0.34 * h.s, z } }));
}, CAP_TOP);
// 3 L03 CALM 1: the lane, Kenta big in the frame, bored, swinging his net; the hat is already there, small, gliding behind him
shot("3", "L03", () => LN("L03").at - 0.12, DAY, (u, x) => {
  const k = clamp(u / x.dur);
  return HS.hedge(x.t, { glide: GL3(k * 0.7), cam: { x: lerp(650, 690, k), y: 1090, z: lerp(1.45, 1.55, k) }, kenta: { lookUp: 0, shock: 0, walk: x.t * 0.5, stride: 0.45, dir: -1, tilt: 3 * Math.sin(x.t * 1.9), talk: 0 } });
}, CAP_FACE);
// 3c "Then he heard it": the swing stops, his eyes go to the sound, then the head follows (FIX 37)
shot("3c", "L03", () => WD("L03", "then") - 0.1, DAY, (u, x) => {
  const k = clamp(u / x.dur), e = ramp(u, 0.3, 0.9), hd = ramp(u, 0.75, 1.4);
  return HS.hedge(x.t, { glide: GL3(0.75), cam: { x: lerp(880, 870, k), y: lerp(1010, 990, k), z: lerp(2.0, 2.3, ease(k)) }, kenta: { lookUp: lerp(0.05, 0.55, hd), look: lerp(0, -0.6, e), fx: lerp(0, -0.5, hd), shock: 0, dir: -1 } });
}, CAP_FACE);
// 4 L04: the hat appears (wide, Grandpa far for scale, Kenta looks up), then the hat close
shot("4", "L04", () => LN("L04").at - 0.12, DAY, (u, x) => {
  const k = clamp(u / x.dur);
  return HS.hedge(x.t, { glide: lerp(GL3(0.75), 0.75, ease(k)), cam: { x: lerp(540, 600, ease(k)), y: 1000, z: lerp(1, 1.12, ease(k)) }, kenta: { lookUp: ease(clamp(u / 0.7)), shock: ease(clamp((u - 0.4) / 0.6)) } });
}, CAP_TOP);
shot("4b", "L04", () => WD("L04", "and") - 0.05, DAY, (u, x) => { const k = clamp(u / x.dur); return zoom(HS.hedge(x.t, { camName: "hat", glide: lerp(0.8, 0.95, k), kenta: { net: 0, cage: 0 } }), lerp(1.0, 1.15, ease(k))); }, CAP_TOP);
// 5 L05: Kenta tells Grandpa (his eyeline and hand go up to the hedge); Grandpa registers; then the cup opens and falls (no music)
export const CUP_T = () => WD("L05", "floor") - 0.02;
const ENG = { x: 543, y: 1080, z: 1.35 };
shot("5", "L05", () => LN("L05").at - 0.12, DAY, (u, x) => {
  const ti = CUP_T(), reg = ramp(x.t, WD("L05", "grandpa") + 0.1, WD("L05", "grandpa") + 0.7), tell = tri(x.t, WD("L05", "told") + 0.3, 0.9);
  return HS.engawa(x.t, { cam: ENG, fall: 0, kenta: { lookUp: 0.35 + 0.4 * tell, look: 0.5, talk: 0.5 + 0.5 * pulse(Math.floor(x.t * 6) / 6, Math.floor(x.t * 6) / 6, 1), shock: 0 }, grandpa: { mood: reg > 0.5 ? "stern" : "calm", look: -0.4 * reg } });
}, CAP_TOP);
shot("5b", "L05", () => WD("L05", "tea") - 0.15, DAY, (u, x) => {
  const ti = CUP_T(), fall = x.t < ti - 0.4 ? 0 : x.t < ti ? 0.8 * ((x.t - (ti - 0.4)) / 0.4) ** 2 : 0.8 + 0.2 * ease(clamp((x.t - ti) / 0.25));
  return pan(zoom(HS.engawa(x.t, { cam: "cup", fall, grandpa: { mood: fall > 0 ? "scared" : "stern" } }), lerp(1, 1.06, clamp(u / x.dur))), 0, 120);
}, CAP_TOP);
// 6 L06: Grandpa, pale, framed large; the warning goes to Kenta
shot("6", "L06", () => LN("L06").at - 0.12, DAY, (u, x) => { const k = clamp(u / x.dur), r = HS.engawa(x.t, { cam: "grandpa", fall: 1, grandpa: { mood: "pale", talk: gpTalk(x), look: -0.5 } }), f = r.faces[1] || r.faces[0] || { x: 540, y: 700 }; return zoom(r, lerp(1.12, 1.3, ease(k)), f.x, f.y + 80); }, CAP_FACE);
// 7 L07: the room at dusk, the salt cones, the charms on the window
shot("7", "L07", () => LN("L07").at - 0.12, DAY, (u, x) => { const k = clamp(u / x.dur); return zoom(HS.room(x.t, { cam: "wide", night: 0.35, lamp: 0.6, open: ease(clamp(u / 0.6)), grandpa: { mood: "stern" }, kenta: null }), lerp(1, 1.1, ease(k))); }, CAP_TOP);
// 8 L08: Grandpa in the doorway, stern; push in on his eyes, then he slides the door shut as the warning ends
shot("8", "L08", () => LN("L08").at - 0.12, NIGHT, (u, x) => {
  const k = clamp(u / x.dur), shut = ramp(x.t, WE("L08", "me") - 0.5, LINE.L08.end + 0.2), r = HS.room(x.t, { cam: "door", night: 0.55, lamp: 0.7, open: lerp(1, 0.3, shut), grandpa: { mood: "stern", talk: gpTalk(x) }, kenta: null }), f = r.faces[0] || { x: 540, y: 700 };
  return zoom(r, lerp(1, 1.5, ease(k)), f.x, f.y);
}, CAP_TOP);
// 9 L09: the stairs; two weight transfers down two treads, the bad knee yields on each plant (the creaks follow the line)
export const CREAK = () => [LINE.L09.end + 0.2, LINE.L09.end + 1.05];
shot("9", "L09", () => LN("L09").at - 0.12, NIGHT, (u, x) => {
  const k = clamp(u / x.dur), cs = CREAK(), cr = Math.max(...cs.map((c) => tri(x.t, c + 0.25, 0.3)));
  const dn = 0.5 * ramp(x.t, cs[0] - 0.45, cs[0] + 0.05) + 0.5 * ramp(x.t, cs[1] - 0.45, cs[1] + 0.05), kn = Math.max(...cs.map((c) => tri(x.t, c + 0.1, 0.35)));
  const jolt = Math.max(...cs.map((c) => decay(x.t, c, 0.12) * Math.sin((x.t - c) * 50)));
  return pan(zoom(HS.stairs(x.t, { creak: cr, grandpa: { down: dn, knee: 0.5 + 0.5 * kn } }), lerp(1, 1.07, k)), 0, 6 * jolt);
}, CAP_TOP);
// 10 CALM 2: Kenta awake on the futon, the lantern flickers, moonlight; no voice
export const CALM2 = () => LN("L10").at - 2.8;
shot("10", "L09", () => CALM2(), NIGHT, (u, x) => {
  const k = clamp(u / x.dur), fl = 0.88 + 0.07 * Math.sin(x.t * 9.1) + 0.05 * Math.sin(x.t * 23.7 + 1);
  return zoom(HS.room(x.t, { cam: "futon", night: 1, lamp: fl, tap: 0, kenta: { breath: 0, eyes: 1, worry: 0.6, look: 0.4, blink: tri(u, 1.6, 0.08) } }), lerp(1, 1.06, k));
}, CAP_FACE, true);
// 11 L10: three taps, the charms swing after each, Kenta glances up on the first and then listens
export const TAP_T = () => WD("L10", "tapped");
shot("11", "L10", () => LN("L10").at - 0.12, NIGHT, (u, x) => {
  const k = clamp(u / x.dur), t0 = TAP_T(), taps = [t0, t0 + 0.55, t0 + 1.1], tap = x.t < t0 ? 0 : Math.max(0.2 * decay(x.t, t0, 1.2), ...taps.map((c) => (x.t >= c && x.t < c + 0.5 ? 1 - (x.t - c) / 0.5 : 0) * 0.9));
  const gl = ramp(x.t, t0, t0 + 0.25);
  return zoom(HS.room(x.t, { cam: "window", night: 1, tap, kenta: { breath: 0, eyes: 1, worry: 0.8, look: lerp(0.4, 0.9, gl), lookY: lerp(0, 0.5, gl), lookUp: 0.3 * gl } }), lerp(1, 1.1, ease(k)));
}, CAP_TOP);
// 12 L11: the paper door; a flicker of the hall light on "voice", then her bent shadow arrives on "right outside the door" (same bend + lean as shot 13)
const SB = { bend: 0.45, lean: 0.12 };
shot("12", "L11", () => LN("L11").at - 0.12, NIGHT, (u, x) => {
  const k = clamp(u / x.dur), fl = ramp(x.t, WD("L11", "voice") - 0.1, WD("L11", "voice") + 0.5) * 0.16 * (0.7 + 0.3 * Math.sin(x.t * 17)), sh = Math.min(1, fl + ramp(x.t, WD("L11", "right") - 0.1, WD("L11", "right") + 1.6) * 0.86);
  return zoom(HS.room(x.t, { cam: "door", night: 1, shadow: sh, bend: SB.bend, lean: SB.lean, lamp: 0.5, kenta: null }), lerp(1, 1.12, ease(k)));
}, CAP_TOP);
// 13 L12: the fake voice; the stoop is already there under the lintel (the viewer sees it before Kenta does)
shot("13", "L12", () => LN("L12").at - 0.12, NIGHT, (u, x) => { const k = clamp(u / x.dur); const r = HS.shojiShadow(x.t, { bend: lerp(SB.bend, 0.5, k), lean: lerp(SB.lean, 0.2, k), push: lerp(0, 0.28, ease(k)), gap: 0 }); return keepAt(r, r.head, 170); }, [560, 640, 720]);
// 14 L13: Kenta lit from the door, almost stands (weight forward), freezes, listens for the knee; her shadow slides over his face
shot("14", "L13", () => LN("L13").at - 0.12, NIGHT, (u, x) => {
  const k = clamp(u / x.dur), up = ramp(x.t, WD("L13", "almost") - 0.1, WE("L13", "stood") + 0.1), fz = ramp(x.t, WD("L13", "no") - 0.1, WD("L13", "no") + 0.6);
  return zoom(HS.kentaClose(x.t, { breath: 0.2 + 0.3 * up + 0.3 * fz, tear: 0.3, eyes: 1, look: lerp(0.6, 0.9, fz), shadow: lerp(0.1, 0.5, ease(k)), push: lerp(0, 0.45, ease(k)) }), 1 + 0.07 * up - 0.03 * fz, 540, 1100);
}, CAP_FACE);
// 15 L14 THE MOMENT: all sound cut from "bend"; the shadow ducks from the planted feet up, then Kenta holds his breath (hand over his mouth)
export const BEND_T = () => WD("L14", "bend");
export const FIT_T = () => WD("L14", "fit") - 0.15;
shot("15", "L14", () => LN("L14").at - 0.12, NIGHT, (u, x) => {
  const k = clamp(u / x.dur), b = ramp(x.t, BEND_T() - 0.6, BEND_T() + 0.4);
  const r = HS.shojiShadow(x.t, { bend: lerp(0.5, 1, b), lean: lerp(0.2, 0.5, b), push: lerp(0.28, 0.75, ease(k)), gap: 0 }); return keepAt(r, r.head, 170);
}, [640, 720, 800, 880]);
shot("15b", "L14", () => FIT_T(), NIGHT, (u, x) => { const k = clamp(u / x.dur); return HS.kentaClose(x.t, { breath: 1, tear: 0.7, eyes: 1, hand: ease(clamp((u - 0.35) / 0.6)), shadow: 0.55, push: lerp(0.5, 1, k) }); }, CAP_FACE);
// 16 L15: the bowl tips, the salt falls and builds a trail on the room side; her toes slide under the door; the black spreads from where they touch
export const POUR_T = () => WD("L15", "poured");
shot("16", "L15", () => LN("L15").at - 0.12, NIGHT, (u, x) => {
  const k = clamp(u / x.dur), pe = Math.max(POUR_T() + 0.6, WE("L15", "door") + 0.2), pr = ramp(x.t, POUR_T(), pe), wt = WD("L15", "watched");
  const tip = x.t < pe ? 0.8 * ramp(x.t, POUR_T() - 0.5, POUR_T() + 0.1) : 0.8 * (1 - ramp(x.t, pe, pe + 0.5)), ex = ramp(x.t, pe + 0.1, pe + 0.8);
  const toes = ramp(x.t, wt - 0.2, wt + 0.5), bk = ramp(x.t, wt + 0.45, Math.max(wt + 1.3, WE("L15", "black") - 0.1));
  return HS.saltLine(x.t, { pour: pr, tip, exit: ex, toes, feet: toes, black: bk, push: lerp(0, 0.9, k) });
}, CAP_TOP);
// 17 L16 CALM 3: dawn; the hold before the line; then the real Grandpa slides the door; Kenta turns to him and relaxes
export const DAWN_T = () => LN("L15").end + 0.4;
shot("17", "L16", () => DAWN_T(), DAY, (u, x) => {
  const k = clamp(u / x.dur), op = ramp(x.t, WD("L16", "real") - 0.2, WD("L16", "real") + 0.9), tn = ramp(x.t, WD("L16", "real") + 0.3, WD("L16", "real") + 1.3);
  return zoom(HS.room(x.t, { cam: "wide", night: 0.15, dawn: 1, lamp: 0, black: [1, 1, 1, 1], open: op, grandpa: { mood: "pale", talk: 0 }, kenta: { breath: 0, worry: lerp(1, 0.25, tn), eyes: 1, fx: lerp(0.25, -0.5, tn), look: lerp(0, -0.8, tn) } }), lerp(1, 1.08, ease(k)));
}, CAP_TOP, true);
shot("17b", "L16", () => WD("L16", "every") - 0.1, DAY, (u, x) => { const k = clamp(u / x.dur); return zoom(HS.room(x.t, { cam: "bowl", black: [1, 1, 1, 1] }), lerp(1, 1.08, k)); }, CAP_TOP);
// 18 L17: the van; the engine starts under the line: the cabin and the charm shudder as it catches
shot("18", "L17", () => LN("L17").at - 0.12, DAY, (u, x) => {
  const k = clamp(u / x.dur), e = LINE.L17.end - 0.1, sh = decay(x.t, e, 0.5) * (x.t >= e ? 1 : 0);
  return pan(zoom(HS.van(x.t, { cam: "wide" }), lerp(1, 1.1, ease(k))), 3 * sh * Math.sin(x.t * 47), 4 * sh * Math.sin(x.t * 61 + 1));
}, CAP_TOP);
// 19 L18: the uncles packed around him
shot("19", "L18", () => LN("L18").at - 0.12, DAY, (u, x) => { const k = clamp(u / x.dur); return HS.van(x.t, { cam: { x: 558, y: lerp(1150, 1120, k), z: lerp(1.3, 1.44, ease(k)) } }); }, CAP_TOP);
// 20 L19: the window; at "something" she slides in from behind the pillar already at the van's speed (a walking stride), the long hand on the glass; the exterior scroll runs on t only
const WZ = (t, s20) => lerp(1, 1.18, ease(clamp((t - s20) / 14)));   // ONE continuous push across shots 20 and 21 (FIX 48)
let S20 = 0;
shot("20", "L19", () => LN("L19").at - 0.12, DAY, (u, x) => { S20 = x.s.at; const en = ramp(x.t, WD("L19", "something") - 0.15, WD("L19", "something") + 0.45); return zoom(HS.van(x.t, { cam: "window", her: en > 0 ? 1 : 0, enter: en, stride: 1, press: 0 }), WZ(x.t, x.s.at), 540, 960); }, [800, 840, 760], false, 270, 9);
// 21 L20: the wrist comes to the pane, the palm and fingertips flatten (the score is killed 0.5 s before the line)
shot("21", "L20", () => LN("L20").at - 0.12, DAY, (u, x) => { const p = ramp(x.t, LN("L20").at + 0.1, LN("L20").at + 1.5); return zoom(HS.van(x.t, { cam: "window", her: 1, enter: 1, stride: 1 - 0.7 * p, press: p }), WZ(x.t, SHOTS.find((q) => q.id === "20").at), 540, 960); }, [800, 840, 760], false, 270, 9);
// 22 L21: Grandpa's real hand on Kenta's; Kenta keeps his eyes shut
shot("22", "L21", () => LN("L21").at - 0.12, DAY, (u, x) => { const k = clamp(u / x.dur); return zoom(HS.van(x.t, { cam: "hands", squeeze: 0.7 * ramp(x.t, WD("L21", "so") - 0.6, WD("L21", "so") + 0.2) }), lerp(1, 1.12, ease(k))); }, CAP_TOP);
shot("22b", "L21", () => WD("L21", "so") - 0.1, DAY, (u, x) => { const k = clamp(u / x.dur); return HS.van(x.t, { cam: { x: 565, y: lerp(1190, 1175, k), z: lerp(1.4, 1.5, ease(k)) } }); }, CAP_TOP);
// 23 L22: the van nose enters on "passed", drives past the Jizo and clears it on the sound-stop beat
export const STATUE_T = () => WD("L22", "stopped") - 0.15;
shot("23", "L22", () => LN("L22").at - 0.12, DAY, (u, x) => { const a = WD("L22", "passed") - 0.1, rate = (0.56 - 0.19) / Math.max(0.5, STATUE_T() - a); return HS.jizo(x.t, { pass: clamp(0.19 + (x.t - a) * rate, 0, 0.9) }); }, CAP_TOP);
// 24 L23: dusk, a tiny white figure at the far edge of the fields, still
shot("24", "L23", () => LN("L23").at - 0.12, DAY, (u, x) => {
  const k = clamp(u / x.dur), r = HS.paddies(x.t, { her: 1, cam: { x: lerp(760, 890, ease(k)), y: lerp(980, 1060, ease(k)), z: lerp(1.2, 1.8, ease(k)) } });
  return { svg: r.svg + `<rect x="-10" y="-10" width="1100" height="1940" fill="#e8955a" opacity="0.42" style="mix-blend-mode:multiply"/><rect x="-10" y="-10" width="1100" height="1940" fill="#ff9a4a" opacity="0.16" style="mix-blend-mode:screen"/>`, faces: r.faces };
}, CAP_TOP);
// 25 L24: YOUR door; the tall shadow stoops under the frame while the camera pushes in; the hard cut 0.3 s after the last "po"
shot("25", "L24", () => LN("L24").at - 0.12, NIGHT, (u, x) => { const k = clamp(u / x.dur); return HS.homeDoor(x.t, { bend: lerp(0.45, 1, ramp(x.t, LN("L24").at, LINE.L24.end + 0.3)), lean: lerp(0.2, 0.65, ease(k)), push: lerp(0, 1, k) }); }, CAP_TOP);

// ---------------------------------------------------------------- timeline
for (const s of SHOTS) { const ln = LINE[s.line]; s.at = Math.max(0, s.off()); if (!s.hold && s.at < ln.at - 0.12) s.at = ln.at - 0.12; }
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; });
for (const s of SHOTS) if (s.end - s.at < 0.2) throw new Error("shot too short " + s.id + " " + s.at.toFixed(2) + "-" + s.end.toFixed(2));
export const TIMELINE = SHOTS;
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3);
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };
const shotAt = (time) => { let s = SHOTS[0]; for (const q of SHOTS) if (time >= q.at) s = q; return s; };
// every phrase lives in ONE shot: a caption ends at its shot's cut and the next shot starts a fresh phrase (FIX 59-64)
for (const ln of Object.values(LINE)) {
  const out = [];
  for (const ph of phrases(ln.words, ln.text, capText(ln))) {
    let cur = null;
    for (const w of ph.ws) { const sid = shotAt(ln.at + w[1] + 0.02).id; if (!cur || cur.shot !== sid) { cur = { ws: [], at: w[1], shot: sid }; out.push(cur); } cur.ws.push(w); }
  }
  ln.phrases = out;
}

// ---------------------------------------------------------------- captions: upper third at the captions.mjs defaults, moved only when a face (or a keep-clear circle) sits there
const CAP_DEF = [560, 480, 400, 330, 260];
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
function capBox(ph, y, cx = 540, wrapAt = OPT.wrapAt) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length;
  let k = ws.length;
  if (len(ws) > wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const rows = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...rows.map(len)), fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = rows.length * fs * 1.08 + 12;
  return { x0: cx - w / 2, x1: cx + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
const hit = (b, f) => { const dx = Math.max(b.x0 - f.x, 0, f.x - b.x1), dy = Math.max(b.y0 - f.y, 0, f.y - b.y1); return dx * dx + dy * dy < (f.r + 14) ** 2; };
const facesAt = (t) => { const r = render(t); return [...r.faces, ...r.keep]; };
const CAPCACHE = new Map();
function capY(ln, pi, ph, time) {
  const s = shotAt(time), key = ln.id + ":" + pi + ":" + s.id;
  if (CAPCACHE.has(key)) return CAPCACHE.get(key);
  const t0 = Math.max(s.at, ln.at + ph.at), t1 = Math.min(s.end, pi + 1 < ln.phrases.length ? ln.at + ln.phrases[pi + 1].at : ln.end + 0.3);
  const ts = []; for (let t = t0 + 0.02; t < t1; t += 0.3) ts.push(t); ts.push(Math.max(t0, t1 - 0.03));
  const fs = ts.map((t) => facesAt(Math.min(t, DUR - 0.01))).flat();
  let best = null, bs = 1e9;
  for (const y of [...(s.capPref || []), ...CAP_DEF]) { const b = capBox(ph, y, s.capX, s.capWrap); const bad = fs.filter((f) => hit(b, f)).length; if (!bad) { best = y; break; } if (bad < bs) { bs = bad; best = y; } }
  CAPCACHE.set(key, best); return best;
}
const phraseAt = (ln, u) => { let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i; return pi; };
// a caption never survives into a shot that began after its line ended, nor past the cut of the shot its phrase was spoken in
const capVisible = (ln, time, pi) => { const s = shotAt(time); return !(s.at >= ln.end - 1e-6 && time >= s.at) && ln.phrases[pi].shot === s.id; };
function captions(t) {
  const ln = lineAtTime(t); if (!ln) return "";
  const u = t - ln.at, pi = phraseAt(ln, u); if (pi < 0 || !capVisible(ln, t, pi)) return "";
  return captionSvg([ln.phrases[pi]], u, { ...OPT, x: shotAt(t).capX, wrapAt: shotAt(t).capWrap, y: capY(ln, pi, ln.phrases[pi], t) });
}
export const SUBS = { on: true };
function render(time) {
  L.resetIds(); HS.resetIds();
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6), ln = lineAtTime(t) || LINE[s.line];
  const r = s.fn(t - s.at, { ln, lu: t - ln.at, t, s, dur: s.end - s.at });
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${HS.defs()}${r.svg}${HS.vignette(s.vig)}${HS.grade()}`, faces: r.faces || [], keep: r.keep || [], shot: s.id };
}
export function parts(time) { const r = render(time); return { pic: r.svg, cap: captions(time), shot: r.shot, faces: r.faces }; }
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));
export function probe(time) {
  const p = parts(time), ln = lineAtTime(time);
  let caption = null, captionLine = null;
  if (SUBS.on && ln && p.cap) {
    const pi = phraseAt(ln, time - ln.at);
    if (pi >= 0) { const b = capBox(ln.phrases[pi], capY(ln, pi, ln.phrases[pi], time), shotAt(time).capX, shotAt(time).capWrap); caption = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }; captionLine = ln.id; }
  }
  return { shot: p.shot, faces: p.faces.map((f, i) => ({ id: "f" + i, x: f.x, y: f.y, r: f.r })), props: [], caption, captionLine };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

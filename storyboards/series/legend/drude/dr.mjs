// Legend: The Drude, code-drawn ROUGH DRAFT 1 (shot list: SHOTS.md, lines: lines.json, music: SOL-MUSIC.md).
//   node storyboards/series/legend/drude/dr-render.mjs <out-subs.mp4> <out-nosubs.mp4> [--from s --to s]
// Voice-led like sandman/sm.mjs: each line starts when the previous line's last sound has ended (+ a gap); no voice is cut.
// DR_DEV=1: stand-in timing for takes that are not written yet (per line). No banner, no lettering except the subtitles.
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as DR from "../../../../tools/svg2d/lib/legend-drude.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { lerp, clamp, tr, ease, n } = L;

export const W = 1080, H = 1920, FPS = 30;
const VO = "out/legend-drude/vo", SPEC = JSON.parse(readFileSync("storyboards/series/legend/drude/lines.json", "utf8"));
const KEY = /drude|paralysis|star|keyhole|weight|knocked|honey/i;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
export const DEV = process.env.DR_DEV === "1";
// long lines are split into phrases of at most ~36 characters so the subtitle stays at 74 px (two rows of <= 19)
const capText = (ln) => { if (SPEC.captions?.[ln.id]) return SPEC.captions[ln.id]; const ws = ln.text.split(/\s+/), tot = ln.text.length, k = Math.ceil(tot / 36); if (k < 2) return ln.text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) { out.push([]); } out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
export const LINE = Object.fromEntries(SPEC.lines.map(([id, who, text]) => [id, { id, who, text }]));
export const FAKE = [];
for (const ln of Object.values(LINE)) {
  ln.cuts = [];
  if (!existsSync(`${VO}/${ln.id}.words.json`) || !existsSync(`${VO}/${ln.id}.wav`)) {
    if (!DEV) throw new Error("missing voice " + ln.id);
    FAKE.push(ln.id);
    const ws = ln.text.split(/\s+/), tt = ws.map((w, i) => [w, i * 0.4, i * 0.4 + 0.35]);
    ln.dur = ws.length * 0.4; ln.env = new Array(Math.ceil(ln.dur * FPS)).fill(0.4); ln.words = tt; ln.phrases = phrases(ln.words, ln.text, capText(ln)); ln.len = ln.dur; ln.shift = (t) => t; continue;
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
// breath after the previous line's last sound: 0.15-0.35 in a scene, 0.4-0.6 on a scene change. Named by SHOTS.md: L20 holds the
// blink (shot 25), L21 0.6, L22 holds the three knocks (placed after "knocked", see KNOCK), L25 0.5.
const GAP = { L02: 0.3, L03: 0.3, L04: 0.45, L05: 0.25, L06: 0.25, L07: 0.45, L08: 0.4, L09: 0.5, L10: 0.25, L11: 0.25, L12: 0.5, L13: 0.45, L14: 0.3, L15: 0.3, L16: 0.5, L17: 0.25, L18: 0.3, L19: 0.4, L20: 1.1, L21: 0.6, L22: 1.7, L23: 0.3, L24: 0.6, L25: 0.5 };
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.end + GAP[id] : 0; ln.end = ln.at + ln.len; prev = ln; } }
for (let i = 1; i < ORDER.length; i++) if (LINE[ORDER[i]].at < LINE[ORDER[i - 1]].end) throw new Error("voices overlap at " + ORDER[i]);
export const DUR = +(LINE.L25.at + LINE.L25.len + 0.3).toFixed(2);   // hard end: the last word + 0.3 s
export const TL_LINES = ORDER.map((id) => LINE[id]);

const LN = (id) => LINE[id], WD = (id, w, k = 0) => LINE[id].at + wordAt(LINE[id], w, k), WE = (id, w, k = 0) => LINE[id].at + wordEnd(LINE[id], w, k);
export const WDt = WD, WEt = WE;
const talkAt = (ln, lu) => clamp(ln.env[Math.round(lu * FPS)] ?? 0);
// timed events shared with the mix
export const KNOCK3 = () => { const t0 = LINE.L21.end + 0.3; return [t0, t0 + 0.55, t0 + 1.1]; };   // three knocks in the gap after "knocked"
export const KNOCK1 = () => WE("L25", "knocked") + 0.05;
const pulse = (t, t0, d = 0.18) => (t >= t0 && t < t0 + d ? 1 : 0);
const tri = (t, c, h) => clamp(1 - Math.abs(t - c) / h);

// ---------------------------------------------------------------- the shots
const SHOTS = [];
const shot = (id, line, off, vig, fn, capPref) => SHOTS.push({ id, line, off, vig, fn, capPref });
const NIGHT = 0.85, DAY = 0.4;
const bgBlur = `<rect width="${W}" height="${H}" fill="#e8d4b4"/><g filter="url(#dblur)" opacity="0.7"><ellipse cx="200" cy="500" rx="260" ry="320" fill="#f2e4c8"/><ellipse cx="900" cy="1300" rx="300" ry="360" fill="#d8bc90"/><ellipse cx="880" cy="300" rx="200" ry="240" fill="#efdcb8"/></g>`;
// a cold breath drifting in from above her cheek (screen blend, soft)
const puff = (t, t0) => { const u = clamp((t - t0) / 1.3); if (u <= 0 || u >= 1) return ""; const a = Math.sin(u * Math.PI); return `<g style="mix-blend-mode:screen" filter="url(#dblur)">${[0, 1, 2].map((i) => `<ellipse cx="${n(lerp(900, 640, u) + i * 40)}" cy="${n(lerp(330, 800, u) + i * 30)}" rx="${n(90 + i * 40 + u * 60)}" ry="${n(40 + i * 16)}" fill="#c8d8ff" opacity="${(a * (0.22 - i * 0.05)).toFixed(3)}"/>`).join("")}</g>`; };
const CAP_FACE = [300, 230, 380], CAP_CHEST = [400, 330, 260], CAP_DEF = [560, 480, 400, 330, 260];

// 1 L01 FRAME 0
shot("1", "L01", () => 0, NIGHT, (u, x) => { const k = clamp(u / x.dur); return DR.chest(x.t, { push: lerp(0, 0.45, ease(k)), strand: clamp((x.t - 0.4) / 1.0), flex: 0.375 + 0.075 * Math.sin(Math.PI * 2 * 0.6 * x.t), eyes: 1, tear: lerp(0.2, 0.6, k) }); }, CAP_CHEST);
// 2 L02 "In Bavaria ... Drude"
shot("2", "L02", () => LN("L02").at - 0.12, NIGHT, (u, x) => { const k = clamp(u / x.dur), b = tri(x.t, WD("L02", "drude") + 0.125, 0.125); return DR.eyesAbove(x.t, { near: lerp(0.3, 0.55, k), push: lerp(0, 0.3, k), blink: b }); }, [250, 320, 180]);
// 3 L02 "By day..." the neighbour from the nose down: honey cake, dirndl, the smile and the mole; her eyes stay in shadow (never her eyes before the gate)
shot("3", "L02", () => WD("L02", "by") - 0.05, DAY, (u, x) => {
  const k = clamp(u / x.dur), sm = 1, mv = ease(clamp((x.t - WD("L02", "know")) / 0.3)), kk = lerp(15, 16.5, ease(k)), hy = lerp(330, 300, ease(k));
  const bo = { cake: 1, t: x.t, steam: 0.8, tilt: lerp(0, 3, ease(k)) }, b = DR.brandl(540, hy + 142 * kk, kk, { ...bo, smile: sm }), b2 = mv > 0 ? DR.brandl(540, hy + 142 * kk, kk, { ...bo, smile: 0.4 }).svg : "";
  // the shade of the porch roof falls across her face just above the nose (soft diagonal edge); at "know" two pale glints show in it
  const ey = hy + 0.8 * 1.14 * kk, edge = hy + 5.2 * kk, gl = ease(clamp((x.t - WD("L02", "know")) / 0.4));
  const shade = `<g filter="url(#dblur)"><path d="M-40,-40 L1120,-40 L1120,${n(edge - 70)} L-40,${n(edge + 40)} Z" fill="#1a1420" opacity="0.985"/></g>`;
  const glints = [-1, 1].map((g) => `<circle cx="${n(540 + g * 4.4 * 1.14 * kk + 6)}" cy="${n(ey)}" r="${n(kk * 0.42)}" fill="#e8e4d2" opacity="${(gl * 0.85).toFixed(3)}"/>`).join("");
  return { svg: bgBlur + b.svg + (mv > 0 ? `<g opacity="${mv.toFixed(3)}">${b2}</g>` : "") + shade + glints, faces: [{ x: 540, y: hy + 200, r: 170 }] };
}, [1500, 1580, 1660]);
// 4 L03
shot("4", "L03", () => LN("L03").at - 0.12, NIGHT, (u, x) => DR.face(x.t, { eyes: 1, lookY: -1, tremble: 0.7, breath: 0.6 + 2.2 * tri(u, 2.4, 0.6), push: lerp(0, 0.5, clamp(u / x.dur)) }), CAP_FACE);
// 5 L04 day farmhouse
shot("5", "L04", () => LN("L04").at - 0.12, DAY, (u, x) => { const k = ease(clamp(u / x.dur)); return DR.farmhouse(x.t, { cam: { x: 540, y: lerp(1100, 1000, k), z: lerp(1.18, 1.0, k) }, anni: { pillow: 1, mouth: "smile", look: 0.4, lookY: -0.8, x: 330, y: 1840, k: 6.6, breathe: x.t * 0.25 }, oma: { dir: 1, smile: 1, wave: tr([[0, 0], [0.5, 1], [x.dur - 0.6, 1], [x.dur, 0.6]], u) } }); });
// 6 L05 day bedroom, push to the door
shot("6", "L05", () => LN("L05").at - 0.12, DAY, (u, x) => { const k = ease(clamp(u / x.dur)); return DR.bedroom(x.t, { night: 0, boxes: 1, cam: { x: lerp(1000, 1510, k), y: lerp(1060, 900, k), z: lerp(0.82, 1.15, k) } }); });
// 7 L05 "strange star"
shot("7", "L05", () => WD("L05", "strange") - 0.05, DAY, (u, x) => DR.door(x.t, { night: 0, paint: 0, star: 1, look: 0, cam: { x: 540, y: 620, z: lerp(1.05, 1.2, ease(clamp(u / x.dur))) } }), [260, 190]);
// 8 L06 she paints it over
shot("8", "L06", () => LN("L06").at - 0.12, DAY, (u, x) => DR.door(x.t, { night: 0, paint: clamp((x.t - WD("L06", "so")) / Math.max(0.5, LN("L06").end - WD("L06", "so"))), brush: 1, cam: { x: 540, y: 640, z: 1.0 } }), [260, 190]);
// 9 L07 gate
shot("9", "L07", () => LN("L07").at - 0.12, DAY, (u, x) => { const k = ease(clamp(u / x.dur)); return DR.gate(x.t, { brandl: { smile: 1, cake: 1, breathe: x.t * 0.25, steam: 0.8 }, anni: { mouth: "smile", look: -0.6 }, cam: { x: 540, y: lerp(1000, 1080, k), z: lerp(1.0, 1.12, k) } }); });
// 10 L08 close Brandl
shot("10", "L08", () => LN("L08").at - 0.05, DAY, (u, x) => { const k = clamp(u / x.dur), ss = ease(clamp((x.t - WD("L08", "sleep")) / 0.5)); return DR.gate(x.t, { brandl: { smile: 1, cake: lerp(0.85, 1, ss), tilt: 4 * ss, breathe: x.t * 0.25, talk: x.ln.who === "B" ? talkAt(x.ln, x.lu) : 0 }, cam: { x: 540, y: 820, z: lerp(2.2, 2.35, k) } }); });
// 11 L09 night door, the click
shot("11", "L09", () => LN("L09").at - 0.05, NIGHT, (u, x) => { const tc = WD("L09", "clicked"), ts = WD("L09", "keyhole"); return DR.door(x.t, { night: 1, paint: 1, smoke: clamp((x.t - ts) / Math.max(0.5, x.s.end - ts)) * 0.8, click: pulse(x.t, tc, 0.2), cam: { x: 760, y: 1150, z: 1.25 } }); });
// 12 L10 half asleep, eyes open at "Not hers"
shot("12", "L10", () => LN("L10").at - 0.05, NIGHT, (u, x) => { const tn = WD("L10", "not"), r = DR.face(x.t, { eyes: lerp(0.15, 1, ease(clamp((x.t - tn) / 0.15))), shadow: lerp(0, 0.8, clamp((x.t - LN("L10").at) / LN("L10").len)), breath: 0, look: 0.9, lookY: -0.25 }); return { ...r, svg: r.svg + puff(x.t, WD("L10", "breath") - 0.1) }; }, CAP_FACE);
// 13 L11 "Then the weight."
shot("13", "L11", () => LN("L11").at - 0.05, NIGHT, (u, x) => { const k = clamp(u / x.dur); return DR.chest(x.t, { push: 0.2, strand: 1, sink: ease(clamp(u / Math.max(0.5, x.dur))), hands: clamp(u / 0.6), hair: 0.8, flex: lerp(0.3, 0.6, k) }); }, CAP_CHEST);
// 14 L11 "She couldn't move..."
shot("14", "L11", () => WD("L11", "she") - 0.05, NIGHT, (u, x) => { const k = clamp(u / x.dur); return DR.face(x.t, { eyes: 1, tremble: 1, tear: k, hairOn: 0.85, push: lerp(0, 0.4, k) }); }, CAP_FACE);
// 15 L12 breakfast
shot("15", "L12", () => LN("L12").at - 0.12, DAY, (u, x) => { const k = ease(clamp(u / x.dur)); return DR.kitchen(x.t, { oma: { cup: 1, stern: 0.5, look: 0.9 * ease(clamp((u - x.dur + 0.7) / 0.4)) }, anni: { worry: 1, mouth: "worry", look: -0.3, lookY: 0.6 }, steam: 1, cam: { x: 540, y: lerp(1150, 1200, k), z: lerp(0.95, 1.05, k) } }); });
// 16 L12 "Grandma just looked at the door."
shot("16", "L12", () => WD("L12", "grandma") - 0.05, DAY, (u, x) => DR.door(x.t, { night: 0, paint: 1, look: clamp(u / Math.max(0.5, x.dur - 0.2)), cam: { x: 540, y: 640, z: 1.05 } }));
// 17 L13 close Grandma
shot("17", "L13", () => LN("L13").at - 0.12, DAY, (u, x) => DR.kitchen(x.t, { oma: { cup: 1, stern: 0.8, look: 0.5, talk: x.ln.who === "G" && talkAt(x.ln, x.lu) > 0.12 ? talkAt(x.ln, x.lu) : 0 }, cam: { x: 300, y: 940, z: lerp(2.3, 2.45, clamp(u / x.dur)) } }));
// 18 L14 two-shot, the reach
shot("18", "L14", () => LN("L14").at - 0.12, DAY, (u, x) => { const k = clamp(u / x.dur); return DR.kitchen(x.t, { oma: { reach: ease(k), talk: x.ln.who === "G" ? talkAt(x.ln, x.lu) : 0, stern: 0.6 }, anni: { worry: 1, mouth: "worry", look: -0.5 }, cam: { x: 560, y: 1050, z: lerp(1.35, 1.45, k) } }); });
// 19 L15 the front door, empty
// 18b L14 "Say you'll lend her something." insert: Grandma's hand settles over Anni's on the cloth
shot("18b", "L14", () => WD("L14", "say") - 0.05, DAY, (u, x) => DR.handsInsert(x.t, { cover: clamp(u / 1.0) }), [1600, 1680]);
shot("19", "L15", () => LN("L15").at - 0.12, DAY, (u, x) => DR.frontDoor(x.t, { knock: 0, open: 0, cam: { x: 540, y: 1100, z: lerp(1.0, 1.12, clamp(u / x.dur)) } }));
// 20 L16 second night
shot("20", "L16", () => LN("L16").at - 0.12, NIGHT, (u, x) => { const k = clamp(u / x.dur); return DR.chest(x.t, { push: lerp(0.3, 0.5, k), strand: 0.6, sink: 1, hands: 1, hair: 1, eyes: 0, shut: 1, tear: 0, flex: 0.375 + 0.075 * Math.sin(Math.PI * 2 * 0.6 * x.t) }); }, CAP_CHEST);
// 21 L16 "And this time, Anni opened her eyes."
shot("21", "L16", () => WD("L16", "and") - 0.05, NIGHT, (u, x) => DR.face(x.t, { eyes: ease(clamp((x.t - WD("L16", "opened")) / 0.12)), shadow: 0.6, hairOn: 0.6, look: 0, lookY: -1, push: lerp(0, 0.3, clamp(u / x.dur)) }), CAP_FACE);
// 22 L17
shot("22", "L17", () => LN("L17").at - 0.12, NIGHT, (u, x) => { const k = clamp(u / x.dur); return DR.eyesAbove(x.t, { near: lerp(0.6, 0.95, k), push: lerp(0.2, 0.5, k) }); }, [250, 320, 180]);
// 23 L18 hair on her face, tight on the lips
shot("23", "L18", () => WD("L17", "face") - 0.05, NIGHT, (u, x) => DR.face(x.t, { eyes: 1, hairOn: 0.9, tremble: 1, push: lerp(0.6, 0.8, clamp(u / x.dur)) }), CAP_FACE);
// 24 L19 Anni's whisper
shot("24", "L19", () => LN("L19").at - 0.05, NIGHT, (u, x) => DR.face(x.t, { eyes: 1, whisper: x.ln.who === "A" ? clamp(talkAt(x.ln, x.lu) * 2.5) : 0, hairOn: 0.9, breath: 0.8, push: 0.8 }), CAP_FACE);
// 25 after L19: one slow blink
shot("25", "L20", () => LN("L19").end + 0.1, NIGHT, (u, x) => DR.eyesAbove(x.t, { near: 0.95, push: 0.5, blink: tri(u, 0.5, 0.175) }));
// 26 L20 "The weight was gone."
shot("26", "L20", () => LN("L20").at - 0.05, NIGHT, (u, x) => DR.chest(x.t, { hands: 1 - ease(clamp(u / 0.5)), sink: 1 - ease(clamp(u / 1.0)), hair: 1 - ease(clamp(u / 0.8)), strand: 0, eyes: 1, tear: 0, push: 0.2 }), CAP_CHEST);
// 27 L21 morning, three knocks after "knocked"
shot("27", "L21", () => LN("L21").at - 0.05, DAY, (u, x) => { const kn = Math.max(...KNOCK3().map((q) => pulse(x.t, q))); return DR.frontDoor(x.t, { knock: kn, cam: { x: 540, y: 1000, z: lerp(1.0, 1.08, clamp(u / x.dur)) } }); });
// 28 L22 the door opens on her
shot("28", "L22", () => LN("L22").at - 0.05, DAY, (u, x) => { const k = ease(clamp(u / x.dur)); return DR.frontDoor(x.t, { open: ease(clamp((x.t - LN("L22").at) / 0.8)), brandl: { cake: 1, hair: "loose", pale: 0.7, stare: 1, smile: 0.2 }, cam: { x: 540, y: 1000, z: lerp(1.08, 1.25, k) } }); });
// 29 L23 close Brandl
shot("29", "L23", () => LN("L23").at - 0.05, DAY, (u, x) => DR.frontDoor(x.t, { open: 1, brandl: { hair: "loose", pale: 0.8, stare: 1, cake: 1, tilt: -4, talk: x.ln.who === "B" ? Math.max(talkAt(x.ln, x.lu), x.t < LN("L23").end ? 0.3 : 0) : 0 }, cam: { x: 540, y: 820, z: lerp(2.6, 2.8, clamp(u / x.dur)) } }));
// 30 L24 today, ceiling
shot("30", "L24", () => LN("L24").at - 0.12, NIGHT, (u, x) => DR.modern(x.t, { view: "ceiling", dawn: 0.15, push: lerp(0, 0.5, clamp(u / x.dur)) }));
// 31 L25 today, door
shot("31", "L25", () => LN("L25").at - 0.12, DAY, (u, x) => DR.modern(x.t, { view: "door", dawn: 0.75, knock: pulse(x.t, KNOCK1()), feet: 1, push: lerp(0, 0.4, clamp(u / x.dur)) }));

// ---------------------------------------------------------------- timeline
for (const s of SHOTS) { const ln = LINE[s.line]; s.at = Math.max(0, Math.min(s.off(), 1e9)); if (s.id !== "25" && s.at < ln.at - 0.12) s.at = ln.at - 0.12; }
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; });
for (const s of SHOTS) if (s.end - s.at < 0.2) throw new Error("shot too short " + s.id + " " + s.at.toFixed(2) + "-" + s.end.toFixed(2));
export const TIMELINE = SHOTS;
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3);
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };
const shotAt = (time) => { let s = SHOTS[0]; for (const q of SHOTS) if (time >= q.at) s = q; return s; };

// ---------------------------------------------------------------- captions: upper third at the captions.mjs defaults, moved only when a face sits there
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
const facesAt = (t) => render(t).faces;
const CAPCACHE = new Map();
function capY(ln, pi, ph, time) {
  const s = shotAt(time), key = ln.id + ":" + pi + ":" + s.id;
  if (CAPCACHE.has(key)) return CAPCACHE.get(key);
  const t0 = Math.max(s.at, ln.at + ph.at), t1 = Math.min(s.end, pi + 1 < ln.phrases.length ? ln.at + ln.phrases[pi + 1].at : ln.end + 0.3);
  const ts = []; for (let t = t0 + 0.02; t < t1; t += 0.3) ts.push(t); ts.push(Math.max(t0, t1 - 0.03));
  const fs = ts.map((t) => facesAt(Math.min(t, DUR - 0.01))).flat();
  let best = null, bs = 1e9;
  for (const y of s.capPref || CAP_DEF) { const b = capBox(ph, y); const bad = fs.filter((f) => hit(b, f)).length; if (!bad) { best = y; break; } if (bad < bs) { bs = bad; best = y; } }
  CAPCACHE.set(key, best); return best;
}
const phraseAt = (ln, u) => { let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i; return pi; };
// a caption never survives into a shot that began after its line ended
const capVisible = (ln, time) => { const s = shotAt(time); return !(s.at >= ln.end - 1e-6 && time >= s.at); };
function captions(t) {
  const ln = lineAtTime(t); if (!ln || !capVisible(ln, t)) return "";
  const u = t - ln.at, pi = phraseAt(ln, u); if (pi < 0) return "";
  return captionSvg(ln.phrases, u, { ...OPT, y: capY(ln, pi, ln.phrases[pi], t) });
}
export const SUBS = { on: true };
function render(time) {
  L.resetIds(); DR.resetIds();
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6), ln = lineAtTime(t) || LINE[s.line];
  const r = s.fn(t - s.at, { ln, lu: t - ln.at, t, s, dur: s.end - s.at });
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DR.defs()}${r.svg}${DR.vignette(s.vig)}${DR.grade()}`, faces: r.faces || [], shot: s.id };
}
export function parts(time) { const r = render(time); return { pic: r.svg, cap: captions(time), shot: r.shot, faces: r.faces }; }
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));
export function probe(time) {
  const p = parts(time), ln = lineAtTime(time);
  let caption = null, captionLine = null;
  if (SUBS.on && ln && p.cap) {
    const pi = phraseAt(ln, time - ln.at);
    if (pi >= 0) { const b = capBox(ln.phrases[pi], capY(ln, pi, ln.phrases[pi], time)); caption = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }; captionLine = ln.id; }
  }
  return { shot: p.shot, faces: p.faces.map((f, i) => ({ id: "f" + i, x: f.x, y: f.y, r: f.r })), props: [], caption, captionLine };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

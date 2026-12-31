// Manananggal's love song: own composition (22 Dec 2026), kundiman manner: 3/4, first half in D minor, second half in D major. Written on the film's own clock (timing.json), so every change sits on its picture.
//   node storyboards/series/legend/manananggal/song/compose.mjs <soundfont.sf2> <outdir>      -> one wav per instrument, all start at film time 0
// guitar 0-10 s alone | the foot phrase at 13 (ends when the foot lands) and again at 34 (its last note is missing) | the song in minor 17-19 | a violin alone at 22 | cellos climb at 23 | MAJOR from the kiss, never gets its last chord: the crow cuts it.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { audioToWav, BasicMIDI, SoundBankLoader, SpessaSynthProcessor, SpessaSynthSequencer } from "/tmp/syn/node_modules/spessasynth_core/dist/index.js";
const [sfPath, out] = process.argv.slice(2), SR = 48000, TPS = 960; mkdirSync(out, { recursive: true });
const TIM = JSON.parse(readFileSync("storyboards/series/legend/manananggal/timing.json", "utf8")), C = TIM.cues, S = Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0]));
let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647 - 0.5);
const n = (s) => { const m = s.match(/^([A-G])([#b]?)(\d)$/); return { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12 * (+m[3] + 1); };
const ev = { guitar: [], bandurria: [], strings: [], violin: [], cello: [], bass: [], harp: [] };
const put = (s, t, len, note, vel) => ev[s].push([Math.max(0, t + rnd() * 0.012) * TPS, len * TPS, typeof note === "string" ? n(note) : note, Math.max(8, Math.min(120, Math.round(vel + rnd() * 7)))]);
const CH = { Dm: ["D3", "A3", "D4", "F4", "A4"], Gm: ["G2", "Bb3", "D4", "G4", "Bb4"], A7: ["A2", "G3", "C#4", "E4", "A4"], "Dm/F": ["F2", "A3", "D4", "F4", "A4"], Bb: ["Bb2", "F3", "Bb3", "D4", "F4"],
  D: ["D3", "A3", "D4", "F#4", "A4"], Bm: ["B2", "F#3", "B3", "D4", "F#4"], G: ["G2", "B3", "D4", "G4", "B4"], A7M: ["A2", "G3", "C#4", "E4", "A4"], "G/B": ["B2", "G3", "D4", "G4", "B4"] };
// the kundiman guitar: bass on 1, broken chord in eighths, a soft slap of the upper strings on 2 and 3
const pick = (t, b, c, v = 74, beats = 3) => { const q = b / 3, h = CH[c]; put("guitar", t, b * 0.95, h[0], v + 10); [[0.5, 1], [1, 2], [1.5, 3], [2, 4], [2.5, 3]].forEach(([k, i]) => { if (k < beats) put("guitar", t + k * q, q * 1.6, h[i], v - 14 + (k === 1 ? 5 : 0)); }); };
const MIN = [["F5", 0, 2], ["E5", 2, 1], ["D5", 3, 2], ["A4", 5, 1], ["Bb4", 6, 1.5], ["C5", 7.5, 0.5], ["D5", 8, 1], ["C#5", 9, 2], ["A4", 11, 1], ["D5", 12, 1], ["E5", 13, 1], ["F5", 14, 1], ["G5", 15, 2], ["Bb5", 17, 1], ["A5", 18, 1.5], ["G5", 19.5, 0.5], ["E5", 20, 1]];
const PMIN = ["Dm", "Dm", "Gm", "A7", "Dm/F", "Gm", "A7"];
const mel = (s, M, t0, b, from, to, v, up = 0, len = 1) => { for (const [k, at, l] of M) if (at >= from && at < to) put(s, t0 + (at - from) * b / 3, l * b / 3 * len, n(k) + up, v); };
const trem = (M, t0, b, from, to, v, up = 0) => { for (const [k, at, l] of M) if (at >= from && at < to) { const d = l * b / 3, m = Math.max(2, Math.round(d * 11)); for (let i = 0; i < m; i++) put("bandurria", t0 + (at - from) * b / 3 + d * i / m, d / m * 1.2, n(k) + up, v * (0.72 + 0.28 * Math.sin(Math.PI * Math.min(1, (i + 2) / m)))); } };

// 1-4: one guitar, slow (the tune hides in it), stops when the toes hold on
{ const b = 1.98; for (let i = 0; i < 5; i++) pick(0.02 + i * b, b, PMIN[i], 70); mel("guitar", MIN, 0.02, b, 0, 15, 84, 0, 1.3); put("guitar", C.toes - 0.02, 0.5, "D3", 40); }
// 13: the foot phrase, its last note on the landing; 34: the same phrase, last note missing
const foot = (t0, land, last) => { const d = land - t0, q = d / 6; pick(t0, d / 2, "Dm/F", 58); pick(t0 + d / 2, d / 2, "A7", 56); [["A4", 0, 1], ["F5", 1, 2], ["E5", 3, 1], ["D5", 4, 1], ["C#5", 5, 1]].forEach(([k, a, l]) => put("guitar", t0 + a * q, l * q * 1.4, k, 88)); if (last) { put("guitar", land, 1.8, "D5", 84); ["D3", "A3", "F4"].forEach((k, i) => put("guitar", land + 0.03 * i, 1.8, k, 56)); } };
foot(C.climb + 0.05, C.landed13, true); foot(C.move + 0.05, C.landed34, false);
// 17-19: the song in minor; strings and the bandurria come in with the wings; breaks off at the white rim
{ const b = 1.92, t0 = C.sinks + 0.55; for (let i = 0; i < 5; i++) { const t = t0 + i * b, c = PMIN[i]; pick(t, b, c, 72); put("bass", t, b * 0.8, n(CH[c][0]) - (n(CH[c][0]) > 48 ? 12 : 0), 84); if (i > 0) CH[c].slice(1).forEach((k) => put("strings", t - 0.06, b * 1.02, k, 46 + i * 7)); }
  mel("violin", MIN, t0, b, 0, 15, 78, 0, 1.05); trem(MIN, t0 + b, b, 3, 15, 60, 0); }
// 22: a violin alone; 23: cellos climb by half steps under her open hand
{ const t0 = S[22] + 0.15; [["F5", 0, 1.1], ["E5", 1.1, 0.45], ["D5", 1.55, 0.9], ["C#5", 2.45, 0.75]].forEach(([k, a, l]) => put("violin", t0 + a, l * 1.08, k, 72)); put("cello", t0, 3.0, "D3", 44); put("cello", t0 + 1.55, 1.6, "A2", 46); }
{ const t0 = C.hand + 0.2, m = 8, d = (C.fish - t0) / m; for (let i = 0; i < m; i++) { put("cello", t0 + i * d, d * 1.15, n("D2") + i, 50 + i * 7); put("cello", t0 + i * d, d * 1.15, n("A2") + i, 44 + i * 7); if (i > 3) put("strings", t0 + i * d, d * 1.15, n("D4") + i, 34 + i * 6); } }
// 27-30: MAJOR on the kiss, everybody plays; the last bar is the chord that wants to go home
{ const b = 1.8, t0 = C.kiss + 0.5, P = ["D", "Bm", "G", "G/B", "A7M"], MAJ = [["F#5", 0, 2], ["E5", 2, 1], ["D5", 3, 2], ["A5", 5, 1], ["B5", 6, 1.5], ["A5", 7.5, 0.5], ["G5", 8, 1], ["D6", 9, 1.5], ["C#6", 10.5, 0.5], ["B5", 11, 1], ["A5", 12, 1.5], ["G5", 13.5, 0.5], ["E5", 14, 1]];
  [["A4", 0], ["B4", 1], ["C#5", 2]].forEach(([k, i]) => put("violin", t0 - 0.5 + i * 0.16, 0.18, k, 70 + i * 8));
  for (let i = 0; i < 5; i++) { const t = t0 + i * b, c = P[i], r = n(CH[c][0]); pick(t, b, c, 84); put("bass", t, b * 0.6, r - (r > 48 ? 12 : 0), 100); put("bass", t + b * 2 / 3, b * 0.3, r - (r > 48 ? 12 : 0) + 7, 80);
    CH[c].slice(1).forEach((k) => { put("strings", t - 0.05, b * 1.03, k, 78 + i * 5); put("strings", t - 0.05, b * 1.03, n(k) + 12, 58 + i * 5); }); [0, 1, 2, 3, 4, 3].forEach((q, j) => put("harp", t + j * b / 6, b / 2, n(CH[c][q]) + 12, 66)); put("cello", t, b * 1.02, r, 84); }
  mel("violin", MAJ, t0, b, 0, 15, 98, 0, 1.06); mel("strings", MAJ, t0, b, 0, 15, 84, 0, 1.05); trem(MAJ, t0, b, 0, 15, 84, 0);
  const th = t0 + 5 * b, L = C.crow3 - th; ["A2", "E3", "G3", "C#4", "E4", "A4", "C#5", "G5"].forEach((k) => put("strings", th - 0.04, L, k, 92)); put("violin", th, L, "C#6", 92); put("bass", th, L, "A1", 96); put("cello", th, L, "A2", 90); trem([["E5", 0, 3]], th, L, 0, 3, 74, 12); ["A2", "E3", "A3", "C#4", "E4", "G4", "A4", "C#5"].forEach((k, i) => put("harp", th + i * 0.07, 1.6, n(k) + 12, 70)); }

const PRG = { guitar: 24, bandurria: 25, strings: 48, violin: 40, cello: 42, bass: 32, harp: 46 }, REV = { guitar: 34, bandurria: 45, strings: 70, violin: 70, cello: 60, bass: 25, harp: 60 };
const vlq = (v) => { const o = [v & 127]; while ((v >>= 7)) o.unshift((v & 127) | 128); return o; };
function midi(list, ch, prg, rev) { const e = [[0, 0, [0xff, 0x51, 3, ...[16, 8, 0].map((s) => (500000 >> s) & 255)]], [0, 1, [0xc0 | ch, prg]], [0, 1, [0xb0 | ch, 91, rev]]];
  for (const [t, l, k, v] of list) { e.push([Math.round(t), 3, [0x90 | ch, k, v]], [Math.round(t + l), 2, [0x80 | ch, k, 0]]); }
  e.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let p = 0; const d = []; for (const [t, , by] of e) { d.push(...vlq(t - p), ...by); p = t; } d.push(0, 0xff, 0x2f, 0);
  const u32 = (x) => [24, 16, 8, 0].map((s) => (x >> s) & 255); return new Uint8Array([77, 84, 104, 100, 0, 0, 0, 6, 0, 0, 0, 1, 480 >> 8, 480 & 255, 77, 84, 114, 107, ...u32(d.length), ...d]); }
const sf = readFileSync(sfPath), total = Math.ceil(TIM.end * SR);
for (const s of Object.keys(ev)) {
  const synth = new SpessaSynthProcessor(SR, { eventsEnabled: false });
  synth.soundBankManager.addSoundBank(SoundBankLoader.fromArrayBuffer(sf.buffer.slice(sf.byteOffset, sf.byteOffset + sf.byteLength)), "main"); await synth.ready;
  const seq = new SpessaSynthSequencer(synth); seq.skipToFirstNoteOn = false; seq.loadNewSongList([BasicMIDI.fromArrayBuffer(midi(ev[s], 0, PRG[s], REV[s]).buffer)]); seq.play();
  const l = new Float32Array(total), r = new Float32Array(total);
  for (let i = 0; i < total; i += 128) { seq.processTick(); synth.process(l, r, i, Math.min(128, total - i)); }
  let first = 0; while (first < total && Math.abs(l[first]) < 0.002) first++;
  writeFileSync(`${out}/${s}.wav`, new Uint8Array(audioToWav([l, r], SR))); console.log(s, ev[s].length, "notes; first sound at", (first / SR).toFixed(2), "s, first note", (Math.min(...ev[s].map((e) => e[0])) / TPS).toFixed(2));
}

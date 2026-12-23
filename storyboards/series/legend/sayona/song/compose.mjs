// La Sayona's radio song: own composition (22 Dec 2026), a slow Venezuelan waltz in D minor, 3/4, 104 bpm, 16 bars, loops.
// Four stems: harp (melody), maracas, cuatro (strummed, D-F#-B register), bass. node compose.mjs <soundfont.sf2> <outdir>
import { readFileSync, writeFileSync } from "node:fs";
import { audioToWav, BasicMIDI, SoundBankLoader, SpessaSynthProcessor, SpessaSynthSequencer } from "/tmp/syn/node_modules/spessasynth_core/dist/index.js";
const [sfPath, out] = process.argv.slice(2);
const BPM = 104, PPQ = 480, BARS = 16, SR = 48000, LOOPS = 4;
let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647 - 0.5);
const n = (s) => { const m = s.match(/^([A-G])([#b]?)(\d)$/); return { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12 * (+m[3] + 1); };
// melody: [bar, beat, beats, note]; the first bar is the hook you hum
const MEL = [
 [0,0,1.5,"A4"],[0,1.5,.5,"D5"],[0,2,1,"F5"], [1,0,1.5,"E5"],[1,1.5,.5,"D5"],[1,2,1,"Bb4"],
 [2,0,1.5,"A4"],[2,1.5,.5,"C#5"],[2,2,1,"E5"], [3,0,2,"D5"],[3,2,.5,"E5"],[3,2.5,.5,"F5"],
 [4,0,1.5,"G5"],[4,1.5,.5,"F5"],[4,2,1,"D5"], [5,0,1.5,"E5"],[5,1.5,.5,"C5"],[5,2,1,"G4"],
 [6,0,1.5,"A4"],[6,1.5,.5,"C5"],[6,2,1,"F5"], [7,0,1.5,"E5"],[7,1.5,.5,"C#5"],[7,2,1,"A4"],
 [8,0,1,"D5"],[8,1,1,"F5"],[8,2,1,"Bb5"], [9,0,1.5,"A5"],[9,1.5,.5,"G5"],[9,2,1,"F5"],
 [10,0,1,"G5"],[10,1,1,"F5"],[10,2,1,"E5"], [11,0,2,"F5"],[11,2,.5,"E5"],[11,2.5,.5,"D5"],
 [12,0,1.5,"Bb4"],[12,1.5,.5,"D5"],[12,2,1,"G5"], [13,0,1.5,"F5"],[13,1.5,.5,"E5"],[13,2,1,"D5"],
 [14,0,1.5,"E5"],[14,1.5,.5,"D5"],[14,2,1,"C#5"], [15,0,3,"D5"]];
const CH = { Dm: ["A3","D4","F4","A4"], Gm: ["Bb3","D4","G4","Bb4"], A7: ["A3","C#4","E4","G4"], C7: ["Bb3","C4","E4","G4"], F: ["A3","C4","F4","A4"], Bb: ["Bb3","D4","F4","Bb4"] };
const BA = { Dm: ["D2","A2","F2"], Gm: ["G2","D2","Bb2"], A7: ["A2","E2","C#3"], C7: ["C3","G2","E2"], F: ["F2","C3","A2"], Bb: ["Bb2","F2","D3"] };
const PROG = ["Dm","Gm","A7","Dm","Gm","C7","F","A7","Bb","F","Gm","Dm","Gm","Dm","A7","Dm"];
const ev = { harp: [], maracas: [], cuatro: [], bass: [] };
const put = (s, bar, beat, len, note, vel) => ev[s].push([Math.max(0, (bar * 3 + beat) * PPQ + rnd() * 10), len * PPQ, note, Math.round(vel + rnd() * 8)]);
for (let L = 0; L < LOOPS; L++) for (let b = 0; b < BARS; b++) { const B = L * BARS + b, c = PROG[b];
  for (const [mb, bt, ln, nt] of MEL) if (mb === b) { put("harp", B, bt, ln * 1.4, n(nt), 104); if (bt === 0) { put("harp", B, 0, 2, n(nt) - 12, 70); } if (ln >= 2) [0.5, 1, 1.5].forEach((o, i) => put("harp", B, bt + o, 1, n(CH[c][i + 1]) + 12, 58)); }
  // cuatro: down, (muted) up, down-up: the joropo swing in a slow waltz
  for (const [bt, dir, v, ln] of [[0, 1, 74, .9], [1, 1, 58, .35], [1.5, -1, 62, .45], [2, 1, 70, .45], [2.5, -1, 56, .4]]) { const cs = dir > 0 ? CH[c] : [...CH[c]].reverse(); cs.forEach((x, i) => put("cuatro", B, bt + i * 0.028, ln, n(x), v - i * 2)); }
  const [r, f, t] = BA[c]; put("bass", B, 0, 1.6, n(r) + 12, 100); put("bass", B, 2, .9, n(b % 2 ? t : f) + 12, 84);
  for (let i = 0; i < 6; i++) put("maracas", B, i * .5, .2, 70, [96, 52, 70, 56, 84, 60][i]);
}
const PRG = { harp: 46, cuatro: 24, bass: 32, maracas: 0 };
const vlq = (v) => { const o = [v & 127]; while ((v >>= 7)) o.unshift((v & 127) | 128); return o; };
function midi(list, ch, prg) { const e = [[0, 0, [0xff, 0x51, 3, ...[16, 8, 0].map((s) => (Math.round(6e7 / BPM) >> s) & 255)]], [0, 1, [0xc0 | ch, prg]], [0, 1, [0xb0 | ch, 91, 30]]];
  for (const [t, l, k, v] of list) { e.push([Math.round(t), 3, [0x90 | ch, k, Math.max(1, Math.min(127, v))]], [Math.round(t + l), 2, [0x80 | ch, k, 0]]); }
  e.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let p = 0; const d = []; for (const [t, , by] of e) { d.push(...vlq(t - p), ...by); p = t; } d.push(0, 0xff, 0x2f, 0);
  const u32 = (x) => [24, 16, 8, 0].map((s) => (x >> s) & 255); return new Uint8Array([77, 84, 104, 100, 0, 0, 0, 6, 0, 0, 0, 1, PPQ >> 8, PPQ & 255, 77, 84, 114, 107, ...u32(d.length), ...d]); }
const sf = readFileSync(sfPath);
const total = Math.ceil(((BARS * 3 * LOOPS * 60) / BPM + 2) * SR);
for (const s of Object.keys(ev)) {
  const synth = new SpessaSynthProcessor(SR, { eventsEnabled: false });
  synth.soundBankManager.addSoundBank(SoundBankLoader.fromArrayBuffer(sf.buffer.slice(sf.byteOffset, sf.byteOffset + sf.byteLength)), "main"); await synth.ready;
  const seq = new SpessaSynthSequencer(synth); seq.loadNewSongList([BasicMIDI.fromArrayBuffer(midi(ev[s], s === "maracas" ? 9 : 0, PRG[s]).buffer)]); seq.play();
  const l = new Float32Array(total), r = new Float32Array(total);
  for (let i = 0; i < total; i += 128) { seq.processTick(); synth.process(l, r, i, Math.min(128, total - i)); }
  writeFileSync(`${out}/${s}.wav`, new Uint8Array(audioToWav([l, r], SR))); console.log(s, ev[s].length, "notes");
}

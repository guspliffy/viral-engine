// Sound mix for The Jiangshi: voices + own score (flute.py stems, real Iowa recordings) + our own sound takes -> out/legend-jiangshi/mix.wav (1x board clock).
//   python3 CLIP/flute.py            (once, and after timing.json changes: writes out/legend-jiangshi/stems/*.wav + manifest.json)
//   node CLIP/jiangshi-mix.mjs [out/legend-jiangshi/mix.wav]
// Every cue is typed as [shot, seconds after its start], a framing (Fr) or a word of a line (W), so a new timing.json moves it along.
// LEVELS ARE MEASURED: sfx are set by their peak (dBFS), stems and beds by their mean, voices by their voiced mean.
// THE FILM'S IDEA: THE FLUTE BREATHES. Whenever the girl holds hers, the tune shrinks to one held note that thins, shakes, breaks.
// Rules (Jonny): no sound from the old PotatoBrawl library (assets/sfx/catalog.json is never opened; only assets/sfx/ai + assets/music/ai manifests),
// no drone / hum / synth, no whoosh or sound that only marks a movement; every visible action is heard. Never digital silence (room tone).
import { readFileSync, mkdirSync, existsSync, writeFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
const D = new URL(".", import.meta.url).pathname;
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8"));
const OUT = "out/legend-jiangshi", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const Fr = (n, k, s = 0) => (SH[n].framings?.find((f) => f[0] === k)?.[1] ?? SH[n].t0) + s;
const W = (id, word, s = 0) => { const w = TJ.lines[id].words.find((v) => v[0].toLowerCase().startsWith(word.toLowerCase())); if (!w) throw new Error(`${id}: no word ${word}`); return w[1] + s; };
const man = (p) => JSON.parse(readFileSync(p, "utf8").replace(/NaN/g, "null")).sounds;
const SFX = man("assets/sfx/ai/manifest.json"), missing = new Set();
const find = (id, k = 0) => {
  const m = SFX.find((s) => s.id === id);
  if (!m || !m.files?.length) { missing.add(id); return null; }
  return (m.base || "assets/sfx/ai/") + m.files[k % m.files.length];
};
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 28 });
const lin = (d) => Math.pow(10, d / 20), lv = new Map();
const level = (file, pre, a = 0) => {   // {peak, mean} in dBFS of the piece that will be heard, after its own filters
  const key = [file, pre, a].join("|"); if (lv.has(key)) return lv.get(key);
  const t = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...(a ? ["-ss", String(a)] : []), "-i", file, "-af", `${pre}volumedetect`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const g = (k) => parseFloat((t.match(new RegExp(`${k}_volume: (-?[\\d.]+) dB`)) || [])[1] ?? "-30"), o = { peak: g("max"), mean: g("mean") }; lv.set(key, o); return o;
};
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
for (const id of ORDER) { const at = TJ.lines[id].at, d = dur(`${OUT}/vo/${id}.wav`); LINE[id] = { id, spk: TJ.lines[id].who, at, end: at + d }; }
const ins = [], f = [], rows = [], bus = { v: [], m: [], s: [] };
const add = (b, file, t0, chain) => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; bus[b].push(k); f.push(`[${k}:a]aformat=channel_layouts=mono,${chain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
// ---- voices: every line at the same loudness (mean of its voiced part). dB offset, extra filter.
//   L05 (Walker) has some noise: FFT denoise 9 dB. L21 (the shout) is de-essed gently (i 0.25) and the top is eased 1.5 dB at 7 kHz.
//   L25 (Mom) is a little airy: 5 kHz+ shelf -3 dB and a light low-pass at 11 kHz. L19 (the whisper) and L21 get a little more.
const VOX = {
  L05: [0, "afftdn=nr=9:nf=-48:tn=1,"],
  L21: [1.8, "deesser=i=0.25:m=0.5:f=0.5,equalizer=f=7000:t=h:w=1:g=-1.5,"],
  L25: [0.3, "treble=g=-3:f=5000,lowpass=f=11000,"],
  L19: [0.8, ""], L23: [0.6, ""],
};
for (const id of ORDER) {
  const p = `${OUT}/vo/${id}.wav`, [db, ex] = VOX[id] ?? [0, ""];
  const m = level(p, `highpass=f=80,${ex}silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,`);
  add("v", p, LINE[id].at, `highpass=f=80,${ex}volume=${(-19.5 + db - m.mean).toFixed(2)}dB,alimiter=limit=0.92:level=false`);
}
const NV = ins.length / 2;
// ---- music stems (flute.py): mean level in dBFS (of the sounding part); steps back `dip` dB under every line (>= 8 dB under a voice)
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a && l.at < b).map((l) => `between(t,${(l.at - a - 0.06).toFixed(2)},${(l.end - a + 0.1).toFixed(2)})`);
const MAN = JSON.parse(readFileSync(`${OUT}/stems/manifest.json`, "utf8"));
const SIL = "silenceremove=start_periods=1:start_threshold=-50dB:stop_periods=-1:stop_threshold=-50dB:stop_duration=0.15,";
const stem = (name, db, { dip = 10, fi = 0.0, why = "score", pre = "", at = null } = {}) => {
  const m = MAN[name]; if (!m) { missing.add("stem " + name); return; }
  const file = `${OUT}/stems/${name}.wav`, t0 = at ?? m.t0, len = m.len, sp = speech(t0, t0 + len), lm = level(file, pre + SIL), g = lin(db - lm.mean);
  add("m", file, t0, `${pre}${fi ? `afade=t=in:d=${fi},` : ""}volume='${sp.length ? `if(gt(${sp.join("+")},0),${(g * lin(-dip)).toFixed(4)},${g.toFixed(4)})` : g.toFixed(4)}':eval=frame`);
  rows.push([`stem ${name}`, t0, `${db}m`, why]);
};
// beds: mean level, looped
const bed = (id, a, b, db, why, { pre = "", take = 0, fi = 0.4, fo = 0.4, skip = 0 } = {}) => {
  const file = find(id, take); if (!file) return; const len = b - a, m = level(file, pre, skip);
  add("s", file, a, `${skip ? `atrim=start=${skip},asetpts=PTS-STARTPTS,` : ""}${pre}aloop=loop=-1:size=2e9,atrim=0:${len.toFixed(3)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${fo},volume=${(db - m.mean).toFixed(2)}dB`);
  rows.push([id + " bed", a, `${db}m`, why]);
};
// one sound: peak in dBFS at time t. pre is applied first, then trimmed to len.
const one = (id, t, db, why, len = 1.5, { take = 0, pre = "", fo = 0.25, fi = 0, skip = 0 } = {}) => {
  const file = find(id, take); if (!file) return; const L = Math.min(len, 12), m = level(file, `${pre}atrim=0:${L.toFixed(3)},`, skip);
  add("s", file, t, `${skip ? `atrim=start=${skip},asetpts=PTS-STARTPTS,` : ""}${pre}atrim=0:${L.toFixed(3)},${fi ? `afade=t=in:d=${fi},` : ""}afade=t=out:st=${Math.max(0, L - fo).toFixed(3)}:d=${Math.min(fo, L).toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`);
  rows.push([id + (take ? `#${take}` : ""), t, `${db}`, why]);
};
// ---- filter helpers
const SRC = 44100;
const pitch = (r) => `aresample=${SRC},asetrate=${Math.round(SRC * r)},aresample=${SRC},`;   // pitch + speed together (a lower, slower copy)
const lpf = (fc) => `lowpass=f=${fc},`, hpf = (fc) => `highpass=f=${fc},`;
const tempo = (x) => { let s = "", v = x; while (v < 0.5) { s += "atempo=0.5,"; v /= 0.5; } while (v > 2) { s += "atempo=2,"; v /= 2; } return s + `atempo=${v.toFixed(3)},`; };
const FAR = lpf(1100) + "aecho=0.8:0.55:90|170:0.35|0.2,";      // far away over snow
// ---- the film's own sounds, built from real takes of the library
const sniff = (t, db, why, take = 0, r = 0.82) => one("sniff", t, db, why, 0.6, { take, pre: pitch(r) + lpf(5000), fo: 0.12 });     // dry, animal, close (a person's sniff pitched down 18 %)
const hungry = (t, db, d, why, take = 0) => {     // THE signature: one long hungry breath IN, slow, low, rising
  const g = [1, 0, 7, 5][take % 4], L0 = dur(find("re-gasp", g)) / 0.74, k1 = L0 / d;
  one("re-gasp", t, db, why + " (a)", d, { take: g, pre: pitch(0.74) + tempo(k1) + lpf(4200), fi: d * 0.85, fo: 0.1 });
  const L1 = dur(find("kr-breath-wet", 1)) / 0.7;
  one("kr-breath-wet", t, db - 4, why + " (b)", d, { take: 1, pre: pitch(0.7) + tempo(L1 / d) + lpf(1100), fi: d * 0.9, fo: 0.1 });
};
const thud = (t, db, why, take = 0) => { one("mortar-thud", t, db, why, 0.9, { take, fo: 0.3 }); one("sack-thump", t + 0.01, db - 6, why + " (floor)", 0.7, { take, pre: lpf(500) }); };
const rattle = (t, db, why, take = 0) => one(take % 2 ? "plates-clink" : "bs-cups", t, db, why, 0.9, { take: take % 3, pre: lpf(3800), fo: 0.4 });   // a stool / bowl rattles after the landing
const snap = (t, db, why, take = 0) => one("re-bamboo-snap", t, db, why, 0.4, { take, fo: 0.12 });
const bone = (t, db, why, take = 0) => one("bone-clack-earth", t, db, why, 0.35, { take, fo: 0.12 });
const joint = (t, db, why, take = 0) => { bone(t, db, why, take); snap(t + 0.012, db - 5, why + " (wood)", take); };     // joint = dry bone + dry wood
const neck = (t, db, why, take = 0) => { snap(t, db, why, take); bone(t + 0.008, db - 4, why + " (bone)", take + 3); one("re-bamboo-creak", t + 0.02, db - 10, why + " (creak)", 0.5, { take: 1 + take, pre: pitch(0.85), fo: 0.2 }); };
const creak = (t, db, why, take = 0, len = 0.9) => one("re-bamboo-creak", t, db, why, len, { take: [4, 5, 7, 0, 2, 6, 1, 3][take % 8], fo: 0.2 });
const groan = (t, db, why, take = 0, len = 1.1) => one("hut-groan", t, db, why, len, { take, pre: lpf(2500), fo: 0.4, fi: 0.1 });
const breathOut = (t, db, why, take = 0, len = 1.2) => one("yo-breath", t, db, why, len, { take, fo: 0.5, fi: 0.1, pre: hpf(250) });     // a white cloud: soft long cold exhale
const cloth = (t, db, why, take = 0) => one("vl-cloth-throw", t, db, why, 0.45, { take: take % 8, pre: lpf(4500), fo: 0.2 });
const rasp = (t, db, why, take = 0) => one("dr-cloth-rasp", t, db, why, 0.7, { take, fo: 0.2 });
const hug = (t, db, why, take = 0, len = 1.6) => one("mp-rustle", t, db, why, len, { take, fo: 0.5, pre: hpf(150) });
const tik = (t, db, why, take = 0) => one("tk-tik", t, db, why, 0.15, { take, pre: hpf(1500), fo: 0.05 });
const gasp = (t, db, why, take = 0) => one("re-gasp", t, db, why, 0.6, { take, fo: 0.15 });
const swallow = (t, db, why, take = 0) => one("sip", t, db, why, 0.35, { take: [2, 1, 3, 0][take % 4], pre: lpf(1800) + pitch(0.9), fo: 0.1 });
const sob = (t, db, why, take = 0) => one("bs-sob", t, db, why, 1.0, { take, fo: 0.3 });
const paper = (t, db, why, take = 0, len = 0.7) => one("re-paper-slide", t, db, why, len, { take: 1, pre: "", fo: 0.25, skip: [0, 0.12, 0.05][take % 3] });
const fold = (t, db, why, take = 0) => one("re-paper-fold", t, db, why, 0.55, { take, fo: 0.2 });
const bell = (t, db, why, { far = 0, take = 0, len = 1.2 } = {}) => one("kr-iron-bell", t, db, why, len, { take, pre: far ? FAR + pitch(0.92) : "", fo: 0.6 });   // THE bell: one rusty iron hand bell (close 4, going away 8, far 35 + 37)
const breathMom = (t, db, why, take = 2, stretch = 3.1, fo = 0.5, len = 3.1) => one("dr-breath", t, db, why, len, { take, pre: tempo(2.2 / stretch) + lpf(3000), fo, fi: 0.2 });   // her sleeping breath, one full breath = 3.1 s

// ==== ROOMS (never digital silence)
bed("cl-room", 0, DUR, -55, "room tone, always", { fi: 0.05, fo: 0.02 });
bed("winter-wind", 0, S(4, 0.15), -35, "snow wind through the open door", { pre: lpf(2500), fi: 0.05, fo: 0.02 });
bed("winter-wind", Fr(4, "B"), S(6, 0.1), -37, "wind again, door still open", { pre: lpf(2500), take: 1, fi: 0.8, fo: 0.4 });
bed("winter-wind", S(8), S(8, 2.0), -34, "wind at the open door as he leaves", { pre: lpf(2200), take: 1, fi: 0.3, fo: 0.03 });
bed("torch-flame", S(5), DUR, -58, "the candle, the lamp dish", { pre: lpf(2800) + hpf(200), fi: 0.8, fo: 0.3 });
// ==== SHOTS 1-3: he sniffs the room for breath
sniff(S(1, 0.02), -25, "nostrils open", 0); one("re-paper-rustle", S(1, 0.35), -26, "paper pulled to teeth", 0.5, { take: 0, fo: 0.2 });
fold(S(1, 0.95), -28, "paper drops back", 1); sniff(S(1, 1.55), -27, "second sniff", 3, 0.78); one("re-paper-rustle", S(1, 1.62), -26, "paper pulled again", 0.5, { take: 3, fo: 0.2 });
one("bb-breath", S(1, 0.5), -30, "her held breath", 1.0, { take: 1, pre: hpf(300), fo: 0.4 }); cloth(S(1, 1.75), -34, "Walker's hand creeps", 6);
one("kr-iron-bell", S(1, 2.1), -40, "his glove brushes the bell", 0.3, { take: 5, pre: lpf(1500), fo: 0.15 });
sniff(W("L02", "smells", -0.05), -13, "SNIFF on smells", 2, 0.78); sniff(W("L02", "smells", 0.22), -14, "nostrils double", 6, 0.74);
one("re-paper-flutter", W("L02", "smells", 0.12), -22, "paper sucked to teeth", 0.8, { fo: 0.3, pre: lpf(5000) });
one("low-breath", W("L02", "drinks", -0.1), -24, "ribs breathe in, he drinks", 1.1, { take: 0, pre: lpf(2500), fo: 0.4 }); fold(W("L02", "drinks", 0.25), -23, "paper falls crooked", 2);
one("re-skin-crackle", S(2, 2.4), -38, "milky slits roll", 0.5, { take: 2, pre: hpf(1200), fo: 0.2 });
hungry(S(3, 0.35), -12, 1.55, "HUNGRY BREATH IN (signature) 1", 0);
one("bb-breath", S(3, 0.2), -33, "her cheeks shake", 0.9, { take: 3, pre: hpf(300), fo: 0.3 }); one("yo-breath", S(3, 0.55), -34, "thread of breath leaks", 1.2, { take: 3, pre: hpf(2500), fo: 0.5, fi: 0.2 });
one("yo-frost", S(3, 1.1), -33, "frost grows over her lips", 0.9, { take: 0, fo: 0.4 }); swallow(S(3, 1.55), -34, "she swallows", 0);
// ==== SHOT 4: the bell; everything cut dead; slap; THUD
bell(S(4, 0.15), -8, "BELL close, cuts everything", { len: 1.1 }); neck(S(4, 0.17), -14, "his head snaps to the door", 0);
cloth(S(4, 1.1), -26, "sleeve comes in from the right", 1); one("hs-paper-tap", S(4, 1.3), -15, "slap on the paper", 0.3, { take: 1, pre: hpf(350), fo: 0.1 });
one("bony-clap", S(4, 1.3), -8, "SLAP flat on his forehead", 0.25, { take: 2, pre: lpf(3500), fo: 0.1 }); cloth(S(4, 1.42), -22, "arms drop straight down", 3);
thud(S(4, 1.45), -6, "THUD he is wood", 1); one("sand-hiss", S(4, 1.5), -36, "dust falls off him", 0.9, { take: 0, pre: lpf(3500), fo: 0.5 });
breathOut(Fr(4, "B", 0.0), -20, "her huge cloud on the cut", 0, 2.0); swallow(Fr(4, "B", 0.75), -32, "love and shame", 1);
// ==== SHOT 5-6: the paste thaws; two corners let go behind their backs
tik(W("L04", "back", 0.0), -17, "frozen paste tick: corner 1", 0); paper(W("L04", "back", 0.04), -24, "corner curls up", 2, 0.5); one("cg-iron-ting", W("L04", "back", 0.3), -34, "a frozen flake falls past", 0.4, { take: 0, pre: hpf(3500), fo: 0.2 });
sob(S(5, 1.0), -30, "she cries, small", 2); breathOut(S(5, 0.9), -37, "her small clouds", 2, 0.9); cloth(W("L04", "told", 0.0), -34, "looks down at her shoes", 5);
cloth(W("L05", "never", 0.0), -32, "the Walker's finger up", 2); rasp(S(6, 0.9), -34, "Mom's hand at her collar", 1);
tik(W("L05", "paper", 0.0), -16, "frozen paste tick: corner 2", 1); paper(W("L05", "paper", 0.05), -23, "second corner lets go", 0, 0.5); sniff(W("L05", "paper", 0.45), -29, "his nostrils move (small)", 3, 0.8);
breathOut(S(6, 0.5), -36, "Walker's cloud", 1, 0.9); breathOut(S(6, 1.9), -37, "Mom's cloud", 2, 0.9);
// ==== SHOT 7: eyelid, then the hand toward the braid
tik(W("L06", "last", 0.0), -26, "eyelid twitch 1", 2); tik(W("L06", "last", 0.3), -27, "eyelid twitch 2", 3); one("re-paper-rustle", S(7, 0.9), -33, "paper turns a little", 0.6, { take: 5, fo: 0.3 });
[0.25, 0.95, 1.55, 2.2].forEach((u, i) => { const t = Fr(7, "B", u); if (t < Wd_hunger()) joint(t, -19 + i, `joint: the hand moves (${i + 1})`, i + 2); });
function Wd_hunger() { return W("L06", "hunger", -0.1); }
cloth(W("L06", "hunger", 0.05), -30, "she turns her head", 4);
// ==== SHOT 8: he leaves; the draught; the paper swings
bell(S(8, 0.25), -14, "bell going away 1", { take: 0, far: 0 });
[[0.6, -32], [1.1, -32], [1.6, -33]].forEach(([u, d], i) => one("step-grass", S(8, u), d, "steps in the snow, leaving", 0.35, { take: i + 2, pre: lpf(2600), fo: 0.12 }));
bell(S(8, 0.85), -20, "bell going away 2", { take: 0, far: 1 }); bell(S(8, 1.5), -25, "bell going away 3 (door nearly shut)", { take: 0, far: 1 });
one("bs-latch", S(8, 1.98), -20, "door shuts", 0.5, { take: 0, fo: 0.2 }); one("door-slam", S(8, 2.0), -22, "door shuts", 0.9, { take: 1, pre: lpf(1100), fo: 0.4 });
one("kr-wind-door", S(8, 2.02), -27, "the draught comes", 1.6, { take: 2, pre: lpf(2200), fo: 0.6, fi: 0.15 }); one("flare", S(8, 2.1), -34, "candle flame lies flat", 0.5, { pre: lpf(900), fo: 0.2 });
one("re-paper-flutter", S(8, 2.25), -23, "paper swings, once", 0.7, { fo: 0.3 }); one("re-paper-flutter", S(8, 2.75), -25, "paper swings, twice", 0.7, { fo: 0.3 });
cloth(S(8, 2.3), -32, "the girl turns", 6); gasp(S(8, 2.45), -30, "her eyes go big", 2);
// ==== SHOT 9-10: Mom asleep; the stool; she takes the paper off
breathMom(S(9, 0.0), -21, "Mom's sleeping breath, one whole breath (cloud)", 2); one("hr-tunnel-scrape", S(9, 0.25), -26, "stool scraped to him", 1.7, { take: 0, pre: lpf(2600), fo: 0.4 });
one("sack-thump", S(9, 1.95), -30, "stool arrives", 0.6, { take: 2, pre: lpf(900) }); cloth(S(9, 2.15), -35, "she looks back at Mom", 3);
one("bs-chair", S(10, 0.15), -23, "the stool takes her weight", 0.9, { take: 0, fo: 0.3 }); one("bb-breath", S(10, 0.55), -34, "cheeks full, held breath", 0.9, { take: 0, pre: hpf(300), fo: 0.3 });
one("hs-paper-tap", S(10, 1.2), -26, "finger on the paper", 0.3, { take: 0, pre: hpf(400), fo: 0.1 });
fold(Fr(10, "B", 0.5), -21, "it presses, the corner almost sticks", 3); one("re-paper-tear", Fr(10, "B", 0.9), -11, "paper tears off (cut)", 0.7, { take: 0, fo: 0.2 });
one("re-paper-flutter", Fr(10, "B", 1.2), -25, "paper drops away", 0.9, { fo: 0.4 });
// ==== SHOT 11-15: he wakes; the tune; the paper in his hand
one("yo-ice-creak", S(11, 0.04), -19, "ice crack: frost on his lashes", 0.22, { take: 4, fo: 0.1 }); one("cg-iron-ting", S(11, 0.13), -37, "a flake falls", 0.2, { take: 1, pre: hpf(4000), fo: 0.15 });
breathOut(S(12, 0.02), -17, "her held breath bursts out", 2, 1.4); sob(S(12, 1.5), -31, "she laughs and cries", 1); cloth(W("L11", "cloud", 0.0), -35, "she sees it", 7);
creak(S(13, 0.25), -26, "his stiff arm comes (elbow does not bend)", 1); rasp(S(13, 0.45), -26, "thumb wipes her tear", 0); cloth(W("L12", "tell", 0.0), -33, "he leans in", 1); one("re-gasp", W("L12", "tell", 0.2), -29, "her eyes go wide", 0.22, { take: 1, fo: 0.08 });
one("dr-cloth-rasp", S(14, 0.03), -30, "her hand on his mouth", 0.07, { take: 2, fo: 0.03 }); one("bb-cloth", S(14, 0.6), -36, "she shakes her head", 0.8, { take: 1, fo: 0.3 });
hug(S(15, 0.2), -32, "he takes her hand down", 3, 1.0); paper(S(15, 0.9), -27, "he holds the paper out", 0, 0.6); creak(W("L14", "hurt", -0.15), -27, "he looks over, afraid", 2); breathOut(S(15, 1.55), -39, "Mom's one cloud", 3, 0.9);
// ==== SHOT 16-17: she burns the paper; the long night
paper(W("L15", "No", 0.0), -20, "she pulls the paper out of his hand", 1, 0.5); one("ignite", W("L15", "home", 0.0), -15, "the paper catches", 0.3, { fo: 0.1 }); one("flare", W("L15", "home", 0.04), -17, "flame takes it", 0.6, { fo: 0.25 });
one("re-paper-burn", W("L15", "home", 0.05), -13, "paper burns, curls", 1.9, { fo: 0.7 }); one("campfire-crackle", W("L15", "home", 0.3), -29, "ash and embers", 1.8, { take: 0, fo: 0.8, pre: lpf(5000) });
one("re-skin-crackle", S(16, 2.0), -38, "ash flakes rise", 0.9, { take: 1, pre: hpf(2000), fo: 0.4 });
[[0.9, 0], [1.9, 1], [3.5, 2]].forEach(([u, k]) => one("flare", S(17, u), -34 + k, "candle gutters, burning down (time lapse)", 0.5, { pre: lpf(800), fo: 0.2 }));
[0.7, 1.55, 2.1].forEach((u, i) => cloth(S(17, u), -33, "poses change (talking with both hands)", i + 1));
hug(S(17, 2.6), -23, "Mom turns over", 1, 1.3); one("dr-mattress-creak", S(17, 2.65), -30, "the bed creaks", 1.6, { take: 1, fo: 0.5 }); cloth(S(17, 2.78), -34, "his finger to his lips", 5);
gasp(S(17, 3.3), -26, "she stops to breathe", 0); one("re-skin-crackle", S(17, 3.36), -27, "grey creeps over his fingertips", 1.2, { take: 0, fo: 0.5 });
// ==== SHOT 18-20: nothing left to say; the hug
sob(W("L17", "meant", 0.0), -25, "her face breaks, tears", 0); breathOut(S(18, 1.2), -38, "her cloud", 1, 1.0); swallow(S(18, 2.6), -31, "she swallows her tears", 2); cloth(W("L17", "mean", 0.7), -34, "she looks up at him", 4);
hug(W("L18", "Sparrow", 0.0), -28, "he pulls her in", 0, 1.3); creak(W("L18", "Sparrow", -0.1), -29, "his shoulder comes forward", 6);
one("vl-sheet-slide", S(20, 0.0), -26, "both arms round her", 1.4, { take: 3, fo: 0.5 }); hug(S(20, 0.25), -32, "her cheek on his chest", 3, 1.4); breathOut(S(20, 0.9), -38, "her cloud, the only one", 0, 1.0); creak(S(20, 1.25), -35, "they rock", 4);
// ==== SHOT 21-22: his hand goes; the kindest face becomes the worst
one("re-skin-crackle", S(21, 0.3), -23, "grey runs fingertips to wrist", 1.4, { take: 1, fo: 0.5 });
[[0.8, -13, 4], [1.0, -13, 5], [1.2, -14, 6]].forEach(([u, d, k], i) => joint(S(21, u), d, `fingers stiff, crack ${i + 1}`, k));
cloth(S(21, 1.3), -25, "fingers bend into the jacket", 0); one("bb-cloth", S(21, 1.35), -31, "cloth folds", 0.9, { take: 2, fo: 0.4 });
neck(S(22, 0.95), -14, "one pinpoint finds us", 1); one("re-skin-crackle", S(22, 1.2), -23, "laugh lines split", 0.6, { take: 2, fo: 0.2 }); groan(S(22, 1.15), -24, "the jaw sinks", 0, 0.7);
[1.0, 1.28, 1.5].forEach((u, i) => one("dr-knock", S(22, u), -17 + i, "struck wood", 0.35, { take: i * 2, pre: lpf(2500), fo: 0.1 }));
one("teeth-snap", S(22, 1.7), -7, "the jaw unhooks", 0.4, { pre: pitch(0.8), fo: 0.1 }); one("golem-door-split", S(22, 1.7), -12, "JAW splits, drops", 0.9, { fo: 0.4 }); one("bone-sack-drop", S(22, 1.78), -15, "drops to the breastbone", 0.9, { take: 0, fo: 0.4 });
// ==== SHOT 23-24: he rises over her
neck(S(23, 0.2), -13, "the neck lifts the head, 4 f", 2); groan(S(23, 0.28), -33, "wood groans as it rises", 1, 0.9);
sniff(S(23, 0.8), -15, "SNIFF over her hair", 5, 0.78); one("low-breath", S(23, 0.85), -28, "ribs draw in", 1.3, { take: 1, pre: lpf(2000), fo: 0.5 });
creak(S(24, 0.55), -22, "nose follows the cloud: jerk 1", 1); sniff(S(24, 0.58), -22, "jerk 1 sniff", 2, 0.84); creak(S(24, 0.95), -22, "jerk 2", 7); sniff(S(24, 0.98), -21, "jerk 2 sniff", 6, 0.82);
one("vl-sheet-slide", S(24, 1.1), -24, "she slides out, smooth", 1.5, { take: 0, pre: lpf(5000), fo: 0.6 }); one("bb-breath", S(24, 1.95), -35, "her shaky breath", 0.9, { take: 3, pre: hpf(300), fo: 0.3 });
// ==== SHOT 25-27: he finds Mom's breath, jumps, drinks it
breathMom(S(25, 0.05), -15, "Mom's breath, very loud and close", 2, 3.0, 0.5, 3.0); breathMom(S(26, -0.45), -16, "Mom's breath (the strings hold theirs)", 3, 3.0, 0.5, 3.0);
neck(W("L20", "breathing", 0.0), -14, "the head turns to her breath", 0); one("re-temple-drum", W("L20", "breathing", 0.0), -13, "hit on the head turn", 2.2, { take: 0, fo: 0.9 }); groan(W("L20", "breathing", 0.05), -30, "long neck groans", 0, 0.8);
[0, 0.65, 1.3].forEach((u, i) => { thud(S(26, u), -5 + i * 0.3, `LANDING ${i + 1}: one THUD`, i); one("re-temple-drum", S(26, u), -10 + i, `drum, landing ${i + 1}`, 2.4, { take: i + 1, fo: 1.0 }); rattle(S(26, u + 0.13), -25 + i, `stool/bowl rattles, landing ${i + 1}`, i); });
hungry(S(27, 0.0), -10, 1.62, "HUNGRY BREATH IN (signature) 2: drinks her breath", 1);
breathMom(S(27, 0.1), -17, "her last breath is drunk (thins, ends +1.4)", 2, 3.0, 0.7, 1.4);
one("bony-clap", S(27, 0.9), -34, "his belly sucks in, ribs like bars", 0.3, { take: 0, pre: lpf(900), fo: 0.1 });
// ==== SHOT 28-29: she calls him; Mom's breathing is GONE
gasp(S(28, 0.0), -22, "her face bursts, a gasp", 3); breathOut(S(28, 1.0), -13, "the huge cloud, on purpose, everything out", 0, 2.4);
neck(S(29, 0.3), -14, "he straightens, jerk 1", 0); neck(S(29, 0.75), -14, "jerk 2", 1); neck(S(29, 1.2), -13, "jerk 3", 2); groan(S(29, 1.32), -26, "the head turns to us", 1, 0.8);
// ==== SHOT 30: she walks back; he drinks the cloud; the post
cloth(S(30, 0.0), -34, "she walks backwards", 5); [0.1, 0.62, 1.15].forEach((u, i) => one("step-wood", S(30, u), -31, "backward step", 0.3, { take: i + 3, pre: lpf(1800), fo: 0.1 }));
hungry(S(30, 0.2), -9, 0.55, "he drinks her cloud in one gasp", 2); one("re-gasp", S(30, 0.22), -17, "gasp", 0.6, { take: 5, pre: pitch(0.72), fo: 0.2 });
thud(S(30, 0.9), -6, "LANDING (lamp jump)", 2); one("re-temple-drum", S(30, 0.9), -11, "drum", 2.0, { take: 0, fo: 0.9 }); rattle(S(30, 1.03), -25, "bowl rattles", 1);
thud(W("L22", "only", 0.0), -5, "LANDING on 'only'", 3); one("re-temple-drum", W("L22", "only", 0.0), -10, "drum", 2.0, { take: 3, fo: 0.9 }); rattle(W("L22", "only", 0.13), -25, "stool rattles", 2);
one("knock", W("L22", "arms", -0.02), -27, "her hand finds the post", 0.4, { take: 2, pre: lpf(1500), fo: 0.15 });
// ==== SHOT 31-33: the post, the hug of wood
one("yo-breath", S(31, 0.3), -35, "her last thread of breath", 1.6, { take: 3, pre: hpf(2500), fo: 0.8, fi: 0.4 }); swallow(S(31, 0.55), -32, "she swallows, calm", 1);
one("golem-door-split", S(32, 0.35), -3, "ARMS snap shut: wood splits", 0.4, { fo: 0.12 }); [0, 0.03, 0.07].forEach((u, i) => snap(S(32, 0.35 + u), -7, `splinter ${i + 1}`, i)); one("re-temple-drum", S(32, 0.35), -4, "hardest hit: drum", 0.4, { take: 1, fo: 0.15 });
one("branch-snap", S(32, 0.45), -11, "fingers go into the wood", 0.4, { take: 0, fo: 0.1 }); one("vl-sheet-slide", S(32, 0.45), -24, "she drops out, rolls away left", 0.3, { take: 1, fo: 0.15 }); one("bone-sack-drop", S(32, 0.5), -14, "wood falls, dust", 0.3, { take: 1, pre: lpf(1500), fo: 0.15 });
creak(S(33, 0.0), -24, "wood creaks under the broken bar", 4); groan(S(33, 0.3), -27, "post groans", 1, 1.4); one("bb-cloth", S(33, 0.6), -36, "her cheek on the post", 0.9, { take: 2, fo: 0.4 });
sniff(S(33, 0.9), -21, "the nostrils go again", 4, 0.8); creak(S(33, 1.38), -19, "a finger works loose", 2); one("branch-snap", S(33, 1.4), -12, "finger lobe pulls out: splinter", 0.4, { take: 1, fo: 0.1 });
// ==== SHOT 34-37: Mom's arms; the far bell; the same movement twice
hug(S(34, 0.0), -21, "Mom's arms come round", 2, 1.8); rasp(S(34, 0.4), -33, "her head bent into the hair", 3);
breathOut(W("L24", "love", 0.05), -16, "her big breath out: relief", 1, 2.4); neck(W("L24", "love", 0.35), -15, "his head turns after the cloud", 1); one("branch-snap", W("L24", "love", 0.55), -14, "the second finger comes free", 0.4, { take: 2, fo: 0.1 }); creak(S(34, 1.9), -22, "wood creaks behind", 6);
bell(S(35, 0.5), -17, "the far bell: the same bell", { far: 1, len: 2.6, take: 0 }); snap(S(35, 0.52), -8, "both heads snap together: crack 1", 2); bone(S(35, 0.52), -11, "crack 2, exactly together", 1);
cloth(S(35, 1.2), -38, "the girl's eyes open", 5);
hug(S(36, 0.0), -27, "Mom turns back to her", 0, 1.1); creak(S(36, 0.35), -27, "stiff thumb (as 13)", 5); rasp(S(36, 0.5), -27, "thumb strokes her cheek", 0);
breathOut(S(36, 1.9), -31, "her cloud, the first since Mom began to speak", 2, 1.2);   // none under L25: she holds hers, Mom has none
rasp(W("L26", "don't", -0.05), -29, "her hand over Mom's mouth", 1); cloth(W("L26", "don't", 0.3), -35, "she shakes her head", 4); breathOut(S(37, 0.95), -37, "her breath goes up past Mom's hand", 3, 1.4);
creak(S(37, 0.2), -27, "wood creak", 3); creak(S(37, 2.6), -16, "the long arm lets go of the post", 2); snap(S(37, 2.62), -12, "it hangs: one jerk", 1); groan(S(37, 2.65), -25, "wood settles", 0, 0.9);
bell(DUR - 0.14, -11, "the far bell on the last frame (cuts the flute)", { far: 1, len: 1.0, take: 0 });
// ==== SCORE (flute.py stems; mean dBFS before the dip; `dip` dB under every line)
stem("held-1-3", -22, { why: "held A4 thins, shakes, breaks", dip: 13 }); stem("scratch-1-3", -29, { why: "violins scratch G#+A, rise", dip: 13 }); stem("bite-3", -17, { why: "low string bite on the drink" });
stem("tune-4", -27, { why: "four notes: I call this one Dad" }); stem("plucks-5-7", -25, { why: "low uneven plucks" }); stem("wrong-5", -23, { why: "wrong note: corner 1" }); stem("wrong-6", -23, { why: "wrong note: corner 2" });
stem("cluster-7", -26, { why: "cluster grows toward the braid" }); stem("scrape-8", -23, { why: "bowed scrape, the paper swings" });
stem("held-9-10", -26, { why: "held A4 again, cut at paper off" }); stem("climb-9-10", -27, { why: "cello climbs half steps" });
stem("tune-11", -24, { why: "warm flute, bars 1-2" }); stem("warm-12-13", -30, { why: "warm strings under the tune" }); stem("line-15-16", -26, { why: "one low string line" });
stem("flute-17", -25, { why: "flute short of breath" }); stem("cold-17", -33, { why: "cold string, grey creeps" }); stem("flute-18", -25, { why: "flute alone, slow" }); stem("chord-19", -25, { why: "one warm chord on Sparrow" });
stem("tune-20", -20, { why: "the tune, only time beautiful", dip: 8 }); stem("strings-20", -29, { why: "warm strings under" }); stem("horror-22", -16, { why: "rising horror cluster, jaw", dip: 4 });
stem("held-23-24", -28, { why: "held A4 thinner" }); stem("trem-23-24", -31, { why: "trembling strings" }); stem("hit-25", -17, { why: "hit on head turn" }); stem("land-26", -19, { why: "strings, a step higher each landing" });
stem("climb-27", -22, { why: "strings climb with the breath" }); stem("broken-29", -25, { why: "low broken cello" }); stem("drive-30", -22, { why: "strings drive" });
stem("held-31", -33, { why: "held A4 almost gone" }); stem("hit-32", -12, { why: "hardest hit: brass + basses" }); stem("broken-33", -27, { why: "bar 1 broken, very low" });
stem("warm-34", -28, { why: "warm strings bar 1" }); stem("wrong-34", -27, { why: "one wrong note" }); stem("tune-36", -25, { why: "flute bar 1 + the held A to the end" });

// ---- three buses: voices (gently compressed) | music | rest (beds + sounds); music and rest duck under the voices
const k = ins.length / 2, pre = `${OUT}/premaster.wav`, rest = `${OUT}/premaster-novoice.wav`, mus = `${OUT}/premaster-music.wav`;
const mix = (idx, o) => `${idx.map((i) => `[a${i}]`).join("")}amix=inputs=${idx.length}:normalize=0,apad=whole_dur=${DUR.toFixed(2)}${o}`;
const DUCK = "sidechaincompress=threshold=0.02:ratio=2.6:attack=15:release=220:makeup=1";
const graph = f.join(";") + ";" + mix(bus.v, ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2,asplit=3[v][sc1][sc2]") + ";" + mix(bus.m, "[m0]") + ";" + mix(bus.s, "[s0]") +
  `;[m0][sc1]${DUCK}[m1];[s0][sc2]${DUCK}[s1];[m1]asplit=2[m][mo];[m][s1]amix=inputs=2:normalize=0,highpass=f=50,asplit=2[r][ro];[v][r]amix=inputs=2:normalize=0,atrim=0:${DUR.toFixed(3)}[out];[ro]atrim=0:${DUR.toFixed(3)}[rest];[mo]highpass=f=50,atrim=0:${DUR.toFixed(3)}[music]`;
ff(...ins, "-filter_complex", graph, "-map", "[out]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", pre, "-map", "[rest]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", rest, "-map", "[music]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", mus);
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
const TARGET = -14.5; let gain = TARGET - loud(pre).I, m = null;
for (let p = 0; p < 5; p++) { ff("-i", pre, "-af", `volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.80:attack=3:release=60:level=false,aresample=44100,afade=t=out:st=${(DUR - 0.01).toFixed(3)}:d=0.01`, "-ar", "44100", "-ac", "1", mixPath); m = loud(mixPath); if (Math.abs(m.I - TARGET) < 0.25 && m.TP <= -1.5) break; gain += TARGET - m.I - (m.TP > -1.5 ? 0.3 : 0); }
// ---- the cue table
rows.sort((a, b) => a[1] - b[1]);
console.log("mix", mixPath, `${dur(mixPath).toFixed(2)} s, inputs ${k} (${bus.v.length} voices, ${bus.m.length} music, ${bus.s.length} sound),`, missing.size ? "MISSING: " + [...missing].join(",") : "all sounds present", `| ${m.I} LUFS, true peak ${m.TP} dBTP`);
console.log(`CUES ${rows.length}: id | time | level | reason`); for (const r of rows) console.log(`  ${r[0].padEnd(24)} ${r[1].toFixed(2).padStart(7)}  ${String(r[2]).padStart(6)}  ${r[3]}`);
// ---- checks: every line vs the rest in 1-4 kHz (>= 6 dB, the girl 7), music vs voice, named silences, RMS per second
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = []) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1) => { let s = 0, n = 0; for (let i = Math.round(t0 * SR); i < Math.min(a.length, Math.round(t1 * SR)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], xm = pcm(mixPath, bp), xr = pcm(rest, bp), xu = pcm(mus, bp), full = pcm(mixPath), fr = pcm(rest), out = [], mg = [];
for (const id of ORDER) { const l = LINE[id]; out.push([id, l.spk, (rms(xm, l.at, l.end) - rms(xr, l.at, l.end) - gain).toFixed(1), rms(full, l.at, l.end).toFixed(1)]); mg.push([id, (rms(xm, l.at, l.end) - rms(xu, l.at, l.end) - gain).toFixed(1)]); }
console.log("line: dB over music+sounds (1-4 kHz) / level:", out.map((o) => `${o[0]}${o[1]} ${o[2]}/${o[3]}`).join("  "));
console.log("under 6 dB (G/S/narrator 7):", out.filter((o) => +o[2] < (o[1] === "G" || o[1] === "S" ? 7 : 6)).map((o) => `${o[0]}=${o[2]}`).join(" ") || "none");
console.log("music vs voice (1-4 kHz), under 8 dB:", mg.filter((o) => +o[1] < 8).map((o) => `${o[0]}=${o[1]}`).join(" ") || "none", "| min", Math.min(...mg.map((o) => +o[1])).toFixed(1));
const sil = [["11 start", S(11, 0.22), S(11, 0.68), S(11, -1.0)], ["14 +0.1", S(14, 0.16), W("L13", "Don't", -0.02), S(14, -1.0)], ["22 +0.5", S(22, 0.56), S(22, 0.88), S(22, -0.5)], ["32-33 hole", S(32, 0.95), S(33, -0.53), S(32, -0.3)]];
console.log("named silences (music+sounds bus, dB under the second before; >= 20):", sil.map(([n, a, b, c]) => `${n} ${(rms(fr, c, c + 1) - rms(fr, a, b)).toFixed(1)} (with voices ${(rms(full, c, c + 1) - rms(full, a, b)).toFixed(1)})`).join(" | "));
const per = []; for (let t = 0; t + 1 <= DUR + 0.01; t++) per.push(rms(full, t, t + 1).toFixed(0)); console.log("RMS per second (dBFS):", per.join(" "));
writeFileSync(`${OUT}/mix-cues.txt`, rows.map((r) => `${r[0]}\t${r[1].toFixed(2)}\t${r[2]}\t${r[3]}`).join("\n"));
if (TJ.draft?.length) console.log("DRAFT voices:", TJ.draft.join(" "));

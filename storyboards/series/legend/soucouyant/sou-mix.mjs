// Sound mix for The Soucouyant: voices + score (sound/score.py) + real effects -> mix at the board's 1x clock, stereo.
// REBUILD after a new timing, from the repo root, nothing typed by hand:
//   python3 storyboards/series/legend/soucouyant/make-timing.py                                     # takes -> out/legend-sou/vo + timing.json
//   nice -n 19 /tmp/vv/bin/python storyboards/series/legend/soucouyant/sound/score.py              # timing.json -> sound/{song,strings,drum}.ogg + score.json (its header says where the instruments come from)
//   nice -n 19 node storyboards/series/legend/soucouyant/sou-mix.mjs                               # -> /mnt/project-files/videos/folklore-legend/soucouyant/sound/mix-1x.wav (or [out.wav]); prints the checks; TABLE=1 prints every sound
// (tools/pick-voices.py writes the takes first; sound/cuts.py made sound/fx once.) Nothing here is a typed board time: shots, framings, cues and words come from timing.json. A missing wav is skipped and named.
// EMBERS AND BREATH ARE HER: one fire that breathes. THE COUNTING SONG IS THE FILM. THE ONLY SILENCE is shot 27 (a very faint night stays).
// Buses: vo | cnt (the low counting voices) | mus (song, strings, drum) | re (effects) | bed (fire, night, crickets) | night (the faint night that never stops). Under each line the band 0.9-5 kHz of everything else steps back until the line is 6 dB over the rest (1-4 kHz).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness (LUFS), all measured. All sounds CC0 or our own generator (assets/sfx, sound/cuts.py).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), SC = J("sound/score.json"), FI = J("sound/fx.json"), Q = TJ.cues;
const sum = (v) => v.reduce((a, b) => a + b, 0);
if (Math.abs(SC.end - TJ.end) > 1e-6 || Math.abs(SC.stamp - sum(Object.values(TJ.lines).map((l) => l.voEnd)) - sum(Object.values(Q).flat())) > 0.02) throw new Error("score.json belongs to another timing: run sound/score.py first");
const BASE = "/mnt/project-files/videos/folklore-legend/soucouyant";
const [mixPath = `${BASE}/sound/mix-1x.wav`] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TMP = "out/legend-sou/mix", VO = "out/legend-sou/vo", VOT = `${BASE}/vo-takes`; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, BLACK = TJ.black, PRE = 0.1, CUTAT = BLACK - PRE, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => { const f = SH[n].framings?.find((f) => f[0] === k); if (!f) throw new Error(`shot ${n}: no framing ${k}`); return f[1] + s; };
const word = (id, w) => { const L = TJ.lines[id].words, lc = w.toLowerCase(), r = L.find((v) => v[0].toLowerCase().replace(/[.,!?]/g, "") === lc) ?? L.find((v) => v[0].toLowerCase().startsWith(lc)); if (!r) throw new Error(`${id}: no word ${w}`); return r; };
const W = (id, w, s = 0) => word(id, w)[1] + s, VE = (id, s = 0) => TJ.lines[id].voEnd + s, VO0 = (id, s = 0) => TJ.lines[id].voiced[0][0] + s;
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 28 });
const lin = (d) => Math.pow(10, d / 20), lv = new Map(), silent = new Set();
const level = (file, pre, a = 0, len = 0) => {
  const key = [file, pre, a, len].join("|"); if (lv.has(key)) return lv.get(key);
  const t = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...(a > 0.0005 ? ["-ss", a.toFixed(4)] : []), "-i", file, ...(len ? ["-t", String(len)] : []), "-af", `aformat=channel_layouts=mono,${pre}volumedetect`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  if (!/max_volume/.test(t)) throw new Error(`level: ${file} ${pre}\n${t.slice(-600)}`);
  const g = (k) => parseFloat((t.match(new RegExp(`${k}_volume: (-?[\\d.]+) dB`)) || [])[1] ?? "-91"), o = { peak: g("max"), mean: g("mean") }; lv.set(key, o);
  if (o.peak < -60) silent.add(`${file}@${a}`); return o;
};
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
for (const id of ORDER) LINE[id] = { id, spk: TJ.lines[id].who, at: TJ.lines[id].at };
const TAKE = (id) => `${VO}/${id}.wav`, HAVE = ORDER.filter((id) => !(TJ.draft ?? []).includes(id) && existsSync(TAKE(id))), MISSING = ORDER.filter((id) => !HAVE.includes(id));
const ins = [], f = [], bus = [], rows = []; let BUS = "vo";
// p = place from -1 (left) to 1 (right); "st" = the file is stereo and stays so
const add = (file, t0, chain, p = 0) => {
  const lead = Math.max(0, -t0); ins.push("-i", file); const k = ins.length / 2 - 1; bus.push(BUS);
  const cut = lead ? `,atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS` : "", late = `adelay=${Math.round(Math.max(0, t0) * 44100)}S:all=1`;
  if (p === "st") f.push(`[${k}:a]aformat=channel_layouts=stereo,aresample=44100,${chain}${cut},${late}[a${k}]`);
  else { const a = (p + 1) * Math.PI / 4; f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${cut},${late},pan=stereo|c0=${(Math.cos(a) * Math.SQRT2).toFixed(3)}*c0|c1=${(Math.sin(a) * Math.SQRT2).toFixed(3)}*c0[a${k}]`); }
  return k;
};
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`, HP = (h) => `highpass=f=${h},`, LP = (h) => `lowpass=f=${h},`;

// ---- the lines: all clear, full, close, equally loud. Gran never gets a monster effect
const FULL = "equalizer=f=300:t=o:w=1.4:g=1.2,equalizer=f=2600:t=o:w=1.4:g=1.8,highshelf=f=7000:t=q:w=0.7:g=-1.5,";
const lufs = (file, pre) => { const k = `I|${file}|${pre}`; if (lv.has(k)) return lv.get(k); const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `${pre}apad=pad_dur=0.5,ebur128`, "-f", "null", "-"], { encoding: "utf8" }).stderr, v = parseFloat(e.slice(e.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)[1]); lv.set(k, v); return v; };
const UP = { L13: 1.2, L14: 1, L25: 1.6, L27: 1.4 };      // short words and the street measure loud for how they sound
for (const id of HAVE) {
  const p = TAKE(id), st = LINE[id].spk === "C", pre = `${st ? "" : "aformat=channel_layouts=mono,"}highpass=f=75,${st ? "equalizer=f=2600:t=o:w=1.4:g=1.5," : FULL}`;
  add(p, LINE[id].at, `${pre}volume=${(-19 + (UP[id] ?? 0) - lufs(p, pre)).toFixed(2)}dB,alimiter=limit=0.9:level=false`, st ? "st" : 0);
}
const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const under = (dip) => `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => { const s = Math.max(0, a - 0.14); return `min(clip((t-${s.toFixed(3)})/0.12,0,1),clip((${(b + 0.22).toFixed(3)}-t)/0.2,0,1))`; }).join("+")}))`;
BUS = "mus"; for (const [k, db, dip] of [["song", 1, 1], ["strings", 0, 3], ["drum", 0, 2]]) add(`${D}sound/${k}.ogg`, 0, `volume='${(lin(db) / SC.scale[k]).toFixed(4)}*${under(dip)}':eval=frame`, "st");

// ---- one sound: peak in dBFS, its loudest moment at t (on = its start at t)
const FX = (n) => `${D}sound/fx/${n}.ogg`;
const src = (id, take) => id.startsWith("fx:") ? { file: FX(id.slice(3)), skip: 0, hit: FI[id.slice(3)].hit, sec: FI[id.slice(3)].sec } : shelf(id, take);
const to = (b) => { BUS = b; }; to("re");
// where the attack of a sound lies: its steepest rise (4 ms windows), looked for up to a little past its loudest moment; a hit puts THAT on the cue
const ATT = new Map();
const attack = (file, skip, hitAt, pre) => {
  const key = [file, skip, hitAt, pre].join("|"); if (ATT.has(key)) return ATT.get(key);
  const r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1, len = Math.max(0.05, (hitAt - skip) / sp + 0.08);
  const b = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-af", `aformat=channel_layouts=mono,aresample=44100,atrim=start=${(+skip).toFixed(4)},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},highpass=f=200`, "-f", "f32le", "-"], { maxBuffer: 1 << 28 });
  const x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), h = 176, e = (i) => { let s = 0; for (let j = Math.max(0, i); j < i + h && j < x.length; j++) s += x[j] * x[j]; return Math.sqrt(s / h); };
  let best = 0, at = 0; for (let i = -h; i < x.length - h; i += 44) { const d = e(i + h) - e(i); if (d > best) { best = d; at = i + h; } }
  const v = Math.max(0, at / 44100 + 0.001); ATT.set(key, v); return v;
};
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.2, fi = 0, stop = 0, on = false, p = 0, post = "" } = {}) => {
  const s = src(id, take), file = s.file, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1; let skip = s.skip, way = 0;
  if (!on) { way = attack(file, skip, s.hit, pre); if (way > len * 0.6) { const lead = Math.min(0.06, len * 0.25); skip += (way - lead) * sp; way = lead; fi ||= 0.005; } }
  const t0 = t - way; let L = Math.min(len, (s.sec - skip) / sp);
  if (stop) L = Math.min(L, stop - t0); if (L <= 0.02 || t0 > DUR) return;
  const m = level(file, pre, skip, L * sp), fd = Math.min(fo, L);
  add(file, t0, `atrim=start=${(+skip).toFixed(4)},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},${fi ? `afade=t=in:d=${fi},` : ""}afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB${post}`, p);
  rows.push([id, t.toFixed(2), `${db}`]);
};
// a bed: chunks of one or more files, crossfaded, no audible loop; db = mean
let bedK = 0;
const bed = (names, a, b, db, { pre = "", fi = 0.3, fo = 0.3, p = 0 } = {}) => {
  if (b - a < 0.2) return; const X = Math.min(0.8, (b - a) / 3), chunks = []; let t = a, i = 0;
  while (t < b - 0.05) {
    const [id, take] = names[(bedK + i) % names.length], s = src(id, take), L = s.sec, want = Math.min(b - t, L - 0.1), ss = Math.max(0, Math.min(L - want - 0.05, ((bedK * 3.7 + i * 5.3) % Math.max(0.1, L - want))));
    chunks.push([s.file, ss, t, want]); if (t + want >= b - 0.05) break; t += want - X; i++;
  }
  chunks.forEach(([file, ss, t0, len], k) => {
    const m = level(file, pre, ss, len), i0 = k ? X : fi, o = k < chunks.length - 1 ? X : fo;
    add(file, t0, `atrim=start=${ss.toFixed(3)},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${i0}:curve=qsin,afade=t=out:st=${Math.max(0, len - o).toFixed(3)}:d=${o}:curve=qsin,volume=${(db - m.mean).toFixed(2)}dB,alimiter=limit=${Math.max(0.0625, Math.min(1, lin(db + 20))).toFixed(4)}:attack=1:release=40:level=false`, p);
  });
  bedK++; rows.push(["bed " + names[0][0], `${a.toFixed(2)}-${b.toFixed(2)}`, `${db}`]);
};
// HER BREATH: the fire swells and crackles on the way in (tin), and is almost gone on the way out (tout)
let emK = 0;
const inhale = (at, tin, tout, db, { p = 0, floor = 0.07, crackle = true, start = 0, stop = 0, from = null, soft = true } = {}) => {
  const file = FX("embers"), L0 = tin + tout, L = stop ? Math.min(L0, stop - at) : L0, ss = from ?? (emK * 4.3) % Math.max(0.5, FI.embers.sec - L0 - 0.2), m = level(file, "", ss, L0);
  const env = `${floor}+${(1 - floor).toFixed(3)}*if(lt(t+${start},${tin.toFixed(3)}),pow(clip((t+${start})/${tin.toFixed(3)},0,1),1.4),pow(clip(1-(t+${start}-${tin.toFixed(3)})/${tout.toFixed(3)},0,1),2))`;
  if (L - start > 0.05) add(file, at, `atrim=start=${ss.toFixed(3)},asetpts=PTS-STARTPTS,atrim=0:${(L - start).toFixed(3)},${soft ? "afade=t=in:d=0.006," : ""}afade=t=out:st=${Math.max(0, L - start - 0.03).toFixed(3)}:d=0.03,volume=${(db - m.peak).toFixed(2)}dB,volume='${env}':eval=frame`, p);
  emK++; rows.push(["embers in", at.toFixed(2), `${db}`]);
  if (crackle && at + tin * 0.8 - start < (stop || 1e9)) one(`fx:crack${emK % 4}`, at + Math.max(0.02, tin * 0.75 - start), db - 6, 0.6, { p: p + 0.15, pre: rate(1.15) });
};
const cloth = (t, db, k = 0, len = 0.5, p = 0, pre = "") => one(["vl-cloth-throw", "iz-cloth", "s2-sheet", "mp-rustle", "bb-cloth"][k % 5], t, db, len, { take: k >> 1, on: true, fi: 0.015, pre: "highpass=f=180," + pre, p });
const grain = (t, db, k = 0, p = 0, r = 1) => one(`fx:grain${k % 8}`, t - 0.004, db, 0.07, { on: true, pre: rate(r), fo: 0.02, p });
const knees = (t, db, p = 0, heavy = 0, dull = "") => { one("fx:rice-splash", t, db, 0.9 + 0.4 * heavy, { pre: (heavy ? rate(0.72) : "") + dull, p, fo: 0.5 }); cloth(t - 0.1, db - (heavy ? 18 : 7), 3, 0.45, p); one("sand-throw", t + 0.022, db - 7, 0.7, { take: 1, pre: rate(0.7) + LP(2500), p }); grain(t, db + (heavy ? 1 : -1), 5, p, 0.7); if (heavy) one("fx:rice-splash", t + 0.012, db - 1, 0.5, { pre: rate(0.45) + LP(700), p, fo: 0.3 }); };
const lantern = (t, db, p = 0, r = 1) => one("fx:lantern-creak", t, db, 0.8, { pre: rate(r), p, fo: 0.3 });
const HITS = [], hit = (name, t) => HITS.push([name, t]);      // what the checks measure: [name, board time]
const STOP27 = Q.stop27, OPEN28 = Q.open28[0] - 0.012;

// ==== 1-3: embers LOUD and close; she breathes in them
to("bed");
{ const br = Q.breath1;
  inhale(0, 1.3, 1.5, -5, { start: 0.95, from: 1, soft: false });                                   // frame 0 already near the top of a breath
  one("door-creak-real", S(1, 0) + 1.82, -17, 0.9, { take: 0, on: true, fi: 0.04, fo: 0.4, p: -0.35 });   // 1B: the boy opens the door a crack
  inhale(br - 0.35, 1.0, 1.0, -4); inhale(S(2, 0.05), 1.1, 0.8, -7); inhale(Q.crumble2[0] - 0.25, 0.7, 0.7, -8, { stop: Q.suck2[0] + 0.3 });
  inhale(S(3, 0.05), 1.2, 0.8, -11, { p: 0.15 }); inhale(Q.mark3[0] - 0.2, 0.7, 0.7, -9, { p: 0.15, stop: E(3) }); }
const LOW = -29, lowGain = LOW - level(FX("embers"), "", 1, 2.5).mean;      // the glow under her breaths in 1-2
add(FX("embers"), 0, `atrim=start=1,asetpts=PTS-STARTPTS,atrim=0:${(Q.suck2[0] + 0.2).toFixed(3)},afade=t=out:st=${(Q.suck2[0] - 0.1).toFixed(3)}:d=0.3,volume=${lowGain.toFixed(2)}dB`);
to("re");
{ const [a, b] = Q.fold1; one("fx:sip", a + 0.3, -17, 0.5, { pre: rate(0.55) + LP(2600) }); cloth(a + 0.02, -8, 4, 1.0, -0.15, rate(0.7)); one("vl-cloth-throw", a + 0.22, -9, 0.6, { take: 1, pre: rate(0.62) + LP(3500), p: -0.1 }); cloth(b - 0.6, -10, 3, 0.9, 0.1, rate(0.75)); one("splat", b - 0.45, -18, 0.3, { pre: rate(0.65) + LP(2000) }); one("vl-cloth-throw", b - 0.42, -10, 0.55, { take: 3, pre: rate(0.6) + LP(3000), p: 0.05 }); hit("fold1", a + 0.22); }
one("fx:breath0", Q.breath1, -9, 0.95, { on: true, pre: rate(1.2) + HP(200), fi: 0.25, fo: 0.15 }); 
// 2: the crust cracks at every move; sparks; the fire is sucked through the keyhole and is gone
[[Q.stand2, -7, 0, -0.2], [Q.stand2 + 0.42, -10, 1, 0.2], [Q.crumble2[0], -5, 2, -0.1], [Q.crumble2[1] - 0.22, -7, 1, 0]].forEach(([t, db, k, p]) => { one(`fx:crack${k}`, t, db, 0.75, { p }); hit(`crust ${t.toFixed(2)}`, t); });
one("fx:spray", Q.crumble2[0] + 0.02, -10, 1.3, { on: true, fo: 0.5 });
{ const [a, b] = Q.suck2, len = b - a, r = Math.max(0.8, Math.min(1.25, FI.suck.sec / len)), real = FI.suck.sec / r; one("fx:suck", b - real, -3.5, real, { on: true, pre: rate(r), fo: 0.008, stop: b }); }
// 3: a flame hanging low and fluttering over a sleeping woman; her quiet breath; a wet small sip and a sizzle
{ const [a, b] = [Q.hover3, E(3)]; to("bed"); bed([["oven-roar", 0], ["oven-roar", 1]], a, b, -27, { pre: "highpass=f=110," + LP(750) + "tremolo=f=11:d=0.7,", fi: 0.25, fo: 0.03, p: 0.15 }); to("re");
  one("fx:breath1", a + 0.15, -21, 1.7, { on: true, pre: HP(150), fi: 0.3, fo: 0.4, p: -0.35 }); one("fx:breath2", a + 1.9, -22, b - a - 1.95, { on: true, pre: HP(150), fi: 0.3, fo: 0.3, p: -0.35 });
  const m = Q.mark3[0]; one("fx:sip", m, -11, 0.55, { p: 0.15 }); one("cg-iron-hiss", m + 0.22, -17, 0.9, { take: 1, on: true, pre: HP(1500), fi: 0.02, fo: 0.5, p: 0.2 }); hit("mark3", m); }
// 4: grains trickle on skin and wood
{ const [a, b] = Q.trickle4; one("fx:rice-trickle", a, -15, b - a - 0.05, { on: true, fi: 0.15, fo: 0.15, p: 0.1 }); for (let i = 0, t = a + 0.12; t < b - 0.1; i++, t += 0.19 + 0.13 * ((i * 7) % 5) / 4) grain(t, -15 - (i % 3) * 2, i, -0.3 + 0.15 * (i % 5), 0.85 + 0.07 * (i % 4)); }
// 6: the salt hisses loud; he gasps; a fistful scatters over the floorboards
{ const h = Q.hiss6; one("fx:salt-hiss", h, -5, Q.drop6[0] - h + 0.15, { on: true, fi: 0.006, fo: 0.3 }); hit("hiss6", h);
  const g = `${VOT}/L506.wav`; if (existsSync(g)) { const pre = "aformat=channel_layouts=mono,highpass=f=90,"; to("cnt"); add(g, Q.gasp6, `${pre}volume=${(-20 - lufs(g, pre)).toFixed(2)}dB,alimiter=limit=0.9:level=false`, 0.05); to("re"); } else one("iz-gasp", Q.gasp6, -10, 0.8, { on: true });
  const [a, b] = Q.drop6; one("tk-salt", a, -5, 1.4, { take: 0, p: 0.1, fo: 0.4 }); one("hs-salt-grains", a + 0.22, -9, b - a - 0.2, { take: 0, on: true, fo: 0.4, p: -0.15 }); one("sand-throw", a + 0.02, -11, 0.9, { take: 0, p: -0.1 }); [0.16, 0.27, 0.33, 0.48, 0.55, 0.71, 0.93].forEach((d, i) => grain(a + d, -11 - i, i, -0.4 + 0.13 * i, 1.2)); hit("drop6", a); }
// 7: embers very faint under her; gap7 a little nearer
to("bed"); inhale(S(7, 0.05), 1.3, 1.1, -24, { crackle: false }); inhale(Q.gap7[0] - 0.2, 0.75, 0.9, -19, { floor: 0.12 }); inhale(Q.stroke7[0] + 0.7, 1.4, 1.5, -21, { stop: E(7) });
bed([["fx:embers", 0]], S(7), E(7), -44, { fi: 0.4, fo: 0.05 });
// 8: MORNING: a cock far off, birds, cups; embers still very faint under her
inhale(F(8, "B"), 1.4, 1.4, -27, { crackle: false }); inhale(Q.button8 - 0.3, 0.8, 0.9, -25, { crackle: false });
bed([["iz-birds", 0], ["iz-birds", 1]], S(8), S(9), -33, { pre: HP(1200), fi: 0.012, fo: 0.2, p: 0.35 });
bed([["iz-birds", 1], ["s2-larks", 1]], S(9), S(11), -40, { pre: HP(1200), fi: 0.2, fo: 0.8, p: -0.35 });
bed([["fx:street-far", 0]], S(9), E(10, 0.3), -41, { fi: 0.3, fo: 0.8, pre: HP(180), p: 0.2 });
to("re"); one("fx:rooster", S(8, 0.08), -13, 2.4, { on: true, pre: LP(4200), p: -0.5 }); one("bs-cups", S(8, 0.55), -18, 0.8, { take: 0, p: 0.3 }); one("bs-cups", F(8, "B", 0.5), -20, 0.6, { take: 1, p: 0.3 }); cloth(Q.button8 - 0.5, -18, 2, 0.4); one("fx:button-snap", Q.button8, -5, 0.35, { pre: HP(700) }); grain(Q.button8 + 0.004, -13, 2, 0, 1.3); hit("button8", Q.button8);
// 9: a broom; a sleeve pulled fast
one("broom-sweep", S(9, 0.05), -19, F(9, "B") - S(9) + 0.2, { on: true, fi: 0.05, fo: 0.3, p: -0.4 }); { const [a] = Q.sleeve9; one("vl-cloth-throw", a, -5, 0.45, { take: 2, pre: rate(1.25) }); cloth(a - 0.02, -10, 2, 0.35, 0.1, rate(1.4)); hit("sleeve9", a); }
// 10: cloth tugs, one by one; her arm
Q.tug10.forEach((t, i) => { one("vl-cloth-throw", t, -8 - (i % 2) * 2, 0.45, { take: 4 + i, pre: rate(1.1 - 0.08 * i), p: [-0.5, 0.45, -0.2, 0.55][i % 4] }); hit(`tug10.${i + 1}`, t); }); cloth(Q.arm10, -14, 3, 0.8);
// 11: a knife through sacking; RICE POURS on the road; crickets begin
{ const c = Q.cut11; one("knife-draw", c, -12, 0.6, { take: 1, pre: rate(1.2) }); one("s2-tear", c, -5, 0.9, { take: 0, pre: rate(0.8) }); hit("cut11", c);
  const [a, b] = Q.pour11; one("fx:rice-splash", a, -3.5, 1.4, { fo: 0.6 }); let t = a; for (let i = 0; t < b - 0.7; i++) { const L = Math.min(5.5, b - t); one("fx:rice-pour", t, -6, L, { on: true, fi: i ? 0.5 : 0.02, fo: 0.5, p: i % 2 ? 0.2 : -0.15, stop: b + 0.25 }); t += L - 0.5; }
  one("sand-throw", a + 0.05, -13, 0.9, { take: 2, pre: rate(0.8) }); hit("pour11", a); }
to("bed"); bed([["fx:crickets", 0]], Q.pour11[0] + 1.2, S(13), -37, { fi: 1.0, fo: 0.02 }); bed([["fx:crickets", 0]], S(13), Q.swing13, -38, { fi: 0.02, fo: 0.02 }); bed([["fx:crickets", 0]], Q.swing13, Q.look15, -32, { fi: 0.02, fo: 0.006 });
bed([["fx:night", 0]], S(11), S(27), -47, { fi: 0.5, fo: 0.05 });
to("re");
// 12: lanterns creak, small flames, a crowd holding its breath; two old bare feet; she breathes out, a few with her
lantern(S(12, 0.3), -17, -0.5, 0.85); lantern(S(12, 2.1), -20, 0.55, 1.0); lantern(F(12, "B", 1.5), -21, -0.3, 0.75); one("iz-flame", S(12, 0.9), -21, 0.9, { take: 1, p: 0.4 }); one("iz-flame", F(12, "C", 0.2), -22, 0.6, { take: 2, p: -0.5 });
one("fx:breath-crowd", S(12, 0.1), -25, 1.4, { on: true, fi: 0.4, fo: 0.6 });
Q.step12.forEach((t, i) => { one("iz-barestep", t, -8, 0.5, { take: i, pre: rate(0.85), p: -0.1 + 0.2 * i }); one("step-grass", t + 0.008, -17, 0.3, { take: i, pre: LP(3000) }); hit(`step12.${i + 1}`, t); });
one("fx:breath-crowd", Q.breath12, -10, 1.8, { on: true, fi: 0.08, fo: 0.6 }); hit("breath12", Q.breath12 + 0.2);
// 13: fifteen lanterns swing round at once, a whoosh of air; then only crickets
{ const t = Q.swing13; [[0, -9, -0.8, 1.0], [0.012, -10, 0.7, 0.8], [0.03, -11, -0.3, 1.2], [0.045, -10, 0.35, 0.7], [0.07, -13, -0.6, 0.95], [0.1, -14, 0.85, 1.1], [0.16, -16, 0.1, 0.65]].forEach(([d, db, p, r]) => lantern(t + d + 0.04, db, p, r));
  one("metal-clank", t + 0.03, -15, 0.7, { pre: HP(800), fo: 0.4, p: -0.3 }); one("wind-gust", t + 0.05, -8, 1.0, { pre: rate(1.5) + HP(250), fo: 0.5 }); one("vl-cloth-throw", t, -12, 0.45, { take: 5, pre: rate(0.7) }); hit("swing13", t); }
// 14: steps on dirt, nearer and nearer
Q.steps14.forEach((t, i) => { const db = -14 + 4 * i; one("step-grass", t, db, 0.35, { take: i, pre: rate(0.8), p: 0.25 - 0.2 * i }); one("iz-barestep", t - 0.004, db - 4, 0.3, { take: i, pre: rate(0.8) + LP(3500), p: 0.25 - 0.2 * i }); one("sand-throw", t + 0.01, db - 12, 0.25, { take: 1, pre: LP(3000) }); hit(`steps14.${i + 1}`, t); });
// 15: the crickets stop; embers flare under her dress; three dry clicks of a finger
to("bed"); inhale(Q.look15 - 0.05, 0.45, Q.foot15 - Q.look15 + 0.5, -8, { floor: 0.12 }); inhale(Q.twitch15[2] + 0.45, 1.0, 1.0, -24, { crackle: false, stop: E(15) }); to("re");
cloth(Q.foot15 - 0.15, -22, 2, 0.4);
Q.twitch15.forEach((t, i) => { one("fx:knuckle", t - 0.005, -5 - (i === 1 ? 1 : 0), 0.11, { on: true, pre: rate(1.15), p: 0.1 }); hit(`twitch15.${i + 1}`, t); });
// 16: he falls into the rice
knees(Q.kneel16, -4); hit("kneel16", Q.kneel16); [0.05, 0.14, 0.2, 0.33, 0.41].forEach((d, i) => grain(Q.kneel16 + d, -10 - i, i + 3, -0.5 + 0.25 * i, 1.1)); for (let i = 0, t = Q.pick16; t < S(17) - 0.05; i++, t += 0.29) grain(t, -12, i, -0.15 + 0.1 * (i % 3));
// 17: his counting in his fingers; lanterns; the embers go away behind him
for (const [, a] of TJ.lines.L17.words) { grain(a + 0.03, -6, Math.round(a * 7) % 8, -0.1); grain(a + 0.11, -12, Math.round(a * 11) % 8, 0.1); }
{ const t = Q.swing17; [[0, -12, -0.7, 0.9], [0.05, -13, 0.6, 0.75], [0.11, -15, -0.2, 1.15], [0.2, -17, 0.8, 0.85]].forEach(([d, db, p, r]) => lantern(t + d, db, p, r)); one("wind-gust", t + 0.1, -15, 0.8, { pre: rate(1.4) + HP(300) }); hit("swing17", t); }
{ const [a, b] = Q.dark17; to("bed"); inhale(a - 0.2, 0.5, b - a + 0.3, -12, { p: 0.45 }); to("re"); }
// 18: laughter of three or four men; from back18 her song in his fingers: one dry click of rice for every syllable, faster to 20
one("men-laugh", S(18, 0.12), -14, 2.6, { take: 0, on: true, pre: HP(200), fi: 0.03, fo: 0.8, p: 0.3 }); cloth(Q.rise18, -15, 3, 0.7);
SC.clicks.forEach(([t, syl], i) => { const strong = [0, 3, 4, 7].includes(syl), u = i / Math.max(1, SC.clicks.length - 1); grain(t, (strong ? -6 : -10) + 2 * u, syl, syl % 2 ? 0.14 : -0.14); if (strong) hit(`click ${t.toFixed(2)}`, t); });
cloth(Q.pull19, -12, 2, 0.4); one("leather-rub", Q.pull19 + 0.05, -20, 0.6, { on: true, fi: 0.03 });
// 20: a thread snaps like a small shot, the button rings through the air, hits the road, rolls, falls over
{ const b = Q.burst20, l = Q.land20; one("fx:button-snap", b, -2, 0.35, { pre: HP(300) }); one("s2-string", b, -5, 0.25, { take: 1, pre: rate(1.3) }); one("fx:knuckle", b - 0.005, -7, 0.1, { on: true, pre: rate(1.5) }); hit("burst20", b);
  one("s2-ring", b + 0.01, -14, Math.max(0.3, l - b - 0.02), { take: 0, on: true, pre: rate(1.6), fo: 0.15, p: 0.2 });
  one("coin-wood", l, -7, 2.0, { take: 0, on: true, pre: rate(1.35) + HP(500), fo: 0.3, p: 0.3 }); grain(l, -8, 1, 0.3, 0.6); hit("land20", l); }
// 21: the empty road: wind, night; lanterns and feet come nearer
to("bed"); bed([["wind-gust", 0]], S(21), S(22, 0.4), -38, { pre: HP(150) + LP(2500), fi: 0.8, fo: 0.8 }); to("re");
cloth(Q.turn21, -17, 1, 0.5);
{ const [a, b] = Q.close21; let i = 0; for (let t = a; t < b - 0.1; t += 0.3, i++) { one("step-grass", t, -17 + 2.2 * i, 0.3, { take: i, pre: rate(0.85), p: i % 2 ? 0.45 : -0.45 }); if (i % 2 === 0) lantern(t + 0.12, -18 + 2 * i, i % 4 ? 0.6 : -0.6, 0.8 + 0.1 * (i % 3)); } }
// 22: her knees in the rice; embers; the crowd growls without words
knees(Q.kneel22[0], -10, -0.1); knees(Q.kneel22[1], -12, -0.1); hit("kneel22", Q.kneel22[0]); cloth(Q.take22, -15, 2, 0.5);
to("bed"); inhale(Q.kneel22[0] + 0.1, 1.1, 1.0, -17, { p: -0.15 }); inhale(Q.kneel22[0] + 2.3, 1.0, 1.0, -19, { p: -0.15, stop: Q.look23 });
{ const [a] = Q.reach22; bed([["fx:growl", 0]], a, Q.look23, -23, { fi: 1.2, fo: 0.008 }); }
to("re"); one("fx:growl", Q.look23 - 1.0, -10, 1.0, { on: true, fi: 0.5, fo: 0.01, stop: Q.look23, pre: rate(1.1), p: 0.3 });
// 23: the drum stops; the SAME three clicks; knees
Q.twitch23.forEach((t, i) => { one("fx:knuckle", t - 0.005, -5 - (i === 1 ? 1 : 0), 0.11, { on: true, pre: rate(1.15), p: 0.1 }); hit(`twitch23.${i + 1}`, t); });
knees(Q.knees23, -5, 0.1, 1, LP(1600));                  // dull, so that the third click before it stays clear hit("knees23", Q.knees23);
// 24: one after the other goes down; a lantern is set down; one more voice joins the counting each time
Q.down24.forEach((t, i) => { const p = [-0.5, 0.5, -0.15][i % 3]; knees(t, -7, p, 1); one("metal-clank", t + 0.3, -20, 0.35, { pre: rate(0.8) + LP(4000), fo: 0.2, p }); lantern(t + 0.24, -18, p, 0.7); hit(`down24.${i + 1}`, t); });
const counting = (take, a, b, db, p) => { const file = `${VOT}/${take}.wav`; if (!existsSync(file) || b - a < 0.3) return; const pre = "aformat=channel_layouts=mono,highpass=f=100,lowpass=f=5000,", L = Math.min(b - a, dur(file)); to("cnt");
  add(file, a, `${pre}volume=${(db - lufs(file, pre)).toFixed(2)}dB,atrim=0:${L.toFixed(3)},afade=t=in:d=0.05,afade=t=out:st=${Math.max(0, L - 0.25).toFixed(3)}:d=0.25`, p); to("re"); rows.push(["voice " + take, a.toFixed(2), `${db}`]); };
["C124", "C224", "C324"].forEach((c, i) => counting(c, Q.down24[i] + 0.1, S(25, 0.3), -29, [-0.55, 0.55, -0.25][i]));
counting("C624", S(25, 0.1), S(26, 0.6), -33, 0.3);
// 25: hundreds of soft clicks in time with the street; a wooden door creaks open
{ const starts = TJ.lines.L25.words.map((w) => w[1]); const grid = []; let t = S(25, 0.05);
  for (const s of [...starts, E(25)]) { const n = Math.max(1, Math.round((s - t) / 0.19)), q = (s - t) / n; for (let i = 0; i < n; i++) grid.push(t + i * q); t = s; }
  grid.forEach((g, i) => [0, 0.007, 0.011, 0.016].forEach((d, j) => grain(g + d, -17 - 2 * j + (starts.some((s) => Math.abs(s - g) < 0.01) ? 3 : 0), i * 3 + j, [-0.8, 0.7, -0.35, 0.4][(i + j) % 4], 0.8 + 0.12 * ((i + j) % 5)))); }
one("door-creak-real", Q.door25, -9, E(25) - Q.door25 + 0.6, { take: 0, on: true, fi: 0.05, fo: 0.5, p: 0.5 }); one("fx:knuckle", Q.door25, -9, 0.12, { pre: rate(0.55) + LP(2500), p: 0.5 }); hit("door25", Q.door25);
// 26: the counting goes on low; small bare feet
counting("C124", S(26), S(27), -34, -0.5); counting("C324", S(26, 0.35), S(27), -35, 0.5); counting("L522", S(26, 0.2), S(27), -34, -0.2);
for (let i = 0, t = S(26, 0.1); t < S(27) - 0.1; i++, t += 0.27) grain(t, -19 - (i % 3), i, i % 2 ? 0.6 : -0.6);
Q.step26.forEach((t, i) => { one("iz-barestep", t, -9, 0.35, { take: i, pre: rate(1.3), p: 0.35 - 0.2 * i }); hit(`step26.${i + 1}`, t); });
// his counting, low under his breath, from 18 to 20
counting("L520", Q.back18 + 0.3, VO0("L20", -0.15), -29, -0.12); counting("L521", VE("L20", 0.12), Q.burst20 - 0.05, -28, -0.12);
// 27: the clicks in time under the last number, up to the stop
{ let t = S(27, 0.02); for (const s of [...TJ.lines.L27.words.map((w) => w[1]), STOP27]) { const n = Math.max(1, Math.round((s - t) / 0.2)), q = (s - t) / n; for (let i = 0; i < n; i++) [0, 0.008, 0.015].forEach((d, j) => grain(t + i * q + d, -13 - 2 * j, i * 3 + j, [-0.7, 0.6, -0.2][j], 0.85 + 0.1 * j)); t = s; } [0, 0.006, 0.012, 0.018].forEach((d, j) => grain(STOP27 - 0.05 + d, -11 - j, j + 2, [-0.7, 0.7, -0.3, 0.3][j])); }
// 27: after the line: only cloth and necks turning, fifteen people
to("live27"); Q.turn27.forEach((t, g) => { for (let i = 0; i < 7; i++) { const u = t + 0.062 * i, p = -0.8 + 1.6 * ((i * 3 + g * 2) % 7) / 6; if (i) cloth(u, -24 + (i % 3), i + g, 0.45, p, rate(0.85)); else one("vl-cloth-throw", t, -18, 0.45, { take: g, on: true, fi: 0.01, pre: rate(1.1), p }); if (i % 3 === 0) one("leather-rub", u + 0.1, -29, 0.4, { on: true, fi: 0.05, p }); } one("fx:knuckle", t, -19, 0.11, { on: true, pre: rate(0.7) + LP(3000), p: g ? 0.3 : -0.3 }); hit(`turn27.${g + 1}`, t); });      // a neck creaks on the cue
// 28: one single grain against a nail; the fist closes
to("re"); Q.open28.forEach((t, i) => { if (i === 0) { grain(t, -15, 0, 0, 0.9); hit("open28", t); } else { grain(t, -9, 4, 0, 1.2); one("glass-tap-nail", t, -24, 0.12, { pre: HP(2500) }); hit("open28 nail", t); } });
one("leather-rub", Q.close28, -13, 0.6, { on: true, fi: 0.02, fo: 0.3 }); cloth(Q.close28, -19, 2, 0.4); hit("close28", Q.close28);
// 29: embers breathe in, in, in; her eyes; black: cut in the middle
to("bed"); { const a = Q.hold29, z = CUTAT, q = (z - a) / 3; inhale(a, q * 0.8, q * 0.35, -15, { floor: 0.06 }); inhale(a + q, q * 0.82, q * 0.35, -10, { floor: 0.06 }); inhale(a + 2 * q, q + 0.02, 0.3, -5, { floor: 0.06, stop: z }); }
// the last tenth goes over into second 0.0: the very piece of fire that stands just before frame 0's, coming up to frame 0's level
{ const file = FX("embers"), m = level(file, "", 1, 2.8), env = 0.07 + 0.93 * Math.pow(0.95 / 1.3, 1.4);      // the same gain and breath as at t = 0
  for (const g of [(-5 - m.peak) + 20 * Math.log10(env), lowGain]) add(file, CUTAT, `atrim=start=${(1 - PRE).toFixed(3)},asetpts=PTS-STARTPTS,atrim=0:${PRE},afade=t=in:d=${PRE * 0.7}:curve=qsin,volume=${g.toFixed(2)}dB`); }
// the faint night that never stops: the silence is never digital
to("night"); bed([["fx:night", 0]], STOP27 - 0.02, S(29, 0.5), -58, { fi: 0.02, fo: 0.5 });

const HOLES = [["27 THE SILENCE", STOP27, OPEN28]].filter(([, a, b]) => b - a > 0.05), CUT = [["black", CUTAT, DUR]];
// ---- mix, master
const k = ins.length / 2, pre = `${TMP}/pre.wav`, O = ["-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le"], END = `atrim=0:${DUR.toFixed(4)},asetpts=PTS-STARTPTS`;
const gate = (H, ms = 0.006) => `asetnsamples=64,volume='${H.map(([, a, b]) => `(1-min(clip((t-${a.toFixed(3)})/${ms},0,1),clip((${b.toFixed(3)}-t)/${ms},0,1)))`).join("*") || "1"}':eval=frame`;
const BUSES = ["vo", "cnt", "mus", "re", "bed", "live27", "night"];
const stem = (b) => { const a = bus.map((v, i) => (v === b ? i : -1)).filter((i) => i >= 0), out = `${TMP}/${b}.wav`; if (!a.length) { ff("-f", "lavfi", "-t", String(DUR), "-i", "anullsrc=r=44100:cl=stereo", ...O, out); return out; }
  const g = `anullsrc=r=44100:cl=stereo:d=${(DUR + 0.01).toFixed(4)}[z];` + a.map((i) => f[i]).join(";") + ";[z]" + a.map((i) => `[a${i}]`).join("") + `amix=inputs=${a.length + 1}:duration=first:normalize=0:dropout_transition=0` + { vo: ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2", cnt: `,${gate(HOLES)}`, mus: `,${gate([...HOLES, ...CUT])}`, re: `,highpass=f=32,asoftclip=type=tanh:threshold=0.9,${gate([...HOLES, ...CUT])}`, bed: `,${gate(HOLES)}`, live27: `,${gate(CUT)}`, night: "" }[b] + `,${END}[o]`;
  let n = 0; const map = new Map(a.map((i) => [i, n++])), gg = g.replace(/\[(\d+):a\]/g, (_, i) => `[${map.get(+i)}:a]`), P = `${TMP}/${b}.txt`; writeFileSync(P, gg); ff(...a.flatMap((i) => ["-i", ins[2 * i + 1]]), "-filter_complex_threads", "2", "-filter_complex_script", P, "-map", "[o]", ...O, out); return out; };
if (process.env.REUSE !== "1") BUSES.forEach(stem);
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR, ch = 1) => { if (ch === 1) extra = ["-af", ["pan=mono|c0=0.5*c0+0.5*c1", extra[1]].filter(Boolean).join(",")]; const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", String(ch), "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], over = (x, id) => { let s = 0, n = 0; for (const [a, b] of TJ.lines[id].voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
// the carve: under each line the band 0.9 to 5 kHz of everything else steps back, as much as THIS line needs, and a word something falls on gets its own share (measured, up to six rounds)
const EXTRA = Object.fromEntries(ORDER.map((id) => [id, 3])), WX = {}, rest = `${TMP}/rest.wav`;
const step = (a, b, d, x, y) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - x).toFixed(3)})/${(x * 0.8).toFixed(3)},0,1),clip((${(b + y).toFixed(3)}-t)/${(y * 0.8).toFixed(3)},0,1)))`;
const duck = (part) => `volume='${[...ORDER.flatMap((id) => TJ.lines[id].voiced.reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.3) l[1] = b; else o.push([a, b]); return o; }, []).map(([a, b]) => step(a, b, EXTRA[id] * part, 0.06, 0.08))), ...Object.values(WX).map(([a, b, d]) => step(a, b, d * part, 0.025, 0.025))].join("*")}':eval=frame`;
const carve = (n) => `asetnsamples=128,acrossover=split=900 5000:order=4th[${n}1][${n}2][${n}3];[${n}2]${duck(1)}[${n}4];[${n}1]${duck(0.3)}[${n}5];[${n}3]${duck(0.4)}[${n}6];[${n}5][${n}4][${n}6]amix=inputs=3:normalize=0`;
let M = {}; for (let r = 0; r < 6; r++) {
  const P = `${TMP}/graph.txt`; writeFileSync(P, `[1:a][2:a][3:a][4:a][5:a]amix=inputs=5:normalize=0,acompressor=threshold=-10dB:ratio=2:attack=6:release=140:makeup=1,${carve("m")}[c];[c][6:a]amix=inputs=2:normalize=0,asplit=2[r][ro];[0:a][r]amix=inputs=2:normalize=0,${END}[out];[ro]${END}[rest]`);
  ff(...BUSES.flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex_script", P, "-map", "[out]", ...O, pre, "-map", "[rest]", ...O, rest);
  const xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp); for (const id of HAVE) M[id] = over(xv, id) - over(xr, id);
  const bad = HAVE.filter((id) => M[id] < 6.3 && EXTRA[id] < 20), low = HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b], i) => [`${id}:${i}`, a, b, rms(xv, a, b) - rms(xr, a, b)])).filter(([key, , , v]) => v < 2.6 && (WX[key]?.[2] ?? 0) < 16);
  if ((!bad.length && !low.length) || r === 5) break; bad.forEach((id) => { EXTRA[id] = Math.min(20, EXTRA[id] + (6.8 - M[id]) * 0.9); }); low.forEach(([key, a, b, v]) => { WX[key] = [a, b, Math.min(16, (WX[key]?.[2] ?? 0) + 3.2 - v)]; });
}
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null; const WRAP = 1;
for (let p = 0; p < 7; p++) {
  ff("-i", pre, "-filter_complex", `[0:a]asplit=2[a][b];[a]atrim=start=${(DUR - WRAP).toFixed(4)},asetpts=PTS-STARTPTS[t];[t][b]concat=n=2:v=0:a=1,highpass=f=40,volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.80:attack=1.5:release=70:level=false,aresample=44100,atrim=start=${WRAP}:duration=${DUR.toFixed(4)},asetpts=PTS-STARTPTS[o]`, "-map", "[o]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", mixPath);
  m = loud(mixPath); if (Math.abs(m.I + 14) < 0.12) break; gain += -14 - m.I;
}

// ---- checks
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB`);
console.log("silent inputs:", [...silent].join(" ") || "none", MISSING.length ? `| NO RECORDING: ${MISSING.join(" ")}` : "| every line has its take", "| extra takes missing:", ["L506", "L520", "L521", "L522", "C124", "C224", "C324", "C624"].filter((t) => !existsSync(`${VOT}/${t}.wav`)).join(" ") || "none");
const fm = pcm(mixPath), xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp), rf = pcm(rest), allv = pcm(`${TMP}/vo.wav`), xm = pcm(`${TMP}/mus.wav`);
console.log("line: dB over all the rest (1-4 kHz) / level in the mix / carve:", HAVE.map((id) => `${id} ${M[id].toFixed(1)}/${over(fm, id).toFixed(1)}/${EXTRA[id].toFixed(0)}`).join("  "));
console.log("under 6 dB:", HAVE.filter((id) => M[id] < 6).join(" ") || "none", "| voices alone, level:", HAVE.map((id) => `${id} ${(over(allv, id) + gain).toFixed(1)}`).join(" "));
console.log("words less than 2 dB over the rest:", HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b]) => [`${id} ${w}`, rms(xv, a, b) - rms(xr, a, b)])).filter((r) => r[1] < 2).map(([w, d]) => `${w} ${d.toFixed(1)}`).join("  ") || "none");
console.log("per shot, rms/peak | without voices:", TJ.shots.map((s) => `${s.shot}: ${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)} | ${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}/${(pk(rf, s.t0, s.t1) + gain).toFixed(0)}`).join("   "));
console.log(`first 3 s: ${rms(fm, 0, 3).toFixed(1)} dB, whole film ${rms(fm, 0, DUR).toFixed(1)} dB`);
ff("-i", `${TMP}/re.wav`, "-i", `${TMP}/live27.wav`, "-filter_complex", "[0:a][1:a]amix=inputs=2:normalize=0", ...O, `${TMP}/raw.wav`);
const HZ = 44100, rs = pcm(`${TMP}/raw.wav`, ["-af", "highpass=f=200"], HZ), env = (a, t) => { let s = 0; const i0 = Math.round(t * HZ); for (let i = i0; i < i0 + 132; i++) s += (a[i] ?? 0) ** 2; return Math.sqrt(s / 132); };
const onset = (a, t, w = 0.03) => { let best = 0, at = 0, top = 0; for (let d = -w; d <= w; d += 0.001) top = Math.max(top, env(a, t + d)); for (let d = -w; d <= w; d += 0.001) { const g = env(a, t + d) - env(a, t + d - 0.004); if (g > best) { best = g; at = d; } } return [Math.round(at * 1000) + 1, Math.round(dB(top) + gain)]; };
const ho = HITS.map(([n, t]) => [n, ...onset(rs, t)]); console.log("hits, steepest rise in ms from the cue (level dB):", ho.map(([n, d, l]) => `${n} ${d}(${l})`).join("  ")); console.log("hits over 15 ms:", ho.filter((h) => Math.abs(h[1]) > 15).map((h) => `${h[0]} ${h[1]}`).join(", ") || "none");
const stopAt = (t) => `${rms(rf, t - 0.15, t).toFixed(0)} -> ${rms(rf, t + 0.012, t + 0.1).toFixed(0)}`;
console.log("hits on the last word of a line:", ORDER.flatMap((id) => { const w = TJ.lines[id].words.at(-1); return HITS.filter(([, t]) => t > w[1] - 0.05 && t < w[2]).map(([n]) => `${id} "${w[0]}": ${n}`); }).join(", ") || "none");
console.log("stops, rest before -> after (dB before master gain):", `stop27 ${STOP27.toFixed(2)}: ${stopAt(STOP27)} | black ${CUTAT.toFixed(2)}: ${stopAt(CUTAT)} | suck2 ${Q.suck2[1].toFixed(2)}: ${stopAt(Q.suck2[1])} | look23 music ${rms(xm, Q.look23 - 0.15, Q.look23).toFixed(0)} -> ${rms(xm, Q.look23 + 0.02, Q.look23 + 0.15).toFixed(0)}`);
console.log("the silence, voices out (dB):", HOLES.map(([n, a, b]) => `${n} ${a.toFixed(2)}-${b.toFixed(2)}: rest ${(rms(rf, a + 0.02, Q.turn27[0] - 0.12) + gain).toFixed(0)}, after the turns ${(rms(rf, Q.turn27[1] + 0.8, b - 0.02) + gain).toFixed(0)}`).join(" "));
console.log("music alone, dB:", [["1", S(1), S(2)], ["8 morning", S(8), Q.sleeve9[0]], ["14-15", S(14), S(16)], ["19", S(19), Q.burst20], ["22", Q.reach22[0], Q.look23], ["29 tremolo", Q.shake29[0], CUTAT]].map(([n, a, b]) => `${n} ${(rms(xm, a, b) + gain).toFixed(0)}`).join("  "));
const f44 = pcm(mixPath, [], HZ, 2), nX = f44.length / 2; let jump = 0; for (let i = nX - 200; i < nX - 1; i++) jump = Math.max(jump, Math.abs(f44[2 * i + 2] - f44[2 * i]));
console.log(`loop: step from the last sample to the first ${Math.abs(f44[0] - f44[2 * (nX - 1)]).toFixed(4)} (biggest step in the last 5 ms ${jump.toFixed(4)}), level last 50 ms ${rms(fm, DUR - 0.05, DUR).toFixed(0)}, first 50 ms ${rms(fm, 0, 0.05).toFixed(0)}`);
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => r.join(" ")).join("\n"));

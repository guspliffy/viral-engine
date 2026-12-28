// Sound mix for Mae Nak: voices + score (sound/score.py) + real effects from the shelf -> mix at the board's 1x clock, stereo.
// REBUILD after a new timing, from the repo root, nothing typed by hand:
//   python3 storyboards/series/legend/mae-nak/make-timing.py              # takes -> out/legend-nak/vo + timing.json
//   nice -n 19 python3 storyboards/series/legend/mae-nak/sound/score.py   # timing.json -> sound/{zither,orch,drum}.ogg + score.json (its header says how the CC0 instruments come into out/instruments/)
//   nice -n 19 node storyboards/series/legend/mae-nak/nak-mix.mjs         # -> /mnt/project-files/videos/folklore-legend/mae-nak/sound/mix-1x.wav (or [out.wav]); prints the checks; TABLE=1 prints every sound
// Nothing here is a typed board time: shots, cues and words come from timing.json; moments inside a shot (a joint of her arm, a tap) are the seconds the scene code uses.
// WHEN SHE LISTENS, THE NIGHT STOPS: crickets and frogs sound only while she is busy. HOLES cut music, effects and night within 8 ms.
// Buses: vo | live (sounds that may be heard inside a hole) | mus | re (effects) | bed (night, lamp). The mix engine is the Headless Mule's (hs-mix.mjs).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness (LUFS), all measured. Licences: assets/sfx (CC0 or our own generator), checked by tools/sound/licencecheck.mjs.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), SC = J("sound/score.json");
if (Math.abs(SC.end - TJ.end) > 1e-6) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/mae-nak/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TMP = "out/legend-nak/mix", VO = "out/legend-nak/vo"; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s, Q = Object.fromEntries(Object.entries(TJ.cues).map(([k, v]) => [k, S(+k.match(/\d+/)[0], v)])), BLACK = Q.black31;
const VE = (id, s = 0) => TJ.lines[id].voEnd + s, V0 = (id, s = 0) => TJ.lines[id].voiced[0][0] + s;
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
for (const id of ORDER) { const at = TJ.lines[id].at; LINE[id] = { id, spk: TJ.lines[id].who, at, end: Math.max(TJ.lines[id].voEnd, at + 0.1) }; }
const TAKE = (id) => `${VO}/${id}.wav`, HAVE = ORDER.filter((id) => !(TJ.draft ?? []).includes(id) && existsSync(TAKE(id))), MISSING = ORDER.filter((id) => !HAVE.includes(id));
const ins = [], f = [], bus = [], rows = []; let BUS = "vo";
// p = place from -1 (left) to 1 (right); a function text of t is allowed; "st" = the file is stereo and stays so
const add = (file, t0, chain, p = 0) => {
  const lead = Math.max(0, -t0); ins.push("-i", file); const k = ins.length / 2 - 1; bus.push(BUS);
  const cut = lead ? `,atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS` : "", late = `adelay=${Math.round(Math.max(0, t0) * 44100)}S:all=1`;
  if (p === "st") f.push(`[${k}:a]aformat=channel_layouts=stereo,aresample=44100,${chain}${cut},${late}[a${k}]`);
  else if (typeof p === "string") f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${cut},${late},asplit=2[l${k}][r${k}];[l${k}]volume='cos((${p})*PI/4+PI/4)*1.414':eval=frame[L${k}];[r${k}]volume='sin((${p})*PI/4+PI/4)*1.414':eval=frame[R${k}];[L${k}][R${k}]join=inputs=2:channel_layout=stereo[a${k}]`);
  else { const a = (p + 1) * Math.PI / 4; f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${cut},${late},pan=stereo|c0=${(Math.cos(a) * Math.SQRT2).toFixed(3)}*c0|c1=${(Math.sin(a) * Math.SQRT2).toFixed(3)}*c0[a${k}]`); }
  return k;
};
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`, HP = "highpass=f=250,", LP = (h) => `lowpass=f=${h},`;

// ---- voices. Mae Nak: close, warm, always kind; Mak and the friend a little fuller; the friend hisses through the floor in 5 (thinner), clear outside in 6
const FULL = "equalizer=f=300:t=o:w=1.4:g=1.5,equalizer=f=2600:t=o:w=1.4:g=1.5,", WARM = "equalizer=f=220:t=o:w=1.3:g=1.5,equalizer=f=3200:t=o:w=1.5:g=2,", EQ = { N: "", W: WARM, H: FULL, F: "highshelf=f=6000:t=q:w=0.7:g=-3," }, UP = { L11: 1, L25: 1, L24: 1.5, L05: 0.5 };
const lufs = (file, pre) => { const k = `I|${file}|${pre}`; if (lv.has(k)) return lv.get(k); const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `aformat=channel_layouts=mono,${pre}apad=pad_dur=0.5,ebur128`, "-f", "null", "-"], { encoding: "utf8" }).stderr, v = parseFloat(e.slice(e.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)[1]); lv.set(k, v); return v; };
for (const id of HAVE) { const p = TAKE(id), pre = `highpass=f=75,${EQ[LINE[id].spk]}`; add(p, LINE[id].at, `${pre}volume=${(-19 + (UP[id] ?? 0) - lufs(p, pre)).toFixed(2)}dB,alimiter=limit=0.9:level=false`); }

const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const under = (dip) => `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => { const s = Math.max(0, a - 0.14); return `min(clip((t-${s.toFixed(3)})/0.12,0,1),clip((${(b + 0.22).toFixed(3)}-t)/0.2,0,1))`; }).join("+")}))`;
BUS = "mus"; for (const [k, dip] of [["zither", 2.5], ["orch", 3], ["drum", 2]]) add(`${D}sound/${k}.ogg`, 0, `volume='${(1 / SC.scale[k]).toFixed(4)}*${under(dip)}':eval=frame`, "st");
const to = (b) => { BUS = b; }; to("re");
// ---- one sound: peak in dBFS, its loudest moment at t (through shelf: quiet lead-in skipped); on = its start at t; p = place
const src = (id, take) => shelf(id, take);
const missed = [], late = [];                                            // late = sounds whose loudest moment lies behind (or in the fade of) their own cut: they begin later in the file, so that it is heard on the picture
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.25, fi = 0, stop = 0, on = false, p = 0, lead = Math.min(0.07, 0.25 * len) } = {}) => {
  const s = src(id, take), file = s.file, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1; let skip = s.skip;
  const room = Math.min(len, (s.sec - skip) / sp, stop ? stop - (t - (s.hit - skip) / sp) : 1e9), way = (s.hit - skip) / sp;
  if (!on && !/atrim/.test(pre) && way > Math.min(len, room) - 0.4 * Math.min(fo, len)) { skip = s.hit - lead * sp; fi ||= 0.006; late.push(`${id}@${t.toFixed(2)}`); }
  const t0 = on ? t : t - (s.hit - skip) / sp; let L = Math.min(len, (s.sec - skip) / sp);
  if (stop) L = Math.min(L, stop - t0); if (!on && (s.hit - skip) / sp > L) missed.push(`${id}@${t.toFixed(2)}`); if (L <= 0.02) return;
  const m = level(file, pre, skip, L * sp), fd = Math.min(fo, L);
  add(file, t0, `atrim=start=${(+skip).toFixed(4)},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},${fi ? `afade=t=in:d=${fi},` : ""}afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`, p);
  rows.push([id, t.toFixed(2), `${db}`]);
};
// one slice of a file (from `ss`, `len` long as heard), its start at t
const cut = (id, take, ss, t, db, len, { pre = "", fo = 0.08, fi = 0.004, p = 0 } = {}) => {
  const file = src(id, take).file, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1, m = level(file, pre, ss, len * sp);
  add(file, t, `atrim=start=${(+ss).toFixed(4)},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${fo},volume=${(db - m.peak).toFixed(2)}dB`, p);
  rows.push([id, t.toFixed(2), `${db}`]);
};
// a bed with no loop: chunks of different takes / offsets, crossfaded; db = mean
let bedK = 0;
const bed = (sr, a, b, db, { pre = "", fi = 0.3, fo = 0.3, p = 0 } = {}) => {
  const X = Math.min(0.6, (b - a) / 3), chunks = []; let t = a, i = 0;
  while (t < b - 0.05) {
    const [id, take] = sr[(bedK + i) % sr.length], s = src(id, take), L = s.sec, want = Math.min(b - t, L - 0.2), ss = Math.max(0, Math.min(L - want - 0.1, ((bedK * 1.7 + i * 2.3) % Math.max(0.1, L - want))));
    chunks.push([s.file, ss, t, want]); if (t + want >= b - 0.05) break; t += want - X; i++;
  }
  chunks.forEach(([file, ss, t0, len], k) => {
    const m = level(file, pre, ss, len), i0 = k ? X : fi, o = k < chunks.length - 1 ? X : fo;
    add(file, t0, `atrim=start=${ss.toFixed(3)},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${i0}:curve=qsin,afade=t=out:st=${Math.max(0, len - o).toFixed(3)}:d=${o}:curve=qsin,volume=${(db - m.mean).toFixed(2)}dB,alimiter=limit=${Math.max(0.0625, lin(db + 19)).toFixed(4)}:attack=1:release=30:level=false`, p);
  });
  bedK++; rows.push(["bed " + sr[0][0], `${a.toFixed(2)}-${b.toFixed(2)}`, `${db}`]);
};
const cloth = (t, db, k = 0, len = 0.5, p = 0) => one(["vl-cloth-throw", "iz-cloth", "s2-sheet", "mp-rustle", "bb-cloth"][k % 5], t, db, len, { take: k >> 1, on: true, fi: 0.02, pre: "highpass=f=180,", p });
const breath = (id, take, t, db, len, { pre = "", p = 0, fo = 0.25, stop = 0 } = {}) => one(id, t, db, len, { take, on: true, pre: "highpass=f=200," + pre, fi: 0.03, p, fo, stop });
const HITS = [], hit = (name, t) => HITS.push([name, t]);                  // what the checks measure: [name, board time]
const creak = (t, db, len, { take = 0, r = 1, p = 0 } = {}) => one("floorboards", t, db, len, { take, on: true, pre: rate(r), fi: 0.04, fo: 0.2, p });
const joint = (t, db, k = 0, p = 0, r = 1) => { one("bone-crack", t, db, 0.45, { take: k % 3, pre: rate(r), fo: 0.15, p }); one("celery-snap", t, db - 5, 0.35, { pre: rate(0.8 * r), fo: 0.12, p }); one("stick-snap", t, db - 7, 0.3, { take: k % 2, pre: rate(0.62 * r), fo: 0.15, p }); };   // bamboo: a dry crack with a hollow tube round it
const drip = (t, db, k = 0, p = 0) => one("drip", t, db, 0.3, { take: k % 4, pre: rate(1.15 - 0.08 * (k % 3)), p });
const night = (a, b, db, o = {}) => { to("bed"); bed([["crickets", 0], ["hs-crickets", 1]], a, b, db, { pre: "highpass=f=1200,lowpass=f=7000,", fi: 0.25, fo: 0.02, p: -0.3, ...o }); bed([["frogs", 0], ["frogs", 1]], a, b, db - 5, { pre: "highpass=f=250,lowpass=f=4500,", fi: 0.4, fo: 0.02, p: 0.35, ...o }); to("re"); };
const lamp = (a, b, db = -44) => { to("bed"); bed([["torch-flame", 0]], a, b, db, { pre: "highpass=f=300,lowpass=f=5000,", fi: 0.02, fo: 0.1, p: -0.4 }); to("re"); };
const walk = (t, db, k = 0, p = 0, id = "step-wood") => one(id, t, db, 0.3, { take: k % 5, p });

// ==== 1, 2: the hit is in the score; the lamp, the night outside, drops from her hair, her finger joints on his cheek
lamp(0, S(3), -41); night(0.6, Q.gust3, -40, { fi: 1 }); hit("frame 0", 0.0);
[0.42, 1.25, 1.95].forEach((t, i) => drip(t, -19, i, 0.4)); breath("bb-breath", 0, 1.35, -21, 0.8, { p: -0.2, fo: 0.4 });
joint(S(2, 0.27), -11, 1, 0.1, 1.15); hit("joint2", S(2, 0.27)); one("bone-crack", S(2, 0.72), -15, 0.3, { take: 0, pre: rate(1.3), p: 0.1 }); one("bone-crack", S(2, 1.02), -17, 0.3, { take: 2, pre: rate(1.35), p: 0.15 }); one("sip", S(2, 1.6), -25, 0.4, { take: 2 }); drip(S(2, 1.75), -19, 3, 0.4);
// ==== 3: the gust throws the shutters open; the night comes in; the graves; the tiny hand; her arm goes, joint after joint; BANG
lamp(S(3), Q.grave3, -44); one("wind-gust", Q.gust3, -7, 1.5, { fo: 0.9 }); one("shutters", Q.gust3 + 0.1, -6, 1.0, { take: 2, fo: 0.4 }); one("shutters", Q.gust3 + 0.16, -10, 0.7, { take: 0, p: 0.4, pre: rate(0.9) }); hit("gust3", Q.gust3 + 0.1);
to("bed"); bed([["iz-nightwind", 0]], Q.gust3 + 0.3, Q.close3 + 0.92, -31, { pre: "highpass=f=140,", fi: 0.6, fo: 0.05, p: 0.2 }); bed([["wind-grass", 0]], Q.grave3, Q.hand3, -34, { fi: 0.05, fo: 0.05 }); to("re");
one("bone-crack", 1.4, -19, 0.3, { take: 1, pre: rate(0.8) }); one("bone-crack", Q.stare12 + 0.35, -18, 0.3, { take: 2, pre: rate(0.75) });   // her jaw falls
one("dry-rustle", Q.grave3 + 0.2, -15, 1.4, { on: true, fi: 0.2, fo: 0.3 }); [0.55, 1.0, 1.4].forEach((d, i) => one("bone-crack", Q.grave3 + d, -17 + i, 0.3, { take: i, pre: rate(0.95) }));   // the shadow of her hand
cloth(Q.hand3 + 0.08, -19, 1, 0.5); one("bone-crack", Q.hand3 + 0.45, -16, 0.3, { take: 0, pre: rate(1.7) }); breath("s2-scared", 2, Q.hand3 + 0.55, -22, 0.5, { p: -0.3 });
[0.06, 0.24, 0.42, 0.56].forEach((d, i) => joint(Q.close3 + d, -10 + i, i, 0.1 + 0.15 * i, 0.95)); hit("joint3", Q.close3 + 0.06);
{ const t = Q.close3 + 0.93; one("shutters", t, -2, 0.9, { take: 3, fo: 0.5, p: 0.3 }); one("door-slam-real", t, -6, 0.6, { take: 1, pre: rate(1.1), fo: 0.3, p: 0.3 }); one("thump-wood", t, -5, 0.3, { pre: rate(0.7), p: 0.3 }); hit("shutter3", t); }
// ==== 4: the ball of rice: a wet crackle in her smile; the spoon
lamp(S(4), S(6), -44); night(S(4, 0.1), Q.gap5 - 0.35, -42); one("spoon-cup", S(4, 0.3), -17, 0.4, { p: 0.1 }); one("lick", VE("L04", 0.0), -20, 0.6, { on: true, fi: 0.05, p: 0.3 }); one("bone-crack", S(4, 1.9), -19, 0.4, { take: 1, pre: rate(1.25), p: 0.3 }); one("bone-crack", S(4, 0.12), -17, 0.4, { take: 2, pre: rate(1.1), p: 0.3 }); drip(S(4, 1.05), -20, 2, 0.4);
// ==== 5: the crickets stop. Something moves under the floor; water under the house; drops through the cracks
one("bone-crack", S(5, 0.35), -17, 0.4, { take: 0, p: 0.2 }); to("live"); one("floorboards", Q.gap5 + 0.02, -17, 0.5, { take: 1, pre: rate(1.1), fo: 0.2 }); to("re");
to("bed"); bed([["waves-calm", 1]], Q.under5, S(6), -44, { pre: "lowpass=f=1800,", fi: 0.1, fo: 0.05 }); to("re"); [0.3, 1.1, 1.75, 2.45].forEach((d, i) => one("cave-drip", Q.under5 + d, -19, 0.5, { take: i, p: 0.3 - 0.2 * i })); creak(Q.under5 + 0.55, -20, 0.6, { r: 0.8, p: -0.2 });
// ==== 6: outside: frogs, wind in the rice, the far bell
night(S(6), S(7), -36, { fi: 0.03 }); to("bed"); bed([["wind-grass", 0]], S(6), S(7), -40, { fi: 0.05, fo: 0.02 }); to("re"); one("bell-kyoto", Q.gate6 + 0.1, -15, 2.0, { pre: LP(3500), fo: 0.8, p: 0.1, stop: S(7) }); hit("bell6", Q.gate6 + 0.1);
// ==== 7: nothing but her neck; then she asks, kindly
lamp(S(7), S(9), -45); [0.06, 0.36, 0.7, 1.05].forEach((d, i) => { joint(S(7, d), [-9, -8, -6, -4][i], i, 0, 0.85 - 0.03 * i); hit(`neck ${i + 1}`, S(7, d)); }); one("neck-snap", S(7, 1.05), -8, 0.5, { pre: rate(0.85) }); one("rope-cut", S(7, 0.02), -21, 1.0, { on: true, pre: rate(0.7), fi: 0.05, fo: 0.05 });
// ==== 8: his foot slides over the gap; somebody holds his breath
one("bs-chair", S(8, 0.42), -20, 0.5, { take: 1, pre: rate(1.1) }); one("foot-drag", S(8, 0.25), -17, 0.55, { on: true, fi: 0.05, fo: 0.15 }); walk(S(8, 0.72), -14, 0); to("live"); breath("bb-breath", 1, S(8, 0.05), -21, 0.5); to("re"); 
// ==== 9: wet steps toward us, the jacket; the little horse rolls by itself; the button
lamp(S(9), S(11), -43); night(S(9, 0.1), Q.toys9, -42); [0.5, 1.5, 2.5].forEach((d, i) => { walk(S(9, d), -15, i); one("splat", S(9, d), -22, 0.15, { pre: rate(1.3) }); }); cloth(S(9, 0.05), -17, 0, 0.8, 0.1); cloth(S(9, 1.9), -21, 3, 0.7, 0.1);
one("chair-drag", Q.toys9 + 0.3, -17, 0.85, { on: true, pre: rate(1.7) + "highpass=f=500,", fi: 0.1, fo: 0.15, p: -0.2 }); one("clock-tick", Q.toys9 + 0.32, -22, 0.8, { on: true, pre: rate(2), fo: 0.1, p: -0.2 }); one("thump-wood", Q.toys9 + 1.15, -15, 0.2, { pre: rate(1.5), p: 0 }); hit("horse stops", Q.toys9 + 1.15);
cloth(Q.button9 + 0.1, -17, 4, 0.5); one("rope-cut", Q.button9 + 0.35, -20, 0.4, { on: true, pre: rate(1.2), fi: 0.05, fo: 0.1 }); to("live"); one("swallow", Q.button9 + 0.72, -17, 0.45, { p: -0.1, fo: 0.15 }); to("re");
// ==== 10: she touches her cheek: something soft gives way
drip(S(10, 0.4), -20, 0, 0.3); one("flesh-squelch", Q.skin10 + 0.45, -14, 0.5, { p: 0.2 }); one("splat", Q.skin10 + 1.05, -17, 0.4, { p: 0.2 }); one("cloth-tear", Q.skin10 + 0.35, -25, 0.5, { pre: rate(0.8) + LP(2500), p: 0.2 }); hit("skin10", Q.skin10 + 0.45);
// ==== 11: water: drops from her hair make the rings; 12: the kick, the jar, the flood. Then nobody says a word
to("bed"); bed([["waves-calm", 0]], S(11), S(12), -39, { pre: "highpass=f=200,lowpass=f=3000,", fi: 0.1, fo: 0.01 }); to("re"); [0.05, 0.7, 1.3].forEach((d, i) => { one("cave-drip", S(11, d), -11 - i, 0.6, { take: i }); hit(`drop ${i + 1}`, S(11, d)); }); one("bs-cups", S(11, 0.05), -24, 0.4, { take: 0 });
one("thump-wood", S(12, 0.28), -7, 0.3, { pre: rate(0.8), p: 0.4 }); one("bowl-scrape", S(12, 0.4), -14, 0.4, { take: 1, pre: rate(0.7) }); hit("kick12", S(12, 0.28));
{ const t = SC.crash; one("golem-crumble", t, -5, 0.9, { fo: 0.4 }); one("hs-cup-break", t, -8, 0.7, { take: 0, pre: rate(0.6), fo: 0.3 }); one("bucket-splash", t + 0.12, -4, 1.7, { fo: 1.1, p: -0.2 }); one("splash-big", t + 0.05, -7, 1.2, { take: 0, fo: 0.7, p: -0.3 }); hit("CRASH", t); }
to("live"); [0.75, 1.15].forEach((d, i) => one("cave-drip", Q.stare12 + d, -17, 0.5, { take: i + 1, p: -0.3 + 0.5 * i })); to("re");
// ==== 13: they laugh (only the lullaby says it); behind them one dry crack: the shadow's second elbow
lamp(S(13), S(14), -42); night(S(13), S(14), -42, { fi: 0.2 }); joint(Q.shadow13 + 0.25, -11, 2, -0.4, 0.8); joint(Q.shadow13 + 0.95, -12, 1, -0.4, 0.75); hit("shadow13", Q.shadow13 + 0.25);
// ==== 14: the lime rolls through the water and falls: plop
one("s2-roll", S(14, 0.02), -14, 1.05, { on: true, pre: rate(0.6) + LP(3000), fo: 0.05 }); one("water-plop", Q.arm14 - 0.03, -5, 0.6, { fo: 0.3 }); one("splash-small", Q.arm14 - 0.02, -13, 0.8, { fo: 0.5 }); hit("plop", Q.arm14 - 0.03); joint(Q.arm14 + 0.9, -13, 0, 0.3, 0.9); one("rope-cut", Q.arm14 + 0.55, -22, 1.0, { on: true, pre: rate(0.6), fi: 0.1, fo: 0.2, p: 0.3 });
// ==== 15: under the house: hand. arm. elbow. AND ANOTHER ELBOW
to("bed"); bed([["waves-calm", 1]], S(15), S(16), -42, { pre: "lowpass=f=1800,", fi: 0.02, fo: 0.006 }); to("re"); [[0.12, -15, 0.95], [1.35, -5, 0.8], [2.05, -2, 0.7]].forEach(([d, db, r], i) => { joint(S(15, d), db, i, -0.15, r); hit(`elbow ${i}`, S(15, d)); }); one("neck-snap", S(15, 2.05), -6, 0.5, { pre: rate(0.7) }); [[0.15, 0.85], [1.45, 0.5], [2.15, 0.8]].forEach(([d, L]) => one("rope-cut", S(15, d), -20, L, { on: true, pre: rate(0.55), fi: 0.05, fo: 0.1 })); [0.5, 1.75].forEach((d, i) => one("cave-drip", S(15, d), -18, 0.5, { take: i, p: 0.4 }));
// ==== 16: NOTHING. 17: five little taps on skin, one after the other
[0, 1, 2, 3, 4].forEach((i) => { const t = Q.tap17 + 0.34 * i; one("hand-pat", t, -9 + 0.6 * i, 0.22, { take: 1, pre: rate(1.25 - 0.03 * i), fo: 0.1 }); one("bone-crack", t, -16, 0.15, { take: 0, pre: rate(1.8) }); hit(`toe ${i + 1}`, t); });
// ==== 18-19: the lamp again; her smile; his hands on her wet cheek
lamp(S(18), Q.hand20, -43); one("bone-crack", S(18, 0.05), -13, 0.4, { take: 1, pre: rate(1.1) }); drip(VE("L15", 0.25), -17, 1, 0.2); cloth(S(19, 0.1), -21, 1, 0.5, -0.2); one("iz-handlaid", S(19, 0.42), -18, 0.5, { pre: LP(4000) }); breath("bb-breath", 2, S(19, 0.05), -21, 0.5, { p: -0.2 }); night(S(18), Q.hand20, -45);
// ==== 20: the tear; the friend runs through the rice, she listens: the night has stopped; her fingers; then they go after him
one("cave-drip", Q.hand20 - 0.12, -19, 0.4, { take: 2 }); for (let i = 0, t = Q.hand20 + 0.04; t < S(21) - 0.1; t += 0.27, i++) one("step-grass", t, -13 - 1.1 * i, 0.25, { take: i, p: 0.2 + 0.03 * i });
to("bed"); bed([["wind-grass", 0]], Q.hand20, S(21), -39, { fi: 0.03, fo: 0.05 }); to("re"); joint(Q.hand20 + 1.78, -8, 2, -0.3, 0.8); joint(Q.hand20 + 2.2, -9, 0, -0.2, 0.75); one("dry-rustle", Q.hand20 + 1.8, -14, 0.9, { on: true, fi: 0.05, fo: 0.2, p: -0.2 }); hit("it follows", Q.hand20 + 1.78);
// ==== 21: the bundle: light and stiff, like wood; the tiny hand
lamp(S(21), Q.down22, -44); cloth(S(21, 0.15), -18, 3, 0.6, -0.1); one("wl-knock", S(21, 0.72), -15, 0.25, { pre: rate(1.3) }); one("bone-crack", Q.baby21 + 0.35, -15, 0.3, { take: 0, pre: rate(1.7) }); breath("s2-scared", 5, Q.baby21 + 0.1, -22, 0.7, { p: -0.2 });
// ==== 22: the door, night wind; the knot pulled tight; the ladder
night(S(22), S(23), -42); creak(S(22, 0.1), -16, 0.6, { p: -0.2 }); cloth(Q.knot22 + 0.05, -19, 4, 0.6); one("rope-cut", Q.knot22 + 0.75, -13, 0.5, { on: true, pre: rate(1.1), fi: 0.05, fo: 0.1 }); hit("knot", Q.knot22 + 0.75); [0.15, 0.75, 1.35].forEach((d, i) => { creak(Q.down22 + d, -13, 0.55, { take: i, r: 0.85, p: 0.1 }); walk(Q.down22 + d + 0.1, -16, i); });
// ==== 23: calm steps in the grass; nothing sings
to("bed"); bed([["wind-grass", 0]], S(23), S(24, -0.15), -38, { fi: 0.1, fo: 0.01 }); to("re"); for (let i = 0, t = S(23, 0.22); t < E(23, -0.2); t += 0.545, i++) { one("step-grass", t, -10, 0.3, { take: i, p: i % 2 ? 0.1 : -0.1 }); one("steps-dry-grass", t, -21, 0.3, { on: true }); } breath("bb-breath", 2, S(23, 1.75), -20, 0.7);
// ==== 24: silence, his hand on a cold shoulder; the head falls back: ONE hit
to("live"); cloth(S(24, 0.7), -19, 1, 0.3, 0.2); to("re"); joint(Q.head24 + 0.02, -6, 1, 0, 0.75); one("neck-snap", Q.head24 + 0.02, -5, 0.6, { pre: rate(0.75) }); hit("head24", Q.head24 + 0.02);
// ==== 25: feet, breath, his thread, her hands in the earth; the one that closes on air
for (let i = 0, t = S(25, 0.05); t < Q.voice26 - 1.4; t += 0.2, i++) { one("step-grass", t, -10, 0.2, { take: i, pre: rate(0.9), p: i % 2 ? 0.15 : -0.15 }); if (i % 3 === 0) one("splash-small", t, -20, 0.3, { take: i % 2, p: 0.1 }); } breath("breath-panic", 0, S(25, 0.05), -14, E(25) - S(25), { fo: 0.3 });
[0.51, 1.41, 2.31, 3.21].forEach((d, i) => { one("golem-step", S(25, d), -7, 0.4, { pre: rate(0.9), p: -0.5 }); joint(S(25, d + 0.05), -11, i, -0.5, 0.7); }); one("cloth-flap", S(25, 0.6), -13, 3, { on: true, p: -0.4, fo: 0.2 }); one("tk-bolo-swing", Q.grab25 - 0.05, -7, 0.35, { pre: rate(0.7), p: 0.2 }); joint(Q.grab25 + 0.02, -5, 2, 0.2, 0.7); hit("grab25", Q.grab25 + 0.02);
// ==== 26: he falls through the gate; her fingers hit the line: hiss, smoke; HER VOICE and everything is gone
{ const t = S(26, 0.42); one("mortar-thud", t, -5, 0.6, { pre: rate(1.2) }); cloth(t, -12, 2, 0.4); one("cg-iron-hiss", t + 0.12, -9, Q.voice26 - t - 0.12, { take: 1, on: true, pre: "highpass=f=700,", fi: 0.02, fo: 0.03, stop: Q.voice26 - 0.06 }); one("snuff", t + 0.14, -11, 0.7, { pre: rate(0.7) }); hit("fall26", t); }
// ==== 27: his scream; his hands over his mouth; NOTHING happens; one breath through his nose
to("live"); one("hand-pat", Q.hush27 + 0.18, -13, 0.2, { take: 1, pre: rate(0.8) }); breath("s2-scared", 0, Q.hush27 + 0.62, -23, 0.35); 
// ==== 28: only her: a drop. "I know."
drip(S(28, 0.3), -21, 1, 0.1); to("re");
// ==== 29: the night is back, very far away; the bowl is cold
night(VE("L25", 0.5), Q.turn30, -46, { fi: 0.6 }); to("bed"); bed([["wind-grass", 0]], S(29), Q.black31, -44, { fi: 0.6, fo: 0.004 }); to("re"); drip(S(29, 0.75), -21, 2, 0.2);
// ==== 30: the thread; bare feet turn in the grass; THE BABY THAT NEVER CRIES. 31: his toes; the foot lifts; black
one("dr-cloth-rasp", S(30, 0.5), -15, 0.5, { take: 1 }); cloth(S(30, 1.0), -19, 4, 0.4); one("step-grass", Q.turn30 + 0.25, -15, 0.3, { take: 2 });
{ const s = shelf("baby-cry", 2), a = Q.cry30, L = BLACK - a; add(s.file, a, `atrim=start=2.2,asetpts=PTS-STARTPTS,atrim=0:${L.toFixed(3)},highpass=f=250,volume='0.55+0.45*clip(t/${(L * 0.7).toFixed(2)},0,1)':eval=frame,volume=${(-2 - level(s.file, "highpass=f=250,", 2.2, L).peak).toFixed(2)}dB,afade=t=in:d=0.05`, -0.1); rows.push(["baby-cry", a.toFixed(2), "-6"]); hit("the baby", a + 0.1); }
one("bone-crack", S(31, 0.3), -17, 0.3, { take: 0 }); creak(Q.lift31 - 0.05, -18, 0.6, { r: 0.8 }); cloth(Q.lift31 + 0.1, -17, 3, 0.5);

// ---- the holes: music, effects and night are gone
const HOLES = [["5 the crickets stop", Q.gap5 - 0.3, V0("L05", -0.02)], ["12 nobody says a word", Q.stare12 + 0.42, S(13, -0.01)], ["16 SILENCE", S(16), S(17)], ["23 before the friend", S(24, -0.14), Q.head24 - 0.03], ["26 her voice", Q.voice26 - 0.05, S(27)], ["27 NOTHING happens", VE("L24", 0.02), V0("L25", -0.02)]], CUT = [["black", BLACK, DUR]];

// ---- mix, master (the end is laid before the beginning, so that filters and limiter know the loop)
const k = ins.length / 2, pre = `${TMP}/pre.wav`, O = ["-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le"], END = `atrim=0:${DUR.toFixed(4)},asetpts=PTS-STARTPTS`;
const gate = (H, ms = 0.008) => `asetnsamples=64,volume='${H.map(([, a, b]) => `(1-min(clip((t-${a.toFixed(3)})/${ms},0,1),clip((${b.toFixed(3)}-t)/${ms},0,1)))`).join("*")}':eval=frame`;
const stem = (b) => { const a = bus.map((v, i) => (v === b ? i : -1)).filter((i) => i >= 0), out = `${TMP}/${b}.wav`; if (!a.length) { ff("-f", "lavfi", "-t", String(DUR), "-i", "anullsrc=r=44100:cl=stereo", ...O, out); return out; }
  const g = `anullsrc=r=44100:cl=stereo:d=${(DUR + 0.01).toFixed(4)}[z];` + a.map((i) => f[i]).join(";") + ";[z]" + a.map((i) => `[a${i}]`).join("") + `amix=inputs=${a.length + 1}:duration=first:normalize=0:dropout_transition=0` + { vo: ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2", live: `,${gate(CUT)}`, mus: `,${gate(HOLES)}`, re: `,highpass=f=32,asoftclip=type=tanh:threshold=0.9,${gate([...HOLES, ...CUT])}`, bed: `,${gate([...HOLES, ...CUT])}` }[b] + `,${END}[o]`;
  let n = 0; const map = new Map(a.map((i) => [i, n++])), gg = g.replace(/\[(\d+):a\]/g, (_, i) => `[${map.get(+i)}:a]`), P = `${TMP}/${b}.txt`; writeFileSync(P, gg); ff(...a.flatMap((i) => ["-i", ins[2 * i + 1]]), "-filter_complex_threads", "2", "-filter_complex_script", P, "-map", "[o]", ...O, out); return out; };
if (process.env.REUSE !== "1") ["vo", "live", "mus", "re", "bed"].forEach(stem);
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR, ch = 1) => { if (ch === 1) extra = ["-af", ["pan=mono|c0=0.5*c0+0.5*c1", extra[1]].filter(Boolean).join(",")]; const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", String(ch), "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], over = (x, id) => { let s = 0, n = 0; for (const [a, b] of TJ.lines[id].voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
// the carve: under each line the band 0.9 to 5 kHz of everything else steps back, by as much as THIS line needs, and a word that a blow falls on gets its own share (measured, up to five rounds); the crack above and the drum below step back only a third of it.
const EXTRA = Object.fromEntries(ORDER.map((id) => [id, 3])), WX = {}, rest = `${TMP}/rest.wav`;
const KEEP = [0], kept = (a, b) => KEEP.some((t) => a < t + 0.1 && b > t - 0.02);            // the first hit keeps its first 90 ms, although it falls on a word
const step = (a, b, d, x, y) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - x).toFixed(3)})/${(x * 0.8).toFixed(3)},0,1),clip((${(b + y).toFixed(3)}-t)/${(y * 0.8).toFixed(3)},0,1)))`;
const duck = (part) => `volume='${[...ORDER.flatMap((id) => TJ.lines[id].voiced.reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.3) l[1] = b; else o.push([a, b]); return o; }, []).map(([a, b]) => step(a, b, EXTRA[id] * part, 0.06, 0.08))), ...Object.values(WX).map(([a, b, d]) => step(a, b, d * part, 0.025, 0.025)), ...KEEP.map((t) => `(1+${(part === 1 ? 0.8 : 0.3).toFixed(1)}*min(clip((t-${(t - 0.008).toFixed(3)})/0.004,0,1),clip((${(t + 0.09).toFixed(3)}-t)/0.04,0,1)))`)].join("*")}':eval=frame`;
const carve = (n) => `asetnsamples=128,acrossover=split=900 5000:order=4th[${n}1][${n}2][${n}3];[${n}2]${duck(1)}[${n}4];[${n}1]${duck(0.33)}[${n}5];[${n}3]${duck(0.33)}[${n}6];[${n}5][${n}4][${n}6]amix=inputs=3:normalize=0`;
let M = {}; for (let r = 0; r < 6; r++) {
  const P = `${TMP}/graph.txt`; writeFileSync(P, `[0:a]asplit=2[v][sc];[2:a][3:a][4:a]amix=inputs=3:normalize=0[m0];[m0][sc]sidechaincompress=threshold=0.03:ratio=1.7:attack=20:release=200:makeup=1[m1];[m1][1:a]amix=inputs=2:normalize=0,acompressor=threshold=-10dB:ratio=2:attack=6:release=140:makeup=1,${carve("m")},asplit=2[r][ro];[v][r]amix=inputs=2:normalize=0,${END}[out];[ro]${END}[rest]`);
  ff(...["vo", "live", "mus", "re", "bed"].flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex_script", P, "-map", "[out]", ...O, pre, "-map", "[rest]", ...O, rest);
  const xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp); for (const id of HAVE) M[id] = over(xv, id) - over(xr, id);
  const bad = HAVE.filter((id) => M[id] < 6.2 && EXTRA[id] < 18), low = HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b], i) => [`${id}:${i}`, a, b, rms(xv, a, b) - rms(xr, a, b)])).filter(([k, a, b, v]) => !kept(a, b) && v < 2.6 && (WX[k]?.[2] ?? 0) < 14);
  if ((!bad.length && !low.length) || r === 5) break; bad.forEach((id) => { EXTRA[id] = Math.min(18, EXTRA[id] + (6.6 - M[id]) * 0.8); }); low.forEach(([k, a, b, v]) => { WX[k] = [a, b, Math.min(14, (WX[k]?.[2] ?? 0) + 3.2 - v)]; });
}
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null; const WRAP = 1;
for (let p = 0; p < 7; p++) {
  ff("-i", pre, "-filter_complex", `[0:a]asplit=2[a][b];[a]atrim=start=${(DUR - WRAP).toFixed(4)},asetpts=PTS-STARTPTS[t];[t][b]concat=n=2:v=0:a=1,highpass=f=42,volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.80:attack=1.5:release=70:level=false,aresample=44100,atrim=start=${WRAP}:duration=${DUR.toFixed(4)},asetpts=PTS-STARTPTS[o]`, "-map", "[o]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", mixPath);
  m = loud(mixPath); if (Math.abs(m.I + 14) < 0.12) break; gain += -14 - m.I;
}

// ---- checks
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| begun later so that their hit is heard:", late.join(" ") || "none", "| still cut before it:", missed.join(" ") || "none", MISSING.length ? `| NO RECORDING: ${MISSING.join(" ")}` : "");
const fm = pcm(mixPath), xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp), rf = pcm(rest), allv = pcm(`${TMP}/vo.wav`);
console.log("line: dB over all the rest (1-4 kHz) / level in the mix / carve:", HAVE.map((id) => `${id} ${M[id].toFixed(1)}/${over(fm, id).toFixed(1)}/${EXTRA[id].toFixed(0)}`).join("  "));
console.log("under 6 dB:", HAVE.filter((id) => M[id] < 6).join(" ") || "none", "| voices alone, level:", HAVE.map((id) => `${id} ${(over(allv, id) + gain).toFixed(1)}`).join(" "));
console.log("words less than 2 dB over the rest:", HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b]) => [`${id} ${w}`, rms(xv, a, b) - rms(xr, a, b)])).filter((r) => r[1] < 2).map(([w, d]) => `${w} ${d.toFixed(1)}`).join("  ") || "none");
console.log("per shot, rms/peak | without voices:", TJ.shots.map((s) => `${s.shot}: ${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)} | ${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}/${(pk(rf, s.t0, s.t1) + gain).toFixed(0)}`).join("   "));
console.log(`first 3 s: ${rms(fm, 0, 3).toFixed(1)} dB, whole film ${rms(fm, 0, DUR).toFixed(1)} dB; without voices ${(rms(rf, 0, 3) + gain).toFixed(1)} / ${(rms(rf, 0, DUR) + gain).toFixed(1)}`);
ff("-i", `${TMP}/re.wav`, "-i", `${TMP}/live.wav`, "-i", `${TMP}/mus.wav`, "-filter_complex", "[0:a][1:a][2:a]amix=inputs=3:normalize=0", ...O, `${TMP}/raw.wav`);
const HZ = 44100, rs = pcm(`${TMP}/raw.wav`, ["-af", "highpass=f=200"], HZ), env = (a, t) => { let s = 0; const i0 = Math.round(t * HZ); for (let i = i0; i < i0 + 132; i++) s += (a[i] ?? 0) ** 2; return Math.sqrt(s / 132); };
const onset = (a, t, w = 0.03) => { let best = 0, at = 0, top = 0; for (let d = -w; d <= w; d += 0.001) top = Math.max(top, env(a, t + d)); for (let d = -w; d <= w; d += 0.001) { const g = env(a, t + d) - env(a, t + d - 0.004); if (g > best) { best = g; at = d; } } return [Math.round(at * 1000) + 1, Math.round(dB(top) + gain)]; };
const ho = HITS.map(([n, t]) => [n, ...onset(rs, t)]); console.log("hits, steepest rise in ms from the cue (level dB):", ho.map(([n, d, l]) => `${n} ${d}(${l})`).join("  ")); console.log("hits over 15 ms:", ho.filter((h) => Math.abs(h[1]) > 15).map((h) => h[0]).join(", ") || "none");
const downIn = (t) => { const ref = Math.max(rms(rf, t - 0.12, t), -60); let d = 0; while (d < 0.2 && rms(rf, t + d, t + d + 0.006) > ref - 30 && rms(rf, t + d, t + d + 0.006) > -62) d += 0.002; return Math.round(d * 1000); };
console.log("stops, ms until everything but the voice is gone:", [...HOLES.map((h) => [h[0], h[1]]), ["black", BLACK]].map(([n, t]) => `${n} ${downIn(t)}`).join("  "));
console.log("holes, without the voices (rms dB):", HOLES.map(([n, a, b]) => `${n} ${a.toFixed(2)}-${b.toFixed(2)} (${(b - a).toFixed(2)} s): ${(rms(rf, a + 0.012, b - 0.012) + gain).toFixed(0)}`).join("  "), "| black", rms(fm, BLACK + 0.03, DUR).toFixed(0));
{ const L = [], sh = (t) => TJ.shots.find((s) => t < s.t1 - 1e-6)?.shot; for (let t = 0; t < DUR - 0.08; t += 0.02) L.push([t, rms(fm, t, t + 0.08)]); L.sort((a, b) => b[1] - a[1]); const top = []; for (const [t, v] of L) if (top.every(([u]) => Math.abs(u - t) > 0.6)) { top.push([t, v]); if (top.length === 12) break; } console.log("the twelve loudest places (80 ms, voices too):", top.map(([t, v]) => `${t.toFixed(2)} (shot ${sh(t)}) ${v.toFixed(1)}`).join("  ")); }
const f44 = pcm(mixPath, [], HZ, 2), nX = f44.length / 2; let jump = 0; for (let i = nX - 200; i < nX - 1; i++) jump = Math.max(jump, Math.abs(f44[2 * i + 2] - f44[2 * i])); let co = 0, l2 = 0, r2 = 0; for (let i = 0; i < nX; i++) { co += f44[2 * i] * f44[2 * i + 1]; l2 += f44[2 * i] ** 2; r2 += f44[2 * i + 1] ** 2; }
console.log(`loop: step from the last sample to the first ${Math.abs(f44[0] - f44[2 * (nX - 1)]).toFixed(4)} (biggest step in the last 5 ms ${jump.toFixed(4)}), level last 50 ms ${rms(fm, DUR - 0.05, DUR).toFixed(0)}, first 50 ms ${rms(fm, 0, 0.05).toFixed(0)} | left/right correlation ${(co / Math.sqrt(l2 * r2)).toFixed(2)}`);
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => r.join(" ")).join("\n"));

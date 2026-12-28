// Sound mix for The Headless Mule ("If I ask you to smile, it isn't me"): voices + THE GUITAR + score (sound/score.py) + the fire that breathes + real effects -> mix at the board's 1x clock, stereo.
// REBUILD after a new timing, from the repo root, nothing typed by hand:
//   python3 storyboards/series/legend/headless-mule-smile/make-timing.py              # takes -> out/legend-hs/vo + timing.json
//   nice -n 19 python3 storyboards/series/legend/headless-mule-smile/sound/score.py   # timing.json -> sound/{gtr,orch,pulse}.ogg + score.json (its header says how the CC0 instruments come into out/instruments/)
//   nice -n 19 node storyboards/series/legend/headless-mule-smile/hs-mix.mjs          # -> /mnt/project-files/videos/folklore-legend/headless-mule/new-story-2026-12-27/sound/mix-1x.wav (or [out.wav]); prints the checks; TABLE=1 prints every sound
// Nothing here is a typed board time: shots, framings, cues and words come from timing.json.
// THE FIRE BREATHES: into() = real flames drawn in, they swell and stop dead (it searches); roar() = the same flames bursting out (it has seen something). It never gets a voice.
// WHEN IT STOPS, EVERYTHING STOPS: HOLES cut music, fire and effects within 8 ms. What may sound inside a hole (a breath) is on the bus "live".
// Buses: vo | live | mus (guitar, strings, drums) | re (effects) | bed (fire, wind). Under each line the band 0.9 to 5 kHz of everything else steps back by as much as THIS line needs (measured) until the line is 6 dB over all the rest (1 to 4 kHz).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness (LUFS), all measured. Files come through shelf() or are this film's own cuts (sound/fx, all CC0, see sound/cuts.py; shelf sounds: CC0 or our own generator, see assets/sfx).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), SC = J("sound/score.json"), FI = J("sound/fx.json"), Q = TJ.cues;
if (Math.abs(SC.end - TJ.end) > 1e-6) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/headless-mule/new-story-2026-12-27/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TMP = "out/hs/a1/mix", VO = "out/legend-hs/vo"; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, BLACK = TJ.black, PRE = 0.07, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => { const f = SH[n].framings?.find((f) => f[0] === k); if (!f) throw new Error(`shot ${n}: no framing ${k}`); return f[1] + s; };
const word = (id, w) => { const L = TJ.lines[id].words, lc = w.toLowerCase(), r = L.find((v) => v[0].toLowerCase().replace(/[.,!?]/g, "") === lc) ?? L.find((v) => v[0].toLowerCase().startsWith(lc)); if (!r) throw new Error(`${id}: no word ${w}`); return r; };
const W = (id, w, s = 0) => word(id, w)[1] + s, VE = (id, s = 0) => TJ.lines[id].voEnd + s, V0 = (id, s = 0) => TJ.lines[id].voiced[0][0] + s;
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

// ---- voices: [LUFS over the common level, eq]. Grandma: close, warm, kind (the chest a little forward), never a monster. DOOR: a hint of wood: a small high cut and the board's short echo; L03 only from "Lock me in!" on
const WARM = "equalizer=f=220:t=o:w=1.3:g=1.5,equalizer=f=3000:t=o:w=1.5:g=1.5,", FULL = "equalizer=f=300:t=o:w=1.4:g=1.5,equalizer=f=2600:t=o:w=1.4:g=1.5,highshelf=f=7000:t=q:w=0.7:g=-2,";
const WOOD = "highshelf=f=4200:t=q:w=0.6:g=-3.5,equalizer=f=420:t=o:w=1:g=1.5,aecho=1:0.9:11|23:0.14|0.09,", EQ = { N: "", G: WARM, K: FULL }, UP = { L05: -0.6, L15: 0.8, L18: 1.4, L19: 0.8, L21: 0.4 }, DOOR = ["L06", "L11", "L19", "L21"];
const lufs = (file, pre) => { const k = `I|${file}|${pre}`; if (lv.has(k)) return lv.get(k); const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `aformat=channel_layouts=mono,${pre}apad=pad_dur=0.5,ebur128`, "-f", "null", "-"], { encoding: "utf8" }).stderr, v = parseFloat(e.slice(e.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)[1]); lv.set(k, v); return v; };
for (const id of HAVE) {
  const p = TAKE(id), pre = `highpass=f=75,${EQ[LINE[id].spk]}`, g = `volume=${(-19 + (UP[id] ?? 0) - lufs(p, pre)).toFixed(2)}dB`, lim = "alimiter=limit=0.9:level=false";
  if (id === "L03") { const v = TJ.lines.L03.voiced, x = (v.at(-2)[1] + v.at(-1)[0]) / 2 - LINE.L03.at; add(p, LINE.L03.at, `${pre}${g},volume='1-clip((t-${(x - 0.02).toFixed(3)})/0.04,0,1)':eval=frame,${lim}`); add(p, LINE.L03.at, `${pre}${WOOD}${g},volume='clip((t-${(x - 0.02).toFixed(3)})/0.04,0,1)':eval=frame,${lim}`); }
  else add(p, LINE[id].at, `${pre}${DOOR.includes(id) ? WOOD : ""}${g},${lim}`);
}

const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const under = (dip) => `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => { const s = Math.max(0, a - 0.14); return `min(clip((t-${s.toFixed(3)})/0.12,0,1),clip((${(b + 0.22).toFixed(3)}-t)/0.2,0,1))`; }).join("+")}))`;
const FX = (n) => `${D}sound/fx/${n}.ogg`;
BUS = "mus"; for (const [k, dip] of [["gtr", 1.5], ["orch", 3], ["pulse", 2]]) add(`${D}sound/${k}.ogg`, 0, `volume='${(1 / SC.scale[k]).toFixed(4)}*${under(dip)}':eval=frame`, "st");
const to = (b) => { BUS = b; }; to("re");
// ---- one sound: peak in dBFS, its loudest moment at t (through shelf: quiet lead-in skipped); on = its start at t; p = place
const src = (id, take) => id.startsWith("fx:") ? { file: FX(id.slice(3)), skip: 0, hit: FI[id.slice(3)].hit, sec: FI[id.slice(3)].sec } : shelf(id, take);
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
// ---- the fire
const into = (k, tEnd, db, { len = 9, r = 1, pre = "", p = 0 } = {}) => { const s = FI[`in-${k}`], L = Math.min(len, s.hit / r); cut(`fx:in-${k}`, 0, s.hit - L * r, tEnd - L, db, L, { pre: rate(r) + pre, fi: Math.min(0.25, L / 3), fo: 0.006, p }); };
const roar = (k, t, db, len, { r = 1, pre = "", p = 0, fi = 0, fo = 0.5, stop = 0 } = {}) => one(`fx:roar-${k}`, t, db, len, { pre: rate(r) + pre, p, fi, fo, stop, on: k !== 1 });
// one slow breath of it, T s long: drawn in, let go; never twice the same
let nP = 0; const puff = (t, T, db, { pre = LP(2600), p = 0, stop = 0 } = {}) => { const k = nP++; into(1 + k % 3, t + 0.45 * T, db, { len: 0.42 * T, r: [0.9, 0.82, 0.96][k % 3], pre, p }); roar([2, 4, 3][k % 3], t + 0.52 * T, db - 1, 0.46 * T, { r: [0.8, 0.86, 0.76][k % 3], pre, p, fi: 0.16 * T, fo: 0.26 * T, stop }); };
const BODY = [["fx:fire-body", 0]], CRACK = [["fire-crackle", 0], ["fire-crackle", 1], ["fire-big", 0]], WILD = [["sd-crackle", 1], ["house-fire", 0], ["sd-crackle", 2], ["house-fire", 3]];
const fire = (a, b, db, { fi = 0.02, fo = 0.02, p = 0, crack = -2, pre = "", wild = 0 } = {}) => { to("bed"); bed(BODY, a, b, db, { pre: "highpass=f=90," + pre, fi, fo, p }); bed(CRACK, a, b, db + crack, { pre: "highpass=f=500," + pre, fi, fo, p: typeof p === "number" ? p + 0.25 : p }); if (wild) bed(WILD, a, b, db + wild, { pre, fi, fo, p: typeof p === "number" ? p - 0.2 : p }); to("re"); };
const BEHIND = LP(1500);                                                   // the thing on the other side of the planks
const hoof = (t, db, k = 0, p = 0, r = 0.78) => { one(`fx:hoof-${1 + k % 5}`, t, db, 0.32, { pre: rate(r + 0.03 * (k % 3)), fo: 0.12, p }); one("kr-hoof-stairs", t, db - 4, 0.3, { take: [5, 6, 7, 4][k % 4], pre: rate(0.72), fo: 0.12, p }); one("thump-wood", t, db - 3, 0.3, { take: k % 2, pre: rate(0.62), fo: 0.18, p }); };
const ram = (t, db, { r = 0.8, k = 1, len = 1, pre = "", p = 0, fo = 0.4 } = {}) => one(`fx:ram-${k}`, t, db, len, { pre: rate(r) + pre, fo, p });
const drip = (t, db, k = 0, p = 0) => { one("drip", t, db, 0.3, { take: k % 4, pre: rate(1.15 - 0.08 * (k % 3)), p }); };
const creak = (t, db, len, { take = 0, r = 1, p = 0 } = {}) => one("floorboards", t, db, len, { take, on: true, pre: rate(r), fi: 0.04, fo: 0.2, p });

// ==== 1: fire licks close by, out of her collar, from frame 0; it jumps up at the shadow; the girl breathes through her nose under the hand
fire(0, S(2, 0.15), -34, { fi: 0.004, fo: 0.3, crack: 0, p: -0.1 }); to("bed"); bed([["torch-flame", 0]], 0, S(2), -36, { pre: "highpass=f=300,", fi: 0.004, fo: 0.2, p: 0.3 }); to("re");
roar(3, Q.flare1 - 0.014, -11, 0.95, { r: 1.05, pre: "highpass=f=160,", fi: 0.004, fo: 0.6 }); hit("flare1", Q.flare1); cloth(Q.slide1[0], -24, 4, 0.5); breath("s2-scared", 0, VE("L01", 0.04), -22, 0.35, { pre: rate(1.1) });
// ==== 2: THE PRINT: a stamp on boards, it hisses; the empty chair creaks
fire(S(2), S(3, 0.05), -44, { fo: 0.1, pre: LP(4000) }); ram(Q.print2, -4, { r: 0.72, k: 1, len: 1, pre: LP(3500) }); hoof(Q.print2, -7, 1, 0, 0.62); hit("print2", Q.print2); one("fx:sizzle-1", Q.print2 + 0.06, -16, 0.7, { on: true, fo: 0.4 }); one("cg-iron-hiss", Q.print2 + 0.1, -21, 1.5, { take: 3, on: true, pre: HP, fi: 0.05, fo: 1 });
one("bs-chair", VE("L02", 0.2), -15, 0.6, { take: 0, pre: rate(0.85), fo: 0.25, p: 0.15 });
// ==== 3: the cloth, fast; the fire grows; the door; the string snaps (its note is gone from the score); SLAM
one("ks-cloth-rip", Q.pull3[0] + 0.1, -17, 0.35, { take: 3, pre: LP(4500), p: -0.2 }); one("vl-cloth-throw", Q.pull3[0] + 0.12, -7, 0.34, { take: 1, pre: rate(0.9), p: -0.2 }); one("cloth-flap", (Q.pull3[0] + Q.pull3[1]) / 2, -13, 0.6, { p: 0.1 }); one("vl-cloth-throw", Q.pull3[1] - 0.03, -13, 0.36, { take: 6, pre: rate(0.8), p: 0.1 }); 
fire(S(3), F(3, "B", 0.1), -37, { fo: 0.15 }); fire(F(3, "B"), Q.slam3, -31, { fi: 0.3, fo: 0.008, wild: 0 }); roar(2, F(3, "B", 0.05), -15, 1.5, { r: 1.05, pre: "highpass=f=140,", fi: 0.2, stop: Q.slam3 });
cloth(F(3, "B", 0.02), -17, 3, 0.45, 0.2); creak(F(3, "B", 0.12), -17, 0.6, { p: 0.2 }); one("door-creak-real", Q.shut3[0], -15, Q.shut3[1] - Q.shut3[0] - 0.03, { take: 1, on: true, pre: rate(1.1), fi: 0.15, fo: 0.02, p: 0.15 });
to("live"); one("fx:snap-1", SC.snap, -6, 1.1, { fo: 0.6 }); one("fx:snap-2", SC.snap, -10, 0.9, { fo: 0.6, p: 0.2 }); hit("string snaps", SC.snap); to("re");
const slam = (t, db, { p = 0, r = 0.85 } = {}) => { one("fx:slam-1", t, db, 0.45, { pre: rate(r), p }); one("fx:slam-2", t, db - 3, 0.9, { pre: rate(r), fo: 0.4, p }); ram(t, db - 2, { r: 0.7, k: 3, len: 0.5, p }); one("door-slam-real", t, db - 4, 0.7, { take: 1, pre: rate(0.8), fo: 0.4, p }); };
slam(Q.slam3, -5); hit("slam3", Q.slam3);
// ==== 4: heavy old iron: the key turns; it glints; a breath drawn in behind the planks: THE BLOW; splinters, the iron shakes; the lock glows and hisses; the key behind her back; it dies
const turn = (k, [a, b], db, p = 0) => { const s = FI[`turn-${k}`], L = b - a, r = Math.max(0.7, Math.min(1.15, s.hit / L)); cut(`fx:turn-${k}`, 0, Math.max(0, s.hit - L * r), b - Math.min(L, s.hit / r) - (k === 1 ? 0.02 : 0), db, Math.min(L, s.hit / r) + 0.3, { pre: rate(r), fi: 0.02, fo: 0.2, p }); one(`fx:clack-${1 + k % 3}`, b, db + 1, 0.45, { pre: rate(0.78), fo: 0.2, p }); one("ax-bolt", b, db - 5, 0.4, { take: 2, pre: rate(0.75), fo: 0.2, p }); };
turn(1, Q.turn4, -8); hit("turn4", Q.turn4[1]); one("cg-iron-ting", Q.glint4, -19, 0.6, { pre: rate(1.25), fo: 0.4 }); hit("glint4", Q.glint4); into(1, Q.blow4 - 0.03, -12, { len: 1.5, pre: LP(2400) });
fire(Q.slam3 + 0.15, Q.blow4, -43, { fi: 0.3, pre: BEHIND, crack: -4 });
{ const t = Q.blow4; ram(t, 1, { r: 0.72, k: 1, len: 1.1 }); ram(t, -1, { r: 0.6, k: 4, len: 0.8 }); hoof(t, -4, 0, 0, 0.55); one("golem-door-split", t, -5, 1.6, { fo: 0.7 }); one("wood-crack", t, -6, 0.9, { take: 0, fo: 0.4, p: -0.2 }); one("bs-clang", t, -11, 0.6, { take: 1, pre: rate(0.7), fo: 0.4, p: 0.1 }); one("metal-clank", t + 0.12, -16, 1.1, { fo: 0.6, p: 0.15 }); roar(3, t + 0.02, -9, 1.6, { r: 0.9, pre: LP(3200), fo: 0.9 }); hit("blow4", t); }
one("fx:drop-1", Q.red4, -14, Q.dark4[1] - Q.red4, { fo: Math.min(1.2, Q.dark4[1] - Q.red4) }); one("cg-iron-hiss", Q.red4 + 0.02, -19, Q.dark4[0] - Q.red4 + 0.1, { take: 3, on: true, pre: HP, fi: 0.05, fo: 0.5 });
breath("re-gasp", 0, Q.blow4 + 0.3, -17, 0.5, { pre: rate(1.1), p: 0.15 }); cloth(Q.hide4[0], -14, 1, 0.35, 0.1); cloth(Q.hide4[1] - 0.12, -18, 2, 0.3, 0.1); one("iz-flamehiss", Q.dark4[0] + 0.05, -20, 0.6, { pre: rate(0.9), fo: 0.4 }); breath("bb-breath", 1, F(4, "C", 0.35), -20, 0.65, { fo: 0.35 });
// ==== 5: hoofs on boards: heavy, dry, uneven; wood that creaks; fire close to the hole; it draws in ... and ROARS at us
fire(S(5), Q.look5 - 0.02, -38, { fi: 0.02, crack: 1 }); fire(Q.look5, S(6, 0.05), -33, { fi: 0.01, fo: 0.2, wild: 1 });
Q.steps5.forEach((t, i) => { hoof(t, -7 + [0, -2, 1, -1, 1][i % 5], i, -0.5 + 0.2 * i); hit(`step ${i + 1}`, t); if (i % 2 === 0) creak(t + 0.1, -18, 0.5, { take: i % 4 / 2, r: 0.85, p: -0.4 + 0.2 * i }); one("fx:hoof-4", t + 0.21 + 0.03 * (i % 2), -17, 0.2, { pre: rate(0.9), p: -0.5 + 0.2 * i }); });
cloth(S(5, 0.1), -20, 3, 0.6, -0.3); cloth(Q.crawl5[1] - 0.4, -20, 2, 0.6, 0.2); into(2, Q.look5 - 0.03, -10, { len: 0.75 }); roar(2, Q.look5, -4, S(6, 0.3) - Q.look5, { fo: 1.2 }); roar(4, Q.look5, -7, 1.2, { r: 0.85, fo: 0.8 }); hit("look5", Q.look5);
// ==== 6: the glow slides behind the wood, left to right, and stops: nothing; one breath
{ const [a, b] = Q.slide6, pan = `(-0.9+1.5*clip((t-${a.toFixed(3)})/${(b - a).toFixed(3)},0,1))`; fire(S(6), Q.stop6, -34, { fi: 0.1, fo: 0.03, p: pan, pre: LP(2300), crack: 1 }); [0, 1].forEach((i) => into(1 + i, a + (b - a) * (0.55 + 0.45 * i), -17, { len: 0.42 * (b - a), r: 0.85, pre: LP(2000), p: pan })); creak(a + 0.3, -21, 0.5, { r: 0.8, p: -0.4 }); creak(b - 0.2, -20, 0.5, { take: 1, r: 0.8, p: 0.4 }); }
into(3, Q.stop6, -18, { len: 0.7, pre: LP(2000), p: 0.5 }); to("live"); breath("bb-breath", 2, Q.stop6 + 0.4, -21, 0.8, { fo: 0.4 }); to("re");
// ==== 7: proud: she stamps up. 8: EVERYTHING STOPS; only the fire breathes, very softly; it has listened
cloth(S(7, 0.02), -23, 1, 0.3); to("live"); into(1, V0("L08", -0.10), -29, { len: V0("L08") - Q.still8 - 0.2, r: 0.8, pre: LP(1800), p: 0.4 }); to("re"); roar(2, VE("L08", 0.06), -24, S(9) - VE("L08"), { r: 0.75, pre: LP(1800), fi: 0.3, fo: 0.5, p: 0.4 });
// ==== 9: the fire goes out; AN OLD WOMAN CRIES behind a thick door; the cloth has slipped
fire(S(9, -0.2), Q.out9[1], -37, { fi: 0.2, fo: Q.out9[1] - Q.out9[0], pre: BEHIND }); one("bs-snuff", Q.out9[0] + 0.1, -19, 0.6, { take: 1, pre: rate(0.75) + LP(2500), fo: 0.3 }); 
{ const [a, b] = Q.cry9, c = FI.cry.sec; add(FX("cry"), a, `atempo=${(c / (b - a)).toFixed(4)},atrim=0:${(b - a).toFixed(3)},afade=t=out:st=${(b - a - 0.35).toFixed(3)}:d=0.35,lowpass=f=2300,equalizer=f=350:t=o:w=1.2:g=3,aecho=1:0.9:17|37|61:0.22|0.16|0.1,volume=${(-11 - level(FX("cry"), "lowpass=f=2300,").peak).toFixed(2)}dB`, 0.12); rows.push(["fx:cry", a.toFixed(2), "-13"]); }
cloth(Q.look9 - 0.25, -21, 4, 0.5, -0.1); breath("s2-scared", 3, VE("L09", 0.25), -22, 0.7, { p: -0.1 });
// ==== 10: a small hand on wood
one("iz-handlaid", Q.touch10, -15, 0.4, { pre: LP(4000), fo: 0.2 }); one("hand-pat", Q.touch10, -17, 0.25, { take: 1, pre: rate(0.7) + LP(2500) }); hit("touch10", Q.touch10); creak(Q.touch10 + 0.15, -25, 0.5, { take: 1 });
// ==== 11: "No!" and all is still; she holds her breath, and lets it go only at the cut
to("live"); breath("re-gasp", 4, V0("L11", 0.60), -21, 0.38, { pre: rate(1.1) }); breath("bb-breath", 0, S(12, -0.28), -18, 1.0, { fo: 0.5 }); to("re");
// ==== 12: the key turns: heavy
turn(2, Q.turn12, -7); hit("clack12", Q.clack12); one("fx:clack-2", Q.clack12, -5, 0.45, { pre: rate(0.7), fo: 0.25 }); cloth(F(12, "B", -0.1), -23, 0, 0.3);
// ==== 13: the door; Grandma's hand feels for the frame; she gets up. No fire at all
one("door-creak-real", Q.open13[0], -9, Q.open13[1] - Q.open13[0] + 0.25, { take: 1, on: true, pre: rate(0.85), fi: 0.05, fo: 0.3 }); one("hinge-squeal", Q.open13[0] + 0.1, -20, 0.8, { on: true, pre: rate(0.75) + LP(3500), fi: 0.1, fo: 0.3 });
one("iz-handlaid", Q.feel13, -14, 0.4, { take: 0, pre: rate(0.85) + LP(4500), p: 0.3 });  [0.42, 0.8].forEach((d, i) => one("iz-handlaid", Q.feel13 + d, -19, 0.35, { take: 1 - i, pre: rate(0.8) + LP(4000), p: 0.35 })); one("bs-nails-wood", Q.feel13 + 0.15, -25, 0.5, { on: true, take: 1, pre: rate(0.8), fi: 0.05, p: 0.35 }); cloth(VE("L13", 0.05), -20, 3, 0.6); creak(VE("L13", 0.15), -20, 0.5, { r: 0.9 });
// ==== 14: milk, beside the cup: on wood, and over the edge; the window: night wind; then nothing
one("bs-cups", S(14, 0.06), -21, 0.3, { take: 3 }); { const [a, b] = Q.pour14, m = Q.miss14; one("fx:milk", a, -10, b - a, { on: true, fi: 0.05, fo: 0.15 }); for (let t = m, i = 0; t < b - 0.2; t += 0.27 + 0.05 * (i % 2), i++) one(`fx:spill-${1 + i % 4}`, t, i ? -14 : -10, Math.min(0.55, b - t), { pre: rate(0.9 + 0.05 * (i % 3)), fo: 0.2, p: 0.2 });
  for (let t = m + 0.33, i = 0; t < b - 0.03; t += [0.23, 0.17, 0.26, 0.14][i % 4], i++) drip(t, -14 + (i % 3), i, 0.35); }
to("bed"); bed([["iz-nightwind", 0]], F(14, "W", -0.03), Q.smile14, -31, { pre: "highpass=f=160,", fi: 0.12, fo: 0.02, p: 0.2 }); bed([["crickets", 0]], F(14, "W"), Q.smile14, -46, { pre: "highpass=f=1500,lowpass=f=6000,", fi: 0.2, fo: 0.02, p: 0.35 }); to("re");
// ==== 15: a bare room; the bench; she presses her lips together; the face burns like paper; it comes up; THE HOOF on the table, the cups jump; it stands there and roars
one("bs-chair", S(15, 0.12), -18, 0.5, { take: 3, pre: rate(0.8) }); creak(VE("L15", 0.04) - 0.2, -21, 0.4, { take: 1, r: 0.8, p: -0.2 }); to("live"); breath("bb-breath", 3, Q.lips15, -19, 0.45, { pre: rate(1.05) }); to("re");
one("bs-chair", F(15, "G", -0.02), -18, 0.55, { take: 1, pre: rate(0.75), p: 0.2 });
{ const [a, b] = Q.burn15, h = Q.hoof15; one("re-paper-burn", a, -13, h - a, { take: 2, on: true, fi: 0.01, fo: 0.05 }); one("re-paper-burn", a + 0.4 * (b - a), -9, h - a - 0.4 * (b - a), { take: 3, on: true, fi: 0.3, fo: 0.02 }); one("paper-crumple", a, -13, 1.4, { on: true, fi: 0.02, fo: 0.5 }); one("fire-whoosh", a, -11, h - a, { pre: rate(0.85) }); into(1, h - 0.03, -6, { len: 1.6 }); fire(a, h, -34, { fi: 1.2, fo: 0.01, wild: 2 });
  ram(h, 0, { r: 0.66, k: 1, len: 1.2 }); ram(h, -2, { r: 0.55, k: 4, len: 0.9 }); hoof(h, -2, 2, 0, 0.5); one("wood-crack", h, -8, 0.8, { take: 1, fo: 0.4 }); hit("hoof15", h); one("bs-cups", h + 0.12, -8, 0.8, { take: 0, p: 0.35 }); one("cups-clank", h + 0.2, -10, 0.8, { p: -0.35 }); one("hs-cup-break", h + 0.42, -11, 0.9, { take: 2, p: 0.5 });
  roar(2, h + 0.05, -5, S(16, 0.1) - h, { r: 0.92, fo: 0.25 }); roar(1, h + 0.9, -9, 2.2, { r: 0.9, stop: S(16, 0.05) }); fire(h, S(16, 0.02), -35, { fi: 0.01, fo: 0.05, wild: 2 }); }
// ==== 16: THE HOLD: no music. The fire's breath passes, slowly, very close, from the right to the middle; she holds hers. The spoon: a thin ring; the whip; it spins; the stamp: flat
{ const [a, b] = Q.past16, g = Q.glint16, pan = `(0.95-0.95*clip((t-${a.toFixed(3)})/${(b - a).toFixed(3)},0,1))`, NEAR = "highpass=f=110,equalizer=f=3000:t=o:w=1.5:g=3,";
  fire(a - 0.08, g, -40, { fi: 0.2, fo: 0.02, p: pan, crack: 3 }); into(1, a + 0.36 * (b - a), -12, { len: 0.36 * (b - a) - 0.05, r: 0.72, pre: NEAR, p: pan }); roar(2, a + 0.42 * (b - a), -14, 0.34 * (b - a), { r: 0.7, pre: NEAR + LP(5000), fi: 0.3, fo: 0.5, p: pan }); into(3, b + 0.1, -12, { len: 0.62, r: 0.85, pre: NEAR, p: pan });
  to("live"); breath("re-gasp", 1, S(16, 0.12), -20, 0.32, { pre: rate(1.1), p: -0.15 }); breath("s2-scared", 1, VE("L16", -0.02), -24, 0.3, { p: -0.15 }); to("re");
  one("cg-iron-ting", g, -13, 0.9, { pre: rate(1.35), fo: 0.4, p: -0.1 }); one("cg-iron-ting", g + 0.008, -18, 0.9, { take: 1, pre: rate(1.9), fo: 0.4, p: 0.1 }); hit("glint16", g); }
{ const w = Q.whip16, th = Q.throw16, st = Q.stamp16; one("tk-bolo-swing", w, -5, 0.4, { pre: rate(0.7), p: 0.2 }); one("wind-gust", w, -10, 0.6, { pre: rate(1.2) }); one("neck-snap", w, -8, 0.4, { pre: rate(0.75) }); roar(2, w, -5, st - w, { fo: 0.05 }); hit("whip16", w);
  one("tk-bolo-swing", th, -12, 0.25, { pre: rate(1.3), p: -0.2 }); const n = Math.max(3, Math.round((st - th - 0.2) / 0.085)); for (let i = 0; i < n; i++) one("cg-iron-ting", th + 0.05 + 0.085 * i, -15 + i % 2, 0.12, { take: i % 2, pre: rate(1.5 + 0.12 * (i % 3)), fo: 0.08, p: -0.3 + 0.7 * i / n }); one("fx:spoon-1", st - 0.13, -9, 0.3, { p: 0.35 });
  ram(st - 0.01, 0, { r: 0.62, k: 4, len: 0.9 }); ram(st - 0.01, -1, { r: 0.7, k: 1, len: 1.1 }); hoof(st - 0.01, -2, 3, 0, 0.5); [1, 2, 3].forEach((k) => one(`fx:crush-${k}`, st, -5 - k, 0.5, { pre: rate(0.8 + 0.08 * k), fo: 0.2, p: 0.15 * (k - 2) })); one("metal-screech", st + 0.12, -20, 0.5, { on: true, pre: rate(0.9), fi: 0.03, fo: 0.3 }); hit("stamp16", st);
  fire(Q.glint16, S(17), -36, { fi: 0.2, fo: 0.05, crack: 1 }); roar(4, st + 0.05, -9, 1.1, { r: 0.8, fo: 0.8 }); puff(st + 1.05, S(17, 0.35) - st - 1.05, -13); }
// ==== 17: it searches
fire(S(17), Q.rip18, -39, { fi: 0.05, fo: 0.1 }); puff(S(17, 0.4), 1.7, -17, { p: 0.4 }); hoof(S(17, 0.75), -15, 1, 0.5, 0.7); hoof(S(17, 1.95), -14, 4, 0.3, 0.7);
// ==== 18: the cloth; THE FLASH: the fire goes white; the neck whips round
one("ks-cloth-rip", Q.rip18, -7, 0.6, { take: 0, fo: 0.3, p: -0.1 }); one("vl-cloth-throw", Q.rip18, -6, 0.36, { take: 3, pre: rate(0.85), p: -0.1 }); one("cloth-flap", Q.rip18 + 0.25, -13, 0.5, { p: -0.3 }); hit("rip18", Q.rip18); into(2, Q.flash18 - 0.025, -9, { len: 0.7 });
{ const f = Q.flash18; roar(2, f, -2, Q.throw19 - f, { r: 1.1, pre: "highshelf=f=3500:t=q:w=0.6:g=5,", fo: 0.8 }); roar(4, f, -5, 1.2, { r: 1.2, fo: 0.7 }); one("fire-whoosh", f, -6, 1.2, { fo: 0.7 }); hit("flash18", f); one("neck-snap", Q.snap18, -6, 0.5, { pre: rate(0.7) }); one("bone-break", Q.snap18, -10, 0.4, { pre: rate(0.75), fo: 0.2 }); one("tk-bolo-swing", Q.snap18, -8, 0.4, { pre: rate(0.65), p: 0.2 }); fire(f, Q.slam19, -36, { fi: 0.01, fo: 0.008, wild: 1 }); }
// ==== 19: she throws; the giant goes over our heads, left to right: roar, wind, hoofs; THE DOOR; the key with both hands; fire breathes in the cracks, and so does she
{ const [a, b] = Q.leap19, pan = `(-0.85+1.7*clip((t-${(a - 0.1).toFixed(3)})/${(b - a + 0.2).toFixed(3)},0,1))`; one("tk-bolo-swing", Q.throw19, -6, 0.4, { pre: rate(0.75), p: -0.2 }); one("wing-flap", Q.throw19 + 0.06, -15, 0.3, { pre: rate(1.2) }); hit("throw19", Q.throw19);
  roar(1, (a + b) / 2, -2, 2.6, { r: 1.25, p: pan, stop: Q.slam19 }); one("wind-gust", a, -7, b - a + 0.3, { on: true, pre: rate(0.8), fi: 0.1, fo: 0.25, p: pan }); [a - 0.12, a, b, b + 0.13, b + 0.29].forEach((t, i) => { if (t < Q.slam19 - 0.1) hoof(t, i < 2 ? -6 : -5, i, i < 2 ? -0.7 : 0.6, 0.62); });  creak(b + 0.05, -14, 0.4, { r: 0.7, p: 0.5 });
  const t = Q.slam19; slam(t, 0, { r: 0.7 }); ram(t, -1, { r: 0.55, k: 1, len: 1.3, fo: 0.8 }); one("door-slam-hall", t, -3, 1.4, { pre: rate(0.75), fo: 0.9 }); one("bs-clang", t, -11, 0.6, { take: 0, pre: rate(0.65), fo: 0.4 }); hit("slam19", t); roar(3, t + 0.02, -12, 1.2, { r: 0.8, pre: BEHIND, fo: 0.8 });
  turn(3, Q.key19, -7); one("fx:clack-2", Q.key19[1], -4, 0.45, { pre: rate(0.68), fo: 0.25 }); hit("key19", Q.key19[1]); breath("breath-panic", 0, t + 0.35, -17, Q.key19[1] - t - 0.4, { pre: rate(1.18), fo: 0.2, p: -0.1 }); }
const CR = LP(2600), z22 = Q.white22 + 0.05;
fire(Q.slam19 + 0.3, S(20, 0.4), -38, { fi: 0.6, fo: 1.2, pre: CR }); puff(Q.breath19 - 0.05, S(20, -0.25) - Q.breath19, -13, { pre: CR, p: 0.15 }); breath("breath-scared", 1, Q.breath19 + 0.1, -21, S(20) - Q.breath19 - 0.1, { pre: rate(1.15), fo: 0.5, p: -0.1 });
// ==== 20, 21: warm as a hug; but the breath in the cracks never goes out. Her forehead on the wood; a small wet breath before she smiles
for (let t = S(20, 0.1), i = 0; t < z22 - 1.7; t += 2.55 + 0.2 * (i % 2), i++) puff(t, 2.4, -25, { pre: LP(1900), p: 0.2 }); fire(S(20, -0.6), z22 - 0.4, -47, { fi: 0.8, fo: 0.5, pre: CR });
cloth(Q.lean20[0], -24, 4, 0.6); one("iz-handlaid", Q.lean20[1], -21, 0.4, { pre: LP(3000) });  breath("s2-scared", 4, Q.tear21 + 0.05, -23, 0.4); breath("s2-happy", 0, Q.smile21[0] - 0.42, -25, 0.38, { pre: LP(5000) });
// ==== 22: white: all the fire of the film drawn IN, and gone: half a second of nothing; her two sentences; under them the iron begins to hiss, then it runs, drops, sizzles; black: cut dead
into(1, z22, -5, { len: 1.5 }); into(2, z22, -7, { len: 1.1, r: 1.15, pre: "highshelf=f=3000:t=q:w=0.6:g=5," }); into(3, z22, -9, { len: 0.8, p: -0.3 });
{ const v = V0("L21"), e = VE("L21"), [a, b] = Q.melt22; one("cg-iron-hiss", v + 0.02, -31, b - v, { take: 1, on: true, pre: HP, fi: 0.3, fo: 0.02, stop: b }); one("cg-iron-hiss", a, -28, b - a, { take: 0, on: true, pre: "highpass=f=400,", fi: 0.6, fo: 0.02, stop: b });
  for (let t = a + 0.12, i = 0; t < b - 0.12; t += [0.5, 0.36, 0.42, 0.27, 0.31, 0.22][i % 6], i++) { const db = t < e + 0.02 ? -23 : -11 + (i % 2); one(`fx:drop-${1 + i % 2}`, t, db, 0.9, { pre: rate(0.92 + 0.07 * (i % 3)), stop: b, p: 0.1 * (i % 3 - 1) }); one("splat", t, db - 6, 0.12, { pre: rate(1.2) }); }
  one("bus-creak", e + 0.05, -17, b - e - 0.05, { take: 3, on: true, pre: rate(0.8), fi: 0.1, fo: 0.02, stop: b }); fire(e, b, -34, { fi: 0.8, fo: 0.006, wild: 0 }); into(1, b, -8, { len: Math.min(1.1, b - e) }); }

// ---- the holes: music, fire, effects are gone. (red22 lies inside the last one on purpose: silence before her last words; its hiss begins with them)
const HOLES = [["6 the glow stops", Q.stop6, S(7) - 0.01], ["8 SILENCE", Q.still8, V0("L08", 0)], ["11 she holds her breath", Q.stop11, S(12, -0.01)], ["22 white, SILENCE", z22, V0("L21", -0.01)]], CUT = [["black", BLACK, DUR]];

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
const KEEP = [Q.blow4, Q.look5], kept = (a, b) => KEEP.some((t) => a < t + 0.1 && b > t - 0.02);            // the blow on the door and the roar at us keep their first 90 ms, although they fall on a word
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
console.log("stops, ms until everything but the voice is gone:", [["stop6", Q.stop6], ["still8", Q.still8], ["stop11", Q.stop11], ["white22", z22], ["black", BLACK]].map(([n, t]) => `${n} ${downIn(t)}`).join("  "));
console.log("holes, without the voices (rms dB):", HOLES.map(([n, a, b]) => `${n} ${a.toFixed(2)}-${b.toFixed(2)} (${(b - a).toFixed(2)} s): ${(rms(rf, a + 0.012, b - 0.012) + gain).toFixed(0)}`).join("  "), "| black until the last note", rms(fm, BLACK + 0.03, SC.last - 0.02).toFixed(0), "| the last note", rms(fm, SC.last, DUR).toFixed(0));
console.log("stretches without music, dB:", [["15 bare room", S(15), Q.burn15[0]], ["16 the hold", ...Q.past16], ["19 breath", Q.breath19, E(19)]].map(([n, a, b]) => `${n} ${rms(fm, a, b).toFixed(0)}`).join("  "), "| the cry alone", (rms(rf, Q.cry9[0], V0("L09", -0.05)) + gain).toFixed(0), "and after L09", (rms(rf, VE("L09", 0.1), Q.cry9[1] - 0.3) + gain).toFixed(0));
{ const L = [], sh = (t) => TJ.shots.find((s) => t < s.t1 - 1e-6)?.shot; for (let t = 0; t < DUR - 0.08; t += 0.02) L.push([t, rms(fm, t, t + 0.08)]); L.sort((a, b) => b[1] - a[1]); const top = []; for (const [t, v] of L) if (top.every(([u]) => Math.abs(u - t) > 0.6)) { top.push([t, v]); if (top.length === 12) break; } console.log("the twelve loudest places (80 ms, voices too):", top.map(([t, v]) => `${t.toFixed(2)} (shot ${sh(t)}) ${v.toFixed(1)}`).join("  ")); }
const f44 = pcm(mixPath, [], HZ, 2), nX = f44.length / 2; let jump = 0; for (let i = nX - 200; i < nX - 1; i++) jump = Math.max(jump, Math.abs(f44[2 * i + 2] - f44[2 * i])); let co = 0, l2 = 0, r2 = 0; for (let i = 0; i < nX; i++) { co += f44[2 * i] * f44[2 * i + 1]; l2 += f44[2 * i] ** 2; r2 += f44[2 * i + 1] ** 2; }
console.log(`loop: step from the last sample to the first ${Math.abs(f44[0] - f44[2 * (nX - 1)]).toFixed(4)} (biggest step in the last 5 ms ${jump.toFixed(4)}), level last 50 ms ${rms(fm, DUR - 0.05, DUR).toFixed(0)}, first 50 ms ${rms(fm, 0, 0.05).toFixed(0)} | left/right correlation ${(co / Math.sqrt(l2 * r2)).toFixed(2)}`);
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => r.join(" ")).join("\n"));

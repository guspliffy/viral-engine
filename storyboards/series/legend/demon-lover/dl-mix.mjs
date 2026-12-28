// Sound mix for The Demon Lover: voices + score (sound/score.py) + the sea behind the glass + real effects -> mix at the board's 1x clock, stereo.
// REBUILD after a new timing, from the repo root, nothing typed by hand:
//   python3 storyboards/series/legend/demon-lover/make-timing.py                          # takes -> out/legend-dl/vo + timing.json
//   nice -n 19 /tmp/snd/bin/python storyboards/series/legend/demon-lover/sound/score.py    # timing.json -> sound/{fiddle,orch,pulse}.ogg + score.json (its header says how scipy and the CC0 instruments come here)
//   nice -n 19 node storyboards/series/legend/demon-lover/dl-mix.mjs                       # -> /mnt/project-files/videos/folklore-legend/demon-lover/sound/mix-1x.wav (or [out.wav]); prints the checks; TABLE=1 prints every sound
// Nothing here is a typed board time: shots, framings, cues and words come from timing.json. A line without a recording is skipped (the report names it).
// THE KNOCK IS THE FILM: one file (sound/fx/knock.ogg), the same at 0.0, at 19 and at the end; her fists in 23 are the same blow, weaker and duller. BUBBLES ARE LIFE: one recording (merry) for Ned and for Jane; James never has any.
// WHEN IT STOPS, EVERYTHING STOPS: HOLES cut music, sea and effects within 8 ms. What may sound inside a hole is on the bus "live".
// Buses: vo | live | mus (fiddle, orchestra, drums) | re (effects) | bed (sea, rooms). Under each line the band 0.9 to 5 kHz of everything else steps back by as much as THIS line needs (measured) until the line is 6 dB over all the rest (1 to 4 kHz).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness (LUFS), all measured. Files come through shelf() or are this film's own cuts (sound/fx, all CC0, see sound/cuts.py; shelf sounds: CC0 or our own generator, see assets/sfx).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), SC = J("sound/score.json"), FI = J("sound/fx.json"), Q = TJ.cues;
const sum = (v) => v.reduce((a, b) => a + b, 0);
if (Math.abs(SC.end - TJ.end) > 1e-6 || Math.abs(SC.stamp - sum(Object.values(TJ.lines).map((l) => l.voEnd)) - sum(Object.values(Q).flat())) > 0.02) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/demon-lover/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TMP = "out/dl/a1/mix", VO = "out/legend-dl/vo"; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, BLACK = TJ.black, PRE = 0.1, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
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

// ---- voices: all equally loud, close and clear. James keeps his own tender voice everywhere, no monster: in 17 only a little more chest. PANE (James outside, Jane outside in 19): a hint of glass, a small high cut
const FULL = "equalizer=f=300:t=o:w=1.4:g=1.5,equalizer=f=2600:t=o:w=1.4:g=1.5,highshelf=f=7000:t=q:w=0.7:g=-2,", WARM = "equalizer=f=200:t=o:w=1.3:g=1.5,equalizer=f=3000:t=o:w=1.5:g=1.5,", CHEST = "equalizer=f=130:t=o:w=1.4:g=3.5,equalizer=f=3000:t=o:w=1.5:g=1.5,";
const GLASS = "highshelf=f=4500:t=q:w=0.6:g=-3.5,equalizer=f=480:t=o:w=1:g=1.2,", EQ = { N: "", J: WARM, W: WARM, T: WARM, K: FULL }, UP = {}, PANE = ["L02", "L05", "L07", "L13", "L17", "L19", "L28"], OWN = { L26: CHEST }, AT = { L31: 0.22 };
const lufs = (file, pre) => { const k = `I|${file}|${pre}`; if (lv.has(k)) return lv.get(k); const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `aformat=channel_layouts=mono,${pre}apad=pad_dur=0.5,ebur128`, "-f", "null", "-"], { encoding: "utf8" }).stderr, v = parseFloat(e.slice(e.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)[1]); lv.set(k, v); return v; };
for (const id of HAVE) {
  const p = TAKE(id), pre = `highpass=f=75,${OWN[id] ?? EQ[LINE[id].spk] ?? ""}${PANE.includes(id) ? GLASS : ""}`;
  add(p, LINE[id].at, `${pre}volume=${(-19 + (UP[id] ?? 0) - lufs(p, pre)).toFixed(2)}dB,alimiter=limit=0.9:level=false`, AT[id] ?? 0);
}

const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const under = (dip) => `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => { const s = Math.max(0, a - 0.14); return `min(clip((t-${s.toFixed(3)})/0.12,0,1),clip((${(b + 0.22).toFixed(3)}-t)/0.2,0,1))`; }).join("+")}))`;
const FX = (n) => `${D}sound/fx/${n}.ogg`;
BUS = "mus"; for (const [k, dip] of [["fiddle", 1.5], ["orch", 3], ["pulse", 2]]) add(`${D}sound/${k}.ogg`, 0, `volume='${(1 / SC.scale[k]).toFixed(4)}*${under(dip)}':eval=frame`, "st");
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
// ---- helpers of this film
const KEEPS = [];
const HITS = [], hit = (name, t) => HITS.push([name, t]);                  // what the checks measure: [name, board time]
const cloth = (t, db, k = 0, len = 0.5, p = 0) => one(["vl-cloth-throw", "iz-cloth", "s2-sheet", "mp-rustle", "bb-cloth"][k % 5], t, db, len, { take: k >> 1, on: true, fi: 0.02, pre: "highpass=f=180,", p });
const KN = (t, db, name, { pre = "", p = 0, len = 2.4 } = {}) => { one("fx:knock", t, db, len, { pre, p, fo: 0.6 }); hit(name, t); };      // THE KNOCK: always the one file
const into = (id, tEnd, db, { len = 9, r = 1, pre = "", p = 0, fi = 0.25, fo = 0.012 } = {}) => { const s = src(id, 0), L = Math.max(0.1, Math.min(len, s.hit / r)); cut(id, 0, Math.max(0, s.hit - L * r), tEnd - L, db, L, { pre: rate(r) + pre, fi: Math.min(fi, L / 3), fo, p }); };      // a rise that stops dead at tEnd
const SEA = [["fx:sea-under", 0]], WALL = [["fx:sea-wall", 0], ["waves-storm", 0]], HULL = [["waves-hull", 0], ["fx:sea-wall", 0]];
const sea = (a, b, db, { fi = 0.02, fo = 0.02, pre = "highpass=f=90,equalizer=f=480:t=o:w=1.6:g=6,", p = 0, wall = -6 } = {}) => { if (b - a < 0.15) return; to("bed"); bed(SEA, a, b, db, { pre, fi, fo, p }); if (wall !== null) bed(WALL, a, b, db + wall, { pre: "highpass=f=120," + LP(900), fi, fo, p: -p }); to("re"); };      // the sea behind the glass: it moves by, it never hums
const pane = (t, db, k = 0, p = 0, len = 1.6) => one(`fx:pane-${1 + k % 3}`, t, db, len, { on: true, fi: 0.02, fo: 0.5, p, pre: rate([1, 0.85, 0.75][k % 3]) });
const merry = (a, b, db, { pre = "", p = 0, ss = 0.4, fi = 0.02, fo = 0.1 } = {}) => { let t = a, i = 0; while (t < b - 0.05) { const L = Math.min(b - t, 6.6 - ss), last = t + L >= b - 0.05; cut("fx:merry", 0, ss, t, db, L, { pre, fi: i ? 0.2 : fi, fo: last ? Math.min(fo, L / 2) : 0.2, p }); if (last) break; t += L - 0.2; i++; } };      // the bubbles of the living: one recording for Ned and for Jane
const drip = (t, db, k = 0, p = 0) => { one("drip", t, db, 0.3, { take: k % 4, pre: rate(1.15 - 0.08 * (k % 3)), p }); };
const creak = (t, db, len, { take = 0, r = 1, p = 0 } = {}) => one("floorboards", t, db, len, { take, on: true, pre: rate(r), fi: 0.04, fo: 0.2, p });
const breath = (id, take, t, db, len, { pre = "", p = 0, fo = 0.25, stop = 0 } = {}) => one(id, t, db, len, { take, on: true, pre: "highpass=f=200," + pre, fi: 0.03, p, fo, stop });
const every = (a, b, d, fn) => { for (let t = a, i = 0; t < b; t += d * (1 + 0.18 * ((i * 7) % 5 - 2) / 2), i++) fn(t, i); };

// ==== 1: KNOCK. KNOCK. KNOCK. from frame 0; the sea behind the glass begins in the last .1 s of the film; at look1 the second face looks at us: a wet scrape over the pane, crab legs
Q.knock1.forEach((t, i) => KN(t, 2.5, `knock1.${i + 1}`));
{ const f = FX("sea-under"), ss = 9.3, L = S(2) + 0.02, g = -29.5 - level(f, "highpass=f=90,", ss, L).mean; BUS = "bed";
  add(f, 0, `atrim=start=${ss},asetpts=PTS-STARTPTS,highpass=f=90,atrim=0:${L.toFixed(3)},afade=t=out:st=${(L - 0.03).toFixed(3)}:d=0.03,volume=${g.toFixed(2)}dB`); add(f, DUR - PRE, `atrim=start=${(ss - PRE).toFixed(3)},asetpts=PTS-STARTPTS,highpass=f=90,atrim=0:${PRE + 0.02},afade=t=in:d=${PRE}:curve=qsin,volume=${g.toFixed(2)}dB`); rows.push(["bed fx:sea-under", `0.00-${S(2).toFixed(2)}`, "-29.5"]); BUS = "re"; }
pane(1.45, -15, 0, 0.2); one("bs-nails-glass", Q.look1, -13, S(2) - Q.look1 - 0.1, { take: 2, on: true, pre: rate(0.7) + LP(4500), fi: 0.006, fo: 0.4, p: 0.25 }); one("fx:wet-2", Q.look1, -7, 0.55, { pre: rate(0.9), p: 0.2 }); one("fx:wet-3", Q.look1 + 0.14, -13, 0.8, { p: 0.3 }); one("ho-crab", Q.look1 + 0.35, -17, 0.9, { take: 2, on: true, fo: 0.3, p: 0.4 }); hit("look1", Q.look1);
// ==== 2: soft; the iron latch turns slowly, it squeals; one drop runs in
sea(S(2), S(3), -32, { fi: 0.05, fo: 0.01 });
{ const [a, b] = Q.latch2; cut("fx:latch-slow", 0, 0, a, -13, b - a + 0.05, { pre: rate(0.9), fi: 0.02, fo: 0.08, p: -0.15 }); one("hinge-squeal", a + 0.05, -19, b - a, { take: 1, on: true, pre: rate(0.85) + LP(4200), fi: 0.08, fo: 0.1, p: -0.15 }); one("fx:latch-3", b, -9, 0.5, { fo: 0.2, p: -0.15 }); hit("latch2", b); }
one("drip", Q.drop2, -12, 0.3, { take: 1, pre: rate(1.1), p: 0.1 }); one("s2-tear", Q.drop2 + 0.05, -19, S(3) - Q.drop2 - 0.06, { take: 1, on: true, fo: 0.1, p: 0.1 });
// ==== 3: EVERYTHING OUT: a very small room; his eye moves: small and wet, over the groan
to("live"); bed([["bs-room", 0]], S(3), S(4), -58, { fi: 0.02, fo: 0.02 }); to("re"); one("fx:wet-1", Q.eye3, -9, 0.7, { pre: "highpass=f=140,", p: 0.3 }); one("fx:wet-2", Q.eye3 + 0.09, -14, 0.4, { pre: rate(0.7), p: 0.35 }); hit("eye3", Q.eye3); sea(Q.eye3, S(4), -42, { fi: 0.8, wall: null });
// ==== 4: A TOWER OF SEA CLIMBS THE HILL; it leans on the house: stone groans, the ship in it creaks; dead at the cut
{ const [a, b] = Q.climb4, z = E(4); into("fx:tower", b, -4, { len: b - a, r: 1.15, fi: 0.05 }); into("fx:wave-hit", b, -9, { len: b - a, r: 0.9, fi: 0.3 });
  one("fx:mast", b, -7, 0.5, { pre: rate(0.7) + LP(2500), fo: 0.4 }); one("fx:roar", b - 0.03, -6, z - b + 0.03, { on: true, fo: 0.006 }); one("fx:wave-hit", b, -4, z - b, { pre: rate(0.75), stop: z, fo: 0.006 }); one("splash-big", b, -7, 1.2, { take: 0, pre: rate(0.6), fo: 0.6 }); one("thunder-close", b, -12, z - b, { pre: rate(0.7), stop: z, fo: 0.006 }); hit("climb4", b);
  one("rock-scrape", b + 0.35, -11, z - b - 0.36, { on: true, pre: rate(0.5), fi: 0.05, fo: 0.02, p: 0.3 }); one("ship-groan", b + 0.5, -13, z - b - 0.51, { on: true, pre: rate(0.7), fi: 0.05, fo: 0.02, p: -0.3 }); one("fx:mast", b + 0.95, -14, 0.9, { pre: rate(0.5) + LP(900), fo: 0.4, stop: z }); }
// ==== 5: the room again: the sea is only behind the pane; she looks round
sea(S(5), S(6), -31, { fi: 0.006 }); cloth(Q.turn5[0], -21, 1, 0.45, -0.1); pane(S(5, 0.9), -21, 1, 0.2); breath("re-gasp", 2, VO0("L06", -0.24), -20, 0.24, { pre: rate(1.05), p: -0.1 });
// ==== 6: he looks past her; TOM: silence, a candle flame, one floorboard
sea(S(6), Q.tom6, -30, { fo: 0.006 }); to("live"); bed([["torch-flame", 0]], Q.tom6 + 0.03, S(7), -45, { pre: "highpass=f=350,", fi: 0.1, fo: 0.02, p: -0.25 }); one("floorboards", Q.tom6 + 0.28, -17, 0.55, { take: 0, on: true, pre: rate(0.9), fi: 0.02, fo: 0.2, p: -0.3 }); to("re");
// ==== 7: the curtain: rings tear along the iron rod, heavy cloth; now the sea is dull behind it; she asks; he blows: dark: the sea stands right behind the cloth
sea(S(7), Q.rip7[1], -29, { fo: 0.15 }); to("bed"); bed([["torch-flame", 0]], S(7), Q.blow7, -47, { pre: "highpass=f=350,", fi: 0.01, fo: 0.03, p: -0.25 }); to("re");
{ const [a, b] = Q.rip7; one("fx:rings", a, -3, 0.85, { p: 0.05 }); one("vl-cloth-throw", a, -8, 0.4, { take: 1, pre: rate(0.75) }); one("cloth-flap", (a + b) / 2, -12, 0.6, { pre: rate(0.8) }); one("vl-cloth-throw", b, -12, 0.4, { take: 6, pre: rate(0.7), p: 0.1 }); one("fx:latch-1", b, -13, 0.3, { p: 0.2 }); hit("rip7", a); }
sea(Q.rip7[1], Q.dark7, -40, { fi: 0.3, fo: 0.1, pre: "highpass=f=90," + LP(380), wall: null }); one("blow-out", Q.blow7, -5, 0.6, { take: 0, pre: rate(0.95), p: -0.2 }); one("bs-snuff", Q.blow7 + 0.06, -18, 0.5, { take: 1, pre: rate(0.85), p: -0.2 }); hit("blow7", Q.blow7);
sea(Q.dark7, S(8), -23, { fi: 0.12, fo: 0.006, pre: "highpass=f=90," + LP(1000) }); pane(Q.dark7 + 0.02, -10, 0, 0.15, S(8) - Q.dark7 - 0.03); one("fx:wave-hit", S(8) - 0.02, -12, 0.6, { pre: LP(700), stop: S(8), lead: 0.5, fi: 0.2, fo: 0.006 });
// ==== 8: MORNING: birds far off, the washtub, bubbles, he laughs; "And he was listening": everything stops dead; an eye opens under water; the deep comes with it
{ const [a, z] = Q.blow8; to("bed"); bed([["iz-birds", 0], ["s2-larks", 0]], S(8), z, -39, { pre: "highpass=f=1200,", fi: 0.01, fo: 0.01, p: 0.4 }); to("re"); merry(a, z, -11, { p: -0.05, fo: 0.008 }); one("fx:submerge", S(8, 0.04), -17, 0.9, { on: true, fo: 0.4, p: -0.2 }); one("ho-boylaugh", S(8, 0.02), -18, VO0("L11") - S(8) - 0.02, { take: 1, on: true, fo: 0.15, p: 0.05 }); one("swim-splash", VE("L11", 0.12), -17, 0.5, { take: 4, p: -0.25 }); one("swim-splash", F(8, "B", 0.9), -22, 0.5, { take: 1, p: 0.2 }); hit("blow8 begins", a); }
{ const [a, b] = Q.eye8; one("fx:eye-open", a, -3, 1.2, { p: 0.1 }); one("fx:wet-1", a, -9, 0.8, { pre: rate(0.8) + "highpass=f=130,", p: 0.1 }); one("fx:wet-3", b, -13, 0.6, { p: 0.2 }); sea(a, S(9), -31, { fi: 0.15, fo: 0.006, pre: "highpass=f=90," + LP(600), wall: null }); hit("eye8", a); }
// ==== 9: night: the sea is higher and louder; under Tom it holds its breath, in the real stop there is nothing at all; a crack goes slowly across the glass
const KNOW = (() => { const w = TJ.lines.L14.words, i = w.findIndex((v) => /^know/i.test(v[0])); return [w[i][2] + 0.03, w[i + 1][1] - 0.03]; })();
sea(S(9), VO0("L14", -0.05), -26, { fi: 0.006, fo: 0.3 }); sea(VO0("L14", -0.35), KNOW[0], -38, { fi: 0.3, wall: null }); sea(KNOW[1], Q.crack9 + 0.1, -38, { fi: 0.4, fo: 0.2, wall: null }); sea(Q.crack9 - 0.1, S(10), -29, { fi: 0.6 }); pane(S(9, 0.25), -15, 1, -0.2); one("ship-groan", S(9, 0.7), -21, 1.1, { on: true, pre: LP(900), fi: 0.2, fo: 0.4, p: 0.3 });
{ const a = Q.crack9, z = S(10), L = z - a, s = 0.08; one("fx:gun-glass", a, -8, 0.22, { pre: HP, fo: 0.16, p: -0.4 }); one("fx:latch-3", a, -13, 0.3, { pre: "highpass=f=900,", fo: 0.1 }); cut("fx:crack-long", 0, s, a - 0.004, -5, Math.min(L, 5), { pre: rate(0.92), fi: 0.002, fo: 0.02, p: `(-0.6+1.2*clip((t-${a.toFixed(3)})/${L.toFixed(3)},0,1))` }); cut("fx:crack-long", 0, 1.68, a + 0.42 * L, -9, 0.58 * L, { pre: rate(0.6) + LP(5000), fo: 0.02, p: 0.3 }); pane(a + 0.05, -11, 1, 0, L); hit("crack9", a); }
// ==== 10: bare feet on boards, to the window
sea(S(10), S(11), -31, { fi: 0.02, fo: 0.3 }); { const [a, z] = Q.go10; let i = 0; for (let t = a; t < z - 0.25; t += 0.56, i++) { one("iz-barestep", t, -15 - (i % 2), 0.35, { take: i % 2, pre: rate(0.95), p: -0.25 + 0.12 * i }); if (i % 2) creak(t + 0.04, -23, 0.4, { take: 1, p: -0.2 }); } cloth(a - 0.1, -22, 3, 0.5, -0.2); }
// ==== 11: only the tune; far below it the water, no danger
sea(S(11), S(12), -44, { fi: 0.4, fo: 0.3, pre: "highpass=f=90," + LP(500), wall: null });
// ==== 12: the glass goes through to the frame like a gun shot; water pours over the floorboards
sea(S(12), Q.jump12, -31, { fi: 0.3, fo: 0.006 }); pane(S(12, 0.15), -22, 0, 0.2);
{ const t = Q.jump12, [a, z] = Q.run12; one("fx:gun-glass", t, 1, 1.5, { fo: 0.6 }); one("glass-break", t, -9, 1.2, { take: 2, pre: rate(0.8), fo: 0.5, p: 0.3 }); one("fx:mast", t, -9, 0.6, { pre: rate(1.3), fo: 0.4 }); hit("jump12", t); one("water-leak-hiss", t + 0.12, -20, z - t - 0.12, { on: true, pre: HP + LP(5000), fi: 0.2, fo: 0.02, p: 0.3 });
  sea(t, z, -27, { fi: 0.2, fo: 0.01 }); one("fx:pour", a, -7, z - a, { on: true, fi: 0.01, fo: 0.02, p: 0.2 }); one("fx:boards", a, -8, z - a, { on: true, fi: 0.03, fo: 0.02, p: -0.2 }); one("water-gush", a, -13, z - a, { take: 2, on: true, pre: LP(3500), fi: 0.05, fo: 0.02 }); hit("run12", a); }
// ==== 13: quiet: he snores, water drips, two kisses; the child stirs
to("bed"); bed([["snore-man", 1]], S(13), S(14), -38, { pre: LP(1800), fi: 0.05, fo: 0.02, p: -0.45 }); to("re"); every(S(13, 0.35), S(14, -0.15), 0.78, (t, i) => drip(t, -19 - (i % 3), i, 0.45)); sea(S(13), S(14), -47, { fi: 0.3, pre: "highpass=f=90," + LP(420), wall: null });
Q.kiss13.forEach((t, i) => { one("iz-kiss", t, i ? -13 : -12, 0.25, { take: 0, pre: rate(0.95 - 0.05 * i), fo: 0.1 }); hit(`kiss13.${i + 1}`, t); }); cloth(Q.wake13, -24, 1, 0.4, 0.1); cloth(S(13, 0.15), -23, 3, 0.6, 0);
// ==== 14: the heavy door; the sea stands there, a huge soft pressure; he draws it aside like a curtain; sails, rigging; the water runs back out over the boards
{ const [a, b] = Q.open14, [p0, p1] = Q.part14, [c, z] = Q.back14; one("fx:latch-1", a, -9, 0.45, { fo: 0.2 }); one("door-heavy", a + 0.02, -11, b - a + 0.6, { take: 2, on: true, pre: rate(0.85), fi: 0.03, fo: 0.4 }); one("door-creak-real", a + 0.1, -13, b - a + 0.5, { take: 1, on: true, pre: rate(0.7), fi: 0.08, fo: 0.4 }); hit("open14", a);
  sea(a + 0.25, p0 + 0.3, -26, { fi: 0.6, fo: 0.4, pre: "highpass=f=70," + LP(700) }); one("fx:wave-hit", b + 0.15, -13, 2.2, { on: true, pre: rate(0.6) + LP(900), fi: 0.3, fo: 1.2 });
  one("fx:aside", p0, -6, p1 - p0 + 1.6, { on: true, pre: rate(1.1), fi: 0.03, fo: 1.2, p: `(-0.6+1.2*clip((t-${p0.toFixed(3)})/${(p1 - p0).toFixed(3)},0,1))` }); one("fx:sail-open", p0 + 0.35, -11, 2.4, { on: true, fi: 0.05, fo: 0.8, p: 0.3 }); one("fx:rope", p1 + 0.1, -17, 1.4, { on: true, pre: rate(0.8), fi: 0.1, fo: 0.4, p: -0.4 }); one("fx:timber-groan", p1 - 0.1, -16, c - p1 + 0.2, { on: true, pre: rate(0.9), fi: 0.2, fo: 0.4, p: 0.4 });
  one("fx:boards", c, -11, z - c, { on: true, pre: rate(0.92), fi: 0.15, fo: 0.9, p: `(0.3-0.8*clip((t-${c.toFixed(3)})/${(z - c).toFixed(3)},0,1))` }); one("fx:drain", c + 0.5, -14, z - c - 0.5, { on: true, pre: rate(0.9), fi: 0.3, fo: 0.4, p: -0.4 }); every(z - 0.9, z, 0.33, (t, i) => drip(t, -19, i, -0.4)); }
// ==== 15: ship's timber, wind in silk, one foot on the deck; the light of home goes out: a sucking close
{ const g = Q.gone15; to("bed"); bed(HULL, S(15), VE("L24", 0.05), -34, { pre: "highpass=f=110," + LP(1600), fi: 0.1, fo: 0.01, p: 0.2 }); bed([["fx:sail", 0]], S(15), g[1], -36, { pre: "highpass=f=140,", fi: 0.15, fo: 0.05, p: -0.35 }); to("re"); one("step-wood", Q.step15, -9, 0.4, { take: 2, pre: rate(0.75) }); one("thump-wood", Q.step15, -12, 0.3, { take: 0, pre: rate(0.7) }); one("fx:timber-groan", Q.step15 + 0.08, -15, 1.7, { on: true, pre: rate(0.85), fi: 0.05, fo: 0.5, p: 0.3 }); hit("step15", Q.step15); one("fx:rope-2", VE("L22", -0.6), -20, 1.0, { on: true, pre: rate(0.85), fi: 0.1, fo: 0.3, p: -0.4 });
  into("fx:tower", g[1], -8, { len: g[1] - g[0], r: 1.7, pre: LP(2600), fi: 0.05 }); one("bs-snuff", g[1], -13, 0.5, { take: 1, pre: rate(0.7) + LP(2500) }); one("door-slam-hall", g[1], -10, 0.7, { pre: rate(0.65) + LP(700), fo: 0.4 }); one("fx:hoof", g[1] - 0.002, -5, 0.5, { pre: rate(0.6) + LP(1800), fo: 0.3 }); hit("gone15", g[1]); }
// ==== 16: silence; ONE HOOF ON WOOD, near and hard; the head turns: bones, wet rope; his line almost bare
KEEPS.push(Q.hoof16); one("fx:hoof", Q.hoof16, 0.5, 0.85, { fo: 0.3 }); hit("hoof16", Q.hoof16);
{ const [a, b] = Q.show16; cut("fx:bones", 0, FI.bones.hit - 0.006, a - 0.003, -5, 1.1, { fo: 0.3, p: 0.1 }); one("fx:rope", a, -10, b - a + 0.25, { on: true, pre: rate(0.7), fi: 0.12, fo: 0.25, p: -0.2 }); one("fx:wet-3", a + 0.3, -12, 0.7, { pre: rate(0.8), p: 0.2 }); one("neck-snap", b, -12, 0.4, { pre: rate(0.7) }); hit("show16", a); sea(b, S(17), -41, { fi: 0.3, wall: null }); }
// ==== 17: he grows: timber cracks, rope tightens; a giant hand on wood; THE MAST BREAKS; the ship tears open, the sea falls in; dead at the water
{ const [a, b] = Q.rise17, [g, h] = Q.grab17, s = Q.snap17, d = Q.deck17, z = Q.cut17; sea(a, z, -28, { fi: 0.3, fo: 0.003 }); one("fx:timber-groan", a, -9, s - a, { on: true, pre: rate(0.75), fi: 0.02, fo: 0.02, p: -0.3 }); one("wood-crack", a + 0.25, -10, 0.9, { take: 0, pre: rate(0.8), fo: 0.4, p: 0.4 }); one("wood-crack", b, -9, 0.9, { take: 1, pre: rate(0.75), fo: 0.4, p: -0.4 }); one("fx:rope", b - 0.4, -10, g - b + 0.5, { on: true, pre: rate(0.75), fi: 0.05, fo: 0.1, p: 0.3 });
  one("fx:mast", h, -9, 0.4, { pre: rate(0.5) + LP(1200), stop: s, fo: 0.1 }); one("fx:hoof", h - 0.002, -2, 0.6, { pre: rate(0.62) + LP(3500), fo: 0.2 }); one("rope-cut", h + 0.05, -13, s - h - 0.05, { on: true, pre: rate(0.8), fi: 0.05, fo: 0.02 }); hit("grab17", h);
  one("fx:mast", s, 3, 1.75, { fo: 0.4, stop: z }); one("fx:mast", s, 0, 1.75, { pre: rate(0.62), fo: 0.4, stop: z }); one("golem-door-split", s, -4, 1.7, { stop: z, fo: 0.3 }); one("wood-crack", s, -5, 1.0, { take: 0, fo: 0.4, p: -0.3 }); hit("snap17", s); KEEPS.push(s);
  one("fx:splinter", d, -5, z - d, { on: true, fi: 0.005, fo: 0.003, p: 0.25 }); one("fx:mast", d, -3, z - d, { pre: rate(0.8), stop: z, fo: 0.003, p: -0.3 }); one("fx:roar", d, -3, z - d, { on: true, pre: rate(0.9), fi: 0.15, fo: 0.003 }); one("splash-big", d + 0.3, -6, z - d - 0.3, { take: 0, pre: rate(0.7), stop: z, fo: 0.003 }); one("water-gush", d + 0.1, -9, z - d - 0.1, { take: 2, on: true, fi: 0.1, fo: 0.003 }); hit("deck17", d); }
// ==== 18: on the same sample: UNDER WATER: dull, deep; her bubbles stream; past her comes her own window
{ const z = Q.cut17; to("bed"); bed(SEA, z, S(19), -24, { pre: "highpass=f=80," + LP(700), fi: 0.003, fo: 0.02 }); to("re"); one("fx:mast", z, -5, 0.9, { pre: LP(420), fo: 0.6 }); one("fx:submerge", z, -9, 1.6, { on: true, pre: rate(0.6) + LP(1500), fi: 0.003, fo: 0.8 }); merry(z + 0.03, S(19, 0.05), -10, { pre: rate(0.88) + LP(2600), ss: 1.2, fo: 0.2, p: 0.1 }); one("ship-groan", Q.home18 - 0.3, -22, 1.2, { on: true, pre: rate(0.6) + LP(600), fi: 0.2, fo: 0.5, p: -0.4 }); }
// ==== 19: THE SAME THREE KNOCKS. She is outside; her bubbles
Q.knock19.forEach((t, i) => KN(t, 2.5, `knock19.${i + 1}`)); sea(S(19), S(20), -31, { fi: 0.02 }); merry(VE("L28", 0.02), S(20, 0.1), -13, { ss: 3.0, p: 0.1 }); merry(S(19, 0.05), VO0("L28", -0.03), -19, { ss: 2.0, p: 0.1 });
// ==== 20: the glass trembles, more and more; the crack ticks; water round the feet of the bed.  21: B: her bubbles, very near.  22: the latch rattles
sea(S(20), S(23), -29); { const [a, b] = Q.tremble20; let t = a; for (let i = 0; t < b - 0.3; i++) { const L = Math.min(1.5, b - t + 0.1), u = (t - a) / (b - a); one("fx:glass-rattle", t, -19 + 6 * u, L, { on: true, pre: rate(1 + 0.08 * (i % 2)), fi: 0.15, fo: 0.3, p: 0.2 - 0.4 * (i % 2) }); t += 1.15; } pane(a + 0.1, -14, 0, 0.2); pane(a + 0.5 * (b - a), -14, 2, -0.2); cut("fx:crack-long", 0, 1.68, a + 0.62 * (b - a), -11, 0.9, { fo: 0.3, p: 0.3 }); }
one("lt-wade", F(20, "B", 0.5), -21, 1.6, { on: true, pre: rate(1.1), fi: 0.2, fo: 0.5, p: -0.4 }); one("fx:glass-rattle", S(21), -19, 1.3, { on: true, fi: 0.05, fo: 0.4, p: 0.2 });
merry(F(21, "B", -0.02), S(22), -4, { ss: 2.3, fi: 0.01, fo: 0.15, p: 0 }); merry(S(22), VO0("L32", 0.1), -13, { ss: 4.6, fi: 0.1, fo: 0.3 });
{ const p = Q.pull22; [0, 0.13, 0.25, 0.41, 0.52, 0.69, 0.82].forEach((d, i) => { if (p + d < S(23) - 0.08) one(`fx:latch-${1 + i % 3}`, p + d, -7 - 2 * (i % 2), 0.3, { pre: rate(1.05 + 0.05 * (i % 3)), fo: 0.12, p: -0.2 }); }); hit("pull22", p); breath("s2-scared", 3, p + 0.3, -21, 0.6, { p: 0.2 }); }
// ==== 23: nothing but her fists, each one weaker and duller, and her bubbles: three. two. one.
Q.fist23.forEach((t, i) => KN(t, [-2, -6, -11, -16][i], `fist23.${i + 1}`, { pre: LP([7000, 2600, 1300, 700][i]), len: 1.6 }));
to("live"); Q.bub23.forEach((t, g) => { for (let i = 0; i < 3 - g; i++) { const u = t + 0.135 * i; one(`fx:pop-${1 + (2 * g + i) % 6}`, u, -5 - 1.5 * g, 0.16, { p: -0.2 + 0.2 * i, fo: 0.06 }); hit(`bub23 ${"three two one".split(" ")[g]}.${i + 1}`, u); } }); to("re"); to("bed"); bed(SEA, S(23), S(24), -46, { pre: "highpass=f=90," + LP(420), fi: 0.02, fo: 0.02 }); to("re");
// ==== 24: nothing; then the beginning of the tune, alone. 25: silence, her last sentence, silence: KNOCK. KNOCK. KNOCK. The last one rings; black: cut
Q.knock25.forEach((t, i) => KN(t, 2.5, `knock25.${i + 1}`));

// ---- the holes: music, sea, effects are gone; what may sound in them (a flame, a floorboard, a bubble) is on the bus "live"
const HOLES = [["3 EVERYTHING OUT", Q.silent3[0], Q.eye3 - 0.012], ["6 TOM", Q.tom6, S(7) - 0.008], ["8 they stop dead", Q.blow8[1], Q.eye8[0] - 0.012], ["9 the real stop", ...KNOW], ["16 silence", VE("L24", 0.05), Q.hoof16 - 0.012], ["24 NOTHING", Q.still24, VE("L33", 0.08)], ["25 silence, before and after the line", VO0("L34", -0.36), Q.knock25[0] - 0.012]].filter(([, a, b]) => b - a > 0.03), CUT = [["black", BLACK, DUR - PRE]];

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
const KEEP = [...Q.knock1, Q.climb4[1], Q.rip7[0], ...KEEPS], kept = (a, b) => KEEP.some((t) => a < t + 0.1 && b > t - 0.02);            // THE KNOCK and the great blows keep their first 90 ms, also where they fall on a word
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
const fm = pcm(mixPath), xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp), rf = pcm(rest), allv = pcm(`${TMP}/vo.wav`), xm = pcm(`${TMP}/mus.wav`);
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
console.log("stops, ms until everything but the voice is gone:", [...HOLES.map(([n, a]) => [n, a]), ["black", BLACK]].map(([n, t]) => `${n} ${downIn(t)}`).join("  "), "| music alone 20 ms before / after the cut:", [["shot 5", S(5)], ["blow7", Q.blow7], ["the tune at jump12", Q.jump12], ["hoof16", Q.hoof16], ["knock19", S(19)], ["L32", VO0("L32", -0.03)]].map(([n, t]) => `${n} ${rms(xm, t - 0.05, t - 0.03).toFixed(0)}/${rms(xm, t + 0.01, t + 0.03).toFixed(0)}`).join("  "));
console.log("holes, without the voices (rms dB):", HOLES.map(([n, a, b]) => `${n} ${a.toFixed(2)}-${b.toFixed(2)} (${(b - a).toFixed(2)} s): ${(rms(rf, a + 0.012, b - 0.012) + gain).toFixed(0)}`).join("  "), "| black", rms(fm, BLACK + 0.03, DUR - PRE - 0.01).toFixed(0));
console.log("music alone, dB:", [["2 two notes", S(2), S(3)], ["11 the whole tune", S(11), S(12)], ["17 he grows", Q.rise17[0], Q.snap17], ["19-22 the drive", S(20), VO0("L32", -0.03)], ["24 it does not finish", VE("L33", 0.1), VO0("L34", -0.4)]].map(([n, a, b]) => `${n} ${(rms(xm, a, b) + gain).toFixed(0)}`).join("  "));
{ const L = [], sh = (t) => TJ.shots.find((s) => t < s.t1 - 1e-6)?.shot; for (let t = 0; t < DUR - 0.08; t += 0.02) L.push([t, rms(fm, t, t + 0.08)]); L.sort((a, b) => b[1] - a[1]); const top = []; for (const [t, v] of L) if (top.every(([u]) => Math.abs(u - t) > 0.6)) { top.push([t, v]); if (top.length === 12) break; } console.log("the twelve loudest places (80 ms, voices too):", top.map(([t, v]) => `${t.toFixed(2)} (shot ${sh(t)}) ${v.toFixed(1)}`).join("  ")); }
const f44 = pcm(mixPath, [], HZ, 2), nX = f44.length / 2; let jump = 0; for (let i = nX - 200; i < nX - 1; i++) jump = Math.max(jump, Math.abs(f44[2 * i + 2] - f44[2 * i])); let co = 0, l2 = 0, r2 = 0; for (let i = 0; i < nX; i++) { co += f44[2 * i] * f44[2 * i + 1]; l2 += f44[2 * i] ** 2; r2 += f44[2 * i + 1] ** 2; }
console.log(`loop: step from the last sample to the first ${Math.abs(f44[0] - f44[2 * (nX - 1)]).toFixed(4)} (biggest step in the last 5 ms ${jump.toFixed(4)}), level last 50 ms ${rms(fm, DUR - 0.05, DUR).toFixed(0)}, first 50 ms ${rms(fm, 0, 0.05).toFixed(0)} | left/right correlation ${(co / Math.sqrt(l2 * r2)).toFixed(2)}`);
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => r.join(" ")).join("\n"));

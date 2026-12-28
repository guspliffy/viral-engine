// Sound mix for Oiwa ("Is there something on my face?"): voices + THE WEDDING NEXT DOOR + OIWA'S STRING + fear (sound/score.py) + real effects -> mix at the board's 1x clock, stereo.
// REBUILD after a new timing, from the repo root, nothing typed by hand:
//   python3 storyboards/series/legend/oiwa/make-timing.py              # takes -> out/legend-oi/vo + timing.json
//   nice -n 19 python3 storyboards/series/legend/oiwa/sound/score.py   # timing.json -> sound/{wed,koto,orch,pulse}.ogg + score.json (its header says how the CC0 instruments come into out/instruments/)
//   nice -n 19 node storyboards/series/legend/oiwa/oi-mix.mjs          # -> /mnt/project-files/videos/folklore-legend/oiwa/sound/mix-1x.wav (or [out.wav]); prints the checks; TABLE=1 prints every sound
// Nothing here is a typed board time: shots, framings, cues and words come from timing.json. A line without a recording is left out and named.
// THE STROKE OF THE THUMB (fx:wipe) sounds only in 9 and 23. The baby screams only in 13, 19, 20 (weaker) and 24. Oiwa's voice gets no effect; from 21 on a tiny cold room.
// Buses: vo | live (breath and room, also inside the silences) | mus | re (effects) | bed (insects). HOLES cut music, effects and beds within 8 ms. Under each line the band 0.9 to 5 kHz of everything else steps back by as much as THIS line needs (measured) until the line is 6 dB over all the rest (1 to 4 kHz).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness (LUFS), all measured. Files come through shelf() or are this film's own cuts (sound/fx, all CC0, see sound/cuts.py; shelf sounds: CC0 or our own generator, see assets/sfx).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), SC = J("sound/score.json"), FI = J("sound/fx.json"), Q = TJ.cues;
if (JSON.stringify(SC.cues) !== JSON.stringify(Q) || Math.abs(SC.end - TJ.end) > 1e-6) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/oiwa/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TMP = "out/legend-oi/mix", VO = "out/legend-oi/vo"; mkdirSync(TMP, { recursive: true });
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

// ---- voices: all close and full, the same loudness. Oiwa warm and kind to the end; COLD = from 21 on a tiny room round her, no more
const WARM = "equalizer=f=220:t=o:w=1.3:g=1.5,equalizer=f=3000:t=o:w=1.5:g=1.5,", FULL = "equalizer=f=300:t=o:w=1.4:g=1.2,equalizer=f=2800:t=o:w=1.4:g=1.5,", COLD = "aecho=1:0.92:13|29|47:0.10|0.08|0.05,", EQ = { N: "", O: WARM, S: FULL, H: FULL, B: FULL }, UP = { L03: 0.8, L05: 1, L06: -1.2, L25: 0.8, L26: 0.6 }, DEAD = ["L25", "L26", "L28", "L29"];
const lufs = (file, pre) => { const k = `I|${file}|${pre}`; if (lv.has(k)) return lv.get(k); const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `aformat=channel_layouts=mono,${pre}apad=pad_dur=0.5,ebur128`, "-f", "null", "-"], { encoding: "utf8" }).stderr, v = parseFloat(e.slice(e.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)[1]); lv.set(k, v); return v; };
for (const id of HAVE) {
  const p = TAKE(id), pre = `highpass=f=75,${EQ[LINE[id].spk]}`, g = `volume=${(-19 + (UP[id] ?? 0) - lufs(p, pre)).toFixed(2)}dB`, lim = "alimiter=limit=0.9:level=false";
  add(p, LINE[id].at, `${pre}${DEAD.includes(id) ? COLD : ""}${g},${lim}`);
}

const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const under = (dip) => `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => { const s = Math.max(0, a - 0.14); return `min(clip((t-${s.toFixed(3)})/0.12,0,1),clip((${(b + 0.22).toFixed(3)}-t)/0.2,0,1))`; }).join("+")}))`;
const FX = (n) => `${D}sound/fx/${n}.ogg`;
BUS = "mus"; for (const [k, dip] of [["wed", 2.5], ["koto", 1], ["orch", 3], ["pulse", 2]]) add(`${D}sound/${k}.ogg`, 0, `volume='${(1 / SC.scale[k]).toFixed(4)}*${under(dip)}':eval=frame`, "st");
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
const drip = (t, db, k = 0, p = 0) => one("drip", t, db, 0.3, { take: k % 4, pre: rate(1.1 - 0.08 * (k % 3)), p });
const WET = "equalizer=f=2600:t=o:w=1.6:g=7,", INSECTS = [["crickets", 0], ["crickets", 1]];
const insects = (a, b, db, o = {}) => { to("bed"); bed(INSECTS, a, b, db, { pre: "highpass=f=1200,lowpass=f=6500,", fi: 0.15, fo: 0.15, p: 0.3, ...o }); to("re"); };
const guests = (a, b, db, pre = LP(1800)) => { to("bed"); bed([["laugh-men-loud", 0]], a, b, db, { pre: "highpass=f=200," + pre, fi: 0.4, fo: 0.02, p: 0.45 }); to("re"); };

// ==== 1: sticky skin, close, on the very first frame.  2: the mirror goes under the cloth; the baby breathes in its sleep
one("fx:sticky", 0.016, -8, 0.7, { pre: WET }); one("fx:slip-1", VE("L01", -0.25), -17, 0.8, { on: true, pre: WET, fi: 0.05 }); hit("pluck1", 0.004);
one("vl-sheet-slide", Q.hide2[0], -12, Q.hide2[1] - Q.hide2[0], { take: 1, on: true, fi: 0.03, p: 0.25 }); one("bowl-scrape", Q.hide2[0] + 0.1, -19, 0.7, { take: 1, on: true, pre: rate(1.5) + HP, fi: 0.05, p: 0.25 }); one("cg-iron-ting", Q.hide2[1] - 0.18, -21, 0.4, { pre: rate(0.8) + LP(3500), fo: 0.25, p: 0.25 }); cloth(Q.hide2[1] - 0.12, -15, 4, 0.45, 0.25);
one("fx:babybreath-2", S(2, 0.05), -23, 1.0, { on: true, p: 0.35 }); one("fx:babybreath-1", S(3, -0.35), -24, 0.75, { on: true, p: 0.35 });
// ==== 3: his best coat
cloth(S(3, 0.05), -21, 3, 0.5, -0.2);
// ==== 4: her fingers in the cream; and the half of her face slips, slow and wet, twice
one("fx:squelch-2", S(4, 0.15), -20, 0.3, { pre: LP(4500) }); one("fx:slip-1", Q.slip4, -5, 0.95, { on: true, pre: WET }); one("fx:squelch-3", Q.slip4 + 0.75, -14, 0.4, { p: 0.1 });
one("fx:squelch-5", F(4, "B", 0.12), -19, 0.3, { pre: LP(4500) }); one("fx:slip-2", Q.slip4b, -3, 1.15, { on: true, pre: WET }); one("fx:slip-1", Q.slip4b + 0.1, -9, 0.9, { on: true, pre: rate(0.8) + WET, fi: 0.05, p: 0.15 });
// ==== 5: nothing but the room; a small breath
to("live"); breath("re-gasp", 0, VE("L05", 0.22), -20, 0.45, { p: 0.15 }); breath("s2-scared", 3, VE("L06", 0.2), -23, 0.7, { p: 0.15, stop: S(6) }); to("re");
// ==== 6: the shadow's half sinks on the paper
one("fx:slip-2", Q.low6[0] + 0.1, -11, 1.15, { on: true, pre: rate(0.8) + LP(2600), fi: 0.1 }); one("re-paper-rustle", Q.low6[1] - 0.2, -21, 0.4, { on: true, pre: LP(3000), fi: 0.05 });
// ==== 7: the paper door, night outside; his sandals; two fingers in the jar
one("hs-shoji-slide", S(7), -11, 1.0, { take: 2, on: true, fi: 0.02, fo: 0.4, p: -0.25 }); insects(S(7, 0.1), S(8, 0.3), -40, { fo: 0.5, p: -0.3 }); guests(S(7, 0.2), S(8), -42, LP(1200)); one("iz-barestep", S(7, 0.55), -18, 0.35, { take: 1, pre: LP(3000), p: -0.3 }); one("step-wood", S(7, 1.05), -19, 0.3, { take: 2, pre: rate(1.15), p: -0.3 }); cloth(F(7, "B", 0.05), -21, 1, 0.5);
one("fx:scoop", Q.jar7, -4, 0.36, { pre: WET, fo: 0.12 }); one("fx:squelch-1", VE("L09", 0.12), -9, 0.45, { pre: WET }); one("fx:slip-1", VE("L09", 0.16), -15, 0.8, { on: true, pre: WET, p: 0.1 }); hit("jar7", Q.jar7);
// ==== 8: his hand on her shoulder; she breathes in
cloth(S(8, 0.12), -17, 4, 0.4, 0.15); to("live"); breath("re-gasp", 3, VE("L10", 0.06), -18, 0.45, { p: 0.2 }); to("re");
// ==== 9: THE STROKE, alone.  23: the very same
to("live"); breath("bs-sob", 3, S(9, 0.02), -25, 0.6, { p: 0.2 }); to("re");
const stroke = (t, db = -1) => { one("fx:wipe", t + 0.004, db, 0.72, { pre: "equalizer=f=2400:t=o:w=1.6:g=8,", p: 0.1 }); hit(t === Q.wipe9 ? "wipe9" : "reach23", t); }; stroke(Q.wipe9);
// ==== 10: the bamboo fence, night, guests; he turns round; she claps a hand over her mouth
insects(S(10), S(11), -41, { fi: 0.02, fo: 0.02, p: -0.4 }); guests(S(10), Q.turn10, -37, LP(3500)); one("re-bamboo-creak", S(10, 0.35), -10, 0.9, { take: 2, p: -0.35 }); one("re-bamboo-creak", S(10, 0.95), -13, 1.0, { take: 4, p: 0.3 }); hit("turn10", Q.turn10); one("jg-taiko", Q.turn10, -7, 1.2, { fo: 0.8 }); one("re-gasp", F(10, "C", 0.15), -13, 0.5, { take: 1, on: true, pre: HP, p: -0.1 }); one("re-bamboo-creak", F(10, "C", 0.5), -14, 0.6, { take: 0, p: 0.2 });
for (let t = S(10, 0.1), i = 0; t < F(10, "A", -0.25); t += 0.6, i++) one("step-grass", t, -15, 0.3, { take: [0, 3, 6, 1][i % 4], pre: rate(0.9), p: -0.3 + 0.12 * i });
// ==== 11: bare feet on straw, running; she jumps up; her knees give; two bodies, cloth; and nothing
one("barefoot-run", S(11, 0.02), -9, V0("L14", -0.05) - S(11, 0.02), { take: 1, on: true, pre: rate(1.12) + LP(3200), fi: 0.02, fo: 0.15, p: "0.7-0.6*clip((t-" + S(11).toFixed(2) + ")/2,0,1)" }); for (let t = S(11, 0.04), i = 0; t < F(11, "A", -0.05); t += 0.285, i++) one("step-grass", t, -11, 0.26, { take: [1, 4, 0, 6, 3][i % 5], pre: rate(1.05), p: 0.4 - 0.12 * i }); insects(S(11), F(11, "A", 0.1), -42, { fi: 0.02 }); cloth(S(11, 0.1), -17, 2, 0.6, 0.4); breath("breath-panic", 0, S(11, 0.02), -23, 0.9, { p: 0.3 });
cloth(Q.jump11, -12, 1, 0.36); breath("s2-happy", 1, VE("L14", 0.02), -20, 0.5); hit("fall11", Q.fall11); one("body-fall", Q.fall11, -8, 0.6, { take: 2, pre: rate(0.9) + LP(3500) }); one("body-fall", Q.fall11 + 0.13, -13, 0.5, { take: 1, pre: rate(0.85) + LP(2500), p: 0.2 }); cloth(Q.fall11 - 0.06, -11, 4, 0.5); one("jg-tatami", Q.fall11 + 0.1, -18, 0.7, { on: true, fi: 0.05, fo: 0.4 }); to("live"); breath("bb-breath", 1, V0("L15", -0.62), -23, 0.6, { p: 0.2 }); to("re");
insects(S(11, 1), S(12, 0.6), -44, { fi: 0.5, fo: 0.4, p: 0.3 });   // the night outside: after "Soon." the file was digitally empty for 0.9 s and sounded like a dropout
// ==== 12: the comb, long, dry, slow; and then ALL OF IT comes off; behind her back; it drops on the straw
{ const T = []; for (let t = S(12, 0.28); t < Q.off12 - 0.45; t += 0.66 + 0.05 * (T.length % 3)) T.push(t); T.forEach((t, i) => { const q = t > VE("L16", 0.02) ? 0 : t < V0("L16") - 0.3 ? -3 : -8; one(`fx:comb-${1 + i % 6}`, t, -9 + q, 0.55, { on: true, p: 0.15 }); one(`fx:strand-${1 + i % 4}`, t + 0.08, -12 + q, 0.6, { on: true, fi: 0.05, p: 0.2 }); }); one("fx:comb-2", Q.off12 - 0.33, -7, 0.33, { on: true, pre: rate(0.85), fo: 0.02, p: 0.1 }); }
{ const t = Q.off12; one("fx:hairoff", t, 0, 1.35, { pre: "equalizer=f=250:t=o:w=1.5:g=3," }); one("iz-hairrip", t + 0.02, -9, 1.1, { on: true, pre: rate(0.8), fo: 0.4, p: -0.15 }); one("celery-snap", t, -9, 0.4, { pre: rate(0.8), p: 0.1 }); one("fx:squelch-1", t + 0.75, -7, 0.5, { pre: WET }); hit("off12", t); }
cloth(Q.back12, -15, 0, 0.5, 0.2); one("fx:slip-1", Q.back12 + 0.05, -15, 0.8, { on: true, pre: WET, fi: 0.05, p: 0.25 }); [0.42, 0.98, 1.38, 1.95, 2.42].forEach((d, i) => { const t = Q.back12 + d; if (t < S(13, 0.2)) { drip(t, -11 - (i % 2) * 3, i, 0.25); one("splat", t, -19, 0.14, { pre: rate(1.3) + LP(2500), p: 0.25 }); } }); to("live"); breath("s2-scared", 5, Q.back12 + 0.6, -22, 0.9, { p: -0.1 }); to("re");
// ==== 13: the baby stirs, looks at her, SCREAMS, for the first time; it stops before she speaks
one("fx:babystir", S(13, 0.08), -17, 0.75, { on: true, p: 0.15 }); cloth(S(13, 0.1), -21, 4, 0.5, 0.15); { const t = Q.scream13, z = V0("L17", -0.22); one("fx:scream-1", t, -3, 1.9, { stop: z, fo: 0.09 }); one("fx:scream-1", t, -9, 1.9, { pre: rate(0.94) + LP(4500), stop: z, fo: 0.09, p: 0.35 }); hit("scream13", t); }
to("live"); one("fx:babybreath-3", V0("L17", -0.12), -27, 0.7, { on: true, p: 0.2 }); cloth(VE("L17", 0.12), -21, 1, 0.36, 0.1);
// ==== 14: SILENCE: her slow breath, nothing else.  After her line: nothing
{ const a = Q.silence14[0], z = Q.say14; one("breath-slow", a + 0.12, -19, z - a - 0.35, { take: 0, on: true, pre: "highpass=f=220,", fi: 0.2, fo: 0.35 }); } to("re"); hit("say14", Q.say14);
// ==== 15: outside: slow bare feet in wet grass; she falls; her hand drops
insects(S(15), S(16, 0.1), -42, { fi: 0.1 }); for (let t = S(15, 0.12), i = 0; t < Q.fall15 - 0.2; t += 0.66 + 0.05 * i, i++) { one("step-grass", t, -13, 0.3, { take: [0, 3, 6, 1][i % 4], pre: rate(0.82), p: -0.35 + 0.15 * i }); one("fx:squelch-5", t + 0.03, -19, 0.28, { pre: rate(0.9) + LP(4000), p: -0.35 + 0.15 * i }); } one("re-bamboo-creak", S(15, 0.75), -17, 0.6, { take: 0, p: -0.4 });
{ const t = Q.fall15, h = Q.hand15; one("body-fall", t, -4, 0.6, { take: 0, pre: rate(0.78) + LP(4000) }); one("ho-sitgrass", t, -10, 1.2, { take: 1, fo: 0.5 }); cloth(t - 0.05, -13, 4, 0.5); hit("fall15", t); one("hand-pat", h, -12, 0.3, { take: 0, pre: rate(0.75) + LP(3000), p: 0.2 }); one("step-grass", h, -9, 0.3, { take: 4, pre: rate(0.9), p: 0.2 }); hit("hand15", h); }
// ==== 16: the cloth sinks, a long breath leaves it; WET HAIR: over wood, then through grass and bamboo, always more, from the left to the right
one("vl-sheet-slide", Q.cloth16, -11, 1.8, { take: 2, on: true, fi: 0.05, fo: 0.8 }); one("cloth-flap", Q.cloth16, -20, 0.8, { on: true, pre: rate(0.8), fi: 0.1, fo: 0.4 }); one("sigh-ghost", Q.cloth16 + 0.05, -10, 1.9, { take: 0, on: true, pre: rate(0.72) + LP(3200), fi: 0.15, fo: 0.8 });
{ const [a, z] = Q.crawl16, d = z - a; for (let t = a + 0.35, i = 0; t < z - 0.5; t += 0.92 - 0.35 * (t - a) / d, i++) { const u = (t - a) / d, p = -0.6 + 1.2 * u; one(`fx:hair-${1 + i % 4}`, t, -13 + 8 * u, 1.9, { on: true, pre: rate([1, 1.12, 0.92, 1.05][i % 4]) + WET, stop: z, fo: 0.25, p }); one("tm-hairwood", t + 0.2, -20 + 6 * u, 1.3, { take: i % 4, on: true, fi: 0.1, stop: z, p: -p }); if (i % 2) one(`fx:squelch-${1 + i % 5}`, t + 0.35, -14 + 5 * u, 0.4, { pre: WET, p }); }
  one("foot-drag", a + 0.5, -16, 0.42 * d, { on: true, pre: rate(0.8) + LP(3500), fi: 0.3, fo: 0.4, p: -0.4 }); one("steps-dry-grass", a + 0.52 * d, -17, 0.45 * d, { on: true, pre: rate(0.7) + LP(5000), fi: 0.4, fo: 0.05, stop: z, p: 0.4 }); one("re-bamboo-creak", z - 0.95, -11, 0.9, { take: 2, pre: rate(0.85), stop: z, p: 0.4 }); insects(a, a + 0.5 * d, -44); }
// ==== 17: the red room: guests; stiff silk; then all of them are quiet
guests(S(17), V0("L22", -0.12), -36, LP(4500)); one("fx:hair-2", S(17, 0.3), -14, 1.9, { on: true, pre: WET, fi: 0.1, fo: 0.5, p: -0.5 }); one("fx:hair-4", S(17, 1.3), -13, 1.6, { on: true, pre: rate(1.1) + WET, fi: 0.1, fo: 0.5, p: 0 }); one("dr-hair-hiss", Q.lift17, -11, 1.2, { take: 1, on: true, fi: 0.04, fo: 0.3 }); one("iz-robe", Q.lift17 + 0.1, -17, 1.4, { on: true, fi: 0.1, fo: 0.4 }); cloth(VE("L22", 0.05), -22, 1, 0.36);
// ==== 18: HER FACE, cut short. The blade; one fast heavy cut; a body on the carpet; the hood rolls, and lies still: nothing
{ const f = Q.face18, s = Q.sword18, c = s + 0.36, w = Q.floor18; one("piano-ice", f, -2, s - 0.17 - f, { take: 0, on: true, fo: 0.012 }); one("fx:slip-3", f, -5, s - 0.17 - f, { on: true, pre: WET, fo: 0.012 }); one("fx:squelch-4", f, -6, 0.3, { pre: rate(0.7) + WET }); hit("face18", f);
  one("fx:sword", s, -3, 0.8, { fo: 0.4, p: 0.15 }); hit("sword18", s); one("tk-bolo-swing", c - 0.05, -6, 0.3, { pre: rate(0.75) }); one("axe-chop", c, -3, 0.35, { take: 1, pre: rate(0.75) + LP(5000), fo: 0.15 }); one("fx:squelch-1", c + 0.01, -7, 0.35, { pre: rate(0.75), fo: 0.12 }); one("celery-snap", c, -7, 0.3, { pre: rate(0.7) });
  one("body-fall", w, -3, 0.6, { take: 2, pre: rate(0.72) + LP(2600) }); cloth(w - 0.04, -11, 4, 0.45); hit("floor18", w); one("s2-roll", w + 0.22, -19, 0.95, { on: true, pre: rate(0.7) + LP(1600), fi: 0.05, fo: 0.5, p: "0.1+0.5*clip((t-" + w.toFixed(2) + ")/1.2,0,1)" }); one("iz-robe", w + 0.25, -23, 0.8, { on: true, fi: 0.1, fo: 0.5, p: 0.4 }); }
// ==== 19: he runs home over boards; the baby screams, on and off; he screams; the blade goes up
{ const a = S(19), z = Q.tear20; one("barefoot-run", a, -8, 1.6, { take: 0, on: true, pre: rate(1.15), fi: 0.01, fo: 0.3, p: -0.3 }); for (let t = a + 0.05, i = 0; t < F(19, "A"); t += 0.285, i++) one("step-grass", t, -10, 0.26, { take: [3, 0, 6, 1, 4][i % 5], pre: rate(0.88), p: 0.5 - 0.2 * i }); insects(a, F(19, "A", 0.1), -42, { fi: 0.01 }); for (let t = F(19, "A", 0.03), i = 0; t < V0("L24", -0.05); t += 0.27, i++) one("step-wood", t, -11 - (t > Q.see19 ? 6 : 0), 0.28, { take: i % 7, pre: rate(0.85), p: -0.4 + 0.08 * i }); breath("breath-panic", 1, a, -17, 0.8, { p: -0.2 });
  one("fx:cry-2", F(19, "A", 0.05), -10, 1.5, { on: true, p: 0.25 }); one("fx:cry-1", V0("L23", 0.35), -13, 1.4, { on: true, p: 0.25 }); one("fx:cry-4", VE("L24", -0.02), -6, 2.2, { on: true, stop: z, p: 0.25 }); hit("see19", Q.see19);
  one("scream-man", Q.scream19, -12, 1.3, { take: 2, pre: rate(0.95), p: -0.25 }); hit("scream19", Q.scream19); one("scream-man", VE("L24", 0.06) + 0.15, -7, 1.2, { take: 0, stop: z, p: -0.25 }); one("fx:sword", Q.raise19, -3, 1.2, { pre: rate(0.82), stop: z, fo: 0.4, p: -0.2 }); hit("raise19", Q.raise19); cloth(Q.raise19 + 0.12, -14, 1, 0.36, -0.2); }
// ==== 20: THE LANTERN tears open like a mouth; wet hair bursts out; it snaps tight; he chokes; her eye goes past him.  dark: the hair does not stop
{ const t = Q.tear20, g = Q.grab20, e = Q.eye20, z = F(21, "B"); one("fx:lantern", t, -1, 1.5, { pre: rate(0.9) + "equalizer=f=300:t=o:w=1.5:g=4," }); one("canvas-rip", t, -5, 1.2, { take: 0, pre: rate(0.75) }); one("paper-rip", t, -9, 1.2, { take: 2, pre: rate(0.8), p: 0.3 }); one("fire-whoosh", t + 0.02, -12, 0.9, { fo: 0.5 }); hit("tear20", t);
  [0.18, 0.5, 0.85].forEach((d, i) => one(`fx:hair-${2 + i}`, t + d, -5, 1.7, { on: true, pre: rate(1.35) + WET, fi: 0.02, stop: g + 0.3, fo: 0.3, p: [-0.4, 0.4, 0][i] })); one("tk-bolo-swing", t + 0.3, -9, 0.4, { pre: rate(0.6), p: -0.3 }); one("tk-bolo-swing", g - 0.2, -8, 0.4, { pre: rate(0.65), p: 0.3 }); one("fx:cry-5", t + 0.55, -13, 1.6, { on: true, pre: LP(3500), p: 0.5 }); one("fx:cry-6", g + 0.7, -15, 1.3, { on: true, pre: LP(3000), stop: e, p: 0.5 });
  one("neck-snap", g, -9, 0.45, { pre: rate(0.7) + LP(4000) }); one("vl-cloth-throw", g, -5, 0.36, { take: 1, pre: rate(0.75) }); one("fx:squelch-4", g, -8, 0.35, { pre: rate(0.75) + WET }); hit("grab20", g); one("leather-rub", g + 0.05, -9, e - g, { on: true, pre: rate(0.75), fi: 0.02, fo: 0.3, p: -0.2 }); one("fx:choke-1", g + 0.12, -8, 0.4, { on: true }); one("fx:choke-3", g + 0.62, -7, 0.5, { on: true }); one("fx:choke-5", g + 1.1, -9, 0.7, { on: true, stop: e }); one("fx:choke-4", e - 0.35, -11, 1.1, { on: true, fi: 0.05, fo: 0.6 });
  for (let u = e - 0.1, i = 0; u < z + 0.1; u += 0.7, i++) one(`fx:hair-${1 + (i + 3) % 4}`, u, -8 - i, 1.5, { on: true, pre: WET, fi: 0.08, stop: z + 0.7, fo: 0.6, p: 0.3 - 0.2 * i }); }
// ==== 21: the light; her hair drips, on the straw
hit("pluck21", F(21, "B")); [0.55, 1.12, 1.9, 2.38, 2.8].forEach((d, i) => { const t = F(21, "B", d); if (t < S(22)) drip(t, -13 - 2 * (i % 2), i, 0.2 - 0.1 * (i % 3)); });
// ==== 22: the baby whimpers, awake.  23: the same thumb
one("fx:whimper-1", S(22, 0.02), -19, 0.5, { on: true, p: 0.25 }); one("fx:whimper-2", VE("L27", 0.05), -18, 0.75, { on: true, p: 0.25 }); drip(S(22, 0.42), -17, 1, -0.2); to("live"); breath("s2-scared", 1, S(22, 0.18), -22, 0.33, { p: 0.15 }); to("re");
stroke(Q.reach23, -7);   // softer than in 9: here it lies under her "Silly."
 one("fx:whimper-4", VE("L28", 0.35), -21, 0.9, { on: true, p: 0.25 }); drip(VE("L28", 0.62), -18, 2, -0.2);
// ==== 24: it slips, close; the baby sees it: it begins on her last word, and with that word gone it screams at us, into the black: dead
{ const t = Q.slip24, c = Q.scream24, z = BLACK, v = Math.max(c + 0.2, VE("L29", -0.02)); cloth(S(24, 0.04), -20, 1, 0.36); one("fx:slip-3", t, 0, 1.5, { on: true, pre: WET, stop: z }); one("fx:slip-2", t + 0.12, -6, 1.1, { on: true, pre: rate(0.8) + WET, stop: z, p: -0.2 }); one("fx:squelch-1", t + 0.8, -7, 0.4, { pre: WET, p: 0.1 });
  one("fx:scream-1", c, -9, v - c + 0.12, { fo: 0.1 }); hit("scream24", c); one("fx:scream-2", v, -2, 2.1, { stop: z, fo: 0.004 }); one("fx:scream-2", v, -8, 2.1, { pre: rate(0.93) + LP(4500), stop: z, fo: 0.004, p: 0.35 }); hit("scream, full", v); }

// the room itself, hardly there, where all else is silent: a hole in a film is never digital zero
to("live"); for (const [a, b] of [[S(5), S(6)], [S(14), S(15)], [Q.floor18 + 0.6, S(19)]]) bed(INSECTS, a, b, -57, { pre: "highpass=f=900,lowpass=f=3000,", fi: 0.1, fo: 0.1 }); to("re");

// ---- the holes: music, effects and beds are gone; only what is on "live" (a breath) may sound
const HOLES = [["5 the room only", S(5), Q.shake5[0] - 0.01], ["14 SILENCE", Q.silence14[0], Q.say14 - 0.012], ["18 he killed the wrong one", Q.floor18 + 1.2, S(19, -0.012)]], CUT = [["black", BLACK, DUR]];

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
const KEEP = [Q.turn10, Q.reach23], kept = (a, b) => KEEP.some((t) => a < t + 0.1 && b > t - 0.02);            // the blow as he turns round and the stroke of the thumb keep their first 90 ms, although a word is near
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
console.log("stops, ms until everything but the voice is gone:", [["5 Sode?", S(5)], ["9 before her tear", S(9)], ["14 silence", Q.silence14[0]], ["18 cut short", Q.sword18 - 0.17], ["black", BLACK]].map(([n, t]) => `${n} ${downIn(t)}`).join("  "));
console.log("holes, without the voices (rms dB):", HOLES.map(([n, a, b]) => `${n} ${a.toFixed(2)}-${b.toFixed(2)} (${(b - a).toFixed(2)} s): ${(rms(rf, a + 0.012, b - 0.012) + gain).toFixed(0)}`).join("  "), "| black until the pluck comes back", rms(fm, BLACK + 0.03, SC.back).toFixed(0), "| the pluck, backwards", rms(fm, SC.back, DUR).toFixed(0));
console.log("quiet places, dB:", [["9 the stroke", Q.wipe9, Q.wipe9 + 0.45], ["9 just before it", Q.wipe9 - 0.06, Q.wipe9 - 0.005], ["11 after the fall", Q.fall11 + 0.7, S(12)], ["14 after her line", VE("L18", 0.5), S(15)], ["18 after the hood", Q.floor18 + 1.2, S(19, -0.02)], ["21 to 23", F(21, "B"), S(24)]].map(([n, a, b]) => `${n} ${rms(fm, a, b).toFixed(0)}`).join("  "));
{ const L = [], sh = (t) => TJ.shots.find((s) => t < s.t1 - 1e-6)?.shot; for (let t = 0; t < DUR - 0.08; t += 0.02) L.push([t, rms(fm, t, t + 0.08)]); L.sort((a, b) => b[1] - a[1]); const top = []; for (const [t, v] of L) if (top.every(([u]) => Math.abs(u - t) > 0.6)) { top.push([t, v]); if (top.length === 12) break; } console.log("the twelve loudest places (80 ms, voices too):", top.map(([t, v]) => `${t.toFixed(2)} (shot ${sh(t)}) ${v.toFixed(1)}`).join("  ")); }
const f44 = pcm(mixPath, [], HZ, 2), nX = f44.length / 2; let jump = 0; for (let i = nX - 200; i < nX - 1; i++) jump = Math.max(jump, Math.abs(f44[2 * i + 2] - f44[2 * i])); let co = 0, l2 = 0, r2 = 0; for (let i = 0; i < nX; i++) { co += f44[2 * i] * f44[2 * i + 1]; l2 += f44[2 * i] ** 2; r2 += f44[2 * i + 1] ** 2; }
console.log(`loop: step from the last sample to the first ${Math.abs(f44[0] - f44[2 * (nX - 1)]).toFixed(4)} (biggest step in the last 5 ms ${jump.toFixed(4)}), level last 50 ms ${rms(fm, DUR - 0.05, DUR).toFixed(0)}, first 50 ms ${rms(fm, 0, 0.05).toFixed(0)} | left/right correlation ${(co / Math.sqrt(l2 * r2)).toFixed(2)}`);
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => r.join(" ")).join("\n"));

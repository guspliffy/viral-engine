// The footprints: every moment the sound must meet, in board seconds, from timing.json + the pictures' own hits.
//   node storyboards/series/legend/curupira/sound/cues.mjs      -> sound/cues.json (score.py and curupira-mix.mjs read it)
// hits(shot, x) of legend-cu-scene-a / -b win; a hit that isn't there yet falls back to SHOT-SPEC's time. The list of what
// came from where is printed, so a picture hit nobody uses is seen.
import { readFileSync, writeFileSync } from "node:fs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../../";
process.chdir(ROOT);
const TJ = JSON.parse(readFileSync(D + "../timing.json", "utf8")), SH = Object.fromEntries(TJ.shots.map((s) => [s.shot, s]));
export const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
export const F = (n, k, s = 0) => (SH[n].framings?.find((f) => f[0] === k)?.[1] ?? SH[n].t0) + s;
const norm = (w) => w.toLowerCase().replace(/[^a-z']/g, "");
export const W = (id, word, s = 0, end = false) => { const w = TJ.lines[id].words.find((v) => norm(v[0]).startsWith(word.toLowerCase())); if (w) return w[end ? 2 : 1] + s;
  const k = TJ.lines[id].text.split(/\s+/).findIndex((v) => norm(v).startsWith(word.toLowerCase())); if (k < 0) throw new Error(`${id}: no word ${word}`);      // the recogniser heard it differently: same place in the line
  const L = TJ.lines[id].words, q = L[Math.min(L.length - 1, k)]; console.log(`${id}: "${word}" not among the take's words, using "${q[0]}"`); return q[end ? 2 : 1] + s; };
export const V = (id, s = 0) => TJ.lines[id].voEnd + s, A = (id, s = 0) => TJ.lines[id].at + s;
const bangs = (n) => (TJ.beats[n] ?? []).filter((b) => b[0] === "bang").map((b) => b[1]);

// ---- the pictures' hits: asked at several moments of every shot (a scene may only know the framing it is in)
const PIC = {}, used = new Set();
{
  let kitAt = null, libs = [];
  try { ({ kitAt } = await import("../board.mjs")); } catch (e) { console.log("board not readable now:", e.message); }
  for (const k of ["a", "b"]) try { libs.push(await import(`../../../../../tools/svg2d/lib/legend-cu-scene-${k}.mjs`)); } catch (e) { console.log(`scene-${k} not readable now:`, e.message); }
  for (const s of TJ.shots) {
    const got = new Map(), at = [s.t0 + 0.01, s.t1 - 0.02, ...(s.framings ?? []).map((f) => (f[1] + f[2]) / 2)];
    for (const L of libs) if (kitAt && L.hits) for (const t of at) try { for (const h of L.hits(s.shot, kitAt(t)) ?? []) if (h.t >= s.t0 - 0.05 && h.t <= s.t1 + 0.05) got.set(`${h.name}@${h.t.toFixed(2)}`, { ...h }); } catch (e) { got.err = e.message; }
    if (got.err) console.log(`shot ${s.shot}: hits() fails: ${got.err}`);
    PIC[s.shot] = [...got.values()].sort((a, b) => a.t - b.t);
  }
}
const from = [];
// one moment: the picture's hit whose name matches (the k-th; k = -1: the last), else the fallback
const H = (n, re, fall, k = 0) => {
  const m = re ? PIC[n].filter((h) => re.test(h.name)) : [], h = k < 0 ? m[m.length + k] : m[k];
  if (h) { used.add(h); from.push(`${n}:${h.name}`); return h.t; } return fall;
};
// a row of moments: all the picture's matching hits, else the fallbacks
const HS = (n, re, fall) => { const m = PIC[n].filter((h) => re.test(h.name)); if (m.length) { m.forEach((h) => used.add(h)); from.push(`${n}:${m[0].name} x${m.length}`); return m.map((h) => h.t); } return fall; };
const steps = (a, b, d, j = [0]) => { const o = []; for (let t = a, i = 0; t < b; t += d + j[i++ % j.length]) o.push(+t.toFixed(3)); return o; };

const B5 = bangs(5)[0], B7 = bangs(7), B13 = bangs(13)[0], WH = TJ.beats[9].find((b) => b[0] === "whistle")[1];
const C = {
  end: TJ.end, draft: TJ.draft.length > 0,
  // 1 it bends down; an ember falls past his ear
  emberFall: H(1, /ember-off/, S(1, 0.4)), emberLand: H(1, /ember-land/, S(1, 1.1)), breath1: H(1, /breath-out/, S(1, 1.0)), hand1: H(1, /claw|hand/, S(1, 2.2)), run1: W("L01", "run"),
  heel2: H(2, /heel/, S(2, 0.5)), sole2: H(2, /sole/, W("L02", "on")), lift2: H(2, /lift/, W("L02", "backwards")), mudin2: H(2, /mud-in/, W("L02", "backwards", 0.45)), print2: H(2, /print/, V("L02")),
  arm3: H(3, /leaves/, S(3, 0.3)), armEnd3: H(3, /arm-stop/, S(3, 1.7)), eyes3: H(3, /eyes/, S(3, 2.2)), take3: H(3, /grab/, W("L03", "never", 0.1)), claw3: H(3, /claw/, W("L03", "misses", 0.05)),
  heart4: H(4, /heart/, S(4, 0.5)), leaves4: H(4, /leaves/, F(4, "B")), open4: H(4, /mouth/, F(4, "B", 0.4)),
  bang5: B5, fall5: H(5, /bird-fall/, B5 + 0.28), thump5: H(5, /thump/, B5 + 0.62), laugh5: H(5, /laugh/, B5 + 1.35),
  door6: H(6, /door/, S(6, 0.57)), nina6: HS(6, /bare foot/, steps(S(6, 0.77), W("L07", "see", 0.02), 0.19)), hens6: H(6, /hens/, S(6, 0.82)), jump6: H(6, /jump/, W("L07", "see")), catch6: H(6, /caught/, W("L07", "see", 0.36)), open6: H(6, /mouth|open/, F(6, "B", 0.1)),
  bangs7: B7, thumps7: HS(7, /thump/, B7.map((t) => t + 0.46)).filter((t) => t < E(7) - 0.05), idle7: H(7, /yawn|scratch/, B7.at(-1) + 0.35),
  him8: HS(8, /footfall/, [S(8, 0.05), S(8, 1.2), S(8, 2.4)]), open8: H(8, /gun open/, S(8, 0.7)), shut8: H(8, /gun shut/, S(8, 2.75)), nina8: HS(8, /bare foot/, steps(S(8, 0.02), S(8, 0.58), 0.17)), fence8: H(8, /fence/, S(8, 0.6)), smoke8: H(8, /smoke/, W("L10", "me")), smile8: H(8, /smile/, V("L10", 0.3)),
  him9: HS(9, /^step/, steps(S(9, 0.45), WH - 0.2, 0.75)).filter((t) => t < WH), stop9: H(9, /^stop/, WH + 0.16), frogs9: [H(9, /frog-stop-L/, W("L11", "went")), H(9, /frog-stop-R/, W("L11", "quiet")), H(9, /frog-stop-M/, V("L11", 0.2))], foot9: H(9, /it-heel/, V("L11", -0.3)), sole9: H(9, /it-sole/, V("L11", 0.1)), whistle9: WH,
  turn10: H(10, /turn/, W("L12", "so")), run10: HS(10, /^run/, steps(W("L12", "so", 0.54), E(10, -0.08), 0.2)), it10: H(10, /it-step/, W("L12", "straight", 0.42)), heel10: H(10, /it-heel/, W("L12", "it", 0.16)), it10word: W("L12", "it"),
  stop11: H(11, /^stop/, S(11, 0.02)), kneel11: H(11, /kneel/, S(11, 0.35)), fire11: H(11, /ember-glow/, W("L13", "leading")), hand11: H(11, /it-near|hand/, V("L13", -0.35)), breath11: H(11, /breath/, W("L13", "safe")), wide11: H(11, /wide/, E(11, -0.3)),
  turn12: H(12, /whip|turn/, S(12, 0.02)), b12: F(12, "B"), land12: H(12, /hand-land/, F(12, "B", 0.5)), c12: F(12, "C"), jaw12: H(12, /jaw/, F(12, "C", 0.28)),
  off13: H(13, /lantern-off/, S(13, 0.05)), land13: H(13, /lantern-land/, S(13, 0.62)), fall13: H(13, /body-land/, S(13, 0.63)), roll13: H(13, /lantern-roll/, S(13, 0.95)), its13: [W("L14", "gun"), W("L14", "never", 0.1)], bang13: B13,
  papa14: W("L15", "papa"), wait14: W("L15", "wait"), wide14: H(14, /wide/, W("L15", "wait")),
  crawl15: HS(15, /crawl/, steps(S(15, 0.05), F(15, "B", -0.1), 0.9)), turns15: HS(15, /^turn/, [S(15, 0.2), S(15, 0.8)]), print15: F(15, "B"), bullet15: H(15, /bullet/, F(15, "B", 0.3)), handstop15: H(15, /hand-stop/, W("L17", "missed", 0.4)),
  eyes16: H(16, /eyes/, W("L18", "toes")), lift16: H(16, /head/, W("L18", "came")),
  run17: HS(17, /^footfall/, [S(17, 0.12), S(17, 0.44), S(17, 0.76)]), house17: W("L19", "house"), hiss17: HS(17, /hiss/, [-0.35, -0.24, -0.13, -0.02, 0.09, 0.2].map((d) => W("L19", "house", d))),
  blanket18: H(18, /blanket/, S(18, 0.1)), sits18: H(18, /sits/, S(18, 0.9)), hug18: H(18, /hug/, V("L20", 0.48)), laugh18: H(18, /laugh/, V("L20", 0.58)),
  throw19: H(19, /throw/, W("L21", "gun")), leaves19: H(19, /leaves/, W("L21", "into", 0.2)), hiss19: HS(19, /hiss/, [0.5, 0.9, 1.3, 1.7].map((d) => F(19, "B", d))),
  candle20: H(20, /candle/, W("L22", "come")),
  feet21: H(21, /feet on boards/, S(21, 0.4)), rainEnd21: H(21, /rain stops/, S(21, 0.5)), door21: H(21, /door/, S(21, 0.72)), out21: HS(21, /^bare foot/, [S(21, 1.6), S(21, 1.9)]), arm21: H(21, /big hand/, S(21, 3.55)), hand21: H(21, /hand in hand/, S(21, 4.32)),
  start22: H(22, /starts/, S(22, 0.5)), door22: H(22, /looks/, V("L23")),
  him23: HS(23, /^step/, [S(23, 0.52)]), long23: H(23, /embers/, W("L24", "long")), door23: W("L24", "door"),
  need24: V("L25"), papa24: A("L26"), leaves24: H(24, /leaves/, W("L26", "papa")), foot24: H(24, /foot/, V("L26", -0.1)),
};
for (const [k, v] of Object.entries(C)) if (typeof v === "number") C[k] = +v.toFixed(4); else if (Array.isArray(v)) C[k] = v.map((t) => +t.toFixed(4));
C.shots = SH; C.voices = Object.fromEntries(Object.entries(TJ.lines).map(([k, l]) => [k, [l.at, l.voEnd]]));
writeFileSync(D + "cues.json", JSON.stringify(C, null, 1));
const all = Object.entries(PIC).flatMap(([n, a]) => a.map((h) => [n, h]));
console.log(`cues.json: ${from.length} moments from the pictures${from.length ? " (" + from.join(", ") + ")" : ""}, the rest from SHOT-SPEC`);
const free = all.filter(([, h]) => !used.has(h)); if (free.length) console.log("picture hits without a sound of their own:", free.map(([n, h]) => `${n}:${h.name}@${h.t.toFixed(2)}`).join(", "));

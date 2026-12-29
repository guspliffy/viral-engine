// Word times against the voice itself (22 Dec 2026, La Sayona: the speech tool stretched the first word of a line over the pause behind
// it, so in 12 of 26 lines captions and mouths ran up to 0.5 s late and "children?" was never shown).
//   node tools/svg2d/wordcheck.mjs <folder with L01.wav + L01.words.json ...> [--fix]
// Reads the loudness of every take (20 ms steps) and reports, per line:
//   PAST_END  the last word ends more than 0.12 s after the voice does
//   STRETCH   a word lies over a pause of 0.2 s or more and goes on behind it
//   CRAMMED   a word starts before the one in front of it is over (29 Dec 2026, The Green Ribbon: in 13 of 25 lines the speech tool packed 2-5
//             words into the same 0.1 s, so one word stood alone for 0.8 s and the rest came at once, captions and mouths up to 0.6 s late)
// --fix rewrites the words of the reported lines only: the words are laid over the spoken stretches by their length in letters, a pause always
// falls between two words (nearest to where a comma, full stop or dots stand). Lines without a finding are not touched. Exit 1 on findings
// without --fix.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const STEP = 0.02, LOUD = 0.012, PAUSE = 0.2;
export function wav(buf) {   // 16 bit PCM, any channel count -> { sr, x }
  let p = 12, fmt = null, data = null;
  while (p + 8 <= buf.length) { const id = buf.toString("latin1", p, p + 4), n = buf.readUInt32LE(p + 4); if (id === "fmt ") fmt = { ch: buf.readUInt16LE(p + 10), sr: buf.readUInt32LE(p + 12), bits: buf.readUInt16LE(p + 22) }; if (id === "data") { data = buf.subarray(p + 8, Math.min(buf.length, p + 8 + n)); break; } p += 8 + n + (n & 1); }
  if (!fmt || !data || fmt.bits !== 16) throw new Error("wordcheck: needs a 16 bit PCM wav");
  const N = Math.floor(data.length / 2 / fmt.ch), x = new Float32Array(N);
  for (let i = 0; i < N; i++) { let s = 0; for (let c = 0; c < fmt.ch; c++) s += data.readInt16LE((i * fmt.ch + c) * 2); x[i] = s / fmt.ch / 32768; }
  return { sr: fmt.sr, x };
}
// the spoken stretches [from, to] in seconds; pauses under PAUSE s belong to the speech, clicks under 0.06 s do not count
export function voiced({ sr, x }) {
  const h = Math.round(STEP * sr), R = [];
  for (let i = 0; (i + 1) * h <= x.length; i++) { let e = 0; for (let j = i * h; j < (i + 1) * h; j++) e += x[j] * x[j]; if (Math.sqrt(e / h) <= LOUD) continue; const a = i * STEP, b = a + STEP, l = R[R.length - 1]; if (l && a - l[1] < PAUSE - 1e-6) l[1] = b; else R.push([a, b]); }
  return R.filter(([a, b]) => b - a >= 0.06).map(([a, b]) => [+a.toFixed(3), +b.toFixed(3)]);
}
export function judge(words, runs) {
  const F = []; if (!words.length || !runs.length) return F;
  const end = runs[runs.length - 1][1], last = words[words.length - 1];
  if (last[2] > end + 0.12) F.push({ kind: "PAST_END", word: last[0], by: +(last[2] - end).toFixed(2) });
  for (let i = 1; i < words.length; i++) { const over = words[i - 1][2] - words[i][1]; if (over > 0.02) { F.push({ kind: "CRAMMED", word: words[i][0], by: +over.toFixed(2) }); break; } }
  for (const [w, a, b] of words) for (let i = 1; i < runs.length; i++) if (a < runs[i - 1][1] - 0.06 && b > runs[i][0] + 0.08) { F.push({ kind: "STRETCH", word: w, by: +(b - runs[i - 1][1]).toFixed(2) }); break; }
  return F;
}
export function lay(words, runs) {
  const W = words.map(([w]) => ({ w, n: Math.max(2, w.replace(/[^\p{L}\p{N}]/gu, "").length) + 0.5, stop: /[.,!?…;:]$/.test(w) }));
  const k = runs.length, total = W.reduce((s, q) => s + q.n, 0), talk = runs.reduce((s, [a, b]) => s + b - a, 0);
  if (W.length < k) { const a = runs[0][0], b = runs[k - 1][1]; let t = a; return W.map((q) => { const d = (b - a) * q.n / total, r = [q.w, +t.toFixed(3), +(t + d).toFixed(3)]; t += d; return r; }); }
  // cut the words into k groups: the group lengths fit the stretches, a cut behind a punctuation mark is cheap
  const pre = [0]; for (const q of W) pre.push(pre[pre.length - 1] + q.n);
  const best = Array.from({ length: k + 1 }, () => Array(W.length + 1).fill(null)); best[0][0] = { c: 0, from: -1 };
  for (let g = 1; g <= k; g++) for (let j = g; j <= W.length; j++) for (let i = g - 1; i < j; i++) {
    if (!best[g - 1][i]) continue; const d = runs[g - 1][1] - runs[g - 1][0], want = (pre[j] - pre[i]) / total * talk;
    const c = best[g - 1][i].c + (d - want) ** 2 + (g < k && !W[j - 1].stop ? 0.3 : 0); if (!best[g][j] || c < best[g][j].c) best[g][j] = { c, from: i };
  }
  const out = []; let j = W.length;
  for (let g = k; g >= 1; g--) { const i = best[g][j].from, [a, b] = runs[g - 1], n = pre[j] - pre[i], part = []; let t = a; for (let q = i; q < j; q++) { const d = (b - a) * W[q].n / n; part.push([W[q].w, +t.toFixed(3), +(t + d).toFixed(3)]); t += d; } out.unshift(...part); j = i; }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const a = process.argv.slice(2), fix = a.includes("--fix"), dir = a.find((q) => !q.startsWith("--"));
  if (!dir) { console.error("usage: wordcheck.mjs <folder with L01.wav + L01.words.json ...> [--fix]"); process.exit(2); }
  const files = readdirSync(dir).filter((f) => f.endsWith(".words.json")).sort(); let bad = 0;
  if (!files.length) { console.error(`wordcheck: no *.words.json in ${dir}`); process.exit(2); }
  for (const f of files) {
    const p = join(dir, f), words = JSON.parse(readFileSync(p, "utf8")), runs = voiced(wav(readFileSync(p.replace(/\.words\.json$/, ".wav")))), F = judge(words, runs);
    if (!F.length) continue; bad++;
    console.log(`WARN ${f.replace(".words.json", "")}  ${F.map((q) => `${q.kind} "${q.word}" by ${q.by} s`).join(", ")}  (voice: ${runs.map((r) => r.join("-")).join(", ")})`);
    if (fix) { const W = lay(words, runs); writeFileSync(p, JSON.stringify(W)); console.log(`     now ${W.map(([w, s]) => `${w} ${s}`).join(" | ")}`); }
  }
  console.log(`wordcheck: ${bad} of ${files.length} lines off the voice${bad ? (fix ? ", fixed" : " -> --fix lays the words on the voice") : " -> PASS"}`);
  process.exit(bad && !fix ? 1 : 0);
}

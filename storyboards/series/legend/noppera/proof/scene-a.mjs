// Was it like this?: PROOF BOARD of part A = the film's own frames of 1-5, 25, 29, 30a, one after the other (for limbgate / headcheck) + quick sheets.
//   node CLIP/proof/scene-a.mjs <out.jpg> <w> <cols> <spec ...>      spec = shot@sec[,sec ...] (seconds since the shot began) | shot@a:b:n | key-i1 | key-i7
import * as B from "../board.mjs";
import { readFileSync } from "node:fs";
import { snap } from "../tools/snap.mjs";
export const W = 1080, H = 1920, FPS = 30, TIMELINE = [], MINE = ["1", "2", "3a", "3b", "4a", "4b", "5a", "5b", "25", "29a", "29b", "30a"];
const T = JSON.parse(readFileSync(new URL("../timing.json", import.meta.url), "utf8")).shots.filter((s) => MINE.includes(String(s.shot))); let at = 0;
for (const s of T) { TIMELINE.push({ id: s.shot, at, t0: at, t1: at + s.t1 - s.t0, end: at + s.t1 - s.t0, film: s.t0 }); at += s.t1 - s.t0; }
export const DUR = at;
export function draw(t) { const s = TIMELINE.find((q) => t < q.end) ?? TIMELINE[TIMELINE.length - 1]; return B.draw(Math.min(s.film + t - s.at, s.film + s.end - s.at - 1e-4)); }
if (process.argv[1]?.endsWith("scene-a.mjs")) {
  const [out, w, cols, ...sp] = process.argv.slice(2), L = [], ref = (f) => `<svg viewBox="0 0 1080 1920"><image href="data:image/jpeg;base64,${readFileSync(new URL(`../design/ref/${f}`, import.meta.url)).toString("base64")}" width="1080" height="1920" preserveAspectRatio="none"/></svg>`;
  for (const q of sp) { if (q.startsWith("key")) { L.push({ svg: ref(q === "key-i1" ? "key-i1-v2.jpg" : "key-i7-v1.jpg"), label: q }); continue; }
    const [id, r] = q.split("@"), s = T.find((z) => String(z.shot) === id); let ts; if (r.includes(":")) { const [a, b, n] = r.split(":").map(Number); ts = Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1)); } else ts = r.split(",").map(Number);
    for (const u of ts) L.push({ svg: B.draw(Math.min(s.t0 + u, s.t1 - 1e-3)), label: `${id} ${u.toFixed(2)}` }); }
  await snap(L, out, { w: +w, cols: +cols }); console.log(L.map((l) => `${l.label} ${Math.round(l.svg.length / 1024)}KB`).join(" | "));
}

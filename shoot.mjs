// node shoot.mjs jack [chair | stand | suit]   beside the paintings, all of them in one picture: out/jack-all.jpg      node shoot.mjs turn | reach | pulls   sheets
// node shoot.mjs check   same input = same picture, size, arms, no NaN
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { jack } from "./jack.mjs";
import { head } from "./head/legend-gr-jack2.mjs";
import { nell } from "./nell/nell.mjs";
import * as V from "./views-jack.mjs";
import { photo } from "./tools/photo.mjs";
const [, , what = "jack", only] = process.argv;
process.chdir(dirname(fileURLToPath(import.meta.url))); mkdirSync("out", { recursive: true });
// flat stand-in for the armchair, points from the painting
const SEAT = `<path d="M0 640Q150 560 420 640L560 800 830 1120 850 1919H0Z" fill="#4a2510" stroke="#0b0918" stroke-width="8"/>`, ARMS = `<path d="M0 1690Q230 1660 285 1800L300 1919H0Z M1080 1600Q860 1590 760 1680L700 1919H1080Z" fill="#7a4316" stroke="#0b0918" stroke-width="8"/>`;
const pic = (o, w, h, bg, v = {}) => {
  const j = jack(o), n = v.nell ? nell(v.nell) : { back: "", front: "", hands: "", head: "" }, [x, y] = j.at.headAt, H = head({ light: 1, ...o.head, yaw: (o.head?.yaw ?? 0) + (o.pose === "chair" ? (o.head?.yaw ? 0 : o.yaw) : o.yaw), x, y, k: o.k, roll: j.at.headRoll ?? 0 });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${v.seat ? SEAT : ""}${n.back}${n.front}${j.back}${H.back}${j.front}${H.front}${v.seat ? ARMS : ""}${j.hands}${n.hands}${n.head}</svg>`;
};
const jobs = [];
if (what === "jack") for (const [name, v] of Object.entries(V.TARGETS)) { if (only && only !== name) continue; const [w, h] = v.box; jobs.push({ name, list: [{ label: name, svg: pic(v.o, w, h, v.bg, v) }], opt: { w, cols: 1, crop: [0, 0, w, h] }, ref: v.ref }); }
for (const [name, list, v] of [["turn", V.TURN, {}], ["reach", V.REACH, {}], ["pulls", V.PULL, { seat: true }]]) if (what === name) jobs.push({ name, list: list.map(([label, o]) => ({ label, svg: pic(o, 1080, 1920, "#1a1626", v) })), opt: { w: 420, cols: name === "reach" ? 3 : 4, crop: name === "pulls" ? [0, 600, 1080, 1320] : [0, 140, 1080, 1760] } });
if (jobs.length) console.log(await photo(jobs));
if (what === "check") { let bad = 0;
  for (const [n, o] of [...Object.entries(V.TARGETS).map(([n, v]) => [n, v.o]), ...V.TURN, ...V.REACH, ...V.PULL]) {
    const f = () => { const r = jack(o); return [r.back + r.front + r.hands, r]; }, [a, r] = f(), [b] = f(), kb = Math.round(a.length / 1024), e = [a !== b && "two calls differ", /NaN|undefined|Infinity/.test(a + JSON.stringify(r.at)) && "NaN or undefined", kb > 200 && "over 200 KB", /<image|data:|<filter|<script|<foreignObject/i.test(a) && "image, filter or script"].filter(Boolean);
    for (const s of "LR") { const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), A = r.at, up = d(A["shoulder" + s], A["elbow" + s]) / o.k, lo = d(A["elbow" + s], A["wrist" + s]) / o.k, want = o["hand" + s]?.at; if (up > 1.5 || lo > 1.35) e.push(`arm ${s} stretched (${up.toFixed(2)} + ${lo.toFixed(2)} heads)`); if (want && !r.miss && d(want, A["grip" + s]) > 6) e.push(`hand ${s} is ${d(want, A["grip" + s]).toFixed(0)} px beside its point`); }
    if (e.length) bad++; if (e.length || r.miss) console.log(n, kb + " KB", r.miss ? "miss " + JSON.stringify(r.miss) : "", e.join(", ")); }
  console.log(bad ? `${bad} FAIL` : "check PASS"); process.exit(bad ? 1 : 0); }

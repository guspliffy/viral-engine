// Talk driver proof (base v2, 11 Dec 2026): computed check of talk.mjs on the Kuchisake lines L01-L08 (+ scream/loud/envelope fallback), and a strip.
//   node tools/svg2d/lib/folklore/proof/talk-proof.mjs  -> exit 1 on a miss; /mnt/project-files/videos/folklore-legend/base-v2/proof/talk-strip.png
// Check (frames at 30 fps, LINE at = 0 for each line): every word open >= 0.5 at its middle frame; every gap >= 0.12 s reaches 0 on some frame;
// open is 0 on every frame outside [first word - ramp/2, last word + ramp/2]; scream line = 1.0 inside; loud floor 0.75; wav-envelope fallback works.
// Strip: stock woman close-up (k 300) talking L01, 12 frames across the line, mouth value under each frame.
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, copyFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { makeTalk } from "../talk.mjs";
import { makeStock, resetIds } from "../stock/stock.mjs";
import { actor } from "../stock/actions.mjs";
import { drawLayered } from "../stock/layers.mjs";

const VO = "/mnt/project-files/videos/folklore-legend/kuchisake/vo", OUT = "/mnt/project-files/videos/folklore-legend/base-v2/proof", FPS = 30, RAMP = 0.06;
const ids = ["L01", "L02", "L03", "L04", "L05", "L06", "L07", "L08"];
const lines = Object.fromEntries(ids.map((id) => [id, { at: 0, who: "K" }]));
const T = makeTalk({ lines, vo: VO, ramp: RAMP });
let fail = 0, n = { words: 0, gaps: 0 };
const bad = (m) => { fail++; console.log("FAIL " + m); };
for (const id of ids) {
  const ws = JSON.parse(readFileSync(`${VO}/${id}.words.json`, "utf8")), last = ws[ws.length - 1][2];
  ws.forEach((w, i) => {
    n.words++; const mid = (w[1] + w[2]) / 2, tf = Math.round(mid * FPS) / FPS, o = T.talkAt(id, tf);
    if (!(o >= 0.5)) bad(`${id} word "${w[0]}" mid frame t=${tf.toFixed(3)} open ${o.toFixed(3)}`);
    if (i && w[1] - ws[i - 1][2] >= 0.12 - 1e-9) {
      n.gaps++; let mn = 9; for (let f = Math.ceil(ws[i - 1][2] * FPS); f <= Math.floor(w[1] * FPS); f++) mn = Math.min(mn, T.talkAt(id, f / FPS));
      if (!(mn <= 1e-6)) bad(`${id} gap ${ws[i - 1][2]}-${w[1]} min open ${mn.toFixed(3)} (no frame at 0)`);
    }
  });
  for (let f = -30; f <= Math.ceil((last + 1) * FPS); f++) {
    const t = f / FPS; if (t >= ws[0][1] - RAMP / 2 && t <= last + RAMP / 2) continue;
    const o = T.talkAt(id, t); if (o !== 0) { bad(`${id} outside t=${t.toFixed(3)} open ${o.toFixed(3)}`); break; }
  }
  if (T.mouthOf("K", ws[0][1] + 0.2) <= 0 && ws[0][2] > 0.2) bad(`${id} mouthOf K is 0 while speaking`);
}
// scream / loud / envelope fallback
{
  const S = makeTalk({ lines, vo: VO, scream: ["L02"], loud: ["L04"] });
  const ws = JSON.parse(readFileSync(`${VO}/L02.words.json`, "utf8"));
  for (let f = Math.ceil((ws[0][1] + RAMP) * FPS); f <= Math.floor((ws.at(-1)[2] - RAMP) * FPS); f++) if (S.talkAt("L02", f / FPS) < 0.999) { bad(`scream L02 t=${(f / FPS).toFixed(3)} not 1.0`); break; }
  const w4 = JSON.parse(readFileSync(`${VO}/L04.words.json`, "utf8")); let mn = 9;
  for (let f = Math.ceil((w4[0][1] + RAMP) * FPS); f <= Math.floor((w4[4][2] - RAMP) * FPS); f++) mn = Math.min(mn, S.talkAt("L04", f / FPS));
  if (mn < 0.75 - 1e-6) bad(`loud L04 floor ${mn.toFixed(3)} < 0.75`);
  const d = mkdtempSync(`${tmpdir()}/talkvo-`); copyFileSync(`${VO}/L01.wav`, `${d}/X1.wav`);
  const E = makeTalk({ lines: { X1: { at: 2, who: "K" } }, vo: d }); let mx = 0, outside = 0;
  for (let f = 0; f < 6 * FPS; f++) { const o = E.talkAt("X1", f / FPS); if (f / FPS < 2 || f / FPS > 3.2) outside = Math.max(outside, o); else mx = Math.max(mx, o); }
  if (mx < 0.5 || outside > 0 || E.word("X1", 0) !== null) bad(`envelope fallback max ${mx.toFixed(2)} outside ${outside}`);
  console.log(`scream/loud/fallback checked (loud floor ${mn.toFixed(3)}, envelope max ${mx.toFixed(2)})`);
}
console.log(`talk check: ${n.words} words, ${n.gaps} gaps >= 0.12 s, ${fail} fail`);

// strip: woman k 300, 12 frames across L01
const p = makeStock("woman", { owner: "w" }), K = 300, N = 12, C = 260, LAB = 30, Wd = C * N, Ht = C + LAB, L1 = JSON.parse(readFileSync(`${VO}/L01.words.json`, "utf8"));
const t0 = -0.03, t1 = L1.at(-1)[2] + 0.03;
let g = `<rect width="${Wd}" height="${Ht}" fill="#efe3d0"/>`;
for (let i = 0; i < N; i++) {
  const t = t0 + (t1 - t0) * i / (N - 1), m = T.mouthOf("K", t);
  resetIds(); globalThis.__HEADLOG = []; globalThis.__ARMLOG = []; globalThis.__LEGLOG = []; globalThis.__HANDLOG = [];
  const pose = { ...actor(p).rest(0).pose, expr: { state: "talk", talk: m }, blink: 0 };
  const body = drawLayered(p, pose, { x: 0, y: 0, k: K, yaw: 0, on: "floor" }), h = globalThis.__HEADLOG.at(-1), s = 0.75 * K;
  g += `<svg x="${i * C}" y="0" width="${C}" height="${C}" viewBox="${(h?.head[0] ?? 0) - s} ${(h?.head[1] ?? -4 * K) - s} ${2 * s} ${2 * s}">${body}</svg>`;
  const w = L1.find((q) => t >= q[1] && t <= q[2]);
  g += `<text x="${i * C + C / 2}" y="${C + 20}" text-anchor="middle" font-family="Georgia, serif" font-size="16" fill="#5a524a">t ${t.toFixed(2)}  open ${m.toFixed(2)}${w ? "  " + w[0] : ""}</text>`;
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Wd}" height="${Ht}" viewBox="0 0 ${Wd} ${Ht}">${g}</svg>`;
const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: Wd, height: Ht } });
const tmp = mkdtempSync(`${tmpdir()}/talk-`) + "/p.html"; writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" }); mkdirSync(OUT, { recursive: true });
await pg.screenshot({ path: `${OUT}/talk-strip.png` }); await b.close();
console.log(`${OUT}/talk-strip.png`);
process.exit(fail ? 1 : 0);

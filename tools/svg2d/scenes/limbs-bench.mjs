// Bench for tools/svg2d/lib/limbs.mjs: a 3x3 sheet (rows: arm from the bottom edge, from the left edge, from a body point;
// columns: open, grip, point) -> out/limbs-bench.png, plus a self-check of every root kind x every pose (no throw, hand
// scale clamped to the arm length, the hand always inside its arm group).
//   node tools/svg2d/scenes/limbs-bench.mjs
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { attachedArm, attachedNeck, neckPoints, POSES } from "../lib/limbs.mjs";
const CW = 540, CH = 640, rows = [{ name: "bottom", root: "bottom", hand: { x: 270, y: 330 } }, { name: "left", root: { edge: "left", at: 0.55 }, hand: { x: 330, y: 330 } }, { name: "body", root: { x: 150, y: 560 }, hand: { x: 350, y: 300 } }], cols = ["open", "grip", "point"];
let cells = "";
rows.forEach((r, i) => cols.forEach((p, j) => {
  const x = j * CW, y = i * CH;
  cells += `<g transform="translate(${x},${y})"><clipPath id="c${i}${j}"><rect width="${CW}" height="${CH}"/></clipPath><g clip-path="url(#c${i}${j})"><rect width="${CW}" height="${CH}" fill="#2a3350"/>` +
    `<rect x="60" y="40" width="${CW - 120}" height="${CH - 220}" fill="#5a6a98" stroke="#1a2038" stroke-width="4"/>` +   // a door-like card to judge scale against
    attachedArm({ root: r.root, hand: r.hand, scale: 0.6, pose: p, W: CW, H: CH }) +
    `<text x="14" y="26" font-family="monospace" font-size="20" fill="#e8f0ff">${r.name} / ${p}</text></g></g>`;   // bench labels only; never in a clip
}));
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${CW * 3}" height="${CH * 3}" viewBox="0 0 ${CW * 3} ${CH * 3}">${cells}</svg>`;
// self-check
let bad = 0;
for (const e of ["bottom", "left", "right", "top"]) for (const p of POSES) {
  const s = attachedArm({ root: { edge: e, at: 0.5 }, hand: { x: 540, y: 960 }, scale: 50, pose: p }), m = s.match(/scale\(([\d.]+)\)/);
  if (!m || +m[1] > 1920 / 300 + 1 || !s.startsWith("<g") || !s.endsWith("</g>")) { bad++; console.error("FAIL", e, p, m && m[1]); }
}
if (!/scale\(0\.3\)/.test(attachedArm({ root: "bottom", hand: { x: 756, y: 2000 }, scale: 5 }))) { bad++; console.error("FAIL: a hand near its root must clamp to the arm length"); }
// heads: across rise, tilt, turn and scale, the neck's top must stay inside the head (within 0.6 x jaw of its origin)
// and its foot on the collar point, so a moving head can never leave its neck
for (let i = 0; i < 64; i++) {
  const head = { x: Math.sin(i * 1.7) * 30, y: -160 + Math.cos(i * 0.9) * 25 }, rot = -40 + (i * 13) % 80, scale = 0.8 + (i % 5) * 0.15, jaw = 10;
  const q = neckPoints({ base: { x: 0, y: -139 }, head, rot, scale, jaw }), d = Math.hypot(q.tx - head.x, q.ty - head.y);
  const svgN = attachedNeck({ base: { x: 0, y: -139 }, head, rot, scale, jaw });
  if (d > 0.66 * jaw * scale + 0.01 || q.bx !== 0 || q.by !== -139 || !svgN.startsWith('<g class="neck">')) { bad++; console.error("FAIL neck", i, d.toFixed(2)); }
}
mkdirSync("out", { recursive: true }); writeFileSync("out/limbs-bench.svg", svg);
const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: CW * 3, height: CH * 3 } });
await pg.setContent(`<body style="margin:0;background:#111">${svg}</body>`); await pg.screenshot({ path: "out/limbs-bench.png" }); await b.close();
console.log(bad ? `limbs-bench: ${bad} FAIL` : "limbs-bench: PASS (3x3 sheet -> out/limbs-bench.png; 16 root x pose checks, 64 head x neck checks)"); process.exit(bad ? 1 : 0);

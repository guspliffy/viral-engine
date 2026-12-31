// Bench for tools/svg2d/lib/limbs.mjs: two sheets side by side (left: look 'simple', the default, with a 4th column for
// pose 'palm'; right: look 'detailed'), each a 3x3 sheet (rows: arm from the bottom edge, from the left edge, from a body point;
// columns: open, grip, point; row 4: pose 'hold' closed around a torch, a door rail and a cloth hem, each prop drawn
// first through barAt()) -> out/limbs-bench.png, plus a self-check of every root kind x every pose (no throw, hand
// scale clamped to the arm length, the hand always inside its arm group), in both looks.
//   node tools/svg2d/scenes/limbs-bench.mjs
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { attachedArm, attachedNeck, barAt, neckPoints, POSES } from "../lib/limbs.mjs";
const CW = 540, CH = 640, rows = [{ name: "bottom", root: "bottom", hand: { x: 270, y: 330 } }, { name: "left", root: { edge: "left", at: 0.55 }, hand: { x: 330, y: 330 } }, { name: "body", root: { x: 150, y: 560 }, hand: { x: 350, y: 300 } }], LOOKS = ["simple", "detailed"], colsOf = { simple: ["open", "palm", "grip", "point"], detailed: ["open", "grip", "point"] }, X0 = { simple: 0, detailed: 4 * CW }, NC = 7;
let cells = `<rect width="${CW * NC}" height="${CH * 4}" fill="#111"/>`;
for (const look of LOOKS) rows.forEach((r, i) => colsOf[look].forEach((p, j) => {
  const x = X0[look] + j * CW, y = i * CH, id = look[0] + i + j;
  cells += `<g transform="translate(${x},${y})"><clipPath id="${id}"><rect width="${CW}" height="${CH}"/></clipPath><g clip-path="url(#${id})"><rect width="${CW}" height="${CH}" fill="#2a3350"/>` +
    `<rect x="60" y="40" width="${CW - 120}" height="${CH - 220}" fill="#5a6a98" stroke="#1a2038" stroke-width="4"/>` +   // a door-like card to judge scale against
    attachedArm({ root: r.root, hand: r.hand, scale: 0.6, pose: p, look, W: CW, H: CH }) +
    `<text x="14" y="26" font-family="monospace" font-size="20" fill="#e8f0ff">${look}: ${r.name} / ${p}</text></g></g>`;   // bench labels only; never in a clip
}));
// row 4: 'hold' around a prop drawn first; the prop crosses the arm square at barAt()
const holds = [{ name: "torch", root: "bottom", hand: { x: 250, y: 400 }, bar: { d: 34, fill: "#2a2430" } }, { name: "rail", root: { edge: "left", at: 0.6 }, hand: { x: 240, y: 380 }, bar: { d: 26, fill: "#b0a38a" } }, { name: "hem", root: { x: 120, y: 600 }, hand: { x: 280, y: 380 }, bar: { d: 22, fill: "#b4a0d0" } }];
for (const look of LOOKS) holds.forEach((h, j) => {
  const x = X0[look] + j * CW, y = 3 * CH, id = "h" + look[0] + j, a = { root: h.root, hand: h.hand, scale: 0.6, pose: "hold", bar: h.bar, look, W: CW, H: CH }, c = barAt(a), r = h.root.x != null ? h.root : h.root === "bottom" ? { x: CW * 0.7, y: CH + 170 } : { x: -170, y: CH * 0.6 };
  const dx = c.x - r.x, dy = c.y - r.y, m = Math.hypot(dx, dy), px = -dy / m * 230, py = dx / m * 230;   // the prop runs square to the arm
  cells += `<g transform="translate(${x},${y})"><clipPath id="${id}"><rect width="${CW}" height="${CH}"/></clipPath><g clip-path="url(#${id})"><rect width="${CW}" height="${CH}" fill="#2a3350"/>` +
    (h.name === "hem" ? `<rect x="40" y="${c.y - 10}" width="${CW - 80}" height="${CH - c.y - 40}" rx="40" fill="#c9b6e0" stroke="#1a2038" stroke-width="4"/>` : "") +
    `<path d="M${c.x - px},${c.y - py} L${c.x + px},${c.y + py}" stroke="#14100c" stroke-width="${h.bar.d + 5}"/><path d="M${c.x - px},${c.y - py} L${c.x + px},${c.y + py}" stroke="${h.bar.fill}" stroke-width="${h.bar.d}"/>` +
    attachedArm(a) + `<text x="14" y="26" font-family="monospace" font-size="20" fill="#e8f0ff">${look}: hold / ${h.name}</text></g></g>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${CW * NC}" height="${CH * 4}" viewBox="0 0 ${CW * NC} ${CH * 4}">${cells}</svg>`;
// self-check
let bad = 0;
const DETAIL = /M-70,-168 L-70,-150|stroke-width="2\.4" opacity="0\.8"/;   // knuckle lines / per-finger creases: 'detailed' only
if (attachedArm({ root: "bottom", hand: { x: 300, y: 300 } }) !== attachedArm({ root: "bottom", hand: { x: 300, y: 300 }, look: "simple" })) { bad++; console.error("FAIL: look must default to simple"); }
for (const look of LOOKS) for (const e of ["bottom", "left", "right", "top", { x: 200, y: 1500 }]) for (const p of POSES) {
  const s = attachedArm({ root: e.x != null ? e : { edge: e, at: 0.5 }, hand: { x: 540, y: 960 }, scale: 50, pose: p, look }), m = s.match(/scale\(([\d.]+)\)/);
  if (!m || +m[1] > 1920 / 300 + 1 || !s.startsWith("<g") || !s.endsWith("</g>")) { bad++; console.error("FAIL", look, e, p, m && m[1]); }
  if (DETAIL.test(s) !== (look === "detailed") || /NaN|undefined/.test(s)) { bad++; console.error("FAIL look", look, e, p); }
}
if (!/scale\(0\.3\)/.test(attachedArm({ root: "bottom", hand: { x: 756, y: 2000 }, scale: 5 }))) { bad++; console.error("FAIL: a hand near its root must clamp to the arm length"); }
for (const look of LOOKS) for (const h of holds) { const a = { root: h.root, hand: h.hand, scale: 0.6, pose: "hold", bar: h.bar, look, W: CW, H: CH }; if (!attachedArm(a).includes(`<rect x="-118" y="${-120 - h.bar.d / 0.6 / 2}"`.replace(/(\.\d\d)\d*"$/, '$1"').slice(0, 24)) || !attachedArm(a).includes(`fill="${h.bar.fill}"`)) { bad++; console.error("FAIL: hold must redraw its bar", h.name); } }
// heads: across rise, tilt, turn and scale, the neck's top must stay inside the head (within 0.6 x jaw of its origin)
// and its foot on the collar point, so a moving head can never leave its neck
for (let i = 0; i < 64; i++) {
  const head = { x: Math.sin(i * 1.7) * 30, y: -160 + Math.cos(i * 0.9) * 25 }, rot = -40 + (i * 13) % 80, scale = 0.8 + (i % 5) * 0.15, jaw = 10;
  const q = neckPoints({ base: { x: 0, y: -139 }, head, rot, scale, jaw }), d = Math.hypot(q.tx - head.x, q.ty - head.y);
  const svgN = attachedNeck({ base: { x: 0, y: -139 }, head, rot, scale, jaw });
  if (d > 0.66 * jaw * scale + 0.01 || q.bx !== 0 || q.by !== -139 || !svgN.startsWith('<g class="neck">')) { bad++; console.error("FAIL neck", i, d.toFixed(2)); }
}
mkdirSync("out", { recursive: true }); writeFileSync("out/limbs-bench.svg", svg);
const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: CW * NC, height: CH * 4 } });
await pg.setContent(`<body style="margin:0;background:#111">${svg}</body>`); await pg.screenshot({ path: "out/limbs-bench.png" }); await b.close();
console.log(bad ? `limbs-bench: ${bad} FAIL` : "limbs-bench: PASS (simple + detailed sheets -> out/limbs-bench.png; 50 root x pose x look checks + 6 hold bars, 64 head x neck checks)"); process.exit(bad ? 1 : 0);

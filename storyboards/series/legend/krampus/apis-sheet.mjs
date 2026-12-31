// Krampus legend: the check sheet for the 11 MISSING APIs (SHOT-SPEC.md "## MISSING APIs"): one cell per parameter value, labelled, one browser pass, deterministic.
//   node storyboards/series/legend/krampus/apis-sheet.mjs [out.jpg]      default /mnt/project-files/videos/folklore-legend/krampus/design/missing-apis-v1.jpg
// Also a CHECK BOARD for the arm / head checks (exports draw(t) + TIMELINE: one frame of the sheet per second, no overlays):
//   node tools/svg2d/armcheck.mjs storyboards/series/legend/krampus/apis-sheet.mjs --lib tools/svg2d/lib/legend-krampus.mjs
//   node tools/svg2d/headcheck.mjs storyboards/series/legend/krampus/apis-sheet.mjs --lib tools/svg2d/lib/legend-krampus.mjs
// Cyan marks on a cell = the slots the API returns (feet dot, height line, chain ends).
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import * as K from "../../../../tools/svg2d/lib/legend-krampus-sets.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-krampus.mjs";
import * as KB from "../../../../tools/svg2d/lib/legend-krampus-beast.mjs";

const FULL = [0, 0, 1080, 1920], T0 = 1.0;
const set = (r) => r.svg + K.vignette(0.3);
const dark = (c, inner) => `<rect width="1080" height="1920" fill="${c}"/>${inner}`;
// crop around a px point: a 1:1.78 window of width w
const around = (p, w) => [p[0] - w / 2, p[1] - w * 0.89, w, w * 1.78];
// the frames: { api, label, mk() -> { svg, slots?, names?, view? } }
const mark = (r, names) => names.map((nm) => { const s = (r.screen || r.slots)[nm]; if (!s) return ""; const h = s.h || 0; return `<g stroke="#00e5ff" fill="#00e5ff"><circle cx="${s.x}" cy="${s.y}" r="9"/>${h ? `<path d="M${s.x},${s.y} V${s.y - h}" stroke-width="4" stroke-dasharray="10 8" fill="none"/>` : ""}</g>`; }).join("");
const LANE = ["nikolaus", "costumeA", "costumeB", "krampus3", "chainAFist", "chainACollar", "chainBFist", "chainBCollar"];
const walkRow = (ph) => {   // four people, four views, one phase: papa side, resi 3/4, nikolaus front, resi side walking backward
  const f = (fn, x, extra) => fn({ x, y: 1500, k: 3.2, pose: "stand", ...extra }, T0).svg;
  return dark("#3a2d5c", f(KP.papa, 160, { view: "side", walk: { phase: ph } }) + f(KP.resi, 420, { view: 40, walk: { phase: ph } }) + f(KP.nikolaus, 690, { view: "front", walk: { phase: ph } }) + f(KP.resi, 930, { view: "side", walk: { phase: ph, back: 1 } }));
};
const yank = (open) => { const r = KP.resi({ x: 540, y: 1700, k: 9.5, pose: "yank", fistOpen: open }, T0); const h = r.anchors.chainGrip ? r.anchors.chainGrip.hold : [r.anchors.handR]; return { svg: dark("#3a2d5c", r.svg), view: around([(h[0][0] + h[h.length - 1][0]) / 2, (h[0][1] + h[h.length - 1][1]) / 2], 330) }; };
const seat = (wrap, open = 0) => { const r = KP.resi({ x: 540, y: 1700, k: 9.5, pose: "seat", wrap, fistOpen: open }, T0); return { svg: dark("#3a2d5c", r.svg), view: around(r.anchors.handR, 300) }; };
const beast = (extra) => ({ svg: dark("#241438", KB.krampus({ x: 540, y: 1850, k: 6.4, pose: "stoop", view: "3q", steam: 0, ...extra }, T0).svg), view: [90, 380, 900, 1600] });
const FRAMES = [
  // 1 K.windowLane ph 0 + slots
  { api: 1, label: "windowLane through, ph 1 (grey)", mk: () => ({ svg: set(K.windowLane(K.CAM.windowLane, T0, { view: "through" })) }) },
  { api: 1, label: "through, ph 0 + slots", mk: () => { const r = K.windowLane(K.CAM.windowLane, T0, { view: "through", ph: 0 }); return { svg: set(r), over: mark(r, LANE) }; } },
  { api: 1, label: "pane, ph 0 + slots (wipe 1)", mk: () => { const r = K.windowLane(K.CAM.windowLane, T0, { view: "pane", ph: 0, wipe: 1 }); return { svg: set(r), over: mark(r, LANE) }; } },
  // 2 K.yourDoor peep ph 0 + slots
  { api: 2, label: "yourDoor peep, ph 1 (grey)", mk: () => ({ svg: set(K.yourDoor(K.CAM.yourDoor, T0, { view: "peep" })) }) },
  { api: 2, label: "peep, ph 0 + slots", mk: () => { const r = K.yourDoor(K.CAM.yourDoor, T0, { view: "peep", ph: 0 }); return { svg: set(r), over: mark(r, ["nikolaus", "costumeA", "costumeB", "krampus3", "chainAFist", "chainACollar", "chainBFist", "chainBCollar"]) }; } },
  // 3 K.stube door 0..1
  ...[0, 0.5, 1].map((d) => ({ api: 3, label: `stube door ${d}`, mk: () => ({ svg: set(K.stube(K.CAM.stube, T0, { door: d })) }) })),
  // 4 K.hall crack 0..1
  ...[0, 0.5, 1].map((c) => ({ api: 4, label: `hall crack ${c}`, mk: () => { const r = K.hall(K.CAM.hall, T0, { crack: c, kr: 0, ph: 0 }); return { svg: set(r), over: mark(r, ["resiLeafEdge"]) }; } })),
  // 5 K.hall finiHandle 0..1 (zoom 3 on his door)
  ...[0, 0.5, 1].map((h) => ({ api: 5, label: `hall finiHandle ${h} (zoom 3)`, mk: () => { const cam = { x: 800, y: 900, z: 3 }, r = K.hall(cam, T0, { finiHandle: h, kr: 0, ph: 0 }); return { svg: set(r), over: mark(r, ["finiHandle"]) }; } })),
  // 6 KB.krampus rimCol
  { api: 6, label: "KB light hall (amber)", mk: () => beast({ light: "hall" }) },
  { api: 6, label: "rimCol #ff4a5a (ember)", mk: () => beast({ light: "hall", rimCol: "#ff4a5a" }) },
  { api: 6, label: "light snow + rimCol ember", mk: () => beast({ light: "snow", rimCol: K.mood(1).rim }) },
  // 7 KP walk
  ...[0, 0.25, 0.5].map((p) => ({ api: 7, label: `walk phase ${p} (papa, resi, nik, resi back 1)`, mk: () => ({ svg: walkRow(p) }) })),
  // 8 KP.resi fistOpen
  ...[0, 0.4, 0.6, 1].map((o) => ({ api: 8, label: `yank fistOpen ${o}`, mk: () => yank(o) })),
  // 9 KP.resi wrap continuous
  ...[0, 0.5, 1, 1.5, 2].map((w) => ({ api: 9, label: `seat wrap ${w}`, mk: () => seat(w) })),
  // 10 KP.cuffSvg wipe (in the KS pane hook)
  ...[0.25, 0.5, 1].map((w) => ({ api: 10, label: `pane cuff wipe ${w}`, mk: () => ({ svg: set(K.windowLane(K.CAM.windowLane, T0, { view: "pane", ph: 0, wipe: w })) }) })),
  // 11 K.frontStep layers
  { api: 11, label: "frontStep wide, svg (unchanged)", mk: () => ({ svg: set(K.frontStep(K.CAM.frontStep, T0, { view: "wide", ph: 0 })) }) },
  { api: 11, label: "back + door + figure + front (x 700)", mk: () => { const r = K.frontStep(K.CAM.frontStep, T0, { view: "wide", ph: 0 }), L = r.layers; return { svg: L.back + L.door + K.phPerson(700, 1262, 300, {}) + L.front + K.vignette(0.3) }; } },
  { api: 11, label: "figure on the 2nd step (nosing over feet)", mk: () => { const r = K.frontStep(K.CAM.frontStep, T0, { view: "wide", ph: 0 }), L = r.layers; return { svg: L.back + L.door + K.phPerson(798, 1300, 300, {}) + L.front + K.vignette(0.3) }; } },
];
export const TIMELINE = FRAMES.map((f, i) => ({ id: `api${f.api}-${i}`, at: i, end: i + 1 }));
export function draw(t) {   // the check board: one frame per second (people only matter for armcheck / headcheck)
  const i = Math.min(FRAMES.length - 1, Math.max(0, Math.floor(t)));
  K.resetIds(); KP.resetIds(); KB.resetIds && KB.resetIds();
  const m = FRAMES[i].mk(); return K.defs() + m.svg;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) {
  const out = process.argv[2] || "/mnt/project-files/videos/folklore-legend/krampus/design/missing-apis-v1.jpg";
  mkdirSync(dirname(out), { recursive: true });
  const require = createRequire(new URL("../../../../package.json", import.meta.url));
  const { chromium } = require("playwright");
  const CW = 270, CH = 480, GAP = 10, LAB = 40, COLS = 7, rows = Math.ceil(FRAMES.length / COLS), w = GAP + COLS * (CW + GAP), h = GAP + rows * (CH + GAP + LAB);
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  K.resetIds(); KP.resetIds(); KB.resetIds && KB.resetIds();
  let body = `<rect width="${w}" height="${h}" fill="#ece4f2"/>`;
  FRAMES.forEach((f, i) => {
    const m = f.mk(), x = GAP + (i % COLS) * (CW + GAP), y = GAP + Math.floor(i / COLS) * (CH + GAP + LAB), vb = m.view || FULL;
    body += `<svg x="${x}" y="${y}" width="${CW}" height="${CH}" viewBox="${vb.join(" ")}" overflow="hidden"><rect width="1080" height="1920" fill="#000"/>${m.svg}${m.over || ""}</svg>`;
    body += `<text x="${x}" y="${y + CH + 16}" font-family="DejaVu Sans, sans-serif" font-size="12" font-weight="700" fill="#2a2238">API ${f.api}</text><text x="${x}" y="${y + CH + 32}" font-family="DejaVu Sans, sans-serif" font-size="11" fill="#4a3f5a">${esc(f.label)}</text>`;
  });
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.setContent(`<body style="margin:0;background:#15101f"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${K.defs()}${body}</svg></body>`);
  const png = out.replace(/\.jpg$/, ".png"); writeFileSync(png, await page.screenshot({ clip: { x: 0, y: 0, width: w, height: h } })); await browser.close();
  execFileSync("convert", [png, "-quality", "88", out]); execFileSync("rm", [png]);
  console.log(`${out}  ${w}x${h}  ${FRAMES.length} cells`);
}

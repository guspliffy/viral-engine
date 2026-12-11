// El Silbon: WORLD BLOCKOUT PROOF (builder K4, 11 Dec 2026). A plain grey-box drawing of the plan seen through every named view of legend-silbon-world.mjs, so the set builders and Fable
// can see the layout works: walls, the back-wall gap (bays + rafters, pale = sky), door, table + candle, hammock curves + cloth, posts, the bone row (a dot every 4 cm), tin plate, last bone,
// the stick figure of El Silbon (12 hh) in his gap pose, a 5 hh child and a 6.5 hh elder in the hammocks; S1: corredor posts, chinchorro, girl, him folded / risen, fence, corral, moon disc.
// Red dots = the ANCHORS the view's table row names; amber quads = the moon line on the floor; no colours of the final look (flat greys).
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-silbon-world-proof.mjs [--out <sheet.jpg>] [--tile 288]     one sheet, one tile per view (long edge <= 1600), default out =
//                                                       /mnt/project-files/videos/folklore-legend/silbon/sheets/world-blockout.jpg (network mount: re-read it ~10 s after writing)
//   import * as P from ".../legend-silbon-world-proof.mjs":  P.VIEW_LIST (the views drawn), P.scene(viewObject, name) -> the inner SVG of one 1080 x 1920 frame (no <svg> wrapper),
//   P.sheetSvg(tile = 288) -> the whole sheet as one SVG string; as a board: W H FPS DUR TIMELINE draw(t) (1 s per view, full size).
// Deterministic; reads only legend-silbon-world.mjs.
import * as SW from "./legend-silbon-world.mjs";
const { PLAN, ANCHORS } = SW;
export const W = 1080, H = 1920, FPS = 30, HEAD = "";
export const VIEW_LIST = ["P-YARD", "P-GIRL", "P-LOW", "P-RUN", "H-DOOR", "H-CRACK", "C-CRACK", "H-TABLE", "H-HAMS", "H-WIDE", "H-ROW", "H-PLATE", "H-LAST", "H-GRAN", "H-FACE"];
export const DUR = VIEW_LIST.length;
export const TIMELINE = VIEW_LIST.map((id, i) => ({ id, at: i, end: i + 1 }));
const f1 = (n) => (Math.round(n * 10) / 10).toString();
const NEAR = 14;

// anchors drawn per view (the table row names)
const SHOW = {
  "P-YARD": ["girlSeat", "himHead1"], "P-GIRL": ["girlFace", "doorTop", "doorBase"], "P-LOW": ["himHead4"], "P-RUN": ["girlSeat", "doorTop", "doorBase"], "H-DOOR": ["aji", "bar", "crackMid"],
  "H-CRACK": ["crackTop", "crackBot", "aji", "bar"], "C-CRACK": ["figFeet", "figTop", "eaveEdge"], "H-TABLE": ["flame", "tablePlate", "saint", "plate"], "H-HAMS": ["granFace", "girlFace2", "bayC", "tableTop"],
  "H-WIDE": ["granFace", "girlFace2", "bayL", "bayR"], "H-ROW": ["row1W", "row1E", "row3W", "row3E", "sack", "bayC"], "H-PLATE": ["plate", "lastBone", "row3E"], "H-LAST": ["granFace", "granShoulder", "bayC"],
  "H-GRAN": ["granFace", "granShoulder"], "H-FACE": ["girlFace2", "lastBone", "plate"],
};

export function scene(v, name = v.name) {
  const cam = SW.camera(v), P = [], dots = [];
  const mid = (pts) => { const n = pts.length; return pts.reduce((s, p) => s + cam.depth(p), 0) / n; };
  const poly = (pts, fill, op = 0.5, stroke = "#3a3f4a", sw = 1.5, order = null) => P.push({ k: "p", pts, fill, op, stroke, sw, z: order ?? mid(pts) });
  const line = (a, b, stroke = "#222", sw = 3, order = null) => P.push({ k: "l", a, b, stroke, sw, z: order ?? (cam.depth(a) + cam.depth(b)) / 2 });
  const path = (pts, stroke, sw, order = null) => { for (let i = 0; i + 1 < pts.length; i++) line(pts[i], pts[i + 1], stroke, sw, order ?? mid(pts)); };
  const ball = (p, r, fill, op = 1, order = null) => P.push({ k: "c", p, r, fill, op, z: order ?? cam.depth(p) });
  const ring = (c, r, n = 14) => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos(i / n * 6.2832), c[1] + r * Math.sin(i / n * 6.2832), c[2]]);
  const Hh = PLAN.HOUSE, B = PLAN.BACKWALL, R = PLAN.ROOF, topAt = (y) => Hh.topBack + (Hh.topFront - Hh.topBack) * Math.min(1, Math.max(0, (y - B.yIn) / (Hh.yFront - B.yIn)));
  const G = 1e9;   // far-first order: the ground planes are drawn before everything
  // ground + floor
  poly([[-2500, -700, 0], [2500, -700, 0], [2500, 5200, 0], [-2500, 5200, 0]], "#8c9096", 1, "none", 0, G);
  poly([[Hh.x0, B.yIn, 0], [Hh.x1, B.yIn, 0], [Hh.x1, 0, 0], [Hh.x0, 0, 0]], "#b7a58c", 1, "#555", 1.5, G - 1);
  for (let x = -1500; x <= 1500; x += 100) line([x, -700, 0], [x, 1400, 0], "#7d8187", 1, G - 2);
  for (let y = -700; y <= 1400; y += 100) line([-1500, y, 0], [1500, y, 0], "#7d8187", 1, G - 2);
  poly([[Hh.x0 - 18, 18, 0], [Hh.x1 + 18, 18, 0], [Hh.x1 + 18, 240, 0], [Hh.x0 - 18, 240, 0]], "#a3927a", 0.9, "#555", 1, G - 3);   // corredor floor
  // moon line on the floor (amber)
  const ml = SW.moonLine(v, { level: 0.45 });
  for (const b of ml.bays) poly(b.quad.map((p) => [p[0], p[1], 0.3]), b.entry ? "#ffd070" : "#e9c070", 0.8, "#b8862a", 1, G - 4);
  // walls: back (inner face) with the gap, sides, front with the door
  poly([[Hh.x0, B.yIn, 0], [Hh.x1, B.yIn, 0], [Hh.x1, B.yIn, B.top], [Hh.x0, B.yIn, B.top]], "#b9bcc2", 0.55);
  for (let i = 0; i + 1 < PLAN.RAFTERS.length; i++) { const a = PLAN.RAFTERS[i], b = PLAN.RAFTERS[i + 1]; const e = a === PLAN.ENTRY.x0 && b === PLAN.ENTRY.x1;
    poly([[a, B.yIn, B.top], [b, B.yIn, B.top], [b, B.yIn, B.gapTop], [a, B.yIn, B.gapTop]], e ? "#e8f2ff" : "#cfdaea", e ? 0.95 : 0.7, "#6b7a90", 1); }
  for (const x of PLAN.RAFTERS) line([x, B.yIn, B.top], [x, B.yIn, B.gapTop], "#5a4a3a", 4);
  line([PLAN.ENTRY.brokenRafter, B.yIn, B.gapTop], [PLAN.ENTRY.brokenRafter + 22, B.yIn + 10, B.gapTop - 40], "#8a3a2a", 4);   // the broken, hanging rafter
  for (const sx of [Hh.x0, Hh.x1]) poly([[sx, B.yIn, 0], [sx, Hh.yFront, 0], [sx, Hh.yFront, topAt(0)], [sx, B.yIn, B.top]], "#aeb1b8", 0.4);
  const D = PLAN.DOOR;
  poly([[Hh.x0, 0, 0], [D.x0, 0, 0], [D.x0, 0, D.h], [Hh.x0, 0, D.h], [Hh.x0, 0, Hh.topFront]], "#b0b3ba", 0.5);
  poly([[D.x1, 0, 0], [Hh.x1, 0, 0], [Hh.x1, 0, Hh.topFront], [D.x1, 0, Hh.topFront]], "#b0b3ba", 0.5);
  poly([[D.x0, 0, D.h], [D.x1, 0, D.h], [D.x1, 0, Hh.topFront], [D.x0, 0, Hh.topFront]], "#b0b3ba", 0.5);
  poly([[D.x0, 0.5, 0], [D.x1, 0.5, 0], [D.x1, 0.5, D.h], [D.x0, 0.5, D.h]], "#8a6a4a", 0.7, "#3a2a1a", 2);
  line([-65, 0, D.barH], [65, 0, D.barH], "#2a1a0a", 6);                      // the bar across
  ball(PLAN.AJI, 6, "#d02a2a"); line([PLAN.CRACK.x, 0.6, PLAN.CRACK.h0], [PLAN.CRACK.x, 0.6, PLAN.CRACK.h1], "#fff7c0", 4);   // aji, the crack
  // thatch: back + front slopes as outlines with a few rafter lines
  const ry = R.ridgeY, rt = R.ridgeTop - R.thick;
  for (let x = Hh.x0 - 40; x <= Hh.x1 + 40; x += 70) { line([x, B.yIn, SW.thatchUnder(x, B.yIn)], [x, ry, rt], "#8a7a5a", 2); line([x, ry, rt], [x, R.frontEave.y, R.frontEave.top - R.thick], "#8a7a5a", 2); }
  line([Hh.x0 - 40, ry, rt], [Hh.x1 + 40, ry, rt], "#6a5a3a", 4);
  poly([[Hh.x0 - 40, B.yIn, SW.thatchUnder(0, B.yIn)], [Hh.x1 + 40, B.yIn, SW.thatchUnder(0, B.yIn)], [Hh.x1 + 40, ry, rt], [Hh.x0 - 40, ry, rt]], "#c9b88a", 0.18, "#8a7a5a", 1);
  poly([[Hh.x0 - 40, ry, rt], [Hh.x1 + 40, ry, rt], [Hh.x1 + 40, R.frontEave.y, R.frontEave.top - R.thick], [Hh.x0 - 40, R.frontEave.y, R.frontEave.top - R.thick]], "#c9b88a", 0.18, "#8a7a5a", 1);
  for (const [px, py] of PLAN.CORREDOR.posts) line([px, py, 0], [px, py, PLAN.CORREDOR.postTop], "#6a5a46", 6);
  // S1 props: chinchorro, rack, bench, fence, corral
  const ch = PLAN.PORCH.chinchorro; const chp = []; for (let i = 0; i <= 20; i++) { const u = i / 20, x = -130 + 260 * u; chp.push([x, 225, 55 + 110 * Math.pow(Math.abs(2 * u - 1), 3)]); }
  path(chp, "#c07a3a", 5); line([-130, 225, 165], [-130, 225, 100], "#c07a3a", 2); ball(ch.low, 6, "#c07a3a");
  poly([[PLAN.PORCH.bench.x0, 12, 40], [PLAN.PORCH.bench.x1, 12, 40], [PLAN.PORCH.bench.x1, 36, 40], [PLAN.PORCH.bench.x0, 36, 40]], "#9a8a6a", 0.8);
  line([-300, 60, 0], [-300, 60, 90], "#6a5a46", 5);
  for (let x = -1500; x <= 1500; x += 150) line([x, PLAN.YARD.fenceY, 0], [x, PLAN.YARD.fenceY, 130], "#6a5a46", 3);
  const co = PLAN.YARD.corral; poly([[co.x0, co.y0, 0], [co.x1, co.y0, 0], [co.x1, co.y1, 0], [co.x0, co.y1, 0]], "#9a8a6a", 0.25, "#5a4a36", 3, G - 5);
  // S2 props: table, candle, plate, hammocks, posts, row
  const T = PLAN.TABLE, tb = (h) => [[T.x0, T.y0, h], [T.x1, T.y0, h], [T.x1, T.y1, h], [T.x0, T.y1, h]];
  poly(tb(T.h), "#9c7a52", 0.9, "#4a3a22", 1.5); for (const [x, y] of [[T.x0, T.y1], [T.x1, T.y1], [T.x0, T.y0 + 4], [T.x1, T.y0 + 4]]) line([x, y, 0], [x, y, T.h], "#4a3a22", 4);
  line([PLAN.CANDLE[0], PLAN.CANDLE[1], PLAN.CANDLE[2]], [PLAN.CANDLE[0], PLAN.CANDLE[1], PLAN.CANDLE[2] + 8], "#f4ecd8", 6); ball(PLAN.FLAME, 4, "#ffb020");
  poly(ring([PLAN.CANDLE[0], PLAN.CANDLE[1], T.h + 0.5], 11), "#e8e8ee", 1, "#34508a", 1.5);
  for (const which of ["gran", "girl"]) {
    const pts = SW.hammockPts(which, 24), Hm = PLAN.HAMMOCKS[which];
    poly([...pts.map((p) => [p[0], p[1] - 40, p[2]]), ...pts.slice().reverse().map((p) => [p[0], p[1] + 40, p[2]])], which === "gran" ? "#5a6aa8" : "#d8784a", 0.35, "#333", 1);
    path(pts, which === "gran" ? "#2a3a78" : "#a85a2a", 4);
    // the sleeper along the cloth: head at the inner end, body away from it
    const hx = Hm.head[0], hy = Hm.head[1], body = []; for (let i = 0; i <= 8; i++) { const x = hx + Hm.dir * Hm.len * i / 8; body.push([x, hy, SW.hammockH(which, x) + 12]); }
    path(body, "#e0d0b8", 9); ball(body[0], 11, "#e8d6bc");
  }
  // FABLE-CHECK 8: no posts; the inner ends hang on 2 cm ropes from the tie beam (h 180, E-W between the side walls)
  const TB = PLAN.TIEBEAM; line([TB.x0, TB.y, TB.h], [TB.x1, TB.y, TB.h], "#6a5a46", 5);
  for (const [a, b] of PLAN.HAMMOCKS.ropes) line(a, b, "#c8b48a", 2);
  // FABLE-CHECK 6: ONE rank, a bone every 4 cm at right angles to the wall (along y), east end by the plate, running west
  for (let x = PLAN.ROW.eastX; x >= PLAN.ROW.eastX - 100; x -= PLAN.ROW.spacing) line([x, PLAN.ROW.y - 12, PLAN.ROW.h], [x, PLAN.ROW.y + 12, PLAN.ROW.h], "#f4ecd8", 2.5);
  poly(ring([PLAN.PLATE[0], PLAN.PLATE[1], 1], 11), "#e8e8ee", 1, "#34508a", 1.5); line([PLAN.LASTBONE[0] - 6, PLAN.LASTBONE[1], 2], [PLAN.LASTBONE[0] + 6, PLAN.LASTBONE[1], 2], "#f4ecd8", 4);
  ball([PLAN.SACK[0], PLAN.SACK[1], 12], 12, "#7a5a3a");
  poly([[PLAN.TINAJA[0] - 22, PLAN.TINAJA[1], 0], [PLAN.TINAJA[0] + 22, PLAN.TINAJA[1], 0], [PLAN.TINAJA[0] + 22, PLAN.TINAJA[1], 60], [PLAN.TINAJA[0] - 22, PLAN.TINAJA[1], 60]], "#a0623a", 0.7);
  poly([[300, -420, 120], [300, -380, 120], [300, -380, 175], [300, -420, 175]], "#d0c0a0", 0.8, "#6a5a3a", 1);   // saint print, E wall
  // El Silbon in the entry bay (12 hh) + him at S1 marks
  const GP = PLAN.GAPPOSE, hs = "#c0392b";
  path([GP.feet, GP.hip, GP.shoulder], hs, 8); line(GP.shoulder, GP.head, hs, 7); ball(GP.head, 13, hs); line([GP.head[0] - 34, GP.head[1] - 6, GP.head[2] + 8], [GP.head[0] + 34, GP.head[1] - 6, GP.head[2] + 8], hs, 4);
  path([GP.shoulder, [GP.shoulder[0], GP.shoulder[1] + 10, 95], GP.hand], hs, 5);
  const hm = ANCHORS.himHead1; path([[hm[0], hm[1], 0], [hm[0], hm[1], 120], [hm[0], hm[1], hm[2]]], hs, 7); ball(hm, 13, hs);
  const hr = ANCHORS.himHead4; path([[hr[0], hr[1], 0], [hr[0], hr[1], hr[2]]], hs, 7); ball(hr, 13, hs); line([hr[0] - 34, hr[1], hr[2] + 8], [hr[0] + 34, hr[1], hr[2] + 8], hs, 4);
  // the girl in her chinchorro (S1)
  const gf = ANCHORS.girlFace; path([[gf[0], gf[1], 62], [gf[0], gf[1], gf[2] - 14]], "#e0d0b8", 14); ball(gf, 11, "#e8d6bc");
  // painter's order: far first
  P.sort((a, b) => b.z - a.z);
  const out = [];
  for (const p of P) {
    if (p.k === "p") { const q = cam.poly(p.pts, NEAR); if (q.length < 3) continue; out.push(`<polygon points="${q.map((a) => f1(a[0]) + "," + f1(a[1])).join(" ")}" fill="${p.fill}" fill-opacity="${p.op}" stroke="${p.stroke}" stroke-width="${p.sw}" stroke-linejoin="round"/>`); }
    else if (p.k === "l") { const da = cam.depth(p.a) - NEAR, db = cam.depth(p.b) - NEAR; if (da < 0 && db < 0) continue; let a = p.a, b = p.b;
      if (da < 0) { const t = da / (da - db); a = a.map((c, i) => c + (b[i] - c) * t); } else if (db < 0) { const t = db / (db - da); b = b.map((c, i) => c + (a[i] - c) * t); }
      const qa = cam.project(a), qb = cam.project(b); out.push(`<line x1="${f1(qa.x)}" y1="${f1(qa.y)}" x2="${f1(qb.x)}" y2="${f1(qb.y)}" stroke="${p.stroke}" stroke-width="${p.sw}" stroke-linecap="round"/>`); }
    else { if (cam.depth(p.p) < NEAR) continue; const q = cam.project(p.p); out.push(`<circle cx="${f1(q.x)}" cy="${f1(q.y)}" r="${f1(Math.max(2, p.r * q.s))}" fill="${p.fill}" fill-opacity="${p.op}"/>`); }
  }
  // moon + anchor dots (always on top)
  const m = SW.moonAt(cam); if (m.visible) out.push(`<circle cx="${f1(m.x)}" cy="${f1(m.y)}" r="${f1(m.R)}" fill="#fff4d8" fill-opacity=".85" stroke="#c8b070" stroke-width="3"/>`);
  for (const a of SHOW[name] || []) { if (cam.depth(ANCHORS[a]) < NEAR) continue; const q = cam.project(ANCHORS[a]); out.push(`<circle cx="${f1(q.x)}" cy="${f1(q.y)}" r="9" fill="#ff2a2a" stroke="#fff" stroke-width="2.5"/><text x="${f1(q.x + 13)}" y="${f1(q.y + 6)}" font-family="sans-serif" font-size="26" fill="#a00" stroke="#fff" stroke-width="4" paint-order="stroke">${a}</text>`); }
  return `<rect width="${W}" height="${H}" fill="#2a3452"/>` + out.join("");
}

export const draw = (t) => { const name = VIEW_LIST[Math.min(VIEW_LIST.length - 1, Math.max(0, Math.floor(t)))]; return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><clipPath id="c"><rect width="${W}" height="${H}"/></clipPath><g clip-path="url(#c)">${scene(SW.view(name), name)}</g></svg>`; };

export function sheetSvg(tile = 288, cols = 5) {
  const th = Math.round(tile * 1920 / 1080), lab = 18, rows = Math.ceil(VIEW_LIST.length / cols), w = cols * tile, h = rows * (th + lab);
  const tiles = VIEW_LIST.map((name, i) => { const v = SW.view(name), x = (i % cols) * tile, y = Math.floor(i / cols) * (th + lab);
    return `<g transform="translate(${x},${y})"><svg x="0" y="${lab}" width="${tile}" height="${th}" viewBox="0 0 ${W} ${H}" overflow="hidden"><clipPath id="c${i}"><rect width="${W}" height="${H}"/></clipPath><g clip-path="url(#c${i})">${scene(v, name)}</g></svg>` +
      `<text x="3" y="13" font-family="sans-serif" font-size="12" fill="#fff">${name}  F ${v.F}  C ${v.C.join(",")}  ${v.yaw}/${v.pitch}</text></g>`; });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#111"/>${tiles.join("")}</svg>`;
}

// ---- CLI: write the sheet
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { execFileSync } from "node:child_process";
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2), arg = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d);
  const out = arg("--out", "/mnt/project-files/videos/folklore-legend/silbon/sheets/world-blockout.jpg"), tile = +arg("--tile", 288);
  const svg = sheetSvg(tile), m = svg.match(/width="(\d+)" height="(\d+)"/), w = +m[1], h = +m[2];
  const tmp = process.env.TMPDIR || "/tmp", svgP = `${tmp}/silbon-blockout.svg`, pngP = `${tmp}/silbon-blockout.png`;
  writeFileSync(svgP, svg);
  const { chromium } = createRequire(import.meta.url)("playwright");
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: w, height: h } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: pngP, clip: { x: 0, y: 0, width: w, height: h } }); await br.close();
  mkdirSync(dirname(out), { recursive: true }); execFileSync("convert", [pngP, "-quality", "88", out]);
  console.log(`sheet ${w}x${h} -> ${out}`);
}

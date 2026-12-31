// El Silbon: S2 ROOM PROOF (builder K6, 11 Dec 2026). Draws every S2 view of legend-silbon-room.mjs at the warm state (candle 1, threat .4) and the blue state (candle 0, threat 1), with grey stand-ins so scale reads
// (two hammock curves, a 6.5 hh elder and a 5 hh child in them, the 12 hh figure in the gap pose with the wall top layered in front of his chest), and logs the luminance of each frame against DESIGN-SETS 2.
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-silbon-room-proof.mjs [--out <sheet.jpg>] [--tile 216] [--views H-HAMS,H-ROW] [--big <dir>]   one sheet (6 columns, warm views then blue views, long edge <= 1600), default out
//        /mnt/project-files/videos/folklore-legend/silbon/sheets/set-room.jpg (network mount: re-read it ~10 s after writing). --big <dir> also writes one 540 px PNG per tile (to look at details).
//   Luminance (mean of the sRGB luma, % of white) per tile is printed with the DESIGN-SETS 2 band: ROOM 30-36 (H-DOOR .. warm), CRACK 26-32, BLUE 22-28.
//   import * as P from ".../legend-silbon-room-proof.mjs":  P.VIEWS_S2, P.STATES, P.frame(viewName, state, { standins }) -> one 1080 x 1920 <svg> string.
// Deterministic; reads legend-silbon-room.mjs, legend-silbon-world.mjs, legend-silbon-look.mjs.
import * as LK from "./legend-silbon-look.mjs";
import * as SW from "./legend-silbon-world.mjs";
import * as RM from "./legend-silbon-room.mjs";
const { W, H } = LK;
export const VIEWS_S2 = ["H-DOOR", "H-CRACK", "C-CRACK", "H-TABLE", "H-HAMS", "H-WIDE", "H-ROW", "H-PLATE", "H-LAST", "H-GRAN", "H-FACE"];
// per view the state's room options: warm = candle 1 / threat .4 (the door views at their shot threat .6 / .95 are in lumaBands), blue = candle 0 / threat 1 (the bone row lit by the moon)
export const STATES = { warm: { threat: 0.4, candle: 1, moon: 0.45, gapDark: 1, sag: 0, dust: 0, crack: 0.35 }, blue: { threat: 1, candle: 0, moon: 1, gapDark: 0, sag: 25, dust: 0, crack: 0.2 } };
const BAND = { warm: [30, 36], crack: [26, 32], blue: [22, 28] };
const bandOf = (view, state) => (state === "blue" ? BAND.blue : view === "H-CRACK" || view === "C-CRACK" ? BAND.crack : BAND.warm);

function standins(v, state) {
  const cam = SW.camera(v), PN = SW.PLAN, g = "#8a909c", gd = "#4a505c";
  const pr = (p) => cam.project(p), ok = (p) => cam.depth(p) > 14;
  const cap = (a, b, w, fill = g) => { if (!ok(a) || !ok(b)) return ""; const p = pr(a), q = pr(b); return `<path d="M${p.x.toFixed(1)},${p.y.toFixed(1)}L${q.x.toFixed(1)},${q.y.toFixed(1)}" stroke="${fill}" stroke-width="${(w * (p.s + q.s) / 2).toFixed(1)}" stroke-linecap="round" opacity=".92"/>`; };
  const ball = (c, r, fill = g) => { if (!ok(c)) return ""; const p = pr(c); return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(r * p.s).toFixed(1)}" fill="${fill}" stroke="${gd}" stroke-width="2"/>`; };
  let s = "";
  for (const [which, hh] of [["gran", 6.5], ["girl", 5]]) {   // hammock curves + the sleeper along them
    const pts = SW.hammockPts(which, 24), Hm = PN.HAMMOCKS[which];
    for (let i = 0; i + 1 < pts.length; i++) s += cap(pts[i], pts[i + 1], 3, "#6a5a4a");
    const len = hh * 25.5, hx = Hm.head[0], hy = Hm.head[1], dir = Hm.dir, z = (x) => SW.hammockH(which, x) + 12;
    const bodyPts = Array.from({ length: 8 }, (_, i) => { const x = hx + dir * (i / 7) * len * 0.82; return [x, hy, z(x)]; });
    for (let i = 0; i + 1 < bodyPts.length; i++) s += cap(bodyPts[i], bodyPts[i + 1], 22 * (hh / 6.5) ** 0.5);
    s += ball([hx - dir * 2, hy, z(hx) + 4], 9 * (hh / 6.5) ** 0.5);
  }
  if (state === "blue" || true) {   // the 12 hh figure in the gap pose: legs, trunk, head, long arm down to the row
    const G = PN.GAPPOSE, sh = G.shoulder;
    s += cap(G.feet, G.hip, 14) + cap(G.hip, [G.shoulder[0], G.shoulder[1] - 5, G.shoulder[2] - 5], 34) + ball([G.head[0], G.head[1] - 6, G.head[2] + 8], 14);
    s += cap([sh[0], sh[1] + 6, sh[2]], [sh[0] + 4, -430, 110], 9, g) + cap([sh[0] + 4, -430, 110], [G.hand[0] + 6, -410, 8], 7, g) + ball([G.hand[0] + 6, -408, 6], 6);
  }
  return s;
}
export function frame(view, state = "warm", o = {}) {
  const base = STATES[state], t = o.t ?? 0, opts = { ...base, ...(o.room || {}) };
  LK.resetIds(); LK.mood(opts.threat);
  const S = RM.room(view, t, opts), v = SW.view(view), people = o.standins === false || view === "C-CRACK" ? "" : standins(v, state);
  const wt = view === "C-CRACK" ? "" : S.wallTop.svg + S.wallTop.fringe;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${o.w ?? W}" height="${o.h ?? H}">${LK.defs()}<rect width="${W}" height="${H}" fill="${LK.M.sky0}"/>${S.back}${people}${wt}${S.mid}${S.front}${S.light}${LK.grade()}${LK.vignette()}${LK.grain(7)}</svg>`;
}

// ---- CLI
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { execFileSync } from "node:child_process";
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2), arg = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d);
  const out = arg("--out", "/mnt/project-files/videos/folklore-legend/silbon/sheets/set-room.jpg"), tile = +arg("--tile", 216), big = arg("--big", ""), views = (arg("--views", "") || VIEWS_S2.join(",")).split(",");
  const tmp = process.env.TMPDIR || "/tmp", cols = 6, th = Math.round(tile * 1920 / 1080), lab = 14;
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch();
  const jobs = []; for (const st of ["warm", "blue"]) for (const v of views) jobs.push([v, st]);
  const pg = await br.newPage({ viewport: { width: tile, height: th } }), tiles = [];
  console.log("view      state  luma%  band    verdict");
  for (const [i, [v, st]] of jobs.entries()) {
    const svg = frame(v, st, { w: tile, h: th }), png = `${tmp}/silbon-room-${v}-${st}.png`;
    await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: png, clip: { x: 0, y: 0, width: tile, height: th } });
    const luma = +execFileSync("convert", [png, "-colorspace", "Gray", "-format", "%[fx:mean*100]", "info:"]).toString(), [lo, hi] = bandOf(v, st);
    console.log(`${v.padEnd(9)} ${st.padEnd(5)} ${luma.toFixed(1).padStart(6)}  ${lo}-${hi}   ${luma < lo ? "LOW" : luma > hi ? "HIGH" : "ok"}`);
    tiles.push({ v, st, png, i });
    if (big) { mkdirSync(big, { recursive: true }); const p2 = await br.newPage({ viewport: { width: 540, height: 960 } }); await p2.setContent(`<html><body style="margin:0">${frame(v, st, { w: 540, h: 960 })}</body></html>`); await p2.screenshot({ path: `${big}/${v}-${st}.png` }); await p2.close(); }
  }
  const rows = Math.ceil(jobs.length / cols), w = cols * tile, h = rows * (th + lab);
  const imgs = tiles.map(({ v, st, png, i }) => `<image x="${(i % cols) * tile}" y="${Math.floor(i / cols) * (th + lab) + lab}" width="${tile}" height="${th}" href="file://${png}"/><text x="${(i % cols) * tile + 3}" y="${Math.floor(i / cols) * (th + lab) + 11}" font-family="sans-serif" font-size="11" fill="#fff">${v} ${st}</text>`).join("");
  const sheet = `<html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#111"/>${imgs}</svg></body></html>`;
  const hp = `${tmp}/silbon-room-sheet.html`; writeFileSync(hp, sheet);
  const pg2 = await br.newPage({ viewport: { width: w, height: h } }); await pg2.goto("file://" + hp); await pg2.screenshot({ path: `${tmp}/silbon-room-sheet.png`, clip: { x: 0, y: 0, width: w, height: h } }); await br.close();
  mkdirSync(dirname(out), { recursive: true }); execFileSync("convert", [`${tmp}/silbon-room-sheet.png`, "-quality", "88", out]);
  console.log(`sheet ${w}x${h} -> ${out}`);
}

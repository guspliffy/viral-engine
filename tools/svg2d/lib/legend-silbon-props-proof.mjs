// El Silbon: PROPS PROOF (builder K7, 11 Dec 2026). Every prop and state of legend-silbon-props.mjs at phone size, and the bone row at n = 1, 3, 30, 101, 205, 206 in H-ROW, H-PLATE and H-WIDE.
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-silbon-props-proof.mjs [--out <props.jpg>] [--out-row <row.jpg>] [--mood 0.4]
//        defaults: /mnt/project-files/videos/folklore-legend/silbon/sheets/props.jpg and .../props-row.jpg (network mount: write, re-read ~10 s later). Long edge <= 1200.
//   import: PAGES (the board's frames, 1080 x 1920 each: cells at the sizes a shot uses), sheetSvg(mood), rowSvg(mood), W H FPS DUR draw(t) (a board: 1 s per page).
// Deterministic.
import * as LK from "./legend-silbon-look.mjs";
import * as SW from "./legend-silbon-world.mjs";
import * as SP from "./legend-silbon-props.mjs";
export const W = 1080, H = 1920, FPS = 30, HEAD = "";
const f2 = (v) => Math.round(v * 100) / 100;

// cells: [label, kind, k px/cm, state object, t, origin offset in cell (fraction of cell w, h)]
const CELLS = [
  ["aji onNail 25 pods (k 3)", "aji", 3, { state: "onNail" }, 0, [0.5, 0.06]],
  ["aji hung swing 14 deg", "aji", 3, { state: "hung", swing: (t) => 14 * Math.sin(t * 5) }, 0.62, [0.5, 0.06]],
  ["aji held (grip dot)", "aji", 3, { state: "held" }, 0, [0.5, 0.06], "aji"],
  ["slap u .3 (9 pods)", "aji", 7, { state: "slap", u: 0.3 }, 0, [0.2, 0.1]],
  ["slap u .55", "aji", 7, { state: "slap", u: 0.55 }, 0, [0.2, 0.1]],
  ["slap u .9", "aji", 7, { state: "slap", u: 0.9 }, 0, [0.2, 0.1]],
  ["plate table k 8", "plate", 8, { state: "table" }, 0, [0.5, 0.62]],
  ["plate floor, rimS dot", "plate", 8, { state: "floor" }, 0, [0.5, 0.62], "plate"],
  ["plate top view pitch .9", "plate", 8, { state: "held", pitch: 0.9, tilt: 4 }, 0, [0.5, 0.78]],
  ["plate ring 1 (t .01 / .03)", "plate", 8, { state: "table", ring: 1 }, 0.01, [0.5, 0.62]],
  ["candle lit + plate", "candle", 8, { state: "lit" }, 0.2, [0.5, 0.8]],
  ["candle bend u .8", "candle", 8, { state: "bend", u: 0.8 }, 0.2, [0.5, 0.8]],
  ["candle dying u .5", "candle", 8, { state: "dying", u: 0.5 }, 0.2, [0.5, 0.8]],
  ["candle out, smoke .4", "candle", 8, { state: "out", smoke: 0.4 }, 0, [0.5, 0.8]],
  ["candle stub alone k 20", "candle", 20, { state: "lit", plate: false }, 0.1, [0.5, 0.88]],
  ["bar in brackets k 1.4", "bar", 1.4, { state: "brackets" }, 0, [0.5, 0.5]],
  ["bar drop u .55 (pivot W)", "bar", 1.4, { state: "drop", u: 0.55 }, 0, [0.5, 0.78]],
  ["bar drop u .93 bounce", "bar", 1.4, { state: "drop", u: 0.93 }, 0, [0.5, 0.6]],
  ["bone long k 5 (pinch dot)", "bone", 5, { kind: "long" }, 0, [0.5, 0.5], "bone"],
  ["bone mid / short / knuckle", "bone", 5, { kind: "mid" }, 0, [0.5, 0.25], null, "bones"],
  ["bone ribs mirror pair k 6", "bone", 6, { kind: "rib" }, 0, [0.5, 0.45], null, "ribs"],
  ["tinaja + totuma (k 2)", "tinaja", 2, {}, 0, [0.5, 0.93]],
  ["saint print + rosary k 6", "saint", 6, {}, 0, [0.42, 0.04]],
  ["hat on nail k 5", "hat", 5, {}, 0, [0.5, 0.12]],
  ["cuatro on nail k 2", "cuatro", 2, {}, 0, [0.5, 0.04]],
  ["tapara x3 k 3", "tapara", 3, { n: 3 }, 0, [0.12, 0.06]],
  ["taburete k 5", "taburete", 5, {}, 0, [0.5, 0.82]],
  ["totuma alone k 8", "totuma", 8, {}, 0, [0.5, 0.7], "totuma"],
  ["nail (after the rip)", "nail", 8, {}, 0, [0.5, 0.4]],
];
export const PAGES = ["props", "row"];
export const DUR = PAGES.length, TIMELINE = PAGES.map((id, i) => ({ id, at: i, end: i + 1 }));

export function sheetSvg(mood = 0.4, cw = 200, cols = 6) {
  LK.resetIds(); const M = LK.mood(mood), rows = Math.ceil(CELLS.length / cols), w = cols * cw, h = rows * cw;
  let s = `<rect width="${w}" height="${h}" fill="${M.lime}"/>`;
  CELLS.forEach((cell, i) => {
    const [label, kind, k, st, t, off, dot, multi] = cell, x0 = (i % cols) * cw, y0 = Math.floor(i / cols) * cw, ox = x0 + off[0] * cw, oy = y0 + off[1] * cw;
    s += `<g><rect x="${x0 + 2}" y="${y0 + 2}" width="${cw - 4}" height="${cw - 4}" fill="${i % 2 ? M.earth : M.mud}" opacity="0.55"/>`;
    const draw = (kd, xx, yy, kk, ss, tt) => SP.prop(kd, xx, yy, kk, ss, tt);
    if (multi === "bones") { s += draw("bone", ox, y0 + cw * 0.2, 5, { kind: "mid" }) + draw("bone", ox, y0 + cw * 0.45, 8, { kind: "short" }) + draw("bone", ox, y0 + cw * 0.7, 16, { kind: "knuckle" }); }
    else if (multi === "ribs") { s += draw("bone", ox, y0 + cw * 0.35, 6, { kind: "rib" }) + draw("bone", ox, y0 + cw * 0.65, 6, { kind: "rib", mirror: true }); }
    else if (kind === "plate" && st.ring) { s += draw(kind, ox - 40, oy, k, st, 0.01) + draw(kind, ox + 40, oy + 0, k * 0.5, st, 0.03); }
    else s += draw(kind, ox, oy, k, st, t);
    if (dot) { const g = SP.gripPoint(dot, st, dot === "plate" ? "rimS" : undefined); s += `<circle cx="${f2(ox + g.p[0] * k)}" cy="${f2(oy + g.p[1] * k)}" r="4" fill="none" stroke="#00e0ff" stroke-width="1.6"/>`; }
    s += `<text x="${x0 + 5}" y="${y0 + cw - 6}" font-family="sans-serif" font-size="11" fill="#fff" stroke="#000" stroke-width="2.4" paint-order="stroke">${label}</text></g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${LK.defs()}</defs>${s}</svg>`;
}

const ROWN = [1, 3, 30, 101, 205, 206], ROWV = ["H-ROW", "H-PLATE", "H-WIDE"];
export function rowSvg(mood = 0.9, tile = 196) {
  LK.resetIds(); const M = LK.mood(mood), th = Math.round(tile * 1920 / 1080), lab = 16;
  let s = `<rect width="${tile * ROWN.length}" height="${(th + lab) * ROWV.length}" fill="#111"/>`;
  ROWV.forEach((vn, r) => ROWN.forEach((n, c) => {
    const v = SW.view(vn), cam = SW.camera(v), pa = SW.ANCHORS.plate, q = cam.project(pa), pitch = Math.sin(v.pitch * Math.PI / 180) * 1.0 + 0.04;
    let g = `<rect width="${W}" height="${H}" fill="${M.earth}"/><rect y="0" width="${W}" height="${v.cy - 20}" fill="${M.lime}" opacity="0.5"/><rect y="${v.cy - 20}" width="${W}" height="6" fill="${M.mud}"/>`;
    g += `<g transform="translate(540 960)"><g>` + "" + `</g></g>`;
    g += SP.boneRow(n, v, { highlight: n === 206, age: n >= 205 ? 0.1 : undefined });
    g += SP.prop("plate", q.x, q.y, q.s, { state: "floor", pitch: Math.max(0.22, pitch) }, 0);
    s += `<g transform="translate(${c * tile},${r * (th + lab)})"><svg x="0" y="${lab}" width="${tile}" height="${th}" viewBox="0 0 ${W} ${H}" overflow="hidden"><clipPath id="cl${r}${c}"><rect width="${W}" height="${H}"/></clipPath><g clip-path="url(#cl${r}${c})">${g}</g></svg><text x="3" y="12" font-family="sans-serif" font-size="12" fill="#fff">${vn} n=${n}</text></g>`;
  }));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${tile * ROWN.length}" height="${(th + lab) * ROWV.length}" viewBox="0 0 ${tile * ROWN.length} ${(th + lab) * ROWV.length}"><defs>${LK.defs()}</defs>${s}</svg>`;
}
export const draw = (t) => {
  const page = Math.min(PAGES.length - 1, Math.max(0, Math.floor(t)));
  const inner = page === 0 ? sheetSvg(0.4, 180, 6).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "") : rowSvg(0.9, 196).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#111"/>${inner}</svg>`;
};

// ---- CLI
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { execFileSync } from "node:child_process";
async function shot(svg, out) {
  const m = svg.match(/width="(\d+)" height="(\d+)"/), w = +m[1], h = +m[2], tmp = process.env.TMPDIR || "/tmp", pngP = `${tmp}/silbon-props-${Date.now()}.png`;
  const { chromium } = createRequire(import.meta.url)("playwright");
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: w, height: h } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: pngP, clip: { x: 0, y: 0, width: w, height: h } }); await br.close();
  mkdirSync(dirname(out), { recursive: true }); execFileSync("convert", [pngP, "-quality", "88", out]); console.log(`sheet ${w}x${h} -> ${out}`);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2), arg = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d);
  const dir = "/mnt/project-files/videos/folklore-legend/silbon/sheets";
  await shot(sheetSvg(+arg("--mood", 0.4)), arg("--out", `${dir}/props.jpg`));
  await shot(rowSvg(0.9), arg("--out-row", `${dir}/props-row.jpg`));
}

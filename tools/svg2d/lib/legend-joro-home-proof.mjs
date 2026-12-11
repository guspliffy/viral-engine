// Jorogumo: HOME ADDITIONS PROOF (builder H2, 11 Dec 2026). Draws the seven new views of legend-joro-home.mjs at three light states with plain grey ghosts at the plan spots
// (kneeling at the table, lying on the futons, standing / kneeling at the lamp) so scale and staging read, and prints the view table (camera, people spots, anchors in px).
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-joro-home-proof.mjs [--out <sheet.jpg>] [--tile 140] [--big <dir>] [--table]   one sheet: 3 rows (warm night 1 / moon blue night 2 / lamp out) x the 7 views, keys I10 + I13 in column 0;
//        default out /mnt/project-files/videos/folklore-legend/jorogumo/sheets/home-views.jpg (network mount: re-read it ~10 s after writing). --big <dir> also writes one 540 px PNG per tile. --table prints the view table.
//   import * as P from ".../legend-joro-home-proof.mjs":  P.VIEW_NAMES, P.STATES, P.frame(view, state, { w, h }) -> one 1080 x 1920 <svg> string, P.viewTable() -> text.
// H2-1 fix: every view draws o.boards + the new lamp; every view but H-UP draws o.lived (chest, berry vases, quilts, wave cloths); H-UP gets its screen dressing (key-I10). --table also prints which lived items each view shows.
// STATES: warm = night 1 (threat -.5, lamp on, dinner table, no futons) | blue = night 2 (threat .9, lamp off, door glow 1, futons with quilts "on", corner .5) | out = lamp out, no glow (threat .9, futons, corner 1).
// Ghosts are flat grey shapes (head, body capsule), not stock people. Deterministic; reads legend-joro-home.mjs, legend-kuchi-home.mjs, legend-kuchi-look.mjs.
import * as LK from "./legend-kuchi-look.mjs";
import * as KW from "./legend-kuchi-world.mjs";
import * as KP from "./legend-kuchi-props.mjs";
import * as KH from "./legend-kuchi-home.mjs";
import * as JH from "./legend-joro-home.mjs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { execFileSync } from "node:child_process";
const { W, H, n } = LK;
export const VIEW_NAMES = ["H-UP", "H-HIGH", "H-TABLE", "H-FUTONS", "H-CORNER", "H-FATHER", "H-GENKAN"];
export const STATES = {
  warm: { threat: -0.5, pendant: 1, glow: 0, table: 1, futons: 0 },
  blue: { threat: 0.9, pendant: 0, glow: 1, table: 0, futons: 1, corner: 0.5, quilts: { F: "on", K: "on", G: "on" } },
  out: { threat: 0.9, pendant: 0, glow: 0, table: 0, futons: 1, corner: 1, quilts: { F: "empty", K: "on", G: "on" } },
};
const G = "#8a909c", GD = "#4a505c";
// ghosts: [kind, plan feet / pillow point [x, y, h], height cm]
function ghostsOf(view, state) {
  const g = [];
  if (state === "warm") { if (view !== "H-TABLE") return g; g.push(["kneel", JH.PLAN.KNEEL.father, 100, 1], ["kneel", JH.PLAN.KNEEL.grandma, 100, 1], ["kneel", JH.PLAN.KNEEL.girl, 80, 1]); }
  else if (state === "blue") { for (const w of ["F", "K", "G"]) g.push(["lie", [JH.PLAN.FUTON[w], JH.PLAN.FUTON.foot, 43], { F: 165, K: 125, G: 143 }[w], 1]); if (view === "H-FATHER") g.push(["sit", JH.PLAN.WALLSIT, 120, 1]); }
  else { g.push(["stand", [7560, 4665, 35], 143, 1], ["kneel", [7590, 4790, 35], 100, 1], ["lie", [JH.PLAN.FUTON.K, JH.PLAN.FUTON.foot, 43], 125, 1]); }
  return g;
}
function ghosts(cam, list) {
  const ok = (p) => cam.depth(p) > 14, pr = (p) => cam.project(p); let s = "";
  const cap = (a, b, w, fill = G) => { if (!ok(a) || !ok(b)) return ""; const p = pr(a), q = pr(b), wk = w * (p.s + q.s) / 2; return `<path d="M${n(p.x)},${n(p.y)}L${n(q.x)},${n(q.y)}" stroke="${GD}" stroke-width="${n(wk + 4)}" stroke-linecap="round"/><path d="M${n(p.x)},${n(p.y)}L${n(q.x)},${n(q.y)}" stroke="${fill}" stroke-width="${n(wk)}" stroke-linecap="round" opacity=".92"/>`; };
  const ball = (c, r) => { if (!ok(c)) return ""; const p = pr(c); return `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(r * p.s)}" fill="${G}" stroke="${GD}" stroke-width="2.5" opacity=".95"/>`; };
  for (const [kind, [x, y, h], ht] of list) {
    if (cam.depth([x, y, h + ht / 2]) < 90) continue;   // too near the lens: no ghost
    const sc = ht / 125;
    if (kind === "kneel") s += cap([x, y + 6 * sc, h + 8], [x, y + 6 * sc, h + 52 * sc], 32 * sc) + cap([x, y, h + 8], [x, y - 20, h + 8], 20 * sc) + ball([x, y + 6 * sc, h + 63 * sc], 11 * sc);
    else if (kind === "lie") s += cap([x, y + 2, h + 8 * sc], [x, y + 140 * sc, h + 8 * sc], 28 * sc) + ball([x, y + 160 * sc, h + 9], 11 * sc);
    else if (kind === "sit") s += cap([x, y + 8, h + 8], [x, y + 8, h + 60 * sc], 30 * sc) + cap([x, y + 8, h + 10], [x + 70 * sc, y + 8, h + 10], 18 * sc) + ball([x, y + 8, h + 78 * sc], 12 * sc);
    else s += cap([x, y, h + 6], [x, y, h + ht - 22 * sc], 30 * sc) + ball([x, y, h + ht - 11 * sc], 11 * sc);
  }
  return s;
}
export function frame(view, state, { w = W, h = H } = {}) {
  const st = STATES[state], vo = JH.viewOf(view), cam = KW.camera(vo);
  LK.resetIds(); KP.resetIds();
  const o = { threat: st.threat, pendant: st.pendant, glow: st.glow, table: view === "H-TABLE" ? st.table : 0, futons: st.futons, quilts: st.quilts, corner: view === "H-CORNER" || view === "H-GENKAN" ? st.corner ?? 0 : (state === "out" ? st.corner : 0) * 0 };
  o.boards = 1; o.lamp = 1; if (view !== "H-UP") o.lived = 1;   // H2-1 fix: ceiling boards + the new lamp in every view; the lived-in set (chest, vases, quilts, cloths) in every view but H-UP (which has its own dressing)
  if (state === "out" && view === "H-UP") o.pendant = 0;
  const S = JH.joroHome(vo, 0, o);
  let gh = ghosts(cam, ghostsOf(view, state));
  if (view === "H-UP" && state !== "warm") gh += `<ellipse cx="540" cy="1900" rx="190" ry="150" fill="${G}" stroke="${GD}" stroke-width="3"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${W} ${H}">${LK.defs()}${S.back}${S.paper}${gh}${S.mid}${S.front}${S.light}${LK.grade()}${LK.vignette()}${LK.grain(7)}</svg>`;
}
export function viewTable() {
  const rows = [];
  for (const v of VIEW_NAMES) {
    const vo = JH.VIEWS[v], a = JH.anchors(v), pk = JH.peopleAt(v);
    rows.push(`${v.padEnd(9)} C [${vo.C}] yaw ${vo.yaw} pitch ${vo.pitch} F ${vo.F} cy ${vo.cy}`);
    rows.push("   people: " + (pk.map((p) => `${p.id} (${p.x},${p.y}) k${p.k}`).join("; ") || "-"));
    rows.push("   lived: " + (v === "H-UP" ? "(screen dressing: chest + vase x 800-1080 y 1250-1650, shoji + moon x 0-240 y 900-1500)" : JH.livedAt(v).map((l) => `${l.item} (${l.x},${l.y})` + (l.near ? ` ${l.near.id} ${l.near.d}px/${l.near.hh}hh` : "")).join("; ") || "-"));
    rows.push("   anchors: " + Object.entries(a).filter(([, q]) => q.x > -200 && q.x < 1280 && q.y > -300 && q.y < 2300).map(([k, q]) => `${k} ${q.x},${q.y} k${q.k}`).join(" | "));
  }
  return rows.join("\n");
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2), arg = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d);
  const out = arg("--out", "/mnt/project-files/videos/folklore-legend/jorogumo/sheets/home-views.jpg"), tile = +arg("--tile", 140), big = arg("--big", "");
  const tmp = process.env.TMPDIR || "/tmp", cols = 8, th = Math.round(tile * 1920 / 1080), lab = 12, only = arg("--views", "") ? arg("--views", "").split(",") : VIEW_NAMES;
  if (a.includes("--table")) console.log(viewTable());
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch();
  const pg = await br.newPage({ viewport: { width: tile, height: th } }), tiles = [];
  const jobs = []; for (const [ri, st] of ["warm", "blue", "out"].entries()) only.forEach((v, ci) => jobs.push([v, st, ri, ci + 1]));
  for (const [v, st, ri, ci] of jobs) {
    const png = `${tmp}/joro-home-${v}-${st}.png`;
    await pg.setContent(`<html><body style="margin:0">${frame(v, st, { w: tile, h: th })}</body></html>`); await pg.screenshot({ path: png, clip: { x: 0, y: 0, width: tile, height: th } });
    tiles.push({ v, st, png, ri, ci });
    if (big) { mkdirSync(big, { recursive: true }); const p2 = await br.newPage({ viewport: { width: 540, height: 960 } }); await p2.setContent(`<html><body style="margin:0">${frame(v, st, { w: 540, h: 960 })}</body></html>`); await p2.screenshot({ path: `${big}/${v}-${st}.png` }); await p2.close(); }
  }
  const ref = "/home/user/viral-engine/storyboards/series/legend/jorogumo/design/ref/";
  const keys = [["key-I10.small.jpg", 0], ["key-I13.small.jpg", 1]].map(([f, r]) => `<image x="0" y="${r * (th + lab) + lab}" width="${tile}" height="${th}" href="file://${ref}${f}" preserveAspectRatio="xMidYMid slice"/><text x="3" y="${r * (th + lab) + 10}" font-family="sans-serif" font-size="10" fill="#fff">${f.slice(0, 7)} target</text>`).join("");
  const w = cols * tile, h = 3 * (th + lab);
  const imgs = tiles.map(({ v, st, png, ri, ci }) => `<image x="${ci * tile}" y="${ri * (th + lab) + lab}" width="${tile}" height="${th}" href="file://${png}"/><text x="${ci * tile + 3}" y="${ri * (th + lab) + 10}" font-family="sans-serif" font-size="10" fill="#fff">${v} ${st}</text>`).join("");
  const sheet = `<html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#111"/>${keys}${imgs}</svg></body></html>`;
  const hp = `${tmp}/joro-home-sheet.html`; writeFileSync(hp, sheet);
  const pg2 = await br.newPage({ viewport: { width: w, height: h } }); await pg2.goto("file://" + hp); await pg2.screenshot({ path: `${tmp}/joro-home-sheet.png`, clip: { x: 0, y: 0, width: w, height: h } }); await br.close();
  mkdirSync(dirname(out), { recursive: true }); execFileSync("convert", [`${tmp}/joro-home-sheet.png`, "-quality", "88", out]);
  console.log(`sheet ${w}x${h} -> ${out}`);
}

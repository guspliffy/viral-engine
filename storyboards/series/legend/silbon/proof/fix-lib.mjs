// El Silbon proof board: the lib-root fixes R1-R3 (FIX-PASS "Wave A2", 11 Dec 2026). One cell a second (1080 x 1920 frames in the real room); the sheet crops each cell.
//   R1 roomHammock (legend-silbon-hammock.mjs): both sitters at mid-span or at sitXFor(view) (the label says which x), gran lying, empty hammocks, a hand reach, in every room view the slices use.
//   R2 (legend-silbon-props.mjs): the bone ranks at counts 1 / 50 / 100 / 101 / 150 / 198 / 199-206 (H-ROW / H-PLATE / H-LAST), the boneDrop strip, ONE plate (moon / table), ONE sack.
//   R3 (legend-silbon-room.mjs): gapClip on a gapArm-like limb (ghost = unclipped at 30 %, solid = clipped: outside part in the opening, the room part under the thatch edge).
//   node storyboards/series/legend/silbon/proof/fix-lib.mjs [out.jpg]     -> the sheet (default /mnt/project-files/videos/folklore-legend/silbon/sheets/fix-lib.jpg), 6 x 6 cells of 200 px
//   import: W H FPS DUR TIMELINE draw(t) (a board: 1 s per cell; armcheck / contactcheck can run on it).
import * as LK from "../../../../../tools/svg2d/lib/legend-silbon-look.mjs";
import * as SW from "../../../../../tools/svg2d/lib/legend-silbon-world.mjs";
import * as RM from "../../../../../tools/svg2d/lib/legend-silbon-room.mjs";
import * as PR from "../../../../../tools/svg2d/lib/legend-silbon-props.mjs";
import * as HM from "../../../../../tools/svg2d/lib/legend-silbon-hammock.mjs";
import { resetIds } from "../../../../../tools/svg2d/lib/folklore/stock/stock.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
const T = 1.3;   // the moment drawn in every cell (breath, swing)
const f1 = (v) => Math.round(v * 10) / 10;
const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LK.defs()}<rect width="${W}" height="${H}" fill="${LK.M.sky0 ?? "#101830"}"/>${inner}</svg>`;
const roomOf = (shot, view) => RM.room(view, T, { ...RM.optsFor(shot, T, 3), threat: LK.shotThreat(shot), seed: shot });
const finish = () => LK.grade() + LK.vignette();
const box = (pts, k, min = 380) => {   // a square crop around screen points, at least `min`, about 9 hh
  const P = pts.filter(Boolean), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, s = Math.min(1080, Math.max(min, Math.max(...xs) - Math.min(...xs) + 6 * k, Math.max(...ys) - Math.min(...ys) + 6 * k));
  return [cx - s / 2, cy - s / 2, s];
};

// ---------------------------------------------------------------- R1 hammocks
const CELLS = [];
const cell = (label, f) => CELLS.push({ label, f });
function hamCell(label, shot, view, spec) {
  cell(label, () => {
    const R = roomOf(shot, view), out = [];
    let ppl = "", pts = [], k = 40, notes = [];
    for (const [who, o] of spec) {   // gran first (far), then the girl
      const x = o.x === "fit" ? HM.sitXFor(view, who) : o.x;
      if (x === null) { notes.push(`${who} no fit`); continue; }
      const r = HM.roomHammock(view, who, T, { ...o, x });
      ppl += r.svg; k = Math.max(k, r.k);
      if (r.pelvis) pts.push(r.pelvis); if (r.face) pts.push([r.face.x, r.face.y]);
      out.push(`${who} ${o.pose ?? "sit"}${o.pose === "lie" ? ` inc ${r.inc}` : ` x ${f1(r.x)}`}${r.face ? "" : " (face off)"}`);
    }
    return { svg: frame(R.back + R.mid + ppl + R.front + R.light + finish()), crop: pts.length ? box(pts, k) : [0, 420, 1080], note: out.concat(notes).join(", ") };
  });
}
const V = (n, o) => SW.view(n, o);
const MID = {}, FIT = { x: "fit" };
hamCell("H-WIDE mid-span", 9, V("H-WIDE"), [["gran", MID], ["girl", MID]]);
hamCell("H-WIDE pitch -35 (S13 old)", 13, V("H-WIDE", { pitch: -35 }), [["gran", MID], ["girl", MID]]);
hamCell("H-WIDE pitch -20 F980 (S13)", 13, V("H-WIDE", { pitch: -20, F: 980 }), [["gran", MID], ["girl", MID]]);
hamCell("H-WIDE F1500 (9B/28) fit", 9, V("H-WIDE", { F: 1500 }), [["gran", FIT], ["girl", FIT]]);
hamCell("H-HAMS fit", 11, V("H-HAMS"), [["gran", FIT], ["girl", FIT]]);
hamCell("H-HAMS F1300 (10A) fit", 10, V("H-HAMS", { F: 1300 }), [["gran", FIT], ["girl", FIT]]);
hamCell("H-GRAN (S12) fit", 12, V("H-GRAN"), [["gran", FIT]]);
hamCell("H-GRAN x1.06 (S17) fit", 17, V("H-GRAN", { F: SW.VIEWS["H-GRAN"].F * 1.06 }), [["gran", FIT]]);
hamCell("H-ROW fit", 16, V("H-ROW"), [["gran", FIT], ["girl", FIT]]);
hamCell("H-PLATE, gran lies", 23, V("H-PLATE"), [["gran", { pose: "lie" }]]);
hamCell("H-LAST fit", 29, V("H-LAST"), [["gran", FIT], ["girl", FIT]]);
hamCell("P-LOW porch chinchorro", 4, V("P-LOW"), [["girl", MID]]);
hamCell("H-LAST gran lies", 29, V("H-LAST"), [["gran", { pose: "lie" }]]);
hamCell("H-HAMS lie + sit fit", 22, V("H-HAMS"), [["gran", { pose: "lie" }], ["girl", FIT]]);
hamCell("H-WIDE lie + empty", 28, V("H-WIDE"), [["gran", { pose: "lie" }], ["girl", { pose: "empty" }]]);
hamCell("H-HAMS hands: lap / handMeet", 11, V("H-HAMS"), [["gran", { x: "fit", hand: "lap" }], ["girl", { x: "fit", hand: SW.ANCHORS.handMeet }]]);
hamCell("H-GRAN gran lies", 30, V("H-GRAN"), [["gran", { pose: "lie" }]]);

// ---------------------------------------------------------------- R3 the gap clip on a gapArm-like limb
function limb(view) {   // a pale arm from the shoulder outside (over the thatch) through the entry bay down to the row; a brim disc half over the thatch
  const cam = SW.camera(view), P = (p) => cam.project(p), w = (p, r) => r * P(p).s;
  const out = [[30, -500, 245], [32, -462, 176]], inn = [[32, -462, 176], [38, -440, 120], [44, -405, 14]];
  const tube = (pts, col, r) => pts.slice(1).map((p, i) => { const a = P(pts[i]), b = P(p); return `<path d="M${f1(a.x)},${f1(a.y)} L${f1(b.x)},${f1(b.y)}" stroke="#0a1024" stroke-width="${f1(w(p, r) + 4)}" stroke-linecap="round"/><path d="M${f1(a.x)},${f1(a.y)} L${f1(b.x)},${f1(b.y)}" stroke="${col}" stroke-width="${f1(w(p, r))}" stroke-linecap="round"/>`; }).join("");
  const hb = P([10, -490, 192]), brim = `<ellipse cx="${f1(hb.x)}" cy="${f1(hb.y)}" rx="${f1(45 * hb.s)}" ry="${f1(10 * hb.s)}" fill="#c8b070" stroke="#0a1024" stroke-width="3"/>`;
  return { out: brim + tube(out, "#d8d0e8", 9), inn: tube(inn, "#d8d0e8", 8), pts: [hb, P(inn[2]), P(out[0])].map((q) => [q.x, q.y]) };
}
function gapCell(label, shot, view) {
  cell(label, () => {
    const R = roomOf(shot, view), L = limb(view), G = RM.gapClip(view), wt = RM.wallTop(view);
    const ghost = `<g opacity="0.3">${L.out}${L.inn}</g>`;
    return { svg: frame(R.back + ghost + G.wrap(L.out) + wt.svg + wt.fringe + G.room.wrap(L.inn) + R.mid + R.front + R.light + finish()), crop: box(L.pts, 30, 420), note: "ghost 30 % = unclipped" };
  });
}
gapCell("gapClip H-HAMS", 14, V("H-HAMS"));

// ---------------------------------------------------------------- R2 bones, plate, sack
function boneCell(label, shot, view, n, o = {}) {
  cell(label, () => {
    const R = roomOf(shot, view), sk = PR.sack(view, { open: 1 }), pl = PR.plate(view), cam = SW.camera(view);
    const pts = (o.focus ?? [SW.PLAN.PLATE, [60, -392, 2], [20, -392, 2]]).map((p) => { const q = cam.project(p); return [q.x, q.y]; });
    const k = 25.5 * cam.project(SW.PLAN.PLATE).s;
    return { svg: frame(R.back + sk.back + sk.front + PR.boneRow(n, view, { highlight: true }) + (o.plate === false ? "" : pl) + R.mid + R.front + R.light + finish()), crop: box(pts, k * 0.5, o.min ?? 300), note: `n ${n}` };
  });
}
for (const n of [1, 50, 100, 101, 150, 198]) boneCell(`H-ROW count ${n}`, 16, V("H-ROW"), n, { plate: n >= 198 });
boneCell("H-PLATE 199-204 (n 204)", 23, V("H-PLATE"), 204);
boneCell("H-PLATE 205 + 206 (n 206)", 25, V("H-PLATE"), 206);
boneCell("H-LAST 206", 29, V("H-LAST"), 206, { min: 420 });
boneCell("H-ROW 206 + sack", 20, V("H-ROW"), 206, { focus: [SW.PLAN.PLATE, SW.PLAN.SACK, [-40, -392, 2]] });
cell("plate on the table (H-TABLE)", () => {
  const view = V("H-TABLE"), R = roomOf(19, view), pl = PR.plate(view, { at: SW.ANCHORS.tablePlate, state: "table" }), q = SW.camera(view).project(SW.ANCHORS.tablePlate);
  return { svg: frame(R.back + R.mid + pl + R.front + R.light + finish()), crop: [q.x - 150, q.y - 150, 300], note: "table, moon 0" };
});
cell("plate in the moon (H-FACE)", () => {
  const view = V("H-FACE"), R = roomOf(24, view), q = SW.camera(view).project(SW.PLAN.PLATE);
  return { svg: frame(R.back + PR.boneRow(206, view) + PR.plate(view) + R.mid + R.front + R.light + finish()), crop: [q.x - 260, q.y - 260, 520], note: "floor, moon 1" };
});
for (const u of [0, 0.4, 0.55, 0.68, 1]) cell(`boneDrop 206 u ${u}`, () => {
  const view = V("H-PLATE"), R = roomOf(26, view), q = SW.camera(view).project(SW.PLAN.LASTBONE);
  return { svg: frame(R.back + PR.boneRow(205, view) + PR.plate(view) + PR.boneDropSvg(206, u, view) + R.mid + R.front + R.light + finish()), crop: [q.x - 170, q.y - 230, 340], note: PR.boneDrop(206, u).phase };
});
gapCell("gapClip H-LAST", 30, V("H-LAST"));

export const TIMELINE = CELLS.map((c, i) => ({ id: `c${i + 1}`, label: c.label, at: i, end: i + 1 }));
export const DUR = CELLS.length;
export function draw(t) {
  const i = Math.max(0, Math.min(CELLS.length - 1, Math.floor(t)));
  resetIds(); LK.resetIds();
  return CELLS[i].f().svg;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { createRequire } = await import("node:module"), { writeFileSync, mkdtempSync, mkdirSync } = await import("node:fs"), { tmpdir } = await import("node:os"), { dirname } = await import("node:path");
  const out = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/silbon/sheets/fix-lib.jpg";
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch();
  // FIXLIB_ONLY="1,5,7" FIXLIB_CELL=400: a debug sheet of some cells, bigger
  const ONLY = process.env.FIXLIB_ONLY ? process.env.FIXLIB_ONLY.split(",").map((v) => +v - 1) : CELLS.map((_, i) => i);
  const dir = mkdtempSync(`${tmpdir()}/fixlib-`), C = +(process.env.FIXLIB_CELL ?? 200), cols = Math.min(6, Math.floor(1200 / C)), rows = Math.ceil(ONLY.length / cols), pg = await b.newPage({ viewport: { width: W, height: H } });
  let cells = "";
  for (let j = 0; j < ONLY.length; j++) {
    const i = ONLY[j];
    resetIds(); LK.resetIds();
    const r = CELLS[i].f(), [x, y, s] = r.crop, cx = Math.max(0, Math.min(W - s, x)), cy = Math.max(0, Math.min(H - s, y));
    writeFileSync(`${dir}/f.html`, `<body style="margin:0">${r.svg}</body>`);
    await pg.goto(`file://${dir}/f.html`, { waitUntil: "load" });
    const png = (await pg.screenshot({ type: "jpeg", quality: 88, clip: { x: cx, y: cy, width: s, height: s } })).toString("base64");
    console.log(`c${i + 1} ${CELLS[i].label}: ${r.note}`);
    cells += `<div style="position:absolute;left:${(j % cols) * C}px;top:${Math.floor(j / cols) * C}px;width:${C - 2}px;height:${C - 2}px;overflow:hidden"><img src="data:image/jpeg;base64,${png}" style="width:${C - 2}px;height:${C - 2}px"><div style="position:absolute;left:0;top:0;right:0;background:rgba(0,0,0,.6);color:#fff;font:10px sans-serif;padding:1px 3px">${i + 1} ${CELLS[i].label}<br>${r.note}</div></div>`;
  }
  const pg2 = await b.newPage({ viewport: { width: cols * C, height: rows * C } });
  writeFileSync(`${dir}/s.html`, `<body style="margin:0;background:#222">${cells}</body>`);
  await pg2.goto(`file://${dir}/s.html`, { waitUntil: "load" }); mkdirSync(dirname(out), { recursive: true });
  await pg2.screenshot({ path: out, type: "jpeg", quality: 88 }); await b.close(); console.log(out);
}

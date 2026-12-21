// The Lusca people proof (B4, 21 Dec 2026): the boy (preset boy-fisher) and Papa (papa-fisher), one canvas W x H = 2400 x 2340 px, drawn 1:1 in k:
//   shots "views.boy" + "views.papa" (one shot each, y 0..820)      boy then Papa: front (0), 3/4 (35), profile (90), back (180) at k 110, floor y 790
//   shots "faces.boy" + "faces.papa" (y 820..1540)   two rows of cells 266 x 360 at k 220, yaw 15: boy 8 faces (calm, look = wonder, fear, held, tearful, smile, shout, talk), Papa 9 (+ tender)
//   shots "seats.boy/papa", "night.boy/papa" (F1a): stiffSit front + 3/4 at k 100; all views at k 90 on night blue. LUSCA_PEOPLE_SHEET=fixA writes fixA-people*.jpg
//   shot "wet"    y 1540..2340  boy dry / wet, Papa dry / wet (3/4, k 110, wet 0.8, drip 0.3 s), then both standing side by side at true heights (same k 64) beside key-I8
// The gates read this file as a board (exports W H FPS DUR TIMELINE draw):
//   node tools/svg2d/lib/folklore/stock/proof/facecheck.mjs tools/svg2d/lib/folklore/stock/proof/lusca-people.mjs
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/stock/proof/lusca-people.mjs
// The sheets (only with LUSCA_PEOPLE_SHEET=1, so the gates can import it): peopleA.jpg (all, 1200 wide) + peopleA-faces.jpg + peopleA-wet.jpg (1:1 crops, 1200 wide) in
//   /mnt/project-files/videos/folklore-legend/lusca/sheets/   (or argv[2] as the folder)
import { resetIds } from "../stock.mjs";
import { preset } from "../presets.mjs";
import { drawLayered } from "../layers.mjs";
import { actor } from "../actions.mjs";
import { stiffSit } from "../boat-moves.mjs";

export const W = 2400, H = 2340, FPS = 30;
const BG = "#d9d3c4", FLOORC = "#8f8672", GREY = "#5a544a";
const KEY = "/home/user/viral-engine/storyboards/series/legend/lusca/design/ref/key-I8.jpg";
const label = (t, x, y, sz = 20) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${t}</text>`;
const cell = (x, y, w, h, inner) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${BG}"/>${inner}</svg>`;
const mk = (name, owner) => { const p = preset(name, { owner }), A = actor(p); return { p, A }; };
const who = (name, owner, wet = 0) => ({ ...mk(name, owner), wet });
const rest = (w, extra = {}) => ({ ...w.A.rest(0).pose, ...(w.wet ? { wet: w.wet, drip: w.drip ?? 0.3 } : {}), ...extra });
const fig = (w, at, extra) => drawLayered(w.p, rest(w, extra), { ...at, on: "floor" });

const VIEWS = [[0, "front"], [35, "3/4"], [90, "profile"], [180, "back"]];
function views(only) {   // only 0 = the boy, 1 = Papa (own shot each: the gates compare the figures of one frame); undefined = both (the sheet)
  let s = `<rect width="${W}" height="820" fill="${BG}"/><line x1="0" x2="${W}" y1="790" y2="790" stroke="${FLOORC}" stroke-width="3"/>`;
  [["boy-fisher", "boy"], ["papa-fisher", "papa"]].forEach(([name, o], r) => VIEWS.forEach(([yaw, lab], c) => {
    if (only != null && only !== r) return;
    const w = who(name, o + "v" + yaw), x = (r * 4 + c) * 300 + 150;
    s += fig(w, { x, y: 790, k: 110, yaw }) + label(`${name.split("-")[0]} ${lab}`, x, 812);
  }));
  return s;
}
const FACES = [["calm", "calm"], ["look", null], ["fear", "fear"], ["held", "held"], ["tearful", "tearful"], ["smile", "smile"], ["shout", "scream"], ["talk", "talk"], ["tender", "tender"]];
function faces(only) {
  let s = ""; for (const a of ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG"]) globalThis[a] ??= [];   // the head log tells where the head lands (probe below)
  [["boy-fisher", "boy", { look: "wonder" }], ["papa-fisher", "papa", { look: { state: "look", look: -0.8, up: 0.15 } }]].forEach(([name, o, extra], r) => FACES.forEach(([lab, st], c) => {
    if (lab === "tender" && o === "boy") return;
    if (only != null && only !== r) return;
    const w = who(name, o + "f" + c), CW = 266, x0 = c * CW, y0 = 820 + r * 360, hc = y0 + 170, P = w.p.fig.P, k = 200;
    const expr = lab === "look" ? extra.look : lab === "talk" ? { state: "talk", talk: 0.55 } : st;
    const at = { x: x0 + CW / 2, y: hc + (P.head - (o === "boy" ? 0.13 : 0)) * k, k, yaw: 15 }, keep = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"].map((a) => [a, globalThis[a]?.length ?? -1]);
    fig(w, at, { expr }); const hx = globalThis.__HEADLOG?.at(-1)?.head?.[0] ?? at.x;   // probe: where the head lands, then centre it in the cell
    for (const [a, l] of keep) if (l >= 0 && globalThis[a]) globalThis[a].length = l;
    at.x += x0 + CW / 2 - hx;
    s += cell(x0, y0, CW, 360, fig(w, at, { expr }) + label(lab, x0 + CW / 2, y0 + 350, 18));
  }));
  return s;
}
function wetRow() {
  const y0 = 1540, FL = y0 + 770;
  let s = `<rect x="0" y="${y0}" width="${W}" height="800" fill="${BG}"/><line x1="0" x2="1280" y1="${FL}" y2="${FL}" stroke="${FLOORC}" stroke-width="3"/>`;
  [["boy-fisher", "boy", 0], ["boy-fisher", "boy", 0.8], ["papa-fisher", "papa", 0], ["papa-fisher", "papa", 0.8]].forEach(([name, o, wt], i) => {
    const w = who(name, o + "w" + i, wt), x = i * 320 + 160;
    s += fig(w, { x, y: FL, k: 110, yaw: 35 }) + label(`${o} ${wt ? "wet 0.8" : "dry"}`, x, FL + 22);
  });
  // beside key-I8: the image at 450 x 800 (Papa 6.8 hh = 650 x 0.672 / 6.8 -> hh = 64 px there), the two people at k 64 on its feet line
  s += `<image href="file://${KEY}" x="1300" y="${y0}" width="450" height="800" preserveAspectRatio="xMidYMid slice"/>` + label("key I8", 1525, y0 + 790, 18);
  const fy = y0 + 680, a = who("boy-fisher", "boys"), b = who("papa-fisher", "papas");
  s += `<line x1="1780" x2="2400" y1="${fy}" y2="${fy}" stroke="${FLOORC}" stroke-width="3"/>` + fig(a, { x: 1900, y: fy, k: 64, yaw: 35 }) + fig(b, { x: 2100, y: fy, k: 64, yaw: 35 });
  s += label("boy 5.0 hh, Papa 6.8 hh, same k", 2090, fy + 30, 18);
  return s;
}
// the F1a sheet (21 Dec 2026, look 2): seats + the night row (k 90 on #1d1f5e), y 1540..2220 in the canvas of `fixA`
function seats(y0 = 1540, only) {
  let s = `<rect x="0" y="${y0}" width="1200" height="680" fill="${BG}"/>`;
  [["boy-fisher", "boy", 0], ["boy-fisher", "boy", 30], ["papa-fisher", "papa", 0], ["papa-fisher", "papa", 30]].forEach(([name, o, yaw], i) => {
    if (only != null && only !== (o === "papa" ? 1 : 0)) return;
    const w = who(name, `${o}s${yaw}`), k = 100, st = stiffSit(w.A, 0, { k, yaw, seat: [i * 300 + (yaw ? 120 : 150), y0 + (o === "papa" ? 400 : 480)] });
    s += drawLayered(w.p, { ...st.pose, expr: i % 2 ? "held" : "calm" }, { ...st.at, on: "floor" }) + label(`${o} seated ${yaw ? "3/4, held" : "front"}`, i * 300 + 150, y0 + 672);
  });
  return s;
}
function night(y0 = 1540, only) {
  let s = `<rect x="1200" y="${y0}" width="1200" height="680" fill="#1d1f5e"/>`;
  [["boy-fisher", "boy"], ["papa-fisher", "papa"]].forEach(([name, o], r) => VIEWS.forEach(([yaw], c) => {
    if (only != null && only !== r) return;
    s += fig(who(name, `${o}n${yaw}`, yaw === 35 ? 0.8 : 0), { x: 1200 + (r * 4 + c) * 150 + 75, y: y0 + 650, k: 90, yaw });
  }));
  return s;
}
const SHOTS = [{ id: "views.boy", f: () => views(0) }, { id: "views.papa", f: () => views(1) }, { id: "faces.boy", f: () => faces(0) }, { id: "faces.papa", f: () => faces(1) }, { id: "wet", f: wetRow }, { id: "seats.boy", f: () => seats(1540, 0) }, { id: "seats.papa", f: () => seats(1540, 1) }, { id: "night.boy", f: () => night(1540, 0) }, { id: "night.papa", f: () => night(1540, 1) }];
export const TIMELINE = SHOTS.map((s, i) => ({ id: s.id, at: i * 2, end: i * 2 + 2 }));
export const DUR = SHOTS.length * 2;
export function draw(t) {
  resetIds();
  const sh = SHOTS[Math.min(SHOTS.length - 1, Math.floor(t / 2))];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${BG}"/>${sh.f()}</svg>`;
}
function all2() { resetIds(); return `<rect width="${W}" height="${H}" fill="${BG}"/>` + views() + faces() + seats() + night(); }
function all() { resetIds(); return views() + faces() + wetRow(); }

if (process.env.LUSCA_PEOPLE_SHEET) {
  const { createRequire } = await import("node:module"), { writeFileSync, mkdtempSync, mkdirSync } = await import("node:fs"), { tmpdir } = await import("node:os");
  const out = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/lusca/sheets";
  mkdirSync(out, { recursive: true });
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch(), dir = mkdtempSync(`${tmpdir()}/lusca-people-`);
  const body = all(), pg = await b.newPage({ viewport: { width: 1200, height: 1200 } });
  const shot = async (name, x, y, w, h) => {   // the region x y w h of the canvas, 1200 px long edge
    const sc = 1200 / Math.max(w, h), pw = Math.round(w * sc), ph = Math.round(h * sc);
    writeFileSync(`${dir}/${name}.html`, `<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="${x} ${y} ${w} ${h}">${body}</svg></body>`);
    await pg.setViewportSize({ width: pw, height: ph }); await pg.goto(`file://${dir}/${name}.html`, { waitUntil: "load" });
    await pg.screenshot({ path: `${out}/${name}.jpg`, type: "jpeg", quality: 90 }); console.log(`${out}/${name}.jpg ${pw}x${ph}`);
  };
  if (process.env.LUSCA_PEOPLE_SHEET === "fixA") {   // sheets/fixA-people.jpg (all) + fixA-people-faces.jpg (the faces 1:1)
    const f = [all2(), 2220];
    const save = async (name, x, y, w, h) => { const sc = 1200 / Math.max(w, h), pw = Math.round(w * sc), ph = Math.round(h * sc); writeFileSync(`${dir}/${name}.html`, `<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="${x} ${y} ${w} ${h}">${f[0]}</svg></body>`); await pg.setViewportSize({ width: pw, height: ph }); await pg.goto(`file://${dir}/${name}.html`, { waitUntil: "load" }); await pg.screenshot({ path: `${out}/${name}.jpg`, type: "jpeg", quality: 90 }); console.log(`${out}/${name}.jpg ${pw}x${ph}`); };
    { resetIds(); let g = ""; ["stock", "fisher"].forEach((look, r) => { [["boy-fisher", 0], ["boy-fisher", 35], ["boy-fisher", 180], ["papa-fisher", 0], ["papa-fisher", 35], ["papa-fisher", 180]].forEach(([nm, yaw], i) => { const p = preset(nm, { look, owner: nm + look + i }), A = actor(p); g += drawLayered(p, { ...A.rest(0).pose, wet: yaw === 35 ? 0.8 : 0 }, { x: r * 1200 + 100 + i * 200, y: 720, k: 95, yaw, on: "floor" }); });
      ["calm", "held", "tearful"].forEach((ex, j) => ["boy-fisher", "papa-fisher"].forEach((nm, q) => { const p = preset(nm, { look, owner: nm + look + ex }), A = actor(p), k = 170, x = r * 1200 + (q * 3 + j) * 200; g += cell(x, 780, 200, 260, drawLayered(p, { ...A.rest(0).pose, expr: ex }, { x: x + 62, y: 780 + 130 + (p.fig.P.head - (nm === "boy-fisher" && look === "fisher" ? 0.13 : 0)) * k, k, yaw: 15 })); })); g += label(look === "stock" ? "BEFORE (B4)" : "NOW (F1a)", r * 1200 + 600, 762, 26); });
      const k0 = f[0]; f[0] = `<rect width="2400" height="1040" fill="${BG}"/>` + g; await save("fixA-people-before-after", 0, 0, 2400, 1040); f[0] = k0; }
    await save("fixA-people", 0, 0, W, f[1]); await save("fixA-people-faces", 0, 820, 1330, 720); await save("fixA-people-faces2", 1070, 820, 1330, 720); await b.close(); process.exit(0);
  }
  await shot("peopleA", 0, 0, W, H);
  await shot("peopleA-faces", 0, 820, 1200, 720);          // the left four faces of each row, 1:1
  await shot("peopleA-faces2", 1200, 820, 1200, 720);      // the right five
  await shot("peopleA-wet", 0, 1540, 1280, 800);
  await b.close();
}

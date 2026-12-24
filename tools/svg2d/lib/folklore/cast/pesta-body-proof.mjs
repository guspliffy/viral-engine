// Proof sheets of Pesta's bodies and tools (A2).   node tools/svg2d/lib/folklore/cast/pesta-body-proof.mjs <tools | bodies | frame0 | moves | hem | all> [--out dir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as PE from "../../legend-pe-look.mjs";
import * as PL from "../../legend-pe-plan.mjs";
import * as TL from "./pesta-tools.mjs";
import * as CL from "./pesta-cloth.mjs";
import * as BO from "./pesta-body.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/pesta/design/ref/", V = PL.VIEWS;
const arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/pesta/sheets";
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
const cell = (x, y, w, h, inner, name = "", vb = null, bg = PE.M.wallD) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ? vb.join(" ") : `0 0 ${w - 4} ${h - 4}`}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 7, y + 20) : "");
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${PE.defs()}<rect width="${W}" height="${H}" fill="#1c1524"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/pe-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
const kb = (s) => `${Math.round(s.length / 1024)} KB`;
const SHEETS = {
  async tools() {
    let s = ""; const w = 225, h = 400, F = [0, 0, 1080, 1920];
    PE.mood("hearth"); const B = V.DOOR_A.broom;
    [0, 0.2, 0.35, 0.5, 0.62, 0.75, 1, 1.35].forEach((u, i) => { const g = TL.turnBroom(u, B), b = TL.broom(g.pose, { t: u }); s += cell(i * w, 0, w, h, `<rect y="${B.floorY}" width="1080" height="400" fill="${PE.M.earth}"/>` + b.svg + g.grips.map((q) => `<rect x="${q.x - 9}" y="${q.y - 9}" width="18" height="18" fill="${PE.M.lit}"/>`).join(""), `turn ${u} ${i ? "" : kb(b.svg)}`, F, PE.M.wall); });
    const put = (i, r, name, inner, vb = F, bg) => { s += cell(i * w, h * r, w, h, inner, name, vb, bg); };
    ["hearth", "day", "home"].forEach((m, i) => { PE.mood(m); const bg = [PE.M.night2, PE.M.snow, PE.M.pine][i], b = TL.broom({ end: [300, 1700], tips: [420, 480] }, { t: 1, dust: i === 0 ? 1 : 0, rimCol: i === 2 ? PE.M.rimW : undefined }), r = TL.rake({ foot: [760, 1720], top: [740, 330] }, { view: "front", w: 520 }); put(i, 1, m, r.svg + b.svg, F, bg); });
    PE.mood("hearth"); put(3, 1, "planted", TL.rake({ foot: [420, 1600], top: [500, 260] }, { view: "planted", w: 620 }).svg, F, PE.M.earthD); put(4, 1, "down", TL.rake({ foot: [440, 1500], top: [900, 200] }, { view: "down", w: 700, pull: 1 }).svg, F, PE.M.earthD); put(5, 1, "beam", TL.rake(V.TEETH, { view: "beam", light: 0.8 }).svg, F, PE.M.night); const ab = TL.rake({ y: 900, x: V.ABOVE.teeth.x, w: 84 }, { view: "above", grooves: 0 }); put(6, 1, "above", ab.floor + ab.svg, F, PE.M.ash); put(7, 1, "shadow", TL.rake({ foot: [980, 1500], top: [380, 400] }, { view: "shadow", w: 620 }).svg, F, PE.M.wallL);
    PE.mood("day"); put(0, 2, "bundle BURY", TL.bundle(V.BURY.bundle, { snow: 1 }).svg, F, PE.M.snow); put(1, 2, "GIVE", TL.bundle(V.GIVE.bundle).svg, F, PE.M.snow); PE.mood("eve"); [0, 0.5, 1].forEach((q, i) => put(2 + i, 2, "KNOT open " + q, TL.bundle(V.KNOT.bundle, { open: q, rimCol: PE.M.rimW }).svg, [360, 760, 640, 1138], PE.M.pineD)); PE.mood("home"); put(5, 2, "cloth", TL.clothOpen({ ...V.EMPTY.cloth, sun: 1 }).svg, [0, 900, 1080, 1100], PE.M.straw); { const b = TL.broom({ mid: V.HANDS.broom.mid, l: 1370, rot: 180 }, { big: true, rimCol: PE.M.rimW }); put(6, 2, "HANDS big " + kb(b.svg), b.svg, F, PE.M.red); } PE.mood("night"); { const b = TL.broom({ end: [540, 3000], tips: [540, -100] }, { big: true, mass: 0, dust: 1, frost: 1, feather: 1, t: 1 }); put(7, 2, "TWIGS " + kb(b.svg), b.svg, F, PE.M.birch); }
    await sheet("her-tools", 8 * w, 3 * h, s, +(process.env.MAX ?? 1200));
  },
  async bodies() {   // every pose in the numbers of its view
    let s = "", i = 0; const w = 300, h = 533, FR = [0, 0, 1080, 1920], put = (mood, name, inner, vb = FR, bg) => { PE.mood(mood); const q = typeof inner === "function" ? inner() : inner; s += cell(i % 6 * w, Math.floor(i / 6) * h, w, h, q, name, vb, bg?.()); i++; }, gr = (y, c) => `<rect y="${y}" width="1080" height="1920" fill="${c}"/>`;
    put("hearth", "door step 0", () => doorSet() + BO.body("door", { t: 0.1, step: 0 }).svg + doorFront()); put("hearth", "door step 1", () => doorSet() + BO.body("door", { t: 1 }).svg + doorFront()); put("hearth", "door, rake down", () => doorSet() + BO.body("door", { t: 1, rake: "down" }).svg + doorFront(0)); put("dread", "stand3 (DOOR_B)", () => `<rect width="1080" height="1920" fill="${PE.M.pineD}"/><rect x="250" y="262" width="580" height="903" fill="${PE.M.snow}"/>` + BO.body("stand3", { t: 1 }).svg + `<rect y="1165" width="1080" height="800" fill="${PE.M.pineD}"/>` + doorFront(), FR);
    put("dread", "stand3 close, nod", () => BO.body("stand3", { t: 2, close: 1, nod: 0.5 }).svg, [150, 500, 420, 746], () => PE.M.snow); put("dread", "stand3 leave .6", () => BO.body("stand3", { t: 2, leave: 0.6 }).svg, [0, 400, 520, 924], () => PE.M.snow);
    for (const u of [0.05, 0.55, 0.95]) put("valley", "walk3 u " + u, () => { const z = BO.body("walk3", { t: u * 2.4, u }); return `<rect width="470" height="1920" fill="${PE.M.wallD}"/>` + gr(1100, PE.M.snow) + z.floor + z.svg; }, FR, () => PE.M.night2);
    put("valley", "walk4 side", () => { const z = BO.body("walk4", { t: 1, u: 0.35 }); return gr(1300, PE.M.snow) + z.floor + z.svg; }, FR, () => PE.M.night2); put("valley", "walk4 yaw 50", () => { const z = BO.body("walk4", { t: 1, u: 0.35, yaw: 50 }); return gr(1300, PE.M.snow) + z.floor + z.svg; }, FR, () => PE.M.night2); put("hearth", "skirtAbove (FALL)", () => BO.body("skirtAbove", { t: 1 }).svg + `<rect x="330" y="1010" width="650" height="320" fill="${PE.M.tableL}" opacity=".25"/>`, FR, () => PE.M.earth);
    put("hearth", "skirtWall 0", () => gr(1120, PE.M.earthD) + BO.body("skirtWall", { t: 1 }).svg); put("hearth", "skirtWall .6", () => gr(1120, PE.M.earthD) + BO.body("skirtWall", { t: 1, pull: 0.6 }).svg); put("hearth", "hemBack (THEFT)", () => gr(760, PE.M.earthD) + BO.body("hemBack", { t: 1, depth: 1 }).svg + doorFront(0).slice(0, 60) + "");
    await sheet("her-bodies", 6 * w, Math.ceil(i / 6) * h, s, +(process.env.MAX ?? 1200));
  },
  async moves() {   // 12 fps
    let s = ""; const N = 15, w = 130, h = 231, rows = [
      ["door: last half step, then THE GESTURE (from .4 s)", "hearth", (t) => doorSet() + BO.body("door", { t, step: t / 0.38, turn: (t - 0.4) / TL.TURN }).svg + `<rect x="968" width="86" height="1920" fill="${PE.M.tableD}"/><rect y="${V.DOOR_A.broom.floorY}" x="650" width="318" height="4" fill="${PE.M.lit}"/>`, 1, null],
      ["walk3, one stride and a bit", "valley", (t) => { const z = BO.body("walk3", { t, u: t / 2.4, close: Math.max(0, Math.sin(t * 5)) }); return `<rect y="1000" width="1080" height="1000" fill="${PE.M.snow}"/>` + z.floor + z.svg; }, 1, [150, 400, 750, 1333]],
      ["walk3, the second stride", "valley", (t) => { const z = BO.body("walk3", { t: t + 1.2, u: 0.5 + t / 2.4, close: Math.max(0, Math.sin(t * 5)) }); return `<rect y="1000" width="1080" height="1000" fill="${PE.M.snow}"/>` + z.floor + z.svg; }, 1, [250, 400, 750, 1333]],
      ["stand3: hand opens, closes, nod", "dread", (t) => `<rect width="1080" height="1920" fill="${PE.M.snow}"/>` + BO.body("stand3", { t, close: Math.max(0, Math.sin(t * 5.5)), nod: (t - 0.5) / 0.7 }).svg, 1, [130, 400, 600, 1066]],
      ["stand3: leave", "dread", (t) => `<rect width="1080" height="1920" fill="${PE.M.snow}"/>` + BO.body("stand3", { t: t + 1.2, leave: t / 1.5 }).svg, 1.3, [0, 330, 760, 1350]],
      ["walk4, side", "valley", (t) => BO.body("walk4", { t, u: t / 2.4 }).svg, 1, [0, 400, 1080, 1100]]];
    rows.forEach(([name, mood, f, k, vb], r) => { PE.mood(mood); for (let i = 0; i < N; i++) s += cell(i * w, r * (h + 4), w, h, f(i / 12 * k), i ? "" : name, vb ?? [0, 0, 1080, 1920], mood === "hearth" ? PE.M.wall : PE.M.night2); });
    await sheet("her-moves", N * w, rows.length * (h + 4), s, +(process.env.MAX ?? 1950));
  },
  async hem() {
    PE.mood("hearth"); let s = ""; const pr = (x, y, k) => (r, h, f) => [x + r * k, y - h * k + f * k * 0.12, k];
    [["bell", 0], ["knock .06 s", 0.06], ["knock .2 s", 0.2], ["knock .5 s", 0.5]].forEach(([n, q], i) => { const z = CL.skirt(pr(230, 620, 215), { t: 1 + q, belt: true, rim: 1, clack: [1], sw: 4.5 }); s += cell(i * 460, 0, 460, 700, z.svg, n + " " + kb(z.svg)); });
    s += cell(0, 700, 920, 480, ["spoon", "key", "mitten", "shoe", "horse"].map((k, i) => CL.thing(k, [90 + i * 175, 60], 290)).join(""), "one from every house", [0, 0, 916, 476], PE.M.skirt) + cell(920, 700, 920, 480, CL.hemBack({ x: 480, y: 420, w: 820, t: 1, swing: 6, only: "shoe", depth: 1 }).svg + CL.ash([[-40, 440, 30], [200, 452, 38], [500, 446, 44], [900, 456, 40]], {}), "hemBack + ash");
    await sheet("her-hem", 1840, 1180, s, +(process.env.MAX ?? 1200));
  },
  async frame0() {
    PE.mood("hearth"); const z = BO.body("door", { t: 1 }); let s = cell(0, 0, 900, 1600, img("pesta-big-v2.jpg", 0, 0, 1080), "the picture", [0, 0, 1080, 1920]) + cell(900, 0, 900, 1600, doorSet() + z.svg + doorFront(0), "DOOR_A " + kb(z.svg), [0, 0, 1080, 1920]) + cell(1800, 0, 900, 1600, doorSet() + BO.body("door", { t: 2, turn: 1.4 }, { talk: 0.3 }).svg + doorFront(), "turned, with the girl's place", [0, 0, 1080, 1920]);
    await sheet("her-frame0", 2700, 1600, s, +(process.env.MAX ?? 1600));
  },
};
SHEETS.zoom = async () => { PE.mood(process.env.MOOD ?? "hearth"); const ZW = +(process.env.ZW ?? 600), ZH = +(process.env.ZH ?? 1066); const J = eval(`(${process.env.Z})`); let s = ""; J.forEach(([name, inner, vb, bg], i) => { s += cell(i * ZW, 0, ZW, ZH, inner, name + " " + kb(inner), vb ?? [0, 0, 1080, 1920], bg ?? PE.M.wall); }); await sheet("zoom", ZW * J.length, ZH, s, +(process.env.MAX ?? 1200)); };
export { SHEETS, cell, img, sheet, lab };
// a stand-in for the room and the girl, only to judge the staging
const doorSet = () => { const D = V.DOOR_A.door; return `<rect width="1080" height="1920" fill="${PE.M.wallD}"/><rect y="1222" width="1080" height="700" fill="${PE.M.earthD}"/><rect x="${D.x0}" y="${D.y0}" width="${D.x1 - D.x0}" height="${D.y1 - D.y0}" fill="${PE.M.night2}"/><rect x="${D.x0 - 60}" y="190" width="${D.x1 - D.x0 + 120}" height="72" fill="${PE.M.beam}"/><rect x="${D.x0 - 60}" y="262" width="60" height="960" fill="${PE.M.beam}"/><rect x="${D.x1}" y="262" width="60" height="960" fill="${PE.M.beam}"/><rect x="${D.x0}" y="1165" width="${D.x1 - D.x0}" height="57" fill="${PE.M.beam}"/>`; };
const doorFront = (girl = 1) => `<rect width="1080" height="150" fill="${PE.M.tableD}"/><rect x="26" width="86" height="1920" fill="${PE.M.tableD}"/><rect x="968" width="86" height="1920" fill="${PE.M.tableD}"/>` + (girl ? `<ellipse cx="330" cy="1330" rx="185" ry="215" fill="${PE.M.hair}"/><path d="M90,1920Q110,1530 330,1520Q560,1530 580,1920Z" fill="${PE.M.dress}"/>` : "");
// ---- the gate board: every pose over its whole range.   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/cast/pesta-body-proof.mjs   (headcheck.mjs the same)
const Q0 = [], add = (id, du, f) => { const at = Q0.length ? Q0[Q0.length - 1].end : 0; Q0.push({ id, at, end: at + du, f }); };
add("door", 2, (t) => ["door", { t, step: t / 0.38, turn: (t - 0.4) / TL.TURN }]); add("stand3", 1.5, (t) => ["stand3", { t, close: Math.max(0, Math.sin(t * 5)), nod: (t - 0.4) / 0.8 }]); add("leave", 2, (t) => ["stand3", { t, leave: t / 2 }]); add("walk3", 2.4, (t) => ["walk3", { t, u: t / 2.4, close: Math.max(0, Math.sin(t * 5)) }]); add("walk4", 3, (t) => ["walk4", { t, u: t / 3 }]); add("walk4q", 3, (t) => ["walk4", { t, u: t / 3, yaw: 50 }]);
export const TIMELINE = Q0.map(({ id, at, end }) => ({ id, at, end })), DUR = Q0[Q0.length - 1].end;
export function draw(t) { PE.resetIds(); PE.mood("valley"); const s = Q0.find((q) => t >= q.at && t < q.end) ?? Q0[Q0.length - 1]; return `<svg viewBox="0 0 1080 1920">${PE.defs()}${BO.body(...s.f(t - s.at)).svg}</svg>`; }
if (process.argv[1]?.endsWith("pesta-body-proof.mjs")) for (const n of arg[0] === "all" ? Object.keys(SHEETS) : arg) await SHEETS[n]();

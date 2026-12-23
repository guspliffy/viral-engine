// Proof sheets of the Toyol in movement (A2).   node tools/svg2d/lib/folklore/cast/toyol-moves-proof.mjs <side | belly | fold | shadow | silhouettes | motion | zoom | all> [--out dir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as TY from "../../legend-toy-look.mjs";
import * as TP from "../../legend-toy-plan.mjs";
import * as TK from "./toyol-kit.mjs";
import * as TM from "./toyol-moves.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = new URL("../../../../../storyboards/series/legend/toyol/design/ref/", import.meta.url).pathname;
const arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/toyol/sheets";
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const cell = (x, y, w, h, inner, name = "", vb = [0, 0, 1080, 1920], bg = TY.M.wallD) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 7, y + 20) : "");
async function sheet(name, W, H, body, max = +(process.env.MAX ?? 1200)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${TY.defs()}<rect width="${W}" height="${H}" fill="#14131a"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/toym-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); rmSync(dir, { recursive: true }); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
const V = TP.VIEWS, kb = (s) => Math.round(s.length / 1024) + " KB";
const bed = (o = {}) => { const M = TY.M; return `<path d="M90 1190H930V1420H90Z" fill="${M.woodD}"/><path d="M90 1180H930V1260H90Z" fill="${M.sheet}" stroke="${TY.INK}" stroke-width="5"/><path d="M150 1190C200 1110 420 1090 620 1120 700 1100 760 1130 800 1140L830 1095 850 1110 840 1180 600 1190Z" fill="${o.flat ?? M.q3}" stroke="${TY.INK}" stroke-width="5"/>`; };
const S0 = (p, st = {}) => TM.toyolSide({ pose: p, ...(p === "foot" ? V.SIDE.toyFoot : V.SIDE.toyBent), t: 1, yaw: undefined, ...st });
const B0 = (v, st = {}) => TM.toyolBelly({ view: v, ...(v === "side" ? V.FLICK.heads.toy : { x: 560, y: 1000, k: 350 }), yaw: undefined, t: 1, ...st });
const inBed = (z, o) => z.behind + bed(o) + z.hands.farUnder + z.body + z.hands.farOver + z.front + z.hands.under + z.hands.over;
const SHEETS = {
  async silhouettes() { // every pose as a black shape on moon blue
    TY.mood("moon"); const bg = TY.M.night2, F = { flat: "#07080c" }, W = 300, H = 533, L = SIL(F); let s = ""; L.forEach(([n, f], i) => { s += cell((i % 6) * W, Math.floor(i / 6) * H, W, H, f(), n, undefined, bg); }); await sheet("toy-silhouettes", 6 * W, Math.ceil(L.length / 6) * H, s); },
  async zoom() { let s = "", i = 0; const L = process.env.ZOOM.split("|"), vb = process.env.VB ? process.env.VB.split(",").map(Number) : [0, 0, 1080, 1920], w = +(process.env.CW ?? 500), h = Math.round(w * vb[3] / vb[2]); for (const q of L) { const [mood, code] = q.split("~"); TY.mood(mood); const r = eval(code), z = typeof r === "string" ? r : r.svg; console.log(kb(z)); s += cell(i++ * w, 0, w, h, z, "", vb); } await sheet("zoom", w * L.length, h, s, 1500); },
};
const SIL = (F) => [
  ["side foot", () => S0("foot", F).svg], ["side foot knees up", () => S0("foot", { ...F, knees: [1, 1] }).svg], ["side bent", () => S0("bent", F).svg], ["bent step .4", () => S0("bent", { ...F, step: .4 }).svg], ["bent step 1", () => S0("bent", { ...F, step: 1, yaw: 0 }).svg], ["flip", () => S0("foot", { ...F, flip: true, x: 380 }).svg],
  ["belly front", () => B0("front", F).svg], ["belly front, pushes", () => B0("front", { ...F, reach: [560, 1500] }).svg], ["belly side", () => B0("side", F).svg], ["belly side, catches", () => B0("side", { ...F, reach: [600, 1480] }).svg],
];
void bed; void TK; void REF;
if (process.argv[1]?.endsWith("toyol-moves-proof.mjs")) for (const n of arg[0] === "all" ? Object.keys(SHEETS).filter((q) => q !== "zoom") : arg) await SHEETS[n]();

// Proof sheets of the Toyol in movement (A2).   node tools/svg2d/lib/folklore/cast/toyol-moves-proof.mjs <side | belly | fold | shadow | silhouettes | motion | zoom | all> [--out dir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as TY from "../../legend-toy-look.mjs";
import * as TP from "../../legend-toy-plan.mjs";
import * as TK from "./toyol-kit.mjs";
import * as TF from "./toyol-fold.mjs";
import * as TH from "../../legend-toy-house.mjs";
import { mamaLying } from "./ty-mama.mjs";
import * as FT from "./ty-feet.mjs";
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
const S0 = (p, st = {}) => TM.toyolSide({ pose: p, ...(p === "foot" ? { x: 835, y: 835, k: 270 } : V.SIDE.toyBent), t: 1, yaw: undefined, ...st });
const B0 = (v, st = {}) => TM.toyolBelly({ view: v, ...(v === "side" ? V.FLICK.heads.toy : { x: 560, y: 1000, k: 350 }), yaw: undefined, t: 1, ...st });
const inBed = (z, o) => z.behind + bed(o) + z.hands.farUnder + z.body + z.hands.farOver + z.front + z.hands.under + z.hands.over;
const jar = ([mx, my, mw], w, h) => { const M = TY.M, y1 = my + h, e = (y, rx, ry, f) => `<ellipse cx="${mx}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${TY.INK}" stroke-width="5"/>`; return `<path d="M${mx - mw * .6} ${my}C${mx - mw * .6} ${my + 40} ${mx - w / 2} ${my + 60} ${mx - w / 2} ${my + h * .45}C${mx - w / 2} ${y1 - 40} ${mx - w * .3} ${y1} ${mx} ${y1}S${mx + w / 2} ${y1 - 40} ${mx + w / 2} ${my + h * .45}C${mx + w / 2} ${my + 60} ${mx + mw * .6} ${my + 40} ${mx + mw * .6} ${my}Z" fill="${M.jar}" stroke="${TY.INK}" stroke-width="6"/>` + e(my, mw * .6, mw * .18, M.jarL) + e(my, mw * .5, mw * .15, "#0a0708"); };
const FO = (u, st = {}) => { const m = [540, 1245, 250], z = TF.toyolFold({ dir: "out", u, mouth: m, k: 430, t: 1 + u * 2.8, ...st }); return z.behind + (st.flat ? "" : jar(m, 330, 375)) + z.inside + z.front; };
const FI = (v, st = {}) => { const m = [540, 1325, 190], z = TF.toyolFold({ dir: "in", u: 1 - v, mouth: m, k: 330, x: 540, y: 780, floor: 1530, burn: TY.clamp(v * 8) * TY.clamp(1.3 - v), t: 1 + v * 1.1, ...st }); return z.behind + (st.flat ? "" : jar(m, 250, 290)) + z.inside + z.front; };
const SHW = (g, st = {}) => { const M = TY.M; let w = `<rect width="1080" height="1920" fill="${M.wall}"/>`; for (let i = 0; i < 9; i++) w += `<path d="M${i * 130 + 20} 0V1560" stroke="${M.wallD}" stroke-width="8"/>`; return w + TM.toyolShadow({ x: 430, y: 1560, ceilingY: 420, slope: 14, grow: g, t: 1 + g * 2.4, ...st }).svg + `<path d="M-10 300L1090 ${420 + 660 * .25}V-10H-10Z" fill="${M.beamD}"/><path d="M60 1560H760V1760H60Z" fill="${M.q1}"/>`; };
const NEAR = new Set(["FLOOR", "FLICK"]);
const room = (view, inner, o = {}, mid = "") => { const H = TH.room(view, 1, o); return H.out + H.back + (NEAR.has(view) ? H.mid + inner : inner + H.mid) + mid + (H.front ?? "") + (H.light ?? ""); };
const sideScene = (z, o = {}) => { const h = V.SIDE.heads.mom, m = mamaLying("side", { x: h.x, y: h.y, k: h.k, t: 1, state: o.state ?? 0, expr: o.expr, yaw: 0 }), f = FT.foot("side", { who: "mom", ...FT.SPOTS.side, dots: 1, t: 1 }), M = TY.M, b = m.at.blanket, x1 = 690; return room("SIDE", z.behind, {}, m.back + m.front + (o.held ? z.body : "") + z.hands.farUnder + (o.held ? z.hands.under : "") + f.svg + z.hands.farOver + `<path d="M${b[0][0]} ${b[0][1]}C${b[1][0]} ${b[1][1] - 20} 560 1085 ${x1} 1110C${x1 + 14} 1140 ${x1 + 4} 1180 ${x1 - 10} 1205L${b[0][0]} 1210Z" fill="${M.q3}" stroke="${TY.INK}" stroke-width="5"/>` + (o.held ? "" : z.body) + z.front + (o.held ? "" : z.hands.under) + z.hands.over + m.hands); };
const SHEETS = {
  async rooms() { let s = "", i = 0; const W = 420, H = 747, put = (mood, n, f) => { TY.mood(mood); s += cell((i % 4) * W, Math.floor(i / 4) * H, W, H, f(), n); i++; };
    put("lamp", "SIDE 5 foot", () => sideScene(S0("foot", { pitch: 20, jaw: .3 }), { held: true })); put("moon", "SIDE 19 bent", () => sideScene(S0("bent", { pitch: 14 }), { expr: "asleep", state: 2 })); put("moon", "SIDE 19 step 1", () => sideScene(S0("bent", { step: 1, yaw: 0 }), { state: 2 }));
    put("lamp", "JAR 6", () => { const m = TP.CAMS.JAR ? V.JAR.mouth : 0, z = TF.toyolFold({ dir: "out", u: .8, mouth: [...m, 230], k: 430, t: 3 }); return room("JAR", z.behind + jar([...m, 230], 330, 375) + z.inside + z.front); });
    put("moon", "FLOOR 23", () => room("FLOOR", B0("front", { reach: [560, 1480], pitch: 16 }).svg)); put("moon", "FLICK 24", () => room("FLICK", B0("side", { reach: [600, 1500], pitch: 12 }).svg)); put("sun", "JARW 15", () => room("JARW", FI(.1))); put("cold", "WALL 13", () => room("WALL", TM.toyolShadow({ x: 430, y: 1560, ceilingY: 420, grow: 1, t: 3 }).svg));
    await sheet("toy-rooms", 4 * W, 2 * H, s, +(process.env.MAX ?? 1500)); },
  async shadow() { TY.mood("cold"); let s = ""; const W = 260, H = 462; for (let i = 0; i < 7; i++) s += cell(i * W, 0, W, H, SHW(i / 6), "grow " + (i / 6).toFixed(2)); await sheet("toy-shadow", 7 * W, H, s); },
  async fold() { let s = ""; const W = 200, H = 356; TY.mood("lamp"); for (let i = 0; i < 12; i++) s += cell((i % 12) * W, 0, W, H, FO((i + 1) / 12), "out " + ((i + 1) / 12).toFixed(2)); TY.mood("sun"); for (let i = 0; i < 12; i++) s += cell(i * W, H, W, H, FI(i / 11.5), "in " + (1 - i / 11.5).toFixed(2)); await sheet("toy-fold", 12 * W, 2 * H, s, +(process.env.MAX ?? 1600)); },
  async side() { let s = "", i = 0; const W = 360, H = 480, vb = [0, 330, 1080, 1440], put = (mood, n, f) => { TY.mood(mood); s += cell((i % 5) * W, Math.floor(i / 5) * H, W, H, f(), n, vb); i++; }, A = (st) => sideScene(S0("foot", { pitch: 22, ...st }), { held: true }), B = (st, o = {}) => sideScene(S0("bent", { pitch: 14, ...st }), { state: 2, ...o });
    put("lamp", "foot (5)", () => A({ jaw: 0 })); put("lamp", "foot, knees up, jaw", () => A({ knees: [1, 0], jaw: .5 })); put("moon", "bent (19)", () => B({})); put("moon", "near hand draws the blanket", () => B({ armN: { to: [660, 1120], hand: "lift", ang: 160 } })); put("moon", "pats it flat", () => B({ armN: { to: [700, 1120], hand: "flat", ang: 170 } }));
    put("moon", "yaw -30", () => B({ yaw: -30, pitch: 6 })); put("moon", "yaw 0", () => B({ yaw: 0, pitch: 0 })); put("moon", "step .25", () => B({ yaw: 0, pitch: 0, step: .25 })); put("moon", "step .6", () => B({ yaw: 0, pitch: 0, step: .6 })); put("moon", "step 1", () => B({ yaw: 0, pitch: 0, step: 1 })); await sheet("toy-side", 5 * W, 2 * H, s); },
  async belly() { let s = "", i = 0; const W = 360, H = 400, put = (n, view, z, vb) => { s += cell((i % 5) * W, Math.floor(i / 5) * H, W, H, room(view, z.svg), n, vb); i++; }, F = (n, st) => put(n, "FLOOR", B0("front", { pitch: 16, ...st }), [0, 480, 1080, 1200]), G = (n, st) => put(n, "FLICK", B0("side", { pitch: 12, ...st }), [360, 780, 720, 800]); TY.mood("moon");
    F("front: rest", {}); F("push [560,1500]", { reach: [560, 1500] }); F("push [430,1400]", { reach: [430, 1400] }); F("push [680,1560]", { reach: [680, 1560] }); F("toes twitch, knee up", { twitch: .25, knees: [0, 1] }); G("side: rest", {}); G("catch [700,1500]", { reach: [700, 1500] }); G("catch [560,1500]", { reach: [560, 1500] }); G("catch [460,1480]", { reach: [460, 1480] }); G("sun: burn 1, curl .8", { burn: 1, curl: .8 }); await sheet("toy-belly", 5 * W, 2 * H, s); },
  async motion() { let s = ""; const N = 14, W = 172, H = 215, row = (r, mood, name, f, dt, vb) => { TY.mood(mood); for (let i = 0; i < N; i++) s += cell(i * W, r * H, W, H, f(i * dt), i ? "" : name, vb); }, sn = TM.snapTo, D = 1 / 12;
    row(0, "moon", "19: head turns, 8 f later the step", (t) => S0("bent", { t, yaw: sn(t, [[0, -60], [.17, 0]], 5), pitch: sn(t, [[0, 14], [.17, 0]], 5), step: TY.clamp((t - .3) / .78) }).svg, D, [60, 330, 1020, 1275]);
    row(1, "moon", "23: pushes the marble", (t) => { const u = TY.clamp((t - .3) / .5), m = [540 + 90 * u * u, 1500 + 60 * u * u]; return B0("front", { t, pitch: 16, look: [.2, .8], knees: [0, sn(t, [[0, 0], [.6, 1]], 4)], twitch: (t - .8) / .3, reach: [540 + 60 * Math.min(1, u * 1.4), 1440 + 40 * Math.min(1, u * 1.4)] }).svg + `<circle cx="${m[0]}" cy="${m[1]}" r="42" fill="${TY.M.glassB}" stroke="${TY.INK}" stroke-width="5"/>`; }, D, [0, 450, 1080, 1350]);
    row(2, "sun", "15: folds in, 1.1 s", (t) => FI(TY.clamp(t / 1.1)), D, [0, 270, 1080, 1350]); await sheet("toy-moves-motion", N * W, 3 * H, s, +(process.env.MAX ?? 1600)); },
  async silhouettes() { // every pose as a black shape on moon blue
    TY.mood("moon"); const bg = TY.M.night2, F = { flat: "#07080c" }, W = 300, H = 533, L = SIL(F); let s = ""; L.forEach(([n, f], i) => { s += cell((i % 6) * W, Math.floor(i / 6) * H, W, H, f(), n, undefined, bg); }); await sheet("toy-silhouettes", 6 * W, Math.ceil(L.length / 6) * H, s); },
  async zoom() { let s = "", i = 0; const CN = +(process.env.CN ?? 99), L = process.env.ZOOM.split("|"), vb = process.env.VB ? process.env.VB.split(",").map(Number) : [0, 0, 1080, 1920], w = +(process.env.CW ?? 500), h = Math.round(w * vb[3] / vb[2]); for (const q of L) { const [mood, code] = q.split("~"); TY.mood(mood); const r = eval(code), z = typeof r === "string" ? r : r.svg; console.log(kb(z)); s += cell((i % CN) * w, Math.floor(i / CN) * h, w, h, z, code.length < 12 ? code : "", vb); i++; } await sheet("zoom", w * Math.min(CN, L.length), h * Math.ceil(L.length / CN), s, 1500); },
};
const SIL = (F) => [
  ["side foot", () => S0("foot", F).svg], ["side foot knees up", () => S0("foot", { ...F, knees: [1, 1] }).svg], ["side bent", () => S0("bent", F).svg], ["bent step .4", () => S0("bent", { ...F, step: .4 }).svg], ["bent step 1", () => S0("bent", { ...F, step: 1, yaw: 0 }).svg], ["flip", () => S0("foot", { ...F, flip: true, x: 230 }).svg],
  ["belly front", () => B0("front", F).svg], ["belly front, pushes", () => B0("front", { ...F, reach: [560, 1500] }).svg], ["belly side", () => B0("side", F).svg], ["belly side, catches", () => B0("side", { ...F, reach: [600, 1480] }).svg],
];
void bed; void TK; void REF;
if (process.argv[1]?.endsWith("toyol-moves-proof.mjs")) for (const n of arg[0] === "all" ? Object.keys(SHEETS).filter((q) => q !== "zoom") : arg) await SHEETS[n]();

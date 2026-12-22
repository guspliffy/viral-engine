// Proof sheets of D2's parts.   node tools/svg2d/lib/folklore/cast/mnn-feet-proof.mjs <petals | close | climb | legs | ash | props | shadow | sizes> [outdir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as MN from "../../legend-mnn-look.mjs";
import { petals } from "./mnn-petals.mjs";
import * as MP from "../../legend-mnn-plan.mjs";
import { foot, climb } from "./mnn-feet.mjs";
import { legs, legsShadow, legShadowWall } from "./mnn-legs.mjs";
import * as PR from "../../legend-mnn-props.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), { chromium } = require("playwright");
const REF = "/home/user/viral-engine/storyboards/series/legend/manananggal/design/ref/", { M, E } = MN;
const which = process.argv[2] ?? "close", OUT = process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/manananggal/sheets";
const lab = (s, x, y, z = 22) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
// a crop [x, y, w, h] in key px (675 wide refs) shown at X, Y with width W
const crop = (f, [cx, cy, cw, ch], X, Y, W) => `<svg x="${X}" y="${Y}" width="${W}" height="${W * ch / cw}" viewBox="${cx} ${cy} ${cw} ${ch}"><image href="file://${REF}${f}.jpg" width="675"/></svg>`;
const kb = (s) => Math.round(s.length / 1024) + " KB";
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${MN.defs()}<rect width="${W}" height="${H}" fill="${M.skyA}"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/mf-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, kb(svg));
}
const yard = (w = 1080, h = 1920, y = 1130) => rect(0, 0, w, h, M.under) + rect(0, y, w, h - y, M.ground) + `<path d="M0 ${y}H${w}V${y + 46}Q${w / 2} ${y + 90} 0 ${y + 30}Z" fill="${M.groundD}"/>`;
const win = (body, X, Y, W, H, vb) => `<svg x="${X}" y="${Y}" width="${W}" height="${H}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
const fps = (n, cols, w, h, vb, f) => { let s = ""; for (let i = 0; i < n; i++) s += win(f(i), (i % cols) * (w + 6), Math.floor(i / cols) * (h + 6), w, h, vb); return s; };
const SHEETS = {
  async climb() {   // 2.4 s at 12 fps, both casts, the last picture beside key-I8
    let s = ""; ["lamp", "sun"].forEach((m, j) => { MN.mood(m); const A = j ? { still: "nanay", mover: "yellow" } : {}; s += `<g transform="translate(0 ${j * 690})">` + fps(29, 10, 194, 224, "80 460 1000 1154", (i) => { MN.resetIds(); const u = i / 28; return `<g>${(yard() + climb(u, { ...A, t: i / 12 }).svg).replaceAll("mn", `c${j}_${i}_`)}</g>` + `<text x="100" y="530" font-family="sans-serif" font-size="54" fill="#fff">${u.toFixed(2)}</text>`; }) + `</g>`; });
    s += crop("key-I8", [330, 700, 345, 398], 1800, 460, 194) + crop("key-I8", [330, 700, 345, 398], 1800, 1150, 194); await sheet("feet-climb", 1994, 1376, s, 1200);
  },
  async ash() {
    MN.mood("deep"); const s = fps(30, 10, 200, 300, "370 690 640 960", (i) => { MN.resetIds(); const a = i / 29; return (rect(0, 0, 1080, 1920, M.skyA) + rect(0, 1430, 1080, 490, M.ground) + legs({ ring: [690, 930], foot: [690, 1560], k: 270, t: i / 12, grey: Math.min(1, a / .25), ash: Math.max(0, (a - .22) / .78), petals: { salt: 1 } }).svg).replaceAll("mn", `c${i}_`); });
    await sheet("feet-ash", 2054, 912, s, 1200);
  },
  async ashbig() { MN.mood("deep"); await sheet("ashbig", 1500, 760, [.42, .62, 1].map((a, i) => { MN.resetIds(); return win((rect(0, 0, 1080, 1920, M.skyA) + rect(0, 1430, 1080, 490, M.ground) + legs({ ring: [690, 930], foot: [690, 1560], k: 270, t: a * 2, grey: 1, ash: a, petals: { salt: 1 } }).svg).replaceAll("mn", `c${i}_`), i * 500, 0, 494, 760, "390 880 620 954"); }).join(""), 1100); },
  async shadow() { MN.resetIds(); MN.mood("lamp"); let s = rect(0, 0, 1500, 800, M.ground) + legsShadow({ x: 520, y: 700, k: 330, t: .3 }) + rect(780, 0, 720, 800, M.wall) + legShadowWall({ x: 1150, y: 130, k: 280 }); await sheet("feet-shadow", 1500, 800, s, 900); },
  async legs() {
    MN.resetIds(); MN.mood("lamp"); let s = rect(0, 640, 2100, 230, M.groundD) + rect(0, 1390, 2100, 260, M.groundD) + crop("manananggal-sheet", [420, 460, 175, 425], 10, 20, 300) + crop("key-I7", [220, 725, 215, 395], 10, 880, 330); const A = (o, x, y, n, h = 520) => { const l = legs({ k: 215, ring: [x, y - h], foot: [x, y], t: 1, ...o }); s += l.svg + lab(n + " " + kb(l.svg), x - 130, y + 85); };
    A({}, 500, 720, "stand"); A({ face: 1, t: 3 }, 820, 720, "face 1"); A({ state: "feel", u: 1, t: .7 }, 1150, 720, "feel"); A({ state: "flinch", u: .14 }, 1470, 720, "flinch"); A({ grey: .55, petals: { salt: 1 } , smokeRim: .8 }, 1840, 720, "grey .55 smoke", 480);
    A({ kind: "mateo" }, 530, 1480, "mateo", 510); A({ kind: "mateo", yellow: true, wear: true, t: 2 }, 850, 1480, "yellow + anklet", 510); A({ kind: "mateo", yellow: true, wear: true, state: "walk", u: .22 }, 1000, 1480, "walk .22", 510); A({ kind: "mateo", yellow: true, wear: true, state: "walk", u: .72 }, 1420, 1480, "walk .72", 510);
    s += win(rect(0, 0, 1080, 1920, M.under) + rect(0, 1560, 1080, 360, M.ground) + legs({ ring: [878, 905], foot: [800, 1700], near: { x: 690, y: 1735, heel: 0 }, k: 300, t: .2 }).svg, 1740, 900, 340, 700, "560 780 520 1070") + lab("shot 1 (LEGS view)", 1740, 1630);
    await sheet("feet-legs", 2100, 1650, s);
  },
  async close() {
    MN.resetIds(); MN.mood("lamp"); let s = rect(0, 0, 2000, 1900, M.ground); const F = (o, n) => { const f = foot({ t: 1, hem: .35, ...o }); s += f.svg + lab(n + " " + kb(f.svg), o.x - 200, o.y + 70, 24); return f; };
    s += crop("key-I1", [330, 850, 160, 280], 10, 10, 330);
    s += crop("key-I8", [345, 850, 260, 260], 1660, 1290, 330) + lab("key-I8", 1670, 1640); { const f = foot({ x: 1450, y: 1720, len: 290, view: "top34", toes: { name: "curlRound", u: 1 }, free: true, shin: [1530, 1440], hem: .25, t: 1 }), [gx, gy] = f.at.grip; s += f.shadow + `<g transform="translate(${gx} ${gy}) rotate(${f.at.gripAng + 180})"><path d="M200 -30Q60 -20 -62 -15Q-88 0 -62 15Q60 22 200 36Z" fill="${M.skin}" stroke="${E.ink}" stroke-width="7"/></g>` + f.back + f.front + lab("curlRound, finger at at.grip", 1300, 1790, 24); }
    F({ x: 620, y: 540, len: 400, view: "top34", shin: [760, 140], dirt: .4 }, "tala top34"); F({ x: 1130, y: 540, len: 400, view: "side", shin: [1270, 150] }, "tala side"); F({ x: 1700, y: 540, len: 400, view: "front", shin: [1700, 150] }, "tala front");
    F({ x: 330, y: 1130, len: 380, who: "nanay", view: "top34", shin: [440, 770] }, "nanay top34"); F({ x: 850, y: 1130, len: 380, who: "nanay", view: "side", face: 1, foot: "R", shin: [720, 780] }, "nanay side R"); F({ x: 1320, y: 1130, len: 380, who: "mateo", view: "side", foot: "R", shin: [1430, 780] }, "mateo side R"); F({ x: 1770, y: 1130, len: 380, who: "yellow", view: "top34", shin: [1850, 760] }, "yellow top34");
    const T = [["flinch", .1, 0], ["flinch", .3, 0], ["feel", 1, .5], ["spread", 1, 0], ]; T.forEach(([n, u, t], i) => F({ x: 190 + i * 325, y: 1720, len: 290, view: i % 2 ? "side" : "top34", toes: { name: n, u, t }, free: n === "curlRound", spread: n === "spread" ? 1 : 0, shin: [270 + i * 325, 1440], hem: .25, heel: n === "feel" ? 18 : 0 }, n + " " + u));
    await sheet("feet-close", 2000, 1900, s);
  },
  async climb1() { MN.resetIds(); MN.mood("lamp"); let s = ""; [.3, .5, .64, .8].forEach((u, i) => { const c = climb(u); s += win(yard() + c.svg, (i % 2) * 560, (i >> 1) * 520, 550, 510, "100 560 980 900") + lab("u " + u + " " + kb(c.svg), (i % 2) * 560 + 10, (i >> 1) * 520 + 30); }); await sheet("climb1", 1120, 1040, s); },
  async petals() {
    MN.resetIds(); MN.mood("lamp"); let s = crop("manananggal-sheet", [430, 465, 160, 80], 20, 20, 480) + crop("manananggal-sheet", [245, 270, 160, 120], 520, 20, 400);
    const show = (o, x, y, n) => { const p = petals({ x, y, w: 330, t: 1, ...o }); s += p.back + p.front + lab(n + " " + kb(p.back + p.front), x - 160, y + (o.edge === "bud" ? -30 : 70)); };
    show({}, 220, 520, "ring"); show({ search: 1, t: 2.2 }, 640, 520, "search"); show({ open: 1 }, 1060, 520, "open"); show({ edge: "bud" }, 1160, 60, "bud"); show({ edge: "bud", search: 1, open: .3 }, 1160, 640, "bud search");
    show({ view: "above" }, 220, 860, "above shut"); show({ view: "above", open: .5, salt: .3 }, 640, 860, "above .5 salt .3"); show({ view: "above", open: 1, salt: 1 }, 220, 1180, "above 1 salt 1"); show({ shrivel: 1, salt: .6 }, 640, 1180, "shrivel"); show({ clench: 1 }, 1060, 1180, "clench");
    await sheet("feet-petals", 1400, 1280, s);
  },
  async props() {
    MN.resetIds(); MN.mood("lamp"); let s = rect(0, 0, 1500, 1500, M.under) + rect(0, 420, 1500, 90, M.groundD) + rect(0, 860, 1500, 110, M.groundD) + rect(0, 1330, 1500, 170, M.groundD); const A = (o, n, k = "svg") => { s += (typeof o === "string" ? o : o[k]); };
    A(PR.anklet({ x: 130, y: 120, w: 170, t: 1 })); A(PR.anklet({ x: 130, y: 270, w: 150, flat: .75, gap: 1, ang: -25, swing: 14, t: 2 })); A(PR.anklet({ x: 130, y: 450, w: 150, flat: .36, lie: true })); s += lab("anklet: worn, open in fingers, lying", 10, 545);
    for (let i = 0; i < 5; i++) { const u = [0, .35, .62, .8, .9][i], x = 330 + i * 150, a = PR.ankletClose({ ankle: [x, 190], w: 96, u, t: u * 2 }); s += a.back + `<path d="M${x - 38} 90H${x + 38}V300H${x - 40}Z" fill="${M.skin}" stroke="${E.ink}" stroke-width="4"/>` + a.front; }
    s += lab("ankletClose", 330, 340); for (let i = 0; i < 9; i++) A(PR.ankletFall({ from: [330 + i * 85, 350], ground: 465, w: 60, dx: 10, u: i / 8, t: i / 8 })); s += lab("ankletFall", 330, 545);
    A(PR.oilLamp({ x: 1300, y: 450, h: 340, t: .4 })); s += lab("lamp", 1260, 545);
    const b = PR.saltBowl({ x: 170, y: 660, w: 230 }); A(b); const c = PR.saltBowl({ x: 520, y: 640, w: 230, tilt: 38, fill: .8 }); A(PR.pour({ from: c.at.lip, ground: 910, u: .5, t: .7, w: 26 })); A(c); A(PR.saltBowl({ x: 860, y: 670, w: 230, tilt: -12, fill: 0 }));
    for (let i = 0; i < 6; i++) A(PR.grains({ from: [1030 + i * 80, 620], ground: 900, u: .15 + i * .17, r: 8, spread: 30 })); s += lab("bowl full / pour / empty; three grains fall + hop", 20, 1010);
    A(PR.saltSack({ x: 190, y: 1360, w: 300, dent: 0 })); A(PR.emptySack({ x: 500, y: 1080, w: 260, t: .6, sway: .3 })); A(PR.ashHeap({ x: 860, y: 1400, w: 400 })); A(PR.ashFall({ x: 860, y0: 1080, y1: 1330, w: 220, t: .4 })); A(PR.smoke({ x: 1270, y: 1400, w: 330, h: 380, t: 1.3 }));
    s += lab("sack, empty sack, ash heap + fall, smoke", 20, 1470); await sheet("feet-props", 1500, 1500, s);
  },
};
if (!process.argv[1]?.endsWith("mnn-feet-proof.mjs")) {} else if (which === "all") for (const k of ["petals", "close", "climb", "legs", "ash", "props", "shadow"]) await SHEETS[k](); else await SHEETS[which]();

// Proof sheets of the driver and his car.   node tools/svg2d/lib/folklore/cast/bv-driver-proof.mjs <painting | zoom | window | arm | hands | car | motion | all> [--out dir]
// Also a board for limbgate / headcheck / motioncheck: TIMELINE + draw(t).
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as BV from "../../legend-bv-look.mjs";
import * as BP from "../../legend-bv-plan.mjs";
import * as CAR from "../../legend-bv-car.mjs";
import * as CK from "../../legend-bv-clock.mjs";
import * as DR from "./bv-driver.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/black-volga/design/ref/", V = BP.VIEWS;
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${s}</text>`;
const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
const bgOut = () => `<rect x="-999" y="-999" width="4000" height="4000" fill="${BV.M.sky}"/><rect x="-999" y="560" width="4000" height="700" fill="${BV.M.sky2}"/><rect x="-999" y="1260" width="4000" height="2000" fill="${BV.M.snow}"/>`;
const cell = (x, y, w, h, inner, name = "", vb = [0, 0, 1080, 1920]) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMid slice">${inner}</svg>` + (name ? lab(name, x + 6, y + 18, 15) : "");
const kb = (s) => Math.round(s.length / 1024) + " KB";
// ---------------------------------------------------------------- the shots
export const hook = ({ open = 1, talk = 0.75, t = 1, arm31 = true, cog = 0 } = {}) => {
  const c = CAR.car({ win: V.HOOK.win, open, t, roof: V.HOOK.roof, dials: 0.7 }), a = arm31 ? DR.arm({ ...V.HOOK.arm31, slip: 1, wear: "hers", t, shade: { dx: 74, dy: 34, y1: 1700 }, hand: { pose: "hang", to: "reach", u: 0.5, L: 330, side: -1, ang: 82, broad: 1.5 } }) : { back: "", front: "" };
  const f = open > 0.03 && arm31 ? DR.face({ x: 388, top: 690, bottom: c.at.edge, open, full: 545, talk, cog, t }) : "";
  const h = arm31 ? { back: "", front: "" } : DR.hand({ pose: "over", x: 420, y: c.at.edge, w: 190, L: 280 });
  return { svg: c.inside + f + a.back + h.back + c.glass + c.body + a.front + h.front, parts: { face: f, car: c.inside + c.glass + c.body, arm: a.back + a.front } };
};
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${BV.defs()}<rect width="${W}" height="${H}" fill="#222840"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/bv-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, kb(svg) + " svg");
}
let OUT = "/mnt/project-files/videos/folklore-legend/black-volga/sheets";
const SHEETS = {
  async hands() {
    BV.resetIds(); BV.mood("eve"); let s = ""; const W = 400, H = 400, wall = (c) => `<rect x="-999" y="-999" width="4000" height="4000" fill="${c}"/>`, w = wall(BV.M.block), M = BV.M;
    const C = (i, name, inner, vb = [0, 0, 400, 400]) => { s += cell((i % 5) * W, Math.floor(i / 5) * H, W, H, inner, name, vb); };
    const c1 = CAR.car({ win: V.HOOK.win, open: 0.16, t: 0, roof: V.HOOK.roof }), ov = (o) => { const h = DR.hand({ pose: "over", x: 410, y: c1.at.edge, w: 175, L: 290, ...o }); return c1.inside + h.back + c1.glass + c1.body + h.front; };
    C(0, "over (HOOK)", ov({}), [130, 640, 520, 520]); C(1, "over, curl half", ov({ curl: [1, 0.7, 0.35, 0.1] }), [130, 640, 520, 520]); C(2, "over ang 50: towards her", ov({ ang: 48 }), [180, 640, 520, 520]);
    const f = (pose, o = {}) => { const h = DR.hand({ pose, x: 90, y: 90, L: 270, ang: 45, side: 1, ...o }); return w + h.back + h.front; };
    C(3, "hang", f("hang", { x: 200, y: 70, ang: 95, L: 290 })); C(4, "unroll", f("unroll", { from: [-90, 20] })); C(5, "still", f("still", { x: 70, y: 210, ang: 8, L: 300 })); C(6, "still > feel .6", f("still", { to: "feel", u: 0.6, x: 60, y: 170, ang: 20, L: 300 })); C(7, "feel", f("feel", { x: 70, y: 150, ang: 25, L: 300 }));
    C(8, "tapGlass", w + `<circle cx="280" cy="300" r="60" fill="${M.face}"/>` + (() => { const h = DR.hand({ pose: "tapGlass", ang: 30, L: 300, tipAt: { f: 0, x: 280, y: 290 } }); return h.back + h.front; })()); C(9, "pinch", w + `<path d="M400 300L300 240L250 270L400 400Z" fill="${M.green}"/>` + (() => { const h = DR.hand({ pose: "pinch", ang: 35, L: 330, from: [-100, 0], tipAt: { f: "pinch", x: 285, y: 262 } }); return h.back + h.front; })());
    C(10, "push", f("push", { x: 60, y: 330, ang: -40, L: 330, side: -1 })); C(11, "trail lod 1", f("trail", { x: 170, y: 170, ang: 20, L: 70, lod: 1, from: [130, 150] }), [100, 100, 200, 200]);
    const ar = (o) => { const h = DR.hand({ pose: "ring", x: 560, y: 1080, rot: 12, R: 95, ...o }); return w + h.back + `<g transform="translate(560 1080) rotate(12)"><path d="M-400 -80Q0 -100 600 -96L600 96Q0 100 -400 80Z" fill="${M.skin}" stroke="${BV.INK}" stroke-width="6"/><circle r="105" fill="${M.face}" stroke="${BV.INK}" stroke-width="7"/></g>` + h.front; };
    C(12, "ring close 0", ar({ close: 0 }), [210, 560, 740, 740]); C(13, "ring .5", ar({ close: [1, 0.7, 0.35, 0.1] }), [210, 560, 740, 740]); C(14, "ring 1", ar({ close: 1 }), [210, 560, 740, 740]);
    const ed = (out, dir) => { const h = DR.hand({ pose: "edge", x: 200, y: 200, dir, L: 300, out }); return wall(M.wall) + (dir > 0 ? `<rect x="-99" y="-9" width="299" height="500" fill="${M.hole}"/>` : `<rect x="200" y="-9" width="299" height="500" fill="${M.hole}"/>`) + h.back + (dir > 0 ? `<rect x="200" y="-9" width="70" height="500" fill="${M.door}" stroke="${BV.INK}" stroke-width="4"/>` : `<rect x="-99" y="-9" width="299" height="500" fill="${M.door}" stroke="${BV.INK}" stroke-width="4"/>`) + h.front; };
    C(15, "edge, one by one", ed([1, 0.6, 0.25, 0], 1)); C(16, "edge", ed(1, -1)); BV.mood("warm"); C(17, "shadowHand 1 / .4", wall(BV.M.wallL) + DR.shadowHand({ x: 90, y: 330, L: 290, ang: -50 }) + DR.shadowHand({ x: 300, y: 380, L: 170, ang: -80, open: [1, 0.6, 0.3, 0, 0.5] })); BV.mood("eve");
    const cl = CK.watch(21, 10, 14, { x: 540, y: 1080, r: 300, rot: 24 }); C(18, "lay press 1", w + cl + DR.hand({ pose: "lay", x: 470, y: 1010, press: 1 }).front, [0, 540, 1080, 1080]); C(19, "lay press 0", w + cl + DR.hand({ pose: "lay", x: 470, y: 1010, press: 0 }).front, [0, 540, 1080, 1080]);
    await sheet("driver-hands", W * 5, H * 4, s, 1500);
  },
  async zoom() { BV.resetIds(); let s = ""; const put = (i, m, f, vb) => { BV.mood(m); s += cell(i * 440, 0, 440, 700, f(), "", vb); };
    put(0, "dusk", () => bgOut() + hook({ t: 2 }).svg, [130, 1220, 240, 384]); put(1, "eve", () => windowShot(0.35), [240, 660, 420, 672]); put(2, "eve", () => { const c = CAR.inCar({ win: V.INCAR.win, open: 0.42, t: 1, dials: 0.5 }), h = DR.hand({ pose: "over", x: 560, y: c.at.edge, w: 330, L: 560, tap: [0, 1, 0, 0], black: false }); return bgOut() + c.glass + c.body + h.front; }, [200, 640, 760, 1216]); put(3, "eve", () => wallR(BV.M.block) + DR.hand({ pose: "still", x: 60, y: 420, ang: 8, L: 560 }).front, [0, 0, 640, 1024]); put(4, "stair", () => wallR(BV.M.wood) + DR.shoes({ view: "back", L: 250, R: 830, y: 1560, w: 330, top: 760 }), [0, 760, 1080, 940]);
    await sheet("zoom", 2200, 700, s, 1600); },
  async arm() {
    BV.resetIds(); BV.mood("morning"); let s = ""; const wall = (c) => `<rect x="-999" y="-999" width="4000" height="4000" fill="${c}"/>`, W = 440, H = 782;
    const armShot = (out, slip) => { const c = CAR.car({ win: V.ARM.win, open: 0.5, t: 0.3 }), a = DR.arm({ ...V.ARM.arm, out, slip, t: 2, hand: { pose: "reach", L: 600, broad: 1.6, grow: 1.35, ang: 50 } }); return bgOut() + c.inside + a.back + c.glass + c.body + a.front; };
    s += cell(0, 0, W, H, armShot(0.55, 0.1), "ARM out .55 slip .1") + cell(W, 0, W, H, armShot(1, 1), "ARM out 1 slip 1"); BV.mood("eve");
    const ab = DR.arm({ ...V.ARMBIG.arm, t: 2, hand: { pose: "hang", ang: 122, L: 1350, broad: 1.6 } }), d0 = ab.at.dials[0], pu = DR.hand({ pose: "push", L: 1150, ang: 214, side: 1, spread: 0.3, tipAt: { f: 1, x: d0.x - d0.r * 0.1, y: d0.y + d0.r * 0.98 } }); s += cell(2 * W, 0, W, H, wall(BV.M.carD) + ab.back + ab.front + pu.front, "ARMBIG"); console.log("ARMBIG", kb(ab.front), "ARM", kb(armShot(1, 1)));
    BV.mood("cold"); const th = DR.arm({ ...V.THROAT.arm, t: 2, hand: { pose: "still", L: 430, ang: 16 } }); s += cell(0, H, W, H, wall(BV.M.wall) + `<rect x="0" y="300" width="210" height="1700" fill="${BV.M.hole}"/><circle cx="730" cy="850" r="190" fill="${BV.M.skin}" opacity=".5"/>` + th.back + th.front, "THROAT"); BV.mood("dusk");
    s += cell(W, H, W, H, bgOut() + hook({ t: 2 }).svg, "HOOK 31, dusk"); BV.mood("cold");
    { const h = DR.hand({ pose: "edge", x: 300, y: 1000, dir: 1, L: 430, arm: true }), a = DR.arm({ from: [-120, 640], elbow: [70, 720], wrist: h.at.wrist, w: 78, t: 2, dark: 0.75 }); s += cell(3 * W, 0, W, H, wall(BV.M.wall) + `<rect x="0" y="300" width="300" height="1700" fill="${BV.M.hole}"/>` + a.back + a.front + h.back + `<rect x="300" y="300" width="60" height="1700" fill="${BV.M.door}" stroke="${BV.INK}" stroke-width="5"/>` + h.front, "HALL"); } BV.mood("eve"); s += cell(3 * W, H, W, H, armShot(0.6, 1), "ARM u .6"); BV.mood("stair"); s += cell(2 * W, H, W, H / 2, wall(BV.M.floorD) + `<rect x="0" y="1080" width="1080" height="150" fill="${BV.M.snowL}"/>` + DR.shoes({ view: "front", ...V.SHOES.shoes, top: 1000, step: [1, 1] }) + `<rect x="0" y="600" width="1080" height="480" fill="${BV.M.doorD}"/>`, "SHOES", [150, 860, 800, 700]) + cell(2 * W, H * 1.5, W, H / 2, wall(BV.M.wood) + `<rect x="0" y="0" width="1080" height="860" fill="${BV.M.hole}"/>` + DR.shoes({ view: "back", L: 250, R: 830, y: 1560, w: 330, top: 760 }) + [0, 1, 2].map((i) => DR.print({ x: 430 + i * 90, y: 1660 + (i % 2) * 40, len: 130, ang: 20, side: i % 2 ? 1 : -1 })).join(""), "FLOOR", [0, 760, 1080, 940]);
    await sheet("driver-arm", W * 4, H * 2, s, 1500);
  },
  async armzoom() { BV.resetIds(); let s = ""; const put = (i, m, f, vb) => { BV.mood(m); s += cell(i * 440, 0, 440, 700, f(), "", vb); };
    put(0, "morning", () => armShot(1, 2), [200, 980, 590, 940]); put(1, "dusk", () => bgOut() + hook({ t: 2 }).svg, [100, 1200, 300, 478]); put(2, "dusk", () => hook({ t: 2 }).svg, [230, 690, 330, 526]);
    put(3, "eve", () => { const a = DR.arm({ ...V.ARMBIG.arm, t: 2, hand: { pose: "hang", ang: 122, L: 1350, broad: 1.6 } }); return wallR(BV.M.carD) + a.back + a.front; }, [0, 700, 760, 1209]);
    put(4, "stair", () => wallR(BV.M.floorD) + `<rect x="0" y="1080" width="1080" height="150" fill="${BV.M.snowL}"/>` + DR.shoes({ view: "front", ...V.SHOES.shoes, top: 1000 }) + `<rect x="0" y="600" width="1080" height="480" fill="${BV.M.doorD}"/>`, [270, 940, 500, 796]);
    await sheet("armzoom", 2200, 700, s, 1800); },
  async painting() {
    BV.resetIds(); BV.mood("eve"); const h = hook({}), q = 675 / 1080; console.log("face", kb(h.parts.face), "car", kb(h.parts.car), "arm", kb(h.parts.arm));
    await sheet("driver-vs-painting", 1350, 1200, img("driver-big-v2-dark.jpg", 0, 0, 675) + `<svg x="675" y="0" width="675" height="1200" viewBox="0 0 1080 1920">${bgOut()}<g transform="${BP.cam(1.28, [360, 1010], [150, -120])}">${h.svg}</g></svg>`, 1350);
  },
};
const wallR = (c) => `<rect x="-999" y="-999" width="4000" height="4000" fill="${c}"/>`;
// one shot of the window: his four fingers over the glass, the face behind it, how far it is open
const windowShot = (open, t = 1, talk = open > 0.9 ? 0.75 : 0) => { const c = CAR.car({ win: V.HOOK.win, open, t, roof: V.HOOK.roof, dials: 0.7 }), f = DR.face({ x: 388, top: 690, bottom: c.at.edge, open, full: 545, talk, t }), h = open > 0.02 ? DR.hand({ pose: "over", x: 520, y: c.at.edge, w: 150, L: 260, side: 1, black: false }) : { back: "", front: "" }; return bgOut() + c.inside + f + h.back + c.glass + c.body + h.front; };
const unrollShot = (u, t) => { const c = CAR.car({ win: V.HOOK.win, open: 0.16, t, roof: V.HOOK.roof, dials: 0.5 }), h = DR.hand({ pose: "over", x: 420, y: c.at.edge, w: 175, L: 300, ang: BV.lerp(90, 62, DR.step(u, 6)), curl: [0, 1, 2, 3].map((i) => 0.95 * (1 - DR.step(DR.each(u, 3 - i), 5))) }); return bgOut() + c.inside + h.back + c.glass + c.body + h.front; };
const ringShot = (cl) => { const h = DR.hand({ pose: "ring", x: 560, y: 1080, rot: 12, R: 95, close: [0, 1, 2, 3].map((i) => DR.step(DR.each(cl, i), 6)), thumb: DR.step(cl, 6) }); return wallR(BV.M.carD) + h.back + `<g transform="translate(560 1080) rotate(12)"><path d="M-900 -80Q0 -100 900 -96L900 96Q0 100 -900 80Z" fill="${BV.M.skin}" stroke="${BV.INK}" stroke-width="6"/></g>` + CK.watch(21, 10, 16, { x: 560, y: 1080, r: 105, rot: 12 }) + h.front; };
const armShot = (u, t) => { const c = CAR.car({ win: V.ARM.win, open: 0.5, t }), a = DR.arm({ ...V.ARM.arm, out: DR.step(u, 12), slip: DR.step(u * 1.6 - 0.6, 6), t, hand: { pose: "hang", to: "reach", u: DR.step(u * 2 - 1, 5), L: 600, broad: 1.6, grow: 1.35, ang: BV.lerp(112, 50, DR.step(u * 2 - 1, 8)) } }); return bgOut() + c.inside + a.back + c.glass + c.body + a.front; };
Object.assign(SHEETS, {
  async window() { BV.resetIds(); BV.mood("eve"); let s = ""; [0, 0.16, 0.35, 0.5, 0.75, 1].forEach((o, i) => { s += cell((i % 3) * 520, Math.floor(i / 3) * 620, 520, 620, windowShot(o), `open ${o}`, [85, 640, 590, 703]); }); await sheet("driver-window", 1560, 1240, s, 1250); },
  async motion() {
    BV.resetIds(); BV.mood("eve"); let s = ""; const N = 9, W = 200, H = 236, row = (r, f, vb, name) => { for (let i = 0; i < N; i++) s += cell(i * W, r * H, W, H, f(i / (N - 1), i / 12), i ? "" : name, vb); };
    row(0, (u, t) => unrollShot(u, t), [130, 640, 560, 660], "unroll"); row(1, (u) => ringShot(u < 0.5 ? u * 2 : 2 - 2 * u), [210, 560, 720, 850], "ring closes, opens"); row(2, (u, t) => windowShot(0.1 + 0.9 * u, t, 0), [85, 640, 590, 697], "window goes down"); row(3, (u, t) => armShot(u, t), [0, 400, 1080, 1274], "arm comes out");
    await sheet("driver-motion", N * W, 4 * H, s, 1500);
  },
  async car() {
    let s = ""; BV.resetIds(); const g = (y) => bgOut() + `<rect x="-999" y="${y}" width="4000" height="2000" fill="${BV.M.snow}"/>`; BV.mood("eve");
    s += cell(0, 0, 900, 460, g(900) + CAR.carSide({ x: 540, y: 1000, w: 1000, t: 1, snow: 0.6, lights: 1 }).svg, "carSide, lights", [0, 560, 1080, 552]); BV.mood("day"); s += cell(900, 0, 900, 460, g(900) + CAR.carSnowed({ x: 540, y: 1000, w: 980, gap: { x: 490, y: 770, w: 190 }, t: 1 }), "carSnowed", [0, 560, 1080, 552]);
    BV.mood("eve"); s += cell(0, 460, 450, 340, g(900) + CAR.carSide({ x: 540, y: 1000, w: 460, flip: -1, t: 1, open: 0.5 }).svg, "carSide 460, flip", [240, 700, 600, 453]);
    { const c = CAR.inCar({ win: V.INCAR.win, open: 0.42, t: 1, dials: 0.5 }), h = DR.hand({ pose: "over", x: 560, y: c.at.edge, w: 330, L: 560, tap: [0, 1, 0, 0], black: false }); s += cell(450, 460, 450, 800, bgOut() + c.glass + c.body + h.front, "inCar, tap 1", [0, 0, 1080, 1920]); }
    BV.mood("day"); { const S = CAR.snowSlit({ x0: 120, x1: 900, y0: 760, y1: 930, t: 1 }), h = DR.hand({ pose: "over", x: 500, y: 930, w: 330, L: 440 }); s += cell(900, 460, 450, 800, bgOut() + S.back + h.back + S.front + h.front, "snowSlit (MITTEN)"); }
    BV.mood("eve"); { const c = CAR.car({ win: V.SQUEEZE.win, open: 0.6, t: 1 }); s += cell(1350, 460, 450, 400, bgOut() + c.inside + c.glass + c.body, "car, SQUEEZE", [0, 700, 1080, 960]); const d = CAR.car({ win: V.SLEEVE.win, open: 0.75, t: 1, roof: null }); s += cell(1350, 860, 450, 400, bgOut() + d.inside + DR.chin({ ...V.SLEEVE.chin, y: 640, talk: 0.15, t: 1 }) + d.glass + d.body, "SLEEVE: chin", [0, 300, 1080, 960]); }
    const c = CAR.car({ win: V.GAP.win, open: 0.4, t: 1 }), h = DR.hand({ pose: "over", x: 110, y: c.at.edge, w: 230, L: 420 }); s += cell(0, 800, 450, 460, bgOut() + c.inside + h.back + c.glass + c.body + h.front, "car, GAP + over", [-60, 500, 1000, 1022]);
    await sheet("car", 1800, 1260, s, 1500);
  },
});
// ---------------------------------------------------------------- the board for limbgate / headcheck
export const TIMELINE = [[0, 2], [2, 4], [4, 7], [7, 10], [10, 12]].map(([a, b], i) => ({ id: `S0${i + 1}`, name: `S0${i + 1}`, at: a, t0: a, t1: b, start: a, end: b }));
export const DUR = 12;
export function draw(t) {
  BV.resetIds(); BV.mood("eve");
  if (t < 2) return unrollShot(t / 2, t); if (t < 4) return ringShot(t < 3 ? t - 2 : 4 - t); if (t < 7) return windowShot((t - 4) / 3, t, 0); if (t < 10) return armShot((t - 7) / 3, t);
  return bgOut() + hook({ t }).svg;
}
export default { TIMELINE, DUR, draw };
const arg = process.argv.slice(2);
if (process.argv[1] === fileURLToPath(import.meta.url)) { const oi = arg.indexOf("--out"); if (oi >= 0) OUT = arg.splice(oi, 2)[1]; for (const k of arg[0] === "all" ? Object.keys(SHEETS) : arg) await SHEETS[k](); }

// Proof sheets of the driver and his car.   node tools/svg2d/lib/folklore/cast/bv-driver-proof.mjs <painting | window | arm | hands | car | motion | all> [--out dir]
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
  const c = CAR.car({ win: V.HOOK.win, open, t, roof: V.HOOK.roof, dials: 0.7 }), a = arm31 ? DR.arm({ ...V.HOOK.arm31, w: 46, slip: 1, wear: "hers", t, hand: { pose: "hang", L: 250, side: -1, ang: 97 } }) : { back: "", front: "" };
  const f = open > 0.03 && arm31 ? DR.face({ x: 392, top: 690, bottom: c.at.edge, open, full: 545, talk, cog, t }) : "";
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
  async arm() {
    BV.resetIds(); BV.mood("morning"); let s = ""; const wall = (c) => `<rect x="-999" y="-999" width="4000" height="4000" fill="${c}"/>`, W = 440, H = 782;
    const armShot = (out, slip) => { const c = CAR.car({ win: V.ARM.win, open: 0.5, t: 0.3 }), a = DR.arm({ ...V.ARM.arm, w: 62, out, slip, t: 2, hand: { pose: "hang", to: "still", u: 0.4, L: 300 } }); return bgOut() + c.inside + a.back + c.glass + c.body + a.front; };
    s += cell(0, 0, W, H, armShot(0.55, 0.1), "ARM out .55 slip .1") + cell(W, 0, W, H, armShot(1, 1), "ARM out 1 slip 1"); BV.mood("eve");
    const ab = DR.arm({ from: V.ARMBIG.arm.from, wrist: V.ARMBIG.arm.wrist, w: 250, push: 1, t: 2, hand: { pose: "hang", ang: 150, L: 1200 } }), pu = DR.hand({ pose: "push", L: 1000, ang: -58, side: -1, tipAt: { f: 1, x: 500, y: 1330 } }); s += cell(2 * W, 0, W, H, wall(BV.M.carD) + ab.back + ab.front + pu.front, "ARMBIG"); console.log("ARMBIG", kb(ab.front), "ARM", kb(armShot(1, 1)));
    BV.mood("cold"); const th = DR.arm({ ...V.THROAT.arm, w: 48, t: 2, hand: { pose: "still", L: 330, ang: 20 } }); s += cell(0, H, W, H, wall(BV.M.wall) + `<rect x="0" y="300" width="210" height="1700" fill="${BV.M.hole}"/><circle cx="730" cy="850" r="190" fill="${BV.M.skin}" opacity=".5"/>` + th.back + th.front, "THROAT"); BV.mood("dusk");
    s += cell(W, H, W, H, bgOut() + hook({ t: 2 }).svg, "HOOK 31, dusk"); BV.mood("stair"); s += cell(2 * W, H, W, H / 2, wall(BV.M.floorD) + `<rect x="0" y="1080" width="1080" height="150" fill="${BV.M.snowL}"/>` + DR.shoes({ view: "front", ...V.SHOES.shoes, top: 1000, step: [1, 1] }) + `<rect x="0" y="600" width="1080" height="480" fill="${BV.M.doorD}"/>`, "SHOES", [150, 860, 800, 700]) + cell(2 * W, H * 1.5, W, H / 2, wall(BV.M.wood) + `<rect x="0" y="0" width="1080" height="860" fill="${BV.M.hole}"/>` + DR.shoes({ view: "back", L: 250, R: 830, y: 1560, w: 330, top: 760 }) + [0, 1, 2].map((i) => DR.print({ x: 430 + i * 90, y: 1660 + (i % 2) * 40, len: 130, ang: 20, side: i % 2 ? 1 : -1 })).join(""), "FLOOR", [0, 760, 1080, 940]);
    await sheet("driver-arm", W * 3, H * 2, s, 1500);
  },
  async painting() {
    BV.resetIds(); BV.mood("eve"); const h = hook({}), q = 675 / 1080; console.log("face", kb(h.parts.face), "car", kb(h.parts.car), "arm", kb(h.parts.arm));
    await sheet("driver-vs-painting", 1350, 1200, img("driver-big-v2-dark.jpg", 0, 0, 675) + `<svg x="675" y="0" width="675" height="1200" viewBox="0 0 1080 1920">${bgOut()}<g transform="${BP.cam(1.28, [360, 1010], [150, -120])}">${h.svg}</g></svg>`, 1350);
  },
};
const arg = process.argv.slice(2);
if (process.argv[1] === fileURLToPath(import.meta.url)) { const oi = arg.indexOf("--out"); if (oi >= 0) OUT = arg.splice(oi, 2)[1]; for (const k of arg[0] === "all" ? Object.keys(SHEETS) : arg) await SHEETS[k](); }

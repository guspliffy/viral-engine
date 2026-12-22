import { createRequire } from "node:module";
import { mkdirSync, readFileSync } from "node:fs";
import * as WL from "../../../../../tools/svg2d/lib/legend-wen-look.mjs";
import * as WP from "../../../../../tools/svg2d/lib/legend-wen-plan.mjs";
import * as WR from "../../../../../tools/svg2d/lib/legend-wen-room.mjs";
import * as WX from "../../../../../tools/svg2d/lib/legend-wen-props.mjs";
import * as WO from "../../../../../tools/svg2d/lib/legend-wen-outside.mjs";
import * as B from "../../../../../tools/svg2d/lib/folklore/cast/wendigo.mjs";
import { dadHead, windowEye, eyesInDark } from "../../../../../tools/svg2d/lib/folklore/cast/wen-dad-head.mjs";
import { kid, bedBlanket } from "../../../../../tools/svg2d/lib/folklore/cast/wen-kids.mjs";
const { M, E } = WL;
const G = { kneelTable: 1, measure: 1, lean: 1, lookBack: 1, doorOut: 1, crawl: 2, lie: 2, giant: 3, giantBust: 3, giantSink: 3 };
// Dad in layers: main = everything behind what he holds, under = the long finger behind it, over = the hand in front of it
export function dad(pose, st, h = {}) {
  const b = B.dadBody(pose, st), g = st.g ?? G[pose] ?? 0, q = b.at.headAt ? dadHead({ expr: "smile", t: st.t ?? 0, seed: 1, light: st.light ?? 1, g, ...b.at.headAt, ...h }) : { back: "", front: "" }, w = b.headWrap ?? ((s) => s);
  return { b, h: q, main: w(q.back) + b.back + b.front + w(q.front), under: b.under ?? "", over: b.hands, overTable: b.overTable ?? "" };
}
const spoon = (b) => WX.spoon({ ...b.at.spoon }).svg, pot = (o = {}) => (b) => WX.pot({ ...b.at.pot, ...o }).svg;
const t = 0.4, V = (v, w) => WP.headAt(v, w);
// st with x, y chosen so that his face lands on [hx, hy]
export function face(pose, st, [hx, hy]) { const n = WL.uid("probe"), h = B.dadBody(pose, { x: 0, y: 0, ...st, ...(st.beamY === undefined ? {} : { beamY: undefined }) }).at.headAt; return { ...st, x: hx - h.x, y: hy - h.y }; }
// the same for a child: st with x, y so that the head lands on [hx, hy]
export function headTo(who, pose, st, [hx, hy]) { const h = kid(who, pose, { x: 0, y: 0, ...st }).b.at.headAt; return { ...st, x: hx - h.x, y: hy - h.y }; }
const out = (c) => ({ mood: c });
const NIGHT1 = {}, NIGHT2 = { candles: { n: 5, len: "short" }, farLights: 1 }, DYING = { candles: { n: 5, len: "stump" }, farLights: 1 }, DARK = { candles: { n: 0 }, stove: 1, farLights: 0 }, DAY = { candles: { n: 0 }, farLights: 0 };
const potIn = (o) => (b) => WX.pot({ ...b.at.pot, blanket: true, ...o }).svg + (b.at.lid ? WX.potLid({ ...b.at.lid }).svg : "");
export const CELLS = {
  1: ["candle", () => {
    const R = WR.room("TABLE", t, NIGHT1), d = dad("kneelTable", { x: 742, y: 688, k: 400, beamY: 140, light: -1, t }), b = R.at("bowl");
    const j = kid("josie", "sitTable", { x: 238, y: 1235, k: 250, t, near: { pose: "holdSpoon", grip: [318, 1330] }, far: { hide: true } }, { expr: "uneasy", look: [.7, -.6], pitch: -12 });
    return R.back + d.main + R.mid + j.b.parts.under + j.svg + R.front + WX.bowl({ x: b.x, y: b.y, k: b.s, t, light: -1, shadow: true }).svg + spoon(j.b) + j.b.hands + d.overTable + R.light;
  }],
  "4A": ["candle", () => {
    const R = WR.room("FRAME", t, { marks: { dad: 3, beam: true, josieToday: 1 } }), j = kid("josie", "standPost", { x: 543, y: 2212, k: 239, t }, { expr: "smallSmile", look: [-.5, -.4] }), c = j.b.at.crown ?? j.h.at.crown, g = [c.x ?? c[0], c.y ?? c[1]], kn = [g[0] - 14, g[1] - 6];
    const d = dad("measure", face("measure", { k: 330, flip: true, light: 1, t, beamY: 330, far: { pose: "hold", grip: kn, ang: 14 } }, [235, 900]), { expr: "loving", look: [.7, .1] });
    return R.back + R.mid + j.svg + d.main + WX.knife({ x: kn[0], y: kn[1], k: 9, light: 1 }).svg + d.over + R.front + R.light;
  }],
  "5B": ["candle", () => {
    const R = WR.room("RING", t, NIGHT1), q = V("RING", "josie"), j = kid("josie", "armOut", headTo("josie", "armOut", { k: 300, flip: true, t }, [q.x, q.y]), { expr: "smallSmile", look: [-.6, -.5] }), A = j.b.at.arm;
    const d = dad("lean", face("lean", { k: 420, flip: true, light: 1, t, near: { ring: true, grip: [A.x, A.y], r: A.r + 26, ang: 0, wristAng: 160 } }, [372, 800]), { expr: "humming", look: [.7, .3] });
    return R.back + R.mid + d.main + d.under + j.svg + d.over + R.front + R.light;
  }],
  "6B": ["candle", () => { const R = WR.room("WINWIDE", t, NIGHT1), d = dad("lookBack", face("lookBack", { k: 260, light: 1, t }, [640, 802]), { expr: "smile", look: [0, .1] }); return R.back + d.main + R.mid + R.front + R.light; }],
  "7A": ["candle", () => { const R = WR.room("DOOR", t, { ...NIGHT1, door: 1, candles: { n: 5, len: "long", duck: .6, wind: 1 } }), d = dad("doorOut", { rect: [232, 420, 761, 1649], k: 286, u: .5, t, light: 1 }); return R.back + d.main + d.over + WO.snowBlow(t, 1, { from: [497, 1100] }) + R.mid + R.front + R.light; }],
  "10A": ["candle", () => {
    const R = WR.room("TABLE2", t, NIGHT2), p = R.at("potTable"), j = kid("josie", "bustFront", headTo("josie", "bustFront", { k: 340, sleeve: 0, t, u: 0 }, [690, 1129]), { expr: "uneasy", look: [-.2, .7] }), q = kid("brother", "tableBust", headTo("brother", "tableBust", { k: 299, t, u: 0 }, [250, 1200]), { expr: "shock", look: [.6, .5] });
    const P = WX.pot({ x: p.x, y: p.y, k: p.s, lid: 1, steam: .6, t, shadow: true, light: 1 }), A = B.armPot({ grip: [P.at.knob.x, P.at.knob.y], k: 520, u: 1, light: 1, patch: true });
    return R.back + R.mid + j.svg + q.svg + R.front + P.svg + A.front + R.light;
  }],
  11: ["candle", () => {
    const R = WR.room("TABLE2", t, NIGHT2), p = R.at("potTable"), d = dad("lie", { x: 558, y: 740, k: 480, light: 1, t }, { expr: "waiting", look: [.1, .6] });
    const j = kid("josie", "bustFront", headTo("josie", "bustFront", { k: 340, t, u: .5 }, [690, 1129]), { expr: "hungry", look: [-.2, .8] }), q = kid("brother", "tableBust", headTo("brother", "tableBust", { k: 299, t, u: .6 }, [250, 1200]), { expr: "stubborn", look: [.7, -.1] });
    const P = WX.pot({ x: p.x, y: p.y, k: p.s, in: "broth", t, shadow: true, light: 1 });
    return R.back + d.main + d.over + R.mid + j.back + j.b.front + j.h.front + q.back + q.b.front + q.h.front + R.front + P.svg + spoon(j.b) + j.b.hands + q.b.hands + WX.steam({ x: P.at.mouth.x, y: P.at.mouth.y, k: p.s, t, h: 46, dir: -.3 }).svg + R.light;
  }],
  "14B": ["candle", () => {
    const R = WR.room("RING", t, NIGHT2), q = kid("brother", "armOut", headTo("brother", "armOut", { k: 300, flip: true, t }, [760, 1010]), { expr: "afraid", look: [-.7, -.4] }), A = q.b.at.arm;
    const d = dad("lean", face("lean", { k: 480, g: 2, flip: true, light: 1, t, near: { ring: true, grip: [A.x, A.y], r: A.r + 40, ang: 0, wristAng: 160 } }, [372, 800]), { expr: "tooThin", look: [.6, .5] });
    return R.back + R.mid + d.main + d.under + q.svg + d.over + R.front + R.light;
  }],
  "15B": ["dying", () => {
    const R = WR.room("BED", t, DYING), e = eyesInDark({ x: 560, y: 560, w: 640, look: [0, .6], t });
    const j = kid("josie", "blanket", headTo("josie", "blanket", { k: 334, t }, [359, 1091]), { expr: "afraid" }), q = kid("brother", "blanket", headTo("brother", "blanket", { k: 320, t }, [721, 1121]), { expr: "listening" });
    return R.back + e + R.mid + j.svg + q.svg + R.front + R.light;
  }],
  21: ["stove", () => {
    const eye = windowEye({ x: 539, y: 807, w: 730, h: 870, lid: 1, look: [0, .7], smile: .6, t, dark: .12 }), R = WR.room("WINDOW", t, { ...DARK, out: eye });
    return R.back + R.mid + kid("josie", "backSmall", { x: 440, y: 2190, k: 165, t }).svg + kid("brother", "backSmall", { x: 440 + 1.05 * 165, y: 2190, k: 158, t }).svg + R.front + R.light;
  }],
  "22A": ["stove", () => { const R = WR.room("DOOR", t, { ...DARK, broken: .7 }), a = B.longArm({ from: [520, 860], to: [800, 1560], reach: 1, k: 420, rect: [232, 420, 761, 1649], light: 1, t }); return R.back + R.mid + a.front + R.front + R.light; }],
  "22B": ["stove", () => { const R = WR.room("DOOR", t, DARK), q = kid("brother", "chestHeld", { x: 660, y: 1980, k: 215, t }, { expr: "shock", look: [-.6, -.3] }), c = q.b.at.chest, C = [c.x ?? c[0], c.y ?? c[1]], a = B.longArm({ from: [300, 700], to: C, reach: 1, k: 420, light: 1, hand: { ring: true, r: 95, u: 1, ang: 0, wristAng: 170 }, t }); return R.back + R.mid + a.under + q.svg + a.front + R.front + R.light; }],
  23: ["stove", () => {
    const R = WR.room("RING", t, DARK), j = kid("josie", "held", { x: 640, y: 1130, k: 250, sleeve: .8, t }, { expr: "afraid", look: [-.6, -.3] }, potIn({ lid: 1 }));
    const a = B.longArm({ from: [-60, 500], to: [640, 1130], reach: 1, k: 560, light: 1, hand: { ring: true, r: 105, u: 1, ang: 0, wristAng: 165 }, t });
    return R.back + R.mid + a.under + j.svg + a.front + R.front + R.light;
  }],
  24: ["moon", () => {
    const N = WO.giantNight(t), g = { x: 700, y: 1590, k: 434, light: -1, t, near: { grip: [N.at.roof.x, N.at.roof.y] } }, d = dad("giant", g, { expr: "mouthOpen", open: .8, look: [-.8, .5] }), r = d.b.at.ring;
    const j = kid("josie", "held", { x: r[0], y: r[1], k: 60, sleeve: .8, t }, { expr: "brave", look: [.8, -.4] }, potIn({ lid: 1 })), q = kid("brother", "doorTiny", { x: N.at.door.x, y: N.at.door.y, k: N.at.door.k, t }, { expr: "shock" });
    return N.back + d.main + N.mid + d.under + j.svg + d.over + q.svg + N.front;
  }],
  "25B": ["moon", () => {
    const g = [330, 1090], d = dad("giantBust", { x: 900, y: 1040, k: 680, light: -1, t, far: { ring: true, cup: true, grip: g, r: 74, k: 1 } }, { expr: "mouthOpen", open: .7, look: [-.7, .7], glow: .7 });
    const j = kid("josie", "held", { x: g[0], y: g[1], k: 210, sleeve: .8, lid: 1, t }, { expr: "brave", look: [.7, -.5], talk: .5 }, potIn({ in: "fat" })), P = WX.pot({ ...j.b.at.pot, in: "fat" });
    return WO.handNight({ t }).back + d.main + d.under + j.svg + d.over + WX.steamBurst({ from: [P.at.mouth.x, P.at.mouth.y], to: [700, 560], u: .35, t }).svg;
  }],
  "26B": ["moon", () => {
    const d = dad("giantBust", { x: 960, y: 900, k: 700, light: -1, t }, { expr: "childOpen", open: .7 }), j = kid("josie", "held", headTo("josie", "held", { k: 420, sleeve: .8, lid: 1, t }, [330, 900]), { expr: "brave", look: [.7, -.4], talk: .6, tear: .6 }, potIn({ in: "fat" }));
    return WO.handNight({ t }).back + d.main + d.under + j.svg + d.over;
  }],
  "28A": ["morning", () => {
    const S = WO.snowField({ t }), f = S.at.hollow, d = dad("hug", { x: f.x - 60, y: f.y, k: 230, light: 1, t, u: 1 }, { expr: "dazed", look: [.4, -.2] }), j = kid("josie", "hugged", { x: f.x + 60, y: f.y, k: 204, sleeve: .8, t, flip: true }, { expr: "relieved" });
    return S.back + d.main + d.under + j.svg + d.over + S.front;
  }],
  "28B": ["morning", () => {
    const S = WO.snowField({ t, hor: 500 }), P = { x: 330, y: 1980, k: 420 }, b0 = B.dadBody("hug", { ...P, u: 1 }), w = b0.at.mouth, g = [w[0] + 120, w[1] + 10], d = dad("hug", { ...P, light: 1, t, u: 1, near: { pose: "hold", grip: g, ang: -70 } }, { expr: "dazed", look: [.6, .3] }), j = kid("josie", "hugged", { x: P.x + 200, y: P.y, k: 373, sleeve: 1, t, flip: true }, { expr: "relieved" });
    return S.back + d.main + d.under + j.svg + WX.wick({ x: g[0], y: g[1], k: 15, ang: -60 }).svg + d.over + S.front;
  }],
  "30A": ["morning", () => {
    const R = WR.room("FRAME", t, { ...DAY, door: 1, marks: { dad: 3, beam: true, josieToday: 1, josieNew: 0, old: true } }), j = kid("josie", "standPost", { x: 543, y: 2212, k: 239, sleeve: 1, tall: 1, t }, { expr: "smallSmile", look: [-.3, 0] }), c = j.b.at.crown ?? j.h.at.crown, g = [c.x ?? c[0], c.y ?? c[1]], kn = [g[0] - 14, g[1] - 6];
    const d = dad("kneelMeasure", { x: 200, y: 2150, k: 300, light: 1, t, far: { pose: "hold", grip: kn, ang: -10 } }, { expr: "loving", look: [.7, -.4] }), q = kid("brother", "laughPot", { x: 930, y: 2050, k: 215, t }, { expr: "laughing" }, pot());
    return R.back + R.mid + q.svg + d.main + j.svg + WX.knife({ x: kn[0], y: kn[1], k: 9, light: 1 }).svg + d.over + R.front + R.light;
  }],
  "31A": ["morning", () => { const R = WR.room("FACE", t, DAY), d = dad("bust0", face("bust0", { k: 620, light: 1, t }, [540, 960]), { expr: "controlledFear", look: [.5, .2] }); return R.back + R.mid + d.main + R.front + R.light; }],
};
export function cell(id) { WL.resetIds(); const [m, f] = CELLS[id]; WL.mood(...(Array.isArray(m) ? m : [m])); return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${WL.defs()}${f()}${WL.grade()}${WL.vignette()}${WL.grain(7)}</svg>`; }
const IDS = Object.keys(CELLS);
export const W = 1080, H = 1920, FPS = 30, HEAD = "", DUR = IDS.length, LINES = [];
export const TIMELINE = IDS.map((q, i) => ({ id: "S" + String(i + 1).padStart(2, "0"), at: i, end: i + 1 }));
export function draw(t) { return cell(IDS[Math.min(IDS.length - 1, Math.floor(t))]); }
if (process.argv[1]?.endsWith("combine.mjs")) {
  const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; }, out = arg("--out", "/tmp/wen-f1"), items = (process.argv[2] ?? "1").split(","), cols = +arg("--cols", items.length), cw = +arg("--w", Math.floor(1200 / cols)), ch = Math.round(cw * 16 / 9), name = arg("--name", "x"); mkdirSync(out, { recursive: true });
  const DIR = new URL("../design/ref/", import.meta.url), { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch();
  const html = items.map((q) => { if (q.startsWith("key-")) return `<img src="data:image/jpeg;base64,${readFileSync(new URL(q + ".jpg", DIR)).toString("base64")}" width="${cw}" height="${ch}">`; let s; try { s = cell(q); } catch (e) { console.error(q, e.stack.split("\n").slice(0, 4).join(" | ")); return `<div style="display:inline-block;width:${cw}px;height:${ch}px"></div>`; } console.log(q, (s.length / 1024).toFixed(0) + " KB"); return `<img src="data:image/svg+xml;base64,${Buffer.from(s).toString("base64")}" width="${cw}" height="${ch}">`; }).join("");
  const pg = await br.newPage({ viewport: { width: cw * cols, height: 100 } }); await pg.setContent(`<body style="margin:0;font-size:0;width:${cw * cols}px;background:#222">${html}</body>`); await pg.waitForTimeout(300); await pg.screenshot({ path: `${out}/${name}.jpg`, type: "jpeg", quality: +arg("--q", 84), fullPage: true }); await br.close(); console.log(`${out}/${name}.jpg`);
}

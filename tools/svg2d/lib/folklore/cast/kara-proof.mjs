// Say "black": proof sheets of the creature (M1). USAGE: node tools/svg2d/lib/folklore/cast/kara-proof.mjs comb|head|keys|poses|over|fold|leap|shawl [out dir]   -> JPGs (default out/kk/m1). Not for shots.
import * as KK from "../../legend-kk-look.mjs";
import * as KP from "../../legend-kk-plan.mjs";
import { snap } from "../../../../../storyboards/series/legend/karakoncolos/tools/snap.mjs";
import { comb, combNear } from "./kara-comb.mjs";
import { karaHead } from "./kara-head.mjs";
import { karaHand, karaArm, lookThrough } from "./kara-hand.mjs";
import { kara } from "./kara.mjs";
import { gulHead } from "./kk-heads.mjs";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../.."), OUT = process.argv[3] ?? resolve(ROOT, "out/kk/m1"), { M, E } = KK;
const frame = (md, f, bg) => { KK.resetIds(); KK.mood(md); const inner = f(); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${KK.defs()}<rect width="1080" height="1920" fill="${bg ?? KK.mix(M.sky, M.sky2, 0.4)}"/>${inner}</svg>`; };
const REF = resolve(ROOT, "storyboards/series/legend/karakoncolos/design/ref"), pic = (f) => ({ label: f, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920"><image href="data:image/jpeg;base64,${readFileSync(`${REF}/${f}.jpg`).toString("base64")}" width="1080" height="1920"/></svg>` });
const big = { x: 559, y: 843, k: 614, yaw: 0, pitch: 0, open: 1, look: [0, 0] }, i1 = { x: 470, y: 515, k: 370, yaw: 14, pitch: 4, roll: -31, open: 1, look: [0.1, 0.35] };
const GUL = (o = {}) => { const [x, y, k] = KP.VIEWS.FRONT.people.gul, h = gulHead({ x, y, k, expr: "stiff", look: [0.5, -0.4], t: 0, ...o }), coat = `<path d="M130 1920C170 1660 300 1590 470 1560L690 1560C860 1590 960 1670 990 1920Z" fill="${M.coat}" stroke="${E.ink}" stroke-width="9"/>`; return h.back + coat + h.front; };
const strip = async (name, md, bg, n, f, o = {}) => snap(Array.from({ length: n }, (_, i) => ({ label: `${name} ${i}`, svg: frame(md, () => f(i / (n - 1), i / 8), bg) })), `${OUT}/${name}.jpg`, { w: 190, cols: 6, ...o });
const mitt = ([x, y]) => `<path d="M${x} ${y}c-30 20-60 70-50 110c10 30 50 30 60 0c8-40 0-80-10-110c20 20 40 70 45 110c5 30 50 26 55-6c4-40-40-95-100-104Z" fill="${M.mitten}" stroke="${E.ink}" stroke-width="5"/>`;
const JOB = {
  async shawl() { const f = (g, bg = "#6e5640") => frame("fire", g, bg), G2 = (v, o = {}) => { const [x, y, k] = KP.VIEWS[v].people.gul, h = gulHead({ x, y, k, ...o }); return h.back + h.front; };
    await snap([{ label: "GAP", svg: f(() => kara({ pose: "shawled", view: "GAP" }).svg) }, { label: "FIRESIDE", svg: f(() => { const c = kara({ pose: "shawled", view: "FIRESIDE", pat: 0.3 }); return c.back + G2("FIRESIDE", { yaw: -40 }) + c.front; }) }, ...[0, 0.5, 1].map((q) => ({ label: `WALL ${q}`, svg: f(() => { const c = kara({ pose: "shawled", view: "WALL", stroke: q }); return kara({ pose: "shadow", yawn: q }).svg + c.back + G2("WALL", { expr: "sleepy" }) + c.front; }) })),
      ...[0, 0.5, 1].map((u) => ({ label: `rise ${u}`, svg: f(() => { const c = kara({ pose: "shawled", mode: "rise", u }); return c.back + G2("RISE"); }) })), pic("key-i6-v2"), ...[0, 0.35, 0.7, 1].map((q) => ({ label: `slide ${q}`, svg: f(() => { const c = kara({ pose: "shawled", mode: "over", slide: q, lift: 1 - q, open: q }); return c.back + GUL() + c.front; }) }))], `${OUT}/shawl.jpg`, { w: 230, cols: 5 }); },
  async fold() { await strip("fold", "snow", "#1b2c48", 12, (u, t) => kara({ pose: "fold", u, t, held: mitt, reveal: KK.clamp(u * 5) }).svg); },
  async leap() { await strip("leap", "snow", "#1b2c48", 12, (u, t) => kara({ pose: "leap", u, t }).svg, { crop: [0, 0, 1080, 1000], w: 290, cols: 4 }); },
  async over() { await strip("over", "snow", "#101c34", 12, (u, t) => { const c = kara({ pose: "over", lift: 1 - u, t }); return c.back + GUL({ t }) + c.front; }); },
  async beside() { await snap([0, 0.3, 0.6, 1].map((u, i) => ({ label: `beside point ${u}`, svg: frame("snow", () => { const [x, y, k] = KP.VIEWS.POINT.people.gul, c = kara({ pose: "beside", point: u, roll: u * 18, t: i }), h = gulHead({ x, y, k, roll: u * 14, t: i }); return c.back + h.back + h.front + c.front; }, "#1b2c48") })), `${OUT}/beside.jpg`, { w: 290 }); },
  async keys() { const S = (md, bg, o) => frame(md, () => { const c = kara({ pose: "over", open: 1, lift: 0, t: 0, ...o }); return c.back + GUL() + c.front; }, bg); await snap([pic("key-i1-v2"), { label: "over 0", svg: S("snow", "#101c34", {}) }, pic("key-i6-v2"), { label: "fire", svg: S("fire", "#4a3a2c", { wet: 1, holeLight: E.holeFire, ray: 0.8, light: { from: -1, col: E.fireRim, a: 0.3 } }) }, { label: "over 1", svg: S("snow", "#101c34", { lift: 1, open: 0 }) }], `${OUT}/keys.jpg`, { w: 390, cols: 3 }); },
  async hands() { const bg = "#1b2c48", H = (x, y, pose, ang, o = {}) => karaHand({ x, y, k: 420, pose, ang, ...o }).svg, c = comb({ x: 740, y: 1140, ang: 219, k: 640 });
    await snap([pic("kara-big-v3"), { label: "through", svg: frame("snow", () => lookThrough({ ...big, open: 0.5, hand: { side: "R" } }).svg, "#0a1020") }, { label: "poses", svg: frame("snow", () => H(260, 420, "flat", 270) + H(780, 420, "stroke", 250) + H(260, 960, "hang", 90) + H(780, 900, "point", 0, { k: 340 }) + H(260, 1500, "scrape", 100) + H(780, 1450, "flat", 200, { side: -1, light: E.holeFire, ray: 1 }), bg) },
      pic("key-i1-v2"), { label: "grip", svg: frame("snow", () => { const g = karaHand({ x: 842, y: 1118, k: 470, ang: 186, pose: "grip", bar: 219 }), c2 = comb({ x: 842, y: 1118, ang: 219, k: 640 }), a = karaArm({ from: [1180, 700], to: g.at.wrist, k: 370, bend: -1, len: [420, 330], w: 100, wEnd: 94 }); return a.svg + c2.back + g.back + c2.front + g.front; }, bg) }, { label: "grip fire", svg: frame("fire", () => { const g = karaHand({ x: 842, y: 1118, k: 470, ang: 186, pose: "grip", bar: 219, light: E.holeFire, ray: 0.6 }), c2 = comb({ x: 842, y: 1118, ang: 219, k: 640 }); return c2.back + g.back + c2.front + g.front; }, M.wallD) }], `${OUT}/hands.jpg`, { w: 390, cols: 3 }); },
  async face() { const h = [pic("kara-big-v3"), { label: "big", svg: frame("snow", () => karaHead(big).svg, "#0a1020") }]; await snap(h, `${OUT}/face.jpg`, { w: 590, cols: 2, crop: [190, 440, 740, 1360] }); },
  async head() { const H = (md, o, bg) => frame(md, () => karaHead(o).svg, bg ?? "#0a1020"); await snap([pic("kara-big-v3"), { label: "big", svg: H("snow", big) }, pic("key-i1-v2"), { label: "i1", svg: H("snow", i1) }], `${OUT}/head.jpg`, { w: 540, cols: 2 }); },
  async comb() {
    const eye = () => `<ellipse cx="560" cy="960" rx="150" ry="96" fill="${M.white}"/><circle cx="560" cy="960" r="70" fill="${M.iris}"/>`;
    await snap([
      { label: "k 640 key", svg: frame("snow", () => comb({ x: 850, y: 1140, ang: 219, k: 640, side: -1 }).svg) },
      { label: "k 300, hairIn", svg: frame("snow", () => comb({ x: 700, y: 500, ang: 200, k: 300, side: -1 }).svg + comb({ x: 500, y: 900, ang: 180, k: 500, side: -1, hairIn: 1 }).svg) },
      { label: "sink .7", svg: frame("snow", () => comb({ x: 850, y: 1140, ang: 219, k: 640, sink: 0.7 }).svg) },
      { label: "fire k 1500", svg: frame("fire", () => comb({ x: 760, y: 1900, ang: 262, k: 1500, side: 1 }).svg, M.wallD) },
      { label: "near snow", svg: frame("snow", () => eye() + combNear({ x: 560, y: 960 }).svg) },
      { label: "near, holes", svg: frame("snow", () => { const c = combNear({ x: 700, y: 960, ang: 4 }); return `<path d="${c.holes}" fill="${M.rugC}"/><path d="${c.gapD}" fill="${M.rug}"/>` + c.svg; }) },
    ], `${OUT}/comb.jpg`, { w: 380, cols: 3 });
  },
};
for (const j of (process.argv[2] ?? "comb").split(",")) await JOB[j]();

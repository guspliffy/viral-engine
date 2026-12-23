// Don't take the cross, A5 proof sheets.   USAGE: node sc-closeups-proof.mjs <props|hands|closeups1|closeups2|motion|one:<name>,<state>> out.svg   -> prints "w h" for /tmp/shot.cjs (one = a whole 1080 x 1920 frame)
//   also a board for the gates: export TIMELINE + draw(t) = every close-up through its whole range, 1.2 s each:  node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/cast/sc-closeups-proof.mjs
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import * as SC from "../../legend-sc-look.mjs";
import * as PR from "../../legend-sc-props.mjs";
import { boyHand, girlHand, handAt, cuff, POSES, crossK } from "./sc-hands.mjs";
import * as CU from "./sc-closeups.mjs";
import { VIEWS as V } from "../../legend-sc-plan.mjs";
import { chalkLine } from "../../legend-sc-lane.mjs";
const [, , what = "props", out = "/tmp/x.svg"] = process.argv, { M, E } = SC, main = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
const page = (w, h, s) => { fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${SC.defs()}<rect width="${w}" height="${h}" fill="#20242e"/>${s}</svg>`); console.log(w, h); };
const label = (x, y, t, z = 16) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${t}</text>`;
// every close-up: [mood, ground, what lies there anyway (a stand-in), the picture at u, main moment]
const ln = (o) => chalkLine(o), face = (x, y, k, g) => { const c = SC.skinOf(g); return `<ellipse cx="${x}" cy="${y}" rx="${k * 0.36}" ry="${k * 0.5}" fill="${c.f}" stroke="${E.ink}" stroke-width="12"/>`; }, floor = (y, c) => `<rect x="-90" y="${y}" width="1260" height="2100" fill="${M[c]}"/>`;
const wood = (x) => `<rect x="${x}" y="-80" width="330" height="2100" fill="${M.wood}" stroke="${E.ink}" stroke-width="10"/>` + Array.from({ length: 10 }, (_, i) => `<path d="M${V.POST.lines.x} ${V.POST.lines.y0 + i * V.POST.lines.dy}h200" stroke="${M.chalk}" stroke-width="17"/>`).join("");
export const PIC = {
  cuffScratch: ["morning", "wood", 0.5, (u, t) => CU.cuffScratch({ u, t }).svg],
  postHand: ["morning", "granite", 0.75, (u, t) => { const L = V.POST.lines; return wood(400) + `<path d="M${L.x} ${L.y0 + 10 * L.dy}h${200 * Math.min(1, u / 0.8)}" stroke="${M.chalk}" stroke-width="17"/>` + CU.postHand({ u: Math.min(1, u / 0.8), away: (u - 0.8) / 0.2, t }).svg; }],
  soup8: ["morning", "graniteD", 0.75, (u, t) => { const m = CU.soupMove(u), b = CU.soupBowl({ who: "boy", ...m, t }), [x, y, k] = V.SOUPB.face; return b.back + face(x, y + m.sink * V.SOUPB.sink, k, 1) + b.front; }],
  soup25: ["gold", "wood", 1, (u, t) => { const m = CU.soupMove(u), b = CU.soupBowl({ who: "girl", ...m, t }), [x, y, k] = V.SOUPI.face; return b.back + face(x, y + m.sink * V.SOUPI.sink, k, 1) + b.front; }],
  pullHands: ["candle", "blanketD", 0.45, (u, t) => CU.pullHands({ u, t }).svg],
  chalkFist: ["drained", "woodD", 0.6, (u, t) => CU.chalkFist({ u: Math.min(1, u * 2), crumb: u, t }).svg],
  spoonFeed: ["morning", "graniteD", 0.6, (u, t) => floor(1330, "wood") + CU.spoonFeed({ u, t }).svg],
  fingersWalk: ["gold", "wood", 1, (u, t) => PR.flourBoard({ ring: 1 }).svg + CU.fingersWalk({ u, t }).svg],
  feetUnder: ["gold", "graniteD", 0.5, (u, t) => floor(1330, "stone") + CU.feetUnder({ t, stir: u }).svg + floor(-1700, "wood")],
  armLift: ["drained", "wood", 0.9, (u, t) => CU.armLift({ u: Math.min(1, u / 0.45), turn: (u - 0.4) / 0.25, thumb: (u - 0.7) / 0.3, t }).svg],
  stampFoot: ["night", "sky", 0.55, (u, t) => floor(1000, "mudD") + CU.stampFoot({ u, t }).svg + ln({ through: [[-80, 1500], [540, 1560], [1160, 1500]], thick: 50 })],
  grab: ["night", "sky", 0.76, (u, t) => floor(1330, "mudD") + ln({ through: [V.GRAB.line.from, V.GRAB.line.through, V.GRAB.line.to], thick: 44 }) + CU.grabFoot({ t, press: 0.3 + 0.7 * u, hem: true }).svg + CU.grabHand({ u, t }).svg],
  heelFoot: ["night", "sky", 1, (u, t) => floor(700, "mudD") + ln({ through: [[930, 700], [960, 1300], [900, 1980]], thick: 60 }) + CU.heelFoot({ gap: 230 - 180 * u, ridge: 0.2 + 0.8 * u, tremble: 0.3 + 0.7 * u, t }).svg],
  emptyHand: ["dawn", "grassD", 1, (u, t) => CU.emptyHand({ u, t, k: 800, at: [560, 1080], grey: 0.6, greyU: u }).svg],
  reachIn: ["night", "mudD", 1, (u, t) => PR.cross({ x: 585, y: 1290, h: 640, ang: 8, near: 0.6, wax: 1 }).svg + CU.reachIn({ u, t }).svg],
  swap: ["night", "shroudS", 0.5, (u, t) => CU.swap({ u, t }).svg],
  swapBack: ["night", "shroudS", 0.62, (u, t) => CU.swap({ u, t, from: "boy", age: 1, ageTo: 2 }).svg],
  swapOld: ["night", "shroudS", 1, (u, t) => CU.swap({ u, t, from: "boy", age: 3 }).svg],
  oldHands: ["night", "shroudS", 0.9, (u, t) => CU.oldHands({ u: Math.min(1, u / 0.7), stroke: (u - 0.72) / 0.28, t, greyHe: u - 0.6, pinkShe: u - 0.6 }).svg],
};
const NM = Object.keys(PIC), DUR = 1.5;
export const TIMELINE = NM.map((id, i) => ({ id, at: i * DUR, end: (i + 1) * DUR })), HEAD = "";
const pic = (n, u, t = u * DUR) => { const [md, bg, , f] = PIC[n]; SC.mood(md); return `<rect x="-90" y="-90" width="1260" height="2100" fill="${M[bg]}"/>${f(u, t)}`; };
export const draw = (t) => { SC.resetIds(); const i = Math.min(NM.length - 1, Math.floor(t / DUR + 1e-6)); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${pic(NM[i], Math.min(1, t / DUR - i))}</svg>`; };
const sheet = (cells, n, W) => { let s = "", kb = []; const H = Math.round(W * 16 / 9); cells.forEach(([nm, u, lab], i) => { const a = pic(nm, u), x = (i % n) * W, y = Math.floor(i / n) * H; kb.push(`${nm} ${(a.length / 1000).toFixed(0)}`); s += `<svg x="${x}" y="${y}" width="${W - 4}" height="${H - 4}" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice">${a}</svg>${label(x + 6, y + 17, lab ?? nm, 14)}`; }); console.error("KB:", kb.join(" | ")); page(n * W, Math.ceil(cells.length / n) * H, s); };
const S = {
  closeups1() { sheet(NM.slice(0, 10).map((n) => [n, PIC[n][2]]), 5, 240); }, closeups2() { sheet(NM.slice(10).map((n) => [n, PIC[n][2]]), 5, 240); },
  motion() { const c = []; for (const [n, a, b] of [["swap", 0, 1], ["grab", 0.1, 1], ["heelFoot", 0, 1], ["armLift", 0, 1]]) for (let i = 0; i < 10; i++) { const u = a + (b - a) * i / 9; c.push([n, u, `${n} ${u.toFixed(2)}`]); } sheet(c, 10, 120); },
  props() {
    let s = "", big = []; const box = (x, y, w, h, md, bg, n, f) => { SC.mood(md); const a = f(); big.push(`${n} ${(a.length / 1000).toFixed(1)}`); s += `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="0 0 ${w - 4} ${h - 4}"><rect width="${w}" height="${h}" fill="${M[bg]}"/>${a}</svg>${label(x + 6, y + 18, n)}`; };
    const key = (f, x, y, w, h, vb) => { s += `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice"><image href="data:image/jpeg;base64,${fs.readFileSync(new URL("../../../../../storyboards/series/legend/santa-compana/design/ref/" + f, import.meta.url)).toString("base64")}" width="756" height="1344"/></svg>`; };
    key("key-I1-A-v2.jpg", 0, 0, 360, 640, "245 750 290 470"); box(360, 0, 360, 640, "night", "vestD", "cross frame 0: near, wax", () => { const c = PR.cross({ x: 190, y: 270, h: 520, ang: 8, near: 0.6, wax: 1 }), h = handAt("boy", "holdUs", { grip: c.at.grip, k: crossK(520) * 1.15, ang: 8, fdir: 50, grey: 1, owner: null }); return h.under + c.svg + h.over; });
    key("key-I5-v1.jpg", 720, 0, 240, 400, "315 730 135 220"); box(960, 0, 240, 400, "night", "shroudD", "cross old: worn, wax", () => PR.cross({ x: 120, y: 205, h: 350, worn: 1, wax: 0.6 }).svg);
    box(720, 400, 240, 240, "night", "shroudD", "200 px", () => PR.cross({ x: 75, y: 120, h: 200 }).svg + PR.cross({ x: 180, y: 120, h: 130 }).svg); box(960, 400, 240, 240, "candle", "linenD", "earth 200", () => PR.cross({ x: 120, y: 120, h: 200, earth: 1, ang: -14 }).svg);
    box(0, 640, 480, 560, "candle", "linenD", "cross 900 px, earth, worms (upper part)", () => PR.cross({ x: 270, y: 480, h: 900, ang: -14, earth: 1 }).svg);
    [0, 0.12, 0.35, 1].forEach((l, i) => box(480 + i * 130, 640, 130, 190, "night", "linen", "land " + l, () => PR.waxDrop({ x: 63, y: 85, r: 44, land: l }).svg)); [0.25, 0.55, 0.8].forEach((l, i) => box(480 + i * 130, 830, 130, 190, "morning", "linen", "scratch " + l, () => PR.waxDrop({ x: 63, y: 75, r: 44, scratched: l }).svg)); box(870, 830, 130, 190, "night", "vestD", "falling", () => PR.waxFall({ x: 63, y: 110, r: 36 }).svg);
    box(1000, 640, 200, 190, "morning", "wood", "chalk 760 / 300", () => PR.chalk({ x: 98, y: 80, k: 700, dust: 1 }).svg + PR.chalk({ x: 98, y: 150, k: 300, ang: -20 }).svg); box(1000, 830, 200, 190, "gold", "wood", "tower", () => PR.bowlTower({ x: 98, y: 175, r: 52, n: 6 }).svg);
    box(480, 1020, 260, 180, "morning", "wood", "bowl his", () => PR.bowl({ x: 128, y: 70, r: 105 }).svg); box(740, 1020, 260, 180, "gold", "wood", "bowl hers, swell", () => PR.bowl({ x: 128, y: 70, r: 105, who: "girl", swell: 1, rings: 0.4 }).svg); box(1000, 1020, 200, 180, "morning", "wood", "spoon", () => PR.spoon({ x: 70, y: 100, w: 180, ang: -10, soup: 1 }).svg);
    box(0, 1200, 220, 300, "rain", "mud", "shovel", () => PR.shovel({ x: 110, y: 230, len: 260, earth: 0.7 }).svg); box(220, 1200, 240, 300, "evening", "grassD", "sack", () => PR.sack({ x: 118, y: 270, w: 180 }).svg); box(460, 1200, 160, 300, "night", "snowD", "stick", () => PR.stick({ from: [60, 50], to: [90, 280], w: 16 }).svg); box(620, 1200, 380, 300, "gold", "woodD", "flour", () => PR.flourBoard({ c: [188, 148], rx: 92, ry: 70, prints: [[180, 170, 9]] }).svg); box(1000, 1200, 200, 300, "candle", "woodD", "worm, clods", () => PR.worm({ x: 95, y: 80, l: 120, w: 13, t: 1 }).svg + PR.clods({ at: [[60, 200, 34], [130, 215, 24], [100, 250, 12]] }).svg);
    console.error("KB:", big.join(" | ")); page(1200, 1500, s);
  },
  hands() {
    let s = ""; const W = 172, H = 172, cell = (c, r, n, f, md = "night", bg = "vestD") => { SC.mood(md); s += `<svg x="${c * W}" y="${r * H}" width="${W - 4}" height="${H - 4}" viewBox="0 0 ${W * 2} ${H * 2}"><rect width="400" height="400" fill="${M[bg]}"/>${f()}</svg>${label(c * W + 5, r * H + 15, n, 13)}`; };
    const names = Object.keys(POSES).filter((p) => !["holdFront", "holdSide"].includes(p)); const pole = (h) => { const [x, y] = h.at.grip; return `<path d="M${x - 28} -20L${x + 28} -20L${x + 26} 400L${x - 26} 400Z" fill="${M.cross}" stroke="${E.ink}" stroke-width="9"/>`; };
    names.forEach((p, i) => ["boy", "girl"].forEach((who, j) => cell(i % 7, Math.floor(i / 7) * 2 + j, `${who} ${p}`, () => { const h = (who === "boy" ? boyHand : girlHand)(p, { x: 90, y: 185, k: 430, ang: 0, step: 0.2, owner: null }), held = /hold|close|lift/.test(p); return h.under + (held ? pole(h) : p === "draw" ? PR.chalk({ x: h.at.grip[0] + 24, y: h.at.grip[1], k: 430 }).svg : p === "fist" ? PR.chalk({ x: h.at.grip[0], y: h.at.grip[1] - 60, k: 430, ang: -90 }).svg : "") + h.over; }, "gold", "apronD")));
    const r0 = Math.ceil(names.length / 7) * 2; for (let a = 0; a < 4; a++) { cell(a, r0, "boy age " + a, () => { const h = boyHand("rest", { x: 130, y: 170, k: 400, age: a, owner: null }); return h.svg + cuff({ who: "boy", from: [-260, 190], to: [130, 170], k: 400, age: a, log: false }).svg; }); cell(a, r0 + 1, "girl age " + a, () => { const h = girlHand("flat", { x: 130, y: 170, k: 400, age: a, grey: 1, owner: null }); return h.svg + cuff({ who: "girl", from: [-260, 190], to: [130, 170], k: 400, age: a, log: false, wax: a === 0 ? 1 : 0 }).svg; }); }
    [0.25, 0.5, 0.75].forEach((u, i) => { cell(4 + i, r0, "grey runs in " + u, () => boyHand("rest", { x: 80, y: 170, k: 430, greyU: u, owner: null }).svg); cell(4 + i, r0 + 1, "pink comes back " + u, () => girlHand("reach", { x: 80, y: 185, k: 430, grey: 1, greyU: u, to: "hold", u, owner: null }).svg); });
    page(W * 7, H * (r0 + 2), s);
  },
};
if (main) { SC.resetIds(); SC.mood("night"); if (what.startsWith("one:")) { const [n, u] = what.slice(4).split(","); page(1080, 1920, pic(n, +(u ?? PIC[n][2]))); } else S[what](); }

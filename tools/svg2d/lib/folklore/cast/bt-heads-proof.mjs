// After you: PROOF of bt-heads.mjs.   node tools/svg2d/lib/folklore/cast/bt-heads-proof.mjs [mio | taro | man | rhyme | all | turn] [--out dir]   writes the sheets as JPG (long edge <= 1200)
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import * as BT from "../../legend-bt-look.mjs";
import { mioHead, taroHead, manHead, MIO_EXPR, TARO_EXPR, MAN_EXPR, blinkAt } from "./bt-heads.mjs";
const args = process.argv.slice(2), OUT = args.includes("--out") ? args[args.indexOf("--out") + 1] : "/tmp/bt-people"; mkdirSync(OUT, { recursive: true });
const REF = new URL("../../../../../storyboards/series/legend/betobeto/design/ref/cast-sheet-v1.jpg", import.meta.url);
const refUri = () => `data:image/jpeg;base64,${readFileSync(REF).toString("base64")}`;
const VIEWS = [0, 18, 38, 60, 75, 90, 118, 150, 180, -150, -75, -38], HEAD = { mio: mioHead, taro: taroHead, man: manHead };
const EXTRA = { mio: () => ({}), taro: (e) => ({ tears: { cry: 1, sob: 1, shout: 0.7, scared: 0.0, lost: 0.35, polite: 0.6, hope: 0.4 }[e] ?? 0 }), man: (e) => ({ tears: { forgive: 1, ashamed: 0.7, far: 0.8, numb: 0.3 }[e] ?? 0 }) };
const CROP = { mio: [[757, 128, 140, 200], [912, 124, 146, 204]], taro: [[766, 354, 134, 176], [918, 354, 134, 176]], man: [[550, 226, 172, 140]] };
export function headSheet(who, mood = "lantern") {
  BT.resetIds(); BT.mood(mood); const EX = { mio: MIO_EXPR, taro: TARO_EXPR, man: MAN_EXPR }[who], names = Object.keys(EX), COL = 6, c = 200, k = who === "man" ? 112 : 142; let s = "", y = 110, i = 0;
  const put = (o, label) => { const x = c * (i % COL) + c / 2, yy = y + Math.floor(i / COL) * c, h = HEAD[who]({ x, y: yy, k, t: 0.9, seed: 3, ...o }); s += h.back + h.front + `<text x="${x}" y="${yy + 92}" font-size="13" fill="#fff" text-anchor="middle">${label}</text>`; i++; };
  for (const v of VIEWS) put({ yaw: v }, `yaw ${v}`); for (const e of names) put({ yaw: who === "mio" && e === "stiff" ? 4 : 12, expr: e, ...EXTRA[who](e) }, e);
  if (who === "mio") { put({ yaw: 10, snow: 0.6 }, "snow .6"); put({ yaw: 160, snow: 1 }, "snow 1 back"); put({ yaw: 10, expr: "listen", lamp: 1, rim: { side: 1, col: BT.E.rim } }, "lamp + rim"); put({ yaw: 10, expr: "calm", talk: 0.3 }, "talk .3"); put({ yaw: 10, expr: "calm", talk: 0.65 }, "talk .65"); put({ yaw: 10, expr: "calm", talk: 1 }, "talk 1"); put({ yaw: 40, pitch: 25, expr: "polite" }, "pitch 25"); put({ yaw: 10, pitch: -18 }, "pitch -18"); put({ yaw: 150, pitch: -14 }, "up, from behind"); }
  if (who === "taro") { put({ yaw: 10, frost: 1, expr: "lost" }, "frost 1"); put({ yaw: 10, expr: { from: "sob", to: "open", u: 0.5 }, tears: 1 }, "sob > open .5"); put({ yaw: 25, pitch: 24, expr: "polite" }, "pitch 24"); put({ yaw: 0, pitch: -14 }, "pitch -14"); put({ yaw: 10, expr: "calm", talk: 0.65 }, "talk .65"); }
  if (who === "man") { put({ yaw: 10, hat: false }, "hat off"); put({ yaw: 80, hat: false }, "hat off"); put({ yaw: 180, hat: false }, "hat off"); put({ yaw: 6, pitch: 15 }, "pitch 15"); put({ yaw: 6, pitch: 35 }, "pitch 35"); put({ yaw: 6, pitch: 70 }, "pitch 70"); put({ yaw: 6, pitch: -12, expr: "far", tears: 1 }, "pitch -12"); }
  const H0 = y + Math.ceil(i / COL) * c - 80; let x = 20; for (const [cx, cy, w, h] of CROP[who]) { const z = 300 / h; s += `<svg x="${x}" y="${H0}" width="${w * z}" height="300" viewBox="${cx} ${cy} ${w} ${h}"><image href="${refUri()}" width="1100" height="733"/></svg>`; x += w * z + 20; }
  for (const e of { mio: ["stiff", "shout"], taro: ["scared", "joy"], man: ["forgive"] }[who]) { const kk = who === "man" ? 150 : 205, h = HEAD[who]({ x: x + 125, y: H0 + 150, k: kk, yaw: e === "stiff" ? 8 : 2, expr: e, snow: e === "shout" ? 0.6 : undefined, tears: e === "forgive" ? 1 : 0, t: 0.7 }); s += h.back + h.front; x += 270; }
  const H = H0 + 320; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 ${H}" width="1200" height="${H}"><rect width="1200" height="${H}" fill="${BT.M.night2}"/>${s}</svg>`;
}
export function bigSheet(L, mood = "lantern", W = 1200, H = 760) { BT.resetIds(); BT.mood(mood); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${BT.M.night2}"/>${L.map(([who, o]) => { const h = HEAD[who]({ t: 0.7, seed: 3, ...o }); return h.back + h.front; }).join("")}</svg>`; }
export const turnSheet = (who, ex = "calm") => bigSheet(Array.from({ length: 24 }, (_, i) => [who, { x: 75 + (i % 8) * 150, y: 110 + Math.floor(i / 8) * 200, k: who === "man" ? 78 : 118, yaw: i * 8 - 2, expr: ex }]), "lantern", 1200, 620);
export async function shoot(list) {   // [[name, svg, width]]
  const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(); const p = await b.newPage();
  for (const [name, svg] of list) { const m = svg.match(/width="(\d+)" height="(\d+)"/), w = +m[1], h = +m[2], z = Math.min(1, 1200 / Math.max(w, h)); await p.setViewportSize({ width: Math.round(w * z), height: Math.round(h * z) }); await p.setContent(`<body style="margin:0">${svg.replace(/width="\d+" height="\d+"/, `width="${Math.round(w * z)}" height="${Math.round(h * z)}"`)}</body>`); await p.screenshot({ path: `${OUT}/${name}.jpg`, type: "jpeg", quality: 88 }); console.log(`${OUT}/${name}.jpg`, Math.round(svg.length / 1024), "KB svg"); }
  await b.close();
}
void blinkAt; void writeFileSync;
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const w = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--out"), all = !w.length || w.includes("all"), L = [];
  for (const q of ["mio", "taro", "man"]) if (all || w.includes(q)) L.push([`heads-${q}`, headSheet(q)]);
  if (all || w.includes("rhyme")) L.push(["rhyme", bigSheet([["mio", { x: 330, y: 380, k: 460, yaw: 4, expr: "stiff" }], ["taro", { x: 880, y: 380, k: 460, yaw: 4, expr: "wide" }]])]);
  if (w.includes("turn")) for (const q of ["mio", "taro", "man"]) L.push([`turn-${q}`, turnSheet(q)]);
  await shoot(L);
}

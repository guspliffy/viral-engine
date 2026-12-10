// Kishi room proof (builder TC). node storyboards/series/legend/kishi/proof/room-sheet.mjs
// Renders every S2 view at threat 0 and 0.8 (full frame: shell + props + light + grade + vignette + grain), prints luminance + near-black % per view,
// writes room-sheet-a.png (the 6 room views) and room-sheet-b.png (the 3 crack views), anchors-room.json, and one full frame room-full-*.png (--full view th).
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import * as LK from "../../../../../tools/svg2d/lib/legend-kishi-look.mjs";
import * as KW from "../../../../../tools/svg2d/lib/legend-kishi-world.mjs";
import * as RM from "../../../../../tools/svg2d/lib/legend-kishi-room.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const DIR = new URL("./", import.meta.url).pathname, DESIGN = new URL("../design/", import.meta.url).pathname;
let YARD = null; try { YARD = await import("../../../../../tools/svg2d/lib/legend-kishi-yard.mjs"); } catch { YARD = null; }
const CASES = [
  ["R-WIDE", { fire: 0.9 }, 0], ["R-WALL", { fire: 0.9, still: true }, 0.75], ["R-GRAN", { fire: 0.9 }, 0.5], ["R-GRIND", { fire: 0.9 }, 0.2],
  ["R-DOOR", { fire: 0.5, bar: "lean", slivers: 1 }, 0.9], ["R-BAR", { fire: 0.5, bar: "across", slivers: 1 }, 0.85],
  ["R-CRACKFACE", { warm: 0.6, backdrop: true }, 0.8], ["R-CRACKWIDE", { warm: 0.6, backdrop: true }, 0.7], ["R-CRACKTELE", { warm: 0.6, backdrop: true }, 0.9],
];
function frame(vn, o, th) {
  LK.resetIds(); RM.resetIds(); LK.mood(th);
  const S = RM.room({}, 1.3, { view: vn, ...o }); let people = "";
  if (RM.CRACKVIEWS.includes(vn) && YARD?.yard) { try { const Y = YARD.yard({}, 1.3, { view: vn, night: 1 }); people = Y.back + (Y.mid ?? "") ; } catch { people = ""; } }
  return { S, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${LK.defs()}</defs><rect width="1080" height="1920" fill="${LK.M.roofIn}"/>${S.back}${people}${S.mid}${S.front}${S.light}${LK.grade()}${LK.vignette()}${LK.grain(5)}</svg>` };
}
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
const stats = async (png) => pg.evaluate(async (b64) => {
  const im = new Image(); im.src = "data:image/png;base64," + b64; await im.decode();
  const c = document.createElement("canvas"); c.width = 270; c.height = 480; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 270, 480); const d = x.getImageData(0, 0, 270, 480).data; let s = 0, nb = 0;
  for (let i = 0; i < d.length; i += 4) { const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; s += l; if (l < 25.5) nb++; }
  return { lum: +(s / (d.length / 4) / 2.55).toFixed(1), black: +(nb / (d.length / 4) * 100).toFixed(1) };
}, png.toString("base64"));
const shot = async (svg) => { await pg.setContent(`<body style="margin:0;background:#000">${svg}</body>`); return pg.screenshot({ type: "png" }); };
const argFull = process.argv.indexOf("--full");
if (argFull > 0) {
  const vn = process.argv[argFull + 1], th = +process.argv[argFull + 2] || 0, cs = CASES.find((c) => c[0] === vn), { svg, S } = frame(vn, cs[1], th);
  writeFileSync(DIR + `room-full-${vn}-${th}.png`, await shot(svg)); console.log("wrote", `room-full-${vn}-${th}.png`, "missing:", S.missing.join(","));
  await browser.close(); process.exit(0);
}
const cells = [], rows = [];
for (const [vn, o, th0] of CASES) for (const th of [0, 0.8, ...(th0 && th0 !== 0.8 ? [th0] : [])]) {
  const { svg, S } = frame(vn, o, th), png = await shot(svg), st = await stats(png);
  if (th !== 0 && th !== 0.8) { console.log(`${vn.padEnd(12)} th ${th} (SHOT) lum ${st.lum}%  near-black ${st.black}%`); continue; }
  if (th === 0 && S.props) {   // FX-R 6: story props in frame (>= 3 per room view) and none within 0.6 hh of a head
    const heads = ["kStool", "girlKneel", "granny"].map((k) => S.at[k]).filter((a) => a.head.x > -50 && a.head.x < 1130 && a.head.y > -50 && a.head.y < 1970);
    const inF = S.props.filter((p) => p.x > 0 && p.x < 1080 && p.y > 0 && p.y < 1920), bad = inF.filter((p) => heads.some((a) => Math.hypot(p.x - a.head.x, p.y - a.head.y) < 0.6 * 25.5 * a.k));
    console.log(`   props in frame ${inF.length}: ${inF.map((p) => p.kind).join(",")}  within 0.6hh of a head: ${bad.map((p) => p.kind).join(",") || "none"}`);
  }
  cells.push({ vn, th, png: png.toString("base64"), ...st }); console.log(`${vn.padEnd(12)} th ${th}  lum ${st.lum}%  near-black ${st.black}%  missing: ${S.missing.join(",") || "-"}${YARD ? "" : "  (no yard lib: backdrop stand-in)"}`);
}
// contact sheets: 6 columns x 2 rows (threat 0 on top, 0.8 below) <= 1200 px
async function sheet(names, file) {
  const cw = Math.min(Math.floor(1200 / names.length), 337), ch = Math.round(cw * 1920 / 1080), Wd = cw * names.length, Ht = ch * 2;
  let body = ""; names.forEach((vn, i) => [0, 0.8].forEach((th, r) => { const c = cells.find((q) => q.vn === vn && q.th === th); body += `<image x="${i * cw}" y="${r * ch}" width="${cw}" height="${ch}" href="data:image/png;base64,${c.png}"/><text x="${i * cw + 4}" y="${r * ch + 14}" font-size="12" font-family="monospace" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${vn} ${th} L${c.lum} B${c.black}</text>`; }));
  const p2 = await browser.newPage({ viewport: { width: Wd, height: Ht } }); await p2.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${Wd}" height="${Ht}">${body}</svg></body>`);
  writeFileSync(DIR + file, await p2.screenshot({ type: "png" })); await p2.close(); console.log("wrote", file, Wd + "x" + Ht);
}
await sheet(["R-WIDE", "R-WALL", "R-GRAN", "R-GRIND", "R-DOOR", "R-BAR"], "room-sheet-a.png");
await sheet(["R-CRACKFACE", "R-CRACKWIDE", "R-CRACKTELE"], "room-sheet-b.png");
// anchors-room.json: per view, screen x, y (head), kcm (px per cm at the person), khh = 25.5 * kcm
const anchors = {}; const NAMES = Object.keys(RM.PEOPLE).concat(["crackEye"]);
for (const [vn] of CASES) { LK.mood(0); const S = RM.room({}, 0, { view: vn }); for (const nm of NAMES) { const a = S.at[nm]; if (!a) continue; (anchors[nm] ??= {})[vn] = { x: Math.round(a.head.x), y: Math.round(a.head.y), kcm: +a.k.toFixed(2), khh: +(25.5 * a.k).toFixed(1), feet: [Math.round(a.x), Math.round(a.y)] };
  if (nm === "kStool" || nm === "girlKneel" || nm === "granny") anchors[nm].plan = RM.PEOPLE[nm].p, anchors[nm].headH = RM.PEOPLE[nm].head; }
  const b = S.at.barHands; (anchors.barHands ??= {})[vn] = { L: [Math.round(b.L.x), Math.round(b.L.y)], R: [Math.round(b.R.x), Math.round(b.R.y)], kcm: +b.L.k.toFixed(2), khh: +(25.5 * b.L.k).toFixed(1) }; }
anchors._note = "x, y = HEAD (hands for barHands) in px on 1080x1920; feet = ground point; kcm = px per cm at that spot; khh = 25.5 * kcm (stock k). plan = [x, y] cm, headH = head height cm. doorBack0..2 = three standing backs at the door (plan y 172-176, head 163 / 173 / 143), ASSUMED spots; crackEye = [0,262,155] seen from the crack camera. Hearth / grind / doorIn = prop anchors.";
writeFileSync(DESIGN + "anchors-room.json", JSON.stringify(anchors, null, 1));
console.log("wrote anchors-room.json");
await browser.close();

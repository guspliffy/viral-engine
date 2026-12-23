// Only in the mirror: A4's PROOF of the taxi inside and the props. No people: plain ovals at BP's numbers.
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-bd-taxi-proof.mjs grey|views|I1|twin|props|motion|some <VIEW:mood:{json}:t> ... [--out dir] [--name file]     default out: out/bd-A4/ ; --out sheets = the project's sheets folder
//   PF.stand(view) -> svg ovals; PF.frame(view, mood, o, t) -> whole 1080 x 1920 <svg>. Prints KB and mean luminance of every tile.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import * as BD from "./legend-bd-look.mjs";
import * as BP from "./legend-bd-plan.mjs";
import * as SX from "./legend-bd-props.mjs";
import * as BT from "./legend-bd-taxi.mjs";
const f = (v) => Math.round(v * 10) / 10, REF = "/home/user/viral-engine/storyboards/series/legend/balete-drive/design/ref/";
export const root = (body, w = 1080, h = 1920) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
export function stand(view, skip = []) {
  const H = BP.VIEWS[view]?.heads ?? {}, out = { lady: "", people: "" };
  for (const who in H) { if (skip.includes(who)) continue; const q = H[who], c = { driver: BD.M.skin, lady: BD.M.mask, girl: BD.M.gskin, woman: BD.M.yskin }[who], st = `stroke="${BD.INK}" stroke-width="${f(q.k * 0.02)}"`, hh = `<ellipse cx="${q.x}" cy="${q.y}" rx="${f(q.k * 0.37)}" ry="${f(q.k * 0.5)}" fill="${c}" ${st}/>`;
    if (who === "lady") out.lady += hh; else out.people += (view !== "PHONE" ? `<path d="M${f(q.x - q.k * 1.02)},${f(q.y + q.k * 2.4)}Q${f(q.x - q.k)},${f(q.y + q.k * 0.75)} ${q.x},${f(q.y + q.k * 0.62)}Q${f(q.x + q.k)},${f(q.y + q.k * 0.75)} ${f(q.x + q.k * 1.02)},${f(q.y + q.k * 2.4)}Z" fill="${BD.M.shirt}" ${st}/>` : "") + hh; }
  return out;
}
export function frame(view, mood = "night", o = {}, t = 0) {
  BD.resetIds(); BD.mood(mood); const R = BT.inside(view, t, { stand: true, ...o }), S = stand(view, [...(o.driver === false ? ["driver"] : []), ...(o.mirror === "towel" || o.mirror === "empty" || o.noLady ? ["lady"] : []), ...(o.skip ?? [])]);
  const cid = BD.uid("k"), gl = R.glass.mirror ?? R.glass.lid, lady = S.lady && gl ? `<clipPath id="${cid}"><path d="${SX.po(gl)}"/></clipPath><g clip-path="url(#${cid})">${S.lady}</g>` : "";
  return root(BD.defs() + `<rect width="1080" height="1920" fill="${BD.INK}"/>` + R.back + lady + R.mid + R.wrap(S.people) + R.front + R.light + BD.grade() + BD.vignette() + BD.grain(3));
}
let PAGE = null, BROWSER = null;
export async function shot(svg, w = 360, h = 640, type = "png") { if (!BROWSER) { const { chromium } = createRequire(import.meta.url)("playwright"); BROWSER = await chromium.launch(); } PAGE ??= await BROWSER.newPage(); await PAGE.setViewportSize({ width: w, height: h }); await PAGE.setContent(`<body style="margin:0;background:#222">${svg.replace(/<svg ([^>]*)width="\d+" height="\d+"/, `<svg $1width="${w}" height="${h}"`)}</body>`); return PAGE.screenshot({ type, ...(type === "jpeg" ? { quality: 88 } : {}) }); }
export async function lum(png) { await PAGE.setContent("<canvas id=c></canvas>"); return PAGE.evaluate(async (b) => { const i = new Image(); i.src = "data:image/png;base64," + b; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let s = 0, k = 0; for (let j = 0; j < d.length; j += 4) { const l = d[j] * 0.299 + d[j + 1] * 0.587 + d[j + 2] * 0.114; s += l; if (l < 40) k++; } return [Math.round(s / (d.length / 4) / 2.55), Math.round((k / (d.length / 4)) * 100)]; }, png.toString("base64")); }
// tiles: [{ label, svg | img }] in rows of `cols`, each tile w px wide
export async function sheet(tiles, file, cols = 4, w = 290, ratio = 16 / 9) {
  const h = Math.round(w * ratio), cells = []; for (const q of tiles) { let b, tx = q.label; if (q.img) b = readFileSync(q.img); else { b = await shot(q.svg, q.w ?? w * (tiles.length < 3 ? 2 : 1), q.w ? Math.round(q.w * ratio) : h * (tiles.length < 3 ? 2 : 1)); const [m, k] = await lum(b); tx += ` ${Math.round(q.svg.length / 1024)}KB L${m} k${k}`; console.log(tx); } cells.push(`<div style="width:${w}px;font:12px sans-serif;color:#eee"><img src="data:image/${q.img ? "jpeg" : "png"};base64,${b.toString("base64")}" style="width:${w}px;height:${h}px;object-fit:cover;display:block">${tx}</div>`); }
  const rows = Math.ceil(cells.length / cols), W = cols * (w + 6) + 6, H = rows * (h + 22) + 6; await PAGE.setViewportSize({ width: W, height: H }); await PAGE.setContent(`<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:6px;padding:6px;box-sizing:border-box">${cells.join("")}</body>`); const buf = await PAGE.screenshot({ type: "jpeg", quality: 86 }); writeFileSync(file, buf); console.log(file, W, H);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(k); if (i < 0) return d; const v = a[i + 1]; a.splice(i, 2); return v; };
  let dir = opt("--out", "out/bd-A4"); if (dir === "sheets") dir = "/mnt/project-files/videos/folklore-legend/balete-drive/sheets"; const name = opt("--name", null), cols = +opt("--cols", 4), tw = +opt("--w", 290); mkdirSync(dir, { recursive: true });
  const T = (view, mood = "night", o = {}, t = 0.4, label) => ({ label: label ?? `${view} ${mood}`, svg: frame(view, mood, o, t) }), key = (k) => ({ label: k, img: REF + k + ".jpg" }), cmd = a.shift();
  const S = {
    grey: () => [[key("key-I1-v2"), T("FRONT_IN"), key("key-I5-v1"), T("PHONE", "hope", { mirror: "towel" }), T("REAR"), T("PROFILE")], 6, 190],
    some: () => [a.map((q) => { const m = q.match(/^(\w+):?(\w*):?(\{.*\})?:?([\d.]*)$/); return T(m[1], m[2] || "night", m[3] ? JSON.parse(m[3]) : {}, +(m[4] || 0.4), q); }), cols, tw],
    ...(BT.SHEETS?.(T, key, SX, root) ?? {}),
  }[cmd]?.(); if (!S) throw new Error("which sheet?");
  await sheet(S[0], `${dir}/${name ?? "taxi-" + cmd}.jpg`, S[1], S[2]); await BROWSER.close();
}

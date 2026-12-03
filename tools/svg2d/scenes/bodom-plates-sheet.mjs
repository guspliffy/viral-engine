// Lake Bodom plates sheet (T1 trace kit, 3 Dec 2026): per plate the painted PNG | the trace | the layers in false colour | a shift test on magenta.
// USAGE (the director reads this)
//   BOP=<plate id> [BOP_PNG=<png>] [BOP_JSON=<json>] [BOP_MODE=sheet|phone|full] [BOP_SHIFT=0.06] [BOP_LAYER=<name>]
//     node tools/svg2d/render.mjs tools/svg2d/scenes/bodom-plates-sheet.mjs out/bodom/plates/x.mp4 --stills 0 --dir out/bodom/plates
//   BOP_JSON defaults to assets/plates/bodom/<id>.json; BOP_PNG defaults to the sol-hero folder (bodom-plate-<id>.png).
//   sheet = 4 panels of 470x835 + the count line; phone = 4 panels of 360x640; full = one panel per BOP_PANEL (0 png, 1 trace, 2 layers, 3 shift) at the
//   plate's own size. BOP_LAYER=far shows only that layer (and the ones behind it) in the trace panel, to look at one split.
//   Panels: (1) the PNG, (2) all traced paths in draw order, (3) false colour: sky blue, far green, mid yellow, near orange, fg red,
//   backfill (bf) white; (4) the layers drawn each shifted by (its d x BOP_SHIFT x plate width) to the left on MAGENTA: magenta that shows
//   is a hole a camera move of that size would open (the sheet's runner counts it).
//   The tools/svg2d/plate-holes.py reads panel (4) of a phone / sheet still and prints the magenta share.
import fs from "node:fs";
const E = process.env, ID = E.BOP || "p03", MODE = E.BOP_MODE || "sheet", SHIFT = +(E.BOP_SHIFT ?? 0.06);
const JF = E.BOP_JSON || `assets/plates/bodom/${ID}.json`, J = JSON.parse(fs.readFileSync(JF, "utf8"));
const PF = E.BOP_PNG || `/mnt/project-files/videos/old-cartoon/crime-bodom/sol-hero/bodom-plate-${ID}.png`;
const PNG = fs.existsSync(PF) ? "data:image/png;base64," + fs.readFileSync(PF).toString("base64") : "";
const AR = J.h / J.w, PW = MODE === "phone" ? 360 : MODE === "full" ? J.w : 470, PH = Math.round(PW * AR), G = 8, HEAD = MODE === "full" ? 0 : 74;
export const [W, H] = MODE === "full" ? [J.w, J.h] : [4 * PW + 5 * G, PH + HEAD + 2 * G];
export const FPS = 30, DUR = 1;
const COL = { sky: "#3b82f6", far: "#22c55e", mid: "#eab308", near: "#f97316", fg: "#dc2626" }, ORDER = J.layers.map((l) => l.id);
const dOf = Object.fromEntries(J.layers.map((l) => [l.id, l.d]));
const only = E.BOP_LAYER, show = (p) => !only || ORDER.indexOf(p.layer) <= ORDER.indexOf(only);
const grp = (fn, filt = () => true) => J.paths.filter(filt).map(fn).join("");
const vb = `0 0 ${J.w} ${J.h}`;
const panel = (i, inner, x) => `<svg x="${x}" y="${HEAD + G}" width="${PW}" height="${PH}" viewBox="${vb}" overflow="hidden"><rect width="${J.w}" height="${J.h}" fill="#555"/>${inner}</svg>`;
const cnt = (l) => J.paths.filter((p) => p.layer === l && !p.bf).length, bfc = (l) => J.paths.filter((p) => p.layer === l && p.bf).length;
const png = () => PNG ? `<image href="${PNG}" width="${J.w}" height="${J.h}"/>` : `<text x="20" y="60" font-size="40" fill="#fff">no png</text>`;
const seam = (p) => J.seam ? ` stroke="${p.fill}" stroke-width="${J.seam}" stroke-linejoin="round"` : "";   // cutout traces: a same-colour hairline closes the seams
const trace = () => grp((p) => `<path d="${p.d}" fill="${p.fill}"${seam(p)}/>`, show);
const guides = () => Object.values(J.lines || {}).map((l) => `<polyline points="${l.map(([x, y]) => `${x * J.w},${y * J.h}`).join(" ")}" fill="none" stroke="#fff" stroke-width="${J.w / 150}" stroke-dasharray="${J.w / 40} ${J.w / 80}"/>`).join("")
  + (J.rects || []).map((r) => `<rect x="${r.r[0] * J.w}" y="${r.r[1] * J.h}" width="${(r.r[2] - r.r[0]) * J.w}" height="${(r.r[3] - r.r[1]) * J.h}" fill="none" stroke="#fff" stroke-width="${J.w / 150}"/>`).join("");
const falseCol = () => grp((p) => `<path d="${p.d}" fill="${p.bf ? "#ffffff" : COL[p.layer]}" stroke="#000" stroke-width="0.4" stroke-opacity="0.35"/>`) + guides();
const shifted = () => `<rect width="${J.w}" height="${J.h}" fill="#ff00ff"/>` + ORDER.map((l) => `<g transform="translate(${-(dOf[l] * SHIFT * J.w).toFixed(1)},0)">${grp((p) => `<path d="${p.d}" fill="${p.fill}"${seam(p)}/>`, (p) => p.layer === l)}</g>`).join("");
const lab = (t, x, y, sz = 15, fill = "#e8e4d8") => `<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="${sz}" fill="${fill}">${t}</text>`;
export const draw = () => {
  if (MODE === "full") { const k = +(E.BOP_PANEL ?? 1); return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${vb}">${[png, trace, falseCol, shifted][k]()}</svg>`; }
  const tot = J.paths.length, bf = J.paths.filter((p) => p.bf).length;
  const head = lab(`${J.id}  ${J.w}x${J.h}  ${tot} paths (${tot - bf} traced + ${bf} backfill)  ${J.palette.length} colours  json ${Math.round(fs.statSync(JF).size / 1024)} KB`, G, 22, 16, "#fff")
    + lab(J.layers.map((l) => `${l.id} d${l.d}: ${cnt(l.id)}+${bfc(l.id)}bf`).join("   "), G, 44, 14, "#cfc")
    + lab(`1 PNG   2 trace   3 layers: sky blue, far green, mid yellow, near orange, fg red, backfill white   4 shift test on magenta (near moves ${(SHIFT * 100).toFixed(0)} % of the width)`, G, 66, 12, "#aaa");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#1a1a1a"/>${head}${[png, trace, falseCol, shifted].map((f, i) => panel(i, f(), G + i * (PW + G))).join("")}</svg>`;
};

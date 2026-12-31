// Izanami: A5's proof of the world above (mouth, valley, home). Plain ovals stand in for the people at IP's numbers.
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-iz-above-proof.mjs mouth-views|mouth-close|valley|home-views|one <place> <view> <t> [json o]   [--out dir] [--tag x]     prints KB and mean luminance per tile
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync, mkdirSync } from "node:fs";
import * as IZ from "./legend-iz-look.mjs";
import * as IP from "./legend-iz-plan.mjs";
import * as IM from "./legend-iz-mouth.mjs";
import * as IV from "./legend-iz-valley.mjs";
import * as IU from "./legend-iz-under.mjs";
import * as IL from "./legend-iz-light.mjs";
import * as IH from "./legend-iz-home.mjs";
let OWN = 0; const size = (P) => Object.values(P).flatMap((v) => (v && typeof v === "object" ? Object.values(v) : [v])).reduce((a, v) => a + (typeof v === "string" ? v.length : 0), 0);
const V = IP.VIEWS, REF = fileURLToPath(new URL("../../../storyboards/series/legend/izanami/design/ref/", import.meta.url));
const head = ([x, y, k], c, body = true, a = 0.92) => `<g opacity="${a}" stroke="#150d26" stroke-width="6">` + (body ? `<path d="M${x - k * 0.95},${y + k * 5}Q${x - k * 0.9},${y + k * 0.75} ${x},${y + k * 0.62}Q${x + k * 0.9},${y + k * 0.75} ${x + k * 0.95},${y + k * 5}Z" fill="${c[1]}"/>` : "") + `<ellipse cx="${x}" cy="${y}" rx="${k * 0.39}" ry="${k * 0.5}" fill="${c[0]}"/></g>`;
const HIM = () => [IZ.M.skin, IZ.M.tunic], HER = () => [IZ.M.wskin, IZ.M.robe], HAG = () => [IZ.M.hskin, IZ.M.rag];
const blob = ([x, y], r, c) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.7}" fill="${c}" stroke="#150d26" stroke-width="6"/>`;
export function mouthFrame(view, t, o = {}, ovals = true) {
  IZ.resetIds(); IZ.mood(view === "SHOUT.A" ? "valley" : "day"); const P = IM.mouth(view, t, o); OWN = size(P); const [a, b] = view.split("."), v = b && V[a][b] ? V[a][b] : V[a], her = v.izanami, him = v.him; let inG = "", out = "";
  if (ovals) { if (her) inG = head(her, HER()); if (view === "SHUT.A") inG = `<rect x="200" y="300" width="400" height="1700" fill="${IZ.M.wskin}"/><ellipse cx="400" cy="860" rx="62" ry="32" fill="#fff" stroke="#150d26" stroke-width="8"/><circle cx="400" cy="860" r="26" fill="#150d26"/>`; if (v.hand) out += blob(v.hand, 70, IZ.M.wskin); if (him && view !== "SHUT.A") out += head(him, HIM(), view !== "OUT"); }
  return IZ.defs() + P.back + P.gap.svg + (inG ? IM.clipG(P.gap.clip, inG) : "") + P.gap.shade + P.rock + out + P.front + P.light + IZ.grade() + IZ.vignette() + IZ.grain(7);
}
export function valleyFrame(view, t, o = {}, ovals = true) { IZ.resetIds(); IZ.mood("valley"); const P = IV.valley(view, t, o); OWN = size(P); return IZ.defs() + P.back + (ovals && view === "VALLEY" ? head(V.VALLEY.him, HIM().map((c, i) => (i ? c : IZ.M.hair))) : "") + P.front + IZ.grade() + IZ.vignette() + IZ.grain(7); }
export function homeFrame(view, t, o = {}, ovals = true) { IZ.resetIds(); IZ.mood(o.mood ?? (/OFFER|COMES/.test(view) ? "hflame" : "home")); const P = IH.home(view, t, o); OWN = size(P); const v = V[view.split(".")[0]]; let s = "";
  if (ovals) { if (view === "KISS") s = head(v.hag, HAG()) + head(v.him, HIM()) + blob(v.lips, 80, IZ.M.hskin); if (view === "TEETH.B") s = blob(v.hands, 230, IZ.M.skin); if (view === "TEETH.C" || view === "OFFER") s = head(v.him, HIM()) + (v.hand ? blob(v.hand, 70, IZ.M.skin) : ""); if (view === "COMES") s = blob([v.hands[0] - 170, v.hands[1]], 220, IZ.M.skin) + blob([v.hands[0] + 190, v.hands[1] - 40], 220, IZ.M.hskin); }
  const L = /OFFER|COMES/.test(view) ? IL.pool({ ...IP.poolAt(view), t }) : { floor: "", dark: "", screen: "" };
  return IZ.defs() + P.back + L.floor + s + P.front + L.dark + L.screen + P.light + IZ.grade() + IZ.vignette() + IZ.grain(7); }
export function caveFrame(view, t, o = {}, ovals = true) { IZ.resetIds(); IZ.mood("blue"); const U = IU.under(view, t, o), v = V.KISS; OWN = size(U); return IZ.defs() + U.back + U.mid + (ovals ? head(v.hag, HAG()) + head(v.him, HIM()) + blob(v.lips, 80, IZ.M.hskin) : "") + U.front + IZ.grade() + IZ.vignette() + IZ.grain(7); }
export const frame = { cave: caveFrame, mouth: mouthFrame, valley: valleyFrame, home: homeFrame };
const svgRoot = (b, w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="${w}" height="${h}">${b}</svg>`;
export async function sheet(tiles, file, { cols = 4, tw = 290 } = {}) {
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch(), H = Math.round(tw * 16 / 9), shots = [];
  for (const t of tiles) { if (t.img) { shots.push(`data:image/jpeg;base64,${readFileSync(t.img).toString("base64")}`); continue; } const svg = t.svg(), pg = await br.newPage({ viewport: { width: tw, height: H } }); t.kb = Math.round(OWN / 1024); if (/NaN|undefined/.test(svg)) console.log("BAD NUMBER in", t.label, svg.match(/.{80}(NaN|undefined).{20}/)?.[0]); await pg.setContent(`<body style="margin:0">${svgRoot(svg, tw, H)}</body>`); shots.push("data:image/png;base64," + (await pg.screenshot()).toString("base64")); await pg.close(); }
  const rows = Math.ceil(tiles.length / cols), pg = await br.newPage({ viewport: { width: cols * (tw + 6) + 6, height: rows * (H + 24) + 6 } });
  await pg.setContent(`<body style="margin:0;background:#222">` + tiles.map((t, i) => `<img src="${shots[i]}" style="position:absolute;left:${6 + (i % cols) * (tw + 6)}px;top:${6 + Math.floor(i / cols) * (H + 24)}px;width:${tw}px;height:${H}px"><div style="position:absolute;left:${8 + (i % cols) * (tw + 6)}px;top:${6 + Math.floor(i / cols) * (H + 24) + H}px;font:13px sans-serif;color:#ddd">${t.label}${t.kb ? ` ${t.kb} KB` : ""}</div>`).join(""));
  await pg.waitForLoadState("load"); const lum = await pg.evaluate(async () => Promise.all([...document.images].map(async (im) => { await im.decode(); const c = document.createElement("canvas"); c.width = 54; c.height = 96; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 54, 96); const d = x.getImageData(0, 0, 54, 96).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; return s / d.length * 4 / 2.55; })));
  tiles.forEach((t, i) => console.log(`${t.label.padEnd(30)} mean ${lum[i].toFixed(0)} %  ${t.kb ? t.kb + " KB" : ""}`)); mkdirSync(file.replace(/\/[^/]*$/, ""), { recursive: true }); await pg.screenshot({ path: file, type: "jpeg", quality: 88 }); await br.close(); console.log(file);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(k); return i < 0 ? d : a.splice(i, 2)[1]; }, OUT = opt("--out", "/mnt/project-files/videos/folklore-legend/izanami/sheets"), tag = opt("--tag", ""), F = (n) => `${OUT}/${n}${tag}.jpg`, tl = (p, v, t, o, l, ov) => ({ label: l ?? `${v} ${t}`, svg: () => frame[p](v, t, o, ov) });
  if (a[0] === "mouth-views") await sheet([tl("mouth", "OUT", 62), tl("mouth", "ROCK", 66.2), tl("mouth", "FACEGAP", 69), tl("mouth", "OPENHAND", 71.5), { img: REF + "key-I6.jpg", label: "key I6" }, tl("mouth", "PUSH.A", 73.3), tl("mouth", "PUSH.B", 74.6), tl("mouth", "SHUT.A", 76), tl("mouth", "SHUT.B", 79.2, { cracks: 0.9 }), tl("mouth", "SHOUT.A", 82, { cracks: 1, glow: 0.35 })], F("mouth-views"), { cols: 5, tw: 232 });
  if (a[0] === "mouth-close") await sheet([66.4, 67.7, 70.2, 72.5, 76.8, 78.05].map((t) => tl("mouth", "PUSH.B", t, {}, `t ${t} closed ${IM.closed(t).toFixed(2)}`, false)), F("mouth-close"), { cols: 6, tw: 192 });
  if (a[0] === "valley") await sheet([[0], [0.25], [0.5], [0.75], [1]].map(([u]) => tl("valley", "VALLEY", 80 + u * 1.6, { dark: { at: u } }, `VALLEY dark ${u}`)).concat([0.15, 0.55, 1].map((u) => tl("valley", "SHOUT.B", 83.2 + u, { dark: { at: 1 }, born: u }, `SHOUT.B born ${u}`)), [0.35, 1].map((u) => tl("valley", "HILL", 84.6 + 1.7 * u, { roll: { at: u }, born: 1 }, `HILL roll ${u}`))), F("valley"), { cols: 5, tw: 232 });
  if (a[0] === "home-views") { await sheet([tl("home", "TEETH.A", 87, { glide: 0.1 }), tl("home", "TEETH.A", 88.8, { glide: 1 }, "TEETH.A glide 1"), tl("home", "TEETH.B", 89.2), tl("home", "TEETH.C", 91), { img: REF + "key-I1-v2.jpg", label: "key I1-v2" }, tl("home", "OFFER", 93), tl("home", "COMES", 95), tl("home", "KISS", 97), tl("home", "KISS", 97, {}, "KISS empty", false), tl("cave", "KISS", 0, {}, "KISS cave (A4)", false)], F("home-views"), { cols: 5, tw: 232 }); }
  if (a[0] === "one") await sheet([tl(a[1], a[2], +a[3], a[4] ? JSON.parse(a[4]) : {}, null, a[5] !== "bare")], F(`one-${a[1]}-${a[2]}`), { cols: 1, tw: 640 });
}

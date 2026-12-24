// Was it like this?: proof sheets of water, stall and things. USAGE: NODE_PATH=/opt/node-tools/node_modules node tools/svg2d/lib/legend-nb-ws-proof.mjs <sheet> [outdir]   sheet = grey | water | views | things | motion | one:<VIEW>[:t] ; code: stand(view, t, o) -> svg string with ovals at NP's numbers
import * as NB from "./legend-nb-look.mjs";
import * as NP from "./legend-nb-plan.mjs";
import * as TH from "./legend-nb-things.mjs";
import { water } from "./legend-nb-water.mjs";
import { existsSync, readFileSync, mkdirSync } from "node:fs";
const stallMod = existsSync(new URL("./legend-nb-stall.mjs", import.meta.url)) ? await import("./legend-nb-stall.mjs") : null;
const { M, E } = NB, COL = { shiro: ["skin", "ochre"], haru: ["wskin", "robe"], old: ["oskin", "coatG"], ghost: ["wax", "coatG"], guard: ["yskin", "guard"] };
const MOOD = { LANEBACK: "lane", LANEFWD: "lane", COUNTER: "stall", NECK: "stall", HANDFACE: "stall", WIPE: "stall", RISE: "dark", REACH: "dark", SPEAK: "dark", LIPS: "dark", LEGS: "dark", CHIME: "dark" };
export const DEF = { WATER1: { lamp: { ...NP.VIEWS.WATER1.lantern, a: 1 } }, SLEEVE: { lamp: { ...NP.VIEWS.SLEEVE.lantern, a: 1 } }, FIST: { lamp: { x: 850, y: 1160, r: 26, a: 0.9 } }, CLAPPERS: { lamp: { ...NP.VIEWS.CLAPPERS.lantern, a: 1 } }, BENCH: { rings: [{ x: 860, y: 1700, t: -0.6 }] }, NECK: { brush: [880, 560] }, RISE: { roof: 1, lamp: 0, steam: 0.4, t0: -0.35 }, REACH: { roof: 1, lamp: 0, broken: 0.5 }, SPEAK: { lamp: 0 }, LIPS: { lamp: 0 }, LEGS: { lamp: 0, broken: 0.6, roof: 1 }, CHIME: { lamp: 0, broken: 1, roof: 1 } };
const dummy = (who, h) => { const c = COL[who] ?? COL.haru, k = h.k, w = who === "ghost" ? 0.68 : 0.76; return `<path d="M${h.x - k * 0.95} ${h.y + k * 3.4}C${h.x - k * 1.05} ${h.y + k * 1.1} ${h.x - k * 0.7} ${h.y + k * 0.66} ${h.x} ${h.y + k * 0.62}S${h.x + k * 1.05} ${h.y + k * 1.1} ${h.x + k * 0.95} ${h.y + k * 3.4}z" fill="${M[c[1]]}" stroke="${E.ink}" stroke-width="5"/><ellipse cx="${h.x}" cy="${h.y}" rx="${k * w / 2}" ry="${k / 2}" fill="${M[c[0]]}" stroke="${E.ink}" stroke-width="5" transform="rotate(${h.roll ?? 0} ${h.x} ${h.y})"/>`; };
export function stand(view, t = 1, o = {}, people = true) {
  NB.resetIds(); const V = NP.VIEWS[view]; NB.mood(MOOD[view] ?? "water"); const oo = { ...(DEF[view] ?? {}), ...o }, s = V.set === "water" ? water(view, t, oo) : stallMod.stall(view, t, oo), H = V.heads, d = (w) => people && H[w] ? dummy(w, H[w]) : "", th = [];
  if (V.lantern && view !== "FIST") th.push(TH.lantern({ ...V.lantern, t, ...(view === "BENCH" ? { float: true, lit: 0, turn: t * 9 } : { swing: 3 * Math.sin(t * 2) }) }));
  if (V.lamp) th.push(TH.lampHeld({ ...V.lamp, t, lit: oo.lamp ?? 1 })); if (s.at.chime) th.push(TH.chime({ ...s.at.chime, t, ...TH.ringing(t, [[0.4, 0.8]], 0.4), lit: V.set === "stall" && oo.lamp !== 0 ? 1 : 0.2 }));
  const ts = th.map((q) => q.svg).join(""), late = V.set === "lane" || view === "BENCH";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${NB.defs()}${s.back}${d("ghost")}${d("old")}${s.mid}${late ? "" : ts}${d("haru")}${d("shiro")}${d("guard")}${s.front}${late ? ts : ""}${th.map((q) => q.light).join("")}${s.light}${NB.grade()}${NB.vignette()}${NB.grain(3)}</svg>`;
}
const LV = ["LANEBACK", "LANEFWD", "COUNTER", "NECK", "HANDFACE", "WIPE", "RISE", "REACH", "SPEAK", "LIPS", "LEGS", "CHIME"], WV = ["WATER1", "SLEEVE", "MOUTH", "FIST", "HANDFIND", "BENCH", "CLAPPERS"], REF = new URL("../../../storyboards/series/legend/noppera/design/ref/", import.meta.url);
const pic = (f) => `<svg viewBox="0 0 1080 1920"><image href="data:image/jpeg;base64,${readFileSync(new URL(f, REF)).toString("base64")}" width="1080" height="1920"/></svg>`;
export function things(t = 0.5) {
  NB.resetIds(); NB.mood("water"); const a = [TH.lantern({ x: 190, y: 330, r: 150, t }), TH.lantern({ x: 480, y: 250, r: 80, swing: 18, t }), TH.lantern({ x: 240, y: 920, r: 150, lit: 0, float: true, t, turn: 30 }), TH.lampHeld({ x: 500, y: 640, r: 80, t }), TH.lampHeld({ x: 640, y: 560, r: 40, lit: 0, t })];
  for (const [x, y, r, h, l, w] of [[640, 20, 40, [], 0, 0.3], [800, 20, 56, [[0.1, 1]], 1, 1], [980, 20, 80, [], 0, 0.6], [1110, 380, 46, [[0.3, 1]], 0.5, 0.5], [800, 440, 110, [[0, 0.7]], 0, 0.2]]) a.push(TH.chime({ x, y, r, t, lit: l, ...TH.ringing(t, h, w) })); a.push(TH.chime({ x: 1010, y: 860, r: 60, t, tilt: -50 }));
  return `<svg viewBox="0 0 1200 1200">${NB.defs()}<rect width="1200" height="1200" fill="${M.night2}"/><rect y="900" width="1200" height="400" fill="${M.water}"/>${a.map((q) => q.svg).join("")}${a.map((q) => q.light).join("")}</svg>`;
}
if (process.argv[1]?.endsWith("legend-nb-ws-proof.mjs")) {
  const { snap } = await import("../../../storyboards/series/legend/noppera/tools/snap.mjs"), [what, dir = "out/nb-ws"] = process.argv.slice(2), O = (f) => `${dir}/${f}`; mkdirSync(dir, { recursive: true });
  if (what === "grey") await snap([{ svg: pic("key-i1-v2.jpg"), label: "key-i1" }, { svg: stand("WATER1"), label: "WATER1" }, { svg: pic("key-i7-v1.jpg"), label: "key-i7" }, { svg: stand("BENCH"), label: "BENCH" }, { svg: pic("ghost-big-v3.jpg"), label: "ghost-big-v3" }, { svg: stand("REACH"), label: "REACH" }, { svg: pic("ghost-big-v1.jpg"), label: "ghost-big-v1" }, { svg: stand("COUNTER"), label: "COUNTER" }], O("ws-grey.jpg"), { w: 290, cols: 4 });
  if (what === "water") await snap([{ svg: pic("key-i1-v2.jpg"), label: "key-i1" }, { svg: stand("WATER1"), label: "WATER1" }, { svg: pic("key-i7-v1.jpg"), label: "key-i7" }, { svg: stand("BENCH"), label: "BENCH" }], O("ws-water.jpg"), { w: 296, cols: 4 });
  if (what === "views") await snap([...WV, ...(stallMod ? LV : [])].map((v) => ({ svg: stand(v), label: v })), O("ws-views.jpg"), { w: 166, cols: 7 });
  if (what === "wviews") await snap(WV.map((v) => ({ svg: stand(v), label: v })), O("ws-wviews.jpg"), { w: 290, cols: 4 });
  if (what === "sviews") await snap((process.argv[4]?.split(",") ?? LV).map((v) => ({ svg: stand(v), label: v })), O("ws-sviews.jpg"), { w: 290, cols: 4 });
  if (what === "things") await snap([{ svg: things(), label: "things" }], O("ws-things.jpg"), { w: 1100, cols: 1, crop: [0, 0, 1200, 1200] });
  if (what === "motion") { const L0 = []; for (let i = 0; i < 6; i++) L0.push({ svg: stand("WATER1", 1 + i / 12, { wind: 0.7 }, false), label: `WATER1 ${i}/12` }); for (let i = 0; i < 6; i++) { const t = 0.1 + i * 0.25; L0.push({ svg: stand("RISE", t, { roof: Math.min(1, i / 2), t0: 0.35 }, false), label: `RISE ${t.toFixed(2)}` }); } for (let i = 0; i < 6; i++) { const t = 0.36 + i / 12; L0.push({ svg: stand("CHIME", t, {}, false), label: `CHIME ${t.toFixed(2)}` }); } await snap(L0, O("ws-motion.jpg"), { w: 194, cols: 6 }); }
  if (what?.startsWith("one:")) { const [, v, tt] = what.split(":"); await snap([{ svg: stand(v, +(tt ?? 1), {}, process.argv[4] !== "bare"), label: v }], O(`one-${v}.jpg`), { w: 640, cols: 1 }); }
}

// Proofs of K1 (heads, bust beside the keys, ready poses, mother + shape).   node legend-kk-people-proof.mjs [heads | key | poses | mother | all] [outdir]
import { snap } from "../../../storyboards/series/legend/karakoncolos/tools/snap.mjs";
import * as KK from "./legend-kk-look.mjs";
import * as KP from "./legend-kk-plan.mjs";
import * as PP from "./legend-kk-people.mjs";
import { gulHead, motherHead, KK_EXPR } from "./folklore/cast/kk-heads.mjs";
import { chest } from "./legend-kk-props.mjs";
import { readFileSync } from "node:fs";
const what = process.argv[2] ?? "all", dir = process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/karakoncolos/sheets", V = KP.VIEWS, G = (v, w = "gul") => { const [x, y, k] = V[v].people[w]; return { x, y, k }; };
const bg = { snow: () => KK.M.sky2, storm: () => KK.M.snowS, fire: () => KK.mix(KK.M.wall, KK.M.wallD, 0.5), day: () => KK.M.wall };
const shot = (label, mood, fn) => { KK.resetIds(); PP.resetIds(); KK.mood(mood); const s = fn(); return { label, svg: `<rect width="1080" height="1920" fill="${bg[mood]()}"/>` + (typeof s === "string" ? s : s.svg) }; };
const key = (f) => ({ label: f, svg: `<image href="data:image/jpeg;base64,${readFileSync(new URL(`../../../storyboards/series/legend/karakoncolos/design/ref/${f}.jpg`, import.meta.url)).toString("base64")}" width="1080" height="1920"/>` });
const head = (H, o) => { const h = H({ x: 540, y: 900, k: 760, t: 0.7, ...o }); return h.back + h.front; };
export const POSES = [
  ["5B point", "snow", (u) => PP.pointFar({ ...G("POINT"), t: u, u })],
  ["12 run", "snow", (u) => PP.runToUs({ ...G("RUN"), t: u * 0.6, step: 0.1 + u * 0.8, snowIn: 0.4, snow: 0.4 })],
  ["13 reach", "snow", (u) => PP.reachOut({ ...G("CORNER"), t: u, u, snow: 0.3 })],
  ["17 cover", "storm", (u) => PP.coverMouth({ ...G("WHITE"), t: u, cover: u * 2, drop: Math.max(0, u - 0.5) * 660, snow: 0.6, snowIn: 0.6, wind: 0.3 })],
  ["18 over", "storm", (u) => { const s = PP.stormShape({ t: u * 2, scrape: u }), g = PP.coverMouth({ ...G("OVER"), t: u, snow: 0.6, snowIn: 0.7, frost: 0.4, look: [0.2, -1], expr: "terror" }); return s.back + s.front + `<rect y="1010" width="1080" height="910" fill="${KK.M.log}"/>` + s.hand + g.svg; }],
  ["19 tears", "storm", (u) => PP.coverMouth({ ...G("TEARS"), t: u, tear: u, frozenTear: true, frost: 0.8, snowIn: 0.8, snow: 0.6 })],
  ["20A away", "snow", (u) => PP.runAway({ ...G("HOUSE"), t: u * 0.6, step: 0.1 + u * 0.8, snowIn: 0.5, snow: 0.4 })],
  ["20B boots", "snow", (u) => PP.bigBoots({ step: 1 + u * 1.5, k: 165 })],
  ["22 drop", "fire", (u) => PP.dropDown({ ...G("FIRESIDE"), t: u, u, frost: 0.4 })],
  ["23 yawn", "fire", (u) => PP.leanBack({ ...G("WALL"), t: 1, yawn: u })],
];
if (process.argv[1]?.endsWith("legend-kk-people-proof.mjs")) {
  if (what === "heads" || what === "all") await snap([...[0, 40, 85, 150].map((y) => shot(`calm ${y}`, "fire", () => head(gulHead, { yaw: y }))), ...Object.keys(KK_EXPR).filter((e) => e !== "calm").map((e, i) => shot(e, "fire", () => head(gulHead, { yaw: [0, 40, 0, -40][i % 4], expr: e, look: e === "stiff" ? [0.8, 0] : [0, 0] }))), shot("frozen tear, frost", "storm", () => head(gulHead, { expr: "lipsShut", tear: 1, frozenTear: true, frost: 0.8, snowIn: 0.8 })), shot("mother", "day", () => head(motherHead, { expr: "smile", yaw: 25 }))], `${dir}/gul-heads.jpg`, { w: 235, cols: 5, crop: [60, 420, 960, 960] });
  if (what === "key" || what === "all") { const c = { crop: [60, 880, 1000, 1040], w: 590, cols: 2 }; await snap([shot("snow", "snow", () => PP.bust({ ...G("FRONT"), t: 0.7, expr: "afraid", look: [0.8, 0], snowIn: 0.6, snow: 0.7 })), key("key-i1-v2"), shot("fire", "fire", () => PP.bust({ ...G("FIRE"), t: 0.7, expr: "frozen", scarf: "off", wet: 0.9, tear: 0.2, rim: KK.E.fireRim, light: 1 })), key("key-i6-v2")], `${dir}/gul-key.jpg`, c); }
  if (what === "poses" || what === "all") await snap(POSES.flatMap(([l, m, f]) => [0, 0.5, 1].map((u) => shot(`${l} ${u}`, m, () => f(u)))), `${dir}/poses.jpg`, { w: 195, cols: 6 });
  if (what === "mother" || what === "all") { const [x, y, k] = V.DAY.people.mother; await snap([...[0, 0.35, 0.62, 1].map((u) => shot(`6B ${u}`, "day", () => { const p = PP.chestPush({ x, y, k, t: u, u, chest: [V.DAY.chest[0], V.DAY.chest[1] - 160], held: ([a, b]) => `<rect x="${a - 24}" y="${b - 60}" width="48" height="200" rx="10" fill="${KK.M.wood}" stroke="${KK.INK}" stroke-width="6"/>` }), c = chest({ x: V.DAY.chest[0], y: V.DAY.chest[1], k: V.DAY.chest[2], open: p.lid }); return p.front + c.back + p.hands + c.front; })), shot("stands", "day", () => PP.person("mother", { x: 540, y: 420, k: 210, t: 1, expr: "smile", yaw: 15 })), shot("150", "day", () => PP.person("mother", { x: 540, y: 420, k: 210, t: 1, yaw: 150 })), shot("no shawl", "day", () => PP.person("mother", { x: 540, y: 420, k: 210, t: 1, yaw: -40, shawl: false })), shot("shape", "storm", () => PP.stormShape({ t: 1.2, scrape: 0.5 }))], `${dir}/mother.jpg`, { w: 290, cols: 4 }); }
}
// the numbers: no NaN, every id once, no hand that jumps (> 90 px in 1/60 of a move; 5B aims beyond the arm on purpose) or misses its target, weight
if (process.argv[1]?.endsWith("legend-kk-people-proof.mjs") && (what === "check" || what === "all")) {
  const V1 = KP.VIEWS, [mx, my, mk] = V1.DAY.people.mother, list = [...POSES, ["6B chest", "day", (u) => PP.chestPush({ x: mx, y: my, k: mk, t: u, u, chest: [V1.DAY.chest[0], V1.DAY.chest[1] - 160] })], ["18 shape", "storm", (u) => PP.stormShape({ t: u * 2, scrape: u })], ["1 bust", "snow", (u) => PP.bust({ ...G("FRONT"), t: u, snow: 0.6, snowIn: 0.6, yaw: -60 + 120 * u, expr: { from: "stiff", to: "scream", u } })]];
  for (const [l, m, f] of list) { let last = null, jump = 0, miss = 0, kb = 0, bad = "", where = ""; for (let i = 0; i <= 60; i++) { KK.resetIds(); PP.resetIds(); KK.mood(m); const r = f(i / 60), s = r.svg ?? r; kb = Math.max(kb, s.length / 1024); if (/NaN|undefined|Infinity/.test(s)) bad += ` NaN@${i}`; const ids = [...s.matchAll(/ id="([^"]+)"/g)].map((q) => q[1]); if (new Set(ids).size !== ids.length) bad += ` twice@${i}`; const have = new Set(ids); for (const q of s.matchAll(/(?:href="#|url\(#)([^")]+)/g)) if (!have.has(q[1])) { bad += ` lost ${q[1]}@${i}`; break; } if (r.at) { for (const h of ["handL", "handR", "crown", "elbowL", "elbowR"]) if (last?.[h] && r.at[h]) { const d = Math.hypot(r.at[h][0] - last[h][0], r.at[h][1] - last[h][1]); if (d > jump) { jump = d; where = `${h} u ${(i / 60).toFixed(2)}`; } } last = r.at; for (const S of ["L", "R"]) miss = Math.max(miss, r.miss?.[S] ?? 0); } } console.log(`${bad || jump > 90 || miss > (l === "5B point" ? 30 : 12) ? "LOOK" : "ok  "} ${l.padEnd(10)} ${kb.toFixed(0)} KB  jump ${jump.toFixed(0)} px ${where}  miss ${miss}${bad.slice(0, 90)}`); }
}

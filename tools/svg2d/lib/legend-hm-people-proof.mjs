// Proof sheets of K1, the five people of "Hide your teeth".      node tools/svg2d/lib/legend-hm-people-proof.mjs [heads | frame0 | smile | poses | near | strips | gates | all] [outdir]
// ============================== USAGE ==============================
//   The POSES below are good starting values for the shots: copy the call, change t and the expression.      gates = no picture: same output twice, ids unique, weights, reach, jumps between frames
// ===================================================================
import { snap } from "../../../storyboards/series/legend/headless-mule/tools/snap.mjs";
import { readFileSync } from "node:fs";
import * as HM from "./legend-hm-look.mjs";
import * as HP from "./legend-hm-plan.mjs";
import * as PP from "./legend-hm-people.mjs";
import * as NP from "./legend-hm-people-near.mjs";
import { HEADS } from "./folklore/cast/hm-heads.mjs";
const at = (v, w) => { const [x, y, k] = HP.VIEWS[v].people[w]; return { x, y, k }; }, start = (m) => { HM.resetIds(); PP.resetIds(); HM.mood(...[m].flat()); };
const key = (f) => ({ svg: `<image href="data:image/jpeg;base64,${readFileSync(new URL(`../../../storyboards/series/legend/headless-mule/design/ref/${f}.jpg`, import.meta.url)).toString("base64")}" width="1080" height="1920"/>`, label: f });
const bg = (c, g, c2 = "earth") => `<rect width="1080" height="1920" fill="${HM.M[c]}"/>` + (g ? `<rect y="${g}" width="1080" height="1920" fill="${HM.M[c2]}"/>` : "");
const MISS = [], say = (n, p) => { for (const [s, v] of Object.entries(p.miss ?? {})) if (v > 12) MISS.push(`${n} ${s} ${Math.round(v)} px`); return p; };
const P = (n, w, o) => say(n, PP.person(w, o)).svg;
const WARM = ["night", "fire", 0.45];   // 18, 32: night, but her fire is on his skin

export const POSES = {
  "1 cover": (t = .4, o = {}) => (start("lamp"), bg("wallD") + say("1", PP.coverMouth({ t, ...o })).svg),
  "13 cover": (t = .4, o = {}) => (start("sunset"), bg("wall") + say("13", PP.coverMouth({ from: "rosa", on: "young", t, ...o, a: { ember: .8 } })).svg),
  "3 lie": (t = .6, o = {}) => (start("fire"), bg("hillD", 1200) + P("3", "young", { ...at("LOW", "young"), t, pose: "lieDown", ...o })),
  "28 lie": (t = .6, o = {}) => (start("fire"), bg("hillD", 1200) + P("28", "girl", { ...at("LOW", "girl"), t, pose: "lieDown", cover: "both", expr: "terror", shut: 0, dust: 1, ...o })),
  "7 lift": (t = .6, o = {}) => (start("night"), bg("hillD", 900) + P("7", "young", { ...at("LONG", "young"), t, pose: "liftHead", ...o })),
  "30 lift": (t = .6, o = {}) => (start("night"), bg("hillD", 900) + P("30", "girl", { ...at("LONG", "girl"), t, pose: "liftHead", ...o })),
  "31A": (t = .6, o = {}) => (start("night"), bg("hillD", 1200) + P("31A", "girl", { ...at("OPENA", "girl"), t, pose: "liftFront", tear: 1, dust: 1, ...o })),
  "8 well": (t = .6, o = {}) => (start("morning"), bg("wall", 1560) + P("8", "young", { ...at("WELL", "young"), t, pose: "monsterPlay", yaw: 35, headYaw: 40, expr: "laugh", step: t * 1.6, ...o }) + P("8", "rosa", { ...at("WELL", "rosa"), t, yaw: -30, expr: "laugh", gesture: 1, laughing: 1 })),
  "14 run": (t = .6, o = {}) => (start("sunset"), bg("hillD", 1650) + P("14", "rosa", { ...at("CANE", "rosa"), t, pose: "run", yaw: 150, step: t * 1.7, ...o })),
  "15 look back": (t = .6, o = {}) => (start("night"), bg("hillD", 1650) + P("15", "young", { x: 560, y: 760, k: 200, t, yaw: 135, headYaw: 62, expr: "sees", ...o })),
  "16 stand": (t = .6, o = {}) => (start("night"), bg("hillD", 1560) + P("16", "young", { ...at("FRONT", "young"), t, expr: "breath", ...o })),
  "20B hang": (t = .6, o = {}) => (start("fire"), bg("hillD", 1500) + P("20B", "young", { ...at("GRIPB", "young"), t, pose: "hang", jacket: false, yaw: 35, expr: "terror", swing: .5 * Math.sin(t * 3), hands: { R: { at: [500, 1010], pose: "grip", aim: [.3, -1, 0], z: .5 }, L: { at: [330, 1000], pose: "grip", aim: [0, -1, 0], z: .3 } }, ...o })),
  "22 dawn": (t = .6, o = {}) => (start("dawn"), bg("wall", 1300) + P("22", "rosa", { ...at("DAWN", "rosa"), t, pose: "kneelSit", jacket: true, yaw: -15, expr: "kind", gesture: .5, soot: 1, burn: .5, ...o }) + P("22", "young", { ...at("DAWN", "young"), t, pose: "kneel", yaw: 120, headYaw: 80, jacket: false, expr: "kind" })),
  "23 porch": (t = .6, o = {}) => (start("gold"), bg("wall", 1560) + P("23", "rosaOld", { ...at("PORCH", "rosaOld"), t, pose: "sit", yaw: 20, expr: "laugh" }) + P("23", "old", { ...at("PORCH", "old"), t, wear: "day", pose: "sit", yaw: -25, expr: "kind", hands: { L: { at: [640, 1180], pose: "flat", palm: "up", aim: [-1, .1, 0] } } }) + P("23", "girl", { ...at("PORCH", "girl"), t, wear: "check", pose: "sit", yaw: 10, headYaw: 40, expr: "smileClosed", ...o })),
  "26 kitchen": (t = .6, o = {}) => (start("dusk"), bg("wallD") + P("26", "rosaOld", { ...at("KITCHEN", "rosaOld"), t, pose: "sit", wear: "black", gesture: 1, ember: 1, expr: "sad", ...o })),
  "27 walk": (t = .6, o = {}) => (start("dusk"), bg("wallD", 1390) + P("27", "girl", { ...at("STEP", "girl"), t, pose: "walk", step: t * .9, expr: "fear", yaw: 20, ...o })),
  "2 chair": (t = .6, o = {}) => (start("lamp"), bg("wallD") + P("chair", "rosaOld", { x: 540, y: 600, k: 260, t, pose: "chairSleep", yaw: -15, ...o })),
  "2 half out": (t = .6, o = {}) => (start("lamp"), bg("wallD") + P("halfOut", "old", { x: 420, y: 760, k: 300, t, pose: "halfOut", yaw: 30, expr: "terror", hands: { L: { at: [215, 1450], pose: "rest", palm: "down", aim: [-.1, .95, .3], z: .1, swing: 12 } }, ...o })),
  "32 kneel": (t = .6, o = {}) => (start(WARM), bg("hillD", 1640) + P("32", "girl", { ...at("KNEEL", "girl"), t, pose: "kneelSit", yaw: -14, headYaw: -6, expr: "cry", smile: 1, tear: 1, spark: 1, dust: 1, hands: { L: { at: [250, 1690], pose: "rest", palm: "down", aim: [-.4, .8, .4], z: .3, swing: 24 }, R: { at: [735, 1700], pose: "rest", palm: "down", aim: [.2, .9, .3], z: .3, swing: 24 } }, ...o })),
  "shadow": (t = .6, o = {}) => (start("lamp"), bg("wall") + PP.shadowOf("young", { x: 540, y: 700, k: 210, t, gesture: 1, ...o })),
  "group": (t = .6, o = {}) => (start("morning"), bg("wall", 1560) + PP.group([{ who: "young", x: 400, y: 620, k: 200, t, yaw: 40, expr: "laugh", z: 0 }, { who: "rosa", x: 690, y: 690, k: 200, t, yaw: -35, expr: "smileClosed", z: .2, ...o }]).svg),
};
const n1 = (m, c, fn, g) => (t, o) => { start(m); const r = fn(t, o), y = g ? r.at.dust[1] + 24 : 0; return bg(c) + r.svg + (g ? `<rect y="${y}" width="1080" height="1920" fill="${HM.M.earth}"/>` : ""); };
export const NEAR = {
  "2A half": n1("lamp", "blank", (t = 1, o) => NP.palm({ open: .3, sink: .5, t, ...o })), "2A": n1("lamp", "blank", (t = 1, o) => NP.palm({ t, ...o })), "31B": n1("night", "earth", (t = 1, o) => NP.palm({ size: "girl", dust: 1, t, ...o })),
  "5A": n1("fire", "earth", (t = 1, o) => NP.eyesNear({ shut: .15, t, ...o })), "5B": n1("fire", "earth", (t = 1, o) => NP.fistNear({ close: 1, t, ...o })), "5C": n1("fire", "earth", (t = 1, o) => NP.lipsNear({ press: 1, t, ...o })),
  "6": n1("fire", "hillD", (t = .3, o) => NP.cheekNear({ t, sweat: { u: .5, spark: 1 }, singe: .8, ...o }), 1), "29": n1("fire", "hillD", (t = .3, o) => NP.cheekNear({ who: "girl", t, shut: 0, tear: .3, tearSpark: 1, ...o }), 1),
  "20A reach": n1("fire", "hillD", (t = 1, o) => NP.gripHand({ stage: "reach", bar: true, u: .8, t, ...o })), "20C hold": n1("fire", "hillD", (t = 1, o) => NP.gripHand({ stage: "hold", bar: true, t, ...o })), "18": n1(WARM, "earthD", (t = .5, o) => NP.smileNear({ t, tear: 1, spark: 1, ...o })), "19": n1("night", "earthD", (t = 1, o) => NP.backOver({ t, ...o })),
};
const EX = [["young", { expr: "smileClosed", yaw: 40 }], ["young", { expr: "laugh", yaw: 40 }], ["young", { expr: "terror", yaw: 0 }], ["young", { expr: "eyesShut", yaw: 0 }], ["old", { expr: "dying", yaw: 40 }], ["old", { expr: "laugh", yaw: -40 }], ["old", { expr: "terror", yaw: 20 }], ["old", { expr: "asleep", yaw: 40 }], ["rosa", { expr: "sees", burn: 1 }], ["rosa", { expr: "sad", burn: 1, ember: 1, yaw: 40 }], ["rosa", { expr: "laugh", yaw: -40 }], ["rosa", { expr: "decide" }], ["rosaOld", { expr: "laugh", yaw: 30 }], ["rosaOld", { expr: "asleep", yaw: -35, roll: 20 }], ["rosaOld", { expr: "calm", burn: 1, ember: .8 }], ["rosaOld", { expr: "smileClosed", yaw: 40 }], ["girl", { expr: "cry", tear: 1 }], ["girl", { expr: "terror", yaw: -30 }], ["girl", { expr: "kind", yaw: 40 }], ["girl", { expr: "pressed" }]];
const headCell = (w, o) => { start(o.m ?? "lamp"); const h = HEADS[w]({ x: 540, y: 560, k: 600, t: .7, ...o }); return { svg: bg("wallD") + h.back + h.front, label: `${w} ${o.expr ?? o.yaw}` }; };
const cells = (L) => Object.entries(L).map(([label, f]) => ({ svg: f(), label })), strip = (label, f, L) => L.map(([t, o], i) => ({ svg: f(t, o), label: i ? "" : label }));
const jobs = {
  async heads(d) { const L = ["young", "old", "rosa", "rosaOld", "girl"].flatMap((w) => [...[0, 40, 85, 150].map((yaw) => headCell(w, { yaw })), ...EX.filter((e) => e[0] === w).map((e) => headCell(...e))]); const crop = (f, cx, cy, hh) => { const z = 600 / hh; return { svg: key(f).svg.replace('width="1080" height="1920"', `width="${756 * z}" height="${1344 * z}" x="${540 - cx * z}" y="${560 - cy * z}"`), label: "KEY " + f }; }; await snap([crop("cast-sheet-v1", 158, 138, 113), crop("cast-sheet-v1", 176, 776, 140), crop("cast-sheet-v1", 602, 284, 186), crop("cast-sheet-v1", 395, 830, 132), crop("cast-sheet-v1", 617, 867, 118), crop("key-i1-v1", 268, 594, 230), crop("key-i1-v1", 575, 682, 226), crop("key-i6-v1", 383, 756, 532), ...L], d + "heads.jpg", { w: 145, cols: 8, crop: [0, 0, 1080, 1300] }); },
  async frame0(d) { await snap([key("key-i1-v1"), ...["1 cover", "13 cover"].map((n) => ({ svg: POSES[n](), label: n }))], d + "frame0.jpg", { w: 394, cols: 3 }); },
  async smile(d) { await snap([key("key-i6-v1"), { svg: NEAR["18"](), label: "18" }, key("key-i9-v1"), { svg: POSES["32 kneel"](), label: "32" }], d + "smile.jpg", { w: 296, cols: 4 }); },
  async poses(d) { await snap(cells(POSES).slice(2), d + "poses.jpg", { w: 167, cols: 7 }); },
  async near(d) { await snap([key("key-i6-v1"), ...cells(NEAR)], d + "near.jpg", { w: 166, cols: 7 }); },
  async strips(d) {
    const U = [0, .2, .4, .6, .8, 1], S = (fn) => U.map((u, i) => [1 + i / 10, fn(u)]);
    await snap([...strip("cover close", POSES["1 cover"], S((u) => ({ close: u }))), ...strip("gesture", POSES["22 dawn"], S((u) => ({ gesture: u }))), ...strip("smile 18", NEAR["18"], S((u) => ({ smile: u, tear: u, spark: u }))), ...strip("lift 7", POSES["7 lift"], S((u) => ({ lift: u }))), ...strip("lift 31A", POSES["31A"], S((u) => ({ lift: u }))), ...strip("palm", NEAR["2A"], S((u) => ({ open: u, sink: u }))), ...strip("fist", NEAR["5B"], S((u) => ({ close: u }))), ...strip("drop", NEAR["6"], S((u) => ({ sweat: { u, spark: u }, singe: u }))), ...strip("grip", NEAR["20A reach"], S((u) => ({ stage: u < .5 ? "reach" : "close", u: u < .5 ? u * 2 : u * 2 - 1 }))), ...strip("look back turn", POSES["15 look back"], S((u) => ({ yaw: 170 - 60 * u, headYaw: 170 - 120 * u })))], d + "strips.jpg", { w: 95, cols: 12 });
  },
  async gates() {
    const all = { ...POSES, ...NEAR }, bad = [], heavy = []; MISS.length = 0;
    for (const [n, f] of Object.entries(all)) { const a = f(), b = f(); if (a !== b) bad.push(n + ": not the same twice"); const ids = [...a.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]), dup = ids.filter((v, i) => ids.indexOf(v) !== i); if (dup.length) bad.push(`${n}: id twice ${[...new Set(dup)].slice(0, 3)}`); if (/NaN|undefined|Infinity/.test(a)) bad.push(n + ": NaN / undefined"); const own = new Set(ids), lost = [...a.matchAll(/(?:href="#|url\(#)([^")]+)/g)].map((m) => m[1]).filter((v) => !own.has(v)); if (lost.length) bad.push(`${n}: no such id ${[...new Set(lost)].slice(0, 3)}`); heavy.push([n, Math.round(a.length / 1024)]); }
    // every moving value from start to end in 60 frames: no point of `at` may jump
    const J = (n, fn, lim) => { let q = null; for (let i = 0; i <= 60; i++) { const r = fn(i / 60, 1 + i / 30), a = r.at; for (const p in a) { if (n.startsWith("turn") && /ear|eye|mouth/.test(p) && (p === "ear" || Math.abs(-150 + 5 * i) > 105)) continue; const v = Array.isArray(a[p]?.[0]) ? null : a[p]; if (v && q?.[p] && Math.hypot(v[0] - q[p][0], v[1] - q[p][1]) > lim) { bad.push(`${n}: ${p} jumps ${Math.round(Math.hypot(v[0] - q[p][0], v[1] - q[p][1]))} px at ${i}/60`); } } q = a; } };
    start("lamp"); const reset = () => { HM.resetIds(); PP.resetIds(); }; for (const w of ["young", "old", "rosa", "rosaOld", "girl"]) { J("gesture " + w, (u, t) => (reset(), PP.person(w, { x: 540, y: 700, k: 200, t, gesture: u })), 40); J("walk " + w, (u, t) => (reset(), PP.person(w, { x: 540, y: 700, k: 200, t, pose: "walk", yaw: 40, step: u })), 40); J("turn " + w, (u, t) => (reset(), PP.person(w, { x: 540, y: 700, k: 200, t, yaw: -150 + 300 * u })), 60); }
    J("cover", (u, t) => (reset(), PP.coverMouth({ t, close: u })), 60); J("lift", (u, t) => (reset(), PP.person("young", { x: 540, y: 900, k: 260, t, pose: "liftHead", lift: u })), 40);
    { const end = (d) => { let x = 0, y = 0; for (const q of d.split("c").slice(1)) { const v = q.match(/-?(?:\d+\.?\d*|\.\d+)/g).map(Number); x += v[4]; y += v[5]; } return [x, y]; }, d = "M0 0" + Array.from({ length: 80 }, (_, i) => { const a = i * .08, st = 12.6 * (i % 9 ? .2 : 1), c = Math.cos(a) * st, n = Math.sin(a) * st; return "c" + [c / 3, n / 3, c * 2 / 3, n * 2 / 3, c, n].map((v) => v.toFixed(1)).join(" "); }).join(""), a = end(d), b = end(PP.thinCurve(d)); if (Math.hypot(a[0] - b[0], a[1] - b[1]) > .3) bad.push(`thinCurve moves the outline ${a} -> ${b}`); }
    console.log("bad:", bad.length ? "\n  " + bad.join("\n  ") : "none"); console.log("miss > 12 px:", [...new Set(MISS)].join(", ") || "none"); console.log("KB:", heavy.map((h) => h.join(" ")).join(" | "));
  },
};
if (process.argv[1]?.endsWith("legend-hm-people-proof.mjs")) { const [w = "all", out = "out/k1"] = process.argv.slice(2), d = out.replace(/\/?$/, "/"); for (const n of w === "all" ? ["heads", "frame0", "smile", "poses", "near"] : w.split(",")) await jobs[n](d); }

// Proof sheets of the Headless Mule (Hide your teeth). Opus, 24 Dec 2026.
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-hm-mule-proof.mjs [front] [states] [side] [far] [near] [pops]      (nothing = all five sheets; pops = numbers only: the largest jump of every point of her from frame to frame)
//   -> /mnt/project-files/videos/folklore-legend/headless-mule/sheets/mule-<name>.jpg
// ===================================================================
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import * as HM from "./legend-hm-look.mjs";
import * as HP from "./legend-hm-plan.mjs";
import { mule, muleShot, holeNear, hoofNear, flankPass, bridle, scar } from "./folklore/cast/hm-mule.mjs";
import { snap } from "../../../storyboards/series/legend/headless-mule/tools/snap.mjs";
const OUT = "/mnt/project-files/videos/folklore-legend/headless-mule/sheets/", REF = fileURLToPath(new URL("../../../storyboards/series/legend/headless-mule/design/ref/mule-big-v3.jpg", import.meta.url));
const want = process.argv.slice(2), on = (n) => !want.length || want.includes(n);
const still = (label, f, o = {}) => { HM.resetIds(); const M = HM.mood(o.mood ?? "fire"), r = f(M), hz = o.hz ?? 1000; if (r.miss?.length) console.log("MISS", label, r.miss.join()); console.log(label, `${Math.round((r.svg ?? r).length / 1024)} KB`); const z = o.z ? `transform="translate(${540 - o.z[1] * o.z[0]} ${960 - o.z[2] * o.z[0]}) scale(${o.z[0]})"` : ""; return { label, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920"><g ${z}><rect x="-3000" y="-3000" width="7000" height="${3000 + hz}" fill="${M.sky}"/><rect x="-3000" y="${hz}" width="7000" height="4000" fill="${HM.mix(M.earthD, M.earth, 0.25)}"/>${r.svg ?? r}</g>${HM.grain(3)}</svg>` }; };
if (on("front")) {
  const m = still("coded: mule({ view: front })", () => mule({ x: 550, y: 1500, k: 160, t: 0.8, breath: 0.3, spark: { fl: 0.45, fr: 0.35, hl: 0.4, hr: 0.4 } }), { hz: 960 });
  await snap([{ svg: `<image href="data:image/jpeg;base64,${readFileSync(REF).toString("base64")}" width="1080" height="1920"/>`, label: "the picture (mule-big-v3)" }, m], `${OUT}mule-front.jpg`, { w: 590, cols: 2 });
}
if (on("states")) {
  const B = { x: 550, y: 1500, k: 150 }, L = [["breath -1", { breath: -1, t: 0 }], ["breath 0", { breath: 0, t: 0.6 }], ["breath +1", { breath: 1, t: 1.2 }], ["seen 1", { seen: 1, t: 0.5, hole: [520, 1000], aim: [-0.15, 1], open: 0.95 }], ["cry, held breath", { cry: 1, t: 1.6, breath: 0 }], ["cry, the jerk", { cry: 1, t: 0.79, breath: 0 }], ["out .5", { out: 0.5, t: 0.5, breath: 0 }], ["out 1", { out: 1, t: 0.7, breath: 0 }], ["crouch 0", { crouch: 0, t: 0.4, breath: 0.2, k: 120, y: 1560 }], ["LOW: hoof set down, fire bends", { k: 170, x: 560, hole: [480, 960], bend: [60, 1500], t: 1, breath: 0.2, hooves: { fl: { x: 92, y: 1610, lift: 0.4, show: 0.7 }, fr: { x: 905, y: 1530 } } }]];
  await snap(L.map(([l, o]) => still(l, () => mule({ ...B, ...o }))), `${OUT}mule-states.jpg`, { w: 232, cols: 5 });
}
if (on("side")) {
  const B = { view: "side", dir: 1, x: 560, y: 1300, k: 100, breath: 0.3 }, z = { mood: "night", hz: 1240, z: [0.78, 540, 960] }, L = [["walk .05", { gait: "walk", phase: 0.05, t: 0.1 }], ["walk .4", { gait: "walk", phase: 0.4, t: 0.6 }], ["walk .75", { gait: "walk", phase: 0.75, t: 1.1 }], ["search", { neck: -1, t: 0.5 }], ...[0, 0.25, 0.5, 0.75].map((p, i) => [`gallop ${p}`, { gait: "gallop", phase: p, t: 0.1 + i * 0.11 }]), ["thrown up", { neck: 1, seen: 0.4, t: 0.6 }], ["crying", { neck: -0.7, cry: 1, t: 0.79 }]];
  const S = L.map(([l, o]) => still(l, () => mule({ ...B, ...o }), z)); S.push(still("GRIPB: rear 1, bar in his hand", () => muleShot("GRIPB", { t: 0.7 }), { mood: "night", hz: 1500 })); S.push(still("rear .4", () => muleShot("GRIPB", { t: 0.4, rear: 0.4, bar: null, hole: null, aim: null }), { mood: "night", hz: 1500 }));
  await snap(S, `${OUT}mule-side.jpg`, { w: 290, cols: 4, crop: [-60, 240, 1200, 1400] });
}
if (on("far")) {
  const B = { x: 540, y: 1300, k: 48, breath: 0.3 }, z = { mood: "night", hz: 1230, z: [2.4, 540, 1130] }, L = [...[0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => [`turn ${u}`, { view: "front", turn: u, t: 1 + u }]), ["walks away", { view: "back", gait: "walk", phase: 0.3, t: 0.9 }], ["LONG: cries", { view: "back", cry: 1, t: 1.6, neck: -0.8 }], ["threeq", { view: "threeq", t: 0.4 }]];
  const S = L.map(([l, o]) => still(l, () => mule({ ...B, ...o }), z)); [[26, 0.05], [48, 0.3], [90, 0.5], [150, 0.7], [200, 0.85], [260, 0]].forEach(([k, p]) => S.push(still(`SHOULDER k ${k}, as in the frame`, () => muleShot("SHOULDER", { k, gait: "gallop", phase: p, t: 1 + p, seen: 0.2 }), { mood: "night", hz: 790 })));
  await snap(S, `${OUT}mule-far.jpg`, { w: 232, cols: 5, crop: [0, 240, 1080, 1560] });
}
if (on("near")) {
  const S = [still("COIN", () => { const a = hoofNear({ x: 300, y: 1180, k: 330, t: 1, spark: 0.4 }), b = hoofNear({ x: 760, y: 1400, k: 420, lift: 0.5, sole: 0.9, t: 1, side: -1 }), h = muleShot("COIN", { t: 0.5, bend: [700, 1500], breath: 0.2 }); return { svg: a.ground + b.ground + h.svg + a.svg + b.svg, miss: h.miss }; }), still("CHEEK", () => muleShot("CHEEK", { t: 0.9, breath: 0 })), still("GRIPA, hot", () => muleShot("GRIPA", { t: 0.3, breath: 0.6, hot: 0.8 })), still("the hole, sucked in", () => holeNear({ x: 540, y: 1000, k: 640, t: 0, breath: -1, bridle: false }))];
  for (const u of [0.32, 0.45, 0.58, 0.72]) S.push(still(`PASS ${u}`, () => flankPass({ u }), { mood: "night", hz: 1500 }));
  S.push(still("bridle: cold, hot, on the road", () => bridle({ x: 540, y: 330, k: 460, t: 0.3 }).svg + bridle({ x: 540, y: 1000, k: 460, hot: 1, t: 0.3 }).svg + bridle({ x: 540, y: 1700, k: 420, lie: 1, ang: -8, light: 0.2 }).svg), still("scar: fresh, old", (M) => `<path d="M60 500H1020V1000H60Z" fill="${M.skinY}"/><path d="M60 1080H1020V1580H60Z" fill="${M.skinO}"/>` + scar({ x: 460, y: 750, k: 440, ang: -14, skin: M.skinY, fresh: 1 }) + scar({ x: 460, y: 1330, k: 440, ang: -14, skin: M.skinO })));
  await snap(S, `${OUT}mule-near.jpg`, { w: 232, cols: 5 });
}
if (want.includes("pops")) {
  const run = (name, f, secs, lim) => { let old = null, worst = [0]; for (let i = 0; i <= secs * 30; i++) { HM.resetIds(); const a = f(i / 30).at, p = {}; for (const q in a) if (q !== "tip" && q !== "mid") { const v = a[q]; if (Array.isArray(v) && typeof v[0] === "number") p[q] = v; else for (const r in v) p[`${q}.${r}`] = v[r]; } if (old) for (const q in p) if (old[q]) { const d = Math.hypot(p[q][0] - old[q][0], p[q][1] - old[q][1]); if (d > worst[0]) worst = [d, q, i]; } old = p; } console.log(worst[0] > lim ? "LOOK" : "ok  ", name, `largest step ${worst[0].toFixed(1)} px (${worst[1]} at frame ${worst[2]})`); };
  run("front breathes, cries", (t) => mule({ x: 550, y: 1500, k: 160, t, cry: 1 }), 4, 40); run("front, hole moves", (t) => mule({ x: 560, y: 1500, k: 170, t, hole: [300 + 200 * t, 1050], aim: [-0.6 + 0.4 * t, 1] }), 3, 40); run("side walk k 100", (t) => mule({ view: "side", x: 540, y: 1300, k: 100, t, gait: "walk", phase: t * 0.7 }), 3, 60); run("side gallop k 100", (t) => mule({ view: "side", x: 540, y: 1300, k: 100, t, gait: "gallop", phase: t * 2.2 }), 2, 190); run("side rears k 130", (t) => mule({ view: "side", x: 640, y: 1600, k: 130, t, rear: t / 0.8 }), 1, 110); run("turn k 48, .5 s", (t) => mule({ view: "front", x: 540, y: 790, k: 48, t, turn: t / 0.5 }), 0.6, 60); run("far gallop k 48", (t) => mule({ view: "front", x: 540, y: 790, k: 48, t, gait: "gallop", phase: t * 2.2 }), 2, 60);
}

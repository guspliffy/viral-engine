// PROOF of the two people and their things (Curupira, brief P). 24 Dec 2026.
// USAGE   node proof/people.mjs [outDir]          -> heads.jpg poses-1.jpg poses-2.jpg closeups.jpg
//         node proof/people.mjs check             -> numbers only: every pose through its phases: broken paths, double ids, hands that miss, jumps between two frames, weight
import * as CU from "../../../../../tools/svg2d/lib/legend-cu-look.mjs";
import * as CP from "../../../../../tools/svg2d/lib/legend-cu-plan.mjs";
import * as CO from "../../../../../tools/svg2d/lib/legend-cu-props.mjs";
import * as PP from "../../../../../tools/svg2d/lib/legend-cu-people.mjs";
import { hunterHead, ninaHead } from "../../../../../tools/svg2d/lib/folklore/cast/cu-heads.mjs";
import { snap } from "../tools/snap.mjs";
const V = CP.VIEWS, at = (v, w) => { const P = V[v].people, q = P[w] ?? P[Object.keys(P).find((n) => n.startsWith(w))], [x, y, k] = q; return { x, y, k }; };
const LAMP = { from: [200, 1200], col: "#ffe0a0", a: 0.4 };   // the lantern lights his skin and clothes a little
const CASES = {   // name: [mood, who, options(u)]   u runs 0..1 through the pose
  "1 kneel": ["night", "hunter", (u) => ({ ...at("ROOTS", "hunter"), pose: "kneel", gun: "back", light: LAMP, lantern: { lit: 1 }, expr: "calm", t: 3 * u })],
  "3 basket": ["day", "hunter", (u) => ({ ...at("TREEDAY", "hunter"), pose: "offer", phase: u, basket: true, pitch: -13, expr: "amazed" })],
  "4 promise": ["day", "hunter", (u) => ({ ...at("TREEDAY", "hunter"), yaw: 34, gun: "hand", gunHand: "L", gunAng: 74, expr: "promise", t: u, hands: { R: { at: [385, 1262], z: 0.62, aim: [-0.8, -0.35, 0], palm: "away", pose: "relax", swing: 30 } } })],
  "5 shootAway": ["day", "hunter", (u) => ({ ...at("CLEAR", "hunter"), pose: "shootAway", phase: u, flash: u > 0 && u < 0.2 ? 1 : 0, expr: "easy" })],
  "7 shoulder": ["day", "hunter", (u) => ({ ...at("CLEAR", "hunter"), pose: "shootShoulder", phase: u, belt: true, expr: "easy" })],
  "8 loading": ["eve", "hunter", (u) => ({ ...at("FENCE", "hunter"), pose: "loading", step: u, phase: u * 2, belt: true, expr: "easy" })],
  "9 walk": ["night", "hunter", (u) => ({ ...at("GIANT", "hunter"), pose: "walk", step: u * 2, yaw: 36, gun: "back", belt: true, light: LAMP, lantern: { hand: "R", lit: 1 }, expr: "listen" })],
  "12 run to us": ["night", "hunter", (u) => ({ ...at("CLEAR", "hunter"), pose: "run", step: u * 2, yaw: 18, gun: "back", belt: true, expr: "terror" })],
  "12 run side": ["night", "hunter", (u) => ({ ...at("CLEAR", "hunter"), pose: "run", step: u * 2, yaw: 90, belt: true, lantern: { hand: "L", lit: 0.4 }, expr: "afraid" })],
  "12 run away": ["night", "hunter", (u) => ({ ...at("CLEAR", "hunter"), pose: "run", step: u * 2, yaw: 165, gun: "back", belt: true })],
  "13 fallBack": ["night", "hunter", (u) => ({ ...at("FALL", "hunter"), pose: "fallBack", phase: u, belt: true, expr: "terror" })],
  "15 allFours": ["night", "hunter", (u) => ({ ...at("SEARCH", "hunter"), pose: "allFours", step: u * 2, light: LAMP, lantern: { lit: 1 }, belt: true, expr: "search" })],
  "19 throwFar": ["rain", "hunter", (u) => ({ ...at("TREES", "hunter"), pose: "throwFar", phase: u * 1.4, wet: 1 })],
  "21 sitSleep": ["ember", "hunter", (u) => ({ ...at("SHADOWS", "hunter"), pose: "sitSleep", hat: false, wet: 0.6, drips: false, t: u * 3 })],
  "22 startUp": ["morn", "hunter", (u) => ({ ...at("MORNING", "hunter"), pose: "startUp", phase: u, hat: false, expr: { from: "asleep", to: "startled", u: u * 5 } })],
  "23 back": ["morn", "hunter", (u) => ({ ...at("YARDTOP", "hunter"), pose: "back", t: 3 * u })],
  "6 runJump": ["eve", "nina", (u) => ({ ...at("YARD", "nina6"), pose: "runJump", phase: u, expr: "joy" })],
  "8 runStop": ["eve", "nina", (u) => ({ ...at("FENCE", "nina"), pose: "runStop", phase: u, fenceY: V.FENCE.fenceY, expr: "wait" })],
  "18 wake": ["room", "nina", (u) => ({ ...at("BED", "nina"), pose: "wake", phase: u, expr: "sleepy" })],
  "nina stand": ["morn", "nina", (u) => ({ ...at("YARD", "nina6"), yaw: 20, expr: "calm", t: 3 * u })],
};
const PAIRS = {
  "6 jump": ["eve", (u, t) => PP.catchHer({ hunter: V.YARD.people.hunter6, nina: V.YARD.people.nina6, t, jump: u })], "6 caught": ["eve", (u, t) => PP.catchHer({ hunter: V.YARD.people.hunter6, nina: V.YARD.people.nina6, t, u: Math.max(0.001, u) })],
  "18 held": ["room", (u, t) => PP.holdTight({ hunter: V.BED.people.hunter, nina: V.BED.people.nina, t, u })],
};
const begin = (mood) => { CU.resetIds(); PP.resetIds(); CU.mood(mood); };
const BG = { night: ["leafD", "mud"], day: ["leafL", "mudL"], eve: ["leaf", "mudL"], rain: ["leafD", "mud"], room: ["wall", "mud"], ember: ["wall", "mud"], morn: ["leafL", "mudL"] };
const scene = (mood, r, ground, lamp, k) => { const M = CU.M, [a, b] = BG[mood], g = Math.round(ground ?? 1500), L = lamp ? CO.lanternLight({ x: lamp[0], y: lamp[1], r: 3.6 * k, t: 0, ground: g, lit: 1 }).svg : ""; return CU.defs() + `<rect width="1080" height="1920" fill="${M[a] ?? { night: "#143a34", rain: "#1b3f40" }[mood] ?? "#59463c"}"/><path d="M0 ${g - 40}Q270 ${g - 70} 540 ${g - 45}T1080 ${g - 50}V1920H0Z" fill="${M[b] ?? "#7a5a44"}"/>` + L + r.svg; };
const one = (name, u, t = 0.6) => { const [mood, who, f] = CASES[name]; begin(mood); const o = { t, ...f(u) }, r = PP.person(who, o); return { label: `${name}  ${u}`, svg: scene(mood, r, r.at.ground, o.lantern && r.at.flame, o.k), r }; };
const pair = (name, u) => { const [mood, f] = PAIRS[name]; begin(mood); const r = f(u, 0.6); return { label: `${name}  ${u}`, svg: scene(mood, r, r.people[0].at.ground), r }; };

if (process.argv[2] === "check") {
  const bad = []; let worst = 0, wn = ""; const test = (id, r, prev, k) => { const s = r.svg, ids = [...s.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]), dup = ids.length - new Set(ids).size; if (/NaN|undefined|Infinity/.test(s)) bad.push(`${id}: broken path`); if (dup) bad.push(`${id}: ${dup} double ids`); for (const m of s.matchAll(/(?:href="|url\()#([^")]+)/g)) if (!ids.includes(m[1])) { bad.push(`${id}: ref ${m[1]} missing`); break; } if (s.length > worst && !r.people) { worst = s.length; wn = id; }
    const P = r.people ?? [r]; P.forEach((p, i) => { for (const S of ["L", "R"]) if ((p.miss?.[S] ?? 0) > 12) bad.push(`${id}: hand ${S} of ${i} misses by ${Math.round(p.miss[S])}`); const q = prev && (prev.people ?? [prev])[i]; if (q) for (const n of ["chin", "handL", "handR", "elbowL", "elbowR", "kneeL", "kneeR", "footL", "footR"]) { const a = p.at[n], b = q.at[n]; if (!a || !b) continue; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d > 0.8 * k) bad.push(`${id}: ${n} of ${i} jumps ${Math.round(d)}`); } }); };
  const N = 40; for (const [n, [mood, who, f]] of Object.entries(CASES)) { let prev = null; for (let i = 0; i <= N; i++) { begin(mood); const o = { t: i / 30, ...f(i / N) }, r = PP.person(who, o); test(`${n} ${i}/${N}`, r, prev, o.k); prev = r; } }
  for (const [n, [mood, f]] of Object.entries(PAIRS)) { let prev = null; for (let i = 0; i <= N; i++) { begin(mood); const r = f(i / N, i / 30); test(`${n} ${i}/${N}`, r, prev, 200); prev = r; } }
  console.log(bad.length ? bad.join("\n") : "clean", `\nheaviest person ${Math.round(worst / 1024)} KB (${wn})`);
} else {
  const out = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/curupira/sheets", box = (svg) => `<rect width="1080" height="1920" fill="${CU.M.leafD ?? CU.M.leafS}"/>` + svg;
  const head = (fn, o, label) => { begin("day"); const h = fn({ x: 540, y: 600, k: 620, t: 0.4, ...o }); return { label, svg: box(h.back + h.front) }; };
  const H = [0, 40, 85, 150].map((y) => head(hunterHead, { yaw: y }, `hunter ${y}`)).concat([0, 40, 85, 150].map((y) => head(ninaHead, { yaw: y }, `nina ${y}`)));
  H.push(...["tired", "amazed", "promise", "laugh", "easy", "listen", "afraid", "relief", "terror", "search", "dread", "hug", "asleep", "startled"].map((e, i) => head(hunterHead, { yaw: [18, -24, 30][i % 3], expr: e, ...(i > 10 ? { hat: false, wet: 0.7, drips: false } : {}) }, e)), ...["joy", "call", "wait", "sleepy"].map((e, i) => head(ninaHead, { yaw: [18, -24][i % 2], expr: e }, `nina ${e}`)));
  await snap(H, `${out}/heads.jpg`, { w: 145, cols: 8, crop: [60, 0, 960, 1180] });
  await snap([one("1 kneel", 0), one("3 basket", 1), one("4 promise", 0), one("5 shootAway", 0.06), pair("6 jump", 1), pair("6 caught", 1), one("7 shoulder", 0), one("8 loading", 0.35), one("8 runStop", 1), one("9 walk", 0.12)], `${out}/poses-1.jpg`, { w: 236, cols: 5 });
  await snap([one("12 run to us", 0.1), one("12 run side", 0.05), one("13 fallBack", 0.45), one("13 fallBack", 1), one("15 allFours", 0), one("18 wake", 1), pair("18 held", 1), one("19 throwFar", 0.4), one("19 throwFar", 0.75), one("21 sitSleep", 0), one("22 startUp", 0.15), one("22 startUp", 0.6), one("22 startUp", 1), one("23 back", 0), one("nina stand", 0)], `${out}/poses-2.jpg`, { w: 236, cols: 5 });
  const cl = (label, mood, bg, f) => { begin(mood); const r = f(); return { label, svg: `<rect width="1080" height="1920" fill="${CU.M[bg] ?? bg}"/>` + (r.light ?? "") + r.svg }; };
  await snap([cl("14 eyesClose wide 0", "night", "#07070b", () => PP.eyesClose({ t: 0, wide: 0 })), cl("14 wide 1", "night", "#07070b", () => PP.eyesClose({ t: 0.2, wide: 1 })), cl("20 sleepFace", "room", "#4a3a36", () => PP.sleepFace({ t: 0 })), cl("21A twoFeet .62", "ember", "#5d4338", () => PP.twoFeet({ t: 1, u: 0.62 })), cl("21A twoFeet 1", "ember", "#5d4338", () => PP.twoFeet({ t: 1, u: 1 })), cl("21B childShadow", "ember", "#c97b45", () => PP.childShadow({ x: V.SHADOWS.small[0], y: V.SHADOWS.small[1], h: 520, hand: [600, 930], t: 0 })),
    cl("10 topMan k 95", "night", "mud", () => PP.topMan({ x: V.ABOVE.people.hunter[0], y: V.ABOVE.people.hunter[1], k: 95, step: 0.2, lamp: 1 })), cl("10 larger", "night", "mud", () => PP.topMan({ x: 430, y: 960, k: 240, step: 0.7, lamp: 1 })), cl("gun, open gun, shot", "day", "leafL", () => ({ svg: CO.gun({ x: 330, y: 480, ang: 12, len: 800 }).svg + CO.gun({ x: 330, y: 980, ang: 0, len: 800, open: 1 }).svg + CO.gun({ x: 330, y: 1500, ang: 14, len: 700, flash: 1 }).svg })), cl("lantern lit, tipped, out", "night", "mud", () => ({ svg: CO.lanternLight({ x: 300, y: 600, r: 420, t: 0 }).svg + CO.lantern({ x: 300, y: 300, k: 420, lit: 1, t: 0, tilt: 0 }).svg + CO.lantern({ x: 760, y: 900, k: 420, lit: 0.3, t: 0, tilt: 84 }).svg + CO.lantern({ x: 760, y: 1200, k: 420, lit: 0, t: 0, tilt: 0 }).svg })), cl("basket, bird, bullet, cartridge", "day", "leafL", () => ({ svg: CO.basket({ x: 540, y: 180, k: 420 }).svg + CO.bird({ x: 540, y: 1080, k: 420 }).svg + CO.bullet({ x: 340, y: 1500, k: 300, r: 60 }).svg + CO.cartridge({ x: 740, y: 1500, k: 300, len: 200 }).svg })), cl("heap", "eve", "leaf", () => { const h = V.FENCE.heap; return { svg: CO.heap({ x: h[0], y: h[1], w: h[2], h: h[3], t: 0 }).svg + CO.flies({ x: h[0], y: h[1] - h[3] * 0.8, t: 0.4, k: 170 }).svg }; })], `${out}/closeups.jpg`, { w: 196, cols: 6 });
  console.log("sheets in", out);
}

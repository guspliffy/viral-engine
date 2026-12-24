// Until one o'clock: proof sheets of THE PEOPLE. K1, 24 Dec 2026.      node tools/svg2d/lib/legend-lm-people-proof.mjs [heads | shots | closeups | hat | strips | all]      -> out/k1/*.jpg and the sheets folder of the director
// The calls in SHOTS below are the worked example for the shot writer: every person at the place LP.VIEWS gives it.
import { mkdirSync, copyFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as LL from "./legend-lm-look.mjs";
import * as LP from "./legend-lm-plan.mjs";
import * as LK from "./legend-lm-people.mjs";
import * as PR from "./legend-lm-props.mjs";
import * as LH from "./folklore/cast/lm-heads.mjs";
import { strawHat } from "./legend-lm-hat.mjs";
import { snap } from "../../../storyboards/series/legend/lady-midday/tools/snap.mjs";
const OUT = "out/k1", SHEETS = "/mnt/project-files/videos/folklore-legend/lady-midday/sheets", REF = "storyboards/series/legend/lady-midday/design/ref", M = LL.M;
const ship = (n) => { mkdirSync(SHEETS, { recursive: true }); copyFileSync(`${OUT}/${n}`, `${SHEETS}/people-${n.replace(/^people-/, "")}`); };
const bg = (hz = 900, gy = 1560) => `<rect width="1080" height="1920" fill="${M.sky}"/><rect y="${hz - 260}" width="1080" height="270" fill="${M.sky2}"/><rect y="${hz}" width="1080" height="1100" fill="${M.wheat}"/><rect y="${gy - 110}" width="1080" height="900" fill="${M.earthL}"/>`;
const start = (mood) => { LL.resetIds(); LK.resetIds(); LL.mood(mood); };
const at = (v, who) => { const [x, y, k] = LP.VIEWS[v].people[who]; return { x, y, k }; };
export const SHOTS = {
  "5B": (t) => { start("warm"); const bo = { who: "boy", ...at("STRIP", "boy"), t, yaw: 34, headYaw: 40, pitch: -6, expr: "beam", look: [0.6, 0.05], z: 0.3 }, a = LK.person("boy", bo).at, g = LK.group([{ who: "farmer", ...at("STRIP", "farmer"), t, yaw: -58, headYaw: -56, pitch: 14, hatDown: true, pose: "kneel", front: "R", hands: { L: { at: [a.collarR[0] + 26, a.collarR[1] + 66], z: 0.72, pose: "grip", aim: [-0.8, -0.5, 0], palm: "away" }, R: { at: [a.collarMid[0] + 92, a.collarMid[1] + 262], z: 0.75, pose: "grip", aim: [-1, 0.1, 0], palm: "away" } } }, bo]); return bg(760) + g.svg; },
  6: (t) => { start("warm"); const b = at("SHIRT", "boy"), q = at("SHIRT", "farmer"), f = LK.person("farmer", { ...q, x: q.x + 100, t, yaw: 118, headYaw: 105, hatDown: true, legs: false }), p = LK.person("boy", { ...b, t, yaw: 8, headYaw: 6, pitch: 17, expr: "beam", look: [0, 0.9], hat: true, hands: { L: { at: [b.x - 70, b.y + 440], z: 0.55, pose: "chest", aim: [0.75, 0.35, 0.1], palm: "away" }, R: { at: [b.x + 66, b.y + 520], z: 0.6, pose: "chest", aim: [-0.8, 0.3, 0.1], palm: "away" } } }); return bg(830) + p.svg + f.svg; },
  8: (t) => { start("warm"); const c = PR.cart({ x: 0, y: 0, t }), b = LK.person("boy", { ...at("CART", "boy"), t, yaw: 52, headYaw: 58, expr: "beam", hat: true, look: [0.8, 0.1], hands: { R: { at: [446, 1092], z: 0.6, pose: "flat", aim: [1, -0.05, 0.1], palm: "up" } } }), l = LK.person("little", { ...at("CART", "little"), t, pose: "sitCart", yaw: -58, headYaw: -62, expr: "call", talk: 0.6, look: [-0.8, 0], out: 1 }), f = LK.person("farmer", { ...at("CART", "farmer"), t, pose: "sitCart", yaw: 168, hatDown: true }); return bg(790) + c.back + f.svg + l.svg + (c.front ?? "") + b.svg; },
  "9A": (t) => { start("noon"); const p = LK.person("boy", { ...at("ALONE", "boy"), t, yaw: 34, pose: "pull", step: 0.08 + t * 0.4, expr: "proud", hat: true, pitch: 10 }), m = [0, 1].map((i) => (p.at.handL[i] + p.at.handR[i]) / 2), f = PR.flaxBundle({ x: m[0], y: m[1], len: 230, ang: -76, tied: false, roots: true, soil: 1, seed: 3 }); return bg(740) + p.front + f.svg + p.hands; },
  "11B": (t) => { start("noon"); const b = at("ROUND", "boy"), p = LK.person("boy", { ...b, t, yaw: 14, headYaw: 26, expr: "talk", talk: 0.6, sweat: 0.8, dust: 0.4, hat: true, hands: { L: { at: [b.x - 40, b.y + 520], z: 0.8, pose: "grip", aim: [0.9, -0.2, 0.3], palm: "us" }, R: { at: [b.x + 60, b.y + 470], z: 0.8, pose: "grip", aim: [-0.9, -0.2, 0.3], palm: "us" } } }), f = PR.flaxBundle({ x: b.x + 10, y: b.y + 495, len: 520, ang: -58, soil: 1, seed: 5 }); return bg(1060) + p.front + f.svg + p.hands; },
  22: (t) => { start("free"); return bg(980, 1640) + LK.person("boy", { ...at("FREE", "boy"), t, pose: "kneel", armsUp: 1, expr: "joy", pitch: -12, tear: 0.9, dust: 0.7, soil: 1, shake: 0.6 }).svg; },
  26: (t) => { start("hard"); return bg(760) + LK.person("little", { ...at("LANE", "little"), t, pose: "carryJug", step: 0.12 + t, expr: "careful", pitch: 16, slop: 0.4 }).svg; },
  30: (t) => { start("hard"); return bg(640) + LK.person("little", { ...at("LAST", "little"), t, pose: "holdOut", out: 1, expr: "smile" }).svg; },
};
async function shots() { const L = Object.entries(SHOTS).map(([k, f]) => ({ svg: f(0.4), label: k })); await snap(L, `${OUT}/people-shots.jpg`, { w: 290, cols: 4 }); ship("people-shots.jpg"); }
const HD = { boy: LH.lmBoy, little: LH.lmLittle, farmer: LH.lmFarmer };
const headCell = (who, o, label) => { start("noon"); const q = { x: 540, y: 640, k: 600, t: 1.3, ...o }, h = HD[who](q), sk = M[who[0] + "skinS"]; return { label, svg: `<rect width="1080" height="1240" fill="${M.wheatL}"/><path d="M440 900h200v500h-200z" fill="${sk}" stroke="${LL.INK}" stroke-width="12"/>` + h.back + h.front }; };
const HC = [0, 0, 1080, 1240], BOYX = ["talk", "breathless", "beam", "proud", "freeze", "stammer", "think", "squint", "nothing", "idea", "unsure", "realise", "hope", "joy", "empty", "torn", "say"], own = (e) => (e === "realise" ? { tear: 1, dust: 0.8 } : e === "joy" ? { tear: 0.8 } : e === "say" ? { lids: 1, tear: 0.8, tearSide: "L" } : e === "breathless" ? { sweat: 1 } : e === "cry" ? { tear: 1, eyeFigure: true } : {});
const im = (a) => execFileSync("convert", a);
async function heads() {
  const L = []; for (const who of ["boy", "little", "farmer"]) for (const y of [0, 40, 85, 150]) L.push(headCell(who, { yaw: y, k: who === "farmer" ? 480 : 600, expr: who === "little" ? "smile" : "calm" }, `${who} ${y}`)); L.push(headCell("farmer", { yaw: 20, k: 480, hatDown: true }, "hatDown 20"), headCell("farmer", { yaw: 120, k: 480, hatDown: true }, "hatDown 120"), headCell("boy", { hat: true, k: 480, expr: "talk", sweat: 1, look: [0, 0] }, "boy hat"), headCell("boy", { hat: true, hatOff: 0.45, k: 420, y: 760, expr: "squint" }, "hatOff .45"));
  await snap(L, `${OUT}/h1.jpg`, { w: 176, cols: 4, crop: HC });
  im([`${REF}/cast-sheet-v1.jpg`, "(", "-clone", "0", "-crop", "150x130+80+195", "+repage", "-resize", "300x", ")", "(", "-clone", "0", "-crop", "170x150+555+365", "+repage", "-resize", "300x", ")", "(", "-clone", "0", "-crop", "170x160+325+105", "+repage", "-resize", "300x", ")", "(", "-clone", "0", "-crop", "228x260+503+867", "+repage", "-resize", "300x", ")", "-delete", "0", "-append", `${OUT}/h0.jpg`]);
  im([`${OUT}/h0.jpg`, `${OUT}/h1.jpg`, "-background", "#111", "+append", "-resize", "1200x1200", "-quality", "90", `${OUT}/heads.jpg`]); ship("heads.jpg");
  const X = (y) => [...BOYX.map((e) => headCell("boy", { expr: e, yaw: y, look: e === "talk" || e === "squint" ? undefined : [0, 0], ...own(e) }, `${e} ${y}`)), ...["smile", "call", "careful", "beam"].map((e) => headCell("little", { expr: e, yaw: y }, `${e} ${y}`)), ...["calm", "kind", "cry"].map((e) => headCell("farmer", { expr: e, yaw: y, k: 480, ...own(e) }, `${e} ${y}`))];
  for (const y of [0, 40, 85]) { await snap(X(y), `${OUT}/heads-expr-${y}.jpg`, { w: 195, cols: 6, crop: HC }); ship(`heads-expr-${y}.jpg`); }
}
async function closeups() {
  const L = [], add = (label, c, f) => { start("noon"); const r = f(); L.push({ label, svg: `<rect width="1080" height="1920" fill="${M[c]}"/>` + (r.back ?? "") + r.svg }); };
  add("collar", "sky", () => LK.collar({ t: 1.1 })); add("collar snap1 .3, snap2 .06", "sky", () => LK.collar({ t: 1.1, snap1: 0.3, snap2: 0.06, talk: 0.5 })); add("mouthNear", "sky2", () => LK.mouthNear({ t: 0.7 })); add("eyesNear", "wheat", () => LK.eyesNear({ look: [-0.7, 0.3], t: 1 }));
  add("pull .1", "earthL", () => LK.earthHands({ mode: "pull", u: 0.1 })); add("pull .7", "earthL", () => LK.earthHands({ mode: "pull", u: 0.7 })); add("rest 0", "earthL", () => LK.earthHands({ mode: "rest", u: 0 })); add("rest 1", "earthL", () => LK.earthHands({ mode: "rest", u: 1 }));
  add("combHands", "sky2", () => { const h = LK.combHands({ u: 0.5 }), b = PR.nailBoard({ t: 0 }), f = PR.fibres({ u: 0.5, tail: h.at.hand }); return { svg: b.back + f.svg + b.front + h.svg }; }); add("grab .5", "wheat", () => LK.person("boy", { ...at("ROUND", "boy"), t: 1, grab: 0.5, expr: "idea" })); add("grab 1", "wheat", () => LK.person("boy", { ...at("ROUND", "boy"), t: 1, grab: 1, expr: "idea", talk: 0.7 })); add("mirror 17", "gold2", () => LK.person("farmer", { ...at("BLADE", "farmer"), t: 1, legs: false, expr: "cry", tear: 1, eyeFigure: true, holdShirt: true, hands: { L: { at: [392, 1268], z: 0.85, pose: "fist", aim: [0.3, -1, 0], palm: "away" }, R: { at: [728, 1268], z: 0.85, pose: "fist", aim: [-0.3, -1, 0], palm: "away" } } }));
  L.at(-1).svg = L.at(-1).svg.replace('fill="undefined"', `fill="${LL.E.gold}"`); await snap(L, `${OUT}/closeups.jpg`, { w: 220, cols: 5 }); ship("closeups.jpg");
}
async function hat() {
  const L = [], add = (label, o) => { start("noon"); const h = strawHat({ x: 540, y: 560, k: 520, ...o }); L.push({ label, svg: `<rect width="1080" height="1080" fill="${M.sky2}"/>` + h.svg }); }; add("level", {}); add("yaw 60", { yaw: 60 }); add("ground 20", { pitch: 20, roll: -6 }); add("belt 80", { pitch: 80 }); add("under -30", { pitch: -30 }); add("opening -85", { pitch: -85 }); add("size .5 seed 4", { size: 0.5, seed: 4, wear: 1 }); add("cord", { cord: M.cordD, seed: 7, wear: 0.9 });
  await snap(L, `${OUT}/hat.jpg`, { w: 280, cols: 4, crop: [0, 0, 1080, 1080] }); ship("hat.jpg");
}
async function strips() {
  const run = async (n, N, f, crop, cols = 6) => { const L = Array.from({ length: N }, (_, i) => ({ label: `${(i / 12).toFixed(2)} s`, svg: f(i / 12, i) })); await snap(L, `${OUT}/strip-${n}.jpg`, { w: Math.floor(1170 / cols) - 4, cols, crop }); ship(`strip-${n}.jpg`); };
  await run("pull", 12, (t) => { start("noon"); const p = LK.person("boy", { x: 540, y: 760, k: 260, t, yaw: 34, pose: "pull", step: t, expr: "proud", hat: true, pitch: 10 }); return bg(700, 1900) + p.svg; }, [150, 560, 800, 1360]);
  await run("carry", 12, (t) => { start("hard"); return bg(500, 1700) + LK.person("little", { ...at("LANE", "little"), t, pose: "carryJug", step: t * 1.1, expr: "careful", pitch: 16, slop: 0.4 }).svg; }, [150, 620, 900, 1300]);
  await run("kneel", 12, (t) => { start("free"); const u = Math.min(1, t / 0.7); return bg(900, 1500) + LK.person("boy", { ...at("FREE", "boy"), t, pose: "kneel", armsUp: u, expr: { from: "hope", to: "joy", u }, pitch: -12 * u, soil: u, shake: u, tear: u * 0.8 }).svg; }, [60, 560, 1040, 1360]);
  await run("run", 12, (t) => { start("noon"); return bg(780, 1500) + LK.runners(LP.VIEWS.RUN.runners, t); }, [60, 640, 1000, 1000]);
}
const mode = process.argv[2] ?? "all", is = (m) => mode === m || mode === "all";
if (process.argv[1]?.endsWith("legend-lm-people-proof.mjs")) { if (is("heads")) await heads(); if (is("shots")) await shots(); if (is("closeups")) await closeups(); if (is("hat")) await hat(); if (is("strips")) await strips(); }

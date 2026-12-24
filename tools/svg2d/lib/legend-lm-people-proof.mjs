// Until one o'clock: proof sheets of THE PEOPLE. K1, 24 Dec 2026.      node tools/svg2d/lib/legend-lm-people-proof.mjs [heads | shots | closeups | hat | strips | all]      -> out/k1/*.jpg and the sheets folder of the director
// The calls in SHOTS below are the worked example for the shot writer: every person at the place LP.VIEWS gives it.
import { mkdirSync, copyFileSync, existsSync } from "node:fs";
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
const mode = process.argv[2] ?? "all", is = (m) => mode === m || mode === "all"; void existsSync; void execFileSync; void LH; void strawHat; void REF;
if (process.argv[1]?.endsWith("legend-lm-people-proof.mjs")) { if (is("shots")) await shots(); }

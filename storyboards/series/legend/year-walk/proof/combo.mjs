// The empty seat: the finished parts TOGETHER, one function per framing (design check, 24 Dec 2026). The scene writers copy the calls from here.
// USAGE from the repo root: node storyboards/series/legend/year-walk/proof/combo.mjs [all | sheets | kb | "9,15"] [w = 360]
//   all / sheets -> SHEETS/combo-1..3.jpg (overview) + combo-1a.. (360 px frames, 3 a sheet)      kb = weights and ids only      "9,15" -> out/combo/pick.jpg at width w
//   F[name](o) -> body svg (set + people + things, no grade); frame(name, o) -> { svg, label, kb }. o.t = seconds; the other numbers are the state of that moment.
import { readFileSync } from "node:fs";
import * as YW from "../../../../../tools/svg2d/lib/legend-yw-look.mjs";
import * as YP from "../../../../../tools/svg2d/lib/legend-yw-plan.mjs";
import * as CH from "../../../../../tools/svg2d/lib/legend-yw-church.mjs";
import * as YC from "../../../../../tools/svg2d/lib/legend-yw-cong.mjs";
import * as WO from "../../../../../tools/svg2d/lib/legend-yw-wood.mjs";
import * as HO from "../../../../../tools/svg2d/lib/legend-yw-home.mjs";
import * as PP from "../../../../../tools/svg2d/lib/legend-yw-people.mjs";
import { gloson, sawFin, snowBurst, wave } from "../../../../../tools/svg2d/lib/folklore/cast/gloson.mjs";
import { snap } from "../tools/snap.mjs";
const V = YP.VIEWS, { E } = YW, WHO = ["baker", "teacher", "grandma", "ringer"], P = ([x, y, k]) => ({ x, y, k }), CLIP = "storyboards/series/legend/year-walk/", SHEETS = "/mnt/project-files/videos/folklore-legend/year-walk/sheets/";
const all = (R, a = "", b = "") => R.back + a + (R.mid ?? "") + b + R.front + R.light;

// ---------------------------------------------------------------- the benches, two views
export function cutPeople({ dead = 1, turn = 1, t = 1, axel = "" , who = {} } = {}) {   // sorted by seat: the far ones first
  const L = YP.SEATS[dead ? "night" : "day"], q = [];
  for (const w of WHO) { const [x, y, k] = YP.seat("CUT", L[w], w); q.push([L[w], YC.sitter(w, { x, y, k, view: "CUT", dead, turn, t, seatY: CH.CUT.seat(0, L[w])[1], floorY: CH.CUT.floor(0, L[w])[1], ...(who[w] ?? {}) }).svg]); }
  if (axel) q.push([YP.SEATS.day.gap, axel]);
  for (const i of [1, 2, 3]) YC.rowSeats("CUT", i).forEach((s, u) => s.x - 0.62 * s.k < 1008 && q.push([u, YC.sitter(s.who, { ...s, view: "CUT", dead, turn, t, floorY: CH.CUT.floor(i, u)[1] }).svg]));
  return q.sort((a, b) => a[0] - b[0]).map((s) => s[1]).join("");
}
export function benchFrame({ dead = 1, turn = 1, t = 1, u = dead ? 0 : 1, set = {}, who = {}, axel = null, over = "" } = {}) {   // u 0 full bench .. 1 the gap is there
  const R = CH.church("BENCH", { t, ...set }), S = WHO.map((w) => { const [x, y, k] = YP.seat("BENCH", YP.slide(w, u), w); return YC.sitter(w, { x, y, k, view: "BENCH", dead, turn, t, seatY: V.BENCH.seatY, ...(who[w] ?? {}) }); });
  return R.back + [3, 2, 1].map((i) => YC.row("BENCH", i, { dead, turn, t }).svg).join("") + S.map((s) => s.back).join("") + R.mid + S.map((s) => s.front).join("") + (axel?.svg ?? "") + S.map((s) => s.hands).join("") + over + R.front + R.light;
}
const wood = (view, o, mid, after = "") => { const R = WO.wood(view, o); return R.back + mid(R) + R.front + after + R.light; };
// ---------------------------------------------------------------- one function per framing
export const F = {
  "1a": (o = {}) => { const R = CH.church("CUT", { t: 0.1 }); return R.back + cutPeople({ turn: 0, ...o }) + R.mid + PP.person("elin", { ...P(V.CUT.people.elin), x: 238, yaw: 84, headYaw: 90, pose: "stoop", lean: 14, ground: 1470, expr: "scared", light: { from: V.CUT.keyhole, col: E.greenL, a: 0.35 } }).svg + R.front + R.light; },
  "1b": (o = {}) => { const R = CH.church("CUT", { t: 1.2 }); return R.back + cutPeople({ turn: 1, ...o }) + R.mid + PP.person("elin", { ...P(V.CUT.people.elin), x: 238, yaw: 84, headYaw: 90, pose: "stoop", lean: 14, ground: 1470, expr: "scared", shrug: 0.5, light: { from: V.CUT.keyhole, col: E.greenL, a: 0.35 } }).svg + R.front + R.light; },
  "3A": () => { const R = CH.church("DOOR", { t: 1 }); return all(R, "", PP.mittensOnMouth({ ...P(V.DOOR.people.elin) }).svg); },
  4: () => { const R = HO.home("BED", { t: 1 }), a = PP.person("axel", { ...P(V.BED.people.axel), yaw: 38, headYaw: 46, pitch: 12, expr: "sick", legs: false, hands: { L: { at: [525, 1222], pose: "hold", z: 0.95, aim: [1, -0.25] }, R: { at: [608, 1130], pose: "rest", z: 0.8, aim: [1, 0.25] } } }), e = PP.person("elin", { ...P(V.BED.people.elin), yaw: -38, headYaw: -52, wear: "open", pose: "sit", expr: "worried", pitch: 10, hands: { L: { at: [525, 1195], pose: "relax", z: 0.85, aim: [-1, 0.02] }, R: { lap: true } } }); return R.back + HO.inBed(a.front) + R.mid + e.svg + a.hands + R.front + R.light; },
  5: () => { const R = HO.home("STOVE", { t: 1, cap: false }), [x, y, k] = V.STOVE.people.grandma, gr = YC.granny({ x, y, k, pose: "sit", yaw: -12, headYaw: -20, expr: "whisper", talk: 0.4, t: 1, hands: { L: { pose: "hush" } } }); return R.back + gr.front + R.mid + gr.hands + PP.person("elin", { ...P(V.STOVE.people.elin), yaw: 145, headYaw: 120, wear: "open", legs: false, expr: "worried" }).svg + R.front + R.light; },
  6: () => wood("PATH", { t: 1.6, way: "by", saw: 0.9 }, () => { const s = WO.sawAt(0.9, "by"), f = sawFin({ ...s, t: 1.6, trail: 0 }); return f.svg + f.front + PP.person("elin", { ...P(V.PATH.people.elin), yaw: -8, pose: "walk", step: 0.12, expr: "worried" }).svg + PP.breath({ x: 600, y: 895, dir: -1, u: 0.45, k: 215 }); }),
  8: () => { const R = WO.wood("BURST", { t: 1.3, heal: 0, ember: 1 }), [x, y, k] = V.BURST.sow, G = gloson("BURST", { x, y, k, t: 1.3, rise: 1, open: 0.55, embers: wave(1, 1) }), b = snowBurst({ x: 700, y: V.BURST.snow, u: 0.62 }); return R.back + G.light + b.back + G.back + G.front + R.front + b.front + R.light + PP.person("elin", { ...P(V.BURST.people.elin), yaw: 122, headYaw: 72, expr: "scared", pitch: -14, bow: -8, hands: { L: { at: [50, 1390], pose: "flat", z: -0.15, aim: [-0.75, 0.1], palm: "down" }, R: { at: [395, 1300], pose: "flat", z: -0.1, aim: [0.45, -0.9] } }, light: { from: [900, 900], col: E.ember, a: 0.4 } }).svg; },
  9: () => { const R = WO.wood("SNOUT", { t: 1.6, ember: 1 }), [x, y, k] = [570, 950, 900], G = gloson("SNOUT", { x, y, k, t: 1.6, open: 0.12, ear: 1, tilt: -9, steam: 0 }); return R.back + R.light + G.light + G.back + G.front + PP.biteFace({ ...P(V.SNOUT.people.elin), tear: 0.8, rim: E.ember, rimLit: true }).svg + R.front; },
  "10B": () => wood("EYES", { t: 0.4, stir: 0.8 }, () => PP.person("elin", { ...P(V.EYES.people.elin), expr: { name: "bite", open: 1.4 }, wind: [-0.9, -0.15], t: 0.2, hands: { R: { pose: "mouth" } } }).svg),
  15: () => benchFrame({ t: 1.2, set: { mask: 1 } }),
  "17B": () => all(CH.church("DOOR", { t: 1 }), "", PP.person("elin", { ...P(V.DOOR.people.elin), yaw: 80, headYaw: 86, hold: 1, tear: 1, tearFrost: 0.8, expr: "pleading" }).svg),
  "19B": () => all(CH.church("DOOR", { t: 1 }), "", PP.person("elin", { ...P(V.DOOR.people.elin), yaw: 78, headYaw: 80, tear: 1, tearFrost: 0.8, expr: "light", light: { from: V.DOOR.keyhole, col: E.goldL, a: 0.4 } }).svg),
  20: () => { const R = CH.church("SIGH", { t: 1 }), p = PP.sighFace({ u: 0.42 }); return R.back + R.mid + p.svg + PP.sighCloud({ u: 0.55, k: 84, path: [p.at.mouth, [650, 1130], R.at.into] }) + R.front + R.light; },
  22: () => { const R = CH.church("DOOR", { t: 1 }), [rx, ry, r] = R.at.ring; return all(R, "", PP.person("elin", { ...P(V.DOOR.people.elin), yaw: 62, headYaw: 74, expr: "holdBreath", hands: { R: { at: [rx - 20, ry + r], pose: "grip", z: 0.35, aim: [1, 0] }, L: { pose: "mouth" } } }).svg); },
  23: () => benchFrame({ t: 1.9, u: 1 }),
  24: () => { const R = CH.church("SEAT", { t: 1, wiped: 1 }); return all(R, "", YC.seatSides({ dead: true, t: 1 }).svg + YC.greyHand({ x: 540, y: 1170, k: 430, pose: "pat", u: 0.35, t: 1 }).svg); },
  27: () => { const R = HO.home("HOMEDOOR", { t: 1 }), [x, y, k] = V.HOMEDOOR.people.grandma, c = YC.granny({ x, y, k, pose: "stand", yaw: -8 }).at.clasp; return R.back + YC.granny({ x, y, k, pose: "stand", yaw: -8, expr: "kind", t: 1, glint: 0.7, talk: 0.5, hands: { L: { at: [c[0] - 0.32 * k, c[1] + 0.23 * k], aim: -32 }, R: { at: [c[0] + 0.32 * k, c[1] + 0.25 * k], aim: 212 } } }).svg + (R.mid ?? "") + PP.group([{ who: "axel", x: 375, y: 1190, k: 295, yaw: 62, headYaw: 34, roll: 8, expr: "laugh", z: 0.14, shake: 0.5, hands: { R: { at: [560, 1480], pose: "rest", z: -0.3, aim: [1, 0] }, L: { at: [590, 1535], pose: "rest", z: 0.55, aim: [1, 0.05] } } }, { who: "elin", x: 580, y: 1085, k: 295, yaw: -62, headYaw: -30, roll: -10, wear: "home", bareR: true, expr: "laugh", z: -0.12, shake: 0.5, hands: { L: { at: [395, 1490], pose: "rest", z: -0.35, aim: [-1, 0] }, R: { at: [355, 1452], pose: "rest", z: 0.74, aim: [-1, 0.12] } } }]).svg + R.front + R.light; },
  "28A": () => wood("FRONT", { t: 1, door: 0 }, () => { const a = PP.person("axel", { x: 660, y: 1060, k: 235, yaw: 66, headYaw: 50, pose: "run", step: 0.06, cap: true, blanket: true, expr: "call", wind: [-0.45, 0.35] }), e = PP.person("elin", { x: 190, y: 850, k: 268, yaw: 62, pose: "run", step: 0.55, mitts: "L", bareR: true, expr: "worried", wind: [-0.5, 0], hands: { L: { at: [470, 1030], pose: "reach", z: 0.3, aim: [1, 0.05] } } }); return e.svg + a.svg; }),
  "29A": () => benchFrame({ dead: 0, turn: 0.55, t: 1.4, who: { grandma: { expr: "kind", breath: 0.4 }, baker: { breath: 0.6 } } }),
  "29B": () => { const R = CH.church("DOORWAY", { t: 1 }); return all(R, PP.group([{ who: "elin", ...P(V.DOORWAY.people.elin), yaw: -4, headYaw: 4, expr: { from: "smile", to: "stare", u: 0.9 }, bareR: true, hands: { L: { at: [448, 1500], pose: "relax", z: 0.2, aim: [-0.25, 1] } } }, { who: "axel", x: 318, y: 1090, k: 285, yaw: 10, headYaw: 20, cap: true, blanket: true, expr: "laugh", z: 0.05, hands: { R: { at: [452, 1512], pose: "hold", z: 0.3, aim: [0.5, 0.75] } } }]).svg); },
  "30B": () => { const R = CH.church("SEAT", { t: 1 }); return all(R, "", YC.seatSides({ dead: false, t: 1 }).svg + PP.mitten({ x: 330, y: 1240, k: 280, state: "flat", ang: -14 }).svg + YC.greyHand({ x: 720, y: 1165, k: 430, pose: "pat", u: 0.35, alive: true, t: 1 }).svg); },
  31: () => { const [x, y, k] = YP.seat("BENCH", YP.SEATS.day.gap, "axel"), h = [x + 70, y - 215], a = PP.person("axel", { x, y, k: k * 1.14, yaw: 6, pose: "sit", swing: 1, t: 0.2, cap: true, boots: true, expr: "proud", hands: { R: { at: h, pose: "grip", z: 0.3, aim: [0.3, -1] } } }), m = PP.mitten({ x: a.at.handR[0], y: a.at.handR[1], k: 118, state: "wave", t: 0.2 }); return benchFrame({ dead: 0, turn: 0.6, t: 1.4, axel: { svg: a.front + m.svg + a.hands }, who: { teacher: { expr: "laugh" }, grandma: { expr: "kind", hand: { at: [x - 70, y + 330], pose: "flat" } } } }); },
  32: () => { const R = CH.church("CUT", { t: 1.6, door: 1 }), [x, y, k0] = YP.seat("CUT", YP.SEATS.day.gap, "axel"), k = k0 * 1.38, h = [x - 105, y - 165], a = PP.person("axel", { x: x - 22, y: y - 58, k, yaw: 34, headYaw: -30, pose: "sit", swing: 0.7, t: 0.2, cap: true, boots: true, expr: "laugh", hands: { L: { at: h, pose: "grip", z: 0.3, aim: [-0.3, -1] } } }), m = PP.mitten({ x: a.at.handL[0], y: a.at.handL[1], k: 104, state: "wave", t: 0.2 });
    return R.back + cutPeople({ dead: 0, turn: 0.55, t: 1.6, axel: a.front + m.svg + a.hands }) + R.mid + PP.person("elin", { ...P(V.CUT.people.elin), y: 860, yaw: 78, headYaw: 82, ground: 1470, mitts: "L", bareR: true, expr: "mute", tear: 0.6, hands: { L: { at: [385, 1010], pose: "reach", z: 0.15, aim: [1, 0.02] } } }).svg + R.front + R.light; },
};
export const MOOD = { "1a": "church", "1b": "church", "3A": "church", 4: "home", 5: "home", 6: "night", 8: "sow", 9: "sow", "10B": "sow", 15: "church", "17B": "church", "19B": ["church", "gold", 0.18], 20: "church", 22: "church", 23: "church", 24: "church", 27: "morning", "28A": "morning", "29A": "gold", "29B": "gold", "30B": "gold", 31: "gold", 32: "gold" };
export function frame(name, o) {
  YW.resetIds(); PP.resetIds(); YW.mood(...[].concat(MOOD[name])); const b = F[name](o), svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${YW.defs()}${b}${YW.grade()}${YW.vignette()}${YW.grain(3)}</svg>`, ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((q) => q[1]);
  return { svg, label: `shot ${name}`, name, kb: Math.round(svg.length / 1024), dup: ids.length - new Set(ids).size, bad: /NaN|undefined|Infinity/.test(svg) };
}
const key = (f, label) => ({ label, svg: `<svg viewBox="0 0 1080 1920"><image href="data:image/jpeg;base64,${readFileSync(`${CLIP}design/ref/${f}.jpg`).toString("base64")}" width="1080" height="1920"/></svg>` });
const KEYS = { I1: ["key-I1-v1", "painted I1"], I2: ["key-I2-v2", "painted I2"], I3: ["key-I3-v1", "painted I3"] };
export const ORDER = [["1a", "1b", "I1", "32", "3A", "4", "5", "6", "8"], ["9", "I2", "10B", "15", "I3", "17B", "19B", "20", "22"], ["23", "24", "27", "28A", "29A", "29B", "30B", "31"]];
if (process.argv[1]?.endsWith("combo.mjs")) {
  const [what = "all", w = 360] = process.argv.slice(2), names = Object.keys(F);
  const get = (n) => (KEYS[n] ? key(...KEYS[n]) : frame(n));
  if (["all", "sheets", "kb"].includes(what)) for (const n of names) { const f = frame(n); console.log(`shot ${n.padEnd(4)} ${String(f.kb).padStart(4)} KB${f.kb > 700 ? "  OVER 700" : f.kb > 650 ? "  over 650" : ""}${f.dup ? `  dup ids ${f.dup}` : ""}${f.bad ? "  NaN" : ""}`); }
  if (["all", "sheets"].includes(what)) for (const [i, L] of ORDER.entries()) { const S = L.map(get); await snap(S, `${SHEETS}combo-${i + 1}.jpg`, { w: 234, cols: 5 }); for (let j = 0; j < S.length; j += 3) await snap(S.slice(j, j + 3), `${SHEETS}combo-${i + 1}${"abc"[j / 3]}.jpg`, { w: 360, cols: 3 }); }
  else if (what !== "kb") await snap(what.split(",").map(get), "out/combo/pick.jpg", { w: +w, cols: Math.max(1, Math.floor(1200 / (+w + 4))) });
}

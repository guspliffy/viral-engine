// The bride without a ring finger: THE PEOPLE in every shot, ready to copy, and their proof sheets. P1 (Opus 5.6), 27 Dec 2026
//   node legend-bn-people-proof.mjs heads|ages|who|key|keylast|keywax|poses|strips|check|all [out folder]
//   SHOTS[view] = { mood, people: [[name, options(u, t)], ...] back to front, order?: [layers "name.front" | "name.hands"] }     default order: every front with its hands, back to front. x, y, k, yaw, roll come from NP.VIEWS by themselves
import * as BN from "./legend-bn-look.mjs"; import * as NP from "./legend-bn-plan.mjs"; import * as PP from "./legend-bn-people.mjs"; import { head } from "./folklore/cast/bn-heads.mjs"; import { pathToFileURL } from "node:url"; import { readFileSync } from "node:fs";
const S = (view, mood, people, more = {}) => ({ view, mood, people, ...more });
export const SHOTS = {
  KEY: S("KEY", "feast", [["luca", () => ({ pose: "sitTurned", expr: "laugh" })], ["pia", () => ({ pose: "stiff", expr: "stiff", look: [.55, .75], sick: .5 })], ["bride", () => ({ pose: "strokeKey", expr: { name: "kind", open: .66 }, look: [-.4, .5] })]]),
  HANDNEAR: S("HANDNEAR", "feast", [["pia", () => ({ pose: "stiff", expr: "sideEye", look: [-.4, .95], sick: .5 })], ["bride", () => ({ expr: "kind", hands: { L: { free: true }, R: { free: true } } })]]),
  SHH: S("SHH", "feast", [["bride", () => ({ pose: "hush", expr: "hush", glove: true, look: [-.3, .6] })], ["pia", () => ({ pose: "behind" }), "piaBack"]]),
  PIALIPS: S("PIALIPS", "feast", [["pia", () => ({ pose: "near", expr: "afraid", look: [.7, -.7], sick: .5 })]]),
  CRACK: S("CRACK", "chamber", [["bride", () => ({ hands: { L: { at: [500, 1130], z: -.4, pose: "pinch", aim: [.4, -.8, -.1], over: false }, R: { at: [660, 1120], z: -.4, pose: "relax", aim: [-.5, -.7, -.1], over: false } } })]]),
  LUCA4: S("LUCA4", "feast", [["luca", (u) => ({ pose: "laugh", expr: "laugh", white: 3 * u })]]),
  FEAST: S("FEAST", "feast", [["guest1", () => ({ x: 110, y: 700, k: 150, yaw: 40, pose: "clap", expr: "laugh" })], ["guest2", () => ({ x: 250, y: 672, k: 140, yaw: 34, pose: "clap", expr: "laugh", seed: 2 })], ["fiddler", () => ({ pose: "play", expr: "laugh" })], ["gran", (u) => ({ pose: "dance", u, expr: "laugh" })], ["bride", (u) => ({ pose: "dance", u, expr: "sweet", glove: true })]], { order: ["guest1.front", "guest1.hands", "guest2.front", "guest2.hands", "fiddler.front", "fiddler.hands", "gran.front", "bride.front", "gran.hands", "bride.hands"] }),
  CLOTH: S("CLOTH", "feast", [["pia", () => ({ pose: "fold", expr: "relieved", look: [.2, .8], sick: .3 })], ["bride", () => ({ pose: "passStroke", expr: "sweet" })]]),
  BREAD: S("BREAD", "feast", [["luca", (u) => ({ pose: "bread", cut: u * 2, expr: "busy", look: [.2, .8], white: 1 })], ["pia", (u, t) => ({ pose: "pull", t, expr: "asks", look: [.7, -.7], sick: .3 })]]),
  PIANEAR: S("PIANEAR", "feast", [["luca", () => ({ pose: "bread", cut: .25, expr: "caught", white: 1, look: [-.6, .3] })], ["pia", () => ({ pose: "near", expr: "thinks", look: [.4, .1], sick: .3 })]]),
  NIGHT: S("NIGHT", "night", [["luca", () => ({ pose: "asleepChair", expr: "asleep", age: .5 })], ["bride", () => ({ pose: "sitHold", expr: "waits", look: [.0, .1] })]]),
  RUN: S("RUN", "rain", [["pia", (u) => ({ pose: "runAt", step: u * 2, expr: "brave", wet: 1 })]]),
  CHAPEL: S("CHAPEL", "rain", [["friar", () => ({ x: 660, y: 900, k: 34, pose: "doorway" })], ["pia", () => ({ pose: "behind", wet: 1 }), "piaBack"]]),
  BOWL10: S("BOWL10", "chapel", [["pia", (u) => ({ pose: "reachBowl", u, expr: "asks", look: [.3, .9], wet: .7 })]]),
  FRIARNEAR: S("FRIARNEAR", "chapel", [["friar", () => ({ pose: "bendNear", expr: "friendly", look: [-.6, .7] })], ["pia", () => ({ pose: "behind", wet: .5 }), "piaBack"]]),
  FRIAR11: S("FRIAR11", "chapel", [["friar", () => ({ pose: "rollWax", expr: "satisfied", look: [0, .6] })]]),
  PIABACK: S("PIABACK", "chapel", [["pia", (u) => ({ pose: "backAway", step: u, expr: "afraid", look: [.8, -.1], wet: .5 })], ["friar", () => ({ pose: "shoulder" }), "friarBack"]]),
  ALTAR: S("ALTAR", "church", [["friar", () => ({ pose: "book", expr: "satisfied", look: [0, .7] })], ["luca", () => ({ pose: "groom", age: .7, expr: "proud", look: [.8, 0] })], ["bride", () => ({ pose: "altar", expr: "kind", glove: true, look: [-.8, 0] })], ["pia", () => ({ pose: "behind", candle: true }), "piaBack"]]),
  LUCA12: S("LUCA12", "church", [["luca", () => ({ age: .7, expr: "yes", look: [.7, 0] })]]),
  PIACOUNT: S("PIACOUNT", "church", [["pia", () => ({ pose: "count", expr: "counts", look: [.6, -.3] })]]),
  BRIDE14: S("BRIDE14", "church", [["bride", () => ({ expr: "kind" })]]),
  BEND: S("BEND", "church", [["pia", () => ({ pose: "near", expr: "sideEye", look: [.8, -.4] })], ["bride", () => ({ pose: "bendWhisper", expr: "kind", wax: true, look: [-.6, .5] })]]),
  WAX: S("WAX", "church", [["friar", () => ({ expr: "satisfied" })], ["luca", () => ({ pose: "stand", age: .7, expr: "still" })], ["bride", () => ({ pose: "openHand", expr: "kind", look: [-.5, .7] })], ["pia", () => ({ pose: "holdCandle", expr: "shock", look: [.7, -.8] })]]),
  GRAB: S("GRAB", "church", [["pia", (u) => ({ pose: "grab", u, expr: "brave", look: [.4, -.7] })]]),
  MONSTER: S("MONSTER", "violet", [["luca", () => ({ pose: "stand", age: .7, expr: "still" })], ["pia", () => ({ pose: "crouch", expr: "shock", look: [.5, -.9] })]]),
  OVERPIA: S("OVERPIA", "violet", [["pia", () => ({ pose: "crouch", expr: "shock", look: [.5, -.9] })]]),
  AISLE: S("AISLE", "violet", [["luca", () => ({ pose: "stand", age: .7, expr: "still" })], ["pia", () => ({ pose: "behind" }), "piaBack"]]),
  LUCA20: S("LUCA20", "violet", [["luca", () => ({ age: .7, expr: "still" })]]),
  PIACOUGH: S("PIACOUGH", "violet", [["pia", (u) => ({ pose: "cough", u, expr: "coughs", sick: 1 })]]),
  LUCA22: S("LUCA22", "violet", [["pia", () => ({ pose: "sit", expr: "sad", sick: 1, look: [.7, -.3] })], ["luca", () => ({ pose: "kneelTo", age: .7, expr: "tender", look: [-.7, .3] })]]),
  CLOSE: S("CLOSE", "church", [["bride", () => ({ expr: "sweet" })]]),
  DOOR24: S("DOOR24", "dusk", [["friar", (u) => ({ pose: "carryBowl", step: u })], ["bride", (u) => ({ pose: "lead", step: u })], ["luca", (u) => ({ pose: "bentWalk", step: u, age: 1 })], ["pia", () => ({ pose: "behind" }), "piaBack"]]),
  LOOKBACK: S("LOOKBACK", "dusk", [["bride", (u) => ({ pose: "lead", step: u })], ["luca", () => ({ pose: "bentWalk", age: 1, expr: "boySmile", look: [-.5, .1] })]]),
  OLDPIA: S("OLDPIA", "feast50", [["oldPia", (u) => ({ pose: "table", u, expr: { from: "coughs", to: "startled", u }, look: [.3, 0] })]]),
  GRAND: S("GRAND", "feast50", [["bride", () => ({ pose: "arrive", expr: "sweet", glove: true })], ["grandson", () => ({ pose: "arrive", expr: "laugh" })]]),
  KEY50: S("KEY50", "feast50", [["grandson", () => ({ pose: "sitTurned", expr: "laugh" })], ["oldPia", () => ({ pose: "stiff", expr: "silent", look: [.5, .5] })], ["bride", () => ({ pose: "strokeKey", expr: { name: "kind", open: .66 }, look: [-.4, .5] })]]),
};
export const shot = (id, u = .5, t = .6, more = {}) => {   // the bare people of a shot: { svg, r }
  const s = SHOTS[id]; if (!s) throw new Error(`no shot ${id}`); BN.resetIds(); PP.resetIds(); BN.mood(s.mood); const r = {}, W = NP.VIEWS[s.view].who; for (const [n, f, at] of s.people) r[at ?? n] = PP.person(n, { t, ...(W[at ?? n] ?? {}), owner: at ?? n, ...f(u, t), ...(more[n] ?? {}) }); const ord = s.order ?? s.people.flatMap(([n, , at]) => [`${at ?? n}.front`, `${at ?? n}.hands`]); return { svg: ord.map((q) => { const [a, b] = q.split("."); return r[a][b]; }).join(""), r }; };
const bg = () => `<rect width="1080" height="1920" fill="${mixBg()}"/>`, mixBg = () => BN.mix(BN.M.lime ?? "#80604c", BN.M.stoneD, .55);
export const frame = (inner, b) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${BN.defs()}${b ?? bg()}${inner}</svg>`;
const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const what = process.argv[2] ?? "poses", out = process.argv[3] ?? new URL("../../../out/legend-bn/P1", import.meta.url).pathname, { snap } = await import("../../../storyboards/series/legend/bowl-of-rings/tools/snap.mjs"), all = what === "all", REF = new URL("../../../storyboards/series/legend/bride-no-ring/design/ref/", import.meta.url).pathname;
  const ref = (f) => ({ label: f, svg: `<svg viewBox="0 0 1080 1920"><image href="data:image/jpeg;base64,${readFileSync(REF + f).toString("base64")}" width="1080" height="1920"/></svg>` }), sh = (id, u, t, m) => ({ label: id, svg: frame(shot(id, u, t, m).svg) });
  const hd = (o, w = 700, h = 900) => { BN.resetIds(); BN.mood(o.mood ?? "feast"); const q = head({ x: w / 2, y: h * .42, k: 420, t: 1, blink: 0, ...o }); return { label: `${o.who} ${typeof o.expr === "string" ? o.expr : ""}${o.age !== undefined ? " " + o.age : ""}`, svg: frame(q.back + q.front) }; };
  if (all || what === "heads") await snap([["pia", ["stiff", "afraid", "thinks", "shock", "sad"]], ["oldPia", ["silent", "coughs", "startled"]], ["luca", ["laugh", "busy", "caught"]], ["bride", ["kind", "sweet"]], ["friar", ["friendly", "satisfied"]], ["grandson", ["laugh"]]].flatMap(([who, E]) => E.flatMap((expr) => [0, 40, 85].map((yaw) => hd({ who, expr, yaw: who === "bride" || who === "friar" ? -yaw : yaw, sick: who === "pia" ? .3 : 0 })))), `${out}/heads.jpg`, { w: 130, cols: 9, crop: [0, 0, 700, 900] });
  if (all || what === "ages") await snap([[0, "laugh"], [.15, "busy", 1.5], [.3, "laugh", 3], [.5, "asleep"], [.7, "yes"], [1, "boySmile"]].map(([age, expr, white]) => hd({ who: "luca", age, white, expr, yaw: 20 })).concat(hd({ who: "grandson", expr: "laugh", yaw: 26 })), `${out}/ages.jpg`, { w: 290, cols: 4, crop: [0, 0, 700, 900] });
  if (all || what === "who") { const L = [["luca", { age: .7, expr: "still" }], ["friar", { expr: "satisfied" }], ["luca", { age: 1, expr: "still" }], ["oldPia", { expr: "calm" }], ["gran", { expr: "laugh" }], ["grandson", { expr: "laugh" }], ["luca", { expr: "laugh" }], ["bride", { expr: "kind" }], ["pia", { expr: "calm" }], ["guest1", {}], ["guest2", {}], ["guest3", {}], ["guest4", {}], ["guest5", {}], ["guest6", {}], ["fiddler", { pose: "play" }], ["lute", { pose: "play" }]]; BN.resetIds(); PP.resetIds(); BN.mood("church"); await snap([{ label: "", svg: frame(L.map(([who, o], i) => PP.person(who, { x: 100 + (i % 9) * 110, y: (i < 9 ? 130 : 560) + (who === "pia" ? 40 : 0), k: who === "pia" ? 51 : 54, yaw: 14, floor: i < 9 ? 450 : 880, owner: who + i, t: .5, legs: true, ...o }).svg).join("")) }], `${out}/who-is-who.jpg`, { w: 1080, crop: [0, 0, 1080, 940] }); }
  if (all || what === "key") await snap([ref("key-first-corrected.jpg"), sh("KEY")], `${out}/people-vs-key1.jpg`, { w: 540, cols: 2 });
  if (all || what === "keylast") await snap([ref("key-last.jpg"), sh("KEY50")], `${out}/people-vs-keylast.jpg`, { w: 540, cols: 2 });
  if (all || what === "keywax") await snap([ref("key-wax.jpg"), sh("WAX")], `${out}/people-vs-keywax.jpg`, { w: 540, cols: 2 });
  if (all || what === "poses") await snap(Object.keys(SHOTS).map((id) => sh(id, .8)), `${out}/poses.jpg`, { w: 190, cols: 9 });
  if (all || what === "strips") for (const [n, id, u1, c] of [["runAt", "RUN", .5], ["backAway", "PIABACK", 1], ["bread", "BREAD", .5], ["bentWalk", "DOOR24", 1], ["dance", "FEAST", 1]]) await snap(Array.from({ length: 12 }, (_, i) => sh(id, i / 12 * u1, i / 12)), `${out}/strip-${n}.jpg`, { w: 200, cols: 6, crop: c ?? [0, 400, 1080, 1520] });
  if (all || what === "check") { let bad = 0; for (const id of Object.keys(SHOTS)) for (const u of [0, .5, 1]) { const q = shot(id, u, u * 1.3), a = shot(id, u, u * 1.3); for (const [n, r] of Object.entries(q.r)) { const kb = r.svg.length / 1024, m = ["L", "R"].filter((s) => (r.miss?.[s] ?? 0) > 12).map((s) => `${s} ${r.miss[s]}`); if (/NaN|undefined/.test(r.svg)) { bad++; console.log(id, u, n, "NaN"); } if (m.length || (u === .5 && kb > 105)) console.log(id, u, n, kb.toFixed(0) + "KB", m.join(" ")); } if (q.svg !== a.svg) { bad++; console.log(id, "not the same twice"); } const ids = [...q.svg.matchAll(/ id="([^"]+)"/g)].map((v) => v[1]), dup = ids.filter((v, i) => ids.indexOf(v) !== i); if (dup.length) { bad++; console.log(id, u, "double ids", dup.slice(0, 5).join(" ")); } } console.log(bad ? `FAIL ${bad}` : "OK"); }
}

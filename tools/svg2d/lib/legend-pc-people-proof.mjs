// Pesta, the plague child: THE PEOPLE in every shot, ready to copy, and their proof sheets. P1 (Opus 5.6), 28 Dec 2026
//   node legend-pc-people-proof.mjs [check | cast | heads | loving | poses | closeups | strips | vs | all] [out dir]
//   SHOTS[id] = { mood, people: [[name, (u, t) => options]], after: { name: () => svg over that body, under the arms } }   shot(id, u, t) -> { svg, r, kb }      CLOSE[id] = [mood, (u, t) -> close-up]
import * as PC from "./legend-pc-look.mjs";
import * as PP from "./legend-pc-plan.mjs";
import * as PEO from "./legend-pc-people.mjs";
import { bow } from "./folklore/cast/pc-heads.mjs";
const { M, INK } = PC, V = PP.VIEWS, W = (view, name, o = {}, who = name) => ({ who, ...V[view].who[name], light: V[view].fireAt ? { from: V[view].fireAt } : 1, ...o }), slab = (d, c) => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`, NIGHT = { wear: "night", undone: 1 };
export const SHOTS = {
  2: { mood: "yard", people: [["neighbour", (u) => W("NEIGH", "neighbour", { pose: "bendDoor", u, expr: { from: "kind", to: "melt", u: Math.min(1, u * 1.5) }, look: [-.5, .6], light: 1 })]] },
  5: { mood: "yard", people: [["elsa", (u) => W("WINDOW", "elsa", { pose: "handsMouth", u, expr: "horror", look: [-.35, .4], light: 1 })]] },
  7: { mood: "warm", people: [["elsa", (u) => W("LATCH", "elsa", { pose: "againstDoor", u, expr: "plead", tear: 0, look: [.8, -.7], light: 1 })], ["mom", (u) => W("LATCH", "mom", { pose: "latch", u, expr: "warm", look: [-.5, .5] })]] },
  "8B": { mood: "warm", people: [["mom", () => W("COMEIN", "mom", { pose: "kneelHug", expr: "melt" })]] },
  9: { mood: "warm", people: [["elsa", (u) => W("BUN", "elsa", { pose: "pushBun", u, expr: { from: "horror", to: "brave", u }, look: [-.8, 0] })]] },
  10: { mood: "warm", people: [["mom", (u, t) => W("JAW", "momBack", { pose: "backPot", t }, "mom")], ["elsa", () => W("JAW", "elsa", { pose: "tableFrozen", expr: "horror", look: [-.8, 0] })]] },
  "12A": { mood: "warm", people: [["elsa", (u) => W("ASK", "elsa", { pose: "bust", expr: { from: "frozen", to: "relief", u }, look: [-.7 + .7 * u, .1 * u] })]] },
  "12B": { mood: "warm", people: [["elsa", () => W("SPOON", "elsa", { pose: "behind", expr: "relief" })], ["mom", (u) => W("SPOON", "mom", { pose: "giveSpoon", u, expr: "warm", look: [-.7, .7] })]] },
  "13A": { mood: "warm", people: [["mom", () => W("PULL", "mom", { pose: "window", expr: "soft", look: [-.1, .7] })], ["elsa", (u, t) => W("PULL", "elsa", { pose: "pullPoint", pull: .5 + .5 * Math.sin(t * 7), expr: "plead", tear: 0, look: [.8, -.5], talk: .5 })]] },
  "14A": { mood: "uneasy", people: [["elsa", () => W("TABLE", "elsa", { pose: "turnRound", expr: "frozen", look: [-.8, 0] })]] },
  "14B": { mood: "uneasy", people: [["elsa", () => W("TEETH", "elsa", { pose: "bust", expr: "frozen", light: -1, fire: 1 })]] },
  "15A": { mood: "uneasy", people: [["mom", (u) => W("RIBBON", "mom", { pose: "tieRibbon", u, expr: "warm", look: [.2, .9] })], ["elsa", (u) => W("RIBBON", "elsa", { pose: "sitBraid", u, expr: "calm", look: [-.7, .1] })]], hands: ["elsa", "mom"] },
  16: { mood: "uneasy", people: [["mom", () => W("CHAIR", "mom", { pose: "chair", expr: "warm", look: [-.7, .4] })], ["elsa", () => W("CHAIR", "elsa", { pose: "low", expr: "dread" })]] },
  18: { mood: "uneasy", people: [["elsa", (u, t) => W("BASKET", "elsa", { pose: "basket", shake: 1, t, expr: "brave", look: [-.9, .1] })]] },
  "19A": { mood: "uneasy", people: [["mom", (u) => W("NOD", "mom", { pose: "bust", expr: "tired", pitch: 16 * Math.sin(Math.PI * u), look: [-.4, .3] })]] },
  "20A": { mood: "uneasy", people: [["elsa", (u) => W("BOLT", "elsa", { pose: "slam", u, expr: "shout", talk: 0 })]] },
  "20B": { mood: "uneasy", people: [["elsa", (u, t) => W("LEAN", "elsa", { pose: "lean", t, expr: { from: "triumph", to: "dread", u }, look: [-.9 * u, .1] })]] },
  22: { mood: "cold", people: [["elsa", () => W("BEHIND", "elsa", { pose: "wristHeld", expr: "dread", look: [.9, 0] })]] },
  23: { mood: "cold", people: [["elsa", () => W("SHUT", "elsa", { pose: "bust", expr: "dread" })]] },
  24: { mood: "cold", people: [["mom", (u) => W("GOWN", "mom", { pose: "layGown", u, expr: "warm", look: [-.7, .7] })]] },
  "25B": { mood: "cold", people: [["elsa", () => W("QUESTION", "elsa", { pose: "besideMom", expr: "dread", look: [-.8, 0] })], ["mom", () => W("QUESTION", "mom", { pose: "bedEdge", expr: "yawn" })]] },
  26: { mood: "cold", people: [["mom", (u) => W("RAKE", "mom", { pose: "bedEdge", expr: { from: "yawn", to: { name: "yawn", mo: .04, bi: .05 }, u: Math.max(0, u * 4 - 3) } })], ["elsa", (u) => W("RAKE", "elsa", { pose: "jumpMouth", u, expr: "shout" })]] },
  "28B": { mood: "ember", people: [["mom", () => W("WHO", "mom", { pose: "bedEdge", expr: "warm" })], ["elsa", () => W("WHO", "elsa", { pose: "besideMom", expr: "frozen", look: [-.7, .1] })]] },
  29: { mood: "ember", people: [["mom", (u) => W("TWO", "mom", { pose: "stroke", u, expr: "laugh" })], ["elsa", () => W("TWO", "elsa", { pose: "lookUp", expr: "decide", tear: .22, look: [.7, -.8] })]], hands: ["elsa", "mom"] },
  "30A": { mood: "ember", people: [["elsa", (u) => W("MAMA", "elsa", { pose: "pointMama", u, expr: "decide", tear: .3, fire: .8, talk: .3 })]] },
  "30B": { mood: "ember", people: [["mom", () => W("YES", "mom", { pose: "bust", expr: "loving", look: [-.5, .3], fire: .7 })]] },
  31: { mood: "bed", people: [["mom", () => W("BEDTOP", "mom", { pose: "bed", ...NIGHT, expr: "asleep" })], ["elsa", () => W("BEDTOP", "elsa", { pose: "bed", wear: "gown", expr: "love", look: [.85, .1] })]], back: () => slab("M60 430H1020V1920H60Z", M.linen) + slab("M110 520q210 -60 430 0v330H110z", M.linenL) + slab("M545 520q210 -60 430 0v330H545z", M.linenL), top: () => slab("M40 905q240 -30 500 10t500 -20v1100H40z", M.quilt) + PEO.handInHand().svg },
  32: { mood: "morning", people: [["mom", () => W("PILLOW", "mom", { pose: "bed", ...NIGHT, expr: "asleep" })]], back: () => slab("M60 430H1020V1920H60Z", M.linen) + slab("M110 480q210 -60 430 0v360H110z", M.linenL) + slab("M545 480q210 -60 430 0v360H545z", M.linenL), top: () => slab("M560 905q240 -20 500 0v1100H420z", M.quilt) + PEO.openHand().svg },
  "33A": { mood: "morning", people: [["mom", (u) => W("WAKE", "mom", { pose: "pillow", ...NIGHT, expr: { from: "asleep", to: "wake", u } })]], back: () => slab("M-40 480q560 -120 1160 60v900H-40z", M.linenL), top: () => slab("M-40 1360q500 -90 1160 40v700H-40z", M.quilt) },
  35: { mood: "morning", people: [["mom", (u) => W("MOM35", "mom", { pose: "bust", ...NIGHT, expr: "smileHold", eyes: u, look: [.1, .05], light: 1 })]] },
};
export function shot(id, u = 1, t = .6, more = {}) {
  const s = SHOTS[id]; if (!s) throw new Error(`no shot ${id}`); PC.resetIds(); PEO.resetIds(); PC.mood(s.mood); const r = {}; let out = s.back?.() ?? "", late = ""; for (const [n, f] of s.people) { r[n] = PEO.person(n, { t, ...f(u, t), ...(more[n] ?? {}) }); out += r[n].front + (s.after?.[n]?.() ?? ""); if (!s.hands) out += r[n].hands; } if (s.hands) late = s.hands.map((n) => r[n].hands).join("");
  out += late + (s.top?.(r) ?? ""); return { svg: `<rect width="1080" height="1920" fill="${PC.M[s.mood === "yard" ? "skyL" : "plasD"]}"/>` + PC.defs() + out, r, kb: Object.fromEntries(Object.entries(r).map(([n, q]) => [n, Math.round(q.svg.length / 1024)])) };
}
const handle = () => { const [a, b] = V.WRIST.handle; return `<path d="M${a.join(" ")}L${b.join(" ")}" stroke="${INK}" stroke-width="124"/><path d="M${a.join(" ")}L${b.join(" ")}" stroke="${M.twig}" stroke-width="106"/>`; };
export const CLOSE = {
  9: ["warm", (u) => PEO.bunHand({ u })], "15B": ["uneasy", (u, t) => PEO.ribbonHands({ u, t })], "20A": ["uneasy", (u) => PEO.boltHands({ u, k: 170, x: 460 })], "21B": ["cold", (u, t) => { const q = PEO.wristHand({ u, t }); return { ...q, svg: q.back + handle() + q.front }; }], "30A": ["ember", (u, t) => PEO.pointHand({ t, x: 700 })], 31: ["bed", (u) => PEO.handInHand({ k: 240, squeeze: u })], 32: ["morning", (u) => PEO.openHand({ u, k: 260, x: 540 })],
};
export function close(id, u = 1, t = .6) { const [m, f] = CLOSE[id]; PC.resetIds(); PEO.resetIds(); PC.mood(m); const r = f(u, t); return { svg: `<rect width="1080" height="1920" fill="${PC.M.plasD}"/>` + PC.defs() + r.svg, r }; }
export const full = (list, m = "warm") => { PC.resetIds(); PEO.resetIds(); PC.mood(m); return `<rect width="1080" height="1920" fill="${PC.M.logD}"/>` + PC.defs() + list.map((o) => PEO.person({ t: .6, floor: 1560, legs: true, ...o }).svg).join(""); };

// ---------- sheets and checks
if (process.argv[1]?.endsWith("legend-pc-people-proof.mjs")) {
  const { snap } = await import("../../../storyboards/series/legend/plague-child/tools/snap.mjs"), { execFileSync } = await import("node:child_process"), { head } = await import("./folklore/cast/pc-heads.mjs"), OUT = process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/pesta/new-story-2026-12-27/sheets", REF = new URL("../../../storyboards/series/legend/plague-child/design/ref/", import.meta.url).pathname, want = process.argv[2] ?? "check", on = (n) => want === n || want === "all";
  const fit = (f) => execFileSync("python3", ["-c", `from PIL import Image\nf=${JSON.stringify(f)}\ni=Image.open(f).convert("RGB"); i.thumbnail((1200,1200)); i.save(f,quality=88)`]), face = (who, o = {}, m = "warm", lab) => { PC.resetIds(); PEO.resetIds(); PC.mood(m); const h = head({ who, x: 540, y: 880, k: 620, yaw: 0, t: .2, ...o }); return { svg: `<rect width="1080" height="1920" fill="${PC.M.logD}"/>` + PC.defs() + h.back + h.front, label: lab ?? who }; }, crop = [90, 480, 900, 1000], sheet = async (n, items, o) => { await snap(items, `${OUT}/${n}.jpg`, o); fit(`${OUT}/${n}.jpg`); console.log(n); };
  const beside = async (n, item, ref, o = {}) => { await snap([item], "/tmp/pc-vs.jpg", { w: 540, cols: 1, ...o }); execFileSync("python3", ["-c", `from PIL import Image\na=[Image.open(f).convert("RGB") for f in (${JSON.stringify(REF + ref + ".jpg")},"/tmp/pc-vs.jpg")]\nH=${o.h ?? 900}\na=[i.resize((int(i.width*H/i.height),H),3) for i in a]\no=Image.new("RGB",(sum(i.width for i in a),H)); x=0\nfor i in a:\n  o.paste(i,(x,0)); x+=i.width\no.thumbnail((1200,1200)); o.save(${JSON.stringify(`${OUT}/${n}.jpg`)},quality=90)`]); console.log(n); };
  if (on("cast")) { const row = full([{ who: "elsa", x: 150, k: 190 }, { who: "elsa", wear: "gown", x: 400, k: 190, owner: "elsa2" }, { who: "mom", x: 680, k: 197, expr: "warm" }, { who: "neighbour", x: 950, k: 180, expr: "melt" }]); await beside("cast", { svg: row }, "s2-cast", { crop: [0, 200, 1080, 1420], w: 900, h: 790 }); }
  if (on("heads")) await sheet("heads", [["elsa", ["calm", "horror", "plead", "shout", "triumph"]], ["mom", ["warm", "melt", "yawn", "laugh", "loving"]], ["neighbour", ["kind", "melt"]]].flatMap(([w, E]) => E.flatMap((expr) => [0, 40, 85].map((yaw) => face(w, { yaw, expr }, "warm", `${w} ${expr} ${yaw}`))).concat([150, 180].map((yaw) => face(w, { yaw }, "warm", `${w} ${yaw}`)))), { w: 190, cols: 10, crop });
  if (on("loving")) await sheet("loving", [shot("30A").svg, shot("30B").svg, ...[0, .5, 1].map((u) => shot(35, u).svg)].map((svg, i) => ({ svg, label: ["30A", "30B", "35 eyes 0", "35 eyes .5", "35 eyes 1"][i] })), { w: 360, cols: 5 });
  if (on("poses")) await sheet("poses", Object.keys(SHOTS).map((i) => ({ svg: shot(i).svg, label: i })), { w: 190, cols: 9 });
  if (on("closeups")) await sheet("closeups", [[9, 1], ["15B", 0], ["15B", 1], ["20A", 1], ["21B", 0], ["21B", 1], ["30A", 1], [31, 0], [32, 0], [32, 1]].map(([i, u]) => ({ svg: close(i, u).svg, label: `${i} ${u}` })), { w: 236, cols: 5, crop: [60, 420, 960, 1300] });
  const strip = (f, id, sec, c) => Array.from({ length: Math.round(sec * 12) }, (_, i) => { const u = i / (Math.round(sec * 12) - 1); return { svg: f(id, u, i / 12).svg, label: `${id} ${u.toFixed(2)}` }; }); void bow;
  if (on("strips")) { await sheet("strip-jump", strip(shot, 26, 1), { w: 290, cols: 4, crop: [0, 420, 1080, 1240] }); await sheet("strip-ribbon", strip(shot, "15A", 1), { w: 290, cols: 4, crop: [240, 380, 840, 1240] }); await sheet("strip-slam", strip(shot, "20A", 1), { w: 290, cols: 4, crop: [0, 480, 1080, 1240] }); await sheet("strip-smile", strip(shot, 35, 1), { w: 290, cols: 4, crop: [100, 480, 880, 840] }); }
  if (on("vs")) { await beside("vs-k5", { svg: shot("26").svg }, "k5-question", { crop: [100, 420, 980, 1500] }); }
  if (on("check")) {
    let bad = 0; const say = (...a) => { bad++; console.log("BAD", ...a); }, ids = (svg, n) => { const s = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]), d = s.filter((q, i) => s.indexOf(q) !== i); if (d.length) say(n, "double ids", [...new Set(d)].slice(0, 4)); const have = new Set(s), lost = [...svg.matchAll(/(?:href="#|url\(#)([^")]+)/g)].map((m) => m[1]).filter((q) => !have.has(q)); if (lost.length) say(n, "lost ids", [...new Set(lost)].slice(0, 4)); if (/NaN|undefined|Infinity/.test(svg)) say(n, "NaN"); };
    for (const id of Object.keys(SHOTS)) { let last = null, mx = 0; const kb = {}; for (let f = 0; f <= 24; f++) { const u = f / 24, s = shot(id, u, .4 + f / 30); if (f % 8 === 0) ids(s.svg, id); for (const [n, q] of Object.entries(s.r)) { for (const S of ["L", "R"]) if ((q.miss[S] ?? 0) > 12) say(id, n, S, "miss", q.miss[S], "u", u.toFixed(2)); kb[n] = Math.max(kb[n] ?? 0, s.kb[n]); if (last) for (const key of ["elbowL", "elbowR", "handL", "handR", "chin", "chest"]) { const a = last[n].at[key], b = q.at[key]; if (a && b) { const d = Math.hypot(a[0] - b[0], a[1] - b[1]) / SHOTS[id].people.find((p) => p[0] === n)[1](u, 0).k; if (d > .3) say(id, n, key, "jumps", d.toFixed(2), "hh at u", u.toFixed(2)); mx = Math.max(mx, d); } } } last = s.r; } console.log(id, JSON.stringify(kb), "fastest", mx.toFixed(2), "hh/frame"); }
    for (const id of Object.keys(CLOSE)) for (const u of [0, .3, .6, 1]) { const s = close(id, u); ids(s.svg, "close " + id); if (u === 1) console.log("close", id, Math.round(s.r.svg.length / 1024) + " KB"); }
    if (shot("15A", .5).svg !== shot("15A", .5).svg) say("not the same twice"); console.log(bad ? bad + " BAD" : "all good");
  }
}

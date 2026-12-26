// Proofs, ready calls and gate board of K1 (the girl and her little brother).
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-tg-people-proof.mjs <heads | frame0 | boy | poses | strips | all | shot ids..>      -> /mnt/project-files/videos/folklore-legend/tiger-grandma/sheets/k1-<name>.jpg; ids (S10 S13@.5) -> out/tg/k1/p.jpg
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/legend-tg-people-proof.mjs      node tools/svg2d/headcheck.mjs tools/svg2d/lib/legend-tg-people-proof.mjs
//   CALLS = every shot's children at their place, over the real room: copy the P(..) calls. G(view), B(view) = { x, y, k } from TP.VIEWS.
// ===================================================================
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import * as TL from "./legend-tg-look.mjs";
import * as TP from "./legend-tg-plan.mjs";
import * as TR from "./legend-tg-room.mjs";
import * as PR from "./legend-tg-props.mjs";
import * as PP from "./legend-tg-people.mjs";
import { HEADS, TG_EXPR } from "./folklore/cast/tg-heads.mjs";
const { clamp, lerp } = TL, V = TP.VIEWS, P = PP.person, ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const at = (who) => (view, o = {}) => { const [x, y, k] = V[view][who]; return { x, y, k, ...o }; }, G = at("girl"), B = at("boy");
// the blanket's edge in BED (room), from the left over her to the right
export const CUT = [[600, 1128], [694, 1215], [728, 1310], [800, 1388], [920, 1412], [1060, 1392], [1230, 1350]];
const bowlOf = (view, n) => { const [x, y, r] = V[view].bowl; return PR.bowl({ x, y, r, view: "side", n }); };
// layers of one picture: room, what hangs from the bed, rail, who sits under it, bowl, hands
const under = (view, { t, girl, boy, bowl, over = "", room = {} }) => { const R = TR.room(view, { t, ...room }), b = bowl != null ? bowlOf(view, bowl) : null; return R.back + (girl ? girl.svg + girl.hands : "") + (R.mid ?? "") + (boy ? boy.back + boy.front : "") + (b ? b.svg ?? b.back + b.nuts + b.front : "") + (boy ? boy.hands : "") + over + (R.front ?? "") + (R.light ?? ""); };
const plain = (view, L, o = {}) => { const R = TR.room(view, { t: o.t, ...(o.room ?? {}) }); return R.back + L.map((p) => p.svg).join("") + (R.mid ?? "") + L.map((p) => p.hands).join("") + (o.over ?? "") + (R.front ?? "") + (R.light ?? ""); };
export const CALLS = [
  { id: "S01", dur: 1, mood: "lamp", draw: (t) => plain("BED", [P("girl", { ...G("BED"), t, pose: "lie", yaw: -30, roll: 22, expr: "stiff", look: [-.7, -.8], cut: CUT, clip: false })], { t }) },
  { id: "S06", dur: 1, mood: "lamp", draw: (t) => plain("SHADOW", [P("girl", { ...G("SHADOW"), t, pose: "lie", yaw: -8, roll: 14, expr: "wet", hands: { L: { at: [640, 1530] }, R: { at: [850, 1620] } } })], { t }) },
  { id: "S07", dur: 1, mood: "lamp", draw: (t) => plain("ASK", [P("girl", { ...G("ASK"), t, pose: "upHalf", yaw: -14, roll: 5, expr: "reach", look: [-.6, -.2], open: V.ASK.khand })], { t }) },
  { id: "S10", dur: 1.2, mood: "lamp", draw: (t) => under("UNDER", { t, bowl: 9, girl: P("girl", { ...G("UNDER"), t, pose: "hangHead", u: ss(0, .7, t), yaw: -28, expr: "hangListen", look: [-.5, .4] }), boy: P("boy", { ...B("UNDER"), t, pose: "crouch", yaw: 72, pitch: -6, expr: "hush", bowl: V.UNDER.bowl, hands: { R: { at: [404, 1118], pose: "point", aim: [-.1, -1, 0], z: .5, el: [560, 1390, .6], top: true } } }) }) },
  { id: "S11", dur: 1, mood: "lamp", draw: (t) => plain("BOYF", [P("boy", { ...B("BOYF"), t, pose: "crouchFront", yaw: 8, expr: "rule", talk: .4, look: [.7, -.4] })], { t }) },
  { id: "S13", dur: 1.6, mood: "lamp", draw: (t) => { const f = ss(.95, 1.15, t); return under("LOOK", { t, room: { moon: 0 }, boy: P("boy", { x: 470 + 95 * Math.min(t, 1) - 60 * f, y: 1010, k: 300, t: Math.min(t, 1.05), pose: "crawl", yaw: 52, roll: -6 * f, expr: { from: "crawl", to: "leanBack", u: f }, flat: f }) }); } },
  { id: "S14A", dur: 1, mood: "lamp", draw: (t) => plain("BOYF", [P("boy", { ...B("BOYF"), t, pose: "biteTail", yaw: -4, pitch: 5, expr: "biteHard", tremble: .5 })], { t }) },
  { id: "S14B", dur: 1, mood: "lamp", draw: (t) => plain("BOYF", [P("boy", { ...B("BOYF"), t, pose: "crouchFront", yaw: 14, pitch: 5, expr: "spit" })], { t }) },
  { id: "S15", dur: 1, mood: "lamp", draw: (t) => under("TWO", { t, bowl: 8, girl: P("girl", { ...G("TWO"), t, pose: "hangHead", yaw: -30, expr: "hangListen", look: [-.6, .3] }), boy: P("boy", { ...B("TWO"), t, pose: "crouch", yaw: 74, expr: "hush", bowl: V.TWO.bowl }) }) },
  { id: "S16", dur: 1, mood: "lamp", draw: (t) => plain("BEDOUT", [P("girl", { ...G("BEDOUT"), t, pose: "edge", yaw: -44, roll: -4, expr: "caught", wrist: V.BEDOUT.wrist })], { t }) },
  { id: "S18", dur: 1, mood: "lamp", draw: (t) => { const g = P("girl", { x: 560, y: 790, k: 108, t, pose: "doorSmall", yaw: 48, expr: "promise", thread: true }), b = P("boy", { x: 20, y: 1190, k: 400, t, pose: "crouch", yaw: 150, noArms: true, expr: "listen" }), R = TR.room("DOOR", { t }); return R.back + g.svg + (R.mid ?? "") + b.svg + (R.front ?? "") + (R.light ?? ""); } },
  { id: "S19", dur: 1, mood: "lamp", draw: (t) => under("UNDER", { t, bowl: 7, boy: P("boy", { ...B("UNDER"), t, pose: "crouch", yaw: 62, expr: "lonely", bowl: V.UNDER.bowl }) }) },
  { id: "S21", dur: 1, mood: "lamp", draw: (t) => under("FACEDOWN", { t, bowl: 5, boy: P("boy", { ...B("FACEDOWN"), t, pose: "crouch", yaw: 78, pitch: -8, back: ss(0, .4, t), expr: "leanBack", sweat: .6, bowl: V.FACEDOWN.bowl }) }) },
  { id: "S23", dur: 1, mood: "lamp", draw: (t) => plain("BOYF", [P("boy", { ...B("BOYF"), t, pose: "crouchFront", yaw: 10, expr: "beam", talk: .5 })], { t }) },
  { id: "S25", dur: 1, mood: "lamp", draw: (t) => under("TWIG", { t, boy: P("boy", { ...B("TWIG"), t, pose: "crouch", yaw: 80, expr: "stare", hands: { R: { at: [430, 1440], pose: "flat", aim: [.9, .4, .2], z: .3 }, L: { at: [330, 1450], pose: "flat", aim: [.9, .3, .1], z: -.2 } } }) }) },
  { id: "S26", dur: 1, mood: "lamp", draw: (t) => plain("BOYF", [P("boy", { ...B("BOYF"), t, pose: "crouchFront", yaw: 18, pitch: -4, expr: "offer", look: [.5, -.6], hands: { R: { at: [690, 1290], pose: "open", to: "pinch", u: ss(0, .3, t), aim: [.25, -.95, .3], z: .55 } } })], { t }) },
  { id: "S28", dur: 1.2, mood: "moon", draw: (t) => plain("BOYF", [P("boy", { ...B("BOYF"), t, pose: "crouchFront", yaw: 4, expr: { name: "idea", step: 3 * ss(.1, 1.1, t) }, hands: { R: { at: [640, 1420], pose: "open", aim: [-.2, -.75, .6], z: .75 } } })], { t }) },
  { id: "S29", dur: 1, mood: "yard", draw: (t) => { const s = 1 + .16 * t, [x, y, k] = V.YARD.girl, g = P("girl", { x, y: y + 60 * t, k: k * s, t, pose: "run", expr: "run", mark: true, thread: false }), w = 1.15 * k * s, sk = PR.sack({ x: g.at.chest[0], y: g.at.chest[1] + .42 * k * s, w, mode: "arms", full: 1 - .4 * t, torn: 1, t }); return `<rect x="-120" y="-120" width="1320" height="2160" fill="${TL.E.fog ?? TL.M.wall}"/>` + g.svg + sk.svg + g.hands; } },
  { id: "S30", dur: 1, mood: "moon", draw: (t) => plain("DOORWAY", [P("girl", { ...G("DOORWAY"), k: 135, y: 700, t, pose: "stand", yaw: 6, expr: "relief", mark: true })], { t }) },
  { id: "S31", dur: 1, mood: "moon", draw: (t) => { const g = P("girl", { ...G("LOOK"), t, pose: "kneelLook", yaw: -12, roll: -16, expr: "empty", mark: true }); return under("LOOK", { t, girl: g }); } },
  { id: "S32", dur: 1, mood: "moon", draw: (t) => plain("GIRLUP", [P("girl", { ...G("GIRLUP"), t, pose: "face", yaw: -10, pitch: -16, expr: "up" })], { t }) },
  { id: "S34", dur: 1.4, mood: "moon", draw: (t) => { const u = ss(.15, .6, t), b = B("SOUTH", { y: 1162 }), J = [612, 1690]; return plain("SOUTH", [P("girl", { ...G("SOUTH"), t, yaw: 14, roll: 3, expr: "tears", look: [.7, .6], tear: ss(.4, 1.2, t), mark: true, hands: { R: { at: J, pose: "hold", aim: [.15, 1, .1], z: .05 } } }), P("boy", { ...b, t, yaw: -12, expr: "hush", hands: { L: { at: J, pose: "fist", aim: [-.1, 1, .1], z: .15 }, R: { at: [lerp(890, b.x + 4, u), lerp(1700, b.y + 118, u)], pose: "point", aim: [lerp(.1, -.12, u), lerp(1, -1, u), .15], z: .55, el: [990, 1570, .3], top: true } } })], { t }); } },
  { id: "S36", dur: 1, mood: "moon", draw: (t) => { const J = [533, 1985], R = TR.room("END", { t }); return R.back + (R.mid ?? "") + P("girl", { ...G("END"), t, yaw: 176, expr: "frozen", mark: true, hands: { R: { at: J, pose: "hold", aim: [.1, 1, 0], z: 0 } } }).svg + P("boy", { ...B("END", { y: 1652 }), t, yaw: 184, expr: "still", hands: { L: { at: J, pose: "fist", aim: [-.1, 1, 0], z: .1 } } }).svg + (R.front ?? "") + (R.light ?? ""); } },
  { id: "S37", dur: 1, mood: "moon", draw: (t) => { const J = [548, 1830]; return plain("SHUT", [P("girl", { ...G("SHUT"), t, yaw: 6, expr: "frozen", mark: true, hands: { R: { at: J, pose: "hold", aim: [.1, 1, .1], z: .05 } } }), P("boy", { ...B("SHUT", { y: 1394 }), t, yaw: -4, expr: "still", look: [lerp(0, .9, ss(.3, .6, t)), 0], hands: { L: { at: J, pose: "fist", aim: [-.1, 1, .1], z: .15 } } })], { t }); } },
  { id: "S38", dur: 1, mood: "moon", draw: (t) => { const u = ss(0, .7, t), [hx, hy] = V.LAST.khand, R = TR.room("LAST", { t }), b = P("boy", { ...B("LAST"), t, pose: "holdUp", yaw: 78, pitch: -16, expr: "peanut", tremble: .4, reach: [lerp(470, hx, u), lerp(1800, hy, u)] }), g = P("girl", { ...G("LAST"), t, pose: "stand", bodyYaw: 70, yaw: 58, pitch: -10, expr: "hide", mark: true }); return R.back + (R.mid ?? "") + g.svg + b.svg + (R.front ?? "") + (R.light ?? ""); } },
];
export const W = 1080, H = 1920, FPS = 30, TIMELINE = []; { let T = 0; for (const m of CALLS) { TIMELINE.push({ id: m.id, at: T, t0: T, t1: T + m.dur, start: T, end: T + m.dur }); T += m.dur; } }
export const DUR = TIMELINE[TIMELINE.length - 1].t1, CUTS = [];
export function frame(m, t) { TL.resetIds(); PP.resetIds(); TL.mood(...[m.mood].flat()); return TL.defs() + m.draw(t) + TL.grade() + TL.vignette(); }
export function draw(t) { let i = TIMELINE.findIndex((s) => t < s.t1); if (i < 0) i = TIMELINE.length - 1; return frame(CALLS[i], t - TIMELINE[i].t0); }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const CLIP = "../../../storyboards/series/legend/tiger-grandma/", { snap } = await import(CLIP + "tools/snap.mjs"), OUT = process.env.OUT ?? "/mnt/project-files/videos/folklore-legend/tiger-grandma/sheets/";
  const key = (n) => ({ svg: `<svg viewBox="0 0 1080 1920"><image href="data:image/jpeg;base64,${readFileSync(new URL(`${CLIP}design/ref/${n}.jpg`, import.meta.url)).toString("base64")}" width="1080" height="1920" preserveAspectRatio="xMidYMid slice"/></svg>`, label: "key " + n }), get = (id, t = .4) => { const m = CALLS.find((q) => q.id === id); return { svg: frame(m, t), label: `${id} ${t.toFixed(2)}` }; };
  const heads = () => { const L = [], add = (w, o, label, mood = "lamp") => { TL.resetIds(); PP.resetIds(); TL.mood(mood); const p = P(w, { x: 540, y: 900, k: 620, t: .4, pose: "face", noArms: true, ...o }); L.push({ svg: `<rect width="1080" height="1920" fill="${TL.E.wallpaper ?? TL.M.wall}"/>` + p.svg, label }); };
    for (const w of ["girl", "boy"]) for (const y of [0, 40, 85, 180]) add(w, { yaw: y, bodyYaw: y, turn: y > 90 ? y * .4 : 0, pose: w === "boy" ? "stand" : "face" }, `${w} ${y}`); for (const h of [0, 1]) add("girl", { pose: "hangHead", y: 960, noArms: false, expr: "hangListen", yaw: -25 * h }, "upside down"); for (const w of ["girl", "boy"]) for (const e of Object.keys(TG_EXPR[w])) add(w, { expr: e === "idea" ? { name: e, step: 3 } : e, pose: w === "boy" ? "stand" : "face", yaw: 8 }, `${w} ${e}`, /relief|empty$|^up$|tears|frozen|hide|idea|still|peanut/.test(e) ? "moon" : "lamp"); void HEADS; return [L, { w: 145, cols: 8, crop: [60, 420, 960, 1000] }]; };
  const JOB = { heads, frame0: () => [[key("n1"), get("S01", 0)], { w: 560, cols: 2 }], boy: () => [[key("n4"), get("S21", .5), key("n6"), get("S38", .8)], { w: 292, cols: 4 }], poses: () => [CALLS.map((m) => get(m.id, m.dur * .7)), { w: 194, cols: 6 }] };
  for (const [id, n] of [["S13", 18], ["S29", 12], ["S34", 12], ["S38", 12]]) JOB["strip-" + id] = () => [Array.from({ length: n }, (_, i) => get(id, i / 12)), { w: 194, cols: 6 }];
  const a = process.argv.slice(2); if (!a.length) a.push("all"); const ids = a.filter((q) => CALLS.some((m) => m.id === q.split("@")[0]));
  if (ids.length) { const L = ids.map((q) => { const [i, t] = q.split("@"); return get(i, t ? +t : .7); }), c = +(process.env.C ?? Math.min(4, L.length)); await snap(L, "out/tg/k1/p.jpg", { w: Math.min(560, Math.floor(1190 / c) - 4), cols: c }); console.log(L.map((q) => `${q.label} ${Math.round(q.svg.length / 1024)}`).join(" | ")); }
  else for (const k of Object.keys(JOB)) if (a.includes("all") || a.includes(k) || (a.includes("strips") && k.startsWith("strip"))) { const [L, o] = JOB[k](); await snap(L, OUT + `k1-${k}.jpg`, o); console.log(k, L.map((q) => q.label + " " + Math.round(q.svg.length / 1024)).join(" | ")); }
}

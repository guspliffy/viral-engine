// Was it like this?: PROOF of np-skin, np-ghost, np-ghost-hands (G).   node tools/svg2d/lib/folklore/cast/np-ghost-proof.mjs [reach | skin | poses | motion | speak | haru | wipe | one:<name>] [--out dir] [--w px]
// Also a board for the gates (draw(t), TIMELINE):   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/cast/np-ghost-proof.mjs      node tools/svg2d/headcheck.mjs <same>
import { readFileSync } from "node:fs";
import * as NB from "../../legend-np-look.mjs";
import * as NP from "../../legend-np-plan.mjs";
import * as ST from "../../legend-np-stall.mjs";
import * as SK from "./np-skin.mjs";
import * as NG from "./np-ghost.mjs";
import { shiroHead, haruHead, oldHead } from "./np-heads.mjs";
import { act } from "../base/people/noppera.mjs";
import { snap } from "../../../../../storyboards/series/legend/noppera/tools/snap.mjs";
const { clamp, lerp } = NB, REF = "storyboards/series/legend/noppera/design/ref/", ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const page = (s, bg = NB.M.night2) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920"><rect width="1080" height="1920" fill="${bg}"/>${s}${NB.grade()}${NB.vignette()}${NB.defs()}</svg>`;
const start = (m, a = m, u = 0) => { NB.resetIds(); NB.mood(m, a, u); };
const stall = (view, t, g, o = {}, man = "") => { const s = ST.stall(view, t, { lamp: 0, ...o }), l = s.light ?? ""; return s.back + g.back + s.mid + man + g.front + (g.hand ?? "") + s.front + l; };
const H = (f, view, who, o = {}) => f({ ...NP.VIEWS[view].heads[who], t: o.t ?? 0, ...o }), all = (h) => h.back + h.front + h.feat;
export const F = {
  reach: (t = 0.4, o = {}) => { start("dark"); return page(stall("REACH", t, NG.ghost("reach", { t, ...o }), { roof: 1, broken: 1 })); },
  speak: (t = 0.3, talk = 0.75) => { start("dark"); return page(stall("SPEAK", t, NG.ghost("speak", { t, talk }))); },
  rise: (u, t = u * 3.4) => { start("stall", "dark", clamp(u * 3)); return page(stall("RISE", t, NG.ghost("rise", { t, u }), { roof: ss((u - 0.6) / 0.15), t0: 2.1, lamp: 1 - clamp(u * 3) })); },
  legs: (shut = 0.3, t = 0.5) => { start("dark"); return page(stall("LEGS", t, NG.ghost("legs", { t, shut }))); },
  chime: (u, t = u * 2.6) => { start("dark"); return page(stall("CHIME", t, NG.ghost("chime", { t, u }), { roof: 1, broken: 1 })); },
  back: (u, t = u * 2) => { start("door"); const g = NG.ghost("back", { t, u }), p = NP.VIEWS.SHADOWS.paper; return page(g.back + `<rect x="${p.x0}" y="${p.y0}" width="${p.x1 - p.x0}" height="${p.y1 - p.y0}" fill="${NB.M.lit}"/>` + g.front + g.hand); },
  husband: (view, t = 0.5, o = {}) => { start(view === "OVERUS" ? "low" : "door"); const v = NP.VIEWS[view].heads.husband, head = shiroHead({ quiet: true, ...v, t, expr: "kind" }); const g = NG.ghost("husband", { head, k: v.k, view, t, crooked: 0.7, ...o }); return page(g.back + g.front + g.hand); },
  neck: (u, t = u * 3) => { start("stall"); const g = NG.neckGrow({ u, t }), h = oldHead({ quiet: true, x: g.head[0], y: g.head[1], k: lerp(290, 300, u), yaw: -40, roll: g.roll, expr: "warm", t }), s = ST.stall("NECK", t, { lamp: 1, brush: [g.at.top[0], g.at.top[1], clamp(u * 2)] }), lg = globalThis.__HEADLOG; globalThis.__HEADLOG = null; const b = act("old", "NECK", t, { head: false }), m = act("shiro", "NECK", t, {}); globalThis.__HEADLOG = lg; /* P's heads log no head point yet */ return page(s.back + b.back + (b.front ?? "") + s.mid + g.svg + all(h) + m.back + (m.front ?? "") + s.front); },
  haru: (k, o = {}) => { start("water"); const v = k > 600 ? { x: 540, y: 1010, yaw: 4 } : { x: 540, y: 900, yaw: 8 }, t = o.t ?? 0.4, h = haruHead({ quiet: true, ...v, k, t }), r = o.real ? haruHead({ quiet: true, ...v, k, t, real: 1, expr: "calling", talk: 0.6 }) : null; const c = h.at.chin; return page(h.back + h.withSkin(SK.haruSkin({ at: h.at, k, yaw: v.yaw, t, mouth: 0.9, under: k > 600 ? 0.8 : 0.25, clip: h.faceD, ...o, feat: r?.feat, search: o.search ? [[c[0] - 0.16 * k, c[1] - 0.27 * k], [c[0] - 0.1 * k, c[1] - 0.36 * k], [c[0] + 0.17 * k, c[1] - 0.3 * k]] : undefined })), "#12222e"); },
  wipe: (u, run = 0, t = u * 1.1 + run * 2) => { start("stall"); const v = NP.VIEWS.WIPE.heads.old, h = oldHead({ quiet: true, ...v, expr: "warm", t }), w = SK.wipeFace({ front: h.front, feat: h.feat, at: h.at, k: v.k, u, run, t, pal: "oskin" }), hd = NG.whiteHand({ x: w.hand[0], y: w.hand[1], k: v.k, size: v.k * 0.78, ang: -68, pose: "wipe", side: 1, t }); return page(h.back + w.face + (run ? "" : hd.svg), "#3a2a28"); },
  brow: (u) => { start("door"); const v = NP.VIEWS.LAST.heads.husband, h = shiroHead({ quiet: true, ...v, expr: "kind", t: 1 }), w = SK.wipeFace({ front: h.front, feat: h.feat, at: h.at, k: v.k, u, only: "brow", side: "L", pal: "skin", yaw: v.yaw }); return page(h.back + w.face); },
  take: (u, t = u * 2) => { start("low"); const v = NP.VIEWS.YES.heads.shiro, h = shiroHead({ quiet: true, ...v, expr: "yes", t }), w = SK.takeMouth({ front: h.front, feat: h.feat, at: h.at, k: v.k, u }); return page(h.back + w.face + (u > 0.6 ? `<rect x="600" y="1230" width="440" height="560" fill="${NB.M.robe}"/>` + w.onCloth(830, 1420, v.k, t) : "")); },
  press: (rows) => { start("dark"); const T = SK.toneOf("wax"); return page(rows.map((q, i) => { const x = 270 + (i % 2) * 540, y = 240 + Math.floor(i / 2) * 480; return q({ x, y, k: 900, t: 0.4, seed: 3 + i }); }).join(""), T.B); },
  hands: () => { start("dark"); return page(["wipe", "open", "hold", "lap", "push", "shoulder", "pour", "shut"].map((p, i) => NG.whiteHand({ x: 280 + (i % 2) * 520, y: 260 + Math.floor(i / 2) * 460, size: 380, pose: p === "shut" ? "open" : p, open: p === "shut" ? 0 : 1, ink: i % 2 }).svg).join("")); },
};
const img = (f) => `<svg viewBox="0 0 1080 1920"><image href="data:image/jpeg;base64,${readFileSync(REF + f).toString("base64")}" width="1080" height="1920" preserveAspectRatio="xMidYMid slice"/></svg>`;
const c = (label, svg) => ({ label, svg });
export const SHEETS = {
  reach: [{ w: 560, cols: 2 }, () => [c("painting", img("ghost-big-v3.jpg")), c("reach", F.reach())]],
  speak: [{ w: 560, cols: 2 }, () => [c("speak .75", F.speak()), c("haru 1050", F.haru(1050, { search: 0 }))]],
  haru: [{ w: 390, cols: 3 }, () => [c("key-i1", img("key-i1-v2.jpg")), c("1050 mouth .9", F.haru(1050)), c("450 frame 0", F.haru(450, { search: 1 }))]],
  skin: [{ w: 290, cols: 4 }, () => [c("press open 0 .3 .6 1, talk .2 .5 .8 1", F.press([0, 0.3, 0.6, 1].map((open) => (q) => SK.press({ ...q, open })).concat([0.2, 0.5, 0.8, 1].map((talk) => (q) => SK.press({ ...q, open: 1, talk }))))), c("faces, hands", F.press([0, 0.4, 0.8].map((mouth) => (q) => SK.pressFace({ ...q, s: 0.5, mouth })).concat([(q) => SK.pressFace({ ...q, s: 0.5, side: 1, mouth: 0.2 }), (q) => SK.pressHand({ ...q, s: 0.3 }), (q) => SK.pressHand({ ...q, s: 0.3, ang: 60, side: -1 }), (q) => SK.press({ ...q, open: 0.05, smile: 0.9, rx: 0.17, ry: 0.06 }), (q) => SK.press({ ...q, rx: 0.06, ry: 0.07 })]))), c("haru k 1050", F.haru(1050)), c("haru k 450 + dents", F.haru(450, { search: 1 })), c("real .2", F.haru(450, { real: 0.2 })), c("real .4", F.haru(450, { real: 0.4 })), c("real .65", F.haru(450, { real: 0.65 })), c("real 1", F.haru(450, { real: 1 }))]],
  poses: [{ w: 236, cols: 5 }, () => [c("rise .3", F.rise(0.3)), c("rise .56", F.rise(0.56)), c("rise 1", F.rise(1)), c("legs", F.legs()), c("chime .2", F.chime(0.2)), c("chime 1", F.chime(1)), c("back 1", F.back(1)), c("OVERUS", F.husband("OVERUS")), c("COUPLE", F.husband("COUPLE")), c("LAST", F.husband("LAST"))]],
  wipe: [{ w: 236, cols: 5 }, () => [0.15, 0.4, 0.65, 0.9].map((u) => c("wipe " + u, F.wipe(u))).concat([c("run .1", F.wipe(1, 0.1)), c("run 1", F.wipe(1, 1)), c("brow 1", F.brow(1)), c("take .5", F.take(0.5)), c("neck .5", F.neck(0.5)), c("neck 1", F.neck(1))])],
  motion: [{ w: 145, cols: 8 }, () => [...Array.from({ length: 14 }, (_, i) => c(`wipe ${i}`, F.wipe(clamp(i / 13), 0, i / 12))), c("run .3", F.wipe(1, 0.3)), c("run 1", F.wipe(1, 1)), ...Array.from({ length: 16 }, (_, i) => c(`rise ${(i / 15).toFixed(2)}`, F.rise(i / 15))), ...Array.from({ length: 8 }, (_, i) => c(`neck ${(i / 7).toFixed(2)}`, F.neck(i / 7))), ...Array.from({ length: 8 }, (_, i) => c(`wander ${i}`, F.reach(1 + i / 12, { u: clamp(0.3 + i / 8) })))]],
  hands: [{ w: 400, cols: 1 }, () => [c("hands", F.hands())]],
};
// the board for the gates
const SH = [["reach", 3.2, (u, t) => F.reach(t, { u: clamp(u / 0.28), arm: clamp((u - 0.28) / 0.15), open: clamp((u - 0.36) / 0.14) })], ["speak", 1.2, (u, t) => F.speak(t, 0.5 + 0.5 * Math.sin(t * 9))], ["rise", 3.4, (u, t) => F.rise(u, t)], ["legs", 2.8, (u, t) => F.legs(clamp((u - 0.3) * 2), t)], ["chime", 2.6, (u, t) => F.chime(u, t)], ["back", 3, (u, t) => F.back(u, t)], ["neck", 3, (u, t) => F.neck(u, t)], ["overus", 3, (u, t) => F.husband("OVERUS", t)], ["couple", 3, (u, t) => F.husband("COUPLE", t)], ["last", 2, (u, t) => F.husband("LAST", t)]];
let at_ = 0; export const TIMELINE = SH.map(([id, d]) => ({ id, at: at_, end: (at_ += d) }));
export const draw = (time) => { const i = Math.max(0, TIMELINE.findIndex((s) => time < s.end)), s = TIMELINE[i], t = time - s.at; return SH[i][2](clamp(t / (s.end - s.at)), t); };
export const DUR = at_;
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : d; };
if (process.argv[1]?.endsWith("np-ghost-proof.mjs")) { const OUT = opt("--out", "out/np-ghost"), W = opt("--w"); for (const n of args) { const [o, f] = SHEETS[n]; const l = f(); await snap(l, `${OUT}/${n}.jpg`, { ...o, ...(W ? { w: +W } : {}) }); console.log(n, l.map((q) => `${q.label} ${Math.round(q.svg.length / 1024)}KB`).join(" | ")); } }

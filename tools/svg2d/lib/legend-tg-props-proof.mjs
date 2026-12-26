// What are you eating, Grandma?: proofs of the props and the yard + READY CALLS. P1 (Opus 5.6), 26 Dec 2026.
//   node tools/svg2d/lib/legend-tg-props-proof.mjs [props | glass | bowl | floor | yard | strips ...] [out dir]     (default all; ~3 s a sheet)
// READY CALLS (V = TP.VIEWS.<view>, x = the shot: x.s seconds in the shot, x.cue.*; t = board seconds; sm = smoothstep 0..1; fk = PR.flicker(t) for faces too)
//  1  BED      PR.glass({ x: V.glass[0], y: V.glass[1], h: V.glass[2], tableY: V.tableY, t, shake }) .svg      L = PR.lamp({ x: V.lamp[0], y: V.lamp[1], h: V.lamp[2], t }); L.svg ... at the very end L.glow      PR.crumbs({ x: 555, y: 790, w: 24, n: 2, u, h: 330, k: 7 })
//  3  GLASS    PR.glass({ x: 540, y: 1640, h: 760, tableY: 1560, side: -1, t, shake })      the lamp stands at the LEFT here: side -1. shake = 1 on the CRUNCH, down to 0 in .5 s
//  7-8 NUT     PR.peanut({ x, y, w: 210, ang: -20, seed: 3, shadow: 1 })
//  9-11        PR.peanut({ x, y, w: V.khand[2] * .9, ang, seed: PR.NUTSEED + 9 })
//  10-13 UNDER B = PR.bowl({ x: 500, y: 1370, r: 170, view: "side", n }); B.back + B.nuts + (hand) + B.front
//  12 BOWL     PR.bowl({ x: 540, y: 1080, r: 400, n: 9, jump })      jump = sin(pi * u) over .22 s on the CRUNCH. Finger: tip to B.at(i)
//  15          PR.bowl({ x: 520, y: 1440, r: 210, view: "side", n: 9 -> 8 })
//  17A THREAD  PR.wrist({ x: 560, y: 1050, w: 150, turns: 2 * u, bow: v, end: [380, 700], t })
//  18-19, 24   F = PR.threadFloor("DOOR" | "UNDER", { u, twitch, wave, t }).svg      she walks out: u 0 -> 1. pulled from outside: wave 0 -> 1 in .4 s
//  20 / 26B    PR.bowl({ n, rock: 14 * sin(t * 14) * (1 - u) ** 2 }); the taken one in the hand: p = B.at(n - 1); PR.peanut({ x, y, w: p[2], ang: p[3], seed: PR.NUTSEED + n - 1 })
//  21-23       PR.bowl({ x: 480, y: 1390, r: 170, view: "side", n: 5 })      23A: PR.threadFloor("FACEDOWN", { twitch, t })
//  24A WIND    PR.threadFloor("WIND", { tight, t, from: [her hand] }) + between the hands PR.thread({ pts: [left hand, right hand], slack: 1 - tight, w: 9, tremble: tight, t })
//  25 TWIG     W = PR.twig({ x: 600, y: 1250, len: 780, drag, nod: 14 * sin(s * 11) * exp(-s * 1.6), t }); PR.threadFloor("TWIG", { t, to: W.at.bow }).svg + W.svg      (s = seconds since it lies)
//  27A TABLE   PR.glass({ x: 390, y: 1170, h: 330, tableY: null, tip: 85 * sm, spill, drop: 700, t })      PR.lamp({ x: 760, y: 1170, h: 480, tip: 95 * sm, on: 1 -> 0, crack, smoke, t })
//  27B EDGE    PR.teeth({ x, y, w: 190, ang, open: .15 })
//  28 / 31A    PR.bowl({ ..., n: 0 }) .  PR.glass({ x: 760, y: 1470, h: 200, lying: true, teeth: false, t })      PR.lamp({ x, y, h, on: 0, broken: true, t })   (38 too)
//  29 YARD     Y = yard({ t, cam, near }); Y.back + Y.mid + spill + girl + sack + Y.front + Y.light      PR.sack({ x, y, w: k * 1.15, full: 1 -> .4, t }) + PR.spill({ from: sack.at.hole, t: s, ground: Y.at.foot(u)[1], w: k * .27, drift: [0, -90, .5] })
//  30          PR.sack({ x: 540, y: 1130, w: 290, full: .12, t })
//  31B SACK    PR.sack({ x: 500, y: 980, w: 620, mode: "fall", u }) .svg + PR.roll31({ u: v }).svg      v starts at u = .7
//  38 LAST     PR.peanut({ x: V.khand[0], y: V.khand[1] - 60, w: 120, ang: -30, seed: PR.NUTSEED, light: "moon" })
import { readFileSync, mkdirSync } from "node:fs";
import * as TL from "./legend-tg-look.mjs";
import * as TP from "./legend-tg-plan.mjs";
import * as PR from "./legend-tg-props.mjs";
import { yard } from "./legend-tg-yard.mjs";
import { snap } from "../../../storyboards/series/legend/tiger-grandma/tools/snap.mjs";
const REF = new URL("../../../storyboards/series/legend/tiger-grandma/design/ref/", import.meta.url).pathname, args = process.argv.slice(2), OUT = args.find((a) => a.startsWith("/")) ?? "/mnt/project-files/videos/folklore-legend/tiger-grandma/sheets", want = args.filter((a) => !a.startsWith("/")), on = (k) => !want.length || want.includes(k);
mkdirSync(OUT, { recursive: true });
const { M } = TL, bg = (y0 = 1560) => `<rect x="-120" y="-120" width="1320" height="2160" fill="${M.wallD}"/><rect x="-120" y="${y0}" width="1320" height="600" fill="${M.table}"/><path d="M-120 ${y0}H1200" stroke="${TL.INK}" stroke-width="6"/>`;
const fr = (mood, f, label, end = true) => { TL.resetIds(); TL.mood(mood); const s = f(); return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${TL.defs()}${s}${end ? TL.grade() + TL.vignette() : ""}</svg>`, label }; };
const ref = (n) => ({ svg: `<image href="data:image/jpeg;base64,${readFileSync(REF + n + ".jpg").toString("base64")}" width="1080" height="1920"/>`, label: "key " + n });
const all = (night) => { const L = PR.lamp({ x: 860, y: 1840, h: 430, on: night ? 0 : 1, t: 1.3 }), floor = night ? 1 : 1; return bg(1330) + PR.peanut({ x: 230, y: 190, w: 330, ang: -16, seed: 3, shadow: 1 }) + PR.peanut({ x: 540, y: 160, w: 150, ang: 30, seed: 4, shadow: 1 }) + PR.peanut({ x: 540, y: 290, w: 60, ang: -20, seed: 5 }) + PR.peanut({ x: 540, y: 350, w: 40, seed: 6 }) + PR.peanut({ x: 840, y: 180, w: 280, ang: 12, half: 1, seed: 8 }) + PR.crumbs({ x: 840, y: 320, w: 180, n: 8, k: 13 })
  + PR.teeth({ x: 220, y: 500, w: 330, ang: -6, open: 0.3 }) + PR.bow({ x: 560, y: 480, s: 250, t: 1 }) + PR.wrist({ x: 900, y: 500, w: 170, end: [1060, 390], t: 1 }) + PR.twig({ x: 330, y: 850, len: 600, t: 1, nod: 4 }).svg + PR.sack({ x: 880, y: 830, w: 330, t: 1 }).svg + PR.sack({ x: 300, y: 1190, w: 470, mode: "flat" }).svg + PR.roll31({ u: 1, from: [300, 1190], to: [640, 1260], w: 110 }).svg + PR.bowl({ x: 850, y: 1130, r: 165, view: "side", n: 5 }).svg
  + PR.glass({ x: 210, y: 1840, h: 440, tableY: null, t: 1.2 }).svg + (night ? PR.glass({ x: 540, y: 1700, h: 230, lying: true, t: 1 }).svg + PR.lamp({ x: 850, y: 1800, h: 430, on: 0, broken: true, t: 1 }).svg : PR.bowl({ x: 540, y: 1700, r: 150, n: 9 }).svg + L.svg + L.glow); };
if (on("props")) await snap([fr("lamp", () => all(0), "lamp"), fr("moon", () => all(1), "moon")], OUT + "/p1-props.jpg", { w: 590, cols: 2 });
if (on("glass")) await snap([ref("n3"), fr("lamp", () => { const L = PR.lamp({ x: 60, y: 1640, h: 620, t: 1.3 }); return bg(1300) + `<path d="M120 -20L180 1300H860L760 -20Z" fill="${M.jac}"/>` + L.svg + PR.glass({ x: 540, y: 1700, h: 760, side: -1, tableY: 1300, t: 2.3, shake: 0 }).svg + L.glow; }, "glass 760")], OUT + "/p1-glass.jpg", { w: 590, cols: 2 });
if (on("bowl")) await snap([...[10, 9, 8, 7, 5, 4, 2, 1, 0].map((n) => fr("lamp", () => bg(-200) + PR.bowl({ n }).svg, `top ${n}`)), fr("lamp", () => bg(1430) + [[540, 480, 330, 10], [300, 1000, 210, 5], [780, 1000, 210, 2], [300, 1560, 170, 9], [780, 1560, 170, 0]].map(([x, y, r, n]) => PR.bowl({ x, y, r, n, view: "side" }).svg).join(""), "side 10 5 2 9 0")], OUT + "/p1-bowl.jpg", { w: 232, cols: 5 });
const wireBg = (v) => `<rect width="1080" height="1920" fill="${M.under}"/><path d="M0 ${TP.VIEWS[v].wallBase ?? TP.VIEWS[v].quilt ?? 1500}H1080V1920H0Z" fill="${M.floor}"/>` + TP.wire(v);
if (on("floor")) await snap([...["DOOR", "UNDER", "FACEDOWN", "BOYF"].map((v) => fr("lamp", () => wireBg(v) + PR.threadFloor(v, { t: 1 }).svg, v)), fr("lamp", () => { const W = PR.twig({ t: 1, nod: 5 }); return wireBg("TWIG") + PR.threadFloor("TWIG", { t: 1, to: W.at.bow }).svg + W.svg; }, "TWIG"), fr("lamp", () => wireBg("WIND") + PR.threadFloor("WIND", { t: 1 }).svg + PR.thread({ pts: [[390, 1150], [660, 1255]], slack: 0.8, w: 9 }), "WIND"), fr("lamp", () => wireBg("UNDER") + PR.threadFloor("UNDER", { t: 1.03, twitch: 1, wave: 0.5 }).svg, "UNDER twitch + tug"), fr("lamp", () => wireBg("UNDER") + PR.threadFloor("UNDER", { t: 1, u: 0.5 }).svg, "UNDER u .5"), fr("lamp", () => wireBg("UNDER") + PR.threadFloor("UNDER", { t: 1, tight: 1 }).svg, "UNDER tight"), fr("lamp", () => wireBg("TWIG") + PR.twig({ t: 1, drag: 0.35 }).svg, "TWIG drag .35")], OUT + "/p1-floor.jpg", { w: 232, cols: 5 });
if (on("yard")) await snap([[0, 0], [0.5, 0], [1, 0], [0.6, 1]].map(([cam, near]) => fr("yard", () => { const Y = yard({ t: 1 + cam, cam, near }), [x, y, k] = Y.at.run(0.8), u = near ? 1 : 0.8, f = Y.at.foot(u), S = PR.sack({ x: x + k * 0.1, y: y + k * 1.5, w: k * 1.15, full: 0.8, t: 1 }); return Y.back + Y.mid + (cam ? PR.spill({ from: S.at.hole, t: 1.1, ground: Math.min(1800, f[1] - 60), w: k * 0.27, drift: [0, -90, 0.5] }) + S.svg : "") + Y.front + Y.light; }, `cam ${cam} near ${near}`)), OUT + "/p1-yard.jpg", { w: 294, cols: 4 });
const strip = async (name, n, mood, f, crop, w, y0 = 1560) => snap(Array.from({ length: n }, (_, i) => fr(mood, () => bg(y0) + f(i / 12, i), `${(i / 12).toFixed(2)} s`, false)), `${OUT}/p1-strip-${name}.jpg`, { w, cols: 6, crop });
if (on("strips")) {
  await strip("twig", 12, "lamp", (s) => PR.twig({ t: s, nod: 14 * Math.sin(s * 11) * Math.exp(-s * 1.6) }).svg, [200, 850, 880, 640], 190, 1190);
  await strip("bowl", 12, "lamp", (s) => PR.bowl({ x: 290, y: 500, r: 230, n: 0, rock: 14 * Math.sin(s * 14) * (1 - s) ** 2 }).svg + PR.bowl({ x: 800, y: 420, r: 230, view: "side", n: 0, rock: 14 * Math.sin(s * 14) * (1 - s) ** 2 }).svg, [0, 200, 1080, 600], 190, 100);
  await strip("fall", 12, "lamp", (s) => { const u = PR.smooth(s / 0.62) ** 1.5, L = PR.lamp({ x: 640, y: 1170, h: 420, tip: 95 * u, on: 1 - PR.smooth((s - 0.55) / 0.2), crack: (s - 0.5) / 0.1, smoke: s > 0.7 ? 1 : 0, t: s }); return PR.glass({ x: 230, y: 1170, h: 330, tip: 85 * u, spill: (s - 0.3) / 0.6, drop: 380, t: s }).svg + L.svg + L.glow; }, [0, 620, 1080, 1000], 190, 1170);
  await strip("spill", 12, "moon", (s) => PR.spill({ from: [540, 500], t: s, ground: 1400, w: 90 }), [0, 420, 1080, 1100], 190, 1300);
  await strip("sack", 12, "moon", (s) => PR.sack({ x: 500, y: 980, w: 620, mode: "fall", u: s / 0.6 }).svg + (s > 0.4 ? PR.roll31({ u: (s - 0.4) / 0.55 }).svg : ""), [0, 350, 1080, 1200], 190, 400);
}

// What are you eating, Grandma?: PROOF BOARD + READY CALLS for her hands, claws, tail and all close-up hands (T1, 26 Dec 2026).
//   node tools/svg2d/lib/folklore/cast/tg-hands-proof.mjs [hand | tail | closeups | strips | strip-S08 ... | all]     -> sheets t1-*.jpg      OUT=<dir>/ for another place
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/cast/tg-hands-proof.mjs
// MOVES = one row per shot, draw(t) = the calls a shot writer copies (t = seconds in the shot; put x.cue times in place of the numbers).
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import * as TL from "../../legend-tg-look.mjs";
import * as TP from "../../legend-tg-plan.mjs";
import * as PR from "../../legend-tg-props.mjs";
import * as TH from "./tg-hands.mjs";
import * as TT from "./tg-tail.mjs";
import * as TC from "./tg-closeups.mjs";
const { ss, l2 } = TH, { clamp, lerp } = TL, V = TP.VIEWS, one = (t, a, d) => [0, 1, 2, 3, 4].map((i) => ss(a + i * d, a + i * d + 0.3, t));
const arm16 = (g) => g.back + `<path d="M770 1010L505 1172" stroke="${TL.E.ink}" stroke-width="88"/><path d="M770 1010L505 1172" stroke="${TL.M.skin}" stroke-width="74"/>` + g.front;
export const MOVES = [
  { id: "S08", view: "NUT", mood: "lamp", dur: 3.2, draw: (t) => TC.nut8({ lay: ss(0, 0.8, t), close: clamp((t - 0.85) / 1.0), away: ss(2.0, 2.5, t), open: clamp((t - 2.4) / 0.5), t }).svg },
  { id: "S09", view: "EDGE", mood: "lamp", dur: 2.4, draw: (t) => TC.edge9({ beckon: 1 - ss(0.4, 0.6, t), small: ss(0.25, 0.92, t) * (1 - ss(1.0, 1.5, t)), laid: t > 0.95 ? 1 : 0, up: clamp((t - 1.35) / 0.8), t }).svg },
  { id: "S10B", view: "UNDER", mood: "lamp", dur: 2.0, draw: (t) => TC.feed({ view: "UNDER", at: [880, 960, 190], u: clamp(t / 0.7), claws: one(t, 0.8, 0.16), t }).svg },
  { id: "S11", view: "BOYF", mood: "lamp", dur: 3.0, draw: (t) => TC.feed({ view: "BOYF", claws: one(t, -1, 0).map(() => 1 - ss(1.6, 2.1, t)), take: clamp((t - 0.7) / 0.7), has: t > 1.4, up: clamp((t - 2.0) / 0.7), t }).svg },
  { id: "S12", view: "BOWL", mood: "lamp", dur: 0.6, draw: (t) => { const b = PR.bowl({ x: 540, y: 1080, r: 400, view: "top", n: 9 }); return b.svg + TC.finger12({ to: b.at(8).slice(0, 2), press: ss(0.1, 0.3, t), t }).svg; } },
  { id: "S13B", view: "ANKLE", mood: "lamp", dur: 1.2, draw: (t) => TC.ankle({ snap: t < 0.6 ? t : 0.6 + 0.4 * clamp((t - 0.6) / 0.133), tip: ss(0.75, 1.1, t) * 0.6, t }).svg },
  { id: "S15", view: "TWO", mood: "lamp", dur: 2.0, draw: (t) => { const n = [425, 1415]; return TC.feed({ view: "TWO", u: clamp(t / 0.8), take: clamp((t - 0.1) / 0.85), has: t > 0.98, nut: { ang: 20, seed: PR.NUTSEED + 8 }, up: clamp((t - 1.1) / 0.7), to: n, t }).svg; } },
  { id: "S16", view: "BEDOUT", mood: "lamp", dur: 1.0, draw: (t) => arm16(TC.wristGrab({ u: clamp(t / 0.5), t })) },
  { id: "S17A", view: "THREAD", mood: "lamp", dur: 2.4, draw: (t) => TC.thread17({ wind: clamp((t - 0.1) / 1.3), bow: clamp((t - 1.5) / 0.6), t }).svg },
  { id: "S17B", view: "ANKLE", mood: "lamp", dur: 1.2, draw: (t) => TC.ankle({ tighten: ss(0.15, 0.55, t), tip: 0.4 + 0.5 * ss(0.4, 1, t), t }).svg },
  { id: "S20", view: "BOWL", mood: "lamp", dur: 1.8, draw: (t) => { const g = t < 0.95 ? t / 0.95 : (t - 0.95) / 0.7, i = t < 0.95 ? 6 : 5, up = g > 0.5, b = PR.bowl({ x: 540, y: 1080, r: 400, view: "top", n: up ? i : i + 1 }), p = b.at(i); return b.svg + TC.bowlHand({ to: p.slice(0, 2), nut: { w: p[2], ang: p[3], seed: PR.NUTSEED + i }, take: up, u: up ? 1 - clamp((g - 0.55) / 0.4) : clamp(g / 0.42), t }).svg; } },
  { id: "S22", view: "LIPS", mood: "lamp", dur: 1.6, draw: (t) => TC.lipsHand({ hold: clamp(t / 0.5), take: clamp((t - 0.9) / 0.5), t }).svg },
  { id: "S24", view: "WIND", mood: "lamp", dur: 3.0, draw: (t) => { const g = ss(1.2, 1.45, t) * (1 - ss(1.7, 1.78, t)); return TC.wind24({ u: t < 1.3 ? t * 1.1 : t < 1.7 ? 1.43 + (t - 1.3) * 0.1 : 1.47 + (t - 1.7) * 1.15, tight: g, loose: ss(1.7, 1.9, t), t }).svg; } },
  { id: "S27A", view: "TABLE", mood: "lamp", dur: 1.4, draw: (t) => TC.tableFingers({ u: clamp(t / 0.4), grab: clamp((t - 0.9) / 0.4), t }).svg },
  { id: "S27B", view: "EDGE", mood: "moon", dur: 1.4, draw: (t) => TC.edge9({ thing: "teeth", small: 1 - ss(0.5, 0.9, t) * 0.9, laid: t > 0.45 ? 1 : 0, up: clamp((t - 0.95) / 0.6), t }).svg },
  { id: "S28A", view: "BOYF", mood: "moon", dur: 3.0, draw: (t) => TC.feed({ view: "BOYF", u: clamp(t / 0.8), open: ss(0.8, 1.2, t), claws: one(t, 1.6, 0.2), t }).svg },
  { id: "S28T", view: "ANKLE", mood: "moon", dur: 1.4, draw: (t) => TC.ankle({ offer: ss(0, 1.1, t), tighten: 0.25 * (1 - ss(0, 1, t)), t }).svg },
  { id: "S35", view: "TALL", mood: "moon", dur: 3.0, tall: true, draw: (t) => { const chew = Math.max(0, Math.sin(t * 9)), cam = 1980 * ss(0.9, 2.6, t), e = TC.eat35({ t, chew, cam }), f = TC.foot({ at: V.TALL.foot, stand: 4.3 }); return `<g transform="translate(0 ${TH.f1(-cam)})">${e.tail}${f.svg}${e.hands}</g>`; } },
  { id: "S36", view: "END", mood: "moon", dur: 1.4, draw: (t) => TC.eat35({ view: "END", flick: Math.max(0, Math.sin((t - 0.2) * 15)) * (t > 0.2 && t < 0.62 ? 1 : 0), lower: ss(0.8, 1.2, t), t }).svg },
  { id: "S37", view: "SHUT", mood: "moon", dur: 1.2, draw: (t) => TC.door37({ u: clamp(t / 0.6), flat: clamp((t - 0.5) / 0.25), t }).svg },
  { id: "S38", view: "LAST", mood: "moon", dur: 1.6, draw: (t) => TC.claw38({ u: clamp(t / 1.2), t }).svg },
];
export const W = 1080, H = 1920, FPS = 30, TIMELINE = []; { let T = 0; for (const m of MOVES) { TIMELINE.push({ id: m.id, at: T, t0: T, t1: T + m.dur, start: T, end: T + m.dur }); T += m.dur; } }
export const DUR = TIMELINE[TIMELINE.length - 1].t1, CUTS = [];
const bg = (mood) => `<rect x="-200" y="-200" width="1500" height="2400" fill="${mood === "moon" ? TL.mix(TL.M.night, TL.E.hole, 0.45) : TL.mix(TL.M.wallD, TL.E.hole, 0.35)}"/>`;
export function frame(m, t, wire = true) { TL.resetIds(); TL.mood(m.mood); return TL.defs() + bg(m.mood) + (wire && m.view && !m.tall ? `<g opacity=".5">${TP.wire(m.view)}</g>` : "") + m.draw(t) + TL.grade() + TL.vignette(); }
export function draw(t) { let i = TIMELINE.findIndex((s) => t < s.t1); if (i < 0) i = TIMELINE.length - 1; return frame(MOVES[i], t - TIMELINE[i].t0, false); }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { snap } = await import("../../../../../storyboards/series/legend/tiger-grandma/tools/snap.mjs"), OUT = process.env.OUT ?? "/mnt/project-files/videos/folklore-legend/tiger-grandma/sheets/";
  const ref = (n, [x, y, w], label) => ({ svg: `<g><svg x="0" y="0" width="1080" height="1080" viewBox="${x} ${y} ${w} ${w}"><image href="data:image/jpeg;base64,${readFileSync(new URL(`../../../../../storyboards/series/legend/tiger-grandma/design/ref/${n}.jpg`, import.meta.url)).toString("base64")}" width="1080" height="1920"/></svg></g>`, label: label ?? "key " + n });
  const cell = (mood, f, [x, y, w], label) => { TL.resetIds(); TL.mood(mood); const s = f(), q = typeof s === "string" ? s : s.svg; return { svg: `<g><svg x="0" y="0" width="1080" height="1080" viewBox="${x} ${y} ${w} ${w}">${TL.defs()}<rect x="-500" y="-500" width="4000" height="6000" fill="${mood === "moon" ? TL.mix(TL.M.night, TL.E.hole, 0.45) : TL.mix(TL.M.wallD, TL.E.hole, 0.35)}"/>${q}</svg></g>`, label }; };
  const M = (id) => MOVES.find((m) => m.id === id), at = (id, t) => ({ svg: frame(M(id), t), label: `${id} ${t.toFixed(2)} s` }), g = (o) => () => TH.gHand({ x: 500, y: 420, w: 230, dir: 90, ...o }), sq = [0, 0, 1080];
  const JOB = {
    hand: () => [[ref("n4", [760, 160, 330]), ref("n6", [600, 780, 400]), cell("moon", () => TC.claw38({}), [560, 900, 700], "claw38"), cell("lamp", () => TC.feed({ claws: 1 }), [200, 450, 850], "cheek, claws 1"),
      cell("lamp", g({ side: "palm", claws: 0 }), sq, "palm, claws 0"), cell("lamp", g({ side: -50, open: 0.85, claws: 0.5 }), sq, "-50, claws .5"), cell("lamp", g({ side: "back", claws: 1, stripes: 1 }), sq, "back, claws 1"), cell("lamp", g({ side: "edge", open: 0.8, claws: 1, x: 700 }), sq, "edge"),
      cell("lamp", g({ side: "palm", open: 0 }), sq, "fist, palm"), cell("lamp", g({ side: -50, claws: 1, pinch: 1, x: 640 }), sq, "pincers"), cell("lamp", g({ side: -130, pinch: 1, claws: 0, x: 640 }), sq, "pinch, no claws"), cell("moon", g({ side: "back", open: 0.35, claws: 0.5, stripes: 1 }), sq, "back, moon")], { w: 295, cols: 4, crop: [0, 0, 1080, 1080] }],
    tail: () => [[ref("n5", [500, 680, 560]), ref("n4", [60, 1560, 640]), cell("lamp", () => TC.ankle({ tip: 0.7 }), [0, 600, 1080], "ankle"), cell("lamp", () => TC.ankle({ tighten: 1, tip: 0.9 }), [0, 700, 900], "tight"), cell("moon", () => TC.eat35({ view: "TALL" }), [0, 560, 1080], "eat"), cell("moon", () => TC.eat35({ view: "END", flick: 0.6 }), [120, 740, 520], "bitten, flick"), cell("moon", () => { const e = TC.eat35({}), f = TC.foot({ at: V.TALL.foot, stand: 4.3 }); return e.tail + f.svg; }, [0, 2720, 1080], "loose loop"), cell("moon", () => TC.ankle({ offer: 1 }), [0, 700, 1080], "offers itself")], { w: 295, cols: 4, crop: [0, 0, 1080, 1080] }],
    closeups: () => [[["S08", 0.5], ["S08", 1.3], ["S08", 3.1], ["S09", 0.1], ["S09", 0.85], ["S09", 1.7], ["S10B", 0.5], ["S10B", 1.9], ["S11", 0.3], ["S11", 1.5], ["S11", 2.3], ["S12", 0.4], ["S13B", 0.5], ["S13B", 0.68], ["S15", 1.0], ["S16", 0.1], ["S16", 0.5], ["S17A", 0.8], ["S17A", 2.3], ["S17B", 1.0], ["S20", 0.4], ["S20", 0.7], ["S22", 0.6], ["S22", 1.5], ["S24", 0.3], ["S24", 2.4], ["S27A", 0.7], ["S27B", 0.6], ["S28A", 1.9], ["S28A", 2.9], ["S28T", 1.3], ["S35", 0.3], ["S35", 1.7], ["S35", 2.9], ["S36", 0.3], ["S37", 0.2], ["S37", 1.1], ["S38", 0.5], ["S38", 1.5]].map(([a, b]) => at(a, b)), { w: 145, cols: 8 }],
  };
  for (const [id, a, d] of [["S08", 0, 3.2], ["S09", 0, 2.4], ["S10B", 0, 1.9], ["S13B", 0, 1.2], ["S17B", 0, 1.2], ["S24", 0, 3.0], ["S28A", 0, 3.0], ["S11", 0, 3.0], ["S37", 0, 1.2], ["S16", 0, 0.9], ["S17A", 0, 2.4]]) JOB["strip-" + id] = () => { const n = Math.min(24, Math.round(d * 12)); return [Array.from({ length: n }, (_, i) => at(id, a + i * (n < 24 ? 1 / 12 : d / n))), { w: 144, cols: 8 }]; };
  const a = process.argv[2] ?? "all"; for (const k of Object.keys(JOB)) if (a === "all" || a === k || (a === "strips" && k.startsWith("strip"))) { const [L, o] = JOB[k](); await snap(L, OUT + `t1-${k}.jpg`, o); console.log(k, L.map((q) => q.label + " " + Math.round(q.svg.length / 1024)).join(" | ")); }
}

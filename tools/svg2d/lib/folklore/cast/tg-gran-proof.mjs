// What are you eating, Grandma?: PROOF BOARD + READY CALLS for HER (G1, 26 Dec 2026).
//   node tools/svg2d/lib/folklore/cast/tg-gran-proof.mjs [faces | frame0 | poses | motion | shadow | all]     -> sheets g1-*.jpg      OUT=<dir>/ for another place
//   node tools/svg2d/headcheck.mjs tools/svg2d/lib/folklore/cast/tg-gran-proof.mjs
// CALLS = one row per shot she is in; draw(t) is what a shot writer copies (t = seconds in the shot; c = x.chew: { open, pulse, on } in place of chew(t); cue times in place of the numbers).
// Order in a picture: room.back, g.back, g.front (or g.svg), the quilt / people, her hands (T1: from g.at.cuffL / cuffR), then room.front and light.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import * as TL from "../../legend-tg-look.mjs";
import * as TP from "../../legend-tg-plan.mjs";
import * as GR from "./tg-gran.mjs";
const { clamp, lerp } = TL, ss = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
// stand-in for x.chew: the jaw opens slowly, shuts hard on the CRUNCH (every P s, first at T0), the cheek bulges after it. still(t) 1 = she stops
export const chew = (t, still = 0, P = .62, T0 = .2) => { const u = (((t - T0) / P) % 1 + 1) % 1, a = 1 - still; return { open: a * (u < .12 ? 1 - u / .12 : ss(.3, .92, u)), pulse: a * (u < .1 ? 0 : Math.exp(-(((u - .3) / .16) ** 2))), on: still < .5 }; };
const J = (c) => ({ jaw: c.open, pulse: c.pulse });
export const CALLS = [
  { id: "S01", view: "BED", mood: "lamp", dur: 1.9, draw: (t) => GR.gran({ view: "BED", pose: "sit", ...J(chew(t)), crumbs: 1, stripes: .25 }) },
  { id: "S02", view: "CHEEK", mood: "lamp", dur: 1.8, draw: (t) => GR.gran({ view: "CHEEK", pose: "near", ...J(chew(t, t > .25 && t < 1.2 ? 1 : 0, .62, .05)), crumbs: 1, lidR: .4 * ss(.5, .7, t), look: [lerp(-.3, .9, ss(.7, 1.05, t)), lerp(0, 1, ss(.7, 1.05, t))], talk: 0 }) },   // the cheek stops, one eye opens and slides down to the girl
  { id: "S03", view: "GLASS", mood: "lamp", dur: 1.7, draw: (t) => GR.gran({ view: "GLASS", pose: "near", ...J(chew(t)), crumbs: 1 }) },
  { id: "S04", view: "POV", mood: "lamp", dur: 1.6, draw: (t) => { const u = ss(0, .95, t); return GR.gran({ view: "POV", pose: "back", turn: u, cheek: 1 - ss(1.0, 1.3, t), smile: ss(1.05, 1.4, t), lid: .15 * ss(.9, 1.2, t), look: [0, .6], lag: GR.lagOf((s) => { const w = GR.wayOf(ss(0, .95, s)); return [w.x * 440, w.y * 440]; }, t, 440) }); } },
  { id: "S05", view: "POV", mood: "lamp", dur: 3.4, draw: (t) => { const c = chew(t, 1 - ss(1.7, 1.8, t)); return GR.gran({ view: "POV", pose: "back", turn: 1, smile: 1 - ss(1.4, 1.8, t), cheek: ss(1.4, 1.8, t), ...J(c), lid: .2, look: [0, 1] }); } },   // smile and teeth stay for the question, then she chews again
  { id: "S06", view: "SHADOW", mood: "lamp", dur: 3.6, draw: (t) => { const [x, y, k] = TP.VIEWS.SHADOW.shadow, c = chew(t), sh = GR.shadow({ x, y, k, jaw: c.open, pulse: c.pulse, ears: [ss(1.2, 1.6, t), ss(1.5, 1.9, t)] }), g = GR.gran({ view: "SHADOW", pose: "lean", ...J(c), lid: .2, look: [.5, 1] }); return { ...g, back: sh + g.back, svg: sh + g.svg }; } },
  { id: "S07", view: "ASK", mood: "lamp", dur: 1.8, draw: (t) => GR.gran({ view: "ASK", pose: "lean", ...J(chew(t)) }) },
  { id: "S16", view: "BEDOUT", mood: "lamp", dur: 1.8, draw: (t) => GR.gran({ view: "BEDOUT", pose: "lean", ...J(chew(t, t > .7 ? 1 : 0)), yaw: 26 * ss(1.0, 1.5, t), pitch: 6 * ss(1.0, 1.5, t), lid: .4 * ss(.8, 1, t), look: [1, .6] }) },   // the cheek stops, late the head turns to the girl
  { id: "S21", view: "FACEDOWN", mood: "lamp", dur: 4, draw: (t) => { const u = ss(0, 1.5, t), c = chew(t, 0, .8); return GR.gran({ view: "FACEDOWN", pose: "down", u, lid: .35 + .65 * ss(1.2, 1.6, t), look: [-.8, .2], cheek: .7, ...J(c), stripes: lerp(.3, .6, ss(1.6, 3.4, t)), lag: GR.lagOf((s) => [18 * Math.sin(s * 2.4) * (1 - ss(1.5, 3, s)), -ss(0, 1.5, s) * -700], t, 700) }); } },
  { id: "S22", view: "LIPS", mood: "lamp", dur: 2.2, draw: (t) => { const c = chew(t, t < 1.5 ? 1 : 0, .62, 1.6); return GR.gran({ view: "LIPS", pose: "down", lips: ss(.3, .8, t) - ss(1.15, 1.4, t), pitch: 5 * ss(.3, .8, t), cheek: .3 + .5 * ss(1.3, 1.6, t), lid: 1 - ss(1.2, 1.6, t), look: [-.8, -.4], ...J(c), stripes: .6 }); } },
  { id: "S24", view: "WIND", mood: "lamp", dur: 3.2, draw: (t) => GR.gran({ view: "WIND", pose: "sit", cut: 1330, ...J(chew(t, t > 1.2 && t < 1.7 ? 1 : 0)), smile: .8 * ss(2.2, 2.7, t), cheek: 1 - .8 * ss(2.2, 2.7, t), lid: .25, look: [0, 1], pitch: 5, stripes: .7 }) },
  { id: "S33", view: "DARK", mood: "moon", dur: 3, draw: (t) => GR.gran({ view: "DARK", pose: "dark", lid: .85, look: [0, 1], smile: 1 - ss(2, 2.4, t), cheek: ss(2, 2.4, t), ...J(chew(t, t < 2.4 ? 1 : 0)), talk: t > .6 && t < 1.8 ? .4 + .4 * Math.sin(t * 17) : 0, stripes: .9 }) },
  { id: "S35", view: "TALL", mood: "moon", dur: 3.4, tall: true, draw: (t) => GR.gran({ view: "TALL", pose: "sit", cut: 1420, open: .16 + .1 * (1 - chew(t).pulse), cheek: .8, ...J(chew(t)), stripes: 1 }) },   // the tail goes between her teeth: mouth at g.at.mouth
  { id: "S36", view: "END", mood: "moon", dur: 2.8, draw: (t) => GR.gran({ view: "END", pose: "sit", cut: 1230, ...J(chew(t, t > .4 ? 1 : 0)), cheek: 1 - .5 * ss(1.6, 2.4, t), pitch: 16 * ss(.8, 1.3, t) - 22 * ss(1.8, 2.3, t), lid: ss(.6, .9, t), look: [0, lerp(1, .6, ss(1.8, 2.2, t))], shawl: 1 - ss(1.5, 2.6, t), earL: lerp(-.8, .6, ss(2.2, 2.7, t)), earR: lerp(-1, .4, ss(2.3, 2.8, t)), stripes: 1 }) },
  { id: "S38", view: "LAST", mood: "moon", dur: 3, draw: (t) => { const u = ss(0, 1, t), v = TP.VIEWS.LAST.gran; return GR.gran({ view: "LAST", pose: "loom", y: v[1] - 260 * (1 - u), shawl: 0, cheek: 0, pitch: lerp(-6, 9, u), lid: 1, look: [lerp(-.6, .1, ss(1.3, 1.7, t)), 1], open: .3 * ss(2.1, 2.9, t), stripes: 1, earL: -.7 * ss(1.9, 2.3, t), earR: -.5 * ss(2, 2.4, t) }); } },
];
export const W = 1080, H = 1920, FPS = 30, TIMELINE = []; { let T = 0; for (const m of CALLS) { TIMELINE.push({ id: m.id, at: T, t0: T, t1: T + m.dur, start: T, end: T + m.dur }); T += m.dur; } }
export const DUR = TIMELINE[TIMELINE.length - 1].t1, CUTS = [];
const bg = (mood) => `<rect x="-200" y="-200" width="1500" height="4400" fill="${mood === "moon" ? TL.mix(TL.M.night, TL.E.hole, .45) : TL.mix(TL.M.wallD, TL.E.hole, .35)}"/>`;
export function frame(m, t, wire = true) { TL.resetIds(); TL.mood(m.mood); return TL.defs() + bg(m.mood) + (wire && !m.tall ? `<g opacity=".5">${TP.wire(m.view)}</g>` : "") + m.draw(t).svg + TL.grade() + TL.vignette(); }
export function draw(t) { let i = TIMELINE.findIndex((s) => t < s.t1); if (i < 0) i = TIMELINE.length - 1; return frame(CALLS[i], t - TIMELINE[i].t0, false); }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const CLIP = "../../../../../storyboards/series/legend/tiger-grandma/", { snap } = await import(CLIP + "tools/snap.mjs"), OUT = process.env.OUT ?? "/mnt/project-files/videos/folklore-legend/tiger-grandma/sheets/";
  const sheet = (box, s) => { const [x, y, w] = box; return `<g><svg x="0" y="0" width="1080" height="1250" viewBox="${x} ${y} ${w} ${w * 1250 / 1080}">${s}</svg></g>`; };
  const ref = (n, box, label) => ({ label, svg: sheet(box, `<image href="data:image/jpeg;base64,${readFileSync(new URL(`${CLIP}design/ref/${n}.jpg`, import.meta.url)).toString("base64")}" width="1080" height="1920"/>`) });
  const face = (label, mood, o) => { TL.resetIds(); TL.mood(mood); return { label, svg: sheet([0, 200, 1080], TL.defs() + bg(mood) + GR.gran({ x: 540, y: 820, k: 760, ...o }).svg) }; };
  const M = (id) => CALLS.find((m) => m.id === id), at = (id, t, wire = true) => ({ svg: frame(M(id), t, wire), label: `${id} ${t.toFixed(2)}` });
  const strip = (id, a, b, fps = 12) => Array.from({ length: Math.round((b - a) * fps) }, (_, i) => at(id, a + i / fps, false));
  const JOB = {
    faces: () => [[ref("n1", [320, 436, 426], "n1"), face("mine, shot 1", "lamp", { pose: "near", crumbs: 1, jaw: .3, pulse: .6 }), ref("n2", [258, 540, 524], "n2"), face("mine, shot 4", "lamp", { pose: "back", smile: 1, cheek: 0 }), ref("n4", [370, 450, 580], "n4"), face("mine, shot 21", "lamp", { pose: "down", lid: 1, stripes: .6, cheek: .75 }), ref("n6", [292, 340, 512], "n6"), face("mine, open 1", "moon", { pose: "loom", y: 640, k: 700, shawl: 0, open: 1, lid: 1, cheek: 0, stripes: 1 })], { w: 290, cols: 4, crop: [0, 0, 1080, 1250] }],
    frame0: () => [[ref("n1", [0, 0, 1080], "n1"), at("S01", 0)].map((q, i) => i ? q : { ...q, svg: q.svg.replace('viewBox="0 0 1080 1250"', 'viewBox="0 0 1080 1920"').replace('height="1250"', 'height="1920"') }), { w: 540, cols: 2 }],
    poses: () => [[["S01", .5], ["S02", 1.1], ["S03", .4], ["S04", 0], ["S04", 1.5], ["S05", 2.8], ["S06", 2.2], ["S07", .4], ["S16", 1.7], ["S21", 3], ["S22", .9], ["S24", 2.9], ["S33", 1], ["S35", .3], ["S36", 1.3], ["S36", 2.7], ["S38", 1.4], ["S38", 2.9]].map((q) => at(...q)), { w: 190, cols: 6 }],
    chew: () => [strip("S01", 0, 1, 12), { w: 190, cols: 6, crop: [200, 420, 640, 560] }], eye: () => [strip("S02", .2, 1.4, 10), { w: 190, cols: 6, crop: [0, 460, 1080, 1000] }],
    turn: () => [strip("S04", 0, 1.5, 12), { w: 190, cols: 6, crop: [0, 80, 1080, 1500] }], down: () => [strip("S21", .3, 1.8, 8), { w: 190, cols: 6, crop: [0, 200, 1080, 1300] }], lips: () => [strip("S22", .2, 2.0, 7), { w: 190, cols: 6, crop: [0, 300, 1080, 1100] }],
    end: () => [strip("S36", .4, 2.8, 7.5), { w: 190, cols: 6, crop: [40, 200, 1000, 1050] }], last: () => [strip("S38", 0, 3, 6), { w: 190, cols: 6 }], shadow: () => [strip("S06", 1, 2.2, 5), { w: 190, cols: 6 }],
  };
  const a = process.argv[2] ?? "all", name = { chew: "motion-chew", eye: "motion-eye", turn: "motion-turn", down: "motion-down", lips: "motion-lips", end: "motion-end", last: "motion-last" };
  for (const j of Object.keys(JOB)) if (a === "all" || a.split(",").includes(j) || (a === "motion" && name[j])) { const [L, o] = JOB[j](); await snap(L, `${OUT}g1-${name[j] ?? j}.jpg`, o); console.log(j, L.map((q) => q.label + " " + Math.round(q.svg.length / 1024)).join(" | ")); }
}

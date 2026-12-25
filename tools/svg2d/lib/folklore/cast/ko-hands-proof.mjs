// Proofs and gate board of H1 (paper, coin, wax, black finger, close-up hands of the coin game).
//   node ko-hands-proof.mjs <top | coin5 | braid | wax | grab | views | strips | all>   -> /mnt/project-files/videos/folklore-legend/kokkuri/sheets/h1-<name>.jpg
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/cast/ko-hands-proof.mjs
// The MOVES here are the shots' own timings (SHOT-SPEC 3, 5, 6A, 11B, 12A, 15, 20, 22, 23, 26): the shot writer may copy the calls.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import * as KL from "../../legend-ko-look.mjs";
import * as KP from "../../legend-ko-plan.mjs";
import * as KC from "../../legend-ko-coin.mjs";
import * as KR from "../../legend-ko-room.mjs";
import * as KH from "./ko-hands.mjs";
import { yuiHead } from "./ko-heads.mjs";
import { ss } from "./ko-finger.mjs";
const { clamp, lerp } = KL, S = KP.SPOT, uv2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const inRoom = (view, o, paper, over, z = "") => { const R = KR.room(view, o); return (z ? `<g transform="${z}">` : "") + R.back + (o.behind ?? "") + R.table + paper + over + R.front + R.light + (z ? "</g>" : ""); };
const yui = (t, expr = "clench") => { const V = KP.VIEWS.COIN.people.yui, h = yuiHead({ x: V[0], y: V[1], k: V[2], expr, look: [-0.35, 1], t }); const M = KL.M; return h.back + `<path d="M170 1330C180 1150 330 1080 430 1060L650 1060C760 1080 900 1150 920 1330Z" fill="${M.card}" stroke="${KL.E.ink}" stroke-width="9"/><path d="M445 1050L540 1230L640 1050Z" fill="${M.gown}"/>` + h.front; };      // a stand-in body: K1 owns the real one
// ways of the coin: [t] -> { uv, path }
const jerk = (t) => t < 0.12 ? 0 : t < 0.2 ? 0.1 * ss(0.12, 0.2, t) : t < 0.3 ? 0.1 : t < 0.72 ? 0.1 + 0.93 * Math.pow(clamp((t - 0.3) / 0.42), 1.7) : 1 + 0.03 * (1 - ss(0.72, 0.8, t));
export const MOVES = [
  { id: "S03", dur: 1.2, mood: "gold", draw: (t) => { const u = jerk(t), q = uv2(S.no, S.yes, u), sh = t > 0.72 ? 5 * Math.exp(-(t - 0.72) * 14) * Math.sin(t * 90) : 0; return inRoom("TOP", { t, candle: 1 }, KC.paper("TOP", { t, scratch: KC.way(S.no, q), crease: ss(0.3, 0.72, t), creaseAt: q }).svg + KC.coin("TOP", q, { ang: 40 * u }).svg, KH.topArms("TOP", { coin: q, lag: uv2(S.no, S.yes, jerk(t - 0.066)), t }).svg, KP.push(1.02, [540, 960], sh, 0)); } },
  { id: "S05", dur: 3.0, mood: "gold", draw: (t) => { const black = clamp(t / 0.3), push = ss(0.36, 0.8, t) * (1 - 0), back = ss(2.5, 2.65, t), z = lerp(KP.PUSH5[0], 1, ss(0.85, 1.3, t)), dip = 4 * ss(0.26, 0.3, t); return inRoom("COIN", { t, candle: 0.95, behind: yui(t) }, KC.paper("COIN", { t }).svg + KC.coin("COIN", S.yes, { dip, wet: ss(0.28, 0.36, t) }).svg, KH.fingers5({ black, push, back, tremble: ss(0.4, 0.7, t) * (1 - back), lean: ss(1.4, 1.8, t) * (1 - back), dip, t }).svg, KP.push(z, KP.PUSH5[1])); } },
  { id: "S06A", dur: 0.9, mood: "gold", draw: (t) => `<rect width="1080" height="1920" fill="${KL.M.furD}"/>` + KH.braidGrab({ out: clamp(t / 0.3), close: ss(0.28, 0.45, t), yank: clamp((t - 0.47) / 0.2), t }).svg },
  { id: "S11B", dur: 0.7, mood: "cold", draw: (t) => { const u = Math.pow(clamp(t / 0.35), 1.6), w = (v) => uv2(S.yes, KC.RAM, v), q = w(u), l = w(Math.pow(clamp((t - 0.066) / 0.35), 1.6)); return inRoom("TOPWIDE", { t, candle: 0.7, flat: 1 }, KC.paper("TOPWIDE", { t, scratch: [KC.way(S.no, S.yes), KC.way(S.yes, q)], claw: ss(0.05, 0.6, t) }).svg + KC.coin("TOPWIDE", q, { ang: 70 * u, wax: 0.35 * ss(0.4, 0.7, t) }).svg, KH.topArms("TOPWIDE", { coin: q, lag: l, pull: ss(0, 0.4, t), t }).svg); } },
  { id: "S12A", dur: 1.4, mood: "cold", draw: (t) => { const a = 0.35 + 0.4 * ss(0, 0.4, t) + 0.25 * ss(0.7, 1.1, t), c = KP.coin("TOPWIDE", KC.RAM); return inRoom("TOPWIDE", { t, candle: 0.6 }, KC.paper("TOPWIDE", { t, claw: 1, scratch: KC.way(S.yes, KC.RAM) }).svg + KC.coin("TOPWIDE", KC.RAM, { ang: 70, wax: a, t }).svg, KH.topArms("TOPWIDE", { coin: KC.RAM, pull: 1, wax: a, hot: true, t, mio: { tremble: 4 }, yui: { tremble: 4 } }).svg + KC.steam(c.x, c.y - 30, 160, 260, t), KP.push(1.9, [c.x - 120, c.y], 220, 0)); } },
  { id: "S20", dur: 1.6, mood: "cold", draw: (t) => { const no2 = uv2(S.gate, S.no, 0.75), f = (v) => v < 0.7 ? uv2(S.gate, no2, ss(0, 0.7, v)) : v < 0.82 ? no2 : (() => { const e = Math.pow(clamp((v - 0.82) / 0.28), 1.5), w = KC.way(no2, S.yes, e, 0.1); return w[w.length - 1]; })(), q = f(t), P = [KC.way(S.gate, no2, ss(0, 0.7, t))]; if (t > 0.82) P.push(KC.way(no2, S.yes, Math.pow(clamp((t - 0.82) / 0.28), 1.5), 0.1)); return inRoom("TOP", { t, candle: 0.35 }, KC.paper("TOP", { t, claw: 1, scratch: P }).svg + KC.coin("TOP", q, { wax: 0.8, cool: 1 }).svg, KH.topArms("TOP", { coin: q, lag: f(Math.max(0, t - 0.066)), wax: 0.5, cool: 1, t }).svg); } },
  { id: "S22", dur: 2.2, mood: "cold", draw: (t) => inRoom("WAX", { t, candle: 0.3 }, "", KH.waxFinger({ slide: ss(0.1, 1.5, t), tremble: ss(1.3, 1.6, t), t }).svg) },
  { id: "S23", dur: 1.0, mood: "cold", draw: (t) => { const V = KP.VIEWS.YUIGRAB.people.yui, h = yuiHead({ x: V[0], y: V[1], k: V[2], expr: "seen", t }); return inRoom("YUIGRAB", { t, candle: 0.3, behind: h.back + `<path d="M130 1420C140 1230 260 1130 360 1090L520 1090C640 1110 760 1130 800 1420Z" fill="${KL.M.card}" stroke="${KL.E.ink}" stroke-width="9"/>` + h.front }, "", KH.handAtUs({ u: clamp((t - 0.15) / 0.65), t }).svg); } },
  { id: "S26", dur: 0.8, mood: "cold", draw: (t) => `<rect width="1080" height="1920" fill="${KL.E.vig}"/>` + KH.armTo({ who: "yui", tip: [800, 640], ang: -62, k: 230, ky: 230, from: [300, 1500], light: [-0.6, 0.6], h0: 0.4 }).svg + KH.sleeveGrip({ at: [498, 1130], r: 82, ang: -62, u: clamp(t / 0.5), side: -1, t }).svg },
];
export const W = 1080, H = 1920, FPS = 30, TIMELINE = []; { let T = 0; for (const m of MOVES) { TIMELINE.push({ id: m.id, at: T, t0: T, t1: T + m.dur, start: T, end: T + m.dur }); T += m.dur; } }
export const DUR = TIMELINE[TIMELINE.length - 1].t1, CUTS = [];
export function frame(m, t) { KL.resetIds(); KL.mood(m.mood); return KL.defs() + m.draw(t) + KL.grade() + KL.vignette(); }
export function draw(t) { let i = TIMELINE.findIndex((s) => t < s.t1); if (i < 0) i = TIMELINE.length - 1; return frame(MOVES[i], t - TIMELINE[i].t0); }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { snap } = await import("../../../../../storyboards/series/legend/kokkuri/tools/snap.mjs"), OUT = process.env.OUT ?? "/mnt/project-files/videos/folklore-legend/kokkuri/sheets/";
  const key = (n) => ({ svg: `<svg viewBox="0 0 1080 1920"><image href="data:image/jpeg;base64,${readFileSync(new URL(`../../../../../storyboards/series/legend/kokkuri/design/ref/${n}.jpg`, import.meta.url)).toString("base64")}" width="1080" height="1920" preserveAspectRatio="xMidYMid slice"/></svg>`, label: "key " + n }), M = (id) => MOVES.find((m) => m.id === id), at = (id, t) => ({ svg: frame(M(id), t), label: `${id} ${t.toFixed(2)} s` });
  const JOB = {
    top: () => [[key("p3"), at("S03", 0), at("S03", 1), at("S20", 0), at("S20", 0.74), at("S20", 1.4)], { w: 290, cols: 6 }],
    coin5: () => [[key("p5"), key("p5b-fix"), at("S05", 0.32), at("S05", 0.8), at("S05", 1.6), at("S05", 2.8)], { w: 380, cols: 3 }],
    braid: () => [[key("p6"), at("S06A", 0.2), at("S06A", 0.42), at("S06A", 0.75)], { w: 290, cols: 4 }],
    wax: () => [[0, 0.5, 1].map((s) => ({ svg: frame({ mood: "cold", draw: () => inRoom("WAX", { t: 1, candle: 0.3 }, "", KH.waxFinger({ slide: s, t: 1 }).svg) }, 0), label: "slide " + s })).concat([at("S12A", 0.3), at("S12A", 1.2), at("S20", 0.74)]), { w: 380, cols: 3 }],
    grab: () => [[key("i5"), at("S23", 0.3), at("S23", 0.55), at("S23", 0.85)], { w: 290, cols: 4 }],
    grip: () => [[at("S26", 0.15), at("S26", 0.3), at("S26", 0.6), at("S11B", 0.3), at("S11B", 0.65), at("S12A", 1.2)], { w: 380, cols: 3 }],
    views: () => [Object.keys(KP.VIEWS).filter((v) => KP.VIEWS[v].paper || KP.VIEWS[v].coinAt).map((v) => { KL.resetIds(); KL.mood("gold"); const V = KP.VIEWS[v]; return { svg: KP.wire(v) + (V.paper ? KC.paper(v).svg : "") + (V.coinAt ? [S.yes] : Object.values(S)).map((s) => KC.coin(v, s).svg).join(""), label: v }; }), { w: 228, cols: 5 }],
  };
  for (const [id, m] of [["S03", 0], ["S05", 0], ["S06A", 0], ["S20", 0], ["S22", 0], ["S23", 0]]) JOB["strip-" + id] = () => { const d = M(id).dur, n = Math.min(24, Math.round(d * 12)); return [Array.from({ length: n }, (_, i) => at(id, i * (n < 24 ? 1 / 12 : d / n))), { w: 144, cols: 8 }]; };
  const a = process.argv[2] ?? "all"; for (const k of Object.keys(JOB)) if (a === "all" || a === k || (a === "strips" && k.startsWith("strip"))) { const [L, o] = JOB[k](); await snap(L, OUT + `h1-${k}.jpg`, o); console.log(k, L.map((q) => q.label + " " + Math.round(q.svg.length / 1024)).join(" | ")); }
}

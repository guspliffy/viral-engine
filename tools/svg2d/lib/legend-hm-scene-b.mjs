// Hide your teeth: THE ROAD, THE MULE, THE VILLAGE = shots 3 4 5 6 7, 15-21, 28-32. Composer SB (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   import { HAS, draw, moodOf, HITS } from "./legend-hm-scene-b.mjs";      the board calls draw(shot, t, x) -> svg body (set, people, Mule, light); board adds grade, vignette, grain, captions.
//   moodOf(shot, x) -> [a, b, u]: the night goes warm and light with HER fire and dark when she breathes in.
//   HITS["4.stamp"] = seconds after the shot's start: the real picture time of a sound (names of sound/hits.json). All of them come from CUE below, the same numbers the pictures use.
//   CUE[shot]   the shot's moments in seconds after its start; the ones that hang on a word are read from timing.json, so a new take moves picture and sound together.
//   FRAMINGS (state object -> svg): low (3 = 28), coin (4), cheek (6 = 29), long (7 = 30), over (19), palm (31B = 2A). One function each, called twice where the film shows the same picture twice.
//   Timing helpers: K(s, [[t, v], ...]) eased keys (numbers or points)   P(s, a, b) eased 0..1   shake(s, a) camera jolt, dies out.
// ===================================================================
import { readFileSync } from "node:fs";
import * as HM from "./legend-hm-look.mjs";
import * as HP from "./legend-hm-plan.mjs";
import * as RD from "./legend-hm-road.mjs";
import * as DY from "./legend-hm-day.mjs";
import * as PP from "./legend-hm-people.mjs";
import * as NP from "./legend-hm-people-near.mjs";
import { brush as pen, curve } from "./folklore/cast/hm-heads.mjs";
import { mule, muleShot, holeNear, hoofNear, flankPass, bridle, breathAt, sobAt } from "./folklore/cast/hm-mule.mjs";
const { M, E, INK, mix, hash, lerp, clamp } = HM, V = HP.VIEWS, { fill, line, oval, poly, brush, blob, cur, form, op } = RD, R1 = (v) => Math.round(v * 10) / 10;

// ---------------------------------------------------------------- time
const TIM = JSON.parse(readFileSync("storyboards/series/legend/headless-mule/timing.json", "utf8")), SH = Object.fromEntries(TIM.shots.map((s) => [s.shot, s]));
const w = (shot, id, i) => TIM.lines[id].words[i][1] - SH[shot].t0, cut = (shot, i) => SH[shot].framings[i][1] - SH[shot].t0;
const P = (s, a, b) => { const u = clamp((s - a) / (b - a)); return u * u * (3 - 2 * u); }, IN = (s, a, b) => clamp((s - a) / (b - a)) ** 2, OUT = (s, a, b) => 1 - (1 - clamp((s - a) / (b - a))) ** 3;
const L2 = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
const K = (s, k) => { if (s <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (s < k[i][0]) return L2(k[i - 1][1], k[i][1], P(s, k[i - 1][0], k[i][0])); return k[k.length - 1][1]; };
const hit = (s, at, d) => (s < at ? 0 : Math.exp(-(s - at) / d)), shake = (s, a) => [a * Math.sin(s * 71) * 0.7 + a * Math.sin(s * 113 + 1) * 0.3, a * Math.sin(s * 83 + 2)];
const life = (s, at, d) => (s < at ? 0 : clamp((s - at) / d));
const G = (inner, z = 1, p = [540, 960], dx = 0, dy = 0) => `<g transform="${HP.push(z, p, dx, dy)}">${inner}</g>`;
const at = (v, who) => { const [x, y, k] = V[v].people[who]; return { x, y, k }; };
const CUE = {
  3: { in: 0, roar: 0.6, hoof: 1.6, cut: cut(3, 1) }, 4: { stamp: 0.2, coin: 0.35, roll: 0.5, rollEnd: 2.2, bend: 0.6, cut: cut(4, 1), trample: w(4, "L05", 11), lift: w(4, "L05", 11) + 0.5 },
  5: { eyes: w(5, "L06", 0), nails: w(5, "L06", 1), teeth: w(5, "L06", 2) }, 6: { ring1: 0.9, ring2: 1.4, ring3: 2.5, hiss: 1.0, sweat: 1.6, spark: 2.4, drop: 3.0, window: 3.5, whip: 3.6, off: 3.75 },
  7: { away: 0.05, sob: 0.3, cry: w(7, "L07", 7), woman: w(7, "L07", 10) }, 15: { dog: 0.5, lamp: w(15, "L15", 5), foot: w(15, "L15", 7) + 0.1 }, 16: { jacket: 0.6, cut: cut(16, 1) }, 17: { a: 0.6, b: 1.5, peak: 1.05 },
  18: { open: 1.3, smile: w(18, "L17", 9) }, 19: { stop: 0.4, turn: 0.7, turned: 1.3, go: 1.65 }, 20: { hand: 0.8, cut: cut(20, 1), cut2: cut(20, 2), held: w(20, "L18", 6) }, 21: { tear: 0.4, dead: 0.6, b1: 1.2, b2: 1.8 },
  28: { drum: 0.45, hoof1: 0.55, hoof2: 0.95, ring1: 1.6, ring2: 2.3, cut: 1.5 }, 29: { tear: 0.8, ring: 1.1, shut: 1.4, sob: 2.0 }, 30: { away: 0.1, bird: 1.7 }, 31: { cut: cut(31, 1), hand: w(31, "L27", 7) - 0.35 }, 32: { stop: 0.9, turn: 1.2, turned: 1.85, hoof: 1.74 } };
export const HITS = {
  "3.hit": 0, "3.inhale": 0, "3.roar": CUE[3].roar, "3.hoof": CUE[3].hoof, "4.stamp": CUE[4].stamp, "4.coin": CUE[4].coin, "4.roll": CUE[4].roll, "4.rollEnd": CUE[4].rollEnd, "4.bend": CUE[4].bend, "4.trample": CUE[4].trample,
  "5.eyes": CUE[5].eyes, "5.nails": CUE[5].nails, "5.teeth": CUE[5].teeth, "6.ring1": CUE[6].ring1, "6.ring2": CUE[6].ring2, "6.ring3": CUE[6].ring3, "6.hiss": CUE[6].hiss, "6.drop": CUE[6].drop, "6.window": CUE[6].window, "6.pushOff": CUE[6].off,
  "7.away": CUE[7].away, "7.sob": CUE[7].sob, "15.dog": CUE[15].dog, "15.lamp": CUE[15].lamp, "16.jacket": CUE[16].jacket, "16.hooves": CUE[16].cut, "17.start": 0, "17.peak": CUE[17].peak, "18.gone": 0.5, "18.smile": CUE[18].smile,
  "19.hoof1": CUE[19].stop, "19.hoof2": CUE[19].turned, "19.all": CUE[19].go, "20.start": 0, "20.hand": CUE[20].hand, "20.held": CUE[20].held, "21.tear": CUE[21].tear, "21.dead": CUE[21].dead, "21.breath1": CUE[21].b1, "21.breath2": CUE[21].b2,
  "28.drum": CUE[28].drum, "28.ring1": CUE[28].ring1, "28.ring2": CUE[28].ring2, "29.tear": CUE[29].tear, "29.ring": CUE[29].ring, "29.shut": CUE[29].shut, "29.sob": CUE[29].sob, "30.away": CUE[30].away, "30.bird": CUE[30].bird, "31.hand": CUE[31].hand, "32.stop": CUE[32].stop, "32.hoof": CUE[32].hoof };
// a sob clock whose hard jerk (.77 of a 1.9 s sob) falls on the moment j
const cryOn = (s, j) => s - j + 0.77 + 1.9 * 10;

// ---------------------------------------------------------------- 3 = 28: she stands over somebody in the road
// q { who, t, breath, seen, fl 0..1 (the hoof beside the face lifted), bend, hole, swing, tip, k, y, hooves, person {..}, dust, near 0..1 (the closer picture), jolt }
function low(q) {
  const girl = q.who === "girl", v = V.LOW, m = muleShot("LOW", { t: q.t, breath: q.breath, seen: q.seen ?? 0, cry: q.cry ?? 0, cryT: q.cryT, fl: q.fl ?? 0, bend: q.bend ?? null, hole: q.hole ?? v.hole, swing: q.swing ?? 0, tip: q.tip ?? 0, bar: q.bar ?? null, spark: q.spark, ...(q.mule ?? {}) }), a = m.light.a;
  const r = RD.road("LOW", { t: q.t, fire: { at: [q.pool ?? 520, 1440], a: 0.5 + 0.5 * a, r: 900 }, bars: 0.7 + 0.3 * a });
  const p = PP.person(q.who, { ...at("LOW", q.who), t: q.t, pose: "lieDown", light: { from: [480, 1000], col: E.flame, a: 0.5 * a }, rim: E.fireRim, rimSide: 1, ...(girl ? { cover: "both", expr: "terror", dust: 1 } : {}), ...q.person });
  // red dust in the air behind her, lit by her own fire: hard brushy banks, so that her black shape stands clear
  const hz = [[540, 900, 760, 520, E.flameD, 0.36], [560, 1010, 620, 330, E.flameR, 0.24], [540, 1120, 520, 170, E.ember, 0.34]].map(([hx, hy, rx, ry, col, al], i) => fill(brush(hx + 14 * Math.sin(q.t * 0.9 + i), hy, rx, ry * (0.9 + 0.1 * a), 21 + i, 0.34, 13), col, al * (0.55 + 0.45 * a))).join("");
  return r.back + r.ground + hz + m.ground + (q.under ?? "") + m.back + (q.first ? m.front : "") + (q.throwT ? `<g transform="${q.throwT}">${p.svg}</g>` : p.svg) + (q.first ? "" : m.front) + (q.over ?? "") + r.front + r.light;
}
function shot3(s, x) {
  const c = CUE[3], land = c.hoof, fl = K(s, [[0, 1], [0.95, 1], [land - 0.12, 0.45], [land, 0]]), z = s >= c.cut, near = z ? 1.95 + 0.07 * (s - c.cut) : 1 + 0.045 * (s / c.cut), br = K(s, [[0, 0], [0.5, -1], [0.62, -1], [0.95, 0.5], [1.7, -0.45], [2.4, -0.75], [3.0, -0.35], [3.5, -0.6]]), j = shake(s, 9 * hit(s, land, 0.09) + 5 * hit(s, c.roar, 0.12));
  const hx = K(s, [[0, 520], [0.9, 525], [1.8, 540], [2.7, 545], [3.4, 560]]), press = Math.max(P(s, land - 0.02, land + 0.12), 0);
  return G(low({ who: "young", t: x.t, breath: br, fl, hole: [hx + (z ? 40 : 0), K(s, [[0, 900], [0.5, 870], [1.1, 900], [2.4, 985], [3.4, 1010]])], bend: [lerp(690, 520, P(s, 1.4, 2.6)), 1420], swing: 9 * Math.sin(s * 3.1) * P(s, 0.6, 1.4), tip: 5 * Math.sin(s * 5), mule: { hooves: { fl: { x: 84 - 66 * fl, y: 1640 - 95 * fl, lift: 0.55 * fl, show: 0.9 * P(fl, 0.1, 0.8) }, fr: { x: 940, y: 1615 }, hl: { x: 310, y: 1215 }, hr: { x: 800, y: 1210 } } }, spark: s > land ? { fl: life(s, land, 0.25) } : undefined,
    person: { expr: "pressed", shut: 0.6 + 0.4 * press, fist: 1, shake: 0.35 }, over: RD.dustPuff({ x: 110, y: 1640, k: 1.7, u: life(s, land, 0.85), seed: 4 }) + RD.dustPuff({ x: 236, y: 1560, k: 1.0, u: life(s, land + 0.05, 0.75), seed: 11 }) }), near, z ? [250, 1500] : [500, 1250], j[0] + (z ? 110 : 0), j[1] + (z ? -210 : 0));
}
function shot28(s, x) {
  const c = CUE[28], z = s >= c.cut, near = z ? 1.95 + 0.06 * (s - c.cut) : 1, u = IN(s, 0, c.drum), g = P(s, 0, c.hoof2), k = lerp(100, 170, g), my = lerp(1300, 1500, g), hk = (h, a, b, x0, y0, x1, y1) => ({ x: K(s, [[a, x0], [b, x1]]), y: K(s, [[a, y0], [b, y1]]), lift: s > a && s < b ? h * Math.sin(Math.PI * (s - a) / (b - a)) : 0, show: 0 });
  const hl = [K(s, [[0, 560], [c.hoof2, 545], [1.7, 540], [3.2, 525]]), K(s, [[0, 900], [c.hoof2, 925], [1.8, 1020], [3.2, 1030]])], j = shake(s, 8 * hit(s, c.drum, 0.08) + 8 * hit(s, c.hoof1, 0.08) + 9 * hit(s, c.hoof2, 0.1)), ring = 15 * Math.sin((s - c.ring1) * Math.PI / 0.7 + Math.PI / 2) * P(s, 0.9, 1.5);
  return G(low({ who: "girl", t: x.t, breath: K(s, [[0, 0.3], [1.0, -0.9], [1.6, -0.45], [2.4, -0.8], [3.2, -0.45]]), hole: hl, bend: [600, 1450], bar: s > 0.9 ? [hl[0] + 34 + 2.6 * ring, hl[1] + 176 + 0.5 * Math.abs(ring)] : null, swing: ring, tip: 6 * Math.sin(s * 4.4),
    mule: { k, y: my, hooves: { fl: hk(1, 0.12, c.hoof1, 300, 1330, 92, 1640), fr: hk(1.1, 0.5, c.hoof2, 790, 1320, 935, 1600), hl: { x: lerp(400, 310, g), y: lerp(1130, 1215, g) }, hr: { x: lerp(700, 800, g), y: lerp(1130, 1210, g) } }, spark: { fl: life(s, c.hoof1, 0.25), fr: life(s, c.hoof2, 0.25) } },
    person: { shake: 0.6, shut: 0, look: z ? [0.3 + 0.35 * Math.sin((s - c.ring1) * Math.PI / 0.7 + Math.PI / 2), -0.8] : [0.2, -0.8], blink: 0 }, first: s < 0.62, throwT: u < 1 ? `translate(${R1(-60 * (1 - u))} ${R1(-150 * (1 - u))}) rotate(${R1(62 * (1 - u))} 880 1560)` : null,
    over: RD.dustPuff({ x: 420, y: 1600, k: 2.6, u: life(s, c.drum, 0.9), seed: 7 }) + RD.dustPuff({ x: 100, y: 1640, k: 1.5, u: life(s, c.hoof1, 0.8), seed: 4 }) + RD.dustPuff({ x: 935, y: 1608, k: 1.3, u: life(s, c.hoof2, 0.8), seed: 5 }) }), near, z ? [290, 1490] : [500, 1250], j[0] + (z ? 170 : 0), j[1] + (z ? -210 : 0));
}

// ---------------------------------------------------------------- 4: the coin
// one old silver coin on its edge or lying. o { x, y (where it touches the ground), r, turn (rad, how far it has rolled), face 0..1 (1 = the flat side to us), lie 0..1, crack 0..1, glint 0..1 }
function coinArt({ x, y, r, turn = 0, face = 0.8, lie = 0, crack = 0, glint = 0 }) {
  const rx = lerp(r * face, r * 1.06, lie), ry = lerp(r, r * 0.42, lie), cy = y - lerp(r, r * 0.36, lie), th = lerp(0, r * 0.16, lie), ex = lerp(r * 0.2 * (1 - face) + 5, 0, lie), sh = fill(oval(x + r * 0.15, y + 3, r * 1.15, r * 0.2), INK, 0.5);
  const T = (a, q) => [x + Math.cos(a + turn) * rx * q, cy + Math.sin(a + turn) * ry * q], wr = Math.max(3.5, r * 0.07);
  if (crack > 0) {   // beaten flat into the dust: two halves with a black bolt between them
    const Z = [[0.12, -1.1], [-0.1, -0.55], [0.14, -0.15], [-0.12, 0.3], [0.08, 0.65], [-0.05, 1.1]], half = (sd) => { const A = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + sd * Math.PI * i / 10, bump = 1 + 0.07 * hash(i * 3 + sd); A.push([Math.cos(a) * rx * 1.22 * bump, Math.sin(a) * ry * 1.18 * bump]); } const B = Z.slice().reverse().map(([a, b]) => [a * rx, b * ry]); return [...A, ...B].map(([a, b]) => { const an = sd * 0.1 * crack, ox = sd * r * 0.12 * crack; return [x + ox + a * Math.cos(an) - b * Math.sin(an) * 0.6, cy + b + a * Math.sin(an) * 0.8]; }); };
    return fill(oval(x, cy + r * 0.1, rx * 1.75, ry * 1.6), mix(M.earthD, INK, 0.45), 0.85) + [-1, 1].map((sd) => { const h = half(sd); return `<path d="${poly(h.map(([a, b]) => [a, b + r * 0.12]))}" fill="${E.silverD}" stroke="${INK}" stroke-width="${R1(wr)}" stroke-linejoin="round"/>` + form(poly(h), E.silver, wr, fill(brush(x + sd * rx * 0.6, cy - ry * 0.3, rx * 0.42, ry * 0.5, 3 + sd), E.silverL, 0.85) + line(`M${R1(x + sd * rx * 0.86)} ${R1(cy + ry * 0.5)}Q${R1(x + sd * rx * 1.06)} ${R1(cy)} ${R1(x + sd * rx * 0.8)} ${R1(cy - ry * 0.62)}`, E.silverD, wr * 0.8), 2); }).join("") + star(x + rx * 0.55, cy - ry * 0.3, r * 0.9 * glint);
  }
  const d = oval(x, cy, rx, ry), rim = fill(oval(x + ex, cy + th, rx + wr * 0.5, ry + wr * 0.5), INK) + fill(oval(x + ex, cy + th, rx - wr * 0.3, ry - wr * 0.3), E.silverD), ring = line(oval(x, cy, rx * 0.78, ry * 0.78), E.silverD, wr * 0.7), cross = line("M" + T(0, 0.52).map(R1).join(" ") + "L" + T(Math.PI, 0.52).map(R1).join(" ") + "M" + T(Math.PI / 2, 0.52).map(R1).join(" ") + "L" + T(-Math.PI / 2, 0.52).map(R1).join(" "), E.silverD, wr * 1.3);
  return sh + rim + form(d, E.silver, wr, fill(brush(x - rx * 0.25, cy - ry * 0.35, rx * 0.7, ry * 0.36, 2), E.silverL, 0.95)) + ring + cross + star(x + rx * 0.4, cy - ry * 0.55, r * 1.5 * glint);
}
const starD = (x, y, r) => { const p = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? 0.13 * r : i % 4 ? 0.7 * r : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } return poly(p); };
const star = (x, y, r) => (r < 2 ? "" : fill(starD(x, y, r * 1.25), E.emberL, 0.85) + fill(starD(x, y, r), E.star));
// his side at the left edge: the rust red jacket in the dust, the pocket gapes where the coin came out
function flank(t, gape, lift) {
  const b = -4 * Math.sin(t * 2.2) - 14 * lift, body = [[-160, 1130 + b], [30, 1120 + b], [170, 1185 + b], [262, 1320 + b * 0.6], [296, 1480], [270, 1650], [180, 1730], [-160, 1760]], pk = [[40, 1330 + b], [214, 1370 + b * 0.6], [204, 1395 + b * 0.5 + 16 * gape], [32, 1356 + b + 10 * gape]];
  const seam = line(`M-140 ${1210 + b}Q60 ${1190 + b} 190 ${1330 + b}T236 1640`, M.jackS, 6, 0.9), folds = [[-60, 1260, 120, 1240, 190, 1400], [-90, 1420, 40, 1470, 120, 1600], [-120, 1560, 0, 1600, 60, 1700]].map((f) => line(`M${f[0]} ${f[1] + b}Q${f[2]} ${f[3] + b} ${f[4]} ${f[5]}`, mix(M.jackS, INK, 0.25), 7, 0.8)).join("");
  const bag = blob([[30, 1350 + b], [120, 1366 + b], [214, 1390 + b], [226, 1470], [205, 1560], [110, 1580], [30, 1548]]), inner = fill(blob([[-160, 1480], [40, 1420], [140, 1560], [290, 1560], [260, 1760], [-160, 1790]]), M.jackS, 0.95) + fill(brush(60, 1170 + b, 190, 36, 5), M.jackL, 0.8) + seam + folds + fill(bag, mix(M.jack, M.jackL, 0.25)) + line(bag, mix(M.jackS, INK, 0.5), 7) + line(`M48 ${1400 + b}L196 ${1428 + b}`, M.jackL, 4, 0.8) + fill(poly(pk), INK) + line(poly(pk), mix(M.jackL, M.jack, 0.4), 6);
  return fill(oval(120, 1745, 260, 34), INK, 0.45) + form(blob(body), M.jack, 9, inner, 3);
}
function shot4(s, x) {
  const c = CUE[4], t = x.t, B = s >= c.cut, u = K(s, [[c.coin, 0], [c.roll, 0.1], [c.rollEnd, 1]]), pop = clamp((s - c.coin) / 0.22), hop = s < c.coin + 0.22 ? 150 * Math.sin(Math.PI * pop) : 26 * Math.abs(Math.sin((s - c.coin - 0.22) * 11)) * hit(s, c.coin + 0.22, 0.16);
  const cx = lerp(150, 770, clamp(u + 0.12 * pop)), cy = lerp(1385, 1530, Math.sin(Math.min(1, u * 1.25 + 0.15 * pop) * Math.PI / 2)), wob = P(s, c.rollEnd - 0.25, c.rollEnd + 0.12), flat = s > c.trample, R = 82;
  const gl = 0.45 + 0.55 * Math.max(0, Math.sin(s * 9)) + 0.5 * P(s, 1.6, 2.0), coin = s < c.coin ? "" : coinArt({ x: cx, y: cy - hop, r: R, turn: (cx - 150) / R, face: 0.62 + 0.3 * Math.sin(s * 6.5), lie: wob * (1 - 0.12 * Math.sin(s * 30) * hit(s, c.rollEnd, 0.2)), crack: flat ? 1 : 0, glint: flat ? 0.9 * P(s, c.lift + 0.1, c.lift + 0.25) : gl });
  // the fire goes first, the neck .2 s later, like a head that turns
  const look = [cx, cy - 60], lag = clamp((K(s - 0.2, [[c.coin, 0], [c.roll, 0.1], [c.rollEnd, 1]]))), hx = lerp(500, 660, lag), hy = K(s, [[0, 520], [0.7, 560], [2.2, 700], [2.6, 690], [3.0, 560], [3.8, 540]]), see = K(s, [[1.5, 0], [2.1, 1], [c.trample, 1], [c.trample + 0.3, 0.15]]), br = K(s, [[0, 0.4], [0.35, 0.2], [0.55, -0.7], [1.0, 0.4], [1.6, -0.6], [2.1, 1], [3.1, -0.4], [3.8, 0.4]]);
  const n = holeNear({ x: hx, y: hy, k: 300, aim: [lerp(-0.1, 0.32, lag), 1], from: [470, -260], t, breath: br, seen: 0.75 * see, bend: s < c.bend ? [430, 1400] : L2([430, 1400], look, P(s, c.bend, c.bend + 0.18)), swing: 14 * Math.sin(s * 4) * hit(s, 0.6, 1.2) - 10 * lag, tip: 6 * Math.sin(s * 5) }), a = n.light.a;
  const r = RD.road("COIN", { t, fire: { at: [lerp(540, 700, lag), 1290], a: 0.3 + 0.7 * a }, bars: 0.5 + 0.5 * a });
  const lL = K(s, [[0, 0.9], [c.stamp, 0]]), lR = s < c.trample - 0.13 ? K(s, [[0, 5], [1.9, 5], [2.35, 1.05]]) : s < c.lift ? 1.05 * (1 - IN(s, c.trample - 0.13, c.trample)) : K(s, [[c.lift, 0], [c.lift + 0.45, 1.1], [c.lift + 1, 1.3]]), hl = hoofNear({ x: 360, y: 1225, k: 300, lift: s < c.stamp ? 0.9 * (1 - IN(s, 0, c.stamp)) : 0, t, spark: life(s, c.stamp, 0.25), side: -1 }); void lL;
  const hr = lR > 4.5 ? { svg: "", ground: "" } : hoofNear({ x: lerp(790, 860, P(s, c.lift, c.lift + 0.5)), y: 1545, k: 400, lift: lR, sole: 0.55 * clamp(lR), t, spark: life(s, c.trample, 0.25), side: 1, seed: 5 });
  const J = shake(s, 13 * hit(s, c.stamp, 0.08) + 20 * hit(s, c.trample, 0.1)), z = B ? 1.42 + 0.05 * (s - c.cut) : 1 + 0.03 * s;
  return G(r.back + r.ground + hl.ground + n.svg + hl.svg + RD.dustPuff({ x: 360, y: 1235, k: 2, u: life(s, c.stamp, 0.8), seed: 2 }) + flank(t, P(s, c.coin - 0.05, c.coin + 0.1), hit(s, c.stamp, 0.12)) + NP.fistNear({ close: 1, x: 268, y: 1668, k: 205, t }).svg + hr.ground + coin + hr.svg + RD.dustPuff({ x: 790, y: 1560, k: 2.7, u: life(s, c.trample, 0.9), seed: 9 }) + r.front + r.light, z, B ? [820, 1560] : [540, 1300], J[0] + (B ? -140 : 0), J[1] + (B ? -250 : 0));
}

// ---------------------------------------------------------------- 5: eyes, fist, lips
function shot5(s, x) {
  const c = CUE[5], f = x.framing ?? "A", q5 = s - (x.f0 - x.t0), a = f === "A" ? c.eyes + 0.12 : f === "B" ? c.nails + 0.02 : c.teeth + 0.02, u = OUT(s, a, a + 0.15), t = x.t, q = s - (x.f0 - x.t0), j = shake(s, 5 * hit(s, a + 0.12, 0.07)), fa = 0.72 + 0.22 * Math.sin(t * 7) * Math.sin(t * 3.1);
  const view = { A: "EYES", B: "FIST", C: "LIPS" }[f], r = RD.road(view, { t, fire: { at: { A: [540, 1500], B: [640, 900], C: [560, 1420] }[f], a: fa } }), lt = { light: 1, rim: E.fireRim, rimSide: 1, dust: 0.8 };
  const p = f === "A" ? NP.eyesNear({ shut: u, t, look: [0.5, -0.5], ...lt }) : f === "B" ? NP.fistNear({ close: u, t }) : NP.lipsNear({ press: clamp((q5 - 0.1) / 0.3), t, ...lt });
  return f === "B" ? r.back + r.ground + G(p.svg, 1.38 + 0.06 * q, [600, 1010], j[0] + 40, j[1]) + r.front + r.light : G(r.back + r.ground + p.svg + r.front + r.light, 1.02 + 0.05 * q, [540, 960], j[0], j[1]);
}

// ---------------------------------------------------------------- 6 = 29: the bridle at a cheek
// q { who, t, off [dx, dy] (the neck from its place), turn (deg, the bar), breath, seen, cry, cryT, bend, swing, tip, person, window, over, z }
function cheek(q) {
  const v = V.CHEEK, o = q.off ?? [0, 0], n = q.away ? null : muleShot("CHEEK", { x: v.hole[0] + o[0], y: v.hole[1] - 110 + o[1], bar: [v.bar[0] + o[0] + (q.lag?.[0] ?? 0), v.bar[1] + o[1] + (q.lag?.[1] ?? 0)], bridle: false, aim: q.aim ?? [0, 1], t: q.t, breath: q.breath, seen: q.seen ?? 0, cry: q.cry ?? 0, cryT: q.cryT, bend: q.bend ?? null, swing: q.swing ?? 0, tip: q.tip ?? 0 }), a = q.fire ?? n?.light.a ?? 0, bk = [v.bar[0] + o[0] + (q.lag?.[0] ?? 0), v.bar[1] + o[1] + (q.lag?.[1] ?? 0)];
  // the straps hang short here: his eyes stay free
  const iron = n ? bridle({ x: bk[0], y: bk[1], k: 470, ang: (q.turn ?? 0) + (q.tip ?? 0) * 0.4, swing: q.swing ?? 0, straps: 0.36, light: clamp(a), t: q.t }).svg : "";
  const r = RD.road("CHEEK", { t: q.t, fire: { at: [600 + o[0], 1500], a }, window: q.window ?? 0 }), p = NP.cheekNear({ who: q.who, t: q.t, light: 1, rim: a > 0.15 ? E.fireRim : null, rimSide: 1, ...q.person });
  // the dust her cheek lies in: a soft bank over the lower edge
  const dy = p.at.dust[1], bank = cur([[-140, dy + 26], [60, dy + 4], [240, dy - 8], [430, dy + 6], [600, dy - 4], [820, dy + 14], [1220, dy + 4]], 1) + "V2070H-140Z", e = mix(M.earth, M.earthL, 0.25 + 0.4 * a);
  return r.back + r.ground + p.svg + fill(bank, mix(e, M.earthD, 0.15)) + fill(brush(560, dy + 60, 420, 34, 4, 0.5), mix(M.earthL, E.ember, 0.5 * a), 0.75 * (0.3 + a)) + fill(brush(260, dy + 150, 380, 30, 8, 0.5), M.earthD, 0.4) + fill(brush(840, dy + 210, 300, 26, 12, 0.5), M.earthD, 0.4) + [[90, 90, 20], [905, 60, 15], [760, 170, 24], [330, 215, 17]].map(([a1, b1, c1], i) => RD.pebble(a1, dy + b1, c1, i, a, 1)).join("") + (q.dust ? RD.dropSpot({ x: 304, y: dy + 22, k: 2.2, u: q.dust }) : "") + (n?.svg ?? "") + iron + (q.window > 0.02 ? star(r.at.window[0], r.at.window[1], 120 * q.window) : "") + (q.over ?? "") + r.front + r.light;
}
function shot6(s, x) {
  const c = CUE[6], t = x.t, dn = OUT(s, 0, 0.85), sw = 16 * Math.sin((s - c.ring1) * Math.PI / 0.5) * hit(Math.max(s, c.ring1), c.ring1, 0.9), seeDrop = P(s, c.spark + 0.03, c.ring3 + 0.12), wh = P(s, c.whip, c.whip + 0.16), up = IN(s, c.off, c.off + 0.28);
  const off = L2([-20 + 30 * seeDrop, -760 * (1 - dn) - 70 + 20 * Math.sin(s * 1.7) + 40 * seeDrop], [300, -140], wh), o2 = [off[0] + 700 * up, off[1] - 900 * up], fl = life(s, c.sweat, c.drop - c.sweat + 0.0), sweat = { u: s < c.sweat ? 0 : s < 2.72 ? 0.8 * P(s, c.sweat, 2.62) : 0.8 + 0.2 * IN(s, 2.72, c.drop), spark: P(s, c.spark - 0.05, c.spark + 0.1) }; void fl;
  const gone = s > c.off + 0.3, J = shake(s, 3 * hit(s, c.window, 0.1) + 14 * hit(s, c.off, 0.12) + 12 * hit(s, 4.0, 0.1)), hoofs = [[c.off + 0.02, 0.42, 1040, 330, 3], [c.off + 0.12, 0.44, 960, 360, 6]].map(([a, d, y, k, sd]) => { const u = (s - a) / d; return u <= 0 || u >= 1 ? "" : hoofNear({ x: lerp(-380, 1500, u), y: y - 260 * Math.sin(Math.PI * u), k, lift: 0.2, sole: 0.75, lean: 0.25, t, side: 1, seed: sd }).svg; }).join("");
  return G(cheek({ who: "young", t, off: o2, lag: [-sw * 1.2, 0], turn: K(s, [[0, -8], [0.9, 3], [1.5, -2], [c.spark + 0.05, -2], [c.ring3 + 0.1, 17], [c.drop, 13], [c.window, 6], [c.whip + 0.1, -16]]), breath: K(s, [[0, -0.3], [0.9, -0.75], [1.6, -0.5], [2.35, -1], [2.65, -0.6], [3.4, -0.8], [3.7, 1]]), seen: Math.max(0.12 * seeDrop * (1 - P(s, c.drop, c.drop + 0.2)), wh), bend: s > c.whip - 0.12 ? [955, 640] : s > c.spark ? L2([600, 1300], [560, 1250], seeDrop) : null, aim: wh ? L2([0, 1], [0.95, 0.35], wh) : [0, 1], swing: sw, tip: 7 * Math.sin(s * 6.1) * (1 - wh), away: gone, fire: gone ? 0.5 * (1 - P(s, c.off + 0.3, 4.4)) : undefined,
    window: K(s, [[c.window - 0.05, 0], [c.window + 0.03, 1], [c.window + 0.4, 0.5], [4.4, 0]]), person: { shut: 1, sweat, singe: K(s, [[c.hiss, 0], [c.hiss + 0.7, 0.75], [3.6, 1]]), shake: 0.4 }, dust: life(s, c.drop, 1.6), over: hoofs + RD.dustPuff({ x: 180, y: 1660, k: 3, u: life(s, c.off + 0.05, 0.9), seed: 3 }) }), 1.2 + 0.04 * s / 4.4, [620, 1010], J[0], J[1]);
}
function shot29(s, x) {
  const c = CUE[29], t = x.t, tr = P(s, c.tear - 0.55, c.tear), lit = P(s, c.tear, c.tear + 0.12) * (1 - P(s, c.shut, c.shut + 0.08)), sn = P(s, c.ring - 0.02, c.ring + 0.16) * (1 - P(s, c.shut + 0.25, c.shut + 0.9)), cr = P(s, c.shut + 0.35, c.sob), cT = cryOn(s, c.sob), jk = cr * sobAt(cT), J = shake(s, 3 * jk);
  return G(cheek({ who: "girl", t, off: [-30 + 40 * sn, -70 + 40 * sn - 50 * cr + 46 * jk], lag: [-22 * Math.sin((s - c.ring) * 5.2) * hit(Math.max(s, c.ring), c.ring, 0.7), 14 * jk], turn: K(s, [[0, -3], [c.ring - 0.02, -4], [c.ring + 0.14, 19], [c.shut + 0.2, 15], [c.sob, -3]]) + 5 * jk, breath: K(s, [[0, -0.5], [0.8, -0.85], [1.15, -0.9], [1.45, -0.72], [2, -0.35], [2.8, -0.55], [3.6, -0.3]]), seen: 0.05 * sn, cry: cr, cryT: cT, bend: sn > 0.02 ? L2([600, 1300], [520, 1180], sn) : null, swing: 13 * Math.sin((s - c.ring) * 5.2) * hit(Math.max(s, c.ring), c.ring, 0.8) + 8 * jk, tip: 5 * Math.sin(s * 5),
    person: { shut: OUT(s, c.shut - 0.08, c.shut + 0.04), tear: Math.max(0.35 * tr, P(s, c.shut, c.shut + 0.8)), tearSpark: lit, look: L2([0.3, -0.7], [0.5, -0.9], sn), shake: 0.5 } }), 1.2 + 0.04 * s / 3.6, [620, 1010], J[0], J[1]);
}

// ---------------------------------------------------------------- 7 = 30: the road after her
// q { who, t, m: {k, x, y, ...state}, lift, person, fog }
function long(q) {
  const m = muleShot("LONG", { t: q.t, ...q.m }), a = m.light.a, jk = sobAt(q.m.cryT) * clamp(q.m.cry * 1.4), gut = (1 - 0.5 * jk) * (1 - 0.07 * (0.5 + 0.5 * Math.sin(q.t * 11)) * (0.5 + 0.5 * Math.sin(q.t * 6.3 + 1))), r = RD.road("LONG", { t: q.t, fire: { at: [q.m.x, q.m.y + 8], a: (0.35 + 0.65 * a) * gut, r: 7.5 * q.m.k * (1 - 0.2 * jk) } }), p = PP.person(q.who, { ...at("LONG", q.who), t: q.t, pose: "liftHead", lift: q.lift, rim: mix(E.moonRim, E.fireRim, 0.35), rimSide: 1, dust: 0.8, shake: q.shake ?? 0.2, ...q.person });
  return r.back + r.ground + m.svg + (q.mid ?? "") + p.svg + r.front + r.light;
}
function shot7(s, x) {
  const c = CUE[7], u = OUT(s, 0, 1.25), k = lerp(66, 41, u), cT = s < c.cry + 0.9 ? cryOn(s, c.cry + 0.12) : cryOn(s, c.woman + 0.1), jk = sobAt(cT) * P(s, 0.9, 1.6);
  return G(long({ who: "young", t: x.t, lift: K(s, [[0, 0.05], [0.55, 0.08], [1.55, 0.95], [2.4, 0.88], [3.1, 1]]), shake: 0.25, m: { x: lerp(690, 640, u), y: lerp(905, 762, u) + 2.5 * jk, k, cry: 0.35 + 0.65 * P(s, 0.7, 1.7), cryT: cT, gait: s < 1.25 ? "walk" : "stand", phase: 1.9 * u, neck: K(s, [[0, -0.2], [1.3, -0.5], [2.2, -1]]) }, mid: RD.dustPuff({ x: 690, y: 930, k: 1.1, u: life(s, 0, 1), seed: 3 }) + RD.dustPuff({ x: 660, y: 830, k: 0.7, u: life(s, 0.4, 1), seed: 5 }) }), 1 + 0.06 * s / 3.8, [640, 780]);
}
function shot30(s, x) {
  const u = s / 2.6, k = lerp(62, 41, Math.pow(u, 0.8)), cT = cryOn(s, 1.45);
  return G(long({ who: "girl", t: x.t, lift: K(s, [[0, 0.04], [0.9, 0.08], [1.9, 0.9], [2.6, 1]]), shake: 0.25, m: { x: lerp(676, 645, u), y: lerp(880, 785, Math.pow(u, 0.8)), k, cry: 0.9, cryT: cT, gait: "walk", phase: 0.62 * s + 0.1, neck: -0.85 } }), 1 + 0.06 * u, [645, 790]);
}

// ---------------------------------------------------------------- 15: nobody dares to breathe
function shot15(s) {
  const c = CUE[15], r = DY.day("VILLAGE", { t: SH[15].t0 + s, lamps: 1 - P(s, c.lamp, c.lamp + 0.22), smoke: life(s, c.lamp + 0.1, 1.2), foot: 1 - P(s, c.foot, c.foot + 0.3), dog: P(s, c.dog + 0.2, c.dog + 1.1) });
  return G(r.back + r.ground + r.front + r.light, 1.1, [540, 1100], lerp(75, -75, s / x15), 0);
}
const x15 = SH[15].t1 - SH[15].t0;

// ---------------------------------------------------------------- 16: he stays
// HIS JACKET, one drawing for the whole way: m 0 = it hangs (collar on top, 2.1 k long, x, y = the middle of its hem), 1 = it lies on the road, a soft low heap, the collar up, one sleeve stretched out on the dust. flip = the sleeve to the left. Every point has a place in both, so nothing pops.
function jacketArt(x, y, k, m, flip = false, sq = 0) {
  const g = flip ? -1 : 1, T = (hp, hg) => hp.map((p, i) => [x + g * lerp(hg[i][0], p[0], m) * (1 + 0.08 * sq) * k, y + lerp(hg[i][1], p[1], m) * (1 - 0.2 * sq) * k]), lw = Math.max(4, 0.032 * k), f = mix(M.jack, M.jackL, 0.4), fl = mix(M.jack, M.jackL, 0.8), dk = mix(M.jackS, INK, 0.55), S = (hp, hg, w, col, a) => pen(T(hp, hg), hp.map((_, i) => (i === 0 || i === hp.length - 1 ? 0.1 : 1) * w * k), col, a), X = (p) => p.map(([a, b]) => [-a, b]);
  const poly2 = (hp, hg, cor) => curve(T(hp, hg), cor);
  // a flat empty sleeve: soft edges, a fold at the elbow, its open end
  const gS = [[0.5, -1.86], [0.7, -1.4], [0.8, -0.85], [0.82, -0.25]], sleeve = (hp, hg, sd) => { const p = T(hp, hg), n = 9, W = [0.17, 0.185, 0.175, 0.19, 0.165, 0.15, 0.165, 0.14, 0.15], C = [], A = [], B = []; for (let i = 0; i < n; i++) { const z = i / (n - 1) * 3, a = Math.min(2, Math.floor(z)), u = z - a, q = (d) => p[clamp(a + d, 0, 3)], h = [0, 1].map((e) => 0.5 * (2 * q(0)[e] + (q(1)[e] - q(-1)[e]) * u + (2 * q(-1)[e] - 5 * q(0)[e] + 4 * q(1)[e] - q(2)[e]) * u * u + (3 * q(0)[e] - q(-1)[e] - 3 * q(1)[e] + q(2)[e]) * u ** 3)); C.push(h); }
    const nn = C.map((c, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l * lerp(1, 0.78, m)]; }), at2 = (i, v) => [C[i][0] + nn[i][0] * v * W[i] * k, C[i][1] + nn[i][1] * v * W[i] * k], up = nn[4][1] > 0 ? -1 : 1; for (let i = 0; i < n; i++) { A.push(at2(i, 1)); B.push(at2(i, -1)); }
    const e = [C[8][0] - C[7][0], C[8][1] - C[7][1]], el = Math.hypot(e[0], e[1]) || 1, ex = (p1, d) => [p1[0] + e[0] / el * d * k, p1[1] + e[1] / el * d * k], d = curve([...A, ex(C[8], 0.05), ...B.reverse()], [0, 8, 10, 18]), b2 = (i, v) => at2(i, v * up);
    return form(d, f, lw, fill(blob([...C.map((_, i) => b2(i, -0.1 - 0.25 * (i % 2))), ...C.map((_, i) => b2(8 - i, -1.4))]), M.jackS, 0.92) + pen([1, 2, 3, 4, 5].map((i) => b2(i, 0.58)), [0.01, 0.04, 0.05, 0.035, 0.01].map((v) => v * k), M.jackL) + pen([at2(7, 1), at2(7, 0.1), at2(7, -1)], [0.016, 0.02, 0.016].map((v) => v * k), dk) + fill(blob([ex(at2(8, 0.75), -0.02), ex(at2(8, 0), 0.03), ex(at2(8, -0.75), -0.02), ex(at2(8, 0), -0.035)]), dk), sd) + [[2, 1, 0.1], [4, 1, -0.25], [4, -1, 0], [5, -1, 0.2]].map(([i, v, v2]) => pen([at2(i, v), [(at2(i, v)[0] + at2(i + 1, v2)[0]) / 2 + 0.02 * k, (at2(i, v)[1] + at2(i + 1, v2)[1]) / 2], at2(i + 1, v2)], [0.028, 0.02, 0.004].map((q) => q * k), dk, 0.9)).join(""); };
  const Gb = [[-0.62, 0], [-0.67, -0.5], [-0.66, -1.1], [-0.63, -1.7], [-0.42, -1.98], [-0.15, -2.05], [0.15, -2.05], [0.42, -1.98], [0.63, -1.7], [0.66, -1.1], [0.67, -0.5], [0.62, 0], [0.34, 0.05], [0, 0], [-0.34, 0.05], [-0.56, 0.03]], bd = blob(T([[-0.66, 0.1], [-0.76, -0.08], [-0.64, -0.3], [-0.4, -0.4], [-0.12, -0.42], [0.16, -0.52], [0.4, -0.4], [0.6, -0.42], [0.88, -0.28], [1.06, -0.1], [1.3, 0.06], [1.12, 0.17], [0.74, 0.12], [0.4, 0.24], [-0.04, 0.17], [-0.38, 0.22]], Gb), 0.95);
  const ground = fill(brush(x + g * 0.05 * k * m, y + 0.13 * k, (0.7 + 0.75 * m) * k, 0.22 * k, 4, 0.2, 5), INK, 0.42 * m);
  const inner = fill(blob(T([[-0.9, 0.04], [-0.5, -0.06], [-0.1, 0.02], [0.3, -0.06], [0.62, -0.02], [0.9, -0.1], [1.4, 0.02], [1.2, 0.4], [-0.9, 0.4]], [[-0.7, -0.4], [-0.4, -0.7], [-0.2, -0.5], [0.1, -0.8], [0.3, -0.9], [0.5, -1.2], [0.8, -1.7], [0.8, 0.2], [-0.7, 0.2]])), M.jackS, 0.92)
    // the open front: its dark lining from the collar down to the hem
    + fill(blob(T([[-0.4, -0.4], [-0.16, -0.36], [0.2, -0.24], [0.62, -0.2], [1.02, -0.02], [1.3, 0.14], [0.9, 0.12], [0.5, -0.02], [0.08, -0.06], [-0.3, -0.12]], [[-0.24, -2.1], [0.24, -2.1], [0.18, -1.5], [0.14, -0.9], [0.13, -0.4], [0.12, 0.1], [-0.12, 0.1], [-0.13, -0.4], [-0.14, -0.9], [-0.18, -1.5]])), dk)
    + S([[0.0, -0.38], [0.18, -0.44], [0.38, -0.33]], [[-0.55, -1.6], [-0.56, -1.2], [-0.54, -0.8]], 0.07, M.jackL, 0.95) + S([[0.52, -0.34], [0.68, -0.32], [0.86, -0.2]], [[0.5, -1.7], [0.54, -1.2], [0.52, -0.8]], 0.055, M.jackL, 0.95);
  const folds = S([[0.4, -0.38], [0.42, -0.28], [0.52, -0.21]], [[0.4, -1.8], [0.3, -1.4], [0.36, -1.0]], 0.026, dk) + S([[0.86, -0.26], [0.84, -0.16], [0.92, -0.08]], [[0.5, -1.5], [0.42, -1.0], [0.5, -0.4]], 0.022, dk) + S([[0.52, 0.17], [0.6, 0.08], [0.56, 0.0]], [[-0.5, -0.3], [-0.45, -0.6], [-0.5, -0.9]], 0.024, dk) + S([[-0.2, 0.18], [-0.06, 0.08], [-0.1, -0.02]], [[-0.4, -0.3], [-0.35, -0.6], [-0.4, -0.9]], 0.024, dk)
    + S([[-0.2, -0.1], [0.1, -0.05], [0.5, 0.0], [0.9, 0.13], [1.12, 0.16]], [[-0.18, -1.9], [-0.16, -1.4], [-0.14, -0.9], [-0.13, -0.4], [-0.12, 0]], 0.04, fl) + S([[-0.1, -0.35], [0.2, -0.25], [0.62, -0.21], [1.0, -0.03], [1.26, 0.09]], [[0.18, -1.9], [0.16, -1.4], [0.14, -0.9], [0.13, -0.4], [0.12, 0]], 0.036, fl);
  // the collar stands up round the dark neck: the band behind, a wide flap with its point on each side
  const cIn = blob(T([[-0.74, -0.34], [-0.7, -0.58], [-0.46, -0.68], [-0.2, -0.56], [-0.12, -0.34], [-0.42, -0.18]], [[-0.24, -2.02], [-0.22, -2.12], [0, -2.18], [0.22, -2.12], [0.24, -2.02], [0, -1.98]])), cBack = poly2([[-0.76, -0.5], [-0.62, -0.72], [-0.42, -0.77], [-0.22, -0.68], [-0.14, -0.48], [-0.26, -0.5], [-0.44, -0.58], [-0.64, -0.46]], [[-0.24, -2.04], [-0.2, -2.2], [0, -2.26], [0.2, -2.2], [0.24, -2.04], [0.16, -2.08], [0, -2.13], [-0.16, -2.08]], [0, 4]);
  const f1 = poly2([[-0.68, -0.64], [-0.86, -0.46], [-1.0, -0.12], [-0.74, -0.08], [-0.42, 0.0], [-0.45, -0.26], [-0.5, -0.5]], [[-0.22, -2.16], [-0.34, -2.02], [-0.42, -1.78], [-0.3, -1.76], [-0.18, -1.68], [-0.18, -1.9], [-0.16, -2.06]], [0, 2, 4, 6]), f2 = poly2([[-0.24, -0.68], [-0.06, -0.52], [0.14, -0.2], [-0.06, -0.18], [-0.36, -0.02], [-0.35, -0.26], [-0.36, -0.52]], [[0.22, -2.16], [0.34, -2.02], [0.42, -1.78], [0.3, -1.76], [0.18, -1.68], [0.18, -1.9], [0.16, -2.06]], [0, 2, 4, 6]);
  return ground + (m < 0.6 ? sleeve([[0.02, -0.3], [0.34, -0.16], [0.36, 0.06], [0.1, 0.17]], gS, 6) : "") + sleeve([[-0.5, -0.14], [-1.0, 0.0], [-1.4, -0.03], [-1.86, 0.12]], X(gS), 3) + form(bd, f, lw, inner, 7) + folds + (m < 0.6 ? "" : sleeve([[0.02, -0.3], [0.34, -0.16], [0.36, 0.06], [0.1, 0.17]], gS, 6)) + form(cIn, dk, lw, "", 5) + form(cBack, mix(f, M.jackS, 0.35), lw * 0.72, "", 8) + form(f1, fl, lw * 0.72, S([[-0.52, -0.5], [-0.47, -0.26], [-0.44, -0.04]], [[-0.16, -2.06], [-0.18, -1.9], [-0.18, -1.68]], 0.09, M.jackS), 9) + form(f2, fl, lw * 0.72, S([[-0.34, -0.5], [-0.33, -0.26], [-0.34, -0.06]], [[0.16, -2.06], [0.18, -1.9], [0.18, -1.68]], 0.09, M.jackS), 10);
}
// the sleeves slip over his hands: a tube on each arm, v 0..1 its way from the shoulder to beyond the fingers
function sleevesOff(a, k, v) {
  if (v >= 0.62) return ""; return ["L", "R"].map((q) => { const P0 = a["shoulder" + q], P1 = a["elbow" + q], P2 = a["hand" + q]; if (!P0 || !P1 || !P2) return ""; const P3 = [P2[0] + (P2[0] - P1[0]) * 0.5, P2[1] + (P2[1] - P1[1]) * 0.5 + 0.3 * k], L = [P0, P1, P2, P3], on = (u) => { const z = clamp(u, 0, 2.999), i = Math.floor(z); return L2(L[i], L[i + 1], z - i); }, v0 = lerp(0.12, 2.5, v), v1 = lerp(1.8, 3, v), p = [0, 1, 2, 3, 4].map((i) => on(lerp(v0, v1, i / 4))), w = [0.23, 0.24, 0.22, 0.21, 0.19], A = [], B = []; p.forEach((c, i) => { const m0 = p[Math.max(0, i - 1)], m1 = p[Math.min(4, i + 1)], l = Math.hypot(m1[0] - m0[0], m1[1] - m0[1]) || 1, n = [-(m1[1] - m0[1]) / l, (m1[0] - m0[0]) / l]; A.push([c[0] + n[0] * w[i] * k, c[1] + n[1] * w[i] * k]); B.push([c[0] - n[0] * w[i] * k, c[1] - n[1] * w[i] * k]); }); const d = blob([...A, ...B.reverse()], 0.9); return form(d, M.jack, Math.max(4, 0.03 * k), fill(blob([...A.map((c) => [c[0], c[1]]), ...p.slice().reverse()]), M.jackS, 0.8), 4) + pen([p[1], p[2], p[3]].map((c) => [c[0] - 0.06 * k, c[1]]), [0.004, 0.022, 0.004].map((z) => z * k), mix(M.jackS, INK, 0.4)); }).join("");
}
function shot16(s, x) {
  const c = CUE[16], t = x.t;
  if (s < c.cut) {
    const p0 = { ...at("FRONT", "young"), k: 172, y: 575 }, u = clamp((s - c.jacket) / 0.44), on = s < c.jacket + 0.02, pull = P(s, 0.3, c.jacket) * (1 - P(s, 0.85, 1.15)), li = P(s, 0.95, c.cut), base = { ...p0, t, expr: { from: "breath", to: "fear", u: P(s, 0.8, 1.2) }, look: [0, 0], shake: 0.12 + 0.25 * li, rim: mix(E.moonRim, E.fireRim, li), rimSide: -1, idle: 1, ease: 1, bow: -7 * pull, light: { from: [540, 1700], col: E.flame, a: 0.5 * li } };
    const p = PP.person("young", { ...base, jacket: on }), gy = Math.max(...["footL", "footR"].map((q) => p.at[q]?.[1] ?? 1560)), r = RD.road("FRONT", { t, prints: false, fire: li > 0.02 ? { at: [540, 1880], a: 0.55 * li, r: 900 } : undefined }), top = Math.min(p.at.shoulderL[1], p.at.shoulderR[1]) - 0.1 * p0.k, y1 = top + 2.06 * p0.k, fall = IN(u, 0, 0.8), m1 = P(u, 0.42, 1), sq = Math.sin(Math.PI * clamp((s - c.jacket - 0.4) / 0.24)) * (u >= 0.9 ? 1 : 0), jk = on ? "" : jacketArt(lerp((p.at.shoulderL[0] + p.at.shoulderR[0]) / 2, 286, P(u, 0.24, 0.98)), lerp(y1, gy - 22, fall), lerp(p0.k, 142, m1), m1, false, 0.6 * sq), slip = on ? "" : sleevesOff(p.at, p0.k, 0.9 * IN(u, 0, 0.36));
    return G(r.back + r.ground + fill(oval(540, gy + 12, 1.5 * p0.k, 0.22 * p0.k), INK, 0.4) + jk + p.svg + slip + RD.dustPuff({ x: 286, y: gy, k: 1.9, u: life(s, c.jacket + 0.36, 0.8), seed: 6 }) + r.front + r.light, 1.02 + 0.06 * s / c.cut, [540, 760]);
  }
  const q = s - c.cut, d = SH[16].t1 - SH[16].t0 - c.cut, g = IN(q, 0, d), k = lerp(7, 21, g), hy = lerp(752, 770, g), m = mule({ view: "front", x: 575, y: hy, k, t, gait: "gallop", phase: 2.2 * q, breath: 0.6, seen: 0.2 }), r = RD.road("FRONT", { b: true, t, fire: { at: [575, hy], a: 0.35 + 0.65 * g, r: lerp(70, 330, g) } }), sun = [0.9, 0.62, 0.36].map((v, i) => fill(oval(575, hy - 30, lerp(120, 520, g) * v, lerp(80, 420, g) * v), [E.flameD, E.flameR, E.ember][i], 0.2 + 0.12 * g)).join("");
  const p = PP.person("young", { x: 330, y: 830, k: 235, t, yaw: 180, headYaw: 172, jacket: false, ease: 1, rim: E.fireRim, rimSide: 1, shake: 0.15 + 0.3 * g, idle: 1, wind: 0.3 * g }), J = shake(s, 3.5 * g);
  return G(r.back + sun + r.ground + m.svg + jacketArt(772, 1500, 150, 1, true) + p.svg + r.front + r.light, 1.02 + 0.05 * g, [575, 760], J[0], J[1]);
}

// ---------------------------------------------------------------- 17: she runs past him
function shot17(s, x) {
  const c = CUE[17], t = x.t, u = (s - c.a) / (c.b - c.a), run = u > -0.02 && u < 1.3, f = run ? flankPass({ u, t: u * 0.9, y: 1730, k: 215 }) : null, near = P(s, 0, c.a) * (1 - P(s, c.b - 0.1, c.b + 0.85)), fx = lerp(-500, 1500, clamp(u)), g = f ? f.gust : 0, wind = P(s, c.a + 0.15, c.peak + 0.1) * (1 - P(s, c.b + 0.1, 2.35)), J = shake(s, 13 * Math.sin(Math.PI * clamp((s - 0.35) / 1.45)) ** 2);
  const r = RD.road("PASS", { t, wind: 0.35 + 0.4 * wind, fire: near > 0.02 ? { at: [fx, 1000], a: near } : undefined, gust: [clamp(fx, -200, 1280), wind], dust: P(s, c.peak, c.b + 0.1) * (1 - 0.5 * P(s, 1.8, 2.4)) });
  const p = PP.person("young", { ...at("PASS", "young"), t, jacket: false, ease: 1, expr: "pressed", shut: 1, wind: 0.95 * wind + 0.06 * Math.sin(t * 31) * wind, lean: 3.5 * wind, shake: 0.35 + 0.5 * near, rim: E.fireRim, rimSide: u < 0.5 ? -1 : 1, light: { from: [fx, 900], col: E.flame, a: 0.6 * near }, beads: 0.5, hands: { L: { pose: "fist" }, R: { pose: "fist" } } }); void g;
  return G(r.back + r.ground + fill(oval(540, 1700, 300, 40), INK, 0.35) + p.svg + (f ? f.ground + f.svg : "") + RD.dustPuff({ x: 420, y: 1760, k: 4, u: life(s, c.peak + 0.1, 1.1), seed: 3 }) + RD.dustPuff({ x: 820, y: 1790, k: 4.4, u: life(s, c.b - 0.15, 1.0), seed: 8 }) + r.front + r.light, 1.04, [540, 960], J[0], J[1]);
}

// ---------------------------------------------------------------- 18: he shows it
function shot18(s, x) {
  const c = CUE[18], t = x.t, d = SH[18].t1 - SH[18].t0, turn = P(s, 0.05, 1.0), sm = K(s, [[c.smile - 0.1, 0], [c.smile + 0.18, 0.3], [c.smile + 0.3, 0.26], [c.smile + 0.7, 1]]), op1 = P(s, c.open, c.open + 0.16), pant = P(s, c.open, 1.7), warm = 0.35 + 0.2 * Math.sin(t * 5) * Math.sin(t * 2.3);
  const r = RD.road("SMILE", { t, wind: 0.5 - 0.2 * turn, dust: 0.7 }), p = NP.smileNear({ smile: sm, t, yaw: -58 * (1 - turn), headYaw: -66 * (1 - P(s, 0, 0.9)), shut: 1 - op1, expr: { from: { from: "pressed", to: "breath", u: pant * 0 }, to: "fear", u: op1 }, tear: K(s, [[1.5, 0], [2.2, 0.32], [3.2, 0.5], [d, 1]]), spark: P(s, c.smile + 0.62, c.smile + 0.8) * (0.75 + 0.25 * Math.sin(s * 11)), beads: 0.9, look: [0.12 * Math.sin(s * 9) * (1 - sm), 0.02], hands: false, light: 1, rim: mix(E.fireRim, E.ember, 0.3 * warm), rimSide: 1, wind: 0.5 * (1 - P(s, 0, 0.8)) });
  return G(r.back + r.ground + p.svg + r.front + r.light, K(s, [[0, 1], [c.smile, 1.03], [d, 1.09]]), [548, 1060]);
}

// ---------------------------------------------------------------- 19: it has seen him
function shot19(s, x) {
  const c = CUE[19], t = x.t, d = SH[19].t1 - SH[19].t0, go = clamp((s - c.go) / (d - c.go)), g2 = go * go * (3 - 2 * go) * 0.55 + go * 0.45, k = 1 / lerp(1 / 26, 1 / 262, g2), walk = s < c.stop, back = 1 - P(s, 0, c.stop) * 1, u = P(s, c.turn, c.turned);
  const m = walk ? muleShot("SHOULDER", { k: 26 - 2 * P(s, 0, c.stop), view: "back", gait: "walk", phase: s * 0.9, t, breath: 0.2 }) : s < c.go ? muleShot("SHOULDER", { k: 26 - 2 * (1 - P(s, c.go - 0.2, c.go)), turn: s < c.turned ? u : 1, t, breath: K(s, [[c.stop, 0], [c.turn, -1], [c.turned, 0.4], [c.go, -1]]), seen: 0.6 * P(s, c.turned, c.go) }) : muleShot("SHOULDER", { k, gait: "gallop", phase: 2.4 * (s - c.go), t, seen: 0.55, breath: 0.8 }); void back;
  const at0 = m.light.at ?? [680, 760], a = clamp(0.4 + 0.6 * m.light.a), gy = lerp(790, 1750, clamp((1 / 26 - 1 / k) / (1 / 26 - 1 / 260))), r = RD.road("SHOULDER", { t, fire: { at: [at0[0], Math.min(gy, 1800)], a, r: 60 + 7 * Math.min(k, 120) }, bars: 0.9 * go }), J = shake(s, 26 * go * go + 3 * hit(s, c.stop, 0.08)), pull = P(s, c.go + 0.1, d);
  const b = NP.backOver({ t, turn: 4 * Math.sin(s * 2), rim: E.fireRim, rimSide: 1, dark: 0.7, shake: 0.2 + 0.6 * go, x: V.SHOULDER.people.young[0] - 20 * pull, wind: -0.3 * pull });
  return G(r.back + r.ground + RD.dustPuff({ x: lerp(680, 620, go), y: gy + 10, k: k / 42, u: go > 0 ? (go * 3) % 1 : 0, seed: 4 }) + m.svg + r.front + b.svg + r.light, 1.03, [600, 800], J[0], J[1]);
}

// ---------------------------------------------------------------- 20: the grip
function shot20(s, x) {
  const c = CUE[20], t = x.t;
  if (s < c.cut) {
    const cl = c.hand, sg = s < cl - 0.12 ? ["reach", 0.3 + 0.7 * P(s, 0, cl - 0.12)] : ["close", clamp((s - cl + 0.12) / 0.2)], bar = [560 + 14 * Math.sin(s * 9) * (1 - P(s, 0.6, 0.8)), 1000 + 10 * Math.sin(s * 7)], J = shake(s, 6 + 18 * hit(s, cl, 0.12)), gl = P(s, 0.35, cl), n = muleShot("GRIPA", { bar, bAng: 0, t, breath: K(s, [[0, 0.7], [cl, 1]]), seen: 0.25 + 0.5 * hit(s, cl, 0.3), hot: 1, swing: 6 * Math.sin(s * 8) }), r = RD.road("GRIPA", { t, fire: { at: [820, 1100], a: 0.9 } });
    const h = NP.gripHand({ stage: sg[0], u: sg[1], x: bar[0], y: bar[1], glow: 0.25 + 0.75 * gl, t });
    return G(r.back + r.ground + n.svg + h.svg + RD.sparks({ x: bar[0], y: bar[1], k: 3, u: life(s, cl, 0.35), seed: 4 }) + r.front + r.light, 1.02 + 0.05 * s / c.cut, [560, 1000], J[0], J[1]);
  }
  if (s < c.cut2) return hang(s, x, { q: s - c.cut, d: c.cut2 - c.cut });
  const q = s - c.cut2, d = SH[20].t1 - SH[20].t0 - c.cut2, y0 = 1010 + 5 * Math.sin(q * 11), sw = 4 * Math.sin(q * 7), J = shake(s, 7 + 8 * hit(s, c.held, 0.12)), r = RD.road("GRIPC", { t, fire: { at: [620, 1000], a: 1 } }), n = holeNear({ x: 600 + 20 * Math.sin(q * 5), y: 300, k: 640, aim: [-0.05 + 0.1 * Math.sin(q * 4), 1], from: [760, -900], t, breath: 0.7, seen: 0.45 + 0.2 * Math.sin(q * 9), bridle: false }), br = bridle({ x: 590, y: y0, k: 610, ang: sw, swing: -sw * 2, hot: 1, t }), h = NP.gripHand({ stage: "hold", x: 455, k: 440, y: y0 - 135 * Math.sin(sw * Math.PI / 180), glow: 0.85 + 0.15 * Math.sin(t * 19), t });
  return G(r.back + r.ground + n.svg + br.svg + h.svg + r.front + r.light, 1 + 0.07 * q / d, [600, 1000], J[0], J[1]);
}
// 20B and the start of 21: he hangs on the bridle, she stands up
function hang(s, x, { q, d, torn = 0, out = 0, flash = 0 }) {
  const t = x.t, rear = torn ? 1 : K(q, [[0, 0.45], [0.5, 1], [d, 0.92]]), sw = 0.75 * Math.sin(q * 5.2 + 0.4), up = K(q, [[0, 230], [0.45, 0], [d, 34]]), bx = V.GRIPB.bar[0] - 20 + 46 * Math.sin(q * 5.2), by = 745 + up, bar = [bx, by], J = shake(s, 9), m = muleShot("GRIPB", { t, rear, bar: torn ? null : bar, hole: [bx + 62, by - 112], aim: [0.12, 1], bend: [bx + 190, 1600], bAng: 8 * sw, hot: 1, breath: 0.8, seen: 0.35, out, bridle: torn ? false : undefined, hooves: undefined, jet: out > 0.95 ? false : undefined }), a = m.light.a * (1 - out), r = RD.road("GRIPB", { t, fire: a > 0.02 ? { at: [bx + 40, 1560], a } : undefined, bars: 0.7 * a });
  const fall = torn ? OUT(q, 0, 0.5) : 0, px = lerp(bx - 120, 250, fall), py = lerp(by + 128, 1080, fall), hR = torn ? [px + 130, py - 130] : [bx - 14, by + 4], p = PP.person("young", { x: px, y: py, k: 136, t, pose: "hang", jacket: false, yaw: 35, headYaw: 20, expr: "terror", swing: sw, shake: 0.5, wind: -0.5 * Math.sin(q * 5.2), light: { from: [bx + 60, by], col: E.flame, a: 0.8 * (1 - out) }, rim: E.fireRim, rimSide: 1, hands: { R: { at: hR, pose: "grip", aim: [0.3, -1, 0], z: 0.5 }, L: { at: torn ? [px + 60, py - 160] : [bx + 34, by - 92], pose: "grip", aim: [0.4, -1, 0], z: 0.3 } } });
  const br = torn ? bridle({ x: hR[0] + 20, y: hR[1], k: 90, hot: 1 - 0.4 * out, ang: 20, swing: 30 * (1 - fall), t }).svg : "";
  return G(r.back + r.ground + m.ground + m.svg + RD.dustPuff({ x: 340, y: 1590, k: 2, u: (q * 1.1 + 0.1) % 1, seed: 3 }) + RD.dustPuff({ x: 860, y: 1610, k: 2.4, u: (q * 1.1 + 0.6) % 1, seed: 9 }) + br + p.svg + r.front + r.light, 1.04, [500, 1050], J[0], J[1]);
}
// ---------------------------------------------------------------- 21: it goes out
function shot21(s, x) {
  const c = CUE[21], t = x.t; let pic = "";
  if (s < c.dead + 0.12) pic = hang(s, x, s < c.tear ? { q: s + 0.35, d: 1.2 } : { q: s - c.tear, d: 1, torn: 1, out: P(s, c.tear + 0.02, c.dead) });
  const dk = P(s, c.tear + 0.1, c.dead + 0.08), fl = s >= c.tear && s < c.tear + 0.2 ? 1 - ((s - c.tear) / 0.2) ** 2 : 0;
  // the dark: the iron cools in the dust, smoke threads, three sparks that die, two breaths in the cold: his, and then hers
  let smoke = "", sp = ""; if (s > c.dead - 0.1) { const on = P(s, c.dead - 0.1, c.dead + 0.35), hot = K(s, [[c.dead, 1], [1.35, 0.55], [2.2, 0.16]]), dull = K(s, [[c.dead, 0.4], [1.0, 1], [1.5, 0.75], [2.2, 0.2]]) * on * (0.93 + 0.07 * Math.sin(t * 9));
    const thread = (x0, y0, h, w0, ph, al) => { const A = [], B = []; for (let j = 0; j <= 12; j++) { const v = j / 12, X = x0 + Math.sin(v * 5.2 + ph - t * 1.3) * (6 + 105 * v) + 40 * v * Math.sin(ph), ww = w0 * (0.25 + 1.5 * v) * (1 - v * v * 0.75) * (0.7 + 0.3 * Math.sin(v * 9 + ph - t * 2)); A.push([X - ww, y0 - v * h * on]); B.push([X + ww, y0 - v * h * on]); } return fill(blob([...A, ...B.reverse()], 0.9), mix(E.smoke, mix(E.moonRim, E.ember, 0.35 * hot), 0.3), al * on); };
    // the ground close to the iron: rough dust and a few stones that catch its last red
    const near = fill(brush(745, 1598, 520, 96, 7, 0.34, 9), E.flameD, 0.4 * hot * on) + fill(brush(745, 1594, 360, 58, 11, 0.3, 7), mix(E.flameD, E.flameR, 0.4), 0.42 * hot * on) + fill(brush(745, 1592, 230, 34, 3, 0.3, 5), E.ember, 0.3 * hot * on) + [[420, 1640, 20, 1], [560, 1668, 13, 3], [968, 1652, 24, 5], [1010, 1586, 12, 7], [352, 1586, 11, 9]].map(([a, b, q, sd]) => `<g opacity="${R1(on * 100) / 100}">` + RD.pebble(a, b, q, sd, 0, a < 745 ? 1 : -1) + "</g>" + pen([[a - q * 0.8 * (a < 745 ? -1 : 1), b - q * 0.1], [a - q * 0.3 * (a < 745 ? -1 : 1), b - q * 0.62], [a + q * 0.3 * (a < 745 ? -1 : 1), b - q * 0.66]], [1, 5, 1], E.ember, 0.85 * hot * on)).join("");
    // the rim of the iron: a dull red edge all round that dies last
    const ir = bridle({ x: 745, y: 1560, k: 250, lie: 1, ang: -8, hot: 0, light: 0, t }).at, rim = [ir.ringL, ir.ringR].map(([a, b]) => line(oval(a, b, 41.25), mix(E.flameD, E.flameR, dull), 33, 0.85 * dull)).join("") + line(`M${R1(ir.barL[0])} ${R1(ir.barL[1])}L${R1(ir.barR[0])} ${R1(ir.barR[1])}`, mix(E.flameD, E.flameR, dull), 45, 0.85 * dull);
    smoke = near + rim + `<g opacity="${R1(on * 100) / 100}">` + bridle({ x: 745, y: 1560, k: 250, lie: 1, ang: -8, hot, light: hot, t }).svg + "</g>" + thread(620, 1545, 900, 17, 0.4, 0.5) + thread(760, 1540, 1040, 22, 2.3, 0.42) + thread(890, 1530, 760, 14, 4.4, 0.5);
    [[430, 1330, 0.0], [600, 1130, 0.3], [330, 1470, 0.7], [820, 1210, 0.15], [930, 1390, 0.5], [510, 1450, 0.85], [700, 1340, 0.6]].forEach(([a, b, dl], i) => { const l = clamp((s - c.dead) / (0.85 + dl)), yy = b - 90 * OUT(l, 0, 0.5) + (1610 - b) * 0.8 * l * l, r = 12 * Math.pow(1 - l, 0.7) * (0.8 + 0.2 * Math.sin(t * 31 + i)), xx = a + 44 * Math.sin(l * 4.4 + i); if (r > 0.6 && l > 0) sp += pen([[xx - 9 * Math.cos(l * 4.4 + i), yy - r * 2.6], [xx, yy - r], [xx, yy]], [0.5, r * 0.9, r * 1.2], E.flameD, 0.8) + fill(oval(xx, yy, r * 1.7), E.flameR, 0.45) + fill(oval(xx, yy, r), mix(E.emberL, E.flameR, l)); }); }
  // a breath in the cold: one soft cloud that rolls out, grows and thins; three layers, each a single shape
  const breath = (at0, px, py, dir) => { const u = life(s, at0, 1.0); if (u <= 0 || u >= 1) return ""; const o = OUT(u, 0, 1), al = Math.pow(1 - u, 0.9) * P(u, 0, 0.14), f = (m0, dy) => { let z = ""; for (let i = 0; i < 15; i++) { const v = i / 14, q = Math.sin(i * 2.4 + u * 2), w1 = Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.8)); z += oval(px + dir * (20 + 600 * v * o), py - (60 * v + 170 * v * v + 60 * u) * o + 34 * q * o * v + dy, (22 + 112 * w1 * o) * m0 * (0.8 + 0.3 * hash(i * 5.1)), (18 + 86 * w1 * o) * m0 * (0.75 + 0.4 * hash(i * 3.7))); } return z; }; return fill(f(1.3, 0), mix(M.sky2, E.moonRim, 0.25), 0.13 * al) + fill(f(1.05, -6), mix(M.sky2, E.moonRim, 0.35), 0.15 * al) + fill(f(0.8, -14), mix(M.sky2, E.moonRim, 0.5), 0.17 * al) + fill(f(0.5, -24), mix(M.sky2, E.moonRim, 0.7), 0.2 * al); };
  const dark = dk > 0.01 ? `<g opacity="${R1(dk * 100) / 100}">` + fill(RD.box(-140, -140, 1220, 2060), mix(M.sky, INK, 0.32)) + fill(brush(540, 1640, 900, 260, 5, 0.3), mix(M.earthD, INK, 0.55), 0.8) + "</g>" : "";
  return pic + dark + smoke + sp + breath(c.b1, 120, 1440, 1) + breath(c.b2, 1010, 1330, -1) + (fl ? fill(RD.box(-140, -140, 1220, 2060), E.core, fl) : "");
}

// ---------------------------------------------------------------- 31: her face, her hand (the palm is the picture of 2A)
export function openHand(q) { return NP.palm(q); }
function shot31(s, x) {
  const c = CUE[31], t = x.t;
  if (s < c.cut) { const r = RD.road("OPENA", { t, fire: { at: [612, 850], a: 0.5 + 0.12 * Math.sin(t * 6), r: 150 } }), p = PP.person("girl", { ...at("OPENA", "girl"), t, pose: "liftFront", lift: 1, tear: 1, dust: 1, expr: { from: "cry", to: "decide", u: P(s, 0.35, 1.1) }, look: L2([0.1, 0.35], [0, 0], P(s, 0.3, 0.7)), blink: s > 0.28 && s < 0.42 ? 1 : 0, rim: E.fireRim, rimSide: 1 }); return G(r.back + r.ground + p.svg + r.front + r.light, 1.01 + 0.05 * s / c.cut, [540, 960]); }
  const q = s - c.cut, r = RD.road("OPENB", { t, fire: { at: [820, 240], a: 0.55 + 0.12 * Math.sin(t * 6) } }), p = openHand({ size: "girl", dust: 1, t, open: P(s, c.hand, c.hand + 0.5), sink: 1 });
  return G(r.back + r.ground + fill(oval(600, 1130, 420, 90), INK, 0.25) + p.svg + r.front + r.light, 1.0 + 0.03 * q / 1.7, [1000, 980]);
}
// ---------------------------------------------------------------- 32: she calls it back
function shot32(s, x) {
  const c = CUE[32], t = x.t, walk = s < c.stop, u = K(s, [[c.turn, 0], [c.turned, 0.5], [2.1, 0.6]]), up = OUT(s, -0.1, 0.35), m = muleShot("KNEEL", { t, x: 425, y: 800, k: 54 - 1.5 * P(s, 0, c.stop), ...(walk ? { gait: "walk", phase: 0.65 * s, cry: 0.7 * (1 - P(s, 0.4, c.stop)), neck: -0.7 } : { view: "front", turn: u, breath: K(s, [[c.stop, 0.1], [c.turn, -0.9], [c.turned, -0.3], [2.1, 0.1]]), seen: 0.3 * P(s, c.turned - 0.1, c.turned + 0.1) }) }), a = clamp(0.35 + 0.65 * m.light.a);
  const r = RD.road("KNEEL", { t, fire: { at: [425, 806], a, r: 330 } }), sm = K(s, [[0.05, 0], [0.25, 0.35], [0.34, 0.3], [0.62, 1]]), g0 = at("KNEEL", "girl"), p = PP.person("girl", { ...g0, x: 645, y: g0.y + 46 * (1 - up), t, pose: "kneelSit", yaw: -14, headYaw: -5, pitch: 9 * (1 - up), expr: "cry", smile: sm, tear: 1, spark: P(s, 0.55, 0.7) * (0.8 + 0.2 * Math.sin(s * 12)), dust: 1, blink: 0, shake: 0.35, rim: E.fireRim, rimSide: 1, light: { from: [560, 700], col: E.flame, a: 0.35 }, hands: { L: { at: [335, 1690], pose: "rest", palm: "down", aim: [-0.4, 0.8, 0.4], z: 0.3, swing: 24 }, R: { at: [820, 1700], pose: "rest", palm: "down", aim: [0.2, 0.9, 0.3], z: 0.3, swing: 24 } } });
  return G(r.back + r.ground + m.svg + fill(oval(625, 1730, 380, 46), INK, 0.4) + p.svg + r.front + r.light, 1 + 0.04 * s / 2.1, [560, 900]);
}

// ---------------------------------------------------------------- the board's door
const SHOTS = { 3: shot3, 4: shot4, 5: shot5, 6: shot6, 7: shot7, 15: shot15, 16: shot16, 17: shot17, 18: shot18, 19: shot19, 20: shot20, 21: shot21, 28: shot28, 29: shot29, 30: shot30, 31: shot31, 32: shot32 };
export const HAS = Object.keys(SHOTS).map(Number);
export function moodOf(shot, x) {
  const s = x.s, F = (u) => ["night", "fire", clamp(u)], br = (v) => 0.72 + 0.28 * v;
  switch (shot) {
    case 3: return F(br(K(s, [[0, 0.3], [0.5, -1], [0.62, -1], [1.0, 1], [2.1, -0.2], [3.1, 0.8]])));
    case 4: return F(br(K(s, [[0, 0.4], [0.55, -0.6], [1.0, 0.4], [1.6, -0.3], [2.1, 1], [3.1, 0], [3.8, 0.5]])));
    case 5: return F(0.9); case 6: return F(K(s, [[0, 0.5], [0.8, 0.8], [2.3, 0.55], [2.5, 0.95], [3.4, 0.7], [3.65, 1], [4.4, 0.15]]));
    case 7: return F(0.18 * (1 - P(s, 0, 1.4))); case 15: return ["night", "night", 0]; case 16: return s < CUE[16].cut ? F(0.35 * P(s, 0.95, CUE[16].cut)) : F(0.08 + 0.4 * P(s, CUE[16].cut, 2.6));
    case 17: return F(K(s, [[0, 0.2], [0.6, 0.8], [1.05, 1], [1.5, 0.8], [2.4, 0.15]])); case 18: return F(0.45); case 19: return F(K(s, [[0, 0.05], [1.65, 0.12], [2.7, 0.95]]));
    case 20: return F(1); case 21: return F(1 - P(s, 0.45, 0.7)); case 28: return F(br(K(s, [[0, 0.4], [1.0, -0.8], [1.6, 0.4], [3.2, 0.5]]))); case 29: return F(K(s, [[0, 0.7], [1.15, 0.9], [2, 0.6], [3.6, 0.65]]));
    case 30: return F(0.1); case 31: return F(0.35); case 32: return F(0.45);
  } return null;
}
export function draw(shot, t, x) { PP.resetIds(); const f = SHOTS[shot]; return f ? f(x.s, { ...x, t }) : ""; }
void breathAt; void op;

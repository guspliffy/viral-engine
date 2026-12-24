// The rake or the broom (Pesta): SCENES C, shots 25-33 (SC, Opus 5.6, 24 Dec 2026). One function per framing (plain state in, whole frame body out) + draw(shot, t, x) = the acting of every shot from SHOT-SPEC, in board seconds.
// ============================== USAGE ==============================
//   import * as C from "./legend-pe-scene-c.mjs";      PE.resetIds(); PE.mood(...) FIRST (the board does it; 25 and 26 set PE.mood("day", "night", 0.3) themselves)
//   C.draw("28", t, x)   t = board seconds, x = the kit of CLIP/board.mjs      C.hits(x) -> { name: board seconds } of everything that sounds in 25-33, from the same constants the pictures use
//   framings, all numbers have defaults: bury, lift, give, valley, full, knot, empty, hands, scream (st).      33 = A.door(st) of legend-pe-scene-a.mjs, house "B".
//   st everywhere: t (running clock for idle life), push 0..1 (the way through the camera move); the rest stands behind each function.
import * as PE from "./legend-pe-look.mjs";
import * as PL from "./legend-pe-plan.mjs";
import * as HO from "./legend-pe-house.mjs";
import * as WI from "./legend-pe-winter.mjs";
import * as TH from "./legend-pe-things.mjs";
import * as BO from "./folklore/cast/pesta-body.mjs";      // also gives TL.broom.gripOf
import * as TL from "./folklore/cast/pesta-tools.mjs";
import * as PG from "./folklore/cast/pe-girl.mjs";
import * as PH from "./folklore/cast/pe-home.mjs";
import { door } from "./legend-pe-scene-a.mjs";
void BO;
const { clamp, lerp } = PE, V = PL.VIEWS, h1 = PE.hash;
const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const inOut = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * u * (u * (6 * u - 15) + 10); };      // slow, tidy: hers
const pulse = (t, at, len = 0.3) => (t < at || t > at + len ? 0 : (1 - (t - at) / len) ** 2);
const bump = (t, a, b, c, d) => ease(t, a, b) * (1 - ease(t, c, d));
const over = (t, a, b, q = 0.09) => { const u = clamp((t - a) / (b - a)); return ease(t, a, b) + q * Math.sin(Math.PI * clamp((t - lerp(a, b, 0.55)) / (b - a))) * (u > 0 ? 1 : 0); };      // one small overshoot, settles
const keys = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const u = ease(t, K[i - 1][0], K[i][0]), a = K[i - 1][1], b = K[i][1]; return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u); } return K[K.length - 1][1]; };
const cam = (st, at, amt, s, d = [0, 0]) => `<g transform="${PL.cam(1 + amt * (st.push ?? 0), at, d)}">${s}</g>`;
const shadow = (x, y, w, a = 0.42) => `<path d="${PE.smoothPath([[x - w, y], [x - w * 0.3, y - w * 0.2], [x + w * 0.7, y - w * 0.14], [x + w * 1.2, y + w * 0.06], [x + w * 0.4, y + w * 0.26], [x - w * 0.6, y + w * 0.2]], true, 0.8)}" fill="${PE.E.vig}" opacity="${a}"/>`;
const flatShadow = (x, y, w, h, a = 0.3, rot = 0) => `<g transform="translate(${PE.n(x)} ${PE.n(y)}) rotate(${rot})"><path d="${PE.smoothPath([[-w, 0], [-w * 0.5, -h], [w * 0.5, -h], [w, -h * 0.1], [w * 0.6, h], [-w * 0.55, h]], true, 0.8)}" fill="${PE.E.vig}" opacity="${PE.n(a)}"/></g>`;
// lighter, for people far away: whole pixels, the rounding error is carried along the path, so no line drifts; shapes drawn 1 long and scaled later (toy horse, spoons on her hem) stay as they are
const whole = (svg) => svg.replace(/ d="(M[^"]*)"/g, (m, d) => {
  if (/[^MLCQZmlcqz\d\s.,-]/.test(d) || !(d.match(/-?\d*\.?\d+/g) ?? []).some((v) => Math.abs(+v) >= 8)) return m; let out = "", x = 0, y = 0, X = 0, Y = 0, sx = 0, sy = 0, SX = 0, SY = 0;      // x y = true pen, X Y = rounded pen
  for (const [, c, a] of d.matchAll(/([MLCQZmlcqz])([^MLCQZmlcqz]*)/g)) { const v = (a.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number), rel = c === c.toLowerCase(), n = { m: 2, l: 2, c: 6, q: 4, z: 0 }[c.toLowerCase()], o = []; if (!n) { out += c; x = sx; y = sy; X = SX; Y = SY; continue; } if (v.length % n) return m;
    for (let i = 0; i < v.length; i += n) { const px = x, py = y, PX = X, PY = Y; for (let j = 0; j < n; j += 2) { const ax = (rel ? px : 0) + v[i + j], ay = (rel ? py : 0) + v[i + j + 1], rx = Math.round(ax), ry = Math.round(ay); o.push(rel ? rx - PX : rx, rel ? ry - PY : ry); if (j === n - 2) { x = ax; y = ay; X = rx; Y = ry; } } if (c === "M" || c === "m") if (!i) { sx = x; sy = y; SX = X; SY = Y; } }
    out += c + o.join(" ").replace(/ -/g, "-"); } return ` d="${out}"`; });
const far = (r) => { for (const q of ["back", "hands"]) r[q] = whole(r[q]); return r; };
// same picture, fewer letters: short names for the ids that live in this string, round joins once for all, no zero before the point
const lean = (svg) => { const N = new Map(); svg = svg.replace(/ id="([^"]+)"/g, (m, i) => { if (!N.has(i)) N.set(i, "z" + N.size.toString(36)); return ` id="${N.get(i)}"`; }).replace(/(href="#|url\(#)([^")]+)/g, (m, a, i) => a + (N.get(i) ?? i)).replaceAll(' stroke-linejoin="round"', "").replace(/ opacity="0\./g, ' opacity=".'); return `<g stroke-linejoin="round">${svg}</g>`; };
const feather = (x, y, rot, l = 120) => `<g transform="translate(${PE.n(x)} ${PE.n(y)}) rotate(${PE.n(rot)}) scale(${PE.n(l / 120)})"><path d="M0 8Q-32 -44 6 -118Q36 -50 0 8Z" fill="${PE.M.feather}" stroke="${PE.E.ink}" stroke-width="5" stroke-linejoin="round"/><path d="M2 0Q22 -44 7 -108Q34 -50 0 8Z" fill="${PE.M.featherD}" opacity=".7"/><path d="M0 26Q-3 -40 5 -104" fill="none" stroke="${PE.E.ink}" stroke-width="3" stroke-linecap="round"/></g>`;
// loose snow that falls off something: n crumbs, a = seconds since it came loose
const crumbs = (x, y, a, n = 9, k = 1, seed = 1) => { if (a < 0 || a > 0.8) return ""; let d = ""; for (let i = 0; i < n; i++) { const vx = (h1(i * 3.1 + seed) - 0.62) * 420 * k, vy = -(60 + 170 * h1(i * 1.7 + seed)) * k, X = x + vx * a + (h1(i + seed) - 0.5) * 60 * k, Y = y + vy * a + 760 * k * a * a, r = (7 + 11 * h1(i * 2.3 + seed)) * k * (1 - 0.7 * a / 0.8); d += PE.smoothPath([[X - r, Y], [X - r * 0.2, Y - r * 0.8], [X + r, Y - r * 0.1], [X + r * 0.3, Y + r * 0.8]], true, 0.8); } return `<path d="${d}" fill="${PE.M.snowL}" stroke="${PE.M.snowD}" stroke-width="2.5"/>`; };
const spoonIn = (at, k) => TH.spoon({ x: at.grip?.[0] ?? at.grip?.x, y: at.grip?.[1] ?? at.grip?.y, len: at.l ?? 0.7 * k, ang: at.rot ?? 120, soup: 0.5 }).svg;

// ================================================================ the framings
const LAID = { end: [330, 1650], tips: [1035, 1575] };      // where the bundle lies in both halves of 25: its handle end behind her knee
// 25a  u 0 stone up .. 1 stone in the hole | dug 0..1 | chips s since the last blow | girl { ... }
export function bury(st = {}) {
  const t = st.t ?? 0, q = V.BURY, S = WI.place("BURY", { t, dug: st.dug ?? 0.5, chips: st.chips ?? null }), g = PG.girl("dig", { t, u: st.u ?? 0, light: 1, ...(st.girl ?? {}) }), b = TL.bundle(LAID, { t, snow: 0.25, rim: 1, rimCol: PE.M.rimC });
  return cam(st, [560, 1200], 0.05, S.back + flatShadow(690, 1650, 350, 26, 0.34, -5) + b.svg + g.back + g.hands + S.mid + S.front + S.glow + S.light, [0, st.shake ?? 0]);
}
// 25b  dy px (she hangs dy lower) | kick 0..1
export function lift(st = {}) {
  const t = st.t ?? 0, S = WI.place("BURY", { t, dug: 0.85 }), dy = st.dy ?? 0, g = PG.girl("lifted", { t, kick: st.kick ?? 1, dy, light: 1, ...(st.girl ?? {}) }), d = PH.dad("liftHands", { t, pits: g.at.pits, light: 1 }), b = TL.bundle(LAID, { t, snow: 0.25, rim: 1, rimCol: PE.M.rimC });
  return cam(st, [540, 900], 0.04, S.back + flatShadow(540, 1800, 260, 40, 0.3) + flatShadow(690, 1650, 350, 26, 0.34, -5) + b.svg + g.back + d.front + g.hands + S.mid + S.front + S.glow + S.light);
}
// 26   give 0..1 | brush 0..1 one stroke | snow 0..1 on the bundle | dust [[x, y, a, seed]] falling snow | dad { }, girl { }
export function give(st = {}) {
  const t = st.t ?? 0, S = WI.place("GIVE", { t, lantern: 1 }), u = st.give ?? 0, d = PH.dad("giveBundle", { t, give: u, brush: st.brush ?? 0, light: -1, ...(st.dad ?? {}) }), g = PG.girl("getBundle", { t, u, bundle: d.at.bundle, light: -1, ...(st.girl ?? {}) }), b = TL.bundle(d.at.bundle, { t, snow: st.snow ?? 0.4, rim: -1, rimCol: PE.M.rimW });
  return cam(st, [540, 900], 0.045, S.back + d.back + g.back + b.svg + g.hands + d.hands + (st.dust ?? []).map((q) => crumbs(q[0], q[1], q[2], 9, 1, q[3])).join("") + S.mid + S.front + S.glow + S.light);
}
// 27   the next valley: every roof smokes
export function valley(st = {}) { const S = WI.place("VALLEY", { t: st.t ?? 0, variant: "alive" }); const id = PE.uid("vw"), W = `<radialGradient id="${id}"><stop offset="0" stop-color="${PE.M.lit}" stop-opacity=".62"/><stop offset=".45" stop-color="${PE.M.lit}" stop-opacity=".24"/><stop offset="1" stop-color="${PE.M.lit}" stop-opacity="0"/></radialGradient><g style="mix-blend-mode:screen">${S.at.holes.map(([x, y], i) => { const k = 0.1 + 0.2 * clamp((y - 300) / 1000), f = 1 + 0.05 * Math.sin((st.t ?? 0) * 6 + i * 2.1); return `<ellipse cx="${PE.n(x)}" cy="${PE.n(y + 260 * k)}" rx="${PE.n(980 * k * f)}" ry="${PE.n(620 * k * f)}" fill="url(#${id})"/>`; }).join("")}</g>`;
  return cam(st, [600, 1080], 0.06, S.back + W + S.mid + S.front + S.glow + S.light); }
// 28   comb 0..1 one stroke | feather, bow, laugh, talk (mother) | cluck, pull (girl) | reach, miss (boy) | gramps, tot, dad: laugh 0..1 at the table
export function full(st = {}) {
  const t = st.t ?? 0, R = HO.room("FULL", { t }), la = st.table ?? 0, gp = far(PH.gramps("tableLaugh", { t, laugh: lerp(0.25, 1, la) })), da = far(PH.dad("tableSit", { t, spoon: st.dadSpoon ?? 0.1, ...(la > 0.4 ? { expr: "laugh" } : {}) })), to = far(PH.tot("tableEat", { t, spoon: st.totSpoon ?? 0.3, ...(la > 0.4 ? { expr: "clap" } : {}) }));
  const m = far(PH.mum("combBehind", { t, comb: { x: V.FULL.comb.x + 48 }, u: st.comb ?? 0, feather: st.feather ?? 0, bow: st.bow ?? 0, laugh: st.laugh ?? 0, talk: st.talk ?? 0, light: -1 })), g = PG.girl("tableSit", { t, pull: st.pull ?? 0, cluck: st.cluck ?? 0, light: -1, ...(st.girl ?? {}) }), b = TL.bundle(g.at.bundle, { t, rim: -1, rimCol: PE.M.rimW });
  const boy = far(PH.boy("reachTwig", { t, twig: st.twigAt ?? b.at.twig, u: st.reach ?? 0, miss: st.miss ?? 0, light: -1 })), c = m.at.comb, f = m.at.feather, seat = g.at.seat;
  full.at = { twig: b.at.twig };
  return lean(cam(st, [480, 900], 0.05, whole(R.out) + whole(R.back) + R.glow + gp.back + to.back + da.back + whole(R.mid) + gp.hands + spoonIn(to.at.spoon, to.at.k) + to.hands + spoonIn(da.at.spoon, da.at.k) + da.hands + m.back + TH.stool({ x: seat[0], y: seat[1], w: 330, h: 300 }).svg + whole(g.back) + b.svg + g.hands + TH.comb({ x: c.x - 50, y: c.y + 6, ang: c.rot + 90, len: 125 }).svg + ((st.feather ?? 0) > 0.12 ? feather(f.x, f.y, f.rot, 130) : "") + m.hands + boy.back + boy.hands + whole(R.front) + R.light));
}
// 29   stroke 0..1 (her hand on the hair) | u 0 .. 0.35 (on the knot) .. 1 (it opens) | slip 0..1 the girl's arms
export function knot(st = {}) {
  const t = st.t ?? 0, R = HO.room("KNOT", { t, fire: st.fire ?? 0.3 }), g = PG.girl("asleep", { t, slip: st.slip ?? 1, light: 1 }), o = { t, rim: 1, rimCol: PE.M.rimW }, k = TL.bundle(g.at.bundle, o).at.knot, m = PH.mum("untie", { t, stroke: st.stroke ?? 0.5, u: st.u ?? 0, knot: k, light: 1, ...(st.mum ?? {}) }), b = TL.bundle(g.at.bundle, { ...o, open: m.at.open ?? 0 });
  // her sleeve comes over the head of the bed: its open side gets the ink line it has nowhere else (her body stays behind the board)
  const ids = [...m.hands.matchAll(/<(?:g|path) id="(\w+_a\d+)"/g)], sl = ids.length ? ids[ids.length - 1][1] : null, cutAt = sl ? m.hands.indexOf(`<use href="#${sl}" `) : -1, arms = cutAt < 0 ? m.hands : m.hands.slice(0, cutAt) + `<use href="#${sl}" fill="${PE.E.ink}" stroke="${PE.E.ink}" stroke-width="17" stroke-linejoin="round"/>` + m.hands.slice(cutAt);
  const id = PE.uid("kn"), dark = (a, r) => { const q = `${id}${r}`; return `<radialGradient id="${q}" gradientUnits="userSpaceOnUse" cx="560" cy="1060" r="1100"><stop offset="${r}" stop-color="#1a1440" stop-opacity="0"/><stop offset="1" stop-color="#1a1440" stop-opacity="${a}"/></radialGradient><rect x="-60" y="-60" width="1200" height="2040" fill="url(#${q})" style="mix-blend-mode:multiply"/>`; };
  return cam(st, [690, 1050], 0.12, R.out + R.back + R.glow + dark(0.95, 0.12) + m.back + R.mid + g.back + b.svg + R.front + g.hands + arms + dark(0.8, 0.42) + R.light);
}
// 30   u 0..1 eyes open, arms search | feel -1..1 | pan 0..980 px down over the bed's edge
export function empty(st = {}) {
  const t = st.t ?? 0, R = HO.room("EMPTY", { t }), g = PG.girl("wakeEmpty", { t, u: st.u ?? 1, ...(st.feel == null ? {} : { feel: st.feel }), light: 1, ...(st.girl ?? {}) }), c = TL.clothOpen({ x: R.at.cloth[0], y: R.at.cloth[1], w: V.EMPTY.cloth.w, sun: 1 }), near = (st.pan ?? 0) > 60;
  return cam(st, [540, 1000], 0.05, `<g transform="translate(0 ${PE.n(-(st.pan ?? 0))})">` + R.out + R.back + R.glow + R.mid + g.back + R.front + g.hands + (near ? shadow(R.at.cloth[0], R.at.cloth[1] + 110, 330, 0.24) + c.svg : "") + R.light + "</g>");
}
// 31   turn = u of TL.turnBroom, not clamped | stroke 0..1
export function hands(st = {}) {
  const t = st.t ?? 0, q = V.HANDS.broom, R = HO.room("HANDS", { t }), m = PH.mum("twoHands", { t, turn: st.turn ?? -0.2, stroke: st.stroke ?? 0, light: 1 }), b = TL.broom(m.at.broom, { t, big: true, rim: 1, rimCol: PE.M.rimW });
  return cam(st, [560, 1150], 0.05, R.out + R.back + R.glow + m.back + R.mid + shadow(q.mid[0], q.floorY + 16, lerp(90, 230, clamp(st.turn ?? 0)), 0.45) + b.svg + m.hands + R.front + R.light);
}
// 32   u 0..1 the scream | loosen 0..1 | open 0..1 (mother opens the fingers) | take 0..1 (she carries the broom off) | mum { }, girl { }
export function scream(st = {}) {
  const t = st.t ?? 0, R = HO.room("SCREAM", { t }), cl = st.clap ?? 1, bo = PH.boy("clap", { t, jump: 0.5 + 0.5 * cl, head: { x: 128, y: 730 } }), to = PH.tot("clap", { t, jump: 0.5 + 0.5 * cl, head: { x: 78, y: 985, k: 178 } }), g = PG.girl("bigScream", { t, u: st.u ?? 0, loosen: st.loosen ?? 0, light: -1, ...(st.girl ?? {}) });
  const p = g.at.broom, hb = TL.broom.gripOf(p, 0.3), fb = TL.broom.gripOf(p, 0.6), m = PH.mum("takeBack", { t, u: st.open ?? 0, take: st.take ?? 0, at: [fb.x, fb.y], hold: [hb.x, hb.y], light: -1, ...(st.mum ?? {}) }), [dx, dy] = m.at.take ?? [0, 0], b = TL.broom({ end: [p.end[0] + dx, p.end[1] + dy], tips: [p.tips[0] + dx, p.tips[1] + dy] }, { t, sway: st.sway ?? 0, rim: -1, rimCol: PE.M.rimW }), off = (st.take ?? 0) > 0.02;
  return cam(st, [480, 960], 0.05, R.out + R.back + R.glow + bo.back + to.back + R.mid + m.back + g.back + (off ? g.hands + b.svg : b.svg + g.hands) + m.hands + R.front + R.light);
}

// ================================================================ the clock of every shot: ONE place for the picture and for the hits
const one = (v) => [].concat(v);
export function clock(x) {
  const c = x.cues, T = x.T, w = (id, n, d) => x.word(id, n) ?? d;
  return {
    25: { dig: one(c.dig), dog: T[25] + 1.2, cut: T[25] + 1.46 },
    26: { len: 0.72, brush: [0, 1, 2].map((i) => T[26] - 0.2 + 0.72 * i), give: w("L22", "took", T[26] + 2.4) - 0.36, given: w("L22", "took", T[26] + 2.4) + 0.42 },
    28: { comb: T[28] - 0.25, pluck: T[28] + 0.55, up: T[28] + 0.98, cluck: c.cluck28, laugh: c.cluck28 + 0.2, reach: T[28] + 1.35, touch: T[28] + 2.2, pull: T[28] + 2.24, away: T[28] + 2.56 },
    29: { leave: w("L24", "first", T[29] + 1.8) - 0.1, on: w("L24", "she", T[29] + 2.7) + 0.05, knot: c.knot },
    30: { eyes: T[30] + 0.08, feel: T[30] + 0.5, tilt: T[30] + 0.86, down: T[30] + 1.42 },
    31: { stroke: T[31] + 0.25, stroked: T[31] + 1.25, stop: c.stop31 },
    32: { s: [c.scream1, c.scream2, c.scream3], open: w("L26", "Let", T[32] + 2.9) - 0.5, take: c.take, gone: T[32] + 4.62 },
    33: { hand: T[33] + 0.8, closed: T[33] + 1.4, stop: c.stop33, nod: c.stop33 + 0.1, leave: c.stop33 + 0.6, black: one(c.black)[0] },
  };
}
export function hits(x) {
  const k = clock(x);
  return { dig: k[25].dig, dog25: k[25].dog, lift: k[25].cut, brush26a: k[26].brush[0] + 0.24, brush26b: k[26].brush[1] + 0.2, brush26c: k[26].brush[2] + 0.2, give26: k[26].given - 0.1, comb28: k[28].comb + 0.3, feather28: k[28].pluck, reach28: k[28].reach, cluck28: k[28].cluck, pull28: k[28].pull, knot: k[29].knot, bird30: k[30].eyes, stroke31: k[31].stroke, stop31: k[31].stop, scream1: k[32].s[0], scream2: k[32].s[1], scream3: k[32].s[2], take: k[32].take, hand33: k[33].hand, stop33: k[33].stop, nod33: k[33].nod, leave33: k[33].leave };
}

const D = {
  // she hacks: the stone comes down in 4 frames, stands, goes up again; the dog: her head flies up; two big hands have her
  25(t, x) {
    PE.mood("day", "night", 0.3); const k = clock(x)[25], u0 = (t - x.t0) / (x.t1 - x.t0);
    if (t < k.cut) {
      let u = 0, chips = null, dug = 0.35, sh = 0; k.dig.forEach((d, i) => { const up = i + 1 < k.dig.length ? 1 : 0.72; u = Math.max(u, clamp((t - d + 0.13) / 0.13) ** 2 * (1 - up * ease(t, d + 0.07, d + 0.3))); if (t >= d) { chips = t - d > 0.03 ? t - d : null; dug = 0.35 + 0.17 * (i + ease(t, d, d + 0.12)); } sh += 5 * pulse(t, d, 0.18) * Math.cos((t - d) * 70); });
      const a = ease(t, k.dog + 0.06, k.dog + 0.18), q = V.BURY.heads.girl;
      return bury({ t, push: u0, u, chips, dug, shake: sh, girl: a > 0 ? { head: { yaw: lerp(q.yaw, 58, a), pitch: lerp(q.pitch, -8, a), roll: -5 * a }, look: [lerp(0.4, 1, a), lerp(0.9, 0, a)], expr: { from: "dig", to: "exposed", u: a }, jerk: 0 } : {} });
    }
    const v = t - k.cut, dy = 330 - 390 * ease(v, 0.12, 1.02) + 10 * Math.sin(v * 5) * ease(v, 0.9, 1.2);
    return lift({ t, push: clamp(v / 1.3), dy, kick: 0.35 + 0.65 * ease(v, 0.1, 0.35), girl: { blink: 0, look: [Math.sin(v * 3) * 0.3, 0.9] } });
  },
  // three soft strokes, then into her arms; she looks at it, at him, at it
  26(t, x) {
    PE.mood("day", "night", 0.3); const k = clock(x)[26], gi = ease(t, k.give, k.given), i = Math.floor((t - k.brush[0]) / k.len), br = i < 3 ? clamp((t - k.brush[0]) / k.len - i) : 0, sn = 0.75 - [0, 1, 2].reduce((s, j) => s + 0.23 * ease(t, k.brush[j] + 0.06, k.brush[j] + 0.4), 0), e = V.GIVE.bundle, dust = k.brush.map((b, j) => [lerp(e.end[0], e.tips[0], 0.86 - 0.13 * j) + 150, lerp(e.end[1], e.tips[1], 0.86 - 0.13 * j) + 10, t - b - 0.2, j + 1]);
    const him = bump(t, x.t0 + 1.0, x.t0 + 1.1, x.t0 + 1.72, x.t0 + 1.84), dn = ease(t, k.give + 0.1, k.given);
    return give({ t, push: (t - x.t0) / (x.t1 - x.t0), give: gi, brush: br, snow: sn, dust, dad: { look: [lerp(-0.3, -0.85, Math.max(him, gi)), lerp(0.85, 0.55, gi)] }, girl: { look: [lerp(0.55, 0.85, him), lerp(0.75, -0.75, him) + 0.15 * dn], head: { pitch: lerp(4, -12, him) + 10 * dn, yaw: lerp(34, 42, him) } } });
  },
  27(t, x) { return valley({ t, push: (t - x.t0) / (x.t1 - x.t0) }); },
  // comb, a feather, "little bird?", the cluck, everybody laughs, the boy wants the twig, she pulls it away
  28(t, x) {
    const k = clock(x)[28], cb = t < k.comb + 0.75 ? ease(t, k.comb, k.comb + 0.75) : 1 - ease(t, k.comb + 0.85, k.comb + 1.2) + 0.3 * ease(t, k.comb + 1.5, k.comb + 2.1) * (1 - ease(t, k.laugh, k.laugh + 0.4)), cl = [0, 0.17].reduce((s, d) => s + Math.sin(Math.PI * clamp((t - k.cluck - d) / 0.15)), 0), la = ease(t, k.laugh, k.laugh + 0.22), pl = over(t, k.pull, k.away, 0.06), ask = bump(t, x.LINE.L23.at - 0.1, x.LINE.L23.at + 0.25, k.laugh - 0.05, k.laugh + 0.2), q = V.FULL.heads.girl, fe = ease(t, k.pluck, k.up);
    if (!D.twig) { full({ t: k.touch, pull: 0 }); D.twig = full.at.twig; }
    return full({ t, push: (t - x.t0) / (x.t1 - x.t0), comb: cb, feather: fe, bow: 0.9 * ask, laugh: Math.max(0.45 * (1 - ease(t, k.pluck, x.LINE.L23.at)), la), talk: x.talk("L23", t), table: la, totSpoon: 0.35 * (1 - la) + 0.35 * Math.sin((t - x.t0) * 2.2) ** 2 * (1 - la), dadSpoon: 0.1 + 0.6 * ease(t, x.t0 + 0.3, x.t0 + 1) * (1 - ease(t, x.t0 + 1.3, x.t0 + 1.9)),
      cluck: clamp(cl), pull: 0.8 * pl, reach: 0.6 * ease(t, k.reach, k.touch) + 0.4 * clamp((t - k.reach) / (k.touch - k.reach)), miss: ease(t, k.pull + 0.05, k.away + 0.05), twigAt: D.twig, girl: { look: [lerp(lerp(0, 0.75, ask), 0.85, ease(t, k.touch - 0.35, k.touch - 0.25)), lerp(lerp(0.2, -0.8, ask), 0.1, ease(t, k.touch - 0.35, k.touch - 0.25))], head: { x: q.x - 36 * pl, yaw: q.yaw + 12 * ask * (1 - la) - 6 * pl, pitch: -9 * ask * (1 - la) - 10 * clamp(cl), roll: 5 * ask * (1 - la) - 5 * pl } } });
  },
  // the hand strokes her hair; the other one finds the knot; it opens
  29(t, x) {
    const k = clock(x)[29], v = t - x.t0;
    return knot({ t, push: v / (x.t1 - x.t0), stroke: 0.5 - 0.5 * Math.cos(v * 2.1), slip: ease(v, -0.6, 0.75), fire: 0.3 + 0.03 * Math.sin(t * 7), u: 0.35 * ease(t, k.leave, k.on) + 0.17 * ease(t, k.on + 0.12, k.knot) + 0.48 * ease(t, k.knot, x.t1 - 0.06) });
  },
  // eyes open, the arms feel nothing, we tilt down: the cloth, every knot undone
  30(t, x) {
    const k = clock(x)[30], f = t < k.feel ? 0 : Math.sin((t - k.feel) * 9);
    return empty({ t, push: ease(t, x.t0, k.down), u: ease(t, k.eyes, k.feel + 0.14), feel: f, pan: 980 * inOut(t, k.tilt, k.down) });
  },
  // both thumbs stroke the handle once, then THE GESTURE
  31(t, x) { const k = clock(x)[31]; return hands({ t, push: (t - x.t0) / (x.t1 - x.t0), stroke: ease(t, k.stroke, k.stroked), turn: (t - k.stop + TL.TURN) / TL.TURN }); },
  // the cry, three times; laughing, the mother opens the fingers and takes it back
  32(t, x) {
    const k = clock(x)[32], [a, b, c] = k.s, u = Math.max(bump(t, a - 0.12, a + 0.08, a + 0.55, a + 0.8), bump(t, b - 0.1, b + 0.08, b + 0.75, b + 1.05), bump(t, c - 0.12, c + 0.08, x.t1, x.t1 + 1), 0.28), op = ease(t, k.open, k.take), tk = ease(t, k.take + 0.02, k.gone), ta = x.talk("L26", t);
    return scream({ t, push: (t - x.t0) / (x.t1 - x.t0), u, loosen: 0.6 * op + 0.4 * tk, open: clamp((t - k.open) / (k.take - k.open)), take: tk, sway: -6 * Math.sin(Math.PI * tk), mum: { talk: ta, head: { roll: 3 * Math.sin((t - x.t0) * 2.3) }, side: -3 * op }, girl: { look: [lerp(0.75, 0.9, tk), lerp(-0.6, 0.1, tk)], tear: ease(t, a + 0.3, c), head: { yaw: 14 + 12 * tk } } });
  },
  // frame 0 again, in the loved house
  33(t, x) {
    const k = clock(x)[33], close = inOut(t, k.hand + 0.15, k.closed + 0.1) * (1 - inOut(t, k.closed + 0.35, k.closed + 0.95)), lv = clamp((t - k.leave) / 1.42);
    const back = ease(t, x.t0 + 0.35, x.t0 + 0.5), us = ease(t, k.stop + 0.15, k.stop + 0.27);
    const tu = clamp((t - k.stop + TL.TURN) / TL.TURN), li = ease(t, k.black - 0.42, k.black - 0.04), q = V.DOOR_B.broom;
    return lean(whole(door({ house: "B", t, extra: { between: flatShadow(792, 1432, 120, 16, 0.34) + flatShadow(q.mid[0], q.floorY + 18, lerp(46, 128, tu), 11, lerp(0.4, 0.26, li)) }, push: (t - x.t0) / (k.black - x.t0), turn: (t - k.stop + TL.TURN) / TL.TURN, her: { x: V.DOOR_B.heads.her.x - 22, close, nod: (t - k.nod) / 0.6, leave: lv, dark: 0.55, warm: 0, cold: 1 }, mum: { lift: ease(t, k.black - 0.42, k.black - 0.04), light: -1, ...(t > k.stop - 0.1 ? { blink: 0 } : {}) },
      girl: { look: [lerp(lerp(0, 0.95, back), 0, us), lerp(lerp(0, 0.2, back), 0, us)], tear: ease(t, k.stop - 0.4, k.black), shake: 2 + us, light: -1, ...(t > k.stop - 0.5 ? { blink: 0 } : {}) } })));
  },
};
export const draw = (shot, t, x) => D[parseInt(shot, 10)](t, x);

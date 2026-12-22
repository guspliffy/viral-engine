// The Red Envelope: PART C, shots 25-35: the bargain, the fire, the last picture. SC (Opus 5.6), 22 Dec 2026.
// ============================== USAGE ==============================
//   import * as SC from "./legend-re-scene-fire.mjs";     the board does RE.resetIds() + RE.mood(...) first
//   SC.draw(shot, t, x)      -> the svg body (set, people, light). x = the board's kit; read: x.s, x.d, x.framing, x.f0, x.f1, x.talk, x.word, x.voEnd, x.t0
//   SC.stateOf(shot, t, x)   -> plain state { fr, ... }: bend it, then SC.frame(state, t)
//   HAS = the shots that stand.
//   FRAMINGS (state.fr): last (35) | back (34) | floor, meiclose (33, 27) | exit (29, 31, 32) | rage (30) | face (25, 28B) | slides (28A) | two (26, from legend-re-scene-hug.mjs)
//   Every state: push = scale of the whole picture about at = [x, y], dx, dy = shift (one <g>, nothing slides against anything).
//   tk(t, [[time, value | [..]], ...]) = an eased track; go = 0..1 with one small settle; ex = expression changes; seg = eased 0..1.
// Pure functions of t. No random, no clock.
// ===================================================================
import * as RE from "./legend-re-look.mjs";
import * as RP from "./legend-re-plan.mjs";
import * as RH from "./legend-re-home.mjs";
import * as RX from "./legend-re-props.mjs";
import * as RC from "./folklore/cast/re-closeups.mjs";
import * as PA from "./folklore/cast/re-paper.mjs";
import * as MEI from "./folklore/cast/paper-bride.mjs";
import { junBody, linBody, duoBack, duoTear } from "./folklore/cast/re-bodies.mjs";
import { junHead, linHead, blinkAt } from "./folklore/cast/re-heads.mjs";
import * as SH from "./legend-re-scene-hug.mjs";
import { parent } from "./folklore/cast/re-parents.mjs";
const { M, E, clamp, lerp, hash, mix } = RE, r1 = (v) => Math.round(v * 10) / 10;

// ---------- time
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
export const go = (t, a, b, over = 0.06) => { const u = (t - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
export function ex(t, K, dur = 0.24) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const u = (t - K[i][0]) / (K[i][2] ?? dur); return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const slow = (t, hz, ph = 0) => Math.sin(t * hz * Math.PI * 2 + ph);
const step = (t, a, f = 5) => ease((t - a) * 30 / f);                                   // one paper step: f frames, then dead still
const blinks = (t, seed, no = []) => (no.some(([a, b]) => t > a - 0.1 && t < b) ? 0 : blinkAt(t, seed));

// ---------- light on living people: violet shadow side away from the light, one 4 px rim inside the ink on its side. dir 1 = light from screen right
export function lit(svg, o = {}) {
  if (!svg) return ""; const id = RE.uid("l"), dir = o.dir ?? 1, amt = o.amt ?? 1, w = o.w ?? 4, sh = (o.sh ?? 30) * dir;
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1480" height="2320" color-interpolation-filters="sRGB">` +
    `<feOffset in="SourceAlpha" dx="${r1(sh)}" dy="${r1(-Math.abs(sh) * 0.35)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out"/><feGaussianBlur stdDeviation="${r1(Math.abs(sh) * 0.4)}"/><feComposite in2="SourceAlpha" operator="in" result="b"/><feFlood flood-color="${o.moon ? "#0e0b2c" : "#2a1240"}" flood-opacity="${r1(0.42 * amt * 100) / 100}"/><feComposite in2="b" operator="in" result="s"/>` +
    `<feMorphology in="SourceAlpha" operator="erode" radius="${o.ink ?? 7}" result="e"/><feOffset in="e" dx="${-w * dir}" dy="${r1(w * 0.35)}" result="eo"/><feComposite in="e" in2="eo" operator="out" result="r"/><feFlood flood-color="${o.col ?? (o.moon ? E.moonRim : E.rim)}" flood-opacity="${o.rim ?? 0.85}"/><feComposite in2="r" operator="in" result="rr"/>` +
    `<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="s"/><feMergeNode in="rr"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`;
}
const shell = (s, body) => { const z = s.push ?? 1; return z === 1 && !s.dx && !s.dy ? body : `<g transform="${RP.push(z, s.at ?? [540, 960], s.dx ?? 0, s.dy ?? 0)}">${body}</g>`; };
const past = (f) => f;                                                                  // reads better at the call: past: past((t) => ({...}))

// =====================================================================================================================================
// FRAMINGS
// =====================================================================================================================================
const FR = {};

// 35: key-I8. Jun all paper and still, Lin alive at his shoulder. The fire starts at his cuff: one front eats toward the fingers, one up the sleeve; between them black paper.
FR.last = (s, t) => {
  const [jx, jy] = s.j, k = s.k, q = k / 295, K = (x, y) => [jx + (x - 430) * q, jy + (y - 410) * q], R = RH.home("LAST", t, { after: 1, lampOn: false, lamp: 0, ...s.room });
  const bj = junBody("paperSit", { k, head: [jx, jy], light: 1, t: 0, near: { top: true } }), hJ = junHead({ ...bj.at.headAt, t: 0, light: 1, expr: "empty", paper: 1, from: "neck", ...s.jh });
  const Lp = s.lin, bl = linBody("behind", { k: 275 * q, head: K(...(Lp.head ?? [250, 450])), light: 1, t, seed: 2, sway: Lp.sway ?? 0, lean: Lp.lean ?? 0, sh: Lp.sh ?? 0, near: { wrist: K(...(Lp.wrist ?? [226, 944])), ang: Lp.ang ?? 5 } });
  const hL = linHead({ ...bl.at.headAt, x: bl.at.headAt.x + (Lp.dx ?? 0) * k, y: bl.at.headAt.y + (Lp.dy ?? 0) * k, roll: bl.at.headAt.roll + (Lp.roll ?? 0), t, seed: 2, light: 1, braid: { side: "front" }, ...s.lh });
  // the burning arm: lines in key px. f0..1 how far the front toward the fingers has come, g 0..1 up the sleeve
  let arm = bj.hands; const f = s.fire ?? 0;
  if (f > 0) {
    const a = lerp(0, 1, f), xl = lerp(438, 352, a), xr = lerp(452, 560, a), yr = lerp(0, -70, a);
    const left = [[xl + 26, 890], [xl + 10, 935], [xl - 4, 985], [xl - 16, 1040], [xl - 30, 1090]].map((p) => K(...p)), right = [[430, 868 + yr * 0.4], [lerp(440, 500, a), 862 + yr * 0.4], [xr - 14, 880 + yr * 0.5], [xr + 4, 950 + yr * 0.4], [xr + 10, 1000], [xr + 14, 1060]].map((p) => K(...p));
    const e = { t, k: k * 0.7, wide: 1.45, sparks: 4, flames: s.flames ?? 0 };
    const cut = RE.uid("c"), mid = K((xl + xr) / 2, 0)[0];                             // two halves of one drawing, each with its own front
    arm = `<clipPath id="${cut}a"><rect x="-300" y="0" width="${r1(mid + 300)}" height="2300"/></clipPath><clipPath id="${cut}b"><rect x="${r1(mid - 1)}" y="0" width="1600" height="2300"/></clipPath>`
      + `<g clip-path="url(#${cut}b)">${PA.burnAway({ ...e, svg: bj.hands, line: right, side: K(640, 900), seed: 7, keep: true })}</g><g clip-path="url(#${cut}a)">${PA.burnAway({ ...e, svg: bj.hands, line: left, side: K(250, 985), seed: 4, keep: true })}</g>`;
  }
  else {                                                                                  // the spark of 32 still sits on his cuff, ragged
    const [x, y] = K(490, 962), b = 0.5 + 0.5 * Math.sin(t * 5.1) * Math.sin(t * 3.3 + 1), id = RE.uid("g"), dot = (r, c, sd) => `<path d="M${Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283, z = r * q * (0.7 + 0.6 * hash(sd + i * 2.3)); return `${r1(x + Math.cos(a) * z * 1.2)},${r1(y + Math.sin(a) * z)}`; }).join("L")}Z" fill="${c}"/>`;
    arm += `<radialGradient id="${id}"><stop offset="0" stop-color="${E.halo}" stop-opacity="${r1(0.5 + 0.3 * b)}"/><stop offset="1" stop-color="${E.halo}" stop-opacity="0"/></radialGradient><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(70 * q)}" fill="url(#${id})" style="mix-blend-mode:screen"/>` + dot(17, E.char, 3) + dot(11 + 1.5 * b, mix(E.char, E.halo, 0.75), 7) + dot(7 + 1.5 * b, E.ember, 9) + dot(3.5 + b, E.emberCore, 11);
  }
  const warm = f > 0.05 ? { col: E.rim, w: 5 } : {}, jl = { dir: 1, moon: true, amt: 0.5, sh: 22, rim: 0.55, ...warm }, people = hJ.back + lit(hL.back + bl.back + bl.front, { dir: 1, moon: true, amt: 0.7, ...warm }) + lit(bj.back + bj.front, jl) + lit(hJ.front, jl) + lit(hL.front, { dir: 1, moon: true, amt: 0.6, col: f > 0.2 ? E.rim : null });
  const glowOf = (op, z) => { const id = RE.uid("g"); return f > 0 ? `<radialGradient id="${id}"><stop offset="0" stop-color="${E.halo}" stop-opacity="${Math.round(op * clamp(f * 2) * 100) / 100}"/><stop offset="1" stop-color="${E.halo}" stop-opacity="0"/></radialGradient><ellipse cx="${r1(K(455, 960)[0])}" cy="${r1(K(455, 960)[1])}" rx="${r1((320 + 280 * f) * q * z)}" ry="${r1((260 + 320 * f) * q * z)}" fill="url(#${id})" style="mix-blend-mode:screen"/>` : ""; };   // behind them strong, over them only a breath: no veil
  const tab = s.table ?? [1, 0, 0];
  return shell(s, R.back + glowOf(0.6, 1.25) + people + `<g transform="translate(${tab[1]} ${tab[2]}) scale(${tab[0]})">${R.mid}</g>` + glowOf(0.2, 0.85) + arm + lit(bl.hands, { dir: 1, moon: !f, amt: 0.7, sh: 16 }) + R.front + R.light + (s.ash ? PA.scraps(t - s.ash.t0, { mode: "fall", n: 15, seed: 5, k: k * 0.95, from: [60, 330, 1040, 1250], spread: 0.01, ...s.ash }) : ""));
};

// 29, 31, 32: toward the door. Everybody after the set's mid. Her glove holds his wrist: hands.under, his hand, hands.over (cover: her sleeve over both).
const manAt = (o, t, held) => { const b = junBody(o.pose, { k: o.k, head: o.head, t, seed: 1, light: o.light ?? -1, ...o.st, ...(held ? { far: { wrist: held, pose: "rest", side: 1, bend: 1, ...o.far } } : {}) }), h = junHead({ ...b.at.headAt, t, seed: 1, light: o.light ?? -1, ...o.hh, roll: b.at.headAt.roll + (o.roll ?? 0) }); return { b, back: h.back + b.back + b.front + h.front, hands: b.handsUnder + b.hands, h }; };
const ladyAt = (o, t) => { const b = linBody(o.pose, { k: o.k, head: o.head, t, seed: 2, light: o.light ?? -1, ...o.st }), h = linHead({ ...b.at.headAt, t, seed: 2, light: o.light ?? -1, braid: { side: "front" }, ...o.hh, roll: b.at.headAt.roll + (o.roll ?? 0) }); return { b, h, back: h.back + b.back + b.front + h.front, hands: b.handsUnder + (o.prop ? o.prop(b) : "") + b.hands }; };
const flames = (L, t) => L.filter((f) => f[2] > 6).map(([x, y, h], i) => PA.flame(x, y, h, { t: t + i * 0.37, seed: 3 + i })).join("");
FR.exit = (s, t) => {
  const R = RH.home("EXIT", t, s.room), L = { dir: s.dir ?? -1, amt: s.amt ?? 1, ...s.lit }, sh = (x, y, w) => R.shadowUnder(x, y, w); let bk = "", body = "";
  if (s.mother) { const m = parent("mother", s.mother.pose, { k: s.mother.k, head: s.mother.head, t, light: -1, ...s.mother.st, face: s.mother.face }); bk += lit(m.svg, { ...L, amt: 0.8 }); }
  const m = s.mei && MEI.bride(s.mei.state ?? "stand", { t, ...s.mei }), W = m && s.hold ? m.at.gloveL : null;
  if (m && !(s.mei.burn > 0.3)) bk += sh(m.at.foot[0], m.at.foot[1], s.mei.k * 2.4);
  const hold = W && s.hold.at ? s.hold.at(m.at) : W;
  const j = s.jun && manAt(s.jun, t, hold), l = s.lin && ladyAt(s.lin, t), jl = (v) => lit(v, L);
  const under = m ? m.hands.under : "", over = m ? m.hands.over : "", hasH = under || over;
  const her = m ? (hasH ? m.back + m.front : m.svg) : "";
  if (s.duo) { const d = duoTear({ t, light: -1, ...s.duo, ...(W && !s.duo.mei ? { mei: hold } : {}) }); body = her + under + jl(d.svg) + (s.duo.u < 0.45 ? over : ""); }
  else if (s.junFront) body = her + (j ? jl(j.back) + under + jl(j.hands) + over : under + over);
  else body = (j ? jl(j.back) : "") + her + (j ? under + jl(j.hands) + over : under + over);
  const linB = l ? lit(l.back + l.hands, { ...L, ...s.lin.lit }) : "";
  return shell(s, R.back + R.mid + bk + (s.linBehind ? linB : "") + body + (s.linBehind ? "" : linB) + (s.fly ? PA.flame(s.fly.x - 50, s.fly.y + 20, 170, { t, seed: 3, lean: -0.6 }) + PA.flame(s.fly.x - 100, s.fly.y - 5, 90, { t, seed: 5, lean: -0.8 }) + RX.oilLamp({ ...s.fly, t }).svg : "") + (s.flames ? flames(s.flames, t) : "") + (s.scraps ? PA.scraps(t - s.scraps.t0, { mode: "rise", n: 14, seed: 5, k: 230, glow: 1, ...s.scraps }) : "") + R.front + R.light + (s.over ?? ""));
};

// Lin alone, chest up (25, 28B, 30). lamp: { k, tilt } stands in her raised fist and lights the room.
FR.face = (s, t) => {
  const o = s.lin, R = RH.home("FACE", t, s.room), at = RX.oilLamp({ x: 0, y: 0, k: 300 }).at.grip.map((v) => v / 300);
  const b = linBody("bust", { k: o.k, head: o.head, t, seed: 2, light: s.dir ?? 1, ...o.st }), h = linHead({ ...b.at.headAt, t, seed: 2, light: s.dir ?? 1, braid: { side: "front" }, ...o.hh, roll: b.at.headAt.roll + (o.roll ?? 0) }), L = { dir: s.dir ?? 1, sh: 40, ink: Math.max(6, o.k * 0.02), ...s.lit };
  let lamp = "", halo = ""; if (s.lamp) { const g = b.at.near.grip, k = s.lamp.k, a = (s.lamp.tilt ?? 0) * Math.PI / 180, q = [at[0] * Math.cos(a) - at[1] * Math.sin(a), at[0] * Math.sin(a) + at[1] * Math.cos(a)]; lamp = RX.oilLamp({ x: g[0] - q[0] * k, y: g[1] - q[1] * k, k, ang: s.lamp.tilt ?? 0, t, wind: s.lamp.wind ?? 0, glow: 1 }).svg; }
  return shell(s, R.back + R.mid + lit(h.back + b.back + b.front + h.front, L) + (s.lamp ? lit(b.handsUnder, L) + lamp + lit(b.hands, { ...L, sh: 16 }) : lit(b.handsUnder + b.hands, { ...L, sh: 20 })) + R.front + R.light + (s.over ?? ""));
};
FR.meiclose = (s, t) => { const R = RH.home("MEICLOSE", t, s.room), m = MEI.bride("stand", { t, left: { pose: "none" }, right: { pose: "none" }, ...s.mei }); return shell(s, R.back + R.mid + m.svg + R.front + R.light + (s.scraps ? PA.scraps(t - s.scraps.t0, { mode: "rise", n: 12, seed: 4, k: 420, glow: 1, ...s.scraps }) : "")); };
FR.floor = (s, t) => { const R = RH.home("FLOOR", t, s.room), c = RC.ringFloor(s.s, s.o); return shell(s, R.back + R.mid + c.back + c.front + R.front + R.light); };
FR.slides = (s, t) => { const R = RH.home("LAMPSIDE", t, s.room), c = RC.ringSlides({ t, ...s.o }); return shell(s, R.back + R.mid + c.back + lit(c.front, { dir: 1, sh: 22 }) + R.front + R.light); };
// 34: his back; only she moves
FR.back = (s, t) => { const R = RH.home("BACK", t, s.room), d = duoBack({ t, ...s.duo }); return shell(s, R.back + R.mid + lit(d.svg, { dir: 1, moon: true, amt: 0.9, ink: 9 }) + R.front + R.light + PA.scraps(t - s.ash, { mode: "fall", n: 10, seed: 8, k: 330, from: [60, 300, 1040, 1200], spread: 0.01, tone: "red" })); };

// =====================================================================================================================================
// STATES: SHOT-SPEC typed into keys
// =====================================================================================================================================
const ST = {};
ST[35] = (t, x) => {
  const s = x.s, d = x.d, w = (n, f) => (x.word("L30", n) ?? x.t0 + f) - x.t0, say = w("Say", 1.6);
  const cam = seg(s, 0.75, 1.75), lift = go(s, say + 0.05, say + 0.5, 0.05), roll = -10 * lift;
  const f0 = Math.min(2.0, d * 0.52), fu = clamp((s - f0) / Math.max(0.8, d - f0)), fire = fu > 0 ? 0.02 + 0.98 * (0.5 * fu + 0.5 * ease(fu)) : 0;   // third: hand, smile, fire
  return { fr: "last", j: [664, 716], k: 412, push: lerp(2.15, 1.0, cam) + 0.06 * seg(s, 1.7, d), at: [540, 1000], dx: lerp(0, 0, cam), dy: lerp(-1010, 0, cam), table: [1.12, -40, -400], fire,
    jh: { look: [0, 0].map((v, i) => (s > 1.8 ? [0.0, 0.0][i] : [0.5, 0.75][i])) },
    lin: { roll, dx: -0.05 * lift, dy: -0.06 * lift, sh: 0.1 * Math.sin(s * 1.6), sway: slow(t, 0.3) * 0.4 },
    lh: { expr: ex(s, [[0, "relief"], [say, "worry"]], 0.3), talk: x.talk("L30", t), look: [lift, -0.15 * lift], yaw: lerp(35, 46, lift), blink: s > say ? blinks(t, 3) : 0 },
    ash: { t0: x.t0 - 3 } };
};

// 29: three slides to the door. She glides, he steps; his hand is under her sleeve; he looks back at Lin, who sits on the floor at the table and reaches.
ST[29] = (t, x) => {
  const s = x.s, d = x.d, ev = (d - 0.5) / 3, t0 = x.t0 + 0.25, g = MEI.glide(t, { t0, steps: 3, every: ev, step: 0.3 }), n = [0, 1, 2].reduce((a, i) => a + clamp((s - 0.25 - i * ev - 0.12) / 0.5), 0), k = 215, back = seg(s, 0.3, 0.8) * (1 - 0.0 * seg(s, d - 0.7, d - 0.3));
  const mx = 560 + g.dx * k, last = seg(s, 0.25 + 2 * ev, 0.6 + 2 * ev);
  return { fr: "exit", push: 0.95 + 0.05 * x.u, at: [540, 900], room: { dip: 0 },
    mei: { state: "glide", x: mx, y: 715, k, tilt: g.tilt, stops: g.stops, yaw: 14, look: [0.6, 0.1], left: { pose: "hold", cover: true } }, hold: {}, junFront: true,
    jun: { pose: "led", k: 212, head: [262, 760], st: { phase: n, stride: 0.3, lean: -2 * back }, hh: { yaw: lerp(140, 268, back), expr: "crying", tears: clamp(0.3 + s / d), blink: blinks(t, 1) } },
    lin: { pose: "bust", k: 300, head: [118, 1210], roll: -4 * seg(s, 1, 1.6), st: { near: { pose: "open", wrist: [330 + 30 * seg(s, 0.5, 1.3), 1330 - 60 * seg(s, 0.5, 1.3)] } }, hh: { yaw: 42, pitch: -10, expr: "hurt", tears: clamp(s / d + 0.2), look: [0.5, -0.5], blink: s < 0.5 ? 0 : blinks(t, 2) } } };
};
// 31: the door flies open, the mother stands in it with the open envelope. Mei and Jun between her and us; he turns his head to her.
ST[31] = (t, x) => {
  const s = x.s, d = x.d, open = go(s, 0, 0.2, 0.05), u = clamp((s - 0.08) / 0.55), turn = seg(s, 0.45, 0.8), mt = s > 0.85 ? step(s, 0.85) : 0;
  return { fr: "exit", push: 1.02 + 0.1 * x.u, at: [700, 760], room: { door: open, lampOn: false, lampFrom: [90, 900] },
    mother: { pose: "burst", k: 215, head: [846, 745], st: { u, sh: 0.15 * Math.sin(s * 9) }, face: { expr: "scream", talk: x.talk("L28", t), tears: 0.4, blink: blinks(t, 4) } },
    mei: { x: 495, y: 735, k: 204, stops: [x.t0 + 0.03, x.t0 + 1.02], yaw: 14 * mt, look: [mt, 0], left: { pose: "hold" } }, hold: {}, junFront: true,
    jun: { pose: "held", k: 205, head: [168, 790], st: { u: 0 }, hh: { yaw: lerp(18, 48, turn), expr: ex(s, [[0, "crying"], [0.35, "startled"]]), look: [lerp(0, 0.8, seg(s, 0.3, 0.45)), 0], blink: blinks(t, 1) } } };
};
// 32: A the lamp flies and bursts at her hem | B nearer: Lin tears him loose while Mei burns, smiling | C one spark stays on his cuff
ST[32] = (t, x) => {
  const s = x.s, d = x.d, a = 0.95, c = d - 0.62, burn = 0.02 + 0.73 * clamp((s - 0.36) / (c - 0.36)), F = clamp((s - 0.34) / 0.3), room = { door: 1, lampOn: false, lampFrom: s < 0.34 ? [lerp(-60, 560, s / 0.34), lerp(700, 1450, s / 0.34)] : undefined, lamp: s < 0.34 ? 1 : 0, fire: F, fireAt: [640, 1560] };
  if (s >= c) return { fr: "cuff", s: s - c + 0.3, push: 1 + 0.05 * (s - c) / 0.62 };
  const mei = { x: 755, y: 700, k: 205, burn: s < 0.36 ? 0 : burn, look: [s < 0.5 ? -0.3 : -0.8, 0], stops: [x.t0 + 0.36], left: { pose: "hold" } };
  const p = clamp(s / 0.34), hx = 660, hy = 1590, fly = s < 0.34 ? { x: lerp(-120, hx, p), y: lerp(760, hy, p) - 260 * Math.sin(Math.PI * p) * (1 - p * 0.4), k: 250, ang: 25 + 330 * p, tilt: 0.4 } : null;
  const pop = F * (1 - 0.55 * seg(s, 0.7, 1.3)), fl = F > 0 ? [-250, -170, -95, -20, 50, 130, 215, 290].map((dx, i) => [hx + 60 + dx * (0.4 + 0.6 * F), 1630 + 14 * Math.sin(i * 2.4), (170 + 190 * hash(i * 3.3)) * pop]) : null;
  const mother = { pose: "burst", k: 200, head: [985, 740], st: { u: 1 }, face: { expr: "fallen", tears: 0.6 } }, base = { fr: "exit", mother, junFront: true, room, mei, hold: {}, flames: fl, lit: F > 0.3 ? { dir: 1, col: E.flame } : {}, dir: 1, scraps: F > 0 ? { t0: x.t0 + 0.4, from: [480, 1150, 900, 1600] } : null };
  if (s < a) return { ...base, push: 0.94 + 0.05 * s, at: [540, 860], fly, jun: { pose: "held", k: 205, head: [430, 770], st: { u: 0, lean: -4 * F }, hh: { yaw: 40, expr: "startled", look: [0.7, 0.8 * F], blink: 0 } },
    lin: { pose: "throw", k: 205, head: [lerp(95, 185, seg(s, 0.35, 0.95)), 800], st: { u: clamp(0.62 + s * 1.1) }, hh: { yaw: 40, expr: "rage", look: [0.7, 0.3] } }, linBehind: true };
  const u = clamp((s - a) / (c - a - 0.05));
  return { ...base, push: 1.24 + 0.04 * u, at: [560, 830], dx: lerp(0, 150, ease((u - 0.35) / 0.5)), dy: 60, duo: { x: 500, y: 770, k: 205, u, lin: { expr: "rage" }, jun: { expr: "startled", look: [0.6, 0.2] } } };
};
FR.cuff = (s, t) => { const c = RC.cuffSpark({ t: s.s, glow: 1 }), R = RH.home("MEICLOSE", t, { lampOn: false, lamp: 0, fire: 0.45, fireAt: [900, 1900] }); return shell(s, R.back + R.mid + c.back + lit(c.front, { dir: 1, col: E.flame }) + R.front + R.light + PA.scraps(s.s + 1.4, { mode: "rise", n: 9, seed: 11, k: 330, glow: 1, from: [200, 1300, 1000, 1900] })); };

// 25: HOLD. The living eye and the painted one; a very small no; a tear
ST[25] = (t, x) => {
  const s = x.s, d = x.d, k = 780;
  return { fr: "face", push: 1 + 0.02 * x.u, at: [540, 960], room: { side: "shelf" }, dir: -1, lit: { rim: 0.5 }, lin: { k, head: [548, 1000], roll: 0, st: { paper: { arm: 1, body: 0.55 } }, hh: { yaw: 11, expr: "no", paper: 0.5, from: "right", shake: clamp((s - 0.35) / 0.95), tears: clamp(0.15 + s / d * 0.9), look: [0.35, 0.05], blink: 0 } } };
};
// 26: the camera and the kneeling man of shot 12, with a dead woman in Lin's place. Lin behind the table: no.
FR.two = (s, t) => SH.two(s.two);
ST[26] = (t, x) => {
  const s = x.s, d = x.d, V = SH.TWO, [jx, jy, jk] = V.jun, [wx, wy, wk] = V.woman, [lx, ly, lk] = V.linBehind, me = (x.word("L23", "marry") ?? x.t0 + 1.6) - x.t0, a = seg(s, 0.2, 0.75), n = seg(s, 0.5, 0.9);
  const J = SH.jun("kneel", { head: [jx, jy], k: jk, t, u: 1, beg: a, lean: tk(s, [[0, 0], [0.7, 5], [me, 4], [me + 0.35, 8], [d, 7]]), sh: 0.12 * Math.max(0, Math.sin(s * 7)), near: { pose: "palmUp", ring: false } }, { expr: "plead", look: [0.6, -0.8], talk: x.talk("L23", t), tears: clamp(0.25 + s / d * 0.8), blink: blinks(t, 1) });
  const L = SH.lin("stand", { head: [lx, ly], k: lk, t, lean: tk(s, [[0, 0], [0.9, 3], [d, 2]]), sh: 0.3 * n, near: { pose: "stop", mix: n, wrist: [lx + 0.72 * lk, ly + 0.8 * lk], ang: -78, ring: true }, paper: { arm: 1, body: 0 } }, { yaw: 12, expr: "no", paper: 0.5, from: "right", tears: 0.8, shake: clamp((s - 0.6) / 1), look: [-0.2, 0.3], blink: 0 });
  const nod = step(s, 0.35), n2 = step(s, me - 0.1);
  const m = MEI.bride("stand", { x: wx + 48, y: wy, k: wk, t, yaw: -20, pitch: 13 * nod + 5 * n2, roll: 5 * nod + 5 * n2, look: [-1, 1], stops: [x.t0 + 0.52, x.t0 + me + 0.07], left: { pose: "offer", to: [648, 1088] } });
  return { fr: "two", two: { t, ...V.push(x.u), room: { dip: 0.25 }, behind: [{ svg: L.svg, dir: 1 }], front: [{ svg: m.svg, dir: -1, sh: 20, feet: [[m.at.foot[0], m.at.foot[1], 2.4 * wk]] }, { svg: J.svg, dir: 1, feet: [[jx + 60, 1838, 330]] }] } };
};
// 27: her face crumples like a letter in a fist, stays, smooths out softer; one painted tear
ST[27] = (t, x) => {
  const s = x.s, a = (x.word("L24", "nobody") ?? x.t0 + 1.6) - x.t0, c = tk(s, [[a, 0], [a + 0.8, 1], [a + 1.0, 1], [a + 2.0, 0.06]]);
  return { fr: "meiclose", push: 1 + 0.05 * x.u, at: [540, 960], room: { dip: 0.45 * seg(s, a, a + 0.25) * (1 - seg(s, a + 0.5, a + 0.9)) }, mei: { x: 540, y: 975, k: 640, crumple: c, roll: -5 * step(s, a + 1.75), look: [0, lerp(0.25, 0, step(s, 0.3))], stops: [x.t0 + 0.45, x.t0 + a + 1.95], tear: seg(s, a + 1.35, a + 2.1) } };
};
// 28: A the ring slides off by itself, onto the glove | B the colour comes back
ST[28] = (t, x) => {
  if (x.framing !== "B") { const L = x.f1 - x.f0; return { fr: "slides", push: 1 + 0.04 * x.s / L, room: {}, o: { dy: 170, u: clamp((x.s - 0.05) / (L - 0.12)) } }; }
  const s = t - x.f0, p = 0.5 * (1 - ease((s - 0.1) / 1.15)), g = seg(s, 0.2, 0.85), o = seg(s, 0.95, 1.5);
  return { fr: "face", push: 1.02 + 0.03 * s, at: [540, 900], room: { side: "shelf" }, dir: 1, lin: { k: 440, head: [530, 910 + 14 * g - 26 * g * (1 - o * 0.6)], roll: -4 * g + 3 * o, st: { lean: -3 * g + 2 * o, sh: 0.9 * g * (1 - o), paper: { arm: p * 2, body: p }, near: { pose: "flat", wrist: [400, 1420 - 10 * g], ang: -28 } }, hh: { yaw: 14, pitch: -5 * g + 4 * o, expr: ex(s, [[0, "numb"], [0.3, "fright"], [1.0, "relief"]], 0.35), talk: 0.75 * g * (1 - o), paper: p, from: "right", tears: 0.8, look: [0.15, -0.1], blink: 0 } } };
};
// 30: she steps in from the left with the lamp in her fist; the last 0.3 s it goes forward
ST[30] = (t, x) => {
  const s = x.s, d = x.d, i = go(s, 0, 0.45, 0.05), th = ease((s - d + 0.32) / 0.32), wind = seg(s, d - 0.62, d - 0.34), hx = lerp(270, 620, i) - 40 * wind + 40 * th, k = 430, sw = Math.sin(s * 6.5) * (1 - th);
  const F = [hx - 1.02 * k - 0.1 * k * wind + 14 * sw, 700 - 40 * wind + 8 * Math.cos(s * 6.5)], w = [lerp(F[0], hx + 0.02 * k, th), lerp(F[1], 590, th) - 60 * Math.sin(Math.PI * th)];
  return { fr: "face", push: 1 + 0.05 * x.u + 0.05 * th, at: [540, 900], room: { side: "door", lampOn: false, lampFrom: [w[0], w[1] - 130] }, dir: -1, lamp: { k: 340, tilt: 7 * sw - 14 * wind + 40 * th }, lin: { k, head: [hx, 930 + 10 * Math.abs(Math.sin(i * 6.28))], roll: 4 * th - 3 * wind, st: { lean: 3 * i - 4 * wind + 12 * th, near: { pose: "grip", wrist: w, side: 1, bend: -1, ang: -80 + 40 * th } }, hh: { yaw: 32, expr: ex(s, [[0, "hurt"], [0.12, "rage"]], 0.15), talk: x.talk("L27", t), tears: 0.5, look: [0.6, 0], blink: 0 } } };
};
// 33: A the smile burns from both sides, curls, is gone | B the ring falls
ST[33] = (t, x) => {
  if (x.framing !== "B") { const u = x.s / (x.f1 - x.f0); return { fr: "meiclose", push: 1 + 0.04 * u, room: { lampOn: false, lamp: 0, fire: 1 - 0.7 * u }, mei: { x: 540, y: 975, k: 640, burn: lerp(0.8, 0.995, u) }, scraps: { t0: x.t0 - 0.6, from: [200, 700, 880, 1500] } }; }
  const s = t - x.f0; return { fr: "floor", push: 1.02 + 0.05 * seg(s, 0, 1.6), at: [540, 1150], room: { after: 1, fire: 0.25 * (1 - seg(s, 0, 0.8)) }, s: (s + 0.02) * Math.max(1, 1.75 / (x.f1 - x.f0 - 0.45)), o: {} };
};
ST[34] = (t, x) => {
  const s = x.s, d = x.d, e = seg(s, 0, 0.55), sw = slow(s, 0.32) * 0.5;
  return { fr: "back", push: 1.0 + 0.05 * x.u, at: [560, 860], room: { after: 1, lampOn: false, lamp: 0 }, ash: x.t0 - 3, duo: { x: 430, y: 800, k: 420, sway: 0, junBody: { t: 0, breath: 0 }, jun: { t: 0 }, linBody: { sh: 0.35 * e + 0.12 * Math.sin(s * 2.4) }, lin: { expr: "relief", talk: x.talk("L29", t), droll: 3 * sw - 3 * e, dx: 48, dy: 8 * sw - 10 } } };
};

export const HAS = [25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35];
export const stateOf = (shot, t, x) => ST[shot](t, x);
export const frame = (s, t) => FR[s.fr](s, t);
export const draw = (shot, t, x) => frame(stateOf(shot, t, x), t);

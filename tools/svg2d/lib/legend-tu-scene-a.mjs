// The doll in the hut: THE FILM, shots 1-18 (the merry evening, she comes back, the fire, the relief) + the TABLE and HEARTH pictures the whole film shares. SA (Opus 5.6), 23 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, people, light). x = the board's kit (board.mjs header). The board does mood, grade, vignette, grain, captions.
//   For SB:  import { tableFrame, hearthFrame, tk, seg, go, ex, ease, looseBits } from "./legend-tu-scene-a.mjs";      PP.resetIds() is yours, once per frame.
//   tableFrame(st) -> svg.  ONE camera for 1, 11, 16, 20, 32. Without options it IS frame 0 (both men laugh, his spoon in her mouth). st = {
//     t, room 0..4 (how empty, TH stage), set: { ...more TH.hut("TABLE") options }, things: "default" | false | (R) => svg, shake 0..1 (a knock),
//     z, at: [x, y], dx, dy     push of the whole picture about a point
//     master: { ... } | null, second: { ... } | null     merged over the frame-0 call of PP.person (hands: L / R merged one by one; hands: null = both off); dolls: true = both as straw dolls (sack faces, cloth mittens, straw cuffs, no idle); dollFace: { ...sackFace options }
//     doll: { ... } | null      merged over the frame-0 call of doll() (body, neck, L, R merged one by one); dollOver: true = she is drawn over the table edge too
//     mid: { ... } | null       a PERSON in her seat (16: the boy): PP.person options + who (default "boy")
//     fore: { ... } | null      the boy in front of us, back to us, low (11): PP.person options
//     spoon: { x, y (grip), ang, len, load, bitten } | null | undefined (= in the master's near hand, tip in her mouth)     spoonOver: false = under the hands
//     paint: (fn) => svg   draws her in other colours (inMood);  extra: svg   right under her hands (a thing she holds);  behind: (q) => svg   after the set;  over: (q) => svg   on top of everything but the light;  q = { R, D (doll's at), m, s, b, f (their at) } }
//   hearthFrame(st) -> svg.  st = { t, fire 0..1, set: {}, between: (R) => svg (she stands here: after the back flames), front: (R) => svg (people at the front edge), z, at, dx, dy }
//   tk(t, [[time, value | [..]], ...]) eased track;  seg(t, a, b) eased 0..1;  go(t, a, b, over) with one small settle;  ex(t, [[time, expr], ...], dur) expression changes;  looseBits(...) seeded flying straw.
// Pure functions of their numbers. No random, no clock.
// ===================================================================
import * as TU from "./legend-tu-look.mjs";
import * as TP from "./legend-tu-plan.mjs";
import * as TH from "./legend-tu-hut.mjs";
import * as TY from "./legend-tu-yard.mjs";
import * as TR from "./legend-tu-props.mjs";
import * as PP from "./legend-tu-people.mjs";
import { doll, sackHead, mitt, strawTube, sackFace, looseStraw, lumpAt } from "./folklore/cast/tuntschi.mjs";
const { M, E, INK, clamp, lerp, mix, uid } = TU, V = TP.VIEWS, D2R = Math.PI / 180, f1 = (v) => Math.round(v * 10) / 10;
const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 4.1) * 43758.5453; return s - Math.floor(s); };

// ---------------------------------------------------------------- time
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
export const go = (t, a, b, over = 0.06) => { const u = (t - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
export function ex(t, K, dur = 0.2) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const d = K[i][2] ?? dur, u = (t - K[i][0]) / d; return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const hz = (t, f, ph = 0) => Math.sin(t * f * Math.PI * 2 + ph);
const pulse = (t, a, d) => (t < a || t > a + d ? 0 : 1 - (t - a) / d);          // 1 at a, 0 at a + d
const push = (s, body) => { const z = s.z ?? 1; return z === 1 && !s.dx && !s.dy ? body : `<g transform="${TP.push(z, s.at ?? [540, 960], s.dx ?? 0, s.dy ?? 0)}">${body}</g>`; };
const hands = (a, b) => (b === null ? {} : { ...a, ...(b ?? {}), ...(a?.L || b?.L ? { L: b?.L === null ? undefined : { ...(a?.L ?? {}), ...(b?.L ?? {}) } } : {}), ...(a?.R || b?.R ? { R: b?.R === null ? undefined : { ...(a?.R ?? {}), ...(b?.R ?? {}) } } : {}) });
const clean = (h) => Object.fromEntries(Object.entries(h).filter(([, v]) => v));

// ---------------------------------------------------------------- shared small things
const who = (w, base, o) => { const p = PP.person(w, { ...base, ...o, hands: clean(hands(base.hands, o.hands)) }); if (typeof process !== "undefined" && process.env.SA_MISS) for (const [k, v] of Object.entries(p.miss ?? {})) if (v > 12) console.error("MISS", w, k, Math.round(v)); return p; };
const pth = (d, c, a = 1) => `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${f1(a * 10) / 10}"` : ""}/>`;
const ln = (d, w, c, a = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${f1(a * 10) / 10}"` : ""}/>`;
const inkd = (d, c, w = 6) => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`;
const pt = (p) => `${f1(p[0])} ${f1(p[1])}`, poly = (l) => "M" + l.map(pt).join("L") + "Z";
const clipTo = (d, body, rule = "") => { const id = uid("s"); return `<clipPath id="${id}"><path d="${d}"${rule ? ` clip-rule="${rule}"` : ""}/></clipPath><g clip-path="url(#${id})">${body}</g>`; };
// the wooden spoon really IN her painted mouth: a small dark gap in the cloth, the tip goes under the upper lip. at = the head's at, k its size, g 0..1 how far the gap is pressed open
function inMouth(at, k, sp, t, g = 1) {
  const c = at.pr(0, -30), rx = 0.17 * k, ry = 0.085 * k * g + 2, up = [], lo = []; for (let i = 0; i <= 10; i++) { const u = i / 10 * 2 - 1, q = Math.sqrt(Math.max(0, 1 - u * u)), n = (rnd(i, 21) - 0.5) * 0.02 * k; up.push([c[0] + u * rx, c[1] - q * ry * 0.75 + n - 0.02 * k * u * u]); lo.push([c[0] + u * rx, c[1] + q * ry * 1.1 - n - 0.02 * k * u * u]); }
  const hole = poly([...up, ...lo.slice().reverse()]), hide = poly([...up, [c[0] + rx + 0.3 * k, c[1] - 0.35 * k], [c[0] - rx * 0.6, c[1] - 0.35 * k]]);
  let fr = ""; for (let i = 1; i < 10; i++) fr += `M${pt(up[i])}l${f1((rnd(i, 5) - 0.5) * 0.03 * k)} ${f1((0.02 + 0.03 * rnd(i, 6)) * k)}`;
  return inkd(hole, E.mouth, 0.02 * k) + clipTo(`M-400 -400H1500V2400H-400Z${hide}`, TR.spoon({ t, ...sp }).svg, "evenodd") + ln(fr, 0.018 * k, INK) + ln(fr, 0.009 * k, M.sackL) + ln("M" + up.map(pt).join("L"), 0.03 * k, M.paint);
}
// a thing or a person nearer to the lamp than the room: draws fn() with a part u of another mood's colours, then sets the shot's own mood back
const inMood = (x, m, u, fn) => { TU.mood(x.mood, m, u); const s = fn(); TU.mood(x.mood, x.moodB, x.moodU); return s; };
// spoon from the grip to a point its tip reaches: the grip lies 30 % from the handle's end
const spoonTo = (g, tip) => ({ x: g[0], y: g[1], ang: Math.atan2(tip[1] - g[1], tip[0] - g[0]) / D2R, len: Math.hypot(tip[0] - g[0], tip[1] - g[1]) / 0.7 });

// ---------------------------------------------------------------- flying straw: seeded stalks thrown from a point. a = age in seconds, each stalk lands or leaves the frame
export function looseBits({ x, y, n = 40, a = 0, seed = 1, v = 900, g = 900, up = 0.4, dir = 0, spread = Math.PI, len = [40, 120], w = 7, drag = 1.6 } = {}) {
  if (a <= 0) return ""; let s = "";
  for (let i = 0; i < n; i++) { const an = dir + (rnd(i, seed) - 0.5) * 2 * spread, sp = v * (0.35 + 0.9 * rnd(i, seed + 1)), k = (1 - Math.exp(-drag * a)) / drag, px = x + Math.cos(an) * sp * k, py = y + (Math.sin(an) - up) * sp * k + 0.5 * g * a * a * (0.4 + 0.6 * rnd(i, seed + 2)); if (px < -160 || px > 1240 || py > 2050 || py < -160) continue;
    const near = rnd(i, seed + 5) > 0.8 ? 1.9 : 1, L = lerp(len[0], len[1], rnd(i, seed + 3)) * near; s += TR.strawBit(px, py, L, (rnd(i, seed + 4) * 360 + a * 500 * (rnd(i, seed + 6) - 0.5)), w * near, [M.straw, M.strawL, M.strawS][i % 3]); }
  return s;
}

// =====================================================================================================================================
// TABLE: one camera for 1, 11, 16, 20, 32
// =====================================================================================================================================
const P = (view, w) => { const [x, y, k] = V[view].people[w]; return { x, y, k }; };
export function tableFrame(st = {}) {
  const t = st.t ?? 0, v = V.TABLE, light = { from: v.lamp, col: E.lampPool, a: 0.18, ...st.light };
  const R = TH.hut("TABLE", { t, stage: st.room ?? 0, shake: st.shake ?? 0, ...(st.things === undefined || st.things === "default" ? {} : { things: false }), ...st.set });
  // she
  let D = null; const d0 = st.doll;
  if (d0 !== null && !st.mid) { const o = d0 ?? {}; D = (st.paint ?? ((f) => f()))(() => doll({ stage: 1, x: 540, y: 650, k: 300, t, open: 0, light: { side: 1 }, ...o, body: { x: 540, y: 1000, h: 760, w: 178, ...o.body }, neck: { w: 60, ...o.neck }, L: o.L === null ? undefined : { at: [392, 1486], ang: 96, via: [[352, 1300]], ...o.L }, R: o.R === null ? undefined : { at: [690, 1486], ang: 84, via: [[728, 1300]], ...o.R } })); }
  // the spoon: grip in his hand, tip in her mouth
  const mouth = D ? D.at.mouth : [540, 730], sp = st.spoon === undefined ? spoonTo([368, 912], D ? D.at.pr(16, -10) : mouth) : st.spoon, inM = st.spoon === undefined && D && st.gap !== 0;
  const dollMan = (w) => (st.dolls ? { doll: true, strawCuffs: true, idle: 0, shake: 0, headArt: (a) => sackFace(a, { who: w, eyes: "paint", light: { side: 1 }, ...st.dollFace, ...st[w]?.face }) } : {});
  const m = st.master === null ? null : who("master", { ...P("TABLE", "master"), t, yaw: 20, headYaw: 32, pitch: -7, roll: 3, lean: 5, expr: "laugh", shake: 0.7, table: v.tableBack, light, ...dollMan("master"), hands: { L: { at: sp ? [sp.x, sp.y] : [390, 850], z: 1.05, pose: "grip", aim: [0.8, -0.6, 0.1], swing: 35 }, R: { at: [470, 1130], z: 0.1, over: false, aim: [1, 0.35, 0] } } }, st.master ?? {});
  const s = st.second === null ? null : who("second", { ...P("TABLE", "second"), t, yaw: -16, headYaw: -34, pitch: -4, roll: -5, lean: -6, expr: "laugh", shake: 0.7, table: v.tableBack, light, ...dollMan("second"), hands: { L: { at: [668, 1062], z: 0.9, pose: "relax", aim: [-0.75, 0.6, 0.2], pole: [0.5, 1, 0.5] } } }, st.second ?? {});
  const b = st.mid ? who(st.mid.who ?? "boy", { ...P("TABLE", "mid"), t, table: v.tableBack, light }, st.mid) : null, fo = st.fore ? who("boy", { x: 540, y: 1560, k: 330, t, yaw: 180, legs: false, light }, st.fore) : null;
  const q = { R, D: D?.at, doll: D, m: m?.at, s: s?.at, b: b?.at, f: fo?.at, spoon: sp }, spoon = sp ? (inM ? inMouth(D.at, st.doll?.k ?? 300, sp, t, st.gap ?? 1) : TR.spoon({ t, ...sp }).svg) : "", things = typeof st.things === "function" ? st.things(R) : R.things;
  const body = R.back + (st.behind?.(q) ?? "") + (m ? m.back + m.front : "") + (s ? s.back + s.front : "") + (b ? b.back + b.front : "") + (D ? D.back + D.body + D.arms + D.neck + D.head : "") + R.table + things + (st.extra ?? "") + (D ? D.hands : "") + (b ? b.hands : "") + (st.spoonOver === false ? spoon : "") + (s ? s.hands : "") + (st.spoonOver === false ? "" : spoon) + (m ? m.hands : "") + (fo ? fo.back + fo.front + fo.hands : "") + (st.over?.(q) ?? "") + R.front + R.light;
  return push(st, body);
}
export function hearthFrame(st = {}) {
  const R = TH.hut("HEARTH", { t: st.t ?? 0, ...(st.fire === undefined ? {} : { fire: st.fire }), ...st.set });
  return push(st, R.back + (st.between?.(R) ?? "") + R.table + R.things + R.front + (st.front?.(R) ?? "") + R.light);
}

// ---------------------------------------------------------------- the shots
const SHOT = {};
const wsec = (x, id, n) => x.word(id, n) - x.t0;          // a word's time inside the shot
// 1: the thumbnail: the lump goes down
SHOT[1] = (t, x) => {
  const s = x.s, w2 = wsec(x, "L01", "swallowed.") - 0.08, l1 = s < 0.78 ? tk(s, [[0, 0.46], [0.1, 0.48], [0.44, 0.72], [0.78, 1.02]]) : null, l2 = s > w2 && s < w2 + 0.6 ? seg(s, w2, w2 + 0.6) : null, jolt = 6 * pulse(s, 0.74, 0.2) + 3 * pulse(s, w2 + 0.56, 0.16), sh = hz(s, 3.3), sh2 = hz(s, 3.3, -0.9);
  return tableFrame({ t, z: tk(s, [[0, 1], [x.d, 1.055]]), at: [540, 900], gap: 1, shake: 0.35 * pulse(s, 0.74, 0.2),
    doll: { x: 540 + 4 * sh, y: 650 + jolt + 2 * Math.abs(sh2), roll: 1.6 * sh2, wind: 11 * hz(s, 3.3, -1.5), body: { y: 1000 + jolt * 0.8 }, neck: { w: 62, lump: l1 ?? l2, lumpK: l1 !== null ? 1.75 : 0.85 } },
    master: { headYaw: 32 + 2 * sh, pitch: -9 + 3 * sh2 }, second: { roll: -6 + 1.5 * sh2, pitch: -6 + 3 * sh } });
};
// 2: the only one who saw it
SHOT[2] = (t, x) => {
  const s = x.s, v = V.BOY, R = TH.hut("BOY", { t }), out = seg(s, 0.25, 0.8), o = { t, expr: "laugh", shake: 1, legs: false, pitch: -8 }, dy = 40 * seg(s, 0.35, 0.95), g = [800, 1190 + dy], sp = { x: g[0], y: g[1], ang: 212 + 10 * out, len: 330, load: "soup" };
  const b = who("boy", { ...P("BOY", "boy"), t, table: v.tableBack, light: { from: [560, 620], col: E.lampPool, a: 0.14 }, a: 1, expr: "grinOut", out, look: [0, -0.1 - 0.15 * out], blink: 0, idle: 0.4, shake: 0.35 * (1 - out), hands: { R: { at: g, z: 1.1, pose: "grip", aim: [-0.7, -0.6, 0.1], swing: 30 } } }, {});
  return push({ z: tk(s, [[0, 1], [x.d, 1.045]]), at: [540, 830] }, R.back + PP.shadowMan("master", { ...o, x: 175, y: 520 + 9 * hz(s, 3.3), k: 340, yaw: 84 }) + PP.shadowMan("second", { ...o, x: 905, y: 500 + 9 * hz(s, 3.3, 1.4), k: 340, yaw: -84 }) + b.back + b.front + R.table + R.things + TR.spoon({ t, ...sp }).svg + b.hands + R.front + R.light);
};
// 3: only the handle comes back
SHOT[3] = (t, x) => {
  const s = x.s, ck = 0.75, R = TH.hut("WALL", { t }), tug = (a) => tk(s, [[a, 0], [a + 0.12, 1], [a + 0.27, 0]]), pull = tug(0.1) + 1.25 * tug(0.4) + (s >= 0.66 && s < ck ? 1.3 * seg(s, 0.66, ck) : 0), off = s >= ck ? go(s, ck, ck + 0.2, 0.12) : 0, head = 15 * pull - (s >= ck ? 20 * Math.exp(-(s - ck) * 9) * Math.cos((s - ck) * 26) : 0), jolt = s >= ck ? 10 * pulse(s, ck, 0.12) : 0;
  const D = doll({ stage: 1, x: 590 - head, y: 860 + head * 0.25, k: 740, t, roll: -2 - head * 0.12, open: 0, wind: -head, light: { side: 1 }, body: { x: 590, y: 1660, h: 700, w: 430 }, neck: { w: 150 }, L: null, R: null });
  const tip0 = D.at.pr(14, -14), g = s < ck ? [250 - 26 * pull, 1330 + 14 * pull] : [lerp(224, 140, off), lerp(1344, 1400, off)], sp = s < ck ? spoonTo(g, tip0) : { x: g[0], y: g[1], ang: lerp(-42, -83, off), len: lerp(760, 1080, off), bitten: true };
  const m = who("master", { x: -400, y: 800, k: 560, t, yaw: 30, headYaw: 40, legs: false, light: { from: [900, 300], col: E.lampPool, a: 0.16 }, idle: 0.3, hands: { L: null, R: { at: g, z: 1.2, pose: "grip", aim: [0.8, -0.55, 0.1], swing: 20 } } }, {});
  // the thread that hangs from her seam, two splinters
  const c = D.at.pr(33, -14), sw = 16 * Math.sin(s * 5) * Math.exp(-s * 0.6) + head, thr = `M${pt(c)}C${f1(c[0] + 26)} ${f1(c[1] + 60)} ${f1(c[0] - 14 + sw)} ${f1(c[1] + 110)} ${f1(c[0] + 10 + sw * 1.6)} ${f1(c[1] + 190)}`, a = s - ck, chips = a > 0 ? [[-260, -520, 74, 900], [120, -640, 52, -700], [-420, -200, 40, 500]].map(([vx, vy, l, r], i) => TR.strawBit(tip0[0] - 40 + vx * a, tip0[1] + vy * a + 1100 * a * a, l, 40 * i + r * a, 15, i ? M.spoonL : M.spoon)).join("") : "";
  const crumbs = a > 0 && a < 0.7 ? looseBits({ x: tip0[0] - 30, y: tip0[1], n: 12, a, seed: 4, v: 700, len: [10, 24], w: 8 }) : "";
  return push({ z: tk(s, [[0, 1], [x.d, 1.04]]), at: [540, 1000], dx: jolt, dy: -jolt * 0.5 }, R.back + D.back + D.body + D.neck + D.head + ln(thr, 11, INK) + ln(thr, 5.5, M.seam) + (s < ck ? inMouth(D.at, 740, sp, t, 0.9 + 0.12 * pull) : TR.spoon({ t, ...sp }).svg) + m.back + m.front + m.hands + chips + crumbs + R.table + R.things + R.front + R.light);
};
// 4: her hand knocks by itself
SHOT[4] = (t, x) => {
  const s = x.s, v = V.BOWL, kn = x.knocks, K = kn.map((k) => k - x.t0), jump = 11 * x.knock, l3 = K[K.length - 1], R = TH.hut("BOWL", { t, things: false, shake: x.knock * 0.6 });
  let lift = 0; for (const k of K) lift = Math.max(lift, s < k ? seg(s, k - 0.2, k - 0.07) * (1 - ((s > k - 0.07 ? (s - k + 0.07) / 0.07 : 0)) ** 2) : 0);
  const up0 = seg(s, 0, 0.1) * 0.25, talk = x.talk("L02", t), lm = tk(s, [[l3 + 0.12, 0.98], [l3 + 0.5, 0.12]]), look = tk(s, [[l3 + 0.1, [0, 0]], [l3 + 0.42, [-0.75, -1.15]]]);
  const bowl = [560, 1430 - jump], hy = 1448 - 92 * Math.max(lift, s < K[0] - 0.2 ? up0 * 0 : 0), hx = 812 + 10 * lift;
  const D = doll({ stage: 1, x: 540, y: 690 + 3 * x.knock, k: 385, t, roll: -2 + 5 * seg(s, l3 + 0.1, l3 + 0.6), look, open: 0, light: { side: 1 }, body: { x: 540, y: 1015, h: 800, w: 235 }, neck: { w: 84, lump: s > l3 + 0.12 && s < l3 + 1.3 ? lm : null, lumpK: 0.8 }, L: { at: [300, 1560], ang: 90, via: [[310, 1300]], hk: 185 }, R: { at: [hx + 60, hy - 84], ang: 122, via: [[850, 1130], [930, 1250]], pose: "flat", hk: 185 } });
  // the painted smile bulges once from inside with the word
  const c = D.at.pr(0, -30), b = talk > 0 ? talk : 0, bulge = b > 0.02 ? `<ellipse cx="${f1(c[0])}" cy="${f1(c[1] - 6)}" rx="${f1(96 + 14 * b)}" ry="${f1(52 * b)}" fill="${M.sackL}" opacity=".55"/>` + ln(`M${f1(c[0] - 104)} ${f1(c[1] - 14)}Q${f1(c[0])} ${f1(c[1] + 62 * b + 14)} ${f1(c[0] + 104)} ${f1(c[1] - 14)}`, 15, M.paint) : "";
  const pot = [235, 1255], q = 5 * x.knock * hz(s, 21);
  return push({ z: tk(s, [[0, 1], [x.d, 1.04]]), at: [540, 1150], dy: 3 * x.knock }, R.back + D.back + D.body + D.armL + D.neck + D.head + bulge + R.table + TR.contact({ x: pot[0], y: 1468, w: 190, h: 34, a: 0.5 }) + TR.pot({ x: pot[0], y: pot[1] - jump * 0.4, r: 175, fill: 0.8, steam: 1, t }).svg + TR.contact({ x: 560, y: 1590, w: 200, h: 34, a: 0.5 }) + TR.spoon({ x: bowl[0] - 150 + q, y: bowl[1] - 78, ang: 48 + q, len: 300 }).svg + TR.bowl({ x: bowl[0], y: bowl[1], r: 205, fill: 0, rot: 1.4 * x.knock }).svg + D.armR + D.handR + R.front + R.light);
};
// 5: she drinks the pot, the smile rips
SHOT[5] = (t, x) => {
  const s = x.s, R = TH.hut("WALL", { t }), B = x.framing === "B", sb = t - x.f0, men = seg(s, 0.9, x.d - 0.4);
  const man = (w, X, d) => { const p = who(w, { x: X + d * 170 * men, y: 860 - 30 * men, k: 235, t, yaw: d < 0 ? 60 : -60, expr: ex(s, [[0, "stopped"], [0.7, "afraid"], [1.6, "terror"]], 0.4), legs: false, look: [-d, -0.2], light: { from: [540, 700], col: E.lampPool, a: 0.1 } }, {}); return p.svg; };
  if (!B) {
    const beat = 0.42, gs = (s - 0.35) / beat, i = Math.floor(gs), u = gs - i, on = s > 0.35, gulp = on ? tk(u, [[0, 0], [0.9, 1]]) : null, open = 0.06 + (on ? 0.05 * clamp(gs) + 0.05 * tk(gs, [[1, 0], [1.25, 1]]) + 0.08 * tk(gs, [[2, 0], [2.25, 1]]) + 0.09 * tk(gs, [[3, 0], [3.25, 1]]) + 0.06 * tk(gs, [[4, 0], [4.25, 1]]) : 0), nod = on ? 6 * Math.sin(Math.PI * clamp(u * 2)) : 0;
    const in0 = go(s, -0.1, 0.32, 0.05), pr = [452 - 4 * hz(s, 1.2), lerp(800, 690, in0)], tilt = lerp(20, 74, seg(s, 0, 0.4)) + 7 * seg(s, 1, 2.4) + 1.2 * hz(s, 2.4);
    const pot = TR.pot({ x: pr[0], y: pr[1], r: 200, tilt, fill: 0.9 - 0.3 * s / 2.6, t, steam: 0.6 }), topE = [pot.at.earL, pot.at.earR].sort((a, b) => a[1] - b[1])[0];
    const D = doll({ stage: 1, x: 560, y: 1115 + nod, k: 550, t, roll: 5, pitch: -14, open, squash: on ? 0.4 * Math.sin(Math.PI * clamp(u * 1.6)) : 0, light: { side: 1 }, look: [-0.2, 0.5], body: { x: 555, y: 1690, h: 700, w: 330 }, neck: { w: 112, lump: gulp, lumpK: 1.15 }, L: { at: [pr[0] - 215, pr[1] + 215], ang: -28, pose: "flat", via: [[110, 1480], [62, 1130]], w: 0.9 }, R: { at: [topE[0] + 120, topE[1] - 20], ang: 176, pose: "grip", via: [[1010, 1480], [1030, 1020], [850, 690]], w: 0.9 } });
    const lip = pot.at.lipR ?? pot.at.rim, mo = D.at.pr(0, -30), fl = seg(s, 0.22, 0.4), w = 42 + 5 * hz(s, 5), end = [mo[0], lerp(lip[1], mo[1] + 6, fl)], jet = (k, c) => pth(`M${f1(lip[0] - w * 1.25 * k)} ${f1(lip[1] - 8)}C${f1(lip[0] - w * k + 20)} ${f1(lerp(lip[1], end[1], 0.4))} ${f1(end[0] - w * 0.85 * k + 6 * hz(s, 7))} ${f1(lerp(lip[1], end[1], 0.6))} ${f1(end[0] - w * 0.8 * k)} ${f1(end[1])}Q${f1(end[0])} ${f1(end[1] + 22 * k)} ${f1(end[0] + w * 0.8 * k)} ${f1(end[1])}C${f1(end[0] + w * 0.85 * k + 6 * hz(s, 7, 1))} ${f1(lerp(lip[1], end[1], 0.6))} ${f1(lip[0] + w * k + 24)} ${f1(lerp(lip[1], end[1], 0.4))} ${f1(lip[0] + w * 1.25 * k)} ${f1(lip[1] - 8)}Z`, c), soup = fl > 0 ? jet(1.22, INK) + jet(1, M.soup) + jet(0.35, M.cheeseL) : "";
    let run = ""; if (on) for (const [k, l, sd] of [[-1, 120, 0], [1, 150, 2]]) { const a = D.at.pr(k * (20 + open * 20), -40), L = l * seg(s, 0.5 + sd * 0.15, 1.4 + sd * 0.2); run += `M${pt(a)}q${k * 12} ${f1(L * 0.5)} ${k * 6} ${f1(L)}`; }
    let bits = ""; if (on) for (let j = 0; j < 9; j++) { const a = (s - 0.4 + j * 0.23) % 0.7, d = j % 2 ? 1 : -1; if (s - 0.4 < 0 || a > 0.6) continue; { const r = 9 + 9 * rnd(j, 6); bits += `<circle cx="${f1(mo[0] + d * (40 + 300 * a * (0.4 + rnd(j, 3))))}" cy="${f1(mo[1] - 260 * a * rnd(j, 4) + 900 * a * a)}" r="${f1(r)}" fill="${M.soup}" stroke="${INK}" stroke-width="5"/>`; } }
    return push({ z: tk(s, [[0, 1.0], [2.67, 1.05]]), at: [540, 950] }, R.back + man("master", 120, -1) + man("second", 960, 1) + D.back + D.body + D.arms + D.neck + D.head + ln(run, 24, INK) + ln(run, 14, M.soup) + soup + bits + pot.svg + D.hands + R.front + R.light);
  }
  const j1 = go(sb, 0.02, 0.2, 0.1), j2 = go(sb, 0.3, 0.5, 0.12), open = 0.35 + 0.27 * j1 + 0.33 * j2, D = doll({ stage: 1, x: 540, y: 940, k: 760, t, roll: tk(sb, [[0.1, 2], [1.0, 13]]), open, light: { side: 1 }, look: [0.1, -0.15], wind: -14 * (j2 - j1), body: { x: 540, y: 1700, h: 700, w: 460 }, neck: { w: 160 }, L: null, R: null });
  let th = ""; for (let i = 0; i < 10; i++) { const a = sb - (i % 2 ? 0.04 : 0.32) - 0.02 * i, c = D.at.pr(-45 + 10 * i, -34); if (a > 0 && a < 0.6) th += TR.strawBit(c[0] + (rnd(i) - 0.5) * 700 * a, c[1] - 500 * a * rnd(i, 2) + 1500 * a * a, 46, 900 * a * (rnd(i, 3) - 0.5) + i * 40, 7, M.sackL); }
  const sm = [0, 1].map((i) => { const a = D.at.pr(i ? 34 : -34, -46); return `M${pt(a)}q${i ? 8 : -8} 60 ${i ? 4 : -4} ${100 + 40 * i}`; }).join("");
  return push({ z: tk(sb, [[0, 1.0], [1.27, 1.06]]), at: [540, 1080], dx: 5 * (pulse(sb, 0.16, 0.12) - pulse(sb, 0.46, 0.12)) }, R.back + man("master", 120, -1) + man("second", 960, 1) + D.back + D.body + D.neck + D.head + ln(sm, 26, INK) + ln(sm, 15, M.soup) + th + R.front + R.light);
};
// 6: her spine is the fork's handle
SHOT[6] = (t, x) => {
  const s = x.s, R = TH.hut("WALL", { t }), u = tk(s, [[0.15, 0], [0.95, 0.42], [1.25, 0.45], [2.1, 1]]), jit = 2.5 * Math.sin(s * 47) * ((s > 0.3 && s < 0.95) || (s > 1.35 && s < 2.1) ? 1 : 0), hx = 560 - 45 * u;
  const D = doll({ stage: 1, x: hx, y: 730 + 6 * u, k: 560, t, yaw: -52 * u, roll: -7 * u + jit * 0.12, open: 0.55, look: [-0.7 * seg(s, 0.05, 0.5), -0.1], wind: 10 * Math.sin(s * 2) - 24 * u, light: { side: 1 }, body: { x: 560, y: 1590, h: 760, w: 390 }, neck: { w: 128, open: 0.95, crack: 0.35 + 1.1 * u, via: [[hx + 46 * u + jit, 1230], [560 + 56 * u, 1400]] }, L: { at: [70, 2040], ang: 95, via: [[60, 1850]] }, R: { at: [1040, 2040], ang: 85, via: [[1060, 1850]] } });
  // the cloth creases in a spiral while it turns
  const N = D.at.neck; let cr = ""; for (let i = 0; i < 6; i++) { const a = N.at(0.12 + i * 0.15, -0.98), b = N.at(0.12 + i * 0.15 + 0.13 * u, -0.66), c = N.at(0.16 + i * 0.14, 0.98), d = N.at(0.16 + i * 0.14 - 0.12 * u, 0.68); cr += `M${pt(a)}Q${pt([(a[0] + b[0]) / 2, a[1] + 10])} ${pt(b)}M${pt(c)}Q${pt([(c[0] + d[0]) / 2, c[1] - 10])} ${pt(d)}`; }
  let chips = ""; for (let i = 0; i < 6; i++) { const a = s - (i < 3 ? 0.6 : 1.7) - i * 0.05, c = N.at(0.45, 0); if (a > 0 && a < 0.8) chips += TR.strawBit(c[0] + (rnd(i, 1) - 0.5) * 500 * a, c[1] + 700 * a * a - 100 * a, 34, i * 50 + 600 * a, 9, i % 2 ? M.spoonL : M.spoon); }
  return push({ z: tk(s, [[0, 1], [x.d, 1.07]]), at: [540, 1150] }, R.back + D.back + D.body + D.arms + D.neck + ln(cr, 7, M.sackD, 0.4 + 0.6 * u) + chips + D.head + D.hands + R.front + R.light);
};
// his bread: held out, spared, kept
const chestBread = (D, u, k, a = 1) => {   // under the straw of her chest: u 0 lies on it .. 1 in it, a corner stays
  const c = D.at.T.at(0.035, 0.42), x = c[0], y = c[1] + lerp(-0.1, 0.1, u) * k, b = TR.bread({ x, y, k: k / 340, ang: -58 }).svg; let l = []; for (let i = 0; i < 15; i++) l.push([x + (i - 7) * 0.036 * k + 0.02 * k, y + (0.3 - 0.13 * u + 0.05 * rnd(i, 4)) * k, 0.3 * k * (0.7 + 0.6 * rnd(i, 5)), 90 + (i - 7) * 7 + 40 * (rnd(i, 6) - 0.5)]);
  return b + (a > 0 ? looseStraw({ list: l, w: 0.017 * k }) : "");
};
SHOT[7] = (t, x) => {
  const s = x.s, B = x.framing === "B", v = V.BREAD, R = TH.hut("BREAD", { t }), sn = wsec(x, "L05", "hungry.") + 0.15, ta = x.voEnd("L05") - x.t0 + 0.1, tb = x.f0 !== null && B ? x.f0 - x.t0 : 2.27, talk = x.talk("L05", t);
  const come = seg(s, 0, sn - 0.06), snap = s < sn ? 0 : clamp((s - sn) / 0.066), back = go(s, sn + 0.45, sn + 0.95), tilt = go(s, tb - 0.35, tb + 0.35, 0.08), take = seg(s, tb - 0.1, tb + 0.32), carry = tk(s, [[tb + 0.36, 0], [tb + 0.8, 1]]), stuff = 0.8 * seg(s, tb + 0.78, tb + 1.12), shk = snap >= 1 ? 9 * Math.exp(-(s - sn - 0.066) * 8) * Math.cos((s - sn) * 40) : 0;
  const hx = lerp(lerp(835, 790, come), 752, snap) + 50 * back + shk, hy = lerp(lerp(740, 815, come), 868, snap) - 55 * back, open = s < sn ? lerp(0.45, 0.85, come) : lerp(0.85, 0.12, snap) + 0.03 * back, yaw = -50 + 6 * back;
  const g0 = [432 - 14 * snap * (1 - seg(s, sn + 0.2, sn + 0.8)), 1172 + 5 * hz(s, 1.4)], k = 470;
  const base = { stage: 1, x: hx, y: hy, k, t, yaw, roll: -4 + lerp(0, -8, snap) + 5 * back - 10 * tilt, open, look: [-0.5, 0.25 - 0.1 * back], light: { side: -1 }, body: { x: 815, y: 1235, h: 760, w: 275, lean: 15 }, neck: { w: 92, via: [[lerp(hx + 60, 850, 0.5), 1165]] }, R: { at: [955, 1640], ang: 92, via: [[1015, 1420]] } };
  const probe = doll({ ...base, L: null }), chest = probe.at.T.at(0.035, 0.42), hand = [lerp(lerp(560, 512, take), chest[0] - 95, carry) + 40 * stuff * 0.6, lerp(lerp(1520, 1235, take), chest[1] + 60, carry) - 10 * stuff], away = seg(s, tb + 1.12, tb + 1.42);
  const D = doll({ ...base, L: { at: [hand[0] + 95 - 60 * carry - 150 * away, hand[1] + 62 + 55 * carry + 190 * away], ang: lerp(lerp(-150, -62, carry), -150, away), pose: take > 0.7 && stuff < 0.7 ? "grip" : "flat", via: [[lerp(640, 600, carry), lerp(1500, 1560, carry)]], hk: 190 } });
  const took = s > tb + 0.32, bp = took ? [lerp(500, chest[0] - 10, carry), lerp(1168, chest[1] - 0.1 * k, carry)] : [g0[0] + 74, g0[1] - 12], inn = carry >= 1, flinch = s > sn ? Math.exp(-(s - sn) * 3) : 0;
  const b = who("boy", { ...P("BREAD", "boy"), x: 235 - 26 * flinch, t, yaw: 56, headYaw: 62, table: v.tableBack, light: { from: [560, 300], col: E.lampPool, a: 0.14 }, talk, look: [0.7, tk(s, [[tb, -0.25], [tb + 0.8, 0.25]])], blink: s > sn && s < sn + 0.12 ? 1 : 0, roll: -4 * flinch, expr: ex(s, [[0, "kind"], [sn, "afraid", 0.07], [sn + 0.7, "sorry", 0.4], [tb + 0.7, "kind", 0.5]]), hands: { R: { at: took ? [lerp(g0[0], 400, seg(s, tb + 0.35, tb + 0.9)), lerp(g0[1], 1290, seg(s, tb + 0.35, tb + 0.9))] : g0, z: 1.0, pose: "flat", palm: "up", aim: [1, -0.12, 0.1], swing: 14 }, L: { at: [150, 1500], z: 0.9, pose: "relax", aim: [1, 0.2, 0.2] } } }, {});
  const shd = (w, X, d) => PP.shadowMan(w, { t, x: X, y: 560 + 8 * hz(s, 3.3, d) * (s < sn ? 1 : 0), k: 270, yaw: d > 0 ? 80 : -80, legs: false, expr: s < sn ? "laugh" : "stopped", shake: s < sn ? 1 : 0, pitch: s < sn ? -8 : 2 }), bread = inn ? "" : TR.bread({ x: bp[0], y: bp[1], k: 1.35, ang: lerp(-8, -58, carry) }).svg;
  return push({ z: tk(s, [[0, 1], [x.d, 1.05]]), at: [500, 1050], dx: shk * 0.5 }, R.back + shd("master", 150, 1) + shd("second", 900, -1) + b.back + b.front + D.back + D.body + D.armR + D.neck + (inn ? chestBread(D, stuff, k) : "") + D.head + R.table + R.things + (took ? b.hands : "") + D.armL + (took ? bread + D.handL : D.handL + b.hands + bread) + R.front + R.light);
};
// 8: everything they had
SHOT[8] = (t, x) => {
  const s = x.s;
  if (x.framing !== "B") {
    const bt = [0.32, 0.86, 1.4], n = bt.filter((b) => s >= b).length; let ch = 0, up = 0; for (const b of bt) { ch = Math.max(ch, s < b ? seg(s, b - 0.24, b - 0.04) * (1 - clamp((s - b + 0.05) / 0.05)) : 0); up = Math.max(up, Math.exp(-(((s - b) / 0.12) ** 2))); }
    const cy = 978 - 34 * up, c = [540, cy], rot = 3 * hz(s, 0.9), wheel = inMood(x, "lamp", 0.7, () => TR.cheeseWheel({ x: c[0], y: c[1], r: 172, side: true, bites: n, ang: rot, seed: 2 }).svg), chew = 0.5 + 0.5 * Math.sin(s * 19);
    const pile = [[140, 1480, 1.3, 20, 0], [262, 1530, 1.5, -14, 1], [395, 1500, 1.3, 40, 2], [700, 1505, 1.4, -30, 3], [835, 1470, 1.4, 12, 1], [955, 1520, 1.6, -8, 0], [190, 1600, 1.6, 170, 3], [340, 1640, 1.7, 8, 2], [505, 1590, 1.7, -20, 0], [660, 1630, 1.7, 160, 1], [820, 1600, 1.7, 24, 2], [975, 1640, 1.6, -36, 3], [90, 1700, 1.7, -10, 1], [260, 1730, 1.8, 30, 0], [440, 1720, 1.7, 190, 3], [600, 1740, 1.8, -12, 2], [780, 1720, 1.8, 14, 0], [930, 1745, 1.7, 170, 1]], rinds = inMood(x, "lamp", 0.4, () => pile.map(([a, b, k, an, vv]) => TR.rind({ x: a, y: b, k, ang: an, v: vv }).svg).join(""));
    const crumbs2 = () => { let crumbs = ""; bt.forEach((b, j) => { const a = s - b; if (a > 0 && a < 0.8) for (let i = 0; i < 9; i++) { const px = c[0] + (rnd(i, j) - 0.5) * (170 + 420 * a), py = 850 + 1500 * a * a * (0.6 + rnd(i, j + 5) * 0.6) - 160 * a, q = 7 + 11 * rnd(i, j + 9); if (py < 1480) crumbs += inkd(`M${f1(px - q)} ${f1(py)}l${f1(q)} ${f1(-q)}l${f1(q * 1.1)} ${f1(q * 0.8)}l${f1(-q * 0.9)} ${f1(q)}Z`, i % 2 ? M.cheeseL : M.cheese, 4.5); } }); return crumbs; };
    return tableFrame({ t, room: 2, set: { lamp: 0.95 }, paint: (fn) => inMood(x, "lamp", 0.5, fn), master: null, second: null, spoon: null, z: tk(s, [[0, 1.22], [1.87, 1.3]]), at: [540, 1010], things: () => rinds, doll: { y: 690, pitch: 6 * up, open: n || ch ? lerp(0.24, 0.72, ch) : 0.2, squash: n ? 0.35 * chew * (1 - ch) : 0, look: [0, -0.12], roll: 3 * hz(s, 0.5), light: { side: 1, rim: E.lampPool, rimSide: 1 }, body: { y: 1050 }, neck: { lump: n ? ((s - bt[n - 1]) / 0.5 < 1 ? (s - bt[n - 1]) / 0.5 : null) : null }, L: { at: [c[0] - 188, cy + 62], ang: -28, pose: "grip", via: [[300, 1360]] }, R: { at: [c[0] + 188, cy + 62], ang: 208, pose: "grip", via: [[780, 1360]] } },
      extra: wheel + inMood(x, "lamp", 0.8, () => crumbs2()) });
  }
  const sb = t - x.f0, R = TY.yard("GABLE", { t: 3 + t }), pt0 = go(sb, 0.55, 0.85), pl = seg(sb, 1.75, 2.1), L = { from: [540, 1100], col: E.lampPool, a: 0.25 };
  const one = (w, o) => inMood(x, "lamp", 0.55, () => who(w, { ...P("GABLE", w), t, legs: false, light: L, rim: E.moonRim, ...o }, {}));
  const m = one("master", { x: 372, yaw: 24, headYaw: lerp(24, 44, pl), pitch: 8, expr: ex(sb, [[0, "afraid"], [1.7, "shout"], [2.4, "pressed"]]), look: [lerp(0.3, 0.8, pl), 0.7], hands: { R: { at: [lerp(470, 588, pl), lerp(1108, 1092 + 40 * seg(sb, 2.05, 2.5), pl)], z: 1.2, pose: "grip", aim: [1, 0.1, 0] } } }), q = one("second", { x: 712, y: 890, yaw: -22, headYaw: -16, pitch: 10, expr: "afraid", look: [-0.2, 0.8] });
  const dn = 46 * seg(sb, 2.05, 2.5), b = one("boy", { y: 962 + dn, k: 176, yaw: 6, headYaw: 8 + 16 * pt0, pitch: 8, expr: ex(sb, [[0, "afraid"], [0.5, "sorry"], [2.0, "terror"]]), look: [0.3, 0.7], hands: { R: { at: [lerp(600, 634, pt0) - 0.5 * dn, lerp(1120, 1196, pt0) - 1.6 * dn], z: 1.0, pose: "point", aim: [0.35, 0.9, 0.3] } } });
  return push({ z: tk(sb, [[0, 1.52], [1.3, 1.42], [3.33, 1.04]]), at: [540, 800] }, R.back + m.back + m.front + q.back + q.front + b.back + b.front + q.hands + R.front + b.hands + m.hands + R.light);
};
// 9: straw everywhere
SHOT[9] = (t, x) => {
  const s = x.s, tr = 0.75, R = TH.hut("ROOM", { t, stage: 1 }), heave = 0.5 + 0.5 * Math.sin(s * 11), a = s - tr, off = a > 0 ? 1 - Math.exp(-a * 3.4) : 0, jolt = 13 * pulse(s, tr, 0.14), pullL = 14 * heave * (a > 0 ? Math.exp(-a * 3) : 1), pullR = a > 0 ? 0 : 14 * heave + 16 * seg(s, 0.45, tr);
  const hR = [836 + pullR + 40 * off, 1128 - 60 * off], hL = [244 - pullL - 22 * off, 1128], lx = 540 - 26 * off + 4 * hz(s, 5) * (1 - off);
  const rollH = a > 0 ? 24 * Math.exp(-a * 1.5) * Math.cos(a * 7) - 10 * off : 12 * Math.sin(s * 9), sh = [lx + 120, 1022];
  const D = inMood(x, "lamp", 0.35, () => doll({ stage: 1, x: lx + rollH * 2.2, y: 738 + Math.abs(rollH) * 0.8, k: 270, t, roll: rollH, open: 0.6, light: { side: 1, rim: E.moonRim, rimSide: -1 }, look: [0, -0.1], wind: -rollH * 1.6, body: { x: lx, y: 965, h: 640, w: 138, lean: 26 * hz(s, 1.7) }, neck: { w: 55, via: [[lx + rollH * 0.6, 905]] }, L: { at: [hL[0] + 34, hL[1]], ang: 180, via: [[375, 1105]], w: 1.05 }, R: a > 0 ? { from: [hR[0] - 290 + 30 * off, hR[1] - 6 - 60 * off], at: [hR[0] - 4, hR[1] + 4], ang: 8 * off, via: [[hR[0] - 150, hR[1] - 40 * off + 10]], w: 1.1 } : { at: [hR[0] - 14, hR[1]], ang: 0, via: [[705, 1100]], w: 1.05 } }));
  const L = { from: [825, 395], col: E.lampPool, a: 0.2 };
  const m = who("master", { ...P("ROOM", "master"), x: 118 - pullL - 16 * off, k: 240, t, yaw: 50, headYaw: 58, lean: -16, expr: "shout", talk: 0.4 + 0.6 * heave, look: [0.7, 0.1], light: L, rim: E.moonRim, roll: -6, hands: { L: { at: [hL[0] - 8, hL[1] + 26], z: 0.8, pose: "grip", aim: [1, 0, 0] }, R: { at: [hL[0] + 44, hL[1] - 10], z: 0.6, pose: "grip", aim: [1, -0.1, 0], over: true } } }, {});
  const q = who("second", { ...P("ROOM", "second"), x: 966 + pullR + 34 * off, y: 800 + 26 * off, k: 240, t, yaw: -50, headYaw: -58, lean: 16 + 6 * off, expr: ex(s, [[0, "shout"], [tr + 0.12, "terror"]]), look: [-0.7, 0.1], light: L, rim: E.moonRim, roll: 6 + 6 * off, hands: { L: { at: [hR[0] - 44, hR[1] - 10], z: 0.6, pose: "grip", aim: [-1, -0.1, 0], over: true }, R: { at: [hR[0] + 8, hR[1] + 26], z: 0.8, pose: "grip", aim: [-1, 0, 0] } } }, {});
  // the torn ends: loose stalks that stand out
  const tuft = (p, dir, n, sd) => looseStraw({ list: Array.from({ length: n }, (_, i) => { const an = dir + (rnd(i, sd) - 0.5) * 110, l = 60 + 60 * rnd(i, sd + 1), z = an * D2R; return [p[0] + Math.cos(z) * l * 0.45, p[1] + (i / n - 0.5) * 70 + Math.sin(z) * l * 0.45, l, an]; }), w: 7 });
  const tuft2 = a > 0 ? inMood(x, "lamp", 0.35, () => tuft([hR[0] - 290 + 30 * off, hR[1] - 6 - 60 * off], 185, 14, 7)) : "";
  const fly = inMood(x, "lamp", 0.6, () => a > 0 ? looseBits({ x: 650, y: 1030, n: 95, a, seed: 3, v: 1250, g: 760, up: 0.45, len: [60, 150], w: 9 }) : looseBits({ x: 640, y: 1030, n: 8, a: s, seed: 9, v: 420, len: [40, 80], w: 7 })), big = inMood(x, "lamp", 0.7, () => a > 0 ? looseBits({ x: 640, y: 1040, n: 12, a: a * 1.15, seed: 21, v: 1500, g: 500, up: 0.35, len: [130, 210], w: 11 }) : "");
  return push({ z: tk(s, [[0, 1.04], [tr, 1.07], [x.d, 1.1]]), at: [540, 950], dx: jolt * Math.cos(s * 60), dy: -jolt * 0.6 }, R.back + D.back + m.back + q.back + m.front + q.front + D.body + (a > 0 ? tuft(sh, 5, 12, 5) : "") + D.armL + D.handL + (a > 0 ? "" : D.armR + D.handR) + D.neck + D.head + R.table + R.things + m.hands + fly + big + (a > 0 ? tuft2 + D.armR + D.handR : "") + q.hands + R.front + R.light);
};
// 10: every straw crawls to one spot
SHOT[10] = (t, x) => {
  const s = x.s;
  if (x.framing === "A") {
    const R = TH.hut("LOFT", { t }), hump = (X, Y, w, h, ph, c, cS) => { const br = 1 + 0.07 * Math.sin(s * 3.1 + ph), H = h * br, d = `M${X - w} ${Y}C${X - w * 0.95} ${f1(Y - H * 0.8)} ${X - w * 0.45} ${f1(Y - H)} ${X - w * 0.1} ${f1(Y - H)}C${X + w * 0.5} ${f1(Y - H * 1.05)} ${X + w * 0.9} ${f1(Y - H * 0.6)} ${X + w} ${Y}Z`; return inkd(d, c, 9) + clipTo(d, pth(`M${X - w} ${Y}C${X - w * 0.6} ${f1(Y - H * 0.5)} ${X + w * 0.2} ${f1(Y - H * 0.55)} ${X + w} ${f1(Y - H * 0.3)}V${Y}Z`, cS, 0.8) + ln([0, 1, 2].map((i) => `M${f1(X - w * 0.6 + i * w * 0.5)} ${f1(Y - H * 0.75)}q30 ${f1(H * 0.4)} 10 ${f1(H * 0.8)}`).join(""), 6, INK, 0.35)); };
    const b = who("boy", { x: 540, y: 930, k: 520, t, yaw: 0, pitch: 16, roll: -6, legs: false, expr: ex(s, [[0, "calm"], [0.25, "afraid", 0.3]]), look: [0.1, 0.75], blink: s > 0.12 && s < 0.22 ? 1 : 0, bow: 30, light: { from: [540, 1700], col: E.moonRim, a: 0.4 }, rim: E.moonRim, hands: { L: { at: [345, 1262], z: 1.2, pose: "relax", aim: [1, 0.12, 0.2], swing: 60 }, R: { at: [735, 1262], z: 1.2, pose: "relax", aim: [-1, 0.12, 0.2], swing: 60 } } }, {});
    const e = b.at, y0 = (e.eyeL[1] + e.eyeR[1]) / 2, stripe = pth(poly([[e.eyeL[0] - 190, y0 - 44 + 12], [e.eyeR[0] + 190, y0 - 52], [e.eyeR[0] + 190, y0 + 60], [e.eyeL[0] - 190, y0 + 76]]), E.moonRim, 0.34), headO = `M335 930a205 262 0 1 0 410 0a205 262 0 1 0 -410 0Z`;
    return push({ z: tk(s, [[0, 1], [1, 1.06]]), at: [540, 950] }, R.back + hump(170, 1000, 340, 390, 0, M.smock, M.smockS) + hump(930, 1000, 330, 430, 1.7, M.vestS, M.dark) + b.back + b.front + clipTo(headO, stripe) + R.table + R.things + R.front + inkd("M395 1330C440 1262 640 1262 690 1330L700 1462C610 1484 470 1484 385 1462Z", M.shirt, 7) + b.hands + R.light);
  }
  const sb = t - x.f0, R = TH.hut("TOP", { t }), c = [540, 1010], cl = go(sb, 1.55, 1.8, 0.08), gather = seg(sb, 0, 1.6);
  // a stalk's way: jerks (go, stop, go), a wriggle while it goes
  const st = []; for (let i = 0; i < 54; i++) { const an = rnd(i, 1) * Math.PI * 2, d0 = 330 + 820 * rnd(i, 2), beat = 0.17 + 0.09 * rnd(i, 3), ph = rnd(i, 4), q = sb / beat + ph, n = Math.floor(q), st1 = (n + ease((q - n) / 0.55) - ph) * beat, end = 1.25 + 0.75 * rnd(i, 5), u = clamp(st1 / end + 0.06), d = lerp(d0, 40 + 70 * rnd(i, 7), u ** 0.9), wr = Math.sin(d * 0.045 + i) * 0.22, A = an + wr * (1 - u), px = c[0] + 10 + Math.cos(A) * d * 0.72, py = c[1] + 90 + Math.sin(A) * d, mv = (q - n) < 0.55 && u < 1 ? Math.sin((q - n) / 0.55 * Math.PI) : 0; st.push([px, py, 104 + 76 * rnd(i, 6), A / D2R + 180 + 16 * mv * (i % 2 ? 1 : -1) + 20 * (rnd(i, 8) - 0.5), 0.5 * mv]); }
  // the string of the cheese, dragged by one
  const lead = [lerp(860, 640, ease(sb / 1.7)), lerp(330, 830, ease(sb / 1.7)) + 6 * hz(sb, 4)], rope = []; for (let i = 0; i <= 14; i++) { const u = i / 14; rope.push([lead[0] + 235 * u + (34 * Math.sin(u * 13 + 1)) * (1 - 0.3 * gather), lead[1] - 330 * u + 26 * Math.cos(u * 9)]); } const rd = "M" + rope.map(pt).join("L");
  const string = ln(rd, 17, INK) + ln(rd, 10, M.cheeseL) + TR.strawBit(lead[0] - 30, lead[1] + 40, 130, 126 + 8 * hz(sb, 5), 11, M.strawL);
  // the hand of straw
  const W = lerp(0.35, 1, gather), pal = undefined, arm = strawTube({ pts: [[770, 1700], [690, 1460], [585, 1190]], w: [16 * W, 62 * W, 60 * W, 74 * W], k: 330, seed: 5, ties: gather > 0.7 ? [0.72] : [], light: -1, t, fringe: 1.2 }), fin = [[-150, -20, -20], [-92, -190, -6], [8, -235, 8], [104, -165, 22], [150, 10, 40]].map(([dx, dy], i) => { const b0 = [585 + (i - 2) * 24, 1165 - (i === 2 ? 14 : 0)], o1 = [c[0] + dx * 1.15, c[1] + dy * 0.45 + 40], o2 = [c[0] + dx * 1.5, c[1] + dy * 0.95 + 12 * hz(sb, 1.6, i)], k1 = [c[0] + dx * 0.92, c[1] + dy * 0.42 + 40], k2 = [c[0] + dx * 0.1, c[1] + dy * 0.36 - 10]; return strawTube({ pts: [b0, [lerp(o1[0], k1[0], cl), lerp(o1[1], k1[1], cl)], [lerp(o2[0], k2[0], cl), lerp(o2[1], k2[1], cl)]], w: [24 * W, 25 * W, 20 * W, 9 * W], k: 230, seed: 20 + i, ties: [], light: -1, t, fringe: 0.8, max: 60 }).svg; });
  const mt = inMood(x, "lamp", 0.4, () => mitt({ x: 545, y: 1120, ang: -96 + 3 * hz(sb, 0.8), k: 250, pose: "flat", stage: 1, light: -1 }).svg);
  return push({ z: tk(sb, [[0, 1], [2.2, 1.1]]), at: c }, R.back + inMood(x, "lamp", 0.45, () => looseStraw({ list: st.filter((_, i) => i % 3 !== 0), w: 11 })) + string + arm.svg + inMood(x, "lamp", 0.45, () => looseStraw({ list: st.filter((_, i) => i % 3 === 0), w: 12 })) + mt + fin.join("") + R.table + R.things + R.front + R.light);
};
// 11: she is back; her head is on the wrong way round
SHOT[11] = (t, x) => {
  const s = x.s, K = x.knocks.map((k) => k - x.t0), l3 = K[K.length - 1], tn = seg(s, l3 + 0.16, l3 + 0.5) * 0.42 + go(s, l3 + 0.66, l3 + 1.08, 0.05) * 0.58, talk = x.talk("L08", t); let lift = 0; for (const k of K) lift = Math.max(lift, s < k ? seg(s, k - 0.19, k - 0.06) * (1 - clamp((s - k + 0.06) / 0.06) ** 2) : 0);
  const ln0 = seg(s, l3 + 0.5, l3 + 1.2), yaw = 180 * (1 - tn);
  return tableFrame({ t, room: 1, shake: x.knock, z: tk(s, [[0, 1.0], [x.d, 1.05]]), at: [540, 760], spoon: null, dy: 3 * x.knock,
    master: { x: 222 - 26 * ln0, yaw: 24, headYaw: 40, pitch: 0, roll: -4 - 5 * ln0, lean: -3 - 5 * ln0, shake: 0, expr: ex(s, [[0, "stopped"], [K[0], "afraid"], [l3 + 0.6, "terror"]]), look: [0.8, 0], hands: { L: { at: [70, 1545], z: 0.8, over: true, pose: "relax", aim: [0.5, 0.9, 0.2] }, R: { at: [262, 1525], z: 0.8, over: true, pose: "relax", aim: [0.2, 1, 0.2], pole: [-1, 0.6, 0] } } },
    second: { x: 860 + 24 * ln0, yaw: -24, headYaw: -40, pitch: 0, roll: 4 + 5 * ln0, lean: 3 + 6 * ln0, shake: 0, expr: ex(s, [[0, "stopped"], [K[0] + 0.05, "afraid"], [l3 + 0.65, "terror"]]), look: [-0.8, 0], hands: { L: { at: [850, 1525], z: 0.8, over: true, pose: "relax", aim: [-0.2, 1, 0.2], pole: [1, 0.6, 0] }, R: { at: [1030, 1545], z: 0.8, over: true, pose: "relax", aim: [-0.5, 0.9, 0.2] } } },
    doll: { stage: 2, y: 650 + 3 * x.knock, yaw, roll: -5 * Math.sin(Math.PI * tn) + 3, open: 0.3 * tn, talk, look: [0, -0.1], R: { at: [716, 1486 - 78 * lift], ang: 88, via: [[752, 1290 - 24 * lift]], w: 0.95, ties: [0.1, 0.22, 0.62] } },
    fore: { y: 1725, k: 300, yaw: 180, headYaw: 172, pitch: 0, expr: "calm", hands: null } });
};
// 12: he sews, she watches
SHOT[12] = (t, x) => {
  const s = x.s, v = V.SEW, R = TH.hut("SEW", { t, stage: 2 }), low = seg(s, 0.7, 2.4), k = 480, L = { from: v.lamp, col: E.lampPool, a: 0.3 };
  const D = doll({ stage: 2, x: 672 - 24 * low, y: 660 + 52 * low, k, t, yaw: -24, pitch: 10, roll: -11 - 5 * low, open: 0.32 + 0.22 * low, look: [-0.55, 0.75], light: { side: -1, rim: E.moonRim, rimSide: 1 }, wind: 22 - 8 * low, body: { x: 800, y: 1110, h: 900, w: 250 }, neck: { w: 86, via: [[735 - 10 * low, 1010]] }, L: null, R: { from: [900, 1290], at: [215, 1668], ang: 176, via: [[800, 1545], [520, 1650]], w: 1.05, stitches: 0.6, stitchU: 0.27, hk: 190, flip: true } });
  const A = D.at.armR, du = A.du(0.085), u4 = 0.27 + 3 * du, h = A.du(0.05), a1 = A.at(u4 - h * 0.5, -0.5), b1 = A.at(u4 + h, 0.5), a2 = A.at(u4 + h, -0.5), b2 = A.at(u4 - h * 0.5, 0.5);
  // the stitch: needle goes in, comes out, draws the long thread up, pulls twice
  const up = tk(s, [[0.25, 0], [0.55, 0.06], [1.15, 1], [1.4, 0.86], [1.62, 1.04], [2.1, 1], [2.5, 0.55]]), n0 = a2, ndl = [lerp(n0[0] - 6, 640, up), lerp(n0[1] - 26, 1262, up)], c1 = seg(s, 0.25, 0.5), c2 = seg(s, 1.35, 1.65), sg = (a, b, u) => (u > 0.02 ? `M${pt(a)}L${pt([lerp(a[0], b[0], u), lerp(a[1], b[1], u)])}` : ""), cross = sg(a1, b1, c1) + sg(b2, a2, c2);
  const sag = 70 * (1 - seg(s, 0.5, 1.2)) + 26 * Math.max(0, 1 - Math.abs(s - 1.42) / 0.2), th0 = c2 > 0.02 ? [lerp(b2[0], a2[0], c2), lerp(b2[1], a2[1], c2)] : b1, thr = `M${pt(th0)}Q${f1((th0[0] + ndl[0]) / 2)} ${f1((th0[1] + ndl[1]) / 2 + sag)} ${pt(ndl)}`, an = lerp(70, -62, seg(s, 0.45, 0.9)) * D2R, nd = [[ndl[0] - Math.cos(an) * 8, ndl[1] - Math.sin(an) * 8], [ndl[0] + Math.cos(an) * 104, ndl[1] + Math.sin(an) * 104]], needle = ln("M" + nd.map(pt).join("L"), 13, INK) + ln("M" + nd.map(pt).join("L"), 6, E.tineL);
  const g = [ndl[0] + Math.cos(an) * 92, ndl[1] + Math.sin(an) * 92];
  const b = who("boy", { ...P("SEW", "boy"), x: 338, y: 1078 + 5 * hz(s, 0.5), t, yaw: 38, headYaw: 52, pitch: 24, roll: 10, lean: 4, bow: 16, table: v.tableBack, light: L, rim: E.moonRim, expr: ex(s, [[0, "sorry"], [1.7, "kind", 0.5]]), look: [0.4, 0.9], hands: { L: { at: [470, 1610], z: 1.25, pose: "flat", palm: "down", aim: [0.9, 0.2, 0.1], swing: 12 }, R: { at: g, z: 1.35, pose: "grip", aim: [-0.35, 0.5, 0.2], swing: 45 } } }, {});
  return push({ z: tk(s, [[0, 1], [x.d, 1.05]]), at: [480, 1000] }, R.back + D.back + D.body + D.neck  + b.back + b.front + D.head + R.table + R.things + D.armR + D.handR + ln(cross, 0.042 * k, INK) + ln(cross, 0.026 * k, M.red) + ln(thr, 12, INK) + ln(thr, 7, M.red) + needle + b.hands + R.front + R.light);
};
// two embers in the dark that are eyes: open 0 = a glowing line .. 1 wide; look [x, y]
export function emberEye(X, Y, r, open, look = [0, 0], a = 1, soft = 0, seed = 1) {
  if (a <= 0.01) return ""; const q = clamp(open), id = uid("e"), hole = poly(Array.from({ length: 16 }, (_, i) => { const an = i / 16 * 6.283, w = r * (0.9 + 0.22 * rnd(i, seed)); return [X + Math.cos(an) * w, Y + Math.sin(an) * w * Math.max(0.07, q)]; })), p = [X + look[0] * r * 0.4, Y + look[1] * r * 0.35 * q], o1 = f1(a * 10) / 10, el = (k, c, op = 1) => `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(r * k)}" ry="${f1(Math.min(r * k, r * Math.max(0.07, q) * 0.8))}" fill="${c}" opacity="${op}"/>`;
  const glow = `<radialGradient id="${id}"><stop offset="0" stop-color="${E.ember}" stop-opacity="${f1(6 * a) / 10}"/><stop offset=".45" stop-color="${E.emberD}" stop-opacity="${f1(3 * a) / 10}"/><stop offset="1" stop-color="${E.emberD}" stop-opacity="0"/></radialGradient><circle cx="${f1(X)}" cy="${f1(Y)}" r="${f1(r * (2.5 + soft))}" fill="url(#${id})"/>`;
  return `<g opacity="${o1}">${glow}${soft ? "" : `<path d="${hole}" fill="${E.mouth}" stroke="${E.emberD}" stroke-width="${f1(r * 0.13)}" stroke-linejoin="round"/>` + clipTo(hole, `<circle cx="${f1(X)}" cy="${f1(Y + r * 0.95)}" r="${f1(r * 0.75)}" fill="${E.emberD}" opacity=".7"/>`)}${el(soft ? 0.95 : 0.56, E.emberD, 0.75)}${el(soft ? 0.66 : 0.4, E.ember)}${el(soft ? 0.42 : 0.26, E.emberL)}${el(soft ? 0.22 : 0.14, E.emberCore)}</g>`;
}
// 13: over the edge
SHOT[13] = (t, x) => {
  const s = x.s, R = TY.yard("GORGE", { t }), hit = 2.55, u = clamp(s / hit), z = lerp(1.22, 0.2, 1 - (1 - u) ** 1.7) , way = 1 - (1 - u) ** 1.5, X = lerp(535, 560, way) + 10 * Math.sin(s * 2.2) * (1 - u), Y = lerp(860, 1290, way), rot = tk(s, [[0, -16], [0.5, 8], [hit, 318]]), fl = 14 * hz(s, 2.3);
  const D = inMood(x, "lamp", 0.3, () => doll({ stage: 2, x: 0, y: -40, k: 250, t, yaw: 0, pitch: -8, roll: 5 * hz(s, 0.9), open: 0, light: { side: 1, rim: E.moonRim, rimSide: 1 }, hang: 0.25, wind: 90 * Math.sin(s * 5), body: { x: 6, y: 170, h: 430, w: 142, lean: 40 * hz(s, 0.8) }, neck: { w: 50 }, L: { at: [-338, 70 + fl], ang: 196 + fl, via: [[-215, 205]], pose: "open" }, R: { at: [340, 40 - fl], ang: -18 - fl, via: [[222, 190]], pose: "open", stitches: 0.8, stitchU: 0.22 } }));
  // the straw she loses hangs in the air behind her, nearer to us
  const bits = inMood(x, "lamp", 0.5, () => looseStraw({ list: Array.from({ length: 34 }, (_, i) => { const b = 0.02 + 1.9 * rnd(i, 1) ** 1.3, a = s - b; if (a < 0) return null; const w0 = 1 - (1 - clamp(b / hit)) ** 1.5, zz = lerp(1.1, 0.3, w0), an = rnd(i, 2) * 6.283, d = (120 + 190 * rnd(i, 3) + 90 * a) * zz; return [lerp(535, 560, w0) + Math.cos(an) * d, lerp(860, 1290, w0) + Math.sin(an) * d * 0.9 - 26 * a, (70 + 80 * rnd(i, 4)) * zz * clamp(a / 0.08), 360 * rnd(i, 5) + 120 * a * (rnd(i, 6) - 0.5)]; }).filter(Boolean), w: 8 }));
  const a = s - hit, spl = (() => { if (a < 0 || a > 0.62) return ""; const q = a / 0.62, rr = 40 + 150 * (1 - (1 - q) ** 2.2), al = 1 - q ** 3; let o = "", o2 = ""; for (let i = 0; i < 13; i++) { const an = i / 13 * 6.283, k = rr * (0.8 + 0.35 * rnd(i, 3)); o2 += `<circle cx="${f1(560 + Math.cos(an) * k)}" cy="${f1(1290 + Math.sin(an) * k * 0.8)}" r="${f1((26 + 26 * rnd(i, 4)) * (1 - 0.55 * q))}" fill="${M.foam}"/>`; } for (let i = 0; i < 22; i++) { const an = rnd(i, 8) * 6.283, k = rr * (1.1 + 1.2 * rnd(i, 9)); o += `<circle cx="${f1(560 + Math.cos(an) * k)}" cy="${f1(1290 + Math.sin(an) * k * 0.8 - 90 * q * (1 - q) * 4 * rnd(i, 10))}" r="${f1((6 + 12 * rnd(i, 11)) * (1 - q * 0.7))}" fill="${M.foam}"/>`; } return `<g opacity="${f1(al * 10) / 10}">${o2}<ellipse cx="560" cy="1290" rx="${f1(rr * 0.8)}" ry="${f1(rr * 0.62)}" fill="${q < 0.35 ? M.foam : M.water}"/>${o}</g>`; })();
  const show = s < hit + 0.07, sw = 1 + 0.07 * ease(s / x.d);
  return push({ z: sw, at: [560, 1290], dx: 6 * pulse(s, 0, 0.2) }, R.back + (show ? `<g transform="translate(${f1(X)} ${f1(Y)}) rotate(${f1(rot)}) scale(${z.toFixed(3)})">${D.svg}</g>` : "") + spl + bits + R.front + R.light);
};
// 14: water in his soup; she hangs over him
SHOT[14] = (t, x) => {
  const s = x.s;
  if (x.framing !== "B") {
    const c = V.BOWL.bowl, d1 = 0.25, d2 = 0.75, ring = (b) => [0, 0.12, 0.24].map((q) => (s - b - q) / 0.75).filter((q) => q > 0 && q < 1).map((q) => [q, 0.12, 0]), R = TH.hut("BOWL", { t, stage: 2, lamp: 1, bowl: { fill: 0.85, rings: ring(d1), rot: 1.2 * pulse(s, d2, 0.2) } });
    const v = V.BOWL, dy = 90 * (1 - seg(s, 0, 0.62)), still = s > 0.8, g = [792, 1240 + dy], sp = { x: g[0], y: g[1], ang: 207, len: 360, load: "soup" };
    const m = inMood(x, "lamp", 0.45, () => who("master", { x: 500, y: 760, k: 400, t: still ? x.f0 + 0.8 : t, table: v.tableBack, yaw: 6, headYaw: 8, pitch: tk(s, [[0, 16], [0.3, 12], [0.95, 6]]), light: { from: v.lamp ?? [560, 640], col: E.lampPool, a: 0.2 }, thin: 0.2, expr: ex(s, [[0, "chew"], [d1 + 0.05, "calm", 0.15], [d2 + 0.02, "stopped", 0.12]]), look: tk(s, [[0, [0.2, 0.6]], [d1, [0.2, 0.9]], [d2 + 0.12, [0.1, 0.9]], [1.1, [0, -0.9]]]), blink: 0, hands: { R: { at: g, z: 1.1, pose: "grip", aim: [-0.8, -0.3, 0.1], swing: 36 }, L: { at: [150, 1400], z: 0.9, over: true, pose: "relax", aim: [1, 0.3, 0.2] } } }, {}));
    const fall = (b, X, Yy) => { const a = s - (b - 0.22); if (a < 0 || s > b) return ""; return TR.drop({ x: X, y: Yy - 1250 * (1 - (a / 0.22) ** 1.3), k: 4.2, u: 1 }).svg; }, cr = (b, X, Yy, n) => { const a = s - b; if (a < 0 || a > 0.45) return ""; let o = ""; for (let i = 0; i < n; i++) { const vx = (rnd(i, 2) - 0.5) * 520, vy = -420 - 260 * rnd(i, 3); o += `<ellipse cx="${f1(X + vx * a)}" cy="${f1(Yy + vy * a + 1900 * a * a)}" rx="${f1(8 + 5 * rnd(i, 4))}" ry="${f1(11 + 5 * rnd(i, 4))}" fill="${M.waterD ?? "#5c94c4"}" stroke="${INK}" stroke-width="4"/>` + `<circle cx="${f1(X + vx * a - 3)}" cy="${f1(Yy + vy * a + 1900 * a * a - 4)}" r="3.5" fill="${E.tear}"/>`; } return o; };
    return push({ z: tk(s, [[0, 1.1], [1.17, 1.18]]), at: [540, 1330] }, R.back + m.back + m.front + R.table + R.things + fall(d1, 580, 1425) + cr(d1, 580, 1420, 6) + fall(d2, 708, 1432) + cr(d2, 708, 1420, 7) + inMood(x, "lamp", 0.45, () => TR.spoon({ t, ...sp }).svg) + m.hands + R.front + R.light);
  }
  const sb = t - x.f0, R = TH.hut("UP", { t, stage: 2, shake: x.knock }), K = x.knocks.map((k) => k - x.f0), l1 = wsec(x, "L11", 0) - (x.f0 - x.t0), near = go(sb, l1 - 0.1, l1 + 0.9, 0.04), talk = x.talk("L11", t), arr = seg(sb, -0.2, 0.35);
  const H = [lerp(610, 560, near), lerp(770, 868, near) - 40 * (1 - arr)], sway = 7 * hz(sb, 0.45), hx = H[0] + sway, loc = (p) => [1160 - p[0], 1600 - p[1]];
  let lift = 0; for (const k of K) lift = Math.max(lift, sb < k ? seg(sb, k - 0.2, k - 0.06) * (1 - clamp((sb - k + 0.06) / 0.06) ** 2) : 0);
  const mx = 300, my = 1398, st0 = 0.95, stroke = (a, b) => ease((sb - a) / (b - a)), cyc = sb < st0 ? 0 : sb < 1.75 ? stroke(st0, 1.75) : sb < 2.1 ? 1 - stroke(1.75, 2.1) : stroke(2.1, 2.95), reach = seg(sb, 0.3, st0), lf = sb > 1.75 && sb < 2.1 ? Math.sin((sb - 1.75) / 0.35 * Math.PI) : 0;
  const hand = [lerp(560, 402 + 14 * cyc, reach) + 22 * Math.sin(cyc * Math.PI) + 46 * lf, lerp(1110, lerp(1372, 1520, cyc), reach)], wr = [hand[0] + 146, hand[1] - 112], hl = loc([hx, H[1]]), nk = loc([lerp(690, 660, near), 545]);
  const D = inMood(x, "lamp", 0.4, () => doll({ stage: 3, x: hl[0], y: hl[1], k: 400, t, hang: -1, yaw: 14 * near, roll: 7 * hz(sb, 0.4) + 9 * near, open: 0.3 + 0.14 * near, talk, look: [0.35, -0.45], wind: -10 * hz(sb, 0.45, 1), light: { side: -1, rim: E.moonRim, rimSide: 1 }, body: { x: loc([628, 0])[0], y: loc([0, 372])[1], h: 760, w: 205 }, neck: { w: 68, via: [nk] }, R: { from: loc([470, 300]), at: loc(wr), ang: (Math.atan2(hand[1] - wr[1], hand[0] - wr[0]) / D2R) + 180, via: [loc([lerp(330, 366, reach), 640]), loc([lerp(470, 560, reach), lerp(900, 1080, reach)])], stitches: 0.8, stitchU: 0.2, hk: 185, pose: "flat", w: 1.0 }, L: { from: loc([790, 300]), at: loc([905, 486 + 80 * lift]), ang: 90 + 180 - 180, via: [loc([900, 640])], hk: 165, pose: "fist", w: 0.95 } }));
  const she = `<g transform="rotate(180 580 800)">${D.svg}</g>`;
  // the water runs out of her: crown, mitten, plaits
  let dr = ""; [[hx - 10, H[1] + 214], [wr[0] + 20, wr[1] - 20], [hx + 150, H[1] + 120], [hx - 170, H[1] + 130], [920, 600]].forEach(([a, b], i) => { for (let j = 0; j < 2; j++) { const per = 0.8 + 0.23 * i, q = ((sb + j * per / 2 + i * 0.37) % per) / per, u = clamp((q - 0.3) / 0.7); dr += TR.drop({ x: a, y: b + 1500 * u * u * 0.8, k: 1.5, u: q < 0.3 ? q / 0.3 * 0.4 : 1 }).svg; } });
  const m = inMood(x, "lamp", 0.4, () => who("master", { x: mx, y: my, k: 390, t: 40, yaw: 18, headYaw: 6, pitch: -22, roll: -5, legs: false, idle: 0, thin: 0.25, blink: sb > st0 + 0.02 && sb < st0 + 0.2 ? 1 : 0, expr: ex(sb, [[0, "afraid"], [0.45, "terror"]]), look: [0.7, -0.9], light: { from: [880, 900], col: E.lampPool, a: 0.22 }, rim: E.moonRim, hands: null }, {}));
  const wet = reach >= 1 ? ln(`M418 1376Q428 1440 ${f1(420)} ${f1(1380 + 130 * (sb > 1.75 ? 1 : cyc))}`, 9, E.tear, 0.6) : "";
  return push({ z: tk(sb, [[0, 1], [3.23, 1.06]]), at: [480, 1150], dy: 3 * x.knock }, R.back + m.back + m.front + wet + R.table + R.things + she + dr + R.front + R.light);
};
// 15: into the fire
SHOT[15] = (t, x) => {
  const s = x.s, shove = go(s, 0.05, 0.6, 0.1), fire = tk(s, [[0.1, 0.12], [0.7, 0.4], [1.5, 1]]), eyes = seg(s, 1.0, 1.3), turn = seg(s, 1.35, 2.1), away = seg(s, 1.95, 2.35), bl = seg(s, 1.2, 2.9), L = { from: [540, 1100], col: E.flame, a: 0.12 + 0.3 * fire };
  const hx = lerp(500, 545, shove) + 14 * turn, hy = lerp(960, 905, shove) + 14 * turn, k = 320;
  const between = () => { const D = inMood(x, "fire", 0.6 * fire, () => doll({ stage: 3, x: hx, y: hy, k, t, yaw: 26 * turn, pitch: 8 * turn, roll: -5 + 13 * turn, open: 0.34, look: [0.9 * eyes, 0.75 * eyes], light: { side: 1, rim: E.fireRim, rimSide: -1 }, wind: 10 * hz(s, 1.3) * fire, body: { x: 545, y: 1190, h: 225, w: 165 }, neck: { w: 58 }, L: { at: [lerp(300, 330, shove), 1385], ang: 110, via: [[340, 1290]], w: 1.05 }, R: { at: [lerp(790, 760, shove), 1375], ang: 70, via: [[745, 1290]], w: 1.05, stitches: 0.8, stitchU: 0.2 } })); let b = ""; [[-30, 40, 15], [44, -8, 13], [10, 58, 12], [-48, -20, 12], [30, 30, 9], [4, -44, 11]].forEach(([lo, la, r0], i) => { const u = clamp(bl * 1.7 - i * 0.14); if (u <= 0) return; const c = D.at.pr(lo, la), q = r0 * k / 180 * u, d = poly(Array.from({ length: 11 }, (_, j) => { const an = j / 11 * 6.283, w = q * (0.8 + 0.45 * rnd(j, i)); return [c[0] + Math.cos(an) * w, c[1] + Math.sin(an) * w]; })); b += pth(d, M.charS, 0.85) + ln(d, 3.5, E.ember, 0.9 * u); }); return D.svg + b; };
  const front = () => {
    const pX = 60 * (1 - shove), jab = 10 * hz(s, 1.6) * (s > 0.6 ? 1 : 0), fk = [[70 - pX, 1560], [430 - pX + jab, 1262]], pl = [[1040 + pX, 1420], [690 + pX - jab, 1235]], bar = (a, b, w, c, cS) => { const an = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = [-Math.sin(an) * w / 2, Math.cos(an) * w / 2], d = poly([[a[0] + nx[0], a[1] + nx[1]], [b[0] + nx[0], b[1] + nx[1]], [b[0] - nx[0], b[1] - nx[1]], [a[0] - nx[0], a[1] - nx[1]]]); return inkd(d, c, 7) + ln(`M${pt([a[0] + nx[0] * 0.4, a[1] + nx[1] * 0.4])}L${pt([b[0] + nx[0] * 0.4, b[1] + nx[1] * 0.4])}`, w * 0.3, cS, 0.8); };
    const fa = Math.atan2(fk[1][1] - fk[0][1], fk[1][0] - fk[0][0]), fw = (u, v) => pt([fk[1][0] + Math.cos(fa) * u - Math.sin(fa) * v, fk[1][1] + Math.sin(fa) * u + Math.cos(fa) * v]), pr3 = `M${fw(0, 0)}L${fw(14, 0)}M${fw(14, -34)}Q${fw(4, 0)} ${fw(14, 34)}M${fw(14, -34)}L${fw(96, -28)}M${fw(14, 0)}L${fw(104, 0)}M${fw(14, 34)}L${fw(96, 28)}`, fork = ln(pr3, 17, INK) + ln(pr3, 9, E.tine) + bar(fk[0], fk[1], 24, M.spoon, M.spoonD), plank = bar(pl[0], pl[1], 62, M.plank, M.plankD);
    const at = (q, u) => [lerp(q[0][0], q[1][0], u), lerp(q[0][1], q[1][1], u)];
    const m = who("master", { x: 92 - pX, y: 1010, k: 285, t, yaw: 140, headYaw: 132, lean: 9, legs: false, light: L, rim: E.fireRim, shake: 0, hands: { L: { at: at(fk, 0.3), z: 0.8, over: true, pose: "grip", aim: [0.8, -0.5, 0] }, R: { at: at(fk, 0.62), z: 0.8, over: true, pose: "grip", aim: [0.8, -0.5, 0] } } }, {}), q = who("second", { x: 1000 + pX, y: 985, k: 285, t, yaw: -140, headYaw: -132, lean: -9, legs: false, light: L, rim: E.fireRim, hands: { R: { at: at(pl, 0.28), z: 0.8, over: true, pose: "grip", aim: [-0.8, -0.5, 0] }, L: { at: at(pl, 0.6), z: 0.8, over: true, pose: "grip", aim: [-0.8, -0.5, 0] } } }, {});
    const b = who("boy", { x: 790, y: 1545, k: 285, t, yaw: lerp(-62, -34, away), headYaw: lerp(-78, 34, away), pitch: 12 * away, roll: -3 + 8 * away, legs: false, light: { ...L, a: 0.4 }, rim: E.moonRim, thin: 0.2, expr: ex(s, [[0, "afraid"], [1.95, "eyesShut", 0.25]]), look: [-0.7, -0.6], hands: null }, {});
    return m.back + m.front + q.back + q.front + fork + plank + m.hands + q.hands + b.back + b.front;
  };
  // low flames before her: her face stays clear
  const tongue = (X, Y, w, h, i) => { const q = 0.82 + 0.18 * Math.sin(s * (7 + rnd(i, 1) * 4) + i * 2), H = h * q, l = 0.35 * w * Math.sin(s * 5 + i * 1.7), d = (k) => `M${f1(X - w * k)} ${f1(Y)}C${f1(X - w * 1.15 * k)} ${f1(Y - H * 0.4 * k)} ${f1(X - w * 0.2 * k + l)} ${f1(Y - H * 0.55 * k)} ${f1(X + l * 1.4)} ${f1(Y - H * k)}C${f1(X + w * 0.35 * k + l)} ${f1(Y - H * 0.6 * k)} ${f1(X + w * 1.2 * k)} ${f1(Y - H * 0.4 * k)} ${f1(X + w * k)} ${f1(Y)}Z`; return pth(d(1), E.flame, 0.92) + pth(d(0.7), E.flameL, 0.95) + pth(d(0.38), E.flameCore, 0.9); };
  const flames = fire > 0.45 ? [[300, 150, 62, 330], [410, 100, 52, 230], [520, 130, 58, 200], [640, 90, 52, 240], [765, 150, 64, 350]].map(([X, , w, h], i) => tongue(X, 1392, w, h * seg(fire, 0.42, 1), i)).join("") : "";
  // sparks
  let sp = ""; for (let i = 0; i < 26; i++) { const per = 1 + rnd(i, 3), q = ((s + i * 0.37) % per) / per, a = fire * (1 - q); if (a > 0.05) sp += `<circle cx="${f1(270 + 540 * rnd(i, 1) + 40 * Math.sin(q * 6 + i))}" cy="${f1(1350 - 900 * q * (0.6 + rnd(i, 2) * 0.5))}" r="${f1((4 + 6 * rnd(i, 5)) * (1 - 0.5 * q))}" fill="${i % 2 ? E.flameL : E.flame}" opacity="${f1(a * 10) / 10}"/>`; }
  return hearthFrame({ t, fire, z: tk(s, [[0, 1], [x.d, 1.08]]), at: [560, 1000], between, front: () => flames + sp + front(), set: { stage: 2 } });
};
// 16: nobody knocked
SHOT[16] = (t, x) => {
  const s = x.s, kn = x.knocks[0] - x.t0, thaw = kn + 0.62, lau = kn + 1.0, fr = s >= kn && s < thaw, tt = s < kn ? t : s < thaw ? x.knocks[0] : t, w = s < kn ? 1 : 0, sc = (ph) => Math.sin(Math.min(s, kn) * 5.2 + ph), ha = seg(s, lau, lau + 0.35), dart = fr ? (s < kn + 0.12 ? 0 : s < kn + 0.34 ? 1 : -1) : 0;
  const pot = [540, 1580], air = seg(s, kn - 0.55, kn), cup = go(s, thaw - 0.05, thaw + 0.4, 0.05), cupA = [880, lerp(1512, 1210, cup)];
  const hh2 = hz(s, 3.2) * ha, gm = [lerp(400 + 26 * sc(0), 408, air) - 10 * ha, lerp(1420 + 8 * sc(1), 1235, air) + 30 * ha + 14 * hh2], gb = [lerp(612 + 22 * sc(2), 664, air), lerp(1410 + 8 * sc(3), 1265, air) + 30 * ha - 10 * hh2], ga = [lerp(712 + 22 * sc(4), 716, air), lerp(1432, 1190, air) + 50 * ha - 12 * hh2];
  const E1 = (l) => ex(s, [[0, "chew"], [kn, "afraid", 0.06], [thaw + 0.12, l === "second" ? "relief" : "stopped", 0.2], [lau, "laugh", 0.25]]), hh = hz(s, 3.2) * ha, mix2 = (a, b, u) => lerp(a, b, u);
  const sps = (g, a, l = 250) => TR.spoon({ x: g[0], y: g[1], ang: a, len: l, load: air > 0.05 ? "soup" : null, t }).svg, things = (R) => TR.contact({ x: pot[0], y: 1730, w: 170, h: 30, a: 0.5 }) + "" + TR.pot({ x: pot[0], y: pot[1], r: 150, fill: 0.12, t }).svg + (cup < 0.05 ? TR.contact({ x: 880, y: 1572, w: 52, h: 14, a: 0.5 }) : "") + TR.bowl({ x: 190, y: 1590, r: 78, fill: 0, kind: 1 }).svg;
  return tableFrame({ t: tt, room: 3, shake: x.knock * 0.35, spoon: null, things, z: tk(s, [[0, 1.06], [x.d, 1.12]]), at: [540, 900],
    master: { x: 236, y: 700 - 4 * Math.abs(hh), yaw: 20, headYaw: mix2(24, 30, ha), pitch: mix2(fr || s > kn ? 4 : 13, -9, ha), roll: 3 * ha + 2 * hh, lean: 4, thin: 0.5, shake: 0.9 * ha, idle: fr ? 0 : 1, expr: E1("master"), look: [fr ? 0.9 * dart : s < kn ? 0.5 : 0.8, fr ? 0 : 0.5 * w], hands: { R: { at: gm, z: 1.0, over: true, pose: "grip", aim: [0.5, 0.5 - 0.9 * air, 0.1], swing: 24 }, L: { at: [70, 1545], z: 0.8, pose: "relax", aim: [0.5, 0.9, 0.2], swing: 10 } } },
    second: { yaw: -18, headYaw: mix2(-24, -30, ha), pitch: mix2(fr || s > kn ? 4 : 13, -7, ha), roll: -4 * ha - 2 * hh, lean: -4, thin: 0.55, shake: 0.9 * ha, idle: fr ? 0 : 1, expr: E1("second"), look: [fr ? -0.9 * dart : s < kn ? -0.5 : s < lau ? 0.3 : -0.6, fr ? 0 : s < lau ? 0.7 : 0], hands: { L: { at: ga, z: 1.0, pose: "grip", aim: [-0.6, 0.6 - 0.9 * air, 0.1], swing: 24, pole: undefined }, R: { at: [cupA[0] + 38, cupA[1] + 34], z: 0.95, over: true, pose: "grip", aim: [-0.7, -0.4, 0.1] } } },
    mid: { x: 540, y: 806, k: 258, yaw: 0, headYaw: 4 * hh, pitch: mix2(fr || s > kn ? 0 : 14, -6, ha), roll: 3 * hh, thin: 0.3, shake: 0.7 * ha, idle: fr ? 0 : 1, expr: ex(s, [[0, "calm"], [kn, "afraid", 0.06], [lau + 0.1, "laugh", 0.3]]), look: [fr ? 0.9 * dart : 0, fr ? 0 : 0.7 * w], hands: { R: { at: gb, z: 1.0, pose: "grip", aim: [-0.3, 0.8, 0.1], swing: 20 }, L: { at: [470, 1640], z: 0.3, over: false, pose: "relax", aim: [0, 1, 0] } } },
    extra: sps(gb, 118 + 132 * air, 210) + sps(ga, 146 + 154 * air) + sps(gm, 42 - 172 * air) + TR.cup({ x: cupA[0], y: cupA[1], r: 48, tip: -10 * cup }).svg });
};
// 17: they don't know
SHOT[17] = (t, x) => {
  const s = x.s, v = V.BACKS, R = TH.hut("BACKS", { t, stage: 4, lamp: lerp(1, 0.62, seg(s, 0.9, 1.9)) }), op = tk(s, [[0.68, 0], [0.92, 0.1], [1.12, 0.12], [1.34, 1]]) * (s > 1.5 && s < 1.66 ? Math.abs((s - 1.58) / 0.08) : 1), a = seg(s, 0.64, 0.8), look = tk(s, [[1.36, [0, 0]], [1.66, [-0.9, -0.7]], [1.82, [-0.9, -0.7]], [1.98, [0.9, -0.7]]]), up = 20 * seg(s, 0.6, 1.4);
  const o = (w, i, e) => { const j = hz(s, 3.2, i); return inMood(x, "lamp", 0.55 * seg(s, 0.9, 1.9), () => who(w, { ...P("BACKS", w), y: V.BACKS.people[w][1] - 7 * Math.abs(j), t, table: v.tableBack, legs: false, yaw: 180, headYaw: 180 + 14 * hz(s, 0.7, i), roll: 5 * j, pitch: -10, shake: 1, thin: 0.5, light: { from: [560, 470], col: E.lampPool, a: 0.25 }, rim: E.lampPool, expr: "laugh", hands: null, ...e }, {})); };
  const m = o("master", 0), b = o("boy", 1.6), q = o("second", 3), [e1, e2] = R.at.eyes ?? v.eyes;
  // the heap lifts a little round the eyes: two brows of ash
  const c = [(e1[0] + e2[0]) / 2, e1[1]], hump = `M${c[0] - 700} 2060V${c[1] + 210}C${c[0] - 470} ${f1(c[1] - 40)} ${c[0] - 230} ${f1(c[1] - 122 - up)} ${c[0]} ${f1(c[1] - 132 - up)}C${c[0] + 230} ${f1(c[1] - 122 - up)} ${c[0] + 470} ${f1(c[1] - 40)} ${c[0] + 700} ${c[1] + 210}V2060Z`;
  let clods = ""; for (let i = 0; i < 46; i++) { const X = c[0] + (rnd(i, 21) - 0.5) * 1060, Y = c[1] - 40 + 380 * rnd(i, 22), w = 10 + 26 * rnd(i, 23); if (Math.abs(X - e1[0]) < 110 && Math.abs(Y - e1[1]) < 100 || Math.abs(X - e2[0]) < 110 && Math.abs(Y - e2[1]) < 100 || Y < c[1] + 0.0011 * (X - c[0]) ** 2 - 70) continue; clods += i % 5 === 0 ? `<circle cx="${f1(X)}" cy="${f1(Y)}" r="${f1(3 + 4 * rnd(i, 24))}" fill="${E.ember}" opacity="${f1(5 + 4 * Math.sin(t * 2 + i)) / 10}"/>` : pth(`M${f1(X - w)} ${f1(Y)}l${f1(w * 0.7)} ${f1(-w * 0.5)}l${f1(w)} ${f1(w * 0.2)}l${f1(w * 0.2)} ${f1(w * 0.4)}Z`, i % 2 ? M.charL : M.charD, 0.5); }
  let dust = ""; for (let i = 0; i < 12; i++) { const q0 = s - 0.62 - 0.05 * i; if (q0 > 0 && q0 < 0.7) dust += `<circle cx="${f1(c[0] + (rnd(i, 1) - 0.5) * 620)}" cy="${f1(c[1] - 120 + 330 * q0 * q0 + 40 * rnd(i, 2))}" r="${f1(5 + 7 * rnd(i, 3))}" fill="${M.charL}" opacity="${f1(8 * (1 - q0 / 0.7)) / 10}"/>`; }
  return push({ z: tk(s, [[0, 1.02], [0.6, 1.03], [x.d, 1.1]]), at: [540, 1420] }, R.back + m.back + m.front + q.back + q.front + b.back + b.front + R.table + R.things + R.front + `<g opacity="${f1(10 * seg(s, 0.55, 0.85)) / 10}">${inkd(hump, mix(M.charS, M.char, 0.35), 7)}${clods}</g>` + dust + emberEye(e1[0], e1[1] - up * 0.3, 72, op, look, a, 0, 3) + emberEye(e2[0], e2[1] - up * 0.3, 62, op, look, a, 0, 9) + R.light);
};
// 18: don't look
SHOT[18] = (t, x) => {
  const s = x.s, K = x.knocks.map((k) => k - x.t0), v = V.FREEZE, R = TH.hut("FREEZE", { t, stage: 4, shake: x.knock * 0.6 }), rise = seg(s, 0.45, 1.75), chew = s < K[1] ? 1 : 0, tc = chew ? t : x.knocks[1], mo = 3 * x.knock, eA = 0.35 + 0.65 * seg(s, 0.2, 0.9);
  const [e1, e2] = (R.at.eyes ?? v.eyes).map(([a, b]) => [a, b + 112 - 120 * rise]), bl = s > 1.28 && s < 1.42 ? Math.abs((s - 1.35) / 0.07) : 1, c = [(e1[0] + e2[0]) / 2, e1[1]];
  const head = ln(`M${f1(c[0] - 105)} ${f1(c[1] + 112)}Q${f1(c[0])} ${f1(c[1] + 186)} ${f1(c[0] + 105)} ${f1(c[1] + 112)}`, 13, E.emberD, 0.5 * rise);
  const L = { from: [540, 560], col: E.ember, a: 0.08 }, die = [[0, { name: "chew" }], [K[0], "smirk", 0.08], [K[0] + 0.16, "stopped", 0.3]], o = (w, d, e) => inMood(x, "lamp", 0.55 * (1 - 0.45 * rise), () => who(w, { ...P("FREEZE", w), y: P("FREEZE", w).y + mo, t: tc, table: v.tableBack, yaw: d * 6, headYaw: d * 8, pitch: 4, thin: w === "boy" ? 0.35 : 0.55, idle: chew, blink: 0, light: L, rim: E.fireRim, expr: ex(s, w === "boy" ? [[0, "chew"], [K[0], "stopped", 0.2], [K[1], "afraid", 0.2]] : die), look: tk(s, [[0, [d * 0.4, 0.3]], [K[0] + 0.1, [0, 0]], [K[1], [0, 0]], [K[1] + 0.16, [d * (w === "boy" ? 0 : 0.95), -0.05]]]), hands: null, ...e }, {}));
  const hd = (a, b0, c0, pl, prr) => ({ hands: { L: { at: [a, c0], z: 0.8, over: true, pose: "relax", aim: [0.3, 1, 0.2], ...(pl ? { pole: pl } : {}) }, R: { at: [b0, c0], z: 0.8, over: true, pose: "relax", aim: [-0.3, 1, 0.2], ...(prr ? { pole: prr } : {}) } } }), m = o("master", 1, { hands: { L: { at: [70, 1650], z: 0.8, over: true, pose: "relax", aim: [0.3, 1, 0.2] }, R: { at: [330, 1860], z: 0.2, over: false, pose: "relax", aim: [0, 1, 0] } } }), q = o("second", -1, { hands: { L: { at: [750, 1860], z: 0.2, over: false, pose: "relax", aim: [0, 1, 0] }, R: { at: [1012, 1650], z: 0.8, over: true, pose: "relax", aim: [-0.3, 1, 0.2] } } }), b = o("boy", 0, { ...hd(440, 640, 1690), headYaw: 0, look: tk(s, [[K[1], [0, 0.2]], [K[1] + 0.2, [0.1, 0]], [K[2] + 0.1, [0.9, -0.1]]]) }), mq = q.at.mouth, cu = s - K[2], crumb = (a, b0) => inkd(`M${f1(a - 13)} ${f1(b0)}l10 -12l15 4l5 13l-14 9Z`, M.crumb, 5), cr = cu < 0 ? crumb(mq[0] + 26, mq[1] + 16) : mq[1] + 16 + 1500 * cu * cu < 1580 ? crumb(mq[0] + 26, mq[1] + 16 + 1500 * cu * cu) : crumb(mq[0] + 40, 1590);
  return push({ z: tk(s, [[0, 1], [x.d, 1.05]]), at: [540, 900] }, R.back + head + emberEye(e1[0], e1[1], 44, 0.95 * bl, [0, 0.1], eA, 0.8) + emberEye(e2[0], e2[1], 44, 0.95 * bl, [0, 0.1], eA, 0.8) + m.back + m.front + q.back + q.front + R.table + b.back + b.front + R.things + m.hands + q.hands + b.hands + cr + R.front + R.light);
};
export const HAS = Object.keys(SHOT).map(Number);
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](t, x); }

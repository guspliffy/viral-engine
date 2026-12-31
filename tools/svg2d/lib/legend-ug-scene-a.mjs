// The Unquiet Grave: THE GRAVE, shots 1-9. SA (Opus 5.6), 22 Dec 2026.
// ============================== USAGE ==============================
//   import * as SA from "./legend-ug-scene-a.mjs";      the board does UG.resetIds() + UG.mood() first
//   SA.draw(shot, t, x) -> svg body (set, people, light; the board adds mood, grade, vignette, grain, captions).   HAS = the shots that stand.   x = the board's kit (kitAt).
//   One function per framing, plain numbers in: side (1) | top (2, 3A; 17 may borrow it) | handin (3B) | two (4) | cut (5; 15A may borrow it) | kiss (6, 9A, 9B) | sink (7) | tomface (8A) | under (8B). Every one takes { t, cam: { z, at, dx, dy }, ... }.
//   SA.lit(svg, { dx, dy, amt, rim, w })   the light pass over a person: violet shadow side + one 4 px moon rim. dx, dy = screen direction TOWARD the moon.
//   SA.tk / ex / seg / go / bump = eased tracks (t, keys).   Pure functions of x.s, x.word(), x.voEnd(), x.d. No random, no clock.
// ===================================================================
import * as UG from "./legend-ug-look.mjs";
import * as UP from "./legend-ug-plan.mjs";
import { yard } from "./legend-ug-yard.mjs";
import * as RC from "./folklore/cast/rose-clay.mjs";
import * as CU from "./folklore/cast/ug-closeups.mjs";
import * as HN from "./folklore/cast/ug-hands.mjs";
import { roseHead } from "./folklore/cast/rose-head.mjs";
import { roseBody } from "./folklore/cast/rose-body.mjs";
import { tomHead, blinkAt } from "./folklore/cast/ug-heads.mjs";
import { tomBody } from "./folklore/cast/ug-bodies.mjs";
const { E, clamp, lerp, hash } = UG, V = UP.VIEWS, r1 = (v) => Math.round(v * 10) / 10, F = 1 / 30;

// ---------- time
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (s, a, b) => ease((s - a) / (b - a));
export const lin = (s, a, b) => clamp((s - a) / (b - a));
export const go = (s, a, b, over = 0.06) => { const u = (s - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };
export const bump = (s, a, len = 0.34) => { const u = (s - a) / len; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * Math.pow(u, 0.6)); };
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export function tk(s, K) { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((s - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
export function ex(s, K, dur = 0.22) { let i = 0; while (i < K.length - 1 && s >= K[i + 1][0]) i++; if (!i) return K[0][1]; const u = (s - K[i][0]) / (K[i][2] ?? dur); return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const slow = (t, hz, ph = 0) => Math.sin(t * hz * Math.PI * 2 + ph);

// ---------- light on people: crisp, never a veil
export function lit(svg, o = {}) {
  if (!svg) return ""; const id = UG.uid("l"), dx = o.dx ?? 10, dy = o.dy ?? -20, amt = o.amt ?? 1, w = o.w ?? 4, L = Math.hypot(dx, dy);
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-120" y="-120" width="1320" height="2160" color-interpolation-filters="sRGB">` +
    `<feOffset in="SourceAlpha" dx="${r1(dx)}" dy="${r1(dy)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out"/><feGaussianBlur stdDeviation="${r1(L * 0.4)}"/><feComposite in2="SourceAlpha" operator="in" result="b"/><feFlood flood-color="#1a1040" flood-opacity="${r1(0.5 * amt * 100) / 100}"/><feComposite in2="b" operator="in" result="s"/>` +
    `<feMorphology in="SourceAlpha" operator="erode" radius="${o.ink ?? 6}" result="e"/><feOffset in="e" dx="${r1(-w * dx / L)}" dy="${r1(-w * dy / L)}" result="eo"/><feComposite in="e" in2="eo" operator="out" result="r"/><feFlood flood-color="${o.col ?? E.moonRim}" flood-opacity="${o.rim ?? 0.8}"/><feComposite in2="r" operator="in" result="rr"/>` +
    `<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="s"/><feMergeNode in="rr"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`;
}
const cam = (c, body) => (c ? `<g transform="${UP.push(c.z ?? 1, c.at ?? [540, 960], c.dx ?? 0, c.dy ?? 0)}">${body}</g>` : body);

// ---------- one whole person
function tom(pose, st, ho = {}) { const b = tomBody(pose, st), { dyaw = 0, droll = 0, hist, ...o } = ho, at = b.at.headAt, now = hist?.(st.t), past = hist && ((q) => { const v = hist(q); return { x: at.x + v[0] - now[0], y: at.y, roll: at.roll + droll + v[1] - now[1] }; }), h = tomHead({ ...at, t: st.t, seed: 3, ...(past ? { past } : {}), ...o, yaw: at.yaw + dyaw, roll: at.roll + droll }); return { b, h, under: h.back + b.back + b.front + h.front, hands: b.hands, handsUnder: b.handsUnder ?? "" }; }
function rose(pose, st, ho = {}) { const b = roseBody(pose, st), { dyaw = 0, droll = 0, dx = 0, dy = 0, ...o } = ho, at = b.at.headAt, h = roseHead({ stage: st.stage, t: st.t, ...at, x: at.x + dx, y: at.y + dy, ...o, yaw: at.yaw + dyaw, roll: at.roll + droll }); return { b, h, under: h.back + b.back + b.front + h.front, hands: b.hands, handsUnder: b.handsUnder ?? "" }; }

// =====================================================================================================================================
// framings
// =====================================================================================================================================
// her hand on his mouth: under the nose, round the jaw to the ear, so that both shut eyes and her own lips stay free (key-I1)
export const PALM = { dx: -42, dy: 38, ang: -138, rx: 40 };
export function side(st) {   // 1
  const t = st.t, Y = yard("SIDE", t), T = tom("lieGrave", { ...V.SIDE.at.t, t, sob: st.sob ?? 0, breath: 1.4 }, { expr: st.exprT ?? "weep", tears: st.tears ?? 0, blink: 0, droll: st.drollT ?? 0, redEyes: 1 });
  const R = rose("grave", { ...V.SIDE.at.r, t, stage: 1, reach: st.reach ?? 1, near: { mouth: [T.h.at.mouth[0] + PALM.dx, T.h.at.mouth[1] + PALM.dy], ang: PALM.ang } }, { dx: PALM.rx, expr: st.exprR ?? "hurtSmile", talk: st.talk ?? 0, look: st.look ?? [-0.5, -0.8], droll: st.drollR ?? 0, hair: { mode: "lie" } });
  return cam(st.cam, Y.back + lit(T.under + T.handsUnder + T.hands, { dx: 12, dy: -18 }) + lit(R.under + R.handsUnder + R.hands, { dx: 8, dy: -20, amt: 0.8 }) + (st.over?.(T, R) ?? "") + Y.front + Y.over);
}
export function top(st) {   // 2, 3A
  const t = st.t, Y = yard("TOP", t, { run: st.run ?? 0 }), h = roseHead({ ...V.TOP.at.r, t, stage: 1, hair: { mode: "sun", sway: 0, fall: -1 }, ...st.head });   // fall -1 = the fan that keeps the parting free (rose-hair `up`)
  return cam(st.cam, Y.back + lit(h.back + h.front, { dx: 10, dy: -16, amt: 0.7, rim: 0.5 }) + (st.over?.(h, Y) ?? "") + Y.front + Y.over);
}
export function handin(st) { const Y = yard("HANDIN", st.t, { dress: 0, run: st.run ?? 0 }); return cam(st.cam, Y.back + CU.handIn({ t: st.t, ...st.hand }).svg + Y.front + Y.over); }
export function two(st) {   // 4
  const t = st.t, Y = yard("TWO", t), T = tom("lieGrave", { ...V.TWO.at.t, t, breath: 1.2 }, { droll: st.drollT ?? 0, dyaw: st.dyawT ?? 0, ...st.headT });
  const R = rose("grave", { ...V.TWO.at.r, t, stage: 1, reach: 0 }, { cheek: 1, hair: { mode: "lie" }, ...st.headR });
  return cam(st.cam, Y.back + lit(T.under + T.handsUnder + T.hands, { dx: 12, dy: -18 }) + lit(R.under + R.handsUnder + R.hands, { dx: 8, dy: -20, amt: 0.8 }) + (st.over?.(T, R) ?? "") + Y.front + Y.over);
}
const HOLE_PX = [11, 8, 13, 9, 12, 14, 8.5, 17, 15, 10];   // the year of tears: the body's own holes, worn wider
export function cut(st) {   // 5; his hand strokes her hair beside the neck, so his arm leaves her mouth free
  const t = st.t, Y = yard("CUT", t), R = rose("inEarth", { ...V.CUT.at.r, t, stage: 1 }, { cheek: 1, strand: 1, ...st.headR }), q = 0.5 - 0.5 * Math.cos((st.stroke ?? 0) * 2 * Math.PI), T = tom("lieCut", { ...V.CUT.at.t, t, stroke: st.stroke ?? 0, near: { target: [652 + 8 * q, 716 + 26 * q] } }, { ...st.headT });
  return cam(st.cam, Y.back + lit(R.under + R.handsUnder + R.hands, { dx: 8, dy: -5, amt: 0.6, ink: 4, w: 3, rim: 0.4 }) + (st.over?.(R) ?? "") + lit(T.under + T.handsUnder + T.hands, { dx: 6, dy: -9, ink: 4, w: 3 }) + Y.front + Y.over);
}
export function kiss(st) {   // 6, 9A, 9B: same camera, three nights
  const t = st.t, night = st.night ?? 1, stage = night === 1 ? 1 : 2, Y = yard("KISS", t, { night });
  const T = tom("kissBust", { ...V.KISS.at.t, x: V.KISS.at.t.x + (st.tx ?? 0), t, up: night === 1 ? 0 : 1, lean: st.lean ?? 1, breath: st.breath ?? 1 }, { redEyes: night === 1 ? 0.35 : 0.55, ...st.headT });
  const R = rose("kiss", { ...V.KISS.at.r, x: V.KISS.at.r.x + (st.rx ?? 0), t, stage, out: st.out ?? 0, hand: st.hand ?? 0, near: { mouth: [T.h.at.mouth[0] + (st.pd?.[0] ?? -78), T.h.at.mouth[1] + (st.pd?.[1] ?? 34)], ang: st.ang ?? -146 } }, { cheek: 1, strand: 1, ...st.headR });
  return cam(st.cam, Y.back + lit(T.under + T.handsUnder + T.hands, { dx: 20, dy: -12 }) + lit(R.under + R.handsUnder + R.hands, { dx: -14, dy: -14, amt: 0.8 }) + Y.front + Y.over);
}
export function sink(st) {   // 7
  const t = st.t, Y = yard("SINK", t, { sink: st.sink ?? 0, fingers: { x: V.SINK.at.fingers.x - 84, y: V.SINK.at.fingers.y + 128 } }), a = V.SINK.at.r, h = roseHead({ ...a, y: a.y + (st.dy ?? 0), t, stage: 1, cheek: 1, strand: 1, hair: { mode: "lie", fan: st.fan ?? [205, 280, 20] }, ...st.head });
  return cam(st.cam, Y.back + `<g clip-path="${Y.sink.clip}">${lit(h.back + h.front, { dx: 10, dy: -16, amt: 0.7, rim: 0.5 })}</g>` + Y.mid + `<g transform="translate(-84 128)">` + CU.fingers({ t, slip: st.slip ?? 0 }).svg + "</g>" + Y.front + Y.over);   // lower than the plan: her talking mouth stays free
}
export function tomface(st) { const t = st.t, Y = yard("TOMFACE", t), T = tom("faceBust", { ...V.TOMFACE.at.t, t, breath: st.breath ?? 1.2, sh: st.sh ?? 0 }, st.head); return cam(st.cam, Y.back + lit(T.under + T.handsUnder + T.hands, { dx: 20, dy: -14 }) + (st.over?.(T) ?? "") + Y.front + Y.over); }   // 8A
export function under(st) { const t = st.t, Y = yard("UNDER", t, { jump: st.jump ?? 0 }), h = roseHead({ ...V.UNDER.at.r, t, stage: 2, cheek: 1, temple: 1, hair: { mode: "sun", sway: 0 }, ...st.head }); return cam(st.cam, Y.back + h.back + h.front + Y.front + Y.over); }   // 8B

// =====================================================================================================================================
// the shots
// =====================================================================================================================================
const S = {};
S[1] = (t, x) => {
  const s = x.s, f0 = x.d - 0.45, reach = lerp(0.6, 1, go(s, -0.12, 0.3, 0));
  const over = (T) => {   // THE TEAR: it stands on his lashes from frame 0, rolls down the nose, hangs, falls to her cheek = the cut
    const a = T.h.at.lash, n = T.h.at.noseTip, P = [[a[0] + 4, a[1] + 8], [lerp(a[0], n[0], 0.5) + 8, lerp(a[1], n[1], 0.45)], [n[0] + 2, n[1] + 6]], k = V.SIDE.at.t.k, size = 66;
    if (s < 0.7) return RC.tear({ mode: "hang", from: P[0], u: lerp(0.55, 1, ease(s / 0.7)), k, size, t });
    if (s < 1.25) return RC.tear({ mode: "run", path: P, u: ease((s - 0.7) / 0.55), k, size, t, trail: 0 });
    if (s < f0) return RC.tear({ mode: "hang", from: P[2], u: lerp(0.8, 1, lin(s, 1.25, f0)), k, size: size + 4, t });
    return RC.tear({ from: P[2], to: [668, 1158], u: lerp(0.02, 0.97, lin(s, f0, x.d - F)), k, size: size + 4, t });
  };
  return side({ t, reach, over, sob: 0.5 + 0.5 * slow(s, 0.9), drollT: 1.2 * slow(s, 0.45), talk: x.talk("L01", t), exprR: ex(s, [[0, "serious"], [1.3, "hurtSmile", 0.4]]), look: tk(s, [[0, [-0.6, -0.9]], [f0, [-0.6, -0.9]], [f0 + 0.2, [-0.75, -0.6]]]), cam: { z: lerp(1, 1.055, ease(x.u)), at: [500, 1010] } });
};
S[2] = (t, x) => {
  const s = x.s, land = 0.12, hu = lin(s, land + 2 * F, land + 10 * F), hurt = tk(s, [[land, 0], [land + 0.07, 1], [land + 0.3, 1], [land + 0.62, 0]]);
  const over = (h) => { const c = h.at.cheekL, k = V.TOP.at.r.k; return s < land ? RC.tear({ from: [c[0] + 6, -420], to: c, u: lerp(0.35, 1, s / land), k, size: 110, t }) : s < land + 0.45 ? RC.tear({ mode: "land", from: c, to: c, u: (s - land) / 0.45, k, size: 110, t, seed: 5 }) : s < land + 1.5 ? RC.steam([c[0], c[1] - 20], { u: (s - land - 0.45) / 1.05, k, seed: 3 }) : s > x.d - 0.75 ? RC.tear({ mode: "hang", from: [c[0] + 4, c[1] + 26], u: ease((s - x.d + 0.75) / 0.75), k, size: 84, t }) : ""; };   // at the end the water wells up in the hole again: 3A lets it run
  return top({ t, over, head: { cheek: hu, wet: seg(s, land, land + 0.3), droll: 0, roll: V.TOP.at.r.roll - 4 * hurt, expr: ex(s, [[0, "calm"], [0.55, "sad", 0.5]]), hurt, shut: tk(s, [[land, 0], [land + 0.06, 1], [land + 0.36, 1], [land + 0.75, 0.12]]), look: tk(s, [[0, [0.25, -0.5]], [0.5, [0, 0.3]], [0.95, [0, 0]]]) }, cam: { z: s < land ? 1.05 : lerp(1.085, 1.05, go(s, land, land + 0.35)) + 0.02 * seg(s, 0.9, x.d), at: [650, 1060] } });
};
S[3] = (t, x) => {
  const s = t - x.f0, d = x.f1 - x.f0;
  if (x.framing === "A") {
    const u = lin(s, 0, d), e = Math.pow(u, 1.7), go900 = 900 * e;
    const over = (h, Y) => RC.tear({ mode: "run", path: [h.at.cheekL, ...Y.at.run.slice(1)], u: lerp(0.02, 0.62, Math.pow(u, 1.45)), k: 760, size: 96, t });
    return top({ t, run: 1, over, head: { cheek: 1, wet: 1, shut: 0.12, expr: "sad", look: [0, 0] }, cam: { z: 1.07, at: [650, 1060], dy: -go900 } });
  }
  const r2 = x.word("L03", 10) - x.f0;   // "Rose."
  return handin({ t, hand: { fall: lin(s, 0, 0.35), hole: lin(s, 0.35, 0.35 + 8 * F), out: lin(s, 0.52, 0.98), fall2: lin(s, r2 - 0.34, r2), out2: lin(s, r2 + 0.02, r2 + 0.46), curl: tk(s, [[0.36, 0], [0.56, 0.9], [1.3, 0.35], [r2, 0.35], [r2 + 0.16, 1], [d, 0.6]]) }, cam: { z: lerp(1.02, 1.1, ease(s / d)), at: [540, 1060] } });
};
S[4] = (t, x) => {
  const s = x.s, no = x.word("L05", 0) - x.t0, open = seg(s, 0.3, 0.5), str = seg(s, 0.05, 0.36);
  const over = (T, R) => {   // two fingers draw the strand over the hole, then the hand sinks back into the turf
    const c = R.h.at.cheekL, p = tk(s, [[0, [c[0] + 88, c[1] - 66]], [0.05, [c[0] + 88, c[1] - 66]], [0.36, [c[0] - 4, c[1] + 6]], [0.5, [c[0] - 2, c[1] + 14]], [0.95, [c[0] + 60, 1880]]]);
    if (s > 0.95) return ""; const H = HN.handAt("rose", "pull", { by: "tip", grip: p, ang: -104, side: -1, k: 470, fdir: -84, cover: "sleeve", touch: s < 0.5 ? { id: "rose", at: p } : undefined }), W = H.at.wrist;
    return lit(CU.sleeve({ from: [W[0] - 30, W[1] + 760], via: [W[0] - 34, W[1] + 330], to: W, k: 470, who: "rose" }).svg + H.svg, { dx: 8, dy: -20, amt: 0.7 });
  };
  return two({ t, over, drollT: tk(s, [[0.2, 0], [0.7, 3], [no + 0.3, 3], [x.d, 0]]) , headT: { expr: ex(s, [[0, "weep"], [0.3, "worried", 0.2], [no + 0.35, { name: "worried", ms: 0.1 }, 0.5]]), blink: s < 0.5 ? 1 - open : blinkAt(t, 2), look: [0.5, 0.75], talk: x.talk("L04", t) },
    headR: { strand: str, talk: x.talk("L05", t), expr: ex(s, [[0, "sad"], [no - 0.08, "lieSmile", 0.14]]), look: tk(s, [[0, [0.3, 0.5]], [0.34, [0.2, 0.3]], [0.5, [-0.8, -0.7]]]) }, cam: { z: lerp(1, 1.05, ease(x.u)), at: [600, 1080] } });
};
S[5] = (t, x) => {
  // close on the two faces at the grass line; on "That was all he saw" straight down through the turf to her dress; c = the point of the set that stands at p on screen
  const s = x.s, g0 = x.word("L06", 10) - x.t0 - 0.04, e = seg(s, g0, g0 + 1.2), z = lerp(lerp(2.04, 2.14, ease(s / g0)), lerp(1.58, 1.62, lin(s, g0 + 1, x.d)), e), c = [lerp(565, 600, e), lerp(590, 1345, e)], p = [540, lerp(1180, 960, e)];
  const over = (R) => {   // a year of tears: 8 drops on their own clocks, each comes out of one hole and falls past the next
    const Hs = R.b.holes.map(([hx, hy, r], i) => [hx, hy, HOLE_PX[i] ?? r]); let q = Hs.map(([hx, hy, r], i) => RC.hole(hx, hy, r, { k: 172, cloth: 1, seed: i * 3 + 1, ang: 80, squash: 0.92 })).join(""); Hs.forEach(([hx, hy, r], i) => {  const per = 1.35 + 1.1 * hash(i * 7.3), u = ((t / per + hash(i * 17.8 + 3)) % 1 + 1) % 1; if (u < 0.22) q += RC.tear({ mode: "hang", from: [hx, hy + r * 0.6], u: u / 0.22, k: 172, size: 38, t }); else if (u < 0.86) { const v = (u - 0.22) / 0.64, y1 = Math.min(1800, hy + 470); q += `<g opacity="${v > 0.85 ? r1((1 - v) / 0.15 * 10) / 10 : 1}">` + RC.tear({ from: [hx, hy + r], to: [hx + 4, y1], u: v, k: 172, size: 38, t }) + "</g>"; } }); return q;
  };
  return cut({ t, over, stroke: 0.2 + s * 0.42, headT: { expr: "happy", look: [0.6, 0.5], blink: blinkAt(t, 1), droll: 1.5 * slow(s, 0.3) }, headR: { expr: { name: "hurtSmile", ms: 1.05, mw: 1.12, bi: 0.012, bo: -0.004 }, look: [-0.7, -0.3] }, cam: { z, at: [0, 0], dx: p[0] - c[0] * z, dy: p[1] - c[1] * z } });
};
S[6] = (t, x) => {
  const s = x.s, w = (id, n) => x.word(id, n) - x.t0, a0 = 0.5, h0 = a0 + 0.45, one = w("L08", 6), morn = w("L08", 9);
  const L = (q) => tk(q, [[0, 0.42], [a0, 0.46], [a0 + 0.75, 1], [a0 + 1.0, 0.965], [morn, 0.98], [x.d, 0.93]]);
  return kiss({ t, night: 1, lean: L(s) + 0.006 * slow(s, 0.28), hand: lin(s, h0 - 2 * F, h0 + 5 * F) , headT: { expr: ex(s, [[0, "happy"], [a0 + 0.1, "kiss", 0.3], [h0 + 0.32, { name: "happy", open: 1.05, low: 0.05 }, 0.16], [one, { name: "happy", open: 0.9 }, 0.4], [morn, "worried", 0.7]]), look: [0.8, 0.1], blink: s > h0 + 0.7 ? blinkAt(t, 2) : 0, talk: s < h0 + 0.1 ? x.talk("L07", t) : 0, hist: (q) => [366 * L(q - x.t0), 7 * L(q - x.t0)] },
    headR: { expr: ex(s, [[0, "calm"], [h0 - 0.1, "serious", 0.15]]), look: [-0.9, -0.1], talk: x.talk("L08", t), dx: 22 - 12 * seg(s, one, one + 0.8) }, cam: { z: lerp(1, 1.02, seg(s, 0, one)) + 0.12 * seg(s, one, x.d), at: [470, 1120] } });
};
S[7] = (t, x) => {
  const s = x.s, end = x.voEnd("L09") - x.t0, k = lin(s, 0.3, end), sl = seg(s, x.d - 0.55, x.d + 0.1);
  return sink({ t, sink: k, dy: 60 * ease(k), slip: sl, head: { expr: ex(s, [[0, "tender"], [1.5, "sad", 0.5]]), look: [-0.95, -0.35], talk: x.talk("L09", t) }, cam: { z: lerp(1.14, 1.24, ease(x.u)), at: [470, 1130], dy: lerp(20, -30, ease(x.u)) } });
};
S[8] = (t, x) => {
  const s = t - x.f0, w = (n) => x.word("L10", n) - x.t0;
  if (x.framing === "A") {
    const knew = w(3), one = w(4), dy = tk(s, [[0.04, -4], [0.26, -34], [0.42, -34], [0.68, 20], [knew + 0.08, 20], [knew + 0.4, -6]]);
    return tomface({ t, breath: 1.4, sh: 0.7 * seg(s, one, one + 0.2) * (1 - 0.6 * seg(s, one + 0.4, one + 0.9)), head: { dyaw: dy, expr: ex(s, [[0, "search"], [knew, "sly", 0.35], [one - 0.02, "squeeze", 0.16]]), look: tk(s, [[0, [-0.9, 0.1]], [0.3, [-0.9, 0]], [0.44, [0.95, 0]], [knew - 0.04, [0.9, 0]], [knew + 0.12, [0, 0.4]]]), pitch: tk(s, [[knew, 0], [knew + 0.4, 5], [one, 5], [one + 0.2, 9]]), tears: seg(s, one + 0.12, one + 1.1), blink: 0 }, cam: { z: lerp(1, 1.06, ease(x.u)), at: [540, 1000] } });
  }
  const snap = s < 4 * F - 1e-6 ? 1 : s < 5 * F - 1e-6 ? 0.45 : 0, j = s - 4 * F;
  return under({ t, jump: lin(s, 4 * F, 4 * F + 0.4), head: { shut: snap, expr: ex(s, [[0, "asleepSmile"], [4 * F, "hungry", 2 * F]]), look: [0, 0], roll: 4 }, cam: { z: j < 0 ? 1 : 1.045 + 0.05 * lin(j, 0, 1), at: [540, 1000], dx: j > 0 ? 9 * Math.exp(-j * 14) * Math.sin(j * 90) : 0 } });
};
S[9] = (t, x) => {
  const s = t - x.f0, w = (n) => x.word("L11", n) - x.f0;
  if (x.framing === "A") {
    const later = w(6), L = (q) => tk(q, [[0.04, 0.4], [later - 0.42, 0.94], [later + 0.1, 0.985], [x.f1 - x.f0, 0.95]]);
    return kiss({ t, night: 2, out: 0.5, lean: L(s), tx: 24, rx: -26, hand: lin(s, later - 0.12, later + 0.14), headT: { expr: ex(s, [[0, "inLove"], [0.35, "kiss", 0.3], [later + 0.16, { name: "happy", open: 0.9 }, 0.25]]), look: [0.8, 0], hist: (q) => [366 * L(q - x.f0), 7 * L(q - x.f0)] }, headR: { expr: "hungry", look: tk(s, [[0, [-0.9, -0.2]], [later - 0.5, [-0.8, 0.5]]]) }, cam: { z: lerp(1.02, 1.07, ease(s / 2)), at: [500, 1120] } });
  }
  const d = x.f1 - x.f0, didnt = w(12), L = (q) => tk(q, [[0, 0.72], [0.55, 0.985], [d, 1]]);
  return kiss({ t, night: 3, out: 1, lean: L(s) + 0.004 * slow(s, 0.3), tx: 30, rx: tk(s, [[0.35, -30], [didnt, -66], [d, -58]]), pd: [46, 78], ang: -98, hand: 0.93 * lin(s, didnt - 0.05, didnt + 1.0), headT: { expr: "kiss", hist: (q) => [366 * L(q - x.f0), 7 * L(q - x.f0)] }, headR: { expr: ex(s, [[0, "hungry"], [0.6, { name: "hungry", mo: 0.055 }, 0.9]]), look: [-0.75, 0.75] }, cam: { z: lerp(1.04, 1.12, ease(s / d)), at: [545, 1130] } });
};
export const HAS = Object.keys(S).map(Number);
export function draw(shot, t, x) { return S[shot](t, x); }

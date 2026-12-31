// The Red Envelope: HOME, THE RING AND THE HUG, shots 11-24. SB (Opus 5.6), 22 Dec 2026.
// ============================== USAGE ==============================
//   import * as SH from "./legend-re-scene-hug.mjs";      the board does RE.resetIds() + RE.mood() first
//   SH.draw(shot, t, x) -> svg body (set, people, light; the board adds mood, grade, vignette, grain, captions).   HAS = the shots that stand.   x = the board's kit (kitAt).
//   SH.two(st)          THE CAMERA OF SHOT 12, used again in 26. st = { t, z = 1 (push), at = [540, 1000] (its middle), dx, dy, room: { RH.home options: dip, lamp, door ... },
//                         behind: people BEHIND the table, front: people BEFORE the table, over: svg on top of everybody (before the set's front and light) }
//                         behind / front = a string | [ { svg, dir: 1 | -1 (the lamp is on screen right | left of this person), amt (1), rim (.9), raw: true (no light pass), feet: [[x, y, w], ...] (contact shadows) }, ... ] | (R) => one of these.
//                         TWO.jun, TWO.woman, TWO.linBehind = head centres + k (= RP.VIEWS.TWO.people). TWO.push(u) = the push of shot 12: { z, at } for u 0..1.
//   SH.lin(pose, st, head) | SH.jun(pose, st, head) -> { svg, b, h }   one whole person (body of re-bodies + head of re-heads, in the right order). head.droll / dyaw are added to the pose's own. head.mid = svg between body and hands (a held thing). head.hist = (t) => ({ lean, droll }) the same numbers at another time: the braid lags behind them.
//   SH.lit(svg, { dir, amt, rim, sh, moon })  the light pass over a person.   SH.tk / ex / go / seg = eased tracks.
//   e.g. 26:  SH.two({ t, ...SH.TWO.push(x.u), room: { dip }, behind: [{ svg: SH.lin("stand", {...}).svg, dir: 1 }], front: [{ svg: SH.jun("kneel", { head, k, u: 1, beg: 1, t }, { expr: "plead" }).svg, dir: 1 }, { svg: MEI.bride("stand", {...}).svg, dir: -1 }] })
// Pure functions of t. No random, no clock. Never an absolute board time: x.s, x.d, x.u, x.word().
// ===================================================================
import * as RE from "./legend-re-look.mjs";
import * as RP from "./legend-re-plan.mjs";
import * as RH from "./legend-re-home.mjs";
import * as RX from "./legend-re-props.mjs";
import * as RC from "./folklore/cast/re-closeups.mjs";
import * as HN from "./folklore/cast/re-hands.mjs";
import * as RB from "./folklore/cast/re-bodies.mjs";
import * as MEI from "./folklore/cast/paper-bride.mjs";
import { junHead, linHead, blinkAt } from "./folklore/cast/re-heads.mjs";
const { M, E, clamp, lerp, hash, mix } = RE, r1 = (v) => Math.round(v * 10) / 10;

// ---------- time
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
export const go = (t, a, b, over = 0.06) => { const u = (t - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
export function ex(t, K, dur = 0.22) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const d = K[i][2] ?? dur, u = (t - K[i][0]) / d; return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const slow = (t, hz, ph = 0) => Math.sin(t * hz * Math.PI * 2 + ph);

// ---------- light on people: a soft violet shadow side away from the lamp, one 4 px rim just inside the ink on the lamp's side. Crisp, never a veil.
export function lit(svg, o = {}) {
  if (!svg) return ""; const id = RE.uid("l"), dir = o.dir ?? 1, amt = o.amt ?? 1, w = o.w ?? 4, sh = (o.sh ?? 26) * dir, moon = o.moon;
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-160" y="-160" width="1400" height="2240" color-interpolation-filters="sRGB">` +
    `<feOffset in="SourceAlpha" dx="${r1(sh)}" dy="${r1(-Math.abs(sh) * 0.35)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out"/><feGaussianBlur stdDeviation="${r1(Math.abs(sh) * 0.42)}"/><feComposite in2="SourceAlpha" operator="in" result="b"/><feFlood flood-color="${moon ? "#0e0b2c" : "#2a1240"}" flood-opacity="${r1(0.46 * amt * 100) / 100}"/><feComposite in2="b" operator="in" result="s"/>` +
    `<feMorphology in="SourceAlpha" operator="erode" radius="${o.ink ?? 6}" result="e"/><feOffset in="e" dx="${-w * dir}" dy="${r1(w * 0.35)}" result="eo"/><feComposite in="e" in2="eo" operator="out" result="r"/><feFlood flood-color="${moon ? E.moonRim : o.col ?? E.rim}" flood-opacity="${o.rim ?? 0.9}"/><feComposite in2="r" operator="in" result="rr"/>` +
    `<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="s"/><feMergeNode in="rr"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`;
}
const shell = (s, body) => { const z = s.z ?? 1; return z === 1 && !s.dx && !s.dy ? body : `<g transform="${RP.push(z, s.at ?? [540, 960], s.dx ?? 0, s.dy ?? 0)}">${body}</g>`; };

// ---------- one whole person
function person(bf, hf, pose, st, ho = {}) { const b = bf(pose, st), at = b.at.headAt, { droll = 0, dyaw = 0, mid = "", hist, ...o } = ho, now = hist?.(st.t), F = st.flip ? -1 : 1, roll0 = o.roll ?? at.roll, past = hist && ((q) => { const v = hist(q); return { x: at.x + ((v.lean ?? 0) - (now.lean ?? 0)) * 0.0384 * st.k * F, y: at.y, roll: roll0 + (v.droll ?? 0), yaw: (o.yaw ?? at.yaw) + dyaw }; }), h = hf({ ...(past ? { past } : {}), t: st.t ?? 0, seed: st.seed ?? 1, light: st.light, ...at, ...o, yaw: (o.yaw ?? at.yaw) + dyaw, roll: (o.roll ?? at.roll) + droll }); return { b, h, svg: h.back + b.back + b.front + h.front + b.handsUnder + mid + b.hands }; }
export const jun = (pose, st, ho) => person(RB.junBody, junHead, pose, { seed: 1, ...st }, ho);
export const lin = (pose, st, ho) => person(RB.linBody, linHead, pose, { seed: 2.3, ...st }, { braid: { side: "front" }, ...ho });

// =====================================================================================================================================
// TWO: key-I6, the camera of 12 and 26
// =====================================================================================================================================
const VT = RP.VIEWS.TWO.people;
export const TWO = { ...VT, push: (u) => ({ z: lerp(1.02, 1.075, ease(u)), at: [540, 1000] }) };
const layer = (q, R) => { if (typeof q === "function") q = q(R); if (!q) return ""; if (typeof q === "string") return q; return q.map((p) => (p.feet ?? []).map(([x, y, w]) => R.shadowUnder(x, y, w)).join("") + (p.raw ? p.svg : lit(p.svg, p))).join(""); };
export function two(st) {
  const R = RH.home("TWO", st.t ?? 0, st.room ?? {});
  return shell({ z: 1, at: [540, 1000], ...st }, R.back + layer(st.behind, R) + R.mid + layer(st.front, R) + (typeof st.over === "function" ? st.over(R) : st.over ?? "") + R.front + R.light);
}

// =====================================================================================================================================
// the shots
// =====================================================================================================================================
const S = {};
S[12] = (t, x) => {
  const s = x.s, [jx, jy, jk] = VT.jun, [wx, wy, wk] = VT.woman, w1 = x.word("L13", 1) - x.t0;
  const J = jun("kneel", { head: [jx, jy], k: jk, t, u: 1, lean: tk(s, [[0, 0], [0.4, 2], [x.d, 4]]), near: { pose: "offerRing", grip: mixV([jx + 262, jy + 10], [jx + 285, jy - 100 + 4 * slow(s, 0.4)], go(s, 0, 0.34)), ring: true, glint: clamp((s - 0.55) / 0.5) || clamp((s - 1.25) / 0.4) } }, { expr: ex(s, [[0, "honest"], [0.2, "love"]]), look: [0.5, -0.6], talk: x.talk("L13", t), blink: blinkAt(t, 1) });
  const g = go(s, 0.06, 0.5, 0.05), m = [wx - 0.14 * wk, wy + 0.36 * wk], W0 = [wx - 0.5 * wk, wy + 1.55 * wk], W1 = [m[0] + 0.24 * wk, m[1] + 0.36 * wk];
  const hist = (q) => ({ lean: tk(q - x.t0, [[0, 5], [0.45, -2], [x.d, 3]]), droll: tk(q - x.t0, [[0, 0], [0.5, -5], [x.d, -3]]) });
  const L = lin("stand", { flip: true, head: [wx, wy], k: wk, t, lean: hist(t).lean, sh: 0.5 * g, near: { pose: "rest", to2: "flat", u: g, wrist: mixV(W0, W1, g), ang: lerp(-190, -112, g), side: -1, bend: 1, top: true, l: [lerp(0.8, 0.44, g), lerp(0.75, 0.64, g)], fore: lerp(0.9, 0.55, g) } },
    { pitch: 15, hist, droll: hist(t).droll, expr: "joy", look: s < 0.55 ? [-0.7, 0.6] : [-0.4, 0.8], tears: seg(s, w1, x.d + 0.6) * 0.5, blink: s < 0.55 ? 0 : blinkAt(t, 2.3) });
  return two({ t, ...TWO.push(x.u), front: [{ svg: L.svg, dir: -1, feet: [[wx, wy + 5.86 * wk, 1.1 * wk]] }, { svg: J.svg, dir: 1, feet: [[jx + 60, 1838, 330]] }] });
};

// ---------- HUG (15, 16): one camera. couple = duoHug's options, mei = bride("unfold") options or null
const VH = RP.VIEWS.HUG.people;
export function hug(st) {
  const t = st.t, R = RH.home("HUG", t, st.room ?? {}), [x, y, k] = VH.jun, c = st.couple ?? {}, L = { dir: 1, sh: 20, ...st.lit };
  const D = RB.duoHug({ x, y, k, t, light: 1, ...c });
  let mei = ""; if (st.mei) { const [mx, my, mk] = VH.mei, b = MEI.bride("unfold", { x: mx, y: my, k: mk, t, tall: 1, ...st.mei }); mei = R.shadowUnder(b.at.foot?.[0] ?? mx, (b.at.foot?.[1] ?? 1465) - 4, 2.1 * mk, { a: 0.55 }) + lit(b.svg, { dir: 1, sh: 22, ...st.meiLit }); }
  return shell({ at: [540, 960], ...st }, R.back + mei + lit(D.svg, L) + R.mid + R.front + R.light);
}
const bump = (s, a, len = 0.34) => { const u = (s - a) / len; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * Math.pow(u, 0.6)) ** 1; };
S[15] = (t, x) => {
  const s = x.s, dip = 0.45 * bump(s, x.d - 0.55, 0.42);
  return hug({ t, z: lerp(1.42, 1.47, ease(x.u)), at: [215, 1190], dx: 85, dy: -290, room: { dip }, couple: { u: 0.18 + 0.82 * clamp(s / 0.5), lag: -0.8 * bump(s, 0.3, 0.7), sway: 0.7 * slow(s, 0.32), glint: clamp((s - 0.75) / 0.5), jun: { expr: ex(s, [[0, "startled"], [0.22, "bliss", 0.3]]), droll: 1.2 * slow(s, 0.3, 1) }, lin: { expr: ex(s, [[0, "joy"], [0.3, "bliss", 0.25]]), droll: 1.5 * slow(s, 0.3, 0.4) } } });
};
S[16] = (t, x) => {
  const s = x.s, dur = x.d - 0.3, u = clamp(0.045 + 0.955 * s / dur), at = (q) => (q - 0.045) / 0.955 * dur, F = [0, at(0.26), at(0.5), at(0.72)], dip = Math.max(...F.map((a, i) => (0.35 + 0.07 * i) * bump(s, a, 0.4)));
  const stops = [0.22, 0.46, 0.68, 0.88].map((q) => x.t0 + at(q));
  return hug({ t, z: lerp(1, 1.045, ease(x.u)), at: [560, 1200], room: { dip }, mei: { u, stops }, couple: { u: 1, sway: 1.1 * slow(s, 0.3, 0.6), lag: 0.25 * slow(s, 0.3, -0.4), jun: { expr: "bliss", droll: 1.4 * slow(s, 0.3, 0.2) }, lin: { expr: "bliss", droll: 1.6 * slow(s, 0.3, 0) } } });
};

// ---------- GAP (11, 13B): the floor at the door's foot. sheet = 0..1 how far the red paper is in
const skirtDown = (x0, x1, y0, X0, X1, y1) => { const P = (a) => a.map((q) => q.map(r1).join(" ")).join("L"); let d = ""; for (let i = 1; i < 6; i++) { const u = i / 6; d += `M${P([[lerp(x0, x1, u), y0], [lerp(X0, X1, u + 0.02), y1 - 6]])}`; } return `<path d="M${P([[x0, y0], [x1, y0]])}Q${r1(X1 - 6)} ${r1(lerp(y0, y1, 0.5))} ${r1(X1)} ${y1}L${r1(X0)} ${y1}Q${r1(X0 + 4)} ${r1(lerp(y0, y1, 0.5))} ${x0} ${y0}Z" fill="${M.skirt}" stroke="${E.ink}" stroke-width="5" stroke-linejoin="round"/><path d="${d}" stroke="${M.skirtD}" stroke-width="7" fill="none" stroke-linecap="round"/>`; };   // the rest of her skirt under the table
const sheetAt = (R, s, k, t, stops) => MEI.bride("flat", { s, gap: R.slide[0].slice(0, 2), to: R.slide[2].slice(0, 2), k, line: [R.at("gapA"), R.at("gapB")], t, stops }).svg;
S[11] = (t, x) => {
  const s = x.s, R = RH.home("GAP", t, { two: "rice" }), G15 = ([x, y, k]) => [540 + (x - 540) * 1.15, 1585 + (y - 1540) * 1.15, k * 1.15], [lx, ly, lk] = G15(RP.VIEWS.GAP.people.lin), [jx, jy, jk] = G15(RP.VIEWS.GAP.people.jun);   // the same 1.15 as the table in RH GAP
  const w = clamp(s / 1.05), step = 3 * (1 - ease(w)), walk = RB.walkRoot(step) * jk, up = go(s, 0.75, 1.25, 0.05), nod = bump(s, 1.7, 0.5);
  const J = jun("standSide", { flip: true, head: [jx + walk, jy], k: jk, t, step, bow: 0.12 * seg(s, 1, 1.5), lean: 4 * (1 - ease(w)) }, { expr: ex(s, [[0, "bliss"], [1, "love"]]), pitch: 14, look: [-0.7, 0.6], blink: blinkAt(t, 1) });
  const L = lin("sitTable", { head: [lx, ly], k: lk, t, lean: tk(s, [[0, 0], [1.2, -3], [x.d, 0]]), near: { pose: "rest", to2: "open", u: up, grip: mixV([lx + 0.66 * lk, ly + 2.1 * lk], [lx + 1.0 * lk, ly + 0.2 * lk], up), top: true, ang: lerp(10, -66, up) } }, { expr: "laugh", look: [0.7, -0.6], droll: tk(s, [[0, 0], [0.9, 6], [x.d, 3]]) + 3 * nod, talk: 0.25 + 0.25 * slow(s, 2.1), blink: 0 });
  const p = tk(s, [[0.85, 0], [1.15, 0.3], [1.9, 0.3], [2.2, 0.55]]);
  return shell({ z: lerp(1.02, 1.07, ease(x.u)), at: [760, 1500] }, R.back + lit(J.svg, { dir: -1 }) + lit(skirtDown(...[262, 420].map((v) => 540 + (v - 540) * 1.15), 1160, ...[236, 436].map((v) => 540 + (v - 540) * 1.15), 1539) + L.svg, { dir: 1 }) + R.mid + sheetAt(R, p, 330, t, [x.t0 + 1.15, x.t0 + 2.2]) + R.front + R.light);
};

// ---------- FACE: one or two people, chest up. people = [{ svg, dir, ... }] back to front, over = svg on top
export function face(st) {
  const R = RH.home("FACE", st.t, { side: "shelf", ...st.room });
  return shell({ at: [540, 960], ...st }, R.back + R.mid + layer(st.people, R) + (st.over ?? "") + R.front + R.light);
}
S[13] = (t, x) => {
  const s = x.s;
  if (x.framing === "B") {
    const q = t - x.f0, R = RH.home("GAP", t, {}), p = tk(q, [[0, 0.42], [0.1, 0.42], [0.34, 0.72], [0.52, 0.72], [0.68, 0.88]]), J = jun("kneel", { flip: true, head: [180, 245], k: 380, t, u: 1, near: { hide: true } }, { expr: "love" });
    return shell({ z: lerp(1.36, 1.42, ease(q / 0.8)), at: [820, 1660] }, R.back + R.mid + sheetAt(R, p, 360, t, [x.f0 + 0.34, x.f0 + 0.68]) + R.shadowUnder(330, 1668, 420) + lit(J.svg, { dir: -1 }) + R.front + R.light);
  }
  const wh = x.word("L14", 1) - x.t0, th = x.word("L14", 5) - x.t0, k = 470, H = [650, 890], look = tk(s, [[0, [-0.6, 0.75]], [wh - 0.2, [-0.6, 0.75]], [wh + 0.02, [-0.8, -0.1]], [th - 0.1, [-0.8, -0.1]], [th + 0.1, [-0.6, 0.8]]]);
  const hist = (q) => ({ lean: tk(q - x.t0, [[0, 3], [wh, 1], [x.d, -2]]), droll: tk(q - x.t0, [[0, -4], [wh, 0], [wh + 0.5, 4]]) });
  const g = [270, 1290 + 6 * slow(s, 0.4)], L = lin("bust", { flip: true, head: H, k, t, lean: hist(t).lean, sh: 0.3, near: { pose: "clasp", wrist: [g[0] + 215, g[1] + 260], ang: 196, top: true } },
    { yaw: -26, pitch: tk(s, [[0, 9], [wh, 2], [th, 5]]), hist, droll: hist(t).droll, expr: ex(s, [[0, "joy"], [wh + 0.1, "doubt", 0.55]]), look, tears: tk(s, [[0, 0.15], [1.4, 0.8]]), talk: x.talk("L14", t), blink: blinkAt(t, 2.3) });
  const J = HN.limb({ from: [-200, g[1] + 560], pose: "offerRing", grip: g, ang: -40, k, who: "jun", bend: 1, side: 1, ring: true, glint: clamp((s - 0.25) / 0.6), owner: "jun.far", fore: 0.95 });
  return face({ t, z: lerp(1, 1.05, ease(x.u)), at: [540, 900], people: [{ svg: L.svg, dir: 1 }, { svg: J.arm + J.under + J.over, dir: 1 }], over: "" });
};

// ---------- LAMPSIDE (14B, 17, 18, 21, 22): the hands in the lamp light. mirror = the picture turned round (Lin on the left, the lamp's side free)
const flipX = (svg) => `<g transform="translate(1080 0) scale(-1 1)">${svg}</g>`;
export function lampside(st) {
  const R = RH.home("LAMPSIDE", st.t, st.room ?? {}), c = st.pic, b = c.svg ?? c.back + c.front;
  return shell({ at: [540, 1000], ...st }, R.back + (st.behind ?? "") + R.mid + (st.under ?? "") + lit(st.mirror ? flipX(b) : b, { dir: 1, sh: 22, amt: 0.8, ...st.lit }) + (st.over ?? "") + R.front + R.light);
}
// 14B: a fold in skin, sharp like a crease in paper: a dark valley and a white ridge beside it, u 0..1 = how far it has run from the ring over the hand
const crease = (u) => { if (u <= 0) return ""; const P = [[606, 1086], [628, 1132], [676, 1146], [706, 1192], [768, 1206]], d = (o) => "M" + P.map(([a, b]) => `${a + o} ${b - o * 1.6}`).join("L"); return [[M.skinS, 13, 0], [E.ink, 4.5, 0], [M.paperL, 6, 4]].map(([c, w, o]) => `<path d="${d(o)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="bevel" pathLength="1" stroke-dasharray="${r1(u * 100) / 100} 2"/>`).join(""); };
S[14] = (t, x) => {
  if (x.framing === "B") { const q = t - x.f0; return lampside({ t, z: lerp(1.14, 1.26, ease(q / 1.2)), at: [560, 1180], pic: RC.ringOn({ t, u: clamp(q / 0.62), crease: 0, dy: 200 }), under: "", over: crease(clamp((q - 0.6) / 0.3)) }); }
  const s = x.s, v = x.word("L15", 0) - x.t0, hu = seg(s, v - 0.32, v + 0.06), rub = seg(s, v + 0.02, v + 0.2) * Math.sin((s - v) * 2.6 * Math.PI * 2);
  const e0 = [262, 1800], e1 = [20, 1560], e2 = [92 + 5 * rub, 1290 + 8 * rub], el = [0, 1].map((i) => lerp(lerp(e0[i], e1[i], hu), lerp(e1[i], e2[i], hu), hu));   // the elbow swings out and up
  const J = jun("bust", { head: [560, 900], k: 460, t, near: { pose: "rest", to2: "flat", u: hu, wrist: [388 + 7 * rub, 1096 + 15 * rub], mix: hu, ang: lerp(95, -24, hu), side: -1, elbow: el }, sh: tk(s, [[0, 0.1], [v, 0.6], [v + 0.5, 0.3]]), lean: tk(s, [[0, 0], [v, -2], [v + 0.4, 2]]) },
    { expr: ex(s, [[0, "startled"], [0.12, "uneasy", 0.15], [v - 0.1, "lying", 0.2]]), look: tk(s, [[0, [0.2, 0.1]], [0.08, [0.2, 0.1]], [0.16, [1, 0.25]], [v - 0.16, [1, 0.25]], [v - 0.04, [0.3, 0.05]]]), dyaw: tk(s, [[0.14, 0], [0.32, 9], [v - 0.1, 9], [v + 0.12, 0]]), droll: tk(s, [[0, 0], [v, 0], [v + 0.35, 4]]), talk: x.talk("L15", t), blink: s > v ? Math.max(blinkAt(t, 1), bump(s, v + 0.62, 0.2)) : 0 });
  return face({ t, z: lerp(1, 1.04, ease(s / 1.5)), at: [540, 900], people: [{ svg: J.h.back + J.b.back + J.b.front + (hu > 0.2 ? `<path d="M${r1(J.b.at.shoulderNear[0] + 58)} ${r1(J.b.at.shoulderNear[1] + 30)}q46 20 50 80q-4 80 -34 90l-22 -8z" fill="${M.vest}"/>` : "") + J.b.handsUnder + J.b.hands + J.h.front, dir: 1 }] });   // the hand lies on his neck UNDER hair and jaw
};
S[17] = (t, x) => {
  const s = x.s, w = x.word("L16", 1) - x.t0, p = seg(s, 0.15, 1), tn = seg(s, w - 0.1, w + 0.6);
  const hist = (q) => ({ droll: tk(q - x.t0, [[0, 6], [w, 4], [w + 0.4, -3]]) });
  const L = lin("bust", { head: [225, 800], k: 470, t, near: { hide: true }, far: { hide: true }, sh: 0.5 * seg(s, w, w + 0.3) }, { yaw: 34, pitch: 12, hist, droll: hist(t).droll, expr: ex(s, [[0, "puzzled"], [w - 0.05, "fright", 0.3]]), look: [0.75, 0.9], talk: x.talk("L16", t), blink: s < 1 ? blinkAt(t, 2.3) : 0 });
  return lampside({ t, z: lerp(1.02, 1.08, ease(x.u)), at: [560, 1100], mirror: true, behind: lit(L.svg, { dir: 1 }), pic: RC.finger({ t, p, turn: tn, dy: 200 }) });
};
S[18] = (t, x) => {
  const s = x.s, g = x.word("L17", 5) - x.t0, J = [[0.1, 0.16], [0.55, 0.32], [1.0, 0.47], [g - 0.35, 0.6], [g - 0.1, 0.74], [g + 0.12, 0.88], [g + 0.32, 1]]; let p = 0, pv = 0; for (const [a, v] of J) { p = lerp(pv, v, 0) + (v - pv) * go(s, a, a + 0.2, 0) + 0; if (s < a + 0.2) break; pv = v; p = v; }
  const out = ease(s / (x.d - 0.4));   // starts close on the ring where 17 left it (same place, same slant of the hand), then the camera draws back as the paper climbs and her elbow comes up
  return lampside({ t, z: lerp(1.5, 1.16, out), at: [648, 1112], dx: lerp(-145, 0, out), dy: lerp(20, 0, out), mirror: true, pic: RC.creep({ t, p, dx: 0, dy: 110, rot: lerp(20, 0, out) }) });
};
S[19] = (t, x) => {
  const s = x.s, w = x.word("L18", 3) - x.t0, sl = go(s, w - 0.06, w + 0.2, 0);
  const mei = meiBust({ x: lerp(1000, 905, sl), y: lerp(790, 842, sl), k: 370, yaw: -20, roll: lerp(0, -9, sl), look: [-0.8, 0.3], t, stops: [x.t0 + w + 0.2] });
  const J = jun("bust", { flip: true, head: [610, 890], k: 380, t, sh: 0.7, breath: 1.4 }, { yaw: -24, expr: "afraid", look: tk(s, [[0, [-0.4, 0]], [0.5, [-0.4, 0]], [0.62, [1, 0.05]]]), blink: 0, droll: 0.8 * slow(s, 5, 0) * seg(s, w, w + 0.2) });
  const L = lin("bust", { head: [215, 930], k: 390, t, paper: { arm: 1 }, near: { pose: "stop", wrist: [330, 1420], ang: -78, side: 1, ring: true } }, { yaw: 98, pitch: -2, expr: ex(s, [[0, "hurt"], [0.7, "fright"]]), look: [1, -0.1], talk: x.talk("L18", t) });
  return face({ t, z: lerp(1, 1.05, ease(x.u)), at: [700, 880], room: { side: "door" }, people: [{ svg: mei, dir: -1 }, { svg: J.svg, dir: -1 }, { svg: L.svg, dir: 1 }] });
};
const meiBust = (o) => MEI.bride("stand", { left: { pose: "none" }, right: { pose: "none" }, ...o }).svg;
S[20] = (t, x) => {
  const s = x.s, v = x.voEnd("L19") - x.t0 + 0.08, R = RH.home("MEICLOSE", t, {}), look = [lerp(0, -0.85, clamp((s - v) / 0.07)), 0.05];
  return shell({ z: 1.1, at: [540, 1060] }, R.back + R.mid + lit(meiBust({ x: 540, y: 960, k: 640, t, look, yaw: 0, stops: [x.t0, x.t0 + v + 0.07] }), { dir: 1, sh: 40 }) + R.front + R.light);
};
S[21] = (t, x) => {
  const s = x.s, u = clamp((s - 0.2) / 0.6), tear = clamp((s - 0.8) / 0.13), tf = Math.min(t, x.t0 + 0.95);
  return lampside({ t, z: lerp(1, 1.12, ease(s / 1.0)), at: [600, 1180], pic: RC.pull({ t: tf, u, tear, paper: 1, sleeve: "red", z: 1.3, dx: 0, dy: 230 }) });
};
S[22] = (t, x) => {
  const s = x.s, me = x.word("L20", 3) - x.t0, cut = x.word("L20", 4) - x.t0 - 0.04;   // on "me" the lamp is torn away, on "too" we see her face
  if (s >= cut) { const q = s - cut, L = lin("bust", { head: [540, 920], k: 560, t, breath: 1.5, sh: 0.6, lean: -2 * go(q, 0, 0.25), paper: { arm: 1, body: 0.35 }, near: { pose: "stop", wrist: [660, 1690], ang: -84, side: 1, ring: true } }, { yaw: 10, expr: "fright", look: [-0.5, 0.35], droll: lerp(-3, 2, go(q, 0, 0.3)), tears: 0.3, talk: x.talk("L20", t), blink: 0, paper: 0.35 + 0.012 * (hash(Math.round(q * 12) * 1.7) - 0.5), from: "right" });
    return face({ t, z: lerp(1.02, 1.05, q / 0.8), at: [540, 900], room: { side: "window" }, people: [{ svg: L.svg, dir: 1 }] }); }
  const hit = 0.37, b = clamp((s - hit) / (me - hit - 0.03)), away = clamp((s - me - 0.02) / 0.25), sk = b > 0 && away < 1 ? 3 : 0;
  return lampside({ t, z: lerp(0.97, 1.02, ease(s / cut)), at: [540, 1080], dx: sk * slow(s, 7), room: { lampOn: false, lampFrom: [540 + 40 * away, 1180 + 500 * away], lamp: 1 - 0.35 * away }, lit: { dir: -1 }, pic: RC.burnBoth({ t, lag: 0.74 * 0.1 / (me - hit - 0.03), b: b > 0 ? 0.12 + 0.74 * b : 0.119 * clamp(s / 0.3), away }) });
};
S[23] = (t, x) => {
  const s = x.s, w = x.word("L21", 2) - x.t0, tr = Math.round(s * 12), p = 0.5 + 0.012 * (hash(tr * 1.7) - 0.5);
  const hist = (q) => ({ droll: tk(q - x.t0, [[0, 2], [w, -2], [x.d, -5]]) });
  const L = lin("bust", { head: [540, 920], k: 560, t, breath: 1.5, sh: 0.4 + 0.2 * slow(s, 1.2), paper: { arm: 1, body: 0.35 }, near: { pose: "stop", wrist: [660, 1690], ang: -84, side: 1, ring: true } },
    { yaw: 10, expr: ex(s, [[0, "fright"], [0.25, "numb", 0.3]]), look: tk(s, [[0, [0.1, 0.5]], [w - 0.1, [0.1, 0.5]], [w + 0.1, [-0.1, 0]]]), hist, droll: hist(t).droll, tears: tk(s, [[0, 0.35], [1.8, 1]]), talk: x.talk("L21", t), blink: blinkAt(t, 2.3), paper: p, from: "right" });
  return face({ t, z: lerp(1, 1.06, ease(x.u)), at: [540, 900], room: { side: "window" }, people: [{ svg: L.svg, dir: 1 }] });
};
S[24] = (t, x) => {
  const s = x.s, w = x.word("L22", 3) - x.t0, a = clamp((s - w) / 0.14), h = clamp((s - 0.12) / 0.2), h2 = clamp((s - 0.66) / 0.18), q = 0.55 * h + 0.45 * h2, stops = [x.t0 + 0.32, x.t0 + 0.84, x.t0 + w + 0.14];
  // the offered arm lies in front of veil and cape and grows as it comes toward us
  const to = mixV(mixV([470, 1640], [450, 1480], h), [380, 1270], h2), ang = lerp(130, 178, q), A = MEI.brideArm({ from: [640, 1100], to, side: -1, pose: "offer", ang, k: 410 * lerp(1.0, 1.1, q), t, stops, seed: 3 }), G = MEI.brideGlove("offer", { x: to[0], y: to[1], ang, k: 410 * lerp(1, 1.35, q), side: -1 });
  const B = MEI.bride("stand", { x: 700, y: 850, k: 410, t, yaw: -10, roll: lerp(-3, 13, a), look: [-0.35, 0.05], stops, left: { pose: "none" } });
  return face({ t, z: lerp(1, 1.06, ease(x.u)), at: [540, 900], room: { side: "door" }, people: [{ svg: B.svg + A.parts.base + G.under + G.over + A.parts.sleeve, dir: -1, sh: 34 }] });
};

export const HAS = Object.keys(S).map(Number);
export function draw(shot, t, x) { return S[shot](t, x); }

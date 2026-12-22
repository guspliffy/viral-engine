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
import { junBody, linBody, duoBack, duoTear, walkRoot } from "./folklore/cast/re-bodies.mjs";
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
  if (s.fire) RE.mood("after", "fire", 0.3 * s.fire);
  const [jx, jy] = s.j, k = s.k, q = k / 295, K = (x, y) => [jx + (x - 430) * q, jy + (y - 410) * q], R = RH.home("LAST", t, { after: 1, lampOn: false, lamp: 0, ...s.room });
  const bj = junBody("paperSit", { k, head: [jx, jy], light: 1, t: 0, near: { top: true } }), hJ = junHead({ ...bj.at.headAt, t: 0, light: 1, expr: "empty", paper: 1, from: "neck", ...s.jh });
  const Lp = s.lin, bl = linBody("behind", { k: 275 * q, head: K(...(Lp.head ?? [250, 450])), light: 1, t, seed: 2, sway: Lp.sway ?? 0, lean: Lp.lean ?? 0, sh: Lp.sh ?? 0, near: { wrist: K(...(Lp.wrist ?? [226, 944])), ang: Lp.ang ?? 5 } });
  const hL = linHead({ ...bl.at.headAt, x: bl.at.headAt.x + (Lp.dx ?? 0) * k, y: bl.at.headAt.y + (Lp.dy ?? 0) * k, roll: bl.at.headAt.roll + (Lp.roll ?? 0), t, seed: 2, light: 1, braid: { side: "front" }, ...s.lh });
  // the burning arm, key px: the ember on the cuff opens a hole; one front crosses the hand to the fingers (hand 0..1), then one climbs the sleeve round the elbow (sleeve 0..1). What has burnt is GONE.
  let arm = bj.hands; const f = s.fire ?? 0;
  if (f > 0) {
    const hd = s.hand ?? 0, sl = s.sleeve ?? 0, e = { t, k: k * 0.7, wide: 1.05, char: 0.5, svg: bj.hands, sparks: 3, flames: s.flames ?? 0 };
    const xl = lerp(474, 366, hd), left = [[34, 868], [20, 915], [5, 960], [-8, 1005], [-26, 1065]].map(([a, y]) => K(xl + a, y));
    const c = tk(sl, [[0, [486, 962]], [0.5, [562, 925]], [1, [562, 806]]]), an = tk(sl, [[0, -14], [0.4, -30], [1, -84]]) * Math.PI / 180, right = [-120, -62, 0, 62, 120].map((v, i) => K(c[0] - Math.sin(an) * v + (i % 2 ? 7 : -5) * Math.cos(an), c[1] + Math.cos(an) * v));
    const burnt = PA.burnAway({ ...e, line: right, side: K(c[0] + 90 * Math.cos(an), c[1] + 90 * Math.sin(an)), seed: 7 }) + PA.burnAway({ ...e, line: left, side: K(xl - 90, 975), seed: 4 }), open = s.open ?? 1;
    if (open < 1) { const id = RE.uid("c"), [x, y] = K(488, 962), r = lerp(12, 120, open) * q, ring = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283, z = r * (0.82 + 0.36 * hash(i * 2.7)); return `${r1(x + Math.cos(a) * z)},${r1(y + Math.sin(a) * z)}`; }).join("L"); arm = `<clipPath id="${id}a"><path clip-rule="evenodd" d="M-300,0H1500V2300H-300ZM${ring}Z"/></clipPath><clipPath id="${id}b"><path d="M${ring}Z"/></clipPath><g clip-path="url(#${id}a)">${bj.hands}</g><g clip-path="url(#${id}b)">${burnt}</g>`; }
    else arm = burnt;
    arm += PA.scraps(t - s.charAt, { mode: "fall", n: 7, seed: 9, k: k * 0.7, tone: "ash", from: [...K(420, 960), ...K(560, 1000)], spread: 2.6, floor: K(0, 1062)[1] });
  }
  else {                                                                                  // the spark of 32 still sits on his cuff, ragged
    const [x, y] = K(490, 962), b = (0.5 + 0.5 * Math.sin(t * 5.1) * Math.sin(t * 3.3 + 1)) * (s.dim ?? 1), id = RE.uid("g"), dot = (r, c, sd) => `<path d="M${Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283, z = r * q * (0.7 + 0.6 * hash(sd + i * 2.3)); return `${r1(x + Math.cos(a) * z * 1.2)},${r1(y + Math.sin(a) * z)}`; }).join("L")}Z" fill="${c}"/>`;
    arm += `<radialGradient id="${id}"><stop offset="0" stop-color="${E.halo}" stop-opacity="${r1(0.5 + 0.3 * b)}"/><stop offset="1" stop-color="${E.halo}" stop-opacity="0"/></radialGradient><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(70 * q)}" fill="url(#${id})" style="mix-blend-mode:screen"/>` + dot(17, E.char, 3) + dot(11 + 1.5 * b, mix(E.char, E.halo, 0.75), 7) + dot(7 + 1.5 * b, E.ember, 9) + dot(3.5 + b, E.emberCore, 11);
  }
  const warm = f > 0.05 ? { col: E.rim, w: 5 + 4 * f, rim: 0.6 + 0.4 * f, moon: false } : {}, jl = { dir: 1, moon: true, amt: 0.5, sh: 22, rim: 0.55, ...warm }, people = hJ.back + lit(hL.back + bl.back + bl.front, { dir: 1, moon: true, amt: 0.7, ...warm }) + lit(bj.back + bj.front, jl) + lit(hJ.front, jl) + lit(hL.front, { dir: 1, moon: true, amt: 0.6, ...warm });
  const ec = K(...(s.glowAt ?? [470, 940])), glowOf = (op, z, col = E.halo, blend = "screen") => { const id = RE.uid("g"); return f > 0 ? `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${Math.round(op * f * 100) / 100}"/><stop offset=".45" stop-color="${col}" stop-opacity="${Math.round(op * f * 45) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${r1(ec[0])}" cy="${r1(ec[1])}" rx="${r1((300 + 200 * f) * q * z)}" ry="${r1((300 + 260 * f) * q * z)}" fill="url(#${id})" style="mix-blend-mode:${blend}"/>` : ""; };   // behind them strong; over them it lights chest, cheek and bowls
  const tab = s.table ?? [1, 0, 0];
  return shell(s, R.back + glowOf(0.6, 1.25) + people + `<g transform="translate(${tab[1]} ${tab[2]}) scale(${tab[0]})">${R.mid}</g>` + arm + lit(bl.hands, { dir: 1, moon: !f, amt: 0.7, sh: 16 }) + glowOf(0.5, 1.45, E.halo, "soft-light") + glowOf(0.42, 1.45, mix(E.halo, E.char, 0.25), "screen") + R.front + R.light + (s.ash ? PA.scraps(t - s.ash.t0, { mode: "fall", n: 15, seed: 5, k: k * 0.95, from: [60, 330, 1040, 1250], spread: 0.01, ...s.ash }) : ""));
};

// 29, 31, 32: toward the door. Everybody after the set's mid. Her glove holds his wrist: hands.under, his hand, hands.over (cover: her sleeve over both).
const manAt = (o, t, held) => { const b = junBody(o.pose, { k: o.k, head: o.head, t, seed: 1, light: o.light ?? -1, ...o.st, ...(held ? { far: { wrist: held, pose: "rest", side: 1, bend: 1, ...o.far } } : {}) }), h = junHead({ ...b.at.headAt, t, seed: 1, light: o.light ?? -1, ...o.hh, roll: b.at.headAt.roll + (o.roll ?? 0) }); return { b, back: h.back + b.back + b.front + h.front, hands: b.handsUnder + b.hands, h }; };
const ladyAt = (o, t) => { const b = linBody(o.pose, { k: o.k, head: o.head, t, seed: 2, light: o.light ?? -1, ...o.st }), h = linHead({ ...b.at.headAt, t, seed: 2, light: o.light ?? -1, braid: { side: "front" }, ...o.hh, roll: b.at.headAt.roll + (o.roll ?? 0) }); return { b, h, back: h.back + b.back + b.front + h.front, hands: b.handsUnder + (o.prop ? o.prop(b) : "") + b.hands }; };
// fire on a floor: tongues of different height out of ONE low burning base. x, y = middle of the base, w wide, h = its highest tongue
function clump(x, y, w, h, t, seed) {
  const n = Math.max(3, Math.round(w / 48)), T = Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n, q = seed * 7 + i, H = h * (0.3 + 0.7 * Math.sin(Math.PI * clamp(u * 0.8 + 0.1 + 0.16 * (hash(seed) - 0.5))) ** 2) * (0.75 + 0.35 * hash(q)) * (0.86 + 0.14 * Math.sin(t * 11 + q * 5)); return [x + (u - 0.5) * w * 0.92, H, w / n * 0.95, Math.sin(t * 8 + q * 3) * 0.12 + (0.5 - u) * 0.3]; });
  const tongue = ([cx, H, b, sw], m) => { const hh = H * m, bw = b * (0.35 + 0.65 * m); return RE.smoothPath([[cx - bw * 0.75, y], [cx - bw * 0.7, y - hh * 0.25], [cx - bw * 0.32 + sw * hh * 0.4, y - hh * 0.62], [cx + sw * hh, y - hh], [cx + bw * 0.3 + sw * hh * 0.5, y - hh * 0.58], [cx + bw * 0.7, y - hh * 0.22], [cx + bw * 0.75, y]], true, 1); };
  const base = (m) => `M${r1(x - w * 0.56 * m)},${r1(y + 12)}Q${r1(x - w * 0.5 * m)},${r1(y - h * 0.2 * m - 14)} ${r1(x)},${r1(y - h * 0.22 * m - 14)}T${r1(x + w * 0.56 * m)},${r1(y + 12)}Q${r1(x)},${r1(y + 30)} ${r1(x - w * 0.56 * m)},${r1(y + 12)}Z`;
  return `<path d="${T.map((q) => tongue(q, 1)).join("") + base(1)}" fill="${E.halo}" stroke="${M.redD}" stroke-width="10" stroke-linejoin="round" paint-order="stroke"/><path d="${T.map((q) => tongue(q, 1)).join("") + base(1)}" fill="${E.halo}"/><path d="${T.map((q) => tongue(q, 0.7)).join("") + base(0.86)}" fill="${E.flame}"/><path d="${T.map((q) => tongue(q, 0.36)).join("") + base(0.5)}" fill="${E.flameCore}"/>`;
}
const clumps = (L, t) => L.filter((c) => c[3] > 12).map(([x, y, w, h], i) => clump(x, y, w, h, t + i * 0.41, 3 + i * 2)).join("");
// the lamp bursts: a flash (4 frames), glass flying, the brass foot stays. a = seconds since the hit
function smash(x, y, a) {
  if (a < 0) return ""; const u = clamp(a / 0.16), z = 1 - clamp((a - 0.06) / 0.14), star = (r, sd, c) => `<path d="M${Array.from({ length: 22 }, (_, i) => { const an = i / 22 * 6.283, q = r * (i % 2 ? 0.45 : 0.8 + 0.4 * hash(sd + i)); return `${r1(x + Math.cos(an) * q)},${r1(y - 60 + Math.sin(an) * q * 0.85)}`; }).join("L")}Z" fill="${c}"/>`; let s = "";
  if (z > 0) s += star(300 * (0.55 + 0.45 * u) * z ** 0.4, 3, E.halo) + star(215 * (0.55 + 0.45 * u) * z ** 0.4, 8, E.flame) + star(130 * z ** 0.4, 5, E.flameCore);
  if (a > 0.05 && a < 0.75) for (let i = 0; i < 12; i++) { const an = -Math.PI * (0.06 + 0.88 * hash(i * 3.7)), v = 520 + 560 * hash(i * 5.1), px = x + Math.cos(an) * v * a, py = Math.min(y + 70 * hash(i * 8.3) - 6, y - 50 + Math.sin(an) * v * a + 1500 * a * a), r = 13 + 17 * hash(i * 2.3), ro = a * 14 * (hash(i) - 0.5) + i; s += `<path d="M${[0, 2.2, 4.1].map((b, j) => `${r1(px + Math.cos(ro + b) * r * (j ? 1 : 1.7))},${r1(py + Math.sin(ro + b) * r * (j ? 1 : 1.7))}`).join("L")}Z" fill="${E.glass}" stroke="${E.ink}" stroke-width="4" stroke-linejoin="round"/>`; }
  return s;
}
FR.exit = (s, t) => {
  const R = RH.home("EXIT", t, s.room), L = { dir: s.dir ?? -1, amt: s.amt ?? 1, ...s.lit }, sh = (x, y, w) => R.shadowUnder(x, y, w); let bk = "", body = "";
  if (s.mother) { const m = parent("mother", s.mother.pose, { k: s.mother.k, head: s.mother.head, t, light: -1, ...s.mother.st, face: s.mother.face }); bk += lit(m.svg, { ...L, amt: 0.8 }); }
  const m = s.mei && MEI.bride(s.mei.state ?? "stand", { t, ...s.mei }), W = m && s.hold ? m.at.gloveL : null;
  if (m && !(s.mei.burn > 0.3)) bk += sh(m.at.foot[0], m.at.foot[1], s.mei.k * 2.4);
  const hold = W && s.hold.at ? s.hold.at(m.at) : W;
  const j = s.jun && manAt(s.jun, t, hold), l = s.lin && ladyAt(s.lin, t), jl = (v) => lit(v, L);
  const under = m ? m.hands.under : "", over = m ? m.hands.over : "", hasH = under || over;
  const her = m ? (hasH ? m.back + m.front : m.svg) : "";
  if (s.duo) { const D = s.duo, free = ease((D.u - 0.4) / 0.25), rx = D.x + walkRoot(-1.5 * ease((D.u - 0.36) / 0.64), 0.8) * D.k, far = { wrist: mixV(hold, [rx + 0.34 * D.k, D.y + 2.75 * D.k], free), pose: "rest", side: 1, bend: 1 };      // torn loose his hand drops to his own chest: he does not reach back
    const d = duoTear({ t, light: -1, ...D, mei: hold, junBody: { far } }); body = her + under + jl(d.svg) + (s.duo.u < 0.45 ? over : ""); }
  else if (s.junFront) body = her + (j ? jl(j.back) + under + jl(j.hands) + over : under + over);
  else body = (j ? jl(j.back) : "") + her + (j ? under + jl(j.hands) + over : under + over);
  const linH = l && s.linSplit ? lit(l.hands, { ...L, ...s.lin.lit }) : "";
  const linB = l ? lit(l.back + (s.linSplit ? "" : l.hands), { ...L, ...s.lin.lit }) : "";
  return shell(s, R.back + R.mid + bk + (s.linBehind ? linB : "") + body + (s.linBehind || s.linTop ? "" : linB) + linH + (s.fly ? RX.oilLamp({ ...s.fly, t }).svg : "") + (s.flames ? clumps(s.flames, t) : "") + (s.hit ? smash(...s.hit) : "") + (s.scraps ? PA.scraps(t - s.scraps.t0, { mode: "rise", n: 14, seed: 5, k: 230, glow: 1, ...s.scraps }) : "") + R.front + R.light + (s.linTop ? linB : "") + (s.over ?? ""));
};

// Lin alone, chest up (25, 28B, 30). lamp: { k, tilt } stands in her raised fist and lights the room.
FR.face = (s, t) => {
  const o = s.lin, R = RH.home("FACE", t, s.room), at = RX.oilLamp({ x: 0, y: 0, k: 300 }).at.grip.map((v) => v / 300);
  const b = linBody("bust", { k: o.k, head: o.head, t, seed: 2, light: s.dir ?? 1, ...o.st }), h = linHead({ ...b.at.headAt, t, seed: 2, light: s.dir ?? 1, braid: { side: "front" }, ...o.hh, roll: b.at.headAt.roll + (o.roll ?? 0) }), L = { dir: s.dir ?? 1, sh: 40, ink: Math.max(6, o.k * 0.02), ...s.lit };
  let lamp = "", halo = ""; if (s.lamp) { const g = b.at.near.grip, k = s.lamp.k, a = (s.lamp.tilt ?? 0) * Math.PI / 180, q = [at[0] * Math.cos(a) - at[1] * Math.sin(a), at[0] * Math.sin(a) + at[1] * Math.cos(a)]; lamp = RX.oilLamp({ x: g[0] - q[0] * k, y: g[1] - q[1] * k, k, ang: s.lamp.tilt ?? 0, t, wind: s.lamp.wind ?? 0, glow: 1 }).svg; }
  return shell(s, R.back + R.mid + lit(h.back + b.back + b.front + h.front, L) + (s.lamp ? lit(b.handsUnder, L) + lamp + lit(b.hands, { ...L, sh: 16 }) : lit(b.handsUnder + b.hands, { ...L, sh: 20 })) + R.front + R.light + (s.over ?? ""));
};
const ashSmile = (f) => Array.from({ length: 13 - 3 * f }, (_, i) => { const h = (j) => hash(i * 4.7 + j * 2.1), an = i * 2.4, q = (30 + 95 * h(1)) * (1 + 0.55 * f), x = 540 + Math.cos(an) * q * 1.5, y = 1165 + Math.sin(an) * q * 0.75 - 26 * f, z = (17 + 20 * h(2)) * (1 - 0.3 * f); return `<path d="M${[0, 1, 2, 3, 4].map((j) => { const b = j * 1.257 + h(5) * 3, c = z * (0.7 + 0.6 * h(6 + j)); return `${r1(x + Math.cos(b) * c)},${r1(y + Math.sin(b) * c)}`; }).join("L")}Z" fill="${i % 4 ? E.char : M.paper}" stroke="${i % 3 ? E.char : E.ember}" stroke-width="5" stroke-linejoin="round"/>`; }).join("");      // two frames: what was a smile is flakes
FR.meiclose = (s, t) => { const R = RH.home("MEICLOSE", t, s.room), m = MEI.bride("stand", { t, left: { pose: "none" }, right: { pose: "none" }, ...s.mei }); return shell(s, R.back + R.mid + (s.ashOf == null ? m.svg : ashSmile(s.ashOf)) + R.front + R.light + (s.scraps ? PA.scraps(t - s.scraps.t0, { mode: "rise", n: 12, seed: 4, k: 420, glow: 1, ...s.scraps }) : "")); };
FR.floor = (s, t) => { const R = RH.home("FLOOR", t, s.room), v = ringFall(s.s); return shell(s, R.back + R.mid + v + R.front + R.light); };
FR.slides = (s, t) => { const R = RH.home("LAMPSIDE", t, s.room), c = RC.ringSlides({ t, ...s.o }); return shell(s, R.back + R.mid + c.back + lit(c.front, { dir: 1, sh: 22 }) + R.front + R.light); };
// 34: his back; only she moves
FR.back = (s, t) => { const R = RH.home("BACK", t, s.room), d = duoBack({ t, ...s.duo }); return shell(s, R.back + R.mid + lit(d.svg, { dir: 1, moon: true, amt: 0.9, ink: 9 }) + R.front + R.light + PA.scraps(t - s.ash, { mode: "fall", n: 10, seed: 8, k: 330, from: [60, 300, 1040, 1200], spread: 0.01, tone: "red" })); };

// =====================================================================================================================================
// STATES: SHOT-SPEC typed into keys
// =====================================================================================================================================
const ST = {};
ST[35] = (t, x) => {
  const s = x.s, d = x.d, w = (n, f) => (x.word("L30", n) ?? x.t0 + f) - x.t0, say = w("Say", 2.2);
  const cam = seg(s, 0.5, 1.4), lift = go(s, say - 0.02, say + 0.45, 0.05), f0 = 1.8, fu = clamp((s - f0) / (d - f0));   // hand, smile, fire
  return { fr: "last", j: [650, 690], k: 460, push: lerp(1.95, 1.0, cam) + 0.05 * seg(s, 1.5, d), at: [540, 1000], dx: lerp(170, 0, cam), dy: lerp(-960, 0, cam), table: [1.12, -40, -350],
    fire: fu > 0 ? 0.25 + 0.75 * ease(fu / 0.85) : 0, dim: 0.35 + 0.65 * seg(s, 1.4, f0), open: clamp(fu / 0.14), hand: ease((fu - 0.02) / 0.5), sleeve: ease((fu - 0.4) / 0.62), charAt: x.t0 + f0 + 0.3,
    jh: { look: s > f0 ? [0, 0] : [0.5, 0.75] },
    lin: { roll: 4 * lift, dx: -0.12 * lift, dy: -0.05 * lift, sh: 0.1 * Math.sin(s * 1.6) * (1 - lift) + 0.18 * lift, sway: slow(t, 0.3) * 0.4 },
    lh: { expr: ex(s, [[0, "relief"], [say - 0.05, "worry"]], 0.26), talk: Math.max(x.talk("L30", t), 0.24 * lift), look: [lift, 0.25 * lift], yaw: lerp(35, 46, lift), blink: 0 },
    ash: { t0: x.t0 - 3 } };
};

// 29: three slides to the door. She glides one step ahead, his arm stretches, he follows; he looks back at Lin, who sits on the floor in front (after the light: no lamp glow over her) and reaches.
ST[29] = (t, x) => {
  const s = x.s, d = x.d, ev = (d - 0.55) / 3, a0 = 0.15, st = 0.42, k = 215, g = MEI.glide(t, { t0: x.t0 + a0, steps: 3, every: ev, step: st }), n = [0, 1, 2].reduce((a, i) => a + clamp((s - a0 - i * ev - 0.28) / 0.46), 0);
  return { fr: "exit", push: 0.96 + 0.05 * x.u, at: [540, 900], room: { dip: 0 },
    mei: { state: "glide", x: 590 + g.dx * k, y: 715, k, tilt: g.tilt, stops: g.stops, yaw: 14, look: [0.6, 0.1], left: { pose: "hold", cover: true } }, hold: {}, junFront: true,
    jun: { pose: "led", k: 212, head: [190, 760], st: { phase: n, stride: st, lean: 3 }, hh: { yaw: lerp(235, 268, seg(s, 0.1, 0.7)), expr: "crying", tears: clamp(0.3 + s / d), blink: blinks(t, 1) } },
    linTop: true, lin: { pose: "bust", k: 300, head: [122, 1235], roll: -4 * seg(s, 1, 1.6), lit: { amt: 0.35, w: 5 }, st: { near: { pose: "open", wrist: [330 + 45 * seg(s, 0.5, 1.6), 1360 - 70 * seg(s, 0.5, 1.6)] } }, hh: { yaw: 42, pitch: -10, expr: "hurt", tears: clamp(s / d + 0.2), look: [0.5, -0.5], blink: s < 0.5 ? 0 : blinks(t, 2) } } };
};
// 31: the door flies open, the mother stands in it with the open envelope. Mei and Jun between her and us; he turns his head to her. On "burn": closer on her, face and envelope in the right half
ST[31] = (t, x) => {
  const s = x.s, d = x.d, open = go(s, 0, 0.2, 0.05), u = clamp((s - 0.08) / 0.55), turn = seg(s, 0.3, 0.6), cut = (x.word("L28", "burn") ?? x.t0 + 0.43) - x.t0, B = s >= cut - 1e-6, mt = B ? 1 : 0;
  return { fr: "exit", push: B ? 1.36 + 0.07 * (s - cut) / (d - cut) : 1.02 + 0.03 * s, at: B ? [1010, 700] : [700, 760], room: { door: open, lampOn: false, lampFrom: [90, 900] },
    mother: { pose: "burst", k: 215, head: [846, 745], st: { u, sh: 0.15 * Math.sin(s * 9) }, face: { expr: "scream", talk: x.talk("L28", t), tears: 0.4, blink: 0 } },
    mei: { x: B ? 462 : 495, y: 735, k: 204, stops: [x.t0 + 0.03, x.t0 + cut + 0.05], yaw: 14 * mt, look: [mt, 0], left: { pose: "hold" } }, hold: {}, junFront: true,
    jun: { pose: "held", k: 205, head: B ? [280, 885] : [168, 790], st: { u: 0 }, hh: { yaw: lerp(18, 62, turn), expr: ex(s, [[0, "crying"], [0.3, "startled"]]), look: [lerp(0, 0.8, seg(s, 0.25, 0.4)), 0], blink: 0 } } };
};
// 32: A the lamp flies over his head and bursts at her hem; Lin runs in, grips him | B nearer: she tears him loose to the left while Mei burns, smiling | C one spark stays on his cuff
ST[32] = (t, x) => {
  const s = x.s, d = x.d, a = 0.95, hit = 0.34, c = d - 0.62, burn = 0.02 + 0.73 * clamp((s - hit) / (c - hit)), F = clamp((s - hit) / 0.34), hx = 655, hy = 1600, p = clamp(s / hit), LX = lerp(-130, hx, p ** 0.7), LY = lerp(700, hy - 90, p) - 2650 * p * (1 - p);
  if (s >= c) return { fr: "cuff", s: s - c + 0.3, push: 1 + 0.05 * (s - c) / 0.62 };
  const room = { door: 1, lampOn: false, lampFrom: s < hit ? [LX, LY] : undefined, lamp: s < hit ? 1 : 0, fire: F, fireAt: [780, 1600] };
  const mei = { x: 790, y: 700, k: 205, burn: s < hit ? 0 : burn, look: [s < 0.5 ? -0.3 : -0.8, 0], stops: [x.t0 + hit], left: { pose: "hold" } };
  const g = 1 - 0.25 * seg(s, 1.2, 2), B = s >= a, fl = F <= 0 ? null : B ? [[770, 1625, 210, 320 * g], [945, 1640, 170, 200 * g], [668, 1645, 84, 95 * g]] : [[hx + 20 * F, 1625, 90 + 120 * F, 250 * F], [lerp(hx, 850, seg(s, 0.45, 0.8)), 1640, 170 * F, 170 * seg(s, 0.45, 0.85)]];
  const mother = { pose: "burst", k: 200, head: [1005, 740], st: { u: 1 }, face: { expr: "fallen", tears: 0.6 } }, base = { fr: "exit", mother, junFront: true, room, mei, hold: {}, flames: fl, lit: F > 0.3 ? { dir: 1, col: E.flame } : {}, dir: 1, scraps: F > 0 ? { t0: x.t0 + 0.4, from: [560, 1150, 960, 1600] } : null };
  if (!B) { const r = seg(s, hit + 0.01, 0.88), lx = lerp(-190, 226, r); return { ...base, push: 0.94 + 0.05 * s, at: [540, 860], hit: s >= hit ? [hx, hy, s - hit] : null, fly: s < hit ? { x: LX, y: LY + 130, k: 250, ang: 20 + 320 * p, tilt: 0.4 } : null, jun: { pose: "held", k: 205, head: [400, 770], st: { u: 0, lean: -5 * F }, hh: { yaw: 40, expr: "startled", look: [0.7, 0.8 * F], blink: 0 } },
    lin: r > 0 ? { pose: "stand", k: 200, head: [lx - walkRoot(2 * r, 0.7) * 200, 822], st: { step: 2 * r, lean: 9 - 5 * r, near: { wrist: [lerp(lx + 130, 372, seg(s, 0.6, 0.86)), lerp(1080, 1085, r)], pose: "flat", ang: 0, bend: 1 }, far: { wrist: [lerp(lx + 170, 392, seg(s, 0.6, 0.86)), 1010], pose: "flat", ang: 0, bend: 1 } }, hh: { yaw: 40, expr: "rage", look: [0.7, 0] } } : null, linBehind: true, linSplit: true }; }
  const u = clamp((s - a) / (c - a - 0.12));
  return { ...base, push: 1.1 + 0.04 * u, at: [560, 860], duo: { x: 528, y: 770, k: 205, u, lin: { expr: "rage" }, jun: { expr: "startled", look: [0.6, 0.2] } } };
};
FR.cuff = (s, t) => { const c = RC.cuffSpark({ t: s.s, glow: 1 }), R = RH.home("MEICLOSE", t, { lampOn: false, lamp: 0, fire: 0.45, fireAt: [900, 1900] }); return shell(s, R.back + R.mid + c.back + lit(c.front, { dir: 1, col: E.flame }) + R.front + R.light + PA.scraps(s.s + 1.4, { mode: "rise", n: 9, seed: 11, k: 330, glow: 1, from: [200, 1300, 1000, 1900] })); };

// 25: HOLD. The living eye and the painted one; a very small no; a tear
ST[25] = (t, x) => {
  const s = x.s, d = x.d, k = 780;
  return { fr: "face", push: 1 + 0.02 * x.u, at: [540, 960], room: { side: "shelf" }, dir: -1, lit: { rim: 0.5 }, lin: { k, head: [548, 1000], roll: 0, st: { paper: { arm: 1, body: 0.55 } }, hh: { yaw: 11, expr: "no", paper: 0.5, from: "right", shake: clamp((s - 0.35) / 0.95), tears: clamp(0.15 + s / d * 0.9), look: [0.35, 0.05], blink: 0 } } };
};
// (the lamp stands 25 px left of the set's own place, so its flame shows between Lin and Mei)
// 26: the camera and the kneeling man of shot 12, with a dead woman in Lin's place. Lin behind the table: no.
FR.two = (s, t) => SH.two(s.two);
ST[26] = (t, x) => {
  const s = x.s, d = x.d, V = SH.TWO, [jx, jy, jk] = V.jun, [wx, wy, wk] = V.woman, [lx, ly, lk] = V.linBehind, me = (x.word("L23", "marry") ?? x.t0 + 1.6) - x.t0, a = seg(s, 0.2, 0.75), n = seg(s, 0.5, 0.9);
  const J = SH.jun("kneel", { head: [jx, jy], k: jk, t, u: 1, beg: a, lean: tk(s, [[0, 0], [0.7, 5], [me, 4], [me + 0.35, 8], [d, 7]]), sh: 0.12 * Math.max(0, Math.sin(s * 7)), near: { pose: "palmUp", ring: false } }, { expr: "plead", look: [0.6, -0.8], talk: x.talk("L23", t), tears: clamp(0.25 + s / d * 0.8), blink: blinks(t, 1) });
  const L = SH.lin("stand", { head: [lx, ly], k: lk, t, lean: tk(s, [[0, 0], [0.9, 3], [d, 2]]), sh: 0.3 * n, near: { pose: "stop", mix: n, wrist: [lx + 0.72 * lk, ly + 0.8 * lk], ang: -78, ring: true }, paper: { arm: 1, body: 0 } }, { yaw: 12, expr: "no", paper: 0.5, from: "right", tears: 0.8, shake: clamp((s - 0.6) / 1), look: [-0.2, 0.3], blink: 0 });
  const nod = step(s, 0.35), n2 = step(s, me - 0.1);
  const m = MEI.bride("stand", { x: wx + 112, y: wy, k: wk, t, yaw: -20, pitch: 13 * nod + 5 * n2, roll: 5 * nod + 5 * n2, look: [-1, 1], stops: [x.t0 + 0.52, x.t0 + me + 0.07], left: { pose: "offer", to: [648, 1088] } });
  return { fr: "two", two: { t, ...V.push(x.u), room: { dip: 0, lampOn: false, lampFrom: [568, 978] }, behind: [{ svg: L.svg, dir: 1 }], front: [{ raw: true, svg: RX.oilLamp({ x: 568, y: 1096, k: 196, t, glow: 0.8 }).svg }, { svg: m.svg, dir: -1, sh: 20, feet: [[m.at.foot[0], m.at.foot[1], 2.4 * wk]] }, { svg: J.svg, dir: 1, feet: [[jx + 60, 1838, 330]] }] } };
};
// 27: her face crumples like a letter in a fist, stays, smooths out softer; one painted tear
ST[27] = (t, x) => {
  const s = x.s, a = (x.word("L24", "nobody") ?? x.t0 + 1.6) - x.t0, c = tk(s, [[a, 0], [a + 0.8, 1], [a + 1.0, 1], [a + 2.0, 0.06]]);
  return { fr: "meiclose", push: 1 + 0.05 * x.u, at: [540, 960], room: { dip: 0.45 * seg(s, a, a + 0.25) * (1 - seg(s, a + 0.5, a + 0.9)) }, mei: { x: 540, y: 975, k: 640, crumple: c, roll: -5 * step(s, a + 1.75), look: [0, lerp(0.25, 0, step(s, 0.3))], stops: [x.t0 + 0.45, x.t0 + a + 1.95], tear: seg(s, a + 1.35, a + 2.1) } };
};
const SOFT = { name: "calm", open: 0.92, low: 0.06, bi: 0.03, bo: -0.012, ms: 0.12, mw: 0.85, mo: 0.02, wet: 0.6, bl: 0.7 }, WATCH = { name: "worry", bi: 0.05, bo: -0.03, kn: 0.014, mo: 0.012, ms: -0.35, wet: 0.6 };      // open eyes; then they follow something to the right
// 28: A the ring slides off by itself, onto the glove | B the colour comes back
ST[28] = (t, x) => {
  if (x.framing !== "B") { const L = x.f1 - x.f0; return { fr: "slides", push: 1 + 0.04 * x.s / L, room: {}, o: { dy: 170, u: clamp((x.s - 0.05) / (L - 0.12)) } }; }
  const s = t - x.f0, p = 0.5 * (1 - ease((s - 0.1) / 1.15)), g = seg(s, 0.2, 0.85), o = seg(s, 0.95, 1.5);
  return { fr: "face", push: 1.02 + 0.03 * s, at: [540, 900], room: { side: "shelf" }, dir: 1, lin: { k: 440, head: [530, 910 + 14 * g - 26 * g * (1 - o * 0.6)], roll: -4 * g + 3 * o, st: { lean: -3 * g + 2 * o, sh: 0.9 * g * (1 - o), paper: { arm: p * 2, body: p }, near: { pose: "flat", wrist: [400, 1420 - 10 * g], ang: -28 } }, hh: { yaw: 14, pitch: -5 * g + 4 * o, expr: ex(s, [[0, "numb"], [0.3, "fright"], [0.8, SOFT], [1.12, WATCH]], 0.3), talk: 0.75 * g * (1 - o), paper: p, from: "right", tears: 0.8, look: [0.15 + 0.75 * seg(s, 1.08, 1.24), -0.1 + 0.1 * seg(s, 1.08, 1.24)], blink: 0 } } };
};
// 30: she steps in from the left with the lamp in her fist; the last half second she winds up, arm back. The throw itself is 32
ST[30] = (t, x) => {
  const s = x.s, d = x.d, i = go(s, 0, 0.45, 0.05), wind = go(s, d - 0.5, d - 0.12, 0.04), k = 430, hx = lerp(270, 620, i) + 26 * wind, sw = Math.sin(s * 6.5) * (1 - wind);
  const w = [lerp(hx - 1.02 * k, 222, wind) + 14 * sw, 700 + 50 * wind + 8 * Math.cos(s * 6.5) * (1 - wind)];
  return { fr: "face", push: 1 + 0.05 * x.u, at: [540, 900], room: { side: "door", lampOn: false, lampFrom: [w[0], w[1] - 130] }, dir: -1, lamp: { k: 340, tilt: 7 * sw - 26 * wind }, lin: { k, head: [hx, 930 + 10 * Math.abs(Math.sin(i * 6.28)) + 10 * wind], roll: -5 * wind, st: { lean: 3 * i - 9 * wind, near: { pose: "grip", wrist: w, side: 1, bend: -1, ang: -80 - 22 * wind } }, hh: { yaw: 32, expr: ex(s, [[0, "hurt"], [0.12, "rage"]], 0.15), talk: x.talk("L27", t), tears: 0.5, look: [0.6, 0], blink: 0 } } };
};
// 33: A the smile burns from both sides, stands alone for 6 frames, is ash in 2 | B the ring falls
ST[33] = (t, x) => {
  if (x.framing !== "B") { const L = x.f1 - x.f0, u = x.s / L, e = L - 2 / 30 - 1e-6, b = lerp(0.8, 0.92, clamp(x.s / (e - 0.2))); return { fr: "meiclose", push: 1 + 0.04 * u, room: { lampOn: false, lamp: 0, fire: 1 - 0.5 * u }, mei: { x: 540, y: 975, k: 640, burn: b }, ashOf: x.s >= e ? Math.floor((x.s - e) * 30 + 0.01) : null, scraps: { t0: x.t0 - 0.6, from: [200, 700, 880, 1500] } }; }
  const s = t - x.f0; return { fr: "floor", push: 1.02 + 0.05 * seg(s, 0, 1.6), at: [540, 1150], room: { after: 1, fire: 0.25 * (1 - seg(s, 0, 0.8)) }, s };
};
// the ring falls: on the boards at .33, two short bounces (90, 30 px), spins on its edge ON the floor, wobbles, lies. The times are the mix's cues
export const RING = { hits: [0.33, 0.54, 0.66], wobble: 1.2, rest: 1.62 };
function ringFall(t) {
  const fy = 1250, r = 98, [h0, h1, h2] = RING.hits, e = 38 * Math.PI / 180, ce = Math.cos(e), se = Math.sin(e), arc = (a, b, h) => { const u = (t - a) / (b - a); return 4 * h / ce * u * (1 - u); }; let H = 0, x = 540;
  if (t < h0) { const u = clamp(t / h0); H = 1350 * (1 - 0.3 * u - 0.7 * u * u); x = 400 + 80 * u; } else if (t < h1) { H = arc(h0, h1, 90); x = lerp(480, 520, (t - h0) / (h1 - h0)); } else if (t < h2) { H = arc(h1, h2, 30); x = lerp(520, 540, (t - h1) / (h2 - h1)); }
  const D = 180 / Math.PI, s = Math.max(0, t - h2), dur = RING.wobble - h2, w = clamp((t - RING.wobble) / (RING.rest - RING.wobble)), th = t < h2 ? 0.5 + t * 6 : 0.5 + h2 * 6 + 15 * Math.min(s, dur) + 9 * (w - w * w * 0.42), tau = (t < h2 ? 82 + 16 * Math.sin(t * 13) : t < RING.wobble ? lerp(82 + 16 * Math.sin(h2 * 13), 74, ease(s / dur)) : 74 * (1 - w) ** 1.5 * (1 - 0.18 * Math.sin(w * 30) * (1 - w))) / D;
  const a = [Math.sin(tau) * Math.cos(th), Math.cos(tau), Math.sin(tau) * Math.sin(th)], up = a[1] * ce - a[2] * se, dep = a[1] * se + a[2] * ce, dir = Math.atan2(-up, a[0]) * D, yaw = Math.acos(clamp(dep, -1, 1)) * D, cen = Math.abs(r * Math.sin(tau)) + r * 0.2 * Math.abs(Math.cos(tau)), y = fy - (cen + H) * ce, hi = clamp(H / 700);
  const sw = r * lerp(1.12, 1, Math.abs(Math.sin(tau) * a[2])) * (1 - 0.45 * hi), sh = Math.max(r * 0.2, r * se * (0.35 + 0.65 * Math.abs(Math.cos(tau)) + 0.25 * Math.abs(a[0]))) * (1 - 0.45 * hi);
  return `<ellipse cx="${r1(x + 12 + 60 * hi)}" cy="${r1(fy + 4)}" rx="${r1(sw * 1.05)}" ry="${r1(sh)}" fill="${E.ink}" opacity="${r1((0.55 - 0.4 * hi) * 10) / 10}"/>` + PA.scraps(t + 1.3, { from: [60, 480, 1000, 800], n: 16, seed: 4, k: 520, glow: 0.8, mode: "fall", spread: 2.4, floor: fy + 170 }) + RX.ring({ x, y, r, dir, yaw, roll: dir + 90 + 215, w: 7.2, glint: t > 1.72 && t < 2.2 ? (t - 1.72) / 0.48 : null }).svg;
}
ST[34] = (t, x) => {
  const s = x.s, d = x.d, e = seg(s, 0, 0.55), sw = slow(s, 0.32) * 0.5;
  return { fr: "back", push: 1.0 + 0.05 * x.u, at: [560, 860], room: { after: 1, lampOn: false, lamp: 0 }, ash: x.t0 - 3, duo: { x: 430, y: 800, k: 420, sway: 0, junBody: { t: 0, breath: 0 }, jun: { t: 0 }, linBody: { sh: 0.35 * e + 0.12 * Math.sin(s * 2.4) }, lin: { expr: "relief", talk: x.talk("L29", t), droll: 3 * sw - 3 * e, dx: 48, dy: 8 * sw - 10 } } };
};

export const HAS = [25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35];
export const stateOf = (shot, t, x) => ST[shot](t, x);
export const frame = (s, t) => FR[s.fr](s, t);
export const draw = (shot, t, x) => frame(stateOf(shot, t, x), t);

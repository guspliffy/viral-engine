// Manananggal: THE FILM, second half, shots 18-34 (SB, 22 Dec 2026). SHOT-SPEC typed into keyed states; every shot is a pure function of the board time.
// ============================== USAGE ==============================
//   import * as B from "./legend-mnn-scene-b.mjs";      B.draw(shot, t, x) -> svg inside of one frame (the board has done resetIds + mood; x = the kit of CLIP/board.mjs)
//   One function per framing, S18 .. S34; the times come from x.t0 / x.cues / x.word / x.LINE. The frame, the keys and the foot move are legend-mnn-frame.mjs (F).
//   dark(fn, col, a) = the same drawing with every colour pulled a (0..1) of the way to col: silhouettes (27), the shadow on the wall (28), something still in the dark (19).
import * as MN from "./legend-mnn-look.mjs";
import * as MP from "./legend-mnn-plan.mjs";
import * as YD from "./legend-mnn-yard.mjs";
import * as PR from "./legend-mnn-props.mjs";
import * as F from "./legend-mnn-frame.mjs";
import { tala, talaHead, wing, fallingWing, blinkAt } from "./folklore/cast/mnn-tala.mjs";
import { beatAt, blanket } from "./folklore/cast/mnn-wings.mjs";
import { mateoHead, nanayHead } from "./folklore/cast/mnn-heads.mjs";
import { mateoBody, nanayBody, mateoHalf } from "./folklore/cast/mnn-bodies.mjs";
import { hand, limb } from "./folklore/cast/mnn-hands.mjs";
import { legs, legShadowWall } from "./folklore/cast/mnn-legs.mjs";
import { foot } from "./folklore/cast/mnn-feet.mjs";
import { petals } from "./folklore/cast/mnn-petals.mjs";
const { M, E, mix } = MN, { kf, seg, wave, blend, person, her, push } = F;
const frame = (view, st, layers) => F.frame(view, { ...st, yard: { sack: false, ...(st.yard ?? {}) } }, layers);   // her sack left its step in 16: it is never on the ladder again
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), G = (tr, ...s) => `<g transform="${tr}">${s.flat(9).filter(Boolean).join("")}</g>`;
const rotAbout = (d, x, y) => `rotate(${d.toFixed(3)} ${x} ${y})`, jit = (t, a) => [Math.sin(t * 97) * a, Math.sin(t * 131 + 1) * a];
export function dark(fn, col, a = 1) {
  const A = { ...M }, B = { ...E }, hex = (v) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
  for (const k in M) if (hex(M[k])) M[k] = mix(M[k], col, a); for (const k in E) if (hex(E[k])) E[k] = mix(E[k], col, a);
  try { return fn(); } finally { Object.assign(M, A); Object.assign(E, B); }
}
const blob = (x, y, w, h, col, a) => { const P = Array.from({ length: 14 }, (_, i) => { const q = i / 14 * 6.2832, r = 1 + .07 * Math.sin(i * 2.7 + x); return [x + Math.cos(q) * w * r, y + Math.sin(q) * h * r]; }); return `<path d="${MN.smoothPath(P, true)}" fill="${col}" opacity="${a}"/>`; };
const grip = (n, g, o) => { const a = hand(n, { ...o, x: 0, y: 0 }), p = a.at.grip ?? a.at.palm; return hand(n, { ...o, x: g[0] - p[0], y: g[1] - p[1] }); };   // a hand alone, its grip on g

// the same drawing as one flat colour (inner marks thrown away): the thin light edge behind a dark figure
function flat(svg, col) {
  const rx = /<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g; let out = "", m, skip = 0, clip = 0;   // skip = depth inside something thrown away; a clip outline becomes a filled shape
  while ((m = rx.exec(svg))) {
    const [all, end, tag, at, self] = m;
    if (skip) { if (!self) skip += end ? -1 : 1; continue; }
    if (tag === "clipPath") { clip += end ? -1 : 1; continue; }
    if (!end && (/clip-path=/.test(at) || /^(pattern|defs|linearGradient|radialGradient|mask)$/.test(tag))) { if (!self) skip = 1; continue; }
    if (clip) { out += `<path${at.replace(/ (fill|stroke)="[^"]*"/g, "")} fill="${col}"/>`; continue; }
    out += all.replace(/url\(#[^)]*\)/g, col).replace(/ opacity="[^"]*"/g, "").replace(/ id="[^"]*"/g, "").replace(/#[0-9a-fA-F]{6}(?![0-9a-zA-Z])/g, col);
  }
  return out;
}
const rimmed = (svg, d, ink, pale, w = 5) => `<g transform="translate(${d * w * .8} -1)">${flat(svg, ink)}</g>` + flat(svg, pale) + `<g transform="translate(${-d * w} ${w * .5})">${svg}</g>`;   // d = the side the light edge is on

// one stage for the few pictures whose yard stands nearer or farther than its view: set = [z, dx, dy] on the yard alone, cam on all
const stage = (view, { t, set = [1, 0, 0], cam, shadows = [], yard = {} }, layers) => { const y = YD.yard(view, { t, sack: false, ...yard }), tr = `translate(${set[1]} ${set[2]}) scale(${set[0]})`; return G(cam ? MP.cam(...cam) : "", G(tr, y.back), shadows.map((q) => YD.castShadow(view, q)), layers, G(tr, y.front)); };

// salt that runs over an edge and down: a thin uneven white run, loose grains round it, a little heap where it lands. u 0..1 = how far down it is
function spill(x, y0, y1, u, w, t, seed) {
  if (u <= 0) return ""; const e = u * u, N = 9, yb = F.near(y0, y1, e), ed = (sd) => Array.from({ length: N + 1 }, (_, i) => { const v = i / N, y = F.near(y0, yb, v); return [x - 14 * Math.sin(v * 1.5) + sd * w * (.5 + .34 * Math.sin(i * 1.1 + seed + sd * .4 + t * 13)) * (1 - .6 * v), y]; });
  let g = ""; for (let i = 0; i < 38; i++) { const v = (MN.hash(i * 3.1 + seed) + t * 1.9) % 1; if (v > e) continue; const px = x - 14 * Math.sin(v * 1.5) + (MN.hash(i * 7.7 + seed) - .5) * w * 5, py = F.near(y0, y1, v), q = 2.4 + 2.6 * MN.hash(i * 5.3 + seed); g += `M${(px - q).toFixed(1)} ${py.toFixed(1)}l${q.toFixed(1)} ${(-q).toFixed(1)}l${q.toFixed(1)} ${q.toFixed(1)}l${(-q).toFixed(1)} ${q.toFixed(1)}Z`; }
  const p = MN.smoothPath([...ed(-1), ...ed(1).reverse()], true), hp = clamp((u - .8) / .2);
  return `<path d="${p}" fill="${M.salt}" stroke="${M.saltS}" stroke-width="2.5" stroke-linejoin="round"/><path d="${g}" fill="${M.salt}"/>` + (hp > 0 ? blob(x - 14, y1 + 6, w * 2.4 * hp, 9 * hp, M.salt, 1) : "");
}

// ---------------------------------------------------------------- 18: the hug, close (a); then over her back to the mother in the lamplight (b)
// the pair: he from behind, both arms round her, her face in his neck. tr = where it stands
function pair18(t, s, tr, a = .1) {
  const sw = wave(s, 4, -.1);
  return dark(() => {
    const b = mateoBody("standBack", { head: [190, 740], k: 306, t, lean: .8 * sw, near: { pose: "flat", grip: [548, 1172], top: true }, far: { hide: true } });
    const mh = mateoHead({ ...b.at.headAt, yaw: 80, pitch: 9, roll: 7 + sw, expr: "shut", wet: true, t, light: 1, rim: { side: 1, col: E.rim, a: .8 } });
    const TT = tala({ pose: "hug", x: 404, y: 900, k: 298, t, head: { yaw: -58, roll: -20 + 1.2 * sw, pitch: 8, expr: "closed", hair: { front: 0 } }, arms: { near: { to: [150, 1000], pose: "flat" }, far: { to: [140, 1170], pose: "flat" } }, wings: false });
    const other = grip("flat", [640, 1010], { k: 306, ang: 200, side: -1, who: "mateo", fdir: 200 });
    return G(`${tr} ${rotAbout(.7 * sw, 250, 2000)}`, b.back, b.front, mh.back, mh.front, TT.back, TT.front, other.svg, TT.hands, b.hands);
  }, M.skyA, a);
}
function S18(t, x) {
  const s = t - x.t0, c = x.cues, cut = x.LINE.L16.at - .06 - x.t0;
  if (s < cut) {   // (a) her wings come round from behind on both sides, half open, and close a little more
    const bl = blanket(.5 + .08 * seg(s, 0, cut), { t, cx: 560, light: .3 });
    return stage("HUG", { t, set: [1.32, -6, -462], cam: [1.02 + .04 * s / cut, [540, 1000]] }, [dark(() => bl.back, M.skyA, .15), pair18(t, s, "translate(18 -470) scale(1.62)", .06)]);
  }
  const q = s - cut, t1 = c.saltrun, k = 142, ring = [792, 1084], ft = [792, 1396], lift = seg(q, .42, 1.25), tip = seg(t, t1 - .25, t1 + .15), str = kf(q, [[0, .55], [.3, 1], [.6, .2]]);
  const L = legs({ kind: "tala", ring, foot: ft, k: 128, t, light: 1, petals: { salt: seg(t, t1, t1 + .9), open: .25 * seg(t, t1 - .1, t1 + .2), clench: .7 * seg(t, t1 + .25, t1 + .6) } });
  const sk0 = F.near([1004, 1450], [888, 1046], lift), sk1 = [sk0[0] - 22 * tip, sk0[1] - 14 * tip], T = [ring[0] + 22, ring[1] - 84];
  const n = nanayBody("kneelSmall", { head: [1004, 950], k, flip: true, t, lean: -2 * lift, split: true, light: 1, near: { pose: "stroke", grip: [822 - 12 * str, 1300 + 62 * str] }, far: { pose: "pour", grip: [sk1[0] + 30, sk1[1] + 26], bend: -1 } });
  const h = nanayHead({ ...n.at.headAt, expr: "tenderCry", wet: true, tears: .5 + .5 * seg(s, 1, 3), talk: x.talk("L16", t), look: [-.6, 1 - 1.1 * lift], pitch: 14 - 6 * lift, t, light: -1, blink: blinkAt(t, 6), rim: { side: 1, col: E.rim, a: .9 } });
  const sack = G(`translate(${sk1[0]} ${sk1[1]}) rotate(${-10 * lift - 88 * tip}) translate(0 46)`, PR.saltSack({ x: 0, y: 0, w: 104, level: 1 - .6 * seg(t, t1, t1 + 1.1) }).svg);
  const pr = tip > .55 ? PR.pour({ from: [T[0] + 6, T[1] + 30], ground: ring[1] - 50, u: seg(t, t1 - .05, t1 + 1.6, "l") * .8, t, w: 40, vx: -20 }) : "", over = [[-62, 0, 1], [-16, .16, .8], [30, .3, .62]].map(([d, w, v]) => spill(ring[0] + d, ring[1] - 26 + 12 * v, ft[1] + 6, clamp((t - t1 - .1 - w) / .42), 12 * v + 3, t, d)).join("");
  const pool = blob(840, 1440, 300, 84, M.groundL, .85) + blob(850, 1434, 210, 52, mix(M.groundL, "#fff0c0", .5), .8), lamp = PR.oilLamp({ x: 690, y: 1424, h: 150, t });
  const Z = 1.64 + .06 * seg(q, 0, 2.6), cam = [Z, [1120, 1440], [-78, 180]], z0 = 1.7;
  return stage("HUG", { t, set: [1.32, -6, -462], cam, shadows: [{ x: 900, y: 1450, w: 260, len: 160, kind: "kneel" }] }, [pool, lamp.svg, L.svg, h.back, n.back, n.front, h.front, pr, over, sack, n.handsUnder, n.hands])
    + G(`translate(${-14 * seg(q, 0, 2.6)} 0)`, pair18(t, s, `translate(-1010 -420) scale(${z0})`, .34));
}

// ---------------------------------------------------------------- 19: she wipes his tears and floats backwards to her legs
function S19(t, x) {
  const s = t - x.t0, fl = seg(s, .72, 2.4), lit = seg(s, 1.2, 1.75), be = beatAt(t), k = 420 - 160 * fl, hx = 730 - 80 * fl, hy = 650 - 165 * fl - 12 * fl * be;
  const wipe = kf(s, [[0, 0], [.2, 0], [.6, 1, "io"], [.8, 1]]), leave = seg(s, .68, 1.7), to = [F.near(352 - 14 * wipe, 390, leave), F.near(1210 + 84 * wipe, 1040, leave)];
  const L = dark(() => legs({ kind: "tala", ring: [690, 1330], foot: [690, 1810], k: 205, t, petals: { salt: 1, open: .12 } }).svg, mix(M.groundDD, M.skyA, .35), .55 * (1 - lit));
  const T = tala({ pose: "float", x: hx, y: hy, k, t, head: { yaw: -14 + 4 * fl, pitch: 10 - 4 * fl, roll: -5 + 5 * fl, expr: blend("tender", "happy", seg(s, .5, 1)), look: [-.75, .75], tears: .5, talk: x.talk("L17", t), blink: blinkAt(t, 9) }, arms: { L: { to: F.near([hx - 610, hy + 350], [hx - 400, hy + 190], fl), pose: "hang", bend: -1 }, R: { to, pose: "fingertip", toPose: "wipe", u: leave, bend: -1, ang: F.near(166, 150, leave), side: -1 } }, wings: { state: "beat", flap: .25 + .5 * fl } });
  const b = mateoBody("standBack", { head: [180, 1200], k: 470, t, lean: 3 * seg(s, .8, 1.8) }), h = mateoHead({ ...b.at.headAt, yaw: 100, pitch: -8, roll: -4 - 2 * leave, expr: "tender", look: [.8, -.9], wet: true, tears: .4, t, blink: blinkAt(t, 3) });
  return frame("FLOAT", { t, cam: [1 + .04 * x.u, [600, 1000]], shadows: [{ x: 690, y: 1815, w: 200, len: 200, kind: "legs" }] }, [L, her(T), h.back, b.back, b.front, h.front, T.hands]);
}

// white smoke that is pressed out of the ring: thin streamers, a jet at the ring that widens and frays as the wind throws it outwards and up. st = [[x offset, reach out px, rise px, width], ..]; a 0..1 how far they are out
function streams(X, Y, st, a, t, seed = 1) {
  if (a <= .01) return ""; const dk = mix(M.smoke, M.ashD, .3), hi = mix(M.smoke, "#ffffff", .6); let A = "", B = "", C = "";
  st.forEach(([d, out, rise, w], i) => {
    const ph = i * 1.9 + seed, len = a * (.92 + .08 * Math.sin(t * 5 + ph)), N = 13;
    const at = (q) => [X + d + out * (.75 * q + .25 * Math.sin(q * 1.57)), Y - rise * q ** 1.7 + Math.sin(q * 6 - t * 9 + ph) * 22 * q * q], W = (q) => w * (.2 + 2.5 * q ** 1.4) * (1 - clamp((q / len - .66) / .34) ** 1.5);
    // the core: a tapered jet; on it little billows that run outwards, bigger and looser at the end
    const up = [], dn = []; for (let j = 0; j <= N; j++) { const q = j / N * len, p = at(q), h = W(q); up.push([p[0], p[1] - h * .72]); dn.push([p[0], p[1] + h * .72]); } A += MN.smoothPath([...up, ...dn.reverse()], true);
    const nb = Math.round(clamp(Math.hypot(out, rise) / w / 1.35, 9, 17)); for (let j = 0; j < nb; j++) { const q = (((j + .7 * MN.hash(j * 2.3 + ph)) / nb + t * 1.15 + ph * .13) % 1) * len, p = at(q), r = W(q) * (.72 + .5 * MN.hash(j * 5.7 + ph)), oy = (MN.hash(j * 9.1 + ph) - .5) * W(q) * 1.3; if (r < 2) continue; const vy = rise * 1.7 * q ** .7, hz = Math.abs(out) / (Math.abs(out) + vy + 1), fx = .62 + .68 * hz, fy = 2.1 - 1.3 * hz, b = (cx, cy, rx, ry) => MN.smoothPath(Array.from({ length: 6 }, (_, z) => { const g = -z / 6 * 6.2832, m = 1 + .1 * Math.sin(z * 2.6 + j + t * 2); return [cx + Math.cos(g) * rx * m, cy + Math.sin(g) * ry * m]; }), true); A += b(p[0], p[1] + oy, r * fx, r * fy); B += b(p[0] - Math.sign(out || 1) * r * .2, p[1] + oy - r * .2, r * fx * .62, r * fy * .56); }
    for (let j = 0; j < 5; j++) { const q = (MN.hash(j * 3.3 + ph) + t * 1.3) % 1, p = at(len * (.85 + .4 * q)), r = w * .5 * Math.sin(Math.PI * q) * (.5 + MN.hash(j + ph)); if (r > 1.5) C += MN.smoothPath([[p[0] - r * 2, p[1] + r * .5], [p[0] - r * .3, p[1] - r * .7], [p[0] + r * 2, p[1] - r * .4], [p[0] + r * .4, p[1] + r * .7]], true); }
  });
  return `<g opacity=".93"><path d="${A}" fill="${M.smoke}" stroke="${dk}" stroke-width="7" stroke-linejoin="round" paint-order="stroke"/><path d="${B}" fill="${hi}"/><path d="${C}" fill="${M.smoke}"/></g>`;
}
// ---------------------------------------------------------------- 20: the ring, his face, and the one second she stands whole
const CUT20 = (x) => [x.word("L18", 0) - .1, x.cues.smoke - .13];
function S20(t, x) {
  const s = t - x.t0, [a, b0] = CUT20(x), c = x.cues;
  if (t < a) {
    const u = seg(t, x.t0, a, "io"), k = 560, y = 900 + 150 * u, L = legs({ kind: "tala", ring: [520, 1210], foot: [520, 2600], k, t, petals: { salt: 1, open: .5 * u, search: .4 } });
    const T = tala({ pose: "float", x: 520, y: y - 2.62 * k, k, t, head: { yaw: 0, expr: "happy" }, arms: { L: { none: true }, R: { none: true } }, petals: { open: .35 * u }, wings: false });
    return frame("RIM", { t, cam: [1.02 + .05 * u, [520, 1100]] }, [L.back, her(T), L.front]);
  }
  if (t < b0) {
    const q = t - a, r = seg(q, 0, .22, "back"), b = mateoBody("bust", { view: "front", head: [500, 900 - 14 * r], k: 500, t, lean: 4 * r, sh: .5 * r, near: { hide: true }, far: { hide: true } }), h = mateoHead({ ...b.at.headAt, yaw: 14, pitch: -8, expr: blend("stunned", "shock", seg(q, 0, .15)), wet: true, tears: .6, talk: x.talk("L18", t), look: [.35, -.4], t });
    const H = limb({ who: "mateo", from: b.at.shoulderR ?? [820, 1330], pose: "open", grip: [F.near(860, 800, r), F.near(1650, 1290, r)], k: 620, ang: -68, side: -1, bend: -1, owner: "mateo.far" });
    return frame("HIM", { t, cam: [1.02 + .07 * seg(q, 0, .5, "o"), [520, 900]] }, [h.back, b.back, b.front, h.front, b.hands, H.arm, H.under, H.over]);
  }
  // whole: her feet on the ground, her head where a woman's head is
  const k = 262, L0 = [540, 1085], hit = c.smoke, dn = seg(t, b0, hit, "i"), on = t >= hit ? 1 : 0, pain = seg(t, hit, hit + .2, "o"), lo = clamp((t - c.loose) / (x.t1 + .06 - c.loose)) ** 2.2, pull = seg(t, c.loose - .3, c.loose, "io"), [jx, jy] = jit(t, on * 4 * (1 - lo) * (1 - .4 * seg(t, hit, c.loose)));
  const up = -46 * (1 - dn) - 26 * pull - 900 * lo, hx = 540 + jx, hy = L0[1] - 1.78 * k + up + jy, arm = (d) => [540 + d * (330 + 60 * pull) + jx, hy + F.near(330, -60, pain) - 60 * pull + 260 * lo];
  const L = legs({ kind: "tala", ring: L0, foot: [540, 1745], k, t, state: "stand", smokeRim: 0, sway: .4 * Math.sin(t * 40) * on * (1 - lo), petals: { salt: 1, clench: pain, shrivel: .6 * pain, open: .3 * (1 - dn) } });
  const T = tala({ pose: "stand", x: hx, y: hy, k, t, loose: 0, petalsTorn: on, head: { yaw: 6 * Math.sin(t * 9) * on, pitch: -4 - 14 * pain, roll: 5 * Math.sin(t * 7) * pain, expr: blend("happy", "scream", pain), hunger: pain * (.86 + .1 * Math.sin(t * 23)), look: [0, -.6 * pain], tears: .7 }, arms: { L: { to: arm(-1), pose: "open" }, R: { to: arm(1), pose: "open" } }, wings: { state: "spread", flap: .3 + .7 * Math.max(pull, lo > 0 ? 1 : 0), len: .9, L: { wrist: [540 - F.near(250, 470, pain), hy - F.near(100, 90, pain) - 60 * lo + 120 * pull * (1 - lo)] }, R: { wrist: [540 + F.near(250, 470, pain), hy - F.near(100, 90, pain) - 60 * lo + 120 * pull * (1 - lo)] } } });
  const ha = seg(t, hit - .02, hit + .3, "o"), RY = L0[1] - 8, smB = on ? PR.smoke({ x: 540, y: L0[1] - 10, w: 480, h: 620, a: ha, t: t + 1, seed: 8, wind: 40 }) : "";
  const thr = (d) => [[d * 126, d * 440, 210, 24], [d * 84, d * 340, 430, 20], [d * 132, d * 300, 40, 17]], sm = on ? streams(540, RY, [...thr(-1), ...thr(1)], ha, t, 2) + streams(540, RY + 36, [[-70, -130, 20, 11], [-10, 90, 24, 10], [40, 140, 22, 11]], ha, t + 2, 5) : "";
  // torn off, it goes after her in strands
  const gapY = -up, sm2 = lo > 0 ? streams(hx, L0[1] + 10, [[-120, -70, gapY + 420, 15], [130, 60, gapY + 360, 14]], Math.min(1, .3 + 1.4 * lo), t + 3, 5) : "", sm3 = lo > .02 ? streams(hx, L0[1] + 6, [[-64, 14, gapY + 40, 13], [6, -12, gapY + 70, 15], [70, -10, gapY + 30, 12]], 1, t + 4, 9) : "";
  return frame("FLOAT", { t, cam: [1 + .05 * seg(t, hit, c.loose), [540, 900], [jx * 1.2, jy * 1.2]], shadows: [{ x: 540, y: 1750, w: 250, len: 260, kind: "person" }] }, [L.back, smB, sm2, her(T), L.front, sm3, sm, T.hands]);
}

YD.SET.ASH = { ...YD.SET.ASH, broom: null };   // it stood exactly behind the ash
// ---------------------------------------------------------------- 21: the legs fall to ash
function S21(t, x) {
  const s = t - x.t0, tg = x.cues.ting, gr = seg(s, .1, .85), ash = kf(t, [[x.t0 + .72, 0], [x.t0 + 1.7, .52, "io"], [tg, .64, "i"], [tg + .55, .82, "l"], [x.t1, .97, "l"]]);
  const L = legs({ kind: "tala", ring: [720, 930], foot: [720, 1590], k: 262, t, grey: gr, ash, smokeRim: .6 * (1 - seg(s, .25, .8)), petals: { salt: 1, shrivel: 1 } });
  const ly = kf(s, [[0, .1], [.3, .3], [1.6, .95], [1.9, .95]]), n = nanayBody("standSack", { head: [270, 700], k: 268, t, lean: 3 * wave(s, 2.4), split: true, sh: .25 + .15 * wave(s, 1.2), light: -1 });
  const h = nanayHead({ ...n.at.headAt, yaw: 38, pitch: 4 + 14 * ly, expr: blend("broken", "tenderCry", seg(t, x.LINE.L19.at - .15, x.LINE.L19.at + .4)), wet: true, tears: clamp(.2 + s * .5), talk: x.talk("L19", t), look: [.7, .2 + .8 * ly], t, blink: blinkAt(t, 5) });
  const k = PR.emptySack({ x: n.at.sack[0], y: n.at.sack[1] + 10, w: 300, t, sway: .5 * wave(s, 2.8) });
  return frame("ASH", { t, cam: [1 + .05 * x.u, [700, 1300]], shadows: [{ x: 270, y: 1690, w: 240, len: 300, kind: "person" }, { x: 720, y: 1600, w: 240 * (1 - .6 * seg(ash, .2, .6)), len: 240 * (1 - seg(ash, .1, .55)) + 20, kind: "legs", a: 1 - .8 * seg(ash, .2, .6) }] }, [L.svg, person(n, h, k.svg)]);
}

// ---------------------------------------------------------------- 22: her face, big and quiet
function S22(t, x) {
  const s = t - x.t0, w = (n) => x.word("L20", n), dn = seg(t, w(3) + .3, w(3) + .55) * (1 - seg(t, w(4) - .2, w(4) + .08)), hd = seg(t, w(3) + .4, w(3) + .75) * (1 - seg(t, w(4) - .1, w(4) + .25));
  const T = tala({ pose: "float", x: 540 + 5 * wave(s, 3.4), y: 860 + 14 * hd, k: 640, t, head: { yaw: 13 - 9 * hd, pitch: 3 + 13 * hd, roll: -5 + 3 * hd + wave(s, 4), expr: "hurt", look: [.05 - .1 * dn, .1 + .9 * dn], tears: clamp(.25 + s * .28), talk: x.talk("L20", t), blink: Math.max(blinkAt(t, 12), 0), hair: { len: 1.1 } }, arms: { L: { to: [40, 2500], pose: "hang", bend: 1 }, R: { to: [1040, 2500], pose: "hang", bend: -1 } }, wings: { state: "spread", L: { wrist: [-10, 560] }, R: { wrist: [1090, 560] } } });
  return frame("TFACE", { t, cam: [1 + .05 * x.u, [540, 820]] }, [her(T), T.hands]);
}

// ---------------------------------------------------------------- 23: the open hand over the ash
function S23(t, x) {
  const s = t - x.t0, c = x.cues, inn = seg(s, .05, .7), op = seg(s, .55, 1.1), cl = F.pulse(t, c.wait + .02, .16, .22), st = seg(s, 1.95, 2.35, "io"), st2 = seg(s, 2.2, 2.6, "io");
  const heap = PR.ashHeap({ x: 545, y: 1700, w: 470, h: 1, t }), H = [545 + 3 * wave(s, 2.6), F.near(1345, 1420, inn) + 8 * wave(s, 3.1)];
  const T = tala({ pose: "low", x: 540, y: 800 - 16 * inn, k: 300, t, head: { yaw: -7 * seg(s, .2, .6), pitch: -4, roll: 3 * wave(s, 5), expr: "calm", look: [-.45, .3], talk: x.talk("L21", t), blink: blinkAt(t, 8) }, arms: { L: { to: H, pose: "hang", toPose: "palmUp", u: op - .28 * cl, ang: F.near(96, 82, op) } } });
  const f = (o) => foot({ t, light: 1, hem: 5, ...o }).svg, back = (u) => ({ x: 92 * u, lift: 46 * Math.sin(Math.PI * u) });
  return frame("HAND", { t, cam: [1 + .05 * x.u, [540, 1300]], shadows: [{ x: 540, y: 1690, w: 420, len: 150, kind: "kneel", a: .7 }] },
    [her(T), f({ who: "mateo", x: 60, y: 1590, len: 330, face: 1, foot: "R" }), f({ who: "nanay", x: 985 + back(st2).x, y: 1590, lift: back(st2).lift, len: 330, foot: "R" }), heap.svg, PR.anklet({ x: 372, y: 1640, w: 100, lie: true, t, flat: .4, ang: 12 }).svg, T.hands, f({ who: "mateo", x: 140, y: 1720, len: 360, face: 1 }), f({ who: "nanay", x: 890 + back(st).x, y: 1720, lift: back(st).lift, len: 360 })]);
}

// ---------------------------------------------------------------- 24: "Take mine." + the anklet round his ankle
function S24(t, x) {
  const s = t - x.t0, cut = x.cues.anklet - .2;
  if (t < cut) {
    const up = seg(s, 0, .5), lk = seg(s, .3, .42), hd = seg(s, .36, .62), g = [F.near(560, 640, up), F.near(1580, 1240, up) + 4 * wave(s, 1.3)];
    const b = mateoBody("kneelAsh", { head: [500, 830 - 10 * hd], k: 480, t, lean: 5 - 6 * hd, split: true, light: 1, near: { pose: "pinch", grip: g }, far: {} });
    const h = mateoHead({ ...b.at.headAt, yaw: 22 + 4 * hd, pitch: 16 - 28 * hd, roll: 3 - 3 * hd, expr: blend("torn", "sure", seg(s, .4, .75)), look: [.45 - .1 * lk, 1 - 1.7 * lk], wet: true, talk: x.talk("L22", t), t, light: 1, blink: seg(s, .3, .36) * (1 - seg(s, .38, .46)) });
    const a = PR.anklet({ x: g[0] + 6, y: g[1] + 62, w: 170, t, flat: .5, swing: 14 * Math.sin(s * 9) * (1 - seg(s, .3, 1.3)), ang: 6 * Math.sin(s * 7) * (1 - seg(s, .3, 1.2)) });
    const dust = PR.ashFall({ x: g[0], y0: g[1] + 80, y1: 1800, w: 150, a: 1 - seg(s, .5, 1.1), t, seed: 4 });
    return frame("MATEO", { t, cam: [1 + .05 * seg(s, 0, 1.5), [540, 860]] }, [h.back, b.back, b.front, h.front, b.handsUnder, a.back, dust, b.hands, a.front]);
  }
  // the ring lies round the ankle, open towards us and his hand; thumb and finger hold its two ends and press them together, wait for the click, open, leave
  const q = t - cut, sh = seg(q, .06, .4, "io"), clk = clamp((q - .4) / .4), op = seg(q, .6, .74), go = seg(q, .7, 1.1, "i"), ft = foot({ who: "mateo", x: 640, y: 1400, len: 620, face: 1, wear: false, hem: 3, t, light: 1, toes: { name: "wiggle", t: t * .6 } }), an = [ft.at.ankle[0], ft.at.ankle[1] - 74], w = 196;
  const a = PR.anklet({ x: 0, y: 0, w: w + 26 * (1 - sh), t, gap: .95 * (1 - sh), flat: F.near(.4, .27, sh), swing: 5 * (1 - sh) + (q > .4 ? 20 * Math.sin(clk * 13) * (1 - clk) ** 2 : 0) }), M1 = (v) => G(`translate(${an[0] - 8 * (1 - sh)} ${an[1]}) scale(-1 1)`, v);
  const H = hand("pinch", { who: "mateo", k: 480, side: 1, light: 1, to: "open", u: .7 * op, ang: -6 - 8 * op, fdir: -14 - 8 * op, x: an[0] - w * .5 - 158 - 16 * (1 - sh) - 40 * op - 520 * go, y: an[1] + 26 + 50 * go, stub: { len: 900, hw: (d) => 46 + d * .03 } });
  return frame("FOOTMOVE", { t, yard: { lamp: 0 }, cam: [1.04 + .05 * q, [600, 1300]] }, [PR.ashHeap({ x: 1040, y: 1450, w: 380, h: .8, t }).svg, M1(a.back), ft.svg, M1(a.front), H.svg]);
}

// ---------------------------------------------------------------- 25: she begs, reaching past us
function S25(t, x) {
  const s = t - x.t0, r = seg(s, -.1, .45, "o"), sh = Math.sin(s * 11) * seg(s, .1, .3) * (1 - .5 * seg(s, 1, 1.4)), b = nanayBody("bust", { view: "front", head: [570, 850], k: 540, t, lean: 5 * r, sh: .6, near: { pose: "open", grip: [F.near(250, 190, r), F.near(1380, 1170, r) + 10 * sh], size: 1.35, ang: -82 + 5 * sh }, far: { hide: true } });
  const h = nanayHead({ ...b.at.headAt, yaw: -10 + 13 * sh, pitch: 2, roll: 3 * sh, expr: "beg", wet: true, tears: clamp(.3 + .6 * s), talk: x.talk("L23", t), look: [-.2 - .1 * sh, -.1], t });
  return frame("NFACE", { t, cam: [1.02 + .1 * seg(s, 0, 1.5, "o"), [540, 860]] }, [h.back, b.back, b.front, h.front, b.hands]);
}

// ---------------------------------------------------------------- 26: the eye in the throat
function S26(t, x) {
  const s = t - x.t0, e = x.cues.eye - .1, no = Math.sin((s - .45) * 7.5) * F.pulse(s, .45, .3, .75), q = t - e;
  const hu = kf(q, [[0, 0], [.23, .36, "o"], [.43, .38, "l"], [.76, 1, "io"]]), th = kf(q, [[.6, 0], [.82, .45, "l"], [.96, .8, "io"], [1.06, 1, "l"]]), gl = seg(q, .42, 1.3, "io"), sm = seg(t, x.word("L24", 1) - .3, x.word("L24", 1) + .4);
  const T = tala({ pose: "float", x: 540 + 2 * no, y: 840 - 60 * seg(q, .5, .86), k: 800, t, head: { yaw: 9 * no * (1 - seg(q, -.1, .2)), pitch: 4 - 8 * seg(q, .45, .86), roll: 3 * no + 2 * wave(s, 5) * (1 - seg(q, 0, .3)), expr: blend("tears", "tender", .75 * sm), hunger: hu, throat: th, throatLook: [0, F.near(.6, 0, seg(q, 1.0, 1.1))], tears: clamp(.35 + .22 * s), talk: x.talk("L24", t), look: [0, .1], blink: q < -.2 ? blinkAt(t, 2) : 0, hair: { len: 1.1 } }, arms: { L: { to: [-60, 2900], pose: "hang", bend: 1 }, R: { to: [1140, 2900], pose: "hang", bend: -1 } }, wings: { state: "spread", L: { wrist: [-60, 420] }, R: { wrist: [1140, 420] } } });
  return frame("THROAT", { t, cam: [1 + .03 * seg(s, 0, 3) + .25 * gl, [540, 1040]] }, [her(T), T.hands]);
}

// ---------------------------------------------------------------- 27: the kiss, black before the moon; the wings open round the two like a heart
YD.SET.KISS = { ...YD.SET.KISS, moon: [545, 800, 500], clouds: 0, palms: [], far: [], trees: [1330, 1820] };   // for this one picture the moon goes down right behind the two, nothing stands before it
// one arm of the wings from behind: inner edge = shoulder, elbow, wrist (half a heart), the skin goes out of the picture; op 0..1 = open
function heartWing(d, op, t, C) {
  const X = (v) => 545 + d * v, cr = 5 * Math.sin(t * 1.3 + d), P = (a, b) => F.near(a, b, op).map((v, i) => (i ? v + cr : v)), I = [[0, 1590], P([150, 1400], [240, 1392]), P([286, 1180], [420, 1150]), P([340, 930], [505, 880]), P([336, 690], [500, 600]), P([286, 520], [420, 400])].map(([a, b]) => [X(a), b]);
  const w = I[5], hook = [[w[0], w[1]], [w[0] - d * 34, w[1] - 62], [w[0] - d * 104, w[1] - 52], [w[0] - d * 128, w[1] + 34], [w[0] - d * 92, w[1] - 6], [w[0] - d * 40, w[1] + 8]], tips = [P([420, 250], [560, 130]), P([520, 330], [700, 250])].map(([a, b]) => [X(a), b]);
  const out = MN.smoothPath([...I, [w[0] + d * 10, w[1] - 46], [tips[0][0] - d * 40, tips[0][1] + 90], tips[0], [tips[0][0] + d * 60, tips[0][1] + 110], [X(760), tips[1][1]], [X(900), 700], [X(900), 1980], [X(0), 1980]], true), bone = MN.smoothPath(I, false);
  const fan = [[610, 560], [640, 900], [600, 1230], [430, 1560]].map(([a, b], i) => { const p = I[4 - Math.min(i, 3)]; return `M${p[0]} ${p[1]}Q${(p[0] + X(a)) / 2} ${(p[1] + b) / 2 - 40} ${X(a)} ${b}`; }).join("");
  return `<path d="${out}" fill="${mix(M.wingD, C, .62)}" stroke="${mix(E.ink, C, .5)}" stroke-width="8" stroke-linejoin="round"/><path d="${fan}" fill="none" stroke="${mix(M.wing, C, .35)}" stroke-width="13" stroke-linecap="round"/><path d="${bone}" fill="none" stroke="${mix(M.wingD, C, .82)}" stroke-width="30" stroke-linecap="round"/><path d="${bone}" fill="none" stroke="${mix(M.moonDisc, C, .42)}" stroke-width="4" transform="translate(${-d * 15} -3)"/><path d="${MN.smoothPath(hook, true)}" fill="${mix(E.claw, C, .5)}"/>`;
}
function S27(t, x) {
  const s = t - x.t0, u = seg(s, .4, .95), br = wave(s, 3.2), C = mix("#1b1238", M.skyA, .12), gap = 1 - u, op = seg(s, -.5, 2.1), K = 410, pale = mix(M.moonDisc, "#ffffff", .55);
  const hm = [377 - 55 * gap, 850 + 5 * br], ht = [707 + 55 * gap, 826 + 5 * br], egg = seg(s, 1.05, 2.15, "l");
  const [her1, him1, hh] = dark(() => {
    const b = mateoBody("side", { head: hm, k: K, t, lean: 3 * u, near: { pose: "flat", grip: [790, 1420], mix: .6 + .4 * u }, far: { hide: true } }), h = mateoHead({ ...b.at.headAt, yaw: 88, pitch: -5 * u, roll: 5 * u, expr: "kiss", t });
    const T = tala({ pose: "side", x: ht[0], y: ht[1], k: K, t, lean: -3 * u, head: { yaw: -88, pitch: 4 * u, roll: -6 * u, expr: "closed", hair: { wind: .8 + .2 * Math.sin(s * 2), len: .8, front: 0, mass: .42, strings: 0 } }, arms: { near: { to: [300, 1300], pose: "flat" }, far: { none: true } }, wings: false });
    // the lump: up her throat, over, down his: a swelling of the neck's own edge
    const e = egg < .5 ? kf(egg, [[0, [822, 1108]], [.36, [706, 1082], "l"], [.5, [640, 1048], "l"]]) : kf(egg, [[.5, [462, 1040]], [.58, [464, 1068], "l"], [.8, [496, 1160], "l"], [1, [530, 1290], "l"]]), z = egg > 0 && egg < 1 ? Math.min(1, egg * 7, (1 - egg) * 6, Math.abs(egg - .5) * 11) : 0, side = egg < .5 ? -1 : 1, bump = z > 0 && side > 0 ? G(`translate(${e[0]} ${e[1]}) rotate(${side < 0 ? 82 : -20})`, blob(0, 0, 54 * z, 76 * z, M.skin, 1)) : "";
    return [her(T) + (side < 0 ? bump : ""), h.back + b.back + b.front + (side > 0 ? bump : "") + h.front, T.hands + b.hands];
  }, C, .9);
  return frame("KISS", { t, cam: [1 + .07 * x.u, [540, 900]] }, [heartWing(-1, op, t, C), heartWing(1, op, t, C), rimmed(her1, -1, C, pale), rimmed(him1, 1, C, pale), hh]);
}

// his two trouser legs as a shadow: soft cloth, rolled cuffs, bare shins, feet turned out on the wall's lowest bamboo. X, Y = the waist, k px per hh
const legs28 = (X, Y, k) => [-1, 1].map((d) => `<path d="${MN.smoothPath([[0, -.06], [.47, -.06], [.5, .4], [.47, 1.0], [.45, 1.38], [.5, 1.42], [.49, 1.58], [.38, 1.62], [.36, 1.86], [.45, 1.96], [.66, 2.05], [.68, 2.13], [.4, 2.15], [.14, 2.13], [.14, 1.96], [.18, 1.8], [.18, 1.62], [.08, 1.58], [.07, 1.42], [.11, 1.36], [.09, .9], [.04, .36], [0, .3]].map(([a, b]) => [X + d * a * k, Y + b * k]), true)}" fill="#201030"/>`).join("");
// the same shadow on the ground: from his heels back under the house, to the foot of the wall
const fallen28 = ([x, y]) => `<path d="M${x - 92} ${y + 2}C${x - 20} ${y - 60} ${x + 80} ${y - 150} ${x + 182} ${y - 208}L${x + 262} ${y - 208}C${x + 170} ${y - 130} ${x + 60} ${y - 40} ${x - 8} ${y + 10}ZM${x + 22} ${y + 8}C${x + 110} ${y - 50} ${x + 210} ${y - 140} ${x + 300} ${y - 208}L${x + 384} ${y - 208}C${x + 300} ${y - 126} ${x + 190} ${y - 40} ${x + 112} ${y + 10}Z" fill="${M.groundDD}" opacity=".8"/>`;
// ---------------------------------------------------------------- 28: the split, told by the shadow
function S28(t, x) {
  const s = t - x.t0, go = seg(s, .4, .8, "io"), op = seg(s, 1.0, 1.9), tr = s > .4 && s < 1.2 ? 3 * Math.sin(t * 60) : 0, X = 690, Y = 905, k = 203, R = MP.VIEWS.WALL.legs.ring, kr = 262;
  const man = (hx, wy, kk, yaw) => { const b = mateoBody("standBack", { head: [hx, wy - 2.98 * kk], k: kk, t, near: { pose: "rest", wrist: [hx - .62 * kk, wy - .1 * kk] }, far: { pose: "rest", wrist: [hx + .5 * kk, wy - .16 * kk] } }), h = mateoHead({ ...b.at.headAt, yaw, t }); return h.back + b.back + b.front + h.front + b.hands; };
  const cut = (y, svg) => { const id = MN.uid("c"); return `<clipPath id="${id}"><rect x="-900" y="-1900" width="3000" height="${(1900 + y).toFixed(1)}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
  const Ys = Y - 120 * go - 50 * op + tr, w = (sd) => wing({ root: [X + sd * 20, Ys - 1.75 * k], wrist: [X + sd * F.near(50, 400, op), Ys - F.near(1.2, 3.1, op) * k], side: sd, k, t, spread: op, fold: 1 - op, len: F.near(.36, 1, op), light: 0, attach: [X + sd * 20, Ys - .6 * k] }).svg;
  const bud = petals({ x: X, y: Ys - 10, w: k * .92, edge: "bud", t, grow: go }), shade = dark(() => (op > 0 ? w(-1) + w(1) : "") + cut(Ys + .3 * k * (1 - go), man(X, Ys, k, 118)) + (go > 0 ? bud.back + bud.front : ""), "#201030", 1);
  // in front: trousers and shirt back; his real half goes up and out of the picture
  const y1 = -120 * go - 1700 * seg(s, .75, 1.55, "i") + tr, bd = petals({ x: R[0], y: R[1] - 12, w: kr * .92, edge: "bud", t, grow: go }), half = G(`translate(0 ${y1.toFixed(1)})`, cut(R[1] + F.near(.3 * kr, -2, go), man(R[0], R[1], kr, 150)), go > 0 ? bd.back + bd.front : "");
  const L = legs({ kind: "mateo", ring: R, foot: MP.VIEWS.WALL.legs.foot, k: 262, wear: true, t, petals: go > 0 ? { grow: go, open: .35 * F.pulse(s, .4, .3, .8) } : false }), y = YD.yard("WALL", { t, sack: false });
  return G(MP.cam(1 + .035 * x.u, [600, 1000]), y.back, fallen28(MP.VIEWS.WALL.legs.foot), YD.wallShadow(cut(1345, legs28(X, Y, k) + shade)), L.svg, s < 1.6 ? half : "", y.front);
}

// ---------------------------------------------------------------- 29, 30: two of them, one pair of legs (key-I7)
// st: a, b = how far she / he is pushed down (px), pa, pb = her / his near hand presses on the other's shoulder (0..1), hd = { a, b } head overrides, foot = the rub 0..1
const LOVE30 = { name: "love", open: .62, low: .16, ms: 1.7, bi: .078, bo: -.034, arc: .8 };
function pairW(t, st) {
  const v = MP.VIEWS.WIDE, { tala: A, mateo: B } = v.heads, ba = beatAt(t), bb = beatAt(t + .37), ay = A.y + 26 + (st.a ?? 0) - 9 * ba, by = B.y + 26 + (st.b ?? 0) - 9 * bb, J = [v.hands[0], v.hands[1] + 26 + ((st.a ?? 0) + (st.b ?? 0)) / 2 - 4.5 * (ba + bb)], pa = st.pa ?? 0, pb = st.pb ?? 0, ru = st.foot ?? 0;
  const L = legs({ kind: "mateo", ring: v.legs.ring, foot: v.legs.foot, k: v.legs.k, wear: true, t, petals: { open: .12 + .1 * wave(t, 2.3), search: .5 }, ...(ru ? { near: { x: 470 + 38 * Math.sin(ru * Math.PI) + 14 * Math.sin(ru * 9.4) * Math.sin(ru * Math.PI), y: 1735, lift: 40 * Math.sin(ru * Math.PI), heel: 10 * Math.sin(ru * Math.PI) } } : {}) });
  const shB = [B.x + 62, by + 1.02 * B.k], shA = [A.x - 104, ay + .74 * A.k];
  const T = tala({ pose: "pair", x: A.x, y: ay, k: A.k, t, lean: 5 * pa, head: { yaw: 52, roll: 8, pitch: 6, expr: LOVE30, look: [.8, .1], blink: blinkAt(t, 3), ...(st.ha ?? {}) }, arms: { near: { to: ((q) => [q[0], q[1] + 120 * Math.sin(Math.PI * pa)])(F.near(J, shB, pa)), pose: "held", toPose: "flat", u: pa }, far: { to: [J[0] + 8, J[1] - 26], pose: "held" } }, wings: { state: "spread", flap: .55, near: { wrist: [250, 116] }, far: { wrist: [345, 96] } } });
  const m = mateoHalf({ x: B.x, y: by, k: B.k, flip: true, t, lean: 5 * pb, head: { expr: "love", look: [-.8, -.1], blink: blinkAt(t, 7), ...(st.hb ?? {}) }, near: { pose: "clasp", to2: "push", u: pb, grip: F.near([J[0] + 6, J[1] + 6], shA, pb) }, far: { pose: "clasp", grip: [J[0] + 10, J[1] - 20] }, wings: { flap: .55, t: t + .37 }, wingNear: { wrist: [880, 121] }, wingFar: { wrist: [790, 101], rot: 0 } });
  return { L, layers: [L.svg, m.back, her(T), m.front, T.hands, m.hands] };
}
const WSH = [{ x: 510, y: 1740, w: 260, len: 260, kind: "legs" }];
function S29(t, x) {
  const one = x.word("L25", 3), dn = seg(t, one - .25, one + .45), rub = clamp((t - one - .1) / 1.1), P = pairW(t, { foot: rub > 0 && rub < 1 ? rub : 0 });
  return frame("WIDE", { t, cam: [1.03 + .02 * x.u + .04 * dn, [520, 1250], [0, F.near(26, 0, dn)]], shadows: WSH }, P.layers);
}
function S30(t, x) {
  const s = t - x.t0, D = 92, b = kf(s, [[.12, 0], [.5, D, "back"], [.78, D], [1.05, -14], [1.2, 0], [1.45, D * .8, "back"], [1.52, D * .8], [1.75, 0]]), a = kf(s, [[.62, 0], [1.0, D, "back"], [1.15, D], [1.4, -10], [1.5, 0], [1.75, D * .7, "back"], [1.95, D * .5], [2.3, 0]]);
  const pa = Math.max(F.pulse(s, 0, .3, .3) * 1, 0) + 0, on = (p, q, e) => seg(s, p, p + .18) * (1 - seg(s, q, q + e)), PA = Math.max((s < .6 ? seg(s, .06, .34) : on(0, .6, .18)), on(1.08, 1.45, .14)), PB = Math.max(on(.55, 1.04, .16), on(1.42, 1.78, .2));
  const shk = (p, w) => Math.sin((s - p) * 21) * F.pulse(s, p, .1, w), hear = seg(s, 1.98, 2.06), trn = seg(s, 2.08, 2.38), trn2 = seg(s, 2.14, 2.44);
  const P = pairW(t, { a, b, pa: PA, pb: PB,
    ha: { yaw: F.near(44 + 11 * shk(1.02, .4), 24, trn), pitch: F.near(8 + 5 * PA, -2, trn), roll: 8 - 8 * trn, expr: blend(LOVE30, "hurt", hear), look: [F.near(.8, 1, hear), F.near(.1 + .4 * PA, -.2, hear)] },
    hb: { yaw: F.near(-60 + 12 * shk(.5, .42), 30, trn2), expr: blend({ name: "love", bi: .034, bo: -.012, open: .8 }, "afraid", hear), look: [F.near(-.8, 1, hear), F.near(-.1 + .4 * PB, -.2, hear)] } });
  return frame("WIDE", { t, cam: [1.19 + .02 * x.u, [530, 1060], [0, 18]], shadows: WSH, yard: { crow: seg(s, 2.2, 2.6) } }, P.layers);
}

// ---------------------------------------------------------------- 31: she runs at us, the third crow, the sun
function S31(t, x) {
  const s = t - x.t0, c = x.cues, fl = t - c.sun - .12, run = Math.min(s, fl < 0 ? s : 9), g = seg(s, 0, 1.15, "l"), k = 168 + 62 * g, X = 520 + 20 * g, fy = 1500 + 260 * g, su = seg(t, c.sun + .1, c.sun + .95, "o"), cr = seg(t, c.crow3 - .12, c.crow3 + .03) * (1 - seg(t, c.crow3 + .75, c.crow3 + 1));
  const wob = fl > .5 ? Math.sin(fl * 5) : 0, n = nanayBody("run", { x: X, y: fy, k, t, light: 1, ...(fl < 0 ? { run } : { fall: fl }), ...(fl > .12 ? { near: { pose: "stop", grip: [X - 26, fy - F.near(5.6, 4.5, seg(fl, .1, .6)) * k], mix: seg(fl, .12, .4), top: true } } : {}) }), h = nanayHead({ ...n.at.headAt, yaw: (n.at.headAt.yaw ?? 0) + 12 * wob, roll: 4 * wob, expr: fl < 0 ? "beg" : blend("beg", "blind", seg(fl, 0, .2)), talk: fl < 0 ? .75 + .25 * Math.sin(s * 16) : .5 * (1 - seg(fl, .3, .9)), wet: true, tears: .7, t, light: 1 });
  return frame("LADDER", { t, yard: { sun: su, crow: cr }, cam: [1.02 + .03 * x.u, [540, 1200]], shadows: [{ x: X, y: fy, w: 240, len: 160 + 380 * su, kind: fl > .35 ? "kneel" : "person" }] }, [person(n, h)]);
}

// ---------------------------------------------------------------- 32: blind in the sun, one burning wing
function S32(t, x) {
  const s = t - x.t0, u = clamp((s - .15) / 2.05), W = fallingWing(u, { x: 250, y0: 40, y1: 1400, k: 235, side: -1, t }), hd = seg(s, 1.55, 1.95), bl = Math.max(F.pulse(s, .15, .07, .12), F.pulse(s, .55, .07, .1), F.pulse(s, .82, .07, .12), F.pulse(s, 1.35, .07, .1));
  const b = nanayBody("bust", { view: "front", head: [690, 850], k: 560, t, light: 1, lean: -2 * hd }), h = nanayHead({ ...b.at.headAt, yaw: -4 - 36 * hd, pitch: 3 - 3 * hd, roll: 2 * wave(s, 2.6), expr: "blind", wet: true, tears: clamp(.2 + .4 * s), look: [.1 - .7 * seg(s, 1.45, 1.6), 0], blink: bl, t, light: 1 });
  const fk = Array.from({ length: 9 }, (_, i) => { const q = (t * .23 + i * .31) % 1, xx = 90 + (i * 157) % 420 + 26 * Math.sin(t * 2 + i), yy = 200 + 1350 * q; return blob(xx, yy, 5 + i % 4, 4 + i % 3, i % 3 ? M.ashD : E.ember, .8 * (1 - q * .5)); }).join("");
  return frame("NFACE", { t, yard: { sun: 1 }, cam: [1.02 + .05 * x.u, [600, 860]] }, [W.svg, fk, person(b, h)]);
}

// ---------------------------------------------------------------- 33: two bare feet stop beside her
function S33(t, x) {
  const s = t - x.t0, c = x.cues, joy = seg(t, c.joy - .05, c.joy + .25), see = seg(s, .25, .4), up = seg(t, c.joy + .08, c.joy + .58) * (1 - seg(t, x.t1 - .5, x.t1 - .02)), lg = Math.abs(Math.sin((t - c.joy) * 11)) * joy;
  const b = nanayBody("allFours", { head: [330, 742 - 8 * lg], k: 415, t, light: 1, foot: false, lean: -3 * joy, near: up > 0 ? { pose: "ground", to2: "flat", u: clamp(up * 1.3), grip: [402, 940 - 6 * lg], ang: F.near(4, -38, up), bend: 1, mix: up, side: 1, top: true } : {} });
  const h = nanayHead({ ...b.at.headAt, yaw: 20 + 22 * seg(s, .32, .62), pitch: 8 + 8 * seg(s, .3, .6) - 18 * joy, roll: 6, expr: blend("blind", blend("hope", "joy", joy), seg(s, .3, .7)), look: [.6 * see, .75 * see], talk: Math.max(x.talk("L26", t), .55 * joy * (.6 + .4 * lg)), wet: true, tears: clamp(.3 + .3 * s), blink: F.pulse(s, .08, .06, .14), t, light: 1 });
  const step = (a, z, x0, x1) => { const q = clamp((s - a) / (z - a)), e = q * q * (3 - 2 * q); return { x: F.near(x0, x1, e), lift: 90 * Math.sin(Math.PI * q) ** .9 * (1 - .2 * q), heel: 16 * Math.sin(Math.PI * Math.min(1, q * 1.4)), swing: q > .95 ? 16 * Math.sin((s - z) * 24) * Math.exp(-4 * Math.max(0, s - z)) : 12 * q }; };
  const f = (o) => foot({ who: "yellow", face: -1, hem: 4, t, light: 1, ...o }).svg;
  return frame("LOWFEET", { t, cam: [1.01 + .035 * x.u, [600, 1300]], shadows: [{ x: 330, y: 1750, w: 700, len: 420, kind: "kneel" }] }, [h.back, b.back, f({ y: 1640, len: 350, foot: "R", wear: false, ...step(.42, .98, 1500, 1010) }), b.front, h.front, f({ y: 1740, len: 375, foot: "L", ...step(-.12, .42, 1400, 830) }), b.hands]);
}

// ---------------------------------------------------------------- 34: the foot on her foot (key-I8), her eyes go up
function S34(t, x) {
  const c = x.cues, ld = c.landed34, s = t - x.t0, sm = seg(t, x.t0 + .3, ld + .25), up = seg(t, ld + .5, c.black - .06, "io"), gone = .7 * seg(t, ld + .5, ld + 1.3) + .3 * seg(t, c.black - .42, c.black - .15), still = seg(t, ld, ld + .5), lg = Math.abs(Math.sin(s * 11)) * (1 - sm), u = F.climbU(t, x.t0 - .56, ld, ld + 1.1);
  const b = nanayBody("allFours", { head: [350, 650 - 6 * lg], k: 410, light: 1, t, foot: false, breath: 1 - still }), h = nanayHead({ ...b.at.headAt, pitch: F.near(4, -14, seg(up, .25, 1)), yaw: 34, roll: 8, expr: blend(blend("joy", "smileStays", sm), { name: "smileStays", ms: -.85, mo: .034, mw: .84, bi: .088, bo: -.036, open: 1.16, low: .06, iris: .84, bl: .25, wr: .9, wet: 1 }, gone), up, look: [.5 * (1 - up), .8 * (1 - seg(up, 0, .35))], talk: .35 * lg, wet: true, tears: .85, light: 1, t, blink: F.pulse(t, ld + .16, .06, .16) });
  const f2 = foot({ who: "yellow", x: 1120, y: 1590, len: 360, face: -1, foot: "R", wear: false, hem: 3.6, t, light: 1 });
  return F.footmove({ t, u, still: "nanay", mover: "yellow", light: 1, view: "FOOTMOVE", yard: { sack: false }, climb: { stillShin: F.feetIn([620, 1330]), stillHem: false, moverHem: 5 }, cam: [1 + .03 * seg(t, x.t0, ld + .4), [560, 1250]], shadows: [{ x: 330, y: 1660, w: 700, len: 420, kind: "kneel" }],
    back: [h.back, b.back, f2.svg], mid: [b.front, h.front, b.hands] });
}

const SHOTS = { 18: S18, 19: S19, 20: S20, 21: S21, 22: S22, 23: S23, 24: S24, 25: S25, 26: S26, 27: S27, 28: S28, 29: S29, 30: S30, 31: S31, 32: S32, 33: S33, 34: S34 };
export function draw(shot, t, x) { const f = SHOTS[shot]; if (!f) return `<rect width="1080" height="1920" fill="${M.wall}"/>`; return f(t, x); }

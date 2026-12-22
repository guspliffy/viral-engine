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
import { beatAt } from "./folklore/cast/mnn-wings.mjs";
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

// one stage for the few pictures whose yard stands nearer or farther than its view: set = [z, dx, dy] on the yard alone, cam on all
const stage = (view, { t, set = [1, 0, 0], cam, shadows = [], yard = {} }, layers) => { const y = YD.yard(view, { t, sack: false, ...yard }), tr = `translate(${set[1]} ${set[2]}) scale(${set[0]})`; return G(cam ? MP.cam(...cam) : "", G(tr, y.back), shadows.map((q) => YD.castShadow(view, q)), layers, G(tr, y.front)); };

// ---------------------------------------------------------------- 18: the hug big, the mother small
function S18(t, x) {
  const s = t - x.t0, c = x.cues, sw = wave(s, 4, -.1), t1 = c.saltrun, u = x.u, k = 134;
  const ring = [772, 1092], ft = [772, 1392], lift = seg(s, 1.35, 2.35), tip = seg(t, t1 - .25, t1 + .15), str = kf(s, [[0, 0], [.2, 0], [.55, 1], [.8, .15], [1.15, 1], [1.5, .3]]);
  const L = legs({ kind: "tala", ring, foot: ft, k: 122, t, light: 1, petals: { salt: seg(t, t1, t1 + .9), open: .25 * seg(t, t1 - .1, t1 + .2), clench: .7 * seg(t, t1 + .25, t1 + .6) } });
  const sk0 = F.near([1010, 1452], [866, 1056], lift), sk1 = [sk0[0] - 22 * tip, sk0[1] - 14 * tip], T = [ring[0] + 22, ring[1] - 84];
  const n = nanayBody("kneelSmall", { head: [984, 962], k, flip: true, t, lean: -2 * lift, split: true, light: 1, near: { pose: "stroke", grip: [812 - 12 * str, 1300 + 62 * str] }, far: { pose: "pour", grip: [sk1[0] + 30, sk1[1] + 26], bend: -1 } });
  const h = nanayHead({ ...n.at.headAt, expr: "tenderCry", wet: true, tears: .5 + .5 * seg(s, 1, 3), talk: x.talk("L16", t), look: [-.6, 1 - 1.1 * lift], pitch: 14 - 6 * lift, t, light: -1, blink: blinkAt(t, 6), rim: { side: 1, col: E.rim, a: .9 } });
  const sack = G(`translate(${sk1[0]} ${sk1[1]}) rotate(${-10 * lift - 88 * tip}) translate(0 46)`, PR.saltSack({ x: 0, y: 0, w: 104, level: 1 - .6 * seg(t, t1, t1 + 1.1) }).svg);
  const pr = tip > .55 ? PR.pour({ from: [T[0] + 6, T[1] + 30], ground: ring[1] - 10, u: seg(t, t1 - .05, t1 + 1.6, "l") * .8, t, w: 28, vx: -18 }) : "";
  const pool = blob(840, 1440, 300, 84, M.groundL, .85) + blob(850, 1434, 210, 52, mix(M.groundL, "#fff0c0", .5), .8), lamp = PR.oilLamp({ x: 676, y: 1424, h: 150, t });
  // the pair: he from behind, both arms round her; her wings stand up behind the two and come round at both sides
  const v = 1.5 * sw, b = mateoBody("standBack", { head: [190, 740], k: 306, t, lean: .8 * sw, near: { pose: "flat", grip: [548, 1172], top: true }, far: { hide: true } });
  const mh = mateoHead({ ...b.at.headAt, yaw: 80, pitch: 9, roll: 7 + sw, expr: "shut", wet: true, t, light: 1 });
  const TT = tala({ pose: "hug", x: 404, y: 900, k: 298, t, head: { yaw: -58, roll: -20 + 1.2 * sw, pitch: 8, expr: "closed", hair: { front: 0 } }, arms: { near: { to: [150, 1000], pose: "flat" }, far: { to: [140, 1170], pose: "flat" } }, wings: false });
  const w = (o) => wing({ k: 298, t, state: "spread", ...o }), wL = w({ root: [430, 960], wrist: [64 - 4 * sw, 480], side: -1, far: true, len: .95, attach: [420, 1300] }), wR = w({ root: [530, 960], wrist: [560 + 4 * sw, 570], side: 1, len: .72, attach: [560, 1260], spread: .1, hang: .3, fold: .6 });
  const other = grip("flat", [640, 1010], { k: 306, ang: 200, side: -1, who: "mateo", fdir: 200 });
  const pair = G(`translate(-34 118) scale(.88) ${rotAbout(.7 * sw, 250, 2000)}`, wL.svg, wR.svg, b.back, b.front, mh.back, mh.front, TT.back, TT.front, other.svg, TT.hands, b.hands);
  return stage("HUG", { t, set: [1.32, -6, -462], cam: [1.02 + .065 * seg(u, 0, 1), [960, 1220], [0, 84]], shadows: [{ x: 900, y: 1450, w: 260, len: 160, kind: "kneel" }] },
    [pool, lamp.svg, L.back, pr, L.svg, h.back, n.back, n.front, h.front, sack, n.handsUnder, n.hands, pair]);
}

// ---------------------------------------------------------------- 19: she wipes his tears and floats backwards to her legs
function S19(t, x) {
  const s = t - x.t0, fl = seg(s, .72, 2.4), lit = seg(s, 1.2, 1.75), be = beatAt(t), k = 420 - 160 * fl, hx = 730 - 80 * fl, hy = 650 - 165 * fl - 12 * fl * be;
  const wipe = kf(s, [[0, 0], [.2, 0], [.6, 1, "io"], [.8, 1]]), leave = seg(s, .68, 1.7), to = [F.near(392 - 14 * wipe, 390, leave), F.near(1200 + 84 * wipe, 1040, leave)];
  const L = dark(() => legs({ kind: "tala", ring: [690, 1330], foot: [690, 1810], k: 205, t, petals: { salt: 1, open: .12 } }).svg, M.skyA, .8 * (1 - lit));
  const T = tala({ pose: "float", x: hx, y: hy, k, t, head: { yaw: -14 + 4 * fl, pitch: 10 - 4 * fl, roll: -5 + 5 * fl, expr: blend("tender", "happy", seg(s, .5, 1)), look: [-.75, .75], tears: .5, talk: x.talk("L17", t), blink: blinkAt(t, 9) }, arms: { L: { to, pose: "fingertip", toPose: "wipe", u: leave, bend: 1, ang: F.near(158, 120, leave), side: 1 } }, wings: { state: "beat", flap: .25 + .5 * fl } });
  const b = mateoBody("standBack", { head: [180, 1200], k: 470, t, lean: 3 * seg(s, .8, 1.8) }), h = mateoHead({ ...b.at.headAt, yaw: 100, pitch: -8, roll: -4 - 2 * leave, expr: "stunned", wet: true, tears: .4, t, blink: blinkAt(t, 3) });
  return frame("FLOAT", { t, cam: [1 + .04 * x.u, [600, 1000]], shadows: [{ x: 690, y: 1815, w: 200, len: 200, kind: "legs" }] }, [L, her(T), h.back, b.back, b.front, h.front, T.hands]);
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
  const k = 262, L0 = [540, 1085], hit = c.smoke, dn = seg(t, b0, hit, "i"), on = t >= hit ? 1 : 0, pain = seg(t, hit, hit + .12, "o"), lo = clamp((t - c.loose) / (x.t1 + .06 - c.loose)) ** 2.2, pull = seg(t, c.loose - .3, c.loose, "io"), [jx, jy] = jit(t, on * 4 * (1 - lo) * (1 - .4 * seg(t, hit, c.loose)));
  const up = -46 * (1 - dn) - 26 * pull - 900 * lo, hx = 540 + jx, hy = L0[1] - 1.78 * k + up + jy, arm = (d) => [540 + d * (330 + 60 * pull) + jx, hy + F.near(330, -60, pain) - 60 * pull + 260 * lo];
  const L = legs({ kind: "tala", ring: L0, foot: [540, 1745], k, t, state: "stand", smokeRim: 0, sway: .4 * Math.sin(t * 40) * on * (1 - lo), petals: { salt: 1, clench: pain, shrivel: .6 * pain, open: .3 * (1 - dn) } });
  const T = tala({ pose: "stand", x: hx, y: hy, k, t, loose: 0, petalsTorn: on, head: { yaw: 6 * Math.sin(t * 9) * on, pitch: -4 - 14 * pain, roll: 5 * Math.sin(t * 7) * pain, expr: blend("happy", "scream", pain), hunger: pain * (.86 + .1 * Math.sin(t * 23)), look: [0, -.6 * pain], tears: .7 }, arms: { L: { to: arm(-1), pose: "open" }, R: { to: arm(1), pose: "open" } }, wings: { state: "spread", flap: .3 + .7 * Math.max(pull, lo > 0 ? 1 : 0), len: .9, L: { wrist: [540 - F.near(250, 470, pain), hy - F.near(100, 90, pain) - 60 * lo + 120 * pull * (1 - lo)] }, R: { wrist: [540 + F.near(250, 470, pain), hy - F.near(100, 90, pain) - 60 * lo + 120 * pull * (1 - lo)] } } });
  const ha = seg(t, hit - .02, hit + .22, "o"), jet = (d, h, sd) => PR.smoke({ x: 540 + d, y: L0[1] + 8, w: 120, h, a: ha * (1 - .3 * lo), t: t + sd, seed: 2 + sd, wind: d * 1.1 }), smB = on ? PR.smoke({ x: 540, y: L0[1] - 10, w: 480, h: 620, a: ha, t: t + 1, seed: 8, wind: 40 }) : "", sm = on ? jet(-150, 330, 0) + jet(150, 360, 4) : "", sm2 = lo > 0 ? PR.smoke({ x: hx, y: L0[1] + .5 * up + 40, w: 300, h: 200 + 400 * lo, a: seg(lo, 0, .1), t: t + 3, seed: 5, wind: -26 }) : "";
  return frame("FLOAT", { t, cam: [1 + .05 * seg(t, hit, c.loose), [540, 900], [jx * 1.2, jy * 1.2]], shadows: [{ x: 540, y: 1750, w: 250, len: 260, kind: "person" }] }, [L.back, smB, sm2, her(T), L.front, sm, T.hands]);
}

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
  const T = tala({ pose: "loom", x: 540 + 5 * wave(s, 3.4), y: 800 + 14 * hd, k: 640, t, head: { yaw: 13 - 9 * hd, pitch: 3 + 13 * hd, roll: -5 + 3 * hd + wave(s, 4), expr: "hurt", look: [.05 - .1 * dn, .1 + .9 * dn], tears: clamp(.25 + s * .28), talk: x.talk("L20", t), blink: Math.max(blinkAt(t, 12), 0), hair: { len: 1.1 } }, arms: { L: { none: true }, R: { none: true } }, wings: { state: "spread", L: { wrist: [-20, 330] }, R: { wrist: [1100, 330] } } });
  return frame("TFACE", { t, cam: [1 + .05 * x.u, [540, 820]] }, [her(T), T.hands]);
}

// ---------------------------------------------------------------- 23: the open hand over the ash
function S23(t, x) {
  const s = t - x.t0, c = x.cues, inn = seg(s, .15, .8), op = seg(s, .55, 1.1), cl = F.pulse(t, c.wait + .02, .16, .22), st = seg(s, 1.95, 2.35, "io"), st2 = seg(s, 2.2, 2.6, "io");
  const heap = PR.ashHeap({ x: 545, y: 1700, w: 470, h: 1, t }), H = [545 + 3 * wave(s, 2.6), F.near(1250, 1420, inn) + 8 * wave(s, 3.1)];
  const T = tala({ pose: "low", x: 540, y: 800 - 16 * inn, k: 300, t, head: { yaw: -7 * seg(s, .2, .6), pitch: -4, roll: 3 * wave(s, 5), expr: "calm", look: [-.45, .3], talk: x.talk("L21", t), blink: blinkAt(t, 8) }, arms: { L: { to: H, pose: "hang", toPose: "palmUp", u: op - .28 * cl } } });
  const f = (o) => foot({ t, light: 1, hem: 5, ...o }).svg, back = (u) => ({ x: 130 * u, lift: 46 * Math.sin(Math.PI * u) });
  return frame("HAND", { t, cam: [1 + .05 * x.u, [540, 1300]], shadows: [{ x: 540, y: 1690, w: 420, len: 150, kind: "kneel", a: .7 }] },
    [her(T), f({ who: "mateo", x: 50, y: 1590, len: 330, face: 1, foot: "R" }), f({ who: "nanay", x: 1035 + back(st2).x, y: 1590, lift: back(st2).lift, len: 330, foot: "R" }), heap.svg, PR.anklet({ x: 660, y: 1610, w: 96, lie: true, t, flat: .4, ang: 12 }).svg, T.hands, f({ who: "mateo", x: 140, y: 1720, len: 360, face: 1 }), f({ who: "nanay", x: 945 + back(st).x, y: 1720, lift: back(st).lift, len: 360 })]);
}

// ---------------------------------------------------------------- 24: "Take mine." + the anklet round his ankle
function S24(t, x) {
  const s = t - x.t0, cut = x.cues.anklet - .2;
  if (t < cut) {
    const up = seg(s, 0, .5), lk = seg(s, .3, .42), hd = seg(s, .36, .62), g = [F.near(560, 640, up), F.near(1580, 1240, up) + 4 * wave(s, 1.3)];
    const b = mateoBody("kneelAsh", { head: [500, 830 - 10 * hd], k: 480, t, lean: 5 - 6 * hd, split: true, light: 1, near: { pose: "pinch", grip: g, ang: -30 }, far: { pose: "rest", wrist: [900, 1650] } });
    const h = mateoHead({ ...b.at.headAt, yaw: 22 + 4 * hd, pitch: 16 - 28 * hd, roll: 3 - 3 * hd, expr: blend("torn", "sure", seg(s, .4, .75)), look: [.45 - .1 * lk, 1 - 1.7 * lk], wet: true, talk: x.talk("L22", t), t, light: 1, blink: seg(s, .3, .36) * (1 - seg(s, .38, .46)) });
    const a = PR.anklet({ x: g[0] + 6, y: g[1] + 62, w: 170, t, flat: .5, swing: 14 * Math.sin(s * 9) * (1 - seg(s, .3, 1.3)), ang: 6 * Math.sin(s * 7) * (1 - seg(s, .3, 1.2)) });
    const dust = PR.ashFall({ x: g[0], y0: g[1] + 80, y1: 1800, w: 150, a: 1 - seg(s, .5, 1.1), t, seed: 4 });
    return frame("MATEO", { t, cam: [1 + .05 * seg(s, 0, 1.5), [540, 860]] }, [h.back, b.back, b.front, h.front, b.handsUnder, a.back, dust, b.hands, a.front]);
  }
  const q = t - cut, u = kf(q, [[0, .3], [.2, .8, "io"], [.55, 1, "l"]]), ft = foot({ who: "mateo", x: 520, y: 1400, len: 620, face: 1, wear: false, hem: 3, t, light: 1, toes: { name: "wiggle", t: t * .6 } }), an = [ft.at.ankle[0], ft.at.ankle[1] - 74], a = PR.ankletClose({ ankle: an, w: 196, u, t }), of = 1 - seg(q, 0, .2);
  const H = grip("pinch", [an[0] - 118 - 170 * of - 60 * seg(q, .34, .7), an[1] + 20 + 60 * of], { k: 480, ang: 8, side: 1, who: "mateo", fdir: 30, stub: { len: 2, hw: () => .2 } });
  return frame("FOOTMOVE", { t, yard: { lamp: 0 }, cam: [1.02 + .04 * q, [520, 1200]] }, [PR.ashHeap({ x: 960, y: 1440, w: 420, h: .8, t }).svg, a.back, ft.svg, a.front, H.svg]);
}

// ---------------------------------------------------------------- 25: she begs, reaching past us
function S25(t, x) {
  const s = t - x.t0, r = seg(s, 0, .4, "back"), sh = Math.sin(s * 11) * seg(s, .1, .3) * (1 - .5 * seg(s, 1, 1.4)), b = nanayBody("bust", { view: "front", head: [540, 850], k: 560, t, lean: 5 * r, sh: .6, near: { hide: true }, far: { hide: true } });
  const h = nanayHead({ ...b.at.headAt, yaw: -10 + 13 * sh, pitch: 2, roll: 3 * sh, expr: "beg", wet: true, tears: clamp(.3 + .6 * s), talk: x.talk("L23", t), look: [-.2 - .1 * sh, -.1], t });
  const H = limb({ who: "nanay", from: [150, 1560], pose: "open", grip: [F.near(300, 210, r), F.near(1620, 1250, r)], k: 640, ang: -84 + 5 * sh, side: 1, bend: 1, owner: "nanay.near" });
  return frame("NFACE", { t, cam: [1.02 + .1 * seg(s, 0, 1.5, "o"), [540, 860]] }, [h.back, b.back, b.front, h.front, b.hands, H.arm, H.under, H.over]);
}

// ---------------------------------------------------------------- 26: the eye in the throat
function S26(t, x) {
  const s = t - x.t0, e = x.cues.eye - .1, no = Math.sin((s - .45) * 7.5) * F.pulse(s, .45, .3, .75), q = t - e;
  const hu = kf(q, [[0, 0], [.27, .36, "o"], [.5, .38, "l"], [.86, 1, "io"]]), th = kf(q, [[.72, 0], [.98, .45, "l"], [1.14, .8, "io"], [1.3, 1, "l"]]), gl = seg(q, .5, 1.36, "io"), sm = seg(t, x.word("L24", 1) - .3, x.word("L24", 1) + .4);
  const T = tala({ pose: "loom", x: 540 + 2 * no, y: 800 + 60 * hu * 0 - 40 * seg(q, .5, .86), k: 800, t, head: { yaw: 9 * no * (1 - seg(q, -.1, .2)), pitch: 4 - 8 * seg(q, .45, .86), roll: 3 * no + 2 * wave(s, 5) * (1 - seg(q, 0, .3)), expr: blend("tears", "tender", .75 * sm), hunger: hu, throat: th, throatLook: [0, F.near(.6, 0, seg(q, 1.1, 1.2))], tears: clamp(.35 + .22 * s), talk: x.talk("L24", t), look: [0, .1], blink: q < -.2 ? blinkAt(t, 2) : 0, hair: { len: 1.1 } }, arms: { L: { none: true }, R: { none: true } }, wings: { state: "spread", L: { wrist: [-60, 260] }, R: { wrist: [1140, 260] } } });
  return frame("THROAT", { t, cam: [1 + .03 * seg(s, 0, 3) + .25 * gl, [540, 1040]] }, [her(T), T.hands]);
}

// ---------------------------------------------------------------- 27: the kiss, black before the grey sky
function S27(t, x) {
  const s = t - x.t0, u = seg(s, .4, .95), br = wave(s, 3.2), C = mix("#120c26", M.skyA, .1), gap = 1 - u, op = seg(s, .1, 2.4);
  const hm = [360 - 46 * gap, 890 + 6 * br], ht = [720 + 46 * gap, 850 + 6 * br], egg = seg(s, 1.3, 2.05, "l");
  const fig = dark(() => {
    const b = mateoBody("side", { head: hm, k: 470, t, lean: 3 * u, near: { pose: "flat", grip: [760, 1420], mix: .6 + .4 * u }, far: { hide: true } }), h = mateoHead({ ...b.at.headAt, yaw: 86, pitch: -6 * u, roll: 6 * u, expr: "kiss", t });
    const T = tala({ pose: "side", x: ht[0], y: ht[1], k: 470, t, lean: -3 * u, head: { yaw: -86, pitch: 6 * u, roll: -9 * u, expr: "closed", hair: { wind: -.5 - .3 * Math.sin(s * 2), len: 1 } }, arms: { near: { to: [300, 1330], pose: "flat" }, far: { none: true } }, wings: false });
    const w = (o) => wing({ root: [600, 1250], k: 470, t, state: "spread", ...o }), a = w({ wrist: [40 - 60 * op, 420 - 60 * op], side: -1, len: 1, attach: [560, 1700] }), c = w({ wrist: [1040 + 60 * op, 420 - 60 * op], side: 1, len: 1, attach: [640, 1700] });
    return { w: a.svg + c.svg, p: her(T) + h.back + b.back + b.front + h.front + T.hands + b.hands };
  }, C, .9);
  return frame("KISS", { t, cam: [1 + .06 * x.u, [540, 900]] }, [blob(540, 820, 520, 560, M.skyC, .5), blob(540, 800, 360, 400, mix(M.skyC, "#ffffff", .3), .6), G("", `<g opacity=".72">${fig.w}</g>`), fig.p]);
}

// ---------------------------------------------------------------- 28: the split, told by the shadow
function S28(t, x) {
  const s = t - x.t0, go = seg(s, .4, .8, "io"), op = seg(s, 1.0, 1.9), off = seg(s, 1.0, 2.2, "i"), tr = s > .4 && s < 1.2 ? 3 * Math.sin(t * 60) : 0, WL = MP.VIEWS.WALL, X = WL.shadow.x, Y = WL.shadow.y, k = WL.shadow.k;
  const rise = 120 * go + 60 * op, body = dark(() => {
    const b = mateoBody("standBack", { head: [X, Y - rise - 2.95 * k], k, t, near: {}, far: {} }), h = mateoHead({ ...b.at.headAt, t }), w = (o) => wing({ root: [X, Y - rise - 1.7 * k], k, t, spread: op, fold: 1 - op, len: 1, ...o });
    return (op > 0 ? w({ side: -1, wrist: [F.near(X - 60, X - 460, op), Y - rise - F.near(1.9, 3.1, op) * k] }).svg + w({ side: 1, wrist: [F.near(X + 60, X + 460, op), Y - rise - F.near(1.9, 3.1, op) * k] }).svg : "") + h.back + b.back + b.front + h.front;
  }, "#201030", 1);
  const cid = MN.uid("c"), cy = Y - rise + tr, up = `<clipPath id="${cid}"><rect x="-600" y="-900" width="2400" height="${(900 + cy).toFixed(1)}"/></clipPath><g clip-path="url(#${cid})">${G(`translate(0 ${tr})`, body)}</g>`;
  // in front: trousers and shirt back; his real half goes up and out of the picture
  const R = WL.legs.ring, kf0 = WL.legs.k, y1 = -120 * go - 1500 * off + tr, b = mateoBody("standBack", { head: [R[0] - 10, R[1] - 3.0 * kf0], k: kf0, t, near: {}, far: {} }), h = mateoHead({ ...b.at.headAt, yaw: 150, t }), c2 = MN.uid("c");
  const pt = petals({ x: R[0], y: R[1] - 14, w: kf0 * .92, edge: "bud", t, grow: seg(s, .4, .9) }), half = G(`translate(0 ${y1})`, pt.back, pt.front, `<clipPath id="${c2}"><rect x="-300" y="-900" width="1600" height="${(900 + R[1] - 6).toFixed(1)}"/></clipPath><g clip-path="url(#${c2})">${h.back + b.back + b.front + h.front}</g>`);
  const L = legs({ kind: "mateo", ring: R, foot: WL.legs.foot, k: kf0, wear: true, t, petals: { grow: seg(s, .4, .9), open: .3 * F.pulse(s, .4, .3, .8) } });
  const y = YD.yard("WALL", { t, sack: false });
  return G(MP.cam(1 + .035 * x.u, [600, 1000]), y.back, YD.wallShadow(legShadowWall({ x: X, y: Y, k, t }) + up, {}), YD.castShadow("WALL", { x: R[0], y: 1785, w: 230, len: 160, kind: "legs" }), L.svg, half, y.front);
}

const SHOTS = { 18: S18, 19: S19, 20: S20, 21: S21, 22: S22, 23: S23, 24: S24, 25: S25, 26: S26, 27: S27, 28: S28 };
export function draw(shot, t, x) { const f = SHOTS[shot]; if (!f) return `<rect width="1080" height="1920" fill="${M.wall}"/>`; return f(t, x); }

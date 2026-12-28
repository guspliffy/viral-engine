// The Green Ribbon: JACK'S HEAD (built on br-heads.mjs face engine + tress.mjs hair locks).
// Exports: blinkAt, JACK_MOODS, moodPal, JACK_PAL, JACK_EXPR, expression, castOf, skinOf, head
import * as GR from "./legend-gr-look.mjs";
import * as BH from "./folklore/cast/br-heads.mjs";
import { lock as tressLock } from "./legend-gr-nell/tress.mjs";

const { INK, lerp, clamp, hash, mix } = GR;
const { curve, fillP, oval, brush, sm, KIT, B0, BR_EXPR } = BH;
const { thin, clip, meanZ, MAN, wrap, L2 } = KIT;
const D2R = Math.PI / 180, CREV = "#1a1016";
const R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
const R4 = (v) => Math.round(v * 10000) / 10000;
const lineP = (P) => curve(P, [], false);
const strokeP = (d, c, w, op = 1) => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linecap="round"${op < 1 ? ` opacity="${R1(op)}"` : ""}/>` : "");

export const blinkAt = BH.blinkAt;

export const JACK_MOODS = {
  morning: {
    skin: { f: "#eba579", s: "#bf7852", l: "#f6c69e" }, iris: "#432d21", brow: "#231512", rim: null,
    hair: { f: "#522d29", d: "#2c1917", l: "#7a4938" }, shirt: { f: "#ead8be", d: "#bfa688", l: "#f6ead8", rim: null },
    trouser: { f: "#5c3b2c", d: "#392219", l: "#7d533f" }, belt: { f: "#2d1a14", d: "#1a0f0c", l: "#4a2e23", buckle: "#c99c46" },
    sock: { f: "#3c2f2d", d: "#221a1a" }, shoe: { f: "#3c2219", d: "#22120e", l: "#5e392b", sole: "#180f0d" },
    suit: { f: "#221e24", d: "#121016", l: "#3b3540", wet: null }, ring: { f: "#d8a848", l: "#fae094", s: "#886020" },
    tie: { f: "#264632", d: "#162c1e", l: "#3b654a" },
  },
  tv: {
    skin: { f: "#c78e7b", s: "#926054", l: "#d9a998" }, iris: "#3b261d", brow: "#211414", rim: "#8eb0d6",
    hair: { f: "#522d29", d: "#2b191a", l: "#76463b" }, shirt: { f: "#b49f9c", d: "#6c5b6a", l: "#cec0c2", rim: "#8eb0d8" },
    trouser: { f: "#492c24", d: "#241413", l: "#684234" }, belt: { f: "#291713", d: "#150c0b", l: "#422820", buckle: "#c29242" },
    sock: { f: "#3c3236", d: "#221b20" }, shoe: { f: "#39221c", d: "#1f110f", l: "#5a362c", sole: "#150e0e" },
    suit: { f: "#211e26", d: "#100e16", l: "#3a3544", wet: null }, ring: { f: "#d8a446", l: "#fae094", s: "#885d1e" },
    tie: { f: "#224835", d: "#122a1e", l: "#36694e" },
  },
  dinner: {
    skin: { f: "#e59d6e", s: "#b36c45", l: "#f6c192" }, iris: "#422a1e", brow: "#231410", rim: "#f5ba6e",
    hair: { f: "#542c24", d: "#2c1714", l: "#7e4a34" }, shirt: { f: "#e8cfa9", d: "#b4916a", l: "#f7e6c9", rim: "#f5c47c" },
    trouser: { f: "#5a3827", d: "#361f16", l: "#7b4f39" }, belt: { f: "#2e1a13", d: "#1a0e0a", l: "#4b2c20", buckle: "#d4a044" },
    sock: { f: "#3b2c27", d: "#221816" }, shoe: { f: "#3a2117", d: "#20110c", l: "#5b3626", sole: "#170e0b" },
    suit: { f: "#231e21", d: "#131013", l: "#3c3438", wet: null }, ring: { f: "#dfa842", l: "#fbe294", s: "#8a5e1a" },
    tie: { f: "#25442e", d: "#152a1b", l: "#386244" },
  },
  road: {
    skin: { f: "#c89179", s: "#8e5d4e", l: "#ddb099" }, iris: "#39251e", brow: "#201313", rim: "#c8d6e6",
    hair: { f: "#4a2926", d: "#251516", l: "#6e4238" }, shirt: { f: "#d2c0b0", d: "#8a7870", l: "#ebe0d4", rim: "#d4dee8" },
    trouser: { f: "#27252d", d: "#131218", l: "#42404c" }, belt: { f: "#1a171c", d: "#0e0c10", l: "#2e2a32", buckle: "#b89652" },
    sock: { f: "#222026", d: "#121016" }, shoe: { f: "#201a1b", d: "#100d0e", l: "#3e363a", sole: "#0e0c0d" },
    suit: { f: "#2b2a32", d: "#15141c", l: "#4c4c5a", wet: "#a8b6c8" }, ring: { f: "#d9a644", l: "#fae298", s: "#875c1c" },
    tie: { f: "#1f4732", d: "#11281c", l: "#34664a" },
  },
};

export const moodPal = (mode = "morning") => JACK_MOODS[mode === "warm" ? "morning" : mode] ?? JACK_MOODS.morning;

export const JACK_PAL = {
  warm: { ...JACK_MOODS.morning.skin, iris: JACK_MOODS.morning.iris, brow: JACK_MOODS.morning.brow, hair: JACK_MOODS.morning.hair },
  tv: { ...JACK_MOODS.tv.skin, iris: JACK_MOODS.tv.iris, brow: JACK_MOODS.tv.brow, rim: JACK_MOODS.tv.rim, hair: JACK_MOODS.tv.hair },
  shirt: { f: JACK_MOODS.morning.shirt.f, s: JACK_MOODS.morning.shirt.d, l: JACK_MOODS.morning.shirt.l },
  shirtTv: { f: JACK_MOODS.tv.shirt.f, s: JACK_MOODS.tv.shirt.d, l: JACK_MOODS.tv.shirt.l },
  tie: { f: JACK_MOODS.morning.tie.f, s: JACK_MOODS.morning.tie.d, l: JACK_MOODS.morning.tie.l },
};

export const JACK_EXPR = {
  ...BR_EXPR,
  warm: { open: .72, low: .16, bi: .024, bo: -.018, ba: .004, ms: .58, mw: 1.04, bl: .22, cheek: .12, hold: 1 },
  asleep: { shut: 1, bi: .018, bo: -.018, ms: -.04, mw: .88, bl: .08, hold: 1 },
  frightened: { open: 1.32, low: -.1, bi: .064, bo: -.014, ba: .012, kn: .42, mo: .048, mr: .35, ms: -.35, mw: .86, iris: .78, bl: .12, tr: .25, hold: 1 },
  laughing: { open: .7, low: .36, bi: .024, bo: .006, ba: .016, mo: .068, ms: 1.05, mw: 1.18, te: .95, bl: .55, cheek: .78 },
  screaming: { open: 1.38, low: -.06, bi: .072, bo: -.018, kn: .75, mo: .115, mr: .45, ms: -.55, mw: 1.04, te: .9, iris: .76, bl: .35, tr: .45, hold: 1 },
};

export const expression = (q) => {
  if (q == null) return { ...B0, ...JACK_EXPR.warm };
  if (typeof q === "string") {
    if (!JACK_EXPR[q]) throw new Error(`legend-gr-jack2: no expr "${q}"`);
    return { ...B0, ...JACK_EXPR[q] };
  }
  if (q.from !== undefined) {
    const a = expression(q.from), b = expression(q.to), o = {};
    for (const z in B0) o[z] = lerp(a[z], b[z], clamp(q.u ?? 0));
    return o;
  }
  return { ...expression(q.name ?? "warm"), ...q };
};

// Smooth pitch-back factor: 0 for pitch >= 0, 1.0 at pitch -15, ~1.71 at pitch -30 (continuous, no break)
const pBackOf = (pitch = 0) => {
  const p = clamp(-(pitch ?? 0), 0, 30);
  if (p <= 0) return 0;
  const r = Math.sin(p * D2R) / Math.sin(15 * D2R);
  return r / (1 + .14 * Math.max(0, r - 1));
};

const full = (H) => H.concat([[-H[9][0], H[9][1]], [-H[7][0], H[7][1]], [-H[4][0], H[4][1]], [-H[2][0], H[2][1]], [-H[0][0], H[0][1]]]);
const JACK_NOSE_KEY = [
  [[-.028, -.11], [-.024, .035], [-.052, .148], [-.046, .186], [0, .204], [.046, .186], [.052, .148], [.024, .035], [.028, -.11]],
  [[.132, -.105], [.154, .025], [.146, .142], [.154, .186], [.212, .206], [.274, .19], [.294, .146], [.248, .025], [.198, -.115]],
  [[.312, -.04], [.308, .07], [.296, .142], [.304, .186], [.362, .204], [.43, .188], [.45, .144], [.404, .018], [.352, -.11]],
  Array(9).fill([.38, .1]), Array(9).fill([.33, .1]),
];
const JACK_BROW = { o: [-.126, .022], m: [-.024, -.018], i: [.092, -.002], w: .052 };
const JACK_EYES = {
  eyeN: [[-.144, -.032, .162, .072, 0], [.064, -.032, .154, .074, 0], [.222, -.032, .098, .072, 1], [.34, -.03, .04, .074, 1], [.34, -.03, .03, .074, 1]],
  eyeF: [[.144, -.032, .162, .072, 0], [.278, -.034, .1, .072, 0], [.346, -.032, .03, .072, 0], [.34, -.03, .03, .074, 1], [.34, -.03, .03, .074, 1]],
};
const NULL_NOSE = JACK_NOSE_KEY.map((T) => Array(9).fill(T[4]));
const NULL_BROW = { o: [0, 0], m: [0, 0], i: [0, 0], w: 0 };

const BASE_SKIN = [
  full([[.18, -.35], [.268, -.255], [.288, -.11], [.282, .0], [.284, .085], [.272, .185], [.256, .275], [.232, .352], [.15, .448], [.076, .506], [0, .515]]),
  [[.254, -.31], [.328, -.25], [.344, -.13], [.32, -.02], [.334, .075], [.322, .17], [.308, .265], [.292, .344], [.264, .426], [.202, .494], [.108, .518], [-.048, .472], [-.172, .37], [-.21, .165], [-.194, -.06], [-.05, -.31]],
  [[.24, -.32], [.316, -.28], [.354, -.145], [.328, -.045], [.324, .075], [.328, .18], [.348, .244], [.33, .298], [.34, .356], [.33, .454], [.236, .514], [.078, .47], [-.042, .376], [-.076, .175], [-.048, -.05], [.06, -.32]],
  [[.16, -.34], [.2, -.2], [.2, -.08], [.19, 0], [.18, .05], [.16, .08], [.14, .1], [.12, .11], [.1, .11], [.08, .1], [.06, .08], [.05, .05], [.05, 0], [.06, -.08], [.08, -.18], [.12, -.34]],
  MAN.skin[4],
];

// 3D pitch-back jaw/chin projection so chin thrusts forward along sin(yaw) and jaw hits exact painting path (point 7)
const PITCH_SKIN_D = {
  0: { 8: [0, -.018], 9: [0, -.024], 10: [0, -.028], 11: [0, -.024], 12: [0, -.008] },
  1: { 5: [.024, -.01], 6: [.042, -.015], 7: [.068, -.018], 8: [.105, -.028], 9: [.165, -.044], 10: [.245, -.036], 11: [.102, -.022], 12: [.078, .048], 13: [.082, .142] },
  2: { 5: [.028, -.01], 6: [.048, -.015], 7: [.078, -.018], 8: [.125, -.032], 9: [.195, -.048], 10: [.272, -.042], 11: [.122, -.025], 12: [.09, .045], 13: [.088, .125] },
};
function skinForPitch(pEff) {
  if (pEff <= 0) return BASE_SKIN;
  return BASE_SKIN.map((K, ki) => {
    const D = PITCH_SKIN_D[ki];
    if (!D) return K;
    return K.map(([x, y], i) => (D[i] ? [x + D[i][0] * pEff, y + D[i][1] * pEff] : [x, y]));
  });
}

const JACK_G = {
  ...MAN, skin: BASE_SKIN, ...JACK_EYES, nose: NULL_NOSE,
  mouth: [[0, .29, .128, .128], [.21, .292, .112, .076], [.326, .28, .092, .012], [.36, .282, .02, .01], [.3, .282, .02, .01]],
  lips: [.011, .021],
  ear: [[-.314, .108, .96], [-.258, .148, 1.08], [-.06, .095, 1.1], [.15, .09, 1.02], [.34, .09, .9]],
  earR: .084, browY: -.106, brow: NULL_BROW, irisR: .046, lash: .019, neckW: .154, RF: .325,
};
const buildG = (shut, pEff) => {
  const skin = skinForPitch(pEff);
  const mouth = pEff > 0 ? JACK_G.mouth.map((m, i) => [m[0] + (i === 1 ? .022 : i === 2 ? .03 : 0) * pEff, m[1] + .006 * pEff, m[2], m[3]]) : JACK_G.mouth;
  if (!shut) return { ...JACK_G, skin, mouth };
  return {
    ...JACK_G, skin, mouth, lash: 0,
    eyeN: JACK_EYES.eyeN.map(([x, , , , pr]) => [x, -2, 1e-4, 0, pr]),
    eyeF: JACK_EYES.eyeF.map(([x, , , , pr]) => [x, -2, 1e-4, 0, pr]),
  };
};

// ---------- Nose: front nose preserved; pitched-back (sleeping / looking up) shorter & softer, one small nostril tick (point 6)
function jackNose(env, atOut) {
  const { Pf, P, k, C, lw, li, small, lt, a, s, o } = env;
  if (a > 106) return "";
  const pEff = pBackOf(o.pitch), pB = sm(0, 1, pEff), yaw = wrap(o.yaw ?? 0);
  const raw = s < 0
    ? KIT.keyed([JACK_NOSE_KEY[0].slice().reverse().map(([x, y]) => [-x, y]), ...JACK_NOSE_KEY.slice(1)], a)
    : KIT.keyed(JACK_NOSE_KEY, a);
  const P0 = raw.map(Pf), rr = sm(-11, 3, yaw), far = s > 0 ? rr : 1 - rr, lite = 1 - sm(0, 26, a);
  if (pB < .02) {
    const D = curve(P0, [0, 8]);
    let q = clip(D, fillP(D, C.f, sm(36, 56, a))
      + fillP(curve([L2(P0[2], P0[3], .22), P0[3], P0[4], P0[5], P0[6], L2(P0[5], P0[4], .36), L2(P0[4], P0[6], .32), L2(P0[3], P0[2], .32)], [0, 4]), C.s, .76)
      + (lt * s < 0 || a < 30 ? fillP(curve((far > .5 ? [P0[8], P0[7], P0[6], P0[5], L2(P0[6], P0[2], .3), L2(P0[7], P0[1], .32), L2(P0[8], P0[0], .35)] : [P0[0], P0[1], P0[2], P0[3], L2(P0[2], P0[6], .3), L2(P0[1], P0[7], .32), L2(P0[0], P0[8], .35)]), [0]), C.s, .42 * lite + .18) : ""));
    const tip = L2(P0[6], P0[2], .34);
    if (!small) {
      q += thin([L2(P0[7], P0[1], .4), L2(L2(P0[7], P0[6], .55), L2(P0[1], P0[2], .55), .36), L2(P0[6], P0[2], .4)], .012 * k, C.l, .75) + oval(tip[0], tip[1], .011 * k, .008 * k, C.l, .68);
      for (const [u, v] of [[.24, 1 - .45 * sm(30, 80, a)], [.76, 1 - sm(24, 52, a)]]) {
        const e = L2(P0[3], P0[5], u), z = .015 * k * v;
        if (z > 1) q += strokeP(lineP([[e[0] - z * .9, e[1] + .011 * k + z * .25], [e[0], e[1] + .004 * k], [e[0] + z * .9, e[1] + .011 * k + z * .25]]), mix(C.s, INK, .82), Math.max(1.2, li * 1.15), .92);
      }
    }
    const sidePts = far > .5 ? [P0[8], P0[7], P0[6], P0[5], P0[4], P0[3]] : [P0[0], P0[1], P0[2], P0[3], P0[4], P0[5]];
    const thinW = Math.max(1.4, Math.min(lw * .46, li * .92));
    if (atOut) atOut.nose = P0[4];
    return q + brush(sidePts, [.25, .82, .95, 1.05, .9, .22].map((v) => v * thinW * (a > 55 ? 1.15 : 1)), mix(INK, C.line, .15), .95);
  }
  // Pitched-back shorter, softer nose: bridge -> dip -> ridge -> tip apex -> tip drop (stops cleanly, no under-line!)
  const sa = Math.sin(a * D2R) / Math.sin(35 * D2R), sp = Math.sin(clamp(o.pitch ?? 0, -30, 30) * D2R) * .85;
  const fA = sm(14, 35, a), zc = .34, pt = (x, y) => P([x, y - sp * zc], zc);
  const side = far > .5 ? [P0[8], P0[7], P0[6], P0[5], P0[4]] : [P0[0], P0[1], P0[2], P0[3], P0[4]];
  const tgt = [
    pt(lerp(.026, .206 * sa, fA), -.121),
    pt(lerp(.024, .197 * sa, fA), -.065),
    pt(lerp(.04, .236 * sa, fA), .013),
    pt(lerp(.044, .293 * sa, fA), .092),
    pt(lerp(.006, .263 * sa, fA), .14),
  ];
  const B = side.map((p, i) => L2(p, tgt[i], pB));
  const shIn = [L2(B[0], P0[0], .42), L2(B[1], P0[1], .44), L2(B[2], P0[2], .4), L2(B[4], P0[3], .44)];
  const thinW = Math.max(1.5, Math.min(lw * .52, li * 1.02));
  let q = fillP(curve([...B, ...shIn.reverse()], [0, 4]), C.s, .28);
  if (!small) {
    q += thin([L2(B[1], shIn[1], .3), L2(B[2], shIn[2], .26), L2(B[3], shIn[3], .3)], .011 * k, C.l, .58);
    const n0 = L2(L2(P0[3], P0[5], .28), pt(lerp(-.022, .192 * sa, fA), .132), pB);
    const n1 = L2(L2(P0[3], P0[5], .55), pt(lerp(.014, .231 * sa, fA), .113), pB);
    const nm = [lerp(n0[0], n1[0], .42) + .004 * k * s, lerp(n0[1], n1[1], .42) - .007 * k];
    q += brush([n0, nm, n1], [.35, 1, .28].map((v) => v * Math.max(1.4, .01 * k)), mix(INK, C.s, .2), .92);
  }
  if (atOut) atOut.nose = B[4];
  return q + brush(B, [.2, .74, .98, 1.08, .48].map((v) => v * thinW * (a > 55 ? 1.1 : 1)), mix(INK, C.line, .1), .96);
}

// ---------- Jack's hair: 37 lush cohesive S-curved locks on at3 rendered via tress.mjs lock() (points 1..4)
const HEM_SKULL = [[0, -.37], [22, -.36], [42, -.31], [58, -.18], [72, -.04], [88, .08], [116, .18], [150, .25], [180, .27]];
const makeLockPal = (col, tvRim) => [0, 1, 2].map((t) => ({
  "#401c18": t === 0 ? mix(col.f, col.d, .42) : t === 2 ? mix(col.f, col.l, .26) : col.f,
  "#291419": t === 0 ? mix(col.d, CREV, .38) : col.d,
  "#60291c": t === 0 ? col.f : t === 2 ? col.l : mix(col.f, col.l, .76),
  "#190e16": t === 2 ? mix(col.d, CREV, .48) : mix(col.d, CREV, .75),
  "#0b0918": CREV,
  "#accfff": tvRim ?? "#accfff",
}));
const RECOL_RE = /#(?:401c18|291419|60291c|190e16|0b0918|accfff)/g;

// 37 locks: 7 top-right (A1..A7) + 5 top-left (B1..B5) + 8 right-side (C1..C8) + 8 left-side (D1..D8) + 9 back-nape (E1..E9)
const HAIR_SPECS = [
  // Group A: 7 cohesive top waves from parting to his right (-lon), high crown volume + iconic left flick (25,805)
  { id: "A1", pts: [[-15, -.395, .085], [-36, -.44, .148], [-58, -.40, .158], [-76, -.355, .17], [-85, -.348, .212], [-92, -.345, .255]], w: 66, t: 2, e: 1, L: "top" },
  { id: "A2", l0: -12, y0: -.44, l1: -96, y1: -.25, o0: .09, o1: .175, arch: .044, amp: 7, fr: .9, ph: .3, bL: -8, bY: -.02, fl: .055, w: 68, t: 1, e: 1, L: "auto" },
  { id: "A3", l0: -18, y0: -.375, l1: -90, y1: -.18, o0: .072, o1: .158, arch: .032, amp: 7, fr: .95, ph: .7, bL: -7, bY: -.015, fl: .048, w: 64, t: 2, e: 1, L: "top" },
  { id: "A4", l0: -10, y0: -.475, l1: -112, y1: -.14, o0: .088, o1: .142, arch: .03, amp: 8, fr: .9, ph: 1.1, bL: -6, bY: .01, fl: .03, w: 68, t: 1, e: 1, L: "auto" },
  { id: "A5", l0: -8, y0: -.495, l1: -130, y1: -.06, o0: .082, o1: .125, arch: .025, amp: 8, fr: .9, ph: 1.5, bL: -5, bY: .02, fl: .02, w: 68, t: 2, e: 1, L: "auto" },
  { id: "A6", l0: -24, y0: -.36, l1: -88, y1: -.06, o0: .065, o1: .132, arch: .018, amp: 7, fr: .95, ph: 1.0, bL: -6, bY: .01, fl: .025, w: 62, t: 1, e: 1, L: "auto" },
  { id: "A7", l0: -2, y0: -.502, l1: -148, y1: -.04, o0: .078, o1: .115, arch: .02, amp: 8, fr: .85, ph: 1.9, bL: -4, bY: .02, fl: .01, w: 68, t: 0, e: 1, L: "auto" },

  // Group B: 5 cohesive top waves from parting to his left (+lon): B1 = forelock, B2 = high crest (230,677)
  { id: "B1", pts: [[-14, -.365, .06], [-4, -.405, .12], [10, -.402, .142], [24, -.355, .126], [35, -.29, .095], [43, -.222, .068]], w: 68, t: 2, e: -1, L: "top", lit: 1 },
  { id: "B2", pts: [[-12, -.39, .082], [6, -.434, .16], [26, -.395, .142], [46, -.335, .125], [62, -.26, .115], [74, -.18, .115]], w: 68, t: 1, e: -1, L: "top", lit: 1 },
  { id: "B3", l0: -6, y0: -.44, l1: 82, y1: -.14, o0: .082, o1: .112, arch: .038, amp: 7, fr: .9, ph: .5, bL: 6, bY: .01, fl: .02, w: 66, t: 2, e: -1, L: "auto", lit: 1 },
  { id: "B4", l0: -2, y0: -.488, l1: 108, y1: -.10, o0: .08, o1: .112, arch: .028, amp: 8, fr: .9, ph: .9, bL: 6, bY: .01, fl: .02, w: 68, t: 1, e: -1, L: "auto" },
  { id: "B5", l0: 4, y0: -.502, l1: 138, y1: -.06, o0: .078, o1: .108, arch: .02, amp: 8, fr: .85, ph: 1.3, bL: 5, bY: .02, fl: .01, w: 68, t: 0, e: -1, L: "auto" },

  // Group C: 8 right-side locks (-lon) down to ear: C1 frames forehead cleanly outside brow, C7/C8 pre-ear, C3..C6 outline
  { id: "C1", pts: [[-18, -.36, .052], [-31, -.285, .054], [-34, -.185, .054], [-42, -.115, .05], [-49, -.055, .044], [-56, .018, .034]], w: 46, t: 2, e: 1, L: "top" },
  { id: "C2", l0: -38, y0: -.34, l1: -74, y1: .05, o0: .068, o1: .08, arch: .01, amp: 6, fr: .95, ph: .4, bL: -4, bY: .02, fl: .01, w: 58, t: 1, e: 1, L: "front" },
  { id: "C3", l0: -52, y0: -.30, l1: -96, y1: -.04, o0: .095, o1: .145, arch: .014, amp: 7, fr: .95, ph: .8, bL: -7, bY: .01, fl: .045, w: 62, t: 2, e: 1, L: "auto" },
  { id: "C4", l0: -64, y0: -.22, l1: -106, y1: .11, o0: .095, o1: .135, arch: .01, amp: 7, fr: .95, ph: 1.2, bL: -6, bY: .02, fl: .035, w: 64, t: 1, e: 1, L: "auto" },
  { id: "C5", l0: -78, y0: -.16, l1: -114, y1: .25, o0: .088, o1: .12, arch: .008, amp: 7, fr: .95, ph: 1.6, bL: -8, bY: .015, fl: .04, w: 62, t: 0, e: 1, L: "behindEar" },
  { id: "C6", l0: -96, y0: -.12, l1: -126, y1: .31, o0: .082, o1: .108, arch: .006, amp: 7, fr: .9, ph: 2.0, bL: -8, bY: .01, fl: .038, w: 62, t: 1, e: 1, L: "behindEar" },
  { id: "C7", pts: [[-72, -.01, .052], [-67, .055, .052], [-64, .105, .048], [-60, .155, .044], [-52, .182, .034]], w: 40, t: 1, e: 1, L: "front" },
  { id: "C8", pts: [[-74, .05, .052], [-69, .12, .052], [-66, .175, .046], [-62, .225, .042], [-57, .268, .034]], w: 38, t: 0, e: 1, L: "front" },

  // Group D: 8 left-side locks (+lon) down to ear (tucked neatly at far side so zero floating lock at yaw 35, lush from front)
  { id: "D1", l0: 34, y0: -.30, l1: 58, y1: .01, o0: .058, o1: .046, arch: .01, amp: 6, fr: .95, ph: .4, bL: -3, bY: .015, fl: .005, w: 48, t: 2, e: -1, L: "front", lit: 1 },
  { id: "D2", l0: 46, y0: -.31, l1: 88, y1: -.10, o0: .082, o1: .115, arch: .014, amp: 7, fr: .95, ph: .8, bL: 7, bY: -.01, fl: .032, w: 60, t: 2, e: -1, L: "auto", lit: 1 },
  { id: "D3", l0: 58, y0: -.24, l1: 96, y1: .04, o0: .082, o1: .112, arch: .01, amp: 7, fr: .95, ph: 1.2, bL: 6, bY: .01, fl: .028, w: 62, t: 1, e: -1, L: "auto", lit: 1 },
  { id: "D4", l0: 72, y0: -.18, l1: 106, y1: .14, o0: .082, o1: .11, arch: .008, amp: 7, fr: .95, ph: 1.6, bL: 6, bY: .015, fl: .028, w: 62, t: 2, e: -1, L: "auto" },
  { id: "D5", l0: 82, y0: -.14, l1: 114, y1: .25, o0: .08, o1: .11, arch: .006, amp: 7, fr: .95, ph: 2.0, bL: 8, bY: .015, fl: .035, w: 62, t: 0, e: -1, L: "behindEar" },
  { id: "D6", l0: 98, y0: -.12, l1: 126, y1: .31, o0: .078, o1: .105, arch: .006, amp: 7, fr: .9, ph: 2.4, bL: 8, bY: .01, fl: .038, w: 62, t: 1, e: -1, L: "behindEar" },
  { id: "D7", pts: [[72, -.01, .052], [67, .055, .052], [64, .10, .048], [60, .145, .044], [53, .172, .034]], w: 40, t: 1, e: -1, L: "front" },
  { id: "D8", pts: [[74, .05, .052], [69, .118, .052], [66, .168, .046], [62, .215, .042], [57, .255, .034]], w: 38, t: 0, e: -1, L: "front" },

  // Group E: 9 back locks from high crown to nape (wide synchronized overlapping waves -> lush gap-free back & nape curls)
  { id: "E1", l0: -120, y0: -.42, l1: -130, y1: .33, o0: .082, o1: .108, arch: .014, amp: 8, fr: .95, ph: .2, bL: -9, bY: .01, fl: .045, w: 68, t: 1, e: 1, L: "back" },
  { id: "E2", l0: -136, y0: -.45, l1: -146, y1: .35, o0: .082, o1: .104, arch: .012, amp: 8, fr: .95, ph: .65, bL: -7, bY: .01, fl: .035, w: 70, t: 2, e: 1, L: "back" },
  { id: "E3", l0: -152, y0: -.46, l1: -160, y1: .33, o0: .084, o1: .102, arch: .012, amp: 7.5, fr: .95, ph: 1.1, bL: -5, bY: .01, fl: .022, w: 72, t: 0, e: 1, L: "back" },
  { id: "E4", l0: -166, y0: -.46, l1: -172, y1: .35, o0: .082, o1: .10, arch: .012, amp: 7.5, fr: .95, ph: 1.55, bL: -3, bY: .01, fl: .018, w: 72, t: 1, e: 1, L: "back" },
  { id: "E5", l0: 180, y0: -.47, l1: 180, y1: .34, o0: .085, o1: .102, arch: .012, amp: 8, fr: .95, ph: 2.0, bL: 4, bY: .01, fl: .022, w: 72, t: 2, e: -1, L: "back" },
  { id: "E6", l0: 166, y0: -.46, l1: 172, y1: .35, o0: .082, o1: .10, arch: .012, amp: 7.5, fr: .95, ph: 2.45, bL: 3, bY: .01, fl: .018, w: 72, t: 0, e: -1, L: "back" },
  { id: "E7", l0: 152, y0: -.46, l1: 160, y1: .33, o0: .084, o1: .102, arch: .012, amp: 7.5, fr: .95, ph: 2.9, bL: 5, bY: .01, fl: .022, w: 72, t: 1, e: -1, L: "back" },
  { id: "E8", l0: 136, y0: -.45, l1: 146, y1: .35, o0: .082, o1: .104, arch: .012, amp: 8, fr: .95, ph: 3.35, bL: 7, bY: .01, fl: .035, w: 70, t: 2, e: -1, L: "back" },
  { id: "E9", l0: 120, y0: -.42, l1: 130, y1: .33, o0: .082, o1: .108, arch: .014, amp: 8, fr: .95, ph: 3.8, bL: 9, bY: .01, fl: .045, w: 68, t: 0, e: -1, L: "back" },
];

function lockPts3D(env, sp, idx) {
  const { at3, k, lag, t } = env;
  const n = sp.pts ? sp.pts.length : (sp.n ?? 6);
  const P = Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    let lon, y, out;
    if (sp.pts) [lon, y, out] = sp.pts[i];
    else {
      lon = lerp(sp.l0, sp.l1, u) + sp.amp * Math.sin(u * Math.PI * 2 * sp.fr + sp.ph) * Math.sin(u * Math.PI * .92) + sp.bL * (u ** 2.6);
      y = Math.max(-.512, lerp(sp.y0, sp.y1, u) - sp.arch * Math.sin(u * Math.PI) + sp.bY * (u ** 2.6));
      out = lerp(sp.o0, sp.o1, Math.sin(u * Math.PI * .5)) + sp.fl * (u ** 2.2);
    }
    const p = at3(lon, y, out);
    p[0] += lag * u * u * k;
    p[1] += .0025 * Math.sin(t * 1.3 + idx * 1.1) * u * u * k;
    return p;
  });
  const W = sp.w;
  const nodes = P.map((p, i) => {
    const u = i / (n - 1);
    const wi = i === n - 1 ? Math.max(2.5, W * .055) : W * lerp(.28, 1, sm(0, .3, u)) * lerp(1, .22, sm(.52, 1, u) ** 1.35);
    return [(p[0] - env.o.x) * (1000 / k), (p[1] - env.o.y) * (1000 / k), wi];
  });
  return { P, nodes, z: meanZ(P.slice(1)) };
}

function jackHair(env, state) {
  const { c, C, k, a, at3, tR, capOf, hemOf, lt, o } = env;
  state.env = env;
  const col = c.hairPal, hem = hemOf(HEM_SKULL), pals = makeLockPal(col, c.tvRim);
  const hairSmall = k < 220;
  const tc = { small: hairSmall, compact: false, screenLight: [lt >= 0 ? .88 : -.88, -.47], light: c.tvRim ? .55 : 0 };
  const sc = k / 1000, gOpen = `<g transform="translate(${R1(o.x)},${R1(o.y)}) scale(${R4(sc)})">`;
  const renderBucket = (arr) => {
    if (!arr.length) return "";
    arr.sort((x, y) => x.z - y.z);
    return gOpen + arr.map(({ sp, nodes, seed }) => {
      const grade = sp.t === 2 ? 2.4 : sp.t === 1 ? 1.8 : 1.1;
      const svg = tressLock(tc, nodes, seed, 0, sp.e, !!(sp.lit && c.tvRim), grade);
      const pal = pals[sp.t];
      return svg.replace(RECOL_RE, (m) => pal[m]);
    }).join("") + "</g>";
  };

  const midB = [], frontB = [], topB = [];
  HAIR_SPECS.forEach((sp, i) => {
    const { P, nodes, z } = lockPts3D(env, sp, i);
    if (o._probe) o._probe.push({ id: sp.id, root: [P[0][0], P[0][1]], tip: [P[P.length - 1][0], P[P.length - 1][1]] });
    const item = { sp, nodes, z, seed: 11 + i * 3 };
    if (a > 105) {
      if (z < -.05) midB.push(item); else frontB.push(item);
    } else if (sp.L === "behindEar" || sp.L === "back") {
      midB.push(item);
    } else if (sp.L === "top" && z > .02) {
      topB.push(item);
    } else if (z < -.03 && sp.L !== "front") {
      midB.push(item);
    } else {
      frontB.push(item);
    }
  });

  // Tucked-in inner hair mass (ZERO cap outline! Recessed well inside the wavy locks so silhouette is 100% locks)
  const skullFill = `<path d="${capOf(hem, .018)}" fill="${mix(col.d, CREV, .55)}"/>`;
  const underJaw = jackUnderJaw(env);
  const out = { back: "", mid: "", front: "", top: "", shade: "" };
  out.mid = (a > 105 ? renderBucket(midB) + skullFill : skullFill + renderBucket(midB)) + "<!--jm-->" + underJaw;
  out.front = "<!--jf-->" + jackNose(env, state) + renderBucket(frontB);
  out.top = renderBucket(topB);
  out.shade = a < 100 ? fillP(curve([
    ...Array.from({ length: 11 }, (_, i) => { const th = clamp(lerp(-74, 74, i / 10), tR - 180, tR); return at3(th, hem(th) + .024, -.02); }),
    ...Array.from({ length: 11 }, (_, i) => at3(clamp(lerp(74, -74, i / 10), tR - 180, tR), -.42)),
  ], [0, 10, 11, 21]), C.s, .38) : "";
  return out;
}

// ---------- Underside of jaw: shallow dark finely hatched wedge tucked under jaw, hits (385,1118) at shot 1 (point 7)
function jackUnderJaw(env) {
  const { sk, P, C, k, a, small, c, o } = env;
  const pEff = pBackOf(o.pitch);
  if (pEff < .12 || a > 106) return "";
  const sp = Math.sin(clamp(o.pitch ?? 0, -30, 30) * D2R) * .85;
  const skz = [.34, .28, .16, .14, .13, .13, .14, .15, .16, .18, .22, .26, .2, .1, .02, .28];
  const pt = (i) => P(sk[i], skz[i]);
  const j1 = pt(12), j2 = pt(11), j3 = pt(10), j4 = pt(9);
  const depth = .098 * sm(.12, 1, pEff) * lerp(1, 1.24, clamp(pEff - 1));
  const mx = lerp(sk[11][0], sk[10][0], .3);
  const yBase = Math.max(sk[11][1], sk[10][1]) + sp * .22;
  const throat = P([mx, yBase + depth - sp * .22], .22);
  const bL = L2(L2(j1, throat, .55), j2, .18), bR = L2(L2(j4, throat, .52), j3, .12);
  const D = curve([j1, j2, j3, j4, bR, throat, bL], [0, 3]);
  const baseC = mix(C.s, INK, .32), deepC = mix(C.s, INK, .56);
  const nH = small ? 8 : 20;
  let hd = "";
  for (let i = 1; i < nH; i++) {
    const u = i / nH;
    const topP = u < .45 ? L2(j1, j2, u / .45) : u < .88 ? L2(j2, j3, (u - .45) / .43) : L2(j3, j4, (u - .88) / .12);
    const botP = u < .55 ? L2(j1, throat, u / .55) : L2(throat, j4, (u - .55) / .45);
    const aP = L2(topP, botP, -.05), bP = L2(topP, botP, 1.05);
    hd += `M${R1(aP[0])} ${R1(aP[1])}L${R1(bP[0])} ${R1(bP[1])}`;
  }
  const crease = fillP(curve([j1, j2, j3, j4, L2(j3, throat, .36), L2(j2, throat, .36), L2(j1, throat, .28)], [0, 3]), deepC, .54);
  const rim = c.tvRim ? strokeP(lineP([j4, bR, throat]), c.tvRim, Math.max(1.8, .009 * k), .72) : "";
  const hatch = strokeP(hd, mix(INK, C.s, .24), Math.max(1.0, .0034 * k), .72);
  const edge = strokeP(lineP([j4, bR, throat]), mix(INK, C.s, .35), Math.max(1.2, .0048 * k), .75);
  return fillP(D, baseC, sm(.12, .45, pEff)) + clip(D, crease + hatch + rim) + edge;
}

// ---------- Custom ear: upright & half-free in front view, lies back smoothly with negative pitch (point 8: 95x62 at 180,1040)
function jackEars(env, state) {
  const { K2, P, C, c, k, a, s, small, li, o } = env;
  const pEff = pBackOf(o.pitch), jawOw = Math.max(2.3, .0105 * k);
  const drawOne = (far) => {
    if (far && a > 26 && a < 140) return "";
    const [e0, ey0, es] = K2("ear");
    const ex0 = far ? (a < 90 ? lerp(-e0, .36, sm(0, 40, a)) : -e0) : e0;
    const sa = Math.sin(a * D2R) / Math.sin(35 * D2R);
    const ex = ex0 + (!far ? .018 * pEff * Math.min(1.2, sa) : 0);
    const ey = ey0 + .046 * pEff * (1 - sm(110, 160, a));
    const center = P([ex, ey], -.05);
    if (!far) state.earAt = center;
    const fSc = far ? 1 - .5 * sm(4, 26, a) * (a < 90 ? 1 : 0) : 1;
    const tilt = (!far ? (10 + 30 * pEff) * sm(8, 35, a) * (1 - sm(115, 160, a)) : 0) * D2R;
    const rollRad = (o.roll ?? 0) * D2R;
    const q = (a > 100 ? -1 : 1) * (far ? 1 : -1) * s;
    const ang = rollRad + q * tilt;
    const ca = Math.cos(ang), sa2 = Math.sin(ang);
    const r = env.G.earR * es * c.ear * fSc * k;
    const rx = r * lerp(.74, .63, sm(10, 35, a) * sm(0, 1, pEff));
    const ry = r * lerp(1.0, 1.18, sm(10, 35, a) * sm(0, 1, pEff));
    const Q = ([ux, uy]) => {
      const lx = q * ux * rx, ly = uy * ry;
      return [center[0] + lx * ca - ly * sa2, center[1] + lx * sa2 + ly * ca];
    };
    const D = curve([[-.55, -.55], [0, -1.02], [.62, -.92], [1, -.3], [.8, .38], [.36, .9], [.1, 1.14], [-.3, .98], [-.6, .4]].map(Q));
    const warm = mix(C.f, C.blush, .2);
    const inner = fillP(curve([[-.55, -.35], [0, -.66], [.5, -.52], [.58, 0], [.28, .42], [0, .58], [-.48, .66]].map(Q)), mix(C.s, C.blush, .25), .82)
      + (small ? "" : brush([[.58, -.38], [.16, -.6], [-.18, -.28], [.14, .04], [0, .44]].map(Q), [.2, 1, 1, .8, .12].map((v) => v * li * .95), C.line));
    return fillP(D, warm) + clip(D, inner) + `<path d="${D}" fill="none" stroke="${INK}" stroke-width="${R1(jawOw)}" stroke-linejoin="round"/>`;
  };
  return drawOne(true) + drawOne(false);
}

// ---------- Smooth brows: preserved from front face
function jackBrows(env) {
  const { Pf, k, a, small, c, X, G, li } = env;
  if (a > 82) return "";
  const b = JACK_BROW, col = c.browC ?? INK, lift = X.open > 1 ? (X.open - 1) * .07 : 0;
  let out = "";
  for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) {
    if (side > 0 && a > 68) continue;
    const [cx, cy, baseW] = KIT.keyed(JACK_EYES[key], a);
    const f = baseW / JACK_EYES.eyeN[0][2] * lerp(1, .92, sm(20, 80, a));
    const pt = ([x, y], l, kn = 0) => [cx - side * (x + kn * .026 * X.kn) * f, cy + G.browY + y - l - lift - X.cheek * .004 + X.shut * .016];
    const oP = pt(b.o, X.bo * 1.3), mP = pt(b.m, X.ba + (X.bi + X.bo) * .4), iP = pt(b.i, X.bi * 1.3, 1);
    const om = pt([(b.o[0] + b.m[0]) / 2, (b.o[1] + b.m[1]) / 2 - .01], X.bo * .75 + X.ba * .7);
    const mi = pt([(b.m[0] + b.i[0]) / 2, (b.m[1] + b.i[1]) / 2 - .002], X.bi * .75 + X.ba * .6, .5);
    const iTrim = L2(iP, mi, .22);
    out += brush([oP, om, mP, mi, iTrim].map(Pf), [.1, .64, .96, 1.0, .82].map((v) => v * b.w * k), col);
    if (!small) {
      let hd = "";
      for (let j = 0; j < 4; j++) {
        const u = j / 3, base = L2(iP, iTrim, u);
        const bx = base[0] - side * .014 * f * (1 - u), by = base[1], hLen = .034 + .009 * u;
        const p0 = Pf([bx + side * .007 * f, by + hLen * .48]), p1 = Pf([bx - side * .009 * f, by - hLen * .52]);
        hd += `M${R1(p0[0])} ${R1(p0[1])}L${R1(p1[0])} ${R1(p1[1])}`;
      }
      out += `<path d="${hd}" stroke="${col}" stroke-width="${R1(Math.max(1.2, li * .8))}" stroke-linecap="round" opacity=".92"/>`;
    }
  }
  if (X.kn > .2 && a < 60) {
    out += [[-9, -.15, -7, -.09, .85], [8, -.16, 6, -.1, .7]].map(([p0, y0, p1, y1, z]) =>
      thin([Pf(env.FM(p0, y0)), Pf(env.FM((p0 + p1) / 2 * .8, (y0 + y1) / 2)), Pf(env.FM(p1, y1))], li * z * X.kn, env.C.line)
    ).join("");
  }
  return out;
}

// ---------- Closed eyes (point 5): ONE downward-bent line, thin at ends, 8 px thickest at k=443, only soft socket fold above
function jackClosedEyes(env, state) {
  const { Pf, P, k, a, s, small, C, li, blink, o } = env;
  if (blink < .95 || a > 105) return "";
  const pEff = pBackOf(o.pitch), pB = sm(0, 1, pEff), sp = Math.sin(clamp(o.pitch ?? 0, -30, 30) * D2R) * .85;
  const fA = sm(10, 35, a), sa = Math.sin(a * D2R) / Math.sin(35 * D2R);
  const pt = (x, y) => P([x, y - sp * .35], .35);
  let out = "";
  const maxW = .01806 * k; // 8.0 px at k = 443
  for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) {
    if (side > 0 && a > 72) continue;
    const [cx, cy, w, h] = KIT.keyed(JACK_EYES[key], a);
    const q0 = (u, v) => Pf([cx + side * u * w, cy + v * h]);
    const def = [q0(-.48, .08), q0(0, .28), q0(.48, .04)];
    const tgt = side < 0
      ? [pt(lerp(-.22, -.092, fA), -.016), pt(lerp(-.144, .007, fA), -.004), pt(lerp(-.068, .096, fA), -.030)]
      : [pt(lerp(.068, .223 * sa, fA), -.030), pt(lerp(.144, .289 * sa, fA), -.005), pt(lerp(.22, .355 * sa, fA), .003)];
    const [p0, pm, p2] = def.map((d, i) => L2(d, tgt[i], pB));
    const q1 = L2(L2(p0, pm, .52), [pm[0], pm[1] + .003 * k], .25);
    const q3 = L2(L2(pm, p2, .48), [pm[0], pm[1] + .003 * k], .25);
    // Soft socket fold ABOVE the shut lid only (zero line under lid)
    const upV = (p, dy) => [p[0] + Math.sin((o.roll ?? 0) * D2R) * dy * k, p[1] - Math.cos((o.roll ?? 0) * D2R) * dy * k];
    out += fillP(curve([upV(p0, .005), upV(q1, .036), upV(pm, .048), upV(q3, .038), upV(p2, .008), q3, pm, q1], [0, 4]), C.s, .24);
    if (!small) out += strokeP(lineP([upV(q1, .034), upV(pm, .048), upV(q3, .035)]), C.line, Math.max(1.0, li * .48), .45);
    out += brush([p0, q1, pm, q3, p2], [.1, .82, 1.0, .82, .1].map((v) => v * maxW), INK);
    if (side < 0) state.eyeN = pm; else state.eyeF = pm;
  }
  return out;
}

// ---------- Soft short sideburn hairs strictly inside skin in front of ear
function jackSoftSideburns(env) {
  const { FM, seenF, Pf, k, a, small, c, C } = env;
  if (a > 105 || small) return "";
  const col = mix(c.hairPal.d, C.s, .32);
  let out = "";
  const specs = [[68, -.03, .034, -1.6], [73, -.01, .038, -.8], [66, .025, .03, -2], [72, .04, .034, -1], [77, .01, .032, -.4], [70, .075, .028, -1.2]];
  for (const g of [-1, 1]) {
    if (seenF(g * 68) < .08) continue;
    for (const [ph, y0, len, bend] of specs) {
      out += brush([Pf(FM(g * ph, y0, .008)), Pf(FM(g * (ph + bend * .55), y0 + len * .52, .008)), Pf(FM(g * (ph + bend), y0 + len, .008))], [.0052, .0036, .0008].map((v) => v * k), col, .74);
    }
  }
  return out;
}

// ---------- Stubble (front preserved; tracks pitched-back jaw/chin smoothly when pitch < 0)
function jackStubble(env) {
  const { FM, seenF, Pf, C, k, small, jaw, a, c, o } = env;
  if (a > 105) return "";
  const tv = c.mode === "tv", hairC = mix(C.s, INK, tv ? .82 : .78), washC = mix(C.s, "#3a2521", .42);
  const pEff = pBackOf(o.pitch), pSin = pEff * Math.sin(a * D2R) / Math.sin(35 * D2R);
  const dj = (y) => jaw * sm(.26, .46, y);
  const jawEdge = (ph) => lerp(.585, .21, (Math.abs(ph) / 84) ** 2.6);
  const bandH = (ph) => lerp(tv ? .27 : .22, tv ? .20 : .15, clamp(Math.abs(ph) / 82));
  const jPt = (ph, y, b, yRef = y) => {
    const p = FM(ph, y + dj(y), b);
    const dxJaw = Math.sign(ph) * sm(16, 68, Math.abs(ph)) * sm(.24, .52, yRef) * .064;
    const dxPitch = pSin * sm(.18, .50, yRef) * lerp(.09, .18, sm(-40, 40, ph));
    const dyPitch = -pEff * .032 * sm(.22, .52, yRef);
    return Pf([p[0] + dxJaw + dxPitch, p[1] + dyPitch]);
  };
  const topBand = [], botBand = [];
  for (let i = 0; i <= 14; i++) {
    const ph = lerp(-82, 82, i / 14), yb = jawEdge(ph);
    topBand.push(jPt(ph, yb - bandH(ph), .015));
    botBand.push(jPt(ph, yb + .06, .02));
  }
  let s = fillP(curve([...topBand, ...botBand.reverse()], [0, 14, 15, 29]), washC, .14);
  if (small) return s;

  let d = "", d2 = "", dLip = "";
  const seg = (p0, p1) => `M${R1(p0[0])} ${R1(p0[1])}L${R1(p1[0])} ${R1(p1[1])}`;
  const Lscale = tv ? 1.2 : 1.0;
  const rows = [
    { frac: -.14, n: tv ? 62 : 58, len: .048 * Lscale, heavy: 1 }, { frac: .02, n: tv ? 64 : 60, len: .046 * Lscale, heavy: 1 },
    { frac: .18, n: tv ? 62 : 58, len: .044 * Lscale, heavy: 1 }, { frac: .35, n: tv ? 58 : 54, len: .041 * Lscale, heavy: 1 },
    { frac: .54, n: tv ? 54 : 50, len: .037 * Lscale, heavy: 0 }, { frac: .74, n: tv ? 48 : 46, len: .033 * Lscale, heavy: 0 },
    { frac: .94, n: tv ? 42 : 38, len: .028 * Lscale, heavy: 0 },
  ];
  for (let r = 0; r < rows.length; r++) {
    const { frac, n, len, heavy } = rows[r];
    for (let i = 0; i <= n; i++) {
      const ph = lerp(-80, 80, (i + (r % 2) * .45) / (n + .5)) + (hash(i * 3.7 + r * 19) - .5);
      if (Math.abs(ph) > 81 || seenF(ph) < .05) continue;
      const yb = jawEdge(ph), y0 = yb - bandH(ph) * frac + (hash(i * 5.1 + r * 7) - .5) * .01;
      if (Math.abs(ph) > 54 && y0 < .14) continue;
      const y1 = y0 + len * (.84 + .32 * hash(i * 2.3 + r)), tilt = -Math.sign(ph) * sm(18, 78, Math.abs(ph)) * 1.8;
      const p0 = jPt(ph, y0, .012, y0), p1 = jPt(ph + tilt, y1, .014, y0);
      if (heavy) d += seg(p0, p1); else d2 += seg(p0, p1);
    }
  }
  const Nlip = tv ? 28 : 24;
  for (let i = 0; i < Nlip; i++) {
    const u = (i + .5) / Nlip * 2 - 1, ph = u * 32 + (hash(i * 4.3 + 91) - .5);
    if (seenF(ph) < .12) continue;
    const y0 = .23 + .034 * (u * u) + (hash(i * 2.9 + 50) - .5) * .005, y1 = y0 + (.024 * (tv ? 1.2 : 1)) * (.85 + .3 * hash(i * 6.1));
    dLip += seg(jPt(ph, y0, .015), jPt(ph + u * 2.2, y1, .016));
  }
  for (let i = 0; i < 9; i++) {
    const u = (i / 8) * 2 - 1, ph = u * 11;
    if (seenF(ph) < .15) continue;
    const y0 = .34 + .005 * (u * u) + dj(.35), y1 = y0 + .027 * (1 - .25 * Math.abs(u));
    d += seg(jPt(ph, y0, .015), jPt(ph, y1, .016));
  }
  const w1 = Math.max(1.2, .0058 * k), w2 = Math.max(1.0, .0046 * k);
  return s + `<path d="${d}" stroke="${hairC}" stroke-width="${R1(w1)}" stroke-linecap="round" opacity="${tv ? ".85" : ".92"}"/>`
    + `<path d="${d2}" stroke="${hairC}" stroke-width="${R1(w2)}" stroke-linecap="round" opacity="${tv ? ".72" : ".8"}"/>`
    + `<path d="${dLip}" stroke="${hairC}" stroke-width="${R1(w2)}" stroke-linecap="round" opacity="${tv ? ".86" : ".72"}"/>`;
}

// ---------- Hand-cut shadows + warm awake freckles + thin cold TV rim
function jackShadowsAndRim(env, W2) {
  const { FM, seenF, Pf, P, C, k, a, small, c, li, sk, blink } = env;
  if (a > 105) return "";
  let out = "";
  if (blink < .95) {
    for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) {
      if (side > 0 && a > 68) continue;
      const [cx, cy, w, h] = env.K2(key), q = (u, v) => Pf([cx + side * u * w, cy + v * h]);
      out += fillP(curve([q(-.54, -.95), q(-.15, -1.18), q(.38, -.82), q(.18, -.32), q(-.48, -.3)], [0, 2]), C.s, .36)
        + fillP(curve([q(-.46, .32), q(-.04, .64), q(.44, .36), q(.32, .96), q(-.12, 1.1), q(-.44, .78)], [0, 2]), C.s, .26);
      if (!small) out += strokeP(lineP([q(-.38, .66), q(0, .92), q(.38, .58)]), C.line, Math.max(1.1, li * .72), .68);
    }
  }
  if (a < 65) out += fillP(curve([[4, -.09], [16, -.06], [19, .08], [13, .19], [4, .18]].map(([p, y]) => Pf(FM(p, y))), [0, 3]), C.s, .34);
  if (seenF(-58) > .12) out += fillP(curve([[-74, .06], [-56, .16], [-44, .28], [-58, .38], [-76, .28]].map(([p, y]) => Pf(FM(p, y)))), C.s, .28);
  const lipOp = blink >= .95 ? .22 : .5;
  out += fillP(curve([[-13, .332], [0, .348], [13, .332], [9, .368], [0, .378], [-9, .368]].map(([p, y]) => Pf(FM(p, y))), [0, 2]), C.s, lipOp)
    + (small || blink >= .95 ? "" : W2([[-10, .352], [0, .36], [10, .352]], .65, .65));
  if ((c.mode === "warm" || c.mode === "morning" || c.mode === "dinner") && !small) {
    let fd = "";
    for (const [p, y, r] of [[-44, .11, 1], [-36, .14, .85], [-31, .09, .9], [-24, .135, .8], [-40, .17, .75], [26, .13, .85], [34, .1, 1], [41, .145, .85], [37, .175, .75]]) {
      const sv = seenF(p); if (sv < .18) continue;
      const q = Pf(FM(p, y)), R = r * .0075 * k;
      fd += `M${R1(q[0] - R * sv)} ${R1(q[1])}a${R1(R * (.5 + .5 * sv))} ${R1(R)} 0 1 0 ${R1(2 * R * sv)} 0a${R1(R * (.5 + .5 * sv))} ${R1(R)} 0 1 0 ${R1(-2 * R * sv)} 0z`;
    }
    out += fillP(fd, mix(C.s, "#b45d36", .45), .42);
  }
  if (c.tvRim && a < 105) {
    const rimPts = sk.slice(4, 11).map((p, i) => P(p, [.13, .13, .14, .15, .16, .18, .22][i]));
    const rimIn = rimPts.map(([x, y], i) => [x - (.008 + .011 * sm(0, 6, i)) * k, y - .003 * k]);
    out += fillP(curve([...rimPts, ...rimIn.reverse()], [0, rimPts.length - 1, rimPts.length, rimPts.length * 2 - 1]), c.tvRim, .72)
      + strokeP(lineP(rimPts.slice(1, 7).map(([x, y]) => [x - .004 * k, y])), mix(c.tvRim, "#dceeff", .48), Math.max(1.3, .0075 * k), .85);
  }
  return out;
}

const makeMarks = (state) => (env, W2) => jackShadowsAndRim(env, W2) + jackSoftSideburns(env) + jackStubble(env) + jackClosedEyes(env, state) + jackBrows(env);

export function castOf(o = {}) {
  const mode = o.mode ?? "morning", pal = moodPal(mode);
  const X = expression(o.expr ?? (mode === "tv" ? "asleep" : "warm"));
  const shutVal = clamp(Math.max(o.blink ?? 0, X.shut ?? 0));
  const pEff = pBackOf(o.pitch);
  const state = {};
  return {
    who: "jack", mode, G: buildG(shutVal >= .95, pEff), A: 0, old: 0, sk: 0, ear: 1, straight: 1,
    tones: { f: pal.skin.f, s: pal.skin.s, l: pal.skin.l }, iris: pal.iris, browA: 0, browC: pal.brow, browW: 1.0,
    hairPal: pal.hair, tvRim: o.tvRim !== undefined ? o.tvRim : (mode === "tv" ? pal.rim : null),
    hair: (env) => jackHair(env, state), marks: makeMarks(state),
  };
}

export const skinOf = (mode = "morning") => { const s = moodPal(mode).skin; return { f: s.f, s: s.s, l: s.l }; };

const EAR_BLOCK_RE = /(?:<defs><path id="s\d+"[^>]*\/><\/defs><clipPath id="s\d+c">[\s\S]*?<\/clipPath><use[^>]*\/><g clip-path="url\(#s\d+c\)">[\s\S]*?<\/g>){1,2}(?=<!--jf-->)/;

export function head(o = {}) {
  const mode = o.mode ?? "morning", pal = moodPal(mode);
  const X = expression(o.expr ?? (mode === "tv" ? "asleep" : "warm"));
  const shutVal = clamp(Math.max(o.blink ?? 0, X.shut ?? 0));
  const pEff = pBackOf(o.pitch), state = {};
  const c = {
    who: "jack", mode, G: buildG(shutVal >= .95, pEff), A: 0, old: 0, sk: 0, ear: 1, straight: 1,
    tones: { f: pal.skin.f, s: pal.skin.s, l: pal.skin.l }, iris: pal.iris, browA: 0, browC: pal.brow, browW: 1.0,
    hairPal: pal.hair, tvRim: o.tvRim !== undefined ? o.tvRim : (mode === "tv" ? pal.rim : null),
    hair: (env) => jackHair(env, state), marks: makeMarks(state),
  };
  const res = BH.head({
    seed: 7, ...o, who: "jack", rim: null,
    blink: shutVal >= .95 ? 1 : o.blink,
    cast: c, X: shutVal >= .95 ? { ...X, shut: 1 } : X,
  });
  let front = res.front;
  const env = state.env;
  if (env) {
    // Strip br-heads back nape rectangle when a > 100
    if (env.a > 100) front = front.replace(/<!--jm-->(?:<path[^>]*\/>){4}/, "<!--jm-->");
    // Point 9: jaw/skin outline = 5 px at k=443 (never thick black band), plus tighten shadow-band shift when pitched back
    const jawOw = Math.max(2.4, .0113 * env.k);
    const oldSw = `stroke-width="${R1(env.lw * 2)}"`;
    const newSw = `stroke-width="${R1(jawOw * 2)}"`;
    const jmIdx = front.indexOf("<!--jm-->");
    if (jmIdx >= 0 && env.a < 146) {
      const pre = front.slice(0, jmIdx), post = front.slice(jmIdx);
      let fixed = post.replace(oldSw, newSw);
      if (pEff > .15) fixed = fixed.replace(/(<g clip-path="url\(#s\d+c\)"><use href="#s\d+") x="[^"]*" y="[^"]*"/, "$1");
      front = pre + fixed;
    }
    // Point 8: replace br-heads default ear(s) with Jack's smooth pitch-aware lying-back ear(s)
    const customEars = jackEars(env, state);
    front = front.replace(EAR_BLOCK_RE, customEars);
    if (state.earAt) res.at.ear = state.earAt;
    if (state.nose) res.at.nose = state.nose;
    if (shutVal >= .95 && state.eyeN) {
      res.at.eyeL = env.s > 0 ? state.eyeN : (state.eyeF ?? state.eyeN);
      res.at.eyeR = env.s > 0 ? (state.eyeF ?? state.eyeN) : state.eyeN;
    }
  }
  front = front.replace("<!--jm-->", "").replace("<!--jf-->", "");
  return { back: res.back, front, at: res.at };
}

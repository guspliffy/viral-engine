// The Green Ribbon: JACK'S HEAD (br-heads.mjs face engine + big-clump 3D hair, custom ear, fear expressions).
// Exports: blinkAt, JACK_MOODS, moodPal, JACK_PAL, JACK_EXPR, expression, castOf, skinOf, head
import * as GR from "./legend-gr-look.mjs";
import * as BH from "./folklore/cast/br-heads.mjs";

const { INK, lerp, clamp, hash, mix } = GR;
const { curve, fillP, oval, brush, sm, KIT, B0, BR_EXPR } = BH;
const { thin, clip, MAN, wrap, L2 } = KIT;
const D2R = Math.PI / 180, CREV = "#1a1016";
const R0 = (v) => { const q = Math.round(v); return Object.is(q, -0) ? 0 : q; };
const R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
const lineP = (P) => curve(P, [], false);
const strokeP = (d, c, w, op = 1) => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linecap="round"${op < 1 ? ` opacity="${R1(op)}"` : ""}/>` : "");

export const blinkAt = BH.blinkAt;

export const JACK_MOODS = {
  morning: {
    skin: { f: "#eba579", s: "#bf7852", l: "#f6c69e" }, iris: "#432d21", brow: "#231512", rim: null,
    hair: { f: "#4a2c22", d: "#22130f", l: "#6f4a38" }, shirt: { f: "#ead8be", d: "#bfa688", l: "#f6ead8", rim: null },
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
  frightened: { open: 1.32, low: -.1, bi: .052, bo: -.012, ba: .01, kn: .48, mo: .048, mr: .35, ms: -.35, mw: .86, iris: .64, bl: .12, tr: .25, hold: 1 },
  laughing: { open: .7, low: .36, bi: .024, bo: .006, ba: .016, mo: .068, ms: 1.05, mw: 1.18, te: .95, bl: .55, cheek: .78 },
  screaming: { open: 1.38, low: -.06, bi: .056, bo: -.012, kn: .78, mo: .155, mr: .45, ms: -.55, mw: 1.04, te: .9, iris: .54, bl: .28, tr: .45, hold: 1 },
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

const fearOf = (expr, X) => {
  const n = typeof expr === "string" ? expr : expr?.name;
  if (n === "screaming" || n === "frightened") return n;
  if (X.open >= 1.35 && X.mo >= .1) return "screaming";
  if (X.open >= 1.3 && X.kn >= .4 && X.iris <= .7) return "frightened";
  return null;
};

// Smooth pitch-back factor: 0 for pitch >= 0, 1.0 at pitch -15, ~1.71 at pitch -30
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

const PITCH_SKIN_D = {
  0: { 8: [0, -.018], 9: [0, -.024], 10: [0, -.028], 11: [0, -.024], 12: [0, -.008] },
  1: { 5: [.024, -.01], 6: [.042, -.015], 7: [.068, -.018], 8: [.105, -.028], 9: [.165, -.044], 10: [.245, -.036], 11: [.102, -.022], 12: [.078, .048], 13: [.082, .142] },
  2: { 5: [.028, -.01], 6: [.048, -.015], 7: [.078, -.018], 8: [.125, -.032], 9: [.195, -.048], 10: [.272, -.042], 11: [.122, -.025], 12: [.09, .045], 13: [.088, .125] },
};
function skinForPitch(pEff) {
  if (pEff <= 0) return BASE_SKIN;
  return BASE_SKIN.map((K, ki) => {
    const D = PITCH_SKIN_D[ki];
    return D ? K.map(([x, y], i) => (D[i] ? [x + D[i][0] * pEff, y + D[i][1] * pEff] : [x, y])) : K;
  });
}

const JACK_G = {
  ...MAN, skin: BASE_SKIN, ...JACK_EYES, nose: NULL_NOSE,
  mouth: [[0, .29, .128, .128], [.21, .292, .112, .076], [.326, .28, .092, .012], [.36, .282, .02, .01], [.3, .282, .02, .01]],
  lips: [.011, .021],
  ear: [[-.314, .108, .96], [-.258, .148, 1.08], [-.06, .095, 1.1], [.15, .09, 1.02], [.34, .09, .9]],
  earR: .084, browY: -.106, brow: NULL_BROW, irisR: .046, lash: .019, neckW: .154, RF: .325,
};
const buildG = (shut, pEff, fear) => {
  const skin = skinForPitch(pEff);
  const mouth = fear
    ? JACK_G.mouth.map(([x]) => [x, -2, 1e-4, 1e-4])
    : pEff > 0
      ? JACK_G.mouth.map((m, i) => [m[0] + (i === 1 ? .022 : i === 2 ? .03 : 0) * pEff, m[1] + .006 * pEff, m[2], m[3]])
      : JACK_G.mouth;
  if (!shut && !fear) return { ...JACK_G, skin, mouth };
  return {
    ...JACK_G, skin, mouth, lash: 0,
    eyeN: JACK_EYES.eyeN.map(([x, , , , pr]) => [x, -2, 1e-4, 0, pr]),
    eyeF: JACK_EYES.eyeF.map(([x, , , , pr]) => [x, -2, 1e-4, 0, pr]),
  };
};

// ---------- Nose: front preserved, sleeping nose preserved, fear & looking-up nose short (75 px at k=443)
function jackNose(env, state) {
  const { Pf, P, k, C, lw, li, small, lt, a, s, o, blink, c } = env;
  if (a > 106) return "";
  const pEff = pBackOf(o.pitch), pB = sm(0, 1, pEff), yaw = wrap(o.yaw ?? 0);
  const raw = s < 0
    ? KIT.keyed([JACK_NOSE_KEY[0].slice().reverse().map(([x, y]) => [-x, y]), ...JACK_NOSE_KEY.slice(1)], a)
    : KIT.keyed(JACK_NOSE_KEY, a);
  const P0 = raw.map(Pf), rr = sm(-11, 3, yaw), far = s > 0 ? rr : 1 - rr, lite = 1 - sm(0, 26, a);
  const shortLookUp = blink < .95 && (c.fear || pB >= .02);
  if (pB < .02 && !c.fear) {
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
    if (state) state.nose = P0[4];
    return q + brush(sidePts, [.25, .82, .95, 1.05, .9, .22].map((v) => v * thinW * (a > 55 ? 1.15 : 1)), mix(INK, C.line, .15), .95);
  }
  const sa = Math.sin(a * D2R) / Math.sin(35 * D2R), sp = Math.sin(clamp(o.pitch ?? 0, -30, 30) * D2R) * .85;
  const fA = sm(14, 35, a), zc = .34, pt = (x, y) => P([x, y - sp * zc], zc);
  if (shortLookUp) {
    // Point 6: short foreshortened nose in fear / looking up — 75 px (.1693 k) from root to tip
    const uS = c.fear ? 1 : pB;
    const fX = sm(0, 35, a), rx = lerp(.02, .195 * sa, fX);
    const tgt = [
      pt(rx, -.054),
      pt(rx + lerp(.004, .012, fX), -.012),
      pt(rx + lerp(.016, .036, fX), .036),
      pt(rx + lerp(.022, .062, fX), .084),
      pt(rx + lerp(-.002, .034, fX), .115),
    ];
    const side = far > .5 ? [P0[8], P0[7], P0[6], P0[5], P0[4]] : [P0[0], P0[1], P0[2], P0[3], P0[4]];
    const B = side.map((p, i) => L2(p, tgt[i], uS));
    const shIn = [L2(B[0], P0[1], .36), L2(B[1], P0[1], .34), L2(B[2], P0[2], .34), L2(B[4], P0[3], .38)];
    const thinW = Math.max(1.4, Math.min(lw * .46, li * .92));
    let q = fillP(curve([...B, ...shIn.reverse()], [0, 4]), C.s, .28);
    if (!small) {
      q += thin([L2(B[1], shIn[1], .3), L2(B[2], shIn[2], .26), L2(B[3], shIn[3], .3)], .01 * k, C.l, .52);
      const nL = pt(rx - .028, .106), nR = pt(rx + .034, .102);
      const drawNostril = (c0, w0) => strokeP(lineP([[c0[0] - w0, c0[1] + w0 * .35], [c0[0], c0[1] - w0 * .22], [c0[0] + w0, c0[1] + w0 * .3]]), mix(INK, C.s, .18), Math.max(1.2, .0075 * k), .92);
      const nw = .013 * k;
      q += drawNostril(nL, nw);
      if (a < 32) q += drawNostril(nR, nw * (1 - sm(18, 32, a)));
    }
    if (state) { state.nose = B[4]; state.noseRoot = B[0]; }
    if (o._fearMetrics) o._fearMetrics.noseLen = Math.hypot(B[4][0] - B[0][0], B[4][1] - B[0][1]);
    return q + brush(B, [.18, .68, .92, 1.0, .42].map((v) => v * thinW), mix(INK, C.line, .12), .94);
  }
  // Accepted sleeping nose (preserved verbatim)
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
  if (state) state.nose = B[4];
  return q + brush(B, [.2, .74, .98, 1.08, .48].map((v) => v * thinW * (a > 55 ? 1.1 : 1)), mix(INK, C.line, .1), .96);
}

// ---------- Jack's hair: big soft clumps from hair-recipe.txt, smooth curves, whole-number coords (points 1..3)
const HEM_J = [[0, -.335], [25, -.33], [40, -.29], [50, -.21], [58, -.10], [70, -.03], [84, -.06], [98, -.03], [108, .12], [125, .20], [150, .24], [180, .25]];
const CL = [
  // top waves, from the parting (+.13,-.34) over the crest to his right (picture left); tips lie on the head, clear of brows
  { id: "T1", t: 1, p: [[.15,-.33,.34,.05],[.17,-.46,.24,.12],[.05,-.55,.12,.16],[-.13,-.53,.06,.17],[-.30,-.47,.02,.15],[-.42,-.40,-.02,.10],[-.485,-.35,-.04,.03]] },
  { id: "T2", t: 2, p: [[.13,-.34,.37,.05],[.10,-.45,.33,.12],[-.03,-.48,.29,.15],[-.18,-.41,.24,.15],[-.34,-.33,.17,.13],[-.49,-.29,.10,.08],[-.60,-.335,.06,.02]] },
  { id: "T3", t: 1, p: [[.05,-.42,.37,.05],[-.06,-.42,.36,.12],[-.18,-.33,.32,.14],[-.33,-.25,.25,.14],[-.49,-.20,.16,.12],[-.59,-.12,.10,.07],[-.625,-.02,.07,.015]] },
  { id: "T4", t: 2, p: [[.02,-.40,.38,.05],[-.06,-.38,.38,.09],[-.14,-.31,.35,.11],[-.26,-.23,.28,.115],[-.40,-.16,.17,.10],[-.51,-.07,.08,.075],[-.565,.03,.04,.02]] },
  { id: "T5", t: 1, p: [[.02,-.39,.38,.03],[-.05,-.35,.38,.06],[-.13,-.30,.36,.065],[-.21,-.25,.34,.045],[-.28,-.22,.30,.015]] },
  { id: "T6", t: 0, p: [[-.22,-.25,.28,.06],[-.33,-.18,.20,.11],[-.43,-.09,.12,.12],[-.485,.0,.06,.085],[-.55,.07,.02,.02]] },
  // his left (picture right) + sideburns ending in the stubble
  { id: "L1", t: 1, p: [[.14,-.33,.35,.05],[.23,-.42,.26,.12],[.35,-.38,.16,.14],[.43,-.27,.10,.13],[.485,-.14,.07,.09],[.47,-.03,.06,.02]] },
  { id: "L2", t: 2, p: [[.15,-.33,.37,.05],[.25,-.35,.31,.09],[.35,-.27,.21,.115],[.42,-.16,.12,.105],[.455,-.03,.05,.07],[.43,.05,.03,.02]] },
  { id: "L3", t: 1, p: [[.19,-.33,.35,.04],[.27,-.28,.29,.07],[.335,-.18,.21,.085],[.39,-.06,.12,.08],[.41,.03,.06,.055],[.385,.10,.03,.02]] },
  { id: "L4", t: 0, p: [[.31,-.20,.23,.04],[.345,-.09,.175,.055],[.355,.02,.135,.055],[.345,.12,.12,.042],[.315,.225,.125,.012]] },
  { id: "R4", t: 0, p: [[-.32,-.20,.22,.04],[-.35,-.09,.17,.055],[-.355,.02,.13,.055],[-.345,.12,.12,.042],[-.315,.225,.125,.012]] },
  // crown, runs back from the parting
  { id: "K1", t: 1, m: 1, p: [[-.02,-.49,.22,.05],[-.10,-.535,.08,.15],[-.19,-.51,-.07,.18],[-.28,-.42,-.21,.16],[-.33,-.30,-.31,.09],[-.37,-.22,-.37,.02]] },
  // sides: over and behind the ear, running back and down
  { id: "S1", t: 1, m: 1, p: [[-.30,-.38,.14,.05],[-.40,-.30,.03,.13],[-.44,-.19,-.10,.15],[-.445,-.06,-.21,.14],[-.44,.05,-.30,.09],[-.46,.12,-.37,.02]] },
  { id: "S2", t: 2, m: 1, p: [[-.26,-.43,.02,.05],[-.36,-.36,-.11,.14],[-.39,-.23,-.25,.16],[-.375,-.09,-.35,.14],[-.35,.03,-.42,.09],[-.37,.10,-.48,.02]] },
  { id: "S3", t: 0, m: 1, p: [[-.41,-.12,-.04,.05],[-.42,-.03,-.13,.10],[-.41,.08,-.18,.12],[-.385,.18,-.20,.085],[-.41,.26,-.23,.02]] },
  // back & nape: uneven tips from behind
  { id: "S4",  t: 1, p: [[-.40,-.06,-.18,.05],[-.385,.05,-.25,.12],[-.34,.15,-.28,.12],[-.31,.23,-.28,.08],[-.34,.29,-.30,.02]] },
  { id: "S4m", t: 1, p: [[.40,-.05,-.18,.05],[.385,.06,-.25,.12],[.34,.17,-.28,.12],[.30,.27,-.29,.08],[.32,.36,-.32,.02]] },
  { id: "B1", t: 1, m: 1, p: [[-.05,-.51,-.12,.05],[-.17,-.47,-.24,.14],[-.27,-.35,-.37,.17],[-.30,-.20,-.45,.17],[-.26,-.06,-.48,.11],[-.28,.04,-.51,.03]] },
  { id: "B2", t: 2, p: [[.0,-.51,-.14,.05],[-.05,-.46,-.30,.15],[-.12,-.32,-.45,.18],[-.10,-.16,-.51,.17],[-.03,-.02,-.51,.12],[-.05,.09,-.52,.03]] },
  { id: "B3", t: 1, p: [[.02,-.51,-.14,.05],[.09,-.45,-.30,.15],[.12,-.30,-.45,.18],[.17,-.14,-.50,.16],[.14,.0,-.50,.11],[.18,.08,-.51,.03]] },
  { id: "N1",  t: 0, p: [[-.28,-.08,-.41,.06],[-.28,.04,-.41,.14],[-.23,.16,-.37,.13],[-.22,.27,-.33,.085],[-.26,.37,-.32,.02]] },
  { id: "N1m", t: 0, p: [[.28,-.07,-.41,.06],[.28,.04,-.41,.14],[.23,.14,-.37,.13],[.21,.22,-.32,.08],[.25,.28,-.30,.02]] },
  { id: "N2",  t: 1, p: [[-.15,-.04,-.48,.06],[-.13,.06,-.45,.15],[-.08,.16,-.39,.13],[-.10,.24,-.33,.08],[-.12,.30,-.31,.02]] },
  { id: "N2m", t: 1, p: [[.15,-.03,-.48,.06],[.13,.08,-.45,.15],[.09,.19,-.39,.13],[.11,.29,-.33,.085],[.08,.38,-.32,.02]] },
  { id: "N3",  t: 2, p: [[.02,-.02,-.49,.06],[.04,.08,-.46,.13],[-.01,.19,-.39,.115],[.02,.27,-.33,.075],[-.02,.33,-.32,.02]] },
];
const CLUMPS = CL.flatMap((q) => q.m ? [q, { ...q, id: q.id + "m", p: q.p.map(([x, y, z, w]) => [-x, y + .012, z, w]) }] : [q]);

const thin2 = (A) => A.filter((_, i) => i % 2 === 0 || i === A.length - 1);
function qEdge(A, move = true) {
  const n = A.length;
  if (n < 2) return "";
  let d = `${move ? "M" : "L"}${R0(A[0][0])} ${R0(A[0][1])}`;
  if (n === 2) return d + `L${R0(A[1][0])} ${R0(A[1][1])}`;
  for (let i = 1; i < n - 1; i++) d += `Q${R0(A[i][0])} ${R0(A[i][1])} ${R0((A[i][0] + A[i + 1][0]) * .5)} ${R0((A[i][1] + A[i + 1][1]) * .5)}`;
  return d + `L${R0(A[n - 1][0])} ${R0(A[n - 1][1])}`;
}
const qPoly = (A, B) => (A.length < 2 || B.length < 2 ? "" : qEdge(A, true) + qEdge(B.slice().reverse(), false) + "Z");
function qBrush(L, wMax) {
  const M = L.length;
  if (M < 2) return "";
  const A = [], B = [];
  for (let i = 0; i < M; i++) {
    const a = L[Math.max(0, i - 1)], b = L[Math.min(M - 1, i + 1)], dL = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const hw = wMax * .5 * Math.sin(Math.PI * (.12 + .88 * i / (M - 1)));
    const nx = -(b[1] - a[1]) / dL * hw, ny = (b[0] - a[0]) / dL * hw;
    A.push([L[i][0] + nx, L[i][1] + ny]);
    B.push([L[i][0] - nx, L[i][1] - ny]);
  }
  return qPoly(A, B);
}

function clump(P, W, k, col, seed, small, rim, lt, rimDir) {
  const Q = [], n = P.length - 1, sub = small ? 2 : 3;
  for (let i = 0; i < n; i++) for (let j = 0; j < sub; j++) {
    const u = j / sub, g = (f) => { const a = f(Math.max(0, i - 1)), b = f(i), c = f(i + 1), d = f(Math.min(n, i + 2)); return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); };
    Q.push([g((q) => P[q][0]), g((q) => P[q][1]), Math.max(.004, g((q) => W[q]))]);
  }
  Q.push([P[n][0], P[n][1], .001]);
  Q.forEach((q, i) => { const u = i / (Q.length - 1); q[2] *= Math.sqrt(Math.min(1, u / .07 + .02)) * Math.min(1, Math.pow((1 - u) / .16, .8)); });
  const E = (off) => Q.map((q, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - (b[1] - a[1]) / L * off * q[2] * k * .5, q[1] + (b[0] - a[0]) / L * off * q[2] * k * .5]; });
  const top = E(1), bot = E(-1);
  const up = top.reduce((s, p) => s + p[1] - p[0] * lt * .35, 0) < bot.reduce((s, p) => s + p[1] - p[0] * lt * .35, 0) ? 1 : -1;
  const N = Q.length, cut = (A, a, b) => A.slice(Math.round(a * N), Math.round(b * N));
  const band = (o1, o2, a, b, f) => {
    const A = thin2(cut(E(o1 * up), a, b)), B0 = thin2(cut(E(o2 * up), a, b)), M = Math.min(A.length, B0.length);
    if (M < 2) return "";
    const A2 = A.slice(0, M), B2 = B0.slice(0, M).map((p, i) => { const t = Math.sin(Math.PI * i / (M - 1)); return [lerp(A2[i][0], p[0], t), lerp(A2[i][1], p[1], t)]; });
    return `<path d="${qPoly(A2, B2)}" fill="${f}"/>`;
  };
  const ow = Math.max(1.6, .0085 * k);
  let s = `<path d="${qPoly(thin2(top), thin2(bot))}" fill="${col.f}" stroke="${CREV}" stroke-width="${R1(ow * 2)}" stroke-linejoin="round" paint-order="stroke"/>`;
  s += band(-1, -.25, .12, .98, col.d) + band(.78, .30, .16, .62 + .1 * hash(seed), col.l);
  if (small) {
    const lp = thin2(cut(E(.12 * up), .10, .80));
    if (lp.length >= 2) s += `<path d="${qEdge(lp, true)}" fill="none" stroke="${CREV}" stroke-width="${R1(ow * .7)}" stroke-linecap="round" opacity=".85"/>`;
  } else {
    const ln = (o, a, b, w) => qBrush(thin2(cut(E(o * up), a, b)), w);
    const ld = ln(.12, .10, .80, ow * .8) + ln(-.45, .28, .95, ow * .65) + ln(.52, .35, .74, ow * .5);
    if (ld) s += `<path d="${ld}" fill="${CREV}" opacity=".85"/>`;
  }
  if (rim) {
    const rimSide = top.reduce((acc, p) => acc + p[0] * rimDir, 0) > bot.reduce((acc, p) => acc + p[0] * rimDir, 0) ? 1 : -1;
    const rp = thin2(cut(E(rimSide * .96), .14, .88));
    if (rp.length >= 2) s += `<path d="${qEdge(rp, true)}" fill="none" stroke="${rim}" stroke-width="${R1(Math.max(1.2, 3 * k / 443))}" stroke-linecap="round" opacity=".88"/>`;
  }
  return s;
}

function jackHair(env, state) {
  const { C, k, a, at3, P3, tR, capOf, hemOf, lt, lag, t, o, c } = env;
  state.env = env;
  const col = c.hairPal, hem = hemOf(HEM_J), small = k < 220;
  const rimDir = -lt;
  const tvRimCol = c.tvRim ? (c.mode === "tv" && o.tvRim === undefined ? "#8eb0d8" : c.tvRim) : null;
  const mixes = [
    { f: mix(col.f, col.d, .45), d: mix(col.d, CREV, .25), l: mix(col.f, col.d, .1) },
    { f: mix(col.f, col.d, .12), d: mix(col.d, col.f, .12), l: mix(col.f, col.l, .55) },
    { f: mix(col.f, col.l, .22), d: mix(col.d, col.f, .3), l: mix(col.f, col.l, .95) },
  ];
  const it = CLUMPS.map((q, i) => {
    const n = q.p.length - 1;
    const P = q.p.map(([x, y, z], j) => {
      const p = P3(x, y, z), u = j / n;
      return [p[0] + lag * u * u * k, p[1] + .002 * Math.sin(t * 1.3 + i) * u * u * k, p[2]];
    });
    if (o._probe) o._probe.push({ id: q.id, root: [P[0][0], P[0][1]], tip: [P[n][0], P[n][1]] });
    const z = P.reduce((s, p) => s + p[2], 0) / P.length;
    const maxS = Math.max(...P.map((p) => (p[0] - o.x) * rimDir / k));
    const meanS = P.reduce((s, p) => s + (p[0] - o.x) * rimDir / k, 0) / P.length;
    const rim = tvRimCol && maxS > .24 && meanS > .04 ? tvRimCol : null;
    return { q, z, s: clump(P, q.p.map((p) => p[3]), k, mixes[q.t], 7 + i, small, rim, lt, rimDir) };
  }).sort((x, y) => x.z - y.z);
  const cap = capOf(hem, .01), capS = `<path d="${cap}" fill="${mix(col.f, col.d, .75)}" stroke="${CREV}" stroke-width="${R1(.012 * k)}" stroke-linejoin="round"/>`;
  const far = it.filter((x) => x.z < -.06).map((x) => x.s).join("");
  const near = it.filter((x) => x.z >= -.06).map((x) => x.s).join("");
  const farEar = jackOneEar(env, state, true);
  const nearEar = jackOneEar(env, state, false);
  const out = { back: "", mid: "", front: "", top: "", shade: "" };
  out.mid = far + "<!--jm-->" + farEar + jackUnderJaw(env);
  out.front = "<!--jf-->" + (a > 110 ? nearEar + capS : capS + nearEar) + jackNose(env, state);
  out.top = near;
  out.shade = a < 100 ? fillP(curve([
    ...Array.from({ length: 11 }, (_, i) => { const th = clamp(lerp(-74, 74, i / 10), tR - 180, tR); return at3(th, hem(th) + .024, -.02); }),
    ...Array.from({ length: 11 }, (_, i) => at3(clamp(lerp(74, -74, i / 10), tR - 180, tR), -.42)),
  ], [0, 10, 11, 21]), C.s, .38) : "";
  return out;
}

// ---------- Throat wedge under chin: drawn ONLY when asked with throat: true (point 7)
function jackUnderJaw(env) {
  const { sk, P, C, k, a, small, c, o } = env;
  if (!o.throat) return "";
  const pEff = pBackOf(o.pitch);
  if (pEff < .12 || a > 106) return "";
  const sp = Math.sin(clamp(o.pitch ?? 0, -30, 30) * D2R) * .85;
  const skz = [.34, .28, .16, .14, .13, .13, .14, .15, .16, .18, .22, .26, .2, .1, .02, .28];
  const pt = (i) => P(sk[i], skz[i]);
  const j1 = pt(12), j2 = pt(11), j3 = pt(10), j4 = pt(9);
  const depth = .098 * sm(.12, 1, pEff) * lerp(1, 1.24, clamp(pEff - 1));
  const mx = lerp(sk[11][0], sk[10][0], .3), yBase = Math.max(sk[11][1], sk[10][1]) + sp * .22;
  const throat = P([mx, yBase + depth - sp * .22], .22);
  const bL = L2(L2(j1, throat, .55), j2, .18), bR = L2(L2(j4, throat, .52), j3, .12);
  const D = curve([j1, j2, j3, j4, bR, throat, bL], [0, 3]);
  const baseC = mix(C.s, INK, .32), deepC = mix(C.s, INK, .56), nH = small ? 8 : 20;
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

// ---------- Custom ear: far ear after <!--jm-->, near ear after <!--jf-->, pitch-aware (point 4)
function jackOneEar(env, state, far) {
  const { K2, P, C, k, a, s, small, li, o } = env;
  if (far && a > 26 && a < 140) return "";
  const pEff = pBackOf(o.pitch), jawOw = Math.max(2.3, .0105 * k);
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
  const ang = rollRad + q * tilt, ca = Math.cos(ang), sa2 = Math.sin(ang);
  const r = env.G.earR * es * fSc * k;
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
}

// ---------- Fear eyes & mouth as painted in k7 (screaming) & k9 (frightened) (point 5)
const FEAR_SPEC = {
  screaming: { ew: 82 / 443, eh: 56 / 443, ir: 11 / 443, pr: 3.5 / 443, mw: 110 / 443, mh: 115 / 443, teethH: 18 / 443, tongue: "#b5524c", my: .342 },
  frightened: { ew: 78 / 443, eh: 62 / 443, ir: 13 / 443, pr: 4 / 443, mw: 65 / 443, mh: 35 / 443, teethH: 11 / 443, tongue: null, my: .295 },
};

function jackFearEyes(env, state) {
  const { Pf, P, k, a, small, c, C, li, look, blink, front } = env;
  const sp = FEAR_SPEC[c.fear];
  if (!sp || blink >= .95 || a > 105) return "";
  let out = "";
  for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) {
    if (side > 0 && a > 72) continue;
    const [cx, cy] = KIT.keyed(JACK_EYES[key], a);
    const fSc = side > 0 ? lerp(1, .64, sm(18, 60, a)) : lerp(1, .68, sm(40, 88, a));
    const ew = sp.ew * fSc, eh = sp.eh;
    const zc = .36 * Math.sqrt(Math.max(.05, 1 - (cy / .75) ** 2)) * (.35 + .65 * front) + .04;
    const pt = (u, v) => P([cx + side * u * ew, cy + v * eh], zc);
    const U = [[-.5, .04], [-.32, -.38], [0, -.5], [.32, -.42], [.5, .02]];
    const L = [[.5, .02], [.28, .42], [0, .5], [-.28, .4], [-.5, .04]];
    const Up = U.map(([u, v]) => pt(u, v)), Lo = L.map(([u, v]) => pt(u, v));
    const D = curve([...Up, ...Lo.slice(1, -1)], [0, 4]);
    out += fillP(curve([pt(-.56, -.22), pt(-.2, -.72), pt(.36, -.66), pt(.54, -.12), pt(.32, -.38), pt(-.3, -.36)], [0, 3]), C.s, .3)
      + fillP(curve([pt(-.52, .18), pt(0, .54), pt(.52, .16), pt(.42, .68), pt(0, .82), pt(-.42, .66)], [0, 2]), C.s, .34);
    if (!small) out += strokeP(lineP([pt(-.38, .56), pt(0, .72), pt(.38, .54)]), C.line, Math.max(1.1, li * .65), .68);
    const lx = clamp(look[0], -1, 1) * .014 * fSc, ly = clamp(look[1], -1, 1) * .012;
    const [ix, iy] = P([cx + lx, cy + ly], zc);
    const ir = sp.ir * k, pr = sp.pr * k, sq = fSc;
    const topSh = curve([...Up, ...U.slice().reverse().map(([u, v]) => pt(u, v + .16))], [0, 4, 5, 9]);
    let ins = fillP(D, mix(C.white, C.s, .04)) + fillP(topSh, C.whiteS, .42)
      + oval(ix, iy, ir * sq, ir, "#8d8078")
      + `<ellipse cx="${R1(ix)}" cy="${R1(iy)}" rx="${R1(ir * sq)}" ry="${R1(ir)}" fill="none" stroke="${INK}" stroke-width="${R1(Math.max(1.2, .0038 * k))}"/>`
      + oval(ix, iy, pr * sq, pr, "#0b0918")
      + oval(ix + ir * .34 * sq, iy - ir * .34, Math.max(1.1, ir * .22 * sq), Math.max(1.1, ir * .22), "#f8f4f0", .92);
    out += clip(D, ins);
    out += brush(Up, [.2, .8, 1, .9, .2].map((v) => v * Math.max(2.2, .0115 * k)), INK)
      + brush(Lo, [.2, .75, .9, .75, .2].map((v) => v * Math.max(1.4, .006 * k)), INK, .9);
    if (!small) out += strokeP(lineP([pt(-.36, -.46), pt(0, -.64), pt(.36, -.5)]), C.line, Math.max(1.1, li * .55), .65);
    const ctr = Pf([cx, cy]);
    if (side < 0) state.eyeN = ctr; else state.eyeF = ctr;
    if (env.o._fearMetrics && side < 0) {
      env.o._fearMetrics.eyeW = Math.hypot(Up[4][0] - Up[0][0], Up[4][1] - Up[0][1]);
      env.o._fearMetrics.eyeH = Math.hypot(Lo[2][0] - Up[2][0], Lo[2][1] - Up[2][1]);
      env.o._fearMetrics.irisW = ir * 2;
      env.o._fearMetrics.pupilW = pr * 2;
    }
  }
  return out;
}

function jackFearMouth(env, state) {
  const { Pf, P, k, a, small, c, C, li, o, front } = env;
  const sp = FEAR_SPEC[c.fear];
  if (!sp || a > 105) return "";
  const [mx0] = KIT.keyed(JACK_G.mouth, a);
  const cx = mx0, cy = sp.my, fSc = lerp(1, .75, sm(20, 75, a));
  const mw = sp.mw * fSc, mh = sp.mh;
  const zc = .36 * Math.sqrt(Math.max(.05, 1 - (cy / .75) ** 2)) * (.35 + .65 * front) + .04;
  const pt = (u, v) => P([cx + u * mw, cy + v * mh], zc);
  const isScr = c.fear === "screaming";
  const U = isScr
    ? [[-.47, .06], [-.35, -.34], [0, -.48], [.35, -.34], [.47, .06]]
    : [[-.5, .44], [-.32, -.24], [0, -.48], [.32, -.24], [.5, .44]];
  const L = isScr
    ? [[.5, .24], [.36, .48], [0, .52], [-.36, .48], [-.5, .24]]
    : [[.5, .44], [.28, .2], [0, .1], [-.28, .2], [-.5, .44]];
  const Up = U.map(([u, v]) => pt(u, v)), Lo = L.map(([u, v]) => pt(u, v));
  const D = isScr ? curve([...Up, ...Lo], [0, 4]) : curve([...Up, ...Lo.slice(1, -1)], [0, 4]);
  const cavC = mix(C.mouth, INK, .52), teethC = mix(C.white, C.s, .07);
  const th = sp.teethH / mh;
  const teethB = U.map(([u, v]) => pt(u, v + th * (isScr ? lerp(1, .88, Math.abs(u) * 2) : lerp(1, .75, Math.abs(u) * 2))));
  const teethT = U.map(([u, v]) => pt(u, v - .06));
  let ins = fillP(curve([...teethT, ...teethB.slice().reverse()], [0, 4, 5, 9]), teethC);
  if (!small) ins += strokeP(lineP(teethB.slice(1, 4)), C.whiteS, Math.max(1.0, li * .45), .75);
  if (sp.tongue) {
    const tCurve = curve([pt(-.44, .58), pt(-.34, .22), pt(-.12, .15), pt(0, .2), pt(.12, .15), pt(.34, .22), pt(.44, .58)], [0, 6]);
    ins += fillP(tCurve, sp.tongue)
      + fillP(curve([pt(-.44, .58), pt(-.32, .36), pt(0, .34), pt(.32, .36), pt(.44, .58)], [0, 4]), mix(sp.tongue, INK, .35), .45);
    if (!small) ins += strokeP(lineP([pt(0, .2), pt(0, .38)]), mix(sp.tongue, INK, .45), Math.max(1.1, li * .45), .65);
  }
  const lipOut = strokeP(lineP(Up.map((p, i) => [p[0], p[1] - .005 * k * (i === 2 ? 1.2 : .6)])), mix(C.lip, C.f, .35), Math.max(1.5, .007 * k), .55)
    + strokeP(lineP(Lo.map((p) => [p[0], p[1] + .007 * k])), C.s, Math.max(1.4, .0065 * k), .5);
  const outline = `<path d="${D}" fill="none" stroke="${INK}" stroke-width="${R1(Math.max(2.0, .0095 * k))}" stroke-linejoin="round"/>`;
  state.mouth = Pf([cx, cy]);
  if (o._fearMetrics) {
    const xL = isScr ? Lo[4] : Up[0], xR = isScr ? Lo[0] : Up[4];
    const yT = Up[2], yB = isScr ? Lo[2] : pt(0, .52);
    o._fearMetrics.mouthW = Math.hypot(xR[0] - xL[0], xR[1] - xL[1]);
    o._fearMetrics.mouthH = isScr ? Math.hypot(yB[0] - yT[0], yB[1] - yT[1]) : Math.hypot(pt(0, .52)[0] - Up[2][0], pt(0, .52)[1] - Up[2][1]);
    o._fearMetrics.teethH = Math.hypot(teethB[2][0] - Up[2][0], teethB[2][1] - Up[2][1]);
  }
  return lipOut + fillP(D, cavC) + clip(D, ins) + outline;
}

// ---------- Smooth brows: preserved for all expressions; steep (inner 30 px higher at k=443) for screaming/frightened
function jackBrows(env) {
  const { Pf, k, a, small, c, X, G, li, o } = env;
  if (a > 82) return "";
  const b = JACK_BROW, col = c.browC ?? INK, lift = X.open > 1 ? (X.open - 1) * .07 : 0;
  let out = "";
  for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) {
    if (side > 0 && a > 68) continue;
    const [cx, cy, baseW] = KIT.keyed(JACK_EYES[key], a);
    const f = baseW / JACK_EYES.eyeN[0][2] * lerp(1, .92, sm(20, 80, a));
    let oP, om, mP, mi, iTrim, iP;
    if (c.fear) {
      const yOut = cy - .094, dyIn = 30 / 443; // exact 30 px higher at inner end at k = 443
      const pX = (x, kn = 0) => cx - side * (x + kn * .018 * X.kn) * f;
      oP = [pX(b.o[0]), yOut];
      iTrim = [pX(b.i[0] * .84, 1), yOut - dyIn];
      iP = iTrim;
      mP = [pX(b.m[0]), yOut - dyIn * .54];
      om = [lerp(oP[0], mP[0], .5), lerp(oP[1], mP[1], .5) - .004];
      mi = [lerp(mP[0], iTrim[0], .5), lerp(mP[1], iTrim[1], .5) - .004];
      if (o._fearMetrics && side < 0) o._fearMetrics.browDy = (oP[1] - iTrim[1]) * k;
    } else {
      const pt = ([x, y], l, kn = 0) => [cx - side * (x + kn * .026 * X.kn) * f, cy + G.browY + y - l - lift - X.cheek * .004 + X.shut * .016];
      oP = pt(b.o, X.bo * 1.3); mP = pt(b.m, X.ba + (X.bi + X.bo) * .4); iP = pt(b.i, X.bi * 1.3, 1);
      om = pt([(b.o[0] + b.m[0]) / 2, (b.o[1] + b.m[1]) / 2 - .01], X.bo * .75 + X.ba * .7);
      mi = pt([(b.m[0] + b.i[0]) / 2, (b.m[1] + b.i[1]) / 2 - .002], X.bi * .75 + X.ba * .6, .5);
      iTrim = L2(iP, mi, .22);
    }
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

// ---------- Closed eyes (accepted & preserved)
function jackClosedEyes(env, state) {
  const { Pf, P, k, a, small, C, li, blink, o } = env;
  if (blink < .95 || a > 105) return "";
  const pEff = pBackOf(o.pitch), pB = sm(0, 1, pEff), sp = Math.sin(clamp(o.pitch ?? 0, -30, 30) * D2R) * .85;
  const fA = sm(10, 35, a), sa = Math.sin(a * D2R) / Math.sin(35 * D2R);
  const pt = (x, y) => P([x, y - sp * .35], .35);
  let out = "";
  const maxW = .01806 * k;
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
    const upV = (p, dy) => [p[0] + Math.sin((o.roll ?? 0) * D2R) * dy * k, p[1] - Math.cos((o.roll ?? 0) * D2R) * dy * k];
    out += fillP(curve([upV(p0, .005), upV(q1, .036), upV(pm, .048), upV(q3, .038), upV(p2, .008), q3, pm, q1], [0, 4]), C.s, .24);
    if (!small) out += strokeP(lineP([upV(q1, .034), upV(pm, .048), upV(q3, .035)]), C.line, Math.max(1.0, li * .48), .45);
    out += brush([p0, q1, pm, q3, p2], [.1, .82, 1.0, .82, .1].map((v) => v * maxW), INK);
    if (side < 0) state.eyeN = pm; else state.eyeF = pm;
  }
  return out;
}

// ---------- Soft sideburn-to-stubble transition hairs
function jackSoftSideburns(env) {
  const { FM, seenF, Pf, k, a, small, c, C } = env;
  if (a > 105 || small || k < 220) return "";
  const col = mix(c.hairPal.d, C.s, .34);
  let out = "";
  const specs = [[70, .14, .034, -1.2], [75, .15, .038, -.8], [67, .17, .032, -1.5], [73, .185, .034, -1.0], [77, .175, .032, -.4], [71, .21, .03, -1.0]];
  for (const g of [-1, 1]) {
    if (seenF(g * 68) < .08) continue;
    for (const [ph, y0, len, bend] of specs) {
      out += brush([Pf(FM(g * ph, y0, .008)), Pf(FM(g * (ph + bend * .55), y0 + len * .52, .008)), Pf(FM(g * (ph + bend), y0 + len, .008))], [.005, .0034, .0008].map((v) => v * k), col, .72);
    }
  }
  return out;
}

// ---------- Stubble (preserved)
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
  const seg = (p0, p1) => `M${R0(p0[0])} ${R0(p0[1])}L${R0(p1[0])} ${R0(p1[1])}`;
  const Lscale = tv ? 1.2 : 1.0, kThin = k < 220 ? .32 : 1;
  const rows = [
    { frac: -.14, n: Math.round((tv ? 62 : 58) * kThin), len: .048 * Lscale, heavy: 1 },
    { frac: .02, n: Math.round((tv ? 64 : 60) * kThin), len: .046 * Lscale, heavy: 1 },
    { frac: .18, n: Math.round((tv ? 62 : 58) * kThin), len: .044 * Lscale, heavy: 1 },
    { frac: .35, n: Math.round((tv ? 58 : 54) * kThin), len: .041 * Lscale, heavy: 1 },
    { frac: .54, n: Math.round((tv ? 54 : 50) * kThin), len: .037 * Lscale, heavy: 0 },
    { frac: .74, n: Math.round((tv ? 48 : 46) * kThin), len: .033 * Lscale, heavy: 0 },
    { frac: .94, n: Math.round((tv ? 42 : 38) * kThin), len: .028 * Lscale, heavy: 0 },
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
    const y0 = (c.fear === "screaming" ? .185 : .23) + .034 * (u * u) + (hash(i * 2.9 + 50) - .5) * .005;
    const y1 = y0 + (.024 * (tv ? 1.2 : 1)) * (.85 + .3 * hash(i * 6.1));
    dLip += seg(jPt(ph, y0, .015), jPt(ph + u * 2.2, y1, .016));
  }
  if (!c.fear) {
    for (let i = 0; i < 9; i++) {
      const u = (i / 8) * 2 - 1, ph = u * 11;
      if (seenF(ph) < .15) continue;
      const y0 = .34 + .005 * (u * u) + dj(.35), y1 = y0 + .027 * (1 - .25 * Math.abs(u));
      d += seg(jPt(ph, y0, .015), jPt(ph, y1, .016));
    }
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
  if (blink < .95 && !c.fear) {
    for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) {
      if (side > 0 && a > 68) continue;
      const [cx, cy, w, h] = env.K2(key), q = (u, v) => Pf([cx + side * u * w, cy + v * h]);
      out += fillP(curve([q(-.54, -.95), q(-.15, -1.18), q(.38, -.82), q(.18, -.32), q(-.48, -.3)], [0, 2]), C.s, .36)
        + fillP(curve([q(-.46, .32), q(-.04, .64), q(.44, .36), q(.32, .96), q(-.12, 1.1), q(-.44, .78)], [0, 2]), C.s, .26);
      if (!small) out += strokeP(lineP([q(-.38, .66), q(0, .92), q(.38, .58)]), C.line, Math.max(1.1, li * .72), .68);
    }
  }
  if (a < 65 && !c.fear) out += fillP(curve([[4, -.09], [16, -.06], [19, .08], [13, .19], [4, .18]].map(([p, y]) => Pf(FM(p, y))), [0, 3]), C.s, .34);
  if (seenF(-58) > .12) out += fillP(curve([[-74, .06], [-56, .16], [-44, .28], [-58, .38], [-76, .28]].map(([p, y]) => Pf(FM(p, y)))), C.s, .28);
  if (!c.fear) {
    const lipOp = blink >= .95 ? .22 : .5;
    out += fillP(curve([[-13, .332], [0, .348], [13, .332], [9, .368], [0, .378], [-9, .368]].map(([p, y]) => Pf(FM(p, y))), [0, 2]), C.s, lipOp)
      + (small || blink >= .95 ? "" : W2([[-10, .352], [0, .36], [10, .352]], .65, .65));
  }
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

const makeMarks = (state) => (env, W2) =>
  jackShadowsAndRim(env, W2) + jackSoftSideburns(env) + jackStubble(env)
  + jackFearEyes(env, state) + jackFearMouth(env, state) + jackClosedEyes(env, state) + jackBrows(env);

function buildCast(o, state) {
  const mode = o.mode ?? "morning", pal = moodPal(mode);
  const X = expression(o.expr ?? (mode === "tv" ? "asleep" : "warm"));
  const shutVal = clamp(Math.max(o.blink ?? 0, X.shut ?? 0));
  const fear = shutVal >= .95 ? null : fearOf(o.expr, X);
  const pEff = pBackOf(o.pitch);
  const c = {
    who: "jack", mode, fear, G: buildG(shutVal >= .95, pEff, fear), A: 0, old: 0, sk: 0, ear: 0, straight: 1,
    tones: { f: pal.skin.f, s: pal.skin.s, l: pal.skin.l }, iris: pal.iris, browA: 0, browC: pal.brow, browW: 1.0,
    hairPal: pal.hair, tvRim: o.tvRim !== undefined ? o.tvRim : (mode === "tv" ? pal.rim : null),
    hair: (env) => jackHair(env, state), marks: makeMarks(state),
  };
  return { c, X, shutVal, pEff };
}

export function castOf(o = {}) { return buildCast(o, {}).c; }

export const skinOf = (mode = "morning") => { const s = moodPal(mode).skin; return { f: s.f, s: s.s, l: s.l }; };

const ONE_EAR_FORM = `<defs><path id="[^"]+"[^>]*\\/><\\/defs><clipPath id="[^"]+"><use href="#[^"]+"\\/><\\/clipPath><use[^>]*\\/><g clip-path="url\\(#[^"]+\\)">(?:<use[^>]*\\/>|<path[^>]*\\/>)*<\\/g>`;
const EAR_DOT_RE = new RegExp(`(?:${ONE_EAR_FORM}){1,2}(?=<!--jf-->)`);

export function head(o = {}) {
  const state = {}, { c, X, shutVal, pEff } = buildCast(o, state);
  const res = BH.head({
    seed: 7, ...o, who: "jack", rim: null,
    blink: shutVal >= .95 ? 1 : o.blink,
    cast: c, X: shutVal >= .95 ? { ...X, shut: 1 } : X,
  });
  let front = res.front;
  const env = state.env;
  if (env) {
    if (env.a > 100) front = front.replace(/<!--jm-->(?:<path[^>]*\/>){4}/, "<!--jm-->");
    const jawOw = Math.max(2.4, .0113 * env.k);
    const oldSw = `stroke-width="${R1(env.lw * 2)}"`, newSw = `stroke-width="${R1(jawOw * 2)}"`;
    const jmIdx = front.indexOf("<!--jm-->");
    if (jmIdx >= 0 && env.a < 146) {
      const pre = front.slice(0, jmIdx), post = front.slice(jmIdx);
      let fixed = post.replace(oldSw, newSw);
      if (pEff > .15) fixed = fixed.replace(/(<g clip-path="url\(#[^"]+c\)"><use href="#[^"]+") x="[^"]*" y="[^"]*"/, "$1");
      front = pre + fixed;
    }
    // Cut br-heads zero-radius ear dot(s) right before <!--jf-->; real ears are already placed at <!--jm--> and <!--jf-->
    front = front.replace(EAR_DOT_RE, "");
    if (state.earAt) res.at.ear = state.earAt;
    if (state.nose) res.at.nose = state.nose;
    if ((shutVal >= .95 || c.fear) && state.eyeN) {
      res.at.eyeL = env.s > 0 ? state.eyeN : (state.eyeF ?? state.eyeN);
      res.at.eyeR = env.s > 0 ? (state.eyeF ?? state.eyeN) : state.eyeN;
    }
    if (c.fear && state.mouth) res.at.mouth = state.mouth;
  }
  front = front.replace("<!--jm-->", "").replace("<!--jf-->", "");
  return { back: res.back, front, at: res.at };
}

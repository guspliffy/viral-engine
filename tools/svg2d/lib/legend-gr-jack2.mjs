// The Green Ribbon: JACK'S HEAD (built on br-heads.mjs face engine).
// Exports: head, JACK_EXPR, JACK_MOODS, JACK_PAL, moodPal, castOf, skinOf
import * as GR from "./legend-gr-look.mjs";
import * as BH from "./folklore/cast/br-heads.mjs";

const { INK, lerp, clamp, hash, mix } = GR;
const { curve, fillP, oval, brush, brushD, sm, KIT, B0, BR_EXPR } = BH;
const { thin, clip, meanZ, MAN, nrm, wrap, L2 } = KIT;
const D2R = Math.PI / 180;
const R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };

export const blinkAt = BH.blinkAt;

// ONE set of colour constants for head and body across all 4 moods of this film (warm skin in all of them)
export const JACK_MOODS = {
  morning: {
    skin: { f: "#eba579", s: "#bf7852", l: "#f6c69e" },
    iris: "#432d21", brow: "#231512", rim: null,
    hair: { f: "#522d29", d: "#2c1917", l: "#7a4938" },
    shirt: { f: "#ead8be", d: "#bfa688", l: "#f6ead8", rim: null },
    trouser: { f: "#5c3b2c", d: "#392219", l: "#7d533f" },
    belt: { f: "#2d1a14", d: "#1a0f0c", l: "#4a2e23", buckle: "#c99c46" },
    sock: { f: "#3c2f2d", d: "#221a1a" },
    shoe: { f: "#3c2219", d: "#22120e", l: "#5e392b", sole: "#180f0d" },
    suit: { f: "#221e24", d: "#121016", l: "#3b3540", wet: null },
    ring: { f: "#d8a848", l: "#fae094", s: "#886020" },
    tie: { f: "#264632", d: "#162c1e", l: "#3b654a" },
  },
  tv: {
    skin: { f: "#c78e7b", s: "#926054", l: "#d9a998" },
    iris: "#3b261d", brow: "#211414", rim: "#8eb0d6",
    hair: { f: "#522d29", d: "#2b191a", l: "#76463b" },
    shirt: { f: "#b49f9c", d: "#6c5b6a", l: "#cec0c2", rim: "#8eb0d8" },
    trouser: { f: "#492c24", d: "#241413", l: "#684234" },
    belt: { f: "#291713", d: "#150c0b", l: "#422820", buckle: "#c29242" },
    sock: { f: "#3c3236", d: "#221b20" },
    shoe: { f: "#39221c", d: "#1f110f", l: "#5a362c", sole: "#150e0e" },
    suit: { f: "#211e26", d: "#100e16", l: "#3a3544", wet: null },
    ring: { f: "#d8a446", l: "#fae094", s: "#885d1e" },
    tie: { f: "#224835", d: "#122a1e", l: "#36694e" },
  },
  dinner: {
    skin: { f: "#e59d6e", s: "#b36c45", l: "#f6c192" },
    iris: "#422a1e", brow: "#231410", rim: "#f5ba6e",
    hair: { f: "#542c24", d: "#2c1714", l: "#7e4a34" },
    shirt: { f: "#e8cfa9", d: "#b4916a", l: "#f7e6c9", rim: "#f5c47c" },
    trouser: { f: "#5a3827", d: "#361f16", l: "#7b4f39" },
    belt: { f: "#2e1a13", d: "#1a0e0a", l: "#4b2c20", buckle: "#d4a044" },
    sock: { f: "#3b2c27", d: "#221816" },
    shoe: { f: "#3a2117", d: "#20110c", l: "#5b3626", sole: "#170e0b" },
    suit: { f: "#231e21", d: "#131013", l: "#3c3438", wet: null },
    ring: { f: "#dfa842", l: "#fbe294", s: "#8a5e1a" },
    tie: { f: "#25442e", d: "#152a1b", l: "#386244" },
  },
  road: {
    skin: { f: "#c89179", s: "#8e5d4e", l: "#ddb099" },
    iris: "#39251e", brow: "#201313", rim: "#c8d6e6",
    hair: { f: "#4a2926", d: "#251516", l: "#6e4238" },
    shirt: { f: "#d2c0b0", d: "#8a7870", l: "#ebe0d4", rim: "#d4dee8" },
    trouser: { f: "#27252d", d: "#131218", l: "#42404c" },
    belt: { f: "#1a171c", d: "#0e0c10", l: "#2e2a32", buckle: "#b89652" },
    sock: { f: "#222026", d: "#121016" },
    shoe: { f: "#201a1b", d: "#100d0e", l: "#3e363a", sole: "#0e0c0d" },
    suit: { f: "#2b2a32", d: "#15141c", l: "#4c4c5a", wet: "#a8b6c8" },
    ring: { f: "#d9a644", l: "#fae298", s: "#875c1c" },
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

const JACK_G = {
  ...MAN,
  skin: [
    full([[.18, -.35], [.268, -.255], [.288, -.11], [.282, .0], [.284, .085], [.272, .185], [.256, .275], [.232, .352], [.15, .448], [.076, .506], [0, .515]]),
    [[.254, -.31], [.328, -.25], [.344, -.13], [.32, -.02], [.334, .075], [.322, .17], [.308, .265], [.292, .344], [.264, .426], [.202, .494], [.108, .518], [-.048, .472], [-.172, .37], [-.21, .165], [-.194, -.06], [-.05, -.31]],
    [[.24, -.32], [.316, -.28], [.354, -.145], [.328, -.045], [.324, .075], [.328, .18], [.348, .244], [.33, .298], [.34, .356], [.33, .454], [.236, .514], [.078, .47], [-.042, .376], [-.076, .175], [-.048, -.05], [.06, -.32]],
    // Back-3/4 (yaw 130) & back (yaw 180) tucked strictly inside hair envelope so no see-through half circles protrude beside the neck from behind
    [[.16, -.34], [.20, -.2], [.20, -.08], [.19, .0], [.18, .05], [.16, .08], [.14, .10], [.12, .11], [.10, .11], [.08, .10], [.06, .08], [.05, .05], [.05, .0], [.06, -.08], [.08, -.18], [.12, -.34]],
    MAN.skin[4],
  ],
  ...JACK_EYES, nose: NULL_NOSE,
  mouth: [[0, .29, .128, .128], [.21, .292, .112, .076], [.326, .28, .092, .012], [.36, .282, .02, .01], [.3, .282, .02, .01]],
  lips: [.011, .021],
  ear: [[-.314, .108, .96], [-.258, .148, 1.08], [-.06, .095, 1.1], [.15, .09, 1.02], [.34, .09, .9]],
  earR: .084, browY: -.106, brow: NULL_BROW, irisR: .046, lash: .019, neckW: .154, RF: .325,
};
// When shut/blink >= 0.95: place dummy eyes outside face clip (y = -2) so br-heads draws zero tiny dark specks/lid slivers above closed eyes
const JACK_G_SHUT = {
  ...JACK_G,
  eyeN: JACK_EYES.eyeN.map(([x, , , , pr]) => [x, -2, 1e-4, 0, pr]),
  eyeF: JACK_EYES.eyeF.map(([x, , , , pr]) => [x, -2, 1e-4, 0, pr]),
  lash: 0,
};

const lineP = (P) => curve(P, [], false);
const strokeP = (d, c, w, op = 1) => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linecap="round"${op < 1 ? ` opacity="${R1(op)}"` : ""}/>` : "");

// ---------- Nose: one thin line on one side, never a thick black bar
function jackNose(env) {
  const { Pf, k, C, lw, li, small, lt, a, s, o } = env;
  if (a > 106) return "";
  const yaw = wrap(o.yaw ?? 0);
  const raw = s < 0
    ? KIT.keyed([JACK_NOSE_KEY[0].slice().reverse().map(([x, y]) => [-x, y]), ...JACK_NOSE_KEY.slice(1)], a)
    : KIT.keyed(JACK_NOSE_KEY, a);
  const P = raw.map(Pf), D = curve(P, [0, 8]);
  const rr = sm(-11, 3, yaw), far = s > 0 ? rr : 1 - rr, lite = 1 - sm(0, 26, a);

  let q = clip(D,
    fillP(D, C.f, sm(36, 56, a))
    + fillP(curve([L2(P[2], P[3], .22), P[3], P[4], P[5], P[6], L2(P[5], P[4], .36), L2(P[4], P[6], .32), L2(P[3], P[2], .32)], [0, 4]), C.s, .76)
    + (lt * s < 0 || a < 30 ? fillP(curve((far > .5 ? [P[8], P[7], P[6], P[5], L2(P[6], P[2], .3), L2(P[7], P[1], .32), L2(P[8], P[0], .35)] : [P[0], P[1], P[2], P[3], L2(P[2], P[6], .3), L2(P[1], P[7], .32), L2(P[0], P[8], .35)]), [0]), C.s, .42 * lite + .18) : "")
  );
  const tip = L2(P[6], P[2], .34);
  if (!small) {
    q += thin([L2(P[7], P[1], .4), L2(L2(P[7], P[6], .55), L2(P[1], P[2], .55), .36), L2(P[6], P[2], .4)], .012 * k, C.l, .75)
      + oval(tip[0], tip[1], .011 * k, .008 * k, C.l, .68);
    for (const [u, v] of [[.24, 1 - .45 * sm(30, 80, a)], [.76, 1 - sm(24, 52, a)]]) {
      const e = L2(P[3], P[5], u), z = .015 * k * v;
      if (z > 1) q += strokeP(lineP([[e[0] - z * .9, e[1] + .011 * k + z * .25], [e[0], e[1] + .004 * k], [e[0] + z * .9, e[1] + .011 * k + z * .25]]), mix(C.s, INK, .82), Math.max(1.2, li * 1.15), .92);
    }
  }
  const sidePts = far > .5 ? [P[8], P[7], P[6], P[5], P[4], P[3]] : [P[0], P[1], P[2], P[3], P[4], P[5]];
  const thinW = Math.max(1.4, Math.min(lw * .46, li * .92));
  return q + brush(sidePts, [.25, .82, .95, 1.05, .9, .22].map((v) => v * thinW * (a > 55 ? 1.15 : 1)), mix(INK, C.line, .15), .95);
}

// ---------- Jack's hair: Step 7 clean continuous overlapping waves from forehead over whole skull to nape & behind
const HEM_J = [[0, -.362], [20, -.36], [38, -.322], [56, -.205], [68, -.06], [80, .03], [98, .09], [124, .18], [154, .25], [180, .28]];
const taperProf = (n, w) => Array.from({ length: n }, (_, i) => {
  if (i === n - 1) return 0;
  const u = i / (n - 1);
  return w * lerp(.32, 1, sm(0, .28, u)) * (u > .38 ? Math.max(0, 1 - ((u - .38) / .62) ** 1.45) : 1);
});

function hairMass(env, locks, col) {
  if (!locks.length) return "";
  const { lw, li, k, small } = env, dk = mix(col.d, INK, .66), hi2 = mix(col.l, "#b47b5f", .38);
  const off = (P, ws, e, i0, i1) => P.slice(i0, i1).map((p, j) => { const n = nrm(P, j + i0); return [p[0] + n[0] * ws[j + i0] * e, p[1] + n[1] * ws[j + i0] * e]; });
  let s = "";
  locks.forEach(([P, ws, o = {}], idx) => {
    const N = P.length, W = Math.max(...ws);
    if (W < 2.2) return;
    const A = [], B = [];
    for (let i = 0; i < N - 1; i++) {
      const n = nrm(P, i);
      A.push([P[i][0] + n[0] * ws[i], P[i][1] + n[1] * ws[i]]);
      B.push([P[i][0] - n[0] * ws[i], P[i][1] - n[1] * ws[i]]);
    }
    const tip = P[N - 1], mid = N >> 1, aIsLower = A[mid][1] > B[mid][1];
    const loRail = aIsLower ? [...A, tip] : [...B, tip], hiRail = aIsLower ? [...B, tip] : [...A, tip], gLo = aIsLower ? 1 : -1;
    const D = curve([...A, tip, ...B.slice().reverse()], [N - 1]);
    const baseC = o.tone === "d" ? mix(col.f, col.d, .28) : o.tone === "l" ? mix(col.f, col.l, .2) : col.f;

    const shP = off(P, ws, .42 * gLo, 0, N);
    let inner = fillP(brushD(shP, ws.map((v) => v * .78)), col.d, .78);
    if (!(small && idx % 2)) {
      const dStr = lineP(off(P, ws, .66 * gLo, 0, N - 1)) + lineP(off(P, ws, .28 * gLo, 0, N - 1)) + lineP(off(P, ws, -.16 * gLo, 1, N - 1)) + lineP(off(P, ws, -.52 * gLo, 1, N - 1));
      const lStr = lineP(off(P, ws, -.46 * gLo, 0, N - 1)) + lineP(off(P, ws, -.04 * gLo, 1, N - 1)) + lineP(off(P, ws, .44 * gLo, 1, N - 1));
      const hStr = W > .018 * k ? lineP(off(P, ws, -.68 * gLo, 1, N - 2)) + lineP(off(P, ws, .14 * gLo, 1, N - 2)) : "";
      inner += strokeP(dStr, dk, Math.max(1.2, li * .92), .94)
        + strokeP(lStr, col.l, Math.max(1.3, .0088 * k), .92)
        + strokeP(hStr, hi2, Math.max(1.0, .0056 * k), .84);
    }
    const wLo = loRail.map((_, i) => { const u = i / (N - 1); return lw * 1.08 * lerp(.35, 1, sm(0, .2, u)) * lerp(1, .15, sm(.65, 1, u)); });
    const wHi = hiRail.map((_, i) => { const u = i / (N - 1); return lw * .45 * lerp(.25, 1, sm(0, .2, u)) * lerp(1, .09, sm(.65, 1, u)); });
    s += fillP(D, baseC) + clip(D, inner) + brush(loRail, wLo, INK) + brush(hiRail, wHi, INK);
  });
  return s;
}

function wavePts(env, { lon0, y0, dlon, dy, o0 = .03, o1 = .09, arch = 0, amp = 5, wv = .75, ph = 0, flare = 0, flipY = 0, bend = 0, late = 0, n = 10 }) {
  const { at3, k, lag, t } = env, asleep = env.X.shut > .5 ? 1 : 0;
  return Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    const wave = amp * Math.sin(ph + u * 6.283 * wv) * Math.sin(u * Math.PI);
    const rise = late ? u * u : Math.sin(u * 1.57);
    const out = lerp(o0, o1, rise) + flare * (u ** 1.7) + asleep * .055 * (u ** 1.4) * (lon0 < 20 ? 1 : .12);
    const y = y0 + dy * u - arch * Math.sin(u * Math.PI) + flipY * (u ** 2.4) + .003 * Math.sin(t * 1.3 + ph) * u * u;
    const p = at3(lon0 + dlon * u + wave + bend * (u ** 3.2), y, out);
    p[0] += lag * u * u * k;
    return p;
  });
}

function jackHair(env) {
  const { c, C, k, a, at3, tR, capOf, hemOf, form, small, li } = env;
  const col = c.hairPal, hem = hemOf(HEM_J), dk = mix(col.d, INK, .65);
  const out = { back: "", mid: "", front: "", top: "", shade: "" }, B = [], F = [], T = [];

  // Smooth under-cap with ZERO outline (ow = 0) and strands ending inside the hairline so there is NO dotted dark edge at forehead/temple!
  const cap = capOf(hem, .03);
  let capStr = "";
  const capN = small ? 10 : 20;
  for (let i = 0; i < capN; i++) {
    const lon = lerp(-165, 165, (i + .5) / capN);
    const P = [.08, .38, .68, .92].map((u) => at3(lon + 7 * Math.sin(u * 3 + i), lerp(-.47, hem(lon) - .03, u), .036));
    if (meanZ(P) > -.05) capStr += strokeP(lineP(P), i % 3 === 0 ? col.l : dk, li * (i % 3 === 0 ? .8 : .9), .72);
  }
  out.mid = `<path d="${capOf(hem, .02)}" fill="${col.d}"/>`;
  out.front = jackNose(env) + form(cap, col.f, col.d, .035, capStr, 0);
  // Smooth clean hairline shadow (no sawtooth / dotted edge!)
  out.shade = a < 100 ? fillP(curve([
    ...Array.from({ length: 11 }, (_, i) => { const th = clamp(lerp(-74, 74, i / 10), tR - 180, tR); return at3(th, hem(th) + .026, -.02); }),
    ...Array.from({ length: 11 }, (_, i) => at3(clamp(lerp(74, -74, i / 10), tR - 180, tR), -.42)),
  ], [0, 10, 11, 21]), C.s, .42) : "";

  const push = (spec, w0, layer = "auto", tone = "m") => {
    const P = wavePts(env, spec), ws = taperProf(P.length, w0 * k * (small ? 1.08 : 1)), z = meanZ(P.slice(1));
    const item = [z, [P, ws, { tone }]];
    if (layer === "top") T.push(item);
    else if (layer === "back" || (layer === "auto" && z < -.05)) B.push(item);
    else F.push(item);
  };

  // 1. Hair from behind (Point 5): TWO lush layers of LONG overlapping waves from crown down past the nape (no small plait rows, no bare skull below!)
  // Inner deeper layer reaching cleanly to y = +.32 across the entire nape
  for (let i = 0; i < 9; i++) {
    const lon = lerp(108, 252, i / 8), g = wrap(lon) < 0 ? -1 : 1;
    push({ lon0: lon, y0: -.36, dlon: g * 10, dy: .68 + .04 * (i % 2), o0: .032, o1: .072, amp: 8, wv: .7, ph: i * 1.15, bend: g * 7 }, .078, "auto", i % 2 ? "d" : "m");
  }
  // Outer overlapping long crown waves sweeping down over the inner layer to y = +.28
  for (let i = 0; i < 8; i++) {
    const lon = lerp(114, 246, i / 7), g = wrap(lon) < 0 ? -1 : 1;
    push({ lon0: lon, y0: -.49, dlon: g * 14, dy: .76 + .04 * ((i + 1) % 2), o0: .058, o1: .092, arch: .02, amp: 9, wv: .72, ph: i * 1.45 + .6, bend: g * 8 }, .082, "auto", i % 2 ? "l" : "m");
  }

  // 1b. Crown dome cover: flush overlapping waves sweeping directly over the north pole of the skull (eliminates bare brown patch from above and side strip without changing front silhouette)
  const domePt = (x0, z0, x1, z1, archY, wavX, ph, n = 9) => Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1), ux = lerp(x0, x1, u) + wavX * Math.sin(ph + u * 4.2) * Math.sin(u * Math.PI);
    const uz = lerp(z0, z1, u);
    const r2 = Math.min(.96, (ux / .405) ** 2 + ((uz + .05) / .45) ** 2);
    const y = -.006 - .492 * Math.sqrt(Math.max(.02, 1 - r2)) - archY * Math.sin(u * Math.PI);
    return env.P3(ux, y, uz);
  });
  for (const [x0, z0, x1, z1, ay, wx, ph, w0, tone] of [
    [.13, .14, -.26, -.28, .004, .026, .2, .082, "m"],
    [.11, .06, -.16, -.36, .005, .024, .9, .084, "l"],
    [.12, -.02, -.02, -.39, .005, .022, 1.6, .084, "m"],
    [.14, .10, .14, -.37, .004, .022, 2.3, .082, "d"],
    [.16, .12, .27, -.28, .004, .022, 3.0, .078, "l"],
    [.06, .16, -.28, -.16, .003, .024, 3.7, .076, "m"],
    [-.02, .12, -.24, -.32, .004, .022, 4.4, .078, "d"],
  ]) {
    const P = domePt(x0, z0, x1, z1, ay, wx, ph), ws = taperProf(P.length, w0 * k * (small ? 1.08 : 1)), z = meanZ(P.slice(1));
    const item = [z, [P, ws, { tone }]];
    if (z < -.08) B.push(item); else F.push(item);
  }

  // 2. Full-skull side sweep locks (Point 4): long overlapping locks running from forehead/crown back across the ENTIRE skull to the nape
  for (const g of [-1, 1]) {
    for (const l of [
      { lon0: g * 18, y0: -.49, dlon: g * 130, dy: .17, o0: .018, o1: .080, arch: .004, late: 1, amp: 5, wv: .65, ph: .3 + g, bend: g * 7, w: .078, tone: "l" },
      { lon0: g * 24, y0: -.46, dlon: g * 124, dy: .29, o0: .020, o1: .080, arch: .004, late: 1, amp: 5.5, wv: .68, ph: 1.1 + g, bend: g * 8, w: .076, tone: "m" },
      { lon0: g * 28, y0: -.42, dlon: g * 112, dy: .42, o0: .026, o1: .080, arch: .005, late: 1, amp: 6, wv: .7, ph: .8 + g, bend: g * 8, w: .076, tone: "l" },
      { lon0: g * 38, y0: -.36, dlon: g * 102, dy: .52, o0: .036, o1: .08, arch: .006, amp: 6.5, wv: .72, ph: 1.7 + g, bend: g * 7, w: .074, tone: "m" },
      { lon0: g * 50, y0: -.25, dlon: g * 88, dy: .50, o0: .04, o1: .074, arch: .008, amp: 6, wv: .7, ph: 2.5 + g, bend: g * 6, w: .068, tone: "d" },
      { lon0: g * 64, y0: -.12, dlon: g * 70, dy: .44, o0: .035, o1: .068, amp: 5, wv: .68, ph: .4 + g, bend: g * 5, w: .058, tone: "m" },
    ]) push(l, l.w, "auto", l.tone);
  }

  // 3. Crown crest & left swept waves: flush forehead profile (late: 1 keeps roots close in profile, no curled lump), identical front sweep & 2 pointed flicks
  for (const l of [
    { lon0: 34, y0: -.472, dlon: -80, dy: .095, o0: .018, o1: .122, arch: .004, late: 1, amp: 5, wv: .65, ph: .3, flare: .04, flipY: -.01, bend: -7, w: .074, tone: "l" },
    { lon0: 28, y0: -.435, dlon: -98, dy: .178, o0: .018, o1: .142, arch: .004, late: 1, amp: 6, wv: .7, ph: .9, flare: .14, flipY: -.05, bend: -12, w: .068, tone: "m" },
    { lon0: 14, y0: -.402, dlon: -112, dy: .245, o0: .018, o1: .152, arch: .004, late: 1, amp: 7, wv: .72, ph: 1.5, flare: .26, flipY: -.08, bend: -16, w: .058, tone: "l" },
    { lon0: -32, y0: -.30, dlon: -80, dy: .27, o0: .042, o1: .135, arch: .008, amp: 6, wv: .7, ph: 2.1, flare: .20, flipY: -.04, bend: -12, w: .052, tone: "m" },
    { lon0: -52, y0: -.19, dlon: -48, dy: .24, o0: .038, o1: .08, arch: .008, amp: 4.5, wv: .68, ph: 2.7, flare: .03, flipY: .01, bend: -6, w: .046, tone: "d" },
    { lon0: -92, y0: .07, dlon: -18, dy: .14, o0: .028, o1: .065, amp: 3.5, wv: .65, ph: 1.2, flare: .04, flipY: .02, bend: -6, w: .03, tone: "d" },
  ]) push(l, l.w, "auto", l.tone);

  // 4. Right side waves: interlocks cleanly at parting root (no bare brown triangle), close at left temple, over top half of left ear
  for (const l of [
    { lon0: 18, y0: -.442, dlon: 76, dy: .135, o0: .018, o1: .112, arch: .004, late: 1, amp: 5, wv: .65, ph: 2.1, flare: .05, flipY: -.01, bend: 6, w: .068, tone: "l" },
    { lon0: 30, y0: -.372, dlon: 72, dy: .252, o0: .022, o1: .108, arch: .005, late: 1, amp: 6, wv: .72, ph: 1.2, flare: .06, flipY: .0, bend: 8, w: .062, tone: "m" },
    { lon0: 56, y0: -.21, dlon: 42, dy: .25, o0: .038, o1: .08, arch: .008, amp: 4.5, wv: .68, ph: .4, flare: .03, flipY: .01, bend: 6, w: .046, tone: "d" },
    { lon0: 92, y0: .08, dlon: 14, dy: .13, o0: .028, o1: .062, amp: 3, wv: .65, ph: 1.9, flare: .03, flipY: .02, bend: 5, w: .028, tone: "d" },
  ]) push(l, l.w, "auto", l.tone);

  // 5. Foreground locks: high free forehead, parting root tucked flush so no curled lump in profile & no bare triangle at parting
  for (const l of [
    { lon0: 24, y0: -.446, dlon: -66, dy: .288, o0: .016, o1: .082, arch: .003, late: 1, amp: 5.5, wv: .8, ph: .4, flare: .03, bend: -9, w: .048, tone: "l" },
    { lon0: -24, y0: -.36, dlon: -42, dy: .30, o0: .032, o1: .08, arch: .008, amp: 4.5, wv: .75, ph: 1.5, flare: .02, bend: -7, w: .04, tone: "m" },
    { lon0: 22, y0: -.436, dlon: 46, dy: .148, o0: .016, o1: .082, arch: .003, late: 1, amp: 4, wv: .7, ph: 1.0, flare: .02, bend: 6, w: .048, tone: "m" },
  ]) {
    const P = wavePts(env, l);
    if (meanZ(P) > .02) T.push([meanZ(P), [P, taperProf(P.length, l.w * k), { tone: l.tone }]]);
  }

  const byZ = (arr) => arr.sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  if (a > 102) out.front += hairMass(env, byZ([...B, ...F]), col);
  else {
    out.mid += hairMass(env, byZ(B), { f: mix(col.f, col.d, .24), d: mix(col.d, INK, .2), l: mix(col.l, col.f, .3) });
    out.front += hairMass(env, byZ(F), col);
  }
  out.top += hairMass(env, byZ(T), col);
  return out;
}

// ---------- Smooth brows: ZERO spikes along upper edge; 4 crisp fine hairs at the INNER end only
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

// ---------- Closed eyes (blink/shut >= 0.95): ONE clean slanting line per eye, zero NaN
function jackClosedEyes(env) {
  const { Pf, k, a, small, C, li, blink } = env;
  if (blink < .95 || a > 105) return "";
  let out = "";
  for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) {
    if (side > 0 && a > 72) continue;
    const [cx, cy, w, h, pr] = KIT.keyed(JACK_EYES[key], a);
    const q = (u, v) => Pf([cx + side * u * w, cy + u * .032 + v * h]);
    out += fillP(curve([q(-.44, -.08), q(-.1, -.56), q(.32, -.4), q(.48, .02), q(.12, .12), q(-.3, .12)], [0, 3]), C.s, .3);
    out += brush([q(-.48 + .04 * pr, .04), q(-.16, .16), q(.16, .18), q(.52, .12)], [.2, 1.0, 1.05, .26].map((v) => v * .021 * k), INK);
    if (!small) {
      out += strokeP(lineP([q(-.36, -.44), q(.0, -.62), q(.36, -.36)]), C.line, Math.max(1.0, li * .55), .5);
      out += strokeP(lineP([q(-.28, .58), q(.06, .78), q(.38, .52)]), C.line, Math.max(1.0, li * .62), .6);
    }
  }
  return out;
}

// ---------- Soft short sideburn hairs strictly inside skin in front of each ear (Point 2: never bars or parallel strokes, ears free of bars!)
function jackSoftSideburns(env) {
  const { FM, seenF, Pf, k, a, small, c, C } = env;
  if (a > 105 || small) return "";
  const col = mix(c.hairPal.d, C.s, .32);
  let out = "";
  const specs = [
    [68, -.03, .034, -1.6], [73, -.01, .038, -.8], [66, .025, .03, -2.0],
    [72, .04, .034, -1.0], [77, .01, .032, -.4], [70, .075, .028, -1.2],
  ];
  for (const g of [-1, 1]) {
    if (seenF(g * 68) < .08) continue;
    for (let i = 0; i < specs.length; i++) {
      const [ph, y0, len, bend] = specs[i];
      const p0 = Pf(FM(g * ph, y0, .008));
      const p1 = Pf(FM(g * (ph + bend * .55), y0 + len * .52, .008));
      const p2 = Pf(FM(g * (ph + bend), y0 + len, .008));
      out += brush([p0, p1, p2], [.0052, .0036, .0008].map((v) => v * k), col, .74);
    }
  }
  return out;
}

// ---------- Stubble (longer & denser along jaw asleep, clean cheeks above)
function jackStubble(env) {
  const { FM, seenF, Pf, C, k, small, jaw, a, c } = env;
  if (a > 105) return "";
  const tv = c.mode === "tv", hairC = mix(C.s, INK, tv ? .82 : .78), washC = mix(C.s, "#3a2521", .42), dj = (y) => jaw * sm(.26, .46, y);
  const jawEdge = (ph) => lerp(.585, .21, (Math.abs(ph) / 84) ** 2.6);
  const bandH = (ph) => lerp(tv ? .27 : .22, tv ? .20 : .15, clamp(Math.abs(ph) / 82));
  const topBand = [], botBand = [];
  for (let i = 0; i <= 14; i++) {
    const ph = lerp(-82, 82, i / 14), yb = jawEdge(ph);
    topBand.push(Pf(FM(ph, yb - bandH(ph) + dj(yb - .08), .015)));
    botBand.push(Pf(FM(ph, yb + .06 + dj(yb), .02)));
  }
  let s = fillP(curve([...topBand, ...botBand.reverse()], [0, 14, 15, 29]), washC, .24);
  if (small) return s;

  let d = "", d2 = "", dLip = "";
  const seg = (p0, p1) => `M${R1(p0[0])} ${R1(p0[1])}L${R1(p1[0])} ${R1(p1[1])}`;
  const jPt = (ph, y, b) => { const p = FM(ph, y + dj(y), b); return Pf([p[0] + Math.sign(ph) * sm(16, 68, Math.abs(ph)) * sm(.24, .52, y) * .064, p[1]]); };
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
      const ph = lerp(-80, 80, (i + (r % 2) * .45) / (n + .5)) + (hash(i * 3.7 + r * 19) - .5) * 1.0;
      if (Math.abs(ph) > 81 || seenF(ph) < .05) continue;
      const yb = jawEdge(ph), y0 = yb - bandH(ph) * frac + (hash(i * 5.1 + r * 7) - .5) * .01;
      if (Math.abs(ph) > 54 && y0 < .14) continue;
      const y1 = y0 + len * (.84 + .32 * hash(i * 2.3 + r)), tilt = -Math.sign(ph) * sm(18, 78, Math.abs(ph)) * 1.8;
      const p0 = jPt(ph, y0, .012), p1 = jPt(ph + tilt, y1, .014);
      if (heavy) d += seg(p0, p1); else d2 += seg(p0, p1);
    }
  }
  const Nlip = tv ? 28 : 24;
  for (let i = 0; i < Nlip; i++) {
    const u = (i + .5) / Nlip * 2 - 1, ph = u * 32 + (hash(i * 4.3 + 91) - .5) * 1.0;
    if (seenF(ph) < .12) continue;
    const y0 = .23 + .034 * (u * u) + (hash(i * 2.9 + 50) - .5) * .005, y1 = y0 + (.024 * (tv ? 1.2 : 1)) * (.85 + .3 * hash(i * 6.1));
    dLip += seg(Pf(FM(ph, y0, .015)), Pf(FM(ph + u * 2.2, y1, .016)));
  }
  for (let i = 0; i < 9; i++) {
    const u = (i / 8) * 2 - 1, ph = u * 11;
    if (seenF(ph) < .15) continue;
    const y0 = .34 + .005 * (u * u) + dj(.35), y1 = y0 + .027 * (1 - .25 * Math.abs(u));
    d += seg(Pf(FM(ph, y0, .015)), Pf(FM(ph, y1, .016)));
  }
  const w1 = Math.max(1.2, .0058 * k), w2 = Math.max(1.0, .0046 * k);
  return s + `<path d="${d}" stroke="${hairC}" stroke-width="${R1(w1)}" stroke-linecap="round" opacity="${tv ? ".85" : ".92"}"/>`
    + `<path d="${d2}" stroke="${hairC}" stroke-width="${R1(w2)}" stroke-linecap="round" opacity="${tv ? ".72" : ".8"}"/>`
    + `<path d="${dLip}" stroke="${hairC}" stroke-width="${R1(w2)}" stroke-linecap="round" opacity="${tv ? ".86" : ".72"}"/>`;
}

// ---------- Hand-cut shadows + warm awake freckles + thin cold TV rim (ZERO skin grain!)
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
      if (!small) out += strokeP(lineP([q(-.38, .66), q(.0, .92), q(.38, .58)]), C.line, Math.max(1.1, li * .72), .68);
    }
  }
  const noseSh = [[4, -.09], [16, -.06], [19, .08], [13, .19], [4, .18]].map(([p, y]) => Pf(FM(p, y)));
  if (a < 65) out += fillP(curve(noseSh, [0, 3]), C.s, .34);
  const cheekSh = [[-74, .06], [-56, .16], [-44, .28], [-58, .38], [-76, .28]].map(([p, y]) => Pf(FM(p, y)));
  if (seenF(-58) > .12) out += fillP(curve(cheekSh), C.s, .28);
  const lipSh = [[-13, .332], [0, .348], [13, .332], [9, .368], [0, .378], [-9, .368]].map(([p, y]) => Pf(FM(p, y)));
  out += fillP(curve(lipSh, [0, 2]), C.s, .5) + (small ? "" : W2([[-10, .352], [0, .36], [10, .352]], .65, .65));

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

const jackMarks = (env, W2) => jackShadowsAndRim(env, W2) + jackSoftSideburns(env) + jackStubble(env) + jackClosedEyes(env) + jackBrows(env);

export function castOf(o = {}) {
  const mode = o.mode ?? "morning", pal = moodPal(mode);
  const X = expression(o.expr ?? (mode === "tv" ? "asleep" : "warm"));
  const shutVal = clamp(Math.max(o.blink ?? 0, X.shut ?? 0));
  return {
    who: "jack", mode, G: shutVal >= .95 ? JACK_G_SHUT : JACK_G, A: 0, old: 0, sk: 0, ear: 1, straight: 1,
    tones: { f: pal.skin.f, s: pal.skin.s, l: pal.skin.l }, iris: pal.iris, browA: 0, browC: pal.brow, browW: 1.0,
    hairPal: pal.hair, tvRim: o.tvRim !== undefined ? o.tvRim : (mode === "tv" ? pal.rim : null), hair: jackHair, marks: jackMarks,
  };
}

export const skinOf = (mode = "morning") => { const s = moodPal(mode).skin; return { f: s.f, s: s.s, l: s.l }; };

// Strip br-heads built-in back nape rectangle (4 paths right after H.mid when a > 100) since neck & collar now belong to the body
const stripBackNape = (front) => front.replace(/<!--jn0-->(?:<path[^>]*\/>){4}/, "");

export function head(o = {}) {
  const mode = o.mode ?? "morning";
  const X = expression(o.expr ?? (mode === "tv" ? "asleep" : "warm"));
  const shutVal = clamp(Math.max(o.blink ?? 0, X.shut ?? 0));
  const c = castOf(o);
  const origHair = c.hair;
  c.hair = (env) => { const h = origHair(env); if (env.a > 100) h.mid = (h.mid ?? "") + "<!--jn0-->"; return h; };
  const res = BH.head({
    seed: 7, ...o, who: "jack", rim: null,
    blink: shutVal >= .95 ? 1 : o.blink,
    cast: c, X: shutVal >= .95 ? { ...X, shut: 1 } : X,
  });
  let front = stripBackNape(res.front);
  if (shutVal >= .95) {
    const yaw = wrap(o.yaw ?? 0), s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), k = o.k ?? 300;
    const roll = (o.roll ?? 0) * D2R, cr = Math.cos(roll), sr = Math.sin(roll);
    const pt = ([ex, ey]) => [o.x + (ex * s * cr - ey * sr) * k, o.y + (ex * s * sr + ey * cr) * k];
    const eN = KIT.keyed(JACK_EYES.eyeN, a), eF = KIT.keyed(JACK_EYES.eyeF, a);
    res.at.eyeL = pt(s > 0 ? eN : eF);
    res.at.eyeR = pt(s > 0 ? eF : eN);
  }
  return { back: res.back, front, at: res.at };
}

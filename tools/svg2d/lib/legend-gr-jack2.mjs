// The Green Ribbon: JACK'S HEAD (built on br-heads.mjs face engine).
// Exports: head, JACK_EXPR, JACK_PAL, castOf, skinOf, neckCollarTie
import * as BR from "./legend-br-look.mjs";
import * as BH from "./folklore/cast/br-heads.mjs";

const { INK, lerp, clamp, hash, mix } = BR;
const { curve, fillP, oval, brush, brushD, sm, KIT, B0, BR_EXPR } = BH;
const { thin, clip, meanZ, tab, MAN, nrm, wrap, L2 } = KIT;
const D2R = Math.PI / 180;
const R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };

export const blinkAt = BH.blinkAt;

export const JACK_PAL = {
  warm: { f: "#eba579", s: "#bf7852", l: "#f6c69e", iris: "#432d21", brow: "#231512", hair: { f: "#522d29", d: "#2c1917", l: "#7a4938" } },
  tv: { f: "#c78e7b", s: "#926054", l: "#d9a998", iris: "#3b261d", brow: "#211414", rim: "#8eb0d6", hair: { f: "#522d29", d: "#2b191a", l: "#76463b" } },
  shirt: { f: "#ebd0b0", s: "#c7a180", l: "#f5e0c6" },
  shirtTv: { f: "#c7b1a6", s: "#967d76", l: "#d8c7be" },
  tie: { f: "#2d4230", s: "#1c2b1e", l: "#3b543f" },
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
    ...MAN.skin.slice(3),
  ],
  ...JACK_EYES, nose: NULL_NOSE,
  mouth: [[0, .29, .128, .128], [.21, .292, .112, .076], [.326, .28, .092, .012], [.36, .282, .02, .01], [.3, .282, .02, .01]],
  lips: [.011, .021],
  ear: [[-.314, .108, .96], [-.258, .148, 1.08], [-.06, .095, 1.1], [.15, .09, 1.02], [.34, .09, .9]],
  earR: .084, browY: -.106, brow: NULL_BROW, irisR: .046, lash: .019, neckW: .154, RF: .325,
};
// When shut/blink >= 0.95: keep non-zero width (1e-4, never 0 -> avoids 0/0 NaN in br-heads brow!) and lash: 0 so only jackClosedEyes draws
const JACK_G_SHUT = {
  ...JACK_G,
  eyeN: JACK_EYES.eyeN.map(([x, y, , , pr]) => [x, y, 1e-4, 0, pr]),
  eyeF: JACK_EYES.eyeF.map(([x, y, , , pr]) => [x, y, 1e-4, 0, pr]),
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

function wavePts(env, { lon0, y0, dlon, dy, o0 = .03, o1 = .09, arch = 0, amp = 5, wv = .75, ph = 0, flare = 0, flipY = 0, bend = 0, n = 10 }) {
  const { at3, k, lag, t } = env, asleep = env.X.shut > .5 ? 1 : 0;
  return Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    const wave = amp * Math.sin(ph + u * 6.283 * wv) * Math.sin(u * Math.PI);
    const out = lerp(o0, o1, Math.sin(u * 1.57)) + flare * (u ** 1.7) + asleep * .055 * (u ** 1.4) * (lon0 < 20 ? 1 : .12);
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

  // 2. Full-skull side sweep locks (Point 4): long overlapping locks running from forehead/crown back across the ENTIRE skull to the nape (zero bald side/crown patch!)
  for (const g of [-1, 1]) {
    for (const l of [
      { lon0: g * 16, y0: -.48, dlon: g * 132, dy: .16, o0: .062, o1: .088, arch: .015, amp: 5, wv: .65, ph: .3 + g, bend: g * 7, w: .078, tone: "l" },
      { lon0: g * 22, y0: -.45, dlon: g * 126, dy: .28, o0: .058, o1: .086, arch: .015, amp: 5.5, wv: .68, ph: 1.1 + g, bend: g * 8, w: .076, tone: "m" },
      { lon0: g * 28, y0: -.42, dlon: g * 112, dy: .42, o0: .054, o1: .084, arch: .012, amp: 6, wv: .7, ph: .8 + g, bend: g * 8, w: .076, tone: "l" },
      { lon0: g * 38, y0: -.36, dlon: g * 102, dy: .52, o0: .048, o1: .08, arch: .01, amp: 6.5, wv: .72, ph: 1.7 + g, bend: g * 7, w: .074, tone: "m" },
      { lon0: g * 50, y0: -.25, dlon: g * 88, dy: .50, o0: .04, o1: .074, arch: .008, amp: 6, wv: .7, ph: 2.5 + g, bend: g * 6, w: .068, tone: "d" },
      { lon0: g * 64, y0: -.12, dlon: g * 70, dy: .44, o0: .035, o1: .068, amp: 5, wv: .68, ph: .4 + g, bend: g * 5, w: .058, tone: "m" },
    ]) push(l, l.w, "auto", l.tone);
  }

  // 3. Crown crest & left swept waves: smooth crown arch (NO standing bow in side profile!), sleek over temples/upper ear, 2 pointed flicks into A2-A3
  for (const l of [
    { lon0: 32, y0: -.46, dlon: -78, dy: .08, o0: .068, o1: .125, arch: .018, amp: 5, wv: .65, ph: .3, flare: .04, flipY: -.01, bend: -7, w: .074, tone: "l" },
    { lon0: 26, y0: -.42, dlon: -96, dy: .16, o0: .068, o1: .145, arch: .018, amp: 6, wv: .7, ph: .9, flare: .14, flipY: -.05, bend: -12, w: .068, tone: "m" },
    { lon0: 10, y0: -.39, dlon: -108, dy: .23, o0: .065, o1: .155, arch: .016, amp: 7, wv: .72, ph: 1.5, flare: .26, flipY: -.08, bend: -16, w: .058, tone: "l" },
    { lon0: -32, y0: -.30, dlon: -80, dy: .27, o0: .052, o1: .135, arch: .012, amp: 6, wv: .7, ph: 2.1, flare: .20, flipY: -.04, bend: -12, w: .052, tone: "m" },
    { lon0: -52, y0: -.19, dlon: -48, dy: .24, o0: .038, o1: .08, arch: .008, amp: 4.5, wv: .68, ph: 2.7, flare: .03, flipY: .01, bend: -6, w: .046, tone: "d" },
    { lon0: -92, y0: .07, dlon: -18, dy: .14, o0: .028, o1: .065, amp: 3.5, wv: .65, ph: 1.2, flare: .04, flipY: .02, bend: -6, w: .03, tone: "d" },
  ]) push(l, l.w, "auto", l.tone);

  // 4. Right side waves: close at left temple, over top half of left ear, short at nape
  for (const l of [
    { lon0: 30, y0: -.44, dlon: 64, dy: .13, o0: .066, o1: .115, arch: .018, amp: 5, wv: .65, ph: 2.1, flare: .05, flipY: -.01, bend: 6, w: .066, tone: "l" },
    { lon0: 42, y0: -.36, dlon: 60, dy: .24, o0: .052, o1: .108, arch: .015, amp: 6, wv: .72, ph: 1.2, flare: .06, flipY: .0, bend: 8, w: .058, tone: "m" },
    { lon0: 56, y0: -.21, dlon: 42, dy: .25, o0: .038, o1: .08, arch: .008, amp: 4.5, wv: .68, ph: .4, flare: .03, flipY: .01, bend: 6, w: .046, tone: "d" },
    { lon0: 92, y0: .08, dlon: 14, dy: .13, o0: .028, o1: .062, amp: 3, wv: .65, ph: 1.9, flare: .03, flipY: .02, bend: 5, w: .028, tone: "d" },
  ]) push(l, l.w, "auto", l.tone);

  // 5. Foreground locks: high free forehead, swept cleanly back without standing up like a bow
  for (const l of [
    { lon0: 14, y0: -.44, dlon: -56, dy: .28, o0: .055, o1: .09, arch: .018, amp: 5.5, wv: .8, ph: .4, flare: .03, bend: -9, w: .045, tone: "l" },
    { lon0: -24, y0: -.36, dlon: -42, dy: .30, o0: .042, o1: .08, arch: .014, amp: 4.5, wv: .75, ph: 1.5, flare: .02, bend: -7, w: .04, tone: "m" },
    { lon0: 32, y0: -.43, dlon: 36, dy: .14, o0: .055, o1: .09, arch: .016, amp: 4, wv: .7, ph: 1.0, flare: .02, bend: 6, w: .045, tone: "m" },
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
    const [cx, cy] = env.K2(key);
    const baseW = KIT.keyed(JACK_EYES[key], a)[2];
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

  if (c.mode === "warm" && !small) {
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
  const mode = o.mode ?? "warm", pal = mode === "tv" ? JACK_PAL.tv : JACK_PAL.warm;
  const X = expression(o.expr ?? (mode === "tv" ? "asleep" : "warm"));
  const shutVal = clamp(Math.max(o.blink ?? 0, X.shut ?? 0));
  return {
    who: "jack", mode, G: shutVal >= .95 ? JACK_G_SHUT : JACK_G, A: 0, old: 0, sk: 0, ear: 1, straight: 1,
    tones: { f: pal.f, s: pal.s, l: pal.l }, iris: pal.iris, browA: 0, browC: pal.brow, browW: 1.0,
    hairPal: pal.hair, tvRim: o.tvRim !== undefined ? o.tvRim : (mode === "tv" ? pal.rim : null), hair: jackHair, marks: jackMarks,
  };
}

export const skinOf = (mode = "warm") => { const p = mode === "tv" ? JACK_PAL.tv : JACK_PAL.warm; return { f: p.f, s: p.s, l: p.l }; };

// ---------- Neck, normal low closed back collar (Point 6), front collar, and matt dark green tie
export function neckCollarTie(o = {}) {
  const mode = o.mode ?? "warm", pal = mode === "tv" ? JACK_PAL.tv : JACK_PAL.warm, sh = mode === "tv" ? JACK_PAL.shirtTv : JACK_PAL.shirt, tie = JACK_PAL.tie;
  const k = o.k ?? 300, yaw = wrap(o.yaw ?? 0), s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = clamp(o.pitch ?? 0, -30, 30);
  const roll = o.roll ?? 0, neckRoll = o.neckRoll ?? roll * .42, cr = Math.cos(neckRoll * D2R), sr = Math.sin(neckRoll * D2R);
  const hcr = Math.cos(roll * D2R), hsr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R) * .85;
  const lw = Math.max(3.2, .021 * k * lerp(1, .72, clamp((k - 350) / 400))), li = Math.max(1.4, .54 * lw), lt = (o.light ?? 1) >= 0 ? 1 : -1, small = k < 150;
  const ncx = tab([[0, 0], [40, -.035], [85, -.085], [130, -.035], [180, 0]], a);
  const pivotX = o.x + (ncx * s * hcr - .4 * hsr) * k, pivotY = o.y + (ncx * s * hsr + .4 * hcr) * k;
  const Np = (x, y) => [pivotX + (x * cr - y * sr) * k, pivotY + (x * sr + y * cr) * k];
  const shift = tab([[0, 0], [40, .06], [85, .13], [130, .06], [180, 0]], a) * s;
  const nw = lerp(.208, .178, sm(20, 85, a)), backView = a > 100, prof = sm(50, 90, a);

  const yTop = -.22 - sp * .06, yBot = .48;
  const neckD = curve([Np(-nw * .96, yTop), Np(-nw * .94, .06), Np(-nw * 1.0, .25), Np(-nw * 1.12, yBot), Np(nw * 1.12, yBot), Np(nw * 1.0, .25), Np(nw * .94, .06), Np(nw * .96, yTop)], [0, 3, 4, 7]);
  let neckIn = "";
  if (!backView) {
    const chinSh = curve([Np(-nw * 1.15, -.18), Np(nw * 1.15, -.18), Np(nw * 1.1, .06), Np(shift * .5 + nw * .42, .18 - sp * .12), Np(shift * .5, .23 - sp * .12), Np(shift * .5 - nw * .42, .18 - sp * .12), Np(-nw * 1.1, .06)], [0, 1]);
    neckIn += fillP(chinSh, mix(pal.s, INK, mode === "tv" ? .52 : .24), mode === "tv" ? .9 : .72);
    if (mode === "tv" && !small) {
      let hd = "";
      for (let i = 0; i < 24; i++) {
        const u = lerp(-.95, .98, i / 23), p0 = Np(u * nw, -.08 + .04 * (1 - u * u)), p1 = Np(u * nw - .045, .22 + .06 * (1 - u * u));
        hd += `M${R1(p0[0])} ${R1(p0[1])}L${R1(p1[0])} ${R1(p1[1])}`;
      }
      neckIn += `<path d="${hd}" stroke="${mix(pal.s, INK, .8)}" stroke-width="${R1(Math.max(1.2, li * .78))}" stroke-linecap="round" opacity=".82"/>`;
    }
    const sdPts = lt > 0
      ? [Np(-nw * 1.2, -.2), Np(-nw * .34, -.2), Np(-nw * .28, .18), Np(-nw * .44, .5), Np(-nw * 1.2, .5)]
      : [Np(nw * 1.2, -.2), Np(nw * .34, -.2), Np(nw * .28, .18), Np(nw * .44, .5), Np(nw * 1.2, .5)];
    neckIn += fillP(curve(sdPts, [0, 3, 4]), pal.s, .36);
    if (!small) {
      neckIn += strokeP(lineP([Np(-nw * .56, .14), Np(-nw * .44, .28), Np(-nw * .28, .42)]), mix(pal.s, INK, .45), li * .72, .48)
        + strokeP(lineP([Np(nw * .56, .14), Np(nw * .44, .28), Np(nw * .28, .42)]), mix(pal.s, INK, .45), li * .72, .48);
    }
    if (mode === "tv") {
      const rEdge = [Np(nw * .96, -.02), Np(nw * 1.0, .16), Np(nw * 1.06, .34), Np(nw * 1.12, .48)];
      neckIn += fillP(curve([...rEdge, ...rEdge.map(([x, y]) => [x - .038 * k, y]).reverse()], [0, 3, 4, 7]), pal.rim, .86);
    }
  } else {
    neckIn += fillP(curve([Np(-nw * 1.2, -.2), Np(nw * 1.2, -.2), Np(nw * 1.1, .02), Np(0, .08), Np(-nw * 1.1, .02)], [0, 1]), pal.s, .72);
    if (!small) neckIn += strokeP(lineP([Np(-nw * .35, .06), Np(-nw * .38, .22), Np(-nw * .42, .34)]) + lineP([Np(nw * .35, .06), Np(nw * .38, .22), Np(nw * .42, .34)]), mix(pal.s, INK, .42), li * .7, .45);
  }
  const neckSvg = `<path d="${neckD}" fill="${pal.f}" stroke="${INK}" stroke-width="${R1(lw * 1.15)}" stroke-linejoin="round"/>` + clip(neckD, neckIn);
  if (o.collar === false) return { under: backView ? "" : neckSvg, over: backView ? neckSvg : "" };

  const shW = lerp(.58, .44, prof);
  const shD = curve([Np(-nw * 1.18, .26), Np(-shW * .56, .42), Np(-shW, .6), Np(-shW * .94, .78), Np(0, .86), Np(shW * .94, .78), Np(shW, .6), Np(shW * .56, .42), Np(nw * 1.18, .26)], [2, 6]);
  let shIn = fillP(curve([Np(-shW, .56), Np(0, .48), Np(shW, .56), Np(shW, .92), Np(-shW, .92)]), sh.s, .24);
  if (!small) shIn += strokeP(lineP([Np(-shW * .58, .46), Np(-shW * .44, .6), Np(-shW * .34, .74)]) + lineP([Np(shW * .58, .46), Np(shW * .44, .6), Np(shW * .34, .74)]), mix(sh.s, INK, .38), li * .85, .58);
  const shirtSvg = `<path d="${shD}" fill="${sh.f}" stroke="${INK}" stroke-width="${R1(lw * 1.1)}" stroke-linejoin="round"/>` + clip(shD, shIn);

  if (backView) {
    // Normal low folded shirt collar (half as high as before: y = .16 -> .34), closed round the neck, covering br-heads nape seam cleanly
    const cleanNape = curve([Np(-nw * 1.04, -.06), Np(nw * 1.04, -.06), Np(nw * 1.06, .24), Np(-nw * 1.06, .24)], [0, 1, 2, 3]);
    const cleanNapeSvg = `<path d="${cleanNape}" fill="${pal.f}"/>`
      + fillP(curve([Np(-nw * 1.04, -.06), Np(nw * 1.04, -.06), Np(nw * 1.04, .06), Np(0, .10), Np(-nw * 1.04, .06)]), pal.s, .52)
      + strokeP(lineP([Np(-nw * 1.04, -.06), Np(-nw * 1.06, .22)]) + lineP([Np(nw * 1.04, -.06), Np(nw * 1.06, .22)]), INK, lw * 1.12);
    const cb = curve([Np(-nw * 1.14, .17), Np(-nw * .5, .20), Np(0, .21), Np(nw * .5, .20), Np(nw * 1.14, .17), Np(nw * 1.32, .33), Np(nw * .6, .375), Np(0, .385), Np(-nw * .6, .375), Np(-nw * 1.32, .33)], [0, 4, 5, 9]);
    const cbSh = fillP(curve([Np(-nw * 1.32, .28), Np(0, .32), Np(nw * 1.32, .28), Np(nw * 1.36, .42), Np(-nw * 1.36, .42)]), sh.s, .46);
    const seam = strokeP(lineP([Np(-nw * 1.08, .245), Np(0, .28), Np(nw * 1.08, .245)]), mix(sh.s, INK, .45), li * .78, .62);
    return { under: neckSvg, over: cleanNapeSvg + shirtSvg + `<path d="${cb}" fill="${sh.f}" stroke="${INK}" stroke-width="${R1(lw * 1.05)}" stroke-linejoin="round"/>` + clip(cb, cbSh + seam) };
  }

  const kx = shift * .95, tieW = lerp(.095, .058, prof);
  const tieBand = curve([Np(-nw * .96, .34), Np(kx, .45), Np(nw * .96, .34), Np(nw * .96, .45), Np(kx, .56), Np(-nw * .96, .45)], [0, 2, 3, 5]);
  const blade = curve([Np(kx - tieW * .66, .58), Np(kx + tieW * .66, .58), Np(kx + tieW * 1.05, .9), Np(kx - tieW * 1.05, .9)], [0, 1, 2, 3]);
  const knot = curve([Np(kx - tieW * .96, .44), Np(kx, .425), Np(kx + tieW * .96, .44), Np(kx + tieW * .78, .6), Np(kx, .635), Np(kx - tieW * .78, .6)], [0, 2, 3, 5]);
  const knotIn = fillP(curve([Np(kx, .42), Np(kx + tieW * 1.1, .42), Np(kx + tieW, .65), Np(kx + tieW * .14, .65)]), tie.s, .58)
    + (small ? "" : strokeP(lineP([Np(kx - tieW * .42, .47), Np(kx - tieW * .25, .58)]), tie.l, li * .78, .5) + strokeP(lineP([Np(kx + tieW * .18, .48), Np(kx + tieW * .08, .6)]), mix(tie.s, INK, .45), li * .75, .62));
  const bladeIn = fillP(curve([Np(kx + tieW * .15, .57), Np(kx + tieW * 1.1, .57), Np(kx + tieW * 1.1, .92), Np(kx + tieW * .22, .92)]), tie.s, .56)
    + (small ? "" : strokeP(lineP([Np(kx - tieW * .28, .62), Np(kx - tieW * .35, .84)]), tie.l, li * .78, .45));
  const tieSvg = `<path d="${tieBand}" fill="${tie.s}" stroke="${INK}" stroke-width="${R1(lw * .85)}" stroke-linejoin="round"/>`
    + `<path d="${blade}" fill="${tie.f}" stroke="${INK}" stroke-width="${R1(lw * 1.0)}" stroke-linejoin="round"/>` + clip(blade, bladeIn)
    + `<path d="${knot}" fill="${tie.f}" stroke="${INK}" stroke-width="${R1(lw * 1.05)}" stroke-linejoin="round"/>` + clip(knot, knotIn);

  const drawFlap = (side) => {
    const d = curve([Np(side * nw * 1.04, .18), Np(side * nw * .96, .34), Np(kx + side * tieW * .84, .46), Np(kx + side * tieW * 1.9, .7), Np(side * nw * 1.62, .44)], [0, 2, 3, 4]);
    const shP = [Np(side * nw * 1.05, .26), Np(kx + side * tieW * .95, .48), Np(kx + side * tieW * 1.9, .7), Np(side * nw * 1.35, .45)];
    return `<path d="${d}" fill="${sh.f}" stroke="${INK}" stroke-width="${R1(lw * 1.08)}" stroke-linejoin="round"/>`
      + clip(d, fillP(curve(shP), sh.s, .42) + (small ? "" : strokeP(lineP([Np(side * nw * 1.15, .28), Np(side * nw * 1.36, .48)]), mix(sh.s, INK, .38), li * .72, .52)));
  };
  const showFarFlap = a < 74;
  return { under: shirtSvg + neckSvg + tieSvg + (s > 0 ? drawFlap(-1) + (showFarFlap ? drawFlap(1) : "") : drawFlap(1) + (showFarFlap ? drawFlap(-1) : "")), over: "" };
}

export function head(o = {}) {
  const mode = o.mode ?? "warm";
  const X = expression(o.expr ?? (mode === "tv" ? "asleep" : "warm"));
  const shutVal = clamp(Math.max(o.blink ?? 0, X.shut ?? 0));
  const res = BH.head({
    seed: 7, ...o, who: "jack", rim: null,
    blink: shutVal >= .95 ? 1 : o.blink,
    cast: castOf(o), X: shutVal >= .95 ? { ...X, shut: 1 } : X,
  });
  if (o.neck === false) return res;
  const nc = neckCollarTie(o);
  return { back: res.back + nc.under, front: res.front + nc.over, at: res.at };
}

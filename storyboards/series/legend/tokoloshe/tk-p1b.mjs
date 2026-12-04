// The Tokoloshe board, PART 1b: shots 7-12 (21.40-36.00 at 1x). Typed from SHOT-SPEC.md lines 245-388; numbers are the spec's, nothing chosen here. Contract: header of tk.mjs.
// MISSING fallbacks: M2 (girl lying seen from the foot) = `whisper` pose seated at the pillow; M3 (ladle tween) = TS bucket hung -> pour crossfade. Caption splits + y are the one free thing.
export const shots = [];
const push = (s) => shots.push(s);
const cap = (y, ph, o = {}) => ({ x: 540, y, width: 940, ph, ...o });
const eo = (v) => 1 - (1 - Math.max(0, Math.min(1, v))) ** 2;
// the eye pair with a closing lid (TC.eyes blinks by itself on the clock only): bl 1 closed .. 0 open  (copied from wip-p1 eyesLid)
const eyesLid = (K, c, st, bl) => {
  const gap = st.gap ?? 330, disc = st.disc ?? 44, M = K.LK.M;
  let s = K.TC.eyes(c, { ...st, blink: false }, K.T);
  if (bl > 0) [-1, 1].forEach((sd, i) => { const ex = c.x + sd * gap / 2, ey = c.y + (i ? 3 : 0);
    s += `<ellipse cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" rx="${(disc * 0.62).toFixed(1)}" ry="${Math.max(1.5, disc * 0.62 * bl).toFixed(1)}" fill="${M.socket}"/>`; });
  return s;
};
// the hanging foot of the UNDER views: k 0 hang .. 1 up (the lib's asleep_foot curl 1 ignores k: R leg lerped to the L leg's tuck)
const footPose = (K, k, t) => {
  const hang = K.TP.pose("girl", "asleep_foot", t, { k: 0, curl: 1 }), up = { ...hang, legs: { ...hang.legs, R: hang.legs.L } };
  return K.mixPose(hang, up, k);
};
// place the figure so a joint lands on a page point (from the pose's own joints, never by eye)
const putFoot = (K, ch, p, a0, where) => {
  const j0 = K.TP.joints(ch, p, { ...a0, x: 0, y: 0 }), LG = j0.R.legs.R, q = where.toe ? j0.R.px(LG.toe) : j0.Jp[where.joint ?? "ankleR"];
  return { ...a0, x: where.x - q[0], y: where.y - q[1] };
};
const ph = (label) => (u, x) => x.K.hold(label);
// shot 7
// ====================================================================== SHOT 7   21.40-25.40  (TS UNDER MOON .3 bricksOut 1; foot slides down 23.80-24.60; eyes open 24.90)
const FOOT7 = { x: 600, y: 380 };   // spec: the hanging ankle ~(600,380); placed from the pose's own joints
const s7 = (u, x) => {
  const { K } = x, E = K.E, T = x.t;
  const r = K.lay(K.TS, "UNDER", { state: "MOON", threat: 0.3, bricksOut: 1, t: K.clamp(u / 4) });
  const ch = K.TP.girl({ light: "MOON", t: T }), up = 1 - E((T - 23.80) / 0.80), p = footPose(K, up, T);
  const a0 = { u: 20, owner: "girl-asleep_foot", flip: true, rot: -90 }, at = putFoot(K, ch, footPose(K, 0, 0), a0, FOOT7);
  const bl = T < 24.90 ? 1 : 1 - K.lin((T - 24.90) / 0.10), pu = 0.6 * (1 - K.lin((T - 24.90) / 0.40));   // blink 1 -> 0 in 3 frames; the pupils narrow by 25.30
  const eyes = eyesLid(K, { x: 760, y: 1000 }, { gap: 300, disc: 40, socket: 80, vis: 0.15, halo: 0.25, look: [-10, -20], pupil: pu }, bl);
  return K.page(r.back + r.moon + r.front + eyes + K.TP.drawFigure(ch, p, at) + r.light + K.fin());   // foot + eyes in front of the rail: the foot hangs over the near side of the mattress edge, so both eyes stay readable
};
push({ id: "7", at: 21.40, end: 25.40, fn: s7, cap: cap(430, "Now one corner stood low...|and her foot slid over the edge."),
  cam: (u, x) => { const w = x.K.lin(u / 4.0); return { z: 1.00 + 0.25 * w, cx: 540 + 120 * w, cy: 700 }; } });
// shot 8
push({ id: "8a", at: 25.40, end: 26.90, fn: ph("8a"), cap: null, cam: (u) => ({ z: 1.15 + 0.02 * u / 1.5, cx: 600, cy: 1000 }) });
push({ id: "8b", at: 26.90, end: 28.00, fn: ph("8b"), cap: null, cam: (u, x) => { const w = x.K.lin(u / 1.1); return { z: 1.00 + 0.06 * w, cx: 500 + 120 * w, cy: 1280 }; } });
// shot 9
push({ id: "9", at: 28.00, end: 30.10, fn: ph("9"), cap: cap(430, "First,|it drank."),
  cam: (u, x) => { const w = x.K.lin(u / 2.1); return { z: 1.00 + 0.10 * w, cx: 640 + 40 * w, cy: 1000 - 140 * w }; } });
// shot 10
push({ id: "10", at: 30.10, end: 31.90, fn: ph("10"), cap: cap(430, "Then it came|back for her."),
  cam: (u, x) => { const w = x.K.lin(u / 1.8); return { z: 1.00 + 0.22 * w, cx: 700 - 440 * w, cy: 1280 - 50 * w }; } });
// shot 11
push({ id: "11", at: 31.90, end: 33.10, fn: ph("11"), cap: null, cam: (u, x) => ({ z: 1.00 + 0.03 * x.K.E((u - 0.70) / 0.50), cx: 420, cy: 1300 }) });
// shot 12
push({ id: "12a", at: 33.10, end: 34.20, fn: ph("12a"), cap: cap(430, "Gogo..."), cam: (u) => ({ z: 1.10 + 0.022 * u / 1.1, cx: 450, cy: 1320 }) });
push({ id: "12b", at: 34.20, end: 35.20, fn: ph("12b"), cap: cap(430, "Her gogo|didn't move."), cam: (u, x) => ({ z: 1.00 + 0.06 * x.K.lin(u / 1.0), cx: 540, cy: 960 }) });
push({ id: "12c", at: 35.20, end: 36.00, fn: ph("12c"), cap: null, cam: () => ({ z: 1.00, cx: 440, cy: 1300 }) });

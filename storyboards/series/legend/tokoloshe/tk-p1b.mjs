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
// prints that are born by T: TC.prints draws every pt it gets, so the pts / born lists are cut to the ones already born
const printsAt = (K, st, T) => { const n = st.born.filter((b) => T >= b).length; return n ? K.TC.prints({ ...st, pts: st.pts.slice(0, n), born: st.born.slice(0, n) }, T) : ""; };

// ====================================================================== SHOT 8a / 8b   25.40-26.90 / 26.90-28.00
const P8A = { pts: [[560, 1180, 95], [600, 1260, 95], [565, 1340, 95], [605, 1420, 95], [590, 1500, 95]], k: 14, squash: 0.5, born: [25.50, 25.80, 26.10, 26.40, 26.40] };
const s8a = (u, x) => {
  const { K } = x, T = x.t;
  const r = K.lay(K.TS, "UNDER", { state: "MOON", threat: 0.45, bricksOut: 1, t: K.clamp((T - 21.40) / 4) });
  const ch = K.TP.girl({ light: "MOON", t: T }), tw = T < 26.40 ? 0 : T < 26.60 ? 0.08 * K.lin((T - 26.40) / 0.20) : T < 26.80 ? 0.08 * (1 - K.lin((T - 26.60) / 0.20)) : 0;   // 26.40-26.80 the toes twitch k 0 -> .08 -> 0
  const p = footPose(K, tw, T), a0 = { u: 20, owner: "girl-asleep_foot", flip: true, rot: -90 }, at = putFoot(K, ch, footPose(K, 0, 0), a0, FOOT7);
  return K.page(r.back + r.moon + printsAt(K, P8A, T) + r.front + K.TP.drawFigure(ch, p, at) + r.light + K.fin());
};
push({ id: "8a", at: 25.40, end: 26.90, fn: s8a, cap: null, cam: (u) => ({ z: 1.15 + 0.0230 * u / 1.5, cx: 600, cy: 1000 }) });
const P8B = { pts: [[230, 1300, 0], [380, 1290, 0], [530, 1305, 0], [680, 1290, 0]], k: 14, squash: 0.5, born: [26.95, 27.20, 27.45, 27.70], drag: true };
const s8b = (u, x) => {
  const { K } = x, T = x.t;
  const r = K.lay(K.TS, "FLOOR", { state: "MOON", threat: 0.45, prints: 0 });
  return K.page(r.back + r.moon + printsAt(K, P8B, T) + r.front + r.light + K.fin());
};
push({ id: "8b", at: 26.90, end: 28.00, fn: s8b, cap: null, cam: (u, x) => { const w = x.K.lin(u / 1.1); return { z: 1.00 + 0.06 * w, cx: 500 + 120 * w, cy: 1280 }; } });

// ====================================================================== SHOT 9   28.00-30.10  (TS BUCKET MOON .5, rings 1; M3 fallback: the hung ladle crossfades into the poured one)
const s9 = (u, x) => {
  const { K } = x, T = x.t, E = K.E, TC = K.TC;
  const r0 = K.lay(K.TS, "BUCKET", { state: "MOON", threat: 0.5, rings: 1, pour: 0 }), r1 = K.lay(K.TS, "BUCKET", { state: "MOON", threat: 0.5, rings: 1, pour: 1 });
  const g = E((T - 28.50) / 0.40), stream = T >= 28.90 && T < 29.70;   // 28.50-28.90 the ladle tips (crossfade); 28.90-29.70 the stream; 29.70 it stops, the ladle hangs tipped
  // pour layer: the whole layer while the stream runs; else two clips that leave out the stream column (x 922-942)
  const pour = stream ? r1.back : K.clip("c9a", [0, 0, 922, 1920], r1.back) + K.clip("c9b", [942, 0, 1080, 1920], r1.back);
  // the stream end bulges on each gulp (29.20, 29.55): a bead swells at the stream's end (932.6, 838)
  const gu = [29.20, 29.55].reduce((m, t0) => Math.max(m, T >= t0 && T < t0 + 0.2 ? Math.sin(Math.PI * (T - t0) / 0.2) : 0), 0);
  const bulge = stream && gu > 0 ? `<ellipse cx="932.5" cy="840" rx="${(4 + 5 * gu).toFixed(1)}" ry="${(5 + 6 * gu).toFixed(1)}" fill="${K.LK.M.bead}" opacity=".85"/>` : "";
  return K.page(r0.back + r0.moon + (g > 0 ? `<g opacity="${g.toFixed(3)}">${pour}</g>` : "") + printsAt(K, { pts: [[300, 1600, 0], [470, 1585, 0]], k: 19, squash: 0.5, born: [0, 0] }, T) + bulge + r0.front + r0.light + K.fin());
};
push({ id: "9", at: 28.00, end: 30.10, fn: s9, cap: cap(430, "First,|it drank."),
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

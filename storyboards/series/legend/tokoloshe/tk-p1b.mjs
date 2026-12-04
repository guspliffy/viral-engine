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
  const eyes = eyesLid(K, { x: 760, y: 1000 }, { gap: 300, disc: 52, socket: 100, vis: 0.9, halo: 0.45, look: [-10, -20], pupil: pu }, bl);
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
// ====================================================================== SHOT 10   30.10-31.90  (TS FLOOR MOON .5; six fast prints to the low corner; the 8b prints stay)
const P10 = { pts: [[1000, 1330, 180], [820, 1320, 180], [640, 1310, 180], [460, 1290, 180], [290, 1270, 180], [200, 1255, 180]], k: 14, squash: 0.5, born: [30.20, 30.42, 30.64, 30.86, 31.08, 31.30] };
const s10 = (u, x) => {
  const { K } = x, T = x.t;
  const r = K.lay(K.TS, "FLOOR", { state: "MOON", threat: 0.5, prints: 0 });
  return K.page(r.back + r.moon + printsAt(K, { ...P8B, born: [0, 0, 0, 0] }, T) + printsAt(K, P10, T) + r.front + r.light + K.fin());
};
push({ id: "10", at: 30.10, end: 31.90, fn: s10, cap: cap(430, "Then it came|back for her."),
  cam: (u, x) => { const w = x.K.lin(u / 1.8); return { z: 1.00 + 0.22 * w, cx: 700 - 440 * w, cy: 1280 - 50 * w }; } });

// ====================================================================== SHOTS 11 / 12a / 12c   TS BEDTOP MOON .6: the dent (TC.dent) + the girl (M2 fallback: `whisper` seated at the pillow)
// a TP figure whose head is registered as a face (page px) for the caption check
const faceOf = (K, ch, p, at, r) => { const j = K.TP.joints(ch, p, at).Jp; K.face(j.head[0], j.head[1], r ?? 13.8 * at.u); };
const bedtop = (x, o) => {
  const { K } = x, T = x.t, E = K.E;
  const r = K.lay(K.TS, "BEDTOP", { state: "MOON", threat: 0.6, t: K.clamp((T - 31.90) / 4) });
  K.LK.mood(0.6); K.TP.resetIds?.();
  const ch = K.TP.girl({ light: "MOON", t: T }), p = K.TP.pose("girl", "whisper", T, { expr: o.expr, ...(o.lookAt ? {} : {}) }); if (o.lookAt) p.lookAt = o.lookAt;
  // the spec's {x 476, y 1810, u 6} = floor point under the hips (seatY 87 u -> pelvis y 1288, on the mattress at the pillow); the whisper pose carries rot -40, which swings the hips off that point,
  // so the figure is placed from the pose's own joints: the PELVIS lands on (gx, gy - 87 * 6)
  const a0 = { x: 0, y: 0, u: 6, yaw: o.yaw, owner: "girl-whisper" }, pv = K.TP.joints(ch, p, a0).Jp.pelvis, at = { ...a0, x: o.gx - pv[0], y: o.gy - 87 * 6 - pv[1] };
  faceOf(K, ch, p, at);
  const rock = o.rock ?? 0;
  // the legs go UNDER the blanket: a convex mound around hem -> knees -> ankles -> toes (from the pose's own joints), filled with the bed's own back layer lifted 26 px, outlined on top
  const J = K.TP.joints(ch, p, at).Jp, ext = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  const pts = []; for (const s of ["L", "R"]) { const kn = J["knee" + s], an = J["ankle" + s], hp = J["hip" + s]; for (const q of [ext(hp, kn, 0.55), kn, an, ext(kn, an, 1.55)]) pts.push([q[0], q[1] - 48], [q[0], q[1] + 38], [q[0] + 30, q[1] - 10]); }
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o2, a, b) => (a[0] - o2[0]) * (b[1] - o2[1]) - (a[1] - o2[1]) * (b[0] - o2[0]), lo = [], up = [];
  for (const q of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...pts].reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  const hull = [...lo.slice(0, -1), ...up.slice(0, -1)], hd = "M" + hull.map((q) => q[0].toFixed(1) + " " + q[1].toFixed(1)).join("L") + "Z";
  const Mc = K.LK.M, mound = `<path d="${hd}" fill="${Mc.blanketG}" stroke="${Mc.ink}" stroke-width="4" stroke-linejoin="round" opacity=".97"/><path d="${hd}" fill="none" stroke="${Mc.blanketGT}" stroke-width="22" stroke-linejoin="round" opacity=".5" transform="translate(0 14)" clip-path="url(#mound${o.id})"/><defs><clipPath id="mound${o.id}"><path d="${hd}"/></clipPath></defs>`;
  return K.page(`<g transform="translate(0 ${rock.toFixed(2)})">${r.back + r.moon}<g opacity="${(o.dentA ?? 1).toFixed(3)}">${K.TC.dent({ x: o.dx, y: o.dy, k: 11, squash: 0.55, t0: 31.95, fists: o.fists !== false, tail: false }, T)}</g>${K.TP.drawFigure(ch, p, at)}${mound}${r.front}</g>` + r.light + K.fin());
};
const s11 = (u, x) => {
  const { K } = x, T = x.t, E = K.E;
  const sink = E((T - 31.95) / 0.35), op = E((T - 32.60) / 0.20);   // the dent sinks 31.95-32.30; the eyes snap open 32.60-32.80 (open 0 -> 1.2), head lifts 8 px
  const rock = T >= 31.95 && T < 32.30 ? 6 * Math.sin(Math.PI * (T - 31.95) / 0.35) * (1 - (T - 31.95) / 0.35) : 0;   // the bed rocks 6 px
  return bedtop(x, { id: "11", expr: { open: 1.2 * op, brow: 0.8 }, gx: 476, gy: 1810 - 8 * op, yaw: 0, dx: 273, dy: 1398, dentA: sink, rock });
};
push({ id: "11", at: 31.90, end: 33.10, fn: s11, cap: null, cam: (u, x) => ({ z: 1.00 + 0.03 * x.K.E((u - 0.70) / 0.50), cx: 420, cy: 1300 }) });
const GOGO_LOOK = [2700, 1649];   // A.gogoHead, off-frame right
const s12a = (u, x) => {
  const { K } = x, T = x.t, E = K.E, w = E(u / 1.10);
  return bedtop(x, { id: "12a", expr: { open: 1.2, brow: 0.9, talk: T >= 33.20 && T < 33.51 ? 0.6 : 0 }, lookAt: GOGO_LOOK, gx: 476 + 6 * E((T - 33.20) / 0.30), gy: 1802, yaw: 40,
    dx: K.lerp(273, 360, w), dy: K.lerp(1398, 1340, w) });
};
push({ id: "12a", at: 33.10, end: 34.20, fn: s12a, cap: cap(430, "Gogo..."), cam: (u) => ({ z: 1.10 + 0.022 * u / 1.1, cx: 450, cy: 1320 }) });
// ====================================================================== SHOT 12b   34.20-35.20  (TG GOGO MOON .6 bricksOut 0, crop [500,760,1080,1791] by the camera; gogo asleep, head right at the pillow, u 4.4)
const G12 = (x) => { const { K } = x, T = x.t, r = K.lay(K.TG, "GOGO", { state: "MOON", threat: 0.6, bricksOut: 0 });
  const ch = K.TP.gogo({ light: "MOON", t: T }), p = K.TP.pose("gogo", "asleep", T, {}), a0 = { x: 0, y: r.A.top, u: 4.4, rot: 90, owner: "gogo-asleep" };
  const h0 = K.TP.joints(ch, p, a0).Jp.head, at = { ...a0, x: (r.A.pillow[0] + r.A.pillow[1]) / 2 - h0[0] };   // head right, at the pillow centre (from the pose's own head joint)
  return { r, ch, p, at, head: K.TP.joints(ch, p, at).Jp.head }; };
const s12b = (u, x) => {
  const { K } = x, g = G12(x);
  K.face(g.head[0], g.head[1], 13.8 * 4.4);
  return K.page(g.r.back + g.r.moon + K.TP.drawFigure(g.ch, g.p, g.at) + g.r.front + g.r.light + K.fin());
};
push({ id: "12b", at: 34.20, end: 35.20, fn: s12b, cap: cap(430, "Her gogo|didn't move."),
  cam: (u, x) => { const w = x.K.lin(u / 1.0), c = { z: 1080 / 580, cx: 790, cy: 1275.5 }, h = G12(x).head;   // the crop box [500,760,1080,1791]; the push 1.00 -> 1.06 drifts the centre 40 % toward gogo's face
    return { z: c.z * (1 + 0.06 * w), cx: c.cx + (h[0] - c.cx) * 0.4 * w, cy: c.cy + (h[1] - c.cy) * 0.4 * w }; } });
const s12c = (u, x) => {
  const { K } = x, T = x.t, E = K.E, w = E(u / 0.80);
  return bedtop(x, { id: "12c", expr: { open: 1.2, brow: 0.9, talk: T >= 35.30 && T < 35.70 ? 0.3 : 0 }, lookAt: GOGO_LOOK, gx: 482, gy: 1802, yaw: 40, dx: K.lerp(360, 430, w), dy: K.lerp(1340, 1290, w) });
};
push({ id: "12c", at: 35.20, end: 36.00, fn: s12c, cap: cap(430), cam: () => ({ z: 1.00, cx: 440, cy: 1300 }) });
// shot 12

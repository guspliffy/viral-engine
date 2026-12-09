// The Tokoloshe board, PART 1: shots 1-12 (0.00-36.00 at 1x; posted 0.00-33.33). Typed from SHOT-SPEC.md lines 64-383 (+ MISSING M1-M4); D1-D7 win.
// Shot object contract + the kit K: header of tk.mjs. Every shot fn gets (u, x), u = seconds into the framing, x.K = kit, x.t = T (1x time).
// MISSING fallbacks used here: M1 (4b marks) = TC.prints rotated, M2 (lying seen along the bed) = the specced seated fallbacks, M3 (ladle tween) = crossfade, M4 = the 12a/12b/12c split.
// Own helpers only: nothing is chosen here that the spec did not decide (caption splits + caption y are the one free thing: the spec blocks have no CAP line).
export const shots = [];
const push = (s) => shots.push(s);
const PI = Math.PI;
const eo = (v) => 1 - (1 - Math.max(0, Math.min(1, v))) ** 2;   // ease-out
const ei = (v) => Math.max(0, Math.min(1, v)) ** 2;               // ease-in
const cap = (y, ph, o = {}) => ({ x: 540, y, width: 940, ph, ...o });
// a TP figure whose head is registered as a face (page px) for the caption check
const faceOf = (K, ch, p, at, r) => { const j = K.TP.joints(ch, p, at).Jp; K.face(j.head[0], j.head[1], r ?? 13.8 * at.u); };
// the eye pair with a closing lid (TC.eyes blinks by itself on the clock only): bl 1 closed .. 0 open
const eyesLid = (K, c, st, bl) => {
  const gap = st.gap ?? 330, disc = st.disc ?? 44, M = K.LK.M;
  let s = K.TC.eyes(c, { ...st, blink: false }, K.T);
  if (bl > 0) [-1, 1].forEach((sd, i) => { const ex = c.x + sd * gap / 2, ey = c.y + (i ? 3 : 0);
    s += `<ellipse cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" rx="${(disc * 0.62).toFixed(1)}" ry="${Math.max(1.5, disc * 0.62 * bl).toFixed(1)}" fill="${M.socket}"/>`; });
  return s;
};
// the hanging foot of the UNDER views: asleep_foot {k, curl 1}; k 0 hang -> k 1 pulled up
const footPose = (K, k, t) => K.TP.pose("girl", "asleep_foot", t, { k, curl: 1 });   // the lib's curl 1 now honours k (3fc4579): 0 = hanging, 1 = tucked
// place the figure so a joint lands on a page point (D3's method: from the pose's own joints, never by eye)
const putFoot = (K, ch, p, a0, where) => {
  const j0 = K.TP.joints(ch, p, { ...a0, x: 0, y: 0 }), LG = j0.R.legs.R, q = where.toe ? j0.R.px(LG.toe) : j0.Jp[where.joint ?? "ankleR"];
  return { ...a0, x: where.x - q[0], y: where.y - q[1] };
};

// ====================================================================== SHOT 1   0.00-2.30  (D3: frame 0 = hFrame0; the arm unfolds to the same final pose, claws CG under the toes)
const ARM_END = { e: [81, -166], w: [253, -296] }, ARM_ST = { k: 21, rot: -62, th: 1 };
const s1 = (u, x) => {
  const { K } = x, E = K.E, lin = K.lin;
  const f = K.frame0Parts({ threat: 0.45, quiet: true });
  // end spread .7 / curl .15: the final wrist is shifted so the middle claw tip lands exactly CG under the toe (D3), as the frame-0 arm does
  const tipEnd = K.TC.handTip({ x: f.ac.x + ARM_END.w[0], y: f.ac.y + ARM_END.w[1] }, { ...ARM_ST, spread: 0.7, curl: 0.15 }), d = [f.toe[0] - tipEnd[0], f.toe[1] + 45 - tipEnd[1]];
  const e = E((u - 0.4) / 1.5);   // 0.40-1.90 the arm unfolds
  const W0 = [40, -120], E0 = [ARM_END.e[0] * 40 / ARM_END.w[0], ARM_END.e[1] * -120 / ARM_END.w[1]];   // 0.00-0.40 only the claw tips show above the black: wrist = emergence + (40,-120); elbow scaled with it
  const pts = [[K.lerp(E0[0], ARM_END.e[0] + d[0] * 0.5, e), K.lerp(E0[1], ARM_END.e[1] + d[1] * 0.5, e)], [K.lerp(W0[0], ARM_END.w[0] + d[0], e), K.lerp(W0[1], ARM_END.w[1] + d[1], e)]];
  const spread = K.lerp(0.3, 0.7, e);
  const curl = u < 1.9 ? K.lerp(0.3, 0.1, e) : u < 2.1 ? K.lerp(0.1, 0.35, E((u - 1.9) / 0.2)) : K.lerp(0.35, 0.15, E((u - 2.1) / 0.2));   // 1.90-2.30 one flex, 0.1 -> .35 -> .15
  const arm = K.TC.arm0(f.ac, { ...f.st, pts, spread, curl, glint: 1, owner: "tok" }, x.t);
  faceOf(K, f.ch, f.p, f.at);
  return K.page(f.r.back + f.r.moon + arm + f.G() + f.r.front + f.hang() + f.r.light + K.fin());
};
push({ id: "1", at: 0.00, end: 2.30, fn: s1, cap: cap(1690, "Never let your foot|hang off the bed.", { x: 700, width: 700 }),
  cam: (u, x) => { const w = x.K.lin(u / 2.30); return { z: 1.0 + 0.10 * w, cx: 400 - 70 * w, cy: 1100 + 50 * w }; } });

// ====================================================================== SHOT 2a / 2b   2.30-4.00 / 4.00-5.60   (TS UNDER NIGHT .45; eyes + hand; the foot hangs from the hem)
const FOOT2 = { x: 600, y: 380 };   // spec: the hanging ankle at ~(600,380), below the hem; placed from the pose's own joints
const s2 = (u, x) => {
  const { K } = x, E = K.E, T = x.t, TC = K.TC;
  const r = K.lay(K.TS, "UNDER", { state: "NIGHT", threat: 0.45, bricksOut: 0 });
  const ch = K.TP.girl({ light: "NIGHT", t: T }), up = E((T - 4.90) / 0.40), p = footPose(K, up, T);
  const a0 = { u: 20, owner: "girl-asleep_foot", flip: true, rot: -90 }, at = putFoot(K, ch, footPose(K, 0, 0), a0, FOOT2);
  const j = K.TP.joints(ch, p, at), LG = j.R.legs.R, toe = j.R.px(LG.toe);
  // eyes: closed (lid 1) until 2.70, then open in 3 frames; pupils track up 12 px over 2.70-4.00; the hand rises 900 -> 820 in 2a
  const bl = T < 2.70 ? 1 : 1 - K.lin((T - 2.70) / 0.1), look = [0, -12 * K.lin((T - 2.70) / 1.30)];
  const eyes = eyesLid(K, { x: 540, y: 1150 }, { gap: 330, disc: 44, socket: 88, vis: 1, halo: 0.25, look }, bl);
  // hand: 2a wrist y 900 -> 820 (E); 2b 4.00-4.90 fingers stretch spread .4 -> .8, claw tip to 30 px under her toe; 5.30-5.60 the claws snap shut on air
  const st0 = { k: 20, rot: -90, hk: 1, glint: 1, vis: 1, owner: "tok" };
  const w2a = [640, K.lerp(900, 820, E((T - 2.30) / 1.70))], se = E((T - 4.00) / 0.90), spread = K.lerp(0.4, 0.8, se);
  const curl = T < 5.30 ? K.lerp(0.3, 0.1, se) : K.lerp(0.1, 0.9, K.lin((T - 5.30) / 0.10));
  const jh = K.TP.joints(ch, footPose(K, 0, T), at), toeH = jh.R.px(jh.R.legs.R.toe);   // the HANGING toe: the claws aim at it even after the foot has been pulled up
  const tip820 = TC.handTip({ x: 640, y: 820 }, { ...st0, spread: 0.8, curl: 0.1 }), wEnd = [640 + (toeH[0] - tip820[0]), 820 + (toeH[1] + 30 - tip820[1])];
  const w = T < 4.00 ? w2a : [K.lerp(640, wEnd[0], se), K.lerp(820, wEnd[1], se)];
  const hand = TC.hand({ x: w[0], y: w[1] }, { ...st0, spread, curl }, T);
  faceOf(K, ch, p, at);
  return K.page(r.back + r.moon + eyes + r.front + K.clip("clfoot2", [0, r.A.hemTop, 1080, 1920], K.TP.drawFigure(ch, p, at)) + hand + r.light + K.fin());   // the leg hangs in FRONT of the rail (spec CHECK: over the hem, not through the rail)
};
push({ id: "2a", at: 2.30, end: 4.00, fn: s2, cap: cap(1690, "In South Africa...|the Tokoloshe|is under it."),
  cam: (u) => ({ z: 1.00 + 0.08 * u / 1.70, cx: 540 + 20 * u / 1.70, cy: 900 - 40 * u / 1.70 }) });
push({ id: "2b", at: 4.00, end: 5.60, fn: s2, cap: cap(1690),
  cam: (u) => ({ z: 1.30 + 0.08 * u / 1.60, cx: 620, cy: 700 - 40 * u / 1.60 }) });

// ====================================================================== SHOT 3   5.60-8.10  (TS LEGS NIGHT .45; the creature jumps once at the mattress edge, silhouette vis .5)
const jolt = (u, t0, px, fr = 4) => (u >= t0 && u < t0 + fr / 30 ? px * (1 - (u - t0) * 30 / fr) : 0);   // n-frame decaying jolt (px down on screen)
const JUMP = { x: 760, y: 1800, k: 19, view: "side", facing: -1, vis: 0.5, wet: 1, rim: "moon", light: 1, shadow: true };
const s3 = (u, x) => {
  const { K } = x, E = K.E, T = x.t, TC = K.TC;
  const r = K.lay(K.TS, "LEGS", { state: "NIGHT", threat: 0.45, bricksOut: 0 });
  K.LK.mood(0.45); TC.resetIds();
  // 6.10 springs: lift 0 -> max (the pose's own 10 u) 6.10-6.45 ease-out; hangs to 6.75; falls back to 7.20 (ease-in); crouched beside the stack 7.20-8.10
  const up = eo((T - 6.10) / 0.35), down = ei((T - 6.75) / 0.45), lift = 10 * up * (1 - down);
  const air = T >= 6.10 && T < 7.20, slap = K.lin((T - 6.45) / 0.1);
  const hands = air ? { n: { spread: T < 6.75 ? slap : 1 - 0.4 * K.lin((T - 6.75) / 0.2), curl: T >= 6.75 ? 0.6 : 0.3 }, f: { curl: T >= 6.75 ? 0.6 : 0.3 } } : undefined;
  const body = air ? TC.body("jump", { ...JUMP, lift, look: [0, -15], hands }, T)
    : TC.body("crouch", { ...JUMP, look: [0, T < 6.10 ? -15 : -20] }, T);
  return K.page(r.back + r.moon + r.front + body + r.light + K.fin());
};
push({ id: "3", at: 5.60, end: 8.10, fn: s3, cap: cap(1690, "That's why they put|their beds on bricks."),
  cam: (u, x) => ({ z: 1.06, cx: 540, cy: 600 + 500 * x.K.E(u / 0.50) - jolt(u, 0.85, 10) }) });   // z 1.06: the clamp's smallest z that still lets cy move (906 -> 1014)

// ====================================================================== SHOT 4a   8.10-10.80  (TS MOUTH NIGHT .6: head + hand + stone; the stone is swallowed, then only drips)
const s4a = (u, x) => {
  const { K } = x, E = K.E, T = x.t, TC = K.TC, lin = K.lin;
  const r = K.lay(K.TS, "MOUTH", { state: "NIGHT", threat: 0.6 });
  K.LK.mood(0.6); TC.resetIds();
  // hand: wrist (760,520) -> (700,760) over 8.10-8.60 (E); 8.91 the claws open (spread .2 -> .7, curl .5 -> .1 in 4 frames); 9.63-10.30 reveal 1 -> 0 (wrist first)
  const we = E((T - 8.10) / 0.50), w = { x: K.lerp(760, 700, we), y: K.lerp(520, 760, we) }, op = lin((T - 8.91) / (4 / 30));
  const hst = { k: 25, rot: 100, spread: K.lerp(0.2, 0.7, op), curl: K.lerp(0.5, 0.1, op), glint: 1, reveal: 1 - E((T - 9.63) / 0.67), owner: "tok" };
  const tip = TC.handTip(w, { ...hst, reveal: 1 });
  // the stone (175 px, 25 px/u) rides the claws (palm (0,-2.7) u at the claw tip), then falls 180 px in 4 frames from 8.91 and is gone when the mouth shuts at 9.05
  const fall = lin((T - 8.91) / (4 / 30)) * 180, stone = T < 9.05 ? K.TS.prop("stone", tip[0], tip[1] + 2.7 * 25 + fall, 25, { wet: 1, glint: 1, state: "night" }) : "";
  const mouth = T < 9.05 ? 1 : 1 - lin((T - 9.05) / 0.10);
  const gulp = T < 9.05 ? -1 : lin((T - 9.05) / 0.60), vis = 1 - E((T - 9.63) / 0.67);
  const head = TC.head({ x: 600, y: 1150 }, { k: 28, yaw: 22, facing: -1, mouth, gulp, wet: 1, vis, owner: "tok" }, T);
  const hand = vis > 0 ? TC.hand(w, hst, T) : "";
  return K.page(r.back + r.moon + head + stone + hand + r.front + r.light + K.fin());
};
push({ id: "4a", at: 8.10, end: 10.80, fn: s4a, cap: cap(1690, "It swallows a stone|and vanishes.|Whoever it reaches...|never wakes up."),
  cam: (u) => ({ z: 1.00 + 0.10 * u / 2.70, cx: 640, cy: 900 + 60 * u / 2.70 }) });

// ====================================================================== SHOT 4b   10.80-13.80  (TS FRAME0 NIGHT .6: foot pulled up; drops from empty air; wet marks climb toward her)
const MARK0 = [330, 1000], MARK1 = [820, 860];   // spec: 6 marks, one per 0.45 s from 10.80, (330,1000) -> (820,860); M1 fallback = TC.prints rotated -90 (claws up), squash 1, k 9.3
const s4b = (u, x) => {
  const { K } = x, T = x.t, TC = K.TC;
  const f = K.frame0Parts({ threat: 0.6, noArm: true, quiet: true }), p = footPose(K, 1, T);
  K.LK.mood(0.6); TC.resetIds();
  const G = K.TP.drawFigure(f.ch, p, f.at);
  const drops = TC.body("crouch", { x: 330, y: 1700, k: 9.3, view: "side", facing: 1, vis: 0, wet: 1 }, T);
  const born = [0, 1, 2, 3, 4, 5].map((i) => 10.80 + 0.248 * i), n = born.filter((b) => b <= T).length;   // 6 marks, the last born at 12.04 (spec: stop at 12.04; 5 gaps of 0.248 s)
  const pts = born.map((_, i) => [K.lerp(MARK0[0], MARK1[0], i / 5), K.lerp(MARK0[1], MARK1[1], i / 5), -90]);
  const marks = n ? TC.prints({ pts: pts.slice(0, n), k: 9.3, squash: 1, born: born.slice(0, n), drag: false }, T).replaceAll(K.LK.M.prints, K.LK.M.underBedT).replaceAll(K.LK.M.printsT, K.LK.M.underBed) : "";   // X-P1b: the print blue read as blue blobs on the cream sheet: the look's dark wet (underBed) colour instead
  if (T >= 12.3) faceOf(K, f.ch, p, f.at);   // the pan (z 1.6 -> 1.45) has her head off-screen until ~12.3: registered only while it is in view (FACE_EDGE)
  return K.page(f.r.back + f.r.moon + G + f.r.front + K.clip("clhang4", [0, 960, 1080, 1500], G) + marks + drops + f.r.light + K.fin());
};
push({ id: "4b", at: 10.80, end: 13.80, fn: s4b, cap: cap(1690),
  cam: (u, x) => u < 2.40 ? { z: 1.60 - 0.15 * x.K.lin(u / 2.40), cx: 330 + 490 * x.K.lin(u / 2.40), cy: 1000 - 120 * x.K.lin(u / 2.40) }
    : { z: 1.45 + 0.07 * (u - 2.40) / 0.60, cx: 820, cy: 880 } });

// ====================================================================== SHOT 5a   13.80-16.40  (TS WIDE NIGHT .1: she cannot sleep, fans her face; gogo asleep)
// M2 fallback (lying seen along the bed): the lying figure is drawn in its own side view, then mapped by ONE affine onto the bed's axis (soles -> head, projected with the WIDE camera copied from the lib),
// so the body foreshortens along the bed instead of a flat scale(1,.5). WIDE camera = sets lib mkCam({ x 232, y 440, h 140, aim [182,0], f 700, y0 900 }).
const wideP = (X, Y, Z) => { const c = { x: 232, y: 440, h: 140, aim: [182, 0], f: 700, y0: 900 }, dx = c.aim[0] - c.x, dy = c.aim[1] - c.y, L = Math.hypot(dx, dy), F = [dx / L, dy / L], R = [-F[1], F[0]];
  const a = X - c.x, b = Y - c.y, d = Math.max(a * F[0] + b * F[1], 4), l = a * R[0] + b * R[1], s = c.f / d; return [540 + l * s, c.y0 - (Z - c.h) * s, s]; };
const laid = (svgOf, from, to, len, u) => { const A = wideP(...from), B = wideP(...to), sm = (A[2] + B[2]) / 2, ax = (B[0] - A[0]) / (len * u), ay = (B[1] - A[1]) / (len * u);
  return `<g transform="matrix(${ax.toFixed(5)} ${ay.toFixed(5)} 0 ${(sm / u).toFixed(5)} ${A[0].toFixed(1)} ${A[1].toFixed(1)})">${svgOf()}</g>`; };
const s5a = (u, x) => {
  const { K } = x, E = K.E, T = x.t, TP = K.TP;
  const r = K.lay(K.TS, "WIDE", { state: "NIGHT", threat: 0.1, shutter: "shut", lampWick: "low" });
  K.LK.mood(0.1); TP.resetIds();
  const turn = E((T - 13.80) / 0.40), U = 2.8;
  const chG = TP.girl({ light: "NIGHT", t: T }), pG = TP.pose("girl", "fan", T, { t: T });
  pG.expr = { ...(pG.expr ?? {}), lookY: -0.6 };
  const aG = { x: 0, y: 0, u: U, owner: "girl-fan", rot: 90, yaw: K.lerp(0, 90, turn) };
  const chO = TP.gogo({ light: "NIGHT", t: T }), pO = TP.pose("gogo", "asleep", T, {}), aO = { x: 0, y: 0, u: U, owner: "gogo-asleep", rot: 90, yaw: 90 };
  const girl = laid(() => TP.drawFigure(chG, pG, aG), [75, 272, 86], [75, 140, 86], 132, U);   // soles at the bed's foot (near the lens), head at the pillow (far)
  const O = r.A.gogoBed, gogo = `<g transform="matrix(0.45 0 0 0.5 ${(O[0] - 90).toFixed(1)} ${(O[1] - 6).toFixed(1)})">${TP.drawFigure(chO, pO, aO)}</g>`;   // her bed runs into the lens: the exact axis collapses her to a sliver, so the spec's flat fallback (scale .5 about the soles, shortened .45 across) at A.gogoBed
  return K.page(r.back + r.moon + girl + gogo + r.front + r.light + K.fin());
};
push({ id: "5a", at: 13.80, end: 16.40, fn: s5a, cap: cap(1690, "One hot night,|a girl could not sleep."),
  cam: (u) => ({ z: 1.00 + 0.06 * u / 2.60, cx: 540 - 90 * u / 2.60, cy: 1000 + 20 * u / 2.60 }) });

// ====================================================================== SHOT 5b   16.40-17.10  (TS BUCKET NIGHT .3: rings spread in the bucket, nobody near it)
const s5b = (u, x) => {
  const { K } = x, T = x.t;
  const r = K.lay(K.TS, "BUCKET", { state: "NIGHT", threat: 0.3, rings: K.lin((T - 16.40) / 0.70), ladle: "hung" });
  return K.page(r.back + r.moon + r.front + r.light + K.fin());
};
push({ id: "5b", at: 16.40, end: 17.10, fn: s5b, cap: cap(1690),
  cam: (u) => ({ z: 1.10 + 0.011 * u / 0.70, cx: 640, cy: 1100 }) });

// ====================================================================== SHOT 6a   17.10-19.30  (TS LEGS NIGHT .2: she slides one brick out; the corner drops at 18.85)
const BRICK_W = 418, BRICK_H = 200;   // 22 x 10.5 u at k 19
const s6a = (u, x) => {
  const { K } = x, E = K.E, T = x.t, TP = K.TP;
  const out = T >= 18.85 ? 1 : 0;
  const r = K.lay(K.TS, "LEGS", { state: "NIGHT", threat: 0.2, bricksOut: out });
  K.LK.mood(0.2); TP.resetIds();
  // before the corner drops the view's painted lower brick under the leg is cut out of r.back (clip hole, as tk-p2b shot 22) and filled with the plain wall/floor 440 px to the right: the slid brick is the moved prop
  const hd = "M327 1594H753V1806H327Z", rb = r.back;
  if (!out) r.back = `<defs><clipPath id="hole6ao"><path clip-rule="evenodd" d="M-3000 -3000H5000V5000H-3000Z ${hd}"/></clipPath><clipPath id="hole6ai"><path d="${hd}"/></clipPath></defs><g clip-path="url(#hole6ao)">${rb}</g><g clip-path="url(#hole6ai)"><g transform="translate(-440 0)">${rb}</g></g>`;
  const slide = 300 * eo((T - 17.10) / 0.85);   // 17.10-17.95 the brick slides out to screen-right 0 -> 300 px (ease-out, under "brick")
  const bx = 540 + slide, by = 1800;
  const brick = K.TS.prop("brick", bx, by, 19, { pose: "edge" });
  const ch = TP.girl({ light: "NIGHT", t: T }), p = TP.pose("girl", "brick_slide", T, { ground: 0 });
  // hands hold the long sides: L (400,1700), R (720,1700) at the stack, riding with the brick
  p.hands = { L: { px: [400 + slide, 1700], pose: "grip", elbow: -1 }, R: { px: [720 + slide, 1700], pose: "grip", elbow: -1 } };
  const a = { x: 1180, y: 1800, u: 19, yaw: -90, owner: "girl-brick_slide" };
  return K.page(r.back + r.moon + r.front + brick + TP.drawFigure(ch, p, a) + r.light + K.fin());
};
push({ id: "6a", at: 17.10, end: 19.30, fn: s6a, cap: cap(1690, "So she took one brick|from under her bed...|to hold the window open."),
  cam: (u, x) => ({ z: 1.70 + 0.05 * u / 2.20, cx: 700, cy: 1500 - jolt(u, 1.75, 14) }) });   // spec {1.00, 540, 1500} + 3 % push: the clamp needs z >= 2.29 for cy 1500; z 1.7 keeps knee + hands + brick, so z 1.7 (cy pulled to 1320) frames forearms, hands, knee, brick

// ====================================================================== SHOT 6b   19.30-21.40  (TG WINDOW MOON 0: tiptoe, the leaves swing in at 19.83, brick wedged 20.19-20.40, smile 20.80)   FIRST PASS, NOT LOOKED AT
const s6b = (u, x) => {
  const { K } = x, T = x.t, TP = K.TP;
  const sw = K.lin((T - 19.83) / 0.40), lo = (m) => K.lay(K.TG, "WINDOW", { state: "MOON", threat: 0, shutter: m, t: sw, slotA: K.lerp(0.35, 0.57, K.lin((T - 20.43) / 0.30)) });
  const r = lo(sw > 0 ? "open" : "shut");   // the set's WINDOW view has no leaf-swing time (open is a 0/1 switch): the swing is a 0.40 s cross-fade shut -> open, so the leaves never pop
  if (sw > 0 && sw < 1) { const rs = lo("shut"); r.back = `<g>${rs.back}</g><g opacity="${sw.toFixed(3)}">${r.back}</g>`; r.light = `<g opacity="${(1 - sw).toFixed(3)}">${rs.light}</g><g opacity="${sw.toFixed(3)}">${r.light}</g>`; }   // the moon slot .35 -> .57 over 0.3 s from 20.43 (spec)
  // the set draws its wedge brick on the sill the moment the leaves are open; she still holds hers until 20.19: cut the set's brick out (clip hole) and fill with the sky 110 px above
  if (T >= 19.83 && T < 20.19) { const hd = "M440 900H640V1000H440Z", rb = r.back;
    r.back = `<defs><clipPath id="hole6bo"><path clip-rule="evenodd" d="M-3000 -3000H5000V5000H-3000Z ${hd}"/></clipPath><clipPath id="hole6bi"><path d="${hd}"/></clipPath></defs><g clip-path="url(#hole6bo)">${rb}</g><g clip-path="url(#hole6bi)"><g transform="translate(0 110)">${rb}</g></g>`; }
  K.LK.mood(0); TP.resetIds();
  const ch = TP.girl({ light: "MOON", t: T }), p = TP.pose("girl", "brick_sill", T, {});
  p.expr = { ...(p.expr ?? {}), smile: K.lin((T - 20.80) / 0.30), lookAt: [540, 700] };
  p.hands = { ...p.hands, R: { ...p.hands?.R, elbow: 1 }, L: { ...p.hands?.L, elbow: 1 } };   // X-P1b: the elbows drop (was up: both forearms crossed her face)
  const a = { x: 820, y: 1840, u: 8, yaw: -70, owner: "girl-brick_sill" }, onSill = T >= 20.19;
  faceOf(K, ch, p, a);
  const brick = onSill ? K.TS.prop("brick", 480, 1000, 8, { pose: "edge" }) : TP.held(ch, p, a, { kind: "brick", hand: "R" });   // the set's own sill brick is not readable (cut out before 20.19, dark after): this prop is the wedge
  return K.page(r.back + r.moon + TP.drawFigure(ch, p, a) + brick + r.front + r.light + K.fin());
};
push({ id: "6b", at: 19.30, end: 21.40, fn: s6b, cap: cap(1690),
  cam: (u) => ({ z: 1.00 + 0.08 * u / 2.10, cx: 600 + 20 * u / 2.10, cy: 900 - 40 * u / 2.10 }) });

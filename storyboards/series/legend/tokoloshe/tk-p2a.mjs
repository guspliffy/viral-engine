// The Tokoloshe board, PART 2a: shots 13-18 (36.00-51.30 at 1x). Typed from SHOT-SPEC.md lines 386-558 + wip-p2/FINDINGS.md; D1-D7 win.
// Shot object contract + the kit K: header of tk.mjs. Every fn gets (u, x), u = seconds into the framing, x.K = kit, x.t = T (1x time).
// Judgement calls (director rulings in FINDINGS.md): kick returns over 0.3 s E after contact; doek slips 10 px at the 16b jolt; the lamp wick = a snap (lib has two states) hidden by a
// one-frame pool flare; TC.dent has no depth parameter, so "depth 0 -> 1" = group opacity (+ the 4 px bed dip as a y shift of the group); caption splits from FINDINGS.
export const shots = [];
const push = (s) => shots.push(s);
const PI = Math.PI;
const cap = (y, ph, o = {}) => ({ x: 540, y, width: 940, ph, ...o });
const R2 = (v) => Math.round(v * 100) / 100;
// u-time of an absolute 1x time inside a framing: s(t) = (T - at)
const eo = (v) => 1 - (1 - Math.max(0, Math.min(1, v))) ** 2;
// a 3-frame camera shake (px, page units) after time t0 (seconds into the framing), amplitude a
const shake = (u, t0, a = 6, fr = 3) => { const k = Math.floor((u - t0) * 30); return k >= 0 && k < fr ? [(k % 2 ? -1 : 1) * a, (k % 2 ? 1 : -1) * a * 0.5] : [0, 0]; };
// director part 7: the board clamps a camera to the page (cx in [540/z, 1080-540/z], cy in [960/z, 1920-960/z]), which flattened the spec's push-ins; lc() takes the nearest legal cx/cy (m = margin
// for a shake) and the end z is raised +0.06 over the spec so the push still reads (13b, 14a, 17); shot 15 (a z-1.00 hold, so its shakes were clamped away) holds z 1.06.
const lc = (z, cx, cy, m = 0) => ({ z, cx: Math.max(540 / z + m, Math.min(1080 - 540 / z - m, cx)), cy: Math.max(960 / z + m, Math.min(1920 - 960 / z - m, cy)) });
const zoomG = (crop, body) => `<g transform="scale(${R2(1080 / (crop[2] - crop[0]))}) translate(${-crop[0]} ${-crop[1]})">${body}</g>`;
// the figure placed so a joint lands on a page point (D3's method: from the pose's own joints)
const placeJoint = (K, ch, p, a0, joint, where) => { const j0 = K.TP.joints(ch, p, { ...a0, x: 0, y: 0 }), q = j0.Jp[joint]; return { ...a0, x: where[0] - q[0], y: where[1] - q[1] }; };

// ====================================================================== SHOT 13a  36.00-37.10  (lamp turned up at 36.73)
const WHEEL = [226, 575], CROP13 = [0, 0, 720, 1280];
const s13a = (u, x) => {
  const { K } = x, T = x.t, E = K.E, up = T >= 36.73, fl = T >= 36.73 && T < 36.77;
  const pool = up ? (fl ? 0.5 : K.lerp(0.5, 0.34, E((T - 36.77) / 0.26))) : 0.26;
  const r = K.lay(K.TS, "FRAME0", { state: "LAMP", threat: -0.3, wick: up ? "up" : "low", pool, crop: CROP13, t: u / 1.1 });
  // hand to the wheel 36.10-36.70 (E), then one turn at 36.73 (the hand dips 14 px)
  const e = E((T - 36.10) / 0.60), turn = Math.sin(PI * K.clamp((T - 36.73) / 0.3)) * 14;
  const R = [K.lerp(WHEEL[0] + 132, WHEEL[0] + 12, e), K.lerp(WHEEL[1] + 220, WHEEL[1], e) + turn];
  const look = T < 36.73 ? WHEEL : [K.lerp(WHEEL[0], 330, E((T - 36.73) / 0.3)), K.lerp(WHEEL[1], 900, E((T - 36.73) / 0.3))];
  const ch = K.TP.girl({ light: "LAMP", lampSide: -1, t: T }), p = K.TP.pose("girl", "wick", T, { R }), at = { x: 620, y: 1500, u: 9.3, yaw: -60, owner: "girl-wick" };
  p.lookAt = look;
  return K.page(r.back + r.moon + zoomG(CROP13, K.TP.drawFigure(ch, p, at)) + r.front + r.light + K.fin());
};
push({ id: "13a", at: 36.00, end: 37.10, fn: s13a, cap: cap(1500, "She turned up the lamp.|Nothing."), cam: (u) => ({ z: 1 + 0.02 * u / 1.1, cx: 540, cy: 960 }) });

// ====================================================================== SHOT 13b  37.10-38.70  (blanket flung, "Nothing.", the second dent sinks 37.95-38.40)
const sunk = (T, t0 = 37.95) => K_E((T - t0) / 0.45);
let K_E = (v) => { const x = Math.max(0, Math.min(1, v)); return x * x * (3 - 2 * x); };
const dentG = (K, st, T, depth, dip = 0) => depth <= 0 ? "" : `<g opacity="${R2(depth)}" transform="translate(0 ${R2(dip * depth)})">${K.TC.dent(st, T)}</g>`;
const stain = (K) => `<ellipse cx="430" cy="1290" rx="64" ry="24" fill="${K.LK.M.ink}" opacity=".3"/><ellipse cx="426" cy="1288" rx="38" ry="13" fill="${K.LK.M.ink}" opacity=".2"/>`;
const s13b = (u, x) => {
  const { K } = x, T = x.t, E = K.E, thr = K.lerp(-0.3, 0.3, K.lin((T - 37.90) / 0.8));
  const r = K.lay(K.TS, "BEDTOP", { state: "LAMP", threat: thr, dentN: 0, t: u / 1.6 });
  const dep = sunk(T), k = E((T - 37.10) / 0.30), br = E((T - 37.44) / 0.30);
  const ch = K.TP.girl({ light: "LAMP", lampSide: -1, t: T }), p = K.TP.pose("girl", "blanket_fling", T, { k, expr: { brow: K.lerp(0.8, 0.2, br), lookY: 0.4 } });
  p.shUp = -1 * br;   // shoulders drop 6 px at u 6 on "Nothing."
  const g = K.TP.drawFigure(ch, p, { x: 476, y: 1810, u: 6, yaw: 0, owner: "girl-fling" });
  K.face(...[K.TP.joints(ch, p, { x: 476, y: 1810, u: 6, yaw: 0 }).Jp.head].map((h) => h[0]), K.TP.joints(ch, p, { x: 476, y: 1810, u: 6, yaw: 0 }).Jp.head[1], 90);
  return K.page(r.back + r.moon + stain(K) + dentG(K, { x: 600, y: 1318, k: 8, squash: 0.55, t0: 37.95, fists: true }, T, dep, 4) + g + r.front + r.light + K.fin());
};
push({ id: "13b", at: 37.10, end: 38.70, fn: s13b, cap: null,
  cam: (u) => { const w = Math.max(0, Math.min(1, u / 1.6)); return lc(1 + 0.12 * w, 520 + 40 * w, 1300 - 20 * w); } });

// ====================================================================== SHOT 14a  38.70-40.40  (the prints all lead in; the push stops on her corner at 40.05)
const s14a = (u, x) => {
  const { K } = x, r = K.lay(K.TS, "FLOOR", { state: "LAMP", threat: 0.5, prints: 9, t: u / 1.7 });
  return K.page(r.back + r.moon + r.front + r.light + K.fin());
};
push({ id: "14a", at: 38.70, end: 40.40, fn: s14a, cap: cap(520, "But none of the|footprints led away."),
  cam: (u, x) => { const w = x.K.E(u / 1.35); const z = x.K.lerp(1.0, 1.31, w); return lc(z, x.K.lerp(900, 250, w), x.K.lerp(1300, 1250, w)); } });

// ====================================================================== SHOT 14b  40.40-41.60  (she sees the dent inches from her face)
const FACE14 = [543.7, 988.2];
const s14b = (u, x) => {
  const { K } = x, T = x.t, E = K.E, r = K.lay(K.TS, "PILLOW", { state: "LAMP", threat: 0.6, dentN: 0, t: u / 1.2 });
  const DENT = [280, 1121], turn = E((T - 40.70) / 0.40), lead = E((T - 40.61) / 0.30), wide = E((T - 41.10) / 0.10);
  const ch = K.TP.girl({ light: "LAMP", lampSide: 1, t: T }), p = K.TP.pose("girl", "sees_dent", T, { expr: { open: K.lerp(1.0, 1.3, wide), brow: K.lerp(0.25, 1, wide) } });
  p.head = { ...p.head, yaw: K.lerp(0, -60, turn) };
  if (T >= 40.61) p.lookAt = [K.lerp(FACE14[0], DENT[0], lead), K.lerp(FACE14[1], DENT[1], lead)];
  const a0 = { u: 15, yaw: 45, owner: "girl-sees" }, at = placeJoint(K, ch, p, a0, "head", FACE14);
  K.face(FACE14[0], FACE14[1], 125);
  const dent = K.TC.dent({ x: 280, y: 1121, k: 15, squash: 0.55, t0: 37.95, fists: true }, T);
  return K.page(r.back + r.moon + dent + K.TP.drawFigure(ch, p, at) + r.front + r.light + K.fin());
};
push({ id: "14b", at: 40.40, end: 41.60, fn: s14b, cap: null, cam: (u) => ({ z: 1 + 0.08 * u / 1.2, cx: 420 - 10 * u / 1.2, cy: 1050 + 10 * u / 1.2 }) });

// ====================================================================== SHOT 15  41.60-43.40  (three kicks; the dent is thrown off the edge)
// kick k: 0 knees up -> 1 heels out in 4 frames from the kick time, back over 0.3 s (E) after contact (director ruling)
const KICKS = [41.98, 42.40, 42.88], KDUR = 4 / 30, KBACK = 0.3;
const kickK = (K, T) => { let k = 0; for (const t0 of KICKS) { const a = K.lin((T - t0) / KDUR), b = K.E((T - t0 - KDUR) / KBACK); if (T >= t0) k = Math.max(k * 0, a * (1 - b)); } return k; };
const DENT2 = [600, 1318], edgeY = (xx) => 1318 + 0.45 * (xx - 600);   // 2nd dent: director part 7 = ON the mattress top at the spec's x 600 (BEDTOP right-edge line y ~ 1310 there, dent 8 px onto the surface); the edge slopes 0.45 px/px
const s15 = (u, x) => {
  const { K } = x, T = x.t, E = K.E;
  const spring = T < 43.10 ? 0 : -8 * Math.max(0, 1 - K.E((T - 43.10) / 0.3));   // the bed springs up 8 px, settles
  const dx = 30 * E((T - 41.98 - KDUR) / 0.08) + 70 * E((T - 42.40 - 0.05) / 0.3) * 1 - 30 * 0;   // kick 1: +30 px; kick 2 slides it to the edge (700)
  const dxx = Math.min(100, dx), dpos = [DENT2[0] + dxx, edgeY(DENT2[0] + dxx) - 10 * E((T - 42.40 - 0.05) / 0.3)];
  const dep = 1 - K.lin((T - 43.10) / (3 / 30));
  const r = K.lay(K.TS, "BEDTOP", { state: "LAMP", threat: K.lerp(0.6, 0.65, K.lin((T - 41.6) / 1.8)), dentN: 0, t: u / 1.8 });
  const ch = K.TP.girl({ light: "LAMP", lampSide: -1, t: T }), p = K.TP.pose("girl", "kick", T, { k: kickK(K, T), expr: { brow: -1 } });
  p.lookAt = dpos;
  if (T >= 42.40 && T < 42.85) { const sh = E((T - 42.40) / 0.1) * (1 - E((T - 42.62) / 0.2)); p.hands = { ...p.hands, R: { px: [dpos[0] - 18, dpos[1] - 6], pose: "palm", elbow: -1 }, L: { px: [dpos[0] + 14, dpos[1] + 6], pose: "palm", elbow: 1 } }; if (sh <= 0) delete p.hands.R.px; }
  const at = { x: 476, y: 1810, u: 6, yaw: 60, owner: "girl-kick" };
  K.face(K.TP.joints(ch, p, at).Jp.head[0], K.TP.joints(ch, p, at).Jp.head[1], 90);
  let spray = "";
  if (T >= 43.10) { const e = T - 43.10; for (let i = 0; i < 6; i++) { const vx = 40 + 22 * i, vy = -170 + 14 * i; spray += `<circle cx="${R2(700 + vx * e)}" cy="${R2(1345 + vy * e + 520 * e * e)}" r="${R2(5 - 0.4 * i)}" fill="${K.LK.M.moonCut ?? "#cfe"}" opacity="${R2(0.85 - e * 0.5)}"/>`; } }
  const g = `<g transform="translate(0 ${R2(spring)})">${r.back + r.moon + dentG(K, { x: dpos[0], y: dpos[1], k: 8, squash: 0.55, t0: 37.95, fists: true }, T, dep) + K.TP.drawFigure(ch, p, at) + r.front}</g>`;
  return K.page(g + spray + r.light + K.fin());
};
push({ id: "15", at: 41.60, end: 43.40, fn: s15, cap: cap(1580, "She kicked as hard|as she could."),
  cam: (u) => { let sx = 0, sy = 0; for (const t0 of KICKS) { const s = shake(u, t0 - 41.60 + 0.1); sx += s[0]; sy += s[1]; } const c = lc(1.06, 560, 1300, 8); return { z: 1.06, cx: c.cx + sx, cy: c.cy + sy }; } });

// ====================================================================== SHOT 16a  43.40-44.20  (it hits the floor: only the splash and drops show)
const s16a = (u, x) => {
  const { K } = x, T = x.t, e = T - 43.64, r = K.lay(K.TS, "FLOOR", { state: "LAMP", threat: 0.7, prints: 9, t: u / 0.8 });
  const body = K.TC.body("drip", { x: 560, y: 1380, k: 11, view: "q3", facing: -1, vis: 0, wet: 1 }, T);
  let ring = "";
  if (e >= 0) {   // the splash ring bursts on the floor + 10 drops out 120 px (arcs, deterministic)
    const q = K.clamp(e / 0.45), rr = 20 + 150 * K.E(q), M = K.LK.M;
    ring += `<ellipse cx="560" cy="1385" rx="${R2(rr)}" ry="${R2(rr * 0.3)}" fill="none" stroke="${M.moonCut}" stroke-width="${R2(7 * (1 - q) + 1)}" opacity="${R2(0.9 * (1 - q))}"/>`;
    for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 + 0.3, d = 120 * K.E(e / 0.5), hh = 70 * Math.sin(PI * K.clamp(e / 0.5)) * (0.6 + 0.4 * ((i * 7) % 5) / 4);
      ring += `<circle cx="${R2(560 + Math.cos(a) * d)}" cy="${R2(1385 + Math.sin(a) * d * 0.3 - hh)}" r="${R2(6 - 0.3 * i)}" fill="${M.moonCut}" opacity="${R2(0.85 * (1 - K.clamp(e / 0.6)))}"/>`; } }
  return K.page(r.back + r.moon + body + ring + r.front + r.light + K.fin());
};
push({ id: "16a", at: 43.40, end: 44.20, fn: s16a, cap: cap(520, "It hit the floor...|and spat out its stone."),
  cam: (u) => { const k = Math.floor((u - 0.24) * 30); const j = k >= 0 && k < 6 ? (k % 2 ? -1 : 1) * 16 * (1 - k / 6) : 0; return { z: 1, cx: 560, cy: 1300 + j }; } });

// ====================================================================== SHOT 16b  44.20-44.90  (gogo jolts awake; crop [500,760,1080,1791])
const CROP16 = [500, 760, 1080, 1791];
const JA = { rot: 90, yaw: -90 };   // head to the right, lying on her back/side, right way up (tried the 3 combinations)
const s16b = (u, x) => {
  const { K } = x, T = x.t, E = K.E, r = K.lay(K.TG, "GOGO", { state: "LAMP", threat: 0.7, crop: CROP16, t: u / 0.7 });
  const ch = K.TP.gogo({ light: "LAMP", lampSide: 1, slip: u > 0.1 ? 1 : 0, t: T }), j = E(u / 0.3);
  const p = K.mixPose(K.TP.pose("gogo", "asleep", T, {}), K.TP.pose("gogo", "jolt", T, {}), j);
  p.expr = { ...(p.expr ?? {}), open: K.lerp(0.8, 1.2, E(u / 0.12)) };
  const a0 = { x: 0, y: r.A.top, u: 4.4, ...JA, owner: "gogo-jolt" }, h0 = K.TP.joints(ch, p, a0).Jp.head, at = { ...a0, x: 800 - h0[0] };
  const hh = K.TP.joints(ch, p, at).Jp.head; K.face((hh[0] - CROP16[0]) * (1080 / 580) * 0 + hh[0], hh[1], 70);
  return K.page(r.back + r.moon + zoomG(CROP16, K.TP.drawFigure(ch, p, at)) + r.front + r.light + K.fin());
};
push({ id: "16b", at: 44.20, end: 44.90, fn: s16b, cap: null });

// ====================================================================== SHOT 16c  44.90-46.70  (the stone is spat out; the creature FLICKERS into sight)
const FLICK = [[45.20, 0.3], [45.27, 0], [45.37, 0.6], [45.43, 0.2], [45.53, 0.8], [45.60, 0.4], [45.83, 1]];
const flick = (T) => { let v = 0; for (const [t, q] of FLICK) if (T >= t) v = q; return v; };
const s16c = (u, x) => {
  const { K } = x, T = x.t, E = K.E, r = K.lay(K.TS, "FLOOR", { state: "LAMP", threat: 0.7, prints: 9, t: u / 1.8 });
  const lookUp = E((T - 46.20) / 0.25), look = [K.lerp(-20, -10, lookUp), K.lerp(0, -20, lookUp)];
  const mouth = K.lerp(0.3, 0, E((T - 45.10) / 0.2));
  const body = K.TC.body("drip", { x: 600, y: 1420, k: 11, view: "q3", facing: -1, vis: flick(T), wet: 1, rim: "lamp", lamp: 0.6, light: -1, shadow: true, mouth, look }, T);
  let st = "";
  if (T >= 45.10) {   // 45.10-45.70 ease-out left along the floor, 2 bounces of 12 px
    const q = K.clamp((T - 45.10) / 0.6), pe = eo(q), bq = q < 0.5 ? 0 : q < 0.75 ? (q - 0.5) / 0.25 : (q - 0.75) / 0.25, b = q < 0.5 ? 0 : -12 * Math.sin(PI * bq) * (q < 0.75 ? 1 : 1);
    st = K.TS.prop("stone", K.lerp(560, 230, pe), K.lerp(1360, 1265, pe) + b, 14, { wet: 1, glint: 1, state: "night" }); }
  K.face(520, 1250, 110);
  return K.page(r.back + r.moon + body + st + r.front + r.light + K.fin());
};
push({ id: "16c", at: 44.90, end: 46.70, fn: s16c, cap: null,
  cam: (u) => ({ z: 1 + 0.10 * u / 1.8, cx: 520, cy: 1300 - 20 * u / 1.8 }) });

// ====================================================================== SHOT 17  46.70-48.90  (HERO: the hiss, D2 view front, yaw 62, pitch 9, persp 70, rim lamp, claws at y 1560; part 7: sized 1050 px TALL)
// K.hero measures the box of the CURRENT frame (the box would jitter with the head lift): the placement here is measured ONCE from the final hold state, then the
// body animates in place (head lift 0 -> 3 u, look [0,-10] -> [0,0], gills 0 -> 1 from 47.48, mouth 0 -> .3 at 47.90).
const s17 = (u, x) => {
  const { K } = x, T = x.t, E = K.E, r = K.lay(K.TG, "HERO", { state: "LAMP", threat: 0.8, shutter: "open", wick: "up", t: u / 2.2 });
  const v = { view: "front", yaw: 62, pitch: 9, persp: 70, rim: "lamp", light: -1, lamp: 0.7, facing: -1, wet: 1, x: 0, y: 0 }, fin = { mouth: 0.3, flare: 1, lift: 3, look: [0, 0] };
  // director part 7: sized by HEIGHT 1050 px (reed tip to claws; CHECK 1000-1100 wins over the 940 px width); body and tail may run off the frame
  K.TC.resetIds(); const m1 = K.TC.measure("hiss", { ...v, ...fin, k: 1 }, 1.0), k = 1050 / m1.hero, m = K.TC.measure("hiss", { ...v, ...fin, k }, 1.0);
  const rise = E((T - 46.70) / 0.70), cur = { mouth: K.lerp(0, 0.3, K.lin((T - 47.90) / (4 / 30))), flare: E((T - 47.48) / 0.5), lift: 3 * rise, look: [0, K.lerp(-10, 0, rise)] };
  K.TC.resetIds();
  return K.page(r.back + r.moon + K.TC.body("hiss", { ...v, k, ...cur, x: 540 - (m.box[0] + m.box[2]) / 2, y: 1560 - m.low }, T) + r.front + r.light + K.fin());
};
push({ id: "17", at: 46.70, end: 48.90, fn: s17, cap: cap(300, "Now she could|see it."),
  cam: (u) => { const w = u / 2.2; return lc(1 + 0.18 * w, 540, 900 - 40 * w); } });

// ====================================================================== SHOT 18  48.90-51.30  (UNDER: she snatches the stone; its claws close on nothing)
// Builder choices the spec leaves to numbers: the fist's rise (49.30-49.70 to y 780, then out of the top by 50.80), claw tip x 735 (the fist measures out to x ~705 on the still; +30 px = "30 px behind the fist"),
// the claw tips trail the wrist 30 px below it while it is lower than y 1250 (the arm's reach), then drop back to the floor; LAMP threat .2 -> .4 over the grab 49.24-49.70.
// X-P2a: the arm (shoulder to grip 52.6 px per u) must put the shoulder at the hem line y ~120 with the fist on the stone at y 1480: (1480 - 120) / 52.6 = u 26.4; u 25.2 puts the shoulder at page y ~154 (frame ~163), a little under the spec range so the face is not caught partly outside the top edge by FACE_EDGE as the fist rises at 49.40 (the arm length is fixed by the figure; the lib has no arm stretch)
const U18 = 25.2, STONE18 = [600, 1480], GRAB = 49.24, TIP18 = [735, 1492];
const fistPath = (K, T) => {   // the fist (gripR) page point over time
  if (T < 49.30) return [STONE18[0], STONE18[1] - 1150 * (1 - K.E((T - 48.90) / 0.30))];
  if (T < 49.70) return [STONE18[0], K.lerp(1480, 780, K.E((T - 49.30) / 0.40))];
  return [STONE18[0], K.lerp(780, -420, K.E((T - 49.70) / 1.10))];
};
const s18 = (u, x) => {
  const { K } = x, T = x.t, E = K.E, thr = K.lerp(0.2, 0.4, E((T - GRAB) / 0.46));
  const grabbed = T >= GRAB, r = K.lay(K.TS, "UNDER", { state: "LAMP", threat: thr, bricksOut: 1, stone: grabbed ? null : [STONE18[0], STONE18[1], 20] });
  K.LK.mood(thr);
  const ch = K.TP.girl({ light: "LAMP", lampSide: -1, t: T }), p = K.TP.pose("girl", "snatch", T, { fist: grabbed ? 1 : 0 });
  p.lookAt = STONE18; if (T >= 49.70) p.lookAt = [STONE18[0], STONE18[1]];
  p.hands = { ...p.hands, R: { ...p.hands.R, wet: T >= 49.40 ? 1 : 0 } };
  const a0 = { u: U18, flip: true, rot: 90, owner: "girl-snatch" }, at = placeJoint(K, ch, p, a0, "gripR", fistPath(K, T));
  const J = K.TP.joints(ch, p, at).Jp;
  K.face(J.head[0], J.head[1], 90);
  const wr = J.wristR;
  // the creature's near hand: tip target -> wrist target (the wrist-to-tip offset is a constant of the hand's size, spread and curl)
  const curl = T < 49.40 ? 0.15 : K.lerp(0.15, 1, K.lin((T - 49.40) / 0.12));
  let tip = TIP18;
  if (T < 49.20) tip = [K.lerp(1100, TIP18[0], eo((T - 48.90) / 0.30)), TIP18[1]];
  else if (T >= 49.40 && T < 49.60) tip = [TIP18[0], Math.max(1250, Math.min(TIP18[1], wr[1] + 30))];
  else if (T >= 49.60) tip = [K.lerp(TIP18[0], 660, E((T - 49.90) / 0.5)), K.lerp(Math.max(1250, Math.min(TIP18[1], wr[1] + 30)), TIP18[1], E((T - 49.60) / 0.30))];
  // hands.n.w is [x toward the tail, y up, z] in body units (20 px each, world false); the default reach pose puts the tip at (713, 1495) for w [-22, 3, 5]
  const w = [-22 + (tip[0] - 713) / 20, 3 + (1495 - tip[1]) / 20, 5];
  const look = T < 49.30 ? [-15, 10] : T < 49.70 ? [K.lerp(-15, -8, E((T - 49.30) / 0.2)), K.lerp(10, -10, E((T - 49.30) / 0.2))] : [0, K.lerp(-10, -25, E((T - 49.70) / 0.4))];
  const body = K.TC.body("reach", { x: 1250, y: 1560, k: 20, view: "side", facing: -1, vis: 1, wet: 1, rim: "lamp", lamp: 0.5, light: -1, look, hands: { n: { w, world: false, spread: 0.08, curl } } }, T);
  const hold = grabbed ? K.TP.held(ch, p, at, { kind: "stone", hand: "R" }) : "";
  return K.page(r.back + r.moon + body + K.TP.drawFigure(ch, p, at) + hold + r.front + r.light + K.fin());
};
push({ id: "18", at: 48.90, end: 51.30, fn: s18, cap: cap(1720, "And she grabbed|the one thing it wanted."),
  cam: (u) => { const s = shake(u, 49.40 - 48.90, 6, 3), w = Math.max(0, Math.min(1, (u - 0.80) / 1.60)); return { z: 1.06 + 0.05 * w, cx: 580 + s[0], cy: 910 + s[1] }; } });

// Erlking PART 1: story shots 1-19 in 21 framings (9b, 10b), 0-36.28 s at 1x. Typed from SHOT-SPEC.md PART 1 (director's spec); every number there, no choices made here.
// export function shots(K) -> [{ id, at: () => s, draw: (u, x) => svg, capY? }]; x = { tt (1x clock), d (shot length), id, ln, lu }, u = s since the shot start.
// Layer order (every frame, header): set.back, king.back, horse under / tail / back / mid, king.ribbons, father, Lukas, horse.front, king.arm, set.front, fog-over band; the board adds defs, grade, vignette, caption.
// HAVE switches (K.HAVE) are all false in this draft = the spec's MISSING-API fallbacks; every fallback is marked `HAVE.<key>` where it is used.
import { logProp } from "../../../../tools/svg2d/lib/contacts.mjs";

export function shots(K) {
  const { E, EH, EP, ED, EKP, LK, L, HAVE, lerp, clamp, LN, WD, WE } = K;
  const TAU = Math.PI * 2, E01 = (v) => L.ease(clamp(v)), tr = L.tr;
  const sm = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const Mc = () => LK.M;
  const S = [];
  const add = (id, at, draw, o = {}) => S.push({ id, at, draw, ...o });
  const bobPx = (tt, ku = 3) => 6 * Math.min(ku, 3.5) * Math.sin(TAU * 2.5 * tt);   // riders bob 6 u at 2.5 Hz (capped at 3.5 px/u: a close-up must not swing the frame)
  // the pale-blue cold breath (not warm), 3 puffs rising from (x, y), period per
  const puff = (x, y, tt, per, k, col = "#f4fbff", dir = 1) => [0, 1, 2].map((j) => { const a = (((tt / per) + j / 3) % 1); return `<ellipse cx="${(x + dir * a * 46 * k).toFixed(1)}" cy="${(y - a * 34 * k).toFixed(1)}" rx="${(6 + a * 14) * k}" ry="${(5 + a * 10) * k}" fill="${col}" opacity="${(0.55 * Math.sin(Math.PI * a)).toFixed(2)}"/>`; }).join("");
  // the king's puppet placed so its face centre lands on headT and its reach arm's tip on the ray toward tipT (the arm length is fixed): the sheets' aimKing
  const aim = (base, headT, tipT, arm = true) => {
    const m0 = K.quiet(() => EKP.king({ ...base, x: 0, y: 0, armRot: 0, t: K.tt }).m), x = headT[0] - m0.head[0], y = headT[1] - m0.head[1];
    if (!arm || !tipT || !m0.shoulder) return { ...base, x, y };
    const sh = [m0.shoulder[0] + x, m0.shoulder[1] + y], tp = [m0.tip[0] + x, m0.tip[1] + y];
    const armRot = (Math.atan2(tipT[1] - sh[1], tipT[0] - sh[0]) - Math.atan2(tp[1] - sh[1], tp[0] - sh[0])) * 180 / Math.PI;
    return { ...base, x, y, armRot: Math.round(armRot * 100) / 100 };
  };
  // an arm alone (EKP.arm) with the shoulder solved so the tip lands on tipT, the arm coming from direction `dir` (deg, screen: 0 = along +x)
  const armTo = (o0, tipT, dir) => {
    const o = { look: true, t: K.tt, mood: true, tint: 0.25, grain: true, moon: [230, 560], ...o0 };   // FIX 9: the lone arm moves (life rotation) and carries the scene's tint, moon rim and grain
    const r0 = EKP.arm({ ...o, x: 0, y: 0, armRot: 0 }), L0 = Math.hypot(r0.tip[0] - 0, r0.tip[1] - 0), a0 = Math.atan2(r0.tip[1], r0.tip[0]), a = dir * Math.PI / 180;
    const sx = tipT[0] - Math.cos(a) * L0, sy = tipT[1] - Math.sin(a) * L0, rot = (a - a0) * 180 / Math.PI;
    return EKP.arm({ ...o, x: sx, y: sy, armRot: rot });
  };
  const saddle = (rd) => { const ku = rd.atF.k / 27; return E.saddle(rd.atF.x - 5 * ku, rd.atF.y + 2 * ku, ku, {}); };
  const rigBack = (tt, th, plate = "P-FOREST", o = {}) => { const r = E.rig(E.CAM.rig, tt, { plate, speed: 8.8, bob: 0, props: 0, threat: th, ph: 0, ...o }); LK.mood(th); return r; };

  // ================================================================ 1
  const PXU = 4.6, F0 = { hood: [594, 730], head: [330, 720], gain: 20, moonR: 182 };
  const sceneH = (hx, gy, tt) => ({ x: hx, y: gy, k: PXU, yaw: 45, gait: "gallop", ph0: 0.5, light: "lantern", lantern: 1, t: tt });
  const f0Pose = { F: { lean: 18, expr: { open: 1, brow: -0.15 } }, Lk: { head: { yaw: -105, tilt: 0, nod: -14 }, expr: { open: 1.2, brow: 0.6, look: -1, lookY: -0.8 } } };
  add("1", () => 0, (u, x) => {
    const tt = x.tt, th = 0.35;
    return K.push(lerp(1.0, 1.08, E01(u / x.d)), 540, 900, () => {
      LK.mood(th);
      // pass 1 (measure only): where the hood lands for a horse at (600, 1735); the horse + riders are then shifted so the hood is at (594, 730)
      const h0 = K.quiet(() => EH.horse(sceneH(600, 1735, tt), tt)), s0 = h0.seat;
      const rd0 = K.riders({ x: s0.x, y: s0.y, k: 27 * PXU, yaw: 50, rot: s0.rot * 0.5 }, "A", f0Pose.F, f0Pose.Lk, { measure: true });
      const hx = 600 + (F0.hood[0] - rd0.AL.head[0]), gy = 1735 + (F0.hood[1] - rd0.AL.head[1]);
      LK.mood(th); const h = EH.horse(sceneH(hx, gy, tt), tt), s = h.seat;
      // the king: EKP.frame0 gives the opts (face centre, k, hand); the arm is re-aimed on the tip track over the REAL hood
      const f0 = EKP.frame0(tt), { x: _x, y: _y, armRot: _a, tipTarget: _t, ...base } = f0, headC = K.quiet(() => EKP.king({ ...f0, t: tt }).m.head);
      const hood = rd0.AL.head.map((v, i) => v + [hx - 600, gy - 1735][i]), u1 = sm((tt - 0.5) / 1.3), lift = sm(tt / 0.5);
      const tipT = [lerp(hood[0] - 25 * PXU, hood[0] - 8 * PXU, u1), lerp(hood[1] + 40 * PXU, hood[1], lift)];
      const moon = { x: headC[0] + 115, y: headC[1] - 138, r: F0.moonR };
      LK.mood(th);
      const r = E.forest(E.CAM.side, tt, { light: "LF", threat: th, ph: 0, speed: 8.8, f0: { horse: { x: hx, y: gy, k: PXU }, moon, pool: { x: h.hook.x, y: gy + 30 }, king: { x: headC[0], y: headC[1], h: 7 / 100 * 1920 } } });
      LK.mood(th);
      const kg = K.king({ ...aim({ ...base, t: tt, moon: [moon.x, moon.y], afterFan: [-35, -50, -65] }, headC, tipT) });
      const rd = K.riders({ x: s.x, y: s.y, k: 27 * PXU, yaw: 50, rot: s.rot * 0.5 }, "A", f0Pose.F, f0Pose.Lk, {});
      K.face(headC[0], headC[1], 90); K.face(rd.AL.head[0], rd.AL.head[1], 70); K.face(rd.A.head[0], rd.A.head[1], 70);
      return r.layers.back + kg.back + h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + kg.ribbons + rd.svg + h.layers.front + `<g>${h.reins(rd.A.gripL, { by: "father.L" })}</g>` + kg.arm + r.layers.front
        + K.fogOver(1380, 1720, 3, 0.6, { clip: [-200, 600] });
    });
  }, { capY: 420 });

  // ================================================================ 2
  // SOL-P1 item 1 (3 Dec): ONE swap head-profile -> head-lure on a single frame (no head-turn middle drawing), hidden under an E.tongue (a 0.85) crossing the face for 4 frames; the profile's
  // headRot carries the lib's ring offset (HEAD_TURN_RING: profile ring -1.9 deg, lure +5.9 deg = 7.8 deg) so the neck rings line up through the swap.
  const SW2 = 2.55, RING = EKP.HEAD_TURN_RING[1] - EKP.HEAD_TURN_RING[0];
  add("2", () => WD("L01", "erlking") + 0.25, (u, x) => {
    const tt = x.tt, th = 0.45;
    return K.push(lerp(1.0, 1.05, E01(u / x.d)), 560, 1010, () => {
      const rg = rigBack(tt, th), pre = tt < SW2;
      const hr = lerp(10, 20, E01((tt - 2.11) / 0.79)) - (pre ? RING : 0);
      // item 8: neck 0.45 (was 0.55) bending up out of the collar and hooking forward; the tube sits behind the body so the leaf collar covers the joint
      const base = { view: "34", head: pre ? "head-profile" : "head-lure", headRot: hr, arm: "reach", hand: "hand-reach", k: 2.2, glow: true, moon: [230, 560], neckLen: 0.45, neckBend: 0.22, neckUnder: true };
      const kg = K.king(aim(base, [560, 1010], [980, 1700]));
      const rd = K.riders({ x: 560, y: 1500, k: 360, yaw: 70, rot: 0 }, "A", { lean: 12 }, { head: { yaw: 130 }, faceVisible: false, expr: { open: 1.1, brow: 0.5 } }, { fit: { who: "lukas", at: [1000, 1380], k: 300 } });
      const p = (tt - (SW2 - 2 / 30)) / (4 / 30), tg = p >= 0 && p <= 1 ? E.tongue(lerp(300, 900, p), 1010, 620, 240, 7, [Mc().fogL, Mc().fog], { a: 0.85 }) : "";
      K.face(560, 1010, 190);
      return rg.svg + rd.svg + kg.back + tg + kg.ribbons + kg.arm + K.fogOver(1520, 1900, 9, 0.6);
    });
  }, { capY: 420 });

  // ================================================================ 3
  // FIX 2 (3 Dec): hood at 520 px per head, head (600,1450). The hood's knit (rows of short V strokes 14 px apart, M.hoodS a 0.35), two fold shades and the moon rim on its left edge are board paint clipped to the hood outline (EP.lukas's hood polygon in u, fx 0).
  const hoodPoly = (c, kU) => [[-14.6, 7], [-15.4, -6], [-11, -15.5], [-5, -22], [-6, -27.5], [-0.4, -24], [10.4, -16], [15.4, -5], [14.6, 7], [10.5, 14.5], [0, 16.8], [-10.5, 14.5]].map(([x, y]) => [c[0] + x * kU, c[1] + y * kU]);
  const hoodPaint = (c, kU, tt) => {
    const M = Mc(), P = hoodPoly(c, kU), d = "M" + P.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" L") + " Z", id = "erlhood3";
    let v = ""; const x0 = c[0] - 16 * kU, x1 = c[0] + 16 * kU, y0 = c[1] - 29 * kU, y1 = c[1] + 18 * kU;
    for (let r = 0, y = y0; y < y1; y += 14, r++) for (let x = x0 + (r % 2) * 7; x < x1; x += 14) v += `M${(x - 4).toFixed(1)},${(y - 5).toFixed(1)} L${x.toFixed(1)},${y.toFixed(1)} L${(x + 4).toFixed(1)},${(y - 5).toFixed(1)} `;
    const fold1 = `M${c[0] - 8 * kU},${c[1] + 12 * kU} Q${c[0] - 14 * kU},${c[1] - 6 * kU} ${c[0] - 6 * kU},${c[1] - 24 * kU} Q${c[0] - 9 * kU},${c[1] - 4 * kU} ${c[0] - 3 * kU},${c[1] + 14 * kU} Z`;
    const fold2 = `M${c[0] + 6 * kU},${c[1] + 15 * kU} Q${c[0] + 15 * kU},${c[1] - 2 * kU} ${c[0] + 4 * kU},${c[1] - 20 * kU} Q${c[0] + 11 * kU},${c[1]} ${c[0] + 12 * kU},${c[1] + 12 * kU} Z`;
    const rim = `M${c[0] - 14.6 * kU},${c[1] + 7 * kU} L${c[0] - 15.4 * kU},${c[1] - 6 * kU} L${c[0] - 11 * kU},${c[1] - 15.5 * kU} L${c[0] - 5 * kU},${c[1] - 22 * kU} L${c[0] - 6 * kU},${c[1] - 27.5 * kU}`;
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${fold1}" fill="${M.hoodS}" opacity="0.4"/><path d="${fold2}" fill="${M.hoodS}" opacity="0.32"/><path d="${v}" fill="none" stroke="${M.hoodS}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.35"/><path d="${rim}" fill="none" stroke="#cfe6ff" stroke-width="7" stroke-linejoin="round" opacity="0.5"/></g>`;
  };
  add("3", () => WD("L02", "and"), (u, x) => {
    const tt = x.tt, th = 0.5, bob = bobPx(tt, 3), hf = E01((tt - 4.25) / 1.2);
    const rg = rigBack(tt, th);
    const rd = K.riders({ x: 560, y: 1500, k: 760, yaw: 70, rot: 0 }, "A", { lean: 12 }, { head: { yaw: -115 }, faceVisible: false, expr: { open: 1, brow: 0.3 } }, { fit: { who: "lukas", at: [600, 1450 + bob], k: 520 }, lukas: { hoodFrost: hf } });
    const kU = 520 / 22.7, hc = rd.AL.head, edgeY = hc[1] - 25 * kU, gap = 40 + 8 * Math.sin(TAU * 1.3 * tt), tipT = [hc[0], edgeY - gap];
    LK.mood(th);
    const arm = armTo({ arm: "reach", hand: "hand-frost", k: 1.6 }, tipT, 33);
    const hp3 = "M" + hoodPoly(hc, kU * 1.02).map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" L") + " Z", fr = `<clipPath id="erlfr3"><path d="${hp3}"/></clipPath><g clip-path="url(#erlfr3)">` + E.frost(tipT[0], edgeY + 30, 200, hf, 3, { arms: 6, a0: 0.3, span: 2.5 }) + E.frost(tipT[0] - 130, edgeY + 110, 120, E01((tt - 4.5) / 1.1), 7, { arms: 4, a0: 0.4, span: 2.2 }) + `</g>`;   // frost clipped to the wool   // fern crystals fanned down over the wool from the tip point (no snowflake icon)
    const rings = E.rings(tipT[0], edgeY + 30, 160, "#cfe6ff", 0.35);
    return rg.svg + rd.svg + hoodPaint(hc, kU, tt) + rings + fr + arm.svg;
  }, { capY: 420 });

  // ================================================================ 4
  add("4", () => K.LN("L03").at - 0.25, (u, x) => {
    const tt = x.tt, th = 0.45;
    return K.push(lerp(1.0, 1.06, E01(u / x.d)), 560, 1060, () => {
      // item 3 (SOL-P1): the point is a polar reach about the boy's R shoulder (= head + (-144, +324) px at k 380): radius 240 -> 830-836 px (grip target; wrist ~740) over the first 45 % of 7.30-7.65, the direction swings 150 -> 240 deg (screen, 0 = +x, y down):
      // the elbow stays 150-165 deg (never 90); the hand comes up out of the cloak edge at the lower left and ends at ~(46, 743), the arm in line with the king's tips (90, 900).
      // items 2 (SOL-P1): afraid face: brows 0.9, smile 0, the mouth follows the voice (K.talk L03), a blink at 7.0
      const rg = rigBack(tt, th), bob = bobPx(tt, 3), pe = E01((tt - 7.30) / 0.35), rr = lerp(240, 830 + 6 * pe, E01(pe / 0.45)), ph = lerp(150, 240, pe) * Math.PI / 180;
      const blink = Math.max(0, 1 - Math.abs(tt - 7.0) / 0.07);
      const rd = K.riders({ x: 560, y: 1500, k: 452, yaw: 95, rot: 0 }, "A", { lean: 12, expr: { open: 1, brow: 0.2 } }, (c) => ({ head: { yaw: 0, tilt: 1.5 * Math.sin(TAU * 4.2 * tt), nod: 0 }, talk: tt >= 6.0 ? K.talk("L03", tt) : 0, blink, expr: { open: 1.2, brow: 0.9, smile: 0, look: -1, lookY: 0 }, hands: { R: { on: undefined, px: [c.AL.head[0] - 144 + rr * Math.cos(ph), c.AL.head[1] + 324 + rr * Math.sin(ph)], pose: pe > 0.2 ? "point" : "grip" } } }),
        { fit: { who: "lukas", at: [560, 1060 + bob], k: 380, yaw: -30 }, at: { dp: [0, 0, -30] }, lukas: { hoodFrost: 0.4, swing: -14 } });
      const arm = armTo({ arm: "reach", hand: "hand-reach", k: 2.0 }, [90, 900 + 8 * Math.sin(TAU * 0.6 * tt)], 10);
      K.face(rd.AL.head[0], rd.AL.head[1], 120);
      const pool = E.rings(rd.A.head[0] - 40, rd.A.head[1] + 260, 220, Mc().lamp, 0.4), rim = E.rings(-60, 1060, 420, "#cfe6ff", 0.2);
      return rg.svg + rd.svg + pool + rim + arm.svg + puff(rd.AL.head[0] - 70, rd.AL.head[1] + 70, tt, 1.25, 1.6, "#f4fbff", -1);
    });
  }, { capY: 420 });

  // ================================================================ 5
  // FIX 3 (3 Dec): over the king's shoulder = combined-sheet-v3 cell 2 numbers (king head (800,1000) mirrored, father head (380,1150) at 108 px per head, Lukas hood ~(470,1250)), the father MOUNTED: EH.horse
  // (k 4.0 = the rig's px per u, yaw 70) with its seat solved onto the father's seat. Cell 2 reaches the hood only with the riders on the king's side: the riders + horse are drawn pre-mirrored (group flipped about x 540, they face LEFT, the cell's picture mirrored like the king) so the father head lands (380,1150) and the hood ~(555,1250). The C5 pull is EP.foldMotion("C5") + Lukas's `cover` (the lib's cloak, no board shape).
  add("5", () => K.LN("L04").at - 0.25, (u, x) => {
    const tt = x.tt, th = 0.5, bob = bobPx(tt, 3);
    const rg = rigBack(tt, th);
    const turn = tr([[8.28, 0], [8.68, -60, "out"], [10.20, -60], [10.60, -10]], tt), fm = EP.foldMotion("C5", tt - 8.28);
    const poseF = { ...fm.father, head: { yaw: turn }, hands: { R: { ...fm.father.hands.R, touch: "lukas" } } }, poseL = { ...fm.lukas, expr: { ...fm.lukas.expr, look: -0.6, lookY: -0.8 } };
    const ro = { fit: { who: "father", at: [700, 1150 + bob], k: 108 }, lukas: { cover: fm.cover, gap: fm.gap } };
    const m0 = K.riders({ x: 700, y: 1500, k: 108, yaw: 70, rot: 0 }, "A", poseF, poseL, { ...ro, measure: true });
    const hst = (x0, y0) => ({ x: x0, y: y0, k: 4, yaw: 70, gait: "gallop", ph0: 0.5, light: "lantern", lantern: 1 });
    const hs = K.quiet(() => EH.horse(hst(0, 0), tt)).seat; LK.mood(th);
    const h = EH.horse(hst(m0.atF.x - hs.x, m0.atF.y - hs.y), tt), sd = h.seat;
    const rd = K.riders({ x: sd.x, y: sd.y, k: 108, yaw: 70, rot: sd.rot * 0.5 }, "A", poseF, poseL, { lukas: { cover: fm.cover, gap: fm.gap } });
    const kU = rd.atL.k / 22.7, hood = [1080 - rd.AL.head[0], rd.AL.head[1]], topY = hood[1] + lerp(15, -33, fm.cover) * kU;   // the cloak's top edge (head frame u -> px)
    const hover = tr([[8.28, 8], [9.28, 8], [9.5, 14], [9.88, 14], [10.18, -1.5]], tt);           // u over the cloak top: 8 u, lifts 6 u to let the cloth pass, rests (dent 1.5 u) from 10.18
    const kk = 0.22 * 1920 / (EKP.part("head-lure").h * EKP.SHEET.head), tipT = [hood[0], topY - hover * kU];
    LK.mood(th);
    // the king is drawn mirrored (faces left to the riders): the group is flipped about x = 800; the moon rim flips with it
    // item 10 (SOL-P1): the arm has a fixed length, so aimed along its ray it stopped short of the mound (the gap); the king is now shifted (whole figure, <= 100 px) so the fingertips land EXACTLY on tipT;
    // from 9.88 hand-rest = the tip on the mound's top (dent 1.5 u); the king group is drawn after the riders + cover, so the hand is always in FRONT of the cover layer
    const k5 = { view: "34", head: "head-lure", arm: "reach", hand: tt < 9.88 ? "hand-reach" : "hand-rest", k: kk, glow: true, moonDir: [0.5, -0.87], headRot: 20, afterFan: [-35, -50, -65] }, tM = [2 * 800 - tipT[0], tipT[1]];
    let ko = aim(k5, [800, 1000], tM); { const mm = K.quiet(() => EKP.king({ ...ko, t: tt }).m), dd = [tM[0] - mm.tip[0], tM[1] - mm.tip[1]], cap = Math.min(1, 100 / (Math.hypot(dd[0], dd[1]) || 1)); ko = { ...ko, x: ko.x + dd[0] * cap, y: ko.y + dd[1] * cap }; }
    const kg = K.king(ko);
    K.face(1080 - rd.A.head[0], rd.A.head[1], 70); K.face(800, 1000, 190);
    const pool = E.rings(230, 1650, 200, Mc().lamp, 0.4);
    return rg.svg + pool + `<g transform="translate(1080 0) scale(-1 1)">${h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + rd.svg + h.layers.front + `<g>${h.reins(rd.A.gripL, { by: "father.L" })}</g>`}</g>` + `<g transform="translate(1600 0) scale(-1 1)">${kg.back + kg.ribbons + kg.arm}</g>`;
  }, { capY: 420 });

  // ================================================================ 6
  // FIX 4 (3 Dec): the board draws the cloak's inside (the sets' uc 6 tent read as a yellow door): teal-dark lining (M.cloakS mixed 0.6 with the UC6 dark = M.sky1, assumption), the ochre lining band only along the slit's edges, the slit a dark-blue
  // night gap (x 80-220) with fog tongues coming in, the father's brown coat front on the right third; Lukas lies tilted 12 deg: only his hood + face + one mittened hand at the chin (the figure clipped above the collar).
  add("6", () => K.LN("L04").end + 0.18, (u, x) => {
    const tt = x.tt, th = 0.35;
    return K.push(lerp(1.0, 1.03, E01(u / x.d)), 600, 1050, () => {
      LK.mood(th); const M = Mc(), Lp = E.light("UC6", th); LK.mood(th);
      const open = tr([[11.4, 0.8], [12.0, 0.45]], tt), shiver = tt >= 11.6 && tt <= 12.1 ? 2 * Math.sin(TAU * 6 * tt) : 0, lk = tr([[10.78, 0], [10.95, -1], [11.4, -1], [11.7, 0]], tt);
      const base = L.mix(M.cloakS, M.sky1, 0.6), lit = L.mix(base, M.cloak, 0.45), deep = L.mix(base, LK.INK, 0.35);
      const slitD = "M150,600 C 214,800 226,1250 164,1500 C 112,1420 82,900 150,600 Z";
      const ink = (d, w, sd) => LK.ink(d, w, sd, 1);
      let bg = `<rect x="-100" y="-100" width="1280" height="2120" fill="${base}"/>`;
      bg += `<clipPath id="erl6c"><rect x="-100" y="-100" width="1280" height="2120"/></clipPath><g clip-path="url(#erl6c)">` + LK.patches([-100, 0, 1180, 1920], [lit, deep, L.mix(base, M.cloakS, 0.5)], 61, 9, 0.5);
      for (const [d, c, w, a] of [["M-60,300 C 300,420 520,380 900,160", lit, 70, 0.4], ["M-60,1500 C 260,1380 420,1700 700,1900", deep, 90, 0.5], ["M300,0 C 380,500 300,1100 420,1920", deep, 60, 0.4], ["M520,250 C 640,640 700,1200 560,1800", lit, 46, 0.35], ["M-80,800 C 40,900 60,1200 -80,1400", deep, 80, 0.5]])
        bg += `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${a}"/>`;
      bg += LK.dabs([-60, 0, 1100, 1900], 120, 71, [lit, deep, L.mix(base, M.cloak, 0.2)], 46, 7, 0.4) + `</g>`;
      // the slit: ochre lining band along its edges only, the night gap inside, a faint moon haze at its top
      bg += `<path d="${slitD}" fill="none" stroke="${Lp.lining[1]}" stroke-width="40" stroke-linejoin="round"/><path d="${slitD}" fill="none" stroke="${Lp.lining[0]}" stroke-width="24" stroke-linejoin="round"/>`;
      bg += `<clipPath id="erl6s"><path d="${slitD}"/></clipPath><path d="${slitD}" fill="${M.sky1}"/><g clip-path="url(#erl6s)">${LK.lightBlobs(150, 760, [50, 110], M.moon, [0.1, 0.07], 5, 1.6)}${LK.patches([80, 600, 230, 1500], [M.sky0, M.sky2], 8, 3, 0.45)}</g>` + ink(slitD, 4, 7);
      // the father's coat front (brown) fills the right third
      const coat = "M1120,260 C 930,340 790,640 764,1060 C 752,1460 806,1760 880,1960 L1120,1960 Z", cc = L.mix(M.coat, base, 0.1), cs = L.mix(M.coatS, base, 0.1);
      bg += `<clipPath id="erl6k"><path d="${coat}"/></clipPath><path d="${coat}" fill="${cs}"/><g clip-path="url(#erl6k)"><path d="${coat}" fill="${cc}" transform="translate(30 -6)"/>${LK.patches([760, 260, 1120, 1960], [cs, L.mix(cc, M.cloak, 0.25)], 17, 5, 0.4)}${LK.dabs([760, 300, 1120, 1900], 60, 81, [cs, L.mix(cc, M.lamp, 0.12)], 40, 7, 0.4)}<path d="M980,500 C 930,900 940,1300 1000,1800" fill="none" stroke="${cs}" stroke-width="16" opacity="0.6" stroke-linecap="round"/></g>` + ink(coat, 4, 9);
      // Lukas: face + hood + one mittened hand at the chin, figure clipped above the collar, lying tilted 12 deg
      const lu = EP.lukas({ light: "lantern", cold: 0.2, t: tt }), pose = { ...EP.stand(tt), head: { yaw: 10, tilt: shiver, nod: 0 }, breath: 0.6, hands: { L: { px: [560, 1245], pose: "grip", touch: "lukas6" }, R: { hide: true } }, expr: { open: tt < 11.4 ? 0.8 : open, brow: 0.3, look: lk, sweat: 1, flush: 1 }, talk: 0 };
      const a0 = { x: 600, y: 1700, k: 420, yaw: 10, owner: "lukas6" }, hd = K.quiet(() => EP.joints(lu, pose, a0).Jp.head), at = { ...a0, x: a0.x + 600 - hd[0], y: a0.y + 1050 - hd[1] };
      const fig = EP.drawFigure(lu, pose, at); K.face(600, 1050, 150);
      const fid = "erl6f", figG = `<clipPath id="${fid}"><path d="M150,380 L1050,380 L1050,1290 C 950,1390 800,1425 600,1425 C 400,1425 250,1390 150,1290 Z"/></clipPath><g transform="rotate(12 600 1050)"><g clip-path="url(#${fid})">${fig}</g></g>`;
      const fold = "M80,1500 C 350,1400 800,1390 1100,1480 L1100,2000 L80,2000 Z", fid2 = "erl6g", foldG = `<clipPath id="${fid2}"><path d="${fold}"/></clipPath><path d="${fold}" fill="${deep}"/><g clip-path="url(#${fid2})"><path d="${fold}" fill="${lit}" opacity="0.5" transform="translate(0 -16)"/>${LK.patches([80, 1400, 1100, 2000], [lit, base, deep], 33, 5, 0.45)}${LK.dabs([80, 1420, 1100, 1950], 40, 91, [lit, deep], 50, 7, 0.4)}<path d="M200,1620 C 420,1540 700,1560 900,1700" fill="none" stroke="${lit}" stroke-width="30" stroke-linecap="round" opacity="0.4"/></g>` + ink(fold, 4, 12);   // the cloak's fold under the chin hides the figure's cut
      let tg = ""; const len = 40 + 380 * E01(u / x.d);
      for (const [yy, sd] of [[1000, 3], [1180, 4]]) tg += E.tongue(120, yy, len, 90, sd, [Mc().fogL, Mc().fog], { a: 0.8, curl: 1.2 });
      const slit = E.rings(250, 1050, 200, Mc().lamp, 0.3, { sq: 1.8, seed: 5 });
      return bg + figG + foldG + tg + slit;
    });
  }, { capY: 420 });

  // ================================================================ 7
  const wideCam = { x: 540, y: 883, z: 1.10 };
  add("7", () => K.WD("L05", "his") - 0.1, (u, x) => {
    const tt = x.tt, th = 0.3; LK.mood(th);
    const r = E.forest(wideCam, tt, { view: "wide", light: "LF", threat: th, ph: 0, speed: 8.8 }); LK.mood(th);
    const hx = 440, gy = 1560, k = 3.4, h = EH.horse({ x: hx, y: gy, k, yaw: 90, gait: "gallop", ph0: 0.5, light: "lantern", lantern: 1 }, tt), s = h.seat;
    const rd = K.riders({ x: s.x, y: s.y, k: 27 * k, yaw: 90, rot: s.rot * 0.5 }, "A", { lean: 15, expr: { open: 1, brow: -0.15 } }, { head: { yaw: 150 }, faceVisible: false, expr: { open: 0.3 } }, { lukas: { cover: 1 } });
    const kk = 0.46, headT = [(760 - 540) / 1.1 + 540, (600 - 960) / 1.1 + 883];   // item 19 (SOL-P1): the face centre at screen (760, 600): crown + head above the treeline in the upper third (head 146 px tall)
    const kg = K.king(aim({ view: "side", head: "head-profile", arm: null, k: kk, moon: [300, 760], glow: true }, headT, null, false));
    const Lp = E.light("LF", th); LK.mood(th);
    const band = E.fogBank(Lp, (1230 - 960) / 1.1 + 883, (1400 - 960) / 1.1 + 883, 6, { a: 0.9 });
    K.face(rd.A.head[0], rd.A.head[1], 60);
    return r.layers.back + E.frame(wideCam, kg.back + band + h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + kg.ribbons + rd.svg + h.layers.front + `<g>${h.reins(rd.A.gripL, { by: "father.L" })}</g>`) + r.layers.front;
  }, { capY: 420 });

  // ================================================================ 8
  add("8", () => K.WD("L05", "to"), (u, x) => {
    const tt = x.tt, th = 0.3;
    return K.push(lerp(1.0, 1.07, E01(u / x.d)), 600, 1000, () => {
      const rg = rigBack(tt, th);
      const snap = tr([[14.00, 0], [14.075, 1], [14.15, 0]], tt), spur = tr([[14.00, 0], [14.10, 1], [14.40, 0]], tt);
      let tg = ""; for (let i = 0; i < 4; i++) tg += E.tongue(-420 + 80 * u + i * 60, 940 + i * 100, 480, 90, 7 + i, [Mc().fogL, Mc().fog], { a: 0.8, curl: 1 });
      const rd = K.riders({ x: 560, y: 1500, k: 360, yaw: 50, rot: 0 }, "A", { lean: 18 + 6 * spur, expr: { open: 0.85, brow: -0.3 }, hands: { L: { at: [5, 26 - 6 * snap, 34], pose: "grip", holds: "eh.reins" } } }, { head: { yaw: 150 }, faceVisible: false },
        { fit: { who: "father", at: [600, 1000], k: 360, yaw: 50 }, father: { wind: 1 }, lukas: { cover: 1 } });
      const g = rd.A.gripL;
      const reins = `<path d="M${g[0]},${g[1]} Q${g[0] - 30},${g[1] + 300} ${g[0] - 60},2000" fill="none" stroke="${Mc().leather}" stroke-width="9" stroke-linecap="round"/>`;
      K.face(600, 1000, 110); logProp({ id: "eh.reins", at: [g[0] - 30, g[1] + 150], base: g, grip: g, heldBy: "father.L" });
      return rg.svg + tg + rd.svg + reins;
    });
  }, { capY: 420 });

  // ================================================================ 9 / 9b (the whisper)
  add("9", () => K.LN("L06").at - 0.15, (u, x) => {
    // item 9 (SOL-P1): the boy's turn runs 15.70-16.00 under the cloak, the face opening grows 0 -> 1 over 0.3 s from 15.90 (eased) and the cloak edge folds back with it (cover 1 -> 0.85);
    // the face is drawn from the first frame of the opening (it used to switch on at half-open = the pop)
    const tt = x.tt, th = 0.45, bob = bobPx(tt, 3), g = E01((tt - 15.08) / 0.82), turn = E01((tt - 15.70) / 0.30), peek = E01((tt - 15.90) / 0.30);
    const rg = rigBack(tt, th);
    const rd = K.riders({ x: 560, y: 1625 + bob, k: 108, yaw: 70, rot: 0 }, "A", { lean: 12 }, { head: { yaw: lerp(-115, -20, turn) }, faceVisible: tt >= 15.90, expr: { open: 1, brow: 0.5, look: -0.6, lookY: -0.8 } }, { fit: { who: "lukas", at: [620, 1040 + bob], k: 230 }, lukas: { cover: lerp(1, 0.85, peek), gap: peek } });
    const hd = rd.AL.head;
    // item 8: neck 0.45 (was 0.55), bent (hook), the joint behind the collar
    const kg = K.king(aim({ view: "side", head: "head-whisper", arm: "hang", hand: "hand-rest", neckAngle: 45, neckLen: 0.45, neckBend: 0.2, neckUnder: true, k: 1.1, headRot: 12 * peek + 20, moon: [230, 560], afterFan: [-35, -50, -65] }, [lerp(300, 520, g), lerp(800, 920, g)], null, false));
    K.face(520, 920, 130); K.face(hd[0], hd[1], 70);
    return rg.svg + kg.back + saddle(rd) + rd.svg + kg.ribbons + kg.arm + K.fogOver(1500, 1900, 6, 0.5);
  }, { capY: 420 });
  add("9b", () => K.WD("L06", "little") - 0.1, (u, x) => {
    const tt = x.tt, th = 0.5;
    return K.push(lerp(1.0, 1.04, E01(u / x.d)), 500, 1050, () => {
      const rg = rigBack(tt, th), sw = tr([[17.3, 0], [17.4, 1], [17.55, 0]], tt), nod = tr([[16.88, 0], [17.05, 4], [17.4, 0]], tt), sl = E01((tt - 16.80) / 0.25);
      const rd = K.riders({ x: 560, y: 1500, k: 360, yaw: 70, rot: 0 }, "A", { lean: 12 }, { head: { yaw: -10, tilt: 0, nod: 3 * sw }, expr: { open: 0.7, brow: 0.5, look: lerp(0.3, -0.9, sl), lookY: 0 } }, { fit: { who: "lukas", at: [640, 1150], k: 360 }, lukas: { cover: 1, gap: 1 } });
      // item 4 (SOL-P1): the mouth works on the words: head-whisper <-> head-lure swapped on one frame at each word onset (lure for 0.18 s, then whisper; ring tilts 6.5 vs 5.9 deg -> headRot +0.6 on the whisper),
      // head tilt +-3 deg (0.8 Hz) and a 1.5 % breath scale at 0.4 Hz; the body is placed once from the whisper's face centre so a swap never shifts it; hair + ribbons keep their own sway
      const onsets = ["little", "one"].map((w) => K.WD("L06", w)), lureNow = onsets.some((o) => tt >= o && tt < o + 0.18);
      const o9 = aim({ view: "side", head: "head-whisper", arm: "hang", hand: "hand-rest", neckAngle: 45, k: 1.8 * (1 + 0.015 * Math.sin(TAU * 0.4 * tt)), headRot: 32 + nod + 3 * Math.sin(TAU * 0.8 * tt) + 0.6, moon: [230, 560], afterFan: [-35, -50, -65] }, [360, 950], null, false);
      const hd = rd.AL.head, kg = K.king(lureNow ? { ...o9, head: "head-lure", headRot: o9.headRot - 0.6 } : o9);
      K.face(360, 950, 170); K.face(hd[0], hd[1], 120);
      return rg.svg + rd.svg + kg.back + kg.ribbons + kg.arm + puff(hd[0] + 60, hd[1] + 120, tt, 1.3, 2.2, "#f4fbff");
    });
  }, { capY: 420 });

  // ================================================================ 10 / 10b (gold)
  // items 15 + 16 (SOL-P1): board-drawn gold. goldRing = the carousel's 9 lights on an ellipse (the set's: 180 x 55 px, phase t * PI) at scale k, drawn by the board IN FRONT of cape + trees;
  // goldWrap = 3 loose spiral ribbons round the wrist (axis along the forearm, 2.2 turns, amplitude 30 -> 100 px), growing over 0.8 s from `t0`
  const goldRing = (cx, cy, t, k) => Array.from({ length: 9 }, (_, i) => { const th = t * Math.PI + i * TAU / 9; return { x: cx + 180 * k * Math.cos(th), y: cy + 55 * k * Math.sin(th), z: Math.sin(th), i }; }).sort((a, b) => a.z - b.z)
    .map((d) => { const r = (18 + (d.z + 1) * 4) * k; return `<circle cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="${(r * 2.1).toFixed(1)}" fill="#ffd46a" opacity="0.2"/><circle cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="${(r * 1.5).toFixed(1)}" fill="#ffd46a" opacity="0.3"/><circle cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="${r.toFixed(1)}" fill="#ffd46a"/><circle cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="${(r * 0.45).toFixed(1)}" fill="#fff0b0"/>`; }).join("");
  const goldWrap = (wx, wy, g, tt) => { if (g <= 0) return ""; let o = ""; const ax = [-0.788, -0.616], nx = [0.616, -0.788];
    for (let j = 0; j < 3; j++) { const pts = [], N = 36; for (let i = 0; i <= N; i++) { const u = i / N * g, a = j * 2.09 + u * 2.2 * TAU + 0.8 * tt, amp = (30 + 70 * u) * (1 + 0.15 * Math.sin(3 * tt + j)), along = (u - 0.45) * 420, off = amp * Math.sin(a);
        pts.push([wx + ax[0] * along + nx[0] * off, wy + ax[1] * along + nx[1] * off]); }
      const d = "M" + pts.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" L");
      o += `<path d="${d}" fill="none" stroke="#e8b84a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/><path d="${d}" fill="none" stroke="#fff0b0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>`; }
    return o; };
  const ramp = (u) => (u < 0.4 ? u * u / 0.8 : 0.2 + (u - 0.4));   // carousel clock: spin 0 -> 0.5 rev/s in 0.4 s, then constant (goldCarousel turns 0.5 rev/s per unit of t)
  add("10", () => K.WD("L06", "i") - 0.15, (u, x) => {
    const tt = x.tt, th = 0.35;
    return K.push(lerp(1.0, 1.04, E01(u / x.d)), 540, 1150, () => {
      LK.mood(th);
      const r = E.forest(E.CAM.roadside, 40 + ramp(u), { view: "roadside", light: "LF", threat: th, ph: 0, gold: 1, ring: false }); LK.mood(th);
      const kU = 220 / 22.7, rd = K.riders({ x: 900, y: 1700, k: 27 * kU, yaw: 60, rot: 0 }, "A", { lean: 12 }, { head: { yaw: -20 }, expr: { open: 1, brow: 0.3, look: -0.8 + 0.3 * Math.sin(TAU * 0.5 * u), lookY: 0 } }, { fit: { who: "lukas", at: [860, 1000], k: 220 }, measure: true });
      const hs = K.quiet(() => EH.horse({ x: 0, y: 0, k: kU, yaw: 55, gait: "gallop", ph0: 0.5, light: "lantern", lantern: 1 }, tt)).seat;
      const sx = rd.atF.x - hs.x, sy = rd.atF.y - hs.y; LK.mood(th);
      const h = EH.horse({ x: sx, y: sy, k: kU, yaw: 55, gait: "gallop", ph0: 0.5, light: "lantern", lantern: 1 }, tt), sd = h.seat;
      const rr = K.riders({ x: sd.x, y: sd.y, k: 27 * kU, yaw: 60, rot: sd.rot * 0.5 }, "A", { lean: 12 }, { head: { yaw: -20 }, expr: { open: 1, brow: 0.3, look: -0.8 + 0.3 * Math.sin(TAU * 0.5 * u), lookY: 0 } }, { lukas: { cover: 1, gap: 1 } });
      K.face(rr.AL.head[0], rr.AL.head[1], 90);
      return r.layers.back + h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + rr.svg + h.layers.front + r.layers.front + goldRing(400, 700, 40 + ramp(u), 1.4);   // item 15: the ring in front of the cape + trees, in the clear sky, 1.4x
    });
  }, { capY: 420 });
  add("10b", () => K.WD("L06", "golden") - 0.3, (u, x) => {
    const tt = x.tt, th = 0.4, z = lerp(1.0, 1.03, E01(u / x.d)), prog = E01((tt - 19.92) / 1.28);
    return K.push(z, 500, 1250, () => {
      const rg = rigBack(tt, th);
      const gh = EP.giftHand(500, 1250, 32.2, { cloak: true, t: tt, id: "g10", bloom: () => "" });   // item 18: no flower on the palm before 23.6 s (gold only)
      LK.mood(th);
      const gc = E.goldCarousel(200, 620, 40 + ramp(0.4 + u), { prog: 0 });   // item 16: no tether threads from the set; the wrap = 3 loose spiral ribbons round the wrist, growing over 0.8 s
      return rg.svg + gh.svg + gc + goldWrap(gh.wrist[0], gh.wrist[1], E01((tt - 19.92) / 0.8), tt);
    });
  }, { capY: 420 });

  // ================================================================ 11 (flowers)
  add("11", () => K.WD("L06", "flowers") - 0.15, (u, x) => {
    const tt = x.tt, th = 0.45, e = E01(u / x.d), cam = { x: lerp(540, 600, e), y: 960, z: lerp(1.0, 1.06, e) };
    LK.mood(th);
    const r = E.forest(cam, tt, { view: "verge", light: "LF", threat: th, ph: 0, flowers: 1, chestX: 640, scroll: { speed: 8.8, t: tt } }); LK.mood(th);
    const h = EH.horse({ x: 1000, y: 1560, k: 6.5, yaw: 75, gait: "gallop", ph0: 0.5, light: "lantern", lantern: 0 }, tt), sd = h.seat;
    // FIX 5: no empty saddle: the riders sit it (FIX-P1-1 option 2: the riders' legs + stirrups; the whole pair, Lukas covered, so the crop still reads horse-with-riders)
    const rd = K.riders({ x: sd.x, y: sd.y, k: 27 * 6.5, yaw: 75, rot: sd.rot * 0.5 }, "A", { lean: 14, expr: { open: 1, brow: -0.15 } }, { head: { yaw: 150 }, faceVisible: false, expr: { open: 0.3 } }, { lukas: { cover: 1 } });
    const lift = E01((tt - 22.40) / 1.2), fx = lerp(420, 620, lift), fy = lerp(1500, 900, lift) - 140 * Math.sin(Math.PI * lift) * 0.6;
    const fl = ED.flower(fx, fy, 14, { floating: 1, open: 1, t: tt, glow: 0.6, frost: 0.4 }), halo = E.flowerHalo(fx, fy, 0.7);   // item 17: flower k x1.6, halo alpha 0.5 of before (petals read)
    let motes = ""; if (tt > 22.40) for (let i = 0; i < 3; i++) { const a = clamp((tt - 22.40 - i * 0.18) / 0.9); if (a > 0 && a < 1) motes += `<circle cx="${(fx - 20 + 30 * i - 40 * a).toFixed(1)}" cy="${(fy + 60 + 120 * a).toFixed(1)}" r="${6 - 2 * i}" fill="${Mc().flowerL}" opacity="${(0.8 * (1 - a)).toFixed(2)}"/>`; }
    return r.layers.back + E.frame(cam, h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + rd.svg + h.layers.front + `<g>${h.reins(rd.A.gripL, { by: "father.L" })}</g>` + halo + fl.svg + motes) + r.layers.front;
  }, { capY: 420 });

  // ================================================================ 12
  add("12", () => K.LN("L07").at - 0.3, (u, x) => {
    const tt = x.tt, th = 0.5;
    return K.push(lerp(1.0, 1.06, E01(u / x.d)), 500, 1150, () => {
      const rg = rigBack(tt, th), re = E01((tt - 23.80) / 0.80);
      const rd = K.riders({ x: 560, y: 1500, k: 360, yaw: 70, rot: 0 }, "A", { lean: 12 }, { head: { yaw: -15 }, talk: K.talk("L07", tt), expr: { open: 0.75, brow: 0.3, look: -0.7, lookY: 0 }, hands: { R: { on: undefined, px: [lerp(600, 440, re), lerp(1300, 1140, re)], pose: tt < 24.0 ? "hold" : "open", elbow: 1, front: true } } }, { fit: { who: "lukas", at: [720, 1000], k: 300 }, lukas: { cover: 1, gap: 1 } });
      const fl = ED.flower(370, 1010, 11, { floating: 1, open: 1, t: tt, glow: 0.6, frost: 0.4 });
      K.face(rd.AL.head[0], rd.AL.head[1], 110);
      // item 11 (SOL-P1): glow radius 0.6 of before (rings 150 -> 90, halo k 2 -> 1.2) so the hand and the petals read; the arm (hands.R.front) comes out over the cloak opening
      return rg.svg + rd.svg + E.rings(380, 1010, 70, "#cfe6ff", 0.15) + E.flowerHalo(370, 1010, 0.6) + fl.svg;
    });
  }, { capY: 420 });

  // ================================================================ 13 (the grab)
  add("13", () => K.LN("L08").at - 0.25, (u, x) => {
    const tt = x.tt, th = 0.55, k = 32.2;
    // item 5 (SOL-P1): the pull 25.45-26.10 is one eased move of the boy's wrist AND the father's grip on it (his R elbow is fixed, elbow 1: the IK used to flip sides at 25.93-26.10, the forearm snap)
    const pull = E01((tt - 25.45) / 0.65), desc = E01((tt - 25.19) / 0.26), pulse = Math.max(0, Math.sin(Math.PI * clamp((tt - 25.19) / 0.3)));
    const dx = 270 * pull, dy = 270 * pull;   // 270 px down-right, eased
    LK.mood(th);
    const gh = EP.giftHand(520 + dx, 1200 + dy, k, { cloak: true, t: tt, id: "g13", close: E01((tt - 25.45) / 0.2), bloom: (px, py, kk) => E.flowerHalo(px, py, kk / 12 * (1 + 0.25 * pulse)) + ED.flower(px, py - 60 * (1 - desc), kk, { open: 1, glow: 0, frost: 0.3, floating: 0, t: tt }).svg });
    LK.mood(th);
    // the father (seated, off frame 872 px per head): his R hand grips the boy's wrist (px target) from 25.45
    const fa = EP.father({ hat: true, light: "dark", wind: 0, t: tt }), fp = EP.ride("father", { carry: "A", t: tt, lean: 0, hands: { R: { on: undefined, px: [gh.wrist[0] + 10, gh.wrist[1] + 10], pose: tt >= 25.45 ? "grip" : "open", elbow: 1 } } });
    const fig = EP.drawFigure(fa, fp, { x: 1350, y: 2350, k: 872, yaw: 90, owner: "father13" });
    // item 13 (SOL-P1): no alpha-faded straight-edged overlay: the father's cloak is an OPAQUE drawn shape with a curved top edge that sweeps up over the arms 26.00-26.35 (translation only)
    const flap = E01((tt - 26.0) / 0.35), M = Mc();
    const cl0 = "M-140,560 C 260,470 760,720 1240,1000 L1240,2300 L-140,2300 Z", cl1 = "M-140,640 C 300,600 780,780 1240,1060";
    const flapSvg = flap > 0 ? `<g transform="translate(0 ${(1500 * (1 - flap)).toFixed(0)})"><path d="${cl0}" fill="${M.cloak}"/><path d="${cl1}" fill="none" stroke="${M.cloakS}" stroke-width="26" stroke-linecap="round" opacity="0.7"/><path d="${cl0}" fill="none" stroke="${LK.INK ?? "#0b0e1a"}" stroke-width="8" stroke-linejoin="round"/></g>` : "";
    const glow = tt >= 26.30 ? LK.lightBlobs(520 + 270, 1200 + 270, [200, 130, 70], "#cfe6ff", [0.12, 0.18, 0.28].map((a) => a * E01((tt - 26.30) / 0.2)), 17, 1) : "";
    return `<rect width="1080" height="1920" fill="${M.sky1}"/>` + gh.svg + fig + E.moonPatch([[260, 1050], [760, 1050], [780, 1350], [300, 1400]], { seed: 4 }).slice(0, 0) + flapSvg + glow;
  }, { capY: 420 });

  // ================================================================ 14
  add("14", () => K.WD("L08", "it's") - 0.15, (u, x) => {
    const tt = x.tt, th = 0.35, bob = bobPx(tt, 3);
    const rg = rigBack(tt, th), e = E01((tt - 26.90) / 1.2);
    const rd = K.riders({ x: 560, y: 1500, k: 300, yaw: 40, rot: 0 }, "A", { lean: 14, head: { nod: 18 }, expr: { open: 0.9, brow: 0.2, smile: lerp(0, 0.4, E01((tt - 27.2) / 0.3)) } }, { head: { yaw: 150 }, faceVisible: false },
      { fit: { who: "father", at: [640, 1050 + bob], k: 300 }, father: { wind: 1 }, lukas: { cover: 1 } });
    // item 6 (SOL-P1): the fog band lies BELOW his chin only (top edge >= face y + 140 px), from 26.7; he straightens (head pitch 18 -> 0) over 26.80-27.40 with head-lure (the smile) clear above the fog
    const fyy = lerp(880, 820, e), pr = E01((tt - 26.80) / 0.60), fe = E01((tt - 26.70) / 0.40);
    const kg = K.king(aim({ view: "34", head: "head-lure", arm: "hang", hand: "hand-rest", k: 0.9, headRot: lerp(18, 0, pr), moon: [230, 560] }, [lerp(260, 200, e), fyy], null, false));
    let leaves = ""; const gu = tt - 27.00; if (gu > 0 && gu < 0.8) for (let i = 0; i < 12; i++) { const a = gu / 0.8, lx = 1200 - (1400 * a + 60 * i) + 40 * Math.sin(i), ly = 700 + 90 * i % 700 + 40 * Math.sin(a * 8 + i); leaves += E.leaf(lx, ly, 14, 40 * i + 300 * a, [Mc().dirt2, Mc().barkL, Mc().grass2][i % 3]); }
    let tg = ""; for (let i = 0; i < 3; i++) tg += E.tongue(60 + 90 * i, fyy + 140 + 130 + 70 * i, 360, 110, 31 + i, [Mc().fogL, Mc().fog], { a: 0.85 * fe });
    K.face(rd.A.head[0], rd.A.head[1], 100); K.face(lerp(260, 200, e), lerp(880, 820, e), 120);
    return rg.svg + kg.back + tg + rd.svg + kg.ribbons + kg.arm + leaves;
  }, { capY: 420 });

  // ================================================================ 15 (the fist)
  add("15", () => K.LN("L08").end + 0.35, (u, x) => {
    const tt = x.tt, th = 0.9;
    return K.push(lerp(1.0, 1.02, E01(u / x.d)), 540, 1050, () => {
      const rg = E.rig(E.CAM.rig, tt, { uc: 15, threat: th, ph: 0 }); LK.mood(th);
      const fr = E01((tt - 28.40) / 0.9), sq = tt >= 28.30 && tt < 28.5 ? 1.02 : 1;
      const lu = EP.lukas({ light: "dark", swing: -10, cold: 0.6, t: tt }), pose = { ...EP.stand(0), only: "arms", hands: { R: { at: [-6, 124, 14], pose: "grip", fx: { fist: 1, frost: 0.5 * fr, glow: 1 } }, L: { hide: true } }, expr: {} };
      const a0 = { x: 0, y: 0, k: 1400, yaw: 20, owner: "lukas15" }, g = K.quiet(() => EP.joints(lu, pose, a0).Jp.gripR), at = { ...a0, x: 540 - g[0], y: 1050 - g[1] };
      const fig = EP.drawFigure(lu, pose, at), pulse = 0.925 + 0.075 * Math.cos(TAU * 1.0 * (tt - 28.16));
      return rg.svg + `<g transform="translate(540 1050) scale(${sq}) translate(-540 -1050)">${fig}</g>` + E.fistGlow(540, 1050, 14, pulse) + E.frost(540, 990, 120, fr, 5);
    });
  }, { capY: 420 });

  // ================================================================ 16 (out on the moonlit stretch)
  const meadCam = { x: 540, y: 870, z: 1.2 };
  add("16", () => K.LN("L08").end + 1.65, (u, x) => {
    const tt = x.tt, th = 0.2; LK.mood(th);
    // gaitBlend (HAVE.gaitBlend): gallop until 29.60, then EH.horse({ gait: "canter", from: "gallop", blend: 0.8 }) (t = s from the blend start; the gallop's phase and ground travel at the switch carry over)
    const sw = 29.60, g0 = { gait: "gallop", ph0: 0.5 }, blend = HAVE.gaitBlend && tt >= sw, can = !HAVE.gaitBlend && tt >= 29.8;
    const gst = (hx, hy) => { const b0 = { x: hx, y: hy, k: 3.4, yaw: 55, light: "lantern", lantern: 1, steam: 0.7 };
      return blend ? { ...b0, gait: "canter", from: "gallop", blend: 0.8, fromPh: EH.gaitPhase(g0, sw), ph0: 0, d0: EH.travel(g0, sw) } : can ? { ...b0, gait: "canter", ph0: 0 } : { ...b0, ...g0 }; };
    const tg = blend ? tt - sw : can ? tt - 29.8 : tt;
    const r = E.meadow(meadCam, tt, { view: "track", light: "MM", threat: th, ph: 0, scroll: { speed: 5, t: tt } }); LK.mood(th);
    const h = EH.horse(gst(460, 1520), tg), s = h.seat;
    const rd = K.riders({ x: s.x, y: s.y, k: 27 * 3.4, yaw: 55, rot: s.rot * 0.5 }, "C", { lean: tr([[29.46, 18], [30.4, 8]], tt), expr: { open: 0.9, brow: 0.1 } },
      { head: { yaw: tr([[29.46, 150], [30.10, 150], [30.30, 40], [30.60, 40], [30.70, -30]], tt) }, talk: K.talk("L09", tt), expr: { open: 1, brow: 0.5, look: 0, lookY: 0 } }, {});
    K.face(...[rd.A.head[0], rd.A.head[1]].map((v, i) => (i ? (v - 870) * 1.2 + 960 : (v - 540) * 1.2 + 540)), 70);
    return r.layers.back + E.frame(meadCam, h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + rd.svg + h.layers.front + `<g>${h.reins(rd.A.gripL, { by: "father.L" })}</g>`) + r.layers.front;
  }, { capY: 420 });

  // ================================================================ 17 (the plan)
  add("17", () => K.WD("L09", "mother") - 0.15, (u, x) => {
    const tt = x.tt, th = 0.2;
    return K.push(lerp(1.0, 1.06, E01(u / x.d)), 590, 1040, () => {
      const rg = rigBack(tt, th, "P-MEADOW"), bob = bobPx(tt, 3);
      const dip = tr([[31.14, 0], [31.26, 1], [31.46, 0], [31.54, 0], [31.66, 1], [31.86, 0]], tt), nod = tr([[30.94, 0], [31.30, 14], [32.60, 0], [33.00, 14]], tt);
      const rd = K.riders({ x: 560, y: 1500, k: 330, yaw: 70, rot: 0 }, "C", { lean: 6, head: { nod }, expr: { open: 1, brow: 0.2, look: 0.6 } },
        (c) => ({ head: { tilt: -14, nod: -25 }, talk: K.talk("L09", tt), expr: { open: 1.1, brow: 0.5, look: 0.4, lookY: -0.6 }, hands: { L: (() => { const a = c.fAnchor("fEdge"); return { on: undefined, px: [a[0], a[1] + 4 * (c.atL.k / 22.7) * dip], pose: "grip" }; })() } }),
        { fit: { who: "father", at: [690, 880 + bob], k: 330 } });
      K.face(rd.A.head[0], rd.A.head[1], 100); K.face(rd.AL.head[0], rd.AL.head[1], 100);
      // item 20 (SOL-P1): the pale fist sits UNDER a cloak fold drawn after it (the father's cloak lapping over the boy's chest, a curved edge just above the fist); only the glow leaks at the fold edge
      const gx = rd.AL.gripR?.[0] ?? 893, gy = rd.AL.gripR?.[1] ?? 1464, M = Mc(), fd = `M${gx - 150},${gy + 320} C${gx - 130},${gy - 20} ${gx - 40},${gy - 52} ${gx + 70},${gy - 44} C${gx + 140},${gy - 38} ${gx + 190},${gy - 20} ${gx + 240},${gy + 10} L${gx + 240},${gy + 320} Z`;
      const fold = `<path d="${fd}" fill="${M.cloak}"/><path d="M${gx - 118},${gy + 40} C${gx - 90},${gy - 10} ${gx - 20},${gy - 24} ${gx + 90},${gy - 14}" fill="none" stroke="${M.cloakS}" stroke-width="18" stroke-linecap="round" opacity="0.6"/><path d="${fd}" fill="none" stroke="${LK.INK}" stroke-width="6" stroke-linejoin="round"/>`;
      return rg.svg + saddle(rd) + rd.svg + fold + E.fistGlow(gx, gy - 52, 6, 0.3);
    });
  }, { capY: 420 });

  // ================================================================ 18 (the river)
  // FIX 6 (3 Dec): father from behind-right at 700 px per head (head + hat at (820,880)), R arm pointing ahead-down, Lukas's hood at his chest; the river band y 1180-1240 brighter (M.waterL, a 0.8), E.farWindow at (430,1150) with a warm glow ring r 40.
  add("18", () => K.LN("L10").at - 0.2, (u, x) => {
    const tt = x.tt, th = 0.15;
    return K.push(lerp(1.0, 1.10, E01(u / x.d)), 430, 1150, () => {
      LK.mood(th);
      const r = E.meadow(E.CAM.shoulder, tt, { view: "shoulder", light: "MM", threat: th, ph: 0, window: 0 }); LK.mood(th);   // item 21: the set's bare window off, the board draws a farmhouse around it
      const M = Mc(), pt = E01((tt - 33.30) / 0.30), bob = 5 * Math.sin(TAU * 2 * tt);
      const rd = K.riders({ x: 900, y: 2300 + bob, k: 700, yaw: 160, rot: 0 }, "C", (c) => ({ lean: 6, hands: { R: { on: undefined, px: [lerp(900, 650, pt), lerp(1500, 1330, pt)], pose: pt > 0.5 ? "point" : "palm" } } }), { head: { yaw: 150 } },
        { fit: { who: "father", at: [1100, 880 + bob], k: 700, yaw: 160 }, father: { wind: 1 } });
      let riv = ""; const top = (xx) => 1180 + 5 * Math.sin(xx / 90), bot = (xx) => 1240 + 4 * Math.sin(xx / 70 + 1);
      const xs = Array.from({ length: 14 }, (_, i) => -60 + i * 90);
      riv += `<path d="M${xs.map((xx) => xx + "," + top(xx).toFixed(1)).join(" L")} L${xs.slice().reverse().map((xx) => xx + "," + bot(xx).toFixed(1)).join(" L")} Z" fill="${M.waterL}" opacity="0.8"/>`;
      for (let i = 0; i < 9; i++) { const xx = 20 + i * 120 + 30 * Math.sin(i * 2.1 + tt * 1.5), yy = 1195 + 40 * ((i * 37) % 10) / 10; riv += `<path d="M${xx},${yy} l${50 + 20 * (i % 3)},0" stroke="${M.moon}" stroke-width="4" stroke-linecap="round" opacity="${(0.5 + 0.4 * Math.sin(tt * 3 + i) ** 2).toFixed(2)}"/>`; }
      const hc = LK.mix ? LK.mix(M.sky2, LK.INK, 0.45) : M.sky2, house = `<path d="M370,1184 L370,1128 L430,1088 L490,1128 L490,1184 Z" fill="${hc}" stroke="${LK.INK}" stroke-width="3" stroke-linejoin="round"/><path d="M362,1130 L430,1084 L498,1130" fill="none" stroke="${LK.INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`;   // 120 px wide: wall + gable roof, M.sky2 dark, on the far bank (item 21)
      const win = house + E.farWindow(430, 1156) + E.rings(430, 1156, 40, "#ffb040", 0.5);
      return r.layers.back + riv + win + rd.svg + r.layers.front;
    });
  }, { capY: 420 });

  // ================================================================ 19 (hold on)
  add("19", () => K.WD("L10", "hold") - 0.2, (u, x) => {
    const tt = x.tt, th = 0.15;
    const rg = E.rig(E.CAM.rig, tt, { plate: "P-MEADOW", props: 0, threat: th, ph: 0 }); LK.mood(th);
    // 10.2 E19 = EP.foldMotion("E19", t from 34.74): the father's L hand presses the boy's L palm on the cap, closes over it (thumb + red cuff), squeeze, smiles; high angle = the group turned 25 deg
    const fm = EP.foldMotion("E19", tt - 34.74);
    // item 12 (SOL-P1): 34.8 the boy's FIST on the horn; the father's L hand waits 30 px (2 u) off it, then 35.30-35.70 moves over it from the right (eased) and closes (grip from 35.55)
    const mv = E01((tt - 35.30) / 0.40), fh = fm.father.hands.L, farU = lerp(2.1, 0, mv);
    const fatherP = { ...fm.father, hands: { L: { ...fh, pose: tt < 35.55 ? "palm" : "grip", off: [-(farU + 7 * (1 - mv)), -1.5 * (1 - mv) + (fh.off?.[1] ?? 0) * mv] } } };
    const lukasP = { ...fm.lukas, hands: { L: { on: "fHorn", pose: tt >= 34.8 ? "grip" : "palm", ang: 10 } } };
    const rd = K.riders({ x: 560, y: 1500, k: 380, yaw: -70, rot: 25 }, "C", fatherP, { talk: 0, ...lukasP }, { fit: { who: "lukas", at: [600, 860], k: 320 }, lukas: { cover: fm.cover, gap: fm.gap } });
    // the horn cap is drawn where the boy's L hand is computed to grip it (EP.fatherAnchor fHorn): the saddle prop horn (brass cap at 25, -27.5 u of its origin), cap 260 px = k 35
    const hp = EP.fatherAnchor("fHorn") ?? [540, 1250], kh = 35, horn = E.saddle(hp[0] - 25 * kh, hp[1] + 27.5 * kh, kh, { hornOnly: 1 });
    const br = (x0, y0, t0, dir) => (tt >= t0 && tt < t0 + 0.6 ? puff(x0, y0, tt - t0, 0.6, 1.8, "#f4fbff", dir) : "");   // item 14: puffs from the MOUTH point (head + (70, 80) px), drifting forward-up, faded in 0.6 s
    K.face(rd.AL.head[0], rd.AL.head[1], 120); K.face(rd.A.head[0] - 55, rd.A.head[1] + 10, 65);   // the father's face is cut by the right edge (spec): the circle covers the part in frame
    const patch = E.moonPatch([[hp[0] - 260, hp[1] - 160], [hp[0], hp[1] - 260], [hp[0] + 260, hp[1] - 160], [hp[0] + 280, hp[1] + 140], [hp[0], hp[1] + 240], [hp[0] - 250, hp[1] + 130]], { seed: 6 });
    return rg.svg + patch + horn + rd.svg + E.rings(hp[0], hp[1], 330, "#cfe6ff", 0.45, { cols: ["#9fb8f0", "#cfe6ff"] }) + br(rd.AL.head[0] + 70, rd.AL.head[1] + 80, 35.59, 1) + br(rd.AL.head[0] + 70, rd.AL.head[1] + 80, 35.94, 1) + br(rd.A.head[0] - 40, rd.A.head[1] + 140, 35.14, -1) + br(rd.A.head[0] - 40, rd.A.head[1] + 140, 35.34, -1);
  }, { capY: 420 });

  return S;
}

// shot starts typed in the spec's block headers (1x s): the board stops if an anchor expression lands > 0.05 s off
export const SPEC_STARTS = { "1": 0, "2": 2.01, "3": 4.25, "4": 5.81, "5": 8.28, "6": 10.78, "7": 12.61, "8": 13.68, "9": 15.08, "9b": 16.52, "10": 17.93, "10b": 19.92, "11": 21.39, "12": 23.63, "13": 25.19, "14": 26.70, "15": 28.16, "16": 29.46, "17": 30.94, "18": 33.28, "19": 34.74 };

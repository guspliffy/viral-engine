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
  // the board's cloak shape over Lukas's head (MISSING 3 fallback): M.cloak, one shade crescent M.cloakS, LK.ink 3 px; c = head centre px, r = radius px, up = extra height px over the hood point
  const cover = (c, r, up = 0, rot = 0, a = 1) => {
    const M = Mc(), top = c[1] - r * 0.95 - up, yb = c[1] + r * 1.15, ry = yb - top, rx = 1.2 * r;
    const d = `M${c[0] - rx},${yb} L${c[0] - rx},${top + ry * 0.55} A${rx},${ry * 0.55} 0 0 1 ${c[0] + rx},${top + ry * 0.55} L${c[0] + rx},${yb} Z`;
    const dS = `M${c[0] + rx * 0.35},${top + 0.08 * ry} A${rx * 0.65},${ry * 0.5} 0 0 1 ${c[0] + rx},${top + ry * 0.55} L${c[0] + rx},${yb} L${c[0] + rx * 0.6},${yb} Q${c[0] + rx * 0.95},${top + ry * 0.55} ${c[0] + rx * 0.35},${top + 0.08 * ry} Z`;
    return `<g opacity="${a}" transform="rotate(${rot} ${c[0]} ${c[1]})"><path d="${d}" fill="${M.cloak}"/><path d="${dS}" fill="${M.cloakS}"/><path d="${LK.ink(d, 3, 11, 1)}" fill="none"/></g>`;
  };
  // the king's puppet placed so its face centre lands on headT and its reach arm's tip on the ray toward tipT (the arm length is fixed): the sheets' aimKing
  const aim = (base, headT, tipT, arm = true) => {
    const m0 = K.quiet(() => EKP.king({ ...base, x: 0, y: 0, armRot: 0, t: K.tt }).m), x = headT[0] - m0.head[0], y = headT[1] - m0.head[1];
    if (!arm || !tipT || !m0.shoulder) return { ...base, x, y };
    const sh = [m0.shoulder[0] + x, m0.shoulder[1] + y], tp = [m0.tip[0] + x, m0.tip[1] + y];
    const armRot = (Math.atan2(tipT[1] - sh[1], tipT[0] - sh[0]) - Math.atan2(tp[1] - sh[1], tp[0] - sh[0])) * 180 / Math.PI;
    return { ...base, x, y, armRot: Math.round(armRot * 100) / 100 };
  };
  // an arm alone (EKP.arm) with the shoulder solved so the tip lands on tipT, the arm coming from direction `dir` (deg, screen: 0 = along +x)
  const armTo = (o, tipT, dir) => {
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
      const kg = K.king({ ...aim({ ...base, t: tt, moon: [moon.x, moon.y] }, headC, tipT) });
      const rd = K.riders({ x: s.x, y: s.y, k: 27 * PXU, yaw: 50, rot: s.rot * 0.5 }, "A", f0Pose.F, f0Pose.Lk, {});
      K.face(headC[0], headC[1], 90); K.face(rd.AL.head[0], rd.AL.head[1], 70); K.face(rd.A.head[0], rd.A.head[1], 70);
      return r.layers.back + kg.back + h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + kg.ribbons + rd.svg + h.layers.front + `<g>${h.reins(rd.A.gripL, { by: "father.L" })}</g>` + kg.arm + r.layers.front
        + K.fogOver(1380, 1720, 3, 0.6, { clip: [-200, 600] });
    });
  }, { capY: 420 });

  // ================================================================ 2
  const headSeq = (tt) => (tt < 2.30 ? "head-profile" : tt < 2.80 ? "head-turn" : "head-lure");
  add("2", () => WD("L01", "erlking") + 0.25, (u, x) => {
    const tt = x.tt, th = 0.45;
    return K.push(lerp(1.0, 1.05, E01(u / x.d)), 560, 1010, () => {
      const rg = rigBack(tt, th);
      const hn = HAVE.headTurn ? undefined : headSeq(tt), hr = lerp(10, 20, E01((tt - 2.11) / 0.79));
      const base = { view: "34", head: hn ?? "head-lure", headRot: hr, arm: "reach", hand: "hand-reach", k: 2.2, glow: true, moon: [230, 560] };
      const kg = K.king(aim(base, [560, 1010], [980, 1700]));
      const rd = K.riders({ x: 560, y: 1500, k: 360, yaw: 70, rot: 0 }, "A", { lean: 12 }, { head: { yaw: 130 }, faceVisible: false, expr: { open: 1.1, brow: 0.5 } }, { fit: { who: "lukas", at: [1000, 1380], k: 300 } });
      // MISSING 1 fallback: each head swap (2.30, 2.80) hides under an E.tongue crossing the face for 4 frames (a 0.85, 3 tones)
      let tg = ""; if (!HAVE.headTurn) for (const sw of [2.30, 2.80]) { const p = (tt - (sw - 2 / 30)) / (4 / 30); if (p >= 0 && p <= 1) tg += E.tongue(lerp(300, 900, p), 1010, 620, 240, 5 + sw, [Mc().fogL, Mc().fog], { a: 0.85 }); }
      K.face(560, 1010, 190);
      return rg.svg + rd.svg + kg.back + tg + kg.arm + K.fogOver(1520, 1900, 9, 0.6);
    });
  }, { capY: 420 });

  // ================================================================ 3
  add("3", () => WD("L02", "and"), (u, x) => {
    const tt = x.tt, th = 0.5, bob = bobPx(tt, 3);
    const rg = rigBack(tt, th);
    const rd = K.riders({ x: 560, y: 1500, k: 760, yaw: 70, rot: 0 }, "A", { lean: 12 }, { head: { yaw: -115 }, faceVisible: false, expr: { open: 1, brow: 0.3 } }, { fit: { who: "lukas", at: [600, 1350 + bob], k: 760 }, lukas: { hoodFrost: lerp(0, 1, E01((tt - 4.25) / 1.2)) } });
    const edgeY = 1040 + bob, gap = 40 + 8 * Math.sin(TAU * 1.3 * tt), tipT = [560, edgeY - gap];
    LK.mood(th);
    const arm = armTo({ arm: "reach", hand: "hand-frost", k: 2.0 }, tipT, 33);
    const fr = E.frost(560, edgeY + 5, 260, E01((tt - 4.25) / 1.2), 3);
    const rise = E01((tt - 4.4) / 0.6), f2 = rise > 0 && tt < 5.45 ? `<g opacity="${(0.9 * Math.sin(Math.PI * clamp((tt - 4.4) / 1.05))).toFixed(2)}">${EKP.frost("frost2", tipT[0] + 30, tipT[1] + 30 - 40 * rise, 1.2, 8)}</g>` : "";
    const rings = E.rings(560, edgeY + 20, 160, "#cfe6ff", 0.35);
    return rg.svg + rd.svg + rings + fr + arm.svg + f2;
  }, { capY: 420 });

  // ================================================================ 4
  add("4", () => K.LN("L03").at - 0.25, (u, x) => {
    const tt = x.tt, th = 0.45;
    return K.push(lerp(1.0, 1.06, E01(u / x.d)), 560, 1060, () => {
      const rg = rigBack(tt, th), bob = bobPx(tt, 3), pe = E01((tt - 7.30) / 0.40);
      const rd = K.riders({ x: 560, y: 1500, k: 452, yaw: 95, rot: 0 }, "A", { lean: 12, expr: { open: 1, brow: 0.2 } }, (c) => ({ head: { yaw: 0, tilt: 1.5 * Math.sin(TAU * 4.2 * tt), nod: 0 }, expr: { open: 1.2, brow: 0.6, look: -1, lookY: 0 }, hands: { R: { on: undefined, px: [lerp(c.AL.head[0] + 120, 60, pe), lerp(c.AL.head[1] + 330, 930, pe)], pose: pe > 0.25 ? "point" : "grip" } } }),
        { fit: { who: "lukas", at: [560, 1060 + bob], k: 380, yaw: -30 }, at: { dp: [0, 0, -30] }, lukas: { hoodFrost: 0.4, swing: -14 } });
      const arm = armTo({ arm: "reach", hand: "hand-reach", k: 2.0 }, [90, 900 + 8 * Math.sin(TAU * 0.6 * tt)], 10);
      K.face(rd.AL.head[0], rd.AL.head[1], 120);
      const pool = E.rings(rd.A.head[0] - 40, rd.A.head[1] + 260, 220, Mc().lamp, 0.4), rim = E.rings(-60, 1060, 420, "#cfe6ff", 0.2);
      return rg.svg + rd.svg + pool + rim + arm.svg + puff(rd.AL.head[0] - 70, rd.AL.head[1] + 70, tt, 1.25, 1.6, "#f4fbff", -1);
    });
  }, { capY: 420 });

  // ================================================================ 5
  add("5", () => K.LN("L04").at - 0.25, (u, x) => {
    const tt = x.tt, th = 0.5, bob = bobPx(tt, 3);
    const rg = rigBack(tt, th);
    const turn = tr([[8.28, 0], [8.68, -60, "out"], [10.20, -60], [10.60, -10]], tt), pull = E01((tt - 9.28) / 0.5), sheet = tt >= 9.28;
    const rd = K.riders({ x: 380, y: 1500, k: 108, yaw: 70, rot: 0 }, "C", (c) => ({ lean: 6, twist: -10, head: { yaw: turn }, expr: { open: 1.05, brow: 0.2, look: -0.4 }, hands: { R: { on: "hood", pose: "grip", ang: -10 } } }),
      { expr: { open: 1.1, brow: 0.5, look: -0.6, lookY: -0.8 } }, { fit: { who: "father", at: [380, 1150 + bob], k: 108 } });
    const kU = rd.atL.k / 22.7, hood = rd.AL.head;
    // MISSING 3 + 6 fallback: the cloak shape over Lukas's hood rises 25 u over 9.28-9.78 (the father's R hand holds the edge)
    const cv = tt >= 9.28 ? cover(hood, 1.0 * rd.atL.k * 0.6, 25 * kU * pull, -6) : "";
    const lift = tr([[8.28, 0], [9.28, 0], [9.5, 6, "out"], [9.88, 6], [10.18, 0]], tt), mound = [hood[0], hood[1] - 25 * kU - 0.6 * rd.atL.k * 0.95 + 1.5 * kU];
    const kk = 0.22 * 1920 / (EKP.part("head-lure").h * EKP.SHEET.head);
    LK.mood(th);
    const hand = tt < 9.88 ? "hand-reach" : "hand-rest", tipT = tt < 9.28 ? [hood[0], hood[1] - 8 * kU * 1.0] : [mound[0], mound[1] - lift * kU * 1.0 - 1.5 * kU * clamp((tt - 9.88) / 0.3)];
    // the king is drawn mirrored (faces left to the riders): the group is flipped about x = 800; the moon rim flips with it
    const kg = K.king(aim({ view: "34", head: "head-lure", arm: "reach", hand, k: kk, glow: true, moonDir: [0.5, -0.87], headRot: 20 }, [800, 1000], [2 * 800 - tipT[0], tipT[1]]));
    K.face(380, 1150, 70); K.face(800, 1000, 190);
    const pool = E.rings(230, 1650, 200, Mc().lamp, 0.4);
    return rg.svg + pool + saddle(rd) + rd.svg + cv + `<g transform="translate(1600 0) scale(-1 1)">${kg.back + kg.arm}</g>` + K.fogOver(1500, 1900, 4, 0.5);
  }, { capY: 420 });

  // ================================================================ 6
  add("6", () => K.LN("L04").end + 0.18, (u, x) => {
    const tt = x.tt, th = 0.35;
    return K.push(lerp(1.0, 1.03, E01(u / x.d)), 600, 1050, () => {
      const rg = E.rig(E.CAM.rig, tt, { uc: 6, threat: th, ph: 0 }); LK.mood(th);
      const open = tr([[11.4, 0.8], [12.0, 0.45]], tt), shiver = tt >= 11.6 && tt <= 12.1 ? 2 * Math.sin(TAU * 6 * tt) : 0, lk = tr([[10.78, 0], [10.95, -1], [11.4, -1], [11.7, 0]], tt);
      const lu = EP.lukas({ light: "lantern", cold: 0.2, t: tt }), pose = { ...EP.stand(tt), head: { yaw: 10, tilt: 12 + shiver, nod: 0 }, breath: 0.6, hands: { L: { hide: true }, R: { hide: true } }, expr: { open: tt < 11.4 ? 0.8 : open, brow: 0.3, look: lk, sweat: 1, flush: 1 }, talk: 0 };
      const a0 = { x: 600, y: 1700, k: 420, yaw: 10, owner: "lukas6" }, hd = K.quiet(() => EP.joints(lu, pose, a0).Jp.head), at = { ...a0, x: a0.x + 600 - hd[0], y: a0.y + 1050 - hd[1] };
      const fig = EP.drawFigure(lu, pose, at); K.face(600, 1050, 150);
      let tg = ""; const len = 40 + 380 * E01(u / x.d);
      for (const [yy, sd] of [[1000, 3], [1180, 4]]) tg += E.tongue(120, yy, len, 90, sd, [Mc().fogL, Mc().fog], { a: 0.8, curl: 1.2 });
      const slit = E.rings(250, 1050, 200, Mc().lamp, 0.3, { sq: 1.8, seed: 5 });
      return rg.svg + fig + tg + slit;
    });
  }, { capY: 420 });

  // ================================================================ 7
  const wideCam = { x: 540, y: 883, z: 1.10 };
  add("7", () => K.WD("L05", "his") - 0.1, (u, x) => {
    const tt = x.tt, th = 0.3; LK.mood(th);
    const r = E.forest(wideCam, tt, { view: "wide", light: "LF", threat: th, ph: 0, speed: 8.8 }); LK.mood(th);
    const hx = 440, gy = 1560, k = 3.4, h = EH.horse({ x: hx, y: gy, k, yaw: 90, gait: "gallop", ph0: 0.5, light: "lantern", lantern: 1 }, tt), s = h.seat;
    const rd = K.riders({ x: s.x, y: s.y, k: 27 * k, yaw: 90, rot: s.rot * 0.5 }, "A", { lean: 15, expr: { open: 1, brow: -0.15 } }, { head: { yaw: 150 }, faceVisible: false, expr: { open: 0.3 } }, {});
    const hp = EKP.part("head-profile"), kk = 0.32, crown = [(260 - 540) / 1.1 + 540, (960 - 960) / 1.1 + 883], headT = [crown[0], crown[1] + 0.55 * hp.h * EKP.SHEET.head * kk];
    const kg = K.king(aim({ view: "side", head: "head-profile", arm: null, k: kk, moon: [300, 760] }, headT, null, false));
    const Lp = E.light("LF", th); LK.mood(th);
    const band = E.fogBank(Lp, (1230 - 960) / 1.1 + 883, (1400 - 960) / 1.1 + 883, 6, { a: 0.9 });
    K.face(rd.A.head[0], rd.A.head[1], 60);
    const cl = cover(rd.AL.head.map((v) => v), rd.atL.k * 0.6, 0, 0);
    return r.layers.back + E.frame(wideCam, kg.back + band + h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + kg.ribbons + rd.svg + cl + h.layers.front + `<g>${h.reins(rd.A.gripL, { by: "father.L" })}</g>`) + r.layers.front;
  }, { capY: 420 });

  // ================================================================ 8
  add("8", () => K.WD("L05", "to"), (u, x) => {
    const tt = x.tt, th = 0.3;
    return K.push(lerp(1.0, 1.07, E01(u / x.d)), 600, 1000, () => {
      const rg = rigBack(tt, th);
      const snap = tr([[14.00, 0], [14.075, 1], [14.15, 0]], tt), spur = tr([[14.00, 0], [14.10, 1], [14.40, 0]], tt);
      let tg = ""; for (let i = 0; i < 4; i++) tg += E.tongue(-420 + 80 * u + i * 60, 940 + i * 100, 480, 90, 7 + i, [Mc().fogL, Mc().fog], { a: 0.8, curl: 1 });
      const rd = K.riders({ x: 560, y: 1500, k: 360, yaw: 50, rot: 0 }, "A", { lean: 18 + 6 * spur, expr: { open: 0.85, brow: -0.3 }, hands: { L: { at: [5, 26 - 6 * snap, 34], pose: "grip", holds: "eh.reins" } } }, { head: { yaw: 150 }, faceVisible: false },
        { fit: { who: "father", at: [600, 1000], k: 360, yaw: 50 }, father: { wind: 1 } });
      const cv = cover([rd.AL.head[0], rd.AL.head[1]], rd.atL.k * 0.6, 0, 0), g = rd.A.gripL;
      const reins = `<path d="M${g[0]},${g[1]} Q${g[0] - 30},${g[1] + 300} ${g[0] - 60},2000" fill="none" stroke="${Mc().leather}" stroke-width="9" stroke-linecap="round"/>`;
      K.face(600, 1000, 110); logProp({ id: "eh.reins", at: [g[0] - 30, g[1] + 150], base: g, grip: g, heldBy: "father.L" });
      return rg.svg + tg + rd.svg + cv + reins;
    });
  }, { capY: 420 });

  // ================================================================ 9 / 9b (the whisper)
  // MISSING 3 fallback: a cloak-edge ring round Lukas's face (evenodd: outer ellipse 1.3 r, inner opening 0.8 x 0.95 r)
  const cloakEdge = (c, r) => {
    const M = Mc(), e = (cx, cy, rx, ry) => `M${cx - rx},${cy} a${rx},${ry} 0 1,0 ${2 * rx},0 a${rx},${ry} 0 1,0 ${-2 * rx},0 Z`, d = e(c[0], c[1] + 0.1 * r, 1.35 * r, 1.3 * r) + e(c[0], c[1] - 0.02 * r, 0.82 * r, 0.98 * r);
    return `<path d="${d}" fill="${M.cloak}" fill-rule="evenodd"/><path d="${e(c[0] + 0.25 * r, c[1] + 0.3 * r, 1.0 * r, 1.0 * r)}${e(c[0], c[1] - 0.02 * r, 0.82 * r, 0.98 * r)}" fill="${M.cloakS}" fill-rule="evenodd" opacity="0.6"/><path d="${LK.ink(e(c[0], c[1] - 0.02 * r, 0.82 * r, 0.98 * r), 3, 13, 1)}" fill="none"/>`;
  };
  add("9", () => K.LN("L06").at - 0.15, (u, x) => {
    const tt = x.tt, th = 0.45, bob = bobPx(tt, 3), g = E01((tt - 15.08) / 0.82), peek = E01((tt - 15.90) / 0.35);
    const rg = rigBack(tt, th);
    const rd = K.riders({ x: 560, y: 1625 + bob, k: 108, yaw: 70, rot: 0 }, "A", { lean: 12 }, { head: { yaw: lerp(-115, -20, peek) }, faceVisible: peek > 0.5, expr: { open: 1, brow: 0.5, look: -0.6, lookY: -0.8 } }, { fit: { who: "lukas", at: [620, 1040 + bob], k: 230 } });
    const hd = rd.AL.head, r0 = rd.atL.k * 0.62;
    const kg = K.king(aim({ view: "side", head: "head-whisper", arm: "hang", hand: "hand-rest", neckAngle: 45, k: 1.1, headRot: 12 * peek + 20, moon: [230, 560] }, [lerp(300, 520, g), lerp(800, 920, g)], null, false));
    const cv = peek < 1 ? cover(hd, r0, 0, 0, 1 - peek) : "", edge = peek > 0 ? `<g opacity="${peek}">${cloakEdge(hd, r0)}</g>` : "";
    K.face(520, 920, 130); K.face(hd[0], hd[1], 70);
    return rg.svg + kg.back + saddle(rd) + rd.svg + cv + edge + kg.arm + K.fogOver(1500, 1900, 6, 0.5);
  }, { capY: 420 });
  add("9b", () => K.WD("L06", "little") - 0.1, (u, x) => {
    const tt = x.tt, th = 0.5;
    return K.push(lerp(1.0, 1.04, E01(u / x.d)), 500, 1050, () => {
      const rg = rigBack(tt, th), sw = tr([[17.3, 0], [17.4, 1], [17.55, 0]], tt), nod = tr([[16.88, 0], [17.05, 4], [17.4, 0]], tt), sl = E01((tt - 16.80) / 0.25);
      const rd = K.riders({ x: 560, y: 1500, k: 360, yaw: 70, rot: 0 }, "A", { lean: 12 }, { head: { yaw: -10, tilt: 0, nod: 3 * sw }, expr: { open: 0.7, brow: 0.5, look: lerp(0.3, -0.9, sl), lookY: 0 } }, { fit: { who: "lukas", at: [640, 1150], k: 360 } });
      const hd = rd.AL.head, kg = K.king(aim({ view: "side", head: "head-whisper", arm: "hang", hand: "hand-rest", neckAngle: 45, k: 1.8, headRot: 32 + nod, moon: [230, 560] }, [360, 950], null, false));
      K.face(360, 950, 170); K.face(hd[0], hd[1], 120);
      return rg.svg + rd.svg + cloakEdge(hd, rd.atL.k * 0.62) + kg.back + kg.arm + puff(hd[0] + 60, hd[1] + 120, tt, 1.3, 2.2, "#f4fbff");
    });
  }, { capY: 420 });

  // ================================================================ 10 / 10b (gold)
  const ramp = (u) => (u < 0.4 ? u * u / 0.8 : 0.2 + (u - 0.4));   // carousel clock: spin 0 -> 0.5 rev/s in 0.4 s, then constant (goldCarousel turns 0.5 rev/s per unit of t)
  add("10", () => K.WD("L06", "i") - 0.15, (u, x) => {
    const tt = x.tt, th = 0.35;
    return K.push(lerp(1.0, 1.04, E01(u / x.d)), 540, 1150, () => {
      LK.mood(th);
      const r = E.forest(E.CAM.roadside, 40 + ramp(u), { view: "roadside", light: "LF", threat: th, ph: 0, gold: 1 }); LK.mood(th);
      const kU = 220 / 22.7, rd = K.riders({ x: 900, y: 1700, k: 27 * kU, yaw: 60, rot: 0 }, "A", { lean: 12 }, { head: { yaw: -20 }, expr: { open: 1, brow: 0.3, look: -0.8 + 0.3 * Math.sin(TAU * 0.5 * u), lookY: 0 } }, { fit: { who: "lukas", at: [860, 1000], k: 220 }, measure: true });
      const hs = K.quiet(() => EH.horse({ x: 0, y: 0, k: kU, yaw: 55, gait: "gallop", ph0: 0.5, light: "lantern", lantern: 1 }, tt)).seat;
      const sx = rd.atF.x - hs.x, sy = rd.atF.y - hs.y; LK.mood(th);
      const h = EH.horse({ x: sx, y: sy, k: kU, yaw: 55, gait: "gallop", ph0: 0.5, light: "lantern", lantern: 1 }, tt), sd = h.seat;
      const rr = K.riders({ x: sd.x, y: sd.y, k: 27 * kU, yaw: 60, rot: sd.rot * 0.5 }, "A", { lean: 12 }, { head: { yaw: -20 }, expr: { open: 1, brow: 0.3, look: -0.8 + 0.3 * Math.sin(TAU * 0.5 * u), lookY: 0 } }, {});
      K.face(rr.AL.head[0], rr.AL.head[1], 90);
      return r.layers.back + h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + rr.svg + h.layers.front + r.layers.front;
    });
  }, { capY: 420 });
  add("10b", () => K.WD("L06", "golden") - 0.3, (u, x) => {
    const tt = x.tt, th = 0.4, z = lerp(1.0, 1.03, E01(u / x.d)), prog = E01((tt - 19.92) / 1.28);
    return K.push(z, 500, 1250, () => {
      const rg = rigBack(tt, th);
      const gh = EP.giftHand(500, 1250, 32.2, { cloak: true, t: tt, id: "g10" });
      LK.mood(th);
      const gc = E.goldCarousel(200, 620, 40 + ramp(0.4 + u), { wrist: { x: gh.wrist[0], y: gh.wrist[1] }, prog });
      return rg.svg + gh.svg + gc;
    });
  }, { capY: 420 });

  // ================================================================ 11 (flowers)
  add("11", () => K.WD("L06", "flowers") - 0.15, (u, x) => {
    const tt = x.tt, th = 0.45, e = E01(u / x.d), cam = { x: lerp(540, 600, e), y: 960, z: lerp(1.0, 1.06, e) };
    LK.mood(th);
    const r = E.forest(cam, tt, { view: "verge", light: "LF", threat: th, ph: 0, flowers: 1, chestX: lerp(60, 1300, e) }); LK.mood(th);
    const h = EH.horse({ x: 1000, y: 1560, k: 6.5, yaw: 75, gait: "gallop", ph0: 0.5, light: "lantern", lantern: 0 }, tt);
    const lift = E01((tt - 22.40) / 1.2), fx = lerp(420, 620, lift), fy = lerp(1500, 900, lift) - 140 * Math.sin(Math.PI * lift) * 0.6;
    const fl = ED.flower(fx, fy, 12, { floating: 1, open: 1, t: tt }), halo = E.flowerHalo(fx, fy, 2);
    let motes = ""; if (tt > 22.40) for (let i = 0; i < 3; i++) { const a = clamp((tt - 22.40 - i * 0.18) / 0.9); if (a > 0 && a < 1) motes += `<circle cx="${(fx - 20 + 30 * i - 40 * a).toFixed(1)}" cy="${(fy + 60 + 120 * a).toFixed(1)}" r="${6 - 2 * i}" fill="${Mc().flowerL}" opacity="${(0.8 * (1 - a)).toFixed(2)}"/>`; }
    return r.layers.back + E.frame(cam, h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + h.layers.front + halo + fl + motes) + r.layers.front;
  }, { capY: 420 });

  // ================================================================ 12
  add("12", () => K.LN("L07").at - 0.3, (u, x) => {
    const tt = x.tt, th = 0.5;
    return K.push(lerp(1.0, 1.06, E01(u / x.d)), 500, 1150, () => {
      const rg = rigBack(tt, th), re = E01((tt - 23.80) / 0.80);
      const rd = K.riders({ x: 560, y: 1500, k: 360, yaw: 70, rot: 0 }, "A", { lean: 12 }, { head: { yaw: -15 }, talk: K.talk("L07", tt), expr: { open: 0.75, brow: 0.3, look: -0.7, lookY: 0 }, hands: { R: { on: undefined, px: [lerp(600, 440, re), lerp(1300, 1080, re)], pose: tt < 24.0 ? "hold" : "open", elbow: 1 } } }, { fit: { who: "lukas", at: [720, 1000], k: 300 } });
      const fl = ED.flower(380, 1050, 10, { floating: 1, open: 1, t: tt });
      K.face(rd.AL.head[0], rd.AL.head[1], 110);
      return rg.svg + rd.svg + E.rings(400, 1050, 150, "#cfe6ff", 0.3) + E.flowerHalo(380, 1050, 2) + fl;
    });
  }, { capY: 420 });

  // ================================================================ 13 (the grab)
  add("13", () => K.LN("L08").at - 0.25, (u, x) => {
    const tt = x.tt, th = 0.55, k = 32.2;
    const pull = E01((tt - 25.60) / 0.70), desc = E01((tt - 25.19) / 0.26), pulse = Math.max(0, Math.sin(Math.PI * clamp((tt - 25.19) / 0.3)));
    const dx = 270 * pull * pull, dy = 270 * pull * pull;   // ease-in: 380 px down-right
    LK.mood(th);
    const gh = EP.giftHand(520 + dx, 1200 + dy, k, { cloak: true, t: tt, id: "g13", bloom: (px, py, kk) => E.flowerHalo(px, py, kk / 12 * (1 + 0.25 * pulse)) + ED.flower(px, py - 60 * (1 - desc), kk, { open: 1, glow: 0, frost: 0.3, floating: 0, t: tt }).svg });
    LK.mood(th);
    // the father (seated, off frame 872 px per head): his R hand grips the boy's wrist (px target) from 25.45
    const fa = EP.father({ hat: true, light: "dark", wind: 0, t: tt }), fp = EP.ride("father", { carry: "A", t: tt, lean: 0, hands: { R: { on: undefined, px: [gh.wrist[0] + 10, gh.wrist[1] + 10], pose: tt >= 25.45 ? "grip" : "open" } } });
    const fig = EP.drawFigure(fa, fp, { x: 1350, y: 2350, k: 872, yaw: 90, owner: "father13" });
    const flap = E01((tt - 26.0) / 0.35), M = Mc();
    const flapSvg = flap > 0 ? `<path d="M-100,500 L${(1200 + 0).toFixed(0)},1000 L${(lerp(260, 900, 1 - flap) + 900).toFixed(0)},${(lerp(900, 1500, flap) + 300).toFixed(0)} L-100,${(lerp(700, 1900, flap)).toFixed(0)} Z" fill="${M.cloak}" opacity="${flap.toFixed(2)}"/>` : "";
    const glow = tt >= 26.30 ? LK.lightBlobs(520 + 270, 1200 + 270, [200, 130, 70], "#cfe6ff", [0.12, 0.18, 0.28].map((a) => a * E01((tt - 26.30) / 0.2)), 17, 1) : "";
    return `<rect width="1080" height="1920" fill="${M.sky1}"/>` + gh.svg + fig + E.moonPatch([[260, 1050], [760, 1050], [780, 1350], [300, 1400]], { seed: 4 }).slice(0, 0) + flapSvg + glow;
  }, { capY: 420 });

  // ================================================================ 14
  add("14", () => K.WD("L08", "it's") - 0.15, (u, x) => {
    const tt = x.tt, th = 0.35, bob = bobPx(tt, 3);
    const rg = rigBack(tt, th), e = E01((tt - 26.90) / 1.2);
    const rd = K.riders({ x: 560, y: 1500, k: 300, yaw: 40, rot: 0 }, "A", { lean: 14, head: { nod: 18 }, expr: { open: 0.9, brow: 0.2, smile: lerp(0, 0.4, E01((tt - 27.2) / 0.3)) } }, { head: { yaw: 150 }, faceVisible: false },
      { fit: { who: "father", at: [640, 1050 + bob], k: 300 }, father: { wind: 1 } });
    const kg = K.king(aim({ view: "34", head: "head-lure", arm: "hang", hand: "hand-rest", k: 0.9, headRot: lerp(20, 0, e), moon: [230, 560] }, [lerp(260, 200, e), lerp(880, 820, e)], null, false));
    const cv = cover([rd.AL.head[0], rd.AL.head[1]], rd.atL.k * 0.6, 0, 0);
    let leaves = ""; const gu = tt - 27.00; if (gu > 0 && gu < 0.8) for (let i = 0; i < 12; i++) { const a = gu / 0.8, lx = 1200 - (1400 * a + 60 * i) + 40 * Math.sin(i), ly = 700 + 90 * i % 700 + 40 * Math.sin(a * 8 + i); leaves += E.leaf(lx, ly, 14, 40 * i + 300 * a, [Mc().dirt2, Mc().barkL, Mc().grass2][i % 3]); }
    let tg = ""; for (let i = 0; i < 3; i++) tg += E.tongue(60 + 90 * i, 1000 + 60 * i - 140 * e, 360, 110, 31 + i, [Mc().fogL, Mc().fog], { a: 0.85 * e });
    K.face(rd.A.head[0], rd.A.head[1], 100); K.face(lerp(260, 200, e), lerp(880, 820, e), 120);
    return rg.svg + kg.back + tg + rd.svg + cv + kg.arm + leaves;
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
    const sw = 29.8, can = tt >= sw && !HAVE.gaitBlend, gst = (hx, hy) => (can ? { x: hx, y: hy, k: 3.4, yaw: 55, gait: "canter", ph0: 0, light: "lantern", lantern: 1, steam: 0.7 } : { x: hx, y: hy, k: 3.4, yaw: 55, gait: "gallop", ph0: 0.5, light: "lantern", lantern: 1, steam: 0.7 });
    const tg = can ? tt - sw : tt;   // MISSING 5 fallback: gallop -> canter switched at a K0 frame (gallop phase 0 at 29.8), the canter cycle starts there
    const r = E.meadow(meadCam, tt, { view: "track", light: "MM", threat: th, ph: 0 }); LK.mood(th);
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
      return rg.svg + saddle(rd) + rd.svg + E.fistGlow(rd.AL.gripR?.[0] ?? 520, rd.AL.gripR?.[1] ?? 1200, 6, 0.3);
    });
  }, { capY: 420 });

  // ================================================================ 18 (the river)
  add("18", () => K.LN("L10").at - 0.2, (u, x) => {
    const tt = x.tt, th = 0.15;
    return K.push(lerp(1.0, 1.10, E01(u / x.d)), 430, 1150, () => {
      LK.mood(th);
      const r = E.meadow(E.CAM.shoulder, tt, { view: "shoulder", light: "MM", threat: th, ph: 0, window: 1 }); LK.mood(th);
      const pt = E01((tt - 33.30) / 0.30), bob = 5 * Math.sin(TAU * 2 * tt);
      const rd = K.riders({ x: 900, y: 2300 + bob, k: 1100, yaw: 160, rot: 0 }, "C", (c) => ({ lean: 6, hands: { R: { on: undefined, px: [lerp(900, 470, pt), lerp(1500, 1190, pt)], pose: pt > 0.5 ? "point" : "palm" } } }), { head: { yaw: 150 } },
        { fit: { who: "father", at: [1500, 420 + bob], k: 1100, yaw: 160 }, father: { wind: 1 } });
      return r.layers.back + rd.svg + puff(rd.A.head[0] - 200, rd.A.head[1] + 300, tt - 34.20, 1.4, 4) * 0 + r.layers.front;
    });
  }, { capY: 420 });

  // ================================================================ 19 (hold on)
  add("19", () => K.WD("L10", "hold") - 0.2, (u, x) => {
    const tt = x.tt, th = 0.15;
    const rg = E.rig(E.CAM.rig, tt, { plate: "P-MEADOW", props: 0, threat: th, ph: 0 }); LK.mood(th);
    const sm1 = tt >= 35.43 ? 1 : 0;
    // MISSING 6 fallback: the E19 end pose from 34.74 (father L hand on the boy's L wrist over the horn, smiles from 35.43); high angle = the group turned 25 deg
    const rd = K.riders({ x: 560, y: 1500, k: 380, yaw: -70, rot: 25 }, "C", { lean: 4, head: { nod: 14 }, expr: { open: 0.8, smile: 0.6 * sm1, look: -0.4, lookY: 0.6 }, hands: { L: { on: "wristL", pose: "palm", ang: 10 } } },
      { talk: 0, expr: { open: 0.75, smile: 0.4 * sm1, lookY: 0.3 }, hands: { L: { on: "fHorn", pose: "palm", ang: 10 } } }, { fit: { who: "lukas", at: [600, 860], k: 320 } });
    // the horn cap is drawn where the boy's L hand is computed to grip it (EP.fatherAnchor fHorn): the saddle prop horn (brass cap at 25, -27.5 u of its origin), cap 260 px = k 35
    const hp = EP.fatherAnchor("fHorn") ?? [540, 1250], kh = 35, horn = E.saddle(hp[0] - 25 * kh, hp[1] + 27.5 * kh, kh, { hornOnly: 1 });
    const br = (x0, y0, t0, dir) => (tt >= t0 && tt < t0 + 0.7 ? puff(x0, y0, tt - t0, 0.7, 1.8, "#f4fbff", dir) : "");
    K.face(rd.AL.head[0], rd.AL.head[1], 120); K.face(rd.A.head[0] - 55, rd.A.head[1] + 10, 65);   // the father's face is cut by the right edge (spec): the circle covers the part in frame
    const patch = E.moonPatch([[hp[0] - 260, hp[1] - 160], [hp[0], hp[1] - 260], [hp[0] + 260, hp[1] - 160], [hp[0] + 280, hp[1] + 140], [hp[0], hp[1] + 240], [hp[0] - 250, hp[1] + 130]], { seed: 6 });
    return rg.svg + patch + horn + rd.svg + E.rings(hp[0], hp[1], 330, "#cfe6ff", 0.45, { cols: ["#9fb8f0", "#cfe6ff"] }) + br(rd.AL.head[0] + 30, rd.AL.head[1] + 120, 35.59, 1) + br(rd.AL.head[0] + 30, rd.AL.head[1] + 120, 35.94, 1) + br(rd.A.head[0] - 40, rd.A.head[1] + 140, 35.14, -1) + br(rd.A.head[0] - 40, rd.A.head[1] + 140, 35.34, -1);
  }, { capY: 420 });

  return S;
}

// shot starts typed in the spec's block headers (1x s): the board stops if an anchor expression lands > 0.05 s off
export const SPEC_STARTS = { "1": 0, "2": 2.01, "3": 4.25, "4": 5.81, "5": 8.28, "6": 10.78, "7": 12.61, "8": 13.68, "9": 15.08, "9b": 16.52, "10": 17.93, "10b": 19.92, "11": 21.39, "12": 23.63, "13": 25.19, "14": 26.70, "15": 28.16, "16": 29.46, "17": 30.94, "18": 33.28, "19": 34.74 };

// Erlking PART 2: story shots 20-35 in 17 framings (24b), 36.28-63.90 s at 1x. Typed from SHOT-SPEC-P2.md (DIRECTOR DECISIONS at its top are binding over the blocks); no staging choices made here.
// export function shots(K) -> [{ id, at: () => s, draw: (u, x) => svg, capY? }]; x = { tt (1x clock), d (shot length), id, ln, lu }, u = s since the shot start.
// Layer order (header): set.back, king.back, horse under / tail / back / mid, king.ribbons, father, Lukas, horse.front, king.arm, set.front, fog-over band; the board adds defs, grade, vignette, caption.
// HAVE2 = this part's own MISSING switches (director 3 Dec: recoil + eyeWhite landed -> true). K.HAVE = the board's (gaitBlend, kingForm: false = the spec's fallbacks).
// Assumptions (also in the report): rig-shot head positions of the spec are reached with `pair()` (dp offset of Lukas's seat solved so his head lands where the block says); riders face screen-right (yaw 70).
import { logProp } from "../../../../tools/svg2d/lib/contacts.mjs";

export const HAVE2 = { recoil: true, eyeWhite: true };

export function shots(K) {
  const { E, EH, EP, ED, EKP, LK, L, HAVE, lerp, clamp, LN, WD } = K;
  const TAU = Math.PI * 2, D2R = Math.PI / 180, E01 = (v) => L.ease(clamp(v)), tr = L.tr;
  const Mc = () => LK.M;
  const S = [];
  const add = (id, at, draw, o = {}) => S.push({ id, at, draw, ...o });
  // ---- start guard: the block headers' numbers (1x s); the board stops if an anchor expression lands > 0.05 s off (P2-D2: 30 ends / 31 starts at WD(L15,cross)-0.1)
  const STARTS = { "20": [() => LN("L11").at - 0.1, 36.28], "21": [() => WD("L11", "to") - 0.06, 37.40], "22": [() => LN("L12").at - 0.1, 38.55], "23": [() => WD("L12", "rock") - 0.45, 40.90], "24": [() => LN("L13").at - 0.15, 43.17],
    "24b": [() => WD("L13", "if") - 0.15, 44.81], "25": [() => WD("L13", "he") - 0.12, 46.80], "26": [() => LN("L14").at - 0.1, 47.99], "27": [() => WD("L14", "stay") - 0.1, 50.08], "28": [() => LN("L15").at - 0.1, 52.22],
    "29": [() => WD("L15", "running") - 0.15, 53.23], "30": [() => WD("L15", "nothing") - 0.15, 54.31], "31": [() => WD("L15", "cross") - 0.1, 55.21], "32": [() => WD("L16", "was") - 0.1, 57.18], "33": [() => LN("L16").end + 0.35, 59.18],
    "34": [() => LN("L17").at - 0.1, 60.43], "35": [() => LN("L18").at - 0.1, 62.00] };
  for (const [id, [f, v]] of Object.entries(STARTS)) if (Math.abs(f() - v) > (id === "31" ? 0.12 : 0.05)) throw new Error(`part 2 shot ${id} starts ${f().toFixed(2)} vs spec ${v}`);
  const pl = (tt) => (tt < 52.22 ? "moon" : tt < 62.45 ? "lantern" : "dark");   // people / horse light state
  const bobPx = (tt, ku = 3) => 6 * Math.min(ku, 3.5) * Math.sin(TAU * 2.5 * tt);
  const fogTones = () => [Mc().fogL, Mc().fog];
  const rigBg = (tt, th, plate, speed, o = {}) => { const r = E.rig(E.CAM.rig, tt, { plate, speed, bob: 0, props: 0, threat: th, ph: 0, ...o }); LK.mood(th); return r; };
  const saddle = (rd) => { const ku = rd.atF.k / 27; return E.saddle(rd.atF.x - 5 * ku, rd.atF.y + 2 * ku, ku, {}); };
  // the king's puppet placed so its face centre lands on headT (arm free; the board sets armRot)
  const aimHead = (base, headT) => { const m0 = K.quiet(() => EKP.king({ ...base, x: 0, y: 0, t: K.tt }).m); return { ...base, x: headT[0] - m0.head[0], y: headT[1] - m0.head[1] }; };
  // an arm alone (EKP.arm, armLook: LIFE + tint + moon rim + grain) with the shoulder solved so the tip lands on tipT
  const kingArm = (o, tipT, tt, moon) => {
    const base = { mood: true, tint: 0.25, grain: true, ...(moon ? { moon } : { moonDir: [-0.5, -0.87] }), ...o, t: tt }, r0 = K.quiet(() => EKP.arm({ ...base, x: 0, y: 0 }));
    return EKP.arm({ ...base, x: tipT[0] - r0.tip[0], y: tipT[1] - r0.tip[1] });
  };
  // riders with the heads where the block says: father fit to fAt (k fk), Lukas seat shifted (rideAt dp, in u) until his head lands on lAt (kL px per head)
  const pair = (c) => {
    const yaw = c.yaw ?? 70, carry = c.carry ?? "C", ku = c.fk / 27, th = yaw * D2R; let dp = [0, 0, 0];
    const call = (d, measure) => K.riders({ x: 560, y: 1500, k: c.fk, yaw, rot: 0 }, carry, c.poseF ?? {}, c.poseL ?? {}, { fit: { who: "father", at: c.fAt, k: c.fk, yaw }, kL: c.lk, at: { dp: d }, measure, ...(c.o ?? {}) });
    for (let i = 0; i < 3; i++) { const r = K.quiet(() => call(dp, true)); dp = [dp[0], dp[1] - (c.lAt[1] - r.AL.head[1]) / ku, dp[2] + (c.lAt[0] - r.AL.head[0]) / (Math.sin(th) * ku)]; }
    return call(dp, false);
  };
  // a horse + its riders on the seat (p1 pattern)
  const mount = (hst, tg, yawR, carry, poseF, poseL, o = {}) => {
    const h = EH.horse(hst, tg), s = h.seat;
    const rd = K.riders({ x: s.x, y: s.y, k: 27 * hst.k, yaw: yawR, rot: (hst.view === "back" ? 0 : s.rot * 0.5) }, carry, typeof poseF === "function" ? poseF(h) : poseF, poseL, { father: { light: hst.light }, lukas: { light: hst.light }, ...o });
    return { h, rd, reins: `<g>${h.reins(rd.A.gripL, { by: "father.L" })}</g>` };
  };
  // fog streaming past: tongues in the fog tones, hand placed
  const tongue = (x, y, len, h, seed, a = 0.8, o = {}) => E.tongue(x, y, len, h, seed, fogTones(), { a, ...o });
  // the warm light of the father's chin (lantern on the father's chin only)
  const chin = (A, ku, a = 1) => LK.lightBlobs(A.head[0] + 10, A.head[1] + 70 * ku, [90 * ku, 56 * ku], Mc().lamp, [0.1 * a, 0.14 * a], 71, 1);

  // ================================================================ 20  fog off the meadow
  add("20", STARTS["20"][0], (u, x) => {
    const tt = x.tt, th = 0.3;
    return K.push(lerp(1.0, 1.08, E01(u / x.d)), 540, 1400, () => {
      LK.mood(th);
      const r = E.willows(E.CAM.willows, tt, { view: "low", light: "WF", threat: th, ph: 0 }); LK.mood(th);
      const e = E01(u / x.d), tg = tongue(230 - 40 * (1 - e), 1500 - 20 * e, 120 + 420 * e, 120, 91, 0.85, { curl: 1.3 });   // one tongue curling round the 3rd trunk
      return r.svg + tg;
    });
  }, { capY: 420 });

  // ================================================================ 21  Lukas hears it
  add("21", STARTS["21"][0], (u, x) => {
    const tt = x.tt, th = 0.35, bob = bobPx(tt, 3), ly = tr([[37.55, 0], [37.95, -35]], tt), op = tr([[37.40, 0.8], [37.70, 0.8], [37.85, 1.2]], tt), lk = tr([[37.55, 0], [37.95, -0.6]], tt);
    const sh = (t0) => Math.sin(Math.PI * clamp((tt - t0) / 0.2));
    const rg = rigBg(tt, th, "P-WILLOW", 5.0);
    const rd = pair({ fAt: [740, 850 + bob], fk: 330, lAt: [430, 1130 + bob], lk: 380, yaw: 70,
      poseF: { lean: 8, expr: { open: 1, brow: 0.2 }, hands: { L: { at: [5, 26 - 4 * Math.max(sh(37.90), sh(38.15)), 34], pose: "grip", holds: "eh.reins" } } },
      poseL: { head: { yaw: ly, tilt: 0, nod: 0 }, expr: { open: op, brow: 0.5, look: lk, lookY: 0 } }, o: { father: { light: "moon" }, lukas: { light: "moon" } } });
    K.face(rd.AL.head[0], rd.AL.head[1], 130); K.face(rd.A.head[0], rd.A.head[1], 100);
    return rg.svg + `<g opacity="0.88">${rd.fsvg}</g>` + chin(rd.A, rd.atF.k / 27 / 12) + rd.lsvg + K.fogOver(1700, 1920, 21, 0.4);
  }, { capY: 420 });

  // ================================================================ 22  the ring dance
  add("22", STARTS["22"][0], (u, x) => {
    const tt = x.tt, th = 0.4, e = E01(u / x.d), f = (a, b, t0, t1) => lerp(a, b, E01((tt - t0) / (t1 - t0)));
    return K.cam(1.0, 540, 960, -80 * e, 0, () => {
      LK.mood(th);
      const r = E.willows(E.CAM.willows, tt, { view: "bank", light: "WF", threat: th, ph: 0 }); LK.mood(th);
      const a = Math.PI * e, ring = (i, x0, y0, k, yaw0, fade) => { const yw = yaw0 + 30 * e;
        const d = ED.daughter({ x: x0 + 60 * -Math.cos(a) + 60, y: y0 + 14 * Math.sin(a), k, i, yaw: yw, headYaw: 70 - yw, pose: "sway", threat: 0.3, flow: 0.8, fade }, tt); K.face(d.m.head[0], d.m.head[1], 60 * k / 4); return d.svg; };
      const fa = f(0.6, 0, 38.60, 39.30);
      return r.layers.back + ring(2, 1040, 1700, 4.35, 60, fa) + ring(1, 760, 1800, 5.3, -20, fa) + ring(0, 300, 2010, 7.0, 40, 0) + r.layers.front;
    });
  }, { capY: 420 });

  // ================================================================ 23  rock you to sleep
  add("23", STARTS["23"][0], (u, x) => {
    const tt = x.tt, th = 0.55, bob = bobPx(tt, 3), d = x.d;
    const p = 2.4 + 0.6 * (u / d), r = 0.6 / d, phase = (1 / r) * Math.log(1 + r * u / 2.4) / 2.4, tw = 2.4 * (1 / r) * Math.log(1 + r * u / 2.4);   // warped clock: period 2.4 -> 3.0 s
    return K.push(lerp(1.0, 1.07, E01(u / d)), 560, 1100, () => {
      const rg = rigBg(tt, th, "P-WILLOW", 5.0);
      const open = tr([[0.6, 0.8], [1.2, 0.55], [1.8, 0.35], [2.1, 0.15]], u);
      const rd = pair({ fAt: [1010, 830 + bob], fk: 452, lAt: [560, 1150 + bob], lk: 380, yaw: 70,
        poseL: { head: { yaw: 0, tilt: 4 * Math.sin(TAU * phase + 0.3), nod: 0 }, expr: { open, brow: 0.4, look: 0.3, lookY: lerp(-0.8, 0, E01((u - 1.4) / 0.8)) } }, o: { father: { light: "moon" }, lukas: { light: "moon" } } });
      const part = E01((u - 1.0) / 1.27) * 10, rot = (x0, y0, sg) => `transform="rotate(${(sg * part).toFixed(2)} ${x0} ${y0})"`;
      const d0 = ED.daughter({ x: -260, y: 1850, k: 8, i: 0, yaw: 40, pose: "cradle", threat: 0.5 }, tw), d3 = ED.daughter({ x: 1340, y: 1850, k: 8, i: 3, yaw: -40, pose: "cradle", threat: 0.5 }, tw);
      // the king's white hand comes down out of the fog band (MISSING 8 landed: armLook)
      const tip = tr([[0.9, [800, -100]], [2.27, [600, 960]]], u), arm = kingArm({ arm: "reach", hand: "hand-cover", k: 2.0, armRot: 115 }, tip, tt, [220, 540]);
      K.face(rd.AL.head[0], rd.AL.head[1], 130);
      return rg.svg + rd.fsvg + rd.lsvg + `<g ${rot(-260, 1850, -1)}>${d0.svg}</g><g ${rot(1340, 1850, 1)}>${d3.svg}</g>` + arm.svg + K.fogOver(0, 260, 23, 0.6) + K.fogOver(1750, 1920, 24, 0.4);
    });
  }, { capY: 420 });

  // ================================================================ 24  the hand pulls back
  add("24", STARTS["24"][0], (u, x) => {
    const tt = x.tt, th = 0.55, bob = bobPx(tt, 3), t0 = 43.20, jolt = !HAVE2.recoil ? -14 * Math.sin(Math.PI * clamp((tt - t0) / 0.2)) * (tt >= t0 ? 1 : 0) : 0;
    const rg = rigBg(tt, th, "P-WILLOW", 5.0);
    const ly = tr([[43.20, 0], [43.90, -6]], tt), lkY = tr([[43.20, -0.9], [43.90, -1]], tt);
    const m = HAVE2.recoil ? EP.recoilMotion(tt - t0, { carry: "C", hold: 0, deg: 12, open: [0.15, 1.3] }) : null;
    const lex = m ? { ...m.lukas, head: { ...m.lukas.head, yaw: ly, tilt: 0 }, expr: { ...m.lukas.expr, look: 0, lookY: lkY, brow: 0.7 } } : { head: { yaw: ly, tilt: 0 }, expr: { open: tt < t0 ? 0.15 : lerp(0.15, 1.3, clamp((tt - t0) * 15)), brow: 0.7, look: 0, lookY: lkY } };
    const rd = pair({ fAt: [1040, 800 + bob + jolt], fk: 500, lAt: [540, 1120 + bob + jolt], lk: 420, yaw: 70, poseL: { ...lex, talk: K.talk("L13", tt) }, o: { father: { light: "moon" }, lukas: { light: "moon" } } });
    const tip = tr([[43.20, [590, 920]], [43.25, [590, 920]], [43.85, [760, -150], "in"]], tt), arm = kingArm({ arm: "reach", hand: "hand-cover", k: 2.0, armRot: 115 }, tip, tt, [220, 540]);
    const br = tt >= 43.40 && tt < 44.2 ? K.cam(1, 0, 0, 0, 0, () => [0, 1, 2].map((j) => { const a = (((tt - 43.40) / 0.8) + j / 3) % 1; return `<ellipse cx="${(rd.AL.head[0] + 70 + a * 90).toFixed(1)}" cy="${(rd.AL.head[1] + 130 - a * 60).toFixed(1)}" rx="${14 + a * 26}" ry="${10 + a * 18}" fill="#f4fbff" opacity="${(0.6 * Math.sin(Math.PI * a)).toFixed(2)}"/>`; }).join("")) : "";
    K.face(rd.AL.head[0], rd.AL.head[1], 130);
    return `<g transform="translate(0 ${jolt.toFixed(1)})">${rg.svg}</g>` + rd.fsvg + rd.lsvg + br + arm.svg + K.fogOver(0, 300, 25, 0.7) + K.fogOver(1750, 1920, 26, 0.4);
  }, { capY: 420 });

  // ================================================================ 24b  he grabs the coat
  add("24b", STARTS["24b"][0], (u, x) => {
    const tt = x.tt, th = 0.5, bob = bobPx(tt, 3), reach = E01((tt - 44.85) / 0.2), tug = (t0) => Math.sin(Math.PI * clamp((tt - t0) / 0.25)), pulse = 0.3 * Math.max(tug(45.30), tug(46.40));
    return K.push(lerp(1.0, 1.05, E01(u / x.d)), 590, 1040, () => {
      const rg = rigBg(tt, th, "P-WILLOW", 5.0);
      const rd = pair({ fAt: [690, 880 + bob], fk: 330, lAt: [480, 1180 + bob], lk: 277, yaw: 70,
        poseF: { lean: 6, head: { nod: 14 * E01((tt - 46.20) / 0.25) }, expr: { open: 1, brow: 0.2, look: 0.6 } },
        poseL: (c) => ({ head: { tilt: -14, nod: -25 }, talk: K.talk("L13", tt), expr: { open: 1.1, brow: 0.5, look: 0.4, lookY: -0.6 },
          hands: { L: (() => { const a = c.fAnchor("fEdge"), kU = c.atL.k / 22.7, dip = 4 * kU * Math.max(tug(45.30), tug(46.40)); return { on: undefined, px: [a[0] + 120 * (1 - reach), a[1] + 200 * (1 - reach) + dip], pose: "grip" }; })() } }),
        o: { father: { light: "moon" }, lukas: { light: "moon" } } });
      K.face(rd.A.head[0], rd.A.head[1], 100); K.face(rd.AL.head[0], rd.AL.head[1], 100);
      const fe = rd.A.gripL ?? rd.A.head;
      return rg.svg + rd.svg + (pulse > 0 ? E.fistGlow(rd.AL.gripR?.[0] ?? 500, rd.AL.gripR?.[1] ?? 1300, 6, pulse) : "") + K.fogOver(1750, 1920, 27, 0.4);
    });
  }, { capY: 420 });

  // ================================================================ 25  the fog and the crown stream down the road
  add("25", STARTS["25"][0], (u, x) => {
    const tt = x.tt, th = 0.45, e = L.ease(clamp(u / x.d), "in"), cam = E.CAM.meadow;
    LK.mood(th);
    const r = E.meadow(cam, tt, { view: "reverse", light: "MM", threat: th, ph: 0, crown: 0 }); LK.mood(th);   // MISSING 9 landed: st.crown 0 drops the static fogCrown
    const ts = 47.30, hst = (g, t0, o = {}) => ({ x: 540, y: 1860, k: 4.2, view: "back", gait: g, ph0: 0, light: pl(tt), lantern: 1, ...o });
    const hst1 = tt < ts ? hst("canter") : hst("gallop"), tg = tt < ts ? tt - 46.80 : tt - ts;
    const hs = HAVE.gaitBlend ? { ...hst("gallop"), from: "canter", blend: 0.8 } : hst1, tgg = HAVE.gaitBlend ? clamp(tt - 47.20, 0, 99) : tg;   // MISSING 5 fallback: switch at the K0 (canter ph 0 every 0.5 s -> 47.30)
    const { h, rd, reins } = mount(hs, HAVE.gaitBlend ? tt - 47.20 : tgg, 175, "C", { lean: 14, expr: { open: 1, brow: 0.2 } }, { head: { yaw: tr([[46.80, 0], [47.05, 0], [47.45, -25]], tt) }, expr: { open: 1, brow: 0.5 } });
    // the king: translation + shrink, mirrored (faces the riders' side), a fog train under his collar
    const kk = lerp(0.50, 0.14, e), headT = [lerp(900, 560, e), lerp(1560, 1200, e)];
    const kg = K.king(aimHead({ view: "side", head: "head-profile", arm: null, mirror: true, k: kk, moon: [200, 520] }, headT)), mm = kg.m;
    const w = 520 * kk, yN = mm.neck[1], yH = mm.hem[1] + 40 * kk;
    let train = ""; for (let i = 0; i < 7; i++) train += tongue(mm.hem[0] - w * 0.5 + i * w / 6, lerp(yN + 20 * kk, yH, (i % 3) / 2), 520 * kk * (1 + 0.3 * (i % 2)) + 120, 130 * kk + 24, 31 + i, 0.9, { dir: i % 2 ? 1 : -1, curl: 0.6 });
    K.face(headT[0], headT[1], 60 * kk / 0.5 + 20);
    return r.layers.back + kg.back + train + kg.ribbons + h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + rd.svg + h.layers.front + reins + kg.arm + r.layers.front;
  }, { capY: 420 });

  // ================================================================ 26  old willows: the girls freeze
  add("26", STARTS["26"][0], (u, x) => {
    const tt = x.tt, th = lerp(0.45, 0.6, E01((tt - 48.20) / 0.4)), FR = 48.20, fz = Math.round(clamp((tt - FR) / 0.4) * 11) / 11;
    return K.push(lerp(1.0, 1.06, E01((tt - 49.0) / (x.d - 1.01))), 750, 1250, () => {
      LK.mood(th);
      const r = E.willows(E.CAM.willows, u, { view: "wide", light: "WF", threat: th, ph: 0, freeze: tt >= FR ? 1 : 0, freezeAt: FR - 47.99 }); LK.mood(th);
      const dd = [0, 1, 2, 3].map((i) => ED.daughter({ x: [520, 660, 800, 940][i], y: 1420, k: 1.7, i, yaw: [40, -30, 60, -10][i], pose: "sway", threat: 0.6, freeze: fz }, u).svg).join("");
      const gx = -400 + 1936 * u, ly = tr([[48.05, 0], [48.05 + 5 / 30, 40]], tt);
      const mp = mount({ x: gx, y: 1840, k: 2.2, yaw: 90, gait: "gallop", ph0: 0.5, light: pl(tt), lantern: 1 }, u, 90, "C", { lean: 14, head: { yaw: ly }, talk: K.talk("L14", tt), expr: { open: 1, brow: 0.3 } }, { head: { yaw: 0 }, expr: { open: 1, brow: 0.5, look: 0.8, lookY: 0 } });
      return r.layers.back + dd + mp.h.layers.under + mp.h.layers.tail + mp.h.layers.back + mp.h.layers.mid + mp.rd.svg + mp.h.layers.front + mp.reins + r.layers.front;
    });
  }, { capY: 420 });

  // ================================================================ 27  the trunk turns its face
  add("27", STARTS["27"][0], (u, x) => {
    const tt = x.tt, th = 0.55;
    return K.push(lerp(1.0, 1.05, E01(u / x.d)), 320, 900, () => {
      LK.mood(th);
      const r = E.willows(E.CAM.willows, u, { view: "trunk", light: "WF", threat: th, ph: 0, freeze: 1, freezeAt: 0.21 }); LK.mood(th);
      const hy = tr([[50.40, -60], [51.60, 30]], tt), knob = E01((tt - 51.40) / 0.5), fz = HAVE2.knobTurn === false ? lerp(1, 0.92, E01((tt - 51.40) / 0.5)) : 1;
      const dst = { x: 300, y: 1760, k: 4.8, i: 2, yaw: -60, headYaw: hy, freeze: fz, knob, pose: "sway", threat: 0.6 }, hd0 = K.quiet(() => ED.daughter(dst, u)).m.head;   // the head lands in the moon patch (~(320, 900)): the block's x 300 is the foot, the lean puts the head 190 px left
      const d = ED.daughter({ ...dst, x: dst.x + 320 - hd0[0] }, u); K.face(d.m.head[0], d.m.head[1], 90);
      const gx = 520 + 1320 * u, rp = E01((tt - 50.10) / 0.2);
      const mp = mount({ x: gx, y: 1620, k: 1.5, yaw: 90, gait: "gallop", ph0: 0.5, light: pl(tt), lantern: 1 }, u, 90, "C", { lean: 14, head: { yaw: 0 }, talk: K.talk("L14", tt), expr: { open: 1, brow: 0.8 } }, { head: { yaw: 20 }, expr: { open: 1.1, brow: 0.5, look: 0.6, lookY: -0.4 } });
      return r.layers.back + (gx < 1500 ? mp.h.layers.under + mp.h.layers.tail + mp.h.layers.back + mp.h.layers.mid + mp.rd.svg + mp.h.layers.front + mp.reins : "") + d.svg + r.layers.front;
    });
  }, { capY: 420 });

  // ================================================================ 28  the ford: the slide
  add("28", STARTS["28"][0], (u, x) => {
    const tt = x.tt, th = 0.45;
    return K.push(lerp(1.0, 1.04, E01(u / x.d)), 540, 1300, () => {
      LK.mood(th);
      const r = E.ford(E.CAM.ford, tt, { view: "overBacks", light: "FD", threat: th, ph: 0 }); LK.mood(th);
      const mp = mount({ x: 540, y: 1850, k: 5.7, view: "back", gait: "slide", light: pl(tt), lantern: 1 }, u, 178, "C", (h) => ({ lean: h.hint?.lean ?? -10, expr: { open: 1.1, brow: 0.5 } }), { head: { yaw: -20 }, expr: { open: 1.2, brow: 0.8, look: -0.6, lookY: 0.2 } });
      K.face(mp.rd.AL.head[0], mp.rd.AL.head[1], 90);
      return r.layers.back + mp.h.layers.under + mp.h.layers.tail + mp.h.layers.back + mp.h.layers.mid + mp.rd.svg + mp.h.layers.front + mp.reins + r.layers.front;
    });
  }, { capY: 420 });

  // ================================================================ 29  the fores step into the water
  add("29", STARTS["29"][0], (u, x) => {
    const tt = x.tt, th = 0.4;
    LK.mood(th);
    const r = E.ford(E.CAM.ford, tt, { view: "waterline", light: "FD", threat: th, ph: 0 }); LK.mood(th);
    const h = EH.horse({ x: 540, y: 1500, k: 5.7, view: "front", gait: "walk", ph0: 0.95, light: "lantern", lantern: 1, water: 1440 }, u);
    const fx = (nm) => h.feet.find((f) => f.name === nm)?.at ?? [540, 1500];
    let fx2 = ""; for (const [nm, t0] of [["FL", 0.30], ["FR", 0.80]]) { const s = u - t0; if (s >= 0 && s < 0.4) { const p = fx(nm); fx2 += E.droplets(p[0], 1440, s + 0.01) + E.rings(p[0], 1450, 150 * (1 - s), "#e8f6ff", 0.55 * (1 - s / 0.4), { sq: 2.6, seed: 12 }); } }
    const id = "p2c29", body = h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + h.layers.front;
    return r.layers.back + `<clipPath id="${id}"><rect x="-50" y="1030" width="1180" height="900"/></clipPath><g clip-path="url(#${id})">${body}</g>` + K.fogOver(960, 1110, 29, 0.9) + fx2 + r.layers.front;
  }, { capY: 420 });

  // ================================================================ 30  Lukas sits up; the mist turns
  add("30", STARTS["30"][0], (u, x) => {
    const tt = x.tt, th = 0.4, e = (v) => E01(v);
    const rg = rigBg(tt, th, "P-FORD", 1.6);
    const nod = lerp(0, -10, e((tt - 54.40) / 0.4)), smile = lerp(0, 0.5, e((tt - 54.50) / 0.5)), up = tt < 55.1 ? 1 : 0;
    const rd = pair({ fAt: [1060, 780], fk: 500, lAt: [540, 1150], lk: 420, yaw: 70,
      poseF: { lean: 4, expr: { open: 0.9, brow: 0.2 } },
      poseL: (c) => ({ head: { nod, tilt: 0 }, expr: { open: 1, brow: 0.3, smile, look: up ? 0.4 : 0, lookY: up ? -0.6 : 0 }, hands: { L: { on: "fEdge", pose: tt < 54.90 ? "grip" : "open" } } }), o: { father: { light: "lantern" }, lukas: { light: "lantern" } } });
    // the mist group: 3 tongues rotating 8 deg/s about (300, 820), no drift
    let mist = ""; for (let i = 0; i < 3; i++) mist += tongue(120 + i * 30, 780 + i * 36, 380, 120, 41 + i, 0.7, { curl: 1 });
    K.face(rd.AL.head[0], rd.AL.head[1], 140);
    return rg.svg + `<g transform="rotate(${(8 * u).toFixed(2)} 300 820)">${mist}</g>` + rd.svg + K.fogOver(1750, 1920, 30, 0.4);
  }, { capY: 420 });

  // ================================================================ 31  the mist parts: the king in the water (I7)
  add("31", STARTS["31"][0], (u, x) => {
    const tt = x.tt, th = 0.65, d = x.d, cu = E01((u - 0.05) / 0.45);
    return K.push(lerp(1.0, 1.12, E01((u - 0.7) / (d - 0.7))), 580, 808, () => {
      LK.mood(th);
      const r = E.ford(E.CAM.ford, tt, { view: "bankTop", light: "FD", threat: th, ph: 0, disc: 1 }); LK.mood(th);
      const kg = K.king(aimHead({ view: "front", head: "head-front", arm: "hang", hand: "hand-rest", arm2: "hang", hand2: "hand-rest", k: 1.10, moon: [240, 620] }, [581, 808]));
      K.face(581, 808, 120);
      const c = (dir) => tongue(540, 1200, 760, 560, 95 + (dir > 0), lerp(0.95, 0.5, cu), { dir, curl: 0.8 });
      return r.layers.back + kg.back + kg.ribbons + kg.arm + K.fogOver(1480, 1700, 31, 0.6, { speed: 10 }) + r.layers.front
        + `<g transform="translate(${(-420 * cu).toFixed(1)} 0)">${c(-1)}</g><g transform="translate(${(420 * cu).toFixed(1)} 0)">${c(1)}</g>`;
    });
  }, { capY: 420 });

  // ================================================================ 32  his face across the water; the open palm
  add("32", STARTS["32"][0], (u, x) => {
    const tt = x.tt, th = 0.7;
    LK.mood(th);
    const r = E.ford(E.CAM.ford, tt, { view: "across", light: "FD", threat: th, ph: 0 }); LK.mood(th);
    const z = lerp(1.0, 1.03, E01(u / x.d)), ar = lerp(28, 0, E01((tt - 57.60) / 0.7));
    return K.push(z, 540, 960, () => {
      const base = aimHead({ view: "34", head: "head-cold", arm: "reach", hand: "hand-offer", k: 3.4, glow: false, moon: [240, 620] }, [560, 960]);
      const kg = K.king({ ...base, armRot: ar });
      K.face(560, 960, 200);
      return r.layers.back + kg.back + kg.ribbons + kg.arm + K.fogOver(1680, 1920, 32, 0.6) + r.layers.front;
    });
  }, { capY: 420 });

  // ================================================================ 33  the horse rears
  add("33", STARTS["33"][0], (u, x) => {
    const tt = x.tt, th = 0.7, pull = Math.max(Math.sin(Math.PI * clamp((tt - 59.30) / 0.25)), Math.sin(Math.PI * clamp((tt - 59.70) / 0.25)));
    LK.mood(th);
    const r = E.ford(E.CAM.ford, tt, { view: "side", light: "FD", threat: th, ph: 0 }); LK.mood(th);
    const hs = { x: 420, y: 1650, k: 3.4, view: "side", gait: "rear", ears: 60, head: 15, light: pl(tt), lantern: 1, ...(HAVE2.eyeWhite ? { eyeWhite: 1 } : {}) };
    const mp = mount(hs, u, 90, "C", (h) => ({ lean: h.hint?.lean ?? 10, expr: { open: 1.2, brow: 0.8 }, hands: { L: { at: [5, 26, 34 - 6 * pull], pose: "grip", holds: "eh.reins" } } }), { head: { yaw: 150 }, faceVisible: false, expr: { open: 0.4 } });
    const kg = K.king(aimHead({ view: "front", head: "head-front", arm: "hang", hand: "hand-rest", arm2: "hang", hand2: "hand-rest", k: 0.42, moon: [240, 620] }, [897, 1122]));
    K.face(897, 1122, 50);
    return r.layers.back + kg.back + kg.ribbons + kg.arm + K.fogOver(1340, 1440, 33, 0.7, { clip: [700, 1100] }) + mp.h.layers.under + mp.h.layers.tail + mp.h.layers.back + mp.h.layers.mid + mp.rd.svg + mp.h.layers.front + mp.reins + r.layers.front;
  }, { capY: 420 });

  // ================================================================ 34  the plunge
  add("34", STARTS["34"][0], (u, x) => {
    const tt = x.tt, th = 0.7, pt = 0.89 * u, dropS = tt - 60.90;
    return K.push(lerp(1.0, 1.10, E01(u / x.d)), 700, 1300, () => {
      LK.mood(th);
      const r = E.ford(E.CAM.ford, tt, { view: "behind", light: "FD", threat: th, ph: 0, drops: dropS >= 0 && dropS < 0.5 ? dropS + 0.01 : 0 }); LK.mood(th);
      const hs = { x: 420, y: 1620, k: 2.6, view: "3qb", gait: "plunge", drop: 60, light: pl(tt), lantern: 1, ...(pt >= 0.42 ? { water: 1560 } : {}) };
      const sw = tt >= 60.55 ? 5 * Math.sin(Math.PI * clamp((tt - 60.55) / 0.3)) : 0;
      const mp = mount(hs, pt, 135, "C", (h) => ({ lean: (h.hint?.lean ?? 12) + 3, expr: { open: 1.1, brow: 0.4 }, hands: { L: { at: [5, 26 - sw, 34], pose: "grip", holds: "eh.reins" } } }), { head: { yaw: 150 }, faceVisible: false, expr: { open: 0.5 } });
      const kg = K.king(aimHead({ view: "front", head: "head-front", arm: "hang", hand: "hand-rest", arm2: "hang", hand2: "hand-rest", k: 0.6, moon: [240, 620] }, [882, 926]));
      K.face(882, 926, 70);
      return r.layers.back + kg.back + kg.ribbons + kg.arm + K.fogOver(1290, 1400, 34, 0.7, { clip: [700, 1100] }) + mp.h.layers.under + mp.h.layers.tail + mp.h.layers.back + mp.h.layers.mid + mp.rd.svg + mp.h.layers.front + mp.reins + r.layers.front;
    });
  }, { capY: 420 });

  // ================================================================ 35  they ride through him
  add("35", STARTS["35"][0], (u, x) => {
    const tt = x.tt, dk = tt >= 62.45, th = dk ? 0.85 : 0.7, bob = bobPx(tt, 3);
    const rg = rigBg(tt, th, "P-FORD", 4.0);
    const ls = tr([[62.00, 0], [62.60, 0], [62.90, 1], [63.20, 2]], tt), ly = tr([[62.00, 0], [62.55, -5], [62.90, 30]], tt), ln = tr([[63.00, 0], [63.20, 28]], tt), flinch = 6 * Math.sin(Math.PI * clamp((tt - 62.50) / 0.3));
    const lk = tt < 62.60 ? { look: 0.6, lookY: 0 } : tt < 63.1 ? { look: -0.2, lookY: 0.3 } : { look: 0, lookY: 0.9 };
    const lg = dk ? "dark" : "lantern", c = (s) => (tt < 62.45 ? 1 : 0);
    const rd = pair({ fAt: [700, 820 + bob], fk: 340, lAt: [470, 1120 + bob], lk: 400, yaw: 70, poseF: { lean: 8 + flinch * 0.5, head: { tilt: flinch }, expr: { open: 1, brow: 0.5 } },
      poseL: (cc) => ({ head: { yaw: ly, nod: ln }, expr: { open: 1.1, brow: 0.6, ...lk, cold: 0.3 }, hands: { R: { at: [1, 33, 9], pose: "grip", fx: { fist: 1, glow: 1 } } } }), o: { father: { light: lg }, lukas: { light: lg } } });
    // the lantern dies (E.blowout, s from the flame's lean) and its warm pool goes off in 2 frames at 62.45
    const Lp = E.light(dk ? "DK" : "FD", th), s = tt - 62.15, ly0 = 1500 + bob; LK.mood(th);
    const pool = tt < 62.45 + 2 / 30 ? `<g opacity="${(tt < 62.45 ? 1 : 0.4).toFixed(2)}">${E.lanternPool(Lp, 930, 1745, { seed: 41, sq: 0.3 })}${LK.lightBlobs(930, ly0 + 156, [260, 170, 95], Mc().lamp, [0.1, 0.14, 0.2], 43)}</g>` : "";
    const lant = E.blowout(930, ly0, 6.5, s);
    // the king passes: head path 1250 -> 640 -> 540 -> -500 along y 1060, mirrored, whisper head
    const kx = tr([[62.00, 1250], [62.25, 640], [62.50, 540], [62.95, -500]], tt), form = HAVE.kingForm ? 1 - 0.85 * E01((tt - 62.50) / 0.45) : 1;
    let kgv = "", band = "";
    if (tt < 63.0) { const kg = K.king(aimHead({ view: "side", head: "head-whisper", arm: null, mirror: true, k: 2.2, moon: [240, 620], ...(HAVE.kingForm ? { form } : {}) }, [kx, 1060])); kgv = kg.back + kg.ribbons + kg.arm;
      if (!HAVE.kingForm && tt >= 62.50) { const pc = E01((tt - 62.50) / 0.45); for (let j = 0; j < 5; j++) band += E.fogBand({ fog: fogTones() }, 1060 - 160 + j * 110, 60, 80 + j, { count: 4, a: 0.85 * pc, off: kx * 0.5, tones: fogTones() }); band = `<clipPath id="p2c35"><rect x="${(kx - 330).toFixed(0)}" y="700" width="660" height="1220"/></clipPath><g clip-path="url(#p2c35)">${band}</g>`; } }
    K.face(rd.AL.head[0], rd.AL.head[1], 120); K.face(kx, 1060, 150);
    const fist = rd.AL.gripR ?? [560, 1330], fl = tt < 62.30 ? E.fistGlow(fist[0], fist[1], 14, 0.925 + 0.075 * Math.cos(TAU * (tt - 28.16))) : E.fistFlare(fist[0], fist[1], 0.5, tt - 62.30);
    return rg.svg + pool + saddle(rd) + rd.fsvg + kgv + band + rd.lsvg + lant + fl + K.fogOver(1700, 1920, 35, 0.6);   // the king passes between the father and Lukas: Lukas's face stays readable (spec geometry puts the whisper head on his head: OPEN)
  }, { capY: 420 });

  return S;
}

// shot starts (1x s) typed in the block headers; shots() above stops the board if an anchor expression lands > 0.05 s off
export const SPEC_STARTS = { "20": 36.28, "21": 37.40, "22": 38.55, "23": 40.90, "24": 43.17, "24b": 44.81, "25": 46.80, "26": 47.99, "27": 50.08, "28": 52.22, "29": 53.23, "30": 54.31, "31": 55.21, "32": 57.18, "33": 59.18, "34": 60.43, "35": 62.00 };

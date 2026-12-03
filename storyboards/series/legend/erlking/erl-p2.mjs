// Erlking PART 2: story shots 20-35 in 17 framings (24b), 36.28-63.90 s at 1x. Typed from SHOT-SPEC-P2.md (DIRECTOR DECISIONS at its top are binding over the blocks); no staging choices made here.
// export function shots(K) -> [{ id, at: () => s, draw: (u, x) => svg, capY? }]; x = { tt (1x clock), d (shot length), id, ln, lu }, u = s since the shot start.
// Layer order (header): set.back, king.back, horse under / tail / back / mid, king.ribbons, father, Lukas, horse.front, king.arm, set.front, fog-over band; the board adds defs, grade, vignette, caption.
// HAVE2 = this part's own MISSING switches (director 3 Dec: recoil + eyeWhite landed -> true). K.HAVE = the board's (gaitBlend, kingForm: false = the spec's fallbacks).
// Assumptions (also in the report): rig-shot head positions of the spec are reached with `pair()` (dp offset of Lukas's seat solved so his head lands where the block says); riders face screen-right (yaw 70).
import { logProp } from "../../../../tools/svg2d/lib/contacts.mjs";

export const HAVE2 = { recoil: true, eyeWhite: true, kingForm: true, gaitBlend: true };   // FIX 4 (3 Dec): the landed APIs are used in part 2 whatever K.HAVE says

export function shots(K) {
  const { E, EH, EP, ED, EKP, LK, L, HAVE, lerp, clamp, LN, WD } = K;
  const TAU = Math.PI * 2, D2R = Math.PI / 180, E01 = (v) => L.ease(clamp(v)), tr = L.tr;
  const Mc = () => LK.M;
  const EYE_DY = 60;   // SOL-P2 item 10: where the hand-cover tip lands relative to Lukas's head centre so the palm covers both eyes (fingertips toward the brow)
  const NECK32 = 70, HR32 = 20;   // shot 32 neck angle (deg below horizontal) and head roll (the lib's 34 default 20)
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
      // SOL-P2 item 1: the ring turns in STEPS of 0.6 s (no glide): travel advances per step (floor + ease), each hem sways +-6 deg at the step rate, and the hem lifts 8 px on alternate beats
      const sp = u / 0.6, stp = Math.floor(sp) + E01(sp - Math.floor(sp)), es = clamp(stp / (x.d / 0.6));
      const a = Math.PI * es, ring = (i, x0, y0, k, yaw0, fade) => { const yw = yaw0 + 30 * e, px = x0 + 60 * -Math.cos(a) + 60, py = y0 + 14 * Math.sin(a);
        const d = ED.daughter({ x: px, y: py, k, i, yaw: yw, headYaw: 70 - yw, pose: "sway", threat: 0.3, flow: 0.8, fade }, tt); K.face(d.m.head[0], d.m.head[1], 60 * k / 4);
        const sw = 6 * Math.sin(TAU * sp + i * 2.1), lift = (Math.floor(sp) + i) % 2 === 0 ? 8 * Math.sin(Math.PI * (sp - Math.floor(sp))) : 0;
        return `<g transform="translate(0 ${(-lift).toFixed(1)}) rotate(${sw.toFixed(2)} ${px.toFixed(1)} ${py.toFixed(1)})">${d.svg}</g>`; };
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
      const tip = tr([[0.9, [800, -100]], [2.27, [rd.AL.head[0] + 50, rd.AL.head[1] + EYE_DY]]], u), arm = kingArm({ arm: "reach", hand: "hand-cover", k: 2.0, armRot: 115 }, tip, tt, [220, 540]);
      K.face(rd.AL.head[0], rd.AL.head[1], 130);
      // FIX 5 (3 Dec): the daughter hand (3 lobes + claws) reads as a fork at k 8 and the lib has no 4-finger hand: the fallback = only forearms + sleeves enter; each arm is masked off at the wrist (soft 70 px fade along the forearm) and a fog tongue closes the cut
      const wristCut = (d, id, seed) => { let defs = "", cuts = "", fog = "";
        [["N", "wristN", "tipN"], ["F", "wristF", "tipF"]].forEach(([nm, wk, tk], i) => { const w = d.m[wk], t = d.m[tk]; if (!w || !t) return; const a = Math.atan2(t[1] - w[1], t[0] - w[0]) / D2R, c = `${id}${nm}`;
          defs += `<linearGradient id="${c}" gradientUnits="userSpaceOnUse" x1="-70" y1="0" x2="10" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="1"/></linearGradient>`;
          cuts += `<rect transform="translate(${w[0].toFixed(1)} ${w[1].toFixed(1)}) rotate(${a.toFixed(2)})" x="-70" y="-1600" width="3200" height="3200" fill="url(#${c})"/>`;
          fog += `<g transform="rotate(${a.toFixed(1)} ${w[0].toFixed(1)} ${w[1].toFixed(1)})">${tongue(w[0] - 30, w[1], 300, 90, seed + i * 7, 0.8, { curl: 0.5 })}</g>`; });
        return `<defs><mask id="${id}m" maskUnits="userSpaceOnUse" x="-1500" y="-1500" width="4200" height="4200"><rect x="-1500" y="-1500" width="4200" height="4200" fill="#fff"/>${defs}${cuts}</mask></defs><g mask="url(#${id}m)">${d.svg}</g>${fog}`; };
      return rg.svg + rd.fsvg + rd.lsvg + `<g ${rot(-260, 1850, -1)}>${wristCut(d0, "p2w0", 61)}</g><g ${rot(1340, 1850, 1)}>${wristCut(d3, "p2w3", 71)}</g>` + arm.svg + K.fogOver(0, 260, 23, 0.6) + K.fogOver(1750, 1920, 24, 0.4);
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
    const tip = tr([[43.20, [rd.AL.head[0] + 50, rd.AL.head[1] + EYE_DY]], [43.25, [rd.AL.head[0] + 50, rd.AL.head[1] + EYE_DY]], [43.85, [760, -150], "in"]], tt), arm = kingArm({ arm: "reach", hand: "hand-cover", k: 2.0, armRot: 115 }, tip, tt, [220, 540]);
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
    const tt = x.tt, th = 0.45, e = lerp(clamp(u / x.d), E01(u / x.d), 0.5), cam = E.CAM.meadow;   // SOL-P2 item 2: one even ease over the whole shot (half linear, half L.ease): no hang, no last-frames dash
    LK.mood(th);
    const r = E.meadow(cam, tt, { view: "reverse", light: "MM", threat: th, ph: 0, crown: 0 }); LK.mood(th);   // MISSING 9 landed: st.crown 0 drops the static fogCrown
    // FIX 4: canter -> gallop with the gaitBlend (EH.horse { gait, from, blend, fromPh, d0 }): pure canter to the blend start 47.20, then 0.8 s blend with the canter's phase + ground travel carried over
    const T0 = 46.80, TB = 47.20, hst = (g, o = {}) => ({ x: 540, y: 1860, k: 4.2, view: "back", gait: g, ph0: 0, light: pl(tt), lantern: 1, ...o });
    const can = hst("canter"), hs = tt < TB ? can : hst("gallop", { from: "canter", blend: 0.8, fromPh: EH.gaitPhase(can, TB - T0), d0: EH.travel(can, TB - T0) }), tgg = tt < TB ? tt - T0 : tt - TB;
    const { h, rd, reins } = mount(hs, tgg, 175, "C", { lean: 14, expr: { open: 1, brow: 0.2 } }, { head: { yaw: tr([[46.80, 0], [47.05, 0], [47.45, -25]], tt) }, expr: { open: 1, brow: 0.5 } });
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
    const tt = x.tt, th = lerp(0.45, 0.6, E01((tt - 48.20) / 0.4)), FR = 48.20;
    return K.push(lerp(1.0, 1.06, E01((tt - 49.0) / (x.d - 1.01))), 750, 1250, () => {
      LK.mood(th);
      const r = E.willows(E.CAM.willows, u, { view: "wide", light: "WF", threat: th, ph: 0, freeze: tt >= FR ? 1 : 0, freezeAt: FR - 47.99 }); LK.mood(th);
      // SOL-P2 item 13: over 0.8 s (48.20-49.00, 12 frames of the freeze) each body stretches up 15 %, her arms rise into branch shoots, the colour goes bark brown-grey, the head flattens into a pollard top
      const pe = E01((tt - FR) / 0.8), fz8 = Math.round(clamp((tt - FR) / 0.8) * 11) / 11, mix = (a, b, v) => a + (b - a) * v;
      const B = [0.36, 0.60, 0.12, 0, 0.04, 0.30, 0.50, 0.10, 0, 0.02, 0.22, 0.36, 0.07, 0, 0.02, 0, 0, 0, 1, 0], I = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0];
      const fid = "p2bark26", filt = `<filter id="${fid}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${I.map((v, j) => mix(v, B[j], pe * 0.85).toFixed(3)).join(" ")}"/></filter>`;
      const dd = filt + [0, 1, 2, 3].map((i) => { const d = ED.daughter({ x: [520, 660, 800, 940][i], y: 1420, k: 1.7, i, yaw: [40, -30, 60, -10][i], pose: "sway", threat: 0.6, freeze: fz8 }, u), g = d.m.ground ?? [[520, 660, 800, 940][i], 1420], hd = d.m.head, M = Mc();
        let br = ""; if (pe > 0.03) { const sh = (p0, ang, len, w, j) => { const q = [p0[0] + Math.sin(ang) * len * 0.5 + 6 * Math.sin(j + tt * 2), p0[1] - Math.cos(ang) * len * 0.5], z = [p0[0] + Math.sin(ang) * len + 10 * Math.sin(j * 1.7 + tt * 2.3), p0[1] - Math.cos(ang) * len];
            return `<path d="M${p0[0].toFixed(1)},${p0[1].toFixed(1)} Q${q[0].toFixed(1)},${q[1].toFixed(1)} ${z[0].toFixed(1)},${z[1].toFixed(1)}" fill="none" stroke="${LK.mix(M.bark, M.barkL, 0.25)}" stroke-width="${w}" stroke-linecap="round" opacity="0.95"/><path d="M${q[0].toFixed(1)},${q[1].toFixed(1)} l${(Math.sin(ang + 0.7) * len * 0.3).toFixed(1)},${(-Math.cos(ang + 0.7) * len * 0.3).toFixed(1)}" fill="none" stroke="${M.barkL}" stroke-width="${(w * 0.6).toFixed(1)}" stroke-linecap="round"/>`; };
          for (const [wk, side] of [["wristN", -1], ["wristF", 1]]) if (d.m[wk]) br += sh(d.m[wk], side * 0.35, 120 * pe, 5, side + i);
          for (let j = 0; j < 3; j++) br += sh([hd[0] + (j - 1) * 9, hd[1] - 20], (j - 1) * 0.45, (90 + 20 * j) * pe, 4, j + i * 3);
          br += `<ellipse cx="${hd[0].toFixed(1)}" cy="${(hd[1] - 22).toFixed(1)}" rx="${(22 * pe).toFixed(1)}" ry="${(7 * pe).toFixed(1)}" fill="${LK.mix(M.bark, M.barkL, 0.3)}" stroke="${M.barkS ?? M.bark}" stroke-width="1.5"/>`; }
        return `<g filter="url(#${fid})"><g transform="translate(${g[0].toFixed(1)} ${g[1].toFixed(1)}) scale(1 ${(1 + 0.15 * pe).toFixed(3)}) translate(${(-g[0]).toFixed(1)} ${(-g[1]).toFixed(1)})">${d.svg}${br}</g></g>`; }).join("");
      const gx = -400 + 1936 * u, ly = tr([[48.05, 0], [48.05 + 5 / 30, 40]], tt);
      const mp = mount({ x: gx, y: 1840, k: 2.2, yaw: 90, gait: "gallop", ph0: 0.5, light: pl(tt), lantern: 1 }, u, 90, "C", { lean: 14, head: { yaw: ly }, talk: K.talk("L14", tt), expr: { open: 1, brow: 0.3 } }, { head: { yaw: 0 }, expr: { open: 1, brow: 0.5, look: 0.8, lookY: 0 } });
      // item 11: the set's fixed pool (780, 1710) is cut out of its back layer; the warm pool is drawn again under the lantern's hook every frame, so it rides in with the lantern and leaves with it
      const Lp = E.light("WF", th); LK.mood(th);
      const fixedPool = E.lanternPool(Lp, 780, 1710, { seed: 38 }), hk = mp.h.hook, pool = hk && hk.x > -420 && hk.x < 1500 ? E.lanternPool(Lp, hk.x, hk.y + 200, { seed: 38 }) : "";
      const back26 = fixedPool && r.layers.back.includes(fixedPool) ? r.layers.back.replace(fixedPool, "") : r.layers.back;
      return back26 + pool + dd + mp.h.layers.under + mp.h.layers.tail + mp.h.layers.back + mp.h.layers.mid + mp.rd.svg + mp.h.layers.front + mp.reins + r.layers.front;
    });
  }, { capY: 420 });

  // ---- FIX 1 (shot 27): the foreground pollard willow trunk. Crooked, 520 px at the ground (x 40-560), 300 px at y 700; 10 bark furrows (LK.ink, a 0.5, 3-6 px, wavy) that run ROUND the daughter's head hd;
  // 3 knots; a crown of thin shoots fanning from y 640 out of the frame; the moon is soft light ON the bark (radial gradient clipped to the trunk). body = trunk + light (under the riders), over = furrows + rim (over the daughter)
  const pollardTrunk = (tt, hd) => {
    const M = Mc(), INK = L.INK ?? "#1a1328", mk = E.mk, H = L.hash, sw = Math.sin(TAU * 0.25 * tt);
    const CP = [[1790, 285, 570], [1700, 285, 525], [1600, 270, 470], [1450, 262, 410], [1300, 272, 395], [1150, 300, 340], [1000, 338, 312], [880, 345, 335], [770, 322, 300], [700, 300, 286], [650, 292, 340]];
    const at = (y) => { for (let i = 0; i < CP.length - 1; i++) { const a = CP[i], b = CP[i + 1]; if (y <= a[0] && y >= b[0]) { const u = (a[0] - y) / (a[0] - b[0]); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; } } return y > CP[0][0] ? [CP[0][1], CP[0][2]] : [CP[CP.length - 1][1], CP[CP.length - 1][2]]; };
    const ys = []; for (let y = 1790; y >= 700; y -= 40) ys.push(y); ys.push(655);
    const wob = (y, s) => (H(y * 0.37 + s) - 0.5) * 11, Lt = ys.map((y) => { const [c, w] = at(y); return [c - w / 2 + wob(y, 1), y]; }), Rt = ys.map((y) => { const [c, w] = at(y); return [c + w / 2 + wob(y, 2), y]; });
    const l0 = Lt[Lt.length - 1], r0 = Rt[Rt.length - 1];
    // the head: swollen, irregular top with 5 cut stubs
    const top = [[l0[0] - 18, 628], [l0[0] + 10, 596], [l0[0] + 70, 606], [l0[0] + 120, 584], [l0[0] + 190, 600], [r0[0] - 20, 590], [r0[0] + 16, 618]];
    const pts = [...Lt, ...top, ...Rt.slice().reverse()], pathD = LK.smoothPath(pts, true, 0.5);
    const dark = mk(M.bark, INK, 0.45), lit = mk(M.bark, M.barkL, 0.35), id = "p2t27", gid = "p2g27";
    // light on the bark: soft radial moon glow centred at the face, clipped to the trunk (no edge of its own)
    const light = `<defs><clipPath id="${id}"><path d="${pathD}"/></clipPath><radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${hd[0] + 40}" cy="${hd[1] + 30}" r="520"><stop offset="0" stop-color="${M.moon}" stop-opacity="0.5"/><stop offset="0.35" stop-color="${M.moon}" stop-opacity="0.26"/><stop offset="0.7" stop-color="${M.moon}" stop-opacity="0.08"/><stop offset="1" stop-color="${M.moon}" stop-opacity="0"/></radialGradient></defs>`;
    let g = `<path d="${pathD}" fill="${mk(M.bark, M.barkS, 0.25)}"/><g clip-path="url(#${id})">`;
    g += LK.patches([30, 580, 570, 1790], [dark, lit, mk(M.bark, M.lining, 0.2), mk(M.bark, M.grass, 0.18)], 71, 9, 0.36);
    g += LK.dabs([40, 640, 560, 1790], 90, 73, [mk(dark, INK, 0.35), dark, mk(lit, M.barkL, 0.35)], 64, 6, 0.75);
    // the hollow the face sits in: a dark sunk oval with a lit upper lip, so the head grows out of the wood
    g += E.ell(hd[0] + 6, hd[1] + 40, 128, 170, mk(dark, INK, 0.4), `opacity="0.5"`) + E.ell(hd[0] + 6, hd[1] + 30, 112, 150, mk(dark, M.bark, 0.3), `opacity="0.45"`) + `<path d="M${(hd[0] - 118).toFixed(0)},${(hd[1] + 40).toFixed(0)} Q${(hd[0] - 100).toFixed(0)},${(hd[1] - 150).toFixed(0)} ${(hd[0] + 40).toFixed(0)},${(hd[1] - 150).toFixed(0)} Q${(hd[0] + 110).toFixed(0)},${(hd[1] - 140).toFixed(0)} ${(hd[0] + 128).toFixed(0)},${(hd[1] - 40).toFixed(0)}" fill="none" stroke="${M.barkL}" stroke-width="9" stroke-linecap="round" opacity="0.5"/>`;
    g += `<rect x="0" y="560" width="620" height="1260" fill="url(#${gid})" style="mix-blend-mode:screen"/>`;
    // bark furrows: long wavy strokes that bend round the hollow
    const fur = [-0.46, -0.37, -0.29, -0.2, -0.1, 0.0, 0.1, 0.2, 0.3, 0.38, 0.46];
    let fs = "";
    fur.forEach((f, i) => {
      const y0 = 690 + H(i * 2.3) * 160, y1 = 1250 + H(i * 4.1) * 520, pts2 = [];
      for (let y = y0; y <= y1; y += 34) { const [c, w] = at(y); let x = c + f * w * 0.98 + 8 * Math.sin(y * 0.021 + i * 1.7), yy = y;
        const ex = (x - hd[0]) / 125, ey = (y - hd[1]) / 168, e2 = ex * ex + ey * ey; if (e2 < 1.25) { const k2 = Math.sqrt(1.25 / Math.max(e2, 1e-4)); x = hd[0] + (x - hd[0]) * k2; yy = hd[1] + (y - hd[1]) * k2; }
        pts2.push([x, yy]); }
      fs += LK.ink(LK.smoothPath(pts2, false, 0.5), 3 + 3 * H(i + 17), 90 + i, 1, INK);
    });
    g += `<g opacity="0.5">${fs}</g></g>`;
    g += `<path d="${pathD}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>`;
    const rim = []; for (let y = 1700; y >= 700; y -= 40) rim.push([at(y)[0] + at(y)[1] / 2 - 7, y]);
    g += `<path d="${LK.smoothPath(rim, false, 0.5)}" fill="none" stroke="${M.barkL}" stroke-width="6" stroke-linecap="round" opacity="0.6"/>`;
    // 3 knots (a swollen ring, a dark eye, a lit lip)
    for (const [kx, ky, kr] of [[170, 1210, 30], [118, 1580, 26], [440, 770, 22]]) g += E.ell(kx, ky, kr * 1.35, kr * 1.75, mk(M.bark, M.barkL, 0.12), `stroke="${dark}" stroke-width="2" opacity="0.85"`) + E.ell(kx, ky + 3, kr * 0.8, kr * 1.2, mk(dark, M.bark, 0.2)) + `<path d="M${kx - kr * 1.3},${ky - kr * 0.6} Q${kx},${ky - kr * 2.3} ${kx + kr * 1.3},${ky - kr * 0.5}" fill="none" stroke="${M.barkL}" stroke-width="4" stroke-linecap="round" opacity="0.7"/>`;
    // 5 cut stubs on the head and the crown of thin shoots (S-curves, fanning up and out of frame)
    for (let i = 0; i < 5; i++) { const bx = l0[0] + 30 + i * ((r0[0] - l0[0] - 60) / 4), tx = (i - 2) * 9; g += `<path d="M${bx.toFixed(0)},614 l${tx},-34" stroke="${dark}" stroke-width="${15 + 3 * (i % 2)}" stroke-linecap="round"/><ellipse cx="${(bx + tx).toFixed(0)}" cy="${(578 - 3 * (i % 2)).toFixed(0)}" rx="9" ry="4.5" fill="${mk(M.lining, M.bark, 0.55)}"/>`; }
    const wc = [mk(M.thatch, M.lining, 0.35), mk(M.leather, M.blanket, 0.25), mk(M.thatch, M.barkL, 0.3), mk(M.lining, M.leather, 0.5)];
    for (let i = 0; i < 22; i++) {
      const v = i / 21 - 0.5, a0 = -Math.PI / 2 + v * 1.9 + (H(i * 3.1) - 0.5) * 0.2, len = 560 + H(i * 5.7) * 420, x0 = l0[0] + 30 + (v + 0.5) * (r0[0] - l0[0] - 60), y0 = 584, ph = H(i * 1.9) * 6, wv = 46 + 40 * H(i * 4.3), ps = [];
      for (let j = 0; j <= 10; j++) { const s2 = j / 10, bend = a0 + v * 0.9 * s2 * s2, lat = wv * Math.sin(s2 * 3.4 + ph) * s2; ps.push([x0 + Math.cos(bend) * len * s2 - Math.sin(bend) * lat + sw * 16 * s2 * s2, y0 + Math.sin(bend) * len * s2 + Math.cos(bend) * lat]); }
      g += `<path d="${LK.smoothPath(ps, false, 0.5)}" fill="none" stroke="${wc[i % 4]}" stroke-width="${(3 + 3 * H(i + 9)).toFixed(1)}" stroke-linecap="round" opacity="0.92"/>`;
    }
    g += E.tuft(30, 1790, 46, M.grass, 81) + E.tuft(572, 1790, 38, M.grass2, 82);
    const over = "";
    return { body: light + g, over };
  };

  // ================================================================ 27  the trunk turns its face
  add("27", STARTS["27"][0], (u, x) => {
    const tt = x.tt, th = 0.55;
    return K.push(lerp(1.0, 1.05, E01(u / x.d)), 320, 900, () => {
      LK.mood(th);
      const r = E.willows(E.CAM.willows, u, { view: "trunk", light: "WF", threat: th, ph: 0, freeze: 1, freezeAt: 0.21 }); LK.mood(th);
      // SOL-P2 item 15: the turn runs 50.40-51.10 while the riders are still in frame; the eyes open with it
      const hy = tr([[50.40, -60], [51.10, 30]], tt), knob = E01((tt - 50.45) / 0.45), fz = HAVE2.knobTurn === false ? lerp(1, 0.92, E01((tt - 51.40) / 0.5)) : 1;
      const dst = { x: 300, y: 1760, k: 4.8, i: 2, yaw: -60, headYaw: hy, freeze: fz, knob, pose: "sway", threat: 0.6 }, hd0 = K.quiet(() => ED.daughter(dst, u)).m.head;   // the head lands in the moon patch (~(320, 900)): the block's x 300 is the foot, the lean puts the head 190 px left
      const d = ED.daughter({ ...dst, x: dst.x + 320 - hd0[0] }, u); K.face(d.m.head[0], d.m.head[1], 90);
      // SOL-P2 item 14: riders at 1.6 x their size (k 1.5 -> 2.4), ground y 1850 so they pass through the lower half, canter (1200 px/s = the gait's own ground speed at k 2.4, hooves planted) so they stay in view to ~51.0 (a gallop at 1.6 x would cross in 0.5 s); the father's R hand reaches Lukas's chest 50.10-50.30 and is held to 50.50
      const gx = -120 + 1200 * u, rp = E01((tt - 50.10) / 0.2), hold = 1 - E01((tt - 50.50) / 0.2);
      const mp = mount({ x: gx, y: 1850, k: 2.4, yaw: 90, gait: "canter", ph0: 0.5, light: pl(tt), lantern: 1 }, u, 90, "C", () => (c) => ({ lean: 14, head: { yaw: 0 }, talk: K.talk("L14", tt), expr: { open: 1, brow: 0.8 },
        hands: { R: { px: [lerp(c.AL.head[0], c.AL.hip[0], 0.26 + 0.3 * rp * hold), lerp(c.AL.head[1], c.AL.hip[1], 0.26 + 0.3 * rp * hold)], pose: "palm", ang: 10 } } }), { head: { yaw: 20 }, expr: { open: 1.1, brow: 0.5, look: 0.6, lookY: -0.4 } });
      // item 15: both eyes burn brighter as the face turns (kEye alpha 1.0 cores, glow radius x1.5)
      const glow27 = tr([[50.40, 0.15], [51.10, 1]], tt), hx27 = d.m.head[0] + 34 * Math.sin(hy * D2R), eyeGlow = glow27 > 0.2 ? [-24, 24].map((ox, j) => LK.lightBlobs(hx27 + ox, d.m.head[1] - 6, [90 * 1.5, 52 * 1.5, 30 * 1.5], Mc().kEye, [0.1 * glow27, 0.18 * glow27, 0.32 * glow27], 77 + j, 1) + E.ell(hx27 + ox, d.m.head[1] - 6, 10, 6, Mc().kEye, `opacity="${glow27.toFixed(2)}"`)).join("") : "";
      // FIX 1 (3 Dec): the set's slab trunk + window patch are cut out of its back layer (from the first `esn` clipPath on: the trunk, the moon patch and the knot blob are the last things it appends) and a pollard willow trunk is painted in the board
      const bk = r.layers.back, cut = bk.indexOf('<clipPath id="esn'), back0 = cut > 0 ? bk.slice(0, cut) : bk;
      const trunk = pollardTrunk(tt, d.m.head), riders = gx < 1500 ? mp.h.layers.under + mp.h.layers.tail + mp.h.layers.back + mp.h.layers.mid + mp.rd.svg + mp.h.layers.front + mp.reins : "";
      return back0 + trunk.body + riders + d.svg + eyeGlow + trunk.over + r.layers.front;
    });
  }, { capY: 420 });

  // ================================================================ 28  the ford: the slide
  add("28", STARTS["28"][0], (u, x) => {
    const tt = x.tt, th = 0.45;
    return K.push(lerp(1.0, 1.04, E01(u / x.d)), 540, 1300, () => {
      LK.mood(th);
      const r = E.ford(E.CAM.ford, tt, { view: "overBacks", light: "FD", threat: th, ph: 0 }); LK.mood(th);
      // SOL-P2 item 3: the slide starts at 52.40 (the lib's slip at its t 0.3 -> clock +0.12 s), the haunches drop 12 px, the hind hooves leave a 40 px wet streak + spray while they slip (head up + hinds' bite from the gait)
      const tg = u + 0.12, sl = clamp((tg - 0.3) / 0.35), sls = sl * sl * (3 - 2 * sl), bite = clamp((tg - 0.65) / 0.35), drop = 12 * sls * (1 - 0.6 * bite * bite * (3 - 2 * bite));
      const mp = mount({ x: 540, y: 1850, k: 5.7, view: "back", gait: "slide", light: pl(tt), lantern: 1 }, tg, 178, "C", (h) => ({ lean: h.hint?.lean ?? -10, expr: { open: 1.1, brow: 0.5 } }), { head: { yaw: -20 }, expr: { open: 1.2, brow: 0.8, look: -0.6, lookY: 0.2 } });
      K.face(mp.rd.AL.head[0], mp.rd.AL.head[1], 90);
      let slip = ""; if (sls > 0.02 && bite < 1) for (const f of mp.h.feet) { if (f.name[0] !== "H") continue; const hx = f.at[0], hy = f.at[1];
        for (let j = 0; j < 3; j++) { const dx = (j - 1) * 14, len = 40 * sls * (1 - 0.15 * j); slip += `<path d="M${(hx + dx).toFixed(1)},${(hy + 6).toFixed(1)} q${(dx * 0.3).toFixed(1)},${(len * 0.5).toFixed(1)} ${(dx * 0.2).toFixed(1)},${len.toFixed(1)}" fill="none" stroke="#cfe6ff" stroke-width="${5 - j}" stroke-linecap="round" opacity="${(0.55 * (1 - bite)).toFixed(2)}"/>`; }
        slip += E.droplets(hx, hy - 6, clamp(tg - 0.3, 0, 0.6) + 0.01) + E.rings(hx, hy + 8, 120 * (0.6 + 0.6 * sls), "#e8f6ff", 0.35 * (1 - bite), { sq: 0.2, seed: 61 + (hx % 5), steps: 3 }); }
      return r.layers.back + `<g transform="translate(0 ${drop.toFixed(1)})">` + mp.h.layers.under + mp.h.layers.tail + mp.h.layers.back + mp.h.layers.mid + mp.rd.svg + mp.h.layers.front + mp.reins + slip + `</g>` + r.layers.front;
    });
  }, { capY: 420 });

  // ================================================================ 29  the fores step into the water
  add("29", STARTS["29"][0], (u, x) => {
    const tt = x.tt, th = 0.4;
    LK.mood(th);
    const r = E.ford(E.CAM.ford, tt, { view: "waterline", light: "FD", threat: th, ph: 0 }); LK.mood(th);
    const h = EH.horse({ x: 540, y: 1500, k: 19, view: "front", gait: "walk", ph0: 0.95, light: "lantern", lantern: 1, water: 1440 }, u);
    // FIX 2 (3 Dec): the chest + belly run off the frame top (k 19: belly line at y ~30), legs, knees and hooves in the water; foam rings round every planted hoof (steady ring + a ring and droplets at the plant)
    let fx2 = ""; const plantAt = { FL: 0.30, FR: 0.80 };
    for (const f of h.feet) { if (!f.planted || f.at[1] < 1300) continue; const wy = f.name[0] === "H" ? 1440 : 1448, age = plantAt[f.name] != null ? u - plantAt[f.name] : 9, pul = 1 + 0.06 * Math.sin(TAU * 1.3 * u + f.at[0]);
      fx2 += E.rings(f.at[0], wy, 230 * pul, "#e8f6ff", 0.5, { sq: 0.2, seed: 12 + (f.at[0] % 7), steps: 4 }) + E.rings(f.at[0], wy + 8, 290 * pul, "#cfe6ff", 0.3, { sq: 0.17, seed: 19, steps: 3 });
      if (age >= 0 && age < 0.4) fx2 += E.droplets(f.at[0], wy - 10, age + 0.01) + E.rings(f.at[0], wy + 6, 340 * (1 + 0.5 * age), "#e8f6ff", 0.6 * (1 - age / 0.4), { sq: 0.18, seed: 12 }); }
    const body = h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + h.layers.front;
    return r.layers.back + body + fx2 + r.layers.front;
  }, { capY: 420 });

  // ================================================================ 30  Lukas sits up; the mist turns
  add("30", STARTS["30"][0], (u, x) => {
    const tt = x.tt, th = 0.4, e = (v) => E01(v);
    const rg = rigBg(tt, th, "P-FORD", 1.6);
    const nod = lerp(0, -10, e((tt - 54.40) / 0.4)), smile = lerp(0, 0.5, e((tt - 54.50) / 0.5)), up = tt < 55.1 ? 1 : 0;
    const rd = pair({ fAt: [1060, 780], fk: 500, lAt: [540, 1150], lk: 420, yaw: 70,
      poseF: { lean: 4, expr: { open: 0.9, brow: 0.2 } },
      poseL: (c) => ({ head: { nod, tilt: 0 }, expr: { open: 1, brow: 0.3, smile, look: up ? 0.4 : 0, lookY: up ? -0.6 : 0 }, hands: { L: { on: "fEdge", pose: tt < 54.90 ? "grip" : "open" } } }), o: { father: { light: "lantern" }, lukas: { light: "lantern" } } });
    // SOL-P2 item 16: the mist on the water is BIG (5 tongues spanning ~650 px = 60 % of the frame width) and gathers + turns into one upright column at the centre (540, 900) by 55.10 (the reveal setup)
    const gg = E01(u / 0.79), turn = 8 * u; let mist = "";
    for (let i = 0; i < 5; i++) { const p0 = [10 + i * 120, 560 + i * 45], p1 = [540 + (i - 2) * 34, 1060 - i * 8], px = lerp(p0[0], p1[0], gg), py = lerp(p0[1], p1[1], gg), rot = lerp(turn * (i % 2 ? 1 : -1) * 0.4, 90 + (i - 2) * 4, gg);
      mist += `<g transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${(-rot).toFixed(2)})">${tongue(0, 0, lerp(650, 780, gg), lerp(230, 190, gg), 41 + i, lerp(0.7, 0.85, gg), { curl: lerp(1, 0.5, gg) })}</g>`; }
    K.face(rd.AL.head[0], rd.AL.head[1], 140);
    return rg.svg + mist + rd.svg + K.fogOver(1750, 1920, 30, 0.4);
  }, { capY: 420 });

  // ================================================================ 31  the mist parts: the king in the water (I7)
  add("31", STARTS["31"][0], (u, x) => {
    const tt = x.tt, th = 0.65, d = x.d, cu = E01((u - 0.29) / 0.62);   // SOL-P2 item 12: the face stays hidden until 55.50 (u 0.29), then the four tongues drift apart
    return K.push(lerp(1.0, 1.12, E01((u - 0.7) / (d - 0.7))), 580, 808, () => {
      LK.mood(th);
      const r = E.ford(E.CAM.ford, tt, { view: "bankTop", light: "FD", threat: th, ph: 0, disc: 1 }); LK.mood(th);
      // SOL-P2 item 4: the head lives: tilt +-3 deg (0.8 Hz), 1.5 % breath scale (0.4 Hz), a slow 8 deg turn toward the riders over the shot; hair + ribbons sway in the lib's LIFE
      const kg = K.king(aimHead({ view: "front", head: "head-front", arm: "hang", hand: "hand-rest", arm2: "hang", hand2: "hand-rest", k: 1.10 * (1 + 0.015 * Math.sin(TAU * 0.4 * tt)), headRot: 3 * Math.sin(TAU * 0.8 * tt) + 8 * E01(u / d), moon: [240, 620] }, [581, 808]));
      K.face(581, 808, 120);
      // item 12: four soft fog tongues round his head and chest (a 0.8 -> 0.08), drifting apart (two left, two right, two rising) as the mist parts; no panels
      const T4 = [[640, 760, -1, -150], [520, 720, 1, -120], [640, 1010, -1, 40], [520, 980, 1, 60]], c4 = T4.map(([cx, cy, dir, dy], j) => `<g transform="translate(${(dir * 470 * cu).toFixed(1)} ${(dy * cu).toFixed(1)})">${tongue(cx, cy, 480, 260, 95 + j * 3, lerp(0.8, 0.08, cu), { dir, curl: 0.9 })}</g>`).join("");
      return r.layers.back + kg.back + kg.ribbons + kg.arm + K.fogOver(1480, 1700, 31, 0.6, { speed: 10 }) + r.layers.front + c4;
    });
  }, { capY: 420 });

  // ================================================================ 32  his face across the water; the open palm
  add("32", STARTS["32"][0], (u, x) => {
    const tt = x.tt, th = 0.7;
    LK.mood(th);
    const r = E.ford(E.CAM.ford, tt, { view: "across", light: "FD", threat: th, ph: 0 }); LK.mood(th);
    const z = lerp(1.0, 1.03, E01(u / x.d)), ar = lerp(28, 0, E01((tt - 57.60) / 0.7));
    return K.push(z, 540, 960, () => {
      // SOL-P2 item 4: tilt +-3 deg, 1.5 % breath, an 8 deg turn toward the boy over the shot, one blink-like swap head-cold -> head-lure for 2 frames at the palm lift 57.60
      // item 8: the neck drops (neckAngle) so the collar, shoulder and robe stand under the head inside the frame: no river between head and body
      const blink = tt >= 57.60 && tt < 57.60 + 2 / 30;
      const base = aimHead({ view: "34", head: blink ? "head-lure" : "head-cold", arm: "reach", hand: "hand-offer", k: 3.4 * (1 + 0.015 * Math.sin(TAU * 0.4 * tt)), neckAngle: NECK32, headRot: HR32 + 3 * Math.sin(TAU * 0.8 * tt) + 8 * E01(u / x.d), glow: false, moon: [240, 620] }, [560, 960]);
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
      // SOL-P2 item 6: the horse travels 380 px forward across the shot (an arc: it leaps out over the edge, not a vertical drop) and a splash + rings burst at the landing point (fores in, plunge t 0.42)
      const hs = { x: 420 + 380 * E01(u / x.d), y: 1620 - 46 * Math.sin(Math.PI * clamp(u / 0.5)), k: 2.6, view: "3qb", gait: "plunge", drop: 60, light: pl(tt), lantern: 1, ...(pt >= 0.42 ? { water: 1560 } : {}) };
      const sw = tt >= 60.55 ? 5 * Math.sin(Math.PI * clamp((tt - 60.55) / 0.3)) : 0;
      const mp = mount(hs, pt, 135, "C", (h) => ({ lean: (h.hint?.lean ?? 12) + 3, expr: { open: 1.1, brow: 0.4 }, hands: { L: { at: [5, 26 - sw, 34], pose: "grip", holds: "eh.reins" } } }), { head: { yaw: 150 }, faceVisible: false, expr: { open: 0.5 } });
      const kg = K.king(aimHead({ view: "front", head: "head-front", arm: "hang", hand: "hand-rest", arm2: "hang", hand2: "hand-rest", k: 0.6, moon: [240, 620] }, [882, 926]));
      K.face(882, 926, 70);
      let spl = ""; const land = u - 0.42 / 0.89; if (land >= 0) for (const f of mp.h.feet) { if (f.name[0] !== "F") continue; const hx = f.at[0];
        spl += E.rings(hx, 1566, 260 * (1 + 0.8 * land), "#e8f6ff", 0.6 * Math.max(0, 1 - land / 0.9), { sq: 0.2, seed: 12 + (hx % 5), steps: 4 }) + (land < 0.6 ? E.droplets(hx, 1550, land + 0.01) : ""); }
      return r.layers.back + kg.back + kg.ribbons + kg.arm + K.fogOver(1290, 1400, 34, 0.7, { clip: [700, 1100] }) + mp.h.layers.under + mp.h.layers.tail + mp.h.layers.back + mp.h.layers.mid + mp.rd.svg + mp.h.layers.front + mp.reins + spl + r.layers.front;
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
    const kx = tr([[62.00, 1250], [62.25, 640], [62.50, 540], [62.95, -500]], tt), form = 1 - E01((tt - 62.50) / 0.45);   // FIX 4: EKP.king({ form }) 1 -> 0 over 62.50-62.95 (the banding: crown first)
    let kgv = "";
    // SOL-P2 item 9: ONE group (layers.back only: no ribbons / arm pieces round the father's shoulder); the banding (form) 1 -> 0 + soft fog tongues cover his lower half; no hard-edged clip
    if (tt < 63.0) { const kg = K.king(aimHead({ view: "side", head: "head-whisper", arm: null, mirror: true, k: 2.2, moon: [240, 620], form }, [kx, 1060])); kgv = kg.back;
      const bf = E01((tt - 62.25) / 0.4) * (1 - E01((tt - 62.80) / 0.2)); if (bf > 0.02) kgv += [[-260, 1330, 0], [20, 1420, 1], [260, 1300, 2], [-120, 1600, 3], [160, 1640, 4]].map(([ox, oy, j]) => tongue(kx + ox - 260, oy, 560, 300, 71 + j, 0.9 * bf, { dir: j % 2 ? 1 : -1, curl: 0.5 })).join(""); }
    K.face(rd.AL.head[0], rd.AL.head[1], 120); K.face(kx, 1060, 150);
    const fist = rd.AL.gripR ?? [560, 1330], fl = tt < 62.30 ? E.fistGlow(fist[0], fist[1], 14, 0.925 + 0.075 * Math.cos(TAU * (tt - 28.16))) : E.fistFlare(fist[0], fist[1], 0.5, tt - 62.30);
    return rg.svg + pool + saddle(rd) + rd.fsvg + kgv + rd.lsvg + lant + fl + K.fogOver(1700, 1920, 35, 0.6);   // the king passes between the father and Lukas: Lukas's face stays readable (spec geometry puts the whisper head on his head: OPEN)
  }, { capY: 420 });

  return S;
}

// shot starts (1x s) typed in the block headers; shots() above stops the board if an anchor expression lands > 0.05 s off
export const SPEC_STARTS = { "20": 36.28, "21": 37.40, "22": 38.55, "23": 40.90, "24": 43.17, "24b": 44.81, "25": 46.80, "26": 47.99, "27": 50.08, "28": 52.22, "29": 53.23, "30": 54.31, "31": 55.21, "32": 57.18, "33": 59.18, "34": 60.43, "35": 62.00 };

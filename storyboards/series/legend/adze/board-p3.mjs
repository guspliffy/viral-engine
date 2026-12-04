// Adze PART 3: story shots 25-34 (+ 30b 31b) in 12 framings, typed from SHOT-SPEC-P3.md (every number there). export shots(K) -> [{ id, at: () => s, draw: (u, x) => svg }].
// Layer order (per frame): r.back, [lampSmash on the floor], people, held props, creature, r.front, r.light, (board: grade, vignette, grain). All positions are the spec's screen px at the shot
// start (BEFORE the c.dx -180 of the floor shots); the room, people and creature share one transform (r.wrap) so the dx / push moves them together. Colours: LK.M only.
// Action times are the spec's STORY times; a = u * SPEC_LEN / shot length (the takes re-time the shot), except times tied to a word. Part-3 views are registered in K.V (D30 R30B S31 X31B D32).
export function shots(K) {
  const { AS, AP, AC, LK, L, HAVE, lerp, clamp, LN, WD, WE } = K;
  const E01 = (v) => L.ease(clamp(v)), S = [], add = (id, at, draw, o = {}) => S.push({ id, at, draw, ...o });
  const seg = (a, a0, a1) => E01((a - a0) / (a1 - a0)), tent = (t, t0, len) => (t >= t0 && t <= t0 + len ? Math.sin(Math.PI * (t - t0) / len) : 0);
  const P = (who, name, tt, o = {}) => AP.pose(who, name, tt, o), TAU = Math.PI * 2;
  Object.assign(K.V, {
    D30: { C: [160, 190, 100], yaw: 0, pitch: 2, F: 1000, cx: 540, cy: 1000 }, R30B: { C: [245, 255, 80], yaw: -38, pitch: 12, F: 1700, cx: 540, cy: 1000 },
    S31: { C: [180, 150, 95], yaw: 40, pitch: 18, F: 1000, cx: 540, cy: 1000 }, X31B: { C: [268, 200, 40], yaw: 75, pitch: 35, F: 1000, cx: 540, cy: 1000 },
    D32: { C: [150, 180, 140], yaw: 0, pitch: 6, F: 1100, cx: 540, cy: 1000 },
  });
  // camera in the lib's c form: push z0 -> z1 over d (about the screen px A, AFTER the shot's own shift d0 = [dx, dy]): p' = z (p + d0) + (1 - z) A
  const cam = (z0, z1, a, d, A, d0 = [0, 0], t0 = 0) => { const z = lerp(z0, z1, E01((a - t0) / (d - t0))); return { zoom: z, dx: z * d0[0] + (1 - z) * (A[0] - 540), dy: z * d0[1] + (1 - z) * (A[1] - 1000) }; };
  const blend = (a, b, k) => {   // pose tables: numbers / arrays lerp, anything else switches at .5; a key only one side has is kept
    if (typeof a === "number" && typeof b === "number") return lerp(a, b, k);
    if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return a.map((v, i) => blend(v, b[i], k));
    if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a)) { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = key in a && key in b ? blend(a[key], b[key], k) : (key in a ? a[key] : b[key]); return o; }
    return k < 0.5 ? a : b;
  };
  const J = (ch, pose, at) => K.quiet(() => AP.joints(ch, pose, at)).Jp;
  const fit = (ch, pose, at, head) => { const j = J(ch, pose, at).head; return { ...at, x: at.x + head[0] - j[0], y: at.y + head[1] - j[1] }; };
  const HEELS = { L: { hip: 82, knee: 172, foot: 180 }, R: { hip: 82, knee: 172, foot: 180 } };
  const lit = (l) => (l === "SMOKE" ? "DAWN" : l);
  const gl = (x, y, rs, col, al, seed, sq = 1, op = 1) => `<g style="mix-blend-mode:screen" opacity="${op}">${LK.lightBlobs(x, y, rs, col, al, seed, sq)}</g>`;
  // K.hold("basket") needs AS.prop kind "basket" (the sets lib calls it "ashBasket"): board.mjs change asked in the report; until then the same hang by hand (rim (-14,-11) at the grip, not logged for contactcheck)
  const basketHold = (ch, pose, at, hand, st = {}) => { const g = J(ch, pose, at)["grip" + hand], k = at.u; return `<g transform="rotate(${st.rot ?? 0} ${g[0].toFixed(1)} ${g[1].toFixed(1)})">` + AS.prop("ashBasket", g[0] + 14 * k, g[1] + 11 * k, k, { ash: st.ash ?? 0.6 }, K.tt) + "</g>"; };

  // the sit pair (people-sheets.mjs "sit_hold", proven): boy on his heels turned to screen-right, she lies across his thighs (reach pose: eyes shut, or awake with o.sExpr; o.reach = px of her reaching hand).
  // Draw order: his far arm, boy, sister, his near arm, her reaching arm. o: { tt, light, u, bx, by, head, bExpr, sExpr, reach, cool, lampSide, rootY, blink }
  const kids = (o) => {
    const { tt, light, u, bx, by } = o, pt = (x, h) => [bx + x * u, by - h * u];
    const si = AP.sister({ light, skinCool: o.cool ?? 0.7, mark: 1, t: tt }), bo = AP.boy({ light, lampSide: o.lampSide ?? 1, t: tt });
    const sp0 = P("sister", "reach", tt, { noBlink: true }), w = J(si, sp0, { x: 0, y: 0, u }).pelvis, want = pt(3, 29), sat = { x: want[0] - w[0], y: want[1] - w[1], u, owner: "sister" };
    const bp = P("boy", "sit_hold", tt, { L: pt(34, 48), R: pt(-16, 30), head: o.head ?? {}, rootY: o.rootY, ...(o.bExpr ? { expr: o.bExpr } : {}) }); if (o.blink != null) bp.blink = o.blink;
    const bat = { x: bx, y: by, u, owner: "boy" }, bj = J(bo, bp, bat), c0 = AP.faceAt(bo, bp, bat).cheek, cheek = [c0[0] + 2.5 * u, c0[1] + 3 * u];
    const sp = P("sister", "reach", tt, { noBlink: o.sBlink ?? true, ...(o.reach ? { L: o.reach } : {}), expr: o.sExpr ?? { shut: true, part: 0.8 } }), sj = J(si, sp, sat);
    const bd = (only) => AP.drawFigure(bo, bp, { ...bat, only }), sd = (only) => AP.drawFigure(si, sp, { ...sat, only });
    const svg = bd(["far"]) + bd(["core"]) + sd(o.reach ? ["far", "core"] : ["far", "core", "near"]) + bd(["near"]) + (o.reach ? sd(["near"]) : "");
    return { svg, boy: bj.head, sis: sj.head, bj, sj, cheek, si, bo, bp, sp, bat, sat };
  };

  // ================================================================ 25  he smashes the lamp (floor view, dx -180)
  add("25", () => LN("L22").at - 0.2, (u, x) => {
    const tt = x.tt, a = u * 1.5 / x.d, jolt = a >= 0.55 ? 8 * (1 - E01((a - 0.55) / 0.15)) : 0;
    const r = K.room("floor", tt, { light: "LAMP", threat: 0.55, lamp: "none" }, { zoom: 1, dx: -180, dy: jolt });
    const si = AP.sister({ light: "LAMP", skinCool: 0.7, mark: 1, t: tt }), sp = P("sister", "lying_back", tt, { noBlink: true });
    const sis = K.lie(si, sp, r, [305, 242, 8], [245, 282, 0]), sj = J(si, sp, sis.at);
    const bo = AP.boy({ light: "LAMP", lampSide: 1, t: tt }), kk = seg(a, 0.35, 0.55);
    const bat = { x: 418, y: 1312, u: 12.1, owner: "boy" }, sit = { seated: true, legs: HEELS, root: [0, 4, 0] };
    const wp = Object.assign(P("boy", "smash_wind", tt), sit), wind = J(bo, wp, bat).gripR;   // the lamp raised behind the R shoulder (pose), then the R grip travels to the lamp's hold point on the floor (407,1221): grip (-7,-8) x 8.4
    const bp = blend(wp, Object.assign(P("boy", "smash", tt), sit), kk), tgt = [407 - 7 * 8.4, 1221 - 8 * 8.4];
    bp.hands = { ...bp.hands, R: { px: [lerp(wind[0], tgt[0], kk), lerp(wind[1], tgt[1], kk)], pose: "hold", holds: "lamp" }, L: { px: sj.wristL, pose: "grip", elbow: -1 } };
    const bj = J(bo, bp, bat);
    const lamp = a < 0.55 ? K.hold("lamp", bo, bp, bat, "R", { flame: 0.8 }) : "";
    const run = 0.7 * seg(a, 0.55, 1.45), smash = a >= 0.55 ? AS.prop("lampSmash", 407, 1221, 8.4, { run, flame: 0.08, dir: 1, rise: 8, t: tt }, tt) : "";
    const ad = K.adze(r, [215, 285, 0], { pose: "dragAnkle", target: [405 + (828 - 967), 912 + (1148 - 1141)], mouth: 0.8, k: 1.29, ceilingY: 14, light: "LAMP", wave: tent(a, 0, 1.5) * 0.2 });
    K.face(r, bj.head, 60); K.face(r, sj.head, 50);
    return r.back + r.wrap(smash + sis.svg + AP.drawFigure(bo, bp, bat) + lamp + ad) + r.front + r.light;
}, { capY: 290 });

  // ================================================================ 26  I6: it drops to the oil and drinks
  add("26", () => LN("L23").at - 0.2, (u, x) => {
    const tt = x.tt, a = u * 3.0 / x.d, c = cam(1, 1.1, a, 3.0, [760, 1100], [-180, 0], 0.6);
    const r = K.room("floor", tt, { light: "FEED", lamp: "none", threat: 1 }, c);
    const si = AP.sister({ light: "FEED", skinCool: 0.7, mark: 1, t: tt }), sp = P("sister", "lying_back", tt, { noBlink: true });
    const sis = K.lie(si, sp, r, [305, 242, 8], [245, 282, 0]), slide = -30 * seg(a, 0.5, 1.4), gk = seg(a, 1.4, 2.0);
    const sj = J(si, sp, sis.at), bo = AP.boy({ light: "FEED", lampSide: 1, t: tt });
    const bat = { x: 418, y: 1312, u: 12.1, owner: "boy" };
    let sisSvg = `<g transform="translate(${slide.toFixed(1)},0)">${sis.svg}</g>`, bp = P("boy", "wrists", tt, { L: [sj.wristL[0] + slide, sj.wristL[1]], R: [sj.wristR[0] + slide, sj.wristR[1]] }); bp.root = [0, 4, 0];
    if (gk > 0) { var kd = kids({ tt, light: "FEED", u: 12.1, bx: 418, by: 1312, rootY: 4 }); sisSvg = ""; bp = null; }
    const smash = AS.prop("lampSmash", 407, 1221, 8.4, { run: lerp(0.7, 1, seg(a, 0, 0.8)) - 0.1 * seg(a, 0.8, 3), flame: 0.08, dir: 1, rise: 8, t: tt }, tt);
    const pu = seg(a, 0.3, 0.55), ap = [lerp(967, 940, pu), lerp(1141, 1158, pu)], gulp = Math.max(...[0.7, 1.2, 1.7, 2.2, 2.7].map((g) => tent(a, g, 0.5)));
    const ad = K.adze(r, ap, { pose: "dragAnkle", poseTo: "crouchDrink", poseU: pu, target: [405 + (828 - 967), 912 + 7], k: 1.29, ceilingY: -115, light: "FEED", mouth: 0.9, feed: seg(a, 0.55, 1.0), glow: 0.7 + 0.3 * gulp, wave: tent(a, 0.3, 0.6) });
    const ppl = kd ? kd.svg : sisSvg + AP.drawFigure(bo, bp, bat);
    K.face(r, kd ? kd.boy : [418, 560], 60);
    return r.back + r.wrap(smash + ppl + ad) + r.front + r.light;
}, { capY: 290 });

  // ================================================================ 27  the fire runs along the oil into its mouth
  add("27", () => LN("L24").at - 0.2, (u, x) => {
    const tt = x.tt, a = u * 2.0 / x.d, c = cam(1.1, 1.14, a, 2.0, [760, 1100], [-180, 0]);
    const r = K.room("floor", tt, { light: "FIRE", lamp: "none", ash: 0 }, c);
    const kd = kids({ tt, light: "FIRE", u: 12.1, bx: 418, by: 1312, rootY: 4 });
    const fl = Math.pow(clamp((a - 0.25) / 0.95), 2), smash = AS.prop("lampSmash", 407, 1221, 8.4, { run: 1, flame: fl, dir: 1, rise: 8, t: tt }, tt);
    const pu = seg(a, 1.2, 1.5), b = 0.35 * seg(a, 1.2, 2.0);
    const ad = K.adze(r, [940, 1158], { pose: "crouchDrink", poseTo: "burn", poseU: pu, ...(a >= 1.2 ? { burn: b } : {}), oil: false, k: 1.29, ceilingY: -115, light: "FIRE", mouth: 1, feed: 1 });
    K.face(r, kd.boy, 60);
    return r.back + r.wrap(smash + ad + kd.svg) + r.front + r.light;
}, { capY: 290 });

  // ================================================================ 28  I7: it bursts into a thousand sparks
  add("28", () => LN("L25").at - 0.2, (u, x) => {
    const tt = x.tt, a = u * 3.5 / x.d, tilt = 240 * seg(a, 0.9, 2.6), c = cam(1.14, 1.14, a, 3.5, [760, 1100], [-180, tilt]);
    const th = lerp(0.7, 0.6, seg(a, 0, 3.5)), r = K.room("floor", tt, { light: "FIRE", lamp: "none", threat: th, ash: 0.4 * seg(a, 1.5, 3.5) }, c);
    const fl = lerp(1, 0.3, seg(a, 0.3, 2.2)), smash = AS.prop("lampSmash", 407, 1221, 8.4, { run: 1, flame: fl, dir: 1, rise: 8, t: tt }, tt);
    const fl6 = 6 * tent(a, 0.9, 0.3), kd = kids({ tt, light: "FIRE", u: 12.1, bx: 418, by: 1312 + fl6, rootY: 4, head: { nod: -8 } });
    const b = lerp(0.35, 1, a / 3.5), fade = 1 - seg(a, 2.9, 3.5);
    const ad = `<g opacity="${fade.toFixed(2)}">` + K.adze(r, [940, 1158], { pose: "burn", burn: Math.min(1, b), oil: false, k: 1.29, ceilingY: -115, light: "FIRE", mouth: 1 }) + "</g>";
    K.face(r, kd.boy, 60);
    return r.back + r.wrap(smash + ad + kd.svg) + r.front + r.light;
}, { capY: 290 });

  // ================================================================ 29  silent: smoke, falling sparks, the green spark in the ash
  add("29", () => LN("L25").end + 1.3, (u, x) => {
    const tt = x.tt, a = u * 2.0 / x.d, c = cam(1.0, 1.04, a, 2.0, [520, 1250], [-180, 0]);
    const land = 1.0, sp = a >= land ? 0.9 * seg(a, land, land + 0.3) : 0;
    const r = K.room("floor", tt, { light: "SMOKE", lamp: "smashed", ash: 1, spark: sp, sparkHalo: 90 }, c);
    const kd = kids({ tt, light: "SMOKE", u: 13.6, bx: 478, by: 1350, rootY: 4, blink: tent(a, 1.4, 0.16), head: { nod: 26 } });
    const g = K.P(r, [285, 237, 0]), tgt = [g.x + 0.2 * 46 * g.s, g.y - 7 * g.s];
    let fx = "";
    for (let i = 0; i < 30; i++) {   // 30 seeded dots drifting down like snow, each fading
      const h = (n) => AP.hash(i * 7.31 + n), st = h(1) * 0.8, uu = (a - st) / 1.6; if (uu <= 0 || uu >= 1) continue;
      const cols = [LK.M.spark, LK.M.spark2, LK.M.spark3, LK.M.spark4];
      fx += `<ellipse cx="${(300 + h(2) * 640 + 18 * Math.sin(uu * 5 + i)).toFixed(1)}" cy="${(520 + h(3) * 360 + uu * (360 + 200 * h(4))).toFixed(1)}" rx="${(2 + 2.4 * h(5)).toFixed(1)}" ry="${(2.8 + 3 * h(5)).toFixed(1)}" fill="${cols[i % 4]}" opacity="${(0.8 * Math.sin(Math.PI * uu)).toFixed(2)}"/>`;
    }
    if (a < land) { const q = E01(a / land), px = lerp(760, tgt[0], q), py = lerp(700, tgt[1], q * q); fx += gl(px, py, [90], LK.M.flyYardHalo, [0.26], 5) + gl(px, py, [10], LK.M.flyYard, [1], 6); }
    else { const pl = 0.88 + 0.12 * Math.sin(TAU * (tt / 2.8)); fx += gl(tgt[0], tgt[1], [10], LK.M.flyYard, [pl * 0.9], 6); }
    K.face(r, kd.boy, 90);
    return r.back + r.wrap(kd.svg + fx) + r.front + r.light;
  });

  // ================================================================ 30  the mother bursts in with the torch (view D30)
  const MO30 = { x: 481, y: 1559, u: 6 };
  add("30", () => LN("L26").at - 0.2, (u, x) => {
    const tt = x.tt, a = u * 1.6 / x.d, d = E01(a / 0.3), st = seg(a, 0.3, 0.8), c = cam(1, 1.05, a, 1.6, [500, 1100]);
    const mo = AP.mother({ light: "TORCH", t: tt }), mp = P("mother", "burst", tt);
    const mat = { x: MO30.x, y: lerp(MO30.y - 24, MO30.y, st), u: lerp(5.8, MO30.u, st), owner: "mother" }, mj = J(mo, mp, mat), g = mj.gripR;
    const held = K.hold("torch", mo, mp, mat, "R", { flame: 1 }), rm = /rotate\(([-\d.]+)/.exec(held), rot = rm ? +rm[1] : 0;
    const r = K.room("D30", tt, { light: "TORCH", door: d, torch: { x: g[0], y: g[1], k: mat.u, rot: 8 + rot }, lamp: "smashed", ash: 1, spark: 0.9 }, c);
    const kd = kids({ tt, light: "TORCH", u: 6, bx: 602, by: 1585, lampSide: -1, head: { nod: lerp(21, -4, seg(a, 0.6, 0.9)) } });
    K.face(r, mj.head, 70); K.face(r, kd.boy, 60);
    return r.back + r.wrap(kd.svg + AP.drawFigure(mo, mp, mat)) + r.front + r.light;
  }, { capY: 1700 });

  // ================================================================ 30b  I8 (touching): her hand on his cheek, the mother wraps both (view R30B)
  add("30b", () => WD("L26", "his") - 0.2, (u, x) => {
    const tt = x.tt, a = u * 2.4 / x.d, c = cam(1, 1.06, a, 2.4, [600, 1100]);
    const r = K.room("R30B", tt, { light: "TORCH", torch: { x: -60, y: 1700, k: 18, rot: -90 }, lamp: "smashed", ash: 1 }, c);
    const cool = 0.7 * (1 - seg(a, 0.5, 2.0)), cry = seg(a, 1.2, 1.6), mo = AP.mother({ light: "TORCH", t: tt });
    const bE = { brow: lerp(0.7, 0.2, cry), part: lerp(0, 0.6, cry), ...(a >= 1.6 && a < 2.0 ? { shut: true } : {}) }, sE = { open: lerp(0, 0.5, seg(a, 0, 0.4)), brow: 0.4, part: 0.5 };
    const k0 = kids({ tt, light: "TORCH", u: 18, bx: 570, by: 2160, bExpr: bE, sExpr: sE, cool, head: { nod: 21 } }), bx = 570 + 570 - k0.boy[0], by = 2160 + 1046 - k0.boy[1];
    const k1 = kids({ tt, light: "TORCH", u: 18, bx, by, bExpr: bE, sExpr: sE, cool, head: { nod: 21 } }), s0 = [k1.sj.shoulderL[0] + 60, k1.sj.shoulderL[1] + 80];
    const hp = [lerp(s0[0], k1.cheek[0], seg(a, 0.5, 1.2)), lerp(s0[1], k1.cheek[1], seg(a, 0.5, 1.2))];
    const kd = kids({ tt, light: "TORCH", u: 18, bx, by, bExpr: bE, sExpr: sE, cool, head: { nod: 21 }, reach: hp, sBlink: true }), bj = kd.bj, sj = kd.sj, w = seg(a, 0.8, 1.8);
    const mp0 = P("mother", "wrap", tt), mat0 = fit(mo, mp0, { x: 330, y: 2000, u: 17, yaw: 40, owner: "mother" }, [301, 639]);
    const mp = P("mother", "wrap", tt, { L: [lerp(bj.shoulderR[0] + 90, bj.chest[0] + 20, w), lerp(bj.shoulderR[1] + 80, bj.chest[1], w)], R: [lerp(sj.shoulderR[0] - 60, sj.shoulderR[0], w), lerp(sj.shoulderR[1] + 90, sj.shoulderR[1], w)], nod: lerp(14, 24, seg(a, 1.2, 1.8)) });
    K.face(r, bj.head, 120); K.face(r, sj.head, 110);
    return r.back + r.wrap(AP.drawFigure(mo, mp, mat0) + kd.svg) + r.front + r.light;
  }, { capY: 1750 });

  // ================================================================ 31  dawn: she sweeps the ash into the basket (view S31)
  add("31", () => LN("L27").at - 0.3, (u, x) => {
    const tt = x.tt, a = u * 1.8 / x.d, c = cam(1, 1.04, a, 1.8, [535, 1300]);
    const r = K.room("S31", tt, { light: "DAWN", lamp: "smashed", ash: 1, spark: 0.8, sparkHalo: 60 }, c);
    const tri = (q) => (q < 0.6 ? seg(q, 0, 0.6) : q < 1.2 ? 1 - seg(q, 0.6, 1.2) : seg(q, 1.2, 1.8)), k = tri(a);
    const mo = AP.mother({ light: "DAWN", t: tt }), rim = [646 - 14 * 6.2, 1296 - 11 * 6.2], mp = P("mother", "sweep", tt, { k });
    mp.hands = { ...mp.hands, L: { px: rim, pose: "hold", holds: "basket", elbow: -1 } };
    const mat = { x: 489, y: 1425, u: 10.4, owner: "mother" }, mj = J(mo, mp, mat);
    const broom = K.hold("broom", mo, mp, mat, "R", {}), bsk = AS.prop("ashBasket", 646, 1296, 6.2, { ash: lerp(0.2, 0.5, seg(a, 0, 1.8)) }, tt);
    const kd = kids({ tt, light: "DAWN", u: 9.5, bx: 226, by: 1298, sBlink: false, sExpr: { open: 0.7, brow: 0.3 }, cool: 0.2 });
    K.face(r, mj.head, 60); K.face(r, kd.boy, 60);
    return r.back + r.wrap(kd.svg + bsk + AP.drawFigure(mo, mp, mat) + broom) + r.front + r.light;
  }, { capY: 1750 });

  // ================================================================ 31b  close: the green spark goes into the basket (view X31B)
  add("31b", () => WD("L27", "ashes") - 0.1, (u, x) => {
    const tt = x.tt, a = u * 1.2 / x.d, c = cam(1, 1.03, a, 1.2, [540, 1000]);
    const r = K.room("X31B", tt, { light: "DAWN", ash: 1, spark: 0 }, c), q = seg(a, 0, 0.6), M = LK.M;
    const sx = lerp(251, 642, q), sy = lerp(1050, 1044, q), inb = seg(a, 0.6, 1.2), halo = lerp(120, 70, inb), pl = a < 0.6 ? 1 : 0.88 + 0.12 * Math.sin(TAU * (tt / 1.4));
    const bsk = AS.prop("ashBasket", 642, 1044, 15, { ash: lerp(0.5, 0.8, seg(a, 0, 1.2)) }, tt);
    const bx = sx - 70, by = sy + 40, broom = `<g transform="rotate(-28 ${bx.toFixed(1)} ${by.toFixed(1)})">${AS.prop("broom", bx, by, 14, {}, tt)}</g>`;
    let fl = ""; for (let i = 0; i < 14; i++) { const h = (n) => AP.hash(i * 3.7 + n), uu = clamp((a - h(1) * 0.3) / 0.5), px = sx + (h(2) - 0.3) * 120 + 40 * uu * (h(3) + 0.3), py = sy + 20 - 40 * Math.sin(uu * Math.PI) * h(4); if (a < 0.6 && uu > 0) fl += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(2 + 3 * h(5)).toFixed(1)}" fill="${M.ashT}" opacity="${(1 - uu).toFixed(2)}"/>`; }
    const spark = gl(sx, sy, [halo], M.flyYardHalo, [0.26], 7) + gl(sx, sy, [18], M.flyYard, [0.9 * pl], 8);
    return r.back + r.wrap(bsk + (a < 0.7 ? broom : "") + fl + spark) + r.front + r.light;
  });

  // ================================================================ 32  she opens the door, the basket on her hip (view D32)
  add("32", () => LN("L28").at - 0.2, (u, x) => {
    const tt = x.tt, a = u * 2.0 / x.d, d = 0.55 * seg(a, 0, 1.2), c = cam(1, 1.06, a, 2.0, [540, 1000]);
    const r = K.room("D32", tt, { light: "DAWN", threat: lerp(0.3, 0.45, seg(a, 0, 1.2)), door: d, lamp: "smashed", ash: 0 }, c);
    const mo = AP.mother({ light: "DAWN", t: tt }), edge = [lerp(380, 640, d / 0.55), 1180], mp = P("mother", "door", tt, { L: edge });
    const tip = a >= 1.5 ? 5 * seg(a, 1.5, 1.8) : 0, mat = { x: 508, y: 1776, u: 7, owner: "mother" }, mj = J(mo, mp, mat);
    const bsk = basketHold(mo, mp, mat, "R", { rot: tip });
    const th = K.P(r, [340, 180, 0]), glow = gl(th.x, th.y - 60, [300, 180], LK.M.glow, [0.12, 0.1], 9, 1.2, 0.22 / 0.12 * (d / 0.55));
    K.face(r, mj.head, 70);
    return r.back + r.wrap(AP.drawFigure(mo, mp, mat) + bsk) + r.front + r.wrap(glow) + r.light;
  }, { capY: 1750 });

  // ================================================================ 33  I9: the yard full of fireflies, every face on the door
  const MBOX = [70, 403, 470, 1863];
  add("33", () => WE("L28", "door") + 0.3, (u, x) => {
    const tt = x.tt, a = u * 4.0 / x.d, c = cam(1, 1.1, a, 4.0, [580, 1100]);
    const r = AS.yard(c, tt, { view: "fromDoor", light: "DAWN" });
    const sw = AC.swarm({}, { box: [0, 140, 1080, 1760], n: { far: 190, mid: 56, near: 8 }, focus: [560, 1200], wallY: 906, canopyY: 560, avoid: [MBOX], boost: a >= 3.7 ? 0.09 : 0 }, tt);
    const mo = AP.mother({ light: "DAWN", t: tt }), sh = a < 2 ? 4 * seg(a, 0, 2) : lerp(4, 2, seg(a, 2, 4)), mp = P("mother", "door", tt, { noBlink: true });
    const m = r.at.mother, mat = { x: m.x, y: m.y + 0, u: m.k, owner: "mother" }, mj = J(mo, mp, mat), lag = 0.15;
    const bsk = basketHold(mo, mp, mat, "R", { rot: 5 }), fleck = a >= 0.8 ? `<circle cx="${(mj.gripR[0] + 4).toFixed(1)}" cy="${(mj.gripR[1] + 30 + 140 * (a - 0.8)).toFixed(1)}" r="3" fill="${LK.M.ash}" opacity="${(1 - clamp((a - 0.8) / 1.4)).toFixed(2)}"/>` : "";
    K.face(null, mj.head, 90);
    return K.wrapC(c, r.back + sw + r.mid + `<g transform="translate(${sh.toFixed(1)},0)">${AP.drawFigure(mo, mp, mat)}<g transform="translate(${(0.15 * 0).toFixed(1)},0)">${bsk}</g></g>` + fleck + r.front + r.light);
  }, { nocap: false, capY: 330 });

  // ================================================================ 34  close on her face lit green; every glow pulses red once; cut
  add("34", () => LN("L29").at - 0.3, (u, x) => {
    const tt = x.tt, a = u * 4.0 / x.d, c = cam(1, 1.04, a, 4.0, [540, 960]), tred = LN("L29").end + 0.8, red = tt >= tred && tt < tred + 0.5, blackout = tt >= tred + 0.5;
    if (blackout) return `<rect width="1080" height="1920" fill="#000"/>`;
    const r = AS.doorOutside(c, tt, { view: "medium", keyGlow: 0, threat: 0.3, open: 1 }), light = red ? "FEED" : "YARD";
    const mo = AP.mother({ light, t: tt }), mp = P("mother", "freeze", tt, { noBlink: true });
    const mat = fit(mo, mp, { x: 540, y: 1900, u: 40, yaw: 150, owner: "mother" }, [540, 960]), mj = J(mo, mp, mat);
    const mpp = AP.drawFigure(mo, mp, mat), M = LK.M;
    const fl = [[90, 520], [1000, 760], [140, 1500], [960, 1640]].map(([fx, fy]) => K.fly(null, [fx, fy], { size: 110, face: "watch", feed: red ? 1 : 0, look: mj.head, wing: 0 })).join("");
    const rim = red ? gl(mj.head[0], mj.head[1], [420, 240], M.feed, [0.18, 0.22], 12, 1.2) : gl(mj.head[0], mj.head[1], [420, 240], M.glow, [0.1, 0.14], 12, 1.2);
    const bsk = AS.prop("ashBasket", 540, 1930, 30, { ash: 0.8 }, tt);
    K.face(null, mj.head, 280);
    return r.back + K.wrapC(c, mpp + bsk) + r.front + K.wrapC(c, fl + rim) + r.light;
  }, { capY: 300 });
  return S;
}

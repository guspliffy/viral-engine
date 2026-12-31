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
    const sp = P("sister", "reach", tt, { noBlink: o.sBlink ?? true, ...(o.reach ? { L: o.reach } : {}), expr: o.sExpr ?? { shut: true, part: 0.8 } }), sj = J(si, sp, sat);
    const mkB = (R, head, rootY) => P("boy", "sit_hold", tt, { L: o.bL ? o.bL(sj) : pt(34, 48), R, head, rootY, ...(o.bExpr ? { expr: o.bExpr } : {}) }), R0 = o.bR ? o.bR(sj) : pt(-16, 30), bat = { x: bx, y: by, u, owner: "boy" };
    let bp = o.bPose ? o.bPose(sj, bo) : mkB(R0, o.head ?? {}, o.rootY);   // o.bPose(sj, bo): the boy's own pose table (25-26: the smash)
    if (o.rk) { const h0 = J(bo, bp, bat).head, rk = o.rk; bp = mkB([lerp(R0[0], h0[0] + 5 * u, rk), lerp(R0[1], h0[1] + 3 * u, rk)], { ...(o.head ?? {}), yaw: lerp(0, -55, rk), nod: lerp(o.head?.nod ?? 21, 40, rk) }, (o.rootY ?? 20) - 5 * rk); }   // recoil (item 5): face turned away, curled over her, the near arm up at his face
    if (o.blink != null) bp.blink = o.blink;
    const bj = J(bo, bp, bat), c0 = AP.faceAt(bo, bp, bat).cheek, cheek = [c0[0] + 2.5 * u, c0[1] + 3 * u];
    const bd = (only) => AP.drawFigure(bo, bp, { ...bat, only }), sd = (only) => AP.drawFigure(si, sp, { ...sat, only });
    const svg = bd(["far"]) + bd(["core"]) + sd(o.reach ? ["far", "core"] : ["far", "core", "near"]) + bd(["near"]) + (o.reach ? sd(["near"]) : "");
    return { svg, boy: bj.head, sis: sj.head, bj, sj, cheek, si, bo, bp, sp, bat, sat };
  };

  // ---- floor shots 25-29 (FIX-P3-1 item 1): the children small on the frame-left third (boy 8.4 u, ~35 % of the frame height), the Adze + the oil centre/right, nothing in front of its head, mouth or chest.
  // All pre-wrap px (the room wrap adds c.dx -180): boy seat (FB.x, FB.y); the lamp breaks 12 u ahead of his knees at (FB.ox, FB.oy); the oil runs right and toward the camera to the Adze's mouth (RUN of the full 74 u run).
  const FB = { x: 270, y: 1290, u: 7.6, ox: 440, oy: 1232, kl: 7.5 }, RUN = 0.6, DXF = -180;
  const mouthEnd = [FB.ox + 74 * FB.kl * RUN, FB.oy + 8 * FB.kl * RUN];   // where the oil ends = the crouched Adze's mouth
  const fitMouth = (st, tgt, tt) => { let c = { x: 0, y: tgt[1] }; for (let i = 0; i < 3; i++) { const m = AC.measure(c, st, tt).mouth; c = { x: c.x + tgt[0] - m[0], y: c.y + tgt[1] - m[1] }; } return [c.x, c.y]; };
  const CROUCH = (tt) => { const st = { pose: "crouchDrink", k: 0.8, ceilingY: -115, light: "FEED", mouth: 1 }; return { st, ap: fitMouth(st, mouthEnd, tt) }; };
  // the lying sister (shot 25/26), shifted so her wrist sits at the boy's L hand; A = her soles (the Adze's near hand takes the ankle there)
  const lying = (r, tt, light, dx = 0) => {
    const si = AP.sister({ light, skinCool: 0.7, mark: 1, t: tt }), sp = P("sister", "lying_back", tt, { noBlink: true }), l0 = K.lie(si, sp, r, [305, 242, 8], [245, 282, 0]), j0 = J(si, sp, l0.at);
    const tx = FB.x + 5 * FB.u - j0.wristL[0] + dx, at = { ...l0.at, x: l0.at.x + tx }, soles = K.P(r, [245, 282, 0]);
    return { si, sp, at, svg: AP.drawFigure(si, sp, at), sj: J(si, sp, at), A: [soles.x + tx, soles.y + 7], tx };
  };
  const dragSt = (A) => { const k = 1.05, ap = [967, 1141];   // the Adze stays at the right (967,1141); the roots reach the cradled ankle
    return { ap, st: { pose: "dragAnkle", target: [405 + (A[0] - ap[0]) / k, 912 + (A[1] - ap[1]) / k], k, ceilingY: 14, light: "LAMP" } }; };

  // ================================================================ 25  he smashes the lamp (floor view, dx -180). SOL-P3 items 1-3: the sister is cradled in his lap (the kids() pose) from the first frame; only his R arm acts.
  const BAT = { x: FB.x, y: FB.y, u: FB.u, owner: "boy" }, SIT = { seated: true, legs: HEELS, root: [0, 4, 0] }, LAMPT = [FB.ox - 7 * FB.kl, FB.oy - 8 * FB.kl], BL = [FB.x + 34 * FB.u, FB.y - 48 * FB.u], BR = [FB.x - 16 * FB.u, FB.y - 30 * FB.u];
  const smashPose = (tt, a, bo) => {   // smash_wind -> smash (k), the R grip travels to the lamp's hold point; after impact the hand is empty (grip)
    const kk = seg(a, 0.35, 0.55), wp = Object.assign(P("boy", "smash_wind", tt), SIT), wind = J(bo, wp, BAT).gripR, bp = blend(wp, Object.assign(P("boy", "smash", tt), SIT), kk);
    bp.hands = { ...bp.hands, R: { px: [lerp(wind[0], LAMPT[0], kk), lerp(wind[1], LAMPT[1], kk)], ...(a < 0.55 ? { pose: "hold", holds: "lamp" } : { pose: "grip" }) }, L: { px: BL, pose: "grip", elbow: -1 } }; return bp;
  };
  const ankleOf = (kd) => { const p = [kd.sj.ankleL, kd.sj.ankleR].filter(Boolean).sort((p, q) => q[0] - p[0])[0]; return [p[0], p[1] + 7]; };
  add("25", () => LN("L22").at - 0.2, (u, x) => {
    const tt = x.tt, a = u * 1.5 / x.d, jolt = a >= 0.55 ? 8 * (1 - E01((a - 0.55) / 0.15)) : 0;
    const r = K.room("floor", tt, { light: "LAMP", threat: 0.55, lamp: "none" }, { zoom: 1, dx: DXF, dy: jolt });
    const kd = kids({ tt, light: "LAMP", u: FB.u, bx: FB.x, by: FB.y, rootY: 4, bPose: (sj, bo) => smashPose(tt, a, bo) });
    const hold = () => K.hold("lamp", kd.bo, kd.bp, kd.bat, "R", { flame: 0.8, k: FB.kl }), lamp = a < 0.55 ? (a < 0.35 ? hold() : K.quiet(hold)) : "";
    const run = 0.7 * RUN * seg(a, 0.55, 1.45), splash = a >= 0.55 && a < 0.8 ? gl(FB.ox, FB.oy - 30, [150], LK.M.firePool, [0.4 * (1 - seg(a, 0.55, 0.8))], 4) : "";
    const smash = a >= 0.55 ? AS.prop("lampSmash", FB.ox, FB.oy, FB.kl, { run, flame: 0.08, dir: 1, rise: 8, t: tt }, tt) : "";
    const d = dragSt(ankleOf(kd)), ad = K.adze(r, [d.ap[0], d.ap[1]], { ...d.st, mouth: 0.8, wave: tent(a, 0, 1.5) * 0.2 });
    K.face(r, kd.boy, 60); K.face(r, kd.sis, 50);
    return r.back + r.wrap(kd.svg + smash + lamp + ad + splash) + r.front + r.light;
}, { capY: 290 });

  // ================================================================ 26  I6: it drops to the oil and drinks (items 2-3: the same cradle; his R arm eases back from the smash over 0.6 s; the crouch 0.5 s eased with the hands planted)
  add("26", () => LN("L23").at - 0.2, (u, x) => {
    const tt = x.tt, a = u * 3.0 / x.d, c = cam(1, 1.04, a, 3.0, [560, 1250], [DXF, 0], 0.6);
    const r = K.room("floor", tt, { light: "FEED", lamp: "none", threat: 1 }, c);
    const bPose = (sj, bo) => { const sm = smashPose(tt, 1.5, bo), sh = P("boy", "sit_hold", tt, { L: BL, R: BR, rootY: 4 }); return blend(sm, sh, E01(a / 0.6)); };
    const kd = kids({ tt, light: "FEED", u: FB.u, bx: FB.x, by: FB.y, rootY: 4, bPose });
    const run = (lerp(0.7, 1, seg(a, 0, 0.8)) - 0.1 * seg(a, 0.8, 3)) * RUN, smash = AS.prop("lampSmash", FB.ox, FB.oy, FB.kl, { run, flame: 0.08, dir: 1, rise: 8, t: tt }, tt);
    const A = ankleOf(kd), pu = seg(a, 0.3, 0.8), d = dragSt(A), cr = CROUCH(tt), ap = [lerp(d.ap[0], cr.ap[0], pu), lerp(d.ap[1], cr.ap[1], pu)], gulp = Math.max(...[0.7, 1.2, 1.7, 2.2, 2.7].map((g) => tent(a, g, 0.5)));
    const bob = Math.max(tent(a, 0.9, 0.8), tent(a, 1.9, 0.8)), k = lerp(d.st.k, cr.st.k, pu), tgt = [405 + (A[0] - ap[0]) / k, 912 + (A[1] - ap[1]) / k];   // the roots stay on her ankle (planted) while the body drops
    const ad = K.adze(r, ap, { pose: "dragAnkle", poseTo: "crouchDrink", poseU: pu, ...(a > 0.8 ? { pose: "crouchDrink", poseTo: "burn", poseU: 0.3 * bob } : {}), target: tgt, k, ceilingY: -115, light: "FEED", mouth: 0.9, feed: seg(a, 0.55, 1.0), glow: 0.7 + 0.3 * gulp, wave: tent(a, 0.3, 0.6) });
    K.face(r, kd.boy, 60);
    return r.back + r.wrap(smash + kd.svg + ad) + r.front + r.light;
}, { capY: 290 });

  // the FIRE floor pool drawn by the board (room pool:false): radius + alpha eased with g (item 4); same ellipse as the lib's (centre (718,1187), R 181, squash .5)
  const firePool = (g) => gl(718, 1187, [181 * lerp(0.55, 1, g), 112 * lerp(0.55, 1, g), 58 * lerp(0.55, 1, g)], LK.M.firePool, [0.2 * g, 0.33 * g, 0.43 * g], 31, 0.5);
  // falling ash fragments (item 7): born at the chest at the burst, rise to 28's end, then fall 40 px/s with drift and fade out by 78.2 (screen px, same function in 28 and 29)
  const FR = (tt) => {
    const tb = LN("L25").at - 0.2 + 0.9 * (LN("L25").end + 1.5 - LN("L25").at) / 3.5, tp = 76.2, cr = CROUCH(tb), mc = AC.measure({ x: cr.ap[0], y: cr.ap[1] }, { ...cr.st, pose: "burn", burn: 0.6, oil: false, light: "FIRE", mouth: 1 }, tb).chest;
    const z = 1.07, cs = [z * mc[0] + DXF + (1 - z) * 540, z * mc[1] + (1 - z) * 1000]; let o = "";
    for (let i = 0; i < 16; i++) {
      const h = (m) => AP.hash(i * 5.17 + m), t0 = tb + 0.1 + 0.8 * h(1), up = 60 + 140 * h(3), sx = cs[0] + (h(2) - 0.4) * 560, sy = cs[1] - 120 - 300 * h(4); if (tt < t0) continue;
      const rise = up * E01((Math.min(tt, tp) - t0) / (tp - t0)), fall = 40 * Math.max(0, tt - tp), x = sx + 50 * (h(5) - 0.5) * E01((tt - t0) / 2) + 22 * Math.sin((tt - tp) * 1.3 + i) * (tt > tp ? 1 : 0), y = sy - rise + fall;
      const al = 0.8 * E01((tt - t0) / 0.3) * (1 - E01((tt - tp) / 2.0)); if (al <= 0.01) continue;
      o += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(13 + 17 * h(6)).toFixed(1)}" ry="${(5 + 6 * h(6)).toFixed(1)}" transform="rotate(${(h(7) * 160 - 80 + 25 * Math.sin(tt * 0.8 + i)).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${LK.M.smoke}" opacity="${al.toFixed(2)}"/>`;
    }
    return o;
  };

  // ================================================================ 27  the fire runs along the oil into its mouth
  add("27", () => LN("L24").at - 0.2, (u, x) => {
    const tt = x.tt, a = u * 2.0 / x.d, c = cam(1.04, 1.07, a, 2.0, [560, 1250], [DXF, 0]);
    const r = K.room("floor", tt, { light: "FIRE", lamp: "none", ash: 0, pool: false }, c);
    const kd = kids({ tt, light: "FIRE", u: FB.u, bx: FB.x, by: FB.y, rootY: 4 });
    const fl = Math.pow(clamp((a - 0.25) / 0.95), 2), smash = AS.prop("lampSmash", FB.ox, FB.oy, FB.kl, { run: RUN * 0.9, flame: fl, dir: 1, rise: 8, t: tt }, tt);
    const pu = seg(a, 1.2, 1.5), b = 0.35 * seg(a, 1.0, 2.0), cr = CROUCH(tt);
    const ad = K.adze(r, cr.ap, { ...cr.st, pose: "crouchDrink", poseTo: "burn", poseU: pu, ...(a >= 1.0 ? { burn: b } : {}), oil: false, light: "FIRE", mouth: 1, feed: 1, glow: 1 });
    K.face(r, kd.boy, 60);
    return r.back + r.wrap(firePool(E01((a - 0.25) / 0.95)) + smash + ad + kd.svg) + r.front + r.light;
}, { capY: 290 });

  // ================================================================ 28  I7: it bursts into a thousand sparks
  add("28", () => LN("L25").at - 0.2, (u, x) => {
    const tt = x.tt, a = u * 3.5 / x.d, tilt = 240 * seg(a, 0.9, 2.6), c = cam(1.07, 1.07, a, 3.5, [560, 1250], [DXF, tilt]);
    const th = lerp(0.7, 0.6, seg(a, 0, 3.5)), r = K.room("floor", tt, { light: "FIRE", lamp: "none", threat: th, ash: 0.4 * seg(a, 1.5, 3.5), pool: false }, c);
    const fl = lerp(1, 0.3, seg(a, 0.3, 2.2)), smash = AS.prop("lampSmash", FB.ox, FB.oy, FB.kl, { run: RUN * 0.9, flame: fl, dir: 1, rise: 8, t: tt }, tt);
    const rk = seg(a, 0.9, 1.225) * (1 - seg(a, 1.9, 2.6)), kd = kids({ tt, light: "FIRE", u: FB.u, bx: FB.x, by: FB.y, rootY: 4, head: { nod: -8 }, rk });
    const b = a < 0.9 ? lerp(0.35, 0.6, a / 0.9) : lerp(0.6, 1, seg(a, 0.9, 2.6)), fade = 1 - seg(a, 2.9, 3.5), cr = CROUCH(tt);
    const adSt = { ...cr.st, pose: "burn", burn: Math.min(1, b), oil: false, light: "FIRE", mouth: 1 }, mc = AC.measure({ x: cr.ap[0], y: cr.ap[1] }, adSt, tt).chest;
    const ad = `<g opacity="${fade.toFixed(2)}">` + K.adze(r, cr.ap, adSt) + "</g>";
    // sparks (item 6): three emitters at the chest only, a swirl straight UP under the thatch (own path), fuller; every spark inside the children's head rects is dropped
    const t0 = x.at + 0.9 * x.d / 3.5, rects = [[kd.boy[0] - 150, kd.boy[1] - 170, kd.boy[0] + 150, kd.boy[1] + 170], [kd.sis[0] - 150, kd.sis[1] - 150, kd.sis[0] + 150, kd.sis[1] + 150]];
    const path = (m) => [[0, 0], [-40 * m, -140], [70 * m, -300], [-60 * m, -470], [50 * m, -640], [-40 * m, -800], [20 * m, -920]], cut = (svg, cx, cy, k) => svg.replace(/<ellipse cx="([-\d.]+)" cy="([-\d.]+)"[^>]*\/>/g, (m, X, Y) => { const px = cx + k * X, py = cy + k * Y; return rects.some((q) => px > q[0] && px < q[2] && py > q[1] && py < q[3]) ? "" : m; });
    const sp = a >= 0.85 ? [[1, 1400, 0, 1.0, 0.9], [-1, 1200, 0.12, 0.9, 1.1], [1, 1000, 0.25, 1.1, 1.3]].map(([m, n, dt, k, span]) => cut(AC.sparks({ x: mc[0], y: mc[1] }, { t0: t0 + dt, count: n, k, path: path(m), span }, tt), mc[0], mc[1], k)).join("") : "";
    const flash = gl(mc[0], mc[1], [420], LK.M.spark2, [0.5 * tent(a, 0.85, 0.5)], 14) + gl(mc[0], mc[1], [200], LK.M.spark4, [0.9 * tent(a, 0.9, 0.3)], 15);
    K.face(r, kd.boy, 60);
    return r.back + r.wrap(firePool(lerp(1, 0.3, seg(a, 0.3, 2.2))) + smash + ad + kd.svg + sp + flash) + r.front + FR(tt) + r.light;
}, { capY: 290 });

  // ================================================================ 29  silent: smoke, falling sparks, the green spark in the ash
  add("29", () => LN("L25").end + 1.3, (u, x) => {
    const tt = x.tt, a = u * 2.0 / x.d, c = cam(1.0, 1.04, a, 2.0, [520, 1250], [DXF, 0]);
    const land = 1.0, sp = a >= land ? 0.9 * seg(a, land, land + 0.3) : 0;
    const r = K.room("floor", tt, { light: "SMOKE", lamp: "smashed", ash: 1, spark: sp, sparkHalo: 90 }, c);   // r.front (the lib's static smoke crescents + dots) is not drawn: FR() carries 28's fragments down
    const kd = kids({ tt, light: "SMOKE", u: FB.u, bx: FB.x, by: FB.y, rootY: 4, blink: tent(a, 1.4, 0.16), head: { nod: 26 } });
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
    return r.back + r.wrap(kd.svg + fx) + FR(tt) + r.light;
  });

  // ================================================================ 30  the mother bursts in with the torch (view D30)
  const MO30 = { x: 481, y: 1559, u: 6 };
  add("30", () => LN("L26").at - 0.2, (u, x) => {
    const tt = x.tt, a = u * 1.6 / x.d, d = E01(a / 0.3), st = 0.5 * seg(a, 0.3, 0.55) + 0.5 * seg(a, 0.6, 0.85), c = cam(1, 1.05, a, 1.6, [500, 1100]);
    const mo = AP.mother({ light: "TORCH", t: tt }), mp = P("mother", "burst", tt);
    const mat = { x: MO30.x, y: lerp(MO30.y - 60, MO30.y, st), u: lerp(5.4, MO30.u, st), owner: "mother" }, mj = J(mo, mp, mat), g = mj.gripR;
    const held = K.hold("torch", mo, mp, mat, "R", { flame: 1 }), rm = /rotate\(([-\d.]+)/.exec(held), rot = rm ? +rm[1] : 0;
    const r = K.room("D30", tt, { light: "TORCH", door: d, torch: { x: g[0], y: g[1], k: mat.u, rot: 8 + rot }, lamp: "smashed", ash: 1, spark: 0.9 }, c);
    const kd = kids({ tt, light: "TORCH", u: 6, bx: 602, by: 1585, lampSide: -1, head: { nod: lerp(21, -4, seg(a, 0.6, 0.9)) } });
    K.face(r, mj.head, 70); K.face(r, kd.boy, 60);
    return r.back + r.wrap(kd.svg + AP.drawFigure(mo, mp, mat)) + r.front + r.light;
  }, { capY: 1700 });

  // ================================================================ 30b  I8 (touching): her hand on his cheek, the mother wraps both (view R30B)
  // SOL-P3 item 10 / 9 / 11: u 15 so all three faces fit: her face in the upper-middle third (eyes open on "opened her eyes"), the mother's face partly in frame at the left edge,
  // the torch lying on the floor behind the mother (drawn by the board, not by the room: the room draws it over the people), its warm pool on all three faces.
  add("30b", () => WD("L26", "his") - 0.2, (u, x) => {
    const tt = x.tt, a = u * 2.4 / x.d, c = cam(1, 1.05, a, 2.4, [700, 900]), wo = WD("L26", "opened"), we = WD("L26", "eyes");
    const r = K.room("R30B", tt, { light: "TORCH", lamp: "smashed", ash: 1 }, c);
    const cool = 0.7 * (1 - seg(a, 0.5, 2.0)), cry = seg(a, 1.2, 1.6), mo = AP.mother({ light: "TORCH", t: tt });
    const bE = { brow: lerp(0.7, 0.2, cry), part: lerp(0, 0.6, cry), ...(a >= 1.6 && a < 2.0 ? { shut: true } : {}) };
    const sE = { open: 0.85 * E01((tt - wo) / 0.45), brow: 0.4, part: 0.5 };   // lids open from the word "opened" (80.02) to 80.5, before "eyes"
    const U = 13.5, hold = { bL: (sj) => sj.shoulderL, bR: (sj) => sj.kneeL };   // his L arm behind her shoulders, his R on her knees (FIX-P3-1 item 2)
    const SH = [735, 880], k0 = kids({ tt, light: "TORCH", u: U, bx: 500, by: 1800, bExpr: bE, sExpr: sE, cool, head: { nod: 21 }, ...hold }), bx = 500 + SH[0] - k0.sis[0], by = 1800 + SH[1] - k0.sis[1];
    const k1 = kids({ tt, light: "TORCH", u: U, bx, by, bExpr: bE, sExpr: sE, cool, head: { nod: 21 }, ...hold });
    // reach (item 11): her hand rests low on her own body (a bent arm), then rises eased over 0.55 s from 80.1 to the cheek; the elbow stays bent, no straight wedge
    const s0 = [k1.sj.shoulderL[0] + 20, k1.sj.shoulderL[1] + 150], q = seg(tt, 80.1, 80.7);
    const hp = [lerp(s0[0], k1.cheek[0], q), lerp(s0[1], k1.cheek[1], q)];
    const kd = kids({ tt, light: "TORCH", u: U, bx, by, bExpr: bE, sExpr: sE, cool, head: { nod: 21 }, reach: hp, eL: 1, sBlink: true, ...hold }), bj = kd.bj, sj = kd.sj, w = seg(a, 0.8, 1.8);
    const ma0 = { x: 0, y: 0, u: U, owner: "mother" }, w0 = J(mo, P("mother", "wrap", tt, {}), ma0).pelvis, ma = { ...ma0, x: bx - 22 * U - w0[0], y: by };
    const waist = [bx + 14 * U, by - 40 * U], sh = [bj.chest[0] - 4 * U, bj.chest[1] + 9 * U];   // round his back, low: never across his face
    const mp = P("mother", "wrap", tt, { L: [lerp(waist[0] - 90, waist[0], w), lerp(waist[1] + 60, waist[1], w)], eL: -1, R: [lerp(sh[0] - 90, sh[0], w), lerp(sh[1] + 60, sh[1], w)], eR: 1, nod: lerp(14, 24, seg(a, 1.2, 1.8)) });
    const mf = (only) => AP.drawFigure(mo, mp, { ...ma, only });
    const tk = 6, tx = -40, ty = by - 40, torch = AS.prop("torch", tx, ty, tk, { rot: 90, flame: 0.6, t: tt }, tt), fx = tx + 70 * tk + 40, fy = ty - 20;   // flame at the right end of the lying torch
    const pool = gl(fx, fy - 60, [700, 420], LK.M.firePool, [0.28, 0.2], 21, 1.1) + gl(fx, fy - 40, [150], LK.M.spark4, [0.35], 22);
    K.face(r, bj.head, 200); K.face(r, sj.head, 160);
    return r.back + r.wrap(torch + mf(["far", "core"]) + kd.svg + mf(["near"])) + r.front + r.wrap(pool) + r.light;
  }, { capY: 1750 });

  // ================================================================ 31  dawn: she sweeps the ash into the basket (view S31)
  add("31", () => LN("L27").at - 0.3, (u, x) => {
    const tt = x.tt, a = u * 1.8 / x.d, c = cam(1, 1.04, a, 1.8, [535, 1300]);
    const r = K.room("S31", tt, { light: "DAWN", lamp: "smashed", ash: lerp(1, 0.65, seg(a, 0, 1.8)), spark: 0.8, sparkHalo: 60 }, c);
    const tri = (q) => (q < 0.6 ? seg(q, 0, 0.6) : q < 1.2 ? 1 - seg(q, 0.6, 1.2) : seg(q, 1.2, 1.8)), k = tri(a);
    const mo = AP.mother({ light: "DAWN", t: tt }), rim = [646 - 14 * 6.2, 1296 - 11 * 6.2], mp = P("mother", "sweep", tt, { k });
    mp.hands = { ...mp.hands, L: { px: rim, pose: "hold", holds: "basket", elbow: -1 } };
    const mat = { x: 489, y: 1425, u: 10.4, owner: "mother" }, mj = J(mo, mp, mat);
    const broom = K.hold("broom", mo, mp, mat, "R", {}), bsk = AS.prop("ashBasket", 646, 1296, 6.2, { ash: lerp(0, 0.4, seg(a, 0, 1.8)) }, tt);
    let puff = ""; for (const ts of [0.6, 1.2, 1.8]) { const q = (a - ts) / 0.4; if (q > 0 && q < 1) for (let i = 0; i < 6; i++) puff += `<circle cx="${(535 + (AP.hash(i + ts * 9) - 0.5) * 120 + 20 * q).toFixed(1)}" cy="${(1300 - 40 * q * (0.5 + AP.hash(i * 3 + ts))).toFixed(1)}" r="${(3 + 3 * AP.hash(i * 5)).toFixed(1)}" fill="${LK.M.ashT}" opacity="${(0.7 * (1 - q)).toFixed(2)}"/>`; }
    const kd = kids({ tt, light: "DAWN", u: 9.5, bx: 226, by: 1298, sBlink: false, sExpr: { open: 0.7, brow: 0.3 }, cool: 0.2 });
    K.face(r, mj.head, 60); K.face(r, kd.boy, 60);
    return r.back + r.wrap(kd.svg + bsk + AP.drawFigure(mo, mp, mat) + broom + puff) + r.front + r.light;
  }, { capY: 1750 });

  // ================================================================ 31b  close: the green spark goes into the basket (view X31B)
  add("31b", () => WD("L27", "ashes") - 0.1, (u, x) => {
    const tt = x.tt, a = u * 1.2 / x.d, c = cam(1, 1.03, a, 1.2, [540, 1000]);
    const r = K.room("X31B", tt, { light: "DAWN", ash: lerp(0.65, 0.3, seg(a, 0, 1.2)), spark: 0 }, c), q = seg(a, 0, 0.6), M = LK.M;
    const sx = lerp(251, 642, q), sy = lerp(1050, 1044, q), inb = seg(a, 0.6, 1.2), halo = lerp(120, 70, inb), pl = a < 0.6 ? 1 : 0.88 + 0.12 * Math.sin(TAU * (tt / 1.4));
    const bsk = AS.prop("ashBasket", 642, 1044, 15, { ash: lerp(0.4, 0.7, seg(a, 0, 1.2)) }, tt);
    const bx = sx - 70, by = sy + 40, broom = `<g transform="rotate(-28 ${bx.toFixed(1)} ${by.toFixed(1)})">${AS.prop("broom", bx, by, 14, {}, tt)}</g>`;
    let fl = ""; for (let i = 0; i < 14; i++) { const h = (n) => AP.hash(i * 3.7 + n), uu = clamp((a - h(1) * 0.3) / 0.5), px = sx + (h(2) - 0.3) * 120 + 40 * uu * (h(3) + 0.3), py = sy + 20 - 40 * Math.sin(uu * Math.PI) * h(4); if (a < 0.6 && uu > 0) fl += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(2 + 3 * h(5)).toFixed(1)}" fill="${M.ashT}" opacity="${(1 - uu).toFixed(2)}"/>`; }
    const spark = gl(sx, sy, [halo], M.flyYardHalo, [0.26], 7) + gl(sx, sy, [18], M.flyYard, [0.9 * pl], 8);
    return r.back + r.wrap(bsk + broom + fl + spark) + r.front + r.light;
  });

  // ================================================================ 32  she opens the door, the basket on her hip (view D32)
  add("32", () => LN("L28").at - 0.2, (u, x) => {
    const tt = x.tt, a = u * 2.0 / x.d, d = 0.55 * seg(a, 0, 1.2), c = cam(1, 1.06, a, 2.0, [540, 1000]);
    const r = K.room("D32", tt, { light: "DAWN", threat: lerp(0.3, 0.45, seg(a, 0, 1.2)), door: d, lamp: "smashed", ash: 0 }, c);
    const mo = AP.mother({ light: "DAWN", t: tt }), dq = r.cam.poly([[340, 140, 175], [340, 220, 175], [340, 220, 0], [340, 140, 0]], 20), bil = (q, uu, v) => { const t = [lerp(q[0][0], q[1][0], uu), lerp(q[0][1], q[1][1], uu)], b = [lerp(q[3][0], q[2][0], uu), lerp(q[3][1], q[2][1], uu)]; return [lerp(t[0], b[0], v), lerp(t[1], b[1], v)]; }, ef = dq.length === 4 ? bil(dq, 1 - 0.7 * d, 0.5) : [705, 930], edge = [ef[0], ef[1] + 20 * d], mp = P("mother", "door", tt, { L: edge });
    const tip = a >= 1.5 ? 5 * seg(a, 1.5, 1.8) : 0, mat = { x: 508, y: 1776, u: 7, owner: "mother" }, mj = J(mo, mp, mat);
    const bsk = basketHold(mo, mp, mat, "R", { rot: tip });
    const th = K.P(r, [340, 180, 0]), glow = gl(th.x, th.y - 60, [300, 180], LK.M.glow, [0.12, 0.1], 9, 1.2, 0.22 / 0.12 * (d / 0.55));
    K.face(r, mj.head, 70);
    return r.back + r.wrap(AP.drawFigure(mo, mp, mat) + bsk) + r.front + r.wrap(glow) + r.light;
  }, { capY: 1750 });

  // ================================================================ 33  I9: the yard full of fireflies, every face on the door
  const MBOX = [70, 403, 470, 1863];
  add("33", () => WE("L28", "door") + 0.3, (u, x) => {
    const tt = x.tt, a = u * 4.0 / x.d, c = cam(1, 1.08, a, 4.0, [580, 1100]);
    const r = AS.yard(c, tt, { view: "fromDoor", light: "DAWN" });
    const sw = AC.swarm({}, { box: [0, 140, 1080, 1760], n: { far: 300, mid: 84, near: 8 }, focus: [560, 1200], wallY: 906, canopyY: 560, avoid: [MBOX], boost: a >= 3.7 ? 0.09 : 0 }, tt);
    const mo = AP.mother({ light: "DAWN", t: tt }), sh = a < 2 ? 4 * seg(a, 0, 2) : lerp(4, 2, seg(a, 2, 4)), mp = P("mother", "door", tt, { noBlink: true });
    const m = r.at.mother, mat = { x: m.x, y: m.y + 0, u: m.k, owner: "mother" }, mj = J(mo, mp, mat), lag = 0.15;
    const bsk = basketHold(mo, mp, mat, "R", { rot: 5 }), fleck = a >= 0.8 ? `<circle cx="${(mj.gripR[0] + 4).toFixed(1)}" cy="${(mj.gripR[1] + 30 + 140 * (a - 0.8)).toFixed(1)}" r="3" fill="${LK.M.ash}" opacity="${(1 - clamp((a - 0.8) / 1.4)).toFixed(2)}"/>` : "";
    K.face(null, mj.head, 90);
    return K.wrapC(c, r.back + sw + r.mid + `<g transform="translate(${sh.toFixed(1)},0)">${AP.drawFigure(mo, mp, mat)}<g transform="translate(${(0.15 * 0).toFixed(1)},0)">${bsk}</g></g>` + fleck + r.front + r.light);
  }, { nocap: false, capY: 330 });

  // ================================================================ 34  close on her face lit green; every glow pulses red once; cut
  add("34", () => LN("L29").at - 0.3, (u, x) => {
    // the red pulse (FIX-P3-1 item 5): every glow turns #F04E40 over 0.3 s from L29.end + 0.55, holds 0.6 s, then black (0.15 s before DUR)
    const tt = x.tt, a = u * 4.0 / x.d, c = cam(1, 1.04, a, 4.0, [540, 960]), tred = LN("L29").end + 0.55, q = E01((tt - tred) / 0.3), blackout = tt >= tred + 0.9;
    if (blackout) return `<rect width="1080" height="1920" fill="#000"/>`;
    const r = AS.doorOutside(c, tt, { view: "medium", keyGlow: 0, threat: 0.3, open: 1 }), light = q >= 0.5 ? "FEED" : "YARD";
    const mo = AP.mother({ light, t: tt }), mp = P("mother", "freeze", tt, { noBlink: true });
    const mat = fit(mo, mp, { x: 540, y: 1900, u: 40, yaw: 150, owner: "mother" }, [540, 960]), mj = J(mo, mp, mat);
    const mpp = AP.drawFigure(mo, mp, mat), M = LK.M;
    const fl = [[90, 520], [1000, 760], [140, 1500], [960, 1640]].map(([fx, fy]) => K.fly(null, [fx, fy], { size: 110, face: "watch", feed: q, look: mj.head, wing: 0 }) + (q > 0 ? gl(fx, fy + 20, [130], M.feed, [0.5 * q], fx) : "")).join("");
    const rim = gl(mj.head[0], mj.head[1], [420, 240], M.glow, [0.1 * (1 - q), 0.14 * (1 - q)], 12, 1.2) + (q > 0 ? gl(mj.head[0], mj.head[1], [420, 240], M.feed, [0.28 * q, 0.34 * q], 13, 1.2) : "");
    const tp = 5 * seg(tt, 90.4, 91.4), bsk = `<g transform="rotate(${tp.toFixed(1)} 540 2040)">${AS.prop("ashBasket", 540, 2040, 30, { ash: 0.8 }, tt)}</g>` + (tt > 90.9 ? `<ellipse cx="${(600 + 6 * Math.sin(tt)).toFixed(1)}" cy="${(1990 + 55 * clamp(tt - 90.9)).toFixed(1)}" rx="5" ry="8" fill="${M.ashT}" opacity="${(0.8 * (1 - clamp((tt - 90.9) / 1.2))).toFixed(2)}"/>` : "");   // rim at y ~1710: under her chin
    K.face(null, mj.head, 280);
    return r.back + K.wrapC(c, mpp + bsk) + r.front + K.wrapC(c, fl + rim) + r.light;
  }, { capY: 300 });
  return S;
}

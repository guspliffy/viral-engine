// Adze PART 1: story shots 1-12 in 15 framings (2b 3b 6b), typed from SHOT-SPEC-P1.md (every number there). export shots(K) -> [{ id, at: () => s, draw: (u, x) => svg }].
// Layer order (per frame): r.back, [creature behind], people, held props, creature in front, r.front, r.light, (board: grade, vignette, grain). Positions in the spec are screen px at the
// shot start (before the push); K.fly / r.px map them into room space (identity when HAVE.view). Colours: LK.M only.
export function shots(K) {
  const { AS, AP, AC, LK, L, HAVE, lerp, clamp, LN, WD, WE } = K;
  const TAU = Math.PI * 2, E01 = (v) => L.ease(clamp(v)), S = [];
  const add = (id, at, draw, o = {}) => S.push({ id, at, draw, ...o });
  const tent = (t, t0, len) => (t >= t0 && t <= t0 + len ? Math.sin(Math.PI * (t - t0) / len) : 0);   // 0 -> 1 -> 0 over len s
  const seg = (u, a, b) => E01((u - a) / (b - a));
  const P = (who, name, tt, o = {}) => AP.pose(who, name, tt, o);
  const mood = (th) => LK.mood(th);
  const px = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

  // ================================================================ 1  frame 0: the jar, the face pressed to the glass
  add("1", () => 0, (u, x) => {
    const tt = x.tt, k = x.d / 3.4, uu = u / k, Z = K.push(1.0, 1.10, u, x.d, [540, 1110]);
    const r = K.room("F0", tt, { light: "GLOW", threat: 0.1, glow: { x: 540, y: 892, r: 480 }, net: "whole", bowl: false, coconut: false }, Z);
    const jo = r.px([540, 1300]), jk = r.sz(43);
    const pulse = Math.max(...[0, 1, 2, 3, 4].map((i) => tent(tt, i * 0.85, 0.25)));
    const tail = L.tr([[0, 1], [0.85, 1.05], [2.05, 0.96], [3.4, 1]], uu), press = uu >= 0.5;
    const sz = 440, fc = lerp(1032, 892, seg(uu, 0, 0.5)), sc = lerp(0.95, 1, seg(uu, 0, 0.5));
    const jar = (part) => AS.prop("jar", jo[0], jo[1], jk, { state: "clear", glow: 1, grass: true, cord: true, part }, tt);
    K.face(r, r.px([540, 892]), 60 / r.base.z);
    const f = K.fly(r, [540, fc - 61 * (sz * sc / 220)], { size: sz * sc, face: press ? "press" : "watch", wings: 0.55, halo: 1.1 * tail, pulse, wing: 0.1 });
    const cp = r.px([480, 1720]), kid = AP.drawFigure(AP.sister({ light: "GLOW", t: tt }), P("sister", "lying_asleep", tt), { x: cp[0], y: cp[1], u: r.sz(5.5), yaw: 10, rot: -90, owner: "sister" });
    return r.back + r.light + r.wrap(kid + jar("back") + f + jar("front")) + r.front;
  });

  // ================================================================ 2  outside: the light slides into the keyhole
  add("2", () => LN("L02").at - 0.2, (u, x) => {
    const tt = x.tt, k = x.d / 2.4, uu = u / k, c = K.push(1.0, 1.12, u, x.d, [440, 900]);
    const gx = lerp(-60, 300, E01(uu / 0.6)), slide = seg(uu, 0.9, 2.0), kg = uu < 2 ? lerp(0, 0.6, seg(uu, 0.9, 2.0)) : lerp(0.6, 1, seg(uu, 2.0, 2.4));
    const door = AS.doorOutside(c, tt, { view: "close", keyGlow: kg, ...(uu >= 0.9 ? { slide } : {}), glow: { x: uu >= 0.9 ? 300 : gx, y: 900, r: 300 } });
    const fx = uu < 0.9 ? gx : lerp(300, 440, slide), fy = uu < 0.9 ? 880 : lerp(880, 900, slide), size = uu < 0.9 ? 220 : lerp(220, 40, slide), al = uu < 0.9 ? 1 : 1 - seg(uu, 1.5, 1.9);
    const f = al > 0.01 ? `<g opacity="${al.toFixed(2)}">` + AC.fly({ x: fx, y: fy }, { size, face: "watch", look: uu >= 0.3 ? [440, 900] : undefined, wing: uu < 0.6 ? 1 : 0, halo: 1 }, tt) + "</g>" : "";
    return door.back + door.light + K.wrapC(c, f) + door.front;
  });

  // ================================================================ 2b  inside: the light gathers into a fly (MISSING 3 keyRibbon fallback: fly + 3 trailing blobs)
  add("2b", () => WD("L02", "it", 1) - 0.15, (u, x) => {
    const tt = x.tt, k = x.d / 1.8, uu = u / k, M = LK.M;
    const dart = E01((uu - 1.2) / 0.6), c = { zoom: 1, dx: lerp(0, 30, dart), dy: 0 };
    const pos = (q) => (q < 0.6 ? px([513, 919], [440, 960], E01(q / 0.6)) : q < 1.2 ? [440, 960] : px([440, 960], [120, 1180], E01((q - 1.2) / 0.6)));
    const fp = pos(uu), size = uu < 0.6 ? lerp(24, 70, E01(uu / 0.6)) : uu < 0.8 ? lerp(70, 90, (uu - 0.6) / 0.2) : 90;
    const r = K.room("D2B", tt, { light: "GLOW", threat: 0.1, glow: { x: fp[0], y: fp[1], r: 90 }, flame: 0.45, net: false }, c);
    let tr = "";
    if (uu < 1.2 && !HAVE.keyRibbon) for (let j = 2; j >= 0; j--) { const q = uu - 0.1 * (j + 1); if (q < 0) continue; const p = r.px(pos(q)); tr += `<g style="mix-blend-mode:screen">${LK.lightBlobs(p[0], p[1], [r.sz(46 - 8 * j), r.sz(28 - 5 * j)], M.glow, [0.22, 0.32], 11 + j, 0.35)}</g>`; }
    const f = K.fly(r, fp, { size, face: "watch", look: uu >= 0.9 ? [120, 1180] : undefined, wing: uu >= 1.2 ? 1 : 0 });
    return r.back + r.light + r.wrap(tr + f) + r.front;
  });

  // ================================================================ 3  the fly over the sister; the red blink on "drinks"
  const dr = () => WD("L03", "drinks");
  add("3", () => LN("L03").at - 0.2, (u, x) => {
    const tt = x.tt, k = x.d / 1.6, uu = u / k, Z = K.push(1.0, 1.06, u, x.d, [600, 1200]);
    const feed = tent(tt, dr(), 0.25), red = feed > 0.5, light = red ? "FEED" : "GLOW";
    const fp0 = px([1060, 380], [640, 820], E01(uu)), fp = [fp0[0] + 6 * Math.sin(TAU * tt * 0.9), fp0[1] + 6 * Math.sin(TAU * tt * 1.8)];
    const r = K.room("N3", tt, { light, glow: { x: fp[0], y: fp[1], r: 100 }, net: "whole" }, { ...Z, dy: Z.dy - 20 * E01(u / x.d) });
    mood(red ? 1 : 0.1);
    const bo = AP.boy({ light, t: tt }), si = AP.sister({ light, t: tt });
    const b = K.lie(bo, P("boy", "lying_asleep", tt), r, [35, 45, 12], [35, 180, 4]), s = K.lie(si, P("sister", "lying_asleep", tt), r, [100, 108, 10], [98, 212, 4]);
    const jp = K.P(r, [45, 60, 0]), jar = AS.prop("jar", jp.x, jp.y, jp.s, { state: "clear", glow: 0, grass: true, cord: true }, tt);
    K.face(r, b.head, 7 * b.at.u); K.face(r, s.head, 7 * s.at.u);
    const f = K.fly(r, fp, { size: 100, face: "watch", feed, wing: 0.2 });
    return r.back + r.light + r.wrap(s.svg + b.svg + jar + f) + r.front;
  });

  // ================================================================ 3b  the boy awake, green on his face
  add("3b", () => WD("L03", "while") - 0.2, (u, x) => {
    const tt = x.tt, k = x.d / 1.6, uu = u / k, Z = K.push(1.0, 1.05, u, x.d, [592, 1051]), gx = lerp(900, 300, seg(uu, 0.7, 1.6));
    const r = K.room("B3B", tt, { light: "GLOW", threat: 0.15, glow: { x: gx, y: 700, r: 220 }, net: false }, Z);
    mood(0.15);
    const pose = P("boy", "lying_eyes", tt, { noBlink: true, expr: uu < 0.4 ? { shut: true } : { open: seg(uu, 0.4, 0.7), brow: 0.55, look: lerp(0.5, -0.3, seg(uu, 0.7, 1.6)), part: 0.3 } });
    if (uu >= 0.7) pose.breath = 0.5;
    const b = K.lie(AP.boy({ light: "GLOW", lampSide: 1, t: tt }), pose, r, [35, 45, 12], [35, 180, 4]);
    K.face(r, b.head, 7 * b.at.u);
    return r.back + r.light + r.wrap(b.svg) + r.front;
  }, { capY: 1700 });

  // ================================================================ 4  his view: the fly crosses the room to the bowl
  add("4", () => LN("L04").at - 0.2, (u, x) => {
    const tt = x.tt, k = x.d / 3.0, uu = u / k, Z = K.push(1.0, 1.08, u, x.d, [334, 1300]);
    const fp = L.tr([[0, [200, 620], "inOut"], [1.2, [90, 1180], "inOut"], [2.4, [334, 1240], "inOut"]], uu);
    const r = K.room("wide", tt, { light: "LAMP", threat: -0.25, flame: 0.45, glow: { x: fp[0], y: fp[1], r: 50 }, net: "whole", bowl: 1, coconut: "whole" }, Z);
    const f = K.fly(r, fp, { size: 50, face: "watch", look: uu >= 1.6 ? [334, 1335] : undefined, wing: uu < 2.4 ? 0.6 : 0 });
    return r.back + r.light + r.wrap(f) + r.front;
  });

  // ================================================================ 5  his jar by his hand; the light passes outside the net
  add("5", () => LN("L05").at - 0.25, (u, x) => {
    const tt = x.tt, k = x.d / 3.4, uu = u / k, Z = K.push(1.0, 1.05, u, x.d, [583, 1100]), nv = WD("L05", "never") - (LN("L05").at - 0.25);
    const fp = uu < 1.4 ? px([1120, 760], [560, 820], E01((uu - 0.6) / 0.8)) : px([560, 820], [-80, 700], E01((uu - 1.4) / 1.0));
    const jg = 0.4 * tent(uu, 0.9, 1.0);
    const r = K.room("J5", tt, { light: "LAMP", threat: -0.2, flame: 0.45, glow: { x: fp[0], y: fp[1], r: 220 }, net: "whole" }, Z);
    mood(-0.2);
    const jp = K.P(r, [45, 60, 0]), curl = u >= nv ? 4 : 0;
    const pose = P("boy", "lying_eyes", tt, { noBlink: true, expr: { open: 1, brow: 0.55, look: u >= nv ? -0.7 : lerp(0.4, -0.4, seg(uu, 0.6, 2.4)), lookY: u >= nv ? 0.6 : 0, part: 0.3 } });
    pose.blink = tent(uu, 0.3, 0.12); pose.breath = 0.5 + 0.2 * Math.sin(TAU * tt * 0.25);
    pose.hands = { ...pose.hands, R: { px: [jp.x + 9 * jp.s - curl, jp.y - 5 * jp.s], pose: "open" } };
    const b = K.lie(AP.boy({ light: "LAMP", lampSide: 1, t: tt }), pose, r, [35, 45, 12], [35, 180, 4]);
    const jar = AS.prop("jar", jp.x, jp.y, jp.s, { state: "clear", glow: jg, grass: true, cord: true }, tt);
    K.face(r, b.head, 7 * b.at.u);
    const inFront = `<g>${K.fly(r, fp, { size: 220, face: "watch", wing: 0.4 })}</g>`;
    return r.back + r.light + r.wrap(jar + b.svg) + r.front + r.wrap(inFront);
  }, { capY: 1700 });

  // ================================================================ 6  HOPE: it drinks the oil
  add("6", () => LN("L06").at - 0.2, (u, x) => {
    const tt = x.tt, k = x.d / 1.7, uu = u / k, Z = K.push(1.0, 1.04, u, x.d, [300, 1150]);
    const drop = E01(uu / 0.5), fp = px([300, 980], [270, 1150], drop), oil = lerp(1, 0.85, seg(uu, 0.5, 1.7));
    const sip = Math.max(...[0.6, 1.0, 1.4].map((a) => tent(uu, a, 0.4)));
    const r = K.room("B6", tt, { light: "LAMP", threat: -0.3, flame: 0.45, glow: { x: fp[0], y: fp[1], r: 140 }, bowl: oil, coconut: "whole" }, Z);
    const f = K.fly(r, fp, { size: 140, face: "watch", wing: uu < 0.5 ? 0.3 : 0.1, pulse: sip, drift: [[0, 0, 0, 0], [0.5, 0, 0, 0], [0.9, 0, 6, 40], [1.7, 0, 6, 40]].map((q) => q) });
    return r.back + r.light + r.wrap(f) + r.front;
  });

  // ================================================================ 6b  relief
  add("6b", () => WD("L06", "just") - 0.2, (u, x) => {
    const tt = x.tt, k = x.d / 1.3, uu = u / k, Z = K.push(1.05, 1.07, u, x.d, [592, 1051]);
    const r = K.room("B3B", tt, { light: "LAMP", threat: -0.3, glow: { x: 980, y: 760, r: 160 }, net: false }, Z);
    mood(-0.3);
    const o = seg(uu, 0, 0.6), pose = P("boy", "lying_eyes", tt, { noBlink: true, expr: { open: lerp(1, 0.6, o), brow: lerp(0.55, 0.25, o), look: 0.5, part: lerp(0.3, 0.5, o) } });
    pose.blink = tent(uu, 0.9, 0.12); pose.breath = uu < 0.6 ? lerp(0.9, 0.1, o) : 0.5 + 0.4 * Math.sin(TAU * (tt - 0.6) * 0.2);
    const b = K.lie(AP.boy({ light: "LAMP", lampSide: 1, t: tt }), pose, r, [35, 45, 12], [35, 180, 4]);
    K.face(r, b.head, 7 * b.at.u);
    return r.back + r.light + r.wrap(b.svg) + r.front;
  }, { capY: 1700 });

  // ================================================================ 7  silent: her finger through the hole
  add("7", () => LN("L06").end + 0.3, (u, x) => {
    const tt = x.tt, Z = K.push(1.0, 1.06, u, x.d, [380, 1073]);
    const r = K.room("H7", tt, { light: "LAMP", threat: 0, flame: 0.45, net: "whole", hole: 1 }, Z);
    mood(0);
    const h = r.at.hole, curl = 3 * tent(u, 0.3, 0.4);
    const pose = P("sister", "lying_finger", tt, { noBlink: true }); pose.hands = { ...pose.hands, L: { px: [h.x + 4 + curl, h.y + curl], pose: "point", elbow: 1 } };
    const s = K.lie(AP.sister({ light: "LAMP", lampSide: 1, t: tt }), pose, r, [100, 108, 10], [98, 212, 4]);
    K.face(r, s.head, 7 * s.at.u);
    return r.back + r.light + r.wrap(s.svg) + r.front;
  });

  // ================================================================ 8  TWIST: the bowl drains, the coconut cracks, the fly doubles
  add("8", () => LN("L07").at - 0.2, (u, x) => {
    const tt = x.tt, all = WD("L07", "all") - x.at, br = WD("L07", "breath") - x.at, brE = WE("L07", "breath") - x.at;
    const g = seg(u, all, all + 1.0), Z = K.push(1.0, 1.12, u - all, 1.0, [270, 1100]), z0 = u < all ? { zoom: 1, dx: 0, dy: 0 } : Z;
    const size = lerp(140, 280, g), oil = lerp(0.85, 0, g), fl = lerp(0.45, 0.35, g), fp = [270, lerp(1090, 1010, g)], turn = seg(u, brE, brE + 0.8);
    const r = K.room("B6", tt, { light: "GLOW", threat: 0.35, flame: fl, glow: { x: fp[0], y: fp[1], r: lerp(140, 280, g) }, bowl: oil, coconut: u >= br ? "cracked" : "whole" }, z0);
    const f = K.fly(r, fp, { size, face: "watch", look: turn > 0.05 ? px([270, 1090], [0, 900], 1) : undefined, wing: u < all ? 0.1 : 0.5, halo: 1 });
    return r.back + r.light + r.wrap(f) + r.front;
  });

  // ================================================================ 9  it finds the hole and squeezes in
  add("9", () => LN("L08").at - 0.2, (u, x) => {
    const tt = x.tt, k = x.d / 3.0, uu = u / k, Z = K.push(1.0, 1.08, u, x.d, [380, 1073]);
    const hole = [380, 1073], sq = seg(uu, 1.4, 2.3);
    const fp = uu < 0.6 ? px([1140, 760], [430, 1000], E01(uu / 0.6)) : uu < 1.4 ? [430, 1000] : uu < 2.3 ? px([430, 1000], hole, sq) : px(hole, [760, 1300], seg(uu, 2.3, 3.0));
    const size = uu < 1.4 ? 280 : lerp(280, 160, sq), sx = uu >= 1.4 && uu < 2.3 ? lerp(1, 0.5, Math.sin(Math.PI * sq)) : 1;
    const r = K.room("H7", tt, { light: "GLOW", threat: 0.45, glow: { x: fp[0], y: fp[1], r: uu > 1.85 ? 300 : 300 }, net: "whole", hole: 1, vo: { F: 1100 } }, Z);
    mood(0.45);
    const h = r.at.hole, sink = seg(u, 0.8 * k, 1.2 * k);
    const pose = P("sister", "lying_finger", tt, { noBlink: true }); pose.hands = { ...pose.hands, L: { px: [h.x + 4, h.y + 28 * sink], pose: "point", elbow: 1 } };
    const s = K.lie(AP.sister({ light: "GLOW", lampSide: 1, t: tt }), pose, r, [100, 108, 10], [98, 212, 4], {});
    const c = r.px(fp), f = `<g transform="translate(${c[0].toFixed(1)},${c[1].toFixed(1)}) scale(${sx.toFixed(2)},1) translate(${(-c[0]).toFixed(1)},${(-c[1]).toFixed(1)})">${K.fly(r, fp, { size, face: "watch", wing: 0.3 })}</g>`;
    return r.back + r.light + r.wrap(uu < 1.85 ? s.svg : s.svg + f) + r.front + (uu < 1.85 ? r.wrap(f) : "");
  });

  // ================================================================ 10  I3: it lands on her neck and glows red
  add("10", () => LN("L09").at - 0.2, (u, x) => {
    const tt = x.tt, k = x.d / 3.0, uu = u / k, red = WD("L09", "red"), landed = 1.0 * k, Z = K.push(1.0, 1.10, u, x.d, [593, 970]);
    const sRed = Math.max(0, tt - red), feed = seg(sRed, 0, 0.4), isRed = tt >= red, sc = 0.7 * seg(sRed, 0, 2.0), mk = tt >= red + 0.6 ? 1 : 0;
    const light = isRed ? "FEED" : "GLOW", neck = [593, 970];
    const fp = px([700, 700], [neck[0], neck[1] - 30], E01(u / landed));
    const r = K.room("K10", tt, { light, glow: { x: fp[0], y: fp[1], r: 220 }, net: false }, Z);
    mood(isRed ? 1 : 0.1);
    const s = K.lie(AP.sister({ light, skinCool: sc, mark: mk, t: tt }), P("sister", "lying_cool", tt), r, [100, 108, 10], [98, 212, 4]);
    const nk = K.quiet(() => AP.joints(AP.sister({ light, skinCool: sc, mark: mk, t: tt }), P("sister", "lying_cool", tt), s.at).Jp.neck), nkS = [nk[0] * r.base.z + r.base.tx, nk[1] * r.base.z + r.base.ty - 25], fp2 = px([700, 700], nkS, E01(u / landed));
    K.face(r, s.head, 7 * s.at.u);
    const pl = isRed && sRed > 0.4 ? 0.9 + 0.1 * Math.sin(TAU * 1.2 * tt) : 1;
    const f = K.fly(r, fp2, { size: 220, face: "watch", feed: isRed ? feed : 0, wing: u < landed ? 0.3 : 0, wings: u < landed ? 1 : 0.35, pulse: pl - 0.9 });
    return r.back + r.light + r.wrap(s.svg + f) + r.front;
  });

  // ================================================================ 11  frozen (MISSING 2 fallback: lying_eyes + the R hand on the jar shaking 1 u at 8 Hz)
  add("11", () => LN("L10").at - 0.2, (u, x) => {
    const tt = x.tt, Z = K.push(1.0, 1.04, u, x.d, [755, 1112]);
    const r = K.room("K11", tt, { light: "FEED", threat: 1, net: false }, Z);
    mood(1);
    const jp = K.P(r, [45, 60, 0]), sh = jp.s * Math.sin(TAU * 8 * tt), jar = [jp.x + sh, jp.y];
    const pose = P("boy", "lying_eyes", tt, { noBlink: true, expr: { open: 1.1, brow: 0.8, part: 0.3, look: -1, lookY: 0.5 } });
    pose.blink = 0; pose.breath = 0.5; pose.head = { ...pose.head, tilt: (pose.head?.tilt ?? 0) + 0.5 * Math.sin(TAU * 8 * tt) };
    pose.hands = { ...pose.hands, R: { px: [jar[0], jar[1] - 9 * jp.s], pose: "palm" } };
    const b = K.lie(AP.boy({ light: "FEED", lampSide: -1, t: tt }), pose, r, [35, 45, 12], [35, 180, 4]);
    const jr = AS.prop("jar", jar[0], jar[1], jp.s, { state: "clear", glow: 0, grass: true, cord: true }, tt);
    K.face(r, b.head, 7 * b.at.u);
    return r.back + r.light + r.wrap(b.svg + jr) + r.front;
  });

  // ================================================================ 12  his fingers close on the jar
  add("12", () => LN("L11").at - 0.15, (u, x) => {
    const tt = x.tt, Z = K.push(1.0, 1.0 + 2 / 1000, u, x.d, [742, 1250]), dd = WD("L11", "didn't") - x.at, g = seg(u, dd, dd + 0.4);
    const r = K.room("X12", tt, { light: "FEED", threat: 1, net: false }, Z);
    mood(1);
    const jp = K.P(r, [45, 60, 0]), gp = [jp.x, jp.y - 9 * jp.s]; const h0 = [gp[0] - 7.5 * jp.s, gp[1] + 6 * jp.s], hp = px(h0, gp, g);
    const pose = P("boy", "lying_eyes", tt, { noBlink: true, expr: { open: 1, brow: 0.8, part: 0.3 } });
    pose.blink = 0; pose.hands = { ...pose.hands, R: { px: hp, pose: g < 0.5 ? "open" : "palm" } };
    const b = K.lie(AP.boy({ light: "FEED", lampSide: -1, t: tt }), pose, r, [35, 45, 12], [35, 180, 4]);
    const jr = `<g transform="rotate(${(-3 * g).toFixed(2)} ${jp.x.toFixed(1)} ${jp.y.toFixed(1)})">${AS.prop("jar", jp.x, jp.y, jp.s, { state: "clear", glow: 0, grass: true, cord: true }, tt)}</g>`;
    return r.back + r.light + r.wrap(jr + b.svg) + r.front;
  });
  return S;
}
